function scheduleTimeField(attrs,label,value,optional=false){
  return '<input readonly role="button" inputmode="none" aria-haspopup="dialog" data-schedule="time" '+
    (optional?'data-optional placeholder="选择时间" ':'')+attrs+' aria-label="'+esc(label)+'" value="'+esc(value==='24:00'?'00:00':value)+'">';
}

const journalDialog = () => $('#journal-dialog');

const journalButton = (act, label, attrs = '', cls = 'btn ghost sm') => '<button type="button" class="' + cls + '" data-act="' + act + '" ' + attrs + '>' + esc(label) + '</button>';

const dataAttr = (k, v) => 'data-' + k + '="' + esc(v) + '"';

const jClose = () => journalDialog().close();

function openJournalDialog(html) {
  const d = journalDialog();
  d.innerHTML = html;
  d.scrollTop=0;
  if (!d.open) {
    d.showModal();
  }
}

const tlState = {
  busy: false,
  asked: null,
  undo: null
};

function offerJournalUndo(label, run) {
  clearTimeout(tlState.undo?.timer);
  tlState.undo = {
    label: label,
    run: run,
    timer: setTimeout(() => {
      tlState.undo = null;
      updateUndo();
    }, 10000)
  };
  updateUndo();
}

async function journalWrite(changes,check=[],consume=[]) {
  if(typeof flowCore!=='undefined'){
    const prior=S.meta.planning;
    const risks=flowCore.scheduleRisks(changes);
    if(risks.length&&!await askUser(risks.join('\n')+'\n确定仍保留安排，取消返回修改。原截止时间不会随排期改变。','仍保留安排'))throw Error('已取消，原记录未变');
    if(prior!==S.meta.planning)throw Error('计划已变，请重新核对');
    flowCore.batch(changes);
  }
  // 仅为提前安排的日期保留最后一版简表。与计划同一事务，不回填旧日期。
  if(typeof rememberPreparedPlans==='function')rememberPreparedPlans(changes);
  // Read dependencies are checked in the very same IDB transaction as the writes.
  // The standalone timeline is also exercised without the optional recovery module.
  if(typeof interruptBatch==='function')({changes,check}=interruptBatch(changes,check));
  if(typeof actionBatch==='function')({changes,check}=actionBatch(changes,check));
  if(mode==='local' && ((typeof journalChangedElsewhere!=='undefined'&&journalChangedElsewhere) ||
    (typeof journalUnreadable!=='undefined'&&journalUnreadable)))throw Error('本地记录已改变或暂时无法读取，请刷新后重试。');
  if (changes.some(([c, k]) => c === 'meta' && k === 'tlcats')) {
    changes = [ ...changes, [ 'meta', 'tlcatsUpdated', {} ] ];
  }
  if(typeof chatSourceChanges==='function')changes=chatSourceChanges(changes);
  const keys=new Set(changes.map(([c,k])=>JSON.stringify([c,k])));
  if(keys.size!==changes.length)throw Error('同一份记录有两处更改，请重新确认。');
  for(const [c,k,expected] of check){
    if(JSON.stringify(S[c][k])!==JSON.stringify(expected))throw Error('记录已经改变，请重新确认。');
  }
  check=check.filter(([c,k])=>!keys.has(JSON.stringify([c,k])));
  const stamp = Date.now(), rows = changes.map(([c, k, v]) => [ c, k, v === undefined || Array.isArray(v) ? v : {
    ...v,
    _t: stamp
  } ]);
  if(S.meta.pendingTimer&&rows.some(([c,k,v])=>c==='meta'&&k==='timer'&&v)&&!rows.some(([c,k])=>c==='meta'&&k==='pendingTimer'))throw Error('请先到「我的记录」确认恢复的计时。');
  const old=rows.map(([c,k])=>S[c][k]);
  await writeRows(rows,old,check,consume);
  for(const [c,k,v] of rows){
    if(v===undefined)delete S[c][k];else S[c][k]=v;
    if(c==='meta'&&k.startsWith('chat:')&&typeof chat!=='undefined'&&chat.doc?.id===k.slice(5)){
      if(v?.sources)chat.doc.sources=clone(v.sources);else delete chat.doc.sources;
    }
  }
  queueRefresh(changes);
}

const showJournalError = msg => {
  if (journalDialog()?.open && $('#j-error')) {
    $('#j-error').textContent = msg;
  } else {
    toast(msg);
  }
};

const tlOptions = id => [ ...tlCats(), ...id && !tlCats().some(c => c.id === id) ? [ tlCat(id) ] : [] ].map(c => '<option value="' + esc(c.id) + '"' + (c.id === id ? ' selected' : '') + '>' + esc(c.name) + '</option>').join('');

const tlTint = id => /^#[\da-f]{6}$/i.test(tlCat(id).color) ? tlCat(id).color : '#837e78';

