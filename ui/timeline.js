const journalDialog = () => $('#journal-dialog');

const journalButton = (act, label, attrs = '', cls = 'btn ghost sm') => '<button type="button" class="' + cls + '" data-act="' + act + '" ' + attrs + '>' + esc(label) + '</button>';

const dataAttr = (k, v) => 'data-' + k + '="' + esc(v) + '"';

const jClose = () => journalDialog().close();

function openJournalDialog(html) {
  const d = journalDialog();
  d.innerHTML = html;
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
  for(const [c,k,v] of rows){if(v===undefined)delete S[c][k];else S[c][k]=v}
  queueRefresh();
}

const showJournalError = msg => {
  if ($('#j-error')) {
    $('#j-error').textContent = msg;
  } else {
    toast(msg);
  }
};

const tlOptions = id => [ ...tlCats(), ...id && !tlCats().some(c => c.id === id) ? [ tlCat(id) ] : [] ].map(c => '<option value="' + esc(c.id) + '"' + (c.id === id ? ' selected' : '') + '>' + esc(c.name) + '</option>').join('');

const tlTint = id => /^#[\da-f]{6}$/i.test(tlCat(id).color) ? tlCat(id).color : '#837e78';

function tlLines(day,k,now=new Date()){
  const today=ymd(now),live=tlLiveSlice(S.meta.timer,k,now),other={};
  if(day.plan?.length){
    for(const [date,d] of Object.entries(S.days))if(date!==k&&(d.tl||d.tlShort))other[date]=[...d.tl||[],...d.tlShort||[]];
    if(S.meta.timer?.planId&&day.plan.some(p=>p.id===S.meta.timer.planId||S.meta.timer.planDates?.[k]===p.id)){
      for(const {date,row} of tlSplit(S.meta.timer,now,true))if(date!==k)other[date]=[...(other[date]||[]),row];
    }
  }
  const midnight=+new Date(k+'T00:00:00'),next=+new Date(addDays(k,1)+'T00:00:00');
  const elapsed=Math.max(0,Math.min(+now,next)-midnight);
  const s=tlSummary(day,k<today?1440:k>today?0:tlMinute(hm(now)),live,other,{date:k,midnight,elapsed});
  const lines=[...s.categories].sort((a,b)=>b[1]-a[1]).map(([id,n])=>tlCat(id).name+' · '+tlSpent(Math.round(n*60000))+(id===live?.cat?'（进行中）':''));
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
  const now=S.meta.timer;
  return now&&(now.planId===p.id||now.taskId&&now.taskId===p.taskId)?'计时中':'';
}
function tlPlanLine(p,s){
  const n=s.byPlan.get(p.id)||0,limit=tlMinute(p.end)-tlMinute(p.start),state=tlPlanState(p);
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

function tlBoard(day) {
  const exceptional=(day.tl||[]).filter(tlOffsetJump);
  const actual = (day.tl || []).filter(r=>!tlOffsetJump(r)).sort((a, b) => a.start.localeCompare(b.start)), plans = day.plan || [], all = [ ...actual, ...plans ];
  // A repeated or skipped hour has no unique vertical position on a 24h axis.
  const short=(day.tlShort||[]).reduce((sum,r)=>sum+tlRowMs(r),0);
  const shortLine=short?'<p class="fine">短时投入合计 '+tlSpent(short)+'，明细见当天小结。</p>':'';
  const shifted=exceptional.map(r=>journalButton('tlEdit',tlRealLabel(r),dataAttr('id',r.id)+' data-kind="tl"','tl-shift')).join('');
  if((shifted||shortLine)&&!all.length)return shifted+shortLine;
  if (!all.length) {
    return '<p class="fine">当天还没有时段。可以先排计划，也可以补记已经做过的事。</p>';
  }
  const first = Math.max(0, Math.min(...all.map(r => tlMinute(r.start))) - 30);
  const end = Math.min(1440, Math.max(...all.map(r => tlMinute(r.end) + 30), sel === ymd(new Date()) ? tlMinute(hm(new Date)) : 0)), scale = 1.25, top = t => (t - first) * scale;
  function blocks(rows, kind) {
    const lanes = [];
    const layout = rows.slice().sort((a, b) => a.start.localeCompare(b.start)).map(r => {
      const a = tlMinute(r.start), b = tlMinute(r.end);
      let lane = lanes.findIndex(t => t <= a);
      if (lane < 0) {
        lane = lanes.length;
      }
      lanes[lane] = Math.max(b, a + 24 / scale);
      return {
        r: r,
        lane: lane,
        a: a,
        b: b
      };
    });
    return layout.map(({r: r, lane: lane, a: a, b: b}) => {
      const pos = 'top:' + top(a) + 'px;height:' + Math.max(24, (b - a) * scale) + 'px;left:' + lane / lanes.length * 100 + '%;width:' + 100 / lanes.length + '%;--tint:' + tlTint(r.cat);
      const attrs = dataAttr('id', r.id) + ' ' + dataAttr('kind', kind);
      const state=kind==='plan'?tlPlanState(r):'';
      const title=tlCat(r.cat).name+(r.label?' · '+r.label:'');
      const compact=kind==='plan'&&r.label?r.label:title;
      const control=state?'<span class="tl-state" title="'+esc(state)+'">'+esc(state.split(' · ')[0])+'</span>':kind==='plan'?journalButton('tlFromPlan','开始',attrs,'tl-inline'):'';
      return '<div class="tl-block ' + kind + '" ' + dataAttr('row', r.id) + ' style="' + pos + '">' + journalButton('tlEdit', compact, attrs + ' title="' + esc(r.start + '–' + r.end+' '+title+' '+state) + '"', 'tl-row-main') + control + (kind === 'plan' && r.src?.type === 'chat' && AI_ON ? '<a class="tl-inline" href="#chat?id=' + encodeURIComponent(r.src.chatId) + '">对话 ↗</a>' : '') + '</div>';
    }).join('');
  }
  const gaps = [];
  let cursor = first;
  const marks=(day.tlShort||[]).map(r=>({start:r.start,end:tlClock(tlMinute(r.start)+1)}));
  for (const r of [...actual,...marks].sort((a,b)=>a.start.localeCompare(b.start))) {
    const a = tlMinute(r.start);
    if (a > cursor) {
      gaps.push([ cursor, a ]);
    }
    cursor = Math.max(cursor, tlMinute(r.end));
  }
  if (cursor < end) {
    gaps.push([ cursor, end ]);
  }
  const g = shifted?'':gaps.map(([a, b]) => journalButton('tlGap', '未记录 · 补记 ›', dataAttr('start', tlClock(a)) + ' ' + dataAttr('end', tlClock(b)) + ' style="top:' + top(a) + 'px;height:' + (b - a) * scale + 'px"', 'tl-gap')).join('');
  let ticks = '';
  for (let n = Math.ceil(first / 60) * 60; n < end; n += 60) {
    ticks += '<time style="top:' + top(n) + 'px">' + tlClock(n) + '</time>';
  }
  return shifted+shortLine+'<div class="tl-columns"><span></span><b>计划</b><b>实际</b></div><div class="tl-chart" style="height:' + Math.ceil((end - first) * scale) + 'px"><div class="tl-axis">' + ticks + '</div><div class="tl-track">' + blocks(plans, 'plan') + '</div><div class="tl-track">' + g + blocks(actual, 'tl') + '</div></div>';
}

function vTimeline() {
  const d = getDay(sel), t = S.meta.timer, {s: s, lines: lines} = tlLines(d, sel);
  const card = '<section id="tl-now" class="card"><span class="fine">'+(t?'正在做':'当前行动')+'</span><h2>' + (t ? esc(tlCat(t.cat).name) + ' <small class="tl-elapsed">' + tlSpent(Math.max(0, Date.now() - Date.parse(t.startISO))) + '</small>' : '现在在做什么？') + '</h2>' + (t ? '<p>' + esc(t.label) + '</p>' + (t.actionStep&&t.actionStep!==t.label?'<p class="fine">这次先做　'+esc(t.actionStep)+'</p>':'') + journalButton('tlStop', '结束') + ' ' + journalButton('tlRenameTimer', '改备注') : '') + '</section>';
  const grid = sel === ymd(new Date()) ? '<div class="tl-cats">' + tlCats().map(c => '<div style="--tint:' + tlTint(c.id) + '">' + journalButton('tlStart', c.name, dataAttr('cat', c.id), 'tl-cat') + journalButton('tlStartNote', '…', dataAttr('cat', c.id) + ' aria-label="' + esc(c.name) + '备注"', 'tl-more') + '</div>').join('') + '</div>' : '';
  return '<div class="tl-page">' + card + grid + '<div class="row">' + journalButton('tlNewPlan', '排计划') + journalButton('tlNew', '补记时段') + journalButton('tlCategories', '管理类别', '', 'linkbtn') + '</div><section class="card tl-board"><h2>时间线</h2>' + tlBoard(d) + '</section><section class="card" id="tl-summary"><h2>当天小结</h2>' + lines.map(x => '<p>' + esc(x) + '</p>').join('') + (d.plan || []).map(p => '<p>' + esc(tlPlanLine(p, s)) + '</p>').join('') + (d.plan?.length ? '<strong>计划 ' + tlDuration(s.planned) + '，按计划完成 ' + tlSpent(Math.round(s.completed*60000)) + '</strong>' : '') + '</section></div>';
}

function tlTimeInput(k, label, val) {
  return '<label>' + label + '<span class="tl-times">' + journalButton('tlStep', '−5', dataAttr('field', k) + ' data-delta="-5"') + '<input id="tl-' + k + '" type="time" value="' + esc(val === '24:00' ? '00:00' : val) + '">' + journalButton('tlStep', '+5', dataAttr('field', k) + ' data-delta="5"') + '</span></label>';
}

function tlEditor(kind, row = {}) {
  const span=kind==='plan' && row.id ? planTimeSpan(sel,row) : null;
  if(span)row=span.parts[0].row;
  const date = span?.date || sel, start = row.start || tlClock(Math.min(1410, tlMinute(hm(new Date)))), end = span?.end || row.end || tlClock(Math.min(1440, tlMinute(start) + 30));
  const flexibility=kind==='plan'?'<label>安排方式<select id="tl-flex"><option value="fixed">固定安排</option><option value="flexible"'+(row.flex===true?' selected':'')+'>可以调整</option></select></label>':'';
  openJournalDialog('<h2>' + (row.id ? '编辑' : kind === 'tl' ? '补记' : '新增') + (kind === 'tl' ? '实际时段' : '计划') + '</h2><label>类别<select id="tl-cat">' + tlOptions(row.cat || tlCats()[0]?.id) + '</select></label><label>备注<input id="tl-label" maxlength="160" value="' + esc(row.label || '') + '"></label>' + tlTimeInput('start', '开始', start) + tlTimeInput('end', '结束（00:00 表示午夜）', end) + flexibility+'<p id="j-error" role="status"></p><div class="row">' + journalButton('tlSave', '保存', '', 'btn') + (row.id ? journalButton('tlDelete', '删除') : '') + journalButton('jClose', '取消') + '</div>');
  tlState.editor = {
    span,
    date: date,
    kind: kind,
    row: row
  };
}

function tlSaveEditor() {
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
  if(kind==='plan') {
    value.flex=$('#tl-flex')?$('#tl-flex').value==='flexible':row.flex===true;
    const task=planTimeTasks().find(t=>t.id===row.taskId);
    if(task)return tlPersist([],planTimeSave(task,value,true));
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
    openJournalDialog('<h2>实际时段重叠</h2><p>' + conflicts.map(r => esc(r.start + '–' + r.end + ' ' + tlCat(r.cat).name + ' ' + r.label)).join('<br>') + '</p><p id="j-error" role="alert"></p>' + journalButton('tlCrop', '裁剪相邻时段', '', 'btn') + ' ' + journalButton('jClose', '取消'));
    return false;
  }
  await journalWrite([ ...days ].map(([k, d]) => [ 'days', k, d ]).concat(extra),check,consume);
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


function tlSwitch(cat,label='',planId,origin,finish=new Date(),taskId,afterCommit,rows=[],step='',confirmed=false){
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
  if(cat&&old&&((taskId&&old.taskId===taskId)||(planId&&old.planId===planId)))return false;
  if(cat&&old&&!confirmed){
    if(linked)return planTimeStart(linked,false,{rows,label,afterCommit,step});
    tlState.switchFree={current:old,cat,label,planId,origin,selected};
    openJournalDialog('<h2>正在计时</h2><p>'+esc(old.label||tlCat(old.cat).name)+'</p>'+
      '<p>结束这段计时，开始「'+esc(label||tlCat(cat).name)+'」？</p><p id="j-error" role="alert"></p>'+
      journalButton('tlSwitchFree','结束计时并切换','','btn')+' '+journalButton('jClose','继续当前计时'));
    return false;
  }
  const span=linked&&planTimeRead(linked);
  const planDates=span?.parts.length>1?Object.fromEntries(span.parts.map(({date,row})=>[date,row.id])):null;
  const entries=old?tlSplit(old,finish).map(x=>({...x,kind:tlShortRow(x.row)?'tlShort':'tl'})):[];
  const next=cat?{
    cat,label,startISO:finish.toISOString(),zone:tlZone(),
    ...linked?{taskId,actionStep:step||planTimeStep(linked,span)}:{},
    ...planDates?{planDates}:{},...planId?{planId}:{}
  }:undefined;
  // The target plan may be edited in a different tab without changing planning.
  // Include both days of a midnight span in the same transaction.
  const target=span||(selected&&planTimeSpan(selectedDay,selected));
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
  tlStart: e => tlSwitch(e.dataset.cat, '', null, e.getBoundingClientRect()),
  tlStartNote: e => tlNote(e.dataset.cat, false),
  tlRenameTimer: () => tlNote(S.meta.timer.cat, true),
  async tlNoteSave() {
    await journalWrite([ [ 'meta', 'timer', {
      ...S.meta.timer,
      label: $('#tl-note').value.trim()
    } ] ]);
    jClose();
  },
  tlNoteStart: e => tlSwitch(e.dataset.cat, $('#tl-note').value.trim()),
  tlStop: () => tlSwitch(null),
  tlEndAt() {
    openJournalDialog('<h2>在某个时间结束</h2><input type="datetime-local" id="tl-end-at" value="' + ymd(new Date) + 'T' + hm(new Date) + '"><p id="j-error"></p>' + journalButton('tlEndAtSave', '结束') + ' ' + journalButton('jClose', '继续'));
  },
  tlEndAtSave() {
    const at = new Date($('#tl-end-at').value);
    if (!Number.isFinite(+at) || at > new Date) {
      return showJournalError('请选择已经过去的时间。');
    }
    return tlSwitch(null, '', null, null, at);
  },
  tlEdit: e => tlEditor(e.dataset.kind, getDay(sel)[e.dataset.kind].find(x => x.id === e.dataset.id)),
  tlNewPlan: () => tlEditor('plan'),
  tlNew: () => tlEditor('tl'),
  tlGap: e => tlEditor('tl', {
    start: e.dataset.start,
    end: e.dataset.end
  }),
  tlFromPlan(e){
    const p=getDay(sel).plan?.find(x=>x.id===e.dataset.id);
    if(!p)throw Error('时段已改变，请重新选择。');
    if(p.taskId)return planTimeStart(planTimeTask(p.taskId),false,{label:p.label});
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
  tlCrop: () => tlState.crop(),
  async tlDelete() {
    const {date: date, kind: kind, row: row} = tlState.editor, d = getDay(date);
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
        if(row.taskId && (!task || planTimeRead(task) || planCivilDay(task.day,row.start)!==date))
          throw Error('任务已调整，请在计划页面重新关联。');
        return tlPersist(entries,[]);
      });
      return;
    }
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
let tlLastMinute=Math.floor(Date.now()/60000);
setInterval(() => {
  if(document.hidden||!S.meta.timer)return;
  const minute=Math.floor(Date.now()/60000),el=$('.tl-elapsed'),t=S.meta.timer;
  if(el && route!=='tl'){
    if(el.firstChild?.nodeType===3)el.firstChild.nodeValue=tlElapsedText();
    else el.textContent=tlElapsedText();
  }
  if(el&&route==='tl')el.textContent=tlSpent(Math.max(0,Date.now()-Date.parse(t.startISO)));
  if(minute===tlLastMinute)return;
  tlLastMinute=minute;
  if(route==='review' && t && !form && !document.activeElement?.matches('textarea,input')){const link=document.querySelector('.journal-link[href^="#tl?date="] span');if(link)link.textContent=tlLines(getDay(sel),sel).lines.slice(0,3).join('　');}
  if (el && route==='tl'&&!journalDialog().open)render(true);
}, 1000);
