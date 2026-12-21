import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {adminCookie,sessionVault} from './session-fixture.mjs';
import {createHandler} from './worker.mjs';
import {claudeLimits,readClaudeSSE} from '../ui/claude-protocol.mjs';

const vars=JSON.parse(readFileSync(new URL('../wrangler.jsonc',import.meta.url))).vars;
const env={...vars,VAULT:sessionVault,AUTH_PEPPER:crypto.randomUUID(),AI_API_KEY:'synthetic',AI_BASE_URL:'https://primary.invalid',AI_BASE_URL_BACKUP:'https://backup.invalid',AI_RATE_LIMITER:{limit:async()=>({success:true})}};
const input={messages:[{role:'user',content:'私密内容'.repeat(12000)}]};
const headers={'content-type':'text/event-stream'};
const event=e=>'data: '+JSON.stringify(e)+'\r\n\r\n';
const text={type:'content_block_delta',delta:{type:'text_delta',text:'回答一🙂'}};
const stop={type:'message_stop'};
const sse=(events=[text,stop])=>new Response(events.map(event).join(''),{headers});
async function call(fetcher,options={},mode='chat',body=input,config=env){
 const req=new Request(env.ALLOWED_ORIGIN+'/api/'+mode,{method:'POST',headers:{origin:env.ALLOWED_ORIGIN,cookie:adminCookie,'x-ai-protocol':'1','content-type':'application/json'},body:JSON.stringify(body)});
 return createHandler({fetcher,...options})(req,config);
}
async function collect(r){
 assert.equal(r.status,200);
 const events=[];
 await readClaudeSSE(r.body,new AbortController().signal,e=>{events.push(e);return e.step==='failure'||e.step==='result'||e.event?.type==='message_stop'});
 return events;
}
test('release parameters on both nodes, exact original context, single safe failover',async()=>{
 const sent=[];
 const events=await collect(await call(async(url,o)=>{
  sent.push([url,o.body]);
  if(sent.length===1)throw Object.assign(Error(),{cause:{code:'UND_ERR_CONNECT_TIMEOUT'}});
  return sse();
 }));
 assert.equal(sent.length,2);assert.equal(sent[0][1],sent[1][1]);assert.notEqual(sent[0][0],sent[1][0]);
 const q=JSON.parse(sent[1][1]);
 assert.equal(q.output_config.effort,'xhigh');assert.equal(q.model,'claude-opus-5-5');assert.equal(q.max_tokens,32000);
 assert.equal(q.stream,true);assert.equal(q.thinking.type,'adaptive');assert.equal(q.messages[0].content[0].text,input.messages[0].content);
 assert.deepEqual(events.map(e=>e.step),['authorized','attempt','outcome','attempt','headers','model','model']);
 assert.equal(events[2].code,'connect_timeout');assert.equal(events[3].node,'backup');
});
test('unknown acceptance, private errors and parameter refusal never replay or leak',async()=>{
 for(const [status,message,expected] of [[401,'','provider_auth'],[403,'','provider_auth'],[429,'insufficient_quota','quota_exceeded'],[429,'','upstream_limited'],[400,'unsupported parameter xhigh','unsupported'],[400,'context_length_exceeded','too_large'],...[500,502,503,504].map(n=>[n,'','upstream_error'])]){
  let n=0;
  const e=await collect(await call(async()=>{n++;return Response.json({error:{message:message+' PRIVATE_KEY 私人材料'}},{status})}));
  assert.equal(n,1);assert.equal(e.at(-1).code,expected);assert.equal(e[2].status,status);assert.doesNotMatch(JSON.stringify(e),/PRIVATE_KEY|私人材料/);
 }
 const invalid=await call(()=>assert.fail(),{},'chat',input,{...env,EFFORT_EXPLORE:'high'});
 assert.equal(invalid.status,503);
});
test('HTTP 200 errors, malformed UTF-8, EOF and partial stop event never complete or replay',async()=>{
 for(const [value,code] of [[event(text),'incomplete'],[event(stop).trimEnd(),'incomplete'],[event(text)+event({type:'error',error:{message:'credit balance too low PRIVATE'}}),'quota_exceeded'],['data: {\n\n','data_error'],[new Uint8Array([255]),'data_error']]){
  let n=0;
  const e=await collect(await call(()=>{n++;return new Response(value,{headers})}));
  assert.equal(n,1);assert.equal(e.at(-1).code,code);assert.doesNotMatch(JSON.stringify(e),/PRIVATE/);
 }
});
test('real Retry-After is bounded, stopped waits never reach another attempt',async()=>{
 const limited=seconds=>Response.json({error:{type:'rate_limit_error'}},{status:429,headers:{'retry-after':seconds}});
 let n=0;const e=await collect(await call(()=>{n++;return limited('0')}));
 assert.equal(n,3);assert.equal(e.at(-1).code,'rate_limited');
 n=0;await collect(await call(()=>{n++;return limited('60')}));assert.equal(n,1);
 n=0;const r=await call(()=>{n++;return limited('1')});
 await readClaudeSSE(r.body,new AbortController().signal,e=>e.step==='outcome'&&e.delay===1000);
 await new Promise(resolve=>setTimeout(resolve,1100));assert.equal(n,1);
});
test('response header timeout is ambiguous, no second attempt',async()=>{
 let calls=0;
 const active=setTimeout(()=>{},500);
 const e=await collect(await call((_,o)=>{calls++;return new Promise((_,reject)=>o.signal.addEventListener('abort',()=>reject(Error())))},{timeoutMs:25}));
 clearTimeout(active);assert.equal(calls,1);assert.equal(e.at(-1).code,'headers_timeout');
});
test('keepalives cannot renew signal, progress, first text or total deadlines',async t=>{
 const old={...claudeLimits};t.after(()=>Object.assign(claudeLimits,old));
 for(const code of ['signal_timeout','progress_timeout','text_timeout','total_timeout']){
  Object.assign(claudeLimits,{heartbeat:5,firstSignal:code==='signal_timeout'?50:500,progress:code==='progress_timeout'?50:500,firstText:code==='text_timeout'?50:500});
  let canceled=false,timer;
  const e=await collect(await call(()=>new Response(new ReadableStream({
   start(c){
    const send=e=>c.enqueue(new TextEncoder().encode(event(e)));
    if(code!=='signal_timeout')send({type:'content_block_delta',delta:{type:'thinking_delta',thinking:'摘要'}});
    timer=setInterval(()=>send({type:'ping'}),6);
   },cancel(){clearInterval(timer);canceled=true}
  }),{headers}),{streamMs:code==='total_timeout'?55:500}));
  assert.equal(e.at(-1).code,code);assert.ok(canceled);assert.equal(e.filter(v=>v.step==='model').length,code==='signal_timeout'?0:1);
 }
});
test('both nodes unavailable, no more than three calls and one concurrent',async()=>{
 let n=0;const events=await collect(await call(()=>{n++;throw Object.assign(Error(),{code:'ECONNREFUSED'})}));
 assert.equal(n,3);assert.deepEqual(events.filter(e=>e.step==='attempt').map(e=>e.node),['primary','backup','primary']);
 assert.equal(events.at(-1).code,'unreachable');
});
test('all four release paths preserve their own thinking, stream flag and output ceiling',async()=>{
 for(const [mode,effort,max] of [['summary','high',8000],['explore','xhigh',32000],['chat','xhigh',32000],['hyps','medium',4000]]){
  const body={date:'2026-12-20',materials:{review:'模拟'},messages:[{role:'user',content:'问题'}],hyps:[]};
  if(mode==='chat')delete body.materials;
  let sent;
  const events=await collect(await call((url,o)=>{
   sent=JSON.parse(o.body);
   return mode==='hyps'?Response.json({stop_reason:'end_turn',content:[{type:'text',text:'{"hyps":[]}'}]}):sse();
  },{},mode,body));
  assert.equal(sent.output_config.effort,effort);assert.equal(sent.max_tokens,max);
  assert.equal(sent.model,max===32000?'claude-opus-5-5':'claude-sonnet-5-5');assert.equal(sent.stream,mode!=='hyps');
  assert.equal(events[0].effort,effort);assert.equal(events.at(-1).step,mode==='hyps'?'result':'model');
 }
});

