import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';

const source = name => readFileSync(new URL(name,import.meta.url),'utf8');
const plain = value => JSON.parse(JSON.stringify(value));
const day='2026-12-15', next='2026-12-16', after='2026-12-17';
const sourceJS=source('timeline-core.js')+'\n'+source('timeline.js')+'\n'+source('plan-time.js');
function world() {
  let i=0, time=new Date(day+'T12:00:00').getTime();
  class FakeDate extends Date {
    constructor(...a){super(...(a.length?a:[time]));}
    static now(){return time;}
  }
  const task={id:'T',day,title:'流程图',done:false};
  const S={days:{},meta:{planning:{tasks:[task]}},weeks:{[day]:{notes:'原有周复盘'}}};
  const dialog={open:false,showModal(){this.open=true;},close(){this.open=false;}};
  const fields={'#journal-dialog':dialog};
  const pad=n=>String(n).padStart(2,'0');
  const hm=d=>pad(d.getHours())+':'+pad(d.getMinutes());
  const ymd=d=>[d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-');
  const addDays=(day,n)=>{const d=new Date(day+'T12:00');d.setDate(d.getDate()+n);return ymd(d);};
  const box={
    S,Date:FakeDate,mode:'idb',newId:()=>String(++i),getDay:k=>S.days[k]?plain(S.days[k]):{date:k,preds:[],caps:[]},
    validDate:k=>/^\d{4}-\d\d-\d\d$/.test(k),pad,hm,ymd,addDays,
    document:{hidden:false},$:key=>fields[key],sel:day,route:'home',render(){},reducedMotion:()=>true,
    clearTimeout(){},setTimeout(){return 1;},setInterval(fn){box.onTick=fn;},
    readDel:()=>({}),writeDel(){},noteLocalChange(){},queueRefresh(){},updateUndo(){},esc:x=>x,
    writeRows:async rows=>{if(box.fail)throw Error('写入失败');box.batch=rows;},
    toast:msg=>{box.last=msg;}
  };
  const api=vm.runInNewContext(sourceJS+';({planTimeSave,planTimeChoices,planTimeStats,planTimeRead,planTimeStart,planTimeStop,tlElapsedText,tlLines,tlSwitch,tlEditor,tlSaveEditor,tlSplit,tlState,TL_ACTIONS,journalWrite})',box);
  const save=async (slot,target=task)=>api.journalWrite(api.planTimeSave(target,slot));
  return {S,task,api,box,fields,dialog,save,at:s=>time=+new Date(s)};
}

test('一句话和“午饭后”不创建时段，跨午夜的时间修改三次只改原来两行',async()=>{
  const {S,task,api,save}=world();
  task.trigger='午饭后';
  await save();
  assert.deepEqual(S.days,{});
  await save({start:'23:45',end:'01:05',cat:'c1'});
  const ids=api.planTimeRead(task).parts.map(p=>p.row.id);
  assert.notEqual(ids[0],ids[1]);
  for(const end of ['01:10','01:20','01:25']){
    await save({start:'23:35',end});
    assert.deepEqual(api.planTimeRead(task).parts.map(p=>p.row.id),ids);
    assert.equal(S.days[day].plan.length,1);
    assert.equal(S.days[next].plan.length,1);
  }
  assert.equal(api.planTimeRead(task).minutes,110);
  assert.equal(api.planTimeChoices(day,task.id).length,1);
  assert.equal(api.planTimeChoices(next).length,0);
  await save({start:'21:30',end:'00:00'});
  assert.equal(S.days[day].plan[0].end,'24:00');
  assert.equal(S.days[next].plan.length,0);
  assert.equal(api.planTimeRead(task).end,'00:00');
  assert.throws(()=>api.planTimeSave(task,{start:'16:45'}),/起止时间/);
  assert.throws(()=>api.planTimeSave(task,{start:'16:45',end:'16:45'}),/起止时间/);
  await save(null);
  assert.equal(api.planTimeRead(task),null);
  assert.equal(S.weeks[day].notes,'原有周复盘');
});

test('04:00 为最早业务时刻，03:59 写入次日。改为明天后自然日在同一批次移动',async()=>{
  const {S,task,api,save}=world();
  await save({start:'04:00',end:'06:00'});
  const id=S.days[day].plan[0].id;
  await save({start:'03:59',end:'04:10'});
  assert.equal(S.days[day].plan.length,0);
  assert.equal(S.days[next].plan[0].id,id);
  const shifted={...task,day:next};
  await save(undefined,shifted);
  assert.equal(S.days[next].plan.length,0);
  assert.equal(api.planTimeRead(shifted).date,after);
  assert.equal(S.days[after].plan[0].id,id);
});

test('关联原有聊天时段，改时间再解除，聊天来源、备注、其他日记及既有实际均原样保留',async()=>{
  const {S,api,task,save}=world();
  const chat={type:'chat',chatId:'synthetic'};
  const actual=[{id:'actual',planId:'chatrow',cat:'c1',start:'13:50',end:'14:00'}];
  S.days[day]={date:day,evening:{text:'合成复盘'},tl:actual,plan:[{id:'chatrow',cat:'c1',start:'14:00',end:'15:00',src:chat,label:'原备注'}]};
  assert.throws(()=>api.planTimeSave(task,{start:'14:00',end:'15:00'}),/已有相同时间/);
  assert.equal(api.planTimeChoices(day)[0].src.chatId,'synthetic');
  await save({id:'chatrow'});
  assert.equal(api.planTimeStats(task).actual,10);
  assert.equal(api.planTimeChoices(day,'another').length,0);
  await save({start:'14:30',end:'15:30'});
  assert.equal(S.days[day].plan[0].taskId,task.id);
  assert.equal(S.days[day].plan[0].label,'原备注');
  assert.deepEqual(S.days[day].plan[0].src,chat);
  assert.deepEqual(S.days[day].tl,actual);
  await save(null);
  assert.equal(S.days[day].plan.length,1);
  assert.equal(S.days[day].plan[0].id,'chatrow');
  assert.equal(S.days[day].plan[0].taskId,undefined);
  assert.deepEqual(S.days[day].plan[0].src,chat);
  assert.deepEqual(S.days[day].tl,actual);
  assert.equal(S.days[day].evening.text,'合成复盘');
});

test('同一任务两次投入，与完成状态分开。取消排期不修改实际记录',async()=>{
  const {S,task,api,save,at,box,fields}=world();
  await save({start:'14:00',end:'15:30',cat:'c1'});
  const schedule=api.planTimeRead(task);
  await api.planTimeStart(task);
  const first=S.meta.timer;
  at(day+'T12:20:11');
  await api.planTimeStart(task);
  assert.equal(first,S.meta.timer);
  assert.equal(api.tlElapsedText(),'00:20:11');
  fields['.tl-elapsed']={};box.onTick();
  assert.equal(fields['.tl-elapsed'].textContent,'00:20:11');
  let notified='';
  assert.ok(await api.planTimeStop(id=>notified=id));
  assert.equal(notified,task.id);
  assert.equal(task.done,false);
  assert.equal(S.days[day].tl[0].planId,schedule.id);
  assert.equal(S.days[day].tl[0].taskId,task.id);
  at(day+'T12:40:00');
  await api.TL_ACTIONS.tlFromPlan({dataset:{id:schedule.id},getBoundingClientRect:()=>({})});
  at(day+'T12:52:00');
  assert.deepEqual(plain(api.planTimeStats(task)),{planned:90,actual:20,live:12,running:true});
  await api.planTimeStop();
  assert.equal(S.days[day].tl.length,2);
  const before=plain(S.days[day].tl);
  await save(null);
  assert.deepEqual(plain(api.planTimeStats(task)),{planned:0,actual:32,live:0,running:false});
  assert.deepEqual(plain(S.days[day].tl),before);
  assert.equal(task.done,false);
});

test('跨午夜计时按自然日和对应计划行分别记入。业务日切换后仍可结束旧任务',async()=>{
  const {S,task,api,save,at}=world();
  await save({start:'23:40',end:'04:30'});
  at(day+'T23:40');
  await api.planTimeStart(task);
  at(next+'T04:10');
  const summary=api.tlLines(S.days[next],next);
  assert.equal(summary.s.byPlan.get(S.days[next].plan[0].id),250);
  assert.equal(api.planTimeStats(task).live,270);
  await api.planTimeStop();
  for(const k of [day,next]) {
    assert.equal(S.days[k].tl[0].planId,S.days[k].plan[0].id);
    assert.equal(S.days[k].tl[0].taskId,task.id);
  }
  assert.equal(api.planTimeStats(task).actual,270);
  assert.equal(api.tlLines(S.days[day],day).s.byPlan.get(S.days[day].plan[0].id),20);
  assert.equal(api.tlLines(S.days[next],next).s.byPlan.get(S.days[next].plan[0].id),250);
});

test('重叠保留两侧，在裁剪落盘前不停止计时和弹出完成确认',async()=>{
  const {S,task,api,dialog,at}=world();
  S.days[day]={date:day,tl:[{id:'old',cat:'c1',label:'原有',start:'11:30',end:'13:00'}]};
  await api.planTimeStart(task);
  at(day+'T12:20');
  let named;
  assert.equal(await api.planTimeStop(id=>named=id),false);
  assert.equal(dialog.open,true);
  assert.match(dialog.innerHTML,/重叠/);
  assert.equal(named,undefined);
  assert.equal(S.meta.timer.taskId,task.id);
  await api.TL_ACTIONS.tlCrop();
  assert.equal(named,task.id);
  assert.equal(S.meta.timer,undefined);
  assert.deepEqual(plain(S.days[day].tl.map(r=>[r.start,r.end])),[['11:30','12:00'],['12:00','12:20'],['12:20','13:00']]);
});

test('保存失败整批回滚，不冒出半个时段，计时停止失败可重试',async()=>{
  const {S,task,api,at,box}=world();
  const before=plain(S);
  box.fail=true;
  const updated={...task,title:'新的任务'};
  const time=api.planTimeSave(updated,{start:'22:00',end:'00:30'});
  await assert.rejects(api.journalWrite([['meta','planning',{tasks:[updated]}],...time]),/写入失败/);
  assert.deepEqual(plain(S),before);
  box.fail=false;
  await api.planTimeStart(task);
  const running=S.meta.timer;
  at(day+'T12:20');
  box.fail=true;
  await assert.rejects(api.planTimeStop(),/写入失败/);
  assert.equal(S.meta.timer,running);
  assert.deepEqual(S.days,{});
  box.fail=false;
  assert.ok(await api.planTimeStop());
  assert.equal(api.planTimeStats(task).actual,20);
});

test('另一个任务开始前确认切换，单个计时实例',async()=>{
  const {S,task,api,dialog,at}=world();
  const other={id:'B',day,title:'下一件事'};
  S.meta.planning.tasks.push(other);
  await api.planTimeStart(task);
  at(day+'T12:27');
  assert.equal(await api.planTimeStart(other),false);
  assert.equal(S.meta.timer.taskId,task.id);
  assert.match(dialog.innerHTML,/结束计时并切换/);
  await api.TL_ACTIONS.tlSwitchTask({dataset:{id:other.id}});
  assert.equal(S.meta.timer.taskId,other.id);
  assert.equal(api.planTimeStats(task).actual,27);
});

test('从时序编辑跨日计划任意一半，改期、删除、撤销都同步到任务',async()=>{
  const {S,task,api,save,fields,box}=world();
  await save({start:'23:00',end:'01:00'});
  box.sel=next;
  api.tlEditor('plan',S.days[next].plan[0]);
  fields['#tl-start']={value:'19:30'};
  fields['#tl-end']={value:'20:30'};
  fields['#tl-label']={value:'新备注'};
  fields['#tl-cat']={value:'c1'};
  await api.tlSaveEditor();
  assert.equal(api.planTimeRead(task).start,'19:30');
  assert.equal(S.days[next].plan.length,0);
  box.sel=day;
  api.tlEditor('plan',S.days[day].plan[0]);
  await api.TL_ACTIONS.tlDelete();
  assert.equal(api.planTimeRead(task),null);
  await api.tlState.undo.run();
  assert.equal(api.planTimeRead(task).label,'新备注');
  await save();
  assert.equal(api.planTimeRead(task).label,'新备注');
});

test('同一分钟内结束，保留真实秒数，无虚占、无改写、无自动完成',async()=>{
  const {S,task,api,at}=world();
  await api.planTimeStart(task);
  at(day+'T12:00:26.301');
  await api.planTimeStop();
  assert.equal(api.planTimeStats(task).actual,0);
  assert.equal(api.planTimeStats(task).shortMs,26301);
  assert.equal(S.days[day].tl,undefined);
  assert.equal(S.days[day].tlShort[0].taskId,task.id);
  assert.equal(task.done,false);
  assert.ok(api.tlLines(S.days[day],day).lines.some(l=>l.includes('26 秒')));
});

test('无来源的旧计划正在计时，新增关联不重启，解除关联不删除原计划',async()=>{
  const {S,task,api,save,at}=world();
  S.days[day]={date:day,plan:[{id:'v0',cat:'c1',label:'原计划',start:'12:00',end:'13:10'}]};
  await api.tlSwitch('c1','原计划','v0');
  const t=S.meta.timer.startISO;
  at(day+'T12:07');
  await save({id:'v0'});
  assert.equal(S.meta.timer.taskId,task.id);
  assert.equal(S.meta.timer.startISO,t);
  await save(null);
  assert.equal(S.days[day].plan[0].id,'v0');
  await api.planTimeStop();
  assert.equal(api.planTimeStats(task).actual,7);
});

test('两条任务不能重复生成同一时段，已关联的时段不被抢占',async()=>{
  const {S,api,save}=world();
  await save({start:'13:10',end:'14:30',cat:'c1'});
  const second={id:'T2',day,title:'第二件事'};
  assert.throws(()=>api.planTimeSave(second,{start:'13:10',end:'14:30'}),/其他任务/);
  assert.equal(S.days[day].plan.length,1);
});


test('T02/T31 同一日安排分两段，移动或撤下一段不影响另一段，直接开始不猜时段',async()=>{
  const {S,task,api,save}=world();
  await save({start:'09:00',end:'10:00'});
  const first=api.planTimeRead(task);
  await save({start:'14:00',end:'15:00',append:true});
  assert.equal(S.days[day].plan.length,2);
  const second=S.days[day].plan[1];
  await save({...second,start:'14:10'});
  assert.equal(api.planTimeStats(task).planned,110);
  await api.planTimeStart(task);
  assert.equal(S.meta.timer.planId,undefined);
  await api.planTimeStop();
  await api.TL_ACTIONS.tlFromPlan({dataset:{id:second.id}});
  assert.equal(S.meta.timer.planId,second.id);
  await api.planTimeStop();
  await save({removeId:first.id});
  assert.equal(S.days[day].plan[0].id,second.id);
  await save({removeId:second.id});
  assert.equal(api.planTimeRead(task),null);
  assert.equal(S.meta.planning.tasks.length,1);
});
