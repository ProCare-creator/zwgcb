// 生活中的今天按 04:00 分日。正在写的那页绑定到打开时的日期。
const planner=(()=>{
  const draftKey='stream20-plan-drafts', desk={day:dayKey(),part:'daily',edit:null,busy:false,mini:'',stopped:'',lastDay:dayKey()};
  const pending=(()=>{try{return JSON.parse(draftStore.getItem(draftKey))||{};}catch{return {};}})();
  document.addEventListener('stream20:loaded',()=>Object.assign(pending,disk.inputs[draftKey]||{}));
  const persist=()=>{try{draftStore.setItem(draftKey,JSON.stringify(pending));}catch{toast('草稿仅在本页保留，请及时保存。');}};
  const byId=(list,id)=>list.find(x=>x.id===id);
  const book=()=>({version:1,tasks:[],primary:{},directions:[],focuses:[],moves:[],...S.meta.planning});
  const model=()=>checklist.model;
  const list=(d,b=book())=>b.tasks.filter(t=>t.day===d);
  const open=planTimeOpen;
  const firstOf=(d,b)=>byId(list(d,b).filter(open),b.primary[d])||list(d,b).find(open);
  const dateName=d=>d===dayKey()?'今天':d===addDays(dayKey(),1)?'明天':d===addDays(dayKey(),-1)?'昨天':md(d);
  const locationOf=(s,t)=>t.placeId?model().place(s,t.placeId):null;
  const detached=(s,t)=>t.placeId&&!model().enabled(s.places).some(p=>p.id===t.placeId);
  const oldPlace=(s,t)=>(locationOf(s,t)?.name||t.placeName||'原地点')+(locationOf(s,t)?'已停用':'已删除');
  const whenLabel=(t,s)=>[t.when,locationOf(s,t)?.name||t.placeName].filter(Boolean).map(esc).join(' · ');
  const icon=p=>'<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="'+p+'"/></svg>';
  const plus=icon('M4 12h16M12 4v16'),chev=icon('m9 6 6 6-6 6'),down=icon('m6 9 6 6 6-6'),ok=icon('m4 12 5 5 11-11');
  const btn=(a,label,cls='',data='')=>'<button type="button" data-do="'+a+'" class="'+cls+'" '+data+'>'+label+'</button>';
  const submit=label=>'<button type="submit" class="leaf-primary">'+label+'</button>';
  const option=(id,text,selected)=>'<option value="'+esc(id)+'"'+(id===selected?' selected':'')+'>'+esc(text)+'</option>';
  const diary=(d,content)=>'<section class="leaf" data-day="'+esc(d)+'">'+content+'</section>';
  const head=(title,sub)=>'<div class="leaf-head"><h1>'+title+'</h1>'+sub+'</div>';
  const line=(name,title,hint,value='',max=200)=>'<label>'+title+'<input name="'+name+'" maxlength="'+max+'" autocomplete="off" placeholder="'+esc(hint)+'" value="'+esc(value)+'"></label>';
  const help=t=>'<p class="leaf-note">'+t+'</p>';
  const field=(name,title,hint,value)=>'<label>'+title+'<textarea maxlength="480" rows="2" name="'+name+'" placeholder="'+esc(hint)+'">'+esc(value)+'</textarea></label>';
  function allowed(){
    if(journalChangedElsewhere||journalUnreadable)throw Error('记录已变动或无法读取。请先刷新，草稿会保留。');
  }
  async function commit(b,rows=[],reconcile=true,check=[],consume=[]){
    allowed();
    const all=[['meta','planning',b],...rows];
    if(reconcile)all.push(['meta',checklistKey,model().syncPlans(model().current(),b.tasks)]);
    await journalWrite(all,check,consume);
  }
  function homeKey(s){return [dayKey(),s.trip?.id||'room',s.scene,s.trip?.stop||0].join('/');}
  const modeKey=()=>desk.part==='week'?'week:'+desk.day:desk.day;
  const draft=()=>pending[modeKey()];
  const currentEdit=()=>desk.edit||draft()?.id||'';
  function changeDayTo(day){
    desk.day=day;desk.part='daily';desk.edit=null;
    render(true);
  }
  function keepDraft(f){
    const fields=Object.fromEntries(new FormData(f));
    if(f.id==='plan-form'){
      pending[f.dataset.day]={id:f.dataset.edit,fields,details:!f.querySelector('.leaf-details').hidden,
        timing:!f.querySelector('.leaf-timing').hidden};
    }else{
      const key='week:'+f.dataset.day;
      pending[key]={...pending[key],[f.id]:fields};
    }
    persist();
  }
  function hasTasks(d){return list(d).length>0;}
  function editor(d,b,id){
    const old=byId(b.tasks,id),staged=draft()?.id===id?draft():null,s=model().current();
    const slot=old&&planTimeRead(old);
    const x={title:'',...old,items:old?model().itemText(s,old):'',slot:slot?.id||'',start:slot?.start||'',end:slot?.end||'',cat:slot?.cat||planTimeCat(),flex:slot?.flex===true?'flex':'fixed',...staged?.fields};
    const choices=planTimeChoices(d,id),extra=!!(staged?.details||(!staged&&old&&(old.first||old.criteria||old.items?.length||old.placeId||old.mini||old.when||old.focusId)));
    const timed=!!(staged?.timing||(!staged&&slot));
    const places=model().enabled(s.places);
    const unlinked=detached(s,x);
    const links=b.focuses.filter(w=>w.week===weekStart(d)||w.id===x.focusId);
    const title=old?'编辑这件事':!firstOf(d,b)?dateName(d)+'，你最想完成什么？':'还想做些什么？';
    const spanTitle=slot?'时序 · '+slot.start+' – '+slot.end:'安排具体时间';
    return '<form id="plan-form" data-day="'+d+'" data-edit="'+esc(id)+'">'+
      '<div class="leaf-scroll"><h2 class="leaf-question">'+title+'</h2>'+
      '<textarea name="title" aria-label="计划内容" required rows="2" maxlength="240" enterkeyhint="done" placeholder="写下一件想完成的事">'+esc(x.title)+'</textarea>'+
      (x.focusId?help('本周重点　'+esc(byId(b.focuses,x.focusId)?.title)):'')+
      btn('details','第一步、地点与准备'+down,'leaf-fold','aria-expanded="'+extra+'"')+
      '<div class="leaf-details" '+(extra?'':'hidden')+'>'+
      field('first','坐下来，第一步做什么？','从一个看得见的动作开始',x.first)+
      field('mini','只有 10 分钟时','先做哪一小部分？',x.mini)+
      field('criteria','怎样才算完成？','写下你想看到的结果',x.criteria)+
      line('when','准备什么时候开始？','比如，午饭后',x.when)+
      '<label>在哪里做？<select name="placeId">'+option('',unlinked?'不限定地点（当天各处）':'不限定地点',x.placeId)+places.map(p=>option(p.id,p.name,x.placeId)).join('')+
      (unlinked?option(x.placeId,oldPlace(s,x)+' · 暂不关联',x.placeId):'')+'</select></label>'+
      (unlinked?'<p class="leaf-missing" id="location-note">保留原地点时，物品不会加入出门清单。选好新地点后点「保存计划」。</p>':'')+
      line('items','需要带上什么？','用顿号分开，加入对应的出门清单',x.items,480)+
      (links.length?'<label>关联本周重点<select name="focusId">'+option('','独立安排',x.focusId)+links.map(w=>option(w.id,w.title,x.focusId)).join('')+'</select></label>':'')+
      '</div>'+
      btn('timing',spanTitle+down,'leaf-fold','aria-expanded="'+timed+'"')+
      '<div class="leaf-timing" '+(timed?'':'hidden')+'>'+
      '<label>关联已有时序<select name="slot">'+option('','自行填写',x.slot)+choices.map(r=>option(r.id,md(r.date)+' '+r.start+'–'+r.end+' '+r.label,x.slot)).join('')+'</select></label>'+
      '<div class="leaf-pair"><label>开始'+scheduleTimeField('name="start"','开始时间',x.start,true)+'</label><label>结束'+scheduleTimeField('name="end"','结束时间',x.end,true)+'</label></div>'+
      '<div class="leaf-pair"><label>时序分类<select name="cat">'+tlOptions(x.cat)+'</select></label>'+
      '<label>重新安排时<select name="flex">'+option('fixed','固定安排',x.flex)+option('flex','可以调整',x.flex)+'</select></label></div>'+
      help('结束早于开始时跨午夜。凌晨 4 点前开始的安排记在次日凌晨。')+
      btn('unslot','清除时间关联','leaf-plain')+'</div>'+
      '<p class="leaf-error" role="alert"></p></div>'+
      '<div class="leaf-foot">'+(id==='new'&&!hasTasks(d)?btn('week','本周重点'+chev):btn('discard','取消编辑'))+submit('保存计划')+'</div></form>';
  }
  function taskMeta(t,s){
    const b=book(),w=byId(b.focuses,t.focusId),dir=byId(b.directions,w?.directionId);
    const slot=planTimeRead(t),stats=planTimeStats(t),things=model().itemText(s,t);
    const pieces=[whenLabel(t,s),slot?'<a href="#tl?date='+esc(slot.date)+'">'+esc(slot.start)+' – '+esc(slot.end)+'</a>':'',stats.elapsedMs?'已投入 '+planTimeText(stats):'',stats.running?'计时中':''].filter(Boolean);
    return (pieces.length?help(pieces.join('　')):'')+(things?help('带上　'+esc(things)):'')+
      (w?btn('week','本周 · '+esc(w.title)+chev,'leaf-trace','data-focus="'+esc(w.id)+'" title="'+esc(dir?.title)+'"'):'');
  }
  function taskBlock(t,major,index,n,s){
    const archived=!open(t),decision=actionState.resolve(t);
    const broken=!archived&&detached(s,t);
    const relink=broken?'<p class="leaf-missing">'+esc(oldPlace(s,t))+
      (t.items?.length?'，物品暂未加入出门清单。':'。')+'</p>'+btn('relink','重新选择地点'+chev,'leaf-direct'):'';
    const tools=(archived?(t.cancelled?btn('restore','恢复计划'):btn('done','撤销完成')):(
      (major?'':btn('main','设为最重要'))+btn('done','标记完成')+
      (t.day<=dayKey()?btn('move','移到明天'):'')+
      (t.day!==dayKey()?btn('toToday','移到今天'):'')+
      (index>0?btn('up','上移'):'')+(index<n-1?btn('down','下移'):'')+btn('cancelTask','取消计划')));
    return '<article data-task="'+esc(t.id)+'" class="leaf-task '+(major?'prime':'')+'">'+
      (major?'<div class="leaf-kicker">最重要的一件事</div>':'')+
      '<div class="leaf-title">'+btn('edit',esc(t.title),'leaf-name')+
      (major?'<span class="leaf-edit" aria-hidden="true">编辑</span>':'')+'</div>'+
      (open(t)&&interruptPending(t.id)?restart.inPlan(t):major&&decision.step!==t.title?'<div class="leaf-first"><small>'+(decision.source==='first'?'第一步':decision.source==='running'?'正在做':'这次先做')+'</small>'+esc(decision.step)+'</div>':'')+
      (major||archived||broken?taskMeta(t,s):'')+relink+
      '<div class="leaf-tools">'+
      (major&&t.day===dayKey()?btn('focus','去行动'+chev,'leaf-direct'):'')+
      (archived?tools:btn('done','完成')+
      '<details class="leaf-ops"><summary>更多操作'+down+'</summary><div>'+tools.replace(btn('done','标记完成'),'')+'</div></details>')+'</div></article>';
  }
  function dayPage(d,b){
    const all=list(d,b),lead=firstOf(d,b),others=all.filter(t=>open(t)&&t!==lead);
    const past=all.filter(t=>!open(t)),moved=b.moves.filter(m=>m.from===d);
    const code=currentEdit()||(!all.length?'new':'');
    const edit=code==='new'||byId(all,code);

    const tab=(day,a)=>btn(a,dateName(day)+(day!==d&&pending[day]?.fields?.title?'<span class="draft-dot" aria-label="有草稿"></span>':''),'','aria-pressed="'+(d===day)+'"');
    const dateControl='<button type="button" class="leaf-date" aria-label="选择计划日期" aria-haspopup="dialog" data-schedule="date" id="plan-date" value="'+d+'">'+md(d)+' · '+wdOf(d)+down+'</button>';
    const header=head(dateControl,'<div class="leaf-tabs">'+tab(dayKey(),'today')+tab(addDays(dayKey(),1),'tomorrow')+'</div>');
    const history=moved.length?'<details class="leaf-moved"><summary>已改期 · '+moved.length+' 件'+down+'</summary>'+moved.map(m=>help(esc(m.title)+' → '+md(m.to))).join('')+'</details>':'';
    if(edit)return diary(d,header+editor(d,b,code).replace('<p class="leaf-error"',(all.length?'':history)+'<p class="leaf-error"'));
    const s=model().current();
    return diary(d,header+'<div class="leaf-scroll">'+
      (lead?taskBlock(lead,true,0,1,s):'<h2 class="leaf-question">'+dateName(d)+'的安排</h2>')+
      (others.length?'<h3>其他事情</h3>'+others.map((t,i)=>taskBlock(t,false,i,others.length,s)).join(''):'')+
      (past.length?'<h3>已完成与已取消</h3>'+past.map(t=>taskBlock(t,false,0,0,s)).join(''):'')+history+'</div>'+
      '<div class="leaf-foot">'+btn('week','本周重点'+chev)+btn('new',plus+'再写一件','leaf-primary')+'</div>');
  }
  function weekPage(d,b){
    const staged=draft(),ws=weekStart(d),dirs=b.directions.filter(x=>!x.paused),dir=byId(b.directions,desk.dir);
    const dx=staged?.['direction-form']||dir||{},wx=staged?.['focus-form']||{};
    const heading=head('本周重点',btn('daily','返回'+dateName(d)+chev));
    const span=md(ws)+' — '+md(addDays(ws,6));
    const weeks=b.focuses.filter(w=>w.week===ws||w.id===desk.trace);
    return diary(d,heading+'<div class="leaf-scroll leaf-week">'+help(span)+
      weeks.map(w=>{
        const linked=b.tasks.filter(t=>t.focusId===w.id),direction=byId(b.directions,w.directionId);
        return '<article data-week="'+esc(w.id)+'">'+(direction?help('方向　'+esc(direction.title)+(direction.paused?' · 已暂停':'')):'')+
          '<h2>'+esc(w.title)+'</h2>'+linked.map(t=>help(md(t.day)+'　'+esc(t.title)+(t.done?'　已完成':t.cancelled?'　已取消':''))).join('')+
          btn('derive','写成'+dateName(d)+'的行动'+chev,'leaf-direct')+'</article>';
      }).join('')+
      '<form id="focus-form" data-day="'+d+'">'+line('title','这周希望推进什么？','写下一件具体的事',wx.title)+
      (dirs.length?'<label>长期方向<select name="directionId">'+dirs.map(x=>option(x.id,x.title,wx.directionId)).join('')+option('','暂不关联',wx.directionId)+'</select></label>':'')+
      submit('保存重点')+'</form><h3>长期方向</h3>'+
      b.directions.map(x=>'<article data-direction="'+esc(x.id)+'">'+esc(x.title)+(x.paused?'（已暂停）':'')+'<div class="leaf-tools">'+btn('dirEdit','修改')+btn('pause',x.paused?'恢复方向':'暂停方向')+'</div></article>').join('')+
      '<form id="direction-form" data-day="'+d+'">'+line('title',dir?'修改长期方向':'未来想往哪里走？','可选，随时可以调整',dx.title)+'<input type="hidden" name="directionKey" value="'+esc(dx.directionKey||dx.id)+'">'+submit(dir?'保存修改':'添加方向')+'</form></div>');
  }
  function view(){
    const b=book();
    return desk.part==='week'?weekPage(desk.day,b):dayPage(desk.day,b);
  }
  // 目的地只由用户确认。物品核对和正在计时的任务可以并存。
  /* RESTART */
  function missingNotice(s){
    if(!s.trip)return '';
    const rows=model().missing(s);
    if(!rows.length)return '';
    const pickup=rows.filter(x=>s.trip.pickups?.includes(x.id));
    const note=pickup.length?(s.trip.phase==='transit'?'到站再拿':'记得领取')+' · '+pickup.map(x=>esc(x.name)).join('、'):
      '还有 '+rows.length+' 件没带，查看清单';
    return btn('leave',note+chev,'leaf-missing');
  }
  function home(){
    let s;
    try{s=model().current();}catch{return checklist.view();}
    const b=book(),d=dayKey(),t=s.trip,h=b.home?.key===homeKey(s)?b.home:{};
    const special=restart.page(b,s);
    if(special)return special;
    const taskTimer=b.tasks.find(x=>x.id===S.meta.timer?.taskId&&open(x));
    const action=t?t.phase==='arrived'||(t.phase==='transit'&&h.show)||h.viaRestart:h.show;
    if(!action){
      let html=checklist.view();
      if(S.meta.timer)html=html.replace('>当前行动<','>计时中<').replace('>看行动<','>计时中<');
      return html+restart.entry();
    }
    const options=list(d,b).filter(open);
    if(taskTimer&&!options.some(x=>x.id===taskTimer.id))options.unshift(taskTimer);
    const extraTask=byId(b.tasks,h.selected);
    if(extraTask&&open(extraTask)&&extraTask.day<d&&h.fromPast&&!byId(options,extraTask.id))options.push(extraTask);
    const match=options.filter(x=>x.placeId===s.scene);
    const recent=byId(b.tasks,h.selected);
    const target=(recent&&!recent.cancelled&&(recent.day===d||h.fromPast)&&(open(recent)||h.finished)?recent:null)||
      (t?(byId(match,b.primary[d])||match[0]):taskTimer)||firstOf(d,b)||taskTimer;
    const enroute=t?.phase==='transit';
    const heading='<div class="leaf-stage"><b>'+esc(enroute?'前往'+t.name:t?.name||'当前行动')+'</b>'+
      (t?'<small>第 '+t.stop+' 站</small>':'')+btn('leave',(enroute?'回到途中':t?'离开时核对':'出门检查')+chev)+'</div>';
    const pick=options.length>1||target&&!open(target)&&options.length?
      '<label class="leaf-picker">换一件'+down+'<select id="choose-task" aria-label="切换当前行动">'+
      (target&&!options.includes(target)?option(target.id,target.title,target.id):'')+
      options.map(o=>option(o.id,o.title,target?.id)).join('')+'</select></label>':'';
    let body,tail;
    const saved=target&&open(target)&&!planTimeStats(target).running&&interruptPending(target.id);
    if(saved)return restart.resumePage(target,saved,heading,pick,s);
    if(!target){
      body='<h1>现在想做什么？</h1>'+help('只写一件事，也可以开始。');
      tail=btn('writeNow',plus+'写计划','leaf-primary');
    }else{
      const x=target,stats=planTimeStats(x),live=stats.running&&open(x),finished=x.done,small=desk.mini===x.id,stopped=desk.stopped===x.id&&!live&&!finished;
      const slot=planTimeRead(x);
      const current=actionState.resolve(x,{mini:small});
      const adjusted=['scheduled','chosen','previous'].includes(current.source);
      const start=current.step;
      const liveStep=live&&current.step!==x.title?current.step:'';
      const sub=[x.day!==d?md(x.day):'',x.when,slot?slot.start+' – '+slot.end:''].filter(Boolean).join(' · ');
      const role=live?'正在做':finished?'今天的行动':x.id===firstOf(d,b)?.id?'今天最重要的事':t&&x.placeId===s.scene?'在这里做':'当前行动';
      body='<div class="leaf-caption"><span>'+role+'</span>'+pick+'</div>'+
        '<h1>'+esc(x.title)+'</h1>'+(sub?help(esc(sub)):'')+
        (live?'<a aria-label="查看时序" class="tl-elapsed" href="#tl">'+tlElapsedText()+'<small>查看时序'+chev+'</small></a>':'')+
        (finished?'<div class="leaf-check">'+ok+'已完成</div>':stopped?'<h2>这件事做完了吗？</h2>':
        liveStep?'<div class="leaf-first live-step"><small>这次先做</small>'+esc(liveStep)+'</div>':
        live&&x.criteria?'<div class="leaf-first"><small>完成标准</small>'+esc(x.criteria)+'</div>':
        start!==x.title?'<div class="leaf-first"><small>'+(small?'先做 10 分钟':adjusted?'这次先做':'第一步')+'</small>'+esc(start)+'</div>':'')+
        (!live&&stats.elapsedMs?'<a class="leaf-sum" href="#tl?date='+esc(slot?.date||x.day)+'">已投入 '+planTimeText(stats)+chev+'</a>':'')+
        (live&&stats.elapsedMs?help('此前已投入 '+planTimeText(stats)):'')+
        (S.meta.timer&&!live?'<a class="leaf-sum" href="#tl">正在计时 · '+esc(S.meta.timer.label||tlCat(S.meta.timer.cat).name)+chev+'</a>':'');

      if(live)tail=btn('interrupt','被打断了','interrupt-link')+btn('stop','停止计时','leaf-primary');
      else if(finished)tail=btn('undoTask','撤销完成')+'<a href="#plan" class="leaf-primary">查看计划'+chev+'</a>';
      else if(stopped){
        body+=btn('interrupt','留一句话再走'+chev,'interrupt-link');
        tail=btn('resumeLater','稍后继续')+btn('finishTask','确认完成','leaf-primary');
      }
      else{
        if(x.mini)body+=btn('mini',(small?(adjusted?'回到这次安排':'回到第一步'):'只有 10 分钟？')+chev,'leaf-tiny');
        body+=btn('finishTask','直接完成','quick-complete');
        tail=btn('interrupt','被打断了','interrupt-link')+btn('start',(stats.elapsedMs?'继续行动':'开始行动')+icon('m8 5 11 7-11 7z'),'leaf-primary');
      }
    }
    body=missingNotice(s)+body;
    if(target&&open(target))body+=restart.lastNote(target);
    return restart.entry()+'<section class="leaf action-page" data-active="'+esc(target?.id)+'">'+heading+'<div class="leaf-scroll">'+body+'</div><div class="leaf-foot">'+tail+'</div></section>';
  }
  // 所有关联先在副本上计算，再一次性提交。不通过定时任务补写清单。
  function repair(b,d){
    const lead=firstOf(d,b);
    if(lead)b.primary[d]=lead.id;else delete b.primary[d];
  }
  async function saveTask(f){
    keepDraft(f);
    const d=f.dataset.day,b=clone(book()),x=pending[d].fields,id=f.dataset.edit;
    const prev=byId(b.tasks,id),s=model().current();
    if(id!=='new'&&!prev)throw Error('原任务已改变，请刷新确认。');
    if(!x.title.trim())throw Error('先写下一件想完成的事。');
    if(prev?.day!==undefined&&prev.day!==d)throw Error('计划日期已改变，请重新打开这件事。');
    const t=prev||{id:newId(),day:d,done:false,cancelled:false,items:[],createdAt:Date.now()};
    if(!prev)b.tasks.push(t);
    const oldItems=prev?model().itemText(s,prev):'';
    for(const key of ['title','first','mini','criteria','when','placeId','focusId'])t[key]=String(x[key]||'').trim();
    t.placeName=t.placeId?(locationOf(s,t)?.name||t.placeName||x.placeName||''):'';
    if(x.items!==oldItems)t.items=x.items;
    t.updatedAt=Date.now();repair(b,d);
    const slot=prev&&planTimeRead(prev);
    const timing=(x.start||x.end||x.slot)?{id:x.slot,start:x.start,end:x.end,cat:x.cat,flex:x.flex==='flex'}:null;
    if(!!x.start!==!!x.end)throw Error('请同时填写开始和结束，或清除时间。');
    const rows=planTimeSave(t,slot&&timing?.id===slot.id&&x.start===slot.start&&x.end===slot.end&&x.cat===slot.cat&&timing.flex===(slot.flex===true)?undefined:timing);
    await commit(b,rows,true,[],[[draftKey,d]]);
    delete pending[d];persist();desk.edit=null;desk.part='daily';
    render(true);$('.leaf-scroll')?.scrollTo(0,0);
  }
  async function saveWeek(f){
    const b=clone(book()),x=Object.fromEntries(new FormData(f)),d=f.dataset.day;
    if(!x.title.trim())throw Error('请写下一句话。');
    if(f.id==='direction-form'){
      const row=byId(b.directions,x.directionKey);
      if(row)row.title=x.title.trim();else b.directions.push({id:newId(),title:x.title.trim(),paused:false});
    }else b.focuses.push({title:x.title.trim(),week:weekStart(d),directionId:x.directionId||'',id:newId()});
    await commit(b,[],false);
    if(pending['week:'+d])delete pending['week:'+d][f.id];persist();desk.dir=null;render(true);
  }
  async function changeMode(show,selected='',finished=false,arrive=false){
    const b=clone(book()),s=model().copy(model().current());
    b.home={show,key:homeKey(s),selected,finished,fromPast:!!(selected&&byId(b.tasks,selected)?.day<dayKey())};
    if(s.trip&&(arrive||s.trip.phase!=='transit'))s.trip.phase=show?'arrived':'leave';
    await commit(b,[['meta',checklistKey,s]],false);
    desk.mini='';desk.stopped='';
    if(route!=='home')location.hash='home';
    else render(true);
  }
  async function adjust(a,id){
    const b=clone(book()),t=byId(b.tasks,id),rows=[];
    let check=[];
    if(!t)return;
    const d=t.day;
    if(a==='main'){b.primary[d]=id;if(d===dayKey()&&b.home)delete b.home.selected;}
    if(['finishTask','undoTask','done','cancelTask','restore','move','toToday'].includes(a)&&planTimeStats(t).running)
      throw Error('这件事还在计时，请先停止计时。');
    if(['done','finishTask','undoTask'].includes(a)){
      if(t.done&&a!=='finishTask')check=reflow.checkRestore(t);
      t.actionEpoch=newId();
      t.done=a==='done'?!t.done:a==='finishTask';
      t.completedAt=t.done?Date.now():null;
      if(a!=='done')b.home={show:true,selected:id,finished:t.done,key:homeKey(model().current())};
      else if(b.home?.selected===id)delete b.home.selected;
    }
    if(a==='cancelTask'||a==='restore'){
      if(t.cancelled&&a==='restore')check=reflow.checkRestore(t);
      t.actionEpoch=newId();
      t.cancelled=a==='cancelTask';
      if(t.cancelled){
        t.savedSlot=planTimeRead(t);
        rows.push(...planTimeSave(t,null));
      }else if(t.savedSlot){
        const slot=t.savedSlot;
        rows.push(...planTimeSave(t,{...slot,id:planTimeChoices(t.day,t.id).some(s=>s.id===slot.id)?slot.id:''}));
        delete t.savedSlot;
      }
    }
    if(a==='move'||a==='toToday'){
      const to=addDays(dayKey(),a==='move'?1:0);
      check=reflow.checkMove(t,to);
      b.moves.push({id,title:t.title,from:d,to,at:Date.now(),before:planTimeRead(t)});
      t.day=to;
      if(b.home?.selected===id)delete b.home.selected;
      rows.push(...planTimeSave(t));repair(b,to);
    }
    if(a==='up'||a==='down'){
      const secondary=list(d,b).filter(x=>open(x)&&x.id!==firstOf(d,b)?.id);
      const other=secondary[secondary.indexOf(t)+(a==='up'?-1:1)];
      if(other){const i=b.tasks.indexOf(t),j=b.tasks.indexOf(other);[b.tasks[i],b.tasks[j]]=[other,t];}
    }
    repair(b,d);
    await commit(b,rows,true,check);
    desk.stopped='';desk.mini='';
    if(a==='move'||a==='toToday')toast('已移到'+dateName(t.day));
    render(true);
  }
  function reveal(f,el){
    requestAnimationFrame(()=>{
      const box=el.closest('.leaf-scroll');
      if(!box)return;
      const rect=el.getBoundingClientRect(),r=box.getBoundingClientRect();
      if(rect.bottom>r.bottom-8)box.scrollTop+=rect.bottom-r.bottom+12;
      else if(rect.top<r.top)box.scrollTop+=rect.top-r.top-10;
    });
  }
  async function dispatch(el){
    const a=el.dataset.do, formEl=$('#plan-form'), b=book(),d=desk.day;
    const id=el.closest('[data-task]')?.dataset.task||$('.action-page')?.dataset.active;
    const t=byId(b.tasks,id);
    if(restart.knows(a))return restart.handle(a,el,id,t);
    if(a==='writeNow'){desk.day=dayKey();desk.part='daily';desk.edit=null;location.hash='plan';return;}
    if(a==='today'||a==='tomorrow')return changeDayTo(addDays(dayKey(),a==='today'?0:1));
    if(a==='daily'||a==='week'){
      desk.part=a==='daily'?'daily':'week';desk.trace=el.dataset.focus;
      render(true);return;
    }
    if(a==='relink'&&t){
      desk.edit=id;desk.part='daily';render(true);
      const field=$('#plan-form [name=placeId]');
      if(field){
        field.focus({preventScroll:true});
        field.scrollIntoView({block:'center'});
      }
      return;
    }
    if(a==='new'||a==='edit'||a==='derive'){
      const w=el.closest('[data-week]')?.dataset.week;
      if(w&&pending[d]?.fields?.title?.trim()&&!confirm('已有未提交的计划。改为从这条重点重新写吗？'))return;
      if(w){pending[d]={id:'new',fields:{focusId:w},details:true};persist();}
      desk.part='daily';desk.edit=a==='edit'?id:'new';render(true);
      $('#plan-form [name=title]')?.focus({preventScroll:true});return;
    }
    if(a==='discard'){
      desk.edit=null;delete pending[d];persist();render(true);return;
    }
    if(a==='details'||a==='timing'){
      const box=formEl.querySelector('.leaf-'+a);
      box.hidden=!box.hidden;el.setAttribute('aria-expanded',String(!box.hidden));keepDraft(formEl);
      document.body.dataset.widepage=formEl.querySelector('.leaf-fold[aria-expanded=true]')?'yes':'no';if(!box.hidden)reveal(formEl,box.querySelector('label'));return;
    }
    if(a==='unslot'){
      for(const k of ['slot','start','end'])formEl.elements[k].value='';
      keepDraft(formEl);return;
    }
    if(a==='dirEdit'||a==='pause'){
      const target=el.closest('[data-direction]').dataset.direction;
      if(a==='dirEdit'){
        desk.dir=target;
        if(pending[modeKey()])delete pending[modeKey()]['direction-form'];
        render(true);$('#direction-form [name=title]').focus();return;
      }
      const copy=clone(b),dir=byId(copy.directions,target);
      dir.paused=!dir.paused;return commit(copy,[],false);
    }
    if(a==='action'||a==='arrive'||a==='leave'){
      const h=b.home?.key===homeKey(model().current())?b.home:{};
      return changeMode(a!=='leave',a==='leave'?id||'':a==='arrive'?'':h.selected||'',!!h.finished,a==='arrive');
    }
    if(a==='focus')return changeMode(true,id);
    if(a==='mini'){desk.mini=desk.mini===id?'':id;render(true);return;}
    if(a==='resumeLater'){desk.stopped='';render(true);return;}
    if(a==='start'&&t){
      desk.stopped='';
      const {step,source}=actionState.resolve(t,{mini:desk.mini===id});
      await planTimeStart(t,false,{step,label:source==='first'?t.title:step});return;
    }
    if(a==='stop'){
      await planTimeStop(taskId=>{desk.stopped=taskId;render(true);});return;
    }
    return adjust(a,id);
  }
  async function guard(fn){
    if(desk.busy||tlState.busy)return;
    desk.busy=true;
    try{await fn();}catch(err){
      const msg=err?.message||'未能保存，输入仍然保留。',alert=$('#plan-form .leaf-error');
      if($('#restart-page'))restart.error(msg);else if(alert){alert.textContent=msg;reveal(null,alert);}else toast(msg);
    }finally{desk.busy=false;}
  }
  document.addEventListener('click',e=>{
    const el=e.target.closest('.leaf [data-do],.pack [data-do],.restart-link');
    if(!el)return;
    e.preventDefault();guard(()=>dispatch(el));
  });
  document.addEventListener('submit',e=>{
    if(!e.target.matches('.leaf form')||e.target.closest('#restart-page'))return;
    e.preventDefault();
    guard(()=>e.target.id==='plan-form'?saveTask(e.target):saveWeek(e.target));
  });
  document.addEventListener('input',e=>{
    if(!e.target.closest('#restart-page')&&e.target.matches('.leaf form :is(input,select,textarea)'))keepDraft(e.target.form);
  });
  document.addEventListener('change',e=>{
    const el=e.target;
    if(el.id==='plan-date'&&validDate(el.value)){changeDayTo(el.value);return;}
    if(el.id==='choose-task'){guard(()=>changeMode(true,el.value));return;}
    if(el.closest('#restart-page')||!el.matches('.leaf form :is(input,select,textarea)'))return;
    if(el.name==='placeId'&&$('#location-note'))$('#location-note').hidden=!detached(model().current(),{placeId:el.value});
    if(el.name==='slot'){
      const f=el.form,slot=byId(planTimeChoices(f.dataset.day,f.dataset.edit),el.value);
      f.elements.flex.value=slot?.flex===true?'flex':'fixed';
      for(const k of ['start','end','cat'])f.elements[k].value=slot?.[k]||(k==='cat'?planTimeCat():'');
    }
    keepDraft(el.form);
  });
  const scrolls=new Map();
  function scrollKey(box){
    const leaf=box.closest('.leaf');
    return [leaf.dataset.panel||(leaf.matches('.rejoin-page')?'rejoin':''),leaf.dataset.day||'home',leaf.dataset.active,leaf.querySelector('form')?.id,
      leaf.querySelector('form')?.dataset.edit,leaf.querySelector('.leaf-week')?'week':''].join('/');
  }
  document.addEventListener('stream20:before-render',()=>{
    const box=$('.leaf-scroll');
    if(box)scrolls.set(scrollKey(box),box.scrollTop);
  });
  document.addEventListener('stream20:render',()=>{
    const box=$('.leaf-scroll');
    if(box)box.scrollTop=scrolls.get(scrollKey(box))||0;
    document.body.classList.toggle('many-tasks',!!box?.querySelector('form#focus-form')||document.querySelectorAll('.leaf-task').length>1);
    if(!box)delete document.body.dataset.widepage;
    else document.body.dataset.widepage=box.closest('#plan-form')?.querySelector('.leaf-fold[aria-expanded=true]')?'yes':'no';
  });
  function align(){
    const el=document.activeElement;
    if(el?.matches('.leaf :is(input,select,textarea)'))requestAnimationFrame(()=>reveal(el.form,el));
  }
  window.visualViewport?.addEventListener('resize',align);
  window.addEventListener('resize',align);
  document.addEventListener('focusin',align);
  document.addEventListener('toggle',e=>{
    const el=e.target;
    if(el.open&&el.matches('details.leaf-ops'))reveal(null,el);
  },true);
  function checkDay(){
    if(!ready||document.hidden||desk.busy)return;
    const d=dayKey();
    if(d===desk.lastDay)return;
    if(desk.day===desk.lastDay&&!pending[modeKey()]&&!desk.edit)desk.day=d;
    desk.lastDay=d;
    if(route==='home'||route==='plan')render(true);
  }
  document.addEventListener('visibilitychange',checkDay);
  window.addEventListener('pageshow',checkDay);
  window.addEventListener('focus',checkDay);
  setInterval(checkDay,15000);
  return {view,home,action:actionState.resolve};
})();
