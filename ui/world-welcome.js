// Draw only the three cards. The background uses the desktop icon's source photo.
function paintWorldPrint(canvas,kind){
 const w=440,h=640;
 if(canvas.dataset.print===kind)return;
 const c=canvas.getContext('2d',{alpha:false});
 if(!c)return;
 canvas.width=w;canvas.height=h;canvas.dataset.print=kind;
 const short=w,night=kind==='snow',sand=kind==='sand';
 let seed=917;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const palette={
  lake:['#278783','#ffd16c','#ffb349','#d78145','#6a8e6c','#206562','#0d4347','#062936'],
  snow:['#092657','#456ca4','#ffc0a0','#b7bdd8','#527db2','#33487b','#222c5b','#141c40'],
  sand:['#962e33','#ff7737','#ffca63','#e17f33','#b7482a','#853031','#582237','#341e30']
 }[kind];
 function wash(top,bottom,...colors){
  const g=c.createLinearGradient(0,top*h,0,bottom*h);
  colors.forEach((x,i)=>g.addColorStop(i/(colors.length-1),x));return g;
 }
 const fill=(color,y=0,dy=1)=>{c.fillStyle=color;c.fillRect(0,y*h,w,h*dy)};
 function disc(x,y,r,color){
  c.fillStyle=color;c.beginPath();c.arc(x*w,y*h,r*short,0,Math.PI*2);c.fill();
 }
 const sx=sand ? .34 : night ? .69 : .5,sy=.33,horizon=.656;
 fill(wash(0,horizon,palette[0],palette[1],palette[2]));
 const glow=c.createRadialGradient(sx*w,sy*h,0,sx*w,sy*h,.53*short);
 glow.addColorStop(0,night?'#ffdebe47':'#fff8cbdb');glow.addColorStop(1,'#fff0a000');fill(glow);
 for(let i=0;i<95;i++){
  c.globalAlpha=rand()*.7+.2;
  disc(rand(),rand()*.47,(.00025+rand()*.0013)*1.7,'#fff9cd');
 }
 c.globalAlpha=1;
 const radius=.124;
 disc(sx,sy,radius,night?'#ffefd4':'#fff8d4');
 if(kind==='snow')disc(sx-.041,sy-.025,radius*.93,'#526e9e');
 c.strokeStyle='#fff4c687';c.lineWidth=1.5;
 for(const r of [1.16,1.23]){c.beginPath();c.arc(sx*w,sy*h,radius*short*r,0,2*Math.PI);c.stroke()}
 // Horizontal wisps become thinner near the horizon.
 for(let i=0;i<44;i++){
  const x=rand(),y=.24+rand()*.33,len=.016+rand()*.155;
  const stripe=c.createLinearGradient((x-len)*w,0,(x+len)*w,0);
  stripe.addColorStop(0,'#ffecd000');stripe.addColorStop(.5,night?'#ffd4bb15':'#fff8de55');stripe.addColorStop(1,'#fff4cf00');
  c.fillStyle=stripe;c.fillRect((x-len)*w,y*h,2*len*w,rand()*h*.003);
 }
 if(!night){
  c.strokeStyle='#422c2add';
  for(const [x,y,s] of [[.157,.355,.88],[.205,.337,1.25],[.244,.374,.7],[.28,.34,.52],[.21,.399,.51]]){
   const size=short*s*.036;
   c.save();c.translate(x*w,y*h);c.rotate(-.37+rand()*.65);c.scale(size,size);
   c.lineWidth=.087;c.beginPath();c.moveTo(-1,-.43);c.quadraticCurveTo(-.34,-.45,0,0);c.quadraticCurveTo(.37,-.55,1,-.32);c.stroke();c.restore();
  }
 }
 // Fractal midpoints give separate distant ridges without per-frame noise.
 function ridge(points,roughness,color,base=horizon){
  const heights=[];
  function trace(a,b,ya,yb,amp){
   if(b-a<=1){heights[a]=Math.min(ya,base*h);return}
   const mid=(a+b)>>1,y=(ya+yb)/2+(rand()-.5)*amp;
   trace(a,mid,ya,y,amp*.62);trace(mid,b,y,yb,amp*.62);
  }
  const n=points.length-1;
  for(let i=0;i<n;i++)trace(Math.floor(w*i/n),Math.floor(w*(i+1)/n),points[i]*h,points[i+1]*h,roughness*h);
  c.fillStyle=color;c.beginPath();c.moveTo(0,base*h);
  for(let i=0;i<w;i++)c.lineTo(i,heights[i]);
  c.lineTo(w,heights[w-1]);c.lineTo(w,base*h);c.closePath();c.fill();
  return heights;
 }
 function pines(heights,scale,color,base=horizon){
  c.fillStyle=color;
  for(let x=0;x<w;x+=1+rand()*scale*short*.12){
   const y=heights[Math.floor(x)];if(y>base*h-1)continue;
   const t=Math.min(scale*short*(.25+rand()**3),(base*h-y)*1.85),r=t*(.095+rand()*.095);
   const branches=t<14?4:12;
   c.beginPath();c.moveTo(x,y-t);
   for(let i=1;i<=branches;i++){
    const k=i/branches;
    c.lineTo(x+r*k*(.7+rand()*.5),y-t+k*t);c.lineTo(x+r*k*.4,y-t+k*t-t*.09);
   }
   c.lineTo(x,y);
   for(let i=branches;i>0;i--){
    const k=i/branches;
    c.lineTo(x-r*k*(.6+rand()*.65),y-t+k*t);c.lineTo(x-r*k*.4,y-t+k*t-t*.09);
   }
   c.closePath();c.fill();
  }
 }
 if(sand){
  for(let i=0;i<6;i++){
   const y=.48+i*.093;
   c.fillStyle=wash(y-.13,y+.1,i%2?'#feb04a':'#ffcf69',palette[Math.min(7,i+3)]);
   c.beginPath();c.moveTo(0,h);c.lineTo(0,h*(y-.05));
   c.bezierCurveTo(.34*w,h*(y+(i%2?.24:-.23)),.53*w,h*(y+(i%2?-.23:.26)),w,h*(y-.01));c.lineTo(w,h);c.fill();
  }
 }else{
  ridge([.4,.46,.418,.5,.45,.53,.42,.48,.41,.47,.375],.067,wash(.41,.61,palette[3],palette[2]));
  ridge([.421,.53,.48,.58,.495,.564,.51,.42,.5],.064,wash(.46,.615,palette[4],palette[3]));
  ridge([.536,.478,.563,.595,.63,.57,.524,.495],.038,wash(.5,.666,palette[5],palette[4]));
  const mid=ridge([.506,.562,.538,.636,.651,.608,.572,.542,.49],.035,wash(.52,horizon,palette[6],palette[5]));
  pines(mid,.011,palette[6]);
  const near=ridge([.58,.622,.634,.68,.71,.672,.648,.58],.018,palette[6]);
  pines(near,.026,palette[6]);
  // Reflections use the actual skyline, broken up by fine horizontal ripples.
  const water=Math.floor(horizon*h);
  c.save();c.translate(0,water*2);c.scale(1,-1);
  c.drawImage(canvas,0,water*2-h,w,h-water,0,water*2-h,w,h-water);c.restore();
  fill(wash(horizon,1,palette[2]+'8a',palette[5]+'cb',palette[7]),horizon);
  for(let i=0;i<1650;i++){
   const d=rand()**1.8;
   c.fillStyle=i%3?'#fffbea20':palette[7]+'38';
   c.fillRect(rand()*w,water+(h-water)*d,rand()*(.012+d*.073)*w,1+rand()*d*2);
  }
  for(let i=0;i<155;i++){
   const d=rand()**2;
   c.fillStyle=night?'#ffe8c47a':'#ffefbba6';
   c.fillRect((sx+(rand()-.5)*(.025+d*.28))*w,water+d*h*.21,(.002+rand()*.029)*w,1+rand()*short*.002);
  }
  for(const side of [0,1]){
   c.save();if(side){c.translate(w,0);c.scale(-1,1)}
   const shore=side?.846:.79;
   const bankSeed=seed;
   const forest=()=>{
    const coast=ridge(side?[.61,.71,.786,.855,1,1,1,1,1,1]:[.54,.615,.742,.789,1,1,1,1,1],.022,palette[7],shore);
    pines(coast,.135,palette[7],shore);
   };
   forest();
   seed=bankSeed;
   c.globalAlpha=.33;c.translate(0,2*shore*h);c.scale(1,-1);forest();
   c.restore();
  }
 }
 // One grain tile per print keeps the paper texture affordable on phones.
 const tile=document.createElement('canvas');tile.width=tile.height=136;
 const ctx=tile.getContext('2d'),grain=ctx.createImageData(136,136);
 for(let i=0;i<grain.data.length;i+=4){
  grain.data[i]=grain.data[i+1]=grain.data[i+2]=rand()>.5?255:0;
  grain.data[i+3]=rand()*18;
 }
 ctx.putImageData(grain,0,0);fill(c.createPattern(tile,'repeat'));
}