function tlPlanDates(span){
  return span?.parts.length===2?Object.fromEntries(span.parts.map(({date,row})=>[date,row.id])):null;
}
function tlTimerWithDates(timer){
  if(!timer?.planId||timer.planDates)return timer;
  // Infer a missing map only from an unambiguous pair of stored IDs.
  let span;
  for(const date in S.days){
    for(const plan of S.days[date].plan||[]){
      if(plan.id!==timer.planId)continue;
      if(span||!plan.spanId||timer.taskId&&timer.taskId!==plan.taskId)return timer;
      span=planTimeSpan(date,plan);
    }
  }
  const planDates=tlPlanDates(span);
  return planDates?{...timer,planDates}:timer;
}
function tlMatchesPlan(timer,id){
  return id&&(timer.planId===id||timer.planDates&&Object.values(timer.planDates).includes(id));
}
function tlLines(day,k,now=new Date()){
  const timer=tlTimerWithDates(S.meta.timer),live=tlLiveSlice(timer,k,now),other={};
  if(day.plan?.length){
    for(const [date,d] of Object.entries(S.days))if(date!==k&&(d.tl||d.tlShort))other[date]=[...d.tl||[],...d.tlShort||[]];
    // Old clients copied the starting planId onto both dates. Resolve only
    // the opposite half of a verified pair, in the read model alone.
    for(const p of day.plan){
      if(!p.spanId)continue;
      const peer=planTimeSpan(k,p).parts.find(part=>part.date!==k);
      if(!peer)continue;
      const remap=(rows,from,to)=>rows?.map(r=>r.planId===from&&(!r.taskId||r.taskId===p.taskId)?{...r,planId:to}:r);
      day={...day,tl:remap(day.tl,peer.row.id,p.id),tlShort:remap(day.tlShort,peer.row.id,p.id)};
      if(other[peer.date])other[peer.date]=remap(other[peer.date],p.id,peer.row.id);
    }
    if(timer?.planId&&day.plan.some(p=>tlMatchesPlan(timer,p.id))){
      for(const {date,row} of tlSplit(timer,now,true))if(date!==k)other[date]=[...(other[date]||[]),row];
    }
  }
  const midnight=tlInstant(k+'T00:00:00'),next=tlInstant(addDays(k,1)+'T00:00:00');
  const elapsed=Math.max(0,Math.min(+now,next)-midnight);
  const s=tlSummary(day,tlHorizon(k,now),live,other,{date:k,midnight,elapsed});
  const lines=[...s.categories].sort((a,b)=>b[1]-a[1]).map(([id,n])=>tlCat(id).name+' · '+tlSpent(Math.round(n*60000))+(id===live?.cat?(live.end==='24:00'?'（已跨日继续）':'（进行中）'):''));
  if(typeof flowCore!=='undefined'){
    const recorded=flowCore.facts(k,()=>true,k,true);
    lines.unshift('自然日已记录 '+tlSpent(recorded.ms)+flowCore.explain(recorded)+(live?' · 进行中另计':''));
  }
  for(const b of day.tlShort||[])lines.push('其中短时投入 · '+b.start+'　'+(b.label||tlCat(b.cat).name)+' · '+tlSpent(tlRowMs(b)));
  for(const r of day.tl||[])if(tlOffsetJump(r))lines.push('其中 '+tlRealLabel(r));
  lines.push('未记录 · '+tlSpent(Math.round(s.unrecorded*60000)));
  return {s,lines};
}
function tlOffsetJump(r){
  return tlPrecise(r)?tlWallEnd(r)-tlWallStart(r)-tlRowMs(r):0;
}
function tlRealLabel(r){
  const jump=tlOffsetJump(r);
  return r.start+'–'+r.end+' '+(r.label||tlCat(r.cat).name)+(jump?'（当地时钟'+(jump>0?'前跳':'回拨')+'）':'')+' · 实际 '+tlSpent(tlRowMs(r));
}
function tlPlanState(p){
  const t=p.taskId&&planTimeTasks().find(x=>x.id===p.taskId);
  if(p.taskId&&!planTimeOpen(t)){
    const free=typeof reflow!=='undefined'&&reflow.occupies&&!reflow.occupies(p);
    return (t?.done?'已完成':t?.cancelled?'已取消':'关联已变动')+(free?' · 已释放':'');
  }
  if(!p.taskId&&p.detached&&S.meta.timer?.planId!==p.id)return '已保留为独立约定';
  const now=p.spanId?tlTimerWithDates(S.meta.timer):S.meta.timer;
  return now&&(tlMatchesPlan(now,p.id)||!now.planId&&now.taskId&&now.taskId===p.taskId&&planTimeAll(t).length===1)?'计时中':'';
}
function tlPlanLine(p,s){
  const n=s.byPlan.get(p.id)||0,limit=tlMinute(p.end)-tlMinute(p.start),state=tlPlanState(p);
  if(!n)return '计划 '+p.start+'–'+p.end+' '+tlCat(p.cat).name+' '+(p.label||'')+' → 耗时未记录'+(state?' · '+state:'');
  const text=tlSpent(Math.round(n*60000)),over=n>limit?'，超出 '+tlSpent(Math.round((n-limit)*60000)):'';
  return '计划 '+p.start+'–'+p.end+' '+tlCat(p.cat).name+' '+(p.label||'')+' → 实际做了 '+text+'（'+
    Math.min(100,Math.round(100*n/limit))+'%'+over+(state?'，'+state:'')+'）';
}
function tlMaterials(day,k){
  const {s}=tlLines(day,k);
  return [...[...day.tl||[],...day.tlShort||[]].map(r=>tlRealLabel(r)),...(day.plan||[]).map(r=>tlPlanLine(r,s))].slice(0,120).map(t=>t.slice(0,300));
}

function tlReview(k, d) {
  if (!d.tl?.length && !d.tlShort?.length && !d.plan?.length && !tlLiveSlice(S.meta.timer,k,new Date())) {
    return '';
  }
  return '<a class="card journal-link" href="#tl?date=' + k + '"><strong>今天的时间</strong><span>' + esc(tlLines(d, k).lines.slice(0, 3).join('　')) + '</span><b>›</b></a>';
}

const tlScale=1.25;
const tlMorning=7*60;
const tlFirstMinute=date=>tlState.earlyDate===date?0:tlMorning;
function tlPlanControls(row,state,attrs){
  const action=state?'<span class="tl-state">'+esc(state.split(' · ')[0])+'</span>':
    journalButton('tlFromPlan','开始',attrs+' aria-label="开始 '+esc(row.label||tlCat(row.cat).name)+'"','tl-inline');
  const chat=row.src?.type==='chat'&&AI_ON?'<a class="tl-chat" href="#chat?id='+encodeURIComponent(row.src.chatId)+'">对话 ↗</a>':'';
  return action+chat;
}
function tlDetails(el){
  const row=getDay(sel).plan?.find(r=>r.id===el.dataset.id);
  if(!row)return;
  const attrs=dataAttr('id',row.id)+' data-kind="plan"';
  openJournalDialog('<h2 class="tl-title">'+esc(row.label||tlCat(row.cat).name)+'</h2><p>'+
    esc(row.start+'–'+row.end)+'　'+esc(tlCat(row.cat).name)+'</p><div class="row tl-actions">'+
    tlPlanControls(row,tlPlanState(row),attrs)+(row.taskId&&typeof planner!=='undefined'?planner.flow.button('detail','日安排',row.taskId):'')+journalButton('tlEdit','编辑',attrs)+journalButton('jClose','关闭')+'</div>');
  const link=journalDialog().querySelector('.tl-chat');
  if(link)link.addEventListener('click',jClose);
}

