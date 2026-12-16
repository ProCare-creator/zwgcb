import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const script=readFileSync(new URL('checklist.js',import.meta.url),'utf8');
const make=vm.runInNewContext(script+';checklistModel');
const plain=x=>JSON.parse(JSON.stringify(x));
const names=list=>Array.from(list,x=>x.name);
const coat='回头检查椅背，确认外套已经拿走。';
const source={type:'event',id:'event-01'};
const second={type:'day',id:'2026-12-16'};
const hypothesis={type:'hyp',id:'hyp-01'};
function setup(){
  let day='2026-12-16',stored;
  const m=make(()=>stored,()=>day);
  const s=m.current();
  const lib=s.scene,lab=s.places[1].id;
  const reload=(value,date=day)=>{stored=plain(value);day=date;return m.current();};
  const draft={scope:lib,kind:'leave',name:coat,sources:[source]};
  const save=(v,patch={})=>m.design(v,'save',{...draft,...patch});
  const step=m.update;
  const markAll=v=>m.pending(v).reduce((a,x)=>step(a,'check',x.id),v);
  const depart=v=>step(markAll(v),'depart');
  const finish=v=>step(markAll(v),'finish');
  const find=(v,name=coat)=>m.rules(v).find(x=>x.name===name);
  const has=(v,name=coat)=>names(m.items(v)).includes(name);
  return {m,s,draft,lib,lab,save,step,reload,markAll,depart,finish,find,has};
}

test('从单件复盘预览并加入离站动作，图书馆以外及背包里都没有外套规则',()=>{
  const {m,s,draft,lab,save,step,markAll,depart,finish,find,has}=setup();
  const before=plain(s);
  const rows=m.preview(s,draft);
  assert.equal(rows.filter(x=>x.draft).length,1);
  assert.equal(rows.at(-1).name,coat);
  assert.deepEqual(plain(s),before);
  const a=save(s);
  assert.equal(has(a),false);
  const {id}=find(a);
  const here=depart(a);
  assert.deepEqual(names(m.items(here)),names(rows));
  assert.equal(here.trip.bag.some(x=>x.id===id),false);
  assert.equal(step(here,'give',id),here);
  assert.equal(step(here,'return',id),here);
  assert.equal(step(here,'skip',id),here);
  const there=step(markAll(here),'next',lab);
  assert.equal(has(there),false);
  const archive=finish(there).completedTrip;
  assert.equal(archive.stops[0].actions.at(-1).name,coat);
  assert.ok(archive.stops[0].checked.includes(id));
  assert.equal(archive.stops[1].checked.includes(id),false);
  assert.doesNotMatch(JSON.stringify(archive),/event-01/);
  assert.deepEqual(plain(s),before);
});

test('重复确认、已有模板、停用和通用覆盖按时机及有效范围查重',()=>{
  const {m,s,draft,save,find}=setup();
  const stock=m.rules(s)[0];
  assert.throws(()=>save(s,{name:stock.name}),/相同动作/);
  assert.equal(m.similar(s,{...draft,name:stock.name})[0].exact,true);
  const a=save(s,{scope:'fixed'}), id=find(a).id;
  const v={...draft,name:' 回头检查椅背,确认外套已经拿走 '};
  for(const state of [a,m.design(a,'pause',{id})]){
    const matches=m.similar(state,v);
    assert.equal(matches[0].id,id);
    assert.ok(matches[0].exact);
    assert.equal(matches[0].off,state!==a);
    assert.throws(()=>m.design(state,'save',v),/所有出行/);
    assert.throws(()=>m.addRow(m.copy(state),draft.scope,v.name,'leave'),/所有出行/);
    assert.equal(m.preview(state,v).filter(x=>x.kind==='leave').length,2);
  }
  assert.throws(()=>save(save(s),{scope:'fixed'}),/相同动作/);
  assert.throws(()=>save(save(s)),/相同动作/);
});

test('重叠措辞只提供候选，改名后仍可通过曾用名和同一来源查到',()=>{
  const {m,s,draft,save,find}=setup();
  const a=save(s), id=find(a).id;
  const v={...draft,name:'检查座位和椅背',sources:[]};
  const hit=m.similar(a,v)[0];
  assert.ok(hit && !hit.exact && !hit.sameSource);
  const b=m.design(a,'save',v);
  assert.equal(m.rules(b).length,m.rules(a).length+1);
  const c=save(b,{id,name:'离开前停一秒'});
  const old=m.similar(c,draft)[0];
  assert.ok(old.previous && !old.exact && old.sameSource);
  assert.equal(old.id,id);
});

