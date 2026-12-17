import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source = name => readFileSync(new URL(name,import.meta.url),'utf8');
const factory = vm.runInNewContext(source('checklist.js')+';checklistModel');
const model=factory(()=>undefined);
const {current,items,pending,update,addRow,manage,changePlace,rename,missing,copy}=model;
const reload=s=>factory(()=>JSON.parse(JSON.stringify(s))).current();
const markAll=s=>pending(s).reduce((draft,x)=>update(draft,'check',x.id),s);
const names=s=>Array.from(items(s),x=>x.name);
const named=(s,name)=>items(s).find(x=>x.name===name).id;
const literal=x=>JSON.parse(JSON.stringify(x));
const legacy=()=>({
  scene:0, places:[{name:'图书馆',items:['钥匙','水杯','书']},{name:'教室',items:['书']}],
  extra:['雨伞'],checked:['钥匙'],skipped:['水杯'],leaving:false,_t:37
});

test('opening an old journal needs no write or day; all three scenes start unchecked',()=>{
  const s=current();
  assert.equal(s.places.length,3);
  assert.equal(s.places[0].name,'图书馆');
  assert.equal(items(s).length,3);
  assert.deepEqual(pending(s),items(s));
  assert.equal(update(s,'depart'),s);
  assert.equal(update(s,'place','unknown'),s);
  assert.throws(()=>factory(()=>({unexpected:true})).current(),/原记录已保留/);
});

test('v1 partial packing and leaving resume with original marks, names, and timestamp',()=>{
  const raw=legacy(), original=copy(raw);
  const s=factory(()=>raw).current();
  assert.deepEqual(raw,literal(original));
  assert.equal(s._t,37);
  assert.deepEqual(names(s),['钥匙','水杯','书','雨伞']);
  assert.deepEqual(Array.from(pending(s),x=>x.name),['书','雨伞']);
  assert.deepEqual(literal(reload(s)),literal(s));
  const t=reload({...raw,leaving:true,checked:['雨伞']});
  assert.deepEqual(names(t),['钥匙','书','雨伞']);
  assert.deepEqual(Array.from(pending(t),x=>x.name),['钥匙','书']);
  const u=update(markAll(t),'finish');
  assert.deepEqual(names(u),['钥匙','水杯','书']);
  assert.ok(!JSON.stringify(u).includes('雨伞'));
});

test('tap to undo, skip for one outing, and retain a partial check across reload',()=>{
  const s=current(), [key,pc]=items(s);
  let a=update(s,'check',key.id);
  assert.equal(s.checked.length,0);
  assert.deepEqual(update(a,'check',key.id),s);
  a=update(a,'skip',pc.id);
  const restored=reload(a);
  assert.equal(pending(restored).length,1);
  assert.equal(update(restored,'depart'),restored);
  assert.equal(pending(update(a,'skip',pc.id)).length,2);
  assert.equal(update(a,'check',pc.id).skipped.length,0);
});

test('transfer keeps actual belongings, never skipped, given, or old actions; finish clears extras',()=>{
  let s=current();
  const lab=s.places[1].id;
  const cup=addRow(s,s.scene,'水杯');
  s=update(s,'skip',cup.id);
  for (const label of [' 雨伞 ','材料']) s=update(s,'add',label);
  assert.throws(()=>update(s,'add','雨 伞'),/已经在/);
  s=update(markAll(s),'depart');
  const paper=named(s,'材料');
  assert.equal(s.checked.length,0);
  assert.equal(update(s,'place',lab),s);
  assert.equal(update(s,'next',lab),s);
  assert.equal(update(s,'finish'),s);
  assert.equal(update(s,'depart'),s);
  assert.equal(update(s,'skip',paper),s);
  assert.ok(!names(s).includes('水杯'));
  assert.equal(s.trip.bag.length,5);
  assert.deepEqual(names(s).slice(-1),['看一眼插座和桌面']);
  s=update(s,'give',paper);
  assert.ok(!names(s).includes('材料'));
  s=update(reload(markAll(s)),'next',lab);
  assert.equal(s.trip.stop,2);
  assert.equal(s.checked.length,0);
  assert.deepEqual(names(s),['摸到钥匙和校园卡','电脑装进包里','充电器和线都带上','雨伞','检查工位和插座']);
  assert.deepEqual(Array.from(missing(s),x=>x.name),['实验记录本']);
  const back=update(s,'restore',paper);
  assert.ok(pending(back).some(x=>x.name==='材料'));
  s=update(markAll(s),'finish');
  assert.equal(s.trip,null);
  assert.equal(s.scene,lab);
  assert.equal(s.checked.length+s.skipped.length+s.extra.length,0);
  assert.doesNotMatch(JSON.stringify(s),/雨伞|材料/);
  assert.ok(names(update(s,'place',s.places[0].id)).includes('水杯'));
});