function tlHorizon(date,now){
  const today=ymd(now);
  return date<today?1440:date>today?0:tlMinute(hm(now));
}
function tlBoard(day,now=new Date(),selected=sel){
  const timer=tlTimerWithDates(S.meta.timer),today=ymd(now);
  let live=tlLiveSlice(timer,selected,now);
  // tlSplit deliberately omits zero-duration records. Show the starting
  // point even on the first paint and at an exact midnight boundary.
  if(!live&&timer&&Date.parse(timer.startISO)<=+now){
    const local=tlLocal(+now,timer.zone);
    if(local.date===selected)live={...timer,live:true,start:local.clock,end:local.clock,
      startISO:now.toISOString(),endISO:now.toISOString(),ms:0};
  }
  const exceptional=(day.tl||[]).filter(tlOffsetJump);
  const actual=(day.tl||[]).filter(r=>!tlOffsetJump(r)),plans=day.plan||[];
  const jump=live&&tlOffsetJump(live);
  if(live&&!jump)actual.push(live);
  const past=live?.end==='24:00';
  const prefix=past?'当日计入 ':live&&Date.parse(live.startISO)>Date.parse(timer.startISO)?'今天已计 ':'已持续 ';
  const status=live?'<div class="tl-progress"><div class="tl-live-title"><b>'+(past?'已跨日继续':'正在进行')+'</b> '+esc(live.label||tlCat(live.cat).name)+
    '</div><small>'+live.start+'–<span class="tl-through">'+live.end+'</span><span class="tl-spent" data-prefix="'+prefix+'" data-since="'+Date.parse(live.startISO)+'" data-until="'+(live.end==='24:00'?Date.parse(live.endISO):'')+'">'+prefix+tlSpent(live.ms)+'</span></small></div>':'';
  // A repeated or skipped hour has no unique vertical position on a 24h axis.
  const short=(day.tlShort||[]).reduce((sum,r)=>sum+tlRowMs(r),0);
  const shortLine=short?'<p class="fine">短时投入合计 '+tlSpent(short)+'，明细见当天小结。</p>':'';
  const shifted=exceptional.map(r=>journalButton('tlEdit',tlRealLabel(r),dataAttr('id',r.id)+' data-kind="tl"','tl-shift')).join('');
  const horizon=tlHorizon(selected,now);
  const from=tlFirstMinute(selected),scale=tlScale,top=t=>(t-from)*scale;
  function blocks(rows, kind) {
    // Clip only the drawing. Editing, elapsed time and summaries use the original interval.
    const visible=rows.filter(r=>r.live?tlWallEnd(r)>=from*60000:tlWallEnd(r)>from*60000);
    return tlLayout(visible).map(({r,lane,a:start,b,columns})=>{
      const a=Math.max(from,start);
      const pos='top:'+top(a)+'px;height:'+((b-a)*scale)+'px;left:'+lane/columns*100+'%;width:'+100/columns+'%';
      if(r.live)return '<div class="tl-live" data-clipped="'+Math.round((a-start)*60000)+'" style="'+pos+'">'+status+'</div>';
      const attrs=dataAttr('id',r.id)+' '+dataAttr('kind',kind);
      const plan=kind==='plan',state=plan?tlPlanState(r):'';
      const title=r.label||tlCat(r.cat).name,range=r.start+'–'+r.end;
      const control=plan?tlPlanControls(r,state,attrs):'';
      const name=journalButton(plan?'tlDetails':'tlEdit',title,attrs+' aria-label="'+esc(title+' '+range+' '+state)+'"','tl-row-main');
      const when='<time>'+esc(range)+'</time>';
      return '<div class="tl-block '+kind+'" '+dataAttr('row',r.id)+' data-hour="'+Math.floor(a/60)+'" style="'+pos+';--tint:'+tlTint(r.cat)+'">'+
        '<div class="tl-body">'+name+when+'<small>'+tlSpent(tlRowMs(r))+'</small>'+control+'</div></div>';
    }).join('');
  }
  const plansHTML=blocks(plans,'plan'),actualHTML=blocks(actual,'tl');
  const gaps=tlGaps([...actual,...day.tlShort||[]],from,horizon);
  const g=shifted||jump?'':gaps.map(([a,b])=>{
    const attrs=dataAttr('start',tlClock(a))+' '+dataAttr('end',tlClock(b))+
      ' data-hour="'+Math.floor(a/60)+'" aria-label="补记 '+tlClock(a)+'–'+tlClock(b)+' 内的时段" style="top:'+top(a)+'px;height:'+(b-a)*scale+'px"';
    return journalButton('tlGap',b-a<24?'':'＋ 补记',attrs,b-a<24?'tl-gap tl-tiny':'tl-gap');
  }).join('');
  let ticks='';
  for(let n=from;n<=1440;n+=60){
    ticks+='<time style="top:'+top(n)+'px">'+(n===1440?'次日 00:00':tlClock(n))+'</time>';
  }
  const line=selected===today&&horizon>=from?'<div class="tl-now-line" aria-hidden="true" style="top:'+top(horizon)+'px"></div>':'';
  const early=[...plans,...actual].some(r=>tlMinute(r.start)<tlMorning);
  const hint=from?'':'<p class="fine">凌晨 4 点前的活动归入 '+addDays(selected,-1)+' 的日计划</p>';
  const head='<div class="tl-columns"><div>'+journalButton('tlEarly',from?'凌晨':'收起',
    'aria-label="'+(from?'展开凌晨':'收起凌晨')+'" aria-expanded="'+!from+'"','tl-early'+(from&&early?' tl-has-early':''))+
    journalButton('tlNewPlan','计划 ＋','aria-label="排计划"','tl-add')+'</div><div>'+
    (selected<=today?journalButton('tlNew','实际 ＋','aria-label="补记时段"','tl-add'):'<b>实际</b>')+
    journalButton('tlNow','现在','aria-label="回到现在"','tl-jump')+'</div></div>';
  return hint+shifted+shortLine+(jump?status:'')+head+
    '<div class="tl-chart" data-from="'+from+'" style="height:'+top(1440)+'px"><div class="tl-axis">'+ticks+'</div>'+
    '<div class="tl-track tl-plans">'+plansHTML+'</div><div class="tl-track tl-actual">'+g+actualHTML+'</div>'+line+
    '</div>';
}

// Keep a time coordinate, since the controls above the chart change height
// on a day switch or timer start. Top-of-page readers stay at the top.
let tlReading,tlSeek=false;
function tlOffset(root=document){
  const chart=root.querySelector('.tl-chart');
  if(!chart)return null;
  return chart.getBoundingClientRect().top-root.querySelector('#workspace').getBoundingClientRect().top;
}
function tlRemember(){
  const offset=tlOffset();
  tlReading=offset!==null&&offset<0
    ?offset-Number($('.tl-chart').dataset.from)*tlScale:null;
}
function tlLocate(root=document){
  const chart=root.querySelector('.tl-chart');
  if(!chart)return;
  const target=root.querySelector('#day-shell').offsetHeight+root.querySelector('.tl-columns').offsetHeight+16+60*tlScale;
  root.querySelector('#workspace').scrollTop+=tlOffset(root)+(tlMinute(hm(new Date()))-Number(chart.dataset.from))*tlScale-target;
}
function tlRestore(event){
  tlSizeCards();
  const board=$('.tl-board');
  if(!board)return;
  tlLastCivilDay=ymd(new Date());
  tlLastLimit=weekLimit();
  const {samePage,reading}=event.detail;
  const auto=tlSeek;
  tlSeek=false;
  const offset=tlReading;
  // The surface listener selects the scroll container during this event.
  // A clock tick can replace just the chart within this same board. A new
  // page or a change of day replaces the board and invalidates this callback.
  if(!reading||samePage)requestAnimationFrame(()=>{
    if($('.tl-board')!==board)return;
    if(auto)tlLocate();
    else if(samePage&&offset!==null)$('#workspace').scrollTop+=tlOffset()-Number($('.tl-chart').dataset.from)*tlScale-offset;
  });
}
function tlBindTrack(){
  const track=$('.tl-plans');
  if(!track||track.onpointerdown)return;
  const actual=$('.tl-actual');
  const from=Number(track.closest('.tl-chart').dataset.from);
  // Mobile browsers may retarget a touch to a nearby button. Do not
  // accept a backfill click that began in a live or future interval.
  let touchY=null;
  actual.addEventListener('touchstart',e=>{touchY=e.touches[0].clientY;},{passive:true});
  actual.onpointerdown=e=>{if(e.pointerType!=='touch')touchY=null;};
  actual.onclick=e=>{
    const gap=e.target.closest('.tl-gap'),y=touchY??e.clientY;
    touchY=null;
    if(!gap)return;
    const rect=gap.getBoundingClientRect();
    if(e.detail&&(y<rect.top||y>=rect.bottom)){
      e.stopPropagation();
      return;
    }
    gap.dataset.minute=e.detail?from+Math.round((y-track.getBoundingClientRect().top)/tlScale):tlMinute(gap.dataset.start);
  };
  let press=null;
  track.onpointerdown=e=>{
    press=e.isPrimary&&e.button===0&&e.target===track?[e.clientX,e.clientY,$('#workspace').scrollTop]:null;
  };
  track.onpointermove=e=>{
    if(press&&Math.hypot(e.clientX-press[0],e.clientY-press[1])>8)press=null;
  };
  track.onpointercancel=()=>{press=null;};
  track.onclick=e=>{
    if(e.target!==track||!press||Math.abs($('#workspace').scrollTop-press[2])>3)return;
    press=null;
    const y=e.clientY-track.getBoundingClientRect().top;
    if(y>=0&&y<(1440-from)*tlScale)tlEditor('plan',{start:tlClock(Math.min(1439,from+Math.round(y/tlScale)))});
  };
}