test('只存来源类型与编号，多来源去重，删一个来源不删除其余引用和动作',()=>{
  const {m,s,save,find}=setup();
  const a=save(s,{sources:[{...source,fact:'私密原文',nextIf:'私人条件'},source]});
  const {id}=find(a);
  const b=m.design(a,'link',{id,sources:[source,second,hypothesis,second]});
  assert.deepEqual(plain(find(b).sources),[source,second,hypothesis]);
  assert.equal(m.design(b,'link',{id,sources:[second]}),b);
  const c=m.design(b,'save',{id,name:'拿外套',scope:'fixed',kind:'before'});
  assert.deepEqual(plain(find(c,'拿外套').sources),[source,second,hypothesis]);
  const d=m.unlink(c,source);
  assert.deepEqual(plain(find(d,'拿外套').sources),[second,hypothesis]);
  assert.doesNotMatch(JSON.stringify(d),/私密原文|私人条件|event-01/);
  assert.equal(m.unlink(d,source),d);
  assert.equal(find(m.unlink(m.unlink(d,second),hypothesis),'拿外套').sources.length,0);
  assert.deepEqual(plain(find(a).sources),[source]);
});

test('不同地点和不同时机可以使用同一名称，编辑和排序互不串联',()=>{
  const {m,s,lab,save,find,depart,step}=setup();
  const a=save(s), first=find(a);
  const b=save(save(a,{scope:lab}),{kind:'before'});
  const matches=m.rules(b).filter(x=>x.name===coat);
  assert.equal(new Set(matches.map(x=>x.id)).size,3);
  const c=save(b,{id:first.id,index:0,name:'检查椅背'});
  assert.equal(m.rules(c).filter(x=>x.name===coat).length,2);
  assert.equal(find(c,'检查椅背').index,0);
  assert.equal(depart(c).trip.actions[0].id,first.id);
  assert.equal(depart(step(c,'place',lab)).trip.actions.at(-1).name,coat);
  const d=save(c,{id:first.id,index:1,name:'检查椅背'});
  assert.equal(depart(d).trip.actions.at(-1).id,first.id);
});

test('编辑作用范围、时机与顺序保持 ID，预览与生成后的真实顺序一致',()=>{
  const {m,s,lab,save,find,step,depart,has}=setup();
  const a=save(s);
  const {id}=find(a);
  const moved={id,scope:lab,name:coat,kind:'before',index:0};
  const preview=m.preview(a,moved);
  const b=step(m.design(a,'save',moved),'place',lab);
  assert.deepEqual(names(m.items(b)),names(preview));
  assert.equal(find(b).id,id);
  assert.ok(!has(depart(b)));
  assert.equal(depart(b).trip.before.actions[0].id,id);
  const fixed={...moved,scope:'fixed',kind:'leave'};
  const c=m.design(b,'save',fixed);
  for(const p of c.places){
    const row=depart(step(c,'place',p.id));
    assert.ok(has(row));
    assert.deepEqual(names(m.items(row)),names(m.preview(b,fixed,p.id)));
  }
});

test('周回顾选择保留只保存明确选择时间，暂停恢复删除只影响未来',()=>{
  const {m,s,save,find,has,depart,finish}=setup();
  const a=save(s), {id}=find(a);
  const b=m.design(a,'keep',{id});
  assert.ok(find(b).keptAt>=find(a).createdAt);
  assert.equal(find(b).history.at(-1).op,'keep');
  assert.ok(!b.trip);
  const c=m.design(b,'pause',{id});
  assert.ok(!has(depart(c)));
  assert.equal(m.design(c,'pause',{id}),c);
  const d=m.design(c,'resume',{id,sources:[second]});
  assert.deepEqual(plain(find(d).sources),[source,second]);
  assert.ok(has(depart(d)));
  const archived=finish(depart(d));
  const copy=plain(archived.completedTrip);
  const e=m.design(archived,'remove',{id});
  assert.deepEqual(plain(e.completedTrip),copy);
  assert.ok(!find(e) && !has(depart(e)));
  assert.notEqual(find(save(e)).id,id);
});

test('已生成本站快照时新增、半途编辑、暂停、移除不改变当站，下一站再生成',()=>{
  const {m,s,lab,lib,save,find,step,markAll,depart,reload,has}=setup();
  let a=depart(s);
  a=step(a,'check',a.trip.bag[0].id);
  const prior=plain(a);
  const b=reload(save(a),'2026-12-17');
  assert.deepEqual(plain(b.trip),prior.trip);
  assert.deepEqual(plain(b.checked),prior.checked);
  assert.equal(has(b),false);
  const c=step(markAll(step(markAll(b),'next',lab)),'next',lib);
  assert.ok(has(c));
  const {id}=find(c);
  const d=step(c,'check',id);
  const e=save(d,{id,name:'看身后'});
  for(const next of [e,m.design(e,'pause',{id}),m.design(e,'remove',{id})]){
    const f=reload(next,'2026-12-18');
    assert.deepEqual(plain(f.trip),plain(d.trip));
    assert.deepEqual(plain(f.checked),[id]);
    assert.equal(has(f),true);
  }
});

