/* AI UI is embedded in index.html; no external runtime script or real-key mock. */
const AI_ERRORS=claudeErrors;
const AI_GROUPS=[['review','当天复盘'],['preds','预测'],['caps','随手记'],['events','单件复盘'],['archives','对话存档'],['hyps','当天关联的假设'],['timeline','时序']];
const ai={sessions:new Map(),date:null,models:null,request:null,confirm:null,texts:new Map(),diag:null,hypResults:new Map(),hypRequest:null};
let AI_ON=initialClaudeAccess;
function aiFetch(url,options){
 const signal=AbortSignal.any([identityLife.signal,options.signal]);
 return fetch(url,{...options,signal,headers:{...options.headers,'x-journal-owner':accountUser?.id||'guest'}});
}
if(accountHost&&!AI_ON)document.documentElement?.classList.add('journal-no-ai');
function aiSession(k=ai.date){
 if(!ai.sessions.has(k)){
  const saved=drafts['ai-explore:'+k]||{},messages=Array.isArray(saved.messages)?saved.messages.filter(m=>['user','assistant'].includes(m.role)&&typeof m.content==='string'):[];
  let input=typeof saved.input==='string'?saved.input:'';if(messages.at(-1)?.role==='user'&&!input)input=messages.pop().content;
  ai.sessions.set(k,{date:k,tab:'summary',messages,input,materials:saved.materials||null,selection:saved.selection||null,contextSummary:saved.contextSummary||'',roundModel:saved.model||'',roundId:saved.id||newId(),consent:null,summaryPreview:drafts['ai-summary:'+k]?.text||null,summaryNotice:'',exploreNotice:messages.length||input?'已恢复本机草稿':'',summaryError:'',exploreError:'',retry:null,tokens:0});
 }
 return ai.sessions.get(k);
}
function aiSelection(){return Object.assign({review:true,preds:true,caps:true,events:false,timeline:false,archives:false,hyps:false},uiPrefs.aiMaterials||{});}
function aiReviewText(d){
 const e=d.evening;if(!e)return '';const r=e.raw||{},lines=[],add=(label,value)=>{if(value)lines.push(label+'：'+String(value));};
 if(e.mode==='min'){add('不一样的一刻',r.q1);add('在乎的',r.q2);}
 else{const a=r.A||{},c=r.C||{},next=r.E||{};add('时间最多的三块',[a.b0,a.b1,a.b2].filter(Boolean).join(' / '));add('主动做的事',a.self);add('意外回看',r.surprise);[['那一刻','fact'],['脑子里的原话','quote'],['身体感觉','body'],['做了什么','did'],['在乎的','care'],['第三人称回看','third']].forEach(([l,f])=>add(l,c[f]));add('明天留意',next.watch);add('明天的预测',next.tmr);}
 add('写下的假设',e.D&&e.D.text);return lines.join('\n');
}
function aiGroups(k){
 const d=S.days[k]||newDay(k),evs=eventsOn(k),arcs=archivesOn(k),ids=new Set();
 (d.preds||[]).forEach(p=>{if(p.hid)ids.add(p.hid);});(d.caps||[]).forEach(c=>{if(c.hyp)ids.add(c.hyp);});
 if(d.evening&&d.evening.D&&d.evening.D.hid)ids.add(d.evening.D.hid);evs.forEach(e=>{if(e.Dres&&e.Dres.hid)ids.add(e.Dres.hid);});
 const hyps=Object.values(S.hyps).filter(h=>ids.has(h.id)||(h.ev||[]).some(e=>e.date===k));
 return {timeline:tlMaterials(d,k),review:aiReviewText(d),preds:(d.preds||[]).map(p=>({text:p.text||'',result:p.result||'',actual:p.actual||''})),caps:(d.caps||[]).filter(c=>captureVisible(k,c)).map(c=>({time:hm(c.at),fact:c.fact||'',emos:c.emos||[],inten:c.inten||0,quote:c.quote||'',care:c.care||''})),events:evs.map(eventText).join('\n\n'),archives:arcs.map(a=>{const x=a.data||{},s=x.summary||{},deep=x.deep_dive||{};return [s.headline,...(s.points||[]),deep.moment,...(deep.timeline||[]),...(x.open_questions||[])].filter(Boolean).join('\n');}).join('\n\n'),hyps:hyps.map(h=>({no:h.no||0,text:hypText(h),sup:evCount(h,'sup'),con:evCount(h,'con')}))};
}
function aiMaterials(k,selection){
 const g=aiGroups(k),parts=[];['review','events','archives'].forEach(key=>{if(selection[key]&&g[key])parts.push(AI_GROUPS.find(x=>x[0]===key)[1]+'\n'+g[key]);});
 return {...(selection.timeline?{timeline:g.timeline}:{}),review:parts.join('\n\n'),preds:selection.preds?g.preds:[],caps:selection.caps?g.caps:[],hyps:selection.hyps?g.hyps:[]};
}
function aiMaterialLabel(s){
 if(s.materials){const m=s.materials;return [m.timeline?.length?'时序 '+m.timeline.length+' 项':'',m.review?'当天文字材料':'',m.preds.length?'预测 '+m.preds.length+' 条':'',m.caps.length?'随手记 '+m.caps.length+' 条':'',m.hyps.length?'当天关联假设 '+m.hyps.length+' 条':''].filter(Boolean).join('、')+'（本轮已固定）';}
 const selection=s.selection||aiSelection(),g=aiGroups(s.date);return AI_GROUPS.filter(([key])=>selection[key]&&(typeof g[key]==='string'?g[key].length:g[key].length)).map(([key,label])=>label+(Array.isArray(g[key])?' '+g[key].length+' 条':'')).join('、')||'尚未选择材料';
}
// A saved exploration can already be the source of a confirmed hypothesis.
// Fork a changed conversation before publishing a draft or another source.
function aiExploreRecord(id,model,messages,history=[]){
 const rows=messages.map(m=>({role:m.role,content:m.content,...(m.partial?{partial:true}:{}),
  ...(m.stopReason?{stopReason:m.stopReason}:{}),...(m.generation?{generation:clone(m.generation)}:{})}));
 const saved=history.find(x=>x.id===id);
 if(saved){
  if(JSON.stringify(saved.messages)===JSON.stringify(rows))return saved;
  id=crypto.randomUUID();
 }
 return {id,at:new Date().toISOString(),model:model||'',messages:rows};
}
function aiSaveDraft(s){
 if(!s.messages.length&&!s.input){delete drafts['ai-explore:'+s.date];return saveDrafts();}
 const live=ai.request&&ai.request.session===s&&ai.request.mode==='explore'&&!ai.request.finished?ai.request:null;
 const messages=clone(s.messages).concat(live?[{role:'assistant',content:live.text,partial:true,generation:clone(live.generation)}]:s.retry?.generation?[{role:'assistant',content:'',partial:true,generation:clone(s.retry.generation)}]:[]);
 const history=S.days[s.date]?.ai?.explores;
 if(history?.some(x=>x.id===s.roundId)&&(!live||claudeContributed(live))){
  s.roundId=aiExploreRecord(s.roundId,s.roundModel,messages,history).id;
 }
 drafts['ai-explore:'+s.date]={id:s.roundId,messages,input:s.input,materials:clone(s.materials),selection:clone(s.selection),contextSummary:s.contextSummary,model:s.roundModel};
 const ok=saveDrafts();if(!ok)s.exploreNotice='草稿未存成功，请先保留页面。';return ok;
}
function aiHasRecords(k){const d=S.days[k]||{};return !!(d.tl?.length||d.tlShort?.length||d.plan?.length||d.evening||(d.preds||[]).length||(d.caps||[]).length||eventsOn(k).length||archivesOn(k).length||d.ai||drafts['ai-explore:'+k]||drafts['ai-summary:'+k]);}
function aiSummaryStatus(item){
 if(!item)return '还没总结';
 if(item.stopped)return '上次总结已停止';
 if(['max_tokens','length'].includes(item.stopReason))return '上次总结已截断';
 return item.generation?.state==='ok'?'已总结':'已有总结';
}
function aiEntry(k){
 if(!aiHasRecords(k))return '';
 if(!AI_ON)return '<button type="button" class="ai-entry" data-act="aiOpen" data-key="'+k+'">和 Claude 聊一聊</button>';const saved=(S.days[k]||{}).ai||{},count=(saved.explores||[]).length,status=aiSummaryStatus(saved.summary)+(count?' · 探索 '+count+' 次':'');
 const draft=drafts['ai-explore:'+k];
 return '<button type="button" class="ai-entry" data-act="aiOpen" data-key="'+k+'"><span>和 Claude 聊一聊</span><small>'+(draft?'继续探索草稿':!navigator.onLine?'离线阅读':!saved.summary&&!count?'还没聊过':status)+'</small><span aria-hidden="true">›</span></button>';
}
function aiTextSlot(id,text,cls=''){ai.texts.set(id,String(text||''));return '<div class="ai-prose '+cls+'" id="'+id+'"></div>';}
function aiSummaryBlock(k){if(!AI_ON)return '';const saved=(S.days[k]||{}).ai&&S.days[k].ai.summary;if(!saved||!saved.text)return '';return '<button type="button" class="ai-summary-link" data-act="aiOpen" data-key="'+k+'" aria-label="阅读 AI 总结"><span class="ai-eyebrow">Claude 的总结'+' · '+aiSummaryStatus(saved)+'</span>'+aiTextSlot('ai-card-summary',saved.text,'ai-six-lines')+'<span class="ai-summary-foot">查看总结 <span aria-hidden="true">›</span></span></button>';}
function aiParagraphs(el,text){if(!el)return;const fragment=document.createDocumentFragment();String(text||'').split(/\n\s*\n/).forEach(part=>{const p=document.createElement('p');p.textContent=part;fragment.append(p);});el.replaceChildren(fragment);}
function aiHydrate(){aiHypReveal();ai.texts.forEach((text,id)=>aiParagraphs(document.getElementById(id),text));if(route==='ai')aiPaint();}
function aiPaint(){
 const r=ai.request;if(!r||route!=='ai'||r.session.date!==ai.date)return;const el=$('#ai-live-'+r.mode);if(!el)return;
 const near=window.innerHeight+window.scrollY>=document.documentElement.scrollHeight-160;aiParagraphs(el,r.text);el.classList.toggle('is-streaming',true);
 if(near&&r.mode==='explore')$('#ai-stream-anchor')?.scrollIntoView({block:'nearest',behavior:'auto'});
}
function aiRender(){render(true);}
function aiEnter(k,tab='summary'){
 if(!AI_ON||!validDate(k))return;ai.date=k;aiSession(k).tab=tab;sel=k;
 const hash='#ai?day='+k;if(location.hash===hash){route='ai';aiRender();}else location.hash=hash;
}
function aiTruncation(item){return ['max_tokens','length'].includes(item?.stopReason)?'<p class="fine" role="status">回答到上限被截断了</p>':item?.partial?'<p class="fine">未完成</p>':'';}
function aiErrorHTML(s,mode){
 const summary=mode==='summary',saved=summary?drafts['ai-summary:'+s.date]:s.messages.at(-1);
 const g=!summary&&s.retry?s.retry.generation:saved?.generation,active=ai.request?.session===s&&ai.request.mode===mode;
 let message=s[mode+'Error'],actions='';
 if(!active&&g&&g.state!=='ok'){
  const d=claudeHistory().find(d=>d.id===(g.lastFailure||g.id));
  message||=d&&d.result!=='ok'?claudeProblem(d):g.state==='stopped'?'已停止生成。':'本次回答未确认完成。';
  if(summary){
   if(!s.summaryUnsaved&&['max_tokens','length'].includes(g.stopReason))message='本次总结已达到输出长度限制，尚未完整生成。'+(g.lastFailure?message:'');
   if(saved.text&&!s.summaryUnsaved)message+='已保留未完成草稿。';
   if(S.days[s.date]?.ai?.summary)message+=S.days[s.date].ai.summary.generation?.state==='ok'?'上一次完整总结仍然保留。':'上一次总结仍然保留。';
  }
  actions=claudeActions(mode,g,summary?saved.text:s.retry?'':saved.content);
  if(message&&s[mode+'Id']&&![g.id,g.lastFailure].includes(s[mode+'Id']))actions=claudeDetailLink(s[mode+'Id'])+actions;
 }else if(!active&&message&&s[mode+'Id'])actions=claudeDetailLink(s[mode+'Id']);
 return (message?'<div class="ai-error" role="status">'+esc(message)+'</div>':'')+actions;
}
function aiMaterialLine(s){return '<p class="ai-material-line">将发送：'+esc(aiMaterialLabel(s))+' <button type="button" class="linkbtn" data-act="aiMaterials">修改</button></p>';}
function aiSummaryView(s){
 const old=(S.days[s.date]||{}).ai&&S.days[s.date].ai.summary,r=ai.request&&ai.request.session===s&&ai.request.mode==='summary'?ai.request:null;
 let html='<section class="ai-summary-pane" aria-label="总结">';
 if(r)html+=claudeStatus(r)+aiTextSlot('ai-live-summary',r.text,'is-streaming')+'<button type="button" class="btn ghost" data-act="aiStop">停止</button>'+(old?'<p class="fine">完整生成后才会替换上次总结。</p>':'');
 else if(old&&old.text)html+=(s.summaryPreview?'<button type="button" class="linkbtn" data-act="aiViewSaved">查看上次总结</button>':'')+'<p class="ai-eyebrow">从今天的材料里，看见一点线索</p>'+aiTextSlot('ai-saved-summary',old.text)+aiTruncation(old)+claudeSources(old.generation)+'<p class="ai-generated">'+md(s.date)+' · '+hm(old.at)+' 生成'+(old.stopped?' · 已停止':'')+'</p><div class="ai-summary-actions"><button type="button" class="btn" data-act="aiToExplore">带着总结去探索 <span aria-hidden="true">↗</span></button><button type="button" class="btn ghost" data-act="aiGenerate"'+(ai.request?' disabled':'')+'>重新生成</button></div>';
 else html+='<div class="ai-empty"><span class="ai-date-note">'+md(s.date)+' · 给这一天留一点回声</span><h2>把零散的片段，<br>连成一条线。</h2><p>从你选的记录里，回看发生了什么、<br>什么值得再观察。不急着给自己下结论。</p><button type="button" class="btn" data-act="aiGenerate"'+(ai.request||!navigator.onLine?' disabled':'')+'>生成总结 <span aria-hidden="true">↗</span></button></div>';
 if(!r&&s.summaryPreview)html+='<details class="ai-partial"'+disclosureAttrs('ai:partial:'+s.date)+'><summary>本次未完成的文字</summary>'+aiTextSlot('ai-summary-partial',s.summaryPreview)+'</details>';
 if(s.summaryNotice)html+='<p class="fine" role="status">'+esc(s.summaryNotice)+'</p>';
 return html+aiErrorHTML(s,'summary')+aiMaterialLine(s)+'</section>';
}
function aiExploreView(s){
 const r=ai.request&&ai.request.session===s&&ai.request.mode==='explore'?ai.request:null,saved=(S.days[s.date]||{}).ai||{},history=saved.explores||[];
 let h='<section class="ai-explore-pane" aria-label="探索">';
 if(!s.messages.length){h+='<div class="ai-explore-intro"><p class="ai-eyebrow">不用一次想明白</p><h2>从一个小问题开始。</h2><p class="fine">'+(saved.summary?'会带上当天的总结，和你选的材料一起聊。':'会从你选的当天材料出发，一次只聊一个问题。')+'</p><div class="ai-starters">'+['哪条预测的落空，最值得再看一眼？','有没有一个小细节，和我对自己的判断不同？','明天可以做什么小尝试，验证今天的发现？'].map((q,i)=>'<button type="button" data-act="aiStarter" data-v="'+i+'"><span>'+q+'</span><span aria-hidden="true">↗</span></button>').join('')+'</div></div>';}
 h+='<div class="ai-messages">'+s.messages.map((m,i)=>'<article class="ai-message '+m.role+'"><span class="ai-eyebrow">'+(m.role==='user'?'我':'Claude')+'</span>'+aiTextSlot('ai-message-'+i,m.content)+aiTruncation(m)+(m.generation?.state==='ok'||i<s.messages.length-1?claudeSources(m.generation):'')+'</article>').join('')+(r?'<article class="ai-message assistant"><span class="ai-eyebrow">Claude</span>'+claudeStatus(r)+aiTextSlot('ai-live-explore',r.text,'is-streaming')+'</article>':'')+'</div><div id="ai-stream-anchor"></div>';
 if(s.tokens>=30000||s.messages.length>=58)h+='<p class="ai-error">这轮内容已经很长了。先保存，再开新一轮继续探索。</p>';
 if(s.exploreNotice)h+='<p class="fine" role="status">'+esc(s.exploreNotice)+'</p>';
 h+=aiErrorHTML(s,'explore');
 h+='<div class="ai-composer">'+(typeof aiClock==='undefined'?'':aiClock.chip())+'<label class="sr-only" for="ai-question">继续探索</label><textarea id="ai-question" rows="2" placeholder="写下你的想法，或一个还没想清楚的问题…"'+(r?' disabled':'')+'>'+esc(s.input)+'</textarea><div class="ai-compose-tools"><span class="fine">仅本机草稿</span><button type="button" class="btn" data-act="'+(r?'aiStop':'aiSend')+'"'+(!r&&(ai.request||!navigator.onLine)?' disabled':'')+'>'+(r?'停止':s.retry&&!s.input?'重试这次追问':'发送')+'</button></div></div>'+aiMaterialLine(s);
 if(s.messages.length)h+='<div class="ai-round-actions"><button type="button" class="btn ghost" data-act="aiSaveExplore"'+(ai.request?' disabled':'')+'>保存这次探索</button>'+aiHypButton(s.roundId,s.messages.filter(m=>m.role==='assistant').length>=2)+'<button type="button" class="linkbtn" data-act="aiNewRound"'+(ai.request?' disabled':'')+'>开新一轮</button></div>'+aiHypCards(s.roundId);
 const historyHTML=history.length?history.slice().reverse().map((x,i)=>'<article class="ai-history-item" data-chat-id="'+esc(x.id)+'"><div class="row"><span class="fine">'+md(s.date)+' · '+hm(x.at)+' · '+x.messages.filter(m=>m.role==='user').length+' 次追问</span>'+aiHypButton(x.id,true)+'<button type="button" class="linkbtn" data-act="aiDeleteExplore" data-id="'+esc(x.id)+'">删除</button></div>'+aiHypCards(x.id)+x.messages.map((m,j)=>'<div class="ai-message '+m.role+'"><span class="ai-eyebrow">'+(m.role==='user'?'我':'Claude')+'</span>'+aiTextSlot('ai-history-'+i+'-'+j,m.content)+aiTruncation(m)+claudeSources(m.generation)+'</div>').join('')+'</article>').join(''):'<p class="fine">保存后，这一轮会收进当天记录。</p>';
 return h+foldHTML('ai:history:'+s.date,'ai-history','之前的探索（'+history.length+'）',historyHTML,{close:'收起之前的探索（'+history.length+'）',className:'ai-history'})+'</section>';
}
function vAI(){
 if(!ai.date){const k=new URLSearchParams(location.hash.split('?')[1]||'').get('day');ai.date=validDate(k)?k:sel;}const s=aiSession();aiHypRoute(s);
 return '<div class="ai-page"><div class="ai-tabs" role="tablist" aria-label="聊天方式">'+[['summary','总结'],['explore','探索']].map(([key,label])=>'<button type="button" role="tab" aria-selected="'+(s.tab===key)+'" data-act="aiTab" data-v="'+key+'">'+label+'</button>').join('')+'</div>'+(!navigator.onLine?'<p class="ai-error" role="status">需要联网。已有内容仍可阅读。</p>':'')+(ai.request&&ai.request.mode!==s.tab?'<p class="fine">'+(ai.request.mode==='summary'?'总结':'探索')+'正在生成 <button type="button" class="linkbtn" data-act="aiStop">停止</button></p>':'')+(s.tab==='summary'?aiSummaryView(s):aiExploreView(s))+'</div>';
}
function aiPrepareShell(){
 const active=route==='ai';document.body.classList.toggle('ai-mode',active);$('#ai-shell').hidden=!active;if(!active)return;
 document.body.classList.add('writing-mode');$('#writing-shell').hidden=true;$('#ai-title').textContent='和 Claude 聊一聊 · '+md(ai.date);$('#day-shell').hidden=true;$('#week-shell').hidden=true;
}
function aiSettings(){
 return accountHost?'':'<section class="card" id="settings-ai"><h2 class="stage">AI</h2><p class="fine">AI 只在 zwgcb.cn 上可用。</p></section>';
}
function aiComposeContext(s){return {selection:s.selection||aiSelection(),materials:s.materials||aiMaterials(s.date,aiSelection())};}
function aiHasMaterial(m){return !!(m.timeline?.length||m.review.trim()||m.preds.length||m.caps.length||m.hyps.length);}
function aiShowConsent(mode=null,chat=null){
 if(mode==='hyps'){aiHypConsentDialog(chat);return;}
 const s=mode==='chat'?{date:chat.date}:aiSession(),ctx=mode==='chat'?{selection:aiSelection(),materials:aiMaterials(s.date,aiSelection())}:aiComposeContext(s),g=aiGroups(s.date),locked=!!s.materials;
 ai.confirm={mode,selection:clone(ctx.selection),...(mode==='chat'?{chatDate:s.date}:{})};const dialog=$('#ai-confirm');
 dialog.innerHTML='<header class="row"><div><p class="ai-eyebrow">'+md(s.date)+' · 仅这一天</p><h2 id="ai-confirm-title">这次发给 Claude 的内容</h2></div><button type="button" class="icon-button" data-act="aiConsentCancel" aria-label="关闭发送确认">×</button></header><p class="fine">发送时会带上项目时间。'+(mode==='chat'?'所选材料会保留在这段对话中，后续消息也会带上。':'由你选择；本机其他日期的记录不会发送。')+'</p><div class="ai-checklist">'+AI_GROUPS.map(([key,label])=>'<label><input type="checkbox" data-ai-check="'+key+'"'+(ctx.selection[key]?' checked':'')+(locked||!g[key].length?' disabled':'')+'><span>'+label+'</span><small>'+(!g[key].length?'无记录':Array.isArray(g[key])?g[key].length+' 条':'已写')+'</small></label>').join('')+'</div>'+(locked?'<p class="fine">这轮材料已固定。保存后开新一轮，才能更换材料。</p>':'')+'<details class="ai-preview"><summary>查看实际发送的文字</summary><div id="ai-material-preview" class="ai-prose"></div></details><p class="ai-error" id="ai-consent-error" role="status"></p><button type="button" class="btn" data-act="aiConsentAccept">'+(mode==='chat'?'确认带到下一条消息':mode?'确认并发送':'保存选择')+'</button>';
 aiPreviewConsent();dialog.showModal();
}
function aiPreviewConsent(){if(ai.confirm.chatDate){$('#ai-material-preview').textContent=JSON.stringify({date:ai.confirm.chatDate,materials:aiMaterials(ai.confirm.chatDate,ai.confirm.selection)},null,2);return;}const s=aiSession(),m=s.materials||aiMaterials(s.date,ai.confirm.selection);let text=JSON.stringify({date:s.date,materials:m},null,2);if(ai.confirm.mode==='explore')text+='\n\n已有总结：\n'+(s.materials?s.contextSummary:((S.days[s.date]||{}).ai?.summary?.text||''))+'\n\n本轮对话：\n'+s.messages.map(x=>(x.role==='user'?'我':'Claude')+'：'+x.content).join('\n\n')+'\n\n我：'+(s.input||s.retry?.question||'');$('#ai-material-preview').textContent=text;}
function aiSignature(s,ctx){return JSON.stringify({date:s.date,selection:ctx.selection,materials:ctx.materials});}
function aiPrepare(mode){
 const s=aiSession();if(!AI_ON||claudeBusy())return;s[mode+'Error']='';
 if(mode==='summary'&&drafts['ai-summary:'+s.date]&&!window.confirm('使用当前选择重新总结会替换未完成的草稿，并可能产生调用费用。要继续吗？'))return;
 if(mode==='explore'&&!s.input.trim()&&s.retry){
  aiRecover('explore',{dataset:{op:'retry',id:s.retry.generation.id}});return;
 }
 if(mode==='explore'&&!s.input.trim()&&!s.retry){s.exploreError='写下一点想法，再发给 Claude。';aiRender();$('#ai-question')?.focus();return;}
 if(mode==='explore'&&(s.tokens>=30000||s.messages.length>=58)){s.exploreError='这轮内容已经很长了，保存后开新一轮吧。';aiRender();return;}
 const ctx=aiComposeContext(s);if(!aiHasMaterial(ctx.materials)){aiShowConsent(mode);return;}
 if(s.consent!==aiSignature(s,ctx)){aiShowConsent(mode);return;}
 aiRun(mode,s,ctx);
}
async function aiStoreDay(day,consume=[]){await journalWrite([['days',day.date,day]],[],consume);}
async function aiPersistSummary(r,key){
 const s=r.session,day=getDay(s.date);
 if(ai.request!==r||!claudeCurrent(r)||ai.sessions.get(s.date)!==s||r.diag.result!=='ok'||!r.ended||
    r.stopReason!=='end_turn'||!claudeContributed(r)||r.stopped||r.unconfirmed||
    drafts[key]?.generation?.id!==r.diag.id||JSON.stringify(day.ai?.summary)!==r.basis)throw Error('总结已变化');
 const {previous,...generation}=r.generation;
 day.ai={...day.ai,summary:{text:r.text,at:new Date().toISOString(),model:r.model||ai.models?.summary||'',stopped:false,stopReason:r.stopReason,generation}};
 // Compare the day and consume just this draft in the same journal transaction.
 await aiStoreDay(day,[[LS_DRAFT,key]]);
}
async function aiDraftSaved(ok){
 if(!ok)return false;
 if(typeof disk==='undefined')return true;
 await Promise.allSettled([...disk.pending]);
 return !disk.errors.has(LS_DRAFT);
}
// Thinking summaries stay in memory, separate from drafts, records and model input.
function aiKeepAwake(r){
 let lock=null,pending=false,closed=false;
 const acquire=async()=>{if(closed||pending||lock||r.ctl.signal.aborted||document.visibilityState!=='visible'||!navigator.wakeLock?.request)return;pending=true;try{const next=await navigator.wakeLock.request('screen');if(closed||r.ctl.signal.aborted){await next.release();return;}lock=next;next.addEventListener('release',()=>{if(lock===next)lock=null;});}catch{}finally{pending=false;}};
 const release=()=>{if(closed)return;closed=true;document.removeEventListener('visibilitychange',acquire);r.ctl.signal.removeEventListener('abort',release);const current=lock;lock=null;if(current)Promise.resolve(current.release()).catch(()=>{});};
 document.addEventListener('visibilitychange',acquire);r.ctl.signal.addEventListener('abort',release,{once:true});void acquire();return release;
}
async function aiRecover(mode,el){
 if(!AI_ON||claudeBusy()||identityLife.signal.aborted||ai.restoring)return;
 const s=aiSession(),summary=mode==='summary',saved=summary?drafts['ai-summary:'+s.date]:s.messages.at(-1);
 const g=!summary&&s.retry?s.retry.generation:saved?.generation,op=el.dataset.op;
 if(!g||g.id!==el.dataset.id||g.state==='ok')return;
 if(!summary&&!s.retry&&s.messages.at(-2)?.role!=='user')return;
 if(op==='restore'&&g.previous){
  const original=claudeOriginal(g),key='ai-summary:'+s.date;
  const restored={generation:original.generation};
  if(summary){
   drafts[key]={...restored,text:original.text,materials:saved.materials};
   s.summaryPreview=original.text;
  }else{
   s.messages[s.messages.length-1]={...restored,role:'assistant',partial:true,content:original.text,...(original.stopReason?{stopReason:original.stopReason}:{})};
  }
  ai.restoring=true;
  const ok=await aiDraftSaved(summary?saveDrafts():aiSaveDraft(s));
  ai.restoring=false;
  if(identityLife.signal.aborted)return;
  if(!ok){
   if(summary){drafts[key]=saved;s.summaryPreview=saved.text}
   else s.messages[s.messages.length-1]=saved;
   s[mode+'Error']='原回答未保存，请保留页面重试。';
  }else{
   s[mode+'Id']=original.generation.id;s[mode+'Error']='';s[mode+'Thinking']='';
  }
  aiRender();return;
 }
 if(!claudeConfirm(op==='continue'))return;
 return aiRun(mode,s,{materials:summary?saved.materials:s.materials,selection:s.selection},{op,text:summary?saved.text:s.retry?'':saved.content});
}
async function aiRun(mode,s,ctx,recovery){
 if(!AI_ON||claudeBusy()||identityLife.signal.aborted||ai.sessions.get(s.date)!==s)return;
 const summary=mode==='summary',key='ai-summary:'+s.date;
 const payload={date:s.date,materials:clone(ctx.materials)},prefix=recovery?.op==='continue'?recovery.text:'';
 let baseMessages,question;
 if(!summary){
  baseMessages=clone(recovery?s.retry?.base||s.messages.slice(0,-2):s.messages);
  question=recovery?s.retry?.question||s.messages.at(-2).content:s.input.trim();
  if(baseMessages.at(-1)?.role==='user')baseMessages.pop();
  payload.summary=s.materials?s.contextSummary:((S.days[s.date]||{}).ai?.summary?.text||'');
  payload.messages=[...baseMessages.filter(m=>m.content.trim()).map(m=>({role:m.role,content:m.content})),{role:'user',content:question}];
  if(prefix)claudeContinue(payload,prefix);
 }else if(prefix)payload.continueFrom=prefix;
 const previousRef=recovery&&!summary?s.messages.filter(m=>m.role==='user').at(-1)?.timeRef:null;
 const timeRef=typeof aiClock!=='undefined'?aiClock.prepare(payload,s.date,!summary&&!recovery,previousRef):null;
 const d=aiNewDiagnostic(mode);
 s[mode+'Id']=d.id;s[mode+'Error']='';s[mode+'Notice']='';
 if(new TextEncoder().encode(JSON.stringify(payload)).length>65536||payload.messages?.length>60){
  Object.assign(d,{result:'failed',code:'too_large',stage:'client',end:Date.now(),elapsed:Date.now()-d.start});
  claudeMark(d,'finish');s[mode+'Error']=AI_ERRORS.too_large;aiRender();return;
 }
 const prior=summary?drafts[key]:recovery&&!s.retry?s.messages.at(-1):null;
 // A fresh material selection may explicitly replace a draft. For the same
 // materials the normal regenerate button protects it just like recovery.
 const protect=recovery||summary&&prior&&JSON.stringify(prior.materials)===JSON.stringify(payload.materials);
 let generation=claudeCandidate(d,protect?prior:null,!!prefix);
 const r=ai.request={mode,session:s,owner:accountUser?.id,basis:JSON.stringify(S.days[s.date]?.ai?.summary),ctl:new AbortController(),diag:d,generation,prefix,text:prefix,thinking:'',start:performance.now()};
 if(!summary){
  s.materials=clone(ctx.materials);s.selection=clone(ctx.selection);s.contextSummary=payload.summary;
  if(timeRef&&!recovery)aiClock.consume(timeRef);
  s.messages=[...baseMessages,{role:'user',content:question,...(timeRef?{timeRef:payload.projectTime.reference}:{})}];if(!recovery)s.input='';s.retry=null;
 }else s.summaryPreview=null;
 r.flush=()=>{
  if(ai.request!==r||!claudeCurrent(r))return false;
  // Keep the previous durable draft until the candidate contributes real text.
  if(prior&&!r.finished&&!claudeContributed(r))return true;
  if(!summary)return aiSaveDraft(s);
  drafts[key]={text:r.text,materials:r.materials||payload.materials,generation:clone(generation)};
  return saveDrafts();
 };
 r.flush();aiRender();
 await claudeRequest(r,payload,()=>{
  if(!claudeCurrent(r)||ai.request!==r)return;
  if(!r.frame)r.frame=requestAnimationFrame(()=>{r.frame=null;aiPaint()});
  if(!r.checkpoint){r.checkpoint=true;r.flush()}
  else if(!r.draftTimer)r.draftTimer=setTimeout(()=>{r.draftTimer=null;r.flush()},800);
 });
 clearTimeout(r.draftTimer);cancelAnimationFrame(r.frame);r.finished=true;
 if(ai.request!==r||!claudeCurrent(r)){if(ai.request===r)ai.request=null;return}
 generation.state=d.result;
 if(r.stopReason)generation.stopReason=r.stopReason;
 if(!claudeContributed(r)&&(prior?.content||prior?.text)){
  r.text=prior.content||prior.text;r.materials=prior.materials;
  r.stopReason=prior.stopReason||prior.generation.stopReason;
  r.generation=generation={...prior.generation,lastFailure:d.id};
 }
 s[mode+'Thinking']=r.thinking;
 if(d.result!=='ok'&&d.code!=='max_tokens')s[mode+'Error']=claudeProblem(d);
 if(summary){
  // Even a complete stream remains a draft until the journal commit succeeds.
  if(d.result==='ok')generation.state='unknown';
  s.summaryPreview=r.text;
  s.summaryUnsaved=!await aiDraftSaved(r.flush());
  if(s.summaryUnsaved)s.summaryError='草稿没有存成功，请先保留页面。';
  if(d.result==='ok'&&!s.summaryUnsaved&&ai.request===r&&claudeCurrent(r)){
   try{
    generation.state='ok';
    await aiPersistSummary(r,key);
    if(ai.request===r&&claudeCurrent(r)&&drafts[key]?.generation.id===d.id){
     delete drafts[key];s.summaryPreview=null;s.summaryError='';s.summaryUnsaved=false;saveDrafts();
    }
   }catch{
    generation.state='unknown';
    s.summaryError='总结没存成功，请先保留这个页面。';
   }
  }
 }else{
  if(r.text.trim()||recovery){
   s.messages.push({role:'assistant',content:r.text,generation,...(d.result!=='ok'?{partial:true}:{}),...(r.stopReason?{stopReason:r.stopReason}:{})});
  }else{
   // Keep an empty failed turn in the draft, never send it as model input.
   s.retry={base:baseMessages,question,generation};
  }
  s.roundModel=r.model||s.roundModel;s.tokens=(d.input_tokens||0)+(d.cache_read_input_tokens||0)+(r.createdTokens||0);
  const protectedAnswer=generation.previous;
  if(d.result==='ok')delete generation.previous;
  const saved=await aiDraftSaved(aiSaveDraft(s));
  if(!saved&&protectedAnswer){
   generation.previous=protectedAnswer;generation.state='unknown';
   s.messages.at(-1).partial=true;
  }
  s.exploreNotice=saved?'草稿已存 · '+hm(new Date()):'草稿未存成功，请先保留页面。';
 }
 if(ai.request===r)ai.request=null;if(claudeCurrent(r)&&route==='ai')aiRender();
}
async function aiSaveExplore(){
 const s=aiSession();if(ai.request)return false;if(!s.messages.some(m=>m.role==='assistant')){s.exploreError='还没有可保存的回复。';aiRender();return false;}
 const day=getDay(s.date),old=day.ai||{},history=old.explores||[];
 const record=aiExploreRecord(s.roundId,s.roundModel,s.messages,history);
 day.ai={...old,explores:history.includes(record)?history:[...history,record]};
 // Retain the previous draft until a separately typed follow-up is safely handed off.
 const consume=s.input?[]:[[LS_DRAFT,'ai-explore:'+s.date]];
 try{await aiStoreDay(day,consume);}catch{s.exploreError='这次探索没存成功，请先保留草稿。';aiRender();return false;}
 if(typeof chatMemory!=='undefined')chatMemory.additional('explore',day.date,day.ai.explores.indexOf(record));
 const unsent=s.input;aiResetRound(s,unsent);toast('这次探索已收进当天记录。');aiRender();return true;
}
function aiResetRound(s,input=''){Object.assign(s,{messages:[],input,materials:null,selection:null,contextSummary:'',roundId:newId(),roundModel:'',retry:null,tokens:0,exploreError:'',exploreNotice:'',consent:null});aiSaveDraft(s);}
function aiDialogClose(){const d=$('#ai-confirm');if(d.open)d.close();ai.confirm=null;}
function aiNewRound(){
 const s=aiSession();if(ai.request)return;if(!s.messages.length&&!s.input){aiResetRound(s);aiRender();return;}
 const canSave=s.messages.some(m=>m.role==='assistant');ai.confirm={newRound:true};const d=$('#ai-confirm');d.innerHTML='<h2 id="ai-confirm-title">先收好这一轮？</h2><p class="fine">'+(canSave?'保存后可在“之前的探索”里阅读；新一轮会重新选择材料。':'还没收到回复，输入已保存在本机草稿。可以继续这一轮，或放下它重新开始。')+'</p><div class="ai-dialog-actions"><button type="button" class="btn" data-act="aiSaveAndNew"'+(canSave?'':' disabled')+'>保存并开新一轮</button><button type="button" class="btn ghost" data-act="aiDiscardRound">不保存，开新一轮</button><button type="button" class="linkbtn" data-act="aiConsentCancel">继续这一轮</button></div>';d.showModal();
}
const AI_ACTIONS={
 aiHypExtract(el){aiHypConsent(el.dataset.chat);},aiHypEdit(el){aiHypEdit(el);},aiHypCancel(el){const row=aiHypRow(el);if(row&&!row.saving){delete row.edit;aiRender();}},aiHypAdd(el){aiHypAdd(el);},aiHypJump(el){ui.hypFilter='all';ai.jumpHyp=el.dataset.id;if(location.hash==='#hyps')aiRender();else location.hash='#hyps';},aiHypSource(el){const src=S.hyps[el.dataset.id]?.src;if(src?.type==='ai'){const hash='#ai?day='+src.date+'&chat='+encodeURIComponent(src.chatId);if(location.hash===hash){ai.sourceHash=null;aiRender();}else location.hash=hash;}},
 aiOpen(el){const k=el.dataset.key;aiEnter(k,el.classList.contains('ai-entry')&&drafts['ai-explore:'+k]?'explore':'summary');},aiBack(){sel=ai.date;location.hash='#review';},
 aiTab(el){aiSession().tab=el.dataset.v;aiRender();},aiToExplore(){aiSession().tab='explore';aiRender();},
 aiViewSaved(){$('#ai-saved-summary')?.scrollIntoView({block:'start'})},
 aiGenerate(){aiPrepare('summary');},aiSend(){aiPrepare('explore');},aiStop(){if(ai.request){ai.request.stopped=true;ai.request.ctl.abort();}},
 aiStarter(el){aiSession().input=el.querySelector('span').textContent;aiSession().tab='explore';aiSaveDraft(aiSession());aiRender();$('#ai-question')?.focus();},
 summaryRecover(el){aiRecover('summary',el)},exploreRecover(el){aiRecover('explore',el)},
 aiHypStop(){if(ai.hypRequest){ai.hypRequest.stopped=true;ai.hypRequest.ctl.abort()}},
 aiHypRetry(el){const c=ai.hypResults.get(aiHypKey(el.dataset.chat))?.retry;if(c&&!claudeBusy()&&claudeConfirm(false))aiRunHyps(c)},
 aiMaterials(){aiShowConsent();},aiConsentCancel(){aiDialogClose();},
 aiConsentAccept(){const s=aiSession(),c=ai.confirm;if(!c)return;if(c.mode==='hyps'){aiDialogClose();aiRunHyps(c);return;}if(c.chatDate){const materials=aiMaterials(c.chatDate,c.selection);if(!aiHasMaterial(materials)){$('#ai-consent-error').textContent='至少选择一项有内容的材料。';return;}chat.attachment={date:c.chatDate,materials};chatDraft();aiDialogClose();render(true);return;}const ctx={selection:c.selection,materials:s.materials||aiMaterials(s.date,c.selection)};if(!aiHasMaterial(ctx.materials)){ $('#ai-consent-error').textContent='至少选择一项有内容的材料。';return;}uiPrefs.aiMaterials=clone(c.selection);saveUIPrefs();s.consent=aiSignature(s,ctx);const mode=c.mode;aiDialogClose();if(mode)aiRun(mode,s,ctx);else aiRender();},
 aiSaveExplore(){aiSaveExplore();},aiNewRound(){aiNewRound();},async aiSaveAndNew(){if(await aiSaveExplore())aiDialogClose();},aiDiscardRound(){aiResetRound(aiSession());aiDialogClose();aiRender();},
 aiDeleteExplore(el){const id=el.dataset.id;ai.confirm={deleteId:id};const d=$('#ai-confirm');d.innerHTML='<h2 id="ai-confirm-title">删除这次探索？</h2><p class="fine">当天复盘和总结会保留。</p><div class="row"><button type="button" class="btn ghost" data-act="aiConsentCancel">取消</button><button type="button" class="btn" data-act="aiDeleteConfirm">删除</button></div>';d.showModal();},
 async aiDeleteConfirm(){const day=getDay(ai.date);if(!day.ai)return;day.ai.explores=(day.ai.explores||[]).filter(x=>x.id!==ai.confirm.deleteId);try{await aiStoreDay(day);aiDialogClose();aiRender();}catch{toast('删除没存成功，请保留页面后再试。');}}
};
document.addEventListener('input',e=>{if(e.target.dataset.aiHypEdit!==undefined){const row=aiHypRow(e.target);if(row)row.edit=e.target.value;}if(e.target.id==='ai-question'&&ai.date){const s=aiSession();s.input=e.target.value;aiSaveDraft(s);}});
document.addEventListener('change',e=>{if(e.target.dataset.aiCheck&&ai.confirm){ai.confirm.selection[e.target.dataset.aiCheck]=e.target.checked;aiPreviewConsent();}});
document.addEventListener('keydown',e=>{if(e.target.id==='ai-question'&&(e.ctrlKey||e.metaKey)&&e.key==='Enter'&&!e.isComposing){e.preventDefault();aiPrepare('explore');}});
$('#ai-confirm').addEventListener('cancel',e=>{e.preventDefault();aiDialogClose();});
window.addEventListener('pagehide',()=>{if(ai.date&&!ai.request)aiSaveDraft(aiSession())});
window.addEventListener('offline',()=>{if(['ai','review'].includes(route))aiRender()});
window.addEventListener('online',()=>{if(['ai','review'].includes(route))aiRender();});

