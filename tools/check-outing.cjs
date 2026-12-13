// Build first. Pass a standalone test HTML file path to run the same trip offline.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const {serveFixture}=require('./journal-fixture.cjs');
const path=require('node:path'), fs=require('node:fs'), assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const out=process.env.QA_OUTPUT||require('node:os').tmpdir();
const file=process.argv[2], url=file?pathToFileURL(path.resolve(file)).href:'https://journal.test/zwgcb/';
const key='zwgcb-data-v1';
const tap=(p,sel)=>p.locator(sel).tap();
const submit=p=>tap(p,'#pack-form [type=submit]');
const row=(p,name)=>p.locator('.pack-row').filter({hasText:name});
const mark=(p,name)=>row(p,name).locator('.pack-check').tap();
const ready=p=>p.waitForSelector('.pack');
const read=p=>p.evaluate(k=>JSON.parse(localStorage.getItem(k))?.meta?.['checklist:v1'],key);
const screen=async(p,name)=>{
  await p.evaluate(()=>window.scrollTo(0,0));
  await p.waitForSelector('#toast',{state:'hidden'});
  await p.screenshot({path:path.join(out,(file?'file-':'')+name+'.png'),animations:'disabled'});
};
async function markAll(p) {
  const unmarked=p.locator('.pack-row:not(.is-skipped) .pack-check[aria-checked=false]');
  const count=await unmarked.count();
  for(let i=0;i<count;i++) await unmarked.first().tap();
  assert.equal(await unmarked.count(),0);
}
async function add(p,name){
  await tap(p,'.pack-add');await p.fill('[name=item]',name);await submit(p);
  await row(p,name).waitFor();
}
async function fit(p){
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth &&
    [...document.querySelectorAll('dialog[open],.pack-sheet')].every(x=>x.scrollWidth<=x.clientWidth+1)));
}
async function open(c,time) {
  const p=await c.newPage();
  await p.clock.setFixedTime(new Date(time));
  await p.goto(url);await ready(p);
  return p;
}
async function exercise(c) {
  const night='2026-12-13T23:58:00+08:00', dawn='2026-12-14T00:03:00+08:00';
  let p=await open(c,night);
  await tap(p,'.pack-edit');await tap(p,'.pack-new');await p.fill('[name=label]','水杯');
  await submit(p);await submit(p);
  await add(p,'雨伞');await add(p,'要交的材料');
  await row(p,'水杯').locator('.pack-skip').tap();
  await mark(p,'电脑');await mark(p,'充电器');
  await p.reload();await ready(p);
  assert.equal(await p.locator('.is-checked').count(),2);
  assert.equal(await p.locator('.is-skipped').count(),1);
  await markAll(p);await screen(p,'trip-1-pack');
  await tap(p,'.pack-confirm');await p.waitForSelector('.pack-trip');
  assert.equal(await p.locator('.is-checked').count(),0);
  assert.equal(await row(p,'水杯').count(),0);
  await tap(p,'.pack-finish');
  assert.equal(await p.locator('.is-missing').count(),6);
  await mark(p,'要交的材料');
  const give=async()=>{
    await row(p,'要交的材料').locator('.pack-handoff').tap();
    await tap(p,'.pack-give');
  };
  await give();await p.reload();await ready(p);
  assert.equal(await row(p,'要交的材料').count(),0);
  await tap(p,'.pack-given summary');await tap(p,'.pack-restore');
  assert.equal(await row(p,'要交的材料').locator('.pack-check').getAttribute('aria-checked'),'true');
  await give();
  await mark(p,'雨伞');
  const first=await read(p);
  await p.close();
  p=await open(c,dawn);
  assert.equal(await p.locator('.pack-date time').getAttribute('datetime'),'2026-12-14');
  assert.deepEqual(await read(p),first);
  assert.equal(await row(p,'雨伞').locator('.pack-check').getAttribute('aria-checked'),'true');
  await screen(p,'trip-2-library');
  console.log('PASS 23:58 departure, skipped cup, give/undo/give, close and resume at 00:03');
  await tap(p,'.pack-edit');
  await p.selectOption('[name=target]',{label:'实验室'});
  await p.selectOption('[name=target]',{label:'图书馆'});
  await p.locator('.pack-detail').filter({hasText:'电脑'}).tap();
  await p.fill('[name=label]','电脑放进背包');
  await submit(p);await submit(p);await p.reload();await ready(p);
  assert.deepEqual((await read(p)).trip,first.trip);
  assert.equal(await row(p,'电脑装进包里').count(),1);
  await add(p,'借来的书');await row(p,'借来的书').locator('.pack-handoff').tap();await tap(p,'.pack-return');
  await markAll(p);
  await tap(p,'.pack-confirm');
  assert.match(await p.locator('#pack-preview').innerText(),/实验记录本/);
  await p.selectOption('[name=to]',{label:'教室'});
  assert.match(await p.locator('#pack-preview').innerText(),/笔袋/);
  await tap(p,'.pack-cancel');assert.equal((await read(p)).trip.stop,1);
  await tap(p,'.pack-confirm');await p.selectOption('[name=to]',{label:'实验室'});
  await screen(p,'trip-3-move');
  await submit(p);await p.reload();await ready(p);
  assert.equal((await read(p)).trip.stop,2);
  const list=await p.locator('.pack-list').innerText();
  for(const item of ['电脑装进包里','充电器','雨伞','工位']) assert.ok(list.includes(item));
  assert.doesNotMatch(list,/水杯|材料|借来的书|实验记录本|看一眼插座和桌面/);
  assert.equal(await p.locator('.is-checked').count(),0);
  assert.match(await p.locator('.pack-needs').innerText(),/实验记录本/);
  assert.doesNotMatch(await p.locator('.pack-needs').innerText(),/电脑|充电器/);
  await screen(p,'trip-4-lab');
  await tap(p,'.pack-acquire');
  assert.equal(await p.locator('.pack-needs').count(),0);
  assert.equal(await row(p,'实验记录本').locator('.pack-check').getAttribute('aria-checked'),'false');
  await row(p,'实验记录本').locator('.pack-handoff').tap();await tap(p,'.pack-undoAdd');
  assert.equal(await p.locator('.pack-needs').count(),1);
  for(const width of [320,360,390,1280]){
    await p.setViewportSize({width,height:width===320?640:800});
    await p.emulateMedia({colorScheme:width===320||width===390?'dark':'light'});
    await fit(p);await screen(p,'lab-'+width);await tap(p,'.pack-edit');await fit(p);
    await tap(p,'.pack-cancel');
  }
  console.log('PASS template edit, add + return, station preview/cancel, lab needs, acquire/undo, 4 widths');
  await p.setViewportSize({width:360,height:740});
  await markAll(p);await tap(p,'.pack-finish');await tap(p,'.pack-cancel');
  assert.equal((await read(p)).trip.stop,2);
  await tap(p,'.pack-finish');await submit(p);await p.reload();await ready(p);
  assert.doesNotMatch(JSON.stringify(await read(p)),/雨伞|要交的材料|借来的书/);
  assert.equal((await read(p)).trip,null);
  assert.equal(await p.locator('.is-checked').count(),0);
  await p.selectOption('#pack-place',{label:'图书馆'});
  assert.equal(await row(p,'水杯').count(),1);
  assert.equal(await row(p,'电脑放进背包').count(),1);
  assert.equal(await p.locator('.is-skipped').count(),0);
  await screen(p,'trip-5-reset');
  console.log('PASS finish cancel, return to dorm, reset extras and ticks, edited template retained');
  return p;
}
async function editor(p) {
  const initial=await read(p);
  const detail=name=>p.locator('.pack-detail').filter({hasText:name}).tap();
  const tab=name=>p.locator('.pack-scope').filter({hasText:name}).tap();
  const addRow=async(name,kind)=>{
    await tap(p,'.pack-new');await p.fill('[name=label]',name);
    await p.selectOption('[name=kind]',kind);await submit(p);
  };
  const remove=async()=>{await tap(p,'.pack-remove');await tap(p,'.pack-remove');};
  await tap(p,'.pack-edit');await tab('固定项');
  await addRow('固定测试','thing');await tap(p,'.pack-cancel');
  assert.deepEqual(await read(p),initial);
  await tap(p,'.pack-edit');await tab('固定项');
  await addRow('门禁卡','thing');await p.locator('.pack-up').last().tap();
  await tab('临时项');await addRow('临时文件','thing');await detail('临时文件');
  await p.fill('[name=label]','纸质文件');await submit(p);
  await tab('场景项');await addRow('门禁卡','thing');await addRow('关窗','before');
  await detail('关窗');await tap(p,'.pack-pause');
  await tap(p,'.pack-places');await tap(p,'.pack-new');await p.fill('[name=place]','宿舍');await submit(p);
  await tap(p,'.pack-back');await submit(p);
  await p.reload();await ready(p);
  assert.equal(await row(p,'门禁卡').count(),1);
  assert.equal(await p.locator('#pack-item-0').innerText(),'门禁卡');
  assert.equal(await row(p,'关窗').count(),0);
  assert.equal(await row(p,'纸质文件').count(),1);
  assert.equal(await p.locator('#pack-place option:checked').textContent(),'图书馆');
  await tap(p,'.pack-edit');await detail('关窗');await tap(p,'.pack-pause');
  await tab('临时项');await detail('纸质文件');await remove();
  await tab('场景项');await tap(p,'.pack-places');await detail('宿舍');await remove();
  await tap(p,'.pack-back');await submit(p);await p.reload();await ready(p);
  assert.equal(await row(p,'纸质文件').count(),0);
  assert.equal(await row(p,'关窗').locator('.pack-tag').count(),1);
  assert.equal(await p.locator('#pack-place option').count(),3);
  console.log('PASS draft cancel, all scopes, sort, dedup, rename, disable/restore, remove and scene management');
}
async function migrate(p) {
  const old={_t:3,scene:0,places:[{name:'旧教室',items:['钥匙','电脑','水杯']}],extra:['雨伞'],checked:['雨伞'],skipped:['水杯'],leaving:true};
  await p.evaluate(([k,x])=>localStorage.setItem(k,JSON.stringify({meta:{'checklist:v1':x}})),[key,old]);
  await p.reload();await ready(p);
  assert.deepEqual(await read(p),old);
  assert.equal(await p.locator('.pack-check').count(),3);
  assert.equal(await p.locator('.is-checked').count(),1);
  await mark(p,'电脑');await p.reload();await ready(p);
  assert.equal((await read(p)).schema,2);
  assert.equal(await p.locator('.is-checked').count(),2);
  await mark(p,'钥匙');await tap(p,'.pack-confirm');await submit(p);
  assert.equal((await read(p)).trip,null);
  console.log('PASS v1 leaving snapshot, lazy upgrade, single remaining scene, finish');
}
(async()=>{
  fs.mkdirSync(out,{recursive:true});
  const b=await chromium.launch({executablePath:process.env.CHROME_PATH});
  const errors=[];
  try {
    const c=await b.newContext({viewport:{width:360,height:740},isMobile:true,hasTouch:true,locale:'zh-CN',
      timezoneId:'Asia/Shanghai',reducedMotion:'reduce',serviceWorkers:'block',offline:!!file});
    c.setDefaultTimeout(6000);c.on('page',p=>p.on('pageerror',e=>errors.push(e.message)));
    if (!file) await serveFixture(c,{base:url,root:path.resolve(__dirname,'../dist')});
    const p=await exercise(c);await editor(p);await migrate(p);
    assert.deepEqual(errors,[]);
    console.log('PASS',file?'standalone offline file':'built app');
  } catch (e) {console.error(errors);throw e;}
  finally {await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
