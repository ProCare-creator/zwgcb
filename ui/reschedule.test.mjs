import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';

const plain=x=>x==null?x:JSON.parse(JSON.stringify(x));
const day='2026-07-15', tomorrow='2026-07-16', after='2026-07-17';
const src=['timeline-core.js','timeline.js','plan-time.js','checklist.js','reschedule.js'].map(f=>readFileSync(new URL(f,import.meta.url),'utf8')).join('\n');
function world(){
  let sequence=0,time=+new Date(day+'T16:05:00');
  class Clock extends Date{
    constructor(...args){super(...(args.length?args:[time]));}
    static now(){return time;}
  }
  const pad=n=>String(n).padStart(2,'0');
  const hm=d=>pad(d.getHours())+':'+pad(d.getMinutes());
  const ymd=d=>[d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-');
  const addDays=(day,n)=>{const d=new Date(day+'T12:00');d.setDate(d.getDate()+n);return ymd(d);};
  const dayKey=(d=new Clock())=>d.getHours()<4?addDays(ymd(d),-1):ymd(d);
  const S={meta:{planning:{tasks:[],primary:{[day]:'draw'},moves:[]}},days:{[day]:{date:day,caps:[{x:1}],plan:[]}}};
  const box={S,Date:Clock,mode:'idb',newId:()=>String(++sequence),clone:plain,ymd,dayKey,hm,pad,addDays,document:{},
    journalChangedElsewhere:false,journalUnreadable:false,checklistKey:'list',getDay:d=>plain(S.days[d])||{date:d},
    readDel:()=>({}),writeDel(){},noteLocalChange(){},queueRefresh(){},setInterval(){},setTimeout(){},
    writeRows:async (rows,old,checks)=>{box.batch=rows;box.reads=checks;if(box.fail)throw Error('持久化失败');},
    validDate:()=>true};
  const api=vm.runInNewContext(src+'\n;({reflow,checklistModel,planTimeRead,planTimeStats})',box);
  const model=api.checklistModel(()=>S.meta.list,dayKey);
  box.checklist={model};
  function add(id,start,end,flex,extra={}){
    const task={day,id,title:id,...extra};
    S.meta.planning.tasks.push(task);
    if(start){
      const split=start>end&&end!=='00:00',spanId='span-'+id;
      const row={id:'slot-'+id,taskId:id,cat:'c1',label:id,src:'task',start,end:split||end==='00:00'?'24:00':end};
      if(flex!==undefined)row.flex=flex;
      if(split){
        row.spanId=spanId;
        const n=S.days[tomorrow]??={date:tomorrow,plan:[]};
        n.plan.push({...row,id:'second-'+id,start:'00:00',end});
      }
      S.days[day].plan.push(row);
    }
    return task;
  }
  const at=(tm,d=day)=>{time=+new Date(d+'T'+tm+':00');};
  return {S,box,api,model,add,at,r:api.reflow};
}
const fit=(minutes,start)=>({mode:'fit',minutes,start});
const plan=(r,edits,until='19:00')=>r.preview({until,edits});
const view=(p,id)=>p.rows.find(x=>x.id===id);
const assertOK=p=>assert.equal(p.errors.length,0,JSON.stringify(p.errors));

test('旧安排保守锁定，主动结束时刻与下个固定安排分开；当前固定时段内没有空档',()=>{
  const {r,add,at}=world();
  add('课','16:30','17:30');add('自习','17:40','18:20',true);
  add('吃饭','18:10','18:40',false);
  const a=r.info();assert.equal(a.gap,25);assert.equal(a.next.title,'课');
  assert.equal(a.available,null);
  assert.deepEqual(plain(a.tasks.map(x=>x.id)),['自习']);
  assert.equal(r.info('19:00').available,55);
  at('16:35');assert.equal(r.info().gap,0);assert.equal(r.info().next.active,true);
  assert(r.info('16:10').errors.length);
  assert(plan(r,{'课':fit(5)}).errors.length);
});
test('连续空档不可拼接，不猜未排期任务时长，不在未指定的夜晚自动安排',()=>{
  const {r,add}=world();add('课','16:30','17:30');add('会','18:10','20:00');
  add('draw','13:00','15:00',true);add('A');
  const p=plan(r,{draw:fit(60)},'18:10');assertOK(p);
  assert.equal(p.available,65);assert.equal(p.changed,0);assert.match(view(p,'draw').reason,/连续/);
  assert(plan(r,{A:fit()}).errors.length);
  assert(r.preview({edits:{draw:fit(15)}}).errors.length);
  assert.equal(r.preview({edits:{draw:fit(15,'16:05')}}).changed,1);
});
test('预览不落盘，优先安排主任务，保留已完成项和原始记录，撤销后保留新增实际十二分钟',async()=>{
  const {r,add,S,api}=world();add('A','09:00','10:00',true);
  const draw=add('draw','13:00','15:00',true);
  add('课','16:30','17:30',false);add('会','19:00','20:30');
  add('已完成','17:45','18:00',true,{done:true});
  const orig=plain(S);
  const p=plan(r,{A:fit(15),draw:{...fit(15),label:'先画三个框'}});
  assertOK(p);assert.deepEqual(S,orig);
  assert.equal(view(p,'draw').after,'16:05–16:20');
  assert.equal(view(p,'A').after,'17:30–17:45');
  const rec=await r.apply(p);
  assert.equal(api.planTimeRead(draw).label,'先画三个框');
  assert.equal(draw.title,'draw');assert.equal(S.meta.reflows.original[day].parts[1].row.start,'13:00');
  const actual={taskId:'draw',start:'16:05',end:'16:17',cat:'c1',src:'timer'};
  S.days[day].tl=[actual];S.days[day].tlShort=[{ms:672}];
  await r.undo(rec.id);
  assert.deepEqual(plain(S.days[day].plan),orig.days[day].plan);
  assert.deepEqual(plain(S.days[day].tl),[actual]);assert.equal(S.days[day].tlShort[0].ms,672);
  assert.equal(api.planTimeStats(draw).actual,12);
  assert(r.history()[0].undoneAt);await assert.rejects(r.undo(rec.id));
});
test('重复确认、失败回滚和只读条件。计划变化、分钟漂移、过期预览都不能覆盖原数据',async()=>{
  const {r,add,S,at,box}=world();add('draw','13:00','15:00',true);
  const x=plan(r,{draw:fit(15)});
  at('16:06');await assert.rejects(r.apply(x),/时间/);
  const y=plan(r,{draw:fit(15)});
  S.days[day].plan[0].label='我自己改了';await assert.rejects(r.apply(y),/变化/);
  const z=plan(r,{draw:fit(15)}),orig=plain(S);
  box.fail=true;await assert.rejects(r.apply(z),/持久化失败/);assert.deepEqual(plain(S),orig);
  box.fail=false;
  const op=r.apply(z);await assert.rejects(r.apply(z),/保存/);await op;
  assert.equal(S.meta.reflows.records.length,1);
  assert(box.reads.some(([c,k])=>c==='meta'&&k==='timer'));
  assert.equal(new Set(box.batch.map(([c,k])=>c+'/'+k)).size,box.batch.length);
});
test('手动改任务或安排后拒绝撤销；未关联的任务编辑原样保留',async()=>{
  const {r,add,S}=world();
  add('draw','13:00','15:00',true);add('杂事');
  const rec=await r.apply(plan(r,{draw:fit(15)}));
  S.meta.planning.tasks[0].title+='X';
  await assert.rejects(r.undo(rec.id),/已修改/);
  S.meta.planning.tasks[0].title='draw';
  S.days[day].plan[0].end='16:21';
  await assert.rejects(r.undo(rec.id),/已修改/);
  S.days[day].plan[0].end='16:20';
  S.meta.planning.tasks[1].title='另一个计划';await r.undo(rec.id);
  assert.equal(S.meta.planning.tasks[1].title,'另一个计划');
});
test('跨午夜前后同一个弹性时段的两个 id、spanId 和来源均保留，调整与撤销逐次还原',async()=>{
  const {r,add,S,at,api}=world();at('23:10');
  const t=add('draw','23:40','00:20',true);
  S.days[day].plan[0].src={type:'chat',chatId:'mock'};
  const orig=plain(S.days);
  const a=await r.apply(plan(r,{draw:fit(55,'23:50')},'02:00'));
  assert.equal(api.planTimeRead(t).minutes,55);
  assert.equal(S.days[tomorrow].plan[0].id,'second-draw');
  assert.equal(S.days[day].plan[0].spanId,'span-draw');
  assert.equal(S.days[day].plan[0].src.chatId,'mock');
  const b=await r.apply(plan(r,{draw:fit(25,'00:30')},'02:00'));
  assert.equal(S.days[day].plan.length,0);
  assert.equal(S.days[tomorrow].plan[0].id,'slot-draw');assert(!S.days[tomorrow].plan[0].spanId);
  await assert.rejects(r.undo(a.id));
  await r.undo(b.id);await r.undo(a.id);
  for(const d of [day,tomorrow])assert.deepEqual(plain(S.days[d].plan),orig[d].plan);
});
test('原任务改至明天保持关联，出行实物、其他任务的中断和正在计时均无变化',async()=>{
  const {r,add,S,model}=world();
  add('draw','23:20','00:25',true,{items:'任务书'});
  add('B','16:00','16:20',true);S.meta.timer={taskId:'B',startISO:day+'T16:00:00'};
  S.meta.interruptions={byTask:{draw:{text:'先画图'}}};
  S.meta.list=model.syncPlans(model.current(),S.meta.planning.tasks);
  for(const row of model.pending(model.current()))S.meta.list=model.update(model.current(),'check',row.id);
  S.meta.list=model.update(model.current(),'depart');
  const old=plain(S);
  assert(plan(r,{B:fit(10)}).errors.length);
  const p=plan(r,{draw:{mode:'tomorrow'}});assertOK(p);
  const a=await r.apply(p);
  assert.equal(S.meta.planning.tasks[0].day,tomorrow);
  assert.equal(S.days[after].plan[0].id,'second-draw');
  assert.equal(S.meta.list.requirements[0].day,tomorrow);
  assert.deepEqual(plain(S.meta.list.trip.bag),old.meta.list.trip.bag);
  assert.deepEqual(plain(S.meta.timer),old.meta.timer);
  await r.undo(a.id);
  assert.equal(S.meta.planning.tasks[0].day,day);
  assert.equal(S.meta.list.requirements[0].day,day);
  assert.deepEqual(plain(S.meta.list.trip.bag),old.meta.list.trip.bag);
  assert.deepEqual(plain(S.meta.interruptions),old.meta.interruptions);
});
test('暂搁不删除任务。重新安排未定时间的任务时不得伪造过去的投入',async()=>{
  const {r,add,S}=world();
  add('A','13:30','15:00',true);add('B');
  const p=plan(r,{A:{mode:'hold'},B:fit(10)});
  const a=await r.apply(p);
  assert.equal(S.days[day].plan.length,1);
  assert.equal(S.days[day].plan[0].taskId,'B');
  assert.equal(S.meta.planning.tasks.length,2);assert.equal(S.days[day].tl,undefined);
  await r.undo(a.id);assert.equal(S.days[day].plan[0].taskId,'A');
});

test('旧时段原本有重叠可以还原，确认后在原位置新加的安排不会被顶掉',async()=>{
  const {r,add,S}=world();
  add('draw','13:00','15:00',true);add('旧安排','14:30','15:05',false);
  const p=plan(r,{draw:fit(15)});const applied=await r.apply(p);
  const older=S.days[day].plan.find(o=>o.label==='旧安排');
  older.start='13:55';
  await assert.rejects(r.undo(applied.id),/已修改/);
  assert.equal(older.start,'13:55');
  older.start='14:30';
  await r.undo(applied.id);
  assert.equal(S.days[day].plan.length,2);
});
test('没有任务的手动弹性时段可以跨午夜调整。次日凌晨的旧固定安排照常阻挡',async()=>{
  const {r,at,S}=world();at('23:45');
  S.days[day].plan=[{id:'loose',label:'处理资料',start:'11:00',end:'11:15',flex:true,cat:'c1',src:'manual'}];
  S.days[tomorrow]={date:tomorrow,plan:[{id:'sleep',label:'睡觉',start:'00:20',end:'04:00',cat:'c7'}]};
  const info=r.info('03:30');
  assert.equal(info.gap,35);assert.equal(info.next.date,tomorrow);assert.equal(info.available,35);
  assert.equal(plan(r,{'slot:loose':fit(36)},'03:30').changed,0);
  const a=await r.apply(plan(r,{'slot:loose':fit(30)},'03:30'));
  assert.equal(S.days[day].plan[0].end,'24:00');
  assert.equal(S.days[tomorrow].plan.find(x=>x.src==='manual').end,'00:15');
  assert.equal(S.meta.planning.tasks.length,0);
  at('00:15',tomorrow);
  assert.equal(r.info().gap,5);
  await r.undo(a.id);
  assert.equal(S.days[day].plan[0].start,'11:00');
  assert.equal(S.days[tomorrow].plan.length,1);
});
test('移到明天再撤回，恢复出发前原有计划勾选，不改后来勾选的固定物品',async()=>{
  const {S,r,add,model}=world();add('draw',null,null,true,{items:'任务书'});
  S.meta.list=model.syncPlans(model.current(),S.meta.planning.tasks);
  const item=S.meta.list.requirements[0].id;
  S.meta.list=model.update(model.current(),'check',item);
  const a=await r.apply(plan(r,{draw:{mode:'tomorrow'}}));
  assert(!S.meta.list.checked.includes(item));
  const fixed=S.meta.list.fixed[0].id;
  S.meta.list=model.update(model.current(),'check',fixed);
  await r.undo(a.id);
  assert(S.meta.list.checked.includes(item));assert(S.meta.list.checked.includes(fixed));
});
