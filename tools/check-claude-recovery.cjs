'use strict';
// Loopback only, with a synthetic upstream and a temporary Chrome profile.
const {server,viewport,random,watch,assert,path,fs}=require('./release-fixture.cjs');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const code=random(),sent=[],errors=[],out=process.env.QA_OUTPUT||require('os').tmpdir();
const profile=fs.mkdtempSync(path.resolve(out,'claude-recovery-'));
const model=async(url,o)=>{
 const q=JSON.parse(o.body);
 sent.push(q);
 const partial=sent.length===1,probe=q.messages.at(-1).content.some(v=>v.text==='只回复 OK');
 if(sent.length===3)return Response.json({error:{message:'insufficient_quota SECRET_ERROR'}},{status:429});
 const events=[{type:'message_start',message:{model:'claude-opus-5-5',usage:{input_tokens:9,cache_creation_input_tokens:0}}},
  {type:'content_block_delta',delta:{type:'thinking_delta',thinking:'SECRET_THOUGHT'}},
  {type:'content_block_delta',delta:{type:'text_delta',text:probe?'OK':partial?'SECRET_ANSWER':'续写完毕'}}];
 if(!partial)events.push({type:'message_delta',delta:{stop_reason:'end_turn'},usage:{output_tokens:7}},{type:'message_stop'});
 if(sent.length===5){
  // Hold the provider response open while the page is reloaded.
  return new Response(new ReadableStream({start(c){
   c.enqueue(new TextEncoder().encode(events.slice(0,3).map(e=>'data: '+JSON.stringify(e)+'\n\n').join('')));
   const timer=setTimeout(()=>c.close(),3000);
   o.signal.addEventListener('abort',()=>clearTimeout(timer),{once:true});
  }}),{headers:{'content-type':'text/event-stream'}});
 }
 return new Response(events.map(e=>'data: '+JSON.stringify(e)+'\n\n').join(''),{headers:{'content-type':'text/event-stream'}});
};
async function test(){
 const app=await server({code,model});
 let c,p;
 const launch=async()=>{
  c=await chromium.launchPersistentContext(profile,{...viewport(320,690),permissions:['clipboard-read','clipboard-write'],headless:true,executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
  p=c.pages()[0];watch(p,errors);
 };
 const click=cmd=>p.click('[data-claude="'+cmd+'"]');
 const check=async()=>assert(await p.locator('#claude-center').evaluate(d=>d.scrollWidth<=d.clientWidth+1));
 const shot=async name=>{if(process.env.QA_OUTPUT)await p.screenshot({path:path.join(out,name+'.png'),scale:'css'})};
 const send=async text=>{await p.fill('#chat-input',text);await p.click('[data-act=chatSend]');await p.waitForSelector('[data-act=chatSend]')};
 try{
  await launch();await p.goto(app.origin+'/#chat');
  await p.fill('#claude-code',code);await p.click('#claude-ok');
  await send('SECRET_QUESTION');const link=p.url();
  await p.waitForSelector('[data-op=continue]');await p.reload();await p.waitForSelector('[data-op=continue]');
  await p.click('#chat-feed [data-claude]');await check();
  const report=await p.innerText('#claude-center');assert.match(report,/中断/);assert.match(report,/incomplete/);
  assert.doesNotMatch(report,/SECRET/);const id=report.match(/REQ-[a-f0-9-]+/)[0];
  await click('copy');await p.waitForFunction(()=>document.querySelector('[data-claude=copy]').textContent.includes('已复制'));
  const copied=await p.evaluate(()=>navigator.clipboard.readText());assert.ok(copied.includes(id));assert.match(copied,/incomplete/);assert.doesNotMatch(copied,/SECRET/);
  await click('close');p.once('dialog',d=>d.accept());await p.click('[data-op=continue]');await p.waitForSelector('[data-act=chatSend]');
  assert.equal(await p.locator('.chat-message').count(),2);assert.match(await p.innerText('#chat-feed'),/SECRET_ANSWER续写完毕/);
  assert.equal(sent[1].messages.length,3);assert.equal(sent[1].messages[1].content[0].text,'SECRET_ANSWER');
  await send('SECRET_QUESTION_2');await p.waitForSelector('[data-op=retry]');
  await c.close();await launch();
  await p.goto(app.origin+'/#settings');await click('open');await check();
  assert.equal(await p.locator('#claude-list .claude-row').count(),3);
  await p.selectOption('#claude-filter','failed');assert.equal(await p.locator('#claude-list .claude-row').count(),1);
  await p.selectOption('#claude-filter','partial');await p.fill('#claude-search',id);assert.equal(await p.locator('#claude-list .claude-row').count(),1);
  await p.fill('#claude-search','');await p.selectOption('#claude-filter','all');await shot('history');
  await click('batch');await p.waitForFunction(()=>document.querySelector('[data-claude=batch]').textContent.includes('已复制'));
  const batch=await p.evaluate(()=>navigator.clipboard.readText());assert.doesNotMatch(batch,/SECRET/);assert.match(batch,/quota_exceeded/);assert.ok(batch.includes(id));
  await click('health');await p.waitForSelector('#claude-center .claude-facts');assert.match(await p.innerText('#claude-center'),/模型调用\s+未检测/);assert.equal(sent.length,3);
  await click('back');p.once('dialog',d=>d.dismiss());await click('probe');assert.equal(sent.length,3);
  p.once('dialog',d=>d.accept());await click('probe');await p.waitForSelector('#claude-center .claude-facts');await check();await shot('probe');
  assert.match(await p.innerText('#claude-center'),/结果\s+成功/);
  assert.equal(sent.length,4);assert.equal(sent[3].messages.length,1);assert.equal(sent[3].output_config.effort,'xhigh');assert.doesNotMatch(JSON.stringify(sent[3]),/SECRET/);
  await click('back');assert.equal(await p.locator('#claude-list .claude-row').count(),3);
  p.once('dialog',d=>d.accept());await click('clear');assert.equal(await p.locator('#claude-list .claude-row').count(),0);
  await click('close');await p.goto(link);await p.waitForSelector('[data-op=retry]');assert.match(await p.innerText('#chat-feed'),/SECRET_ANSWER续写完毕/);
  await p.fill('#chat-input','刷新测试');await p.click('[data-act=chatSend]');
  await p.waitForFunction(()=>[...document.querySelectorAll('.assistant')].at(-1)?.textContent.includes('续写完毕'));
  await p.reload();await p.waitForSelector('[data-op=continue]');
  assert.equal(await p.locator('.chat-message').count(),6);
  assert.match(await p.innerText('.chat-message:last-child'),/未确认完成/);
  await p.click('.chat-message:last-child [data-claude]');assert.match(await p.innerText('#claude-center'),/未确认完成/);
  assert.equal(sent.length,5);
  assert.deepEqual(errors,[]);assert.deepEqual(app.bad,[]);
  console.log('PASS recovery, direct detail, Chrome restart, filters, ID, redacted clipboard, health, opt-in probe, clear, 320px layout');
 }catch(e){console.error(errors,app.api);await shot('failed-recovery');throw e}
 finally{await c?.close();app.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1});
