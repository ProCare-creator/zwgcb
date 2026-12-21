import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';

const script = readFileSync(new URL('checklist.js',import.meta.url),'utf8');
const factory = vm.runInNewContext(script+';checklistModel');
const copy = obj=>JSON.parse(JSON.stringify(obj));
const day='2027-03-05', tomorrow='2027-03-06';
const paper='纸质任务书', key='摸到钥匙和校园卡', pc='电脑装进包里', cord='充电器和线都带上';
const kit=[key,pc,cord];

function fixture(start) {
  let stored=start, now=day;
  const m=factory(()=>stored,()=>now);
  const s=m.current(), lib=s.scene, lab=s.places[1].id;
  const task=(id,items=paper,placeId=lib)=>({id,items,placeId,title:'发给组员 '+id,day});
  const rows=x=>Array.from(m.items(x));
  const names=x=>rows(x).map(x=>x.name);
  const need=x=>Array.from(m.missing(x),x=>x.name);
  const step=m.update;
  const all=x=>m.pending(x).reduce((a,b)=>step(a,'check',b.id),x);
  const act=(x,action,value)=>step(all(x),action,value);
  const save=(x,...tasks)=>m.syncPlans(x,tasks);
  function read(s,k=now) { stored=s; now=k; return m.current(); }
  return {m,s,lib,lab,task,names,rows,need,step,act,save,read};
}

test('只输入别名时关联预置模板，重复保存、共享、移动日期与改场景互不干扰',()=>{
  const {s,m,lab,task,rows,names,read,save,step}=fixture();
  const t=task('t1','电脑、充电器、钥匙，校园卡；纸质任务书\n 纸质任务书');
  const u=task('t2',paper,'');
  const y=task('t3','归还单',lab);
  const a=save(s,t,u,y);
  assert.deepEqual(names(a),[...kit,paper]);
  assert.deepEqual(names(s),kit);
  assert.equal(rows(a).at(-1).sources.length,2);
  assert.equal(m.itemText(a,t),'电脑、充电器、钥匙、纸质任务书');
  assert.equal(t.items.length,4);
  const id=t.items[3].id;
  assert.equal(id,u.items[0].id);
  const before=JSON.stringify(a);
  let b=step(a,'check',id);
  for(let i=0;i<3;i++) b=save(b,{...t,title:'第 '+i+' 版',items:m.itemText(b,t)},u,y);
  assert.equal(JSON.stringify(a),before);
  assert.equal(b.seq,a.seq);
  assert.deepEqual(names(b),[...kit,paper]);
  assert.deepEqual(copy(b.checked),[id]);
  b=save(b,u,y);
  assert.equal(rows(b).at(-1).sources[0].taskId,'t2');
  assert.deepEqual(names(step(b,'place',lab)),[...kit,'实验记录本',paper,'归还单']);
  u.day=tomorrow;
  b=save(b,u,y);
  assert.deepEqual(names(b),kit);
  assert.equal(b.checked.length,0);
  const c=read(b,tomorrow);
  assert.deepEqual(names(c),[...kit,paper]);
  assert.equal(rows(c).at(-1).id,id);
  assert.deepEqual(names(save(c)),kit);
  assert.equal(m.item(save(c),id),undefined);
});

test('计划和手动添加以任意顺序重叠，只保留一行，删除计划不删除手动来源',()=>{
  for(const first of [true,false]){
    const {s,task,rows,names,save,step}=fixture();
    const t=task('p');
    let a=first?step(save(s,t),'add',paper):save(step(s,'add',paper),t);
    assert.deepEqual(names(a),[...kit,paper]);
    assert.equal(rows(a).at(-1).sources.length,1);
    assert.equal(a.extra.length,1);
    assert.equal(a.extra[0].id,t.items[0].id);
    assert.throws(()=>step(a,'add',paper),/已经在/);
    assert.deepEqual(names(save(a)),[...kit,paper]);
    const draft=copy(a);
    draft.extra=[];
    a=step(a,'edit',draft);
    assert.deepEqual(names(a),[...kit,paper]);
    assert.deepEqual(names(save(a)),kit);
  }
});

