const PageMotion=(()=>{const e=Object.freeze({slop:6,horizontalRatio:1.28,diagonalLimit:14,systemEdge:24,sampleMs:90,stoppedMs:72,reversalPx:3,minSampleMs:8,flickSpeed:.48,flickTravel:18,
projectionMs:180,maxProjection:.85,snap:.5,nearPage:.2,riverSnap:.22,riverMin:68,riverMax:120,riverFlick:26,glassRamp:84,rubberSlope:.56,rubberLimit:.16,reducedLimit:.045,spring:21,speedGain:1.35,
edgeSpring:25,maxSpeed:8,stopPx:.3,stopPxPerSecond:6,clickMs:450,tapSlop:12});const t=e;const n=(e,t,n)=>Math.max(t,Math.min(n,e));function a(e,n){const a=Math.abs(e),s=Math.abs(n)
;if(Math.max(a,s)<t.slop)return"";if(a>=s*t.horizontalRatio)return"x";if(s>=a||a>=t.diagonalLimit)return"y";return""}function s(e,n){const a=[{x:e,t:n}];let s=0,i=a[0];function r(e,n){const r=a.at(-1)
;if(!Number.isFinite(e)||n<r.t||e===r.x)return;const o={x:e,t:n};if(!s)s=Math.sign(e-r.x);if((e-i.x)*s<=-t.reversalPx){a.length=0;a.push(i);s=-s}if((e-i.x)*s>0)i=o;a.push(o)
;while(a.length>2&&a[1].t<=n-t.sampleMs)a.shift()}function o(e){const n=a.at(-1),s=a[0];const i=Math.max(0,e-n.t);if(a.length<2||i>=t.stoppedMs)return{speed:0,travel:0}
;const r=a[1],o=Math.max(s.t,n.t-t.sampleMs);const c=o===s.t?s.x:s.x+(r.x-s.x)*(o-s.t)/(r.t-s.t);const l=n.x-c;const d=l/Math.max(t.minSampleMs,e-o)*(1-(i/t.stoppedMs)**2);return{speed:d,travel:l}}
return{add:r,release:o}}function i(e,a,s,i=false){const r=n(e,0,a),o=e-r;if(!o)return e;if(i)return r+o/(t.rubberSlope*(1-Math.min(.999,Math.abs(o)/s)))
;return r+o*t.rubberSlope/(1+Math.abs(o)*t.rubberSlope/s)}function r(e,t,a){const s=Math.round(n(e,0,a));return n(t,s>1?s-1:-Infinity,s<a-1?s+1:Infinity)}function o(e,a,s,i,{speed:r,travel:o}){
if(a<=0||a>=s)return n(a,0,s);const c=Math.round(n(e,0,s));if(Math.abs(a-e)*i+1e-6<t.flickTravel)return Math.round(a);const l=Math.sign(r)
;const d=a+n(r*t.projectionMs/i,-t.maxProjection,t.maxProjection);let u=c+Math.sign(d-c)*Math.floor(Math.abs(d-c)+1-t.snap);if(Math.abs(r)>=t.flickSpeed&&Math.abs(o)>=t.flickTravel){const n=(a-e)*l<0
;const s=l>0?Math.floor(e+t.nearPage)+1:Math.ceil(e-t.nearPage)-1;u=n?c:s}return n(u,Math.max(0,c-1),Math.min(s,c+1))}function c(e,a,s,{speed:i,travel:r}){if(a<=0||a>=1)return n(a,0,1);const o=(a-e)*s
;if(Math.abs(o)<t.riverFlick)return Math.round(a);if(Math.abs(i)>=t.flickSpeed&&Math.abs(r)>=t.flickTravel)return i>0?1:0;const c=n(s*t.riverSnap,t.riverMin,t.riverMax)
;if(Math.abs(o)>=c)return o>0?1:0;return Math.round(a)}function l(e,a,s,i,r,o=false){const c=e-a;let l=n(s*1e3/i,-t.maxSpeed,t.maxSpeed);if(o)l*=t.rubberSlope*(1-Math.min(1,Math.abs(c)/r))**2
;const d=(o?t.edgeSpring:t.spring)+Math.abs(l)*t.speedGain;if(l*c<0)l=Math.sign(l)*Math.min(Math.abs(l),d*Math.abs(c));const u=l+d*c;return e=>{const n=Math.max(0,e)/1e3,s=Math.exp(-d*n)
;const r=(c+u*n)*s,o=(l-d*u*n)*s;const f=Math.abs(r)*i<=t.stopPx&&Math.abs(o)*i<=t.stopPxPerSecond;return{position:f?a:a+r,velocity:f?0:o,done:f}}}return{settings:e,axis:a,samples:s,edge:i,advance:r,
target:o,riverTarget:c,spring:l}})();(async()=>{"use strict";if(window.waitForOldShell&&await window.waitForOldShell)return;async function e(e,t,n,a){for(const[s,i]of a.entries()){
const r=AbortSignal.timeout(i);const o=AbortSignal.any([n,r]);let c=0;try{o.throwIfAborted();const n=await fetch(e,{credentials:"same-origin",cache:"no-store",redirect:"error",headers:t,signal:o,
priority:"high"});c=n.status;if([502,503,504].includes(c)&&s+1<a.length){await(n.body?.cancel().catch(()=>{}));throw Error("transient")}if(!n.ok){const e=await n.json().catch(()=>null);return{
status:c,data:e}}return{status:c,data:await n.json()}}catch(e){if(n.aborted||navigator.onLine===false||s+1===a.length||c>=400&&![502,503,504].includes(c))throw e
;await new Promise(e=>setTimeout(e,240))}}}if(location.origin==="http://zwgcb.cn"){try{if(window.localStorage.length===0){location.replace("https://zwgcb.cn/api/update"+location.hash);return}}catch{}}
const t=location.origin==="https://zwgcb.cn"||["127.0.0.1","localhost"].includes(location.hostname);const n="zwgcb-account-device",a=(()=>{try{return window.localStorage}catch{return{getItem(){
throw Error("存储不可用")},setItem(){throw Error("存储不可用")},removeItem(){throw Error("存储不可用")}}}})();if(t){const e=document.querySelector("#view");if(e){e.textContent="正在打开记录本…"
;e.setAttribute("aria-busy","true")}}const s=e=>!!e&&typeof e.id==="string"&&/^[a-z0-9_-]{1,128}$/i.test(e.id)&&typeof e.username==="string"&&["admin","user"].includes(e.role);function i(){try{
const e=JSON.parse(a.getItem(n));return s(e)?e:null}catch{return null}}let r=false,o=false,c,l=0;const d=new AbortController;const u=document.getElementById("world-curtain");const f=()=>{
if(!u?.isConnected)return;u.remove();window.dispatchEvent(new Event("stream20:scene-ready"))};if(u&&t&&["","#home"].includes(location.hash)){u.hidden=false;d.signal.addEventListener("abort",f,{
once:true})}const p=await(async()=>{if(!t)return null;const u=i();try{const{status:t,data:f}=await e("/api/auth/me",{"x-journal-boot":"1"},d.signal,[4500]);if(t!==200&&t!==401)return i()
;const p=t===401?null:f.user;if(p!==null&&!s(p))return i();if(i()?.id!==u?.id){location.reload();r=true;return null}try{if(p)a.setItem(n,JSON.stringify(p));else a.removeItem(n)}catch{r=true}
if(t===200&&typeof f.claudeAllowed==="boolean"){c=f.claudeAllowed;if(!p&&c&&f.guestOpen===true)l=performance.now()+3e5}o=true;return p}catch{return i()}})();if(t){try{
const e=JSON.parse(a.getItem("zwgcb-ui"+(p?":"+p.id:""))||"{}");if(["dark","light"].includes(e.theme))document.documentElement.dataset.theme=e.theme;else delete document.documentElement.dataset.theme
}catch{}}const m=p?"journal-device:"+p.id:"";let h=null,y=null;async function g(){if(!m||!navigator.locks)return;await new Promise((e,t)=>{y=navigator.locks.request(m,{mode:"shared"
},()=>new Promise(t=>{h=t;e()}));y.catch(t)})}await g();if(t)document.querySelector("#view")?.removeAttribute("aria-busy");try{a.removeItem("zwgcb-ai");if(p)a.removeItem("zwgcb-ai:"+p.id)}catch{}
const v=p?":"+p.id:"";function w(){if(r||t&&p?.id!==i()?.id)throw Error("本机账号已变化，请刷新后继续。")}const b=e=>(e==="stream20-ui"?"zwgcb-ui":e.replace(/^stream20-/,"zwgcb-v20-"))+v;const k={
getItem:e=>a.getItem(b(e)),setItem:(e,t)=>{w();a.setItem(b(e),t)},removeItem:e=>{w();a.removeItem(b(e))}};if(t){window.addEventListener("storage",e=>{if(e.key!==n&&e.key!==null)return
;if(e.key===null||p?.id!==i()?.id||p?.role!==i()?.role){r=true;d.abort();document.querySelector("#view")?.replaceChildren();location.reload()}});window.addEventListener("pageshow",e=>{
if(e.persisted)location.reload()})}async function x(n,a){if(!t)throw Error("secure_site_required");w();const s=a!==undefined;const i=AbortSignal.any([n,d.signal]);i.throwIfAborted()
;if(!s&&!p&&performance.now()<l)return true;const r={"x-journal-owner":p?.id||"guest"};let o,c;if(s){const e=await fetch("/api/claude/redeem",{signal:AbortSignal.any([i,AbortSignal.timeout(1e4)]),
credentials:"same-origin",cache:"no-store",method:"POST",headers:{...r,"content-type":"application/json"},body:JSON.stringify({code:a})});o=e.status;c=await e.json()}else{
({status:o,data:c}=await e("/api/claude/access",r,i,[6500,11e3]))}i.throwIfAborted();w();if(o!==200)throw Error(c?.error?.code||"unavailable")
;if(c.accountId!==(p?.id??null)||typeof c.allowed!=="boolean")throw Error("identity_changed");return c.allowed}const I=o&&(c??await x(d.signal).catch(()=>false));function E(e){
const t="stream20-time-zone"
;const n=new Map([["","跟随设备"],["Asia/Singapore","新加坡"],["Asia/Shanghai","中国 · 北京时间"],["America/New_York","美国东部 · 纽约"],["America/Chicago","美国中部 · 芝加哥"],["America/Denver","美国山地 · 丹佛"],["America/Phoenix","美国亚利桑那 · 凤凰城"],["America/Los_Angeles","美国太平洋 · 洛杉矶"],["America/Anchorage","美国阿拉斯加 · 安克雷奇"],["Pacific/Honolulu","美国夏威夷 · 檀香山"]])
;const a=new Map;function s(e){if(!a.has(e))a.set(e,new Intl.DateTimeFormat("en-CA",{timeZone:e,hourCycle:"h23",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit"}))
;return a.get(e)}let i="";try{const a=e.getItem(t);if(a&&n.has(a)){s(a);i=a}}catch{}function r(a){if(!n.has(a))throw Error("请选择列表中的时区。");if(a)s(a);i=a;try{e.setItem(t,a);return true}catch{return false
}}const o=e=>String(e).padStart(2,"0");function c(e=Date.now(),t=i){const n=new Date(e);if(!t||!Number.isFinite(+n))return{date:n.getFullYear()+"-"+o(n.getMonth()+1)+"-"+o(n.getDate()),
clock:o(n.getHours())+":"+o(n.getMinutes())};const a={};for(const e of s(t).formatToParts(n))a[e.type]=e.value;return{date:a.year+"-"+a.month+"-"+a.day,clock:a.hour+":"+a.minute}}
function l(e=new Date){const{date:t,clock:n}=c(e);return{realDate:i?new Date(t+"T12:00"):e,realTime:n}}function d(e){const{date:t,clock:n}=c(e);return Date.parse(t+"T"+n+"Z")-Math.floor(e/6e4)*6e4}
function u(e){if(!i)return+new Date(e);const t=Date.parse(e+"Z");if(!Number.isFinite(t))return NaN;const n=d(t-864e5);const a=t-n;const s=d(a);if(s===n)return a;const r=t-s;return d(r)===s?r:a}
function f(e,t=Date.now()){const{date:n,clock:a}=c(t);return{date:n,clock:a,zone:i,offset:d(t)/6e4,selectedDate:e||n}}return{options:n,choose:r,parts:c,face:l,instant:u,offset:d,forAI:f,
get selected(){return i},get zone(){return i||Intl.DateTimeFormat().resolvedOptions().timeZone}}}const D={avoid:"最可能拖着不做的事",change:"最有可能做出改变的事",emotion:"最可能让我情绪起伏的",specific:"具体预测"};const O={
morning:"当天写",late:"当天写",eve:"前晚出题",chat:"聊天加入"};const M={hit:"对",miss:"落空",half:"一半"};const j=["焦虑","烦躁","委屈","失落","羞愧","愤怒","紧张","无力","不耐烦","兴奋","被认可","平静"]
;const C=["胸闷","肩颈紧","心跳快","胃里发紧","脸发热","坐不住","想逃开","没力气","呼吸浅","放松"];const T=["预测落空","不像自己","拖延","冲突","纠结","高光"];const q=["太累","忘了","不想面对","没时间","其他"]
;const L=["充实","好好","努力","认真","尽量","高效","顺利","不错","加油","开心","积极","争取","适当","多一点","少一点","状态好"];const N=["情绪最强的一刻","最不像自己的一刻","最有劲的一刻","别的时刻"];const _="review-archive/v1";const R=true
;const P=document.querySelector("meta[name=application-version]").content;const H="stream20-data-v1",z="stream20-drafts-v1";const B=e=>document.querySelector(e)
;const F=e=>String(e==null?"":e).replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[e]));const J=e=>String(e).padStart(2,"0");const U=window.StreamZone=E(k)
;if(U.selected)window.dispatchEvent(new Event("stream:zone"));const W=e=>e.getFullYear()+"-"+J(e.getMonth()+1)+"-"+J(e.getDate());const K=e=>U.parts(e).date;const V=e=>{
const t=e.split("-").map(Number);return new Date(t[0],t[1]-1,t[2])};const Y=e=>{const{date:t,clock:n}=U.parts(e);return n<"04:00"?$(t,-1):t};const $=(e,t)=>{const n=V(e);n.setDate(n.getDate()+t)
;return W(n)};const Z=e=>{const t=V(e);t.setDate(t.getDate()-(t.getDay()+6)%7);return W(t)};const G=e=>U.parts(e).clock;const X=e=>{const t=e.split("-");return+t[1]+"月"+ +t[2]+"日"};const Q=e=>{
const t=e.split("-");return t[1]+"·"+t[2]};const ee=e=>"周"+"日一二三四五六"[V(e).getDay()];const te=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7)
;const ne=e=>e==null?e:JSON.parse(JSON.stringify(e));const ae=e=>({date:e,preds:[],caps:[],evening:null,skip:null});const se=e=>ne(S.days[e])||ae(e)
;const ie=e=>String(e.sit||"").trim().replace(/(的时候|时候|时)$/,"");const re=e=>String(e.rea||"").trim().replace(/^(我可能会|可能会)/,"");const oe=(e,t)=>"在"+ie({sit:e})+"时，我可能会"+re({rea:t})
;const ce=e=>e&&e.text&&String(e.text).trim()||oe(e&&e.sit,e&&e.rea);const le=e=>typeof e==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(e)&&W(V(e))===e;const de=(e,t)=>{e=String(e||"")
;return e.length>t?e.slice(0,t)+"…":e};function ue(e,t,n){const a=t.split(".");if(a.some(e=>Object.hasOwn(Object.prototype,e)||e==="prototype"))return;let s=e;for(let e=0;e<a.length-1;e++){
if(s[a[e]]==null||typeof s[a[e]]!=="object")s[a[e]]={};s=s[a[e]]}s[a[a.length-1]]=n}function fe(e,t){return t.split(".").reduce((e,t)=>e==null?undefined:e[t],e)}let pe=null;function me(e){
const t=B("#toast");t.textContent=e;t.hidden=false;clearTimeout(pe);pe=setTimeout(()=>{t.hidden=true},3200)}function he(e){const t=e&&e.code;if(t==="quota_exceeded")return"存储空间已满，暂时无法保存。"
;if(t==="revoked"||t==="not_granted")return"这个页面暂时不能保存了，刷新试试。";if(t==="invalid_argument")return"这次没存上：当前身份没有写入权限。";return"这次没存上，网络恢复后再点一次保存。"}let S={days:{},hyps:{},weeks:{},events:{},archives:{},
meta:{}};const ye=["days","hyps","weeks","events","archives","meta"];let ge="init";let ve=false,we=false,be=false;let ke="home";let xe=Y();let Se=null;let Ie={open:new Set,disclosureSeen:new Set,
skipOpen:false,logOpen:null,hypOpen:null,hypNew:false,copy:null,fresh:null,weekKey:null,arcDel:null,cal:false,calMonth:null,moreMonth:null,moreDay:null,syncEdit:false,syncErr:null,syncOff:false,
syncChecking:false};let Ee={};let De=null;let Oe=null;let Me=Promise.resolve();const Ae="stream20-idb-primary",je="stream20-del";const Ce=(e=p)=>e?"zwgcb-v20-u-"+e.id:"zwgcb-v20"
;const Te=()=>p?"zwgcb-u-"+p.id:"zwgcb";const qe="另一个页面已更新记录，请保留输入，刷新后重试。";const Le={db:null,persistent:"未申请",notice:"",active:"base",epoch:0,del:{},inputs:{},pending:new Set,errors:new Set}
;const Ne=(e,t)=>JSON.stringify(e)===JSON.stringify(t);function _e(){return Object.fromEntries(ye.map(e=>[e,Object.create(null)]))}
const Re=[z,...["plan-drafts","interrupt-draft","quick-draft","flow-draft","design-draft","inputs"].map(e=>"stream20-"+e)];const Pe=(e,t)=>e==="base"?t:[e,t];const He=(e,t,n)=>e==="base"?[t,n]:[e,t,n]
;const ze=e=>e==="base"?"docs":"editions";const Be=()=>({format:20,active:"base",rev:0,epoch:0,list:{base:{label:"最初的记录",created:Date.now()}}});const Fe=()=>{throw Error("记录结构无法确认，已暂停写入。")}
;const Je=e=>{if(![20,21].includes(e?.format)||!e.list?.[e.active]||!Number.isSafeInteger(e.rev)||!Number.isSafeInteger(e.epoch))Fe()};const Ue=(e,t)=>{w();Je(e)
;if(e.active!==Le.active||e.epoch!==Le.epoch||t&&e.rev!==t.rev)throw Error(qe)};const We=()=>b("stream20-pending-"+Le.epoch);let Ke;function Ve(){if(typeof Ut==="function"&&ve)Ut()
;if(!navigator.locks)return;const e=Le.errors.size||pi.size||wc.dirty||Le.pending.size;if(e&&!Ke){const e=new Promise(e=>Ke=e);navigator.locks.request(We(),{mode:"shared"},()=>e).catch(()=>{Ke=null})
}else if(!e&&Ke){Ke();Ke=null}}async function Ye(){if(navigator.locks&&!await navigator.locks.request(We(),{ifAvailable:true},e=>!!e))throw Error("另一页还有未保存的输入，请先完成保存或撤销，稍后重试。")}function $e(e){
Le.pending.add(e);Ve();const t=()=>{Le.pending.delete(e);Ve()};e.then(()=>{t();if(typeof Tt!=="undefined")Tt.schedule()},t);return e}function Ze(e=p){return new Promise((t,n)=>{
const a=indexedDB.open(Ce(e),1);let s=false;a.onupgradeneeded=()=>{for(const e of["docs","control","editions"])a.result.createObjectStore(e)};a.onblocked=()=>{s=true;n(Error("blocked"))}
;a.onerror=()=>n(a.error);a.onsuccess=()=>{const e=a.result;if(s)return e.close();e.onversionchange=()=>e.close();t(e)}})}async function Ge(){if(ge!=="idb"||!Le.db||d.signal.aborted)return false
;const e=Le.db;try{e.transaction("control","readonly");return false}catch(e){if(e.name!=="InvalidStateError")return false}const t=await new Promise((e,t)=>{const n=indexedDB.open(Ce(),1);let a=false
;n.onblocked=()=>{a=true;t(Error("blocked"))};n.onupgradeneeded=()=>n.transaction.abort();n.onerror=()=>t(n.error);n.onsuccess=()=>a?n.result.close():e(n.result)});try{
const n=await Xe(t.transaction("control","readonly").objectStore("control").get("primary"));Ue(n)
;if(d.signal.aborted||n.list[n.active].created!==Le.marker.list[Le.active].created||e!==Le.db)return false;t.onversionchange=()=>t.close();Le.db=t;return true}finally{if(Le.db!==t)t.close()}}
const Xe=e=>new Promise((t,n)=>{e.onsuccess=()=>t(e.result);e.onerror=()=>n(e.error)});async function Qe(e,t,n){w();const a=Le.db.transaction(e,t?"readwrite":"readonly",t?{durability:"strict"
}:undefined);const s=new Promise((e,t)=>{a.oncomplete=()=>e();a.onabort=()=>t(a.error||Error("写入中止"))});s.catch(()=>{});try{const e=a.objectStore("control");const i=await Xe(e.get("primary"))
;const r=await n(a,e,i);if(t)w();await s;return r}catch(e){try{a.abort()}catch{}await s.catch(()=>{});throw e}}function et(e,t,n,a){const s=e.objectStore(ze(n))
;for(const e of ye)for(const[t,i]of Object.entries(a.cols[e]))s.put(i,He(n,e,t));for(const e of["del","drafts"])t.put(a[e],Pe(n,e))}async function tt(e,t,n){
const a=e.objectStore(ze(n)),s=n==="base"?undefined:IDBKeyRange.bound([n],[n,[]]);const[i,r,o,c]=await Promise.all([a.getAllKeys(s),a.getAll(s),t.get(Pe(n,"del")),t.get(Pe(n,"drafts"))].map(Xe))
;const l=_e();if(!o||!c||i.length!==r.length)Fe();i.forEach((e,t)=>{const[a,s]=e.slice(-2);if(!ye.includes(a)||typeof s!=="string"||e.length!==(n==="base"?2:3))Fe();l[a][s]=r[t]});return{cols:l,del:o,
drafts:c}}const nt=["zwgcb-data-v1","zwgcb-del","zwgcb-drafts-v1","zwgcb-idb-primary"];const at=()=>nt.map(e=>k.getItem(e));const st=e=>e&&typeof e==="object"&&!Array.isArray(e)
;function it(e,t={},n={}){const a=_e();if(!st(e)||Object.keys(e).some(e=>!ye.includes(e)&&!["app","savedAt","exportedAt"].includes(e))||!st(t)||!st(n))Fe();for(const[e,n]of Object.entries(t)){
if(!ye.includes(e.split("/")[0])||!Number.isSafeInteger(n)||n<=0)Fe()}for(const n of ye){if(n in e&&!st(e[n]))Fe();for(const[s,i]of Object.entries(e[n]||{})){
if(!s||Object.hasOwn(Object.prototype,s)||!st(i)&&!(n==="meta"&&s==="tlcats"&&Array.isArray(i)))Fe();if(t[n+"/"+s]&&t[n+"/"+s]>=(i._t||s==="tlcats"&&e[n].tlcatsUpdated?._t||0))continue
;delete t[n+"/"+s];a[n][s]=i}}const s=a.meta["checklist:v1"]
;if(s?.schema!==undefined&&s.schema!==2||s?.trip?.version!==undefined&&s.trip.version!==19||s?.outing?.version!==undefined&&s.outing.version!==19||a.meta.planning?.version!==undefined&&a.meta.planning.version!==1)Fe()
;for(const[e,s]of Object.entries(n)){if(!e.startsWith("chat:"))continue;if(t["meta/"+e]){delete n[e];continue}if(!s?.doc)continue;const i=a.meta[e],r=s.doc
;if("chat:"+r.id!==e||!Array.isArray(r.messages))Fe();if(!i||r.updated>=i.updated)a.meta[e]=r;delete s.doc;if(!s.input&&!s.attachment&&!s.reply)delete n[e]}const i=Object.keys(n).length?{[z]:n}:{}
;const r={cols:a,del:t,drafts:i};lt(r);return r}function rt(e){return it(JSON.parse(e??"{}"),JSON.parse(k.getItem(je)??"{}"),JSON.parse(k.getItem(z)??"{}"))}function ot(){return new Promise((e,t)=>{
const n=indexedDB.open(Te(),1);let a=false,s=false;n.onupgradeneeded=e=>{a=e.oldVersion===0;n.transaction.abort()};n.onerror=s=>{s.preventDefault();a?e(null):t(n.error)};n.onblocked=()=>{s=true
;t(Error("blocked"))};n.onsuccess=()=>{const a=n.result;if(s)return a.close();try{const n=a.transaction(["docs","control"],"readonly"),s=n.objectStore("control"),i=n.objectStore("docs")
;const r=s.get("primary"),o=s.get("accountKeys"),c=i.getAllKeys(),l=i.getAll();n.onabort=()=>{a.close();t(n.error||Error("旧库读取中止"))};n.oncomplete=()=>{a.close();try{const t=_e()
;if(!r.result&&c.result.length)Fe();if(r.result&&(!st(r.result)||r.result.format!==undefined))Fe();for(const[e,n]of c.result.entries()){
if(!Array.isArray(n)||n.length!==2||!ye.includes(n[0])||typeof n[1]!=="string")Fe();t[n[0]][n[1]]=l.result[e]}e({rows:t,primary:!!r.result,keys:o.result,hash:r.result?.hash})}catch(e){t(e)}}}catch(e){
a.close();t(e)}}})}function ct(e,t){const[n,a,s,i]=e;if(i==="1"&&!t?.primary)Fe();return it(t?.primary?t.rows:JSON.parse(n??"{}"),JSON.parse(a??"{}"),JSON.parse(s??"{}"))}function lt(e){
const{cols:t,drafts:n}=e;const a=n[z]||{};for(const e in a)if(e.startsWith("event:")&&!/^event:new(?:\||$)/.test(e)&&!t.events[e.slice(6)])delete a[e];const s=n["stream20-design-draft"]
;if(s?.sources?.some(({type:e,id:n})=>{if(e==="day"){const e=t.days[n.slice(0,10)]?.evening;return!e||(e.sourceId||n.slice(0,10))!==n}return!t[e==="hyp"?"hyps":"events"][n]}))dt(s)}function dt(e){
if(!e.id&&!e.customName)e.name="";e.sources=[];delete e.basis;e.removed=true}async function ut(e,n){const a=await Qe("control",false,(e,t,n)=>!!n);Le.foundPrimary=a;let s,i,r;if(!a){if(e)Fe();i=at()
;s=t?await ot():null;if(n!==null&&s?.primary)Fe();r=n!==null?rt(n):ct(i,s)}return Qe(["control","docs","editions"],true,async(e,t,a)=>{if(a){Le.foundPrimary=true;Je(a);return{m:a,
snap:await tt(e,t,a.active)}}if(!r||await Xe(e.objectStore("docs").count())||await Xe(e.objectStore("editions").count()))Fe();a=Be()
;if(s?.primary||i.some(e=>e!==null))a.previous=s?.primary?"idb":"local";if(p&&s?.keys&&!await Xe(t.get("accountKeys"))){const{dek:e,mack:n}=s.keys
;if(e?.extractable!==false||n?.extractable!==false||e.algorithm.name!=="AES-GCM"||n.algorithm.name!=="HMAC")Fe();t.put({dek:e,mack:n},"accountKeys")}et(e,t,"base",r);const o=await tt(e,t,"base")
;if(!ft(r,o)||n!==k.getItem(H)||!Ne(i,at()))Fe();t.put(a,"primary");return{m:a,snap:o,migrated:true}})}function ft(e,t){
return Ne(e.del,t.del)&&Ne(e.drafts,t.drafts)&&ye.every(n=>Object.keys(e.cols[n]).length===Object.keys(t.cols[n]).length&&Object.entries(e.cols[n]).every(([e,a])=>Ne(a,t.cols[n][e])))}function pt(e){
if(e===null&&ge==="local"&&Le.local!==null)Fe();const t=JSON.parse(e??"{}");if(!t?._local)return{m:Be(),snap:rt(e),other:{}};const{m:n,del:a,drafts:s,other:i}=t._local;Je(n)
;if(!a||!s||!i||ye.some(e=>!t[e]||typeof t[e]!=="object"||Array.isArray(t[e])))Fe();return{m:n,other:i,snap:{cols:Object.fromEntries(ye.map(e=>[e,t[e]])),del:a,drafts:s}}}function mt(e){
if(!navigator.locks)throw Error("浏览器无法保护多个页面的写入，已暂停保存。");return navigator.locks.request(b("stream20-local"),()=>{const t=k.getItem(H);if(k.getItem(Ae)==="1"||t!==Le.local)throw Error(qe);const n=pt(t)
;Ue(n.m);const a=e(n);const{snap:{cols:s,del:i,drafts:r},m:o,other:c}=n,l=JSON.stringify({...s,_local:{m:o,del:i,drafts:r,other:c}});k.setItem(H,l);Le.local=l;return a})}async function ht(){
let e=true,t,n;try{w();e=k.getItem(Ae)==="1";t=k.getItem(H);if(!e&&t&&JSON.parse(t)?._local)throw Error("local");Le.db=await Ze();n=await ut(e,t);ge="idb";try{k.setItem(Ae,"1")
;if(n.m.previous)Le.notice="已从原版本独立转入记录。旧版原件保留，后续两边各自保存。";if(t!==null)Le.notice="发现独立的旧快照。已隔离，未覆盖本机记录。"}catch{Le.notice="浏览器未能保存主库识别标志。请先备份。"}}catch(a){const s=!!Le.db;Le.db?.close();Le.db=null
;if(e||s||r||a.name==="VersionError"||a.message==="blocked"){Le.notice="本机数据库暂时打不开。请关闭其他页面并刷新重试。请保留浏览器数据，也可以在新环境恢复备份。";render();return}try{w();if(!navigator.locks)Fe();if(t===null){
await navigator.locks.request(b("stream20-local"),()=>{if(k.getItem(Ae)==="1")Fe();t=k.getItem(H);if(t!==null)return;const e=ct(at(),null),n=Be();t=JSON.stringify({...e.cols,_local:{m:n,del:e.del,
drafts:e.drafts,other:{}}});k.setItem(H,t)})}n=pt(t);Le.local=t;ge="local";Le.notice="正在使用容量较小的本机备用存储。建议尽早备份。"}catch{Le.notice="旧格式记录无法读取。原数据已保留，暂未开放写入，请检查浏览器存储后重试。";render();return}}w()
;const{snap:a,m:s}=n;S=a.cols;Object.assign(Le,{active:s.active,epoch:s.epoch,del:a.del,inputs:a.drafts,marker:s});Ee=ne(Le.inputs[z]||{});Ht=ne(Ee);const i=Le.inputs["stream20-inputs"]
;if(i?.hypNew)Ie.hypNew=ne(i.hypNew);if(i?.hypOpen&&S.hyps[i.hypOpen.id]){Ie.hypOpen=ne(i.hypOpen);Ie.hypFilter="all"}document.dispatchEvent(new Event("stream20:loaded"));ve=true;refresh();await On()}
function yt(e){Ue(e);if(e.privacy!==Le.marker.privacy)throw Error(qe)}function gt(e,t){if(!ve||!Re.includes(e))throw Error("草稿暂不可用");const n=Le.failedInputs?.has(e)?Le.failedInputs.get(e):Le.inputs[e]
;if(Ne(n,t)&&!Le.errors.has(e))return;const a=(a,s,i)=>{yt(a);if(!Ne(s[e],n)&&!Ne(s[e],t)){if(t===undefined)return;throw Error(qe)}if(t===undefined)delete s[e];else s[e]=t;a.rev++;if(i){
i.put(s,Pe(Le.active,"drafts"));i.put(a,"primary")}};const s=ge==="idb"?Qe("control",true,async(e,t,n)=>a(n,await Xe(t.get(Pe(Le.active,"drafts"))),t)):mt(({m:e,snap:t})=>a(e,t.drafts))
;if(t===undefined)delete Le.inputs[e];else Le.inputs[e]=t;$e(s.then(()=>{Le.errors.delete(e);Le.failedInputs?.delete(e)},t=>{Le.inputConflict=t.message===qe;Le.errors.add(e);Le.failedInputs??=new Map
;if(!Le.failedInputs.has(e))Le.failedInputs.set(e,n)}))}const vt={getItem:e=>JSON.stringify(Le.inputs[e]??null),setItem:(e,t)=>gt(e,JSON.parse(t)),removeItem:e=>gt(e,undefined)}
;function wt(e,t,n,a,s){const i=[],r=Date.now();e.forEach(([e,a,s],o)=>{if(s===undefined){n[e+"/"+a]=r;if(e==="events"||e==="hyps")i.push({type:e==="events"?"event":"hyp",id:a})
;if(e==="meta"&&a.startsWith("chat:"))i.push({type:"chat",id:a.slice(5)})}else delete n[e+"/"+a];if(e==="days"&&t[o]?.caps?.length){const e=new Set((s?.caps||[]).map(e=>e.id))
;for(const n of t[o].caps)if(!e.has(n.id))i.push({type:"cap",id:a+"|"+n.id})}if(e==="days"&&t[o]?.evening&&!s?.evening){const e=t[o].evening.sourceId||a;n["review/"+e]=r;i.push({type:"day",id:e})}})
;if(i.length){s.privacy=(s.privacy||0)+1;for(const{type:e,id:t}of i){const n=a[z]||{},s=a["stream20-design-draft"],i=a["stream20-inputs"];if(e==="event")delete n["event:"+t]
;if(e==="chat")delete n["chat:"+t];if(e==="cap"){delete n["capture:"+t];delete n["event:new|"+t];if(t.slice(11).startsWith("world-"))delete n["world:"+t.slice(17)]}
if(e==="day")for(const e of["evening:","min:"])delete n[e+t.slice(0,10)];if(e==="hyp"&&i?.hypOpen?.id===t)delete i.hypOpen;if(s?.sources?.some(n=>n.type===e&&n.id===t))dt(s)}}return i}
function bt(e,t,n=[],a=[]){if(!ve)throw Error("本机记录未打开。");const s=a.map(([e,t])=>[e,t,Le.inputs[e]]);const i=Le.active,r=e.map(([e,n],a)=>[e,n,t[a]]).concat(n);const o=(n,a,o,c,l)=>{Ue(n)
;r.forEach(([e,t,n],s)=>{if(!Ne(n,c[s])||Le.del[e+"/"+t]!==a[e+"/"+t])throw Error(qe)});for(const[e,t,n]of s){if(e==="stream20-design-draft"&&o[e]?.token!==n?.token)continue
;if(!Ne(o[e],n)&&!(Le.failedInputs?.has(e)&&Ne(o[e],Le.failedInputs.get(e))))throw Error(qe);if(t&&o[e])delete o[e][t];else if(!t)delete o[e]}const d=wt(e,t,a,o,n)
;if(Ie.hypSaving&&o["stream20-inputs"]&&Ne(o["stream20-inputs"],Le.inputs["stream20-inputs"])){const n=o["stream20-inputs"];if(n.hypOpen&&e.some(([e,t])=>e==="hyps"&&t===n.hypOpen.id))delete n.hypOpen
;if(n.hypNew&&e.some(([e],n)=>e==="hyps"&&!t[n]))delete n.hypNew;if(!n.hypNew&&!n.hypOpen)delete o["stream20-inputs"]}
if(e.some(([e,t,n])=>e==="meta"&&t==="planning"&&n?.flowVersion||e==="days"&&[...n?.tl||[],...n?.tlShort||[]].some(e=>e.budget||e.actualPlace||e.linkLog)))n.format=21;n.rev++
;n.list[i].changed=Date.now();l(d);return{del:a,d:o,m:n,removed:d}};const c=ge==="idb"?Qe(["control",ze(i)],true,async(t,n,a)=>{const c=t.objectStore(ze(i))
;const[l,d,...u]=await Promise.all([n.get(Pe(i,"del")),n.get(Pe(i,"drafts")),...r.map(([e,t])=>c.get(He(i,e,t)))].map(Xe));return o(a,l,d,u,t=>{for(const[t,n,a]of e){const e=He(i,t,n)
;if(a===undefined)c.delete(e);else c.put(a,e)}n.put(l,Pe(i,"del"));if(t.length||s.length||Ie.hypSaving)n.put(d,Pe(i,"drafts"));n.put(a,"primary")})
}):mt(({m:t,snap:n})=>o(t,n.del,n.drafts,r.map(([e,t])=>n.cols[e][t]),()=>{for(const[t,a,s]of e){if(s===undefined)delete n.cols[t][a];else n.cols[t][a]=s}}))
;return $e(c.then(({del:t,d:n,m:a,removed:i})=>{Le.writeError=null;for(const[n,a]of e){const e=n+"/"+a;if(t[e])Le.del[e]=t[e];else delete Le.del[e]}if(Ie.hypSaving&&!n["stream20-inputs"]){
delete Le.inputs["stream20-inputs"];Le.errors.delete("stream20-inputs");Le.failedInputs?.delete("stream20-inputs")}for(const[e,,t]of s)if(Le.inputs[e]===t){
if(e in n)Le.inputs[e]=n[e];else delete Le.inputs[e];Le.errors.delete(e);Le.failedInputs?.delete(e)}if(i.length){for(const e of[z,"stream20-design-draft","stream20-inputs"]){
if(e in n)Le.inputs[e]=n[e];else delete Le.inputs[e]}for(const{type:e,id:t}of i)if(e==="cap"&&t.slice(11).startsWith("world-")){const e="world:"+t.slice(17);delete Ee[e];delete Ht[e]}
Le.marker.privacy=a.privacy}Le.marker.list=a.list},e=>{Le.writeError=e.message||"write";throw e}))}async function kt(e=Le.active){w();if(!ve||xt())throw Error("请等当前回复和记录保存完成后重试。");Cs()
;if(wc.dirty)await Ac();while(Le.pending.size)await Promise.all([...Le.pending]);await Ye()
;if(xt()||Le.errors.size||pi.size||Ie.reviewSaving||Ie.hypSaving||mo.busy||!Dn)throw Error("还有未完成的保存，请先处理或重试。");if(ge==="local"){const t=k.getItem(H);if(t!==Le.local)throw Error(qe)
;const{m:n,snap:a,other:s}=pt(t);Ue(n);return{m:n,snap:e===n.active?a:s[e],created:(new Date).toISOString()}}return Qe(["control",ze(e)],false,async(t,n,a)=>{Ue(a);const s=(new Date).toISOString()
;return{m:a,snap:await tt(t,n,e),created:s}})}function xt(){return typeof ai!=="undefined"&&(ai.request||ai.hypRequest)||typeof chat!=="undefined"&&(chat.request||chat.busy?.size||chat.queues?.size)}
async function St(){try{Le.persistent=navigator.storage?.persist?await navigator.storage.persist()?"已获准":"未获准":"浏览器不支持"}catch{Le.persistent="未获准"}const e=B("#disk-persist")
;if(e)e.textContent=Le.persistent}function It(){const e=ye.reduce((e,t)=>e+Object.keys(S[t]).length,0)
;return'<div id="disk-info"><p>本机存储：'+(ge==="idb"?"IndexedDB":"localStorage")+" · "+e+' 份文档</p><p class="fine">持久存储：<span id="disk-persist">'+Le.persistent+"</span></p>"+Hn()+(Le.notice?'<p class="warn">'+F(Le.notice)+"</p>":"")+"</div>"
}const Et=(()=>{const e=["days","hyps","weeks","events","archives","meta"];const t=Object.entries,n=Object.values,a=Object.keys,s=Object.hasOwn;const i=e=>!!e&&typeof e==="object"&&!Array.isArray(e)
;const r=e=>typeof e==="string",o=e=>r(e)&&!!e.trim();const c=e=>Number.isSafeInteger(e)&&e>=0&&e<Number.MAX_SAFE_INTEGER;const l=(e,t="记录结构")=>{if(!e)throw Error(t+"无法通过核对。请保留原文件，检查来源版本或换一份完整备份。")}
;const d=(e,t)=>{l(Array.isArray(e),t);return e};const u=(e,t)=>d(e,t).every(r);const f=(e,t,n)=>l(i(e)&&a(e).every(e=>t.includes(e)),n||"字段或版本")
;const p=e=>r(e)&&/^[1-9]\d{3}-\d{2}-\d{2}$/.test(e)&&Number.isFinite(Date.parse(e))&&new Date(e).toISOString().slice(0,10)===e;const m=e=>l(p(e),"记录日期")
;const h=e=>l(r(e)&&/^\d{4}-\d\d-\d\dT(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d{1,3})?)?(?:Z|[+-]\d\d:\d\d)$/.test(e)&&p(e.slice(0,10))&&Number.isFinite(Date.parse(e)),"时间戳")
;const y=e=>r(e)&&/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(e);const g=new Set;const v=e=>{if(e===undefined||g.has(e))return;l(o(e)&&e.length<=128,"计时时区");try{new Intl.DateTimeFormat("zh-CN",{timeZone:e})
}catch{l(false,"计时时区")}g.add(e)};const w=e=>o(e)&&e.length<=256&&!/[\s"'<>\\\x00-\x1f]/.test(e)&&!s(Object.prototype,e)&&e!=="prototype";const b=e=>l(w(e),"记录编号");const k=(e,t,n)=>{b(t)
;l(!e.has(t),n+"编号重复，");e.add(t)};function x(e,t,n=false){const a=new Map;for(const s of d(e,t)){b(s?.id);l(!a.has(s.id),t+"编号重复，");if(n)l(o(s.name),t+"名称");a.set(s.id,s)}return a}
const I=(e,t,n)=>l(e.has(t),n+"关联");const E=(e,t)=>l(u(e,t)&&new Set(e).size===e.length,t);const D=/<(?:div class="(?:hmeta|hs)"|span class="(?:hno|pre|st (?:test|revised))"|br|\/div|\/span)>/g
;function O(e,t=0){l(t<=48,"嵌套层数");if(e===null||typeof e==="boolean")return;if(r(e)){l(e.length<=8*1024*1024,"单段文字长度");return}if(typeof e==="number"){
l(Number.isFinite(e)&&Math.abs(e)<=Number.MAX_SAFE_INTEGER,"数值");return}if(Array.isArray(e)){l(e.length<=2e5,"列表长度");for(const n of e)O(n,t+1);return}l(i(e),"字段类型");for(const n of a(e)){
l(!s(Object.prototype,n)&&n!=="prototype"&&n.length<=4096&&!/[\x00-\x1f<>]/.test(n),"字段名称");const a=e[n];if(n==="line")l(r(a)&&!a.replace(D,"").includes("<"),"复盘显示格式");if(n==="_t")l(c(a),"更新时间")
;if(n==="id"&&r(a))l(!/["'<>\\\x00-\x1f]/.test(a),"编号");if(n==="inten")l(a===""||c(a)&&a<=5,"情绪强度");O(a,t+1)}}function M(e,t=false){f(e,["review","preds","caps","hyps","timeline"],"聊天所选材料")
;if(e.review!=null||t)l(r(e.review),"材料文字");if(e.timeline!=null)l(u(e.timeline,"时序材料"),"时序材料");for(const a of d(t?e.preds:e.preds??[],"预测材料")){f(a,["text","result","actual"],"预测材料")
;l(n(a).every(r),"预测材料")}for(const n of d(t?e.caps:e.caps??[],"随手记材料")){f(n,["time","fact","emos","inten","quote","care"],"随手记材料");if(n.emos!=null)l(u(n.emos,"随手记材料"),"随手记材料")
;for(const e of["time","fact","quote","care"])if(e in n)l(r(n[e]),"随手记材料")}for(const n of d(t?e.hyps:e.hyps??[],"假设材料")){f(n,["no","text","sup","con"],"假设材料")
;l(r(n.text)&&c(n.no)&&["sup","con"].every(e=>!(e in n)||c(n[e])),"假设材料")}}function j(e){f(e,["date","materials"],"聊天附件");m(e.date);if(e.materials!==undefined)M(e.materials)}function C(e){h(e.updated)
;l(o(e.text)&&e.text.length<=180&&["目标","困惑","认知变化","行为规律","其他"].includes(e.category),"长期记忆");if(e.source!==undefined)T(e.source,true);if(e.auto!==undefined)l(e.auto===true&&e.source,"自动记忆来源")
;if(e.sourceDate!==undefined)m(e.sourceDate);if(e.sourceOffset!==undefined)l(c(e.sourceOffset)&&e.source,"记忆原句位置");if(e.topic!==undefined)l(o(e.topic)&&e.topic.length<=24,"记忆主题")
;if(e.aliases!==undefined)l(u(e.aliases,"主题搜索词")&&e.aliases.length<=6&&e.aliases.every(e=>o(e)&&e.length<=20),"主题搜索词")}function T(e,t=false){f(e,["kind","key","index","stamp"],"记忆来源")
;l(["user","assistant","saved","review","capture","week","event","explore"].includes(e.kind)&&c(e.index)&&r(e.stamp)&&/^[a-z0-9]{1,7}$/.test(e.stamp),"记忆位置")
;if(t)l(["user","review","capture","week","event","explore"].includes(e.kind),"记忆原文");if(["review","capture","week","explore"].includes(e.kind))m(e.key);else b(e.key)}function q(e,chat=false,t=false){
f(e,["id","state","previous","version","contributors","lastFailure","stopReason",...chat?["base","hyps","refs"]:[]],"回复恢复字段");b(e.id)
;l(["unknown","ok","failed","partial","stopped"].includes(e.state),"回复状态");if(e.refs!==undefined){l(d(e.refs,"记忆来源").length<=11,"记忆来源数量");for(const t of e.refs)T(t)}if(e.base!=null)b(e.base)
;for(const t of["version","lastFailure"])if(e[t]!=null)b(e[t]);if(e.stopReason!=null)l(r(e.stopReason),"回复结束原因");if(e.contributors!=null){l(d(e.contributors,"续写请求").length<=29,"续写请求数量")
;e.contributors.forEach(b)}if(e.previous!=null){l(!t,"嵌套原回答");if(!r(e.previous)){const t=e.previous;f(t,["text","generation","stopReason",...chat?["at","cards"]:[]],"原回答")
;l(r(t.text)&&(!t.stopReason||r(t.stopReason)),"原回答内容");if(t.at!=null)h(t.at);q(t.generation,chat,true);if(t.cards!=null)_(t.cards)}}for(const t of d(e.hyps??[],"原假设")){f(t,["no","text"],"原假设")
;l(c(t.no)&&r(t.text),"原假设")}}function L(e,chat=false){
f(e,chat?["role","content","at","ctx","partial","stopReason","generation","sourceId","noRecall","timeRef"]:["role","content","stopReason","partial","generation","timeRef"],"对话字段")
;l(["user","assistant"].includes(e.role)&&r(e.content),"对话文字及角色");if(e.at!=null)h(e.at);if(e.timeRef!==undefined){const t=e.timeRef;f(t,["date","clock","zone","offset"],"提问参考时间");m(t.date)
;l(e.role==="user"&&y(t.clock)&&r(t.zone)&&/^[A-Za-z_/]*$/.test(t.zone)&&t.zone.length<=64&&Number.isInteger(t.offset)&&t.offset>=-720&&t.offset<=840,"提问参考时间")}
if(e.noRecall!==undefined)l(e.role==="user"&&e.noRecall===true,"跳过记忆");if(e.sourceId!=null){l(e.role==="user","来源问题");b(e.sourceId)}if(e.ctx!=null){l(e.role==="user","聊天材料归属");j(e.ctx)}
if(e.generation!=null){l(e.role==="assistant","回复归属");q(e.generation,chat)}if(e.partial!=null)l(typeof e.partial==="boolean","回复完成状态");if(e.stopReason!=null)l(r(e.stopReason),"回复结束原因")}
function N(e,t){f(t,["id","title","created","updated","messages","cards","sources","_t"],"聊天记录字段");b(t.id);l(e==="chat:"+t.id&&r(t.title),"聊天标题和编号");h(t.created);h(t.updated)
;for(const e of d(t.messages,"聊天消息"))L(e,true);if(t.cards!=null)_(t.cards,t.messages);if(t.sources!=null){const e=new Map,n=new Set;for(const n of t.messages)if(n.sourceId){
l(!e.has(n.sourceId),"来源问题编号");e.set(n.sourceId,n.content)}for(const a of x(t.sources,"聊天历史来源").values()){
f(a,["id","questionId","question","answer","state","at","request","version","stopReason","links"],"聊天历史来源");b(a.questionId);l(o(a.answer)&&o(a.question)&&e.get(a.questionId)===a.question,"来源问题与回答")
;l(["ok","stopped","partial","unknown"].includes(a.state),"来源完成状态");if(a.at!=null)h(a.at);if(a.stopReason!=null)l(r(a.stopReason),"来源停止原因");if(a.request!=null||a.version!=null){b(a.request)
;b(a.version)}l(d(a.links,"来源引用").length>0,"来源引用");for(const e of a.links){f(e,["type","id","slot","operation","hypId","linkedAt"],"来源卡片")
;l(["hyp","pred","ev"].includes(e.type)&&[0,1].includes(e.slot),"来源卡片位置");b(e.id);if(e.linkedAt!=null)h(e.linkedAt);if(e.type==="ev"){b(e.hypId);if(e.operation!=null)b(e.operation)
}else l(e.hypId==null&&e.operation==null,"来源卡片类型");const t=JSON.stringify([e.type,e.id,e.operation]);l(!n.has(t),"来源引用重复");n.add(t)}}}}function _(e,n){l(i(e),"聊天卡片");for(const[a,s]of t(e)){
f(s,["type","text","status","existing","ref","undoUntil","replaced","operation","kind","date","source"],"聊天卡片字段")
;l(/^(?:0|[1-9]\d*):[012]$/.test(a)&&(!n||n[a.split(":")[0]]?.role==="assistant"),"聊天卡片来源");l(["hyp","pred","ev","plan"].includes(s.type)&&["added","undone"].includes(s.status)&&r(s.text),"聊天卡片类型")
;if(s.source!=null)l(r(s.source),"卡片原文");if(s.operation!=null){l(s.type==="ev"&&["sup","con"].includes(s.kind)&&!s.existing,"证据写入");b(s.operation);m(s.date)}
if(s.existing!=null)l(typeof s.existing==="boolean","已有卡片标志");if(s.undoUntil!=null)l(c(s.undoUntil),"卡片时间");const e=s.ref;if(s.replaced!=null){l(s.type==="plan","替换的时段")
;for(const e of x(s.replaced,"原时间计划").values())l(y(e.start)&&(y(e.end)||e.end==="24:00")&&e.start<e.end,"原时间计划")}if(!e&&s.status==="undone")continue;if(s.type==="plan"){f(e,["date","ids"],"计划卡片")
;m(e.date);E(e.ids,"计划卡片时段");e.ids.forEach(b)}else if(s.type==="pred"){f(e,["date","id"],"预测卡片");m(e.date);b(e.id)}else{f(e,["id","no","hypId"],"假设或证据卡片");b(e.id);l(c(e.no)&&e.no>0,"假设编号")
;if(s.type==="ev")b(e.hypId)}}}function R(e){f(e,["summary","explores"],"当天 AI 记录");if(e.summary!=null){const t=e.summary;f(t,["text","at","model","stopReason","stopped","generation"],"当天总结")
;if(t.generation!=null)q(t.generation);l(r(t.text)&&(t.model==null||r(t.model))&&(t.stopReason==null||r(t.stopReason))&&(t.stopped==null||typeof t.stopped==="boolean"),"当天总结");h(t.at)}
for(const t of x(e.explores||[],"探索记录").values()){f(t,["id","at","model","messages"],"探索字段");h(t.at);if(t.model!=null)l(r(t.model),"探索模型");for(const e of d(t.messages,"探索消息"))L(e)}}function P(e,t){
m(e.slice("ai-explore:".length));f(t,["id","messages","input","materials","selection","contextSummary","model"],"探索草稿");if(t.id!=null)b(t.id);for(const e of d(t.messages||[],"探索草稿"))L(e)
;for(const e of["input","contextSummary","model"])if(t[e]!=null)l(r(t[e]),"探索文字");if(t.materials!=null)M(t.materials,true);if(t.selection!=null){
f(t.selection,["review","preds","caps","events","archives","hyps","timeline"],"探索材料选择");l(n(t.selection).every(e=>typeof e==="boolean"),"探索材料选择")}}function H(e,t,n){b(e.slice(5))
;f(t,["input","attachment","reply","index","userAt"],"聊天草稿");if(t.input!=null)l(r(t.input),"聊天输入");if(t.attachment!=null)j(t.attachment);if(t.reply!=null){L(t.reply,true)
;const e=n?.messages[t.index-1];l(c(t.index)&&t.index>0&&t.reply.role==="assistant"&&e?.role==="user"&&e.at===t.userAt,"未完成回复与原消息");h(t.userAt)}}function z(e){
const t=e.cols.meta["checklist:v1"],n=t?.outing;if(!n||t.trip||n.version!==19||!Array.isArray(n.decisions)||!Array.isArray(t.requirements))return;const a=new Set,s=new Map
;for(const e of t.requirements){
if(e.day===n.day&&!e.used&&!e.inactive)a.add(JSON.stringify([e.taskId,e.day,e.placeId||"",e.id]));else if(e.day!==n.day)s.set(JSON.stringify([e.taskId,e.placeId||"",e.id]),e.day)}
for(const e of n.decisions){if(!Array.isArray(e.keys)||e.keys.length<2||!e.keys.some(e=>a.has(e)))continue;e.keys=e.keys.filter(t=>{if(a.has(t))return true;try{const a=JSON.parse(t)
;return!(Array.isArray(a)&&a.length===4&&a[1]===n.day&&a[3]===e.id&&s.has(JSON.stringify([a[0],a[2],a[3]]))&&JSON.stringify(a)===t)}catch{return true}})}}function B(e){const t="遇见世界"
;f(e,["_t","visits","stars","background"],t);const n=new Set,a=new Set,s=new Set,i=new Map;for(const u of d(e.visits,t)){
f(u,["id","scene","kind","day","time","at","name","region","rev","group","pace","tags","line"],t);l(r(u.id)&&/^[a-z0-9]{4,64}$/.test(u.id)&&!n.has(u.id),t);n.add(u.id)
;l(r(u.scene)&&/^[A-Z0-9-]{3,42}$/.test(u.scene)&&c(u.rev)&&u.rev>0,t);a.add(u.scene);m(u.day);h(u.at);l(y(u.time)&&["daily","free"].includes(u.kind),t);if(u.kind==="daily"){const e=u.day+"|"+u.scene
;l(!s.has(e)&&(i.get(u.day)||0)<3,t);s.add(e);i.set(u.day,(i.get(u.day)||0)+1)}l(d(u.tags,t).length<=12&&[u.name,u.region,u.group,u.pace,u.line,...u.tags].every(e=>o(e)&&e.length<=160),t)}
const u=d(e.stars,t);l(u.every(e=>a.has(e))&&new Set(u).size===u.length,t);l(e.background===null||n.has(e.background),t)}function F(a){O(a);f(a,["cols","del","drafts"],"备份内容")
;const{cols:p,del:g,drafts:D}=a;f(p,e,"集合名称");l(e.every(e=>i(p[e]))&&i(g)&&i(D),"集合、草稿或删除信息");const{days:j,events:T,hyps:L,weeks:_,archives:z,meta:F}=p;for(const[n,a]of t(g)){
const t=n.indexOf("/"),i=n.slice(0,t),r=n.slice(t+1);l(t>0&&(e.includes(i)||i==="review")&&o(r)&&c(a)&&a>0,"删除标记");if(i==="review"){const e=r.slice(0,10),t=j[e]?.evening;m(e)
;l(!t||(t.sourceId||e)!==r,"已删除的每日复盘")}else if(s(p[i],r)){const e=p[i][r]?._t??(r==="tlcats"&&F.tlcatsUpdated?._t);l(c(e)&&e>a,"已删除的记录")}}for(const n of e)for(const[e,a]of t(p[n])){if(n!=="meta")b(e)
;l(i(a)||n==="meta"&&e==="tlcats"&&Array.isArray(a),"文档");if(["events","hyps","archives"].includes(n))l(a.id===e,"文档内外编号");if(n!=="meta")l(a.version===undefined&&a.schema===undefined,"文档版本")}
const J=F.planning||{},U=F["checklist:v1"],W=F.tripHistory?.trips||[];const K=J.tasks||[],V=x(K,"计划任务"),Y=x(J.focuses||[],"周重点"),$=x(J.directions||[],"长期方向");const Z=e=>I(V,e,"计划任务")
;const G=new Set,X=new Set,Q=new Set,ee=new Set,te=new Set;const ne=e=>{if(e)l(s(L,e)||s(g,"hyps/"+e),"假设关联")}
;const ae=["planning","checklist:v1","interruptions","actionSteps","timer","pendingTimer","tripHistory","reflows","tlcats","tlcatsUpdated","counters"];for(const[e,n]of t(F)){
if(e.startsWith("chat:"))N(e,n);else if(e==="world:v1")B(n);else if(e==="recall:v1"){f(n,["done","_t"],"记忆整理进度")
;l(u(n.done,"记忆整理进度")&&n.done.every(e=>/^[a-z0-9]{1,7}:[a-z0-9]{1,7}:[a-z0-9]{1,7}$/.test(e)),"记忆进度编号")}else if(e.startsWith("memory:")){
const t=["text","category","updated","source","auto","sourceDate","topic","aliases","sourceOffset"];f(n,["id","history","_t",...t],"长期记忆字段");b(n.id);l(e==="memory:"+n.id,"长期记忆编号");C(n)
;if(n.history!==undefined){l(d(n.history,"记忆历史").length<=10,"记忆历史长度");for(const e of n.history){f(e,t,"记忆历史字段");C(e)}}}else if(e.startsWith("memo:")){l(e==="memo:"+n.id&&r(n.text),"备忘录");b(n.id)
;if(n.created)h(n.created);if(n.updated)h(n.updated)}else if(e.startsWith("checkNote:")){l(r(n.text),"检查反馈");te.add(e)}else l(ae.includes(e),"未知记录类别")
;if(e!=="checklist:v1")l(n.schema===undefined,"记录结构版本");if(n.version!==undefined)l(["planning","actionSteps"].includes(e)&&n.version===1,"业务版本")}if(F.planning){
f(J,["_t","version","tasks","directions","focuses","primary","moves","home","prepared","sources","rules","here","choice","flowVersion"],"计划字段或版本");l(Array.isArray(J.tasks),"计划清单")
;if(J.flowVersion!==undefined){l(J.flowVersion===1,"行动版本");if(s(J,"sources")||s(J,"rules")||K.some(e=>e.rule||e.source)){
for(const e of["sources","rules","directions","focuses","moves"])d(J[e],"计划缺少 "+e+" 集合，");l(i(J.primary),"计划缺少每日重点表，")}}const e=x(J.sources||[],"来源"),n=x(J.rules||[],"规则"),a=new Set
;for(const t of e.values()){l(o(t.title),"来源名称");if(t.due)m(t.due);if(t.start)m(t.start);if(t.clock!==undefined&&t.clock!=="")l(y(t.clock)&&!!t.due,"任务「"+t.title+"」截止时刻或日期")
;if(t.directionId)I($,t.directionId,"方向")}for(const e of n.values()){l(o(e.title)&&["work","quota","cycle","month","daily","budget","days"].includes(e.mode)&&r(e.days),"规则");m(e.start)
;if(e.until)m(e.until);if(e.directionId)I($,e.directionId,"固定任务方向");if(e.series)b(e.series);if(e.places)l(u(e.places,"规则地点"),"规则地点");if(e.mode==="quota")l(c(+e.count)&&+e.count>0,"每周次数")}
for(const e of K){if(e.directionId)I($,e.directionId,"行动方向");if(e.series)b(e.series);if(e.instance)b(e.instance);if(e.rule)I(n,e.rule,"行动「"+e.title+"」所属规则");if(e.origin){m(e.origin);b(e.rule)
;const t=n.get(e.rule),s=t.series||t.id;l(!e.series||e.series===s,"行动「"+e.title+"」所属系列");const i=JSON.stringify([s,e.origin,t.mode==="quota"?e.instance||e.id:""])
;l(!a.has(i),"固定任务「"+t.title+"」"+e.origin+" 重复发生，");a.add(i)}if(e.source)b(e.source);if(e.stage!=null)l(r(e.stage),"阶段目标");if(e.places)l(u(e.places,"地点"),"地点")
;if(e.continuations)for(const t of d(e.continuations,"接续")){Z(t.id);l(r(t.note),"接续内容")}if(e.resultLog)for(const t of d(e.resultLog,"结果")){b(t.id);m(t.day);l(r(t.outcome),"行动结果")}
if(e.sourceLog)l(u(e.sourceLog,"来源历史"),"来源历史");if(e.finishedDay)m(e.finishedDay);if(e.forward)Z(e.forward);for(const t of d(e.versions||[],"排期版本")){m(t.day);l(c(t.at)&&Array.isArray(t.slots),"原始安排")
;for(const e of t.slots){m(e.date);b(e.id);l(y(e.start)&&(y(e.end)||e.end==="24:00"),"原时段")}}}for(const e of K){
f(e,["id","day","title","first","mini","criteria","when","placeId","placeName","focusId","done","cancelled","items","createdAt","updatedAt","completedAt","actionEpoch","savedSlot","source","sourceTitle","rule","origin","series","instance","places","estimate","before","arrival","uncertain","versions","pending","started","held","forward","feedback","outcome","next","finishedDay","continuations","custom","exception","withdrawn","sourceLog","resultLog","inherited","detached","directionId","stage"],"任务字段")
;m(e.day);l(o(e.title),"任务名称");for(const t of["done","cancelled","started","pending","held"])if(t in e)l(typeof e[t]==="boolean","任务状态")
;for(const t of["createdAt","updatedAt","completedAt"])if(e[t]!=null)l(c(e[t]),"任务时间");if(e.focusId)I(Y,e.focusId,"周重点");if(e.items!=null)l(r(e.items)||Array.isArray(e.items),"任务物品")}
for(const e of $.values())l(o(e.title),"长期方向");for(const e of Y.values()){m(e.week);l(o(e.title),"周重点");if(e.directionId)I($,e.directionId,"方向")}for(const[e,n]of t(J.primary||{})){m(e);Z(n)
;l(V.get(n).day===e,"重点日期")}for(const e of d(J.moves||[],"改期记录")){m(e.from);m(e.to);Z(e.id)}for(const[e,n]of t(J.prepared||{})){m(e);l(c(n.at),"提前安排时间");x(n.tasks,"提前安排")
;for(const e of n.tasks)Z(e.id)}}function se(e){for(const t of d(e,"证据列表")){l(i(t)&&["sup","con"].includes(t.kind)&&(!t.str||["weak","strong"].includes(t.str)),"证据");if(t.date)m(t.date)
;if(t.note!=null)l(r(t.note),"证据文字")}}let ie=0;const re=new Set;for(const e of n(L)){l(c(e.no)&&e.no>0&&!re.has(e.no),"假设编号");ie=Math.max(ie,e.no);re.add(e.no);m(e.created)
;if(e.revisedOn)m(e.revisedOn);if(e.updated)h(e.updated);l((o(e.text)||o(e.sit)||o(e.rea))&&["test","solid","revised"].includes(e.status),"假设");se(e.ev);for(const t of d(e.history||[],"假设历史")){
l(i(t),"历史假设");if(t.from)m(t.from);if(t.to)m(t.to);se(t.ev||[])}}if(F.counters||ie)l(c(F.counters?.hypSeq)&&F.counters.hypSeq>=ie,"假设编号计数器");function oe(e,t=false,n=true){
if(n)k(G,e?.id,"时间片");else b(e?.id);l(y(e.start)&&(y(e.end)||e.end==="24:00"||t&&!e.end),"时段起止");if(e.taskId)Z(e.taskId);if(e.detached){const t=e.detached;Z(t.taskId);m(t.date)
;l(c(t.at)&&y(t.start)&&(y(t.end)||t.end==="24:00"),"原关联时段")}if(e.planId)b(e.planId);if(e.cat)b(e.cat);v(e.zone);if(e.ms!==undefined)l(c(e.ms)&&e.ms>0,"时段毫秒数")
;if(e.offsetMs!==undefined)l(c(e.offsetMs)&&e.offsetMs<6e4,"时段偏移");if("startISO"in e||"endISO"in e){h(e.startISO);h(e.endISO);const t=Date.parse(e.endISO)-Date.parse(e.startISO)
;l(t>0&&(e.ms===undefined||t===e.ms),"时段长度")}else l(e.ms>0||!t&&e.end>e.start,"时段长度")}for(const[e,n]of t(j)){m(e);l(n.date===e,"每日记录日期")
;f(n,["date","preds","caps","evening","skip","plan","tl","tlShort","ai","_t"],"每日记录字段");if(n.ai!=null)R(n.ai);for(const e of d(n.preds||[],"预测")){k(Q,e?.id,"预测");l(r(e.text),"预测文字");ne(e.hid)
;if(e.at)h(e.at);l(!e.id.includes(".")&&(!e.result||["hit","miss","half"].includes(e.result)),"预测结果")}for(const t of d(n.caps||[],"随手记")){k(X,t?.id,"随手记");h(t.at);ne(t.hyp)
;for(const e of["body","emos","tags"])if(t[e]!=null)l(u(t[e],"随手记"),"随手记");if(t.reviewId)l(T[t.reviewId]?.capRef===e+"|"+t.id,"随手记与单件复盘")}const t=n.evening;if(t!=null){
l(["std","min"].includes(t.mode)&&i(t.raw),"每日复盘");if(t.at)h(t.at);if(t.edited)h(t.edited);if(t.sourceId)l(w(t.sourceId)&&t.sourceId.split("|")[0]===e,"每日复盘来源");ne(t.D?.hid)}
for(const e of["plan","tl","tlShort"])for(const t of d(n[e]||[],"时间片"))oe(t,e==="tlShort")}for(const e of n(T)){m(e.date);l(o(e.title)||o(e.facts),"单件复盘正文");if(e.created)h(e.created)
;if(e.updated)h(e.updated);for(const t of["body","emos"])if(e[t]!=null)l(u(e[t],"单件复盘"),"单件复盘");ne(e.Dres?.hid)}for(const[e,n]of t(_)){m(e);if(n.at)h(n.at)
;l(u(n.said||[],"周复盘")&&u(n.did||[],"周复盘"),"周复盘")}for(const e of n(z)){m(e.date);h(e.imported);l(e.data?.format==="review-archive/v1"&&e.data.date===e.date&&o(e.data.summary?.headline),"对话存档")
;for(const t of[e.data.summary.points,e.data.open_questions,e.data.claude_view,e.data.deep_dive?.timeline,e.data.deep_dive?.gaps])if(t!=null)l(u(t,"存档段落"),"存档段落")
;for(const t of d(e.data.predictions||[],"存档预测"))l(r(t?.text),"存档预测");for(const t of d(e.applied,"存档的假设操作")){l(c(t.no)&&["new","evidence","update"].includes(t.kind),"存档的假设操作");se(t.ev||[])}
if(e.resolvedQ)l(d(e.resolvedQ,"存档的问题").every(c),"存档的问题")}for(const e of x(F.tlcats||[],"时序类别",true).values())if(e.color)l(/^#[0-9a-f]{6}$/i.test(e.color),"类别色彩")
;const ce=F.timer||F.pendingTimer?.timer;l(!(F.timer&&F.pendingTimer),"重复计时");if(F.pendingTimer){l(i(ce),"待确认计时");h(F.pendingTimer.until);v(F.pendingTimer.zone)}if(ce){
f(ce,["_t","cat","label","startISO","zone","actionStep","taskId","planDates","planId","actualPlace"],"计时字段");b(ce.cat);h(ce.startISO);v(ce.zone);if(ce.taskId)Z(ce.taskId);if(ce.planId)b(ce.planId)
;for(const[e,n]of t(ce.planDates||{})){m(e);b(n)}}for(const e of["actionSteps","interruptions"])if(F[e]){l(i(F[e].byTask),"行动记录");for(const[n,a]of t(F[e].byTask)){Z(n)
;for(const t of e==="interruptions"?d(a,"中断记录"):[a]){k(ee,t?.id,"行动记录");l(t.taskId===n,"行动与任务");if(e==="actionSteps"){l(r(t.step),"下一步");h(t.confirmedAt)}else{m(t.day);h(t.at)
;if(t.timerStart)h(t.timerStart);if(t.closedAt)h(t.closedAt);l(r(t.note)&&c(t.rev)&&["pending","resumed","cancelled","done","replaced"].includes(t.status),"中断记录")}}}}const le=e=>{l(i(e),"调整快照")
;for(const t of d(e.parts,"调整时段")){m(t.date);oe(t.row,false,false)}for(const t of d(e.tasks,"调整中的任务"))Z(t.id)};if(F.reflows){const e=F.reflows;l(i(e.original),"首次重排");for(const[n,a]of t(e.original)){
m(n);le(a)}for(const t of x(e.records,"调整记录").values()){m(t.day);h(t.at);if(t.undoneAt)h(t.undoneAt);l(s(e.original,t.day)&&Array.isArray(t.rows),"重排历史");le(t.before);le(t.after);if(t.marks){
const e=t.marks;E(e.checked,"撤销勾选");E(e.skipped,"撤销跳过");if(e.route)for(const t of d(e.route,"撤销路线"))l(Array.isArray(t)&&t.length===2&&t.every(w),"撤销路线")
;if(e.items)for(const t of x(e.items,"撤销物品").values())l(Array.isArray(t.basis),"撤销依据")}}}const de=new Set,ue=e=>{if(U?.schema!==2)return;const t=/^(?:i|p|via|out)(\d+)$/.exec(e)
;if(t)l(+t[1]<=U.seq,"清单编号计数器")};const fe=(e,t)=>{const n=x(e,t,true);for(const e of n.keys())ue(e);return n};const pe=e=>{for(const t of d(e||[],"行为来源")){f(t,["type","id"],"行为来源字段");b(t.id)
;l(["day","hyp","event"].includes(t.type),"行为来源");if(t.type==="event")l(s(T,t.id)||s(g,"events/"+t.id),"单件来源");if(t.type==="hyp")ne(t.id);if(t.type==="day")m(t.id.split("|")[0])}}
;const me=new Set,he=new Map,ye=new Set;const ge=e=>JSON.stringify([e.taskId,e.day,e.placeId||"",e.id]);function ve(e){for(const t of d(e||[],"物品来源")){b(t.id);m(t.day);Z(t.taskId)}}function we(e,t){
for(const n of fe(e,"路线站次").values()){f(n,["scene","id","name"],"路线字段");b(n.scene);if(t)I(me,n.scene,"待到达站")}}function be(e,t){for(const n of x(e,"出行决定").values()){
f(n,["id","mode","scene","name","keys"],"物品决定字段");l(["take","later","pickup","omit"].includes(n.mode)&&o(n.name),"物品决定");b(n.scene);E(n.keys,"物品来源");if(t){I(me,n.scene,"取物地点");I(he,n.id,"物品决定")
;for(const e of n.keys){I(ye,e,"决定与计划");l(JSON.parse(e)[3]===n.id,"决定与物品")}}}}function ke(e){const t=fe(e,"随身物品");for(const e of t.values()){
l(!e.status||["given","returned"].includes(e.status),"物品去向");ve(e.sources)}return t}function xe(e,t,n){const a=fe(t.actions,"检查动作");for(const s of a.keys()){
if(e)te.delete("checkNote:"+JSON.stringify([e.id,n,t.stop||0,s]))}return a}function Se(e,t,n,a){const s=xe(e,t,a),i=a==="leave"?ke(t.bag):new Map;for(const e of s.keys())l(!i.has(e),"动作与物品编号")
;if(n!==undefined){E(n,"勾选编号");for(const e of n)l(s.has(e)||i.has(e),"勾选内容")}if(t.day)m(t.day);ve(t.sources);for(const e of d(t.events||[],"物品变动")){b(e.id)
;l(o(e.name)&&["add","acquire","give","return","restore","undoAdd"].includes(e.op),"物品变动")}}function Ie(e,t){
const n=["version","id","day","departedAt","departure","route","handled","stops","before","bag"]
;f(e,n.concat(t?["stopId","stop","name","phase","deferred","showLeave","stationDay","remaining","routeId","diverted","decisions","actions","waived","ignored","pickups","needs","sources","events"]:["endedDay"]),"出行字段")
;if(!t||e.id){k(de,e.id,"出行");ue(e.id)}if(!t||e.day)m(e.day);if(!t)m(e.endedDay);const a=e.version===19;l(a||e.version===undefined&&!("departure"in e||"remaining"in e||"route"in e),"出行版本");if(a){
b(e.id);m(e.day);l(c(e.departedAt)&&Array.isArray(e.stops)&&e.route?.length,"出发快照");we(e.route,false);ke(e.departure);if(e.handled)E(e.handled,"已处理需求")}
if(e.before)Se(e,e.before,e.before.checked,"before");const s=d(e.stops||[],"实到站次");for(let t=0;t<s.length;t++){const n=s[t];l(o(n.name)&&n.stop===t+1,"实际站号");if(a){
l(n.id===e.id+"/"+n.stop&&Array.isArray(n.checked)&&Array.isArray(n.events),"实际站次");m(n.day);b(n.scene)}Se(e,n,n.checked,"leave")}if(!t){ke(e.bag);l(!a||s.length>0,"已结束出行");return}
l(c(e.stop)&&e.stop>0&&o(e.name),"当前站");if(a){l(e.stop===s.length+1&&e.stopId===e.id+"/"+e.stop&&["transit","arrived","leave"].includes(e.phase),"进行中的站次");m(e.stationDay);we(e.remaining,true)
;be(e.decisions,false);l(Array.isArray(e.events),"本站物品变动");if(e.routeId)b(e.routeId);if(e.diverted){b(e.diverted.scene);we(e.diverted.remaining,false)}}fe(e.needs,"缺少物品");Se(null,e,U.checked,"leave")}
if(U&&U.schema===undefined){f(U,["_t","scene","places","extra","checked","skipped","leaving"],"旧清单字段");l(c(U.scene)&&d(U.places,"旧地点")[U.scene]&&typeof U.leaving==="boolean","旧清单")
;for(const e of U.places)l(o(e.name)&&d(e.items,"旧物品").length&&e.items.every(o),"旧地点");for(const e of[U.checked,U.skipped,U.extra])l(d(e,"旧清单").every(o),"旧清单")}else if(U){
f(U,["_t","schema","seq","scene","fixed","places","catalog","extra","checked","skipped","trip","requirements","packDay","packing","outing","amounts"],"清单字段或版本")
;l(U.schema===2&&c(U.seq)&&(U.trip===null||i(U.trip)),"清单结构或版本");for(const[e,t]of fe(U.catalog,"清单目录")){l(["thing","before","leave"].includes(t.kind),"目录类型");he.set(e,t);pe(t.refs)
;if(t.history)for(const e of d(t.history,"动作版本"))l(c(e.at)&&o(e.name),"过去的动作")}for(const e of fe(U.places,"地点").values())if(!e.off)me.add(e.id);I(me,U.scene,"当前地点")
;for(const e of[U.fixed,U.extra,...U.places.map(e=>e.items)])for(const t of x(e,"清单模板").keys())I(he,t,"清单模板");E(U.checked,"清单勾选");E(U.skipped,"清单跳过");if(U.packDay)m(U.packDay)
;for(const[e,n]of t(U.amounts||{})){I(he,e,"已备物品");l(c(n),"已备数量")}for(const e of d(U.requirements||[],"计划需求")){const t=ge(e);Z(e.taskId);m(e.day);const n=V.get(e.taskId)
;l(!ye.has(t)&&he.get(e.id)?.kind==="thing"&&n.day===e.day&&(n.placeId||"")===e.placeId,"计划所需物品");ye.add(t)}if(U.outing){const e=U.outing;f(e,["day","version","route","away","decisions"],"出发前字段")
;l(!U.trip&&e.version===19&&e.route?.[0]?.scene===U.scene,"出发前路线或版本");m(e.day);we(e.route,true);be(e.decisions,true);if(e.away){E(e.away,"暂不考虑地点");for(const t of e.away)I(me,t,"暂不考虑地点")}}
if(U.packing){l(!U.trip&&U.packing.scene===U.scene,"出发检查");for(const e of xe(null,U.packing,"before").values())l(c(e.index),"出发动作顺序")}if(U.trip)Ie(U.trip,true)}const Ee=new Set
;for(const e of K)if(Array.isArray(e.items))for(const t of e.items){if(r(t))continue;const n=ge({...t,day:e.day,taskId:e.id,placeId:e.placeId});l(!Ee.has(n)&&ye.has(n),"任务与清单物品");Ee.add(n)}
l(Ee.size===ye.size,"计划需求数量");if(F.tripHistory){f(F.tripHistory,["trips","_t"],"出行历史版本");d(F.tripHistory.trips,"出行历史");for(const e of W)Ie(e,false)}l(!te.size,"反馈与历史站次")
;f(D,["drafts-v1","plan-drafts","interrupt-draft","quick-draft","flow-draft","design-draft","inputs"].map(e=>"stream20-"+e),"草稿类别");for(const e of n(D))l(i(e),"草稿内容")
;for(const[e,n]of t(D["stream20-drafts-v1"]||{})){if(e.startsWith("world:")){f(n,["text"],"风景手记草稿");l(r(n.text)&&n.text.length<=6e3&&F["world:v1"]?.visits.some(t=>t.id===e.slice(6)),"风景手记草稿");continue
}if(e.startsWith("chat:")){l(!s(g,"meta/"+e),"已删除的聊天草稿");H(e,n,F[e]);continue}if(e.startsWith("ai-summary:")){m(e.slice(11));f(n,["text","materials","generation"],"总结草稿");l(r(n.text),"总结草稿")
;M(n.materials,true);q(n.generation);continue}if(e.startsWith("ai-explore:")){P(e,n);continue}l(i(n)&&/^(morning|evening|min|week|event|capture|import):/.test(e),"表单草稿")
;if(e.startsWith("event:"))l(!s(g,"events/"+e.slice(6)),"已删除的单件草稿");if(/^(evening|min):/.test(e)&&n._reviewBase)l(j[e.split(":")[1]]?.evening,"已删除的复盘草稿")}const De=D["stream20-design-draft"]
;if(De)pe(De.sources);return true}const J=e=>{try{return new Date(e).toISOString().slice(0,10)}catch{return""}};function U(e){let s=0;for(const[i,r]of t(e||{})){if(!r)continue
;if(i==="stream20-plan-drafts")for(const[e,n]of t(r))s+=e.startsWith("week:")?a(n).length:1;else if(i==="stream20-quick-draft")s+=(o(r.title)?1:0)+a(r.drafts||{}).length;else if(["stream20-drafts-v1","stream20-inputs"].includes(i))s+=n(r).filter(Boolean).length;else if(a(r).length)s++
}return s}const W=e=>(e["checklist:v1"]?.catalog||[]).filter(e=>e.kind!=="thing"&&(e.origin||e.refs?.length||e.history?.length));const K=e=>t(e).filter(([e])=>e.startsWith("memory:")).map(([,e])=>e)
;const V=e=>t(e).filter(([e])=>e.startsWith("memo:")).map(([,e])=>e);const Y=e=>t(e).filter(([e])=>e.startsWith("chat:")).map(([,e])=>e);function $({cols:s,drafts:i}){
const r=Object.fromEntries(e.map(e=>[e,a(s[e]).length]));const{days:o,hyps:c,weeks:l,archives:d,events:u,meta:f}=s
;const p=f.planning||{},m=p.tasks||[],h=f["checklist:v1"],y=f.tripHistory?.trips||[],g=V(f),v=W(f);const w=n(f.interruptions?.byTask||{}).flat(),b=f.reflows?.records||[];let k="",x="";const I=e=>{
if(e&&(!k||e<k))k=e;if(e&&e>x)x=e};let E=0,D=0;for(const[e,n]of t(o)){I(e);E+=n.caps?.length||0;D+=(n.tl?.length||0)+(n.tlShort?.length||0)}for(const e of a(l))I(e);for(const e of n(c)){I(e.created)
;I(e.revisedOn);for(const t of[e,...e.history||[]])for(const e of t.ev||[])I(e.date)}for(const e of[...n(u),...n(d)])I(e.date);for(const e of[...m,...b,...w])I(e.day)
;for(const e of p.focuses||[])I(e.week);for(const e of y){I(e.day);I(e.endedDay)}I(h?.trip?.day);I(h?.outing?.day);I(h?.packDay);for(const e of K(f))I(J(e.updated));for(const e of g){I(J(e.created))
;I(J(e.updated))}for(const e of f["world:v1"]?.visits||[])I(e.day);const O=Y(f),M=n(o).filter(e=>e.ai?.summary).length;const j=n(o).reduce((e,t)=>e+(t.ai?.explores?.length||0),0);for(const e of O){
I(J(e.created));I(J(e.updated));for(const t of e.messages)if(t.at)I(J(t.at))}if(!k){for(const e of v)if(e.createdAt)I(J(e.createdAt));I(J(f.timer?.startISO||f.pendingTimer?.timer?.startISO))}return{
from:k,to:x,counts:{"每日记录":r.days,"单件复盘":r.events,"个人假设":r.hyps,"行为设计":v.length,"出行历史":y.length,...p.flowVersion?{"来源任务":(p.sources||[]).length,"固定规则":(p.rules||[]).length}:{},
"未完成计划":m.filter(e=>!e.done&&!e.cancelled&&!e.held&&!e.forward).length,"未提交草稿":U(i),"周复盘":r.weeks,"对话归档":r.archives,"随手记":E,"备忘录":g.length,"实际时段":D,"中断记录":w.length,"调整记录":b.length,...f["world:v1"]?{
"遇见世界":f["world:v1"].visits.length,"收藏风景":f["world:v1"].stars.length}:{},...K(f).length?{"长期记忆":K(f).length}:{},...O.length?{"聊天对话":O.length,"聊天消息":O.reduce((e,t)=>e+t.messages.length,0)}:{},...M?{
"AI总结":M}:{},...j?{"AI探索":j}:{}},documents:r}}const Z=e=>String(e??"").replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[e]));const G=e=>{
if(!Number.isFinite(e)||e<=0)return"";const t=Math.floor(e/6e4),n=e%6e4/1e3;return[t?t+" 分钟":"",n?n+" 秒":""].filter(Boolean).join(" ")};const X=e=>{
const t=e=>Number(e.slice(0,2))*60+Number(e.slice(3));const n=e.ms??(e.startISO?Date.parse(e.endISO)-Date.parse(e.startISO):(t(e.end)-t(e.start))*6e4);return G(n)};function Q(e,a="",s=""){F(e)
;if(a)m(a);if(s)m(s);if(a&&s&&a>s)throw Error("起始日期不能晚于结束日期。");const{days:i,hyps:o,events:c,weeks:l,archives:d,meta:u}=e.cols;const f=u.planning||{},h=u["checklist:v1"],y=$(e)
;const g=e=>e?(!a||e>=a)&&(!s||e<=s):!a&&!s;const v=new Map,w=Z;const b=e=>(e||[]).filter(Boolean).join("、");const k=(e,t)=>t==null||t===""?"":"<p><b>"+w(e)+"</b>"+w(t)+"</p>"
;const x=e=>e?"<p>"+w(e)+"</p>":"";const I=(e,t)=>!t?"":"<article><h3>"+w(e)+"</h3>"+t+"</article>";const E=(e,t,n)=>{if(!n||!g(e))return;if(!v.has(e))v.set(e,[]);v.get(e).push(I(t,n))}
;const D=e=>e.nextIf||e.nextThen?k("下次","如果"+(e.nextIf||"……")+"，我就"+(e.nextThen||"……")):"";const O=e=>k("写完的感觉",{light:"轻一点",same:"差不多",heavy:"更沉了"}[e]);const M=e=>o[e]?"H"+o[e].no:e?"原假设已移除":""
;const j=e=>k("关联假设",e?.text||M(e?.hid));const C=e=>e.text||"在"+(e.sit||"……")+"时，我可能会"+(e.rea||"……");const T=({done:e,cancelled:t})=>e?"已完成":t?"已取消":"未完成"
;const q=e=>k((e.role==="user"?"我":"Claude")+(e.partial?" · 未完成":e.stopReason==="max_tokens"?" · 已截断":""),e.content);for(const e of Y(u)){const t=new Map,n=J(e.created);for(const a of e.messages){
const e=J(a.at)||n;if(!g(e))continue;if(!t.has(e))t.set(e,[]);t.get(e).push(q(a))}for(const[a,s]of t)E(a,g(n)?"聊天 · "+e.title:"聊天 · 续",s.join(""))}const L=u["world:v1"];if(L)for(const e of L.visits){
const t=[L.stars.includes(e.scene)&&"已收藏",L.background===e.id&&"当前背景",e.kind==="free"&&"自由体验"].filter(Boolean);E(e.day,"遇见世界 · "+e.name,k(e.time,e.region)+x(e.line)+x(t.join(" · ")))}
const N=new Map((f.tasks||[]).map(e=>[e.id,e]));const _=new Map((f.directions||[]).map(e=>[e.id,e]));const R=new Map((f.focuses||[]).map(e=>[e.id,e]))
;const P=new Map((u.tlcats||["上课","学习","运动","吃饭","娱乐","社交","休息","睡觉","通勤","杂事"].map((e,t)=>({name:e,id:"c"+t}))).map(e=>[e.id,e.name]))
;const H=e=>[e.start+(e.end&&e.end!==e.start?"–"+e.end:""),e.label||N.get(e.taskId)?.title,P.get(e.cat)].filter(Boolean).join(" · ")
;for(const[e,n]of t(f.prepared||{}))E(e,"提前的安排",n.tasks.map(e=>k(e.id===n.primary?"最重要":e.slot||"未定时",e.title+(e.id===n.primary&&e.slot?" · "+e.slot:""))).join(""))
;for(const e of R.values())E(e.week,"本周重点",x(e.title)+k("长期方向",_.get(e.directionId)?.title));for(const e of N.values()){
let t=x(e.title)+k("第一步",e.first)+k("最小行动",e.mini)+k("完成标准",e.criteria)+k("何时",e.when)+k("地点",e.placeName)
;t+=k("要带上",Array.isArray(e.items)?b(e.items.map(e=>r(e)?e:e.name)):e.items)+k("周重点",R.get(e.focusId)?.title)
;t+=k("来源",(f.sources||[]).find(t=>t.id===e.source)?.title||e.sourceTitle)+k("预计分钟",e.estimate)+k("结果",e.outcome)+k("反馈",e.feedback)+k("下一步",e.next);t+=k("保留的一步",u.actionSteps?.byTask?.[e.id]?.step)
;E(e.day,(f.primary?.[e.day]===e.id?"最重要的计划":"计划")+" · "+T(e),t)}for(const[e,n]of t(i)){if(!g(e))continue;let t=(n.plan||[]).map(e=>k("计划",H(e))).join("")
;const a=[...n.tl||[],...n.tlShort||[]].sort((e,t)=>e.start.localeCompare(t.start));for(const e of a)t+=k("投入",H(e)+" · "+X(e))+k("当时在做",e.actionStep);E(e,"计划与实际",t)
;E(e,"预测与对照",(n.preds||[]).map(e=>k({hit:"符合",miss:"落空",half:"部分符合"}[e.result]||"预测",e.text)+k("实际",e.actual)+k("关联假设",M(e.hid))).join(""));for(const t of n.caps||[]){
const n=b(t.emos)+(t.inten?"　强度 "+t.inten+"/5":"")
;E(e,"随手记",x(t.fact)+k("原话",t.quote)+k("感受",n)+k("身体",b(t.body))+k("我做了",t.did)+k("想做没做",t.wanted)+k("在乎",t.care)+k("标记",b(t.tags))+k(t.hypKind==="con"?"反例":"支持",M(t.hyp)))}const s=n.evening;if(s){
const t=s.raw,n=t.A||{},a=t.C||{}
;const i=k("投入最多",b([n.b0,n.b1,n.b2]))+k("主动做的事",n.self)+k("意外",t.surprise||s.surprise)+k("那一刻",a.fact||t.q1)+k("原话",a.quote)+k("身体",a.body)+k("行动",a.did)+k("在乎",a.care||t.q2)+k("换个角度",a.third)+k("下次想试",t.q3)+j(s.D)+k("留意",t.E?.watch||s.E?.watch)+k("明天的预测",t.E?.tmr||s.E?.tmr)+D(t)+O(s.after)
;E(e,s.mode==="std"?"每日复盘":"轻量复盘",i||x("当天已回看。"))}if(n.skip)E(e,"留白",x(n.skip.reason))
;if(n.ai?.summary)E(e,"AI 总结"+(n.ai.summary.stopped?" · 已停止":n.ai.summary.stopReason==="max_tokens"?" · 已截断":""),x(n.ai.summary.text))
;for(const[t,a]of(n.ai?.explores||[]).entries())E(e,"AI 探索 · 第 "+(t+1)+" 轮",a.messages.map(q).join(""))}for(const e of n(u.interruptions?.byTask||{}).flat()){const t={pending:"待继续",replaced:"另留说明",
done:"已完成",cancelled:"已取消",resumed:"已继续"}[e.status];const n=e.timerStart?Date.parse(e.at)-Date.parse(e.timerStart):0;E(e.day,"中断 · "+t,x(N.get(e.taskId)?.title)+k("当段计时",G(n))+k("回来之后",e.note))}
for(const e of u.reflows?.records||[])E(e.day,"当日调整"+(e.undoneAt?" · 已撤销":""),e.rows.map(e=>k(e.title||"安排",[e.before,e.after].filter(Boolean).join(" → "))).join(""));for(const e of n(c)){
const t=e.capRef?.split("|")||[]
;E(e.date,"单件复盘 · "+e.title,x(e.facts)+k("原话",e.quote)+k("感受",b(e.emos)+(e.inten?"　强度 "+e.inten+"/5":""))+k("身体",b(e.body))+k("事前预期",e.expect)+k("实际差异",e.gap)+k("岔路口",e.fork)+k("别的做法",e.alt)+k("选择的原因",e.why)+k("在乎",e.care)+k("换作朋友",e.friend)+j(e.Dres)+D(e)+O(e.after)+k("起点",p(t[0])?t[0]+" 的随手记":"")||x("仅保存了标题。"))
}const z=e=>{const t=e.src?.startsWith("review:")?e.src.slice(7):"",n=t.slice(0,10),a=i[n]?.evening;const s=a&&g(n)&&(a.sourceId||n)===t?a.raw?.q1:""
;return k((e.kind==="con"?"反例":"支持")+(e.str==="weak"?" · 弱":e.str==="strong"?" · 强":""),[e.date,e.note||s||(t?"来源不可用":"")].filter(Boolean).join("　")||"未写说明")};const B=new Map;const U=(e,t,n)=>{
if(e&&g(t)){if(!B.has(e))B.set(e,[]);B.get(e).push(t+" "+n)}};for(const e of n(c))U(e.Dres?.hid,e.date,e.title);for(const[e,n]of t(i))U(n.evening?.D?.hid,e,"每日复盘");for(const e of n(o)){
for(const t of[...e.history||[],e]){const n=t===e?e.revisedOn||e.created:t.from||e.created;const a=(t.ev||[]).filter(e=>g(e.date||n));const s=t!==e?"过去的表述":e.status==="solid"?"较可信":"待验证"
;if(g(n)||a.length)E(g(n)?n:a[0].date,"假设 H"+e.no+" · "+s,x(C(t))+a.map(z).join("")+k("相关复盘",b(B.get(e.id))))}}const Q=new Map((h?.places||[]).map(e=>[e.id,e]))
;const ee=e=>e==="fixed"?"每次出门":Q.get(e)?.name||"原场景已移除";const te=e=>{if(e.type==="event"){const t=c[e.id];return t?[t.date,g(t.date)?t.title:"单件复盘"].join(" "):"原复盘已移除"}
if(e.type==="hyp")return M(e.id);const t=e.id.slice(0,10),n=i[t]?.evening;return n&&(n.sourceId||t)===e.id?t+" 每日复盘":"原复盘已移除"};for(const e of W(u)){const t=[{id:"fixed",items:h.fixed
},...h.places].find(t=>t.items.some(t=>t.id===e.id));const n=t?.off||t?.items.find(t=>t.id===e.id)?.off;const a=(e.history||[]).filter(e=>e.at).map(e=>J(e.at)).filter(g)
;const s=a.at(-1)||J(e.createdAt||e.updatedAt);const i=ee(t?.id)
;E(s,"行为设计 · "+(n?"已停用":"已启用"),x("如果"+(e.kind==="leave"?"我准备离开"+(t?.id==="fixed"?"所在地点":i):"我准备出门"+(t?.id==="fixed"?"":"去"+i))+"，我就"+e.name)+k("来源",b((e.refs||[]).map(te)))+k("曾经的写法",b([...new Set((e.history||[]).filter(t=>t.at&&g(J(t.at))&&t.name!==e.name).map(e=>e.name))])))
}for(const e of u.tripHistory?.trips||[]){if(!g(e.day))continue;const t=(e.route||[]).map(e=>e.name).join(" → ");const n=e.stops.filter(e=>e.arrived).map(e=>e.name).join(" → ")
;let a=k("原定路线",t)+k("确认到达",n)+k("出发时",b(e.departure?.map(e=>e.name)));for(const t of[e.before,...e.stops].filter(Boolean)){const n=t===e.before;if(n&&!t.actions?.length)continue
;a+="<h4>"+w(n?"出门前":"第 "+t.stop+" 站 · "+t.name)+"</h4>";for(const e of t.events||[])a+=k({give:"交出",return:"归还",add:"添加",restore:"恢复随身",acquire:"获得",undoAdd:"撤销添加"}[e.op],e.name)
;for(const s of t.actions||[]){a+=k(!t.checked?"检查":t.checked.includes(s.id)?"已勾选":"未勾选",s.name);const i=u["checkNote:"+JSON.stringify([e.id,n?"before":"leave",t.stop||0,s.id])]
;if(i)a+=k("亲自记录的结果",i.text)}}E(e.day,"出行回看",a+k("结束时随身",b(e.bag.filter(e=>!e.status).map(e=>e.name))))}for(const e of n(d)){const t=e.data,n=t.deep_dive||{}
;let a=x(t.summary.headline)+(t.summary.points||[]).map(x).join("");for(const e of t.predictions||[])a+=k("预测",e.text)+k("实际",e.actual)+k("判断",e.result)
;a+=k("时刻",n.moment)+(n.timeline||[]).map(x).join("")+k("记不清的地方",b(n.gaps));for(const t of e.applied)a+=k("H"+t.no,t.text)+k("原来的判断",t.oldText)+(t.ev||[]).map(z).join("")
;a+=k("行动",t.if_then)+k("明天的预测",t.tomorrow_prediction);for(const[n,s]of(t.open_questions||[]).entries())a+=k(e.resolvedQ?.includes(n)?"已解决":"待解问题",s);a+=k("对话中的其他观点",b(t.claude_view))
;E(e.date,"对话存档",a)}for(const[e,n]of t(l))E(e,"这一周的观察",k("预测偏差",n.dir)+k("我说在乎",b(n.said))+k("时间实际去了",b(n.did))+k("曾以为",n.was)+k("这周看到",n.saw))
;for(const e of K(u))E(J(e.updated),(e.auto?"AI 整理 · ":"长期记忆 · ")+e.category,x(e.text));for(const e of V(u))E(J(e.updated||e.created),"备忘",x(e.text))
;const ne=[...v.keys()].sort().map(e=>"<section><h2>"+w(e||"未注明日期")+"</h2>"+v.get(e).join("")+"</section>").join("");const ae=[a||y.from,s||y.to].filter(Boolean).join(" 至 ")
;return'<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+"<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'\">"+"<title>我的观察记录</title><style>"+'*{box-sizing:border-box}body{margin:auto;background:#f7f5ef;color:#273e38;max-width:48rem;padding:clamp(1rem,6vw,4.6rem);font:17px/1.85 "Songti SC","SimSun",serif;overflow-wrap:anywhere}'+"header{border-top:3px solid #386451;padding-top:1rem}small,b,h2,h3,h4{font:500 .87rem/1.8 system-ui,sans-serif;color:#486651}"+"h1{font-size:2rem;line-height:1.35;margin:.4em 0}h2{margin:3rem 0 .9rem;padding-top:.75rem;border-top:1px solid #bac7bc;font-size:1.35rem;letter-spacing:.04em}"+"article{margin:1.5rem 0}h3{font-size:1.06rem;color:#193d32;font-weight:600;margin-bottom:.45rem}h4{margin:.5rem 0}p{white-space:pre-wrap;margin:.15em 0}b{margin-right:.9em}"+"@media print{body{background:white;font-size:11pt;padding:0}h2,h3,h4{break-after:avoid}article{break-inside:avoid}}</style>"+"<header><small>溪流之上　·　个人阅读本</small><h1>我的观察记录</h1>"+x(ae)+"<small>私人明文，妥善保管。这里只收录供阅读的记录，不能用来恢复应用。周记录归在周一，出行归在出发日。仅有时间戳的设计、备忘和聊天消息按协调世界时归日。不含未发送的草稿和聊天附件。</small></header>"+(ne||x("所选日期内没有可阅读的正文。"))+"</html>"
}return{validate:F,stats:$,readable:Q,repairMovedSources:z}})();const Dt=(()=>{const e=new TextEncoder,t=new TextDecoder("utf-8",{fatal:true});const n=e.encode("XLYS"),a=37,s=64*1024*1024;const i={
data:20,checklist:2,outing:19,trip:19,planning:20,precision:18,recovery:20,design:19,journal:20,drafts:20};const r=["17.0","18.0","19.0","20.0","7.0.0"]
;const o=e=>Array.from(e,e=>e.toString(16).padStart(2,"0")).join("");const c=()=>{if(!globalThis.crypto?.subtle||!crypto.getRandomValues)throw Error("这里无法使用浏览器加密。请用新版浏览器从本机地址打开，未生成无密码备份。")}
;const l=e=>crypto.getRandomValues(new Uint8Array(e));const d=async t=>o(new Uint8Array(await crypto.subtle.digest("SHA-256",e.encode(JSON.stringify(t)))));async function u(t,n){
if(typeof t!=="string"||!t.length||t.length>1024)throw Error("请填写备份密码。");const a=await crypto.subtle.importKey("raw",e.encode(t),"PBKDF2",false,["deriveKey"]);return crypto.subtle.deriveKey({
name:"PBKDF2",salt:n.subarray(5,21),iterations:6e5,hash:"SHA-256"},a,{name:"AES-GCM",length:256},false,["encrypt","decrypt"])}const f=e=>({name:"AES-GCM",iv:e.subarray(21,33),additionalData:e,
tagLength:128});async function p(t,p,m="7.0.0",h=(new Date).toISOString()){c();if(!r.includes(m))throw Error("来源版本未知。");if(!p||p.length<8)throw Error("请设置至少 8 位密码，建议使用更长的独特短语。");Et.validate(t)
;const y=globalThis.StreamZone;const g={format:1,versions:i,source:m,id:o(l(16)),created:h,zone:y?.zone||Intl.DateTimeFormat().resolvedOptions().timeZone||"UTC",
offset:y?.selected?-y.offset(Date.parse(h))/6e4:new Date(h).getTimezoneOffset(),stats:Et.stats(t),digest:await d(t),snap:t};const v=e.encode(JSON.stringify(g)),w=new Uint8Array(a)
;if(a+v.length+16>s)throw Error("记录超过本版 64 MiB 文件上限，未生成不完整备份。");w.set(n);w[4]=1;w.set(l(28),5);new DataView(w.buffer).setUint32(33,v.length+16);const b=await crypto.subtle.encrypt(f(w),await u(p,w),v)
;return new Blob([w,b],{type:"application/octet-stream"})}async function m(e,o){c();if(!e||e.size<a+16||e.size>s)throw Error("请选择完整备份文件，最大 64 MiB。")
;const l=new Uint8Array(await e.arrayBuffer()),p=l.subarray(0,a);if(n.some((e,t)=>e!==p[t]))throw Error("无法识别文件。请选择 .stream 完整备份。");if(p[4]!==1)throw Error("此备份需要其他版本的应用，请保留原文件。")
;if(new DataView(p.buffer).getUint32(33)!==l.length-a)throw Error("文件长度不符，可能没有下载完整。");const m=await u(o,p);let h;try{const e=t.decode(await crypto.subtle.decrypt(f(p),m,l.subarray(a)));h=JSON.parse(e)
;if(JSON.stringify(h)!==e)throw Error("ambiguous")}catch{throw Error("密码不匹配或文件已损坏。请核对密码，或重新选择原文件。")}
if(h?.format!==1||!r.includes(h.source)||JSON.stringify(h.versions)!==JSON.stringify(i))throw Error("无法识别这份记录的版本。请用相应版本打开。")
;if(!/^[a-f0-9]{32}$/.test(h.id)||typeof h.zone!=="string"||!Number.isInteger(h.offset)||!Number.isFinite(Date.parse(h.created))||new Date(h.created).toISOString()!==h.created)throw Error("备份说明不完整。")
;new Intl.DateTimeFormat("zh-CN",{timeZone:h.zone});Et.validate(h.snap);if(await d(h.snap)!==h.digest||JSON.stringify(Et.stats(h.snap))!==JSON.stringify(h.stats))throw Error("记录内容和文件清单不一致。");return h}
return{pack:p,open:m,hash:d,max:s}})();const Ot=(()=>{let e=null,t=false,n=0;const a=e=>e?new Date(e).toLocaleString("zh-CN",{hour12:false,timeZone:globalThis.StreamZone?.selected||undefined}):"还没有"
;const s=e=>!e.from?"还没有带日期的记录":e.from===e.to?e.from:e.from+" 至 "+e.to;const i=e=>Object.values(e.documents).reduce((e,t)=>e+t,0);const r=e=>document.getElementById("vault-"+e)
;const o=(e,t,n="")=>'<button type="button" class="btn '+n+'" id="vault-'+e+'">'+t+"</button>"
;const c=(e,t)=>"<label>"+t+'<input id="vault-'+e+'" type="password" maxlength="1024" autocomplete="off" spellcheck="false"></label>'
;const l=(e,t)=>'<section class="vault-part"><h2>'+e+"</h2>"+t+"</section>";const d=(e,t)=>"<label>"+t+'<input type="date" id="vault-'+e+'"></label>'
;const u=e=>'<div class="vault-grid">'+Object.entries(e.counts).filter(([,e])=>e).map(([e,t])=>"<span>"+F(e)+" <b>"+t+"</b></span>").join("")+"</div>";const f=()=>"stream20-vault-log";function m(e,t){
let n={};try{n=JSON.parse(k.getItem(f())||"{}")||{};if(e){n[e]=t;k.setItem(f(),JSON.stringify(n))}}catch{}return"上次生成　"+F(a(n.pack))+"<br>上次验过文件　"+F(a(n.check))}function h(e){
return Object.entries(e.list).filter(([e])=>e!==Le.active).map(([e,t])=>'<div class="vault-copy"><strong>'+F(t.label)+"</strong> · "+F(e.slice(0,7))+'<p class="fine">'+(t.staged?"尚未启用 · ":"保留于 ")+F(a(t.pausedAt||t.created))+"</p>"+'<button type="button" class="btn ghost sm" data-version="'+F(e)+'">核对与切换</button> '+'<button type="button" class="linkbtn" data-discard="'+F(e)+'">移除此份</button></div>').join("")
}const y="stream20-interrupt-draft";function g(){const e=Le.inputs[y],t=S.meta.pendingTimer,n=t?.timer
;if(!n?.taskId||!e?.id||e.edit||e.taskId!==n.taskId||e.timerStart!==n.startISO||typeof e.note!=="string")return null
;if(!(Date.parse(n.startISO)<=Date.parse(e.at)&&Date.parse(e.at)<=Date.parse(t.until)))return null;const a=Zc(e.taskId)
;if((a?.id||"")!==e.previousId||(a?.rev||0)!==e.previousRev||$c(e.taskId).some(t=>t.id===e.id||t.editId===e.id))return null;return _c(Nc().find(t=>t.id===e.taskId))?e:null}function v(e,t,n){
const{id:a,taskId:s,timerStart:i,note:r}=e,o=t.toISOString();const c=$c(s).slice(),l=c.at(-1);if(l?.status==="pending")c[c.length-1]=Qc(l,"replaced",o);const d={id:a,taskId:s,day:Uc(s).day,at:o,
note:r,timerStart:i,status:"pending",rev:1};if(n&&r.trim())n.actionStep=r.trim();c.push(n?Qc(d,"resumed",n.startISO):d);return["meta","interruptions",Xc(S.meta.interruptions,s,c)]}function w(){
const e=S.meta.pendingTimer;if(!e)return"";const{timer:t,until:n}=e,s=g(),i=s?.at||n,r=Date.parse(i)-Date.parse(t.startISO)
;const c=s?"<p>你在 "+F(a(s.at))+" 点了「被打断了」。按这个时刻停表，之后到备份时的时间不计入。</p>"+'<p id="vault-pause-note">中断草稿　'+F(s.note||"还没写说明")+'</p><p class="fine">确认后保存中断和说明。可以回到「今天」继续写。</p>':""
;return l("上次计时，等你确认","<p>"+F(t.label||ao(t.cat).name)+" · "+F(t.zone||e.zone)+"</p><p>从 "+F(a(t.startISO))+" 到 "+F(a(i))+"（按本机时间显示）。之后的时间没有计入。</p>"+c+'<label>实际投入秒数，可改到毫秒<input id="vault-seconds" type="number" min="0" step="0.001" value="'+Math.max(0,r/1e3)+'"></label>'+o("end",s?"确认中断并保存说明":"按这段时长结束")+" "+o("restart",s?"保存中断后从现在继续":"记入后从现在继续","ghost")+'<p class="fine">若不计入原来的时段，请把秒数改为 0。</p>')
}const x="http://zwgcb.cn",I="https://zwgcb.cn";const E=location.origin===I&&/^#records\?receive=([0-9a-f]{32})$/.exec(location.hash)?.[1];function D(){
if(location.origin===x)return l("转到 HTTPS 正式站","<p>把上面这份记录和草稿复制到同一浏览器的新标签页。原页保留，核对后再切换。请允许打开新标签页。</p>"+o("transfer","复制到正式站"))
;if(E)return l("从原页面接收记录","<p>正在核对本机记录。请保留原页面。当前"+(p?"账号为 "+F(p.username):"使用访客身份")+"。</p>");return""}async function O(e){if(location.origin!==x||window.top!==window)throw Error("请在原浏览器中直接打开有记录的页面。")
;const t=Array.from(crypto.getRandomValues(new Uint8Array(16)),e=>e.toString(16).padStart(2,"0")).join("");const n=window.open(I+"/api/update#records?receive="+t,"_blank")
;if(!n)throw Error("浏览器没有打开正式站。请允许新标签页后重试。");let a;const s=new Promise(e=>{const s=a=>{if(a.origin===I&&a.source===n&&a.data?.type==="journal-ready"&&a.data.id===t)e(true)}
;const i=setTimeout(()=>e(false),18e4);a=()=>{clearTimeout(i);window.removeEventListener("message",s)};window.addEventListener("message",s)});try{q("请在新标签页核对。保留此页，直到确认转移成功。")
;const{snap:a,created:i}=await kt();Et.repairMovedSources(a);Et.validate(a);const r=JSON.stringify(a);if((new TextEncoder).encode(r).length>Dt.max)throw Error("记录过大，无法一次转移。")
;if(!await s||!e()||n.closed)throw Error("未能连接新页面，请重试。");n.postMessage({type:"journal-copy",id:t,payload:r,created:i},I);q("已向正式站标签页发送副本。请在那里核对，本页原记录仍保留。")}finally{a()}}function M(){if(!E)return false
;const t=window.opener,a=++n;const s=()=>a===n&&ke==="records"&&location.hash==="#records?receive="+E;const i=setTimeout(()=>{o();if(s())q("未收到记录。请返回有数据的原页面，重新点「复制到正式站」。",true)},9e4);function o(){
clearTimeout(i);window.removeEventListener("message",c)}async function c(n){if(!t||n.source!==t||n.origin!==x||n.data?.type!=="journal-copy"||n.data.id!==E)return;o();if(!s())return;window.opener=null
;try{const{payload:t,created:a}=n.data;if(typeof t!=="string"||(new TextEncoder).encode(t).length>Dt.max||typeof a!=="string"||new Date(a).toISOString()!==a)throw Error();const i=JSON.parse(t)
;Et.validate(i);const o=await Dt.hash(i),c=await kt();if(!s())return;const l={snap:i,id:o.slice(0,32),created:a,stats:Et.stats(i),source:"本机 HTTP 页面"};const d=_(c,l);e={local:c,data:l}
;r("result").innerHTML=d;q("已收到。请核对「待用」一栏，当前记录还没有改变。");T(r("preview"))}catch{if(s())q("未能核对完整记录，请保留两页，返回原页面查看提示。",true)}}if(!t){o();q("请从有数据的原页面点「复制到正式站」。",true);return true}
window.addEventListener("message",c);t.postMessage({type:"journal-ready",id:E},x);return true}function j(){const e=Le.marker,t=Et.stats({cols:S,drafts:Le.inputs}),n=h(e)
;return'<div class="vault">'+'<header id="vault-active" data-id="'+F(Le.active)+'"><div class="vault-kicker">正在使用 · '+F(e.list[Le.active].label)+(Le.active==="base"?"":" · "+F(Le.active.slice(0,7)))+"</div>"+"<h1>"+F(t.from?s(t):"从今天，留下一份记录")+"</h1>"+"<p>保存在这台设备的当前浏览器里。"+(location.protocol==="file:"?"你打开的是文件版。":"本机入口 "+F(location.host)+"。")+"清除网站数据或更换浏览器后，需用备份找回。</p>"+(Le.notice?'<p class="warn">'+F(Le.notice)+"</p>":"")+u(t)+'<p class="fine" id="vault-log">'+m()+"</p></header>"+l("找不到以前的记录？","<p>这里是"+(p?"账号「"+F(p.username)+"」":"访客")+"的记录。先看下方「本机保留的其他记录」，再核对原来的账号、网址、浏览器和主屏幕入口。切换账号前请保留本机记录。不要清除网站数据。</p>"+(p?'<a href="#settings">去设置检查账号同步</a>':'<a href="#settings">核对登录账号</a>'))+D()+w()+l("带走完整记录","<p>账号同步需要在设置中开启。也可将备份文件另存一处，记住备份密码。忘记后无法解开文件。</p>"+'<div class="vault-fields">'+c("pass","设置密码，至少 8 位")+c("repeat","再输入一次")+"</div>"+o("create","创建完整备份")+'<p class="fine">仅备份文件加密。本机记录仍保存在浏览器中。</p>')+'<div id="vault-messages"><p id="vault-status" role="status"></p><p id="vault-error" role="alert"></p></div>'+l("检查备份与恢复",'<p>选择 .stream 备份或旧版 JSON。先核对内容，再决定是否恢复。</p><label class="vault-file">选择备份文件<input type="file" accept=".stream,.json,application/json,application/octet-stream" id="vault-file"></label>'+c("unlock","备份密码，旧版明文 JSON 可留空")+o("check","检查备份文件","ghost")+'<div id="vault-result"></div>')+'<div id="vault-versions">'+(n?l("本机保留的其他记录","<p>每一份都独立保留，不自动合并。</p>"+n):"")+"</div>"+l("留一份可读的文字",'<p>静态网页可以独立阅读，不能用来恢复。日期留空表示不限。</p><div class="vault-fields">'+d("from","从")+d("to","到")+"</div>"+'<label class="vault-agree"><input id="vault-private" type="checkbox">我知道这份文件含未加密的私人内容</label>'+o("read","导出阅读版 HTML","ghost"))+"</div>"
}function C(e,t){const n=document.createElement("a"),a=URL.createObjectURL(e);n.href=a;n.download=t;document.body.append(n);try{n.click()}finally{n.remove();setTimeout(()=>URL.revokeObjectURL(a),6e4)}
}const T=e=>e?.scrollIntoView({block:"nearest"});const q=(e,t=false)=>{if(!r("status"))return;r("status").textContent=t?"":e;r("error").textContent=t?e:"";T(r("messages"))}
;const L=()=>new Promise(e=>setTimeout(e,25));const N=(e,t)=>e.list[t].label+" · "+t.slice(0,7);function _(e,t,n){const i=e.snap,r=t.snap,c=Et.stats(i),l=[];let d=0,u=0,f=0,p=0
;for(const e of ye)for(const[t,n]of Object.entries(i.cols[e])){const a=r.cols[e][t];if(!a)d++;else if(!Ne(n,a)){f++;if((n._t||0)>(a._t||0))u++}}for(const e in i.del){
const t=e.indexOf("/"),n=e.slice(0,t),a=e.slice(t+1);if(n==="review"){const e=a.slice(0,10),t=r.cols.days[e]?.evening;if(t&&(t.sourceId||e)===a)p++}else if(r.cols[n]?.[a])p++}
if(d)l.push("当前有 "+d+" 份文档在另一份里找不到。");if(u||e.m.list[Le.active].changed>Date.parse(t.created))l.push("本机有更新的记录，切换后仍会保留。");if(f)l.push("有 "+f+" 份同编号文档内容不同，包含计划与清单等关联数据。")
;if(c.counts.未提交草稿&&!Ne(i.drafts,r.drafts))l.push("两份记录里的草稿不同。");if(p)l.push("这份记录含本机已删除的内容（"+p+" 处）。切换后原文可能重新可见。");const m=r.cols.meta;const h=m.planning;if(h){
const e=new Set(h.sources?.map(e=>e.id));const t=h.tasks.filter(t=>t.source&&!e.has(t.source));if(t.length)l.push("来源缺失，保留历史行动，不自动改绑："+t.map(e=>e.title+"（"+e.source+"）").join("、"))
;if(!h.sources||!h.rules)l.push("旧计划未提供完整来源与规则集合，仅恢复实际存在的记录。")}if(m["checklist:v1"]?.trip)l.push("有一趟出行还在进行。");const y=e=>(e.label||ao(e.cat).name)+" · "+a(e.startISO)
;const g=i.cols.meta.timer||i.cols.meta.pendingTimer?.timer,v=m.timer||m.pendingTimer?.timer;if(g&&v)l.push("两份副本都有计时。当前「"+y(g)+"」，待用「"+y(v)+"」。分别核对，时长不会叠加。")
;if(m.timer||m.pendingTimer)l.push("有计时待你确认，之后的时间不会自动计入。");if(i.cols.meta.timer)l.push("当前计时在切换时暂停，切回后需确认。")
;if(!n&&Object.values(e.m.list).some(e=>e.backup===t.id))l.push("这份备份已经恢复过。再次恢复会另存一份，不会叠加记录。")
;const w=Object.entries(t.stats.counts).filter(([e,t])=>t||c.counts[e]).map(([e,t])=>"<tr><th>"+F(e)+"</th><td>"+c.counts[e]+"</td><td>"+t+"</td></tr>").join("")
;return'<section id="vault-preview"><h3>'+(n?"切换前核对":t.source==="本机 HTTP 页面"?"原页面记录核对":"文件检查通过")+"</h3><p>"+F(a(t.created))+" · "+F(t.zone||"本机副本")+(n?"":" · "+(/^[0-9]/.test(t.source)?"v":"")+F(t.source))+"</p>"+"<p>当前　"+F(s(c))+"<br>待用　"+F(s(t.stats))+"</p>"+"<table><thead><tr><th>内容</th><th>当前</th><th>待用</th></tr></thead><tbody>"+w+"</tbody></table>"+l.map(e=>'<p class="warn">'+F(e)+"</p>").join("")+"<p>两份记录分别保存，不合并。切换后随时可以回来。</p>"+(n?"":o("restore","另存一份并核对"))+' <button class="linkbtn" id="vault-cancel">取消</button><div id="vault-report"></div></section>'
}function R(e,t,n){if(!e.timer)return;e.pendingTimer={timer:e.timer,until:t,zone:e.timer.zone||n||qr(),_t:Date.parse(t)};delete e.timer}
const P=e=>Dt.hash([ye.map(t=>Object.keys(e.cols[t]).sort().map(n=>[n,e.cols[t][n]])),e.del,e.drafts]);async function H(e,t){const n=crypto.randomUUID(),a=t.snap
;if(a.cols.meta.timer)delete a.del["meta/pendingTimer"];R(a.cols.meta,t.created,t.zone);Et.validate(a);const s=await P(a);const i=i=>{Ue(i,e.m);if(a.cols.meta.planning?.flowVersion)i.format=21
;i.list[n]={label:"恢复自 "+t.created.slice(0,10),created:Date.now(),backup:t.id,staged:true,imprint:s};i.rev++;return i};if(ge==="idb")return Qe(["control","editions"],true,(e,t,s)=>{i(s);et(e,t,n,a)
;t.put(s,"primary");return{key:n,m:s}});return mt(e=>{const t=i(e.m);e.other[n]=a;return{key:n,m:t}})}async function z(e,t,n=false){const a=(a,s)=>{Ue(a,t)
;if(!Object.hasOwn(a.list,e)||e===a.active)throw Error(qe);if(n)delete a.list[e];else{const t=Date.now();a.list[a.active].pausedAt=t;if(s.timer)R(s,new Date(a.list[e].pausedAt||t).toISOString())
;delete a.list[e].staged;delete a.list[e].imprint;a.active=e;a.epoch++}a.rev++;return a};if(ge==="local")return mt(t=>{const s=t.m.active
;if(!n&&t.other[e].cols.meta.timer)delete t.other[e].del["meta/pendingTimer"];a(t.m,t.other[e].cols.meta);if(!n){t.other[s]=t.snap;t.snap=t.other[e]}delete t.other[e];return t.m})
;return Qe(["control",ze(e)],true,async(t,s,i)=>{const r=t.objectStore(ze(e)),o=He(e,"meta","timer");const c=await Xe(r.get(o)),l={timer:c};a(i,l);if(n){
if(e==="base")r.clear();else r.delete(IDBKeyRange.bound([e],[e,[]]));for(const t of["del","drafts"])s.delete(Pe(e,t))}else if(c){const t=Pe(e,"del"),n=await Xe(s.get(t));delete n["meta/pendingTimer"]
;s.put(n,t);r.delete(o);r.put(l.pendingTimer,He(e,"meta","pendingTimer"))}s.put(i,"primary");return i})}function B(e){Le.marker.list=e.list;const t=h(e);r("versions").innerHTML=t?l("本机保留的其他记录",t):""}
function J(t,n,a){e={key:t,m:n};r("report").innerHTML="<h3>读回核对通过</h3><p>"+F(N(n,t))+" · "+i(Et.stats(a))+" 份文档。正文、编号、删除标记、草稿和关联已核对。</p>"+"<p>切换后，当前这份记录和之后的新增内容都可以分别找回。</p>"+o("switch","确认切换到这份记录")
;if(r("restore"))r("restore").remove();T(r("report"))}function U(){e=null;if(r("result"))r("result").innerHTML=""}function W(){n++;U()}async function V(a){if(t)return;const s=a.id.slice(6),i=++n
;const o=()=>i===n&&ke==="records";const c=async e=>{if(!o())throw Error("操作已取消");q(e);await L();if(!o())throw Error("操作已取消")};const l=e=>{const t=r(e),n=t.value;t.value="";return n};t=true
;a.disabled=true;try{a.closest(".vault-part")?.append(r("messages"));if(s==="transfer")return await O(o);if(s==="cancel"){U();q("已取消，仍在使用原来的记录。");return}if(s==="end"||s==="restart"){
const{timer:e,until:t}=S.meta.pendingTimer,n=g(),a=Math.round(r("seconds").valueAsNumber*1e3);if(!Number.isSafeInteger(a)||a<0||a>366*864e5)throw Error("请核对实际秒数（最多 366 天）。")
;const i=new Date(Date.parse(e.startISO)+a);if(+i>Date.now()||n&&+i>Date.parse(t))throw Error("中断时刻不能晚于备份或当前时间。");const o=Br(e,i).map(e=>({...e,kind:Fr(e.row)?"tlShort":"tl"}))
;if(s==="restart"&&e.taskId)Uc(e.taskId);const c=s==="restart"?{...e,startISO:(new Date).toISOString(),zone:qr()}:undefined;const l=[["meta","pendingTimer"],["meta","timer",c]];if(n)l.push(v(n,i,c))
;await ac(o,l,null,false,()=>{location.hash="tl"},[],n?[[y]]:[]);return}if(s==="create"||s==="read"){const e=s==="create",t=e?l("pass"):"",n=e?l("repeat"):"";const a=r("from").value,i=r("to").value
;if(e&&t!==n)throw Error("两次密码不一致，请重新输入。");if(!e&&(!r("private").checked||a&&i&&a>i))throw Error("请核对日期，并确认导出未加密的私人文字。");await c("正在核对保存中的内容…");const{snap:d,created:u}=await kt(),f=K(new Date(u))
;Et.repairMovedSources(d);await c(e?"正在校验并加密整份记录…":"正在整理所选日期的记录…");const p=e?await Dt.pack(d,t,"7.0.0",u):new Blob([Et.readable(d,a,i)],{type:"text/html;charset=utf-8"});if(!o())return
;if(e)r("log").innerHTML=m("pack",u);C(p,"自我观察本_"+(e?"完整备份_":"阅读版_")+f+(e?".stream":".html"));q(e?"已生成备份并发起下载。请找到下载的文件，在下方重新选择并检查。":"已发起阅读版下载，请妥善保管。");return}if(s==="check"){U()
;const t=r("file").files[0],n=l("unlock");await c("正在解密并核对文件结构、编号与关联…");const a=await Ct(t,n),s=await kt();if(!o())return;e={local:s,data:a};r("log").innerHTML=m("check",Date.now())
;q("文件可以打开。当前记录没有改变。");r("result").innerHTML=_(s,a);T(r("preview"));return}if(s==="restore"){const{local:t,data:n}=e;await c("正在写入独立副本。当前记录仍可使用…");const{key:a,m:s}=await H(t,n);if(!o())return;B(s)
;await c("正在重新读取并逐份比对…");const i=await kt(a);if(!o())return;Ue(i.m,s);if(!ft(i.snap,n.snap))throw Error("新副本与原文件不一致，请保留原文件。");Et.validate(i.snap);q("核对完成，等待你确认。");J(a,s,i.snap);return}
if(a.dataset.version){U();const e=a.dataset.version;await c("正在核对保留的记录…");const t=await kt(),n=await kt(e);if(!o())return;Ue(n.m,t.m);Et.validate(n.snap);const s=n.m.list[e]
;if(s.staged&&await P(n.snap)!==s.imprint)throw Error("副本与文件不一致。请重新选择原文件。");if(!o())return;r("result").innerHTML=_(t,{snap:n.snap,stats:Et.stats(n.snap),created:s.changed||s.created},true)
;J(e,n.m,n.snap);return}if(a.dataset.discard){U();const e=a.dataset.discard,{m:t}=await kt();if(!o()||!await Mr("永久移除「"+N(t,e)+"」？其中独有的记录将无法找回。正在使用的记录不变。","永久移除副本",true)||!o())return
;const n=await z(e,t,true);if(o()){r("active").after(r("messages"));B(n);q("已移除所选副本。")}return}if(s==="switch"){const{key:t,m:n}=e;await c("正在确认其他页面没有新增内容…");await Ye()
;if(!o()||Le.pending.size||Le.errors.size)throw Error(qe);await z(t,n);try{k.setItem("stream20-switch",te())}catch{}location.replace(location.href.split("#")[0]+"#records");location.reload()}
}catch(e){if(o()){const t=e.name==="QuotaExceededError"?"空间不足，请保留备份并腾出空间。":e.name==="AbortError"?"写入中止，请重试。":e.message;q((t||"操作没有完成，请重试。")+" 当前记录未被替换。",true);if(s==="restore"||s==="switch")U()}
}finally{a.disabled=false;t=false}}document.addEventListener("click",e=>{const t=e.target.closest(".vault button");if(t){e.preventDefault();V(t)}});document.addEventListener("change",e=>{
if(e.target===r("file")){W();q("文件已选择，输入密码即可核对。")}});window.addEventListener("storage",e=>{if(e.key===b("stream20-switch")){Le.notice="其他页面已切换记录，请刷新本页。";me(Le.notice)}});async function Y(a){const s=n
;if(t||ke!=="records"||!r("result"))throw Error("preview");const i=await kt();if(t||s!==n||ke!=="records"||!r("result"))throw Error("preview");const o=_(i,a);e={local:i,data:a};r("result").innerHTML=o
;q("账号备份已解密核对。另存副本后还需确认切换，原记录会保留。");T(r("preview"))}return{view:j,leave:W,pendingPause:g,receive:M,previewCloud:Y}})();const Mt=(()=>{const e="account-sync-v1",t=p?.id
;let n=null,a=[],s=false,i=false,r=false,o,c="",l="",u=0,f=false;const m={login:"登录已过期。请保留本机数据并重新登录。",identity:"账号已变化，请核对登录状态。",keys:"本机缺少账号钥匙。请保留记录退出，再登录原账号。",large:"加密备份超过 6 MiB。请先在「我的记录」另存完整备份。",
quota:"云端空间不足，请保留本机记录，联系管理员核对额度。",changed:"云端有其他版本，已暂停上传。请先核对两份记录。",gone:"该版本已轮换，请重新检查云端。",reduced:"本机版本回退或记录明显减少，已暂停上传。请核对云端版本。",local:"本机记录或同步设置已变化，请保留输入并重新打开核对。",empty:"本机没有可确认的正式记录，已阻止上传空备份。",
corrupt:"云端版本解密或校验失败。请保留本机记录，试试其他版本。",preview:"请在「我的记录」完成当前操作后重新核对。",unavailable:"暂时连不上同步服务。请稍后重试。",saving:"本机仍有未完成的保存，请保留页面，等保存完成后重试。",invalid:"备份未通过检查，未上传。请保留本机记录。",edition:"已切换本机记录。请核对云端后重新开启。"}
;const h=e=>{throw Object.assign(Error(e),{syncCode:e})};const y=()=>{w();if(!t||d.signal.aborted||!ve||ge!=="idb")h("identity")};const g=()=>a[0]?.revision||0
;const v=()=>n&&n.edition===Le.active&&n.epoch===Le.epoch;const b=()=>s&&g()!==(n?.base||0);const k=()=>n?c||(!v()?m.edition:b()?m.changed:f?m.reduced:""):"";function x(){if(!t)return""
;const e=(e,t)=>'<button type="button" class="btn ghost sm" data-cloud="'+e+'"'+(i?" disabled":"")+">"+t+"</button> ";const o=i?"正在核对…":!navigator.onLine?"离线，保留在本机":c||k()||(r?"等待同步":l)
;let d='<section class="card" id="account-sync"><h2 class="stage">账号同步</h2>';if(ge!=="idb"||!globalThis.crypto?.subtle)return d+"<p>需要可用的本机主数据库和浏览器加密功能。请保留原记录。</p></section>"
;d+='<p class="fine">'+(n?n.base?"已开启 · 最近同步 "+F(Zl(n.at)):"已开启 · 等待第一份记录":"此设备未开启自动同步")+"</p>"+'<p class="fine">仅同步此账号正在使用的一份记录，含聊天、复盘和草稿。保存后自动加密上传，云端保留最近三版。换设备后先核对，再另存副本。请妥善保管密码和恢复码。</p>'+'<p role="status" class="'+(c||k()?"warn":"fine")+'">'+F(o)+"</p>"
;if(!n||c||b())d+=e("check","检查云端");if(n)d+=e("run","立即同步")+e("off","停止同步");if(s&&(!v()||b()||f)){if(g()&&Le.marker?.list?.[Le.active]?.backup&&u!==g())d+=e("link","核对并开启此副本的同步")
;if(!g()||u===g())d+=e("enable",g()?"以本机为最新版并开启同步":"开启自动同步");else d+='<p class="fine">云端已有记录。请先核对最新版，当前数据不会被覆盖。</p>'}if(s&&!g())d+='<p class="fine">此账号还没有云端备份。</p>'
;for(const t of a)d+='<p class="fine">'+e("view-"+t.revision,"核对第 "+t.revision+" 版")+F(Zl(t.created))+" · "+Math.ceil(t.size/1024)+" KB</p>";return d+'<a href="#records">查找旧记录与本机副本</a></section>'}
function I(){const e=document.getElementById("account-sync");if(e)e.outerHTML=x();if(ve)Ut()}async function E(e="",n){y();const a=new AbortController,s=()=>a.abort(),i=setTimeout(s,45e3)
;d.signal.addEventListener("abort",s,{once:true});try{const s=await fetch("/api/journal"+e,{method:n?"POST":"GET",cache:"no-store",credentials:"same-origin",redirect:"error",signal:a.signal,headers:{
"x-journal-owner":t,...n?{"content-type":"application/json"}:{}},body:n?JSON.stringify(n):undefined});const i=await s.json();y();if(!s.ok)h(Object.hasOwn(m,i.error)?i.error:"unavailable")
;if(i.owner!==t)h("identity");return i}catch(e){if(e.syncCode)throw e;h("unavailable")}finally{clearTimeout(i);d.signal.removeEventListener("abort",s)}}async function D(){const{versions:e}=await E()
;if(!Array.isArray(e)||e.length>3||e.some((t,n)=>!Number.isSafeInteger(t.revision)||t.revision<1||!Number.isSafeInteger(t.created)||t.created>864e13||!Number.isSafeInteger(t.size)||t.size<=0||t.size>8388608||n&&t.revision!==e[n-1].revision-1))h("unavailable")
;a=e;s=true}const O=()=>Qe("control",false,async(t,n,a)=>{Ue(a);return await Xe(n.get(e))||null});async function M(t){y();await Qe("control",true,async(a,s,i)=>{Ue(i)
;if(!Ne(await Xe(s.get(e))||null,n))h("local");if(t)s.put(t,e);else s.delete(e)});n=t}async function j(e){const n=await Qe("control",false,(e,t,n)=>{Ue(n);return Xe(t.get("accountKeys"))})
;if(!n?.mack)h("keys");const a=(new TextEncoder).encode("zwgcb/journal/v1/"+t+"/"+e);return At(new Uint8Array(await crypto.subtle.sign("HMAC",n.mack,a)))}async function C(e){
const{revision:t,payload:n}=await E("?revision="+e);const a=await j(e);if(e!==t||typeof n!=="string"||n.length>8388608)h("corrupt");try{return await Dt.open(new Blob([jt(n)]),a)}catch{h("corrupt")}}
async function T(t,s=false,i=false){const o=t||s?g():n?.base;if(s&&!o)h("changed");if(!t&&!s&&!v())h("edition");if(t&&o&&u!==o)h("changed")
;if(t&&o&&!await Mr("将当前本机记录上传为新版。云端只保留最近三版，最早的一版可能会被移除。确认已核对差异？","使用本机记录",true))return;await D();if(g()!==o)h("changed");if(i&&xt()&&!Le.writeError&&!Le.errors.size){r=true;return}
if(Le.writeError||xt())h("saving");let c;try{c=await kt()}catch{h("saving")}const{snap:d,m:p,created:m}=c;Et.repairMovedSources(d);try{Et.validate(d)}catch{h("invalid")}const y=Et.stats(d)
;if(!Object.entries(y.counts).some(([e,t])=>e!=="未提交草稿"&&t>0)&&!y.from){if(o)h("empty");if(t)await M({base:0,edition:p.active,epoch:p.epoch});l="写下第一份正式记录后会自动同步。";return}const w=await Dt.hash(d)
;const b=Object.entries(y.counts).reduce((e,[t,n])=>t==="未提交草稿"?e:e+n,0);const k={digest:w,edition:p.active,epoch:p.epoch,birth:p.list[p.active].created,rev:p.rev,count:b}
;if(!t&&!s&&o&&(k.birth!==n.birth||p.rev<n.rev||b*2<n.count)){f=true;h("reduced")}f=false;if(!t&&!s&&w===n.digest){l="已核对，内容一致。";return}if((t||s)&&o){const e=await C(o);if(e.digest===w){await M({...k,
base:o,at:a[0].created});l="本机和云端一致，已开启自动同步。";return}if(s)h("changed")}const x=await j(o+1);const I=await Dt.pack(d,x,undefined,m);if(I.size>6*1024*1024)h("large")
;const O=At(new Uint8Array(await I.arrayBuffer()));await Qe("control",false,async(t,a,s)=>{Ue(s);if(!Ne(await Xe(a.get(e))||null,n))h("local")
;if(s.rev!==p.rev||Le.writeError||Le.errors.size)h("saving")});const T=await E("",{base:o,payload:O});if(T.revision!==o+1||!Number.isSafeInteger(T.created)||T.size!==O.length)h("unavailable")
;a=[T,...a].slice(0,3);await M({...k,base:T.revision,at:T.created});u=0;l="已加密同步至第 "+T.revision+" 版。"}async function q(e){if(i)return;clearTimeout(o);i=true;r=false;l=c="";I();try{y()
;const a=async()=>{n=await O();if(e==="off"){await M(null);u=0;f=false;l="已停止此设备的同步，本机和云端记录均保留。";return}if(e==="check"||e==="start"&&!v()){await D();return}if(e.startsWith("view-")){
const t=Number(e.slice(5)),n=await C(t);y();if(ke!=="settings")return;location.hash="records"
;for(let e=0;e<80&&!(ke==="records"&&document.getElementById("vault-result"));e++)await new Promise(e=>setTimeout(e,25));y();await Ot.previewCloud({...n,source:"账号同步 · 第 "+t+" 版"});if(t===g())u=t
;return}await T(e==="enable",e==="link",e==="auto"||e==="start")};if(navigator.locks)await navigator.locks.request("journal-sync:"+t,a);else await a()}catch(e){c=m[e.syncCode]||m.local
;if(e.syncCode==="changed")try{await D()}catch{}if(e.syncCode==="saving"&&n&&!Le.writeError&&!Le.errors.size)L(1e4);if(ke==="records")me(c)}finally{i=false;if(!n)r=false;I();if(r&&n)L()}}
function L(e=4500){if(d.signal.aborted)return;if(i){r=true;return}if(!n){r=false;return}if(!v()||b()||f)return;clearTimeout(o);r=true;o=setTimeout(()=>{if(i||!navigator.onLine)return
;if(xt()&&!Le.writeError&&!Le.errors.size){L();return}void q("auto")},e)}async function N(){if(!t||ge!=="idb")return;await q("start")}document.addEventListener("click",e=>{
const t=e.target.closest?.("#account-sync [data-cloud]");if(t&&!i){e.preventDefault();void q(t.dataset.cloud)}});if(t){addEventListener("offline",I);addEventListener("online",()=>{
if(n)L(800);else if(ve&&ge==="idb")void q("check")});document.addEventListener("visibilitychange",()=>{if(!document.hidden)L(900)});d.signal.addEventListener("abort",()=>clearTimeout(o))}return{
card:x,start:N,schedule:L,issue:k,get updating(){return i}}})();const At=e=>{let t="";for(let n=0;n<e.length;n+=32768)t+=String.fromCharCode(...e.subarray(n,n+32768));return btoa(t)}
;const jt=e=>Uint8Array.from(atob(e.replace(/\s/g,"")),e=>e.charCodeAt(0));async function Ct(e,t){if(!e||e.size>Dt.max||!e.size)throw Error("请选择完整的记录文件，最大 64 MiB。");const n=await e.slice(0,128).text()
;if(!n.trimStart().startsWith("{"))return Dt.open(e,t);const a=()=>{throw Error("无法识别这份旧版文件，请保留原件。")};const s=(e,t)=>st(e)&&Object.keys(e).every(e=>t.includes(e));let i;try{
i=JSON.parse(await e.text())}catch{a()}let r,o={},c,l;if(i?.cipher!==undefined||i?.kdf!==undefined){
if(!s(i,["app","v","kdf","cipher","salt","iv","data"])||i.app!=="自我观察本"||i.v!==1||i.kdf!=="PBKDF2-SHA256-200000"||i.cipher!=="AES-256-GCM")a()
;if(!globalThis.crypto?.subtle||!t)throw Error("请用支持加密的浏览器打开，输入原 GitHub 同步密码。");try{const e=jt(i.salt),n=jt(i.iv);if(e.length!==16||n.length!==12)a()
;const s=await crypto.subtle.importKey("raw",(new TextEncoder).encode(t),"PBKDF2",false,["deriveKey"]);const r=await crypto.subtle.deriveKey({name:"PBKDF2",salt:e,iterations:2e5,hash:"SHA-256"},s,{
name:"AES-GCM",length:256},false,["decrypt"]);const o=await crypto.subtle.decrypt({name:"AES-GCM",iv:n},r,jt(i.data));i=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(o))}catch{
throw Error("旧版同步密码不匹配或文件已损坏。")}if(!s(i,["cols","del","at"]))a();r=i.cols;o=i.del??{};c=i.at;l="旧版 GitHub 加密文件"}else{if(i?.app!=="自我观察本"||!s(i,["app","exportedAt",...ye]))a();r=i;c=i.exportedAt
;l="旧版明文 JSON（不含独立草稿和删除标记）"}if(!st(r)||!ye.every(e=>st(r[e]))||!c||!Number.isFinite(new Date(c).getTime()))a();const d=it(r,o);const u=Object.values(d.cols.hyps),f=d.cols.meta
;let p=u.reduce((e,t)=>Math.max(e,t.no||0),0);if(u.length&&!f.counters)f.counters={hypSeq:p};if(u.length&&(!Number.isSafeInteger(f.counters.hypSeq)||f.counters.hypSeq<p))a()
;for(const e of u)if(e.no==null){if(e.parent||e.child||e.status==="revised")throw Error("此文件仍有未整理的旧假设，请先在原版打开，确认迁移完成后再次导出。");e.no=++f.counters.hypSeq}Et.validate(d);const m=await Dt.hash(d);return{
snap:d,id:m.slice(0,32),digest:m,stats:Et.stats(d),source:l,created:new Date(c).toISOString(),zone:"旧版未记录时区"}}const Tt=p?Mt:(()=>{const e="zwgcb-data-v20.stream",t="zwgcb-data.json",n="guest-sync-v20"
;const a="未启用。访客可将当前这份记录加密后同步到自己的 GitHub 私有仓库。";let s=null,i=false,r=false,o="",c=false,l=null,d=null,u=false,f=null;const m=()=>!p&&ge==="idb"&&ve&&globalThis.crypto?.subtle;function h(){
if(!navigator.onLine)return"离线 · 本机保存";if(!s||p)return"本机保存";if(s.edition!==Le.active)return"同步暂停";return r?"同步中…":c?"同步暂停":u?"等待同步":s.at?"已同步 "+G(new Date(s.at)):"本机保存"}
const y=(e,t)=>'<button type="button" class="btn ghost sm" data-github="'+e+'"'+(r?" disabled":"")+">"+t+"</button>";function g(){if(p)return"";const e=s||f
;let t='<p class="fine">'+(s?"已选择 "+F(s.repo)+"。只同步开启时的这份访客记录，包含未提交的草稿。":f?"原同步设置仍在，此版本不会自动改写旧文件。可取回旧文件或开启独立新版同步。":a)+"</p>"
;if(s?.edition&&s.edition!==Le.active)t+='<p class="warn">当前已切换到另一份记录，同步已暂停。切回原来的记录后可以继续。</p>';if(!m())t+='<p class="fine">需要支持加密和主数据库的浏览器。仍可使用本机备份。</p>';else if(i){
t+='<label class="f">私有仓库<input id="gh-repo" autocomplete="off" value="'+F(e?.repo||"")+'" placeholder="所属用户/仓库名"></label>'+'<label class="f">仅授予这个仓库的内容读写权限<input type="password" id="gh-token" autocomplete="off" placeholder="'+(e?"留空沿用已存密钥":"访问密钥")+'"></label>'+'<label class="f">同步密码，至少 8 位<input type="password" id="gh-pass" autocomplete="new-password" placeholder="'+(e?"留空沿用原密码":"请单独保管")+'"></label>'+'<p class="fine">只有你知道同步密码。设备会保存加密后的连接设置以便重开后继续。此功能不能防止能使用当前浏览器的人访问记录。新版使用独立文件，不会覆盖旧版。</p>'+y("setup","连接并开启同步")+y("old","检查旧版同步文件")+y("cancel","取消")
}else{if(s)t+=y("run","立即同步")+y("open","查看云端记录");if(e)t+=y("old","检查旧版同步文件");t+=y("edit",e?"修改同步设置":"设置同步");if(s)t+=y("off","停止新版同步")}
if(l)t+='<p class="warn">云端与本机内容不同，已停止自动覆盖。可先核对云端文件，恢复为独立副本，原来的记录仍保留。</p>'+y("inspect","核对云端文件")+y("keep","确认使用本机这一份")
;return'<section class="card" id="guest-sync"><h2 class="stage">访客同步</h2><p class="fine">'+F(h())+"</p>"+t+'<p id="gh-state" class="'+(c?"warn":"fine")+'" role="status">'+F(o)+"</p></section>"}
function v(){const e=document.getElementById("guest-sync");if(e)e.outerHTML=g();Ut()}function b(e){throw Error(e)}const x=()=>{w();if(!m())b("当前记录未启用访客同步。")};async function I(){
return Qe("control",false,async(e,t,a)=>{Ue(a);return Xe(t.get(n))})}async function E(e,t){x();let a;if(e){const t=await crypto.subtle.generateKey({name:"AES-GCM",length:256
},false,["encrypt","decrypt"]);const n=crypto.getRandomValues(new Uint8Array(12));const s=await crypto.subtle.encrypt({name:"AES-GCM",iv:n},t,(new TextEncoder).encode(JSON.stringify(e)));a={key:t,
iv:n,bytes:s,id:crypto.randomUUID()}}const i=await Qe("control",true,async(e,t,i)=>{Ue(i);const r=await Xe(t.get(n));if(r?.id!==s?.setting)b("其他页面已变更同步设置，请刷新。");if(a)t.put(a,n);else t.delete(n)
;return i.rev});s=e?{...e,setting:a.id}:null;if(s&&t!==i)queueMicrotask(()=>L(1e3))}function D(e){if(!/^[a-z0-9_-]+\/[a-z0-9_.-]+$/i.test(e.repo)||/\/\.{1,2}$/.test(e.repo))b("请按「用户/仓库」填写仓库名。")
;if(!e.token||!e.pass)b("请填写访问密钥和同步密码。")}async function O(e,t,n=false,a=null){x();D(e);const s=await fetch("https://api.github.com/repos/"+e.repo+t,{headers:{Authorization:"Bearer "+e.token,
Accept:n?"application/vnd.github.raw+json":"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28",...a?{"Content-Type":"application/json"}:{}},method:a?"PUT":"GET",
body:a?JSON.stringify(a):undefined,redirect:"error",credentials:"omit",cache:"no-store",signal:AbortSignal.timeout(6e4)});x();if(t&&!a&&s.status===404)return null
;if([409,422].includes(s.status))b("云端文件已经变化，请再次检查。");if(!s.ok)b("无法连接私有仓库，请核对访问密钥、仓库名和读写权限。");return n?s.blob():s.json()}async function M(e,t){const n=await O(e,"");if(n.private!==true)b("只能使用私有仓库。")
;const a="/contents/"+t,s=await O(e,a);if(!s)return null;if(s.type!=="file"||!s.sha||s.size>Dt.max)b("云端文件结构或大小不受支持。")
;const i=s.encoding==="base64"&&s.content?new Blob([jt(s.content)]):await O(e,a,true);if(!i||i.size!==s.size)b("云端文件下载不完整。");return{sha:s.sha,file:new File([i],t,{type:"application/octet-stream"})}}
async function j(e){if(!e)b("仓库中未找到这份文件。");location.hash="records";for(let t=0;t<60;t++){const t=document.getElementById("vault-file");if(t){const n=new DataTransfer;n.items.add(e);t.files=n.files
;t.dispatchEvent(new Event("change",{bubbles:true}));t.scrollIntoView({block:"center"});document.getElementById("vault-unlock")?.focus();return}await new Promise(e=>setTimeout(e,30))}
b("请重新打开「我的记录」检查文件。")}const C=()=>{const e=e=>document.getElementById("gh-"+e)?.value||"",t=s||f;const n=i?e("repo").trim():t?.repo||"";const a=n===t?.repo;const r={repo:n,
token:e("token").trim()||(a?t.token:""),pass:e("pass")||(a?t.pass:""),edition:Le.active};D(r);return r};async function T(t,n){if(!t||t.edition!==Le.active)b("切回原先的记录再同步。")
;if(t.pass.length<8)b("新版同步密码至少 8 位。可先检查旧文件，再设置新密码。");const a=await kt(),r=a.snap;Et.repairMovedSources(r);const c=await Dt.hash(r),d=await M(t,e);if((d?.sha||null)!==(t.sha||null)){
if(!d)b("云端文件已移除，请重新设置后再上传。");const e=await Dt.open(d.file,t.pass);if(e.digest!==c&&n!==d.sha){l={...d,cfg:t};i=false;b("检测到不同的云端记录，请先核对。")}if(e.digest===c){i=false;l=null;await E({...t,sha:d.sha,
digest:c,at:Date.now()},a.m.rev);o="两份记录一致。";return}}if(!n&&d?.sha===t.sha&&c===t.digest){o="记录已同步。";return}if(n&&d?.sha!==n)b("云端记录已变化，请重新核对。");const u=await Dt.pack(r,t.pass,undefined,a.created)
;const f={message:"更新加密记录",content:At(new Uint8Array(await u.arrayBuffer()))};if(d)f.sha=d.sha;const p=await I();if(p?.id!==s?.setting)b("同步设置有变化，请刷新后重试。");const m=await O(t,"/contents/"+e,false,f)
;if(!m?.content?.sha)b("云端尚未确认写入，请重新检查。");i=false;l=null;await E({...t,sha:m.content.sha,digest:c,at:Date.now()},a.m.rev);o="这份记录已加密同步。"}async function q(n){if(r)return;if(n==="cancel"||n==="edit"){
i=n==="edit";o="";c=false;l=null;v();if(!i)L(1e3);return}if(n==="keep"&&(!l||!await Mr("将用当前这份记录替换云端最新版。请先核对并另存云端文件。","替换云端记录",true)))return
;if(n==="off"&&!await Mr("停止新版自动同步并移除本机新版连接设置？原记录和仓库文件都保留。","停止同步",true))return;if(["setup","run","off","keep"].includes(n)){clearTimeout(d);u=false}r=true;c=false;o="正在检查…";Ut()
;if(document.getElementById("gh-state"))document.getElementById("gh-state").textContent=o;try{x();const a=async()=>{const a=await I();if(a?.id!==s?.setting){clearTimeout(d);u=false;s=null;l=null
;b("另一页面已修改同步设置。本页已停止连接，请刷新。")}if(n==="off"){await E(null);clearTimeout(d);l=null;o="已停止新版同步。";return}if(n==="inspect")return j(l?.file);if(n==="old"||n==="open"){const a=n==="open"?s:!i&&f?f:C()
;const r=await M(a,n==="open"?e:t);await j(r?.file);o="请在「我的记录」输入同步密码，核对文件。";return}const r=n==="setup"?C():n==="keep"?l?.cfg:s
;if(n==="setup"&&s&&r.repo===s.repo&&r.edition===s.edition&&r.pass!==s.pass){const t=await M(s,e);if(!t||t.sha!==s.sha)b("云端文件有变化，请先核对。");await Dt.open(t.file,s.pass);r.sha=s.sha}
await T(r,n==="keep"?l?.sha:null)};if(navigator.locks)await navigator.locks.request("zwgcb-v20-guest-sync",a);else await a()}catch(e){c=true;o=e.name==="Error"?e.message:"同步暂未完成，请检查网络、仓库权限和本机存储。"
}finally{r=false;v()}}function L(e=4e3){if(!s||p||i||l||s.edition!==Le.active)return;u=true;clearTimeout(d);Ut();d=setTimeout(()=>{if(!s||i||l||!navigator.onLine)return;if(r)return L(1e3);u=false
;void q("run")},e)}async function N(){if(!m())return;try{const e=JSON.parse(k.getItem("zwgcb-sync")||"null");if(e?.repo&&e?.token&&e?.pass)f=e}catch{}try{const e=await I();if(e){
const t=await crypto.subtle.decrypt({name:"AES-GCM",iv:e.iv},e.key,e.bytes);s={...JSON.parse((new TextDecoder).decode(t)),setting:e.id};D(s);L(1500)}}catch{c=true;o="本机同步设置暂时无法读取。原记录仍在。"}if(!i)v()}
document.addEventListener("click",e=>{const t=e.target.closest?.("[data-github]");if(t){e.preventDefault();void q(t.dataset.github)}});addEventListener("online",()=>L(900))
;addEventListener("hashchange",()=>{if(i&&location.hash.split("?")[0]!=="#settings"){i=false;L(1e3)}});document.addEventListener("visibilitychange",()=>{if(!document.hidden)L(900)});function _(){
if(p)return"";if(l)return"云端与本机内容不同，已暂停覆盖。请核对两份记录。";if(s&&s.edition!==Le.active)return"已切换记录，同步暂停。切回原记录后可继续。";return c&&navigator.onLine?"同步暂停。"+o:""}return{card:g,label:h,start:N,schedule:L,issue:_,
get updating(){return r||i}}})();const qt=()=>Tt.card();const Lt=()=>Tt.start();function Nt(e,t,n){return yo([[e,t,n]]).catch(e=>{me(e.message===qe?qe:"本机写入失败，请检查存储空间。");throw e})}function _t(e,t){
return Nt(e,t,undefined)}let Rt=false;function Pt(e){if(document.body.classList.contains("has-pager")&&e?.every(([e,t])=>e==="meta"&&t.startsWith("chat:")))return
;if(e?.length&&e.every(([e,t])=>e==="meta"&&(t==="world:v1"||t==="recall:v1"||t.startsWith("memory:"))))return;bp.invalidate();if(Rt)return;Rt=true;queueMicrotask(()=>{Rt=false
;if(!bp.deferRefresh())refresh()})}let Ht=JSON.parse(JSON.stringify(Ee));function zt(){try{vt.setItem(z,JSON.stringify(Ee));Ht=ne(Ee);return true}catch{return false}}function Bt(){zt()}
async function Ft(e){const{type:t,id:n}=e;Qf.forget(e);for(const e of t==="event"?["event:"+n]:t==="day"?["min:"+n.slice(0,10),"evening:"+n.slice(0,10)]:[]){delete Ee[e];delete Ht[e]}return true}
function Jt(e){try{k.setItem("stream20-source-change",JSON.stringify({nonce:te(),removed:e,epoch:Le.epoch}))}catch{}}window.addEventListener("storage",e=>{
if(e.key!==b("stream20-source-change")||!e.newValue)return;let t;try{const n=JSON.parse(e.newValue);if(n.epoch!==Le.epoch)return;t=n.removed}catch{return}if(!t||!ve||!fs(t))return
;const{type:n,id:a}=t,s=n==="day"?a.slice(0,10):a;const i=n==="event"?["event"]:n==="day"?["min","evening"]:[];if(n==="event")delete S.events[a];if(n==="hyp"){delete S.hyps[a]
;if(Ie.hypOpen?.id===a)Ie.hypOpen=null}if(n==="day")S.days[s].evening=null;for(const e of i){delete Ee[e+":"+s];delete Ht[e+":"+s]}if(Se?.key===s&&i.includes(Se.type))Se=null;Qf.forget(t)
;bp.invalidate();render()});function refresh(){if(ke==="records"&&B("#vault-active"))return;Ut();if(ke==="memo"&&wc.doc&&B("#memo-text"))return;if(!Se||!Se.dirty){
if(ke!=="hyps"||!Ie.hypOpen&&!Ie.hypNew)render()}}function Ut(){const e=B("#save-warning"),t=Tt.issue();const n=Le.errors.size>0||Le.writeError
;const a=Le.writeError===qe||Le.errors.size&&Le.inputConflict;const s=n?a?"其他页面已更新。请先复制未保存的输入，再刷新核对。":"本机写入失败。请保留页面，检查存储空间后重试。":t;const i=e.querySelector("span");if(i.textContent!==s)i.textContent=s
;e.hidden=!s;const r=e.querySelector("button");const o=Le.errors.size||wc.dirty;r.hidden=!n;r.textContent=o?"重试保存":"查看处理方法";r.onclick=()=>{if(!o){
i.textContent=a?"请保留当前页面，先复制输入到安全位置，再刷新核对最新版本。":"请保留当前页面，腾出设备空间并允许网站存储，再用原保存按钮重试。不要清除网站数据。";return}for(const e of Le.errors)if(Re.includes(e))gt(e,Le.inputs[e])
;if(wc.dirty)void Ac().catch(e=>me(e.message))};const c=e.querySelector("a");c.hidden=!!n||!t;c.onclick=()=>requestAnimationFrame(()=>B("#account-sync,#guest-sync")?.scrollIntoView({block:"center"}))}
function Wt(e,t){const n=/\.docx$/.test(e)?"application/vnd.openxmlformats-officedocument.wordprocessingml.document":"application/json";const a=t instanceof Blob?t:new Blob([t],{type:n});const s=()=>{
const t=URL.createObjectURL(a),n=document.createElement("a");n.href=t;n.download=e;document.body.appendChild(n);n.click();setTimeout(()=>{URL.revokeObjectURL(t);n.remove()},4e3);return{status:"saved"}
};let i=null;try{i=new File([a],e,{type:n})}catch(e){}const r=!!(window.matchMedia&&window.matchMedia("(pointer: coarse)").matches);let o=false;if(r&&i&&navigator.share&&navigator.canShare){try{
o=navigator.canShare({files:[i]})}catch(e){}}if(o){return navigator.share({files:[i],title:e}).then(()=>({status:"saved"}),e=>{if(e&&e.name==="AbortError")throw{code:"declined"};return s()})}
return Promise.resolve(s())}const Kt=(()=>{const e=()=>({visits:[],stars:[],background:null});const t=e=>typeof e==="string"&&/^[A-Z0-9-]{3,42}$/.test(e);function n(e){
if(!e||e.schema!==1||!Array.isArray(e.scenes)||e.scenes.length<1||e.scenes.length>150)throw Error("catalog");const n=new Set;for(const a of e.scenes){
if(!a||!t(a.id)||n.has(a.id)||!Number.isSafeInteger(a.rev)||a.rev<1||!Number.isInteger(a.seconds)||a.seconds<30||a.seconds>60||!Array.isArray(a.lines)||!a.lines.length||!Array.isArray(a.tags)||a.tags.length>12||a.lines.length>12||![a.name,a.region,a.group,a.pace,...a.tags,...a.lines].every(e=>typeof e==="string"&&e.trim()&&e.length<=160))throw Error("scene")
;n.add(a.id);if(a.thumb!==undefined&&(typeof a.thumb!=="string"||a.thumb.length>5464||!/^UklGR[A-Za-z0-9+/]+=*$/.test(a.thumb)))throw Error("preview")
;for(const e of["portrait","landscape","poster","widePoster","audio","mobile","mobileWide"]){if((e==="mobile"||e==="mobileWide")&&a.media?.[e]===undefined)continue
;const t=a.media?.[e],n="/api/world/media/"+a.id+"/"+e+"/";if(typeof t!=="string"||!t.startsWith(n)||!/^[a-f0-9]{64}$/.test(t.slice(n.length)))throw Error("media")}}return e.scenes}
const a=e=>e.thumb?"data:image/webp;base64,"+e.thumb:"";const s=["08:00","12:00","22:00"];function i(e,{day:t,time:n}){const a=n<"04:00"?s.length:s.filter(e=>n>=e).length
;const i=e.visits.filter(e=>e.day===t&&e.kind==="daily").map(e=>e.scene);const r=s.find(e=>n<e)||"明天 "+s[0];return{left:Math.max(0,a-i.length),seen:i,next:r}}function r(e,t,n){
const a=t=>e.visits.find(e=>e.kind==="daily"&&e.day===t);const s=a(t.day);if(s)return{kind:"view",visit:s};if(i(e,t).left)return{kind:"draw"};const r=a(n);return r?{kind:"view",visit:r}:{
kind:"journal"}}function o(e,t,n,a=false,s=Math.random){const{left:r,seen:o}=i(t,n);if(!a&&!r)return null;const c=t.visits.filter(e=>e.kind===(a?"free":"daily"))
;let l=e.filter(e=>a||!o.includes(e.id));if(!l.length)return null;const d=e=>{const t=l.filter(e);if(t.length)l=t};const u=c[0];if(!u)return l[Math.floor(s()*l.length)];const f=new Map
;for(const e of c)f.set(e.scene,(f.get(e.scene)||0)+1);const p=Math.min(...l.map(e=>f.get(e.id)||0));d(e=>(f.get(e.id)||0)===p)
;const m=new Set(c.slice(0,Math.min(12,Math.max(1,Math.floor(e.length*.56)))).map(e=>e.scene));d(e=>!m.has(e.id));d(e=>e.group!==u.group)
;const h=l.map(e=>(e.region===u.region?1:1.45)*(e.pace===u.pace?.84:1)/(1+.68*e.tags.filter(e=>u.tags.includes(e)).length));let y=s()*h.reduce((e,t)=>e+t,0);return l.find((e,t)=>(y-=h[t])<0)||l.at(-1)
}function c(e,t,n=Math.random){const a=t.visits.find(t=>t.scene===e.id);const s=e.lines.filter(e=>e!==a?.line),i=s.length?s:e.lines;return i[Math.floor(n()*i.length)]}
function l(e,t,n,a,s=false,r=c(e,t)){const{left:o,seen:l}=i(t,n);if(!s&&(!o||l.includes(e.id)))return null;const d={id:a,scene:e.id,rev:e.rev,kind:s?"free":"daily",day:n.day,time:n.time,at:n.at,
name:e.name,region:e.region,group:e.group,pace:e.pace,tags:e.tags.slice(),line:r};return{...t,visits:[d,...t.visits]}}const d=(e,t)=>({...e,
stars:e.stars.includes(t.scene)?e.stars.filter(e=>e!==t.scene):[t.scene,...e.stars]});const u=(e,t)=>({...e,background:e.background===t.id?null:t.id});function f(e,t,n){
if(t==="today")return e.visits.filter(e=>e.day===n);if(t==="stars")return e.stars.map(t=>e.visits.find(e=>e.scene===t)).filter(Boolean);return e.visits}return{empty:e,catalog:n,preview:a,balance:i,
landing:r,choose:o,pickLine:c,arrive:l,toggleStar:d,pin:u,history:f,refreshTimes:s}})();function Vt(){const e=document.createElement("button");e.id="world-invite";e.type="button";e.hidden=true
;e.innerHTML='<span class="ww-fan" aria-hidden="true">'+[0,1,2].map(e=>'<svg viewBox="0 0 40 54"><rect width="40" height="54" fill="var(--sky)"/>'+'<circle cx="27" cy="14" r="7" fill="#fff4c4"/><path d="M0 28 8 22 12 24 22 14 34 28 40 25V54H0Z" fill="var(--peak)"/>'+'<path d="m15 21 7-7 8 9-6-3-2 3-2-4Z" fill="#fff9e4"/>'+'<path d="M0 22Q15 28 22 36L40 32V54H0Z" fill="var(--hill)"/>'+'<path d="M0 46Q11 38 26 34L40 25V54H0Z" fill="var(--land)"/>'+'<path d="M25 35q-15 5-1 8t-6 11H7q24-7 12-10t6-9" fill="#fff3bd"/></svg>').join("")+'</span><span class="ww-call"><small></small><b>抽一张风景</b></span>'+'<span class="ww-go" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16m-6-6 6 6-6 6"/></svg></span>'
;function t(t,n){e.hidden=!n;if(!n)return;const a=t+" · 可抽 "+n+" 张";if(e.dataset.slot===t&&e.dataset.count===String(n))return;e.dataset.slot=t;e.dataset.count=n;e.querySelector("small").textContent=a
;e.setAttribute("aria-label","遇见世界，"+a+"，抽一张风景");for(const t of e.querySelector(".ww-fan").getAnimations?.({subtree:true})||[]){if(t.animationName==="ww-fan")t.currentTime=0}}return{button:e,update:t}
}function Yt(e,t){const n=document.createElement("div");n.className="ww-deck ww-direct ww-preparing";n.append(t.querySelector(".ww-fan").cloneNode(true));e.append(n);return n}
function $t(e,t,n,a,s="",i=document.createElement("div")){i.classList.add("ww-deck","ww-preparing");const r=t.filter(e=>e.id!==n.id);const o=()=>r.splice(Math.floor(Math.random()*r.length),1)[0]
;function c(e,t){const s=document.createElement("div");s.className="ww-print "+t;s.setAttribute("aria-hidden","true");const o=new Image;o.alt="";o.decoding="async"
;o.onload=()=>o.classList.add("ww-developed");o.onerror=()=>o.remove();o.fetchPriority=e===n?"high":"low";const c=Kt.preview(e)
;if(c)o.src=c;else if(e===n||!Xt()&&!matchMedia("(pointer:coarse)").matches&&Math.min(innerWidth,innerHeight)>600)o.src=a?e.media.widePoster:e.media.poster;else{
const e=document.createElement("canvas");Zt(e,["sand","snow","lake"][r.length%3]);e.className="ww-developed";s.append(e);i.append(s);return s}s.append(o);i.append(s);return s}const l=c(n,"ww-chosen")
;const d=document.createElement("div"),u=document.createElement("small"),f=document.createElement("strong");d.className="ww-caption";u.textContent=n.region;f.textContent=n.name;d.append(u,f)
;l.append(d);for(const e of["ww-pass-left","ww-pass-right","ww-left","ww-right","ww-far-left","ww-far-right","ww-pass-left ww-first","ww-pass-right ww-first","ww-left ww-back","ww-right ww-back"]){
if(r.length)c(o(),e)}const p=document.createElement("button");p.type="button";p.className="ww-skip";p.textContent="轻点跳过";p.setAttribute("aria-label","跳过抽卡动画");i.append(p);if(!i.parentNode)e.append(i)
;let m,h=false,y=0;const g=new Promise(e=>{m=e});let v=setTimeout(w,450);Promise.allSettled([...i.querySelectorAll("img")].map(e=>e.decode())).then(w);function w(){
if(!i.classList.contains("ww-preparing"))return;clearTimeout(v);y=performance.now();i.classList.remove("ww-preparing");v=setTimeout(s?E:b,2450)}function b(){i.classList.remove("ww-preparing")
;clearTimeout(v);p.remove();m()}p.onclick=()=>{h=true;i.classList.remove("ww-preparing");for(const e of i.getAnimations({subtree:true}))e.finish();b()};function k(){b();i.remove();i.replaceChildren()}
function x(e){if(!i.isConnected||!p.isConnected||!e.videoWidth||!n.thumb&&y&&performance.now()-y>780)return;const t=document.createElement("canvas");t.width=e.videoWidth;t.height=e.videoHeight;try{
t.getContext("2d").drawImage(e,0,0)}catch{return}t.className="ww-developed";l.querySelector("img")?.remove();l.prepend(t)}function I(){i.classList.add("ww-opening");return l.animate([{
width:l.offsetWidth+"px",height:l.offsetHeight+"px",borderRadius:"14px"},{width:"100%",height:"100%",borderRadius:"0px"}],{duration:510,easing:"cubic-bezier(.5,0,.16,1)",fill:"forwards"}).finished}
async function E(){i.classList.add("ww-reading");p.setAttribute("aria-label","跳过风景短句");try{await I()}catch{b();return}if(!p.isConnected||h)return
;const e=document.createElement("div"),t=document.createElement("span");e.className="ww-intro";e.setAttribute("role","status");for(const e of s.match(/[^，。！？；]*[，。！？；]+|[^，。！？；]+$/gu)||[s]){
const n=document.createElement("span");n.textContent=e;t.append(n)}e.append(t);i.append(e);const n=Math.min(5500,Math.max(3e3,850+s.length*110));e.animate([{opacity:0},{opacity:1,offset:.14},{
opacity:1,offset:.86},{opacity:0}],{duration:n,fill:"both"}).finished.then(b,b)}async function D(){if(h||!l.querySelector(".ww-developed")){k();return}if(!s)try{await I()}catch{k();return}
if(!i.isConnected)return;i.animate([{opacity:1},{opacity:0}],{duration:210,fill:"forwards"}).finished.then(k,k)}return{ready:g,open:D,remove:k,firstFrame:x}}function Zt(e,t){const n=440,a=640
;if(e.dataset.print===t)return;const s=e.getContext("2d",{alpha:false});if(!s)return;e.width=n;e.height=a;e.dataset.print=t;const i=n,r=t==="snow",o=t==="sand";let c=917
;const l=()=>(c=Math.imul(c,1664525)+1013904223>>>0)/4294967296;const d={lake:["#278783","#ffd16c","#ffb349","#d78145","#6a8e6c","#206562","#0d4347","#062936"],
snow:["#092657","#456ca4","#ffc0a0","#b7bdd8","#527db2","#33487b","#222c5b","#141c40"],sand:["#962e33","#ff7737","#ffca63","#e17f33","#b7482a","#853031","#582237","#341e30"]}[t];function u(e,t,...n){
const i=s.createLinearGradient(0,e*a,0,t*a);n.forEach((e,t)=>i.addColorStop(t/(n.length-1),e));return i}const f=(e,t=0,i=1)=>{s.fillStyle=e;s.fillRect(0,t*a,n,a*i)};function p(e,t,r,o){s.fillStyle=o
;s.beginPath();s.arc(e*n,t*a,r*i,0,Math.PI*2);s.fill()}const m=o?.34:r?.69:.5,h=.33,y=.656;f(u(0,y,d[0],d[1],d[2]));const g=s.createRadialGradient(m*n,h*a,0,m*n,h*a,.53*i)
;g.addColorStop(0,r?"#ffdebe47":"#fff8cbdb");g.addColorStop(1,"#fff0a000");f(g);for(let e=0;e<95;e++){s.globalAlpha=l()*.7+.2;p(l(),l()*.47,(25e-5+l()*.0013)*1.7,"#fff9cd")}s.globalAlpha=1
;const v=.124;p(m,h,v,r?"#ffefd4":"#fff8d4");if(t==="snow")p(m-.041,h-.025,v*.93,"#526e9e");s.strokeStyle="#fff4c687";s.lineWidth=1.5;for(const e of[1.16,1.23]){s.beginPath()
;s.arc(m*n,h*a,v*i*e,0,2*Math.PI);s.stroke()}for(let e=0;e<44;e++){const e=l(),t=.24+l()*.33,i=.016+l()*.155;const o=s.createLinearGradient((e-i)*n,0,(e+i)*n,0);o.addColorStop(0,"#ffecd000")
;o.addColorStop(.5,r?"#ffd4bb15":"#fff8de55");o.addColorStop(1,"#fff4cf00");s.fillStyle=o;s.fillRect((e-i)*n,t*a,2*i*n,l()*a*.003)}if(!r){s.strokeStyle="#422c2add"
;for(const[e,t,r]of[[.157,.355,.88],[.205,.337,1.25],[.244,.374,.7],[.28,.34,.52],[.21,.399,.51]]){const o=i*r*.036;s.save();s.translate(e*n,t*a);s.rotate(-.37+l()*.65);s.scale(o,o);s.lineWidth=.087
;s.beginPath();s.moveTo(-1,-.43);s.quadraticCurveTo(-.34,-.45,0,0);s.quadraticCurveTo(.37,-.55,1,-.32);s.stroke();s.restore()}}function w(e,t,i,r=y){const o=[];function c(e,t,n,s,i){if(t-e<=1){
o[e]=Math.min(n,r*a);return}const d=e+t>>1,u=(n+s)/2+(l()-.5)*i;c(e,d,n,u,i*.62);c(d,t,u,s,i*.62)}const d=e.length-1;for(let s=0;s<d;s++)c(Math.floor(n*s/d),Math.floor(n*(s+1)/d),e[s]*a,e[s+1]*a,t*a)
;s.fillStyle=i;s.beginPath();s.moveTo(0,r*a);for(let e=0;e<n;e++)s.lineTo(e,o[e]);s.lineTo(n,o[n-1]);s.lineTo(n,r*a);s.closePath();s.fill();return o}function b(e,t,r,o=y){s.fillStyle=r
;for(let r=0;r<n;r+=1+l()*t*i*.12){const n=e[Math.floor(r)];if(n>o*a-1)continue;const c=Math.min(t*i*(.25+l()**3),(o*a-n)*1.85),d=c*(.095+l()*.095);const u=c<14?4:12;s.beginPath();s.moveTo(r,n-c)
;for(let e=1;e<=u;e++){const t=e/u;s.lineTo(r+d*t*(.7+l()*.5),n-c+t*c);s.lineTo(r+d*t*.4,n-c+t*c-c*.09)}s.lineTo(r,n);for(let e=u;e>0;e--){const t=e/u;s.lineTo(r-d*t*(.6+l()*.65),n-c+t*c)
;s.lineTo(r-d*t*.4,n-c+t*c-c*.09)}s.closePath();s.fill()}}if(o){for(let e=0;e<6;e++){const t=.48+e*.093;s.fillStyle=u(t-.13,t+.1,e%2?"#feb04a":"#ffcf69",d[Math.min(7,e+3)]);s.beginPath();s.moveTo(0,a)
;s.lineTo(0,a*(t-.05));s.bezierCurveTo(.34*n,a*(t+(e%2?.24:-.23)),.53*n,a*(t+(e%2?-.23:.26)),n,a*(t-.01));s.lineTo(n,a);s.fill()}}else{
w([.4,.46,.418,.5,.45,.53,.42,.48,.41,.47,.375],.067,u(.41,.61,d[3],d[2]));w([.421,.53,.48,.58,.495,.564,.51,.42,.5],.064,u(.46,.615,d[4],d[3]))
;w([.536,.478,.563,.595,.63,.57,.524,.495],.038,u(.5,.666,d[5],d[4]));const t=w([.506,.562,.538,.636,.651,.608,.572,.542,.49],.035,u(.52,y,d[6],d[5]));b(t,.011,d[6])
;const o=w([.58,.622,.634,.68,.71,.672,.648,.58],.018,d[6]);b(o,.026,d[6]);const p=Math.floor(y*a);s.save();s.translate(0,p*2);s.scale(1,-1);s.drawImage(e,0,p*2-a,n,a-p,0,p*2-a,n,a-p);s.restore()
;f(u(y,1,d[2]+"8a",d[5]+"cb",d[7]),y);for(let e=0;e<1650;e++){const t=l()**1.8;s.fillStyle=e%3?"#fffbea20":d[7]+"38";s.fillRect(l()*n,p+(a-p)*t,l()*(.012+t*.073)*n,1+l()*t*2)}for(let e=0;e<155;e++){
const e=l()**2;s.fillStyle=r?"#ffe8c47a":"#ffefbba6";s.fillRect((m+(l()-.5)*(.025+e*.28))*n,p+e*a*.21,(.002+l()*.029)*n,1+l()*i*.002)}for(const e of[0,1]){s.save();if(e){s.translate(n,0);s.scale(-1,1)
}const t=e?.846:.79;const i=c;const r=()=>{const n=w(e?[.61,.71,.786,.855,1,1,1,1,1,1]:[.54,.615,.742,.789,1,1,1,1,1],.022,d[7],t);b(n,.135,d[7],t)};r();c=i;s.globalAlpha=.33;s.translate(0,2*t*a)
;s.scale(1,-1);r();s.restore()}}const k=document.createElement("canvas");k.width=k.height=136;const x=k.getContext("2d"),I=x.createImageData(136,136);for(let e=0;e<I.data.length;e+=4){
I.data[e]=I.data[e+1]=I.data[e+2]=l()>.5?255:0;I.data[e+3]=l()*18}x.putImageData(I,0,0);f(s.createPattern(k,"repeat"))}function Gt(e,t,n,a){const s=document.createElement("dialog")
;s.id="world-welcome";s.setAttribute("aria-labelledby","world-greeting")
;const i='<svg viewBox="0 0 40 40" fill="currentColor" aria-hidden="true"><path d="M20 0Q22 18 36 20Q22 22 20 40Q18 22 4 20Q18 18 20 0"/><path d="M9 9 31 31M9 31 31 9" stroke="currentColor"/></svg>'
;const r=["sand","snow","lake"].map(e=>'<span class="ww-ticket"><canvas data-kind="'+e+'"></canvas>'+i+"</span>").join("")
;s.innerHTML='<div class="ww-galaxy" aria-hidden="true"></div>'+'<div class="ww-cover"><time></time><h1 id="world-greeting">今天，去看远方</h1>'+'<button id="world-first" type="button" autofocus><span class="ww-hand" aria-hidden="true">'+r+"</span>"+'<span class="ww-cta"><span>抽一张风景</span><svg aria-hidden="true" viewBox="0 0 28 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M1 10h24m-9-8 9 8-9 8"/></svg></span></button>'+'<div class="ww-response"><span id="world-message" role="status"></span>'+'<button type="button" id="world-journal" hidden>先打开记录本</button></div></div>'
;e.append(s);const o=e=>s.querySelector(e),c=o("#world-first"),l=o("#world-journal");const d=o("#world-message"),u=o("time"),f=o("h1"),p=o(".ww-cta span");let m;const h=()=>{
if(!s.open||s.dataset.view==="replay")return;for(const e of s.querySelectorAll("[data-kind]"))Zt(e,e.dataset.kind)};function y(e,t,n=""){const a=!!t;s.dataset.view=a?"replay":"draw"
;const i=e.day.split("-");u.dateTime=e.day;u.textContent=+i[1]+" 月 "+ +i[2]+" 日  ·  星期"+"日一二三四五六"[new Date(e.day+"T12:00").getDay()];f.textContent=a?t.name:"今天，去看远方";p.textContent=n?"再试一次":"抽一张风景"
;c.hidden=a&&!n;c.disabled=false;l.hidden=!n;d.textContent=n;const r=!s.open;if(r)s.showModal();h();if(!c.hidden&&(r||document.activeElement!==l))c.focus({preventScroll:true})}function g(e){
const t=m=new Image;t.alt="";t.className="ww-film-cover";t.decoding="async";t.onload=()=>{if(t===m&&s.open)s.insertBefore(t,n)};t.src=e}function v(){c.disabled=true;l.hidden=true;d.textContent=""
;s.classList.add("ww-pending");s.append(n)}function w(){if(m){m.onload=null;m.remove();m.removeAttribute("src");m=null}s.classList.remove("ww-pending");t.append(n);c.disabled=false}function b(){
if(!s.open)return;w();s.close();for(const e of s.querySelectorAll("canvas")){e.width=0;delete e.dataset.print}}s.addEventListener("cancel",e=>e.preventDefault())
;s.addEventListener("keydown",e=>e.stopPropagation());a.addEventListener("abort",()=>{b();s.remove()},{once:true});return{el:s,button:c,leave:l,show:y,begin:v,preview:g,end:w,close:b}}function Xt(){
const e=navigator.connection;return!!e?.saveData||/^(slow-2g|2g|3g)$/.test(e?.effectiveType)||e?.downlink>0&&e.downlink<2}function Qt(){try{if(window.stream)en()}catch{
console.warn("遇见世界暂不可用，现有记录不受影响。")}finally{f()}}function en(){if(!t||!ve||d.signal.aborted)return;const n=window.stream,a=B("#river-engine"),s=B("#river-shell"),i=B("#river-hud")
;if(!i||B("#world-home"))return;const o="world:v1",c=Kt,l=d.signal;const u=()=>S.meta[o]||c.empty();const f=()=>innerWidth/innerHeight>1.14;const m=()=>n.mode==="nature";const h=()=>{const e=new Date
;return{day:Y(e),time:U.parts(e).clock,at:e.toISOString()}};const y=matchMedia("(prefers-reduced-motion:reduce)");const g=(e,t,n)=>e.addEventListener(t,n,{signal:l});const v={
globe:"M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M3 12h18M12 3c-5 4-5 14 0 18 5-4 5-14 0-18Z",back:"m14 5-7 7 7 7",arrow:"M4 12h16m-6-6 6 6-6 6",time:"M3 11a9 9 0 1 1 2.3 7M3 5v6h6m3-4v5l3 2",
heart:"M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78Z",
pen:"m15 5 4 4m-16 12 5-1L21 7a2 2 0 0 0 0-3l-1-1a2 2 0 0 0-3 0L4 16zM13 21h8",image:"M3 5q0-2 2-2h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2zM3 17l5-5 4 4 5-6 4 5M8 7.5a1 1 0 1 0 2 0 1 1 0 1 0-2 0",
pin:"M19 10c0 5-7 11-7 11s-7-6-7-11a7 7 0 1 1 14 0M9.5 10a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0",sound:"M3 9h4l5-4v14l-5-4H3zm13 0q3 3 0 6m3-9q6 6 0 12",mute:"M3 9h4l5-4v14l-5-4H3zm13 1 5 5m0-5-5 5",
settings:"M3 8h8m5 0h5M3 16h4m5 0h9M11 8a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0M7 16a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0",pause:"M8 5v14m8-14v14",play:"M6 4v16l13-8Z",
replay:"M3 11a9 9 0 1 1 3 8M3 5v6h6",fit:"M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5",fill:"M3 9h6V3m6 0v6h6m0 6h-6v6m-6 0v-6H3",close:"m6 6 12 12M6 18 18 6",check:"m4 13 5 5L20 6"}
;const b=(e,t=false)=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+(t?"currentColor":"none")+'"><path d="'+v[e]+'"/></svg>'
;const k=(e,t,n,a="")=>'<button type="button" id="world-'+e+'" class="ww-button '+a+'" aria-label="'+n+'" title="'+n+'">'+(t?b(t):"")+"<span>"+n+"</span></button>";const x=()=>k("trail","time","足迹")
;const I=e=>document.getElementById("world-"+e);const E=document.createElement("span");E.id="world-stage";E.setAttribute("aria-hidden","true");B("#river-land").append(E)
;const D=document.createElement("dialog");D.id="world-sheet";D.setAttribute("aria-labelledby","world-title");a.append(D)
;i.insertAdjacentHTML("beforeend",'<div id="world-home" hidden><div class="ww-home-row">'+k("meet","globe","遇见世界","ww-main")+k("footprints","time","足迹")+'</div><span id="world-count"></span></div>'+'<div id="world-view" hidden>'+'<div class="ww-tools">'+k("back","back","回到溪流")+"<div>"+k("sound","mute","开启声音","ww-icon")+x()+k("options","settings","风景设置","ww-icon")+"</div></div>"+'<div id="world-card"><div class="ww-place">'+b("pin")+'<span id="world-region"></span><time id="world-time"></time></div>'+'<h2 id="world-name" aria-live="polite"></h2><p id="world-line"></p>'+'<div class="ww-choices"><div>'+k("like","heart","收藏","ww-small")+k("memo","pen","记一句","ww-small")+k("pin","image","设为背景")+"</div>"+'<div><span id="world-next"></span>'+k("again","","再遇见","ww-main")+"</div></div></div>"+'<div id="world-playbar">'+k("toggle","pause","暂停","ww-icon")+'<input id="world-seek" aria-label="播放位置" type="range" step=".05" min="0" max="1" value="0">'+'<span id="world-timer"></span>'+k("fit","fit","查看完整画幅","ww-icon")+"</div></div>"+'<div id="world-loading" hidden><span role="status">正在打开风景…</span>'+k("cancel","close","取消","ww-icon")+"</div>"+'<div id="world-notice" role="status" hidden></div>')
;I("meet").insertAdjacentHTML("beforeend",b("arrow"));I("again").insertAdjacentHTML("beforeend",b("arrow"));const O=Vt();B("#todaySky").append(O.button);const M=Gt(a,i,I("loading"),l)
;let j=null,C=null,T=null,q=null,L=null,N="",_=false,R=null;let P,H,J,W,K="today",V=false,Z=false,G=true,X=false;let Q=false,ee=false,ne="",ae=false;const ie=()=>!l.aborted&&!ae&&!r
;const re=e=>u().visits.find(t=>t.id===e);const oe=e=>"world-"+e.id;const ce=e=>(S.days[e.day]?.caps||[]).find(t=>t.id===oe(e)&&mi(e.day,t));const le=(e,t)=>{const n=I(e)
;n.querySelector("span").textContent=t;n.setAttribute("aria-label",t);n.title=t};const de=(e,t)=>I(e).setAttribute("aria-pressed",String(!!t));function ue(e,t,n=false){const a=I(e),s=t+Number(n)
;if(a.dataset.icon!==s){a.dataset.icon=s;a.querySelector("svg").outerHTML=b(t,n)}}function fe(e){clearTimeout(H);I("notice").textContent=e;I("notice").hidden=false
;H=setTimeout(()=>I("notice").hidden=true,3700)}function pe(){if(D.open)D.close()}async function me(t){w();if(j)return j;if(C&&!C.signal.aborted)return C.result;const n=C={
signal:t?AbortSignal.any([l,t]):l};n.result=(async()=>{const{status:t,data:a}=await e("/api/world/catalog",{"x-journal-owner":p?.id||"guest","x-world-delivery":"1"},n.signal,[1e4,18e3])
;if(t===401||t===403)throw Error("login");if(t!==200)throw Error("network");n.signal.throwIfAborted();const s=c.catalog(a);w();if(!ie())throw Error("gone");j=s;return s})().finally(()=>{
if(C===n)C=null});return n.result}function he(){if(!ie())return;const e=u(),t=h(),n=c.balance(e,t);O.update(c.refreshTimes[n.seen.length+n.left-1],n.left)
;const a=V?"自由体验 · 不占今天的次数":(n.left?"还可遇见 "+n.left+" 次 · ":"")+n.next+" 刷新";const i=n.seen.length?"回看今天":"查看足迹";le("meet",V||n.left?"遇见世界":i);I("count").textContent=a
;I("footprints").hidden=!V&&!n.left&&!n.seen.length;if(D.open&&ne==="history")D.querySelector(".ww-guide").textContent=Je(n);I("home").hidden=!!T;I("view").hidden=!T
;s.classList.toggle("world-viewing",!!T);document.body.classList.toggle("world-viewing",!!T&&m());if(!T)return;const{v:r,scene:o}=T,l=e.background===r.id,d=e.stars.includes(r.scene)
;I("region").textContent=r.region;I("time").dateTime=r.at;I("time").textContent=(r.kind==="free"?"自由体验":r.day===t.day?"今天 "+r.time:r.day.slice(5).replace("-",".")+" "+r.time)+(l?" · 当前背景":"")
;I("name").textContent=r.name;I("line").textContent=r.line;I("line").hidden=!G;I("next").textContent=a;le("again",V||n.left?"再遇见":i);ue("like","heart",d);de("like",d);le("like",d?"已收藏":"收藏")
;le("memo",Ee["world:"+r.id]?"续写":ce(r)?"看手记":"记一句");le("pin",l?"恢复溪流":"设为背景");de("pin",l);de("fit",Z);le("fit",Z?"铺满画面":"查看完整画幅");ue("fit",Z?"fill":"fit");E.classList.toggle("ww-fit",Z)
;I("seek").max=o.seconds;we()}function ye(){de("sound",X);ue("sound",X?"sound":"mute");le("sound",X?"关闭声音":"开启声音")}
const ge=e=>[Math.floor(e/60),Math.floor(e%60)].map(e=>String(e).padStart(2,"0")).join(":");function we(){if(!T)return;const{video:e,scene:t}=T,n=e.currentTime||0;I("seek").value=n
;I("timer").textContent=ge(n)+" / "+ge(t.seconds);const a=e.ended;ue("toggle",a?"replay":e.paused?"play":"pause",e.paused&&!a);le("toggle",a?"重播":e.paused?"播放":"暂停")}
const be=document.createElement("audio");be.id="world-soundtrack";be.preload="none";be.hidden=true;be.disableRemotePlayback=true;a.append(be);function xe(){be.pause();be.removeAttribute("src")
;be.load();X=false;ye()}function Ie(e=false){if(!T||!X||!be.readyState)return;const t=T.video.currentTime;if(e||Math.abs(be.currentTime-t)>.45)try{be.currentTime=Math.min(t,be.duration||t)}catch{}}
function De(){if(!T||!X||document.hidden||D.open||!m())return;const{video:e,scene:t}=T;if(be.getAttribute("src")!==t.media.audio)be.src=t.media.audio;if(e.paused||e.ended)return;Ie()
;if(be.paused)be.play().catch(t=>{if(t.name==="AbortError"||T?.video!==e||!X)return;xe();fe("声音未能开启，轻点扬声器重试")})}g(be,"loadedmetadata",()=>Ie(true));g(be,"error",()=>{if(X&&be.hasAttribute("src")){xe()
;fe("配声暂不可用，仍可静音观看")}});function Oe(){const e=T?.video;if(!e||D.open||document.hidden||!m())return;if(e.ended)e.currentTime=0;e.play().catch(()=>{if(T?.video===e)fe("轻点播放继续观看")});De()}function Me(e){
if(!e)return;e.pause();e.remove();e.removeAttribute("poster");e.removeAttribute("src");e.load()}function Ae(e){const t=t=>()=>{if(T?.video===e)t()};const n=T,{scene:a,landscape:s}=n
;const i=s?a.media.mobileWide:a.media.mobile;if(i&&!n.light){let i,r;const o=n.cancelSwitch=()=>{clearTimeout(i);if(r){r.ctrl.abort();Me(r.video);r=null}}
;const c=()=>ie()&&T===n&&!q&&m()&&!document.hidden&&!D.open&&!e.paused&&!e.ended&&!e.seeking&&e.readyState<3&&navigator.onLine!==false;const l=n.checkWait=()=>{if(!c()||r)return;clearTimeout(i)
;i=setTimeout(async()=>{if(!c()||r)return;const t=r={ctrl:new AbortController};try{const i=await _e(a,s,t,e.currentTime,false,true);if(r!==t||!c())return;r=null;T={scene:a,v:n.v,landscape:s,video:i,
light:true};Ae(i);i.classList.add("ww-shown");Me(e);Ie(true);Oe()}catch{}finally{if(r===t)o()}},4e3)};for(const n of["waiting","seeked"])e.addEventListener(n,t(l))
;for(const t of["playing","pause","ended","seeking","error"])e.addEventListener(t,o)}e.addEventListener("timeupdate",t(()=>{we();if(!e.paused&&!e.seeking)Ie()}));e.addEventListener("playing",t(()=>{
we();De()}));e.addEventListener("waiting",t(()=>be.pause()));e.addEventListener("seeking",t(()=>be.pause()));e.addEventListener("seeked",t(()=>{we();Ie(true);if(!e.paused)De()}))
;for(const n of["pause","ended"])e.addEventListener(n,t(()=>{be.pause();we()}));e.addEventListener("error",t(()=>{xe();fe("播放中断，轻点播放可重新载入");we()}))}function je(){N="";if(L){L.remove()
;L.removeAttribute("src");L=null}}async function Ce(){if(M.el.open||q)return;const e=re(u().background);if(!e||m()||n.mode==="other"||!ie()){je();return}try{
const t=await me(),a=t.find(t=>t.id===e.scene);if(!a||u().background!==e.id||m()||n.mode==="other"||M.el.open||q||!ie())return;const i=f()?a.media.widePoster:a.media.poster;if(i===N)return;je();N=i
;const r=L=document.createElement("img");r.alt="";r.decoding="async";r.onload=()=>{if(r===L){r.className="ww-shown";s.classList.add("world-poster");n.view.visible(false)}};r.onerror=()=>{if(r===L){
je();s.classList.remove("world-poster");n.view.visible(n.mode!=="other")}};E.append(r);r.src=i}catch{}}function Te(e){if(e)T?.cancelSwitch?.();const t=q;if(!e&&t&&(t.deck||t.opening||t.landing)){
s.classList.remove("ww-drawing");I("loading").querySelector("[role=status]").textContent="正在打开风景…";if(!t.deck)t.opening?.remove();else if(t.landing||!t.revealed){t.deck.remove();R=null}}q=e
;n.setWorldActive(!!e||!!T||M.el.open);for(const t of["meet","again","back","toggle","footprints","trail","options","pin","memo","like","sound","fit","seek"])I(t).disabled=!!e;clearTimeout(P)
;I("loading").hidden=true;if(!e&&t?.landing){if(t.revealed||!ie())M.close();else if(M.el.open){M.end();at(t)}}if(e&&e.type!=="rotate"){I("cancel").disabled=false;P=setTimeout(()=>{
if(q===e)I("loading").hidden=false},420)}}function qe(){const e=q;if(!e)return;e.ctrl.abort();Me(e.video);Te(null)}function Le(){qe();clearTimeout(J);R?.remove();R=null;pe();Q=ee=false;const e=T
;e?.cancelSwitch?.();T=null;Me(e?.video);xe();je();s.classList.remove("world-poster","world-viewing");document.body.classList.remove("world-viewing");n.setWorldActive(M.el.open)
;I("notice").hidden=true;he()}function _e(e,t,n,a=0,s=true,i=Xt()){const r=document.createElement("video");n.video=r;r.muted=r.defaultMuted=true;r.playsInline=true;r.setAttribute("playsinline","")
;r.setAttribute("webkit-playsinline","");r.disablePictureInPicture=true;r.disableRemotePlayback=true;r.preload="auto";r.setAttribute("aria-hidden","true")
;const o=c.preview(e)||(t?e.media.widePoster:e.media.poster);if(n.landing&&n.type==="view")M.preview(o);else r.poster=o;E.append(r);return new Promise((o,c)=>{const l=new AbortController,d={
signal:l.signal};const u=e=>w(Error(e));const f=()=>{if(r.readyState<2||r.seeking||!Number.isFinite(r.duration))return;if(Math.abs(r.duration-e.seconds)>.35)return u("duration");if(!s||!r.paused)w()}
;const p=()=>u("stop");let m;const h=()=>{clearTimeout(m);m=setTimeout(()=>u("timeout"),25e3)};const y=setTimeout(()=>{
if(q===n&&n.video===r)I("loading").querySelector("[role=status]").textContent="网络较慢，正在缓冲…"},11e3);const g=!i&&(t?e.media.mobileWide:e.media.mobile);const v=setTimeout(()=>u("timeout"),g?1e4:9e4);h()
;for(const e of["progress","loadedmetadata","loadeddata","canplay"])r.addEventListener(e,h,d);function w(e){if(l.signal.aborted)return;clearTimeout(y);clearTimeout(m);clearTimeout(v);l.abort()
;n.ctrl.signal.removeEventListener("abort",p);if(e)c(e);else o(r)}n.ctrl.signal.addEventListener("abort",p,{once:true});r.addEventListener("loadedmetadata",()=>{if(a>0)try{
r.currentTime=Math.min(a,e.seconds-.06)}catch{}},d);for(const e of["playing","loadeddata","canplay","seeked","timeupdate"])r.addEventListener(e,f,d)
;if(n.deck)r.addEventListener("loadeddata",()=>n.deck.firstFrame(r),{...d,once:true});r.addEventListener("error",()=>u("video"),d);const b=t?e.media.landscape:e.media.portrait
;const k=t?e.media.mobileWide:e.media.mobile;r.src=k&&i?k:b;const x=()=>{if(!l.signal.aborted)r.play().then(f).catch(e=>u(e.name==="NotAllowedError"?"gesture":"video"))}
;if(n.deck)n.deck.ready.then(x);else if(s)x();else r.load()})}function Re(){clearTimeout(J);if(y.matches||!m())return;n.quiet(true);J=setTimeout(()=>{if(m()&&T&&n.isQuiet)n.quiet(false)},1700)}
function Pe(){const e=c.balance(u(),h());if(!e.left&&!V){Ue(e.seen.length?"today":"all");return}He("draw")}async function He(e,t=null,a=false,i=false){if(!ie()||q||_||!m()||document.hidden)return
;Q=false;pe();if(n.isQuiet)n.quiet(false);const r={ctrl:new AbortController,type:e,landing:i,day:h().day};Te(r);I("notice").hidden=true;const l=e==="rotate",d=e==="draw",p=T
;const g=()=>q===r&&ie()&&m()&&!document.hidden;try{if(i){M.begin();I("loading").querySelector("[role=status]").textContent=d?"正在抽取风景":"正在打开风景…"}if(a){r.opening=Yt(s,O.button)
;s.classList.add("ww-drawing");I("loading").querySelector("[role=status]").textContent="正在抽取风景";I("loading").hidden=false}const e=j||await me(r.ctrl.signal);if(!g())return
;const m=d?c.choose(e,u(),h(),V):e.find(e=>e.id===t?.scene);if(!m){if(i)throw Error("unavailable");if(d)Ue("today");else fe("这段风景暂时下架，足迹和手记仍保留");return}const v=f(),b=!l||!p.video.paused
;const k=d?c.pickLine(m,u()):null;if(d&&!y.matches&&typeof Element.prototype.animate==="function"){R?.remove();R=r.deck=$t(i?M.el:s,e,m,v,G?k:"",r.opening);if(!i)s.classList.add("ww-drawing")
;clearTimeout(P);I("loading").hidden=false;const t=I("loading").querySelector("[role=status]");t.textContent="正在抽取风景";r.deck.ready.then(()=>{if(q===r)t.textContent="正在打开风景…"})}
let x,E=!!(v?m.media.mobileWide:m.media.mobile)&&(Xt()||l&&p.light);const D=e=>_e(m,v,r,l?p.video.currentTime:0,b,e);try{try{x=await D(E)}catch(e){
if(!g()||navigator.onLine===false||!(v?m.media.mobileWide:m.media.mobile)||!(e.message==="video"||e.message==="duration"||!E&&e.message==="timeout"))throw e;Me(r.video);r.video=null;E=!E;x=await D(E)}
}catch(e){if(!g()||e.message!=="gesture"||l)throw e;const t=r.video;I("loading").hidden=false;const n=document.createElement("button");n.id="world-play-now";n.type="button";n.className="ww-button"
;n.textContent="轻点播放";I("loading").prepend(n);I("loading").querySelector("span[role]").hidden=true;try{await new Promise((e,a)=>{let s;const i=n=>{clearTimeout(s)
;r.ctrl.signal.removeEventListener("abort",o);t.removeEventListener("error",c);n?a(Error(n)):e()};const o=()=>i("stop"),c=()=>i("video");r.ctrl.signal.addEventListener("abort",o,{once:true})
;n.onclick=()=>{n.disabled=true;s=setTimeout(c,25e3);t.play().then(()=>i(),c)};t.addEventListener("error",c,{once:true})})
;if(!Number.isFinite(t.duration)||Math.abs(t.duration-m.seconds)>.35)throw Error("duration");x=t}finally{n.remove();I("loading").querySelector("span[role]").hidden=false}}if(!g())return;w();if(l){
const e=Math.min(p.video.currentTime,m.seconds-.06);if(Math.abs(x.currentTime-e)>.12)x.currentTime=e}if(d){const e=h();if(r.day!==e.day)throw Error("rollover")
;const n=S.meta[o],a=c.arrive(m,u(),e,te(),V,k);if(!a)throw Error("changed");I("cancel").disabled=true;_=true;try{await yo([["meta",o,a]],[["meta",o,n]])}catch{throw Error("changed")}finally{_=false}
t=a.visits[0]}if(!g())return;T={scene:m,v:t,video:x,landscape:v,light:E};r.video=null;be.pause();n.setWorldActive(true);je();s.classList.remove("world-poster");if(i){x.classList.add("ww-arrived")
;r.revealed=true}Ae(x);x.classList.add("ww-shown");if(p){p.video.pause();p.video.classList.remove("ww-shown");setTimeout(()=>Me(p.video),y.matches?0:420)}if(X)De();ye();he();if(r.deck&&!i){
r.revealed=true;r.deck.open()}if(d||i)Re();if(!l&&!d&&I("back").isConnected)I("back").focus({preventScroll:true});if(v!==f())ze()}catch(t){if(!g())return;if(n.isQuiet)n.quiet(false);if(i){
if(t.message!=="rollover")r.error=t.message==="login"?"当前身份已变化，请刷新后重试":t.message==="changed"?"记录有变动，请刷新后重试":!navigator.onLine?"网络已断开，联网后再试":d?"风景未载入，抽卡次数已保留":"暂时无法播放这张风景";return}
if(t.message==="login"){j=null;fe("当前身份已变化，请刷新后重试")
}else if(t.message==="changed")fe("记录已变化或未能保存，刷新后再试");else if(l)fe("另一种画幅暂不可用，继续播放当前版本");else if(!navigator.onLine)fe("连接网络后再看风景，次数已保留");else fe(d?"风景加载失败，本次不消耗次数，轻点重试":"暂时无法播放，请稍后再试")
;if(p&&!p.video.ended&&p.video.paused&&e==="view")Oe()}finally{if(r.video)Me(r.video);if(q===r)Te(null);T?.checkWait?.()}}function ze(){clearTimeout(W);W=setTimeout(()=>{
if(!ie()||document.hidden)return;if(T&&!q&&!D.open&&f()!==T.landscape)He("rotate",T.v);else if(!m())Ce()},330)}async function Be(e){if(!T||q||_)return;_=true;try{w()
;const t=e==="pin"?c.pin(u(),T.v):c.toggleStar(u(),T.v);await yo([["meta",o,t]]);he();if(e==="pin")fe(t.background?"已设为背景，回到今天即可看见":"已恢复溪流背景")}catch{fe("未能保存这次修改，请刷新后重试")}finally{_=false}}
function Fe(e,t,n,a=""){const s=!D.open;ne=n;if(s){Q=!!T&&!T.video.paused;T?.video.pause();be.pause()}D.dataset.panel=n
;D.innerHTML='<div class="ww-panel"><header><h2 id="world-title">'+F(e)+"</h2><div>"+a+k("dismiss","close","关闭","ww-icon")+'</div></header><div class="ww-scroll">'+t+"</div></div>"
;I("dismiss").onclick=pe;if(s)D.showModal();else I("dismiss").focus({preventScroll:true})}function Je(e){return"重看不占用次数 · "+(V?"已开启自由体验":e.left+" 次可用 · "+e.next+" 刷新")}function Ue(e="today",t=20){K=e
;const n=u(),a=h().day,s=c.history(n,e,a)
;const i=[["today","今天"],["stars","收藏"],["all","全部"]].map(([t,n])=>'<button type="button" aria-pressed="'+(t===e)+'" data-filter="'+t+'">'+n+"</button>").join("");const r=s.slice(0,t).map(e=>{
const t=j?.find(t=>t.id===e.scene),s=ce(e),i=Ee["world:"+e.id]
;return'<article class="ww-row"><button type="button" data-play="'+F(e.id)+'">'+(t?'<img loading="lazy" alt="" src="'+F(c.preview(t)||t.media.poster)+'">':"<i>"+b("image")+"</i>")+"<span><small>"+F((e.day===a?"今天":e.day)+" "+e.time)+(e.kind==="free"?" · 自由体验":"")+(n.background===e.id?" · 当前背景":"")+"</small><b>"+F(e.name)+"</b><em>"+F(s?.fact||e.line)+"</em></span></button>"+'<button type="button" data-note="'+F(e.id)+'" aria-label="'+(i?"续写手记":s?"查看手记":"记一句")+'">'+b("pen")+"<small>"+(i?"续写":s?"手记":"记一句")+"</small></button></article>"
}).join("");const o=e==="stars"?"轻点风景上的爱心，就能在这里重看。":e==="all"?"遇见的风景会留在这里。":"今天还没有遇见风景。"
;Fe("足迹",'<div class="ww-tabs">'+i+"</div>"+(r||'<p class="ww-empty">'+o+"</p>")+(s.length>t?'<button type="button" id="world-more">查看更多</button>':"")+'<div class="ww-guide">'+Je(c.balance(n,h()))+"</div>","history",k("prefs","settings","风景设置","ww-icon"))
;I("prefs").onclick=()=>We(true);for(const e of D.querySelectorAll("[data-filter]"))e.onclick=()=>Ue(e.dataset.filter)
;for(const e of D.querySelectorAll("[data-play]"))e.onclick=()=>He("view",re(e.dataset.play));for(const e of D.querySelectorAll("[data-note]"))e.onclick=()=>Ke(re(e.dataset.note),true)
;if(I("more"))I("more").onclick=()=>{const n=D.querySelector(".ww-scroll").scrollTop;Ue(e,t+20);D.querySelector(".ww-scroll").scrollTop=n};if(!j&&s.length)me().then(()=>{
if(D.open&&ne==="history"&&K===e)Ue(e,t)}).catch(()=>{})}function We(e){
const t=(e,t,n,a)=>'<button type="button" class="ww-option" id="world-'+e+'" role="switch" aria-checked="'+a+'"><span><b>'+t+"</b><small>"+n+"</small></span><i></i></button>";const n=T?.scene||j?.[0]
;Fe("风景设置",t("words","显示风景文字","只影响这次打开的页面",G)+t("free","自由体验","连续观看全部风景，不占用每日次数。刷新后恢复日常模式。",V)+'<div class="ww-help">按记录本的时区，每天 '+c.refreshTimes.join("、")+" 各增加一次机会。可以累积到次日凌晨 4 点，重看不计次。手记存入遇见那天的随手记。</div>"+"<details><summary>素材与配声</summary><p>"+(n?F(n.source)+"<br>画面署名 "+F(n.mark)+"<br>":"")+'个人使用 · 保留原剪辑顺序。配声由溪水、山风与林间环境音混合而成。</p><p>鸟鸣节选自 Diana Tudor 的 <a rel="noreferrer" target="_blank" href="https://commons.wikimedia.org/wiki/File:Common_Blackbird_song_%28Turdus_merula%29.ogg">Common Blackbird song</a>，按 <a rel="noreferrer" target="_blank" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> 使用，已剪辑、变速、滤波、混合和转码。</p></details>',"options",e?k("to-trail","time","足迹"):"")
;if(e)I("to-trail").onclick=()=>Ue(K);I("words").onclick=()=>{G=!G;I("words").setAttribute("aria-checked",String(G));he()};I("free").onclick=()=>{V=!V;I("free").setAttribute("aria-checked",String(V))
;he()}}function Ke(e,t=false){if(!e)return;const n="world:"+e.id,a=ce(e),s=Ee[n],i=a?.fact||"";const r=e.day+" · "+e.name
;Fe(a?"风景手记":"记一句",'<p class="ww-note-at">'+F(r)+'</p><label for="world-memo-text">'+F(e.line)+"</label>"+'<textarea rows="5" id="world-memo-text" maxlength="6000" placeholder="此刻，想留下什么？" aria-label="风景手记"></textarea>'+'<div class="ww-note-bottom"><span role="status" id="world-hint">保存到这一天的随手记</span>'+k("save","","保存手记","ww-main")+"</div>","memo",t?k("to-trail","time","足迹"):"")
;if(t)I("to-trail").onclick=()=>Ue(K);const c=I("memo-text"),l=I("save"),d=I("hint");c.value=s?.text??i;const u=()=>{l.disabled=!c.value.trim()||c.value.trim()===i};u();c.oninput=()=>{
if(c.value===i||!c.value.trim())delete Ee[n];else Ee[n]={text:c.value};const e=zt();d.textContent=e?Ee[n]?"草稿 · 尚未写入随手记":"保存到这一天的随手记":"草稿暂未保存，请保留此页";u()};l.onclick=async()=>{
if(_||!c.value.trim()||!ie())return;const s=se(e.day),i=oe(e),r=s.caps.find(e=>e.id===i);if(pi.has(fi(e.day,i))||!Ne(r,a)||!re(e.id)){d.textContent="原记录已变，请先核对随手记";return}_=true
;l.disabled=c.disabled=I("dismiss").disabled=true;if(t)I("to-trail").disabled=true;try{w();const a={...r||{id:i,at:e.at,emos:[],inten:0,quote:"",body:[],did:"",wanted:"",care:"",tags:["遇见世界",e.name],
hyp:null,hypKind:"sup",done:false},fact:c.value.trim()};s.caps=r?s.caps.map(e=>e.id===i?a:e):s.caps.concat(a);await yo([["days",e.day,s],...Mn(e.day,a,r)],[["meta",o,S.meta[o]]],[[z,n]]);delete Ee[n]
;delete Ht[n];he();if(t)Ue(K);else{pe();fe("已写入 "+e.day.slice(5).replace("-"," 月 ")+" 日的随手记")}}catch{d.textContent="没有写入，请保留文字并核对本机记录";l.disabled=c.disabled=I("dismiss").disabled=false
;if(t)I("to-trail").disabled=false}finally{_=false}};if(!i)c.focus({preventScroll:true})}const Ve=(e,t)=>g(I(e),"click",t);Ve("meet",Pe);Ve("again",Pe);Ve("cancel",()=>{if(q?.landing){
q.dismiss=q.type==="view";qe();return}qe();fe("已取消，次数已保留")});Ve("footprints",()=>Ue(u().visits.some(e=>e.day===h().day)?"today":"all"));Ve("trail",()=>Ue("today"));Ve("options",()=>We(false))
;Ve("back",()=>{Le();I("meet").focus({preventScroll:true})});Ve("like",()=>Be("star"));Ve("pin",()=>Be("pin"));Ve("memo",()=>Ke(T?.v));Ve("sound",()=>{if(X){xe();return}X=true;ye()
;if(T.video.paused)Oe();else De()});Ve("toggle",()=>{if(T.video.error){He("view",T.v);return}if(T.video.paused)Oe();else T.video.pause()});Ve("fit",()=>{Z=!Z;he()});g(I("seek"),"input",()=>{
if(T)T.video.currentTime=Math.min(+I("seek").value,T.scene.seconds-.01)});g(D,"click",e=>{e.stopPropagation();if(e.target===D&&!_)pe()});g(D,"cancel",e=>{if(_)e.preventDefault()});g(D,"keydown",e=>{
e.stopPropagation();if(ne==="memo"&&(e.ctrlKey||e.metaKey)&&e.key==="Enter"&&!e.isComposing){e.preventDefault();I("save").click()}});g(D,"close",()=>{if(D.open)return;ne="";D.replaceChildren();he()
;if(Q&&!document.hidden&&T&&m())Oe();Q=false;ze()});g(window,"river-mode",()=>{if(!m()){Le();Ce();return}if($e)return;const e=re(u().background);if(e)He("view",e);else if(!j)me().catch(()=>{});he()})
;g(window,"river-quiet",e=>{if(!e.detail)clearTimeout(J)});function Ye(){he();if(M.el.open&&!q&&!document.hidden)st()}g(window,"stream:minute",Ye);g(window,"stream:zone",Ye);g(window,"pageshow",he)
;g(window,"resize",ze);g(window,"online",()=>{if(!m())Ce()});g(document,"visibilitychange",()=>{if(document.hidden){qe();ee=!!T&&!T.video.paused;T?.video.pause();be.pause();clearTimeout(J)}else{
if(ee&&!D.open&&T)Oe();ee=false;he();ze();const e=h();if(M.el.open||et||Qe!==e.day&&Xe(e).kind==="draw")st()}});g(window,"pagehide",()=>{qe();be.pause();T?.video.pause()});let $e=false;function Ze(){
$e=true;try{document.dispatchEvent(new CustomEvent("stream20:river",{detail:"nature"}))}finally{$e=false}}const Ge=()=>ke==="home"&&["","#home"].includes(location.hash)
;const Xe=e=>c.landing(u(),e,$(e.day,-1));let Qe="",et=false,tt="";function nt(){M.close();tt="";et=false;n.setWorldActive(!!T);if(m())document.dispatchEvent(new CustomEvent("stream20:river",{
detail:"return"}))}function at(e){if(e.dismiss||!Ge()){nt();return}tt=e.error||"";st()}function st(e=false){if(!ie()||q||_)return;if(!Ge()){if(M.el.open)nt();return}
if(!M.el.open&&(m()||Se||B("dialog[open]")||document.activeElement?.matches("input,textarea,select,[contenteditable]")))return;if(document.hidden){et=true;return}et=false;const t=h(),a=Xe(t)
;if(Qe&&Qe!==t.day)tt="";Qe=a.kind==="draw"||a.visit?.day===t.day?t.day:"";if(a.kind==="journal"){if(M.el.open)nt();return}if(e)tt="";M.show(t,a.visit,tt);n.setWorldActive(true)
;if(tt||a.kind==="draw"&&!e)return;if(!m())Ze();if(m())He(a.kind,a.visit,false,true);else nt()}g(M.button,"click",()=>st(true));g(M.leave,"click",nt);g(window,"hashchange",()=>{if(M.el.open&&!Ge()){
nt();qe()}});g(O.button,"click",()=>{if(!ie()||q||_||m())return;if(!c.balance(u(),h()).left){he();return}Ze();if(m())He("draw",null,true)});g(document,"click",e=>{
const t=e.target.closest?.("[data-world-link]");if(!t||!ie())return;const n=re(t.dataset.worldLink);if(!n)return;if(t.closest("#day-summary")&&B("#day-summary").open)ns();Ze();if(m())He("view",n)})
;l.addEventListener("abort",()=>{ae=true;Le();D.remove();E.remove();be.remove();O.button.remove();for(const e of["view","home","loading","notice"])I(e)?.remove()},{once:true});he();st()
;if(M.el.open||et)return;if(m()&&u().background)He("view",re(u().background));else if(!m())Ce()}async function tn(){De={save:({filename:e,data:t})=>Wt(e,t)};await ht();if(!ve){f();return}
if(!Ot.receive())void Lt();if(window.stream||document.readyState==="complete")Qt();else{window.addEventListener("river-ready",Qt,{once:true});window.addEventListener("load",f,{once:true})}
if(Op&&location.hash===Ap&&!Hf){history.pushState(null,"",Op);Uf(Op,Ap)}try{if(sessionStorage.getItem("zwgcb-updated")){sessionStorage.removeItem("zwgcb-updated");me("已更新到 "+P+"。")}}catch{}}
function nn(e,t){if(e>t)return"future";const n=S.days[e],a=dn(e).length+fn(e).length;if(!n)return a?"part":"none";if(n.evening)return n.evening.mode==="std"?"std":"min";if(n.skip)return"skip"
;if(n.preds&&n.preds.length||n.caps&&n.caps.length||a)return"part";return"none"}function an(){let e=null;for(const t in S.days){const n=S.days[t]
;if(n.preds&&n.preds.some(e=>e.src!=="eve")||n.caps&&n.caps.length||n.evening||n.skip){if(!e||t<e)e=t}}return e}const sn=(e,t)=>(e.ev||[]).filter(e=>e.kind===t).length;function rn(e){
const t=$(e,6),n=Y();const a={ws:e,we:t,days:[],misses:[],surprises:[],skips:{},emos:{},tags:{},capN:0,intSum:0,intN:0,preds:0,late:0,rec:0,newHyps:[],sup:0,con:0,revised:[],newInfo:0,heavy:0}
;for(let t=0;t<7;t++){const s=$(e,t),i=nn(s,n),r=S.days[s];a.days.push({k:s,st:i});if(i==="std"||i==="min")a.rec++;if(!r)continue;(r.preds||[]).forEach(e=>{if(s>n)return;a.preds++
;if(e.src==="late")a.late++;if(e.result==="miss"||e.result==="half")a.misses.push(Object.assign({k:s},e))});(r.caps||[]).forEach(e=>{a.capN++;(e.emos||[]).forEach(e=>{a.emos[e]=(a.emos[e]||0)+1})
;if(e.inten){a.intSum+=e.inten;a.intN++}(e.tags||[]).forEach(e=>{a.tags[e]=(a.tags[e]||0)+1})});if(r.skip)a.skips[r.skip.reason]=(a.skips[r.skip.reason]||0)+1
;if(r.evening&&r.evening.surprise)a.surprises.push({k:s,text:r.evening.surprise});if(r.evening&&r.evening.after==="heavy")a.heavy++}Object.values(S.hyps).forEach(n=>{
if(n.created>=e&&n.created<=t)a.newHyps.push(n);(n.ev||[]).forEach(n=>{if(n.date>=e&&n.date<=t){if(n.kind==="sup")a.sup++;else a.con++}});(n.history||[]).forEach(s=>{
if(s.to>=e&&s.to<=t)a.revised.push(n)})});a.evs=Object.values(S.events).filter(n=>n.date>=e&&n.date<=t).sort((e,t)=>e.date.localeCompare(t.date))
;a.arcs=Object.values(S.archives||{}).filter(n=>n.date>=e&&n.date<=t).sort((e,t)=>e.date.localeCompare(t.date));a.evs.forEach(e=>{if(e.gap)a.surprises.push({k:e.date,
text:(e.title?e.title+"：":"")+e.gap,label:"单件复盘 · 事后回想的预期"})});a.newInfo=a.misses.length+a.surprises.length+(a.tags["不像自己"]||0)+a.con+a.revised.length;return a}function on(){let e=null
;Object.values(S.hyps).forEach(t=>{if(t.revisedOn&&(!e||t.revisedOn>e))e=t.revisedOn});return e}function cn(){const e=Y()
;const t=Object.values(S.days).filter(t=>t.evening&&t.evening.after&&t.date>=$(e,-6)).sort((e,t)=>t.date.localeCompare(e.date)).slice(0,3);return t.length===3&&t.every(e=>e.evening.after==="heavy")}
const ln=()=>Object.values(S.hyps).filter(e=>e.status!=="revised").sort((e,t)=>(t.updated||"").localeCompare(e.updated||""))
;const dn=e=>Object.values(S.events||{}).filter(t=>t.date===e).sort((e,t)=>(e.created||"").localeCompare(t.created||""));const un=(e,t)=>Object.values(S.events||{}).find(n=>n.capRef===e+"|"+t)
;const fn=e=>Object.values(S.archives||{}).filter(t=>t.date===e).sort((e,t)=>String(e.imported||"").localeCompare(String(t.imported||"")))
;const pn=()=>Array.from(new Set(Object.keys(S.days).concat(Object.values(S.events||{}).map(e=>e.date),Object.values(S.archives||{}).map(e=>e.date))));function mn(e){if(!e)return null
;const t=e.split("|"),n=S.days[t[0]],a=n&&(n.caps||[]).find(e=>e.id===t[1]);return a?{k:t[0],c:a}:null}function hn(e,t,n){const a=mn(t+"|"+n);if(!a)return;const s=a.c;e.capRef=t+"|"+n;e.date=t
;if(!e.title)e.title=(s.fact||s.quote||"").slice(0,40);if(!e.facts)e.facts=[s.fact,s.did&&"我做了："+s.did,s.wanted&&"想做没做："+s.wanted].filter(Boolean).join("\n");if(!e.quote)e.quote=s.quote||""
;if(!(e.emos||[]).length)e.emos=(s.emos||[]).slice();if(!e.inten)e.inten=s.inten||0;if(!(e.body||[]).length)e.body=(s.body||[]).slice();if(!e.care)e.care=s.care||""}const yn=e=>e&&e.no?"H"+e.no:"H?"
;function gn(e){let t=0;Object.values(e||{}).forEach(e=>{if(e&&e.no>t)t=e.no});return t}const vn=()=>S.meta&&S.meta.counters&&S.meta.counters.hypSeq||0;const wn=()=>Math.max(vn(),gn(S.hyps))+1
;function bn(e){return{id:te(),no:e.no||wn(),text:e.text||oe(e.sit,e.rea),sit:e.sit||null,rea:e.rea||null,created:e.date||Y(),updated:(new Date).toISOString(),status:"test",ev:e.ev||[],history:[],
revisedOn:null,origin:e.origin||"app",...e.src?{src:e.src}:{},verBy:null}}function kn(e,t){e.history=(e.history||[]).concat([{text:ce(e),sit:e.sit||null,rea:e.rea||null,ev:e.ev||[],
from:e.revisedOn||e.created,to:t,by:e.verBy||null,prevRevisedOn:e.revisedOn||null}])}function xn(e){const t={sup:0,con:0,supW:0,conW:0};(e||[]).forEach(e=>{if(e.kind==="con"){t.con++
;if(e.str==="weak")t.conW++}else{t.sup++;if(e.str==="weak")t.supW++}});return t}function Sn(e){if(typeof e.src==="string"&&e.src.startsWith("review:")&&!e.note)return fs({type:"day",id:e.src.slice(7)
})?.raw?.q1||"";return e.note||""}
const In=e=>'<li class="'+(e.kind==="con"?"c":"")+'"><span class="mono">'+(e.date?Q(e.date):"")+"</span> "+(e.kind==="con"?"反例":"支持")+'<span class="strg '+(e.str==="weak"?"weak":"strong")+'">'+(e.str==="weak"?"弱":"强")+"</span>"+F(Sn(e))+kf("ev",e)+"</li>"
;const En=()=>'<div class="f"><div class="lab">证据强度</div>'+bs("D.str",[["strong","强 · 当时记下或预测过"],["weak","弱 · 事后回想"]])+"</div>";let Dn=false;async function On(){if(Dn||!ve)return;Dn=true
;const e=ne(S.hyps)||{},t={},n=new Set;Object.values(e).forEach(a=>{if(a.status==="revised"||!a.parent||!e[a.parent])return;const s=[];let i=e[a.parent],r=0;while(i&&r++<50){s.unshift({text:ce(i),
sit:i.sit||null,rea:i.rea||null,ev:i.ev||[],from:i.created,to:i.revisedOn||a.created,by:null,prevRevisedOn:null});n.add(i.id);i=i.parent?e[i.parent]:null}
a.history=s.concat(Array.isArray(a.history)?a.history:[]);a.revisedOn=a.revisedOn||a.created;a.parent=null;t[a.id]=a});Object.values(e).forEach(e=>{if(e.status==="revised"&&!n.has(e.id)){
e.status="test";e.child=null;t[e.id]=e}});n.forEach(n=>{delete e[n];delete t[n]});let a=Math.max(vn(),gn(e));const s=new Set
;Object.values(e).sort((e,t)=>String(e.created||"").localeCompare(String(t.created||""))||String(e.id).localeCompare(String(t.id))).forEach(e=>{if(!e.text){e.text=oe(e.sit,e.rea);t[e.id]=e}
if(!Array.isArray(e.history)){e.history=[];t[e.id]=e}if(!e.no||s.has(e.no)){e.no=++a;t[e.id]=e}s.add(e.no)});const i=Object.keys(t);if(!i.length&&!n.size&&a<=vn())return;try{
const e=i.map(e=>["hyps",e,t[e]]).concat(Array.from(n,e=>["hyps",e]));if(a>vn())e.push(["meta","counters",{...S.meta.counters,hypSeq:a}]);await yo(e)}catch(e){Dn=false
;Le.notice="旧假设未能整理，原记录已保留。刷新后会重试。";me(Le.notice)}refresh()}function Mn(e,t,n){const a="cap:"+e+"|"+t.id,s=new Set([n&&n.hyp,t.hyp].filter(Boolean)),i=[];s.forEach(n=>{if(!S.hyps[n])return
;const s=ne(S.hyps[n]),r=JSON.stringify(s.ev||[]);const o=(s.ev||[]).find(e=>e.src===a);s.ev=(s.ev||[]).filter(e=>e.src!==a);if(t.hyp===n)s.ev.push({date:e,kind:t.hypKind==="con"?"con":"sup",
note:t.fact||t.quote||"随手记",str:o&&o.str==="weak"?"weak":"strong",src:a});if(JSON.stringify(s.ev)!==r){s.updated=(new Date).toISOString();i.push(["hyps",n,s])}});return i}function An(e){
if(!e||typeof e.src!=="string"||!e.src.startsWith("cap:"))return null;const t=e.src.slice(4),n=t.indexOf("|");if(n<0)return null;const a=t.slice(0,n),s=t.slice(n+1),i=S.days[a]
;const r=i&&(i.caps||[]).find(e=>e.id===s);return r?{k:a,id:s,cap:r}:null}function jn(e){if(An(e))return"这条来自一条随手记。以后再改那条随手记，这里会按它重新生成（强弱会保留）。"
;if(e&&typeof e.src==="string"&&e.src.startsWith("arc:"))return"这条来自导入的复盘存档。撤回或替换那份存档时，它会被一起撤回。";return""}function Cn(e){const t=Ie.hypOpen||{},n=e.ev||[],a=Y()
;let s='<div class="inline"><div class="lab">全部证据 · '+n.length+' 条（新的在上）</div><ul class="evs evedit">';n.map((e,t)=>[e,t]).reverse().forEach(([e,n])=>{if(t.ei===n){
const n=t.draft||{},i=(e,t)=>'<div class="seg">'+t.map(t=>'<button type="button" class="'+(n[e]===t[0]?"on":"")+'" data-act="evPick" data-f="'+e+'" data-v="'+t[0]+'" aria-pressed="'+(n[e]===t[0])+'">'+t[1]+"</button>").join("")+"</div>"
;s+='<li class="evform"><div class="f"><label for="ex-date">日期</label><input type="date" id="ex-date" value="'+F(n.date||"")+'" max="'+(e.date&&e.date>a?e.date:a)+'"></div>'+i("kind",[["sup","支持"],["con","反例"]])+i("str",[["strong","强 · 当时记下或预测过"],["weak","弱 · 事后回想"]])+'<input type="text" id="ex-note" value="'+F(n.note||"")+'" placeholder="一句话事实，回看时知道指哪件事">'+(jn(e)?'<p class="fine" style="margin:0">'+jn(e)+"</p>":"")+'<div class="row"><button type="button" class="btn sm" data-act="evSave">保存</button><button type="button" class="btn ghost sm" data-act="evCancel">算了</button></div></li>'
}else if(t.del===n){
s+='<li class="evform">'+In(e).replace(/^<li[^>]*>|<\/li>$/g,"")+'<p class="muted" style="margin:0">删掉这条证据？删了找不回来。'+(An(e)?"那条随手记会留着，只是不再算作这条假设的证据。":"")+"</p>"+'<div class="row"><button type="button" class="btn sm red" data-act="evDel">删除</button><button type="button" class="btn ghost sm" data-act="evCancel">算了</button></div></li>'
}else{
s+='<li class="'+(e.kind==="con"?"c":"")+'"><span class="evt">'+In(e).replace(/^<li[^>]*>|<\/li>$/g,"")+(Sn(e)?"":'<span class="fine">（没写说明）</span>')+"</span>"+'<span class="evb"><button type="button" class="linkbtn" data-act="evEdit" data-i="'+n+'">改</button><button type="button" class="linkbtn" data-act="evDelAsk" data-i="'+n+'">删</button></span></li>'
}});return s+'</ul><div class="row"><button type="button" class="btn ghost sm" data-act="hypClose">完成</button></div></div>'}function Tn(){const e=Ie.hypOpen;if(!e||!e.draft)return
;const t=B("#ex-date"),n=B("#ex-note");if(t)e.draft.date=t.value;if(n)e.draft.note=n.value}function qn(e){const t=Ie.hypOpen,n=t&&ne(S.hyps[t.id]),a=n&&(n.ev||[])[e];if(!a||JSON.stringify(a)!==t.fp){
me("这条证据刚被更新。请先复制输入，再重新选择证据。");return null}return{o:t,h:n,cur:a}}const Ln=e=>JSON.stringify([e?.reviewRevision,e?._t,e?.updated,e?.ev?.length,e?.history?.length]);function Nn(){const e=Ie.hypOpen
;if(e&&e.act!=="del")e.editVersion??=Ln(S.hyps[e.id]);const t=e&&e.act!=="del"&&(e.note||e.text!=null||e.draft)?{...e,del:null}:null;const n=Ie.hypNew||null;if(t||n)gt("stream20-inputs",ne({hypOpen:t,
hypNew:n}));else if(Le.inputs["stream20-inputs"])gt("stream20-inputs",undefined)}function _n(e){const t=Ie.hypOpen
;if(Ie.hypNew&&["hn-sit","hn-rea","hn-ev"].includes(e.id))Ie.hypNew[e.id.slice(3)]=e.value;if(!t)return
;if(e.id==="hx-note")t.note=e.value;else if(e.id==="hx-text")t.text=e.value;else if(e.id==="ex-date"||e.id==="ex-note")Tn()}function Rn(){const e=Ie.hypOpen
;if(!e||!(e.note||e.text!=null||e.ei!=null||e.str==="weak"))return false;Ie.hypFilter="all";render();const t=B("#ex-note")||B("#hx-text")||B("#hx-note");t?.scrollIntoView({block:"center"})
;me("请先保存正在写的内容，或点「算了」放弃。");return true}async function Pn(e,t,n){if(Ie.hypSaving||!ip())return;const a=Ie.hypOpen
;if(a?.editVersion&&e.some(([e,t])=>e==="hyps"&&t===a.id)&&a.editVersion!==Ln(S.hyps[a.id])){me("这份草稿对应的假设已经变化。请先复制文字，取消草稿后重新核对。");return}Ie.hypSaving=true;B("#workspace").inert=true;try{await yo(e)
}catch(e){const t=/另一个页面|记录已改变/.test(e.message);me(t?"另一个页面已改动记录，请先复制输入，再刷新核对。":"本机保存失败，输入仍在，请重试。");return}finally{Ie.hypSaving=false;B("#workspace").inert=false}await t()
;if(Ie.hypOpen===a&&a)delete a.editVersion;Nn();if(ke==="hyps")render();if(n)me(n)}function Hn(){
return'<a class="card journal-link" href="#records"><strong>我的记录</strong><span>备份与恢复</span><b>›</b></a>'}function zn(e,t){let n=0,a=false,s=false;for(let i=t;i<e.length;i++){const t=e[i];if(a){
if(s)s=false;else if(t==="\\")s=true;else if(t==='"')a=false;continue}if(t==='"')a=true;else if(t==="{")n++;else if(t==="}"){n--;if(n===0)return i}}return-1}function Bn(e,t){
const n=String(e&&e.message||""),a=/position (\d+)/.exec(n),s=/line (\d+) column (\d+)/.exec(n);let i="",r="";if(a){const e=+a[1],n=t.slice(0,e)
;i="第 "+n.split("\n").length+" 行第 "+(e-n.lastIndexOf("\n"))+" 个字符附近";r="：…"+t.slice(Math.max(0,e-12),e+12).replace(/\s+/g," ")+"…"}else if(s)i="第 "+s[1]+" 行第 "+s[2]+" 个字符附近"
;const o=[],c=e=>"JSON 的第 "+t.slice(0,e).split("\n").length+" 行";const l=t.search(/[“”]/),d=t.search(/,\s*[}\]]/);if(l!==-1)o.push(c(l)+'有中文引号“”，JSON 的引号必须是英文的 "');if(d!==-1)o.push(c(d)+"有一项后面多了逗号")
;return"JSON 写法有错"+(i?"，在"+i:"")+r+"。"+(o.length?"可能的原因："+o.join("；")+"。":"可能复制时少了一部分，或者内容被改动过。")}function Fn(e){const t=String(e||"").replace(/^﻿/,"");if(!t.trim())return{error:"还没粘贴内容。"}
;const n=t.search(/"format"\s*:/);if(n===-1){if(t.indexOf("{")===-1)return{error:"粘贴的内容里没有找到 JSON。存档是一段以 { 开头、以 } 结尾的内容。"};return{error:'找到了花括号，但里面没有 "format" 字段，不像是 '+_+" 存档。确认复制的是 Claude 最后给的那段存档。"}
}let a=-1,s=-1;for(let e=t.lastIndexOf("{",n);e!==-1;e=e>0?t.lastIndexOf("{",e-1):-1){const i=zn(t,e);if(i===-1||i>n){a=e;s=i;break}}if(a===-1)return{error:'找到了 "format"，但它前面没有 {，复制时可能少了开头。'}
;if(s===-1){const e=t.slice(a).trimEnd();try{JSON.parse(e)}catch(t){const n=String(t.message||""),a=/position (\d+)/.exec(n)
;const s=/end of JSON|Unterminated|end of data|Unexpected end/i.test(n)||a&&+a[1]>=e.length-1;if(!s)return{error:Bn(t,e)}}return{
error:"JSON 不完整：开头的 { 找不到对应的 }，可能复制时少了结尾。"+(/[“”]/.test(e)?'另外，里面有中文引号“”，JSON 的引号必须是英文的 "。':"")}}const i=t.slice(a,s+1);try{return{obj:JSON.parse(i)}}catch(e){return{error:Bn(e,i)}}}function Jn(e){
const t=[],n=e=>typeof e==="string",a=Array.isArray,s=e=>a(e)&&e.every(n),i=e=>e&&typeof e==="object"&&!a(e);if(!i(e))return["最外层应该是一个 { } 对象。"]
;if(e.format!==_)t.push(e.format?"format 是「"+e.format+"」，这里只认 "+_+"。":'缺少 format 字段，应该写 "format": "'+_+'"。')
;if(!le(e.date))t.push('date 应该是 YYYY-MM-DD 格式的日期，比如 "2026-11-02"'+(e.date?"，现在是「"+e.date+"」":"，现在缺失")+"。");else if(e.date>$(Y(),1))t.push("date 是 "+e.date+"，比今天还晚，确认日期没写错。")
;["time","chat_link","if_then","tomorrow_prediction"].forEach(a=>{if(e[a]!=null&&!n(e[a]))t.push(a+" 应该是一段文字。")});if(!i(e.summary))t.push("缺少 summary（总结），里面应该有 headline 和 points。");else{
if(!n(e.summary.headline)||!e.summary.headline.trim())t.push("summary.headline（一句话总结）是空的。");if(e.summary.points!=null&&!s(e.summary.points))t.push('summary.points 应该是一组文字，比如 ["要点 1", "要点 2"]。')}
if(e.predictions!=null){if(!a(e.predictions))t.push("predictions 应该是一个列表。");else e.predictions.forEach((e,a)=>{if(!i(e)||!n(e.text))t.push("predictions 第 "+(a+1)+" 条缺少 text。")})}if(e.deep_dive!=null){
if(!i(e.deep_dive))t.push("deep_dive 应该是一个 { } 对象。");else["timeline","gaps"].forEach(n=>{const a=e.deep_dive[n];if(a!=null&&!s(a))t.push("deep_dive."+n+" 应该是一组文字。")})}
["open_questions","claude_view"].forEach(n=>{if(e[n]!=null&&!s(e[n]))t.push(n+" 应该是一组文字。")});if(e.hypotheses!=null){if(!a(e.hypotheses))t.push("hypotheses 应该是一个列表。");else e.hypotheses.forEach((e,r)=>{
const o="第 "+(r+1)+" 条假设"+(i(e)&&n(e.id)&&e.id?"（"+e.id+"）":"");if(!i(e)){t.push(o+"不是一个 { } 对象。");return}const c=n(e.id)&&/^\s*H\d+\s*$/i.test(e.id)
;if(!["new","update","evidence"].includes(e.op))t.push(o+"：op 是「"+(e.op==null?"空":e.op)+"」，只能是 new、update 或 evidence。");if(e.id!=null&&e.id!==""&&!c)t.push(o+"：id 应该是 H 加数字，比如 H1。")
;if((e.op==="update"||e.op==="evidence")&&!c)t.push(o+"："+e.op+' 必须写明要动的编号，比如 "id": "H1"。');if((e.op==="new"||e.op==="update")&&!(n(e.text)&&e.text.trim()))t.push(o+"："+e.op+" 需要 text（假设原文）。")
;["support","counter"].forEach(s=>{const r=e[s];if(r==null)return;if(!a(r)){t.push(o+"："+s+" 应该是一个列表。");return}r.forEach((e,a)=>{const r=o+"的"+(s==="support"?"支持":"反例")+"证据第 "+(a+1)+" 条"
;if(!i(e)||!n(e.text)||!e.text.trim()){t.push(r+"缺少 text。");return}if(e.date!=null&&e.date!==""&&!le(e.date))t.push(r+"：date「"+e.date+"」不是 YYYY-MM-DD。")
;if(e.strength!=null&&e.strength!==""&&!/^(强|弱|strong|weak)/i.test(String(e.strength).trim()))t.push(r+"：strength 是「"+e.strength+"」，只能是「强」或「弱」。")})})
;if(e.drafts!=null&&!s(e.drafts))t.push(o+"：drafts 应该是一组文字。")})}return t}const Un=e=>{const t=/^\s*H(\d+)\s*$/i.exec(String(e||""));return t?+t[1]:null};const Wn=(e,t)=>{
const n=e=>String(e||"").replace(/[\s，。,.、；;：:！!？?「」“”"']/g,"");return n(e)===n(t)};function Kn(e,t,n,a){return(Array.isArray(e)?e:[]).filter(e=>e&&String(e.text||"").trim()).map(e=>({
date:le(e.date)?e.date:n,kind:t,note:String(e.text).trim(),str:/^(弱|weak)/i.test(String(e.strength||"").trim())?"weak":"strong",src:a}))}function Vn(e){const t=[],n=[];Object.keys(e).forEach(n=>{
if(JSON.stringify(e[n])!==JSON.stringify(S.hyps[n]))t.push(n)});Object.keys(S.hyps).forEach(t=>{if(!e[t])n.push(t)});return{putIds:t,delIds:n}}function Yn(e,t,n){const a="arc:"+e.id,s=[];let i=0
;Object.keys(t).forEach(e=>{const n=t[e];if(n.history?.length){const e=n.history[0],t=[];for(const s of n.history){const r=s.by===a||s===e&&n.origin===a;if(s.ev?.some(e=>e.src===a)){
const e=s.ev.length;s.ev=s.ev.filter(e=>e.src!==a);i+=e-s.ev.length}if(r&&!s.ev?.length)continue;if(r)s.by=null;t.push(s)}if(n.origin===a){n.origin=t.length?t[0].by||null:n.verBy||null}n.history=t}
if(n.verBy===a&&(n.ev||[]).some(e=>e.src!==a)){n.verBy=null;s.push(yn(n)+" 后来有独立证据，保留其当前表述和独立证据")}if(n.verBy===a&&(n.history||[]).length){n.reviewRevision=te();const e=n.history[n.history.length-1]
;n.history=n.history.slice(0,-1);n.text=e.text;n.sit=e.sit||null;n.rea=e.rea||null;n.ev=e.ev||[];n.verBy=e.by||null;n.revisedOn=e.prevRevisedOn||null;s.push("撤回旧存档对 "+yn(n)+" 的改写")}
const r=(n.ev||[]).length;n.ev=(n.ev||[]).filter(e=>e.src!==a);i+=r-n.ev.length;if(n.origin===a&&!n.ev.length&&!(n.history||[]).length){delete t[e];s.push("删除旧存档新建的 "+yn(n)+"（这份里有同编号的会重新建）")
}else if(n.origin===a)n.origin=null});if(i)s.push("撤回旧存档加的 "+i+" 条证据");if(e.tmrPredId){const t=$(e.date,1),a=n[t]||(S.days[t]?ne(S.days[t]):null)
;const i=a?.preds?.find(t=>t.id===e.tmrPredId&&(t.result||t.actual));if(i){delete i.arc;n[t]=a;s.push("保留已填写结果的预测")}else if(a&&(a.preds||[]).some(t=>t.id===e.tmrPredId)){
a.preds=a.preds.filter(t=>t.id!==e.tmrPredId);n[t]=a;s.push("撤回旧存档加到 "+X(t)+" 的预测")}}return s}function $n(e,t){const n=ne(S.hyps)||{},a={},s=te(),i="arc:"+s,r=(new Date).toISOString()
;const o=[],c=[],l=t?Yn(t,n,a):[];let d=Math.max(vn(),gn(S.hyps));const u=e=>Object.values(n).find(t=>t.no===e);(e.hypotheses||[]).forEach((t,a)=>{const s="第 "+(a+1)+" 条假设"+(t.id?"（"+t.id+"）":"")
;const l=Un(t.id),f=l?u(l):null,p=String(t.text||"").trim(),m=(t.drafts||[]).filter(e=>String(e).trim());const h=Kn(t.support,"sup",e.date,i).concat(Kn(t.counter,"con",e.date,i));if(t.op==="new"){
if(f&&Wn(ce(f),p)){f.ev=(f.ev||[]).concat(h);f.updated=r;o.push({kind:"evidence",no:f.no,text:ce(f),ev:h,drafts:m,note:yn(f)+" 已经是同一句话，只加证据"});return}const t=l&&!f?l:++d;if(t>d)d=t;const a={id:te(),
no:t,text:p,sit:null,rea:null,created:e.date,updated:r,status:"test",ev:h,history:[],revisedOn:null,origin:i,verBy:null};n[a.id]=a;o.push({kind:"new",no:t,text:p,ev:h,drafts:m,
note:f?"H"+l+" 已经是「"+de(ce(f),18)+"」，这条改存为 H"+t:!l?"没写编号，存为 H"+t:""})}else if(t.op==="update"){if(!f){c.push(s+"：要改写的 "+(t.id||"编号")+" 在清单里不存在。让 Claude 把 op 改成 new，或者核对编号。");return}const n=ce(f)
;if(Wn(n,p)){f.ev=(f.ev||[]).concat(h);f.updated=r;o.push({kind:"evidence",no:f.no,text:n,ev:h,drafts:m,note:"文字没变，按加证据处理"});return}kn(f,e.date);f.reviewRevision=te();f.text=p;f.sit=null;f.rea=null
;f.ev=h;f.revisedOn=e.date;f.verBy=i;f.status="test";f.updated=r;o.push({kind:"update",no:f.no,text:p,oldText:n,ev:h,drafts:m})}else if(t.op==="evidence"){if(!f){
c.push(s+"：要加证据的 "+(t.id||"编号")+" 在清单里不存在。核对一下编号。");return}f.ev=(f.ev||[]).concat(h);f.updated=r;o.push({kind:"evidence",no:f.no,text:ce(f),ev:h,drafts:m,note:h.length?"":"没有带证据"})}});const f=Vn(n)
;return{recId:s,hs:n,days:a,items:o,errors:c,notes:l,seq:d,putIds:f.putIds,delIds:f.delIds}}function Zn(e){const t=String(e||"");if(/没中|不中|未中|落空|没对|错/.test(t))return"miss"
;if(/暂时|一半|部分|待定|还没/.test(t))return"half";if(/中|对|是|准/.test(t))return"hit";return""}function Gn(e){
const t=Math.floor(e/5),n=e%5,a=["M2 2.5H12","M7 2.5V12.5","M7 7.5H11","M3.5 7.5V12.5","M1.5 12.5H12.5"]
;const s=e=>'<svg width="14" height="15" viewBox="0 0 14 15" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="'+a.slice(0,e).join("")+'"/></svg>'
;if(e===0)return'<span class="mono">0</span>';if(t>3)return'<span class="mono">'+e+"</span>";let i="";for(let e=0;e<t;e++)i+=s(5);if(n)i+=s(n);return i+'<span class="mono">'+e+"</span>"}
function Xn(e){let t='<span class="bars" aria-label="强度 '+(e||0)+'/5">';for(let n=1;n<=5;n++)t+='<i class="'+(n<=e?"on":"")+'"></i>';return t+"</span>"}function Qn(e,t=e.result){
return e.kind==="change"&&t==="miss"?'<p class="fine pred-miss-hint">没做到也是信息：卡在了哪一步？</p>':""}function ea(e,t,n){const a=e.result?" r-"+e.result:""
;return'<li data-pred-id="'+F(e.id)+'" class="pred'+a+'"><div class="pk"><span>'+D[e.kind]+'</span><span class="mono">'+G(e.at)+" · "+O[e.src]+"</span></div>"+'<div class="pt">'+F(e.text)+"</div>"+kf("pred",e)+(e.actual?'<div class="pa">实际：'+F(e.actual)+"</div>":"")+Qn(e)+(e.result?'<span class="pen '+e.result+'">'+M[e.result]+"</span>":"")+(n&&!e.result?'<button type="button" class="x" data-act="delPred" data-key="'+t+'" data-id="'+e.id+'" aria-label="删掉这条预测">×</button>':"")+"</li>"
}function ta(e,n,a){if(pi.has(fi(n,e.id)))return"";a=a||{};const s=(e.emos||[]).join(" · ");const i=[];if(e.fact)i.push(["发生",e.fact]);if(e.body&&e.body.length)i.push(["身体",e.body.join(" · ")])
;if(e.did)i.push(["我做了",e.did]);const r=t&&typeof e.id==="string"&&e.id.startsWith("world-")&&S.meta["world:v1"]?.visits.find(t=>t.id===e.id.slice(6)&&t.day===n);if(e.wanted)i.push(["想做没做",e.wanted])
;return'<article class="cap'+(Ie.fresh===e.id?" fresh":"")+'">'+'<div class="cap-top"><span class="mono">'+(a.date?Q(n)+" ":"")+G(e.at)+"</span>"+(s?'<span class="emo">'+F(s)+" "+Xn(e.inten||0)+"</span>":"")+(e.tags&&e.tags.length?'<span class="tagline">'+e.tags.map(e=>'<span class="tg">'+F(e)+"</span>").join("")+"</span>":"")+(e.hyp&&S.hyps[e.hyp]?'<span class="tg">'+yn(S.hyps[e.hyp])+" · "+(e.hypKind==="con"?"反例":"支持")+"</span>":"")+"</div>"+(e.quote?'<div class="quote">'+F(e.quote)+"</div>":"")+(i.length?'<dl class="kv">'+i.map(e=>"<dt>"+e[0]+"</dt><dd>"+F(e[1])+"</dd>").join("")+"</dl>":"")+(e.care?'<div class="care">碰到了我在乎的：<b>'+F(e.care)+"</b></div>":"")+(r?'<button type="button" class="linkbtn world-link" data-world-link="'+F(r.id)+'">重看「'+F(r.name)+"」 ›</button>":"")+(a.actions!==false?'<div class="row">'+(!e.done?'<span class="pending">还没理清</span>':"")+'<button type="button" class="linkbtn" data-act="editCap" data-key="'+n+'" data-id="'+e.id+'">'+(e.done?"修改":"接着理清")+"</button>"+Oa(n,e)+"</div>":"")+"</article>"
}function na(e){if(e.sit&&e.rea&&ce(e)===oe(e.sit,e.rea))return'<div class="hs"><span class="pre">在</span>'+F(ie(e))+'<span class="pre">时，</span><br><span class="pre">我可能会</span>'+F(re(e))+"</div>"
;return'<div class="hs">'+F(ce(e))+"</div>"}function aa(){const e=Object.values(S.hyps).filter(e=>e.status==="test").sort((e,t)=>String(t.updated||"").localeCompare(String(e.updated||"")))
;return'<section class="card testing-hyps"><div class="stage">在测的假设</div>'+(e.length?'<ul class="pins">'+e.slice(0,3).map(e=>'<li><span class="hno">'+yn(e)+'</span><span class="pin-t">'+F(ce(e))+"</span></li>").join("")+"</ul>":'<p class="fine">还没有在测的假设。可以从一条具体的观察开始。</p>')+'<a class="linkbtn" href="#hyps">打开假设清单 ›</a></section>'
}function sa(e,t){const n={new:"新增",update:"改写",evidence:"加证据"}[e.kind]||""
;return'<div class="arc-h"><div class="hmeta"><span class="hno">H'+e.no+'</span><span class="st '+(e.kind==="update"?"revised":"test")+'">'+n+"</span>"+(e.note?"<span>"+F(e.note)+"</span>":"")+"</div>"+(e.kind==="update"?'<div class="old">'+F(e.oldText)+"</div>":"")+'<div class="hs">'+F(e.text)+"</div>"+((e.ev||[]).length?'<ul class="evs">'+e.ev.map(In).join("")+"</ul>":"")+((e.drafts||[]).length?'<details class="drafts"'+Vi("archive:"+t+":hyp:"+e.no+":drafts")+"><summary>考虑过的其他说法 · "+e.drafts.length+"</summary><ul>"+e.drafts.map(e=>"<li>"+F(e)+"</li>").join("")+"</ul></details>":"")+"</div>"
}function ia(e){const t=e.data||{},n=t.summary||{},a=t.deep_dive||{},s=e.resolvedQ||[]
;const i=(n.points||[]).filter(Boolean),r=t.predictions||[],o=a.timeline||[],c=a.gaps||[],l=t.open_questions||[],d=t.claude_view||[]
;let u='<section class="arc"><div class="cap-top"><span class="tg">对话复盘</span>'+(t.time?'<span class="mono">'+F(t.time)+"</span>":"")+"</div>";u+='<div class="arc-head">'+F(n.headline)+"</div>"
;if(i.length)u+='<ul class="arc-pts">'+i.map(e=>"<li>"+F(e)+"</li>").join("")+"</ul>";if((e.applied||[]).length)u+='<div class="arc-sec">假设变化</div>'+e.applied.map(t=>sa(t,e.id)).join("")
;if(r.length)u+='<div class="arc-sec">预测对照</div>'+xa(r)+Sa(r);if(a.moment||a.note_time||o.length||c.length){u+='<div class="arc-sec">深挖经过</div>'
;if(a.moment||a.note_time)u+='<p class="arc-moment">'+(a.note_time?'<span class="mono">'+F(a.note_time)+"</span> ":"")+F(a.moment||"")+"</p>"
;if(o.length)u+='<ol class="tl">'+o.map(e=>"<li>"+F(e)+"</li>").join("")+"</ol>";if(c.length)u+='<div class="lab">记不清的地方</div><ul class="gaps">'+c.map(e=>"<li>"+F(e)+"</li>").join("")+"</ul>"}
if(t.if_then||t.tomorrow_prediction||l.length){u+='<div class="arc-sec">接下来</div>';const n=[];if(t.if_then)n.push(["如果……我就……",F(t.if_then)])
;if(t.tomorrow_prediction)n.push(["明天的预测",F(t.tomorrow_prediction)+(e.tmrPredId?' <span class="fine">已加到 '+X($(e.date,1))+"</span>":"")])
;if(n.length)u+='<dl class="kv nx">'+n.map(e=>"<dt>"+e[0]+"</dt><dd>"+e[1]+"</dd>").join("")+"</dl>";if(l.length)u+='<div class="lab">待解问题</div><ul class="qs">'+l.map((t,n)=>{const a=s.includes(n)
;return'<li class="'+(a?"done":"")+'"><button type="button" class="qbtn" data-act="qToggle" data-id="'+e.id+'" data-v="'+n+'" aria-pressed="'+a+'" aria-label="'+(a?"标为没解决":"标为已解决")+'">✓</button><span>'+F(t)+"</span></li>"
}).join("")+"</ul>"}
if(d.length)u+='<details class="cv"'+Vi("archive:"+e.id+":claude")+'><summary>Claude 的看法 <span class="tg">不计入证据</span></summary><ul>'+d.map(e=>"<li>"+F(e)+"</li>").join("")+"</ul></details>"
;if(/^https?:\/\//i.test(t.chat_link||""))u+='<p class="fine" style="margin:0"><a href="'+F(t.chat_link)+'" target="_blank" rel="noopener noreferrer">打开原对话</a></p>'
;u+='<div class="row">'+(Ie.arcDel===e.id?'<span class="warn">删除会撤回这份存档加的证据、假设和改写。</span><button type="button" class="btn sm red" data-act="arcDel" data-id="'+e.id+'">确定删除</button><button type="button" class="btn ghost sm" data-act="arcDelNo">算了</button>':'<button type="button" class="linkbtn" data-act="arcDelAsk" data-id="'+e.id+'">删除这份存档</button>')+"</div>"
;return u+"</section>"}function ra(e){if(!ve)return""
;const t=ci.predDismiss&&ci.predDismiss.date===e?ci.predDismiss.types:[],n=e=>Array.isArray(t)&&t.includes(e),a=$(e,-1),s=S.days[a],i=an(),r=V(e).getDay();let o="",c="",l="";if(cn()&&!n("fuse")){
o="fuse";c="最近三次写完都更沉了。可以先停一停，或只记事实。"}else if(i&&i<=a&&!(s&&(s.evening||s.skip))&&!n("yesterday")){o="yesterday";c="昨天没有收尾，想起了什么可以补记。"
;l='<button type="button" class="linkbtn" data-act="open" data-type="min" data-key="'+a+'">补记昨天</button><button type="button" class="linkbtn" data-act="skipOpen">放过它</button>'
}else if((r===0||r===1)&&!n("week")){const t=r===0?Z(e):$(Z(e),-7);if(!S.weeks[t]){o="week";c="把这一周连起来看，找找新的线索。"
;l='<button type="button" class="linkbtn" data-act="goWeek" data-key="'+t+'">写周复盘</button>'}}if(!o)return""
;return'<aside class="pred-reminder" aria-label="提醒"><div><p>'+c+"</p>"+(l?'<div class="row">'+l+"</div>":"")+(o==="yesterday"&&Ie.skipOpen?'<div class="chips">'+q.map(e=>'<button type="button" class="chip" data-act="skip" data-key="'+a+'" data-v="'+e+'">'+e+"</button>").join("")+"</div>":"")+'</div><button type="button" class="icon-button" data-act="dismissReminder" data-v="'+o+'" aria-label="今天不再显示这条提醒">×</button></aside>'
}function oa(){const e=Y(),t=xe,n=S.days[t]||ae(t);let a=ja()+'<div class="stack">'+(t===e?ra(e):"")+Da(t,n)+aa();fn(t).forEach(e=>{const t=e.data&&e.data.predictions||[]
;if(t.length)a+='<section class="card"><div class="stage"><span class="tag">对话</span>对话复盘里的预测对照'+(e.time?'<span class="right">'+F(e.time)+"</span>":"")+"</div>"+xa(t)+Sa(t)+"</section>"})
;return a+"</div>"}function ca(e){const t=Z(e),n=rn(t)
;return'<section class="margin-note"><h2>本周小结</h2><p>收尾 <span class="mono">'+n.rec+'</span> 天 · 新信息 <span class="mono">'+n.newInfo+'</span> 条</p></section><section class="margin-note"><h2>换个角度想一想</h2><p class="prompt-note">如果是朋友经历了今天，<br>你会怎样看待他？</p><p>把同样的耐心，也留一点给自己。</p></section><button class="quiet-link" type="button" data-act="goWeek" data-key="'+t+'">把这一周连起来看 <span aria-hidden="true">↗</span></button><a class="quiet-link" href="#hyps">看看我对自己的新发现 <span aria-hidden="true">↗</span></a>'
}function la(e,t,n,a,s,i){
return'<details class="material-row'+(s?" is-empty":"")+'"'+Vi("material:"+e+":"+t)+"><summary><span>"+n+"</span><small>"+a+'</small><span class="fold-chevron" aria-hidden="true">›</span></summary><div class="material-body">'+i+"</div></details>"
}function da(e,t,n,a,s){
return'<details class="material-item"'+Vi(e)+"><summary><time>"+F(t)+'</time><span class="material-excerpt"><b>'+F(n)+"</b><small>"+F(a)+'</small></span><span class="fold-chevron" aria-hidden="true">›</span></summary><div class="material-detail">'+s+"</div></details>"
}function ua(){const e=Y(),t=xe,n=S.days[t]||ae(t),a=n.preds||[],s=(n.caps||[]).filter(e=>mi(t,e)).slice().sort((e,t)=>String(t.at).localeCompare(String(e.at))),i=dn(t),r=fn(t)
;let o=ja()+'<div class="journal-main">'+Aa(t,n)+tp(t,n)+Ao(t,n)+zd(t);if(t>e)return o+"</div>";if(t===e&&ve&&cn())o+='<aside class="review-fuse"><p>最近三次写完都觉得更沉了。可以先停一停，或只记事实，不急着分析原因。</p></aside>'
;o+='<section class="review-materials" aria-label="今天的材料"><h2 class="h2">'+(t===e?"今天":"这一天")+"的材料</h2>"
;o+=la(t,"pred","预测",a.length+" 条 · 对 "+a.filter(e=>e.result==="hit").length+" · 落空 "+a.filter(e=>e.result==="miss").length,!a.length,a.length?a.map(e=>da("material-pred:"+t+":"+e.id,G(e.at),e.text,(D[e.kind]||"预测")+" · "+(M[e.result]||"待判"),'<ul class="preds">'+ea(e,t,false)+"</ul>")).join(""):'<p class="fine">这一天没有预测。</p><a class="linkbtn" href="#pred">打开预测页 ›</a>')
;const c=s.slice(0,3).map(e=>yi(e,t)).join("")+(s.length>3?_s("review-capture-older","展开全部（共 "+s.length+" 条）","收起（仅显示最近 3 条）",s.slice(3).map(e=>yi(e,t)).join("")):"")
;o+=la(t,"caps","随手记",s.length+" 条 · "+s.filter(e=>!e.done).length+" 条没理清",!s.length,c||'<p class="fine">这一天没有随手记。</p><a class="linkbtn" href="#capture">记一个片段 ›</a>')
;let l=i.map(e=>da("material-event:"+e.id,e.created?G(e.created):"",e.title||"一件事",e.done?"已收好":"没写完",Ma(e))).join("");if(t===e){
const n=Object.values(S.events).filter(n=>!n.done&&n.date!==t&&n.date>=$(e,-14))
;if(n.length)l+='<p class="fine">别的日子还没写完的</p>'+n.slice(0,5).map(e=>'<button type="button" class="compact-open" data-act="editEvent" data-id="'+F(e.id)+'"><time>'+Q(e.date)+"</time><span>"+F(e.title)+'</span><span aria-hidden="true">›</span></button>').join("")
}o+=la(t,"events","单件复盘",i.length+" 件",!i.length,l+'<button type="button" class="btn ghost sm" data-act="newEvent">复盘一件事</button>')
;const d=r.map(e=>da("material-archive:"+e.id,e.time||"",e.data&&e.data.summary&&e.data.summary.headline||"对话复盘","已存档",ia(e))).join("")
;o+=la(t,"archives","对话复盘",r.length+" 份",!r.length,d+'<div class="row"><button type="button" class="btn ghost sm" data-act="impOpen">导入对话复盘</button><button type="button" class="linkbtn" data-act="copy" data-key="'+t+'">复制材料给 Claude</button></div>')
;return o+"</section></div>"}const fa={pred:"预测",capture:"随手记",review:"复盘",events:"单件复盘",archives:"对话存档"};function pa(e=location.hash){if(!/^#more(?:\?|$)/.test(e||""))return{day:null,section:null}
;const t=new URLSearchParams((e||"").split("?")[1]||""),n=t.get("day"),a=t.get("section");const s=le(n)&&n<=$(Y(),1);return{day:s?n:null,section:s&&Object.prototype.hasOwnProperty.call(fa,a)?a:null}}
function ma(e,t){return"#more?day="+e+(t?"&section="+t:"")}function ha(e,t){
const n=S.days[e]||ae(e),a=t==="pred"?(n.preds||[]).length:t==="capture"?(n.caps||[]).length:t==="events"?dn(e).length:t==="archives"?fn(e).length:null;const s={pred:"把当时的预期，和后来发生的事放在一起看。",
capture:"一次看一个片段，慢慢回到当时。",review:"这一天写下的回看与发现。",events:"从一件具体的事，多认识自己一点。",archives:"已经收进本子里的对话。"};const i={pred:"去预测页",capture:"去随手记页",review:"去复盘页"}
;return ja()+'<section class="more-reader"><button type="button" class="more-back" data-act="moreBack" data-key="'+e+'" data-section="'+t+'">‹ 返回日期概览</button><header class="more-reader-head"><p class="more-reader-date">'+e.slice(0,4)+" · "+X(e)+" · "+ee(e)+'</p><h1 id="more-reader-heading" tabindex="-1">'+fa[t]+(a!==null?"<small>共 "+a+" 条</small>":"")+"</h1><p>"+s[t]+"</p></header>"+Wi(e,t)+(i[t]?'<div class="row more-reader-tools"><button type="button" class="btn ghost sm" data-act="goDay" data-key="'+e+'" data-v="'+t+'">'+i[t]+"</button></div>":"")+"</section>"
}function ya(e){return'<button class="review-design-link" type="button" data-act="reviewDesigns" data-key="'+F(e)+'">看看最近的设计<span aria-hidden="true">›</span></button>'}function ga(){const e=pa()
;if(e.section)return ha(e.day,e.section);const t=Ie.moreMonth||Y().slice(0,7),n=Z(Y())
;return ja()+Ra(t)+'<section class="card"><div class="stage">周复盘</div><p class="muted">回看发生过的事，也看看哪些提醒还需要留下。</p><div class="row"><button type="button" class="btn" data-act="goWeek" data-key="'+n+'">这周</button><button type="button" class="btn ghost" data-act="goWeek" data-key="'+$(n,-7)+'">上周</button></div>'+ya(n)+"</section>"+Hn()
}const va=(e,t)=>{const n=new Date(+e.slice(0,4),+e.slice(5,7)-1+t,1);return n.getFullYear()+"-"+J(n.getMonth()+1)};function wa(e,t){const n=$(Y(),1).slice(0,7)
;return'<div class="calhead"><button type="button" class="dnav" data-act="calMonth" data-v="-1" data-mode="'+t+'" aria-label="上个月">‹</button><span>'+e.slice(0,4)+"年"+ +e.slice(5,7)+'月</span><button type="button" class="dnav" data-act="calMonth" data-v="1" data-mode="'+t+'" aria-label="下个月"'+(e>=n?" disabled":"")+">›</button></div>"+La(e,t)+Na()
}function ba(e,t){if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;document.querySelectorAll(e).forEach(e=>{if(e.animate)e.animate([{opacity:0,
transform:"translateX("+(t<0?-24:24)+"px)"},{opacity:1,transform:"translateX(0)"}],{duration:200,easing:"ease-out"})})}function ka(e){if(!e||!e.length)return"";const t={hit:0,miss:0,half:0,open:0}
;e.forEach(e=>{t[M[e.result]?e.result:"open"]++});const n=[];if(t.hit)n.push('<span class="ok">对 '+t.hit+"</span>");if(t.miss)n.push('<span class="no">落空 '+t.miss+"</span>")
;if(t.half)n.push("一半 "+t.half);if(t.open)n.push("待判 "+t.open);return'<div class="psum"><span><b class="n">'+e.length+"</b> 条预测</span>"+(n.length?"<span>"+n.join(" · ")+"</span>":"")+"</div>"}
function xa(e){if(!e||!e.length)return"";const t={hit:0,miss:0,half:0,other:0};e.forEach(e=>{t[Zn(e.result)||"other"]++});const n=[];if(t.hit)n.push('<span class="ok">中 '+t.hit+"</span>")
;if(t.miss)n.push('<span class="no">没中 '+t.miss+"</span>");if(t.half)n.push("暂时中或一半 "+t.half);if(t.other)n.push("未判 "+t.other)
;return'<div class="psum"><span><b class="n">'+e.length+"</b> 条预测</span>"+(n.length?"<span>"+n.join(" · ")+"</span>":"")+"</div>"}const Sa=e=>'<ul class="preds">'+e.map(e=>{const t=Zn(e.result)
;return'<li class="pred'+(t==="miss"||t==="half"?" r-"+t:"")+'"><div class="pt">'+F(e.text)+"</div>"+(e.actual?'<div class="pa">实际：'+F(e.actual)+"</div>":"")+(e.result?'<span class="pen '+t+'">'+F(e.result)+"</span>":"")+"</li>"
}).join("")+"</ul>";function Ia(e){const t={hit:0,miss:0,half:0,open:0};e.forEach(e=>{t[M[e.result]?e.result:"open"]++});return e.length+" 条预测：对 "+t.hit+" · 落空 "+t.miss+" · 一半 "+t.half+" · 待判 "+t.open
}function Ea(e){const t={hit:0,miss:0,half:0,other:0};e.forEach(e=>{t[Zn(e.result)||"other"]++});return e.length+" 条预测：中 "+t.hit+" · 没中 "+t.miss+" · 暂时中或一半 "+t.half+(t.other?" · 未判 "+t.other:"")}
function Da(e,t){const n=Y(),a=+G().slice(0,2),s=a>=18||a<4
;const i=(e,t,n=false)=>'<button type="button" class="btn'+(n?" ghost":"")+'" data-act="open" data-type="morning" data-key="'+e+'">'+t+"</button>"
;let r='<section class="card"><div class="stage"><span class="tag">预</span>'+(e===n?"今天的预测":e>n?"明天的预测":"这一天的预测")+"</div>";if(!ve)return r+'<p class="muted">正在打开记录本…</p></section>'
;if(t.preds?.length)r+=ka(t.preds)+'<ul class="preds">'+t.preds.map(a=>ea(a,e,!t.evening&&e>=n)).join("")+"</ul>";if(e===n&&t.evening){r+='<div class="row">'+i($(n,1),"给明天出题")+"</div>"
}else if(e===n&&s){r+='<p class="muted">今天还剩一段时间，可以给今晚写一条；也可以直接给明天出题。</p><div class="row">'+i(e,"给今晚写一条")+i($(n,1),"给明天出题",true)+"</div>"}else if(e===n){
r+='<p class="muted">1 分钟，写 2–3 条今晚能判对错的预测。只预测还没发生的事。</p><div class="row">'+i(e,"写今天的预测")+"</div>"}else if(e>n&&!t.evening){
if(!t.preds.length)r+='<p class="muted">给明天出一道题：写一条明天晚上能判对错的预测，明早打开就能看到。</p>';r+='<div class="row">'+i(e,t.preds.length?"再加一条":"给明天出题",!!t.preds.length)+"</div>"}else if(e<n){
if(!t.preds.length)r+='<p class="muted">这一天没写预测。过去的事没法再预测，可以去「复盘」页补记那天印象最深的一刻。</p>'}
if(e<=n&&!t.evening&&t.preds.some(e=>!e.result))r+='<p class="fine">对错在复盘时判。</p><div class="row"><a class="btn ghost sm" href="#review">去复盘</a></div>';return r+"</section>"}function Oa(e,t){
const n=un(e,t.id)
;return n?'<button type="button" class="linkbtn" data-act="editEvent" data-id="'+n.id+'">看单件复盘</button>':'<button type="button" class="linkbtn" data-act="eventFromCap" data-key="'+e+'" data-id="'+t.id+'">单独复盘这件</button>'
}function Ma(e){const t=(e.emos||[]).join(" · "),n=[];if(e.fork)n.push(["岔路口",e.fork]);if(e.why)n.push(["没选的理由",e.why]);if(e.gap)n.push(["和预期差在",e.gap])
;return'<article class="cap evt">'+'<div class="cap-top"><span class="tg">单件复盘</span><span class="mono">'+Q(e.date)+" "+ee(e.date)+"</span>"+(t?'<span class="emo">'+F(t)+" "+Xn(e.inten||0)+"</span>":"")+"</div>"+'<div class="evt-title">'+F(e.title)+"</div>"+(e.quote?'<div class="quote">'+F(e.quote)+"</div>":"")+(n.length?'<dl class="kv">'+n.map(e=>"<dt>"+e[0]+"</dt><dd>"+F(e[1])+"</dd>").join("")+"</dl>":"")+(e.care?'<div class="care">碰到了我在乎的：<b>'+F(e.care)+"</b></div>":"")+(e.Dres&&e.Dres.text?'<div class="care">收获：<b>'+F(e.Dres.text)+"</b></div>":"")+(e.nextIf||e.nextThen?'<div class="care">下次：如果'+F(e.nextIf||"___")+"，我就"+F(e.nextThen||"___")+"</div>":"")+'<div class="row">'+(!e.done?'<span class="pending">还没写完</span>':"")+'<button type="button" class="linkbtn" data-act="editEvent" data-id="'+e.id+'">'+(e.done?"修改":"接着写")+"</button>"+ms("event",e.id)+(De?'<button type="button" class="linkbtn" data-act="wordEvent" data-id="'+e.id+'">保存为 Word</button>':"")+'<button type="button" class="linkbtn" data-act="copyEvent" data-id="'+e.id+'">复制给 Claude</button></div>'+"</article>"
}function Aa(e,t){const n=Y(),a=t.evening,s=!!a,i=e>n,r=e<n,o=(t,n,a=false)=>'<button type="button" class="btn'+(a?" ghost":"")+'" data-act="open" data-type="'+t+'" data-key="'+e+'">'+n+"</button>"
;const c=s?"已收好 · "+G(a.at)+" · "+(a.mode==="std"?"标准复盘":"轻量复盘"):i?"明天，留给明天":t.skip?"这一天选择了留白":r?"补记 "+X(e):"今天，哪一刻留在了心里？"
;let l='<section class="card today-card" aria-label="当天复盘">'+Fd(e)+"<h1>"+c+"</h1>";if(s){const t=a.raw||{},n=a.mode==="min"?t.q1:(t.C||{}).fact||t.surprise||(t.A||{}).self,s=Ie.open.has("excerpt:"+e)
;if(n)l+='<blockquote class="saved-reflection'+(s?" expanded":"")+'" id="review-excerpt">'+F(n)+'</blockquote><button type="button" class="linkbtn excerpt-toggle" data-act="reviewExcerpt" data-key="'+e+'" aria-controls="review-excerpt" aria-expanded="'+s+'">'+(s?"收起摘录":"展开摘录")+"</button>";else l+='<p class="fine">这一页已经收好。不必每次都有一个结论。</p>'
;if(a.D&&a.D.line)l+='<div class="review-hyp-line">'+F(a.D.text||"已保存假设")+"</div>";l+=ms("day",a.sourceId||e)
;l+='<div class="row">'+o(a.mode==="std"?"evening":"min","再读一遍 / 接着写",true)+'<button type="button" class="icon-button" data-act="reviewMenu" data-key="'+e+'" aria-label="当天复盘的更多操作">⋯</button></div>'
}else if(i)l+='<a class="btn" href="#pred">写明天的预测</a>';else if(t.skip)l+='<p class="fine">想写了，随时可以继续</p><div class="row">'+o("min","写两句")+"</div>";else if(r)l+='<div class="row">'+o("min","补记 · 只写印象最深的一刻")+"</div>";else{
l+='<div class="row review-primary">'+o("min",Ee["min:"+e]?"接着写草稿":"写两句 · 约 2 分钟")+o("evening",Ee["evening:"+e]?"继续深入草稿":"深入写一页",true)+'</div><p class="fine">会一起回看：'+(t.preds||[]).length+" 条预测 · "+(t.caps||[]).length+" 条随手记</p>"
}return l+"</section>"}function ja(){if(!Ie.copy)return""
;return'<section class="card copybox" style="margin-bottom:12px"><div class="stage">复制没成功，手动全选复制</div><textarea id="copyArea" readonly>'+F(Ie.copy)+'</textarea><div class="row"><button type="button" class="btn ghost sm" data-act="closeCopy">关掉</button></div></section>'
}const Ca={std:"标准版",min:"轻量版",part:"有记录",skip:"放过",none:"空白",future:"空白"};function Ta(){try{k.setItem("stream20-ui",JSON.stringify(ci))}catch(e){}}function qa(e){
if(e==="light"||e==="dark")document.documentElement.dataset.theme=e;else document.documentElement.removeAttribute("data-theme")}function La(e,t){
const n=Y(),a=$(n,1),s=+e.slice(0,4),i=+e.slice(5,7),r=(new Date(s,i-1,1).getDay()+6)%7,o=new Date(s,i,0).getDate(),c=t==="pick"?xe:Ie.moreDay
;let l='<div class="calendar-grid">'+"一二三四五六日".split("").map(e=>'<div class="wd" aria-hidden="true">'+e+"</div>").join("");for(let e=0;e<r;e++)l+="<span></span>";for(let s=1;s<=o;s++){
const i=e+"-"+J(s),r=nn(i,n),o=fn(i).length,d=dn(i).length;const u=X(i)+" "+ee(i)+"，"+(r==="future"?"未来":Ca[r])+(i===n?"，今天":"")+(o?"，有对话存档":"")+(d?"，有单件复盘":"")
;l+='<button type="button" class="cday '+r+(i===n?" today":"")+(i===c?" sel":"")+'" data-act="calPick" data-key="'+i+'" data-mode="'+t+'" aria-label="'+u+'" aria-pressed="'+(i===c)+'"'+(i===n?' aria-current="date"':"")+(i>a?" disabled":"")+'><span class="dn">'+s+'</span><span class="mks">'+(o?'<i class="mk a"></i>':"")+(d?'<i class="mk e"></i>':"")+"</span></button>"
}for(let e=(r+o)%7;e&&e<7;e++)l+="<span></span>";return l+"</div>"}function Na(){
return'<div class="calendar-legend"><span><i class="std" aria-hidden="true"></i>标准版</span><span><i class="min" aria-hidden="true"></i>轻量版</span><span><i class="date-sample part" aria-hidden="true">8</i>有记录</span><span><i class="skip" aria-hidden="true"></i>放过</span><span><i class="date-sample a" aria-hidden="true">8</i>对话存档</span><span><i class="date-sample e" aria-hidden="true">8</i>单件复盘</span></div>'
}function _a(e){const t=Y(),n=n=>String(n||"").slice(0,7)===e&&String(n).slice(0,10)<=t;let a=0,s=0,i=false;Object.entries(S.days).forEach(([e,t])=>{if(!n(e))return;const r=t.preds||[],o=t.caps||[]
;if(t.evening||t.skip||r.length||o.length)i=true;if(t.evening)a++
;s+=r.filter(e=>e.result==="miss"||e.result==="half").length+(t.evening&&t.evening.surprise?1:0)+o.filter(e=>(e.tags||[]).includes("不像自己")).length});Object.values(S.events).forEach(e=>{if(n(e.date)){
i=true;if(e.gap)s++}});Object.values(S.archives).forEach(e=>{if(n(e.date))i=true});const r=Object.values(S.hyps);r.forEach(e=>{
s+=(e.ev||[]).filter(e=>n(e.date)&&e.kind==="con").length+(e.history||[]).filter(e=>n(e.to)).length});return{rec:a,info:s,any:i,count:r.filter(e=>e.status==="test"||e.status==="solid").length,
solid:r.filter(e=>e.status==="solid").length}}function Ra(e){const t=_a(e),n=on(),a=n?Math.round((V(Y())-V(n))/864e5):null
;return'<section class="month-summary" aria-label="本月小结">'+(!t.any?'<p class="fine">这个月还没有记录。</p>':"")+'<div class="month-totals"><button type="button" data-act="monthFinish" aria-expanded="'+Ie.open.has("month:finish")+'" aria-controls="month-finish">收尾 '+t.rec+' 天</button><span>·</span><button type="button" data-act="monthInfo" aria-expanded="'+Ie.open.has("month:info")+'" aria-controls="month-info">新信息 '+t.info+' 条</button><span>·</span><a href="#hyps">清单 '+t.count+" 条</a><span>（较可信 "+t.solid+'）</span></div><p class="fine" id="month-finish"'+(Ie.open.has("month:finish")?"":" hidden")+'>这个月写了晚上复盘的天数（标准版和轻量版都算）</p><p class="fine" id="month-info"'+(Ie.open.has("month:info")?"":" hidden")+'>新信息 = 落空的预测 + 意外的反应 + 反例 + 改写。它们提示了值得再观察的地方，不必追求数量。</p><p class="fine">'+(n?"上一次重新认识自己："+(a===0?"今天":a+" 天前")+"，改写了一条假设。":"每次发现都可以慢慢积累，不急着给自己下结论。")+"</p></section>"
}function Pa(e){const t=S.days[e]||ae(e),n=t.preds||[],a=(t.caps||[]).filter(t=>mi(e,t)).sort((e,t)=>Date.parse(t.at)-Date.parse(e.at)),s=fn(e),i=dn(e),r=nn(e,Y())
;const o=t.evening&&t.evening.raw||{},c=o.q1||o.C&&o.C.fact||o.A&&o.A.self||t.evening&&t.evening.surprise||"",l=r==="future"&&(n.length||a.length||s.length||i.length)?"有记录":Ca[r]
;let d='<p class="summary-counts">预测 '+n.length+"（落空 "+n.filter(e=>e.result==="miss").length+"）· 随手记 "+a.length+" · 复盘 "+(t.evening?"已写":t.skip?"放过":"未写")+"</p>"
;if(!n.length&&!a.length&&!t.evening&&!t.skip&&!s.length&&!i.length){d+='<p class="muted">这一天没有记录。</p>'
;if(e===$(Y(),-1))d+='<button type="button" class="btn ghost" data-act="open" data-type="min" data-key="'+e+'">补记昨天</button>'}if(t.skip)d+='<p class="fine">这一天选择了放过自己。</p>'
;if(t.evening)d+='<div><p class="summary-excerpt">'+F(c||"这一页已经收好。")+'</p><button type="button" class="summary-link" data-act="moreOpen" data-key="'+e+'" data-section="review">读完整复盘 ›</button></div>'
;if(s.length)d+='<div><p class="summary-section-title">对话存档 · '+s.length+" 份</p>"+s.map(t=>'<button type="button" class="summary-link" data-act="moreOpen" data-key="'+e+'" data-section="archives">'+F(t.data&&t.data.summary&&t.data.summary.headline||"对话复盘")+" ›</button>").join("")+"</div>"
;if(a.length)d+='<div><p class="summary-section-title">随手记 · 最近 '+Math.min(3,a.length)+" 条</p>"+a.slice(0,3).map(t=>yi(t,e)).join("")+(a.length>3?'<button type="button" class="summary-link" data-act="moreOpen" data-key="'+e+'" data-section="capture">查看全部 '+a.length+" 条 ›</button>":"")+"</div>"
;if(i.length)d+='<button type="button" class="summary-link" data-act="moreOpen" data-key="'+e+'" data-section="events">单件复盘 · '+i.length+" 件 ›</button>"
;return'<header class="summary-head"><div><h2 id="summary-date">'+X(e)+"<small>"+ee(e)+'</small></h2><span class="day-status">'+l+'</span></div><button type="button" class="icon-button" data-act="summaryClose" aria-label="关闭当天摘要">×</button></header><div class="summary-body" id="summary-body">'+d+'</div><footer class="summary-actions">'+[["pred","去预测"],["capture","去随手记"],["review","去复盘"]].map(([t,n])=>'<button type="button" class="btn ghost" data-act="goDay" data-key="'+e+'" data-v="'+t+'">'+n+"</button>").join("")+'<button type="button" class="icon-button" id="summary-more" data-act="summaryMenu" aria-label="当天记录的更多操作" aria-haspopup="dialog">⋯</button></footer>'
}let Ha=null,za=0,Ba=null,Fa=false,Ja=false,Ua=false,Wa=null;const Ka=()=>ke==="more"&&!Se&&!pa().section;const Va=()=>window.matchMedia("(min-width:1024px)").matches;function Ya(){za++;if(Ha){
Ha.skipTransition();Ha=null}document.documentElement.classList.remove("summary-transition");["#day-summary","#summary-body","#summary-date"].forEach(e=>{const t=B(e)
;if(t)t.getAnimations().forEach(e=>e.cancel())})}function $a(){document.querySelectorAll("#month-scroller .cday").forEach(e=>{const t=e.dataset.key===Ie.moreDay;e.classList.toggle("sel",t)
;e.setAttribute("aria-pressed",String(t))})}function Za(){const e=B("#month-scroller");if(!e.clientWidth)return;Fa=true;e.scrollTo({left:e.clientWidth,behavior:"instant"})
;[...e.children].forEach((e,t)=>e.inert=t!==1);if(e.children[1])e.style.height=e.children[1].scrollHeight+"px";requestAnimationFrame(()=>requestAnimationFrame(()=>Fa=false))}function Ga(){
const e=Ie.moreMonth||Y().slice(0,7),t=B("#month-scroller"),n=document.activeElement,a=n&&n.dataset.mode==="more"&&n.dataset.key
;if(!t.children.length)t.innerHTML='<div class="month-page"></div>'.repeat(3);[...t.children].forEach((t,n)=>{const a=La(va(e,n-1),"more");if(t.innerHTML!==a)t.innerHTML=a})
;B("#review-month").textContent=+e.slice(0,4)+"年"+ +e.slice(5,7)+"月";B("#review-month-next").disabled=e>=$(Y(),1).slice(0,7);if(Ba!==e){Ba=e;Za()
}else if(t.children[1])t.style.height=t.children[1].scrollHeight+"px";if(a){const e=t.querySelector('[data-key="'+a+'"]');if(e&&!e.closest("[inert]"))e.focus({preventScroll:true})}}function Xa(){
const e=Ka()&&!!Ie.moreDay,t=B("#day-summary"),n=B("#summary-content"),a=B("#desktop-summary"),s=Va();if(!e){if(t.open)t.close();n.innerHTML="";n.dataset.day=""
;document.body.classList.remove("summary-open");B("#summary-placeholder").hidden=false;return}const i=s?a:t;if(n.parentElement!==i){if(t.open)t.close();i.appendChild(n)}
const r=n.dataset.day===Ie.moreDay,o=Xi(n),c=r&&B("#summary-body")?B("#summary-body").scrollTop:0,l=Pa(Ie.moreDay);if(n.innerHTML!==l){n.innerHTML=l;const e=Zi(n,o.focus);if(e)e.focus({
preventScroll:true})}n.dataset.day=Ie.moreDay;if(B("#summary-body"))B("#summary-body").scrollTop=c;B("#summary-placeholder").hidden=true;document.body.classList.toggle("summary-open",!s);if(s){
if(t.open)t.close()}else if(!t.open){const e=document.activeElement;t.show();if(e&&e.isConnected)e.focus({preventScroll:true});if(!Us())t.animate([{transform:"translateY(100%)"},{
transform:"translateY(0)"}],{duration:280,easing:"cubic-bezier(.2,.8,.2,1)"})}}function Qa(){if(Va()||!B("#day-summary").open)return;const e=B('#month-scroller .cday[data-key="'+Ie.moreDay+'"]')
;if(!e||e.closest("[inert]"))return;const t=e.getBoundingClientRect(),n=window.innerHeight-B("#day-summary").offsetHeight-12;if(t.bottom>n)window.scrollBy({top:t.bottom-n,behavior:"instant"
});else if(t.top<8)window.scrollBy({top:t.top-8,behavior:"instant"})}function es(){const e=B("#more-shell"),t=e.hidden,n=Ka();e.hidden=!n;if(!n){Xa();return}
if(!Ie.disclosureSeen.has("calendar:legend")){Ki("calendar:legend",!ci.legendSeen);ci.legendSeen=true;Ta()}B("#memo-entry").innerHTML=Ic();const a=di("calendar:legend","calendar-legend","图例",Na())
;if(B("#calendar-legend-wrap").innerHTML!==a)B("#calendar-legend-wrap").innerHTML=a;Ga();if(t)Za();Xa()}function ts(e){if(!le(e)||e>$(Y(),1))return;if(e===Ie.moreDay){ns();return}
const t=Ie.moreDay,n=t&&e<t?-1:1;Ya();const a=za;Ie.moreDay=e;history.replaceState(null,"",ma(e));$a();const s=()=>{if(a!==za)return;Xa();Qa();const t=B('#month-scroller .cday[data-key="'+e+'"]')
;if(t)t.focus({preventScroll:true});B("#view-status").textContent="已切换到 "+X(e)+" "+ee(e)};document.documentElement.dataset.dir=n<0?"prev":"next";if(t&&document.startViewTransition&&!Us()){
document.documentElement.classList.add("summary-transition");const e=document.startViewTransition(s);Ha=e;e.ready.catch(()=>{});e.finished.catch(()=>{}).finally(()=>{if(a===za){Ha=null
;document.documentElement.classList.remove("summary-transition")}})}else{s();if(t){const e=B("#summary-body");if(e&&e.animate)e.animate(Us()?[{opacity:0},{opacity:1}]:[{opacity:0,
transform:"translateX("+n*24+"px)"},{opacity:1,transform:"translateX(0)"}],{duration:Us()?100:200,easing:"ease-out"})}}const i=B('#month-scroller .cday[data-key="'+e+'"]');if(i&&!Us())i.animate([{
transform:"scale(.85)"},{transform:"scale(1)"}],{duration:120,easing:"ease-out"})}function ns(e=false,t=true){const n=Ie.moreDay;if(!n)return;Ya();const a=za;Ie.moreDay=null
;if(ke==="more"&&!pa().section)history.replaceState(null,"","#more");$a();const s=()=>{if(a!==za)return;Xa();if(t){const e=B('#month-scroller .cday[data-key="'+n+'"]');if(e)e.focus({preventScroll:true
})}};const i=B("#day-summary");if(!e&&!Us()&&i.open){const e=i.animate([{transform:"translateY(0)"},{transform:"translateY(100%)"}],{duration:200,easing:"cubic-bezier(.4,0,1,1)",fill:"forwards"})
;e.finished.then(()=>{e.cancel();s()}).catch(()=>{})}else s()}function as(e){const t=va(Ie.moreMonth||Y().slice(0,7),e);if(t>$(Y(),1).slice(0,7)){Za();return}ns(true,false);Ja=false;Ie.moreMonth=t
;render();Za();[B("#month-scroller").children[1],B("#review-month")].forEach(t=>{if(t&&t.animate){t.getAnimations().forEach(e=>e.cancel());t.animate(Us()?[{opacity:0},{opacity:1}]:[{opacity:0,
transform:"translateX("+(e<0?-32:32)+"px)"},{opacity:1,transform:"translateX(0)"}],{duration:Us()?100:180,easing:"ease-out"})}});B("#view-status").textContent="已切换到 "+B("#review-month").textContent}
function ss(){if(!Ka()||Fa||Ua)return;const e=B("#month-scroller"),t=Math.round(e.scrollLeft/e.clientWidth);if(!Ja){if(t!==1)Za();return}Ja=false;if(t!==1)as(t-1)}function is(){
const e=B("#day-actions");if(e.open)e.close();const t=e.dataset.from==="review"?document.querySelector('[data-act="reviewMenu"]'):B("#summary-more");if(t)t.focus({preventScroll:true})}
function rs(e=true){const t=B("#hyp-actions"),n=t.dataset.id;if(t.open)t.close();if(e){const e=Array.from(document.querySelectorAll('[data-act="hypMenu"]')).find(e=>e.dataset.id===n);if(e)e.focus({
preventScroll:true})}}function os(e){const t=S.hyps[e];if(!t)return;const n=B("#hyp-actions");n.dataset.id=e
;n.innerHTML='<div class="row"><h2 id="hyp-actions-title">'+yn(t)+' · 更多操作</h2><button type="button" class="icon-button" data-act="hypMenuClose" aria-label="关闭假设操作面板">×</button></div><button type="button" class="btn ghost" data-act="hypAct" data-id="'+F(e)+'" data-v="evs">修改证据</button><button type="button" class="btn ghost" data-act="hypAct" data-id="'+F(e)+'" data-v="rev">缩小条件 / 改写</button><button type="button" class="btn ghost" data-act="hypStatus" data-id="'+F(e)+'" data-v="'+(t.status==="solid"?"test":"solid")+'">'+(t.status==="solid"?"退回待验证":"升为较可信")+'</button><button type="button" class="btn ghost danger" data-act="hypAct" data-id="'+F(e)+'" data-v="del">删除</button>'
;n.showModal()}function cs(){const{date:e,clock:t}=U.parts();return X(e)+" "+ee(e)+" · "+t}function ls(){
const e=Array.from(U.options,([e,t])=>'<option value="'+e+'"'+(e===U.selected?" selected":"")+">"+t+"</option>").join("")
;return'<section class="card"><div class="zone-heading"><h2 class="stage"><label for="zone-choice">时区</label></h2>'+'<time id="zone-now" aria-live="polite">'+cs()+"</time></div>"+'<select id="zone-choice" aria-describedby="zone-note">'+e+"</select>"+'<p class="fine" id="zone-note">今天和复盘按当地时间凌晨 4 点换日，时间轴按午夜换日。'+(S.meta.timer?"正在进行的计时仍按开始时的时区记录。":"已有计划的日期和钟点保持不变。")+"</p></section>"
}function ds(){const e=B("#zone-now");if(e)e.textContent=cs()}window.addEventListener("stream:minute",ds);document.addEventListener("change",e=>{if(e.target.id!=="zone-choice")return;let t;try{
t=U.choose(e.target.value)}catch{e.target.value=U.selected;me("此设备暂不支持该时区。");return}xe=Y();bp.invalidate();ds();window.dispatchEvent(new Event("stream:zone"));if(!t)me("时区已切换，本次设置仅在此页面有效。")})
;function us(){const e=["light","dark"].includes(ci.theme)?ci.theme:"system"
;return ja()+'<h1 class="h">设置</h1><div class="settings-stack">'+vl()+xl.card()+ls()+(typeof Ed==="undefined"?"":Ed.card())+vd()+Ui()+qt()+tu()+Ef()+'<section class="card"><h2 class="stage">显示</h2><div class="theme-options" role="group" aria-label="主题">'+[["system","跟随系统"],["light","浅色"],["dark","深色"]].map(([t,n])=>'<button type="button" data-act="theme" data-v="'+t+'" aria-pressed="'+(e===t)+'">'+n+"</button>").join("")+'</div></section><section class="card"><h2 class="stage">关于</h2><p class="fine">自我观察本 · <span class="mono">'+P+'</span></p><p class="fine">溪流之上 · 记录保存在当前浏览器。换设备前请导出完整备份并重新检查文件。</p></section></div>'
}function fs({type:e,id:t}){if(e==="event")return S.events[t];if(e==="hyp")return S.hyps[t];if(e!=="day"||typeof t!=="string")return;const n=t.slice(0,10),a=S.days[n]?.evening
;if(a&&t===(a.sourceId||n))return a}function ps(e){const t=fs(e);if(!t)return me("这份记录已删除。");if(e.type==="hyp"){Ie.hypFilter="all";Ie.focusHyp=e.id;Ie.designBack=location.hash;location.hash="#hyps"
;return}const n=e.type==="event";const a=n?e.id:e.id.slice(0,10);const s=n?"event":t.mode==="std"?"evening":"min";hs(s,a,null,true)}function ms(e,t){
return'<button type="button" class="linkbtn review-saved-remind" data-act="savedRemind" data-type="'+e+'" data-id="'+F(t)+'">下次提醒我</button>'}function hs(e,t,n,a=false){const s=e+":"+t
;let i=!a&&Ee[s]?ne(Ee[s]):null;if(!i){if(e==="morning")i={change:"",emotion:"",specific:"",hid:null};if(e==="evening"||e==="min"){const n=S.days[t]
;if(n&&n.evening&&n.evening.mode===(e==="evening"?"std":"min"))i=ne(n.evening.raw||{});else i={R:{},A:{},C:{},D:{op:"new"},E:{},after:""};i.R||={};(n?.preds||[]).forEach(e=>{if(!i.R[e.id])i.R[e.id]={
r:e.result||"",a:e.actual||""}})}if(e==="capture"){if(n){i=ne(n);i.more=true}else i={fact:"",emos:[],inten:0,quote:"",body:[],did:"",wanted:"",care:"",tags:[],more:false}}if(e==="week"){
const e=S.weeks[t];i=e?ne(e):{dir:"",said:["","",""],did:["","",""],was:"",saw:""}}if(e==="import")i={text:"",a:null,err:null,mode:null,tmr:true};if(e==="event"){if(S.events[t])i=ne(S.events[t]);else{
i={title:"",date:Y(),capRef:null,facts:"",quote:"",emos:[],inten:0,body:[],expect:"",gap:"",fork:"",alt:"",why:"",care:"",friend:"",D:{op:"new"},nextIf:"",nextThen:"",after:""}
;if(t.startsWith("new|")){const e=t.split("|");hn(i,e[1],e[2])}}}}if(e==="event"){if(!i.D||typeof i.D!=="object")i.D={op:"new"};if(!i.D.op)i.D.op="new";i._del=false}
if((e==="evening"||e==="min"||e==="event")&&i.D&&!i.D.str)i.D.str="strong";if(e==="import"){i.a=null;i.err=null;i.mode=null;i.tmr=true}if(e==="evening"||e==="min"){["R","A","C","E"].forEach(e=>{
if(!i[e]||typeof i[e]!=="object")i[e]={}});if(!i.D||typeof i.D!=="object")i.D={op:"new"};if(!i.D.op)i.D.op="new"}if(e==="evening"||e==="min"){
for(const e of S.days[t]?.preds||[])if(!i.R[e.id])i.R[e.id]={r:e.result||"",a:e.actual||""}}Ie.deleteReview=null;if(["event","evening","min"].includes(e)){
const n=e==="event"?S.events[t]:S.days[t]?.evening;const a=n?n.reviewRevision||n._t||n.edited||n.at||n.updated||n.created||"legacy":null;if(!Object.hasOwn(i,"_reviewBase"))i._reviewBase=a
;if(i._reviewBase!==a)i._reviewConflict=true}Se={type:e,key:t,data:i,dirty:false,fromDesign:a};render();window.scrollTo(0,0)}function ys(e){if(Se){const t=Se.type+":"+Se.key;if(e&&Se.dirty){
Ee[t]=Se.data;if(!zt()){me("草稿没存成功，请先保留这个页面。");return false}}if(!e){delete Ee[t];zt()}}Se=null;return true}function gs(e,t,n,a,s,i=Se.data){
return'<div class="f"><label for="f-'+e+'">'+t+'</label><textarea id="f-'+e+'" data-f="'+e+'" rows="'+(s||2)+'" placeholder="'+F(n||"")+'">'+F(fe(i,e)||"")+"</textarea>"+(a?'<div class="hint">'+a+"</div>":"")+"</div>"
}function vs(e,t,n){return'<input type="text" id="f-'+e+'" data-f="'+e+'"'+(n?' data-live="'+n+'"':"")+' placeholder="'+F(t||"")+'" value="'+F(fe(Se.data,e)||"")+'">'}function ws(e,t,n,a,s=Se.data){
const i=fe(s,e);return'<div class="chips">'+t.map(t=>{const s=n?(i||[]).includes(t):i===t
;return'<button type="button" class="chip '+(a||"")+(s?" on":"")+'" data-act="'+(n?"tog":"pick")+'" data-f="'+e+'" data-v="'+F(t)+'" aria-pressed="'+s+'">'+F(t)+"</button>"}).join("")+"</div>"}
function bs(e,t,n=Se.data){const a=fe(n,e)
;return'<div class="seg">'+t.map(t=>'<button type="button" class="'+(a===t[0]?"on":"")+'" data-act="pick" data-f="'+e+'" data-v="'+t[0]+'" aria-pressed="'+(a===t[0])+'">'+t[1]+"</button>").join("")+"</div>"
}function ks(e){const t=L.find(t=>(e||"").includes(t));return t?"「"+t+"」这类词晚上判不了对错。换成看得见的动作或时间点。":""}function xs(e){return/我就是|我这个人|我天生|我一直都/.test(e||"")?"日复盘不下性格结论。写成「在某种情况下我可能会怎样」。":""}
function Ss(e,t,n){return'<header class="writing-intro"><p class="sub mono">'+(n||"")+'</p><h1 class="h">'+e+'</h1><p class="lede">'+t+"</p></header>"}const Is={morning:"写预测",evening:"标准复盘",
min:"轻量复盘",capture:"编辑随手记",event:"单件复盘",week:"周复盘",import:"导入对话"};const Es={morning:"saveMorning",evening:"saveEvening",min:"saveMin",capture:"saveCap",event:"saveEvent",week:"saveWeek",
import:"impParse"};const Ds=()=>!!Se&&!(Se.type==="capture"&&Se.key==="new");function Os(){const e=Ds(),t=B("#writing-shell");t.hidden=!e;document.body.classList.toggle("writing-mode",e);if(!e){
document.documentElement.style.removeProperty("--writing-inset");return}const n=B('#writing-shell [data-act="cancel"]');n.textContent=Se.fromDesign?"‹ 返回设计":"‹ 先放下"
;n.setAttribute("aria-label",n.textContent.slice(2)+"，保留草稿");B("#writing-title").textContent=Is[Se.type];B("#writing-steps").hidden=Se.type!=="evening";B("#writing-status").textContent=""
;if(Se.data._reviewConflict){B("#writing-status").textContent="有更新的记录"
;B("#view").insertAdjacentHTML("afterbegin",'<p class="warn">原记录已更新。请先复制想保留的文字，再打开已保存版本。<button type="button" class="linkbtn" data-act="discardOldReview">放弃这份草稿，打开已存版本</button></p>')
;for(const e of B("#view").querySelectorAll("input,textarea"))e.readOnly=true;for(const e of B("#view").querySelectorAll("button:not([data-act=discardOldReview])"))e.disabled=true
}else if(Se.fromDesign&&!Se.dirty&&Ee[Se.type+":"+Se.key]){B("#writing-status").textContent="已保存的原文"
;B("#view").insertAdjacentHTML("afterbegin",'<p class="fine">这里显示已存原文，另有未提交的草稿。<button type="button" class="linkbtn" data-act="loadReviewDraft">接着写草稿</button></p>')
;for(const e of B("#view").querySelectorAll("input,textarea,button:not([data-act=loadReviewDraft])"))e.disabled=true}
const a=Se.type==="import"&&Se.data.a?"impCommit":Es[Se.type],s=B('#view [data-act="'+a+'"]');if(s){const e=s.parentElement,t=document.createElement("div");t.id="writing-actions"
;t.className="writing-actions";t.setAttribute("aria-label","保存操作");t.append(s);B("#view").append(t);if(!e.children.length)e.remove()}
if(Se.type==="evening")Array.from(B("#view").querySelectorAll(".sec-h")).forEach((e,t)=>{e.id="writing-"+String.fromCharCode(65+t);e.dataset.writingSection=String.fromCharCode(65+t);e.tabIndex=-1})
;B("#view").querySelectorAll(".hint:not(.why-note .hint)").forEach((e,t)=>{const n=parseFloat(getComputedStyle(e).lineHeight);if(e.getBoundingClientRect().height<=n+2)return
;const a="why:"+Se.type+":"+Se.key+":"+t,s=document.createElement("details"),i=document.createElement("summary");s.className="why-note";s.dataset.uiOpen=a;s.open=Ie.open.has(a);i.textContent="为什么这样问？"
;e.before(s);s.append(i,e)});Ms();Dp()}function Ms(){if(!Ds()||Se.type!=="evening")return
;const e=B("#writing-shell").getBoundingClientRect().bottom+24,t=Array.from(B("#view").querySelectorAll("[data-writing-section]"));let n="A"
;for(const a of t)if(a.getBoundingClientRect().top<=e)n=a.dataset.writingSection;B("#writing-steps").querySelectorAll("button").forEach(e=>{
if(e.dataset.v===n)e.setAttribute("aria-current","step");else e.removeAttribute("aria-current")})}function As(){if(!Ds())return;const e=document.activeElement
;if(!e||!e.matches("#view input,#view textarea"))return;if(document.body.dataset.leaf==="writing"){const t=B("#view"),n=t.getBoundingClientRect()
;const a=n.top+6,s=n.bottom-(B("#writing-actions")?.offsetHeight||0)-8;const i=e.getBoundingClientRect();if(i.top<a||i.height>s-a)t.scrollTop+=i.top-a;else if(i.bottom>s)t.scrollTop+=i.bottom-s;return
}
const t=window.visualViewport,n=t?t.height+t.offsetTop:innerHeight,a=B("#writing-actions"),s=e.getBoundingClientRect(),i=B("#writing-shell").getBoundingClientRect().bottom+8,r=n-(a?a.offsetHeight:64)-8
;if(s.top<i||s.bottom>r){e.scrollIntoView({block:s.height>r-i?"start":"nearest",behavior:"auto"})
;const t=e.getBoundingClientRect(),n=t.top<i?t.top-i:Math.min(Math.max(0,t.bottom-r),Math.max(0,t.top-i));if(n)window.scrollBy({top:n,behavior:"auto"})}}let js=null
;B("#view").addEventListener("scroll",Ms,{passive:true});window.addEventListener("scroll",()=>{if(js)return;js=requestAnimationFrame(()=>{js=null;Ms()})},{passive:true});function Cs(){
if(Se&&Se.dirty){Ee[Se.type+":"+Se.key]=Se.data;zt()}}window.addEventListener("pagehide",Cs);document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden")Cs()})
;function Ts(){const e=Se.key,t=Se.data,n=new Date,a=Y(),s=+G(n).slice(0,2);const i=e===a&&(s>=12||s<4);const r=S.days[e]||ae(e)
;let o=Ss("对"+(e===a?"今天":X(e))+"的自己下几个预测","写错了正好。晚上最值钱的就是落空的那一条。",X(e)+" "+ee(e));if(i)o+='<p class="fine" style="margin:0 0 12px">现在 '+G(n)+"。从现在到今晚的事都可以预测，已经发生的不算。</p>";o+='<div class="card">'
;if(r.preds?.length)o+='<div class="lab">已经写下的</div><ul class="preds">'+r.preds.map(t=>ea(t,e,false)).join("")+"</ul>"
;if((t.avoid||"").trim())o+='<div class="note"><div class="lab">旧问题草稿：最可能拖着不做的事</div><p class="fine">'+F(t.avoid)+'</p><p class="fine">这段原文留给你参考，请在下面改写成你认为会发生的改变。</p></div>'
;o+=gs("change","今天最有可能做出改变的一件事","比如：下午 3 点前打开作业文档，写完第一段","写你真觉得会发生的，不是希望发生的。要能在今晚判对错。");o+=gs("emotion","最可能让我情绪起伏的场合或人","比如：下午的小组讨论")
;o+='<div class="f"><label for="f-specific">一条具体的预测</label><textarea id="f-specific" data-f="specific" data-live="vague" rows="2" placeholder="我会在 10 点前 ___ / 在 ___ 的时候，我会 ___">'+F(t.specific)+'</textarea><div class="warn" id="w-specific">'+ks(t.specific)+"</div>"
;const c=ln().filter(e=>e.status==="test").slice(0,6)
;if(c.length)o+='<div class="hint">或者从清单里挑一条「待验证」的来测：</div><div class="chips">'+c.map(e=>'<button type="button" class="chip'+(t.hid===e.id?" on":"")+'" data-act="testHyp" data-id="'+e.id+'">'+yn(e)+" · "+F(ce(e))+"</button>").join("")+"</div>"
;o+='</div><p class="fine">唯一的要求：晚上能判对错。「今天会很充实」判不了；「组会上我不会主动发言」判得了。</p>';o+='<div class="row"><button type="button" class="btn" data-act="saveMorning">存下预测</button></div></div>';return o}
function qs(){const e=Se.key,t=Se.data,n=S.days[e]||ae(e),a=!!(n.evening&&n.evening.mode==="std");const s=(n.caps||[]).slice().sort((e,t)=>e.at.localeCompare(t.at))
;let i=Ss("晚上复盘 · 标准版","从一件记得的事写起，哪一栏都可以留空。",X(e)+" "+ee(e));i+='<div class="card"><div class="sec">';i+='<div class="sec-h"><span class="mono">A</span>事实<span class="t">3 分钟 · 只写发生了什么</span></div>'
;i+='<div class="f"><div class="lab">今天时间最多的三块</div>'+vs("A.b0","第一块")+vs("A.b1","第二块")+vs("A.b2","第三块")+"</div>";i+=gs("A.self","没人要求、我自己主动做的事","","")
;i+='<div class="sec-h"><span class="mono">B</span>'+(n.preds.length?"对照":"意外回看")+'<span class="t">2 分钟</span></div>';if(n.preds?.length){
i+=n.preds.map(e=>'<div class="f"><div class="pred'+(t.R[e.id]&&t.R[e.id].r&&t.R[e.id].r!=="hit"?" r-miss":"")+'"><div class="pk"><span>'+D[e.kind]+'</span><span class="mono">'+O[e.src]+'</span></div><div class="pt">'+F(e.text)+"</div></div>"+'<div class="row">'+bs("R."+e.id+".r",[["hit","对"],["miss","落空"],["half","一半"]])+"</div>"+Qn(e,t.R[e.id]&&t.R[e.id].r)+vs("R."+e.id+".a","实际怎样")+"</div>").join("")
}else{i+=gs("surprise","今天哪一刻，你的反应出乎自己意料？","","没有事前预测，这条可能被事后的解释修饰过，周复盘里会标成弱证据。")}i+='<div class="sec-h"><span class="mono">C</span>深挖一个时刻<span class="t">5–8 分钟</span></div>';const r=dn(e)
;if(r.length)i+='<p class="fine">今天已经单独复盘过「'+F(r.map(e=>e.title).join("」「"))+"」。这一节可以挑别的时刻，也可以跳过。</p>";const o=[];n.preds.forEach(e=>{const n=t.R[e.id]&&t.R[e.id].r
;if(n==="miss"||n==="half")o.push(["pred:"+e.id,"落空："+e.text])});s.forEach(e=>o.push(["cap:"+e.id,G(e.at)+" "+((e.emos||[]).join("·")||"")+" "+(e.fact||e.quote||"")]));N.forEach(e=>o.push(["m:"+e,e]))
;i+='<div class="lab">选哪一刻（优先选落空的那条）</div><div class="chips">'+o.map(e=>'<button type="button" class="chip'+(t.C.src===e[0]?" on":"")+'" data-act="moment" data-v="'+F(e[0])+'">'+F(e[1].length>26?e[1].slice(0,26)+"…":e[1])+"</button>").join("")+"</div>"
;i+=gs("C.fact","像摄像机一样写：在哪、谁在、说了什么、我做了什么","");i+=gs("C.quote","那一刻脑子里的原话，逐字","比如：再找几篇相关的","",1);i+=gs("C.body","身体的感觉","","",1);i+=gs("C.did","我做了什么；想做但没做的是什么","")
;i+=gs("C.care","这件事碰到了我在乎的什么","被否定？被打断？被认可？失去掌控？","问「它碰到了什么」，得到的是关于你的信息；问「我怎么这么脆弱」，只得到一句自责。");i+=gs("C.third","用第三人称、用自己的名字写一句","___ 在 ___ 的时候 ___","用名字回看自己，情绪卷入更少，更容易看清。")
;i+='<div class="sec-h"><span class="mono">D</span>想记下一条假设吗？<span class="t">可选</span></div>';if(a&&n.evening.D&&n.evening.D.line){
i+='<div class="hyp">'+F(n.evening.D.text||"已保存假设")+'</div><p class="fine">这里保留当时写下的假设。可在「假设」里查看最新内容。</p>'}else{const e=ln();i+=bs("D.op",[["new","新假设"],["old","给已有的一条记证据"],["none","今天没看出新东西"]])
;if(t.D.op==="new"){
i+='<div class="pair"><span>在</span>'+vs("D.sit","什么情况下（比如：计划被临时打乱后）","hyp")+"<span>我可能会</span>"+vs("D.rea","怎样（比如：放弃当天剩下的全部计划）","hyp")+'</div><div class="warn" id="w-hyp">'+xs((t.D.sit||"")+(t.D.rea||""))+"</div>"
;i+=gs("D.ev","今日证据","一句话，指向上面的事实","",1)+En()}else if(t.D.op==="old"){if(!e.length)i+='<p class="fine">清单还是空的，先写一条新假设。</p>';else{
i+='<div class="chips">'+e.map(e=>'<button type="button" class="chip'+(t.D.hid===e.id?" on":"")+'" data-act="pick" data-f="D.hid" data-v="'+e.id+'">'+yn(e)+" · "+F(ce(e))+"</button>").join("")+"</div>"
;i+='<div class="lab">今天的事对它来说是</div>'+bs("D.kind",[["sup","支持"],["con","反例"]]);i+=gs("D.ev","证据","一句话","",1)+En()}}}
i+='<div class="sec-h"><span class="mono">E</span>明天<span class="t">30 秒 · 可选</span></div>';i+=gs("E.watch","明天留意：在什么情况下，我会不会怎样","","",1);i+=gs("E.tmr","给明天出一道题（一条能判对错的预测）","明早打开就能看到，不用再想","",1)
;i+='<div class="warn" id="w-tmr">'+ks(t.E.tmr)+"</div>";i+=_i()+Ri()+Pi(n);i+='<div class="row"><button type="button" class="btn" data-act="saveEvening">写完了</button></div>';i+="</div></div>";return i
}function Ls(){return'<div class="f"><div class="lab">此刻的感受（可选）</div>'+bs("after",[["light","轻一点"],["same","差不多"],["heavy","更沉了"]])+'<div class="hint">连着三次「更沉了」，首页会提醒你换个写法。</div></div>'}function Ns(){
const e=Se.key,t=Se.data,n=Y(),a=S.days[e]||ae(e),s=e<n;let i=Ss(s?"补记"+X(e):"给今天，留两句话",s?"只写印象最深的一刻就好。":"记下一刻，也可以只写一句话。",X(e)+" "+ee(e));i+='<div class="card">';if(a.preds?.length){
i+='<div class="lab">预测对了吗（点一下就行）</div>'+a.preds.map(e=>'<div class="f"><div class="pt" style="font-size:14px">'+F(e.text)+"</div>"+bs("R."+e.id+".r",[["hit","对"],["miss","落空"],["half","一半"]])+Qn(e,t.R[e.id]&&t.R[e.id].r)+"</div>").join("")
}i+=gs("q1",(s?"那天":"今天")+"哪一刻的我，和我以为的自己不一样？","例如：以为自己会一直拖着，结果开始五分钟后，反而不想停了。");i+='<p class="hint friend-hint">如果是朋友经历了今天，你会怎样看待他？</p>';i+=gs("q2","那一刻，我在乎的是什么？","是被理解、能自己做主，还是想把事情做好？")
;i+='<details class="journal-disclosure"'+Vi("day:"+Se.key+":min-hyp",!!(t.D.sit||t.D.rea))+'><summary>想再往前一步？<small>留一条待验证的发现</small></summary><div class="f"><div class="lab">写成一条假设（可选）</div><div class="pair"><span>在</span>'+vs("D.sit","什么情况下","hyp")+"<span>我可能会</span>"+vs("D.rea","怎样","hyp")+'</div><div class="warn" id="w-hyp">'+xs((t.D.sit||"")+(t.D.rea||""))+"</div></div>"
;i+='<p class="fine">没看出规律也没关系。这一栏可以空着，等以后再回来验证。</p></details>';i+=_i()+Ri()+Pi(a);i+='<div class="row"><button type="button" class="btn" data-act="saveMin">收好这一页</button></div></div>';return i}
function _s(e,t,n,a){const s=ke+":"+(ke==="more"?pa().day||Ie.moreDay:xe)+":"+e,i=Ie.open.has(s)
;return'<div class="capture-fold"><button type="button" class="capture-toggle" data-act="captureToggle" data-ui-open="'+F(s)+'" data-open-label="'+F(t)+'" data-close-label="'+F(n)+'" aria-expanded="'+i+'" aria-controls="'+e+'"><span class="capture-label">'+F(i?n:t)+'</span><span class="capture-sign" aria-hidden="true">'+(i?"−":"＋")+'</span></button><div class="stack capture-overflow" id="'+e+'"'+(i?"":" hidden")+">"+a+"</div></div>"
}let Rs=null,Ps=0,Hs=null,zs=null,Bs=false,Fs=false,Js=false;const Us=()=>window.matchMedia("(prefers-reduced-motion: reduce)").matches
;const Ws=e=>parseFloat(getComputedStyle(document.documentElement).getPropertyValue(e))||200;function Ks(){
return["tl","pred","review","capture"].includes(ke)&&(!Se||Se.type==="capture"&&Se.key==="new")}function Vs(){++Ps;if(Rs){Rs.skipTransition();Rs=null}
document.documentElement.classList.remove("day-transition");[B("#view"),B("#day-label")].forEach(e=>{e.classList.remove("enter-prev","enter-next");e.getAnimations().forEach(e=>e.cancel())})}
function Ys(e){const t=e<0?"enter-prev":"enter-next";[B("#view"),B("#day-label")].forEach(e=>{e.classList.remove("enter-prev","enter-next");if(Us()){if(e.animate)e.animate([{opacity:0},{opacity:1}],{
duration:100})}else{void e.offsetWidth;e.classList.add(t)}})}function $s(e,t=false){if(!le(e)||ke!=="tl"&&e>$(Y(),1)||e===xe)return;const n=e<xe?-1:1;Vs();const a=Ps;xe=e
;if(ke==="tl")history.replaceState(null,"","#tl?date="+e);Ie.cal=false;const s=B("#workspace").getBoundingClientRect().top+window.scrollY;if(window.scrollY>s)window.scrollTo({top:s,behavior:"instant"
});document.documentElement.dataset.dir=n<0?"prev":"next";const i=()=>{if(a!==Ps)return;Ie.weekFromScroll=t;render();Ie.weekFromScroll=false};if(document.startViewTransition&&!Us()){
document.documentElement.classList.add("day-transition");const e=document.startViewTransition(i);Rs=e;e.ready.catch(()=>{});e.finished.catch(()=>{}).finally(()=>{if(a===Ps){Rs=null
;document.documentElement.classList.remove("day-transition")}})}else{i();Ys(n)}}function Zs(){return'<div class="week-page"><span class="week-selection" aria-hidden="true"></span>'+Array.from({
length:7},()=>'<button type="button" class="week-day" data-act="weekPick"><span class="week-wd"></span><b></b><i aria-hidden="true"></i></button>').join("")+"</div>"}
const Gs=()=>ke==="tl"&&Xf.flow.mode==="axis"?K(new Date):Y();const Xs=()=>$(Y(),Xf.flow.mode==="axis"?1:3650);function Qs(e,t,n=xe,a=Gs()){const s=Xs(),i=Math.round((V(n)-V(t))/864e5)
;const r=e.querySelector(".week-selection");r.hidden=i<0||i>6;r.style.setProperty("--i",i);e.querySelectorAll(".week-day").forEach((e,i)=>{
const r=$(t,i),o=["std","min","part"].includes(nn(r,a)),c=r===n;e.dataset.key=r;e.disabled=r>s;e.classList.toggle("selected",c);e.classList.toggle("today",r===a);e.classList.toggle("recorded",o)
;e.setAttribute("aria-pressed",String(c));if(r===a)e.setAttribute("aria-current","date");else e.removeAttribute("aria-current");e.setAttribute("aria-label",X(r)+" "+ee(r)+(c?"，已选中":"")+(o?"，有记录":""))
;e.querySelector(".week-wd").textContent="一二三四五六日"[i];e.querySelector("b").textContent=+r.slice(8)})}function ei(e){const t=B("#week-scroller");Hs=e;zs=null;Bs=true;[...t.children].forEach((t,n)=>{
Qs(t,$(e,(n-1)*7));t.inert=n!==1});t.scrollTo({left:t.clientWidth,behavior:"instant"});requestAnimationFrame(()=>{Bs=false})}function ti(){const e=B("#week-shell"),t=B("#week-scroller"),n=Z(xe)
;if(!t.children.length)t.innerHTML=Zs().repeat(3);if(e.hidden)return;if(zs){ei(zs.base)}if(!Hs||Ie.weekFromScroll||Us())ei(n);else if(n!==Hs){const e=n<Hs?0:2;Qs(t.children[e],n);zs={base:n}
;t.scrollTo({left:e*t.clientWidth,behavior:"smooth"})}else[...t.children].forEach((e,t)=>Qs(e,$(n,(t-1)*7)));ni(document,n)}function ni(e,t){
e.querySelector("#week-range").textContent=Q(t)+" – "+Q($(t,6));e.querySelector("#week-next").disabled=t>=Z(Xs())}function si(){const e=B("#week-scroller")
;if(Bs||Js||B("#week-shell").hidden||!e.clientWidth)return;if(zs){ei(zs.base);return}if(!Fs){if(Math.abs(e.scrollLeft-e.clientWidth)>1)ei(Z(xe));return}Fs=false
;const t=Math.round(e.scrollLeft/e.clientWidth);if(t!==1){const e=$(xe,(t-1)*7),n=Xs();$s(e>n?n:e,true);if(e===xe)ei(Z(xe))}}function ii(e){const t=B("#week-scroller");if(zs)ei(zs.base)
;const n=$(xe,e*7),a=Xs();if(e>0&&Z(xe)>=Z(a))return;if(Us())$s(n>a?a:n,true);else{Fs=true;t.scrollTo({left:(e<0?0:2)*t.clientWidth,behavior:"smooth"})}}function ri(e,t,n,a,s){
const i=t=>e.querySelector("#"+t);const r=t===n?"今天":t===$(n,-1)?"昨天":t===$(n,1)?"明天":"";i("day-number").textContent=X(t);i("day-weekday").textContent=ee(t);i("day-relative").textContent=r
;i("day-relative").hidden=!r;i("day-next").disabled=!a&&t>=$(n,1);i("day-today").hidden=t===n;i("day-label").setAttribute("aria-expanded",String(s))
;i("day-label").setAttribute("aria-label",X(t)+" "+ee(t)+"，选择日期")}function oi(){const e=Ks(),t=e&&ke!=="capture",n=B("#day-shell");const a=B("#week-shell").hidden;n.hidden=!e
;B("#week-shell").hidden=!t;if(t&&a)Hs=null;B("#workspace").classList.toggle("has-week",t);B("#app").dataset.route=ke;if(!e)return;ri(document,xe,Gs(),ke==="tl",!!Ie.cal);const s=B("#day-picker")
;s.hidden=!Ie.cal;if(Ie.cal){const e=wa(Ie.calMonth||xe.slice(0,7),"pick");if(s.innerHTML!==e)s.innerHTML=e}if(t){ti();const e=ke==="review"?ca(xe):""
;if(B("#week-notes").innerHTML!==e)B("#week-notes").innerHTML=e}}let ci={};try{ci=JSON.parse(k.getItem("stream20-ui")||"{}")||{}}catch(e){}if(typeof ci!=="object"||Array.isArray(ci))ci={}
;function li(){ci.captureUses=Math.min(3,(+ci.captureUses||0)+1);try{k.setItem("stream20-ui",JSON.stringify(ci))}catch(e){}}function di(e,t,n,a,s={},i=false){
if(!i&&!Ie.disclosureSeen.has(e))Ki(e,!!s.open);const r=Ie.disclosureSeen.has(e)?Ie.open.has(e):!!s.open,o=s.close||n
;return'<div class="ui-fold '+(s.className||"")+'"><button type="button" class="fold-toggle" data-act="fold" data-ui-open="'+F(e)+'" data-open-label="'+F(n)+'" data-close-label="'+F(o)+'" aria-expanded="'+r+'" aria-controls="'+t+'"><span class="fold-label">'+F(r?o:n)+'</span><span class="fold-chevron" aria-hidden="true">›</span></button><div class="fold-grid'+(r?" is-open":"")+'" id="'+t+'" aria-hidden="'+!r+'"><div class="fold-inner"'+(r?"":" inert")+">"+a+"</div></div></div>"
}function ui(e,t){const n=document.getElementById(e.getAttribute("aria-controls"));if(!n)return;if(t&&!n.firstElementChild.hasChildNodes())Ii(e,n);Ki(e.dataset.uiOpen,t)
;e.setAttribute("aria-expanded",String(t));n.classList.toggle("is-open",t);if(n.id==="capture-moods-more")n.parentElement.dataset.expanded=String(t);n.setAttribute("aria-hidden",String(!t))
;n.firstElementChild.inert=!t;const a=e.querySelector(".fold-label");if(a)a.textContent=t?e.dataset.closeLabel:e.dataset.openLabel;if(t)setTimeout(()=>{
if(n.isConnected&&n.classList.contains("is-open")&&n.getBoundingClientRect().top>window.innerHeight-100)e.scrollIntoView({block:"nearest",behavior:"auto"})},Us()?0:Ws("--t-base"))}function fi(e,t){
return e+"|"+t}const pi=new Map;function mi(e,t){return!pi.has(fi(e,t.id))}function hi(e,t){return ta(e,t,{actions:false
})+'<div class="cap-row-actions"><button type="button" class="linkbtn" data-act="editCap" data-key="'+t+'" data-id="'+F(e.id)+'">接着理清</button>'+Oa(t,e)+'<button type="button" class="linkbtn cap-delete" data-act="deleteCap" data-key="'+t+'" data-id="'+F(e.id)+'">删除</button></div>'
}function yi(e,t){if(!mi(t,e))return"";const n="cap:"+fi(t,e.id),a=Ie.open.has(n),s="cap-panel-"+encodeURIComponent(fi(t,e.id));const i=e.fact||e.quote||"留下了一点感受",r=(e.emos||[]).join(" · ")
;return'<div class="cap-row-shell" data-cap-ref="'+F(fi(t,e.id))+'"><div class="cap-row-clip"><article class="cap-row'+(Ie.fresh===e.id?" just-saved":"")+'"><button type="button" class="cap-compact" data-act="capExpand" data-ui-open="'+F(n)+'" data-key="'+t+'" data-id="'+F(e.id)+'" aria-expanded="'+a+'" aria-controls="'+s+'"><time class="cap-time">'+G(e.at)+'</time><span class="cap-excerpt"><span class="cap-feeling">'+F(r||"未标情绪")+Xn(e.inten||0)+'</span><span class="cap-first-line">'+F(i.split("\n")[0])+'</span></span><span class="cap-mark">'+(!e.done?'<i class="pending-dot" aria-label="还没理清"></i>':"")+'<span class="fold-chevron" aria-hidden="true">›</span></span></button><div class="fold-grid'+(a?" is-open":"")+'" id="'+s+'" aria-hidden="'+!a+'"><div class="fold-inner"'+(a?"":" inert")+">"+(a?hi(e,t):"")+"</div></div></article></div></div>"
}function gi(e){
return gs("quote","那一刻脑子里的原话，逐字","比如：反正也来不及了","",1,e)+'<div class="f"><div class="lab">身体的感觉</div>'+ws("body",C,true,"",e)+"</div>"+gs("did","我做了什么","","",1,e)+gs("wanted","想做但没做的","","",1,e)+gs("care","它碰到了我在乎的什么","被否定？被打断？被认可？失去掌控？","",1,e)+'<div class="f"><div class="lab">标记（方便晚上和周复盘找到它）</div>'+ws("tags",T,true,"",e)+"</div>"
}function vi(){return{type:"capture",key:"new",data:Ee["capture:new"]?ne(Ee["capture:new"]):{fact:"",emos:[],inten:0,quote:"",body:[],did:"",wanted:"",care:"",tags:[],more:false},dirty:false}}
function wi(e=Se,t=xe,n=false){const a=e.data,s=e.key!=="new",i=Y(),r=s?e.key.split("|")[0]:t>i?i:t,o=!s&&r!==i;const c="capture-form:"+e.key;let l=s?Ss("接着理清这一条","补上原话、身体感觉和它碰到了什么。",X(r)):""
;if(!s&&t>i)l+='<p class="capture-context">明天还没到，随手记会记在今天。</p>';if(o)l+='<p class="capture-context">补记 '+X(r)+" · 记不清的地方可以空着。</p>";l+='<section class="card capture-composer" aria-label="写一条随手记">'
;if(o)l+='<div class="f"><label for="f-time">大概几点</label><input type="time" id="f-time" data-f="time" value="'+F(a.time||"12:00")+'"></div>';l+=gs("fact",o?"那时发生了什么":"刚刚发生了什么","一句话，像摄像机拍到的那样","",2,a)
;const d=a.emos||[],u=j.slice(6),f=Ie.open.has(c+":moods");const p=ws("emos",u.filter(e=>d.includes(e)),true,"selected-extra",a).replace(/^<div class="chips">/,"").replace(/<\/div>$/,"")
;let m='<div class="capture-emotion" data-expanded="'+f+'" role="group" aria-label="情绪"><div class="capture-moods"><span class="lab">情绪</span>'+ws("emos",j.slice(0,6),true,"",a).replace(/^<div class="chips">/,"").replace(/<\/div>$/,"")+'<button type="button" class="chip mood-more" data-act="fold" data-ui-open="'+F(c+":moods")+'" aria-expanded="'+f+'" aria-controls="capture-moods-more">更多 <span class="fold-chevron" aria-hidden="true">›</span></button>'+p+'</div><div class="fold-grid'+(f?" is-open":"")+'" id="capture-moods-more" aria-hidden="'+!f+'"><div class="fold-inner"'+(f?"":" inert")+">"+ws("emos",u,true,"",a)+"</div></div></div>"
;m+='<div class="capture-intensity" role="group" aria-label="情绪强度"><span class="lab">强度</span>'+bs("inten",[[1,"1"],[2,"2"],[3,"3"],[4,"4"],[5,"5"]],a)+"</div>"
;const h=ln().slice().sort((e,t)=>(e.no||0)-(t.no||0));if(a.hyp&&!S.hyps[a.hyp])a.hyp=null;if(a.hyp&&!a.hypKind)a.hypKind="sup"
;let y=h.length?'<div class="chips">'+h.map(e=>'<button type="button" class="chip'+(a.hyp===e.id?" on":"")+'" data-act="pick" data-f="hyp" data-v="'+e.id+'">'+yn(e)+" · "+F(de(ce(e),16))+"</button>").join("")+"</div>":'<p class="fine">清单里还没有假设，这一项可以空着。</p>'
;if(a.hyp)y+='<div class="lab">这件事对它来说是</div>'+bs("hypKind",[["sup","支持"],["con","反例"]],a)+'<p class="fine">存下时会给它记一条强证据。</p>'
;l+='<div class="capture-optionals">'+di(c+":feeling","capture-feeling","当时的感受（可选）",m,{open:!!(d.length||a.inten)},n)+di(c+":hyp","capture-hyp","关联一条假设（可选）",y,{open:!!a.hyp
},n)+di(c+":extra","capture-extra","补充原话、身体、在乎的（可选）",gi(a),{open:s||!!a.more},n)+"</div>"
;l+='<div class="capture-save"><button type="button" class="btn" data-act="saveCap"'+(Ie.capSaving?" disabled":"")+">"+(Ie.capSaving?"正在保存…":Ie.capSaved?"已存下 ✓":s?"存好":"先存下")+"</button>"+(s?'<button type="button" class="linkbtn cap-delete" data-act="delCap">删掉这条</button>':"")+"</div></section>"
;if(!s&&(+ci.captureUses||0)<3)l+='<p class="capture-tip">先记事实，理清可以晚点。</p>';if(s)return l;const g=bi(r),v="capture:"+r+":older"
;l+='<h2 class="h2 capture-list-title">'+(r===i?"今天":X(r))+" · "+g.length+" 条</h2>"
;l+=g.length?'<div class="capture-list">'+g.slice(0,3).map(e=>yi(e,r)).join("")+(g.length>3?di(v,"capture-older","展开全部（共 "+g.length+" 条）",Ie.open.has(v)?ki(g,r):"",{close:"收起（仅显示最近 3 条）",
className:"capture-rest"},n):"")+"</div>":'<p class="fine">'+(r===i?"今天还没有记。":"这一天没有随手记。")+"</p>";const w=r===i?xi(i):[];if(w.length){
l+=di("capture:pending","capture-pending","过去 14 天还有 "+w.length+" 条没理清",Ie.open.has("capture:pending")?Si(w):"",{className:"capture-pending",close:"收起往日未完成（共 "+w.length+" 条）"},n)}return l}
function bi(e){return(S.days[e]?.caps||[]).filter(t=>mi(e,t)).sort((e,t)=>(Date.parse(t.at)||0)-(Date.parse(e.at)||0))}function ki(e,t){return e.slice(3).map(e=>yi(e,t)).join("")}function xi(e){
const t=[];for(let n=1;n<=14;n++){const a=$(e,-n),s=S.days[a];if(s)(s.caps||[]).filter(e=>!e.done&&mi(a,e)).forEach(e=>t.push([a,e]))}return t}function Si(e){let t="",n=null
;e.sort((e,t)=>t[0].localeCompare(e[0])||(Date.parse(t[1].at)||0)-(Date.parse(e[1].at)||0)).forEach(([e,a])=>{if(e!==n){if(n)t+="</div>"
;t+='<h3 class="pending-date">'+X(e)+" "+ee(e)+'</h3><div class="capture-list">';n=e}t+=yi(a,e)});t+="</div>";return t}function Ii(e,t){const n=t.firstElementChild;if(t.id==="capture-older"){
const t=e.dataset.uiOpen.split(":")[1];n.innerHTML=ki(bi(t),t)}else if(t.id==="capture-pending")n.innerHTML=Si(xi(Y()));else if(e.dataset.act==="capExpand"){
const{key:t,id:a}=e.dataset,s=(S.days[t]?.caps||[]).find(e=>e.id===a);if(s&&mi(t,s))n.innerHTML=hi(s,t)}}function Ei(e=document){if(e===document&&Se?.type!=="capture")return
;const t=e.querySelector("#f-fact");if(!t)return;const n=getComputedStyle(t),a=parseFloat(n.lineHeight),s=parseFloat(n.paddingTop)+parseFloat(n.paddingBottom)+2;t.style.height="0px"
;t.style.height=Math.min(a*6+s,Math.max(a*2+s,t.scrollHeight+2))+"px";t.style.overflowY=t.scrollHeight>a*6+s?"auto":"hidden"}function Di(){if(Ds()){As();return}const e=B(".capture-save");if(!e)return
;const t=window.visualViewport,n=t?t.height+t.offsetTop:window.innerHeight;if(e.getBoundingClientRect().bottom>n-8)e.scrollIntoView({block:"nearest",behavior:"auto"})}let Oi=null,Mi=null
;function Ai(){Ie.capSaved=true;clearTimeout(Oi);clearTimeout(Mi);Oi=setTimeout(()=>{Ie.capSaved=false;const e=B('[data-act="saveCap"]');if(e&&!Ie.capSaving)e.textContent=Se&&Se.key==="new"?"先存下":"存好"
},1200);Mi=setTimeout(()=>{Ie.fresh=null;document.querySelectorAll(".just-saved").forEach(e=>e.classList.remove("just-saved"))},1500)}function ji(){const e=B("#undo-toast");e.hidden=!pi.size&&!mo.undo
;if(mo.undo){B("#undo-text").textContent=mo.undo.label;return}B("#undo-text").textContent=pi.size>1?"待删除 "+pi.size+" 条":"等待删除"}function Ci(e,t){if(!ip()||pi.has(fi(e,t)))return
;const n=fi(e,t),a=S.days[e];if(!a||!(a.caps||[]).some(e=>e.id===t))return;const s={k:e,id:t,timer:setTimeout(()=>Ti(n),5e3)};pi.set(n,s);Ve();document.querySelectorAll("[data-cap-ref]").forEach(e=>{
if(e.dataset.capRef===n){e.classList.add("is-removing");e.inert=true}});if(Se&&Se.type==="capture"&&Se.key===n){Se=null;render()}else setTimeout(()=>{if(pi.has(n))render()},Us()?0:Ws("--t-base"));ji()
;B("#undo-cap").focus({preventScroll:true})}async function Ti(e){const t=pi.get(e);if(!t)return;pi.delete(e);Ve();ji();const n=se(t.k),a=(n.caps||[]).find(e=>e.id===t.id);try{if(a){const s=Mn(t.k,{
id:t.id,hyp:null},a);n.caps=n.caps.filter(e=>e.id!==t.id);await yo([["days",t.k,n],...s]);delete Ee["capture:"+e];zt()}}catch(e){me("这次没删成功，请稍后重试。")}render()}function qi(){
pi.forEach(e=>clearTimeout(e.timer));pi.clear();Ve();ji();render();me("已撤销删除。");const e=B(".cap-compact");if(e)e.focus({preventScroll:true})}function Li(){
const e=Se.key,t=$(e,6),n=rn(e),a=Se.data,s=Y();const i=Object.keys(S.days).filter(e=>{const t=nn(e,s);return t==="std"||t==="min"}).length
;const r=Object.values(S.hyps).some(e=>(e.history||[]).length)
;let o='<div class="row" style="justify-content:space-between;margin-bottom:6px"><button type="button" class="linkbtn" data-act="weekNav" data-v="-7">‹ 上一周</button><span class="sub mono">'+Q(e)+" – "+Q(t)+"</span>"+(e<Z(s)?'<button type="button" class="linkbtn" data-act="weekNav" data-v="7">下一周 ›</button>':"<span></span>")+"</div>"
;o+='<h1 class="h">周复盘</h1><p class="lede">把几天的记录放在一起，看看哪些事值得再想一想。</p>'+ya(e);o+='<div class="card"><div class="stage">这周的材料<span class="right">自动汇总</span></div>'
;o+='<div class="grid5">'+"一二三四五六日".split("").map(e=>'<div class="wd">'+e+"</div>").join("")+n.days.map(e=>'<div class="cell '+e.st+(e.k===s?" today":"")+'" title="'+X(e.k)+'"></div>').join("")+"</div>"
;o+='<div class="figs"><span>收尾<b>'+n.rec+"</b>天</span><span>预测<b>"+n.preds+'</b>条</span><span class="redb">落空<b>'+n.misses.length+"</b>条</span><span>随手记<b>"+n.capN+"</b>条</span></div>"
;const c=Object.entries(n.skips);if(c.length)o+='<p class="note">放过的原因：'+c.map(e=>F(e[0])+" ×"+e[1]).join("，")+"</p>";o+="</div>";o+='<h2 class="h2">落空的预测，排在一起看</h2>'
;if(n.misses.length||n.surprises.length){
o+='<ul class="preds">'+n.misses.map(e=>'<li class="pred r-'+e.result+'"><div class="pk"><span class="mono">'+Q(e.k)+"</span><span>"+D[e.kind]+(e.src==="late"?" · "+O[e.src]:"")+'</span></div><div class="pt">'+F(e.text)+"</div>"+(e.actual?'<div class="pa">实际：'+F(e.actual)+"</div>":"")+'<span class="pen">'+M[e.result]+"</span></li>").join("")+n.surprises.map(e=>'<li class="pred r-half"><div class="pk"><span class="mono">'+Q(e.k)+"</span><span>"+F(e.label||"意外回看 · 弱证据")+'</span></div><div class="pt">'+F(e.text)+"</div></li>").join("")+"</ul>"
}else o+='<p class="fine">这周还没有记下落空的预测。</p>';const l=Object.entries(n.emos).sort((e,t)=>t[1]-e[1])
;if(l.length)o+='<h2 class="h2">随手记里的情绪</h2><div class="chips">'+l.map(e=>'<span class="chip">'+F(e[0])+" ×"+e[1]+"</span>").join("")+"</div>"+(n.intN?'<p class="fine" style="margin-top:6px">平均强度 '+(n.intSum/n.intN).toFixed(1)+" / 5</p>":"")
;if(n.evs.length)o+='<h2 class="h2">这周单独复盘的事 · '+n.evs.length+'</h2><div class="stack">'+n.evs.map(Ma).join("")+"</div>";if(n.arcs.length){const e=[],t=[],a=[];n.arcs.forEach(n=>{
(n.applied||[]).forEach(a=>{if(a.kind==="new")e.push([n,a]);else if(a.kind==="update")t.push([n,a])});(n.data&&n.data.open_questions||[]).forEach((e,t)=>{
if(!(n.resolvedQ||[]).includes(t))a.push([n,e,t])})});o+='<h2 class="h2">这周的对话存档 · '+n.arcs.length+' 份</h2><div class="card">'
;o+='<div class="lab">新增的假设</div>'+(e.length?'<ul class="qs">'+e.map(([e,t])=>'<li><span class="hno">H'+t.no+"</span><span>"+F(t.text)+' <span class="fine">'+Q(e.date)+"</span></span></li>").join("")+"</ul>":'<p class="fine">没有</p>')
;o+='<div class="lab">改写的假设</div>'+(t.length?'<ul class="qs">'+t.map(([e,t])=>'<li><span class="hno">H'+t.no+'</span><span><span class="old">'+F(t.oldText)+"</span><br>"+F(t.text)+' <span class="fine">'+Q(e.date)+"</span></span></li>").join("")+"</ul>":'<p class="fine">没有</p>')
;o+='<div class="lab">还没解决的问题</div>'+(a.length?'<ul class="qs">'+a.map(([e,t,n])=>'<li><button type="button" class="qbtn" data-act="qToggle" data-id="'+e.id+'" data-v="'+n+'" aria-pressed="false" aria-label="标为已解决">✓</button><span>'+F(t)+' <span class="fine">'+Q(e.date)+"</span></span></li>").join("")+"</ul>":'<p class="fine">这周的存档里没有待解的问题，或者都已经标为解决。</p>')
;o+="</div>"}o+='<h2 class="h2">这周的假设</h2><p class="muted">新增 '+n.newHyps.length+" 条 · 支持 +"+n.sup+' · <span style="color:var(--red)">反例 +'+n.con+"</span> · 改写 "+n.revised.length+" 条</p>"
;if(i>=14&&!r)o+='<p class="warn" style="margin-top:6px">最近两周没有改写过假设。有想法的话，可以再读读原来的记录。</p>';if(n.heavy>=3)o+='<p class="warn" style="margin-top:6px">这周有 '+n.heavy+" 次写完觉得更沉了。累了可以先收起这一页。</p>"
;o+='<h2 class="h2">写下来</h2><div class="card">';o+=gs("dir","同一方向的预测错误","比如：总是高估自己早上的执行力","把上面的落空排在一起：是不是总在高估或低估自己的某一方面？")
;o+='<div class="f"><div class="lab">我说我最在乎的三件事</div>'+vs("said.0","1")+vs("said.1","2")+vs("said.2","3")+"</div>"
;o+='<div class="f"><div class="lab">这周时间实际去的三件事</div>'+vs("did.0","1")+vs("did.1","2")+vs("did.2","3")+'<div class="hint">两边不一致不一定是坏事，也可能说明「说的」那份该改了。</div></div>'
;o+='<div class="f"><div class="lab">被动摇的旧印象</div><div class="pair"><span>以前我以为自己</span>'+vs("was","")+"<span>这周看到</span>"+vs("saw","")+"</div></div>";o+='<p class="fine">有新发现的话，也可以到「假设」里补充证据。</p>'
;o+='<div class="row"><button type="button" class="btn" data-act="saveWeek">存下周复盘</button>'+(S.weeks[e]?'<span class="fine">已存过，可以改了再存</span>':"")+"</div></div>";return o}function Ni(e,t){
if(t&&t.op!=="none"&&t.line)return'<div class="hyp">'+F(t.text||"已保存假设")+'</div><p class="fine">这里保留当时写下的假设。可在「假设」里查看最新内容。</p>';const n=ln()
;let a=bs("D.op",[["new","新假设"],["old","给已有的一条记证据"],["none","没看出新东西"]]);if(e.D.op==="new"){
a+='<div class="pair"><span>在</span>'+vs("D.sit","什么情况下","hyp")+"<span>我可能会</span>"+vs("D.rea","怎样","hyp")+'</div><div class="warn" id="w-hyp">'+xs((e.D.sit||"")+(e.D.rea||""))+"</div>"
;a+=gs("D.ev","证据","当时看到或听到的事","",1)+En()}else if(e.D.op==="old"){
if(!n.length)a+='<p class="fine">清单还是空的，先写一条新假设。</p>';else a+='<div class="chips">'+n.map(t=>'<button type="button" class="chip'+(e.D.hid===t.id?" on":"")+'" data-act="pick" data-f="D.hid" data-v="'+t.id+'">'+yn(t)+" · "+F(ce(t))+"</button>").join("")+'</div><div class="lab">这件事对它来说是</div>'+bs("D.kind",[["sup","支持"],["con","反例"]])+gs("D.ev","证据","一句话","",1)+En()
}return a}function _i(){
return'<section class="review-next" aria-labelledby="next-time"><h2 id="next-time">下一次 <small>可选</small></h2>'+gs("nextIf","如果","再遇到什么情况？","",1)+gs("nextThen","我就","想试着做的一件小事","",2)+'<button class="review-remind" type="button" data-act="remind"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="M6 4q0-1 1-1h10q1 0 1 1v17l-6-4-6 4Z"/></svg>下次提醒我<span aria-hidden="true">›</span></button>'+'<p class="fine">先保存复盘，再预览出行清单。确认加入后才会提醒。</p></section>'
}function Ri(){return'<details class="review-fold"'+Vi("after:"+Se.type+":"+Se.key,!!Se.data.after)+"><summary>写完的感受</summary>"+Ls()+"</details>"}function Pi(e){if(!e?.evening)return""
;return Ie.deleteReview===Se.key?'<section class="review-delete"><p>确定删除当天复盘？原文无法恢复。随手记、预测结果、已存假设及检查动作会保留，设计中将无法查看原文。</p><button class="btn red sm" type="button" data-act="deleteDayReview">确认删除</button> <button class="linkbtn" type="button" data-act="cancelDeleteDay">取消</button></section>':'<button class="linkbtn" type="button" data-act="askDeleteDay">删除当天复盘</button>'
}function Hi(){const e=Se.data,t=Y(),n=S.events[Se.key],a=!!n;const s=e.capRef&&mn(e.capRef)
;let i='<header class="review-title"><p>'+F(X(e.date||t))+" · "+ee(e.date||t)+(s?"　来自 "+F(G(s.c.at))+" 的随手记":"")+"</p><h1>回到那一刻</h1><p>想起多少就写多少，也可以只记一件事。</p></header>"
;i+='<div class="card"><div class="sec">';if(!a&&!e.capRef){const e=[];for(let n=0;n<=2;n++){const a=$(t,-n),s=S.days[a];if(s)(s.caps||[]).forEach(t=>{if(!un(a,t.id))e.push([a,t])})}
e.sort((e,t)=>t[1].at.localeCompare(e[1].at))
;if(e.length)i+='<div class="f"><div class="lab">从随手记里挑一件（可选）</div><div class="chips">'+e.slice(0,6).map(e=>'<button type="button" class="chip" data-act="evCap" data-v="'+e[0]+"|"+e[1].id+'">'+F((e[0]===t?"":Q(e[0])+" ")+G(e[1].at)+" "+(e[1].fact||e[1].quote||"").slice(0,16))+"</button>").join("")+"</div></div>"
}const r=(e,t,n,a=false)=>'<details class="review-fold"'+Vi("event:"+Se.key+":"+e,a)+"><summary"+(e==="hyp"?' id="review-hypothesis"':"")+">"+t+"</summary>"+n+"</details>"
;i+=gs("facts","发生了什么？","写下眼前发生的事。","",3);i+=gs("quote","当时我在想什么？","还记得那句话吗？","",2);i+=gs("fork","我做了什么选择？","也可以写下没有做的事。","",2)
;i+=r("meta","标题和日期",'<div class="f"><label for="f-title">标题</label>'+vs("title","留空时取经过的第一句")+'</div><div class="f"><label for="f-date">发生在哪天</label><input type="date" id="f-date" data-f="date" value="'+F(e.date)+'" max="'+t+'"></div>')
;i+=r("feel","当时的感受与在意的事",'<div class="f"><div class="lab">当时的情绪</div>'+ws("emos",j,true)+'<div class="lab">强度（可选）</div>'+bs("inten",[[1,"1"],[2,"2"],[3,"3"],[4,"4"],[5,"5"]])+"</div>"+'<div class="f"><div class="lab">身体的感觉</div>'+ws("body",C,true)+"</div>"+gs("care","有什么是我在乎的？")+gs("friend","如果朋友也遇到这件事，我会怎样看待他？"))
;i+=r("expect","当初的预期与其他选择",gs("expect","事前我以为会怎样？")+gs("gap","实际和预期有何不同？")+gs("alt","当时还有什么别的做法？")+gs("why","没选它的原因是什么？"))
;i+=r("hyp","我可能有怎样的行为规律？",Ni(e,n?.Dres),!!(e.D.sit||e.D.rea||e.D.hid||n?.Dres?.hid));i+=_i()+Ri()
;i+='<div class="row"><button type="button" class="btn" data-act="saveEvent">存下</button>'+(a?e._del?'<span class="warn">删掉后无法恢复。设计将不再显示原文，已存假设和检查动作会保留。</span><button type="button" class="btn sm red" data-act="delEvent">确定删除</button><button type="button" class="btn ghost sm" data-act="delEventNo">算了</button>':'<button type="button" class="btn ghost" data-act="delEventAsk">删掉这次复盘</button>':"")+"</div></div></div>"
;return i}function zi(e){const t=xn(e.ev),n={new:"新增",update:"改写",evidence:"加证据"}[e.kind]
;return'<div class="pv-row"><span class="hno">H'+e.no+'</span><div class="pv-b"><div><b>'+n+"</b>"+(e.note?' <span class="fine">'+F(e.note)+"</span>":"")+"</div>"+(e.kind==="update"?'<div class="old">'+F(e.oldText)+"</div>":"")+"<div>"+F(e.text)+"</div>"+'<div class="fine">支持 +'+t.sup+(t.sup?"（强 "+(t.sup-t.supW)+" · 弱 "+t.supW+"）":"")+" · 反例 +"+t.con+(t.con?"（强 "+(t.con-t.conW)+" · 弱 "+t.conW+"）":"")+"</div></div></div>"
}function Bi(){const e=Se.data;let t=Ss("导入对话复盘","把 Claude 在对话最后给的那段存档整段粘贴进来。前后带着别的文字、或者包在 ``` 里都没关系。写入之前会先给你看预览。","");if(!e.a){
t+='<div class="card"><div class="f"><label for="f-text">粘贴存档</label><textarea id="f-text" data-f="text" rows="9" class="mono-in" placeholder="{ &quot;format&quot;: &quot;review-archive/v1&quot;, … }">'+F(e.text||"")+"</textarea></div>"
;if(e.err&&e.err.length)t+='<div class="errbox"><b>没法导入，什么都没写入。</b>'+e.err.slice(0,8).map(e=>"<p>"+F(e)+"</p>").join("")+(e.err.length>8?"<p>还有 "+(e.err.length-8)+" 处类似问题。</p>":"")+"</div>"
;t+='<div class="row"><button type="button" class="btn" data-act="impParse">检查并预览</button></div></div>'
;t+='<p class="fine" style="margin-top:12px">还没有存档？在「今天」或「记录」页点「复制给 Claude」，复盘结束时 Claude 会按格式给出这段 JSON。</p>';return t}const n=e.a,a=Y(),s=fn(n.date),i=e.mode&&e.mode!=="add"?S.archives[e.mode]:null
;const r=$n(n,i),o=n.summary||{},c=n.deep_dive||{};const l=n.date===a?"（今天）":n.date===$(a,-1)?"（昨天）":"";t+='<div class="card pv">'
;t+='<div class="stage">归到哪一天</div><p style="margin:0"><b>'+n.date.slice(0,4)+"年"+X(n.date)+" "+ee(n.date)+"</b>"+l+(n.time?' · <span class="mono">'+F(n.time)+"</span>":"")+"</p>";if(s.length){
t+='<div class="lab">这一天已经有 '+s.length+' 份对话存档，这份怎么放？</div><div class="chips">'+s.map(t=>'<button type="button" class="chip'+(e.mode===t.id?" on":"")+'" data-act="impMode" data-v="'+t.id+'">覆盖「'+F(de(t.data&&t.data.summary&&t.data.summary.headline||"",14))+"」</button>").join("")+'<button type="button" class="chip'+(e.mode==="add"?" on":"")+'" data-act="impMode" data-v="add">另存一条</button></div>'
;t+=e.mode?i?'<p class="fine">覆盖：删掉旧存档，撤回它加的证据、新建的假设和改写，再写入这份。</p>':'<p class="fine">另存一条：两份都保留。同样的证据存两次，也会算两次。</p>':'<p class="warn" style="margin:0">先选「覆盖」还是「另存一条」。</p>'}
t+='<div class="stage">一句话总结</div><p style="margin:0">'+F(o.headline)+"</p>";t+='<div class="stage">假设清单会怎么变</div>';if(!r.items.length&&!r.errors.length)t+='<p class="fine">这份存档没有动假设清单。</p>'
;t+=r.items.map(zi).join("");if(r.notes.length)t+='<ul class="arc-pts">'+r.notes.map(e=>"<li>"+F(e)+"</li>").join("")+"</ul>"
;if(r.errors.length)t+='<div class="errbox"><b>没法导入，什么都没写入。</b>'+r.errors.map(e=>"<p>"+F(e)+"</p>").join("")+"</div>"
;const d=["预测对照 "+(n.predictions||[]).length+" 条","深挖经过 "+(c.timeline||[]).length+" 步"+((c.gaps||[]).length?"，记不清 "+c.gaps.length+" 处":"")];if(n.if_then)d.push("一条「如果……我就……」")
;d.push("待解问题 "+(n.open_questions||[]).length+" 个");d.push("Claude 的看法 "+(n.claude_view||[]).length+" 条，不计入证据");d.push(/^https?:\/\//i.test(n.chat_link||"")?"有原对话链接":"没有原对话链接")
;t+='<div class="stage">其他内容</div><ul class="arc-pts">'+d.map(e=>"<li>"+F(e)+"</li>").join("")+"</ul>";const u=String(n.tomorrow_prediction||"").trim()
;if(u)t+='<div class="f"><div class="lab">明天的预测：'+F(u)+'</div><div class="chips"><button type="button" class="chip'+(e.tmr?" on":"")+'" data-act="impTmr" aria-pressed="'+!!e.tmr+'">'+(e.tmr?"✓ ":"")+"同时加到 "+X($(n.date,1))+" 的预测里</button></div></div>"
;const f=r.errors.length||s.length&&!e.mode
;t+='<div class="row"><button type="button" class="btn" data-act="impCommit"'+(f?" disabled":"")+'>确认写入</button><button type="button" class="btn ghost" data-act="impBack">重新粘贴</button></div></div>'
;return t}function Fi(){const e=Object.values(S.hyps),t=Ie.hypFilter||"test",n=e=>e.status==="solid"?"solid":"test"
;let a='<div class="hyp-heading"><h1 class="h">自我假设清单</h1><button type="button" class="btn ghost sm" data-act="hypNew">＋ 手动加一条</button></div><p class="hyp-intro">每条都带着证据，是你对自己的当前理解。</p><div class="seg hyp-filter" role="group" aria-label="筛选假设">'+[["test","待验证 "+e.filter(e=>n(e)==="test").length],["solid","较可信 "+e.filter(e=>n(e)==="solid").length],["all","全部"]].map(([e,n])=>'<button type="button" class="'+(t===e?"on":"")+'" data-act="hypFilter" data-v="'+e+'" aria-pressed="'+(t===e)+'">'+n+"</button>").join("")+"</div>"
;if(Ie.hypNew)a+='<div class="card hyp-new"><div class="pair"><span>在</span><input type="text" id="hn-sit" value="'+F(Ie.hypNew.sit)+'" placeholder="什么情况下"><span>我可能会</span><input type="text" id="hn-rea" value="'+F(Ie.hypNew.rea)+'" placeholder="怎样"></div><input type="text" id="hn-ev" value="'+F(Ie.hypNew.ev)+'" placeholder="证据（一句话，可选）"><div class="row"><button type="button" class="btn sm" data-act="hypNewSave">加进清单</button><button type="button" class="btn ghost sm" data-act="hypNewCancel">算了</button></div></div>'
;const s=e.filter(e=>t==="all"||n(e)===t).sort((e,t)=>(e.no||0)-(t.no||0))
;if(s.length)a+='<div class="stack hyp-list">'+s.map(Ji).join("")+"</div>";else a+='<p class="fine">'+(e.length?"这里还没有"+(t==="solid"?"较可信":"待验证")+"的假设。":"还没有假设。从一件具体的事开始，慢慢积累证据。")+"</p>"
;if(Ie.designBack)a='<a class="linkbtn" href="'+F(Ie.designBack)+'">‹ 返回设计</a>'+a
;if(!e.length)a+='<div class="hyp example"><div class="hmeta"><span class="st test">示例</span></div><div class="hs"><span class="pre">在</span>计划被临时打乱后<span class="pre">时，</span><br><span class="pre">我可能会</span>放弃当天剩下的全部计划</div><p class="fine">复盘里留下的假设，也会出现在这里。</p></div>'
;return a}function Ji(e){
const t=sn(e,"sup"),n=sn(e,"con"),a=xn(e.ev),s=Ie.hypOpen&&Ie.hypOpen.id===e.id?Ie.hypOpen.act:null,i=e.status==="solid"?"solid":"test",r=e.history||[],o=(e.ev||[]).slice().sort((e,t)=>String(e.date||"").localeCompare(String(t.date||""))),c=o.slice(-2).reverse()
;let l='<article class="hyp '+i+'" data-hyp-id="'+F(e.id)+'"><div class="hmeta"><span class="hno">'+yn(e)+'</span><span class="st '+i+'">'+(i==="solid"?"较可信":"待验证")+"</span><span>首次 "+X(e.created)+"</span></div>"+na(e)+Au(e)+kf("hyp",e)
;l+='<div class="hmeta evidence-counts"><span class="tally">支持 '+Gn(t)+'</span><span aria-hidden="true">｜</span><span class="tally con">反例 '+Gn(n)+"</span>"+(a.supW+a.conW?"<span>其中弱证据 "+(a.supW+a.conW)+"</span>":"")+"</div>"
;if(s&&Ie.hypOpen.editVersion&&Ie.hypOpen.editVersion!==Ln(e))l+='<p class="warn">这份草稿来自更早的版本，请先复制输入，取消草稿后重新核对。</p>';if(s==="evs")l+=Cn(e);else if(c.length){
l+='<ul class="evs recent-evidence">'+c.map(In).join("")+"</ul>"
;if(o.length>2)l+='<details class="all-evidence"'+Vi("hyp:"+e.id+":evidence")+"><summary>全部 "+o.length+' 条证据 ›</summary><ul class="evs">'+o.slice().reverse().map(In).join("")+"</ul></details>"}
if(n>0)l+='<p class="suggest r">有反例了，先缩小条件</p>';else if(i==="test"&&t>=3)l+='<p class="suggest">可以升为较可信</p>'
;l+='<div class="row hyp-primary"><button type="button" class="btn ghost sm" data-act="hypAct" data-id="'+F(e.id)+'" data-v="sup">＋ 支持</button><button type="button" class="btn ghost sm" data-act="hypAct" data-id="'+F(e.id)+'" data-v="con">＋ 反例</button><button type="button" class="icon-button" data-act="hypMenu" data-id="'+F(e.id)+'" aria-label="'+yn(e)+' 更多操作">⋯</button></div>'
;l+=ms("hyp",e.id);if(r.length)l+='<details class="hist"'+Vi("hyp:"+e.id+":history")+"><summary>改写过 "+r.length+" 次，看旧版本</summary><ol>"+r.slice().reverse().map(e=>{const t=xn(e.ev)
;return'<li><span class="old">'+F(e.text)+'</span><br><span class="fine">'+(e.from?X(e.from):"")+" – "+X(e.to)+" · 支持 "+t.sup+" · 反例 "+t.con+"</span>"+(e.ev||[]).filter(e=>typeof e.src==="string"&&e.src.startsWith("chat:")).map(e=>"<div>"+F(Sn(e))+kf("ev",e)+"</div>").join("")+"</li>"
}).join("")+"</ol></details>";if(s==="sup"||s==="con"){const t=Ie.hypOpen&&Ie.hypOpen.str||"strong"
;l+='<div class="inline"><input type="text" id="hx-note" value="'+F(Ie.hypOpen.note)+'" placeholder="'+(s==="sup"?"支持它的事实":"和它对不上的事实")+'（一句话）"><div class="seg">'+[["strong","强 · 当时记下或预测过"],["weak","弱 · 事后回想"]].map(e=>'<button type="button" class="'+(t===e[0]?"on":"")+'" data-act="hypStr" data-v="'+e[0]+'" aria-pressed="'+(t===e[0])+'">'+e[1]+"</button>").join("")+'</div><div class="row"><button type="button" class="btn sm'+(s==="con"?" red":"")+'" data-act="hypEv" data-id="'+e.id+'" data-v="'+s+'">记下'+(s==="con"?"反例":"支持")+'</button><button type="button" class="btn ghost sm" data-act="hypClose">算了</button></div></div>'
}
if(s==="rev")l+='<div class="inline"><div class="lab">改写后的版本（编号不变，旧版存进历史）</div><textarea id="hx-text" rows="3">'+F(Ie.hypOpen.text??ce(e))+'</textarea><p class="fine">比如「计划被打乱后会放弃」遇到反例，可能改成「计划被打乱、而且当时已经很累时，会放弃」。条件越精确，你就越了解自己。改写后支持数和反例数从零算起。</p><div class="row"><button type="button" class="btn sm" data-act="hypRevise" data-id="'+e.id+'">改写</button><button type="button" class="btn ghost sm" data-act="hypClose">算了</button></div></div>'
;if(s==="del")l+='<div class="inline"><p class="muted">删掉后找不回来。确定删除这条？</p><div class="row"><button type="button" class="btn sm red" data-act="hypDel" data-id="'+e.id+'">删除</button><button type="button" class="btn ghost sm" data-act="hypClose">算了</button></div></div>'
;return l+"</article>"}function Ui(){
return'<section class="card" id="settings-data"><h2 class="stage">我的记录</h2>'+It()+'<p class="fine">新旧文件都可以在「我的记录」检查并另存恢复。保存某一天的 Word，可到「回顾」点选日期后打开「⋯」。</p>'+'<details><summary>旧版数据交换与文字复制</summary><p class="fine">旧版 JSON 含未加密的私人内容，不含草稿和删除状态。完整恢复请使用加密备份。</p>'+'<div class="row"><button type="button" class="btn ghost" data-act="export">导出明文 JSON</button><a class="btn ghost" href="#records">导入文件</a>'+'<button type="button" class="btn ghost" data-act="copyAll">复制全部为文字</button></div></details></section>'
}function Wi(e,t){const n=S.days[e]||ae(e),a=n.evening;let s="";if(t==="archives")s=fn(e).map(ia).join("")
;if(t==="pred"&&(n.preds||[]).length)s=ka(n.preds)+'<ul class="preds">'+n.preds.map(t=>ea(t,e,false)).join("")+"</ul>";if(t==="capture"){
const t=(n.caps||[]).slice().sort((e,t)=>t.at.localeCompare(e.at));s=t.slice(0,3).map(t=>ta(t,e)).join("")
;if(t.length>3)s+=_s("more-capture-older","展开全部（共 "+t.length+" 条）","收起（仅显示最近 3 条）",t.slice(3).map(t=>ta(t,e)).join(""))}if(t==="review"&&a){const t=a.raw||{};const n=[];if(a.mode==="std"){
const A=t.A||{};const e=[A.b0,A.b1,A.b2].filter(Boolean).join(" / ");if(e)n.push(["三块时间",e]);if(A.self)n.push(["主动做的",A.self]);if(t.surprise)n.push(["意外",t.surprise]);const a=t.C||{}
;if(a.fact)n.push(["那一刻",a.fact]);if(a.quote)n.push(["原话",a.quote]);if(a.care)n.push(["在乎的",a.care]);if(a.third)n.push(["第三人称",a.third]);const s=t.E||{};if(s.watch)n.push(["明天留意",s.watch])}else{
if(t.q1)n.push(["不一样的",t.q1]);if(t.q2)n.push(["在乎的",t.q2])}if(t.nextIf||t.nextThen)n.push(["下次","如果"+(t.nextIf||"…")+"，我就"+(t.nextThen||"…")])
;s='<section class="card">'+(n.length?'<dl class="kv">'+n.map(e=>"<dt>"+e[0]+"</dt><dd>"+F(e[1])+"</dd>").join("")+"</dl>":'<p class="muted">这一天的复盘已经收好。</p>')
;if(a.D&&a.D.line)s+='<div class="hyp">'+F(a.D.text||"已保存假设")+"</div>";s+=ms("day",a.sourceId||e)+"</section>"}if(t==="events")s=dn(e).map(Ma).join("")
;if(!s)s='<section class="card"><p class="muted">'+(t==="review"&&n.skip?"这一天，你选择了放过自己。":"这一天还没有"+fa[t]+"记录。")+"</p></section>";return'<div class="more-content">'+s+"</div>"}function Ki(e,t){
Ie.disclosureSeen.add(e);if(t)Ie.open.add(e);else Ie.open.delete(e)}function Vi(e,t=false){if(!Ie.disclosureSeen.has(e))Ki(e,t);return' data-ui-open="'+F(e)+'"'+(Ie.open.has(e)?" open":"")}
const Yi=["id","data-act","data-key","data-id","data-f","data-v","data-mode","data-type","aria-controls","href"];function $i(e){if(!e||!e.getAttribute)return null
;if(e.tagName==="SUMMARY"&&e.parentElement.dataset.uiOpen)return{tag:"SUMMARY",disclosure:e.parentElement.dataset.uiOpen};const t=Yi.filter(t=>e.hasAttribute(t)).map(t=>[t,e.getAttribute(t)])
;return t.length?{tag:e.tagName,attrs:t}:null}function Zi(e,t){if(!t)return null
;const n=Array.from(e.querySelectorAll(t.tag)).filter(e=>t.disclosure?e.parentElement.dataset.uiOpen===t.disclosure:t.attrs.every(([t,n])=>e.getAttribute(t)===n))
;const a=n.filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility!=="hidden");return n.length===1?n[0]:a.length===1?a[0]:null}let Gi=null;function Xi(e){
e.querySelectorAll("details[data-ui-open]").forEach(e=>Ki(e.dataset.uiOpen,e.open));const t=e.contains(document.activeElement)?document.activeElement:null;return{focus:$i(t),start:t&&t.selectionStart,
end:t&&t.selectionEnd,direction:t&&t.selectionDirection,x:window.scrollX,y:window.scrollY,
inputs:Array.from(e.querySelectorAll("input:not([data-f]),textarea:not([data-f]),select:not([data-f])")).filter(e=>e.type!=="file"&&e.type!=="password").map(e=>({identity:$i(e),value:e.value,
checked:e.checked}))}}function render(e=false){if(r&&d.signal.aborted)return;if(!ve&&t){B("#view").innerHTML='<p class="muted" role="status">'+(Le.notice||"正在打开记录本…")+"</p>";return}
if((ai.request&&ke==="ai"||chat.request&&ke==="chat")&&!e)return;ai.texts.clear();const n=B("#view"),a=Xi(n),s=n.scrollTop;Ut();const i=["week","memo"].includes(ke)?"more":ke
;if(!Gi||Gi.route!==ke)document.querySelectorAll(".tabs a").forEach(e=>{const t=e.dataset.r===i;e.classList.toggle("on",t)
;if(t)e.setAttribute("aria-current","page");else e.removeAttribute("aria-current")});if(!Se&&ke==="capture")Se=vi();if(!Se&&ke==="week"){const e=Ie.weekKey||Z(Y());const t=S.weeks[e];Se={type:"week",
key:e,data:Ee["week:"+e]?ne(Ee["week:"+e]):t?ne(t):{dir:"",said:["","",""],did:["","",""],was:"",saw:""},dirty:false}}let o;if(Se){o={morning:Ts,evening:qs,min:Ns,capture:wi,week:Li,event:Hi,import:Bi
}[Se.type]()}else{const e={home:ap,records:Ot.view,design:()=>Qf.view(),plan:Xf.view,tl:$o,memo:Oc,pred:oa,review:ua,hyps:Fi,more:ga,settings:us,ai:Qd,chat:af};o=(e[ke]||oa)()}const c={route:ke,
type:Se?Se.type:"",form:Se,date:ke==="more"?pa().day||Ie.moreDay||Ie.moreMonth:xe};const l=Gi&&Gi.route===c.route&&Gi.type===c.type;document.dispatchEvent(new CustomEvent("stream20:before-render",{
detail:{view:n,route:ke,samePage:l}}));const u=bp.mount(n,c,o);n.dataset.view=Se?Se.type:ke;n.dataset.writing=String(!!Se&&!(Se.type==="capture"&&Se.key==="new"));oi()
;if(Se&&["event","week","min","evening"].includes(Se.type)){n.scrollTop=l&&Gi.form===Se?s:0}es();Os();eu();Ud();sf();Cf();document.body.classList.toggle("memo-writing",!!B("#memo-text"));Mc()
;if(ke!=="home"&&ke!=="plan")lc();const f=B("#review-excerpt"),p=B(".excerpt-toggle");if(f&&p&&!f.classList.contains("expanded"))p.hidden=f.scrollHeight<=f.clientHeight+1;if(l){
if(ke!=="plan"&&ke!=="home"&&ke!=="design"&&ke!=="hyps"&&Gi.form===Se&&Gi.date===c.date)a.inputs.forEach(e=>{const t=Zi(n,e.identity)
;if(t&&t.id!=="pack-place"&&t.id!=="copyArea"&&!t.id.startsWith("vault-")&&!t.id.startsWith("ac-")&&t.type!=="password"&&t.type!=="file"&&!t.id.startsWith("ai-")&&!t.id.startsWith("chat-")&&!t.id.startsWith("memo-")&&!t.hasAttribute("data-chat-hyps")){
t.value=e.value;if(typeof e.checked==="boolean")t.checked=e.checked}});const e=Zi(n,a.focus);if(e&&!e.disabled&&e.getClientRects().length){e.focus({preventScroll:true})
;if(typeof a.start==="number"&&e.setSelectionRange)e.setSelectionRange(a.start,a.end,a.direction||"none")}window.scrollTo(a.x,a.y);if(Gi.date!==c.date&&c.date){const e=B("#view-status")
;e.textContent=c.date.length===10?"已切换到 "+X(c.date)+" "+ee(c.date):"已切换到 "+c.date}}Gi=c;document.dispatchEvent(new CustomEvent("stream20:render",{detail:{view:n,route:ke,samePage:l,reading:u}}));Ei()
;bp.restore(B("#workspace"),u);if(!l&&!B("#week-shell").hidden)ei(Z(xe));if(!l&&!B("#more-shell").hidden)B("#month-scroller").scrollLeft=B("#month-scroller").clientWidth
;const m=a.focus&&a.focus.attrs&&a.focus.attrs.some(([e,t])=>e==="id"&&t==="copyArea");const h=B("#copyArea");if(h&&(!l||!m)){h.focus();h.select()}}function Qi(e){const t=dn(e)
;if(!S.days[e]&&!t.length)return"";const n=S.days[e]||ae(e);const a=["【复盘日 "+e+" "+ee(e)+"】"];if(n.preds&&n.preds.length){a.push("预测：")
;n.preds.forEach((e,t)=>a.push(t+1+". ["+D[e.kind]+"｜"+O[e.src]+" "+G(e.at)+"] "+e.text+(e.result?" → "+M[e.result]:"")+(e.actual?"；实际："+e.actual:"")))}else a.push("预测：今天没写。")
;if(n.caps&&n.caps.length){a.push("随手记：")
;n.caps.slice().sort((e,t)=>e.at.localeCompare(t.at)).forEach(e=>a.push("- "+G(e.at)+" ["+((e.emos||[]).join("/")||"未标情绪")+(e.inten?" "+e.inten+"/5":"")+"] "+(e.fact||"")+(e.quote?"；原话：「"+e.quote+"」":"")+(e.body&&e.body.length?"；身体："+e.body.join("、"):"")+(e.did?"；做了："+e.did:"")+(e.wanted?"；想做没做："+e.wanted:"")+(e.care?"；碰到在乎的："+e.care:"")+(e.tags&&e.tags.length?"；标记："+e.tags.join("、"):"")))
}const s=n.evening;if(s&&s.raw){const e=s.raw;if(s.mode==="std"){const A=e.A||{};const t=[A.b0,A.b1,A.b2].filter(Boolean);if(t.length)a.push("时间最多的三块："+t.join(" / "));if(A.self)a.push("主动做的事："+A.self)
;if(e.surprise)a.push("意外回看："+e.surprise);const n=e.C||{}
;if(n.fact||n.quote)a.push("已写的深挖："+[n.fact,n.quote&&"原话「"+n.quote+"」",n.body&&"身体："+n.body,n.did,n.care&&"在乎："+n.care].filter(Boolean).join("；"))}else{if(e.q1)a.push("不一样的一刻："+e.q1)
;if(e.q2)a.push("在乎的："+e.q2)}if(e.nextIf||e.nextThen)a.push("下次：如果"+(e.nextIf||"…")+"，我就"+(e.nextThen||"…"));if(s.D&&s.D.text)a.push("今天的假设："+s.D.text)}t.forEach(e=>a.push(wr(e)));return a.join("\n")}
function er(){const e=ln().slice().sort((e,t)=>(e.no||0)-(t.no||0));const t="当前假设清单（编号固定。改写或加证据用原编号；新增的假设用下一个编号 H"+wn()+"，再新增就依次往后排）：";if(!e.length)return t+"\n还是空的。";return t+"\n"+e.map(e=>{
const t=xn(e.ev)
;return"- "+yn(e)+" ["+(e.status==="solid"?"较可信":"待验证")+"｜支持 "+t.sup+(t.supW?"（弱 "+t.supW+"）":"")+"｜反例 "+t.con+(t.conW?"（弱 "+t.conW+"）":"")+((e.history||[]).length?"｜改写过 "+e.history.length+" 次":"")+"] "+ce(e)
}).join("\n")}const tr="请按 B、C、D 的顺序问我：先对照预测，再挑一个时刻深挖，最后写成一条假设。只问事实，不安慰，不给建议，每次只问一个问题。我开始解释原因或评价自己时，把我拉回「当时发生了什么」。最后帮我把发现写成「在___时，我可能会___」，并指出它和清单里哪一条有关，是支持还是反例。"
;const nr=`review-archive/v1 格式说明（字段名照抄，值换成这次复盘的内容）：\n{\n  "format": "review-archive/v1",\n  "date": "复盘的是哪一天，YYYY-MM-DD",\n  "time": "对话起止时间，比如 19:11-19:37，不知道就留空",\n  "chat_link": "这次对话的链接，没有就留空字符串",\n  "summary": {\n    "headline": "一句话总结",\n    "points": ["要点 1", "要点 2"]\n  },\n  "predictions": [\n    {"text": "预测原文", "actual": "实际情况", "result": "中 / 没中 / 暂时中"}\n  ],\n  "deep_dive": {\n    "note_time": "深挖的那一刻，比如 18:02",\n    "moment": "那一刻是什么事",\n    "timeline": ["按时间顺序的事实，一条一句"],\n    "gaps": ["记不清或缺失的地方"]\n  },\n  "hypotheses": [\n    {\n      "op": "new（新增）/ update（改写已有的一条）/ evidence（只给已有的一条加证据）",\n      "id": "H 编号。update 和 evidence 用清单里的原编号；new 用清单给出的下一个编号",\n      "text": "在___时，我可能会___（new 和 update 必填；evidence 可以不写）",\n      "support": [{"date": "YYYY-MM-DD，不确定就留空", "text": "支持它的事实", "strength": "强 或 弱（事后回忆的算弱）"}],\n      "counter": [{"date": "", "text": "和它对不上的事实", "strength": "强 或 弱"}],\n      "drafts": ["考虑过但没采用的其他说法"]\n    }\n  ],\n  "if_then": "如果___，我就___",\n  "tomorrow_prediction": "给明天的一条能判对错的预测",\n  "open_questions": ["还没解决的问题"],\n  "claude_view": ["你自己的推测和看法"]\n}\n规则：\n- support 和 counter 只放我亲口说过的事实，不放你的推测。你的推测和看法写进 claude_view，这部分永远不会计入证据。\n- 某个字段没有内容，就给空字符串 "" 或空列表 []，不要删掉字段。\n- 整段必须是合法 JSON：用英文双引号，最后一项后面不加逗号。`
;const ar="复盘结束时，按 review-archive/v1 格式输出一段 JSON 存档，放在代码块里。\n\n"+nr;function sr(e){const t=()=>me("已复制，粘贴给 Claude 就行");const n=()=>{Ie.copy=e;render();window.scrollTo(0,0)};try{
const a=navigator.clipboard&&navigator.clipboard.writeText(e);if(a)a.then(t,n);else n()}catch(e){n()}}
const ir=e=>String(e==null?"":e).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");function rr(e,t){t=t||{}
;const n=(t.b?"<w:b/>":"")+(t.color?'<w:color w:val="'+t.color+'"/>':"")
;return String(e==null?"":e).split("\n").map((e,t)=>"<w:r>"+(n?"<w:rPr>"+n+"</w:rPr>":"")+(t?"<w:br/>":"")+'<w:t xml:space="preserve">'+ir(e)+"</w:t></w:r>").join("")}
const or=(e,t)=>"<w:p>"+(t?'<w:pPr><w:pStyle w:val="'+t+'"/></w:pPr>':"")+e+"</w:p>";const cr=e=>or(rr(e),"Heading1"),lr=e=>or(rr(e),"Heading2"),dr=(e,t)=>or(rr(e),t)
;const ur=(e,t)=>t&&String(t).trim()?or(rr(e+"：",{b:true,color:"4D596B"})+rr(String(t).trim())):"";function fr(e,t){if(!t)return"";const n=S.days[e]||ae(e);if(t.startsWith("pred:")){
const e=n.preds.find(e=>e.id===t.slice(5));return e?"落空的预测："+e.text:""}if(t.startsWith("cap:")){const e=n.caps.find(e=>e.id===t.slice(4));return e?"随手记 "+G(e.at)+" "+(e.fact||e.quote||""):""}
return t.startsWith("m:")?t.slice(2):""}function pr(e){const t=S.days[e]||ae(e),n=t.evening,a=[];a.push(dr("自我观察本","Small"));a.push(dr(e.slice(0,4)+"年"+X(e)+" "+ee(e),"Title"))
;a.push(dr(n?n.mode==="std"?"晚上复盘：标准版":n.late?"第二天补记（轻量版）":"晚上复盘：轻量版":t.skip?"这一天放过了，原因："+t.skip.reason:"这一天还没有复盘","Small"));fn(e).forEach(e=>{a.push.apply(a,hr(e))});a.push(cr("当天的预测"))
;if(t.preds?.length)a.push(dr(Ia(t.preds),"Small"));if(t.preds?.length)t.preds.forEach((e,t)=>{a.push(or(rr(t+1+". ",{b:true})+rr(e.text)+(e.result?rr("　"+M[e.result],{b:true,
color:e.result==="hit"?"2C7150":"B5362B"}):"")));a.push(dr(D[e.kind]+" · "+O[e.src]+" "+G(e.at)+(e.actual?" · 实际："+e.actual:""),"Small"))});else a.push(dr("这一天没写预测。","Small"));a.push(cr("随手记"))
;const s=(t.caps||[]).slice().sort((e,t)=>e.at.localeCompare(t.at));if(s.length)s.forEach(e=>{a.push(lr(G(e.at)+(e.emos&&e.emos.length?"　"+e.emos.join(" · "):"")+(e.inten?"　强度 "+e.inten+"/5":"")))
;if(e.quote)a.push(dr("「"+e.quote+"」","Quote"));a.push(ur("发生",e.fact),ur("身体",(e.body||[]).join("、")),ur("我做了",e.did),ur("想做没做",e.wanted),ur("碰到了我在乎的",e.care),ur("标记",(e.tags||[]).join("、")))
});else a.push(dr("这一天没有随手记。","Small"));if(n&&n.raw){const t=n.raw;a.push(cr(n.mode==="std"?"晚上复盘":"轻量版三句"));if(n.mode==="std"){const s=t.A||{},i=t.C||{},r=t.E||{}
;a.push(lr("A 事实"),ur("时间最多的三块",[s.b0,s.b1,s.b2].filter(Boolean).join(" / ")),ur("没人要求、自己主动做的事",s.self));if(t.surprise)a.push(lr("B 意外回看"),dr(t.surprise))
;if(i.fact||i.quote||i.body||i.did||i.care||i.third){
a.push(lr("C 深挖一个时刻"),ur("选的时刻",fr(e,i.src)),ur("那一刻",i.fact),ur("脑子里的原话",i.quote),ur("身体的感觉",i.body),ur("做了什么，想做没做的",i.did),ur("碰到了我在乎的",i.care),ur("第三人称",i.third))}
if(n.D&&n.D.text)a.push(lr("D 写成一条假设"),dr(n.D.text));if(r.watch||r.tmr)a.push(lr("E 明天"),ur("留意",r.watch),ur("给明天出的题",r.tmr))}else{a.push(ur("哪一刻的我，和以为的自己不一样",t.q1),ur("那一刻在乎的",t.q2))
;if(n.D&&n.D.text)a.push(ur("假设",n.D.text))}if(t.nextIf||t.nextThen)a.push(ur("下次","如果"+(t.nextIf||"…")+"，我就"+(t.nextThen||"…")));a.push(ur("写完的感觉",{light:"轻一点",same:"差不多",heavy:"更沉了"}[n.after]))}
const i=dn(e);if(i.length){a.push(cr("单件复盘"));i.forEach(e=>{a.push.apply(a,yr(e,true))})}a.push(cr("当前的自我假设清单"));const r=ln();if(r.length)r.slice().sort((e,t)=>(e.no||0)-(t.no||0)).forEach(e=>{
a.push(dr(yn(e)+"　"+ce(e)),dr((e.status==="solid"?"较可信":"待验证")+" · 支持 "+sn(e,"sup")+" 次 · 反例 "+sn(e,"con")+" 次","Small"))});else a.push(dr("清单还是空的。","Small"))
;a.push(dr("导出于 "+K(new Date)+" "+G((new Date).toISOString()),"Small"))
;return'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+a.filter(Boolean).join("")+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1304" w:bottom="1440" w:left="1304" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>'
}const mr={light:"轻一点",same:"差不多",heavy:"更沉了"};function hr(e){const t=e.data||{},n=t.summary||{},a=t.deep_dive||{},s=[],i=e.resolvedQ||[];const r={new:"新增",update:"改写",evidence:"加证据"}
;s.push(cr("对话复盘"+(t.time?"　"+t.time:"")));s.push(or(rr(n.headline||"",{b:true})));(n.points||[]).forEach(e=>s.push(dr("· "+e)));if((e.applied||[]).length){s.push(lr("假设变化"));e.applied.forEach(e=>{
s.push(or(rr("H"+e.no+" "+(r[e.kind]||"")+"　",{b:true,color:"23477A"})+rr(e.text)));if(e.kind==="update")s.push(dr("原来："+e.oldText,"Small"))
;(e.ev||[]).forEach(e=>s.push(dr((e.kind==="con"?"反例":"支持")+"（"+(e.str==="weak"?"弱":"强")+"）"+(e.date?" "+e.date:"")+"："+e.note,"Small")))})}const o=t.predictions||[];if(o.length){
s.push(lr("预测对照"),dr(Ea(o),"Small"));o.forEach((e,t)=>{const n=Zn(e.result);s.push(or(rr(t+1+". ",{b:true})+rr(e.text)+(e.result?rr("　"+e.result,{b:true,
color:n==="hit"?"2C7150":n==="miss"?"B5362B":"4D596B"}):"")),e.actual?dr("实际："+e.actual,"Small"):"")})}const c=a.timeline||[],l=a.gaps||[];if(a.moment||c.length||l.length){s.push(lr("深挖经过"))
;if(a.moment||a.note_time)s.push(ur(a.note_time||"那一刻",a.moment||""));c.forEach((e,t)=>s.push(dr(t+1+". "+e)));if(l.length){s.push(dr("记不清的地方：","Small"));l.forEach(e=>s.push(dr("· "+e,"Small")))}}
const d=t.open_questions||[];if(t.if_then||t.tomorrow_prediction||d.length){s.push(lr("接下来"),ur("如果……我就……",t.if_then),ur("明天的预测",t.tomorrow_prediction));if(d.length){s.push(dr("待解问题：","Small"))
;d.forEach((e,t)=>s.push(dr("· "+e+(i.includes(t)?"（已解决）":""))))}}const u=t.claude_view||[];if(u.length){s.push(lr("Claude 的看法（不计入证据）"));u.forEach(e=>s.push(dr("· "+e,"Small")))}
if(/^https?:\/\//i.test(t.chat_link||""))s.push(ur("原对话",t.chat_link));return s}function yr(e,t){const n=[],a=(e,a)=>{const s=a.filter(Boolean);if(!s.length)return;if(!t)n.push(lr(e))
;n.push.apply(n,s)};if(t)n.push(lr(e.title||"单件复盘"));const s=(e.emos||[]).join("、")+(e.inten?"，强度 "+e.inten+"/5":"")
;a("慢放",[ur("经过",e.facts),e.quote?dr("「"+e.quote+"」","Quote"):"",ur("情绪",s),ur("身体",(e.body||[]).join("、"))]);a("预期和实际",[ur("事前以为",e.expect),ur("实际差在",e.gap)])
;a("岔路口",[ur("做选择的那一刻",e.fork),ur("别的做法",e.alt),ur("没选它的理由",e.why)]);a("它碰到了什么",[ur("碰到了我在乎的",e.care),ur("换成好朋友，我会怎么看他",e.friend)])
;a("收获",[ur("假设",e.Dres&&e.Dres.text),e.nextIf||e.nextThen?ur("下次","如果"+(e.nextIf||"___")+"，我就"+(e.nextThen||"___")):"",ur("写完的感觉",mr[e.after])]);return n}function gr(e){
return'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+e.filter(Boolean).join("")+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1304" w:bottom="1440" w:left="1304" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>'
}function vr(e){
const t=[dr("自我观察本 · 单件复盘","Small"),dr(e.title||"单件复盘","Title"),dr(e.date.slice(0,4)+"年"+X(e.date)+" "+ee(e.date)+" 的事"+(e.created?" · 复盘于 "+X(K(new Date(e.created)))+" "+G(e.created):""),"Small")].concat(yr(e,false))
;const n=e.Dres&&e.Dres.hid&&S.hyps[e.Dres.hid]
;if(n)t.push(lr("相关的假设"),dr(yn(n)+"　"+ce(n)),dr((n.status==="solid"?"较可信":n.status==="revised"?"已改写":"待验证")+" · 支持 "+sn(n,"sup")+" 次 · 反例 "+sn(n,"con")+" 次","Small"))
;t.push(dr("导出于 "+K(new Date)+" "+G((new Date).toISOString()),"Small"));return gr(t)}function wr(e){const t=["【单件复盘 "+e.date+" "+ee(e.date)+"】"+(e.title||"")];const n=(e,n)=>{
if(n&&String(n).trim())t.push(e+"："+String(n).trim())};n("经过",e.facts);n("原话",e.quote&&"「"+e.quote+"」");n("情绪",(e.emos||[]).join("、")+(e.inten?" "+e.inten+"/5":""));n("身体",(e.body||[]).join("、"))
;n("事前以为（事后回想）",e.expect);n("实际差在",e.gap);n("做选择的那一刻",e.fork);n("别的做法",e.alt);n("没选它的理由",e.why);n("碰到了我在乎的",e.care);n("换成好朋友，我会怎么看他",e.friend);n("假设",e.Dres&&e.Dres.text)
;if(e.nextIf||e.nextThen)n("下次","如果"+(e.nextIf||"___")+"，我就"+(e.nextThen||"___"));return t.join("\n")}
const br="这是我单独复盘的一件事。请只问事实，一次一个问题，帮我看清那个岔路口：当时我看到了什么、脑子里说了什么、为什么走了那条路。我开始解释原因或评价自己时，把我拉回「当时发生了什么」。不安慰，不给建议。最后帮我写成「在___时，我可能会___」，并指出它和清单里哪一条有关，是支持还是反例。"
;const kr='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'+'<w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:eastAsia="Microsoft YaHei" w:cs="Calibri"/><w:sz w:val="22"/><w:szCs w:val="22"/><w:lang w:val="en-US" w:eastAsia="zh-CN"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="100" w:line="312" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>'+'<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>'+'<w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:spacing w:after="120"/></w:pPr><w:rPr><w:b/><w:color w:val="1D2C45"/><w:sz w:val="40"/><w:szCs w:val="40"/></w:rPr></w:style>'+'<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="320" w:after="120"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:color w:val="23477A"/><w:sz w:val="28"/><w:szCs w:val="28"/></w:rPr></w:style>'+'<w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="200" w:after="80"/><w:outlineLvl w:val="1"/></w:pPr><w:rPr><w:b/><w:color w:val="1D2C45"/><w:sz w:val="23"/><w:szCs w:val="23"/></w:rPr></w:style>'+'<w:style w:type="paragraph" w:customStyle="1" w:styleId="Quote"><w:name w:val="Quote Line"/><w:basedOn w:val="Normal"/><w:qFormat/><w:pPr><w:ind w:left="360"/></w:pPr><w:rPr><w:b/><w:color w:val="23477A"/><w:sz w:val="24"/><w:szCs w:val="24"/></w:rPr></w:style>'+'<w:style w:type="paragraph" w:customStyle="1" w:styleId="Small"><w:name w:val="Small Note"/><w:basedOn w:val="Normal"/><w:qFormat/><w:rPr><w:color w:val="7A8494"/><w:sz w:val="19"/><w:szCs w:val="19"/></w:rPr></w:style>'+"</w:styles>"
;const xr=(()=>{const e=new Uint32Array(256);for(let t=0;t<256;t++){let n=t;for(let e=0;e<8;e++)n=n&1?3988292384^n>>>1:n>>>1;e[t]=n>>>0}return e})();function Sr(e){let t=4294967295
;for(let n=0;n<e.length;n++)t=xr[(t^e[n])&255]^t>>>8;return(t^4294967295)>>>0}function Ir(e,t){const n=new TextEncoder,a=[],s=[],i=new Date
;const r=(i.getHours()<<11|i.getMinutes()<<5|i.getSeconds()>>1)&65535;const o=(i.getFullYear()-1980<<9|i.getMonth()+1<<5|i.getDate())&65535;let c=0;e.forEach(e=>{
const t=n.encode(e.name),i=n.encode(e.text),l=Sr(i),d=i.length;const u=new DataView(new ArrayBuffer(30));u.setUint32(0,67324752,true);u.setUint16(4,20,true);u.setUint16(6,2048,true)
;u.setUint16(8,0,true);u.setUint16(10,r,true);u.setUint16(12,o,true);u.setUint32(14,l,true);u.setUint32(18,d,true);u.setUint32(22,d,true);u.setUint16(26,t.length,true);u.setUint16(28,0,true)
;a.push(new Uint8Array(u.buffer),t,i);const f=new DataView(new ArrayBuffer(46));f.setUint32(0,33639248,true);f.setUint16(4,20,true);f.setUint16(6,20,true);f.setUint16(8,2048,true)
;f.setUint16(10,0,true);f.setUint16(12,r,true);f.setUint16(14,o,true);f.setUint32(16,l,true);f.setUint32(20,d,true);f.setUint32(24,d,true);f.setUint16(28,t.length,true);f.setUint32(42,c,true)
;s.push(new Uint8Array(f.buffer),t);c+=30+t.length+d});const l=s.reduce((e,t)=>e+t.length,0),d=new DataView(new ArrayBuffer(22));d.setUint32(0,101010256,true);d.setUint16(8,e.length,true)
;d.setUint16(10,e.length,true);d.setUint32(12,l,true);d.setUint32(16,c,true);return new Blob(a.concat(s,[new Uint8Array(d.buffer)]),{type:t})}function Er(e){
const t="http://schemas.openxmlformats.org/officeDocument/2006/relationships/",n="http://schemas.openxmlformats.org/package/2006/relationships";return Ir([{name:"[Content_Types].xml",
text:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>'
},{name:"_rels/.rels",
text:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="'+n+'"><Relationship Id="rId1" Type="'+t+'officeDocument" Target="word/document.xml"/></Relationships>'},{
name:"word/_rels/document.xml.rels",
text:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="'+n+'"><Relationship Id="rId1" Type="'+t+'styles" Target="styles.xml"/></Relationships>'},{name:"word/document.xml",
text:e},{name:"word/styles.xml",text:kr}],"application/vnd.openxmlformats-officedocument.wordprocessingml.document")}let Dr
;function Or({title:e,body:t="",options:n=[],input:a,action:s="继续",danger:i=false,preview:r}){if(Dr)return Promise.resolve(null);const o=document.querySelector("dialog[open]"),c=document.activeElement
;const l=document.createElement("dialog"),d=new AbortController,{signal:u}=d;l.className="fx decision";l.setAttribute("aria-labelledby","decision-title")
;l.innerHTML='<header tabindex="-1" autofocus><h2 id="decision-title">'+F(e)+"</h2></header>"+'<div class="decision-scroll">'+(t?"<p>"+F(t)+"</p>":"")+n.map(([e,t,n,a],s)=>'<button type="button" data-choice="'+s+'" aria-pressed="false" class="'+(a?"risk":"")+'">'+F(t)+(n?"<small>"+F(n)+"</small>":"")+"</button>").join("")+(a!==undefined?'<input aria-labelledby="decision-title" value="'+F(a)+'">':"")+'<p aria-live="polite"></p></div><footer><button type="button" data-cancel>取消</button>'+(!n.length||r?'<button type="button" data-accept class="go'+(i?" risk":"")+'" '+(r?"disabled":"")+">"+F(s)+"</button>":"")+"</footer>"
;document.body.append(l);Dr=l;const f=l.querySelector("[data-accept]"),p=l.querySelector("input"),m=l.querySelector("header");let h=null,y;return new Promise(e=>{function t(t=null){if(u.aborted)return
;d.abort();Dr=null;l.close();l.remove();o?.classList.remove("decision-under");if(c?.isConnected)c.focus({preventScroll:true});e(t)}const s=()=>t()
;for(const e of["hashchange","pagehide"])window.addEventListener(e,s,{signal:u});document.addEventListener("visibilitychange",()=>{if(document.hidden)s()},{signal:u});l.oncancel=e=>{e.preventDefault()
;s()};l.onclose=s;l.onclick=e=>{if(u.aborted)return;const a=e.target.closest("button");if(e.target===l||a?.hasAttribute("data-cancel"))return s();if(!a||a.disabled)return
;if(a===f)return t(p?p.value:r?h:true);const i=n[+a.dataset.choice];if(!i)return;if(!r)return t(i[0]);h=i[0]
;for(const e of l.querySelectorAll("[data-choice]"))e.setAttribute("aria-pressed",String(e===a));const o=r(h);l.querySelector("[aria-live]").textContent=o.message;f.textContent=o.label
;f.disabled=false;f.classList.toggle("risk",!!i[3])};m.onpointerdown=e=>{y=e.clientY;m.setPointerCapture(e.pointerId)};m.onpointermove=e=>{
if(y!=null)l.style.translate="0 "+Math.max(0,e.clientY-y)+"px"};m.onpointerup=e=>{if(e.clientY-y>85&&(!p||p.value===a))return s();m.onpointercancel()};m.onpointercancel=()=>{y=null
;l.style.translate=""};const i=()=>{const e=window.visualViewport;l.style.setProperty("--available",(e?.height||innerHeight)+"px")
;l.style.bottom=Math.max(0,innerHeight-(e?.height||innerHeight)-(e?.offsetTop||0))+"px"};window.visualViewport?.addEventListener("resize",i,{signal:u});o?.classList.add("decision-under");i()
;l.showModal();if(p)p.focus()})}const Mr=(e,t="继续",n=false)=>Or({title:n?"请核对影响范围":"请核对安排",body:e,action:t,danger:n});const Ar=(e,t="")=>Or({title:e,input:t,action:"确定"});function jr(e){
if(e==="24:00"){return 1440}if(!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(e)){return NaN}return Number(e.slice(0,2))*60+Number(e.slice(3))}const Cr=e=>J(Math.floor(e/60))+":"+J(e%60)
;const Tr=e=>e>=60?Math.floor(e/60)+" 小时"+(e%60?" "+e%60+" 分":""):e+" 分";const qr=()=>globalThis.StreamZone?.zone||Intl.DateTimeFormat().resolvedOptions().timeZone
;const Lr=e=>globalThis.StreamZone?.instant(e)??+new Date(e);const Nr=new Map;function _r(e,t){if(globalThis.StreamZone)return globalThis.StreamZone.parts(e,t);if(!t){const t=new Date(e);return{
date:K(t),clock:G(t)}}let n=Nr.get(t);if(!n){n=new Intl.DateTimeFormat("en-CA",{timeZone:t,hourCycle:"h23",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit"});Nr.set(t,n)}
const a=Object.fromEntries(n.formatToParts(e).map(e=>[e.type,e.value]));return{date:a.year+"-"+a.month+"-"+a.day,clock:a.hour+":"+a.minute}}function Rr(e,t,n){
if(n&&n===globalThis.StreamZone?.selected)return Lr(t+"T24:00");if(!n||n===Intl.DateTimeFormat().resolvedOptions().timeZone){const t=new Date(e);t.setHours(24,0,0,0);return+t}let a=e,s=e+36*36e5
;while(s-a>1){const e=Math.floor((a+s)/2);if(_r(e,n).date===t)a=e;else s=e}return s}const Pr=e=>Number.isFinite(Date.parse(e.startISO))&&Number.isFinite(Date.parse(e.endISO));function Hr(e){
if(Pr(e))return Math.max(0,Date.parse(e.endISO)-Date.parse(e.startISO));if(Number.isFinite(e.ms))return Math.max(0,e.ms);const t=jr(e.end)-jr(e.start);return Number.isFinite(t)?Math.max(0,t)*6e4:0}
function zr(e){if(e<=0)return"0 分钟";if(e<1e3)return"不足 1 秒";const t=Math.floor(e/1e3),n=[];const a=Math.floor(t/3600),s=Math.floor(t/60)%60,i=t%60;if(a)n.push(a+" 小时");if(s)n.push(s+" 分钟")
;if(i)n.push(i+" 秒");return n.join(" ")}function Br(e,t,n=false){let a=Date.parse(e.startISO);const s=+new Date(t),i=[],r=e.zone||qr();if(!Number.isFinite(a)||!Number.isFinite(s)||s<=a)return i
;while(a<s){const{date:t,clock:o}=_r(a,r);const c=Rr(a,t,r);if(!(c>a))throw Error("无法确认计时日期，原计时已保留。请核对设备时间。");const l=Math.min(c,s);const d={...n?{live:true}:{id:te()},start:o,
end:l===c?"24:00":_r(l,r).clock,startISO:new Date(a).toISOString(),endISO:new Date(l).toISOString(),ms:l-a,zone:r,cat:e.cat,label:e.label||"",src:"timer",...e.actionStep?{actionStep:e.actionStep}:{},
...e.planId?{planId:e.planDates?.[t]||e.planId}:{},...e.taskId?{taskId:e.taskId}:{},...e.actualPlace?{actualPlace:e.actualPlace}:{}};i.push({date:t,row:d});a=l}return i}
const Fr=e=>Hr(e)<6e4&&(e.start===e.end||!e.end);const Jr=(e,t)=>e.start<t.end&&t.start<e.end;function Ur(e){return jr(e.start)*6e4+(Pr(e)?Date.parse(e.startISO)%6e4:e.offsetMs||0)}function Wr(e){
if(!e.end||e.precision==="cut")return Ur(e)+Hr(e);return jr(e.end)*6e4+(Pr(e)?Date.parse(e.endISO)%6e4:0)}function Kr(e,t,n,a){const s=t-Ur(e),i=n-t
;const r=Cr(Math.floor(t/6e4)),o=Cr(Math.floor(n/6e4));if(Pr(e)){const t=Date.parse(e.startISO)+s;return{...e,id:a,start:r,end:o,startISO:new Date(t).toISOString(),endISO:new Date(t+i).toISOString(),
ms:i}}const c={...e,id:a,start:r,end:o};if(t%6e4||n%6e4||Number.isFinite(e.ms))Object.assign(c,{ms:i,offsetMs:t%6e4,precision:"cut"});return c}function Vr(e,t,n=false){const a=[],s=[t]
;for(const i of e){if(i.id===t.id)continue;let e=Ur(i),r=Wr(i),o=Ur(t),c=Wr(t);if(Pr(i)&&Pr(t)){o=e+Date.parse(t.startISO)-Date.parse(i.startISO);c=o+Hr(t);r=e+Hr(i)}
const l=Wr(i)-e!==Hr(i)||Wr(t)-Ur(t)!==Hr(t);if(l&&!(Pr(i)&&Pr(t))){const t=Math.min(e,r),n=Math.max(e,r),a=Math.min(o,c),s=Math.max(o,c);if(t<s&&a<n)throw Error("调钟时段与手动记录重叠，请先核对实际时段，原记录已保留。")}
if(!(e<c&&o<r)){s.push(i);continue}if(!n){a.push(i);continue}if(l&&Pr(i)&&Pr(t)){const t=(t,n,a)=>{const s=Date.parse(i.startISO)+t-e,o=Date.parse(i.startISO)+n-e;return{...i,id:a,
startISO:new Date(s).toISOString(),endISO:new Date(o).toISOString(),ms:o-s,start:t===e?i.start:_r(s,i.zone).clock,end:n===r?i.end:_r(o,i.zone).clock}};if(e<o)s.push(t(e,o,i.id))
;if(r>c)s.push(t(c,r,e<o?te():i.id));continue}if(e<o)s.push(Kr(i,e,o,i.id));if(r>c)s.push(Kr(i,c,r,e<o?te():i.id))}if(a.length)return{conflicts:a};return{
rows:s.sort((e,t)=>e.start.localeCompare(t.start))}}function Yr(e,t,n){if(!e||!t)return null;return Br(e,n,true).find(e=>e.date===t)?.row||null}function $r(e){const t=[],n=[];let a=0;function s(){
for(let e=a;e<t.length;e++)t[e].columns=n.length;a=t.length;n.length=0}for(const a of[...e].sort((e,t)=>Ur(e)-Ur(t))){const e=Ur(a)/6e4,i=Wr(a)/6e4;if(n.every(t=>t<=e))s();let r=n.findIndex(t=>t<=e)
;if(r<0)r=n.length;n[r]=i;t.push({r:a,lane:r,a:e,b:i})}s();return t}function Zr(e,t,n){const a=[];let s=t;const i=e.map(e=>[Math.floor(Ur(e)/6e4),Math.ceil(Wr(e)/6e4)]).sort((e,t)=>e[0]-t[0])
;for(const[e,t]of i){if(e>=n)break;if(e>s)a.push([s,e]);s=Math.max(s,t,e+1)}if(s<n)a.push([s,n]);return a}function Gr(e,t,n,a){for(const s of a){for(const a of[jr(s.start),jr(s.end)]){
if(a<=n)e=Math.max(e,a);else t=Math.min(t,a)}}const s=t-e<=30?e:Math.min(n,t-30);return{start:Cr(s),end:Cr(Math.min(s+30,t))}}function Xr(e,t=1440,n=null,a={},s=null){
const i=e.plan||[],r=new Map,o=new Set,c=new Map;const l=new Map(i.map(e=>[e.id,[]]));const d=[],u=[];const f=e.date||s?.date||(n?.startISO?_r(Date.parse(n.startISO),n.zone||qr()).date:"")
;const p=s?.elapsed??t*6e4;const m=s?.midnight??(f?Lr(f+"T00:00:00"):0);const h=([e,t],n)=>{const a=[];for(const[s,i]of n){if(i<=e)continue;if(s>=t)break;if(s>e)a.push([e,s]);e=Math.max(e,i)}
if(t>e)a.push([e,t]);return a};const y=e=>e.reduce((e,[t,n])=>e+n-t,0);const g=(e,t)=>{if(!t.length)return;e.push(...t);e.sort((e,t)=>e[0]-t[0])};const v=(e,t,n)=>{const a=Hr(e);if(!a)return
;const s=Pr(e),c=Ur(e);const u=s?Date.parse(e.startISO):Number.isFinite(c)?n?Lr(n+"T"+e.start)+(e.offsetMs||0):c:NaN;const f=u+a;if(!Number.isFinite(u))return;const p=t?h([u,f],d):[[u,f]];if(t){g(d,p)
;r.set(e.cat,(r.get(e.cat)||0)+y(p))}for(const a of i){if(a.taskId&&e.taskId&&a.taskId!==e.taskId)continue;const s=e.planId===a.id;const i=a.detached
;const r=!a.taskId&&i&&i.date===n&&i.start===a.start&&i.end===a.end&&i.taskId===e.taskId&&f<=i.at;if(!s&&(!t||!r&&(!a.taskId||a.taskId!==e.taskId)||e.planId))continue;let d=p;if(!s){
const e=u+jr(a.start)*6e4-c,t=u+jr(a.end)*6e4-c;d=p.map(([n,a])=>[Math.max(n,e),Math.min(a,t)]).filter(([e,t])=>e<t)}if(e.live&&d.length)o.add(a.id);const m=l.get(a.id);for(const e of d)g(m,h(e,m))}}
;const w=new Map;let b=0,k=0;function x(e,n){const a=Hr(e);if(n){r.set(e.cat,(r.get(e.cat)||0)+a);if(jr(e.start)<=t)b+=a}if(l.has(e.planId))w.set(e.planId,(w.get(e.planId)||0)+a)}
for(const t of[...e.tl||[],...e.tlShort||[]]){if(!t.end&&!Pr(t))x(t,true);else v(t,true,f)}if(n)v(n,true,f);if(i.length)for(const[e,t]of Object.entries(a)){for(const n of t)if(l.has(n.planId)){
if(!n.end&&!Pr(n))x(n,false);else v(n,false,e)}}for(const[e,t]of r)r.set(e,t/6e4);for(const e of i){const t=l.get(e.id);c.set(e.id,(y(t)+(w.get(e.id)||0))/6e4);let n=(jr(e.end)-jr(e.start))*6e4
;for(const e of t){if(!n)break;for(const[t,a]of h(e,u)){const e=Math.min(n,a-t);if(!e)break;g(u,[[t,t+e]]);n-=e}}k+=Math.min(n,w.get(e.id)||0)}return{categories:r,byPlan:c,activePlans:o,
completed:(y(u)+k)/6e4,unrecorded:Math.max(0,y(h([m,m+p],d))-b)/6e4,planned:i.reduce((e,t)=>e+jr(t.end)-jr(t.start),0)}}const Qr=["上课","学习","运动","吃饭","娱乐","社交","休息","睡觉","通勤","杂事"]
;const eo=["#315747","#496746","#a94c37","#e5a386","#868e83","#b6cfa0","#bacfa6","#57635a","#6f8070","#626c62"];const to=Qr.map((e,t)=>({id:"c"+t,name:e,color:eo[t]}))
;const no=()=>Array.isArray(S.meta.tlcats)?S.meta.tlcats:to;const ao=e=>no().find(t=>t.id===e)||{id:e,name:"已删除的类别",color:"#837e78"};function so(e){const t=e.trim().split(/\r?\n/)
;if(!t.length||t.length>12){return null}const n=[];for(const e of t){const t=/^(\d\d:\d\d)\s*[-–]\s*(\d\d:\d\d)\s+(\S{1,30})(?:\s+(.{1,160}))?$/.exec(e.trim());if(!t||!(jr(t[1])<jr(t[2]))){return null
}n.push({start:t[1],end:t[2],name:t[3],label:t[4]||""})}return n}function io(e,t){let n;const a=t=>{const n=e.getBoundingClientRect()
;return t.target===e&&(t.clientX<n.left||t.clientX>=n.right||t.clientY<n.top||t.clientY>=n.bottom)};e.addEventListener("pointerdown",e=>{n=e.isPrimary&&e.button===0&&a(e)?e:null})
;e.addEventListener("pointercancel",()=>n=null);e.addEventListener("touchstart",e=>{if(n&&e.cancelable)e.preventDefault()},{passive:false});function s(e){const s=n;n=null
;if(!s||!a(e)||Math.hypot(e.clientX-s.clientX,e.clientY-s.clientY)>12)return;e.preventDefault();e.stopPropagation();t()}e.addEventListener("pointerup",e=>{
if(e.pointerType==="touch"&&n?.pointerId===e.pointerId)s(e)});e.addEventListener("click",s)}function ro(e){if(B("#schedule-picker"))return
;const t=e.dataset.schedule==="date",n=e.hasAttribute("data-optional");const a=document.createElement("dialog");a.id="schedule-picker";a.setAttribute("aria-labelledby","schedule-heading")
;const s=(e,t,n="")=>'<button type="button" data-pick="'+e+'" '+n+">"+t+"</button>";const i=e.value;let r=i,o=t?i.slice(0,7):"",c=false,l=false;const d=(i||G(new Date)).split(":")
;a.innerHTML='<header><h2 id="schedule-heading">'+F(e.getAttribute("aria-label"))+"</h2>"+(t?"":s("mode","手动输入",'class="linkbtn"'))+"</header>"+'<div class="pick-content"></div><footer>'+s("cancel","取消",'class="btn ghost"')+(n?s("clear","清除",'class="linkbtn"'):"")+s("ok","确认",'class="btn"')+"</footer>"
;const u=e=>a.querySelector(e),f=u(".pick-content"),p=u("[data-pick=ok]");function m(){const e=V(o+"-01"),t=new Date(e.getFullYear(),e.getMonth()+1,0).getDate()
;f.innerHTML='<div class="pick-month">'+s("prev","‹",'aria-label="上月"'+(o==="1000-01"?" disabled":""))+'<strong aria-live="polite">'+e.getFullYear()+"年"+(e.getMonth()+1)+"月</strong>"+s("next","›",'aria-label="下月"'+(o==="9999-12"?" disabled":""))+"</div>"+'<div class="pick-grid">'+Array.from("一二三四五六日",e=>"<span>"+e+"</span>").join("")+"<i></i>".repeat((e.getDay()+6)%7)+Array.from({
length:t},(e,t)=>{const n=o+"-"+J(t+1);return s("day",t+1,'data-date="'+n+'" aria-label="'+n+" "+ee(n)+'" aria-pressed="'+(r===n)+'"')
}).join("")+'</div><div class="pick-caption" aria-live="polite"></div>';h()}function h(){u(".pick-caption").textContent="已选　"+r.slice(0,4)+"年"+X(r)+" "+ee(r)}function y(){
const e=d.map((e,t)=>/^\d{2}$/.test(e)&&Number(e)<(t?60:24)?"":t?"分钟应为 00–59":"小时应为 00–23");p.disabled=e.some(Boolean);u(".pick-caption").textContent=e.filter(Boolean).join("，")
;a.querySelectorAll("input").forEach((t,n)=>t.setAttribute("aria-invalid",String(!!e[n])));if(!p.disabled)r=d.join(":");return!p.disabled}let g=0;const v=e=>e===0||e>12;function w(){
const e=Number(d[g]),t=u(".pick-dial");const n=u(".pick-hand");n.style.transform="rotate("+e*(g?6:30)+"deg)";n.style.height=(g?e%5?34:41:v(e)?25.5:41)+"%";n.classList.toggle("fine",!!(g&&e%5))
;u('[data-pick=unit][data-index="'+g+'"]').textContent=d[g];for(const n of t.querySelectorAll("button")){const t=Number(n.dataset.value)===e;n.setAttribute("aria-pressed",String(t))
;n.tabIndex=t||g&&Number(n.dataset.value)===e-e%5?0:-1}y()}function b(){const e=u(".pick-dial")
;for(const e of a.querySelectorAll("[data-pick=unit]"))e.setAttribute("aria-pressed",String(Number(e.dataset.index)===g));e.setAttribute("aria-label",g?"分钟":"小时");e.classList.toggle("minutes",!!g)
;e.innerHTML='<i class="pick-hand"></i>'+Array.from({length:g?60:24},(e,t)=>{const n=t*(g?6:30);if(g&&t%5)return'<i class="pick-tick" style="transform:rotate('+n+'deg)"></i>'
;const a=!g&&v(t),i=a?25.5:41,r=n*Math.PI/180
;return s("number",J(t),'data-value="'+t+'" aria-label="'+J(t)+(g?" 分":" 时")+'" class="'+(a?"inner":"outer")+'" style="left:'+(50+i*Math.sin(r))+"%;top:"+(50-i*Math.cos(r))+'%"')}).join("");w()}
function k(e){let t=null,n=false;function a(t){const a=e.getBoundingClientRect();const s=(t.clientX-a.left)/a.width-.5,i=(t.clientY-a.top)/a.height-.5;const r=Math.hypot(s,i);if(r<.1||!n&&r>.51)return
;const o=g?60:12;let c=Math.round(Math.atan2(s,-i)*o/(2*Math.PI)+o)%o;if(!g){const e=n?v(Number(d[0]))?.35:.315:.3325;if(r<e)c=c?c+12:0;else if(!c)c=12}if(!n||d[g]!==J(c)){n=true;d[g]=J(c);w()}}
e.onpointerdown=s=>{if(!s.isPrimary||s.button!==0||t!==null)return;t=s.pointerId;n=false;e.setPointerCapture(t);a(s)};e.onpointermove=e=>{if(e.pointerId===t)a(e)};e.onpointerup=e=>{
if(e.pointerId!==t)return;a(e);t=null;if(n&&!g){g=1;b()}};e.onlostpointercapture=e.onpointercancel=e=>{if(e.pointerId===t)t=null}}function x(){u("[data-pick=mode]").hidden=l
;u("[data-pick=mode]").textContent=c?"时钟选择":"手动输入";if(n)u("[data-pick=clear]").hidden=l;if(l){f.innerHTML="<p>确认后清除这个时间。</p>"+s("restore","保留时间",'class="linkbtn"');p.disabled=false;return}
f.innerHTML='<div class="pick-pair">'+["小时","分钟"].map((e,t)=>c?'<input aria-label="'+e+'" aria-describedby="pick-help" inputmode="numeric" autocomplete="off" data-index="'+t+'" value="'+F(d[t])+'">':s("unit",d[t],'data-index="'+t+'" aria-label="调整'+e+'"')).join('<span aria-hidden="true">:</span>')+"</div>"+(c?"":'<div class="pick-dial" role="group"></div>')+'<div class="pick-caption" id="pick-help" role="status"></div>'
;if(c){y();const e=u("input");e.focus({preventScroll:true});e.select()}else{k(u(".pick-dial"));b()}}const I=window.visualViewport;function E(){
a.style.setProperty("--visible",(I?.height||innerHeight)+"px");a.style.bottom=Math.max(0,innerHeight-(I?.height||innerHeight)-(I?.offsetTop||0))+"px"
;if(a.contains(document.activeElement)&&document.activeElement.matches("input"))document.activeElement.scrollIntoView({block:"nearest"})}const D=()=>O(false,true);function O(t=false,n=false){
if(!a.isConnected)return;window.removeEventListener("popstate",D);for(const e of["scroll","resize"])I?.removeEventListener(e,E);a.close();a.remove();if(!n&&history.state?.schedulePicker)history.back()
;if(t&&e.isConnected){e.value=l?"":r;e.dispatchEvent(new Event("change",{bubbles:true}))}(e.id==="plan-date"?B("#plan-date"):e)?.focus({preventScroll:true})}io(a,O);a.oncancel=e=>{e.preventDefault()
;O()};a.onclose=()=>O();a.onkeydown=e=>{if(!e.target.matches("[data-pick=number],[data-pick=unit]"))return;const t=e.target.dataset.index;const n=t===undefined?g:Number(t),a=n?59:23;const s={
ArrowUp:-1,ArrowLeft:-1,ArrowDown:1,ArrowRight:1}[e.key];if(!s&&!["Home","End"].includes(e.key))return;e.preventDefault();const i=Number(d[n])
;d[n]=J(e.key==="Home"?0:e.key==="End"?a:Math.max(0,Math.min(a,i+s)));if(n!==g){g=n;b()}else w();if(t===undefined)u('.pick-dial [tabindex="0"]').focus({preventScroll:true})};a.oninput=e=>{
d[e.target.dataset.index]=e.target.value;y()};a.onclick=e=>{const n=e.target.closest("[data-pick]");if(!n)return;const{pick:a,date:s,index:i}=n.dataset;switch(a){case"cancel":return O();case"ok":
if(t||l||y())O(true);return;case"prev":case"next":{const e=V(o+"-01");e.setMonth(e.getMonth()+(a==="next"?1:-1));o=W(e).slice(0,7);m();u("[data-pick="+a+"]").focus({preventScroll:true});return}
case"day":u("[aria-pressed=true]")?.setAttribute("aria-pressed","false");n.setAttribute("aria-pressed","true");r=s;h();return;case"unit":g=Number(i);b();return;case"number":if(e.detail)return
;d[g]=J(Number(n.dataset.value));g=1;b();u('.pick-dial [tabindex="0"]').focus({preventScroll:true});return;case"clear":l=true;break;case"restore":l=false;break;case"mode":if(!y()){
u("[aria-invalid=true]")?.focus();return}l=false;c=!c;break}x()};document.body.append(a);history.pushState({schedulePicker:true},"");window.addEventListener("popstate",D)
;for(const e of["scroll","resize"])I?.addEventListener(e,E);E();a.showModal();if(t)m();else x()}document.addEventListener("click",e=>{const t=e.target.closest("[data-schedule]");if(t)ro(t)})
;document.addEventListener("keydown",e=>{if(e.target.matches("input[data-schedule]")&&["Enter"," "].includes(e.key)){e.preventDefault();ro(e.target)}});function oo(e,t,n,a=false){
return'<input readonly role="button" inputmode="none" aria-haspopup="dialog" data-schedule="time" '+(a?'data-optional placeholder="选择时间" ':"")+e+' aria-label="'+F(t)+'" value="'+F(n==="24:00"?"00:00":n)+'">'
}const co=()=>B("#journal-dialog");const lo=(e,t,n="",a="btn ghost sm")=>'<button type="button" class="'+a+'" data-act="'+e+'" '+n+">"+F(t)+"</button>";const uo=(e,t)=>"data-"+e+'="'+F(t)+'"'
;const fo=()=>co().close();function po(e){const t=co();t.innerHTML=e;t.scrollTop=0;if(!t.open){t.showModal()}}const mo={busy:false,asked:null,undo:null};function ho(e,t){clearTimeout(mo.undo?.timer)
;mo.undo={label:e,run:t,timer:setTimeout(()=>{mo.undo=null;ji()},1e4)};ji()}async function yo(e,t=[],n=[]){if(typeof Yc!=="undefined"){const t=S.meta.planning;const n=Yc.scheduleRisks(e)
;if(n.length&&!await Mr(n.join("\n")+"\n确定仍保留安排，取消返回修改。原截止时间不会随排期改变。","仍保留安排"))throw Error("已取消，原记录未变");if(t!==S.meta.planning)throw Error("计划已变，请重新核对");Yc.batch(e)}if(typeof ep==="function")ep(e)
;if(typeof el==="function")({changes:e,check:t}=el(e,t));if(typeof il==="function")({changes:e,check:t}=il(e,t))
;if(ge==="local"&&(typeof Vf!=="undefined"&&Vf||typeof Yf!=="undefined"&&Yf))throw Error("本地记录已改变或暂时无法读取，请刷新后重试。");if(e.some(([e,t])=>e==="meta"&&t==="tlcats")){e=[...e,["meta","tlcatsUpdated",{}]]}
if(typeof bf==="function")e=bf(e);const a=new Set(e.map(([e,t])=>JSON.stringify([e,t])));if(a.size!==e.length)throw Error("同一份记录有两处更改，请重新确认。");for(const[e,n,a]of t){
if(JSON.stringify(S[e][n])!==JSON.stringify(a))throw Error("记录已经改变，请重新确认。")}t=t.filter(([e,t])=>!a.has(JSON.stringify([e,t])))
;const s=Date.now(),i=e.map(([e,t,n])=>[e,t,n===undefined||Array.isArray(n)?n:{...n,_t:s}])
;if(S.meta.pendingTimer&&i.some(([e,t,n])=>e==="meta"&&t==="timer"&&n)&&!i.some(([e,t])=>e==="meta"&&t==="pendingTimer"))throw Error("请先到「我的记录」确认恢复的计时。");const r=i.map(([e,t])=>S[e][t])
;await bt(i,r,t,n);for(const[e,t,n]of i){if(n===undefined)delete S[e][t];else S[e][t]=n;if(e==="meta"&&t.startsWith("chat:")&&typeof chat!=="undefined"&&chat.doc?.id===t.slice(5)){
if(n?.sources)chat.doc.sources=ne(n.sources);else delete chat.doc.sources}}Pt(e)}const go=e=>{if(co()?.open&&B("#j-error")){B("#j-error").textContent=e}else{me(e)}}
;const vo=e=>[...no(),...e&&!no().some(t=>t.id===e)?[ao(e)]:[]].map(t=>'<option value="'+F(t.id)+'"'+(t.id===e?" selected":"")+">"+F(t.name)+"</option>").join("")
;const wo=e=>/^#[\da-f]{6}$/i.test(ao(e).color)?ao(e).color:"#837e78";function bo(e){return e?.parts.length===2?Object.fromEntries(e.parts.map(({date:e,row:t})=>[e,t.id])):null}function ko(e){
if(!e?.planId||e.planDates)return e;let t;for(const n in S.days){for(const a of S.days[n].plan||[]){if(a.id!==e.planId)continue;if(t||!a.spanId||e.taskId&&e.taskId!==a.taskId)return e;t=Rc(n,a)}}
const n=bo(t);return n?{...e,planDates:n}:e}function xo(e,t){return t&&(e.planId===t||e.planDates&&Object.values(e.planDates).includes(t))}function So(e,t,n=new Date){
const a=ko(S.meta.timer),s=Yr(a,t,n),i={};if(e.plan?.length){for(const[e,n]of Object.entries(S.days))if(e!==t&&(n.tl||n.tlShort))i[e]=[...n.tl||[],...n.tlShort||[]];for(const n of e.plan){
if(!n.spanId)continue;const a=Rc(t,n).parts.find(e=>e.date!==t);if(!a)continue;const s=(e,t,a)=>e?.map(e=>e.planId===t&&(!e.taskId||e.taskId===n.taskId)?{...e,planId:a}:e);e={...e,
tl:s(e.tl,a.row.id,n.id),tlShort:s(e.tlShort,a.row.id,n.id)};if(i[a.date])i[a.date]=s(i[a.date],n.id,a.row.id)}if(a?.planId&&e.plan.some(e=>xo(a,e.id))){
for(const{date:e,row:s}of Br(a,n,true))if(e!==t)i[e]=[...i[e]||[],s]}}const r=Lr(t+"T00:00:00"),o=Lr($(t,1)+"T00:00:00");const c=Math.max(0,Math.min(+n,o)-r);const l=Xr(e,No(t,n),s,i,{date:t,
midnight:r,elapsed:c});const d=[...l.categories].sort((e,t)=>t[1]-e[1]).map(([e,t])=>ao(e).name+" · "+zr(Math.round(t*6e4))+(e===s?.cat?s.end==="24:00"?"（已跨日继续）":"（进行中）":""))
;if(typeof Yc!=="undefined"){const e=Yc.facts(t,()=>true,t,true);d.unshift("自然日已记录 "+zr(e.ms)+Yc.explain(e)+(s?" · 进行中另计":""))}
for(const t of e.tlShort||[])d.push("其中短时投入 · "+t.start+"　"+(t.label||ao(t.cat).name)+" · "+zr(Hr(t)));for(const t of e.tl||[])if(Io(t))d.push("其中 "+Eo(t))
;d.push("未记录 · "+zr(Math.round(l.unrecorded*6e4)));return{s:l,lines:d}}function Io(e){return Pr(e)?Wr(e)-Ur(e)-Hr(e):0}function Eo(e){const t=Io(e)
;return e.start+"–"+e.end+" "+(e.label||ao(e.cat).name)+(t?"（当地时钟"+(t>0?"前跳":"回拨")+"）":"")+" · 实际 "+zr(Hr(e))}function Do(e){const t=e.taskId&&Nc().find(t=>t.id===e.taskId);if(e.taskId&&!_c(t)){
const n=typeof Gf!=="undefined"&&Gf.occupies&&!Gf.occupies(e);return(t?.done?"已完成":t?.cancelled?"已取消":"关联已变动")+(n?" · 已释放":"")}if(!e.taskId&&e.detached&&S.meta.timer?.planId!==e.id)return"已保留为独立约定"
;const n=e.spanId?ko(S.meta.timer):S.meta.timer;return n&&(xo(n,e.id)||!n.planId&&n.taskId&&n.taskId===e.taskId&&Hc(t).length===1)?"计时中":""}function Oo(e,t){
const n=t.byPlan.get(e.id)||0,a=jr(e.end)-jr(e.start),s=Do(e);if(!n)return"计划 "+e.start+"–"+e.end+" "+ao(e.cat).name+" "+(e.label||"")+" → 耗时未记录"+(s?" · "+s:"")
;const i=zr(Math.round(n*6e4)),r=n>a?"，超出 "+zr(Math.round((n-a)*6e4)):""
;return"计划 "+e.start+"–"+e.end+" "+ao(e.cat).name+" "+(e.label||"")+" → 实际做了 "+i+"（"+Math.min(100,Math.round(100*n/a))+"%"+r+(s?"，"+s:"")+"）"}function Mo(e,t){const{s:n}=So(e,t)
;return[...[...e.tl||[],...e.tlShort||[]].map(e=>Eo(e)),...(e.plan||[]).map(e=>Oo(e,n))].slice(0,120).map(e=>e.slice(0,300))}function Ao(e,t){
if(!t.tl?.length&&!t.tlShort?.length&&!t.plan?.length&&!Yr(S.meta.timer,e,new Date)){return""}
return'<a class="card journal-link" href="#tl?date='+e+'"><strong>今天的时间</strong><span>'+F(So(t,e).lines.slice(0,3).join("　"))+"</span><b>›</b></a>"}const jo=1.25;const Co=7*60
;const To=e=>mo.earlyDate===e?0:Co;function qo(e,t,n){
const a=t?'<span class="tl-state">'+F(t.split(" · ")[0])+"</span>":lo("tlFromPlan","开始",n+' aria-label="开始 '+F(e.label||ao(e.cat).name)+'"',"tl-inline")
;const chat=e.src?.type==="chat"&&Md?'<a class="tl-chat" href="#chat?id='+encodeURIComponent(e.src.chatId)+'">对话 ↗</a>':"";return a+chat}function Lo(e){
const t=se(xe).plan?.find(t=>t.id===e.dataset.id);if(!t)return;const n=uo("id",t.id)+' data-kind="plan"'
;po('<h2 class="tl-title">'+F(t.label||ao(t.cat).name)+"</h2><p>"+F(t.start+"–"+t.end)+"　"+F(ao(t.cat).name)+'</p><div class="row tl-actions">'+qo(t,Do(t),n)+(t.taskId&&typeof Xf!=="undefined"?Xf.flow.button("detail","日安排",t.taskId):"")+lo("tlEdit","编辑",n)+lo("jClose","关闭")+"</div>")
;const a=co().querySelector(".tl-chat");if(a)a.addEventListener("click",fo)}function No(e,t){const n=K(t);return e<n?1440:e>n?0:jr(G(t))}function _o(e,t=new Date,n=xe){const a=ko(S.meta.timer),s=K(t)
;let i=Yr(a,n,t);if(!i&&a&&Date.parse(a.startISO)<=+t){const e=_r(+t,a.zone);if(e.date===n)i={...a,live:true,start:e.clock,end:e.clock,startISO:t.toISOString(),endISO:t.toISOString(),ms:0}}
const r=(e.tl||[]).filter(Io);const o=(e.tl||[]).filter(e=>!Io(e)),c=e.plan||[];const l=i&&Io(i);if(i&&!l)o.push(i);const d=i?.end==="24:00"
;const u=d?"当日计入 ":i&&Date.parse(i.startISO)>Date.parse(a.startISO)?"今天已计 ":"已持续 "
;const f=i?'<div class="tl-progress"><div class="tl-live-title"><b>'+(d?"已跨日继续":"正在进行")+"</b> "+F(i.label||ao(i.cat).name)+"</div><small>"+i.start+'–<span class="tl-through">'+i.end+'</span><span class="tl-spent" data-prefix="'+u+'" data-since="'+Date.parse(i.startISO)+'" data-until="'+(i.end==="24:00"?Date.parse(i.endISO):"")+'">'+u+zr(i.ms)+"</span></small></div>":""
;const p=(e.tlShort||[]).reduce((e,t)=>e+Hr(t),0);const m=p?'<p class="fine">短时投入合计 '+zr(p)+"，明细见当天小结。</p>":"";const h=r.map(e=>lo("tlEdit",Eo(e),uo("id",e.id)+' data-kind="tl"',"tl-shift")).join("")
;const y=No(n,t);const g=To(n),v=jo,w=e=>(e-g)*v;function b(e,t){const n=e.filter(e=>e.live?Wr(e)>=g*6e4:Wr(e)>g*6e4);return $r(n).map(({r:e,lane:n,a:a,b:s,columns:i})=>{const r=Math.max(g,a)
;const o="top:"+w(r)+"px;height:"+(s-r)*v+"px;left:"+n/i*100+"%;width:"+100/i+"%";if(e.live)return'<div class="tl-live" data-clipped="'+Math.round((r-a)*6e4)+'" style="'+o+'">'+f+"</div>"
;const c=uo("id",e.id)+" "+uo("kind",t);const l=t==="plan",d=l?Do(e):"";const u=e.label||ao(e.cat).name,p=e.start+"–"+e.end;const m=l?qo(e,d,c):""
;const h=lo(l?"tlDetails":"tlEdit",u,c+' aria-label="'+F(u+" "+p+" "+d)+'"',"tl-row-main");const y="<time>"+F(p)+"</time>"
;return'<div class="tl-block '+t+'" '+uo("row",e.id)+' data-hour="'+Math.floor(r/60)+'" style="'+o+";--tint:"+wo(e.cat)+'">'+'<div class="tl-body">'+h+y+"<small>"+zr(Hr(e))+"</small>"+m+"</div></div>"
}).join("")}const k=b(c,"plan"),x=b(o,"tl");const I=Zr([...o,...e.tlShort||[]],g,y);const E=h||l?"":I.map(([e,t])=>{
const n=uo("start",Cr(e))+" "+uo("end",Cr(t))+' data-hour="'+Math.floor(e/60)+'" aria-label="补记 '+Cr(e)+"–"+Cr(t)+' 内的时段" style="top:'+w(e)+"px;height:"+(t-e)*v+'px"'
;return lo("tlGap",t-e<24?"":"＋ 补记",n,t-e<24?"tl-gap tl-tiny":"tl-gap")}).join("");let D="";for(let e=g;e<=1440;e+=60){D+='<time style="top:'+w(e)+'px">'+(e===1440?"次日 00:00":Cr(e))+"</time>"}
const O=n===s&&y>=g?'<div class="tl-now-line" aria-hidden="true" style="top:'+w(y)+'px"></div>':"";const M=[...c,...o].some(e=>jr(e.start)<Co)
;const j=g?"":'<p class="fine">凌晨 4 点前的活动归入 '+$(n,-1)+" 的日计划</p>"
;const C='<div class="tl-columns"><div>'+lo("tlEarly",g?"凌晨":"收起",'aria-label="'+(g?"展开凌晨":"收起凌晨")+'" aria-expanded="'+!g+'"',"tl-early"+(g&&M?" tl-has-early":""))+lo("tlNewPlan","计划 ＋",'aria-label="排计划"',"tl-add")+"</div><div>"+(n<=s?lo("tlNew","实际 ＋",'aria-label="补记时段"',"tl-add"):"<b>实际</b>")+lo("tlNow","现在",'aria-label="回到现在"',"tl-jump")+"</div></div>"
;return j+h+m+(l?f:"")+C+'<div class="tl-chart" data-from="'+g+'" style="height:'+w(1440)+'px"><div class="tl-axis">'+D+"</div>"+'<div class="tl-track tl-plans">'+k+'</div><div class="tl-track tl-actual">'+E+x+"</div>"+O+"</div>"
}let Ro,Po=false;function Ho(e=document){const t=e.querySelector(".tl-chart");if(!t)return null;return t.getBoundingClientRect().top-e.querySelector("#workspace").getBoundingClientRect().top}
function zo(){const e=Ho();Ro=e!==null&&e<0?e-Number(B(".tl-chart").dataset.from)*jo:null}function Bo(e=document){const t=e.querySelector(".tl-chart");if(!t)return
;const n=e.querySelector("#day-shell").offsetHeight+e.querySelector(".tl-columns").offsetHeight+16+60*jo;e.querySelector("#workspace").scrollTop+=Ho(e)+(jr(G(new Date))-Number(t.dataset.from))*jo-n}
function Fo(e){Vo();const t=B(".tl-board");if(!t)return;yc=K(new Date);gc=Xs();const{samePage:n,reading:a}=e.detail;const s=Po;Po=false;const i=Ro;if(!a||n)requestAnimationFrame(()=>{
if(B(".tl-board")!==t)return;if(s)Bo();else if(n&&i!==null)B("#workspace").scrollTop+=Ho()-Number(B(".tl-chart").dataset.from)*jo-i})}function Jo(){const e=B(".tl-plans");if(!e||e.onpointerdown)return
;const t=B(".tl-actual");const n=Number(e.closest(".tl-chart").dataset.from);let a=null;t.addEventListener("touchstart",e=>{a=e.touches[0].clientY},{passive:true});t.onpointerdown=e=>{
if(e.pointerType!=="touch")a=null};t.onclick=t=>{const s=t.target.closest(".tl-gap"),i=a??t.clientY;a=null;if(!s)return;const r=s.getBoundingClientRect();if(t.detail&&(i<r.top||i>=r.bottom)){
t.stopPropagation();return}s.dataset.minute=t.detail?n+Math.round((i-e.getBoundingClientRect().top)/jo):jr(s.dataset.start)};let s=null;e.onpointerdown=t=>{
s=t.isPrimary&&t.button===0&&t.target===e?[t.clientX,t.clientY,B("#workspace").scrollTop]:null};e.onpointermove=e=>{if(s&&Math.hypot(e.clientX-s[0],e.clientY-s[1])>8)s=null};e.onpointercancel=()=>{
s=null};e.onclick=t=>{if(t.target!==e||!s||Math.abs(B("#workspace").scrollTop-s[2])>3)return;s=null;const a=t.clientY-e.getBoundingClientRect().top;if(a>=0&&a<(1440-n)*jo)tc("plan",{
start:Cr(Math.min(1439,n+Math.round(a/jo)))})}}function Uo(e){
return Array.from(document.querySelectorAll(".tl-chart .tl-mark,.tl-chart .tl-tiny")).filter(t=>t.dataset.hour===e).sort((e,t)=>e.offsetTop-t.offsetTop)}function Wo(e){const t=e.dataset.hour,n=Uo(t)
;if(!n.length)return;const a=n.map(e=>{if(e.classList.contains("tl-gap")){const{start:t,end:n}=e.dataset
;return'<div class="tl-entry tl-missing">'+lo("tlGap",t+"–"+n+"　补记空档 ›",uo("start",t)+" "+uo("end",n),"tl-inline")+"</div>"}const t=e.querySelector(".tl-row-main"),n=e.querySelector("time")
;const a=Array.from(e.querySelectorAll(".tl-inline,.tl-state,.tl-chat"),e=>e.outerHTML).join("")
;return'<div class="tl-entry"><div>'+n.outerHTML+" · "+(e.classList.contains("plan")?"计划":"实际")+t.outerHTML+"</div>"+a+"</div>"});po("<h2>"+J(t)+":00 附近的时段</h2>"+a.join("")+lo("jClose","关闭"))
;co().querySelector(".tl-row-main,.tl-inline")?.focus({preventScroll:true})}let Ko;function Vo(e=document){const t=e===document;if(t)Ko?.disconnect();const n=e.querySelector(".tl-board");if(!n)return
;if(t)Jo();const a=e.querySelector("#day-shell"),s=n.querySelector(".tl-axis");function i(e){const t=e.clientHeight,n=e.clientWidth;const a=parseFloat(getComputedStyle(e).fontSize);const s=n/a,i=t/a
;const r=e.querySelector(".tl-state");const o=r?Math.max(3,r.textContent.length):2.5;const c=s<o+4.5;const l=e.querySelector(".tl-chat");const d=l&&!c&&i>=9.2&&s>=8;return{block:e,
body:e.firstElementChild,height:t,width:n,h:i,w:s,compact:c,link:d}}function r({block:e,height:t,h:n,w:a,compact:s,link:i}){e.classList.toggle("tl-mark",t<32||n<1.8||a<2.1)
;e.classList.toggle("tl-compact",s);e.classList.toggle("tl-timespan",n>=4.6&&a>=7.1);e.classList.toggle("tl-long",n>=6.4&&a>=7.1);e.classList.toggle("tl-wrap",s?n>=3.1:n>=(i?10.2:7.6))
;e.classList.toggle("tl-source",!!i)}function o(){n.style.setProperty("--tl-head",a.offsetHeight+"px");const e=Array.from(n.querySelectorAll(".tl-block"),i);e.forEach(r)
;const t=e.filter(({body:e,width:t,height:n})=>e.scrollWidth>t+1||e.scrollHeight>n);for(const{block:e}of t){e.classList.remove("tl-source","tl-long","tl-timespan");e.classList.add("tl-compact")}
t.filter(({body:e,height:t})=>e.scrollHeight>t).forEach(({block:e})=>e.classList.remove("tl-wrap"));const o=new Map;n.querySelectorAll(".tl-mark,.tl-tiny").forEach(e=>{const t=e.dataset.hour
;o.set(t,(o.get(t)||0)+1)});s.querySelectorAll(".tl-near").forEach(e=>{if(!o.has(e.dataset.hour))e.remove()});for(const[e,t]of o){let n=s.querySelector('[data-hour="'+e+'"]');if(!n){
n=document.createElement("button");n.type="button";n.className="tl-near";n.dataset.act="tlHour";n.dataset.hour=e;n.style.top=(Number(e)*60+14-Number(s.parentElement.dataset.from))*jo+"px";s.append(n)}
n.textContent=t+"项";n.setAttribute("aria-label",J(e)+"点的短时段与空档，共"+t+"项")}}o();if(!t)return;Ko=new ResizeObserver(o);for(const e of[a,n.querySelector(".tl-chart")])Ko.observe(e)}function Yo(e,t=xe){
const{s:n,lines:a}=So(e,t)
;return"<h2>当天小结</h2>"+a.map(e=>"<p>"+F(e)+"</p>").join("")+(e.plan||[]).map(e=>"<p>"+F(Oo(e,n))+"</p>").join("")+(e.plan?.length?"<strong>计划 "+Tr(n.planned)+"，关联投入（各段至多计计划时长） "+zr(Math.round(n.completed*6e4))+"</strong>":"")
}function $o(e=xe){if(typeof Xf!=="undefined"&&Xf.flow)return Xf.flow.calendar(e,Xo);return Xo(e)}function Zo(e){const t=e?ao(e.cat).name:"现在在做什么？"
;const n=e?[e.label,e.actionStep!==e.label&&e.actionStep].filter(Boolean).join(" · "):""
;const a='<button type="button" class="tl-pick" data-act="tlChoose" aria-haspopup="dialog"'+(e?' style="--dot:'+wo(e.cat)+'" aria-label="切换活动，当前'+F(t)+'"':"")+">"+"<span>"+F(t)+"</span>"+(e?'<small class="tl-elapsed">'+mc()+"</small>":"")+"</button>"
;return'<section id="tl-now"><div class="tl-quick">'+a+(e?lo("tlStop","结束","","tl-stop"):"")+"</div>"+(n?'<p class="fine">'+F(n)+"</p>":"")+(e?rc(e):"")+"</section>"}function Go(){
const e=S.meta.timer,t=no();const n=t.map(e=>lo("tlStart",e.name,uo("cat",e.id)+' style="--dot:'+wo(e.id)+'"',"tl-cat")).join("")
;po('<div class="tl-chooser"><header><h2>'+(e?"切换活动":"现在在做什么？")+"</h2>"+lo("jClose","关闭","","linkbtn")+"</header>"+(t.length?'<div class="tl-cats">'+n+'</div><input id="tl-quick-note" maxlength="160" aria-label="新活动备注" placeholder="备注（选填）">':"")+"<footer>"+lo("tlCategories","管理类别","","linkbtn")+(e?lo("tlRenameTimer","修改当前备注","","linkbtn"):"")+"</footer>"+'<p id="j-error" role="alert"></p></div>')
}function Xo(e){const t=new Date,n=se(e),a=S.meta.timer
;return'<div class="tl-page">'+(e===K(t)||a?Zo(a):"")+'<section class="card tl-board" aria-label="时间线">'+_o(n,t,e)+"</section>"+'<section class="card" id="tl-summary">'+Yo(n,e)+"</section></div>"}
function Qo(e,t,n){
return"<label>"+t+'<span class="tl-times">'+lo("tlStep","−5",uo("field",e)+' data-delta="-5"')+oo('id="tl-'+e+'"',e==="start"?"开始时间":"结束时间",n)+lo("tlStep","+5",uo("field",e)+' data-delta="5"')+"</span></label>"
}function ec(e,t){const n=se(e),a=Yr(S.meta.timer,e,t);const s=[...n.tl||[],...n.tlShort||[]];if(a)s.push(a);const i=Zr(s,0,No(e,t));if(!i.length)return null;const[r,o]=i[i.length-1],c=To(e);return{
start:Cr(Math.max(r,o-30,o>c?c:0)),end:Cr(o)}}function tc(e,t={},n=xe){if(e==="tl"&&!t.start){t=ec(n,new Date);if(!t)return me("这一天还没有可补记的完整分钟。")}const a=e==="plan"&&t.id?Rc(n,t):null
;if(a)t=a.parts[0].row;const s=a?.date||n,i=t.start||Cr(Math.min(1410,jr(G(new Date)))),r=a?.end||t.end||Cr(Math.min(1440,jr(i)+30))
;const o=e==="plan"?'<label>安排方式<select id="tl-flex"><option value="fixed">固定安排</option><option value="flexible"'+(t.flex===true?" selected":"")+">可以调整</option></select></label>":""
;po("<h2>"+(t.id?"编辑":e==="tl"?"补记":"新增")+(e==="tl"?"实际时段":"计划")+'</h2><label>类别<select id="tl-cat">'+vo(t.cat||no()[0]?.id)+'</select></label><label>备注<input id="tl-label" maxlength="160" value="'+F(t.label||"")+'"></label>'+Qo("start","开始",i)+Qo("end","结束（00:00 表示午夜）",r)+o+(typeof Xf!=="undefined"?Xf.flow.links(e,s,t,i):"")+'<p id="j-error" role="status"></p><div class="row">'+lo("tlSave","保存","","btn")+(t.id?lo("tlDelete","删除"):"")+lo("jClose","取消")+"</div>")
;mo.editor={base:S.meta.planning,opened:typeof Y==="function"?Y()+" "+K(new Date):"",span:a,date:s,kind:e,row:t};if(typeof Xf!=="undefined")Xf.flow.bindLinks()}async function nc(){
const{date:e,kind:t,row:n}=mo.editor,a=B("#tl-cat").value,s=B("#tl-start").value,i=B("#tl-end").value==="00:00"?"24:00":B("#tl-end").value;const r=t==="tl"&&Pr(n)
;const o=t==="tl"&&s===n.start&&(i===n.end||i==="24:00"&&n.end==="00:00");if(!a||!Number.isFinite(jr(s)+jr(i))||s===i&&!o||s==="00:00"&&i==="24:00"&&t==="plan"&&n.taskId){return go("请填写类别和两个不同的时间。")}
const c={...n,id:n.id||te(),cat:a,start:s,end:i,label:B("#tl-label").value.trim(),src:n.src||"manual"};if(B("#tl-link")&&typeof Xf!=="undefined"){const e=await Xf.flow.linkValue(c,mo.editor)
;if(e!==undefined)return e}if(t==="plan"){c.flex=B("#tl-flex")?B("#tl-flex").value==="flexible":n.flex===true;const t=Nc().find(e=>e.id===n.taskId);if(t&&c.taskId)return ac([],Bc(t,c,true))
;const a=mo.editor.span?.parts||[];if(i<s)c.spanId=n.spanId||te();else delete c.spanId;const r=[];const o=[{...c,end:i<s?"24:00":i}];if(i<s)o.push({...c,id:a[1]?.row.id||te(),start:"00:00"})
;for(let t=0;t<Math.max(o.length,a.length);t++){const n=$(e,t),s=se(n);s.plan=(s.plan||[]).filter(e=>e.id!==a[t]?.row.id);if(o[t])s.plan.push(o[t]);r.push(["days",n,s])}return ac([],r)}if(o){
c.end=n.end;return ac([{date:e,kind:t,row:c}],[])}if(r||n.ms!==undefined){for(const e of["startISO","endISO","ms","zone","offsetMs","precision"])delete c[e];c.src="manual"}if(i<s){return ac([{date:e,
kind:t,row:{...c,end:"24:00"}},{date:$(e,1),kind:t,row:{...c,id:te(),start:"00:00"}}],[])}return ac([{date:e,kind:t,row:c}],[])}async function ac(e,t,n,a=false,s,i=[],r=[]){
const o=e.some(e=>e.kind!=="plan")&&!t.some(([e,t])=>e==="meta"&&t==="timer");if(o){const t=S.meta.timer,n=new Date,a=K(n);const s=jr(G(n))*6e4+n.getSeconds()*1e3+n.getMilliseconds()
;i=[...i,["meta","timer",t]];for(const{date:i,kind:r,row:o}of e){if(r==="plan")continue;const e=Pr(o)?Date.parse(o.endISO)>+n:i>a||i===a&&Wr(o)>s;if(e){
go("实际时段不能包含未来时间。请将结束时间调整到当前时间（"+a+" "+G(n)+"）或更早。");return false}if(!t)continue;const c=Yr(t,i,n);if(!c)continue;const l=t.label||ao(t.cat).name;const d=(e,t)=>{
const n=new Date(t),a=n.getSeconds(),s=n.getMilliseconds();return a||s?e+":"+J(a)+(s?"."+String(s).padStart(3,"0"):""):e};const u=i+" "+d(c.start,c.startISO)+"–"+d(c.end,c.endISO);let f;try{
f=Vr([c],o).conflicts}catch(e){throw Error("「"+l+"」"+u+"："+e.message)}if(f){go("与正在计时的「"+l+"」重叠（"+u+"）。请调整时间，或取消后先处理计时。");return false}}}const c=new Map,l=[];for(const{date:t,kind:n,row:s}of e){
const e=c.get(t)||se(t);c.set(t,e);const i=e[n]||[];if(n==="plan"){e.plan=i.filter(e=>e.id!==s.id).concat(s)}else{const t=(e.tlShort||[]).filter(e=>!e.end&&!Pr(e))
;const n=(e.tlShort||[]).filter(e=>e.end||Pr(e));const i=Vr([...e.tl||[],...n],s,a);if(i.conflicts)l.push(...i.conflicts);else{const n=i.rows.filter(e=>!Fr(e));const a=[...t,...i.rows.filter(Fr)]
;if(e.tl||n.length)e.tl=n;if(e.tlShort||a.length)e.tlShort=a}}}if(l.length){mo.gaps=()=>{const a=[];for(const t of e){const e=se(t.date);let n=[t.row];for(const a of[...e.tl||[],...e.tlShort||[]]){
if(!a.end||t.row.id===a.id)continue;n=n.flatMap(e=>Vr([e],a,true).rows.filter(e=>e.id!==a.id))}for(const e of n)a.push({...t,row:e})}if(!a.length)return go("没有未覆盖的区间，请取消后核对原记录")
;return ac(a,t,n,false,s,i,r)};const a=S.meta.timer;const d=[...t,...[...c.keys()].map(e=>["days",e])].map(([e,t])=>[e,t,S[e][t]]);mo.crop=()=>{
if(t.some(([e,t])=>e==="meta"&&t==="timer")&&a!==S.meta.timer){fo();throw Error("计时已改变，请重新确认。")}if(d.some(([e,t,n])=>S[e][t]!==n)){fo();throw Error("记录已经改变，请重新核对重叠时段。")}return ac(e,t,n,true,s,i,r)}
;po("<h2>实际时段重叠</h2><p>"+l.map(e=>F(e.start+"–"+e.end+" "+ao(e.cat).name+" "+e.label)).join("<br>")+'</p><p id="j-error" role="alert"></p>'+(o?lo("tlGapsOnly","只补未覆盖区间"):"")+lo("tlCrop","裁剪相邻时段","","btn")+" "+lo("jClose","取消"))
;return false}const d=t.filter(([e,t,n])=>{if(e!=="days"||!c.has(t))return true;const a=se(t);if(!n||JSON.stringify({...n,plan:null})!==JSON.stringify({...a,plan:null
}))throw Error("同一天存在两份实际记录更改，请重新确认");c.get(t).plan=n.plan;return false});await yo([...c].map(([e,t])=>["days",e,t]).concat(d),i,r);fo();render(true);s?.();if(Us()){return true}const u=B("#tl-now")
;if(n&&u){const e=u.getBoundingClientRect();u.animate([{transform:"translate("+(n.x-e.x)+"px,"+(n.y-e.y)+"px) scale(.35)",opacity:.3},{transform:"none",opacity:1}],{duration:220})}
for(const{row:t}of e){document.querySelector('[data-row="'+CSS.escape(t.id)+'"]')?.animate([{transform:"scaleY(.1)",opacity:0},{transform:"scaleY(1)",opacity:1}],{duration:220})}return true}
function sc(e,t=Date.now()){if(!e)return false;const n=Date.parse(e.startISO),a=(+t-n)/36e5;return a>=12||a>=6&&typeof Y==="function"&&Y(new Date(n))!==Y(new Date(t))}function ic(e,t){
const n=e=>K(new Date(e))+" "+G(new Date(e));const a=[];let s=e;while(s<t){const e=Y(new Date(s)),n=Math.min(t,Lr($(e,1)+"T04:00"));if(!(n>s))break;a.push(e+" 记入 "+zr(n-s));s=n}
return n(e)+" 至 "+n(t)+" · 共 "+zr(t-e)+"\n"+a.join("，")}function rc(e){return sc(e)?"<p>本次计时较长，请核对时长。"+lo("tlReview","修改开始或结束时间")+"</p>":""}function oc(){const e=S.meta.timer;if(!e)return
;const t=new Date(e.startISO),n=new Date;const a=e=>K(e)+"T"+G(e)+":"+String(e.getSeconds()).padStart(2,"0")+"."+String(e.getMilliseconds()).padStart(3,"0")
;po("<h2>核对实际投入</h2><p>"+F(e.label||"当前计时")+" · 原起点 "+F(a(t))+"</p>"+'<label>实际开始<input type="datetime-local" step="0.001" id="real-start" value="'+a(t)+'"></label>'+'<label>实际结束<input type="datetime-local" step="0.001" id="real-end" value="'+a(n)+'"></label>'+'<p id="real-total"></p><p id="j-error" role="alert"></p>'+lo("tlReviewSave","确认并结束","","btn")+" "+lo("jClose","继续计时"))
;const s=()=>{const e=(e,t)=>{const n=B(e).value;return Date.parse(n+"Z")===Date.parse(a(t)+"Z")?+t:Lr(n)};const s=e("#real-start",t),i=e("#real-end",n)
;const r=!(s<i)?"结束必须晚于开始":i>Date.now()?"结束时间不能晚于现在":"";B("#real-total").textContent=r||ic(s,i);return{a:s,b:i,error:r}};B("#real-start").oninput=B("#real-end").oninput=s;s();mo.saveReview=()=>{
if(e!==S.meta.timer)throw Error("计时已改变，请重新核对");const{a:t,b:n,error:a}=s();if(a)throw Error(a);const i=Br({...ko(e),startISO:new Date(t).toISOString()},new Date(n)).map(e=>({...e,
kind:Fr(e.row)?"tlShort":"tl"}));for(const{date:e,row:a}of i){const a=S.days[e];for(const s of[...a?.tl||[],...a?.tlShort||[]]){if(!s.end&&!Pr(s))continue
;const a=Pr(s)?Date.parse(s.startISO):Lr(e+"T"+s.start)+(s.offsetMs||0);if(a<n&&a+Hr(s)>t)throw Error("与 "+e+" "+s.start+" 的实际记录重叠，请调整起止时间。原计时未变")}}
return ac(i,[["meta","timer",undefined]],null,false,()=>{mo.saveReview=null})}}async function cc(e,t="",n,a,s=new Date,i,r,o=[],c="",l=false,d=""){const u=S.meta.timer
;if(!Number.isFinite(+s)||u&&!(+s>=Date.parse(u.startISO))){go("结束时间早于开始时间或日期异常，请检查设备时钟。原计时已保留。");return false}if(!u&&!e)return false;let f=null,p;if(e&&n){for(const[e,t]of Object.entries(S.days)){
f=t.plan?.find(e=>e.id===n);if(f){p=e;break}}if(!f||f.taskId&&i&&f.taskId!==i)throw Error("时段关联已改变，请重新选择。");if(f.taskId)i=f.taskId}const m=e&&i&&Uc(i,o);const h=ko(u)
;if(e&&u&&(i&&u.taskId===i||xo(h,n)))return false;if(e&&u&&!l){if(m)return Kc(m,false,{rows:o,label:t,afterCommit:r,step:c,planId:n});mo.switchFree={current:u,cat:e,label:t,planId:n,origin:a,
selected:f}
;po("<h2>正在计时</h2><p>"+F(u.label||ao(u.cat).name)+"</p>"+"<p>结束这段计时，开始「"+F(t||ao(e).name)+'」？</p><p id="j-error" role="alert"></p>'+lo("tlSwitchFree","结束计时并切换","","btn")+" "+lo("jClose","继续当前计时"))
;return false}const y=m&&f&&Rc(p,f);const g=y||f&&Rc(p,f);const v=bo(g)
;if(u&&typeof Yc!=="undefined"&&sc(u,s)&&!await Mr("核对时长 · "+ic(Date.parse(u.startISO),+s)+"\n确定表示一直做到该时刻。取消将继续计时，可在核对时长中修改。"))return false;const w=u?Br(h,s).map(e=>({...e,
kind:Fr(e.row)?"tlShort":"tl"})):[];const b=e?{cat:e,label:t,...d?{actualPlace:d}:{},startISO:s.toISOString(),zone:qr(),...m?{taskId:i,actionStep:c||Wc(m,y)}:{},...v?{planDates:v}:{},...n?{planId:n
}:{}}:undefined;const k=(g?.parts||[]).map(({date:e})=>["days",e,S.days[e]]);return ac(w,[...o,["meta","timer",b]],a,false,r,k)}function lc(){const e=S.meta.timer
;if(!ve||!e||mo.asked===e.startISO||Date.now()-Date.parse(e.startISO)<=16*36e5||co().open){return}mo.asked=e.startISO
;po("<h2>还在做「"+F(ao(e.cat).name)+"」吗？</h2>"+lo("tlEndAt","在某个时间结束")+" "+lo("jClose","继续"))}function dc(){
po("<h2>管理类别</h2>"+no().map(e=>'<div class="row"><b>'+F(e.name)+"</b>"+lo("tlCategoryEdit","编辑",uo("cat",e.id),"linkbtn")+"</div>").join("")+lo("tlCategoryEdit","添加类别")+" "+lo("jClose","完成"))}
function uc(e){const t=no().find(t=>t.id===e)
;po("<h2>"+(t?"编辑类别":"添加类别")+'</h2><label>名称<input id="tl-name" maxlength="30" value="'+F(t?.name||"")+'"></label><label>颜色<input type="color" id="tl-color" value="'+wo(e)+'"></label><p id="j-error"></p>'+lo("tlCategorySave","保存",uo("cat",e||""))+" "+(t?lo("tlCategoryDelete","删除",uo("cat",e)):"")+" "+lo("jClose","取消"))
}function fc(e,t){
po("<h2>"+F(ao(e).name)+'</h2><label>备注<input id="tl-note" maxlength="160" value="'+F(t?S.meta.timer.label:"")+'"></label>'+lo(t?"tlNoteSave":"tlNoteStart",t?"保存":"开始",uo("cat",e))+" "+lo("jClose","取消"))
;B("#tl-note").focus()}const pc={tlDetails:Lo,tlChoose:Go,tlEarly(){mo.earlyDate=To(xe)?xe:null;B("#workspace").scrollTop=0;render(true)},tlHour:Wo,tlNow(){const e=new Date,t=K(e)
;const n=jr(G(e))<To(t);if(n)mo.earlyDate=t;if(xe===t&&!n)return Bo();Po=true;if(xe===t)render(true);else $s(t)},jClose:fo,tlCategories:dc,tlCategoryEdit:e=>uc(e.dataset.cat),async tlCategorySave(e){
const t=e.dataset.cat||te(),n=B("#tl-name").value.trim(),a=B("#tl-color").value;if(!n||no().some(e=>e.id!==t&&e.name===n)){return go("请填写不重复的类别名称。")}const s=no().slice(),i=s.findIndex(e=>e.id===t)
;s.splice(i<0?s.length:i,i<0?0:1,{id:t,name:n,color:a});await yo([["meta","tlcats",s]]);dc()},async tlCategoryDelete(e){await yo([["meta","tlcats",no().filter(t=>t.id!==e.dataset.cat)]]);dc()},
tlStart:e=>cc(e.dataset.cat,B("#tl-quick-note")?.value.trim()||"",null,e.getBoundingClientRect()),tlRenameTimer:()=>fc(S.meta.timer.cat,true),async tlNoteSave(){await yo([["meta","timer",{
...S.meta.timer,label:B("#tl-note").value.trim()}]]);fo()},tlNoteStart:e=>cc(e.dataset.cat,B("#tl-note").value.trim()),tlReview:oc,tlReviewSave:()=>mo.saveReview?.(),tlStop:()=>cc(null),tlEndAt(){
po('<h2>在某个时间结束</h2><label>日期<input id="tl-end-day" readonly role="button" data-schedule="date" aria-haspopup="dialog" aria-label="结束日期" value="'+K(new Date)+'"></label><label>时间'+oo('id="tl-end-at"',"结束时间",G(new Date))+'</label><p id="j-error"></p>'+lo("tlEndAtSave","结束")+" "+lo("jClose","继续"))
},tlEndAtSave(){const e=new Date(Lr(B("#tl-end-day").value+"T"+B("#tl-end-at").value));if(!Number.isFinite(+e)||e>new Date){return go("请选择已经过去的时间。")}return cc(null,"",null,null,e)},
tlEdit:e=>tc(e.dataset.kind,se(xe)[e.dataset.kind].find(t=>t.id===e.dataset.id)),tlNewPlan:()=>tc("plan"),tlNew:()=>tc("tl"),tlGap(e){const t=jr(e.dataset.start),n=jr(e.dataset.end)
;const a=Math.max(t,Math.min(n-1,Number(e.dataset.minute)||t));const s=Gr(t,n,a,se(xe).plan||[]);tc("tl",s)},async tlFromPlan(e){const t=se(xe).plan?.find(t=>t.id===e.dataset.id)
;if(!t)throw Error("时段已改变，请重新选择。");if(t.taskId){const e=Uc(t.taskId);if(typeof Xf!=="undefined"&&Xf.flow&&e.day!==Y())return Xf.flow.otherDay(e);return Kc(e,false,{label:t.label,planId:t.id,
actualPlace:typeof Xf!=="undefined"?await(Xf.flow?.actualPlace()):""})}return cc(t.cat,t.label,t.id,e.getBoundingClientRect())},tlSwitchFree(){const e=mo.switchFree
;if(!e||e.current!==S.meta.timer)throw Error("原计时已改变，请重新确认。");if(e.selected&&!Object.values(S.days).some(t=>t.plan?.includes(e.selected)))throw Error("时段已改变，请重新选择。")
;return cc(e.cat,e.label,e.planId,e.origin,new Date,null,null,[],"",true)},tlStep(e){const t=B("#tl-"+e.dataset.field),n=e.dataset.field==="end"&&t.value==="00:00"?1440:jr(t.value)
;t.value=Cr(Math.max(0,Math.min(e.dataset.field==="end"?1440:1439,n+Number(e.dataset.delta)))%1440)},tlSave:nc,tlCrop:()=>mo.crop(),tlGapsOnly:()=>mo.gaps(),async tlDelete(){
const{date:e,kind:t,row:n}=mo.editor,a=se(e);if(mo.editor.base!==S.meta.planning)throw Error("计划已变更，请重新打开时段");if(t==="plan"){const a=mo.editor.span.parts.map(e=>({...e,kind:t}))
;const s=a.map(({date:e,row:t})=>{const n=se(e);n.plan=n.plan.filter(e=>e.id!==t.id);return["days",e,n]});await yo(s);fo();ho("已删除时段",()=>{const t=n.taskId&&Nc().find(e=>e.id===n.taskId)
;if(n.taskId&&(!t||qc(t.day,n.start)!==e))throw Error("任务已调整，请在计划页面重新关联。");return ac(a,[])});return}if(!await Mr(e+" "+n.start+"–"+n.end+" "+(n.label||"")+" 将从实际投入中扣除。已确认的交付不变。","删除这段投入",true))return
;a[t]=a[t].filter(e=>e.id!==n.id);await yo([["days",e,a]]);fo();ho("已删除时段",()=>ac([{date:e,kind:t,row:n}],[]))}};function mc(e=Date.now()){
const t=S.meta.timer?Math.max(0,Math.floor((e-Date.parse(S.meta.timer.startISO))/1e3)):0;return J(Math.floor(t/3600))+":"+J(Math.floor(t/60)%60)+":"+J(t%60)}let hc=Math.floor(Date.now()/6e4),yc,gc
;function vc(e=false){if(document.hidden||!S.meta.timer&&ke!=="tl")return;const t=Math.floor(Date.now()/6e4),n=B(".tl-elapsed"),a=S.meta.timer;if(n){
if(n.firstChild?.nodeType===3)n.firstChild.nodeValue=mc();else n.textContent=mc()}if(n&&a&&ke==="tl"){const e=B(".tl-spent");if(e&&!e.dataset.until){
const t=Math.max(0,Date.now()-Number(e.dataset.since));e.textContent=e.dataset.prefix+zr(t);const n=B(".tl-live");if(n)n.style.height=Math.max(0,t-Number(n.dataset.clipped))/6e4*jo+"px"}}
if(!e&&(t===hc||document.body?.classList.contains("page-sliding")))return;hc=t;if(ke==="review"&&a&&!Se&&!document.activeElement?.matches("textarea,input")){
const e=document.querySelector('.journal-link[href^="#tl?date="] span');if(e)e.textContent=So(se(xe),xe).lines.slice(0,3).join("　")}if(ke==="tl"&&B(".tl-board")){const e=K(new Date)
;if(e!==yc&&!co().open){if(xe===yc&&!new URLSearchParams(location.hash.split("?")[1]).has("date")){xe=e;mo.earlyDate=null}render(true);return}if(gc!==Xs()||e!==yc){gc=Xs();oi()}
if(typeof Yc==="undefined")lc();else if(a&&sc(a)&&!B("#tl-now [data-act=tlReview]"))B("#tl-now")?.insertAdjacentHTML("beforeend",rc(a));const t=se(xe),n=B(".tl-board");const s=document.activeElement
;const i=n.contains(s)?s.dataset:null;n.innerHTML=_o(t);Vo();B("#tl-summary").innerHTML=Yo(t)
;if(i)Array.from(n.querySelectorAll("[data-act]")).find(e=>e.getClientRects().length&&["act","id","start","kind","hour"].every(t=>e.dataset[t]===i[t]))?.focus({preventScroll:true})}}
setInterval(vc,1e3);const wc={doc:null,dirty:false,timer:null,q:"",menu:false,error:""};const bc=e=>"memo:"+e
;const kc=()=>Object.entries(S.meta).filter(([e,t])=>e.startsWith("memo:")&&t&&typeof t.text==="string").map(([,e])=>e);const xc=(e,t)=>String(t.updated).localeCompare(String(e.updated))
;const Sc=e=>e.text.trim().split(/\r?\n/)[0];function Ic(){const e=kc().sort(xc)
;return'<a class="card journal-link" href="#memo"><strong>备忘录</strong><span>'+e.length+" 条"+(e.length?" · "+F(Sc(e[0])):"")+"</span><b>›</b></a>"}function Ec(){
const e=wc.q.trim().toLocaleLowerCase(),t=kc().filter(t=>t.text.toLocaleLowerCase().includes(e)).sort((e,t)=>Number(t.pinned)-Number(e.pinned)||xc(e,t))
;return t.map(e=>'<a class="memo-item" href="#memo?id='+encodeURIComponent(e.id)+'"><strong>'+(e.pinned?"<small>置顶</small> ":"")+F(Sc(e))+"</strong><span>"+F((e.text.trim().split(/\r?\n/)[1]||"").slice(0,90))+"</span><time>"+F(new Date(e.updated).toLocaleString("zh-CN",{
timeZone:globalThis.StreamZone?.selected||undefined,month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit"}))+"</time></a>").join("")||'<p class="fine">'+(e?"没有匹配的备忘。":"还没有备忘。")+"</p>"}
function Dc(e){const t=(new Date).toISOString();return{id:e,text:"",pinned:false,created:t,updated:t,items:[],due:null,remind:null}}function Oc(){
const e=new URLSearchParams(location.hash.split("?")[1]).get("id");if(!e){
return'<section class="card"><div class="memo-head"><h1>备忘录</h1>'+lo("memoNew","新建")+'</div><input id="memo-search" type="search" aria-label="搜索备忘全文" placeholder="搜索全文" value="'+F(wc.q)+'"><div id="memo-list">'+Ec()+"</div></section>"
}if(wc.doc?.id!==e){wc.doc=ne(S.meta[bc(e)])||Dc(e);wc.dirty=false;wc.error="";wc.menu=false}const t=wc.doc
;return'<section class="memo-editor"><header class="memo-head"><a href="#memo">‹ 备忘录</a><a class="home-link" href="#home" aria-label="回到今天">今天</a><span class="fine" id="memo-status">'+F(wc.error)+"</span>"+lo("memoMenu","⋯",'aria-label="备忘菜单"')+"</header>"+(wc.menu?'<div class="row memo-menu">'+lo("memoPin",t.pinned?"取消置顶":"置顶")+lo("memoDelete","删除")+"</div>":"")+'<textarea id="memo-text" aria-label="备忘正文" placeholder="第一行写标题">'+F(t.text)+"</textarea></section>"
}function Mc(){const e=B("#memo-text");if(e){e.style.height="auto";e.style.height=Math.max(e.scrollHeight,window.innerHeight*.6)+"px"}}async function Ac(){clearTimeout(wc.timer);const e=wc.doc
;if(!e||!wc.dirty){return}const t=ne(e);wc.dirty=false;try{if(t.text.trim()){await yo([["meta",bc(t.id),t]])}else if(S.meta[bc(t.id)]){await yo([["meta",bc(t.id)]])}
if(e===wc.doc&&!wc.dirty&&B("#memo-status")){wc.error="";B("#memo-status").textContent="";B("#memo-text").dataset.saved="true"}}catch{if(e===wc.doc){wc.dirty=true;wc.error="保存失败，请重试"}
throw Error("备忘保存失败。请保留页面。")}finally{Ve()}}async function jc(){const e=ne(wc.doc);clearTimeout(wc.timer);wc.dirty=false;if(S.meta[bc(e.id)]){await yo([["meta",bc(e.id)]])}Ve();wc.doc=null
;location.hash="#memo";if(e.text.trim()){ho("已删除备忘",()=>yo([["meta",bc(e.id),e]]))}}const Cc={memoNew(){location.hash="#memo?id="+te()},memoMenu(){wc.menu=!wc.menu;render(true)},async memoPin(){
wc.doc.pinned=!wc.doc.pinned;wc.doc.updated=(new Date).toISOString();wc.dirty=true;wc.menu=false;await Ac();render(true)},memoDelete:jc};document.addEventListener("input",e=>{
if(e.target.id==="memo-search"){wc.q=e.target.value;B("#memo-list").innerHTML=Ec()}if(e.target.id==="memo-text"){wc.doc.text=e.target.value;wc.doc.updated=(new Date).toISOString();wc.dirty=true;Ve()
;wc.error="";Mc();B("#memo-status").textContent="";delete e.target.dataset.saved;clearTimeout(wc.timer);wc.timer=setTimeout(()=>Ac().catch(e=>me(e.message)),1e3)}})
;window.addEventListener("pagehide",()=>Ac().catch(e=>me(e.message)));document.addEventListener("visibilitychange",()=>{if(document.hidden){Ac().catch(e=>me(e.message))}})
;const Tc=()=>(no().find(e=>e.name==="杂事")||no()[0])?.id||"c9";const qc=(e,t)=>t<"04:00"?$(e,1):e;const Lc=e=>S.days[e]?.plan||[];const Nc=()=>S.meta.planning?.tasks||[]
;const _c=e=>!!e?.id&&!e.done&&!e.cancelled&&!e.held&&!e.forward;function Rc(e,t){const n=[{date:e,row:t}];if(t.spanId){const a=$(e,t.start==="00:00"?-1:1);const s=e=>e.spanId===t.spanId
;const[i,r]=Lc(a).filter(s);if(i&&!r&&i.id&&i.id!==t.id&&i.taskId===t.taskId&&Lc(e).filter(s).length===1){if(t.start==="00:00"&&i.end==="24:00")n.unshift({date:a,row:i
});else if(t.end==="24:00"&&i.start==="00:00")n.push({date:a,row:i})}}const a=n[0],s=n[n.length-1].row;return{...a.row,date:a.date,end:s.end==="24:00"?"00:00":s.end,
minutes:n.reduce((e,{row:t})=>e+jr(t.end)-jr(t.start),0),parts:n}}function Pc(e,t=""){const n=[];for(const a of[e,$(e,1)]){for(const s of Lc(a)){if(s.taskId&&s.taskId!==t||qc(e,s.start)!==a)continue
;const i=Rc(a,s);if(s.id===i.id)n.push(i)}}return n.sort((e,t)=>(e.date+e.start).localeCompare(t.date+t.start))}function Hc(e){if(!e?.id)return[];const t=Nc().find(t=>t.id===e.id)?.day||e.day
;return Pc(t,e.id).filter(t=>t.taskId===e.id)}function zc(e){if(!e?.id)return null;const t=Nc().find(t=>t.id===e.id);for(const n of new Set([e.day,t?.day])){if(!n)continue;for(const t of[n,$(n,1)]){
const n=Lc(t).find(t=>t.taskId===e.id);if(n)return Rc(t,n)}}return null}function Bc(e,t,n=false){const a=new Map;function s(e,t,n){const s=a.get(e)||se(e);const i=s.plan||[],r=i.findIndex(e=>e.id===t)
;if(r<0&&!n)return;if(r<0)i.push(n);else if(n)i[r]=n;else i.splice(r,1);s.plan=i;a.set(e,s)}function i(){
return[...a].filter(([e,t])=>JSON.stringify(t.plan)!==JSON.stringify(S.days[e]?.plan)).map(([e,t])=>["days",e,t])}function r(e){for(const{date:t,row:n}of e?.parts||[]){const{taskId:e,...a}=n
;s(t,n.id,n.src==="task"?null:a)}}const o=Hc(e);const c=t?.removeId||t?.id;const l=t?.append?null:o.find(e=>e.id===c)||o[0]||zc(e);if(t?.removeId){if(l?.id!==c)throw Error("该时段已变更");r(l);return i()}
const d=t===undefined?l:t;if(!d||!d.start&&!d.end&&!d.id){r(l);return i()}if(!e?.id||!le(e.day))throw Error("请确认计划日期。");const u=Pc(e.day,e.id);let f=d.id&&d.id!==l?.id?u.find(e=>e.id===d.id):l
;if(d.id&&!f)throw Error("该时段已更改，请重新选择。");let p=d.start||"",m=d.end||"";if(!p&&!m&&d.id){p=f.start;m=f.end}if(m==="24:00")m="00:00";const h=f?.minutes===1440&&p==="00:00"&&m==="00:00"
;if(!Number.isFinite(jr(p)+jr(m))||p==="24:00"||p===m&&!h)throw Error("请填写两个不同的起止时间，或清空两个时间。");const y=qc(e.day,p);const g=e=>typeof Gf==="undefined"||!Gf.occupies||Gf.occupies(e)
;const v=Lc(y).some(t=>t.taskId&&t.taskId!==e.id&&g(t)&&t.start===p&&Rc(y,t).end===m);if(v)throw Error("已有其他任务安排在同一时段，请调整时间。")
;const w=u.filter(e=>e.id!==f?.id&&g(e)&&e.date===y&&e.start===p&&e.end===m);if(w.length&&(!f||f.date!==y||f.start!==p||f.end!==m)){const t=w.find(t=>t.label===e.title&&(!d.cat||d.cat===t.cat))
;if(!f&&t&&!d.append)f=t;else throw Error("时序中已有相同时间，请直接关联该时段或调整时间。")}if(l&&l.id!==f?.id)r(l);const b=m!=="00:00"&&m<p;const k=f?.parts||[];const x=k[0]?.row;const I=!x||x.src==="task"
;const E=n?d.label:I&&!x?.editedLabel?e.title:x.label;const D={...x||{src:"task"},id:x?.id||te(),cat:d.cat||x?.cat||Tc(),start:p,end:b||m==="00:00"?"24:00":m,label:E||"",taskId:e.id}
;if(typeof d.flex==="boolean")D.flex=d.flex;if(I&&n&&d.label!==x?.label)D.editedLabel=true;if(b)D.spanId=x?.spanId||te();else delete D.spanId;const O=[{date:y,row:D}];if(b)O.push({date:$(y,1),row:{
...D,id:k[1]?.row.id||te(),start:"00:00",end:m}});for(const e of k){if(!O.some(t=>t.date===e.date&&t.row.id===e.row.id))s(e.date,e.row.id,null)}for(const e of O)s(e.date,e.row.id,e.row);const M=i()
;const j=S.meta.timer;if(j?.planId&&!j.taskId&&k.some(({row:e})=>e.id===j.planId)){const t={...j,taskId:e.id};if(b)t.planDates=Object.fromEntries(O.map(e=>[e.date,e.row.id]))
;M.push(["meta","timer",t])}return M}function Fc(e,t=new Date){const n=Hc(e),a=S.meta.timer;const s=new Set(n.flatMap(e=>e.parts.map(e=>e.row.id)));const i=t=>t.taskId?t.taskId===e.id:s.has(t.planId)
;const r=!!a&&i(a);let o=0,c=0;for(const e of Object.values(S.days)){for(const t of e.tl||[])if(i(t))o+=Hr(t);for(const t of e.tlShort||[])if(i(t))c+=Hr(t)}
o=typeof Yc==="undefined"?o+c:Yc.facts(null,i).ms;const l={planned:n.reduce((e,t)=>e+t.minutes,0),actual:Math.floor(o/6e4),running:r,...c?{shortMs:c}:{},
live:r?Math.max(0,Math.floor((+t-Date.parse(a.startISO))/6e4)):0};return Object.defineProperty(l,"elapsedMs",{value:o})}function Jc(e){return e?.elapsedMs?zr(e.elapsedMs):""}function Uc(e,t=[]){
const n=Nc().find(t=>t.id===e);const a=t.find(([e,t])=>e==="meta"&&t==="planning");const s=a?a[2]?.tasks?.find(t=>t.id===e):n;if(!_c(s)||n&&!_c(n))throw Error("这件事已完成、取消或已变动，请先到计划中恢复。");return s}
function Wc(e,t){const n=typeof Xf!=="undefined"&&Xf.action?.(e)?.step;const a=typeof Gc==="function"&&Gc(e.id)?.note;return n||a||t?.editedLabel&&t.label||e.first||e.title}
function Kc(e,t=false,n={}){if(!e?.id)return false;if(!_c(e))throw Error("这件事已经完成或取消，请先恢复任务。");e=Uc(e.id,n.rows);const a=Hc(e)
;const s=n.planId?a.find(e=>e.parts.some(e=>e.row.id===n.planId)):a.length===1&&!n.unbound?a[0]:null;if(n.planId&&!s)throw Error("时段已变动，请重新选择");const i=S.meta.timer
;if(i&&(i.taskId===e.id||s?.parts.some(e=>e.row.id===i.planId)))return false;if(i&&!t){mo.switchIntent={task:e,options:n,current:i,planning:S.meta.planning,interruptions:S.meta.interruptions,
steps:S.meta.actionSteps,schedule:s?.parts.map(e=>[e.date,S.days[e.date]])}
;po("<h2>正在计时</h2><p>"+F(i.label||ao(i.cat).name)+"</p>"+"<p>切换到「"+F(e.title)+"」。切换会把这次投入记入时序，任务保持原状态。</p>"+'<p id="j-error" role="alert"></p>'+lo("tlSwitchTask","结束计时并切换",uo("id",e.id),"btn")+" "+lo("jClose","继续当前计时"))
;return false}const r=n.step||Wc(e,s);return cc(s?.cat||Tc(),n.label||e.title,s?.id,null,new Date,e.id,n.afterCommit,n.rows||[],r,t,n.actualPlace)}pc.tlSwitchTask=e=>{const t=mo.switchIntent
;if(!t||t.task.id!==e.dataset.id)return false
;if(t.current!==S.meta.timer||t.planning!==S.meta.planning||t.interruptions!==S.meta.interruptions||t.steps!==S.meta.actionSteps||t.schedule?.some(([e,t])=>S.days[e]!==t))throw Error("计时或任务已改变，请重新选择。")
;return Kc(t.task,true,t.options)};function Vc(e){const t=S.meta.timer;if(!t)return false;return cc(null,"",null,null,new Date,null,()=>{if(typeof e==="function")e(t.taskId)})}const Yc=(()=>{
const e=(e,t)=>e?.find(e=>e.id===t);const t=e=>e&&!["已取消","已完成","搁置"].includes(e.state);function n(e,t=Date.now()){if(e.done)return"已完成";if(e.cancelled)return e.rule?"已跳过":"已撤下"
;if(e.forward)return"已转后续";if(e.held)return"已搁置";if(e.id===S.meta.timer?.taskId)return"进行中";if(e.pending)return"待补结果";if(typeof Gc==="function"&&Gc(e.id))return"已暂停"
;if(e.outcome==="完成了一部分")return"部分完成";if(!e.started){const n=Hc(e);if(n.length&&n.every(e=>c(e)<t)&&!g(null,v([e])).ms)return"待确认"}return"待执行"}function a(e){const t=new Map;for(const a of e){
const e=n(a);if(!t.has(e))t.set(e,[]);t.get(e).push(a)}const a=e=>t.get(e)||[];const s=["待执行","待补结果","进行中","已暂停","部分完成","待确认"].filter((e,n)=>n<2||t.has(e)).map(e=>e+" "+a(e).length+" 件").join(" · ")
;return{text:s,group:a}}const s=e=>_c(e)&&!e.pending;const i=(e,t,n=Y())=>e.tasks.some(e=>e.source===t&&e.day>=n&&s(e));const r=(e,t)=>Lr(e+"T"+t.start)+(t.offsetMs||0)
;const o=(e,t)=>[r(e,t),Lr(e+"T"+t.end)];const c=e=>Lr(e.date+"T"+e.start)+e.minutes*6e4;const l=(e,t)=>t<"04:00"?$(e,-1):e;const d=(e,t)=>Array.from({length:t},(t,n)=>$(e,n))
;const u=e=>e&&!["已取消","已完成"].includes(e.state);function f(e,t=Date.now()){if(!e?.due)return null;const n=Lr(e.clock?e.due+"T"+e.clock:$(e.due,1)+"T00:00");if(!Number.isFinite(n))return null;return{
limit:n,state:t<n?"尚未截止":t===n&&e.clock?"已到截止时间":"已逾期"}}function p(e,t,n,a=Date.now()){const s=f(e,a);if(!s||!u(e))return[];const i="「"+e.title+"」截止 "+e.due+" "+(e.clock||"当天结束")+" · "+t.title+" "
;const r=n.filter(e=>e.end>s.limit).map(e=>i+e.label+"，晚于截止 "+zr(e.end-s.limit));if(r.length)return r;if(s.state!=="尚未截止")return[i+s.state]
;if(!n.length&&Lr(t.day+"T04:00")>=s.limit)return[i+t.day+" 当天已无法按时完成"];return[]}function m(t){const n=S.meta.planning;const a=t.find(([e,t])=>e==="meta"&&t==="planning")?.[2]||n
;if(!a?.sources?.length||!t.some(([e,t])=>e==="days"||e==="meta"&&t==="planning"))return[];const s=new Map(t.filter(([e])=>e==="days").map(([,e,t])=>[e,t]))
;const i=new Map((n?.tasks||[]).map(e=>[e.id,e]));const r=new Map(a.sources.map(e=>[e.id,e]));const o=new Set(a.sources.filter(t=>{const a=e(n?.sources,t.id)
;return a&&(a.due!==t.due||a.clock!==t.clock)}).map(e=>e.id));const c=new Set;const l=e=>[e.taskId,e.start,e.end,e.spanId].join("/");for(const[e,t]of s){
const n=new Map((S.days[e]?.plan||[]).map(e=>[e.id,l(e)]));for(const e of t?.plan||[])if(e.taskId&&l(e)!==n.get(e.id))c.add(e.taskId)}const d=[];for(const e of a.tasks){
const t=r.get(e.source),n=i.get(e.id);if(!t?.due||!_c(e))continue;if(!c.has(e.id)&&!o.has(t.id)&&n?.source===e.source&&n.day===e.day&&_c(n)&&n.continuations?.length===e.continuations?.length)continue
;const a=new Map;for(const t of[e.day,$(e.day,1)]){const n=(s.has(t)?s.get(t):S.days[t])?.plan||[];for(const s of n)if(s.taskId===e.id){const e=s.spanId||s.id;const n=a.get(e)?.start||t+" "+s.start
;a.set(e,{start:n,end:Lr(t+"T"+s.end),label:n+" 至 "+t+" "+s.end})}}d.push(...p(t,e,[...a.values()]))}return d}function h(e=S.days){
return Object.entries(e).flatMap(([e,t])=>[...t.tl||[],...t.tlShort||[]].map(t=>({date:e,row:t})))}function y(e){const t=[];for(const[n,a]of e.sort((e,t)=>e[0]-t[0])){if(!(a>n))continue
;const e=t.at(-1);if(e&&n<=e[1])e[1]=Math.max(e[1],a);else t.push([n,a])}return t.reduce((e,[t,n])=>e+n-t,0)}function g(e,t=()=>true,n=e,a=false){const s=a?"T00:00":"T04:00"
;const i=e?Lr(e+s):-Infinity,o=n?Lr($(n,1)+s):Infinity;const c=[];let d=0,u=0;for(const{date:s,row:f}of h()){if(!t(f))continue;if(!f.end&&!Pr(f)){const t=a||!f.start?s:l(s,f.start)
;if((!e||t>=e)&&(!n||t<=n))d+=Hr(f);continue}const p=Pr(f)?Date.parse(f.startISO):r(s,f);const m=Math.max(i,p),h=Math.min(o,p+Hr(f));if(h>m){c.push([m,h]);u+=h-m}}const f=y(c);return{ms:f+d,
overlap:u>f,overlapMs:u-f,unknownMs:d}}function v(e){const t=new Set(e.map(e=>e.id)),n=new Set;for(const e of Object.values(S.days))for(const a of e.plan||[])if(t.has(a.taskId))n.add(a.id)
;return e=>e.taskId?t.has(e.taskId):n.has(e.planId)}function w(e){return(e.overlap?" · 重叠 "+zr(e.overlapMs)+" 已去重":"")+(e.unknownMs?" · 旧记录 "+zr(e.unknownMs)+" 无精确起止，单独计入":"")}function b(e){
const t=[],n=[],a=e.versions||[],s=a[0];let i=false,c=false,l=false;for(const{date:d,row:u}of h()){if(u.taskId!==e.id)continue;const f=Pr(u)?Date.parse(u.startISO):r(d,u),p=f+Hr(u)
;const m=a.filter(e=>e.at<=f).at(-1);if(!m||!u.end&&!Pr(u)){i=true;continue}c=true;l||=m.slots.length>0;for(const[e,a]of[[s,t],[m,n]])for(const t of e.slots){const[e,n]=o(t.date,t)
;a.push([Math.max(e,f),Math.min(n,p)])}}const d=e=>!c||i?"无法比较":zr(y(e));return{original:!s||s.missing?"原定缺失":s.slots.length?d(t):"最初未定时",current:c&&!i&&!l?"当时未定时":d(n)}}function k(e){
const n=e.find(([e,t])=>e==="meta"&&t==="planning"),a=e.find(([e,t])=>e==="meta"&&t==="timer")
;const s=S.meta.planning,i=S.meta.timer||e.some(([e,t])=>e==="meta"&&t==="pendingTimer")&&S.meta.pendingTimer?.timer;const r=new Map(e.filter(([e])=>e==="days").map(([,e,t])=>[e,t]))
;const o=(e,t)=>JSON.stringify(e)===JSON.stringify(t);if(!n&&!a&&![...r].some(([e,t])=>["plan","tl","tlShort"].some(n=>!o(t?.[n],S.days[e]?.[n]))))return;const c=ne(n?n[2]:s);if(n)n[2]=c
;if(!c?.tasks)return;const l=new Map(s?.tasks?.map(e=>[e.id,e]));const d=(e,t)=>({day:e.day,title:e.title,place:e.placeName||"",places:e.places||[],estimate:e.estimate||"",
slots:[e.day,$(e.day,1)].flatMap(n=>((t?.has(n)?t.get(n):S.days[n])?.plan||[]).filter(t=>t.taskId===e.id).map(e=>({...e,date:n})))});const u=new Set,f=new Set,p=a?a[2]:S.meta.timer
;for(const e of r.keys()){const t=S.days[e];for(const e of[...t?.tl||[],...t?.tlShort||[]])if(e.taskId)f.add(e.taskId)}const m={...S.days,...Object.fromEntries(r)};const h=new Map
;for(const e of Object.values(m))for(const t of e?.plan||[])if(t.taskId)h.set(t.id,t.taskId);for(const e of Object.values(m)){
for(const t of[...e?.tl||[],...e?.tlShort||[]])if(Hr(t)>0)u.add(t.taskId||h.get(t.planId))}const y=new Set;for(const t of c.tasks){const n=l.get(t.id),s=d(t,r);if(!n||!o(d(n),s)){
if(n&&t.rule&&n.rule===t.rule)t.exception=true;t.versions=[...n?.versions||[],{...s,at:Date.now(),missing:!!n&&!n.versions}]}if(a&&a[2]?.taskId===t.id)t.pending=false
;if(a&&i?.taskId===t.id&&a[2]?.taskId!==t.id){t.pending=!e.some(([e,t])=>e==="meta"&&t==="interruptions");if(t.pending&&c.choice?.id===t.id)delete c.choice}const m=u.has(t.id)||p?.taskId===t.id
;if(m)t.started=true;else if(t.started&&!t.done&&!t.outcome&&!t.feedback&&!t.resultLog?.length&&!S.meta.interruptions?.byTask?.[t.id]?.length){if(f.has(t.id)||i?.taskId===t.id&&a)t.started=false}
if(m||t.done||t.feedback||t.outcome==="完成了一部分")y.add(t.source);if(!_c(t)&&c.primary?.[t.day]===t.id)delete c.primary[t.day]}for(const e of c.sources||[]){if(!t(e))continue
;if(y.has(e.id)&&e.state==="未开始"){e.state="推进中";e.derivedProgress=true}else if(!y.has(e.id)&&e.derivedProgress){e.state="未开始";delete e.derivedProgress}}
const g=c.sources===undefined&&c.rules===undefined&&!c.tasks.some(e=>e.source||e.rule);if((n||!o(c,s))&&(g||c.sources&&c.rules))c.flowVersion=1;if(!n&&!o(c,s))e.push(["meta","planning",c])}
function x(e,t,n={},a={}){if(!le(t))throw Error("请确认日期");const s={id:te(),day:t,createdAt:Date.now(),title:n.title,source:n.id||"",sourceTitle:n.title||"",
...Object.fromEntries(["places","placeId","placeName","items","estimate","criteria","focusId","first","before","arrival","mini","when","uncertain"].filter(e=>n[e]!=null).map(e=>[e,ne(n[e])])),...a}
;if(s.rule){s.directionId=n.directionId||"";s.stage=n.stage||""}if(!s.title?.trim())throw Error("请写下要做的事");e.tasks.push(s);return s}function I(e,t){if(t<e.start||e.until&&t>e.until||e.paused)return""
;const n=(V(t).getDay()+6)%7+1;if(e.mode==="quota"||e.mode==="budget")return"";if(e.mode==="month"){if(+t.slice(-2)!==+e.month&&!(e.last&&+t.slice(-2)<+e.month&&$(t,1).endsWith("-01")))return""
}else if(e.mode==="work"?n>5:e.mode!=="daily"&&!e.days.includes(String(n)))return"";const a=Math.round((V(Z(t))-V(Z(e.start)))/6048e5);return e.mode==="cycle"&&a%e.period===0&&e.alt||e.title}
function E(e,t){const n=new Set(e.tasks.filter(e=>e.origin).map(e=>(e.series||e.rule)+"/"+e.origin));let a=0;for(const s of e.rules||[])for(const i of t){const t=I(s,i),r=(s.series||s.id)+"/"+i
;if(!t||n.has(r))continue;n.add(r);a++;x(e,i,{...s,id:""},{title:t,rule:s.id,origin:i,series:s.series||s.id,instance:te()})}return a}function D(e,t,n,a=Y()){const i=Z(n),r=new Set,o=new Set
;for(const n of e.tasks.filter(e=>e.series===(t.series||t.id))){const e=n.instance||n.id;if(n.done&&Z(n.finishedDay||n.day)===i)r.add(e);if(s(n)&&n.day>=a&&Z(n.day)===i)o.add(e)}
for(const e of r)o.delete(e);return{done:r.size,pending:o.size,allocate:Math.max(0,t.count-r.size-o.size),remaining:Math.max(0,t.count-r.size)}}return{phase:n,counts:a,deadline:f,conflict:p,
scheduleRisks:m,outstanding:u,active:t,usable:s,scheduled:i,range:d,rows:h,facts:g,linked:v,explain:w,compare:b,create:x,batch:k,generate:E,quota:D,occurrence:I,end:c,belongs:l}})()
;const $c=e=>S.meta.interruptions?.byTask?.[e]||[];function Zc(e){const t=$c(e);return t[t.length-1]||null}function Gc(e){const t=Zc(e);return t?.status==="pending"?t:null}function Xc(e,t,n){return{
...e,byTask:{...e?.byTask,[t]:n.slice()}}}function Qc(e,t,n){return{...e,status:t,closedAt:n,rev:e.rev+1}}function el(e,t){const n=new Map(e.filter(([e])=>e==="meta").map(([,e,t])=>[e,t]))
;const a=["planning","timer","interruptions"];if(!a.some(e=>n.has(e)))return{changes:e,check:t};t=t.slice();for(const e of a)if(!n.has(e)&&!t.some(([t,n])=>t==="meta"&&n===e)){
t.push(["meta",e,S.meta[e]])}const s=n.has("timer")?n.get("timer"):S.meta.timer;if(s?.taskId&&(n.has("timer")||n.has("planning")))Uc(s.taskId,e);const i=S.meta.interruptions
;if(!i?.byTask||n.has("interruptions"))return{changes:e,check:t};let r=i;const o=(e,t,n)=>{if(!e)return;const a=r.byTask[e],s=a?.[a.length-1];if(s?.status!=="pending")return
;r=Xc(r,e,[...a.slice(0,-1),Qc(s,t,n)])};if(n.has("planning")){const e=new Map((n.get("planning")?.tasks||[]).map(e=>[e.id,e]));for(const t of Object.keys(i.byTask)){const n=e.get(t)
;if(!n||n.cancelled||n.done)o(t,n?.done?"done":"cancelled",(new Date).toISOString())}}const c=n.get("timer");if(c?.taskId&&(c.startISO!==S.meta.timer?.startISO||c.taskId!==S.meta.timer?.taskId)){
o(c.taskId,"resumed",c.startISO)}if(r!==i)e=[...e,["meta","interruptions",r]];return{changes:e,check:t}}function tl(e,t=false){const n=(new Date).toISOString();if(!_c(e))throw Error("请先选择一件尚未完成的事。")
;e=Uc(e.id);const a=Zc(e.id);if(t&&!a)throw Error("没有可修改的说明。");return{id:te(),taskId:e.id,at:t?a.at:n,edit:!!t,note:t?a.note:"",timerStart:!t&&Fc(e).running?S.meta.timer.startISO:"",
previousId:a?.id||"",previousRev:a?.rev||0}}const nl=new Set;async function al(e,t){if(!e?.id||!e.taskId||typeof e.note!=="string")throw Error("无法读取恢复说明。")
;const{id:n,taskId:a,timerStart:s,edit:i,at:r}=e;if(nl.has(n))return false;const o=$c(a),c=Zc(a);if(o.some(e=>e.id===n||e.editId===n)){t?.();return true}const l=Nc().find(e=>e.id===a)
;if(!_c(l))throw Error("任务已完成或取消，输入仍保留在草稿中。");if((c?.id||"")!==e.previousId||(c?.rev||0)!==e.previousRev)throw Error("上次的说明已改变，请核对后再保存。");const d=e.note.trim(),u=new Date(r),f=new Date
;if(!Number.isFinite(+u)||u>f)throw Error("中断时间不正确，请核对设备时间。");let p;if(i){if(!c)throw Error("上次的说明已改变。");p=[...o.slice(0,-1),{...c,note:d,editedAt:f.toISOString(),editId:n,rev:c.rev+1}]}else{
const e=Fc(l).running;if(e?S.meta.timer.startISO!==s:!!s)throw Error("原计时已改变，无法再次停止。请核对时序，输入仍保留在草稿中。");if(s&&+u<Date.parse(s))throw Error("中断时刻不能早于计时开始。");p=o.slice()
;if(c?.status==="pending")p[p.length-1]=Qc(c,"replaced",r);p.push({id:n,taskId:a,day:l.day,at:r,note:d,timerStart:s||"",status:"pending",rev:1})}const m=Xc(S.meta.interruptions,a,p)
;const h=[["meta","interruptions",m]];nl.add(n);try{if(s&&!i)return await cc(null,"",null,null,u,null,t,h);await yo(h);t?.();return true}finally{nl.delete(n)}}const sl=(()=>{const e="actionSteps"
;const t=()=>S.meta[e]?.byTask||{};const n=e=>e?[e.id,e.rev,e.editId||"",e.status].join("/"):"";const a=e=>e?.editedLabel?e.label||"":""
;const s=(e,t=Zc(e.id))=>JSON.stringify([e.id,e.actionEpoch||"",n(t),a(zc(e)),e.mini||""]);const i=e=>JSON.stringify([s(e),t()[e.id]?.id||"",e.first||""]);const r=(e,t)=>({source:e,step:t})
;function o(e,{minutes:n=null,mini:i=false}={}){if(!_c(e))return r("closed","");const o=S.meta.timer,c=zc(e);const l=o&&(o.taskId?o.taskId===e.id:c?.parts.some(e=>e.row.id===o.planId))
;if(l)return r("running",o.actionStep||o.label||e.title);const d=Gc(e.id),u=t()[e.id];if(i&&e.mini&&!d)return r("mini",e.mini);if(u?.step&&u.taskId===e.id&&u.basis===s(e))return r(u.source,u.step)
;if(d?.note)return r("resume",d.note);if(a(c))return r("scheduled",c.label);if(n&&n<=15&&e.mini)return r("mini",e.mini);return e.first?r("first",e.first):r("title",e.title)}function c(n,a){const s={
...t()};if(a)s[n]=a;else delete s[n];return["meta",e,{version:1,byTask:s}]}function l(e,t,n){return{id:te(),taskId:e.id,basis:s(e),step:t,source:n,confirmedAt:(new Date).toISOString()}}
async function d(e,t,n){if(!_c(e)||i(e)!==n||Fc(e).running)throw Error("任务已改变，请返回查看最新进度。");const a=t.trim();if(!a)throw Error("请写下要保留的一步。");const s=[e.day,$(e.day,1)].map(e=>["days",e,S.days[e]])
;await yo([c(e.id,l(e,a,"chosen"))],s)}function u(a,i){const r=new Map(a.filter(([e])=>e==="meta").map(([,e,t])=>[e,t]));const o=["planning","timer","interruptions",e];if(!o.some(e=>r.has(e)))return{
changes:a,check:i};const c=new Set(i.filter(([e])=>e==="meta").map(([,e])=>e));for(const e of o)if(!c.has(e)&&!r.has(e))i=[...i,["meta",e,S.meta[e]]];if(r.has(e))return{changes:a,check:i}
;const d=r.get("planning")||S.meta.planning;let u;const f=(e,n)=>{u??={...t()};if(n)u[e]=n;else delete u[e]};if(r.has("planning")||r.has("interruptions")){
const e=new Map((d?.tasks||[]).map(e=>[e.id,e]));for(const[a,s]of Object.entries(t())){const t=e.get(a),s=r.get("interruptions")?.byTask?.[a]?.at(-1);if(!_c(t)||s&&n(s)!==n(Zc(a)))f(a,null)}}
const p=r.get("timer");if(p?.taskId&&p.actionStep&&(p.taskId!==S.meta.timer?.taskId||p.startISO!==S.meta.timer?.startISO)){const e=d?.tasks?.find(e=>e.id===p.taskId);if(_c(e)){
const t=r.get("interruptions")?.byTask?.[e.id]?.at(-1);const n=l(e,p.actionStep,"previous");if(t)n.basis=s(e,t);f(e.id,n)}}if(u)a=[...a,["meta",e,{version:1,byTask:u}]];return{changes:a,check:i}}
return{resolve:o,accept:d,batch:u,draftBasis:i}})();function il(e,t){return sl.batch(e,t)}const rl=new WeakMap;function ol(e,t,n){
const a=chat.doc.cards[t],s=uo("key",t),i=a?.status==="added",r=chat.busy.has(chat.doc.id+":"+t)||n||!!chat.request;const o=chat.edits.get(chat.doc.id+":"+t),c=so(a?.text||e.text)||[]
;let l='<article class="chat-card" data-card-key="'+F(t)+'"><strong>'+F(Tu(e.date))+" 的时间计划</strong>";if(o!==undefined){
l+='<textarea aria-label="编辑计划行" rows="5" data-chat-edit="'+F(t)+'">'+F(o)+"</textarea>"}else{
l+='<div class="plan-table">'+c.map(e=>"<div><time>"+e.start+"–"+e.end+"</time><span>"+F(e.name+" "+e.label)+"</span></div>").join("")+"</div>"}if(i){
l+='<a class="linkbtn" href="#tl?date='+F(e.date)+'">已加到 '+F(Tu(e.date))+" 的计划 ›</a>"+(Pu(a)?lo("planUndo","撤销",s,"linkbtn"):"")}else{
l+='<div class="row">'+lo("planAdd","加入时间计划",s+(r?" disabled":""),"btn sm")+lo("chatEdit","改一下",s+(r?" disabled":""),"linkbtn")+"</div>"}return l+"</article>"}async function cl(e,t){
if(!Md||!chat.doc)return;const n=chat.doc,a=Xu(e),s=n.id+":"+e;if(!ip()||!a||a.type!=="plan"||n.cards[e]?.status==="added"||chat.request||chat.busy.size||chat.queues.size){return}
const i=chat.edits.get(s)??a.text,r=so(i);if(!r){me("每行填写「开始-结束 类别 内容」，最多 12 行。");return}const o=se(a.date),c=o.plan||[];if(c.length&&!t){
po("<h2>当天已有计划</h2>"+lo("planReplace","替换当天的计划",uo("key",e))+" "+lo("planAppend","加在后面",uo("key",e))+" "+lo("jClose","取消"));return}chat.busy.add(s);try{const l=no().slice(),d=[]
;let u=l.find(e=>e.name==="杂事");if(!u&&r.some(e=>!l.some(t=>t.name===e.name))){u={id:te(),name:"杂事",color:eo[9]};l.push(u);d.push(["meta","tlcats",l])}const f=r.map(e=>({id:te(),start:e.start,
end:e.end,cat:(l.find(t=>t.name===e.name)||u).id,label:e.label,src:{type:"chat",chatId:n.id}}));o.plan=(t==="replace"?[]:c).concat(f);const p={status:"added",type:"plan",text:i,ref:{date:a.date,
ids:f.map(e=>e.id)},undoUntil:Date.now()+1e4,...t==="replace"?{replaced:c}:{}};await Yu(n,e,p,[["days",a.date,o],...d],[["meta","tlcats",S.meta.tlcats]]);rl.set(p,ne(f));chat.edits.delete(s)
;setTimeout(()=>{if(ke==="chat"){render(true)}},10100);fo()}catch{me("计划没有保存成功，请核对后重试。")}finally{chat.busy.delete(s);render(true)}}async function ll(e){if(!Md||!chat.doc)return
;const t=chat.doc,n=t.cards[e],a=t.id+":"+e;if(n?.type!=="plan"||n.status!=="added"||!Pu(n)||chat.request||chat.busy.size||chat.queues.size){return}chat.busy.add(a);try{
const a=se(n.ref.date),s=(a.plan||[]).filter(e=>!n.ref.ids.includes(e.id));const i=(a.plan||[]).filter(e=>n.ref.ids.includes(e.id));if(JSON.stringify(i)!==JSON.stringify(rl.get(n))){me("计划已经修改，未撤销。")
;return}const r=n.replaced||[];a.plan=r.filter(e=>!s.some(t=>t.id===e.id)).concat(s);await Yu(t,e,{type:"plan",text:n.text,status:"undone"},[["days",n.ref.date,a]])}catch{me("撤销没有保存成功，请核对后重试。")
}finally{chat.busy.delete(a);render(true)}}const dl={planAdd:e=>cl(e.dataset.key),planAppend:e=>cl(e.dataset.key,"append"),planReplace:e=>cl(e.dataset.key,"replace"),planUndo:e=>ll(e.dataset.key)}
;const ul=(()=>{const e=new TextEncoder,t=crypto.subtle,n=e=>crypto.getRandomValues(new Uint8Array(e))
;const a=e=>btoa(String.fromCharCode(...new Uint8Array(e))).replaceAll("+","-").replaceAll("/","_").replaceAll("=","")
;const s=e=>Uint8Array.from(atob(e.replaceAll("-","+").replaceAll("_","/")),e=>e.charCodeAt(0));async function i(n,s,i){const r=await t.importKey("raw",n,"HKDF",false,["deriveBits","deriveKey"])
;const o={name:"HKDF",hash:"SHA-256",salt:e.encode("zwgcb/accounts/v1"),info:e.encode(s)};return i?t.deriveKey(o,r,{name:"AES-GCM",length:256
},false,["encrypt","decrypt"]):a(await t.deriveBits(o,r,256))}const r=6e5;async function o(n,a,r){if(!Number.isInteger(r)||r<1e5||r>2e6)throw Error("账号的密码派生次数无效。")
;const o=await t.importKey("raw",e.encode(n),"PBKDF2",false,["deriveBits"]);const c=performance.now();const l=new Uint8Array(await t.deriveBits({name:"PBKDF2",salt:s(a),hash:"SHA-256",iterations:r
},o,256));const d=Math.round(performance.now()-c);try{return{authKey:await i(l,"login"),kek:await i(l,"password-wrap",true),ms:d}}finally{l.fill(0)}}async function c(e,s){const i=n(12)
;const r=new Uint8Array(await t.encrypt({name:"AES-GCM",iv:i},e,s));return a(new Uint8Array([...i,...r]))}async function l(e,n){const a=s(n);return new Uint8Array(await t.decrypt({name:"AES-GCM",
iv:a.slice(0,12)},e,a.slice(12)))}const d="0123456789ABCDEFGHJKMNPQRSTVWXYZ";async function u(e){let n=0n;for(const t of e)n=n<<8n|BigInt(t);let a="";for(let e=0;e<26;e++){a=d[Number(n&31n)]+a;n>>=5n}
const s=new Uint8Array(await t.digest("SHA-256",e)),i=s[0]<<2|s[1]>>6;return(a+d[i>>5]+d[i&31]).match(/.{4}/g).join("-")}async function f(e){const t=e.replace(/[\s-]/g,"")
;if(!/^[a-zA-Z0-9]{28}$/.test(t))throw Error("恢复码应为七组，每组四个字符。");const n=t.toUpperCase().replaceAll("O","0").replace(/[IL]/g,"1")
;if([...n].some(e=>!d.includes(e))||d.indexOf(n[0])>7)throw Error("恢复码格式不正确。");let a=0n;for(const e of n.slice(0,26))a=a<<5n|BigInt(d.indexOf(e));const s=new Uint8Array(16);for(let e=15;e>=0;e--){
s[e]=Number(a&255n);a>>=8n}if((await u(s)).replaceAll("-","")!==n)throw Error("恢复码抄写有误。");try{return{auth:await i(s,"recovery-auth"),kek:await i(s,"recovery-wrap",true)}}finally{s.fill(0)}}
async function p(e){return{dek:await t.importKey("raw",e.slice(0,32),"AES-GCM",false,["encrypt","decrypt"]),mack:await t.importKey("raw",e.slice(32),{name:"HMAC",hash:"SHA-256"
},false,["sign","verify"])}}return{defaultIter:r,password:o,wrap:c,unwrap:l,recovery:f,keys:p,code:()=>u(n(16)),salt:()=>a(n(16)),data:()=>n(64)}})();const fl={view:"",overview:null,note:"",
pending:null,invite:null,busy:false};async function pl(e,t){w();const n=await fetch("/api/"+e,{method:t===undefined?"GET":"POST",cache:"no-store",headers:t===undefined?{}:{
"content-type":"application/json"},body:t===undefined?undefined:JSON.stringify(t)});const a=await n.json();if(!n.ok){const e=a.error?.code
;throw Error(e==="locked"?"尝试过多，请在 "+Math.ceil(a.error.retryAfter/60)+" 分钟后重试。":{invalid_credentials:"用户名、凭证或邀请码不正确，或账号已停用。",invalid_reset:"重置已过期，请重新输入恢复码。",no_session:"登录已过期，请刷新后重新登录。",
forbidden:"此账号没有权限。",protected_admin:"不能对管理员执行此操作。",invalid:"请检查输入的格式。",accounts_unavailable:"账号服务暂不可用；仍可在本机记录。"}[e]||"请求失败，请稍后重试。")}return a}async function ml(e,t){const n=await Ze({id:e});try{
await new Promise((e,a)=>{const s=n.transaction("control","readwrite",{durability:"strict"});s.oncomplete=e;s.onabort=()=>a(s.error);s.objectStore("control").put(t,"accountKeys")})}finally{n.close()}}
function hl(){fl.note="";fl.view="";fl.invite=null;fl.overview=null;fl.pending=null}function yl(e,t,n=""){return'<button class="btn ghost sm" type="button" data-account="'+e+'" '+n+">"+t+"</button>"}
const gl=(e,t,n="text",a="")=>'<label class="f">'+t+'<input id="ac-'+e+'" type="'+n+'" '+a+"></label>";function vl(){if(!t)return"";const e=fl.view,n=p
;let a=n?"<p>当前账号：<b>"+F(n.username)+"</b> "+F(n.nickname||"")+"</p>":"<p>用邀请码注册，也可以不登录，继续只存本机。</p>";if(n){try{const e=k.getItem("zwgcb-kdf-ms")
;if(e!==null&&/^\d+$/.test(e))a+='<p id="ac-kdf-time" class="fine">这台设备计算一次密码用时 '+(Number(e)/1e3).toFixed(2)+" 秒</p>"}catch{}}a+='<p class="fine">访客和每个账号分别保存。登录不会转移访客记录。要在另一台设备恢复，请在下方开启账号同步。</p>'
;if(!e)a+=n?yl("password","修改密码")+yl("logout","退出登录")+(n.role==="admin"?yl("manage","管理账号和邀请码"):""):yl("login","登录")+yl("register","用邀请码注册")+yl("recover","忘记密码");else if(e==="receipt"){
a+="<p>注册成功。这台设备计算一次密码用时 "+(fl.pending.p.ms/1e3).toFixed(2)+' 秒。请抄下七组恢复码，离开后不会再显示。如果密码和恢复码都丢了，云端记录无法解开。</p><code id="ac-receipt">'+F(fl.pending.code)+'</code><label><input type="checkbox" id="ac-ack">我已抄下恢复码</label>'+yl("ack","继续登录","disabled")
}else if(e==="logout")a+="<p>保留记录退出后，同一浏览器重新登录仍可使用。本机有记录、保留副本或草稿时不能清除。</p>"+yl("keep","保留这台设备上的记录")+yl("clear","同时清除这台设备上的记录");else if(e==="manage"&&n?.role==="admin"&&fl.overview){
const e=fl.overview,t=e=>new Date(e).toLocaleDateString("zh-CN",{timeZone:globalThis.StreamZone?.selected||undefined})
;a+='<h3>数据库总量</h3><p class="'+(e.db_bytes>4e8?"warn":"fine")+'">'+(e.db_bytes/1e6).toFixed(2)+" / 500 MB</p><h3>邀请码</h3>"+yl("issue","生成邀请码")
;if(fl.invite)a+="<p>仅本次显示：<code>"+F(fl.invite)+"</code> "+yl("copy","复制")+"</p>"
;for(const n of e.invites)a+="<p>"+t(n.expires_at)+" 到期 · "+(n.used_by?"已被 "+F(n.used_by)+" 使用":n.revoked?"已撤销":n.expires_at<=Date.now()?"已过期":"未使用 "+yl("revoke","撤销",'data-id="'+F(n.id)+'"'))+"</p>"
;a+="<h3>用户</h3>";for(const n of e.users){const e='data-id="'+F(n.id)+'"'
;a+='<article class="card"><b>'+F(n.username)+"</b> "+F(n.nickname)+" · "+(n.disabled?"已停用":n.role==="admin"?"管理员":"已启用")+'<p class="fine">注册 '+t(n.created_at)+" · 最近使用 "+t(n.last_seen)+"<br>云端 "+n.doc_count+" 条 · "+n.used_bytes+" B，配额 "+n.quota_bytes/1048576+" MiB</p>"+yl("quota","改配额",e)+(n.role==="admin"?"":yl(n.disabled?"enable":"disable",n.disabled?"启用":"停用",e)+yl("delete","删除账号",e))+"</article>"
}}else{if(e==="register")a+='<p class="warn">同步用的密码和恢复码都丢失，云端记录就无法解开。请妥善保管恢复码。</p>'+gl("invite","邀请码","password",'autocomplete="off"')
;if(e!=="password")a+=gl("user","用户名（3–20 位小写字母、数字或下划线）","text",'autocomplete="username" maxlength="20" autocapitalize="none"');if(e==="register")a+=gl("nick","昵称（可选，最多 12 字）")
;if(e==="recover")a+=gl("code","恢复码","password",'autocomplete="off"');if(e==="password")a+=gl("old","当前密码","password",'autocomplete="current-password"')
;a+=gl("pass",e==="login"?"密码":"新密码（至少 8 位）","password",e==="login"?'autocomplete="current-password"':'autocomplete="new-password"')
;if(e!=="login")a+=gl("confirm","再输入一次新密码","password",'autocomplete="new-password"');a+=yl("submit",{login:"登录",register:"注册",password:"保存新密码",recover:"重置密码"}[e])}
if(e&&e!=="receipt")a+=yl("back","返回");return'<section class="card" id="account-card"><h2 class="stage">账号</h2>'+a+'<p class="fine" role="status" id="ac-note">'+F(fl.note)+"</p></section>"}
function wl(){const e=B("#account-card");if(e)e.outerHTML=vl();if(fl.view==="receipt"){const e=B("#account-card"),t=document.createElement("dialog");t.setAttribute("aria-label","抄下恢复码")
;t.append(...e.childNodes);t.addEventListener("cancel",e=>e.preventDefault());e.append(t);t.showModal()}}async function bl(e,t){if(ve)await kt();const i=await pl("auth/login",{username:e,
authKey:t.authKey});try{if(!s(i.user)||i.user.username!==e)throw Error("账号返回异常");const r=await ul.unwrap(t.kek,i.wrapped_keys);try{await ml(i.user.id,await ul.keys(r))}finally{r.fill(0)}w()
;a.setItem(n,JSON.stringify(i.user))}catch{await pl("auth/logout",{});throw Error("无法在这台设备上保存钥匙，未完成登录。")}try{a.setItem("zwgcb-kdf-ms:"+i.user.id,String(t.ms))}catch{}d.abort()
;location.replace("#settings");location.reload()}async function kl(e,t){const s=e=>B("#ac-"+e)?.value||"",r=s("user").trim(),o=s("pass"),c=fl.view,l=ul
;if(["login","register","recover","password","logout","back"].includes(e)){hl();if(e!=="back")fl.view=e;wl();return}
if(e==="manage"||["issue","revoke","quota","delete","disable","enable","copy"].includes(e)){if(p?.role!=="admin")return;if(e==="copy"){await navigator.clipboard.writeText(fl.invite);return}
fl.invite=null;if(e==="issue")fl.invite=(await pl("admin/invite",{})).code;if(e==="revoke")await pl("admin/revoke",{id:t.dataset.id});if(["quota","delete","disable","enable"].includes(e)){
const I=t.dataset.id,E=fl.overview.users.find(e=>e.id===I),D={action:e,id:I};if(e==="delete"){D.confirm=await Ar("永久删除云端数据，无法恢复。请输入用户名 "+E.username+" 确认：");if(D.confirm!==E.username)return}
if(e==="quota"){const O=await Ar("新配额（MiB）",String(E.quota_bytes/1048576));if(O===null)return;if(!/^[0-9]+$/.test(O))throw Error("配额须为非负整数。");D.bytes=Number(O)*1048576}await pl("admin/user",D)}
fl.overview=await pl("admin/overview");fl.view="manage";wl();return}if(e==="keep"||e==="clear"){if(!p)throw Error("请刷新后重试。");const M=ve?await kt():null;async function j(){
if(!ve||!Le.db||!navigator.locks||Se?.dirty||!h)throw Error("无法确认记录已保存，请选择保留记录退出。");const e=()=>{throw Error("有未上传的记录、保留副本或草稿，请选择保留记录退出。")};const t=({m:t,snap:n})=>{
if(t.previous||Object.keys(t.list).length!==1||Object.keys(n.del).length||Object.values(n.drafts).some(e=>e&&Object.keys(e).length)||ye.some(e=>Object.keys(n.cols[e]).length)||at().some(e=>e!==null))e()
};t(M);h();await y;try{await navigator.locks.request(m,{ifAvailable:true},async s=>{if(!s)throw Error("请关闭此账号的其他标签页，再清除本机记录。");t(await kt())
;await Qe(["docs","editions","control"],false,async(t,n,a)=>{Ue(a,M.m);if(await Xe(t.objectStore("docs").count())||await Xe(t.objectStore("editions").count()))e()});ve=false;try{
await pl("auth/logout",{});d.abort()}catch(e){ve=true;throw e}w();Le.db.close();try{await new Promise((e,t)=>{const n=indexedDB.deleteDatabase(Ce());n.onsuccess=e;n.onerror=()=>t(n.error)})
;for(const e of[Ae,je,H,...Re,"stream20-claude-history-v1","stream20-claude-tests-v1","stream20-ui","stream20-vault-log","stream20-switch","stream20-source-change","zwgcb-kdf-ms"])a.removeItem(b(e))
}finally{if(i()?.id===p.id)a.removeItem(n);location.reload()}})}catch(e){await g();throw e}}if(e==="clear")return j();await pl("auth/logout",{});d.abort();if(i()?.id===p.id)a.removeItem(n)
;location.reload();return}if(e==="ack"){if(!B("#ac-ack")?.checked)return;return bl(fl.pending.username,fl.pending.p)}if(e!=="submit")return
;if(c!=="password"&&!/^[a-z0-9_]{3,20}$/.test(r))throw Error("用户名格式不正确。");if(c!=="login"&&(o.length<8||o!==s("confirm")))throw Error("密码至少 8 位，两次输入必须一致。");const u=async(e,t)=>{
const n=await pl("auth/salt?u="+encodeURIComponent(e));return l.password(t,n.kdf_salt,n.kdf_iter)};if(c==="login")return bl(r,await u(r,o));const f=l.defaultIter,v=l.salt(),k=await l.password(o,v,f)
;let x;try{if(c==="register"){const C=await l.code(),T=await l.recovery(C);x=l.data();await pl("auth/register",{username:r,nickname:s("nick"),invite:s("invite"),kdf_salt:v,kdf_iter:f,
authKey:k.authKey,wrapped_keys:await l.wrap(k.kek,x),recovery_wrapped:await l.wrap(T.kek,x),recoveryAuth:T.auth});fl.pending={code:C,username:r,p:k};fl.view="receipt";wl();return}if(c==="recover"){
const q=await l.recovery(s("code").trim());const L=await pl("auth/recover/start",{username:r,recoveryAuth:q.auth});x=await l.unwrap(q.kek,L.recovery_wrapped);await pl("auth/recover/finish",{
token:L.token,kdf_salt:v,kdf_iter:f,authKey:k.authKey,wrapped_keys:await l.wrap(k.kek,x)})}else if(c==="password"){const N=await u(p.username,s("old"));const _=await pl("auth/keys",{
currentAuth:N.authKey});x=await l.unwrap(N.kek,_.wrapped_keys);await pl("auth/password",{currentAuth:N.authKey,authKey:k.authKey,kdf_salt:v,kdf_iter:f,wrapped_keys:await l.wrap(k.kek,x)})}hl()
;fl.note="密码已更新，其他设备需要重新登录。";wl()}finally{x?.fill(0)}}document.addEventListener("change",e=>{if(e.target.id==="ac-ack")B('#account-card [data-account="ack"]').disabled=!e.target.checked})
;document.addEventListener("click",async e=>{const t=e.target.closest?.("[data-account]");if(!t||fl.busy)return;fl.busy=true;t.disabled=true;const n=B("#ac-note");if(n)n.textContent="处理中…";try{
await kl(t.dataset.account,t);if(n?.isConnected)n.textContent=""}catch(e){if(n?.isConnected)n.textContent=e.name==="TypeError"?"连接失败，请检查网络后重试。":e.message}finally{fl.busy=false;t.disabled=false}})
;const xl=(()=>{let n="idle",a="",s=null;const i=(e,t)=>!!e&&!!t&&e.version===t.version&&e.build===t.build;const o=e=>e&&/^v\d+\.\d+\.\d+$/.test(e.version)&&/^[a-f0-9]{16}$/.test(e.build)
;function c(){const e=n==="checking",t=n==="ready"
;return'<div class="update-row"><div><h2 class="stage">应用更新</h2><p class="fine">当前版本 <span class="mono">'+F(P)+"</span></p></div>"+'<button type="button" class="btn ghost sm" id="check-update"'+(e?' disabled aria-busy="true"':"")+">"+(e?"检查中…":t?"重新检查":"检查更新")+"</button></div>"+'<p id="update-status" class="fine" role="status" aria-live="polite"'+(a?"":" hidden")+">"+F(a)+"</p>"+(t?'<div class="update-actions"><span>退出后自动更新</span><button type="button" id="apply-update" class="btn sm">立即更新</button></div>':"")
}function l(){return t?'<section id="app-update" class="card" data-status="'+n+'">'+c()+"</section>":""}function u(e,t){n=e;a=t;const s=document.getElementById("app-update");if(s){s.dataset.status=n
;s.innerHTML=c();document.getElementById("upgrade-note")?.remove()}}function f(e){if(!e)return Promise.resolve(null);return new Promise(t=>{const n=new MessageChannel
;const a=setTimeout(()=>s(null),2200);function s(e){clearTimeout(a);n.port1.close();t(o(e)?e:null)}n.port1.onmessage=e=>s(e.data);try{e.postMessage({type:"journal-version"},[n.port2])}catch{s(null)}})
}function p(e){s=e;u("ready",e.version+" 已下载。关闭所有复盘窗口后，下次打开就是新版。")}async function m(){if(!t||n==="checking"||!navigator.serviceWorker)return;try{
const e=await navigator.serviceWorker.getRegistration("./"),t=e?.waiting;if(!t||t.state!=="installed")return;const a=await f(t);if(a&&n!=="checking"&&e.waiting===t)p(a)}catch{}}async function h(){
if(n==="checking")return;const t=s;let r,c=0,l=performance.now();const m=e=>{const t=e.data
;if(!r||t?.type!=="journal-install"||!i(t,r)||!Number.isInteger(t.done)||!Number.isInteger(t.total)||t.done<=c||t.done>t.total)return;c=t.done;l=performance.now()
;a="正在更新 "+r.version+"，已校验 "+c+" / "+t.total+" 个文件。";const n=document.getElementById("update-status");if(n)n.textContent=a};const h=e=>window.dispatchEvent(new CustomEvent("stream20:checking-update",{
detail:e}));u("checking","正在核对正式版本…");try{if(!navigator.onLine)throw Error("offline");h(true);const{status:t,data:n}=await e("/api/release",{},d.signal,[8500,16e3])
;if(t!==200||!o(n))throw Error("unavailable");if(!navigator.serviceWorker){if(n.version===P)u("latest","已经是最新版本。");else u("unsupported","发现 "+n.version+"。当前浏览器无法预先安装，请联网关闭并重新打开复盘。");return}
const a=navigator.serviceWorker;r=n;a.addEventListener("message",m);const c=await a.getRegistration("./")||await a.register("./sw.js",{scope:"./",updateViaCache:"none"});if(i(await f(c.waiting),n)){
p(n);return}if(!c.installing&&i(await f(c.active),n)&&n.version===P){s=null;u("latest","已经是最新版本。");return}u("checking","正在下载并校验 "+n.version+"，可以继续使用当前页面。");if(!c.installing)await c.update()
;l=performance.now();const y=l+3e5;while(performance.now()<y&&performance.now()-l<9e4&&!d.signal.aborted){if(!navigator.onLine)throw Error("offline");const e=c.waiting
;if(e?.state==="installed"&&i(await f(e),n)){p(n);return}if(!c.installing&&!e&&c.active?.state==="activated"){const e=await f(c.active);if(i(e,n)){if(P!==e.version){p(n);return}s=null
;u("latest","已经是最新版本。");return}throw Error("incomplete")}await new Promise(e=>setTimeout(e,350))}throw Error("incomplete")}catch(e){if(t){u("ready","本次检查未完成。已下载的 "+t.version+" 仍会在关闭全部窗口后生效。");return}
u("failed",!navigator.onLine||e.message==="offline"?"当前离线，请联网后重新检查。":"更新检查未完成。当前版本仍可用，请稍后重试。")}finally{navigator.serviceWorker?.removeEventListener("message",m);h(false)}}async function y(){
if(n!=="ready"||ke!=="settings"||!s)return
;const e=()=>!ve||r||fl.busy||fl.view||fl.pending||Tt.updating||Mt.updating||xt()||Le.writeError||Le.errors.size||Le.pending.size||wc.dirty||pi.size||Ie.reviewSaving||Ie.hypSaving||mo.busy||[...document.querySelectorAll("#view input,#view textarea")].some(e=>!e.disabled&&e.type!=="hidden"&&e.value&&(e.type==="password"||e.value!==e.defaultValue&&["text","url","textarea"].includes(e.type)))
;try{if(!navigator.onLine){u("ready","立即更新需要联网。也可以关闭所有复盘窗口，使用已下载的新版。");return}if(e())throw Error();await Ye();if(ke!=="settings"||n!=="ready")return;if(e())throw Error()
;location.replace("/api/update#settings")}catch{u("ready","还有输入、保存或对话未完成。请先处理好，再立即更新。")}}document.addEventListener("click",e=>{if(e.target.closest?.("#check-update"))void h()
;if(e.target.closest?.("#apply-update"))void y()});window.addEventListener("stream20:update-ready",m);document.addEventListener("stream20:render",e=>{if(e.detail?.route==="settings"){
document.getElementById("upgrade-note")?.remove();if(n!=="ready")void m()}});return{card:l}})();const Sl={site:3e4,health:2e4,headers:9e4,idle:12e4,firstSignal:15e4,firstText:48e4,progress:18e4,
heartbeat:15e3,clientIdle:6e4,chat:6e5,explore:6e5,summary:3e5,hyps:3e5,memory:12e4,grace:45e3,attempts:3,retryBudget:3e4,errorBody:5e3,backoff:600,jitter:250}
;const Il=["input_tokens","output_tokens","cache_read_input_tokens","cache_creation_input_tokens","cache_hit"]
;const El=["end_turn","max_tokens","length","stop_sequence","refusal","tool_use","pause_turn","model_context_window_exceeded"];function Dl(e,t){const n=t?.error||t
;const a=[n?.type,n?.code,n?.message].filter(e=>typeof e==="string").join(" ").toLowerCase()
;if(/insufficient[_ ](funds|balance|credit|quota)|quota[_ ](exceeded|exhausted)|exceeded.*quota|credit balance.*(low|insufficient)|out of credit|额度不足|余额不足/.test(a))return"quota_exceeded"
;if(/context[_ ](window|length)|too many (input )?tokens|prompt is too long|上下文过长/.test(a)||e===413)return"too_large"
;if(/unsupported[_ ](parameter|model)|(?:effort|thinking|output_config|xhigh|max_tokens).*(?:invalid|not supported|unsupported|unknown|not permitted)|(?:invalid|unsupported|unknown).*(?:effort|thinking|output_config|xhigh|max_tokens)/.test(a))return"unsupported"
;if([401,403].includes(e)||/authentication_error|invalid_api_key|permission_error/.test(a))return"provider_auth";if(/rate[_ ]limit|too many requests|请求过于频繁/.test(a))return"rate_limited"
;if(e===429)return"upstream_limited";if(e===400||e===422)return"rejected";return"upstream_error"}function Ol(e){if(e.type==="message_start"&&e.message)return"model"
;if(e.type==="content_block_start"&&e.content_block?.type==="thinking")return"thinking";const t=e.type==="content_block_start"?e.content_block:e.type==="content_block_delta"?e.delta:null
;if(t?.type==="thinking_delta"&&t.thinking)return"thinking";if(["text","text_delta"].includes(t?.type)&&typeof t.text==="string"&&t.text)return"text"
;if(e.type==="message_delta"&&e.delta?.stop_reason)return"model"}async function Ml(e,t,n,a=()=>{}){const s=e.getReader(),i=new TextDecoder("utf-8",{fatal:true});let r="",o=false
;const c=()=>s.cancel().catch(()=>{});t.addEventListener("abort",c,{once:true});try{for(;;){t.throwIfAborted();const e=await s.read();t.throwIfAborted();if(e.done)o=true;else if(e.value.length)a()
;try{r+=i.decode(e.value,{stream:!o})}catch{throw{code:"data_error"}}let c;while(c=/\r\n\r\n|\n\r?\n|\r\r(?!\n)/.exec(r)){const e=r.slice(0,c.index).split(/\r\n?|\n/);r=r.slice(c.index+c[0].length)
;const t=e.filter(e=>e.startsWith("data:")).map(e=>e.slice(5).trimStart()).join("\n");if(!t)continue;let a;try{a=JSON.parse(t)}catch{throw{code:"data_error"}}if(typeof a?.type!=="string")throw{
code:"data_error"};if(n(a)===true)return}if(r.length>1048576)throw{code:"data_error"};if(o)throw{code:"incomplete"}}}finally{t.removeEventListener("abort",c);if(!o)c();s.releaseLock()}}const Al={
chat:"自由对话",explore:"探索",summary:"总结",hyps:"提炼假设",health:"基础检测",probe:"真实模型检测"};const jl={unknown:"未确认完成",ok:"成功",failed:"失败",partial:"中断",stopped:"主动停止"};const Cl={client:"前端",site:"网站服务端",
access:"授权",relay:"上游",stream:"流式传输",output:"模型输出"};const Tl={start:"开始请求",response:"网站首次响应",authorized:"权限与配置检查通过",attempt:"尝试连接",headers:"上游响应",outcome:"尝试结束",model:"首次模型信号",thinking:"首次思考信号",
text:"首次正文",stop:"收到结束事件",result:"收到提炼结果",hidden:"页面隐藏",visible:"返回前台",offline:"网络离线",finish:"结束"};const ql={offline:"当前网络不可用，请检查网络连接。",site:"暂时无法连接网站服务。",unauthorized:"请重新确认 Claude 使用权限。",
forbidden:"请重新确认 Claude 使用权限。",no_session:"登录已过期，请重新登录。",identity_changed:"账号已变化，请刷新页面。",accounts_unavailable:"授权服务暂不可用。",provider_auth:"上游拒绝访问，请联系管理员检查服务凭据或权限。",not_configured:"AI 服务配置异常，请联系管理员。",
quota_exceeded:"当前 AI 服务额度不足。",rate_limited:"请求较为频繁，请稍后重试。",upstream_limited:"上游限制了请求，额度或频率原因尚未确认。",unsupported:"当前模型服务不支持所需配置。",too_large:"当前内容过长，请开启新对话或调整材料。",bad_request:"请求格式未通过检查。",
rejected:"上游拒绝了请求，具体原因尚未确认。",redirect:"服务转向异常，请联系管理员。",unreachable:"模型节点无法建立连接。",connect_timeout:"建立连接超时。",headers_timeout:"等待上游首次响应超时。",site_timeout:"等待网站响应超时。",idle_timeout:"上游传输超时。",
link_timeout:"网站数据传输超时。",signal_timeout:"等待首次模型信号超时。",text_timeout:"等待首次正文超时。",progress_timeout:"长时间未收到模型进展。",total_timeout:"本次请求已达到总时限。",upstream_error:"模型服务暂时不可用，请稍后重试。",
network:"上游连接异常，请求是否受理尚未确认。",stream_error:"回复过程中连接中断。",incomplete:"未收到完整结束事件。",data_error:"回复数据接收异常。",max_tokens:"本次回答已达到输出限制，可继续生成。",thinking_limit:"这次想得太久，没来得及回答，请重试",stopped:"已停止生成，回答未完成。",
unknown:"本次请求未完成，原因尚未确认。",mismatch:"测试回复与 OK 不符。",storage:"本机保存失败，本次请求未发送。"};const Ll=e=>e==="primary"?"主节点":e==="backup"?"备用节点":"未获取";const Nl=e=>Number.isSafeInteger(e)&&e>=0?e:undefined
;const _l=(e,t)=>typeof e==="string"&&Object.hasOwn(t,e)?e:undefined;const Rl=e=>typeof e==="string"&&/^claude-(?:sonnet|opus|haiku)-\d{1,2}(?:[.-]\d{1,2})?(?:-\d{8})?$/.test(e)?e:undefined
;const Pl=e=>typeof e==="string"&&/^REQ-[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(e)?e:undefined;const Hl={quota:"浏览器存储额度不足。请保留页面，腾出空间，勿清除网站数据。",conflict:"另一页或另一份记录已更新。请先复制输入，核对最新记录。",
identity:"当前账号发生变化。请保留输入并核对账号。",blocked:"浏览器禁止写入。请检查本站的存储权限。",closed:"数据库连接已失效。请先复制未保存内容，再重新打开原入口。",abort:"保存事务已中止。请保留页面，稍后重试保存。",data:"记录格式异常。请保留原内容和诊断信息。",unknown:"未能确定保存失败的原因。请保留页面和输入。"}
;function zl(e,t,n){const a={QuotaExceededError:"quota",SecurityError:"blocked",NotAllowedError:"blocked",InvalidStateError:"closed",TransactionInactiveError:"closed",AbortError:"abort",
DataCloneError:"data",DataError:"data"};const s=/账号已变化/.test(t?.message)?"identity":/另一个页面|已改变|已变更|两处更改/.test(t?.message)?"conflict":Object.hasOwn(a,t?.name)?a[t.name]:"unknown";e.saveStep=n
;e.saveReason=s;e.saveStore=typeof ge!=="undefined"&&ge==="idb"?"IndexedDB":typeof ge!=="undefined"&&ge==="local"?"localStorage":"unknown";return Hl[s]}function Bl(e){
if(e?.v!==1||!Pl(e.id)||!_l(e.mode,Al)||!Nl(e.start)||e.start>864e13)return;const t={v:1,id:e.id,mode:e.mode,start:e.start,result:_l(e.result,jl)||"unknown",model:Rl(e.model),returned:Rl(e.returned),
summaryModel:Rl(e.summaryModel),effort:["medium","high","xhigh"].includes(e.effort)?e.effort:undefined,code:_l(e.code,ql),stage:_l(e.stage,Cl),
stopReason:El.includes(e.stopReason)?e.stopReason:undefined};for(const n of["end","elapsed","status","max","response","firstSignal","firstText","after",...Il])t[n]=Nl(e[n])
;for(const n of["online","configured","sent","thinking","ended","partial","authorized","stream","backup","cache_hit"])if(typeof e[n]==="boolean")t[n]=e[n]
;t.events=(Array.isArray(e.events)?e.events:[]).filter(e=>_l(e?.name,Tl)&&Nl(e.ms)!=null).slice(-48).map(e=>({name:e.name,ms:e.ms,n:Nl(e.n)}))
;t.attempts=(Array.isArray(e.attempts)?e.attempts:[]).slice(0,3).filter(e=>["primary","backup"].includes(e?.node)).map(e=>{const t={node:e.node,code:_l(e.code,ql)}
;for(const n of["n","status","ms","duration","delay","after","start","wait"])t[n]=Nl(e[n]);return t});if(["before","after"].includes(e.saveStep)&&_l(e.saveReason,Hl)){t.saveStep=e.saveStep
;t.saveReason=e.saveReason;t.saveStore=["IndexedDB","localStorage"].includes(e.saveStore)?e.saveStore:"unknown"}if(e.localRetry===true)t.localRetry=true;return t}
const Fl=e=>["health","probe"].includes(e)?"stream20-claude-tests-v1":"stream20-claude-history-v1";const Jl=new Map;let Ul=false;function Wl(e="chat"){if(d.signal.aborted)return[];const t=Fl(e)
;let n=[];try{n=JSON.parse(k.getItem(t)||"[]").map(Bl).filter(Boolean)}catch{Ul=true}const a=new Map(n.map(e=>[e.id,e]));for(const e of Jl.values())if(Fl(e.mode)===t)a.set(e.id,e)
;return[...a.values()].sort((e,t)=>t.start-e.start).slice(0,30)}function Kl(e){if(d.signal.aborted||e.cleared)return;const t=Bl(e);if(!t)return;const n=Fl(e.mode)
;const a=[t,...Wl(e.mode).filter(e=>e.id!==t.id)].sort((e,t)=>t.start-e.start).slice(0,30);try{k.setItem(n,JSON.stringify(a));Jl.delete(e.id)}catch{Ul=true;Jl.set(e.id,t)
;if(Jl.size>60)Jl.delete(Jl.keys().next().value)}}function Vl(e,t,n){const a=Math.max(0,Date.now()-e.start);if(e.events.length<32||!["hidden","visible"].includes(t))e.events.push({name:t,ms:a,n:n})
;Kl(e)}function Yl(e){const t=e.split("/").pop();const n={v:1,id:"REQ-"+crypto.randomUUID(),mode:t,start:Date.now(),online:navigator.onLine,result:"unknown",attempts:[],events:[]}
;if(!["health","probe"].includes(t))ai.diag=n;Vl(n,"start");return n}function $l(){for(const e of["chat","health"])k.removeItem(Fl(e));Jl.clear();Ul=false
;for(const e of[ai.request,ai.hypRequest,chat.request,ai.test])if(e?.diag)e.diag.cleared=true;ai.diag=null}const Zl=e=>e==null?"未获取":new Date(e).toLocaleString("zh-CN",{hour12:false,
timeZone:globalThis.StreamZone?.selected||undefined});const Gl=e=>e==null?"未获取":(e/1e3).toFixed(3)+" 秒";const Xl=e=>e==null?"未获取":e?"是":"否";function Ql(e){const t=Bl(e);if(!t)return""
;const n=t.attempts,a=n.at(-1),s=t.mode==="health",i=!s&&t.mode!=="hyps";const r=e=>e==null?"未获取":e?"正常":"异常"
;const o=[["请求编号",t.id],["类型",Al[t.mode]],["结果",jl[t.result]],["开始",Zl(t.start)],["结束",Zl(t.end)],...t.code?[["故障阶段",Cl[t.stage]],["错误分类",t.code],["说明",ql[t.code]]]:[],["浏览器联网信号",r(t.online)],["网站 HTTP",t.status],["网站服务",r(t.status!=null?t.status<500:t.code==="site"?false:undefined)],["Claude 权限",r(t.authorized)],["服务配置",r(t.configured)],["模型调用",s?"未检测":t.result==="ok"?"正常":t.firstText!=null?"已收到正文":t.stage==="relay"?"异常":undefined],["收到有效流事件",i?Xl(t.stream):"未检测"],["收到结束事件",i?Xl(t.ended):"未检测"],["完整回复",s?"未检测":t.result==="ok"?"正常":t.firstText!=null?"异常":"未获取"],["结束原因",t.code||t.stopReason],["模型停止原因",t.stopReason],["收到思考信号",Xl(t.thinking)],["已保留部分内容",Xl(t.partial)],[s?"对话模型":"请求模型",t.model],...s?[["总结模型",t.summaryModel],["备用配置",Xl(t.backup)]]:[],["返回模型",t.returned],["项目要求强度",t.mode==="summary"?"high":t.mode==="hyps"?"medium":"xhigh"],["服务端配置强度",t.effort],["发起上游调用的强度",t.sent?t.effort:undefined],["上游确认生效强度",undefined],["最大输出 Token",t.max],["连接耗时",undefined],["网站首次响应",Gl(t.response)],["首次模型信号",Gl(t.firstSignal)],["首次正文",Gl(t.firstText)],["总耗时",Gl(t.elapsed)],...Il.map(e=>[e,t[e]]),["当前节点",Ll(a?.node)],["上游 HTTP",a?.status],["自动重试",n.length?n.length-1:undefined],["切换备用后成功",n.some(e=>e.node==="backup")?Xl(a.node==="backup"&&t.result==="ok"):"未切换"],["服务建议等待",Gl(t.after)]]
;const c=n.map(e=>["第 "+e.n+" 次",Ll(e.node)+" · HTTP "+(e.status??"未获取")+" · 上游首响应 "+Gl(e.ms)+" · "+(e.code||jl[t.result])+" · 耗时 "+Gl(e.duration)+(e.delay!=null?" · 计划等待 "+Gl(e.delay):"")+(e.wait!=null?" · 实际等待 "+Gl(e.wait):"")+(e.after!=null?" · Retry-After "+Gl(e.after):"")])
;const l=t.events.map(e=>["+"+Gl(e.ms),Tl[e.name]+(e.n?" · 第 "+e.n+" 次 "+Ll(n[e.n-1]?.node):"")]);if(t.code==="storage"||t.saveStep==="before"){o.splice(o.findIndex(([e])=>e==="浏览器联网信号"))
;o.push(["请求发送","未发送，未调用模型"],["总耗时",Gl(t.elapsed)])}
if(t.saveStep)o.splice(o.findIndex(([e])=>e==="结果")+1,0,["保存失败位置",t.saveStep==="before"?"发送前保存问题":"请求结束后保存对话"],["存储方式",t.saveStore],["保存错误",t.saveReason],["处理建议",Hl[t.saveReason]])
;if(t.localRetry)o.push(["本机自动重试","1 次，仅重试写入"]);return[...o,...c,...l].map(([e,t])=>e+"  "+(t??"未获取")).join("\n")}function ed(e){if(e.firstText)return""
;const t=Math.max(0,Math.floor((Date.now()-e.diag.start)/1e3));return(e.phase||"正在连接")+" · "+t+" 秒"+(t>=60?"。本次响应耗时较长，可继续等待或停止生成。":"")}function td(e){
return'<span class="fine" data-claude-status="'+e.diag.id+'">'+F(ed(e))+"</span>"}function nd(e){if(e.saveStep==="after")return"请求结束后未存好，请先保留内容。";if(e.saveStep==="before")return"未发送。"+Hl[e.saveReason]
;if(e.result==="unknown")return"未确认完成，请检查已收到的内容。"
;if(e.attempts?.length>1&&new Set(e.attempts.map(e=>e.node)).size===2&&e.attempts.every(e=>["unreachable","connect_timeout"].includes(e.code)))return"主备节点均未能建立连接，请稍后重试。"
;const t=e.partial&&e.result==="partial"&&e.code!=="max_tokens"?"已保留收到的内容。":"";return(ql[e.code]||"")+t+(e.code==="rate_limited"&&e.after?"建议等待 "+Math.ceil(e.after/1e3)+" 秒。":"")}function ad(){
return!!(ai.restoring||ai.request||ai.hypRequest||ai.test||typeof chat!=="undefined"&&chat.request)}function sd(e){
return window.confirm((e?"将参考原问题、材料和已收到的正文发起新请求续写，可能出现重复。":"将按原问题和当时的材料重新请求，原请求可能已被受理。")+"可能产生新的 API 调用费用。是否继续？")}function id(e,t){if(!e)return t;if(e.length>=12&&t.startsWith(e))return t
;const n=e.slice(-4096);if(t.length>=12){const a=t.slice(0,12);for(let s=n.indexOf(a);s>=0;s=n.indexOf(a,s+1)){if(t.startsWith(n.slice(s)))return e+t.slice(n.length-s)}}return e+t}
function rd(e,t,n,a){const s=t?.generation;const i={id:e.id,version:n?s.version||s.id:e.id,state:"unknown"};if(n)i.contributors=[...s.contributors||[],s.id].slice(-29)
;if(s?.previous)i.previous=ne(s.previous);else if(!n&&s&&(t.content||t.text)){const{base:e,hyps:n,...r}=s;i.previous={text:t.content||t.text,generation:ne(r)};if(t.at)i.previous.at=t.at
;if(t.stopReason)i.previous.stopReason=t.stopReason;if(a)i.previous.cards=ne(a)}return i}function od(e){return typeof e.previous==="string"?{text:e.previous,generation:{
id:"legacy-"+crypto.randomUUID(),state:"unknown"}}:ne(e.previous)}function cd(e){return!!e.generated?.trim()&&e.text!==e.prefix}function ld(e){return!d.signal.aborted&&p?.id===e.owner}
function dd(e,t){e.messages.push({role:"assistant",content:t},{role:"user",content:"请紧接上文自然续写，不要重复已有文字。"})}function ud(e,t){for(const n of Il)if(Nl(t?.[n])!=null)e[n]=t[n]
;if(typeof t?.cache_hit==="boolean")e.cache_hit=t.cache_hit}function fd(e,t,n){if(n.type==="error")throw{code:Dl(200,n)};const a=Ol(n),s=Math.max(0,Date.now()-t.start);if(n.type==="message_start"){
e.model=t.returned=Rl(n.message?.model);e.createdTokens=Nl(n.message?.usage?.cache_creation_input_tokens)||0;ud(t,n.message?.usage)}if(n.type==="message_delta"){ud(t,n.usage)
;const a=n.delta?.stop_reason;if(a!=null){const n=El.includes(a)?a:"unknown";if(e.stopReason&&e.stopReason!==n)throw{code:"data_error"};e.stopReason=t.stopReason=n}}if(n.type==="message_stop"){
e.ended=t.ended=true;Vl(t,"stop");return}if(!a)return;t.stream=true;if(t.firstSignal==null){t.firstSignal=s;Vl(t,"model")}const i=n.content_block||n.delta;if(a==="thinking"){
if(typeof i.thinking==="string")e.thinking+=i.thinking;e.phase="正在思考";if(!t.thinking){t.thinking=true;Vl(t,"thinking")}}if(a==="text"){if(t.firstText==null){t.firstText=s
;e.firstText=performance.now()||1;Vl(t,"text")}e.generated=(e.generated||"")+i.text;e.text=id(e.prefix,e.generated);return true}}function pd(e,t){
const n=e.diag,a=n.attempts.at(-1),s=Date.now()-n.start;if(t.step==="authorized"){n.configured=n.authorized=true;n.model=Rl(t.model);n.max=t.max;n.effort=t.effort;e.phase="正在等待响应"
}else if(t.step==="attempt"){if(a?.delay!=null)a.wait=Nl(t.wait);n.attempts.push({n:t.n,node:t.node,start:s});n.after=undefined;n.sent=true
;e.phase=t.n===1?"正在等待响应":(t.node==="backup"?"正在尝试备用连接":"正在重新连接")+" · 第 "+(t.n-1)+" 次"}else if(t.step==="headers"&&a){a.status=t.status;a.ms=t.ms;e.phase="正在等待响应"}else if(t.step==="outcome"&&a){
Object.assign(a,{code:t.code,delay:t.delay,after:t.after,duration:t.duration});n.after=t.after
;if(t.delay!=null)e.phase=(t.code==="rate_limited"?"请求较为频繁，等待重试":t.next==="backup"?"正在尝试备用连接":"正在重新连接")+" · 第 "+t.n+" 次"}else if(t.step==="failure")throw{code:_l(t.code,ql)||"unknown"};else return
;Vl(n,t.step,t.n)}async function md(e,t,n=()=>{}){const a=e.diag,s=a.mode,i=s==="health",r=s==="probe",o=r?"chat":s;const c=AbortSignal.any([d.signal,e.ctl.signal]);let l,u,f,p="client",m,h=()=>{}
;const y=t=>{if(!c.aborted){e.failure=t;e.ctl.abort()}};const g=(e,t)=>setTimeout(()=>y(t),e);const refresh=()=>{const t=B('[data-claude-status="'+a.id+'"]');if(t)t.textContent=ed(e)};const v=()=>{
refresh();u=setTimeout(v,1e3)};const w=()=>{const t=document.visibilityState==="hidden";if(t)e.flush?.();Vl(a,t?"hidden":"visible");refresh()};const b=()=>{Vl(a,"offline");y("offline")};let k=false,x
;const I=()=>{k=true;e.flush?.();clearTimeout(x);x=setTimeout(()=>{k=false},1500)};const E=()=>{e.flush?.();e.unconfirmed=true;e.ctl.abort()};const D=()=>{
if(a.response!=null&&document.visibilityState==="visible")M(Sl.clientIdle)};const O=()=>e.flush?.();const M=e=>{clearTimeout(l);l=g(e,"link_timeout")};const j=()=>c.throwIfAborted();try{j()
;if(navigator.onLine===false)throw{code:"offline"};const d=i?undefined:JSON.stringify(t);if(d&&(new TextEncoder).encode(d).length>(o==="chat"?262144:65536))throw{code:"too_large"};p="site"
;document.addEventListener("visibilitychange",w);document.addEventListener("visibilitychange",D);document.addEventListener("freeze",O);window.addEventListener("offline",b)
;window.addEventListener("pagehide",E);window.addEventListener("beforeunload",I);if(!i)h=uu(e);v();f=g(i?Sl.health:Sl[o]+Sl.grace,i?"site_timeout":"total_timeout");l=g(Sl.site,"site_timeout")
;const u=Ad("/api/"+o,{cache:"no-store",method:i?"GET":"POST",headers:{"x-ai-protocol":"1","x-ai-request-id":a.id,...i?{}:{"Content-Type":"application/json"}},body:d,signal:c});let y
;const k=new Promise((e,t)=>{y=()=>t(c.reason);c.addEventListener("abort",y,{once:true})});let x;try{x=await Promise.race([u,k])}finally{c.removeEventListener("abort",y)}j();a.status=x.status
;a.response=Date.now()-a.start;Vl(a,"response");M(Sl.clientIdle);e.phase="正在等待响应";refresh();if(!x.ok){const e=await x.json().catch(()=>null)
;const t=_l(e?.error?.code,ql)||(x.status===413?"too_large":"site");if(["forbidden","unauthorized","no_session","identity_changed","accounts_unavailable"].includes(t))p="access"
;if(["forbidden","unauthorized","no_session"].includes(t))a.authorized=false;if(t==="not_configured"){a.authorized=true;a.configured=false}
if(/^\d+$/.test(x.headers.get("retry-after")))a.after=Number(x.headers.get("retry-after"))*1e3;throw{code:t}}const C=x.headers.get("x-ai-protocol")==="1";if(i){const e=await x.json();j()
;if(!e.ok||!e.chat||!e.summary)throw{code:"not_configured"};a.configured=a.authorized=true;a.model=Rl(e.chat.model);a.summaryModel=Rl(e.summary.model);a.effort=e.chat.effort;a.max=e.chat.max
;a.backup=e.backup;ai.models=e.models;Vl(a,"authorized")}else if(s==="hyps"&&!C){m=await x.json();j()}else{if(!x.body||!x.headers.get("content-type")?.includes("text/event-stream"))throw{
code:"data_error"};p="relay";await Ml(x.body,c,t=>{j();if(C){if(t.type!=="journal")throw{code:"data_error"};if(t.step==="result"&&s==="hyps"){m=t.result;a.returned=Rl(t.model);ud(a,t.usage)
;a.stopReason="end_turn";Vl(a,"result");return true}if(t.step!=="model"){pd(e,t);refresh();return}t=t.event}p="stream";a.ended??=false;a.thinking??=false;if(fd(e,a,t)){if(!e.painted){e.painted=true
;refresh()}n()}else if(!e.firstText)refresh();return e.ended},()=>M(Sl.clientIdle));j()}if(s==="hyps"){
if(!Array.isArray(m?.hyps)||m.hyps.length>3||m.hyps.some(e=>typeof e?.text!=="string"||!e.text.trim()||e.text.length>300||typeof e.why!=="string"||!e.why.trim()||e.why.length>600))throw{
code:"data_error"}}else if(!i){p="output";if(!e.ended)throw{code:"incomplete"};if(["max_tokens","length"].includes(e.stopReason))throw{code:e.generated?.trim()?"max_tokens":"thinking_limit"}
;if(e.stopReason==="model_context_window_exceeded")throw{code:"too_large"};if(!cd(e)||!(e.stopReason==="end_turn"||s!=="summary"&&e.stopReason==="stop_sequence"))throw{code:"data_error"}
;if(r&&e.generated.trim()!=="OK")throw{code:"mismatch"}}a.result="ok";return m}catch(t){a.code=e.stopped?"stopped":e.failure||_l(t?.code,ql)||(p==="site"?"site":p==="stream"?"stream_error":"unknown")
;if(e.unconfirmed||k||d.signal.aborted){a.result="unknown";delete a.code}else if(e.stopped)a.result="stopped";else{
a.stage=a.code==="offline"?"client":["incomplete","data_error","idle_timeout","stream_error","link_timeout"].includes(a.code)?"stream":p
;a.result=e.generated&&!r||["incomplete","stream_error"].includes(a.code)?"partial":"failed";if(["incomplete","stream_error"].includes(a.code))a.ended=false
;if(a.stage==="stream"&&a.stream==null&&a.attempts.at(-1)?.status===200)a.stream=false}if(!r&&e.generated)a.partial=true}finally{clearTimeout(u);clearTimeout(l);clearTimeout(f);h()
;document.removeEventListener("visibilitychange",w);document.removeEventListener("visibilitychange",D);document.removeEventListener("freeze",O);window.removeEventListener("offline",b)
;window.removeEventListener("pagehide",E);window.removeEventListener("beforeunload",I);clearTimeout(x);e.ctl.abort();if(a.result!=="unknown"){a.end=Date.now();a.elapsed=Math.max(0,a.end-a.start)}
const t=a.attempts.at(-1);if(t&&a.elapsed!=null)t.duration??=Math.max(0,a.elapsed-t.start);if(a.result==="unknown")Kl(a);else Vl(a,"finish")}}function hd(e,t="查看诊断"){
return Pl(e)?'<button type="button" class="linkbtn" data-claude="'+e+'">'+t+"</button>":""}function yd(e){if(!e)return"";let t=hd(e.id)||'<span class="fine">该回答对应的诊断记录已不在当前保存范围内。</span>'
;if(e.version&&e.version!==e.id){t+=hd(e.version,"初始生成诊断");const n=(e.contributors||[]).filter(t=>t!==e.version)
;if(n.length)t+="<details><summary>此前续写诊断</summary>"+n.map((e,t)=>hd(e,"续写 "+(t+1))).join("")+"</details>"}return t+hd(e.lastFailure,"最近失败诊断")}function gd(e,t,n){const{id:a,previous:s}=t
;const i=(t,n)=>'<button type="button" class="linkbtn" data-act="'+e+'Recover" data-id="'+F(a)+'" data-op="'+n+'">'+t+"</button>"
;return'<div class="claude-actions">'+(n?i("继续生成","continue"):"")+i(n?"重新生成":"重试","retry")+(s?i("恢复原回答","restore"):"")+yd(t)+"</div>"}function vd(){if(!t)return""
;return'<section class="card" id="'+(Md?"settings-ai":"settings-claude")+'" ><h2 class="stage">Claude 服务</h2><button type="button" class="btn ghost sm" data-claude="open">服务状态与故障诊断</button></section>'
}function wd(e){if(!e)return'<p class="fine">该回答对应的诊断记录已不在当前保存范围内，可能已清空或超过保留上限。</p>';let t="";return'<dl class="claude-facts">'+Ql(e).split("\n").map(e=>{
const n=e.indexOf("  "),a=e.slice(0,n),s=e.slice(n+2);const i={"浏览器联网信号":"连接与输出","请求模型":"模型配置","对话模型":"模型配置","连接耗时":"阶段耗时",input_tokens:"用量与节点","第 1 次":"节点尝试"
}[a]||(a.startsWith("+")&&t!=="时间线"?"时间线":"");if(i)t=i;return(i?"</dl><h3>"+i+'</h3><dl class="claude-facts">':"")+"<dt>"+F(a)+"</dt><dd>"+F(s)+"</dd>"}).join("")+"</dl>"}const bd={filter:"all",
query:"",current:null};function kd(e){return(bd.filter==="all"||e.result===bd.filter)&&e.id.toLowerCase().includes(bd.query.toLowerCase())}function xd(e){
return e.map(e=>'<button type="button" class="claude-row" data-claude="'+e.id+'"><span>'+Al[e.mode]+" · "+jl[e.result]+"</span><small>"+Zl(e.start)+" ›</small><small>"+F(nd(e)||Gl(e.elapsed))+(e.attempts.some(e=>e.node==="backup")?" · 经过备用节点":"")+"</small></button>").join("")||'<p class="fine">暂无记录</p>'
}function Sd(e){const t=B("#claude-center"),n=Wl(),a=Wl("health");const s=(e,t)=>'<button type="button" class="linkbtn" data-claude="'+e+'">'+t+"</button>"
;const i=e=>'<div class="row"><h2 class="stage">'+e+"</h2>"+s("close","关闭")+"</div>";const r=[...n,...a].find(t=>t.id===e);bd.current=e;if(e){
t.innerHTML=i("请求详情")+'<div class="claude-actions">'+s("back","‹ 请求历史")+(r?s("copy","复制本条诊断"):"")+"</div>"+wd(r)}else{const e=ai.test
;t.innerHTML=i("Claude 服务诊断")+"<h3>最近业务请求</h3>"+xd(n.slice(0,1))+'<h3>连接检测</h3><p class="fine">基础检测仅检查网站、权限与配置，不调用模型。真实检测只发送「只回复 OK」，可能产生费用。</p>'+'<div class="claude-actions">'+(e?td(e)+s("stop","停止检测"):s("health","基础检测")+s("probe","真实模型检测"))+"</div>"+xd(a.slice(0,1))+(a.length>1?"<details><summary>更多检测记录</summary>"+xd(a.slice(1))+"</details>":"")+'<h3>请求历史 · 本机最近 30 次</h3><div class="claude-actions"><select aria-label="筛选请求" id="claude-filter">'+Object.entries({
all:"全部",...jl
}).map(([e,t])=>'<option value="'+e+'"'+(e===bd.filter?" selected":"")+">"+t+"</option>").join("")+'</select><input id="claude-search" placeholder="按请求编号查找" aria-label="请求编号" value="'+F(bd.query)+'"></div>'+'<div class="claude-actions">'+s("batch","复制筛选结果")+s("clear","清空诊断记录")+'</div><div id="claude-list">'+xd(n.filter(kd))+"</div>"
;const r=()=>{bd.filter=B("#claude-filter").value;bd.query=B("#claude-search").value.trim();B("#claude-list").innerHTML=xd(n.filter(kd))};B("#claude-filter").onchange=r;B("#claude-search").oninput=r}
if(Ul)t.insertAdjacentHTML("afterbegin",'<p class="ai-error">本机诊断存储异常，部分记录可能仅本次可见。</p>');if(!t.open)t.showModal();t.scrollTop=0}async function Id(e){if(ad()||d.signal.aborted)return
;if(e==="probe"&&!window.confirm("真实模型检测将发送一次简短的 Claude 请求，可能产生少量 API 调用费用。继续吗？"))return;const t=ai.test={ctl:new AbortController,text:"",thinking:"",diag:Yl(e)};Sd();try{await md(t,e==="probe"?{
messages:[{role:"user",content:"只回复 OK"}]}:null)}finally{ai.test=null;if(B("#claude-center").open&&!d.signal.aborted&&!bd.current)Sd(t.diag.id)}}document.addEventListener("click",async e=>{
const t=e.target.closest?.("[data-claude]")?.dataset.claude;if(!t||d.signal.aborted)return;e.preventDefault();const n=B("#claude-center");if(t==="close")n.close();if(t==="open"){bd.filter="all"
;bd.query="";Sd()}if(t==="back")Sd();if(Pl(t))Sd(t);if(t==="health"||t==="probe")await Id(t);if(t==="stop"&&ai.test){ai.test.stopped=true;ai.test.ctl.abort()}
if(t==="clear"&&window.confirm("清空本机本账号的业务诊断和检测记录？聊天、复盘和设置会保留。")){try{$l();Sd()}catch{me("清空失败，请检查存储权限。")}}if(t==="copy"||t==="batch"){
const e=t==="batch"?Wl().filter(kd):[...Wl(),...Wl("health")].filter(e=>e.id===bd.current);if(!e.length)return me("没有可复制的记录。");const a=e.map(Ql).join("\n\n——\n\n");try{
await navigator.clipboard.writeText(a);if(n.open)n.querySelector('[data-claude="'+t+'"]').textContent="已复制 "+e.length+" 条"}catch{if(n.open){const e=document.createElement("textarea");e.readOnly=true
;e.value=a;n.prepend(e);e.select()}}}});d.signal.addEventListener("abort",()=>{Jl.clear();ai.diag=null;ai.test?.ctl.abort();B("#claude-center")?.replaceChildren?.()})
;B("#claude-center")?.addEventListener("close",()=>{if(ai.test){ai.test.stopped=true;ai.test.ctl.abort()}});const Ed=(()=>{const e=()=>b("stream20-ai-time-once");const t=()=>ci.aiTimeAuto!==false
;let n=null,a=false;function s(){if(!a){a=true;try{const t=JSON.parse(sessionStorage.getItem(e()))
;if(le(t?.date)&&typeof t.clock==="string"&&/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(t.clock)&&U.options.has(t.zone)&&Number.isInteger(t.offset)&&t.offset>=-720&&t.offset<=840)n=t}catch{}}return n}
function i(t){n=t;a=true;try{if(t)sessionStorage.setItem(e(),JSON.stringify(t));else sessionStorage.removeItem(e())}catch{}}function r(){const{date:e,clock:t}=U.parts()
;return U.options.get(U.selected)+" · "+e+" "+t}function o(e){return e.date+" "+e.clock+" · "+U.options.get(e.zone)}function c(){const e=s()
;return'<div class="ai-time-summary"><div><strong>AI 参考时间</strong><p class="fine" data-clock-now>'+F(r())+"</p></div>"+'<button type="button" class="linkbtn" data-act="clockEdit">'+(e?"修改":"指定时间")+" ›</button></div>"+(e?d():'<p class="fine" data-time-mode>默认跟随项目时钟。'+(t()?"AI 可根据问题临时切换。":"AI 自动切换已关闭。")+"</p>")
}function l(){return Md?'<section class="card" id="ai-time-settings">'+c()+"</section>":""}function d(){const e=s();if(!e)return""
;return'<div class="ai-time-once"><button type="button" class="linkbtn" data-act="clockEdit">下次提问 · '+F(o(e))+"</button>"+'<button type="button" class="linkbtn" data-act="clockClear">取消</button></div>'
}function u(){const e=B("#chat-dialog"),n=s()||U.parts()
;e.innerHTML='<div class="ai-time-panel"><header class="row"><h2>AI 参考时间</h2><button type="button" class="icon-button" data-act="chatDialogClose" aria-label="关闭">×</button></header>'+'<p class="fine">项目时钟</p><p data-clock-now>'+F(r())+"</p>"+'<label class="chat-toggle"><input type="checkbox" id="ai-time-auto"'+(t()?" checked":"")+">允许 AI 根据问题临时切换</label>"+'<p class="fine">默认按项目时间回答。例如问“假设现在是明早八点”，AI 可以按那个时间回答。只影响本次提问。</p>'+'<fieldset><legend>仅指定下一次提问</legend><label>日期<input id="ai-time-date" type="date" min="1000-01-01" max="9999-12-31" value="'+F(n.date)+'"></label>'+'<label>时分<input id="ai-time-clock" type="time" step="60" value="'+F(n.clock)+'"></label></fieldset>'+'<p class="fine">手动指定优先，按当前项目时区解释。用于下一条聊天或复盘探索，不会切换记录日期或发送该日记录。</p>'+'<p role="alert" id="ai-time-error" class="ai-error"></p><div class="row"><button class="btn ghost sm" type="button" data-act="clockFollow">跟随项目</button><button class="btn sm" type="button" data-act="clockApply">用于下次提问</button></div></div>'
;if(!e.open)e.showModal();e.scrollTop=0}function f(e){let t=null;if(e){const e=B("#ai-time-date").value,n=B("#ai-time-clock").value,a=B("#ai-time-error")
;if(!le(e)||e<"1000-01-01"||!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(n)){a.textContent="请选择完整的日期和时分。";return}const s=U.instant(e+"T"+n),i=U.parts(s);if(!Number.isFinite(s)||i.date!==e||i.clock!==n){
a.textContent="这个时区当天没有这个时刻，请换一个时间。";return}t={date:e,clock:n,zone:U.selected,offset:U.offset(s)/6e4}}p();i(t);B("#chat-dialog").close();render(true);me(t?"已指定下次提问的参考时间。":"已跟随项目时钟。")}function p(){
ci.aiTimeAuto=B("#ai-time-auto").checked;Ta();for(const e of document.querySelectorAll("[data-time-mode]"))e.textContent="默认跟随项目时钟。"+(t()?"AI 可根据问题临时切换。":"AI 自动切换已关闭。")}
document.addEventListener("change",e=>{if(e.target.id==="ai-time-auto")p()});function m(){i(null);if(B("#chat-dialog").open)B("#chat-dialog").close();render(true)}function h(e,n,a,i){
const r=e.projectTime=U.forAI(n);r.allowAuto=t();const o=a?s():i;if(o)r.reference={date:o.date,clock:o.clock,zone:o.zone,offset:o.offset};return o}function y(e){if(e&&e===s())i(null)}function g(){
for(const e of document.querySelectorAll("[data-clock-now]"))e.textContent=r()}for(const e of["stream:minute","stream:zone"])window.addEventListener(e,g);return{prepare:h,consume:y,pending:s,card:l,
chip:d,options:c,edit:u,apply:f,clear:m,label:o}})();const Dd=ql;const Od=[["review","当天复盘"],["preds","预测"],["caps","随手记"],["events","单件复盘"],["archives","对话存档"],["hyps","当天关联的假设"],["timeline","时序"]]
;const ai={sessions:new Map,date:null,models:null,request:null,confirm:null,texts:new Map,diag:null,hypResults:new Map,hypRequest:null};let Md=I;function Ad(e,t){
const n=AbortSignal.any([d.signal,t.signal]);return fetch(e,{...t,signal:n,headers:{...t.headers,"x-journal-owner":p?.id||"guest"}})}if(t&&!Md)document.documentElement?.classList.add("journal-no-ai")
;function jd(e=ai.date){if(!ai.sessions.has(e)){const t=Ee["ai-explore:"+e]||{},n=Array.isArray(t.messages)?t.messages.filter(e=>["user","assistant"].includes(e.role)&&typeof e.content==="string"):[]
;let a=typeof t.input==="string"?t.input:"";if(n.at(-1)?.role==="user"&&!a)a=n.pop().content;ai.sessions.set(e,{date:e,tab:"summary",messages:n,input:a,materials:t.materials||null,
selection:t.selection||null,contextSummary:t.contextSummary||"",roundModel:t.model||"",roundId:t.id||te(),consent:null,summaryPreview:Ee["ai-summary:"+e]?.text||null,summaryNotice:"",
exploreNotice:n.length||a?"已恢复本机草稿":"",summaryError:"",exploreError:"",retry:null,tokens:0})}return ai.sessions.get(e)}function Cd(){return Object.assign({review:true,preds:true,caps:true,
events:false,timeline:false,archives:false,hyps:false},ci.aiMaterials||{})}function Td(e){const t=e.evening;if(!t)return"";const n=t.raw||{},a=[],s=(e,t)=>{if(t)a.push(e+"："+String(t))}
;if(t.mode==="min"){s("不一样的一刻",n.q1);s("在乎的",n.q2)}else{const e=n.A||{},t=n.C||{},a=n.E||{};s("时间最多的三块",[e.b0,e.b1,e.b2].filter(Boolean).join(" / "));s("主动做的事",e.self);s("意外回看",n.surprise)
;[["那一刻","fact"],["脑子里的原话","quote"],["身体感觉","body"],["做了什么","did"],["在乎的","care"],["第三人称回看","third"]].forEach(([e,n])=>s(e,t[n]));s("明天留意",a.watch);s("明天的预测",a.tmr)}s("写下的假设",t.D&&t.D.text)
;return a.join("\n")}function qd(e){const t=S.days[e]||ae(e),n=dn(e),a=fn(e),s=new Set;(t.preds||[]).forEach(e=>{if(e.hid)s.add(e.hid)});(t.caps||[]).forEach(e=>{if(e.hyp)s.add(e.hyp)})
;if(t.evening&&t.evening.D&&t.evening.D.hid)s.add(t.evening.D.hid);n.forEach(e=>{if(e.Dres&&e.Dres.hid)s.add(e.Dres.hid)})
;const i=Object.values(S.hyps).filter(t=>s.has(t.id)||(t.ev||[]).some(t=>t.date===e));return{timeline:Mo(t,e),review:Td(t),preds:(t.preds||[]).map(e=>({text:e.text||"",result:e.result||"",
actual:e.actual||""})),caps:(t.caps||[]).filter(t=>mi(e,t)).map(e=>({time:G(e.at),fact:e.fact||"",emos:e.emos||[],inten:e.inten||0,quote:e.quote||"",care:e.care||""})),events:n.map(wr).join("\n\n"),
archives:a.map(e=>{const t=e.data||{},n=t.summary||{},a=t.deep_dive||{};return[n.headline,...n.points||[],a.moment,...a.timeline||[],...t.open_questions||[]].filter(Boolean).join("\n")}).join("\n\n"),
hyps:i.map(e=>({no:e.no||0,text:ce(e),sup:sn(e,"sup"),con:sn(e,"con")}))}}function Ld(e,t){const n=qd(e),a=[];["review","events","archives"].forEach(e=>{
if(t[e]&&n[e])a.push(Od.find(t=>t[0]===e)[1]+"\n"+n[e])});return{...t.timeline?{timeline:n.timeline}:{},review:a.join("\n\n"),preds:t.preds?n.preds:[],caps:t.caps?n.caps:[],hyps:t.hyps?n.hyps:[]}}
function Nd(e){if(e.materials){const t=e.materials
;return[t.timeline?.length?"时序 "+t.timeline.length+" 项":"",t.review?"当天文字材料":"",t.preds.length?"预测 "+t.preds.length+" 条":"",t.caps.length?"随手记 "+t.caps.length+" 条":"",t.hyps.length?"当天关联假设 "+t.hyps.length+" 条":""].filter(Boolean).join("、")+"（本轮已固定）"
}const t=e.selection||Cd(),n=qd(e.date)
;return Od.filter(([e])=>t[e]&&(typeof n[e]==="string"?n[e].length:n[e].length)).map(([e,t])=>t+(Array.isArray(n[e])?" "+n[e].length+" 条":"")).join("、")||"尚未选择材料"}function _d(e,t,n,a=[]){
const s=n.map(e=>({role:e.role,content:e.content,...e.partial?{partial:true}:{},...e.stopReason?{stopReason:e.stopReason}:{},...e.generation?{generation:ne(e.generation)}:{}}))
;const i=a.find(t=>t.id===e);if(i){if(JSON.stringify(i.messages)===JSON.stringify(s))return i;e=crypto.randomUUID()}return{id:e,at:(new Date).toISOString(),model:t||"",messages:s}}function Rd(e){
if(!e.messages.length&&!e.input){delete Ee["ai-explore:"+e.date];return zt()}const t=ai.request&&ai.request.session===e&&ai.request.mode==="explore"&&!ai.request.finished?ai.request:null
;const n=ne(e.messages).concat(t?[{role:"assistant",content:t.text,partial:true,generation:ne(t.generation)}]:e.retry?.generation?[{role:"assistant",content:"",partial:true,
generation:ne(e.retry.generation)}]:[]);const a=S.days[e.date]?.ai?.explores;if(a?.some(t=>t.id===e.roundId)&&(!t||cd(t))){e.roundId=_d(e.roundId,e.roundModel,n,a).id}Ee["ai-explore:"+e.date]={
id:e.roundId,messages:n,input:e.input,materials:ne(e.materials),selection:ne(e.selection),contextSummary:e.contextSummary,model:e.roundModel};const s=zt();if(!s)e.exploreNotice="草稿未存成功，请先保留页面。"
;return s}function Pd(e){const t=S.days[e]||{}
;return!!(t.tl?.length||t.tlShort?.length||t.plan?.length||t.evening||(t.preds||[]).length||(t.caps||[]).length||dn(e).length||fn(e).length||t.ai||Ee["ai-explore:"+e]||Ee["ai-summary:"+e])}
function Hd(e){if(!e)return"还没总结";if(e.stopped)return"上次总结已停止";if(["max_tokens","length"].includes(e.stopReason))return"上次总结已截断";return e.generation?.state==="ok"?"已总结":"已有总结"}function zd(e){
if(!Pd(e))return"";if(!Md)return'<button type="button" class="ai-entry" data-act="aiOpen" data-key="'+e+'">和 Claude 聊一聊</button>'
;const t=(S.days[e]||{}).ai||{},n=(t.explores||[]).length,a=Hd(t.summary)+(n?" · 探索 "+n+" 次":"");const s=Ee["ai-explore:"+e]
;return'<button type="button" class="ai-entry" data-act="aiOpen" data-key="'+e+'"><span>和 Claude 聊一聊</span><small>'+(s?"继续探索草稿":!navigator.onLine?"离线阅读":!t.summary&&!n?"还没聊过":a)+'</small><span aria-hidden="true">›</span></button>'
}function Bd(e,t,n=""){ai.texts.set(e,String(t||""));return'<div class="ai-prose '+n+'" id="'+e+'"></div>'}function Fd(e){if(!Md)return"";const t=(S.days[e]||{}).ai&&S.days[e].ai.summary
;if(!t||!t.text)return""
;return'<button type="button" class="ai-summary-link" data-act="aiOpen" data-key="'+e+'" aria-label="阅读 AI 总结"><span class="ai-eyebrow">Claude 的总结'+" · "+Hd(t)+"</span>"+Bd("ai-card-summary",t.text,"ai-six-lines")+'<span class="ai-summary-foot">查看总结 <span aria-hidden="true">›</span></span></button>'
}function Jd(e,t){if(!e)return;const n=document.createDocumentFragment();String(t||"").split(/\n\s*\n/).forEach(e=>{const t=document.createElement("p");t.textContent=e;n.append(t)})
;e.replaceChildren(n)}function Ud(){Cu();ai.texts.forEach((e,t)=>Jd(document.getElementById(t),e));if(ke==="ai")Wd()}function Wd(){const e=ai.request;if(!e||ke!=="ai"||e.session.date!==ai.date)return
;const t=B("#ai-live-"+e.mode);if(!t)return;const n=window.innerHeight+window.scrollY>=document.documentElement.scrollHeight-160;Jd(t,e.text);t.classList.toggle("is-streaming",true)
;if(n&&e.mode==="explore")B("#ai-stream-anchor")?.scrollIntoView({block:"nearest",behavior:"auto"})}function Kd(){render(true)}function Vd(e,t="summary"){if(!Md||!le(e))return;ai.date=e;jd(e).tab=t
;xe=e;const n="#ai?day="+e;if(location.hash===n){ke="ai";Kd()}else location.hash=n}function Yd(e){
return["max_tokens","length"].includes(e?.stopReason)?'<p class="fine" role="status">回答到上限被截断了</p>':e?.partial?'<p class="fine">未完成</p>':""}function $d(e,t){
const n=t==="summary",a=n?Ee["ai-summary:"+e.date]:e.messages.at(-1);const s=!n&&e.retry?e.retry.generation:a?.generation,i=ai.request?.session===e&&ai.request.mode===t;let r=e[t+"Error"],o=""
;if(!i&&s&&s.state!=="ok"){const i=Wl().find(e=>e.id===(s.lastFailure||s.id));r||=i&&i.result!=="ok"?nd(i):s.state==="stopped"?"已停止生成。":"本次回答未确认完成。";if(n){
if(!e.summaryUnsaved&&["max_tokens","length"].includes(s.stopReason))r="本次总结已达到输出长度限制，尚未完整生成。"+(s.lastFailure?r:"");if(a.text&&!e.summaryUnsaved)r+="已保留未完成草稿。"
;if(S.days[e.date]?.ai?.summary)r+=S.days[e.date].ai.summary.generation?.state==="ok"?"上一次完整总结仍然保留。":"上一次总结仍然保留。"}o=gd(t,s,n?a.text:e.retry?"":a.content)
;if(r&&e[t+"Id"]&&![s.id,s.lastFailure].includes(e[t+"Id"]))o=hd(e[t+"Id"])+o}else if(!i&&r&&e[t+"Id"])o=hd(e[t+"Id"]);return(r?'<div class="ai-error" role="status">'+F(r)+"</div>":"")+o}
function Zd(e){return'<p class="ai-material-line">将发送：'+F(Nd(e))+' <button type="button" class="linkbtn" data-act="aiMaterials">修改</button></p>'}function Gd(e){
const t=(S.days[e.date]||{}).ai&&S.days[e.date].ai.summary,n=ai.request&&ai.request.session===e&&ai.request.mode==="summary"?ai.request:null;let a='<section class="ai-summary-pane" aria-label="总结">'
;if(n)a+=td(n)+Bd("ai-live-summary",n.text,"is-streaming")+'<button type="button" class="btn ghost" data-act="aiStop">停止</button>'+(t?'<p class="fine">完整生成后才会替换上次总结。</p>':"");else if(t&&t.text)a+=(e.summaryPreview?'<button type="button" class="linkbtn" data-act="aiViewSaved">查看上次总结</button>':"")+'<p class="ai-eyebrow">从今天的材料里，看见一点线索</p>'+Bd("ai-saved-summary",t.text)+Yd(t)+yd(t.generation)+'<p class="ai-generated">'+X(e.date)+" · "+G(t.at)+" 生成"+(t.stopped?" · 已停止":"")+'</p><div class="ai-summary-actions"><button type="button" class="btn" data-act="aiToExplore">带着总结去探索 <span aria-hidden="true">↗</span></button><button type="button" class="btn ghost" data-act="aiGenerate"'+(ai.request?" disabled":"")+">重新生成</button></div>";else a+='<div class="ai-empty"><span class="ai-date-note">'+X(e.date)+' · 给这一天留一点回声</span><h2>把零散的片段，<br>连成一条线。</h2><p>从你选的记录里，回看发生了什么、<br>什么值得再观察。不急着给自己下结论。</p><button type="button" class="btn" data-act="aiGenerate"'+(ai.request||!navigator.onLine?" disabled":"")+'>生成总结 <span aria-hidden="true">↗</span></button></div>'
;if(!n&&e.summaryPreview)a+='<details class="ai-partial"'+Vi("ai:partial:"+e.date)+"><summary>本次未完成的文字</summary>"+Bd("ai-summary-partial",e.summaryPreview)+"</details>"
;if(e.summaryNotice)a+='<p class="fine" role="status">'+F(e.summaryNotice)+"</p>";return a+$d(e,"summary")+Zd(e)+"</section>"}function Xd(e){
const t=ai.request&&ai.request.session===e&&ai.request.mode==="explore"?ai.request:null,n=(S.days[e.date]||{}).ai||{},a=n.explores||[];let s='<section class="ai-explore-pane" aria-label="探索">'
;if(!e.messages.length){
s+='<div class="ai-explore-intro"><p class="ai-eyebrow">不用一次想明白</p><h2>从一个小问题开始。</h2><p class="fine">'+(n.summary?"会带上当天的总结，和你选的材料一起聊。":"会从你选的当天材料出发，一次只聊一个问题。")+'</p><div class="ai-starters">'+["哪条预测的落空，最值得再看一眼？","有没有一个小细节，和我对自己的判断不同？","明天可以做什么小尝试，验证今天的发现？"].map((e,t)=>'<button type="button" data-act="aiStarter" data-v="'+t+'"><span>'+e+'</span><span aria-hidden="true">↗</span></button>').join("")+"</div></div>"
}
s+='<div class="ai-messages">'+e.messages.map((t,n)=>'<article class="ai-message '+t.role+'"><span class="ai-eyebrow">'+(t.role==="user"?"我":"Claude")+"</span>"+Bd("ai-message-"+n,t.content)+Yd(t)+(t.generation?.state==="ok"||n<e.messages.length-1?yd(t.generation):"")+"</article>").join("")+(t?'<article class="ai-message assistant"><span class="ai-eyebrow">Claude</span>'+td(t)+Bd("ai-live-explore",t.text,"is-streaming")+"</article>":"")+'</div><div id="ai-stream-anchor"></div>'
;if(e.tokens>=3e4||e.messages.length>=58)s+='<p class="ai-error">这轮内容已经很长了。先保存，再开新一轮继续探索。</p>';if(e.exploreNotice)s+='<p class="fine" role="status">'+F(e.exploreNotice)+"</p>";s+=$d(e,"explore")
;s+='<div class="ai-composer">'+(typeof Ed==="undefined"?"":Ed.chip())+'<label class="sr-only" for="ai-question">继续探索</label><textarea id="ai-question" rows="2" placeholder="写下你的想法，或一个还没想清楚的问题…"'+(t?" disabled":"")+">"+F(e.input)+'</textarea><div class="ai-compose-tools"><span class="fine">仅本机草稿</span><button type="button" class="btn" data-act="'+(t?"aiStop":"aiSend")+'"'+(!t&&(ai.request||!navigator.onLine)?" disabled":"")+">"+(t?"停止":e.retry&&!e.input?"重试这次追问":"发送")+"</button></div></div>"+Zd(e)
;if(e.messages.length)s+='<div class="ai-round-actions"><button type="button" class="btn ghost" data-act="aiSaveExplore"'+(ai.request?" disabled":"")+">保存这次探索</button>"+bu(e.roundId,e.messages.filter(e=>e.role==="assistant").length>=2)+'<button type="button" class="linkbtn" data-act="aiNewRound"'+(ai.request?" disabled":"")+">开新一轮</button></div>"+ku(e.roundId)
;const i=a.length?a.slice().reverse().map((t,n)=>'<article class="ai-history-item" data-chat-id="'+F(t.id)+'"><div class="row"><span class="fine">'+X(e.date)+" · "+G(t.at)+" · "+t.messages.filter(e=>e.role==="user").length+" 次追问</span>"+bu(t.id,true)+'<button type="button" class="linkbtn" data-act="aiDeleteExplore" data-id="'+F(t.id)+'">删除</button></div>'+ku(t.id)+t.messages.map((e,t)=>'<div class="ai-message '+e.role+'"><span class="ai-eyebrow">'+(e.role==="user"?"我":"Claude")+"</span>"+Bd("ai-history-"+n+"-"+t,e.content)+Yd(e)+yd(e.generation)+"</div>").join("")+"</article>").join(""):'<p class="fine">保存后，这一轮会收进当天记录。</p>'
;return s+di("ai:history:"+e.date,"ai-history","之前的探索（"+a.length+"）",i,{close:"收起之前的探索（"+a.length+"）",className:"ai-history"})+"</section>"}function Qd(){if(!ai.date){
const e=new URLSearchParams(location.hash.split("?")[1]||"").get("day");ai.date=le(e)?e:xe}const e=jd();ju(e)
;return'<div class="ai-page"><div class="ai-tabs" role="tablist" aria-label="聊天方式">'+[["summary","总结"],["explore","探索"]].map(([t,n])=>'<button type="button" role="tab" aria-selected="'+(e.tab===t)+'" data-act="aiTab" data-v="'+t+'">'+n+"</button>").join("")+"</div>"+(!navigator.onLine?'<p class="ai-error" role="status">需要联网。已有内容仍可阅读。</p>':"")+(ai.request&&ai.request.mode!==e.tab?'<p class="fine">'+(ai.request.mode==="summary"?"总结":"探索")+'正在生成 <button type="button" class="linkbtn" data-act="aiStop">停止</button></p>':"")+(e.tab==="summary"?Gd(e):Xd(e))+"</div>"
}function eu(){const e=ke==="ai";document.body.classList.toggle("ai-mode",e);B("#ai-shell").hidden=!e;if(!e)return;document.body.classList.add("writing-mode");B("#writing-shell").hidden=true
;B("#ai-title").textContent="和 Claude 聊一聊 · "+X(ai.date);B("#day-shell").hidden=true;B("#week-shell").hidden=true}function tu(){
return t?"":'<section class="card" id="settings-ai"><h2 class="stage">AI</h2><p class="fine">AI 只在 zwgcb.cn 上可用。</p></section>'}function nu(e){return{selection:e.selection||Cd(),
materials:e.materials||Ld(e.date,Cd())}}function au(e){return!!(e.timeline?.length||e.review.trim()||e.preds.length||e.caps.length||e.hyps.length)}function su(e=null,chat=null){if(e==="hyps"){Iu(chat)
;return}const t=e==="chat"?{date:chat.date}:jd(),n=e==="chat"?{selection:Cd(),materials:Ld(t.date,Cd())}:nu(t),a=qd(t.date),s=!!t.materials;ai.confirm={mode:e,selection:ne(n.selection),...e==="chat"?{
chatDate:t.date}:{}};const i=B("#ai-confirm")
;i.innerHTML='<header class="row"><div><p class="ai-eyebrow">'+X(t.date)+' · 仅这一天</p><h2 id="ai-confirm-title">这次发给 Claude 的内容</h2></div><button type="button" class="icon-button" data-act="aiConsentCancel" aria-label="关闭发送确认">×</button></header><p class="fine">发送时会带上项目时间。'+(e==="chat"?"所选材料会保留在这段对话中，后续消息也会带上。":"由你选择；本机其他日期的记录不会发送。")+'</p><div class="ai-checklist">'+Od.map(([e,t])=>'<label><input type="checkbox" data-ai-check="'+e+'"'+(n.selection[e]?" checked":"")+(s||!a[e].length?" disabled":"")+"><span>"+t+"</span><small>"+(!a[e].length?"无记录":Array.isArray(a[e])?a[e].length+" 条":"已写")+"</small></label>").join("")+"</div>"+(s?'<p class="fine">这轮材料已固定。保存后开新一轮，才能更换材料。</p>':"")+'<details class="ai-preview"><summary>查看实际发送的文字</summary><div id="ai-material-preview" class="ai-prose"></div></details><p class="ai-error" id="ai-consent-error" role="status"></p><button type="button" class="btn" data-act="aiConsentAccept">'+(e==="chat"?"确认带到下一条消息":e?"确认并发送":"保存选择")+"</button>"
;iu();i.showModal()}function iu(){if(ai.confirm.chatDate){B("#ai-material-preview").textContent=JSON.stringify({date:ai.confirm.chatDate,materials:Ld(ai.confirm.chatDate,ai.confirm.selection)},null,2)
;return}const e=jd(),t=e.materials||Ld(e.date,ai.confirm.selection);let n=JSON.stringify({date:e.date,materials:t},null,2)
;if(ai.confirm.mode==="explore")n+="\n\n已有总结：\n"+(e.materials?e.contextSummary:(S.days[e.date]||{}).ai?.summary?.text||"")+"\n\n本轮对话：\n"+e.messages.map(e=>(e.role==="user"?"我":"Claude")+"："+e.content).join("\n\n")+"\n\n我："+(e.input||e.retry?.question||"")
;B("#ai-material-preview").textContent=n}function ru(e,t){return JSON.stringify({date:e.date,selection:t.selection,materials:t.materials})}function ou(e){const t=jd();if(!Md||ad())return
;t[e+"Error"]="";if(e==="summary"&&Ee["ai-summary:"+t.date]&&!window.confirm("使用当前选择重新总结会替换未完成的草稿，并可能产生调用费用。要继续吗？"))return;if(e==="explore"&&!t.input.trim()&&t.retry){fu("explore",{dataset:{
op:"retry",id:t.retry.generation.id}});return}if(e==="explore"&&!t.input.trim()&&!t.retry){t.exploreError="写下一点想法，再发给 Claude。";Kd();B("#ai-question")?.focus();return}
if(e==="explore"&&(t.tokens>=3e4||t.messages.length>=58)){t.exploreError="这轮内容已经很长了，保存后开新一轮吧。";Kd();return}const n=nu(t);if(!au(n.materials)){su(e);return}if(t.consent!==ru(t,n)){su(e);return}
pu(e,t,n)}async function cu(e,t=[]){await yo([["days",e.date,e]],[],t)}async function lu(e,t){const n=e.session,a=se(n.date)
;if(ai.request!==e||!ld(e)||ai.sessions.get(n.date)!==n||e.diag.result!=="ok"||!e.ended||e.stopReason!=="end_turn"||!cd(e)||e.stopped||e.unconfirmed||Ee[t]?.generation?.id!==e.diag.id||JSON.stringify(a.ai?.summary)!==e.basis)throw Error("总结已变化")
;const{previous:s,...i}=e.generation;a.ai={...a.ai,summary:{text:e.text,at:(new Date).toISOString(),model:e.model||ai.models?.summary||"",stopped:false,stopReason:e.stopReason,generation:i}}
;await cu(a,[[z,t]])}async function du(e){if(!e)return false;if(typeof Le==="undefined")return true;await Promise.allSettled([...Le.pending]);return!Le.errors.has(z)}function uu(e){
let t=null,n=false,a=false;const s=async()=>{if(a||n||t||e.ctl.signal.aborted||document.visibilityState!=="visible"||!navigator.wakeLock?.request)return;n=true;try{
const n=await navigator.wakeLock.request("screen");if(a||e.ctl.signal.aborted){await n.release();return}t=n;n.addEventListener("release",()=>{if(t===n)t=null})}catch{}finally{n=false}};const i=()=>{
if(a)return;a=true;document.removeEventListener("visibilitychange",s);e.ctl.signal.removeEventListener("abort",i);const n=t;t=null;if(n)Promise.resolve(n.release()).catch(()=>{})}
;document.addEventListener("visibilitychange",s);e.ctl.signal.addEventListener("abort",i,{once:true});void s();return i}async function fu(e,t){if(!Md||ad()||d.signal.aborted||ai.restoring)return
;const n=jd(),a=e==="summary",s=a?Ee["ai-summary:"+n.date]:n.messages.at(-1);const i=!a&&n.retry?n.retry.generation:s?.generation,r=t.dataset.op;if(!i||i.id!==t.dataset.id||i.state==="ok")return
;if(!a&&!n.retry&&n.messages.at(-2)?.role!=="user")return;if(r==="restore"&&i.previous){const t=od(i),r="ai-summary:"+n.date;const o={generation:t.generation};if(a){Ee[r]={...o,text:t.text,
materials:s.materials};n.summaryPreview=t.text}else{n.messages[n.messages.length-1]={...o,role:"assistant",partial:true,content:t.text,...t.stopReason?{stopReason:t.stopReason}:{}}}ai.restoring=true
;const c=await du(a?zt():Rd(n));ai.restoring=false;if(d.signal.aborted)return;if(!c){if(a){Ee[r]=s;n.summaryPreview=s.text}else n.messages[n.messages.length-1]=s;n[e+"Error"]="原回答未保存，请保留页面重试。"}else{
n[e+"Id"]=t.generation.id;n[e+"Error"]="";n[e+"Thinking"]=""}Kd();return}if(!sd(r==="continue"))return;return pu(e,n,{materials:a?s.materials:n.materials,selection:n.selection},{op:r,
text:a?s.text:n.retry?"":s.content})}async function pu(e,t,n,a){if(!Md||ad()||d.signal.aborted||ai.sessions.get(t.date)!==t)return;const s=e==="summary",i="ai-summary:"+t.date;const r={date:t.date,
materials:ne(n.materials)},o=a?.op==="continue"?a.text:"";let c,l;if(!s){c=ne(a?t.retry?.base||t.messages.slice(0,-2):t.messages);l=a?t.retry?.question||t.messages.at(-2).content:t.input.trim()
;if(c.at(-1)?.role==="user")c.pop();r.summary=t.materials?t.contextSummary:(S.days[t.date]||{}).ai?.summary?.text||"";r.messages=[...c.filter(e=>e.content.trim()).map(e=>({role:e.role,
content:e.content})),{role:"user",content:l}];if(o)dd(r,o)}else if(o)r.continueFrom=o;const u=a&&!s?t.messages.filter(e=>e.role==="user").at(-1)?.timeRef:null
;const f=typeof Ed!=="undefined"?Ed.prepare(r,t.date,!s&&!a,u):null;const m=Yl(e);t[e+"Id"]=m.id;t[e+"Error"]="";t[e+"Notice"]=""
;if((new TextEncoder).encode(JSON.stringify(r)).length>65536||r.messages?.length>60){Object.assign(m,{result:"failed",code:"too_large",stage:"client",end:Date.now(),elapsed:Date.now()-m.start})
;Vl(m,"finish");t[e+"Error"]=Dd.too_large;Kd();return}const h=s?Ee[i]:a&&!t.retry?t.messages.at(-1):null;const y=a||s&&h&&JSON.stringify(h.materials)===JSON.stringify(r.materials)
;let g=rd(m,y?h:null,!!o);const v=ai.request={mode:e,session:t,owner:p?.id,basis:JSON.stringify(S.days[t.date]?.ai?.summary),ctl:new AbortController,diag:m,generation:g,prefix:o,text:o,thinking:"",
start:performance.now()};if(!s){t.materials=ne(n.materials);t.selection=ne(n.selection);t.contextSummary=r.summary;if(f&&!a)Ed.consume(f);t.messages=[...c,{role:"user",content:l,...f?{
timeRef:r.projectTime.reference}:{}}];if(!a)t.input="";t.retry=null}else t.summaryPreview=null;v.flush=()=>{if(ai.request!==v||!ld(v))return false;if(h&&!v.finished&&!cd(v))return true
;if(!s)return Rd(t);Ee[i]={text:v.text,materials:v.materials||r.materials,generation:ne(g)};return zt()};v.flush();Kd();await md(v,r,()=>{if(!ld(v)||ai.request!==v)return
;if(!v.frame)v.frame=requestAnimationFrame(()=>{v.frame=null;Wd()});if(!v.checkpoint){v.checkpoint=true;v.flush()}else if(!v.draftTimer)v.draftTimer=setTimeout(()=>{v.draftTimer=null;v.flush()},800)})
;clearTimeout(v.draftTimer);cancelAnimationFrame(v.frame);v.finished=true;if(ai.request!==v||!ld(v)){if(ai.request===v)ai.request=null;return}g.state=m.result;if(v.stopReason)g.stopReason=v.stopReason
;if(!cd(v)&&(h?.content||h?.text)){v.text=h.content||h.text;v.materials=h.materials;v.stopReason=h.stopReason||h.generation.stopReason;v.generation=g={...h.generation,lastFailure:m.id}}
t[e+"Thinking"]=v.thinking;if(m.result!=="ok"&&m.code!=="max_tokens")t[e+"Error"]=nd(m);if(s){if(m.result==="ok")g.state="unknown";t.summaryPreview=v.text;t.summaryUnsaved=!await du(v.flush())
;if(t.summaryUnsaved)t.summaryError="草稿没有存成功，请先保留页面。";if(m.result==="ok"&&!t.summaryUnsaved&&ai.request===v&&ld(v)){try{g.state="ok";await lu(v,i)
;if(ai.request===v&&ld(v)&&Ee[i]?.generation.id===m.id){delete Ee[i];t.summaryPreview=null;t.summaryError="";t.summaryUnsaved=false;zt()}}catch{g.state="unknown";t.summaryError="总结没存成功，请先保留这个页面。"}}
}else{if(v.text.trim()||a){t.messages.push({role:"assistant",content:v.text,generation:g,...m.result!=="ok"?{partial:true}:{},...v.stopReason?{stopReason:v.stopReason}:{}})}else{t.retry={base:c,
question:l,generation:g}}t.roundModel=v.model||t.roundModel;t.tokens=(m.input_tokens||0)+(m.cache_read_input_tokens||0)+(v.createdTokens||0);const e=g.previous;if(m.result==="ok")delete g.previous
;const n=await du(Rd(t));if(!n&&e){g.previous=e;g.state="unknown";t.messages.at(-1).partial=true}t.exploreNotice=n?"草稿已存 · "+G(new Date):"草稿未存成功，请先保留页面。"}if(ai.request===v)ai.request=null
;if(ld(v)&&ke==="ai")Kd()}async function mu(){const e=jd();if(ai.request)return false;if(!e.messages.some(e=>e.role==="assistant")){e.exploreError="还没有可保存的回复。";Kd();return false}
const t=se(e.date),n=t.ai||{},a=n.explores||[];const s=_d(e.roundId,e.roundModel,e.messages,a);t.ai={...n,explores:a.includes(s)?a:[...a,s]};const i=e.input?[]:[[z,"ai-explore:"+e.date]];try{
await cu(t,i)}catch{e.exploreError="这次探索没存成功，请先保留草稿。";Kd();return false}if(typeof Lf!=="undefined")Lf.additional("explore",t.date,t.ai.explores.indexOf(s));const r=e.input;hu(e,r);me("这次探索已收进当天记录。")
;Kd();return true}function hu(e,t=""){Object.assign(e,{messages:[],input:t,materials:null,selection:null,contextSummary:"",roundId:te(),roundModel:"",retry:null,tokens:0,exploreError:"",
exploreNotice:"",consent:null});Rd(e)}function yu(){const e=B("#ai-confirm");if(e.open)e.close();ai.confirm=null}function gu(){const e=jd();if(ai.request)return;if(!e.messages.length&&!e.input){hu(e)
;Kd();return}const t=e.messages.some(e=>e.role==="assistant");ai.confirm={newRound:true};const n=B("#ai-confirm")
;n.innerHTML='<h2 id="ai-confirm-title">先收好这一轮？</h2><p class="fine">'+(t?"保存后可在“之前的探索”里阅读；新一轮会重新选择材料。":"还没收到回复，输入已保存在本机草稿。可以继续这一轮，或放下它重新开始。")+'</p><div class="ai-dialog-actions"><button type="button" class="btn" data-act="aiSaveAndNew"'+(t?"":" disabled")+'>保存并开新一轮</button><button type="button" class="btn ghost" data-act="aiDiscardRound">不保存，开新一轮</button><button type="button" class="linkbtn" data-act="aiConsentCancel">继续这一轮</button></div>'
;n.showModal()}const vu={aiHypExtract(e){Su(e.dataset.chat)},aiHypEdit(e){Ou(e)},aiHypCancel(e){const t=Du(e);if(t&&!t.saving){delete t.edit;Kd()}},aiHypAdd(e){Mu(e)},aiHypJump(e){Ie.hypFilter="all"
;ai.jumpHyp=e.dataset.id;if(location.hash==="#hyps")Kd();else location.hash="#hyps"},aiHypSource(e){const t=S.hyps[e.dataset.id]?.src;if(t?.type==="ai"){
const e="#ai?day="+t.date+"&chat="+encodeURIComponent(t.chatId);if(location.hash===e){ai.sourceHash=null;Kd()}else location.hash=e}},aiOpen(e){const t=e.dataset.key
;Vd(t,e.classList.contains("ai-entry")&&Ee["ai-explore:"+t]?"explore":"summary")},aiBack(){xe=ai.date;location.hash="#review"},aiTab(e){jd().tab=e.dataset.v;Kd()},aiToExplore(){jd().tab="explore";Kd()
},aiViewSaved(){B("#ai-saved-summary")?.scrollIntoView({block:"start"})},aiGenerate(){ou("summary")},aiSend(){ou("explore")},aiStop(){if(ai.request){ai.request.stopped=true;ai.request.ctl.abort()}},
aiStarter(e){jd().input=e.querySelector("span").textContent;jd().tab="explore";Rd(jd());Kd();B("#ai-question")?.focus()},summaryRecover(e){fu("summary",e)},exploreRecover(e){fu("explore",e)},
aiHypStop(){if(ai.hypRequest){ai.hypRequest.stopped=true;ai.hypRequest.ctl.abort()}},aiHypRetry(e){const t=ai.hypResults.get(wu(e.dataset.chat))?.retry;if(t&&!ad()&&sd(false))Eu(t)},aiMaterials(){su()
},aiConsentCancel(){yu()},aiConsentAccept(){const e=jd(),t=ai.confirm;if(!t)return;if(t.mode==="hyps"){yu();Eu(t);return}if(t.chatDate){const e=Ld(t.chatDate,t.selection);if(!au(e)){
B("#ai-consent-error").textContent="至少选择一项有内容的材料。";return}chat.attachment={date:t.chatDate,materials:e};Ku();yu();render(true);return}const n={selection:t.selection,
materials:e.materials||Ld(e.date,t.selection)};if(!au(n.materials)){B("#ai-consent-error").textContent="至少选择一项有内容的材料。";return}ci.aiMaterials=ne(t.selection);Ta();e.consent=ru(e,n);const a=t.mode;yu()
;if(a)pu(a,e,n);else Kd()},aiSaveExplore(){mu()},aiNewRound(){gu()},async aiSaveAndNew(){if(await mu())yu()},aiDiscardRound(){hu(jd());yu();Kd()},aiDeleteExplore(e){const t=e.dataset.id;ai.confirm={
deleteId:t};const n=B("#ai-confirm")
;n.innerHTML='<h2 id="ai-confirm-title">删除这次探索？</h2><p class="fine">当天复盘和总结会保留。</p><div class="row"><button type="button" class="btn ghost" data-act="aiConsentCancel">取消</button><button type="button" class="btn" data-act="aiDeleteConfirm">删除</button></div>'
;n.showModal()},async aiDeleteConfirm(){const e=se(ai.date);if(!e.ai)return;e.ai.explores=(e.ai.explores||[]).filter(e=>e.id!==ai.confirm.deleteId);try{await cu(e);yu();Kd()}catch{
me("删除没存成功，请保留页面后再试。")}}};document.addEventListener("input",e=>{if(e.target.dataset.aiHypEdit!==undefined){const t=Du(e.target);if(t)t.edit=e.target.value}if(e.target.id==="ai-question"&&ai.date){
const t=jd();t.input=e.target.value;Rd(t)}});document.addEventListener("change",e=>{if(e.target.dataset.aiCheck&&ai.confirm){ai.confirm.selection[e.target.dataset.aiCheck]=e.target.checked;iu()}})
;document.addEventListener("keydown",e=>{if(e.target.id==="ai-question"&&(e.ctrlKey||e.metaKey)&&e.key==="Enter"&&!e.isComposing){e.preventDefault();ou("explore")}})
;B("#ai-confirm").addEventListener("cancel",e=>{e.preventDefault();yu()});window.addEventListener("pagehide",()=>{if(ai.date&&!ai.request)Rd(jd())});window.addEventListener("offline",()=>{
if(["ai","review"].includes(ke))Kd()});window.addEventListener("online",()=>{if(["ai","review"].includes(ke))Kd()});function wu(e){return ai.date+"|"+e}function bu(e,t){
return t?'<button type="button" class="btn ghost sm" data-act="aiHypExtract" data-chat="'+F(e)+'"'+(ad()?" disabled":"")+">提炼假设</button>":""}function ku(e){const t=ai.hypResults.get(wu(e))
;if(!t)return"";const n=' data-chat="'+F(e)+'"';let a='<div class="ai-hyp-results" data-results-chat="'+F(e)+'" aria-live="polite">'
;if(t.busy)return a+td(ai.hypRequest)+'<button type="button" class="linkbtn" data-act="aiHypStop">停止</button></div>'
;if(t.error)a+='<p class="ai-error" role="status">'+F(t.error)+'</p><button type="button" class="linkbtn" data-act="aiHypRetry"'+n+">重试</button>"+hd(t.failureId||t.requestId)
;if(t.hyps?.length===0)a+='<p class="fine">这次对话里没有找到适合验证的假设</p>';return a+(t.hyps||[]).map((e,t)=>{const a=n+' data-index="'+t+'"'
;return'<article class="ai-hyp-card"><p class="ai-hyp-text">'+F(e.text)+'</p><p class="fine">依据：'+F(e.why)+"</p>"+(e.near?'<p class="fine">和 #'+e.near+" 相近</p>":"")+(e.added?'<button type="button" class="linkbtn" data-act="aiHypJump" data-id="'+F(e.added.id)+'">已加入 #'+e.added.no+" ↗</button>":e.edit!==undefined?'<label>确认假设文字<textarea data-ai-hyp-edit=""'+a+' rows="3" maxlength="300"'+(e.saving?" disabled":"")+">"+F(e.edit)+'</textarea></label><p class="fine">确认后会保留来源对话，方便以后回看。只保存这条猜测，不把模型的依据记成证据。</p><div class="row"><button type="button" class="btn sm" data-act="aiHypAdd"'+a+(e.saving?" disabled":"")+">"+(e.saving?"正在保存…":"确认加入")+'</button><button type="button" class="linkbtn" data-act="aiHypCancel"'+a+(e.saving?" disabled":"")+">取消</button></div>":'<button type="button" class="btn ghost sm" data-act="aiHypEdit"'+a+">加入我的假设</button>")+(e.error?'<p class="ai-error">'+F(e.error)+"</p>":"")+"</article>"
}).join("")+"</div>"}function xu(e){const t=jd(),n=(S.days[t.date]?.ai?.explores||[]).find(t=>t.id===e);if(e===t.roundId)return{id:e,date:t.date,model:t.roundModel,messages:ne(t.messages)};return n?{
...ne(n),date:t.date}:null}function Su(e){if(!Md||ad())return;const chat=xu(e);if(!chat)return;if(!navigator.onLine){me(Dd.offline);return}su("hyps",chat)}function Iu(chat){const e={
messages:chat.messages.map(e=>({role:e.role,content:e.content})),hyps:Object.values(S.hyps).map(e=>({no:e.no,text:ce(e)}))};ai.confirm={mode:"hyps",chat:chat,payload:e};const t=B("#ai-confirm")
;t.innerHTML='<header class="row"><h2 id="ai-confirm-title">提炼前，确认发送内容</h2><button type="button" class="icon-button" data-act="aiConsentCancel" aria-label="关闭发送确认">×</button></header><p class="fine">会发送这次对话的全文和现有假设的文字。提炼结果只在本次打开期间保留，你确认加入后才会写入记录。</p><details class="ai-preview"><summary>查看实际发送的文字</summary><div id="ai-material-preview" class="ai-prose"></div></details><button type="button" class="btn" data-act="aiConsentAccept">确认并提炼</button>'
;B("#ai-material-preview").textContent=JSON.stringify(e,null,2);t.showModal()}async function Eu(e){if(!Md||ad()||d.signal.aborted)return
;const t=e.chat.date+"|"+e.chat.id,n=ai.hypResults.get(t),a=Yl("hyps");const s={chat:e.chat,busy:true,hyps:n?.hyps,requestId:n?.requestId||a.id};ai.hypResults.set(t,s);const i=ai.hypRequest={
owner:p?.id,ctl:new AbortController,diag:a};Kd();try{const t=await md(i,e.payload);if(!ld(i)||ai.hypRequest!==i)return;if(t){s.requestId=a.id;s.hyps=t.hyps.map(t=>({text:t.text,why:t.why,
near:Number.isInteger(t.near)&&e.payload.hyps.some(e=>e.no===t.near)?t.near:null}))}else{if(n?.hyps)s.chat=n.chat;s.failureId=a.id;s.error=nd(a);s.retry=e}}finally{s.busy=false
;if(ai.hypRequest===i)ai.hypRequest=null;if(ld(i)&&ke==="ai")Kd()}}function Du(e){return ai.hypResults.get(wu(e.dataset.chat))?.hyps?.[Number(e.dataset.index)]}function Ou(e){const t=Du(e)
;if(!t||t.added||t.saving)return;t.edit=t.text;t.error="";Kd()}async function Mu(e){const t=ai.hypResults.get(wu(e.dataset.chat)),n=Du(e)
;if(!Md||!t||!n||n.added||n.saving||n.edit===undefined||!ip())return;const a=n.edit.trim();if(!a||a.length>300){n.error="请写下 1–300 字的假设。";Kd();return}n.saving=true;n.error="";Kd();try{
const chat=t.chat,e=se(chat.date),s=e.ai||{},i=[];const r=s.explores||[];const o=_d(t.sourceId||chat.id,chat.model,chat.messages,r);if(!r.includes(o)){e.ai={...s,explores:[...r,o]}
;i.push(["days",chat.date,e])}const c=bn({text:a,src:{type:"ai",date:chat.date,chatId:o.id}});await yo([...i,["hyps",c.id,c],["meta","counters",{...S.meta.counters,hypSeq:c.no
}]],[["days",chat.date,S.days[chat.date]]]);t.sourceId=o.id;n.text=a;n.added={id:c.id,no:c.no};delete n.edit}catch{n.error="没有保存成功，请保留页面并重试。"}finally{n.saving=false;Kd()}}function Au(e){
if(!Md)return"";const t=e.src
;return t?.type==="ai"&&le(t.date)&&typeof t.chatId==="string"?'<button type="button" class="linkbtn fine" data-act="aiHypSource" data-id="'+F(e.id)+'">来自 '+t.date.slice(5).replace("-","/")+" 的对话</button>":""
}function ju(e){const t=new URLSearchParams(location.hash.split("?")[1]||"").get("chat");if(!t||ai.sourceHash===location.hash)return;ai.sourceHash=location.hash;e.tab="explore"
;const n=(S.days[e.date]?.ai?.explores||[]).some(e=>e.id===t);if(n){Ki("ai:history:"+e.date,true);ai.jumpChat=t}else me("来源对话已删除或不在这台设备上。")}function Cu(){
const e=ke==="hyps"?ai.jumpHyp:ke==="ai"?ai.jumpChat:null;if(!e)return;ai.jumpHyp=null;ai.jumpChat=null;requestAnimationFrame(()=>{
const t=ke==="hyps"?"data-hyp-id":"data-chat-id",n=Array.from(document.querySelectorAll("["+t+"]")).find(n=>n.getAttribute(t)===e);if(n){n.tabIndex=-1;n.focus({preventScroll:true});n.scrollIntoView({
block:"start"})}})}const chat={doc:null,input:"",attachment:null,request:null,error:"",thoughts:new Map,edits:new Map,busy:new Set,queues:new Map,follow:true,search:"",jump:null}
;const Tu=e=>String(e??"").slice(5).replace("-","/")
;const qu=()=>Object.entries(S.meta).filter(([e,t])=>e.startsWith("chat:")&&t&&typeof t.id==="string"&&Array.isArray(t.messages)).map(([,e])=>e).sort((e,t)=>String(t.updated).localeCompare(String(e.updated)))
;function Lu(){const e=(new Date).toISOString();return{id:te(),title:"新对话",created:e,updated:e,messages:[],cards:{}}}function Nu(){const e=qu(),t=new Set(e.map(e=>e.id))
;for(const[n,a]of Object.entries(Ee)){if(!n.startsWith("chat:")||t.has(n.slice(5))||!a.input&&!a.attachment)continue;e.unshift({id:n.slice(5),title:a.input?.trim()||"已选择的材料",messages:[],
localDraft:true})}return e}const _u=new WeakSet;function Ru(e,t=false){if(!e?.operation||e.type!=="ev")return false;try{const n="chat-undo:"+(p?.id||"guest")+":"+e.operation;if(t){
sessionStorage.setItem(n,String(e.undoUntil));setTimeout(()=>{try{sessionStorage.removeItem(n)}catch{}},10100)}return sessionStorage.getItem(n)===String(e.undoUntil)}catch{return false}}
const Pu=e=>!!e&&!e.existing&&e.status==="added"&&Number.isFinite(e.undoUntil)&&Date.now()<=e.undoUntil&&(_u.has(e)||Ru(e));function Hu(e,t){
return Object.fromEntries(Object.entries(e.cards).filter(([e])=>e.startsWith(t+":")))}function zu(e,t,n={}){for(const n of Object.keys(Hu(e,t)))delete e.cards[n]
;for(const[a,s]of Object.entries(n))if(a.startsWith(t+":"))e.cards[a]=s;for(const n of chat.edits.keys())if(n.startsWith(e.id+":"+t+":"))chat.edits.delete(n)}function Bu(e){
return e?.generation?.version||e?.generation?.id}function Fu(e){const t=[];for(const n of Object.values(S.hyps)){for(const a of n.ev||[])if(a.id===e)t.push({h:n,e:a})
;for(const a of n.history||[])if(a.ev?.some(t=>t.id===e))t.push({h:n})}return t}function Ju(e,t,n,a){const s=e.ref
;return!!n&&t.id===s.hypId&&t.no===s.no&&n.kind===a.kind&&t.no===+a.no&&n.note===e.text&&n.src==="chat:"+chat.doc.id&&(!e.operation||n.operation===e.operation)}function Uu(e,t){const n=Fu(e.ref.id)
;if(!n.length)return"missing";const{h:a,e:s}=n[0];return n.length===1&&Ju(e,a,s,t)?"added":"changed"}function Wu(){if(!Md||d.signal.aborted)return null
;const e=new URLSearchParams(location.hash.split("?")[1]||"").get("id");if(chat.doc&&(!e||chat.doc.id===e))return chat.doc;const t=e&&S.meta["chat:"+e],n=e&&Ee["chat:"+e]
;const a=e&&chat.request?.doc.id===e?chat.request.doc:null;chat.doc=a||ne(t)||Lu();chat.doc.cards||={};if(!t&&n&&e)chat.doc.id=e;const s=n?.index,i=n?.reply
;if(!a&&i?.role==="assistant"&&Number.isInteger(s)&&s>0&&chat.doc.messages[s-1]?.at===n.userAt){const e=chat.doc.messages[s]
;if(s===chat.doc.messages.length||s===chat.doc.messages.length-1&&i.generation?.base&&i.generation.base===e?.generation?.id){if(e)vf(chat.doc,s);if(e&&Bu(e)!==Bu(i))zu(chat.doc,s)
;chat.doc.messages[s]=ne(i)}}chat.errorId=null;chat.input=n?.input||"";chat.attachment=n?.attachment||null;chat.error=e&&!t&&!n?"这次对话已删除或不在这台设备上。":"";chat.follow=true;chat.scrollTop=0;return chat.doc}
function Ku(e=chat.doc,t=false){if(!e||d.signal.aborted)return;const n=chat.request?.doc===e?chat.request:null;if(n&&!t){const e=performance.now();if(e-n.lastDraft<1e3)return;n.lastDraft=e}
const a="chat:"+e.id,s=Ee[a]||{},i=e===chat.doc;if(i){s.input=chat.input;s.attachment=ne(chat.attachment)}if(n&&!n.preparing&&(!n.prior||n.finishedAt||cd(n))){const t=e.messages[n.index]
;if(t?.content||t?.generation){s.index=n.index;s.userAt=e.messages[n.index-1]?.at;s.reply=ne(t);if(!n.finishedAt)s.reply.partial=true}}if(s.input||s.attachment||s.reply)Ee[a]=s;else delete Ee[a]
;if(!zt())chat.error="聊天草稿未保存，请先保留页面。";if(i&&ke==="chat"&&!new URLSearchParams(location.hash.split("?")[1]||"").has("id"))history.replaceState(null,"","#chat?id="+encodeURIComponent(e.id))}
function Vu(e){for(const t of Object.values(e.cards||{}))if(t.type==="plan"&&t.replaced&&Date.now()>t.undoUntil)delete t.replaced;e.updated=(new Date).toISOString();const t=ne(e),n=e.id,a="chat:"+n
;const s=p?.id;const i=(chat.queues.get(n)||Promise.resolve()).catch(()=>{}).then(()=>{if(d.signal.aborted||s!==p?.id)throw Error("账号已变化");return yo([["meta",a,t]])});chat.queues.set(n,i)
;return i.then(()=>{if(d.signal.aborted||s!==p?.id)return;const e=Ee[a];if(!e)return
;if(e.reply&&(JSON.stringify(t.messages[e.index])===JSON.stringify(e.reply)||t.messages[e.index]?.generation?.state==="ok"&&t.messages[e.index].generation.id===e.reply.generation?.id)){delete e.reply
;delete e.index;delete e.userAt}if(!e.input&&!e.attachment&&!e.reply)delete Ee[a];zt()}).finally(()=>{if(chat.queues.get(n)===i)chat.queues.delete(n)})}async function Yu(e,t,n,a,s=[]){
if(d.signal.aborted||chat.request||chat.queues.has(e.id))throw Error("对话已变化");const i=S.meta["chat:"+e.id],r=Number(t.split(":")[0]);const o=e.messages[r],c=i?.messages[r]
;if(c&&Bu(c)!==Bu(o)&&o.generation?.base!==c.generation?.id)throw Error("回答已变化");if(n.status==="added"&&n.type!=="plan")n.source=Gu(t,e)?.text;const l=ne(e);l.cards[t]=ne(n)
;l.updated=(new Date).toISOString();if(n.type!=="plan"&&!n.existing&&n.status==="added"){hf(l,r,o,Number(t.split(":")[1]),n,l.updated)}await yo([...a,["meta","chat:"+e.id,l]],s)
;if(d.signal.aborted)return;const u=S.meta["chat:"+e.id];e.cards[t]=n;e.updated=l.updated;if(l.messages[r-1]?.sourceId)e.messages[r-1].sourceId=l.messages[r-1].sourceId
;if(u?.sources)e.sources=ne(u.sources);else delete e.sources;if(n.status==="added"&&!n.existing){_u.add(n);Ru(n,true)}}function $u(e,t=true){const n=[],a=[];let s=0,i=false
;const r=String(e).split("\n");const o=e=>{if(n.at(-1)?.type==="text")n.at(-1).text+=e;else n.push({type:"text",text:e})};for(let e=0;e<r.length;e++){const c=r[e],l=c.trim(),d=e<r.length-1?"\n":""
;if(!t&&e===r.length-1&&("<plan".startsWith(l)||l.startsWith("<plan ")&&!l.includes(">")))break;const u=/^<plan date="(\d{4}-\d{2}-\d{2})">$/.exec(l);if(u){
const a=r.findIndex((t,n)=>n>e&&t.trim()==="</plan>");if(a<0){if(t)o(r.slice(e).join("\n"));break}const s=r.slice(e+1,a),c=[],l=[];for(const e of s)(so(e)?c:l).push(e)
;if(!i&&le(u[1])&&c.length&&s.length<=12){n.push({type:"plan",date:u[1],text:c.join("\n"),index:2});i=true;if(l.length)o(l.join("\n")+"\n")}else o(r.slice(e,a+1).join("\n")+(a<r.length-1?"\n":""));e=a
;continue}const f=/^<(hyp|pred|ev|ask)(\s[^>]*)?>(.*?)<\/\1>$/.exec(l);if(!f){
if(!t&&e===r.length-1&&(/^<(?:hyp|pred|ev|ask)\b/.test(l)||["<","<h","<hy","<p","<pr","<pre","<e","<a","<as"].includes(l)))continue;o(c+d);continue}const[,p,m="",h]=f,y={};let g=true,v=m
;v=v.replace(/\s+([a-z]+)="([^"]*)"/g,(e,t,n)=>{if(Object.hasOwn(y,t))g=false;y[t]=n;return""});g=g&&!v.trim()&&h.trim().length>0&&[...h].length<=300
;if(p==="hyp"||p==="ask")g=g&&!Object.keys(y).length;if(p==="pred")g=g&&Object.keys(y).length===1&&le(y.date)
;if(p==="ev")g=g&&Object.keys(y).length===2&&/^[1-9]\d*$/.test(y.no||"")&&Number.isSafeInteger(+y.no)&&["sup","con"].includes(y.kind);if(p==="ask"){
g=g&&a.length<2&&r.slice(e+1).every(e=>!e.trim()||/^<ask>[^\n]*<\/ask>$/.test(e.trim()));if(g){a.push(h.trim());continue}}else if(g&&s<2){n.push({type:p,text:h.trim(),...y,index:s++});continue}o(c+d)}
return{parts:n,asks:a}}function Zu(e){if(e.type==="hyp")return Object.values(S.hyps).find(t=>Wn(ce(t),e.text));if(e.type==="pred")return(S.days[e.date]?.preds||[]).find(t=>Wn(t.text,e.text))
;return null}function Gu(e,t=chat.doc){const[n,a]=e.split(":").map(Number);return $u(t.messages[n]?.content||"").parts.find(e=>e.type!=="text"&&e.index===a)}function Xu(e){
const t=Gu(e),n=chat.doc.cards[e];if(t&&n?.text)t.text=n.text;return t}function Qu(e,t,n=false){if(e.type==="plan")return ol(e,t,n);let a=chat.doc.cards[t]
;if(a&&(a.type!==e.type||a.source&&a.source!==e.text))return'<article class="chat-card"><p>'+F(e.text)+'</p><span class="fine">卡片内容已变化，请核对已保存的记录。</span></article>'
;if(a?.status==="added"&&(a.type==="hyp"&&!S.hyps[a.ref.id]||a.type==="pred"&&!S.days[a.ref.date]?.preds?.some(e=>e.id===a.ref.id)))return'<article class="chat-card"><p>'+F(a.text||e.text)+'</p><span class="fine">关联记录已不存在。</span></article>'
;if(a?.type==="ev"&&a.status==="added"){const t=Uu(a,e);if(t==="changed")return'<article class="chat-card"><p>'+F(e.text)+'</p><span class="fine">证据或关联已变化，请到假设库核对。</span></article>'
;if(t==="missing")a={...a,status:"missing"}}if(a?.text)e={...e,text:a.text};const s=Zu(e),i=e.type==="ev"?Object.values(S.hyps).find(t=>t.no===+e.no):null
;const r=e.type==="hyp"?"假设":e.type==="pred"?e.date===$(Y(),1)?"明天的预测":Tu(e.date)+" 的预测":"给 H"+e.no+" 加"+(e.kind==="sup"?"支持证据":"反例")
;const o=' data-key="'+t+'"',c=chat.busy.has(chat.doc.id+":"+t),l=chat.edits.get(chat.doc.id+":"+t)
;let d='<article class="chat-card '+(a?.status==="added"?"is-added":"")+'" data-card-key="'+t+'"><span class="ai-eyebrow">'+F(r)+"</span>"
;d+=l!==undefined?'<label class="sr-only" for="chat-edit-'+t+'">编辑卡片文字</label><textarea id="chat-edit-'+t+'" data-chat-edit="'+t+'" rows="3" maxlength="300">'+F(l)+"</textarea>":"<p>"+F(e.text)+"</p>"
;if(a?.status==="added"){const e=a.type==="pred"?(a.existing?"已有 ":"已加到 ")+Tu(a.ref.date)+" 的预测":(a.existing?"已有 H":"已加入 H")+a.ref.no
;d+='<button class="linkbtn" type="button" data-act="chatCardJump"'+o+">"+F(e)+" ›</button>";if(Pu(a))d+='<button class="linkbtn" type="button" data-act="chatUndo"'+o+(c?" disabled":"")+">撤销</button>"
}else if(s&&l===undefined){d+='<button class="linkbtn" type="button" data-act="chatExisting"'+o+">"+F(e.type==="hyp"?"已有 H"+s.no:"已有 "+Tu(e.date)+" 的预测")+" ›</button>"
}else if(e.type==="ev"&&!i)d+='<span class="fine">找不到 H'+F(e.no)+"</span>";else d+='<div class="row"><button type="button" class="btn sm" data-act="chatAdd"'+o+(c||n||chat.request?" disabled":"")+">"+(c?"正在加入…":"加入")+'</button><button type="button" class="linkbtn" data-act="chatEdit"'+o+(c||n||chat.request?" disabled":"")+">改一下</button></div>"
;return d+"</article>"}function ef(e,t){const n=t?chat.request:chat.thoughts.get(chat.doc.id+":"+e);if(!n)return""
;const a=n.thinking||"",s=Math.max(1,Math.round(((n.firstText||n.finishedAt||performance.now())-n.start)/1e3))
;if(t&&!n.firstText)return'<div class="chat-thinking is-thinking" role="status">'+td(n)+"<div>"+F(a)+"</div></div>";if(!a)return""
;return'<details class="chat-thinking"'+(n.open?" open":"")+' data-thought="'+e+'"><summary>想了 '+s+" 秒</summary><div>"+F(a)+"</div></details>"}function tf(e,t){if(!e.partial)return yd(e.generation)
;const n=e.generation;if(!n)return'<p class="fine">这条回复未完成，已保留收到的文字。</p>';const a=t===chat.doc.messages.length-1&&Wl().find(e=>e.id===(n.lastFailure||n.id))
;const s=n.state==="stopped"?"已停止生成，回答未完成。":n.state==="unknown"?"未确认完成。":"这条回复未完成。";const i=a&&a.result!=="ok"?nd(a):s
;return'<div class="fine">'+F(i)+"</div>"+(t===chat.doc.messages.length-1?gd("chat",n,e.content):yd(n))}function nf(e){const t=chat.doc,n=t.messages.map(e=>e.role).lastIndexOf("assistant")
;return t.messages.map((a,s)=>{if(e!=null&&s!==e)return"";const i=chat.request?.doc===t&&chat.request.index===s,r=a.role==="assistant"?$u(a.content,!i):null
;let o=r?r.parts.map(e=>e.type==="text"?'<div class="ai-prose">'+F(e.text)+"</div>":Qu(e,s+":"+e.index,i)).join(""):'<div class="ai-prose">'+F(a.content)+"</div>"
;if(r&&!i&&typeof Lf!=="undefined")o+=Lf.sources(a.generation)
;if(r&&s===n&&!i)o+='<div class="chat-asks">'+r.asks.map(e=>'<button type="button" class="chip" data-act="chatAsk" data-text="'+F(e)+'">'+F(e)+"</button>").join("")+"</div>"
;return'<article class="chat-message '+(a.role==="assistant"?"assistant":"user")+'" data-message="'+s+'">'+(a.timeRef&&typeof Ed!=="undefined"?'<span class="chat-context">本次参考 · '+F(Ed.label(a.timeRef))+"</span>":"")+(a.ctx?'<span class="chat-context">带了 '+F(Tu(a.ctx.date))+" 的记录</span>":"")+(a.role==="assistant"?ef(s,i):"")+o+(!i?tf(a,s)+(a.stopReason==="max_tokens"&&!a.generation?'<p class="fine">回答到上限被截断了</p>':""):"")+"</article>"
}).join("")}function af(){Wu();const e=chat.request?.doc===chat.doc
;const t=chat.doc.messages.some(e=>e.role==="user")?'<button type="button" class="chat-title" data-act="chatRename">'+F(chat.doc.title)+"</button>":'<span aria-hidden="true"></span>'
;return'<section class="chat-page"><header class="chat-top"><a class="home-link" href="#home" aria-label="回到今天">今天</a><button type="button" class="linkbtn" data-act="chatList">对话列表</button>'+t+'<button type="button" class="linkbtn" data-act="chatNew">新对话</button></header><div id="chat-feed" tabindex="0" aria-label="聊天消息">'+(chat.doc.messages.length?nf():'<div class="chat-empty"><span class="ai-eyebrow">和 Claude 聊聊</span><h1>从此刻想到的说起。</h1><p>不必先整理好。发送前可在下方查看记忆。</p>'+["有件事让我反复想，想和你理一理。","我发现自己有个重复的反应。","帮我把一个想法变成可以验证的小尝试。"].map(e=>'<button type="button" data-act="chatAsk" data-text="'+F(e)+'">'+e+" <span>↗</span></button>").join("")+"</div>")+'</div><button type="button" id="chat-latest" class="chip" data-act="chatLatest"'+(chat.follow?" hidden":"")+'>回到最新 ↓</button><footer class="chat-composer">'+(chat.error?'<p class="ai-error" role="status">'+F(chat.error)+hd(chat.errorId)+Tf()+"</p>":"")+(chat.attachment?'<div class="chat-context">下一条带上 '+F(Tu(chat.attachment.date))+' 的记录 <button type="button" class="linkbtn" data-act="chatDetach">移除</button></div>':"")+(typeof Ed!=="undefined"?Ed.chip():"")+'<div class="chat-input-row"><button type="button" class="icon-button" data-act="chatOptions" aria-label="添加记录和聊天设置">＋</button><label class="sr-only" for="chat-input">给 Claude 发消息</label><textarea id="chat-input" rows="1" placeholder="聊聊你想到的…">'+F(chat.input)+'</textarea><button type="button" class="btn sm" data-act="'+(e?"chatStop":"chatSend")+'"'+(chat.request&&!e?" disabled":"")+">"+(e?"停止":"发送")+'</button></div><p class="fine chat-pref">'+(typeof Lf!=="undefined"?Lf.entry()+" · ":"")+(ci.chatHyps===false?"假设已关":"带上假设")+' · <button type="button" class="linkbtn" data-act="chatOptions">设置</button></p></footer></section>'
}function sf(){document.body.classList.toggle("chat-mode",ke==="chat");if(ke!=="chat")return;const e=B("#chat-feed");e.addEventListener("scroll",()=>{if(!e.isConnected||ke!=="chat")return
;chat.scrollTop=e.scrollTop;chat.follow=e.scrollHeight-e.scrollTop-e.clientHeight<90;B("#chat-latest").hidden=chat.follow},{passive:true});of();if(typeof Lf!=="undefined")Lf.refresh()
;const t=new URLSearchParams(location.hash.split("?")[1]||""),n=t.get("msg");if(n!==null&&chat.jump!==location.hash){const a=chat.doc,s=t.get("source"),i=a.sources?.find(e=>e.id===s)
;const r=s?yf(a,i):Number(n);chat.jump=location.hash;if(s&&r<1){xf(a,i);return}if(!Number.isInteger(r)||r<0||!a.messages[r]||(s||t.get("recall")!=="1")&&(r<1||a.messages[r].role!=="assistant")){
me("原始回答已无法完整恢复。");return}requestAnimationFrame(()=>{if(chat.doc!==a||ke!=="chat"||!e.isConnected)return;const t=e.querySelector('[data-message="'+r+'"]');if(t){t.classList.add("chat-cited")
;t.scrollIntoView({block:"center"})}})}else e.scrollTop=chat.follow?e.scrollHeight:chat.scrollTop||0}function rf(){if(ke!=="chat"||chat.request?.doc!==chat.doc)return;const e=B("#chat-feed")
;if(!e)return;const t=e.scrollTop,n=chat.follow,a=chat.request.index;const s=e.querySelector('[data-message="'+a+'"]');if(s){s.outerHTML=nf(a);e.lastElementChild.style.animation="none"}
const i=e.querySelector(".is-thinking>div");if(i)i.scrollTop=i.scrollHeight;e.scrollTop=n?e.scrollHeight:t;B("#chat-latest").hidden=n}function of(){const e=B("#chat-input");if(!e)return
;e.style.height="auto";e.style.height=Math.min(128,e.scrollHeight)+"px"}async function cf(e){if(ad()||!Md||!ip()||chat.busy.size||chat.queues.size||d.signal.aborted)return
;const t=chat.doc,n=t.messages.at(-1),a=n?.generation,s=e.dataset.op;if(!n?.partial||!a||a.id!==e.dataset.id)return;if(s!=="restore"&&!sd(s==="continue"))return;const i=ne(t),r=t.messages.length-1
;vf(i,r);if(JSON.stringify(i.sources)!==JSON.stringify(t.sources)){try{await Vu(i)}catch{chat.error="原回答来源未能保存，已取消替换。";render(true);return}if(chat.doc!==t||d.signal.aborted)return;Object.assign(t,i)}
if(s==="restore"&&a.previous){const e=od(a),s=ne(t),i=s.messages.length-1;const r={...e.generation,...a.hyps?{hyps:a.hyps}:{}};s.messages[i]={role:"assistant",at:e.at||n.at,content:e.text,
partial:true,generation:r,...e.stopReason?{stopReason:e.stopReason}:{}};zu(s,i,e.cards);try{await Vu(s);if(chat.doc!==t||d.signal.aborted)return;Object.assign(t,s);chat.error="";chat.errorId=null
;chat.thoughts.delete(t.id+":"+i);const e=Ee["chat:"+t.id];if(e?.reply){delete e.reply;delete e.index;delete e.userAt;Ku(t)}}catch{chat.error="原回答未保存，请保留页面重试。"}render(true);return}
if(s!=="restore")await lf("",true,s)}async function lf(e=chat.input,t=false,n=""){if(!Md||ad()||!ip()||chat.busy.size||chat.queues.size||d.signal.aborted)return;const a=Wu(),s=String(e||"").trim()
;if(!t&&!s)return;const i=n?a.messages.at(-1):null,r=a.messages.length-(i?1:0);const o=t?a.messages[r-1]:{role:"user",content:s,at:(new Date).toISOString(),...chat.attachment?{ctx:ne(chat.attachment)
}:{}};if(o?.role!=="user")return;const c=(t?a.messages.slice(0,r):[...a.messages,o]).map(e=>({role:e.role,content:e.content,...e.role==="user"&&e.ctx?{ctx:{date:e.ctx.date,materials:e.ctx.materials}
}:{}})).filter(e=>e.content.trim());const l=i?i.generation.hyps:ci.chatHyps===false?undefined:Object.values(S.hyps).map(e=>({no:e.no,text:ce(e)}));const u={messages:c,...l?{hyps:l}:{}
},f=n==="continue"?i.content:"";const m=typeof Ed!=="undefined"?Ed.prepare(u,o.ctx?.date||xe,!t,o.timeRef):null;if(!t&&m)o.timeRef=u.projectTime.reference;if(f)dd(u,f)
;const h=t?f?i.generation.refs:null:typeof Lf==="undefined"?null:Lf.attach(u,s);if(!t&&typeof Lf!=="undefined"&&Lf.skipTurn())o.noRecall=true;const y=!t&&typeof Lf!=="undefined"?Lf.ticket():undefined
;const g=Yl("chat");if(c.length>200||(new TextEncoder).encode(JSON.stringify(u)).length>256*1024){Object.assign(g,{result:"failed",code:"too_large",stage:"client",end:Date.now(),
elapsed:Date.now()-g.start});Vl(g,"finish");chat.error="这次对话太长了，开一个新对话继续";chat.errorId=g.id;render(true);return}const v=a.title,w=chat.input,b=chat.attachment;if(!t){a.messages.push(o)
;if(a.title==="新对话")a.title=[...s].slice(0,20).join("")}chat.error="";chat.errorId=null;chat.follow=true;chat.unsaved=null;history.replaceState(null,"","#chat?id="+encodeURIComponent(a.id))
;const k=chat.request={doc:a,owner:p?.id,prior:i,index:t?r:a.messages.length,diag:g,ctl:new AbortController,prefix:f,text:f,thinking:"",start:performance.now(),lastDraft:performance.now(),
preparing:true};try{try{await Vu(a)}catch(e){const t=e?.name==="InvalidStateError"&&typeof Ge==="function"&&await Ge()
;if(e?.name!=="AbortError"&&!t||!ld(k)||chat.request!==k||k.ctl.signal.aborted)throw e;g.localRetry=true;await Vu(a)}}catch(e){if(!ld(k)||chat.request!==k){if(chat.request===k)chat.request=null;return
}const n=zl(g,e,"before");Object.assign(g,{result:"failed",code:"storage",stage:"client",end:Date.now(),elapsed:Date.now()-g.start});Vl(g,"finish");if(!t){a.messages.pop();a.title=v
;if(chat.doc===a&&!chat.input&&!w)chat.input=s}chat.request=null;Ku(a);if(chat.doc===a){chat.errorId=g.id;chat.error="未发送。"+n;chat.unsaved={doc:a,id:g.id,text:o.content}}if(ke==="chat")render(true)
;return}if(chat.request!==k||!ld(k)){if(chat.request===k)chat.request=null;return}if(!t&&m)Ed.consume(m);if(chat.doc===a&&!t){if(typeof Lf!=="undefined")Lf.reset();if(chat.input===w)chat.input=""
;if(chat.attachment===b)chat.attachment=null}const x=i?Hu(a,k.index):{};const I=rd(g,i,!!f,x);if(l)I.hyps=l;if(h)I.refs=h;if(i)I.base=i.generation.id;if(i&&!f)zu(a,k.index);const E={role:"assistant",
content:f,at:(new Date).toISOString(),partial:true,generation:I};a.messages[k.index]=E;k.preparing=false;k.flush=()=>Ku(a,true);k.flush();let D=-Infinity;if(ke==="chat"&&chat.doc===a)render(true)
;await md(k,u,()=>{if(chat.request!==k||!ld(k))return;E.content=k.text;const e=performance.now();if(e-D>80){D=e;rf()}if(!k.checkpoint||e-k.lastDraft>=1e3){k.checkpoint=true;k.lastDraft=e;k.flush()}})
;if(chat.request!==k||!ld(k)){if(chat.request===k)chat.request=null;return}k.finishedAt=performance.now();chat.thoughts.set(a.id+":"+k.index,{thinking:k.thinking,firstText:k.firstText,start:k.start,
finishedAt:k.finishedAt});I.state=g.result;if(k.stopReason)E.stopReason=k.stopReason;if(g.result!=="ok"&&!cd(k)&&i?.content){i.generation.lastFailure=g.id;a.messages[k.index]=i;zu(a,k.index,x)
;chat.thoughts.delete(a.id+":"+k.index)}a.updated=(new Date).toISOString();if(g.result==="ok"){E.partial=true;I.state="unknown"}k.flush();if(g.result==="ok"){delete E.partial;I.state="ok"}
const O=I.previous;if(g.result==="ok"){delete I.hyps;delete I.previous}try{await Vu(a);if(y!==undefined&&g.result==="ok")Lf.onChat(y,a,k.index-1,h)}catch(e){const t=zl(g,e,"after");Kl(g)
;if(g.result==="ok"){E.partial=true;I.state="unknown";if(O)I.previous=O;if(l)I.hyps=l;k.flush()}if(chat.doc===a){chat.errorId=g.id;chat.error=(g.result==="ok"?"已收到回复，未存好。请先复制回复，勿重复发送。":"对话未存好。")+t
;chat.unsaved={doc:a,id:g.id,text:E.content||o.content}}}if(chat.request===k)chat.request=null;if(ke==="chat")render(true)}async function df(e){const t=chat.doc,n=Xu(e),a=t.id+":"+e
;if(!Md||!n||n.type==="plan"||chat.request||chat.busy.size||chat.queues.size||!ip()||d.signal.aborted)return;const s=t.cards[e];if(s&&(s.type!==n.type||s.source&&s.source!==Gu(e)?.text)){
me("卡片内容已变化，请核对。");return}if(s?.status==="added"){if(s.type!=="ev")return;const e=Uu(s,n);if(e!=="missing"){me(e==="added"?"这条证据已存在。":"证据关联已变化，请核对。");return}}const i=chat.edits.get(a)
;if(i!==undefined)n.text=i.trim();if(!n.text||[...n.text].length>300){me("请保留 1–300 字的文字。");return}let r=Zu(n),o={};const c=[],l=[];chat.busy.add(a);render(true);let u;try{
const i=(new Date).toISOString(),d=Y();if(r){u=n.type==="hyp"?{id:r.id,no:r.no}:{id:r.id,date:n.date};l.push(n.type==="hyp"?["hyps",u.id,r]:["days",u.date,S.days[u.date]])}else if(n.type==="hyp"){
const e=bn({text:n.text,src:{type:"chat",chatId:t.id,date:d}});u={id:e.id,no:e.no};c.push(["hyps",e.id,e],["meta","counters",{...S.meta.counters,hypSeq:e.no}])}else if(n.type==="pred"){
const e=se(n.date),a={id:te(),kind:"specific",text:n.text,hid:null,at:i,src:"chat",chatId:t.id,result:"",actual:""};(e.preds||=[]).push(a);u={id:a.id,date:n.date};c.push(["days",e.date,e])}else{
const a=Object.values(S.hyps).filter(e=>e.no===+n.no);if(a.length!==1){me("找不到唯一的 H"+n.no);return}if(s?.ref?.hypId&&s.ref.hypId!==a[0].id){me("假设编号归属已变化，请核对。");return}
const f=ne(a[0]),[p,m]=e.split(":"),h=Bu(t.messages[p]);const y="chat:"+t.id+":"+e;const g=h&&h.length<=200?"chat-ev:"+h+":"+m:"chat-ev:"+crypto.randomUUID();const v=Fu(g);u={id:g,hypId:f.id,no:f.no}
;if(v.length){const e=v[0];if(v.length!==1||!Ju({ref:u,text:n.text},e.h,e.e,n)){me("证据编号冲突，未写入，请核对假设库。");return}r=e.e}else{if(!t.messages[p]?.generation?.version&&Fu(y).length){
me("历史证据归属无法确认，已保留原记录，请核对。");return}o={operation:crypto.randomUUID(),kind:n.kind,date:d};f.ev=(f.ev||[]).concat({id:g,...o,note:n.text,str:"weak",src:"chat:"+t.id});f.updated=i;c.push(["hyps",f.id,f])
}l.push(["hyps",f.id,a[0]])}const f={status:"added",type:n.type,text:n.text,ref:u,...o,...r?{existing:true}:{undoUntil:Date.now()+1e4}};await Yu(t,e,f,c,l);chat.edits.delete(a);chat.error=""
;if(!r)setTimeout(()=>{if(chat.doc===t&&ke==="chat")render(true)},10100)}catch{chat.error="没有保存成功，请保留页面后重试。";Ku(t)}finally{chat.busy.delete(a);render(true)}}async function uf(e){
const t=chat.doc,n=t.cards[e],a=t.id+":"+e;if(!Md||n?.status!=="added"||n.type==="plan"||n.existing||!Pu(n)||chat.busy.size||chat.request||chat.queues.size||d.signal.aborted)return;chat.busy.add(a)
;try{const a=n.ref,s=[];if(n.type==="hyp"){const e=S.hyps[a.id];if(e?.src?.chatId===t.id){
const t=Object.values(S.days).some(e=>e.evening?.D?.hid===a.id||e.caps?.some(e=>e.hyp===a.id)||e.preds?.some(e=>e.hid===a.id))||Object.values(S.events||{}).some(e=>e.Dres?.hid===a.id)
;if(t||e.text!==n.text||e.history?.length||e.ev?.length||e.status!=="test"){me("这条假设已有后续记录，请在假设页核对。");return}s.push(["hyps",a.id,undefined])}}else if(n.type==="pred"){
const e=se(a.date),i=e.preds?.find(e=>e.id===a.id);if(i?.chatId===t.id){if(i.text!==n.text||i.hid||i.result||i.actual){me("这条预测已有后续记录，请在预测页核对。");return}e.preds=e.preds.filter(e=>e.id!==a.id)
;s.push(["days",e.date,e])}}else{const i=Xu(e),r=ne(S.hyps[a.hypId])
;const o=qu().some(n=>n.messages.some(e=>Object.values(e.generation?.previous?.cards||{}).some(e=>e.status==="added"&&e.ref?.id===a.id))||Object.entries(n.cards||{}).some(([s,i])=>(n.id!==t.id||s!==e)&&i.status==="added"&&i.ref?.id===a.id))
;if(o||!n.operation||!i||Uu(n,i)!=="added"){me("证据已变化或另有引用，未撤销，请核对。");return}const c=r.ev.findIndex(e=>e.id===a.id);const l={id:a.id,operation:n.operation,kind:n.kind,date:n.date,note:n.text,
str:"weak",src:"chat:"+t.id};if(Object.keys(r.ev[c]).length!==Object.keys(l).length||Object.entries(l).some(([e,t])=>r.ev[c][e]!==t)){me("证据已经修改，未撤销。");return}r.ev.splice(c,1);s.push(["hyps",r.id,r])}
const i={...n,status:"undone"};delete i.undoUntil;await Yu(t,e,i,s);chat.error="";if(n.type==="hyp"&&s.length&&typeof Jt==="function")Jt({type:"hyp",id:a.id})}catch{chat.error="撤销没存成功，请保留页面重试。";Ku(t)
}finally{chat.busy.delete(a);render(true)}}function ff(e,t){if(e==="pred"){if(!le(t?.date))return;xe=t.date;chat.target={type:e,id:t.id};location.hash="#pred?date="+t.date}else{Ie.hypFilter="all"
;chat.target={type:"hyp",id:t.hypId||t.id};location.hash="#hyps"}}function pf(e,t,n,a){return e.type===t&&e.id===n&&e.operation===a}function mf(e,t,n){const a=e.messages[t-1],s=n.generation
;if(a?.role!=="user"||!n.content)return;const i=n.partial?s?.state==="stopped"?"stopped":s?.state==="partial"?"partial":"unknown":s?.state==="ok"||n.stopReason==="end_turn"?"ok":"unknown"
;const r=n.stopReason||s?.stopReason;return{question:a.content,answer:n.content,state:i,...n.at?{at:n.at}:{},...s?.id?{request:s.id,version:Bu(n)}:{},...r?{stopReason:r}:{}}}function hf(e,t,n,a,s,i){
const r=mf(e,t,n);if(!r)throw Error("无法核对原问题");const o=e.messages[t-1],c=e.sources||=[];if(c.some(e=>e.links.some(e=>pf(e,s.type,s.ref.id,s.operation))))return;o.sourceId||=crypto.randomUUID()
;let l=c.find(e=>e.questionId===o.sourceId&&e.request===r.request&&e.answer===r.answer);if(!l){l={id:crypto.randomUUID(),questionId:o.sourceId,...r,links:[]};c.push(l)}l.links.push({type:s.type,
id:s.ref.id,slot:a,...i?{linkedAt:i}:{},...s.type==="ev"?{hypId:s.ref.hypId,...s.operation?{operation:s.operation}:{}}:{}})}function yf(e,t){if(!t)return-1
;const n=e.messages.findIndex(e=>e.role==="user"&&e.sourceId===t.questionId);const a=e.messages[n+1]
;return n>=0&&e.messages[n].content===t.question&&a?.role==="assistant"&&a.generation?.id===t.request&&a.content===t.answer?n+1:-1}function gf(e,t){const n=e.messages[t],a=n?.generation?.previous,s=[]
;if(n?.role!=="assistant"||e.messages[t-1]?.role!=="user")return s;const i=(n,a,i)=>{if(n.generation?.contributors?.length)return;for(const[r,o]of Object.entries(a||{})){
if(!r.startsWith(t+":")||!o.ref||o.existing||o.status!=="added"||o.type==="plan")continue;const a=Number(r.split(":")[1]);const c=$u(n.content).parts.find(e=>e.index===a)
;if(c?.type!==o.type||c.text!==(o.source??o.text))continue;const l=S.hyps[o.ref.hypId];if(o.type==="ev"){
const t=[...l?.ev||[],...(l?.history||[]).flatMap(e=>e.ev||[])].find(e=>e.id===o.ref.id&&e.operation===o.operation);if(!t||t.src!=="chat:"+e.id||+c.no!==o.ref.no||c.kind!==(o.kind||t.kind))continue
;if(o.operation&&o.ref.id!=="chat-ev:"+Bu(n)+":"+a)continue;if(!o.operation&&(t.note!==o.text||o.ref.id!=="chat:"+e.id+":"+r))continue}if(o.type==="hyp"&&S.hyps[o.ref.id]?.src?.chatId!==e.id)continue
;if(o.type==="pred"&&!S.days[o.ref.date]?.preds?.some(t=>t.id===o.ref.id&&t.chatId===e.id))continue;s.push({mi:t,reply:n,slot:a,c:o,current:i})}};i(n,e.cards,true);if(a?.cards)i({...a,content:a.text,
partial:true},a.cards,false);return s}function vf(e,t){for(const{reply:n,slot:a,c:s}of gf(e,t))hf(e,t,n,a,s)}function wf(e,t,n,a){const s=e.sources?.find(e=>e.links.some(e=>pf(e,t,n,a)));if(s)return{
source:s,index:yf(e,s)};const i=[];const r=new Set(Object.keys(e.cards||{}).filter(t=>e.cards[t].ref?.id===n).map(e=>Number(e.split(":")[0])));e.messages.forEach((e,t)=>{
if(e.generation?.previous?.cards)r.add(t)});for(const s of r)for(const r of gf(e,s)){const{c:e}=r;if(pf({type:e.type,id:e.ref.id,operation:e.operation},t,n,a))i.push(r)}if(i.length!==1)return{index:-1
};const{mi:o,reply:c,current:l}=i[0];const d=Ee["chat:"+e.id],u=chat.doc?.id===e.id?chat.doc.messages[o]:null;const f=u||(d?.index===o&&d.reply?.generation?.base===c.generation?.id?d.reply:null)
;const p=f&&(f.content!==c.content||f.generation?.id!==c.generation?.id);return{source:mf(e,o,c),index:l&&!p?o:-1}}function bf(e){const t=new Map;function n(e,n,a){if(!e||!a.id)return
;if(!t.has(e))t.set(e,[]);t.get(e).push({type:n,id:a.id,operation:a.operation})}const a=e=>[...e?.ev||[],...(e?.history||[]).flatMap(e=>e.ev||[])];for(const[t,s,i]of e){if(t==="hyps"){
const e=S.hyps[s];if(!e)continue;if(e.src?.type==="chat"&&i?.src?.chatId!==e.src.chatId)n(e.src.chatId,"hyp",e);const t=a(i)
;for(const s of a(e))if(typeof s.src==="string"&&s.src.startsWith("chat:")&&!t.some(e=>e.id===s.id&&e.operation===s.operation&&e.src===s.src))n(s.src.slice(5),"ev",s)}else if(t==="days"){
for(const e of S.days[s]?.preds||[])if(e.src==="chat"&&!i?.preds?.some(t=>t.id===e.id&&t.chatId===e.chatId))n(e.chatId,"pred",e)}}if(!t.size)return e;const s=e.slice();for(const[e,n]of t){
const t="chat:"+e,a=s.findIndex(([e,n])=>e==="meta"&&n===t);const i=a<0?S.meta[t]:s[a][2];if(!i?.sources?.length)continue;const r=i.sources.map(e=>({...e,
links:e.links.filter(e=>!n.some(t=>pf(e,t.type,t.id,t.operation)))})).filter(e=>e.links.length);const o={...i,sources:r};if(!r.length)delete o.sources;s[a<0?s.length:a]=["meta",t,o]}return s}
function kf(e,t){if(!Md)return""
;const n=e==="hyp"&&t.src?.type==="chat"?t.src.chatId:e==="pred"&&t.src==="chat"?t.chatId:e==="ev"&&typeof t.src==="string"&&t.src.startsWith("chat:")?t.src.slice(5):null;if(!n)return""
;const a=S.meta["chat:"+n];if(!a)return'<span class="fine chat-source">对话已删除</span>';const{source:s,index:i}=wf(a,e,t.id,t.operation)
;const r=e==="hyp"?t.src.date:e==="ev"?t.date:String(t.at||"").slice(0,10);const o=i>0?"来自 "+Tu(r)+" 的聊天":s?"查看历史来源":"原始回答已无法完整恢复 · 查看所属对话"
;return'<button type="button" class="linkbtn fine chat-source" data-act="chatSource" data-chat="'+F(n)+'" data-type="'+e+'" data-ref="'+F(t.id)+'" data-operation="'+F(t.operation||"")+'"'+(i>0?' data-msg="'+i+'"':"")+">"+F(o)+"</button>"
}function xf(e,t){const n=B("#chat-dialog")
;const a=t?.state==="ok"?"当时已完整生成。":t?.stopReason==="max_tokens"?"当时达到输出上限，仅显示已收到的内容。":t?.state==="stopped"?"当时已主动停止生成。":t?.state==="partial"?"当时生成中断，仅显示已收到的内容。":"当时未确认完整生成。"
;n.innerHTML='<section class="chat-origin"><h2>历史来源</h2>'+(t?'<p class="fine">'+(t.at?F(new Date(t.at).toLocaleString("zh-CN",{timeZone:globalThis.StreamZone?.selected||undefined
}))+" · ":"")+"当前回答已变化。"+a+'</p><h3>当时的问题</h3><div class="ai-prose">'+F(t.question)+'</div><h3>当时的 Claude 回答</h3><div class="ai-prose">'+F(t.answer)+"</div>":"<p>原始回答已无法完整恢复。</p>")+'<div class="row"><button type="button" class="linkbtn" data-act="chatOpenCurrent" data-chat="'+F(e.id)+'">'+(t?"查看当前对话":"查看所属对话")+'</button><button type="button" class="btn ghost sm" data-act="chatDialogClose">返回</button></div></section>'
;n.onclose=()=>{n.querySelector(".chat-origin")?.remove();n.onclose=null};n.showModal();n.scrollTop=0}function Sf(e){if(d.signal.aborted||!Md)return
;const{chat:t,type:n,ref:a,operation:s}=e.dataset,i=S.meta["chat:"+t];if(!i){me("对话已删除");return}const{source:r,index:o}=wf(i,n,a,s||undefined);if(o<1){xf(i,r);return}chat.jump=null
;location.hash="#chat?id="+encodeURIComponent(t)+"&msg="+o+(r.id?"&source="+encodeURIComponent(r.id):"")}function If(){
const e=e=>(new TextEncoder).encode(JSON.stringify(e)).length,t=qu(),n=e(t),a=e(S),s=t.length?n/t.length:8192;return{count:t.length,size:n,total:a,days:Math.max(0,Math.floor((3*1024*1024-a)/(2*s)))}}
function Ef(){if(!Md)return"";const e=If()
;return'<section class="card" id="settings-chat"><h2 class="stage">Claude 聊天</h2><p>聊天记录共 '+e.count+" 次、约 "+(e.size/1024).toFixed(1)+" KB</p>"+(ge==="idb"?"":'<p class="fine">全部记录约 '+(e.total/1024).toFixed(1)+" KB。按每天 2 次、"+(e.count?"当前对话平均大小":"每次约 8 KB 的假设")+"估算，约 "+e.days+" 天达到 3 MB。</p>"+(e.total>3*1024*1024?'<p class="ai-error">总数据已超过 3 MB，请导出备份并清理不再需要的聊天；本机备用存储的空间有限。</p>':""))+'<label class="chat-toggle"><input type="checkbox" data-chat-hyps'+(ci.chatHyps!==false?" checked":"")+'>让 Claude 看到我的假设清单</label><p class="fine">只带编号和文字，不含证据。</p></section>'
}function Df(){const e=chat.search.trim().toLowerCase(),t=Nu().filter(t=>!e||(t.title+" "+t.messages.map(e=>e.content).join(" ")).toLowerCase().includes(e))
;return t.map(e=>'<article class="chat-list-item"><button type="button" data-act="chatOpen" data-id="'+F(e.id)+'"><b>'+F(e.title)+"</b><small>"+(e.localDraft?"未发送草稿":F(Tu(K(new Date(e.updated)))))+" · "+e.messages.filter(e=>e.role==="assistant").length+" 轮 · 已加入 "+Object.values(e.cards||{}).filter(e=>e.status==="added"&&!e.existing).length+' 张卡片</small></button><div class="row">'+(e.localDraft?"":'<button type="button" class="linkbtn" data-act="chatRename" data-id="'+F(e.id)+'">改名</button>')+'<button type="button" class="linkbtn" data-act="chatDelete" data-id="'+F(e.id)+'">删除</button></div></article>').join("")||'<p class="fine">'+(e?"没有找到相关对话。":"还没有保存的对话。")+"</p>"
}function Of(){const e=B("#chat-list")
;e.innerHTML='<header class="row"><h2>对话列表</h2><button type="button" class="icon-button" data-act="chatListClose" aria-label="关闭对话列表">×</button></header><label class="sr-only" for="chat-search">搜索标题和内容</label><input id="chat-search" type="search" placeholder="搜索标题和内容" value="'+F(chat.search)+'"><div id="chat-list-items">'+Df()+"</div>"
;e.showModal()}function Mf(){const e=B("#chat-dialog")
;e.innerHTML="<h2>记录与聊天设置</h2>"+(typeof Ed!=="undefined"?Ed.options():"")+'<p class="fine">跨对话记忆可在输入框下方查看。这里手动选中的材料会附在下一条消息上，之后在这段对话里继续发送。</p><label for="chat-date">带上某一天的记录</label><input id="chat-date" type="date" value="'+Y()+'"><button type="button" class="btn" data-act="chatChooseDate">选择材料</button><label class="chat-toggle"><input type="checkbox" data-chat-hyps'+(ci.chatHyps!==false?" checked":"")+'>让 Claude 看到我的假设清单</label><p class="fine">只发送编号和文字，不含证据。</p><button type="button" class="linkbtn" data-act="chatDialogClose">关闭</button>'
;e.showModal()}function Af(e=chat.doc?.id){const t=e===chat.doc?.id?chat.doc:S.meta["chat:"+e];if(!t)return;B("#chat-list").close();const n=B("#chat-dialog")
;n.innerHTML='<h2>给对话改个名字</h2><label for="chat-name">对话标题</label><input id="chat-name" maxlength="80" value="'+F(t.title)+'"><button type="button" class="btn" data-act="chatRenameSave" data-id="'+F(t.id)+'">保存</button><button type="button" class="linkbtn" data-act="chatDialogClose">取消</button>'
;n.showModal()}function jf(){if(chat.request&&chat.request.doc===chat.doc&&chat.input!==(Ee["chat:"+chat.doc.id]?.input||""))Ku(chat.doc,true)
;for(const e of["chat-list","chat-dialog"])if(B("#"+e).open)B("#"+e).close();const e=new URLSearchParams(location.hash.split("?")[1]||"");if(ke==="pred"&&le(e.get("date")))xe=e.get("date")}
function Cf(){if(!chat.target)return;const e=chat.target;chat.target=null;requestAnimationFrame(()=>{
const t=e.type==="pred"?"data-pred-id":"data-hyp-id",n=Array.from(document.querySelectorAll("["+t+"]")).find(n=>n.getAttribute(t)===e.id);if(n){n.tabIndex=-1;n.focus({preventScroll:true})
;n.scrollIntoView({block:"center"})}})}function Tf(){
if(chat.unsaved?.doc===chat.doc&&chat.unsaved?.id===chat.errorId&&chat.unsaved?.text)return'<button type="button" class="linkbtn" data-act="chatCopyUnsaved">复制未保存内容</button>'
;return chat.doc.messages.at(-1)?.role==="user"?'<button type="button" class="linkbtn" data-act="chatRetry">重试</button>':""}const qf={clockEdit(){Ed.edit()},clockApply(){Ed.apply(true)},clockFollow(){
Ed.apply(false)},clockClear(){Ed.clear()},chatMemory(e){return Lf.handle(e)},async chatCopyUnsaved(){const e=chat.unsaved;if(!e||e.doc!==chat.doc||e.id!==chat.errorId||d.signal.aborted)return;try{
await navigator.clipboard.writeText(e.text);me("已复制，请粘贴到安全位置。")}catch{me("无法访问剪贴板，请长按文字手动复制。")}},chatRecover:cf,chatSend(){lf()},chatRetry(){if(sd(false))lf("",true)},chatStop(){
if(chat.request&&chat.request.doc===chat.doc){chat.request.stopped=true;chat.request.ctl.abort()}},chatAsk(e){lf(e.dataset.text)},chatLatest(){chat.follow=true;const e=B("#chat-feed")
;e.scrollTop=e.scrollHeight;B("#chat-latest").hidden=true},chatNew(){if(chat.request){me("先停止当前回复，再开新对话。");return}chat.doc=Lu();chat.input="";chat.attachment=null;chat.error=""
;history.replaceState(null,"","#chat?id="+encodeURIComponent(chat.doc.id));render(true)},chatList:Of,chatListClose(){const e=B("#chat-list");e.classList.add("closing");setTimeout(()=>{e.close()
;e.classList.remove("closing")},200)},chatOpen(e){B("#chat-list").close();location.hash="#chat?id="+encodeURIComponent(e.dataset.id)},chatRename(e){Af(e.dataset.id||chat.doc.id)},
async chatRenameSave(e){const t=B("#chat-name").value.trim();if(!t)return;const n=e.dataset.id===chat.doc?.id?chat.doc:ne(S.meta["chat:"+e.dataset.id]);if(!n)return;n.title=t;try{
if(n.messages.length)await Vu(n);B("#chat-dialog").close();render(true)}catch{me("改名没有保存成功。")}},chatDelete(e){const t=B("#chat-dialog");B("#chat-list").close()
;t.innerHTML='<h2>删除这次对话？</h2><p>已加入的假设、预测和证据会保留，聊天及其历史来源将删除。</p><button type="button" class="btn" data-act="chatDeleteConfirm" data-id="'+F(e.dataset.id)+'">删除对话</button><button type="button" class="linkbtn" data-act="chatDialogClose">取消</button>'
;t.showModal()},async chatDeleteConfirm(e){const t=e.dataset.id,n="chat:"+t;if(!Md||!ip())return;if(chat.request?.doc.id===t||chat.queues.has(t)||[...chat.busy].some(e=>e.startsWith(t+":"))){
me("请等当前对话保存后再删除。");return}try{await yo([["meta",n,undefined]],[],[[z,n]]);delete Ee[n];zt();for(const e of[chat.edits,chat.thoughts])for(const n of e.keys())if(n.startsWith(t+":"))e.delete(n)
;if(chat.doc?.id===t){chat.doc=null;chat.input="";chat.attachment=null}B("#chat-dialog").close();history.replaceState(null,"","#chat");render(true)}catch{me("删除没存成功。")}},chatOptions:Mf,
chatDialogClose(){B("#chat-dialog").close()},chatChooseDate(){const e=B("#chat-date").value;if(!le(e))return;B("#chat-dialog").close();su("chat",{date:e})},chatDetach(){chat.attachment=null;Ku()
;render(true)},chatEdit(e){const t=e.dataset.key;if(chat.busy.has(chat.doc.id+":"+t))return;chat.edits.set(chat.doc.id+":"+t,Xu(t).text);render(true)},chatAdd(e){df(e.dataset.key)},chatUndo(e){
uf(e.dataset.key)},chatCardJump(e){const t=chat.doc.cards[e.dataset.key];if(t)ff(t.type,t.ref)},chatExisting(e){const t=Xu(e.dataset.key),n=Zu(t);if(n)ff(t.type,t.type==="pred"?{id:n.id,date:t.date}:{
id:n.id})},chatSource:Sf,chatOpenCurrent(e){B("#chat-dialog").close();location.hash="#chat?id="+encodeURIComponent(e.dataset.chat)}};document.addEventListener("input",e=>{
if(e.target.id==="chat-input"){chat.input=e.target.value;of();Ku();if(typeof Lf!=="undefined")Lf.refresh()}
if(e.target.dataset.chatEdit)chat.edits.set(chat.doc.id+":"+e.target.dataset.chatEdit,e.target.value);if(e.target.id==="chat-search"){chat.search=e.target.value;B("#chat-list-items").innerHTML=Df()}})
;document.addEventListener("change",e=>{if(e.target.hasAttribute("data-chat-hyps")){ci.chatHyps=e.target.checked;Ta()}});document.addEventListener("keydown",e=>{
if(e.target.id==="chat-input"&&(e.ctrlKey||e.metaKey)&&e.key==="Enter"&&!e.isComposing){e.preventDefault();lf()}});document.addEventListener("toggle",e=>{if(e.target.dataset.thought!==undefined){
const t=+e.target.dataset.thought,n=chat.request?.index===t?chat.request:chat.thoughts.get(chat.doc.id+":"+t);if(n)n.open=e.target.open}},true);window.addEventListener("pagehide",()=>{
if(!chat.request&&chat.input)Ku()});const Lf=(()=>{const e={user:"我的原话",assistant:"AI 回答",review:"复盘",capture:"随手记",week:"周复盘",event:"单件复盘",explore:"AI 探索原话",saved:"长期记忆"}
;const t=[["认知变化",/以前以为|我意识到|我发现|我才明白|原来我|现在明白|现在觉得|我不再/],["困惑",/我.*(纠结|困惑|不明白|不知道|拿不准|担心|想不通|卡在|害怕)|为什么我/],["行为规律",/我.*(总是|常常|每次|往往|经常|习惯|反复|容易|一旦)|每当|每次.*我/],["目标",/我的目标|我想要|我希望|我打算|我计划|我准备|我决定|我想坚持|我想学|我想每天|我要坚持|我的长期/],["其他",null]]
;const n="stream20-chat-recall";function a(){try{return k.getItem(n)==="on"}catch{return false}}
const s=()=>Object.keys(S.meta).filter(e=>e.startsWith("memory:")).map(e=>S.meta[e]).sort((e,t)=>t.updated.localeCompare(e.updated));function i(e){let t=2166136261
;for(let n=0;n<e.length;n++)t=Math.imul(t^e.charCodeAt(n),16777619);return(t>>>0).toString(36)}function r(e,t,n,a,s){s=s.trim();return{ref:{kind:e,key:t,index:n,stamp:i(s)},date:a,text:s}}
function o(e,t){const n=e?.messages[t];if(!n||n.partial||n.generation&&n.generation.state!=="ok"||n.role==="user"&&e.messages[t+1]?.role!=="assistant")return
;const a=n.role==="user"?n.content:$u(n.content,true).parts.filter(e=>e.type==="text").map(e=>e.text).join("\n");return r(n.role,e.id,t,K(new Date(n.at||e.updated)),a)}function c(e,t){
const n=S.days[e];if(!n)return;if(t<0)return r("review",e,0,e,Td(n));const a=n.caps?.[t];if(a&&mi(e,a))return r("capture",e,t,e,[a.fact,a.quote,a.care].filter(Boolean).join(" · "))}function l(e){
return r("saved",e.id,0,K(new Date(e.updated)),(e.auto?"AI 整理 · ":"")+e.category+" · "+e.text)}function u(e,t,n=0){if(e==="event"){const n=S.events?.[t];if(n)return r(e,t,0,n.date,wr({...n,Dres:null
}))}if(e==="week"){const n=S.weeks?.[t];if(!n)return
;const a=[["预测偏差",n.dir],["我说在乎",n.said],["时间实际去了",n.did],["曾以为",n.was],["这周看到",n.saw]].map(([e,t])=>[e,Array.isArray(t)?t.filter(Boolean).join("、"):t]).filter(([,e])=>e).map(e=>e.join("：")).join("\n")
;return r(e,t,0,t,a)}if(e==="explore"){const a=S.days[t]?.ai?.explores?.[n];if(a)return r(e,t,n,t,a.messages.filter(e=>e.role==="user"&&!e.partial).map(e=>e.content).join("\n"))}}function f(e){
const{kind:t,key:n}=e;return t==="user"?["meta","chat:"+n]:t==="event"?["events",n]:t==="week"?["weeks",n]:["days",n]}function m(e,t){
const n=[e.topic,...e.aliases||[]].filter(Boolean).join(" ").toLowerCase();return t.reduce((e,t)=>e+(n.includes(t)?Math.min(t.length,8):0),0)}function h(e){
const t=[...new Set(e.flatMap(e=>x(e.text)))].slice(0,180);return s().map(e=>({m:e,score:m(e,t)+I(l(e),t).score})).sort((e,t)=>t.score-e.score).slice(0,12).map(e=>e.m)}function y(e){
const{kind:t,key:n,index:a}=e
;const s=t==="saved"?S.meta["memory:"+n]&&l(S.meta["memory:"+n]):["week","event","explore"].includes(t)?u(t,n,a):t==="review"||t==="capture"?c(n,t==="review"?-1:a):o(S.meta["chat:"+n],a)
;if(s&&s.ref.kind===t&&s.ref.stamp===e.stamp)return s}const g=new WeakMap;function*v(e,t){for(const n of qu()){if(n.id===e)continue;if(!g.has(n))g.set(n,new Map);const a=g.get(n)
;for(let e=n.messages.length-1;e>=0;e--){if(t&&(n.messages[e].role!=="user"||n.messages[e].noRecall))continue;if(!a.has(e))a.set(e,o(n,e));const s=a.get(e);if(s?.text)yield s}}
for(const e of Object.keys(S.days).sort().reverse()){for(let t=(S.days[e].ai?.explores?.length||0)-1;t>=0;t--){const n=u("explore",e,t);if(n?.text)yield n}const t=c(e,-1);if(t?.text)yield t
;for(let t=(S.days[e].caps?.length||0)-1;t>=0;t--){const n=c(e,t);if(n?.text)yield n}}for(const e of Object.keys(S.weeks||{})){const t=u("week",e);if(t?.text)yield t}
for(const e of Object.keys(S.events||{})){const t=u("event",e);if(t?.text)yield t}}function w(){const e=s().flatMap(e=>[e,...e.history||[]]),n=new Set(e.map(e=>e.text)),a=[]
;for(const s of v(null,true)){if(e.some(e=>e.source?.stamp===s.ref.stamp&&e.source.key===s.ref.key))continue;for(let e of s.text.split(/[。！？!?\n；]/)){e=e.trim()
;if(s.ref.kind==="review")e=e.replace(/^[^：]{1,10}：/,"").trim();if(e.length<5||e.length>180||n.has(e))continue;const i=t.find(([,t])=>t?.test(e));if(!i)continue;n.add(e);a.push({text:e,category:i[0],
source:s.ref,date:s.date})}}return a.sort((e,t)=>t.date.localeCompare(e.date)).slice(0,12)}function x(e){
const t=e.toLowerCase().slice(0,600).replace(/\d{4}-\d\d-\d\d|之前|以前|昨天|前天|上次|上回|最近|刚才|聊过|聊了|还记得|记得|说过|提到|关于|什么|我们|我的|你能|帮我|一下|可以|有没有|当时|告诉我|复盘|聊天|如何|怎么|为什么|这个|那个|问题|记录|继续|还记|总结|内容|哪些|对话|随手记|[的吗呢呀啊了]/g," ")
;const n=new Set;for(const e of t.match(/[a-z0-9_+#.-]+|[\u3400-\u9fff]+/g)||[]){if(!/^[\u3400-\u9fff]/.test(e)){if(e.length>1&&/[a-z0-9]/.test(e))n.add(e);continue}
if(e.length>=3&&e.length<=24)n.add(e);for(let t=1;t<e.length;t++)n.add(e.slice(t-1,t+1))}return[...n].slice(0,60)}function I(e,t,n){const a=e.text.toLowerCase();let s=0,i=-1,r=0;for(const e of t){
const t=a.indexOf(e);if(t>=0){s+=Math.min(e.length,8);if(e.length>r){i=t;r=e.length}}}if(n&&n.score>s&&n.offset!=null&&n.offset<e.text.length)i=n.offset;let o=Math.max(0,i-72)
;if(/[\uDC00-\uDFFF]/.test(e.text.charAt(o)))o--;let c=o+300;if(/[\uD800-\uDBFF]/.test(e.text.charAt(c-1)))c--;return{...e,score:s*(e.ref.kind==="assistant"?.75:1),
text:(o?"…":"")+e.text.slice(o,c)+(c<a.length?"…":"")}}function E(){const e=typeof Ed!=="undefined"&&Ed.pending();return e?e.clock<"04:00"?$(e.date,-1):e.date:Y()}function D(e){
const t=x(e),n=(e,t)=>t.score-e.score||t.date.localeCompare(e.date);const a=new Map,i=e=>JSON.stringify([e.kind,e.key,e.index,e.stamp]);const r=s().map(e=>{const n=I(l(e),t),s=m(e,t);n.score+=s
;if(n.score)for(const t of[e,...e.history||[]]){if(!t.source)continue;const s=i(t.source),r=n.score*(t===e?.9:.6);if((a.get(s)?.score||0)<r)a.set(s,{score:r,offset:t.sourceOffset})}return n
}).sort(n).slice(0,6);if(!e.trim())return r;const o=/上次|之前|前天|昨天|最近|上回|以前|聊过|聊了|说过|刚才|记得/.test(e);const c=/昨天/.test(e)?$(E(),-1):/前天/.test(e)?$(E(),-2):e.match(/\d{4}-\d\d-\d\d/)?.[0]
;const d=[],u=new Set;const f=!t.length&&(o||c);if(!t.length&&!f)return r;for(const n of v(chat.doc?.id,false)){if(!pe()&&["event","week","explore"].includes(n.ref.kind))continue
;if(c&&n.date!==c)continue;const s=a.get(i(n.ref)),r=I(n,t,s);r.score+=s?.score||0;if(!r.score&&!f)continue
;if(!r.score&&/复盘|随手记/.test(e)&&!["review","capture","week","event"].includes(n.ref.kind))continue;if(!r.score&&/聊|说过|对话/.test(e)&&!["user","assistant","explore"].includes(n.ref.kind))continue
;if(!r.score&&/我说|我上次说/.test(e)&&n.ref.kind!=="user")continue;d.push(r)}const p=[];for(const e of d.sort(n)){if(u.has(e.text)||r.some(t=>t.text.endsWith(" · "+e.text)))continue;u.add(e.text);p.push(e)
;if(p.length===5)break}return r.concat(p)}const O=(e,t,n="",a="linkbtn")=>'<button type="button" class="'+a+'" data-act="chatMemory" data-mem="'+e+'" data-key="'+F(String(n))+'">'+F(t)+"</button>"
;const M=(e,t)=>O("source",t,JSON.stringify(e));const j=t=>t.date+" · "+e[t.ref.kind];const C=()=>B("#chat-dialog");let T=null,q,L,N=[],_=false;function R(){T=null;clearTimeout(q)}function P(e){
if(!a())return[];const t=/昨天|前天/.test(e)?E():"";if(!T||T.id!==chat.doc.id||T.q!==e||T.base!==t){const n=T?.id===chat.doc.id?T:null;T={id:chat.doc.id,q:e,base:t,items:D(e),skip:new Set,
privateTurn:n?.privateTurn};if(n?.q===e&&n.skip.size){const e=new Set(n.items.filter((e,t)=>!n.skip.has(t)).map(e=>JSON.stringify(e.ref)));T.items.forEach((t,n)=>{
if(!e.has(JSON.stringify(t.ref)))T.skip.add(n)})}}return T.items.filter((e,t)=>!T.skip.has(t)&&y(e.ref))}function refresh(){clearTimeout(q);const e=B('[data-mem="open"]');if(!e)return;if(!a()){R()
;e.textContent="开启跨对话记忆";return}if(!e.textContent.startsWith("记忆"))e.textContent="记忆 · 查看";q=setTimeout(()=>{if(!e.isConnected||!a())return;const t=P(chat.input.trim())
;const n=t.length?"记忆 · 将带上 "+t.length+" 条":"记忆 · 本次 0 条";if(e.textContent!==n)e.textContent=n},240)}function H(e,t){const n=P(t);if(!n.length)return;e.memory=n.map(({ref:e,date:t,text:n})=>({
kind:e.kind,date:t,text:n}));return n.map(e=>e.ref)}function z(){return O("open",a()?"记忆 · 查看":"开启跨对话记忆")}function J(e){if(!e?.refs?.length)return""
;return'<details class="mem-refs"><summary>本次参考来源 · '+e.refs.length+"</summary>"+e.refs.map((e,t)=>{const n=y(e);return n?M(e,"〔"+(t+1)+"〕"+j(n)):"<small>〔"+(t+1)+"〕原文已更改或移除</small>"
}).join("")+"</details>"}function U(e,t){const n=C()
;n.innerHTML='<div class="mem-panel"><header class="row"><h2>'+e+'</h2><button class="icon-button" type="button" aria-label="关闭" data-act="chatDialogClose">×</button></header>'+t+"</div>"
;if(!n.open)n.showModal();n.scrollTop=0}function W(){const e=a(),t=s().length
;let n='<p class="fine">当前对话会保留上下文。开启后，每次提问会自动向 Claude 发送最多 6 条长期记忆和 5 段相关的历史对话、复盘或随手记。关闭后，已有回答仍保留。</p>'+'<div class="mem-row">'+O(e?"off":"on",e?"关闭跨对话记忆":"同意并开启","",e?"linkbtn":"btn sm")+O("manage","长期记忆 · "+t+" ›")+"</div>"
;if(e){P(chat.input.trim());n+=je();if(Z())n+='<label class="chat-toggle"><input type="checkbox" data-no-memory'+(T.privateTurn?" checked":"")+">这条消息不用于自动整理</label>"
;n+='<h3>下一条消息</h3><p class="fine">可取消勾选。修改问题后会按关键词和日期重新选择。</p>'
;if(!T.items.length)n+="<p>"+(chat.input.trim()?"没有找到相关内容。":"先在聊天框里写下问题，就能在这里预览。")+"</p>";else n+=T.items.map((e,t)=>!y(e.ref)?"":'<div class="mem-item"><label><input type="checkbox" data-recall="'+t+'"'+(T.skip.has(t)?"":" checked")+"><span>"+F(j(e))+"</span></label><p>"+F(e.text)+"</p></div>").join("")+'<div class="mem-row mem-done">'+O("skip","本次全不带")+O("done","完成","","btn sm")+"</div>"
}U("跨对话记忆",n)}const V="stream20-chat-auto-memory";function Z(){try{return a()&&["on","topics"].includes(k.getItem(V))}catch{return false}}let G=0,X=Promise.resolve(),Q,ee="",ne=[],ae
;const se=e=>e.normalize("NFKC").toLowerCase().replace(/[\s，。,.!?！？、：:]+/g,"");function ie(e){if(!e?.id)return{};const{id:t,_t:n,history:a=[],...s}=e;return{history:[s,...a].slice(0,10)}}
function re(e){ee=e;const t=B("#memory-status");if(t)t.textContent=e}function oe(){Ee();xe=null;G++;Q?.abort();re("")}function ce(){return Md&&Z()&&!d.signal.aborted}function le(){
return!!T?.privateTurn}function de(){if(ce()&&!T?.privateTurn)return G}function ue(e,t,n,a){try{if(e!==G||!ce())return;const s=o(S.meta["chat:"+t.id],n);if(!pe()&&s?.text.length>4e3){
re("请升级自动记忆以处理长文。");return}if(s)Me([s],a?.filter(e=>e.kind==="saved")||[])}catch{re("整理失败，聊天已保留。")}}function fe(e){if(!ce())return;try{const t=c(e,-1);if(!pe()&&t?.text.length>4e3){re("请升级自动记忆以处理长文。")
;return}if(t?.text)Me([t])}catch{re("整理失败，复盘已保留。")}}function pe(){try{return Z()&&k.getItem(V)==="topics"}catch{return false}}function he(e,t,n=0){if(!pe()||!ce())return;try{
const a=e==="capture"?c(t,n):u(e,t,n);if(a?.text)Me([a])}catch{re("原记录已保存，记忆可稍后整理。")}}function ye(e){const t=e.text.trim()
;if(t.length<4||/不要记住|别记住|不要保存|不要记忆|别保存|密码|验证码|银行卡号|身份证号|密钥|api[ _-]?key|sk-[a-z0-9-]{12,}|\d{11,}/i.test(t))return;return{...e,text:t}}function ge(e){const t=[];let n=0
;const{key:a,index:s,kind:r,stamp:o}=e.ref,c=i(JSON.stringify([r,a,s]));while(n<e.text.length){let a=Math.min(n+4e3,e.text.length);if(a<e.text.length){
const t=e.text.slice(n+3e3,a).search(/[。！？\n][^。！？\n]*$/);if(t>=0)a=n+3e3+t+1;if(/[\uDC00-\uDFFF]/.test(e.text.charAt(a)))a--;if(e.text.length-a<8)a-=12;if(/[\uDC00-\uDFFF]/.test(e.text.charAt(a)))a--
}const s=e.text.slice(n,a);if(s.trim())t.push({...e,text:s,start:n,token:c+":"+o+":"+n.toString(36)});n=a}return t}function ve(e){const t=new Set(S.meta["recall:v1"]?.done||[]),n=[]
;let a=0,s=0,i=0,r=[],o=0;for(const c of e){const e=ye(c);if(!e){a++;continue}for(const a of ge(e)){s++;if(t.has(a.token)){i++;continue}if(o+a.text.length>12e3||r.length>=10){n.push(r);r=[];o=0}
r.push(a);o+=a.text.length}}if(r.length)n.push(r);return{batches:n,total:s,finished:i,skipped:a}}function we(){const e=[...v(null,true)].reverse();return e.sort((e,t)=>e.date.localeCompare(t.date))}
let be=null,xe=null;function Se(){if(be)return Ie();xe=ve(we());const{batches:e,total:t,finished:n,skipped:a}=xe
;U("整理全部历史","<p>只整理你写的内容，包括聊天、每日和每周复盘、单件复盘、随手记及已保存的 AI 探索。</p>"+'<div class="mem-counts"><b>待整理 '+(t-n)+" 段</b><br>已完成 "+n+" 段 · 跳过 "+a+" 条<br>预计调用 Claude "+e.length+" 次</div>"+'<p class="fine">长文分段读完。已标记不整理、过短或含部分敏感提示的内容会跳过。旧版没有保留单次跳过标记，历史中仍可能包含私人内容。</p>'+'<p class="fine">开始后会分批发送原文和最多 12 条相关记忆给 Claude，消耗 AI 额度。每批进度随记录保存。请保持应用打开，退出后从这里继续。</p>'+'<div class="mem-row">'+O("manage","返回")+(e.length?O("start",n?"继续整理":"开始全部整理","","btn sm"):"<b>全部已完成</b>")+"</div>")
}function Ie(){const{finished:e,total:t,added:n}=be
;U("正在整理历史",'<div class="mem-counts"><b>'+e+" / "+t+' 段</b><progress max="'+t+'" value="'+e+'"></progress>本次已新增或更新 '+n+" 条记忆</div>"+'<p class="fine">可关闭此面板继续使用。请保持应用打开，离开后可以接着整理。</p><div class="mem-row">'+O("pause","暂停整理")+O("done","收起","","btn sm")+"</div>")
}function Ee(){if(!be)return;be.stop=true;be.wake?.();if(be.active)Q?.abort();be=null;re("已暂停，完成的批次已保存。")}function De(e){if(be!==e)return;const t=C().open&&C().querySelector("[data-mem=pause]")
;if(e.finished>=e.total){be=null;re("历史整理完成，本次新增或更新 "+e.added+" 条记忆。");if(t)Pe()}else{re("正在整理历史 · "+e.finished+" / "+e.total+" 段");if(t)Ie()}}async function Oe(e){
if(!e?.batches.length||be||!pe()||!ce())return;xe=null;be=e;e.added=0;const t=Le.active,n=Le.epoch,a=G;De(e);Ie();try{for(const s of e.batches){
if(e.stop||a!==G||!ce()||!pe()||t!==Le.active||n!==Le.epoch)throw Error("paused");const i=Date.now();const r=await Ae(s,null,e);if(e.stop)return;e.finished+=s.length;e.added+=r;De(e);if(be===e){
const t=Math.max(200,8e3-(Date.now()-i));await new Promise(n=>{const a=setTimeout(n,t);e.wake=()=>{clearTimeout(a);n()}})}}}catch{if(be!==e)return;be=null;re("整理中断。已完成的进度已保留，请稍后继续。")
;if(C().open&&C().querySelector("[data-mem=pause]"))Pe()}}function Me(e,t){const{batches:n,skipped:a}=ve(e);if(!n.length){re(a?"内容过短或有隐私提示，已跳过。":"这些记录已整理过。");return}const s=G,i=Le.active,r=Le.epoch
;async function o(){for(const e of n){if(s!==G||!ce()||i!==Le.active||r!==Le.epoch)return;await Ae(e,t,null)}}o().catch(()=>{if(s===G)re("自动整理未完成，原记录已保留。可从历史记录继续。")})}function Ae(e,n,a){
const i=G,r=Le.active,o=Le.epoch,c=p?.id;function l(){if(a?.stop||i!==G||!ce()||r!==Le.active||o!==Le.epoch||c!==p?.id||!e.every(e=>y(e.ref)))throw Error("changed")}const d=X.then(async()=>{l()
;const r=S.meta["recall:v1"];const o=new Set(r?.done||[]);e=e.filter(e=>!o.has(e.token));if(!e.length)return 0;const c=n?n.map(e=>y(e)&&S.meta["memory:"+e.key]).filter(Boolean):h(e);const d={
topics:true,sources:e.map(({ref:e,date:t,text:n})=>({kind:e.kind,date:t,text:n})),existing:c.map(e=>({category:e.category,text:e.text,date:e.sourceDate||K(new Date(e.updated)),editable:e.auto===true,
topic:e.topic}))};const u=Q=new AbortController;if(a)a.active=true;else re("AI 正在整理记忆…");const p=await Ad("/api/memory",{method:"POST",cache:"no-store",headers:{"Content-Type":"application/json"},
signal:AbortSignal.any([u.signal,AbortSignal.timeout(125e3)]),body:JSON.stringify(d)});if(!p.ok)throw Error("memory");const{changes:m}=await p.json();l()
;if(r!==S.meta["recall:v1"]||c.some(e=>S.meta["memory:"+e.id]!==e))throw Error("changed");if(!Array.isArray(m)||m.length>10)throw Error("format");const g=[],v=new Set(s().map(e=>se(e.text))),w=new Set
;for(const n of m){
if(!Number.isInteger(n.source)||!Number.isInteger(n.target)||n.target<0||typeof n.text!=="string"||!n.text.trim()||n.text.length>180||!t.some(([e])=>e===n.category))throw Error("format")
;const a=e[n.source-1],s=c[n.target-1];if(!a||n.target&&(!s?.auto||w.has(n.target)||a.date<(s.sourceDate||K(new Date(s.updated)))))continue;const i=se(n.text);if(!i||v.has(i))continue;v.add(i)
;w.add(n.target);const r=s?.id||te();const o={id:r,text:n.text.trim(),category:n.category,source:a.ref,sourceDate:a.date,updated:(new Date).toISOString(),auto:true,...ie(s)};if(n.topic!==undefined){
if(typeof n.topic!=="string"||!n.topic.trim()||n.topic.length>24||!Array.isArray(n.aliases)||n.aliases.length>6||n.aliases.some(e=>typeof e!=="string"||!e.trim()||e.length>20))throw Error("topic")
;o.topic=n.topic;o.aliases=n.aliases}if(Number.isInteger(n.offset)&&n.offset>=0&&n.offset<a.text.length)o.sourceOffset=a.start+n.offset;for(const t of n.earlier||[]){const n=e[t.source-1]
;if(!n||!Number.isInteger(t.offset)||t.offset<0||!n.text.startsWith(t.text,t.offset)||n.date>a.date)continue;if((o.history||[]).some(e=>se(e.text)===se(t.text)))continue;const s={category:o.category,
updated:o.updated,sourceDate:n.date,auto:true,source:n.ref,sourceOffset:n.start+t.offset,text:t.text};if(o.topic)s.topic=o.topic;o.history=[s,...o.history||[]].slice(0,10)}
g.push(["meta","memory:"+r,o])}const b=new Map;for(const t of e){const[e,n]=f(t.ref);b.set(e+n,[e,n,S[e][n]]);o.add(t.token)}const k=g.length;g.push(["meta","recall:v1",{done:[...o]}])
;await yo(g,[...b.values()]);if(i!==G||a?.stop)return k;if(!a)re(k?"本次已保存 "+k+" 条记忆。":"这次没有需要新增或更新的记忆。");if(k){if(!T?.q&&!T?.privateTurn&&!C().open)R();refresh()
;if(C().open&&C().querySelector("[data-mem=add]")&&!_)Pe();if(!a&&ke==="chat"&&!C().open)me("AI 已整理 "+k+" 条长期记忆")}return k}).finally(()=>{if(a)a.active=false});X=d.catch(()=>{});return d}
function je(){if(!a())return'<p class="fine">请先开启跨对话记忆，再启用 AI 自动整理。</p>'
;return'<section class="mem-auto"><div class="mem-row"><b>AI 自动记忆</b>'+O(Z()?"autoOff":"explain",Z()?"关闭":"了解并开启")+"</div>"+(Z()?'<p class="fine">'+(pe()?"聊天、复盘、随手记和探索保存后自动整理。":"已启用聊天和每日复盘。升级后可整理全部历史。")+"</p>"+'<div class="mem-row">'+(pe()?O("bulk",be?"查看进度":"整理全部历史","","btn sm"):O("explain","升级自动记忆","","btn sm"))+O("pick","自己选择 ›")+"</div>":'<p class="fine">自动提取、合并和更新，保留最近 10 个旧版本。</p>')+'<p id="memory-status" class="fine" role="status">'+F(ee)+"</p></section>"
}function Ce(){
U("开启 AI 自动记忆？","<p>这台设备会将新聊天中的原话、每日和每周复盘、单件复盘、随手记和已保存探索中的原话交给 Claude 整理。长文分批处理，会额外消耗 AI 额度。全部历史需要另行启动。</p>"+"<p>聊天时只对照本次带上的长期记忆。整理其他记录时，会对照最多 12 条相关记忆。新记忆会自动保存并用于后续聊天，可能有误，请定期核对。</p>"+'<p class="fine">可关闭自动整理，或在发送前选择本次不整理。已保存内容和最近 10 个旧版本随加密备份保留。</p><div class="mem-row">'+O("manage","返回")+O("autoOn","同意并开启","","btn sm")+"</div>")
}function Te(){ne=[...v(null,true)].map(ye).filter(Boolean).sort((e,t)=>t.date.localeCompare(e.date))
;U("选择历史记录",'<p class="fine">只发送勾选的原文和最多 12 条相关记忆，长文自动分批。敏感提示和过短内容已跳过。</p>'+'<input id="memory-filter" type="search" placeholder="搜索日期或原话"><div id="memory-rows"></div>'+'<div class="mem-row mem-done">'+O("manage","返回")+O("collect","发送并整理","","btn sm")+'</div><p id="mem-error" role="status"></p>')
;qe("")}function qe(e){const t=[];for(const[n,a]of ne.entries()){if(!a.checked&&!(a.date+" "+a.text).toLowerCase().includes(e.trim().toLowerCase()))continue;if(!a.checked&&t.length>=25)continue
;t.push('<label class="mem-item mem-choice"><input type="checkbox" data-select-memory="'+n+'"'+(a.checked?" checked":"")+"><span>"+F(j(a))+"<br>"+F(a.text)+"</span></label>")}
B("#memory-rows").innerHTML=t.join("")||"<p>没有匹配的记录。</p>"}function Ne(){if(!ce())return Pe();const e=ne.filter(e=>e.checked);if(!e.length||e.length>10){B("#mem-error").textContent="请选择 1 到 10 条。"
;return}ne=[];Me(e);Pe()}function _e(e){ae=e
;U("变化记录",'<div class="mem-counts"><b>'+F(e.topic||e.category)+"</b> · 当前<p>"+F(e.text)+'</p></div><p class="fine">保留最近 10 个旧版本。恢复的内容由你确认，AI 不再自动覆盖。</p>'+e.history.map((e,t)=>'<div class="mem-item"><b>'+F(e.sourceDate||K(new Date(e.updated)))+" · "+e.category+" · "+(e.auto?"AI 整理":"手动保存")+"</b><p>"+F(e.text)+'</p><div class="mem-row">'+(e.source?M(e.source,"查看原文"):"")+O("restore","恢复此版",t)+"</div></div>").join("")+O("manage","返回"))
}function Re(e,t){const n=new Map;for(const t of e){const e=t.topic||t.category;if(!n.has(e))n.set(e,[]);n.get(e).push(t)}
return[...n].map(([e,n])=>'<section class="mem-topic"><h4>'+F(e)+"</h4>"+n.map(t).join("")+"</section>").join("")}function Pe(){N=w()
;const e=(e,t)=>'<div class="mem-item"><b>'+F(e.sourceDate?e.sourceDate+" · ":"")+e.category+(e.id?e.auto?" · AI 整理":" · 已锁定":"")+"</b><p>"+F(e.text)+'</p><div class="mem-row">'+(e.source?M(e.source,"查看原文"):"<small>手动添加</small>")+(e.history?.length?O("past","历史",e.id):"")+(e.id?O("edit","编辑",e.id):O("review","确认内容",t))+"</div></div>"
;const t=s()
;U("长期记忆",'<p class="fine">记忆和修改历史随加密备份保存。关闭功能或删除原对话后，记忆仍会保留，可单独删除。</p><div class="mem-row">'+O("open","‹ 返回")+O("add","＋ 添加记忆")+"</div>"+je()+"<h3>已保存 · "+t.length+"</h3>"+Re(t,e)+"<h3>原话候选 · "+N.length+'</h3><p class="fine">从你的原话中挑选，最多显示最近 12 条。未经确认的内容不会作为长期记忆使用。</p>'+N.map(e).join(""))
}function He(e,n){L={base:e,restore:n};e=n||e
;U(n?"恢复记忆":e.id?"编辑记忆":"确认记忆",'<p class="fine">手动保存后，AI 不会自动改动这条记忆。</p><label>分类<select id="mem-category">'+t.map(([t])=>"<option"+(t===e.category?" selected":"")+">"+t+"</option>").join("")+"</select></label>"+'<label>主题<input id="mem-topic" maxlength="24" placeholder="例如，开始任务时的顾虑" value="'+F(e.topic||"")+'"></label><label>记住这句话<textarea id="mem-text" maxlength="180" rows="4" placeholder="例如，我想每天读书半小时。">'+F(e.text)+"</textarea></label>"+'<div class="mem-row">'+O("manage","取消")+(e.id?O("remove","删除"):"")+O("save","确认保存","","btn sm")+'</div><p id="mem-error" role="status"></p>')
}async function ze(e){const t=L?.base,n=L?.restore||t;if(!t||_)return;const a=B("#mem-text").value.trim(),s=B("#mem-category").value,i=B("#mem-error");if(!e&&(!a||a.length>180)){
i.textContent="请填写 1 到 180 个字。";return}if(e&&!confirm("删除这条记忆及修改历史？原始记录和已有备份仍保留。"))return;const r=t.id||te(),o="memory:"+r;if(t.id&&S.meta[o]!==t){i.textContent="记忆已变化，请返回重新查看。";return}const c={id:r,
text:a,category:s,updated:(new Date).toISOString(),...ie(t),...n.source?{source:n.source}:{}};const l=B("#mem-topic").value.trim();if(l)c.topic=l;if(n.text===a&&n.aliases)c.aliases=n.aliases
;if(n.sourceOffset!=null)c.sourceOffset=n.sourceOffset;if(n.sourceDate)c.sourceDate=n.sourceDate;_=true;try{await yo([e?["meta",o]:["meta",o,c]]);if(!T?.q&&!T?.privateTurn)R();refresh()
;if(i.isConnected&&C().open)Pe()}catch{i.textContent="没有保存成功，请保留内容后重试。"}finally{_=false}}function Be(e){if(!Md||!ip()||d.signal.aborted||ke!=="chat"||_)return;const t=e.dataset.mem,a=e.dataset.key
;if(t==="bulk"&&pe())return Se();if(t==="start")return Oe(xe);if(t==="pause"){Ee();Pe();return}if(t==="explain")return Ce();if(t==="autoOn"||t==="autoOff"){try{k.setItem(V,t==="autoOn"?"topics":"off")
}catch{me("记忆设置未保存。");return}oe();Pe();return}if(t==="pick")return Te();if(t==="collect")return Ne();if(t==="past")return _e(S.meta["memory:"+a]);if(t==="restore")return He(ae,ae.history[Number(a)])
;if(t==="source"){const e=JSON.parse(a),t=y(e);if(!t){me("原文已更改或移除。");return}if(["user","assistant"].includes(e.kind)){C().close()
;location.hash="#chat?id="+encodeURIComponent(e.key)+"&msg="+e.index+"&recall=1"}else{const n=e.kind==="saved"&&S.meta["memory:"+e.key]?.source
;U(j(t),'<p class="mem-body">'+F(t.text)+"</p>"+(n?M(n,"查看原文"):""))}return}if(t==="on"||t==="off"){if(t==="off")oe();try{if(t==="off")k.setItem(V,"off");k.setItem(n,t)}catch{me("记忆设置未保存。");return}R()
;refresh();W();return}if(t==="manage")return Pe();if(t==="edit")return He(S.meta["memory:"+a]);if(t==="add")return He({text:"",category:"其他"});if(t==="review")return He(N[Number(a)])
;if(t==="save"||t==="remove")return ze(t==="remove");if(t==="skip"&&T){T.privateTurn=true;T.items.forEach((e,t)=>T.skip.add(t))}if(t==="done"||t==="skip"){C().close();refresh();return}W()}
document.addEventListener("input",e=>{if(e.target.id==="memory-filter")qe(e.target.value)});document.addEventListener("change",e=>{if(e.target.dataset.selectMemory!==undefined){
ne[Number(e.target.dataset.selectMemory)].checked=e.target.checked;return}if(T&&e.target.dataset.noMemory!==undefined){T.privateTurn=e.target.checked;return}
if(!T||e.target.dataset.recall===undefined)return;T.skip[e.target.checked?"delete":"add"](Number(e.target.dataset.recall));refresh()});window.addEventListener("storage",e=>{
if(e.key!==b(n)&&e.key!==b(V)&&e.key!==null)return;oe();if(!a())R();refresh();if(C()?.open&&C().querySelector(".mem-auto"))W()});return{entry:z,refresh:refresh,attach:H,reset:R,sources:J,handle:Be,
ticket:de,onChat:ue,onReview:fe,additional:he,skipTurn:le}})();const Nf=e=>/^#(?:ai|chat)(?:$|\?)/.test(e);const _f=B("#claude-access"),Rf=B("#claude-code"),Pf=B("#claude-error");let Hf=null
;function zf(e){Md=e;document.documentElement.classList.toggle("journal-no-ai",!e)}function Bf(){if(!Hf)return;const{controller:e,focus:t}=Hf;Hf=null;e.abort();B("#claude-wait").hidden=true;_f.close()
;Rf.value="";Pf.textContent="";t?.focus({preventScroll:true});requestAnimationFrame(()=>{if(!Hf)window.dispatchEvent(new CustomEvent("stream20:checking-access",{detail:false}))})}function Ff(){
if(!Hf)return;const{source:e}=Hf;Bf();history.replaceState(null,"",e)}function Jf(e){const t=location.hash;if(Hf){const e=Hf;Bf();if(t===e.source||!t&&e.source==="#home")return true}
if(!Nf(t))return false;const n=e?.oldURL?new URL(e.oldURL).hash||"#home":t;Uf(t,n);return true}function Uf(e,t){history.replaceState({claudeFrom:t},"",e)
;const n=document.activeElement===document.body?B("#navOther"):document.activeElement;Hf={dest:e,source:t,focus:n,controller:new AbortController,busy:false};void Wf(Hf)}async function Wf(e,t){
if(e.busy)return;e.busy=true;Pf.textContent="";const n=B("#claude-ok");n.disabled=true;Rf.readOnly=true;if(!_f.open)B("#claude-wait").hidden=false;const a=setTimeout(()=>{
if(Hf===e)window.dispatchEvent(new CustomEvent("stream20:checking-access",{detail:true}))},180);try{const a=await x(e.controller.signal,t);if(Hf!==e||location.hash!==e.dest)return
;if(!a&&t!==undefined)throw Error("unavailable");zf(a);if(a){Bf();history.replaceState(null,"",location.href);queueMicrotask(hp);return}Rf.hidden=false;B("#claude-hint").textContent="输入邀请码，开启对话"
;n.textContent="确认"}catch(a){if(Hf!==e)return;if(a.message==="secure_site_required"){Rf.hidden=true;B("#claude-hint").textContent="Claude 需要在 HTTPS 正式站打开。新标签页与当前页面的本地记录分开保存，原记录仍在这里。"
;n.textContent="打开正式站";return}const s={invalid_invite:"邀请码不正确，请重新输入",invite_unconfigured:"服务尚未配置邀请码，请联系管理员。",rate_limited:"尝试过多，请在 15 分钟后重试。",no_session:"登录已失效，请到账号设置重新登录。",
identity_changed:"当前账号已变化，请刷新页面。",accounts_unavailable:"授权服务暂不可用，请稍后再试。"}[a.message];Pf.textContent=s||"暂时无法确认权限，请检查网络后重试。";if(t===undefined){Rf.hidden=true;B("#claude-hint").textContent="未能确认使用权限"
;n.textContent="重试"}}finally{clearTimeout(a);if(Hf===e){B("#claude-wait").hidden=true;e.busy=false;n.disabled=false;Rf.readOnly=false;if(!_f.open)_f.showModal();if(Rf.hidden)n.focus();else{Rf.focus()
;Rf.select()}}}}B("#claude-form").onsubmit=e=>{e.preventDefault();if(!Hf||Hf.busy)return;if(!t){const e=Hf.dest.startsWith("#ai")?"#ai":"#chat"
;window.open("https://zwgcb.cn/api/update"+e,"_blank","noopener,noreferrer");Ff();return}if(!Rf.hidden&&!Rf.value.trim()){Pf.textContent="请输入邀请码";Rf.focus();return}
void Wf(Hf,Rf.hidden?undefined:Rf.value.trim())};Rf.oninput=()=>Pf.textContent="";B("#claude-cancel").onclick=Ff;_f.oncancel=e=>{e.preventDefault();Ff()};io(_f,Ff)
;window.addEventListener("keydown",e=>{if(e.key==="Escape"&&Hf&&!_f.open)Ff()});d.signal.addEventListener("abort",()=>{zf(false);Bf()
;for(const e of[ai.request,ai.hypRequest,chat.request])e?.ctl.abort();for(const e of document.querySelectorAll("dialog[open]"))e.close()});const Kf="checklist:v1";let Vf=false,Yf=false
;window.addEventListener("storage",e=>{if(ge==="local"&&e.key===b(H)||e.key===null)Vf=true});function $f(e){if(ge==="local"){if(Vf)throw Error("另一个页面更新了记录，请刷新后再勾选。")
;if(Yf)throw Error("原记录暂时无法读取，已暂停保存。")}const t=[["meta",Kf,e]];if(e.completedTrip){t.push(["meta","tripHistory",{trips:[...S.meta.tripHistory?.trips||[],e.completedTrip]}]);delete e.completedTrip}
return yo(t)}const Zf=window.createChecklist?.({read:()=>S.meta[Kf],readPlanning:()=>S.meta.planning,write:$f,dayKey:Y,esc:F,toast:me,openJournalDialog:po,jClose:fo,md:X,wdOf:ee,ymd:K})
;const Gf=(()=>{const e=new WeakMap;let t=false;const n=(e,t)=>JSON.stringify(e)===JSON.stringify(t);const a=e=>{const t=jr(e);return t<240?t+1200:t-240};const s=e=>Cr(((e+240)%1440+1440)%1440)
;const i=(e,t)=>$(e,Math.floor((t+240)/1440));const r=(e,t)=>s(e)+"–"+s(t);const o=(e,t)=>e.a<t.b&&t.a<e.b;const c=(e,t)=>JSON.stringify([e,t]);const l=e=>e.label||ao(e.cat).name||"时序安排"
;const d=()=>S.meta.planning?.tasks||[];const u=()=>S.meta.reflows?.records||[];const f=(e,t)=>e.find(e=>e.id===t);const p=(e,t,n)=>{let a=e,s=0;for(const e of n.slice().sort((e,t)=>e.a-t.a)){
if(a>=t)break;if(e.a>a)s+=Math.min(e.a,t)-a;a=Math.max(a,e.b)}return s+Math.max(0,t-a)};const m=e=>[-1,0,1,2].map(t=>$(e,t))
;const h=e=>[...m(e).map(e=>["days",e,S.days[e]]),...["timer","planning","reflows",Kf,"tripHistory"].map(e=>["meta",e,S.meta[e]])]
;const y=(e,t)=>!!S.meta.timer&&(!!t&&t===S.meta.timer.taskId||!!S.meta.timer.planId&&(e?.id===S.meta.timer.planId||e?.parts?.some(e=>e.row.id===S.meta.timer.planId)))
;const g=e=>!!e&&e.flex===true&&(!e.parts||(!e.spanId||e.parts.length===2)&&e.parts.every(e=>e.row.flex===true));const v=e=>w(e,e?.taskId?f(d(),e.taskId):null);function w(e,t){if(!e)return false
;if(y(e,e.taskId)||!t||_c(t))return true;if(t.cancelled)return!!e.src&&e.src!=="task"&&!g(e);return!g(e)}function b(e,t=Y()){const n=new Date,s=G(n),i=a(s);const r=new Map(d().map(e=>[e.id,e]))
;const o=new Map;const u=m(t),f=[],h=[],v=new Set,b=[],k=[];const x=S.meta.planning||{};const I=e==="04:00"?1440:e?a(e):null;const E=[]
;if(e&&(!Number.isInteger(I)||I<=i||I>1440))E.push("请填写当前时刻之后、本记录日结束前的时间。");for(let e=0;e<u.length;e++){const t=u[e],a=(e-1)*1440-240;for(const e of S.days[t]?.tl||[]){
if(e.endISO&&Date.parse(e.endISO)<=+n)continue;const t=a+jr(e.start),s=a+jr(e.end);if(s>t)h.push({a:t,b:s,title:e.label||"已记录的实际时段"})}for(const e of Lc(t)){const n=Rc(t,e);const a=c(n.date,n.id)
;if(v.has(a))continue;v.add(a);const s=n.parts[0],i=n.parts.at(-1);if(!u.includes(s.date))continue;const d=(u.indexOf(s.date)-1)*1440-240+jr(s.row.start),p=d+n.minutes
;if(!Number.isInteger(d)||!Number.isInteger(p)||p<=d)continue;const m=r.get(n.taskId);const h=m&&_c(m)?m.title:n.label||m?.title||l(n);if(n.taskId)o.set(n.taskId,(o.get(n.taskId)||0)+1);f.push({a:d,
b:p,slot:n,task:m,title:h,occupied:w(n,m),date:s.date,endDate:i.row.end==="24:00"?$(i.date,1):i.date})}}f.sort((e,t)=>e.a-t.a);const D=[],O=f.filter(e=>e.occupied);function M(e,n){
const a=n?.slot,s=e?.id||"";const r=s&&o.get(s)===1||!a?s:"slot:"+a.id;const c=n?.title||e.title;const l={id:r,title:c,taskId:s,label:a?.label||"",date:n?.date||t,endDate:n?.endDate||t,
start:a?.start||"",end:a?.end||"",minutes:a?.minutes||0,primary:!!s&&x.primary?.[t]===s};const d=!!a&&!g(a);const u=y(a,s)
;const f=e&&(!_c(e)||e.started||e.pending||e.outcome||typeof Yc!=="undefined"&&Fc(e).elapsedMs)||u||d||a&&(n.a<0||n.a>=1440||n.b>1440||a.taskId&&!e)||e&&(e.day!==t||o.get(s)>1);if(f){
if(n&&n.b>i&&n.a<1440){const e=u?"计时中":d?"固定安排":"保留原安排";k.push({...l,flex:false,why:e,active:n.a<=i})}return}const p={...l,flex:true,why:a?"":"尚无时长"};D.push({task:e,x:n,row:p});b.push(p)}
for(const e of O){if(e.a>=1440||e.b<=0)continue;M(e.task,e)}for(const e of d()){if(e.day!==t||!_c(e)||o.has(e.id))continue;M(e,null)}b.sort((e,t)=>Number(t.primary)-Number(e.primary))
;const j=k[0]||null,C=j?j.active?0:Math.max(0,a(j.start)-i):null;const T=e&&!E.length?p(i,I,[...O,...h]):null;return{day:t,at:i,spans:f,occupied:O,actual:h,choices:D,cutoff:I,output:{day:t,now:s,
next:j,gap:C,available:T,fixed:k,tasks:b,errors:E}}}const k=(e="")=>b(e).output;function x(e,t,n,a=false){const s=Math.max(t.a,n.a),o=Math.min(t.b,n.b),c=i(e,s)
;const l=c===e?"":c.slice(5,7)+"月"+c.slice(8)+"日 ";return"「"+t.title+"」与「"+n.title+"」在 "+l+r(s,o)+" 重叠 "+(o-s)+" 分钟。"+(a?"请先调整其中一个时段。":"请返回修改时间，或保留其中一项的原安排。")}function I(e,t,n,s){if(!t)return[]
;const i=m(n).map(e=>["days",e,S.days[e]]);const r=b("",n),c=a(t.start);const l={title:e.title,a:c,b:c+t.minutes};if(s&&e.done&&w(t,e))return i;for(const a of r.occupied){
if(a.slot.id===t.id&&a.date===t.date){
if(s&&e.cancelled&&(a.slot.taskId&&a.slot.taskId!==e.id||a.slot.start!==t.start||a.slot.end!==t.end||a.slot.label!==t.label))throw Error("「"+e.title+"」原先关联的时段已修改，请先核对时序。");continue}
if(o(l,a))throw Error(x(n,l,a,true))}if(!s)for(const e of r.actual){if(o(l,e))throw Error(x(n,l,e,true))}return i}function E(e,t){return e.day===t?[]:I(e,zc(e),t,false)}function D(e){
if(!e.done&&!e.cancelled)return[];return I(e,e.cancelled?e.savedSlot:zc(e),e.day,true)}function O(e,t,n,a){for(const t of a.slice().sort((e,t)=>e.a-t.a)){if(t.b<=e)continue;if(e+n<=t.a)break;e=t.b}
return e+n<=t?e:null}function M(e,t){const{output:n,at:i,choices:c,cutoff:l,occupied:d,actual:u}=e;const{errors:f}=n;const p=[];for(const e of Object.keys(t)){
if(t[e]?.mode!=="keep"&&!c.some(t=>t.row.id===e))f.push("有任务或安排已经变化，请重新选择。")}for(const e of c){const{x:n,row:s}=e,o=t[s.id]||{},c=o.mode||"keep";const d=n?r(n.a,n.b):"未定时间";const u={id:s.id,
taskId:s.taskId,title:s.title,before:d,after:d,mode:c,reason:"",changed:false,outcome:n?"kept":"unscheduled",beforeLabel:s.label,label:s.label||s.title,oldMinutes:s.minutes,minutes:s.minutes}
;const m={...e,out:u,mode:c};const h=e=>{u.reason=e;u.outcome="failed";m.failed=true;f.push("「"+s.title+"」"+e)};p.push(m);if(c==="keep")continue;if(c==="hold"){if(n){u.after="暂时搁置";u.changed=true
;u.minutes=0;u.outcome="held"}else u.reason="原本就没有安排时段。";continue}if(c==="tomorrow"){if(n)m.to={a:n.a+1440,b:n.b+1440};u.after=n?"明天 "+d:"明天 · 未定时间";u.changed=true;u.outcome="tomorrow";continue}
if(c!=="fit"){h("请重新选择调整方式。");continue}const y=Number(o.minutes??s.minutes);if(!Number.isInteger(y)||y<1||y>1440){h("请填写这次想投入的分钟数。");continue}const g=String(o.label||"").trim();if(g.length>160){
h("请把行动说明缩短至 160 字以内。");continue}m.name=g||s.label||s.title;m.n=y;u.requestedMinutes=y;if(o.start){const e=a(o.start);if(!Number.isInteger(e)||e<i||o.start==="24:00"){h("开始时间已过，请换一个起点。");continue}
if(e+y>(l??1440)){h("超出了可安排的时间范围。");continue}m.to={a:e,b:e+y}}else if(!l){if(n&&n.a>=i&&y<=s.minutes)m.to={a:n.a,b:n.a+y};else h("请指定开始时间，或先设定最晚结束时间。")}else m.auto=true}
const m=p.filter(e=>e.auto).sort((e,t)=>Number(t.row.primary)-Number(e.row.primary));const h=p.filter(e=>!e.auto&&e.to);let y;for(let e=0;e<=m.length;e++){
const e=new Set(p.filter(e=>!e.failed&&e.mode!=="keep").map(e=>e.x));y=[...u,...d.filter(t=>!e.has(t))];const t=[...y,...h.map(e=>e.to)];let n=false;for(const e of m){if(e.failed)continue
;const a=O(i,l,e.n,t);if(a===null){e.failed=true;e.to=null;e.out.outcome="failed";e.out.reason="没有足够的连续空档来安排 "+e.n+" 分钟，"+(e.x?"仍按 "+e.out.before+" 进行。":"仍未安排时间。");if(e.x){n=true;break}continue}e.to={
a:a,b:a+e.n};t.push(e.to)}if(!n)break}const g=p.filter(e=>e.to).map(e=>({...e.to,title:e.row.title,move:e,relocated:!e.x||e.to.a!==e.x.a||e.to.b!==e.x.b}));const v=[];const w=(t,n)=>{if(!o(t,n))return
;const a=x(e.day,t,n);f.push(a);v.push({first:t.title,second:n.title,start:s(Math.max(t.a,n.a)),end:s(Math.min(t.b,n.b)),minutes:Math.min(t.b,n.b)-Math.max(t.a,n.a)});for(const e of[t,n]){
if(!e.relocated)continue;const{move:t}=e;t.failed=true;Object.assign(t.out,{outcome:"failed",reason:"时间冲突，请返回修改。",changed:false,after:t.out.before})}};for(let e=0;e<g.length;e++){const t=g[e]
;if(t.relocated)for(const e of y)w(t,e);for(let n=0;n<e;n++){if(t.relocated||g[n].relocated)w(g[n],t)}}for(const e of p){if(e.mode!=="fit"||!e.to||e.failed)continue;const{out:t,to:n,x:a}=e
;t.after=r(n.a,n.b);t.minutes=e.n;t.label=e.name;t.changed=!a||a.a!==n.a||a.b!==n.b||e.name!==(e.row.label||e.row.title);if(t.changed)t.outcome="adjusted"}const b=p.map(e=>e.out);return{moves:p,
result:{...n,rows:b,collisions:v,changed:b.filter(e=>e.changed).length}}}function j(t={}){const n=b(t.until||"");const{moves:a,result:o}=M(n,t.edits||{})
;if(typeof Yc!=="undefined")o.risks=a.flatMap(e=>{if(!e.task||!e.out.changed)return[];const t=S.meta.planning?.sources?.find(t=>t.id===e.task.source);const a=e.to?[{
end:Lr(i(n.day,e.to.b)+"T"+s(e.to.b)),label:i(n.day,e.to.a)+" "+r(e.to.a,e.to.b)}]:[];return Yc.conflict(t,{...e.task,day:e.mode==="tomorrow"?$(n.day,1):n.day},a)});e.set(o,{ctx:n,moves:a,
options:ne(t),snapshot:JSON.stringify(h(n.day)),review:JSON.stringify(o)});return o}function C(t,i){const{ctx:r,options:o}=i;const c=new Date,l=a(G(c));if(Y(c)!==r.day)throw Error("已经切换记录日，请返回重新选择。")
;if(JSON.stringify(h(r.day))!==i.snapshot)throw Error("相关任务、计时或日程已经变化，请返回核对后再预览。");let d=j(o);if(!d.errors.length&&n(d.rows,t.rows))return
;const u=i.moves.filter(e=>e.mode==="fit"&&e.out.changed&&e.to&&e.to.a<l);const p=ne(o);const m=u.filter(e=>!!p.edits[e.row.id].start);if(m.length&&r.cutoff>l){
for(const e of m)p.edits[e.row.id].start="";d=j(p);for(const t of m){const n=e.get(d).moves.find(e=>e.row.id===t.row.id);if(n?.to)p.edits[t.row.id].start=s(n.to.a)}d=j(p)}
const y=u[0]||i.moves.find(e=>!n(e.out,f(d.rows,e.row.id)));const g=y&&e.get(d).moves.find(e=>e.row.id===y.row.id);let v;if(u.length){
v="「"+y.row.title+"」原定 "+s(y.to.a)+" 开始，时间已过。"+(g?.to?"现在可以从 "+s(g.to.a)+" 开始，请核对后再确认。":"请返回调整开始时间或时长。")}else{v=d.errors[0]||(y?"「"+y.row.title+"」的可用时间已变化，请核对新安排。":"可用时间已变化，请重新预览。")}e.delete(t)
;throw Object.assign(Error(v),{preview:d,options:p})}function T(e,t){if(!e.to)return[];const n=e.x?.slot.parts||[],a=n[0]?.row;const r=e.to.a,o=e.to.b,c=i(t,r);const l=i(t,o-1)!==c
;const d=l?a?.spanId||te():null;const u=(t,s,i)=>{const r=n[t]?.row||a;const o={...r||{cat:Tc(),src:"task",flex:true,taskId:e.task.id,label:e.task.title},id:n[t]?.row?.id||te(),start:s,end:i}
;if(d)o.spanId=d;else delete o.spanId;if(e.name&&e.name!==(e.row.label||e.row.title)){o.label=e.name;o.editedLabel=true}return o};const f=l||s(o)==="00:00"?"24:00":s(o);const p=[{date:c,
row:u(0,s(r),f)}];if(l)p.push({date:$(c,1),row:u(1,"00:00",s(o))});return p}const q=()=>{const e=new Set;return u().slice().reverse().map(t=>{const n=!t.undoneAt&&!e.has(t.day)
;if(!t.undoneAt)e.add(t.day);return{...ne(t),canUndo:n}})};function L(){if(Vf||Yf)throw Error("浏览器里的记录已变化，请先刷新。");if(t)throw Error("正在保存，请稍候。")}async function N(e,n){t=true;try{await yo(e,h(n))
}finally{t=false}}function _(e,t){return Object.fromEntries(t.map(t=>[t,e.primary?.[t]||""]))}function R(e,t){if(!e.primary)e.primary={};for(const n of t){
const t=e.tasks.filter(e=>e.day===n&&!e.done&&!e.cancelled);const a=f(t,e.primary[n])||(e.flowVersion?null:t[0]);if(a)e.primary[n]=a.id;else delete e.primary[n]}}function P(e,t,n,a){return{
tasks:e.filter(e=>!!e.task).map(e=>ne(f(t.tasks,e.task.id))),primary:_(t,a),parts:e.flatMap(e=>e.parts.map(e=>({...ne(e),index:n(e.date).findIndex(t=>t.id===e.row.id)}))),
hadPlan:a.map(e=>[e,Array.isArray(S.days[e]?.plan)])}}function H(){const e=new Map;function t(t){if(!e.has(t)){const n=se(t);n.plan=n.plan||[];e.set(t,n)}return e.get(t)}return{remove({date:e,row:n}){
const a=t(e);a.plan=a.plan.filter(e=>e.id!==n.id)},insert({date:e,row:n,index:a}){const s=t(e);if(s.plan.some(e=>e.id===n.id))throw Error("有安排已改变，请刷新核对。");s.plan.splice(a??s.plan.length,0,ne(n))},
rows(t){return e.get(t)?.plan||Lc(t)},batch(t=[]){const n=new Map(t);return[...e].map(([e,t])=>{if(n.get(e)===false&&!t.plan.length)delete t.plan;return["days",e,t]})}}}
const z=e=>(e.outing?.route||[]).map(e=>[e.id,e.scene]);const B=e=>[e.name,[...e.owners].sort(),e.sources.map(e=>[e.taskId,e.day,e.placeId]).sort()];function F(e,t,n){
const a=new Set((t.requirements||[]).filter(e=>n.has(e.taskId)).map(e=>e.id));const s=t.checked.filter(e=>a.has(e)),i=t.skipped.filter(e=>a.has(e))
;const r=(t.outing?.decisions||[]).filter(e=>a.has(e.id));const o=e.inventory(t).all,c=[];for(const n of new Set([...r.map(e=>e.id),...s,...i])){const a=o.get(n),s=e.decision(t,n);if(a)c.push({id:n,
basis:B(a),...s?{mode:s.mode,scene:s.scene}:{}})}return{scene:t.scene,tripCount:S.meta.tripHistory?.trips?.length||0,checked:s,skipped:i,route:z(t),items:c}}function J(e,t,a,s){const i=s.marks
;if(!i||t.trip||Y()!==s.day||t.scene!==i.scene||(S.meta.tripHistory?.trips?.length||0)!==i.tripCount||!n(i.route||[],z(t)))return a;const r=new Set(e.items(t).map(e=>e.id))
;const o=e.inventory(a).all,c=new Set;for(const s of i.items||[]){const{id:i,basis:r,mode:l,scene:d}=s,u=o.get(i)
;if(!u||!n(r,B(u))||e.decision(t,i)||t.checked.includes(i)||t.skipped.includes(i))continue;if(l){a=e.update(a,"decision",{id:i,mode:l,scene:d});if(e.decision(a,i)?.mode!==l)continue}c.add(i)}
const l=new Set(e.items(a).map(e=>e.id));for(const e of["checked","skipped"]){
for(const t of i[e])if((!i.items||c.has(t))&&!r.has(t)&&l.has(t)&&!a.checked.includes(t)&&!a.skipped.includes(t))a[e].push(t)}return a}function U(e,t,a,s=false){const i=Zf.model,r=i.current()
;const o=(r.requirements||[]).filter(e=>t.has(e.taskId)&&e.used);if(!s){a.used=ne(o);if(!r.trip)a.marks=F(i,r,t)}else if(a.used?.length){r.requirements=[...r.requirements||[],...ne(a.used)]}
let c=i.syncPlans(r,ne(e.tasks));if(s)c=J(i,r,c,a);if(!n(c.trip?.bag,r.trip?.bag))throw Error("随身物品有变化，请重新核对。");return["meta",Kf,c]}async function W(t){L();const n=e.get(t)
;if(!n||n.review!==JSON.stringify(t))throw Error("请重新预览后再确认。");const{moves:a,ctx:s}=n,i=s.day;if(t.errors.length)throw Error(t.errors[0]);if(!t.changed)throw Error("还没有需要更改的安排。");C(t,n)
;const r=new Date;const o=a.filter(e=>e.out.changed),c=$(i,1);const l=[i,c,$(i,2)];const f=ne(S.meta.planning||{tasks:[]}),p=H();const m=o.map(e=>({...e,parts:e.x?.slot?.parts||[]}))
;const h=P(m,f,Lc,l);h.neighbours=h.parts.flatMap(e=>Lc(e.date).filter(t=>t.id!==e.row.id&&Jr(t,e.row)).map(t=>({date:e.date,row:ne(t)})));const y={id:te(),day:i,at:r.toISOString(),rows:ne(t.rows),
fixed:ne(t.fixed),before:h};const g=new Set(o.filter(e=>e.mode==="tomorrow"&&e.task).map(e=>e.task.id));for(const e of h.parts)p.remove(e);const v=o.map(e=>({...e,parts:T(e,i)}))
;for(const e of v)for(const t of e.parts)p.insert(t);const w=p.batch();if(g.size){for(const e of f.tasks){if(!g.has(e.id))continue;(f.moves??=[]).push({id:e.id,title:e.title,from:i,to:c,
at:r.getTime(),adjustmentId:y.id});e.day=c;if(f.home?.selected===e.id){y.selected=ne(f.home);delete f.home.selected}}R(f,[i,c]);w.push(["meta","planning",f],U(f,g,y))}y.after=P(v,f,p.rows,l)
;delete y.after.hadPlan;const b={...S.meta.reflows,records:u().slice(),original:{...S.meta.reflows?.original}};if(!b.original[i]){b.original[i]={at:y.at,
parts:s.spans.filter(e=>e.a<1440&&e.b>0).flatMap(e=>ne(e.slot.parts)),tasks:ne(d().filter(e=>e.day===i))}}b.records.push(y);w.push(["meta","reflows",b]);await N(w,i);e.delete(t);return ne(y)}
async function K(e){L();const t=u(),a=t.findIndex(t=>t.id===e),s=t[a];if(!s||s.undoneAt||t.some((e,t)=>t>a&&e.day===s.day&&!e.undoneAt))throw Error("请先撤销这一天最近的一次调整。");const i={...S.meta.reflows,
records:t.slice()},r={...s},{before:o,after:l,day:d}=r;i.records[a]=r;const p=()=>{throw Error("相关任务或时段已修改，已保留新的内容，不能直接撤销。")};const h=new Set(l.tasks.map(e=>e.id))
;const y=new Set([...l.parts,...o.parts].map(e=>e.row.id));const g=S.meta.timer;if(g&&(h.has(g.taskId)||y.has(g.planId)))throw Error("相关任务还在计时，请先停止计时。");const w=ne(S.meta.planning||{tasks:[]})
;for(const e of l.tasks){const t=f(w.tasks,e.id);if(!t||!n({...e,versions:null},{...t,versions:null}))p()}const b=new Map(l.parts.map(e=>[c(e.date,e.row.id),e.row]));for(const e of m(d)){
for(const t of Lc(e)){if(!y.has(t.id)&&!h.has(t.taskId))continue;const a=c(e,t.id);if(!n(t,b.get(a)))p();b.delete(a)}}if(b.size)p();const k=H();for(const e of l.parts)k.remove(e)
;for(const e of o.parts){for(const t of k.rows(e.date)){if(v(t)&&Jr(e.row,t)&&!(o.neighbours||[]).some(a=>a.date===e.date&&n(t,a.row)))p()}}
for(const e of o.parts.slice().sort((e,t)=>e.index-t.index))k.insert(e);const x=k.batch(o.hadPlan),I=new Set;for(const e of o.tasks){const t=f(w.tasks,e.id);if(t.day===e.day)continue;I.add(e.id)
;t.day=e.day}if(I.size){w.moves=(w.moves||[]).filter(t=>t.adjustmentId!==e);for(const e of[d,$(d,1)]){if(l.primary[e]===o.primary[e])continue;if((w.primary[e]||"")!==l.primary[e])p()
;if(o.primary[e])w.primary[e]=o.primary[e];else delete w.primary[e]}if(r.selected&&w.home?.key===r.selected.key&&!w.home.selected)w.home.selected=r.selected.selected
;x.push(["meta","planning",w],U(w,I,r,true))}r.undoneAt=(new Date).toISOString();x.push(["meta","reflows",i]);await N(x,d);return ne(r)}return{info:k,preview:j,apply:W,undo:K,history:q,occupies:v,
checkMove:E,checkRestore:D}})();const Xf=(()=>{const e="stream20-plan-drafts",t={day:Y(),part:"pool",edit:null,busy:false,mini:"",stopped:"",lastDay:Y()};const n=(()=>{try{
return JSON.parse(vt.getItem(e))||{}}catch{return{}}})();document.addEventListener("stream20:loaded",()=>Object.assign(n,Le.inputs[e]||{}));const a=()=>{try{vt.setItem(e,JSON.stringify(n))}catch{
me("草稿仅在本页保留，请及时保存。")}};const s=(e,t)=>e.find(e=>e.id===t);const i=()=>({version:1,sources:[],rules:[],tasks:[],primary:{},directions:[],focuses:[],moves:[],...S.meta.planning});const r=()=>Zf.model
;const o=(e,t=i())=>t.tasks.filter(t=>t.day===e);const c=_c;const l=(e,t)=>s(o(e,t).filter(c),t.primary[e])||o(e,t).find(c);const d=e=>e===Y()?"今天":e===$(Y(),1)?"明天":e===$(Y(),-1)?"昨天":X(e)
;const u=(e,t)=>t.placeId?r().place(e,t.placeId):null;const f=(e,t)=>t.placeId&&!r().enabled(e.places).some(e=>e.id===t.placeId);const p=(e,t)=>(u(e,t)?.name||t.placeName||"原地点")+(u(e,t)?"已停用":"已删除")
;const m=(e,t)=>[e.when,u(t,e)?.name||e.placeName].filter(Boolean).map(F).join(" · ")
;const h=e=>'<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="'+e+'"/></svg>'
;const y=h("M4 12h16M12 4v16"),g=h("m9 6 6 6-6 6"),v=h("m6 9 6 6 6-6"),w=h("m4 12 5 5 11-11");const k=(e,t,n="",a="")=>'<button type="button" data-do="'+e+'" class="'+n+'" '+a+">"+t+"</button>"
;const x=e=>'<button type="submit" class="leaf-primary">'+e+"</button>";const I=(e,t,n)=>'<option value="'+F(e)+'"'+(e===n?" selected":"")+">"+F(t)+"</option>"
;const E=(e,t)=>'<section class="leaf" data-day="'+F(e)+'">'+t+"</section>";const D=(e,t)=>'<div class="leaf-head"><h1>'+e+"</h1>"+t+"</div>"
;const O=(e,t,n,a="",s=200)=>"<label>"+t+'<input name="'+e+'" maxlength="'+s+'" autocomplete="off" placeholder="'+F(n)+'" value="'+F(a)+'"></label>';const M=e=>'<p class="leaf-note">'+e+"</p>"
;const j=(e,t,n,a)=>"<label>"+t+'<textarea maxlength="480" rows="2" name="'+e+'" placeholder="'+F(n)+'">'+F(a)+"</textarea></label>";function C(){if(Vf||Yf)throw Error("记录已变动或无法读取。请先刷新，草稿会保留。")}
async function T(e,t=[],n=true,a=[],s=[]){C();const i=[["meta","planning",e],...t];if(n)i.push(["meta",Kf,r().syncPlans(r().current(),e.tasks)]);await yo(i,a,s)}function q(e){
return[Y(),e.trip?.id||"room",e.scene,e.trip?.stop||0].join("/")}const L=()=>t.part==="week"?"week:"+t.day:t.day;const N=()=>n[L()];const _=()=>t.edit||N()?.id||"";function R(e){t.day=e;t.part="daily"
;t.edit=null;render(true)}function P(e){const t=Object.fromEntries(new FormData(e));if(e.id==="plan-form"){n[e.dataset.day]={id:e.dataset.edit,fields:t,
details:!e.querySelector(".leaf-details").hidden,timing:!e.querySelector(".leaf-timing").hidden}}else{const a="week:"+e.dataset.day;n[a]={...n[a],[e.id]:t}}a()}function H(e){return o(e).length>0}
function z(e,t,n){const a=s(t.tasks,n),i=N()?.id===n?N():null,o=r().current();const c=a&&zc(a);const u={title:"",...a,items:a?r().itemText(o,a):"",slot:c?.id||"",start:c?.start||"",end:c?.end||"",
cat:c?.cat||Tc(),flex:c?.flex===true?"flex":"fixed",...i?.fields};const m=Pc(e,n),h=!!(i?.details||!i&&a&&(a.first||a.criteria||a.items?.length||a.placeId||a.mini||a.when||a.focusId))
;const y=!!(i?.timing||!i&&c);const w=r().enabled(o.places);const b=f(o,u);const E=t.focuses.filter(t=>t.week===Z(e)||t.id===u.focusId);const D=a?"编辑这件事":!l(e,t)?d(e)+"，你最想完成什么？":"还想做些什么？"
;const C=c?"时序 · "+c.start+" – "+c.end:"安排具体时间"
;return'<form id="plan-form" data-day="'+e+'" data-edit="'+F(n)+'">'+'<div class="leaf-scroll"><h2 class="leaf-question">'+D+"</h2>"+'<textarea name="title" aria-label="计划内容" required rows="2" maxlength="240" enterkeyhint="done" placeholder="写下一件想完成的事">'+F(u.title)+"</textarea>"+(u.focusId?M("本周重点　"+F(s(t.focuses,u.focusId)?.title)):"")+k("details","第一步、地点与准备"+v,"leaf-fold",'aria-expanded="'+h+'"')+'<div class="leaf-details" '+(h?"":"hidden")+">"+j("first","坐下来，第一步做什么？","从一个看得见的动作开始",u.first)+j("mini","只有 10 分钟时","先做哪一小部分？",u.mini)+j("criteria","怎样才算完成？","写下你想看到的结果",u.criteria)+O("when","准备什么时候开始？","比如，午饭后",u.when)+'<label>在哪里做？<select name="placeId">'+I("",b?"不限定地点（当天各处）":"不限定地点",u.placeId)+w.map(e=>I(e.id,e.name,u.placeId)).join("")+(b?I(u.placeId,p(o,u)+" · 暂不关联",u.placeId):"")+"</select></label>"+(b?'<p class="leaf-missing" id="location-note">保留原地点时，物品不会加入出门清单。选好新地点后点「保存计划」。</p>':"")+O("items","需要带上什么？","用顿号分开，加入对应的出门清单",u.items,480)+(E.length?'<label>关联本周重点<select name="focusId">'+I("","独立安排",u.focusId)+E.map(e=>I(e.id,e.title,u.focusId)).join("")+"</select></label>":"")+"</div>"+k("timing",C+v,"leaf-fold",'aria-expanded="'+y+'"')+'<div class="leaf-timing" '+(y?"":"hidden")+">"+'<label>关联已有时序<select name="slot">'+I("","自行填写",u.slot)+m.map(e=>I(e.id,X(e.date)+" "+e.start+"–"+e.end+" "+e.label,u.slot)).join("")+"</select></label>"+'<div class="leaf-pair"><label>开始'+oo('name="start"',"开始时间",u.start,true)+"</label><label>结束"+oo('name="end"',"结束时间",u.end,true)+"</label></div>"+'<div class="leaf-pair"><label>时序分类<select name="cat">'+vo(u.cat)+"</select></label>"+'<label>重新安排时<select name="flex">'+I("fixed","固定安排",u.flex)+I("flex","可以调整",u.flex)+"</select></label></div>"+M("结束早于开始时跨午夜。凌晨 4 点前开始的安排记在次日凌晨。")+k("unslot","清除时间关联","leaf-plain")+"</div>"+'<p class="leaf-error" role="alert"></p></div>'+'<div class="leaf-foot">'+(n==="new"&&!H(e)?k("week","本周重点"+g):k("discard","取消编辑"))+x("保存计划")+"</div></form>"
}function J(e,t){const n=i(),a=s(n.focuses,e.focusId),o=s(n.directions,a?.directionId);const c=zc(e),l=Fc(e),d=r().itemText(t,e)
;const u=[m(e,t),c?'<a href="#tl?date='+F(c.date)+'">'+F(c.start)+" – "+F(c.end)+"</a>":"",l.elapsedMs?"已投入 "+Jc(l):"",l.running?"计时中":""].filter(Boolean)
;return(u.length?M(u.join("　")):"")+(d?M("带上　"+F(d)):"")+(a?k("week","本周 · "+F(a.title)+g,"leaf-trace",'data-focus="'+F(a.id)+'" title="'+F(o?.title)+'"'):"")}function U(e,t,n,a,s){
const r=!c(e),o=sl.resolve(e);const l=!r&&f(s,e);const d=l?'<p class="leaf-missing">'+F(p(s,e))+(e.items?.length?"，物品暂未加入出门清单。":"。")+"</p>"+k("relink","重新选择地点"+g,"leaf-direct"):""
;const u=r?e.cancelled?k("restore","恢复计划"):k("done","撤销完成"):(t?"":k("main","设为最重要"))+k("done","标记完成")+(e.day<=Y()?k("move","移到明天"):"")+(e.day!==Y()?k("toToday","移到今天"):"")+(n>0?k("up","上移"):"")+(n<a-1?k("down","下移"):"")+k("cancelTask","取消计划")
;return'<article data-task="'+F(e.id)+'" class="leaf-task '+(t?"prime":"")+'">'+(t&&i().primary[e.day]===e.id?'<div class="leaf-kicker">最重要的一件事</div>':"")+'<div class="leaf-title">'+k("edit",F(e.title),"leaf-name")+(t?'<span class="leaf-edit" aria-hidden="true">编辑</span>':"")+"</div>"+(c(e)&&Gc(e.id)?re.inPlan(e):t&&o.step!==e.title?'<div class="leaf-first"><small>'+(o.source==="first"?"第一步":o.source==="running"?"正在做":"这次先做")+"</small>"+F(o.step)+"</div>":"")+(t||r||l?J(e,s):"")+d+'<div class="leaf-tools">'+(t&&e.day===Y()?k("focus","去行动"+g,"leaf-direct"):"")+(r?u:k("done","完成")+'<details class="leaf-ops"><summary>更多操作'+v+"</summary><div>"+u.replace(k("done","标记完成"),"")+"</div></details>")+"</div></article>"
}function W(e,t){const a=o(e,t),i=l(e,t),u=a.filter(e=>c(e)&&e!==i);const f=a.filter(e=>!c(e)),p=t.moves.filter(t=>t.from===e);const m=_()||(!a.length?"new":"");const h=m==="new"||s(a,m)
;const w=(t,a)=>k(a,d(t)+(t!==e&&n[t]?.fields?.title?'<span class="draft-dot" aria-label="有草稿"></span>':""),"",'aria-pressed="'+(e===t)+'"')
;const b='<button type="button" class="leaf-date" aria-label="选择计划日期" aria-haspopup="dialog" data-schedule="date" id="plan-date" value="'+e+'">'+X(e)+" · "+ee(e)+v+"</button>"
;const x=D(b,'<div class="leaf-tabs">'+w(Y(),"today")+w($(Y(),1),"tomorrow")+"</div>")
;const I=p.length?'<details class="leaf-moved"><summary>已改期 · '+p.length+" 件"+v+"</summary>"+p.map(e=>M(F(e.title)+" → "+X(e.to))).join("")+"</details>":""
;if(h)return E(e,x+z(e,t,m).replace('<p class="leaf-error"',(a.length?"":I)+'<p class="leaf-error"'));const O=r().current()
;return E(e,x+'<div class="leaf-scroll">'+(i?U(i,true,0,1,O):'<h2 class="leaf-question">'+d(e)+"的安排</h2>")+(u.length?"<h3>其他事情</h3>"+u.map((e,t)=>U(e,false,t,u.length,O)).join(""):"")+(f.length?"<h3>已完成与已取消</h3>"+f.map(e=>U(e,false,0,0,O)).join(""):"")+I+"</div>"+'<div class="leaf-foot">'+k("week","本周重点"+g)+k("new",y+"再写一件","leaf-primary")+"</div>")
}function Q(e,n){const a=N(),i=Z(e),r=n.directions.filter(e=>!e.paused),o=s(n.directions,t.dir);const c=a?.["direction-form"]||o||{},l=a?.["focus-form"]||{};const u=D("本周重点",k("daily","返回"+d(e)+g))
;const f=X(i)+" — "+X($(i,6));const p=n.focuses.filter(e=>e.week===i||e.id===t.trace);return E(e,u+'<div class="leaf-scroll leaf-week">'+M(f)+p.map(t=>{
const a=n.tasks.filter(e=>e.focusId===t.id),i=s(n.directions,t.directionId)
;return'<article data-week="'+F(t.id)+'">'+(i?M("方向　"+F(i.title)+(i.paused?" · 已暂停":"")):"")+"<h2>"+F(t.title)+"</h2>"+a.map(e=>M(X(e.day)+"　"+F(e.title)+(e.done?"　已完成":e.cancelled?"　已取消":""))).join("")+k("derive","写成"+d(e)+"的行动"+g,"leaf-direct")+"</article>"
}).join("")+'<form id="focus-form" data-day="'+e+'">'+O("title","这周希望推进什么？","写下一件具体的事",l.title)+(r.length?'<label>长期方向<select name="directionId">'+r.map(e=>I(e.id,e.title,l.directionId)).join("")+I("","暂不关联",l.directionId)+"</select></label>":"")+x("保存重点")+"</form><h3>长期方向</h3>"+n.directions.map(e=>'<article data-direction="'+F(e.id)+'">'+F(e.title)+(e.paused?"（已暂停）":"")+'<div class="leaf-tools">'+k("dirEdit","修改")+k("pause",e.paused?"恢复方向":"暂停方向")+"</div></article>").join("")+'<form id="direction-form" data-day="'+e+'">'+O("title",o?"修改长期方向":"未来想往哪里走？","可选，随时可以调整",c.title)+'<input type="hidden" name="directionKey" value="'+F(c.directionKey||c.id)+'">'+x(o?"保存修改":"添加方向")+"</form></div>")
}const ae=(()=>{const c=Yc,l={mode:"day",filter:"全部",section:"pool",pack:false};document.addEventListener("stream20:loaded",()=>{try{const e=sessionStorage.getItem(b("calendar-mode"))
;if(["day","month","weekView","axis","locations"].includes(e))l.mode=e}catch{}if(ke==="tl"&&l.mode!=="axis"&&!location.hash.includes("date="))xe=Y()})
;const d=(e,t,n="",a="",s="")=>'<button type="button" data-flow="'+e+'" data-key="'+F(n)+'" data-value="'+F(s)+'" class="'+a+'">'+F(t)+"</button>"
;const u=d,f=(e,t,n,a)=>u(e,t,n,"go",a),p=e=>e?"<p>"+F(String(e))+"</p>":"";const m=(e,t,n=false)=>t?"<details"+(n?" open":"")+"><summary>"+F(e)+"</summary>"+t+"</details>":""
;const h=(e,t)=>e.map(t).join("");const y=(e,t)=>h(e,e=>I(e.id,e.title||e.name,t))
;const g=(e,t,n="",a="text",s="")=>"<label>"+t+'<input name="'+e+'" type="'+a+'" value="'+F(String(n??""))+'" '+s+"></label>";const v=(e,t,n)=>"<label>"+t+'<select name="'+e+'">'+n+"</select></label>"
;const w=(e,t,n)=>'<label class="fx-check"><input type="checkbox" name="'+e+'" '+(n?"checked":"")+">"+F(t)+"</label>";const k=(e,t)=>'<div class="fx-pair">'+e+t+"</div>"
;const x=()=>r().enabled(r().current().places);const E=e=>e.places?.length?e.places:e.placeId?[e.placeId]:[]
;const D=e=>e.uncertain?"地点待定":E(e).map((t,n)=>s(x(),t)?.name||((e.placeName||"原地点").split(" / ")[n]||"地点")+"（请重选）").join(" / ")||"不限地点"
;const O=(e,t)=>t.trip?t.trip.phase==="arrived"?t.scene:"":e.here||"";const M=e=>r().itemText(r().current(),e);const j=e=>{const t=c.facts(null,c.linked([e]));return t.ms?zr(t.ms)+c.explain(t):"耗时未记录"
};const C=e=>{const t=c.phase(e);return t==="进行中"?"计时中":t==="待执行"?e.outcome||(Fc(e).elapsedMs?"已有投入":""):t};const q=e=>{const t=c.deadline(e)
;return t?.state==="尚未截止"&&t.limit-Date.now()<=36e5?"尚未截止 · 即将截止":t?.state}
;const L=e=>e?.due?(e.due===K(new Date)?"当天截止":e.due+" 截止")+(e.clock?" "+e.clock:"")+(c.outstanding(e)?" · "+(q(e)||"请核对日期"):""):""
;const N=(e,t)=>(e.state==="未开始"&&t.tasks.some(t=>t.source===e.id&&(t.started||t.done||Fc(t).elapsedMs))?"推进中":e.state)+(c.active(e)?c.scheduled(t,e.id)?" · 已安排":" · 待安排":"");const _=e=>Hc(e)
;const R=e=>(e.start<"04:00"?"次日凌晨 "+e.date+" ":"")+e.start+"–"+e.end+(e.flex?" 可调":" 固定")
;const P=e=>[e.next,Gc(e.id)?.note,...(e.continuations||[]).map(t=>t.note===e.title?"":t.note)].filter(Boolean).join(" · ");const H=e=>{const t=s(i().sources,e.source)
;return t?.due&&t.due<e.day?"晚于期限":""}
;const z=(e,t)=>[H(e),t.primary[e.day]===e.id?"重点":"",C(e),D(e),e.estimate?e.estimate+" 分钟":"",e.when,..._(e).map(R),e.source?s(t.sources,e.source)?.title===e.title?"":s(t.sources,e.source)?.title||"来源缺失":e.rule?"固定任务":"",L(s(t.sources,e.source))].filter(Boolean).join(" · ")
;function J(e,t,n=false){const a=_c(e)
;return'<article class="fx-row" data-step="'+F(e.id)+'"><div>'+u("detail",(n?X(e.day)+"　":"")+e.title,e.id,"fx-title")+p(z(e,t))+p(P(e))+(e.done||e.started||Fc(e).elapsedMs?p(j(e)):"")+"</div><div>"+(e.pending&&a?f("result","补结果",e.id):a&&e.id!==S.meta.timer?.taskId?u("start",e.day>Y()?"提前做":e.day<Y()?"今天继续":e.started?"继续":"开始",e.id,"fx-link"):"")+"</div></article>"
}function U(e,t,n="",a){
return'<article class="fx-row"><div>'+u("source",e.title,e.id,"fx-title")+p([N(e,t),L(e),a&&"下一步 "+X(a.day)+" "+a.title].filter(Boolean).join("　"))+"</div>"+(c.active(e)?"<div>"+f("arrange",n?"加入":"安排",e.id,n)+(!n?u("now","现在做",e.id):"")+"</div>":"")+"</article>"
}function W(e,t,n){const a=c.quota(t,e,n);return"目标 "+e.count+" · 已完成 "+a.done+" · 待执行 "+a.pending+" · 还需安排 "+a.allocate+" · 还需完成 "+a.remaining}
const Q=(e,t)=>e.rules.filter(e=>!e.paused&&e.start<=t&&(!e.until||e.until>=t));function ae(e,t,n){const a=e.mode==="budget"?e.estimate-Math.round(c.facts(n,t=>t.budget===e.id).ms/6e4):0
;return"<article>"+u("rule",e.title,e.id,"fx-title")+p(e.mode==="budget"?(a<0?"超出 ":"剩余 ")+Math.abs(a)+" 分钟 / "+e.estimate:e.mode==="quota"?W(e,t,n)+" · 偏好周"+e.days:He(e,n))+(e.mode==="budget"||e.start>n?"":u("assign","安排一次",e.id,"",n)+u("practice","现在做",e.id))+"</article>"
}function ie(){const e=i(),t=Y(),a=l.filter;const s=l.section!=="pool"?[]:e.sources.filter(t=>a==="全部"?!t.archived:a==="已归档"?t.archived:N(t,e).includes(a))
;const r=Object.keys(n).filter(e=>e.startsWith("fx/"));const o=["全部","待安排","推进中 · 待安排","已归档"];const d=l.section;const y='<div class="fx-tabs fx-sections">'+h(Object.entries({pool:"任务堆",rule:"固定任务",
goal:"长线方向"}),([e,t])=>'<button data-flow="section" data-section="'+e+'" data-key="'+e+'" aria-pressed="'+(e===d)+'" class="'+(e===d?"on":"")+'">'+t+"</button>")+"</div>";let g,v;if(d==="rule"){
g=h(e.rules.filter(e=>!e.until||e.until>=t),n=>n.paused?u("rule",n.title+" · 已暂停",n.id):ae(n,e,t))||p("还没有固定任务。可以先安排一件想坚持的事。");v=f("rule","＋ 新建重复规则")}else if(d==="goal"){g=h(e.directions,t=>{
const n=ce(e,t.id),a=c.linked(n),s=c.rows().filter(({row:n})=>a(n)||n.budget&&e.rules.some(e=>e.id===n.budget&&e.directionId===t.id)).map(e=>e.date).sort().at(-1)
;return"<article>"+u("goal",t.title,t.id,"fx-title")+p([t.stage,s?"最近投入 "+s:n.length?"已安排 · 暂无投入记录":"还没有安排"].filter(Boolean).join(" · "))+Te(e,t,n)+"</article>"})||p("从一个想靠近的方向开始，阶段目标可以以后补。")
;v=f("goal","＋ 添加方向")}else{const i=new Map;for(const n of e.tasks)if(n.source&&n.day>=t&&c.usable(n)&&(!i.has(n.source)||n.day<i.get(n.source).day))i.set(n.source,n)
;g=(r.length?m("待续写 · "+r.length,h(r,e=>u("draft",n[e].hint,e))):"")+'<div class="fx-tabs fx-filters">'+h(o,e=>u("filter",e,e,a===e?"on":""))+"</div>"+(h(s,t=>U(t,e,"",c.active(t)&&i.get(t.id)))||p(a==="全部"?"先收下一件事，日期可以以后再定。":"暂无匹配任务"))+m("近期安排",h(e.tasks.filter(e=>e.day>=t&&_c(e)).sort((e,t)=>e.day.localeCompare(t.day)).slice(0,10),t=>J(t,e,true)))+u("legacy","快速写日任务 · 旧草稿")
;v=f("editSource","＋ 收集任务")}
return'<section class="leaf fx fx-pool" data-panel="pool-'+d+(d==="pool"?"-"+a:"")+'"><div class="leaf-head"><h1>计划</h1>'+u("week","本周重点 ›")+"</div>"+y+'<div class="leaf-scroll">'+g+'</div><div class="leaf-foot">'+u("day","今日日计划",t)+v+"</div></section>"
}function ce(e,t){const n=e.sources.filter(e=>e.directionId===t);return t?e.tasks.filter(a=>a.directionId===t||n.some(e=>e.id===a.source)||e.focuses.some(e=>e.id===a.focusId&&e.directionId===t)):[]}
function de(e,t,n=Date.now()){const a=[];for(const e of[$(t,-1),t,$(t,1)])for(const s of Lc(e)){const i=Rc(e,s)
;if(s.id!==i.id||i.flex||c.end(i)<=n||c.belongs(e,i.start)>t||c.belongs(e,i.start)<t&&ue(i)>n||!Gf.occupies(s))continue;a.push(i)}a.sort((e,t)=>ue(e)-ue(t))
;const i=a.filter(e=>e===a[0]||ue(e)<c.end(a[0]));const r=i.map(t=>{const a=s(e.tasks,t.taskId)
;return'<div class="fx-remind">'+u("axis",(ue(t)<=n?"进行时段 ":"下一项 ")+R(t)+" · "+(a?a.title+" / "+D(a):t.label||"预留"),t.date,"",t.id)+"</div>"})
;return r.length>2?r[0]+m("另有 "+(r.length-1)+" 项时段重叠",r.slice(1).join("")):r.join("")}const ue=e=>Lr(e.date+"T"+e.start);function fe(e,t,n=false){
const a=e.sources.filter(e=>c.outstanding(e)&&e.due&&(n?e.due<=K(new Date)||e.clock&&c.belongs(e.due,e.clock)===t:e.due===t)).sort((e,t)=>c.deadline(e)?.limit-c.deadline(t)?.limit)
;const s=a.filter(e=>c.deadline(e)?.state==="已逾期").length;const i=a[0],r=a.length>1;const o="期限提醒 · "+a.length+" 件未交付";const l=a.filter(e=>e.due===K(new Date)&&c.deadline(e)?.state!=="已逾期").length
;const d=[s?"已逾期 "+s+" 件":"",l?"今日截止 "+l+" 件":""].filter(Boolean).join(" · ")
;const u=r?'<details data-risks="'+(n?"home":"tl-"+t)+'"><summary><strong>'+o+"</strong><span>"+d+"</span><small>"+F(i.title+" · "+L(i))+"</small></summary>":"<b>"+o+"</b>"
;return a.length?'<section class="fx fx-due">'+u+h(a,t=>'<div data-deadline="'+F(t.id)+'" data-state="'+F(c.deadline(t)?.state)+'">'+U(t,e)+"</div>")+(r?"</details>":"")+"</section>":""}
function he(e,t){const n=i(),a=l.mode,r=o(e,n).filter(e=>!e.cancelled),d=r.filter(c.usable)
;const y='<div class="fx-tabs">'+h([["month","月"],["weekView","周"],["day","日计划"],["axis","时间轴"],["locations","地点"]],([t,n])=>u(t,n,e,t===a?"on":""))+"</div>"
;const g='<div class="fx-actions">'+f("add","＋ 临时添加",e)+u("pick","从任务堆选",e)+"</div>";const v=e=>'<div class="fx fx-calendar">'+y+e+"</div>"
;if(a==="axis")return v(m("待排时间",h(d.filter(e=>!_(e).length),e=>u("slot",e.title,e.id))))+t(e);const w=c.facts(e),b=c.counts(r),I=b.group("已完成").length
;const O=r.reduce((e,t)=>e+_(t).reduce((e,t)=>e+t.minutes,0),0);const j=p("共 "+r.length+" 件 · 已完成 "+I+" · "+b.text+" · 实际 "+(w.ms?zr(w.ms):"未记录")+c.explain(w));if(a==="month"||a==="weekView"){
const t=a==="month",i=t?e.slice(0,8)+"01":Z(e),r=c.range(i,t?31:7).filter(n=>!t||n.slice(0,7)===e.slice(0,7));const d=h(r,a=>{
const s=o(a,n).filter(e=>!e.cancelled),i=n.sources.filter(e=>e.due===a&&c.active(e))
;const r=s.length+n.rules.filter(e=>c.occurrence(e,a)&&!n.tasks.some(t=>t.series===(e.series||e.id)&&t.origin===a)).length;const l=i.length?" 截止"+i.length:""
;return t?u("day",Number(a.slice(-2))+"\n"+(r?r+"件":"")+l,a,a===e?"on":""):"<section>"+u("day",X(a)+" "+ee(a)+" · "+r+" 件"+l,a,"fx-title")+u("pick","＋",a)+fe(n,a)+h(s,e=>J(e,n))+"</section>"})
;const f=c.facts(i,()=>true,r.at(-1));const y=p((t?"本月":"本周")+"实际 "+zr(f.ms)+c.explain(f))+k(u(a,"‹ 上一"+(t?"月":"周"),$(i,-1)),u(a,"下一"+(t?"月":"周")+" ›",$(r.at(-1),1)))
;const g=h(r,e=>h(n.sources.filter(t=>t.due===e),t=>u("source",X(e)+" 截止 · "+t.title,t.id))+h(o(e,n).filter(e=>!e.cancelled&&_(e).some(e=>!e.flex)),t=>u("detail",X(e)+" 固定 · "+t.title,t.id)))
;const w=s(n.sources,l.picking)
;return v((w&&!t?p("点日期旁的 ＋ 安排「"+w.title+"」")+u("cancelPick","取消选择"):"")+y+(t?'<div class="fx-grid" data-no-page-swipe>'+h([..."一二三四五六日"],e=>"<b>"+e+"</b>")+"<i></i>".repeat((V(i).getDay()+6)%7)+d+"</div>"+g:h(n.focuses.filter(e=>e.week===i),t=>u("focusDay","本周重点 · "+t.title,t.id,"",e))+h(Q(n,e).filter(e=>e.mode==="quota"),t=>ae(t,n,e))+d+m("待安排",h(n.sources.filter(e=>c.active(e)&&!c.scheduled(n,e.id)),t=>U(t,n,e)))))
}if(a==="locations"){const e=new Map;for(const t of r)for(const n of E(t).length?E(t):[t.uncertain?"?":""]){if(!e.has(n))e.set(n,[]);e.get(n).push(t)}
return v(j+g+h([...e],([e,t])=>"<h3>"+F(s(x(),e)?.name||D(t[0]))+"</h3>"+h(t,e=>J(e,n)+p([E(e).length>1?"任选一处":"",M(e),e.before,e.arrival].filter(Boolean).join(" · ")))))}
const C=b.group("待执行"),T=s(C,n.primary[e]),q=C.filter(e=>e!==T)
;const L=[["时间灵活",q.filter(e=>!_(e).length)],["已有时段",q.filter(e=>_(e).length)],...["进行中","已暂停","部分完成","待确认","待补结果","已搁置","已转后续","已完成","已撤下","已跳过"].map(t=>[t,t==="已撤下"||t==="已跳过"?o(e,n).filter(e=>e.cancelled&&c.phase(e)===t):b.group(t)])]
;const N=b.group("进行中"),R=N[0]||C.find(e=>_(e).some(e=>ue(e)<=Date.now()&&c.end(e)>Date.now()))||T||q[0];const P=[...new Set([R,T].filter(Boolean))]
;return v(g+h(P,e=>J(e,n))+de(n,e)+fe(n,e)+h(L,([e,t],a)=>{const s=t.filter(e=>!P.includes(e));return m(e+" · "+s.length,h(s,e=>J(e,n)),a<7)
})+m("当日统计 · 共 "+r.length+" 件",j+(O?p("已排时段 "+Tr(O)):""))+h(Q(n,e).filter(e=>["quota","budget"].includes(e.mode)),t=>ae(t,n,e))+m("以前未处理",h(n.tasks.filter(t=>t.day<e&&_c(t)),e=>J(e,n,true)))+m("改期记录",h(n.moves.filter(t=>t.from===e),e=>u("detail",e.title+" → "+e.to,e.id)))+u("weekView","查看这一周 ›",e))
}function ye(e,t){if(t.trip?.phase==="leave")return false;return!l.pack&&(!t.trip||t.trip.phase==="arrived"||!!S.meta.timer||l.action)}function ge(e,t){
const n=Y(),a=S.meta.timer,i=O(e,t),r=s(x(),i)?.name;const l=o(n,e).filter(_c),d=c.counts(l),y=s(l.filter(c.usable),e.primary[n]);const g=e=>!e.uncertain&&(!E(e).length||i&&E(e).includes(i))
;const v=e.choice?.day===n&&e.choice.place===i&&s(l.filter(e=>c.usable(e)&&g(e)),e.choice.id);const w=e=>_(e).find(e=>ue(e)<=Date.now()&&c.end(e)>Date.now());const b=e=>w(e)?0:e===y?1:E(e).length?2:3
;const k=Gf.info(),I=k.gap;const C=typeof I==="number"&&I>0&&I<30
;const T=l.filter(e=>g(e)&&!e.pending&&(!_(e).length||w(e)||e.started)).sort((e,t)=>b(e)-b(t)||(C?Number(!e.mini)-Number(!t.mini):0)||(w(e)?c.end(w(e)):Infinity)-(w(t)?c.end(w(t)):Infinity))
;const q=a?s(e.tasks,a.taskId):v||T[0];const L=q?.id||"",N=q&&P(q);const R=a?Y(new Date(a.startISO))!==n?"上个生活日仍在进行":"正在做":v?"已选行动":q?"建议做":"今天"
;const H=q?.title||a?.label||(a?ao(a.cat).name:"现在想做什么？");const B=e.tasks.filter(e=>e.day<n&&c.phase(e)==="待补结果");const U=de(e,n),W=fe(e,n,true);const V=d.group("待补结果")
;const $=!l.length&&o(n,e).some(e=>e.done);const Z=h(V.slice(0,1),t=>J(t,e))+m("其余待补结果 · "+(V.length-1),h(V.slice(1),t=>J(t,e)))
;const G=a?R:V.length?"本次行动已结束":$?"今日安排已完成":q&&c.phase(q)==="已暂停"?"已暂停":R;const X="<h3>"+G+"</h3>"+(a||!V.length&&!$?"<h1>"+F(H)+"</h1>":"")
;return re.entry()+'<section class="leaf fx action-page" data-panel="action-'+(a?"timer":V.length?"result":"ready")+'" data-active="'+F(L)+'"><div class="leaf-head">'+u("here",r||"确认当前位置")+u("pack",t.trip?t.trip.phase==="transit"?"确认到达 ›":"离开时核对 ›":"出门检查 ›")+"</div>"+'<div class="leaf-scroll">'+X+(a?'<a href="#tl" class="tl-elapsed">'+mc()+"</a>"+rc(a):Z)+W+U+oe(t)+(y&&y!==q?p("今日重点 · "+y.title+"　"+(g(y)?"":"到 "+D(y)+" 后做 ")+M(y)):"")+(e.choice&&!v?p("原选择已失效，按今天的地点重新推荐"):"")+(l.length?p(d.text):"")+(!a&&V.length&&q?"<h1>"+F(H)+"</h1>":"")+(q?p(C?"距下一项还有 "+I+" 分钟":"")+p(N||C&&q.mini||q.first||q.criteria)+p(z(q,e))+p(q.arrival)+(q.started&&Fc(q).elapsedMs?p("此前 · "+j(q)):"")+u("detail","查看与反馈",L)+(a?"":u("done","直接完成",L)+(q.mini?m("只有十分钟",p(q.mini)):"")+u("choose","换一件")):"")+(a?Z:"")+m("以前待补结果 · "+B.length,h(B,t=>J(t,e,true)))+h(Q(e,n).filter(e=>e.mode==="budget"),t=>ae(t,e,n))+m("此处可做",h(T.filter(e=>e!==q),t=>J(t,e)))+u("day","全部日任务",n)+u("free","只记实际")+u("pick","从任务堆选",n)+"</div>"+'<div class="leaf-foot">'+(a?(q?u("pause","暂停 · 被打断了",L):u("axis","时间轴",K(new Date)))+f("stop","结束计时",L):u("add","＋ 临时添加",n)+(V.length?f("result","填写执行结果",V[0].id):q?f("start",q.started?"继续行动":"开始行动",L):f("choose","选择行动")))+"</div></section>"
}let be,Se="",Ie,Ee;function De(e,t,s="",i="",r=""){Ie=S.meta.planning;Ee=[Y(),K(new Date)].join("/");Se=s?"fx/"+[s,i,r].join("/"):"";const o=n[Se]
;po('<form class="fx fx-form"><h2>'+F(e)+"</h2>"+t+'<p id="j-error" role="alert"></p><div class="fx-bottom">'+(s?f(s,"保存",i,r):"")+(o?u("discardFx","丢弃草稿"):"")+u("close","返回")+"</div></form>")
;be=co().querySelector(".fx-form");if(o)for(const e of be.elements)if(e.name&&e.name in o.fields){if(e.type==="checkbox")e.checked=o.fields[e.name];else e.value=o.fields[e.name]}co().scrollTop=0
;be.onsubmit=e=>{e.preventDefault();if(s)be.querySelector('[data-flow="'+s+'"]')?.click()};be.oninput=()=>{if(Se){
const t=Object.fromEntries([...be.elements].filter(e=>e.name).map(e=>[e.name,e.type==="checkbox"?e.checked:e.value]));n[Se]={fields:t,hint:e+" "+(t.title||""),stamp:Ie?._t||0};a()}
if(be.querySelector(".fx-preview")){const e=be.querySelector(".fx-preview");try{e.textContent=He(Pe(Oe()),Oe().start)}catch(t){e.textContent=t.message}}}}
const Oe=()=>Object.fromEntries(new FormData(be));const Me=e=>g("day","执行日",e,"date")
;const Ae=(e={})=>k(g("startTime","开始",e.start,"time"),g("endTime","结束",e.end,"time"))+w("fixed","固定时段",e.id&&e.flex!==true);function je(e,t,n=false){const a=E(e)
;return g("estimate","预计分钟",e.estimate,"number",'min="1"')+m("地点 · "+D(e),p("可多选，任选一处。留空为不限地点。")+w("uncertain","暂未确定",e.uncertain)+h(x(),e=>w("p-"+e.id,e.name,a.includes(e.id)))+h(a.filter(e=>!s(x(),e)),t=>w("p-"+t,D(e),true)),!!a.length)+g("items","物品用顿号分隔，消耗品如 水×2",M(e))+g("before","出门前",e.before)+g("arrival","到达后",e.arrival)+g("when","时间提示",e.when)+g("first","第一步",e.first)+g("mini","只有十分钟",e.mini)+g("criteria","怎样算完成",e.criteria)+v("focusId","本周重点",I("","暂不关联",e.focusId)+y(t.focuses,e.focusId))+(n?v("directionId","长线方向",I("","独立任务",e.directionId)+y(t.directions,e.directionId)):"")
}function Ce(e,t){for(const n of["estimate","when","first","mini","criteria","before","arrival","focusId"])e[n]=t[n]?.trim()||"";const n=Object.keys(t).filter(e=>e.startsWith("p-")).map(e=>e.slice(2))
;if(t.uncertain&&n.length)throw Error("地点待定时请取消指定地点");e.places=n;e.placeId=n[0]||"";e.uncertain=!!t.uncertain;e.placeName=n.map((t,n)=>s(x(),t)?.name||e.placeName?.split(" / ")[n]||"原地点").join(" / ")
;if(t.items!==M(e))e.items=t.items}function Te(e,t,n){if(!t.id)return"";const a=new Set(e.rules.filter(e=>e.directionId===t.id&&e.mode==="budget").map(e=>e.id))
;const s=c.linked(n),i=e=>s(e)||a.has(e.budget);const r=c.facts(null,i);const o=Z(Y()),l=$(o,6);const d=c.facts(o,i,l),f=c.range(o,7);const y=f.map(e=>{const t=n.filter(t=>t.day===e&&!t.cancelled)
;const a=t.reduce((e,t)=>e+(Number(t.estimate)||0),0);return{day:e,target:a,planned:!!t.length,ms:c.facts(e,i).ms}});const g=y.reduce((e,t)=>e+t.target,0),v=y.filter(e=>e.ms).length
;const w=y.filter(e=>e.planned&&!e.ms&&e.day<=Y()).length;const b=y.filter(e=>e.target>0&&e.ms>=e.target*6e4).length
;return'<section class="fx-invest" data-total-ms="'+r.ms+'" data-week-ms="'+d.ms+'">'+p("累计实际 "+zr(r.ms)+c.explain(r))+p("本周预计 "+g+" 分钟 · 实际 "+Math.floor(d.ms/6e4)+" 分钟"+c.explain(d))+p("有记录 "+v+" 天 · 达到预计 "+b+" 天 · 已安排无记录 "+w+" 天")+m("本周明细 · 投入不代表效果",h(y,e=>p(e.day+" · 预计 "+e.target+" 分钟 · "+(e.ms?zr(e.ms):"无记录")))+h(c.rows().filter(({row:e,date:t})=>i(e)&&c.belongs(t,e.start)>=o&&c.belongs(t,e.start)<=l),({date:e,row:t})=>u("actual",e+" "+Eo(t),t.id,"",e)))+"</section>"
}function qe(e,t,n,a,s,i){const r=t||a||s||{focusId:i}
;De(t?"修改这一次":a?"安排 · "+a.title:"添加日任务",g("title","本次行动",r.title||"","text",'maxlength="160"')+Me(t?.day||n)+(a?p(L(a)):"")+w("primary","当天最重要",t&&e.primary[n]===t.id)+(!t?m("同时排时间",Ae()):p("改期请使用「移到另一天」。时段在详情单独调整。"))+m("地点、物品与执行",je(r,e)),t?"saveTaskFx":s?"savePractice":"saveDay",t?.id||a?.id||s?.id||"",n)
;if(t)be.elements.day.readOnly=true}function Le(e,t={}){
De("收集任务",g("title","任务名称",t.title,"text",'maxlength="160"')+g("due","截止日（可选）",t.due,"date")+m("期限、准备与来源",g("clock","准确截止时刻",t.clock,"time")+g("start","起始日期",t.start,"date")+g("value","价值",t.value)+g("from","来源",t.from)+g("sub","子任务",t.sub)+je(t,e,true))+(t.id?w("propagate","同时更新仍沿用默认值的未开始安排"):m("安排参加",Me(Y())+Ae()+w("attend","同时创建出席安排"))),"saveSource",t.id)
}function Ne(e,t,n=false){const a=t.tasks.filter(t=>t.source===e.id).sort((e,t)=>Math.abs(V(e.day)-V(Y()))-Math.abs(V(t.day)-V(Y())));const s=c.facts(null,c.linked(a)),i=s.ms
;De(e.title,p(N(e,t)+"　"+L(e))+p([e.value,e.sub,e.criteria,D(e),M(e)].filter(Boolean).join(" · "))+p(i?zr(i)+c.explain(s):"耗时未记录")+(n?p("选择本次行动"):"")+h(a,e=>J(e,t,true))+(c.active(e)?f("arrange",a.length?"再安排一次":"安排到某天",e.id)+u("weekPick","在周视图选",e.id)+(n?u("extra","今天额外做一步",e.id):u("now","现在做",e.id))+m("整件任务",h(["已完成","搁置","已取消"],t=>u("closeSource",t==="已完成"?"完成整件":t==="搁置"?"搁置整件":"取消整件",e.id,"",t))):u("reopen","重新启用为待安排",e.id)+u("archive",e.archived?"取消归档":"归档",e.id))+u("editSource","修改来源",e.id))
}function _e(e){
return p("实际投入 · "+j(e))+p("原时段内 · "+c.compare(e).original+"　调整后时段内 · "+c.compare(e).current)+h(e.versions||[],(e,t)=>p((e.missing?"原定缺失，首次调整":t?"调整":"原定")+" · "+e.day+" "+e.title+" "+e.place+" "+(e.estimate?e.estimate+" 分钟 ":"")+(e.slots.map(e=>e.date+" "+e.start+"–"+e.end).join("、")||"未定时")+" / "+new Date(e.at).toLocaleString(undefined,{
timeZone:globalThis.StreamZone?.selected||undefined
})))+(!e.versions?p("旧记录缺少原定快照"):"")+h(c.rows().filter(t=>t.row.taskId===e.id),({date:e,row:t})=>u("actual",e+" "+Eo(t)+" "+(t.actualPlace||""),t.id,"",e))+h(e.resultLog||[],e=>p(e.day+" · "+e.outcome+" "+e.feedback+" "+e.next))
}function Re(e,t){const n=s(t.sources,e.source),a=_c(e),i=Fc(e).running
;De(e.title,p(e.day+" · "+z(e,t))+p([M(e),e.before,e.arrival,e.first,e.mini,e.criteria,e.feedback,P(e)].filter(Boolean).join(" · "))+(n?u("source","来源 · "+n.title,n.id):"")+(e.directionId?u("goal",[s(t.directions,e.directionId)?.title,e.stage].filter(Boolean).join(" · "),e.directionId):"")+(a?(i?f("stop","停止计时",e.id):f("start",e.started?"继续":"现在做",e.id)+u("done","完成这次",e.id)+u("result","记录结果",e.id))+u("edit","仅修改这次",e.id)+u("move","移到另一天",e.id)+u("primary",t.primary[e.day]===e.id?"取消重点":"设为重点",e.id):(e.forward?u("detail","已安排至 "+s(t.tasks,e.forward)?.day,e.forward):"")+u("undo","撤销结果 / 恢复",e.id))+m("计划时段 · "+_(e).length,h(_(e),t=>"<div>"+u("axis",R(t),t.date,"",t.id)+u("slot","调整",e.id,"",t.id)+u("unslot","撤下时段",e.id,"",t.id)+"</div>")+(a?u("slot","＋ 新增时段",e.id):""),true)+m("投入、调整与反馈",_e(e),true)+u("backfill","补记实际",e.id)+(e.rule?u("rule","修改后续规则",Q(t,e.day).find(t=>(t.series||t.id)===e.series)?.id||e.rule,"",e.day):m("任务堆与来源",u("link","关联或更换来源",e.id)+(!n?u("promote","加入任务堆并保留当天",e.id):"")))+(a&&(!Be(e)||e.rule||e.source)?u("withdraw",e.rule?"跳过本次":n?"撤下当天安排":"退回任务堆",e.id):"")+u("day","查看当天",e.day))
}function Pe(e){const t=t=>Math.max(1,Math.floor(+e[t]||1));const n=s(i().directions,e.directionId),a={};Ce(a,e);return{title:e.title.trim(),start:e.start,mode:e.mode,
days:e.days.replace(/[^1-7]/g,""),count:t("count"),period:t("period"),month:Math.min(31,t("month")),last:!!e.last,alt:e.alt.trim(),...a,directionId:n?.id||"",stage:n?.stage||""}}function He(e,t){
if(!le(t))return"请选择起始日";if(e.mode==="quota")return"每周 "+e.count+" 次，偏好日不自动占位";if(e.mode==="budget")return"每日额度，不产生待办"
;return c.range(t<e.start?e.start:t,190).filter(t=>c.occurrence(e,t)).slice(0,5).map(t=>X(t)+(e.mode==="cycle"?" "+c.occurrence(e,t):"")).join("、")||"暂无发生日期"}function ze(e={},t=Y()){
const n=e.start>t?e.start:t;De("固定任务",g("title","名称",e.title)+v("mode","发生方式",h(Object.entries({work:"工作日",daily:"每天",days:"指定星期",quota:"每周次数",cycle:"周期周",month:"每月",budget:"每日自由额度"
}),([t,n])=>I(t,n,e.mode)))+g("start","起始日 · 修改从这天起生效",n,"date")+g("estimate","分钟",e.estimate,"number")+g("items","所需物品",M(e))+v("directionId","长线方向与阶段目标",I("","独立任务",e.directionId)+h(i().directions,t=>I(t.id,[t.title,t.stage].filter(Boolean).join(" · "),e.directionId)))+m("默认地点 · "+D(e),p("可多选，留空为不限地点。")+w("uncertain","暂未确定",e.uncertain)+h(x(),t=>w("p-"+t.id,t.name,E(e).includes(t.id))),!!E(e).length)+g("days","星期 / 偏好日（1 到 7）",e.days||"357")+m("次数、周期与月底",g("count","每周次数",e.count||3,"number")+g("period","每隔几周",e.period||2,"number")+g("alt","起始周及周期周的内容",e.alt)+g("month","每月几号",e.month||1,"number")+w("last","日期不存在时改到月末，否则略过",e.last),!!e.id)+'<p class="fx-preview">'+F(He({
mode:"work",start:n,...e,paused:false},n))+"</p>"+(e.id?u("toggleRule",e.paused?"从今天恢复":"暂停规则",e.id):""),"saveRule",e.id)}
const Be=e=>e.started||e.done||!!e.outcome||!!Zc(e.id)||Fc(e).elapsedMs>0||Fc(e).running;async function Fe(e,t,n){const a=n.start;if(!le(a)||t&&a<Y())throw Error("修改后续请选今天或未来日期")
;if(n.estimate&&!(+n.estimate>0))throw Error("预计时长请填写正数");if(!n.title||["cycle","days"].includes(n.mode)&&!n.days||n.mode==="budget"&&!(+n.estimate>0))throw Error("请确认名称、星期或额度");const s={...n,id:te()}
;if(t?.until&&a>t.until)throw Error("此规则已有后续版本，请选择生效中的规则");if(t?.until)s.until=t.until;if(t){
const n=e.tasks.filter(e=>e.series===(t.series||t.id)&&e.origin>=a&&(Be(e)||e.exception||e.cancelled&&!e.withdrawn||e.day!==e.origin||_(e).length))
;const i=t.mode==="quota"&&s.mode==="quota"?"生效周已完成 "+c.quota(e,t,a).done+" 次，目标 "+t.count+" → "+s.count+"，不按天折算。":""
;if(!await Mr((s.paused?"暂停后续安排。":"")+i+"从 "+a+" 起调整。保留例外 "+(n.map(e=>e.origin+" "+e.title).join("、")||"无")+"。"+He(s,a)))return false;s.series=t.series||t.id;t.until=$(a,-1)
;for(const i of e.tasks.filter(e=>e.series===s.series&&e.origin>=a&&(e.rule===t.id||e.withdrawn==="规则变动"))){if(n.includes(i))continue;const e=c.occurrence(s,i.origin);if(!e){i.cancelled=true
;i.withdrawn="规则变动";continue}delete i.withdrawn;Object.assign(i,{cancelled:false,rule:s.id,title:e,estimate:s.estimate,items:s.items,places:s.places,placeId:s.placeId,placeName:s.placeName,
uncertain:s.uncertain,directionId:s.directionId,stage:s.stage})}}e.rules.push(s);c.generate(e,c.range(a,42));return true}async function Je(e,t,n=false){
if(n&&c.deadline(e)?.state==="已逾期"&&!await Mr("「"+e.title+"」已逾期，截止 "+e.due+" "+(e.clock||"")+"。继续补做？"))return false;return!e?.start||t>=e.start||await Mr("计划 "+t+" 早于起始 "+e.start+"。仍要继续？")}
async function Ue(e,t,n){if(!t.startTime&&!t.endTime)return[];const a=t.startTime,s=t.endTime,i=qc(e.day,a);if(!a||!s||a===s)throw Error("请填写完整且不同的起止时刻")
;if(a<"04:00"&&!await Mr(i+" "+a+" 次日凌晨，归入 "+e.day+" 日计划。确认？"))return null;const r=Bc(e,{start:a,end:s,id:n,append:!n,flex:!t.fixed}),o=new Set;for(const[t,n,a]of r)if(t==="days"){
const t=a.plan.filter(t=>t.taskId===e.id&&!Lc(n).some(e=>JSON.stringify(e)===JSON.stringify(t)))
;for(const e of t)for(const t of a.plan)if(t.id!==e.id&&Jr(e,t)&&Gf.occupies(t))o.add(n+" "+t.start+"–"+t.end+" "+t.label)}
if(o.size&&!await Mr(e.title+" 与下列时段重叠，仍保留两者？\n"+[...o].join("\n"),"保留重叠安排"))return null;return r}async function We(e,t,n="",a=false){if(Fc(e).running)throw Error("请先停止当前计时");const s=e=>{
let n=t.find(([t,n])=>t==="days"&&n===e);if(!n){n=["days",e,se(e)];t.push(n)}return n[2]};for(const t of _(e)){if(!n&&c.end(t)<=Date.now())continue
;if(a&&t.src!=="task")throw Error("独立预留不随行动移动，请取消保留钟点。");let i=!a&&t.src!=="task";if(!a&&!t.flex&&!i){const n=await Or({title:"如何处理固定约定？",body:t.date+" "+R(t)+" · "+e.title,
options:[["keep","保留为独立约定"],["remove","一并撤下这次专用时段","仅移除本次预约",true]]});if(!n)throw Error("已取消，原安排未变");i=n==="keep"}if(!t.flex&&a&&!await Mr("固定安排 "+R(t)+" 随任务移到 "+n+"？"))throw Error("未移动")
;for(const{row:r,date:o}of t.parts){const t=s(o);t.plan=t.plan.filter(e=>e.id!==r.id);if(i){const n={...r,detached:{taskId:e.id,at:Date.now(),date:o,start:r.start,end:r.end}};delete n.taskId
;t.plan.push(n)}else if(a){const t=$(n,Math.round((V(o)-V(e.day))/864e5)),a=s(t);const i=(a.plan||[]).filter(e=>Jr(r,e)&&Gf.occupies(e))
;if(i.length&&!await Mr(t+" "+e.title+" 与 "+i.map(e=>e.label+" "+e.start+"–"+e.end).join("、")+" 重叠，仍然移动？"))throw Error("未移动");(a.plan??=[]).push(r)}}}}async function Ke(e,t,n,a){
const i=e.tasks.filter(e=>e.source===t.id&&!e.cancelled&&!e.done&&!e.forward);const r=i.find(e=>Fc(e).running||e.pending);if(r)throw Error("请先"+(r.pending?"补填结果":"结束计时")+" · "+r.title+"，原安排未变")
;const o=n==="已完成"?"完成整件":n==="搁置"?"搁置整件":"取消整件";const l=i.length;if(l){const n=i.map(e=>e.day+" "+e.title+" · "+c.phase(e)+(Be(e)?" · "+j(e):"")).join("\n");const r=await Or({title:o+"？",
body:"「"+t.title+"」还有 "+l+" 项未完成。历史投入仍归原任务，已带物品不变。\n"+n,action:"请选择剩余工作的去向",options:[["independent","保留剩余工作","转为独立安排，之后仍可继续执行。"],["withdraw","撤下剩余安排","从日程移除，保留已有执行记录。",true]],preview:e=>{
const t=e==="independent";return{label:o+"，"+(t?"保留 "+l+" 项续做":"撤下 "+l+" 项"),message:i.map(e=>{const n=_(e).filter(e=>c.end(e)>Date.now())
;const a=t?Be(e)?"历史留在原任务，"+(e.day<Y()?Y():e.day)+" 独立续做":"原日转独立":"撤下，保留历史"
;return e.day+" "+e.title+" → "+a+n.map(e=>"\n"+R(e)+(t?" · 保留":e.src!=="task"?" · 保留独立约定":e.flex?" · 释放":" · 另选约定去向")).join("")}).join("\n")}}});if(!r)return false;const d=r==="independent"
;for(const t of i){if(!d){await We(t,a);t.cancelled=true;t.held=false;continue}if(!Be(t)){t.sourceLog=[...t.sourceLog||[],t.source];t.source="";t.sourceTitle="";t.held=false;continue}
const n=t.day<Y()?Y():t.day;const i=c.create(e,n,t,{title:t.next||t.title,source:"",sourceTitle:"",sourceLog:[t.source],continuations:[{id:t.id,created:true,note:t.feedback||t.title,at:Date.now()}]})
;t.forward=i.id;t.pending=false;t.held=false;if(e.primary[t.day]===t.id&&n===t.day)e.primary[n]=i.id;for(const e of _(t).filter(e=>e.date+"T"+e.start>K(new Date)+"T"+G(new Date)&&t.day===n)){
for(const{date:t,row:n}of e.parts){let e=a.find(([e,n])=>e==="days"&&n===t);if(!e){e=["days",t,se(t)];a.push(e)}const r=s(e[2].plan,n.id);if(r)r.taskId=i.id}}}
}else if(n!=="已完成"&&!await Mr("「"+t.title+"」没有未完成的安排，历史投入保留。",o,true))return false;t.state=n;delete t.derivedProgress;return true}async function Ve(e,t,n,a,i){
if(!le(n)||n===t.day)throw Error("请选择另一天");if(Be(t))throw Error("已执行，请安排剩余工作");if(t.rule&&s(e.rules,t.rule)?.mode!=="quota"&&e.tasks.some(e=>e.series===t.series&&e.day===n&&_c(e))){const e=await Or({
title:"目标日期已有这项活动",body:t.title+" · "+t.day+" → "+n,options:[["1","保留两次"],["2","只做目标日这次","跳过 "+t.day+" 的原安排",true]]});if(e==="2"){await We(t,a);t.cancelled=true;return true}if(e!=="1")return false}
const r=s(e.rules,t.rule);if(r?.mode==="quota"&&Z(t.day)!==Z(n)&&!await Mr("本周 "+W(r,e,t.day)+" → 待执行减一\n目标周 "+W(r,e,n)+" → 待执行加一。确认？"))return false;await We(t,a,n,i);e.moves.push({id:t.id,
title:t.title,from:t.day,to:n,at:Date.now()});if(e.primary[t.day]===t.id)delete e.primary[t.day];t.day=n;t.exception=true;return true}function Ye(e,t,n,a){if(!le(n))throw Error("请选择后续日期")
;const s=a||c.create(e,n,t,{source:t.source||"",sourceTitle:t.sourceTitle||"",series:t.series||"",rule:t.rule||"",instance:t.instance||"",title:t.next||t.title})
;if(s===t||!_c(s)||s.day!==n||n===t.day)throw Error("请核对后续日期");const i=t.next||t.feedback||Gc(t.id)?.note||t.title;(s.continuations??=[]).push({id:t.id,note:i,created:!a,at:Date.now()});t.forward=s.id
;t.pending=false;return s}async function $e(e,t){if(t.forward){const n=s(e.tasks,t.forward),a=n?.continuations?.find(e=>e.id===t.id);if(!a)throw Error("后续关系发生了变化")
;const i=Be(n)||n.updatedAt||_(n).length||n.continuations.length>1||e.primary[n.day]===n.id||n.forward;if(i&&!await Mr("后续已有修改、引用或投入，将保留「"+n.title+"」及其记录，仅撤销接续。"))return false
;n.continuations=n.continuations.filter(e=>e!==a);if(a.created&&!i){n.cancelled=true;n.withdrawn="撤销接续"}delete t.forward}const n=s(e.sources,t.source);if(n&&!c.active(n)){
if(!await Mr("来源已关闭，同时重新启用该来源？"))return false;n.state="推进中";n.archived=false}if(t.withdrawn==="规则变动")delete t.withdrawn
;if(t.versions?.some(e=>e.slots.length)&&!_(t).length&&!await Mr("仅恢复任务，不覆盖已有占用。可在详情重新排时间。"))return false;Object.assign(t,{done:false,cancelled:false,held:false,pending:false,completedAt:null,
outcome:"",actionEpoch:te(),exception:true});return true}const Ze=(e,t=[])=>[["meta","planning",e],["meta",Kf,r().syncPlans(r().current(),e.tasks)],...t];async function Ge(e,t,n=[]){
if(S.meta.timer?.taskId===t.id){fo();location.hash="home";return}const a=await rt();await Kc(t,false,{rows:Ze(e,n),unbound:true,actualPlace:a,afterCommit:()=>{l.pack=false;l.action=true
;location.hash="home"}})}function Xe(e){
De("这一步的结果",p(e.title+" · "+j(e))+(e.pending?p("实际时间已保存，可以稍后补填结果。"):"")+v("outcome","本次结果",I("","请选择本次进展","")+h(["完成了一部分","没有进展","今天稍后继续","暂时搁置","只保存时间","做完这一步",...e.source&&!e.rule?["整件任务也已完成"]:[]],e=>I(e,e,"")))+g("feedback","停在哪里 / 产生的效果",e.feedback)+g("next","下一步",e.next)+v("follow","接下来",I("","仅记录结果")+I("tomorrow","明天继续")+I("date","另日继续"))+g("later","接续日期",$(Y(),1),"date")+g("finishedDay","实际完成生活日",Y(),"date"),"saveResult",e.id)
;const t=be,{outcome:s,follow:i,later:r,finishedDay:o}=t.elements;const c=()=>{const e=["做完这一步","整件任务也已完成"].includes(s.value);const n=(e,t)=>{e.disabled=!t;e.parentElement.hidden=!t};n(o,e)
;n(i,!!s.value&&!e&&!["暂时搁置","只保存时间"].includes(s.value));n(r,!i.disabled&&i.value==="date");const a=t.querySelector("[data-flow=saveResult]");a.disabled=!s.value
;a.textContent=s.value==="整件任务也已完成"?"核对整件交付":"保存结果"};t.onchange=e=>{if(e.target===s){i.value="";if(n[Se]){n[Se].fields.follow="";a()}}c()};be.querySelector("[data-flow=close]").textContent="稍后再填";c()}
async function Qe(e,t,n,a){const i=e.tasks.filter(e=>e!==t&&e.day===n&&_c(e)&&(t.source&&t.source===e.source||t.series&&t.series===e.series));if(!i.length)return null;const r=await Or({
title:"选择后续 · "+n,options:[["","另做一步"],...i.map(e=>[e.id,"接到「"+e.title+"」",D(e)+" · "+j(e)])]});if(r===null)throw Error("未保存，可重新选择");return s(i,r)||null}async function et(d){
const{flow:y,key:v,value:k}=d.dataset,I=Y(),C=S.meta.planning,q=ne(i()),L=s(q.tasks,v),N=s(q.sources,v),P=s(q.rules,v);if(!co().open||!be?.isConnected){be=null;Se=""}
const H=be?.isConnected?Oe():{},z=[];let F;const W=()=>{if(co().open)fo();be=null;Se=""};if(y==="close"){if(Se&&n[Se]){W();render(true);me("已保留草稿，可在任务堆继续填写");return}return W()}if(y==="discardFx"){
if(!await Mr("尚未提交的内容将丢失。","丢弃草稿",true))return;delete n[Se];a();W();render(true);return}if(y==="draft"){const[,e,t,n]=v.split("/");const a={saveTaskFx:"edit",saveDay:t?"arrange":"add",
savePractice:"assign",saveSource:"editSource",saveRule:"rule",saveResult:"result",saveSlot:"slot",saveGoal:"goal",saveMove:"move",savePause:"pause"}[e];return et({dataset:{flow:a,key:a==="add"?n:t,
value:n}})}if(d.closest?.(".fx-form")&&Ie!==S.meta.planning)throw Error("记录已变更，请重新打开核对")
;if(d.closest?.(".fx-form")&&Ee!==[I,K(new Date)].join("/")&&!await Mr("已跨日，当前生活日 "+I+"，操作日期 "+(H.day||L?.day||I)+"。继续？"))return
;if(Se&&n[Se]?.stamp!==undefined&&n[Se].stamp!==(Ie?._t||0)&&y.startsWith("save")&&!await Mr("草稿保存后计划已变动，确认已核对最新记录？"))return;if(["month","weekView","day","axis","locations"].includes(y)){let e=v
;if(y==="axis"&&!k&&v===I&&l.mode!=="axis"&&!location.hash.includes("date="))e=K(new Date)
;if(y==="day"&&d.closest?.(".fx-tabs")&&l.mode==="axis"&&l.owner&&v===xe&&l.civil===xe)e=l.owner;else if(y==="day"&&l.mode==="axis"&&e===K(new Date)&&G(new Date)<"04:00")e=I
;if(y!=="weekView")l.picking="";l.mode=y;try{sessionStorage.setItem(b("calendar-mode"),y)}catch{}W();if(y==="axis"){const t=k&&s(Lc(e),k);if(t&&jr(t.start)<Co)mo.earlyDate=e;l.civil=e
;l.owner=t?s(q.tasks,t.taskId)?.day:null}if(ke!=="tl"){location.hash="tl?date="+e;return}if(xe!==e){xe=e;history.replaceState(null,"","#tl?date="+e)}render(true);B("#workspace").scrollTop=0
;if(y==="axis"&&k)requestAnimationFrame(()=>document.querySelector('[data-row="'+CSS.escape(k)+'"]')?.scrollIntoView({block:"center"}));return}if(y==="section"){l.section=v;render(true);return}
if(y==="filter"||y==="legacy"||y==="pool"||y==="week"){t.part=y==="legacy"?"daily":y==="week"?"week":"pool";if(y==="filter")l.filter=v;W();render(true);return}if(y==="pack"){l.pack=true;l.action=false
;W();return pe(false)}if(y==="newPlace"){const e=await Ar("新地点名称");if(!e?.trim())return;const t=r().copy(r().current());r().changePlace(t,"",e);await yo([["meta",Kf,t]]);return et({dataset:{
flow:"here"}})}if(y==="here")return De("确认当前位置",p("只记录已到达的位置。目的地和路线在出门检查中管理。")+h(x(),e=>u("locate",e.name,e.id))+u("locate","暂不确定")+u("newPlace","＋ 新地点")+u("pack","管理地点与路线"))
;if(y==="choose")return De("选择当前行动",h(o(I,q).filter(c.usable),e=>u("select",e.title+" · "+D(e),e.id))+u("add","临时添加",I));if(y==="free")return fc(Tc(),false);if(y==="source")return Ne(N,q)
;if(y==="editSource")return Le(q,N);if(y==="detail")return Re(L,q);if(y==="withdraw"&&Fc(L).running)throw Error("请先结束当前行动");if(y==="goal"){const e=s(q.directions,v)||{};const t=ce(q,v)
;return De("长线方向",h(Object.entries({title:"能力期待",why:"原因",change:"希望的变化",stage:"阶段目标",sub:"子任务",progress:"进展",effect:"推进效果",start:"起始日",end:"结束日"
}),([t,n])=>g(t,n,e[t],["start","end"].includes(t)?"date":"text"))+Te(q,e,t)+m("接下来要做",h(t.filter(c.usable),e=>J(e,q,true)))+m("最近实际做了",h(t.filter(Be),e=>J(e,q,true)))+m("产生的效果",h(t.filter(e=>e.feedback),e=>u("detail",e.day+" "+e.feedback,e.id)))+u("week","本周重点"),"saveGoal",v)
}if(y==="weekPick"){l.picking=v;return et({dataset:{flow:"weekView",key:I}})}if(y==="cancelPick"){l.picking="";render(true);return}if(y==="pick"&&l.picking&&l.mode==="weekView"&&ke==="tl"){
const e=l.picking;l.picking="";return qe(q,null,v,s(q.sources,e))}if(y==="pick")return De("加入 "+v,h(q.sources.filter(c.active),e=>U(e,q,v))+u("add","直接添加",v))
;if(y==="arrange"||y==="add"||y==="edit"||y==="focusDay"||y==="assign"){
if(y==="assign"&&P.mode!=="quota"&&q.tasks.some(e=>e.rule===v&&e.day===(k||I)&&_c(e)))return Re(q.tasks.find(e=>e.rule===v&&e.day===(k||I)&&_c(e)),q)
;return qe(q,y==="edit"?L:null,y==="add"?v:L?.day||k||I,N,P,y==="focusDay"?v:"")}if(y==="rule")return ze(P,k&&k>=I?k:I);if(y==="pause")return De("被打断了",g("note","回来时从哪里继续？"),"savePause",v)
;if(y==="result")return Xe(L);if(y==="stop")return Vc(e=>{W();render(true);if(e)Xe(s(i().tasks,e))});if(y==="actual")return tc("tl",c.rows().find(e=>e.row.id===v).row,k)
;if(y==="backfill")return tc("tl",{taskId:v,start:"09:00",end:"09:30",label:L.title},L.day);if(y==="slot")return De("安排时间 · "+L.day,Ae(s(_(L),k))+p("00:00–03:59 归入次日凌晨 "+$(L.day,1)),"saveSlot",v,k)
;if(y==="link")return De("关联来源",p("随此行动一起归属的投入 · "+j(L))+h(q.sources.filter(c.active),e=>u("bind",e.title,v,"",e.id))+u("bind","解除关联",v))
;if(y==="move")return De(Be(L)?"安排剩余工作":"移到另一天",p(L.title+" · "+_(L).map(R).join("、"))+Me($(I,1))+(Be(L)?g("next","下一步",L.next):w("keep","保留钟点，否则改为灵活",true)),"saveMove",v)
;if(y==="now"||y==="extra"||y==="practice"){if(N&&!c.active(N))throw Error("请先重新启用来源");if(N?.start&&I<N.start&&!await Je(N,I))return;const e=q.tasks.filter(e=>N?e.source===v:e.rule===v)
;const t=e.filter(e=>e.day===I&&_c(e));if(y==="now"&&e.length||y==="practice"&&t.length>1)return N?Ne(N,q,true):De("选择这一次",h(t,e=>J(e,q)));const n=y==="practice"?t[0]||c.create(q,I,{...P,id:""},{
rule:v,series:P.series||v,instance:te()}):c.create(q,I,N);if(y==="extra"){const e=await Ar("今天额外做哪一步？",N.title);if(!e?.trim())return;n.title=e.trim();n.custom=true}return Ge(q,n)}if(y==="start"){
if(L.pending)return Xe(L);if(!await Je(s(q.sources,L.source),I,L.day===I))return;if(L.day>I){const e=await Or({title:"提前做「"+L.title+"」？",body:"原排 "+L.day,
options:[["1","移动到今天","原日期不再安排"],["2","今天额外做一步","保留原安排"]]});if(e==="1"){if(!await Ve(q,L,I,z,false))return;if(L.cancelled){await T(q,z);W();render(true);return}
}else if(e==="2")return Ge(q,c.create(q,I,L,{source:L.source||"",rule:L.rule||"",series:L.series||"",instance:te()}));else return}else if(L.day<I){const e=await Qe(q,L,I);await We(L,z)
;return Ge(q,Ye(q,L,I,e),z)}return Ge(q,L,z)}if(y==="savePause"){const e=tl(L);e.note=H.note;return al(e,()=>{delete n[Se];a();W();render(true)})}switch(y){case"saveGoal":{
if(!H.title.trim())throw Error("请写下方向");if(v)Object.assign(s(q.directions,v),H);else q.directions.push({...H,id:te()});break}case"locate":if(tt())throw Error("出行中请通过到达或改道确认位置");q.here=v
;delete q.choice;break;case"select":q.choice={id:v,day:I,place:O(q,r().current())};break;case"saveSource":{
if(!H.title.trim()||H.clock&&(!H.due||!/^([01]\d|2[0-3]):[0-5]\d$/.test(H.clock)))throw Error("请填写标题，有具体时刻还需截止日");const e=ne(N),t=N||{id:te(),state:"未开始"}
;for(const e of["title","due","clock","start","from","directionId","value","sub"])t[e]=H[e].trim();Ce(t,H);if(!N)q.sources.unshift(t)
;const n=q.tasks.filter(e=>e.source===v&&v&&!Be(e)&&_c(e)&&e.day>=I);if(H.propagate&&n.length&&!await Mr("核对以下未开始步骤，将分别更新仍沿用的地点和物品："+n.map(e=>e.day+e.title).join("、")))return;for(const a of n){
if(!a.custom&&a.title===e.title)a.title=t.title;if(!H.propagate)continue
;if(!a.inherited?.placeOverride&&JSON.stringify(E(a))===JSON.stringify(E(e))&&!!a.uncertain===!!e.uncertain)for(const e of["places","placeId","placeName","uncertain"])a[e]=ne(t[e])
;if(!a.inherited?.itemOverride&&M(a)===M(e))a.items=ne(t.items)}if(H.attend){if(!H.startTime||!H.endTime)throw Error("请填写出席时段");if(!await Je(t,H.day))return;F=c.create(q,H.day,t);const e=await Ue(F,{
...H,fixed:true});if(!e)return;z.push(...e)}if(!N&&l.filter==="已归档")l.filter="全部";break}case"saveDay":case"savePractice":case"saveTaskFx":{if(H.estimate&&+H.estimate<1)throw Error("预计时长请填写正数")
;if(!H.title.trim()||!le(H.day))throw Error("请填写行动和日期");if(!await Je(N||s(q.sources,L?.source),H.day))return;F=L||c.create(q,H.day,N||(P?{...P,id:""}:{}),{title:H.title.trim(),...P?{rule:v,
series:P.series||v,instance:te()}:{}});if(L&&L.day!==H.day)throw Error("日期已改变");const e=D(F),t=M(F);Ce(F,H);F.inherited={placeOverride:!!F.inherited?.placeOverride||e!==D(F),
itemOverride:!!F.inherited?.itemOverride||t!==M(F)};F.title=H.title.trim();F.updatedAt=Date.now();F.custom=F.title!==s(q.sources,F.source)?.title;if(L)L.exception=true
;if(H.primary)q.primary[H.day]=F.id;else if(q.primary[H.day]===F.id)delete q.primary[H.day];const n=await Ue(F,H);if(!n)return;z.push(...n);break}case"saveRule":if(!await Fe(q,P,Pe(H)))return;break
;case"toggleRule":if(!await Fe(q,P,{...P,start:I,paused:!P.paused}))return;break;case"saveSlot":{if(!H.startTime)throw Error("请填写时刻");const e=await Ue(L,H,k);if(!e)return;z.push(...e);L.exception=true
;break}case"unslot":if(!await Mr(L.title+" · "+R(s(_(L),k)),"撤下时段",true))return;z.push(...Bc(L,{removeId:k}));break;case"primary":
if(q.primary[L.day]===v)delete q.primary[L.day];else q.primary[L.day]=v;break;case"saveMove":{if(!await Je(s(q.sources,L.source),H.day))return;if(Be(L)){await We(L,z);L.next=H.next
;F=Ye(q,L,H.day,await Qe(q,L,H.day))}else{if(!await Ve(q,L,H.day,z,H.keep))return;F=L}break}case"done":case"saveResult":{if(Fc(L).running||!_c(L))throw Error("请先停止计时或恢复行动")
;const e=y==="done"?"做完这一步":H.outcome;if(!e)throw Error("请先选择本次结果");L.pending=false;L.outcome=e;L.feedback=H.feedback??L.feedback??"";L.next=H.next??L.next??"";(L.resultLog??=[]).push({day:I,
outcome:e,feedback:L.feedback,next:L.next,id:te()});const t=s(q.sources,L.source);if(c.active(t)&&["完成了一部分","做完这一步"].includes(e)){t.state="推进中";delete t.derivedProgress}
if(["做完这一步","整件任务也已完成"].includes(e)){L.done=true;L.completedAt=Date.now();L.finishedDay=H.finishedDay||I;if(L.finishedDay>I)throw Error("不能补登未来完成");await We(L,z)
;if(e==="整件任务也已完成"&&!await Ke(q,t,"已完成",z))return}else if(e==="暂时搁置"){L.held=true;await We(L,z)}else if(H.follow){const e=H.follow==="tomorrow"?$(I,1):H.later;if(!await Je(t,e))return;await We(L,z)
;F=Ye(q,L,e,await Qe(q,L,e))}break}case"withdraw":case"promote":if(!L.source&&!L.rule){const e={id:te(),title:L.title,state:Be(L)?"推进中":"未开始",places:E(L),placeId:L.placeId||"",
placeName:L.placeName||"",items:ne(L.items)};q.sources.unshift(e);L.source=e.id}if(y==="withdraw"){if(!await Mr(L.day+" "+L.title+" 将退出日程，历史投入保留。","撤下这一步",true))return;await We(L,z);L.cancelled=true
;L.exception=true}break;case"bind":(L.sourceLog??=[]).push(L.source||"");L.source=k;break;case"undo":if(!await $e(q,L))return;break;case"closeSource":if(!await Ke(q,N,k,z))return;break;case"archive":
N.archived=!N.archived;break;case"reopen":N.archived=false;N.state="推进中";break;default:throw Error("操作已失效")}if(q.choice){const e=s(q.tasks,q.choice.id)
;if(!e||!c.usable(e)||e.day!==q.choice.day||q.choice.day!==I||q.choice.place!==O(q,r().current()))delete q.choice}if(L&&!_c(L)&&q.primary[L.day]===v)delete q.primary[L.day]
;if(C!==S.meta.planning||I!==Y())throw Error("记录或日期已变，请重新核对");await T(q,z,true,[],Se?[[e,Se]]:[]);if(Se)delete n[Se];W();render(true);if(y==="saveResult")me("已保存执行结果")
;if(y==="closeSource")me("整件任务"+k+"，历史投入已保留");if(F&&F.day!==xe||F&&ke==="plan")De("已安排到 "+F.day,p(F.title)+f("day","查看当天",F.day))}function tt(){return r().current().trip}
document.addEventListener("click",e=>{const t=e.target.closest("[data-flow]");if(!t)return;e.preventDefault();we(async()=>{try{await et(t)}catch(e){if(co().open)go(e.message);else me(e.message)}})})
;let nt,at;async function st(){if(!ve||document.hidden)return;window.dispatchEvent(new Event("stream:minute"))
;if(t.busy||mo.busy||co().open||Dr||document.body.classList.contains("page-sliding"))return;const e=Y(),n=i(),a=n.rules.length?ne(n):n
;if(a.rules.length&&c.generate(a,[...c.range(e,14),...ke==="tl"?c.range(Z(xe),7):[]])){await we(async()=>{await T(a);render(true)})}const s=Math.floor(Date.now()/6e4)
;const r=[e,K(new Date),sc(S.meta.timer),...a.sources.filter(e=>e.due&&c.outstanding(e)).map(q)].join("/")
;if(document.activeElement?.matches("input,textarea,select")||document.body.classList.contains("page-sliding"))return
;if((at!==undefined&&at!==r||nt!==undefined&&nt!==s&&(ke==="home"&&B(".fx.action-page")||ke==="tl"&&l.mode==="day"))&&["home","plan","tl"].includes(ke))render(true);at=r;nt=s}
document.addEventListener("stream20:loaded",()=>setTimeout(st,0));let it="";document.addEventListener("stream20:render",()=>{if(ke==="tl"&&it!==xe&&ve){it=xe;setTimeout(st,40)}})
;document.addEventListener("visibilitychange",st);window.addEventListener("pageshow",st);window.addEventListener("focus",st);document.addEventListener("resume",st);setInterval(()=>{
if(document.hidden||!ve)return;const e=new Date;if(nt!==Math.floor(+e/6e4)||at?.includes("已到截止时间")&&e.getSeconds()>0)st()},1e3);async function rt(){const e=s(x(),O(i(),r().current()))?.name
;if(!e)return"";const t=await Or({title:"本次实际地点",body:"不改变计划地点",options:[[e,e],["","本次留空"]]});if(t===null)throw Error("没有启动计时");return t}function ot(e,t,n,a){const s=e==="tl",r=i(),o=c.belongs(t,a)
;const l=h(r.tasks.filter(e=>s||_c(e)),e=>I(e.id,e.day+" · "+e.title,n.taskId))
;return'<p id="tl-owner"></p><label>归属<select id="tl-link">'+I("",s?"只记实际":"只留时间",n.taskId)+(!s&&!n.id?I("new","新增并安排（备注作标题）"):"")+l+"</select></label>"+(s?'<label>对应时段<select id="tl-part"></select></label><label>实际地点<input id="tl-place" value="'+F(n.actualPlace||"")+'"></label>'+'<label>计入额度<select id="tl-budget">'+I("","不扣减")+y(r.rules.filter(e=>e.mode==="budget"),n.budget)+"</select></label>":"")
}function ct(){const{date:e,row:t,kind:n}=mo.editor;const a=()=>{const a=B("#tl-start").value,r=c.belongs(e,a),o=s(i().tasks,B("#tl-link").value)
;B("#tl-owner").textContent=e+" "+a+" · "+(a<"04:00"?"次日凌晨 · ":"")+"归入 "+r+" 日计划";if(n==="tl"){const e=o?_(o):Pc(r).filter(e=>!e.taskId)
;B("#tl-part").innerHTML=I("","不指定")+h(e,e=>I(e.id,e.date+" "+R(e)+" "+e.label,e.parts.some(e=>e.row.id===t.planId)?e.id:""))
;if(t.planId&&!B("#tl-part").value&&t.taskId===o?.id)B("#tl-part").insertAdjacentHTML("beforeend",I(t.planId,"保留旧关联",t.planId))}};B("#tl-link").onchange=a;B("#tl-start").onchange=a;a()}
async function lt(e,t){const{date:n,row:a,kind:r}=t,o=ne(i()),d=B("#tl-link").value,u=c.belongs(n,e.start);if(t.base!==S.meta.planning)throw Error("计划已改变，请重新核对")
;if(t.opened!==Y()+" "+K(new Date)&&!await Mr("已跨日，仍保存至 "+n+" "+e.start+"？"))return false;if(r==="tl"){const t=B("#tl-part").value
;if((a.taskId||"")!==d||(a.planId||"")!==t)e.linkLog=[...a.linkLog||[],{taskId:a.taskId||"",planId:a.planId||"",at:Date.now()}];delete e.taskId;delete e.planId;if(d)e.taskId=d;if(t)e.planId=t
;e.actualPlace=B("#tl-place").value.trim();e.budget=B("#tl-budget").value;return}if(!d&&!a.taskId)return;if(!d){delete e.taskId;e.src="manual";return}const f=d==="new"?c.create(o,u,{},{title:e.label
}):s(o.tasks,d);if(!_c(f)||f.day!==u)throw Error("请选择 "+u+" 的有效日任务");if(a.taskId&&a.taskId!==d)throw Error("请先解除原关联再改绑");const p=Bc(f,{...e,id:a.id||"",append:!a.taskId,label:e.label||f.title},true)
;l.owner=u;l.civil=n;return ac([],Ze(o,p))}return Object.assign(l,{detail:e=>Re(e,i()),legacy:(e,t)=>et({dataset:{flow:e,key:t}}),links:ot,bindLinks:ct,linkValue:lt,actualPlace:rt,
otherDay:e=>Re(e,i()),pool:ie,calendar:he,deadlines:fe,home:ge,showHome:ye,button:d,ensure:st})})();function ie(){if(t.part==="pool")return ae.pool();const e=i()
;return t.part==="week"?Q(t.day,e):W(t.day,e).replace('<div class="leaf-tabs">','<div class="leaf-tabs">'+ae.button("pool","任务堆"))}const re=(()=>{
const e="stream20-interrupt-draft",n="stream20-quick-draft",a="stream20-flow-draft";let l="",d="";const u=()=>{const e=S.meta.reflows?.records?.at(-1);return[e?.id,e?.undoneAt].join("/")}
;function f(){try{if(D.flow){l||=te();const e=JSON.stringify({...D.flow,owner:l,revision:u()});vt.setItem(a,e)}else{if(m(a)?.owner===l)vt.removeItem(a);l="";d=""}}catch{me("浏览器无法保存日程草稿，请在关闭前核对。")}}
function p(){d="";try{const e=m(a);if(e?.day===Y()&&e.edits&&typeof e.edits==="object"){l=e.owner||te();if(e.revision===u()){const t=new Map(Gf.info().tasks.map(e=>[e.id,e]))
;const n=Object.entries(e.edits).filter(([e,n])=>{const a=t.get(e);return a&&n.original===JSON.stringify([a.title,a.start,a.end])})
;d=n.length<Object.keys(e.edits).length?"有事项已变动，只恢复了仍匹配的输入。请重新核对。":"已找回上次的输入，请重新预览。";return{day:e.day,until:e.until,edits:Object.fromEntries(n)}}d="上次预览后日程已经更新。请按当前安排重新选择。"}}catch{
d="上次的日程草稿未能读取。原计划未受影响。"}return{day:Y(),until:"",edits:{}}}const m=e=>{try{return JSON.parse(vt.getItem(e)||"null")}catch{return null}};function y(e,t){try{
t?vt.setItem(e,JSON.stringify(t)):vt.removeItem(e)}catch{me("浏览器不能保存草稿，请先保存再关闭。")}}const w=h("M3 11a9 9 0 1 1 3.1 7.6M3 4v7h7");const b=h("M4 12h16m-6-6 6 6-6 6");const x=h("m15 5-7 7 7 7")
;const E=m(e);const D={panel:E?.taskId?"pause":"",pause:E,minutes:null,quick:m(n)||{},current:null,place:null,custom:false,summary:false,flow:null,preview:null,editStep:false,autofocus:false}
;document.addEventListener("stream20:loaded",()=>{D.pause=m(e);D.panel=D.pause?.taskId?"pause":"";D.quick=m(n)||{}});const O=()=>s(i().tasks,D.pause?.taskId)
;const j=()=>ke==="home"&&document.body.dataset.space!=="nature";const L=(e,t,n="",a="")=>k(e,t,n,a);const N=(e,t,n="")=>L(e,t,"leaf-primary",n);const _=()=>L("restart",w+"重新开始","restart-link")
;const R=e=>{const t=Jc(Fc(e));return t?"此前已投入 "+t:""};const P=e=>sl.resolve(e).step;const H=e=>'<p class="return-words">'+F(P(e))+"</p>";const z=e=>{
const t="<span>"+(sl.resolve(e).source==="chosen"?"这次先做":"上次停在这里")+"</span>"+F(P(e));return e.day>Y()?'<div class="find-resume">'+t+"</div>":L("findResume",t+g,"find-resume")};function J(e){
const t=Zc(e.id);if(!t||!t.note||Gc(e.id))return"";return'<details class="previous-words"><summary>查看上次的说明'+v+"</summary><p>"+F(t.note)+"</p>"+L("editResume","修改说明")+"</details>"}
function U(e,t,n,a,s){const i=zc(e),r=R(e),o=sl.resolve(e).source==="chosen";const c=(e,t)=>t?"<div><b>"+e+"</b><span>"+F(t)+"</span></div>":""
;return _()+'<section class="leaf action-page rejoin-page" data-active="'+F(e.id)+'">'+n+'<div class="leaf-scroll">'+oe(s)+'<div class="leaf-caption"><span>'+(o?"这次先做":t.note?"上次停在这里":"上次的行动")+"</span>"+a+"</div>"+'<h1 class="return-title">'+F(e.title)+"</h1>"+H(e,t)+'<div class="return-facts">'+(r?'<a href="#tl?date='+K(new Date(t.at))+'">'+r+g+"</a>":"")+"</div>"+'<details class="original-task"><summary>原计划与完成标准'+v+"</summary>"+(o?c("上次说明",t.note):"")+c("目标",e.title)+c("第一步",e.first)+c("完成标准",e.criteria)+c("最小行动",e.mini)+c("时机",e.when)+c("计划时段",i&&X(i.date)+"　"+i.start+" – "+i.end)+L("finishTask","已经完成")+"</details>"+'</div><div class="leaf-foot">'+L("editResume",t.note?"修改说明":"补一句话")+N("resumeTask","接着做"+b)+"</div></section>"
}function W(e){const t=B("#restart-error");if(!t)return me(e);t.textContent=e;if(D.panel==="compare"||D.panel==="history")t.setAttribute("tabindex","-1")}function V(e,t=false){D.panel=e;D.autofocus=t
;render(true);if(e&&e!=="flow")B(".leaf-scroll")?.scrollTo({top:0,behavior:"instant"});if(t)$()}function $(){const e=B("#pause-note")||B("#quick-step")||B("#quick-title")||B("#own-minutes")
;if(!e||!j())return;e.focus({preventScroll:true});if(e.type!=="number")e.setSelectionRange?.(e.value.length,e.value.length);D.autofocus=false}function Z(e,t,n="",a="",s="restartBack"){
const i=L(s,x+(s==="pauseCancel"?"取消":s==="restartBack"?"今天":"返回"),"restart-back")
;return'<section class="leaf action-page restart-page" id="restart-page" data-panel="'+D.panel+'">'+'<div class="leaf-head">'+i+"<h1>"+e+"</h1>"+(a||"<i></i>")+"</div>"+'<div class="leaf-scroll">'+t+'</div><p id="restart-error" role="alert"></p>'+(n?'<div class="leaf-foot">'+n+"</div>":"")+"</section>"
}function Q(){const e=D.pause,t=O();const n=Ot.pendingPause()?.id===e.id;const a=!t||!c(t)||!n&&!e.edit&&e.timerStart&&e.timerStart!==S.meta.timer?.startISO;const s=!!e.timerStart&&!e.edit
;const i='<label class="pause-question" for="pause-note">回来先接着做什么？</label>'+'<textarea id="pause-note" maxlength="1200" rows="4" spellcheck="false" placeholder="可以只写几个字">'+F(e.note||"")+"</textarea>"
;const r=n?"已找回中断草稿。请到「我的记录」核对 "+G(e.at)+" 的中断时刻，再保存说明。":a?"这件事或计时已变动。文字已保留，可复制后返回今天。":e.edit?"上次停在 "+X(K(new Date(e.at)))+" "+G(e.at):s?"按 "+G(e.at)+" 停表，填写的时间不计入任务。":"保留这句话，不增加计时记录。"
;const o=!e.note?.trim()
;return Z(e.edit?"修改说明":"被打断了",'<p class="pause-task">'+F(t?.title||e.display||"原任务")+"</p>"+i+M(r),n?N("pauseSave","核对中断时间"):a?L("pauseCancel","返回今天")+N("copyPause","选中文字"):'<span class="pause-moment">'+(s?G(e.at)+"　停在这里":"")+"</span>"+N("pauseEmpty","先停下",!o||e.edit?"hidden":"")+N("pauseSave",e.edit?"保存修改":s?"保存并停下":"保存说明",o&&!e.edit?"hidden":""),"","pauseCancel")
}function ee(){if(D.pause&&Ot.pendingPause()?.id===D.pause.id){D.autofocus=false;V("");return}if(m(e)?.id===D.pause?.id)y(e,null);D.pause=null;D.autofocus=false;t.stopped="";t.mini="";V("")}
function ae(t,n){const a=Ot.pendingPause();if(a){D.pause={...a};V("pause",true);return}if(!t||!c(t))throw Error("请选择一件未完成的事。");D.pause={...tl(t,n),display:t.title};y(e,D.pause);V("pause",true)}
async function se(){const t=D.pause;if(!t)return;const n=B("#pause-note")?.value??t.note;t.note=n;y(e,t);if(Ot.pendingPause()?.id===t.id){location.hash="records";return}C();await al({...t,
note:n.trim()},ee)}const ie=e=>D.place??(e.trip?.phase==="arrived"?e.scene:e.trip?"":i().here||"");function re(e,t=Gf.info()){const n=new Set(t.fixed.filter(e=>!e.active&&e.taskId).map(e=>e.taskId))
;const a=i(),s=Y(),r=ie(e);const l=e=>{const t=Gc(e.id);return(t?.note?32:t?12:0)+(e.id===a.primary[s]?16:0)+(e.placeId&&e.placeId===r?4:0)+(D.minutes<=15&&e.mini?2:0)}
;return o(s,a).filter(e=>c(e)&&!e.pending&&!e.uncertain&&!n.has(e.id)&&(!e.placeId||e.placeId===r||e.places?.includes(r))).sort((e,t)=>l(t)-l(e)||String(Gc(t.id)?.at||"").localeCompare(Gc(e.id)?.at||""))
}function ce(e){const t=ie(e)
;return'<label class="leaf-picker restart-place">'+F(r().place(e,t)?.name||"选地点")+v+'<select id="restart-place" aria-label="我现在的位置">'+I("","不限地点",t)+r().enabled(e.places).map(e=>I(e.id,e.name,t)).join("")+"</select></label>"
}const le=e=>e>=60?Math.floor(e/60)+" 小时"+(e%60?" "+e%60+" 分钟":""):e+" 分钟"
;const ue=()=>'<label for="quick-title" class="start-question">接下来想做什么？</label>'+'<textarea id="quick-title" rows="2" maxlength="240" enterkeyhint="done" placeholder="写下一件事">'+F(D.quick.title||"")+"</textarea>"
;const fe=()=>L("replan","调整接下来的安排"+g,"schedule-link")+L("rest","去看溪流");function pe(e){const t=Gf.info(),n=t.gap,a=t.next;const s=re(e,t).length>0
;const i='<div class="room"><div class="room-now"><span>现在</span><time>'+F(t.now)+"</time></div>"+(a?'<div class="next-fixed"><span>'+(n===0?"正在进行":"下一项固定安排")+"</span><b>"+F(a.start)+"　"+F(a.title)+"</b></div>":"")+"</div>"
;const r=a&&n!=null&&n>0?'<p class="open-gap">在这之前，还有 <b>'+le(n)+"</b></p>":M(n===0?"目前有固定安排，请按实际情况选择。":"还没有明确的下一项固定安排。")
;const l=e=>'<button type="button" data-minutes="'+e+'" '+(n>0&&e>n?"disabled":"")+">"+e+" <small>分钟</small></button>"
;const d='<div class="choices">'+[5,10,15,30,60].map(l).join("")+L("custom","自定义","",'aria-expanded="'+D.custom+'"')+"</div>"
;const u=D.custom?'<div class="own-minutes"><label><input id="own-minutes" type="number" inputmode="numeric" step="1" min="1" max="1440" placeholder="实际可用分钟" aria-label="实际可用分钟" value="'+F(D.own||"")+'"></label>'+L("useOwn","选好了"+g)+"</div>":""
;let f=i+(s?r+"<h2>现在可以拿出多长时间？</h2>"+d+u:(a?r:"")+(o(Y()).some(t=>c(t)&&t.placeId&&ie(e)&&t.placeId!==ie(e))?M("这里暂时没有匹配的行动，可以切换地点。"):"")+ue())
;if(s)f+='<div class="fresh-links">'+L("writeQuick","直接写一件事"+g)+(S.meta.reflows?.records?.length?L("history","调整记录"):"")+"</div>";else f+='<div class="fresh-links">'+L("replan","调整安排"+g)+(S.meta.reflows?.records?.length?L("history","调整记录"):"")+"</div>"
;return Z("重新开始",f,s?fe():L("rest","去看溪流")+N("quickStart","开始行动"+b),ce(e))}function he(e){if(!Number.isInteger(e)||e<1||e>1440)throw Error("请填入实际可用的分钟数。");const t=Gf.info()
;if(t.gap>0&&e>t.gap)throw Error("离下一项固定安排只有 "+t.gap+" 分钟，请缩短这一次。");D.minutes=e;D.day=t.day;D.fixedAtPick=t.next?.id;D.gapAtPick=t.gap;D.editStep=false;D.current=re(r().current(),t)[0]?.id
;V(D.current?"offer":"write",!D.current)}function ye(e,t){const a=m(n)||{};if(e){const n=a.drafts??={};if(t==null)delete n[e.id];else n[e.id]={version:D.editBasis,text:t}
}else if(t==null)delete a.title;else a.title=t;delete a.steps;y(n,a);D.quick=a}const ge=e=>sl.resolve(e,{minutes:D.minutes});function be(e){const t=re(e),n=s(t,D.current)
;if(!n||D.panel==="write")return Z("重新开始",ue(),L("rest","去看溪流")+N("quickStart","开始行动"+b),"","chooseAgain");const{step:a,source:i}=ge(n),o=Gc(n.id),c=i==="running"
;const l=D.editStep&&!c,d=D.quick.drafts?.[n.id];const u=l&&d?.version===sl.draftBasis(n)?d.text:a;const f=l?"写下眼前这一步":{mini:"可以先做这一小步",chosen:"这次先做",previous:"上次的行动",resume:"上次停在这里",
scheduled:"这次的安排",running:"正在做"}[i]||"现在可以从这里开始"
;const p='<div class="offer-time">这次拿出 <b>'+D.minutes+" 分钟</b>"+L("chooseAgain","修改")+"</div>"+'<p class="leaf-kicker">'+f+"</p>"+(l?'<textarea id="quick-step" maxlength="480" aria-label="这次先做" rows="3">'+F(u)+"</textarea>":'<h2 class="offer-step">'+F(u)+"</h2>")+(u!==n.title?M("所属计划　"+F(n.title)):"")+(n.placeId?M("地点　"+F(r().place(e,n.placeId)?.name||n.placeName)):"")+(!l?'<div class="fresh-links">'+(c?"":L("shrink","再缩小一点"+g))+L("rest","去看溪流")+"</div>":"")
;const m=l?L("keepOriginal","返回原行动")+N("shrink","保留这一步"):L("another","换一件")+N("quickStart",(c?"回到计时":o?"接着做":"开始行动")+b);return Z("重新开始",p,m,ce(e),"chooseAgain")}async function xe(){C()
;const e=r().current(),n=ne(i()),a=Y();const o=!!B("#quick-title");const c=B("#quick-title")?.value.trim();let l=s(n.tasks,D.current);if(o){if(!c)throw Error("写下一件现在想做的事。");l={id:te(),day:a,title:c,
placeId:"",first:"",mini:"",criteria:"",when:"",items:[],createdAt:Date.now(),done:false,cancelled:false};n.tasks.push(l);de(n,a)}else{if(!l||!s(re(e),l.id))throw Error("今天的安排有变化，请返回重新选择。")
;const t=Gf.info();if(t.day!==D.day||t.next?.id!==D.fixedAtPick||t.gap===0&&D.gapAtPick!==0)throw Error("已进入新的时段，请返回重新选择时间。")
;if(t.next&&t.gap>0&&t.gap<D.minutes)throw Error("现在离下一项安排还有 "+t.gap+" 分钟，请重新选时间。")}if(D.editStep&&!o)throw Error("请先保留或返回原行动。");const d=o?c:ge(l).step;n.home={key:q(e),selected:l.id,show:true,
viaRestart:true,step:d};const u=[["meta","planning",n]];const f=()=>{ye(o?null:l,null);D.current=null;t.mini="";t.stopped="";V("")};if(Fc(l).running){await yo(u);f()}else await Kc(l,false,{rows:u,
afterCommit:f,label:d,step:d})}function Se(e){
return e.fixed.length?'<h3>保持不变</h3><div class="fixed-times">'+e.fixed.map(e=>"<div><time>"+F(e.start+"–"+e.end)+"</time><span>"+F(e.title)+"</span><small>"+F(e.why||"固定")+"</small></div>").join("")+"</div>":""
}function Ie(e){if(e.errors?.length)return F(e.errors[0]);if(e.available==null)return"由你决定最晚安排到几点。睡眠、用餐和路程请另留时间。";return"这段时间里，日程空白合计 "+le(e.available)+"。只安排你选的事。"}function Ee(){
const e=D.flow,t=Gf.info(e.until);const n=t.tasks.map(t=>{const n=e.edits[t.id]||{},a=n.mode||"keep";const s=t.start?t.start+"–"+t.end+" · "+t.minutes+" 分钟":"未排时间"
;return'<article data-flow="'+F(t.id)+'" data-original="'+F(JSON.stringify([t.title,t.start,t.end]))+'"><div class="flow-line">'+"<div><strong>"+F(t.title)+"</strong><p>"+(t.primary?"重点　":"")+F(s)+"</p></div>"+'<select name="mode" aria-label="'+F(t.title)+' 的安排">'+I("keep","保留原样",a)+I("fit","调整时间",a)+(t.taskId?I("hold","暂时搁置",a):"")+I("tomorrow","移到明天",a)+"</select></div>"+'<div class="flow-fields" '+(a==="fit"?"":"hidden")+">"+'<div class="leaf-pair"><label>本次分钟数<input inputmode="numeric" type="number" min="1" max="1440" name="minutes" placeholder="手动填写" value="'+F(n.minutes??(t.minutes||""))+'"></label>'+'<label>从几点开始<input type="time" name="start" value="'+F(n.start)+'"></label></div>'+'<label>这次先做什么<input type="text" name="label" maxlength="160" placeholder="可选，保留原任务" value="'+F(n.label)+'"></label></div></article>'
}).join("")
;const a=(d?M(d):"")+'<div class="flow-until"><label for="flow-until">今天最晚安排到</label><input id="flow-until" type="time" value="'+F(e.until)+'" aria-label="今天最晚安排到"></div>'+'<p id="free-total" class="leaf-note">'+Ie(t)+"</p>"+(n?"<h3>可以调整</h3>"+n:M("没有可调整的事项。可在计划或时序里标明哪些时间可以调整。"))+Se(t)+'<p class="leaf-note">原安排不会自动更改。填了截止时间，才会在这之前找连续空档。</p>'
;return Z("接下来的安排",'<form id="flow-form">'+a+"</form>",L("restartBack","放弃调整")+N("previewFlow","预览调整"+b,n?"":"disabled"),L("history","记录"),"chooseAgain")}function De(e){
const t=t=>e.querySelector("[name="+t+"]").value;const n=t("mode");const a={mode:n,original:e.dataset.original,minutes:t("minutes"),start:t("start"),label:t("label")};D.flow.edits[e.dataset.flow]=a
;e.querySelector(".flow-fields").hidden=n!=="fit"}function Oe(e,t=false){const n=e.rows.filter(e=>!t||e.changed)
;const a=e=>e.outcome||(e.reason?"failed":e.mode==="hold"?"held":e.mode==="tomorrow"?"tomorrow":e.changed?"adjusted":e.oldMinutes?"kept":"unscheduled");const s=e=>{
const t=e.before||"未排时间",n=e.after||"暂未安排";const s=e.reason==="时间冲突，请返回修改。";const i=s?(e.mode==="tomorrow"?"拟移至明天　":"原安排　")+t:e.reason
;const r=a(e)==="failed"?M(F(i).replace(/\d{2}:\d{2}–\d{2}:\d{2}/g,'<span class="time-pair">$&</span>')):'<div class="delta-time"><span>'+F(t)+"</span>"+(e.changed?b+"<b>"+F(n)+"</b>"+(e.oldMinutes&&e.minutes&&e.oldMinutes!==e.minutes?"<small>"+e.oldMinutes+" → "+e.minutes+" 分</small>":""):"")+"</div>"
;return'<article class="delta-row"><strong>'+F(e.title)+"</strong>"+(e.changed&&e.label&&e.label!==e.title?'<div class="new-label">'+F(e.label)+"</div>":"")+r+"</article>"};return Object.entries({
failed:"未能按要求调整",adjusted:t?"已调整":"本次调整",held:"暂时搁置",tomorrow:"移到明天",kept:"保持原安排",unscheduled:"原本未排时间"}).map(([e,t])=>{const i=n.filter(t=>a(t)===e)
;return i.length?"<h3>"+t+"</h3>"+i.map(s).join(""):""}).join("")}function Me(){const e=D.preview
;const t=e.errors?.length?e.errors:!e.changed&&!e.rows.some(e=>e.outcome==="failed"||e.reason)?["没有需要变更的时段。"]:[];const n=[D.recheck,...t,...e.risks||[]].filter(Boolean)
;const a=(n.length?'<div class="review-alert" role="alert">'+[...new Set(n)].map(e=>M(F(e))).join("")+"</div>":"")+Oe(e)+Se(e)
;return Z("调整前后",a,L("replan","返回修改")+N("applyFlow",D.recheck?"确认新安排":"确认应用",e.errors?.length||!e.changed?"disabled":""),L("restartBack","放弃"),"replan")}function Ae(e){const t=Gf.history()
;const n=t.map((e,t)=>{const n=e.rows.filter(e=>e.changed);const a=e.canUndo?L("undoFlow",w+"撤销本次调整","undo-link",'data-key="'+F(e.id)+'"'):e.undoneAt?M("已撤销"):""
;return'<details class="flow-log" '+(t?"":"open")+"><summary>"+X(e.day)+"　"+G(e.at)+"　"+n.length+" 项"+v+"</summary>"+Oe(e,true)+a+"</details>"}).join("")
;return Z(e?"已调整":"调整记录",n||M("还没有确认过日程调整。"),L("replan","再调整")+N("restartBack","回到今天"),"",e?"restartBack":"chooseAgain")}function je(n,a,s=false){if(!D.panel)return"";if(D.panel==="pause"){
const n=D.pause,a=Zc(n.taskId);if(!t.busy&&a&&(a.id===n.id||a.editId===n.id)){if(s)return"";if(m(e)?.id===n.id)y(e,null);D.pause=null;D.panel="";return""}return Q()}if(D.panel==="choose")return pe(a)
;if(D.panel==="offer"||D.panel==="write")return be(a);if(D.panel==="flow")return Ee();if(D.panel==="compare")return Me();return Ae(D.panel==="applied")}async function Ce(e){
if(!e||!c(e)||e.day>Y())return;const n=ne(i()),a=r().current();if(e.day===Y())n.choice={day:e.day,id:e.id,place:ie(a)};n.home={key:q(a),selected:e.id,show:true,viaRestart:true,fromPast:e.day<Y()}
;await T(n,[],false);t.mini="";t.stopped="";if(!D.pause)D.panel="";location.hash="home"}const Te={interrupt:e=>ae(e,false),editResume:e=>ae(e,true),pauseCancel:ee,pauseSave:se,pauseEmpty:se,
copyPause:()=>{B("#pause-note").select()},resumeTask:async e=>{if(!e||!Gc(e.id))throw Error("这件事已经更新，请重新打开。");t.stopped="";t.mini="";await Kc(e,false,{afterCommit:()=>{render(true)
;B(".leaf-scroll")?.scrollTo(0,0)}})},findResume:Ce,restart:()=>{D.minutes=null;D.place=null;D.custom=false;D.current=null;D.own="";D.flow=null;D.preview=null;V("choose")},restartBack:()=>{if(D.flow){
D.flow=null;f()}D.preview=null;V("")},rest:()=>B("#breathe").click(),chooseAgain:()=>{D.custom=false;D.editStep=false;V("choose")},custom:()=>{D.custom=!D.custom;V("choose",D.custom)},
useOwn:()=>he(Number(B("#own-minutes")?.value)),writeQuick:()=>V("write",true),another:()=>{const e=re(r().current()),t=e.findIndex(e=>e.id===D.current);D.editStep=false;if(e.length<2){V("write",true)
;return}D.current=e[(t+1)%e.length].id;V("offer")},keepOriginal:()=>{D.editStep=false;V("offer")},shrink:async()=>{const e=s(i().tasks,D.current);if(!c(e))throw Error("任务已经改变，请重新选择。");if(D.editStep){
C();await sl.accept(e,B("#quick-step").value,D.editBasis);ye(e,null);D.editStep=false}else{D.editBasis=sl.draftBasis(e);D.editStep=true}V("offer",D.editStep)},quickStart:xe,replan:()=>{
if(!D.flow||D.flow.day!==Y())D.flow=p();V("flow")},history:()=>V("history"),previewFlow:()=>{if(D.flow.day!==Y())throw Error("已切换到新的记录日，请返回重新查看。");document.querySelectorAll("[data-flow]").forEach(De)
;d="";D.recheck="";D.preview=Gf.preview(D.flow);V("compare");B(".leaf-scroll")?.scrollTo(0,0)},applyFlow:async()=>{try{await Gf.apply(D.preview)}catch(e){if(!e.preview)throw e;D.preview=e.preview
;D.flow=e.options||D.flow;D.recheck=e.message;f();V("compare");return}D.preview=null;D.flow=null;f();V("applied")},undoFlow:async(e,t)=>{await Gf.undo(t.dataset.key);D.flow=null;f();D.preview=null
;V("history")}};function qe(e,t,n,a){return Te[e](a,t)}function Le(t){const n=t.target;if(!n.isConnected)return;if(n.id==="pause-note"&&D.pause){D.pause.note=n.value;y(e,D.pause)
;if(!D.pause.edit&&B("[data-do=pauseEmpty]")){B("[data-do=pauseEmpty]").hidden=!!n.value.trim();B("[data-do=pauseSave]").hidden=!n.value.trim()}}else if(n.id==="quick-title"||n.id==="quick-step"){
if(n.id==="quick-title")ye(null,n.value);else if(D.editStep)ye(s(i().tasks,D.current),n.value)}else if(n.id==="own-minutes")D.own=n.value;else if(n.id==="flow-until"){D.flow.until=n.value;f()
;B("#free-total").textContent=Ie(Gf.info(D.flow.until))}else if(n.closest("[data-flow]")&&D.flow){De(n.closest("[data-flow]"));f()}}document.addEventListener("input",Le)
;document.addEventListener("change",e=>{if(e.target.id==="restart-place"){D.place=e.target.value;D.editStep=false;if(D.panel==="offer")D.current=re(r().current())[0]?.id;V(D.panel)}else Le(e)})
;document.addEventListener("click",e=>{const t=e.target.closest("#restart-page [data-minutes]");if(t)we(()=>he(Number(t.dataset.minutes)))});document.addEventListener("submit",e=>{
if(e.target.id==="flow-form"){e.preventDefault();we(Te.previewFlow)}});document.addEventListener("keydown",e=>{if(e.isComposing||!B("#restart-page")||!j()||co().open)return
;if(e.key==="Enter"&&e.target.id==="own-minutes"){e.preventDefault();we(Te.useOwn)}if(e.key==="Enter"&&(e.metaKey||e.ctrlKey)&&e.target.id==="pause-note"){e.preventDefault();we(se)}
if(e.key==="Escape"&&!e.defaultPrevented){if(D.panel==="pause")ee();else Te.restartBack()}});let Ne=G(new Date);function _e(){if(!ve||document.hidden||t.busy||!D.panel||!j())return;const e=G(new Date)
;if(Ne===e)return;Ne=e;if(D.panel==="choose"&&!document.activeElement?.matches("input,textarea,select"))render(true)
;if(D.panel==="flow"&&B("#free-total"))B("#free-total").textContent=Ie(Gf.info(D.flow.until))}document.addEventListener("visibilitychange",_e);window.addEventListener("pageshow",_e)
;window.addEventListener("river-time",_e);document.addEventListener("stream20:render",()=>{if(D.autofocus&&B("#restart-page"))$()});return{page:je,entry:_,resumePage:U,inPlan:z,lastNote:J,
knows:e=>Object.hasOwn(Te,e),handle:qe,error:W}})();function oe(e){if(!e.trip)return"";const t=r().missing(e);if(!t.length)return"";const n=t.filter(t=>e.trip.pickups?.includes(t.id))
;const a=n.length?(e.trip.phase==="transit"?"到站再拿":"记得领取")+" · "+n.map(e=>F(e.name)).join("、"):"还有 "+t.length+" 件没带，查看清单";return k("leave",a+g,"leaf-missing")}function ce(e=false){let t;try{
t=r().current()}catch{return Zf.view()}const n=i();const a=re.page(n,t,e);if(a)return a;if(ae.showHome(n,t))return ae.home(n,t)
;let s=Zf.view().replace(/(<div class="pack-scroll"[^>]*>)/,e=>e+ae.deadlines(n,Y(),true));if(S.meta.timer)s=s.replace(">当前行动<",">计时中<").replace(">看行动<",">计时中<");return s+re.entry()}function de(e,t){
if(!s(o(t,e).filter(c),e.primary[t]))delete e.primary[t]}async function ue(o){P(o);const c=o.dataset.day,l=ne(i()),d=n[c].fields,f=o.dataset.edit;const p=s(l.tasks,f),m=r().current()
;if(f!=="new"&&!p)throw Error("原任务已改变，请刷新确认。");if(!d.title.trim())throw Error("先写下一件想完成的事。");if(p?.day!==undefined&&p.day!==c)throw Error("计划日期已改变，请重新打开这件事。");const h=p||{id:te(),day:c,done:false,
cancelled:false,items:[],createdAt:Date.now()};if(!p)l.tasks.push(h);const y=p?r().itemText(m,p):""
;for(const e of["title","first","mini","criteria","when","placeId","focusId"])h[e]=String(d[e]||"").trim();h.placeName=h.placeId?u(m,h)?.name||h.placeName||d.placeName||"":""
;if(d.items!==y)h.items=d.items;h.updatedAt=Date.now();de(l,c);const g=p&&zc(p);const v=d.start||d.end||d.slot?{id:d.slot,start:d.start,end:d.end,cat:d.cat,flex:d.flex==="flex"}:null
;if(!!d.start!==!!d.end)throw Error("请同时填写开始和结束，或清除时间。");const w=Bc(h,g&&v?.id===g.id&&d.start===g.start&&d.end===g.end&&d.cat===g.cat&&v.flex===(g.flex===true)?undefined:v)
;await T(l,w,true,[],[[e,c]]);delete n[c];a();t.edit=null;t.part="daily";render(true);B(".leaf-scroll")?.scrollTo(0,0)}async function fe(e){
const r=ne(i()),o=Object.fromEntries(new FormData(e)),c=e.dataset.day;if(!o.title.trim())throw Error("请写下一句话。");if(e.id==="direction-form"){const e=s(r.directions,o.directionKey)
;if(e)e.title=o.title.trim();else r.directions.push({id:te(),title:o.title.trim(),paused:false})}else r.focuses.push({title:o.title.trim(),week:Z(c),directionId:o.directionId||"",id:te()})
;await T(r,[],false);if(n["week:"+c])delete n["week:"+c][e.id];a();t.dir=null;render(true)}async function pe(e,n="",a=false,o=false){const c=ne(i()),l=r().copy(r().current());c.home={show:e,key:q(l),
selected:n,finished:a,fromPast:!!(n&&s(c.tasks,n)?.day<Y())};if(l.trip&&(o||l.trip.phase!=="transit"))l.trip.phase=e?"arrived":"leave";await T(c,[["meta",Kf,l]],false);t.mini="";t.stopped=""
;if(ke!=="home")location.hash="home";else render(true)}async function he(e,t){const n=ne(i()),a=s(n.tasks,t);if(!a||!["up","down","main"].includes(e))return;const r=a.day;if(e==="main")n.primary[r]=t
;if(e==="up"||e==="down"){const t=o(r,n).filter(e=>c(e)&&e.id!==l(r,n)?.id);const s=t[t.indexOf(a)+(e==="up"?-1:1)];if(s){const e=n.tasks.indexOf(a),t=n.tasks.indexOf(s);[n.tasks[e],n.tasks[t]]=[s,a]}
}await T(n,[],false);render(true)}function ye(e,t){requestAnimationFrame(()=>{const e=t.closest(".leaf-scroll");if(!e)return;const n=t.getBoundingClientRect(),a=e.getBoundingClientRect()
;if(n.bottom>a.bottom-8)e.scrollTop+=n.bottom-a.bottom+12;else if(n.top<a.top)e.scrollTop+=n.top-a.top-10})}async function ge(e){const o=e.dataset.do,l=B("#plan-form"),d=i(),u=t.day
;const f=e.closest("[data-task]")?.dataset.task||B(".action-page")?.dataset.active;const p=s(d.tasks,f);if(o==="action"||o==="arrive"){ae.pack=false;ae.action=true}if(o==="leave")ae.pack=true
;if(p&&["move","toToday","cancelTask","done","restore","undoTask","finishTask"].includes(o)){return ae.legacy(["move","toToday"].includes(o)?"move":o==="cancelTask"?"withdraw":c(p)?"done":"undo",f)}
if(o==="edit"&&p&&(p.source||p.rule||p.places?.length>1||Hc(p).length>1))return ae.detail(p);if(re.knows(o))return re.handle(o,e,f,p);if(o==="writeNow"){t.day=Y();t.part="daily";t.edit=null
;location.hash="plan";return}if(o==="today"||o==="tomorrow")return R($(Y(),o==="today"?0:1));if(o==="daily"){t.part="pool";render(true);return}if(o==="week"){t.part=o==="daily"?"daily":"week"
;t.trace=e.dataset.focus;render(true);return}if(o==="relink"&&p){t.edit=f;t.part="daily";render(true);const e=B("#plan-form [name=placeId]");if(e){e.focus({preventScroll:true});e.scrollIntoView({
block:"center"})}return}if(o==="new"||o==="edit"||o==="derive"){const s=e.closest("[data-week]")?.dataset.week;if(s&&n[u]?.fields?.title?.trim()&&!await Mr("已有未提交的计划。改为从这条重点重新写吗？"))return;if(s){n[u]={
id:"new",fields:{focusId:s},details:true};a()}t.part="daily";t.edit=o==="edit"?f:"new";render(true);B("#plan-form [name=title]")?.focus({preventScroll:true});return}if(o==="discard"){t.edit=null
;delete n[u];a();render(true);return}if(o==="details"||o==="timing"){const t=l.querySelector(".leaf-"+o);t.hidden=!t.hidden;e.setAttribute("aria-expanded",String(!t.hidden));P(l)
;if(!t.hidden)ye(l,t.querySelector("label"));return}if(o==="unslot"){for(const e of["slot","start","end"])l.elements[e].value="";P(l);return}if(o==="dirEdit"||o==="pause"){
const a=e.closest("[data-direction]").dataset.direction;if(o==="dirEdit"){t.dir=a;if(n[L()])delete n[L()]["direction-form"];render(true);B("#direction-form [name=title]").focus();return}
const i=ne(d),r=s(i.directions,a);r.paused=!r.paused;return T(i,[],false)}if(o==="action"||o==="arrive"||o==="leave"){const e=d.home?.key===q(r().current())?d.home:{}
;return pe(o!=="leave",o==="leave"?f||"":o==="arrive"?"":e.selected||"",!!e.finished,o==="arrive")}if(o==="focus"){ae.pack=false;await ae.legacy("select",f);location.hash="home";return}if(o==="mini"){
t.mini=t.mini===f?"":f;render(true);return}if(o==="resumeLater"){t.stopped="";render(true);return}if(o==="start"&&p){t.stopped="";const{step:e,source:n}=sl.resolve(p,{mini:t.mini===f})
;await Kc(p,false,{step:e,label:n==="first"?p.title:e});return}if(o==="stop"){await Vc(e=>{t.stopped=e;render(true)});return}return he(o,f)}async function we(e){if(t.busy||mo.busy)return;t.busy=true
;try{await e()}catch(e){const t=e?.message||"未能保存，输入仍然保留。",n=B("#plan-form .leaf-error");if(B("#restart-page"))re.error(t);else if(n){n.textContent=t;ye(null,n)}else me(t)}finally{t.busy=false}}
document.addEventListener("click",e=>{const t=e.target.closest(".leaf [data-do],.pack [data-do],.restart-link");if(!t)return;e.preventDefault();we(()=>ge(t))});document.addEventListener("submit",e=>{
if(!e.target.matches(".leaf form")||e.target.closest("#restart-page"))return;e.preventDefault();we(()=>e.target.id==="plan-form"?ue(e.target):fe(e.target))});document.addEventListener("input",e=>{
if(!e.target.closest("#restart-page")&&e.target.matches(".leaf form :is(input,select,textarea)"))P(e.target.form)});document.addEventListener("change",e=>{const t=e.target
;if(t.id==="plan-date"&&le(t.value)){R(t.value);return}if(t.id==="choose-task"){we(()=>pe(true,t.value));return}
if(t.closest("#restart-page")||!t.matches(".leaf form :is(input,select,textarea)"))return;if(t.name==="placeId"&&B("#location-note"))B("#location-note").hidden=!f(r().current(),{placeId:t.value})
;if(t.name==="slot"){const e=t.form,n=s(Pc(e.dataset.day,e.dataset.edit),t.value);e.elements.flex.value=n?.flex===true?"flex":"fixed"
;for(const t of["start","end","cat"])e.elements[t].value=n?.[t]||(t==="cat"?Tc():"")}P(t.form)});const be=new Map,Se=new Set;document.addEventListener("stream20:before-render",()=>{
for(const e of document.querySelectorAll("#view [data-risks]")){if(e.open)Se.add(e.dataset.risks);else Se.delete(e.dataset.risks)}});document.addEventListener("stream20:render",()=>{
for(const e of document.querySelectorAll("#view [data-risks]"))e.open=Se.has(e.dataset.risks)});function Ie(e){const t=e.closest(".leaf")
;return[t.dataset.panel||(t.matches(".rejoin-page")?"rejoin":""),t.dataset.day||"home",t.dataset.active,t.querySelector("form")?.id,t.querySelector("form")?.dataset.edit,t.querySelector(".leaf-week")?"week":""].join("/")
}document.addEventListener("stream20:before-render",()=>{const e=B(".leaf-scroll");if(e)be.set(Ie(e),e.scrollTop)});document.addEventListener("stream20:render",()=>{const e=B(".leaf-scroll")
;if(e)e.scrollTop=be.get(Ie(e))||0});function Ee(){const e=document.activeElement;if(e?.matches(".leaf :is(input,select,textarea)"))requestAnimationFrame(()=>ye(e.form,e))}
window.visualViewport?.addEventListener("resize",Ee);window.addEventListener("resize",Ee);document.addEventListener("focusin",Ee);document.addEventListener("toggle",e=>{const t=e.target
;if(t.open&&t.matches("details.leaf-ops"))ye(null,t)},true);function De(){if(!ve||document.hidden||t.busy)return;const e=Y();if(e===t.lastDay)return;if(t.day===t.lastDay&&!n[L()]&&!t.edit)t.day=e
;t.lastDay=e;if(ke==="home"||ke==="plan")render(true)}document.addEventListener("visibilitychange",De);window.addEventListener("pageshow",De);window.addEventListener("focus",De);setInterval(De,15e3)
;return{view:ie,home:ce,action:sl.resolve,flow:ae}})();const Qf=(()=>{const e=()=>Zf.model;const t=()=>e().current();const n=t=>e().rules(t);const a=(e,t)=>n(e).find(e=>e.id===t)
;const s=(t,n)=>n==="fixed"?"所有出行":e().place(t,n)?.name||"原场景已移除";const i=e=>e==="leave"?"离开时":e==="before"?"出门前":"选择时机";const r=(e,t)=>F(s(e,t.scope))+" · "+i(t.kind);const o=e=>e?Y(new Date(e)):""
;const c=e=>e?X(o(e)):"";const l={event:"单件复盘",day:"每日复盘",hyp:"假设"};const d={original:"原模板",unlink:"移除关联",save:"保存",create:"创建",add:"加入清单",edit:"修改",pause:"停用",resume:"恢复",link:"关联来源",keep:"继续保留",
move:"调整顺序",rename:"改名",up:"上移",down:"下移"}
;const u=e=>'<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6"><path d="'+e+'"/></svg>'
;const f=u("m9 5 7 7-7 7"),p=u("m15 5-7 7 7 7"),m=u("M5 12h14M12 5v14");const h=u("m5 13 4 4L19 6")
;const y=(e,t,n="",a="",s="")=>'<button type="button" data-ds="'+e+'" data-key="'+F(n)+'" class="'+a+'" '+s+">"+t+"</button>";const g=e=>'<p class="design-soft">'+e+"</p>";const v=e=>"<h2>"+e+"</h2>"
;const w=e=>"<h3>"+e+"</h3>";const k=encodeURIComponent;const x=()=>new URLSearchParams(location.hash.split("?")[1]);const I=(e,t="")=>"rule="+k(e)+(t?"&from="+k(t):"");const E=e=>{
const t="#design"+(e?"?"+e:"");if(location.hash===t)render(true);else location.hash=t};const D=e=>E("week="+k(Z(le(e)?e:Y())))
;const O=(e,t,n="",a="")=>'<section class="design-page '+a+'"><header>'+e+'</header><div class="design-scroll" tabindex="-1">'+t+"</div>"+'<p class="design-error" role="alert" hidden></p>'+(n?"<footer>"+n+"</footer>":"")+"</section>"
;const M=(e,t="",n="设计",a="")=>y("back",p+n,a)+"<h1>"+e+"</h1>"+(t||"<i></i>");const j=e=>e?"week="+k(e):"";const C=e=>JSON.stringify([e.updatedAt,e.scope,e.kind,e.index,e.name,e.off,e.sources])
;let T=false,q=null,L=null,N=null,_=false;const R="stream20-design-draft";function P(){try{return JSON.parse(vt.getItem(R)||"null")}catch{return null}}function H(e){if(L?.token===e)L=null;try{
if(P()?.token===e)vt.removeItem(R)}catch{}}function z(e){if(!e.id&&!e.customName)e.name="";e.sources=[];delete e.basis;e.removed=true}function J(e){
const t=t=>t?.sources?.some(t=>t.id===e.id&&t.type===e.type);if(t(L))z(L);const n=P();if(t(n)){z(n);try{vt.setItem(R,JSON.stringify(n))}catch{try{vt.removeItem(R)}catch{}}}}const U=e=>{
const t=e&&fs(e);return(t?.raw||t)?.nextThen?.trim()||""};function W(){if(!L)return;try{vt.setItem(R,JSON.stringify(L))}catch{me("草稿暂留在这一页，浏览器没有保存它。")}}function K(e){if(L?.token===e)return L
;const t=P();if(t?.token!==e||!Array.isArray(t.sources))return null;if(t.name===undefined)t.name="";else if(!t.basis&&t.sources.length)t.customName=true;if(t.sources.some(e=>!fs(e))){z(t);L=t;W()}
return L=t}function V(t,n){const a=n&&fs(n),s=a?.raw||a;const i=(s?.nextIf||"").trim();const r=/离开|临走|离馆|离校|走出/.test(i);const o=/出门|出发|离家/.test(i)
;const c=e().enabled(t.places).filter(e=>i.includes(e.name));const l=c.length===1?c[0].id:c.length===0&&/所有出行|每次出门|每次出发/.test(i)?"fixed":"";return{scope:l,kind:r!==o?r?"leave":"before":"",name:U(n),
sources:n?[n]:[]}}function G(e,t){const n=fs(t),{scope:a,kind:i}=V(e,t);return{rev:n.reviewRevision||n.updated||n.edited||n._t||n.at||"legacy",scope:a,kind:i,place:a?s(e,a):""}}function Q(e,t){
if(t.removed)return{removed:true};const n=t.sources[0];if(!n)return null;if(!fs(n))return{removed:true};const a=G(e,n),s=t.basis;const i=V(e,n)
;if(s&&JSON.stringify(s)===JSON.stringify(a)&&(t.customName||t.id||t.name===i.name))return null;return{current:a,fresh:i,ref:n}}function ee(e,t,n){const{removed:a,current:r,fresh:o,ref:c}=n
;const d=t.customName||t.customKind||t.customScope;const u=t=>!t?"待选地点":s(e,t);const f=e=>F(u(e.scope))+" · "+i(e.kind)+"<br>"+F(e.name||"尚未填写动作")
;const p=a?"原记录已删除":!t.basis?"旧草稿缺少来源版本":(l[c.type]||"原记录")+"有变动";const m=[];if(!a){if(r.scope!==t.basis?.scope||r.place!==t.basis?.place)m.push("地点");if(r.kind!==t.basis?.kind)m.push("时机")
;if(!t.id&&o.name!==t.name)m.push("动作")}const h=a?"不会带回原文。可以把余下内容另存为独立提醒。":m.length?"请重新核对"+m.join("、")+"。":"请重新核对这条提醒。"
;const v=a?"":c.type==="hyp"?"<p><small>当前假设</small><br>"+F(ce(fs(c)))+"</p>":"<p><small>按最新复盘</small><br>"+f(o)+"</p>"
;return'<section class="ds-compare" role="alert"><strong>'+p+"</strong>"+g(h)+"<p><small>草稿"+(d?" · 你修改过":"")+"</small><br>"+f(t)+"</p>"+v+'<div class="ds-between">'+y("keep-draft",a?"转为独立草稿":"沿用草稿","","ds-link")+(!a&&c.type!=="hyp"?y("use-source","改用新版","","ds-link"):"")+"</div></section>"
}function ne(e,n,a=""){const s=t();if(e&&!fs(e))return me("原记录已移除。");const i=L||P();if(e&&!n&&!i?.id&&i?.sources?.some(t=>t.type===e.type&&t.id===e.id)){E("draft="+k(i.token));return}const r=te()
;const o=n?{id:n.id,scope:n.scope,kind:n.kind,name:n.name,index:n.index,base:C(n),sources:e?[e]:[]}:V(s,e);L={...o,token:r,ws:a,...e?{basis:G(s,e)}:{}};W();E("draft="+k(r))}function ae(e,t){
const n=fs(e);if(!n||_)return g(_?"原记录在另一页有变动，刷新后查看。":"原记录已移除。");const a=e.type==="day"?e.id.slice(0,10):n.date;const s=e.type==="event"?n.facts||n.title:e.type==="day"?n.raw?.C?.fact||n.raw?.q1:ce(n)
;const i=e.type==="event"?n.Dres?.hid:n.D?.hid;const r=(e,n)=>y("source",n+f,e,"ds-link",'data-index="'+t+'"')
;return'<div class="ds-source"><div class="ds-between"><span>'+(le(a)?X(a)+" · ":"")+l[e.type]+"</span>"+r(e.type,e.type==="hyp"?"查看假设":"查看原始复盘")+"</div>"+(typeof s==="string"&&s?"<p>"+F(de(s,130))+"</p>":"")+(i&&S.hyps[i]?'<div class="ds-between"><span>关联假设</span>'+r("linked","查看假设")+"</div><p>"+F(de(ce(S.hyps[i]),120))+"</p>":"")+"</div>"
}function se(e,t){const n=t&&$(t,7),a=new Map;function s(s,i,r){if(!s||!s.day||t&&(s.day<t||s.day>=n))return;for(const t of s.actions||[]){const n=a.get(t.id)||{total:0,done:0,rows:[]}
;const o=s.checked?.includes(t.id)||false;n.total++;if(o)n.done++;const c=i?.id&&i!==e.trip?"checkNote:"+JSON.stringify([i.id,r,s.stop||0,t.id]):"";n.rows.push({key:c,day:s.day,place:s.name,
text:t.name,yes:o,phase:r});a.set(t.id,n)}}for(const t of[...S.meta.tripHistory?.trips||[],e.trip].filter(Boolean)){s(t.before,t,"before");for(const e of t.stops||[])s(e,t,"leave")}if(e.trip)s({
day:e.trip.stationDay,name:e.trip.name,actions:e.trip.actions,checked:e.checked},null,"leave");else if(e.packing)s({...e.packing,checked:e.checked},null,"before");return a}
const ie=e=>e?"进入检查 "+e.total+" 次 · 已勾选 "+e.done+" 次":"还没有对应的检查记录";function re(e){const t=e.key&&S.meta[e.key]?.text
;return'<article class="ds-observation"><small>'+X(e.day)+" · "+F(e.place)+" · "+i(e.phase)+" · "+(e.yes?"已勾选":"未勾选")+"</small>"+"<p>"+F(e.text)+"</p>"+(t?'<p class="ds-result">'+F(t)+"</p>":"")+(e.key?y("observe",t?"修改结果":"记下这次的结果",e.key,"ds-link"):"")+"</article>"
}function oe(e){const t=[...se(e).values()].flatMap(e=>e.rows).filter(e=>e.key).sort((e,t)=>t.day.localeCompare(e.day))
;return O(M("过往检查"),g("这里保留每次出行结束时的动作原文。只有你写下的结果会记在这里。")+(t.map(re).join("")||g("还没有已结束的出行。")))}function ue(e){const t=S.meta[e]?.text||""
;po('<div class="ds-note"><h2>这次有什么变化？</h2><p>可以留下一句事实，也可以暂时不判断。</p>'+'<textarea id="ds-feedback" rows="3" aria-label="这次的结果" placeholder="例如，回头时外套还在椅背上。">'+F(t)+"</textarea>"+'<div role="alert"></div><div>'+y("close-note","取消")+y("write-note","保存结果",e,"btn")+"</div>"+(t?"<p>清空后保存可移除这次结果。</p>":"")+"</div>")
;B("#ds-feedback").focus()}async function fe(e){const t=B("#ds-feedback").value.trim();if(!t&&!S.meta[e]){fo();return}T=true;try{await yo([["meta",e,t?{text:t}:undefined]]);fo();render(true)
;const n=B(".design-detail details");if(n)n.open=true;const a=Array.from(document.querySelectorAll(".design-scroll [data-ds=observe]")).find(t=>t.dataset.key===e)
;a?.closest("article")?.scrollIntoView({block:"nearest"});me(t?"已记下这次的结果。":"已移除这次的结果。")}catch(e){B(".ds-note [role=alert]").textContent=e.message.includes("另一个页面")?e.message:"未能保存，内容仍在这里。"}finally{
T=false}}function pe(t,n){const a=e=>!e.off&&!e.sceneOff;const s=n.filter(e=>!a(e));const i=n.filter(a)
;const o=(e,n)=>n.length?w(e)+n.map(e=>y("detail","<span><small>"+r(t,e)+(e.sceneOff?" · 场景停用":"")+"</small>"+F(e.name)+"</span>"+f,e.id,"ds-row")).join(""):"";const c=[{id:"fixed",name:"所有出行",
items:t.fixed},...t.places];const l=c.map(n=>{const a=n.items.filter(e=>!e.off),s=a.filter(n=>e().item(t,n.id).kind==="thing").length
;return y("template","<span>"+F(n.name)+"</span><small>"+(n.off?"已停用":s+" 件物品 · "+(a.length-s)+" 个动作")+"</small>"+f,n.id,"ds-place")}).join("");const d=L||P()
;const u=d?y("draft","继续上次未提交的设计"+f,d.token,"ds-link"):"";const p='<div class="ds-between">'+y("recent","看看最近的设计"+f,Z(Y()),"ds-link")+y("past","过往检查"+f)+"</div>"
;return O("<h1>设计</h1>"+y("new",m+"新建设计","","ds-link"),u+o("来自复盘与假设",i.filter(e=>e.sources.length))+o("自己添加",i.filter(e=>!e.template&&!e.sources.length))+w("场景清单")+l+g("点场景管理物品与动作。固定项会加入每次出行。")+o("模板动作",i.filter(e=>e.template&&!e.sources.length))+o("暂时停用",s)+p,"","design-overview")
}function he(e,t,n){const a=t.scope==="fixed"||e.scene===t.scope;const i=t.kind==="before"?e.trip||a&&(e.packing||e.checked.length||e.skipped.length):e.trip&&a
;const r=t.kind==="before"?"下次开始出门核对":t.scope==="fixed"?"生成下一站清单":"下次前往"+s(e,t.scope)
;return(n==="pause"?"已停用":n==="remove"?"已删除":n==="resume"?"已恢复":n==="link"?"已使用已有规则":"已保存")+(t.sceneOff?"。场景恢复后才会出现。":i?"。本次核对不变，"+r+"时生效。":"。"+(e.trip?"本站核对不变。":t.kind==="leave"?"下次前往"+(t.scope==="fixed"?"各站":s(e,t.scope))+"时生效。":""))
}function ye(e,t,n){if(!t)return O(M("行为设计"),g("此规则已移除，过去的核对仍保留。"));const a=t.history||[],s=se(e).get(t.id);const i=t.off?"已停用":t.sceneOff?"场景已停用":"使用中"
;const o=t.sources.map(ae).join("")||g(t.template?"场景模板":t.origin==="source"?"原来源已移除":"自己创建")
;const l="<details><summary>修改历史"+f+"</summary>"+a.slice().reverse().map(t=>"<p><small>"+c(t.at)+" · "+(d[t.op]||"更新")+" · "+r(e,t)+"</small><br>"+F(t.name)+(Number.isInteger(t.index)?" · 第 "+(t.index+1)+" 个动作":"")+"</p>").join("")+(!a.length?g("还没有修改。"):"")+"</details>"
;const u=s?"<details><summary>"+ie(s)+f+"</summary>"+s.rows.slice().reverse().map(re).join("")+"</details>":g(ie(s))
;const p=q?.id===t.id?'<p class="design-notice" role="status">'+h+F(q.text)+"</p>":"";const m=N?.id===t.id?ge(e,t,N.op):""
;return O(M("行为设计",y("edit","修改",t.id,"ds-link"),n?"本周":"设计",j(n)),p+'<div class="ds-hero"><small>'+r(e,t)+"　·　"+i+"</small>"+v(F(t.name))+"</div>"+w("来源")+o+w("核对记录")+u+l,m||y("remove","删除",t.id,"ds-danger")+y(t.off?"resume":"pause",t.off?"恢复使用":"暂停使用",t.id,"ds-outline"),"design-detail")
}function ge(e,t,n){const a={remove:"删除",pause:"停用",resume:"恢复"}[n]
;return'<div class="ds-ask"><p>'+a+"后，今后的「"+r(e,t)+"」"+(n==="resume"?t.sceneOff?"在恢复场景后会":"会":"不再")+"列出此动作。已开始的核对、背包和历史不变。</p>"+'<div class="ds-between">'+y("cancel","取消")+y("confirm","确认"+a,t.id,"ds-primary")+"</div></div>"
}function we(e,t,n){const a=$(n,6),s=se(e,n);const i=e=>e&&o(e)>=n&&o(e)<=a
;const c=t.filter(e=>s.has(e.id)||(!e.createdAt||o(e.createdAt)<=a)&&(!e.template||e.sources.length||i(e.createdAt))).sort((e,t)=>(t.createdAt||0)-(e.createdAt||0))
;const l=c.map(t=>"<article><small>"+r(e,t)+(i(t.createdAt)?" · 本周新增":"")+(t.off||t.sceneOff?" · 已停用":"")+"</small>"+y("detail",F(t.name)+f,t.id,"ds-name")+g(ie(s.get(t.id)))+(N?.id===t.id?ge(e,t,N.op):'<div class="ds-between">'+(i(t.keptAt)?"<small>本周已保留</small>":y("keep","继续保留",t.id,"ds-link"))+y("edit","修改",t.id)+y(t.off?"resume":"pause",t.off?"恢复使用":"暂停使用",t.id)+"</div>")+"</article>").join("")
;return O(M("最近的设计",y("back","设计",""),"周回顾","@week"),"<small>"+X(n)+" — "+X(a)+"</small>"+v("这条提醒，现在还需要吗？")+g("勾选只表示确认。没有出现，可能是这周没去那里。")+(l||g("本周还没有新的设计或检查。")),"","design-week")}function be(t,a){
if(!a.scope||!a.kind)return g("选好场景和时机，就能看到插入位置。");if(!a.name.trim())return g("写一句检查动作，预览它在清单中的位置。");const o=e().preview(t,a,t.scene)
;const c=n(t).filter(e=>e.id!==a.id&&e.scope===a.scope&&e.kind===a.kind).length;const l=Math.min(c,a.index??c);const d=e().similar(t,a),f=d.some(e=>e.exact)
;const p=c?y("up",u("M12 20V4m-6 6 6-6 6 6"),"","ds-move",'aria-label="上移一个动作" '+(!l?"disabled":""))+y("down",u("M12 4v16m-6-6 6 6 6-6"),"","ds-move",'aria-label="下移一个动作" '+(l===c?"disabled":"")):""
;const m=d.map(e=>{const n=e.exact?e.scope==="fixed"?"通用规则已包含":a.scope==="fixed"?"此地点有相同动作，修改已有规则可扩大范围":"相同动作":e.previous?"与曾用文字一致":e.sameSource?"来自同一记录":"文字相近"
;return'<article class="ds-match"><small>'+n+" · "+r(t,e)+(e.off?" · 已停用":"")+"</small><p>"+F(e.name)+'</p><div class="ds-between">'+(e.sceneOff?g("场景已停用"):y("use",e.off?"恢复已停用规则":"使用已有规则",e.id,"ds-link"))+y("revise","修改已有规则",e.id)+"</div></article>"
}).join("");const h=a.scope==="fixed"?t.scene:a.scope;const v=f?"":p;const w=o.map(e=>"<li"+(e.draft?' class="ds-insert"':"")+"><i></i><span>"+F(e.name)+"</span>"+(e.draft?v:"")+"</li>").join("")
;const b=F(s(t,h))+" · "+i(a.kind)+"核对"
;return(m?'<section class="ds-matches">'+m+(a.sources.length?g("使用或修改已有规则会关联这份来源，保留其他来源。"):"")+"</section>":"")+'<div class="design-preview"><h3>'+b+"</h3><ul>"+w+"</ul>"+g((a.scope==="fixed"?"以此站为例。":"")+"按模板和当前计划预览，实际物品随背包变化。"+(o.length>=15?"清单已较长，可以先简化相近的动作。":""))+"</div>"
}function xe(e,t){if(!t)return O(M("设计"),g("这份草稿已提交或被放弃。"));const n=t.sources[0],s=t.id&&a(e,t.id);if(t.id&&!s)return O(M("设计"),g("这条设计已被移除，无法继续修改。"),y("abandon","放弃草稿"))
;if(n&&_)return O(M("设计"),g("另一页刚修改了记录，请刷新后核对来源。"),y("abandon","放弃草稿")+y("reload","刷新后核对","","ds-primary"));const r=[{id:"fixed",name:"所有出行"},...e.places.filter(e=>!e.off||e.id===s?.scope)]
;if(!r.some(e=>e.id===t.scope))t.scope="";const o=r.map(e=>'<option value="'+F(e.id)+'" '+(e.id===t.scope?"selected":"")+">"+F(e.name)+(e.off?"（停用）":"")+"</option>").join("")
;const c=e=>y("kind",i(e),e,"",'aria-pressed="'+(t.kind===e)+'"');const d=s?"修改动作":n?"下次提醒我":"新建设计";const u=n?n.type==="hyp"?"来自假设":l[n.type]+"已保存":"";const p="<h1>"+d+"</h1><small>"+u+"</small>"
;const m=Q(e,t)
;const h=(m?ee(e,t,m):"")+'<div class="ds-grid"><label>适用场景<select id="design-scope"><option value="">请选择地点</option>'+o+"</select></label>"+'<div><span>出现时机</span><div class="ds-kind">'+c("before")+c("leave")+"</div></div></div>"+'<label class="ds-write">提醒自己做什么<textarea id="design-name" rows="2" placeholder="例如，回头看一眼椅背">'+F(t.name)+"</textarea></label>"+g("这是检查动作，不会放进背包。"+(s?.off?"保存后仍停用。":""))+'<div id="design-result">'+(m?"":be(e,t))+"</div>"+(!s&&!n?y("things","需要携带物品？去编辑清单"+f,t.scope||e.scene,"ds-link"):"")
;return O(p,h,y("abandon",s?"取消修改":"放弃创建")+(m?y("to-compare","先核对来源","","ds-outline"):y("save",Ee(e,t),"","ds-primary")),"design-edit")}function Ee(t,n){
const a=n.scope&&n.kind&&n.name.trim()?e().similar(t,n):[];return a.some(e=>e.exact)?"查看相同动作":n.id?"确认修改":a.length?"仍然单独创建":"确认加入清单"}function De(){if(!ve||!Zf)return"<p>正在打开清单…</p>";try{
const e=t(),s=x();const i=le(s.get("from"))?s.get("from"):"";if(s.has("past"))return oe(e);if(s.has("draft"))return xe(e,K(s.get("draft")));if(s.has("rule"))return ye(e,a(e,s.get("rule")),i)
;if(le(s.get("week")))return we(e,n(e),s.get("week"));return pe(e,n(e))}catch(e){return O("<h1>设计</h1>",g("这份清单暂时无法展示。原记录已保留。"))}}function Oe(){const e=t(),n=L;W()
;document.querySelectorAll("[data-ds=kind]").forEach(e=>e.setAttribute("aria-pressed",String(e.dataset.key===n.kind)));const a=Q(e,n);if(a){const t=B(".ds-compare")
;if(t)t.outerHTML=ee(e,n,a);else render(true);return}B("#design-result").innerHTML=be(e,n);B("[data-ds=save]").textContent=Ee(e,n);B(".design-error").hidden=true}function Me(e){const t=[]
;for(const n of e){if(!fs(n)||_)throw Error("原记录已改变，请刷新后重新确认。");const e={event:"events",day:"days",hyp:"hyps"}[n.type],a=n.type==="day"?n.id.slice(0,10):n.id;t.push([e,a,S[e][a]])}return t}
async function Ae(s,i,r=false){if(T)return;const o=t(),c=i.id&&a(o,i.id);const l=x(),d=l.get("week")||l.get("from")||r&&L.ws||"";const u=location.hash,f=r?L:null;if(f&&Q(o,f))throw Error("请先核对来源变化。")
;if(f?.id&&s==="save"&&(!c||f.base!==C(c)))throw Error("这条设计已经改过。请放弃旧稿，核对最新内容后再编辑。");if(s==="save"&&(!i.kind||!i.scope))throw Error("请先选择地点和出现时机。");const p=e().design(o,s,i)
;const m=new Set(n(o).map(e=>e.id));const h=s==="remove"?c:c?a(p,c.id):n(p).find(e=>!m.has(e.id));const y=Me(i.sources||[]);T=true;try{if(p!==o)await yo([["meta",Kf,p]],y,f?[[R]]:[]);q={id:h.id,
text:he(o,h,s)};N=null;if(f)H(f.token);if(location.hash!==u||Se)return;if(s==="remove"){E(j(d));me(q.text)}else if(l.get("week")||s==="keep"){render(true);me(s==="keep"?"已保留，检查方式不变。":q.text)
}else if(l.get("rule")===h.id)render(true);else E(I(h.id,d))}finally{T=false}}function je(e){const t=/另一个页面|记录已经改变|请选择|请先|已停用|相同动作|已经改过|请写下|已改变|刷新|请检查/.test(e.message)?e.message:"本机保存失败，输入仍在，请重试。"
;const n=B(".design-error");if(!n)return me(t);n.textContent=t;n.hidden=false}async function Ce(s){const{ds:i,key:r}=s.dataset;if(T)return;const o=x(),c=o.get("week")||o.get("from")||""
;const l=t(),d=L;if(i!=="confirm")N=null;q=null;if(i==="back"){if(r==="@week"){Ie.weekKey=c;location.hash="week"}else E(r)
}else if(i==="draft")E("draft="+k(r));else if(i==="reload")location.reload();else if(i==="to-compare")B(".ds-compare")?.scrollIntoView({block:"start"});else if(i==="keep-draft"||i==="use-source"){
const e=Q(l,d);if(!e||_&&d.sources.length)return render(true);if(e.removed){if(d.sources.length)z(d);delete d.removed}else{d.basis=e.current;if(i==="use-source"){Object.assign(d,e.fresh)
;delete d.index;delete d.customName;delete d.customKind;delete d.customScope}else if(!d.id)d.customName=d.name!==e.fresh.name}W();render(true);if(B(".design-scroll"))B(".design-scroll").scrollTop=0
}else if(i==="past")E("past=1");else if(i==="observe")ue(r);else if(i==="close-note")fo();else if(i==="write-note")await fe(r);else if(i==="template"||i==="things")Zf.openEditor(r);else if(i==="recent")D(r);else if(i==="new")ne();else if(i==="detail")E(I(r,c));else if(i==="edit"||i==="revise")ne(i==="revise"?d.sources[0]:null,a(l,r),c);else if(i==="source"){
const e=a(l,o.get("rule")).sources[Number(s.dataset.index)];if(_)throw Error("原记录有改动，请刷新。");const t=fs(e);ps(r==="linked"?{type:"hyp",id:t?.Dres?.hid||t?.D?.hid}:e)}else if(i==="abandon"){
const e=d.id?I(d.id,d.ws):j(d.ws);H(d.token);E(e)}else if(i==="kind"){if(d.kind!==r){d.kind=r;d.customKind=true;delete d.index;Oe()}}else if(i==="up"||i==="down"){
const e=n(l).filter(e=>e.id!==d.id&&e.scope===d.scope&&e.kind===d.kind).length;d.index=Math.max(0,Math.min(e,(d.index??e)+(i==="up"?-1:1)));Oe();B(".ds-insert")?.scrollIntoView({block:"nearest"})
}else if(i==="save"){if(d.scope&&d.kind&&e().similar(l,d).some(e=>e.exact)){B(".ds-match")?.scrollIntoView({block:"center"});return}await Ae("save",d,true)}else if(i==="use"){const e=a(l,r)
;await Ae(e.off?"resume":"link",{id:r,sources:d.sources},true)}else if(i==="keep")await Ae(i,{id:r});else if(["pause","resume","remove"].includes(i)){N={op:i,id:r,hash:location.hash};render(true)
;B(".ds-ask")?.scrollIntoView({block:"nearest"})}else if(i==="cancel")render(true);else if(i==="confirm"&&N?.hash===location.hash&&r===N.id)await Ae(N.op,{id:r})}document.addEventListener("click",e=>{
const t=e.target.closest("[data-ds]");if(!t||!t.isConnected)return;e.preventDefault();Ce(t).catch(je)});document.addEventListener("input",e=>{if(e.target.id==="design-name"&&L){L.name=e.target.value
;L.customName=true;Oe()}});document.addEventListener("change",e=>{if(e.target.id==="design-scope"&&L){L.scope=e.target.value;L.customScope=true;delete L.index;Oe()}});let Te=0,qe=""
;document.addEventListener("stream20:before-render",()=>{Te=B(".design-scroll")?.scrollTop||0});document.addEventListener("stream20:render",()=>{
if(qe===location.hash&&B(".design-scroll"))B(".design-scroll").scrollTop=Te;qe=location.hash;if(N&&N.hash!==qe)N=null});window.addEventListener("storage",e=>{
if(e.key!==b("stream20-source-change"))return;try{if(JSON.parse(e.newValue)?.removed)return}catch{}_=true;if(ke==="design"&&!Se)render(true)});return{view:De,start:ne,week:D,forget:J}})();(()=>{
const e=e=>Array.isArray(e)?e.filter(e=>e&&typeof e==="object"):[];const t=e=>e.map(e=>F(e.name||"名称未保存")).join("、");const n=e=>e.map(e=>F(e.name||"地点未保存")).join(" → ")
;const a=t=>e(t.stops).filter(e=>e.arrived===true);const s=e=>le(e)?e.slice(0,4)+"年"+X(e):"日期未保存";const i=e=>'<p class="trip-hint">'+e+"</p>"
;const r=(e,t)=>'<button type="button" data-trips="'+e+'">'+t+"</button>";const o=new Map([["add","途中添加"],["acquire","已拿到"],["give","已交出"],["return","已归还"],["restore","恢复随身"],["undoAdd","撤销添加"]])
;const c=new Map([["event","单件复盘"],["day","每日复盘"],["hyp","假设"]]);function l(e){if(Number.isFinite(e.departedAt)&&e.departedAt>0){const t=new Date(e.departedAt)
;if(Number.isFinite(t.getTime()))return s(K(t))+" · "+G(t)+" 出发"}return s(e.day)+" · 记录日"}function d(n,a,s,i){const r=e(a.actions),o=e(a.bag).filter(e=>!e.status)
;const l=Array.isArray(a.checked)?new Set(a.checked):null;const d=e=>l?e.filter(e=>l.has(e.id)).length+" / "+e.length:e.length+" 项";const u=e=>!l?"未记录":l.has(e.id)?"已勾选":"未勾选";const f=[]
;if(o.length)f.push("随身 "+d(o));if(r.length)f.push((s==="before"?"出门动作 ":"动作 ")+d(r));if(!f.length)return"";const p=r.map(t=>{const r=n.id&&t.id?"checkNote:"+JSON.stringify([n.id,s,a.stop||0,t.id]):""
;const o=r&&S.meta[r]?.text;const l=i.get(t.id);const d=l?'<a class="trip-rule" href="#design?rule='+encodeURIComponent(t.id)+'" aria-label="查看行为设计，'+F(t.name)+'">查看设计 ›</a>':""
;const f=[...new Set(e(t.refs).map(e=>c.get(e.type)).filter(Boolean))];const p=f.length?"关联"+f.join("、"):t.origin==="source"?"来自复盘或假设":t.origin==="manual"?"自己添加":""
;return'<div class="trip-action"><span>'+u(t)+"</span><div>"+F(t.name)+(o?'<p class="trip-note">'+F(o)+"</p>":"")+(p||d?'<div class="trip-source">'+(p?"<small>"+p+"</small>":"")+d+"</div>":"")+"</div></div>"
}).join("");const m=l?["已勾选","未勾选"]:["未记录"];const h=m.map(e=>{const n=o.filter(t=>u(t)===e);return n.length?'<div class="trip-things"><span>'+e+"</span><div>"+t(n)+"</div></div>":""}).join("")
;return'<details class="trip-checks"><summary>'+(l?"已勾选":"核对项")+" · "+f.join(" · ")+"</summary>"+p+h+"</details>"}function u(t,n,a){const s=Number.isSafeInteger(n.stop)&&n.stop>0?n.stop:""
;const i=F(n.name||"地点未保存");const r=n.arrived===true?"":"<small>未记录到达</small>"
;const c=e(n.events).filter(e=>o.has(e.op)).map(e=>'<p class="trip-event">'+(e.transit&&e.op!=="add"?"途中 · ":"")+o.get(e.op)+" · "+F(e.name||"名称未保存")+"</p>").join("")
;const l=t.version===19&&Array.isArray(n.events)?"":f(n.bag);return'<li class="trip-stop" data-stop="'+s+'"><div class="trip-heading"><h3>'+i+"</h3>"+r+"</div>"+c+l+d(t,n,"leave",a)+"</li>"}
function f(n){const a=e(n);const s=[["途中添加",a.filter(e=>e.added)],["已交出",a.filter(e=>e.status==="given")],["已归还",a.filter(e=>e.status==="returned")]]
;return s.filter(([,e])=>e.length).map(([e,n])=>i("记录状态 · "+e+" "+t(n))).join("")}function p(r){const o=a(r),c=e(r.stops),p=e(r.route);const m=new Map;try{const e=Zf.model
;for(const t of e.rules(e.current()))m.set(t.id,t)}catch{}const h=o.length?'<p class="trip-actual">'+n(o)+"</p>":i("未保存到达确认，下方仅列核对记录。")
;const y=p.length>1||p.length&&p[0].scene!==o[0]?.scene?'<p class="trip-planned">原定路线 · '+n(p)+"</p>":"";const g=e(r.departure)
;const v=Array.isArray(r.departure)?'<div class="trip-departure"><h3>出发时携带 <small>'+g.length+" 件</small></h3>"+(g.length?"<p>"+t(g)+"</p>":"")+"</div>":i("这趟没有单独保存出发时的背包。")
;const w=r.before?d(r,r.before,"before",m):"";const b=le(r.day)&&Number.isFinite(r.departedAt)&&r.day!==K(new Date(r.departedAt))?i("出发记录日 · "+s(r.day)):""
;const k=le(r.endedDay)&&r.day!==r.endedDay?" · 记录日 "+X(r.endedDay):"";const x=!Array.isArray(c.at(-1)?.bag)&&Array.isArray(r.bag)?i("结束时随身 · "+(t(e(r.bag).filter(e=>!e.status))||"无"))+f(r.bag):""
;return'<article class="trip-detail"><p class="trip-date"><span>'+l(r)+"</span>"+(o.length?"<span>确认到达 "+o.length+" 站</span>":"")+"</p>"+h+y+b+v+w+'<ol class="trip-stops">'+c.map(e=>u(r,e,m)).join("")+'<li class="trip-end">本次出行已结束'+k+x+"</li></ol></article>"
}function m(t){const s=e(S.meta.tripHistory?.trips).reverse();const o=le(t)?s.filter(e=>e.day===t):s;const c=co();let d=0,u=0;function f(s){const m=o[s],h=20
;const y="<header>"+(m&&o.length>1?r("all","‹ "+(le(t)?"当天":"全部")):"<span></span>")+'<h2 tabindex="-1">出行记录</h2>'+r("close","关闭")+"</header>";let g
;if(m)g=p(m);else if(!o.length)g=i(le(t)?"这一天还没有已结束的出行。":"结束一趟出行后，可以在这里回看。");else{const t=o.slice(d,d+h).map((t,s)=>{const i=a(t),o=e(t.stops);const c=i.length?n(i):o.length?"核对记录 · "+n(o):"未保存站次"
;return r(d+s,"<small>"+l(t)+"</small><span>"+c+"</span>")}).join("")
;g='<div class="trip-list">'+t+'</div><div class="trip-pages">'+(d?r("newer","较新出行"):"")+(d+h<o.length?r("older","更早出行"):"")+"</div>"}
po('<section class="trip-archive" aria-label="出行记录">'+y+g+"</section>");const v=c.querySelector(".trip-archive");v.querySelector("h2").focus({preventScroll:true});c.scrollTop=m?0:u
;v.addEventListener("click",e=>{const t=e.target.closest("[data-trips]");if(!t)return;const n=t.dataset.trips;if(n==="close")return fo();if(n==="all")return f(-1);if(n==="older"||n==="newer"){u=0
;d+=n==="older"?h:-h;return f(-1)}u=c.scrollTop;f(Number(n))})}f(le(t)&&o.length>1?-1:0)}document.addEventListener("click",e=>{const t=e.target.closest("[data-trip-history]")
;if(t&&t.isConnected)m(t.dataset.tripHistory)})})();function ep(e){const t=e.find(([e,t])=>e==="meta"&&t==="planning");const n=S.meta.planning||{}
;if(!t&&!e.some(([e,t,n])=>e==="days"&&JSON.stringify(S.days[t]?.plan)!==JSON.stringify(n?.plan)))return;const a=t?t[2]:{...n},s=Y();if(!a?.tasks)return
;const i=new Map(e.filter(e=>e[0]==="days").map(e=>[e[1],e[2]]));const r=new Set([...a.tasks,...n.tasks||[]].map(e=>e.day).filter(e=>e>s));const o=(e,t,n)=>({primary:e.primary?.[t]||"",
tasks:(e.tasks||[]).filter(e=>e.day===t&&!e.cancelled&&!e.done&&!e.forward&&!e.held).map(e=>{const a=[t,$(t,1)].flatMap(t=>((n.has(t)?n.get(t):S.days[t])?.plan||[]).filter(t=>t.taskId===e.id));return{
id:e.id,title:e.title,slot:a.length?a.map(e=>e.start+"–"+e.end).join("、"):"",first:e.first||""}})});for(const s of r){const r=o(a,s,i);if(JSON.stringify(r)===JSON.stringify(o(n,s,new Map)))continue
;if(!t&&!e.some(e=>e[0]==="meta"&&e[1]==="planning"))e.push(["meta","planning",a]);a.prepared={...a.prepared};if(r.tasks.length)a.prepared[s]={...r,at:Date.now()};else delete a.prepared[s]
;if(!Object.keys(a.prepared).length)delete a.prepared}}function tp(e,t){if(e>Y())return"";const n=S.meta.planning||{},a=(n.tasks||[]).filter(t=>t.day===e);const s=(n.moves||[]).filter(t=>t.from===e)
;const i=(S.meta.reflows?.records||[]).filter(t=>t.day===e);const r=n.prepared?.[e],o=S.meta.reflows?.original?.[e];const c=r?.tasks||o?.tasks||[]
;const l=Object.values(S.meta.interruptions?.byTask||{}).flat().filter(t=>t.at&&Y(new Date(t.at))===e)
;const d=[...t.tl||[],...t.tlShort||[]],u=typeof Yc==="undefined"?d.reduce((e,t)=>e+Hr(t),0):Yc.facts(e).ms;const f=t=>typeof Yc!=="undefined"?Yc.facts(e,Yc.linked([{id:t
}])).ms:d.filter(e=>e.taskId===t).reduce((e,t)=>e+Hr(t),0);const p=Object.values(S.hyps).filter(t=>t.created===e||t.ev?.some(t=>t.date===e));let m=[],h=false;try{
if(Zf)m=Zf.model.rules(Zf.model.current()).filter(t=>t.createdAt&&Y(new Date(t.createdAt))===e)}catch{h=true}const y=S.meta.tripHistory?.trips?.some(t=>t.day===e)
;if(!(y||h||a.length||s.length||l.length||i.length||p.length||m.length||c.length||u))return"";const g=(e,t)=>"<p><small>"+F(e)+"</small><span>"+F(t)+"</span></p>";const v=r?.primary||n.primary?.[e]
;let w="";if(c.length){w+="<h3>"+(r?"提前安排 · "+X(Y(new Date(r.at)))+" "+G(r.at):"首次重排前")+"</h3>";for(const e of c.slice().sort((e,t)=>(e.slot||"99").localeCompare(t.slot||"99"))){
const t=(o?.parts||[]).filter(t=>t.row.taskId===e.id);const n=r?e.slot:t.length?t[0].row.start+"–"+t.at(-1).row.end:"";w+=g(n||"未定时",(e.id===r?.primary?"最重要 · ":"")+e.title)}}if(a.length||s.length){
w+="<h3>完成与去向</h3>";for(const e of a){const n=f(e.id);if(typeof Yc!=="undefined"&&e.versions){const t=Yc.compare(e)
;w+=g(e.title,[e.outcome,e.feedback,e.next,"原时段内 "+t.original,"调整后时段内 "+t.current].filter(Boolean).join(" · "))}
w+=g(e.done?"已完成":e.forward?"已转后续":e.pending?"待补结果":e.held?"搁置":e.cancelled?"已撤下":(t.plan||[]).some(t=>t.taskId===e.id&&t.flex===false)?"未标完成":"未完成",(!r&&e.id===v?"当前重点 · ":"")+e.title+(n?" · "+zr(n):""))
}for(const e of s)w+=g("已改期",e.title+" → "+X(e.to)+(e.at?" · "+G(e.at)+" 调整":"")+(f(e.id)?" · "+zr(f(e.id)):""))}if(l.length||i.length)w+="<h3>中断与调整</h3>";for(const t of l){
const a=(n.tasks||[]).find(e=>e.id===t.taskId)?.title||"当时的任务";const s={pending:"待继续",resumed:(t.closedAt?(Y(new Date(t.closedAt))===e?"":X(Y(new Date(t.closedAt)))+" ")+G(t.closedAt)+" ":"")+"已继续",
done:"已完成",cancelled:"已取消",replaced:"已更新"}[t.status]||"已结束等待";w+=g(G(t.at)+" 中断",a+" · "+s+(t.note?"\n"+t.note:""))}for(const e of i){
w+=g(G(e.at)+" 调整",(e.rows||[]).filter(e=>e.changed).map(e=>e.title+"　"+(e.before||"未定时")+" → "+(e.after||"暂不安排")).join("\n")+(e.undoneAt?"\n"+G(e.undoneAt)+" 已撤销":""))}
if(p.length||m.length)w+="<h3>假设、证据与提醒</h3>";for(const t of p){w+=g("当前假设",ce(t));for(const n of t.ev||[])if(n.date===e)w+=g(n.kind==="sup"?"支持":"反例",Sn(n))}if(h)w+=g("提示","暂时读不到清单，其他记录仍可查看。")
;for(const e of m)w+=g("新增提醒",e.name+(e.off||e.sceneOff?"（已停用）":""))
;w+='<div class="trace-links">'+(y?'<button type="button" data-trip-history="'+F(e)+'">当日出行 ›</button>':"")+'<a href="#tl?date='+e+'">查看时序 ›</a>'+(p.length?'<a href="#hyps">假设 ›</a>':"")+(m.length?'<a href="#design">设计 ›</a>':"")+"</div>"
;return'<details class="trace-day"'+Vi("trace:"+e)+"><summary>计划与实际<span>"+(u?"已记 "+zr(u)+(typeof Yc==="undefined"?"":Yc.explain(Yc.facts(e))):"展开回看")+"</span></summary><div>"+w+"<small>计划与投入按凌晨 4 点分日。未记录的时间不代表没有行动。</small></div></details>"
}function np(e=false){const t=S.meta.pendingTimer?'<a class="timer-resume" href="#records">上次计时待确认，点此核对时间 ›</a>':""
;return t+(Zf?Xf.home(e):'<section class="card">清单资源未加载，请检查本地应用文件。<a href="#review">去复盘</a></section>')}function ap(){return np()}function sp(e,t){if(e===Y())return(new Date).toISOString()
;const n=/^(\d{1,2}):(\d{2})/.exec(t||"")||[0,"12","00"];return new Date(U.instant(e+"T"+J(+n[1])+":"+n[2])).toISOString()}function ip(){if(!ve){me("还在打开记录本，稍等几秒再存。");return false}return true}
function rp(e){const t=Y();return e>t?"eve":e===t?"morning":"late"}async function op(e,t,n=false,a="",s=false){if(!Se||Ie.reviewSaving||Se.data._reviewConflict||!ip())return
;const i=Se,r=i.type+":"+i.key;Ie.reviewSaving=true;B("#workspace").inert=true;try{await yo(e,[],[[z,r]])}catch(e){if(Se===i&&Se.dirty)Cs()
;me(e.message?.includes("另一个页面")?e.message:"复盘保存失败，文字还在，请重试。");return}finally{Ie.reviewSaving=false;B("#workspace").inert=false}if(!s&&t?.type==="day"&&typeof Lf!=="undefined")Lf.onReview(i.key)
;if(!s&&t?.type==="event"&&typeof Lf!=="undefined")Lf.additional("event",t.id);Jt(s?t:null);if(s&&!await Ft(t))a="已从本机记录删除，旧备份或草稿未能清理。";if(Se!==i){if(Ee[r]===i.data){delete Ee[r];zt()}return}ys()
;Ie.skipOpen=false;Ie.deleteReview=null;if(t.type==="day")xe=t.id.slice(0,10);render();window.scrollTo(0,0);if(!n){me(a||"复盘已保存。");return}try{await Qf.start(t)}catch{me("复盘已保存，可从原文重新打开提醒预览。")}}
const A={remind(){if(!Se||Ie.reviewSaving||!["evening","event","min"].includes(Se.type))return;if(!Se.dirty){const e=Se.type==="event"?{type:"event",id:Se.key}:{type:"day",
id:S.days[Se.key]?.evening?.sourceId||Se.key};if(fs(e)&&!Ee[Se.type+":"+Se.key]){ys();render();return Qf.start(e)}}return A[Es[Se.type]](true)},savedRemind(e){if(Ie.reviewSaving)return
;const{type:t,id:n}=e.dataset,a={type:t,id:n};if(!fs(a))return me("原记录已删除。");if(Se?.dirty&&ys(true)===false)return;return Qf.start(a)},reviewDesigns(e){if(Se?.dirty&&ys(true)===false)return
;return Qf.week(e.dataset.key)},loadReviewDraft(){if(Se)hs(Se.type,Se.key)},discardOldReview(){if(!Se)return;const{type:e,key:t}=Se;ys();if(e==="event"&&!S.events[t])return render();hs(e,t)},
askDeleteDay(){Ie.deleteReview=Se.key;render()},cancelDeleteDay(){Ie.deleteReview=null;render()},deleteDayReview(){if(!Se||Ie.deleteReview!==Se.key)return;const e=Se.key,t=se(e);if(!t.evening)return
;const n=t.evening.sourceId||e;t.evening=null;return op([["days",e,t]],{type:"day",id:n},false,"当天复盘已删除。",true)},theme(e){ci.theme=e.dataset.v;Ta();qa(ci.theme);render()},monthFinish(e){
const t=!Ie.open.has("month:finish");Ki("month:finish",t);e.setAttribute("aria-expanded",String(t));B("#month-finish").hidden=!t},monthInfo(e){const t=!Ie.open.has("month:info");Ki("month:info",t)
;e.setAttribute("aria-expanded",String(t));B("#month-info").hidden=!t},summaryClose(){ns()},dismissReminder(e){const t=Y(),n=ci.predDismiss;ci.predDismiss={date:t,
types:Array.from(new Set((n&&n.date===t&&Array.isArray(n.types)?n.types:[]).concat(e.dataset.v)))};Ta();render()},reviewExcerpt(e){const t="excerpt:"+e.dataset.key,n=!Ie.open.has(t);Ki(t,n)
;B("#review-excerpt").classList.toggle("expanded",n);e.textContent=n?"收起摘录":"展开摘录";e.setAttribute("aria-expanded",String(n))},reviewMenu(e){const t=B("#day-actions");t.dataset.key=e.dataset.key
;t.dataset.from="review";t.showModal()},summaryMenu(){if(!Ie.moreDay)return;const e=B("#day-actions");e.dataset.key=Ie.moreDay;e.dataset.from="summary";e.showModal()},hypMenu(e){os(e.dataset.id)},
hypMenuClose(){rs()},hypFilter(e){Ie.hypFilter=e.dataset.v;render()},dayActionsClose(){is()},summaryWord(){const e=B("#day-actions").dataset.key;is();A.wordDay({dataset:{key:e}})},summaryCopy(){
const e=B("#day-actions").dataset.key;is();if(B("#day-actions").dataset.from!=="review")ns(true,false);A.copy({dataset:{key:e}})},moreOpen(e){const t=e.dataset.key,n=e.dataset.section
;if(!le(t)||!Object.prototype.hasOwnProperty.call(fa,n))return;Ie.moreReturn={day:t,section:n,scroll:window.scrollY,month:Ie.moreMonth};history.replaceState(null,"",ma(t));location.hash=ma(t,n)},
moreBack(e){const t=e.dataset.key,n=Ie.moreReturn;if(n&&n.day===t&&n.section===e.dataset.section)history.back();else{history.replaceState(null,"",ma(t));mp()}},fold(e){
ui(e,e.getAttribute("aria-expanded")!=="true")},capExpand(e){const t=e.getAttribute("aria-expanded")!=="true";document.querySelectorAll('[data-act="capExpand"]').forEach(t=>{
if(t!==e&&t.getAttribute("aria-expanded")==="true")ui(t,false)});Array.from(Ie.open).filter(e=>e.startsWith("cap:")).forEach(e=>Ie.open.delete(e));ui(e,t)},deleteCap(e){Ci(e.dataset.key,e.dataset.id)
},async undoCap(){if(mo.undo){const e=mo.undo;clearTimeout(e.timer);mo.undo=null;ji();try{await e.run()}catch{me("撤销失败。")}}else qi()},weekPick(e){Fs=false;$s(e.dataset.key)},weekMove(e){
ii(+e.dataset.v)},captureToggle(e){const t=document.getElementById(e.getAttribute("aria-controls"));if(!t)return;const n=e.getAttribute("aria-expanded")!=="true";Ki(e.dataset.uiOpen,n);t.hidden=!n
;e.setAttribute("aria-expanded",String(n));e.querySelector(".capture-label").textContent=n?e.dataset.closeLabel:e.dataset.openLabel;e.querySelector(".capture-sign").textContent=n?"−":"＋"},open(e){
const t=null;if(e.dataset.type==="evening"||e.dataset.type==="min"||e.dataset.type==="morning")hs(e.dataset.type,e.dataset.key,t)},writingStep(e){const t=B("#writing-"+e.dataset.v);if(t){t.focus({
preventScroll:true});t.scrollIntoView({block:"start",behavior:Us()?"auto":"smooth"})}},cancel(){if(ys(true)===false)return;if(ke==="week"){location.hash="#more";return}render();window.scrollTo(0,0)},
pick(e){if(!Se)return;let t=e.dataset.v;if(/^\d+$/.test(t)&&e.dataset.f==="inten")t=+t;const n=fe(Se.data,e.dataset.f)
;ue(Se.data,e.dataset.f,n===t?["D.op","D.str","hypKind"].includes(e.dataset.f)?n:"":t);Se.dirty=true;Ee[Se.type+":"+Se.key]=Se.data;Bt();render()},tog(e){if(!Se)return
;const t=(fe(Se.data,e.dataset.f)||[]).slice(),n=e.dataset.v,a=t.indexOf(n);if(a>=0)t.splice(a,1);else t.push(n);ue(Se.data,e.dataset.f,t);Se.dirty=true;Ee[Se.type+":"+Se.key]=Se.data;Bt();render()},
more(){Se.data.more=true;render();const e=B("#f-quote");if(e)e.focus()},moment(e){const t=e.dataset.v,n=Se.data;n.C=n.C||{};n.C.src=n.C.src===t?"":t;if(t.startsWith("cap:")&&n.C.src===t){
const e=S.days[Se.key],a=e&&(e.caps||[]).find(e=>e.id===t.slice(4));if(a){if(!n.C.fact)n.C.fact=a.fact||"";if(!n.C.quote)n.C.quote=a.quote||"";if(!n.C.body)n.C.body=(a.body||[]).join("、")
;if(!n.C.did)n.C.did=[a.did,a.wanted&&"想做没做："+a.wanted].filter(Boolean).join("；");if(!n.C.care)n.C.care=a.care||""}}if(t.startsWith("pred:")&&n.C.src===t){
const e=(S.days[Se.key].preds||[]).find(e=>e.id===t.slice(5));if(e&&!n.C.fact)n.C.fact=n.R[e.id]&&n.R[e.id].a?"预测「"+e.text+"」，实际："+n.R[e.id].a:""}Se.dirty=true;Ee[Se.type+":"+Se.key]=n;Bt();render()},
testHyp(e){const t=S.hyps[e.dataset.id];if(!t)return;const n=Se.data;if(n.hid===t.id){n.hid=null}else{n.hid=t.id;n.specific=ce(t).replace("我可能会","我会")}Se.dirty=true;Ee[Se.type+":"+Se.key]=n;Bt()
;render()},async saveMorning(){if(!ip())return;const e=Se.key,t=Se.data,n=se(e),a=(new Date).toISOString(),s=rp(e);if(![t.change,t.emotion,t.specific].some(e=>e?.trim())){me("至少写一条新预测。");return}
n.preds??=[];[["change",t.change],["emotion",t.emotion],["specific",t.specific]].forEach(e=>{const i=(e[1]||"").trim();if(i)n.preds.push({id:te(),kind:e[0],text:i,
hid:e[0]==="specific"?t.hid||null:null,at:a,src:s,result:"",actual:""})});if(!n.preds.length){me("至少写一条。");return}if(Ie.predSaving)return;const i=Se;Ie.predSaving=true;B("#workspace").inert=true;try{
await yo([["days",e,n]],[],[[z,"morning:"+e]]);if(Se===i){ys();render()}me("存好了。晚上见。")}catch(e){me(e.message||"预测未保存，文字还在。")}finally{Ie.predSaving=false;B("#workspace").inert=false}},delPred(e){
if(!ip())return;const{key:t,id:n}=e.dataset;const a=S.days[t]?.preds?.find(e=>e.id===n);if(!a||a.result)return;Me=Me.then(async()=>{if(d.signal.aborted)return
;const e=se(t),s=e.preds.findIndex(e=>e.id===n);if(s<0)return;if(e.evening||!Ne(e.preds[s],a)){me("预测已变化，请重新核对。");return}e.preds.splice(s,1);await Nt("days",t,e)}).catch(()=>{});return Me},
async saveEvening(e=false){if(!ip())return;const t=Se.key,n=ne(Se.data),a=se(t),s=(new Date).toISOString(),i=a.evening&&a.evening.mode==="std"?a.evening:null;cp(a,n.R);delete n._reviewBase;const r={
...i,reviewRevision:te(),sourceId:i?i.sourceId||t:t+"|"+te(),mode:"std",at:i?i.at:s,edited:i?s:null,after:n.after||"",surprise:(n.surprise||"").trim(),raw:n,D:i?i.D:null,E:i?i.E:null};const o=[]
;if(!i||!i.D||i.D.op==="none"){r.D=lp(t,n.D,o)}r.E=dp(t,n.E,i&&i.E,o);a.evening=r;delete a.skip;a.skip=null;return op([["days",t,a],...o],{type:"day",id:r.sourceId},e===true,up(r.D))},
async saveMin(e=false){if(!ip())return;const t=Se.key,n=ne(Se.data),a=se(t),s=(new Date).toISOString(),i=a.evening&&a.evening.mode==="min"?a.evening:null;cp(a,n.R);delete n._reviewBase;const r={...i,
reviewRevision:te(),sourceId:i?i.sourceId||t:t+"|"+te(),mode:"min",edited:i?s:null,at:i?i.at:s,late:t<Y(),after:n.after||"",raw:n,D:i?i.D:null};const o=[]
;if((!i||!i.D||i.D.op==="none")&&((n.D.sit||"").trim()||(n.D.rea||"").trim()))r.D=lp(t,{op:"new",sit:n.D.sit,rea:n.D.rea,review:r.sourceId},o);a.evening=r;a.skip=null;return op([["days",t,a],...o],{
type:"day",id:r.sourceId},e===true,up(r.D))},skipOpen(){Ie.skipOpen=!Ie.skipOpen;render()},async skip(e){if(!ip())return;const t=se(e.dataset.key);t.skip={reason:e.dataset.v,
at:(new Date).toISOString()};Ie.skipOpen=false;render();try{await Nt("days",e.dataset.key,t);me("留白也收好了。下次想写时再来。")}catch(e){}},async saveCap(){if(!ip()||!Se||Se.type!=="capture"||Ie.capSaving)return
;const e=ne(Se.data);if(!(e.fact||"").trim()&&!(e.quote||"").trim()&&!(e.emos||[]).length){me("至少写一句发生了什么，或者点一个情绪。");return}const t=Se.key!=="new"
;const n=Y(),a=t?Se.key.split("|")[0]:xe>n?n:xe,s=t?Se.key.split("|")[1]:te();const i=se(a),r=i.caps.find(e=>e.id===s);const o={...r,id:s,at:r?r.at:sp(a,e.time),fact:(e.fact||"").trim(),
emos:e.emos||[],inten:e.inten||0,quote:(e.quote||"").trim(),body:e.body||[],did:(e.did||"").trim(),wanted:(e.wanted||"").trim(),care:(e.care||"").trim(),tags:e.tags||[],
hyp:e.hyp&&S.hyps[e.hyp]?e.hyp:null,hypKind:e.hypKind==="con"?"con":"sup"};o.done=!!(o.quote||o.care);i.caps=r?i.caps.map(e=>e.id===s?o:e):i.caps.concat([o]);const c=Mn(a,o,r);const l=Se
;Ie.capSaving=true;const d=B('[data-act="saveCap"]');if(d){d.disabled=true;d.textContent="正在保存…"}try{await yo([["days",a,i],...c],[],[[z,l.type+":"+l.key]]);delete Ee[l.type+":"+l.key];zt()
;if(typeof Lf!=="undefined")Lf.additional("capture",a,i.caps.findIndex(e=>e.id===s));if(!t)li();Ie.capSaving=false;if(Se===l){Se=null;Ie.fresh=s;ke="capture";xe=a
;if(location.hash!=="#capture")history.replaceState(null,"","#capture");Ai();render();const e=B("#f-fact");if(e){e.focus({preventScroll:true});Di()}}
me(o.hyp?"记下了，也给 "+yn(S.hyps[o.hyp])+" 记了一条"+(o.hypKind==="con"?"反例":"支持")+"。":"记下了。")}catch(e){Ie.capSaving=false;if(Se===l)render();me("这次没存好，内容还在，请稍后再试。")}},editCap(e){
const t=e.dataset.key,n=S.days[t],a=n&&n.caps.find(t=>t.id===e.dataset.id);if(!a)return;Se=null;ke="capture";if(location.hash!=="#capture")history.replaceState(null,"","#capture")
;const s="capture:"+t+"|"+a.id;Se={type:"capture",key:t+"|"+a.id,data:Ee[s]?ne(Ee[s]):Object.assign(ne(a),{more:true}),dirty:false};render();window.scrollTo(0,0)},delCap(){
if(!Se||Se.type!=="capture"||Se.key==="new")return;const e=Se.key.split("|");Ci(e[0],e[1])},async saveWeek(){if(!ip()||!Se||Ie.reviewSaving)return;const e=Se.key,t=Se,n=ne(Se.data)
;n.at=(new Date).toISOString();Ie.reviewSaving=true;try{await yo([["weeks",e,n]],[],[[z,"week:"+e]]);if(Se===t){delete Ee["week:"+e];zt();Se.dirty=false;render()}
if(typeof Lf!=="undefined")Lf.additional("week",e);me("已保存周复盘。")}catch(e){me(e.message||"未能保存周复盘，文字还在。")}finally{Ie.reviewSaving=false}},weekNav(e){Cs();const t=$(Se.key,+e.dataset.v);Ie.weekKey=t
;Se=null;render()},goWeek(e){Ie.weekKey=e.dataset.key;Se=null;if(location.hash==="#week"){ke="week";render()}else location.hash="#week"},hypNew(){Ie.hypNew||={};render();B("#hn-sit")?.focus()},
hypNewCancel(){Ie.hypNew=false;Nn();render()},async hypNewSave(){const e=B("#hn-sit").value.trim(),t=B("#hn-rea").value.trim(),n=B("#hn-ev").value.trim();if(!e||!t)return me("情境和反应都要写。");const a=bn({
no:wn(),sit:e,rea:t,ev:n?[{date:Y(),kind:"sup",note:n,str:"strong"}]:[]});return Pn([["hyps",a.id,a],["meta","counters",{...S.meta.counters,hypSeq:a.no}]],()=>{Ie.hypNew=false;Ie.hypFilter="test"
},"加进清单了，编号 "+yn(a)+"。")},hypAct(e){rs(false);const{id:t,v:n}=e.dataset;if(Ie.hypOpen?.id!==t||Ie.hypOpen.act!==n){if(Rn())return;Ie.hypOpen={id:t,act:n,str:"strong"}}render()
;const a=Array.from(document.querySelectorAll("[data-hyp-id]")).find(e=>e.dataset.hypId===t);(B("#hx-note")||B("#hx-text")||B("#ex-note")||a?.querySelector('.inline [data-act="hypClose"]'))?.focus()},
hypStr(e){if(Ie.hypOpen)Ie.hypOpen.str=e.dataset.v;Nn();render();B("#hx-note")?.focus()},hypClose(){if(Ie.hypOpen?.ei!=null&&Rn())return;Ie.hypOpen=null;Nn();render()},evEdit(e){
if(Ie.hypOpen?.ei!=null&&Rn())return;const t=Ie.hypOpen,n=t&&S.hyps[t.id],a=+e.dataset.i,s=n&&(n.ev||[])[a];if(!s)return;t.ei=a;t.del=null;t.fp=JSON.stringify(s);t.draft={date:s.date||Y(),
kind:s.kind==="con"?"con":"sup",str:s.str==="weak"?"weak":"strong",note:Sn(s)};render();const i=B("#ex-note");if(i)i.focus()},evPick(e){Tn();const t=Ie.hypOpen;if(!t||!t.draft)return
;t.draft[e.dataset.f]=e.dataset.v;Nn();render()},evDelAsk(e){if(Ie.hypOpen?.ei!=null&&Rn())return;const t=Ie.hypOpen,n=t&&S.hyps[t.id],a=+e.dataset.i,s=n&&(n.ev||[])[a];if(!s)return;t.del=a;t.ei=null
;t.fp=JSON.stringify(s);render()},evCancel(){const e=Ie.hypOpen;if(e){e.ei=null;e.del=null;delete e.draft;delete e.fp}Nn();render()},async evSave(){if(!ip())return;Tn();const e=Ie.hypOpen
;if(!e||e.ei==null)return;const t=e.draft||{};if(!/^\d{4}-\d{2}-\d{2}$/.test(t.date||"")){me("日期没填好。");return}const n=qn(e.ei);if(!n)return;const{o:a,h:s,cur:i}=n,r=a.ei
;if(t.date!==i.date&&t.date>Y()){me("日期不能是以后的日子。");return}const o=Object.assign({},i,{date:t.date,kind:t.kind==="con"?"con":"sup",str:t.str==="weak"?"weak":"strong",note:(t.note||"").trim()})
;if(typeof i.src==="string"&&i.src.startsWith("review:")){if(o.note.trim()===Sn(i).trim())o.note=i.note;else delete o.src}if(JSON.stringify(o)===JSON.stringify(i)){a.ei=null;render();me("没有改动。")
;return}if(i.src?.startsWith("arc:"))delete o.src;s.ev=s.ev.slice();s.ev[r]=o;s.updated=(new Date).toISOString();const c=[["hyps",s.id,s]],l=An(i);if(l&&l.cap.hyp===s.id&&o.kind!==i.kind){
const e=ne(S.days[l.k]);e.caps=e.caps.map(e=>e.id===l.id?Object.assign({},e,{hypKind:o.kind}):e);c.push(["days",l.k,e])}return Pn(c,()=>{a.ei=null;delete a.draft;delete a.fp},"改好了。")},async evDel(){
if(!ip())return;const e=Ie.hypOpen;if(!e||e.del==null)return;const t=qn(e.del);if(!t)return;const{o:n,h:a,cur:s}=t,i=n.del;a.ev=a.ev.filter((e,t)=>t!==i);a.updated=(new Date).toISOString()
;const r=[["hyps",a.id,a]],o=An(s);if(o&&o.cap.hyp===a.id){const e=ne(S.days[o.k]);e.caps=e.caps.map(e=>e.id===o.id?Object.assign({},e,{hyp:null}):e);r.push(["days",o.k,e])}return Pn(r,()=>{n.del=null
;delete n.fp;if(!a.ev.length)Ie.hypOpen=null},"删掉了这条证据。")},async hypEv(e){const t=ne(S.hyps[e.dataset.id]);if(!t)return
;const n=B("#hx-note").value.trim(),a=Ie.hypOpen?.str==="weak"?"weak":"strong",s=e.dataset.v;t.ev=(t.ev||[]).concat([{date:Y(),kind:s,note:n,str:a}]);t.updated=(new Date).toISOString()
;return Pn([["hyps",t.id,t]],()=>{Ie.hypOpen=null},s==="con"?"反例记下了。":"支持证据已保存。")},async hypStatus(e){rs();if(Rn())return;const t=ne(S.hyps[e.dataset.id]);if(!t)return;t.status=e.dataset.v
;t.updated=(new Date).toISOString();return Pn([["hyps",t.id,t]],()=>{Ie.hypOpen=null})},async hypRevise(e){if(!ip())return;const t=ne(S.hyps[e.dataset.id]);if(!t)return
;const n=(B("#hx-text").value||"").trim();if(!n){me("改写后的版本不能是空的。");return}if(Wn(n,ce(t))){me("还没改动。");return}const a=Y();kn(t,a);t.text=n;t.sit=null;t.rea=null;t.ev=[];t.revisedOn=a;t.verBy=null
;t.status="test";t.updated=(new Date).toISOString();t.reviewRevision=te();return Pn([["hyps",t.id,t]],()=>{Jt();Ie.hypOpen=null},yn(t)+" 已改写，原文保留在历史中。")},async hypDel(e){const t=e.dataset.id
;return Pn([["hyps",t]],async()=>{Ie.hypOpen=null;const e={type:"hyp",id:t};Jt(e);if(!await Ft(e))me("已删除，旧备份未能清理。")})},logOpen(e){Ie.logOpen=Ie.logOpen===e.dataset.key?null:e.dataset.key;render()},
copy(e){const t=e.dataset.key;sr((Qi(t)||"【复盘日 "+t+" "+ee(t)+"】\n今天还没有记录。")+"\n\n"+er()+"\n\n"+tr+"\n"+ar)},copyAll(){const e=pn().filter(e=>e<=Y()).sort()
;sr(e.map(Qi).filter(Boolean).join("\n\n")+"\n\n"+er())},closeCopy(){Ie.copy=null;render()},newEvent(){hs("event","new");if(Se&&Se.type==="event"&&!S.events[Se.key]&&!Se.data.capRef&&xe<=Y()){
Se.data.date=xe;render()}},selDay(e){$s($(xe,+e.dataset.v))},selToday(){$s(Gs())},calToggle(){Ie.cal=!Ie.cal;Ie.calMonth=xe.slice(0,7);render()},calMonth(e){const t=+e.dataset.v
;if(e.dataset.mode==="pick"){Ie.calMonth=va(Ie.calMonth||xe.slice(0,7),t);render();const e=B('#day-picker [data-act="calMonth"][data-v="'+t+'"]');if(e&&!e.disabled)e.focus({preventScroll:true})
;ba("#day-picker .calendar-grid, #day-picker .calhead > span",t);return}as(t)},calPick(e){const t=e.dataset.key;if(e.dataset.mode==="pick"){Ie.cal=false;if(t===xe)render();else $s(t)
;B("#day-label").focus({preventScroll:true});return}ts(t)},goDay(e){const t=e.dataset.key;xe=t>$(Y(),1)?Y():t;Ie.cal=false;const n="#"+e.dataset.v;if(location.hash===n)mp();else location.hash=n},
eventFromCap(e){const t=un(e.dataset.key,e.dataset.id);hs("event",t?t.id:"new|"+e.dataset.key+"|"+e.dataset.id)},editEvent(e){hs("event",e.dataset.id)},evCap(e){const t=e.dataset.v.split("|")
;hn(Se.data,t[0],t[1]);Se.dirty=true;Ee[Se.type+":"+Se.key]=Se.data;Bt();render()},delEventAsk(){Se.data._del=true;render()},delEventNo(){Se.data._del=false;render()},async delEvent(){
if(!Se||Se.type!=="event"||!S.events[Se.key])return;const e=Se.key,t=[["events",e]],n=mn(S.events[e].capRef);if(n?.c.reviewId===e){const e=se(n.k);delete e.caps.find(e=>e.id===n.c.id).reviewId
;t.push(["days",n.k,e])}return op(t,{type:"event",id:e},false,"已删除单件复盘。",true)},async saveEvent(e=false){if(!ip())return;const t=ne(Se.data),n=Y(),a=S.events[Se.key]||null
;const s=(t.title||"").trim(),i=(t.facts||"").trim();if(!s&&!i){me("至少写一句是什么事。");return}const r=a?a.id:te(),o=(new Date).toISOString();let c=/^\d{4}-\d{2}-\d{2}$/.test(t.date||"")?t.date:n;if(c>n)c=n
;const l=[];const d=a&&a.Dres&&a.Dres.op!=="none"?a.Dres:lp(c,t.D,l);const u=e=>(e||"").trim();const f={...a,reviewRevision:te(),id:r,date:c,created:a?a.created:o,updated:o,capRef:t.capRef||null,
title:s||i.slice(0,30),facts:i,quote:u(t.quote),emos:t.emos||[],inten:t.inten||0,body:t.body||[],expect:u(t.expect),gap:u(t.gap),fork:u(t.fork),alt:u(t.alt),why:u(t.why),care:u(t.care),
friend:u(t.friend),nextIf:u(t.nextIf),nextThen:u(t.nextThen),after:t.after||"",D:t.D,Dres:d};f.done=!!(f.fork||f.care||f.nextThen||d&&d.op!=="none");if(!a&&f.capRef){const e=mn(f.capRef);if(e){
if(un(e.k,e.c.id))return me("这条随手记已有复盘，请打开原文。");const t=se(e.k);t.caps.find(t=>t.id===e.c.id).reviewId=r;l.push(["days",e.k,t])}}return op([["events",r,f],...l],{type:"event",id:r},e===true,up(d))},
async wordEvent(e){const t=S.events[e.dataset.id];if(!t)return;if(!De){me("这里不能保存文件，可以先用「复制给 Claude」把文字留下来。");return}let n;try{n=Er(vr(t))}catch(e){me("生成 Word 时出错了，先用「复制给 Claude」把文字留下来。");return}
const a=String(t.title||"").replace(/[\\\/:*?"<>|\s]+/g,"").slice(0,14);try{await De.save({filename:"单件复盘-"+t.date+(a?"-"+a:"")+".docx",data:n});me("Word 保存好了。")}catch(e){
if(e&&e.code==="declined")return;me("没保存成功，可以先用「复制给 Claude」把文字留下来。")}},copyEvent(e){const t=S.events[e.dataset.id];if(t)sr(wr(t)+"\n\n"+er()+"\n\n"+br+"\n"+ar)},async wordDay(e){if(!De){
me("这里不能保存文件，可以先用「复制给 Claude」把文字留下来。");return}const t=e.dataset.key;let n;try{n=Er(pr(t))}catch(e){me("生成 Word 时出错了，先用「复制给 Claude」把文字留下来。");return}try{await De.save({filename:"复盘-"+t+".docx",data:n})
;me("Word 保存好了。")}catch(e){if(e&&e.code==="declined")return;if(e&&e.code==="rate_limited")me("上一个保存窗口还开着，处理完再点一次。");else me("没保存成功，可以先用「复制给 Claude」把文字留下来。")}},async export(){
if(!await Mr("导出的 JSON 含未加密的私人记录，可能包括对话。确定继续？"))return;try{const{snap:e,created:t}=await kt();const n=JSON.stringify({app:"自我观察本",exportedAt:t,...e.cols},null,2);await Wt("自我观察本-全部数据-"+Y()+".json",n)
;me("已请求保存 JSON，请检查文件。")}catch(e){if(e?.code!=="declined")me("没有完成导出，请核对保存中的内容后重试。")}},impOpen(){hs("import","new")},impParse(){const e=Se.data,t=B("#f-text");if(t)e.text=t.value;const n=Fn(e.text)
;if(n.error){e.err=[n.error];e.a=null;render();return}const a=Jn(n.obj);if(a.length){e.err=a;e.a=null;render();return}e.err=null;e.a=n.obj;e.mode=fn(n.obj.date).length?null:"add";e.tmr=true
;Ee[Se.type+":"+Se.key]=e;Bt();render();window.scrollTo(0,0)},impBack(){Se.data.a=null;Se.data.err=null;render()},impMode(e){Se.data.mode=e.dataset.v;render()},impTmr(){Se.data.tmr=!Se.data.tmr
;render()},async impCommit(){if(!ip()||!Se||!Se.data.a)return;const e=Se.data,t=e.a,n=fn(t.date);if(n.length&&!e.mode){me("先选「覆盖」还是「另存一条」。");return}
const a=e.mode&&e.mode!=="add"?S.archives[e.mode]:null;const s=$n(t,a);if(s.errors.length){render();return}const i=(new Date).toISOString();const r={id:s.recId,date:t.date,time:t.time||"",
chat_link:t.chat_link||"",imported:i,data:t,applied:s.items,tmrPredId:null,resolvedQ:[]};const o=String(t.tomorrow_prediction||"").trim();if(o&&e.tmr){const e=$(t.date,1),n=s.days[e]||se(e)
;r.tmrPredId=te();n.preds=(n.preds||[]).concat([{id:r.tmrPredId,kind:"specific",text:o,hid:null,at:i,src:"eve",result:"",actual:"",arc:r.id}]);s.days[e]=n}if(Ie.importSaving)return;const c=Se,l=[]
;s.putIds.forEach(e=>l.push(["hyps",e,s.hs[e]]));s.delIds.forEach(e=>l.push(["hyps",e]));Object.keys(s.days).forEach(e=>l.push(["days",e,s.days[e]]));if(s.seq>vn())l.push(["meta","counters",{
...S.meta.counters,hypSeq:s.seq}]);l.push(["archives",r.id,r]);if(a)l.push(["archives",a.id]);Ie.importSaving=true;B("#workspace").inert=true;try{await yo(l);Jt();if(Se===c){ys()
;if(t.date<=$(Y(),1))xe=t.date;if(location.hash==="#review"){ke="review";render()}else location.hash="#review"}me("导入好了，归到 "+X(t.date)+(s.items.length?"，假设清单变了 "+s.items.length+" 处":"")+"。")}catch(e){
me("导入未保存。"+(e.message||"请重试。"))}finally{Ie.importSaving=false;B("#workspace").inert=false}},openDay(e){xe=e.dataset.key;if(location.hash==="#review")mp();else location.hash="#review"},
async qToggle(e){if(!ip())return;const t=ne(S.archives[e.dataset.id]);if(!t)return;const n=+e.dataset.v,a=new Set(t.resolvedQ||[]);if(a.has(n))a.delete(n);else a.add(n)
;t.resolvedQ=Array.from(a).sort((e,t)=>e-t);const s=Nt("archives",t.id,t);render();try{await s}catch(e){}},arcDelAsk(e){Ie.arcDel=e.dataset.id;render()},arcDelNo(){Ie.arcDel=null;render()},
async arcDel(e){if(!ip())return;const t=S.archives[e.dataset.id];if(!t)return;const n=ne(S.hyps)||{},a={};Yn(t,n,a);const s=Vn(n),i=[];s.putIds.forEach(e=>i.push(["hyps",e,n[e]]))
;s.delIds.forEach(e=>i.push(["hyps",e]));Object.keys(a).forEach(e=>i.push(["days",e,a[e]]));i.push(["archives",t.id]);try{await yo(i);Jt();Ie.arcDel=null;render();me("存档已删除。独立证据与已判预测保留。")}catch(e){
me("删除未保存。"+(e.message||"请重试。"))}}};function cp(e,t){e.preds=e.preds.map(e=>{const n=t&&t[e.id];return n?Object.assign({},e,{result:n.r||"",actual:(n.a||"").trim()}):e})}function lp(e,t,n){
if(!t||t.op==="none")return{op:"none"};const a=(new Date).toISOString();if(t.op==="new"){const a=(t.sit||"").trim(),s=(t.rea||"").trim();if(!a&&!s)return{op:"none"};const i=bn({no:wn(),
sit:a||"（情境没写）",rea:s||"（反应没写）",date:e,ev:[{date:e,kind:"sup",note:(t.ev||"").trim(),...t.review?{src:"review:"+t.review}:{},str:t.str==="weak"?"weak":"strong"}]});n.push(["hyps",i.id,i])
;n.push(["meta","counters",{...S.meta.counters,hypSeq:i.no}]);return{op:"new",hid:i.id,text:yn(i)+" "+ce(i),
line:'<div class="hmeta"><span class="hno">'+yn(i)+"</span></div>"+'<div class="hmeta"><span class="st test">新假设</span></div>'+na(i)}}if(t.op==="old"&&t.hid&&S.hyps[t.hid]){
const s=ne(S.hyps[t.hid]),i=t.kind==="con"?"con":"sup";s.ev=(s.ev||[]).concat([{date:e,kind:i,note:(t.ev||"").trim(),str:t.str==="weak"?"weak":"strong"}]);s.updated=a;n.push(["hyps",s.id,s]);return{
op:"old",hid:s.id,kind:i,text:yn(s)+" "+ce(s)+"（"+(i==="con"?"反例":"支持")+"）",
line:'<div class="hmeta"><span class="st '+(i==="con"?"revised":"test")+'">'+(i==="con"?"记了一次反例":"记了一次支持")+"</span></div>"+na(s)}}return{op:"none"}}function dp(e,t,n,a){t=t||{};const s={
watch:(t.watch||"").trim(),tmr:(t.tmr||"").trim(),predId:n?n.predId:null};const i=$(e,1);if(s.tmr||s.predId){const e=se(i);if(s.predId&&e.preds.some(e=>e.id===s.predId)){
if(s.tmr)e.preds=e.preds.map(e=>e.id===s.predId?Object.assign({},e,{text:s.tmr}):e);else{e.preds=e.preds.filter(e=>e.id!==s.predId);s.predId=null}}else if(s.tmr){s.predId=te();e.preds.push({
id:s.predId,kind:"specific",text:s.tmr,hid:null,at:(new Date).toISOString(),src:"eve",result:"",actual:""})}a.push(["days",i,e])}return s}function up(e){if(!e||e.op==="none")return""
;if(e.op==="new")return"写完了。新假设进了清单。";const t=S.hyps[e.hid];if(!t)return"写完了。";const n=sn(t,"sup"),a=sn(t,"con");if(e.kind==="con")return"记了一次反例。去清单里缩小它的条件。"
;if(t.status==="test"&&n>=3&&a===0)return"这条已经支持 "+n+" 次，可以在清单里升为「较可信」。";return"写完了。"}document.addEventListener("toggle",e=>{const t=e.target
;if(t.isConnected&&t.matches("details[data-ui-open]"))Ki(t.dataset.uiOpen,t.open)},true);document.addEventListener("click",e=>{const t=e.target.closest(".tabs a")
;if(t&&t.getAttribute("href")===(location.hash||"#home")){e.preventDefault();mp();return}const n=e.target.closest("[data-act]");if(!n)return
;const a=pc[n.dataset.act]||Cc[n.dataset.act]||dl[n.dataset.act];if(a){e.preventDefault();if(mo.busy)return;mo.busy=true;Promise.resolve().then(()=>a(n)).catch(e=>go(e.message||"保存失败。")).finally(()=>{
mo.busy=false});return}if(Ie.reviewSaving||Ie.hypSaving)return;if(!Md&&n.dataset.act==="aiOpen"){e.preventDefault();location.hash="#ai?day="+n.dataset.key;return}
const s=Md&&(qf[n.dataset.act]||vu[n.dataset.act])||A[n.dataset.act];if(s){e.preventDefault();s(n,e)}});document.addEventListener("input",e=>{if(ke==="hyps"&&!Se&&/^(hn|hx|ex)-/.test(e.target.id)){
_n(e.target);Nn()}const t=e.target;if(!Se||!t.dataset||!t.dataset.f)return;ue(Se.data,t.dataset.f,t.value);Se.dirty=true;if(t.id==="f-fact")Ei();Ee[Se.type+":"+Se.key]=Se.data;Bt()
;if(t.dataset.f==="specific"){const e=B("#w-specific");if(e)e.textContent=ks(t.value)}if(t.dataset.f==="E.tmr"){const e=B("#w-tmr");if(e)e.textContent=ks(t.value)}if(t.dataset.live==="hyp"){
const e=B("#w-hyp");if(e)e.textContent=xs((Se.data.D.sit||"")+(Se.data.D.rea||""))}});const fp={today:"pred",log:"more"};function pp(e){const t=(e||"#home").slice(1).split("?")[0],n=fp[t]||t
;return["home","plan","tl","memo","pred","capture","review","hyps","more","week","settings","design","records","chat","ai"].includes(n)&&(!["chat","ai"].includes(n)||Md)?n:"review"}function mp(e){
bp.reset();if(!Jf(e))hp()}function hp(){const e=ke;if(ke==="records")Ot.leave();if(ke==="home"&&!["plan","tl","home","capture"].includes(pp(location.hash)))Zf?.leave();if(ke==="memo"){
if(wc.dirty||Le.pending.size){const e=location.hash;history.replaceState(null,"",wc.doc?"#memo?id="+encodeURIComponent(wc.doc.id):"#memo");Ac().then(async()=>{await Promise.all([...Le.pending])
;if(ke==="memo"&&!wc.dirty&&!Le.writeError){history.replaceState(null,"",e||"#home");mp()}}).catch(()=>{});return}wc.doc=null}if(co().open)fo();yu();Vs();Ya();rs(false)
;if(B("#day-actions").open)B("#day-actions").close();ke=pp(location.hash);if(ke!=="hyps")Ie.designBack=null;if(ke==="tl"){const e=new URLSearchParams(location.hash.split("?")[1]).get("date")
;xe=le(e)?e:Xf.flow.mode==="axis"?K(new Date):Y()}if(ke==="capture"&&e!=="review"&&e!=="capture")xe=bp.dateFor("capture");jf();Ie.cal=false;if(ke==="ai"){
const e=new URLSearchParams(location.hash.split("?")[1]||"").get("day");ai.date=le(e)?e:xe;xe=ai.date}const t=pa(),n=ke==="more"&&!t.section&&t.day&&Ie.moreReturn&&Ie.moreReturn.day===t.day;if(t.day){
Ie.moreDay=t.day;Ie.moreMonth=n?Ie.moreReturn.month:t.day.slice(0,7)}if(Se&&Se.dirty){const e=Se.type+":"+Se.key;Ee[e]=Se.data;if(!Ne(Ht[e],Se.data))zt()}if(ke==="home")xe=Y();Se=null;Ie.copy=null
;Ie.arcDel=null;if(Ie.hypOpen?.act==="del")Ie.hypOpen=null;render(true);if(n){window.scrollTo(0,Ie.moreReturn.scroll);const e=B('#summary-content [data-section="'+Ie.moreReturn.section+'"]')
;if(e)e.focus({preventScroll:true});Qa()}else{window.scrollTo(0,0);if(ke==="hyps"&&Ie.focusHyp){const e=[...document.querySelectorAll("[data-hyp-id]")].find(e=>e.dataset.hypId===Ie.focusHyp)
;Ie.focusHyp=null;if(e){e.tabIndex=-1;e.focus({preventScroll:true});e.scrollIntoView({block:"center"})}}else if(ke==="hyps"&&Ie.hypOpen)(B("#ex-note")||B("#hx-text")||B("#hx-note"))?.scrollIntoView({
block:"center"});if(ke==="more"&&!t.section&&Ie.moreDay)Qa();if(t.section){const e=B("#more-reader-heading");if(e)e.focus({preventScroll:true});ba(".more-reader",1)}}}function yp(e,t){
const n=new Map,a=new Map,s=document.body;const i=B("#app").cloneNode(true);i.querySelector("#view").replaceChildren()
;for(const e of i.querySelectorAll("#workspace > :not(#day-shell,#week-shell,#view)"))e.remove();let r,o=0,c="",l="",u=null,f=0;const p=e=>e==="tl"&&Xf.flow.mode==="axis"?K(new Date):Y()
;const m=(e,t)=>[o,t,Y(),e==="home"||e==="tl"?Math.floor(Date.now()/6e4):"",e==="capture"?[Ie.capSaving,Ie.capSaved,Ie.fresh,pi.size].join(":"):""].join("/");function h(e){const t=a.get(e)
;if(t?.pinned||t?.today===p(e))return t.date;return p(e)}function y(e){return"#"+e+(e==="tl"&&a.get(e)?.pinned?"?date="+h(e):"")}function g(e){const t=B("link[rel=stylesheet]");if(!r){try{
const n=Array.from(t.sheet.cssRules,e=>e.cssText).join("\n");if("adoptedStyleSheets"in e&&CSSStyleSheet.prototype.replaceSync){r=new CSSStyleSheet;r.replaceSync(n)}else{
r=document.createElement("style");r.textContent=n}}catch{r=t.cloneNode()}}if(r.nodeType)e.append(r.cloneNode(true));else e.adoptedStyleSheets=[r]}function v(e){if(n.has(e))return n.get(e)
;const a=document.createElement("div");a.className="page-neighbor";a.dataset.page=e;a.inert=true;a.setAttribute("aria-hidden","true");const s=a.attachShadow({mode:"closed"});g(s)
;const r=document.createElement("body"),o=i.cloneNode(true);r.className="by-river has-pager";r.style.cssText="background:none;height:0;overflow:visible;pointer-events:none";o.dataset.route=e
;o.style.cssText="position:absolute;inset:0;width:100%;height:100%;transition:none";r.append(o);s.append(r);const c=o.querySelector("#view"),l=o.querySelector("#workspace");c.dataset.view=e
;c.dataset.writing="false";const d=e==="tl",u=d||e==="capture";if(u)o.querySelector(".brand>span:last-child").textContent=d?"时序":"随手记";o.querySelector("#day-shell").hidden=!u
;o.querySelector("#week-shell").hidden=!d;l.classList.toggle("has-week",d);if(d)o.querySelector("#week-scroller").innerHTML=Zs();const f={host:a,app:o,paper:r,view:c,workspace:l,name:e,
glass:o.querySelector(".paper-glass")};n.set(e,f);t.append(a);return f}function w(e,t){if(e==="tl")return $o(t);if(e==="capture")return wi(vi(),t,true);if(e==="plan")return Xf.view();return np(true)}
function b(e){const t=e.querySelector(".leaf-scroll,#allItems");const n=e.querySelector("#f-fact");const a=Array.from(e.querySelectorAll("[data-risks][open]"),e=>e.dataset.risks);return{
panel:t?.closest(".leaf")?.dataset.panel,top:e.scrollTop,list:t?.scrollTop||0,text:n?.scrollTop||0,risks:a}}function k(e,t){if(!t)return;e.scrollTop=t.top
;const n=e.querySelector(".leaf-scroll,#allItems");if(n&&(!t.panel||t.panel===n.closest(".leaf")?.dataset.panel))n.scrollTop=t.list;const a=e.querySelector("#f-fact");if(a)a.scrollTop=t.text||0}
function x(e){const t=v(e),{paper:n,app:i,view:r,workspace:o}=t;const c=h(e),l=m(e,c);const d=a.get(e);if(t.key!==l){t.markup=w(e,c);r.innerHTML=t.markup;t.key=l;t.ready=false}
if(n.dataset.light!==s.dataset.light)n.dataset.light=s.dataset.light;if(n.dataset.season!==s.dataset.season)n.dataset.season=s.dataset.season;if(t.ready)return
;n.dataset.leaf=e==="plan"?"plan":e!=="home"?"journal":r.querySelector(".action-page")?"action":"";n.dataset.space=d?.deep&&r.querySelector(".pack")?"deep":"today";sizeJournalPaper(n,r)
;if(e==="tl"||e==="capture"){ri(i,c,p(e),e==="tl",false);if(e==="tl"){Qs(i.querySelector(".week-page"),Z(c),c,p(e));ni(i,Z(c))}else Ei(i)}if(e==="tl")Vo(i);if(d?.date===c){
for(const e of o.querySelectorAll("[data-risks]"))e.open=!!d.risks?.includes(e.dataset.risks);k(o,d)}else o.scrollTop=0;if(e==="home")sizeJournalList(r.querySelector("#allItems"));t.reading={...d,
...b(o),date:c};t.ready=true}function I(){if(!u||d.signal.aborted||document.hidden)return;const t=e.indexOf(u.name);for(const a of e){if(a===u.name)continue;x(a);const s=n.get(a)
;s.host.style.transform="translateX("+(e.indexOf(a)-t)*100+"%)"}}function E(){if(u&&!f)f=requestAnimationFrame(()=>{f=0;if(!s.classList.contains("page-sliding"))I()})}function D(){o++;E()}
function O(){for(const e of n.values())e.ready=false;E()}function M(){cancelAnimationFrame(f);f=0;for(const e of n.values())e.host.remove();n.clear();l="";u=null}
d.signal.addEventListener("abort",()=>{M();a.clear()});function j(e,t,i,r){const o=r?t.route:null,d=u?.name!==o;const f=B("#workspace");if(u&&d){const t=u.name
;if(t==="capture"&&Ee["capture:new"])u.pinned=true;a.set(t,{...u,...b(f),deep:s.dataset.space==="deep"});if(o){const n=v(t);n.view.replaceChildren(...e.childNodes);n.key=c;n.markup=l;n.ready=false}}
s.classList.toggle("has-pager",r);if(!o){M();e.innerHTML=i;return null}const h=o==="tl"||o==="capture"?t.date:Y();const y=a.get(o),g=n.get(o);const w=m(o,h);const k=d&&g?.ready&&g.key===w
;const x=d?k?g.reading:y?.date===h?y:null:null;if(k&&g.markup===i)e.replaceChildren(...g.view.childNodes);else e.innerHTML=i;if(g){g.view.replaceChildren();g.key=g.markup="";g.ready=false}u={name:o,
date:h,today:p(o),pinned:o==="tl"?new URLSearchParams(location.hash.split("?")[1]).has("date"):o==="capture"&&(h!==Y()||!!t.form?.dirty)};c=w;l=i;E();return x}function C(){
const e=u?.name==="home"?B("#view"):n.get("home")?.view;return e?.querySelector(".restart-link")}function T(t,a=0){for(const[s,i]of n){const n=e.indexOf(s)-t;const r=s!==u?.name&&Math.abs(n)<1
;if(r||i.visible)vp(i.glass,r?a:0,-n);if(r!==i.visible){i.host.classList.toggle("in-frame",r);i.visible=r}}}return{mount:j,warm:I,later:E,restore:k,expose:T,homeAction:C,hashFor:y,dateFor:h,
invalidate:D,resize:O}}const gp=matchMedia("(prefers-reduced-motion:reduce), (prefers-reduced-transparency:reduce), (prefers-contrast:more), (forced-colors:active)");function vp(e,t,n){
const a=t>0&&!gp.matches;e.classList.toggle("gliding",a);if(!a){e.style.removeProperty("--mist");e.style.removeProperty("--glint");return}e.style.setProperty("--mist",Math.min(1,t).toFixed(3))
;e.style.setProperty("--glint",Math.round(50+Math.min(1,Math.max(-1,n))*70)+"%")}function wp(e,t){const n=B("#app"),a=B("nav.tabs"),s=n.querySelector(".paper-glass")
;const i=document.body,r=B("#river-photo"),o=PageMotion.settings;const c=()=>i.dataset.space==="nature";const l=e=>Math.min(1,Math.max(0,e));let d=null,u=null;function f(e){if(d)return true
;if(!i.classList.contains("by-river"))return false;if(c())return!!e.closest("#river-land,#returnToday")
;if(!e.closest("#app,#page-touch,#breathe")||e.closest("#day-shell,.tl-chart,.decision,[data-no-river-swipe]"))return false
;if(e.closest(".pack-stage,.pack-sheet header")&&(i.dataset.space==="deep"||e.closest("button,select,label")))return false;for(let t=e;t&&t!==i;t=t.parentElement){if(t.scrollTop>1)return false
;if(t.scrollHeight>t.clientHeight+1&&!t.matches("#workspace,.leaf-scroll,#allItems")&&/auto|scroll/.test(getComputedStyle(t).overflowY))return false}return true}function p(e){const t=d;t.value=l(e)
;const i=t.value*t.height;const c="translate3d(0,"+i+"px,0)";n.style.transform=a.style.transform=c;const u=1-l(t.value*3);t.actions.style.opacity=u;if(t.restart){
t.restart.style.transform="translateY("+-i+"px)";t.restart.style.opacity=u}if(t.stage)t.stage.style.opacity=u;r.style.setProperty("--reveal",t.value);const f=t.quiet?0:l(1-(t.height-i)/110)
;t.controls.style.opacity=t.back.style.opacity=f;vp(s,Math.min(i,t.height-i)/o.glassRamp,t.value*2-1)}function m(){if(!u)return;cancelAnimationFrame(u.frame);u=null}function h(){m();if(!d)return
;const e=d;d=null;for(const t of[n,a,e.restart])t?.style.removeProperty("transform");for(const t of[e.actions,e.controls,e.back,e.restart,e.stage])t?.style.removeProperty("opacity")
;r.style.removeProperty("--reveal");vp(s,0);void n.offsetHeight;i.classList.remove("river-pulling");t()}function y(e){if(!d)return
;if(e!==Number(c()))document.dispatchEvent(new CustomEvent("stream20:river",{detail:e?"nature":"return"}));h()}function g(t,n=0){if(!d)return;m();const{value:a,height:s}=d
;if(e.matches||Math.abs(a-t)*s<o.stopPx){y(t);return}const i={goal:t,start:performance.now(),step:PageMotion.spring(a,t,n,s)};const r=e=>{if(i!==u)return;const n=i.step(e-i.start);if(n.done){y(t)
;return}p(n.position);i.frame=requestAnimationFrame(r)};u=i;i.frame=requestAnimationFrame(r)}function v(e){if(!d){const e=n.getBoundingClientRect().height+(parseFloat(getComputedStyle(n).bottom)||0)
;d={height:Math.max(1,e),value:Number(c()),quiet:i.classList.contains("no-chrome"),actions:B("#skyActions"),controls:B("#river-actions"),back:B("#returnToday"),restart:B("#view .restart-link"),
stage:B("#view .pack-stage")};i.classList.add("river-pulling")}e.origin=d.value;e.samples=PageMotion.samples(e.sy,e.at);e.lastY=e.sy;e.position=d.value}function w(e,t){
for(const n of t.getCoalescedEvents?.()||[])e.samples.add(n.clientY,n.timeStamp);e.samples.add(t.clientY,t.timeStamp);e.position=l(e.position+(t.clientY-e.lastY)/d.height);e.lastY=t.clientY}
function b(e,t){w(e,t);if(!e.frame)e.frame=requestAnimationFrame(()=>{e.frame=0;if(d)p(e.position)})}function k(e,t){if(!e.vertical){g(Math.round(d.value));return}w(e,t)
;if(d.value!==e.position)p(e.position);const n=e.samples.release(t.timeStamp);g(PageMotion.riverTarget(e.origin,d.value,d.height,n),n.speed)}e.addEventListener("change",()=>{if(u)y(u.goal)});return{
accepts:f,begin:v,move:b,up:k,freeze:m,reset:h,get active(){return!!d},validDirection:e=>d||(c()?e<0:e>0),cancel:()=>g(Number(c()))}}const bp=(()=>{const e=["plan","tl","home","capture"],t=e.length-1
;const n=document.body,a=B("#page-track"),s=B("#page-touch"),i=B("#app>.paper-glass");const r=yp(e,a),o=PageMotion.settings;const c=matchMedia("(prefers-reduced-motion:reduce)")
;const l=["input","textarea","select","option","[contenteditable]:not([contenteditable=false])","[draggable=true]","[role=slider]","[role=scrollbar]","[data-no-page-swipe]","[data-schedule]",".leaf-picker",".pack-place","dialog","[role=dialog]","#day-picker","#week-shell","#month-scroller","#chat-feed","pre","code","canvas","iframe","video"].join(",")
;let u=[],f=-1,p=0,m=1,h=null,y=false,g=null,v=null,w=null;let b=null;let k=false;const x=wp(c,E);function I(){if(!y&&!x.active)return false;k=true;return true}function E(){if(!k)return;k=false
;if(!d.signal.aborted&&pp(location.hash)===ke)refresh()}const D=()=>c.matches?o.reducedLimit:o.rubberLimit
;const O=()=>ve&&!d.signal.aborted&&!Hf&&!document.hidden&&pp(location.hash)===ke&&!n.classList.contains("keyboard-open")&&!n.classList.contains("lifting")&&!Ie.cal&&!B("dialog[open]")&&B("#navList")?.hidden
;const M=()=>f>=0&&ke===e[f]&&!x.active&&["today","deep"].includes(n.dataset.space)&&O();function j(e){if(e.closest(l)||!window.getSelection()?.isCollapsed)return true
;for(let t=e;t&&t!==n;t=t.parentElement){if(t.scrollWidth>t.clientWidth+1&&/auto|scroll/.test(getComputedStyle(t).overflowX))return true}return false}function C(n){p=n
;a.style.transform="translate3d("+(f-p)*m+"px,0,0)";const s=Math.abs(p-Math.round(p))*m/o.glassRamp;r.expose(p,s);vp(i,s,p-f);if(w){const t=p-e.indexOf("home")
;if(!b)w.style.transform="translateX("+t*m+"px)";w.style.opacity=Math.max(0,1-Math.abs(t))}const c=Math.max(0,Math.min(t,p));u.forEach((e,t)=>{const n=Math.max(0,1-Math.abs(t-c))
;e.style.setProperty("--selected",n*100+"%")})}function T(){if(y)return;m=B("#app").getBoundingClientRect().width||innerWidth;r.warm();const t=r.homeAction()
;if(t&&t.closest("body")?.dataset.space!=="deep"&&matchMedia("(orientation:landscape) and (max-height:790px) and (min-width:620px), (orientation:landscape) and (max-height:530px)").matches){
const a=t.getBoundingClientRect();b=t;w=t.cloneNode(true);w.id="page-sky-action";w.removeAttribute("data-do");w.classList.remove("restart-link");w.inert=true;w.setAttribute("aria-hidden","true")
;Object.assign(w.style,{position:"fixed",top:a.y+"px",right:"auto",left:a.x-(e.indexOf("home")-f)*m+"px",width:a.width+"px"});t.style.visibility="hidden";n.append(w)}else if(innerWidth<620)w=t;y=true
;n.classList.add("page-sliding");C(p)}function q(){if(!g)return;cancelAnimationFrame(g.id);g=null}function L(){q();if(h)cancelAnimationFrame(h.frame);h=null;x.reset();p=f;if(!y)return;y=false;if(b){
b.style.removeProperty("visibility");w.remove();w=b=null}else if(w){w.style.removeProperty("transform");w.style.removeProperty("opacity");w=null}r.expose(f);vp(i,0);n.classList.remove("page-sliding")
;a.style.removeProperty("transform");for(const e of u){e.style.removeProperty("--selected")}r.later();E()}function N(t){const n=f!==t&&M();q();if(n){try{history.pushState(null,"",r.hashFor(e[t]))
;k=false;hp()}finally{L()}}else L()}function _(e,n=0){q();if(c.matches||Math.abs(p-e)*m<o.stopPx){N(e);return}const a=p<0||p>t;const s={goal:e,start:performance.now(),
step:PageMotion.spring(p,e,n,m,D(),a)};function i(t){if(g!==s)return;const n=s.step(t-s.start);s.velocity=n.velocity;if(n.done){N(e);return}C(n.position);s.id=requestAnimationFrame(i)}g=s
;s.id=requestAnimationFrame(i)}function R(){if(!h)return;cancelAnimationFrame(h.frame);h=null;if(x.active)x.cancel();if(y)_(f)}function P(e){v=null;if(h&&e.pointerId!==h.id){R();return}
const n=e.pointerType==="mouse"&&e.target.closest("#page-touch,#river-land")
;if(!e.isPrimary||e.button!==0||!n&&!["touch","pen"].includes(e.pointerType)||e.defaultPrevented||!e.target.closest("#app,#page-touch,#river-land,#returnToday,#breathe")||!O())return
;if(e.clientX<=o.systemEdge||e.clientX>=innerWidth-o.systemEdge||Math.abs((window.visualViewport?.scale||1)-1)>.01)return;if(!y&&!x.active&&j(e.target))return
;const a=!n&&!!e.target.closest("#app,#page-touch")&&M();const s=!y&&x.accepts(e.target);if(!a&&!s)return;q();x.freeze();h={id:e.pointerId,sx:e.clientX,sy:e.clientY,lastX:e.clientX,start:p,
raw:PageMotion.edge(p,t,D(),true),samples:PageMotion.samples(-e.clientX,e.timeStamp),at:e.timeStamp,canTurn:a,canPull:s,horizontal:false,vertical:false}}function H(e,n){
e.raw=PageMotion.advance(e.start,e.raw+(e.lastX-n)/m,t);e.lastX=n;return PageMotion.edge(e.raw,t,D())}function z(e){if(!h||e.pointerId!==h.id)return;const t=e.clientX-h.sx,n=e.clientY-h.sy
;if(!h.horizontal&&!h.vertical){const a=PageMotion.axis(t,n);if(!a)return;if(!O()||!window.getSelection()?.isCollapsed){R();return}if(a==="y"){
if(!h.canPull||Math.abs(n)<Math.abs(t)||!x.validDirection(n)){R();return}h.vertical=true;x.begin(h)}else{if(!h.canTurn||!M()){R();return}h.horizontal=true;T()}
if(e.buttons&&e.isTrusted)s.setPointerCapture(e.pointerId)}if(h.vertical){x.move(h,e);return}for(const t of e.getCoalescedEvents?.()||[])h.samples.add(-t.clientX,t.timeStamp)
;h.samples.add(-e.clientX,e.timeStamp);const a=h;a.position=H(a,e.clientX);if(!a.frame)a.frame=requestAnimationFrame(()=>{a.frame=0;if(h===a)C(a.position)})}function F(e){
if(!h||h.id!==e.pointerId)return;const n=h;cancelAnimationFrame(n.frame);h=null;if(!y&&!x.active)return;v={id:e.pointerId,until:performance.now()+o.clickMs};if(x.active){x.up(n,e);return}
if(!n.horizontal){_(Math.round(Math.max(0,Math.min(t,p))));return}n.samples.add(-e.clientX,e.timeStamp);const a=H(n,e.clientX);if(a!==p)C(a);const s=n.samples.release(e.timeStamp)
;const i=PageMotion.target(n.start,p,t,m,s);_(i,s.speed)}function J(t){if(v&&t.detail&&performance.now()<v.until&&(t.pointerId==null||t.pointerId===v.id||t.target===s||t.target.id==="river-land")){
v=null;t.preventDefault();t.stopImmediatePropagation();return}if(t.target.closest("#navOther")){L();return}const n=t.target.closest("nav.tabs .in a[data-r]")
;if(!n||t.defaultPrevented||t.button||t.altKey||t.metaKey||t.ctrlKey||t.shiftKey)return;const a=e.indexOf(n.dataset.r);if(a<0)return;if(!M()){
if(f<0&&n.dataset.r==="tl"&&B("#navList").hidden&&!B("dialog[open]")&&!Hf){const e=r.hashFor("tl");if(e!==n.hash){t.preventDefault();location.hash=e}}return}t.preventDefault()
;t.stopImmediatePropagation();if(h||!y&&a===f)return;if(c.matches&&!y){N(a);return}const i=g?.velocity||0;T();_(a,i*m/1e3)}function U(t,n,a){const s=e.indexOf(n.route)
;const i=ve&&s>=0&&!Ds()&&!Ie.copy;if(!i||s!==f){if(!i)L();f=i?s:-1;p=f}if(i&&!u.length)u=e.map(e=>B('nav.tabs .in [data-r="'+e+'"]'));return r.mount(t,n,a,i)}const W=B("nav.tabs")
;const K=e=>!h&&!x.active&&ve&&!Hf&&!d.signal.aborted&&!B("dialog[open]")&&(B("#navList").hidden||e.closest("#navList,#navOther"));let V=null;W.addEventListener("touchstart",e=>{
const t=e.target.closest("a[data-r],#navOther");V=t&&K(t)&&e.touches.length===1?{tab:t,finger:e.touches[0],at:e.timeStamp}:null},{passive:true})
;const Y=e=>V&&e&&e.identifier===V.finger.identifier&&Math.hypot(e.clientX-V.finger.clientX,e.clientY-V.finger.clientY)<=o.tapSlop;W.addEventListener("touchmove",e=>{
if(e.touches.length!==1||!Y(e.touches[0]))V=null},{passive:true});W.addEventListener("touchcancel",()=>{V=null},{passive:true});W.addEventListener("touchend",e=>{const t=e.changedTouches[0],n=V,a=Y(t)
;V=null;if(!a||e.touches.length||!e.cancelable||e.timeStamp-n.at>o.clickMs||!K(n.tab))return;if(!n.tab.contains(document.elementFromPoint(t.clientX,t.clientY)))return;e.preventDefault();n.tab.click()
},{passive:false});const $={passive:true,capture:true};B("#app").addEventListener("touchmove",e=>{if(h?.vertical&&e.touches.length===1&&e.cancelable)e.preventDefault()},{passive:false,capture:true})
;window.addEventListener("pointerdown",P,$);window.addEventListener("pointermove",z,$);window.addEventListener("pointerup",F,$);window.addEventListener("pointercancel",e=>{if(e.pointerId===h?.id)R()
},$);s.addEventListener("lostpointercapture",e=>{if(e.pointerId===h?.id)R()});window.addEventListener("click",J,true);window.addEventListener("pagehide",L);window.addEventListener("blur",L)
;window.addEventListener("resize",()=>{L();r.resize()});document.addEventListener("visibilitychange",()=>{if(document.hidden)L();else r.later()});c.addEventListener("change",()=>{if(g)N(g.goal)})
;d.signal.addEventListener("abort",L);return{mount:U,reset:L,deferRefresh:I,restore:r.restore,dateFor:r.dateFor,invalidate:r.invalidate}})();window.addEventListener("hashchange",mp)
;document.addEventListener("visibilitychange",()=>{if(!document.hidden)vc(true)});window.addEventListener("pageshow",()=>vc(true));document.addEventListener("stream20:before-render",zo)
;document.addEventListener("stream20:render",Fo);const kp=B("#month-scroller");kp.addEventListener("pointerdown",()=>{Ja=true;Ua=true},{passive:true});window.addEventListener("pointerup",()=>{if(Ua){
Ua=false;clearTimeout(Wa);Wa=setTimeout(ss,150)}},{passive:true});window.addEventListener("pointercancel",()=>{Ua=false},{passive:true});kp.addEventListener("wheel",()=>{Ja=true},{passive:true})
;kp.addEventListener("keydown",e=>{if(["ArrowLeft","ArrowRight","Home","End"].includes(e.key))Ja=true});kp.addEventListener("scrollend",ss);if(!("onscrollend"in kp))kp.addEventListener("scroll",()=>{
clearTimeout(Wa);Wa=setTimeout(ss,150)},{passive:true});io(B("#hyp-actions"),rs);io(B("#day-actions"),is);io(B("#day-summary"),()=>ns());io(B("#chat-list"),()=>B("#chat-list").close())
;io(B("#journal-dialog"),()=>{const e=co()
;if(e.querySelector(".tl-chooser")&&!B("#tl-quick-note")?.value)fo();else if(e.querySelector(".fx-form")&&!e.querySelector("input,textarea,select"))fo();else if(e.querySelector(".tl-entry")&&!e.querySelector("input,textarea,select"))fo()
});B("#hyp-actions").addEventListener("cancel",e=>{e.preventDefault();rs()});B("#day-actions").addEventListener("cancel",e=>{e.preventDefault();is()});B("#day-summary").addEventListener("cancel",e=>{
e.preventDefault();ns()});window.addEventListener("resize",()=>requestAnimationFrame(()=>{if(Ka()){Za();Xa();Qa()}}));window.addEventListener("online",Ut);window.addEventListener("offline",Ut)
;const xp=B("#week-scroller");let Sp;xp.addEventListener("pointerdown",()=>{Fs=true;Js=true},{passive:true});window.addEventListener("pointerup",()=>{if(Js){Js=false;clearTimeout(Sp)
;Sp=setTimeout(si,150)}},{passive:true});window.addEventListener("pointercancel",()=>{Js=false},{passive:true});xp.addEventListener("wheel",()=>{Fs=true},{passive:true})
;xp.addEventListener("keydown",e=>{if(["ArrowLeft","ArrowRight","Home","End"].includes(e.key))Fs=true});xp.addEventListener("scrollend",si);if(!("onscrollend"in xp))xp.addEventListener("scroll",()=>{
clearTimeout(Sp);Sp=setTimeout(si,150)},{passive:true});let Ip=null;window.addEventListener("resize",()=>{cancelAnimationFrame(Ip);Ip=requestAnimationFrame(()=>{if(!B("#week-shell").hidden)ei(Z(xe))
;Ei()})});document.addEventListener("keydown",e=>{if(B("#claude-access").open||!B("#navList")?.hidden)return;if(e.key==="Tab"&&B("#hyp-actions").open){
const t=Array.from(B("#hyp-actions").querySelectorAll("button:not([disabled])")),n=t[0],a=t[t.length-1];if(e.shiftKey&&document.activeElement===n){e.preventDefault();a.focus()
}else if(!e.shiftKey&&document.activeElement===a){e.preventDefault();n.focus()}}if(e.key==="Escape"&&B("#hyp-actions").open){e.preventDefault();rs();return}if(e.key==="Tab"&&B("#day-actions").open){
const t=Array.from(B("#day-actions").querySelectorAll("button:not([disabled])")),n=t[0],a=t[t.length-1];if(e.shiftKey&&document.activeElement===n){e.preventDefault();a.focus()
}else if(!e.shiftKey&&document.activeElement===a){e.preventDefault();n.focus()}}if((e.ctrlKey||e.metaKey)&&e.key==="Enter"&&!e.isComposing&&Se&&Se.type==="capture"){e.preventDefault();A.saveCap()}
if(e.key==="Escape"&&B("#day-actions").open){e.preventDefault();is();return}if(e.key==="Escape"&&Ka()&&Ie.moreDay){e.preventDefault();ns();return}if(e.key==="Escape"&&Ie.cal){Ie.cal=false;oi()
;B("#day-label").focus({preventScroll:true})}});document.addEventListener("focusin",e=>{if(e.target.matches("#view input,#view textarea"))requestAnimationFrame(()=>{Dp()
;if(Ds())As();else if(e.target.id==="f-fact")Di()})});let Ep=window.innerHeight;function Dp(){const e=document.activeElement,t=e&&/^(INPUT|TEXTAREA)$/.test(e.tagName),n=window.visualViewport
;if(!t)Ep=window.innerHeight;const a=!!t&&(Ep-window.innerHeight>150||n&&window.innerHeight-n.height>150);document.body.classList.toggle("keyboard-open",a)
;const s=a&&n&&Math.abs(n.scale-1)<.05?Math.max(0,innerHeight-n.height-n.offsetTop):0;document.documentElement.style.setProperty("--writing-pan",(a&&n?n.offsetTop:0)+"px")
;document.documentElement.style.setProperty("--writing-inset",s+"px");document.documentElement.style.setProperty("--writing-vh",(n?n.height:innerHeight)+"px");if(ke==="chat")of()
;if(a&&Ds())requestAnimationFrame(As);if(a&&Se&&Se.type==="capture")requestAnimationFrame(Di)}if(window.visualViewport){window.visualViewport.addEventListener("resize",Dp)
;window.visualViewport.addEventListener("scroll",Dp)}window.addEventListener("resize",Dp);document.addEventListener("focusout",()=>setTimeout(Dp,0))
;if(location.hash==="#review"&&(matchMedia("(display-mode: standalone)").matches||navigator.standalone)&&performance.getEntriesByType("navigation")[0]?.type==="navigate"&&!document.referrer)history.replaceState(null,"","#home")
;const Op=!Md&&Nf(location.hash)?location.hash:null;const Mp=history.state?.claudeFrom;const Ap=typeof Mp==="string"&&Mp.startsWith("#")&&!Nf(Mp)?Mp:"#review";if(Op)history.replaceState(null,"",Ap)
;ke=pp(location.hash);if(ke==="tl"){const e=new URLSearchParams(location.hash.split("?")[1]).get("date");xe=le(e)?e:K(new Date)}if(ke==="ai"){
const e=new URLSearchParams(location.hash.split("?")[1]||"").get("day");ai.date=le(e)?e:xe;xe=ai.date}const jp=pa();if(jp.day){Ie.moreDay=jp.day;Ie.moreMonth=jp.day.slice(0,7)}tn().catch(e=>{f()
;console.error("journal startup",e.name);const t=B("#view");t.textContent="暂时无法打开记录。原有数据已保留，请关闭其他页面后重试。"})})();
