import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';

const js=['timeline-core','timeline','plan-time','resume-time'].map(name=>
  readFileSync(new URL(name+'.js',import.meta.url),'utf8')).join('\n');
const day='2026-07-15',tomorrow='2026-07-16';
const plain=x=>JSON.parse(JSON.stringify(x));
function journal(){
  let i=0,now=+new Date(day+'T13:00:00');
  class Clock extends Date {
    constructor(...args){super(...(args.length?args:[now]));}
    static now(){return now;}
  }
  const a={id:'A',day,title:'流程图'},b={id:'B',day,title:'实验报告'};
  const S={meta:{planning:{tasks:[a,b]}},days:{}};
  const dialog={open:false,showModal(){this.open=true;},close(){this.open=false;}};
  const fields={'#journal-dialog':dialog};
  const ymd=d=>[d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-');
  const pad=n=>String(n).padStart(2,'0');
  const box={
    S,Date:Clock,mode:'idb',newId:()=>String(++i),getDay:k=>S.days[k]?plain(S.days[k]):{date:k},
    validDate:k=>/^\d{4}-\d\d-\d\d$/.test(k),pad,ymd,hm:d=>pad(d.getHours())+':'+pad(d.getMinutes()),
    addDays:(k,n)=>{const d=new Date(k+'T12:00');d.setDate(d.getDate()+n);return ymd(d);},
    document:{hidden:false},$:s=>fields[s],sel:day,route:'home',render(){},reducedMotion:()=>true,
    clearTimeout(){},setTimeout(){return 1;},setInterval(){},readDel:()=>({}),writeDel(){},noteLocalChange(){},
    queueRefresh(){},updateUndo(){},esc:x=>x,toast(){},
    writeRows:async(rows,old,check)=>{
      if(box.fail)throw Error('测试写入失败');
      box.rows=rows;box.check=check;box.calls++;
    },calls:0
  };
  const api=vm.runInNewContext(js+';({planTimeSave,planTimeStart,planTimeStop,planTimeStats,interruptBegin,interruptLatest,interruptPending,interruptSave,interruptLog,journalWrite,TL_ACTIONS,tlEditor,tlSaveEditor})',box);
  return {S,a,b,box,dialog,fields,...api,
    time:(t,d=day)=>{now=+new Date(d+'T'+t);},
    write:async(task,note,edit=false)=>api.interruptSave({...api.interruptBegin(task,edit),note}),
    plan:async(task,values)=>api.journalWrite(api.planTimeSave(task,values)),
    change:async(task,next)=>api.journalWrite([['meta','planning',{tasks:S.meta.planning.tasks.map(t=>t.id===task.id?{...t,...next}:t)}]])
  };
}

test('点击时刻而非填写结束时刻停表，13:00–13:25 与 15:10–15:40 相加为 55 分钟',async()=>{
  const {S,a,time,plan,planTimeStart,planTimeStop,interruptBegin,interruptSave,interruptLatest,interruptPending,planTimeStats}=journal();
  await plan(a,{start:'13:00',end:'15:00',flex:true});
  const original=plain(S.days[day].plan);
  await planTimeStart(a);
  time('13:25');
  const draft=plain(interruptBegin(a));
  draft.note='输入和输出已经画完了，接着连接数据处理模块。';
  time('13:33');let committed=0;
  await interruptSave(draft,()=>++committed);
  assert.equal(committed,1);
  assert.equal(S.meta.timer,undefined);
  assert.equal(interruptPending(a.id).note,draft.note);
  assert.equal(planTimeStats(a).actual,25);
  assert(!a.done);
  time('15:10');await planTimeStart(a);
  assert.equal(interruptPending(a.id),null);
  assert.equal(interruptLatest(a.id).status,'resumed');
  time('15:40');await planTimeStop();
  assert.equal(planTimeStats(a).actual,55);
  assert.deepEqual(plain(S.days[day].tl.map(r=>r.start+'–'+r.end)),['13:00–13:25','15:10–15:40']);
  assert.deepEqual(plain(S.days[day].plan),original);
});

test('取消对话保持原计时，空说明直接停表，同一分钟内只记点击前的秒数',async()=>{
  const {S,a,time,planTimeStart,interruptBegin,interruptSave,interruptPending,planTimeStats}=journal();
  await planTimeStart(a);
  time('13:00:05');const before=plain(S);interruptBegin(a);
  assert.deepEqual(plain(S),before);
  time('13:00:32.556');const draft=interruptBegin(a);
  time('13:01:15');await interruptSave(draft);
  assert.equal(planTimeStats(a).shortMs,32556);
  assert.equal(interruptPending(a.id).note,'');
  assert.equal(S.days[day].tl,undefined);
  assert.equal(S.meta.timer,undefined);
});

test('不同任务的说明互不覆盖，未开启计时的任务不会停止另一件事或伪造实际记录',async()=>{
  const {S,a,b,time,planTimeStart,interruptPending,write,box,planTimeStop}=journal();
  await write(a,'第 37 行');assert.deepEqual(S.days,{});
  assert.deepEqual(plain(box.check.map(r=>r[1])).sort(),['planning','timer']);
  await planTimeStart(b);const prior=S.meta.timer;
  await write(a,'第 38 行');
  assert.equal(S.meta.timer,prior);assert.deepEqual(S.days,{});
  time('13:20');await write(b,'先整理数据');
  assert.equal(interruptPending(a.id).note,'第 38 行');
  assert.equal(interruptPending(b.id).note,'先整理数据');
  time('13:30');await planTimeStart(b);
  assert.equal(interruptPending(b.id),null);assert.equal(interruptPending(a.id).note,'第 38 行');
  time('13:40');await planTimeStop();await planTimeStart(a);
  assert.equal(interruptPending(a.id),null);
});

test('记录编辑不重算计时，同一任务再次中断覆盖提示而保留全部历史',async()=>{
  const {S,a,time,write,interruptLog,interruptLatest,interruptBegin,interruptSave}=journal();
  await write(a,'起点');
  const first=interruptLatest(a.id),edit=interruptBegin(a,true);
  time('13:40');await write(a,'新的说明',true);
  assert.equal(interruptLatest(a.id).at,first.at);
  assert.equal(interruptLog(a.id).length,1);
  await assert.rejects(interruptSave(edit),/已经改变|已改变/);
  await write(a,'继续实验');
  assert.equal(interruptLog(a.id)[0].status,'replaced');
  for(let i=0;i<29;i++)await write(a,'第 '+i+' 次');
  assert.equal(interruptLog(a.id).length,31);assert.equal(interruptLog(a.id)[0].note,'新的说明');assert.equal(interruptLatest(a.id).note,'第 28 次');
  assert.deepEqual(S.days,{});
});

test('改名、改期继续绑定；取消、完成、恢复后保留历史且不再主动提示',async()=>{
  const {a,b,change,write,interruptPending,interruptLatest}=journal();
  await write(a,'开文件');await write(b,'圈范围');
  await change(a,{title:'重命名',day:tomorrow});
  assert.equal(interruptPending(a.id).note,'开文件');
  await change(a,{cancelled:true});await change(b,{done:true});
  await change(a,{cancelled:false});await change(b,{done:false});
  assert.equal(interruptPending(a.id),null);assert.equal(interruptPending(b.id),null);
  assert.equal(interruptLatest(a.id).status,'cancelled');assert.equal(interruptLatest(b.id).status,'done');
});

test('跨午夜拆分，跨凌晨四点后恢复，时序启动也消费待恢复状态',async()=>{
  const {S,a,box,plan,time,write,planTimeStart,interruptPending,planTimeStats,TL_ACTIONS}=journal();
  await plan(a,{start:'23:50',end:'00:40',flex:true});
  time('23:50');await planTimeStart(a);
  time('00:15',tomorrow);await write(a,'回来看第三节');
  assert.equal(planTimeStats(a).actual,25);
  assert.equal(S.days[day].tl[0].end,'24:00');assert.equal(S.days[tomorrow].tl[0].end,'00:15');
  assert.equal(S.days[tomorrow].tl[0].planId,S.days[tomorrow].plan[0].id);
  time('04:01',tomorrow);box.sel=tomorrow;
  assert.equal(interruptPending(a.id).note,'回来看第三节');
  await TL_ACTIONS.tlFromPlan({dataset:{id:S.days[tomorrow].plan[0].id},getBoundingClientRect:()=>({})});
  assert.equal(interruptPending(a.id),null);
  assert.equal(S.meta.timer.taskId,a.id);
});

test('中断或接着做写入失败，计时、说明与实际记录原子回滚。重试和连点不产生重复时段',async()=>{
  const {S,a,box,planTimeStart,time,interruptBegin,interruptSave,interruptLog}=journal();
  await planTimeStart(a);time('13:23');
  const draft={...interruptBegin(a),note:'保存这句话'},prior=plain(S);
  box.fail=true;await assert.rejects(interruptSave(draft),/写入失败/);
  assert.deepEqual(plain(S),prior);assert.equal(draft.note,'保存这句话');
  box.fail=false;
  await Promise.all([interruptSave(draft),interruptSave(draft),interruptSave(draft)]);
  await interruptSave(draft);
  assert.equal(S.days[day].tl.length,1);assert.equal(interruptLog(a.id).length,1);
  assert.deepEqual(plain(box.rows.map(r=>r[1])).sort(),[day,'interruptions','timer']);
  const paused=plain(S);
  box.fail=true;await assert.rejects(planTimeStart(a),/写入失败/);assert.deepEqual(plain(S),paused);
});

test('重叠裁剪前不写入，裁剪后按原点击时刻结束，原实际的两翼保留',async()=>{
  const {S,a,time,interruptBegin,interruptSave,interruptPending,planTimeStart,dialog,TL_ACTIONS}=journal();
  S.days[day]={date:day,tl:[{id:'old',cat:'c1',start:'12:30',end:'13:55'}]};
  await planTimeStart(a);time('13:25');const draft=interruptBegin(a);
  const prior=plain(S);let done=0;
  assert.equal(await interruptSave(draft,()=>++done),false);assert.equal(done,0);
  assert.equal(dialog.open,true);assert.deepEqual(plain(S),prior);
  TL_ACTIONS.jClose();assert.deepEqual(plain(S),prior);
  time('13:50');await interruptSave(draft,()=>++done);await TL_ACTIONS.tlCrop();
  assert.equal(done,1);assert.ok(interruptPending(a.id));
  assert.deepEqual(plain(S.days[day].tl.map(r=>r.start+'–'+r.end)),['12:30–13:00','13:00–13:25','13:25–13:55']);
});

test('新任务、当前行动和冲突切换在同一事务生效，取消不落盘',async()=>{
  const {S,a,box,time,planTimeStart,TL_ACTIONS}=journal();
  await planTimeStart(a);time('13:20');
  const c={id:'C',title:'只有十分钟',day},before=plain(S);let done=0;
  const options={rows:[['meta','planning',{tasks:[...S.meta.planning.tasks,c]}]],label:'先画三个框',afterCommit:()=>++done};
  assert.equal(await planTimeStart(c,false,options),false);
  TL_ACTIONS.jClose();assert.deepEqual(plain(S),before);
  assert.equal(await planTimeStart(c,false,options),false);
  time('13:25');await TL_ACTIONS.tlSwitchTask({dataset:{id:'C'}});
  assert.equal(done,1);assert.equal(S.meta.timer.taskId,c.id);
  assert.equal(S.meta.timer.label,options.label);assert.equal(S.days[day].tl[0].end,'13:25');
  assert.deepEqual(plain(box.rows.map(r=>r[1])).sort(),[day,'planning','timer']);
});

test('恢复前另一项计时正在进行，明确切换后才移除待恢复提示',async()=>{
  const {S,a,b,write,planTimeStart,interruptPending,TL_ACTIONS,time}=journal();
  await write(a,'接着读');await planTimeStart(b);time('13:20');
  assert.equal(await planTimeStart(a),false);assert.equal(interruptPending(a.id).note,'接着读');
  await TL_ACTIONS.tlSwitchTask({dataset:{id:a.id}});
  assert.equal(interruptPending(a.id),null);assert.equal(S.meta.timer.taskId,a.id);
  assert.equal(S.days[day].tl[0].taskId,b.id);assert.equal(S.days[day].tl.length,1);
});

test('其他页面更换原计时后，旧草稿不能再次停掉新计时',async()=>{
  const {S,a,time,planTimeStart,interruptBegin,interruptSave,planTimeStop}=journal();
  await planTimeStart(a);time('13:30');
  const draft=interruptBegin(a);
  await planTimeStop();time('13:40');await planTimeStart(a);
  const before=plain(S);
  await assert.rejects(interruptSave(draft),/原计时已改变/);
  assert.deepEqual(plain(S),before);
});

test('旧时段默认固定，编辑跨午夜任一半同步更新两个自然日的调整属性',async()=>{
  const {S,a,plan,box,fields,tlEditor,tlSaveEditor}=journal();
  await plan(a,{start:'23:15',end:'00:25'});
  assert.ok(!S.days[day].plan[0].flex);
  const spanId=S.days[day].plan[0].spanId;
  box.sel=tomorrow;
  tlEditor('plan',S.days[tomorrow].plan[0]);
  for(const [key,value] of Object.entries({cat:'c1',start:'23:15',end:'00:25',label:'保持时间',flex:'flexible'}))fields['#tl-'+key]={value};
  await tlSaveEditor();
  for(const key of [day,tomorrow]){assert.equal(S.days[key].plan[0].flex,true);assert.equal(S.days[key].plan[0].spanId,spanId);}
  await plan(a,{start:'23:10',end:'01:15'});
  assert.equal(S.days[day].plan[0].flex,true);
  await plan(a,{start:'23:10',end:'01:15',flex:false});
  assert.equal(S.days[tomorrow].plan[0].flex,false);
});
