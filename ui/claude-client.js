// All inference goes through a single fetch. The Worker owns the replay budget.
function claudeLabel(r){
 if(r.firstText)return '';
 const elapsed=Math.max(0,Math.floor((Date.now()-r.diag.start)/1000));
 return (r.phase||'正在连接')+' · '+elapsed+' 秒'+(elapsed>=60?'。本次响应耗时较长，可继续等待或停止生成。':'');
}
function claudeStatus(r){
 return '<span class="fine" data-claude-status="'+r.diag.id+'">'+esc(claudeLabel(r))+'</span>';
}
function claudeProblem(d){
 if(d.saveStep==='after')return '请求结束后未存好，请先保留内容。';
 if(d.saveStep==='before')return '未发送。'+saveHints[d.saveReason];
 if(d.result==='unknown')return '未确认完成，请检查已收到的内容。';
 if(d.attempts?.length>1&&new Set(d.attempts.map(a=>a.node)).size===2&&d.attempts.every(a=>['unreachable','connect_timeout'].includes(a.code)))return '主备节点均未能建立连接，请稍后重试。';
 const note=d.partial&&d.result==='partial'&&d.code!=='max_tokens'?'已保留收到的内容。':'';
 return (claudeErrors[d.code]||'')+note+(d.code==='rate_limited'&&d.after?'建议等待 '+Math.ceil(d.after/1000)+' 秒。':'');
}
function claudeBusy(){return !!(ai.restoring||ai.request||ai.hypRequest||ai.test||typeof chat!=='undefined'&&chat.request)}
function claudeConfirm(continuing){
 return window.confirm((continuing?'将参考原问题、材料和已收到的正文发起新请求续写，可能出现重复。':'将按原问题和当时的材料重新请求，原请求可能已被受理。')+'可能产生新的 API 调用费用。是否继续？');
}
function claudeJoin(prefix,next){
 if(!prefix)return next;
 // Only remove a substantial, exact suffix/prefix match. Never edit saved text.
 if(prefix.length>=12&&next.startsWith(prefix))return next;
 const tail=prefix.slice(-4096);
 if(next.length>=12){
  const head=next.slice(0,12);
  for(let i=tail.indexOf(head);i>=0;i=tail.indexOf(head,i+1)){
   if(next.startsWith(tail.slice(i)))return prefix+next.slice(tail.length-i);
  }
 }
 return prefix+next;
}
// A version starts with a new answer. Continuations keep its identity.
// Keep only the first protected snapshot, never nested materials or history.
function claudeCandidate(d,old,continuing,cards){
 const source=old?.generation;
 const g={id:d.id,version:continuing?(source.version||source.id):d.id,state:'unknown'};
 if(continuing)g.contributors=[...(source.contributors||[]),source.id].slice(-29);
 if(source?.previous)g.previous=clone(source.previous);
 else if(!continuing&&source&&(old.content||old.text)){
  const {base,hyps,...origin}=source;
  g.previous={text:old.content||old.text,generation:clone(origin)};
  if(old.at)g.previous.at=old.at;
  if(old.stopReason)g.previous.stopReason=old.stopReason;
  if(cards)g.previous.cards=clone(cards);
 }
 return g;
}
function claudeOriginal(g){
 // Legacy text-only backups have no provable request. Never reuse the candidate ID.
 return typeof g.previous==='string'?{text:g.previous,generation:{id:'legacy-'+crypto.randomUUID(),state:'unknown'}}:clone(g.previous);
}
function claudeContributed(r){
 return !!r.generated?.trim()&&r.text!==r.prefix;
}
function claudeCurrent(r){
 return !identityLife.signal.aborted&&accountUser?.id===r.owner;
}
function claudeContinue(payload,text){
 payload.messages.push({role:'assistant',content:text},{role:'user',content:'请紧接上文自然续写，不要重复已有文字。'});
}
function aiReadUsage(d,usage){
 for(const k of claudeUsage)if(claudeNum(usage?.[k])!=null)d[k]=usage[k];
 if(typeof usage?.cache_hit==='boolean')d.cache_hit=usage.cache_hit;
}
function aiStreamEvent(r,d,event){
 if(event.type==='error')throw {code:claudeFailure(200,event)};
 const kind=claudeSignal(event),ms=Math.max(0,Date.now()-d.start);
 if(event.type==='message_start'){
  r.model=d.returned=claudeModel(event.message?.model);
  r.createdTokens=claudeNum(event.message?.usage?.cache_creation_input_tokens)||0;
  aiReadUsage(d,event.message?.usage);
 }
 if(event.type==='message_delta'){
  aiReadUsage(d,event.usage);
  const reason=event.delta?.stop_reason;
  if(reason!=null){
   const next=claudeReasons.includes(reason)?reason:'unknown';
   if(r.stopReason&&r.stopReason!==next)throw {code:'data_error'};
   r.stopReason=d.stopReason=next;
  }
 }
 if(event.type==='message_stop'){r.ended=d.ended=true;claudeMark(d,'stop');return}
 if(!kind)return;
 d.stream=true;
 if(d.firstSignal==null){d.firstSignal=ms;claudeMark(d,'model')}
 const value=event.content_block||event.delta;
 if(kind==='thinking'){
  if(typeof value.thinking==='string')r.thinking+=value.thinking;
  r.phase='正在思考';
  if(!d.thinking){d.thinking=true;claudeMark(d,'thinking')}
 }
 if(kind==='text'){
  if(d.firstText==null){d.firstText=ms;r.firstText=performance.now()||1;claudeMark(d,'text')}
  r.generated=(r.generated||'')+value.text;
  r.text=claudeJoin(r.prefix,r.generated);
  return true;
 }
}
function claudeStep(r,e){
 const d=r.diag,last=d.attempts.at(-1),now=Date.now()-d.start;
 if(e.step==='authorized'){
  d.configured=d.authorized=true;d.model=claudeModel(e.model);d.max=e.max;d.effort=e.effort;
  r.phase='正在等待响应';
 }else if(e.step==='attempt'){
  if(last?.delay!=null)last.wait=claudeNum(e.wait);
  d.attempts.push({n:e.n,node:e.node,start:now});
  d.after=undefined;d.sent=true;r.phase=e.n===1?'正在等待响应':(e.node==='backup'?'正在尝试备用连接':'正在重新连接')+' · 第 '+(e.n-1)+' 次';
 }else if(e.step==='headers'&&last){
  last.status=e.status;last.ms=e.ms;r.phase='正在等待响应';
 }else if(e.step==='outcome'&&last){
  Object.assign(last,{code:e.code,delay:e.delay,after:e.after,duration:e.duration});
  d.after=e.after;
  if(e.delay!=null)r.phase=(e.code==='rate_limited'?'请求较为频繁，等待重试':e.next==='backup'?'正在尝试备用连接':'正在重新连接')+' · 第 '+e.n+' 次';
 }else if(e.step==='failure')throw {code:claudeEnum(e.code,claudeErrors)||'unknown'};
 else return;
 claudeMark(d,e.step,e.n);
}
async function claudeRequest(r,payload,paint=()=>{}){
 const d=r.diag,mode=d.mode,basic=mode==='health',probe=mode==='probe',path=probe?'chat':mode;
 const signal=AbortSignal.any([identityLife.signal,r.ctl.signal]);
 let timeout,tick,total,stage='client',result,release=()=>{};
 const interrupt=code=>{if(!signal.aborted){r.failure=code;r.ctl.abort()}};
 const deadline=(ms,code)=>setTimeout(()=>interrupt(code),ms);
 const refresh=()=>{const el=$('[data-claude-status="'+d.id+'"]');if(el)el.textContent=claudeLabel(r)};
 const update=()=>{refresh();tick=setTimeout(update,1000)};
 const visible=()=>{
  const hidden=document.visibilityState==='hidden';
  if(hidden)r.flush?.();
  claudeMark(d,hidden?'hidden':'visible');refresh();
 };
 const offline=()=>{claudeMark(d,'offline');interrupt('offline')};
 // Chromium may reject a pending body read before pagehide during reload.
 // Snapshot on beforeunload too, without prompting or canceling navigation.
 let leaving=false,leaveTimer;
 const departing=()=>{
  leaving=true;r.flush?.();clearTimeout(leaveTimer);
  leaveTimer=setTimeout(()=>{leaving=false},1500);
 };
 const hide=()=>{r.flush?.();r.unconfirmed=true;r.ctl.abort()};
 // A frozen renderer may deliver previously queued data after visibilitychange.
 // Allow the transport to drain once. Only the Worker renews model deadlines.
 const resume=()=>{if(d.response!=null&&document.visibilityState==='visible')reset(claudeLimits.clientIdle)};
 const freeze=()=>r.flush?.();
 const reset=ms=>{clearTimeout(timeout);timeout=deadline(ms,'link_timeout')};
 const guard=()=>signal.throwIfAborted();
 try{
  guard();
  if(navigator.onLine===false)throw {code:'offline'};
  const body=basic?undefined:JSON.stringify(payload);
  if(body&&new TextEncoder().encode(body).length>(path==='chat'?262144:65536))throw {code:'too_large'};
  stage='site';
  document.addEventListener('visibilitychange',visible);document.addEventListener('visibilitychange',resume);document.addEventListener('freeze',freeze);window.addEventListener('offline',offline);window.addEventListener('pagehide',hide);window.addEventListener('beforeunload',departing);
  if(!basic)release=aiKeepAwake(r);
  update();
  total=deadline(basic?claudeLimits.health:claudeLimits[path]+claudeLimits.grace,basic?'site_timeout':'total_timeout');
  timeout=deadline(claudeLimits.site,'site_timeout');
  const pending=aiFetch('/api/'+path,{cache:'no-store',method:basic?'GET':'POST',headers:{'x-ai-protocol':'1','x-ai-request-id':d.id,...(basic?{}:{'Content-Type':'application/json'})},body,signal});
  // A stale fetch resolution cannot mutate the journal, even with a transport
  // that ignores abort. Abort immediately releases the UI's single-flight lock.
  let abandon;
  const canceled=new Promise((_,reject)=>{abandon=()=>reject(signal.reason);signal.addEventListener('abort',abandon,{once:true})});
  let response;
  try{response=await Promise.race([pending,canceled])}
  finally{signal.removeEventListener('abort',abandon)}
  guard();
  d.status=response.status;d.response=Date.now()-d.start;claudeMark(d,'response');
  reset(claudeLimits.clientIdle);
  r.phase='正在等待响应';refresh();
  if(!response.ok){
   const j=await response.json().catch(()=>null);
   const code=claudeEnum(j?.error?.code,claudeErrors)||(response.status===413?'too_large':'site');
   if(['forbidden','unauthorized','no_session','identity_changed','accounts_unavailable'].includes(code))stage='access';
   if(['forbidden','unauthorized','no_session'].includes(code))d.authorized=false;
   if(code==='not_configured'){d.authorized=true;d.configured=false}
   if(/^\d+$/.test(response.headers.get('retry-after')))d.after=Number(response.headers.get('retry-after'))*1000;
   throw {code};
  }
  const live=response.headers.get('x-ai-protocol')==='1';
  if(basic){
   const data=await response.json();guard();
   if(!data.ok||!data.chat||!data.summary)throw {code:'not_configured'};
   d.configured=d.authorized=true;d.model=claudeModel(data.chat.model);d.summaryModel=claudeModel(data.summary.model);d.effort=data.chat.effort;d.max=data.chat.max;d.backup=data.backup;
   ai.models=data.models;claudeMark(d,'authorized');
  }else if(mode==='hyps'&&!live){
   result=await response.json();guard();
  }else{
   if(!response.body||!response.headers.get('content-type')?.includes('text/event-stream'))throw {code:'data_error'};
   stage='relay';
   await readClaudeSSE(response.body,signal,e=>{
    guard();
    if(live){
     if(e.type!=='journal')throw {code:'data_error'};
     if(e.step==='result'&&mode==='hyps'){
      result=e.result;d.returned=claudeModel(e.model);aiReadUsage(d,e.usage);d.stopReason='end_turn';claudeMark(d,'result');return true;
     }
     if(e.step!=='model'){claudeStep(r,e);refresh();return}
     e=e.event;
    }
    stage='stream';d.ended??=false;d.thinking??=false;
    if(aiStreamEvent(r,d,e)){if(!r.painted){r.painted=true;refresh()}paint()}
    else if(!r.firstText)refresh();
    return r.ended;
   },()=>reset(claudeLimits.clientIdle));
   guard();
  }
  if(mode==='hyps'){
   if(!Array.isArray(result?.hyps)||result.hyps.length>3||result.hyps.some(h=>typeof h?.text!=='string'||!h.text.trim()||h.text.length>300||typeof h.why!=='string'||!h.why.trim()||h.why.length>600))throw {code:'data_error'};
  }else if(!basic){
   stage='output';
   if(!r.ended)throw {code:'incomplete'};
   if(['max_tokens','length'].includes(r.stopReason))throw {code:r.generated?.trim()?'max_tokens':'thinking_limit'};
   if(r.stopReason==='model_context_window_exceeded')throw {code:'too_large'};
   // Summaries do not configure a stop sequence. Only end_turn confirms them.
   if(!claudeContributed(r)||!(r.stopReason==='end_turn'||mode!=='summary'&&r.stopReason==='stop_sequence'))throw {code:'data_error'};
   if(probe&&r.generated.trim()!=='OK')throw {code:'mismatch'};
  }
  d.result='ok';return result;
 }catch(e){
  d.code=r.stopped?'stopped':r.failure||claudeEnum(e?.code,claudeErrors)||(stage==='site'?'site':stage==='stream'?'stream_error':'unknown');
  if(r.unconfirmed||leaving||identityLife.signal.aborted){d.result='unknown';delete d.code}
  else if(r.stopped)d.result='stopped';
  else{
   d.stage=d.code==='offline'?'client':['incomplete','data_error','idle_timeout','stream_error','link_timeout'].includes(d.code)?'stream':stage;
   d.result=(r.generated&&!probe)||['incomplete','stream_error'].includes(d.code)?'partial':'failed';
   if(['incomplete','stream_error'].includes(d.code))d.ended=false;
   if(d.stage==='stream'&&d.stream==null&&d.attempts.at(-1)?.status===200)d.stream=false;
  }
  if(!probe&&r.generated)d.partial=true;
 }finally{
  clearTimeout(tick);clearTimeout(timeout);clearTimeout(total);release();
  document.removeEventListener('visibilitychange',visible);document.removeEventListener('visibilitychange',resume);document.removeEventListener('freeze',freeze);window.removeEventListener('offline',offline);window.removeEventListener('pagehide',hide);window.removeEventListener('beforeunload',departing);clearTimeout(leaveTimer);
  r.ctl.abort();
  if(d.result!=='unknown'){d.end=Date.now();d.elapsed=Math.max(0,d.end-d.start)}
  const last=d.attempts.at(-1);if(last&&d.elapsed!=null)last.duration??=Math.max(0,d.elapsed-last.start);
  if(d.result==='unknown')claudeSave(d);else claudeMark(d,'finish');
 }
}
