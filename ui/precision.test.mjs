import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const js=['timeline-core','timeline','plan-time','resume-time'].map(name=>
  readFileSync(new URL(name+'.js',import.meta.url),'utf8')).join('\n');
const day='2026-07-15',next='2026-07-16';
const plain=x=>JSON.parse(JSON.stringify(x));
const zone='America/Los_Angeles';
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>[d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-');
function world(){
  process.env.TZ=zone; // test worker only
  let stamp=+new Date(day+'T13:00:00'),i=0;
  class Clock extends Date{
    constructor(...args){super(...(args.length?args:[stamp]));}
    static now(){return stamp;}
  }
  const a={id:'A',day,title:'学年设计',first:'整理输入输出'},b={id:'B',day,title:'课程笔记'};
  const S={days:{},meta:{planning:{tasks:[a,b]}}};
  const dialog={open:false,showModal(){this.open=true;},close(){this.open=false;}};
  const fields={'#journal-dialog':dialog};
  const box={S,Date:Clock,mode:'idb',newId:()=>String(++i),getDay:k=>S.days[k]?plain(S.days[k]):{date:k},
    pad,ymd,hm:d=>pad(d.getHours())+':'+pad(d.getMinutes()),validDate:k=>!!k,
    addDays:(k,n)=>{const d=new Date(k+'T12:00');d.setDate(d.getDate()+n);return ymd(d);},
    document:{hidden:false},$:s=>fields[s],sel:day,route:'home',render(){},reducedMotion:()=>true,
    clearTimeout(){},setTimeout(){return 1;},setInterval(){},readDel:()=>({}),writeDel(){},noteLocalChange(){},
    queueRefresh(){},updateUndo(){},esc:x=>x,toast:x=>box.msg=x,writeRows:async()=>{}};
  const api=vm.runInNewContext(js+';({planTimeSave,planTimeStart,planTimeStop,planTimeStats,interruptBegin,interruptSave,journalWrite,TL_ACTIONS,tlState,tlEditor,tlSaveEditor,tlSwitch,tlLines,tlSummary,tlInsert,tlSplit,tlBoard,tlLiveSlice,display:t=>planTimeText(planTimeStats(t))})',box);
  const time=s=>stamp=+new Date(s.includes('T')?s:day+'T'+s);
  const rows=(k=day)=>[...S.days[k]?.tl||[],...S.days[k]?.tlShort||[]];
  const run=async (start,end,task=a)=>{
    time(start);await api.planTimeStart(task);time(end);await api.planTimeStop();
  };
  return {S,a,b,box,dialog,fields,...api,time,rows,run,
    pause:async t=>api.interruptSave({...api.interruptBegin(t),note:'下一步'}),
    plan:async(t=a)=>api.journalWrite(api.planTimeSave(t,{start:'13:00',end:'14:00',cat:'c1'}))};
}
const sum=rows=>rows.reduce((s,r)=>s+(r.ms??60000*(+r.end.slice(0,2)*60 + +r.end.slice(3)-r.start.slice(0,2)*60-r.start.slice(3))),0);
const startButton=id=>({dataset:{id,cat:'c2'},getBoundingClientRect:()=>({})});
const expectBlocked=async fn=>{try{await fn();}catch(e){assert.match(e.message,/恢复|取消|完成|关联|改变|变动|计时|任务/);}};
for(const key of ['done','cancelled'])test('时序与底层启动都拦截 '+key+'，恢复后实际投入仍在',async()=>{
  const w=world();await w.plan();await w.run('12:00','12:10');
  const p=w.S.days[day].plan[0];const old=plain(w.a);w.a[key]=true;
  await expectBlocked(()=>w.TL_ACTIONS.tlFromPlan(startButton(p.id)));
  assert.equal(w.S.meta.timer,undefined);
  await expectBlocked(()=>w.planTimeStart(old));
  await expectBlocked(()=>w.tlSwitch('c1',p.label,p.id,null,undefined,w.a.id));
  await expectBlocked(()=>w.tlSwitch('c1',p.label,p.id));
  assert.equal(w.S.meta.timer,undefined);
  w.a[key]=false;await w.TL_ACTIONS.tlFromPlan(startButton(p.id));
  assert.equal(w.S.meta.timer.taskId,w.a.id);assert.equal(sum(w.rows()),600000);
});
test('切换到独立时序先确认，取消后原计时继续，确认再开始',async()=>{
  const w=world();await w.planTimeStart(w.a);w.time('13:04');
  const start=w.S.meta.timer.startISO;
  await w.TL_ACTIONS.tlStart(startButton(''));
  assert.equal(w.dialog.open,true);assert.equal(w.S.meta.timer.startISO,start);
  w.TL_ACTIONS.jClose();assert.equal(w.rows().length,0);
  await w.TL_ACTIONS.tlStart(startButton(''));await w.TL_ACTIONS.tlSwitchFree();
  assert.equal(w.S.meta.timer.cat,'c2');assert.equal(sum(w.rows()),240000);
});
test('正在执行的行动使用快照，时序入口也能恢复最后一句',async()=>{
  const w=world();await w.plan();await w.planTimeStart(w.a,false,{step:'先画三个框'});
  w.a.first='改过的第一步';assert.equal(w.S.meta.timer.actionStep,'先画三个框');
  w.time('13:25');await w.pause(w.a);
  await w.TL_ACTIONS.tlFromPlan(startButton(w.S.days[day].plan[0].id));
  assert.equal(w.S.meta.timer.actionStep,'下一步');
});
test('两次各40秒和正常计时先合计再显示，计划及分类均纳入',async()=>{
  const w=world();await w.plan();await w.run('13:00:03','13:00:43');await w.run('13:01:03','13:01:43');
  assert.equal(w.planTimeStats(w.a).actual,1);assert.equal(w.display(w.a),'1 分钟 20 秒');
  await w.run('13:03:20','13:05:10');
  assert.equal(w.planTimeStats(w.a).elapsedMs,190000);
  const d=w.S.days[day],s=w.tlLines(d,day).s;
  assert.equal(Math.round(s.categories.get('c1')*60000),190000);
  assert.equal(Math.round(s.byPlan.get(d.plan[0].id)*60000),190000);
});
test('跨分钟2秒按时间戳差值保存，停止前的实时小结同样准确',async()=>{
  const w=world();w.time('13:00:59');await w.planTimeStart(w.a);w.time('13:01:01');
  const live=w.tlLines({date:day},day).s.categories.get(w.S.meta.timer.cat);
  await w.planTimeStop();assert.equal(sum(w.rows()),2000);
  assert.equal(Math.round(live*60000),2000);assert.equal(w.display(w.a),'2 秒');
});
test('跨午夜2秒按自然日各记1秒，业务日和计划身份分开',async()=>{
  const w=world();await w.run('23:59:59',next+'T00:00:01');
  assert.equal(sum(w.rows()),1000);assert.equal(sum(w.rows(next)),1000);assert.equal(w.display(w.a),'2 秒');
  assert.equal(w.rows()[0].endISO,w.rows(next)[0].startISO);
});
for(const [title,start,end,span] of [
  ['春季跳时','2026-03-08T01:50:00-08:00','2026-03-08T03:10:00-07:00',20],
  ['秋季回拨','2026-11-01T01:50:00-07:00','2026-11-01T01:10:00-08:00',20],
  ['春季完整自然日','2026-03-08T00:00:00-08:00','2026-03-09T00:00:00-07:00',1380],
  ['秋季完整自然日','2026-11-01T00:00:00-07:00','2026-11-02T00:00:00-08:00',1500]
])test('洛杉矶 '+title+' 计时和中断按真实经过时间',async()=>{
  const w=world(),k=start.slice(0,10);
  assert.equal(Intl.DateTimeFormat().resolvedOptions().timeZone,zone);
  w.time(start);await w.planTimeStart(w.a);w.time(end);await w.pause(w.a);
  assert.equal(sum(w.rows(k)),span*60000);
  const r=w.rows(k)[0];assert.equal(Date.parse(r.endISO)-Date.parse(r.startISO),span*60000);
  assert.equal(w.tlLines(w.S.days[k],k).s.categories.get(r.cat),span);
  assert.equal(w.planTimeStats(w.a).actual,span);
});
test('跨年且设备时区变化仍按开始所在时区分日，重载后时间戳差不变',async()=>{
  const w=world();w.time('2026-12-31T23:59:58-08:00');await w.planTimeStart(w.a);
  w.S.meta.timer=plain(w.S.meta.timer);process.env.TZ='Asia/Shanghai';
  try{
    w.time('2027-01-01T00:00:04-08:00');await w.planTimeStop();
    assert.equal(sum(w.rows('2026-12-31')),2000);assert.equal(sum(w.rows('2027-01-01')),4000);
  }finally{process.env.TZ=zone;}
});
test('修改计时备注保持毫秒，手动改边界后按分钟计，保留任务关联',async()=>{
  const w=world();await w.run('13:00:11','13:08:35');
  const edit=async(start,end)=>{
    w.tlEditor('tl',w.rows()[0]);
    for(const [key,value] of Object.entries({start,end,label:'说明',cat:'c1'}))w.fields['#tl-'+key]={value};
    await w.tlSaveEditor();
  };
  await edit('13:00','13:08');assert.equal(sum(w.rows()),504000);
  await edit('13:00','13:04');const row=w.rows()[0];
  assert.equal(w.planTimeStats(w.a).elapsedMs,240000);assert.equal(row.src,'manual');
  assert.equal(row.startISO,undefined);assert.equal(row.endISO,undefined);assert.equal(row.ms,undefined);
});
test('裁剪旧精确时段两侧重算时间戳，避免整段时长复制到两翼',async()=>{
  const w=world();await w.run('13:00:45','13:08:25');
  const m={id:'manual',start:'13:01',end:'13:05',cat:'c1',src:'manual'};
  const r=w.tlInsert(w.rows(),m,true).rows.filter(x=>x.taskId===w.a.id);
  assert.deepEqual(plain(r.map(x=>x.ms)),[15000,205000]);
  assert.ok(r.every(x=>Date.parse(x.endISO)-Date.parse(x.startISO)===x.ms));
});
test('同一钟面分钟内的独立计时照实保存',async()=>{
  const w=world();await w.TL_ACTIONS.tlStart(startButton(''));
  w.time('13:00:43');await w.TL_ACTIONS.tlStop();
  assert.equal(sum(w.rows()),43000);assert.equal(w.rows()[0].taskId,undefined);
});
test('旧分钟与旧短时记录按原精度汇总且不回填秒数',()=>{
  const w=world();w.S.days[day]={date:day,tl:[{id:'old',taskId:w.a.id,start:'12:15',end:'12:17',cat:'c1',src:'timer'}],
    tlShort:[{id:'short',taskId:w.a.id,start:'12:20',cat:'c1',ms:37210,src:'timer'}]};
  const original=plain(w.S.days);
  assert.equal(w.planTimeStats(w.a).elapsedMs,157210);
  assert.equal(w.display(w.a),'2 分钟 37 秒');assert.deepEqual(plain(w.S.days),original);
});
test('系统时间提前不会覆盖计时器，恢复后可重试',async()=>{
  const w=world();await w.planTimeStart(w.a);const start=w.S.meta.timer;
  w.time('12:59');await w.planTimeStop();assert.equal(w.S.meta.timer,start);assert.equal(w.rows().length,0);
  w.time('13:03');await w.planTimeStop();assert.equal(w.planTimeStats(w.a).actual,3);
});
test('仅有短记录时，时序图不再显示当天没有时段',async()=>{
  const w=world();await w.run('13:00:03','13:00:43');
  const chart=w.tlBoard(w.S.days[day]);
  assert.doesNotMatch(chart,/还没有时段/);assert.match(chart,/40 秒/);
});
test('从跨午夜排期开始时，同一事务也检查全部原始计划行版本',async()=>{
  const w=world();
  await w.journalWrite(w.planTimeSave(w.a,{start:'23:50',end:'00:10',cat:'c1'}));
  let verify=[];
  w.box.writeRows=async (rows,previous,check)=>{verify=check.filter(([c])=>c==='days').map(([,k])=>k);};
  await w.planTimeStart(w.a);
  assert.deepEqual(plain(verify).sort(),[day,next]);
});
test('新计时和旧短时记录在同一分钟内都按已知时长累计',async()=>{
  const w=world();
  w.S.days[day]={date:day,tlShort:[{id:'oldshort',cat:'c9',taskId:'A',src:'timer',start:'13:00',ms:8000}]};
  await w.run('13:00:00','13:00:10');
  const total=w.tlLines(w.S.days[day],day).s.categories.get('c9');
  assert.equal(Math.round(total*60000),18000);assert.equal(w.planTimeStats(w.a).elapsedMs,18000);
});
test('过时的冲突确认不能覆盖已经改变的任务步骤',async()=>{
  const w=world();await w.planTimeStart(w.a);w.time('13:05');
  await w.planTimeStart(w.b);w.S.meta.actionSteps={byTask:{B:{id:'edited'}}};
  await expectBlocked(()=>w.TL_ACTIONS.tlSwitchTask(startButton('B')));
  assert.equal(w.S.meta.timer.taskId,'A');
});
