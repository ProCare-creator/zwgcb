// Read the saved snapshots only. Current rules are used solely to link to
// their details. A destination or a full set of checks cannot prove arrival.
(()=>{
  const rows=a=>Array.isArray(a)?a.filter(x=>x&&typeof x==='object'):[];
  const names=a=>a.map(x=>esc(x.name||'名称未保存')).join('、');
  const path=a=>a.map(x=>esc(x.name||'地点未保存')).join(' → ');
  const visited=t=>rows(t.stops).filter(stop=>stop.arrived===true);
  const date=k=>validDate(k)?k.slice(0,4)+'年'+md(k):'日期未保存';
  const hint=s=>'<p class="trip-hint">'+s+'</p>';
  const button=(action,text)=>'<button type="button" data-trips="'+action+'">'+text+'</button>';
  const movement=new Map([['add','途中添加'],['acquire','已拿到'],['give','已交出'],['return','已归还'],['restore','恢复随身'],['undoAdd','撤销添加']]);
  const origins=new Map([['event','单件复盘'],['day','每日复盘'],['hyp','假设']]);

  function when(t){
    if(Number.isFinite(t.departedAt)&&t.departedAt>0){
      const d=new Date(t.departedAt);
      if(Number.isFinite(d.getTime()))return date(ymd(d))+' · '+hm(d)+' 出发';
    }
    return date(t.day)+' · 记录日';
  }
  function checkRows(t,stop,phase,rules){
    const actions=rows(stop.actions), carried=rows(stop.bag).filter(x=>!x.status);
    const marked=Array.isArray(stop.checked)?new Set(stop.checked):null;
    const count=a=>marked?a.filter(x=>marked.has(x.id)).length+' / '+a.length:a.length+' 项';
    const status=x=>!marked?'未记录':marked.has(x.id)?'已勾选':'未勾选';
    const summary=[];
    if(carried.length)summary.push('随身 '+count(carried));
    if(actions.length)summary.push((phase==='before'?'出门动作 ':'动作 ')+count(actions));
    if(!summary.length)return '';
    const checks=actions.map(x=>{
      const key=t.id&&x.id?'checkNote:'+JSON.stringify([t.id,phase,stop.stop||0,x.id]):'';
      const note=key&&S.meta[key]?.text;
      const rule=rules.get(x.id);
      const link=rule?'<a class="trip-rule" href="#design?rule='+encodeURIComponent(x.id)+'" aria-label="查看行为设计，'+esc(x.name)+'">查看设计 ›</a>':'';
      const types=[...new Set(rows(x.refs).map(r=>origins.get(r.type)).filter(Boolean))];
      const tag=types.length?'关联'+types.join('、'):x.origin==='source'?'来自复盘或假设':x.origin==='manual'?'自己添加':'';
      return '<div class="trip-action"><span>'+status(x)+'</span><div>'+esc(x.name)+
        (note?'<p class="trip-note">'+esc(note)+'</p>':'')+
        (tag||link?'<div class="trip-source">'+(tag?'<small>'+tag+'</small>':'')+link+'</div>':'')+'</div></div>';
    }).join('');
    const parts=marked?['已勾选','未勾选']:['未记录'];
    const things=parts.map(label=>{
      const set=carried.filter(x=>status(x)===label);
      return set.length?'<div class="trip-things"><span>'+label+'</span><div>'+names(set)+'</div></div>':'';
    }).join('');
    return '<details class="trip-checks"><summary>'+(marked?'已勾选':'核对项')+' · '+summary.join(' · ')+'</summary>'+checks+things+'</details>';
  }
  function station(t,stop,rules){
    const index=Number.isSafeInteger(stop.stop)&&stop.stop>0?stop.stop:'';
    const title=esc(stop.name||'地点未保存');
    const unconfirmed=stop.arrived===true?'':'<small>未记录到达</small>';
    const events=rows(stop.events).filter(e=>movement.has(e.op)).map(e=>
      '<p class="trip-event">'+(e.transit&&e.op!=='add'?'途中 · ':'')+movement.get(e.op)+' · '+esc(e.name||'名称未保存')+'</p>').join('');
    // Older stops only retain an end state. Show it as such, without
    // assigning a previous handoff to a later stop or inventing an event.
    const older=t.version===19&&Array.isArray(stop.events)?'':legacyBag(stop.bag);
    return '<li class="trip-stop" data-stop="'+index+'"><div class="trip-heading"><h3>'+title+'</h3>'+unconfirmed+'</div>'+
      events+older+checkRows(t,stop,'leave',rules)+'</li>';
  }
  function legacyBag(bag){
    const sets=rows(bag);
    const states=[['途中添加',sets.filter(x=>x.added)],['已交出',sets.filter(x=>x.status==='given')],['已归还',sets.filter(x=>x.status==='returned')]];
    return states.filter(([,a])=>a.length).map(([label,a])=>hint('记录状态 · '+label+' '+names(a))).join('');
  }
  function detail(t){
    const actual=visited(t),stops=rows(t.stops),plan=rows(t.route);
    const rules=new Map();
    try{
      const model=checklist.model;
      for(const rule of model.rules(model.current()))rules.set(rule.id,rule);
    }catch{/* A broken current template must not block older snapshots. */}
    const route=actual.length?'<p class="trip-actual">'+path(actual)+'</p>':hint('未保存到达确认，下方仅列核对记录。');
    const scheduled=plan.length>1||plan.length&&plan[0].scene!==actual[0]?.scene
      ?'<p class="trip-planned">原定路线 · '+path(plan)+'</p>':'';
    const picked=rows(t.departure);
    const departure=Array.isArray(t.departure)?'<div class="trip-departure"><h3>出发时携带 <small>'+picked.length+' 件</small></h3>'+
      (picked.length?'<p>'+names(picked)+'</p>':'')+'</div>':hint('这趟没有单独保存出发时的背包。');
    const before=t.before?checkRows(t,t.before,'before',rules):'';
    const recorded=validDate(t.day)&&Number.isFinite(t.departedAt)&&t.day!==ymd(new Date(t.departedAt))
      ?hint('出发记录日 · '+date(t.day)):'';
    const end=validDate(t.endedDay)&&t.day!==t.endedDay?' · 记录日 '+md(t.endedDay):'';
    const last=!Array.isArray(stops.at(-1)?.bag)&&Array.isArray(t.bag)?hint('结束时随身 · '+(names(rows(t.bag).filter(x=>!x.status))||'无'))+legacyBag(t.bag):'';
    return '<article class="trip-detail"><p class="trip-date"><span>'+when(t)+'</span>'+(actual.length?'<span>确认到达 '+actual.length+' 站</span>':'')+'</p>'+
      route+scheduled+recorded+departure+before+'<ol class="trip-stops">'+stops.map(stop=>station(t,stop,rules)).join('')+
      '<li class="trip-end">本次出行已结束'+end+last+'</li></ol></article>';
  }

  // Do not render hundreds of old checklists on the home screen. A click
  // reads the most recent archive, with the list paged by completion order.
  function openHistory(day){
    const all=rows(S.meta.tripHistory?.trips).reverse();
    const list=validDate(day)?all.filter(t=>t.day===day):all;
    const d=journalDialog();
    let page=0,offset=0;
    function show(index){
      const t=list[index],size=20;
      const head='<header>'+(t&&list.length>1?button('all','‹ '+(validDate(day)?'当天':'全部')):'<span></span>')+
        '<h2 tabindex="-1">出行记录</h2>'+button('close','关闭')+'</header>';
      let html;
      if(t)html=detail(t);
      else if(!list.length)html=hint(validDate(day)?'这一天还没有已结束的出行。':'结束一趟出行后，可以在这里回看。');
      else{
        const entries=list.slice(page,page+size).map((trip,i)=>{
          const actual=visited(trip),stops=rows(trip.stops);
          const text=actual.length?path(actual):stops.length?'核对记录 · '+path(stops):'未保存站次';
          return button(page+i,'<small>'+when(trip)+'</small><span>'+text+'</span>');
        }).join('');
        html='<div class="trip-list">'+entries+'</div><div class="trip-pages">'+
          (page?button('newer','较新出行'):'')+(page+size<list.length?button('older','更早出行'):'')+'</div>';
      }
      openJournalDialog('<section class="trip-archive" aria-label="出行记录">'+head+html+'</section>');
      const container=d.querySelector('.trip-archive');
      container.querySelector('h2').focus({preventScroll:true});
      d.scrollTop=t?0:offset;
      container.addEventListener('click',e=>{
        const btn=e.target.closest('[data-trips]');
        if(!btn)return;
        const action=btn.dataset.trips;
        if(action==='close')return jClose();
        if(action==='all')return show(-1);
        if(action==='older'||action==='newer'){
          offset=0;
          page+=action==='older'?size:-size;
          return show(-1);
        }
        offset=d.scrollTop;
        show(Number(action));
      });
    }
    show(validDate(day)&&list.length>1?-1:0);
  }
  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-trip-history]');
    if(b&&b.isConnected)openHistory(b.dataset.tripHistory);
  });
})();
