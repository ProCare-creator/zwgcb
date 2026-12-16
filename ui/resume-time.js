// A draft records the user's tap, not a second timer. The only live timer is meta.timer.
// 保留所有实际中断。界面仍只提示最近一条待继续的说明。
const interruptLog=id=>S.meta.interruptions?.byTask?.[id]||[];
function interruptLatest(id){
  const log=interruptLog(id);
  return log[log.length-1]||null;
}
function interruptPending(id){
  const entry=interruptLatest(id);
  return entry?.status==='pending'?entry:null;
}
function interruptRevise(store,id,log){
  return {...store,byTask:{...store?.byTask,[id]:log.slice()}};
}
function interruptClose(entry,status,time){
  return {...entry,status,closedAt:time,rev:entry.rev+1};
}

// Completion, cancellation and starting the next segment are transactional, including
// when they originate in the existing timeline instead of the action page.
function interruptBatch(changes,check){
  const meta=new Map(changes.filter(([c])=>c==='meta').map(([,key,v])=>[key,v]));
  const deps=['planning','timer','interruptions'];
  if(!deps.some(key=>meta.has(key)))return {changes,check};
  check=check.slice();
  for(const key of deps)if(!meta.has(key)&&!check.some(([c,k])=>c==='meta'&&k===key)){
    check.push(['meta',key,S.meta[key]]);
  }
  const active=meta.has('timer')?meta.get('timer'):S.meta.timer;
  if(active?.taskId&&(meta.has('timer')||meta.has('planning')))planTimeTask(active.taskId,changes);
  const log=S.meta.interruptions;
  if(!log?.byTask||meta.has('interruptions'))return {changes,check};
  let next=log;
  const retire=(taskId,status,at)=>{
    if(!taskId)return;
    const old=next.byTask[taskId],last=old?.[old.length-1];
    if(last?.status!=='pending')return;
    next=interruptRevise(next,taskId,[...old.slice(0,-1),interruptClose(last,status,at)]);
  };
  if(meta.has('planning')){
    const tasks=new Map((meta.get('planning')?.tasks||[]).map(t=>[t.id,t]));
    for(const id of Object.keys(log.byTask)){
      const task=tasks.get(id);
      if(!task||task.cancelled||task.done)retire(id,task?.done?'done':'cancelled',new Date().toISOString());
    }
  }
  const timer=meta.get('timer');
  if(timer?.taskId && (timer.startISO!==S.meta.timer?.startISO||timer.taskId!==S.meta.timer?.taskId)){
    retire(timer.taskId,'resumed',timer.startISO);
  }
  if(next!==log)changes=[...changes,['meta','interruptions',next]];
  return {changes,check};
}

// The caller may serialize this directly. Edit mode never controls a timer.
function interruptBegin(task,edit=false){
  const at=new Date().toISOString();
  if(!planTimeOpen(task))throw Error('请先选择一件尚未完成的事。');
  task=planTimeTask(task.id);
  const prev=interruptLatest(task.id);
  if(edit&&!prev)throw Error('没有可修改的说明。');
  return {id:newId(),taskId:task.id,at:edit?prev.at:at,edit:!!edit,note:edit?prev.note:'',
    timerStart:!edit&&planTimeStats(task).running?S.meta.timer.startISO:'',
    previousId:prev?.id||'',previousRev:prev?.rev||0};
}

const interruptPendingWrites=new Set();
async function interruptSave(draft,afterCommit){
  if(!draft?.id||!draft.taskId||typeof draft.note!=='string')throw Error('无法读取恢复说明。');
  // A reload after commit but before draft cleanup must not create another entry.
  const {id,taskId,timerStart,edit,at}=draft;
  if(interruptPendingWrites.has(id))return false;
  const current=interruptLog(taskId),prev=interruptLatest(taskId);
  if(current.some(x=>x.id===id||x.editId===id)){afterCommit?.();return true;}
  const task=planTimeTasks().find(x=>x.id===taskId);
  if(!planTimeOpen(task))throw Error('任务已完成或取消，输入仍保留在草稿中。');
  if((prev?.id||'')!==draft.previousId||(prev?.rev||0)!==draft.previousRev)
    throw Error('上次的说明已改变，请核对后再保存。');
  const note=draft.note.trim(),finish=new Date(at),now=new Date();
  if(!Number.isFinite(+finish)||finish>now)throw Error('中断时间不正确，请核对设备时间。');
  let records;
  if(edit){
    if(!prev)throw Error('上次的说明已改变。');
    records=[...current.slice(0,-1),{...prev,note,editedAt:now.toISOString(),editId:id,rev:prev.rev+1}];
  }else{
    const running=planTimeStats(task).running;
    if(running?S.meta.timer.startISO!==timerStart:!!timerStart)
      throw Error('原计时已改变，无法再次停止。请核对时序，输入仍保留在草稿中。');
    if(timerStart&&+finish<Date.parse(timerStart))throw Error('中断时刻不能早于计时开始。');
    records=current.slice();
    if(prev?.status==='pending')records[records.length-1]=interruptClose(prev,'replaced',at);
    records.push({id,taskId,day:task.day,at,note,timerStart:timerStart||'',status:'pending',rev:1});
  }
  const store=interruptRevise(S.meta.interruptions,taskId,records);
  const rows=[['meta','interruptions',store]];
  interruptPendingWrites.add(id);
  try{
    // tlSwitch routes overlapping records through tlPersist's original crop preview.
    // If a crop awaits confirmation the callback will run only after that succeeds.
    if(timerStart&&!edit)return await tlSwitch(null,'',null,null,finish,null,afterCommit,rows);
    await journalWrite(rows);
    afterCommit?.();
    return true;
  }finally{
    interruptPendingWrites.delete(id);
  }
}
