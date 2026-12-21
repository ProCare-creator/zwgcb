// One task is owned by a 04:00 journal day. Each of its slots consists of one or two
// existing civil-day plan rows. Their taskId is the only schedule link.
// Nothing is persisted until the caller commits the returned journalWrite batch.
const planTimeCat = () => (tlCats().find(c=>c.name==='杂事') || tlCats()[0])?.id || 'c9';
const planCivilDay = (day,start) => start<'04:00' ? addDays(day,1) : day;
const planTimeRows = date => S.days[date]?.plan || [];
const planTimeTasks = () => S.meta.planning?.tasks || [];
const planTimeOpen = task => !!task?.id&&!task.done&&!task.cancelled&&!task.held&&!task.forward;

function planTimeSpan(date,row) {
  const parts=[{date,row}];
  if(row.spanId) {
    const d=addDays(date, row.start==='00:00' ? -1 : 1);
    // Both ends must identify the same unique span, in either direction.
    const same=p=>p.spanId===row.spanId;
    const [pair,extra]=planTimeRows(d).filter(same);
    if(pair&&!extra&&pair.id&&pair.id!==row.id&&pair.taskId===row.taskId&&planTimeRows(date).filter(same).length===1){
      if(row.start==='00:00' && pair.end==='24:00') parts.unshift({date:d,row:pair});
      else if(row.end==='24:00' && pair.start==='00:00') parts.push({date:d,row:pair});
    }
  }
  const first=parts[0], last=parts[parts.length-1].row;
  return { ...first.row, date:first.date, end:last.end==='24:00'?'00:00':last.end,
    minutes:parts.reduce((n,{row:r})=>n+tlMinute(r.end)-tlMinute(r.start),0), parts };
}
function planTimeChoices(day,taskId='') {
  const slots=[];
  for(const date of [day,addDays(day,1)]) {
    for(const row of planTimeRows(date)) {
      if((row.taskId && row.taskId!==taskId) || planCivilDay(day,row.start)!==date)continue;
      const span=planTimeSpan(date,row);
      if(row.id===span.id)slots.push(span);
    }
  }
  return slots.sort((a,b)=>(a.date+a.start).localeCompare(b.date+b.start));
}
function planTimeAll(task) {
  if(!task?.id)return [];
  const day=planTimeTasks().find(t=>t.id===task.id)?.day||task.day;
  return planTimeChoices(day,task.id).filter(s=>s.taskId===task.id);
}
function planTimeRead(task) {
  if(!task?.id)return null;
  const persisted=planTimeTasks().find(t=>t.id===task.id);
  for(const day of new Set([task.day,persisted?.day])) {
    if(!day)continue;
    for(const date of [day,addDays(day,1)]) {
      const row=planTimeRows(date).find(p=>p.taskId===task.id);
      if(row)return planTimeSpan(date,row);
    }
  }
  return null;
}