// Keep the true positions and use the free space between hour labels for
// groups. This leaves the neighbouring minutes fully interactive.
function tlNearby(hour){
  return Array.from(document.querySelectorAll('.tl-chart .tl-mark,.tl-chart .tl-tiny'))
    .filter(el=>el.dataset.hour===hour).sort((a,b)=>a.offsetTop-b.offsetTop);
}
function tlOpenHour(el){
  const hour=el.dataset.hour,items=tlNearby(hour);
  if(!items.length)return;
  const rows=items.map(item=>{
    if(item.classList.contains('tl-gap')){
      const {start,end}=item.dataset;
      return '<div class="tl-entry tl-missing">'+journalButton('tlGap',start+'–'+end+'　补记空档 ›',
        dataAttr('start',start)+' '+dataAttr('end',end),'tl-inline')+'</div>';
    }
    const name=item.querySelector('.tl-row-main'),when=item.querySelector('time');
    const actions=Array.from(item.querySelectorAll('.tl-inline,.tl-state,.tl-chat'),node=>node.outerHTML).join('');
    return '<div class="tl-entry"><div>'+when.outerHTML+' · '+(item.classList.contains('plan')?'计划':'实际')+
      name.outerHTML+'</div>'+actions+'</div>';
  });
  openJournalDialog('<h2>'+pad(hour)+':00 附近的时段</h2>'+rows.join('')+journalButton('jClose','关闭'));
  journalDialog().querySelector('.tl-row-main,.tl-inline')?.focus({preventScroll:true});
}

let tlObserver;
function tlSizeCards(root=document){
  const live=root===document;
  if(live)tlObserver?.disconnect();
  const board=root.querySelector('.tl-board');
  if(!board)return;
  if(live)tlBindTrack();
  const header=root.querySelector('#day-shell'),axis=board.querySelector('.tl-axis');
  function measure(block){
    const height=block.clientHeight,width=block.clientWidth;
    const em=parseFloat(getComputedStyle(block).fontSize);
    const w=width/em,h=height/em;
    const action=block.querySelector('.tl-state');
    const need=action?Math.max(3,action.textContent.length):2.5;
    const compact=w<need+4.5;
    const hasLink=block.querySelector('.tl-chat');
    const link=hasLink&&!compact&&h>=9.2&&w>=8;
    return {block,body:block.firstElementChild,height,width,h,w,compact,link};
  }
  function apply({block,height,h,w,compact,link}){
    block.classList.toggle('tl-mark',height<32||h<1.8||w<2.1);
    block.classList.toggle('tl-compact',compact);
    block.classList.toggle('tl-timespan',h>=4.6&&w>=7.1);
    block.classList.toggle('tl-long',h>=6.4&&w>=7.1);
    block.classList.toggle('tl-wrap',compact?h>=3.1:h>=(link?10.2:7.6));
    block.classList.toggle('tl-source',!!link);
  }
  function layout(){
    board.style.setProperty('--tl-head',header.offsetHeight+'px');
    // Batch font measurements across the column. Reading dimensions directly
    // after changing each block used to force one layout per record.
    const blocks=Array.from(board.querySelectorAll('.tl-block'),measure);
    blocks.forEach(apply);
    const tight=blocks.filter(({body,width,height})=>body.scrollWidth>width+1||body.scrollHeight>height);
    for(const {block} of tight){
      block.classList.remove('tl-source','tl-long','tl-timespan');
      block.classList.add('tl-compact');
    }
    tight.filter(({body,height})=>body.scrollHeight>height).forEach(({block})=>block.classList.remove('tl-wrap'));
    const groups=new Map();
    board.querySelectorAll('.tl-mark,.tl-tiny').forEach(el=>{
      const key=el.dataset.hour;
      groups.set(key,(groups.get(key)||0)+1);
    });
    axis.querySelectorAll('.tl-near').forEach(el=>{if(!groups.has(el.dataset.hour))el.remove();});
    for(const [hour,count] of groups){
      let button=axis.querySelector('[data-hour="'+hour+'"]');
      if(!button){
        button=document.createElement('button');
        button.type='button';button.className='tl-near';
        button.dataset.act='tlHour';button.dataset.hour=hour;
        button.style.top=(Number(hour)*60+14-Number(axis.parentElement.dataset.from))*tlScale+'px';
        axis.append(button);
      }
      button.textContent=count+'项';
      button.setAttribute('aria-label',pad(hour)+'点的短时段与空档，共'+count+'项');
    }
  }
  layout();
  if(!live)return;
  tlObserver=new ResizeObserver(layout);
  for(const el of [header,board.querySelector('.tl-chart')])tlObserver.observe(el);
}

function tlSummaryHTML(d,selected=sel){
  const {s,lines}=tlLines(d,selected);
  return '<h2>当天小结</h2>'+lines.map(x=>'<p>'+esc(x)+'</p>').join('')+
    (d.plan||[]).map(p=>'<p>'+esc(tlPlanLine(p,s))+'</p>').join('')+
    (d.plan?.length?'<strong>计划 '+tlDuration(s.planned)+'，关联投入（各段至多计计划时长） '+tlSpent(Math.round(s.completed*60000))+'</strong>':'');
}

function vTimeline(selected=sel) {
  if(typeof planner!=='undefined'&&planner.flow)return planner.flow.calendar(selected,tlAxis);
  return tlAxis(selected);
}
function tlQuickBox(timer){
  const label=timer?tlCat(timer.cat).name:'现在在做什么？';
  const details=timer?[timer.label,timer.actionStep!==timer.label&&timer.actionStep].filter(Boolean).join(' · '):'';
  const pick='<button type="button" class="tl-pick" data-act="tlChoose" aria-haspopup="dialog"'+
    (timer?' style="--dot:'+tlTint(timer.cat)+'" aria-label="切换活动，当前'+esc(label)+'"':'')+'>'+
    '<span>'+esc(label)+'</span>'+(timer?'<small class="tl-elapsed">'+tlElapsedText()+'</small>':'')+'</button>';
  return '<section id="tl-now"><div class="tl-quick">'+pick+(timer?journalButton('tlStop','结束','','tl-stop'):'')+'</div>'+
    (details?'<p class="fine">'+esc(details)+'</p>':'')+(timer?tlReviewControl(timer):'')+'</section>';
}
function tlChoose(){
  const t=S.meta.timer,cats=tlCats();
  const choices=cats.map(c=>journalButton('tlStart',c.name,dataAttr('cat',c.id)+' style="--dot:'+tlTint(c.id)+'"','tl-cat')).join('');
  openJournalDialog('<div class="tl-chooser"><header><h2>'+(t?'切换活动':'现在在做什么？')+'</h2>'+
    journalButton('jClose','关闭','','linkbtn')+'</header>'+
    (cats.length?'<div class="tl-cats">'+choices+'</div><input id="tl-quick-note" maxlength="160" aria-label="新活动备注" placeholder="备注（选填）">':'')+
    '<footer>'+journalButton('tlCategories','管理类别','','linkbtn')+(t?journalButton('tlRenameTimer','修改当前备注','','linkbtn'):'')+'</footer>'+
    '<p id="j-error" role="alert"></p></div>');
}
function tlAxis(selected){
  const now=new Date(),d=getDay(selected),t=S.meta.timer;
  return '<div class="tl-page">'+(selected===ymd(now)||t?tlQuickBox(t):'')+
    '<section class="card tl-board" aria-label="时间线">'+tlBoard(d,now,selected)+'</section>'+
    '<section class="card" id="tl-summary">'+tlSummaryHTML(d,selected)+'</section></div>';
}

