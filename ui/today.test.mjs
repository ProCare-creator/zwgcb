import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source = name => readFileSync(new URL(name,import.meta.url),'utf8');
const factory = vm.runInNewContext(source('today.js')+';checklistModel');
const {current,items,pending,update} = factory(()=>undefined);

test('opening an old journal needs no write or day; all three scenes start unchecked',()=>{
  const s = current();
  assert.equal(s.places.length,3);
  assert.equal(s.places[0].name,'图书馆');
  assert.equal(items(s).length,3);
  assert.deepEqual(pending(s),items(s));
  assert.equal(update(s,'confirm'),s);
  assert.equal(update(s,'place',99),s);
  assert.throws(()=>factory(()=>({unexpected:true})).current(),/原记录已保留/);
});

test('tap again to undo, skip for one outing, and retain a partial check across reload',()=>{
  const s=current(), [key,pc]=items(s);
  let a=update(s,'check',key);
  assert.equal(s.checked.length,0);
  assert.deepEqual(update(a,'check',key),s);
  a=update(a,'skip',pc);
  const restored=factory(()=>JSON.parse(JSON.stringify(a))).current();
  assert.equal(pending(restored).length,1);
  assert.equal(update(restored,'confirm'),restored);
  assert.equal(pending(update(a,'skip',pc)).length,2);
  assert.equal(update(a,'check',pc).skipped.length,0);
});

test('a new leaving check starts blank, excludes skipped items and clears extras only at the end',()=>{
  let s=current();
  const skip=items(s)[1];
  s=update(s,'skip',skip);
  s=update(s,'add',' 雨伞 ');
  assert.throws(()=>update(s,'add','雨伞'),/已经在/);
  for (const x of pending(s)) s=update(s,'check',x);
  s=update(s,'confirm');
  assert.ok(s.leaving);
  assert.equal(s.checked.length,0);
  assert.ok(items(s).includes('雨伞'));
  assert.ok(!items(s).includes(skip));
  assert.equal(update(s,'place',1),s);
  assert.equal(update(s,'confirm'),s);
  for(const x of pending(s)) s=update(s,'check',x);
  assert.deepEqual(update(s,'confirm'),current());
});

test('only unchanged items keep their marks across a scene or template edit',()=>{
  let s=current();
  for(const x of items(s))s=update(s,'check',x);
  const key=items(s)[0];
  s=update(s,'place',2);
  assert.deepEqual([...s.checked],[key]);
  const edited=update(s,'edit',{name:'自习室',text:key+'\n讲义\n 讲义 '});
  assert.equal(edited.places[0].name,'图书馆');
  assert.deepEqual([...pending(edited)],['讲义']);
  assert.throws(()=>update(edited,'edit',{name:'图书馆',text:'讲义'}));
  assert.throws(()=>update(edited,'edit',{name:'自习室',text:'  '}));
});

test('ordinary launch and manifest use home while explicit routes and shortcuts retain their meaning',()=>{
  const app=source('app.html');
  const route=vm.runInNewContext(app.slice(app.indexOf('const ROUTE_ALIAS'),app.indexOf('function onHash()'))+';resolveRoute',{AI_ON:false});
  const manifest=JSON.parse(source('../manifest.webmanifest'));
  assert.equal(route(''),'home');
  assert.equal(route(manifest.start_url.slice(2)),'home');
  for(const name of ['review','capture','tl','pred','hyps','memo','more','settings','week'])assert.equal(route('#'+name),name);
  assert.equal(route('#tl?date=2026-11-21'),'tl');
  assert.equal(route('#today'),'pred');
  assert.equal(route('#log'),'more');
  assert.deepEqual(manifest.shortcuts.map(x=>x.url),['./#capture','./#pred','./#review']);
});

test('a legacy sync snapshot and the new meta document merge without modifying the day',()=>{
  const app=source('app.html');
  const vmData={COLS:['days','hyps','weeks','events','archives','meta']};
  const merge=vm.runInNewContext(app.slice(app.indexOf('function mergeSnap'),app.indexOf('async function applySnap'))+';mergeSnap',vmData);
  const days={'2026-12-13':{caps:[{fact:'测试'}],_t:3}},timer={cat:'c1',_t:4};
  const legacy={cols:{days,meta:{timer}}},data={...current(),_t:5};
  const local={cols:{meta:{'checklist:v1':data}}};
  for (const pair of [[local,legacy],[legacy,local]]) {
    const result=merge(...pair);
    assert.equal(result.cols.days['2026-12-13'],days['2026-12-13']);
    assert.equal(result.cols.meta.timer,timer);
    assert.equal(result.cols.meta['checklist:v1'],data);
  }
});

test('the existing encrypted sync envelope can round-trip a checklist without plaintext labels',async()=>{
  const app=source('app.html');
  const api=vm.runInNewContext(app.slice(app.indexOf('const b64enc'),app.indexOf('const ghHeaders'))+
    ';({encryptJSON,decryptJSON})',{crypto,TextEncoder,TextDecoder,btoa,atob});
  const snapshot={cols:{meta:{'checklist:v1':current()}},del:{}};
  const envelope=await api.encryptJSON(snapshot,'synthetic-test');
  assert.equal(envelope.cipher,'AES-256-GCM');
  assert.doesNotMatch(JSON.stringify(envelope),/校园卡|图书馆|checklist/);
  assert.equal(JSON.stringify(await api.decryptJSON(envelope,'synthetic-test')),JSON.stringify(snapshot));
  await assert.rejects(api.decryptJSON(envelope,'wrong'));
});
