function claudeDetailLink(id,label='查看诊断'){
 return claudeId(id)?'<button type="button" class="linkbtn" data-claude="'+id+'">'+label+'</button>':'';
}
function claudeSources(g){
 if(!g)return '';
 let links=claudeDetailLink(g.id)||'<span class="fine">该回答对应的诊断记录已不在当前保存范围内。</span>';
 if(g.version&&g.version!==g.id){
  links+=claudeDetailLink(g.version,'初始生成诊断');
  const earlier=(g.contributors||[]).filter(id=>id!==g.version);
  if(earlier.length)links+='<details><summary>此前续写诊断</summary>'+earlier.map((id,i)=>claudeDetailLink(id,'续写 '+(i+1))).join('')+'</details>';
 }
 return links+claudeDetailLink(g.lastFailure,'最近失败诊断');
}
function claudeActions(mode,g,text){
 const {id,previous}=g;
 const action=(label,op)=>'<button type="button" class="linkbtn" data-act="'+mode+'Recover" data-id="'+esc(id)+'" data-op="'+op+'">'+label+'</button>';
 return '<div class="claude-actions">'+(text?action('继续生成','continue'):'')+action(text?'重新生成':'重试','retry')+(previous?action('恢复原回答','restore'):'')+claudeSources(g)+'</div>';
}
function claudeSettings(){
 if(!accountHost)return '';
 return '<section class="card" id="'+(AI_ON?'settings-ai':'settings-claude')+'" ><h2 class="stage">Claude 服务</h2><button type="button" class="btn ghost sm" data-claude="open">服务状态与故障诊断</button></section>';
}
function claudeDetails(row){
 if(!row)return '<p class="fine">该回答对应的诊断记录已不在当前保存范围内，可能已清空或超过保留上限。</p>';
 let section='';
 return '<dl class="claude-facts">'+claudeReport(row).split('\n').map(line=>{
  const i=line.indexOf('  '),label=line.slice(0,i),v=line.slice(i+2);
  const heading=({'浏览器联网信号':'连接与输出','请求模型':'模型配置','对话模型':'模型配置','连接耗时':'阶段耗时','input_tokens':'用量与节点','第 1 次':'节点尝试'})[label]||(label.startsWith('+')&&section!=='时间线'?'时间线':'');
  if(heading)section=heading;
  return (heading?'</dl><h3>'+heading+'</h3><dl class="claude-facts">':'')+'<dt>'+esc(label)+'</dt><dd>'+esc(v)+'</dd>';
 }).join('')+'</dl>';
}
const claudePanel={filter:'all',query:'',current:null};
function claudeMatches(d){
 return (claudePanel.filter==='all'||d.result===claudePanel.filter)&&d.id.toLowerCase().includes(claudePanel.query.toLowerCase());
}
function claudeRows(rows){
 return rows.map(d=>'<button type="button" class="claude-row" data-claude="'+d.id+'"><span>'+claudeModes[d.mode]+' · '+claudeResults[d.result]+'</span><small>'+claudeTime(d.start)+' ›</small><small>'+esc(claudeProblem(d)||claudeDuration(d.elapsed))+(d.attempts.some(t=>t.node==='backup')?' · 经过备用节点':'')+'</small></button>').join('')||'<p class="fine">暂无记录</p>';
}
function claudeShow(id){
 const dialog=$('#claude-center'),history=claudeHistory(),tests=claudeHistory('health');
 const button=(v,t)=>'<button type="button" class="linkbtn" data-claude="'+v+'">'+t+'</button>';
 const title=t=>'<div class="row"><h2 class="stage">'+t+'</h2>'+button('close','关闭')+'</div>';
 const row=[...history,...tests].find(d=>d.id===id);
 claudePanel.current=id;
 if(id){
  dialog.innerHTML=title('请求详情')+'<div class="claude-actions">'+button('back','‹ 请求历史')+(row?button('copy','复制本条诊断'):'')+'</div>'+claudeDetails(row);
 }else{
  const test=ai.test;
  dialog.innerHTML=title('Claude 服务诊断')+'<h3>最近业务请求</h3>'+claudeRows(history.slice(0,1))+
   '<h3>连接检测</h3><p class="fine">基础检测仅检查网站、权限与配置，不调用模型。真实检测只发送「只回复 OK」，可能产生费用。</p>'+
   '<div class="claude-actions">'+(test?claudeStatus(test)+button('stop','停止检测'):button('health','基础检测')+button('probe','真实模型检测'))+'</div>'+
   claudeRows(tests.slice(0,1))+(tests.length>1?'<details><summary>更多检测记录</summary>'+claudeRows(tests.slice(1))+'</details>':'')+
   '<h3>请求历史 · 本机最近 30 次</h3><div class="claude-actions"><select aria-label="筛选请求" id="claude-filter">'+Object.entries({all:'全部',...claudeResults}).map(([v,n])=>'<option value="'+v+'"'+(v===claudePanel.filter?' selected':'')+'>'+n+'</option>').join('')+'</select><input id="claude-search" placeholder="按请求编号查找" aria-label="请求编号" value="'+esc(claudePanel.query)+'"></div>'+
   '<div class="claude-actions">'+button('batch','复制筛选结果')+button('clear','清空诊断记录')+'</div><div id="claude-list">'+claudeRows(history.filter(claudeMatches))+'</div>';
  const refilter=()=>{claudePanel.filter=$('#claude-filter').value;claudePanel.query=$('#claude-search').value.trim();$('#claude-list').innerHTML=claudeRows(history.filter(claudeMatches))};
  $('#claude-filter').onchange=refilter;$('#claude-search').oninput=refilter;
 }
 if(claudeStorageIssue)dialog.insertAdjacentHTML('afterbegin','<p class="ai-error">本机诊断存储异常，部分记录可能仅本次可见。</p>');
 if(!dialog.open)dialog.showModal();dialog.scrollTop=0;
}
async function claudeCheck(mode){
 if(claudeBusy()||identityLife.signal.aborted)return;
 if(mode==='probe'&&!window.confirm('真实模型检测将发送一次简短的 Claude 请求，可能产生少量 API 调用费用。继续吗？'))return;
 const r=ai.test={ctl:new AbortController(),text:'',thinking:'',diag:aiNewDiagnostic(mode)};
 claudeShow();
 try{await claudeRequest(r,mode==='probe'?{messages:[{role:'user',content:'只回复 OK'}]}:null)}
 finally{
  ai.test=null;
  if($('#claude-center').open&&!identityLife.signal.aborted&&!claudePanel.current)claudeShow(r.diag.id);
 }
}
document.addEventListener('click',async e=>{
 const cmd=e.target.closest?.('[data-claude]')?.dataset.claude;
 if(!cmd||identityLife.signal.aborted)return;
 e.preventDefault();
 const dialog=$('#claude-center');
 if(cmd==='close')dialog.close();
 if(cmd==='open'){claudePanel.filter='all';claudePanel.query='';claudeShow()}
 if(cmd==='back')claudeShow();
 if(claudeId(cmd))claudeShow(cmd);
 if(cmd==='health'||cmd==='probe')await claudeCheck(cmd);
 if(cmd==='stop'&&ai.test){ai.test.stopped=true;ai.test.ctl.abort()}
 if(cmd==='clear'&&window.confirm('清空本机本账号的业务诊断和检测记录？聊天、复盘和设置会保留。')){
  try{claudeClear();claudeShow()}catch{toast('清空失败，请检查存储权限。')}
 }
 if(cmd==='copy'||cmd==='batch'){
  const rows=cmd==='batch'?claudeHistory().filter(claudeMatches):[...claudeHistory(),...claudeHistory('health')].filter(d=>d.id===claudePanel.current);
  if(!rows.length)return toast('没有可复制的记录。');
  const text=rows.map(claudeReport).join('\n\n——\n\n');
  try{await navigator.clipboard.writeText(text);if(dialog.open)dialog.querySelector('[data-claude="'+cmd+'"]').textContent='已复制 '+rows.length+' 条'}
  catch{if(dialog.open){const field=document.createElement('textarea');field.readOnly=true;field.value=text;dialog.prepend(field);field.select()}}
 }
});
identityLife.signal.addEventListener('abort',()=>{
 claudeRecent.clear();ai.diag=null;ai.test?.ctl.abort();$('#claude-center')?.replaceChildren?.();
});

$('#claude-center')?.addEventListener('close',()=>{if(ai.test){ai.test.stopped=true;ai.test.ctl.abort()}});