function tlTimeInput(k, label, val) {
  return '<label>' + label + '<span class="tl-times">' + journalButton('tlStep', '−5', dataAttr('field', k) + ' data-delta="-5"') + scheduleTimeField('id="tl-'+k+'"',(k==='start'?'开始时间':'结束时间'),val) + journalButton('tlStep', '+5', dataAttr('field', k) + ' data-delta="5"') + '</span></label>';
}

function tlRecentGap(date,now){
  const d=getDay(date),live=tlLiveSlice(S.meta.timer,date,now);
  const rows=[...d.tl||[],...d.tlShort||[]];
  if(live)rows.push(live);
  const gaps=tlGaps(rows,0,tlHorizon(date,now));
  if(!gaps.length)return null;
  const [a,b]=gaps[gaps.length-1],from=tlFirstMinute(date);
  return {start:tlClock(Math.max(a,b-30,b>from?from:0)),end:tlClock(b)};
}

function tlEditor(kind, row = {}, selected=sel) {
  if(kind==='tl'&&!row.start){
    row=tlRecentGap(selected,new Date());
    if(!row)return toast('这一天还没有可补记的完整分钟。');
  }
  const span=kind==='plan' && row.id ? planTimeSpan(selected,row) : null;
  if(span)row=span.parts[0].row;
  const date = span?.date || selected, start = row.start || tlClock(Math.min(1410, tlMinute(hm(new Date)))), end = span?.end || row.end || tlClock(Math.min(1440, tlMinute(start) + 30));
  const flexibility=kind==='plan'?'<label>安排方式<select id="tl-flex"><option value="fixed">固定安排</option><option value="flexible"'+(row.flex===true?' selected':'')+'>可以调整</option></select></label>':'';
  openJournalDialog('<h2>' + (row.id ? '编辑' : kind === 'tl' ? '补记' : '新增') + (kind === 'tl' ? '实际时段' : '计划') + '</h2><label>类别<select id="tl-cat">' + tlOptions(row.cat || tlCats()[0]?.id) + '</select></label><label>备注<input id="tl-label" maxlength="160" value="' + esc(row.label || '') + '"></label>' + tlTimeInput('start', '开始', start) + tlTimeInput('end', '结束（00:00 表示午夜）', end) + flexibility+(typeof planner!=='undefined'?planner.flow.links(kind,date,row,start):'')+'<p id="j-error" role="status"></p><div class="row">' + journalButton('tlSave', '保存', '', 'btn') + (row.id ? journalButton('tlDelete', '删除') : '') + journalButton('jClose', '取消') + '</div>');
  tlState.editor = {
    base:S.meta.planning,opened:typeof dayKey==='function'?dayKey()+' '+ymd(new Date()):'',span,
    date: date,
    kind: kind,
    row: row
  };
  if(typeof planner!=='undefined')planner.flow.bindLinks();

}

async function tlSaveEditor() {
  const {date: date, kind: kind, row: row} = tlState.editor, cat = $('#tl-cat').value, start = $('#tl-start').value, end = $('#tl-end').value === '00:00' ? '24:00' : $('#tl-end').value;
  const exact=kind==='tl'&&tlPrecise(row);
  const unchanged=kind==='tl'&&start===row.start&&(end===row.end||end==='24:00'&&row.end==='00:00');
  if (!cat || !Number.isFinite(tlMinute(start) + tlMinute(end)) || start === end&&!unchanged || (start==='00:00' && end==='24:00' && kind==='plan' && row.taskId)) {
    return showJournalError('请填写类别和两个不同的时间。');
  }
  const value = {
    ...row,
    id: row.id || newId(),
    cat: cat,
    start: start,
    end: end,
    label: $('#tl-label').value.trim(),
    src: row.src || 'manual'
  };
  if($('#tl-link')&&typeof planner!=='undefined'){
    const result=await planner.flow.linkValue(value,tlState.editor);
    if(result!==undefined)return result;
  }
  if(kind==='plan') {
    value.flex=$('#tl-flex')?$('#tl-flex').value==='flexible':row.flex===true;
    const task=planTimeTasks().find(t=>t.id===row.taskId);
    if(task&&value.taskId)return tlPersist([],planTimeSave(task,value,true));
    const old=tlState.editor.span?.parts||[];
    if(end<start)value.spanId=row.spanId||newId();
    else delete value.spanId;
    const changes=[];
    const segments=[{...value,end:end<start?'24:00':end}];
    if(end<start)segments.push({...value,id:old[1]?.row.id||newId(),start:'00:00'});
    for(let i=0;i<Math.max(segments.length,old.length);i++) {
      const key=addDays(date,i), d=getDay(key);
      d.plan=(d.plan||[]).filter(p=>p.id!==old[i]?.row.id);
      if(segments[i])d.plan.push(segments[i]);
      changes.push(['days',key,d]);
    }
    return tlPersist([],changes);
  }
  if(unchanged){
    value.end=row.end;
    return tlPersist([{date,kind,row:value}],[]);
  }
  if(exact||row.ms!==undefined){
    // Moving an endpoint in the minute editor intentionally changes precision.
    for(const k of ['startISO','endISO','ms','zone','offsetMs','precision'])delete value[k];
    value.src='manual';
  }
  if (end < start) {
    return tlPersist([ {
      date: date,
      kind: kind,
      row: {
        ...value,
        end: '24:00'
      }
    }, {
      date: addDays(date, 1),
      kind: kind,
      row: {
        ...value,
        id: newId(),
        start: '00:00'
      }
    } ], []);
  }
  return tlPersist([ {
    date: date,
    kind: kind,
    row: value
  } ], []);
}

