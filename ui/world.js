function worldCompact(){
 const connection=navigator.connection;
 return !!connection?.saveData||/^(slow-2g|2g|3g)$/.test(connection?.effectiveType)||
    connection?.downlink>0&&connection.downlink<2;
}
function startWorld(){
 try{if(window.stream)mountWorld()}
 catch{console.warn('遇见世界暂不可用，现有记录不受影响。')}
 finally{finishWorldBoot()}
}
// Mounted inside the journal's account scope, after storage has opened.
// The original river remains the gesture target, with its own return button.
function mountWorld(){
 if(!accountHost||!ready||identityLife.signal.aborted)return;
 const river=window.stream,engine=$('#river-engine'),shell=$('#river-shell'),hud=$('#river-hud');
 if(!hud||$('#world-home'))return;
 const KEY='world:v1',M=worldModel,signal=identityLife.signal;
 const state=()=>S.meta[KEY]||M.empty();
 const wide=()=>innerWidth/innerHeight>1.14;
 const inRiver=()=>river.mode==='nature';
 const now=()=>{const d=new Date();return {day:dayKey(d),time:appZone.parts(d).clock,at:d.toISOString()}};
 const delayMotion=matchMedia('(prefers-reduced-motion:reduce)');
 const on=(el,event,fn)=>el.addEventListener(event,fn,{signal});
 const icons={
  globe:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M3 12h18M12 3c-5 4-5 14 0 18 5-4 5-14 0-18Z',
  back:'m14 5-7 7 7 7',arrow:'M4 12h16m-6-6 6 6-6 6',
  time:'M3 11a9 9 0 1 1 2.3 7M3 5v6h6m3-4v5l3 2',
  heart:'M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78Z',
  pen:'m15 5 4 4m-16 12 5-1L21 7a2 2 0 0 0 0-3l-1-1a2 2 0 0 0-3 0L4 16zM13 21h8',
  image:'M3 5q0-2 2-2h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2zM3 17l5-5 4 4 5-6 4 5M8 7.5a1 1 0 1 0 2 0 1 1 0 1 0-2 0',
  pin:'M19 10c0 5-7 11-7 11s-7-6-7-11a7 7 0 1 1 14 0M9.5 10a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0',
  sound:'M3 9h4l5-4v14l-5-4H3zm13 0q3 3 0 6m3-9q6 6 0 12',
  mute:'M3 9h4l5-4v14l-5-4H3zm13 1 5 5m0-5-5 5',
  settings:'M3 8h8m5 0h5M3 16h4m5 0h9M11 8a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0M7 16a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0',
  pause:'M8 5v14m8-14v14',play:'M6 4v16l13-8Z',replay:'M3 11a9 9 0 1 1 3 8M3 5v6h6',
  fit:'M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5',fill:'M3 9h6V3m6 0v6h6m0 6h-6v6m-6 0v-6H3',
  close:'m6 6 12 12M6 18 18 6',check:'m4 13 5 5L20 6'
 };
 const ico=(id,fill=false)=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+(fill?'currentColor':'none')+'"><path d="'+icons[id]+'"/></svg>';
 const btn=(id,icon,label,cls='')=>'<button type="button" id="world-'+id+'" class="ww-button '+cls+'" aria-label="'+label+'" title="'+label+'">'+
  (icon?ico(icon):'')+'<span>'+label+'</span></button>';
 const trail=()=>btn('trail','time','足迹');
 const W=id=>document.getElementById('world-'+id);
 const stage=document.createElement('span');stage.id='world-stage';stage.setAttribute('aria-hidden','true');$('#river-land').append(stage);
 const sheet=document.createElement('dialog');sheet.id='world-sheet';sheet.setAttribute('aria-labelledby','world-title');engine.append(sheet);
 hud.insertAdjacentHTML('beforeend',
  '<div id="world-home" hidden><div class="ww-home-row">'+btn('meet','globe','遇见世界','ww-main')+
   btn('footprints','time','足迹')+'</div><span id="world-count"></span></div>'+
  '<div id="world-view" hidden>'+
   '<div class="ww-tools">'+btn('back','back','回到溪流')+'<div>'+
     btn('sound','mute','开启声音','ww-icon')+trail()+btn('options','settings','风景设置','ww-icon')+'</div></div>'+
   '<div id="world-card"><div class="ww-place">'+ico('pin')+'<span id="world-region"></span><time id="world-time"></time></div>'+
    '<h2 id="world-name" aria-live="polite"></h2><p id="world-line"></p>'+
    '<div class="ww-choices"><div>'+btn('like','heart','收藏','ww-small')+btn('memo','pen','记一句','ww-small')+btn('pin','image','设为背景')+'</div>'+
    '<div><span id="world-next"></span>'+btn('again','','再遇见','ww-main')+'</div></div></div>'+
    '<div id="world-playbar">'+btn('toggle','pause','暂停','ww-icon')+'<input id="world-seek" aria-label="播放位置" type="range" step=".05" min="0" max="1" value="0">'+
    '<span id="world-timer"></span>'+btn('fit','fit','查看完整画幅','ww-icon')+'</div></div>'+
   '<div id="world-loading" hidden><span role="status">正在打开风景…</span>'+btn('cancel','close','取消','ww-icon')+'</div>'+
   '<div id="world-notice" role="status" hidden></div>');
 W('meet').insertAdjacentHTML('beforeend',ico('arrow'));
 W('again').insertAdjacentHTML('beforeend',ico('arrow'));
 const invite=worldInvite();
 $('#todaySky').append(invite.button);
 const welcome=worldWelcome(engine,hud,W('loading'),signal);
 let catalog=null,pending=null,current=null,loadJob=null,post=null,pinnedUrl='',mutating=false,deck=null;
 let noteTimer,hideTimer,revealTimer,rotateTimer,filter='today',free=false,fit=false,words=true,enabled=false;
 let pausedByDialog=false,pausedByPage=false,panel='',stopped=false;
 const active=()=>!signal.aborted&&!stopped&&!accountStoreLocked;
 const known=id=>state().visits.find(v=>v.id===id);
 const capId=v=>'world-'+v.id;
 const note=v=>(S.days[v.day]?.caps||[]).find(c=>c.id===capId(v)&&captureVisible(v.day,c));
 const label=(id,text)=>{const el=W(id);el.querySelector('span').textContent=text;el.setAttribute('aria-label',text);el.title=text};
 const press=(id,flag)=>W(id).setAttribute('aria-pressed',String(!!flag));
 function symbol(id,shape,solid=false){
  const el=W(id),code=shape+Number(solid);
  if(el.dataset.icon!==code){el.dataset.icon=code;el.querySelector('svg').outerHTML=ico(shape,solid)}
 }
 function notice(text){
  clearTimeout(hideTimer);
  W('notice').textContent=text;W('notice').hidden=false;
  hideTimer=setTimeout(()=>W('notice').hidden=true,3700);
 }
 function closeSheet(){if(sheet.open)sheet.close()}
 async function getCatalog(jobSignal){
  checkAccount();
  if(catalog)return catalog;
  if(pending&&!pending.signal.aborted)return pending.result;
  const task=pending={signal:jobSignal?AbortSignal.any([signal,jobSignal]):signal};
  task.result=(async()=>{
   const {status,data}=await readJournalJSON('/api/world/catalog',
    {'x-journal-owner':accountUser?.id||'guest','x-world-delivery':'1'},task.signal,[10000,18000]);
   if(status===401||status===403)throw Error('login');
   if(status!==200)throw Error('network');
   task.signal.throwIfAborted();
   const list=M.catalog(data);checkAccount();
   if(!active())throw Error('gone');
   catalog=list;return list;
  })().finally(()=>{if(pending===task)pending=null});
  return task.result;
 }

 function refreshWorld(){
  if(!active())return;
  const s=state(),moment=now(),b=M.balance(s,moment);
  invite.update(M.refreshTimes[b.seen.length+b.left-1],b.left);
  const left=free?'自由体验 · 不占今天的次数':(b.left?'还可遇见 '+b.left+' 次 · ':'')+b.next+' 刷新';
  const replay=b.seen.length?'回看今天':'查看足迹';
  label('meet',free||b.left?'遇见世界':replay);W('count').textContent=left;
  W('footprints').hidden=!free&&!b.left&&!b.seen.length;
  if(sheet.open&&panel==='history')sheet.querySelector('.ww-guide').textContent=historyGuide(b);
  W('home').hidden=!!current;W('view').hidden=!current;
  shell.classList.toggle('world-viewing',!!current);
  document.body.classList.toggle('world-viewing',!!current&&inRiver());
  if(!current)return;
  const {v,scene}=current,pinned=s.background===v.id,liked=s.stars.includes(v.scene);
  W('region').textContent=v.region;W('time').dateTime=v.at;
  W('time').textContent=(v.kind==='free'?'自由体验':v.day===moment.day?'今天 '+v.time:v.day.slice(5).replace('-','.')+' '+v.time)+(pinned?' · 当前背景':'');
  W('name').textContent=v.name;W('line').textContent=v.line;W('line').hidden=!words;
  W('next').textContent=left;
  label('again',free||b.left?'再遇见':replay);
  symbol('like','heart',liked);press('like',liked);label('like',liked?'已收藏':'收藏');
  label('memo',drafts['world:'+v.id]?'续写':note(v)?'看手记':'记一句');
  label('pin',pinned?'恢复溪流':'设为背景');press('pin',pinned);
  press('fit',fit);label('fit',fit?'铺满画面':'查看完整画幅');symbol('fit',fit?'fill':'fit');
  stage.classList.toggle('ww-fit',fit);
  W('seek').max=scene.seconds;progress();
 }
 function statusSound(){
  press('sound',enabled);symbol('sound',enabled?'sound':'mute');label('sound',enabled?'关闭声音':'开启声音');
 }
 const duration=t=>[Math.floor(t/60),Math.floor(t%60)].map(x=>String(x).padStart(2,'0')).join(':');
 function progress(){
  if(!current)return;
  const {video,scene}=current,time=video.currentTime||0;
  W('seek').value=time;
  W('timer').textContent=duration(time)+' / '+duration(scene.seconds);
  const replay=video.ended;
  symbol('toggle',replay?'replay':video.paused?'play':'pause',video.paused&&!replay);
  label('toggle',replay?'重播':video.paused?'播放':'暂停');
 }
 const mix=document.createElement('audio');
 mix.id='world-soundtrack';mix.preload='none';mix.hidden=true;
 mix.disableRemotePlayback=true;engine.append(mix);
 function stopMix(){
  mix.pause();mix.removeAttribute('src');mix.load();enabled=false;statusSound();
 }
 function syncMix(force=false){
  if(!current||!enabled||!mix.readyState)return;
  const t=current.video.currentTime;
  if(force||Math.abs(mix.currentTime-t)>.45)try{mix.currentTime=Math.min(t,mix.duration||t)}catch{}
 }
 function playMix(){
  if(!current||!enabled||document.hidden||sheet.open||!inRiver())return;
  const {video,scene}=current;
  if(mix.getAttribute('src')!==scene.media.audio)mix.src=scene.media.audio;
  if(video.paused||video.ended)return;
  syncMix();
  if(mix.paused)mix.play().catch(err=>{
   if(err.name==='AbortError'||current?.video!==video||!enabled)return;
   stopMix();notice('声音未能开启，轻点扬声器重试');
  });
 }
 on(mix,'loadedmetadata',()=>syncMix(true));
 on(mix,'error',()=>{if(enabled&&mix.hasAttribute('src')){stopMix();notice('配声暂不可用，仍可静音观看')}});
 function play(){
  const v=current?.video;
  if(!v||sheet.open||document.hidden||!inRiver())return;
  if(v.ended)v.currentTime=0;
  v.play().catch(()=>{if(current?.video===v)notice('轻点播放继续观看')});
  playMix();
 }
 function release(video){
  if(!video)return;
  video.pause();video.remove();video.removeAttribute('poster');video.removeAttribute('src');video.load();
 }
 function mediaEvents(video){
  const when=fn=>()=>{if(current?.video===video)fn()};
  const entry=current,{scene,landscape}=entry;
  const light=landscape?scene.media.mobileWide:scene.media.mobile;
  // Keep the HD frame visible and controls usable while a stalled video recovers.
  if(light&&!entry.light){
   let timer,pending;
   const cancelSwitch=entry.cancelSwitch=()=>{
    clearTimeout(timer);
    if(pending){pending.ctrl.abort();release(pending.video);pending=null}
   };
   const stalled=()=>active()&&current===entry&&!loadJob&&inRiver()&&!document.hidden&&!sheet.open&&
    !video.paused&&!video.ended&&!video.seeking&&video.readyState<3&&navigator.onLine!==false;
   const wait=entry.checkWait=()=>{
    if(!stalled()||pending)return;
    clearTimeout(timer);
    timer=setTimeout(async()=>{
     if(!stalled()||pending)return;
     const job=pending={ctrl:new AbortController()};
     try{
      const next=await makeVideo(scene,landscape,job,video.currentTime,false,true);
      if(pending!==job||!stalled())return;
      pending=null;
      current={scene,v:entry.v,landscape,video:next,light:true};
      mediaEvents(next);next.classList.add('ww-shown');
      release(video);syncMix(true);play();
     }catch{} // The original remains playable if the smaller copy fails.
     finally{if(pending===job)cancelSwitch()}
    },4000);
   };
   for(const type of ['waiting','seeked'])video.addEventListener(type,when(wait));
   for(const type of ['playing','pause','ended','seeking','error'])video.addEventListener(type,cancelSwitch);
  }
  video.addEventListener('timeupdate',when(()=>{progress();if(!video.paused&&!video.seeking)syncMix()}));
  video.addEventListener('playing',when(()=>{progress();playMix()}));
  video.addEventListener('waiting',when(()=>mix.pause()));
  video.addEventListener('seeking',when(()=>mix.pause()));
  video.addEventListener('seeked',when(()=>{progress();syncMix(true);if(!video.paused)playMix()}));
  for(const type of ['pause','ended'])video.addEventListener(type,when(()=>{mix.pause();progress()}));
  video.addEventListener('error',when(()=>{
   stopMix();notice('播放中断，轻点播放可重新载入');progress();
  }));
 }
 function discardPoster(){
  pinnedUrl='';if(post){post.remove();post.removeAttribute('src');post=null}
 }
 async function poster(){
  if(welcome.el.open||loadJob)return;
  const v=known(state().background);
  if(!v||inRiver()||river.mode==='other'||!active()){discardPoster();return}
  try{
   const list=await getCatalog(),scene=list.find(c=>c.id===v.scene);
   if(!scene||state().background!==v.id||inRiver()||river.mode==='other'||welcome.el.open||loadJob||!active())return;
   const url=wide()?scene.media.widePoster:scene.media.poster;
   if(url===pinnedUrl)return;
   discardPoster();pinnedUrl=url;
   const img=post=document.createElement('img');img.alt='';img.decoding='async';
   img.onload=()=>{if(img===post){img.className='ww-shown';shell.classList.add('world-poster');river.view.visible(false)}};
   img.onerror=()=>{if(img===post){discardPoster();shell.classList.remove('world-poster');river.view.visible(river.mode!=='other')}};
   stage.append(img);img.src=url;
  }catch{} // A private background must never prevent access to the journal.
 }
 function busy(job){
  if(job)current?.cancelSwitch?.();
  const previous=loadJob;
  if(!job&&previous&&(previous.deck||previous.opening||previous.landing)){
   shell.classList.remove('ww-drawing');
   W('loading').querySelector('[role=status]').textContent='正在打开风景…';
   if(!previous.deck)previous.opening?.remove();
   else if(previous.landing||!previous.revealed){previous.deck.remove();deck=null}
  }
  loadJob=job;
  river.setWorldActive(!!job||!!current||welcome.el.open);
  for(const id of ['meet','again','back','toggle','footprints','trail','options','pin','memo','like','sound','fit','seek'])W(id).disabled=!!job;
  clearTimeout(noteTimer);W('loading').hidden=true;
  if(!job&&previous?.landing){
   if(previous.revealed||!active())welcome.close();
   else if(welcome.el.open){welcome.end();restoreLanding(previous)}
  }
  if(job&&job.type!=='rotate'){
   W('cancel').disabled=false;
   noteTimer=setTimeout(()=>{if(loadJob===job)W('loading').hidden=false},420);
  }
 }
 function cancel(){
  const job=loadJob;
  if(!job)return;
  job.ctrl.abort();release(job.video);busy(null);
 }
 function exit(){
  cancel();clearTimeout(revealTimer);
  deck?.remove();deck=null;
  closeSheet();pausedByDialog=pausedByPage=false;
  const was=current;was?.cancelSwitch?.();current=null;release(was?.video);
  stopMix();discardPoster();
  shell.classList.remove('world-poster','world-viewing');document.body.classList.remove('world-viewing');
  river.setWorldActive(welcome.el.open);
  W('notice').hidden=true;refreshWorld();
 }
 function makeVideo(scene,landscape,job,at=0,auto=true,small=worldCompact()){
  const video=document.createElement('video');
  job.video=video;
  video.muted=video.defaultMuted=true;video.playsInline=true;
  video.setAttribute('playsinline','');video.setAttribute('webkit-playsinline','');
  video.disablePictureInPicture=true;video.disableRemotePlayback=true;
  video.preload='auto';video.setAttribute('aria-hidden','true');
  const posterUrl=M.preview(scene)||(landscape?scene.media.widePoster:scene.media.poster);
  if(job.landing&&job.type==='view')welcome.preview(posterUrl);
  else video.poster=posterUrl;
  stage.append(video);
  return new Promise((resolve,reject)=>{
   const controller=new AbortController(),opts={signal:controller.signal};
   const fail=reason=>finish(Error(reason));
   const done=()=>{
    if(video.readyState<2||video.seeking||!Number.isFinite(video.duration))return;
    if(Math.abs(video.duration-scene.seconds)>.35)return fail('duration');
    if(!auto||!video.paused)finish();
   };
   const abort=()=>fail('stop');
   // Give HD a short start window when a lighter rendition is available.
   // Otherwise allow slow transfers to continue while making progress.
   let timer;
   const watch=()=>{clearTimeout(timer);timer=setTimeout(()=>fail('timeout'),25000)};
   const hint=setTimeout(()=>{
    if(loadJob===job&&job.video===video)W('loading').querySelector('[role=status]').textContent='网络较慢，正在缓冲…';
   },11000);
   const canSwitch=!small&&(landscape?scene.media.mobileWide:scene.media.mobile);
   const ceiling=setTimeout(()=>fail('timeout'),canSwitch?10000:90000);
   watch();
   for(const type of ['progress','loadedmetadata','loadeddata','canplay'])video.addEventListener(type,watch,opts);
   function finish(e){
    if(controller.signal.aborted)return;
    clearTimeout(hint);clearTimeout(timer);clearTimeout(ceiling);controller.abort();job.ctrl.signal.removeEventListener('abort',abort);
    if(e)reject(e);else resolve(video);
   }
   job.ctrl.signal.addEventListener('abort',abort,{once:true});
   video.addEventListener('loadedmetadata',()=>{
    if(at>0)try{video.currentTime=Math.min(at,scene.seconds-.06)}catch{}
   },opts);
   for(const type of ['playing','loadeddata','canplay','seeked','timeupdate'])video.addEventListener(type,done,opts);
   if(job.deck)video.addEventListener('loadeddata',()=>job.deck.firstFrame(video),{...opts,once:true});
   video.addEventListener('error',()=>fail('video'),opts);
   const original=landscape?scene.media.landscape:scene.media.portrait;
   const compact=landscape?scene.media.mobileWide:scene.media.mobile;
   video.src=compact&&small?compact:original;
   const start=()=>{
    if(!controller.signal.aborted)video.play().then(done).catch(e=>fail(e.name==='NotAllowedError'?'gesture':'video'));
   };
   if(job.deck)job.deck.ready.then(start);
   else if(auto)start();
   else video.load();
  });
 }

 function introduce(){
  clearTimeout(revealTimer);
  if(delayMotion.matches||!inRiver())return;
  river.quiet(true);
  revealTimer=setTimeout(()=>{if(inRiver()&&current&&river.isQuiet)river.quiet(false)},1700);
 }
 function historyButton(){
  const b=M.balance(state(),now());
  if(!b.left&&!free){historyPanel(b.seen.length?'today':'all');return}
  openScene('draw');
 }
 async function openScene(type,v=null,fromInvite=false,landing=false){
  if(!active()||loadJob||mutating||!inRiver()||document.hidden)return;
  pausedByDialog=false;closeSheet();
  if(river.isQuiet)river.quiet(false);
  const job={ctrl:new AbortController(),type,landing,day:now().day};
  busy(job);W('notice').hidden=true;
  const rotation=type==='rotate',draw=type==='draw',old=current;
  const valid=()=>loadJob===job&&active()&&inRiver()&&!document.hidden;
  try{
   if(landing){
    welcome.begin();
    W('loading').querySelector('[role=status]').textContent=draw?'正在抽取风景':'正在打开风景…';
   }
   if(fromInvite){
    job.opening=worldOpening(shell,invite.button);
    shell.classList.add('ww-drawing');
    W('loading').querySelector('[role=status]').textContent='正在抽取风景';
    W('loading').hidden=false;
   }
   const list=catalog||await getCatalog(job.ctrl.signal);
   if(!valid())return;
   const scene=draw?M.choose(list,state(),now(),free):list.find(c=>c.id===v?.scene);
   if(!scene){
    if(landing)throw Error('unavailable');
    if(draw)historyPanel('today');
    else notice('这段风景暂时下架，足迹和手记仍保留');
    return;
   }
   const landscape=wide(),playing=!rotation||!old.video.paused;
   const line=draw?M.pickLine(scene,state()):null;
   if(draw&&!delayMotion.matches&&typeof Element.prototype.animate==='function'){
    deck?.remove();
    deck=job.deck=worldDraw(landing?welcome.el:shell,list,scene,landscape,words?line:'',job.opening);
    if(!landing)shell.classList.add('ww-drawing');
    clearTimeout(noteTimer);W('loading').hidden=false;
    const status=W('loading').querySelector('[role=status]');
    status.textContent='正在抽取风景';
    job.deck.ready.then(()=>{if(loadJob===job)status.textContent='正在打开风景…'});
   }
   let video,light=!!(landscape?scene.media.mobileWide:scene.media.mobile)&&
    (worldCompact()||(rotation&&old.light));
   const loadVideo=small=>makeVideo(scene,landscape,job,rotation?old.video.currentTime:0,playing,small);
   try{
    try{video=await loadVideo(light)}
    catch(e){
     // A newly published copy can be unavailable on one edge. Try the other
     // rendition once, on the same scene and before any visit is recorded.
     if(!valid()||navigator.onLine===false||!(landscape?scene.media.mobileWide:scene.media.mobile)||
       !(e.message==='video'||e.message==='duration'||(!light&&e.message==='timeout')))throw e;
     release(job.video);job.video=null;
     light=!light;
     video=await loadVideo(light);
    }
   }
   catch(err){
    if(!valid()||err.message!=='gesture'||rotation)throw err;
    // iOS Low Power Mode may require a second, direct play gesture.
    const start=job.video;
    W('loading').hidden=false;
    const action=document.createElement('button');
    action.id='world-play-now';action.type='button';action.className='ww-button';action.textContent='轻点播放';
    W('loading').prepend(action);W('loading').querySelector('span[role]').hidden=true;
    try{
     await new Promise((resolve,reject)=>{
      let timer;
      const done=e=>{
       clearTimeout(timer);job.ctrl.signal.removeEventListener('abort',stop);start.removeEventListener('error',failed);
       e?reject(Error(e)):resolve();
      };
      const stop=()=>done('stop'),failed=()=>done('video');
      job.ctrl.signal.addEventListener('abort',stop,{once:true});
      action.onclick=()=>{action.disabled=true;timer=setTimeout(failed,25000);start.play().then(()=>done(),failed)};
      start.addEventListener('error',failed,{once:true});
     });
     if(!Number.isFinite(start.duration)||Math.abs(start.duration-scene.seconds)>.35)throw Error('duration');
     video=start;
    }finally{action.remove();W('loading').querySelector('span[role]').hidden=false}
   }
   if(!valid())return;
   checkAccount();
   if(rotation){
    const target=Math.min(old.video.currentTime,scene.seconds-.06);
    if(Math.abs(video.currentTime-target)>.12)video.currentTime=target;
   }
   if(draw){
    const moment=now();
    if(job.day!==moment.day)throw Error('rollover');
    const before=S.meta[KEY],next=M.arrive(scene,state(),moment,newId(),free,line);
    if(!next)throw Error('changed');
    W('cancel').disabled=true;mutating=true;
    try{await journalWrite([['meta',KEY,next]],[['meta',KEY,before]])}
    catch{throw Error('changed')}
    finally{mutating=false}
    v=next.visits[0];
   }
   if(!valid())return;
   current={scene,v,video,landscape,light};
   job.video=null;
   mix.pause();
   river.setWorldActive(true);
   discardPoster();shell.classList.remove('world-poster');
   if(landing){video.classList.add('ww-arrived');job.revealed=true}
   mediaEvents(video);video.classList.add('ww-shown');
   if(old){
    old.video.pause();old.video.classList.remove('ww-shown');
    setTimeout(()=>release(old.video),delayMotion.matches?0:420);
   }
   if(enabled)playMix();
   statusSound();refreshWorld();
   if(job.deck&&!landing){job.revealed=true;job.deck.open()}
   if(draw||landing)introduce();
   if(!rotation&&!draw&&W('back').isConnected)W('back').focus({preventScroll:true});
   if(landscape!==wide())resize();
  }catch(e){
   if(!valid())return;
   if(river.isQuiet)river.quiet(false);
   if(landing){
    if(e.message!=='rollover')job.error=e.message==='login'?'当前身份已变化，请刷新后重试':e.message==='changed'?'记录有变动，请刷新后重试':
     !navigator.onLine?'网络已断开，联网后再试':draw?'风景未载入，抽卡次数已保留':'暂时无法播放这张风景';
    return;
   }
   if(e.message==='login'){catalog=null;notice('当前身份已变化，请刷新后重试')}
   else if(e.message==='changed')notice('记录已变化或未能保存，刷新后再试');
   else if(rotation)notice('另一种画幅暂不可用，继续播放当前版本');
   else if(!navigator.onLine)notice('连接网络后再看风景，次数已保留');
   else notice(draw?'风景加载失败，本次不消耗次数，轻点重试':'暂时无法播放，请稍后再试');
   if(old&&!old.video.ended&&old.video.paused&&type==='view')play();
  }finally{
   if(job.video)release(job.video);
   if(loadJob===job)busy(null);
   current?.checkWait?.();
  }
 }
 function resize(){
  clearTimeout(rotateTimer);
  rotateTimer=setTimeout(()=>{
   if(!active()||document.hidden)return;
   if(current&&!loadJob&&!sheet.open&&wide()!==current.landscape)openScene('rotate',current.v);
   else if(!inRiver())poster();
  },330);
 }
 async function change(kind){
  if(!current||loadJob||mutating)return;
  mutating=true;
  try{
   checkAccount();
   const next=kind==='pin'?M.pin(state(),current.v):M.toggleStar(state(),current.v);
   await journalWrite([['meta',KEY,next]]);
   refreshWorld();
   if(kind==='pin')notice(next.background?'已设为背景，回到今天即可看见':'已恢复溪流背景');
  }catch{notice('未能保存这次修改，请刷新后重试')}
  finally{mutating=false}
 }
 function menu(title,content,kind,extra=''){
  const opening=!sheet.open;panel=kind;
  if(opening){
   pausedByDialog=!!current&&!current.video.paused;
   current?.video.pause();mix.pause();
  }
  sheet.dataset.panel=kind;
  sheet.innerHTML='<div class="ww-panel"><header><h2 id="world-title">'+esc(title)+'</h2><div>'+extra+
   btn('dismiss','close','关闭','ww-icon')+'</div></header><div class="ww-scroll">'+content+'</div></div>';
  W('dismiss').onclick=closeSheet;
  if(opening)sheet.showModal();
  else W('dismiss').focus({preventScroll:true});
 }
 function historyGuide(b){
  return '重看不占用次数 · '+(free?'已开启自由体验':b.left+' 次可用 · '+b.next+' 刷新');
 }
 function historyPanel(tab='today',limit=20){
  filter=tab;
  const s=state(),day=now().day,rows=M.history(s,tab,day);
  const tabs=[['today','今天'],['stars','收藏'],['all','全部']].map(([k,t])=>'<button type="button" aria-pressed="'+(k===tab)+'" data-filter="'+k+'">'+t+'</button>').join('');
  const items=rows.slice(0,limit).map(v=>{
   const scene=catalog?.find(c=>c.id===v.scene),cap=note(v),draft=drafts['world:'+v.id];
   return '<article class="ww-row"><button type="button" data-play="'+esc(v.id)+'">'+
    (scene?'<img loading="lazy" alt="" src="'+esc(M.preview(scene)||scene.media.poster)+'">':'<i>'+ico('image')+'</i>')+
    '<span><small>'+esc((v.day===day?'今天':v.day)+' '+v.time)+(v.kind==='free'?' · 自由体验':'')+
    (s.background===v.id?' · 当前背景':'')+'</small><b>'+esc(v.name)+'</b><em>'+esc(cap?.fact||v.line)+'</em></span></button>'+
    '<button type="button" data-note="'+esc(v.id)+'" aria-label="'+(draft?'续写手记':cap?'查看手记':'记一句')+'">'+ico('pen')+'<small>'+(draft?'续写':cap?'手记':'记一句')+'</small></button></article>';
  }).join('');
  const tip=tab==='stars'?'轻点风景上的爱心，就能在这里重看。':tab==='all'?'遇见的风景会留在这里。':'今天还没有遇见风景。';
  menu('足迹','<div class="ww-tabs">'+tabs+'</div>'+(items||'<p class="ww-empty">'+tip+'</p>')+
   (rows.length>limit?'<button type="button" id="world-more">查看更多</button>':'')+
   '<div class="ww-guide">'+historyGuide(M.balance(s,now()))+'</div>',
   'history',btn('prefs','settings','风景设置','ww-icon'));
  W('prefs').onclick=()=>optionsPanel(true);
  for(const b of sheet.querySelectorAll('[data-filter]'))b.onclick=()=>historyPanel(b.dataset.filter);
  for(const b of sheet.querySelectorAll('[data-play]'))b.onclick=()=>openScene('view',known(b.dataset.play));
  for(const b of sheet.querySelectorAll('[data-note]'))b.onclick=()=>notePanel(known(b.dataset.note),true);
  if(W('more'))W('more').onclick=()=>{const y=sheet.querySelector('.ww-scroll').scrollTop;historyPanel(tab,limit+20);sheet.querySelector('.ww-scroll').scrollTop=y};
  if(!catalog&&rows.length)getCatalog().then(()=>{if(sheet.open&&panel==='history'&&filter===tab)historyPanel(tab,limit)}).catch(()=>{});
 }

 function optionsPanel(fromHistory){
  const toggle=(id,title,desc,value)=>'<button type="button" class="ww-option" id="world-'+id+'" role="switch" aria-checked="'+value+'"><span><b>'+title+'</b><small>'+desc+'</small></span><i></i></button>';
  const source=current?.scene||catalog?.[0];
  menu('风景设置',toggle('words','显示风景文字','只影响这次打开的页面',words)+
    toggle('free','自由体验','连续观看全部风景，不占用每日次数。刷新后恢复日常模式。',free)+
    '<div class="ww-help">按记录本的时区，每天 '+M.refreshTimes.join('、')+' 各增加一次机会。可以累积到次日凌晨 4 点，重看不计次。手记存入遇见那天的随手记。</div>'+
    '<details><summary>素材与配声</summary><p>'+
    (source?esc(source.source)+'<br>画面署名 '+esc(source.mark)+'<br>':'')+
    '个人使用 · 保留原剪辑顺序。配声由溪水、山风与林间环境音混合而成。</p><p>鸟鸣节选自 Diana Tudor 的 <a rel="noreferrer" target="_blank" href="https://commons.wikimedia.org/wiki/File:Common_Blackbird_song_%28Turdus_merula%29.ogg">Common Blackbird song</a>，按 <a rel="noreferrer" target="_blank" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> 使用，已剪辑、变速、滤波、混合和转码。</p></details>',
    'options',fromHistory?btn('to-trail','time','足迹'):'');
  if(fromHistory)W('to-trail').onclick=()=>historyPanel(filter);
  W('words').onclick=()=>{words=!words;W('words').setAttribute('aria-checked',String(words));refreshWorld()};
  W('free').onclick=()=>{free=!free;W('free').setAttribute('aria-checked',String(free));refreshWorld()};
 }
 function notePanel(v,fromHistory=false){
  if(!v)return;
  const field='world:'+v.id,prior=note(v),draft=drafts[field],saved=prior?.fact||'';
  const hint=v.day+' · '+v.name;
  menu(prior?'风景手记':'记一句','<p class="ww-note-at">'+esc(hint)+'</p><label for="world-memo-text">'+esc(v.line)+'</label>'+
   '<textarea rows="5" id="world-memo-text" maxlength="6000" placeholder="此刻，想留下什么？" aria-label="风景手记"></textarea>'+
   '<div class="ww-note-bottom"><span role="status" id="world-hint">保存到这一天的随手记</span>'+btn('save','','保存手记','ww-main')+'</div>',
   'memo',fromHistory?btn('to-trail','time','足迹'):'');
  if(fromHistory)W('to-trail').onclick=()=>historyPanel(filter);
  const text=W('memo-text'),save=W('save'),hintEl=W('hint');
  text.value=draft?.text??saved;
  const update=()=>{save.disabled=!text.value.trim()||text.value.trim()===saved};
  update();
  text.oninput=()=>{
   if(text.value===saved||!text.value.trim())delete drafts[field];else drafts[field]={text:text.value};
   const kept=saveDrafts();
   hintEl.textContent=kept?(drafts[field]?'草稿 · 尚未写入随手记':'保存到这一天的随手记'):'草稿暂未保存，请保留此页';
   update();
  };
  save.onclick=async()=>{
   if(mutating||!text.value.trim()||!active())return;
   const day=getDay(v.day),id=capId(v),old=day.caps.find(c=>c.id===id);
   if(pendingCaps.has(capRef(v.day,id))||!equalData(old,prior)||!known(v.id)){
    hintEl.textContent='原记录已变，请先核对随手记';return;
   }
   mutating=true;save.disabled=text.disabled=W('dismiss').disabled=true;
   if(fromHistory)W('to-trail').disabled=true;
   try{
    checkAccount();
    const entry={...(old||{id,at:v.at,emos:[],inten:0,quote:'',body:[],did:'',wanted:'',care:'',
     tags:['遇见世界',v.name],hyp:null,hypKind:'sup',done:false}),fact:text.value.trim()};
    day.caps=old?day.caps.map(c=>c.id===id?entry:c):day.caps.concat(entry);
    await journalWrite([['days',v.day,day],...capEvidenceOps(v.day,entry,old)],[['meta',KEY,S.meta[KEY]]],[[LS_DRAFT,field]]);
    delete drafts[field];delete draftBasis[field];refreshWorld();
    if(fromHistory)historyPanel(filter);else{closeSheet();notice('已写入 '+v.day.slice(5).replace('-',' 月 ')+' 日的随手记')}
   }catch{hintEl.textContent='没有写入，请保留文字并核对本机记录';save.disabled=text.disabled=W('dismiss').disabled=false;if(fromHistory)W('to-trail').disabled=false}
   finally{mutating=false}
  };
  if(!saved)text.focus({preventScroll:true});
 }
 const connect=(id,fn)=>on(W(id),'click',fn);
 connect('meet',historyButton);connect('again',historyButton);
 connect('cancel',()=>{
  if(loadJob?.landing){loadJob.dismiss=loadJob.type==='view';cancel();return}
  cancel();notice('已取消，次数已保留');
 });
 connect('footprints',()=>historyPanel(state().visits.some(v=>v.day===now().day)?'today':'all'));
 connect('trail',()=>historyPanel('today'));connect('options',()=>optionsPanel(false));
 connect('back',()=>{exit();W('meet').focus({preventScroll:true})});
 connect('like',()=>change('star'));connect('pin',()=>change('pin'));
 connect('memo',()=>notePanel(current?.v));
 connect('sound',()=>{
  if(enabled){stopMix();return}
  enabled=true;statusSound();
  if(current.video.paused)play();else playMix();
 });
 connect('toggle',()=>{
  if(current.video.error){openScene('view',current.v);return}
  if(current.video.paused)play();else current.video.pause();
 });
 connect('fit',()=>{fit=!fit;refreshWorld()});
 on(W('seek'),'input',()=>{if(current)current.video.currentTime=Math.min(+W('seek').value,current.scene.seconds-.01)});
 on(sheet,'click',e=>{e.stopPropagation();if(e.target===sheet&&!mutating)closeSheet()});
 on(sheet,'cancel',e=>{if(mutating)e.preventDefault()});
 on(sheet,'keydown',e=>{e.stopPropagation();if(panel==='memo'&&(e.ctrlKey||e.metaKey)&&e.key==='Enter'&&!e.isComposing){e.preventDefault();W('save').click()}});
 on(sheet,'close',()=>{
  if(sheet.open)return;
  panel='';sheet.replaceChildren();refreshWorld();
  if(pausedByDialog&&!document.hidden&&current&&inRiver())play();
  pausedByDialog=false;resize();
 });
 on(window,'river-mode',()=>{
  if(!inRiver()){exit();poster();return}
  if(linking)return;
  const v=known(state().background);
  if(v)openScene('view',v);
  else if(!catalog)getCatalog().catch(()=>{});
  refreshWorld();
 });
 on(window,'river-quiet',e=>{if(!e.detail)clearTimeout(revealTimer)});
 function clockChange(){
  refreshWorld();
  if(welcome.el.open&&!loadJob&&!document.hidden)updateLanding();
 }
 on(window,'stream:minute',clockChange);
 on(window,'stream:zone',clockChange);
 on(window,'pageshow',refreshWorld);
 on(window,'resize',resize);
 on(window,'online',()=>{if(!inRiver())poster()});
 on(document,'visibilitychange',()=>{
  if(document.hidden){
   cancel();pausedByPage=!!current&&!current.video.paused;
   current?.video.pause();mix.pause();clearTimeout(revealTimer);
  }else{
   if(pausedByPage&&!sheet.open&&current)play();
   pausedByPage=false;refreshWorld();resize();
   const moment=now();
   if(welcome.el.open||deferred||checkedGrant!==moment.day&&entryAt(moment).kind==='draw')updateLanding();
  }
 });
 on(window,'pagehide',()=>{cancel();mix.pause();current?.video.pause()});
 let linking=false;
 function enterWorld(){
  linking=true;
  try{document.dispatchEvent(new CustomEvent('stream20:river',{detail:'nature'}))}
  finally{linking=false}
 }
 // Only a home launch is an invitation. Internal navigation, an editor and
 // links to a particular record retain their destination.
 const homeEntry=()=>route==='home'&&['','#home'].includes(location.hash);
 const entryAt=moment=>M.landing(state(),moment,addDays(moment.day,-1));
 let checkedGrant='',deferred=false,landingError='';
 function leaveLanding(){
  welcome.close();landingError='';deferred=false;
  river.setWorldActive(!!current);
  if(inRiver())document.dispatchEvent(new CustomEvent('stream20:river',{detail:'return'}));
 }
 function restoreLanding(job){
  if(job.dismiss||!homeEntry()){leaveLanding();return}
  landingError=job.error||'';
  updateLanding();
 }
 function updateLanding(drawRequested=false){
  if(!active()||loadJob||mutating)return;
  if(!homeEntry()){if(welcome.el.open)leaveLanding();return}
  if(!welcome.el.open&&(inRiver()||form||$('dialog[open]')||document.activeElement?.matches('input,textarea,select,[contenteditable]')))return;
  if(document.hidden){deferred=true;return}
  deferred=false;
  const moment=now(),entry=entryAt(moment);
  if(checkedGrant&&checkedGrant!==moment.day)landingError='';
  checkedGrant=entry.kind==='draw'||entry.visit?.day===moment.day?moment.day:'';
  if(entry.kind==='journal'){if(welcome.el.open)leaveLanding();return}
  if(drawRequested)landingError='';
  welcome.show(moment,entry.visit,landingError);
  river.setWorldActive(true);
  if(landingError||entry.kind==='draw'&&!drawRequested)return;
  if(!inRiver())enterWorld();
  if(inRiver())openScene(entry.kind,entry.visit,false,true);
  else leaveLanding();
 }
 on(welcome.button,'click',()=>updateLanding(true));
 on(welcome.leave,'click',leaveLanding);
 on(window,'hashchange',()=>{
  if(welcome.el.open&&!homeEntry()){leaveLanding();cancel()}
 });
 on(invite.button,'click',()=>{
  if(!active()||loadJob||mutating||inRiver())return;
  if(!M.balance(state(),now()).left){refreshWorld();return}
  enterWorld();
  if(inRiver())openScene('draw',null,true);
 });
 on(document,'click',e=>{
  const link=e.target.closest?.('[data-world-link]');
  if(!link||!active())return;
  const v=known(link.dataset.worldLink);
  if(!v)return;
  if(link.closest('#day-summary')&&$('#day-summary').open)closeSummary();
  enterWorld();
  if(inRiver())openScene('view',v);
 });
 signal.addEventListener('abort',()=>{
  stopped=true;exit();sheet.remove();stage.remove();mix.remove();invite.button.remove();
  for(const id of ['view','home','loading','notice'])W(id)?.remove();
 },{once:true});
 refreshWorld();
 updateLanding();
 if(welcome.el.open||deferred)return;
 if(inRiver()&&state().background)openScene('view',known(state().background));
 else if(!inRiver())poster();
}
