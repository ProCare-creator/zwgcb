import {claudeLimits as limits,claudeFailure,claudeSignal,readClaudeSSE} from '../ui/claude-protocol.mjs';

const wire=new TextEncoder();
const failure=code=>({code});
function wait(ms,signal){
 signal.throwIfAborted();
 return new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>{signal.removeEventListener('abort',abort);resolve()},ms);
  const abort=()=>{clearTimeout(timer);reject(signal.reason)};
  signal.addEventListener('abort',abort,{once:true});
 });
}
function retryAfter(value){
 if(!value)return;
 const ms=/^\d+$/.test(value)?Number(value)*1000:Date.parse(value)-Date.now();
 if(Number.isFinite(ms))return Math.max(0,ms);
}
// Read only a bounded error envelope for classification. Never forward it.
async function readJSON(response,signal,max,onBytes=()=>{}){
 const reader=response.body?.getReader();
 if(!reader)throw failure('data_error');
 const cancel=()=>reader.cancel().catch(()=>{});
 signal.addEventListener('abort',cancel,{once:true});
 let text='',size=0;
 const decoder=new TextDecoder('utf-8',{fatal:true});
 try{
  for(;;){
   signal.throwIfAborted();
   const {done,value}=await reader.read();
   if(done)break;
   size+=value.length;if(value.length)onBytes();
   if(size>max)throw failure('data_error');
   text+=decoder.decode(value,{stream:true});
  }
  return JSON.parse(text+decoder.decode());
 }catch{throw failure('data_error')}
 finally{signal.removeEventListener('abort',cancel);cancel();reader.releaseLock()}
}
const cancelBody=r=>r.body?.cancel().catch(()=>{});
function preconnect(e){
 const code=e?.cause?.code||e?.code;
 if(['EAI_AGAIN','ENOTFOUND','ECONNREFUSED','ENETUNREACH','EHOSTUNREACH','UND_ERR_CONNECT_TIMEOUT'].includes(code))return code==='UND_ERR_CONNECT_TIMEOUT'?'connect_timeout':'unreachable';
 if(/^(?:DNS lookup failed|Could not resolve host|Connection refused)(?:$|:)/i.test(e?.message))return 'unreachable';
}
// The only replay loop. Each POST, including a redirect, consumes an attempt.
// A lost response or a generic timeout provides no proof of non-acceptance.
async function dispatch(o,client,emit){
 const {urls,body,headers,fetcher,mode,started,timeoutMs,idleMs,streamMs,parse,legacy}=o;
 const structured=mode==='hyps'||mode==='memory';
 const deadline=started+(streamMs??limits[mode]);
 const origins=urls.map(u=>new URL(u).origin);
 let url=urls[0],waiting=0,waited,redirected=false,last,retained=false;
 const metadata=()=>({'x-ai-effort':'sent','x-ai-node':last.node,'x-ai-redirected':String(redirected),...(last.status?{'x-ai-upstream-status':String(last.status)}:{})});
 const fail=(code,status=502)=>Response.json({error:{code}},{status,headers:{...metadata(),'cache-control':'no-store',...(last.after!=null?{'retry-after':String(Math.ceil(last.after/1000))}:{})}});
 for(let n=1;n<=limits.attempts;n++){
  client.throwIfAborted();
  const at=Date.now(),idx=origins.indexOf(new URL(url).origin);
  last={n,node:idx===1?'backup':'primary'};
  if(at>=deadline)return fail('total_timeout',504);
  const ctl=new AbortController(),signal=AbortSignal.any([client,ctl.signal]);
  let alarm,reason,code,retry=false,target,received=false;
  const arm=(end,kind)=>{
   clearTimeout(alarm);
   alarm=setTimeout(()=>{reason=end>=deadline?'total_timeout':kind;ctl.abort()},Math.max(0,Math.min(end,deadline)-Date.now()));
   alarm.unref?.();
  };
  arm(at+timeoutMs,'headers_timeout');
  try{
   emit({step:'attempt',...last,wait:waited});
   const response=await fetcher(url,{method:'POST',headers,body,signal,redirect:'manual'});
   received=true;
   if(signal.aborted){cancelBody(response);signal.throwIfAborted()}
   const first=Date.now();
   last.status=response.status;last.ms=first-at;
   emit({step:'headers',...last});
   if(response.status>=300&&response.status<400){
    cancelBody(response);
    const location=response.headers.get('location');
    if([307,308].includes(response.status)&&location){
     const next=new URL(location,url);
     if(next.protocol==='https:'&&!next.username&&!next.password&&origins.includes(next.origin)){
      target=next.href;redirected=true;retry=true;
     }
    }
    code='redirect';
   }else if(!response.ok){
    arm(Date.now()+limits.errorBody,'headers_timeout');
    last.after=retryAfter(response.headers.get('retry-after'));
    const problem=await readJSON(response,signal,16384).catch(()=>null);
    code=claudeFailure(response.status,problem);
    // Only explicit admission refusals. No generic 429, 5xx or stream replay.
    retry=response.status===429&&code==='rate_limited'&&last.after!=null&&
      ['rate_limit_error','rate_limit_exceeded'].includes(problem?.error?.type||problem?.error?.code);
   }else{
    const type=response.headers.get('content-type')?.split(';')[0].trim().toLowerCase();
    if(!response.body||type!==(structured?'application/json':'text/event-stream')){
     cancelBody(response);throw failure('data_error');
    }
    if(structured){
     arm(first+idleMs,'idle_timeout');
     const data=await readJSON(response,signal,131072,()=>arm(Date.now()+idleMs,'idle_timeout'));
     if(data.stop_reason==='max_tokens')throw failure('max_tokens');
     let result;
     try{result=parse(data)}catch{throw failure('data_error')}
     emit({step:'result',result,model:data.model,usage:data.usage});
     return Response.json(result,{headers:{...metadata(),'cache-control':'no-store'}});
    }
    if(!o.live){
     retained=true;
     return legacy(response.body,ctl,client,idleMs,deadline-Date.now(),metadata());
    }
    let bytes=first,progress=0,text=false;
    function watchdog(){
     const timers=[[bytes+idleMs,'idle_timeout'],progress?[progress+limits.progress,'progress_timeout']:[first+limits.firstSignal,'signal_timeout']];
     if(!text)timers.push([started+limits.firstText,'text_timeout']);
     arm(...timers.sort((a,b)=>a[0]-b[0])[0]);
    }
    watchdog();
    await readClaudeSSE(response.body,signal,e=>{
     if(e.type==='error')throw failure(claudeFailure(200,e));
     const kind=claudeSignal(e);
     if(kind){progress=Date.now();if(kind==='text')text=true;watchdog()}
     if(kind||e.type==='message_stop'||e.type==='message_delta')emit({step:'model',event:e});
     return e.type==='message_stop';
    },()=>{bytes=Date.now();watchdog()});
    return;
   }
  }catch(e){
   if(client.aborted)return fail('canceled',499);
   const safe=!received&&!reason&&preconnect(e);
   retry=!!safe;
   code=reason||safe||(received&&['incomplete','data_error','quota_exceeded','too_large','unsupported','provider_auth','rate_limited','rejected','upstream_error','max_tokens'].includes(e?.code)?e.code:received?'stream_error':'network');
  }finally{clearTimeout(alarm);if(!retained)ctl.abort()}
  last.duration=Date.now()-at;
  const delay=target?0:last.after??(limits.backoff*2**(n-1)+Math.floor(Math.random()*limits.jitter));
  const again=retry&&n<limits.attempts&&waiting+delay<=limits.retryBudget&&Date.now()+delay<deadline;
  const next=target||(code==='rate_limited'?url:urls[idx===0?1:0]||url);
  emit({step:'outcome',...last,code,...(again?{delay,next:new URL(next).origin===origins[1]?'backup':'primary'}:{})});
  if(!again)return fail(code,code.endsWith('_timeout')?504:502);
  const before=Date.now();url=next;
  if(delay)await wait(delay,client);
  waited=Date.now()-before;waiting+=waited;
 }
}

