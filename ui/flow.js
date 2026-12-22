// Shared controllers live inside planner so checklist, drafts and timer use the same transaction.
const flow=(()=>{
  const F=flowCore,uiState={mode:'day',filter:'全部',section:'pool',pack:false};
  document.addEventListener('stream20:loaded',()=>{
    try{const m=sessionStorage.getItem(scopedKey('calendar-mode'));if(['day','month','weekView','axis','locations'].includes(m))uiState.mode=m}catch{}
    if(route==='tl'&&uiState.mode!=='axis'&&!location.hash.includes('date='))sel=dayKey();
  });
  const button=(a,label,id='',style='',value='')=>'<button type="button" data-flow="'+a+'" data-key="'+esc(id)+'" data-value="'+esc(value)+'" class="'+style+'">'+esc(label)+'</button>';
  const B=button,go=(a,l,id,v)=>B(a,l,id,'go',v),text=x=>x?'<p>'+esc(String(x))+'</p>':'';
  const group=(title,content,show=false)=>content?'<details'+(show?' open':'')+'><summary>'+esc(title)+'</summary>'+content+'</details>':'';
  const join=(arr,fn)=>arr.map(fn).join('');
  const choices=(xs,k)=>join(xs,x=>option(x.id,x.title||x.name,k));
  const fieldIn=(k,l,v='',type='text',extra='')=>'<label>'+l+'<input name="'+k+'" type="'+type+'" value="'+esc(String(v??''))+'" '+extra+'></label>';
  const select=(k,l,opts)=>'<label>'+l+'<select name="'+k+'">'+opts+'</select></label>';
  const check=(k,l,on)=>'<label class="fx-check"><input type="checkbox" name="'+k+'" '+(on?'checked':'')+'>'+esc(l)+'</label>';
  const pair=(a,b)=>'<div class="fx-pair">'+a+b+'</div>';
  const places=()=>model().enabled(model().current().places);
  const placeIds=t=>t.places?.length?t.places:t.placeId?[t.placeId]:[];
  const where=t=>t.uncertain?'地点待定':placeIds(t).map((id,i)=>byId(places(),id)?.name||((t.placeName||'原地点').split(' / ')[i]||'地点')+'（请重选）').join(' / ')||'不限地点';
  const here=(b,s)=>s.trip?s.trip.phase==='arrived'?s.scene:'':b.here||'';
  const things=t=>model().itemText(model().current(),t);
  const spent=t=>{
    const f=F.facts(null,F.linked([t]));
    return f.ms?tlSpent(f.ms)+F.explain(f):'耗时未记录';
  };
  const state=t=>{
    const kind=F.phase(t);
    return kind==='进行中'?'计时中':kind==='待执行'?t.outcome||(planTimeStats(t).elapsedMs?'已有投入':''):kind;
  };
  const urgency=x=>{const v=F.deadline(x);return v?.state==='尚未截止'&&v.limit-Date.now()<=3600000?'尚未截止 · 即将截止':v?.state};
  const due=x=>x?.due?(x.due===ymd(new Date())?'当天截止':x.due+' 截止')+(x.clock?' '+x.clock:'')+
    (F.outstanding(x)?' · '+(urgency(x)||'请核对日期'):''):'';
  const status=(x,b)=>(x.state==='未开始'&&b.tasks.some(t=>t.source===x.id&&(t.started||t.done||planTimeStats(t).elapsedMs))?'推进中':x.state)+(F.active(x)?F.scheduled(b,x.id)?' · 已安排':' · 待安排':'');
  const slots=t=>planTimeAll(t);
  const slotText=s=>(s.start<'04:00'?'次日凌晨 '+s.date+' ':'')+s.start+'–'+s.end+(s.flex?' 可调':' 固定');
  const trace=t=>[t.next,interruptPending(t.id)?.note,...(t.continuations||[]).map(c=>c.note===t.title?'':c.note)].filter(Boolean).join(' · ');
  const late=t=>{const x=byId(book().sources,t.source);return x?.due&&x.due<t.day?'晚于期限':''};
  const label=(t,b)=>[late(t),b.primary[t.day]===t.id?'重点':'',state(t),where(t),t.estimate?t.estimate+' 分钟':'',t.when,
    ...slots(t).map(slotText),t.source?(byId(b.sources,t.source)?.title===t.title?'':byId(b.sources,t.source)?.title||'来源缺失'):t.rule?'固定任务':'',due(byId(b.sources,t.source))].filter(Boolean).join(' · ');
  function card(t,b,date=false){
    const open=planTimeOpen(t);
    return '<article class="fx-row" data-step="'+esc(t.id)+'"><div>'+B('detail',(date?md(t.day)+'　':'')+t.title,t.id,'fx-title')+
      text(label(t,b))+text(trace(t))+(t.done||t.started||planTimeStats(t).elapsedMs?text(spent(t)):'')+'</div><div>'+
      (t.pending&&open?go('result','补结果',t.id):open&&t.id!==S.meta.timer?.taskId?
      B('start',t.day>dayKey()?'提前做':t.day<dayKey()?'今天继续':t.started?'继续':'开始',t.id,'fx-link'):'')+'</div></article>';
  }
  function sourceRow(x,b,d='',next){
    return '<article class="fx-row"><div>'+B('source',x.title,x.id,'fx-title')+text([status(x,b),due(x),next&&('下一步 '+md(next.day)+' '+next.title)].filter(Boolean).join('　'))+'</div>'+
      (F.active(x)?'<div>'+go('arrange',d?'加入':'安排',x.id,d)+(!d?B('now','现在做',x.id):'')+'</div>':'')+'</article>';
  }
  function quota(r,b,d){
    const q=F.quota(b,r,d);
    return '目标 '+r.count+' · 已完成 '+q.done+' · 待执行 '+q.pending+' · 还需安排 '+q.allocate+' · 还需完成 '+q.remaining;
  }
  const visibleRules=(b,d)=>b.rules.filter(r=>!r.paused&&r.start<=d&&(!r.until||r.until>=d));
  function ruleRow(r,b,d){
    const left=r.mode==='budget'?r.estimate-Math.round(F.facts(d,x=>x.budget===r.id).ms/60000):0;
    return '<article>'+B('rule',r.title,r.id,'fx-title')+text(r.mode==='budget'?(left<0?'超出 ':'剩余 ')+Math.abs(left)+' 分钟 / '+r.estimate:
      r.mode==='quota'?quota(r,b,d)+' · 偏好周'+r.days:preview(r,d))+
      (r.mode==='budget'||r.start>d?'':B('assign','安排一次',r.id,'',d)+B('practice','现在做',r.id))+'</article>';
  }
  function pool(){
    const b=book(),d=dayKey(),f=uiState.filter;
    const filtered=uiState.section!=='pool'?[]:b.sources.filter(x=>f==='全部'?!x.archived:f==='已归档'?x.archived:status(x,b).includes(f));
    const draft=Object.keys(pending).filter(k=>k.startsWith('fx/'));
    const filters=['全部','待安排','推进中 · 待安排','已归档'];
    const section=uiState.section;
    const nav='<div class="fx-tabs fx-sections">'+join(Object.entries({pool:'任务堆',rule:'固定任务',goal:'长线方向'}),([k,l])=>
      '<button data-flow="section" data-section="'+k+'" data-key="'+k+'" aria-pressed="'+(k===section)+'" class="'+(k===section?'on':'')+'">'+l+'</button>')+'</div>';
    let content,add;
    if(section==='rule'){
      content=join(b.rules.filter(r=>!r.until||r.until>=d),r=>r.paused?B('rule',r.title+' · 已暂停',r.id):ruleRow(r,b,d))||text('还没有固定任务。可以先安排一件想坚持的事。');
      add=go('rule','＋ 新建重复规则');
    }else if(section==='goal'){
      content=join(b.directions,g=>{
        const ts=goalSteps(b,g.id),linked=F.linked(ts),seen=F.rows().filter(({row})=>linked(row)||row.budget&&b.rules.some(r=>r.id===row.budget&&r.directionId===g.id)).map(x=>x.date).sort().at(-1);
        return '<article>'+B('goal',g.title,g.id,'fx-title')+text([g.stage,seen?'最近投入 '+seen:ts.length?'已安排 · 暂无投入记录':'还没有安排'].filter(Boolean).join(' · '))+directionSummary(b,g,ts)+'</article>';
      })||text('从一个想靠近的方向开始，阶段目标可以以后补。');
      add=go('goal','＋ 添加方向');
    }else{
      const nextBySource=new Map();
      for(const t of b.tasks)if(t.source&&t.day>=d&&F.usable(t)&&(!nextBySource.has(t.source)||t.day<nextBySource.get(t.source).day))nextBySource.set(t.source,t);
      content=(draft.length?group('待续写 · '+draft.length,join(draft,k=>B('draft',pending[k].hint,k))):'')+
        '<div class="fx-tabs fx-filters">'+join(filters,k=>B('filter',k,k,f===k?'on':''))+'</div>'+
        (join(filtered,x=>sourceRow(x,b,'',F.active(x)&&nextBySource.get(x.id)))||text(f==='全部'?'先收下一件事，日期可以以后再定。':'暂无匹配任务'))+
        group('近期安排',join(b.tasks.filter(t=>t.day>=d&&planTimeOpen(t)).sort((a,b)=>a.day.localeCompare(b.day)).slice(0,10),t=>card(t,b,true)))+
        B('legacy','快速写日任务 · 旧草稿');
      add=go('editSource','＋ 收集任务');
    }
    return '<section class="leaf fx fx-pool" data-panel="pool-'+section+(section==='pool'?'-'+f:'')+'"><div class="leaf-head"><h1>计划</h1>'+B('week','本周重点 ›')+'</div>'+nav+
      '<div class="leaf-scroll">'+content+'</div><div class="leaf-foot">'+B('day','今日日计划',d)+add+'</div></section>';
  }
  function goalSteps(b,id){
    const children=b.sources.filter(o=>o.directionId===id);
    return id?b.tasks.filter(t=>t.directionId===id||children.some(y=>y.id===t.source)||b.focuses.some(w=>w.id===t.focusId&&w.directionId===id)):[];
  }
  function fixed(b,d,now=Date.now()){
    const spans=[];
    for(const date of [addDays(d,-1),d,addDays(d,1)])for(const p of planTimeRows(date)){
      const s=planTimeSpan(date,p);
      if(p.id!==s.id||s.flex||F.end(s)<=now||F.belongs(date,s.start)>d||F.belongs(date,s.start)<d&&startAt(s)>now||!reflow.occupies(p))continue;
      spans.push(s);
    }
    spans.sort((a,b)=>startAt(a)-startAt(b));
    const urgent=spans.filter(s=>s===spans[0]||startAt(s)<F.end(spans[0]));
    const reminders=urgent.map(s=>{
      const t=byId(b.tasks,s.taskId);
      return '<div class="fx-remind">'+B('axis',(startAt(s)<=now?'进行时段 ':'下一项 ')+slotText(s)+' · '+(t?t.title+' / '+where(t):s.label||'预留'),s.date,'',s.id)+'</div>';
    });
    return reminders.length>2?reminders[0]+group('另有 '+(reminders.length-1)+' 项时段重叠',reminders.slice(1).join('')):reminders.join('');
  }
  const startAt=s=>tlInstant(s.date+'T'+s.start);
  function deadlines(b,d,home=false){
    const risks=b.sources.filter(x=>F.outstanding(x)&&x.due&&(home?x.due<=ymd(new Date())||x.clock&&F.belongs(x.due,x.clock)===d:x.due===d))
      .sort((a,b)=>F.deadline(a)?.limit-F.deadline(b)?.limit);
    const late=risks.filter(x=>F.deadline(x)?.state==='已逾期').length;
    const lead=risks[0],fold=risks.length>1;
    const heading='期限提醒 · '+risks.length+' 件未交付';
    const today=risks.filter(x=>x.due===ymd(new Date())&&F.deadline(x)?.state!=='已逾期').length;
    const counts=[late?'已逾期 '+late+' 件':'',today?'今日截止 '+today+' 件':''].filter(Boolean).join(' · ');
    const head=fold?'<details data-risks="'+(home?'home':'tl-'+d)+'"><summary><strong>'+heading+'</strong><span>'+counts+'</span><small>'+esc(lead.title+' · '+due(lead))+'</small></summary>':'<b>'+heading+'</b>';
    return risks.length?'<section class="fx fx-due">'+head+
      join(risks,x=>'<div data-deadline="'+esc(x.id)+'" data-state="'+esc(F.deadline(x)?.state)+'">'+sourceRow(x,b)+'</div>')+(fold?'</details>':'')+'</section>':'';
  }
  function calendar(d,axis){
    const b=book(),m=uiState.mode,items=list(d,b).filter(t=>!t.cancelled),todo=items.filter(F.usable);
    const tabs='<div class="fx-tabs">'+join([['month','月'],['weekView','周'],['day','日计划'],['axis','时间轴'],['locations','地点']],([k,l])=>B(k,l,d,k===m?'on':''))+'</div>';
    const actions='<div class="fx-actions">'+go('add','＋ 临时添加',d)+B('pick','从任务堆选',d)+'</div>';
    const wrap=x=>'<div class="fx fx-calendar">'+tabs+x+'</div>';
    if(m==='axis')return wrap(group('待排时间',join(todo.filter(t=>!slots(t).length),t=>B('slot',t.title,t.id))))+axis(d);
    const summary=F.facts(d),counts=F.counts(items),done=counts.group('已完成').length;
    const duration=items.reduce((sum,t)=>sum+slots(t).reduce((n,s)=>n+s.minutes,0),0);
    const totals=text('共 '+items.length+' 件 · 已完成 '+done+' · '+counts.text+' · 实际 '+(summary.ms?tlSpent(summary.ms):'未记录')+F.explain(summary));
    if(m==='month'||m==='weekView'){
      const month=m==='month',first=month?d.slice(0,8)+'01':weekStart(d),dates=F.range(first,month?31:7).filter(k=>!month||k.slice(0,7)===d.slice(0,7));
      const cells=join(dates,k=>{
        const tasks=list(k,b).filter(t=>!t.cancelled),dueRows=b.sources.filter(x=>x.due===k&&F.active(x));
        const count=tasks.length+b.rules.filter(r=>F.occurrence(r,k)&&!b.tasks.some(t=>t.series===(r.series||r.id)&&t.origin===k)).length;
        const signs=dueRows.length?' 截止'+dueRows.length:'';
        return month?B('day',Number(k.slice(-2))+'\n'+(count?count+'件':'')+signs,k,k===d?'on':''):
        '<section>'+B('day',md(k)+' '+wdOf(k)+' · '+count+' 件'+signs,k,'fx-title')+B('pick','＋',k)+deadlines(b,k)+join(tasks,t=>card(t,b))+'</section>';
      });
      const actual=F.facts(first,()=>true,dates.at(-1));
      const head=text((month?'本月':'本周')+'实际 '+tlSpent(actual.ms)+F.explain(actual))+pair(B(m,'‹ 上一'+(month?'月':'周'),addDays(first,-1)),B(m,'下一'+(month?'月':'周')+' ›',addDays(dates.at(-1),1)));
      const nodes=join(dates,k=>join(b.sources.filter(x=>x.due===k),x=>B('source',md(k)+' 截止 · '+x.title,x.id))+join(list(k,b).filter(t=>!t.cancelled&&slots(t).some(s=>!s.flex)),t=>B('detail',md(k)+' 固定 · '+t.title,t.id)));
      const selecting=byId(b.sources,uiState.picking);
      return wrap((selecting&&!month?text('点日期旁的 ＋ 安排「'+selecting.title+'」')+B('cancelPick','取消选择'):'')+head+(month?'<div class="fx-grid" data-no-page-swipe>'+join([...('一二三四五六日')],x=>'<b>'+x+'</b>')+'<i></i>'.repeat((parse(first).getDay()+6)%7)+cells+'</div>'+nodes:
        join(b.focuses.filter(w=>w.week===first),w=>B('focusDay','本周重点 · '+w.title,w.id,'',d))+join(visibleRules(b,d).filter(r=>r.mode==='quota'),r=>ruleRow(r,b,d))+cells+
        group('待安排',join(b.sources.filter(x=>F.active(x)&&!F.scheduled(b,x.id)),x=>sourceRow(x,b,d)))));
    }
    if(m==='locations'){
      const groups=new Map();
      for(const t of items)for(const k of placeIds(t).length?placeIds(t):[t.uncertain?'?':'']){
        if(!groups.has(k))groups.set(k,[]);groups.get(k).push(t);
      }
      return wrap(totals+actions+join([...groups],([k,ts])=>'<h3>'+esc(byId(places(),k)?.name||where(ts[0]))+'</h3>'+join(ts,t=>card(t,b)+text([placeIds(t).length>1?'任选一处':'',things(t),t.before,t.arrival].filter(Boolean).join(' · ')))));
    }
    const waiting=counts.group('待执行'),focus=byId(waiting,b.primary[d]),rest=waiting.filter(t=>t!==focus);
    const sections=[['时间灵活',rest.filter(t=>!slots(t).length)],['已有时段',rest.filter(t=>slots(t).length)],
      ...['进行中','已暂停','部分完成','待确认','待补结果','已搁置','已转后续','已完成','已撤下','已跳过'].map(k=>[k,k==='已撤下'||k==='已跳过'?list(d,b).filter(t=>t.cancelled&&F.phase(t)===k):counts.group(k)])];
    const live=counts.group('进行中'),head=live[0]||waiting.find(t=>slots(t).some(s=>startAt(s)<=Date.now()&&F.end(s)>Date.now()))||focus||rest[0];
    const priority=[...new Set([head,focus].filter(Boolean))];
    return wrap(actions+join(priority,t=>card(t,b))+fixed(b,d)+deadlines(b,d)+
      join(sections,([title,ts],i)=>{
        const rows=ts.filter(t=>!priority.includes(t));
        return group(title+' · '+rows.length,join(rows,t=>card(t,b)),i<7);
      })+group('当日统计 · 共 '+items.length+' 件',totals+(duration?text('已排时段 '+tlDuration(duration)):''))+
      join(visibleRules(b,d).filter(r=>['quota','budget'].includes(r.mode)),r=>ruleRow(r,b,d))+
      group('以前未处理',join(b.tasks.filter(t=>t.day<d&&planTimeOpen(t)),t=>card(t,b,true)))+
      group('改期记录',join(b.moves.filter(x=>x.from===d),x=>B('detail',x.title+' → '+x.to,x.id)))+
      B('weekView','查看这一周 ›',d));
  }

  function showHome(b,s){
    if(s.trip?.phase==='leave')return false;
    return !uiState.pack&&(!s.trip||s.trip.phase==='arrived'||!!S.meta.timer||uiState.action);
  }
  function home(b,s){
    const d=dayKey(),timer=S.meta.timer,loc=here(b,s),whereNow=byId(places(),loc)?.name;
    const tasks=list(d,b).filter(planTimeOpen),counts=F.counts(tasks),focus=byId(tasks.filter(F.usable),b.primary[d]);
    const fits=t=>!t.uncertain&&(!placeIds(t).length||loc&&placeIds(t).includes(loc));
    const manual=b.choice?.day===d&&b.choice.place===loc&&byId(tasks.filter(t=>F.usable(t)&&fits(t)),b.choice.id);
    const current=t=>slots(t).find(s=>startAt(s)<=Date.now()&&F.end(s)>Date.now());
    const rank=t=>current(t)?0:t===focus?1:placeIds(t).length?2:3;
    const info=reflow.info(),gap=info.gap;
    const short=typeof gap==='number'&&gap>0&&gap<30;
    const suggestions=tasks.filter(t=>fits(t)&&!t.pending&&(!slots(t).length||current(t)||t.started))
      .sort((x,y)=>rank(x)-rank(y)||(short?Number(!x.mini)-Number(!y.mini):0)||(current(x)?F.end(current(x)):Infinity)-(current(y)?F.end(current(y)):Infinity));
    const target=timer?byId(b.tasks,timer.taskId):manual||suggestions[0];
    const id=target?.id||'',note=target&&trace(target);
    const banner=timer?(dayKey(new Date(timer.startISO))!==d?'上个生活日仍在进行':'正在做'):manual?'已选行动':target?'建议做':'今天';
    const title=target?.title||timer?.label||(timer?tlCat(timer.cat).name:'现在想做什么？');
    const earlier=b.tasks.filter(t=>t.day<d&&F.phase(t)==='待补结果');
    const upcoming=fixed(b,d),dueList=deadlines(b,d,true);
    const pendingNow=counts.group('待补结果');
    const finished=!tasks.length&&list(d,b).some(t=>t.done);
    const resultList=join(pendingNow.slice(0,1),t=>card(t,b))+group('其余待补结果 · '+(pendingNow.length-1),join(pendingNow.slice(1),t=>card(t,b)));
    const headline=timer?banner:pendingNow.length?'本次行动已结束':finished?'今日安排已完成':target&&F.phase(target)==='已暂停'?'已暂停':banner;
    const heading='<h3>'+headline+'</h3>'+(timer||!pendingNow.length&&!finished?'<h1>'+esc(title)+'</h1>':'');

    return restart.entry()+'<section class="leaf fx action-page" data-panel="action-'+(timer?'timer':pendingNow.length?'result':'ready')+'" data-active="'+esc(id)+'"><div class="leaf-head">'+
      B('here',whereNow||'确认当前位置')+B('pack',s.trip?s.trip.phase==='transit'?'确认到达 ›':'离开时核对 ›':'出门检查 ›')+'</div>'+
      '<div class="leaf-scroll">'+heading+
      (timer?'<a href="#tl" class="tl-elapsed">'+tlElapsedText()+'</a>'+tlReviewControl(timer):resultList)+
      dueList+upcoming+missingNotice(s)+
      (focus&&focus!==target?text('今日重点 · '+focus.title+'　'+(fits(focus)?'':'到 '+where(focus)+' 后做 ')+things(focus)):'')+
      (b.choice&&!manual?text('原选择已失效，按今天的地点重新推荐'):'')+
      (tasks.length?text(counts.text):'')+
      (!timer&&pendingNow.length&&target?'<h1>'+esc(title)+'</h1>':'')+
      (target?text(short?'距下一项还有 '+gap+' 分钟':'')+text(note||(short&&target.mini)||target.first||target.criteria)+text(label(target,b))+text(target.arrival)+
        (target.started&&planTimeStats(target).elapsedMs?text('此前 · '+spent(target)):'')+B('detail','查看与反馈',id)+
        (timer?'':B('done','直接完成',id)+(target.mini?group('只有十分钟',text(target.mini)):'')+B('choose','换一件')):'')+
      (timer?resultList:'')+group('以前待补结果 · '+earlier.length,join(earlier,t=>card(t,b,true)))+
      join(visibleRules(b,d).filter(r=>r.mode==='budget'),r=>ruleRow(r,b,d))+
      group('此处可做',join(suggestions.filter(t=>t!==target),t=>card(t,b)))+
      B('day','全部日任务',d)+B('free','只记实际')+B('pick','从任务堆选',d)+'</div>'+
      '<div class="leaf-foot">'+(timer?(target?B('pause','暂停 · 被打断了',id):B('axis','时间轴',ymd(new Date())))+go('stop','结束计时',id):
      B('add','＋ 临时添加',d)+(pendingNow.length?go('result','填写执行结果',pendingNow[0].id):target?go('start',target.started?'继续行动':'开始行动',id):go('choose','选择行动')))+'</div></section>';
  }
  let modal,key='',base,opened;
  function panel(title,html,save='',id='',value=''){
    base=S.meta.planning;opened=[dayKey(),ymd(new Date())].join('/');
    key=save?'fx/'+[save,id,value].join('/'):'';
    const draft=pending[key];
    openJournalDialog('<form class="fx fx-form"><h2>'+esc(title)+'</h2>'+html+
      '<p id="j-error" role="alert"></p><div class="fx-bottom">'+(save?go(save,'保存',id,value):'')+
      (draft?B('discardFx','丢弃草稿'):'')+B('close','返回')+'</div></form>');
    modal=journalDialog().querySelector('.fx-form');
    if(draft)for(const el of modal.elements)if(el.name&&el.name in draft.fields){
      if(el.type==='checkbox')el.checked=draft.fields[el.name];else el.value=draft.fields[el.name];
    }
    journalDialog().scrollTop=0;
    modal.onsubmit=e=>{e.preventDefault();if(save)modal.querySelector('[data-flow="'+save+'"]')?.click()};
    modal.oninput=()=>{
      if(key){
        const fields=Object.fromEntries([...modal.elements].filter(el=>el.name).map(el=>[el.name,el.type==='checkbox'?el.checked:el.value]));
        pending[key]={fields,hint:title+' '+(fields.title||''),stamp:base?._t||0};persist();
      }
      if(modal.querySelector('.fx-preview')){
        const hint=modal.querySelector('.fx-preview');
        try{hint.textContent=preview(ruleData(values()),values().start)}catch(err){hint.textContent=err.message}
      }
    };
  }
  const values=()=>Object.fromEntries(new FormData(modal));
  const dateField=d=>fieldIn('day','执行日',d,'date');
  const slotFields=(s={})=>pair(fieldIn('startTime','开始',s.start,'time'),fieldIn('endTime','结束',s.end,'time'))+
    check('fixed','固定时段',s.id&&s.flex!==true);
  function defaults(t,b,source=false){
    const ids=placeIds(t);
    return fieldIn('estimate','预计分钟',t.estimate,'number','min="1"')+
      group('地点 · '+where(t),text('可多选，任选一处。留空为不限地点。')+check('uncertain','暂未确定',t.uncertain)+
      join(places(),p=>check('p-'+p.id,p.name,ids.includes(p.id)))+join(ids.filter(id=>!byId(places(),id)),id=>check('p-'+id,where(t),true)),!!ids.length)+
      fieldIn('items','物品用顿号分隔，消耗品如 水×2',things(t))+fieldIn('before','出门前',t.before)+fieldIn('arrival','到达后',t.arrival)+
      fieldIn('when','时间提示',t.when)+fieldIn('first','第一步',t.first)+fieldIn('mini','只有十分钟',t.mini)+fieldIn('criteria','怎样算完成',t.criteria)+
      select('focusId','本周重点',option('','暂不关联',t.focusId)+choices(b.focuses,t.focusId))+
      (source?select('directionId','长线方向',option('','独立任务',t.directionId)+choices(b.directions,t.directionId)):'');
  }
  function readDefaults(t,x){
    for(const k of ['estimate','when','first','mini','criteria','before','arrival','focusId'])t[k]=x[k]?.trim()||'';
    const ids=Object.keys(x).filter(k=>k.startsWith('p-')).map(k=>k.slice(2));
    if(x.uncertain&&ids.length)throw Error('地点待定时请取消指定地点');
    t.places=ids;t.placeId=ids[0]||'';t.uncertain=!!x.uncertain;
    t.placeName=ids.map((id,i)=>byId(places(),id)?.name||t.placeName?.split(' / ')[i]||'原地点').join(' / ');
    if(x.items!==things(t))t.items=x.items;
  }
  function directionSummary(b,g,ts){
    if(!g.id)return '';
    const rules=new Set(b.rules.filter(r=>r.directionId===g.id&&r.mode==='budget').map(r=>r.id));
    const matches=F.linked(ts),include=r=>matches(r)||rules.has(r.budget);
    const all=F.facts(null,include);
    const first=weekStart(dayKey()),last=addDays(first,6);
    const week=F.facts(first,include,last),dates=F.range(first,7);
    const daily=dates.map(day=>{
      const planned=ts.filter(t=>t.day===day&&!t.cancelled);
      const target=planned.reduce((n,t)=>n+(Number(t.estimate)||0),0);
      return {day,target,planned:!!planned.length,ms:F.facts(day,include).ms};
    });
    const estimate=daily.reduce((n,x)=>n+x.target,0),observed=daily.filter(x=>x.ms).length;
    const missed=daily.filter(x=>x.planned&&!x.ms&&x.day<=dayKey()).length;
    const reached=daily.filter(x=>x.target>0&&x.ms>=x.target*60000).length;
    return '<section class="fx-invest" data-total-ms="'+all.ms+'" data-week-ms="'+week.ms+'">'+
      text('累计实际 '+tlSpent(all.ms)+F.explain(all))+
      text('本周预计 '+estimate+' 分钟 · 实际 '+Math.floor(week.ms/60000)+' 分钟'+F.explain(week))+
      text('有记录 '+observed+' 天 · 达到预计 '+reached+' 天 · 已安排无记录 '+missed+' 天')+
      group('本周明细 · 投入不代表效果',join(daily,x=>text(x.day+' · 预计 '+x.target+' 分钟 · '+(x.ms?tlSpent(x.ms):'无记录')))+
        join(F.rows().filter(({row,date})=>include(row)&&F.belongs(date,row.start)>=first&&F.belongs(date,row.start)<=last),
          ({date,row})=>B('actual',date+' '+tlRealLabel(row),row.id,'',date)))+'</section>';
  }
  function editTask(b,t,d,src,rule,focusId){
    const x=t||src||rule||{focusId};
    panel(t?'修改这一次':src?'安排 · '+src.title:'添加日任务',fieldIn('title','本次行动',x.title||'','text','maxlength="160"')+dateField(t?.day||d)+
      (src?text(due(src)):'')+check('primary','当天最重要',t&&b.primary[d]===t.id)+
      (!t?group('同时排时间',slotFields()):text('改期请使用「移到另一天」。时段在详情单独调整。'))+
      group('地点、物品与执行',defaults(x,b)),t?'saveTaskFx':rule?'savePractice':'saveDay',t?.id||src?.id||rule?.id||'',d);
    if(t)modal.elements.day.readOnly=true;
  }
  function editSource(b,x={}){
    panel('收集任务',fieldIn('title','任务名称',x.title,'text','maxlength="160"')+fieldIn('due','截止日（可选）',x.due,'date')+
      group('期限、准备与来源',fieldIn('clock','准确截止时刻',x.clock,'time')+fieldIn('start','起始日期',x.start,'date')+
      fieldIn('value','价值',x.value)+fieldIn('from','来源',x.from)+fieldIn('sub','子任务',x.sub)+defaults(x,b,true))+
      (x.id?check('propagate','同时更新仍沿用默认值的未开始安排'):group('安排参加',dateField(dayKey())+slotFields()+check('attend','同时创建出席安排'))),'saveSource',x.id);
  }
  function sourcePanel(x,b,now=false){
    const ts=b.tasks.filter(t=>t.source===x.id).sort((a,b)=>Math.abs(parse(a.day)-parse(dayKey()))-Math.abs(parse(b.day)-parse(dayKey())));
    const facts=F.facts(null,F.linked(ts)),ms=facts.ms;
    panel(x.title,text(status(x,b)+'　'+due(x))+text([x.value,x.sub,x.criteria,where(x),things(x)].filter(Boolean).join(' · '))+text(ms?tlSpent(ms)+F.explain(facts):'耗时未记录')+
      (now?text('选择本次行动'):'')+join(ts,t=>card(t,b,true))+
      (F.active(x)?go('arrange',ts.length?'再安排一次':'安排到某天',x.id)+B('weekPick','在周视图选',x.id)+
        (now?B('extra','今天额外做一步',x.id):B('now','现在做',x.id))+
        group('整件任务',join(['已完成','搁置','已取消'],k=>B('closeSource',k==='已完成'?'完成整件':k==='搁置'?'搁置整件':'取消整件',x.id,'',k))):
        B('reopen','重新启用为待安排',x.id)+B('archive',x.archived?'取消归档':'归档',x.id))+
      B('editSource','修改来源',x.id));
  }
  function stepHistory(t){
    return text('实际投入 · '+spent(t))+text('原时段内 · '+F.compare(t).original+'　调整后时段内 · '+F.compare(t).current)+
      join(t.versions||[],(v,i)=>text((v.missing?'原定缺失，首次调整':i?'调整':'原定')+' · '+v.day+' '+v.title+' '+v.place+' '+(v.estimate?v.estimate+' 分钟 ':'')+(v.slots.map(p=>p.date+' '+p.start+'–'+p.end).join('、')||'未定时')+' / '+new Date(v.at).toLocaleString(undefined,{timeZone:globalThis.StreamZone?.selected||undefined})))+
      (!t.versions?text('旧记录缺少原定快照'):'')+join(F.rows().filter(o=>o.row.taskId===t.id),({date,row})=>B('actual',date+' '+tlRealLabel(row)+' '+(row.actualPlace||''),row.id,'',date))+
      join(t.resultLog||[],r=>text(r.day+' · '+r.outcome+' '+r.feedback+' '+r.next));
  }
  function detail(t,b){
    const x=byId(b.sources,t.source),open=planTimeOpen(t),running=planTimeStats(t).running;
    panel(t.title,text(t.day+' · '+label(t,b))+text([things(t),t.before,t.arrival,t.first,t.mini,t.criteria,t.feedback,trace(t)].filter(Boolean).join(' · '))+
      (x?B('source','来源 · '+x.title,x.id):'')+
      (t.directionId?B('goal',[byId(b.directions,t.directionId)?.title,t.stage].filter(Boolean).join(' · '),t.directionId):'')+
      (open?(running?go('stop','停止计时',t.id):go('start',t.started?'继续':'现在做',t.id)+B('done','完成这次',t.id)+B('result','记录结果',t.id))+
      B('edit','仅修改这次',t.id)+B('move','移到另一天',t.id)+B('primary',b.primary[t.day]===t.id?'取消重点':'设为重点',t.id):
      (t.forward?B('detail','已安排至 '+byId(b.tasks,t.forward)?.day,t.forward):'')+B('undo','撤销结果 / 恢复',t.id))+
      group('计划时段 · '+slots(t).length,join(slots(t),s=>'<div>'+B('axis',slotText(s),s.date,'',s.id)+B('slot','调整',t.id,'',s.id)+B('unslot','撤下时段',t.id,'',s.id)+'</div>')+(open?B('slot','＋ 新增时段',t.id):''),true)+
      group('投入、调整与反馈',stepHistory(t),true)+B('backfill','补记实际',t.id)+
      (t.rule?B('rule','修改后续规则',visibleRules(b,t.day).find(r=>(r.series||r.id)===t.series)?.id||t.rule,'',t.day):group('任务堆与来源',B('link','关联或更换来源',t.id)+(!x?B('promote','加入任务堆并保留当天',t.id):'')))+
      (open&&(!used(t)||t.rule||t.source)?B('withdraw',t.rule?'跳过本次':x?'撤下当天安排':'退回任务堆',t.id):'')+B('day','查看当天',t.day));
  }

  function ruleData(x){
    const n=k=>Math.max(1,Math.floor(+x[k]||1));
    const g=byId(book().directions,x.directionId),place={};
    readDefaults(place,x);
    return {title:x.title.trim(),start:x.start,mode:x.mode,days:x.days.replace(/[^1-7]/g,''),count:n('count'),period:n('period'),
      month:Math.min(31,n('month')),last:!!x.last,alt:x.alt.trim(),...place,directionId:g?.id||'',stage:g?.stage||''};
  }
  function preview(r,d){
    if(!validDate(d))return '请选择起始日';
    if(r.mode==='quota')return '每周 '+r.count+' 次，偏好日不自动占位';
    if(r.mode==='budget')return '每日额度，不产生待办';
    return F.range(d<r.start?r.start:d,190).filter(k=>F.occurrence(r,k)).slice(0,5).map(k=>md(k)+(r.mode==='cycle'?' '+F.occurrence(r,k):'')).join('、')||'暂无发生日期';
  }
  function ruleForm(r={},d=dayKey()){
    const start=r.start>d?r.start:d;
    panel('固定任务',fieldIn('title','名称',r.title)+select('mode','发生方式',join(Object.entries({work:'工作日',daily:'每天',days:'指定星期',quota:'每周次数',cycle:'周期周',month:'每月',budget:'每日自由额度'}),([k,l])=>option(k,l,r.mode)))+
      fieldIn('start','起始日 · 修改从这天起生效',start,'date')+fieldIn('estimate','分钟',r.estimate,'number')+fieldIn('items','所需物品',things(r))+
      select('directionId','长线方向与阶段目标',option('','独立任务',r.directionId)+join(book().directions,g=>option(g.id,[g.title,g.stage].filter(Boolean).join(' · '),r.directionId)))+
      group('默认地点 · '+where(r),text('可多选，留空为不限地点。')+check('uncertain','暂未确定',r.uncertain)+
        join(places(),p=>check('p-'+p.id,p.name,placeIds(r).includes(p.id))),!!placeIds(r).length)+
      fieldIn('days','星期 / 偏好日（1 到 7）',r.days||'357')+
      group('次数、周期与月底',fieldIn('count','每周次数',r.count||3,'number')+fieldIn('period','每隔几周',r.period||2,'number')+
        fieldIn('alt','起始周及周期周的内容',r.alt)+fieldIn('month','每月几号',r.month||1,'number')+check('last','日期不存在时改到月末，否则略过',r.last),!!r.id)+
      '<p class="fx-preview">'+esc(preview({mode:'work',start,...r,paused:false},start))+'</p>'+
      (r.id?B('toggleRule',r.paused?'从今天恢复':'暂停规则',r.id):''),'saveRule',r.id);
  }
  const used=t=>t.started||t.done||!!t.outcome||!!interruptLatest(t.id)||planTimeStats(t).elapsedMs>0||planTimeStats(t).running;
  async function revise(b,r,data){
    const from=data.start;
    if(!validDate(from)||r&&from<dayKey())throw Error('修改后续请选今天或未来日期');
    if(data.estimate&&!(+data.estimate>0))throw Error('预计时长请填写正数');
    if(!data.title||['cycle','days'].includes(data.mode)&&!data.days||data.mode==='budget'&&!(+data.estimate>0))throw Error('请确认名称、星期或额度');
    const fresh={...data,id:newId()};
    if(r?.until&&from>r.until)throw Error('此规则已有后续版本，请选择生效中的规则');
    if(r?.until)fresh.until=r.until;
    if(r){
      const exceptions=b.tasks.filter(t=>t.series===(r.series||r.id)&&t.origin>=from&&(used(t)||t.exception||t.cancelled&&!t.withdrawn||t.day!==t.origin||slots(t).length));
      const quotaChange=r.mode==='quota'&&fresh.mode==='quota'?'生效周已完成 '+F.quota(b,r,from).done+' 次，目标 '+r.count+' → '+fresh.count+'，不按天折算。':'';
      if(!await askUser((fresh.paused?'暂停后续安排。':'')+quotaChange+'从 '+from+' 起调整。保留例外 '+(exceptions.map(t=>t.origin+' '+t.title).join('、')||'无')+'。'+preview(fresh,from)))return false;
      fresh.series=r.series||r.id;
      r.until=addDays(from,-1);
      for(const t of b.tasks.filter(t=>t.series===fresh.series&&t.origin>=from&&(t.rule===r.id||t.withdrawn==='规则变动'))){
        if(exceptions.includes(t))continue;
        const title=F.occurrence(fresh,t.origin);
        if(!title){t.cancelled=true;t.withdrawn='规则变动';continue}
        delete t.withdrawn;Object.assign(t,{cancelled:false,rule:fresh.id,title,estimate:fresh.estimate,items:fresh.items,places:fresh.places,placeId:fresh.placeId,placeName:fresh.placeName,uncertain:fresh.uncertain,directionId:fresh.directionId,stage:fresh.stage});
      }
    }
    b.rules.push(fresh);
    F.generate(b,F.range(from,42));return true;
  }
  async function warn(x,d,execute=false){
    if(execute&&F.deadline(x)?.state==='已逾期'&&!await askUser('「'+x.title+'」已逾期，截止 '+x.due+' '+(x.clock||'')+'。继续补做？'))return false;
    return !x?.start||d>=x.start||await askUser('计划 '+d+' 早于起始 '+x.start+'。仍要继续？');
  }
  async function timelineRows(t,x,id){
    if(!x.startTime&&!x.endTime)return [];
    const start=x.startTime,end=x.endTime,date=planCivilDay(t.day,start);
    if(!start||!end||start===end)throw Error('请填写完整且不同的起止时刻');
    if(start<'04:00'&&!await askUser(date+' '+start+' 次日凌晨，归入 '+t.day+' 日计划。确认？'))return null;
    const proposed=planTimeSave(t,{start,end,id,append:!id,flex:!x.fixed}),conflicts=new Set();
    for(const [c,k,v] of proposed)if(c==='days'){
      const edited=v.plan.filter(p=>p.taskId===t.id&&!planTimeRows(k).some(old=>JSON.stringify(old)===JSON.stringify(p)));
      for(const p of edited)for(const other of v.plan)if(other.id!==p.id&&tlOverlap(p,other)&&reflow.occupies(other))
        conflicts.add(k+' '+other.start+'–'+other.end+' '+other.label);
    }
    if(conflicts.size&&!await askUser(t.title+' 与下列时段重叠，仍保留两者？\n'+[...conflicts].join('\n'),'保留重叠安排'))return null;
    return proposed;
  }
  // One private copy per day, including when several steps share a day.
  async function release(t,changes,to='',keep=false){
    if(planTimeStats(t).running)throw Error('请先停止当前计时');
    const day=k=>{
      let r=changes.find(([c,key])=>c==='days'&&key===k);
      if(!r){r=['days',k,getDay(k)];changes.push(r)}
      return r[2];
    };
    for(const s of slots(t)){
      if(!to&&F.end(s)<=Date.now())continue;
      if(keep&&s.src!=='task')throw Error('独立预留不随行动移动，请取消保留钟点。');
      let preserve=!keep&&s.src!=='task';
      if(!keep&&!s.flex&&!preserve){
        const pick=await decide({title:'如何处理固定约定？',body:s.date+' '+slotText(s)+' · '+t.title,
          options:[['keep','保留为独立约定'],['remove','一并撤下这次专用时段','仅移除本次预约',true]]});
        if(!pick)throw Error('已取消，原安排未变');
        preserve=pick==='keep';
      }
      if(!s.flex&&keep&&!await askUser('固定安排 '+slotText(s)+' 随任务移到 '+to+'？'))throw Error('未移动');
      for(const {row,date} of s.parts){
        const old=day(date);old.plan=old.plan.filter(p=>p.id!==row.id);
        if(preserve){
          const copy={...row,detached:{taskId:t.id,at:Date.now(),date,start:row.start,end:row.end}};
          delete copy.taskId;old.plan.push(copy);
        }else if(keep){
          const target=addDays(to,Math.round((parse(date)-parse(t.day))/86400000)),dest=day(target);
          const clashes=(dest.plan||[]).filter(p=>tlOverlap(row,p)&&reflow.occupies(p));
          if(clashes.length&&!await askUser(target+' '+t.title+' 与 '+clashes.map(p=>p.label+' '+p.start+'–'+p.end).join('、')+' 重叠，仍然移动？'))throw Error('未移动');
          (dest.plan??=[]).push(row);
        }
      }
    }
  }
  async function closeSource(b,x,state,changes){
    const remaining=b.tasks.filter(t=>t.source===x.id&&!t.cancelled&&!t.done&&!t.forward);
    const blocked=remaining.find(t=>planTimeStats(t).running||t.pending);
    if(blocked)throw Error('请先'+(blocked.pending?'补填结果':'结束计时')+' · '+blocked.title+'，原安排未变');
    const verb=state==='已完成'?'完成整件':state==='搁置'?'搁置整件':'取消整件';
    const n=remaining.length;
    if(n){
      const summary=remaining.map(t=>t.day+' '+t.title+' · '+F.phase(t)+(used(t)?' · '+spent(t):'')).join('\n');
      const how=await decide({
        title:verb+'？',
        body:'「'+x.title+'」还有 '+n+' 项未完成。历史投入仍归原任务，已带物品不变。\n'+summary,
        action:'请选择剩余工作的去向',
        options:[
          ['independent','保留剩余工作','转为独立安排，之后仍可继续执行。'],
          ['withdraw','撤下剩余安排','从日程移除，保留已有执行记录。',true]
        ],
        preview:choice=>{
          const keep=choice==='independent';
          return {label:verb+'，'+(keep?'保留 '+n+' 项续做':'撤下 '+n+' 项'),
            message:remaining.map(t=>{
              const later=slots(t).filter(s=>F.end(s)>Date.now());
              const whereTo=keep?(used(t)?'历史留在原任务，'+(t.day<dayKey()?dayKey():t.day)+' 独立续做':'原日转独立'):'撤下，保留历史';
              return t.day+' '+t.title+' → '+whereTo+later.map(s=>'\n'+slotText(s)+(keep?' · 保留':s.src!=='task'?' · 保留独立约定':s.flex?' · 释放':' · 另选约定去向')).join('');
            }).join('\n')};
        }
      });
      if(!how)return false;
      const keep=how==='independent';
      for(const t of remaining){
        if(!keep){await release(t,changes);t.cancelled=true;t.held=false;continue}
        if(!used(t)){
          t.sourceLog=[...t.sourceLog||[],t.source];t.source='';t.sourceTitle='';t.held=false;continue;
        }
        // Separate identity for new work. Never reassign a historical time row.
        const day=t.day<dayKey()?dayKey():t.day;
        const next=F.create(b,day,t,{title:t.next||t.title,source:'',sourceTitle:'',sourceLog:[t.source],
          continuations:[{id:t.id,created:true,note:t.feedback||t.title,at:Date.now()}]});
        t.forward=next.id;t.pending=false;t.held=false;
        if(b.primary[t.day]===t.id&&day===t.day)b.primary[day]=next.id;
        for(const s of slots(t).filter(s=>s.date+'T'+s.start>ymd(new Date())+'T'+hm(new Date())&&t.day===day)){
          for(const {date,row} of s.parts){
            let edit=changes.find(([c,k])=>c==='days'&&k===date);
            if(!edit){edit=['days',date,getDay(date)];changes.push(edit)}
            const part=byId(edit[2].plan,row.id);
            if(part)part.taskId=next.id;
          }
        }
      }
    }
    else if(state!=='已完成'&&!await askUser('「'+x.title+'」没有未完成的安排，历史投入保留。',verb,true))return false;
    x.state=state;delete x.derivedProgress;return true;
  }
  async function move(b,t,d,changes,keep){
    if(!validDate(d)||d===t.day)throw Error('请选择另一天');
    if(used(t))throw Error('已执行，请安排剩余工作');
    if(t.rule&&byId(b.rules,t.rule)?.mode!=='quota'&&b.tasks.some(o=>o.series===t.series&&o.day===d&&planTimeOpen(o))){
      const choice=await decide({title:'目标日期已有这项活动',body:t.title+' · '+t.day+' → '+d,
        options:[['1','保留两次'],['2','只做目标日这次','跳过 '+t.day+' 的原安排',true]]});
      if(choice==='2'){await release(t,changes);t.cancelled=true;return true}
      if(choice!=='1')return false;
    }
    const r=byId(b.rules,t.rule);
    if(r?.mode==='quota'&&weekStart(t.day)!==weekStart(d)&&!await askUser('本周 '+quota(r,b,t.day)+' → 待执行减一\n目标周 '+quota(r,b,d)+' → 待执行加一。确认？'))return false;
    await release(t,changes,d,keep);
    b.moves.push({id:t.id,title:t.title,from:t.day,to:d,at:Date.now()});
    if(b.primary[t.day]===t.id)delete b.primary[t.day];
    t.day=d;t.exception=true;
    return true;
  }
  function forward(b,t,d,dest){
    if(!validDate(d))throw Error('请选择后续日期');
    const target=dest||F.create(b,d,t,{source:t.source||'',sourceTitle:t.sourceTitle||'',series:t.series||'',rule:t.rule||'',instance:t.instance||'',title:t.next||t.title});
    if(target===t||!planTimeOpen(target)||target.day!==d||d===t.day)throw Error('请核对后续日期');
    const note=t.next||t.feedback||interruptPending(t.id)?.note||t.title;
    (target.continuations??=[]).push({id:t.id,note,created:!dest,at:Date.now()});
    t.forward=target.id;t.pending=false;
    return target;
  }
  async function undo(b,t){
    if(t.forward){
      const dest=byId(b.tasks,t.forward),link=dest?.continuations?.find(c=>c.id===t.id);
      if(!link)throw Error('后续关系发生了变化');
      const protectedStep=used(dest)||dest.updatedAt||slots(dest).length||dest.continuations.length>1||b.primary[dest.day]===dest.id||dest.forward;
      if(protectedStep&&!await askUser('后续已有修改、引用或投入，将保留「'+dest.title+'」及其记录，仅撤销接续。'))return false;
      dest.continuations=dest.continuations.filter(c=>c!==link);
      if(link.created&&!protectedStep){dest.cancelled=true;dest.withdrawn='撤销接续'}
      delete t.forward;
    }
    const src=byId(b.sources,t.source);
    if(src&&!F.active(src)){
      if(!await askUser('来源已关闭，同时重新启用该来源？'))return false;
      src.state='推进中';src.archived=false;
    }
    if(t.withdrawn==='规则变动')delete t.withdrawn;
    if(t.versions?.some(v=>v.slots.length)&&!slots(t).length&&!await askUser('仅恢复任务，不覆盖已有占用。可在详情重新排时间。'))return false;
    Object.assign(t,{done:false,cancelled:false,held:false,pending:false,completedAt:null,outcome:'',actionEpoch:newId(),exception:true});
    return true;
  }
  const batch=(b,rows=[])=>[['meta','planning',b],['meta',checklistKey,model().syncPlans(model().current(),b.tasks)],...rows];
  async function launch(b,t,changes=[]){
    if(S.meta.timer?.taskId===t.id){jClose();location.hash='home';return}
    const actualPlace=await chooseActual();
    await planTimeStart(t,false,{rows:batch(b,changes),unbound:true,actualPlace,afterCommit:()=>{uiState.pack=false;uiState.action=true;location.hash='home'}});
  }
  function resultPanel(t){
    panel('这一步的结果',text(t.title+' · '+spent(t))+(t.pending?text('实际时间已保存，可以稍后补填结果。'):'')+
      select('outcome','本次结果',option('','请选择本次进展','')+join(['完成了一部分','没有进展','今天稍后继续','暂时搁置','只保存时间','做完这一步',...(t.source&&!t.rule?['整件任务也已完成']:[])],k=>option(k,k,'')))+
      fieldIn('feedback','停在哪里 / 产生的效果',t.feedback)+fieldIn('next','下一步',t.next)+
      select('follow','接下来',option('','仅记录结果')+option('tomorrow','明天继续')+option('date','另日继续'))+
      fieldIn('later','接续日期',addDays(dayKey(),1),'date')+fieldIn('finishedDay','实际完成生活日',dayKey(),'date'),'saveResult',t.id);
    const form=modal,{outcome,follow,later,finishedDay}=form.elements;
    const sync=()=>{
      const complete=['做完这一步','整件任务也已完成'].includes(outcome.value);
      const show=(field,visible)=>{field.disabled=!visible;field.parentElement.hidden=!visible};
      show(finishedDay,complete);
      show(follow,!!outcome.value&&!complete&&!['暂时搁置','只保存时间'].includes(outcome.value));
      show(later,!follow.disabled&&follow.value==='date');
      const btn=form.querySelector('[data-flow=saveResult]');
      btn.disabled=!outcome.value;
      btn.textContent=outcome.value==='整件任务也已完成'?'核对整件交付':'保存结果';
    };
    form.onchange=e=>{if(e.target===outcome){follow.value='';if(pending[key]){pending[key].fields.follow='';persist()}}sync()};
    modal.querySelector('[data-flow=close]').textContent='稍后再填';
    sync();
  }
  async function chooseDest(b,t,d,x){
    const related=b.tasks.filter(o=>o!==t&&o.day===d&&planTimeOpen(o)&&(t.source&&t.source===o.source||t.series&&t.series===o.series));
    if(!related.length)return null;
    const k=await decide({title:'选择后续 · '+d,options:[['','另做一步'],...related.map(o=>[o.id,'接到「'+o.title+'」',where(o)+' · '+spent(o)])]});
    if(k===null)throw Error('未保存，可重新选择');
    return byId(related,k)||null;
  }

  async function handle(el){
    const {flow:a,key:id,value:v}=el.dataset,d=dayKey(),original=S.meta.planning,b=clone(book()),t=byId(b.tasks,id),src=byId(b.sources,id),r=byId(b.rules,id);
    if(!journalDialog().open||!modal?.isConnected){modal=null;key=''}
    const x=modal?.isConnected?values():{},changes=[];
    let target;
    const close=()=>{if(journalDialog().open)jClose();modal=null;key=''};
    if(a==='close'){if(key&&pending[key]){close();render(true);toast('已保留草稿，可在任务堆继续填写');return}return close()}
    if(a==='discardFx'){if(!await askUser('尚未提交的内容将丢失。','丢弃草稿',true))return;delete pending[key];persist();close();render(true);return}
    if(a==='draft'){
      const [,save,k,val]=id.split('/');
      const cmd={saveTaskFx:'edit',saveDay:k?'arrange':'add',savePractice:'assign',saveSource:'editSource',saveRule:'rule',saveResult:'result',saveSlot:'slot',saveGoal:'goal',saveMove:'move',savePause:'pause'}[save];
      return handle({dataset:{flow:cmd,key:cmd==='add'?val:k,value:val}});
    }
    if(el.closest?.('.fx-form')&&base!==S.meta.planning)throw Error('记录已变更，请重新打开核对');
    if(el.closest?.('.fx-form')&&opened!==[d,ymd(new Date())].join('/')&&!await askUser('已跨日，当前生活日 '+d+'，操作日期 '+(x.day||t?.day||d)+'。继续？'))return;
    if(key&&pending[key]?.stamp!==undefined&&pending[key].stamp!==(base?._t||0)&&a.startsWith('save')&&!await askUser('草稿保存后计划已变动，确认已核对最新记录？'))return;
    if(['month','weekView','day','axis','locations'].includes(a)){
      let date=id;
      if(a==='axis'&&!v&&id===d&&uiState.mode!=='axis'&&!location.hash.includes('date='))date=ymd(new Date());
      if(a==='day'&&el.closest?.('.fx-tabs')&&uiState.mode==='axis'&&uiState.owner&&id===sel&&uiState.civil===sel)date=uiState.owner;
      else if(a==='day'&&uiState.mode==='axis'&&date===ymd(new Date())&&hm(new Date())<'04:00')date=d;
      if(a!=='weekView')uiState.picking='';uiState.mode=a;try{sessionStorage.setItem(scopedKey('calendar-mode'),a)}catch{}close();
      if(a==='axis'){
        const slot=v&&byId(planTimeRows(date),v);
        if(slot&&tlMinute(slot.start)<tlMorning)tlState.earlyDate=date;
        uiState.civil=date;uiState.owner=slot?byId(b.tasks,slot.taskId)?.day:null;
      }
      if(route!=='tl'){location.hash='tl?date='+date;return}
      if(sel!==date){sel=date;history.replaceState(null,'','#tl?date='+date)}
      render(true);$('#workspace').scrollTop=0;
      if(a==='axis'&&v)requestAnimationFrame(()=>document.querySelector('[data-row="'+CSS.escape(v)+'"]')?.scrollIntoView({block:'center'}));
      return;
    }
    if(a==='section'){uiState.section=id;render(true);return}
    if(a==='filter'||a==='legacy'||a==='pool'||a==='week'){
      desk.part=a==='legacy'?'daily':a==='week'?'week':'pool';
      if(a==='filter')uiState.filter=id;
      close();render(true);return;
    }
    if(a==='pack'){uiState.pack=true;uiState.action=false;close();return changeMode(false)}
    if(a==='newPlace'){
      const name=await askText('新地点名称');if(!name?.trim())return;
      const s=model().copy(model().current());model().changePlace(s,'',name);
      await journalWrite([['meta',checklistKey,s]]);
      return handle({dataset:{flow:'here'}});
    }
    if(a==='here')return panel('确认当前位置',text('只记录已到达的位置。目的地和路线在出门检查中管理。')+join(places(),p=>B('locate',p.name,p.id))+B('locate','暂不确定')+B('newPlace','＋ 新地点')+B('pack','管理地点与路线'));
    if(a==='choose')return panel('选择当前行动',join(list(d,b).filter(F.usable),o=>B('select',o.title+' · '+where(o),o.id))+B('add','临时添加',d));
    if(a==='free')return tlNote(planTimeCat(),false);
    if(a==='source')return sourcePanel(src,b);
    if(a==='editSource')return editSource(b,src);
    if(a==='detail')return detail(t,b);

    if(a==='withdraw'&&planTimeStats(t).running)throw Error('请先结束当前行动');
    if(a==='goal'){
      const g=byId(b.directions,id)||{};
      const ts=goalSteps(b,id);
      return panel('长线方向',join(Object.entries({title:'能力期待',why:'原因',change:'希望的变化',stage:'阶段目标',sub:'子任务',progress:'进展',effect:'推进效果',start:'起始日',end:'结束日'}),([k,l])=>fieldIn(k,l,g[k],['start','end'].includes(k)?'date':'text'))+
        directionSummary(b,g,ts)+group('接下来要做',join(ts.filter(F.usable),o=>card(o,b,true)))+group('最近实际做了',join(ts.filter(used),o=>card(o,b,true)))+group('产生的效果',join(ts.filter(o=>o.feedback),o=>B('detail',o.day+' '+o.feedback,o.id)))+B('week','本周重点'),'saveGoal',id);
    }
    if(a==='weekPick'){uiState.picking=id;return handle({dataset:{flow:'weekView',key:d}})}
    if(a==='cancelPick'){uiState.picking='';render(true);return}
    if(a==='pick'&&uiState.picking&&uiState.mode==='weekView'&&route==='tl'){const k=uiState.picking;uiState.picking='';return editTask(b,null,id,byId(b.sources,k))}
    if(a==='pick')return panel('加入 '+id,join(b.sources.filter(F.active),o=>sourceRow(o,b,id))+B('add','直接添加',id));
    if(a==='arrange'||a==='add'||a==='edit'||a==='focusDay'||a==='assign'){
      if(a==='assign'&&r.mode!=='quota'&&b.tasks.some(o=>o.rule===id&&o.day===(v||d)&&planTimeOpen(o)))return detail(b.tasks.find(o=>o.rule===id&&o.day===(v||d)&&planTimeOpen(o)),b);
      return editTask(b,a==='edit'?t:null,a==='add'?id:t?.day||v||d,src,r,a==='focusDay'?id:'');
    }
    if(a==='rule')return ruleForm(r,v&&v>=d?v:d);
    if(a==='pause')return panel('被打断了',fieldIn('note','回来时从哪里继续？'),'savePause',id);
    if(a==='result')return resultPanel(t);
    if(a==='stop')return planTimeStop(k=>{close();render(true);if(k)resultPanel(byId(book().tasks,k))});
    if(a==='actual')return tlEditor('tl',F.rows().find(o=>o.row.id===id).row,v)
    if(a==='backfill')return tlEditor('tl',{taskId:id,start:'09:00',end:'09:30',label:t.title},t.day)
    if(a==='slot')return panel('安排时间 · '+t.day,slotFields(byId(slots(t),v))+text('00:00–03:59 归入次日凌晨 '+addDays(t.day,1)),'saveSlot',id,v);
    if(a==='link')return panel('关联来源',text('随此行动一起归属的投入 · '+spent(t))+join(b.sources.filter(F.active),y=>B('bind',y.title,id,'',y.id))+B('bind','解除关联',id));
    if(a==='move')return panel(used(t)?'安排剩余工作':'移到另一天',text(t.title+' · '+slots(t).map(slotText).join('、'))+dateField(addDays(d,1))+(used(t)?fieldIn('next','下一步',t.next):check('keep','保留钟点，否则改为灵活',true)),'saveMove',id);
    if(a==='now'||a==='extra'||a==='practice'){
      if(src&&!F.active(src))throw Error('请先重新启用来源');
      if(src?.start&&d<src.start&&!await warn(src,d))return;
      const related=b.tasks.filter(o=>src?o.source===id:o.rule===id);
      const today=related.filter(o=>o.day===d&&planTimeOpen(o));
      if(a==='now'&&related.length||a==='practice'&&today.length>1)return src?sourcePanel(src,b,true):panel('选择这一次',join(today,o=>card(o,b)));
      const created=a==='practice'?today[0]||F.create(b,d,{...r,id:''},{rule:id,series:r.series||id,instance:newId()}):F.create(b,d,src);
      if(a==='extra'){
        const title=await askText('今天额外做哪一步？',src.title);if(!title?.trim())return;
        created.title=title.trim();created.custom=true;
      }
      return launch(b,created);
    }
    if(a==='start'){
      if(t.pending)return resultPanel(t);
      if(!await warn(byId(b.sources,t.source),d,t.day===d))return;
      if(t.day>d){
        const how=await decide({title:'提前做「'+t.title+'」？',body:'原排 '+t.day,options:[['1','移动到今天','原日期不再安排'],['2','今天额外做一步','保留原安排']]});
        if(how==='1'){if(!await move(b,t,d,changes,false))return;if(t.cancelled){await commit(b,changes);close();render(true);return}}
        else if(how==='2')return launch(b,F.create(b,d,t,{source:t.source||'',rule:t.rule||'',series:t.series||'',instance:newId()}));
        else return;
      }else if(t.day<d){
        const dest=await chooseDest(b,t,d);await release(t,changes);
        return launch(b,forward(b,t,d,dest),changes);
      }
      return launch(b,t,changes);
    }
    if(a==='savePause'){
      const draft=interruptBegin(t);draft.note=x.note;
      return interruptSave(draft,()=>{delete pending[key];persist();close();render(true)});
    }
    switch(a){
      case 'saveGoal':{
        if(!x.title.trim())throw Error('请写下方向');
        if(id)Object.assign(byId(b.directions,id),x);else b.directions.push({...x,id:newId()});break;
      }
      case 'locate':
        if(safeTrip())throw Error('出行中请通过到达或改道确认位置');
        b.here=id;delete b.choice;break;
      case 'select': b.choice={id,day:d,place:here(b,model().current())};break;
      case 'saveSource':{
        if(!x.title.trim()||x.clock&&(!x.due||!/^([01]\d|2[0-3]):[0-5]\d$/.test(x.clock)))throw Error('请填写标题，有具体时刻还需截止日');
        const old=clone(src),y=src||{id:newId(),state:'未开始'};
        for(const k of ['title','due','clock','start','from','directionId','value','sub'])y[k]=x[k].trim();
        readDefaults(y,x);
        if(!src)b.sources.unshift(y);
        const related=b.tasks.filter(o=>o.source===id&&id&&!used(o)&&planTimeOpen(o)&&o.day>=d);
        if(x.propagate&&related.length&&!await askUser('核对以下未开始步骤，将分别更新仍沿用的地点和物品：'+related.map(o=>o.day+o.title).join('、')))return;
        for(const o of related){
          if(!o.custom&&o.title===old.title)o.title=y.title;
          if(!x.propagate)continue;
          if(!o.inherited?.placeOverride&&JSON.stringify(placeIds(o))===JSON.stringify(placeIds(old))&&!!o.uncertain===!!old.uncertain)for(const k of ['places','placeId','placeName','uncertain'])o[k]=clone(y[k]);
          if(!o.inherited?.itemOverride&&things(o)===things(old))o.items=clone(y.items);
        }
        if(x.attend){
          if(!x.startTime||!x.endTime)throw Error('请填写出席时段');
          if(!await warn(y,x.day))return;
          target=F.create(b,x.day,y);const rows=await timelineRows(target,{...x,fixed:true});if(!rows)return;changes.push(...rows);
        }
        if(!src&&uiState.filter==='已归档')uiState.filter='全部';break;
      }
      case 'saveDay':case 'savePractice':case 'saveTaskFx':{
        if(x.estimate&&+x.estimate<1)throw Error('预计时长请填写正数');
        if(!x.title.trim()||!validDate(x.day))throw Error('请填写行动和日期');
        if(!await warn(src||byId(b.sources,t?.source),x.day))return;
        target=t||F.create(b,x.day,src||(r?{...r,id:''}:{}),{title:x.title.trim(),...(r?{rule:id,series:r.series||id,instance:newId()}:{})});
        if(t&&t.day!==x.day)throw Error('日期已改变');
        const beforePlace=where(target),beforeItems=things(target);
        readDefaults(target,x);
        target.inherited={placeOverride:!!target.inherited?.placeOverride||beforePlace!==where(target),itemOverride:!!target.inherited?.itemOverride||beforeItems!==things(target)};
        target.title=x.title.trim();target.updatedAt=Date.now();target.custom=target.title!==byId(b.sources,target.source)?.title;
        if(t)t.exception=true;
        if(x.primary)b.primary[x.day]=target.id;else if(b.primary[x.day]===target.id)delete b.primary[x.day];
        const rows=await timelineRows(target,x);if(!rows)return;changes.push(...rows);break;
      }
      case 'saveRule':if(!await revise(b,r,ruleData(x)))return;break;
      case 'toggleRule':if(!await revise(b,r,{...r,start:d,paused:!r.paused}))return;break;
      case 'saveSlot':{
        if(!x.startTime)throw Error('请填写时刻');
        const rows=await timelineRows(t,x,v);if(!rows)return;changes.push(...rows);t.exception=true;break;
      }
      case 'unslot':if(!await askUser(t.title+' · '+slotText(byId(slots(t),v)),'撤下时段',true))return;changes.push(...planTimeSave(t,{removeId:v}));break;
      case 'primary':if(b.primary[t.day]===id)delete b.primary[t.day];else b.primary[t.day]=id;break;
      case 'saveMove':{
        if(!await warn(byId(b.sources,t.source),x.day))return;
        if(used(t)){await release(t,changes);t.next=x.next;target=forward(b,t,x.day,await chooseDest(b,t,x.day))}
        else{if(!await move(b,t,x.day,changes,x.keep))return;target=t}
        break;
      }
      case 'done':case 'saveResult':{
        if(planTimeStats(t).running||!planTimeOpen(t))throw Error('请先停止计时或恢复行动');
        const result=a==='done'?'做完这一步':x.outcome;
        if(!result)throw Error('请先选择本次结果');
        t.pending=false;t.outcome=result;t.feedback=x.feedback??t.feedback??'';t.next=x.next??t.next??'';
        (t.resultLog??=[]).push({day:d,outcome:result,feedback:t.feedback,next:t.next,id:newId()});
        const parent=byId(b.sources,t.source);
        if(F.active(parent)&&['完成了一部分','做完这一步'].includes(result)){parent.state='推进中';delete parent.derivedProgress}
        if(['做完这一步','整件任务也已完成'].includes(result)){
          t.done=true;t.completedAt=Date.now();t.finishedDay=x.finishedDay||d;
          if(t.finishedDay>d)throw Error('不能补登未来完成');
          await release(t,changes);
          if(result==='整件任务也已完成'&&!await closeSource(b,parent,'已完成',changes))return;
        }else if(result==='暂时搁置'){t.held=true;await release(t,changes)}
        else if(x.follow){
          const date=x.follow==='tomorrow'?addDays(d,1):x.later;
          if(!await warn(parent,date))return;
          await release(t,changes);target=forward(b,t,date,await chooseDest(b,t,date));
        }
        break;
      }
      case 'withdraw':case 'promote':
        if(!t.source&&!t.rule){
          const o={id:newId(),title:t.title,state:used(t)?'推进中':'未开始',places:placeIds(t),placeId:t.placeId||'',placeName:t.placeName||'',items:clone(t.items)};
          b.sources.unshift(o);t.source=o.id;
        }
        if(a==='withdraw'){if(!await askUser(t.day+' '+t.title+' 将退出日程，历史投入保留。','撤下这一步',true))return;await release(t,changes);t.cancelled=true;t.exception=true}
        break;
      case 'bind':(t.sourceLog??=[]).push(t.source||'');t.source=v;break;
      case 'undo':if(!await undo(b,t))return;break;
      case 'closeSource':if(!await closeSource(b,src,v,changes))return;break;
      case 'archive':src.archived=!src.archived;break;
      case 'reopen':src.archived=false;src.state='推进中';break;
      default:throw Error('操作已失效');
    }
    if(b.choice){
      const chosen=byId(b.tasks,b.choice.id);
      if(!chosen||!F.usable(chosen)||chosen.day!==b.choice.day||b.choice.day!==d||b.choice.place!==here(b,model().current()))delete b.choice;
    }
    if(t&&!planTimeOpen(t)&&b.primary[t.day]===id)delete b.primary[t.day];
    if(original!==S.meta.planning||d!==dayKey())throw Error('记录或日期已变，请重新核对');
    await commit(b,changes,true,[],key?[[draftKey,key]]:[]);
    if(key)delete pending[key];
    close();render(true);
    if(a==='saveResult')toast('已保存执行结果');
    if(a==='closeSource')toast('整件任务'+v+'，历史投入已保留');
    if(target&&target.day!==sel||target&&route==='plan')panel('已安排到 '+target.day,text(target.title)+go('day','查看当天',target.day));
  }
  function safeTrip(){return model().current().trip}
  document.addEventListener('click',e=>{
    const el=e.target.closest('[data-flow]');if(!el)return;
    e.preventDefault();guard(async()=>{try{await handle(el)}catch(err){if(journalDialog().open)showJournalError(err.message);else toast(err.message)}});
  });
  let lastMinute,lastRisk;
  async function ensure(){
    if(!ready||document.hidden)return;
    window.dispatchEvent(new Event('stream:minute'));
    if(desk.busy||tlState.busy||journalDialog().open||activeDecision||document.body.classList.contains('page-sliding'))return;
    const d=dayKey(),current=book(),b=current.rules.length?clone(current):current;
    if(b.rules.length&&F.generate(b,[...F.range(d,14),...route==='tl'?F.range(weekStart(sel),7):[]])){
      await guard(async()=>{await commit(b);render(true)});
    }
    const tick=Math.floor(Date.now()/60000);
    const risk=[d,ymd(new Date()),tlNeedsCheck(S.meta.timer),...b.sources.filter(x=>x.due&&F.outstanding(x)).map(urgency)].join('/');
    if(document.activeElement?.matches('input,textarea,select')||document.body.classList.contains('page-sliding'))return;
    if((lastRisk!==undefined&&lastRisk!==risk||lastMinute!==undefined&&lastMinute!==tick&&(route==='home'&&$('.fx.action-page')||route==='tl'&&uiState.mode==='day'))&&['home','plan','tl'].includes(route))render(true);
    lastRisk=risk;
    lastMinute=tick;
  }
  document.addEventListener('stream20:loaded',()=>setTimeout(ensure,0));
  let checked='';
  document.addEventListener('stream20:render',()=>{
    if(route==='tl'&&checked!==sel&&ready){checked=sel;setTimeout(ensure,40)}
  });
  document.addEventListener('visibilitychange',ensure);
  window.addEventListener('pageshow',ensure);
  window.addEventListener('focus',ensure);
  document.addEventListener('resume',ensure);
  setInterval(()=>{
    if(document.hidden||!ready)return;
    const now=new Date();
    if(lastMinute!==Math.floor(+now/60000)||lastRisk?.includes('已到截止时间')&&now.getSeconds()>0)ensure();
  },1000);
  async function chooseActual(){
    const name=byId(places(),here(book(),model().current()))?.name;
    if(!name)return '';
    const pick=await decide({title:'本次实际地点',body:'不改变计划地点',options:[[name,name],['','本次留空']]});
    if(pick===null)throw Error('没有启动计时');
    return pick;
  }
  function links(kind,date,row,start){
    const actual=kind==='tl',b=book(),d=F.belongs(date,start);
    const opts=join(b.tasks.filter(t=>actual||planTimeOpen(t)),t=>option(t.id,t.day+' · '+t.title,row.taskId));
    return '<p id="tl-owner"></p><label>归属<select id="tl-link">'+option('',actual?'只记实际':'只留时间',row.taskId)+
      (!actual&&!row.id?option('new','新增并安排（备注作标题）'):'')+opts+'</select></label>'+
      (actual?'<label>对应时段<select id="tl-part"></select></label><label>实际地点<input id="tl-place" value="'+esc(row.actualPlace||'')+'"></label>'+
        '<label>计入额度<select id="tl-budget">'+option('','不扣减')+choices(b.rules.filter(r=>r.mode==='budget'),row.budget)+'</select></label>':'');
  }
  function bindLinks(){
    const {date,row,kind}=tlState.editor;
    const draw=()=>{
      const start=$('#tl-start').value,d=F.belongs(date,start),t=byId(book().tasks,$('#tl-link').value);
      $('#tl-owner').textContent=date+' '+start+' · '+(start<'04:00'?'次日凌晨 · ':'')+'归入 '+d+' 日计划';
      if(kind==='tl'){
        const parts=t?slots(t):planTimeChoices(d).filter(p=>!p.taskId);
        $('#tl-part').innerHTML=option('','不指定')+join(parts,s=>option(s.id,s.date+' '+slotText(s)+' '+s.label,s.parts.some(p=>p.row.id===row.planId)?s.id:''));
        if(row.planId&&!$('#tl-part').value&&row.taskId===t?.id)$('#tl-part').insertAdjacentHTML('beforeend',option(row.planId,'保留旧关联',row.planId));
      }
    };
    $('#tl-link').onchange=draw;$('#tl-start').onchange=draw;draw();
  }
  async function linkValue(value,editor){
    const {date,row,kind}=editor,b=clone(book()),id=$('#tl-link').value,d=F.belongs(date,value.start);
    if(editor.base!==S.meta.planning)throw Error('计划已改变，请重新核对');
    if(editor.opened!==dayKey()+' '+ymd(new Date())&&!await askUser('已跨日，仍保存至 '+date+' '+value.start+'？'))return false;
    if(kind==='tl'){
      const part=$('#tl-part').value;
      if((row.taskId||'')!==id||(row.planId||'')!==part)value.linkLog=[...row.linkLog||[],{taskId:row.taskId||'',planId:row.planId||'',at:Date.now()}];
      delete value.taskId;delete value.planId;
      if(id)value.taskId=id;if(part)value.planId=part;
      value.actualPlace=$('#tl-place').value.trim();value.budget=$('#tl-budget').value;
      return;
    }
    if(!id&&!row.taskId)return;
    if(!id){delete value.taskId;value.src='manual';return}
    const t=id==='new'?F.create(b,d,{},{title:value.label}):byId(b.tasks,id);
    if(!planTimeOpen(t)||t.day!==d)throw Error('请选择 '+d+' 的有效日任务');
    if(row.taskId&&row.taskId!==id)throw Error('请先解除原关联再改绑');
    const extra=planTimeSave(t,{...value,id:row.id||'',append:!row.taskId,label:value.label||t.title},true);
    uiState.owner=d;uiState.civil=date;
    return tlPersist([],batch(b,extra));
  }
  return Object.assign(uiState,{detail:t=>detail(t,book()),legacy:(a,id)=>handle({dataset:{flow:a,key:id}}),links,bindLinks,linkValue,actualPlace:chooseActual,otherDay:t=>detail(t,book()),pool,calendar,deadlines,home,showHome,button,ensure});
})();