test('new, handed-off and returned items can be undone, including across reload',()=>{
  let s=update(markAll(current()),'depart');
  s=update(s,'add','借的书');
  const id=named(s,'借的书');
  assert.ok(pending(s).some(x=>x.id===id));
  const a=update(s,'check',id);
  for (const op of ['return','give']) {
    const gone=reload(update(a,op,id));
    assert.ok(!names(gone).includes('借的书'));
    assert.throws(()=>update(gone,'add','借的书'),/撤销/);
    const restored=update(gone,'restore',id);
    assert.ok(restored.checked.includes(id));
    assert.deepEqual(literal(restored.trip),literal(a.trip));
  }
  s=update(a,'undoAdd',id);
  assert.ok(!names(s).includes('借的书'));
  s=update(markAll(s),'next',s.places[1].id);
  const book=missing(s)[0];
  s=update(s,'add',book.name);
  assert.equal(missing(s).length,0);
  assert.ok(pending(s).some(x=>x.id===book.id));
  assert.equal(missing(update(s,'undoAdd',book.id)).length,1);
});

test('same ID across fixed, extra, and multiple scenes; rename keeps identity and resets only changed marks',()=>{
  let s=current();
  const [key,pc]=items(s);
  const lab=s.places[1].id;
  addRow(s,'fixed',pc.name);
  addRow(s,'extra',pc.name);
  assert.equal(items(s).length,3);
  s=update(markAll(s),'place',lab);
  assert.equal(s.checked.length,3);
  const draft=copy(s);
  rename(draft,pc.id,'电脑');
  manage(draft,lab,pc.id,'pause');
  const edited=update(s,'edit',draft);
  assert.equal(named(edited,'电脑'),pc.id);
  assert.ok(edited.checked.includes(key.id));
  assert.ok(!edited.checked.includes(pc.id));
  assert.equal(named(s,pc.name),pc.id);
  assert.throws(()=>changePlace(draft,lab,'图书馆'));
  assert.throws(()=>rename(draft,pc.id,key.name));
});

test('changing a template while away never changes the active name, marks, bag, or station actions',()=>{
  let s=update(markAll(current()),'depart');
  s=update(s,'check',items(s)[1].id);
  const draft=copy(s);
  changePlace(draft,s.scene,'阅览室');
  rename(draft,items(s)[1].id,'工作电脑');
  manage(draft,s.scene,items(s)[2].id,'remove');
  addRow(draft,s.scene,'看窗台','leave');
  let edited=update(s,'edit',draft);
  assert.deepEqual(edited.trip,s.trip);
  assert.deepEqual(edited.checked,s.checked);
  assert.deepEqual(names(edited),names(s));
  const next=update(markAll(edited),'next',s.places[1].id);
  assert.deepEqual(Array.from(missing(next),x=>x.name),['实验记录本']);
  const rebuilt=update(markAll(edited),'finish');
  assert.ok(names(rebuilt).includes('工作电脑'));
  assert.ok(names(update(markAll(rebuilt),'depart')).includes('看窗台'));
});

test('one-off action, sorting, disable, restore, delete, and custom places',()=>{
  const s=current(), scope=s.scene;
  const id=addRow(s,scope,'检查窗户','before').id;
  manage(s,scope,id,'up'); manage(s,scope,id,'up'); manage(s,scope,id,'up');
  assert.equal(items(s)[1].id,id);
  manage(s,scope,id,'pause');
  assert.ok(!names(s).includes('检查窗户'));
  manage(s,scope,id,'pause');
  assert.ok(names(s).includes('检查窗户'));
  assert.equal(update(s,'skip',id),s);
  assert.ok(!names(update(markAll(s),'depart')).includes('检查窗户'));
  manage(s,scope,id,'remove');
  assert.ok(!s.catalog.some(x=>x.id===id));
  const dorm=changePlace(s,null,'宿舍');
  manage(s,'places',dorm,'up');
  assert.equal(s.places[2].id,dorm);
  manage(s,'places',dorm,'pause');
  assert.equal(update(s,'place',dorm),s);
  manage(s,'places',dorm,'pause');
  const trip=update(markAll(s),'depart');
  assert.throws(()=>manage(trip,'places',scope,'remove'));
  assert.equal(update(markAll(trip),'next',dorm).trip.name,'宿舍');
  for (const p of s.places.slice(1)) manage(s,'places',p.id,'remove');
  assert.throws(()=>manage(s,'places',scope,'pause'));
});

test('corrupt or unknown checklist revisions are never treated as empty',()=>{
  const s=current();
  for (const v of [{...s,schema:99},{...s,catalog:[]},{...s,trip:{stop:2}},{...legacy(),checked:123}])
    assert.throws(()=>reload(v),/原记录已保留/);
});


test('the stock v1 lab bundle maps to the same two IDs as the library, custom bundles stay intact',()=>{
  const key='摸到钥匙和校园卡', bundle='电脑和充电器';
  const old={...legacy(),places:[
    {name:'图书馆',items:[key,'电脑装进包里','充电器和线都带上']},
    {name:'实验室',items:[key,bundle,'实验记录本']},
    {name:'自选',items:[bundle]}],extra:[],checked:[],skipped:[]};
  const s=reload(old);
  const next=update(markAll(update(markAll(s),'depart')),'next',s.places[1].id);
  assert.deepEqual(Array.from(missing(next),x=>x.name),['实验记录本']);
  const active=reload({...old,scene:1,checked:[bundle],leaving:true});
  assert.deepEqual(Array.from(pending(active),x=>x.name),[key,'实验记录本']);
  const skipped=reload({...old,scene:1,skipped:[bundle],leaving:true});
  assert.deepEqual(names(skipped),[key,'实验记录本']);
  assert.deepEqual(names(reload({...old,scene:2})),[bundle]);
});

