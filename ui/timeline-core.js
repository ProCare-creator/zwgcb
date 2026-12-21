// Minutes are local wall-clock labels. Only the right edge can be 24:00.
function tlMinute(value) {
  if (value === '24:00') {
    return 1440;
  }
  if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value)) {
    return NaN;
  }
  return Number(value.slice(0, 2)) * 60 + Number(value.slice(3));
}

const tlClock = n => pad(Math.floor(n / 60)) + ':' + pad(n % 60);

const tlDuration = n => n >= 60 ? Math.floor(n / 60) + ' 小时' + (n % 60 ? ' ' + n % 60 + ' 分' : '') : n + ' 分';

// Automatic intervals have exact, half-open timestamps. Civil labels remain
// compatible with the minute editor. Legacy rows are never assigned invented ISO endpoints.
const tlZone=()=>globalThis.StreamZone?.zone||Intl.DateTimeFormat().resolvedOptions().timeZone;
const tlInstant=label=>globalThis.StreamZone?.instant(label)??+new Date(label);
const tlFormatters=new Map();
function tlLocal(ms,zone){
  if(globalThis.StreamZone)return globalThis.StreamZone.parts(ms,zone);
  if(!zone){const d=new Date(ms);return {date:ymd(d),clock:hm(d)};}
  let f=tlFormatters.get(zone);
  if(!f){
    f=new Intl.DateTimeFormat('en-CA',{timeZone:zone,hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'});
    tlFormatters.set(zone,f);
  }
  const v=Object.fromEntries(f.formatToParts(ms).map(p=>[p.type,p.value]));
  return {date:v.year+'-'+v.month+'-'+v.day,clock:v.hour+':'+v.minute};
}
function tlNextDay(ms,date,zone){
  if(zone&&zone===globalThis.StreamZone?.selected)return tlInstant(date+'T24:00');
  if(!zone||zone===Intl.DateTimeFormat().resolvedOptions().timeZone){
    const d=new Date(ms);d.setHours(24,0,0,0);return +d;
  }
  // Timezone changed after start. Find the next local midnight in the original
  // zone without assuming a 24 hour day or a fixed offset.
  let lo=ms,hi=ms+36*3600000;
  while(hi-lo>1){
    const middle=Math.floor((lo+hi)/2);
    if(tlLocal(middle,zone).date===date)lo=middle;
    else hi=middle;
  }
  return hi;
}
const tlPrecise=r=>Number.isFinite(Date.parse(r.startISO))&&Number.isFinite(Date.parse(r.endISO));
function tlRowMs(r){
  if(tlPrecise(r))return Math.max(0,Date.parse(r.endISO)-Date.parse(r.startISO));
  if(Number.isFinite(r.ms))return Math.max(0,r.ms);
  const n=tlMinute(r.end)-tlMinute(r.start);
  return Number.isFinite(n)?Math.max(0,n)*60000:0;
}
function tlSpent(ms){
  if(ms<=0)return '0 分钟';
  if(ms<1000)return '不足 1 秒';
  const seconds=Math.floor(ms/1000),pieces=[];
  const h=Math.floor(seconds/3600),m=Math.floor(seconds/60)%60,s=seconds%60;
  if(h)pieces.push(h+' 小时');
  if(m)pieces.push(m+' 分钟');
  if(s)pieces.push(s+' 秒');
  return pieces.join(' ');
}
function tlSplit(timer,finish,live=false){
  let cursor=Date.parse(timer.startISO);
  const end=+new Date(finish),parts=[],zone=timer.zone||tlZone();
  if(!Number.isFinite(cursor)||!Number.isFinite(end)||end<=cursor)return parts;
  while(cursor<end){
    const {date,clock:start}=tlLocal(cursor,zone);
    const midnight=tlNextDay(cursor,date,zone);
    if(!(midnight>cursor))throw Error('无法确认计时日期，原计时已保留。请核对设备时间。');
    const stop=Math.min(midnight,end);
    const row={
      ...(live?{live:true}:{id:newId()}),start,end:stop===midnight?'24:00':tlLocal(stop,zone).clock,
      startISO:new Date(cursor).toISOString(),endISO:new Date(stop).toISOString(),ms:stop-cursor,zone,
      cat:timer.cat,label:timer.label||'',src:'timer',
      ...timer.actionStep?{actionStep:timer.actionStep}:{},
      ...timer.planId?{planId:timer.planDates?.[date]||timer.planId}:{},
      ...timer.taskId?{taskId:timer.taskId}:{},...timer.actualPlace?{actualPlace:timer.actualPlace}:{}
    };
    parts.push({date,row});
    cursor=stop;
  }
  return parts;
}
const tlShortRow=r=>tlRowMs(r)<60000 && (r.start===r.end||!r.end);
const tlOverlap = (a, b) => a.start < b.end && b.start < a.end;
function tlWallStart(r){
  return tlMinute(r.start)*60000+(tlPrecise(r)?Date.parse(r.startISO)%60000:r.offsetMs||0);
}
function tlWallEnd(r){
  if(!r.end||r.precision==='cut')return tlWallStart(r)+tlRowMs(r);
  return tlMinute(r.end)*60000+(tlPrecise(r)?Date.parse(r.endISO)%60000:0);
}
function tlPiece(r,from,to,id){
  const offset=from-tlWallStart(r),ms=to-from;
  const start=tlClock(Math.floor(from/60000)),end=tlClock(Math.floor(to/60000));
  if(tlPrecise(r)){
    const a=Date.parse(r.startISO)+offset;
    return {...r,id,start,end,startISO:new Date(a).toISOString(),endISO:new Date(a+ms).toISOString(),ms};
  }
  // A cut can intersect a legacy minute at a known second boundary. Preserve
  // the surviving portion without claiming to know the original UTC timestamps.
  const out={...r,id,start,end};
  if(from%60000||to%60000||Number.isFinite(r.ms))Object.assign(out,{ms,offsetMs:from%60000,precision:'cut'});
  return out;
}
function tlInsert(rows,row,crop=false){
  const conflicts=[],result=[row];
  for(const x of rows){
    if(x.id===row.id)continue;
    let a=tlWallStart(x),b=tlWallEnd(x),c=tlWallStart(row),d=tlWallEnd(row);
    if(tlPrecise(x)&&tlPrecise(row)){
      // Repeated local labels in autumn can be disjoint instants.
      c=a+Date.parse(row.startISO)-Date.parse(x.startISO);
      d=c+tlRowMs(row);b=a+tlRowMs(x);
    }
    const transition=tlWallEnd(x)-a!==tlRowMs(x)||tlWallEnd(row)-tlWallStart(row)!==tlRowMs(row);
    if(transition&&!(tlPrecise(x)&&tlPrecise(row))){
      // An unlabeled local time can have two possible origins at a DST fold.
      const lo=Math.min(a,b),hi=Math.max(a,b),start=Math.min(c,d),end=Math.max(c,d);
      if(lo<end&&start<hi)throw Error('调钟时段与手动记录重叠，请先核对实际时段，原记录已保留。');
    }
    if(!(a<d&&c<b)){result.push(x);continue;}
    if(!crop){conflicts.push(x);continue;}
    if(transition&&tlPrecise(x)&&tlPrecise(row)){
      const part=(l,r,id)=>{
        const start=Date.parse(x.startISO)+l-a,end=Date.parse(x.startISO)+r-a;
        return {...x,id,startISO:new Date(start).toISOString(),endISO:new Date(end).toISOString(),ms:end-start,
          start:l===a?x.start:tlLocal(start,x.zone).clock,end:r===b?x.end:tlLocal(end,x.zone).clock};
      };
      if(a<c)result.push(part(a,c,x.id));
      if(b>d)result.push(part(d,b,a<c?newId():x.id));
      continue;
    }
    if(a<c)result.push(tlPiece(x,a,c,x.id));
    if(b>d)result.push(tlPiece(x,d,b,a<c?newId():x.id));
  }
  if(conflicts.length)return {conflicts};
  return {rows:result.sort((a,b)=>a.start.localeCompare(b.start))};
}

function tlLiveSlice(timer,date,now){
  if(!timer||!date)return null;
  return tlSplit(timer,now,true).find(v=>v.date===date)?.row||null;
}
// Only overlapping intervals share width. Finish a group as soon as
// the last active lane ends, independent of the controls drawn inside it.
function tlLayout(rows){
  const layout=[],lanes=[];
  let group=0;
  function finish(){
    for(let i=group;i<layout.length;i++)layout[i].columns=lanes.length;
    group=layout.length;
    lanes.length=0;
  }
  for(const r of [...rows].sort((x,y)=>tlWallStart(x)-tlWallStart(y))){
    const a=tlWallStart(r)/60000,b=tlWallEnd(r)/60000;
    if(lanes.every(end=>end<=a))finish();
    let lane=lanes.findIndex(end=>end<=a);
    if(lane<0)lane=lanes.length;
    lanes[lane]=b;
    layout.push({r,lane,a,b});
  }
  finish();
  return layout;
}
// The editor works in whole minutes. A partially occupied minute cannot
// safely be offered for backfill. Drawing still uses the exact endpoints.
function tlGaps(rows,from,until){
  const gaps=[];
  let cursor=from;
  const ranges=rows.map(r=>[Math.floor(tlWallStart(r)/60000),Math.ceil(tlWallEnd(r)/60000)])
    .sort((a,b)=>a[0]-b[0]);
  for(const [start,end] of ranges){
    if(start>=until)break;
    if(start>cursor)gaps.push([cursor,start]);
    cursor=Math.max(cursor,end,start+1);
  }
  if(cursor<until)gaps.push([cursor,until]);
  return gaps;
}
// Plans guide the suggested selection, never the availability of a gap.
function tlBackfill(a,b,at,plans){
  for(const r of plans){
    for(const boundary of [tlMinute(r.start),tlMinute(r.end)]){
      if(boundary<=at)a=Math.max(a,boundary);
      else b=Math.min(b,boundary);
    }
  }
  const start=b-a<=30?a:Math.min(at,b-30);
  return {start:tlClock(start),end:tlClock(Math.min(start+30,b))};
}
// Sum in milliseconds before formatting. Explicit links can credit a plan
// across dates. An overlap may only be credited once to the daily total.
function tlSummary(day,horizon=1440,live=null,otherDays={},time=null){
  const plans=day.plan||[],categories=new Map(),activePlans=new Set(),byPlan=new Map();
  const matched=new Map(plans.map(p=>[p.id,[]]));
  const used=[],credited=[];
  const date=day.date||time?.date||(live?.startISO?tlLocal(Date.parse(live.startISO),live.zone||tlZone()).date:'');
  const horizonMs=time?.elapsed??horizon*60000;
  const first=time?.midnight??(date?tlInstant(date+'T00:00:00'):0);
  const free=([a,b],taken)=>{
    const parts=[];
    for(const [start,end] of taken){
      if(end<=a)continue;
      if(start>=b)break;
      if(start>a)parts.push([a,start]);
      a=Math.max(a,end);
    }
    if(b>a)parts.push([a,b]);
    return parts;
  };
  const size=raw=>raw.reduce((total,[a,b])=>total+b-a,0);
  const insert=(taken,parts)=>{
    if(!parts.length)return;
    taken.push(...parts);taken.sort((a,b)=>a[0]-b[0]);
  };
  const count=(r,local,key)=>{
    const ms=tlRowMs(r);if(!ms)return;
    const exact=tlPrecise(r),wall=tlWallStart(r);
    const start=exact?Date.parse(r.startISO):Number.isFinite(wall)?(key?tlInstant(key+'T'+r.start)+(r.offsetMs||0):wall):NaN;
    const finish=start+ms;
    if(!Number.isFinite(start))return;
    const pieces=local?free([start,finish],used):[[start,finish]];
    if(local){
      insert(used,pieces);
      categories.set(r.cat,(categories.get(r.cat)||0)+size(pieces));
    }
    for(const p of plans){
      if(p.taskId&&r.taskId&&p.taskId!==r.taskId)continue;
      const direct=r.planId===p.id;
      // Earlier work belongs to the original interval even after an appointment is detached.
      const prior=p.detached;
      const historical=!p.taskId&&prior&&prior.date===key&&prior.start===p.start&&prior.end===p.end&&
        prior.taskId===r.taskId&&finish<=prior.at;
      if(!direct&&(!local||!historical&&(!p.taskId||p.taskId!==r.taskId)||r.planId))continue;
      let chunks=pieces;
      if(!direct){
        const left=start+tlMinute(p.start)*60000-wall,right=start+tlMinute(p.end)*60000-wall;
        chunks=pieces.map(([a,b])=>[Math.max(a,left),Math.min(b,right)]).filter(([a,b])=>a<b);
      }
      if(r.live&&chunks.length)activePlans.add(p.id);
      const list=matched.get(p.id);
      for(const item of chunks)insert(list,free(item,list));
    }
  };
  // Old short observations have no exact endpoints. Treat them as durations
  // only, so a second observation in the same minute cannot hide the first.
  const legacyPlan=new Map();
  let legacyMs=0,legacyCredit=0;
  function legacy(r,local){
    const ms=tlRowMs(r);
    if(local){
      categories.set(r.cat,(categories.get(r.cat)||0)+ms);
      if(tlMinute(r.start)<=horizon)legacyMs+=ms;
    }
    if(matched.has(r.planId))legacyPlan.set(r.planId,(legacyPlan.get(r.planId)||0)+ms);
  }
  for(const r of [...day.tl||[],...day.tlShort||[]]){
    if(!r.end&&!tlPrecise(r))legacy(r,true);
    else count(r,true,date);
  }
  if(live)count(live,true,date);
  if(plans.length)for(const [k,rows] of Object.entries(otherDays)){
    for(const r of rows)if(matched.has(r.planId)){
      if(!r.end&&!tlPrecise(r))legacy(r,false);
      else count(r,false,k);
    }
  }
  for(const [cat,ms] of categories)categories.set(cat,ms/60000);
  for(const p of plans){
    const segments=matched.get(p.id);
    byPlan.set(p.id,(size(segments)+(legacyPlan.get(p.id)||0))/60000);
    let left=(tlMinute(p.end)-tlMinute(p.start))*60000;
    for(const part of segments){
      if(!left)break;
      for(const [a,b] of free(part,credited)){
        const n=Math.min(left,b-a);
        if(!n)break;
        insert(credited,[[a,a+n]]);left-=n;
      }
    }
    legacyCredit+=Math.min(left,legacyPlan.get(p.id)||0);
  }
  return {categories,byPlan,activePlans,completed:(size(credited)+legacyCredit)/60000,
    unrecorded:Math.max(0,size(free([first,first+horizonMs],used))-legacyMs)/60000,
    planned:plans.reduce((n,p)=>n+tlMinute(p.end)-tlMinute(p.start),0)};
}

const tlDefaultNames = [ '上课', '学习', '运动', '吃饭', '娱乐', '社交', '休息', '睡觉', '通勤', '杂事' ];

const tlColors = [ '#315747', '#496746', '#a94c37', '#e5a386', '#868e83', '#b6cfa0', '#bacfa6', '#57635a', '#6f8070', '#626c62' ];

const tlDefaults = tlDefaultNames.map((name, i) => ({
  id: 'c' + i,
  name: name,
  color: tlColors[i]
}));

const tlCats = () => Array.isArray(S.meta.tlcats) ? S.meta.tlcats : tlDefaults;

const tlCat = id => tlCats().find(c => c.id === id) || {
  id: id,
  name: '已删除的类别',
  color: '#837e78'
};

function tlParsePlan(text) {
  const lines = text.trim().split(/\r?\n/);
  if (!lines.length || lines.length > 12) {
    return null;
  }
  const rows = [];
  for (const line of lines) {
    const m = /^(\d\d:\d\d)\s*[-–]\s*(\d\d:\d\d)\s+(\S{1,30})(?:\s+(.{1,160}))?$/.exec(line.trim());
    if (!m || !(tlMinute(m[1]) < tlMinute(m[2]))) {
      return null;
    }
    rows.push({
      start: m[1],
      end: m[2],
      name: m[3],
      label: m[4] || ''
    });
  }
  return rows;
}
