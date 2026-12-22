// Test the generated release with the real layer order, not isolated components.
const assert=require('node:assert/strict');
const sizes=[[320,500],[360,640],[375,500],[375,548],[375,559],[375,667],[390,664],[393,852],[440,763],[667,325],[667,375],[852,393],[1024,768],[1366,820]];
module.exports=async function layout(p,scenes,mode){
 const failures=[];
 const original=p.viewportSize();
 for(const [width,height] of sizes){
  await p.setViewportSize({width,height});
  const result=await p.evaluate(async({mode,scenes})=>{
   const root=document.querySelector('#river-engine');
   if(innerWidth===852||innerHeight===852)root.style.cssText=innerWidth===852?'--left:58px;--right:58px;--bottom:21px':'--top:59px;--bottom:34px';
   else root.style.cssText='';
   await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
   const $=x=>document.getElementById(x);
   const bad=new Set(),box=x=>$(x).getBoundingClientRect();
   function intersect(a,b){
    const x=box(a),y=box(b);
    if(Math.min(x.bottom,y.bottom)>Math.max(x.top,y.top)+1&&Math.min(x.right,y.right)>Math.max(x.left,y.left)+1)bad.add(a+' × '+b);
   }
   const check=()=>{
    if(mode==='scene'){
     for(const id of ['world-back','world-trail','world-sound','world-options','world-playbar','returnToday'])intersect('world-card',id);
     intersect('world-playbar','returnToday');intersect('world-back','world-sound');intersect('world-pin','world-again');
     const line=$('world-line');
     if(line.offsetWidth&&(line.scrollWidth>line.clientWidth+1||line.scrollHeight>line.clientHeight+1))bad.add('clipped caption');
    }else{
     for(const id of ['river-clock','river-actions','returnToday'])intersect(id,'world-home');
    }
   };
   for(const b of document.querySelectorAll('#river-hud button,#river-hud input,#returnToday')){
    const r=b.getBoundingClientRect();
    if(!r.width||!r.height||getComputedStyle(b).visibility==='hidden')continue;
    if(r.x<-1||r.y<-1||r.bottom>innerHeight+1||r.right>innerWidth+1)bad.add('outside '+b.id);
    const hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
    if(!b.contains(hit))bad.add('occluded '+b.id+' by '+(hit?.id||hit?.tagName));
   }
   check();
   if(mode==='scene'){
    const a=$('world-name'),b=$('world-line'),title=a.textContent,text=b.textContent;
    for(const s of scenes){
     a.textContent=s.name;
     for(const caption of s.lines){b.textContent=caption;check()}
    }
    a.textContent=title;b.textContent=text;
   }
   root.style.cssText='';
   return Array.from(bad);
  },{mode,scenes:scenes.map(({name,lines})=>({name,lines}))});
  if(result.length)failures.push([width,height,result]);
 }
 await p.setViewportSize(original);
 assert.deepEqual(failures,[]);
 console.log('PASS',mode,sizes.length,'viewports and all control hit targets');
};
