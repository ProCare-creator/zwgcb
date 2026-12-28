// Library > scene > visit. Only small visit snapshots and IDs enter the journal.
const worldModel=(()=>{
 const empty=()=>({visits:[],stars:[],background:null});
 const safeId=id=>typeof id==='string'&&/^[A-Z0-9-]{3,42}$/.test(id);
 function catalog(input){
  if(!input||input.schema!==1||!Array.isArray(input.scenes)||input.scenes.length<1||input.scenes.length>150)throw Error('catalog');
  const ids=new Set();
  for(const s of input.scenes){
   if(!s||!safeId(s.id)||ids.has(s.id)||!Number.isSafeInteger(s.rev)||s.rev<1||
    !Number.isInteger(s.seconds)||s.seconds<30||s.seconds>60||!Array.isArray(s.lines)||!s.lines.length||
    !Array.isArray(s.tags)||s.tags.length>12||s.lines.length>12||
    ![s.name,s.region,s.group,s.pace,...s.tags,...s.lines].every(x=>typeof x==='string'&&x.trim()&&x.length<=160))throw Error('scene');
   ids.add(s.id);
   if(s.thumb!==undefined&&(typeof s.thumb!=='string'||s.thumb.length>5464||!/^UklGR[A-Za-z0-9+/]+=*$/.test(s.thumb)))throw Error('preview');
   for(const kind of ['portrait','landscape','poster','widePoster','audio','mobile','mobileWide']){
    if((kind==='mobile'||kind==='mobileWide')&&s.media?.[kind]===undefined)continue;
    const f=s.media?.[kind],prefix='/api/world/media/'+s.id+'/'+kind+'/';
    if(typeof f!=='string'||!f.startsWith(prefix)||!/^[a-f0-9]{64}$/.test(f.slice(prefix.length)))throw Error('media');
   }
  }
  return input.scenes;
 }
 const preview=s=>s.thumb?'data:image/webp;base64,'+s.thumb:'';
 const refreshTimes=['08:00','12:00','22:00'];
 // dayKey already assigns midnight–03:59 to the previous journal day.
 function balance(state,{day,time}){
  const grant=time<'04:00'?refreshTimes.length:refreshTimes.filter(t=>time>=t).length;
  const seen=state.visits.filter(v=>v.day===day&&v.kind==='daily').map(v=>v.scene);
  const next=refreshTimes.find(t=>time<t)||'明天 '+refreshTimes[0];
  return {left:Math.max(0,grant-seen.length),seen,next};
 }
 // The first daily visit unlocks this journal day. Later grants only affect
 // the optional hand. A manual pin and free previews never change the entry.
 function landing(state,now,yesterday){
  const latest=day=>state.visits.find(v=>v.kind==='daily'&&v.day===day);
  const visit=latest(now.day);
  if(visit)return {kind:'view',visit};
  if(balance(state,now).left)return {kind:'draw'};
  // Journal days roll over before the first grant. Don't block an early start.
  const prior=latest(yesterday);
  return prior?{kind:'view',visit:prior}:{kind:'journal'};
 }
 function choose(list,state,now,free=false,random=Math.random){
  const {left,seen}=balance(state,now);
  if(!free&&!left)return null;
  const past=state.visits.filter(v=>v.kind===(free?'free':'daily'));
  let pool=list.filter(x=>free||!seen.includes(x.id));
  if(!pool.length)return null;
  const prefer=f=>{const subset=pool.filter(f);if(subset.length)pool=subset};
  const last=past[0];
  if(!last)return pool[Math.floor(random()*pool.length)];
  // Least-seen comes before visual similarity so the full selection rotates.
  const counts=new Map();
  for(const v of past)counts.set(v.scene,(counts.get(v.scene)||0)+1);
  const floor=Math.min(...pool.map(v=>counts.get(v.id)||0));
  prefer(s=>(counts.get(s.id)||0)===floor);
  const recent=new Set(past.slice(0,Math.min(12,Math.max(1,Math.floor(list.length*.56)))).map(v=>v.scene));
  prefer(s=>!recent.has(s.id));
  prefer(s=>s.group!==last.group);
  const weights=pool.map(s=>(s.region===last.region?1:1.45)*(s.pace===last.pace?.84:1)/
   (1+.68*s.tags.filter(t=>last.tags.includes(t)).length));
  let p=random()*weights.reduce((a,b)=>a+b,0);
  return pool.find((s,i)=>(p-=weights[i])<0)||pool.at(-1);
 }
 function pickLine(s,state,random=Math.random){
  const previous=state.visits.find(v=>v.scene===s.id);
  const options=s.lines.filter(t=>t!==previous?.line),lines=options.length?options:s.lines;
  return lines[Math.floor(random()*lines.length)];
 }
 function arrive(s,state,now,id,free=false,line=pickLine(s,state)){
  const {left,seen}=balance(state,now);
  if(!free&&(!left||seen.includes(s.id)))return null;
  const v={id,scene:s.id,rev:s.rev,kind:free?'free':'daily',day:now.day,time:now.time,at:now.at,
   name:s.name,region:s.region,group:s.group,pace:s.pace,tags:s.tags.slice(),line};
  return {...state,visits:[v,...state.visits]};
 }
 const toggleStar=(state,v)=>({...state,stars:state.stars.includes(v.scene)?
  state.stars.filter(k=>k!==v.scene):[v.scene,...state.stars]});
 const pin=(state,v)=>({...state,background:state.background===v.id?null:v.id});
 function history(state,filter,day){
  if(filter==='today')return state.visits.filter(v=>v.day===day);
  if(filter==='stars')return state.stars.map(id=>state.visits.find(v=>v.scene===id)).filter(Boolean);
  return state.visits;
 }
 return {empty,catalog,preview,balance,landing,choose,pickLine,arrive,toggleStar,pin,history,refreshTimes};
})();