async function tlPersist(entries, extra, origin, crop = false, afterCommit, check=[], consume=[]) {
  // Stopping, switching and restoring a timer commit its own slices and
  // the timer transition atomically. Only independent writes need a guard.
  const independent=entries.some(e=>e.kind!=='plan')&&!extra.some(([c,k])=>c==='meta'&&k==='timer');
  if(independent){
    const timer=S.meta.timer,now=new Date(),today=ymd(now);
    const wallNow=tlMinute(hm(now))*60000+now.getSeconds()*1000+now.getMilliseconds();
    check=[...check,['meta','timer',timer]];
    for(const {date,kind,row} of entries){
      if(kind==='plan')continue;
      // The editor has already split a midnight span. Check each right edge
      // before preparing any changes, preserving exact times on label edits.
      const future=tlPrecise(row)?Date.parse(row.endISO)>+now:
        date>today||date===today&&tlWallEnd(row)>wallNow;
      if(future){
        showJournalError('实际时段不能包含未来时间。请将结束时间调整到当前时间（'+today+' '+hm(now)+'）或更早。');
        return false;
      }
      if(!timer)continue;
      const live=tlLiveSlice(timer,date,now);
      if(!live)continue;
      const title=timer.label||tlCat(timer.cat).name;
      const stamp=(clock,iso)=>{
        const time=new Date(iso),seconds=time.getSeconds(),ms=time.getMilliseconds();
        return seconds||ms?clock+':'+pad(seconds)+(ms?'.'+String(ms).padStart(3,'0'):''):clock;
      };
      const interval=date+' '+stamp(live.start,live.startISO)+'–'+stamp(live.end,live.endISO);
      // Use the same half-open, timestamp-aware comparison as stored rows.
      let conflict;
      try{conflict=tlInsert([live],row).conflicts;}
      catch(error){throw Error('「'+title+'」'+interval+'：'+error.message);}
      if(conflict){
        showJournalError('与正在计时的「'+title+'」重叠（'+interval+'）。请调整时间，或取消后先处理计时。');
        return false;
      }
    }
  }
  const days = new Map, conflicts = [];
  for (const {date: date, kind: kind, row: row} of entries) {
    const day = days.get(date) || getDay(date);
    days.set(date, day);
    const rows = day[kind] || [];
    if(kind==='plan'){
      day.plan=rows.filter(r=>r.id!==row.id).concat(row);
    }else{
      const legacy=(day.tlShort||[]).filter(r=>!r.end&&!tlPrecise(r));
      const precise=(day.tlShort||[]).filter(r=>r.end||tlPrecise(r));
      const result=tlInsert([...(day.tl||[]),...precise],row,crop);
      if(result.conflicts)conflicts.push(...result.conflicts);
      else{
        const full=result.rows.filter(r=>!tlShortRow(r));
        const short=[...legacy,...result.rows.filter(tlShortRow)];
        if(day.tl||full.length)day.tl=full;
        if(day.tlShort||short.length)day.tlShort=short;
      }
    }
  }
  if (conflicts.length) {
    tlState.gaps=()=>{
      const pieces=[];
      for(const entry of entries){
        const d=getDay(entry.date);
        let parts=[entry.row];
        for(const old of [...d.tl||[],...d.tlShort||[]]){
          if(!old.end||entry.row.id===old.id)continue;
          parts=parts.flatMap(part=>tlInsert([part],old,true).rows.filter(p=>p.id!==old.id));
        }
        for(const row of parts)pieces.push({...entry,row});
      }
      if(!pieces.length)return showJournalError('没有未覆盖的区间，请取消后核对原记录');
      return tlPersist(pieces,extra,origin,false,afterCommit,check,consume);
    };
    const before=S.meta.timer;
    const unchanged=[...extra,...[...days.keys()].map(k=>['days',k])].map(([c,k])=>[c,k,S[c][k]]);
    tlState.crop = () => {
      if(extra.some(([c,k])=>c==='meta'&&k==='timer') && before!==S.meta.timer){
        jClose();
        throw Error('计时已改变，请重新确认。');
      }
      if(unchanged.some(([c,k,v])=>S[c][k]!==v)){
        jClose();
        throw Error('记录已经改变，请重新核对重叠时段。');
      }
      return tlPersist(entries,extra,origin,true,afterCommit,check,consume);
    };
    openJournalDialog('<h2>实际时段重叠</h2><p>' + conflicts.map(r => esc(r.start + '–' + r.end + ' ' + tlCat(r.cat).name + ' ' + r.label)).join('<br>') + '</p><p id="j-error" role="alert"></p>' + (independent?journalButton('tlGapsOnly','只补未覆盖区间'):'')+journalButton('tlCrop', '裁剪相邻时段', '', 'btn') + ' ' + journalButton('jClose', '取消'));
    return false;
  }
  // A switch may move a future appointment while closing the previous timer
  // on the same civil day. Combine only disjoint plan and actual edits.
  const rest=extra.filter(([c,k,v])=>{
    if(c!=='days'||!days.has(k))return true;
    const original=getDay(k);
    if(!v||JSON.stringify({...v,plan:null})!==JSON.stringify({...original,plan:null}))throw Error('同一天存在两份实际记录更改，请重新确认');
    days.get(k).plan=v.plan;
    return false;
  });
  await journalWrite([ ...days ].map(([k, d]) => [ 'days', k, d ]).concat(rest),check,consume);
  jClose();
  render(true);
  afterCommit?.();
  if (reducedMotion()) {
    return true;
  }
  const current = $('#tl-now');
  if (origin && current) {
    const dest = current.getBoundingClientRect();
    current.animate([ {
      transform: 'translate(' + (origin.x - dest.x) + 'px,' + (origin.y - dest.y) + 'px) scale(.35)',
      opacity: .3
    }, {
      transform: 'none',
      opacity: 1
    } ], {
      duration: 220
    });
  }
  for (const {row: row} of entries) {
    document.querySelector('[data-row="' + CSS.escape(row.id) + '"]')?.animate([ {
      transform: 'scaleY(.1)',
      opacity: 0
    }, {
      transform: 'scaleY(1)',
      opacity: 1
    } ], {
      duration: 220
    });
  }
  return true;
}


