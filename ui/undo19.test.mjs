import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';

const source=['timeline-core.js','timeline.js','plan-time.js','checklist.js','reschedule.js']
  .map(file=>readFileSync(new URL(file,import.meta.url),'utf8')).join('\n');
const copy=value=>JSON.parse(JSON.stringify(value));
const day='2026-07-15', tomorrow='2026-07-16';
function setup(mode='take'){
  const S={days:{},meta:{planning:{tasks:[],primary:{[day]:'library'},moves:[]}}};
  let today=day,n=0;
  const env={S,clone:copy,newId:()=>String(++n),mode:'idb',checklistKey:'list',
    dayKey:()=>today,hm:()=> '07:30',addDays:(d,n)=>new Date(Date.parse(d)+86400000*n).toISOString().slice(0,10),
    journalChangedElsewhere:false,journalUnreadable:false,readDel:()=>({}),writeDel(){},noteLocalChange(){},
    queueRefresh(){},setInterval(){},setTimeout(){},writeRows:async()=>{if(env.fail)throw Error('模拟写入中止')}};
  const {reflow:r,checklistModel}=vm.runInNewContext(source+'\n;({reflow,checklistModel})',env);
  const m=checklistModel(()=>S.meta.list,env.dayKey);
  env.checklist={model:m};
  const s=m.current(),lib=s.scene,lab=s.places[1].id;
  S.meta.planning.tasks.push({id:'library',title:'看书',placeId:lib,day},
    {id:'lab',title:'归还设备',placeId:lab,items:'借用设备',day});
  S.meta.list=m.syncPlans(s,S.meta.planning.tasks);
  const id=S.meta.list.requirements[0].id;
  const act=(action,value)=>S.meta.list=m.update(m.current(),action,value);
  const pick=mode=>act('decision',{id,mode,scene:lab});
  const checkAll=()=>{for(const x of m.pending(m.current()))act('check',x.id)};
  pick(mode);
  if(mode==='take')act('check',id);
  const move=async()=>{
    const rec=await r.apply(r.preview({edits:{lab:{mode:'tomorrow'}}}));
    assert.equal(m.decision(m.current(),id),undefined);
    assert.equal(S.meta.list.checked.includes(id),false);
    return ()=>r.undo(rec.id);
  };
  return {S,m,id,lab,lib,act,pick,move,checkAll,env,roll:()=>{today=tomorrow}};
}

test('改期后关页再撤销，同一趟找回准备决定和勾选，保留后来核对的固定物品',async()=>{
  const {S,m,id,move,act}=setup();
  const old=copy(S.meta.list.outing),undo=await move();
  const fixed=S.meta.list.fixed[0].id;
  act('check',fixed);
  S.meta=copy(S.meta);
  await undo();
  assert.deepEqual(copy(S.meta.list.outing),old);
  assert.equal(m.items(m.current()).filter(x=>x.id===id).length,1);
  assert.ok(S.meta.list.checked.includes(id)&&S.meta.list.checked.includes(fixed));
});

test('稍后带、到站取和这次不带恢复原选择，不能生成勾选或背包',async()=>{
  for(const mode of ['later','pickup','omit']){
    const {S,m,id,move}=setup(mode);
    const undo=await move();
    await undo();
    assert.equal(m.decision(m.current(),id)?.mode,mode);
    assert.equal(S.meta.list.checked.includes(id),false);
    assert.equal(S.meta.list.trip,null);
  }
});

test('同日更换站次、已出发、下一趟、跨记录日均不能恢复原勾选或决定',async()=>{
  for(const scenario of ['route','away','later','day']){
    const {S,m,id,move,act,checkAll,lab,lib,roll}=setup();
    const undo=await move();
    if(scenario==='route'){act('place',lab);act('place',lib)}
    if(scenario==='away'||scenario==='later'){checkAll();act('depart')}
    if(scenario==='later'){
      checkAll();const ended=act('finish');
      S.meta.tripHistory={trips:[ended.completedTrip]};delete ended.completedTrip;
    }
    if(scenario==='day')roll();
    const bag=copy(S.meta.list.trip?.bag||[]);
    await undo();
    assert.equal(m.decision(m.current(),id),undefined,scenario);
    assert.equal(S.meta.list.checked.includes(id),false,scenario);
    assert.deepEqual(copy(S.meta.list.trip?.bag||[]),bag,scenario);
  }
});

test('后来的独立来源、明确决定或已失效场景优先，撤销不会带回原来的勾选',async()=>{
  for(const scenario of ['extra','newer','another','paused']){
    const {S,m,id,lab,move,act,pick}=setup();
    const undo=await move();
    if(scenario==='extra'||scenario==='newer')act('add','借用设备');
    if(scenario==='newer')pick('later');
    if(scenario==='another'){
      S.meta.planning.tasks.push({day,id:'other',title:'借用设备测试',items:'借用设备',placeId:lab});
      S.meta.list=m.syncPlans(m.current(),S.meta.planning.tasks);
    }
    if(scenario==='paused'){
      const draft=m.current();m.manage(draft,'places',lab,'pause');act('edit',draft);
    }
    await undo();
    assert.equal(m.decision(m.current(),id)?.mode,scenario==='newer'?'later':undefined,scenario);
    assert.equal(S.meta.list.checked.includes(id),false,scenario);
  }
});

test('重排撤销遇到写入中止，一起回滚，重试只恢复一条准备决定',async()=>{
  const {S,id,move,env}=setup();
  const undo=await move(),before=copy(S);
  env.fail=true;
  await assert.rejects(undo(),/模拟写入中止/);
  assert.deepEqual(copy(S),before);
  env.fail=false;
  await undo();
  assert.equal(S.meta.list.outing.decisions.filter(x=>x.id===id).length,1);
  await assert.rejects(undo());
});
