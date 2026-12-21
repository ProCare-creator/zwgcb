
// Only retain the most recent version arranged in advance. Never derive yesterday's
// intention from today's primary (which changes when a task is finished).
function rememberPreparedPlans(changes){
  const target=changes.find(([c,k])=>c==='meta'&&k==='planning');
  const prior=S.meta.planning||{};
  if(!target&&!changes.some(([c,k,d])=>c==='days'&&JSON.stringify(S.days[k]?.plan)!==JSON.stringify(d?.plan)))return;
  const b=target?target[2]:{...prior},today=dayKey();
  if(!b?.tasks)return;
  const projected=new Map(changes.filter(r=>r[0]==='days').map(r=>[r[1],r[2]]));
  const days=new Set([...b.tasks,...prior.tasks||[]].map(t=>t.day).filter(k=>k>today));
  const summary=(book,k,rows)=>({
    primary:book.primary?.[k]||'',
    tasks:(book.tasks||[]).filter(t=>t.day===k&&!t.cancelled&&!t.done&&!t.forward&&!t.held).map(t=>{
      const parts=[k,addDays(k,1)].flatMap(date=>((rows.has(date)?rows.get(date):S.days[date])?.plan||[]).filter(r=>r.taskId===t.id));
      return {id:t.id,title:t.title,slot:parts.length?parts.map(p=>p.start+'–'+p.end).join('、'):'',first:t.first||''};
    })
  });
  for(const k of days){
    const now=summary(b,k,projected);
    if(JSON.stringify(now)===JSON.stringify(summary(prior,k,new Map())))continue;
    if(!target&&!changes.some(r=>r[0]==='meta'&&r[1]==='planning'))changes.push(['meta','planning',b]);
    b.prepared={...b.prepared};
    if(now.tasks.length)b.prepared[k]={...now,at:Date.now()};
    else delete b.prepared[k];
    if(!Object.keys(b.prepared).length)delete b.prepared;
  }
}
function dayMaterials(k,d){
  if(k>dayKey())return '';
  const book=S.meta.planning||{},tasks=(book.tasks||[]).filter(t=>t.day===k);
  const moves=(book.moves||[]).filter(m=>m.from===k);
  const logs=(S.meta.reflows?.records||[]).filter(r=>r.day===k);
  const prepared=book.prepared?.[k],prior=S.meta.reflows?.original?.[k];
  const before=prepared?.tasks||prior?.tasks||[];
  const notes=Object.values(S.meta.interruptions?.byTask||{}).flat().filter(n=>n.at&&dayKey(new Date(n.at))===k);
  const rows=[...d.tl||[],...d.tlShort||[]],ms=typeof flowCore==='undefined'?rows.reduce((a,r)=>a+tlRowMs(r),0):flowCore.facts(k).ms;
  const spent=id=>typeof flowCore!=='undefined'?flowCore.facts(k,flowCore.linked([{id}])).ms:rows.filter(r=>r.taskId===id).reduce((a,r)=>a+tlRowMs(r),0);
  const hyps=Object.values(S.hyps).filter(h=>h.created===k||h.ev?.some(e=>e.date===k));
  let designs=[],designIssue=false;
  try{if(checklist)designs=checklist.model.rules(checklist.model.current()).filter(x=>x.createdAt&&dayKey(new Date(x.createdAt))===k);}
  catch{designIssue=true;}
  const trips=S.meta.tripHistory?.trips?.some(t=>t.day===k);
  if(!(trips||designIssue||tasks.length||moves.length||notes.length||logs.length||hyps.length||designs.length||before.length||ms))return '';
  const line=(tag,content)=>'<p><small>'+esc(tag)+'</small><span>'+esc(content)+'</span></p>';
  const primary=prepared?.primary||book.primary?.[k];
  let s='';
  if(before.length){
    s+='<h3>'+(prepared?'提前安排 · '+md(dayKey(new Date(prepared.at)))+' '+hm(prepared.at):'首次重排前')+'</h3>';
    for(const t of before.slice().sort((a,b)=>(a.slot||'99').localeCompare(b.slot||'99'))){
      const parts=(prior?.parts||[]).filter(p=>p.row.taskId===t.id);
      const slot=prepared?t.slot:parts.length?parts[0].row.start+'–'+parts.at(-1).row.end:'';
      s+=line(slot||'未定时',(t.id===prepared?.primary?'最重要 · ':'')+t.title);
    }
  }
  if(tasks.length||moves.length){
    s+='<h3>完成与去向</h3>';
    for(const t of tasks){
      const time=spent(t.id);
      if(typeof flowCore!=='undefined'&&t.versions){
        const match=flowCore.compare(t);
        s+=line(t.title,[t.outcome,t.feedback,t.next,'原时段内 '+match.original,'调整后时段内 '+match.current].filter(Boolean).join(' · '));
      }
      s+=line(t.done?'已完成':t.forward?'已转后续':t.pending?'待补结果':t.held?'搁置':t.cancelled?'已撤下':(d.plan||[]).some(r=>r.taskId===t.id&&r.flex===false)?'未标完成':'未完成',(!prepared&&t.id===primary?'当前重点 · ':'')+t.title+(time?' · '+tlSpent(time):''));
    }
    for(const m of moves)s+=line('已改期',m.title+' → '+md(m.to)+(m.at?' · '+hm(m.at)+' 调整':'')+(spent(m.id)?' · '+tlSpent(spent(m.id)):''));
  }
  if(notes.length||logs.length)s+='<h3>中断与调整</h3>';
  for(const n of notes){
    const title=(book.tasks||[]).find(t=>t.id===n.taskId)?.title||'当时的任务';
    const status={pending:'待继续',resumed:(n.closedAt?(dayKey(new Date(n.closedAt))===k?'':md(dayKey(new Date(n.closedAt)))+' ')+hm(n.closedAt)+' ':'')+'已继续',done:'已完成',cancelled:'已取消',replaced:'已更新'}[n.status]||'已结束等待';
    s+=line(hm(n.at)+' 中断',title+' · '+status+(n.note?'\n'+n.note:''));
  }
  for(const log of logs){
    s+=line(hm(log.at)+' 调整',(log.rows||[]).filter(r=>r.changed).map(r=>r.title+'　'+(r.before||'未定时')+' → '+(r.after||'暂不安排')).join('\n')+(log.undoneAt?'\n'+hm(log.undoneAt)+' 已撤销':''));
  }
  if(hyps.length||designs.length)s+='<h3>假设、证据与提醒</h3>';
  for(const h of hyps){
    s+=line('当前假设',hypText(h));
    for(const e of h.ev||[])if(e.date===k)s+=line(e.kind==='sup'?'支持':'反例',evidenceNote(e));
  }
  if(designIssue)s+=line('提示','暂时读不到清单，其他记录仍可查看。');
  for(const x of designs)s+=line('新增提醒',x.name+(x.off||x.sceneOff?'（已停用）':''));
  s+='<div class="trace-links">'+(trips?'<button type="button" data-trip-history="'+esc(k)+'">当日出行 ›</button>':'')+'<a href="#tl?date='+k+'">查看时序 ›</a>'+(hyps.length?'<a href="#hyps">假设 ›</a>':'')+(designs.length?'<a href="#design">设计 ›</a>':'')+'</div>';
  return '<details class="trace-day"'+disclosureAttrs('trace:'+k)+'><summary>计划与实际<span>'+(ms?'已记 '+tlSpent(ms)+(typeof flowCore==='undefined'?'':flowCore.explain(flowCore.facts(k))):'展开回看')+'</span></summary><div>'+s+'<small>计划与投入按凌晨 4 点分日。未记录的时间不代表没有行动。</small></div></details>';
}
