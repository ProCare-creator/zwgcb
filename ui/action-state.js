// 一件事只有一份当前行动决定。pending 的记录号和修订号比设备时钟更适合判先后。
// 这里只读取已提交文档，编辑器里的输入从来不作为决策依据。
const actionState=(()=>{
  const documentKey='actionSteps';
  const records=()=>S.meta[documentKey]?.byTask||{};
  const noteKey=note=>note?[note.id,note.rev,note.editId||'',note.status].join('/'):'';
  const adjusted=slot=>slot?.editedLabel?slot.label||'':'';
  const basis=(t,n=interruptLatest(t.id))=>JSON.stringify([t.id,t.actionEpoch||'',noteKey(n),adjusted(planTimeRead(t)),t.mini||'']);
  const draftBasis=t=>JSON.stringify([basis(t),records()[t.id]?.id||'',t.first||'']);
  const step=(source,step)=>({source,step});
  function resolve(t,{minutes=null,mini=false}={}){
    if(!planTimeOpen(t))return step('closed','');
    const timer=S.meta.timer,slot=planTimeRead(t);
    const running=timer&&(timer.taskId?timer.taskId===t.id:slot?.parts.some(x=>x.row.id===timer.planId));
    if(running)return step('running',timer.actionStep||timer.label||t.title);
    const pending=interruptPending(t.id),accepted=records()[t.id];
    if(mini&&t.mini&&!pending)return step('mini',t.mini);
    if(accepted?.step&&accepted.taskId===t.id&&accepted.basis===basis(t))return step(accepted.source,accepted.step);
    if(pending?.note)return step('resume',pending.note);
    if(adjusted(slot))return step('scheduled',slot.label);
    if(minutes&&minutes<=15&&t.mini)return step('mini',t.mini);
    return t.first?step('first',t.first):step('title',t.title);
  }
  function documentWith(id,value){
    const byTask={...records()};
    if(value)byTask[id]=value;else delete byTask[id];
    return ['meta',documentKey,{version:1,byTask}];
  }
  function decision(t,text,source){
    return {id:newId(),taskId:t.id,basis:basis(t),step:text,source,confirmedAt:new Date().toISOString()};
  }
  async function accept(t,text,version){
    if(!planTimeOpen(t)||draftBasis(t)!==version||planTimeStats(t).running)
      throw Error('任务已改变，请返回查看最新进度。');
    const value=text.trim();
    if(!value)throw Error('请写下要保留的一步。');
    const days=[t.day,addDays(t.day,1)].map(k=>['days',k,S.days[k]]);
    await journalWrite([documentWith(t.id,decision(t,value,'chosen'))],days);
  }
  // 和开始、恢复、终止状态同批提交。停止后继续沿用实际选择的步骤。
  function batch(changes,check){
    const meta=new Map(changes.filter(([c])=>c==='meta').map(([,k,v])=>[k,v]));
    const keys=['planning','timer','interruptions',documentKey];
    if(!keys.some(k=>meta.has(k)))return {changes,check};
    const seen=new Set(check.filter(([c])=>c==='meta').map(([,k])=>k));
    for(const k of keys)if(!seen.has(k)&&!meta.has(k))check=[...check,['meta',k,S.meta[k]]];
    if(meta.has(documentKey))return {changes,check};
    const planning=meta.get('planning')||S.meta.planning;
    let byTask;
    const update=(id,value)=>{
      byTask??={...records()};
      if(value)byTask[id]=value;else delete byTask[id];
    };
    if(meta.has('planning')||meta.has('interruptions')){
      const tasks=new Map((planning?.tasks||[]).map(t=>[t.id,t]));
      for(const [id,r] of Object.entries(records())){
        const t=tasks.get(id),newNote=meta.get('interruptions')?.byTask?.[id]?.at(-1);
        if(!planTimeOpen(t)||newNote&&noteKey(newNote)!==noteKey(interruptLatest(id)))update(id,null);
      }
    }
    const timer=meta.get('timer');
    if(timer?.taskId&&timer.actionStep&&(timer.taskId!==S.meta.timer?.taskId||timer.startISO!==S.meta.timer?.startISO)){
      const t=planning?.tasks?.find(x=>x.id===timer.taskId);
      if(planTimeOpen(t)){
        const next=meta.get('interruptions')?.byTask?.[t.id]?.at(-1);
        const value=decision(t,timer.actionStep,'previous');
        if(next)value.basis=basis(t,next);
        update(t.id,value);
      }
    }
    if(byTask)changes=[...changes,['meta',documentKey,{version:1,byTask}]];
    return {changes,check};
  }
  return {resolve,accept,batch,draftBasis};
})();
function actionBatch(changes,check){return actionState.batch(changes,check);}
