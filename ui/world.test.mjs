import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=f=>readFileSync(new URL(f,import.meta.url),'utf8');
const {M,R,V}=new Function(read('./world-model.js')+'\n'+read('./records-model.js')+'\n'+read('./vault-codec.js')+'\nreturn {M:worldModel,R:recordModel,V:vaultCodec}')();
const scenes=Array.from({length:18},(_,i)=>{
 const id='TEST-'+i;
 const media=Object.fromEntries(['audio','portrait','landscape','poster','widePoster'].map(k=>[k,'/api/world/media/'+id+'/'+k+'/'+'a'.repeat(64)]));
 return {id,name:'样本'+i,rev:1,region:'山间',seconds:42,tags:['山','水'],pace:i%2?'慢':'快',group:'组'+(i%3),lines:['灯火','长风','早霞'],media};
});
const point=(time='18:00',day='2026-12-21')=>({time,day,at:'2026-12-21T10:00:00.000Z'});
const snap=state=>({cols:{days:{},hyps:{},weeks:{},events:{},archives:{},meta:state?{'world:v1':state}:{}},del:{},drafts:{}});
test('World catalog restricts all asset references to the authenticated service',()=>{
 assert.equal(M.catalog({schema:1,scenes}).length,18);
 for(const bad of [null,{}, {schema:1,scenes:[]},{schema:1,scenes:[scenes[1],scenes[1]]},
  {schema:1,scenes:[{...scenes[0],media:{...scenes[0].media,poster:'https://example.org/seen'}}]}])assert.throws(()=>M.catalog(bad));
});
test('Mobile scenes allow only local per-scene paths and small WebP frames',()=>{
 const s=scenes[0],convert=f=>M.catalog({schema:1,scenes:[{...s,...f}]});
 const thumb='UklGRabc',mobile=s.media.portrait.replace('/portrait/','/mobile/');
 assert.equal(M.preview(convert({thumb,media:{...s.media,mobile}})[0]),'data:image/webp;base64,'+thumb);
 assert.equal(M.preview(s),'');
 for(const x of ['https://other.test','UklGR'+'a'.repeat(6000),'UklGR<script>',12])assert.throws(()=>convert({thumb:x}));
 for(const x of ['https://other.test',s.media.portrait,mobile+'?',null])assert.throws(()=>convert({media:{...s.media,mobile:x}}));
});
test('08:00, 12:00, 22:00 grants, journal rollover and no charge until arrival',()=>{
 const base=M.empty();
 for(const [t,n,next] of [['03:59',3,'08:00'],['04:00',0,'08:00'],['07:59',0,'08:00'],['08:00',1,'12:00'],
  ['11:59',1,'12:00'],['12:00',2,'22:00'],['18:00',2,'22:00'],['21:59',2,'22:00'],
  ['22:00',3,'明天 08:00'],['23:59',3,'明天 08:00'],['00:00',3,'08:00']]){
  assert.deepEqual(M.balance(base,point(t)),{left:n,next,seen:[]});
 }
 assert.equal(M.choose(scenes,base,point('07:59')),null);
 assert.equal(M.arrive(scenes[0],base,point('07:59'),'v101'),null);
 const s=M.choose(scenes,base,point('08:00'));
 assert.equal(M.balance(base,point('08:00')).left,1);
 const next=M.arrive(s,base,point('08:00'),'v100');
 assert.equal(M.choose(scenes,next,point('08:01')),null);
 assert.equal(M.arrive(s,next,point(),'v101'),null);
 assert.equal(M.balance(next,point('12:15')).left,1);
 assert.equal(M.balance(next,point('00:10')).left,2);
 assert.equal(M.balance(next,point('04:00','2026-12-22')).left,0);
 assert.equal(M.balance(next,point('08:00','2026-12-22')).left,1);
 const free=M.arrive(s,next,point('08:01'),'v102',true);
 assert.equal(M.balance(free,point('08:01')).left,0);
 assert.notEqual(free.visits[0].line,next.visits[0].line);
});
test('Home requires one daily draw, then replays the latest daily visit across grants',()=>{
 const empty=M.empty(),yesterday='2026-12-20',today='2026-12-21';
 const launch=(s,time)=>M.landing(s,point(time),yesterday);
 const old=M.arrive(scenes[0],empty,point('22:00',yesterday),'v100');
 for(const time of ['04:00','06:13','07:59']){
  assert.deepEqual(launch(empty,time),{kind:'journal'});
  assert.deepEqual(launch(old,time),{kind:'view',visit:old.visits[0]});
 }
 const free=M.arrive(scenes[1],old,point('08:00'),'v101',true);
 const first=M.arrive(scenes[2],free,point('08:30'),'v102');
 for(const time of ['08:00','11:59','12:00','21:59','22:00','23:59','00:00','03:59']){
  assert.deepEqual(launch(free,time),{kind:'draw'});
  assert.deepEqual(launch(first,time),{kind:'view',visit:first.visits[0]});
 }
 const next=M.arrive(scenes[3],M.pin(first,first.visits[0]),point('12:15'),'v103');
 const later=M.arrive(scenes[4],next,point('23:15'),'v104',true);
 assert.equal(launch(later,'23:30').visit.id,'v103');
 assert.equal(M.landing(later,point('06:00','2026-12-22'),today).visit.id,'v103');
 assert.deepEqual(M.landing(later,point('08:00','2026-12-22'),today),{kind:'draw'});
 assert.equal(M.balance(later,point('23:30')).left,1);
});
test('Eighteen films over six days before repeating, even with a fixed RNG',()=>{
 let state=M.empty();
 for(let i=0;i<36;i++){
  const time=point('22:00','2026-12-'+(11+Math.floor(i/3)));
  const scene=M.choose(scenes,state,time,false,()=>.33);
  assert(scene);state=M.arrive(scene,state,time,'item'+i);
  assert.equal(M.balance(state,time).left,2-i%3);
  if(i%3===2)assert.equal(M.choose(scenes,state,time),null);
  if(i%18===17)assert.equal(new Set(state.visits.slice(0,18).map(v=>v.scene)).size,18);
 }
 R.validate(snap(state));
});
test('Visit snapshots, favorites, pinning and hand-written drafts survive encrypted round trip',async()=>{
 const scene=structuredClone(scenes[0]);
 let state=M.arrive(scene,M.empty(),point(),'visit01');
 const v=state.visits[0];state=M.pin(M.toggleStar(state,v),v);
 scene.name='改过的片名';scene.tags.length=0;
 assert.equal(v.name,'样本0');assert.equal(v.tags.length,2);
 const data=snap(state);data.drafts['stream20-drafts-v1']={'world:visit01':{text:'草稿'}};
 const key='test-journey-only';
 const restored=await V.open(await V.pack(data,key),key);
 assert.deepEqual(restored.snap,data);
 assert.equal(restored.stats.counts.遇见世界,1);
 assert.equal(restored.stats.counts.收藏风景,1);
 assert(!JSON.stringify(data).includes('/api/world'));
 assert.match(R.readable(data),/样本0/);assert(!R.readable(data,'2026-12-22').includes('样本0'));
 assert(!Object.hasOwn(R.stats(snap()).counts,'遇见世界'));
 assert.equal(M.history(state,'stars').length,1);
 assert.equal(M.toggleStar(state,v).stars.length,0);
 assert.equal(M.pin(state,v).background,null);
});
test('Reject dangling pins, duplicate days, untrusted extra fields and invalid drafts',()=>{
 const state=M.arrive(scenes[0],M.empty(),point(),'v111');
 for(const patch of [{background:'missing'},{stars:['UNKNOWN']},{extra:'unknown'},
  {visits:[state.visits[0],{...state.visits[0],id:'v112'}]},
  {visits:[{...state.visits[0],id:'injection"'}]},{visits:[{...state.visits[0],asset:'blob:data'}]}]){
  assert.throws(()=>R.validate(snap({...state,...patch})));
 }
 const draft=snap(state);draft.drafts['stream20-drafts-v1']={'world:missing':{text:'test'}};
 assert.throws(()=>R.validate(draft));
});
