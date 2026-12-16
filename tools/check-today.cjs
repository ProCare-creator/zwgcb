// npm run build:page && npm run build first. No real account, network or journal is used.
const {chromium} = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const {serveFixture,origin} = require('./journal-fixture.cjs');
const path = require('node:path'), fs = require('node:fs'), assert = require('node:assert/strict');
const out = process.env.QA_OUTPUT || require('node:os').tmpdir();
const root = path.resolve(__dirname,'../dist');
const pages = 'https://journal.test/zwgcb/';
const manifest = JSON.parse(fs.readFileSync(path.join(root,'manifest.webmanifest')));
const mobile = {viewport:{width:360,height:740}, isMobile:true, hasTouch:true, locale:'zh-CN',
  timezoneId:'Asia/Shanghai', reducedMotion:'reduce', serviceWorkers:'block'};
const errors = [];
const checked = p => p.locator('.pack-check[aria-checked="true"]').count();
const tap = (p,sel) => p.locator(sel).first().tap();
const ready = (p,route='home') => p.locator('#view[data-view="'+route+'"]').waitFor({state:'attached'});
const shot = (p,n) => p.screenshot({path:path.join(out,n+'.png'),animations:'disabled'});
const LS = 'zwgcb-data-v1';
const storage = p => p.evaluate(key=>JSON.parse(localStorage.getItem(key)),LS);
const fit = async p => assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'page wider than viewport');
async function context(b,base=pages,opts={},user) {
  const c=await b.newContext({...mobile,...opts});
  c.setDefaultTimeout(6000);
  c.on('page',p=>p.on('pageerror',e=>errors.push(e.message)));
  await serveFixture(c,{root,base,user});
  return c;
}

async function outing(b) {
  const c=await context(b);
  let p=await c.newPage();
  const sample={days:{'2026-10-03':{date:'2026-10-03',preds:[],caps:[],evening:null,skip:null,_t:5}},
    events:{sample:{date:'2026-10-03',nextIf:'测试',nextThen:'带伞',_t:42}},
    meta:{timer:{cat:'c1',startISO:'2026-10-03T06:30:00Z',_t:10}}};
  await p.goto(pages+'manifest.webmanifest');
  await p.evaluate(([k,s])=>localStorage.setItem(k,JSON.stringify(s)),[LS,sample]);
  await p.goto(pages);
  await ready(p);
  assert.equal(await p.locator('dialog[open]').count(),0);
  assert.equal((await storage(p)).meta['checklist:v1'],undefined);
  assert.equal(await checked(p),0);
  const row=await p.locator('.pack-check').first().boundingBox();
  assert.ok(row.y+row.height<=360 && row.height>=44);
  const button=await p.locator('.pack-confirm').boundingBox();
  assert.ok(button.y+button.height<640-56);
  console.log('360px first row / confirm bottom',row.y+row.height,button.y+button.height);
  await shot(p,'01-home');
  await tap(p,'#pack-item-0');
  await tap(p,'#pack-item-0');
  assert.equal(await checked(p),0);
  await tap(p,'#pack-item-0');
  await p.reload();await ready(p);
  assert.equal(await checked(p),1);
  await shot(p,'02-resume');
  await p.close();
  p=await c.newPage();await p.goto(pages);await ready(p);
  assert.equal(await checked(p),1);
  await tap(p,'.pack-confirm');
  assert.match(await p.locator('.pack-warn').innerText(),/电脑装进包里/);
  assert.equal(await p.locator('.is-missing').count(),2);
  await shot(p,'03-missing');
  await tap(p,'#pack-skip-2');
  await tap(p,'#pack-skip-2');
  assert.equal(await p.locator('.is-skipped').count(),0);
  await tap(p,'#pack-skip-2');
  await tap(p,'#pack-item-1');
  await tap(p,'.pack-add');
  await p.locator('[name=item]').fill('雨伞');
  await p.locator('[name=item]').press('Enter');
  await tap(p,'#pack-item-3');
  await tap(p,'.pack-confirm');
  await p.reload();await ready(p);
  assert.match(await p.locator('.pack-stage').innerText(),/离开时核对/);
  assert.equal(await checked(p),0);
  assert.equal(await p.locator('.pack-check').count(),4);
  assert.equal(await p.locator('.pack-tag').count(),1);
  assert.ok((await p.locator('.pack-list').innerText()).includes('雨伞'));
  assert.doesNotMatch(await p.locator('.pack-list').innerText(),/充电器/);
  await shot(p,'04-leave');
  await tap(p,'#pack-item-0');await p.reload();await ready(p);
  assert.equal(await checked(p),1);
  await tap(p,'#pack-item-1');await tap(p,'#pack-item-2');await tap(p,'#pack-item-3');
  await tap(p,'.pack-finish');await tap(p,'#pack-form [type=submit]');
  await p.reload();await ready(p);
  assert.equal(await checked(p),0);
  assert.match(await p.locator('.pack-list').innerText(),/充电器/);
  assert.doesNotMatch(await p.locator('.pack-list').innerText(),/雨伞/);
  const doc=await storage(p);
  assert.deepEqual(doc.days,sample.days); assert.deepEqual(doc.events,sample.events);
  assert.deepEqual(doc.meta.timer,sample.meta.timer);
  await p.locator('#pack-place').selectOption({label:'实验室'});await p.reload();await ready(p);
  assert.equal(await p.locator('#pack-place option:checked').textContent(),'实验室');
  await tap(p,'.pack-edit');
  await tap(p,'.pack-places');
  await p.locator('.pack-detail').filter({hasText:'实验室'}).tap();
  await p.locator('[name=place]').fill('实训室');
  await tap(p,'#pack-form [type=submit]');await tap(p,'.pack-back');
  await p.locator('.pack-detail').filter({hasText:'实验记录本'}).tap();
  await p.locator('[name=label]').fill('仪器说明书');
  await tap(p,'#pack-form [type=submit]');
  await tap(p,'#pack-form [type=submit]');
  await p.reload();await ready(p);
  assert.equal(await p.locator('.pack-place span').innerText(),'实训室');
  assert.equal(await p.locator('#pack-item-3').innerText(),'仪器说明书');
  await p.locator('#pack-place').selectOption({label:'教室'});
  assert.match(await p.locator('.pack-list').innerText(),/课本/);
  await p.locator('#pack-place').selectOption({label:'图书馆'});
  assert.match(await p.locator('.pack-list').innerText(),/校园卡/);
  await p.evaluate(()=>{Storage.prototype.setItem=()=>{throw Error('quota');};});
  await tap(p,'#pack-item-1');
  await p.waitForSelector('#toast:not([hidden])');
  await p.reload();await ready(p);assert.equal(await checked(p),0);
  const other=await c.newPage();await other.goto(pages);await ready(other);
  await tap(other,'#pack-item-0');
  await tap(p,'#pack-item-2');
  await p.waitForFunction(()=>document.querySelector('#toast').textContent.includes('另一个页面'));
  const updated=(await storage(p)).meta['checklist:v1'];
  assert.deepEqual(updated.checked,[updated.fixed[0].id]);
  await other.close();
  await p.evaluate(key=>localStorage.setItem(key,'{broken'),LS);
  await p.reload();await ready(p);
  await tap(p,'#pack-item-0');
  await p.waitForFunction(()=>document.querySelector('#toast').textContent.includes('暂停保存'));
  assert.equal(await p.evaluate(key=>localStorage.getItem(key),LS),'{broken');
  await c.close();console.log('PASS outing, old journal, recent scene, edits, failed-write rollback');
}

