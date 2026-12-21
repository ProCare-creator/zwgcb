// 日程只是计划，不把经过的钟点当作完成记录。所有预览均只读。
// 以业务日 04:00 为原点显示分钟，实际写入时再拆回自然日。
const reflow=(()=>{
  const tickets=new WeakMap();
  let busy=false;
  const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  const minute=clock=>{const n=tlMinute(clock);return n<240?n+1200:n-240;};
  const clock=n=>tlClock(((n+240)%1440+1440)%1440);
  const dayOf=(day,n)=>addDays(day,Math.floor((n+240)/1440));
  const textRange=(a,b)=>clock(a)+'–'+clock(b);
  const overlap=(a,b)=>a.a<b.b&&b.a<a.b;
  const key=(date,id)=>JSON.stringify([date,id]);
  const spanTitle=span=>span.label||tlCat(span.cat).name||'时序安排';
  const tasksNow=()=>S.meta.planning?.tasks||[];
  const records=()=>S.meta.reflows?.records||[];
  const find=(a,id)=>a.find(x=>x.id===id);
  const amount=(a,b,blocks)=>{
    let cursor=a,total=0;
    for(const x of blocks.slice().sort((u,v)=>u.a-v.a)){
      if(cursor>=b)break;
      if(x.a>cursor)total+=Math.min(x.a,b)-cursor;
      cursor=Math.max(cursor,x.b);
    }
    return total+Math.max(0,b-cursor);
  };
  const dateSet=day=>[-1,0,1,2].map(n=>addDays(day,n));
  const preconditions=day=>[
    ...dateSet(day).map(d=>['days',d,S.days[d]]),
    ...['timer','planning','reflows',checklistKey,'tripHistory'].map(k=>['meta',k,S.meta[k]])
  ];

  // 日程保留的是原事实。是否还要为它留空，单独按任务、时段来源和计时状态判断。
  const running=(slot,id)=>!!S.meta.timer&&(
    !!id&&id===S.meta.timer.taskId||
    !!S.meta.timer.planId&&(slot?.id===S.meta.timer.planId||slot?.parts?.some(p=>p.row.id===S.meta.timer.planId)));
  const flexible=slot=>!!slot&&slot.flex===true&&(!slot.parts||(
    (!slot.spanId||slot.parts.length===2)&&slot.parts.every(p=>p.row.flex===true)));
  const occupies=row=>reserved(row,row?.taskId?find(tasksNow(),row.taskId):null);
  function reserved(row,task){
    if(!row)return false;
    if(running(row,row.taskId)||!task||planTimeOpen(task))return true;
    // 取消任务释放任务产生的时段。独立建立的活动保留其自身约束。
    if(task.cancelled)return !!row.src&&row.src!=='task'&&!flexible(row);
    return !flexible(row);
  }
  function context(until,day=dayKey()){
    const time=new Date(),now=hm(time),at=minute(now);
    const tasksById=new Map(tasksNow().map(t=>[t.id,t]));
    const counts=new Map();

    const dates=dateSet(day),spans=[],actual=[],seen=new Set(),tasks=[],fixed=[];
    const book=S.meta.planning||{};
    const cutoff=until==='04:00'?1440:until?minute(until):null;
    const errors=[];
    if(until && (!Number.isInteger(cutoff)||cutoff<=at||cutoff>1440))errors.push('请填写当前时刻之后、本记录日结束前的时间。');
    for(let i=0;i<dates.length;i++){
      const date=dates[i],offset=(i-1)*1440-240;
      for(const row of S.days[date]?.tl||[]){
        // 真实投入独立保存。回拨前已经结束的计时不会再次占用回拨后的同名钟点。
        if(row.endISO&&Date.parse(row.endISO)<=+time)continue;
        const a=offset+tlMinute(row.start),b=offset+tlMinute(row.end);
        if(b>a)actual.push({a,b,title:row.label||'已记录的实际时段'});
      }
      for(const row of planTimeRows(date)){
        const slot=planTimeSpan(date,row);
        const k=key(slot.date,slot.id);
        if(seen.has(k))continue;
        seen.add(k);
        const first=slot.parts[0],last=slot.parts.at(-1);
        if(!dates.includes(first.date))continue;
        const a=(dates.indexOf(first.date)-1)*1440-240+tlMinute(first.row.start),b=a+slot.minutes;
        if(!Number.isInteger(a)||!Number.isInteger(b)||b<=a)continue;
        const task=tasksById.get(slot.taskId);
        const title=task&&planTimeOpen(task)?task.title:slot.label||task?.title||spanTitle(slot);
        if(slot.taskId)counts.set(slot.taskId,(counts.get(slot.taskId)||0)+1);
        spans.push({a,b,slot,task,title,occupied:reserved(slot,task),date:first.date,
          endDate:last.row.end==='24:00'?addDays(last.date,1):last.date});
      }
    }
    spans.sort((x,y)=>x.a-y.a);
    const choices=[],occupied=spans.filter(s=>s.occupied);
    function add(task,x){
      const slot=x?.slot,taskId=task?.id||'';
      const id=taskId&&counts.get(taskId)===1||!slot?taskId:'slot:'+slot.id;
      const title=x?.title||task.title;
      const basic={id,title,taskId,label:slot?.label||'',date:x?.date||day,endDate:x?.endDate||day,
        start:slot?.start||'',end:slot?.end||'',minutes:slot?.minutes||0,primary:!!taskId&&book.primary?.[day]===taskId};
      const locked=!!slot&&!flexible(slot);
      const live=running(slot,taskId);
      const blocked=task&&(!planTimeOpen(task)||task.started||task.pending||task.outcome||typeof flowCore!=='undefined'&&planTimeStats(task).elapsedMs)||live||locked||
        slot && (x.a<0||x.a>=1440||x.b>1440||slot.taskId&&!task)||
        task && (task.day!==day||counts.get(taskId)>1);
      if(blocked){
        if(x&&x.b>at&&x.a<1440){
          const why=live?'计时中':locked?'固定安排':'保留原安排';
          fixed.push({...basic,flex:false,why,active:x.a<=at});
        }
        return;
      }
      const row={...basic,flex:true,why:slot?'':'尚无时长'};
      choices.push({task,x,row});tasks.push(row);
    }
    for(const x of occupied){
      if(x.a>=1440||x.b<=0)continue;
      add(x.task,x);
    }
    for(const t of tasksNow()){
      if(t.day!==day||!planTimeOpen(t)||counts.has(t.id))continue;
      add(t,null);
    }
    tasks.sort((a,b)=>Number(b.primary)-Number(a.primary));
    const next=fixed[0]||null,gap=next?next.active?0:Math.max(0,minute(next.start)-at):null;
    const available=until&&!errors.length?amount(at,cutoff,[...occupied,...actual]):null;
    return {day,at,spans,occupied,actual,choices,cutoff,output:{day,now,next,gap,available,fixed,tasks,errors}};
  }
  const info=(until='')=>context(until).output;

  function conflict(day,x,y,direct=false){
    const a=Math.max(x.a,y.a),b=Math.min(x.b,y.b),d=dayOf(day,a);
    const date=d===day?'':d.slice(5,7)+'月'+d.slice(8)+'日 ';
    return '「'+x.title+'」与「'+y.title+'」在 '+date+textRange(a,b)+' 重叠 '+(b-a)+' 分钟。'+
      (direct?'请先调整其中一个时段。':'请返回修改时间，或保留其中一项的原安排。');
  }

  // 计划页直接改期、恢复任务也要核对目标日期，不能绕过重排入口的冲突检查。
  function checkTarget(task,slot,date,restoring){
    if(!slot)return [];
    const checks=dateSet(date).map(d=>['days',d,S.days[d]]);
    const ctx=context('',date),a=minute(slot.start);
    const target={title:task.title,a,b:a+slot.minutes};
    if(restoring&&task.done&&reserved(slot,task))return checks;
    for(const x of ctx.occupied){
      if(x.slot.id===slot.id&&x.date===slot.date){
        if(restoring&&task.cancelled&&(x.slot.taskId&&x.slot.taskId!==task.id||
          x.slot.start!==slot.start||x.slot.end!==slot.end||x.slot.label!==slot.label))
          throw Error('「'+task.title+'」原先关联的时段已修改，请先核对时序。');
        continue;
      }
      if(overlap(target,x))throw Error(conflict(date,target,x,true));
    }
    if(!restoring)for(const x of ctx.actual){
      if(overlap(target,x))throw Error(conflict(date,target,x,true));
    }
    return checks;
  }
  function checkMove(task,day){
    return task.day===day?[]:checkTarget(task,planTimeRead(task),day,false);
  }
  function checkRestore(task){
    if(!task.done&&!task.cancelled)return [];
    return checkTarget(task,task.cancelled?task.savedSlot:planTimeRead(task),task.day,true);
  }

  // 只选一个连续窗口，绝不把零碎分钟拼成一次专注。
  function space(a,end,n,blocks){
    for(const x of blocks.slice().sort((u,v)=>u.a-v.a)){
      if(x.b<=a)continue;
      if(a+n<=x.a)break;
      a=x.b;
    }
    return a+n<=end?a:null;
  }
  function choose(ctx,edits){
    const {output,at,choices,cutoff,occupied,actual}=ctx;
    const {errors}=output;
    const moves=[];
    for(const id of Object.keys(edits)){
      if(edits[id]?.mode!=='keep'&&!choices.some(c=>c.row.id===id))errors.push('有任务或安排已经变化，请重新选择。');
    }
    for(const c of choices){
      const {x,row}=c,e=edits[row.id]||{},mode=e.mode||'keep';
      const before=x?textRange(x.a,x.b):'未定时间';
      const out={id:row.id,taskId:row.taskId,title:row.title,before,after:before,mode,reason:'',changed:false,
        outcome:x?'kept':'unscheduled',beforeLabel:row.label,label:row.label||row.title,
        oldMinutes:row.minutes,minutes:row.minutes};
      const m={...c,out,mode};
      const fail=message=>{
        out.reason=message;out.outcome='failed';m.failed=true;
        errors.push('「'+row.title+'」'+message);
      };
      moves.push(m);
      if(mode==='keep')continue;
      if(mode==='hold'){
        if(x){out.after='暂时搁置';out.changed=true;out.minutes=0;out.outcome='held';}
        else out.reason='原本就没有安排时段。';
        continue;
      }
      if(mode==='tomorrow'){
        if(x)m.to={a:x.a+1440,b:x.b+1440};
        out.after=x?'明天 '+before:'明天 · 未定时间';out.changed=true;out.outcome='tomorrow';
        continue;
      }
      if(mode!=='fit'){fail('请重新选择调整方式。');continue;}
      const n=Number(e.minutes??row.minutes);
      if(!Number.isInteger(n)||n<1||n>1440){fail('请填写这次想投入的分钟数。');continue;}
      const label=String(e.label||'').trim();
      if(label.length>160){fail('请把行动说明缩短至 160 字以内。');continue;}
      m.name=label||row.label||row.title;
      m.n=n;out.requestedMinutes=n;
      if(e.start){
        const a=minute(e.start);
        if(!Number.isInteger(a)||a<at||e.start==='24:00'){fail('开始时间已过，请换一个起点。');continue;}
        if(a+n>(cutoff??1440)){fail('超出了可安排的时间范围。');continue;}
        m.to={a,b:a+n};
      }else if(!cutoff){
        if(x&&x.a>=at&&n<=row.minutes)m.to={a:x.a,b:x.a+n};
        else fail('请指定开始时间，或先设定最晚结束时间。');
      }else m.auto=true;
    }

    // 先放回保留项和手选时间，再按重点寻找连续空档。每次重试至少多保留一个原窗口。
    const auto=moves.filter(m=>m.auto).sort((x,y)=>Number(y.row.primary)-Number(x.row.primary));
    const explicit=moves.filter(m=>!m.auto&&m.to);
    let retained;
    for(let pass=0;pass<=auto.length;pass++){
      const released=new Set(moves.filter(m=>!m.failed&&m.mode!=='keep').map(m=>m.x));
      retained=[...actual,...occupied.filter(x=>!released.has(x))];
      const taken=[...retained,...explicit.map(m=>m.to)];
      let retry=false;
      for(const m of auto){
        if(m.failed)continue;
        const a=space(at,cutoff,m.n,taken);
        if(a===null){
          m.failed=true;m.to=null;m.out.outcome='failed';
          m.out.reason='没有足够的连续空档来安排 '+m.n+' 分钟，'+(m.x?'仍按 '+m.out.before+' 进行。':'仍未安排时间。');
          if(m.x){retry=true;break;}
          continue;
        }
        m.to={a,b:a+m.n};
        taken.push(m.to);
      }
      if(!retry)break;
    }

    // 对最终候选整体判交。只查时间确实变动的窗口，历史既存重叠不必为了改别的事而清除。
    const targets=moves.filter(m=>m.to).map(m=>({...m.to,title:m.row.title,move:m,
      relocated:!m.x||m.to.a!==m.x.a||m.to.b!==m.x.b}));
    const collisions=[];
    const check=(x,y)=>{
      if(!overlap(x,y))return;
      const message=conflict(ctx.day,x,y);
      errors.push(message);
      collisions.push({first:x.title,second:y.title,start:clock(Math.max(x.a,y.a)),end:clock(Math.min(x.b,y.b)),
        minutes:Math.min(x.b,y.b)-Math.max(x.a,y.a)});
      for(const side of [x,y]){
        if(!side.relocated)continue;
        const {move:m}=side;
        m.failed=true;
        Object.assign(m.out,{outcome:'failed',reason:'时间冲突，请返回修改。',changed:false,after:m.out.before});
      }
    };
    for(let i=0;i<targets.length;i++){
      const x=targets[i];
      if(x.relocated)for(const y of retained)check(x,y);
      for(let j=0;j<i;j++){
        if(x.relocated||targets[j].relocated)check(targets[j],x);
      }
    }
    for(const m of moves){
      if(m.mode!=='fit'||!m.to||m.failed)continue;
      const {out,to,x}=m;
      out.after=textRange(to.a,to.b);out.minutes=m.n;out.label=m.name;
      out.changed=!x||x.a!==to.a||x.b!==to.b||m.name!==(m.row.label||m.row.title);
      if(out.changed)out.outcome='adjusted';
    }
    const rows=moves.map(m=>m.out);
    return {moves,result:{...output,rows,collisions,changed:rows.filter(r=>r.changed).length}};
  }
  function preview(options={}){
    const ctx=context(options.until||'');
    const {moves,result}=choose(ctx,options.edits||{});
    if(typeof flowCore!=='undefined')result.risks=moves.flatMap(m=>{
      if(!m.task||!m.out.changed)return [];
      const x=S.meta.planning?.sources?.find(x=>x.id===m.task.source);
      const windows=m.to?[{end:tlInstant(dayOf(ctx.day,m.to.b)+'T'+clock(m.to.b)),label:dayOf(ctx.day,m.to.a)+' '+textRange(m.to.a,m.to.b)}]:[];
      return flowCore.conflict(x,{...m.task,day:m.mode==='tomorrow'?addDays(ctx.day,1):ctx.day},windows);
    });
    tickets.set(result,{ctx,moves,options:clone(options),snapshot:JSON.stringify(preconditions(ctx.day)),review:JSON.stringify(result)});
    return result;
  }

  // 同一记录日内跨过整分本身不使预览失效。不允许把重算出的其他安排写入已确认的旧预览。
  function recheck(proposal,receipt){
    const {ctx,options}=receipt;
    const now=new Date(),at=minute(hm(now));
    if(dayKey(now)!==ctx.day)throw Error('已经切换记录日，请返回重新选择。');
    if(JSON.stringify(preconditions(ctx.day))!==receipt.snapshot)
      throw Error('相关任务、计时或日程已经变化，请返回核对后再预览。');
    let fresh=preview(options);
    if(!fresh.errors.length&&same(fresh.rows,proposal.rows))return;
    const missed=receipt.moves.filter(m=>m.mode==='fit'&&m.out.changed&&m.to&&m.to.a<at);
    const updated=clone(options);
    const late=missed.filter(m=>!!updated.edits[m.row.id].start);
    // 只在用户给出的时限内寻找替代方案。手工起点仍由用户确认，返回时也能继续修改。
    if(late.length&&ctx.cutoff>at){
      for(const m of late)updated.edits[m.row.id].start='';
      fresh=preview(updated);
      for(const m of late){
        const suggestion=tickets.get(fresh).moves.find(x=>x.row.id===m.row.id);
        if(suggestion?.to)updated.edits[m.row.id].start=clock(suggestion.to.a);
      }
      fresh=preview(updated);
    }
    const diff=missed[0]||receipt.moves.find(m=>!same(m.out,find(fresh.rows,m.row.id)));
    const suggestion=diff&&tickets.get(fresh).moves.find(m=>m.row.id===diff.row.id);
    let message;
    if(missed.length){
      message='「'+diff.row.title+'」原定 '+clock(diff.to.a)+' 开始，时间已过。'+
        (suggestion?.to?'现在可以从 '+clock(suggestion.to.a)+' 开始，请核对后再确认。':
          '请返回调整开始时间或时长。');
    }else{
      message=fresh.errors[0]||(diff?'「'+diff.row.title+'」的可用时间已变化，请核对新安排。':'可用时间已变化，请重新预览。');
    }
    tickets.delete(proposal);
    throw Object.assign(Error(message),{preview:fresh,options:updated});
  }
  // 写入前只复制真正被调整的行。spanId 和第二段行号尽量沿用。
  function partsFor(m,day){
    if(!m.to)return [];
    const source=m.x?.slot.parts||[],first=source[0]?.row;
    const a=m.to.a,b=m.to.b,date=dayOf(day,a);
    const cross=dayOf(day,b-1)!==date;
    const spanId=cross?(first?.spanId||newId()):null;
    const make=(index,start,end)=>{
      const prev=source[index]?.row||first;
      const row={...(prev||{cat:planTimeCat(),src:'task',flex:true,taskId:m.task.id,label:m.task.title}),
        id:source[index]?.row?.id||newId(),start,end};
      if(spanId)row.spanId=spanId;else delete row.spanId;
      if(m.name && m.name!==(m.row.label||m.row.title)){
        row.label=m.name;
        row.editedLabel=true;
      }
      return row;
    };
    const firstEnd=cross||clock(b)==='00:00'?'24:00':clock(b);
    const parts=[{date,row:make(0,clock(a),firstEnd)}];
    if(cross)parts.push({date:addDays(date,1),row:make(1,'00:00',clock(b))});
    return parts;
  }
  const history=()=>{
    const days=new Set();
    return records().slice().reverse().map(rec=>{
      const canUndo=!rec.undoneAt&&!days.has(rec.day);
      if(!rec.undoneAt)days.add(rec.day);
      return {...clone(rec),canUndo};
    });
  };
  function validStore(){
    if(journalChangedElsewhere||journalUnreadable)throw Error('浏览器里的记录已变化，请先刷新。');
    if(busy)throw Error('正在保存，请稍候。');
  }
  async function write(all,day){
    busy=true;
    try{await journalWrite(all,preconditions(day));}
    finally{busy=false;}
  }
  function primary(b,days){
    return Object.fromEntries(days.map(d=>[d,b.primary?.[d]||'']));
  }
  function repair(b,days){
    if(!b.primary)b.primary={};
    for(const date of days){
      const available=b.tasks.filter(t=>t.day===date&&!t.done&&!t.cancelled);
      const main=find(available,b.primary[date])||(b.flowVersion?null:available[0]);
      if(main)b.primary[date]=main.id;else delete b.primary[date];
    }
  }
  function capture(items,b,calendar,dates){
    return {
      tasks:items.filter(m=>!!m.task).map(m=>clone(find(b.tasks,m.task.id))),
      primary:primary(b,dates),
      parts:items.flatMap(m=>m.parts.map(p=>({...clone(p),index:calendar(p.date).findIndex(r=>r.id===p.row.id)}))),
      hadPlan:dates.map(date=>[date,Array.isArray(S.days[date]?.plan)])
    };
  }
  function changeset(){
    const touched=new Map();
    function get(date){
      if(!touched.has(date)){
        const doc=getDay(date);
        doc.plan=doc.plan||[];
        touched.set(date,doc);
      }
      return touched.get(date);
    }
    return {
      remove({date,row}){
        const d=get(date);
        d.plan=d.plan.filter(p=>p.id!==row.id);
      },
      insert({date,row,index}){
        const d=get(date);
        if(d.plan.some(p=>p.id===row.id))throw Error('有安排已改变，请刷新核对。');
        d.plan.splice(index??d.plan.length,0,clone(row));
      },
      rows(date){return touched.get(date)?.plan||planTimeRows(date);},
      batch(hadPlan=[]){
        const flags=new Map(hadPlan);
        return [...touched].map(([date,d])=>{
          if(flags.get(date)===false&&!d.plan.length)delete d.plan;
          return ['days',date,d];
        });
      }
    };
  }
  // 场景编号不足以区分同日两次出门或重复站次。这里只留受改期影响的
  // 物品及来源标识，撤销时依照当前模板和计划重新核对，不复制整张清单。
  const routeIds=s=>(s.outing?.route||[]).map(x=>[x.id,x.scene]);
  const itemBasis=x=>[x.name,[...x.owners].sort(),x.sources.map(r=>[r.taskId,r.day,r.placeId]).sort()];
  function packingMarks(model,s,ids){
    const affected=new Set((s.requirements||[]).filter(r=>ids.has(r.taskId)).map(r=>r.id));
    const checked=s.checked.filter(id=>affected.has(id)),skipped=s.skipped.filter(id=>affected.has(id));
    const decisions=(s.outing?.decisions||[]).filter(d=>affected.has(d.id));
    const rows=model.inventory(s).all,items=[];
    for(const id of new Set([...decisions.map(d=>d.id),...checked,...skipped])){
      const x=rows.get(id),choice=model.decision(s,id);
      if(x)items.push({id,basis:itemBasis(x),...(choice?{mode:choice.mode,scene:choice.scene}:{})});
    }
    return {scene:s.scene,tripCount:S.meta.tripHistory?.trips?.length||0,checked,skipped,route:routeIds(s),items};
  }
  function restorePacking(model,s,next,rec){
    const marks=rec.marks;
    if(!marks||s.trip||dayKey()!==rec.day||s.scene!==marks.scene||
       (S.meta.tripHistory?.trips?.length||0)!==marks.tripCount||!same(marks.route||[],routeIds(s)))return next;
    const kept=new Set(model.items(s).map(x=>x.id));
    const rows=model.inventory(next).all,valid=new Set();
    // 旧版调整记录只保存勾选。仅在没有新的出行选择时沿用原恢复规则。
    for(const row of marks.items||[]){
      const {id,basis,mode,scene}=row,x=rows.get(id);
      if(!x||!same(basis,itemBasis(x))||model.decision(s,id)||s.checked.includes(id)||s.skipped.includes(id))continue;
      if(mode){
        next=model.update(next,'decision',{id,mode,scene});
        if(model.decision(next,id)?.mode!==mode)continue;
      }
      valid.add(id);
    }
    const visible=new Set(model.items(next).map(x=>x.id));
    for(const k of ['checked','skipped']){
      for(const id of marks[k])if((!marks.items||valid.has(id))&&!kept.has(id)&&visible.has(id)&&
        !next.checked.includes(id)&&!next.skipped.includes(id))next[k].push(id);
    }
    return next;
  }
  function updateChecklist(b,ids,rec,undo=false){
    const model=checklist.model,s=model.current();
    const used=(s.requirements||[]).filter(r=>ids.has(r.taskId)&&r.used);
    if(!undo){
      rec.used=clone(used);
      if(!s.trip)rec.marks=packingMarks(model,s,ids);
    }else if(rec.used?.length){
      s.requirements=[...(s.requirements||[]),...clone(rec.used)];
    }
    let next=model.syncPlans(s,clone(b.tasks));
    if(undo)next=restorePacking(model,s,next,rec);
    if(!same(next.trip?.bag,s.trip?.bag))throw Error('随身物品有变化，请重新核对。');
    return ['meta',checklistKey,next];
  }
  async function apply(proposal){
    validStore();
    const receipt=tickets.get(proposal);
    if(!receipt||receipt.review!==JSON.stringify(proposal))throw Error('请重新预览后再确认。');
    const {moves,ctx}=receipt,day=ctx.day;
    if(proposal.errors.length)throw Error(proposal.errors[0]);
    if(!proposal.changed)throw Error('还没有需要更改的安排。');
    recheck(proposal,receipt);
    const time=new Date();
    const edits=moves.filter(m=>m.out.changed),tomorrow=addDays(day,1);
    const dates=[day,tomorrow,addDays(day,2)];
    const b=clone(S.meta.planning||{tasks:[]}),cal=changeset();
    const prev=edits.map(m=>({...m,parts:m.x?.slot?.parts||[]}));
    const before=capture(prev,b,planTimeRows,dates);
    // 允许原本就共存的两条安排。若另一条在确认后改进了同一窗口，撤销前要拦下。
    before.neighbours=before.parts.flatMap(p=>planTimeRows(p.date)
      .filter(r=>r.id!==p.row.id&&tlOverlap(r,p.row)).map(row=>({date:p.date,row:clone(row)})));
    const rec={id:newId(),day,at:time.toISOString(),rows:clone(proposal.rows),fixed:clone(proposal.fixed),before};
    const onNext=new Set(edits.filter(m=>m.mode==='tomorrow'&&m.task).map(m=>m.task.id));
    for(const part of before.parts)cal.remove(part);
    const next=edits.map(m=>({...m,parts:partsFor(m,day)}));
    for(const m of next)for(const part of m.parts)cal.insert(part);
    const changes=cal.batch();
    if(onNext.size){
      for(const t of b.tasks){
        if(!onNext.has(t.id))continue;
        (b.moves??=[]).push({id:t.id,title:t.title,from:day,to:tomorrow,at:time.getTime(),adjustmentId:rec.id});
        t.day=tomorrow;
        if(b.home?.selected===t.id){rec.selected=clone(b.home);delete b.home.selected;}
      }
      repair(b,[day,tomorrow]);
      changes.push(['meta','planning',b],updateChecklist(b,onNext,rec));
    }
    rec.after=capture(next,b,cal.rows,dates);
    delete rec.after.hadPlan;
    // 已归档行不再原地修改。复制外层索引即可，避免随使用天数增长重复深拷贝旧日的完整日程。
    const log={...S.meta.reflows,records:records().slice(),original:{...S.meta.reflows?.original}};
    // 最初进入调整流程的完整业务日日程，后续调整与撤销不改写此份快照。
    if(!log.original[day]){
      log.original[day]={at:rec.at,parts:ctx.spans.filter(x=>x.a<1440&&x.b>0).flatMap(x=>clone(x.slot.parts)),
        tasks:clone(tasksNow().filter(t=>t.day===day))};
    }
    log.records.push(rec);
    changes.push(['meta','reflows',log]);
    await write(changes,day);
    tickets.delete(proposal);
    return clone(rec);
  }
  async function undo(id){
    validStore();
    const rows=records(),index=rows.findIndex(r=>r.id===id),last=rows[index];
    if(!last||last.undoneAt||rows.some((r,i)=>i>index&&r.day===last.day&&!r.undoneAt))
      throw Error('请先撤销这一天最近的一次调整。');
    const log={...S.meta.reflows,records:rows.slice()},rec={...last},{before,after,day}=rec;
    log.records[index]=rec;
    const conflict=()=>{throw Error('相关任务或时段已修改，已保留新的内容，不能直接撤销。');};
    const ids=new Set(after.tasks.map(t=>t.id));
    const slotIds=new Set([...after.parts,...before.parts].map(p=>p.row.id));
    const timer=S.meta.timer;
    if(timer&&(ids.has(timer.taskId)||slotIds.has(timer.planId)))throw Error('相关任务还在计时，请先停止计时。');
    const b=clone(S.meta.planning||{tasks:[]});
    for(const t of after.tasks){
      const now=find(b.tasks,t.id);
      if(!now||!same({...t,versions:null},{...now,versions:null}))conflict();
    }
    const expected=new Map(after.parts.map(p=>[key(p.date,p.row.id),p.row]));
    for(const d of dateSet(day)){
      for(const row of planTimeRows(d)){
        if(!slotIds.has(row.id)&&!ids.has(row.taskId))continue;
        const k=key(d,row.id);
        if(!same(row,expected.get(k)))conflict();
        expected.delete(k);
      }
    }
    if(expected.size)conflict();
    const cal=changeset();
    for(const p of after.parts)cal.remove(p);
    for(const p of before.parts){
      for(const row of cal.rows(p.date)){
        if(occupies(row)&&tlOverlap(p.row,row)&&!(before.neighbours||[]).some(x=>x.date===p.date&&same(row,x.row)))conflict();
      }
    }
    for(const p of before.parts.slice().sort((a,b)=>a.index-b.index))cal.insert(p);
    const changes=cal.batch(before.hadPlan),moved=new Set();
    for(const old of before.tasks){
      const now=find(b.tasks,old.id);
      if(now.day===old.day)continue;
      moved.add(old.id);now.day=old.day;
    }
    if(moved.size){
      b.moves=(b.moves||[]).filter(x=>x.adjustmentId!==id);
      for(const d of [day,addDays(day,1)]){
        if(after.primary[d]===before.primary[d])continue;
        if((b.primary[d]||'')!==after.primary[d])conflict();
        if(before.primary[d])b.primary[d]=before.primary[d];else delete b.primary[d];
      }
      if(rec.selected&&b.home?.key===rec.selected.key&&!b.home.selected)b.home.selected=rec.selected.selected;
      changes.push(['meta','planning',b],updateChecklist(b,moved,rec,true));
    }
    rec.undoneAt=new Date().toISOString();
    changes.push(['meta','reflows',log]);
    await write(changes,day);
    return clone(rec);
  }
  return {info,preview,apply,undo,history,occupies,checkMove,checkRestore};
})();