function worldWelcome(engine,hud,loading,signal){
 const el=document.createElement('dialog');
 el.id='world-welcome';
 el.setAttribute('aria-labelledby','world-greeting');
 const star='<svg viewBox="0 0 40 40" fill="currentColor" aria-hidden="true"><path d="M20 0Q22 18 36 20Q22 22 20 40Q18 22 4 20Q18 18 20 0"/><path d="M9 9 31 31M9 31 31 9" stroke="currentColor"/></svg>';
 const prints=['sand','snow','lake'].map(kind=>'<span class="ww-ticket"><canvas data-kind="'+kind+'"></canvas>'+star+'</span>').join('');
 el.innerHTML='<div class="ww-galaxy" aria-hidden="true"></div>'+
  '<div class="ww-cover"><time></time><h1 id="world-greeting">今天，去看远方</h1>'+
  '<button id="world-first" type="button" autofocus><span class="ww-hand" aria-hidden="true">'+prints+'</span>'+
  '<span class="ww-cta"><span>抽一张风景</span><svg aria-hidden="true" viewBox="0 0 28 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M1 10h24m-9-8 9 8-9 8"/></svg></span></button>'+
  '<div class="ww-response"><span id="world-message" role="status"></span>'+
  '<button type="button" id="world-journal" hidden>先打开记录本</button></div></div>';
 engine.append(el);
 const get=s=>el.querySelector(s),button=get('#world-first'),leave=get('#world-journal');
 const message=get('#world-message'),date=get('time'),title=get('h1'),cta=get('.ww-cta span');
 let cover;
 const paint=()=>{
  if(!el.open||el.dataset.view==='replay')return;
  for(const card of el.querySelectorAll('[data-kind]'))paintWorldPrint(card,card.dataset.kind);
 };
 function show(moment,visit,error=''){
  const replay=!!visit;
  el.dataset.view=replay?'replay':'draw';
  const stamp=moment.day.split('-');
  date.dateTime=moment.day;
  date.textContent=+stamp[1]+' 月 '+ +stamp[2]+' 日  ·  星期'+'日一二三四五六'[new Date(moment.day+'T12:00').getDay()];
  title.textContent=replay?visit.name:'今天，去看远方';
  cta.textContent=error?'再试一次':'抽一张风景';
  button.hidden=replay&&!error;
  button.disabled=false;
  leave.hidden=!error;
  message.textContent=error;
  const first=!el.open;
  if(first)el.showModal();
  paint();
  if(!button.hidden&&(first||document.activeElement!==leave))button.focus({preventScroll:true});
 }
 function preview(url){
  const image=cover=new Image();
  image.alt='';image.className='ww-film-cover';image.decoding='async';
  image.onload=()=>{if(image===cover&&el.open)el.insertBefore(image,loading)};
  image.src=url;
 }
 function begin(){
  button.disabled=true;leave.hidden=true;message.textContent='';
  el.classList.add('ww-pending');el.append(loading);
 }
 function end(){
  if(cover){cover.onload=null;cover.remove();cover.removeAttribute('src');cover=null}
  el.classList.remove('ww-pending');hud.append(loading);
  button.disabled=false;
 }
 function close(){
  if(!el.open)return;
  end();el.close();
  // Free large backing stores while writing or watching the film.
  for(const canvas of el.querySelectorAll('canvas')){canvas.width=0;delete canvas.dataset.print}
 }
 el.addEventListener('cancel',e=>e.preventDefault());
 el.addEventListener('keydown',e=>e.stopPropagation());
 signal.addEventListener('abort',()=>{close();el.remove()},{once:true});
 return {el,button,leave,show,begin,preview,end,close};
}
