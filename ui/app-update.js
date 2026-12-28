// Updating is a browser operation, independent of account login and journal data.
const appUpdate=(()=>{
 let state='idle',message='',next=null;
 const same=(a,b)=>!!a&&!!b&&a.version===b.version&&a.build===b.build;
 const valid=r=>r&&/^v\d+\.\d+\.\d+$/.test(r.version)&&/^[a-f0-9]{16}$/.test(r.build);
 function content(){
  const checking=state==='checking',prepared=state==='ready';
  return '<div class="update-row"><div><h2 class="stage">应用更新</h2><p class="fine">当前版本 <span class="mono">'+esc(APP_VERSION)+'</span></p></div>'+
   '<button type="button" class="btn ghost sm" id="check-update"'+(checking?' disabled aria-busy="true"':'')+'>'+
    (checking?'检查中…':prepared?'重新检查':'检查更新')+'</button></div>'+
   '<p id="update-status" class="fine" role="status" aria-live="polite"'+(message?'':' hidden')+'>'+esc(message)+'</p>'+
   (prepared?'<div class="update-actions"><span>退出后自动更新</span><button type="button" id="apply-update" class="btn sm">立即更新</button></div>':'');
 }
 function card(){return accountHost?'<section id="app-update" class="card" data-status="'+state+'">'+content()+'</section>':''}
 function show(status,note){
  state=status;message=note;
  const box=document.getElementById('app-update');
  if(box){
   box.dataset.status=state;box.innerHTML=content();
   document.getElementById('upgrade-note')?.remove();
  }
 }
 function info(worker){
  if(!worker)return Promise.resolve(null);
  return new Promise(resolve=>{
   const pipe=new MessageChannel();
   const timer=setTimeout(()=>end(null),2200);
   function end(data){clearTimeout(timer);pipe.port1.close();resolve(valid(data)?data:null)}
   pipe.port1.onmessage=e=>end(e.data);
   try{worker.postMessage({type:'journal-version'},[pipe.port2])}catch{end(null)}
  });
 }
 function prepared(target){
  next=target;
  show('ready',target.version+' 已下载。关闭所有复盘窗口后，下次打开就是新版。');
 }
 async function waiting(){
  if(!accountHost||state==='checking'||!navigator.serviceWorker)return;
  try{
   const reg=await navigator.serviceWorker.getRegistration('./'),worker=reg?.waiting;
   if(!worker||worker.state!=='installed')return;
   const target=await info(worker);
   if(target&&state!=='checking'&&reg.waiting===worker)prepared(target);
  }catch{}
 }
 async function check(){
  if(state==='checking')return;
  const previous=next;
  let installing,done=0,last=performance.now();
  const progress=e=>{
   const update=e.data;
   if(!installing||update?.type!=='journal-install'||!same(update,installing)||
      !Number.isInteger(update.done)||!Number.isInteger(update.total)||
      update.done<=done||update.done>update.total)return;
   done=update.done;last=performance.now();
   message='正在更新 '+installing.version+'，已校验 '+done+' / '+update.total+' 个文件。';
   const output=document.getElementById('update-status');
   if(output)output.textContent=message;
  };
  const activity=detail=>window.dispatchEvent(new CustomEvent('stream20:checking-update',{detail}));
  show('checking','正在核对正式版本…');
  try{
   if(!navigator.onLine)throw Error('offline');
   activity(true);
   const {status,data:target}=await readJournalJSON('/api/release',{},identityLife.signal,[8500,16000]);
   if(status!==200||!valid(target))throw Error('unavailable');
   if(!navigator.serviceWorker){
    if(target.version===APP_VERSION)show('latest','已经是最新版本。');
    else show('unsupported','发现 '+target.version+'。当前浏览器无法预先安装，请联网关闭并重新打开复盘。');
    return;
   }
   const sw=navigator.serviceWorker;
   installing=target;
   sw.addEventListener('message',progress);
   const reg=await sw.getRegistration('./')||await sw.register('./sw.js',{scope:'./',updateViaCache:'none'});
   if(same(await info(reg.waiting),target)){prepared(target);return}
   if(!reg.installing&&same(await info(reg.active),target)&&target.version===APP_VERSION){
    next=null;show('latest','已经是最新版本。');return;
   }
   show('checking','正在下载并校验 '+target.version+'，可以继续使用当前页面。');
   if(!reg.installing)await reg.update();
   last=performance.now();
   const deadline=last+300000;
   while(performance.now()<deadline&&performance.now()-last<90000&&!identityLife.signal.aborted){
    if(!navigator.onLine)throw Error('offline');
    const pending=reg.waiting;
    if(pending?.state==='installed'&&same(await info(pending),target)){
     prepared(target);return;
    }
    if(!reg.installing&&!pending&&reg.active?.state==='activated'){
     const active=await info(reg.active);
     if(same(active,target)){
      if(APP_VERSION!==active.version){prepared(target);return}
      next=null;show('latest','已经是最新版本。');return;
     }
     throw Error('incomplete');
    }
    await new Promise(resolve=>setTimeout(resolve,350));
   }
   throw Error('incomplete');
  }catch(e){
   if(previous){
    show('ready','本次检查未完成。已下载的 '+previous.version+' 仍会在关闭全部窗口后生效。');
    return;
   }
   show('failed',!navigator.onLine||e.message==='offline'?'当前离线，请联网后重新检查。':'更新检查未完成。当前版本仍可用，请稍后重试。');
  }finally{
   navigator.serviceWorker?.removeEventListener('message',progress);
   activity(false);
  }
 }
 async function apply(){
  if(state!=='ready'||route!=='settings'||!next)return;
  const busy=()=>!ready||accountStoreLocked||acct.busy||acct.view||acct.pending||deviceSync.updating||accountSync.updating||
   hasActiveConversation()||disk.writeError||disk.errors.size||disk.pending.size||
   memoState.dirty||pendingCaps.size||ui.reviewSaving||ui.hypSaving||tlState.busy||
   [...document.querySelectorAll('#view input,#view textarea')].some(el=>
    !el.disabled&&el.type!=='hidden'&&el.value&&(el.type==='password'||el.value!==el.defaultValue&&['text','url','textarea'].includes(el.type)));
  try{
   if(!navigator.onLine){show('ready','立即更新需要联网。也可以关闭所有复盘窗口，使用已下载的新版。');return}
   if(busy())throw Error();
   await checkBusyPages();
   if(route!=='settings'||state!=='ready')return;
   if(busy())throw Error();
   // Keep the old page alive until the server responds. The update page
   // refuses early activation while another journal window is open.
   location.replace('/api/update#settings');
  }catch{show('ready','还有输入、保存或对话未完成。请先处理好，再立即更新。')}
 }
 document.addEventListener('click',event=>{
  if(event.target.closest?.('#check-update'))void check();
  if(event.target.closest?.('#apply-update'))void apply();
 });
 window.addEventListener('stream20:update-ready',waiting);
 document.addEventListener('stream20:render',e=>{
  if(e.detail?.route==='settings'){
   document.getElementById('upgrade-note')?.remove();
   if(state!=='ready')void waiting();
  }
 });
 return {card};
})();
