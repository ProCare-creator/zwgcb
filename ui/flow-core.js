// All identifiers below refer to one edition of one account. A task is a day action.
const flowCore=(()=>{
  const find=(rows,id)=>rows?.find(x=>x.id===id);
  const active=s=>s&&!['已取消','已完成','搁置'].includes(s.state);
  function phase(t,now=Date.now()){
    if(t.done)return '已完成';
    if(t.cancelled)return t.rule?'已跳过':'已撤下';
    if(t.forward)return '已转后续';
    if(t.held)return '已搁置';
    if(t.id===S.meta.timer?.taskId)return '进行中';
    if(t.pending)return '待补结果';
    if(typeof interruptPending==='function'&&interruptPending(t.id))return '已暂停';
    if(t.outcome==='完成了一部分')return '部分完成';
    if(!t.started){
      const times=planTimeAll(t);
      if(times.length&&times.every(s=>end(s)<now)&&!facts(null,linked([t])).ms)return '待确认';
    }
    return '待执行';
  }
  function counts(tasks){
    const groups=new Map();
    for(const t of tasks){
      const key=phase(t);
      if(!groups.has(key))groups.set(key,[]);
      groups.get(key).push(t);
    }
    const group=k=>groups.get(k)||[];
    const text=['待执行','待补结果','进行中','已暂停','部分完成','待确认'].filter((k,i)=>i<2||groups.has(k)).map(k=>k+' '+group(k).length+' 件').join(' · ');
    return {text,group};
  }
  const usable=t=>planTimeOpen(t)&&!t.pending;
  const scheduled=(b,id,d=dayKey())=>b.tasks.some(t=>t.source===id&&t.day>=d&&usable(t));
  const startOf=(date,row)=>tlInstant(date+'T'+row.start)+(row.offsetMs||0);
  const stamp=(date,row)=>[startOf(date,row),tlInstant(date+'T'+row.end)];
  const end=s=>tlInstant(s.date+'T'+s.start)+s.minutes*60000;
  const belongs=(d,start)=>start<'04:00'?addDays(d,-1):d;
  const range=(d,n)=>Array.from({length:n},(_,i)=>addDays(d,i));
  // Deadlines use civil time. A date-only limit is an exclusive midnight.
  const outstanding=x=>x&&!['已取消','已完成'].includes(x.state);
  function deadline(x,now=Date.now()){
    if(!x?.due)return null;
    const limit=tlInstant(x.clock?x.due+'T'+x.clock:addDays(x.due,1)+'T00:00');
    if(!Number.isFinite(limit))return null;
    return {limit,state:now<limit?'尚未截止':now===limit&&x.clock?'已到截止时间':'已逾期'};
  }
  function conflict(x,t,windows,now=Date.now()){
    const due=deadline(x,now);
    if(!due||!outstanding(x))return [];
    const prefix='「'+x.title+'」截止 '+x.due+' '+(x.clock||'当天结束')+' · '+t.title+' ';
    const late=windows.filter(w=>w.end>due.limit).map(w=>prefix+w.label+'，晚于截止 '+tlSpent(w.end-due.limit));
    if(late.length)return late;
    if(due.state!=='尚未截止')return [prefix+due.state];
    if(!windows.length&&tlInstant(t.day+'T04:00')>=due.limit)return [prefix+t.day+' 当天已无法按时完成'];
    return [];
  }
  // Inspect the proposed transaction, including both halves of midnight spans.
  function scheduleRisks(changes){
    const old=S.meta.planning;
    const b=changes.find(([c,k])=>c==='meta'&&k==='planning')?.[2]||old;
    if(!b?.sources?.length||!changes.some(([c,k])=>c==='days'||c==='meta'&&k==='planning'))return [];
    const days=new Map(changes.filter(([c])=>c==='days').map(([,k,v])=>[k,v]));
    const prior=new Map((old?.tasks||[]).map(t=>[t.id,t]));
    const sources=new Map(b.sources.map(x=>[x.id,x]));
    const altered=new Set(b.sources.filter(x=>{
      const prev=find(old?.sources,x.id);
      return prev&&(prev.due!==x.due||prev.clock!==x.clock);
    }).map(x=>x.id));
    const touched=new Set();
    const signature=p=>[p.taskId,p.start,p.end,p.spanId].join('/');
    for(const [date,day] of days){
      const before=new Map((S.days[date]?.plan||[]).map(p=>[p.id,signature(p)]));
      for(const p of day?.plan||[])if(p.taskId&&signature(p)!==before.get(p.id))touched.add(p.taskId);
    }
    const risks=[];
    for(const t of b.tasks){
      const x=sources.get(t.source),prev=prior.get(t.id);
      if(!x?.due||!planTimeOpen(t))continue;
      if(!touched.has(t.id)&&!altered.has(x.id)&&prev?.source===t.source&&prev.day===t.day&&planTimeOpen(prev)&&
         prev.continuations?.length===t.continuations?.length)continue;
      const groups=new Map();
      for(const date of [t.day,addDays(t.day,1)]){
        const rows=(days.has(date)?days.get(date):S.days[date])?.plan||[];
        for(const p of rows)if(p.taskId===t.id){
          const key=p.spanId||p.id;
          const start=groups.get(key)?.start||date+' '+p.start;
          groups.set(key,{start,end:tlInstant(date+'T'+p.end),label:start+' 至 '+date+' '+p.end});
        }
      }
      risks.push(...conflict(x,t,[...groups.values()]));
    }
    return risks;
  }
  function rows(days=S.days){
    return Object.entries(days).flatMap(([date,d])=>[...d.tl||[],...d.tlShort||[]].map(row=>({date,row})));
  }
  function merged(raw){
    const spans=[];
    for(const [a,b] of raw.sort((x,y)=>x[0]-y[0])){
      if(!(b>a))continue;
      const last=spans.at(-1);
      if(last&&a<=last[1])last[1]=Math.max(last[1],b);
      else spans.push([a,b]);
    }
    return spans.reduce((sum,[a,b])=>sum+b-a,0);
  }
  function facts(day,match=()=>true,until=day,civil=false){
    const edge=civil?'T00:00':'T04:00';
    const left=day?tlInstant(day+edge):-Infinity,right=until?tlInstant(addDays(until,1)+edge):Infinity;
    const spans=[];let short=0,total=0;
    for(const {date,row:r} of rows()){
      if(!match(r))continue;
      if(!r.end&&!tlPrecise(r)){
        const key=civil||!r.start?date:belongs(date,r.start);
        if((!day||key>=day)&&(!until||key<=until))short+=tlRowMs(r);
        continue;
      }
      const a=tlPrecise(r)?Date.parse(r.startISO):startOf(date,r);
      const x=Math.max(left,a),y=Math.min(right,a+tlRowMs(r));
      if(y>x){spans.push([x,y]);total+=y-x}
    }
    const ms=merged(spans);
    return {ms:ms+short,overlap:total>ms,overlapMs:total-ms,unknownMs:short};
  }
  function linked(tasks){
    const ids=new Set(tasks.map(t=>t.id)),plans=new Set();
    for(const d of Object.values(S.days))for(const p of d.plan||[])if(ids.has(p.taskId))plans.add(p.id);
    return r=>r.taskId?ids.has(r.taskId):plans.has(r.planId);
  }
  function explain(f){
    return (f.overlap?' · 重叠 '+tlSpent(f.overlapMs)+' 已去重':'')+
      (f.unknownMs?' · 旧记录 '+tlSpent(f.unknownMs)+' 无精确起止，单独计入':'');
  }
  function compare(t){
    const original=[],current=[],versions=t.versions||[],first=versions[0];
    let unknown=false,seen=false,timed=false;
    for(const {date,row:r} of rows()){
      if(r.taskId!==t.id)continue;
      const a=tlPrecise(r)?Date.parse(r.startISO):startOf(date,r),z=a+tlRowMs(r);
      const at=versions.filter(v=>v.at<=a).at(-1);
      if(!at||!r.end&&!tlPrecise(r)){unknown=true;continue}
      seen=true;timed||=at.slots.length>0;
      for(const [v,out] of [[first,original],[at,current]])for(const p of v.slots){
        const [l,h]=stamp(p.date,p);out.push([Math.max(l,a),Math.min(h,z)]);
      }
    }
    const display=x=>!seen||unknown?'无法比较':tlSpent(merged(x));
    return {original:!first||first.missing?'原定缺失':first.slots.length?display(original):'最初未定时',current:seen&&!unknown&&!timed?'当时未定时':display(current)};
  }
  // Capture only committed versions, including edits made on the axis or by reflow.
  function batch(changes){
    const planning=changes.find(([c,k])=>c==='meta'&&k==='planning'),timer=changes.find(([c,k])=>c==='meta'&&k==='timer');
    const old=S.meta.planning,prev=S.meta.timer||(changes.some(([c,k])=>c==='meta'&&k==='pendingTimer')&&S.meta.pendingTimer?.timer);
    const days=new Map(changes.filter(([c])=>c==='days').map(([,k,v])=>[k,v]));
    const same=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
    if(!planning&&!timer&&![...days].some(([k,d])=>['plan','tl','tlShort'].some(p=>!same(d?.[p],S.days[k]?.[p]))))return;
    const b=clone(planning?planning[2]:old);
    if(planning)planning[2]=b;
    if(!b?.tasks)return;
    const prior=new Map(old?.tasks?.map(t=>[t.id,t]));
    const snapshot=(t,updates)=>({day:t.day,title:t.title,place:t.placeName||'',places:t.places||[],estimate:t.estimate||'',
      slots:[t.day,addDays(t.day,1)].flatMap(date=>((updates?.has(date)?updates.get(date):S.days[date])?.plan||[])
        .filter(p=>p.taskId===t.id).map(p=>({...p,date})))});
    const recorded=new Set(),removed=new Set(),activeTimer=timer?timer[2]:S.meta.timer;
    for(const date of days.keys()){
      const before=S.days[date];
      for(const r of [...before?.tl||[],...before?.tlShort||[]])if(r.taskId)removed.add(r.taskId);
    }
    const docs={...S.days,...Object.fromEntries(days)};
    const owners=new Map();
    for(const d of Object.values(docs))for(const p of d?.plan||[])if(p.taskId)owners.set(p.id,p.taskId);
    for(const d of Object.values(docs)){
      for(const r of [...d?.tl||[],...d?.tlShort||[]])if(tlRowMs(r)>0)recorded.add(r.taskId||owners.get(r.planId));
    }
    const progress=new Set();
    for(const t of b.tasks){
      const was=prior.get(t.id),now=snapshot(t,days);
      if(!was||!same(snapshot(was),now)){
        if(was&&t.rule&&was.rule===t.rule)t.exception=true;
        t.versions=[...was?.versions||[],{...now,at:Date.now(),missing:!!was&&!was.versions}];
      }
      if(timer&&timer[2]?.taskId===t.id)t.pending=false;
      if(timer&&prev?.taskId===t.id&&timer[2]?.taskId!==t.id){
        t.pending=!changes.some(([c,k])=>c==='meta'&&k==='interruptions');
        if(t.pending&&b.choice?.id===t.id)delete b.choice;
      }
      const worked=recorded.has(t.id)||activeTimer?.taskId===t.id;
      if(worked)t.started=true;
      else if(t.started&&!t.done&&!t.outcome&&!t.feedback&&!t.resultLog?.length&&!S.meta.interruptions?.byTask?.[t.id]?.length){
        if(removed.has(t.id)||prev?.taskId===t.id&&timer)t.started=false;
      }
      if(worked||t.done||t.feedback||t.outcome==='完成了一部分')progress.add(t.source);
      if(!planTimeOpen(t)&&b.primary?.[t.day]===t.id)delete b.primary[t.day];
    }
    for(const src of b.sources||[]){
      if(!active(src))continue;
      if(progress.has(src.id)&&src.state==='未开始'){src.state='推进中';src.derivedProgress=true}
      else if(!progress.has(src.id)&&src.derivedProgress){src.state='未开始';delete src.derivedProgress}
    }
    // A pre-flow timer can be stopped before the user has created any sources or rules.
    // Mark the committed change without inventing collections or upgrading dangling legacy links.
    const timerOnly=b.sources===undefined&&b.rules===undefined&&!b.tasks.some(t=>t.source||t.rule);
    if((planning||!same(b,old))&&(timerOnly||b.sources&&b.rules))b.flowVersion=1;
    if(!planning&&!same(b,old))changes.push(['meta','planning',b]);
  }
  function create(b,d,src={},extra={}){
    if(!validDate(d))throw Error('请确认日期');
    const t={id:newId(),day:d,createdAt:Date.now(),title:src.title,source:src.id||'',sourceTitle:src.title||'',
      ...Object.fromEntries(['places','placeId','placeName','items','estimate','criteria','focusId','first','before','arrival','mini','when','uncertain'].filter(k=>src[k]!=null).map(k=>[k,clone(src[k])])),...extra};
    if(t.rule){t.directionId=src.directionId||'';t.stage=src.stage||''}
    if(!t.title?.trim())throw Error('请写下要做的事');
    b.tasks.push(t);return t;
  }
  function occurrence(rule,d){
    if(d<rule.start||rule.until&&d>rule.until||rule.paused)return '';
    const weekday=(parse(d).getDay()+6)%7+1;
    if(rule.mode==='quota'||rule.mode==='budget')return '';
    if(rule.mode==='month'){
      if(+d.slice(-2)!==+rule.month&&!(rule.last&&+d.slice(-2)<+rule.month&&addDays(d,1).endsWith('-01')))return '';
    }else if(rule.mode==='work'?weekday>5:rule.mode!=='daily'&&!rule.days.includes(String(weekday)))return '';
    const w=Math.round((parse(weekStart(d))-parse(weekStart(rule.start)))/604800000);
    return rule.mode==='cycle'&&w%rule.period===0&&rule.alt||rule.title;
  }
  function generate(b,dates){
    const seen=new Set(b.tasks.filter(t=>t.origin).map(t=>(t.series||t.rule)+'/'+t.origin));
    let added=0;
    for(const r of b.rules||[])for(const d of dates){
      const title=occurrence(r,d),key=(r.series||r.id)+'/'+d;
      if(!title||seen.has(key))continue;
      seen.add(key);added++;
      create(b,d,{...r,id:''},{title,rule:r.id,origin:d,series:r.series||r.id,instance:newId()});
    }
    return added;
  }
  function quota(b,r,d,today=dayKey()){
    const ws=weekStart(d),done=new Set(),waiting=new Set();
    for(const t of b.tasks.filter(t=>t.series===(r.series||r.id))){
      const key=t.instance||t.id;
      if(t.done&&weekStart(t.finishedDay||t.day)===ws)done.add(key);
      if(usable(t)&&t.day>=today&&weekStart(t.day)===ws)waiting.add(key);
    }
    for(const k of done)waiting.delete(k);
    return {done:done.size,pending:waiting.size,allocate:Math.max(0,r.count-done.size-waiting.size),remaining:Math.max(0,r.count-done.size)};
  }
  return {phase,counts,deadline,conflict,scheduleRisks,outstanding,active,usable,scheduled,range,rows,facts,linked,explain,compare,create,batch,generate,quota,occurrence,end,belongs};
})();
