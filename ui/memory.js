// Local retrieval and optional, separately authorized memory extraction.
const chatMemory=(()=>{
 const labels={user:'我的原话',assistant:'AI 回答',review:'复盘',capture:'随手记',saved:'长期记忆'};
 const categories=[
  ['认知变化',/以前以为|我意识到|我发现|我才明白|原来我|现在明白|现在觉得|我不再/],
  ['困惑',/我.*(纠结|困惑|不明白|不知道|拿不准|担心|想不通|卡在|害怕)|为什么我/],
  ['行为规律',/我.*(总是|常常|每次|往往|经常|习惯|反复|容易|一旦)|每当|每次.*我/],
  ['目标',/我的目标|我想要|我希望|我打算|我计划|我准备|我决定|我想坚持|我想学|我想每天|我要坚持|我的长期/],
  ['其他',null]
 ];
 const pref='stream20-chat-recall';
 function enabled(){try{return localStorage.getItem(pref)==='on'}catch{return false}}
 const saved=()=>Object.keys(S.meta).filter(k=>k.startsWith('memory:')).map(k=>S.meta[k]).sort((a,b)=>b.updated.localeCompare(a.updated));
 // A changed or deleted source must not point at another message in the same slot.
 function stamp(text){
  let h=2166136261;
  for(let i=0;i<text.length;i++)h=Math.imul(h^text.charCodeAt(i),16777619);
  return (h>>>0).toString(36);
 }
 function row(kind,key,index,date,text){
  text=text.trim();
  return {ref:{kind,key,index,stamp:stamp(text)},date,text};
 }
 function message(doc,i){
  const m=doc?.messages[i];
  if(!m||m.partial||m.generation&&m.generation.state!=='ok'||(m.role==='user'&&doc.messages[i+1]?.role!=='assistant'))return;
  const text=m.role==='user'?m.content:chatParse(m.content,true).parts.filter(p=>p.type==='text').map(p=>p.text).join('\n');
  return row(m.role,doc.id,i,ymd(new Date(m.at||doc.updated)),text);
 }
 function daily(k,i){
  const d=S.days[k];if(!d)return;
  if(i<0)return row('review',k,0,k,aiReviewText(d));
  const c=d.caps?.[i];
  if(c&&captureVisible(k,c))return row('capture',k,i,k,[c.fact,c.quote,c.care].filter(Boolean).join(' · '));
 }
 function long(m){return row('saved',m.id,0,ymd(new Date(m.updated)),(m.auto?'AI 整理 · ':'')+m.category+' · '+m.text)}
 function resolve(ref){
  const {kind,key,index}=ref;
  const r=kind==='saved'?(S.meta['memory:'+key]&&long(S.meta['memory:'+key])):
   kind==='review'||kind==='capture'?daily(key,kind==='review'?-1:index):message(S.meta['chat:'+key],index);
  if(r&&r.ref.kind===kind&&r.ref.stamp===ref.stamp)return r;
 }
 // Saved conversations are replaced on write. Reuse parsed rows while a question is typed.
 const cachedRows=new WeakMap();
 function* historyRows(exclude,personal){
  for(const doc of chatDocs()){
   if(doc.id===exclude)continue;
   if(!cachedRows.has(doc))cachedRows.set(doc,new Map());
   const rows=cachedRows.get(doc);
   for(let i=doc.messages.length-1;i>=0;i--){
    if(personal&&doc.messages[i].role!=='user')continue;
    if(!rows.has(i))rows.set(i,message(doc,i));
    const r=rows.get(i);if(r?.text)yield r;
   }
  }
  for(const k of Object.keys(S.days).sort().reverse()){
   const review=daily(k,-1);if(review?.text)yield review;
   for(let i=(S.days[k].caps?.length||0)-1;i>=0;i--){
    const r=daily(k,i);if(r?.text)yield r;
   }
  }
 }
 function proposals(){
  const notes=saved().flatMap(m=>[m,...(m.history||[])]),seen=new Set(notes.map(m=>m.text)),list=[];
  for(const r of historyRows(null,true)){
   if(notes.some(m=>m.source?.stamp===r.ref.stamp&&m.source.key===r.ref.key))continue;
   for(let s of r.text.split(/[。！？!?\n；]/)){
    s=s.trim();
    if(r.ref.kind==='review')s=s.replace(/^[^：]{1,10}：/,'').trim();
    if(s.length<5||s.length>180||seen.has(s))continue;
    const group=categories.find(([,re])=>re?.test(s));if(!group)continue;
    seen.add(s);list.push({text:s,category:group[0],source:r.ref,date:r.date});
   }
  }
  return list.sort((a,b)=>b.date.localeCompare(a.date)).slice(0,12);
 }
 function terms(q){
  const clean=q.toLowerCase().slice(0,600).replace(/\d{4}-\d\d-\d\d|之前|以前|昨天|前天|上次|上回|最近|刚才|聊过|聊了|还记得|记得|说过|提到|关于|什么|我们|我的|你能|帮我|一下|可以|有没有|当时|告诉我|复盘|聊天|如何|怎么|为什么|这个|那个|问题|记录|继续|还记|总结|内容|哪些|对话|随手记|[的吗呢呀啊了]/g,' ');
  const tokens=new Set();
  for(const part of clean.match(/[a-z0-9_+#.-]+|[\u3400-\u9fff]+/g)||[]){
   if(!/^[\u3400-\u9fff]/.test(part)){if(part.length>1&&/[a-z0-9]/.test(part))tokens.add(part);continue}
   if(part.length>=3&&part.length<=24)tokens.add(part);
   for(let i=1;i<part.length;i++)tokens.add(part.slice(i-1,i+1));
  }
  return [...tokens].slice(0,60);
 }
 function rank(r,tokens){
  const text=r.text.toLowerCase();
  let score=0,at=-1,best=0;
  for(const t of tokens){
   const i=text.indexOf(t);
   if(i>=0){score+=Math.min(t.length,8);if(t.length>best){at=i;best=t.length}}
  }
  let start=Math.max(0,at-72);
  if(/[\uDC00-\uDFFF]/.test(r.text.charAt(start)))start--;
  let end=start+300;if(/[\uD800-\uDBFF]/.test(r.text.charAt(end-1)))end--;
  return {...r,score:score*(r.ref.kind==='assistant'?0.75:1),text:(start?'…':'')+r.text.slice(start,end)+(end<text.length?'…':'')};
 }
 function lookup(q){
  const tokens=terms(q),order=(a,b)=>b.score-a.score||b.date.localeCompare(a.date);
  const pins=saved().map(m=>rank(long(m),tokens)).sort(order).slice(0,6);
  if(!q.trim())return pins;
  const recent=/上次|之前|前天|昨天|最近|上回|以前|聊过|聊了|说过|刚才|记得/.test(q);
  const when=/昨天/.test(q)?addDays(dayKey(),-1):/前天/.test(q)?addDays(dayKey(),-2):q.match(/\d{4}-\d\d-\d\d/)?.[0];
  const hits=[],seen=new Set();
  const general=!tokens.length&&(recent||when);
  if(!tokens.length&&!general)return pins;
  for(const r of historyRows(chat.doc?.id,false)){
   if(when&&r.date!==when)continue;
   const hit=rank(r,tokens);
   if(!hit.score&&!general)continue;
   if(!hit.score&&/复盘|随手记/.test(q)&&!['review','capture'].includes(r.ref.kind))continue;
   if(!hit.score&&/聊|说过|对话/.test(q)&&!['user','assistant'].includes(r.ref.kind))continue;
   if(!hit.score&&/我说|我上次说/.test(q)&&r.ref.kind!=='user')continue;
   hits.push(hit);
  }
  const chosen=[];
  for(const hit of hits.sort(order)){
   if(seen.has(hit.text)||pins.some(p=>p.text.endsWith(' · '+hit.text)))continue;
   seen.add(hit.text);chosen.push(hit);
   if(chosen.length===5)break;
  }
  return pins.concat(chosen);
 }
 const button=(action,text,id='',style='linkbtn')=>'<button type="button" class="'+style+'" data-act="chatMemory" data-mem="'+action+'" data-key="'+esc(String(id))+'">'+esc(text)+'</button>';
 const refButton=(ref,title)=>button('source',title,JSON.stringify(ref));
 const title=r=>r.date+' · '+labels[r.ref.kind];
 const dlg=()=>$('#chat-dialog');
 let preview=null,timer,editing,candidates=[],writing=false;
 function reset(){preview=null;clearTimeout(timer)}
 function select(q){
  if(!enabled())return [];
  if(!preview||preview.id!==chat.doc.id||preview.q!==q){
   preview={id:chat.doc.id,q,items:lookup(q),skip:new Set(),privateTurn:preview?.id===chat.doc.id&&preview.privateTurn};
  }
  return preview.items.filter((r,i)=>!preview.skip.has(i)&&resolve(r.ref));
 }
 function refresh(){
  clearTimeout(timer);
  const el=$('[data-mem="open"]');if(!el)return;
  if(!enabled()){reset();el.textContent='开启跨对话记忆';return}
  if(!el.textContent.startsWith('记忆'))el.textContent='记忆 · 查看';
  timer=setTimeout(()=>{
   if(!el.isConnected||!enabled())return;
   const list=select(chat.input.trim());
   const label=list.length?'记忆 · 将带上 '+list.length+' 条':'记忆 · 本次 0 条';
   if(el.textContent!==label)el.textContent=label;
  },240);
 }
 function attach(payload,q){
  const rows=select(q);
  if(!rows.length)return;
  payload.memory=rows.map(({ref,date,text})=>({kind:ref.kind,date,text}));
  return rows.map(r=>r.ref);
 }
 function entry(){return button('open',enabled()?'记忆 · 查看':'开启跨对话记忆')}
 function sources(g){
  if(!g?.refs?.length)return '';
  return '<details class="mem-refs"><summary>本次参考来源 · '+g.refs.length+'</summary>'+g.refs.map((ref,i)=>{
   const r=resolve(ref);
   return r?refButton(ref,'〔'+(i+1)+'〕'+title(r)):'<small>〔'+(i+1)+'〕原文已更改或移除</small>';
  }).join('')+'</details>';
 }
 function panel(heading,body){
  const d=dlg();
  d.innerHTML='<div class="mem-panel"><header class="row"><h2>'+heading+'</h2><button class="icon-button" type="button" aria-label="关闭" data-act="chatDialogClose">×</button></header>'+body+'</div>';
  if(!d.open)d.showModal();
  d.scrollTop=0;
 }
 function open(){
  const on=enabled(),count=saved().length;
  let body='<p class="fine">当前对话会保留上下文。开启后，每次提问会自动向 Claude 发送最多 6 条长期记忆和 5 段相关的历史对话、复盘或随手记。关闭后，已有回答仍保留。</p>'+
   '<div class="mem-row">'+button(on?'off':'on',on?'关闭跨对话记忆':'同意并开启','',on?'linkbtn':'btn sm')+button('manage','长期记忆 · '+count+' ›')+'</div>';
  if(on){
   select(chat.input.trim());
   body+=autoPanel();
   if(automatic())body+='<label class="chat-toggle"><input type="checkbox" data-no-memory'+(preview.privateTurn?' checked':'')+'>这条消息不用于自动整理</label>';
   body+='<h3>下一条消息</h3><p class="fine">可取消勾选。修改问题后会按关键词和日期重新选择。</p>';
   if(!preview.items.length)body+='<p>'+(chat.input.trim()?'没有找到相关内容。':'先在聊天框里写下问题，就能在这里预览。')+'</p>';
   else body+=preview.items.map((r,i)=>!resolve(r.ref)?'':'<div class="mem-item"><label><input type="checkbox" data-recall="'+i+'"'+(preview.skip.has(i)?'':' checked')+'><span>'+esc(title(r))+'</span></label><p>'+esc(r.text)+'</p></div>').join('')+
    '<div class="mem-row mem-done">'+button('skip','本次全不带')+button('done','完成','','btn sm')+'</div>';
  }
  panel('跨对话记忆',body);
 }
 // Automatic extraction has a separate per-account, per-device grant.
 const autoKey='stream20-chat-auto-memory';
 function automatic(){try{return enabled()&&localStorage.getItem(autoKey)==='on'}catch{return false}}
 let epoch=0,queue=Promise.resolve(),controller,status='',selection=[],pastItem;
 const compact=text=>text.normalize('NFKC').toLowerCase().replace(/[\s，。,.!?！？、：:]+/g,'');
 function previous(item){
  if(!item?.id)return {};
  const {id,_t,history=[],...snapshot}=item;
  return {history:[snapshot,...history].slice(0,10)};
 }
 function report(s){
  status=s;
  const el=$('#memory-status');if(el)el.textContent=s;
 }
 function cancelAuto(){
  epoch++;controller?.abort();report('');
 }
 function permitted(){
  return AI_ON&&automatic()&&!identityLife.signal.aborted;
 }
 function ticket(){
  if(permitted()&&!preview?.privateTurn)return epoch;
 }
 function onChat(grant,doc,index,refs){
  try{
   if(grant!==epoch||!permitted())return;
   const r=message(S.meta['chat:'+doc.id],index);
   if(r)enqueue([r],refs?.filter(x=>x.kind==='saved')||[]);
  }catch{report('整理失败，聊天已保留。')}
 }
 function onReview(k){
  if(!permitted())return;
  try{const r=daily(k,-1);if(r?.text)enqueue([r])}catch{report('整理失败，复盘已保留。')}
 }
 function safeExcerpt(r){
  const text=r.text.slice(0,4000).trim();
  if(text.length<4||/不要记住|别记住|不要保存|不要记忆|别保存|密码|验证码|银行卡号|身份证号|密钥|api[ _-]?key|sk-[a-z0-9-]{12,}|\d{11,}/i.test(text))return;
  return {...r,text};
 }
 function enqueue(rows,allowed){
  rows=rows.map(safeExcerpt).filter(Boolean);
  if(!rows.length){report('本次内容过短或有隐私提示，已跳过。');return}
  const v=epoch,active=disk.active,edition=disk.epoch,owner=accountUser?.id;
  const current=()=>v===epoch&&permitted()&&active===disk.active&&edition===disk.epoch&&owner===accountUser?.id;
  const intact=()=>rows.every(r=>resolve(r.ref));
  // Serialize across turns, without taking the interactive chat request lock.
  queue=queue.then(async()=>{
   if(!current()||!intact())return;
   const existing=allowed?allowed.map(ref=>resolve(ref)&&S.meta['memory:'+ref.key]).filter(Boolean):saved().slice(0,12);
   const request={
    sources:rows.map(({ref,date,text})=>({kind:ref.kind,date,text})),
    existing:existing.map(m=>({category:m.category,text:m.text,date:m.sourceDate||ymd(new Date(m.updated)),editable:m.auto===true}))
   };
   const ctl=controller=new AbortController();
   report('AI 正在整理记忆…');
   const res=await aiFetch('/api/memory',{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json'},
    signal:AbortSignal.any([ctl.signal,AbortSignal.timeout(125000)]),body:JSON.stringify(request)});
   if(!res.ok)throw Error('memory');
   const {changes}=await res.json();
   if(!current())return;
   if(!intact()||existing.some(m=>S.meta['memory:'+m.id]!==m)){report('原文或记忆已变化，本次没有写入。');return}
   if(!Array.isArray(changes)||changes.length>3)throw Error('format');
   const writes=[],seen=new Set(saved().map(m=>compact(m.text))),used=new Set();
   for(const c of changes){
    if(!Number.isInteger(c.source)||!Number.isInteger(c.target)||c.target<0||typeof c.text!=='string'||!c.text.trim()||c.text.length>180||!categories.some(([name])=>name===c.category))throw Error('format');
    const r=rows[c.source-1],old=existing[c.target-1];
    if(!r||c.target&&(!old?.auto||used.has(c.target)||r.date<old.sourceDate))continue;
    const key=compact(c.text);
    if(!key||seen.has(key))continue;
    seen.add(key);used.add(c.target);
    const id=old?.id||newId();
    const item={id,text:c.text.trim(),category:c.category,source:r.ref,sourceDate:r.date,updated:new Date().toISOString(),auto:true,...previous(old)};
    writes.push(['meta','memory:'+id,item]);
   }
   if(!writes.length){report('这次没有需要新增或更新的记忆。');return}
   const deps=new Map();
   for(const r of rows){
    const [col,key]=r.ref.kind==='user'?['meta','chat:'+r.ref.key]:['days',r.ref.key];
    deps.set(col+key,[col,key,S[col][key]]);
   }
   await journalWrite(writes,[...deps.values()]);
   if(!current())return;
   report('本次已保存 '+writes.length+' 条记忆。');
   // Keep any exclusions already made while a reply was being processed.
   if(!preview?.q&&!preview?.privateTurn&&!dlg().open)reset();
   refresh();
   if(dlg().open&&dlg().querySelector('[data-mem=add]')&&!writing)manage();
   if(route==='chat'&&!dlg().open)toast('AI 已整理 '+writes.length+' 条长期记忆');
  }).catch(()=>{if(current())report('自动整理未完成，原记录已保留。可从历史记录重新选择。')});
 }
 function autoPanel(){
  if(!enabled())return '<p class="fine">请先开启跨对话记忆，再启用 AI 自动整理。</p>';
  return '<section class="mem-auto"><div class="mem-row"><b>AI 自动记忆</b>'+button(automatic()?'autoOff':'explain',automatic()?'关闭':'了解并开启')+'</div>'+
   (automatic()?'<p class="fine">新聊天和每日复盘保存后自动整理。手动编辑可锁定内容。</p>'+button('pick','从历史记录整理 ›'):'<p class="fine">自动提取、合并和更新，保留最近 10 个旧版本。</p>')+
   '<p id="memory-status" class="fine" role="status">'+esc(status)+'</p></section>';
 }
 function explain(){
  panel('开启 AI 自动记忆？','<p>每次聊天完成或保存每日复盘后，这台设备会额外调用一次 Claude，整理你刚写的内容，最多 4000 字。不会自动发送旧对话、附件或 AI 回答。</p>'+
   '<p>聊天时只对照本次带上的长期记忆。复盘或手动整理时，会对照最近 12 条长期记忆。新记忆会自动保存并用于后续聊天，可能有误，请定期核对。</p>'+
   '<p class="fine">可关闭自动整理，或在发送前选择本次不整理。已保存内容和最近 10 个旧版本随加密备份保留。</p><div class="mem-row">'+button('manage','返回')+button('autoOn','同意并开启','','btn sm')+'</div>');
 }
 function pick(){
  selection=[...historyRows(null,true)].map(safeExcerpt).filter(Boolean).sort((a,b)=>b.date.localeCompare(a.date));
  panel('选择历史记录','<p class="fine">只发送勾选的原文和最近 12 条长期记忆。每次最多 10 段、合计 12000 字。敏感提示和过短内容已跳过。</p>'+
   '<input id="memory-filter" type="search" placeholder="搜索日期或原话"><div id="memory-rows"></div>'+
   '<div class="mem-row mem-done">'+button('manage','返回')+button('collect','发送并整理','','btn sm')+'</div><p id="mem-error" role="status"></p>');
  showSelection('');
 }
 function showSelection(q){
  const html=[];
  for(const [i,r] of selection.entries()){
   if(!r.checked&&!((r.date+' '+r.text).toLowerCase().includes(q.trim().toLowerCase())))continue;
   if(!r.checked&&html.length>=25)continue;
   html.push('<label class="mem-item mem-choice"><input type="checkbox" data-select-memory="'+i+'"'+(r.checked?' checked':'')+'><span>'+esc(title(r))+'<br>'+esc(r.text)+'</span></label>');
  }
  $('#memory-rows').innerHTML=html.join('')||'<p>没有匹配的记录。</p>';
 }
 function collect(){
  if(!permitted())return manage();
  const chosen=selection.filter(r=>r.checked);
  if(!chosen.length||chosen.length>10||chosen.reduce((n,r)=>n+r.text.length,0)>12000){
   $('#mem-error').textContent='请选择 1 到 10 段，合计不超过 12000 字。';return;
  }
  selection=[];enqueue(chosen);manage();
 }
 function past(m){
  pastItem=m;
  panel('修改历史','<p class="fine">保留最近 10 个旧版本。恢复的内容由你确认，AI 不再自动覆盖。</p>'+m.history.map((h,i)=>
   '<div class="mem-item"><b>'+esc(ymd(new Date(h.updated)))+' · '+h.category+' · '+(h.auto?'AI 整理':'手动保存')+'</b><p>'+esc(h.text)+'</p><div class="mem-row">'+
    (h.source?refButton(h.source,'查看原文'):'')+button('restore','恢复此版',i)+'</div></div>').join('')+button('manage','返回'));
 }
 function manage(){
  candidates=proposals();
  const item=(m,i)=>'<div class="mem-item"><b>'+m.category+(m.id?(m.auto?' · AI 整理':' · 已锁定'):'')+'</b><p>'+esc(m.text)+'</p><div class="mem-row">'+
   (m.source?refButton(m.source,'查看原文'):'<small>手动添加</small>')+(m.history?.length?button('past','历史',m.id):'')+(m.id?button('edit','编辑',m.id):button('review','确认内容',i))+'</div></div>';
  const notes=saved();
  panel('长期记忆','<p class="fine">记忆和修改历史随加密备份保存。关闭功能或删除原对话后，记忆仍会保留，可单独删除。</p><div class="mem-row">'+button('open','‹ 返回')+button('add','＋ 添加记忆')+'</div>'+
   autoPanel()+'<h3>已保存 · '+notes.length+'</h3>'+notes.map(item).join('')+
   '<h3>原话候选 · '+candidates.length+'</h3><p class="fine">从你的原话中挑选，最多显示最近 12 条。未经确认的内容不会作为长期记忆使用。</p>'+candidates.map(item).join(''));
 }
 function editor(m,restore){
  editing={base:m,restore};
  m=restore||m;
  panel(restore?'恢复记忆':m.id?'编辑记忆':'确认记忆','<p class="fine">手动保存后，AI 不会自动改动这条记忆。</p><label>分类<select id="mem-category">'+categories.map(([s])=>'<option'+(s===m.category?' selected':'')+'>'+s+'</option>').join('')+'</select></label>'+
   '<label>记住这句话<textarea id="mem-text" maxlength="180" rows="4" placeholder="例如，我想每天读书半小时。">'+esc(m.text)+'</textarea></label>'+
   '<div class="mem-row">'+button('manage','取消')+(m.id?button('remove','删除'):'')+button('save','确认保存','','btn sm')+'</div><p id="mem-error" role="status"></p>');
 }
 async function write(remove){
  const m=editing?.base,original=editing?.restore||m;if(!m||writing)return;
  const text=$('#mem-text').value.trim(),category=$('#mem-category').value,err=$('#mem-error');
  if(!remove&&(!text||text.length>180)){err.textContent='请填写 1 到 180 个字。';return}
  if(remove&&!confirm('删除这条记忆及修改历史？原始记录和已有备份仍保留。'))return;
  const id=m.id||newId(),key='memory:'+id;
  if(m.id&&S.meta[key]!==m){err.textContent='记忆已变化，请返回重新查看。';return}
  const item={id,text,category,updated:new Date().toISOString(),...previous(m),...(original.source?{source:original.source}:{})};
  writing=true;
  try{
   await journalWrite([remove?['meta',key]:['meta',key,item]]);
   if(!preview?.q&&!preview?.privateTurn)reset();
   refresh();
   if(err.isConnected&&dlg().open)manage();
  }catch{err.textContent='没有保存成功，请保留内容后重试。'}
  finally{writing=false}
 }
 function handle(el){
  if(!AI_ON||!needReady()||identityLife.signal.aborted||route!=='chat'||writing)return;
  const action=el.dataset.mem,key=el.dataset.key;
  if(action==='explain')return explain();
  if(action==='autoOn'||action==='autoOff'){
   try{localStorage.setItem(autoKey,action==='autoOn'?'on':'off')}catch{toast('记忆设置未保存。');return}
   cancelAuto();manage();return;
  }
  if(action==='pick')return pick();
  if(action==='collect')return collect();
  if(action==='past')return past(S.meta['memory:'+key]);
  if(action==='restore')return editor(pastItem,pastItem.history[Number(key)]);
  if(action==='source'){
   const ref=JSON.parse(key),r=resolve(ref);
   if(!r){toast('原文已更改或移除。');return}
   if(['user','assistant'].includes(ref.kind)){
    dlg().close();location.hash='#chat?id='+encodeURIComponent(ref.key)+'&msg='+ref.index+'&recall=1';
   }else{
    const origin=ref.kind==='saved'&&S.meta['memory:'+ref.key]?.source;
    panel(title(r),'<p class="mem-body">'+esc(r.text)+'</p>'+(origin?refButton(origin,'查看原文'):''));
   }
   return;
  }
  if(action==='on'||action==='off'){
   if(action==='off')cancelAuto();
   try{if(action==='off')localStorage.setItem(autoKey,'off');localStorage.setItem(pref,action)}catch{toast('记忆设置未保存。');return}
   reset();refresh();open();return;
  }
  if(action==='manage')return manage();
  if(action==='edit')return editor(S.meta['memory:'+key]);
  if(action==='add')return editor({text:'',category:'其他'});
  if(action==='review')return editor(candidates[Number(key)]);
  if(action==='save'||action==='remove')return write(action==='remove');
  if(action==='skip'&&preview){preview.privateTurn=true;preview.items.forEach((_,i)=>preview.skip.add(i))}
  if(action==='done'||action==='skip'){dlg().close();refresh();return}
  open();
 }
 document.addEventListener('input',e=>{if(e.target.id==='memory-filter')showSelection(e.target.value)});
 document.addEventListener('change',e=>{
  if(e.target.dataset.selectMemory!==undefined){selection[Number(e.target.dataset.selectMemory)].checked=e.target.checked;return}
  if(preview&&e.target.dataset.noMemory!==undefined){preview.privateTurn=e.target.checked;return}
  if(!preview||e.target.dataset.recall===undefined)return;
  preview.skip[e.target.checked?'delete':'add'](Number(e.target.dataset.recall));
  refresh();
 });
 window.addEventListener('storage',e=>{
  if(e.key!==scopedKey(pref)&&e.key!==scopedKey(autoKey)&&e.key!==null)return;
  cancelAuto();
  if(!enabled())reset();refresh();if(dlg()?.open&&dlg().querySelector('.mem-auto'))open();
 });
 return {entry,refresh,attach,reset,sources,handle,ticket,onChat,onReview};
})();