test('出门已经核对或跳过一件时，第一条新动作从下次出门生效',()=>{
  const {m,s,save,step,has,depart,finish,reload}=setup();
  for(const op of ['check','skip']){
    const started=step(s,op,s.fixed[0].id);
    const a=save(started,{kind:'before'});
    assert.equal(has(a),false);
    assert.equal(a.packing.actions.length,0);
    const b=reload(a);
    assert.equal(has(b),false);
    const done=finish(depart(b));
    assert.ok(has(done));
    assert.equal(done.completedTrip.before.actions.length,0);
  }
});

test('跨记录日保护已开始的出门动作，已删动作的核对与当时文字仍能归档',()=>{
  const {m,s,save,step,find,has,depart,reload,finish}=setup();
  const a=save(s,{kind:'before'});
  const {id}=find(a);
  const b=step(a,'check',id);
  const c=m.design(save(b,{id,name:'改为离开动作'}),'remove',{id});
  const d=reload(c,'2026-12-17');
  assert.ok(has(d));
  assert.deepEqual(plain(d.checked),[id]);
  assert.equal(find(d),undefined);
  const e=finish(depart(d));
  const {before}=e.completedTrip;
  assert.equal(before.day,'2026-12-16');
  assert.equal(before.actions[0].name,coat);
  assert.deepEqual(plain(before.checked),[id]);
  assert.ok(!has(e));
});

test('出门动作快照仍允许追加真实计划物品和临时物品，相同文字不混淆类型',()=>{
  const {m,s,lib,save,step,depart,find}=setup();
  const name='外套';
  const a=save(s,{name,kind:'before'});
  const b=step(a,'check',find(a,name).id);
  const t={id:'t',day:'2026-12-16',title:'备用',placeId:lib,items:name};
  const c=step(m.syncPlans(b,[t]),'add','雨伞');
  const matches=m.items(c).filter(x=>x.name===name);
  assert.equal(matches.length,2);
  assert.equal(m.pending(c).filter(x=>x.name===name).length,1);
  const d=depart(c);
  assert.equal(d.trip.bag.filter(x=>x.name===name).length,1);
  assert.ok(names(d.trip.bag).includes('雨伞'));
  assert.notEqual(d.trip.bag.find(x=>x.name===name).id,d.trip.before.actions[0].id);
});

test('原清单编辑器保留既有动作来源，更改时机与停用进入同一历史',()=>{
  const {m,s,lib,save,step,find,depart,has}=setup();
  const a=save(s), {id}=find(a);
  const draft=m.copy(a);
  m.editRow(draft,lib,id,'带走外套','before');
  assert.throws(()=>m.editRow(draft,lib,id,'外套','thing'),/单独添加/);
  const b=step(a,'edit',draft);
  const edited=find(b,'带走外套');
  assert.equal(edited.id,id);
  assert.deepEqual(plain(edited.sources),[source]);
  assert.equal(edited.history.at(-1).kind,'before');
  assert.ok(has(b,'带走外套')&&!has(depart(b),'带走外套'));
  const paused=m.copy(b);
  m.manage(paused,lib,id,'pause');
  const c=step(b,'edit',paused);
  assert.equal(find(c,'带走外套').history.at(-1).op,'pause');
  assert.equal(has(c,'带走外套'),false);
});

test('场景改名停用、恢复、删除及同名重建不会串接旧设计',()=>{
  const {m,s,lab,save,find,step,depart,has}=setup();
  const a=save(s,{scope:lab});
  const draft=m.copy(a);
  m.changePlace(draft,lab,'工位');
  m.manage(draft,'places',lab,'pause');
  const b=step(a,'edit',draft);
  assert.ok(find(b).sceneOff && !find(b).off);
  assert.equal(step(b,'place',lab),b);
  assert.throws(()=>save(b,{scope:lab,name:'新动作'}),/恢复/);
  m.manage(draft,'places',lab,'pause');
  const c=step(b,'edit',draft);
  const d=depart(step(c,'place',lab));
  assert.equal(d.trip.name,'工位');
  assert.ok(has(d));
  assert.throws(()=>m.manage(m.copy(d),'places',lab,'remove'),/结束/);
  m.manage(draft,'places',lab,'remove');
  const next=m.changePlace(draft,null,'工位');
  const e=step(c,'edit',draft);
  assert.notEqual(next,lab);
  assert.ok(!find(e) && !has(depart(step(e,'place',next))));
});

