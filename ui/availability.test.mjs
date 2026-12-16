import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';

// Test the staged journal implementation with a synthetic local clock and isolated documents.
const source=['timeline-core.js','timeline.js','plan-time.js','checklist.js','reschedule.js']
  .map(name=>readFileSync(new URL(name,import.meta.url),'utf8')).join('\n');
const clone=x=>x==null?x:JSON.parse(JSON.stringify(x));
const day='2026-12-31',next='2027-01-01',third='2027-01-02';
function fixture(){
  let stamp=new Date(day+'T16:05:00').getTime(),serial=0;
  class FakeDate extends Date{
    constructor(...args){super(...(args.length?args:[stamp]));}
    static now(){return stamp;}
  }
  const pad=n=>String(n).padStart(2,'0');
  const ymd=d=>[d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-');
  const hm=d=>pad(d.getHours())+':'+pad(d.getMinutes());
  const addDays=(s,n)=>{const d=new Date(s+'T12:00');d.setDate(d.getDate()+n);return ymd(d);};
  const dayKey=(d=new FakeDate())=>addDays(ymd(d),d.getHours()<4?-1:0);
  const S={meta:{planning:{tasks:[],primary:{},moves:[]}},days:{}};
  const ctx={S,Date:FakeDate,hm,ymd,pad,clone,addDays,dayKey,validDate:()=>true,mode:'idb',document:{},
    getDay:d=>clone(S.days[d])||{date:d},newId:()=>String(++serial),checklistKey:'list',
    journalChangedElsewhere:false,journalUnreadable:false,writeRows:async()=>{},readDel:()=>({}),
    writeDel(){},noteLocalChange(){},queueRefresh(){},setTimeout(){},setInterval(){}};
  const api=vm.runInNewContext(source+'\n;({reflow,planTimeSave,checklistModel})',ctx);
  ctx.checklist={model:api.checklistModel(()=>S.meta.list,dayKey)};
  const moveTime=(t,d=day)=>{stamp=new Date(d+'T'+t+':00').getTime();};
  const doc=d=>S.days[d]??={date:d,plan:[]};
  function add(id,start,end,flex=true,extra={},date=day){
    const task={id,title:id,day:date,...extra};
    S.meta.planning.tasks.push(task);
    if(!start)return task;
    const cross=end<start&&end!=='00:00';
    const row={id:'p'+id,taskId:id,cat:'c1',label:id,start,end:cross||end==='00:00'?'24:00':end,flex,src:'task'};
    if(cross)row.spanId='s'+id;
    doc(date).plan.push(row);
    if(cross)doc(addDays(date,1)).plan.push({...row,id:'q'+id,start:'00:00',end});
    return task;
  }
  const r=api.reflow;
  const preview=(edits,until='18:00')=>r.preview({edits,until});
  return {S,add,doc,r,preview,moveTime,api};
}
const fit=(minutes,start)=>({mode:'fit',minutes,start}),tomorrow={mode:'tomorrow'};
const row=(p,id)=>p.rows.find(t=>t.id===id);
const hasConflict=(p,...parts)=>{
  const txt=p.errors.join('\n');
  for(const part of parts)assert(txt.includes(part),'缺少 '+part+'，当前提示 '+txt);
};
test('02 提前完成释放弹性空档，保留原行与实际，允许重用并撤销',async()=>{
  const {S,add,r,preview,doc}=fixture();
  add('提交作业','16:10','16:20',true,{done:true});
  add('上课','16:30','17:30',false);add('笔记');
  doc(day).tl=[{id:'spent',taskId:'提交作业',start:'15:57',end:'16:05',cat:'c1'}];
  const original=clone(S),a=r.info('17:30');
  assert.equal(a.gap,25);assert.equal(a.available,25);assert.equal(a.next.title,'上课');
  assert.deepEqual(clone(a.tasks.map(t=>t.id)),['笔记']);
  const p=preview({'笔记':fit(25)},'17:30');
  assert.equal(row(p,'笔记').after,'16:05–16:30');
  const rec=await r.apply(p);
  assert.equal(S.meta.reflows.original[day].parts[0].row.taskId,'提交作业');
  assert.deepEqual(clone(S.days[day].plan[0]),original.days[day].plan[0]);
  assert.deepEqual(clone(S.days[day].tl),original.days[day].tl);
  await r.undo(rec.id);
  assert.deepEqual(clone(S.days[day].plan),original.days[day].plan);
});
test('02 取消与过期不阻挡，仍有效的独立固定安排保留；运行时段受保护',()=>{
  const {S,add,r,preview,doc}=fixture();
  add('旧安排','13:00','14:00',false);
  add('已取消','16:10','16:20',false,{cancelled:true});
  add('课前准备','16:30','17:30',false,{done:true});
  Object.assign(doc(day).plan[2],{label:'上课',src:'manual'});
  const active=add('实验','17:30','17:45');
  S.meta.timer={taskId:active.id,planId:'p实验',startISO:day+'T16:00:00'};
  const x=r.info('18:00');
  assert.equal(x.next.title,'上课');assert.equal(x.gap,25);assert.equal(x.available,40);
  assert.equal(x.fixed.length,2);assert.equal(x.tasks.length,0);
  assert(preview({'实验':tomorrow}).errors.length);
  assert.equal(r.occupies(doc(day).plan[1]),false);assert.equal(r.occupies(doc(day).plan[2]),true);
});
test('04 两项同时移到明天，明确指出重叠双方和30分钟区间，拒绝整批写入',async()=>{
  const {S,add,r,preview}=fixture();
  add('整理实验报告','13:00','14:30');add('准备组会','14:00','15:00');
  const initial=clone(S),p=preview({'整理实验报告':tomorrow,'准备组会':tomorrow});
  hasConflict(p,'整理实验报告','准备组会','14:00','14:30','30 分钟','返回');
  await assert.rejects(r.apply(p));assert.deepEqual(S,initial);
});
test('04 目标日原有固定安排、同批跨年跨午夜冲突都受保护，首尾相接可行',()=>{
  const {add,preview,doc}=fixture();
  add('报告','23:45','00:30');add('备课','23:55','00:15');
  doc(third).plan.push({id:'meeting',start:'00:20',end:'00:35',cat:'c1',label:'线上会'});
  hasConflict(preview({'报告':tomorrow}),'报告','线上会','00:20','00:30','10 分钟');
  doc(third).plan[0].start='00:30';
  const p=preview({'报告':tomorrow,'备课':tomorrow});
  hasConflict(p,'报告','备课','23:55','00:15','20 分钟');
  assert.equal(preview({'报告':tomorrow}).errors.length,0);
});
test('04 手动、自动与计时窗口一起验证，按优先级生成空档',()=>{
  const {add,S,preview}=fixture();add('手动');add('自动');add('正在做','16:15','16:40');
  S.meta.timer={taskId:'正在做',planId:'p正在做',startISO:day+'T16:00:00'};
  hasConflict(preview({'手动':fit(30,'16:10')}),'正在做','手动','16:15','16:40','25 分钟');
  const p=preview({'自动':fit(20),'手动':fit(10,'16:40')});
  assert.equal(p.errors.length,0);assert.equal(row(p,'自动').after,'16:50–17:10');
});
test('04 多项手动改期先放回无法调整的原窗口，保护剩余安排与原始数据',async()=>{
  const {add,S,preview,r}=fixture();add('实验','16:15','16:45');add('上课','16:45','17:30',false);add('笔记');
  const initial=clone(S),p=preview({'实验':fit(90),'笔记':fit(30,'16:15')},'17:30');
  hasConflict(p,'实验','笔记','16:15','16:45','30 分钟');
  await assert.rejects(r.apply(p));assert.deepEqual(S,initial);
});
test('06 失败保留原安排，另外区分无时段、搁置、移至次日、已调整、未选更改',()=>{
  const {add,preview}=fixture();
  add('实验','16:15','16:45');add('课','16:45','17:30',false);add('待定');
  add('搁置','10:00','11:00');add('明天','09:00','10:00');add('早饭','07:00','08:00');add('临时');
  const p=preview({'实验':fit(90),'搁置':{mode:'hold'},'明天':tomorrow,'临时':fit(5)},'17:30');
  const old=row(p,'实验');
  assert.equal(old.changed,false);assert.equal(old.after,old.before);
  assert.match(old.reason,/没有足够的连续空档.*90 分钟.*仍按 16:15–16:45/);
  for(const [id,status] of Object.entries({'实验':'failed','待定':'unscheduled','搁置':'held','明天':'tomorrow','早饭':'kept','临时':'adjusted'}))
    assert.equal(row(p,id).outcome,status);
});
test('07 跨过一分钟但调整结果仍相同，确认即可提交',async()=>{
  const {S,add,preview,r,moveTime}=fixture();
  add('笔记','17:00','17:45');
  const proposal=preview({'笔记':fit(30,'17:00')});
  moveTime('16:06');
  const result=await r.apply(proposal);
  assert.equal(result.rows[0].after,'17:00–17:30');assert.equal(S.meta.reflows.records.length,1);
});
test('07 起点已过，给出新建议，需要再次确认才提交；跨记录日禁止提交',async()=>{
  const {S,add,r,preview,moveTime}=fixture();add('报告','13:00','14:00');add('上课','16:30','17:30',false);
  const p=preview({'报告':fit(15,'16:05')});
  moveTime('16:12');
  const error=await r.apply(p).then(()=>null,e=>e);
  assert.match(error.message,/报告.*16:05.*16:12/);
  assert.equal(S.meta.reflows,undefined);
  assert.equal(row(error.preview,'报告').after,'16:12–16:27');assert.equal(error.options.edits['报告'].start,'16:12');
  const rec=await r.apply(error.preview);
  assert.equal(rec.after.parts[0].row.start,'16:12');
  const later=preview({'报告':fit(12,'17:30')});
  moveTime('04:01',next);await assert.rejects(r.apply(later),/记录日/);
  assert.equal(S.meta.reflows.records.length,1);
});
test('07 自动窗口被课程改变，返回新建议。方案变更或数据过时不准提交',async()=>{
  const {S,add,r,preview,moveTime}=fixture();
  add('报告','13:00','14:00');add('上课','16:30','17:30',false);
  const initial=clone(S),p=preview({'报告':fit(20)});
  moveTime('16:31');
  const error=await r.apply(p).then(()=>null,e=>e);
  assert.match(error.message,/报告.*16:05.*17:30/);
  assert.deepEqual(S,initial);assert.equal(row(error.preview,'报告').after,'17:30–17:50');
  S.meta.planning.tasks[0].title='刚改过的名称';
  await assert.rejects(r.apply(error.preview),/变化|改动/);assert.equal(S.meta.reflows,undefined);
});
test('额外检查 计划里的直接改期也要阻止局部重叠',()=>{
  const {S,add,r,api}=fixture();const task=add('报告','16:00','17:00');add('考试','16:30','18:00',false,{},next);
  const initial=clone(S);
  assert.throws(()=>{r.checkMove?.(task,next);api.planTimeSave({...task,day:next});},/报告.*考试.*16:30.*17:00/);
  assert.deepEqual(S,initial);
});
test('额外检查 恢复已完成任务前重查原空档，独立固定活动不能与自己冲突',()=>{
  const {add,r,doc}=fixture();
  const task=add('报告','16:10','16:30',true,{done:true});add('笔记','16:15','16:35');
  assert.throws(()=>r.checkRestore?.(task),/报告.*笔记.*16:15.*16:30/);
  const saved={id:'own',start:'19:00',end:'20:00',cat:'c1',src:'manual',label:'课程'};
  doc(day).plan.push(saved);
  const old=add('准备',null,null,false,{cancelled:true,savedSlot:{...saved,minutes:60,date:day,parts:[{date:day,row:clone(saved)}]}});
  assert.doesNotThrow(()=>r.checkRestore(old));
});

test('补充校验 250 组混合改期。新增时段互斥，撤销还原全部任务与原时段顺序',async()=>{
  // 固定种子。输入允许已有重叠，目标日与新的起止时间必须无冲突。
  const clock=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
  let seed=24681357;
  const random=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;};
  let committed=0,conflicts=0,unchanged=0;
  for(let i=0;i<250;i++){
    const {S,add,preview,r}=fixture(),edits={},original=new Map();
    add('课','18:00','19:00',false);
    original.set('课','18:00/19:00');
    for(let n=0;n<8;n++){
      const id=String(n+1),a=(52+random(26))*15,duration=10+random(8)*5;
      add(id,clock(a),clock(a+duration));original.set(id,clock(a)+'/'+clock(a+duration));
      edits[id]=[{mode:'keep'},tomorrow,{mode:'hold'},fit(duration),fit(duration,clock(965+random(50)*5))][random(5)];
    }
    const before=clone(S),p=preview(edits,'21:00');
    assert.deepEqual(S,before);
    if(p.errors.length||!p.changed){
      if(p.errors.length)conflicts++;else unchanged++;
      await assert.rejects(r.apply(p));assert.deepEqual(S,before);
      continue;
    }
    const result=await r.apply(p);committed++;
    for(const date of [day,next]){
      const rows=S.days[date]?.plan||[];
      for(const x of rows){
        if(date===day&&original.get(x.taskId)===x.start+'/'+x.end)continue;
        for(const y of rows)if(y.id!==x.id)assert(x.start>=y.end||y.start>=x.end,
          '第 '+(i+1)+' 组，'+date+'，'+x.taskId+' 与 '+y.taskId+' 重叠');
      }
    }
    await r.undo(result.id);
    assert.deepEqual(clone(S.days[day].plan),before.days[day].plan);
    assert.deepEqual(clone(S.meta.planning.tasks),before.meta.planning.tasks);
    assert.equal(S.days[next]?.plan?.length||0,0);
  }
  assert(committed>0&&conflicts>0);
  assert.equal(committed+conflicts+unchanged,250);
  console.log('日程混合测试',{committed,conflicts,unchanged});
});