test('ongoing deep thinking renews progress, never impersonates text, ends normally',async t=>{
 const old={...claudeLimits};t.after(()=>Object.assign(claudeLimits,old));
 Object.assign(claudeLimits,{progress:90,firstSignal:90,firstText:1200,heartbeat:12});
 const events=await collect(await call(()=>new Response(new ReadableStream({
  async start(c){
   for(let i=0;i<12;i++){
    c.enqueue(new TextEncoder().encode(event({type:'content_block_delta',delta:{type:'thinking_delta',thinking:'思考信号'}})));
    await new Promise(resolve=>setTimeout(resolve,18));
   }
   c.enqueue(new TextEncoder().encode(event(text)+event(stop)));c.close();
  }
 }),{headers})));
 assert.equal(events.filter(e=>e.event?.delta?.type==='thinking_delta').length,12);
 assert.deepEqual(events.at(-2).event,text);assert.deepEqual(events.at(-1).event,stop);
});
test('health requires model configuration and never calls a model',async()=>{
 let calls=0;
 const handler=createHandler({fetcher:()=>{calls++}});
 for(const patch of [{AI_API_KEY:''},{AI_BASE_URL:''},{MAX_TOKENS_EXPLORE:'0'},{EFFORT_EXPLORE:'low'}]){
  const r=await handler(new Request(env.ALLOWED_ORIGIN+'/api/health',{headers:{cookie:adminCookie}}),{...env,...patch});
  assert.equal(r.status,503);assert.equal((await r.json()).error.code,'not_configured');
 }
 assert.equal(calls,0);
});