test('旧版共享动作按模板拆分，当前勾选不掉，旧数据和未编辑的场景保持原样',()=>{
  const {m,s,lab,lib,step,reload,has}=setup();
  const id=m.addRow(s,lib,'检查水杯','before').id;
  m.members(s,lab).push({id});
  m.members(s,'fixed').push({id,off:true});
  s.checked=[id];
  const original=plain(s);
  const a=reload(s);
  assert.ok(a.checked.includes(id));
  assert.deepEqual(plain(s),original);
  const rules=m.rules(a).filter(x=>x.name==='检查水杯');
  assert.equal(new Set(rules.map(x=>x.id)).size,3);
  const draft=m.copy(a);
  m.editRow(draft,lib,id,'检查白色水杯','before');
  const b=step(a,'edit',draft);
  assert.ok(has(b,'检查水杯'));
  const c=step(b,'place',lab);
  assert.ok(has(c,'检查水杯') && !has(c,'检查白色水杯'));
});

test('无效作用域、畸形来源、非法类型和已删除的 ID 均不可部分写入',()=>{
  const {m,s,save}=setup();
  const input=plain(s);
  for(const patch of [{scope:undefined},{scope:'extra'},{kind:'thing'},{name:'　 '},{id:'missing'},{sources:[{type:'event'}]}]){
    assert.throws(()=>save(s,patch));
    assert.deepEqual(plain(s),input);
  }
  assert.throws(()=>m.design(s,'pause',{id:s.fixed[0].id}));
  assert.throws(()=>m.design(s,'unknown',{id:m.rules(s)[0].id}));
});

test('大量规则与长动作仍保持预览位置，未触及的来源和历史不被复制到行程',()=>{
  const {m,s,draft,depart}=setup();
  const long='取回寄存在前台的物品'.repeat(40);
  let v=s;
  for(let i=0;i<110;i++)v=m.design(v,'save',{...draft,name:'取回物品 '+i});
  const data={...draft,name:long,index:45};
  const preview=m.preview(v,data);
  const next=m.design(v,'save',data);
  const t=depart(next);
  assert.equal(t.trip.actions[45].name,long);
  assert.deepEqual(names(m.items(t)),names(preview));
  assert.doesNotMatch(JSON.stringify(t.trip),/event-01|history|refs/);
});

test('只因回头、一眼、检查等提示词重合不提示相近，保留椅背、座位等对象',()=>{
  const {m,s,draft,save}=setup();
  const text='回头看一眼，检查一下，看看座位，确认带上钥匙';
  const a=save(s,{name:text});
  const hits=name=>m.similar(a,{...draft,name,sources:[]});
  assert.equal(hits('回头看一眼椅背，拿上外套。').length,0);
  assert.equal(hits('回头检查椅背，确认外套已经拿走。').length,0);
  assert.equal(hits('确认带上书，看看柜台').length,0);
  assert.equal(hits('检查一下座位')[0].name,text);
  assert.equal(hits('检查插座')[0].name,'看一眼插座和桌面');
  assert.ok(hits(text)[0].exact);
});

test('临时出门动作本次可用，编辑临时项不重写已冻结的模板动作',()=>{
  const {m,s,save,find,step,depart,finish,has}=setup();
  const a=save(s,{kind:'before'});
  const b=step(a,'check',find(a).id);
  const draft=m.copy(b);
  const id=m.addRow(draft,'extra','带走门口的快递','before').id;
  m.editRow(draft,b.scene,find(b).id,'改为新动作','before');
  const c=step(b,'edit',draft);
  assert.ok(has(c,'带走门口的快递') && has(c));
  assert.ok(c.checked.includes(find(b).id));
  const d=step(c,'check',id);
  const edited=m.copy(d);
  m.rename(edited,id,'带走包裹');
  const e=step(d,'edit',edited);
  assert.ok(!e.checked.includes(id));
  const f=finish(depart(e));
  assert.ok(has(f,'改为新动作') && !has(f,'带走包裹'));
  assert.deepEqual(names(f.completedTrip.before.actions),[coat,'带走包裹']);
});

test('途中收起依据在生成站点时冻结，主动展开不标记已到达、勾选或带入下一站',()=>{
  const {m,s,save,step,depart,find,reload,markAll,lab}=setup();
  const stock=save(depart(s));
  assert.equal(stock.trip.deferred,undefined);
  const a=depart(save(s));
  a.trip.phase='transit';
  const b=m.design(a,'remove',{id:find(a).id});
  assert.ok(b.trip.deferred);
  assert.equal(step(b,'reveal',99),b);
  const c=reload(step(b,'reveal',1));
  assert.ok(c.trip.showLeave);
  assert.equal(c.trip.phase,'transit');
  assert.equal(c.checked.length,0);
  assert.equal(step(c,'reveal',1),c);
  const d=step(markAll(c),'next',lab);
  assert.equal(d.trip.deferred,undefined);
  assert.equal(d.trip.showLeave,undefined);
});