// Keep the original category, label, source and ID of an imported/manual row.
// Detaching it never removes the independent time plan from the timeline.
function planTimeSave(task,options,fromTimeline=false) {
  const days=new Map();
  function replace(date,id,row) {
    const day=days.get(date)||getDay(date);
    const rows=day.plan||[], index=rows.findIndex(r=>r.id===id);
    if(index<0 && !row)return;
    if(index<0)rows.push(row);
    else if(row)rows[index]=row;
    else rows.splice(index,1);
    day.plan=rows;
    days.set(date,day);
  }
  function changes() {
    return [...days].filter(([d,v])=>JSON.stringify(v.plan)!==JSON.stringify(S.days[d]?.plan))
      .map(([d,v])=>['days',d,v]);
  }
  function detach(slot) {
    for(const {date,row} of slot?.parts||[]) {
      const {taskId,...source}=row;
      replace(date,row.id,row.src==='task'?null:source);
    }
  }
  const slots=planTimeAll(task);
  const selected=options?.removeId||options?.id;
  const old=options?.append?null:slots.find(s=>s.id===selected)||slots[0]||planTimeRead(task);
  if(options?.removeId){
    if(old?.id!==selected)throw Error('该时段已变更');
    detach(old);return changes();
  }
  const input=options===undefined ? old : options;
  if(!input || (!input.start && !input.end && !input.id)){
    detach(old);
    return changes();
  }
  if(!task?.id || !validDate(task.day))throw Error('请确认计划日期。');
  const choices=planTimeChoices(task.day,task.id);
  let base=input.id && input.id!==old?.id ? choices.find(c=>c.id===input.id) : old;
  if(input.id && !base)throw Error('该时段已更改，请重新选择。');
  let start=input.start || '', end=input.end || '';
  if(!start && !end && input.id){ start=base.start; end=base.end; }
  if(end==='24:00')end='00:00';
  const existingFullDay=base?.minutes===1440 && start==='00:00' && end==='00:00';
  if(!Number.isFinite(tlMinute(start)+tlMinute(end)) || start==='24:00' || (start===end && !existingFullDay))
    throw Error('请填写两个不同的起止时间，或清空两个时间。');
  const date=planCivilDay(task.day,start);
  const occupies=row=>typeof reflow==='undefined'||!reflow.occupies||reflow.occupies(row);
  const occupied=planTimeRows(date).some(row=>row.taskId && row.taskId!==task.id && occupies(row) &&
    row.start===start && planTimeSpan(date,row).end===end);
  if(occupied)throw Error('已有其他任务安排在同一时段，请调整时间。');
  const duplicates=choices.filter(c=>c.id!==base?.id && occupies(c) && c.date===date && c.start===start && c.end===end);
  if(duplicates.length && (!base || base.date!==date || base.start!==start || base.end!==end)){
    const same=duplicates.find(c=>c.label===task.title && (!input.cat || input.cat===c.cat));
    if(!base && same&&!input.append)base=same;
    else throw Error('时序中已有相同时间，请直接关联该时段或调整时间。');
  }
  if(old && old.id!==base?.id)detach(old);
  const cross=end!=='00:00' && end<start;
  const original=base?.parts||[];
  const source=original[0]?.row;
  const generated=!source || source.src==='task';
  const label=fromTimeline ? input.label : generated && !source?.editedLabel ? task.title : source.label;
  const next={...(source||{src:'task'}), id:source?.id||newId(), cat:input.cat||source?.cat||planTimeCat(),
    start, end:cross || end==='00:00'?'24:00':end, label:label||'', taskId:task.id};
  if(typeof input.flex==='boolean')next.flex=input.flex;
  if(generated && fromTimeline && input.label!==source?.label)next.editedLabel=true;
  if(cross)next.spanId=source?.spanId||newId();
  else delete next.spanId;
  const targets=[{date,row:next}];
  if(cross)targets.push({date:addDays(date,1),row:{...next,id:original[1]?.row.id||newId(),start:'00:00',end}});
  for(const prev of original) {
    if(!targets.some(t=>t.date===prev.date && t.row.id===prev.row.id))replace(prev.date,prev.row.id,null);
  }
  for(const t of targets)replace(t.date,t.row.id,t.row);
  const batch=changes();
  // A time block may already be in progress when its task is first linked.
  const live=S.meta.timer;
  if(live?.planId && !live.taskId && original.some(({row})=>row.id===live.planId)){
    const linked={...live,taskId:task.id};
    if(cross)linked.planDates=Object.fromEntries(targets.map(t=>[t.date,t.row.id]));
    batch.push(['meta','timer',linked]);
  }
  return batch;
}