// Opt-in event transport keeps old cached clients on their original protocol.
// Model events are nested, so the provider cannot forge Worker attempt events.
export function claudeRelay(o,request){
 if(!o.live)return dispatch(o,request.signal,()=>{});
 const ctl=new AbortController(),signal=AbortSignal.any([request.signal,ctl.signal]);
 const stream=new ReadableStream({
  start(out){
   const send=value=>{if(!signal.aborted)out.enqueue(wire.encode(value))};
   const emit=data=>send('data: '+JSON.stringify({type:'journal',...data})+'\n\n');
   const heartbeat=setInterval(()=>send(': keepalive\n\n'),limits.heartbeat);
   const close=()=>{clearInterval(heartbeat);try{out.close()}catch{/* canceled */}};
   signal.addEventListener('abort',close,{once:true});
   emit({step:'authorized',...o.config});
   void (async()=>{
    try{
     const result=await dispatch(o,signal,emit);
     if(result&&!result.ok)emit({step:'failure',code:(await result.json()).error.code});
    }catch{emit({step:'failure',code:'network'})}
    finally{signal.removeEventListener('abort',close);if(!signal.aborted)close();else clearInterval(heartbeat)}
   })();
  },
  cancel(){ctl.abort()}
 });
 return new Response(stream,{headers:{'content-type':'text/event-stream; charset=utf-8','cache-control':'no-store, no-transform','x-ai-protocol':'1','x-content-type-options':'nosniff'}});
}