// Review a possible forgotten timer without mutating it until the final write.
function tlNeedsCheck(t,now=Date.now()){
  if(!t)return false;
  const start=Date.parse(t.startISO),hours=(+now-start)/3600000;
  return hours>=12||hours>=6&&typeof dayKey==='function'&&dayKey(new Date(start))!==dayKey(new Date(now));
}
function tlReviewLabel(start,end){
  const format=n=>ymd(new Date(n))+' '+hm(new Date(n));
  const parts=[];
  let cursor=start;
  while(cursor<end){
    const day=dayKey(new Date(cursor)),until=Math.min(end,tlInstant(addDays(day,1)+'T04:00'));
    if(!(until>cursor))break;
    parts.push(day+' 记入 '+tlSpent(until-cursor));cursor=until;
  }
  return format(start)+' 至 '+format(end)+' · 共 '+tlSpent(end-start)+'\n'+parts.join('，');
}
function tlReviewControl(t){
  return tlNeedsCheck(t)?'<p>本次计时较长，请核对时长。'+journalButton('tlReview','修改开始或结束时间')+'</p>':'';
}
function tlReviewTimer(){
  const timer=S.meta.timer;
  if(!timer)return;
  const start=new Date(timer.startISO),end=new Date();
  const local=x=>ymd(x)+'T'+hm(x)+':'+String(x.getSeconds()).padStart(2,'0')+'.'+String(x.getMilliseconds()).padStart(3,'0');
  openJournalDialog('<h2>核对实际投入</h2><p>'+esc(timer.label||'当前计时')+' · 原起点 '+esc(local(start))+'</p>'+
    '<label>实际开始<input type="datetime-local" step="0.001" id="real-start" value="'+local(start)+'"></label>'+
    '<label>实际结束<input type="datetime-local" step="0.001" id="real-end" value="'+local(end)+'"></label>'+
    '<p id="real-total"></p><p id="j-error" role="alert"></p>'+journalButton('tlReviewSave','确认并结束','','btn')+' '+journalButton('jClose','继续计时'));
  const read=()=>{
    // Keep the exact instant for an untouched value during a repeated hour.
    const readTime=(id,original)=>{
      const value=$(id).value;
      return Date.parse(value+'Z')===Date.parse(local(original)+'Z')?+original:tlInstant(value);
    };
    const a=readTime('#real-start',start),b=readTime('#real-end',end);
    const error=!(a<b)?'结束必须晚于开始':b>Date.now()?'结束时间不能晚于现在':'';
    $('#real-total').textContent=error||tlReviewLabel(a,b);
    return {a,b,error};
  };
  $('#real-start').oninput=$('#real-end').oninput=read;read();
  tlState.saveReview=()=>{
    if(timer!==S.meta.timer)throw Error('计时已改变，请重新核对');
    const {a,b,error}=read();
    if(error)throw Error(error);
    const entries=tlSplit({...tlTimerWithDates(timer),startISO:new Date(a).toISOString()},new Date(b)).map(x=>({...x,kind:tlShortRow(x.row)?'tlShort':'tl'}));
    for(const {date,row} of entries){
      const d=S.days[date];
      for(const other of [...d?.tl||[],...d?.tlShort||[]]){
        if(!other.end&&!tlPrecise(other))continue;
        const at=tlPrecise(other)?Date.parse(other.startISO):tlInstant(date+'T'+other.start)+(other.offsetMs||0);
        if(at<b&&at+tlRowMs(other)>a)throw Error('与 '+date+' '+other.start+' 的实际记录重叠，请调整起止时间。原计时未变');
      }
    }
    return tlPersist(entries,[['meta','timer',undefined]],null,false,()=>{tlState.saveReview=null});
  };
}
async function tlSwitch(cat,label='',planId,origin,finish=new Date(),taskId,afterCommit,rows=[],step='',confirmed=false,actualPlace=''){
  const old=S.meta.timer;
  if(!Number.isFinite(+finish)||old&&!(+finish>=Date.parse(old.startISO))){
    showJournalError('结束时间早于开始时间或日期异常，请检查设备时钟。原计时已保留。');
    return false;
  }
  if(!old&&!cat)return false;
  // A row started through a shortcut must pass the same identity, status and
  // confirmation checks, even when the caller only supplied its plan id.
  let selected=null,selectedDay;
  if(cat&&planId){
    for(const [date,d] of Object.entries(S.days)){
      selected=d.plan?.find(p=>p.id===planId);
      if(selected){selectedDay=date;break;}
    }
    if(!selected||selected.taskId&&taskId&&selected.taskId!==taskId)throw Error('时段关联已改变，请重新选择。');
    if(selected.taskId)taskId=selected.taskId;
  }
  const linked=cat&&taskId&&planTimeTask(taskId,rows);
  const current=tlTimerWithDates(old);
  if(cat&&old&&((taskId&&old.taskId===taskId)||tlMatchesPlan(current,planId)))return false;
  if(cat&&old&&!confirmed){
    if(linked)return planTimeStart(linked,false,{rows,label,afterCommit,step,planId});
    tlState.switchFree={current:old,cat,label,planId,origin,selected};
    openJournalDialog('<h2>正在计时</h2><p>'+esc(old.label||tlCat(old.cat).name)+'</p>'+
      '<p>结束这段计时，开始「'+esc(label||tlCat(cat).name)+'」？</p><p id="j-error" role="alert"></p>'+
      journalButton('tlSwitchFree','结束计时并切换','','btn')+' '+journalButton('jClose','继续当前计时'));
    return false;
  }
  const span=linked&&selected&&planTimeSpan(selectedDay,selected);
  const target=span||(selected&&planTimeSpan(selectedDay,selected));
  const planDates=tlPlanDates(target);
  if(old&&typeof flowCore!=='undefined'&&tlNeedsCheck(old,finish)&&
    !await askUser('核对时长 · '+tlReviewLabel(Date.parse(old.startISO),+finish)+'\n确定表示一直做到该时刻。取消将继续计时，可在核对时长中修改。'))return false;
  const entries=old?tlSplit(current,finish).map(x=>({...x,kind:tlShortRow(x.row)?'tlShort':'tl'})):[];
  const next=cat?{
    cat,label,...actualPlace?{actualPlace}:{},startISO:finish.toISOString(),zone:tlZone(),
    ...linked?{taskId,actionStep:step||planTimeStep(linked,span)}:{},
    ...planDates?{planDates}:{},...planId?{planId}:{}
  }:undefined;
  // The target plan may be edited in a different tab without changing planning.
  // Include both days of a midnight span in the same transaction.
  const check=(target?.parts||[]).map(({date})=>['days',date,S.days[date]]);
  return tlPersist(entries,[...rows,['meta','timer',next]],origin,false,afterCommit,check);
}

function tlPromptTimer() {
  const t = S.meta.timer;
  if (!ready || !t || tlState.asked === t.startISO || Date.now() - Date.parse(t.startISO) <= 16 * 3600000 || journalDialog().open) {
    return;
  }
  tlState.asked = t.startISO;
  openJournalDialog('<h2>还在做「' + esc(tlCat(t.cat).name) + '」吗？</h2>' + journalButton('tlEndAt', '在某个时间结束') + ' ' + journalButton('jClose', '继续'));
}

function tlCategories() {
  openJournalDialog('<h2>管理类别</h2>' + tlCats().map(c => '<div class="row"><b>' + esc(c.name) + '</b>' + journalButton('tlCategoryEdit', '编辑', dataAttr('cat', c.id), 'linkbtn') + '</div>').join('') + journalButton('tlCategoryEdit', '添加类别') + ' ' + journalButton('jClose', '完成'));
}

function tlCategoryForm(id) {
  const c = tlCats().find(x => x.id === id);
  openJournalDialog('<h2>' + (c ? '编辑类别' : '添加类别') + '</h2><label>名称<input id="tl-name" maxlength="30" value="' + esc(c?.name || '') + '"></label><label>颜色<input type="color" id="tl-color" value="' + tlTint(id) + '"></label><p id="j-error"></p>' + journalButton('tlCategorySave', '保存', dataAttr('cat', id || '')) + ' ' + (c ? journalButton('tlCategoryDelete', '删除', dataAttr('cat', id)) : '') + ' ' + journalButton('jClose', '取消'));
}

function tlNote(cat, rename) {
  openJournalDialog('<h2>' + esc(tlCat(cat).name) + '</h2><label>备注<input id="tl-note" maxlength="160" value="' + esc(rename ? S.meta.timer.label : '') + '"></label>' + journalButton(rename ? 'tlNoteSave' : 'tlNoteStart', rename ? '保存' : '开始', dataAttr('cat', cat)) + ' ' + journalButton('jClose', '取消'));
  $('#tl-note').focus();
}