// Read actual records directly. Editing, moving or deleting a schedule must
// never write through to tl or rewrite a timer already in progress.
function planTimeStats(task,now=new Date()) {
  const slots=planTimeAll(task), timer=S.meta.timer;
  const ids=new Set(slots.flatMap(s=>s.parts.map(p=>p.row.id)));
  const matches=row=>row.taskId ? row.taskId===task.id : ids.has(row.planId);
  const running=!!timer && matches(timer);

  let elapsedMs=0,shortMs=0;
  for(const d of Object.values(S.days)) {
    for(const row of d.tl||[])if(matches(row))elapsedMs+=tlRowMs(row);
    for(const row of d.tlShort||[])if(matches(row))shortMs+=tlRowMs(row);
  }
  elapsedMs=typeof flowCore==='undefined'?elapsedMs+shortMs:flowCore.facts(null,matches).ms;
  const result={planned:slots.reduce((sum,s)=>sum+s.minutes,0),actual:Math.floor(elapsedMs/60000),running,
    ...shortMs?{shortMs}:{},
    live:running?Math.max(0,Math.floor((+now-Date.parse(timer.startISO))/60000)):0};
  // Preserve the existing JSON form used by older clients. The precise
  // derived total is read directly; the authoritative fields live on rows.
  return Object.defineProperty(result,'elapsedMs',{value:elapsedMs});
}
function planTimeText(stats){
  return stats?.elapsedMs?tlSpent(stats.elapsedMs):'';
}
function planTimeTask(id,rows=[]){
  const persisted=planTimeTasks().find(x=>x.id===id);
  const proposed=rows.find(([c,k])=>c==='meta'&&k==='planning');
  const task=proposed?proposed[2]?.tasks?.find(t=>t.id===id):persisted;
  if(!planTimeOpen(task)||persisted&&!planTimeOpen(persisted))
    throw Error('这件事已完成、取消或已变动，请先到计划中恢复。');
  return task;
}
function planTimeStep(task,slot){
  const selected=typeof planner!=='undefined'&&planner.action?.(task)?.step;
  const note=typeof interruptPending==='function'&&interruptPending(task.id)?.note;
  return selected||note||(slot?.editedLabel&&slot.label)||task.first||task.title;
}
function planTimeStart(task,confirmed=false,options={}) {
  if(!task?.id)return false;
  if(!planTimeOpen(task))throw Error('这件事已经完成或取消，请先恢复任务。');
  task=planTimeTask(task.id,options.rows);
  const slots=planTimeAll(task);
  const slot=options.planId?slots.find(s=>s.parts.some(p=>p.row.id===options.planId)):slots.length===1&&!options.unbound?slots[0]:null;
  if(options.planId&&!slot)throw Error('时段已变动，请重新选择');
  const current=S.meta.timer;
  if(current && (current.taskId===task.id || slot?.parts.some(p=>p.row.id===current.planId)))return false;
  if(current && !confirmed) {
    // Retain the unsaved quick action and its callback until an explicit switch.
    tlState.switchIntent={task,options,current,planning:S.meta.planning,interruptions:S.meta.interruptions,
      steps:S.meta.actionSteps,schedule:slot?.parts.map(p=>[p.date,S.days[p.date]])};
    openJournalDialog('<h2>正在计时</h2><p>'+esc(current.label||tlCat(current.cat).name)+'</p>'+
      '<p>切换到「'+esc(task.title)+'」。切换会把这次投入记入时序，任务保持原状态。</p>'+
      '<p id="j-error" role="alert"></p>'+
      journalButton('tlSwitchTask','结束计时并切换',dataAttr('id',task.id),'btn')+' '+journalButton('jClose','继续当前计时'));
    return false;
  }
  const step=options.step||planTimeStep(task,slot);
  return tlSwitch(slot?.cat||planTimeCat(),options.label||task.title,slot?.id,null,new Date(),task.id,
    options.afterCommit,options.rows||[],step,confirmed,options.actualPlace);
}
TL_ACTIONS.tlSwitchTask = e => {
  const intent=tlState.switchIntent;
  if(!intent||intent.task.id!==e.dataset.id)return false;
  if(intent.current!==S.meta.timer||intent.planning!==S.meta.planning||intent.interruptions!==S.meta.interruptions||
      intent.steps!==S.meta.actionSteps||intent.schedule?.some(([d,v])=>S.days[d]!==v))
    throw Error('计时或任务已改变，请重新选择。');
  return planTimeStart(intent.task,true,intent.options);
};
function planTimeStop(afterStop) {
  const active=S.meta.timer;
  if(!active)return false;
  return tlSwitch(null,'',null,null,new Date(),null,()=>{
    if(typeof afterStop==='function')afterStop(active.taskId);
  });
}
