// The little invitation uses illustrated card backs, so the private catalog
// and photos do not have to be requested while the journal is open.
function worldInvite(){
 const button=document.createElement('button');
 button.id='world-invite';button.type='button';button.hidden=true;
 button.innerHTML='<span class="ww-fan" aria-hidden="true">'+[0,1,2].map(i=>
  '<svg viewBox="0 0 40 54"><rect width="40" height="54" fill="var(--sky)"/>'+
  '<circle cx="27" cy="14" r="7" fill="#fff4c4"/><path d="M0 28 8 22 12 24 22 14 34 28 40 25V54H0Z" fill="var(--peak)"/>'+
  '<path d="m15 21 7-7 8 9-6-3-2 3-2-4Z" fill="#fff9e4"/>'+
  '<path d="M0 22Q15 28 22 36L40 32V54H0Z" fill="var(--hill)"/>'+
  '<path d="M0 46Q11 38 26 34L40 25V54H0Z" fill="var(--land)"/>'+
  '<path d="M25 35q-15 5-1 8t-6 11H7q24-7 12-10t6-9" fill="#fff3bd"/></svg>').join('')+
  '</span><span class="ww-call"><small></small><b>抽一张风景</b></span>'+
  '<span class="ww-go" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16m-6-6 6 6-6 6"/></svg></span>';
 function update(slot,count){
  button.hidden=!count;
  if(!count)return;
  const label=slot+' · 可抽 '+count+' 张';
  if(button.dataset.slot===slot&&button.dataset.count===String(count))return;
  button.dataset.slot=slot;button.dataset.count=count;
  button.querySelector('small').textContent=label;
  button.setAttribute('aria-label','遇见世界，'+label+'，抽一张风景');
  // Restart the short fan-out on a new grant, even with unused cards left.
  for(const animation of button.querySelector('.ww-fan').getAnimations?.({subtree:true})||[]){
   if(animation.animationName==='ww-fan')animation.currentTime=0;
  }
 }
 return {button,update};
}

// Show the invitation's cards in the same frame as the tap, even on a cold catalog.
function worldOpening(host,button){
 const deck=document.createElement('div');
 deck.className='ww-deck ww-direct ww-preparing';
 deck.append(button.querySelector('.ww-fan').cloneNode(true));
 host.append(deck);
 return deck;
}

