// One policy for the Worker and the embedded client (milliseconds).
const claudeLimits={
 site:30000,health:20000,headers:90000,idle:120000,firstSignal:150000,
 firstText:480000,progress:180000,heartbeat:15000,clientIdle:60000,
 chat:600000,explore:600000,summary:300000,hyps:300000,memory:120000,grace:45000,
 attempts:3,retryBudget:30000,errorBody:5000,backoff:600,jitter:250
};
const claudeUsage=['input_tokens','output_tokens','cache_read_input_tokens','cache_creation_input_tokens','cache_hit'];
const claudeReasons=['end_turn','max_tokens','length','stop_sequence','refusal','tool_use','pause_turn','model_context_window_exceeded'];
function claudeFailure(status,problem){
 const e=problem?.error||problem;
 const hint=[e?.type,e?.code,e?.message].filter(s=>typeof s==='string').join(' ').toLowerCase();
 if(/insufficient[_ ](funds|balance|credit|quota)|quota[_ ](exceeded|exhausted)|exceeded.*quota|credit balance.*(low|insufficient)|out of credit|额度不足|余额不足/.test(hint))return 'quota_exceeded';
 if(/context[_ ](window|length)|too many (input )?tokens|prompt is too long|上下文过长/.test(hint)||status===413)return 'too_large';
 if(/unsupported[_ ](parameter|model)|(?:effort|thinking|output_config|xhigh|max_tokens).*(?:invalid|not supported|unsupported|unknown|not permitted)|(?:invalid|unsupported|unknown).*(?:effort|thinking|output_config|xhigh|max_tokens)/.test(hint))return 'unsupported';
 if([401,403].includes(status)||/authentication_error|invalid_api_key|permission_error/.test(hint))return 'provider_auth';
 if(/rate[_ ]limit|too many requests|请求过于频繁/.test(hint))return 'rate_limited';
 if(status===429)return 'upstream_limited';
 if(status===400||status===422)return 'rejected';
 return 'upstream_error';
}
// Only actual model events count as progress. Empty deltas and pings cannot
// keep inference alive. A complete SSE record requires an empty line.
function claudeSignal(e){
 if(e.type==='message_start'&&e.message)return 'model';
 if(e.type==='content_block_start'&&e.content_block?.type==='thinking')return 'thinking';
 const v=e.type==='content_block_start'?e.content_block:e.type==='content_block_delta'?e.delta:null;
 if(v?.type==='thinking_delta'&&v.thinking)return 'thinking';
 if(['text','text_delta'].includes(v?.type)&&typeof v.text==='string'&&v.text)return 'text';
 if(e.type==='message_delta'&&e.delta?.stop_reason)return 'model';
}
async function readClaudeSSE(body,signal,consume,onBytes=()=>{}){
 const reader=body.getReader(),decoder=new TextDecoder('utf-8',{fatal:true});
 let buffer='',done=false;
 const cancel=()=>reader.cancel().catch(()=>{});
 signal.addEventListener('abort',cancel,{once:true});
 try{
  for(;;){
   signal.throwIfAborted();
   const chunk=await reader.read();
   signal.throwIfAborted();
   if(chunk.done)done=true;
   else if(chunk.value.length)onBytes();
   try{buffer+=decoder.decode(chunk.value,{stream:!done});}catch{throw {code:'data_error'};}
   let sep;
   while((sep=/\r\n\r\n|\n\r?\n|\r\r(?!\n)/.exec(buffer))){
    const lines=buffer.slice(0,sep.index).split(/\r\n?|\n/);
    buffer=buffer.slice(sep.index+sep[0].length);
    const data=lines.filter(l=>l.startsWith('data:')).map(l=>l.slice(5).trimStart()).join('\n');
    if(!data)continue;
    let e;
    try{e=JSON.parse(data);}catch{throw {code:'data_error'};}
    if(typeof e?.type!=='string')throw {code:'data_error'};
    if(consume(e)===true)return;
   }
   if(buffer.length>1048576)throw {code:'data_error'};
   if(done)throw {code:'incomplete'};
  }
 }finally{
  signal.removeEventListener('abort',cancel);
  if(!done)cancel();
  reader.releaseLock();
 }
}
export {claudeLimits,claudeUsage,claudeReasons,claudeFailure,claudeSignal,readClaudeSSE};
