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
  const fields={'#journal-dialog':dialog,'#workspace':{scrollTop:0}};
  const box={S,Date:Clock,mode:'idb',newId:()=>String(++i),getDay:k=>S.days[k]?plain(S.days[k]):{date:k},
    pad,ymd,hm:d=>pad(d.getHours())+':'+pad(d.getMinutes()),validDate:k=>!!k,
    addDays:(k,n)=>{const d=new Date(k+'T12:00');d.setDate(d.getDate()+n);return ymd(d);},
    document:{hidden:false},$:s=>fields[s],sel:day,route:'home',render(){},reducedMotion:()=>true,
    clearTimeout(){},setTimeout(){return 1;},setInterval(){},readDel:()=>({}),writeDel(){},noteLocalChange(){},
    queueRefresh(){},updateUndo(){},esc:x=>x,toast:x=>box.msg=x,writeRows:async()=>{}};
  const api=vm.runInNewContext(js+';({planTimeSave,planTimeStart,planTimeStop,planTimeStats,interruptBegin,interruptSave,journalWrite,TL_ACTIONS,tlState,tlEditor,tlSaveEditor,tlSwitch,tlLines,tlSummary,tlInsert,tlSplit,tlBoard,tlLayout,tlGaps,tlLiveSlice,display:t=>planTimeText(planTimeStats(t))})',box);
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
test('实时片段只占实际分钟，停止失败保留原计时，重试只入账一次',async()=>{
  const w=world();
  await w.journalWrite(w.planTimeSave(w.a,{start:'08:35',end:'10:15',cat:'c1'}));
  w.time('08:47');await w.planTimeStart(w.a);
  assert.match(w.tlBoard(w.S.days[day]),/正在进行/);
  w.time('08:59');
  const html=w.tlBoard(w.S.days[day]);
  assert.match(html,/12 分钟/);
  assert.match(html,/data-start="07:00" data-end="08:47"/);
  assert.match(html,/top:133\.75px;height:15px/);
  assert.equal(w.rows().length,0);
  const timer=w.S.meta.timer;
  w.time('09:02');w.box.writeRows=async()=>{throw Error('磁盘已满')};
  await assert.rejects(w.tlSwitch(null),/磁盘已满/);
  assert.equal(w.S.meta.timer,timer);assert.equal(w.rows().length,0);
  w.box.writeRows=async()=>{};await w.tlSwitch(null);await w.tlSwitch(null);
  assert.equal(sum(w.rows()),900000);assert.doesNotMatch(w.tlBoard(w.S.days[day]),/tl-live/);
});
test('空档使用并集，跳过短记录占用的分钟和未来分钟',()=>{
  const {tlGaps}=world();
  const rows=[{start:'08:35',end:'08:50'},{start:'08:45',end:'09:00'},{start:'09:02',ms:12000},{start:'10:00',end:'11:00'}];
  assert.deepEqual(plain(tlGaps(rows,510,545)),[[510,515],[540,542],[543,545]]);
});
test('无计划立即开始、短时停止、提前与超时、午夜两侧分别展示',async()=>{
  const w=world();
  w.time('07:00');await w.tlSwitch('c1','独立计时');
  assert.match(w.tlBoard({}),/独立计时/);
  w.time('07:00:35');await w.tlSwitch(null);
  assert.equal(w.S.days[day].tlShort[0].ms,35000);
  await w.plan();w.time('12:30');await w.planTimeStart(w.a);w.time('14:10');
  assert.match(w.tlBoard(w.S.days[day]),/1 小时 40 分钟/);
  w.time('14:11');await w.tlSwitch(null);
  w.time('23:55');await w.tlSwitch('c2','夜读');
  w.time(next+'T00:05');assert.match(w.tlBoard(w.S.days[day]),/23:55–.*24:00/);
  w.box.sel=next;w.TL_ACTIONS.tlEarly();assert.match(w.tlBoard({}),/00:00–.*00:05/);
  await w.tlSwitch(null);assert.equal(sum(w.rows(next)),300000);
});
test('连续五分钟不分列，真实重叠分列，重叠结束后恢复整列',()=>{
  const rows=[['09:00','09:05'],['09:05','09:10'],['09:10','09:40'],['09:15','10:00'],['10:00','12:00']].map(([start,end])=>({start,end}));
  const layout=world().tlLayout(rows);
  assert.deepEqual(plain(layout.map(r=>r.columns)),[1,1,2,2,1]);
  assert.equal(layout[0].b,layout[1].a);
});
test('时间轴默认从 07:00 到午夜，计划不消耗实际空档',()=>{
  const w=world();w.time('08:59');
  for(const data of [{},{plan:[{id:'p',start:'11:00',end:'13:00',cat:'c0'}]}]){
    const html=w.tlBoard(data);
    assert.equal(html.match(/<time style=/g).length,18);
    assert.match(html,/top:0px">07:00/);
    assert.match(html,/top:1275px">次日 00:00/);
    assert.match(html,/data-start="07:00" data-end="08:59"/);
    assert.match(html,/tl-now-line.*top:148\.75px/);
  }
  w.box.sel=next;assert.doesNotMatch(w.tlBoard({}),/tl-now-line|data-act="tlGap"/);
});
test('折叠凌晨只裁剪显示，跨 07:00 的记录保留原时间和时长',()=>{
  const w=world();w.time('09:00');
  const d={date:day,tl:[{id:'a',cat:'c1',start:'05:00',end:'07:00'},{id:'b',cat:'c1',start:'07:00',end:'07:30'}],
    plan:[{id:'p',cat:'c1',start:'06:45',end:'07:15'}]};
  const html=w.tlBoard(d);
  assert.doesNotMatch(html,/data-row="a"|top:-/);
  assert.match(html,/data-row="p" data-hour="7" style="top:0px;height:18\.75px/);
  assert.match(html,/06:45–07:15/);
  assert.match(html,/data-start="07:30" data-end="09:00"/);
  w.TL_ACTIONS.tlEarly();
  assert.match(w.tlBoard(d),/top:0px">00:00.*data-row="a"/);
  assert.match(w.tlBoard({},undefined,next),/top:0px">07:00/);
  w.TL_ACTIONS.tlEarly();
  assert.equal(w.tlBoard(d),html);
  assert.equal(w.tlLines(d,day).s.categories.get('c1'),150);
});
test('清晨计时不生成负坐标，跨 07:00 后从顶部继续画',async()=>{
  const w=world();w.time('06:45');await w.tlSwitch('c1');
  w.time('06:59');assert.doesNotMatch(w.tlBoard({}),/tl-now-line|tl-live|tl-gap|top:-/);
  w.time('07:00');assert.match(w.tlBoard({}),/data-clipped="900000" style="top:0px;height:0px/);
  w.time('07:08');assert.match(w.tlBoard({}),/data-clipped="900000" style="top:0px;height:10px/);
  await w.tlSwitch(null);assert.equal(sum(w.rows()),23*60000);
});
test('刚过七点时，默认补记从可见的时间开始',()=>{
  const w=world();w.time('07:10');w.TL_ACTIONS.tlNew();
  assert.match(w.dialog.innerHTML,/value="07:00".*value="07:10"/);
});
test('快速选择只在弹层列出类别，带备注开始并能结束',async()=>{
  const w=world();
  const idle=w.box.tlAxis(day);
  assert.match(idle,/tlChoose.*现在在做什么/);
  assert.doesNotMatch(idle,/tl-cats|tlCategories|tlStart/);
  assert.doesNotMatch(w.box.tlAxis(next),/tlChoose/);
  w.TL_ACTIONS.tlChoose();
  assert.match(w.dialog.innerHTML,/tlStart.*学习.*管理类别/);
  w.fields['#tl-quick-note']={value:' 阅读 '};
  await w.TL_ACTIONS.tlStart(startButton(''));
  assert.equal(w.S.meta.timer.label,'阅读');assert.equal(w.dialog.open,false);
  assert.match(w.box.tlAxis(day),/tl-elapsed.*tlStop/);
  w.time('13:10');await w.TL_ACTIONS.tlStop();
  assert.equal(sum(w.rows()),600000);
});
test('手动写入按提交瞬间检查秒级边界；原计时可正常切换',async()=>{
  const w=world();
  w.time('08:47:30');await w.tlSwitch('c0','上课');
  const edit=async(start,end,row={})=>{
    w.tlEditor('tl',row);
    for(const [key,value] of Object.entries({start,end,label:'学习',cat:'c1'}))w.fields['#tl-'+key]={value};
    w.fields['#j-error']={};
    await w.tlSaveEditor();
    return w.fields['#j-error'].textContent;
  };
  w.time('08:59:12');
  assert.match(await edit('08:47','08:48'),/上课.*08:47:30/);
  assert.equal(w.rows().length,0);
  await edit('08:35','08:47');assert.equal(w.rows().length,1);
  const saved=plain(w.rows());
  assert.match(await edit('08:35','08:50',w.rows()[0]),/上课/);
  assert.deepEqual(plain(w.rows()),saved);
  await w.tlSwitch('c1','学习',null,null,undefined,null,null,[],'',true);
  assert.equal(w.S.meta.timer.label,'学习');assert.equal(w.rows()[1].ms,702000);
});
test('跨日补记第二段冲突，第一段也不能写入；恰好接壤可保存',async()=>{
  const w=world();w.time(next+'T00:05:00');await w.tlSwitch('c0','上课');
  w.time(next+'T00:10:00');w.tlEditor('tl');
  for(const [k,value] of Object.entries({start:'23:50',end:'00:06',cat:'c1',label:'学习'}))w.fields['#tl-'+k]={value};
  await w.tlSaveEditor();
  assert.match(w.box.msg,/上课/);
  assert.equal(w.rows().length+w.rows(next).length,0);
  w.fields['#tl-end'].value='00:05';await w.tlSaveEditor();
  assert.equal(w.rows()[0].end,'24:00');assert.equal(w.rows(next)[0].end,'00:05');
});
test('正好午夜停止和启动，各自仅归属一个自然日',async()=>{
  const w=world();
  w.time('23:55');await w.tlSwitch('c0','上课');
  w.time(next+'T00:00:00');await w.tlSwitch(null);
  assert.equal(w.rows().length,1);assert.equal(w.rows()[0].end,'24:00');
  assert.equal(w.rows(next).length,0);
  await w.tlSwitch('c1','学习');w.box.sel=next;w.TL_ACTIONS.tlEarly();
  assert.match(w.tlBoard({}),/top:0px;height:0px/);
  w.time(next+'T00:07:00');await w.tlSwitch(null);
  assert.equal(w.rows(next).length,1);assert.equal(w.rows(next)[0].start,'00:00');
  assert.equal(sum(w.rows())+sum(w.rows(next)),720000);
});
async function saveActual(w,start,end,row={}){
  w.tlEditor('tl',row);
  for(const [key,value] of Object.entries({start,end,label:'测试',cat:'c1'}))w.fields['#tl-'+key]={value};
  w.fields['#j-error']={};
  await w.tlSaveEditor();
  return w.fields['#j-error'].textContent;
}
test('补记默认值只取最近的完整空档，跳过运行、短时和已记时段',async()=>{
  const w=world();w.time('08:53:30');await w.tlSwitch('c0','计时');
  w.S.days[day]={date:day,tl:[{start:'08:16',end:'08:40'}],tlShort:[{start:'08:49',ms:1000}]};
  w.time('08:59');w.TL_ACTIONS.tlNew();
  assert.match(w.dialog.innerHTML,/08:50.*08:53/);
  const midnight=world();midnight.time('00:00:59');midnight.TL_ACTIONS.tlNew();
  assert.match(midnight.box.msg||midnight.dialog.innerHTML,/完整分钟/);
  assert.doesNotMatch(midnight.dialog.innerHTML||'',/tlSave/);
});
test('未来补记整笔拒绝，允许截止现在和昨日午夜，不能借空档写入未来',async()=>{
  const w=world();w.time(next+'T00:07:00');
  assert.match(await saveActual(w,'23:55','00:08'),/未来|当前/);
  assert.equal(w.rows().length+w.rows(next).length,0);
  await saveActual(w,'23:55','00:07');
  assert.equal(w.rows()[0].end,'24:00');assert.equal(w.rows(next)[0].end,'00:07');
  w.box.sel=next;
  assert.match(await saveActual(w,'00:07','00:00',{start:'00:07',end:'00:08'}),/未来|当前/);
  assert.equal(w.rows(next).length,1);
  const v=world();v.time(next+'T00:00');await saveActual(v,'23:55','00:00');
  assert.equal(v.rows()[0].end,'24:00');assert.equal(v.rows(next).length,0);
});
test('实际编辑保留毫秒边界，未来旧记录可改回过去',async()=>{
  const w=world(),iso=t=>new Date(day+'T'+t).toISOString();
  const r={id:'old',start:'08:50',end:'08:59',startISO:iso('08:50:00'),endISO:iso('08:59:00.001'),cat:'c1',ms:540001};
  w.S.days[day]={date:day,tl:[r]};w.time('08:59');
  assert.match(await saveActual(w,r.start,r.end,r),/未来|当前/);
  assert.deepEqual(w.rows(),[r]);
  w.time('08:59:00.001');await saveActual(w,r.start,r.end,r);
  assert.equal(w.rows()[0].label,'测试');assert.equal(w.rows()[0].ms,540001);
  w.time('08:58');await saveActual(w,'08:50','08:58',w.rows()[0]);
  assert.equal(w.rows()[0].end,'08:58');assert.equal(w.rows()[0].endISO,undefined);
});
function standalone(){
  const w=world(),common={cat:'c1',label:'复习笔记',spanId:'mid'};
  w.S.days[day]={date:day,plan:[{...common,id:'early',start:'23:55',end:'24:00'}]};
  w.S.days[next]={date:next,plan:[{...common,id:'late',start:'00:00',end:'00:35'}]};
  return w;
}
test('独立跨日计划按两段标识计入，重复启动被阻止，同名独立任务仍可切换',async()=>{
  const w=standalone();w.time('23:55');await w.TL_ACTIONS.tlFromPlan(startButton('early'));
  assert.deepEqual(plain(w.S.meta.timer.planDates),{[day]:'early',[next]:'late'});
  w.box.sel=next;w.time(next+'T00:07');await w.TL_ACTIONS.tlFromPlan(startButton('late'));
  assert.equal(w.dialog.open,false);
  w.S.days[next].plan.push({id:'different',cat:'c1',label:'复习笔记',start:'00:00',end:'00:35'});
  await w.TL_ACTIONS.tlFromPlan(startButton('different'));assert.equal(w.dialog.open,true);
  await w.TL_ACTIONS.tlSwitchFree();assert.equal(w.S.meta.timer.planId,'different');
  assert.equal(w.rows()[0].planId,'early');assert.equal(w.rows(next)[0].planId,'late');
  assert.equal(sum(w.rows())+sum(w.rows(next)),720000);
});
test('从第二段启动、整点结束、单段跨日和超时不丢失原关联',async()=>{
  const w=standalone();w.time('23:55');await w.TL_ACTIONS.tlFromPlan(startButton('early'));
  w.time(next+'T00:00');await w.tlSwitch(null);assert.equal(w.rows(next).length,0);
  w.box.sel=next;await w.TL_ACTIONS.tlFromPlan(startButton('late'));
  assert.equal(w.S.meta.timer.planDates[day],'early');
  w.time(next+'T00:41');await w.tlSwitch(null);
  assert.equal(w.tlLines(w.S.days[next],next).s.byPlan.get('late'),41);
  assert.equal(w.tlLines(w.S.days[day],day).s.byPlan.get('early'),5);
  const v=standalone();delete v.S.days[next];
  v.time('23:55');await v.TL_ACTIONS.tlFromPlan(startButton('early'));
  v.time(next+'T00:07');await v.tlSwitch(null);
  assert.equal(v.tlLines(v.S.days[day],day).s.byPlan.get('early'),12);
});
test('旧计时与旧记录仅在两段唯一匹配时解析，读取不改写历史',async()=>{
  const w=standalone();w.time('23:55');await w.TL_ACTIONS.tlFromPlan(startButton('early'));
  delete w.S.meta.timer.planDates;
  w.time(next+'T00:07');w.box.sel=next;
  const credit=(k,id)=>w.tlLines(w.S.days[k],k).s.byPlan.get(id);
  assert.equal(credit(next,'late'),7);
  w.TL_ACTIONS.tlEarly();
  assert.match(w.tlBoard(w.S.days[next]),/计时中/);
  await w.tlSwitch(null);assert.equal(w.rows(next)[0].planId,'late');
  w.rows(next)[0].planId='early';
  const snapshot=plain(w.S.days);
  assert.equal(credit(day,'early'),5);assert.equal(credit(next,'late'),7);
  assert.deepEqual(plain(w.S.days),snapshot);
  w.S.days[next].plan.push({...w.S.days[next].plan[0],id:'ambiguous'});
  assert.equal(credit(next,'late'),0);assert.equal(credit(day,'early'),12);
});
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