// The draw is a presentation of the model's choice. Only the winning film is loaded.
function worldDraw(host,list,scene,landscape,line='',deck=document.createElement('div')){
 deck.classList.add('ww-deck','ww-preparing');
 const pool=list.filter(s=>s.id!==scene.id);
 const take=()=>pool.splice(Math.floor(Math.random()*pool.length),1)[0];
 function card(item,cls){
  const el=document.createElement('div');
  el.className='ww-print '+cls;
  el.setAttribute('aria-hidden','true');
  const img=new Image();
  img.alt='';img.decoding='async';
  img.onload=()=>img.classList.add('ww-developed');
  img.onerror=()=>img.remove();
  img.fetchPriority=item===scene?'high':'low';
  // One miniature per catalog entry, taken from that clip's opening frame.
  // Older catalogs do not have the miniatures yet. On constrained links
  // keep the illustrated card backs instead of fetching ten full photos.
  const small=worldModel.preview(item);
  if(small)img.src=small;
  else if(item===scene||(!worldCompact()&&!matchMedia('(pointer:coarse)').matches&&Math.min(innerWidth,innerHeight)>600))img.src=landscape?item.media.widePoster:item.media.poster;
  else{
   const art=document.createElement('canvas');
   paintWorldPrint(art,['sand','snow','lake'][pool.length%3]);
   art.className='ww-developed';el.append(art);deck.append(el);
   return el;
  }
  el.append(img);deck.append(el);
  return el;
 }
 const chosen=card(scene,'ww-chosen');
 const caption=document.createElement('div'),place=document.createElement('small'),title=document.createElement('strong');
 caption.className='ww-caption';
 place.textContent=scene.region;title.textContent=scene.name;
 caption.append(place,title);chosen.append(caption);
 for(const role of ['ww-pass-left','ww-pass-right','ww-left','ww-right','ww-far-left','ww-far-right',
  'ww-pass-left ww-first','ww-pass-right ww-first','ww-left ww-back','ww-right ww-back']){
  if(pool.length)card(take(),role);
 }
 const skip=document.createElement('button');
 skip.type='button';skip.className='ww-skip';skip.textContent='轻点跳过';
 skip.setAttribute('aria-label','跳过抽卡动画');
 deck.append(skip);
 if(!deck.parentNode)host.append(deck);
 let finish,skipped=false,dealtAt=0;
 const ready=new Promise(resolve=>{finish=resolve});
 // Give cold poster requests a short head start. Missing photos fall back
 // to card backs without blocking playback or making skip unavailable.
 let timer=setTimeout(deal,450);
 Promise.allSettled([...deck.querySelectorAll('img')].map(img=>img.decode())).then(deal);
 function deal(){
  if(!deck.classList.contains('ww-preparing'))return;
  clearTimeout(timer);
  dealtAt=performance.now();
  deck.classList.remove('ww-preparing');
  timer=setTimeout(line?readLine:settle,2450);
 }
 function settle(){
  deck.classList.remove('ww-preparing');
  clearTimeout(timer);skip.remove();finish();
 }
 skip.onclick=()=>{
  skipped=true;
  deck.classList.remove('ww-preparing');
  for(const anim of deck.getAnimations({subtree:true}))anim.finish();
  settle();
 };
 function remove(){
  settle();deck.remove();deck.replaceChildren();
 }
 // Some catalog covers come from the middle of the film. Match the first
 // frame if it's ready while the chosen card is still under the other two.
 function firstFrame(video){
  if(!deck.isConnected||!skip.isConnected||!video.videoWidth||
    (!scene.thumb&&dealtAt&&performance.now()-dealtAt>780))return;
  const frame=document.createElement('canvas');
  frame.width=video.videoWidth;frame.height=video.videoHeight;
  try{frame.getContext('2d').drawImage(video,0,0)}catch{return}
  frame.className='ww-developed';chosen.querySelector('img')?.remove();chosen.prepend(frame);
 }
 function expand(){
  deck.classList.add('ww-opening');
  return chosen.animate([
   {width:chosen.offsetWidth+'px',height:chosen.offsetHeight+'px',borderRadius:'14px'},
   {width:'100%',height:'100%',borderRadius:'0px'}
  ],{duration:510,easing:'cubic-bezier(.5,0,.16,1)',fill:'forwards'}).finished;
 }
 // Keep the film paused on its first frame until the words have faded away.
 async function readLine(){
  deck.classList.add('ww-reading');
  skip.setAttribute('aria-label','跳过风景短句');
  try{await expand()}catch{settle();return}
  if(!skip.isConnected||skipped)return;
  const intro=document.createElement('div'),text=document.createElement('span');
  intro.className='ww-intro';intro.setAttribute('role','status');
  // Keep short clauses together when the line wraps on a phone.
  for(const part of line.match(/[^，。！？；]*[，。！？；]+|[^，。！？；]+$/gu)||[line]){
   const clause=document.createElement('span');
   clause.textContent=part;text.append(clause);
  }
  intro.append(text);deck.append(intro);
  const duration=Math.min(5500,Math.max(3000,850+line.length*110));
  intro.animate([{opacity:0},{opacity:1,offset:.14},{opacity:1,offset:.86},{opacity:0}],
   {duration,fill:'both'}).finished.then(settle,settle);
 }
 async function open(){
  if(skipped||!chosen.querySelector('.ww-developed')){remove();return}
  if(!line)try{await expand()}catch{remove();return}
  if(!deck.isConnected)return;
  deck.animate([{opacity:1},{opacity:0}],{duration:210,fill:'forwards'}).finished.then(remove,remove);
 }
 return {ready,open,remove,firstFrame};
}
