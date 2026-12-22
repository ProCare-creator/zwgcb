// Technical data never enters the journal, its draft store or cloud backups.
const claudeModes={chat:'自由对话',explore:'探索',summary:'总结',hyps:'提炼假设',health:'基础检测',probe:'真实模型检测'};
const claudeResults={unknown:'未确认完成',ok:'成功',failed:'失败',partial:'中断',stopped:'主动停止'};
const claudeStages={client:'前端',site:'网站服务端',access:'授权',relay:'上游',stream:'流式传输',output:'模型输出'};
const claudeEvents={start:'开始请求',response:'网站首次响应',authorized:'权限与配置检查通过',attempt:'尝试连接',headers:'上游响应',outcome:'尝试结束',model:'首次模型信号',thinking:'首次思考信号',text:'首次正文',stop:'收到结束事件',result:'收到提炼结果',hidden:'页面隐藏',visible:'返回前台',offline:'网络离线',finish:'结束'};
const claudeErrors={
 offline:'当前网络不可用，请检查网络连接。',site:'暂时无法连接网站服务。',unauthorized:'请重新确认 Claude 使用权限。',forbidden:'请重新确认 Claude 使用权限。',no_session:'登录已过期，请重新登录。',identity_changed:'账号已变化，请刷新页面。',accounts_unavailable:'授权服务暂不可用。',
 provider_auth:'上游拒绝访问，请联系管理员检查服务凭据或权限。',not_configured:'AI 服务配置异常，请联系管理员。',quota_exceeded:'当前 AI 服务额度不足。',rate_limited:'请求较为频繁，请稍后重试。',upstream_limited:'上游限制了请求，额度或频率原因尚未确认。',unsupported:'当前模型服务不支持所需配置。',too_large:'当前内容过长，请开启新对话或调整材料。',bad_request:'请求格式未通过检查。',rejected:'上游拒绝了请求，具体原因尚未确认。',redirect:'服务转向异常，请联系管理员。',unreachable:'模型节点无法建立连接。',connect_timeout:'建立连接超时。',headers_timeout:'等待上游首次响应超时。',site_timeout:'等待网站响应超时。',idle_timeout:'上游传输超时。',link_timeout:'网站数据传输超时。',signal_timeout:'等待首次模型信号超时。',text_timeout:'等待首次正文超时。',progress_timeout:'长时间未收到模型进展。',total_timeout:'本次请求已达到总时限。',upstream_error:'模型服务暂时不可用，请稍后重试。',network:'上游连接异常，请求是否受理尚未确认。',stream_error:'回复过程中连接中断。',incomplete:'未收到完整结束事件。',data_error:'回复数据接收异常。',max_tokens:'本次回答已达到输出限制，可继续生成。',thinking_limit:'这次想得太久，没来得及回答，请重试',stopped:'已停止生成，回答未完成。',unknown:'本次请求未完成，原因尚未确认。',mismatch:'测试回复与 OK 不符。',storage:'本机保存失败，本次请求未发送。'
};
const claudeNode=n=>n==='primary'?'主节点':n==='backup'?'备用节点':'未获取';
const claudeNum=n=>Number.isSafeInteger(n)&&n>=0?n:undefined;
const claudeEnum=(v,map)=>typeof v==='string'&&Object.hasOwn(map,v)?v:undefined;
const claudeModel=v=>typeof v==='string'&&/^claude-(?:sonnet|opus|haiku)-\d{1,2}(?:[.-]\d{1,2})?(?:-\d{8})?$/.test(v)?v:undefined;
const claudeId=v=>typeof v==='string'&&/^REQ-[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(v)?v:undefined;
const saveHints={
 quota:'浏览器存储额度不足。请保留页面，腾出空间，勿清除网站数据。',
 conflict:'另一页或另一份记录已更新。请先复制输入，核对最新记录。',
 identity:'当前账号发生变化。请保留输入并核对账号。',
 blocked:'浏览器禁止写入。请检查本站的存储权限。',
 closed:'数据库连接已失效。请先复制未保存内容，再重新打开原入口。',
 abort:'保存事务已中止。请保留页面，稍后重试保存。',
 data:'记录格式异常。请保留原内容和诊断信息。',
 unknown:'未能确定保存失败的原因。请保留页面和输入。'
};
function chatStorageError(d,e,step){
 const names={QuotaExceededError:'quota',SecurityError:'blocked',NotAllowedError:'blocked',
  InvalidStateError:'closed',TransactionInactiveError:'closed',AbortError:'abort',DataCloneError:'data',DataError:'data'};
 const reason=/账号已变化/.test(e?.message)?'identity':/另一个页面|已改变|已变更|两处更改/.test(e?.message)?'conflict':
  Object.hasOwn(names,e?.name)?names[e.name]:'unknown';
 d.saveStep=step;d.saveReason=reason;
 d.saveStore=typeof mode!=='undefined'&&mode==='idb'?'IndexedDB':typeof mode!=='undefined'&&mode==='local'?'localStorage':'unknown';
 return saveHints[reason];
}
function claudeSafe(d){
 if(d?.v!==1||!claudeId(d.id)||!claudeEnum(d.mode,claudeModes)||!claudeNum(d.start)||d.start>8640000000000000)return;
 const out={v:1,id:d.id,mode:d.mode,start:d.start,result:claudeEnum(d.result,claudeResults)||'unknown',
  model:claudeModel(d.model),returned:claudeModel(d.returned),summaryModel:claudeModel(d.summaryModel),
  effort:['medium','high','xhigh'].includes(d.effort)?d.effort:undefined,code:claudeEnum(d.code,claudeErrors),
  stage:claudeEnum(d.stage,claudeStages),stopReason:claudeReasons.includes(d.stopReason)?d.stopReason:undefined};
 for(const k of ['end','elapsed','status','max','response','firstSignal','firstText','after',...claudeUsage])out[k]=claudeNum(d[k]);
 for(const k of ['online','configured','sent','thinking','ended','partial','authorized','stream','backup','cache_hit'])if(typeof d[k]==='boolean')out[k]=d[k];
 out.events=(Array.isArray(d.events)?d.events:[]).filter(e=>claudeEnum(e?.name,claudeEvents)&&claudeNum(e.ms)!=null).slice(-48).map(e=>({name:e.name,ms:e.ms,n:claudeNum(e.n)}));
 out.attempts=(Array.isArray(d.attempts)?d.attempts:[]).slice(0,3).filter(a=>['primary','backup'].includes(a?.node)).map(a=>{
  const item={node:a.node,code:claudeEnum(a.code,claudeErrors)};
  for(const k of ['n','status','ms','duration','delay','after','start','wait'])item[k]=claudeNum(a[k]);
  return item;
 });
 if(['before','after'].includes(d.saveStep)&&claudeEnum(d.saveReason,saveHints)){
  out.saveStep=d.saveStep;out.saveReason=d.saveReason;
  out.saveStore=['IndexedDB','localStorage'].includes(d.saveStore)?d.saveStore:'unknown';
 }
 if(d.localRetry===true)out.localRetry=true;
 return out;
}
const claudeHistoryKey=mode=>['health','probe'].includes(mode)?'stream20-claude-tests-v1':'stream20-claude-history-v1';
const claudeRecent=new Map();
let claudeStorageIssue=false;
function claudeHistory(mode='chat'){
 if(identityLife.signal.aborted)return [];
 const key=claudeHistoryKey(mode);
 let data=[];
 try{data=JSON.parse(localStorage.getItem(key)||'[]').map(claudeSafe).filter(Boolean)}catch{claudeStorageIssue=true}
 const records=new Map(data.map(d=>[d.id,d]));
 for(const d of claudeRecent.values())if(claudeHistoryKey(d.mode)===key)records.set(d.id,d);
 return [...records.values()].sort((a,b)=>b.start-a.start).slice(0,30);
}
function claudeSave(d){
 if(identityLife.signal.aborted||d.cleared)return;
 const safe=claudeSafe(d);if(!safe)return;
 const key=claudeHistoryKey(d.mode);
 const rows=[safe,...claudeHistory(d.mode).filter(r=>r.id!==safe.id)].sort((a,b)=>b.start-a.start).slice(0,30);
 try{localStorage.setItem(key,JSON.stringify(rows));claudeRecent.delete(d.id)}
 catch{claudeStorageIssue=true;claudeRecent.set(d.id,safe);if(claudeRecent.size>60)claudeRecent.delete(claudeRecent.keys().next().value)}
}
function claudeMark(d,name,n){
 const ms=Math.max(0,Date.now()-d.start);
 if(d.events.length<32||!['hidden','visible'].includes(name))d.events.push({name,ms,n});
 claudeSave(d);
}
function aiNewDiagnostic(endpoint){
 const mode=endpoint.split('/').pop();
 const d={v:1,id:'REQ-'+crypto.randomUUID(),mode,start:Date.now(),online:navigator.onLine,result:'unknown',attempts:[],events:[]};
 if(!['health','probe'].includes(mode))ai.diag=d;
 claudeMark(d,'start');
 return d;
}
function claudeClear(){
 for(const k of ['chat','health'])localStorage.removeItem(claudeHistoryKey(k));
 claudeRecent.clear();claudeStorageIssue=false;
 for(const r of [ai.request,ai.hypRequest,chat.request,ai.test])if(r?.diag)r.diag.cleared=true;
 ai.diag=null;
}
const claudeTime=t=>t==null?'未获取':new Date(t).toLocaleString('zh-CN',{hour12:false,timeZone:globalThis.StreamZone?.selected||undefined});
const claudeDuration=t=>t==null?'未获取':(t/1000).toFixed(3)+' 秒';
const claudeYes=v=>v==null?'未获取':v?'是':'否';
function claudeReport(raw){
 const d=claudeSafe(raw);if(!d)return '';
 const a=d.attempts,last=a.at(-1),basic=d.mode==='health',stream=!basic&&d.mode!=='hyps';
 const check=b=>b==null?'未获取':b?'正常':'异常';
 const rows=[
 ['请求编号',d.id],['类型',claudeModes[d.mode]],['结果',claudeResults[d.result]],['开始',claudeTime(d.start)],['结束',claudeTime(d.end)],...(d.code?[[ '故障阶段',claudeStages[d.stage]],['错误分类',d.code],['说明',claudeErrors[d.code]]]:[]),
 ['浏览器联网信号',check(d.online)],['网站 HTTP',d.status],['网站服务',check(d.status!=null?d.status<500:d.code==='site'?false:undefined)],['Claude 权限',check(d.authorized)],['服务配置',check(d.configured)],['模型调用',basic?'未检测':d.result==='ok'?'正常':d.firstText!=null?'已收到正文':d.stage==='relay'?'异常':undefined],
 ['收到有效流事件',stream?claudeYes(d.stream):'未检测'],['收到结束事件',stream?claudeYes(d.ended):'未检测'],['完整回复',basic?'未检测':d.result==='ok'?'正常':d.firstText!=null?'异常':'未获取'],['结束原因',d.code||d.stopReason],['模型停止原因',d.stopReason],['收到思考信号',claudeYes(d.thinking)],['已保留部分内容',claudeYes(d.partial)],
 [basic?'对话模型':'请求模型',d.model],...(basic?[['总结模型',d.summaryModel],['备用配置',claudeYes(d.backup)]]:[]),['返回模型',d.returned],['项目要求强度',d.mode==='summary'?'high':d.mode==='hyps'?'medium':'xhigh'],['服务端配置强度',d.effort],['发起上游调用的强度',d.sent?d.effort:undefined],['上游确认生效强度',undefined],['最大输出 Token',d.max],
 ['连接耗时',undefined],['网站首次响应',claudeDuration(d.response)],['首次模型信号',claudeDuration(d.firstSignal)],['首次正文',claudeDuration(d.firstText)],['总耗时',claudeDuration(d.elapsed)],
 ...claudeUsage.map(k=>[k,d[k]]),['当前节点',claudeNode(last?.node)],['上游 HTTP',last?.status],['自动重试',a.length?a.length-1:undefined],['切换备用后成功',a.some(v=>v.node==='backup')?claudeYes(last.node==='backup'&&d.result==='ok'):'未切换'],['服务建议等待',claudeDuration(d.after)]
 ];
 const attempts=a.map(t=>['第 '+t.n+' 次',claudeNode(t.node)+' · HTTP '+(t.status??'未获取')+' · 上游首响应 '+claudeDuration(t.ms)+' · '+(t.code||claudeResults[d.result])+' · 耗时 '+claudeDuration(t.duration)+(t.delay!=null?' · 计划等待 '+claudeDuration(t.delay):'')+(t.wait!=null?' · 实际等待 '+claudeDuration(t.wait):'')+(t.after!=null?' · Retry-After '+claudeDuration(t.after):'')]);
 const timeline=d.events.map(e=>['+'+claudeDuration(e.ms),claudeEvents[e.name]+(e.n?' · 第 '+e.n+' 次 '+claudeNode(a[e.n-1]?.node):'')]);
 if(d.code==='storage'||d.saveStep==='before'){
  rows.splice(rows.findIndex(([k])=>k==='浏览器联网信号'));
  rows.push(['请求发送','未发送，未调用模型'],['总耗时',claudeDuration(d.elapsed)]);
 }
 if(d.saveStep)rows.splice(rows.findIndex(([k])=>k==='结果')+1,0,
  ['保存失败位置',d.saveStep==='before'?'发送前保存问题':'请求结束后保存对话'],['存储方式',d.saveStore],
  ['保存错误',d.saveReason],['处理建议',saveHints[d.saveReason]]);
 if(d.localRetry)rows.push(['本机自动重试','1 次，仅重试写入']);
 return [...rows,...attempts,...timeline].map(([k,v])=>k+'  '+(v??'未获取')).join('\n');
}