async function routes(b){
  const c=await context(b);
  const p=await c.newPage();
  for(const [hash,dest] of [['review'],['tl?date=2026-10-03','tl'],['capture'],['today','pred'],['pred'],['hyps'],['log','more'],['more'],['settings'],['memo'],['week']]){
    await p.goto(pages+'#'+hash);await ready(p,dest||hash);
    if(hash==='capture'){
      await p.locator('#f-fact').fill('合成的随手记草稿');
      const q=await c.newPage();await q.bringToFront();await p.bringToFront();await q.close();
      assert.equal(await p.locator('#f-fact').inputValue(),'合成的随手记草稿');
    }
    await tap(p,'.home-link:visible');await ready(p);
  }
  await p.goto(pages+'#capture');await ready(p,'capture');
  assert.equal(await p.locator('#f-fact').inputValue(),'合成的随手记草稿');
  await tap(p,'.brand');await ready(p);
  await p.goto(pages+'#tl?date=2026-10-03');await ready(p,'tl');
  await tap(p,'.home-link:visible');await ready(p);
  await tap(p,'.tabs [data-r=review]');await ready(p,'review');
  await tap(p,'.review-primary [data-type=min]');
  await tap(p,'.writing-bar .home-link');await ready(p);
  await p.goto(pages+'#memo');await ready(p,'memo');
  await tap(p,'[data-act=memoNew]');
  await tap(p,'.memo-head .home-link');await ready(p);
  await tap(p,'.pack-add');await p.locator('[name=item]').fill('折叠伞');
  const q=await c.newPage();await q.bringToFront();await p.bringToFront();await q.close();
  assert.equal(await p.locator('[name=item]').inputValue(),'折叠伞');await tap(p,'.pack-cancel');
  await tap(p,'#pack-item-0');
  for(const width of [320,360,390,1280]){
    await p.setViewportSize({width,height:width===320?640:800});
    await p.emulateMedia({colorScheme:width===320||width===360?'dark':'light'});
    await fit(p);
    await shot(p,'layout-'+width);
  }
  await p.setViewportSize({width:320,height:640});
  await tap(p,'.pack-add');
  await p.locator('[name=item]').fill('测试中文物品'.repeat(8)+'<b>文本</b>');
  await tap(p,'#pack-form [type=submit]'); await p.waitForSelector('#pack-item-3');
  await fit(p);assert.equal(await p.locator('.pack-list b').count(),0);
  await c.close();console.log('PASS routes, drafts, background, themes, 320/360/390/1280, long text');
}