const TL_ACTIONS = {
  tlDetails,
  tlChoose,
  tlEarly(){
    tlState.earlyDate=tlFirstMinute(sel)?sel:null;
    $('#workspace').scrollTop=0;
    render(true);
  },
  tlHour:tlOpenHour,
  tlNow(){
    const now=new Date(),today=ymd(now);
    const expand=tlMinute(hm(now))<tlFirstMinute(today);
    if(expand)tlState.earlyDate=today;
    if(sel===today&&!expand)return tlLocate();
    tlSeek=true;
    if(sel===today)render(true);
    else changeDay(today);
  },
  jClose: jClose,
  tlCategories: tlCategories,
  tlCategoryEdit: e => tlCategoryForm(e.dataset.cat),
  async tlCategorySave(e) {
    const id = e.dataset.cat || newId(), name = $('#tl-name').value.trim(), color = $('#tl-color').value;
    if (!name || tlCats().some(c => c.id !== id && c.name === name)) {
      return showJournalError('请填写不重复的类别名称。');
    }
    const cats = tlCats().slice(), i = cats.findIndex(x => x.id === id);
    cats.splice(i < 0 ? cats.length : i, i < 0 ? 0 : 1, {
      id: id,
      name: name,
      color: color
    });
    await journalWrite([ [ 'meta', 'tlcats', cats ] ]);
    tlCategories();
  },
  async tlCategoryDelete(e) {
    await journalWrite([ [ 'meta', 'tlcats', tlCats().filter(c => c.id !== e.dataset.cat) ] ]);
    tlCategories();
  },
  tlStart: e => tlSwitch(e.dataset.cat, $('#tl-quick-note')?.value.trim()||'', null, e.getBoundingClientRect()),
  tlRenameTimer: () => tlNote(S.meta.timer.cat, true),
  async tlNoteSave() {
    await journalWrite([ [ 'meta', 'timer', {
      ...S.meta.timer,
      label: $('#tl-note').value.trim()
    } ] ]);
    jClose();
  },
  tlNoteStart: e => tlSwitch(e.dataset.cat, $('#tl-note').value.trim()),
  tlReview:tlReviewTimer,tlReviewSave:()=>tlState.saveReview?.(),
  tlStop: () => tlSwitch(null),
  tlEndAt() {
    openJournalDialog('<h2>在某个时间结束</h2><label>日期<input id="tl-end-day" readonly role="button" data-schedule="date" aria-haspopup="dialog" aria-label="结束日期" value="'+ymd(new Date)+'"></label><label>时间'+scheduleTimeField('id="tl-end-at"','结束时间',hm(new Date))+'</label><p id="j-error"></p>' + journalButton('tlEndAtSave', '结束') + ' ' + journalButton('jClose', '继续'));
  },
  tlEndAtSave() {
    const at = new Date(tlInstant($('#tl-end-day').value+'T'+$('#tl-end-at').value));
    if (!Number.isFinite(+at) || at > new Date) {
      return showJournalError('请选择已经过去的时间。');
    }
    return tlSwitch(null, '', null, null, at);
  },
  tlEdit: e => tlEditor(e.dataset.kind, getDay(sel)[e.dataset.kind].find(x => x.id === e.dataset.id)),
  tlNewPlan: () => tlEditor('plan'),
  tlNew: () => tlEditor('tl'),
  tlGap(e){
    const a=tlMinute(e.dataset.start),b=tlMinute(e.dataset.end);
    const at=Math.max(a,Math.min(b-1,Number(e.dataset.minute)||a));
    const segment=tlBackfill(a,b,at,getDay(sel).plan||[]);
    tlEditor('tl',segment);
  },
  async tlFromPlan(e){
    const p=getDay(sel).plan?.find(x=>x.id===e.dataset.id);
    if(!p)throw Error('时段已改变，请重新选择。');
    if(p.taskId){
      const t=planTimeTask(p.taskId);
      if(typeof planner!=='undefined'&&planner.flow&&t.day!==dayKey())return planner.flow.otherDay(t);
      return planTimeStart(t,false,{label:p.label,planId:p.id,actualPlace:typeof planner!=='undefined'?await planner.flow?.actualPlace():''});
    }
    return tlSwitch(p.cat,p.label,p.id,e.getBoundingClientRect());
  },
  tlSwitchFree(){
    const args=tlState.switchFree;
    if(!args||args.current!==S.meta.timer)throw Error('原计时已改变，请重新确认。');
    if(args.selected&&!Object.values(S.days).some(d=>d.plan?.includes(args.selected)))throw Error('时段已改变，请重新选择。');
    return tlSwitch(args.cat,args.label,args.planId,args.origin,new Date(),null,null,[],'',true);
  },
  tlStep(e) {
    const el = $('#tl-' + e.dataset.field), n = e.dataset.field === 'end' && el.value === '00:00' ? 1440 : tlMinute(el.value);
    el.value = tlClock(Math.max(0, Math.min(e.dataset.field === 'end' ? 1440 : 1439, n + Number(e.dataset.delta))) % 1440);
  },
  tlSave: tlSaveEditor,
  tlCrop: () => tlState.crop(),tlGapsOnly:()=>tlState.gaps(),
  async tlDelete() {
    const {date: date, kind: kind, row: row} = tlState.editor, d = getDay(date);
    if(tlState.editor.base!==S.meta.planning)throw Error('计划已变更，请重新打开时段');
    if(kind==='plan') {
      const entries=tlState.editor.span.parts.map(p=>({...p,kind}));
      const changes=entries.map(({date:k,row:p})=>{
        const day=getDay(k);
        day.plan=day.plan.filter(a=>a.id!==p.id);
        return ['days',k,day];
      });
      await journalWrite(changes);
      jClose();
      offerJournalUndo('已删除时段',()=>{
        const task=row.taskId && planTimeTasks().find(t=>t.id===row.taskId);
        if(row.taskId && (!task || planCivilDay(task.day,row.start)!==date))
          throw Error('任务已调整，请在计划页面重新关联。');
        return tlPersist(entries,[]);
      });
      return;
    }
    if(!await askUser(date+' '+row.start+'–'+row.end+' '+(row.label||'')+' 将从实际投入中扣除。已确认的交付不变。','删除这段投入',true))return;
    d[kind] = d[kind].filter(x => x.id !== row.id);
    await journalWrite([ [ 'days', date, d ] ]);
    jClose();
    offerJournalUndo('已删除时段', () => tlPersist([ {
      date: date,
      kind: kind,
      row: row
    } ], []));
  }
};

function tlElapsedText(now=Date.now()) {
  const seconds=S.meta.timer?Math.max(0,Math.floor((now-Date.parse(S.meta.timer.startISO))/1000)):0;
  return pad(Math.floor(seconds/3600))+':'+pad(Math.floor(seconds/60)%60)+':'+pad(seconds%60);
}
let tlLastMinute=Math.floor(Date.now()/60000),tlLastCivilDay,tlLastLimit;
function tlTick(force=false){
  if(document.hidden||(!S.meta.timer&&route!=='tl'))return;
  const minute=Math.floor(Date.now()/60000),el=$('.tl-elapsed'),t=S.meta.timer;
  if(el){
    if(el.firstChild?.nodeType===3)el.firstChild.nodeValue=tlElapsedText();
    else el.textContent=tlElapsedText();
  }
  if(el&&t&&route==='tl'){
    const counter=$('.tl-spent');
    if(counter&&!counter.dataset.until){
      const ms=Math.max(0,Date.now()-Number(counter.dataset.since));
      counter.textContent=counter.dataset.prefix+tlSpent(ms);
      const bar=$('.tl-live');
      if(bar)bar.style.height=Math.max(0,ms-Number(bar.dataset.clipped))/60000*tlScale+'px';
    }
  }
  if(!force&&(minute===tlLastMinute||document.body?.classList.contains('page-sliding')))return;
  tlLastMinute=minute;
  if(route==='review' && t && !form && !document.activeElement?.matches('textarea,input')){const link=document.querySelector('.journal-link[href^="#tl?date="] span');if(link)link.textContent=tlLines(getDay(sel),sel).lines.slice(0,3).join('　');}
  if(route==='tl'&&$('.tl-board')){
    // The category shortcuts and day header depend on the civil date.
    // Keep an open editor alive until the next safe refresh.
    const today=ymd(new Date());
    if(today!==tlLastCivilDay&&!journalDialog().open){
      if(sel===tlLastCivilDay&&!new URLSearchParams(location.hash.split('?')[1]).has('date')){
        sel=today;
        tlState.earlyDate=null;
      }
      render(true);
      return;
    }
    if(tlLastLimit!==weekLimit()||today!==tlLastCivilDay){
      tlLastLimit=weekLimit();
      updateDateShell();
    }
    if(typeof flowCore==='undefined')tlPromptTimer();
    else if(t&&tlNeedsCheck(t)&&!$('#tl-now [data-act=tlReview]'))$('#tl-now')?.insertAdjacentHTML('beforeend',tlReviewControl(t));
    const day=getDay(sel),board=$('.tl-board');
    const active=document.activeElement;
    const focused=board.contains(active)?active.dataset:null;
    board.innerHTML=tlBoard(day);
    tlSizeCards();
    $('#tl-summary').innerHTML=tlSummaryHTML(day);
    if(focused)Array.from(board.querySelectorAll('[data-act]')).find(node=>node.getClientRects().length&&
      ['act','id','start','kind','hour'].every(k=>node.dataset[k]===focused[k]))?.focus({preventScroll:true});
  }
}
setInterval(tlTick,1000);