test('editing a temporary reference cannot rename a permanent template; changing its type is local',()=>{
  let s=update(current(),'add','实验记录本');
  const original=named(s,'实验记录本');
  const draft=copy(s);
  model.editRow(draft,'extra',original,'临时资料','thing');
  s=update(s,'edit',draft);
  assert.equal(model.item(s,original).name,'实验记录本');
  model.editRow(s,'extra',named(s,'临时资料'),'回头看椅背','leave');
  assert.ok(!names(s).includes('回头看椅背'));
  const t=update(markAll(s),'depart');
  assert.ok(names(t).includes('回头看椅背'));
  assert.ok(!names(update(markAll(t),'next',s.places[1].id)).includes('回头看椅背'));
});

test('getting back a previously returned requirement restores it once and needs a fresh check',()=>{
  let s=update(markAll(current()),'depart');
  const pc=items(s)[1];
  s=update(markAll(s),'return',pc.id);
  s=update(s,'next',s.places[1].id);
  assert.ok(missing(s).some(x=>x.id===pc.id));
  s=update(s,'acquire',pc.id);
  assert.equal(items(s).filter(x=>x.id===pc.id).length,1);
  assert.ok(pending(s).some(x=>x.id===pc.id));
  assert.equal(update(s,'acquire',pc.id),s);
  assert.ok(!missing(s).some(x=>x.id===pc.id));
});

// The restored production shell keeps original routes and the five-tab start page.
// Keep the same route checks and local merge guarantees, then test the isolation boundary.
test('ordinary launch uses home while explicit routes retain their meaning',()=>{
  const app=source('app.html');
  const route=vm.runInNewContext(app.slice(app.indexOf('const ROUTE_ALIAS'),app.indexOf('function onHash('))+';resolveRoute',{AI_ON:false});
  assert.equal(route(''),'home');
  for(const name of ['review','capture','tl','pred','hyps','memo','more','settings','week'])assert.equal(route('#'+name),name);
  assert.equal(route('#tl?date=2026-11-21'),'tl');
  assert.equal(route('#today'),'pred');
  assert.equal(route('#log'),'more');
  assert.equal(route('#home'),'home');
  assert.deepEqual(app.match(/<link rel="manifest".*?>/g),['<link rel="manifest" href="manifest.webmanifest">']);
  const m=JSON.parse(source('../manifest.webmanifest'));
  assert.equal(m.start_url,'./#home');assert.equal(m.scope,'./');
  for(const item of m.icons)assert.match(item.src,/^icons\/[\w-]+\.png$/);
  assert.deepEqual(m.shortcuts.map(s=>s.url),['./#capture','./#pred','./#review']);
  const granted=vm.runInNewContext(app.slice(app.indexOf('const ROUTE_ALIAS'),app.indexOf('function onHash('))+';resolveRoute',{AI_ON:true});
  for(const page of ['ai','chat']){
    assert.equal(route('#'+page),'review');
    assert.equal(granted('#'+page+'?id=test'),page);
  }
});

test('an old snapshot cannot merge into the live edition or revive a deleted row',()=>{
  const code=source('storage.js');
  assert.doesNotMatch(code+source('app.html'),/mergeSnap/);
  const data=vm.runInNewContext(code.slice(code.indexOf('function blankCols'),code.indexOf('const draftKeys'))+
    code.slice(code.indexOf('const plainMap='),code.indexOf('function readPrevious'))+';legacySnapshot',{
    COLS:['days','hyps','weeks','events','archives','meta'],DEL_KEY:'deleted',LS_DRAFT:'forms',draftKeys:[],cleanDetached(){},
    localStorage:{getItem:k=>k==='deleted'?JSON.stringify({'events/old':7}):null}});
  const input={days:{'2026-12-13':{caps:[{fact:'测试'}],_t:3}},events:{old:{_t:4}},meta:{timer:{cat:'c1',_t:4},'checklist:v1':current()}};
  const result=data(JSON.stringify(input));
  assert.equal(JSON.stringify(result.cols.days),JSON.stringify(input.days));
  assert.equal(JSON.stringify(result.cols.meta),JSON.stringify(input.meta));
  assert.equal(result.cols.events.old,undefined);
  assert.equal(result.del['events/old'],7);
});

test('the production journal isolates new account storage and checks legacy sources before migration',()=>{
  const code=source('storage.js'),boot=source('account-boot.js');
  assert.match(code,/zwgcb-v20-u-/);assert.match(code,/zwgcb-u-/);
  assert.match(code,/['"]editions['"]/);assert.match(boot,/accountSuffix/);
  assert.match(source('app.html'),/const checklistKey = 'checklist:v1'/);
  assert.match(source('app.html'),/const changes=\[\['meta',checklistKey,value\]\]/);
});
