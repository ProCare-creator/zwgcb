import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const read=f=>readFileSync(new URL(f,import.meta.url),'utf8');
const source=read('app.html'), review=read('review.js'), day='2026-07-15';
function environment(){
 const S={days:{[day]:{date:day,preds:[{id:'P',arc:'A',actual:'先打开任务书',result:'hit'}]}},meta:{planning:{tasks:[{id:'T',day,title:'交报告'}],primary:{[day]:'T'}}}};
 const ctx={S,clone:structuredClone,hypNo:h=>'H1',newId:()=> 'version2',md:k=>k,dayKey:()=> '2026-07-14',addDays:(k,n)=>k===day?'2026-07-16':day};
 vm.runInNewContext(source.slice(source.indexOf('function revertInto'),source.indexOf('function planArchive'))+review,ctx);
 return ctx;
}
test('撤回存档时保留后来独立写下的证据，证据不挪给旧版假设',()=>{
 const h={id:'H',text:'现在',history:[{text:'以前',ev:[]}],ev:[{src:'arc:A',note:'导入'},{note:'个人反例'}],verBy:'arc:A'};
 environment().revertInto({id:'A'},{H:h},{});
 assert.equal(h.text,'现在');assert.equal(h.ev.length,1);assert.equal(h.ev[0].note,'个人反例');
});
test('已判断的预测解除存档关联，实际结果仍在',()=>{
 const days={};environment().revertInto({id:'A',date:'2026-07-14',tmrPredId:'P'},{},days);
 assert.equal(days[day].preds[0]?.actual,'先打开任务书');assert.equal(days[day].preds[0].arc,undefined);
});
test('时序只写 days 时也能更新明日计划简表，原快照不受修改',()=>{
 const ctx=environment(),prior=ctx.S.meta.planning;
 const rows=[['days',day,{plan:[{taskId:'T',start:'09:00',end:'09:40'}]}]];
 ctx.rememberPreparedPlans(rows);
 assert.equal(rows.find(r=>r[1]==='planning')?.[2].prepared[day].tasks[0].slot,'09:00–09:40');assert.equal(prior.prepared,undefined);
});
test('旧版假设里的存档证据也随撤回清掉，保留手写内容',()=>{
 const ctx=environment(),hs={H:{id:'H',text:'现在',history:[{text:'以前',ev:[{src:'arc:A',note:'旧证据'},{note:'后来记录'}]}],ev:[],verBy:'arc:B'}};
 for(const id of ['A','B']) ctx.revertInto({id},hs,{});
 assert.equal(hs.H.text,'以前');assert.equal(hs.H.ev.length,1);assert.equal(hs.H.ev[0].note,'后来记录');
});
test('先撤回中间版本再撤回最新版，不能恢复已撤回的存档改写',()=>{
 const ctx=environment(),hs={H:{id:'H',text:'现在',history:[{text:'最初',ev:[]},{text:'中间',by:'arc:A',ev:[{src:'arc:A',note:'旧证据'}]}],ev:[],verBy:'arc:B'}};
 for(const id of ['A','B'])ctx.revertInto({id},hs,{});
 assert.equal(hs.H.text,'最初');assert.equal(hs.H.ev.length,0);
});
test('两份存档新建再改写，任一顺序撤回都不留下孤立的假设',()=>{
 for(const order of [['A','B'],['B','A']]){
  const ctx=environment(),hs={H:{id:'H',text:'现在',origin:'arc:A',history:[{text:'最初',ev:[{src:'arc:A',note:'旧证据'}]}],ev:[],verBy:'arc:B'}};
  for(const id of order)ctx.revertInto({id},hs,{});
  assert.equal(hs.H,undefined);
 }
});