test('物品和场景改名后通过 ID 保持关联，计划中的别名随改名更新',()=>{
  const {s,m,task,rows,names,step,save}=fixture();
  const t=task('p','电脑');
  const a=save(s,t);
  const b=step(a,'check',t.items[0].id);
  const draft=copy(b);
  m.rename(draft,t.items[0].id,'工作电脑');
  m.changePlace(draft,t.placeId,'阅览室');
  const c=step(b,'edit',draft);
  assert.equal(m.place(c,t.placeId).name,'阅览室');
  assert.equal(m.itemText(c,t),'工作电脑');
  assert.equal(c.checked.length,0);
  const d=save(c,t);
  assert.equal(t.items[0].name,'工作电脑');
  assert.equal(rows(d)[1].sources[0].taskId,t.id);
  assert.deepEqual(names(d),[key,'工作电脑',cord]);
  const noTemplate=copy(d);
  m.manage(noTemplate,t.placeId,t.items[0].id,'remove');
  assert.deepEqual(names(noTemplate),[key,cord,'工作电脑']);
  assert.deepEqual(names(save(noTemplate)),[key,cord]);
});

test('明日物品不提前展示，跨记录日只清理失效的计划勾选',()=>{
  const {s,task,names,step,save,read}=fixture();
  const t=task('p'),u={...task('u'),day:tomorrow};
  assert.deepEqual(names(save(s,u)),kit);
  const a=save(s,t,u);
  const b=step(step(a,'check',t.items[0].id),'check',a.fixed[0].id);
  const before=JSON.stringify(b);
  const c=read(b,tomorrow);
  assert.equal(JSON.stringify(b),before);
  assert.deepEqual(names(c),[...kit,paper]);
  assert.deepEqual(copy(c.checked),[a.fixed[0].id]);
  assert.equal(c.requirements[1].id,t.items[0].id);
});

test('取消、恢复、完成与撤销完成只影响对应计划，不破坏共享项',()=>{
  const {s,task,names,save}=fixture();
  const t=task('t1'),u=task('t2');
  const a=save(s,t,u);
  const id=t.items[0].id;
  t.cancelled=true;
  const b=save(a,t,u);
  assert.deepEqual(names(b),[...kit,paper]);
  u.done=true;
  const c=save(b,t,u);
  assert.deepEqual(names(c),kit);
  t.cancelled=false;
  assert.deepEqual(names(save(c,t,u)),[...kit,paper]);
  u.done=false;
  assert.equal(save(c,t,u).requirements.length,2);
  assert.equal(u.items[0].id,id);
});

test('不能把途中新增要求当作已经携带，手动拿到、撤销与交还相互独立',()=>{
  const {s,task,need,step,act,save,rows}=fixture();
  const t=task('p','水杯');
  const a=act(s,'depart');
  const b=save(a,t);
  assert.deepEqual(need(b),['水杯']);
  assert.deepEqual(need(save(b)),[]);
  assert.deepEqual(copy(b.trip.bag),copy(a.trip.bag));
  const id=t.items[0].id;
  const c=step(b,'acquire',id);
  assert.deepEqual(need(c),[]);
  assert.equal(rows(c).filter(x=>x.id===id).length,1);
  const d=step(c,'undoAdd',id);
  assert.deepEqual(need(d),['水杯']);
  const e=step(step(d,'add','水杯'),'give',id);
  assert.equal(e.trip.bag.at(-1).status,'given');
  assert.deepEqual(need(e),[]);
  const f=step(e,'restore',id);
  assert.ok(!f.trip.bag.at(-1).status);
  assert.equal(rows(f).filter(x=>x.id===id).length,1);
});

