// 内嵌于 planner。这里只管理临时页面与输入，所有正式写入沿用 journalWrite。
const restart=(()=>{
  const draftKey='stream20-interrupt-draft',quickKey='stream20-quick-draft',flowKey='stream20-flow-draft';
  // 同一记录日的最后一份日程输入可在关页后找回。预览票据和确认权限绝不持久化。
  let flowOwner='',draftHint='';
  const revision=()=>{const r=S.meta.reflows?.records?.at(-1);return [r?.id,r?.undoneAt].join('/');};
  function rememberFlow(){
    try{
      if(state.flow){
        flowOwner||=newId();
        const raw=JSON.stringify({...state.flow,owner:flowOwner,revision:revision()});

        draftStore.setItem(flowKey,raw);
      }else{

        if(load(flowKey)?.owner===flowOwner)draftStore.removeItem(flowKey);
        flowOwner='';draftHint='';
      }
    }catch{toast('浏览器无法保存日程草稿，请在关闭前核对。');}
  }
  function readFlow(){
    draftHint='';
    try{
      const saved=load(flowKey);
      if(saved?.day===dayKey()&&saved.edits&&typeof saved.edits==='object'){
        flowOwner=saved.owner||newId();
        if(saved.revision===revision()){
          const tasks=new Map(reflow.info().tasks.map(t=>[t.id,t]));
          const edits=Object.entries(saved.edits).filter(([id,e])=>{
            const t=tasks.get(id);
            return t&&e.original===JSON.stringify([t.title,t.start,t.end]);
          });
          draftHint=edits.length<Object.keys(saved.edits).length?'有事项已变动，只恢复了仍匹配的输入。请重新核对。':'已找回上次的输入，请重新预览。';
          return {day:saved.day,until:saved.until,edits:Object.fromEntries(edits)};
        }
        draftHint='上次预览后日程已经更新。请按当前安排重新选择。';
      }
    }catch{draftHint='上次的日程草稿未能读取。原计划未受影响。';}
    return {day:dayKey(),until:'',edits:{}};
  }
  const load=k=>{try{return JSON.parse(draftStore.getItem(k)||'null');}catch{return null;}};
  function cache(key,data){
    try{data?draftStore.setItem(key,JSON.stringify(data)):draftStore.removeItem(key);}
    catch{toast('浏览器不能保存草稿，请先保存再关闭。');}
  }
  const turn=icon('M3 11a9 9 0 1 1 3.1 7.6M3 4v7h7');
  const go=icon('M4 12h16m-6-6 6 6-6 6');
  const back=icon('m15 5-7 7 7 7');
  const onFile=load(draftKey);
  const state={panel:onFile?.taskId?'pause':'',pause:onFile,minutes:null,quick:load(quickKey)||{},current:null,place:null,
    custom:false,summary:false,flow:null,preview:null,editStep:false,autofocus:false};
  document.addEventListener('stream20:loaded',()=>{
    state.pause=load(draftKey);state.panel=state.pause?.taskId?'pause':'';state.quick=load(quickKey)||{};
  });
  const activeTask=()=>byId(book().tasks,state.pause?.taskId);
  const inToday=()=>route==='home'&&document.body.dataset.space!=='nature';
  const button=(action,label,cls='',attrs='')=>btn(action,label,cls,attrs);
  const primary=(a,l,attrs='')=>button(a,l,'leaf-primary',attrs);
  const entry=()=>button('restart',turn+'重新开始','restart-link');
  const recorded=t=>{
    const duration=planTimeText(planTimeStats(t));
    return duration?'此前已投入 '+duration:'';
  };
  const taskText=t=>actionState.resolve(t).step;
  const mark=t=>'<p class="return-words">'+esc(taskText(t))+'</p>';
  const inPlan=t=>{
    const content='<span>'+(actionState.resolve(t).source==='chosen'?'这次先做':'上次停在这里')+'</span>'+esc(taskText(t));
    return t.day>dayKey()?'<div class="find-resume">'+content+'</div>':button('findResume',content+chev,'find-resume');
  };
  function lastNote(t){
    const r=interruptLatest(t.id);
    if(!r||!r.note||interruptPending(t.id))return '';
    return '<details class="previous-words"><summary>查看上次的说明'+down+'</summary><p>'+esc(r.note)+'</p>'+button('editResume','修改说明')+'</details>';
  }
  function resumePage(t,r,heading,picker,s){
    const slot=planTimeRead(t),actual=recorded(t),chosen=actionState.resolve(t).source==='chosen';
    const detail=(text,value)=>value?'<div><b>'+text+'</b><span>'+esc(value)+'</span></div>':'';
    return entry()+'<section class="leaf action-page rejoin-page" data-active="'+esc(t.id)+'">'+heading+
      '<div class="leaf-scroll">'+missingNotice(s)+'<div class="leaf-caption"><span>'+(chosen?'这次先做':r.note?'上次停在这里':'上次的行动')+'</span>'+picker+'</div>'+
      '<h1 class="return-title">'+esc(t.title)+'</h1>'+mark(t,r)+
      '<div class="return-facts">'+(actual?'<a href="#tl?date='+ymd(new Date(r.at))+'">'+actual+chev+'</a>':'')+'</div>'+
      '<details class="original-task"><summary>原计划与完成标准'+down+'</summary>'+
      (chosen?detail('上次说明',r.note):'')+detail('目标',t.title)+detail('第一步',t.first)+detail('完成标准',t.criteria)+detail('最小行动',t.mini)+
      detail('时机',t.when)+detail('计划时段',slot&&md(slot.date)+'　'+slot.start+' – '+slot.end)+
      button('finishTask','已经完成')+'</details>'+

      '</div><div class="leaf-foot">'+button('editResume',r.note?'修改说明':'补一句话')+primary('resumeTask','接着做'+go)+'</div></section>';
  }
  function error(text){
    const node=$('#restart-error');
    if(!node)return toast(text);
    node.textContent=text;
    if(state.panel==='compare'||state.panel==='history')node.setAttribute('tabindex','-1');
  }
  function show(panel,focus=false){
    state.panel=panel;state.autofocus=focus;
    render(true);
    if(panel&&panel!=='flow')$('.leaf-scroll')?.scrollTo({top:0,behavior:'instant'});
    if(focus)focusEditor();
  }
  function focusEditor(){
    const el=$('#pause-note')||$('#quick-step')||$('#quick-title')||$('#own-minutes');
    if(!el||!inToday())return;
    el.focus({preventScroll:true});
    if(el.type!=='number')el.setSelectionRange?.(el.value.length,el.value.length);
    state.autofocus=false;
  }
  function wrap(heading,content,foot='',right='',exit='restartBack'){
    const left=button(exit,back+(exit==='pauseCancel'?'取消':exit==='restartBack'?'今天':'返回'),'restart-back');
    return '<section class="leaf action-page restart-page" id="restart-page" data-panel="'+state.panel+'">'+
      '<div class="leaf-head">'+left+'<h1>'+heading+'</h1>'+(right||'<i></i>')+'</div>'+
      '<div class="leaf-scroll">'+content+'</div><p id="restart-error" role="alert"></p>'+
      (foot?'<div class="leaf-foot">'+foot+'</div>':'')+'</section>';
  }
  function pausePage(){
    const p=state.pause,t=activeTask();
    const recovered=vault.pendingPause()?.id===p.id;
    const stale=!t||!open(t)||(!recovered&&!p.edit&&p.timerStart&&p.timerStart!==S.meta.timer?.startISO);
    const paused=!!p.timerStart&&!p.edit;
    const input='<label class="pause-question" for="pause-note">回来先接着做什么？</label>'+
      '<textarea id="pause-note" maxlength="1200" rows="4" spellcheck="false" placeholder="可以只写几个字">'+esc(p.note||'')+'</textarea>';
    const hint=recovered?'已找回中断草稿。请到「我的记录」核对 '+hm(p.at)+' 的中断时刻，再保存说明。':
      stale?'这件事或计时已变动。文字已保留，可复制后返回今天。':
      p.edit?'上次停在 '+md(ymd(new Date(p.at)))+' '+hm(p.at):
      paused?'按 '+hm(p.at)+' 停表，填写的时间不计入任务。':'保留这句话，不增加计时记录。';
    const empty=!p.note?.trim();
    return wrap(p.edit?'修改说明':'被打断了',
      '<p class="pause-task">'+esc(t?.title||p.display||'原任务')+'</p>'+input+help(hint),
      recovered?primary('pauseSave','核对中断时间'):
      stale?button('pauseCancel','返回今天')+primary('copyPause','选中文字'):
      '<span class="pause-moment">'+(paused?hm(p.at)+'　停在这里':'')+'</span>'+
      primary('pauseEmpty','先停下',!empty||p.edit?'hidden':'')+primary('pauseSave',p.edit?'保存修改':paused?'保存并停下':'保存说明',empty&&!p.edit?'hidden':''),
      '','pauseCancel');
  }
  function clearPause(){
    if(state.pause&&vault.pendingPause()?.id===state.pause.id){
      state.autofocus=false;show('');return;
    }
    if(load(draftKey)?.id===state.pause?.id)cache(draftKey,null);
    state.pause=null;state.autofocus=false;desk.stopped='';desk.mini='';
    show('');
  }
  function begin(t,editing){
    const recovered=vault.pendingPause();
    if(recovered){
      state.pause={...recovered};show('pause',true);return;
    }
    if(!t||!open(t))throw Error('请选择一件未完成的事。');
    state.pause={...interruptBegin(t,editing),display:t.title};
    cache(draftKey,state.pause);show('pause',true);
  }
  async function leaveNote(){
    const p=state.pause;
    if(!p)return;
    const val=$('#pause-note')?.value??p.note;
    p.note=val;cache(draftKey,p);
    if(vault.pendingPause()?.id===p.id){location.hash='records';return;}
    allowed();
    await interruptSave({...p,note:val.trim()},clearPause);
  }
  // 选择时间不会调整日程。只有用户明确说已到达，才把目的地作为身处地点。
  const here=s=>state.place??(s.trip?.phase==='arrived'?s.scene:s.trip?'':book().here||'');
  function candidates(s,info=reflow.info()){
    const fixedLater=new Set(info.fixed.filter(x=>!x.active&&x.taskId).map(x=>x.taskId));
    const b=book(),d=dayKey(),place=here(s);
    const score=x=>{
      const rec=interruptPending(x.id);
      return (rec?.note?32:rec?12:0)+(x.id===b.primary[d]?16:0)+(x.placeId&&x.placeId===place?4:0)+(state.minutes<=15&&x.mini?2:0);
    };
    return list(d,b).filter(t=>open(t)&&!t.pending&&!t.uncertain&&!fixedLater.has(t.id)&&(!t.placeId||t.placeId===place||t.places?.includes(place)))
      .sort((a,b)=>score(b)-score(a)||String(interruptPending(b.id)?.at||'').localeCompare(interruptPending(a.id)?.at||''));
  }
  function placeControl(s){
    const selected=here(s);
    return '<label class="leaf-picker restart-place">'+esc(model().place(s,selected)?.name||'选地点')+down+
      '<select id="restart-place" aria-label="我现在的位置">'+option('','不限地点',selected)+
      model().enabled(s.places).map(x=>option(x.id,x.name,selected)).join('')+'</select></label>';
  }
  const minuteText=n=>n>=60?Math.floor(n/60)+' 小时'+(n%60?' '+n%60+' 分钟':''):n+' 分钟';
  const inputTitle=()=>'<label for="quick-title" class="start-question">接下来想做什么？</label>'+
    '<textarea id="quick-title" rows="2" maxlength="240" enterkeyhint="done" placeholder="写下一件事">'+esc(state.quick.title||'')+'</textarea>';
  const startLinks=()=>button('replan','调整接下来的安排'+chev,'schedule-link')+button('rest','去看溪流');
  function choosePage(s){
    const info=reflow.info(),g=info.gap,next=info.next;
    const has=candidates(s,info).length>0;
    const h='<div class="room"><div class="room-now"><span>现在</span><time>'+esc(info.now)+'</time></div>'+
      (next?'<div class="next-fixed"><span>'+(g===0?'正在进行':'下一项固定安排')+'</span><b>'+esc(next.start)+'　'+esc(next.title)+'</b></div>':'')+'</div>';
    const prompt=next&&g!=null&&g>0?'<p class="open-gap">在这之前，还有 <b>'+minuteText(g)+'</b></p>':
      help(g===0?'目前有固定安排，请按实际情况选择。':'还没有明确的下一项固定安排。');
    const minute=n=>'<button type="button" data-minutes="'+n+'" '+(g>0&&n>g?'disabled':'')+'>'+n+' <small>分钟</small></button>';
    const options='<div class="choices">'+[5,10,15,30,60].map(minute).join('')+button('custom','自定义','','aria-expanded="'+state.custom+'"')+'</div>';
    const custom=state.custom?'<div class="own-minutes"><label><input id="own-minutes" type="number" inputmode="numeric" step="1" min="1" max="1440" placeholder="实际可用分钟" aria-label="实际可用分钟" value="'+esc(state.own||'')+'"></label>'+button('useOwn','选好了'+chev)+'</div>':'';
    let body=h+(has?prompt+'<h2>现在可以拿出多长时间？</h2>'+options+custom:
      (next?prompt:'')+(list(dayKey()).some(t=>open(t)&&t.placeId&&here(s)&&t.placeId!==here(s))?help('这里暂时没有匹配的行动，可以切换地点。'):'')+inputTitle());
    if(has)body+='<div class="fresh-links">'+button('writeQuick','直接写一件事'+chev)+(S.meta.reflows?.records?.length?button('history','调整记录'):'')+'</div>';
    else body+='<div class="fresh-links">'+button('replan','调整安排'+chev)+(S.meta.reflows?.records?.length?button('history','调整记录'):'')+'</div>';
    return wrap('重新开始',body,has?startLinks():button('rest','去看溪流')+primary('quickStart','开始行动'+go),placeControl(s));
  }
  function pickTime(n){
    if(!Number.isInteger(n)||n<1||n>1440)throw Error('请填入实际可用的分钟数。');
    const info=reflow.info();
    if(info.gap>0&&n>info.gap)throw Error('离下一项固定安排只有 '+info.gap+' 分钟，请缩短这一次。');
    state.minutes=n;state.day=info.day;state.fixedAtPick=info.next?.id;state.gapAtPick=info.gap;
    state.editStep=false;state.current=candidates(model().current(),info)[0]?.id;
    show(state.current?'offer':'write',!state.current);
  }
  // 编辑文本只随编辑器恢复。保留时核对 taskId、说明版本与任务生命周期。
  function saveQuick(t,value){
    const current=load(quickKey)||{};
    if(t){
      const drafts=current.drafts??={};
      if(value==null)delete drafts[t.id];
      else drafts[t.id]={version:state.editBasis,text:value};
    }else if(value==null)delete current.title;else current.title=value;
    delete current.steps;
    cache(quickKey,current);state.quick=current;
  }
  const suggested=t=>actionState.resolve(t,{minutes:state.minutes});
  function offerPage(s){
    const tasks=candidates(s),t=byId(tasks,state.current);
    if(!t||state.panel==='write')return wrap('重新开始',inputTitle(),button('rest','去看溪流')+primary('quickStart','开始行动'+go),'','chooseAgain');
    const {step,source}=suggested(t),note=interruptPending(t.id),timing=source==='running';
    const editing=state.editStep&&!timing,draft=state.quick.drafts?.[t.id];
    const text=editing&&draft?.version===actionState.draftBasis(t)?draft.text:step;
    const caption=editing?'写下眼前这一步':({mini:'可以先做这一小步',chosen:'这次先做',previous:'上次的行动',resume:'上次停在这里',scheduled:'这次的安排',running:'正在做'})[source]||'现在可以从这里开始';
    const body='<div class="offer-time">这次拿出 <b>'+state.minutes+' 分钟</b>'+button('chooseAgain','修改')+'</div>'+
      '<p class="leaf-kicker">'+caption+'</p>'+
      (editing?'<textarea id="quick-step" maxlength="480" aria-label="这次先做" rows="3">'+esc(text)+'</textarea>':
        '<h2 class="offer-step">'+esc(text)+'</h2>')+
      (text!==t.title?help('所属计划　'+esc(t.title)):'')+
      (t.placeId?help('地点　'+esc(model().place(s,t.placeId)?.name||t.placeName)):'')+
      (!editing?'<div class="fresh-links">'+(timing?'':button('shrink','再缩小一点'+chev))+button('rest','去看溪流')+'</div>':'');
    const foot=editing?button('keepOriginal','返回原行动')+primary('shrink','保留这一步'):
      button('another','换一件')+primary('quickStart',(timing?'回到计时':note?'接着做':'开始行动')+go);
    return wrap('重新开始',body,foot,placeControl(s),'chooseAgain');
  }
  async function startHere(){
    allowed();
    const s=model().current(),b=clone(book()),d=dayKey();
    const creating=!!$('#quick-title');
    const title=$('#quick-title')?.value.trim();
    let t=byId(b.tasks,state.current);
    if(creating){
      if(!title)throw Error('写下一件现在想做的事。');
      t={id:newId(),day:d,title,placeId:'',first:'',mini:'',criteria:'',when:'',items:[],createdAt:Date.now(),done:false,cancelled:false};
      b.tasks.push(t);repair(b,d);
    }else{
      if(!t||!byId(candidates(s),t.id))throw Error('今天的安排有变化，请返回重新选择。');
      const info=reflow.info();
      if(info.day!==state.day||info.next?.id!==state.fixedAtPick||info.gap===0&&state.gapAtPick!==0)
        throw Error('已进入新的时段，请返回重新选择时间。');
      if(info.next&&info.gap>0&&info.gap<state.minutes)throw Error('现在离下一项安排还有 '+info.gap+' 分钟，请重新选时间。');
    }
    if(state.editStep&&!creating)throw Error('请先保留或返回原行动。');
    const label=creating?title:suggested(t).step;
    b.home={key:homeKey(s),selected:t.id,show:true,viaRestart:true,step:label};
    const rows=[['meta','planning',b]];
    const done=()=>{
      saveQuick(creating?null:t,null);state.current=null;
      desk.mini='';desk.stopped='';show('');
    };
    if(planTimeStats(t).running){await journalWrite(rows);done();}
    else await planTimeStart(t,false,{rows,afterCommit:done,label,step:label});
  }
  function fixedRows(info){
    return info.fixed.length?'<h3>保持不变</h3><div class="fixed-times">'+info.fixed.map(f=>
      '<div><time>'+esc(f.start+'–'+f.end)+'</time><span>'+esc(f.title)+'</span><small>'+esc(f.why||'固定')+'</small></div>').join('')+'</div>':'';
  }
  function amountLine(info){
    if(info.errors?.length)return esc(info.errors[0]);
    if(info.available==null)return '由你决定最晚安排到几点。睡眠、用餐和路程请另留时间。';
    return '这段时间里，日程空白合计 '+minuteText(info.available)+'。只安排你选的事。';
  }
  function flowPage(){
    const flow=state.flow,info=reflow.info(flow.until);
    const inputs=info.tasks.map(x=>{
      const e=flow.edits[x.id]||{},mode=e.mode||'keep';
      const span=x.start?x.start+'–'+x.end+' · '+x.minutes+' 分钟':'未排时间';
      return '<article data-flow="'+esc(x.id)+'" data-original="'+esc(JSON.stringify([x.title,x.start,x.end]))+'"><div class="flow-line">'+
        '<div><strong>'+esc(x.title)+'</strong><p>'+(x.primary?'重点　':'')+esc(span)+'</p></div>'+
        '<select name="mode" aria-label="'+esc(x.title)+' 的安排">'+
          option('keep','保留原样',mode)+option('fit','调整时间',mode)+
          (x.taskId?option('hold','暂时搁置',mode):'')+option('tomorrow','移到明天',mode)+'</select></div>'+
        '<div class="flow-fields" '+(mode==='fit'?'':'hidden')+'>'+
        '<div class="leaf-pair"><label>本次分钟数<input inputmode="numeric" type="number" min="1" max="1440" name="minutes" placeholder="手动填写" value="'+esc(e.minutes??(x.minutes||''))+'"></label>'+
        '<label>从几点开始<input type="time" name="start" value="'+esc(e.start)+'"></label></div>'+
        '<label>这次先做什么<input type="text" name="label" maxlength="160" placeholder="可选，保留原任务" value="'+esc(e.label)+'"></label></div></article>';
    }).join('');
    const body=(draftHint?help(draftHint):'')+'<div class="flow-until"><label for="flow-until">今天最晚安排到</label><input id="flow-until" type="time" value="'+esc(flow.until)+'" aria-label="今天最晚安排到"></div>'+
      '<p id="free-total" class="leaf-note">'+amountLine(info)+'</p>'+
      (inputs?'<h3>可以调整</h3>'+inputs:help('没有可调整的事项。可在计划或时序里标明哪些时间可以调整。'))+
      fixedRows(info)+'<p class="leaf-note">原安排不会自动更改。填了截止时间，才会在这之前找连续空档。</p>';
    return wrap('接下来的安排','<form id="flow-form">'+body+'</form>',button('restartBack','放弃调整')+primary('previewFlow','预览调整'+go,inputs?'':'disabled'),button('history','记录'),'chooseAgain');
  }
  function readEdit(root){
    const read=n=>root.querySelector('[name='+n+']').value;
    const mode=read('mode');
    const row={mode,original:root.dataset.original,minutes:read('minutes'),start:read('start'),label:read('label')};
    state.flow.edits[root.dataset.flow]=row;
    root.querySelector('.flow-fields').hidden=mode!=='fit';
  }
  function comparison(data,history=false){
    const content=data.rows.filter(r=>!history||r.changed);
    const group=r=>r.outcome||(r.reason?'failed':r.mode==='hold'?'held':r.mode==='tomorrow'?'tomorrow':r.changed?'adjusted':r.oldMinutes?'kept':'unscheduled');
    const row=r=>{
      const before=r.before||'未排时间',after=r.after||'暂未安排';
      const conflict=r.reason==='时间冲突，请返回修改。';
      const explanation=conflict?(r.mode==='tomorrow'?'拟移至明天　':'原安排　')+before:r.reason;
      const detail=group(r)==='failed'?help(esc(explanation).replace(/\d{2}:\d{2}–\d{2}:\d{2}/g,'<span class="time-pair">$&</span>')):
        '<div class="delta-time"><span>'+esc(before)+'</span>'+(r.changed?go+'<b>'+esc(after)+'</b>'+(r.oldMinutes&&r.minutes&&r.oldMinutes!==r.minutes?'<small>'+r.oldMinutes+' → '+r.minutes+' 分</small>':''):'')+'</div>';
      return '<article class="delta-row"><strong>'+esc(r.title)+'</strong>'+
        (r.changed&&r.label&&r.label!==r.title?'<div class="new-label">'+esc(r.label)+'</div>':'')+detail+'</article>';
    };
    return Object.entries({failed:'未能按要求调整',adjusted:history?'已调整':'本次调整',held:'暂时搁置',tomorrow:'移到明天',kept:'保持原安排',unscheduled:'原本未排时间'}).map(([k,title])=>{
      const rows=content.filter(r=>group(r)===k);
      return rows.length?'<h3>'+title+'</h3>'+rows.map(row).join(''):'';
    }).join('');
  }
  function previewPage(){
    const data=state.preview;
    const messages=data.errors?.length?data.errors:!data.changed&&!data.rows.some(r=>r.outcome==='failed'||r.reason)?['没有需要变更的时段。']:[];
    const notice=[state.recheck,...messages,...data.risks||[]].filter(Boolean);
    const body=(notice.length?'<div class="review-alert" role="alert">'+[...new Set(notice)].map(e=>help(esc(e))).join('')+'</div>':'')+
      comparison(data)+fixedRows(data);
    return wrap('调整前后',body,button('replan','返回修改')+primary('applyFlow',state.recheck?'确认新安排':'确认应用',data.errors?.length||!data.changed?'disabled':''),button('restartBack','放弃'),'replan');
  }
  function historyPage(applied){
    const logs=reflow.history();
    const html=logs.map((record,i)=>{
      const changed=record.rows.filter(r=>r.changed);
      const undo=record.canUndo?button('undoFlow',turn+'撤销本次调整','undo-link','data-key="'+esc(record.id)+'"'):record.undoneAt?help('已撤销'):'';
      return '<details class="flow-log" '+(i?'':'open')+'><summary>'+
        md(record.day)+'　'+hm(record.at)+'　'+changed.length+' 项'+down+'</summary>'+
        comparison(record,true)+undo+'</details>';
    }).join('');
    return wrap(applied?'已调整':'调整记录',html||help('还没有确认过日程调整。'),
      button('replan','再调整')+primary('restartBack','回到今天'),'',applied?'restartBack':'chooseAgain');
  }
  function page(b,s,preview=false){
    if(!state.panel)return '';
    if(state.panel==='pause'){
      const draft=state.pause,r=interruptLatest(draft.taskId);
      if(!desk.busy&&r&&(r.id===draft.id||r.editId===draft.id)){
        if(preview)return '';
        if(load(draftKey)?.id===draft.id)cache(draftKey,null);
        state.pause=null;state.panel='';return '';
      }
      return pausePage();
    }
    if(state.panel==='choose')return choosePage(s);
    if(state.panel==='offer'||state.panel==='write')return offerPage(s);
    if(state.panel==='flow')return flowPage();
    if(state.panel==='compare')return previewPage();
    return historyPage(state.panel==='applied');
  }
  async function findTask(t){
    if(!t||!open(t)||t.day>dayKey())return;
    const b=clone(book()),s=model().current();
    if(t.day===dayKey())b.choice={day:t.day,id:t.id,place:here(s)};
    b.home={key:homeKey(s),selected:t.id,show:true,viaRestart:true,fromPast:t.day<dayKey()};
    await commit(b,[],false);
    desk.mini='';desk.stopped='';
    if(!state.pause)state.panel='';
    location.hash='home';
  }
  const actions={
    interrupt:t=>begin(t,false),
    editResume:t=>begin(t,true),
    pauseCancel:clearPause,
    pauseSave:leaveNote,
    pauseEmpty:leaveNote,
    copyPause:()=>{$('#pause-note').select();},
    resumeTask:async t=>{
      if(!t||!interruptPending(t.id))throw Error('这件事已经更新，请重新打开。');
      desk.stopped='';desk.mini='';
      await planTimeStart(t,false,{afterCommit:()=>{render(true);$('.leaf-scroll')?.scrollTo(0,0);}});
    },
    findResume:findTask,
    restart:()=>{
      state.minutes=null;state.place=null;state.custom=false;state.current=null;state.own='';
      state.flow=null;state.preview=null;show('choose');
    },
    restartBack:()=>{if(state.flow){state.flow=null;rememberFlow();}state.preview=null;show('');},
    rest:()=>$('#breathe').click(),
    chooseAgain:()=>{state.custom=false;state.editStep=false;show('choose');},
    custom:()=>{state.custom=!state.custom;show('choose',state.custom);},
    useOwn:()=>pickTime(Number($('#own-minutes')?.value)),
    writeQuick:()=>show('write',true),
    another:()=>{
      const tasks=candidates(model().current()),i=tasks.findIndex(t=>t.id===state.current);
      state.editStep=false;
      if(tasks.length<2){show('write',true);return;}
      state.current=tasks[(i+1)%tasks.length].id;show('offer');
    },
    keepOriginal:()=>{state.editStep=false;show('offer');},
    shrink:async()=>{
      const t=byId(book().tasks,state.current);
      if(!open(t))throw Error('任务已经改变，请重新选择。');
      if(state.editStep){
        allowed();await actionState.accept(t,$('#quick-step').value,state.editBasis);
        saveQuick(t,null);state.editStep=false;
      }else{
        state.editBasis=actionState.draftBasis(t);state.editStep=true;
      }
      show('offer',state.editStep);
    },
    quickStart:startHere,
    replan:()=>{if(!state.flow||state.flow.day!==dayKey())state.flow=readFlow();show('flow');},
    history:()=>show('history'),
    previewFlow:()=>{
      if(state.flow.day!==dayKey())throw Error('已切换到新的记录日，请返回重新查看。');
      document.querySelectorAll('[data-flow]').forEach(readEdit);
      draftHint='';state.recheck='';state.preview=reflow.preview(state.flow);show('compare');
      $('.leaf-scroll')?.scrollTo(0,0);
    },
    applyFlow:async()=>{
      try{await reflow.apply(state.preview);}catch(err){
        if(!err.preview)throw err;
        state.preview=err.preview;state.flow=err.options||state.flow;
        state.recheck=err.message;rememberFlow();show('compare');return;
      }
      state.preview=null;state.flow=null;rememberFlow();show('applied');
    },
    undoFlow:async(t,el)=>{await reflow.undo(el.dataset.key);state.flow=null;rememberFlow();state.preview=null;show('history');}
  };
  function handle(a,el,id,t){return actions[a](t,el);}
  function input(e){
    const el=e.target;
    if(!el.isConnected)return;
    if(el.id==='pause-note'&&state.pause){
      state.pause.note=el.value;cache(draftKey,state.pause);
      if(!state.pause.edit&&$('[data-do=pauseEmpty]')){
        $('[data-do=pauseEmpty]').hidden=!!el.value.trim();
        $('[data-do=pauseSave]').hidden=!el.value.trim();
      }
    }else if(el.id==='quick-title'||el.id==='quick-step'){
      if(el.id==='quick-title')saveQuick(null,el.value);
      else if(state.editStep)saveQuick(byId(book().tasks,state.current),el.value);
    }else if(el.id==='own-minutes')state.own=el.value;
    else if(el.id==='flow-until'){
      state.flow.until=el.value;rememberFlow();
      $('#free-total').textContent=amountLine(reflow.info(state.flow.until));
    }else if(el.closest('[data-flow]')&&state.flow){readEdit(el.closest('[data-flow]'));rememberFlow();}
  }
  document.addEventListener('input',input);
  document.addEventListener('change',e=>{
    if(e.target.id==='restart-place'){
      state.place=e.target.value;state.editStep=false;
      if(state.panel==='offer')state.current=candidates(model().current())[0]?.id;
      show(state.panel);
    }else input(e);
  });
  document.addEventListener('click',e=>{
    const btn=e.target.closest('#restart-page [data-minutes]');
    if(btn)guard(()=>pickTime(Number(btn.dataset.minutes)));
  });
  document.addEventListener('submit',e=>{
    if(e.target.id==='flow-form'){e.preventDefault();guard(actions.previewFlow);}
  });
  document.addEventListener('keydown',e=>{
    if(e.isComposing||!$('#restart-page')||!inToday()||journalDialog().open)return;
    if(e.key==='Enter'&&e.target.id==='own-minutes'){e.preventDefault();guard(actions.useOwn);}
    if(e.key==='Enter'&&(e.metaKey||e.ctrlKey)&&e.target.id==='pause-note'){e.preventDefault();guard(leaveNote);}
    if(e.key==='Escape'&&!e.defaultPrevented){
      if(state.panel==='pause')clearPause();else actions.restartBack();
    }
  });
  let lastTime=hm(new Date());
  function syncTime(){
    if(!ready||document.hidden||desk.busy||!state.panel||!inToday())return;
    const now=hm(new Date());
    if(lastTime===now)return;
    lastTime=now;
    if(state.panel==='choose'&&!document.activeElement?.matches('input,textarea,select'))render(true);
    if(state.panel==='flow'&&$('#free-total'))$('#free-total').textContent=amountLine(reflow.info(state.flow.until));
    // 确认时重新求解；越过分钟本身不会使预览失效。
  }
  document.addEventListener('visibilitychange',syncTime);
  window.addEventListener('pageshow',syncTime);
  window.addEventListener('river-time',syncTime);
  document.addEventListener('stream20:render',()=>{
    if(state.autofocus&&$('#restart-page'))focusEditor();
  });
  return {page,entry,resumePage,inPlan,lastNote,knows:a=>Object.hasOwn(actions,a),handle,error};
})();
