/* Standalone chat. Embedded by build:page; no additional runtime requests. */
const chat={doc:null,input:'',attachment:null,request:null,error:'',thoughts:new Map(),edits:new Map(),busy:new Set(),queues:new Map(),follow:true,search:'',jump:null};
const chatDateLabel=k=>String(k??'').slice(5).replace('-','/');
const chatDocs=()=>Object.entries(S.meta).filter(([k,v])=>k.startsWith('chat:')&&v&&typeof v.id==='string'&&Array.isArray(v.messages)).map(([,v])=>v).sort((a,b)=>String(b.updated).localeCompare(String(a.updated)));
function chatNewDoc(){const now=new Date().toISOString();return {id:newId(),title:'新对话',created:now,updated:now,messages:[],cards:{}};}
// Legacy full-document drafts are folded into the source store during migration.
// Keep draft-only conversations reachable even after a new device has no URL history.
function chatListRows(){
 const docs=chatDocs(),saved=new Set(docs.map(d=>d.id));
 for(const [key,d] of Object.entries(drafts)){
  if(!key.startsWith('chat:')||saved.has(key.slice(5))||(!d.input&&!d.attachment))continue;
  docs.unshift({id:key.slice(5),title:d.input?.trim()||'已选择的材料',messages:[],localDraft:true});
 }
 return docs;
}
// Only an evidence receipt created in this account and tab can survive reload.
const chatUndoable=new WeakSet();
function chatReceipt(s,issue=false){
 if(!s?.operation||s.type!=='ev')return false;
 try{
  const key='chat-undo:'+(accountUser?.id||'guest')+':'+s.operation;
  if(issue){
   sessionStorage.setItem(key,String(s.undoUntil));
   setTimeout(()=>{try{sessionStorage.removeItem(key)}catch{}},10100);
  }
  return sessionStorage.getItem(key)===String(s.undoUntil);
 }catch{return false}
}
const chatCanUndo=s=>!!s&&!s.existing&&s.status==='added'&&Number.isFinite(s.undoUntil)&&Date.now()<=s.undoUntil&&(chatUndoable.has(s)||chatReceipt(s));
function chatSlots(doc,index){
 return Object.fromEntries(Object.entries(doc.cards).filter(([k])=>k.startsWith(index+':')));
}
function chatReplaceSlots(doc,index,cards={}){
 for(const key of Object.keys(chatSlots(doc,index)))delete doc.cards[key];
 for(const [k,c] of Object.entries(cards))if(k.startsWith(index+':'))doc.cards[k]=c;
 for(const key of chat.edits.keys())if(key.startsWith(doc.id+':'+index+':'))chat.edits.delete(key);
}
function chatVersion(m){return m?.generation?.version||m?.generation?.id}
function chatEvidence(id){
 const found=[];
 for(const h of Object.values(S.hyps)){
  for(const e of h.ev||[])if(e.id===id)found.push({h,e});
  for(const past of h.history||[])if(past.ev?.some(e=>e.id===id))found.push({h});
 }
 return found;
}
function chatEvidenceMatches(state,h,e,card){
 const ref=state.ref;
 return !!e&&h.id===ref.hypId&&h.no===ref.no&&e.kind===card.kind&&h.no===+card.no&&
  e.note===state.text&&e.src==='chat:'+chat.doc.id&&(!state.operation||e.operation===state.operation);
}
function chatEvidenceStatus(state,card){
 const found=chatEvidence(state.ref.id);
 if(!found.length)return 'missing';
 const {h,e}=found[0];
 return found.length===1&&chatEvidenceMatches(state,h,e,card)?'added':'changed';
}
function chatLoad(){
 if(!AI_ON||identityLife.signal.aborted)return null;
 const id=new URLSearchParams(location.hash.split('?')[1]||'').get('id');if(chat.doc&&(!id||chat.doc.id===id))return chat.doc;
 const saved=id&&S.meta['chat:'+id],draft=id&&drafts['chat:'+id];
 // A chat opened again through its history must observe the original stream,
 // including any tokens newer than the most recent durable checkpoint.
 const live=id&&chat.request?.doc.id===id?chat.request.doc:null;
 chat.doc=live||clone(saved)||chatNewDoc();chat.doc.cards||={};
 if(!saved&&draft&&id)chat.doc.id=id;
 const i=draft?.index,reply=draft?.reply;
 if(!live&&reply?.role==='assistant'&&Number.isInteger(i)&&i>0&&chat.doc.messages[i-1]?.at===draft.userAt){
  const old=chat.doc.messages[i];
  if(i===chat.doc.messages.length||i===chat.doc.messages.length-1&&reply.generation?.base&&reply.generation.base===old?.generation?.id){
   // A recovered draft can already be newer than the last committed answer.
   if(old)chatProtectLegacy(chat.doc,i);
   if(old&&chatVersion(old)!==chatVersion(reply))chatReplaceSlots(chat.doc,i);
   chat.doc.messages[i]=clone(reply);
  }
 }
 chat.errorId=null;chat.input=draft?.input||'';chat.attachment=draft?.attachment||null;chat.error=id&&!saved&&!draft?'这次对话已删除或不在这台设备上。':'';chat.follow=true;chat.scrollTop=0;return chat.doc;
}
function chatDraft(doc=chat.doc,flush=false){
 if(!doc||identityLife.signal.aborted)return;const r=chat.request?.doc===doc?chat.request:null;
 if(r&&!flush){const now=performance.now();if(now-r.lastDraft<1000)return;r.lastDraft=now;}
 const key='chat:'+doc.id,d=drafts[key]||{},active=doc===chat.doc;
 if(active){d.input=chat.input;d.attachment=clone(chat.attachment);}
 if(r&&!r.preparing&&(!r.prior||r.finishedAt||claudeContributed(r))){
  const reply=doc.messages[r.index];if(reply?.content||reply?.generation){d.index=r.index;d.userAt=doc.messages[r.index-1]?.at;d.reply=clone(reply);if(!r.finishedAt)d.reply.partial=true;}
 }
 if(d.input||d.attachment||d.reply)drafts[key]=d;else delete drafts[key];
 if(!saveDrafts())chat.error='聊天草稿未保存，请先保留页面。';if(active&&route==='chat'&&!new URLSearchParams(location.hash.split('?')[1]||'').has('id'))history.replaceState(null,'','#chat?id='+encodeURIComponent(doc.id));
}
function chatSave(doc){
 for(const c of Object.values(doc.cards||{}))if(c.type==='plan'&&c.replaced&&Date.now()>c.undoUntil)delete c.replaced;
 doc.updated=new Date().toISOString();const snapshot=clone(doc),id=doc.id,k='chat:'+id;
 const owner=accountUser?.id;
 const p=(chat.queues.get(id)||Promise.resolve()).catch(()=>{}).then(()=>{
  if(identityLife.signal.aborted||owner!==accountUser?.id)throw Error('账号已变化');
  return journalWrite([['meta',k,snapshot]]);
 });
 chat.queues.set(id,p);
 return p.then(()=>{
  if(identityLife.signal.aborted||owner!==accountUser?.id)return;
  const d=drafts[k];if(!d)return;
  if(d.reply&&(JSON.stringify(snapshot.messages[d.index])===JSON.stringify(d.reply)||
    snapshot.messages[d.index]?.generation?.state==='ok'&&snapshot.messages[d.index].generation.id===d.reply.generation?.id)){delete d.reply;delete d.index;delete d.userAt;}
  if(!d.input&&!d.attachment&&!d.reply)delete drafts[k];saveDrafts();
 }).finally(()=>{if(chat.queues.get(id)===p)chat.queues.delete(id);});
}
// Card state and its effect are one transaction. Never publish an optimistic link to a failed write.
async function chatSaveCard(doc,key,state,writes,check=[]){
 if(identityLife.signal.aborted||chat.request||chat.queues.has(doc.id))throw Error('对话已变化');
 const saved=S.meta['chat:'+doc.id],index=Number(key.split(':')[0]);
 const current=doc.messages[index],original=saved?.messages[index];
 if(original&&chatVersion(original)!==chatVersion(current)&&current.generation?.base!==original.generation?.id)throw Error('回答已变化');
 if(state.status==='added'&&state.type!=='plan')state.source=chatRawCard(key,doc)?.text;
 // Expiring undo data on the live card must not change the last saved snapshot.
 const next=clone(doc);next.cards[key]=clone(state);next.updated=new Date().toISOString();
 if(state.type!=='plan'&&!state.existing&&state.status==='added'){
  chatPin(next,index,current,Number(key.split(':')[1]),state,next.updated);
 }
 await journalWrite([...writes,['meta','chat:'+doc.id,next]],check);
 if(identityLife.signal.aborted)return;
 const persisted=S.meta['chat:'+doc.id];
 doc.cards[key]=state;doc.updated=next.updated;
 if(next.messages[index-1]?.sourceId)doc.messages[index-1].sourceId=next.messages[index-1].sourceId;
 if(persisted?.sources)doc.sources=clone(persisted.sources);else delete doc.sources;
 if(state.status==='added'&&!state.existing){chatUndoable.add(state);chatReceipt(state,true)}
}
// Parse complete standalone lines. Incomplete streaming tags remain buffered;
// malformed, oversized and unclosed final tags are rendered verbatim as text.
function chatParse(raw,final=true){
 const parts=[],asks=[];let cards=0,hasPlan=false;const lines=String(raw).split('\n');
 const plain=text=>{if(parts.at(-1)?.type==='text')parts.at(-1).text+=text;else parts.push({type:'text',text});};
 for(let i=0;i<lines.length;i++){
  const line=lines[i],trim=line.trim(),suffix=i<lines.length-1?'\n':'';
  if(!final&&i===lines.length-1&&('<plan'.startsWith(trim)||trim.startsWith('<plan ')&&!trim.includes('>')))break;
  const plan=/^<plan date="(\d{4}-\d{2}-\d{2})">$/.exec(trim);
  if(plan){
   const end=lines.findIndex((l,j)=>j>i&&l.trim()==='</plan>');
   if(end<0){if(final)plain(lines.slice(i).join('\n'));break;}
   const body=lines.slice(i+1,end),good=[],bad=[];
   for(const l of body)(tlParsePlan(l)?good:bad).push(l);
   if(!hasPlan&&validDate(plan[1])&&good.length&&body.length<=12){
    parts.push({type:'plan',date:plan[1],text:good.join('\n'),index:2});hasPlan=true;
    if(bad.length)plain(bad.join('\n')+'\n');
   }else plain(lines.slice(i,end+1).join('\n')+(end<lines.length-1?'\n':''));
   i=end;continue;
  }
  const m=/^<(hyp|pred|ev|ask)(\s[^>]*)?>(.*?)<\/\1>$/.exec(trim);
  if(!m){if(!final&&i===lines.length-1&&(/^<(?:hyp|pred|ev|ask)\b/.test(trim)||['<','<h','<hy','<p','<pr','<pre','<e','<a','<as'].includes(trim)))continue;plain(line+suffix);continue;}
  const [,type,attrs='',text]=m,attr={};let valid=true,left=attrs;
  left=left.replace(/\s+([a-z]+)="([^"]*)"/g,(_,k,v)=>{if(Object.hasOwn(attr,k))valid=false;attr[k]=v;return '';});
  valid=valid&&!left.trim()&&text.trim().length>0&&[...text].length<=300;
  if(type==='hyp'||type==='ask')valid=valid&&!Object.keys(attr).length;
  if(type==='pred')valid=valid&&Object.keys(attr).length===1&&validDate(attr.date);
  if(type==='ev')valid=valid&&Object.keys(attr).length===2&&/^[1-9]\d*$/.test(attr.no||'')&&Number.isSafeInteger(+attr.no)&&['sup','con'].includes(attr.kind);
  if(type==='ask'){
   valid=valid&&asks.length<2&&lines.slice(i+1).every(l=>!l.trim()||/^<ask>[^\n]*<\/ask>$/.test(l.trim()));
   if(valid){asks.push(text.trim());continue;}
  }else if(valid&&cards<2){parts.push({type,text:text.trim(),...attr,index:cards++});continue;}
  plain(line+suffix);
 }
 return {parts,asks};
}
function chatDuplicate(card){
 if(card.type==='hyp')return Object.values(S.hyps).find(h=>sameText(hypText(h),card.text));
 if(card.type==='pred')return (S.days[card.date]?.preds||[]).find(p=>sameText(p.text,card.text));return null;
}
function chatRawCard(key,doc=chat.doc){
 const [mi,ci]=key.split(':').map(Number);
 return chatParse(doc.messages[mi]?.content||'').parts.find(p=>p.type!=='text'&&p.index===ci);
}
function chatCardAt(key){
 const card=chatRawCard(key),state=chat.doc.cards[key];
 if(card&&state?.text)card.text=state.text;
 return card;
}
function chatCardHTML(card,key,live=false){
 if(card.type==='plan')return chatPlanHTML(card,key,live);
 let state=chat.doc.cards[key];
 if(state&&(state.type!==card.type||state.source&&state.source!==card.text))
  return '<article class="chat-card"><p>'+esc(card.text)+'</p><span class="fine">卡片内容已变化，请核对已保存的记录。</span></article>';
 if(state?.status==='added'&&(
    state.type==='hyp'&&!S.hyps[state.ref.id]||state.type==='pred'&&!S.days[state.ref.date]?.preds?.some(p=>p.id===state.ref.id)))
  return '<article class="chat-card"><p>'+esc(state.text||card.text)+'</p><span class="fine">关联记录已不存在。</span></article>';
 if(state?.type==='ev'&&state.status==='added'){
  const status=chatEvidenceStatus(state,card);
  if(status==='changed')return '<article class="chat-card"><p>'+esc(card.text)+'</p><span class="fine">证据或关联已变化，请到假设库核对。</span></article>';
  if(status==='missing')state={...state,status:'missing'};
 }
 if(state?.text)card={...card,text:state.text};const duplicate=chatDuplicate(card),target=card.type==='ev'?Object.values(S.hyps).find(h=>h.no===+card.no):null;
 const label=card.type==='hyp'?'假设':card.type==='pred'?(card.date===addDays(dayKey(),1)?'明天的预测':chatDateLabel(card.date)+' 的预测'):'给 H'+card.no+' 加'+(card.kind==='sup'?'支持证据':'反例');
 const attrs=' data-key="'+key+'"',busy=chat.busy.has(chat.doc.id+':'+key),edit=chat.edits.get(chat.doc.id+':'+key);
 let body='<article class="chat-card '+(state?.status==='added'?'is-added':'')+'" data-card-key="'+key+'"><span class="ai-eyebrow">'+esc(label)+'</span>';
 body+=edit!==undefined?'<label class="sr-only" for="chat-edit-'+key+'">编辑卡片文字</label><textarea id="chat-edit-'+key+'" data-chat-edit="'+key+'" rows="3" maxlength="300">'+esc(edit)+'</textarea>':'<p>'+esc(card.text)+'</p>';
 if(state?.status==='added'){
  const text=state.type==='pred'?(state.existing?'已有 ':'已加到 ')+chatDateLabel(state.ref.date)+' 的预测':(state.existing?'已有 H':'已加入 H')+state.ref.no;
  body+='<button class="linkbtn" type="button" data-act="chatCardJump"'+attrs+'>'+esc(text)+' ›</button>';
  if(chatCanUndo(state))body+='<button class="linkbtn" type="button" data-act="chatUndo"'+attrs+(busy?' disabled':'')+'>撤销</button>';
 }else if(duplicate&&edit===undefined){body+='<button class="linkbtn" type="button" data-act="chatExisting"'+attrs+'>'+ esc(card.type==='hyp'?'已有 H'+duplicate.no:'已有 '+chatDateLabel(card.date)+' 的预测')+' ›</button>';}
 else if(card.type==='ev'&&!target)body+='<span class="fine">找不到 H'+esc(card.no)+'</span>';
 else body+='<div class="row"><button type="button" class="btn sm" data-act="chatAdd"'+attrs+(busy||live||chat.request?' disabled':'')+'>'+(busy?'正在加入…':'加入')+'</button><button type="button" class="linkbtn" data-act="chatEdit"'+attrs+(busy||live||chat.request?' disabled':'')+'>改一下</button></div>';
 return body+'</article>';
}
function chatThinking(index,live){
 const r=live?chat.request:chat.thoughts.get(chat.doc.id+':'+index);if(!r)return '';
 const thinking=r.thinking||'',seconds=Math.max(1,Math.round(((r.firstText||r.finishedAt||performance.now())-r.start)/1000));
 if(live&&!r.firstText)return '<div class="chat-thinking is-thinking" role="status">'+claudeStatus(r)+'<div>'+esc(thinking)+'</div></div>';
 if(!thinking)return '';return '<details class="chat-thinking"'+(r.open?' open':'')+' data-thought="'+index+'"><summary>想了 '+seconds+' 秒</summary><div>'+esc(thinking)+'</div></details>';
}
function chatRecovery(m,i){
 if(!m.partial)return claudeSources(m.generation);
 const g=m.generation;
 if(!g)return '<p class="fine">这条回复未完成，已保留收到的文字。</p>';
 const d=i===chat.doc.messages.length-1&&claudeHistory().find(d=>d.id===(g.lastFailure||g.id));
 const fallback=g.state==='stopped'?'已停止生成，回答未完成。':g.state==='unknown'?'未确认完成。':'这条回复未完成。';
 const message=d&&d.result!=='ok'?claudeProblem(d):fallback;
 return '<div class="fine">'+esc(message)+'</div>'+(i===chat.doc.messages.length-1?claudeActions('chat',g,m.content):claudeSources(g));
}
function chatMessagesHTML(only){
 const doc=chat.doc,last=doc.messages.map(m=>m.role).lastIndexOf('assistant');
 return doc.messages.map((m,i)=>{
  if(only!=null&&i!==only)return '';
  const live=chat.request?.doc===doc&&chat.request.index===i,parsed=m.role==='assistant'?chatParse(m.content,!live):null;
  let content=parsed?parsed.parts.map(p=>p.type==='text'?'<div class="ai-prose">'+esc(p.text)+'</div>':chatCardHTML(p,i+':'+p.index,live)).join(''):'<div class="ai-prose">'+esc(m.content)+'</div>';
  if(parsed&&!live&&typeof chatMemory!=='undefined')content+=chatMemory.sources(m.generation);
  if(parsed&&i===last&&!live)content+='<div class="chat-asks">'+parsed.asks.map(t=>'<button type="button" class="chip" data-act="chatAsk" data-text="'+esc(t)+'">'+esc(t)+'</button>').join('')+'</div>';
  return '<article class="chat-message '+(m.role==='assistant'?'assistant':'user')+'" data-message="'+i+'">'+(m.timeRef&&typeof aiClock!=='undefined'?'<span class="chat-context">本次参考 · '+esc(aiClock.label(m.timeRef))+'</span>':'')+(m.ctx?'<span class="chat-context">带了 '+esc(chatDateLabel(m.ctx.date))+' 的记录</span>':'')+(m.role==='assistant'?chatThinking(i,live):'')+content+(!live?chatRecovery(m,i)+(m.stopReason==='max_tokens'&&!m.generation?'<p class="fine">回答到上限被截断了</p>':''):'')+'</article>';
 }).join('');
}
function vChat(){
 chatLoad();
 const live=chat.request?.doc===chat.doc;
 const title=chat.doc.messages.some(m=>m.role==='user')?'<button type="button" class="chat-title" data-act="chatRename">'+esc(chat.doc.title)+'</button>':'<span aria-hidden="true"></span>';
 return '<section class="chat-page"><header class="chat-top"><a class="home-link" href="#home" aria-label="回到今天">今天</a><button type="button" class="linkbtn" data-act="chatList">对话列表</button>'+title+'<button type="button" class="linkbtn" data-act="chatNew">新对话</button></header><div id="chat-feed" tabindex="0" aria-label="聊天消息">'+(chat.doc.messages.length?chatMessagesHTML():'<div class="chat-empty"><span class="ai-eyebrow">和 Claude 聊聊</span><h1>从此刻想到的说起。</h1><p>不必先整理好。发送前可在下方查看记忆。</p>'+['有件事让我反复想，想和你理一理。','我发现自己有个重复的反应。','帮我把一个想法变成可以验证的小尝试。'].map(t=>'<button type="button" data-act="chatAsk" data-text="'+esc(t)+'">'+t+' <span>↗</span></button>').join('')+'</div>')+'</div><button type="button" id="chat-latest" class="chip" data-act="chatLatest"'+(chat.follow?' hidden':'')+'>回到最新 ↓</button><footer class="chat-composer">'+(chat.error?'<p class="ai-error" role="status">'+esc(chat.error)+claudeDetailLink(chat.errorId)+chatSaveActions()+'</p>':'')+(chat.attachment?'<div class="chat-context">下一条带上 '+esc(chatDateLabel(chat.attachment.date))+' 的记录 <button type="button" class="linkbtn" data-act="chatDetach">移除</button></div>':'')+(typeof aiClock!=='undefined'?aiClock.chip():'')+'<div class="chat-input-row"><button type="button" class="icon-button" data-act="chatOptions" aria-label="添加记录和聊天设置">＋</button><label class="sr-only" for="chat-input">给 Claude 发消息</label><textarea id="chat-input" rows="1" placeholder="聊聊你想到的…">'+esc(chat.input)+'</textarea><button type="button" class="btn sm" data-act="'+(live?'chatStop':'chatSend')+'"'+(chat.request&&!live?' disabled':'')+'>'+(live?'停止':'发送')+'</button></div><p class="fine chat-pref">'+(typeof chatMemory!=='undefined'?chatMemory.entry()+' · ':'')+(uiPrefs.chatHyps===false?'假设已关':'带上假设')+' · <button type="button" class="linkbtn" data-act="chatOptions">设置</button></p></footer></section>';
}
function chatHydrate(){
 document.body.classList.toggle('chat-mode',route==='chat');
 if(route!=='chat')return;
 const feed=$('#chat-feed');
 feed.addEventListener('scroll',()=>{
  // A queued source jump can finish after the user has already left chat.
  if(!feed.isConnected||route!=='chat')return;
  chat.scrollTop=feed.scrollTop;chat.follow=feed.scrollHeight-feed.scrollTop-feed.clientHeight<90;
  $('#chat-latest').hidden=chat.follow;
 },{passive:true});chatSizeInput();
 if(typeof chatMemory!=='undefined')chatMemory.refresh();
 const q=new URLSearchParams(location.hash.split('?')[1]||''),message=q.get('msg');
 if(message!==null&&chat.jump!==location.hash){
  const doc=chat.doc,source=q.get('source'),origin=doc.sources?.find(s=>s.id===source);
  const i=source?chatSourceIndex(doc,origin):Number(message);
  chat.jump=location.hash;
  if(source&&i<1){chatShowOrigin(doc,origin);return}
  if(!Number.isInteger(i)||i<0||!doc.messages[i]||((source||q.get('recall')!=='1')&&(i<1||doc.messages[i].role!=='assistant'))){toast('原始回答已无法完整恢复。');return}
  requestAnimationFrame(()=>{
   if(chat.doc!==doc||route!=='chat'||!feed.isConnected)return;
   const target=feed.querySelector('[data-message="'+i+'"]');
   if(target){target.classList.add('chat-cited');target.scrollIntoView({block:'center'})}
  });
 }
 else feed.scrollTop=chat.follow?feed.scrollHeight:chat.scrollTop||0;
}
function chatPaint(){
 if(route!=='chat'||chat.request?.doc!==chat.doc)return;const feed=$('#chat-feed');if(!feed)return;
 const top=feed.scrollTop,follow=chat.follow,i=chat.request.index;
 const live=feed.querySelector('[data-message="'+i+'"]');
 if(live){live.outerHTML=chatMessagesHTML(i);feed.lastElementChild.style.animation='none'}
 const thinking=feed.querySelector('.is-thinking>div');if(thinking)thinking.scrollTop=thinking.scrollHeight;
 feed.scrollTop=follow?feed.scrollHeight:top;$('#chat-latest').hidden=follow;
}
function chatSizeInput(){const input=$('#chat-input');if(!input)return;input.style.height='auto';input.style.height=Math.min(128,input.scrollHeight)+'px';}
async function chatRecover(el){
 if(claudeBusy()||!AI_ON||!needReady()||chat.busy.size||chat.queues.size||identityLife.signal.aborted)return;
 const doc=chat.doc,old=doc.messages.at(-1),g=old?.generation,op=el.dataset.op;
 if(!old?.partial||!g||g.id!==el.dataset.id)return;
 if(op!=='restore'&&!claudeConfirm(op==='continue'))return;
 // Save any verifiable pre-upgrade citations before touching either reply.
 const guarded=clone(doc),mi=doc.messages.length-1;
 chatProtectLegacy(guarded,mi);
 if(JSON.stringify(guarded.sources)!==JSON.stringify(doc.sources)){
  try{await chatSave(guarded)}catch{chat.error='原回答来源未能保存，已取消替换。';render(true);return}
  if(chat.doc!==doc||identityLife.signal.aborted)return;
  Object.assign(doc,guarded);
 }
 if(op==='restore'&&g.previous){
  const p=claudeOriginal(g),next=clone(doc),i=next.messages.length-1;
  const generation={...p.generation,...(g.hyps?{hyps:g.hyps}:{})};
  next.messages[i]={role:'assistant',at:p.at||old.at,content:p.text,partial:true,generation,...(p.stopReason?{stopReason:p.stopReason}:{})};
  chatReplaceSlots(next,i,p.cards);
  try{
   await chatSave(next);
   if(chat.doc!==doc||identityLife.signal.aborted)return;
   Object.assign(doc,next);chat.error='';chat.errorId=null;
   chat.thoughts.delete(doc.id+':'+i);
   const draft=drafts['chat:'+doc.id];
   if(draft?.reply){delete draft.reply;delete draft.index;delete draft.userAt;chatDraft(doc)}
  }catch{chat.error='原回答未保存，请保留页面重试。'}
  render(true);return;
 }
 if(op!=='restore')await chatSend('',true,op);
}
async function chatSend(text=chat.input,retry=false,op=''){
 if(!AI_ON||claudeBusy()||!needReady()||chat.busy.size||chat.queues.size||identityLife.signal.aborted)return;
 const doc=chatLoad(),question=String(text||'').trim();
 if(!retry&&!question)return;
 const old=op?doc.messages.at(-1):null,index=doc.messages.length-(old?1:0);
 const user=retry?doc.messages[index-1]:{role:'user',content:question,at:new Date().toISOString(),...(chat.attachment?{ctx:clone(chat.attachment)}:{})};
 if(user?.role!=='user')return;
 const turns=(retry?doc.messages.slice(0,index):[...doc.messages,user]).map(m=>({role:m.role,content:m.content,...(m.role==='user'&&m.ctx?{ctx:{date:m.ctx.date,materials:m.ctx.materials}}:{})})).filter(m=>m.content.trim());
 const hyps=old?old.generation.hyps:uiPrefs.chatHyps===false?undefined:Object.values(S.hyps).map(h=>({no:h.no,text:hypText(h)}));
 const payload={messages:turns,...(hyps?{hyps}:{})},prefix=op==='continue'?old.content:'';
 const timeRef=typeof aiClock!=='undefined'?aiClock.prepare(payload,user.ctx?.date||sel,!retry,user.timeRef):null;
 if(!retry&&timeRef)user.timeRef=payload.projectTime.reference;
 if(prefix)claudeContinue(payload,prefix);
 const refs=retry?(prefix?old.generation.refs:null):typeof chatMemory==='undefined'?null:chatMemory.attach(payload,question);
 if(!retry&&typeof chatMemory!=='undefined'&&chatMemory.skipTurn())user.noRecall=true;
 const memoryGrant=!retry&&typeof chatMemory!=='undefined'?chatMemory.ticket():undefined;
 const d=aiNewDiagnostic('chat');
 if(turns.length>200||new TextEncoder().encode(JSON.stringify(payload)).length>256*1024){
  Object.assign(d,{result:'failed',code:'too_large',stage:'client',end:Date.now(),elapsed:Date.now()-d.start});claudeMark(d,'finish');
  chat.error='这次对话太长了，开一个新对话继续';chat.errorId=d.id;render(true);return;
 }
 const originalTitle=doc.title,previousInput=chat.input,selectedAttachment=chat.attachment;
 if(!retry){doc.messages.push(user);if(doc.title==='新对话')doc.title=[...question].slice(0,20).join('');}
 chat.error='';chat.errorId=null;chat.follow=true;chat.unsaved=null;
 history.replaceState(null,'','#chat?id='+encodeURIComponent(doc.id));
 const r=chat.request={doc,owner:accountUser?.id,prior:old,index:retry?index:doc.messages.length,diag:d,ctl:new AbortController(),prefix,text:prefix,thinking:'',start:performance.now(),lastDraft:performance.now(),preparing:true};
 try{
  try{await chatSave(doc)}catch(e){
   // Never retry an ambiguous network request. Only a failed local transaction.
   const reopened=e?.name==='InvalidStateError'&&typeof reconnectJournal==='function'&&await reconnectJournal();
   if((e?.name!=='AbortError'&&!reopened)||!claudeCurrent(r)||chat.request!==r||r.ctl.signal.aborted)throw e;
   d.localRetry=true;
   await chatSave(doc);
  }
 }catch(e){
  if(!claudeCurrent(r)||chat.request!==r){if(chat.request===r)chat.request=null;return}
  const hint=chatStorageError(d,e,'before');
  Object.assign(d,{result:'failed',code:'storage',stage:'client',end:Date.now(),elapsed:Date.now()-d.start});claudeMark(d,'finish');
  if(!retry){doc.messages.pop();doc.title=originalTitle;if(chat.doc===doc&&!chat.input&&!previousInput)chat.input=question}
  chat.request=null;chatDraft(doc);
  if(chat.doc===doc){chat.errorId=d.id;chat.error='未发送。'+hint;chat.unsaved={doc,id:d.id,text:user.content}}
  if(route==='chat')render(true);return;
 }
 if(chat.request!==r||!claudeCurrent(r)){if(chat.request===r)chat.request=null;return}
 if(!retry&&timeRef)aiClock.consume(timeRef);
 if(chat.doc===doc&&!retry){
  if(typeof chatMemory!=='undefined')chatMemory.reset();
  if(chat.input===previousInput)chat.input='';
  if(chat.attachment===selectedAttachment)chat.attachment=null;
 }
 const slots=old?chatSlots(doc,r.index):{};
 const generation=claudeCandidate(d,old,!!prefix,slots);
 if(hyps)generation.hyps=hyps;
 if(refs)generation.refs=refs;
 if(old)generation.base=old.generation.id;
 if(old&&!prefix)chatReplaceSlots(doc,r.index);
 const reply={role:'assistant',content:prefix,at:new Date().toISOString(),partial:true,generation};
 doc.messages[r.index]=reply;r.preparing=false;
 r.flush=()=>chatDraft(doc,true);r.flush();
 let lastPaint=-Infinity;
 if(route==='chat'&&chat.doc===doc)render(true);
 await claudeRequest(r,payload,()=>{
  if(chat.request!==r||!claudeCurrent(r))return;
  reply.content=r.text;
  const now=performance.now();
  if(now-lastPaint>80){lastPaint=now;chatPaint()}
  if(!r.checkpoint||now-r.lastDraft>=1000){r.checkpoint=true;r.lastDraft=now;r.flush()}
 });
 if(chat.request!==r||!claudeCurrent(r)){if(chat.request===r)chat.request=null;return}
 r.finishedAt=performance.now();
 chat.thoughts.set(doc.id+':'+r.index,{thinking:r.thinking,firstText:r.firstText,start:r.start,finishedAt:r.finishedAt});
 generation.state=d.result;
 if(r.stopReason)reply.stopReason=r.stopReason;
 if(d.result!=='ok'&&!claudeContributed(r)&&old?.content){
  old.generation.lastFailure=d.id;
  doc.messages[r.index]=old;chatReplaceSlots(doc,r.index,slots);
  chat.thoughts.delete(doc.id+':'+r.index);
 }
 doc.updated=new Date().toISOString();
 if(d.result==='ok'){reply.partial=true;generation.state='unknown'}
 r.flush();
 if(d.result==='ok'){delete reply.partial;generation.state='ok'}
 const previous=generation.previous;
 if(d.result==='ok'){delete generation.hyps;delete generation.previous}
 try{
  await chatSave(doc);
  if(memoryGrant!==undefined&&d.result==='ok')chatMemory.onChat(memoryGrant,doc,r.index-1,refs);
 }catch(e){
  const hint=chatStorageError(d,e,'after');claudeSave(d);
  if(d.result==='ok'){
   reply.partial=true;generation.state='unknown';
   if(previous)generation.previous=previous;
   if(hyps)generation.hyps=hyps;
   r.flush();
  }
  if(chat.doc===doc){
   chat.errorId=d.id;chat.error=(d.result==='ok'?'已收到回复，未存好。请先复制回复，勿重复发送。':'对话未存好。')+hint;
   chat.unsaved={doc,id:d.id,text:reply.content||user.content};
  }
 }
 if(chat.request===r)chat.request=null;
 if(route==='chat')render(true);
}
async function chatAddCard(key){
 const doc=chat.doc,card=chatCardAt(key),lock=doc.id+':'+key;
 if(!AI_ON||!card||card.type==='plan'||chat.request||chat.busy.size||chat.queues.size||!needReady()||identityLife.signal.aborted)return;
 const prior=doc.cards[key];
 if(prior&&(prior.type!==card.type||prior.source&&prior.source!==chatRawCard(key)?.text)){
  toast('卡片内容已变化，请核对。');return;
 }
 if(prior?.status==='added'){
  if(prior.type!=='ev')return;
  const status=chatEvidenceStatus(prior,card);
  if(status!=='missing'){toast(status==='added'?'这条证据已存在。':'证据关联已变化，请核对。');return}
 }
 const edited=chat.edits.get(lock);if(edited!==undefined)card.text=edited.trim();
 if(!card.text||[...card.text].length>300){toast('请保留 1–300 字的文字。');return;}
 let duplicate=chatDuplicate(card),receipt={};const writes=[],check=[];chat.busy.add(lock);render(true);let ref;
 try{
  const now=new Date().toISOString(),today=dayKey();
  if(duplicate){
   ref=card.type==='hyp'?{id:duplicate.id,no:duplicate.no}:{id:duplicate.id,date:card.date};
   check.push(card.type==='hyp'?['hyps',ref.id,duplicate]:['days',ref.date,S.days[ref.date]]);
  }else if(card.type==='hyp'){
   const h=makeHyp({text:card.text,src:{type:'chat',chatId:doc.id,date:today}});
   ref={id:h.id,no:h.no};writes.push(['hyps',h.id,h],['meta','counters',{...S.meta.counters,hypSeq:h.no}]);
  }else if(card.type==='pred'){
   const day=getDay(card.date),p={id:newId(),kind:'specific',text:card.text,hid:null,at:now,src:'chat',chatId:doc.id,result:'',actual:''};
   (day.preds||=[]).push(p);ref={id:p.id,date:card.date};writes.push(['days',day.date,day]);
  }else{
   const targets=Object.values(S.hyps).filter(h=>h.no===+card.no);
   if(targets.length!==1){toast('找不到唯一的 H'+card.no);return}
   if(prior?.ref?.hypId&&prior.ref.hypId!==targets[0].id){toast('假设编号归属已变化，请核对。');return}
   const h=clone(targets[0]),[mi,ci]=key.split(':'),version=chatVersion(doc.messages[mi]);
   // The slot is local to a version. A fresh operation is required even for a re-add.
   const legacy='chat:'+doc.id+':'+key;
   const id=version&&version.length<=200?'chat-ev:'+version+':'+ci:'chat-ev:'+crypto.randomUUID();
   const found=chatEvidence(id);
   ref={id,hypId:h.id,no:h.no};
   if(found.length){
    const match=found[0];
    if(found.length!==1||!chatEvidenceMatches({ref,text:card.text},match.h,match.e,card)){
     toast('证据编号冲突，未写入，请核对假设库。');return;
    }
    duplicate=match.e;
   }else{
    if(!doc.messages[mi]?.generation?.version&&chatEvidence(legacy).length){
     toast('历史证据归属无法确认，已保留原记录，请核对。');return;
    }
    receipt={operation:crypto.randomUUID(),kind:card.kind,date:today};
    h.ev=(h.ev||[]).concat({id,...receipt,note:card.text,str:'weak',src:'chat:'+doc.id});
    h.updated=now;writes.push(['hyps',h.id,h]);
   }
   check.push(['hyps',h.id,targets[0]]);
  }
  const state={status:'added',type:card.type,text:card.text,ref,...receipt,...(duplicate?{existing:true}:{undoUntil:Date.now()+10000})};
  await chatSaveCard(doc,key,state,writes,check);chat.edits.delete(lock);chat.error='';
  if(!duplicate)setTimeout(()=>{if(chat.doc===doc&&route==='chat')render(true);},10100);
 }catch{chat.error='没有保存成功，请保留页面后重试。';chatDraft(doc);}finally{chat.busy.delete(lock);render(true);}
}
async function chatUndoCard(key){
 const doc=chat.doc,state=doc.cards[key],lock=doc.id+':'+key;
 if(!AI_ON||state?.status!=='added'||state.type==='plan'||state.existing||!chatCanUndo(state)||chat.busy.size||chat.request||chat.queues.size||identityLife.signal.aborted)return;
 chat.busy.add(lock);
 try{
  const ref=state.ref,writes=[];
  if(state.type==='hyp'){
   const h=S.hyps[ref.id];
   if(h?.src?.chatId===doc.id){
    const linked=Object.values(S.days).some(d=>d.evening?.D?.hid===ref.id||d.caps?.some(c=>c.hyp===ref.id)||d.preds?.some(p=>p.hid===ref.id))||
     Object.values(S.events||{}).some(e=>e.Dres?.hid===ref.id);
    if(linked||h.text!==state.text||h.history?.length||h.ev?.length||h.status!=='test'){toast('这条假设已有后续记录，请在假设页核对。');return;}
    writes.push(['hyps',ref.id,undefined]);
   }
  }else if(state.type==='pred'){
   const day=getDay(ref.date),item=day.preds?.find(p=>p.id===ref.id);
   if(item?.chatId===doc.id){
    if(item.text!==state.text||item.hid||item.result||item.actual){toast('这条预测已有后续记录，请在预测页核对。');return;}
    day.preds=day.preds.filter(p=>p.id!==ref.id);writes.push(['days',day.date,day]);
   }
  }else{
   const card=chatCardAt(key),h=clone(S.hyps[ref.hypId]);
   const shared=chatDocs().some(d=>d.messages.some(m=>Object.values(m.generation?.previous?.cards||{}).some(c=>c.status==='added'&&c.ref?.id===ref.id))||
    Object.entries(d.cards||{}).some(([k,c])=>
    (d.id!==doc.id||k!==key)&&c.status==='added'&&c.ref?.id===ref.id));
   if(shared||!state.operation||!card||chatEvidenceStatus(state,card)!=='added'){
    toast('证据已变化或另有引用，未撤销，请核对。');return;
   }
   const i=h.ev.findIndex(e=>e.id===ref.id);
   const original={id:ref.id,operation:state.operation,kind:state.kind,date:state.date,note:state.text,str:'weak',src:'chat:'+doc.id};
   if(Object.keys(h.ev[i]).length!==Object.keys(original).length||Object.entries(original).some(([k,v])=>h.ev[i][k]!==v)){
    toast('证据已经修改，未撤销。');return;
   }
   h.ev.splice(i,1);writes.push(['hyps',h.id,h]);
  }
  const next={...state,status:'undone'};delete next.undoUntil;
  await chatSaveCard(doc,key,next,writes);chat.error='';
  if(state.type==='hyp'&&writes.length&&typeof notifySourceChange==='function')notifySourceChange({type:'hyp',id:ref.id});
 }catch{chat.error='撤销没存成功，请保留页面重试。';chatDraft(doc);}finally{chat.busy.delete(lock);render(true);}
}
function chatGoto(type,ref){if(type==='pred'){if(!validDate(ref?.date))return;sel=ref.date;chat.target={type,id:ref.id};location.hash='#pred?date='+ref.date;}else{ui.hypFilter='all';chat.target={type:'hyp',id:ref.hypId||ref.id};location.hash='#hyps';}}
// A citation belongs to a saved business object, never to a display slot.
// Continuations retain version but change request and text. Keep one copy of
// the question/answer per cited revision inside its owning chat document.
function chatLinkMatches(link,type,id,operation){
 return link.type===type&&link.id===id&&link.operation===operation;
}
function chatOrigin(doc,mi,reply){
 const user=doc.messages[mi-1],g=reply.generation;
 if(user?.role!=='user'||!reply.content)return;
 const state=reply.partial?(g?.state==='stopped'?'stopped':g?.state==='partial'?'partial':'unknown'):g?.state==='ok'||reply.stopReason==='end_turn'?'ok':'unknown';
 const stop=reply.stopReason||g?.stopReason;
 return {question:user.content,answer:reply.content,state,...(reply.at?{at:reply.at}:{}),
  ...(g?.id?{request:g.id,version:chatVersion(reply)}:{}),...(stop?{stopReason:stop}:{})};
}
function chatPin(doc,mi,reply,slot,c,linkedAt){
 const data=chatOrigin(doc,mi,reply);
 if(!data)throw Error('无法核对原问题');
 const user=doc.messages[mi-1],sources=doc.sources||=[];
 if(sources.some(s=>s.links.some(l=>chatLinkMatches(l,c.type,c.ref.id,c.operation))))return;
 user.sourceId||=crypto.randomUUID();
 let source=sources.find(s=>s.questionId===user.sourceId&&s.request===data.request&&s.answer===data.answer);
 if(!source){
  source={id:crypto.randomUUID(),questionId:user.sourceId,...data,links:[]};
  sources.push(source);
 }
 source.links.push({type:c.type,id:c.ref.id,slot,...(linkedAt?{linkedAt}:{}),
  ...(c.type==='ev'?{hypId:c.ref.hypId,...(c.operation?{operation:c.operation}:{})}:{})});
}
function chatSourceIndex(doc,s){
 if(!s)return -1;
 const i=doc.messages.findIndex(m=>m.role==='user'&&m.sourceId===s.questionId);
 const reply=doc.messages[i+1];
 return i>=0&&doc.messages[i].content===s.question&&reply?.role==='assistant'&&
  reply.generation?.id===s.request&&reply.content===s.answer?i+1:-1;
}
// Older journals may still have a verifiable current or protected card.
// A duplicate button, a reused slot or a conversation ID alone is not proof.
function chatLegacyOrigins(doc,mi){
 const m=doc.messages[mi],p=m?.generation?.previous,found=[];
 if(m?.role!=='assistant'||doc.messages[mi-1]?.role!=='user')return found;
 const inspect=(reply,cards,current)=>{
  // With no snapshot the card may predate a continuation. The original
  // length cannot be inferred from the currently visible text.
  if(reply.generation?.contributors?.length)return;
  for(const [key,c] of Object.entries(cards||{})){
   if(!key.startsWith(mi+':')||!c.ref||c.existing||c.status!=='added'||c.type==='plan')continue;
   const slot=Number(key.split(':')[1]);
   const raw=chatParse(reply.content).parts.find(v=>v.index===slot);
   if(raw?.type!==c.type||raw.text!==(c.source??c.text))continue;
   const h=S.hyps[c.ref.hypId];
   if(c.type==='ev'){
    const e=[...(h?.ev||[]),...(h?.history||[]).flatMap(row=>row.ev||[])].find(v=>v.id===c.ref.id&&v.operation===c.operation);
    if(!e||e.src!=='chat:'+doc.id||+raw.no!==c.ref.no||raw.kind!==(c.kind||e.kind))continue;
    if(c.operation&&c.ref.id!=='chat-ev:'+chatVersion(reply)+':'+slot)continue;
    if(!c.operation&&(e.note!==c.text||c.ref.id!=='chat:'+doc.id+':'+key))continue;
   }
   if(c.type==='hyp'&&S.hyps[c.ref.id]?.src?.chatId!==doc.id)continue;
   if(c.type==='pred'&&!S.days[c.ref.date]?.preds?.some(v=>v.id===c.ref.id&&v.chatId===doc.id))continue;
   found.push({mi,reply,slot,c,current});
  }
 };
 inspect(m,doc.cards,true);
 if(p?.cards)inspect({...p,content:p.text,partial:true},p.cards,false);
 return found;
}
function chatProtectLegacy(doc,mi){
 for(const {reply,slot,c} of chatLegacyOrigins(doc,mi))chatPin(doc,mi,reply,slot,c);
}
function chatSourceFind(doc,type,id,operation){
 const source=doc.sources?.find(s=>s.links.some(l=>chatLinkMatches(l,type,id,operation)));
 if(source)return {source,index:chatSourceIndex(doc,source)};
 const candidates=[];
 const indices=new Set(Object.keys(doc.cards||{}).filter(k=>doc.cards[k].ref?.id===id).map(k=>Number(k.split(':')[0])));
 doc.messages.forEach((m,i)=>{if(m.generation?.previous?.cards)indices.add(i)});
 for(const i of indices)for(const match of chatLegacyOrigins(doc,i)){
  const {c}=match;
  if(chatLinkMatches({type:c.type,id:c.ref.id,operation:c.operation},type,id,operation))candidates.push(match);
 }
 if(candidates.length!==1)return {index:-1};
 const {mi,reply,current}=candidates[0];
 const draft=drafts['chat:'+doc.id],live=chat.doc?.id===doc.id?chat.doc.messages[mi]:null;
 const shown=live||(draft?.index===mi&&draft.reply?.generation?.base===reply.generation?.id?draft.reply:null);
 const changed=shown&&(shown.content!==reply.content||shown.generation?.id!==reply.generation?.id);
 return {source:chatOrigin(doc,mi,reply),index:current&&!changed?mi:-1};
}
// Delete the last citation in the same transaction as its owner. A revision
// of a hypothesis moves evidence to history, which remains a live reference.
function chatSourceChanges(changes){
 const removed=new Map();
 function drop(id,type,item){
  if(!id||!item.id)return;
  if(!removed.has(id))removed.set(id,[]);
  removed.get(id).push({type,id:item.id,operation:item.operation});
 }
 const evidence=h=>[...(h?.ev||[]),...(h?.history||[]).flatMap(x=>x.ev||[])];
 for(const [col,key,next] of changes){
  if(col==='hyps'){
   const h=S.hyps[key];if(!h)continue;
   if(h.src?.type==='chat'&&next?.src?.chatId!==h.src.chatId)drop(h.src.chatId,'hyp',h);
   const keep=evidence(next);
   for(const e of evidence(h))if(typeof e.src==='string'&&e.src.startsWith('chat:')&&!keep.some(v=>v.id===e.id&&v.operation===e.operation&&v.src===e.src))drop(e.src.slice(5),'ev',e);
  }else if(col==='days'){
   for(const p of S.days[key]?.preds||[])if(p.src==='chat'&&!next?.preds?.some(v=>v.id===p.id&&v.chatId===p.chatId))drop(p.chatId,'pred',p);
  }
 }
 if(!removed.size)return changes;
 const rows=changes.slice();
 for(const [id,targets] of removed){
  const key='chat:'+id,i=rows.findIndex(([c,k])=>c==='meta'&&k===key);
  const doc=i<0?S.meta[key]:rows[i][2];
  if(!doc?.sources?.length)continue;
  const sources=doc.sources.map(s=>({...s,links:s.links.filter(l=>!targets.some(t=>chatLinkMatches(l,t.type,t.id,t.operation)))})).filter(s=>s.links.length);
  const next={...doc,sources};if(!sources.length)delete next.sources;
  rows[i<0?rows.length:i]=['meta',key,next];
 }
 return rows;
}
function chatSourceLabel(type,item){if(!AI_ON)return '';
 const id=type==='hyp'&&item.src?.type==='chat'?item.src.chatId:type==='pred'&&item.src==='chat'?item.chatId:type==='ev'&&typeof item.src==='string'&&item.src.startsWith('chat:')?item.src.slice(5):null;if(!id)return '';
 const doc=S.meta['chat:'+id];if(!doc)return '<span class="fine chat-source">对话已删除</span>';
 const {source,index}=chatSourceFind(doc,type,item.id,item.operation);
 const date=type==='hyp'?item.src.date:type==='ev'?item.date:String(item.at||'').slice(0,10);
 const label=index>0?'来自 '+chatDateLabel(date)+' 的聊天':source?'查看历史来源':'原始回答已无法完整恢复 · 查看所属对话';
 return '<button type="button" class="linkbtn fine chat-source" data-act="chatSource" data-chat="'+esc(id)+'" data-type="'+type+'" data-ref="'+esc(item.id)+'" data-operation="'+esc(item.operation||'')+'"'+(index>0?' data-msg="'+index+'"':'')+'>'+esc(label)+'</button>';
}
function chatShowOrigin(doc,s){
 const dialog=$('#chat-dialog');
 const status=s?.state==='ok'?'当时已完整生成。':s?.stopReason==='max_tokens'?'当时达到输出上限，仅显示已收到的内容。':s?.state==='stopped'?'当时已主动停止生成。':s?.state==='partial'?'当时生成中断，仅显示已收到的内容。':'当时未确认完整生成。';
 dialog.innerHTML='<section class="chat-origin"><h2>历史来源</h2>'+(s?
  '<p class="fine">'+(s.at?esc(new Date(s.at).toLocaleString('zh-CN',{timeZone:globalThis.StreamZone?.selected||undefined}))+' · ':'')+'当前回答已变化。'+status+'</p><h3>当时的问题</h3><div class="ai-prose">'+esc(s.question)+'</div><h3>当时的 Claude 回答</h3><div class="ai-prose">'+esc(s.answer)+'</div>':
  '<p>原始回答已无法完整恢复。</p>')+
  '<div class="row"><button type="button" class="linkbtn" data-act="chatOpenCurrent" data-chat="'+esc(doc.id)+'">'+(s?'查看当前对话':'查看所属对话')+'</button><button type="button" class="btn ghost sm" data-act="chatDialogClose">返回</button></div></section>';
 dialog.onclose=()=>{dialog.querySelector('.chat-origin')?.remove();dialog.onclose=null};
 dialog.showModal();dialog.scrollTop=0;
}
function chatSource(el){
 if(identityLife.signal.aborted||!AI_ON)return;
 const {chat:id,type,ref,operation}=el.dataset,doc=S.meta['chat:'+id];
 if(!doc){toast('对话已删除');return}
 const {source,index}=chatSourceFind(doc,type,ref,operation||undefined);
 if(index<1){chatShowOrigin(doc,source);return}
 chat.jump=null;
 location.hash='#chat?id='+encodeURIComponent(id)+'&msg='+index+(source.id?'&source='+encodeURIComponent(source.id):'');
}
function chatStats(){const bytes=x=>new TextEncoder().encode(JSON.stringify(x)).length,docs=chatDocs(),size=bytes(docs),total=bytes(S),per=docs.length?size/docs.length:8192;return {count:docs.length,size,total,days:Math.max(0,Math.floor((3*1024*1024-total)/(2*per)))};}
function chatSettings(){if(!AI_ON)return '';const s=chatStats();return '<section class="card" id="settings-chat"><h2 class="stage">Claude 聊天</h2><p>聊天记录共 '+s.count+' 次、约 '+(s.size/1024).toFixed(1)+' KB</p>'+(mode==='idb'?'':'<p class="fine">全部记录约 '+(s.total/1024).toFixed(1)+' KB。按每天 2 次、'+(s.count?'当前对话平均大小':'每次约 8 KB 的假设')+'估算，约 '+s.days+' 天达到 3 MB。</p>'+(s.total>3*1024*1024?'<p class="ai-error">总数据已超过 3 MB，请导出备份并清理不再需要的聊天；本机备用存储的空间有限。</p>':''))+'<label class="chat-toggle"><input type="checkbox" data-chat-hyps'+(uiPrefs.chatHyps!==false?' checked':'')+'>让 Claude 看到我的假设清单</label><p class="fine">只带编号和文字，不含证据。</p></section>';}
function chatListHTML(){const q=chat.search.trim().toLowerCase(),docs=chatListRows().filter(d=>!q||(d.title+' '+d.messages.map(m=>m.content).join(' ')).toLowerCase().includes(q));return docs.map(d=>'<article class="chat-list-item"><button type="button" data-act="chatOpen" data-id="'+esc(d.id)+'"><b>'+esc(d.title)+'</b><small>'+(d.localDraft?'未发送草稿':esc(chatDateLabel(ymd(new Date(d.updated)))))+' · '+d.messages.filter(m=>m.role==='assistant').length+' 轮 · 已加入 '+Object.values(d.cards||{}).filter(c=>c.status==='added'&&!c.existing).length+' 张卡片</small></button><div class="row">'+(d.localDraft?'':'<button type="button" class="linkbtn" data-act="chatRename" data-id="'+esc(d.id)+'">改名</button>')+'<button type="button" class="linkbtn" data-act="chatDelete" data-id="'+esc(d.id)+'">删除</button></div></article>').join('')||'<p class="fine">'+(q?'没有找到相关对话。':'还没有保存的对话。')+'</p>';}
function chatShowList(){const d=$('#chat-list');d.innerHTML='<header class="row"><h2>对话列表</h2><button type="button" class="icon-button" data-act="chatListClose" aria-label="关闭对话列表">×</button></header><label class="sr-only" for="chat-search">搜索标题和内容</label><input id="chat-search" type="search" placeholder="搜索标题和内容" value="'+esc(chat.search)+'"><div id="chat-list-items">'+chatListHTML()+'</div>';d.showModal();}
function chatOptions(){const d=$('#chat-dialog');d.innerHTML='<h2>记录与聊天设置</h2>'+(typeof aiClock!=='undefined'?aiClock.options():'')+'<p class="fine">跨对话记忆可在输入框下方查看。这里手动选中的材料会附在下一条消息上，之后在这段对话里继续发送。</p><label for="chat-date">带上某一天的记录</label><input id="chat-date" type="date" value="'+dayKey()+'"><button type="button" class="btn" data-act="chatChooseDate">选择材料</button><label class="chat-toggle"><input type="checkbox" data-chat-hyps'+(uiPrefs.chatHyps!==false?' checked':'')+'>让 Claude 看到我的假设清单</label><p class="fine">只发送编号和文字，不含证据。</p><button type="button" class="linkbtn" data-act="chatDialogClose">关闭</button>';d.showModal();}
function chatRename(id=chat.doc?.id){const doc=id===chat.doc?.id?chat.doc:S.meta['chat:'+id];if(!doc)return;$('#chat-list').close();const d=$('#chat-dialog');d.innerHTML='<h2>给对话改个名字</h2><label for="chat-name">对话标题</label><input id="chat-name" maxlength="80" value="'+esc(doc.title)+'"><button type="button" class="btn" data-act="chatRenameSave" data-id="'+esc(doc.id)+'">保存</button><button type="button" class="linkbtn" data-act="chatDialogClose">取消</button>';d.showModal();}
function chatRoute(){
 // Input is already kept by the editor. The stream belongs to its document.
 if(chat.request&&chat.request.doc===chat.doc&&chat.input!==(drafts['chat:'+chat.doc.id]?.input||''))chatDraft(chat.doc,true);
 for(const id of ['chat-list','chat-dialog'])if($('#'+id).open)$('#'+id).close();
 const q=new URLSearchParams(location.hash.split('?')[1]||'');if(route==='pred'&&validDate(q.get('date')))sel=q.get('date');
}
function chatRevealTarget(){if(!chat.target)return;const target=chat.target;chat.target=null;requestAnimationFrame(()=>{const attr=target.type==='pred'?'data-pred-id':'data-hyp-id',el=Array.from(document.querySelectorAll('['+attr+']')).find(e=>e.getAttribute(attr)===target.id);if(el){el.tabIndex=-1;el.focus({preventScroll:true});el.scrollIntoView({block:'center'});}});}
function chatSaveActions(){
 if(chat.unsaved?.doc===chat.doc&&chat.unsaved?.id===chat.errorId&&chat.unsaved?.text)
  return '<button type="button" class="linkbtn" data-act="chatCopyUnsaved">复制未保存内容</button>';
 return chat.doc.messages.at(-1)?.role==='user'?'<button type="button" class="linkbtn" data-act="chatRetry">重试</button>':'';
}
const CHAT_ACTIONS={
 clockEdit(){aiClock.edit()},clockApply(){aiClock.apply(true)},clockFollow(){aiClock.apply(false)},clockClear(){aiClock.clear()},
 chatMemory(el){return chatMemory.handle(el)},
 async chatCopyUnsaved(){
  const item=chat.unsaved;
  if(!item||item.doc!==chat.doc||item.id!==chat.errorId||identityLife.signal.aborted)return;
  try{await navigator.clipboard.writeText(item.text);toast('已复制，请粘贴到安全位置。')}
  catch{toast('无法访问剪贴板，请长按文字手动复制。')}
 },
 chatRecover,chatSend(){chatSend();},chatRetry(){if(claudeConfirm(false))chatSend('',true);},chatStop(){if(chat.request&&chat.request.doc===chat.doc){chat.request.stopped=true;chat.request.ctl.abort();}},chatAsk(el){chatSend(el.dataset.text);},
 chatLatest(){chat.follow=true;const feed=$('#chat-feed');feed.scrollTop=feed.scrollHeight;$('#chat-latest').hidden=true;},
 chatNew(){if(chat.request){toast('先停止当前回复，再开新对话。');return;}chat.doc=chatNewDoc();chat.input='';chat.attachment=null;chat.error='';history.replaceState(null,'','#chat?id='+encodeURIComponent(chat.doc.id));render(true);},
 chatList:chatShowList,chatListClose(){const d=$('#chat-list');d.classList.add('closing');setTimeout(()=>{d.close();d.classList.remove('closing');},200);},chatOpen(el){$('#chat-list').close();location.hash='#chat?id='+encodeURIComponent(el.dataset.id);},
 chatRename(el){chatRename(el.dataset.id||chat.doc.id);},async chatRenameSave(el){const title=$('#chat-name').value.trim();if(!title)return;const doc=el.dataset.id===chat.doc?.id?chat.doc:clone(S.meta['chat:'+el.dataset.id]);if(!doc)return;doc.title=title;try{if(doc.messages.length)await chatSave(doc);$('#chat-dialog').close();render(true);}catch{toast('改名没有保存成功。');}},
 chatDelete(el){const d=$('#chat-dialog');$('#chat-list').close();d.innerHTML='<h2>删除这次对话？</h2><p>已加入的假设、预测和证据会保留，聊天及其历史来源将删除。</p><button type="button" class="btn" data-act="chatDeleteConfirm" data-id="'+esc(el.dataset.id)+'">删除对话</button><button type="button" class="linkbtn" data-act="chatDialogClose">取消</button>';d.showModal();},
 async chatDeleteConfirm(el){
  const id=el.dataset.id,key='chat:'+id;
  if(!AI_ON||!needReady())return;
  if(chat.request?.doc.id===id||chat.queues.has(id)||[...chat.busy].some(lock=>lock.startsWith(id+':'))){toast('请等当前对话保存后再删除。');return;}
  try{
   await journalWrite([['meta',key,undefined]],[],[[LS_DRAFT,key]]);
   delete drafts[key];saveDrafts();
   for(const map of [chat.edits,chat.thoughts])for(const name of map.keys())if(name.startsWith(id+':'))map.delete(name);
   if(chat.doc?.id===id){chat.doc=null;chat.input='';chat.attachment=null;}
   $('#chat-dialog').close();history.replaceState(null,'','#chat');render(true);
  }catch{toast('删除没存成功。');}
 },
 chatOptions,chatDialogClose(){$('#chat-dialog').close();},chatChooseDate(){const date=$('#chat-date').value;if(!validDate(date))return;$('#chat-dialog').close();aiShowConsent('chat',{date});},chatDetach(){chat.attachment=null;chatDraft();render(true);},
 chatEdit(el){const key=el.dataset.key;if(chat.busy.has(chat.doc.id+':'+key))return;chat.edits.set(chat.doc.id+':'+key,chatCardAt(key).text);render(true);},chatAdd(el){chatAddCard(el.dataset.key);},chatUndo(el){chatUndoCard(el.dataset.key);},
 chatCardJump(el){const state=chat.doc.cards[el.dataset.key];if(state)chatGoto(state.type,state.ref);},chatExisting(el){const card=chatCardAt(el.dataset.key),item=chatDuplicate(card);if(item)chatGoto(card.type,card.type==='pred'?{id:item.id,date:card.date}:{id:item.id});},
 chatSource,chatOpenCurrent(el){$('#chat-dialog').close();location.hash='#chat?id='+encodeURIComponent(el.dataset.chat)}
};
document.addEventListener('input',e=>{if(e.target.id==='chat-input'){chat.input=e.target.value;chatSizeInput();chatDraft();if(typeof chatMemory!=='undefined')chatMemory.refresh();}if(e.target.dataset.chatEdit)chat.edits.set(chat.doc.id+':'+e.target.dataset.chatEdit,e.target.value);if(e.target.id==='chat-search'){chat.search=e.target.value;$('#chat-list-items').innerHTML=chatListHTML();}});
document.addEventListener('change',e=>{if(e.target.hasAttribute('data-chat-hyps')){uiPrefs.chatHyps=e.target.checked;saveUIPrefs();}});
document.addEventListener('keydown',e=>{if(e.target.id==='chat-input'&&(e.ctrlKey||e.metaKey)&&e.key==='Enter'&&!e.isComposing){e.preventDefault();chatSend();}});
document.addEventListener('toggle',e=>{if(e.target.dataset.thought!==undefined){const i=+e.target.dataset.thought,r=chat.request?.index===i?chat.request:chat.thoughts.get(chat.doc.id+':'+i);if(r)r.open=e.target.open;}},true);
window.addEventListener('pagehide',()=>{if(!chat.request&&chat.input)chatDraft();});