test('出发后即使要求撤掉或改日，快照都保持，离站归还、换站、结束留下实际轨迹',()=>{
  const {s,task,lab,step,act,save,read,names,need}=fixture();
  const t=task('p');
  const a=act(step(save(s,t),'add','雨伞'),'depart');
  const bag=copy(a.trip.bag);
  const b=save(a);
  assert.deepEqual(copy(b.trip.bag),bag);
  assert.ok(names(b).includes(paper));
  t.day=tomorrow;
  const c=step(save(b,t),'return',bag[3].id);
  const d=act(c,'next',lab);
  assert.deepEqual(need(d),['实验记录本']);
  assert.equal(d.trip.stop,2);
  assert.equal(d.trip.bag[3].status,'returned');
  const e=read(d,tomorrow);
  assert.equal(e.trip.id,d.trip.id);
  assert.deepEqual(copy(e.trip.bag),copy(d.trip.bag));
  const end=act(e,'finish');
  assert.equal(end.trip,null);
  const record=end.completedTrip;
  assert.equal(record.day,day);
  assert.equal(record.endedDay,tomorrow);
  assert.equal(record.stops.length,2);
  assert.equal(record.stops[0].name,'图书馆');
  assert.equal(record.stops[1].name,'实验室');
  assert.equal(record.bag[3].name,paper);
  assert.equal(record.bag[3].status,'returned');
  assert.ok(names(step(end,'place',s.scene)).includes(paper));
});

test('这次不带只在本趟生效，实际用过的物品不在当天重复强加，另一计划仍能重新要求',()=>{
  const {s,task,names,need,step,act,save}=fixture();
  const t=task('p',paper+'、水杯');
  const a=save(s,t);
  const b=act(step(a,'skip',t.items[1].id),'depart');
  assert.deepEqual(need(b),[]);
  assert.ok(!names(b).includes('水杯'));
  const untouched=act(b,'finish');
  assert.deepEqual(names(untouched),[...kit,paper,'水杯']);
  const arrived=copy(b);arrived.trip.phase='leave';
  const end=act(step(arrived,'give',t.items[0].id),'finish');
  assert.deepEqual(names(end),[...kit,'水杯']);
  delete end.completedTrip;
  assert.deepEqual(names(save(end,t)),[...kit,'水杯']);
  assert.deepEqual(names(save(end,t,task('new'))),[...kit,'水杯',paper]);
});

test('临时改道不增加站数，保留实物和勾选，更换离站动作及未带提示',()=>{
  const {s,lab,task,step,act,save,need,names}=fixture();
  const a=act(save(s,task('l'),task('e','实验器材',lab)),'depart');
  const b=step(a,'check',a.trip.bag[0].id);
  const c=step(b,'redirect',lab);
  assert.equal(c.trip.stop,1);
  assert.equal(c.trip.phase,'transit');
  assert.equal(c.trip.name,'实验室');
  assert.deepEqual(copy(c.trip.bag),copy(a.trip.bag));
  assert.deepEqual(copy(c.checked),copy(b.checked));
  assert.deepEqual(need(c),['实验记录本','实验器材']);
  assert.ok(names(c).includes('检查工位和插座'));
  assert.ok(!names(c).includes('看一眼插座和桌面'));
  assert.equal(c.trip.stops.length,0);
  assert.equal(step(c,'redirect','不存在'),c);
});

test('旧版没有计划字段，投影不回写原对象，异常计划不污染清单',()=>{
  const {s,m,task,save}=fixture();
  const before=JSON.stringify(s);
  assert.throws(()=>save(s,task('p','字'.repeat(81))),/最多/);
  assert.throws(()=>save(s,task('same'),task('same')),/原记录/);
  assert.equal(JSON.stringify(s),before);
  assert.deepEqual(copy(m.current()),copy(s));
});

test('可选地点只需到一处，消耗品明确数量相加，增量保留原准备数量',()=>{
 const {m,s,lib,lab,task,save,step,rows}=fixture();
 const a={...task('a','矿泉水×2',lab),places:[lab,lib]},b=task('b','矿泉水×1');
 const first=save(s,a,b),water=rows(first).find(x=>x.name==='矿泉水');
 assert.equal(water.quantity,3);assert.equal(water.sources.length,2);
 const prepared=step(first,'check',water.id);
 assert.equal(prepared.amounts[water.id],3);
 const more=save(prepared,a,{...b,items:'矿泉水×3'});
 assert.equal(more.amounts[water.id],3);assert(!more.checked.includes(water.id));
 assert.equal(rows(more).find(x=>x.id===water.id).quantity,5);
 assert.equal(m.itemText(more,a),'矿泉水×2');
});