// Extraction proposals are session-only. Only explicit confirmation creates a hypothesis.
function aiHypKey(id){return ai.date+'|'+id;}
function aiHypButton(id,show){return show?'<button type="button" class="btn ghost sm" data-act="aiHypExtract" data-chat="'+esc(id)+'"'+(claudeBusy()?' disabled':'')+'>提炼假设</button>':'';}
function aiHypCards(id){
 const state=ai.hypResults.get(aiHypKey(id));if(!state)return '';const attrs=' data-chat="'+esc(id)+'"';
 let h='<div class="ai-hyp-results" data-results-chat="'+esc(id)+'" aria-live="polite">';
 if(state.busy)return h+claudeStatus(ai.hypRequest)+'<button type="button" class="linkbtn" data-act="aiHypStop">停止</button></div>';
 if(state.error)h+='<p class="ai-error" role="status">'+esc(state.error)+'</p><button type="button" class="linkbtn" data-act="aiHypRetry"'+attrs+'>重试</button>'+claudeDetailLink(state.failureId||state.requestId);
 if(state.hyps?.length===0)h+='<p class="fine">这次对话里没有找到适合验证的假设</p>';
 return h+(state.hyps||[]).map((row,i)=>{const a=attrs+' data-index="'+i+'"';return '<article class="ai-hyp-card"><p class="ai-hyp-text">'+esc(row.text)+'</p><p class="fine">依据：'+esc(row.why)+'</p>'+(row.near?'<p class="fine">和 #'+row.near+' 相近</p>':'')+(row.added?'<button type="button" class="linkbtn" data-act="aiHypJump" data-id="'+esc(row.added.id)+'">已加入 #'+row.added.no+' ↗</button>':row.edit!==undefined?'<label>确认假设文字<textarea data-ai-hyp-edit=""'+a+' rows="3" maxlength="300"'+(row.saving?' disabled':'')+'>'+esc(row.edit)+'</textarea></label><p class="fine">确认后会保留来源对话，方便以后回看。只保存这条猜测，不把模型的依据记成证据。</p><div class="row"><button type="button" class="btn sm" data-act="aiHypAdd"'+a+(row.saving?' disabled':'')+'>'+(row.saving?'正在保存…':'确认加入')+'</button><button type="button" class="linkbtn" data-act="aiHypCancel"'+a+(row.saving?' disabled':'')+'>取消</button></div>':'<button type="button" class="btn ghost sm" data-act="aiHypEdit"'+a+'>加入我的假设</button>')+(row.error?'<p class="ai-error">'+esc(row.error)+'</p>':'')+'</article>';}).join('')+'</div>';
}
function aiHypChat(id){
 const s=aiSession(),saved=(S.days[s.date]?.ai?.explores||[]).find(x=>x.id===id);
 if(id===s.roundId)return {id,date:s.date,model:s.roundModel,messages:clone(s.messages)};
 return saved?{...clone(saved),date:s.date}:null;
}
function aiHypConsent(id){
 if(!AI_ON||claudeBusy())return;const chat=aiHypChat(id);if(!chat)return;
 if(!navigator.onLine){toast(AI_ERRORS.offline);return;}aiShowConsent('hyps',chat);
}
function aiHypConsentDialog(chat){
 const payload={messages:chat.messages.map(m=>({role:m.role,content:m.content})),hyps:Object.values(S.hyps).map(h=>({no:h.no,text:hypText(h)}))};
 ai.confirm={mode:'hyps',chat,payload};const dialog=$('#ai-confirm');
 dialog.innerHTML='<header class="row"><h2 id="ai-confirm-title">提炼前，确认发送内容</h2><button type="button" class="icon-button" data-act="aiConsentCancel" aria-label="关闭发送确认">×</button></header><p class="fine">会发送这次对话的全文和现有假设的文字。提炼结果只在本次打开期间保留，你确认加入后才会写入记录。</p><details class="ai-preview"><summary>查看实际发送的文字</summary><div id="ai-material-preview" class="ai-prose"></div></details><button type="button" class="btn" data-act="aiConsentAccept">确认并提炼</button>';
 $('#ai-material-preview').textContent=JSON.stringify(payload,null,2);dialog.showModal();
}
async function aiRunHyps(c){
 if(!AI_ON||claudeBusy()||identityLife.signal.aborted)return;
 const key=c.chat.date+'|'+c.chat.id,old=ai.hypResults.get(key),d=aiNewDiagnostic('hyps');
 const state={chat:c.chat,busy:true,hyps:old?.hyps,requestId:old?.requestId||d.id};
 ai.hypResults.set(key,state);
 const r=ai.hypRequest={owner:accountUser?.id,ctl:new AbortController(),diag:d};
 aiRender();
 try{
  const j=await claudeRequest(r,c.payload);
  if(!claudeCurrent(r)||ai.hypRequest!==r)return;
  if(j){state.requestId=d.id;state.hyps=j.hyps.map(h=>({text:h.text,why:h.why,near:Number.isInteger(h.near)&&c.payload.hyps.some(x=>x.no===h.near)?h.near:null}))}
  else{if(old?.hyps)state.chat=old.chat;state.failureId=d.id;state.error=claudeProblem(d);state.retry=c}
 }finally{state.busy=false;if(ai.hypRequest===r)ai.hypRequest=null;if(claudeCurrent(r)&&route==='ai')aiRender()}
}
function aiHypRow(el){return ai.hypResults.get(aiHypKey(el.dataset.chat))?.hyps?.[Number(el.dataset.index)];}
function aiHypEdit(el){const row=aiHypRow(el);if(!row||row.added||row.saving)return;row.edit=row.text;row.error='';aiRender();}
async function aiHypAdd(el){
 const state=ai.hypResults.get(aiHypKey(el.dataset.chat)),row=aiHypRow(el);if(!AI_ON||!state||!row||row.added||row.saving||row.edit===undefined||!needReady())return;
 const text=row.edit.trim();if(!text||text.length>300){row.error='请写下 1–300 字的假设。';aiRender();return;}row.saving=true;row.error='';aiRender();
 try{
  const chat=state.chat,day=getDay(chat.date),old=day.ai||{},writes=[];
  const history=old.explores||[];
  const record=aiExploreRecord(state.sourceId||chat.id,chat.model,chat.messages,history);
  if(!history.includes(record)){
   day.ai={...old,explores:[...history,record]};
   writes.push(['days',chat.date,day]);
  }
  const h=makeHyp({text,src:{type:'ai',date:chat.date,chatId:record.id}});
  // The source, number and hypothesis must either all exist or all remain uncommitted.
  await journalWrite([...writes,['hyps',h.id,h],['meta','counters',{...S.meta.counters,hypSeq:h.no}]], [['days',chat.date,S.days[chat.date]]]);
  state.sourceId=record.id;row.text=text;row.added={id:h.id,no:h.no};delete row.edit;
 }catch{row.error='没有保存成功，请保留页面并重试。';}finally{row.saving=false;aiRender();}
}
function aiHypSourceLabel(h){if(!AI_ON)return '';const src=h.src;return src?.type==='ai'&&validDate(src.date)&&typeof src.chatId==='string'?'<button type="button" class="linkbtn fine" data-act="aiHypSource" data-id="'+esc(h.id)+'">来自 '+src.date.slice(5).replace('-','/')+' 的对话</button>':'';}
function aiHypRoute(s){
 const id=new URLSearchParams(location.hash.split('?')[1]||'').get('chat');if(!id||ai.sourceHash===location.hash)return;ai.sourceHash=location.hash;s.tab='explore';
 const exists=(S.days[s.date]?.ai?.explores||[]).some(x=>x.id===id);if(exists){setDisclosure('ai:history:'+s.date,true);ai.jumpChat=id;}else toast('来源对话已删除或不在这台设备上。');
}
function aiHypReveal(){
 const id=route==='hyps'?ai.jumpHyp:route==='ai'?ai.jumpChat:null;if(!id)return;
 ai.jumpHyp=null;ai.jumpChat=null;requestAnimationFrame(()=>{const attr=route==='hyps'?'data-hyp-id':'data-chat-id',el=Array.from(document.querySelectorAll('['+attr+']')).find(x=>x.getAttribute(attr)===id);if(el){el.tabIndex=-1;el.focus({preventScroll:true});el.scrollIntoView({block:'start'});}});
}