async function secondStop(p) {
  await tap(p,'.pack-add');
  await p.fill('[name=item]','随行雨伞');await tap(p,'#pack-form [type=submit]');
  await p.waitForSelector('#pack-item-3');
  for (const n of [1,2,3]) {
    await tap(p,'#pack-item-'+n);
    await p.waitForSelector('#pack-item-'+n+'[aria-checked=true]');
  }
  await tap(p,'.pack-confirm');await p.waitForSelector('.pack-trip');
  await p.locator('.pack-handoff').first().tap();await tap(p,'.pack-give');
  await p.waitForSelector('.pack-given');
  for (const n of [0,1,2,3]) {
    await tap(p,'#pack-item-'+n);
    await p.waitForSelector('#pack-item-'+n+'[aria-checked=true]');
  }
  await tap(p,'.pack-confirm');await tap(p,'#pack-form [type=submit]');
  await p.waitForSelector('.pack-needs');await tap(p,'#pack-item-0');
  await p.waitForSelector('.pack-trip .is-checked');
}
async function accounts(b){
  let id='synthetic-a';
  const user=()=>({id,role:'admin',username:id,nickname:'演示'});
  const c=await context(b,origin,{},user);
  const p=await c.newPage();await p.goto(origin);await ready(p);
  await tap(p,'#pack-item-0');await p.waitForSelector('.is-checked');
  await p.reload();await ready(p);assert.equal(await checked(p),1);
  for(const page of ['chat','ai']){
    await p.goto(origin+'/#'+page);await ready(p,page);await tap(p,'.home-link:visible');await ready(p);
  }
  await secondStop(p);
  id='synthetic-b';await p.reload();await ready(p);assert.equal(await checked(p),0);
  assert.equal(await p.locator('.pack-trip').count(),0);
  assert.doesNotMatch(await p.locator('.pack').innerText(),/随行雨伞/);
  id='synthetic-a';await p.reload();await ready(p);assert.equal(await checked(p),1);
  await p.goto(origin+'/#settings');await ready(p,'settings');
  const pending=p.waitForEvent('download');await tap(p,'[data-act=export]');
  const bytes=fs.readFileSync(await (await pending).path());
  const exported=JSON.parse(bytes).meta['checklist:v1'];
  assert.equal(exported.checked.length,1);assert.equal(exported.trip.stop,2);
  assert.equal(exported.trip.bag[0].status,'given');
  await c.close();
  const fresh=await context(b,origin,{},user);
  const q=await fresh.newPage();await q.goto(origin+'/#settings');await ready(q,'settings');
  await q.locator('#importFile').setInputFiles({name:'roundtrip.json',mimeType:'application/json',buffer:bytes});
  await q.waitForFunction(()=>document.querySelector('#toast').textContent.startsWith('导入了'));
  await q.goto(origin);await ready(q);assert.equal(await checked(q),1);
  assert.match(await q.locator('.pack-stage').innerText(),/第 2 站/);
  assert.match(await q.locator('.pack-list').innerText(),/随行雨伞/);
  assert.doesNotMatch(await q.locator('.pack-list').innerText(),/校园卡/);
  await fresh.close();console.log('PASS account isolation (mock sessions), IndexedDB, export + import');
}

async function offline(b){
  const c=await context(b,pages,{serviceWorkers:'allow'});
  const p=await c.newPage();
  const start=new URL(manifest.start_url,pages).href;
  await p.goto(start);await ready(p);
  await p.waitForFunction(()=>navigator.serviceWorker.controller?.state==='activated');
  const keys=await p.evaluate(async()=>{const cache=await caches.open((await caches.keys())[0]);return (await cache.keys()).map(r=>new URL(r.url).pathname);});
  for (const file of ['index.html','today.js','today.css','manifest.webmanifest'])assert.ok(keys.includes('/zwgcb/'+file));
  await tap(p,'#pack-item-0');await p.close();
  await c.route('**/*',r=>r.abort('internetdisconnected'));
  await c.setOffline(true);
  const second=await c.newPage();
  const response=await second.goto(start);assert.ok(response.fromServiceWorker());
  await ready(second);assert.equal(await checked(second),1);
  await tap(second,'#pack-item-1');await second.reload();await ready(second);
  assert.equal(await checked(second),2);
  await shot(second,'05-offline');
  await tap(second,'#pack-item-1');
  await secondStop(second);await second.close();
  const third=await c.newPage();assert.ok((await third.goto(start)).fromServiceWorker());
  await ready(third);assert.equal(await checked(third),1);
  assert.match(await third.locator('.pack-stage').innerText(),/第 2 站/);
  assert.match(await third.locator('.pack-list').innerText(),/随行雨伞/);
  assert.doesNotMatch(await third.locator('.pack-list').innerText(),/校园卡/);
  await shot(third,'06-offline-transfer');
  await c.close();console.log('PASS manifest start URL, active service worker, cache, offline reopen + reload');
}

(async()=>{
  fs.mkdirSync(out,{recursive:true});
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH});
  try{
    for(const check of [outing,routes,accounts,offline]) await check(browser);
    assert.deepEqual(errors,[]);
  } finally {await browser.close()}
})().catch(error=>{console.error(error,errors);process.exitCode=1});
