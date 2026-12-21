import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const d='2026-11-12',next='2026-11-13',parse=k=>new Date(k+'T00:00');
const ymd=m=>[m.getFullYear(),String(m.getMonth()+1).padStart(2,'0'),String(m.getDate()).padStart(2,'0')].join('-');
const addDays=(k,n)=>{const x=parse(k);x.setDate(x.getDate()+n);return ymd(x)};
const weekStart=k=>addDays(k,-((parse(k).getDay()+6)%7));
function fixture(){
 let seq=0;
 const S={meta:{},days:{}};
 const source=['timeline-core','plan-time','flow-core'].map(n=>readFileSync(new URL(n+'.js',import.meta.url),'utf8')).join('\n');
 const F=vm.runInNewContext(source+';flowCore',{S,Date,parse,ymd,dayKey:()=>d,addDays,weekStart,newId:()=>String(++seq),validDate:x=>!isNaN(+parse(x)),clone:structuredClone,TL_ACTIONS:{}});
 return {F,S};
}
const raw=o=>JSON.parse(JSON.stringify(o));
test('T04 T23 目标次数按生活周归属，已开始跨周只确认一次',()=>{
 const {F}=fixture(),r={id:'r',count:3,mode:'quota',start:d},b={tasks:[],rules:[r]};
 assert.equal(F.generate(b,F.range(d,14)),0);
 const a={series:'r',instance:'a',day:d,done:true},other={id:'two',series:'r',instance:'b',day:'2026-11-15'};
 b.tasks.push(a,other);
 assert.deepEqual(raw(F.quota(b,r,d)),{done:1,pending:1,allocate:1,remaining:2});
 other.day='2026-11-16';assert.equal(F.quota(b,r,d).allocate,2);assert.equal(F.quota(b,r,other.day).pending,1);
 other.done=true;other.finishedDay=other.day;b.tasks.push({...other,day:'2026-11-15',done:false,forward:'c'});
 assert.equal(F.quota(b,r,d).done,1);assert.equal(F.quota(b,r,other.day).done,1);
});
test('T24 跨周、跳过与规则版本按原发生日去重',()=>{
 const {F}=fixture(),r={id:'r',title:'听力',mode:'work',start:d},b={tasks:[],rules:[r]};
 assert.equal(F.generate(b,F.range(d,4)),2);
 b.tasks[0].cancelled=true;b.tasks[1].day='2026-11-16';
 r.until=addDays(d,-1);b.rules.push({...r,until:'',id:'v',series:'r'});
 assert.equal(F.generate(b,F.range(d,4)),0);
 assert.equal(F.occurrence({...r,mode:'month',month:31,last:true,until:''},'2027-02-28'),'听力');
});
test('T07 T32 区分原定、当时生效与事后补排，未关联不计',()=>{
 const {S,F}=fixture();
 const plan=(start,end,at)=>({slots:[{date:d,start,end}],at:+new Date(d+'T'+at)});
 const t={id:'a',versions:[plan('09:00','10:00','08:00')]};
 for(const [start,end,id,spent,inside] of [['09:00','10:00',null,0,0],['14:00','15:00','a',60,0],['09:30','10:30','a',60,30],['14:00','15:00',null,0,0],['','','a',0,0]]){
  S.days[d]={tl:start?[{start,end,taskId:id}]:[]};
  assert.equal(F.facts(d,r=>r.taskId==='a').ms,spent*60000);
  if(spent)assert.equal(F.compare(t).original,inside+' 分钟');
 }
 t.versions.push(plan('14:00','15:00','08:30'));
 S.days[d].tl=[{start:'14:10',end:'14:50',taskId:'a'}];
 assert.deepEqual(raw(F.compare(t)),{original:'0 分钟',current:'40 分钟'});
 t.versions[1].at=+new Date(d+'T16:00');assert.equal(F.compare(t).current,'0 分钟');
});
test('T08 T09 T27 生活日切分、真实区间并集、午夜归属',()=>{
 const {F,S}=fixture();
 S.days[next]={tl:[{start:'03:50',end:'04:10'},{start:'04:00',end:'04:10'}]};
 assert.equal(F.belongs(next,'01:00'),d);assert.equal(F.belongs(next,'04:00'),next);
 assert.equal(F.facts(d).ms,600000);assert.equal(F.facts(next).ms,600000);assert.equal(F.facts().ms,1200000);assert.equal(F.facts().overlap,true);
});
test('T01 T20 同名不归并，排期独立于来源进度',()=>{
 const {F}=fixture(),b={tasks:[]},a=F.create(b,d,{title:'报告',id:'a'}),z=F.create(b,d,{title:'报告',id:'b'});
 a.done=true;assert.notEqual(a.id,z.id);assert.equal(F.scheduled(b,'a'),false);assert.equal(F.scheduled(b,'b'),true);
 z.pending=true;assert.equal(F.scheduled(b,'b'),false);
});
