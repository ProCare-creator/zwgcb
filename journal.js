(async()=>{"use strict";if(window.waitForOldShell&&await window.waitForOldShell)return;if(location.origin==="http://zwgcb.cn"){try{if(window.localStorage.length===0){
location.replace("https://zwgcb.cn/api/update"+location.hash);return}}catch{}}const t=location.origin==="https://zwgcb.cn"||["127.0.0.1","localhost"].includes(location.hostname)
;const e="zwgcb-account-device",n=(()=>{try{return window.localStorage}catch{return{getItem(){throw Error("存储不可用")},setItem(){throw Error("存储不可用")},removeItem(){throw Error("存储不可用")}}}})();if(t){
const t=document.querySelector("#view");if(t){t.textContent="正在打开记录本…";t.setAttribute("aria-busy","true")}}
const a=t=>!!t&&typeof t.id==="string"&&/^[a-z0-9_-]{1,128}$/i.test(t.id)&&typeof t.username==="string"&&["admin","user"].includes(t.role);function s(){try{const t=JSON.parse(n.getItem(e))
;return a(t)?t:null}catch{return null}}let i=false,r=false;const o=new AbortController;const c=await(async()=>{if(!t)return null;const o=s();try{const t=await fetch("/api/auth/me",{cache:"no-store",
credentials:"same-origin",signal:AbortSignal.timeout(4500)});if(!t.ok&&t.status!==401)return s();const c=t.status===401?null:(await t.json()).user;if(c!==null&&!a(c))return s();if(s()?.id!==o?.id){
location.reload();i=true;return null}try{if(c)n.setItem(e,JSON.stringify(c));else n.removeItem(e)}catch{i=true}r=true;return c}catch{return s()}})();if(t){try{
const t=JSON.parse(n.getItem("zwgcb-ui"+(c?":"+c.id:""))||"{}");if(["dark","light"].includes(t.theme))document.documentElement.dataset.theme=t.theme;else delete document.documentElement.dataset.theme
}catch{}}const l=c?"journal-device:"+c.id:"";let d=null,u=null;async function p(){if(!l||!navigator.locks)return;await new Promise((t,e)=>{u=navigator.locks.request(l,{mode:"shared"
},()=>new Promise(e=>{d=e;t()}));u.catch(e)})}await p();if(t)document.querySelector("#view")?.removeAttribute("aria-busy");try{n.removeItem("zwgcb-ai");if(c)n.removeItem("zwgcb-ai:"+c.id)}catch{}
const f=c?":"+c.id:"";function m(){if(i||t&&c?.id!==s()?.id)throw Error("本机账号已变化，请刷新后继续。")}const h=t=>(t==="stream20-ui"?"zwgcb-ui":t.replace(/^stream20-/,"zwgcb-v20-"))+f;const y={
getItem:t=>n.getItem(h(t)),setItem:(t,e)=>{m();n.setItem(h(t),e)},removeItem:t=>{m();n.removeItem(h(t))}};if(t){window.addEventListener("storage",t=>{if(t.key!==e&&t.key!==null)return
;if(t.key===null||c?.id!==s()?.id||c?.role!==s()?.role){i=true;o.abort();document.querySelector("#view")?.replaceChildren();location.reload()}});window.addEventListener("pageshow",t=>{
if(t.persisted)location.reload()})}async function v(e,n){if(!t)throw Error("secure_site_required");m();if(!r){const t=await fetch("/api/auth/me",{cache:"no-store",
signal:AbortSignal.any([e,o.signal,AbortSignal.timeout(4500)])});if(!t.ok&&t.status!==401)throw Error("accounts_unavailable");const n=t.ok?(await t.json()).user:null
;if(n?.id!==c?.id)throw Error("identity_changed");r=true}const a=n!==undefined;const s=await fetch("/api/claude/"+(a?"redeem":"access"),{signal:AbortSignal.any([e,o.signal,AbortSignal.timeout(6500)]),
credentials:"same-origin",cache:"no-store",method:a?"POST":"GET",headers:{"x-journal-owner":c?.id||"guest",...a?{"content-type":"application/json"}:{}},body:a?JSON.stringify({code:n}):undefined})
;const i=await s.json();m();if(!s.ok)throw Error(i.error?.code||"unavailable");if(i.accountId!==(c?.id??null)||typeof i.allowed!=="boolean")throw Error("identity_changed");return i.allowed}
const g=r&&await v(o.signal).catch(()=>false);const w={avoid:"最可能拖着不做的事",change:"最有可能做出改变的事",emotion:"最可能让我情绪起伏的",specific:"具体预测"};const b={morning:"当天写",late:"当天写",eve:"前晚出题",chat:"聊天加入"};const k={
hit:"对",miss:"落空",half:"一半"};const x=["焦虑","烦躁","委屈","失落","羞愧","愤怒","紧张","无力","不耐烦","兴奋","被认可","平静"];const I=["胸闷","肩颈紧","心跳快","胃里发紧","脸发热","坐不住","想逃开","没力气","呼吸浅","放松"]
;const E=["预测落空","不像自己","拖延","冲突","纠结","高光"];const D=["太累","忘了","不想面对","没时间","其他"];const O=["充实","好好","努力","认真","尽量","高效","顺利","不错","加油","开心","积极","争取","适当","多一点","少一点","状态好"]
;const j=["情绪最强的一刻","最不像自己的一刻","最有劲的一刻","别的时刻"];const C="review-archive/v1";const q=true;const M="v7.3.1";const T="stream20-data-v1",N="stream20-drafts-v1";const L=t=>document.querySelector(t)
;const _=t=>String(t==null?"":t).replace(/[&<>"']/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[t]));const R=t=>String(t).padStart(2,"0")
;const H=t=>t.getFullYear()+"-"+R(t.getMonth()+1)+"-"+R(t.getDate());const B=t=>{const e=t.split("-").map(Number);return new Date(e[0],e[1]-1,e[2])}
;const P=(t=new Date)=>t.getHours()<4?z(H(t),-1):H(t);const z=(t,e)=>{const n=B(t);n.setDate(n.getDate()+e);return H(n)};const J=t=>{const e=B(t);e.setDate(e.getDate()-(e.getDay()+6)%7);return H(e)}
;const F=t=>{const e=new Date(t);return R(e.getHours())+":"+R(e.getMinutes())};const U=t=>{const e=t.split("-");return+e[1]+"月"+ +e[2]+"日"};const W=t=>{const e=t.split("-");return e[1]+"·"+e[2]}
;const K=t=>"周"+"日一二三四五六"[B(t).getDay()];const V=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);const Y=t=>t==null?t:JSON.parse(JSON.stringify(t));const $=t=>({date:t,preds:[],
caps:[],evening:null,skip:null});const G=t=>Y(S.days[t])||$(t);const X=t=>String(t.sit||"").trim().replace(/(的时候|时候|时)$/,"");const Q=t=>String(t.rea||"").trim().replace(/^(我可能会|可能会)/,"")
;const Z=(t,e)=>"在"+X({sit:t})+"时，我可能会"+Q({rea:e});const tt=t=>t&&t.text&&String(t.text).trim()||Z(t&&t.sit,t&&t.rea);const et=t=>typeof t==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(t)&&H(B(t))===t
;const nt=(t,e)=>{t=String(t||"");return t.length>e?t.slice(0,e)+"…":t};function at(t,e,n){const a=e.split(".");if(a.some(t=>Object.hasOwn(Object.prototype,t)||t==="prototype"))return;let s=t
;for(let t=0;t<a.length-1;t++){if(s[a[t]]==null||typeof s[a[t]]!=="object")s[a[t]]={};s=s[a[t]]}s[a[a.length-1]]=n}function st(t,e){return e.split(".").reduce((t,e)=>t==null?undefined:t[e],t)}
let it=null;function rt(t){const e=L("#toast");e.textContent=t;e.hidden=false;clearTimeout(it);it=setTimeout(()=>{e.hidden=true},3200)}function ot(t){const e=t&&t.code
;if(e==="quota_exceeded")return"存储空间已满，暂时无法保存。";if(e==="revoked"||e==="not_granted")return"这个页面暂时不能保存了，刷新试试。";if(e==="invalid_argument")return"这次没存上：当前身份没有写入权限。";return"这次没存上，网络恢复后再点一次保存。"}let S={
days:{},hyps:{},weeks:{},events:{},archives:{},meta:{}};const ct=["days","hyps","weeks","events","archives","meta"];let lt="init";let dt=false,ut=false,pt=false;let ft="home";let mt=P();let ht=null
;let yt={open:new Set,disclosureSeen:new Set,skipOpen:false,logOpen:null,hypOpen:null,hypNew:false,copy:null,fresh:null,weekKey:null,arcDel:null,cal:false,calMonth:null,moreMonth:null,moreDay:null,
syncEdit:false,syncErr:null,syncOff:false,syncChecking:false};let vt={};let gt=null;let wt=null;const bt={};const kt="stream20-idb-primary",xt="stream20-del"
;const St=(t=c)=>t?"zwgcb-v20-u-"+t.id:"zwgcb-v20";const It=()=>c?"zwgcb-u-"+c.id:"zwgcb";const Et="另一个页面已更新记录，请保留输入，刷新后重试。";const Dt={db:null,persistent:"未申请",notice:"",active:"base",epoch:0,del:{},
inputs:{},pending:new Set,errors:new Set};const Ot=(t,e)=>JSON.stringify(t)===JSON.stringify(e);function At(){return Object.fromEntries(ct.map(t=>[t,Object.create(null)]))}
const jt=[N,...["plan-drafts","interrupt-draft","quick-draft","flow-draft","design-draft","inputs"].map(t=>"stream20-"+t)];const Ct=(t,e)=>t==="base"?e:[t,e];const qt=(t,e,n)=>t==="base"?[e,n]:[t,e,n]
;const Mt=t=>t==="base"?"docs":"editions";const Tt=()=>({format:20,active:"base",rev:0,epoch:0,list:{base:{label:"最初的记录",created:Date.now()}}});const Nt=()=>{throw Error("记录结构无法确认，已暂停写入。")}
;const Lt=t=>{if(t?.format!==20||!t.list?.[t.active]||!Number.isSafeInteger(t.rev)||!Number.isSafeInteger(t.epoch))Nt()};const _t=(t,e)=>{m();Lt(t)
;if(t.active!==Dt.active||t.epoch!==Dt.epoch||e&&t.rev!==e.rev)throw Error(Et)};const Rt=()=>h("stream20-pending-"+Dt.epoch);let Ht;function Bt(){if(typeof Ne==="function"&&dt)Ne()
;if(!navigator.locks)return;const t=Dt.errors.size||Js.size||Ao.dirty||Dt.pending.size;if(t&&!Ht){const t=new Promise(t=>Ht=t);navigator.locks.request(Rt(),{mode:"shared"},()=>t).catch(()=>{Ht=null})
}else if(!t&&Ht){Ht();Ht=null}}async function Pt(){if(navigator.locks&&!await navigator.locks.request(Rt(),{ifAvailable:true},t=>!!t))throw Error("另一页还有未保存的输入，请先完成保存或撤销，稍后重试。")}function zt(t){
Dt.pending.add(t);Bt();const e=()=>{Dt.pending.delete(t);Bt()};t.then(()=>{e();if(typeof xe!=="undefined")xe.schedule()},e);return t}function Jt(t=c){return new Promise((e,n)=>{
const a=indexedDB.open(St(t),1);let s=false;a.onupgradeneeded=()=>{for(const t of["docs","control","editions"])a.result.createObjectStore(t)};a.onblocked=()=>{s=true;n(Error("blocked"))}
;a.onerror=()=>n(a.error);a.onsuccess=()=>{const t=a.result;if(s)return t.close();t.onversionchange=()=>t.close();e(t)}})}const Ft=t=>new Promise((e,n)=>{t.onsuccess=()=>e(t.result)
;t.onerror=()=>n(t.error)});async function Ut(t,e,n){m();const a=Dt.db.transaction(t,e?"readwrite":"readonly",e?{durability:"strict"}:undefined);const s=new Promise((t,e)=>{a.oncomplete=()=>t()
;a.onabort=()=>e(a.error||Error("写入中止"))});s.catch(()=>{});try{const t=a.objectStore("control");const i=await Ft(t.get("primary"));const r=await n(a,t,i);if(e)m();await s;return r}catch(t){try{
a.abort()}catch{}await s.catch(()=>{});throw t}}function Wt(t,e,n,a){const s=t.objectStore(Mt(n));for(const t of ct)for(const[e,i]of Object.entries(a.cols[t]))s.put(i,qt(n,t,e))
;for(const t of["del","drafts"])e.put(a[t],Ct(n,t))}async function Kt(t,e,n){const a=t.objectStore(Mt(n)),s=n==="base"?undefined:IDBKeyRange.bound([n],[n,[]])
;const[i,r,o,c]=await Promise.all([a.getAllKeys(s),a.getAll(s),e.get(Ct(n,"del")),e.get(Ct(n,"drafts"))].map(Ft));const l=At();if(!o||!c||i.length!==r.length)Nt();i.forEach((t,e)=>{
const[a,s]=t.slice(-2);if(!ct.includes(a)||typeof s!=="string"||t.length!==(n==="base"?2:3))Nt();l[a][s]=r[e]});return{cols:l,del:o,drafts:c}}
const Vt=["zwgcb-data-v1","zwgcb-del","zwgcb-drafts-v1","zwgcb-idb-primary"];const Yt=()=>Vt.map(t=>y.getItem(t));const $t=t=>t&&typeof t==="object"&&!Array.isArray(t);function Gt(t,e={},n={}){
const a=At();if(!$t(t)||Object.keys(t).some(t=>!ct.includes(t)&&!["app","savedAt","exportedAt"].includes(t))||!$t(e)||!$t(n))Nt();for(const[t,n]of Object.entries(e)){
if(!ct.includes(t.split("/")[0])||!Number.isSafeInteger(n)||n<=0)Nt()}for(const n of ct){if(n in t&&!$t(t[n]))Nt();for(const[s,i]of Object.entries(t[n]||{})){
if(!s||Object.hasOwn(Object.prototype,s)||!$t(i)&&!(n==="meta"&&s==="tlcats"&&Array.isArray(i)))Nt();if(e[n+"/"+s]&&e[n+"/"+s]>=(i._t||s==="tlcats"&&t[n].tlcatsUpdated?._t||0))continue
;delete e[n+"/"+s];a[n][s]=i}}const s=a.meta["checklist:v1"]
;if(s?.schema!==undefined&&s.schema!==2||s?.trip?.version!==undefined&&s.trip.version!==19||s?.outing?.version!==undefined&&s.outing.version!==19||a.meta.planning?.version!==undefined&&a.meta.planning.version!==1)Nt()
;for(const[t,s]of Object.entries(n)){if(!t.startsWith("chat:"))continue;if(e["meta/"+t]){delete n[t];continue}if(!s?.doc)continue;const i=a.meta[t],r=s.doc
;if("chat:"+r.id!==t||!Array.isArray(r.messages))Nt();if(!i||r.updated>=i.updated)a.meta[t]=r;delete s.doc;if(!s.input&&!s.attachment&&!s.reply)delete n[t]}const i=Object.keys(n).length?{[N]:n}:{}
;const r={cols:a,del:e,drafts:i};te(r);return r}function Xt(t){return Gt(JSON.parse(t??"{}"),JSON.parse(y.getItem(xt)??"{}"),JSON.parse(y.getItem(N)??"{}"))}function Qt(){return new Promise((t,e)=>{
const n=indexedDB.open(It(),1);let a=false,s=false;n.onupgradeneeded=t=>{a=t.oldVersion===0;n.transaction.abort()};n.onerror=s=>{s.preventDefault();a?t(null):e(n.error)};n.onblocked=()=>{s=true
;e(Error("blocked"))};n.onsuccess=()=>{const a=n.result;if(s)return a.close();try{const n=a.transaction(["docs","control"],"readonly"),s=n.objectStore("control"),i=n.objectStore("docs")
;const r=s.get("primary"),o=s.get("accountKeys"),c=i.getAllKeys(),l=i.getAll();n.onabort=()=>{a.close();e(n.error||Error("旧库读取中止"))};n.oncomplete=()=>{a.close();try{const e=At()
;if(!r.result&&c.result.length)Nt();if(r.result&&(!$t(r.result)||r.result.format!==undefined))Nt();for(const[t,n]of c.result.entries()){
if(!Array.isArray(n)||n.length!==2||!ct.includes(n[0])||typeof n[1]!=="string")Nt();e[n[0]][n[1]]=l.result[t]}t({rows:e,primary:!!r.result,keys:o.result,hash:r.result?.hash})}catch(t){e(t)}}}catch(t){
a.close();e(t)}}})}function Zt(t,e){const[n,a,s,i]=t;if(i==="1"&&!e?.primary)Nt();return Gt(e?.primary?e.rows:JSON.parse(n??"{}"),JSON.parse(a??"{}"),JSON.parse(s??"{}"))}function te(t){
const{cols:e,drafts:n}=t;const a=n[N]||{};for(const t in a)if(t.startsWith("event:")&&!/^event:new(?:\||$)/.test(t)&&!e.events[t.slice(6)])delete a[t];const s=n["stream20-design-draft"]
;if(s?.sources?.some(({type:t,id:n})=>{if(t==="day"){const t=e.days[n.slice(0,10)]?.evening;return!t||(t.sourceId||n.slice(0,10))!==n}return!e[t==="hyp"?"hyps":"events"][n]}))ee(s)}function ee(t){
if(!t.id&&!t.customName)t.name="";t.sources=[];delete t.basis;t.removed=true}async function ne(e,n){const a=await Ut("control",false,(t,e,n)=>!!n);Dt.foundPrimary=a;let s,i,r;if(!a){if(e)Nt();i=Yt()
;s=t?await Qt():null;if(n!==null&&s?.primary)Nt();r=n!==null?Xt(n):Zt(i,s)}return Ut(["control","docs","editions"],true,async(t,e,a)=>{if(a){Dt.foundPrimary=true;Lt(a);return{m:a,
snap:await Kt(t,e,a.active)}}if(!r||await Ft(t.objectStore("docs").count())||await Ft(t.objectStore("editions").count()))Nt();a=Tt()
;if(s?.primary||i.some(t=>t!==null))a.previous=s?.primary?"idb":"local";if(c&&s?.keys&&!await Ft(e.get("accountKeys"))){const{dek:t,mack:n}=s.keys
;if(t?.extractable!==false||n?.extractable!==false||t.algorithm.name!=="AES-GCM"||n.algorithm.name!=="HMAC")Nt();e.put({dek:t,mack:n},"accountKeys")}Wt(t,e,"base",r);const o=await Kt(t,e,"base")
;if(!ae(r,o)||n!==y.getItem(T)||!Ot(i,Yt()))Nt();e.put(a,"primary");return{m:a,snap:o,migrated:true}})}function ae(t,e){
return Ot(t.del,e.del)&&Ot(t.drafts,e.drafts)&&ct.every(n=>Object.keys(t.cols[n]).length===Object.keys(e.cols[n]).length&&Object.entries(t.cols[n]).every(([t,a])=>Ot(a,e.cols[n][t])))}function se(t){
if(t===null&&lt==="local"&&Dt.local!==null)Nt();const e=JSON.parse(t??"{}");if(!e?._local)return{m:Tt(),snap:Xt(t),other:{}};const{m:n,del:a,drafts:s,other:i}=e._local;Lt(n)
;if(!a||!s||!i||ct.some(t=>!e[t]||typeof e[t]!=="object"||Array.isArray(e[t])))Nt();return{m:n,other:i,snap:{cols:Object.fromEntries(ct.map(t=>[t,e[t]])),del:a,drafts:s}}}function ie(t){
if(!navigator.locks)throw Error("浏览器无法保护多个页面的写入，已暂停保存。");return navigator.locks.request(h("stream20-local"),()=>{const e=y.getItem(T);if(y.getItem(kt)==="1"||e!==Dt.local)throw Error(Et);const n=se(e)
;_t(n.m);const a=t(n);const{snap:{cols:s,del:i,drafts:r},m:o,other:c}=n,l=JSON.stringify({...s,_local:{m:o,del:i,drafts:r,other:c}});y.setItem(T,l);Dt.local=l;return a})}async function re(){
let t=true,e,n;try{m();t=y.getItem(kt)==="1";e=y.getItem(T);if(!t&&e&&JSON.parse(e)?._local)throw Error("local");Dt.db=await Jt();n=await ne(t,e);lt="idb";try{y.setItem(kt,"1")
;if(n.m.previous)Dt.notice="已从原版本独立转入记录。旧版原件保留，后续两边各自保存。";if(e!==null)Dt.notice="发现独立的旧快照。已隔离，未覆盖本机记录。"}catch{Dt.notice="浏览器未能保存主库识别标志。请先备份。"}}catch(a){const s=!!Dt.db;Dt.db?.close();Dt.db=null
;if(t||s||i||a.name==="VersionError"||a.message==="blocked"){Dt.notice="本机数据库暂时打不开。请关闭其他页面并刷新重试。请保留浏览器数据，也可以在新环境恢复备份。";render();return}try{m();if(!navigator.locks)Nt();if(e===null){
await navigator.locks.request(h("stream20-local"),()=>{if(y.getItem(kt)==="1")Nt();e=y.getItem(T);if(e!==null)return;const t=Zt(Yt(),null),n=Tt();e=JSON.stringify({...t.cols,_local:{m:n,del:t.del,
drafts:t.drafts,other:{}}});y.setItem(T,e)})}n=se(e);Dt.local=e;lt="local";Dt.notice="正在使用容量较小的本机备用存储。建议尽早备份。"}catch{Dt.notice="旧格式记录无法读取。原数据已保留，暂未开放写入，请检查浏览器存储后重试。";render();return}}m()
;const{snap:a,m:s}=n;S=a.cols;Object.assign(Dt,{active:s.active,epoch:s.epoch,del:a.del,inputs:a.drafts,marker:s});vt=Y(Dt.inputs[N]||{});je=Y(vt);const r=Dt.inputs["stream20-inputs"]
;if(r?.hypNew)yt.hypNew=Y(r.hypNew);if(r?.hypOpen&&S.hyps[r.hypOpen.id]){yt.hypOpen=Y(r.hypOpen);yt.hypFilter="all"}document.dispatchEvent(new Event("stream20:loaded"));dt=true;refresh();await cn()}
function oe(t){_t(t);if(t.privacy!==Dt.marker.privacy)throw Error(Et)}function ce(t,e){if(!dt||!jt.includes(t))throw Error("草稿暂不可用");const n=Dt.failedInputs?.has(t)?Dt.failedInputs.get(t):Dt.inputs[t]
;if(Ot(n,e)&&!Dt.errors.has(t))return;const a=(a,s,i)=>{oe(a);if(!Ot(s[t],n)&&!Ot(s[t],e)){if(e===undefined)return;throw Error(Et)}if(e===undefined)delete s[t];else s[t]=e;a.rev++;if(i){
i.put(s,Ct(Dt.active,"drafts"));i.put(a,"primary")}};const s=lt==="idb"?Ut("control",true,async(t,e,n)=>a(n,await Ft(e.get(Ct(Dt.active,"drafts"))),e)):ie(({m:t,snap:e})=>a(t,e.drafts))
;if(e===undefined)delete Dt.inputs[t];else Dt.inputs[t]=e;zt(s.then(()=>{Dt.errors.delete(t);Dt.failedInputs?.delete(t)},e=>{Dt.inputConflict=e.message===Et;Dt.errors.add(t);Dt.failedInputs??=new Map
;if(!Dt.failedInputs.has(t))Dt.failedInputs.set(t,n)}))}const le={getItem:t=>JSON.stringify(Dt.inputs[t]??null),setItem:(t,e)=>ce(t,JSON.parse(e)),removeItem:t=>ce(t,undefined)}
;function de(t,e,n,a,s){const i=[],r=Date.now();t.forEach(([t,a,s],o)=>{if(s===undefined){n[t+"/"+a]=r;if(t==="events"||t==="hyps")i.push({type:t==="events"?"event":"hyp",id:a})
;if(t==="meta"&&a.startsWith("chat:"))i.push({type:"chat",id:a.slice(5)})}else delete n[t+"/"+a];if(t==="days"&&e[o]?.caps?.length){const t=new Set((s?.caps||[]).map(t=>t.id))
;for(const n of e[o].caps)if(!t.has(n.id))i.push({type:"cap",id:a+"|"+n.id})}if(t==="days"&&e[o]?.evening&&!s?.evening){const t=e[o].evening.sourceId||a;n["review/"+t]=r;i.push({type:"day",id:t})}})
;if(i.length){s.privacy=(s.privacy||0)+1;for(const{type:t,id:e}of i){const n=a[N]||{},s=a["stream20-design-draft"],i=a["stream20-inputs"];if(t==="event")delete n["event:"+e]
;if(t==="chat")delete n["chat:"+e];if(t==="cap"){delete n["capture:"+e];delete n["event:new|"+e]}if(t==="day")for(const t of["evening:","min:"])delete n[t+e.slice(0,10)]
;if(t==="hyp"&&i?.hypOpen?.id===e)delete i.hypOpen;if(s?.sources?.some(n=>n.type===t&&n.id===e))ee(s)}}return i}function ue(t,e,n=[],a=[]){if(!dt)throw Error("本机记录未打开。")
;const s=a.map(([t,e])=>[t,e,Dt.inputs[t]]);const i=Dt.active,r=t.map(([t,n],a)=>[t,n,e[a]]).concat(n);const o=(n,a,o,c,l)=>{_t(n);r.forEach(([t,e,n],s)=>{
if(!Ot(n,c[s])||Dt.del[t+"/"+e]!==a[t+"/"+e])throw Error(Et)});for(const[t,e,n]of s){if(t==="stream20-design-draft"&&o[t]?.token!==n?.token)continue
;if(!Ot(o[t],n)&&!(Dt.failedInputs?.has(t)&&Ot(o[t],Dt.failedInputs.get(t))))throw Error(Et);if(e&&o[t])delete o[t][e];else if(!e)delete o[t]}const d=de(t,e,a,o,n)
;if(yt.hypSaving&&o["stream20-inputs"]&&Ot(o["stream20-inputs"],Dt.inputs["stream20-inputs"])){const n=o["stream20-inputs"];if(n.hypOpen&&t.some(([t,e])=>t==="hyps"&&e===n.hypOpen.id))delete n.hypOpen
;if(n.hypNew&&t.some(([t],n)=>t==="hyps"&&!e[n]))delete n.hypNew;if(!n.hypNew&&!n.hypOpen)delete o["stream20-inputs"]}n.rev++;n.list[i].changed=Date.now();l(d);return{del:a,d:o,m:n,removed:d}}
;const c=lt==="idb"?Ut(["control",Mt(i)],true,async(e,n,a)=>{const c=e.objectStore(Mt(i))
;const[l,d,...u]=await Promise.all([n.get(Ct(i,"del")),n.get(Ct(i,"drafts")),...r.map(([t,e])=>c.get(qt(i,t,e)))].map(Ft));return o(a,l,d,u,e=>{for(const[e,n,a]of t){const t=qt(i,e,n)
;if(a===undefined)c.delete(t);else c.put(a,t)}n.put(l,Ct(i,"del"));if(e.length||s.length||yt.hypSaving)n.put(d,Ct(i,"drafts"));n.put(a,"primary")})
}):ie(({m:e,snap:n})=>o(e,n.del,n.drafts,r.map(([t,e])=>n.cols[t][e]),()=>{for(const[e,a,s]of t){if(s===undefined)delete n.cols[e][a];else n.cols[e][a]=s}}))
;return zt(c.then(({del:e,d:n,m:a,removed:i})=>{Dt.writeError=null;for(const[n,a]of t){const t=n+"/"+a;if(e[t])Dt.del[t]=e[t];else delete Dt.del[t]}if(yt.hypSaving&&!n["stream20-inputs"]){
delete Dt.inputs["stream20-inputs"];Dt.errors.delete("stream20-inputs");Dt.failedInputs?.delete("stream20-inputs")}for(const[t,,e]of s)if(Dt.inputs[t]===e){
if(t in n)Dt.inputs[t]=n[t];else delete Dt.inputs[t];Dt.errors.delete(t);Dt.failedInputs?.delete(t)}if(i.length){for(const t of[N,"stream20-design-draft","stream20-inputs"]){
if(t in n)Dt.inputs[t]=n[t];else delete Dt.inputs[t]}Dt.marker.privacy=a.privacy}Dt.marker.list=a.list},t=>{Dt.writeError=t.message||"write";throw t}))}async function pe(t=Dt.active){m()
;if(!dt||fe())throw Error("请等当前回复和记录保存完成后重试。");ls();if(Ao.dirty)await Ho();while(Dt.pending.size)await Promise.all([...Dt.pending]);await Pt()
;if(fe()||Dt.errors.size||Js.size||yt.reviewSaving||yt.hypSaving||qr.busy||!on)throw Error("还有未完成的保存，请先处理或重试。");if(lt==="local"){const e=y.getItem(T);if(e!==Dt.local)throw Error(Et)
;const{m:n,snap:a,other:s}=se(e);_t(n);return{m:n,snap:t===n.active?a:s[t],created:(new Date).toISOString()}}return Ut(["control",Mt(t)],false,async(e,n,a)=>{_t(a);const s=(new Date).toISOString()
;return{m:a,snap:await Kt(e,n,t),created:s}})}function fe(){return typeof ai!=="undefined"&&(ai.request||ai.hypRequest)||typeof chat!=="undefined"&&(chat.request||chat.busy?.size||chat.queues?.size)}
async function me(){try{Dt.persistent=navigator.storage?.persist?await navigator.storage.persist()?"已获准":"未获准":"浏览器不支持"}catch{Dt.persistent="未获准"}const t=L("#disk-persist")
;if(t)t.textContent=Dt.persistent}function he(){const t=ct.reduce((t,e)=>t+Object.keys(S[e]).length,0)
;return'<div id="disk-info"><p>本机存储：'+(lt==="idb"?"IndexedDB":"localStorage")+" · "+t+' 份文档</p><p class="fine">持久存储：<span id="disk-persist">'+Dt.persistent+"</span></p>"+bn()+(Dt.notice?'<p class="warn">'+_(Dt.notice)+"</p>":"")+"</div>"
}const ye=(()=>{const t=["days","hyps","weeks","events","archives","meta"];const e=Object.entries,n=Object.values,a=Object.keys,s=Object.hasOwn;const i=t=>!!t&&typeof t==="object"&&!Array.isArray(t)
;const r=t=>typeof t==="string",o=t=>r(t)&&!!t.trim();const c=t=>Number.isSafeInteger(t)&&t>=0&&t<Number.MAX_SAFE_INTEGER;const l=(t,e="记录结构")=>{if(!t)throw Error(e+"无法通过核对。请保留原文件，检查来源版本或换一份完整备份。")}
;const d=(t,e)=>{l(Array.isArray(t),e);return t};const u=(t,e)=>d(t,e).every(r);const p=(t,e,n)=>l(i(t)&&a(t).every(t=>e.includes(t)),n||"字段或版本")
;const f=t=>r(t)&&/^[1-9]\d{3}-\d{2}-\d{2}$/.test(t)&&Number.isFinite(Date.parse(t))&&new Date(t).toISOString().slice(0,10)===t;const m=t=>l(f(t),"记录日期")
;const h=t=>l(r(t)&&/^\d{4}-\d\d-\d\dT(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d{1,3})?)?(?:Z|[+-]\d\d:\d\d)$/.test(t)&&f(t.slice(0,10))&&Number.isFinite(Date.parse(t)),"时间戳")
;const y=t=>r(t)&&/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(t);const v=new Set;const g=t=>{if(t===undefined||v.has(t))return;l(o(t)&&t.length<=128,"计时时区");try{new Intl.DateTimeFormat("zh-CN",{timeZone:t})
}catch{l(false,"计时时区")}v.add(t)};const w=t=>o(t)&&t.length<=256&&!/[\s"'<>\\\x00-\x1f]/.test(t)&&!s(Object.prototype,t)&&t!=="prototype";const b=t=>l(w(t),"记录编号");const k=(t,e,n)=>{b(e)
;l(!t.has(e),n+"编号重复，");t.add(e)};function x(t,e,n=false){const a=new Map;for(const s of d(t,e)){b(s?.id);l(!a.has(s.id),e+"编号重复，");if(n)l(o(s.name),e+"名称");a.set(s.id,s)}return a}
const I=(t,e,n)=>l(t.has(e),n+"关联");const E=(t,e)=>l(u(t,e)&&new Set(t).size===t.length,e);const D=/<(?:div class="(?:hmeta|hs)"|span class="(?:hno|pre|st (?:test|revised))"|br|\/div|\/span)>/g
;function O(t,e=0){l(e<=48,"嵌套层数");if(t===null||typeof t==="boolean")return;if(r(t)){l(t.length<=8*1024*1024,"单段文字长度");return}if(typeof t==="number"){
l(Number.isFinite(t)&&Math.abs(t)<=Number.MAX_SAFE_INTEGER,"数值");return}if(Array.isArray(t)){l(t.length<=2e5,"列表长度");for(const n of t)O(n,e+1);return}l(i(t),"字段类型");for(const n of a(t)){
l(!s(Object.prototype,n)&&n!=="prototype"&&n.length<=4096&&!/[\x00-\x1f<>]/.test(n),"字段名称");const a=t[n];if(n==="line")l(r(a)&&!a.replace(D,"").includes("<"),"复盘显示格式");if(n==="_t")l(c(a),"更新时间")
;if(n==="id"&&r(a))l(!/["'<>\\\x00-\x1f]/.test(a),"编号");if(n==="inten")l(a===""||c(a)&&a<=5,"情绪强度");O(a,e+1)}}function j(t,e=false){p(t,["review","preds","caps","hyps","timeline"],"聊天所选材料")
;if(t.review!=null||e)l(r(t.review),"材料文字");if(t.timeline!=null)l(u(t.timeline,"时序材料"),"时序材料");for(const a of d(e?t.preds:t.preds??[],"预测材料")){p(a,["text","result","actual"],"预测材料")
;l(n(a).every(r),"预测材料")}for(const n of d(e?t.caps:t.caps??[],"随手记材料")){p(n,["time","fact","emos","inten","quote","care"],"随手记材料");if(n.emos!=null)l(u(n.emos,"随手记材料"),"随手记材料")
;for(const t of["time","fact","quote","care"])if(t in n)l(r(n[t]),"随手记材料")}for(const n of d(e?t.hyps:t.hyps??[],"假设材料")){p(n,["no","text","sup","con"],"假设材料")
;l(r(n.text)&&c(n.no)&&["sup","con"].every(t=>!(t in n)||c(n[t])),"假设材料")}}function C(t){p(t,["date","materials"],"聊天附件");m(t.date);if(t.materials!==undefined)j(t.materials)}function q(t,chat=false){
p(t,chat?["role","content","at","ctx","partial","stopReason"]:["role","content","stopReason"],"对话字段");l(["user","assistant"].includes(t.role)&&r(t.content),"对话文字及角色");if(t.at!=null)h(t.at)
;if(t.ctx!=null){l(t.role==="user","聊天材料归属");C(t.ctx)}if(t.partial!=null)l(typeof t.partial==="boolean","回复完成状态");if(t.stopReason!=null)l(r(t.stopReason),"回复结束原因")}function M(t,n){
p(n,["id","title","created","updated","messages","cards","_t"],"聊天记录字段");b(n.id);l(t==="chat:"+n.id&&r(n.title),"聊天标题和编号");h(n.created);h(n.updated);for(const t of d(n.messages,"聊天消息"))q(t,true)
;if(n.cards!=null)l(i(n.cards),"聊天卡片");for(const[t,a]of e(n.cards||{})){p(a,["type","text","status","existing","ref","undoUntil","replaced"],"聊天卡片字段")
;l(/^(?:0|[1-9]\d*):[012]$/.test(t)&&n.messages[t.split(":")[0]]?.role==="assistant","聊天卡片来源");l(["hyp","pred","ev","plan"].includes(a.type)&&["added","undone"].includes(a.status)&&r(a.text),"聊天卡片类型")
;if(a.existing!=null)l(typeof a.existing==="boolean","已有卡片标志");if(a.undoUntil!=null)l(c(a.undoUntil),"卡片时间");const e=a.ref;if(a.replaced!=null){l(a.type==="plan","替换的时段")
;for(const t of x(a.replaced,"原时间计划").values())l(y(t.start)&&(y(t.end)||t.end==="24:00")&&t.start<t.end,"原时间计划")}if(!e&&a.status==="undone")continue;if(a.type==="plan"){p(e,["date","ids"],"计划卡片")
;m(e.date);E(e.ids,"计划卡片时段");e.ids.forEach(b)}else if(a.type==="pred"){p(e,["date","id"],"预测卡片");m(e.date);b(e.id)}else{p(e,["id","no","hypId"],"假设或证据卡片");b(e.id);l(c(e.no)&&e.no>0,"假设编号")
;if(a.type==="ev")b(e.hypId)}}}function T(t){p(t,["summary","explores"],"当天 AI 记录");if(t.summary!=null){const e=t.summary;p(e,["text","at","model","stopReason","stopped"],"当天总结")
;l(r(e.text)&&(e.model==null||r(e.model))&&(e.stopReason==null||r(e.stopReason))&&(e.stopped==null||typeof e.stopped==="boolean"),"当天总结");h(e.at)}for(const e of x(t.explores||[],"探索记录").values()){
p(e,["id","at","model","messages"],"探索字段");h(e.at);if(e.model!=null)l(r(e.model),"探索模型");for(const t of d(e.messages,"探索消息"))q(t)}}function N(t,e){m(t.slice("ai-explore:".length))
;p(e,["id","messages","input","materials","selection","contextSummary","model"],"探索草稿");if(e.id!=null)b(e.id);for(const t of d(e.messages||[],"探索草稿"))q(t)
;for(const t of["input","contextSummary","model"])if(e[t]!=null)l(r(e[t]),"探索文字");if(e.materials!=null)j(e.materials,true);if(e.selection!=null){
p(e.selection,["review","preds","caps","events","archives","hyps","timeline"],"探索材料选择");l(n(e.selection).every(t=>typeof t==="boolean"),"探索材料选择")}}function L(t,e,n){b(t.slice(5))
;p(e,["input","attachment","reply","index","userAt"],"聊天草稿");if(e.input!=null)l(r(e.input),"聊天输入");if(e.attachment!=null)C(e.attachment);if(e.reply!=null){q(e.reply,true)
;const t=n?.messages[e.index-1];l(c(e.index)&&e.index>0&&e.reply.role==="assistant"&&t?.role==="user"&&t.at===e.userAt,"未完成回复与原消息");h(e.userAt)}}function _(t){
const e=t.cols.meta["checklist:v1"],n=e?.outing;if(!n||e.trip||n.version!==19||!Array.isArray(n.decisions)||!Array.isArray(e.requirements))return;const a=new Set,s=new Map
;for(const t of e.requirements){
if(t.day===n.day&&!t.used&&!t.inactive)a.add(JSON.stringify([t.taskId,t.day,t.placeId||"",t.id]));else if(t.day!==n.day)s.set(JSON.stringify([t.taskId,t.placeId||"",t.id]),t.day)}
for(const t of n.decisions){if(!Array.isArray(t.keys)||t.keys.length<2||!t.keys.some(t=>a.has(t)))continue;t.keys=t.keys.filter(e=>{if(a.has(e))return true;try{const a=JSON.parse(e)
;return!(Array.isArray(a)&&a.length===4&&a[1]===n.day&&a[3]===t.id&&s.has(JSON.stringify([a[0],a[2],a[3]]))&&JSON.stringify(a)===e)}catch{return true}})}}function R(a){O(a)
;p(a,["cols","del","drafts"],"备份内容");const{cols:f,del:v,drafts:D}=a;p(f,t,"集合名称");l(t.every(t=>i(f[t]))&&i(v)&&i(D),"集合、草稿或删除信息");const{days:j,events:C,hyps:q,weeks:_,archives:R,meta:H}=f
;for(const[n,a]of e(v)){const e=n.indexOf("/"),i=n.slice(0,e),r=n.slice(e+1);l(e>0&&(t.includes(i)||i==="review")&&o(r)&&c(a)&&a>0,"删除标记");if(i==="review"){const t=r.slice(0,10),e=j[t]?.evening;m(t)
;l(!e||(e.sourceId||t)!==r,"已删除的每日复盘")}else if(s(f[i],r)){const t=f[i][r]?._t??(r==="tlcats"&&H.tlcatsUpdated?._t);l(c(t)&&t>a,"已删除的记录")}}for(const n of t)for(const[t,a]of e(f[n])){if(n!=="meta")b(t)
;l(i(a)||n==="meta"&&t==="tlcats"&&Array.isArray(a),"文档");if(["events","hyps","archives"].includes(n))l(a.id===t,"文档内外编号");if(n!=="meta")l(a.version===undefined&&a.schema===undefined,"文档版本")}
const B=H.planning||{},P=H["checklist:v1"],z=H.tripHistory?.trips||[];const J=B.tasks||[],F=x(J,"计划任务"),U=x(B.focuses||[],"周重点"),W=x(B.directions||[],"长期方向");const K=t=>I(F,t,"计划任务")
;const V=new Set,Y=new Set,$=new Set,G=new Set,X=new Set;const Q=t=>{if(t)l(s(q,t)||s(v,"hyps/"+t),"假设关联")}
;const Z=["planning","checklist:v1","interruptions","actionSteps","timer","pendingTimer","tripHistory","reflows","tlcats","tlcatsUpdated","counters"];for(const[t,n]of e(H)){
if(t.startsWith("chat:"))M(t,n);else if(t.startsWith("memo:")){l(t==="memo:"+n.id&&r(n.text),"备忘录");b(n.id);if(n.created)h(n.created);if(n.updated)h(n.updated)}else if(t.startsWith("checkNote:")){
l(r(n.text),"检查反馈");X.add(t)}else l(Z.includes(t),"未知记录类别");if(t!=="checklist:v1")l(n.schema===undefined,"记录结构版本")
;if(n.version!==undefined)l(["planning","actionSteps"].includes(t)&&n.version===1,"业务版本")}if(H.planning){
p(B,["_t","version","tasks","directions","focuses","primary","moves","home","prepared"],"计划字段或版本");l(Array.isArray(B.tasks),"计划清单");for(const t of J){
p(t,["id","day","title","first","mini","criteria","when","placeId","placeName","focusId","done","cancelled","items","createdAt","updatedAt","completedAt","actionEpoch","savedSlot"],"任务字段");m(t.day)
;l(o(t.title),"任务名称");for(const e of["done","cancelled"])if(e in t)l(typeof t[e]==="boolean","任务状态");for(const e of["createdAt","updatedAt","completedAt"])if(t[e]!=null)l(c(t[e]),"任务时间")
;if(t.focusId)I(U,t.focusId,"周重点");if(t.items!=null)l(r(t.items)||Array.isArray(t.items),"任务物品")}for(const t of W.values())l(o(t.title),"长期方向");for(const t of U.values()){m(t.week);l(o(t.title),"周重点")
;if(t.directionId)I(W,t.directionId,"方向")}for(const[t,n]of e(B.primary||{})){m(t);K(n);l(F.get(n).day===t,"重点日期")}for(const t of d(B.moves||[],"改期记录")){m(t.from);m(t.to);K(t.id)}
for(const[t,n]of e(B.prepared||{})){m(t);l(c(n.at),"提前安排时间");x(n.tasks,"提前安排");for(const t of n.tasks)K(t.id)}}function tt(t){for(const e of d(t,"证据列表")){
l(i(e)&&["sup","con"].includes(e.kind)&&(!e.str||["weak","strong"].includes(e.str)),"证据");if(e.date)m(e.date);if(e.note!=null)l(r(e.note),"证据文字")}}let et=0;const nt=new Set;for(const t of n(q)){
l(c(t.no)&&t.no>0&&!nt.has(t.no),"假设编号");et=Math.max(et,t.no);nt.add(t.no);m(t.created);if(t.revisedOn)m(t.revisedOn);if(t.updated)h(t.updated)
;l((o(t.text)||o(t.sit)||o(t.rea))&&["test","solid","revised"].includes(t.status),"假设");tt(t.ev);for(const e of d(t.history||[],"假设历史")){l(i(e),"历史假设");if(e.from)m(e.from);if(e.to)m(e.to);tt(e.ev||[])
}}if(H.counters||et)l(c(H.counters?.hypSeq)&&H.counters.hypSeq>=et,"假设编号计数器");function at(t,e=false,n=true){if(n)k(V,t?.id,"时间片");else b(t?.id)
;l(y(t.start)&&(y(t.end)||t.end==="24:00"||e&&!t.end),"时段起止");if(t.taskId)K(t.taskId);if(t.planId)b(t.planId);if(t.cat)b(t.cat);g(t.zone);if(t.ms!==undefined)l(c(t.ms)&&t.ms>0,"时段毫秒数")
;if(t.offsetMs!==undefined)l(c(t.offsetMs)&&t.offsetMs<6e4,"时段偏移");if("startISO"in t||"endISO"in t){h(t.startISO);h(t.endISO);const e=Date.parse(t.endISO)-Date.parse(t.startISO)
;l(e>0&&(t.ms===undefined||e===t.ms),"时段长度")}else l(t.ms>0||!e&&t.end>t.start,"时段长度")}for(const[t,n]of e(j)){m(t);l(n.date===t,"每日记录日期")
;p(n,["date","preds","caps","evening","skip","plan","tl","tlShort","ai","_t"],"每日记录字段");if(n.ai!=null)T(n.ai);for(const t of d(n.preds||[],"预测")){k($,t?.id,"预测");l(r(t.text),"预测文字");Q(t.hid)
;if(t.at)h(t.at);l(!t.id.includes(".")&&(!t.result||["hit","miss","half"].includes(t.result)),"预测结果")}for(const e of d(n.caps||[],"随手记")){k(Y,e?.id,"随手记");h(e.at);Q(e.hyp)
;for(const t of["body","emos","tags"])if(e[t]!=null)l(u(e[t],"随手记"),"随手记");if(e.reviewId)l(C[e.reviewId]?.capRef===t+"|"+e.id,"随手记与单件复盘")}const e=n.evening;if(e!=null){
l(["std","min"].includes(e.mode)&&i(e.raw),"每日复盘");if(e.at)h(e.at);if(e.edited)h(e.edited);if(e.sourceId)l(w(e.sourceId)&&e.sourceId.split("|")[0]===t,"每日复盘来源");Q(e.D?.hid)}
for(const t of["plan","tl","tlShort"])for(const e of d(n[t]||[],"时间片"))at(e,t==="tlShort")}for(const t of n(C)){m(t.date);l(o(t.title)||o(t.facts),"单件复盘正文");if(t.created)h(t.created)
;if(t.updated)h(t.updated);for(const e of["body","emos"])if(t[e]!=null)l(u(t[e],"单件复盘"),"单件复盘");Q(t.Dres?.hid)}for(const[t,n]of e(_)){m(t);if(n.at)h(n.at)
;l(u(n.said||[],"周复盘")&&u(n.did||[],"周复盘"),"周复盘")}for(const t of n(R)){m(t.date);h(t.imported);l(t.data?.format==="review-archive/v1"&&t.data.date===t.date&&o(t.data.summary?.headline),"对话存档")
;for(const e of[t.data.summary.points,t.data.open_questions,t.data.claude_view,t.data.deep_dive?.timeline,t.data.deep_dive?.gaps])if(e!=null)l(u(e,"存档段落"),"存档段落")
;for(const e of d(t.data.predictions||[],"存档预测"))l(r(e?.text),"存档预测");for(const e of d(t.applied,"存档的假设操作")){l(c(e.no)&&["new","evidence","update"].includes(e.kind),"存档的假设操作");tt(e.ev||[])}
if(t.resolvedQ)l(d(t.resolvedQ,"存档的问题").every(c),"存档的问题")}for(const t of x(H.tlcats||[],"时序类别",true).values())if(t.color)l(/^#[0-9a-f]{6}$/i.test(t.color),"类别色彩")
;const st=H.timer||H.pendingTimer?.timer;l(!(H.timer&&H.pendingTimer),"重复计时");if(H.pendingTimer){l(i(st),"待确认计时");h(H.pendingTimer.until);g(H.pendingTimer.zone)}if(st){
p(st,["_t","cat","label","startISO","zone","actionStep","taskId","planDates","planId"],"计时字段");b(st.cat);h(st.startISO);g(st.zone);if(st.taskId)K(st.taskId);if(st.planId)b(st.planId)
;for(const[t,n]of e(st.planDates||{})){m(t);b(n)}}for(const t of["actionSteps","interruptions"])if(H[t]){l(i(H[t].byTask),"行动记录");for(const[n,a]of e(H[t].byTask)){K(n)
;for(const e of t==="interruptions"?d(a,"中断记录"):[a]){k(G,e?.id,"行动记录");l(e.taskId===n,"行动与任务");if(t==="actionSteps"){l(r(e.step),"下一步");h(e.confirmedAt)}else{m(e.day);h(e.at)
;if(e.timerStart)h(e.timerStart);if(e.closedAt)h(e.closedAt);l(r(e.note)&&c(e.rev)&&["pending","resumed","cancelled","done","replaced"].includes(e.status),"中断记录")}}}}const it=t=>{l(i(t),"调整快照")
;for(const e of d(t.parts,"调整时段")){m(e.date);at(e.row,false,false)}for(const e of d(t.tasks,"调整中的任务"))K(e.id)};if(H.reflows){const t=H.reflows;l(i(t.original),"首次重排");for(const[n,a]of e(t.original)){
m(n);it(a)}for(const e of x(t.records,"调整记录").values()){m(e.day);h(e.at);if(e.undoneAt)h(e.undoneAt);l(s(t.original,e.day)&&Array.isArray(e.rows),"重排历史");it(e.before);it(e.after);if(e.marks){
const t=e.marks;E(t.checked,"撤销勾选");E(t.skipped,"撤销跳过");if(t.route)for(const e of d(t.route,"撤销路线"))l(Array.isArray(e)&&e.length===2&&e.every(w),"撤销路线")
;if(t.items)for(const e of x(t.items,"撤销物品").values())l(Array.isArray(e.basis),"撤销依据")}}}const rt=new Set,ot=t=>{if(P?.schema!==2)return;const e=/^(?:i|p|via|out)(\d+)$/.exec(t)
;if(e)l(+e[1]<=P.seq,"清单编号计数器")};const ct=(t,e)=>{const n=x(t,e,true);for(const t of n.keys())ot(t);return n};const lt=t=>{for(const e of d(t||[],"行为来源")){p(e,["type","id"],"行为来源字段");b(e.id)
;l(["day","hyp","event"].includes(e.type),"行为来源");if(e.type==="event")l(s(C,e.id)||s(v,"events/"+e.id),"单件来源");if(e.type==="hyp")Q(e.id);if(e.type==="day")m(e.id.split("|")[0])}}
;const dt=new Set,ut=new Map,pt=new Set;const ft=t=>JSON.stringify([t.taskId,t.day,t.placeId||"",t.id]);function mt(t){for(const e of d(t||[],"物品来源")){b(e.id);m(e.day);K(e.taskId)}}function ht(t,e){
for(const n of ct(t,"路线站次").values()){p(n,["scene","id","name"],"路线字段");b(n.scene);if(e)I(dt,n.scene,"待到达站")}}function yt(t,e){for(const n of x(t,"出行决定").values()){
p(n,["id","mode","scene","name","keys"],"物品决定字段");l(["take","later","pickup","omit"].includes(n.mode)&&o(n.name),"物品决定");b(n.scene);E(n.keys,"物品来源");if(e){I(dt,n.scene,"取物地点");I(ut,n.id,"物品决定")
;for(const t of n.keys){I(pt,t,"决定与计划");l(JSON.parse(t)[3]===n.id,"决定与物品")}}}}function vt(t){const e=ct(t,"随身物品");for(const t of e.values()){
l(!t.status||["given","returned"].includes(t.status),"物品去向");mt(t.sources)}return e}function gt(t,e,n){const a=ct(e.actions,"检查动作");for(const s of a.keys()){
if(t)X.delete("checkNote:"+JSON.stringify([t.id,n,e.stop||0,s]))}return a}function wt(t,e,n,a){const s=gt(t,e,a),i=a==="leave"?vt(e.bag):new Map;for(const t of s.keys())l(!i.has(t),"动作与物品编号")
;if(n!==undefined){E(n,"勾选编号");for(const t of n)l(s.has(t)||i.has(t),"勾选内容")}if(e.day)m(e.day);mt(e.sources);for(const t of d(e.events||[],"物品变动")){b(t.id)
;l(o(t.name)&&["add","acquire","give","return","restore","undoAdd"].includes(t.op),"物品变动")}}function bt(t,e){
const n=["version","id","day","departedAt","departure","route","handled","stops","before","bag"]
;p(t,n.concat(e?["stopId","stop","name","phase","deferred","showLeave","stationDay","remaining","routeId","diverted","decisions","actions","waived","ignored","pickups","needs","sources","events"]:["endedDay"]),"出行字段")
;if(!e||t.id){k(rt,t.id,"出行");ot(t.id)}if(!e||t.day)m(t.day);if(!e)m(t.endedDay);const a=t.version===19;l(a||t.version===undefined&&!("departure"in t||"remaining"in t||"route"in t),"出行版本");if(a){
b(t.id);m(t.day);l(c(t.departedAt)&&Array.isArray(t.stops)&&t.route?.length,"出发快照");ht(t.route,false);vt(t.departure);if(t.handled)E(t.handled,"已处理需求")}
if(t.before)wt(t,t.before,t.before.checked,"before");const s=d(t.stops||[],"实到站次");for(let e=0;e<s.length;e++){const n=s[e];l(o(n.name)&&n.stop===e+1,"实际站号");if(a){
l(n.id===t.id+"/"+n.stop&&Array.isArray(n.checked)&&Array.isArray(n.events),"实际站次");m(n.day);b(n.scene)}wt(t,n,n.checked,"leave")}if(!e){vt(t.bag);l(!a||s.length>0,"已结束出行");return}
l(c(t.stop)&&t.stop>0&&o(t.name),"当前站");if(a){l(t.stop===s.length+1&&t.stopId===t.id+"/"+t.stop&&["transit","arrived","leave"].includes(t.phase),"进行中的站次");m(t.stationDay);ht(t.remaining,true)
;yt(t.decisions,false);l(Array.isArray(t.events),"本站物品变动");if(t.routeId)b(t.routeId);if(t.diverted){b(t.diverted.scene);ht(t.diverted.remaining,false)}}ct(t.needs,"缺少物品");wt(null,t,P.checked,"leave")}
if(P&&P.schema===undefined){p(P,["_t","scene","places","extra","checked","skipped","leaving"],"旧清单字段");l(c(P.scene)&&d(P.places,"旧地点")[P.scene]&&typeof P.leaving==="boolean","旧清单")
;for(const t of P.places)l(o(t.name)&&d(t.items,"旧物品").length&&t.items.every(o),"旧地点");for(const t of[P.checked,P.skipped,P.extra])l(d(t,"旧清单").every(o),"旧清单")}else if(P){
p(P,["_t","schema","seq","scene","fixed","places","catalog","extra","checked","skipped","trip","requirements","packDay","packing","outing"],"清单字段或版本")
;l(P.schema===2&&c(P.seq)&&(P.trip===null||i(P.trip)),"清单结构或版本");for(const[t,e]of ct(P.catalog,"清单目录")){l(["thing","before","leave"].includes(e.kind),"目录类型");ut.set(t,e);lt(e.refs)
;if(e.history)for(const t of d(e.history,"动作版本"))l(c(t.at)&&o(t.name),"过去的动作")}for(const t of ct(P.places,"地点").values())if(!t.off)dt.add(t.id);I(dt,P.scene,"当前地点")
;for(const t of[P.fixed,P.extra,...P.places.map(t=>t.items)])for(const e of x(t,"清单模板").keys())I(ut,e,"清单模板");E(P.checked,"清单勾选");E(P.skipped,"清单跳过");if(P.packDay)m(P.packDay)
;for(const t of d(P.requirements||[],"计划需求")){const e=ft(t);K(t.taskId);m(t.day);const n=F.get(t.taskId)
;l(!pt.has(e)&&ut.get(t.id)?.kind==="thing"&&n.day===t.day&&(n.placeId||"")===t.placeId,"计划所需物品");pt.add(e)}if(P.outing){const t=P.outing;p(t,["day","version","route","away","decisions"],"出发前字段")
;l(!P.trip&&t.version===19&&t.route?.[0]?.scene===P.scene,"出发前路线或版本");m(t.day);ht(t.route,true);yt(t.decisions,true);if(t.away){E(t.away,"暂不考虑地点");for(const e of t.away)I(dt,e,"暂不考虑地点")}}
if(P.packing){l(!P.trip&&P.packing.scene===P.scene,"出发检查");for(const t of gt(null,P.packing,"before").values())l(c(t.index),"出发动作顺序")}if(P.trip)bt(P.trip,true)}const kt=new Set
;for(const t of J)if(Array.isArray(t.items))for(const e of t.items){if(r(e))continue;const n=ft({...e,day:t.day,taskId:t.id,placeId:t.placeId});l(!kt.has(n)&&pt.has(n),"任务与清单物品");kt.add(n)}
l(kt.size===pt.size,"计划需求数量");if(H.tripHistory){p(H.tripHistory,["trips","_t"],"出行历史版本");d(H.tripHistory.trips,"出行历史");for(const t of z)bt(t,false)}l(!X.size,"反馈与历史站次")
;p(D,["drafts-v1","plan-drafts","interrupt-draft","quick-draft","flow-draft","design-draft","inputs"].map(t=>"stream20-"+t),"草稿类别");for(const t of n(D))l(i(t),"草稿内容")
;for(const[t,n]of e(D["stream20-drafts-v1"]||{})){if(t.startsWith("chat:")){l(!s(v,"meta/"+t),"已删除的聊天草稿");L(t,n,H[t]);continue}if(t.startsWith("ai-explore:")){N(t,n);continue}
l(i(n)&&/^(morning|evening|min|week|event|capture|import):/.test(t),"表单草稿");if(t.startsWith("event:"))l(!s(v,"events/"+t.slice(6)),"已删除的单件草稿")
;if(/^(evening|min):/.test(t)&&n._reviewBase)l(j[t.split(":")[1]]?.evening,"已删除的复盘草稿")}const xt=D["stream20-design-draft"];if(xt)lt(xt.sources);return true}const H=t=>{try{
return new Date(t).toISOString().slice(0,10)}catch{return""}};function B(t){let s=0;for(const[i,r]of e(t||{})){if(!r)continue
;if(i==="stream20-plan-drafts")for(const[t,n]of e(r))s+=t.startsWith("week:")?a(n).length:1;else if(i==="stream20-quick-draft")s+=(o(r.title)?1:0)+a(r.drafts||{}).length;else if(["stream20-drafts-v1","stream20-inputs"].includes(i))s+=n(r).filter(Boolean).length;else if(a(r).length)s++
}return s}const P=t=>(t["checklist:v1"]?.catalog||[]).filter(t=>t.kind!=="thing"&&(t.origin||t.refs?.length||t.history?.length));const z=t=>e(t).filter(([t])=>t.startsWith("memo:")).map(([,t])=>t)
;const J=t=>e(t).filter(([t])=>t.startsWith("chat:")).map(([,t])=>t);function F({cols:s,drafts:i}){const r=Object.fromEntries(t.map(t=>[t,a(s[t]).length]))
;const{days:o,hyps:c,weeks:l,archives:d,events:u,meta:p}=s;const f=p.planning||{},m=f.tasks||[],h=p["checklist:v1"],y=p.tripHistory?.trips||[],v=z(p),g=P(p)
;const w=n(p.interruptions?.byTask||{}).flat(),b=p.reflows?.records||[];let k="",x="";const I=t=>{if(t&&(!k||t<k))k=t;if(t&&t>x)x=t};let E=0,D=0;for(const[t,n]of e(o)){I(t);E+=n.caps?.length||0
;D+=(n.tl?.length||0)+(n.tlShort?.length||0)}for(const t of a(l))I(t);for(const t of n(c)){I(t.created);I(t.revisedOn);for(const e of[t,...t.history||[]])for(const t of e.ev||[])I(t.date)}
for(const t of[...n(u),...n(d)])I(t.date);for(const t of[...m,...b,...w])I(t.day);for(const t of f.focuses||[])I(t.week);for(const t of y){I(t.day);I(t.endedDay)}I(h?.trip?.day);I(h?.outing?.day)
;I(h?.packDay);for(const t of v){I(H(t.created));I(H(t.updated))}const O=J(p),j=n(o).filter(t=>t.ai?.summary).length;const C=n(o).reduce((t,e)=>t+(e.ai?.explores?.length||0),0);for(const t of O){
I(H(t.created));I(H(t.updated));for(const e of t.messages)if(e.at)I(H(e.at))}if(!k){for(const t of g)if(t.createdAt)I(H(t.createdAt));I(H(p.timer?.startISO||p.pendingTimer?.timer?.startISO))}return{
from:k,to:x,counts:{"每日记录":r.days,"单件复盘":r.events,"个人假设":r.hyps,"行为设计":g.length,"出行历史":y.length,"未完成计划":m.filter(t=>!t.done&&!t.cancelled).length,"未提交草稿":B(i),"周复盘":r.weeks,"对话归档":r.archives,"随手记":E,
"备忘录":v.length,"实际时段":D,"中断记录":w.length,"调整记录":b.length,...O.length?{"聊天对话":O.length,"聊天消息":O.reduce((t,e)=>t+e.messages.length,0)}:{},...j?{"AI总结":j}:{},...C?{"AI探索":C}:{}},documents:r}}
const U=t=>String(t??"").replace(/[&<>"']/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[t]));const W=t=>{if(!Number.isFinite(t)||t<=0)return""
;const e=Math.floor(t/6e4),n=t%6e4/1e3;return[e?e+" 分钟":"",n?n+" 秒":""].filter(Boolean).join(" ")};const K=t=>{const e=t=>Number(t.slice(0,2))*60+Number(t.slice(3))
;const n=t.ms??(t.startISO?Date.parse(t.endISO)-Date.parse(t.startISO):(e(t.end)-e(t.start))*6e4);return W(n)};function V(t,a="",s=""){R(t);if(a)m(a);if(s)m(s)
;if(a&&s&&a>s)throw Error("起始日期不能晚于结束日期。");const{days:i,hyps:o,events:c,weeks:l,archives:d,meta:u}=t.cols;const p=u.planning||{},h=u["checklist:v1"],y=F(t);const v=t=>t?(!a||t>=a)&&(!s||t<=s):!a&&!s
;const g=new Map,w=U;const b=t=>(t||[]).filter(Boolean).join("、");const k=(t,e)=>e==null||e===""?"":"<p><b>"+w(t)+"</b>"+w(e)+"</p>";const x=t=>t?"<p>"+w(t)+"</p>":""
;const I=(t,e)=>!e?"":"<article><h3>"+w(t)+"</h3>"+e+"</article>";const E=(t,e,n)=>{if(!n||!v(t))return;if(!g.has(t))g.set(t,[]);g.get(t).push(I(e,n))}
;const D=t=>t.nextIf||t.nextThen?k("下次","如果"+(t.nextIf||"……")+"，我就"+(t.nextThen||"……")):"";const O=t=>k("写完的感觉",{light:"轻一点",same:"差不多",heavy:"更沉了"}[t]);const j=t=>o[t]?"H"+o[t].no:t?"原假设已移除":""
;const C=t=>k("关联假设",t?.text||j(t?.hid));const q=t=>t.text||"在"+(t.sit||"……")+"时，我可能会"+(t.rea||"……");const M=({done:t,cancelled:e})=>t?"已完成":e?"已取消":"未完成"
;const T=t=>k((t.role==="user"?"我":"Claude")+(t.partial?" · 未完成":t.stopReason==="max_tokens"?" · 已截断":""),t.content);for(const t of J(u)){const e=new Map,n=H(t.created);for(const a of t.messages){
const t=H(a.at)||n;if(!v(t))continue;if(!e.has(t))e.set(t,[]);e.get(t).push(T(a))}for(const[a,s]of e)E(a,v(n)?"聊天 · "+t.title:"聊天 · 续",s.join(""))}const N=new Map((p.tasks||[]).map(t=>[t.id,t]))
;const L=new Map((p.directions||[]).map(t=>[t.id,t]));const _=new Map((p.focuses||[]).map(t=>[t.id,t]));const B=new Map((u.tlcats||["上课","学习","运动","吃饭","娱乐","社交","休息","睡觉","通勤","杂事"].map((t,e)=>({
name:t,id:"c"+e}))).map(t=>[t.id,t.name]));const V=t=>[t.start+(t.end&&t.end!==t.start?"–"+t.end:""),t.label||N.get(t.taskId)?.title,B.get(t.cat)].filter(Boolean).join(" · ")
;for(const[t,n]of e(p.prepared||{}))E(t,"提前的安排",n.tasks.map(t=>k(t.id===n.primary?"最重要":t.slot||"未定时",t.title+(t.id===n.primary&&t.slot?" · "+t.slot:""))).join(""))
;for(const t of _.values())E(t.week,"本周重点",x(t.title)+k("长期方向",L.get(t.directionId)?.title));for(const t of N.values()){
let e=x(t.title)+k("第一步",t.first)+k("最小行动",t.mini)+k("完成标准",t.criteria)+k("何时",t.when)+k("地点",t.placeName)
;e+=k("要带上",Array.isArray(t.items)?b(t.items.map(t=>r(t)?t:t.name)):t.items)+k("周重点",_.get(t.focusId)?.title);e+=k("保留的一步",u.actionSteps?.byTask?.[t.id]?.step)
;E(t.day,(p.primary?.[t.day]===t.id?"最重要的计划":"计划")+" · "+M(t),e)}for(const[t,n]of e(i)){if(!v(t))continue;let e=(n.plan||[]).map(t=>k("计划",V(t))).join("")
;const a=[...n.tl||[],...n.tlShort||[]].sort((t,e)=>t.start.localeCompare(e.start));for(const t of a)e+=k("投入",V(t)+" · "+K(t))+k("当时在做",t.actionStep);E(t,"计划与实际",e)
;E(t,"预测与对照",(n.preds||[]).map(t=>k({hit:"符合",miss:"落空",half:"部分符合"}[t.result]||"预测",t.text)+k("实际",t.actual)+k("关联假设",j(t.hid))).join(""));for(const e of n.caps||[]){
const n=b(e.emos)+(e.inten?"　强度 "+e.inten+"/5":"")
;E(t,"随手记",x(e.fact)+k("原话",e.quote)+k("感受",n)+k("身体",b(e.body))+k("我做了",e.did)+k("想做没做",e.wanted)+k("在乎",e.care)+k("标记",b(e.tags))+k(e.hypKind==="con"?"反例":"支持",j(e.hyp)))}const s=n.evening;if(s){
const e=s.raw,n=e.A||{},a=e.C||{}
;const i=k("投入最多",b([n.b0,n.b1,n.b2]))+k("主动做的事",n.self)+k("意外",e.surprise||s.surprise)+k("那一刻",a.fact||e.q1)+k("原话",a.quote)+k("身体",a.body)+k("行动",a.did)+k("在乎",a.care||e.q2)+k("换个角度",a.third)+k("下次想试",e.q3)+C(s.D)+k("留意",e.E?.watch||s.E?.watch)+k("明天的预测",e.E?.tmr||s.E?.tmr)+D(e)+O(s.after)
;E(t,s.mode==="std"?"每日复盘":"轻量复盘",i||x("当天已回看。"))}if(n.skip)E(t,"留白",x(n.skip.reason))
;if(n.ai?.summary)E(t,"AI 总结"+(n.ai.summary.stopped?" · 已停止":n.ai.summary.stopReason==="max_tokens"?" · 已截断":""),x(n.ai.summary.text))
;for(const[e,a]of(n.ai?.explores||[]).entries())E(t,"AI 探索 · 第 "+(e+1)+" 轮",a.messages.map(T).join(""))}for(const t of n(u.interruptions?.byTask||{}).flat()){const e={pending:"待继续",replaced:"另留说明",
done:"已完成",cancelled:"已取消",resumed:"已继续"}[t.status];const n=t.timerStart?Date.parse(t.at)-Date.parse(t.timerStart):0;E(t.day,"中断 · "+e,x(N.get(t.taskId)?.title)+k("当段计时",W(n))+k("回来之后",t.note))}
for(const t of u.reflows?.records||[])E(t.day,"当日调整"+(t.undoneAt?" · 已撤销":""),t.rows.map(t=>k(t.title||"安排",[t.before,t.after].filter(Boolean).join(" → "))).join(""));for(const t of n(c)){
const e=t.capRef?.split("|")||[]
;E(t.date,"单件复盘 · "+t.title,x(t.facts)+k("原话",t.quote)+k("感受",b(t.emos)+(t.inten?"　强度 "+t.inten+"/5":""))+k("身体",b(t.body))+k("事前预期",t.expect)+k("实际差异",t.gap)+k("岔路口",t.fork)+k("别的做法",t.alt)+k("选择的原因",t.why)+k("在乎",t.care)+k("换作朋友",t.friend)+C(t.Dres)+D(t)+O(t.after)+k("起点",f(e[0])?e[0]+" 的随手记":"")||x("仅保存了标题。"))
}const Y=t=>{const e=t.src?.startsWith("review:")?t.src.slice(7):"",n=e.slice(0,10),a=i[n]?.evening;const s=a&&v(n)&&(a.sourceId||n)===e?a.raw?.q1:""
;return k((t.kind==="con"?"反例":"支持")+(t.str==="weak"?" · 弱":t.str==="strong"?" · 强":""),[t.date,t.note||s||(e?"来源不可用":"")].filter(Boolean).join("　")||"未写说明")};const $=new Map;const G=(t,e,n)=>{
if(t&&v(e)){if(!$.has(t))$.set(t,[]);$.get(t).push(e+" "+n)}};for(const t of n(c))G(t.Dres?.hid,t.date,t.title);for(const[t,n]of e(i))G(n.evening?.D?.hid,t,"每日复盘");for(const t of n(o)){
for(const e of[...t.history||[],t]){const n=e===t?t.revisedOn||t.created:e.from||t.created;const a=(e.ev||[]).filter(t=>v(t.date||n));const s=e!==t?"过去的表述":t.status==="solid"?"较可信":"待验证"
;if(v(n)||a.length)E(v(n)?n:a[0].date,"假设 H"+t.no+" · "+s,x(q(e))+a.map(Y).join("")+k("相关复盘",b($.get(t.id))))}}const X=new Map((h?.places||[]).map(t=>[t.id,t]))
;const Q=t=>t==="fixed"?"每次出门":X.get(t)?.name||"原场景已移除";const Z=t=>{if(t.type==="event"){const e=c[t.id];return e?[e.date,v(e.date)?e.title:"单件复盘"].join(" "):"原复盘已移除"}if(t.type==="hyp")return j(t.id)
;const e=t.id.slice(0,10),n=i[e]?.evening;return n&&(n.sourceId||e)===t.id?e+" 每日复盘":"原复盘已移除"};for(const t of P(u)){const e=[{id:"fixed",items:h.fixed
},...h.places].find(e=>e.items.some(e=>e.id===t.id));const n=e?.off||e?.items.find(e=>e.id===t.id)?.off;const a=(t.history||[]).filter(t=>t.at).map(t=>H(t.at)).filter(v)
;const s=a.at(-1)||H(t.createdAt||t.updatedAt);const i=Q(e?.id)
;E(s,"行为设计 · "+(n?"已停用":"已启用"),x("如果"+(t.kind==="leave"?"我准备离开"+(e?.id==="fixed"?"所在地点":i):"我准备出门"+(e?.id==="fixed"?"":"去"+i))+"，我就"+t.name)+k("来源",b((t.refs||[]).map(Z)))+k("曾经的写法",b([...new Set((t.history||[]).filter(e=>e.at&&v(H(e.at))&&e.name!==t.name).map(t=>t.name))])))
}for(const t of u.tripHistory?.trips||[]){if(!v(t.day))continue;const e=(t.route||[]).map(t=>t.name).join(" → ");const n=t.stops.filter(t=>t.arrived).map(t=>t.name).join(" → ")
;let a=k("原定路线",e)+k("确认到达",n)+k("出发时",b(t.departure?.map(t=>t.name)));for(const e of[t.before,...t.stops].filter(Boolean)){const n=e===t.before;if(n&&!e.actions?.length)continue
;a+="<h4>"+w(n?"出门前":"第 "+e.stop+" 站 · "+e.name)+"</h4>";for(const t of e.events||[])a+=k({give:"交出",return:"归还",add:"添加",restore:"恢复随身",acquire:"获得",undoAdd:"撤销添加"}[t.op],t.name)
;for(const s of e.actions||[]){a+=k(!e.checked?"检查":e.checked.includes(s.id)?"已勾选":"未勾选",s.name);const i=u["checkNote:"+JSON.stringify([t.id,n?"before":"leave",e.stop||0,s.id])]
;if(i)a+=k("亲自记录的结果",i.text)}}E(t.day,"出行回看",a+k("结束时随身",b(t.bag.filter(t=>!t.status).map(t=>t.name))))}for(const t of n(d)){const e=t.data,n=e.deep_dive||{}
;let a=x(e.summary.headline)+(e.summary.points||[]).map(x).join("");for(const t of e.predictions||[])a+=k("预测",t.text)+k("实际",t.actual)+k("判断",t.result)
;a+=k("时刻",n.moment)+(n.timeline||[]).map(x).join("")+k("记不清的地方",b(n.gaps));for(const e of t.applied)a+=k("H"+e.no,e.text)+k("原来的判断",e.oldText)+(e.ev||[]).map(Y).join("")
;a+=k("行动",e.if_then)+k("明天的预测",e.tomorrow_prediction);for(const[n,s]of(e.open_questions||[]).entries())a+=k(t.resolvedQ?.includes(n)?"已解决":"待解问题",s);a+=k("对话中的其他观点",b(e.claude_view))
;E(t.date,"对话存档",a)}for(const[t,n]of e(l))E(t,"这一周的观察",k("预测偏差",n.dir)+k("我说在乎",b(n.said))+k("时间实际去了",b(n.did))+k("曾以为",n.was)+k("这周看到",n.saw))
;for(const t of z(u))E(H(t.updated||t.created),"备忘",x(t.text));const tt=[...g.keys()].sort().map(t=>"<section><h2>"+w(t||"未注明日期")+"</h2>"+g.get(t).join("")+"</section>").join("")
;const et=[a||y.from,s||y.to].filter(Boolean).join(" 至 ")
;return'<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+"<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'\">"+"<title>我的观察记录</title><style>"+'*{box-sizing:border-box}body{margin:auto;background:#f7f5ef;color:#273e38;max-width:48rem;padding:clamp(1rem,6vw,4.6rem);font:17px/1.85 "Songti SC","SimSun",serif;overflow-wrap:anywhere}'+"header{border-top:3px solid #386451;padding-top:1rem}small,b,h2,h3,h4{font:500 .87rem/1.8 system-ui,sans-serif;color:#486651}"+"h1{font-size:2rem;line-height:1.35;margin:.4em 0}h2{margin:3rem 0 .9rem;padding-top:.75rem;border-top:1px solid #bac7bc;font-size:1.35rem;letter-spacing:.04em}"+"article{margin:1.5rem 0}h3{font-size:1.06rem;color:#193d32;font-weight:600;margin-bottom:.45rem}h4{margin:.5rem 0}p{white-space:pre-wrap;margin:.15em 0}b{margin-right:.9em}"+"@media print{body{background:white;font-size:11pt;padding:0}h2,h3,h4{break-after:avoid}article{break-inside:avoid}}</style>"+"<header><small>溪流之上　·　个人阅读本</small><h1>我的观察记录</h1>"+x(et)+"<small>私人明文，妥善保管。这里只收录供阅读的记录，不能用来恢复应用。周记录归在周一，出行归在出发日。仅有时间戳的设计、备忘和聊天消息按协调世界时归日。不含未发送的草稿和聊天附件。</small></header>"+(tt||x("所选日期内没有可阅读的正文。"))+"</html>"
}return{validate:R,stats:F,readable:V,repairMovedSources:_}})();const ve=(()=>{const t=new TextEncoder,e=new TextDecoder("utf-8",{fatal:true});const n=t.encode("XLYS"),a=37,s=64*1024*1024;const i={
data:20,checklist:2,outing:19,trip:19,planning:20,precision:18,recovery:20,design:19,journal:20,drafts:20};const r=["17.0","18.0","19.0","20.0","7.0.0"]
;const o=t=>Array.from(t,t=>t.toString(16).padStart(2,"0")).join("");const c=()=>{if(!globalThis.crypto?.subtle||!crypto.getRandomValues)throw Error("这里无法使用浏览器加密。请用新版浏览器从本机地址打开，未生成无密码备份。")}
;const l=t=>crypto.getRandomValues(new Uint8Array(t));const d=async e=>o(new Uint8Array(await crypto.subtle.digest("SHA-256",t.encode(JSON.stringify(e)))));async function u(e,n){
if(typeof e!=="string"||!e.length||e.length>1024)throw Error("请填写备份密码。");const a=await crypto.subtle.importKey("raw",t.encode(e),"PBKDF2",false,["deriveKey"]);return crypto.subtle.deriveKey({
name:"PBKDF2",salt:n.subarray(5,21),iterations:6e5,hash:"SHA-256"},a,{name:"AES-GCM",length:256},false,["encrypt","decrypt"])}const p=t=>({name:"AES-GCM",iv:t.subarray(21,33),additionalData:t,
tagLength:128});async function f(e,f,m="7.0.0",h=(new Date).toISOString()){c();if(!r.includes(m))throw Error("来源版本未知。");if(!f||f.length<8)throw Error("请设置至少 8 位密码，建议使用更长的独特短语。");ye.validate(e)
;const y={format:1,versions:i,source:m,id:o(l(16)),created:h,zone:Intl.DateTimeFormat().resolvedOptions().timeZone||"UTC",offset:new Date(h).getTimezoneOffset(),stats:ye.stats(e),digest:await d(e),
snap:e};const v=t.encode(JSON.stringify(y)),g=new Uint8Array(a);if(a+v.length+16>s)throw Error("记录超过本版 64 MiB 文件上限，未生成不完整备份。");g.set(n);g[4]=1;g.set(l(28),5)
;new DataView(g.buffer).setUint32(33,v.length+16);const w=await crypto.subtle.encrypt(p(g),await u(f,g),v);return new Blob([g,w],{type:"application/octet-stream"})}async function m(t,o){c()
;if(!t||t.size<a+16||t.size>s)throw Error("请选择完整备份文件，最大 64 MiB。");const l=new Uint8Array(await t.arrayBuffer()),f=l.subarray(0,a);if(n.some((t,e)=>t!==f[e]))throw Error("无法识别文件。请选择 .stream 完整备份。")
;if(f[4]!==1)throw Error("此备份需要其他版本的应用，请保留原文件。");if(new DataView(f.buffer).getUint32(33)!==l.length-a)throw Error("文件长度不符，可能没有下载完整。");const m=await u(o,f);let h;try{
const t=e.decode(await crypto.subtle.decrypt(p(f),m,l.subarray(a)));h=JSON.parse(t);if(JSON.stringify(h)!==t)throw Error("ambiguous")}catch{throw Error("密码不匹配或文件已损坏。请核对密码，或重新选择原文件。")}
if(h?.format!==1||!r.includes(h.source)||JSON.stringify(h.versions)!==JSON.stringify(i))throw Error("无法识别这份记录的版本。请用相应版本打开。")
;if(!/^[a-f0-9]{32}$/.test(h.id)||typeof h.zone!=="string"||!Number.isInteger(h.offset)||!Number.isFinite(Date.parse(h.created))||new Date(h.created).toISOString()!==h.created)throw Error("备份说明不完整。")
;new Intl.DateTimeFormat("zh-CN",{timeZone:h.zone});ye.validate(h.snap);if(await d(h.snap)!==h.digest||JSON.stringify(ye.stats(h.snap))!==JSON.stringify(h.stats))throw Error("记录内容和文件清单不一致。");return h}
return{pack:f,open:m,hash:d,max:s}})();const ge=(()=>{let t=null,e=false,n=0;const a=t=>t?new Date(t).toLocaleString("zh-CN",{hour12:false}):"还没有"
;const s=t=>!t.from?"还没有带日期的记录":t.from===t.to?t.from:t.from+" 至 "+t.to;const i=t=>Object.values(t.documents).reduce((t,e)=>t+e,0);const r=t=>document.getElementById("vault-"+t)
;const o=(t,e,n="")=>'<button type="button" class="btn '+n+'" id="vault-'+t+'">'+e+"</button>"
;const c=(t,e)=>"<label>"+e+'<input id="vault-'+t+'" type="password" maxlength="1024" autocomplete="off" spellcheck="false"></label>'
;const l=(t,e)=>'<section class="vault-part"><h2>'+t+"</h2>"+e+"</section>";const d=(t,e)=>"<label>"+e+'<input type="date" id="vault-'+t+'"></label>'
;const u=t=>'<div class="vault-grid">'+Object.entries(t.counts).filter(([,t])=>t).map(([t,e])=>"<span>"+_(t)+" <b>"+e+"</b></span>").join("")+"</div>";const p=()=>"stream20-vault-log";function f(t,e){
let n={};try{n=JSON.parse(y.getItem(p())||"{}")||{};if(t){n[t]=e;y.setItem(p(),JSON.stringify(n))}}catch{}return"上次生成　"+_(a(n.pack))+"<br>上次验过文件　"+_(a(n.check))}function m(t){
return Object.entries(t.list).filter(([t])=>t!==Dt.active).map(([t,e])=>'<div class="vault-copy"><strong>'+_(e.label)+"</strong> · "+_(t.slice(0,7))+'<p class="fine">'+(e.staged?"尚未启用 · ":"保留于 ")+_(a(e.pausedAt||e.created))+"</p>"+'<button type="button" class="btn ghost sm" data-version="'+_(t)+'">核对与切换</button> '+'<button type="button" class="linkbtn" data-discard="'+_(t)+'">移除此份</button></div>').join("")
}const v="stream20-interrupt-draft";function g(){const t=Dt.inputs[v],e=S.meta.pendingTimer,n=e?.timer
;if(!n?.taskId||!t?.id||t.edit||t.taskId!==n.taskId||t.timerStart!==n.startISO||typeof t.note!=="string")return null
;if(!(Date.parse(n.startISO)<=Date.parse(t.at)&&Date.parse(t.at)<=Date.parse(e.until)))return null;const a=ac(t.taskId)
;if((a?.id||"")!==t.previousId||(a?.rev||0)!==t.previousRev||nc(t.taskId).some(e=>e.id===t.id||e.editId===t.id))return null;return Wo(Uo().find(e=>e.id===t.taskId))?t:null}function w(t,e,n){
const{id:a,taskId:s,timerStart:i,note:r}=t,o=e.toISOString();const c=nc(s).slice(),l=c.at(-1);if(l?.status==="pending")c[c.length-1]=rc(l,"replaced",o);const d={id:a,taskId:s,day:Qo(s).day,at:o,
note:r,timerStart:i,status:"pending",rev:1};if(n&&r.trim())n.actionStep=r.trim();c.push(n?rc(d,"resumed",n.startISO):d);return["meta","interruptions",ic(S.meta.interruptions,s,c)]}function b(){
const t=S.meta.pendingTimer;if(!t)return"";const{timer:e,until:n}=t,s=g(),i=s?.at||n,r=Date.parse(i)-Date.parse(e.startISO)
;const c=s?"<p>你在 "+_(a(s.at))+" 点了「被打断了」。按这个时刻停表，之后到备份时的时间不计入。</p>"+'<p id="vault-pause-note">中断草稿　'+_(s.note||"还没写说明")+'</p><p class="fine">确认后保存中断和说明。可以回到「今天」继续写。</p>':""
;return l("上次计时，等你确认","<p>"+_(e.label||kr(e.cat).name)+" · "+_(e.zone||t.zone)+"</p><p>从 "+_(a(e.startISO))+" 到 "+_(a(i))+"（按本机时间显示）。之后的时间没有计入。</p>"+c+'<label>实际投入秒数，可改到毫秒<input id="vault-seconds" type="number" min="0" step="0.001" value="'+Math.max(0,r/1e3)+'"></label>'+o("end",s?"确认中断并保存说明":"按这段时长结束")+" "+o("restart",s?"保存中断后从现在继续":"记入后从现在继续","ghost")+'<p class="fine">若不计入原来的时段，请把秒数改为 0。</p>')
}function k(){const t=Dt.marker,e=ye.stats({cols:S,drafts:Dt.inputs}),n=m(t)
;return'<div class="vault">'+'<header id="vault-active" data-id="'+_(Dt.active)+'"><div class="vault-kicker">正在使用 · '+_(t.list[Dt.active].label)+(Dt.active==="base"?"":" · "+_(Dt.active.slice(0,7)))+"</div>"+"<h1>"+_(e.from?s(e):"从今天，留下一份记录")+"</h1>"+"<p>保存在这台设备的当前浏览器里。"+(location.protocol==="file:"?"你打开的是文件版。":"本机入口 "+_(location.host)+"。")+"清除网站数据或更换浏览器后，需用备份找回。</p>"+(Dt.notice?'<p class="warn">'+_(Dt.notice)+"</p>":"")+u(e)+'<p class="fine" id="vault-log">'+f()+"</p></header>"+b()+l("带走完整记录","<p>登录和添加主屏幕都不会自动备份你的记录。请把备份另存一处，记住密码。忘记后无法找回。</p>"+'<div class="vault-fields">'+c("pass","设置密码，至少 8 位")+c("repeat","再输入一次")+"</div>"+o("create","创建完整备份")+'<p class="fine">仅备份文件加密。本机记录仍保存在浏览器中。</p>')+'<div id="vault-messages"><p id="vault-status" role="status"></p><p id="vault-error" role="alert"></p></div>'+l("检查备份与恢复",'<p>选择 .stream 备份或旧版 JSON。先核对内容，再决定是否恢复。</p><label class="vault-file">选择备份文件<input type="file" accept=".stream,.json,application/json,application/octet-stream" id="vault-file"></label>'+c("unlock","备份密码，旧版明文 JSON 可留空")+o("check","检查备份文件","ghost")+'<div id="vault-result"></div>')+'<div id="vault-versions">'+(n?l("本机保留的其他记录","<p>每一份都独立保留，不自动合并。</p>"+n):"")+"</div>"+l("留一份可读的文字",'<p>静态网页可以独立阅读，不能用来恢复。日期留空表示不限。</p><div class="vault-fields">'+d("from","从")+d("to","到")+"</div>"+'<label class="vault-agree"><input id="vault-private" type="checkbox">我知道这份文件含未加密的私人内容</label>'+o("read","导出阅读版 HTML","ghost"))+"</div>"
}function x(t,e){const n=document.createElement("a"),a=URL.createObjectURL(t);n.href=a;n.download=e;document.body.append(n);try{n.click()}finally{n.remove();setTimeout(()=>URL.revokeObjectURL(a),6e4)}
}const I=t=>t?.scrollIntoView({block:"nearest"});const E=(t,e=false)=>{if(!r("status"))return;r("status").textContent=e?"":t;r("error").textContent=e?t:"";I(r("messages"))}
;const D=()=>new Promise(t=>setTimeout(t,25));const O=(t,e)=>t.list[e].label+" · "+e.slice(0,7);function j(t,e,n){const i=t.snap,r=e.snap,c=ye.stats(i),l=[];let d=0,u=0,p=0,f=0
;for(const t of ct)for(const[e,n]of Object.entries(i.cols[t])){const a=r.cols[t][e];if(!a)d++;else if(!Ot(n,a)){p++;if((n._t||0)>(a._t||0))u++}}for(const t in i.del){
const e=t.indexOf("/"),n=t.slice(0,e),a=t.slice(e+1);if(n==="review"){const t=a.slice(0,10),e=r.cols.days[t]?.evening;if(e&&(e.sourceId||t)===a)f++}else if(r.cols[n]?.[a])f++}
if(d)l.push("当前有 "+d+" 份文档在另一份里找不到。");if(u||t.m.list[Dt.active].changed>Date.parse(e.created))l.push("本机有更新的记录，切换后仍会保留。");if(p)l.push("有 "+p+" 份同编号文档内容不同，包含计划与清单等关联数据。")
;if(c.counts.未提交草稿&&!Ot(i.drafts,r.drafts))l.push("两份记录里的草稿不同。");if(f)l.push("这份记录含本机已删除的内容（"+f+" 处）。切换后原文可能重新可见。");const m=r.cols.meta;if(m["checklist:v1"]?.trip)l.push("有一趟出行还在进行。")
;if(m.timer||m.pendingTimer)l.push("有计时待你确认，之后的时间不会自动计入。");if(i.cols.meta.timer)l.push("当前计时在切换时暂停，切回后需确认。")
;if(!n&&Object.values(t.m.list).some(t=>t.backup===e.id))l.push("这份备份已经恢复过。再次恢复会另存一份，不会叠加记录。")
;const h=Object.entries(e.stats.counts).filter(([t,e])=>e||c.counts[t]).map(([t,e])=>"<tr><th>"+_(t)+"</th><td>"+c.counts[t]+"</td><td>"+e+"</td></tr>").join("")
;return'<section id="vault-preview"><h3>'+(n?"切换前核对":"文件检查通过")+"</h3><p>"+_(a(e.created))+" · "+_(e.zone||"本机副本")+(n?"":" · "+(/^[0-9]/.test(e.source)?"v":"")+_(e.source))+"</p>"+"<p>当前　"+_(s(c))+"<br>待用　"+_(s(e.stats))+"</p>"+"<table><thead><tr><th>内容</th><th>当前</th><th>待用</th></tr></thead><tbody>"+h+"</tbody></table>"+l.map(t=>'<p class="warn">'+_(t)+"</p>").join("")+"<p>两份记录分别保存，不合并。切换后随时可以回来。</p>"+(n?"":o("restore","另存一份并核对"))+' <button class="linkbtn" id="vault-cancel">取消</button><div id="vault-report"></div></section>'
}function C(t,e,n){if(!t.timer)return;t.pendingTimer={timer:t.timer,until:e,zone:t.timer.zone||n||Qi(),_t:Date.parse(e)};delete t.timer}
const q=t=>ve.hash([ct.map(e=>Object.keys(t.cols[e]).sort().map(n=>[n,t.cols[e][n]])),t.del,t.drafts]);async function M(t,e){const n=crypto.randomUUID(),a=e.snap
;if(a.cols.meta.timer)delete a.del["meta/pendingTimer"];C(a.cols.meta,e.created,e.zone);ye.validate(a);const s=await q(a);const i=a=>{_t(a,t.m);a.list[n]={label:"恢复自 "+e.created.slice(0,10),
created:Date.now(),backup:e.id,staged:true,imprint:s};a.rev++;return a};if(lt==="idb")return Ut(["control","editions"],true,(t,e,s)=>{i(s);Wt(t,e,n,a);e.put(s,"primary");return{key:n,m:s}})
;return ie(t=>{const e=i(t.m);t.other[n]=a;return{key:n,m:e}})}async function T(t,e,n=false){const a=(a,s)=>{_t(a,e);if(!Object.hasOwn(a.list,t)||t===a.active)throw Error(Et)
;if(n)delete a.list[t];else{const e=Date.now();a.list[a.active].pausedAt=e;if(s.timer)C(s,new Date(a.list[t].pausedAt||e).toISOString());delete a.list[t].staged;delete a.list[t].imprint;a.active=t
;a.epoch++}a.rev++;return a};if(lt==="local")return ie(e=>{const s=e.m.active;if(!n&&e.other[t].cols.meta.timer)delete e.other[t].del["meta/pendingTimer"];a(e.m,e.other[t].cols.meta);if(!n){
e.other[s]=e.snap;e.snap=e.other[t]}delete e.other[t];return e.m});return Ut(["control",Mt(t)],true,async(e,s,i)=>{const r=e.objectStore(Mt(t)),o=qt(t,"meta","timer");const c=await Ft(r.get(o)),l={
timer:c};a(i,l);if(n){if(t==="base")r.clear();else r.delete(IDBKeyRange.bound([t],[t,[]]));for(const e of["del","drafts"])s.delete(Ct(t,e))}else if(c){const e=Ct(t,"del"),n=await Ft(s.get(e))
;delete n["meta/pendingTimer"];s.put(n,e);r.delete(o);r.put(l.pendingTimer,qt(t,"meta","pendingTimer"))}s.put(i,"primary");return i})}function N(t){Dt.marker.list=t.list;const e=m(t)
;r("versions").innerHTML=e?l("本机保留的其他记录",e):""}function L(e,n,a){t={key:e,m:n}
;r("report").innerHTML="<h3>读回核对通过</h3><p>"+_(O(n,e))+" · "+i(ye.stats(a))+" 份文档。正文、编号、删除标记、草稿和关联已核对。</p>"+"<p>切换后，当前这份记录和之后的新增内容都可以分别找回。</p>"+o("switch","确认切换到这份记录")
;if(r("restore"))r("restore").remove();I(r("report"))}function R(){t=null;if(r("result"))r("result").innerHTML=""}function B(){n++;R()}async function P(a){if(e)return;const s=a.id.slice(6),i=++n
;const o=()=>i===n&&ft==="records";const c=async t=>{if(!o())throw Error("操作已取消");E(t);await D();if(!o())throw Error("操作已取消")};const l=t=>{const e=r(t),n=e.value;e.value="";return n};e=true
;a.disabled=true;try{a.closest(".vault-part")?.append(r("messages"));if(s==="cancel"){R();E("已取消，仍在使用原来的记录。");return}if(s==="end"||s==="restart"){
const{timer:t,until:e}=S.meta.pendingTimer,n=g(),a=Math.round(r("seconds").valueAsNumber*1e3);if(!Number.isSafeInteger(a)||a<0||a>366*864e5)throw Error("请核对实际秒数（最多 366 天）。")
;const i=new Date(Date.parse(t.startISO)+a);if(n&&(+i>Date.parse(e)||+i>Date.now()))throw Error("中断时刻不能晚于备份或当前时间。");const o=ir(t,i).map(t=>({...t,kind:rr(t.row)?"tlShort":"tl"}))
;if(s==="restart"&&t.taskId)Qo(t.taskId);const c=s==="restart"?{...t,startISO:(new Date).toISOString(),zone:Qi()}:undefined;const l=[["meta","pendingTimer"],["meta","timer",c]];if(n)l.push(w(n,i,c))
;await yo(o,l,null,false,()=>{location.hash="tl"},[],n?[[v]]:[]);return}if(s==="create"||s==="read"){const t=s==="create",e=t?l("pass"):"",n=t?l("repeat"):"";const a=r("from").value,i=r("to").value
;if(t&&e!==n)throw Error("两次密码不一致，请重新输入。");if(!t&&(!r("private").checked||a&&i&&a>i))throw Error("请核对日期，并确认导出未加密的私人文字。");await c("正在核对保存中的内容…");const{snap:d,created:u}=await pe(),p=H(new Date(u))
;ye.repairMovedSources(d);await c(t?"正在校验并加密整份记录…":"正在整理所选日期的记录…");const m=t?await ve.pack(d,e,"7.0.0",u):new Blob([ye.readable(d,a,i)],{type:"text/html;charset=utf-8"});if(!o())return
;if(t)r("log").innerHTML=f("pack",u);x(m,"自我观察本_"+(t?"完整备份_":"阅读版_")+p+(t?".stream":".html"));E(t?"已生成备份并发起下载。请找到下载的文件，在下方重新选择并检查。":"已发起阅读版下载，请妥善保管。");return}if(s==="check"){R()
;const e=r("file").files[0],n=l("unlock");await c("正在解密并核对文件结构、编号与关联…");const a=await ke(e,n),s=await pe();if(!o())return;t={local:s,data:a};r("log").innerHTML=f("check",Date.now())
;E("文件可以打开。当前记录没有改变。");r("result").innerHTML=j(s,a);I(r("preview"));return}if(s==="restore"){const{local:e,data:n}=t;await c("正在写入独立副本。当前记录仍可使用…");const{key:a,m:s}=await M(e,n);if(!o())return;N(s)
;await c("正在重新读取并逐份比对…");const i=await pe(a);if(!o())return;_t(i.m,s);if(!ae(i.snap,n.snap))throw Error("新副本与原文件不一致，请保留原文件。");ye.validate(i.snap);E("核对完成，等待你确认。");L(a,s,i.snap);return}
if(a.dataset.version){R();const t=a.dataset.version;await c("正在核对保留的记录…");const e=await pe(),n=await pe(t);if(!o())return;_t(n.m,e.m);ye.validate(n.snap);const s=n.m.list[t]
;if(s.staged&&await q(n.snap)!==s.imprint)throw Error("副本与文件不一致。请重新选择原文件。");if(!o())return;r("result").innerHTML=j(e,{snap:n.snap,stats:ye.stats(n.snap),created:s.changed||s.created},true)
;L(t,n.m,n.snap);return}if(a.dataset.discard){R();const t=a.dataset.discard,{m:e}=await pe();if(!o()||!confirm("永久移除「"+O(e,t)+"」？其中独有的记录将无法找回。正在使用的记录不变。"))return;const n=await T(t,e,true);if(o()){
r("active").after(r("messages"));N(n);E("已移除所选副本。")}return}if(s==="switch"){const{key:e,m:n}=t;await c("正在确认其他页面没有新增内容…");await Pt();if(!o()||Dt.pending.size||Dt.errors.size)throw Error(Et)
;await T(e,n);try{y.setItem("stream20-switch",V())}catch{}location.replace(location.href.split("#")[0]+"#records");location.reload()}}catch(t){if(o()){
const e=t.name==="QuotaExceededError"?"空间不足，请保留备份并腾出空间。":t.name==="AbortError"?"写入中止，请重试。":t.message;E((e||"操作没有完成，请重试。")+" 当前记录未被替换。",true);if(s==="restore"||s==="switch")R()}}finally{
a.disabled=false;e=false}}document.addEventListener("click",t=>{const e=t.target.closest(".vault button");if(e){t.preventDefault();P(e)}});document.addEventListener("change",t=>{
if(t.target===r("file")){B();E("文件已选择，输入密码即可核对。")}});window.addEventListener("storage",t=>{if(t.key===h("stream20-switch")){Dt.notice="其他页面已切换记录，请刷新本页。";rt(Dt.notice)}});return{view:k,leave:B,
pendingPause:g}})();const we=t=>{let e="";for(let n=0;n<t.length;n+=32768)e+=String.fromCharCode(...t.subarray(n,n+32768));return btoa(e)}
;const be=t=>Uint8Array.from(atob(t.replace(/\s/g,"")),t=>t.charCodeAt(0));async function ke(t,e){if(!t||t.size>ve.max||!t.size)throw Error("请选择完整的记录文件，最大 64 MiB。");const n=await t.slice(0,128).text()
;if(!n.trimStart().startsWith("{"))return ve.open(t,e);const a=()=>{throw Error("无法识别这份旧版文件，请保留原件。")};const s=(t,e)=>$t(t)&&Object.keys(t).every(t=>e.includes(t));let i;try{
i=JSON.parse(await t.text())}catch{a()}let r,o={},c,l;if(i?.cipher!==undefined||i?.kdf!==undefined){
if(!s(i,["app","v","kdf","cipher","salt","iv","data"])||i.app!=="自我观察本"||i.v!==1||i.kdf!=="PBKDF2-SHA256-200000"||i.cipher!=="AES-256-GCM")a()
;if(!globalThis.crypto?.subtle||!e)throw Error("请用支持加密的浏览器打开，输入原 GitHub 同步密码。");try{const t=be(i.salt),n=be(i.iv);if(t.length!==16||n.length!==12)a()
;const s=await crypto.subtle.importKey("raw",(new TextEncoder).encode(e),"PBKDF2",false,["deriveKey"]);const r=await crypto.subtle.deriveKey({name:"PBKDF2",salt:t,iterations:2e5,hash:"SHA-256"},s,{
name:"AES-GCM",length:256},false,["decrypt"]);const o=await crypto.subtle.decrypt({name:"AES-GCM",iv:n},r,be(i.data));i=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(o))}catch{
throw Error("旧版同步密码不匹配或文件已损坏。")}if(!s(i,["cols","del","at"]))a();r=i.cols;o=i.del??{};c=i.at;l="旧版 GitHub 加密文件"}else{if(i?.app!=="自我观察本"||!s(i,["app","exportedAt",...ct]))a();r=i;c=i.exportedAt
;l="旧版明文 JSON（不含独立草稿和删除标记）"}if(!$t(r)||!ct.every(t=>$t(r[t]))||!c||!Number.isFinite(new Date(c).getTime()))a();const d=Gt(r,o);const u=Object.values(d.cols.hyps),p=d.cols.meta
;let f=u.reduce((t,e)=>Math.max(t,e.no||0),0);if(u.length&&!p.counters)p.counters={hypSeq:f};if(u.length&&(!Number.isSafeInteger(p.counters.hypSeq)||p.counters.hypSeq<f))a()
;for(const t of u)if(t.no==null){if(t.parent||t.child||t.status==="revised")throw Error("此文件仍有未整理的旧假设，请先在原版打开，确认迁移完成后再次导出。");t.no=++p.counters.hypSeq}ye.validate(d);const m=await ve.hash(d);return{
snap:d,id:m.slice(0,32),digest:m,stats:ye.stats(d),source:l,created:new Date(c).toISOString(),zone:"旧版未记录时区"}}const xe=(()=>{const t="zwgcb-data-v20.stream",e="zwgcb-data.json",n="guest-sync-v20"
;const a="未启用。访客可将当前这份记录加密后同步到自己的 GitHub 私有仓库。";let s=null,i=false,r=false,o="",l=false,d=null,u=null,p=false,f=null;const h=()=>!c&&lt==="idb"&&dt&&globalThis.crypto?.subtle;function v(){
if(!navigator.onLine)return"离线 · 本机保存";if(!s||c)return"本机保存";if(s.edition!==Dt.active)return"同步暂停";return r?"同步中…":l?"同步暂停":p?"等待同步":s.at?"已同步 "+F(new Date(s.at)):"本机保存"}
const g=(t,e)=>'<button type="button" class="btn ghost sm" data-github="'+t+'"'+(r?" disabled":"")+">"+e+"</button>";function w(){if(c)return"";const t=s||f
;let e='<p class="fine">'+(s?"已选择 "+_(s.repo)+"。只同步开启时的这份访客记录，包含未提交的草稿。":f?"原同步设置仍在，此版本不会自动改写旧文件。可取回旧文件或开启独立新版同步。":a)+"</p>"
;if(s?.edition&&s.edition!==Dt.active)e+='<p class="warn">当前已切换到另一份记录，同步已暂停。切回原来的记录后可以继续。</p>';if(!h())e+='<p class="fine">需要支持加密和主数据库的浏览器。仍可使用本机备份。</p>';else if(i){
e+='<label class="f">私有仓库<input id="gh-repo" autocomplete="off" value="'+_(t?.repo||"")+'" placeholder="所属用户/仓库名"></label>'+'<label class="f">仅授予这个仓库的内容读写权限<input type="password" id="gh-token" autocomplete="off" placeholder="'+(t?"留空沿用已存密钥":"访问密钥")+'"></label>'+'<label class="f">同步密码，至少 8 位<input type="password" id="gh-pass" autocomplete="new-password" placeholder="'+(t?"留空沿用原密码":"请单独保管")+'"></label>'+'<p class="fine">只有你知道同步密码。设备会保存加密后的连接设置以便重开后继续。此功能不能防止能使用当前浏览器的人访问记录。新版使用独立文件，不会覆盖旧版。</p>'+g("setup","连接并开启同步")+g("old","检查旧版同步文件")+g("cancel","取消")
}else{if(s)e+=g("run","立即同步")+g("open","查看云端记录");if(t)e+=g("old","检查旧版同步文件");e+=g("edit",t?"修改同步设置":"设置同步");if(s)e+=g("off","停止新版同步")}
if(d)e+='<p class="warn">云端与本机内容不同，已停止自动覆盖。可先核对云端文件，恢复为独立副本，原来的记录仍保留。</p>'+g("inspect","核对云端文件")+g("keep","确认使用本机这一份")
;return'<section class="card" id="guest-sync"><h2 class="stage">访客同步</h2><p class="fine">'+_(v())+"</p>"+e+'<p id="gh-state" class="'+(l?"warn":"fine")+'" role="status">'+_(o)+"</p></section>"}
function b(){const t=document.getElementById("guest-sync");if(t)t.outerHTML=w();Ne()}function k(t){throw Error(t)}const x=()=>{m();if(!h())k("当前记录未启用访客同步。")};async function I(){
return Ut("control",false,async(t,e,a)=>{_t(a);return Ft(e.get(n))})}async function E(t,e){x();let a;if(t){const e=await crypto.subtle.generateKey({name:"AES-GCM",length:256
},false,["encrypt","decrypt"]);const n=crypto.getRandomValues(new Uint8Array(12));const s=await crypto.subtle.encrypt({name:"AES-GCM",iv:n},e,(new TextEncoder).encode(JSON.stringify(t)));a={key:e,
iv:n,bytes:s,id:crypto.randomUUID()}}const i=await Ut("control",true,async(t,e,i)=>{_t(i);const r=await Ft(e.get(n));if(r?.id!==s?.setting)k("其他页面已变更同步设置，请刷新。");if(a)e.put(a,n);else e.delete(n)
;return i.rev});s=t?{...t,setting:a.id}:null;if(s&&e!==i)queueMicrotask(()=>N(1e3))}function D(t){if(!/^[a-z0-9_-]+\/[a-z0-9_.-]+$/i.test(t.repo)||/\/\.{1,2}$/.test(t.repo))k("请按「用户/仓库」填写仓库名。")
;if(!t.token||!t.pass)k("请填写访问密钥和同步密码。")}async function O(t,e,n=false,a=null){x();D(t);const s=await fetch("https://api.github.com/repos/"+t.repo+e,{headers:{Authorization:"Bearer "+t.token,
Accept:n?"application/vnd.github.raw+json":"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28",...a?{"Content-Type":"application/json"}:{}},method:a?"PUT":"GET",
body:a?JSON.stringify(a):undefined,redirect:"error",credentials:"omit",cache:"no-store",signal:AbortSignal.timeout(6e4)});x();if(e&&!a&&s.status===404)return null
;if([409,422].includes(s.status))k("云端文件已经变化，请再次检查。");if(!s.ok)k("无法连接私有仓库，请核对访问密钥、仓库名和读写权限。");return n?s.blob():s.json()}async function j(t,e){const n=await O(t,"");if(n.private!==true)k("只能使用私有仓库。")
;const a="/contents/"+e,s=await O(t,a);if(!s)return null;if(s.type!=="file"||!s.sha||s.size>ve.max)k("云端文件结构或大小不受支持。")
;const i=s.encoding==="base64"&&s.content?new Blob([be(s.content)]):await O(t,a,true);if(!i||i.size!==s.size)k("云端文件下载不完整。");return{sha:s.sha,file:new File([i],e,{type:"application/octet-stream"})}}
async function C(t){if(!t)k("仓库中未找到这份文件。");location.hash="records";for(let e=0;e<60;e++){const e=document.getElementById("vault-file");if(e){const n=new DataTransfer;n.items.add(t);e.files=n.files
;e.dispatchEvent(new Event("change",{bubbles:true}));e.scrollIntoView({block:"center"});document.getElementById("vault-unlock")?.focus();return}await new Promise(t=>setTimeout(t,30))}
k("请重新打开「我的记录」检查文件。")}const q=()=>{const t=t=>document.getElementById("gh-"+t)?.value||"",e=s||f;const n=i?t("repo").trim():e?.repo||"";const a=n===e?.repo;const r={repo:n,
token:t("token").trim()||(a?e.token:""),pass:t("pass")||(a?e.pass:""),edition:Dt.active};D(r);return r};async function M(e,n){if(!e||e.edition!==Dt.active)k("切回原先的记录再同步。")
;if(e.pass.length<8)k("新版同步密码至少 8 位。可先检查旧文件，再设置新密码。");const a=await pe(),r=a.snap;ye.repairMovedSources(r);const c=await ve.hash(r),l=await j(e,t);if((l?.sha||null)!==(e.sha||null)){
if(!l)k("云端文件已移除，请重新设置后再上传。");const t=await ve.open(l.file,e.pass);if(t.digest!==c&&n!==l.sha){d={...l,cfg:e};i=false;k("检测到不同的云端记录，请先核对。")}if(t.digest===c){i=false;d=null;await E({...e,sha:l.sha,
digest:c,at:Date.now()},a.m.rev);o="两份记录一致。";return}}if(!n&&l?.sha===e.sha&&c===e.digest){o="记录已同步。";return}if(n&&l?.sha!==n)k("云端记录已变化，请重新核对。");const u=await ve.pack(r,e.pass,undefined,a.created)
;const p={message:"更新加密记录",content:we(new Uint8Array(await u.arrayBuffer()))};if(l)p.sha=l.sha;const f=await I();if(f?.id!==s?.setting)k("同步设置有变化，请刷新后重试。");const m=await O(e,"/contents/"+t,false,p)
;if(!m?.content?.sha)k("云端尚未确认写入，请重新检查。");i=false;d=null;await E({...e,sha:m.content.sha,digest:c,at:Date.now()},a.m.rev);o="这份记录已加密同步。"}async function T(n){if(r)return;if(n==="cancel"||n==="edit"){
i=n==="edit";o="";l=false;d=null;b();if(!i)N(1e3);return}if(n==="keep"&&(!d||!confirm("将用当前这份记录替换云端最新版。请先核对并另存云端文件。确定继续？")))return;if(n==="off"&&!confirm("停止新版自动同步并移除本机新版连接设置？原记录和仓库文件都保留。"))return
;if(["setup","run","off","keep"].includes(n)){clearTimeout(u);p=false}r=true;l=false;o="正在检查…";Ne();if(document.getElementById("gh-state"))document.getElementById("gh-state").textContent=o;try{x()
;const a=async()=>{const a=await I();if(a?.id!==s?.setting){clearTimeout(u);p=false;s=null;d=null;k("另一页面已修改同步设置。本页已停止连接，请刷新。")}if(n==="off"){await E(null);clearTimeout(u);d=null;o="已停止新版同步。";return}
if(n==="inspect")return C(d?.file);if(n==="old"||n==="open"){const a=n==="open"?s:!i&&f?f:q();const r=await j(a,n==="open"?t:e);await C(r?.file);o="请在「我的记录」输入同步密码，核对文件。";return}
const r=n==="setup"?q():n==="keep"?d?.cfg:s;if(n==="setup"&&s&&r.repo===s.repo&&r.edition===s.edition&&r.pass!==s.pass){const e=await j(s,t);if(!e||e.sha!==s.sha)k("云端文件有变化，请先核对。")
;await ve.open(e.file,s.pass);r.sha=s.sha}await M(r,n==="keep"?d?.sha:null)};if(navigator.locks)await navigator.locks.request("zwgcb-v20-guest-sync",a);else await a()}catch(t){l=true
;o=t.name==="Error"?t.message:"同步暂未完成，请检查网络、仓库权限和本机存储。"}finally{r=false;b()}}function N(t=4e3){if(!s||c||i||d||s.edition!==Dt.active)return;p=true;clearTimeout(u);Ne();u=setTimeout(()=>{
if(!s||i||d||!navigator.onLine)return;if(r)return N(1e3);p=false;void T("run")},t)}async function L(){if(!h())return;try{const t=JSON.parse(y.getItem("zwgcb-sync")||"null")
;if(t?.repo&&t?.token&&t?.pass)f=t}catch{}try{const t=await I();if(t){const e=await crypto.subtle.decrypt({name:"AES-GCM",iv:t.iv},t.key,t.bytes);s={...JSON.parse((new TextDecoder).decode(e)),
setting:t.id};D(s);N(1500)}}catch{l=true;o="本机同步设置暂时无法读取。原记录仍在。"}if(!i)b()}document.addEventListener("click",t=>{const e=t.target.closest?.("[data-github]");if(e){t.preventDefault()
;void T(e.dataset.github)}});addEventListener("online",()=>N(900));addEventListener("hashchange",()=>{if(i&&location.hash.split("?")[0]!=="#settings"){i=false;N(1e3)}})
;document.addEventListener("visibilitychange",()=>{if(!document.hidden)N(900)});function R(){if(c)return"";if(d)return"云端与本机内容不同，已暂停覆盖。请核对两份记录。"
;if(s&&s.edition!==Dt.active)return"已切换记录，同步暂停。切回原记录后可继续。";return l&&navigator.onLine?"同步暂停。"+o:""}return{card:w,label:v,start:L,schedule:N,issue:R}})();const Se=()=>xe.card();const Ie=()=>xe.start()
;function Ee(t,e,n){return Tr([[t,e,n]]).catch(t=>{rt(t.message===Et?Et:"本机写入失败，请检查存储空间。");throw t})}function De(t,e){return Ee(t,e,undefined)}let Oe=false;function Ae(){if(Oe)return;Oe=true
;Promise.resolve().then(()=>{Oe=false;refresh()})}let je=JSON.parse(JSON.stringify(vt));function Ce(){try{le.setItem(N,JSON.stringify(vt));je=Y(vt);return true}catch{return false}}function qe(){Ce()}
async function Me(t){const{type:e,id:n}=t;Ld.forget(t);for(const t of e==="event"?["event:"+n]:e==="day"?["min:"+n.slice(0,10),"evening:"+n.slice(0,10)]:[]){delete vt[t];delete je[t]}return true}
function Te(t){try{y.setItem("stream20-source-change",JSON.stringify({nonce:V(),removed:t,epoch:Dt.epoch}))}catch{}}window.addEventListener("storage",t=>{
if(t.key!==h("stream20-source-change")||!t.newValue)return;let e;try{const n=JSON.parse(t.newValue);if(n.epoch!==Dt.epoch)return;e=n.removed}catch{return}if(!e||!dt||!Ua(e))return
;const{type:n,id:a}=e,s=n==="day"?a.slice(0,10):a;const i=n==="event"?["event"]:n==="day"?["min","evening"]:[];if(n==="event")delete S.events[a];if(n==="hyp"){delete S.hyps[a]
;if(yt.hypOpen?.id===a)yt.hypOpen=null}if(n==="day")S.days[s].evening=null;for(const t of i){delete vt[t+":"+s];delete je[t+":"+s]}if(ht?.key===s&&i.includes(ht.type))ht=null;Ld.forget(e);render()})
;function refresh(){if(ft==="records"&&L("#vault-active"))return;Ne();if(ft==="memo"&&Ao.doc&&L("#memo-text"))return;if(!ht||!ht.dirty){if(ft!=="hyps"||!yt.hypOpen&&!yt.hypNew)render()}}function Ne(){
const t=L("#save-warning"),e=xe.issue();const n=Dt.errors.size>0||Dt.writeError;const a=Dt.writeError===Et||Dt.errors.size&&Dt.inputConflict
;const s=n?a?"其他页面已更新。请先复制未保存的输入，再刷新核对。":"本机写入失败。请保留页面，检查存储空间后重试。":e;const i=t.querySelector("span");if(i.textContent!==s)i.textContent=s;t.hidden=!s;const r=t.querySelector("button")
;const o=Dt.errors.size||Ao.dirty;r.hidden=!n;r.textContent=o?"重试保存":"查看处理方法";r.onclick=()=>{if(!o){i.textContent=a?"请保留当前页面，先复制输入到安全位置，再刷新核对最新版本。":"请保留当前页面，腾出设备空间并允许网站存储，再用原保存按钮重试。不要清除网站数据。";return}
for(const t of Dt.errors)if(jt.includes(t))ce(t,Dt.inputs[t]);if(Ao.dirty)void Ho().catch(t=>rt(t.message))};const c=t.querySelector("a");c.hidden=!!n||!e
;c.onclick=()=>requestAnimationFrame(()=>L("#guest-sync")?.scrollIntoView({block:"center"}))}function Le(t,e){
const n=/\.docx$/.test(t)?"application/vnd.openxmlformats-officedocument.wordprocessingml.document":"application/json";const a=e instanceof Blob?e:new Blob([e],{type:n});const s=()=>{
const e=URL.createObjectURL(a),n=document.createElement("a");n.href=e;n.download=t;document.body.appendChild(n);n.click();setTimeout(()=>{URL.revokeObjectURL(e);n.remove()},4e3);return{status:"saved"}
};let i=null;try{i=new File([a],t,{type:n})}catch(t){}const r=!!(window.matchMedia&&window.matchMedia("(pointer: coarse)").matches);let o=false;if(r&&i&&navigator.share&&navigator.canShare){try{
o=navigator.canShare({files:[i]})}catch(t){}}if(o){return navigator.share({files:[i],title:t}).then(()=>({status:"saved"}),t=>{if(t&&t.name==="AbortError")throw{code:"declined"};return s()})}
return Promise.resolve(s())}async function _e(){gt={save:({filename:t,data:e})=>Le(t,e)};await re();if(!dt)return;void Ie();if(au&&location.hash===iu&&!kd){history.pushState(null,"",au);Dd(au,iu)}try{
if(sessionStorage.getItem("zwgcb-updated")){sessionStorage.removeItem("zwgcb-updated");rt("已更新到 "+M+"。")}}catch{}}function Re(t,e){if(t>e)return"future";const n=S.days[t],a=Ue(t).length+Ke(t).length
;if(!n)return a?"part":"none";if(n.evening)return n.evening.mode==="std"?"std":"min";if(n.skip)return"skip";if(n.preds&&n.preds.length||n.caps&&n.caps.length||a)return"part";return"none"}
function He(){let t=null;for(const e in S.days){const n=S.days[e];if(n.preds&&n.preds.some(t=>t.src!=="eve")||n.caps&&n.caps.length||n.evening||n.skip){if(!t||e<t)t=e}}return t}
const Be=(t,e)=>(t.ev||[]).filter(t=>t.kind===e).length;function Pe(t){const e=z(t,6),n=P();const a={ws:t,we:e,days:[],misses:[],surprises:[],skips:{},emos:{},tags:{},capN:0,intSum:0,intN:0,preds:0,
late:0,rec:0,newHyps:[],sup:0,con:0,revised:[],newInfo:0,heavy:0};for(let e=0;e<7;e++){const s=z(t,e),i=Re(s,n),r=S.days[s];a.days.push({k:s,st:i});if(i==="std"||i==="min")a.rec++;if(!r)continue
;(r.preds||[]).forEach(t=>{if(s>n)return;a.preds++;if(t.src==="late")a.late++;if(t.result==="miss"||t.result==="half")a.misses.push(Object.assign({k:s},t))});(r.caps||[]).forEach(t=>{a.capN++
;(t.emos||[]).forEach(t=>{a.emos[t]=(a.emos[t]||0)+1});if(t.inten){a.intSum+=t.inten;a.intN++}(t.tags||[]).forEach(t=>{a.tags[t]=(a.tags[t]||0)+1})})
;if(r.skip)a.skips[r.skip.reason]=(a.skips[r.skip.reason]||0)+1;if(r.evening&&r.evening.surprise)a.surprises.push({k:s,text:r.evening.surprise});if(r.evening&&r.evening.after==="heavy")a.heavy++}
Object.values(S.hyps).forEach(n=>{if(n.created>=t&&n.created<=e)a.newHyps.push(n);(n.ev||[]).forEach(n=>{if(n.date>=t&&n.date<=e){if(n.kind==="sup")a.sup++;else a.con++}});(n.history||[]).forEach(s=>{
if(s.to>=t&&s.to<=e)a.revised.push(n)})});a.evs=Object.values(S.events).filter(n=>n.date>=t&&n.date<=e).sort((t,e)=>t.date.localeCompare(e.date))
;a.arcs=Object.values(S.archives||{}).filter(n=>n.date>=t&&n.date<=e).sort((t,e)=>t.date.localeCompare(e.date));a.evs.forEach(t=>{if(t.gap)a.surprises.push({k:t.date,
text:(t.title?t.title+"：":"")+t.gap,label:"单件复盘 · 事后回想的预期"})});a.newInfo=a.misses.length+a.surprises.length+(a.tags["不像自己"]||0)+a.con+a.revised.length;return a}function ze(){let t=null
;Object.values(S.hyps).forEach(e=>{if(e.revisedOn&&(!t||e.revisedOn>t))t=e.revisedOn});return t}function Je(){const t=P()
;const e=Object.values(S.days).filter(e=>e.evening&&e.evening.after&&e.date>=z(t,-6)).sort((t,e)=>e.date.localeCompare(t.date)).slice(0,3);return e.length===3&&e.every(t=>t.evening.after==="heavy")}
const Fe=()=>Object.values(S.hyps).filter(t=>t.status!=="revised").sort((t,e)=>(e.updated||"").localeCompare(t.updated||""))
;const Ue=t=>Object.values(S.events||{}).filter(e=>e.date===t).sort((t,e)=>(t.created||"").localeCompare(e.created||""));const We=(t,e)=>Object.values(S.events||{}).find(n=>n.capRef===t+"|"+e)
;const Ke=t=>Object.values(S.archives||{}).filter(e=>e.date===t).sort((t,e)=>String(t.imported||"").localeCompare(String(e.imported||"")))
;const Ve=()=>Array.from(new Set(Object.keys(S.days).concat(Object.values(S.events||{}).map(t=>t.date),Object.values(S.archives||{}).map(t=>t.date))));function Ye(t){if(!t)return null
;const e=t.split("|"),n=S.days[e[0]],a=n&&(n.caps||[]).find(t=>t.id===e[1]);return a?{k:e[0],c:a}:null}function $e(t,e,n){const a=Ye(e+"|"+n);if(!a)return;const s=a.c;t.capRef=e+"|"+n;t.date=e
;if(!t.title)t.title=(s.fact||s.quote||"").slice(0,40);if(!t.facts)t.facts=[s.fact,s.did&&"我做了："+s.did,s.wanted&&"想做没做："+s.wanted].filter(Boolean).join("\n");if(!t.quote)t.quote=s.quote||""
;if(!(t.emos||[]).length)t.emos=(s.emos||[]).slice();if(!t.inten)t.inten=s.inten||0;if(!(t.body||[]).length)t.body=(s.body||[]).slice();if(!t.care)t.care=s.care||""}const Ge=t=>t&&t.no?"H"+t.no:"H?"
;function Xe(t){let e=0;Object.values(t||{}).forEach(t=>{if(t&&t.no>e)e=t.no});return e}const Qe=()=>S.meta&&S.meta.counters&&S.meta.counters.hypSeq||0;const Ze=()=>Math.max(Qe(),Xe(S.hyps))+1
;function tn(t){return{id:V(),no:t.no||Ze(),text:t.text||Z(t.sit,t.rea),sit:t.sit||null,rea:t.rea||null,created:t.date||P(),updated:(new Date).toISOString(),status:"test",ev:t.ev||[],history:[],
revisedOn:null,origin:t.origin||"app",...t.src?{src:t.src}:{},verBy:null}}function en(t,e){t.history=(t.history||[]).concat([{text:tt(t),sit:t.sit||null,rea:t.rea||null,ev:t.ev||[],
from:t.revisedOn||t.created,to:e,by:t.verBy||null,prevRevisedOn:t.revisedOn||null}])}function nn(t){const e={sup:0,con:0,supW:0,conW:0};(t||[]).forEach(t=>{if(t.kind==="con"){e.con++
;if(t.str==="weak")e.conW++}else{e.sup++;if(t.str==="weak")e.supW++}});return e}function an(t){if(typeof t.src==="string"&&t.src.startsWith("review:")&&!t.note)return Ua({type:"day",id:t.src.slice(7)
})?.raw?.q1||"";return t.note||""}
const sn=t=>'<li class="'+(t.kind==="con"?"c":"")+'"><span class="mono">'+(t.date?W(t.date):"")+"</span> "+(t.kind==="con"?"反例":"支持")+'<span class="strg '+(t.str==="weak"?"weak":"strong")+'">'+(t.str==="weak"?"弱":"强")+"</span>"+_(an(t))+od("ev",t)+"</li>"
;const rn=()=>'<div class="f"><div class="lab">证据强度</div>'+Qa("D.str",[["strong","强 · 当时记下或预测过"],["weak","弱 · 事后回想"]])+"</div>";let on=false;async function cn(){if(on||!dt)return;on=true
;const t=Y(S.hyps)||{},e={},n=new Set;Object.values(t).forEach(a=>{if(a.status==="revised"||!a.parent||!t[a.parent])return;const s=[];let i=t[a.parent],r=0;while(i&&r++<50){s.unshift({text:tt(i),
sit:i.sit||null,rea:i.rea||null,ev:i.ev||[],from:i.created,to:i.revisedOn||a.created,by:null,prevRevisedOn:null});n.add(i.id);i=i.parent?t[i.parent]:null}
a.history=s.concat(Array.isArray(a.history)?a.history:[]);a.revisedOn=a.revisedOn||a.created;a.parent=null;e[a.id]=a});Object.values(t).forEach(t=>{if(t.status==="revised"&&!n.has(t.id)){
t.status="test";t.child=null;e[t.id]=t}});n.forEach(n=>{delete t[n];delete e[n]});let a=Math.max(Qe(),Xe(t));const s=new Set
;Object.values(t).sort((t,e)=>String(t.created||"").localeCompare(String(e.created||""))||String(t.id).localeCompare(String(e.id))).forEach(t=>{if(!t.text){t.text=Z(t.sit,t.rea);e[t.id]=t}
if(!Array.isArray(t.history)){t.history=[];e[t.id]=t}if(!t.no||s.has(t.no)){t.no=++a;e[t.id]=t}s.add(t.no)});const i=Object.keys(e);if(!i.length&&!n.size&&a<=Qe())return;try{
const t=i.map(t=>["hyps",t,e[t]]).concat(Array.from(n,t=>["hyps",t]));if(a>Qe())t.push(["meta","counters",{...S.meta.counters,hypSeq:a}]);await Tr(t)}catch(t){on=false
;Dt.notice="旧假设未能整理，原记录已保留。刷新后会重试。";rt(Dt.notice)}refresh()}function ln(t,e,n){const a="cap:"+t+"|"+e.id,s=new Set([n&&n.hyp,e.hyp].filter(Boolean)),i=[];s.forEach(n=>{if(!S.hyps[n])return
;const s=Y(S.hyps[n]),r=JSON.stringify(s.ev||[]);const o=(s.ev||[]).find(t=>t.src===a);s.ev=(s.ev||[]).filter(t=>t.src!==a);if(e.hyp===n)s.ev.push({date:t,kind:e.hypKind==="con"?"con":"sup",
note:e.fact||e.quote||"随手记",str:o&&o.str==="weak"?"weak":"strong",src:a});if(JSON.stringify(s.ev)!==r){s.updated=(new Date).toISOString();i.push(["hyps",n,s])}});return i}function dn(t){
if(!t||typeof t.src!=="string"||!t.src.startsWith("cap:"))return null;const e=t.src.slice(4),n=e.indexOf("|");if(n<0)return null;const a=e.slice(0,n),s=e.slice(n+1),i=S.days[a]
;const r=i&&(i.caps||[]).find(t=>t.id===s);return r?{k:a,id:s,cap:r}:null}function un(t){if(dn(t))return"这条来自一条随手记。以后再改那条随手记，这里会按它重新生成（强弱会保留）。"
;if(t&&typeof t.src==="string"&&t.src.startsWith("arc:"))return"这条来自导入的复盘存档。撤回或替换那份存档时，它会被一起撤回。";return""}function pn(t){const e=yt.hypOpen||{},n=t.ev||[],a=P()
;let s='<div class="inline"><div class="lab">全部证据 · '+n.length+' 条（新的在上）</div><ul class="evs evedit">';n.map((t,e)=>[t,e]).reverse().forEach(([t,n])=>{if(e.ei===n){
const n=e.draft||{},i=(t,e)=>'<div class="seg">'+e.map(e=>'<button type="button" class="'+(n[t]===e[0]?"on":"")+'" data-act="evPick" data-f="'+t+'" data-v="'+e[0]+'" aria-pressed="'+(n[t]===e[0])+'">'+e[1]+"</button>").join("")+"</div>"
;s+='<li class="evform"><div class="f"><label for="ex-date">日期</label><input type="date" id="ex-date" value="'+_(n.date||"")+'" max="'+(t.date&&t.date>a?t.date:a)+'"></div>'+i("kind",[["sup","支持"],["con","反例"]])+i("str",[["strong","强 · 当时记下或预测过"],["weak","弱 · 事后回想"]])+'<input type="text" id="ex-note" value="'+_(n.note||"")+'" placeholder="一句话事实，回看时知道指哪件事">'+(un(t)?'<p class="fine" style="margin:0">'+un(t)+"</p>":"")+'<div class="row"><button type="button" class="btn sm" data-act="evSave">保存</button><button type="button" class="btn ghost sm" data-act="evCancel">算了</button></div></li>'
}else if(e.del===n){
s+='<li class="evform">'+sn(t).replace(/^<li[^>]*>|<\/li>$/g,"")+'<p class="muted" style="margin:0">删掉这条证据？删了找不回来。'+(dn(t)?"那条随手记会留着，只是不再算作这条假设的证据。":"")+"</p>"+'<div class="row"><button type="button" class="btn sm red" data-act="evDel">删除</button><button type="button" class="btn ghost sm" data-act="evCancel">算了</button></div></li>'
}else{
s+='<li class="'+(t.kind==="con"?"c":"")+'"><span class="evt">'+sn(t).replace(/^<li[^>]*>|<\/li>$/g,"")+(an(t)?"":'<span class="fine">（没写说明）</span>')+"</span>"+'<span class="evb"><button type="button" class="linkbtn" data-act="evEdit" data-i="'+n+'">改</button><button type="button" class="linkbtn" data-act="evDelAsk" data-i="'+n+'">删</button></span></li>'
}});return s+'</ul><div class="row"><button type="button" class="btn ghost sm" data-act="hypClose">完成</button></div></div>'}function fn(){const t=yt.hypOpen;if(!t||!t.draft)return
;const e=L("#ex-date"),n=L("#ex-note");if(e)t.draft.date=e.value;if(n)t.draft.note=n.value}function mn(t){const e=yt.hypOpen,n=e&&Y(S.hyps[e.id]),a=n&&(n.ev||[])[t];if(!a||JSON.stringify(a)!==e.fp){
rt("这条证据刚被更新。请先复制输入，再重新选择证据。");return null}return{o:e,h:n,cur:a}}const hn=t=>JSON.stringify([t?.reviewRevision,t?._t,t?.updated,t?.ev?.length,t?.history?.length]);function yn(){const t=yt.hypOpen
;if(t&&t.act!=="del")t.editVersion??=hn(S.hyps[t.id]);const e=t&&t.act!=="del"&&(t.note||t.text!=null||t.draft)?{...t,del:null}:null;const n=yt.hypNew||null;if(e||n)ce("stream20-inputs",Y({hypOpen:e,
hypNew:n}));else if(Dt.inputs["stream20-inputs"])ce("stream20-inputs",undefined)}function vn(t){const e=yt.hypOpen
;if(yt.hypNew&&["hn-sit","hn-rea","hn-ev"].includes(t.id))yt.hypNew[t.id.slice(3)]=t.value;if(!e)return
;if(t.id==="hx-note")e.note=t.value;else if(t.id==="hx-text")e.text=t.value;else if(t.id==="ex-date"||t.id==="ex-note")fn()}function gn(){const t=yt.hypOpen
;if(!t||!(t.note||t.text!=null||t.ei!=null||t.str==="weak"))return false;yt.hypFilter="all";render();const e=L("#ex-note")||L("#hx-text")||L("#hx-note");e?.scrollIntoView({block:"center"})
;rt("请先保存正在写的内容，或点「算了」放弃。");return true}async function wn(t,e,n){if(yt.hypSaving||!Pd())return;const a=yt.hypOpen
;if(a?.editVersion&&t.some(([t,e])=>t==="hyps"&&e===a.id)&&a.editVersion!==hn(S.hyps[a.id])){rt("这份草稿对应的假设已经变化。请先复制文字，取消草稿后重新核对。");return}yt.hypSaving=true;L("#workspace").inert=true;try{await Tr(t)
}catch(t){const e=/另一个页面|记录已改变/.test(t.message);rt(e?"另一个页面已改动记录，请先复制输入，再刷新核对。":"本机保存失败，输入仍在，请重试。");return}finally{yt.hypSaving=false;L("#workspace").inert=false}await e()
;if(yt.hypOpen===a&&a)delete a.editVersion;yn();if(ft==="hyps")render();if(n)rt(n)}function bn(){
return'<a class="card journal-link" href="#records"><strong>我的记录</strong><span>备份与恢复</span><b>›</b></a>'}function kn(t,e){let n=0,a=false,s=false;for(let i=e;i<t.length;i++){const e=t[i];if(a){
if(s)s=false;else if(e==="\\")s=true;else if(e==='"')a=false;continue}if(e==='"')a=true;else if(e==="{")n++;else if(e==="}"){n--;if(n===0)return i}}return-1}function xn(t,e){
const n=String(t&&t.message||""),a=/position (\d+)/.exec(n),s=/line (\d+) column (\d+)/.exec(n);let i="",r="";if(a){const t=+a[1],n=e.slice(0,t)
;i="第 "+n.split("\n").length+" 行第 "+(t-n.lastIndexOf("\n"))+" 个字符附近";r="：…"+e.slice(Math.max(0,t-12),t+12).replace(/\s+/g," ")+"…"}else if(s)i="第 "+s[1]+" 行第 "+s[2]+" 个字符附近"
;const o=[],c=t=>"JSON 的第 "+e.slice(0,t).split("\n").length+" 行";const l=e.search(/[“”]/),d=e.search(/,\s*[}\]]/);if(l!==-1)o.push(c(l)+'有中文引号“”，JSON 的引号必须是英文的 "');if(d!==-1)o.push(c(d)+"有一项后面多了逗号")
;return"JSON 写法有错"+(i?"，在"+i:"")+r+"。"+(o.length?"可能的原因："+o.join("；")+"。":"可能复制时少了一部分，或者内容被改动过。")}function Sn(t){const e=String(t||"").replace(/^﻿/,"");if(!e.trim())return{error:"还没粘贴内容。"}
;const n=e.search(/"format"\s*:/);if(n===-1){if(e.indexOf("{")===-1)return{error:"粘贴的内容里没有找到 JSON。存档是一段以 { 开头、以 } 结尾的内容。"};return{error:'找到了花括号，但里面没有 "format" 字段，不像是 '+C+" 存档。确认复制的是 Claude 最后给的那段存档。"}
}let a=-1,s=-1;for(let t=e.lastIndexOf("{",n);t!==-1;t=t>0?e.lastIndexOf("{",t-1):-1){const i=kn(e,t);if(i===-1||i>n){a=t;s=i;break}}if(a===-1)return{error:'找到了 "format"，但它前面没有 {，复制时可能少了开头。'}
;if(s===-1){const t=e.slice(a).trimEnd();try{JSON.parse(t)}catch(e){const n=String(e.message||""),a=/position (\d+)/.exec(n)
;const s=/end of JSON|Unterminated|end of data|Unexpected end/i.test(n)||a&&+a[1]>=t.length-1;if(!s)return{error:xn(e,t)}}return{
error:"JSON 不完整：开头的 { 找不到对应的 }，可能复制时少了结尾。"+(/[“”]/.test(t)?'另外，里面有中文引号“”，JSON 的引号必须是英文的 "。':"")}}const i=e.slice(a,s+1);try{return{obj:JSON.parse(i)}}catch(t){return{error:xn(t,i)}}}function In(t){
const e=[],n=t=>typeof t==="string",a=Array.isArray,s=t=>a(t)&&t.every(n),i=t=>t&&typeof t==="object"&&!a(t);if(!i(t))return["最外层应该是一个 { } 对象。"]
;if(t.format!==C)e.push(t.format?"format 是「"+t.format+"」，这里只认 "+C+"。":'缺少 format 字段，应该写 "format": "'+C+'"。')
;if(!et(t.date))e.push('date 应该是 YYYY-MM-DD 格式的日期，比如 "2026-11-02"'+(t.date?"，现在是「"+t.date+"」":"，现在缺失")+"。");else if(t.date>z(P(),1))e.push("date 是 "+t.date+"，比今天还晚，确认日期没写错。")
;["time","chat_link","if_then","tomorrow_prediction"].forEach(a=>{if(t[a]!=null&&!n(t[a]))e.push(a+" 应该是一段文字。")});if(!i(t.summary))e.push("缺少 summary（总结），里面应该有 headline 和 points。");else{
if(!n(t.summary.headline)||!t.summary.headline.trim())e.push("summary.headline（一句话总结）是空的。");if(t.summary.points!=null&&!s(t.summary.points))e.push('summary.points 应该是一组文字，比如 ["要点 1", "要点 2"]。')}
if(t.predictions!=null){if(!a(t.predictions))e.push("predictions 应该是一个列表。");else t.predictions.forEach((t,a)=>{if(!i(t)||!n(t.text))e.push("predictions 第 "+(a+1)+" 条缺少 text。")})}if(t.deep_dive!=null){
if(!i(t.deep_dive))e.push("deep_dive 应该是一个 { } 对象。");else["timeline","gaps"].forEach(n=>{const a=t.deep_dive[n];if(a!=null&&!s(a))e.push("deep_dive."+n+" 应该是一组文字。")})}
["open_questions","claude_view"].forEach(n=>{if(t[n]!=null&&!s(t[n]))e.push(n+" 应该是一组文字。")});if(t.hypotheses!=null){if(!a(t.hypotheses))e.push("hypotheses 应该是一个列表。");else t.hypotheses.forEach((t,r)=>{
const o="第 "+(r+1)+" 条假设"+(i(t)&&n(t.id)&&t.id?"（"+t.id+"）":"");if(!i(t)){e.push(o+"不是一个 { } 对象。");return}const c=n(t.id)&&/^\s*H\d+\s*$/i.test(t.id)
;if(!["new","update","evidence"].includes(t.op))e.push(o+"：op 是「"+(t.op==null?"空":t.op)+"」，只能是 new、update 或 evidence。");if(t.id!=null&&t.id!==""&&!c)e.push(o+"：id 应该是 H 加数字，比如 H1。")
;if((t.op==="update"||t.op==="evidence")&&!c)e.push(o+"："+t.op+' 必须写明要动的编号，比如 "id": "H1"。');if((t.op==="new"||t.op==="update")&&!(n(t.text)&&t.text.trim()))e.push(o+"："+t.op+" 需要 text（假设原文）。")
;["support","counter"].forEach(s=>{const r=t[s];if(r==null)return;if(!a(r)){e.push(o+"："+s+" 应该是一个列表。");return}r.forEach((t,a)=>{const r=o+"的"+(s==="support"?"支持":"反例")+"证据第 "+(a+1)+" 条"
;if(!i(t)||!n(t.text)||!t.text.trim()){e.push(r+"缺少 text。");return}if(t.date!=null&&t.date!==""&&!et(t.date))e.push(r+"：date「"+t.date+"」不是 YYYY-MM-DD。")
;if(t.strength!=null&&t.strength!==""&&!/^(强|弱|strong|weak)/i.test(String(t.strength).trim()))e.push(r+"：strength 是「"+t.strength+"」，只能是「强」或「弱」。")})})
;if(t.drafts!=null&&!s(t.drafts))e.push(o+"：drafts 应该是一组文字。")})}return e}const En=t=>{const e=/^\s*H(\d+)\s*$/i.exec(String(t||""));return e?+e[1]:null};const Dn=(t,e)=>{
const n=t=>String(t||"").replace(/[\s，。,.、；;：:！!？?「」“”"']/g,"");return n(t)===n(e)};function On(t,e,n,a){return(Array.isArray(t)?t:[]).filter(t=>t&&String(t.text||"").trim()).map(t=>({
date:et(t.date)?t.date:n,kind:e,note:String(t.text).trim(),str:/^(弱|weak)/i.test(String(t.strength||"").trim())?"weak":"strong",src:a}))}function An(t){const e=[],n=[];Object.keys(t).forEach(n=>{
if(JSON.stringify(t[n])!==JSON.stringify(S.hyps[n]))e.push(n)});Object.keys(S.hyps).forEach(e=>{if(!t[e])n.push(e)});return{putIds:e,delIds:n}}function jn(t,e,n){const a="arc:"+t.id,s=[];let i=0
;Object.keys(e).forEach(t=>{const n=e[t];if(n.history?.length){const t=n.history[0],e=[];for(const s of n.history){const r=s.by===a||s===t&&n.origin===a;if(s.ev?.some(t=>t.src===a)){
const t=s.ev.length;s.ev=s.ev.filter(t=>t.src!==a);i+=t-s.ev.length}if(r&&!s.ev?.length)continue;if(r)s.by=null;e.push(s)}if(n.origin===a){n.origin=e.length?e[0].by||null:n.verBy||null}n.history=e}
if(n.verBy===a&&(n.ev||[]).some(t=>t.src!==a)){n.verBy=null;s.push(Ge(n)+" 后来有独立证据，保留其当前表述和独立证据")}if(n.verBy===a&&(n.history||[]).length){n.reviewRevision=V();const t=n.history[n.history.length-1]
;n.history=n.history.slice(0,-1);n.text=t.text;n.sit=t.sit||null;n.rea=t.rea||null;n.ev=t.ev||[];n.verBy=t.by||null;n.revisedOn=t.prevRevisedOn||null;s.push("撤回旧存档对 "+Ge(n)+" 的改写")}
const r=(n.ev||[]).length;n.ev=(n.ev||[]).filter(t=>t.src!==a);i+=r-n.ev.length;if(n.origin===a&&!n.ev.length&&!(n.history||[]).length){delete e[t];s.push("删除旧存档新建的 "+Ge(n)+"（这份里有同编号的会重新建）")
}else if(n.origin===a)n.origin=null});if(i)s.push("撤回旧存档加的 "+i+" 条证据");if(t.tmrPredId){const e=z(t.date,1),a=n[e]||(S.days[e]?Y(S.days[e]):null)
;const i=a?.preds?.find(e=>e.id===t.tmrPredId&&(e.result||e.actual));if(i){delete i.arc;n[e]=a;s.push("保留已填写结果的预测")}else if(a&&(a.preds||[]).some(e=>e.id===t.tmrPredId)){
a.preds=a.preds.filter(e=>e.id!==t.tmrPredId);n[e]=a;s.push("撤回旧存档加到 "+U(e)+" 的预测")}}return s}function Cn(t,e){const n=Y(S.hyps)||{},a={},s=V(),i="arc:"+s,r=(new Date).toISOString()
;const o=[],c=[],l=e?jn(e,n,a):[];let d=Math.max(Qe(),Xe(S.hyps));const u=t=>Object.values(n).find(e=>e.no===t);(t.hypotheses||[]).forEach((e,a)=>{const s="第 "+(a+1)+" 条假设"+(e.id?"（"+e.id+"）":"")
;const l=En(e.id),p=l?u(l):null,f=String(e.text||"").trim(),m=(e.drafts||[]).filter(t=>String(t).trim());const h=On(e.support,"sup",t.date,i).concat(On(e.counter,"con",t.date,i));if(e.op==="new"){
if(p&&Dn(tt(p),f)){p.ev=(p.ev||[]).concat(h);p.updated=r;o.push({kind:"evidence",no:p.no,text:tt(p),ev:h,drafts:m,note:Ge(p)+" 已经是同一句话，只加证据"});return}const e=l&&!p?l:++d;if(e>d)d=e;const a={id:V(),
no:e,text:f,sit:null,rea:null,created:t.date,updated:r,status:"test",ev:h,history:[],revisedOn:null,origin:i,verBy:null};n[a.id]=a;o.push({kind:"new",no:e,text:f,ev:h,drafts:m,
note:p?"H"+l+" 已经是「"+nt(tt(p),18)+"」，这条改存为 H"+e:!l?"没写编号，存为 H"+e:""})}else if(e.op==="update"){if(!p){c.push(s+"：要改写的 "+(e.id||"编号")+" 在清单里不存在。让 Claude 把 op 改成 new，或者核对编号。");return}const n=tt(p)
;if(Dn(n,f)){p.ev=(p.ev||[]).concat(h);p.updated=r;o.push({kind:"evidence",no:p.no,text:n,ev:h,drafts:m,note:"文字没变，按加证据处理"});return}en(p,t.date);p.reviewRevision=V();p.text=f;p.sit=null;p.rea=null
;p.ev=h;p.revisedOn=t.date;p.verBy=i;p.status="test";p.updated=r;o.push({kind:"update",no:p.no,text:f,oldText:n,ev:h,drafts:m})}else if(e.op==="evidence"){if(!p){
c.push(s+"：要加证据的 "+(e.id||"编号")+" 在清单里不存在。核对一下编号。");return}p.ev=(p.ev||[]).concat(h);p.updated=r;o.push({kind:"evidence",no:p.no,text:tt(p),ev:h,drafts:m,note:h.length?"":"没有带证据"})}});const p=An(n)
;return{recId:s,hs:n,days:a,items:o,errors:c,notes:l,seq:d,putIds:p.putIds,delIds:p.delIds}}function qn(t){const e=String(t||"");if(/没中|不中|未中|落空|没对|错/.test(e))return"miss"
;if(/暂时|一半|部分|待定|还没/.test(e))return"half";if(/中|对|是|准/.test(e))return"hit";return""}function Mn(t){
const e=Math.floor(t/5),n=t%5,a=["M2 2.5H12","M7 2.5V12.5","M7 7.5H11","M3.5 7.5V12.5","M1.5 12.5H12.5"]
;const s=t=>'<svg width="14" height="15" viewBox="0 0 14 15" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="'+a.slice(0,t).join("")+'"/></svg>'
;if(t===0)return'<span class="mono">0</span>';if(e>3)return'<span class="mono">'+t+"</span>";let i="";for(let t=0;t<e;t++)i+=s(5);if(n)i+=s(n);return i+'<span class="mono">'+t+"</span>"}
function Tn(t){let e='<span class="bars" aria-label="强度 '+(t||0)+'/5">';for(let n=1;n<=5;n++)e+='<i class="'+(n<=t?"on":"")+'"></i>';return e+"</span>"}function Nn(t,e=t.result){
return t.kind==="change"&&e==="miss"?'<p class="fine pred-miss-hint">没做到也是信息：卡在了哪一步？</p>':""}function Ln(t,e,n){const a=t.result?" r-"+t.result:""
;return'<li data-pred-id="'+_(t.id)+'" class="pred'+a+'"><div class="pk"><span>'+w[t.kind]+'</span><span class="mono">'+F(t.at)+" · "+b[t.src]+"</span></div>"+'<div class="pt">'+_(t.text)+"</div>"+od("pred",t)+(t.actual?'<div class="pa">实际：'+_(t.actual)+"</div>":"")+Nn(t)+(t.result?'<span class="pen '+t.result+'">'+k[t.result]+"</span>":"")+(n&&!t.result?'<button type="button" class="x" data-act="delPred" data-key="'+e+'" data-id="'+t.id+'" aria-label="删掉这条预测">×</button>':"")+"</li>"
}function _n(t,e,n){if(Js.has(zs(e,t.id)))return"";n=n||{};const a=(t.emos||[]).join(" · ");const s=[];if(t.fact)s.push(["发生",t.fact]);if(t.body&&t.body.length)s.push(["身体",t.body.join(" · ")])
;if(t.did)s.push(["我做了",t.did]);if(t.wanted)s.push(["想做没做",t.wanted])
;return'<article class="cap'+(yt.fresh===t.id?" fresh":"")+'">'+'<div class="cap-top"><span class="mono">'+(n.date?W(e)+" ":"")+F(t.at)+"</span>"+(a?'<span class="emo">'+_(a)+" "+Tn(t.inten||0)+"</span>":"")+(t.tags&&t.tags.length?'<span class="tagline">'+t.tags.map(t=>'<span class="tg">'+_(t)+"</span>").join("")+"</span>":"")+(t.hyp&&S.hyps[t.hyp]?'<span class="tg">'+Ge(S.hyps[t.hyp])+" · "+(t.hypKind==="con"?"反例":"支持")+"</span>":"")+"</div>"+(t.quote?'<div class="quote">'+_(t.quote)+"</div>":"")+(s.length?'<dl class="kv">'+s.map(t=>"<dt>"+t[0]+"</dt><dd>"+_(t[1])+"</dd>").join("")+"</dl>":"")+(t.care?'<div class="care">碰到了我在乎的：<b>'+_(t.care)+"</b></div>":"")+(n.actions!==false?'<div class="row">'+(!t.done?'<span class="pending">还没理清</span>':"")+'<button type="button" class="linkbtn" data-act="editCap" data-key="'+e+'" data-id="'+t.id+'">'+(t.done?"修改":"接着理清")+"</button>"+ca(e,t)+"</div>":"")+"</article>"
}function Rn(t){if(t.sit&&t.rea&&tt(t)===Z(t.sit,t.rea))return'<div class="hs"><span class="pre">在</span>'+_(X(t))+'<span class="pre">时，</span><br><span class="pre">我可能会</span>'+_(Q(t))+"</div>"
;return'<div class="hs">'+_(tt(t))+"</div>"}function Hn(){const t=Object.values(S.hyps).filter(t=>t.status==="test").sort((t,e)=>String(e.updated||"").localeCompare(String(t.updated||"")))
;return'<section class="card testing-hyps"><div class="stage">在测的假设</div>'+(t.length?'<ul class="pins">'+t.slice(0,3).map(t=>'<li><span class="hno">'+Ge(t)+'</span><span class="pin-t">'+_(tt(t))+"</span></li>").join("")+"</ul>":'<p class="fine">还没有在测的假设。可以从一条具体的观察开始。</p>')+'<a class="linkbtn" href="#hyps">打开假设清单 ›</a></section>'
}function Bn(t,e){const n={new:"新增",update:"改写",evidence:"加证据"}[t.kind]||""
;return'<div class="arc-h"><div class="hmeta"><span class="hno">H'+t.no+'</span><span class="st '+(t.kind==="update"?"revised":"test")+'">'+n+"</span>"+(t.note?"<span>"+_(t.note)+"</span>":"")+"</div>"+(t.kind==="update"?'<div class="old">'+_(t.oldText)+"</div>":"")+'<div class="hs">'+_(t.text)+"</div>"+((t.ev||[]).length?'<ul class="evs">'+t.ev.map(sn).join("")+"</ul>":"")+((t.drafts||[]).length?'<details class="drafts"'+yi("archive:"+e+":hyp:"+t.no+":drafts")+"><summary>考虑过的其他说法 · "+t.drafts.length+"</summary><ul>"+t.drafts.map(t=>"<li>"+_(t)+"</li>").join("")+"</ul></details>":"")+"</div>"
}function Pn(t){const e=t.data||{},n=e.summary||{},a=e.deep_dive||{},s=t.resolvedQ||[]
;const i=(n.points||[]).filter(Boolean),r=e.predictions||[],o=a.timeline||[],c=a.gaps||[],l=e.open_questions||[],d=e.claude_view||[]
;let u='<section class="arc"><div class="cap-top"><span class="tg">对话复盘</span>'+(e.time?'<span class="mono">'+_(e.time)+"</span>":"")+"</div>";u+='<div class="arc-head">'+_(n.headline)+"</div>"
;if(i.length)u+='<ul class="arc-pts">'+i.map(t=>"<li>"+_(t)+"</li>").join("")+"</ul>";if((t.applied||[]).length)u+='<div class="arc-sec">假设变化</div>'+t.applied.map(e=>Bn(e,t.id)).join("")
;if(r.length)u+='<div class="arc-sec">预测对照</div>'+aa(r)+sa(r);if(a.moment||a.note_time||o.length||c.length){u+='<div class="arc-sec">深挖经过</div>'
;if(a.moment||a.note_time)u+='<p class="arc-moment">'+(a.note_time?'<span class="mono">'+_(a.note_time)+"</span> ":"")+_(a.moment||"")+"</p>"
;if(o.length)u+='<ol class="tl">'+o.map(t=>"<li>"+_(t)+"</li>").join("")+"</ol>";if(c.length)u+='<div class="lab">记不清的地方</div><ul class="gaps">'+c.map(t=>"<li>"+_(t)+"</li>").join("")+"</ul>"}
if(e.if_then||e.tomorrow_prediction||l.length){u+='<div class="arc-sec">接下来</div>';const n=[];if(e.if_then)n.push(["如果……我就……",_(e.if_then)])
;if(e.tomorrow_prediction)n.push(["明天的预测",_(e.tomorrow_prediction)+(t.tmrPredId?' <span class="fine">已加到 '+U(z(t.date,1))+"</span>":"")])
;if(n.length)u+='<dl class="kv nx">'+n.map(t=>"<dt>"+t[0]+"</dt><dd>"+t[1]+"</dd>").join("")+"</dl>";if(l.length)u+='<div class="lab">待解问题</div><ul class="qs">'+l.map((e,n)=>{const a=s.includes(n)
;return'<li class="'+(a?"done":"")+'"><button type="button" class="qbtn" data-act="qToggle" data-id="'+t.id+'" data-v="'+n+'" aria-pressed="'+a+'" aria-label="'+(a?"标为没解决":"标为已解决")+'">✓</button><span>'+_(e)+"</span></li>"
}).join("")+"</ul>"}
if(d.length)u+='<details class="cv"'+yi("archive:"+t.id+":claude")+'><summary>Claude 的看法 <span class="tg">不计入证据</span></summary><ul>'+d.map(t=>"<li>"+_(t)+"</li>").join("")+"</ul></details>"
;if(/^https?:\/\//i.test(e.chat_link||""))u+='<p class="fine" style="margin:0"><a href="'+_(e.chat_link)+'" target="_blank" rel="noopener noreferrer">打开原对话</a></p>'
;u+='<div class="row">'+(yt.arcDel===t.id?'<span class="warn">删除会撤回这份存档加的证据、假设和改写。</span><button type="button" class="btn sm red" data-act="arcDel" data-id="'+t.id+'">确定删除</button><button type="button" class="btn ghost sm" data-act="arcDelNo">算了</button>':'<button type="button" class="linkbtn" data-act="arcDelAsk" data-id="'+t.id+'">删除这份存档</button>')+"</div>"
;return u+"</section>"}function zn(t){if(!dt)return""
;const e=Rs.predDismiss&&Rs.predDismiss.date===t?Rs.predDismiss.types:[],n=t=>Array.isArray(e)&&e.includes(t),a=z(t,-1),s=S.days[a],i=He(),r=B(t).getDay();let o="",c="",l="";if(Je()&&!n("fuse")){
o="fuse";c="最近三次写完都更沉了。可以先停一停，或只记事实。"}else if(i&&i<=a&&!(s&&(s.evening||s.skip))&&!n("yesterday")){o="yesterday";c="昨天没有收尾，想起了什么可以补记。"
;l='<button type="button" class="linkbtn" data-act="open" data-type="min" data-key="'+a+'">补记昨天</button><button type="button" class="linkbtn" data-act="skipOpen">放过它</button>'
}else if((r===0||r===1)&&!n("week")){const e=r===0?J(t):z(J(t),-7);if(!S.weeks[e]){o="week";c="把这一周连起来看，找找新的线索。"
;l='<button type="button" class="linkbtn" data-act="goWeek" data-key="'+e+'">写周复盘</button>'}}if(!o)return""
;return'<aside class="pred-reminder" aria-label="提醒"><div><p>'+c+"</p>"+(l?'<div class="row">'+l+"</div>":"")+(o==="yesterday"&&yt.skipOpen?'<div class="chips">'+D.map(t=>'<button type="button" class="chip" data-act="skip" data-key="'+a+'" data-v="'+t+'">'+t+"</button>").join("")+"</div>":"")+'</div><button type="button" class="icon-button" data-act="dismissReminder" data-v="'+o+'" aria-label="今天不再显示这条提醒">×</button></aside>'
}function Jn(){const t=P(),e=mt,n=S.days[e]||$(e);let a=ua()+'<div class="stack">'+(e===t?zn(t):"")+oa(e,n)+Hn();Ke(e).forEach(t=>{const e=t.data&&t.data.predictions||[]
;if(e.length)a+='<section class="card"><div class="stage"><span class="tag">对话</span>对话复盘里的预测对照'+(t.time?'<span class="right">'+_(t.time)+"</span>":"")+"</div>"+aa(e)+sa(e)+"</section>"})
;return a+"</div>"}function Fn(t){const e=J(t),n=Pe(e)
;return'<section class="margin-note"><h2>本周小结</h2><p>收尾 <span class="mono">'+n.rec+'</span> 天 · 新信息 <span class="mono">'+n.newInfo+'</span> 条</p></section><section class="margin-note"><h2>换个角度想一想</h2><p class="prompt-note">如果是朋友经历了今天，<br>你会怎样看待他？</p><p>把同样的耐心，也留一点给自己。</p></section><button class="quiet-link" type="button" data-act="goWeek" data-key="'+e+'">把这一周连起来看 <span aria-hidden="true">↗</span></button><a class="quiet-link" href="#hyps">看看我对自己的新发现 <span aria-hidden="true">↗</span></a>'
}function Un(t,e,n,a,s,i){
return'<details class="material-row'+(s?" is-empty":"")+'"'+yi("material:"+t+":"+e)+"><summary><span>"+n+"</span><small>"+a+'</small><span class="fold-chevron" aria-hidden="true">›</span></summary><div class="material-body">'+i+"</div></details>"
}function Wn(t,e,n,a,s){
return'<details class="material-item"'+yi(t)+"><summary><time>"+_(e)+'</time><span class="material-excerpt"><b>'+_(n)+"</b><small>"+_(a)+'</small></span><span class="fold-chevron" aria-hidden="true">›</span></summary><div class="material-detail">'+s+"</div></details>"
}function Kn(){const t=P(),e=mt,n=S.days[e]||$(e),a=n.preds||[],s=(n.caps||[]).filter(t=>Fs(e,t)).slice().sort((t,e)=>String(e.at).localeCompare(String(t.at))),i=Ue(e),r=Ke(e)
;let o=ua()+'<div class="journal-main">'+da(e,n)+Rd(e,n)+Kr(e,n)+Pc(e);if(e>t)return o+"</div>";if(e===t&&dt&&Je())o+='<aside class="review-fuse"><p>最近三次写完都觉得更沉了。可以先停一停，或只记事实，不急着分析原因。</p></aside>'
;o+='<section class="review-materials" aria-label="今天的材料"><h2 class="h2">'+(e===t?"今天":"这一天")+"的材料</h2>"
;o+=Un(e,"pred","预测",a.length+" 条 · 对 "+a.filter(t=>t.result==="hit").length+" · 落空 "+a.filter(t=>t.result==="miss").length,!a.length,a.length?a.map(t=>Wn("material-pred:"+e+":"+t.id,F(t.at),t.text,(w[t.kind]||"预测")+" · "+(k[t.result]||"待判"),'<ul class="preds">'+Ln(t,e,false)+"</ul>")).join(""):'<p class="fine">这一天没有预测。</p><a class="linkbtn" href="#pred">打开预测页 ›</a>')
;const c=s.slice(0,3).map(t=>Us(t,e)).join("")+(s.length>3?ms("review-capture-older","展开全部（共 "+s.length+" 条）","收起（仅显示最近 3 条）",s.slice(3).map(t=>Us(t,e)).join("")):"")
;o+=Un(e,"caps","随手记",s.length+" 条 · "+s.filter(t=>!t.done).length+" 条没理清",!s.length,c||'<p class="fine">这一天没有随手记。</p><a class="linkbtn" href="#capture">记一个片段 ›</a>')
;let l=i.map(t=>Wn("material-event:"+t.id,t.created?F(t.created):"",t.title||"一件事",t.done?"已收好":"没写完",la(t))).join("");if(e===t){
const n=Object.values(S.events).filter(n=>!n.done&&n.date!==e&&n.date>=z(t,-14))
;if(n.length)l+='<p class="fine">别的日子还没写完的</p>'+n.slice(0,5).map(t=>'<button type="button" class="compact-open" data-act="editEvent" data-id="'+_(t.id)+'"><time>'+W(t.date)+"</time><span>"+_(t.title)+'</span><span aria-hidden="true">›</span></button>').join("")
}o+=Un(e,"events","单件复盘",i.length+" 件",!i.length,l+'<button type="button" class="btn ghost sm" data-act="newEvent">复盘一件事</button>')
;const d=r.map(t=>Wn("material-archive:"+t.id,t.time||"",t.data&&t.data.summary&&t.data.summary.headline||"对话复盘","已存档",Pn(t))).join("")
;o+=Un(e,"archives","对话复盘",r.length+" 份",!r.length,d+'<div class="row"><button type="button" class="btn ghost sm" data-act="impOpen">导入对话复盘</button><button type="button" class="linkbtn" data-act="copy" data-key="'+e+'">复制材料给 Claude</button></div>')
;return o+"</section></div>"}const Vn={pred:"预测",capture:"随手记",review:"复盘",events:"单件复盘",archives:"对话存档"};function Yn(t=location.hash){if(!/^#more(?:\?|$)/.test(t||""))return{day:null,section:null}
;const e=new URLSearchParams((t||"").split("?")[1]||""),n=e.get("day"),a=e.get("section");const s=et(n)&&n<=z(P(),1);return{day:s?n:null,section:s&&Object.prototype.hasOwnProperty.call(Vn,a)?a:null}}
function $n(t,e){return"#more?day="+t+(e?"&section="+e:"")}function Gn(t,e){
const n=S.days[t]||$(t),a=e==="pred"?(n.preds||[]).length:e==="capture"?(n.caps||[]).length:e==="events"?Ue(t).length:e==="archives"?Ke(t).length:null;const s={pred:"把当时的预期，和后来发生的事放在一起看。",
capture:"一次看一个片段，慢慢回到当时。",review:"这一天写下的回看与发现。",events:"从一件具体的事，多认识自己一点。",archives:"已经收进本子里的对话。"};const i={pred:"去预测页",capture:"去随手记页",review:"去复盘页"}
;return ua()+'<section class="more-reader"><button type="button" class="more-back" data-act="moreBack" data-key="'+t+'" data-section="'+e+'">‹ 返回日期概览</button><header class="more-reader-head"><p class="more-reader-date">'+t.slice(0,4)+" · "+U(t)+" · "+K(t)+'</p><h1 id="more-reader-heading" tabindex="-1">'+Vn[e]+(a!==null?"<small>共 "+a+" 条</small>":"")+"</h1><p>"+s[e]+"</p></header>"+mi(t,e)+(i[e]?'<div class="row more-reader-tools"><button type="button" class="btn ghost sm" data-act="goDay" data-key="'+t+'" data-v="'+e+'">'+i[e]+"</button></div>":"")+"</section>"
}function Xn(t){return'<button class="review-design-link" type="button" data-act="reviewDesigns" data-key="'+_(t)+'">看看最近的设计<span aria-hidden="true">›</span></button>'}function Qn(){const t=Yn()
;if(t.section)return Gn(t.day,t.section);const e=yt.moreMonth||P().slice(0,7),n=J(P())
;return ua()+ga(e)+'<section class="card"><div class="stage">周复盘</div><p class="muted">回看发生过的事，也看看哪些提醒还需要留下。</p><div class="row"><button type="button" class="btn" data-act="goWeek" data-key="'+n+'">这周</button><button type="button" class="btn ghost" data-act="goWeek" data-key="'+z(n,-7)+'">上周</button></div>'+Xn(n)+"</section>"+bn()
}const Zn=(t,e)=>{const n=new Date(+t.slice(0,4),+t.slice(5,7)-1+e,1);return n.getFullYear()+"-"+R(n.getMonth()+1)};function ta(t,e){const n=z(P(),1).slice(0,7)
;return'<div class="calhead"><button type="button" class="dnav" data-act="calMonth" data-v="-1" data-mode="'+e+'" aria-label="上个月">‹</button><span>'+t.slice(0,4)+"年"+ +t.slice(5,7)+'月</span><button type="button" class="dnav" data-act="calMonth" data-v="1" data-mode="'+e+'" aria-label="下个月"'+(t>=n?" disabled":"")+">›</button></div>"+ha(t,e)+ya()
}function ea(t,e){if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;document.querySelectorAll(t).forEach(t=>{if(t.animate)t.animate([{opacity:0,
transform:"translateX("+(e<0?-24:24)+"px)"},{opacity:1,transform:"translateX(0)"}],{duration:200,easing:"ease-out"})})}function na(t){if(!t||!t.length)return"";const e={hit:0,miss:0,half:0,open:0}
;t.forEach(t=>{e[k[t.result]?t.result:"open"]++});const n=[];if(e.hit)n.push('<span class="ok">对 '+e.hit+"</span>");if(e.miss)n.push('<span class="no">落空 '+e.miss+"</span>")
;if(e.half)n.push("一半 "+e.half);if(e.open)n.push("待判 "+e.open);return'<div class="psum"><span><b class="n">'+t.length+"</b> 条预测</span>"+(n.length?"<span>"+n.join(" · ")+"</span>":"")+"</div>"}
function aa(t){if(!t||!t.length)return"";const e={hit:0,miss:0,half:0,other:0};t.forEach(t=>{e[qn(t.result)||"other"]++});const n=[];if(e.hit)n.push('<span class="ok">中 '+e.hit+"</span>")
;if(e.miss)n.push('<span class="no">没中 '+e.miss+"</span>");if(e.half)n.push("暂时中或一半 "+e.half);if(e.other)n.push("未判 "+e.other)
;return'<div class="psum"><span><b class="n">'+t.length+"</b> 条预测</span>"+(n.length?"<span>"+n.join(" · ")+"</span>":"")+"</div>"}const sa=t=>'<ul class="preds">'+t.map(t=>{const e=qn(t.result)
;return'<li class="pred'+(e==="miss"||e==="half"?" r-"+e:"")+'"><div class="pt">'+_(t.text)+"</div>"+(t.actual?'<div class="pa">实际：'+_(t.actual)+"</div>":"")+(t.result?'<span class="pen '+e+'">'+_(t.result)+"</span>":"")+"</li>"
}).join("")+"</ul>";function ia(t){const e={hit:0,miss:0,half:0,open:0};t.forEach(t=>{e[k[t.result]?t.result:"open"]++});return t.length+" 条预测：对 "+e.hit+" · 落空 "+e.miss+" · 一半 "+e.half+" · 待判 "+e.open
}function ra(t){const e={hit:0,miss:0,half:0,other:0};t.forEach(t=>{e[qn(t.result)||"other"]++});return t.length+" 条预测：中 "+e.hit+" · 没中 "+e.miss+" · 暂时中或一半 "+e.half+(e.other?" · 未判 "+e.other:"")}
function oa(t,e){const n=P(),a=(new Date).getHours(),s=a>=18||a<4
;const i=(t,e,n=false)=>'<button type="button" class="btn'+(n?" ghost":"")+'" data-act="open" data-type="morning" data-key="'+t+'">'+e+"</button>"
;let r='<section class="card"><div class="stage"><span class="tag">预</span>'+(t===n?"今天的预测":t>n?"明天的预测":"这一天的预测")+"</div>";if(!dt)return r+'<p class="muted">正在打开记录本…</p></section>'
;if(e.preds?.length)r+=na(e.preds)+'<ul class="preds">'+e.preds.map(a=>Ln(a,t,!e.evening&&t>=n)).join("")+"</ul>";if(t===n&&e.evening){r+='<div class="row">'+i(z(n,1),"给明天出题")+"</div>"
}else if(t===n&&s){r+='<p class="muted">今天还剩一段时间，可以给今晚写一条；也可以直接给明天出题。</p><div class="row">'+i(t,"给今晚写一条")+i(z(n,1),"给明天出题",true)+"</div>"}else if(t===n){
r+='<p class="muted">1 分钟，写 2–3 条今晚能判对错的预测。只预测还没发生的事。</p><div class="row">'+i(t,"写今天的预测")+"</div>"}else if(t>n&&!e.evening){
if(!e.preds.length)r+='<p class="muted">给明天出一道题：写一条明天晚上能判对错的预测，明早打开就能看到。</p>';r+='<div class="row">'+i(t,e.preds.length?"再加一条":"给明天出题",!!e.preds.length)+"</div>"}else if(t<n){
if(!e.preds.length)r+='<p class="muted">这一天没写预测。过去的事没法再预测，可以去「复盘」页补记那天印象最深的一刻。</p>'}
if(t<=n&&!e.evening&&e.preds.some(t=>!t.result))r+='<p class="fine">对错在复盘时判。</p><div class="row"><a class="btn ghost sm" href="#review">去复盘</a></div>';return r+"</section>"}function ca(t,e){
const n=We(t,e.id)
;return n?'<button type="button" class="linkbtn" data-act="editEvent" data-id="'+n.id+'">看单件复盘</button>':'<button type="button" class="linkbtn" data-act="eventFromCap" data-key="'+t+'" data-id="'+e.id+'">单独复盘这件</button>'
}function la(t){const e=(t.emos||[]).join(" · "),n=[];if(t.fork)n.push(["岔路口",t.fork]);if(t.why)n.push(["没选的理由",t.why]);if(t.gap)n.push(["和预期差在",t.gap])
;return'<article class="cap evt">'+'<div class="cap-top"><span class="tg">单件复盘</span><span class="mono">'+W(t.date)+" "+K(t.date)+"</span>"+(e?'<span class="emo">'+_(e)+" "+Tn(t.inten||0)+"</span>":"")+"</div>"+'<div class="evt-title">'+_(t.title)+"</div>"+(t.quote?'<div class="quote">'+_(t.quote)+"</div>":"")+(n.length?'<dl class="kv">'+n.map(t=>"<dt>"+t[0]+"</dt><dd>"+_(t[1])+"</dd>").join("")+"</dl>":"")+(t.care?'<div class="care">碰到了我在乎的：<b>'+_(t.care)+"</b></div>":"")+(t.Dres&&t.Dres.text?'<div class="care">收获：<b>'+_(t.Dres.text)+"</b></div>":"")+(t.nextIf||t.nextThen?'<div class="care">下次：如果'+_(t.nextIf||"___")+"，我就"+_(t.nextThen||"___")+"</div>":"")+'<div class="row">'+(!t.done?'<span class="pending">还没写完</span>':"")+'<button type="button" class="linkbtn" data-act="editEvent" data-id="'+t.id+'">'+(t.done?"修改":"接着写")+"</button>"+Ka("event",t.id)+(gt?'<button type="button" class="linkbtn" data-act="wordEvent" data-id="'+t.id+'">保存为 Word</button>':"")+'<button type="button" class="linkbtn" data-act="copyEvent" data-id="'+t.id+'">复制给 Claude</button></div>'+"</article>"
}function da(t,e){const n=P(),a=e.evening,s=!!a,i=t>n,r=t<n,o=(e,n,a=false)=>'<button type="button" class="btn'+(a?" ghost":"")+'" data-act="open" data-type="'+e+'" data-key="'+t+'">'+n+"</button>"
;const c=s?"已收好 · "+F(a.at)+" · "+(a.mode==="std"?"标准复盘":"轻量复盘"):i?"明天，留给明天":e.skip?"这一天选择了留白":r?"补记 "+U(t):"今天，哪一刻留在了心里？"
;let l='<section class="card today-card" aria-label="当天复盘">'+Jc(t)+"<h1>"+c+"</h1>";if(s){const e=a.raw||{},n=a.mode==="min"?e.q1:(e.C||{}).fact||e.surprise||(e.A||{}).self,s=yt.open.has("excerpt:"+t)
;if(n)l+='<blockquote class="saved-reflection'+(s?" expanded":"")+'" id="review-excerpt">'+_(n)+'</blockquote><button type="button" class="linkbtn excerpt-toggle" data-act="reviewExcerpt" data-key="'+t+'" aria-controls="review-excerpt" aria-expanded="'+s+'">'+(s?"收起摘录":"展开摘录")+"</button>";else l+='<p class="fine">这一页已经收好。不必每次都有一个结论。</p>'
;if(a.D&&a.D.line)l+='<div class="review-hyp-line">'+_(a.D.text||"已保存假设")+"</div>";l+=Ka("day",a.sourceId||t)
;l+='<div class="row">'+o(a.mode==="std"?"evening":"min","再读一遍 / 接着写",true)+'<button type="button" class="icon-button" data-act="reviewMenu" data-key="'+t+'" aria-label="当天复盘的更多操作">⋯</button></div>'
}else if(i)l+='<a class="btn" href="#pred">写明天的预测</a>';else if(e.skip)l+='<p class="fine">想写了，随时可以继续</p><div class="row">'+o("min","写两句")+"</div>";else if(r)l+='<div class="row">'+o("min","补记 · 只写印象最深的一刻")+"</div>";else{
l+='<div class="row review-primary">'+o("min",vt["min:"+t]?"接着写草稿":"写两句 · 约 2 分钟")+o("evening",vt["evening:"+t]?"继续深入草稿":"深入写一页",true)+'</div><p class="fine">会一起回看：'+(e.preds||[]).length+" 条预测 · "+(e.caps||[]).length+" 条随手记</p>"
}return l+"</section>"}function ua(){if(!yt.copy)return""
;return'<section class="card copybox" style="margin-bottom:12px"><div class="stage">复制没成功，手动全选复制</div><textarea id="copyArea" readonly>'+_(yt.copy)+'</textarea><div class="row"><button type="button" class="btn ghost sm" data-act="closeCopy">关掉</button></div></section>'
}const pa={std:"标准版",min:"轻量版",part:"有记录",skip:"放过",none:"空白",future:"空白"};function fa(){try{y.setItem("stream20-ui",JSON.stringify(Rs))}catch(t){}}function ma(t){
if(t==="light"||t==="dark")document.documentElement.dataset.theme=t;else document.documentElement.removeAttribute("data-theme")}function ha(t,e){
const n=P(),a=z(n,1),s=+t.slice(0,4),i=+t.slice(5,7),r=(new Date(s,i-1,1).getDay()+6)%7,o=new Date(s,i,0).getDate(),c=e==="pick"?mt:yt.moreDay
;let l='<div class="calendar-grid">'+"一二三四五六日".split("").map(t=>'<div class="wd" aria-hidden="true">'+t+"</div>").join("");for(let t=0;t<r;t++)l+="<span></span>";for(let s=1;s<=o;s++){
const i=t+"-"+R(s),r=Re(i,n),o=Ke(i).length,d=Ue(i).length;const u=U(i)+" "+K(i)+"，"+(r==="future"?"未来":pa[r])+(i===n?"，今天":"")+(o?"，有对话存档":"")+(d?"，有单件复盘":"")
;l+='<button type="button" class="cday '+r+(i===n?" today":"")+(i===c?" sel":"")+'" data-act="calPick" data-key="'+i+'" data-mode="'+e+'" aria-label="'+u+'" aria-pressed="'+(i===c)+'"'+(i===n?' aria-current="date"':"")+(i>a?" disabled":"")+'><span class="dn">'+s+'</span><span class="mks">'+(o?'<i class="mk a"></i>':"")+(d?'<i class="mk e"></i>':"")+"</span></button>"
}for(let t=(r+o)%7;t&&t<7;t++)l+="<span></span>";return l+"</div>"}function ya(){
return'<div class="calendar-legend"><span><i class="std" aria-hidden="true"></i>标准版</span><span><i class="min" aria-hidden="true"></i>轻量版</span><span><i class="date-sample part" aria-hidden="true">8</i>有记录</span><span><i class="skip" aria-hidden="true"></i>放过</span><span><i class="date-sample a" aria-hidden="true">8</i>对话存档</span><span><i class="date-sample e" aria-hidden="true">8</i>单件复盘</span></div>'
}function va(t){const e=P(),n=n=>String(n||"").slice(0,7)===t&&String(n).slice(0,10)<=e;let a=0,s=0,i=false;Object.entries(S.days).forEach(([t,e])=>{if(!n(t))return;const r=e.preds||[],o=e.caps||[]
;if(e.evening||e.skip||r.length||o.length)i=true;if(e.evening)a++
;s+=r.filter(t=>t.result==="miss"||t.result==="half").length+(e.evening&&e.evening.surprise?1:0)+o.filter(t=>(t.tags||[]).includes("不像自己")).length});Object.values(S.events).forEach(t=>{if(n(t.date)){
i=true;if(t.gap)s++}});Object.values(S.archives).forEach(t=>{if(n(t.date))i=true});const r=Object.values(S.hyps);r.forEach(t=>{
s+=(t.ev||[]).filter(t=>n(t.date)&&t.kind==="con").length+(t.history||[]).filter(t=>n(t.to)).length});return{rec:a,info:s,any:i,count:r.filter(t=>t.status==="test"||t.status==="solid").length,
solid:r.filter(t=>t.status==="solid").length}}function ga(t){const e=va(t),n=ze(),a=n?Math.round((B(P())-B(n))/864e5):null
;return'<section class="month-summary" aria-label="本月小结">'+(!e.any?'<p class="fine">这个月还没有记录。</p>':"")+'<div class="month-totals"><button type="button" data-act="monthFinish" aria-expanded="'+yt.open.has("month:finish")+'" aria-controls="month-finish">收尾 '+e.rec+' 天</button><span>·</span><button type="button" data-act="monthInfo" aria-expanded="'+yt.open.has("month:info")+'" aria-controls="month-info">新信息 '+e.info+' 条</button><span>·</span><a href="#hyps">清单 '+e.count+" 条</a><span>（较可信 "+e.solid+'）</span></div><p class="fine" id="month-finish"'+(yt.open.has("month:finish")?"":" hidden")+'>这个月写了晚上复盘的天数（标准版和轻量版都算）</p><p class="fine" id="month-info"'+(yt.open.has("month:info")?"":" hidden")+'>新信息 = 落空的预测 + 意外的反应 + 反例 + 改写。它们提示了值得再观察的地方，不必追求数量。</p><p class="fine">'+(n?"上一次重新认识自己："+(a===0?"今天":a+" 天前")+"，改写了一条假设。":"每次发现都可以慢慢积累，不急着给自己下结论。")+"</p></section>"
}function wa(t){const e=S.days[t]||$(t),n=e.preds||[],a=(e.caps||[]).filter(e=>Fs(t,e)).sort((t,e)=>Date.parse(e.at)-Date.parse(t.at)),s=Ke(t),i=Ue(t),r=Re(t,P())
;const o=e.evening&&e.evening.raw||{},c=o.q1||o.C&&o.C.fact||o.A&&o.A.self||e.evening&&e.evening.surprise||"",l=r==="future"&&(n.length||a.length||s.length||i.length)?"有记录":pa[r]
;let d='<p class="summary-counts">预测 '+n.length+"（落空 "+n.filter(t=>t.result==="miss").length+"）· 随手记 "+a.length+" · 复盘 "+(e.evening?"已写":e.skip?"放过":"未写")+"</p>"
;if(!n.length&&!a.length&&!e.evening&&!e.skip&&!s.length&&!i.length){d+='<p class="muted">这一天没有记录。</p>'
;if(t===z(P(),-1))d+='<button type="button" class="btn ghost" data-act="open" data-type="min" data-key="'+t+'">补记昨天</button>'}if(e.skip)d+='<p class="fine">这一天选择了放过自己。</p>'
;if(e.evening)d+='<div><p class="summary-excerpt">'+_(c||"这一页已经收好。")+'</p><button type="button" class="summary-link" data-act="moreOpen" data-key="'+t+'" data-section="review">读完整复盘 ›</button></div>'
;if(s.length)d+='<div><p class="summary-section-title">对话存档 · '+s.length+" 份</p>"+s.map(e=>'<button type="button" class="summary-link" data-act="moreOpen" data-key="'+t+'" data-section="archives">'+_(e.data&&e.data.summary&&e.data.summary.headline||"对话复盘")+" ›</button>").join("")+"</div>"
;if(a.length)d+='<div><p class="summary-section-title">随手记 · 最近 '+Math.min(3,a.length)+" 条</p>"+a.slice(0,3).map(e=>Us(e,t)).join("")+(a.length>3?'<button type="button" class="summary-link" data-act="moreOpen" data-key="'+t+'" data-section="capture">查看全部 '+a.length+" 条 ›</button>":"")+"</div>"
;if(i.length)d+='<button type="button" class="summary-link" data-act="moreOpen" data-key="'+t+'" data-section="events">单件复盘 · '+i.length+" 件 ›</button>"
;return'<header class="summary-head"><div><h2 id="summary-date">'+U(t)+"<small>"+K(t)+'</small></h2><span class="day-status">'+l+'</span></div><button type="button" class="icon-button" data-act="summaryClose" aria-label="关闭当天摘要">×</button></header><div class="summary-body" id="summary-body">'+d+'</div><footer class="summary-actions">'+[["pred","去预测"],["capture","去随手记"],["review","去复盘"]].map(([e,n])=>'<button type="button" class="btn ghost" data-act="goDay" data-key="'+t+'" data-v="'+e+'">'+n+"</button>").join("")+'<button type="button" class="icon-button" id="summary-more" data-act="summaryMenu" aria-label="当天记录的更多操作" aria-haspopup="dialog">⋯</button></footer>'
}let ba=null,ka=0,xa=null,Sa=false,Ia=false,Ea=false,Da=null;const Oa=()=>ft==="more"&&!ht&&!Yn().section;const Aa=()=>window.matchMedia("(min-width:1024px)").matches;function ja(){ka++;if(ba){
ba.skipTransition();ba=null}document.documentElement.classList.remove("summary-transition");["#day-summary","#summary-body","#summary-date"].forEach(t=>{const e=L(t)
;if(e)e.getAnimations().forEach(t=>t.cancel())})}function Ca(){document.querySelectorAll("#month-scroller .cday").forEach(t=>{const e=t.dataset.key===yt.moreDay;t.classList.toggle("sel",e)
;t.setAttribute("aria-pressed",String(e))})}function qa(){const t=L("#month-scroller");if(!t.clientWidth)return;Sa=true;t.scrollTo({left:t.clientWidth,behavior:"instant"})
;[...t.children].forEach((t,e)=>t.inert=e!==1);if(t.children[1])t.style.height=t.children[1].scrollHeight+"px";requestAnimationFrame(()=>requestAnimationFrame(()=>Sa=false))}function Ma(){
const t=yt.moreMonth||P().slice(0,7),e=L("#month-scroller"),n=document.activeElement,a=n&&n.dataset.mode==="more"&&n.dataset.key
;if(!e.children.length)e.innerHTML='<div class="month-page"></div>'.repeat(3);[...e.children].forEach((e,n)=>{const a=ha(Zn(t,n-1),"more");if(e.innerHTML!==a)e.innerHTML=a})
;L("#review-month").textContent=+t.slice(0,4)+"年"+ +t.slice(5,7)+"月";L("#review-month-next").disabled=t>=z(P(),1).slice(0,7);if(xa!==t){xa=t;qa()
}else if(e.children[1])e.style.height=e.children[1].scrollHeight+"px";if(a){const t=e.querySelector('[data-key="'+a+'"]');if(t&&!t.closest("[inert]"))t.focus({preventScroll:true})}}function Ta(){
const t=Oa()&&!!yt.moreDay,e=L("#day-summary"),n=L("#summary-content"),a=L("#desktop-summary"),s=Aa();if(!t){if(e.open)e.close();n.innerHTML="";n.dataset.day=""
;document.body.classList.remove("summary-open");L("#summary-placeholder").hidden=false;return}const i=s?a:e;if(n.parentElement!==i){if(e.open)e.close();i.appendChild(n)}
const r=n.dataset.day===yt.moreDay,o=ki(n),c=r&&L("#summary-body")?L("#summary-body").scrollTop:0,l=wa(yt.moreDay);if(n.innerHTML!==l){n.innerHTML=l;const t=wi(n,o.focus);if(t)t.focus({
preventScroll:true})}n.dataset.day=yt.moreDay;if(L("#summary-body"))L("#summary-body").scrollTop=c;L("#summary-placeholder").hidden=true;document.body.classList.toggle("summary-open",!s);if(s){
if(e.open)e.close()}else if(!e.open){const t=document.activeElement;e.show();if(t&&t.isConnected)t.focus({preventScroll:true});if(!xs())e.animate([{transform:"translateY(100%)"},{
transform:"translateY(0)"}],{duration:280,easing:"cubic-bezier(.2,.8,.2,1)"})}}function Na(){if(Aa()||!L("#day-summary").open)return;const t=L('#month-scroller .cday[data-key="'+yt.moreDay+'"]')
;if(!t||t.closest("[inert]"))return;const e=t.getBoundingClientRect(),n=window.innerHeight-L("#day-summary").offsetHeight-12;if(e.bottom>n)window.scrollBy({top:e.bottom-n,behavior:"instant"
});else if(e.top<8)window.scrollBy({top:e.top-8,behavior:"instant"})}function La(){const t=L("#more-shell"),e=t.hidden,n=Oa();t.hidden=!n;if(!n){Ta();return}
if(!yt.disclosureSeen.has("calendar:legend")){hi("calendar:legend",!Rs.legendSeen);Rs.legendSeen=true;fa()}L("#memo-entry").innerHTML=To();const a=Bs("calendar:legend","calendar-legend","图例",ya())
;if(L("#calendar-legend-wrap").innerHTML!==a)L("#calendar-legend-wrap").innerHTML=a;Ma();if(e)qa();Ta()}function _a(t){if(!et(t)||t>z(P(),1))return;if(t===yt.moreDay){Ra();return}
const e=yt.moreDay,n=e&&t<e?-1:1;ja();const a=ka;yt.moreDay=t;history.replaceState(null,"",$n(t));Ca();const s=()=>{if(a!==ka)return;Ta();Na();const e=L('#month-scroller .cday[data-key="'+t+'"]')
;if(e)e.focus({preventScroll:true});L("#view-status").textContent="已切换到 "+U(t)+" "+K(t)};document.documentElement.dataset.dir=n<0?"prev":"next";if(e&&document.startViewTransition&&!xs()){
document.documentElement.classList.add("summary-transition");const t=document.startViewTransition(s);ba=t;t.ready.catch(()=>{});t.finished.catch(()=>{}).finally(()=>{if(a===ka){ba=null
;document.documentElement.classList.remove("summary-transition")}})}else{s();if(e){const t=L("#summary-body");if(t&&t.animate)t.animate(xs()?[{opacity:0},{opacity:1}]:[{opacity:0,
transform:"translateX("+n*24+"px)"},{opacity:1,transform:"translateX(0)"}],{duration:xs()?100:200,easing:"ease-out"})}}const i=L('#month-scroller .cday[data-key="'+t+'"]');if(i&&!xs())i.animate([{
transform:"scale(.85)"},{transform:"scale(1)"}],{duration:120,easing:"ease-out"})}function Ra(t=false,e=true){const n=yt.moreDay;if(!n)return;ja();const a=ka;yt.moreDay=null
;if(ft==="more"&&!Yn().section)history.replaceState(null,"","#more");Ca();const s=()=>{if(a!==ka)return;Ta();if(e){const t=L('#month-scroller .cday[data-key="'+n+'"]');if(t)t.focus({preventScroll:true
})}};const i=L("#day-summary");if(!t&&!xs()&&i.open){const t=i.animate([{transform:"translateY(0)"},{transform:"translateY(100%)"}],{duration:200,easing:"cubic-bezier(.4,0,1,1)",fill:"forwards"})
;t.finished.then(()=>{t.cancel();s()}).catch(()=>{})}else s()}function Ha(t){const e=Zn(yt.moreMonth||P().slice(0,7),t);if(e>z(P(),1).slice(0,7)){qa();return}Ra(true,false);Ia=false;yt.moreMonth=e
;render();qa();[L("#month-scroller").children[1],L("#review-month")].forEach(e=>{if(e&&e.animate){e.getAnimations().forEach(t=>t.cancel());e.animate(xs()?[{opacity:0},{opacity:1}]:[{opacity:0,
transform:"translateX("+(t<0?-32:32)+"px)"},{opacity:1,transform:"translateX(0)"}],{duration:xs()?100:180,easing:"ease-out"})}});L("#view-status").textContent="已切换到 "+L("#review-month").textContent}
function Ba(){if(!Oa()||Sa||Ea)return;const t=L("#month-scroller"),e=Math.round(t.scrollLeft/t.clientWidth);if(!Ia){if(e!==1)qa();return}Ia=false;if(e!==1)Ha(e-1)}function Pa(){
const t=L("#day-actions");if(t.open)t.close();const e=t.dataset.from==="review"?document.querySelector('[data-act="reviewMenu"]'):L("#summary-more");if(e)e.focus({preventScroll:true})}
function za(t=true){const e=L("#hyp-actions"),n=e.dataset.id;if(e.open)e.close();if(t){const t=Array.from(document.querySelectorAll('[data-act="hypMenu"]')).find(t=>t.dataset.id===n);if(t)t.focus({
preventScroll:true})}}function Ja(t){const e=S.hyps[t];if(!e)return;const n=L("#hyp-actions");n.dataset.id=t
;n.innerHTML='<div class="row"><h2 id="hyp-actions-title">'+Ge(e)+' · 更多操作</h2><button type="button" class="icon-button" data-act="hypMenuClose" aria-label="关闭假设操作面板">×</button></div><button type="button" class="btn ghost" data-act="hypAct" data-id="'+_(t)+'" data-v="evs">修改证据</button><button type="button" class="btn ghost" data-act="hypAct" data-id="'+_(t)+'" data-v="rev">缩小条件 / 改写</button><button type="button" class="btn ghost" data-act="hypStatus" data-id="'+_(t)+'" data-v="'+(e.status==="solid"?"test":"solid")+'">'+(e.status==="solid"?"退回待验证":"升为较可信")+'</button><button type="button" class="btn ghost danger" data-act="hypAct" data-id="'+_(t)+'" data-v="del">删除</button>'
;n.showModal()}function Fa(){const t=["light","dark"].includes(Rs.theme)?Rs.theme:"system"
;return ua()+'<h1 class="h">设置</h1><div class="settings-stack">'+Ic()+fi()+Se()+al()+ld()+'<section class="card"><h2 class="stage">显示</h2><div class="theme-options" role="group" aria-label="主题">'+[["system","跟随系统"],["light","浅色"],["dark","深色"]].map(([e,n])=>'<button type="button" data-act="theme" data-v="'+e+'" aria-pressed="'+(t===e)+'">'+n+"</button>").join("")+'</div></section><section class="card"><h2 class="stage">关于</h2><p class="fine">自我观察本 · <span class="mono">'+M+'</span></p><p class="fine">溪流之上 · 记录保存在当前浏览器。换设备前请导出完整备份并重新检查文件。</p></section></div>'
}function Ua({type:t,id:e}){if(t==="event")return S.events[e];if(t==="hyp")return S.hyps[e];if(t!=="day"||typeof e!=="string")return;const n=e.slice(0,10),a=S.days[n]?.evening
;if(a&&e===(a.sourceId||n))return a}function Wa(t){const e=Ua(t);if(!e)return rt("这份记录已删除。");if(t.type==="hyp"){yt.hypFilter="all";yt.focusHyp=t.id;yt.designBack=location.hash;location.hash="#hyps"
;return}const n=t.type==="event";const a=n?t.id:t.id.slice(0,10);const s=n?"event":e.mode==="std"?"evening":"min";Va(s,a,null,true)}function Ka(t,e){
return'<button type="button" class="linkbtn review-saved-remind" data-act="savedRemind" data-type="'+t+'" data-id="'+_(e)+'">下次提醒我</button>'}function Va(t,e,n,a=false){const s=t+":"+e
;let i=!a&&vt[s]?Y(vt[s]):null;if(!i){if(t==="morning")i={change:"",emotion:"",specific:"",hid:null};if(t==="evening"||t==="min"){const n=S.days[e]
;if(n&&n.evening&&n.evening.mode===(t==="evening"?"std":"min"))i=Y(n.evening.raw||{});else i={R:{},A:{},C:{},D:{op:"new"},E:{},after:""};i.R||={};(n?.preds||[]).forEach(t=>{if(!i.R[t.id])i.R[t.id]={
r:t.result||"",a:t.actual||""}})}if(t==="capture"){if(n){i=Y(n);i.more=true}else i={fact:"",emos:[],inten:0,quote:"",body:[],did:"",wanted:"",care:"",tags:[],more:false}}if(t==="week"){
const t=S.weeks[e];i=t?Y(t):{dir:"",said:["","",""],did:["","",""],was:"",saw:""}}if(t==="import")i={text:"",a:null,err:null,mode:null,tmr:true};if(t==="event"){if(S.events[e])i=Y(S.events[e]);else{
i={title:"",date:P(),capRef:null,facts:"",quote:"",emos:[],inten:0,body:[],expect:"",gap:"",fork:"",alt:"",why:"",care:"",friend:"",D:{op:"new"},nextIf:"",nextThen:"",after:""}
;if(e.startsWith("new|")){const t=e.split("|");$e(i,t[1],t[2])}}}}if(t==="event"){if(!i.D||typeof i.D!=="object")i.D={op:"new"};if(!i.D.op)i.D.op="new";i._del=false}
if((t==="evening"||t==="min"||t==="event")&&i.D&&!i.D.str)i.D.str="strong";if(t==="import"){i.a=null;i.err=null;i.mode=null;i.tmr=true}if(t==="evening"||t==="min"){["R","A","C","E"].forEach(t=>{
if(!i[t]||typeof i[t]!=="object")i[t]={}});if(!i.D||typeof i.D!=="object")i.D={op:"new"};if(!i.D.op)i.D.op="new"}if(t==="evening"||t==="min"){
for(const t of S.days[e]?.preds||[])if(!i.R[t.id])i.R[t.id]={r:t.result||"",a:t.actual||""}}yt.deleteReview=null;if(["event","evening","min"].includes(t)){
const n=t==="event"?S.events[e]:S.days[e]?.evening;const a=n?n.reviewRevision||n._t||n.edited||n.at||n.updated||n.created||"legacy":null;if(!Object.hasOwn(i,"_reviewBase"))i._reviewBase=a
;if(i._reviewBase!==a)i._reviewConflict=true}ht={type:t,key:e,data:i,dirty:false,fromDesign:a};render();window.scrollTo(0,0)}function Ya(t){if(ht){const e=ht.type+":"+ht.key;if(t&&ht.dirty){
vt[e]=ht.data;if(!Ce()){rt("草稿没存成功，请先保留这个页面。");return false}}if(!t){delete vt[e];Ce()}}ht=null;return true}function $a(t,e,n,a,s){
return'<div class="f"><label for="f-'+t+'">'+e+'</label><textarea id="f-'+t+'" data-f="'+t+'" rows="'+(s||2)+'" placeholder="'+_(n||"")+'">'+_(st(ht.data,t)||"")+"</textarea>"+(a?'<div class="hint">'+a+"</div>":"")+"</div>"
}function Ga(t,e,n){return'<input type="text" id="f-'+t+'" data-f="'+t+'"'+(n?' data-live="'+n+'"':"")+' placeholder="'+_(e||"")+'" value="'+_(st(ht.data,t)||"")+'">'}function Xa(t,e,n,a){
const s=st(ht.data,t);return'<div class="chips">'+e.map(e=>{const i=n?(s||[]).includes(e):s===e
;return'<button type="button" class="chip '+(a||"")+(i?" on":"")+'" data-act="'+(n?"tog":"pick")+'" data-f="'+t+'" data-v="'+_(e)+'" aria-pressed="'+i+'">'+_(e)+"</button>"}).join("")+"</div>"}
function Qa(t,e){const n=st(ht.data,t)
;return'<div class="seg">'+e.map(e=>'<button type="button" class="'+(n===e[0]?"on":"")+'" data-act="pick" data-f="'+t+'" data-v="'+e[0]+'" aria-pressed="'+(n===e[0])+'">'+e[1]+"</button>").join("")+"</div>"
}function Za(t){const e=O.find(e=>(t||"").includes(e));return e?"「"+e+"」这类词晚上判不了对错。换成看得见的动作或时间点。":""}function ts(t){return/我就是|我这个人|我天生|我一直都/.test(t||"")?"日复盘不下性格结论。写成「在某种情况下我可能会怎样」。":""}
function es(t,e,n){return'<header class="writing-intro"><p class="sub mono">'+(n||"")+'</p><h1 class="h">'+t+'</h1><p class="lede">'+e+"</p></header>"}const ns={morning:"写预测",evening:"标准复盘",
min:"轻量复盘",capture:"编辑随手记",event:"单件复盘",week:"周复盘",import:"导入对话"};const as={morning:"saveMorning",evening:"saveEvening",min:"saveMin",capture:"saveCap",event:"saveEvent",week:"saveWeek",
import:"impParse"};const ss=()=>!!ht&&!(ht.type==="capture"&&ht.key==="new");function is(){const t=ss(),e=L("#writing-shell");e.hidden=!t;document.body.classList.toggle("writing-mode",t);if(!t){
document.documentElement.style.removeProperty("--writing-inset");return}const n=L('#writing-shell [data-act="cancel"]');n.textContent=ht.fromDesign?"‹ 返回设计":"‹ 先放下"
;n.setAttribute("aria-label",n.textContent.slice(2)+"，保留草稿");L("#writing-title").textContent=ns[ht.type];L("#writing-steps").hidden=ht.type!=="evening";L("#writing-status").textContent=""
;if(ht.data._reviewConflict){L("#writing-status").textContent="有更新的记录"
;L("#view").insertAdjacentHTML("afterbegin",'<p class="warn">原记录已更新。请先复制想保留的文字，再打开已保存版本。<button type="button" class="linkbtn" data-act="discardOldReview">放弃这份草稿，打开已存版本</button></p>')
;for(const t of L("#view").querySelectorAll("input,textarea"))t.readOnly=true;for(const t of L("#view").querySelectorAll("button:not([data-act=discardOldReview])"))t.disabled=true
}else if(ht.fromDesign&&!ht.dirty&&vt[ht.type+":"+ht.key]){L("#writing-status").textContent="已保存的原文"
;L("#view").insertAdjacentHTML("afterbegin",'<p class="fine">这里显示已存原文，另有未提交的草稿。<button type="button" class="linkbtn" data-act="loadReviewDraft">接着写草稿</button></p>')
;for(const t of L("#view").querySelectorAll("input,textarea,button:not([data-act=loadReviewDraft])"))t.disabled=true}
const a=ht.type==="import"&&ht.data.a?"impCommit":as[ht.type],s=L('#view [data-act="'+a+'"]');if(s){const t=s.parentElement,e=document.createElement("div");e.id="writing-actions"
;e.className="writing-actions";e.setAttribute("aria-label","保存操作");e.append(s);L("#view").append(e);if(!t.children.length)t.remove()}
if(ht.type==="evening")Array.from(L("#view").querySelectorAll(".sec-h")).forEach((t,e)=>{t.id="writing-"+String.fromCharCode(65+e);t.dataset.writingSection=String.fromCharCode(65+e);t.tabIndex=-1})
;L("#view").querySelectorAll(".hint:not(.why-note .hint)").forEach((t,e)=>{const n=parseFloat(getComputedStyle(t).lineHeight);if(t.getBoundingClientRect().height<=n+2)return
;const a="why:"+ht.type+":"+ht.key+":"+e,s=document.createElement("details"),i=document.createElement("summary");s.className="why-note";s.dataset.uiOpen=a;s.open=yt.open.has(a);i.textContent="为什么这样问？"
;t.before(s);s.append(i,t)});rs();nu()}function rs(){if(!ss()||ht.type!=="evening")return
;const t=L("#writing-shell").getBoundingClientRect().bottom+24,e=Array.from(L("#view").querySelectorAll("[data-writing-section]"));let n="A"
;for(const a of e)if(a.getBoundingClientRect().top<=t)n=a.dataset.writingSection;L("#writing-steps").querySelectorAll("button").forEach(t=>{
if(t.dataset.v===n)t.setAttribute("aria-current","step");else t.removeAttribute("aria-current")})}function os(){if(!ss())return;const t=document.activeElement
;if(!t||!t.matches("#view input,#view textarea"))return;if(document.body.dataset.leaf==="writing"){const e=L("#view"),n=e.getBoundingClientRect()
;const a=n.top+6,s=n.bottom-(L("#writing-actions")?.offsetHeight||0)-8;const i=t.getBoundingClientRect();if(i.top<a||i.height>s-a)e.scrollTop+=i.top-a;else if(i.bottom>s)e.scrollTop+=i.bottom-s;return
}
const e=window.visualViewport,n=e?e.height+e.offsetTop:innerHeight,a=L("#writing-actions"),s=t.getBoundingClientRect(),i=L("#writing-shell").getBoundingClientRect().bottom+8,r=n-(a?a.offsetHeight:64)-8
;if(s.top<i||s.bottom>r){t.scrollIntoView({block:s.height>r-i?"start":"nearest",behavior:"auto"})
;const e=t.getBoundingClientRect(),n=e.top<i?e.top-i:Math.min(Math.max(0,e.bottom-r),Math.max(0,e.top-i));if(n)window.scrollBy({top:n,behavior:"auto"})}}let cs=null
;L("#view").addEventListener("scroll",rs,{passive:true});window.addEventListener("scroll",()=>{if(cs)return;cs=requestAnimationFrame(()=>{cs=null;rs()})},{passive:true});function ls(){
if(ht&&ht.dirty){vt[ht.type+":"+ht.key]=ht.data;Ce()}}window.addEventListener("pagehide",ls);document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden")ls()})
;function ds(){const t=ht.key,e=ht.data,n=new Date,a=P(),s=n.getHours();const i=t===a&&(s>=12||s<4);const r=S.days[t]||$(t)
;let o=es("对"+(t===a?"今天":U(t))+"的自己下几个预测","写错了正好。晚上最值钱的就是落空的那一条。",U(t)+" "+K(t));if(i)o+='<p class="fine" style="margin:0 0 12px">现在 '+R(s)+":"+R(n.getMinutes())+"。从现在到今晚的事都可以预测，已经发生的不算。</p>"
;o+='<div class="card">';if(r.preds?.length)o+='<div class="lab">已经写下的</div><ul class="preds">'+r.preds.map(e=>Ln(e,t,false)).join("")+"</ul>"
;if((e.avoid||"").trim())o+='<div class="note"><div class="lab">旧问题草稿：最可能拖着不做的事</div><p class="fine">'+_(e.avoid)+'</p><p class="fine">这段原文留给你参考，请在下面改写成你认为会发生的改变。</p></div>'
;o+=$a("change","今天最有可能做出改变的一件事","比如：下午 3 点前打开作业文档，写完第一段","写你真觉得会发生的，不是希望发生的。要能在今晚判对错。");o+=$a("emotion","最可能让我情绪起伏的场合或人","比如：下午的小组讨论")
;o+='<div class="f"><label for="f-specific">一条具体的预测</label><textarea id="f-specific" data-f="specific" data-live="vague" rows="2" placeholder="我会在 10 点前 ___ / 在 ___ 的时候，我会 ___">'+_(e.specific)+'</textarea><div class="warn" id="w-specific">'+Za(e.specific)+"</div>"
;const c=Fe().filter(t=>t.status==="test").slice(0,6)
;if(c.length)o+='<div class="hint">或者从清单里挑一条「待验证」的来测：</div><div class="chips">'+c.map(t=>'<button type="button" class="chip'+(e.hid===t.id?" on":"")+'" data-act="testHyp" data-id="'+t.id+'">'+Ge(t)+" · "+_(tt(t))+"</button>").join("")+"</div>"
;o+='</div><p class="fine">唯一的要求：晚上能判对错。「今天会很充实」判不了；「组会上我不会主动发言」判得了。</p>';o+='<div class="row"><button type="button" class="btn" data-act="saveMorning">存下预测</button></div></div>';return o}
function us(){const t=ht.key,e=ht.data,n=S.days[t]||$(t),a=!!(n.evening&&n.evening.mode==="std");const s=(n.caps||[]).slice().sort((t,e)=>t.at.localeCompare(e.at))
;let i=es("晚上复盘 · 标准版","从一件记得的事写起，哪一栏都可以留空。",U(t)+" "+K(t));i+='<div class="card"><div class="sec">';i+='<div class="sec-h"><span class="mono">A</span>事实<span class="t">3 分钟 · 只写发生了什么</span></div>'
;i+='<div class="f"><div class="lab">今天时间最多的三块</div>'+Ga("A.b0","第一块")+Ga("A.b1","第二块")+Ga("A.b2","第三块")+"</div>";i+=$a("A.self","没人要求、我自己主动做的事","","")
;i+='<div class="sec-h"><span class="mono">B</span>'+(n.preds.length?"对照":"意外回看")+'<span class="t">2 分钟</span></div>';if(n.preds?.length){
i+=n.preds.map(t=>'<div class="f"><div class="pred'+(e.R[t.id]&&e.R[t.id].r&&e.R[t.id].r!=="hit"?" r-miss":"")+'"><div class="pk"><span>'+w[t.kind]+'</span><span class="mono">'+b[t.src]+'</span></div><div class="pt">'+_(t.text)+"</div></div>"+'<div class="row">'+Qa("R."+t.id+".r",[["hit","对"],["miss","落空"],["half","一半"]])+"</div>"+Nn(t,e.R[t.id]&&e.R[t.id].r)+Ga("R."+t.id+".a","实际怎样")+"</div>").join("")
}else{i+=$a("surprise","今天哪一刻，你的反应出乎自己意料？","","没有事前预测，这条可能被事后的解释修饰过，周复盘里会标成弱证据。")}i+='<div class="sec-h"><span class="mono">C</span>深挖一个时刻<span class="t">5–8 分钟</span></div>';const r=Ue(t)
;if(r.length)i+='<p class="fine">今天已经单独复盘过「'+_(r.map(t=>t.title).join("」「"))+"」。这一节可以挑别的时刻，也可以跳过。</p>";const o=[];n.preds.forEach(t=>{const n=e.R[t.id]&&e.R[t.id].r
;if(n==="miss"||n==="half")o.push(["pred:"+t.id,"落空："+t.text])});s.forEach(t=>o.push(["cap:"+t.id,F(t.at)+" "+((t.emos||[]).join("·")||"")+" "+(t.fact||t.quote||"")]));j.forEach(t=>o.push(["m:"+t,t]))
;i+='<div class="lab">选哪一刻（优先选落空的那条）</div><div class="chips">'+o.map(t=>'<button type="button" class="chip'+(e.C.src===t[0]?" on":"")+'" data-act="moment" data-v="'+_(t[0])+'">'+_(t[1].length>26?t[1].slice(0,26)+"…":t[1])+"</button>").join("")+"</div>"
;i+=$a("C.fact","像摄像机一样写：在哪、谁在、说了什么、我做了什么","");i+=$a("C.quote","那一刻脑子里的原话，逐字","比如：再找几篇相关的","",1);i+=$a("C.body","身体的感觉","","",1);i+=$a("C.did","我做了什么；想做但没做的是什么","")
;i+=$a("C.care","这件事碰到了我在乎的什么","被否定？被打断？被认可？失去掌控？","问「它碰到了什么」，得到的是关于你的信息；问「我怎么这么脆弱」，只得到一句自责。");i+=$a("C.third","用第三人称、用自己的名字写一句","___ 在 ___ 的时候 ___","用名字回看自己，情绪卷入更少，更容易看清。")
;i+='<div class="sec-h"><span class="mono">D</span>想记下一条假设吗？<span class="t">可选</span></div>';if(a&&n.evening.D&&n.evening.D.line){
i+='<div class="hyp">'+_(n.evening.D.text||"已保存假设")+'</div><p class="fine">这里保留当时写下的假设。可在「假设」里查看最新内容。</p>'}else{const t=Fe();i+=Qa("D.op",[["new","新假设"],["old","给已有的一条记证据"],["none","今天没看出新东西"]])
;if(e.D.op==="new"){
i+='<div class="pair"><span>在</span>'+Ga("D.sit","什么情况下（比如：计划被临时打乱后）","hyp")+"<span>我可能会</span>"+Ga("D.rea","怎样（比如：放弃当天剩下的全部计划）","hyp")+'</div><div class="warn" id="w-hyp">'+ts((e.D.sit||"")+(e.D.rea||""))+"</div>"
;i+=$a("D.ev","今日证据","一句话，指向上面的事实","",1)+rn()}else if(e.D.op==="old"){if(!t.length)i+='<p class="fine">清单还是空的，先写一条新假设。</p>';else{
i+='<div class="chips">'+t.map(t=>'<button type="button" class="chip'+(e.D.hid===t.id?" on":"")+'" data-act="pick" data-f="D.hid" data-v="'+t.id+'">'+Ge(t)+" · "+_(tt(t))+"</button>").join("")+"</div>"
;i+='<div class="lab">今天的事对它来说是</div>'+Qa("D.kind",[["sup","支持"],["con","反例"]]);i+=$a("D.ev","证据","一句话","",1)+rn()}}}
i+='<div class="sec-h"><span class="mono">E</span>明天<span class="t">30 秒 · 可选</span></div>';i+=$a("E.watch","明天留意：在什么情况下，我会不会怎样","","",1);i+=$a("E.tmr","给明天出一道题（一条能判对错的预测）","明早打开就能看到，不用再想","",1)
;i+='<div class="warn" id="w-tmr">'+Za(e.E.tmr)+"</div>";i+=ii()+ri()+oi(n);i+='<div class="row"><button type="button" class="btn" data-act="saveEvening">写完了</button></div>';i+="</div></div>";return i
}function ps(){return'<div class="f"><div class="lab">此刻的感受（可选）</div>'+Qa("after",[["light","轻一点"],["same","差不多"],["heavy","更沉了"]])+'<div class="hint">连着三次「更沉了」，首页会提醒你换个写法。</div></div>'}function fs(){
const t=ht.key,e=ht.data,n=P(),a=S.days[t]||$(t),s=t<n;let i=es(s?"补记"+U(t):"给今天，留两句话",s?"只写印象最深的一刻就好。":"记下一刻，也可以只写一句话。",U(t)+" "+K(t));i+='<div class="card">';if(a.preds?.length){
i+='<div class="lab">预测对了吗（点一下就行）</div>'+a.preds.map(t=>'<div class="f"><div class="pt" style="font-size:14px">'+_(t.text)+"</div>"+Qa("R."+t.id+".r",[["hit","对"],["miss","落空"],["half","一半"]])+Nn(t,e.R[t.id]&&e.R[t.id].r)+"</div>").join("")
}i+=$a("q1",(s?"那天":"今天")+"哪一刻的我，和我以为的自己不一样？","例如：以为自己会一直拖着，结果开始五分钟后，反而不想停了。");i+='<p class="hint friend-hint">如果是朋友经历了今天，你会怎样看待他？</p>';i+=$a("q2","那一刻，我在乎的是什么？","是被理解、能自己做主，还是想把事情做好？")
;i+='<details class="journal-disclosure"'+yi("day:"+ht.key+":min-hyp",!!(e.D.sit||e.D.rea))+'><summary>想再往前一步？<small>留一条待验证的发现</small></summary><div class="f"><div class="lab">写成一条假设（可选）</div><div class="pair"><span>在</span>'+Ga("D.sit","什么情况下","hyp")+"<span>我可能会</span>"+Ga("D.rea","怎样","hyp")+'</div><div class="warn" id="w-hyp">'+ts((e.D.sit||"")+(e.D.rea||""))+"</div></div>"
;i+='<p class="fine">没看出规律也没关系。这一栏可以空着，等以后再回来验证。</p></details>';i+=ii()+ri()+oi(a);i+='<div class="row"><button type="button" class="btn" data-act="saveMin">收好这一页</button></div></div>';return i}
function ms(t,e,n,a){const s=ft+":"+(ft==="more"?Yn().day||yt.moreDay:mt)+":"+t,i=yt.open.has(s)
;return'<div class="capture-fold"><button type="button" class="capture-toggle" data-act="captureToggle" data-ui-open="'+_(s)+'" data-open-label="'+_(e)+'" data-close-label="'+_(n)+'" aria-expanded="'+i+'" aria-controls="'+t+'"><span class="capture-label">'+_(i?n:e)+'</span><span class="capture-sign" aria-hidden="true">'+(i?"−":"＋")+'</span></button><div class="stack capture-overflow" id="'+t+'"'+(i?"":" hidden")+">"+a+"</div></div>"
}let hs=null,ys=0,vs=null,gs=null,ws=false,bs=false,ks=false;const xs=()=>window.matchMedia("(prefers-reduced-motion: reduce)").matches
;const Ss=t=>parseFloat(getComputedStyle(document.documentElement).getPropertyValue(t))||200;function Is(){
return["tl","pred","review","capture"].includes(ft)&&(!ht||ht.type==="capture"&&ht.key==="new")}function Es(){++ys;if(hs){hs.skipTransition();hs=null}
document.documentElement.classList.remove("day-transition");[L("#view"),L("#day-label")].forEach(t=>{t.classList.remove("enter-prev","enter-next");t.getAnimations().forEach(t=>t.cancel())})}
function Ds(t){const e=t<0?"enter-prev":"enter-next";[L("#view"),L("#day-label")].forEach(t=>{t.classList.remove("enter-prev","enter-next");if(xs()){if(t.animate)t.animate([{opacity:0},{opacity:1}],{
duration:100})}else{void t.offsetWidth;t.classList.add(e)}})}function Os(t,e=false){if(!et(t)||ft!=="tl"&&t>z(P(),1)||t===mt)return;const n=t<mt?-1:1;Es();const a=ys;mt=t
;if(ft==="tl")history.replaceState(null,"","#tl?date="+t);yt.cal=false;const s=L("#workspace").getBoundingClientRect().top+window.scrollY;if(window.scrollY>s)window.scrollTo({top:s,behavior:"instant"
});document.documentElement.dataset.dir=n<0?"prev":"next";const i=()=>{if(a!==ys)return;yt.weekFromScroll=e;render();yt.weekFromScroll=false};if(document.startViewTransition&&!xs()){
document.documentElement.classList.add("day-transition");const t=document.startViewTransition(i);hs=t;t.ready.catch(()=>{});t.finished.catch(()=>{}).finally(()=>{if(a===ys){hs=null
;document.documentElement.classList.remove("day-transition")}})}else{i();Ds(n)}}function As(){return'<div class="week-page"><span class="week-selection" aria-hidden="true"></span>'+Array.from({
length:7},()=>'<button type="button" class="week-day" data-act="weekPick"><span class="week-wd"></span><b></b><i aria-hidden="true"></i></button>').join("")+"</div>"}
const js=()=>ft==="tl"?H(new Date):P();const Cs=()=>z(P(),1);function qs(t,e){const n=js(),a=Cs(),s=Math.round((B(mt)-B(e))/864e5);const i=t.querySelector(".week-selection");i.hidden=s<0||s>6
;i.style.setProperty("--i",s);t.querySelectorAll(".week-day").forEach((t,s)=>{const i=z(e,s),r=["std","min","part"].includes(Re(i,n)),o=i===mt;t.dataset.key=i;t.disabled=i>a
;t.classList.toggle("selected",o);t.classList.toggle("today",i===n);t.classList.toggle("recorded",r);t.setAttribute("aria-pressed",String(o))
;if(i===n)t.setAttribute("aria-current","date");else t.removeAttribute("aria-current");t.setAttribute("aria-label",U(i)+" "+K(i)+(o?"，已选中":"")+(r?"，有记录":""))
;t.querySelector(".week-wd").textContent="一二三四五六日"[s];t.querySelector("b").textContent=+i.slice(8)})}function Ms(t){const e=L("#week-scroller");vs=t;gs=null;ws=true;[...e.children].forEach((e,n)=>{
qs(e,z(t,(n-1)*7));e.inert=n!==1});e.scrollTo({left:e.clientWidth,behavior:"instant"});requestAnimationFrame(()=>{ws=false})}function Ts(){const t=L("#week-shell"),e=L("#week-scroller"),n=J(mt)
;if(!e.children.length)e.innerHTML=As().repeat(3);if(t.hidden)return;if(gs){Ms(gs.base)}if(!vs||yt.weekFromScroll||xs())Ms(n);else if(n!==vs){const t=n<vs?0:2;qs(e.children[t],n);gs={base:n}
;e.scrollTo({left:t*e.clientWidth,behavior:"smooth"})}else[...e.children].forEach((t,e)=>qs(t,z(n,(e-1)*7)));L("#week-range").textContent=W(n)+" – "+W(z(n,6));L("#week-next").disabled=n>=J(Cs())}
function Ns(){const t=L("#week-scroller");if(ws||ks||L("#week-shell").hidden||!t.clientWidth)return;if(gs){Ms(gs.base);return}if(!bs){if(Math.abs(t.scrollLeft-t.clientWidth)>1)Ms(J(mt));return}
bs=false;const e=Math.round(t.scrollLeft/t.clientWidth);if(e!==1){const t=z(mt,(e-1)*7),n=Cs();Os(t>n?n:t,true);if(t===mt)Ms(J(mt))}}function Ls(t){const e=L("#week-scroller");if(gs)Ms(gs.base)
;const n=z(mt,t*7),a=Cs();if(t>0&&J(mt)>=J(a))return;if(xs())Os(n>a?a:n,true);else{bs=true;e.scrollTo({left:(t<0?0:2)*e.clientWidth,behavior:"smooth"})}}function _s(){
const t=Is(),e=t&&ft!=="capture",n=L("#day-shell");const a=L("#week-shell").hidden;n.hidden=!t;L("#week-shell").hidden=!e;if(e&&a)vs=null;L("#workspace").classList.toggle("has-week",e)
;L("#app").dataset.route=ft;if(!t)return;const s=js(),i=mt===s?"今天":mt===z(s,-1)?"昨天":mt===z(s,1)?"明天":"";L("#day-number").textContent=U(mt);L("#day-weekday").textContent=K(mt)
;L("#day-relative").textContent=i;L("#day-relative").hidden=!i;L("#day-next").disabled=ft!=="tl"&&mt>=z(s,1);L("#day-today").hidden=mt===s
;L("#day-label").setAttribute("aria-expanded",String(!!yt.cal));L("#day-label").setAttribute("aria-label",U(mt)+" "+K(mt)+"，选择日期");const r=L("#day-picker");r.hidden=!yt.cal;if(yt.cal){
const t=ta(yt.calMonth||mt.slice(0,7),"pick");if(r.innerHTML!==t)r.innerHTML=t}if(e){Ts();const t=ft==="review"?Fn(mt):"";if(L("#week-notes").innerHTML!==t)L("#week-notes").innerHTML=t}}let Rs={};try{
Rs=JSON.parse(y.getItem("stream20-ui")||"{}")||{}}catch(t){}if(typeof Rs!=="object"||Array.isArray(Rs))Rs={};function Hs(){Rs.captureUses=Math.min(3,(+Rs.captureUses||0)+1);try{
y.setItem("stream20-ui",JSON.stringify(Rs))}catch(t){}}function Bs(t,e,n,a,s={}){if(!yt.disclosureSeen.has(t))hi(t,!!s.open);const i=yt.open.has(t),r=s.close||n
;return'<div class="ui-fold '+(s.className||"")+'"><button type="button" class="fold-toggle" data-act="fold" data-ui-open="'+_(t)+'" data-open-label="'+_(n)+'" data-close-label="'+_(r)+'" aria-expanded="'+i+'" aria-controls="'+e+'"><span class="fold-label">'+_(i?r:n)+'</span><span class="fold-chevron" aria-hidden="true">›</span></button><div class="fold-grid'+(i?" is-open":"")+'" id="'+e+'" aria-hidden="'+!i+'"><div class="fold-inner"'+(i?"":" inert")+">"+a+"</div></div></div>"
}function Ps(t,e){const n=document.getElementById(t.getAttribute("aria-controls"));if(!n)return;hi(t.dataset.uiOpen,e);t.setAttribute("aria-expanded",String(e));n.classList.toggle("is-open",e)
;if(n.id==="capture-moods-more")n.parentElement.dataset.expanded=String(e);n.setAttribute("aria-hidden",String(!e));n.firstElementChild.inert=!e;const a=t.querySelector(".fold-label")
;if(a)a.textContent=e?t.dataset.closeLabel:t.dataset.openLabel;if(e)setTimeout(()=>{
if(n.isConnected&&n.classList.contains("is-open")&&n.getBoundingClientRect().top>window.innerHeight-100)t.scrollIntoView({block:"nearest",behavior:"auto"})},xs()?0:Ss("--t-base"))}function zs(t,e){
return t+"|"+e}const Js=new Map;function Fs(t,e){return!Js.has(zs(t,e.id))}function Us(t,e){if(!Fs(e,t))return""
;const n="cap:"+zs(e,t.id),a=yt.open.has(n),s="cap-panel-"+encodeURIComponent(zs(e,t.id));const i=t.fact||t.quote||"留下了一点感受",r=(t.emos||[]).join(" · ")
;return'<div class="cap-row-shell" data-cap-ref="'+_(zs(e,t.id))+'"><div class="cap-row-clip"><article class="cap-row'+(yt.fresh===t.id?" just-saved":"")+'"><button type="button" class="cap-compact" data-act="capExpand" data-ui-open="'+_(n)+'" data-key="'+e+'" data-id="'+_(t.id)+'" aria-expanded="'+a+'" aria-controls="'+s+'"><time class="cap-time">'+F(t.at)+'</time><span class="cap-excerpt"><span class="cap-feeling">'+_(r||"未标情绪")+Tn(t.inten||0)+'</span><span class="cap-first-line">'+_(i.split("\n")[0])+'</span></span><span class="cap-mark">'+(!t.done?'<i class="pending-dot" aria-label="还没理清"></i>':"")+'<span class="fold-chevron" aria-hidden="true">›</span></span></button><div class="fold-grid'+(a?" is-open":"")+'" id="'+s+'" aria-hidden="'+!a+'"><div class="fold-inner"'+(a?"":" inert")+">"+_n(t,e,{
actions:false
})+'<div class="cap-row-actions"><button type="button" class="linkbtn" data-act="editCap" data-key="'+e+'" data-id="'+_(t.id)+'">接着理清</button>'+ca(e,t)+'<button type="button" class="linkbtn cap-delete" data-act="deleteCap" data-key="'+e+'" data-id="'+_(t.id)+'">删除</button></div></div></div></article></div></div>'
}function Ws(t){
return $a("quote","那一刻脑子里的原话，逐字","比如：反正也来不及了","",1)+'<div class="f"><div class="lab">身体的感觉</div>'+Xa("body",I,true)+"</div>"+$a("did","我做了什么","","",1)+$a("wanted","想做但没做的","","",1)+$a("care","它碰到了我在乎的什么","被否定？被打断？被认可？失去掌控？","",1)+'<div class="f"><div class="lab">标记（方便晚上和周复盘找到它）</div>'+Xa("tags",E,true)+"</div>"
}function Ks(){const t=ht.data,e=ht.key!=="new",n=P(),a=e?ht.key.split("|")[0]:mt>n?n:mt,s=!e&&a!==n;const i="capture-form:"+ht.key;let r=e?es("接着理清这一条","补上原话、身体感觉和它碰到了什么。",U(a)):""
;if(!e&&mt>n)r+='<p class="capture-context">明天还没到，随手记会记在今天。</p>';if(s)r+='<p class="capture-context">补记 '+U(a)+" · 记不清的地方可以空着。</p>";r+='<section class="card capture-composer" aria-label="写一条随手记">'
;if(s)r+='<div class="f"><label for="f-time">大概几点</label><input type="time" id="f-time" data-f="time" value="'+_(t.time||"12:00")+'"></div>';r+=$a("fact",s?"那时发生了什么":"刚刚发生了什么","一句话，像摄像机拍到的那样")
;const o=t.emos||[],c=x.slice(6),l=yt.open.has(i+":moods");const d=Xa("emos",c.filter(t=>o.includes(t)),true,"selected-extra").replace(/^<div class="chips">/,"").replace(/<\/div>$/,"")
;let u='<div class="capture-emotion" data-expanded="'+l+'" role="group" aria-label="情绪"><div class="capture-moods"><span class="lab">情绪</span>'+Xa("emos",x.slice(0,6),true).replace(/^<div class="chips">/,"").replace(/<\/div>$/,"")+'<button type="button" class="chip mood-more" data-act="fold" data-ui-open="'+_(i+":moods")+'" aria-expanded="'+l+'" aria-controls="capture-moods-more">更多 <span class="fold-chevron" aria-hidden="true">›</span></button>'+d+'</div><div class="fold-grid'+(l?" is-open":"")+'" id="capture-moods-more" aria-hidden="'+!l+'"><div class="fold-inner"'+(l?"":" inert")+">"+Xa("emos",c,true)+"</div></div></div>"
;u+='<div class="capture-intensity" role="group" aria-label="情绪强度"><span class="lab">强度</span>'+Qa("inten",[[1,"1"],[2,"2"],[3,"3"],[4,"4"],[5,"5"]])+"</div>"
;const p=Fe().slice().sort((t,e)=>(t.no||0)-(e.no||0));if(t.hyp&&!S.hyps[t.hyp])t.hyp=null;if(t.hyp&&!t.hypKind)t.hypKind="sup"
;let f=p.length?'<div class="chips">'+p.map(e=>'<button type="button" class="chip'+(t.hyp===e.id?" on":"")+'" data-act="pick" data-f="hyp" data-v="'+e.id+'">'+Ge(e)+" · "+_(nt(tt(e),16))+"</button>").join("")+"</div>":'<p class="fine">清单里还没有假设，这一项可以空着。</p>'
;if(t.hyp)f+='<div class="lab">这件事对它来说是</div>'+Qa("hypKind",[["sup","支持"],["con","反例"]])+'<p class="fine">存下时会给它记一条强证据。</p>'
;r+='<div class="capture-optionals">'+Bs(i+":feeling","capture-feeling","当时的感受（可选）",u,{open:!!(o.length||t.inten)})+Bs(i+":hyp","capture-hyp","关联一条假设（可选）",f,{open:!!t.hyp
})+Bs(i+":extra","capture-extra","补充原话、身体、在乎的（可选）",Ws(t),{open:e||!!t.more})+"</div>"
;r+='<div class="capture-save"><button type="button" class="btn" data-act="saveCap"'+(yt.capSaving?" disabled":"")+">"+(yt.capSaving?"正在保存…":yt.capSaved?"已存下 ✓":e?"存好":"先存下")+"</button>"+(e?'<button type="button" class="linkbtn cap-delete" data-act="delCap">删掉这条</button>':"")+"</div></section>"
;if(!e&&(+Rs.captureUses||0)<3)r+='<p class="capture-tip">先记事实，理清可以晚点。</p>';if(e)return r
;const m=S.days[a],h=m?(m.caps||[]).filter(t=>Fs(a,t)).slice().sort((t,e)=>(Date.parse(e.at)||0)-(Date.parse(t.at)||0)):[]
;r+='<h2 class="h2 capture-list-title">'+(a===n?"今天":U(a))+" · "+h.length+" 条</h2>"
;r+=h.length?'<div class="capture-list">'+h.slice(0,3).map(t=>Us(t,a)).join("")+(h.length>3?Bs("capture:"+a+":older","capture-older","展开全部（共 "+h.length+" 条）",h.slice(3).map(t=>Us(t,a)).join(""),{
close:"收起（仅显示最近 3 条）",className:"capture-rest"}):"")+"</div>":'<p class="fine">'+(a===n?"今天还没有记。":"这一天没有随手记。")+"</p>";const y=[];if(a===n)for(let t=1;t<=14;t++){const e=z(n,-t),a=S.days[e]
;if(a)(a.caps||[]).filter(t=>!t.done&&Fs(e,t)).forEach(t=>y.push([e,t]))}if(y.length){let t="",e=null
;y.sort((t,e)=>e[0].localeCompare(t[0])||(Date.parse(e[1].at)||0)-(Date.parse(t[1].at)||0)).forEach(([n,a])=>{if(n!==e){if(e)t+="</div>"
;t+='<h3 class="pending-date">'+U(n)+" "+K(n)+'</h3><div class="capture-list">';e=n}t+=Us(a,n)});t+="</div>";r+=Bs("capture:pending","capture-pending","过去 14 天还有 "+y.length+" 条没理清",t,{
className:"capture-pending",close:"收起往日未完成（共 "+y.length+" 条）"})}return r}function Vs(){if(!ht||ht.type!=="capture")return;const t=L("#f-fact");if(!t)return
;const e=getComputedStyle(t),n=parseFloat(e.lineHeight),a=parseFloat(e.paddingTop)+parseFloat(e.paddingBottom)+2;t.style.height="0px"
;t.style.height=Math.min(n*6+a,Math.max(n*2+a,t.scrollHeight+2))+"px";t.style.overflowY=t.scrollHeight>n*6+a?"auto":"hidden"}function Ys(){if(ss()){os();return}const t=L(".capture-save");if(!t)return
;const e=window.visualViewport,n=e?e.height+e.offsetTop:window.innerHeight;if(t.getBoundingClientRect().bottom>n-8)t.scrollIntoView({block:"nearest",behavior:"auto"})}let $s=null,Gs=null
;function Xs(){yt.capSaved=true;clearTimeout($s);clearTimeout(Gs);$s=setTimeout(()=>{yt.capSaved=false;const t=L('[data-act="saveCap"]');if(t&&!yt.capSaving)t.textContent=ht&&ht.key==="new"?"先存下":"存好"
},1200);Gs=setTimeout(()=>{yt.fresh=null;document.querySelectorAll(".just-saved").forEach(t=>t.classList.remove("just-saved"))},1500)}function Qs(){const t=L("#undo-toast");t.hidden=!Js.size&&!qr.undo
;if(qr.undo){L("#undo-text").textContent=qr.undo.label;return}L("#undo-text").textContent=Js.size>1?"待删除 "+Js.size+" 条":"等待删除"}function Zs(t,e){if(!Pd()||Js.has(zs(t,e)))return
;const n=zs(t,e),a=S.days[t];if(!a||!(a.caps||[]).some(t=>t.id===e))return;const s={k:t,id:e,timer:setTimeout(()=>ti(n),5e3)};Js.set(n,s);Bt();document.querySelectorAll("[data-cap-ref]").forEach(t=>{
if(t.dataset.capRef===n){t.classList.add("is-removing");t.inert=true}});if(ht&&ht.type==="capture"&&ht.key===n){ht=null;render()}else setTimeout(()=>{if(Js.has(n))render()},xs()?0:Ss("--t-base"));Qs()
;L("#undo-cap").focus({preventScroll:true})}async function ti(t){const e=Js.get(t);if(!e)return;Js.delete(t);Bt();Qs();const n=G(e.k),a=(n.caps||[]).find(t=>t.id===e.id);try{if(a){const s=ln(e.k,{
id:e.id,hyp:null},a);n.caps=n.caps.filter(t=>t.id!==e.id);await Tr([["days",e.k,n],...s]);delete vt["capture:"+t];Ce()}}catch(t){rt("这次没删成功，请稍后重试。")}render()}function ei(){
Js.forEach(t=>clearTimeout(t.timer));Js.clear();Bt();Qs();render();rt("已撤销删除。");const t=L(".cap-compact");if(t)t.focus({preventScroll:true})}function ni(){
const t=ht.key,e=z(t,6),n=Pe(t),a=ht.data,s=P();const i=Object.keys(S.days).filter(t=>{const e=Re(t,s);return e==="std"||e==="min"}).length
;const r=Object.values(S.hyps).some(t=>(t.history||[]).length)
;let o='<div class="row" style="justify-content:space-between;margin-bottom:6px"><button type="button" class="linkbtn" data-act="weekNav" data-v="-7">‹ 上一周</button><span class="sub mono">'+W(t)+" – "+W(e)+"</span>"+(t<J(s)?'<button type="button" class="linkbtn" data-act="weekNav" data-v="7">下一周 ›</button>':"<span></span>")+"</div>"
;o+='<h1 class="h">周复盘</h1><p class="lede">把几天的记录放在一起，看看哪些事值得再想一想。</p>'+Xn(t);o+='<div class="card"><div class="stage">这周的材料<span class="right">自动汇总</span></div>'
;o+='<div class="grid5">'+"一二三四五六日".split("").map(t=>'<div class="wd">'+t+"</div>").join("")+n.days.map(t=>'<div class="cell '+t.st+(t.k===s?" today":"")+'" title="'+U(t.k)+'"></div>').join("")+"</div>"
;o+='<div class="figs"><span>收尾<b>'+n.rec+"</b>天</span><span>预测<b>"+n.preds+'</b>条</span><span class="redb">落空<b>'+n.misses.length+"</b>条</span><span>随手记<b>"+n.capN+"</b>条</span></div>"
;const c=Object.entries(n.skips);if(c.length)o+='<p class="note">放过的原因：'+c.map(t=>_(t[0])+" ×"+t[1]).join("，")+"</p>";o+="</div>";o+='<h2 class="h2">落空的预测，排在一起看</h2>'
;if(n.misses.length||n.surprises.length){
o+='<ul class="preds">'+n.misses.map(t=>'<li class="pred r-'+t.result+'"><div class="pk"><span class="mono">'+W(t.k)+"</span><span>"+w[t.kind]+(t.src==="late"?" · "+b[t.src]:"")+'</span></div><div class="pt">'+_(t.text)+"</div>"+(t.actual?'<div class="pa">实际：'+_(t.actual)+"</div>":"")+'<span class="pen">'+k[t.result]+"</span></li>").join("")+n.surprises.map(t=>'<li class="pred r-half"><div class="pk"><span class="mono">'+W(t.k)+"</span><span>"+_(t.label||"意外回看 · 弱证据")+'</span></div><div class="pt">'+_(t.text)+"</div></li>").join("")+"</ul>"
}else o+='<p class="fine">这周还没有记下落空的预测。</p>';const l=Object.entries(n.emos).sort((t,e)=>e[1]-t[1])
;if(l.length)o+='<h2 class="h2">随手记里的情绪</h2><div class="chips">'+l.map(t=>'<span class="chip">'+_(t[0])+" ×"+t[1]+"</span>").join("")+"</div>"+(n.intN?'<p class="fine" style="margin-top:6px">平均强度 '+(n.intSum/n.intN).toFixed(1)+" / 5</p>":"")
;if(n.evs.length)o+='<h2 class="h2">这周单独复盘的事 · '+n.evs.length+'</h2><div class="stack">'+n.evs.map(la).join("")+"</div>";if(n.arcs.length){const t=[],e=[],a=[];n.arcs.forEach(n=>{
(n.applied||[]).forEach(a=>{if(a.kind==="new")t.push([n,a]);else if(a.kind==="update")e.push([n,a])});(n.data&&n.data.open_questions||[]).forEach((t,e)=>{
if(!(n.resolvedQ||[]).includes(e))a.push([n,t,e])})});o+='<h2 class="h2">这周的对话存档 · '+n.arcs.length+' 份</h2><div class="card">'
;o+='<div class="lab">新增的假设</div>'+(t.length?'<ul class="qs">'+t.map(([t,e])=>'<li><span class="hno">H'+e.no+"</span><span>"+_(e.text)+' <span class="fine">'+W(t.date)+"</span></span></li>").join("")+"</ul>":'<p class="fine">没有</p>')
;o+='<div class="lab">改写的假设</div>'+(e.length?'<ul class="qs">'+e.map(([t,e])=>'<li><span class="hno">H'+e.no+'</span><span><span class="old">'+_(e.oldText)+"</span><br>"+_(e.text)+' <span class="fine">'+W(t.date)+"</span></span></li>").join("")+"</ul>":'<p class="fine">没有</p>')
;o+='<div class="lab">还没解决的问题</div>'+(a.length?'<ul class="qs">'+a.map(([t,e,n])=>'<li><button type="button" class="qbtn" data-act="qToggle" data-id="'+t.id+'" data-v="'+n+'" aria-pressed="false" aria-label="标为已解决">✓</button><span>'+_(e)+' <span class="fine">'+W(t.date)+"</span></span></li>").join("")+"</ul>":'<p class="fine">这周的存档里没有待解的问题，或者都已经标为解决。</p>')
;o+="</div>"}o+='<h2 class="h2">这周的假设</h2><p class="muted">新增 '+n.newHyps.length+" 条 · 支持 +"+n.sup+' · <span style="color:var(--red)">反例 +'+n.con+"</span> · 改写 "+n.revised.length+" 条</p>"
;if(i>=14&&!r)o+='<p class="warn" style="margin-top:6px">最近两周没有改写过假设。有想法的话，可以再读读原来的记录。</p>';if(n.heavy>=3)o+='<p class="warn" style="margin-top:6px">这周有 '+n.heavy+" 次写完觉得更沉了。累了可以先收起这一页。</p>"
;o+='<h2 class="h2">写下来</h2><div class="card">';o+=$a("dir","同一方向的预测错误","比如：总是高估自己早上的执行力","把上面的落空排在一起：是不是总在高估或低估自己的某一方面？")
;o+='<div class="f"><div class="lab">我说我最在乎的三件事</div>'+Ga("said.0","1")+Ga("said.1","2")+Ga("said.2","3")+"</div>"
;o+='<div class="f"><div class="lab">这周时间实际去的三件事</div>'+Ga("did.0","1")+Ga("did.1","2")+Ga("did.2","3")+'<div class="hint">两边不一致不一定是坏事，也可能说明「说的」那份该改了。</div></div>'
;o+='<div class="f"><div class="lab">被动摇的旧印象</div><div class="pair"><span>以前我以为自己</span>'+Ga("was","")+"<span>这周看到</span>"+Ga("saw","")+"</div></div>";o+='<p class="fine">有新发现的话，也可以到「假设」里补充证据。</p>'
;o+='<div class="row"><button type="button" class="btn" data-act="saveWeek">存下周复盘</button>'+(S.weeks[t]?'<span class="fine">已存过，可以改了再存</span>':"")+"</div></div>";return o}function si(t,e){
if(e&&e.op!=="none"&&e.line)return'<div class="hyp">'+_(e.text||"已保存假设")+'</div><p class="fine">这里保留当时写下的假设。可在「假设」里查看最新内容。</p>';const n=Fe()
;let a=Qa("D.op",[["new","新假设"],["old","给已有的一条记证据"],["none","没看出新东西"]]);if(t.D.op==="new"){
a+='<div class="pair"><span>在</span>'+Ga("D.sit","什么情况下","hyp")+"<span>我可能会</span>"+Ga("D.rea","怎样","hyp")+'</div><div class="warn" id="w-hyp">'+ts((t.D.sit||"")+(t.D.rea||""))+"</div>"
;a+=$a("D.ev","证据","当时看到或听到的事","",1)+rn()}else if(t.D.op==="old"){
if(!n.length)a+='<p class="fine">清单还是空的，先写一条新假设。</p>';else a+='<div class="chips">'+n.map(e=>'<button type="button" class="chip'+(t.D.hid===e.id?" on":"")+'" data-act="pick" data-f="D.hid" data-v="'+e.id+'">'+Ge(e)+" · "+_(tt(e))+"</button>").join("")+'</div><div class="lab">这件事对它来说是</div>'+Qa("D.kind",[["sup","支持"],["con","反例"]])+$a("D.ev","证据","一句话","",1)+rn()
}return a}function ii(){
return'<section class="review-next" aria-labelledby="next-time"><h2 id="next-time">下一次 <small>可选</small></h2>'+$a("nextIf","如果","再遇到什么情况？","",1)+$a("nextThen","我就","想试着做的一件小事","",2)+'<button class="review-remind" type="button" data-act="remind"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="M6 4q0-1 1-1h10q1 0 1 1v17l-6-4-6 4Z"/></svg>下次提醒我<span aria-hidden="true">›</span></button>'+'<p class="fine">先保存复盘，再预览出行清单。确认加入后才会提醒。</p></section>'
}function ri(){return'<details class="review-fold"'+yi("after:"+ht.type+":"+ht.key,!!ht.data.after)+"><summary>写完的感受</summary>"+ps()+"</details>"}function oi(t){if(!t?.evening)return""
;return yt.deleteReview===ht.key?'<section class="review-delete"><p>确定删除当天复盘？原文无法恢复。随手记、预测结果、已存假设及检查动作会保留，设计中将无法查看原文。</p><button class="btn red sm" type="button" data-act="deleteDayReview">确认删除</button> <button class="linkbtn" type="button" data-act="cancelDeleteDay">取消</button></section>':'<button class="linkbtn" type="button" data-act="askDeleteDay">删除当天复盘</button>'
}function ci(){const t=ht.data,e=P(),n=S.events[ht.key],a=!!n;const s=t.capRef&&Ye(t.capRef)
;let i='<header class="review-title"><p>'+_(U(t.date||e))+" · "+K(t.date||e)+(s?"　来自 "+_(F(s.c.at))+" 的随手记":"")+"</p><h1>回到那一刻</h1><p>想起多少就写多少，也可以只记一件事。</p></header>"
;i+='<div class="card"><div class="sec">';if(!a&&!t.capRef){const t=[];for(let n=0;n<=2;n++){const a=z(e,-n),s=S.days[a];if(s)(s.caps||[]).forEach(e=>{if(!We(a,e.id))t.push([a,e])})}
t.sort((t,e)=>e[1].at.localeCompare(t[1].at))
;if(t.length)i+='<div class="f"><div class="lab">从随手记里挑一件（可选）</div><div class="chips">'+t.slice(0,6).map(t=>'<button type="button" class="chip" data-act="evCap" data-v="'+t[0]+"|"+t[1].id+'">'+_((t[0]===e?"":W(t[0])+" ")+F(t[1].at)+" "+(t[1].fact||t[1].quote||"").slice(0,16))+"</button>").join("")+"</div></div>"
}const r=(t,e,n,a=false)=>'<details class="review-fold"'+yi("event:"+ht.key+":"+t,a)+"><summary"+(t==="hyp"?' id="review-hypothesis"':"")+">"+e+"</summary>"+n+"</details>"
;i+=$a("facts","发生了什么？","写下眼前发生的事。","",3);i+=$a("quote","当时我在想什么？","还记得那句话吗？","",2);i+=$a("fork","我做了什么选择？","也可以写下没有做的事。","",2)
;i+=r("meta","标题和日期",'<div class="f"><label for="f-title">标题</label>'+Ga("title","留空时取经过的第一句")+'</div><div class="f"><label for="f-date">发生在哪天</label><input type="date" id="f-date" data-f="date" value="'+_(t.date)+'" max="'+e+'"></div>')
;i+=r("feel","当时的感受与在意的事",'<div class="f"><div class="lab">当时的情绪</div>'+Xa("emos",x,true)+'<div class="lab">强度（可选）</div>'+Qa("inten",[[1,"1"],[2,"2"],[3,"3"],[4,"4"],[5,"5"]])+"</div>"+'<div class="f"><div class="lab">身体的感觉</div>'+Xa("body",I,true)+"</div>"+$a("care","有什么是我在乎的？")+$a("friend","如果朋友也遇到这件事，我会怎样看待他？"))
;i+=r("expect","当初的预期与其他选择",$a("expect","事前我以为会怎样？")+$a("gap","实际和预期有何不同？")+$a("alt","当时还有什么别的做法？")+$a("why","没选它的原因是什么？"))
;i+=r("hyp","我可能有怎样的行为规律？",si(t,n?.Dres),!!(t.D.sit||t.D.rea||t.D.hid||n?.Dres?.hid));i+=ii()+ri()
;i+='<div class="row"><button type="button" class="btn" data-act="saveEvent">存下</button>'+(a?t._del?'<span class="warn">删掉后无法恢复。设计将不再显示原文，已存假设和检查动作会保留。</span><button type="button" class="btn sm red" data-act="delEvent">确定删除</button><button type="button" class="btn ghost sm" data-act="delEventNo">算了</button>':'<button type="button" class="btn ghost" data-act="delEventAsk">删掉这次复盘</button>':"")+"</div></div></div>"
;return i}function li(t){const e=nn(t.ev),n={new:"新增",update:"改写",evidence:"加证据"}[t.kind]
;return'<div class="pv-row"><span class="hno">H'+t.no+'</span><div class="pv-b"><div><b>'+n+"</b>"+(t.note?' <span class="fine">'+_(t.note)+"</span>":"")+"</div>"+(t.kind==="update"?'<div class="old">'+_(t.oldText)+"</div>":"")+"<div>"+_(t.text)+"</div>"+'<div class="fine">支持 +'+e.sup+(e.sup?"（强 "+(e.sup-e.supW)+" · 弱 "+e.supW+"）":"")+" · 反例 +"+e.con+(e.con?"（强 "+(e.con-e.conW)+" · 弱 "+e.conW+"）":"")+"</div></div></div>"
}function di(){const t=ht.data;let e=es("导入对话复盘","把 Claude 在对话最后给的那段存档整段粘贴进来。前后带着别的文字、或者包在 ``` 里都没关系。写入之前会先给你看预览。","");if(!t.a){
e+='<div class="card"><div class="f"><label for="f-text">粘贴存档</label><textarea id="f-text" data-f="text" rows="9" class="mono-in" placeholder="{ &quot;format&quot;: &quot;review-archive/v1&quot;, … }">'+_(t.text||"")+"</textarea></div>"
;if(t.err&&t.err.length)e+='<div class="errbox"><b>没法导入，什么都没写入。</b>'+t.err.slice(0,8).map(t=>"<p>"+_(t)+"</p>").join("")+(t.err.length>8?"<p>还有 "+(t.err.length-8)+" 处类似问题。</p>":"")+"</div>"
;e+='<div class="row"><button type="button" class="btn" data-act="impParse">检查并预览</button></div></div>'
;e+='<p class="fine" style="margin-top:12px">还没有存档？在「今天」或「记录」页点「复制给 Claude」，复盘结束时 Claude 会按格式给出这段 JSON。</p>';return e}const n=t.a,a=P(),s=Ke(n.date),i=t.mode&&t.mode!=="add"?S.archives[t.mode]:null
;const r=Cn(n,i),o=n.summary||{},c=n.deep_dive||{};const l=n.date===a?"（今天）":n.date===z(a,-1)?"（昨天）":"";e+='<div class="card pv">'
;e+='<div class="stage">归到哪一天</div><p style="margin:0"><b>'+n.date.slice(0,4)+"年"+U(n.date)+" "+K(n.date)+"</b>"+l+(n.time?' · <span class="mono">'+_(n.time)+"</span>":"")+"</p>";if(s.length){
e+='<div class="lab">这一天已经有 '+s.length+' 份对话存档，这份怎么放？</div><div class="chips">'+s.map(e=>'<button type="button" class="chip'+(t.mode===e.id?" on":"")+'" data-act="impMode" data-v="'+e.id+'">覆盖「'+_(nt(e.data&&e.data.summary&&e.data.summary.headline||"",14))+"」</button>").join("")+'<button type="button" class="chip'+(t.mode==="add"?" on":"")+'" data-act="impMode" data-v="add">另存一条</button></div>'
;e+=t.mode?i?'<p class="fine">覆盖：删掉旧存档，撤回它加的证据、新建的假设和改写，再写入这份。</p>':'<p class="fine">另存一条：两份都保留。同样的证据存两次，也会算两次。</p>':'<p class="warn" style="margin:0">先选「覆盖」还是「另存一条」。</p>'}
e+='<div class="stage">一句话总结</div><p style="margin:0">'+_(o.headline)+"</p>";e+='<div class="stage">假设清单会怎么变</div>';if(!r.items.length&&!r.errors.length)e+='<p class="fine">这份存档没有动假设清单。</p>'
;e+=r.items.map(li).join("");if(r.notes.length)e+='<ul class="arc-pts">'+r.notes.map(t=>"<li>"+_(t)+"</li>").join("")+"</ul>"
;if(r.errors.length)e+='<div class="errbox"><b>没法导入，什么都没写入。</b>'+r.errors.map(t=>"<p>"+_(t)+"</p>").join("")+"</div>"
;const d=["预测对照 "+(n.predictions||[]).length+" 条","深挖经过 "+(c.timeline||[]).length+" 步"+((c.gaps||[]).length?"，记不清 "+c.gaps.length+" 处":"")];if(n.if_then)d.push("一条「如果……我就……」")
;d.push("待解问题 "+(n.open_questions||[]).length+" 个");d.push("Claude 的看法 "+(n.claude_view||[]).length+" 条，不计入证据");d.push(/^https?:\/\//i.test(n.chat_link||"")?"有原对话链接":"没有原对话链接")
;e+='<div class="stage">其他内容</div><ul class="arc-pts">'+d.map(t=>"<li>"+_(t)+"</li>").join("")+"</ul>";const u=String(n.tomorrow_prediction||"").trim()
;if(u)e+='<div class="f"><div class="lab">明天的预测：'+_(u)+'</div><div class="chips"><button type="button" class="chip'+(t.tmr?" on":"")+'" data-act="impTmr" aria-pressed="'+!!t.tmr+'">'+(t.tmr?"✓ ":"")+"同时加到 "+U(z(n.date,1))+" 的预测里</button></div></div>"
;const p=r.errors.length||s.length&&!t.mode
;e+='<div class="row"><button type="button" class="btn" data-act="impCommit"'+(p?" disabled":"")+'>确认写入</button><button type="button" class="btn ghost" data-act="impBack">重新粘贴</button></div></div>'
;return e}function ui(){const t=Object.values(S.hyps),e=yt.hypFilter||"test",n=t=>t.status==="solid"?"solid":"test"
;let a='<div class="hyp-heading"><h1 class="h">自我假设清单</h1><button type="button" class="btn ghost sm" data-act="hypNew">＋ 手动加一条</button></div><p class="hyp-intro">每条都带着证据，是你对自己的当前理解。</p><div class="seg hyp-filter" role="group" aria-label="筛选假设">'+[["test","待验证 "+t.filter(t=>n(t)==="test").length],["solid","较可信 "+t.filter(t=>n(t)==="solid").length],["all","全部"]].map(([t,n])=>'<button type="button" class="'+(e===t?"on":"")+'" data-act="hypFilter" data-v="'+t+'" aria-pressed="'+(e===t)+'">'+n+"</button>").join("")+"</div>"
;if(yt.hypNew)a+='<div class="card hyp-new"><div class="pair"><span>在</span><input type="text" id="hn-sit" value="'+_(yt.hypNew.sit)+'" placeholder="什么情况下"><span>我可能会</span><input type="text" id="hn-rea" value="'+_(yt.hypNew.rea)+'" placeholder="怎样"></div><input type="text" id="hn-ev" value="'+_(yt.hypNew.ev)+'" placeholder="证据（一句话，可选）"><div class="row"><button type="button" class="btn sm" data-act="hypNewSave">加进清单</button><button type="button" class="btn ghost sm" data-act="hypNewCancel">算了</button></div></div>'
;const s=t.filter(t=>e==="all"||n(t)===e).sort((t,e)=>(t.no||0)-(e.no||0))
;if(s.length)a+='<div class="stack hyp-list">'+s.map(pi).join("")+"</div>";else a+='<p class="fine">'+(t.length?"这里还没有"+(e==="solid"?"较可信":"待验证")+"的假设。":"还没有假设。从一件具体的事开始，慢慢积累证据。")+"</p>"
;if(yt.designBack)a='<a class="linkbtn" href="'+_(yt.designBack)+'">‹ 返回设计</a>'+a
;if(!t.length)a+='<div class="hyp example"><div class="hmeta"><span class="st test">示例</span></div><div class="hs"><span class="pre">在</span>计划被临时打乱后<span class="pre">时，</span><br><span class="pre">我可能会</span>放弃当天剩下的全部计划</div><p class="fine">复盘里留下的假设，也会出现在这里。</p></div>'
;return a}function pi(t){
const e=Be(t,"sup"),n=Be(t,"con"),a=nn(t.ev),s=yt.hypOpen&&yt.hypOpen.id===t.id?yt.hypOpen.act:null,i=t.status==="solid"?"solid":"test",r=t.history||[],o=(t.ev||[]).slice().sort((t,e)=>String(t.date||"").localeCompare(String(e.date||""))),c=o.slice(-2).reverse()
;let l='<article class="hyp '+i+'" data-hyp-id="'+_(t.id)+'"><div class="hmeta"><span class="hno">'+Ge(t)+'</span><span class="st '+i+'">'+(i==="solid"?"较可信":"待验证")+"</span><span>首次 "+U(t.created)+"</span></div>"+Rn(t)+Nl(t)+od("hyp",t)
;l+='<div class="hmeta evidence-counts"><span class="tally">支持 '+Mn(e)+'</span><span aria-hidden="true">｜</span><span class="tally con">反例 '+Mn(n)+"</span>"+(a.supW+a.conW?"<span>其中弱证据 "+(a.supW+a.conW)+"</span>":"")+"</div>"
;if(s&&yt.hypOpen.editVersion&&yt.hypOpen.editVersion!==hn(t))l+='<p class="warn">这份草稿来自更早的版本，请先复制输入，取消草稿后重新核对。</p>';if(s==="evs")l+=pn(t);else if(c.length){
l+='<ul class="evs recent-evidence">'+c.map(sn).join("")+"</ul>"
;if(o.length>2)l+='<details class="all-evidence"'+yi("hyp:"+t.id+":evidence")+"><summary>全部 "+o.length+' 条证据 ›</summary><ul class="evs">'+o.slice().reverse().map(sn).join("")+"</ul></details>"}
if(n>0)l+='<p class="suggest r">有反例了，先缩小条件</p>';else if(i==="test"&&e>=3)l+='<p class="suggest">可以升为较可信</p>'
;l+='<div class="row hyp-primary"><button type="button" class="btn ghost sm" data-act="hypAct" data-id="'+_(t.id)+'" data-v="sup">＋ 支持</button><button type="button" class="btn ghost sm" data-act="hypAct" data-id="'+_(t.id)+'" data-v="con">＋ 反例</button><button type="button" class="icon-button" data-act="hypMenu" data-id="'+_(t.id)+'" aria-label="'+Ge(t)+' 更多操作">⋯</button></div>'
;l+=Ka("hyp",t.id);if(r.length)l+='<details class="hist"'+yi("hyp:"+t.id+":history")+"><summary>改写过 "+r.length+" 次，看旧版本</summary><ol>"+r.slice().reverse().map(t=>{const e=nn(t.ev)
;return'<li><span class="old">'+_(t.text)+'</span><br><span class="fine">'+(t.from?U(t.from):"")+" – "+U(t.to)+" · 支持 "+e.sup+" · 反例 "+e.con+"</span></li>"}).join("")+"</ol></details>"
;if(s==="sup"||s==="con"){const e=yt.hypOpen&&yt.hypOpen.str||"strong"
;l+='<div class="inline"><input type="text" id="hx-note" value="'+_(yt.hypOpen.note)+'" placeholder="'+(s==="sup"?"支持它的事实":"和它对不上的事实")+'（一句话）"><div class="seg">'+[["strong","强 · 当时记下或预测过"],["weak","弱 · 事后回想"]].map(t=>'<button type="button" class="'+(e===t[0]?"on":"")+'" data-act="hypStr" data-v="'+t[0]+'" aria-pressed="'+(e===t[0])+'">'+t[1]+"</button>").join("")+'</div><div class="row"><button type="button" class="btn sm'+(s==="con"?" red":"")+'" data-act="hypEv" data-id="'+t.id+'" data-v="'+s+'">记下'+(s==="con"?"反例":"支持")+'</button><button type="button" class="btn ghost sm" data-act="hypClose">算了</button></div></div>'
}
if(s==="rev")l+='<div class="inline"><div class="lab">改写后的版本（编号不变，旧版存进历史）</div><textarea id="hx-text" rows="3">'+_(yt.hypOpen.text??tt(t))+'</textarea><p class="fine">比如「计划被打乱后会放弃」遇到反例，可能改成「计划被打乱、而且当时已经很累时，会放弃」。条件越精确，你就越了解自己。改写后支持数和反例数从零算起。</p><div class="row"><button type="button" class="btn sm" data-act="hypRevise" data-id="'+t.id+'">改写</button><button type="button" class="btn ghost sm" data-act="hypClose">算了</button></div></div>'
;if(s==="del")l+='<div class="inline"><p class="muted">删掉后找不回来。确定删除这条？</p><div class="row"><button type="button" class="btn sm red" data-act="hypDel" data-id="'+t.id+'">删除</button><button type="button" class="btn ghost sm" data-act="hypClose">算了</button></div></div>'
;return l+"</article>"}function fi(){
return'<section class="card" id="settings-data"><h2 class="stage">我的记录</h2>'+he()+'<p class="fine">新旧文件都可以在「我的记录」检查并另存恢复。保存某一天的 Word，可到「回顾」点选日期后打开「⋯」。</p>'+'<details><summary>旧版数据交换与文字复制</summary><p class="fine">旧版 JSON 含未加密的私人内容，不含草稿和删除状态。完整恢复请使用加密备份。</p>'+'<div class="row"><button type="button" class="btn ghost" data-act="export">导出明文 JSON</button><a class="btn ghost" href="#records">导入文件</a>'+'<button type="button" class="btn ghost" data-act="copyAll">复制全部为文字</button></div></details></section>'
}function mi(t,e){const n=S.days[t]||$(t),a=n.evening;let s="";if(e==="archives")s=Ke(t).map(Pn).join("")
;if(e==="pred"&&(n.preds||[]).length)s=na(n.preds)+'<ul class="preds">'+n.preds.map(e=>Ln(e,t,false)).join("")+"</ul>";if(e==="capture"){
const e=(n.caps||[]).slice().sort((t,e)=>e.at.localeCompare(t.at));s=e.slice(0,3).map(e=>_n(e,t)).join("")
;if(e.length>3)s+=ms("more-capture-older","展开全部（共 "+e.length+" 条）","收起（仅显示最近 3 条）",e.slice(3).map(e=>_n(e,t)).join(""))}if(e==="review"&&a){const e=a.raw||{};const n=[];if(a.mode==="std"){
const A=e.A||{};const t=[A.b0,A.b1,A.b2].filter(Boolean).join(" / ");if(t)n.push(["三块时间",t]);if(A.self)n.push(["主动做的",A.self]);if(e.surprise)n.push(["意外",e.surprise]);const a=e.C||{}
;if(a.fact)n.push(["那一刻",a.fact]);if(a.quote)n.push(["原话",a.quote]);if(a.care)n.push(["在乎的",a.care]);if(a.third)n.push(["第三人称",a.third]);const s=e.E||{};if(s.watch)n.push(["明天留意",s.watch])}else{
if(e.q1)n.push(["不一样的",e.q1]);if(e.q2)n.push(["在乎的",e.q2])}if(e.nextIf||e.nextThen)n.push(["下次","如果"+(e.nextIf||"…")+"，我就"+(e.nextThen||"…")])
;s='<section class="card">'+(n.length?'<dl class="kv">'+n.map(t=>"<dt>"+t[0]+"</dt><dd>"+_(t[1])+"</dd>").join("")+"</dl>":'<p class="muted">这一天的复盘已经收好。</p>')
;if(a.D&&a.D.line)s+='<div class="hyp">'+_(a.D.text||"已保存假设")+"</div>";s+=Ka("day",a.sourceId||t)+"</section>"}if(e==="events")s=Ue(t).map(la).join("")
;if(!s)s='<section class="card"><p class="muted">'+(e==="review"&&n.skip?"这一天，你选择了放过自己。":"这一天还没有"+Vn[e]+"记录。")+"</p></section>";return'<div class="more-content">'+s+"</div>"}function hi(t,e){
yt.disclosureSeen.add(t);if(e)yt.open.add(t);else yt.open.delete(t)}function yi(t,e=false){if(!yt.disclosureSeen.has(t))hi(t,e);return' data-ui-open="'+_(t)+'"'+(yt.open.has(t)?" open":"")}
const vi=["id","data-act","data-key","data-id","data-f","data-v","data-mode","data-type","aria-controls","href"];function gi(t){if(!t||!t.getAttribute)return null
;if(t.tagName==="SUMMARY"&&t.parentElement.dataset.uiOpen)return{tag:"SUMMARY",disclosure:t.parentElement.dataset.uiOpen};const e=vi.filter(e=>t.hasAttribute(e)).map(e=>[e,t.getAttribute(e)])
;return e.length?{tag:t.tagName,attrs:e}:null}function wi(t,e){if(!e)return null
;const n=Array.from(t.querySelectorAll(e.tag)).filter(t=>e.disclosure?t.parentElement.dataset.uiOpen===e.disclosure:e.attrs.every(([e,n])=>t.getAttribute(e)===n))
;const a=n.filter(t=>t.getClientRects().length&&getComputedStyle(t).visibility!=="hidden");return n.length===1?n[0]:a.length===1?a[0]:null}let bi=null;function ki(t){
t.querySelectorAll("details[data-ui-open]").forEach(t=>hi(t.dataset.uiOpen,t.open));const e=t.contains(document.activeElement)?document.activeElement:null;return{focus:gi(e),start:e&&e.selectionStart,
end:e&&e.selectionEnd,direction:e&&e.selectionDirection,x:window.scrollX,y:window.scrollY,
inputs:Array.from(t.querySelectorAll("input:not([data-f]),textarea:not([data-f]),select:not([data-f])")).filter(t=>t.type!=="file"&&t.type!=="password").map(t=>({identity:gi(t),value:t.value,
checked:t.checked}))}}function render(e=false){if(i&&o.signal.aborted)return;if(!dt&&t){L("#view").innerHTML='<p class="muted" role="status">'+(Dt.notice||"正在打开记录本…")+"</p>";return}
if((ai.request&&ft==="ai"||chat.request&&ft==="chat")&&!e)return;ai.texts.clear();const n=L("#view"),a=ki(n),s=n.scrollTop;Ne();const r=["week","memo"].includes(ft)?"more":ft
;document.querySelectorAll(".tabs a").forEach(t=>{const e=t.dataset.r===r;t.classList.toggle("on",e);if(e)t.setAttribute("aria-current","page");else t.removeAttribute("aria-current")})
;if(!ht&&ft==="capture")ht={type:"capture",key:"new",data:vt["capture:new"]?Y(vt["capture:new"]):{fact:"",emos:[],inten:0,quote:"",body:[],did:"",wanted:"",care:"",tags:[],more:false},dirty:false}
;if(!ht&&ft==="week"){const t=yt.weekKey||J(P());const e=S.weeks[t];ht={type:"week",key:t,data:vt["week:"+t]?Y(vt["week:"+t]):e?Y(e):{dir:"",said:["","",""],did:["","",""],was:"",saw:""},dirty:false}}
let c;if(ht){c={morning:ds,evening:us,min:fs,capture:Ks,week:ni,event:ci,import:di}[ht.type]()}else{const t={home:Hd,records:ge.view,design:()=>Ld.view(),plan:Nd.view,tl:uo,memo:_o,pred:Jn,review:Kn,
hyps:ui,more:Qn,settings:Fa,ai:Zc,chat:Zl};c=(t[ft]||Jn)()}const l={route:ft,type:ht?ht.type:"",form:ht,date:ft==="more"?Yn().day||yt.moreDay||yt.moreMonth:mt}
;const d=bi&&bi.route===l.route&&bi.type===l.type;document.dispatchEvent(new CustomEvent("stream20:before-render",{detail:{view:n,route:ft,samePage:d}}));n.dataset.view=ht?ht.type:ft
;n.dataset.writing=String(!!ht&&!(ht.type==="capture"&&ht.key==="new"));_s();n.innerHTML=c
;if(!ht&&ft==="home"&&S.meta.pendingTimer)n.insertAdjacentHTML("afterbegin",'<a class="timer-resume" href="#records">上次计时待确认，点此核对时间 ›</a>');if(ht&&["event","week","min","evening"].includes(ht.type)){
n.scrollTop=d&&bi.form===ht?s:0}La();is();tl();Uc();td();hd();document.body.classList.toggle("memo-writing",!!L("#memo-text"));Ro();if(ft!=="home"&&ft!=="plan")go();Vs()
;const u=L("#review-excerpt"),p=L(".excerpt-toggle");if(u&&p&&!u.classList.contains("expanded"))p.hidden=u.scrollHeight<=u.clientHeight+1;if(d){
if(ft!=="plan"&&ft!=="home"&&ft!=="design"&&ft!=="hyps"&&bi.form===ht&&bi.date===l.date)a.inputs.forEach(t=>{const e=wi(n,t.identity)
;if(e&&e.id!=="pack-place"&&e.id!=="copyArea"&&!e.id.startsWith("vault-")&&!e.id.startsWith("ac-")&&e.type!=="password"&&e.type!=="file"&&!e.id.startsWith("ai-")&&!e.id.startsWith("chat-")&&!e.id.startsWith("memo-")&&!e.hasAttribute("data-chat-hyps")){
e.value=t.value;if(typeof t.checked==="boolean")e.checked=t.checked}});const t=wi(n,a.focus);if(t&&!t.disabled&&t.getClientRects().length){t.focus({preventScroll:true})
;if(typeof a.start==="number"&&t.setSelectionRange)t.setSelectionRange(a.start,a.end,a.direction||"none")}window.scrollTo(a.x,a.y);if(bi.date!==l.date&&l.date){const t=L("#view-status")
;t.textContent=l.date.length===10?"已切换到 "+U(l.date)+" "+K(l.date):"已切换到 "+l.date}}bi=l;document.dispatchEvent(new CustomEvent("stream20:render",{detail:{view:n,route:ft,samePage:d}}))
;if(!d&&!L("#week-shell").hidden)Ms(J(mt));if(!d&&!L("#more-shell").hidden)L("#month-scroller").scrollLeft=L("#month-scroller").clientWidth
;const f=a.focus&&a.focus.attrs&&a.focus.attrs.some(([t,e])=>t==="id"&&e==="copyArea");const m=L("#copyArea");if(m&&(!d||!f)){m.focus();m.select()}}function xi(t){const e=Ue(t)
;if(!S.days[t]&&!e.length)return"";const n=S.days[t]||$(t);const a=["【复盘日 "+t+" "+K(t)+"】"];if(n.preds&&n.preds.length){a.push("预测：")
;n.preds.forEach((t,e)=>a.push(e+1+". ["+w[t.kind]+"｜"+b[t.src]+" "+F(t.at)+"] "+t.text+(t.result?" → "+k[t.result]:"")+(t.actual?"；实际："+t.actual:"")))}else a.push("预测：今天没写。")
;if(n.caps&&n.caps.length){a.push("随手记：")
;n.caps.slice().sort((t,e)=>t.at.localeCompare(e.at)).forEach(t=>a.push("- "+F(t.at)+" ["+((t.emos||[]).join("/")||"未标情绪")+(t.inten?" "+t.inten+"/5":"")+"] "+(t.fact||"")+(t.quote?"；原话：「"+t.quote+"」":"")+(t.body&&t.body.length?"；身体："+t.body.join("、"):"")+(t.did?"；做了："+t.did:"")+(t.wanted?"；想做没做："+t.wanted:"")+(t.care?"；碰到在乎的："+t.care:"")+(t.tags&&t.tags.length?"；标记："+t.tags.join("、"):"")))
}const s=n.evening;if(s&&s.raw){const t=s.raw;if(s.mode==="std"){const A=t.A||{};const e=[A.b0,A.b1,A.b2].filter(Boolean);if(e.length)a.push("时间最多的三块："+e.join(" / "));if(A.self)a.push("主动做的事："+A.self)
;if(t.surprise)a.push("意外回看："+t.surprise);const n=t.C||{}
;if(n.fact||n.quote)a.push("已写的深挖："+[n.fact,n.quote&&"原话「"+n.quote+"」",n.body&&"身体："+n.body,n.did,n.care&&"在乎："+n.care].filter(Boolean).join("；"))}else{if(t.q1)a.push("不一样的一刻："+t.q1)
;if(t.q2)a.push("在乎的："+t.q2)}if(t.nextIf||t.nextThen)a.push("下次：如果"+(t.nextIf||"…")+"，我就"+(t.nextThen||"…"));if(s.D&&s.D.text)a.push("今天的假设："+s.D.text)}e.forEach(t=>a.push(Ji(t)));return a.join("\n")}
function Si(){const t=Fe().slice().sort((t,e)=>(t.no||0)-(e.no||0));const e="当前假设清单（编号固定。改写或加证据用原编号；新增的假设用下一个编号 H"+Ze()+"，再新增就依次往后排）：";if(!t.length)return e+"\n还是空的。";return e+"\n"+t.map(t=>{
const e=nn(t.ev)
;return"- "+Ge(t)+" ["+(t.status==="solid"?"较可信":"待验证")+"｜支持 "+e.sup+(e.supW?"（弱 "+e.supW+"）":"")+"｜反例 "+e.con+(e.conW?"（弱 "+e.conW+"）":"")+((t.history||[]).length?"｜改写过 "+t.history.length+" 次":"")+"] "+tt(t)
}).join("\n")}const Ii="请按 B、C、D 的顺序问我：先对照预测，再挑一个时刻深挖，最后写成一条假设。只问事实，不安慰，不给建议，每次只问一个问题。我开始解释原因或评价自己时，把我拉回「当时发生了什么」。最后帮我把发现写成「在___时，我可能会___」，并指出它和清单里哪一条有关，是支持还是反例。"
;const Ei=`review-archive/v1 格式说明（字段名照抄，值换成这次复盘的内容）：\n{\n  "format": "review-archive/v1",\n  "date": "复盘的是哪一天，YYYY-MM-DD",\n  "time": "对话起止时间，比如 19:11-19:37，不知道就留空",\n  "chat_link": "这次对话的链接，没有就留空字符串",\n  "summary": {\n    "headline": "一句话总结",\n    "points": ["要点 1", "要点 2"]\n  },\n  "predictions": [\n    {"text": "预测原文", "actual": "实际情况", "result": "中 / 没中 / 暂时中"}\n  ],\n  "deep_dive": {\n    "note_time": "深挖的那一刻，比如 18:02",\n    "moment": "那一刻是什么事",\n    "timeline": ["按时间顺序的事实，一条一句"],\n    "gaps": ["记不清或缺失的地方"]\n  },\n  "hypotheses": [\n    {\n      "op": "new（新增）/ update（改写已有的一条）/ evidence（只给已有的一条加证据）",\n      "id": "H 编号。update 和 evidence 用清单里的原编号；new 用清单给出的下一个编号",\n      "text": "在___时，我可能会___（new 和 update 必填；evidence 可以不写）",\n      "support": [{"date": "YYYY-MM-DD，不确定就留空", "text": "支持它的事实", "strength": "强 或 弱（事后回忆的算弱）"}],\n      "counter": [{"date": "", "text": "和它对不上的事实", "strength": "强 或 弱"}],\n      "drafts": ["考虑过但没采用的其他说法"]\n    }\n  ],\n  "if_then": "如果___，我就___",\n  "tomorrow_prediction": "给明天的一条能判对错的预测",\n  "open_questions": ["还没解决的问题"],\n  "claude_view": ["你自己的推测和看法"]\n}\n规则：\n- support 和 counter 只放我亲口说过的事实，不放你的推测。你的推测和看法写进 claude_view，这部分永远不会计入证据。\n- 某个字段没有内容，就给空字符串 "" 或空列表 []，不要删掉字段。\n- 整段必须是合法 JSON：用英文双引号，最后一项后面不加逗号。`
;const Di="复盘结束时，按 review-archive/v1 格式输出一段 JSON 存档，放在代码块里。\n\n"+Ei;function Oi(t){const e=()=>rt("已复制，粘贴给 Claude 就行");const n=()=>{yt.copy=t;render();window.scrollTo(0,0)};try{
const a=navigator.clipboard&&navigator.clipboard.writeText(t);if(a)a.then(e,n);else n()}catch(t){n()}}
const Ai=t=>String(t==null?"":t).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");function ji(t,e){e=e||{}
;const n=(e.b?"<w:b/>":"")+(e.color?'<w:color w:val="'+e.color+'"/>':"")
;return String(t==null?"":t).split("\n").map((t,e)=>"<w:r>"+(n?"<w:rPr>"+n+"</w:rPr>":"")+(e?"<w:br/>":"")+'<w:t xml:space="preserve">'+Ai(t)+"</w:t></w:r>").join("")}
const Ci=(t,e)=>"<w:p>"+(e?'<w:pPr><w:pStyle w:val="'+e+'"/></w:pPr>':"")+t+"</w:p>";const qi=t=>Ci(ji(t),"Heading1"),Mi=t=>Ci(ji(t),"Heading2"),Ti=(t,e)=>Ci(ji(t),e)
;const Ni=(t,e)=>e&&String(e).trim()?Ci(ji(t+"：",{b:true,color:"4D596B"})+ji(String(e).trim())):"";function Li(t,e){if(!e)return"";const n=S.days[t]||$(t);if(e.startsWith("pred:")){
const t=n.preds.find(t=>t.id===e.slice(5));return t?"落空的预测："+t.text:""}if(e.startsWith("cap:")){const t=n.caps.find(t=>t.id===e.slice(4));return t?"随手记 "+F(t.at)+" "+(t.fact||t.quote||""):""}
return e.startsWith("m:")?e.slice(2):""}function _i(t){const e=S.days[t]||$(t),n=e.evening,a=[];a.push(Ti("自我观察本","Small"));a.push(Ti(t.slice(0,4)+"年"+U(t)+" "+K(t),"Title"))
;a.push(Ti(n?n.mode==="std"?"晚上复盘：标准版":n.late?"第二天补记（轻量版）":"晚上复盘：轻量版":e.skip?"这一天放过了，原因："+e.skip.reason:"这一天还没有复盘","Small"));Ke(t).forEach(t=>{a.push.apply(a,Hi(t))});a.push(qi("当天的预测"))
;if(e.preds?.length)a.push(Ti(ia(e.preds),"Small"));if(e.preds?.length)e.preds.forEach((t,e)=>{a.push(Ci(ji(e+1+". ",{b:true})+ji(t.text)+(t.result?ji("　"+k[t.result],{b:true,
color:t.result==="hit"?"2C7150":"B5362B"}):"")));a.push(Ti(w[t.kind]+" · "+b[t.src]+" "+F(t.at)+(t.actual?" · 实际："+t.actual:""),"Small"))});else a.push(Ti("这一天没写预测。","Small"));a.push(qi("随手记"))
;const s=(e.caps||[]).slice().sort((t,e)=>t.at.localeCompare(e.at));if(s.length)s.forEach(t=>{a.push(Mi(F(t.at)+(t.emos&&t.emos.length?"　"+t.emos.join(" · "):"")+(t.inten?"　强度 "+t.inten+"/5":"")))
;if(t.quote)a.push(Ti("「"+t.quote+"」","Quote"));a.push(Ni("发生",t.fact),Ni("身体",(t.body||[]).join("、")),Ni("我做了",t.did),Ni("想做没做",t.wanted),Ni("碰到了我在乎的",t.care),Ni("标记",(t.tags||[]).join("、")))
});else a.push(Ti("这一天没有随手记。","Small"));if(n&&n.raw){const e=n.raw;a.push(qi(n.mode==="std"?"晚上复盘":"轻量版三句"));if(n.mode==="std"){const s=e.A||{},i=e.C||{},r=e.E||{}
;a.push(Mi("A 事实"),Ni("时间最多的三块",[s.b0,s.b1,s.b2].filter(Boolean).join(" / ")),Ni("没人要求、自己主动做的事",s.self));if(e.surprise)a.push(Mi("B 意外回看"),Ti(e.surprise))
;if(i.fact||i.quote||i.body||i.did||i.care||i.third){
a.push(Mi("C 深挖一个时刻"),Ni("选的时刻",Li(t,i.src)),Ni("那一刻",i.fact),Ni("脑子里的原话",i.quote),Ni("身体的感觉",i.body),Ni("做了什么，想做没做的",i.did),Ni("碰到了我在乎的",i.care),Ni("第三人称",i.third))}
if(n.D&&n.D.text)a.push(Mi("D 写成一条假设"),Ti(n.D.text));if(r.watch||r.tmr)a.push(Mi("E 明天"),Ni("留意",r.watch),Ni("给明天出的题",r.tmr))}else{a.push(Ni("哪一刻的我，和以为的自己不一样",e.q1),Ni("那一刻在乎的",e.q2))
;if(n.D&&n.D.text)a.push(Ni("假设",n.D.text))}if(e.nextIf||e.nextThen)a.push(Ni("下次","如果"+(e.nextIf||"…")+"，我就"+(e.nextThen||"…")));a.push(Ni("写完的感觉",{light:"轻一点",same:"差不多",heavy:"更沉了"}[n.after]))}
const i=Ue(t);if(i.length){a.push(qi("单件复盘"));i.forEach(t=>{a.push.apply(a,Bi(t,true))})}a.push(qi("当前的自我假设清单"));const r=Fe();if(r.length)r.slice().sort((t,e)=>(t.no||0)-(e.no||0)).forEach(t=>{
a.push(Ti(Ge(t)+"　"+tt(t)),Ti((t.status==="solid"?"较可信":"待验证")+" · 支持 "+Be(t,"sup")+" 次 · 反例 "+Be(t,"con")+" 次","Small"))});else a.push(Ti("清单还是空的。","Small"))
;a.push(Ti("导出于 "+H(new Date)+" "+F((new Date).toISOString()),"Small"))
;return'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+a.filter(Boolean).join("")+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1304" w:bottom="1440" w:left="1304" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>'
}const Ri={light:"轻一点",same:"差不多",heavy:"更沉了"};function Hi(t){const e=t.data||{},n=e.summary||{},a=e.deep_dive||{},s=[],i=t.resolvedQ||[];const r={new:"新增",update:"改写",evidence:"加证据"}
;s.push(qi("对话复盘"+(e.time?"　"+e.time:"")));s.push(Ci(ji(n.headline||"",{b:true})));(n.points||[]).forEach(t=>s.push(Ti("· "+t)));if((t.applied||[]).length){s.push(Mi("假设变化"));t.applied.forEach(t=>{
s.push(Ci(ji("H"+t.no+" "+(r[t.kind]||"")+"　",{b:true,color:"23477A"})+ji(t.text)));if(t.kind==="update")s.push(Ti("原来："+t.oldText,"Small"))
;(t.ev||[]).forEach(t=>s.push(Ti((t.kind==="con"?"反例":"支持")+"（"+(t.str==="weak"?"弱":"强")+"）"+(t.date?" "+t.date:"")+"："+t.note,"Small")))})}const o=e.predictions||[];if(o.length){
s.push(Mi("预测对照"),Ti(ra(o),"Small"));o.forEach((t,e)=>{const n=qn(t.result);s.push(Ci(ji(e+1+". ",{b:true})+ji(t.text)+(t.result?ji("　"+t.result,{b:true,
color:n==="hit"?"2C7150":n==="miss"?"B5362B":"4D596B"}):"")),t.actual?Ti("实际："+t.actual,"Small"):"")})}const c=a.timeline||[],l=a.gaps||[];if(a.moment||c.length||l.length){s.push(Mi("深挖经过"))
;if(a.moment||a.note_time)s.push(Ni(a.note_time||"那一刻",a.moment||""));c.forEach((t,e)=>s.push(Ti(e+1+". "+t)));if(l.length){s.push(Ti("记不清的地方：","Small"));l.forEach(t=>s.push(Ti("· "+t,"Small")))}}
const d=e.open_questions||[];if(e.if_then||e.tomorrow_prediction||d.length){s.push(Mi("接下来"),Ni("如果……我就……",e.if_then),Ni("明天的预测",e.tomorrow_prediction));if(d.length){s.push(Ti("待解问题：","Small"))
;d.forEach((t,e)=>s.push(Ti("· "+t+(i.includes(e)?"（已解决）":""))))}}const u=e.claude_view||[];if(u.length){s.push(Mi("Claude 的看法（不计入证据）"));u.forEach(t=>s.push(Ti("· "+t,"Small")))}
if(/^https?:\/\//i.test(e.chat_link||""))s.push(Ni("原对话",e.chat_link));return s}function Bi(t,e){const n=[],a=(t,a)=>{const s=a.filter(Boolean);if(!s.length)return;if(!e)n.push(Mi(t))
;n.push.apply(n,s)};if(e)n.push(Mi(t.title||"单件复盘"));const s=(t.emos||[]).join("、")+(t.inten?"，强度 "+t.inten+"/5":"")
;a("慢放",[Ni("经过",t.facts),t.quote?Ti("「"+t.quote+"」","Quote"):"",Ni("情绪",s),Ni("身体",(t.body||[]).join("、"))]);a("预期和实际",[Ni("事前以为",t.expect),Ni("实际差在",t.gap)])
;a("岔路口",[Ni("做选择的那一刻",t.fork),Ni("别的做法",t.alt),Ni("没选它的理由",t.why)]);a("它碰到了什么",[Ni("碰到了我在乎的",t.care),Ni("换成好朋友，我会怎么看他",t.friend)])
;a("收获",[Ni("假设",t.Dres&&t.Dres.text),t.nextIf||t.nextThen?Ni("下次","如果"+(t.nextIf||"___")+"，我就"+(t.nextThen||"___")):"",Ni("写完的感觉",Ri[t.after])]);return n}function Pi(t){
return'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+t.filter(Boolean).join("")+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1304" w:bottom="1440" w:left="1304" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>'
}function zi(t){
const e=[Ti("自我观察本 · 单件复盘","Small"),Ti(t.title||"单件复盘","Title"),Ti(t.date.slice(0,4)+"年"+U(t.date)+" "+K(t.date)+" 的事"+(t.created?" · 复盘于 "+U(H(new Date(t.created)))+" "+F(t.created):""),"Small")].concat(Bi(t,false))
;const n=t.Dres&&t.Dres.hid&&S.hyps[t.Dres.hid]
;if(n)e.push(Mi("相关的假设"),Ti(Ge(n)+"　"+tt(n)),Ti((n.status==="solid"?"较可信":n.status==="revised"?"已改写":"待验证")+" · 支持 "+Be(n,"sup")+" 次 · 反例 "+Be(n,"con")+" 次","Small"))
;e.push(Ti("导出于 "+H(new Date)+" "+F((new Date).toISOString()),"Small"));return Pi(e)}function Ji(t){const e=["【单件复盘 "+t.date+" "+K(t.date)+"】"+(t.title||"")];const n=(t,n)=>{
if(n&&String(n).trim())e.push(t+"："+String(n).trim())};n("经过",t.facts);n("原话",t.quote&&"「"+t.quote+"」");n("情绪",(t.emos||[]).join("、")+(t.inten?" "+t.inten+"/5":""));n("身体",(t.body||[]).join("、"))
;n("事前以为（事后回想）",t.expect);n("实际差在",t.gap);n("做选择的那一刻",t.fork);n("别的做法",t.alt);n("没选它的理由",t.why);n("碰到了我在乎的",t.care);n("换成好朋友，我会怎么看他",t.friend);n("假设",t.Dres&&t.Dres.text)
;if(t.nextIf||t.nextThen)n("下次","如果"+(t.nextIf||"___")+"，我就"+(t.nextThen||"___"));return e.join("\n")}
const Fi="这是我单独复盘的一件事。请只问事实，一次一个问题，帮我看清那个岔路口：当时我看到了什么、脑子里说了什么、为什么走了那条路。我开始解释原因或评价自己时，把我拉回「当时发生了什么」。不安慰，不给建议。最后帮我写成「在___时，我可能会___」，并指出它和清单里哪一条有关，是支持还是反例。"
;const Ui='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'+'<w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:eastAsia="Microsoft YaHei" w:cs="Calibri"/><w:sz w:val="22"/><w:szCs w:val="22"/><w:lang w:val="en-US" w:eastAsia="zh-CN"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="100" w:line="312" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>'+'<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>'+'<w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:spacing w:after="120"/></w:pPr><w:rPr><w:b/><w:color w:val="1D2C45"/><w:sz w:val="40"/><w:szCs w:val="40"/></w:rPr></w:style>'+'<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="320" w:after="120"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:color w:val="23477A"/><w:sz w:val="28"/><w:szCs w:val="28"/></w:rPr></w:style>'+'<w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="200" w:after="80"/><w:outlineLvl w:val="1"/></w:pPr><w:rPr><w:b/><w:color w:val="1D2C45"/><w:sz w:val="23"/><w:szCs w:val="23"/></w:rPr></w:style>'+'<w:style w:type="paragraph" w:customStyle="1" w:styleId="Quote"><w:name w:val="Quote Line"/><w:basedOn w:val="Normal"/><w:qFormat/><w:pPr><w:ind w:left="360"/></w:pPr><w:rPr><w:b/><w:color w:val="23477A"/><w:sz w:val="24"/><w:szCs w:val="24"/></w:rPr></w:style>'+'<w:style w:type="paragraph" w:customStyle="1" w:styleId="Small"><w:name w:val="Small Note"/><w:basedOn w:val="Normal"/><w:qFormat/><w:rPr><w:color w:val="7A8494"/><w:sz w:val="19"/><w:szCs w:val="19"/></w:rPr></w:style>'+"</w:styles>"
;const Wi=(()=>{const t=new Uint32Array(256);for(let e=0;e<256;e++){let n=e;for(let t=0;t<8;t++)n=n&1?3988292384^n>>>1:n>>>1;t[e]=n>>>0}return t})();function Ki(t){let e=4294967295
;for(let n=0;n<t.length;n++)e=Wi[(e^t[n])&255]^e>>>8;return(e^4294967295)>>>0}function Vi(t,e){const n=new TextEncoder,a=[],s=[],i=new Date
;const r=(i.getHours()<<11|i.getMinutes()<<5|i.getSeconds()>>1)&65535;const o=(i.getFullYear()-1980<<9|i.getMonth()+1<<5|i.getDate())&65535;let c=0;t.forEach(t=>{
const e=n.encode(t.name),i=n.encode(t.text),l=Ki(i),d=i.length;const u=new DataView(new ArrayBuffer(30));u.setUint32(0,67324752,true);u.setUint16(4,20,true);u.setUint16(6,2048,true)
;u.setUint16(8,0,true);u.setUint16(10,r,true);u.setUint16(12,o,true);u.setUint32(14,l,true);u.setUint32(18,d,true);u.setUint32(22,d,true);u.setUint16(26,e.length,true);u.setUint16(28,0,true)
;a.push(new Uint8Array(u.buffer),e,i);const p=new DataView(new ArrayBuffer(46));p.setUint32(0,33639248,true);p.setUint16(4,20,true);p.setUint16(6,20,true);p.setUint16(8,2048,true)
;p.setUint16(10,0,true);p.setUint16(12,r,true);p.setUint16(14,o,true);p.setUint32(16,l,true);p.setUint32(20,d,true);p.setUint32(24,d,true);p.setUint16(28,e.length,true);p.setUint32(42,c,true)
;s.push(new Uint8Array(p.buffer),e);c+=30+e.length+d});const l=s.reduce((t,e)=>t+e.length,0),d=new DataView(new ArrayBuffer(22));d.setUint32(0,101010256,true);d.setUint16(8,t.length,true)
;d.setUint16(10,t.length,true);d.setUint32(12,l,true);d.setUint32(16,c,true);return new Blob(a.concat(s,[new Uint8Array(d.buffer)]),{type:e})}function Yi(t){
const e="http://schemas.openxmlformats.org/officeDocument/2006/relationships/",n="http://schemas.openxmlformats.org/package/2006/relationships";return Vi([{name:"[Content_Types].xml",
text:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>'
},{name:"_rels/.rels",
text:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="'+n+'"><Relationship Id="rId1" Type="'+e+'officeDocument" Target="word/document.xml"/></Relationships>'},{
name:"word/_rels/document.xml.rels",
text:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="'+n+'"><Relationship Id="rId1" Type="'+e+'styles" Target="styles.xml"/></Relationships>'},{name:"word/document.xml",
text:t},{name:"word/styles.xml",text:Ui}],"application/vnd.openxmlformats-officedocument.wordprocessingml.document")}function $i(t){if(t==="24:00"){return 1440}
if(!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(t)){return NaN}return Number(t.slice(0,2))*60+Number(t.slice(3))}const Gi=t=>R(Math.floor(t/60))+":"+R(t%60)
;const Xi=t=>t>=60?Math.floor(t/60)+" 小时"+(t%60?" "+t%60+" 分":""):t+" 分";const Qi=()=>Intl.DateTimeFormat().resolvedOptions().timeZone;const Zi=new Map;function tr(t,e){if(!e){const e=new Date(t)
;return{date:H(e),clock:F(e)}}let n=Zi.get(e);if(!n){n=new Intl.DateTimeFormat("en-CA",{timeZone:e,hourCycle:"h23",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit"})
;Zi.set(e,n)}const a=Object.fromEntries(n.formatToParts(t).map(t=>[t.type,t.value]));return{date:a.year+"-"+a.month+"-"+a.day,clock:a.hour+":"+a.minute}}function er(t,e,n){if(!n||n===Qi()){
const e=new Date(t);e.setHours(24,0,0,0);return+e}let a=t,s=t+36*36e5;while(s-a>1){const t=Math.floor((a+s)/2);if(tr(t,n).date===e)a=t;else s=t}return s}
const nr=t=>Number.isFinite(Date.parse(t.startISO))&&Number.isFinite(Date.parse(t.endISO));function ar(t){if(nr(t))return Math.max(0,Date.parse(t.endISO)-Date.parse(t.startISO))
;if(Number.isFinite(t.ms))return Math.max(0,t.ms);const e=$i(t.end)-$i(t.start);return Number.isFinite(e)?Math.max(0,e)*6e4:0}function sr(t){if(t<=0)return"0 分钟";if(t<1e3)return"不足 1 秒"
;const e=Math.floor(t/1e3),n=[];const a=Math.floor(e/3600),s=Math.floor(e/60)%60,i=e%60;if(a)n.push(a+" 小时");if(s)n.push(s+" 分钟");if(i)n.push(i+" 秒");return n.join(" ")}function ir(t,e,n=false){
let a=Date.parse(t.startISO);const s=+new Date(e),i=[],r=t.zone||Qi();if(!Number.isFinite(a)||!Number.isFinite(s)||s<=a)return i;while(a<s){const{date:e,clock:o}=tr(a,r);const c=er(a,e,r)
;if(!(c>a))throw Error("无法确认计时日期，原计时已保留。请核对设备时间。");const l=Math.min(c,s);const d={...n?{live:true}:{id:V()},start:o,end:l===c?"24:00":tr(l,r).clock,startISO:new Date(a).toISOString(),
endISO:new Date(l).toISOString(),ms:l-a,zone:r,cat:t.cat,label:t.label||"",src:"timer",...t.actionStep?{actionStep:t.actionStep}:{},...t.planId?{planId:t.planDates?.[e]||t.planId}:{},...t.taskId?{
taskId:t.taskId}:{}};i.push({date:e,row:d});a=l}return i}const rr=t=>ar(t)<6e4&&(t.start===t.end||!t.end);const or=(t,e)=>t.start<e.end&&e.start<t.end;function cr(t){
return $i(t.start)*6e4+(nr(t)?Date.parse(t.startISO)%6e4:t.offsetMs||0)}function lr(t){if(!t.end||t.precision==="cut")return cr(t)+ar(t);return $i(t.end)*6e4+(nr(t)?Date.parse(t.endISO)%6e4:0)}
function dr(t,e,n,a){const s=e-cr(t),i=n-e;const r=Gi(Math.floor(e/6e4)),o=Gi(Math.floor(n/6e4));if(nr(t)){const e=Date.parse(t.startISO)+s;return{...t,id:a,start:r,end:o,
startISO:new Date(e).toISOString(),endISO:new Date(e+i).toISOString(),ms:i}}const c={...t,id:a,start:r,end:o};if(e%6e4||n%6e4||Number.isFinite(t.ms))Object.assign(c,{ms:i,offsetMs:e%6e4,
precision:"cut"});return c}function ur(t,e,n=false){const a=[],s=[e];for(const i of t){if(i.id===e.id)continue;let t=cr(i),r=lr(i),o=cr(e),c=lr(e);if(nr(i)&&nr(e)){
o=t+Date.parse(e.startISO)-Date.parse(i.startISO);c=o+ar(e);r=t+ar(i)}const l=lr(i)-t!==ar(i)||lr(e)-cr(e)!==ar(e);if(l&&!(nr(i)&&nr(e))){
const e=Math.min(t,r),n=Math.max(t,r),a=Math.min(o,c),s=Math.max(o,c);if(e<s&&a<n)throw Error("调钟时段与手动记录重叠，请先核对实际时段，原记录已保留。")}if(!(t<c&&o<r)){s.push(i);continue}if(!n){a.push(i);continue}
if(l&&nr(i)&&nr(e)){const e=(e,n,a)=>{const s=Date.parse(i.startISO)+e-t,o=Date.parse(i.startISO)+n-t;return{...i,id:a,startISO:new Date(s).toISOString(),endISO:new Date(o).toISOString(),ms:o-s,
start:e===t?i.start:tr(s,i.zone).clock,end:n===r?i.end:tr(o,i.zone).clock}};if(t<o)s.push(e(t,o,i.id));if(r>c)s.push(e(c,r,t<o?V():i.id));continue}if(t<o)s.push(dr(i,t,o,i.id))
;if(r>c)s.push(dr(i,c,r,t<o?V():i.id))}if(a.length)return{conflicts:a};return{rows:s.sort((t,e)=>t.start.localeCompare(e.start))}}function pr(t,e,n){if(!t||!e)return null
;return ir(t,n,true).find(t=>t.date===e)?.row||null}function fr(t){const e=[],n=[];let a=0;function s(){for(let t=a;t<e.length;t++)e[t].columns=n.length;a=e.length;n.length=0}
for(const a of[...t].sort((t,e)=>cr(t)-cr(e))){const t=cr(a)/6e4,i=lr(a)/6e4;if(n.every(e=>e<=t))s();let r=n.findIndex(e=>e<=t);if(r<0)r=n.length;n[r]=i;e.push({r:a,lane:r,a:t,b:i})}s();return e}
function mr(t,e,n){const a=[];let s=e;const i=t.map(t=>[Math.floor(cr(t)/6e4),Math.ceil(lr(t)/6e4)]).sort((t,e)=>t[0]-e[0]);for(const[t,e]of i){if(t>=n)break;if(t>s)a.push([s,t]);s=Math.max(s,e,t+1)}
if(s<n)a.push([s,n]);return a}function hr(t,e,n,a){for(const s of a){for(const a of[$i(s.start),$i(s.end)]){if(a<=n)t=Math.max(t,a);else e=Math.min(e,a)}}const s=e-t<=30?t:Math.min(n,e-30);return{
start:Gi(s),end:Gi(Math.min(s+30,e))}}function yr(t,e=1440,n=null,a={},s=null){const i=t.plan||[],r=new Map,o=new Set,c=new Map;const l=new Map(i.map(t=>[t.id,[]]));const d=[],u=[]
;const p=t.date||s?.date||(n?.startISO?tr(Date.parse(n.startISO),n.zone||Qi()).date:"");const f=s?.elapsed??e*6e4;const m=s?.midnight??(p?+new Date(p+"T00:00:00"):0);const h=([t,e],n)=>{const a=[]
;for(const[s,i]of n){if(i<=t)continue;if(s>=e)break;if(s>t)a.push([t,s]);t=Math.max(t,i)}if(e>t)a.push([t,e]);return a};const y=t=>t.reduce((t,[e,n])=>t+n-e,0);const v=(t,e)=>{if(!e.length)return
;t.push(...e);t.sort((t,e)=>t[0]-e[0])};const g=(t,e,n)=>{const a=ar(t);if(!a)return;const s=nr(t),c=cr(t)
;const u=s?Date.parse(t.startISO):Number.isFinite(c)?n?+new Date(n+"T"+t.start)+(t.offsetMs||0):c:NaN;const p=u+a;if(!Number.isFinite(u))return;const f=e?h([u,p],d):[[u,p]];if(e){v(d,f)
;r.set(t.cat,(r.get(t.cat)||0)+y(f))}for(const n of i){if(n.taskId&&t.taskId&&n.taskId!==t.taskId)continue;const a=t.planId===n.id;if(!a&&(!e||t.taskId||t.planId||t.cat!==n.cat))continue;let s=f
;if(!a){const t=u+$i(n.start)*6e4-c,e=u+$i(n.end)*6e4-c;s=f.map(([n,a])=>[Math.max(n,t),Math.min(a,e)]).filter(([t,e])=>t<e)}if(t.live&&s.length)o.add(n.id);const i=l.get(n.id)
;for(const t of s)v(i,h(t,i))}};const w=new Map;let b=0,k=0;function x(t,n){const a=ar(t);if(n){r.set(t.cat,(r.get(t.cat)||0)+a);if($i(t.start)<=e)b+=a}
if(l.has(t.planId))w.set(t.planId,(w.get(t.planId)||0)+a)}for(const e of[...t.tl||[],...t.tlShort||[]]){if(!e.end&&!nr(e))x(e,true);else g(e,true,p)}if(n)g(n,true,p)
;if(i.length)for(const[t,e]of Object.entries(a)){for(const n of e)if(l.has(n.planId)){if(!n.end&&!nr(n))x(n,false);else g(n,false,t)}}for(const[t,e]of r)r.set(t,e/6e4);for(const t of i){
const e=l.get(t.id);c.set(t.id,(y(e)+(w.get(t.id)||0))/6e4);let n=($i(t.end)-$i(t.start))*6e4;for(const t of e){if(!n)break;for(const[e,a]of h(t,u)){const t=Math.min(n,a-e);if(!t)break;v(u,[[e,e+t]])
;n-=t}}k+=Math.min(n,w.get(t.id)||0)}return{categories:r,byPlan:c,activePlans:o,completed:(y(u)+k)/6e4,unrecorded:Math.max(0,y(h([m,m+f],d))-b)/6e4,planned:i.reduce((t,e)=>t+$i(e.end)-$i(e.start),0)}}
const vr=["上课","学习","运动","吃饭","娱乐","社交","休息","睡觉","通勤","杂事"];const gr=["#315747","#496746","#a94c37","#e5a386","#868e83","#b6cfa0","#bacfa6","#57635a","#6f8070","#626c62"];const wr=vr.map((t,e)=>({
id:"c"+e,name:t,color:gr[e]}));const br=()=>Array.isArray(S.meta.tlcats)?S.meta.tlcats:wr;const kr=t=>br().find(e=>e.id===t)||{id:t,name:"已删除的类别",color:"#837e78"};function xr(t){
const e=t.trim().split(/\r?\n/);if(!e.length||e.length>12){return null}const n=[];for(const t of e){const e=/^(\d\d:\d\d)\s*[-–]\s*(\d\d:\d\d)\s+(\S{1,30})(?:\s+(.{1,160}))?$/.exec(t.trim())
;if(!e||!($i(e[1])<$i(e[2]))){return null}n.push({start:e[1],end:e[2],name:e[3],label:e[4]||""})}return n}function Sr(t,e){let n;const a=e=>{const n=t.getBoundingClientRect()
;return e.target===t&&(e.clientX<n.left||e.clientX>=n.right||e.clientY<n.top||e.clientY>=n.bottom)};t.addEventListener("pointerdown",t=>{n=t.isPrimary&&t.button===0&&a(t)?t:null})
;t.addEventListener("pointercancel",()=>n=null);t.addEventListener("touchstart",t=>{if(n&&t.cancelable)t.preventDefault()},{passive:false});function s(t){const s=n;n=null
;if(!s||!a(t)||Math.hypot(t.clientX-s.clientX,t.clientY-s.clientY)>12)return;t.preventDefault();t.stopPropagation();e()}t.addEventListener("pointerup",t=>{
if(t.pointerType==="touch"&&n?.pointerId===t.pointerId)s(t)});t.addEventListener("click",s)}function Ir(t){if(L("#schedule-picker"))return
;const e=t.dataset.schedule==="date",n=t.hasAttribute("data-optional");const a=document.createElement("dialog");a.id="schedule-picker";a.setAttribute("aria-labelledby","schedule-heading")
;const s=(t,e,n="")=>'<button type="button" data-pick="'+t+'" '+n+">"+e+"</button>";const i=t.value;let r=i,o=e?i.slice(0,7):"",c=false,l=false;const d=(i||F(new Date)).split(":")
;a.innerHTML='<header><h2 id="schedule-heading">'+_(t.getAttribute("aria-label"))+"</h2>"+(e?"":s("mode","手动输入",'class="linkbtn"'))+"</header>"+'<div class="pick-content"></div><footer>'+s("cancel","取消",'class="btn ghost"')+(n?s("clear","清除",'class="linkbtn"'):"")+s("ok","确认",'class="btn"')+"</footer>"
;const u=t=>a.querySelector(t),p=u(".pick-content"),f=u("[data-pick=ok]");function m(){const t=B(o+"-01"),e=new Date(t.getFullYear(),t.getMonth()+1,0).getDate()
;p.innerHTML='<div class="pick-month">'+s("prev","‹",'aria-label="上月"'+(o==="1000-01"?" disabled":""))+'<strong aria-live="polite">'+t.getFullYear()+"年"+(t.getMonth()+1)+"月</strong>"+s("next","›",'aria-label="下月"'+(o==="9999-12"?" disabled":""))+"</div>"+'<div class="pick-grid">'+Array.from("一二三四五六日",t=>"<span>"+t+"</span>").join("")+"<i></i>".repeat((t.getDay()+6)%7)+Array.from({
length:e},(t,e)=>{const n=o+"-"+R(e+1);return s("day",e+1,'data-date="'+n+'" aria-label="'+n+" "+K(n)+'" aria-pressed="'+(r===n)+'"')
}).join("")+'</div><div class="pick-caption" aria-live="polite"></div>';h()}function h(){u(".pick-caption").textContent="已选　"+r.slice(0,4)+"年"+U(r)+" "+K(r)}function y(){
const t=d.map((t,e)=>/^\d{2}$/.test(t)&&Number(t)<(e?60:24)?"":e?"分钟应为 00–59":"小时应为 00–23");f.disabled=t.some(Boolean);u(".pick-caption").textContent=t.filter(Boolean).join("，")
;a.querySelectorAll("input").forEach((e,n)=>e.setAttribute("aria-invalid",String(!!t[n])));if(!f.disabled)r=d.join(":");return!f.disabled}let v=0;const g=t=>t===0||t>12;function w(){
const t=Number(d[v]),e=u(".pick-dial");const n=u(".pick-hand");n.style.transform="rotate("+t*(v?6:30)+"deg)";n.style.height=(v?t%5?34:41:g(t)?25.5:41)+"%";n.classList.toggle("fine",!!(v&&t%5))
;u('[data-pick=unit][data-index="'+v+'"]').textContent=d[v];for(const n of e.querySelectorAll("button")){const e=Number(n.dataset.value)===t;n.setAttribute("aria-pressed",String(e))
;n.tabIndex=e||v&&Number(n.dataset.value)===t-t%5?0:-1}y()}function b(){const t=u(".pick-dial")
;for(const t of a.querySelectorAll("[data-pick=unit]"))t.setAttribute("aria-pressed",String(Number(t.dataset.index)===v));t.setAttribute("aria-label",v?"分钟":"小时");t.classList.toggle("minutes",!!v)
;t.innerHTML='<i class="pick-hand"></i>'+Array.from({length:v?60:24},(t,e)=>{const n=e*(v?6:30);if(v&&e%5)return'<i class="pick-tick" style="transform:rotate('+n+'deg)"></i>'
;const a=!v&&g(e),i=a?25.5:41,r=n*Math.PI/180
;return s("number",R(e),'data-value="'+e+'" aria-label="'+R(e)+(v?" 分":" 时")+'" class="'+(a?"inner":"outer")+'" style="left:'+(50+i*Math.sin(r))+"%;top:"+(50-i*Math.cos(r))+'%"')}).join("");w()}
function k(t){let e=null,n=false;function a(e){const a=t.getBoundingClientRect();const s=(e.clientX-a.left)/a.width-.5,i=(e.clientY-a.top)/a.height-.5;const r=Math.hypot(s,i);if(r<.1||!n&&r>.51)return
;const o=v?60:12;let c=Math.round(Math.atan2(s,-i)*o/(2*Math.PI)+o)%o;if(!v){const t=n?g(Number(d[0]))?.35:.315:.3325;if(r<t)c=c?c+12:0;else if(!c)c=12}if(!n||d[v]!==R(c)){n=true;d[v]=R(c);w()}}
t.onpointerdown=s=>{if(!s.isPrimary||s.button!==0||e!==null)return;e=s.pointerId;n=false;t.setPointerCapture(e);a(s)};t.onpointermove=t=>{if(t.pointerId===e)a(t)};t.onpointerup=t=>{
if(t.pointerId!==e)return;a(t);e=null;if(n&&!v){v=1;b()}};t.onlostpointercapture=t.onpointercancel=t=>{if(t.pointerId===e)e=null}}function x(){u("[data-pick=mode]").hidden=l
;u("[data-pick=mode]").textContent=c?"时钟选择":"手动输入";if(n)u("[data-pick=clear]").hidden=l;if(l){p.innerHTML="<p>确认后清除这个时间。</p>"+s("restore","保留时间",'class="linkbtn"');f.disabled=false;return}
p.innerHTML='<div class="pick-pair">'+["小时","分钟"].map((t,e)=>c?'<input aria-label="'+t+'" aria-describedby="pick-help" inputmode="numeric" autocomplete="off" data-index="'+e+'" value="'+_(d[e])+'">':s("unit",d[e],'data-index="'+e+'" aria-label="调整'+t+'"')).join('<span aria-hidden="true">:</span>')+"</div>"+(c?"":'<div class="pick-dial" role="group"></div>')+'<div class="pick-caption" id="pick-help" role="status"></div>'
;if(c){y();const t=u("input");t.focus({preventScroll:true});t.select()}else{k(u(".pick-dial"));b()}}const I=window.visualViewport;function E(){
a.style.setProperty("--visible",(I?.height||innerHeight)+"px");a.style.bottom=Math.max(0,innerHeight-(I?.height||innerHeight)-(I?.offsetTop||0))+"px"
;if(a.contains(document.activeElement)&&document.activeElement.matches("input"))document.activeElement.scrollIntoView({block:"nearest"})}const D=()=>O(false,true);function O(e=false,n=false){
if(!a.isConnected)return;window.removeEventListener("popstate",D);for(const t of["scroll","resize"])I?.removeEventListener(t,E);a.close();a.remove();if(!n&&history.state?.schedulePicker)history.back()
;if(e&&t.isConnected){t.value=l?"":r;t.dispatchEvent(new Event("change",{bubbles:true}))}(t.id==="plan-date"?L("#plan-date"):t)?.focus({preventScroll:true})}Sr(a,O);a.oncancel=t=>{t.preventDefault()
;O()};a.onclose=()=>O();a.onkeydown=t=>{if(!t.target.matches("[data-pick=number],[data-pick=unit]"))return;const e=t.target.dataset.index;const n=e===undefined?v:Number(e),a=n?59:23;const s={
ArrowUp:-1,ArrowLeft:-1,ArrowDown:1,ArrowRight:1}[t.key];if(!s&&!["Home","End"].includes(t.key))return;t.preventDefault();const i=Number(d[n])
;d[n]=R(t.key==="Home"?0:t.key==="End"?a:Math.max(0,Math.min(a,i+s)));if(n!==v){v=n;b()}else w();if(e===undefined)u('.pick-dial [tabindex="0"]').focus({preventScroll:true})};a.oninput=t=>{
d[t.target.dataset.index]=t.target.value;y()};a.onclick=t=>{const n=t.target.closest("[data-pick]");if(!n)return;const{pick:a,date:s,index:i}=n.dataset;switch(a){case"cancel":return O();case"ok":
if(e||l||y())O(true);return;case"prev":case"next":{const t=B(o+"-01");t.setMonth(t.getMonth()+(a==="next"?1:-1));o=H(t).slice(0,7);m();u("[data-pick="+a+"]").focus({preventScroll:true});return}
case"day":u("[aria-pressed=true]")?.setAttribute("aria-pressed","false");n.setAttribute("aria-pressed","true");r=s;h();return;case"unit":v=Number(i);b();return;case"number":if(t.detail)return
;d[v]=R(Number(n.dataset.value));v=1;b();u('.pick-dial [tabindex="0"]').focus({preventScroll:true});return;case"clear":l=true;break;case"restore":l=false;break;case"mode":if(!y()){
u("[aria-invalid=true]")?.focus();return}l=false;c=!c;break}x()};document.body.append(a);history.pushState({schedulePicker:true},"");window.addEventListener("popstate",D)
;for(const t of["scroll","resize"])I?.addEventListener(t,E);E();a.showModal();if(e)m();else x()}document.addEventListener("click",t=>{const e=t.target.closest("[data-schedule]");if(e)Ir(e)})
;document.addEventListener("keydown",t=>{if(t.target.matches("input[data-schedule]")&&["Enter"," "].includes(t.key)){t.preventDefault();Ir(t.target)}});function Er(t,e,n,a=false){
return'<input readonly role="button" inputmode="none" aria-haspopup="dialog" data-schedule="time" '+(a?'data-optional placeholder="选择时间" ':"")+t+' aria-label="'+_(e)+'" value="'+_(n==="24:00"?"00:00":n)+'">'
}const Dr=()=>L("#journal-dialog");const Or=(t,e,n="",a="btn ghost sm")=>'<button type="button" class="'+a+'" data-act="'+t+'" '+n+">"+_(e)+"</button>";const Ar=(t,e)=>"data-"+t+'="'+_(e)+'"'
;const jr=()=>Dr().close();function Cr(t){const e=Dr();e.innerHTML=t;if(!e.open){e.showModal()}}const qr={busy:false,asked:null,undo:null};function Mr(t,e){clearTimeout(qr.undo?.timer);qr.undo={
label:t,run:e,timer:setTimeout(()=>{qr.undo=null;Qs()},1e4)};Qs()}async function Tr(t,e=[],n=[]){if(typeof _d==="function")_d(t);if(typeof oc==="function")({changes:t,check:e}=oc(t,e))
;if(typeof pc==="function")({changes:t,check:e}=pc(t,e));if(lt==="local"&&(typeof jd!=="undefined"&&jd||typeof Cd!=="undefined"&&Cd))throw Error("本地记录已改变或暂时无法读取，请刷新后重试。")
;if(t.some(([t,e])=>t==="meta"&&e==="tlcats")){t=[...t,["meta","tlcatsUpdated",{}]]}const a=new Set(t.map(([t,e])=>JSON.stringify([t,e])));if(a.size!==t.length)throw Error("同一份记录有两处更改，请重新确认。")
;for(const[t,n,a]of e){if(JSON.stringify(S[t][n])!==JSON.stringify(a))throw Error("记录已经改变，请重新确认。")}e=e.filter(([t,e])=>!a.has(JSON.stringify([t,e])))
;const s=Date.now(),i=t.map(([t,e,n])=>[t,e,n===undefined||Array.isArray(n)?n:{...n,_t:s}])
;if(S.meta.pendingTimer&&i.some(([t,e,n])=>t==="meta"&&e==="timer"&&n)&&!i.some(([t,e])=>t==="meta"&&e==="pendingTimer"))throw Error("请先到「我的记录」确认恢复的计时。");const r=i.map(([t,e])=>S[t][e])
;await ue(i,r,e,n);for(const[t,e,n]of i){if(n===undefined)delete S[t][e];else S[t][e]=n}Ae()}const Nr=t=>{if(L("#j-error")){L("#j-error").textContent=t}else{rt(t)}}
;const Lr=t=>[...br(),...t&&!br().some(e=>e.id===t)?[kr(t)]:[]].map(e=>'<option value="'+_(e.id)+'"'+(e.id===t?" selected":"")+">"+_(e.name)+"</option>").join("")
;const _r=t=>/^#[\da-f]{6}$/i.test(kr(t).color)?kr(t).color:"#837e78";function Rr(t){return t?.parts.length===2?Object.fromEntries(t.parts.map(({date:t,row:e})=>[t,e.id])):null}function Hr(t){
if(!t?.planId||t.planDates)return t;let e;for(const n in S.days){for(const a of S.days[n].plan||[]){if(a.id!==t.planId)continue;if(e||!a.spanId||t.taskId&&t.taskId!==a.taskId)return t;e=Ko(n,a)}}
const n=Rr(e);return n?{...t,planDates:n}:t}function Br(t,e){return e&&(t.planId===e||t.planDates&&Object.values(t.planDates).includes(e))}function Pr(t,e,n=new Date){
const a=Hr(S.meta.timer),s=pr(a,e,n),i={};if(t.plan?.length){for(const[t,n]of Object.entries(S.days))if(t!==e&&(n.tl||n.tlShort))i[t]=[...n.tl||[],...n.tlShort||[]];for(const n of t.plan){
if(!n.spanId)continue;const a=Ko(e,n).parts.find(t=>t.date!==e);if(!a)continue;const s=(t,e,a)=>t?.map(t=>t.planId===e&&(!t.taskId||t.taskId===n.taskId)?{...t,planId:a}:t);t={...t,
tl:s(t.tl,a.row.id,n.id),tlShort:s(t.tlShort,a.row.id,n.id)};if(i[a.date])i[a.date]=s(i[a.date],n.id,a.row.id)}if(a?.planId&&t.plan.some(t=>Br(a,t.id))){
for(const{date:t,row:s}of ir(a,n,true))if(t!==e)i[t]=[...i[t]||[],s]}}const r=+new Date(e+"T00:00:00"),o=+new Date(z(e,1)+"T00:00:00");const c=Math.max(0,Math.min(+n,o)-r);const l=yr(t,Gr(e,n),s,i,{
date:e,midnight:r,elapsed:c});const d=[...l.categories].sort((t,e)=>e[1]-t[1]).map(([t,e])=>kr(t).name+" · "+sr(Math.round(e*6e4))+(t===s?.cat?s.end==="24:00"?"（已跨日继续）":"（进行中）":""))
;for(const e of t.tlShort||[])d.push("其中短时投入 · "+e.start+"　"+(e.label||kr(e.cat).name)+" · "+sr(ar(e)));for(const e of t.tl||[])if(zr(e))d.push("其中 "+Jr(e))
;d.push("未记录 · "+sr(Math.round(l.unrecorded*6e4)));return{s:l,lines:d}}function zr(t){return nr(t)?lr(t)-cr(t)-ar(t):0}function Jr(t){const e=zr(t)
;return t.start+"–"+t.end+" "+(t.label||kr(t.cat).name)+(e?"（当地时钟"+(e>0?"前跳":"回拨")+"）":"")+" · 实际 "+sr(ar(t))}function Fr(t){const e=t.taskId&&Uo().find(e=>e.id===t.taskId);if(t.taskId&&!Wo(e)){
const n=typeof Td!=="undefined"&&Td.occupies&&!Td.occupies(t);return(e?.done?"已完成":e?.cancelled?"已取消":"关联已变动")+(n?" · 已释放":"")}const n=t.spanId?Hr(S.meta.timer):S.meta.timer
;return n&&(Br(n,t.id)||n.taskId&&n.taskId===t.taskId)?"计时中":""}function Ur(t,e){const n=e.byPlan.get(t.id)||0,a=$i(t.end)-$i(t.start),s=Fr(t)
;const i=sr(Math.round(n*6e4)),r=n>a?"，超出 "+sr(Math.round((n-a)*6e4)):""
;return"计划 "+t.start+"–"+t.end+" "+kr(t.cat).name+" "+(t.label||"")+" → 实际做了 "+i+"（"+Math.min(100,Math.round(100*n/a))+"%"+r+(s?"，"+s:"")+"）"}function Wr(t,e){const{s:n}=Pr(t,e)
;return[...[...t.tl||[],...t.tlShort||[]].map(t=>Jr(t)),...(t.plan||[]).map(t=>Ur(t,n))].slice(0,120).map(t=>t.slice(0,300))}function Kr(t,e){
if(!e.tl?.length&&!e.tlShort?.length&&!e.plan?.length&&!pr(S.meta.timer,t,new Date)){return""}
return'<a class="card journal-link" href="#tl?date='+t+'"><strong>今天的时间</strong><span>'+_(Pr(e,t).lines.slice(0,3).join("　"))+"</span><b>›</b></a>"}const Vr=1.25;function Yr(t,e,n){
const a=e?'<span class="tl-state">'+_(e.split(" · ")[0])+"</span>":Or("tlFromPlan","开始",n+' aria-label="开始 '+_(t.label||kr(t.cat).name)+'"',"tl-inline")
;const chat=t.src?.type==="chat"&&Cc?'<a class="tl-chat" href="#chat?id='+encodeURIComponent(t.src.chatId)+'">对话 ↗</a>':"";return a+chat}function $r(t){const e=G(mt).plan?.find(e=>e.id===t.dataset.id)
;if(!e)return;const n=Ar("id",e.id)+' data-kind="plan"'
;Cr('<h2 class="tl-title">'+_(e.label||kr(e.cat).name)+"</h2><p>"+_(e.start+"–"+e.end)+"　"+_(kr(e.cat).name)+'</p><div class="row tl-actions">'+Yr(e,Fr(e),n)+Or("tlEdit","编辑",n)+Or("jClose","关闭")+"</div>")
;const a=Dr().querySelector(".tl-chat");if(a)a.addEventListener("click",jr)}function Gr(t,e){const n=H(e);return t<n?1440:t>n?0:$i(F(e))}function Xr(t,e=new Date){const n=Hr(S.meta.timer),a=H(e)
;let s=pr(n,mt,e);if(!s&&n&&Date.parse(n.startISO)<=+e){const t=tr(+e,n.zone);if(t.date===mt)s={...n,live:true,start:t.clock,end:t.clock,startISO:e.toISOString(),endISO:e.toISOString(),ms:0}}
const i=(t.tl||[]).filter(zr);const r=(t.tl||[]).filter(t=>!zr(t)),o=t.plan||[];const c=s&&zr(s);if(s&&!c)r.push(s);const l=s?.end==="24:00"
;const d=l?"当日计入 ":s&&Date.parse(s.startISO)>Date.parse(n.startISO)?"今天已计 ":"已持续 "
;const u=s?'<div class="tl-progress"><div class="tl-live-title"><b>'+(l?"已跨日继续":"正在进行")+"</b> "+_(s.label||kr(s.cat).name)+"</div><small>"+s.start+'–<span class="tl-through">'+s.end+'</span><span class="tl-spent" data-prefix="'+d+'" data-since="'+Date.parse(s.startISO)+'" data-until="'+(s.end==="24:00"?Date.parse(s.endISO):"")+'">'+d+sr(s.ms)+"</span></small></div>":""
;const p=(t.tlShort||[]).reduce((t,e)=>t+ar(e),0);const f=p?'<p class="fine">短时投入合计 '+sr(p)+"，明细见当天小结。</p>":"";const m=i.map(t=>Or("tlEdit",Jr(t),Ar("id",t.id)+' data-kind="tl"',"tl-shift")).join("")
;const h=Gr(mt,e);const y=Vr,v=t=>t*y;function g(t,e){return fr(t).map(({r:t,lane:n,a:a,b:s,columns:i})=>{const r="top:"+v(a)+"px;height:"+(s-a)*y+"px;left:"+n/i*100+"%;width:"+100/i+"%"
;if(t.live)return'<div class="tl-live" style="'+r+'">'+u+"</div>";const o=Ar("id",t.id)+" "+Ar("kind",e);const c=e==="plan",l=c?Fr(t):"";const d=t.label||kr(t.cat).name,p=t.start+"–"+t.end
;const f=c?Yr(t,l,o):"";const m=Or(c?"tlDetails":"tlEdit",d,o+' aria-label="'+_(d+" "+p+" "+l)+'"',"tl-row-main");const h="<time>"+_(p)+"</time>"
;return'<div class="tl-block '+e+'" '+Ar("row",t.id)+' data-hour="'+Math.floor(a/60)+'" style="'+r+";--tint:"+_r(t.cat)+'">'+'<div class="tl-body">'+m+h+"<small>"+sr(ar(t))+"</small>"+f+"</div></div>"
}).join("")}const w=g(o,"plan"),b=g(r,"tl");const k=mr([...r,...t.tlShort||[]],0,h);const x=m||c?"":k.map(([t,e])=>{
const n=Ar("start",Gi(t))+" "+Ar("end",Gi(e))+' data-hour="'+Math.floor(t/60)+'" aria-label="补记 '+Gi(t)+"–"+Gi(e)+' 内的时段" style="top:'+v(t)+"px;height:"+v(e-t)+'px"'
;return Or("tlGap",e-t<24?"":"＋ 补记",n,e-t<24?"tl-gap tl-tiny":"tl-gap")}).join("");let I="";for(let t=0;t<=1440;t+=60){I+='<time style="top:'+v(t)+'px">'+(t===1440?"次日 00:00":Gi(t))+"</time>"}
const E=mt===a?'<div class="tl-now-line" aria-hidden="true" style="top:'+v(h)+'px"></div>':""
;const D='<div class="tl-columns"><span></span><b>计划</b><div><b>实际</b>'+Or("tlNow","回到现在","","linkbtn")+"</div></div>"
;return m+f+(c?u:"")+D+'<div class="tl-chart" style="height:'+v(1440)+'px"><div class="tl-axis">'+I+"</div>"+'<div class="tl-track tl-plans">'+w+'</div><div class="tl-track tl-actual">'+x+b+"</div>"+E+"</div>"
}let Qr,Zr=false;function to(){const t=L(".tl-chart");if(!t)return null;return t.getBoundingClientRect().top-L("#workspace").getBoundingClientRect().top}function eo(){const t=to()
;Qr=t!==null&&t<L("#workspace").clientHeight?t:null}function no(){const t=L(".tl-chart");if(!t)return;const e=L("#day-shell").offsetHeight+L(".tl-columns").offsetHeight+16+60*Vr
;L("#workspace").scrollTop+=to()+$i(F(new Date))*Vr-e}function ao(t){co();if(!L(".tl-chart"))return;const{samePage:e}=t.detail;const n=Zr||!e&&mt===H(new Date);Zr=false;const a=Qr
;requestAnimationFrame(()=>{if(!L(".tl-chart"))return;if(n)no();else if(e&&a!==null)L("#workspace").scrollTop+=to()-a})}function so(){const t=L(".tl-plans");if(!t)return;const e=L(".tl-actual")
;let n=null;e.addEventListener("touchstart",t=>{n=t.touches[0].clientY},{passive:true});e.onpointerdown=t=>{if(t.pointerType!=="touch")n=null};e.onclick=e=>{
const a=e.target.closest(".tl-gap"),s=n??e.clientY;n=null;if(!a)return;const i=a.getBoundingClientRect();if(e.detail&&(s<i.top||s>=i.bottom)){e.stopPropagation();return}
a.dataset.minute=e.detail?Math.floor((s-t.getBoundingClientRect().top)/Vr):$i(a.dataset.start)};let a=null;t.onpointerdown=e=>{
a=e.isPrimary&&e.button===0&&e.target===t?[e.clientX,e.clientY,L("#workspace").scrollTop]:null};t.onpointermove=t=>{if(a&&Math.hypot(t.clientX-a[0],t.clientY-a[1])>8)a=null};t.onpointercancel=()=>{
a=null};t.onclick=e=>{if(e.target!==t||!a||Math.abs(L("#workspace").scrollTop-a[2])>3)return;a=null;const n=e.clientY-t.getBoundingClientRect().top;if(n>=0&&n<1440*Vr)mo("plan",{
start:Gi(Math.min(1439,Math.round(n/Vr)))})}}function io(t){
return Array.from(document.querySelectorAll(".tl-chart .tl-mark,.tl-chart .tl-tiny")).filter(e=>e.dataset.hour===t).sort((t,e)=>t.offsetTop-e.offsetTop)}function ro(t){const e=t.dataset.hour,n=io(e)
;if(!n.length)return;const a=n.map(t=>{if(t.classList.contains("tl-gap")){const{start:e,end:n}=t.dataset
;return'<div class="tl-entry tl-missing">'+Or("tlGap",e+"–"+n+"　补记空档 ›",Ar("start",e)+" "+Ar("end",n),"tl-inline")+"</div>"}const e=t.querySelector(".tl-row-main"),n=t.querySelector("time")
;const a=Array.from(t.querySelectorAll(".tl-inline,.tl-state,.tl-chat"),t=>t.outerHTML).join("")
;return'<div class="tl-entry"><div>'+n.outerHTML+" · "+(t.classList.contains("plan")?"计划":"实际")+e.outerHTML+"</div>"+a+"</div>"});Cr("<h2>"+R(e)+":00 附近的时段</h2>"+a.join("")+Or("jClose","关闭"))
;Dr().querySelector(".tl-row-main,.tl-inline")?.focus({preventScroll:true})}let oo;function co(){oo?.disconnect();const t=L(".tl-board");if(!t)return;so()
;const e=L("#day-shell"),n=t.querySelector(".tl-axis");function a(t){const e=t.clientHeight,n=t.clientWidth;const a=parseFloat(getComputedStyle(t).fontSize);const s=n/a,i=e/a
;const r=t.querySelector(".tl-state");const o=r?Math.max(3,r.textContent.length):2.5;const c=s<o+4.5;const l=t.querySelector(".tl-chat");const d=l&&!c&&i>=9.2&&s>=8
;t.classList.toggle("tl-mark",e<32||i<1.8||s<2.1);t.classList.toggle("tl-compact",c);t.classList.toggle("tl-timespan",i>=4.6&&s>=7.1);t.classList.toggle("tl-long",i>=6.4&&s>=7.1)
;t.classList.toggle("tl-wrap",c?i>=3.1:i>=(d?10.2:7.6));t.classList.toggle("tl-source",!!d);const u=t.firstElementChild;if(u.scrollWidth>n+1||u.scrollHeight>e){
t.classList.remove("tl-source","tl-long","tl-timespan");t.classList.add("tl-compact");if(u.scrollHeight>e)t.classList.remove("tl-wrap")}}function s(){
t.style.setProperty("--tl-head",e.offsetHeight+"px");t.querySelectorAll(".tl-block").forEach(a);const s=new Map;t.querySelectorAll(".tl-mark,.tl-tiny").forEach(t=>{const e=t.dataset.hour
;s.set(e,(s.get(e)||0)+1)});n.querySelectorAll(".tl-near").forEach(t=>{if(!s.has(t.dataset.hour))t.remove()});for(const[t,e]of s){let a=n.querySelector('[data-hour="'+t+'"]');if(!a){
a=document.createElement("button");a.type="button";a.className="tl-near";a.dataset.act="tlHour";a.dataset.hour=t;a.style.top=(Number(t)*60+14)*Vr+"px";n.append(a)}a.textContent=e+"项"
;a.setAttribute("aria-label",R(t)+"点的短时段与空档，共"+e+"项")}}s();oo=new ResizeObserver(s);for(const n of[e,t.querySelector("h2"),t.querySelector(".tl-chart")])oo.observe(n)}function lo(t){
const{s:e,lines:n}=Pr(t,mt)
;return"<h2>当天小结</h2>"+n.map(t=>"<p>"+_(t)+"</p>").join("")+(t.plan||[]).map(t=>"<p>"+_(Ur(t,e))+"</p>").join("")+(t.plan?.length?"<strong>计划 "+Xi(e.planned)+"，按计划完成 "+sr(Math.round(e.completed*6e4))+"</strong>":"")
}function uo(){Eo=H(new Date);Do=Cs();const t=G(mt),e=S.meta.timer
;const n='<section id="tl-now" class="card"><span class="fine">'+(e?"正在做":"当前行动")+"</span><h2>"+(e?_(kr(e.cat).name)+' <small class="tl-elapsed">本次共 '+sr(Math.max(0,Date.now()-Date.parse(e.startISO)))+"</small>":"现在在做什么？")+"</h2>"+(e?"<p>"+_(e.label)+"</p>"+(e.actionStep&&e.actionStep!==e.label?'<p class="fine">这次先做　'+_(e.actionStep)+"</p>":"")+Or("tlStop","结束")+" "+Or("tlRenameTimer","改备注"):"")+"</section>"
;const a=mt===H(new Date)?'<div class="tl-cats">'+br().map(t=>'<div style="--tint:'+_r(t.id)+'">'+Or("tlStart",t.name,Ar("cat",t.id),"tl-cat")+Or("tlStartNote","…",Ar("cat",t.id)+' aria-label="'+_(t.name)+'备注"',"tl-more")+"</div>").join("")+"</div>":""
;return'<div class="tl-page">'+n+a+'<div class="row">'+Or("tlNewPlan","排计划")+(mt<=Eo?Or("tlNew","补记时段"):"")+Or("tlCategories","管理类别","","linkbtn")+'</div><section class="card tl-board"><h2>时间线</h2>'+Xr(t)+'</section><section class="card" id="tl-summary">'+lo(t)+"</section></div>"
}function po(t,e,n){
return"<label>"+e+'<span class="tl-times">'+Or("tlStep","−5",Ar("field",t)+' data-delta="-5"')+Er('id="tl-'+t+'"',t==="start"?"开始时间":"结束时间",n)+Or("tlStep","+5",Ar("field",t)+' data-delta="5"')+"</span></label>"
}function fo(t,e){const n=G(t),a=pr(S.meta.timer,t,e);const s=[...n.tl||[],...n.tlShort||[]];if(a)s.push(a);const i=mr(s,0,Gr(t,e));if(!i.length)return null;const[r,o]=i[i.length-1];return{
start:Gi(Math.max(r,o-30)),end:Gi(o)}}function mo(t,e={}){if(t==="tl"&&!e.start){e=fo(mt,new Date);if(!e)return rt("这一天还没有可补记的完整分钟。")}const n=t==="plan"&&e.id?Ko(mt,e):null;if(n)e=n.parts[0].row
;const a=n?.date||mt,s=e.start||Gi(Math.min(1410,$i(F(new Date)))),i=n?.end||e.end||Gi(Math.min(1440,$i(s)+30))
;const r=t==="plan"?'<label>安排方式<select id="tl-flex"><option value="fixed">固定安排</option><option value="flexible"'+(e.flex===true?" selected":"")+">可以调整</option></select></label>":""
;Cr("<h2>"+(e.id?"编辑":t==="tl"?"补记":"新增")+(t==="tl"?"实际时段":"计划")+'</h2><label>类别<select id="tl-cat">'+Lr(e.cat||br()[0]?.id)+'</select></label><label>备注<input id="tl-label" maxlength="160" value="'+_(e.label||"")+'"></label>'+po("start","开始",s)+po("end","结束（00:00 表示午夜）",i)+r+'<p id="j-error" role="status"></p><div class="row">'+Or("tlSave","保存","","btn")+(e.id?Or("tlDelete","删除"):"")+Or("jClose","取消")+"</div>")
;qr.editor={span:n,date:a,kind:t,row:e}}function ho(){const{date:t,kind:e,row:n}=qr.editor,a=L("#tl-cat").value,s=L("#tl-start").value,i=L("#tl-end").value==="00:00"?"24:00":L("#tl-end").value
;const r=e==="tl"&&nr(n);const o=e==="tl"&&s===n.start&&(i===n.end||i==="24:00"&&n.end==="00:00");if(!a||!Number.isFinite($i(s)+$i(i))||s===i&&!o||s==="00:00"&&i==="24:00"&&e==="plan"&&n.taskId){
return Nr("请填写类别和两个不同的时间。")}const c={...n,id:n.id||V(),cat:a,start:s,end:i,label:L("#tl-label").value.trim(),src:n.src||"manual"};if(e==="plan"){
c.flex=L("#tl-flex")?L("#tl-flex").value==="flexible":n.flex===true;const e=Uo().find(t=>t.id===n.taskId);if(e)return yo([],$o(e,c,true));const a=qr.editor.span?.parts||[]
;if(i<s)c.spanId=n.spanId||V();else delete c.spanId;const r=[];const o=[{...c,end:i<s?"24:00":i}];if(i<s)o.push({...c,id:a[1]?.row.id||V(),start:"00:00"})
;for(let e=0;e<Math.max(o.length,a.length);e++){const n=z(t,e),s=G(n);s.plan=(s.plan||[]).filter(t=>t.id!==a[e]?.row.id);if(o[e])s.plan.push(o[e]);r.push(["days",n,s])}return yo([],r)}if(o){
c.end=n.end;return yo([{date:t,kind:e,row:c}],[])}if(r||n.ms!==undefined){for(const t of["startISO","endISO","ms","zone","offsetMs","precision"])delete c[t];c.src="manual"}if(i<s){return yo([{date:t,
kind:e,row:{...c,end:"24:00"}},{date:z(t,1),kind:e,row:{...c,id:V(),start:"00:00"}}],[])}return yo([{date:t,kind:e,row:c}],[])}async function yo(t,e,n,a=false,s,i=[],r=[]){
const o=t.some(t=>t.kind!=="plan")&&!e.some(([t,e])=>t==="meta"&&e==="timer");if(o){const e=S.meta.timer,n=new Date,a=H(n);const s=$i(F(n))*6e4+n.getSeconds()*1e3+n.getMilliseconds()
;i=[...i,["meta","timer",e]];for(const{date:i,kind:r,row:o}of t){if(r==="plan")continue;const t=nr(o)?Date.parse(o.endISO)>+n:i>a||i===a&&lr(o)>s;if(t){
Nr("实际时段不能包含未来时间。请将结束时间调整到当前时间（"+a+" "+F(n)+"）或更早。");return false}if(!e)continue;const c=pr(e,i,n);if(!c)continue;const l=e.label||kr(e.cat).name;const d=(t,e)=>{
const n=new Date(e),a=n.getSeconds(),s=n.getMilliseconds();return a||s?t+":"+R(a)+(s?"."+String(s).padStart(3,"0"):""):t};const u=i+" "+d(c.start,c.startISO)+"–"+d(c.end,c.endISO);let p;try{
p=ur([c],o).conflicts}catch(t){throw Error("「"+l+"」"+u+"："+t.message)}if(p){Nr("与正在计时的「"+l+"」重叠（"+u+"）。请调整时间，或取消后先处理计时。");return false}}}const c=new Map,l=[];for(const{date:e,kind:n,row:s}of t){
const t=c.get(e)||G(e);c.set(e,t);const i=t[n]||[];if(n==="plan"){t.plan=i.filter(t=>t.id!==s.id).concat(s)}else{const e=(t.tlShort||[]).filter(t=>!t.end&&!nr(t))
;const n=(t.tlShort||[]).filter(t=>t.end||nr(t));const i=ur([...t.tl||[],...n],s,a);if(i.conflicts)l.push(...i.conflicts);else{const n=i.rows.filter(t=>!rr(t));const a=[...e,...i.rows.filter(rr)]
;if(t.tl||n.length)t.tl=n;if(t.tlShort||a.length)t.tlShort=a}}}if(l.length){const a=S.meta.timer;const o=[...e,...[...c.keys()].map(t=>["days",t])].map(([t,e])=>[t,e,S[t][e]]);qr.crop=()=>{
if(e.some(([t,e])=>t==="meta"&&e==="timer")&&a!==S.meta.timer){jr();throw Error("计时已改变，请重新确认。")}if(o.some(([t,e,n])=>S[t][e]!==n)){jr();throw Error("记录已经改变，请重新核对重叠时段。")}return yo(t,e,n,true,s,i,r)}
;Cr("<h2>实际时段重叠</h2><p>"+l.map(t=>_(t.start+"–"+t.end+" "+kr(t.cat).name+" "+t.label)).join("<br>")+'</p><p id="j-error" role="alert"></p>'+Or("tlCrop","裁剪相邻时段","","btn")+" "+Or("jClose","取消"))
;return false}await Tr([...c].map(([t,e])=>["days",t,e]).concat(e),i,r);jr();render(true);s?.();if(xs()){return true}const d=L("#tl-now");if(n&&d){const t=d.getBoundingClientRect();d.animate([{
transform:"translate("+(n.x-t.x)+"px,"+(n.y-t.y)+"px) scale(.35)",opacity:.3},{transform:"none",opacity:1}],{duration:220})}for(const{row:e}of t){
document.querySelector('[data-row="'+CSS.escape(e.id)+'"]')?.animate([{transform:"scaleY(.1)",opacity:0},{transform:"scaleY(1)",opacity:1}],{duration:220})}return true}
function vo(t,e="",n,a,s=new Date,i,r,o=[],c="",l=false){const d=S.meta.timer;if(!Number.isFinite(+s)||d&&!(+s>=Date.parse(d.startISO))){Nr("结束时间早于开始时间或日期异常，请检查设备时钟。原计时已保留。");return false}
if(!d&&!t)return false;let u=null,p;if(t&&n){for(const[t,e]of Object.entries(S.days)){u=e.plan?.find(t=>t.id===n);if(u){p=t;break}}if(!u||u.taskId&&i&&u.taskId!==i)throw Error("时段关联已改变，请重新选择。")
;if(u.taskId)i=u.taskId}const f=t&&i&&Qo(i,o);const m=Hr(d);if(t&&d&&(i&&d.taskId===i||Br(m,n)))return false;if(t&&d&&!l){if(f)return tc(f,false,{rows:o,label:e,afterCommit:r,step:c});qr.switchFree={
current:d,cat:t,label:e,planId:n,origin:a,selected:u}
;Cr("<h2>正在计时</h2><p>"+_(d.label||kr(d.cat).name)+"</p>"+"<p>结束这段计时，开始「"+_(e||kr(t).name)+'」？</p><p id="j-error" role="alert"></p>'+Or("tlSwitchFree","结束计时并切换","","btn")+" "+Or("jClose","继续当前计时"))
;return false}const h=f&&Yo(f);const y=h||u&&Ko(p,u);const v=Rr(y);const g=d?ir(m,s).map(t=>({...t,kind:rr(t.row)?"tlShort":"tl"})):[];const w=t?{cat:t,label:e,startISO:s.toISOString(),zone:Qi(),
...f?{taskId:i,actionStep:c||Zo(f,h)}:{},...v?{planDates:v}:{},...n?{planId:n}:{}}:undefined;const b=(y?.parts||[]).map(({date:t})=>["days",t,S.days[t]])
;return yo(g,[...o,["meta","timer",w]],a,false,r,b)}function go(){const t=S.meta.timer;if(!dt||!t||qr.asked===t.startISO||Date.now()-Date.parse(t.startISO)<=16*36e5||Dr().open){return}
qr.asked=t.startISO;Cr("<h2>还在做「"+_(kr(t.cat).name)+"」吗？</h2>"+Or("tlEndAt","在某个时间结束")+" "+Or("jClose","继续"))}function wo(){
Cr("<h2>管理类别</h2>"+br().map(t=>'<div class="row"><b>'+_(t.name)+"</b>"+Or("tlCategoryEdit","编辑",Ar("cat",t.id),"linkbtn")+"</div>").join("")+Or("tlCategoryEdit","添加类别")+" "+Or("jClose","完成"))}
function bo(t){const e=br().find(e=>e.id===t)
;Cr("<h2>"+(e?"编辑类别":"添加类别")+'</h2><label>名称<input id="tl-name" maxlength="30" value="'+_(e?.name||"")+'"></label><label>颜色<input type="color" id="tl-color" value="'+_r(t)+'"></label><p id="j-error"></p>'+Or("tlCategorySave","保存",Ar("cat",t||""))+" "+(e?Or("tlCategoryDelete","删除",Ar("cat",t)):"")+" "+Or("jClose","取消"))
}function ko(t,e){
Cr("<h2>"+_(kr(t).name)+'</h2><label>备注<input id="tl-note" maxlength="160" value="'+_(e?S.meta.timer.label:"")+'"></label>'+Or(e?"tlNoteSave":"tlNoteStart",e?"保存":"开始",Ar("cat",t))+" "+Or("jClose","取消"))
;L("#tl-note").focus()}const xo={tlDetails:$r,tlHour:ro,tlNow(){const t=H(new Date);if(mt===t)no();else{Zr=true;Os(t)}},jClose:jr,tlCategories:wo,tlCategoryEdit:t=>bo(t.dataset.cat),
async tlCategorySave(t){const e=t.dataset.cat||V(),n=L("#tl-name").value.trim(),a=L("#tl-color").value;if(!n||br().some(t=>t.id!==e&&t.name===n)){return Nr("请填写不重复的类别名称。")}
const s=br().slice(),i=s.findIndex(t=>t.id===e);s.splice(i<0?s.length:i,i<0?0:1,{id:e,name:n,color:a});await Tr([["meta","tlcats",s]]);wo()},async tlCategoryDelete(t){
await Tr([["meta","tlcats",br().filter(e=>e.id!==t.dataset.cat)]]);wo()},tlStart:t=>vo(t.dataset.cat,"",null,t.getBoundingClientRect()),tlStartNote:t=>ko(t.dataset.cat,false),
tlRenameTimer:()=>ko(S.meta.timer.cat,true),async tlNoteSave(){await Tr([["meta","timer",{...S.meta.timer,label:L("#tl-note").value.trim()}]]);jr()},
tlNoteStart:t=>vo(t.dataset.cat,L("#tl-note").value.trim()),tlStop:()=>vo(null),tlEndAt(){
Cr('<h2>在某个时间结束</h2><label>日期<input id="tl-end-day" readonly role="button" data-schedule="date" aria-haspopup="dialog" aria-label="结束日期" value="'+H(new Date)+'"></label><label>时间'+Er('id="tl-end-at"',"结束时间",F(new Date))+'</label><p id="j-error"></p>'+Or("tlEndAtSave","结束")+" "+Or("jClose","继续"))
},tlEndAtSave(){const t=new Date(L("#tl-end-day").value+"T"+L("#tl-end-at").value);if(!Number.isFinite(+t)||t>new Date){return Nr("请选择已经过去的时间。")}return vo(null,"",null,null,t)},
tlEdit:t=>mo(t.dataset.kind,G(mt)[t.dataset.kind].find(e=>e.id===t.dataset.id)),tlNewPlan:()=>mo("plan"),tlNew:()=>mo("tl"),tlGap(t){const e=$i(t.dataset.start),n=$i(t.dataset.end)
;const a=Math.max(e,Math.min(n-1,Number(t.dataset.minute)||e));const s=hr(e,n,a,G(mt).plan||[]);mo("tl",s)},tlFromPlan(t){const e=G(mt).plan?.find(e=>e.id===t.dataset.id)
;if(!e)throw Error("时段已改变，请重新选择。");if(e.taskId)return tc(Qo(e.taskId),false,{label:e.label});return vo(e.cat,e.label,e.id,t.getBoundingClientRect())},tlSwitchFree(){const t=qr.switchFree
;if(!t||t.current!==S.meta.timer)throw Error("原计时已改变，请重新确认。");if(t.selected&&!Object.values(S.days).some(e=>e.plan?.includes(t.selected)))throw Error("时段已改变，请重新选择。")
;return vo(t.cat,t.label,t.planId,t.origin,new Date,null,null,[],"",true)},tlStep(t){const e=L("#tl-"+t.dataset.field),n=t.dataset.field==="end"&&e.value==="00:00"?1440:$i(e.value)
;e.value=Gi(Math.max(0,Math.min(t.dataset.field==="end"?1440:1439,n+Number(t.dataset.delta)))%1440)},tlSave:ho,tlCrop:()=>qr.crop(),async tlDelete(){const{date:t,kind:e,row:n}=qr.editor,a=G(t)
;if(e==="plan"){const a=qr.editor.span.parts.map(t=>({...t,kind:e}));const s=a.map(({date:t,row:e})=>{const n=G(t);n.plan=n.plan.filter(t=>t.id!==e.id);return["days",t,n]});await Tr(s);jr()
;Mr("已删除时段",()=>{const e=n.taskId&&Uo().find(t=>t.id===n.taskId);if(n.taskId&&(!e||Yo(e)||Jo(e.day,n.start)!==t))throw Error("任务已调整，请在计划页面重新关联。");return yo(a,[])});return}
a[e]=a[e].filter(t=>t.id!==n.id);await Tr([["days",t,a]]);jr();Mr("已删除时段",()=>yo([{date:t,kind:e,row:n}],[]))}};function So(t=Date.now()){
const e=S.meta.timer?Math.max(0,Math.floor((t-Date.parse(S.meta.timer.startISO))/1e3)):0;return R(Math.floor(e/3600))+":"+R(Math.floor(e/60)%60)+":"+R(e%60)}let Io=Math.floor(Date.now()/6e4),Eo,Do
;function Oo(t=false){if(document.hidden||!S.meta.timer&&ft!=="tl")return;const e=Math.floor(Date.now()/6e4),n=L(".tl-elapsed"),a=S.meta.timer;if(n&&ft!=="tl"){
if(n.firstChild?.nodeType===3)n.firstChild.nodeValue=So();else n.textContent=So()}if(n&&a&&ft==="tl")n.textContent="本次共 "+sr(Math.max(0,Date.now()-Date.parse(a.startISO)));if(n&&a&&ft==="tl"){
const t=L(".tl-spent");if(t&&!t.dataset.until){const e=Math.max(0,Date.now()-Number(t.dataset.since));t.textContent=t.dataset.prefix+sr(e);const n=L(".tl-live");if(n)n.style.height=e/6e4*Vr+"px"}}
if(!t&&e===Io)return;Io=e;if(ft==="review"&&a&&!ht&&!document.activeElement?.matches("textarea,input")){const t=document.querySelector('.journal-link[href^="#tl?date="] span')
;if(t)t.textContent=Pr(G(mt),mt).lines.slice(0,3).join("　")}if(ft==="tl"&&L(".tl-board")){const t=H(new Date);if(t!==Eo&&!Dr().open){
if(mt===Eo&&!new URLSearchParams(location.hash.split("?")[1]).has("date")){mt=t;Zr=true}render(true);return}if(Do!==Cs()||t!==Eo){Do=Cs();_s()}go();const e=G(mt),n=L(".tl-board")
;const a=document.activeElement;const s=n.contains(a)?a.dataset:null;n.innerHTML="<h2>时间线</h2>"+Xr(e);co();L("#tl-summary").innerHTML=lo(e)
;if(s)Array.from(n.querySelectorAll("[data-act]")).find(t=>t.getClientRects().length&&["act","id","start","kind","hour"].every(e=>t.dataset[e]===s[e]))?.focus({preventScroll:true})}}
setInterval(Oo,1e3);const Ao={doc:null,dirty:false,timer:null,q:"",menu:false,error:""};const jo=t=>"memo:"+t
;const Co=()=>Object.entries(S.meta).filter(([t,e])=>t.startsWith("memo:")&&e&&typeof e.text==="string").map(([,t])=>t);const qo=(t,e)=>String(e.updated).localeCompare(String(t.updated))
;const Mo=t=>t.text.trim().split(/\r?\n/)[0];function To(){const t=Co().sort(qo)
;return'<a class="card journal-link" href="#memo"><strong>备忘录</strong><span>'+t.length+" 条"+(t.length?" · "+_(Mo(t[0])):"")+"</span><b>›</b></a>"}function No(){
const t=Ao.q.trim().toLocaleLowerCase(),e=Co().filter(e=>e.text.toLocaleLowerCase().includes(t)).sort((t,e)=>Number(e.pinned)-Number(t.pinned)||qo(t,e))
;return e.map(t=>'<a class="memo-item" href="#memo?id='+encodeURIComponent(t.id)+'"><strong>'+(t.pinned?"<small>置顶</small> ":"")+_(Mo(t))+"</strong><span>"+_((t.text.trim().split(/\r?\n/)[1]||"").slice(0,90))+"</span><time>"+_(new Date(t.updated).toLocaleString("zh-CN",{
month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit"}))+"</time></a>").join("")||'<p class="fine">'+(t?"没有匹配的备忘。":"还没有备忘。")+"</p>"}function Lo(t){const e=(new Date).toISOString();return{id:t,
text:"",pinned:false,created:e,updated:e,items:[],due:null,remind:null}}function _o(){const t=new URLSearchParams(location.hash.split("?")[1]).get("id");if(!t){
return'<section class="card"><div class="memo-head"><h1>备忘录</h1>'+Or("memoNew","新建")+'</div><input id="memo-search" type="search" aria-label="搜索备忘全文" placeholder="搜索全文" value="'+_(Ao.q)+'"><div id="memo-list">'+No()+"</div></section>"
}if(Ao.doc?.id!==t){Ao.doc=Y(S.meta[jo(t)])||Lo(t);Ao.dirty=false;Ao.error="";Ao.menu=false}const e=Ao.doc
;return'<section class="memo-editor"><header class="memo-head"><a href="#memo">‹ 备忘录</a><a class="home-link" href="#home" aria-label="回到今天">今天</a><span class="fine" id="memo-status">'+_(Ao.error)+"</span>"+Or("memoMenu","⋯",'aria-label="备忘菜单"')+"</header>"+(Ao.menu?'<div class="row memo-menu">'+Or("memoPin",e.pinned?"取消置顶":"置顶")+Or("memoDelete","删除")+"</div>":"")+'<textarea id="memo-text" aria-label="备忘正文" placeholder="第一行写标题">'+_(e.text)+"</textarea></section>"
}function Ro(){const t=L("#memo-text");if(t){t.style.height="auto";t.style.height=Math.max(t.scrollHeight,window.innerHeight*.6)+"px"}}async function Ho(){clearTimeout(Ao.timer);const t=Ao.doc
;if(!t||!Ao.dirty){return}const e=Y(t);Ao.dirty=false;try{if(e.text.trim()){await Tr([["meta",jo(e.id),e]])}else if(S.meta[jo(e.id)]){await Tr([["meta",jo(e.id)]])}
if(t===Ao.doc&&!Ao.dirty&&L("#memo-status")){Ao.error="";L("#memo-status").textContent="";L("#memo-text").dataset.saved="true"}}catch{if(t===Ao.doc){Ao.dirty=true;Ao.error="保存失败，请重试"}
throw Error("备忘保存失败。请保留页面。")}finally{Bt()}}async function Bo(){const t=Y(Ao.doc);clearTimeout(Ao.timer);Ao.dirty=false;if(S.meta[jo(t.id)]){await Tr([["meta",jo(t.id)]])}Bt();Ao.doc=null
;location.hash="#memo";if(t.text.trim()){Mr("已删除备忘",()=>Tr([["meta",jo(t.id),t]]))}}const Po={memoNew(){location.hash="#memo?id="+V()},memoMenu(){Ao.menu=!Ao.menu;render(true)},async memoPin(){
Ao.doc.pinned=!Ao.doc.pinned;Ao.doc.updated=(new Date).toISOString();Ao.dirty=true;Ao.menu=false;await Ho();render(true)},memoDelete:Bo};document.addEventListener("input",t=>{
if(t.target.id==="memo-search"){Ao.q=t.target.value;L("#memo-list").innerHTML=No()}if(t.target.id==="memo-text"){Ao.doc.text=t.target.value;Ao.doc.updated=(new Date).toISOString();Ao.dirty=true;Bt()
;Ao.error="";Ro();L("#memo-status").textContent="";delete t.target.dataset.saved;clearTimeout(Ao.timer);Ao.timer=setTimeout(()=>Ho().catch(t=>rt(t.message)),1e3)}})
;window.addEventListener("pagehide",()=>Ho().catch(t=>rt(t.message)));document.addEventListener("visibilitychange",()=>{if(document.hidden){Ho().catch(t=>rt(t.message))}})
;const zo=()=>(br().find(t=>t.name==="杂事")||br()[0])?.id||"c9";const Jo=(t,e)=>e<"04:00"?z(t,1):t;const Fo=t=>S.days[t]?.plan||[];const Uo=()=>S.meta.planning?.tasks||[]
;const Wo=t=>!!t?.id&&!t.done&&!t.cancelled;function Ko(t,e){const n=[{date:t,row:e}];if(e.spanId){const a=z(t,e.start==="00:00"?-1:1);const s=t=>t.spanId===e.spanId;const[i,r]=Fo(a).filter(s)
;if(i&&!r&&i.id&&i.id!==e.id&&i.taskId===e.taskId&&Fo(t).filter(s).length===1){if(e.start==="00:00"&&i.end==="24:00")n.unshift({date:a,row:i});else if(e.end==="24:00"&&i.start==="00:00")n.push({
date:a,row:i})}}const a=n[0],s=n[n.length-1].row;return{...a.row,date:a.date,end:s.end==="24:00"?"00:00":s.end,minutes:n.reduce((t,{row:e})=>t+$i(e.end)-$i(e.start),0),parts:n}}function Vo(t,e=""){
const n=[];for(const a of[t,z(t,1)]){for(const s of Fo(a)){if(s.taskId&&s.taskId!==e||Jo(t,s.start)!==a)continue;const i=Ko(a,s);if(s.id===i.id)n.push(i)}}
return n.sort((t,e)=>(t.date+t.start).localeCompare(e.date+e.start))}function Yo(t){if(!t?.id)return null;const e=Uo().find(e=>e.id===t.id);for(const n of new Set([t.day,e?.day])){if(!n)continue
;for(const e of[n,z(n,1)]){const n=Fo(e).find(e=>e.taskId===t.id);if(n)return Ko(e,n)}}return null}function $o(t,e,n=false){const a=new Map;function s(t,e,n){const s=a.get(t)||G(t)
;const i=s.plan||[],r=i.findIndex(t=>t.id===e);if(r<0&&!n)return;if(r<0)i.push(n);else if(n)i[r]=n;else i.splice(r,1);s.plan=i;a.set(t,s)}function i(){
return[...a].filter(([t,e])=>JSON.stringify(e.plan)!==JSON.stringify(S.days[t]?.plan)).map(([t,e])=>["days",t,e])}function r(t){for(const{date:e,row:n}of t?.parts||[]){const{taskId:t,...a}=n
;s(e,n.id,n.src==="task"?null:a)}}const o=Yo(t);const c=e===undefined?o:e;if(!c||!c.start&&!c.end&&!c.id){r(o);return i()}if(!t?.id||!et(t.day))throw Error("请确认计划日期。");const l=Vo(t.day,t.id)
;let d=c.id&&c.id!==o?.id?l.find(t=>t.id===c.id):o;if(c.id&&!d)throw Error("该时段已更改，请重新选择。");let u=c.start||"",p=c.end||"";if(!u&&!p&&c.id){u=d.start;p=d.end}if(p==="24:00")p="00:00"
;const f=d?.minutes===1440&&u==="00:00"&&p==="00:00";if(!Number.isFinite($i(u)+$i(p))||u==="24:00"||u===p&&!f)throw Error("请填写两个不同的起止时间，或清空两个时间。");const m=Jo(t.day,u)
;const h=t=>typeof Td==="undefined"||!Td.occupies||Td.occupies(t);const y=Fo(m).some(e=>e.taskId&&e.taskId!==t.id&&h(e)&&e.start===u&&Ko(m,e).end===p);if(y)throw Error("已有其他任务安排在同一时段，请调整时间。")
;const v=l.filter(t=>t.id!==d?.id&&h(t)&&t.date===m&&t.start===u&&t.end===p);if(v.length&&(!d||d.date!==m||d.start!==u||d.end!==p)){const e=v.find(e=>e.label===t.title&&(!c.cat||c.cat===e.cat))
;if(!d&&e)d=e;else throw Error("时序中已有相同时间，请直接关联该时段或调整时间。")}if(o&&o.id!==d?.id)r(o);const g=p!=="00:00"&&p<u;const w=d?.parts||[];const b=w[0]?.row;const k=!b||b.src==="task"
;const x=n?c.label:k&&!b?.editedLabel?t.title:b.label;const I={...b||{src:"task"},id:b?.id||V(),cat:c.cat||b?.cat||zo(),start:u,end:g||p==="00:00"?"24:00":p,label:x||"",taskId:t.id}
;if(typeof c.flex==="boolean")I.flex=c.flex;if(k&&n&&c.label!==b?.label)I.editedLabel=true;if(g)I.spanId=b?.spanId||V();else delete I.spanId;const E=[{date:m,row:I}];if(g)E.push({date:z(m,1),row:{
...I,id:w[1]?.row.id||V(),start:"00:00",end:p}});for(const t of w){if(!E.some(e=>e.date===t.date&&e.row.id===t.row.id))s(t.date,t.row.id,null)}for(const t of E)s(t.date,t.row.id,t.row);const D=i()
;const O=S.meta.timer;if(O?.planId&&!O.taskId&&w.some(({row:t})=>t.id===O.planId)){const e={...O,taskId:t.id};if(g)e.planDates=Object.fromEntries(E.map(t=>[t.date,t.row.id]))
;D.push(["meta","timer",e])}return D}function Go(t,e=new Date){const n=Yo(t),a=S.meta.timer;const s=new Set(n?.parts.map(t=>t.row.id)||[]);const i=e=>e.taskId?e.taskId===t.id:s.has(e.planId)
;const r=!!a&&i(a);let o=0,c=0;for(const t of Object.values(S.days)){for(const e of t.tl||[])if(i(e))o+=ar(e);for(const e of t.tlShort||[])if(i(e))c+=ar(e)}o+=c;const l={planned:n?.minutes||0,
actual:Math.floor(o/6e4),running:r,...c?{shortMs:c}:{},live:r?Math.max(0,Math.floor((+e-Date.parse(a.startISO))/6e4)):0};return Object.defineProperty(l,"elapsedMs",{value:o})}function Xo(t){
return t?.elapsedMs?sr(t.elapsedMs):""}function Qo(t,e=[]){const n=Uo().find(e=>e.id===t);const a=e.find(([t,e])=>t==="meta"&&e==="planning");const s=a?a[2]?.tasks?.find(e=>e.id===t):n
;if(!Wo(s)||n&&!Wo(n))throw Error("这件事已完成、取消或已变动，请先到计划中恢复。");return s}function Zo(t,e){const n=typeof Nd!=="undefined"&&Nd.action?.(t)?.step;const a=typeof sc==="function"&&sc(t.id)?.note
;return n||a||e?.editedLabel&&e.label||t.first||t.title}function tc(t,e=false,n={}){if(!t?.id)return false;if(!Wo(t))throw Error("这件事已经完成或取消，请先恢复任务。");t=Qo(t.id,n.rows);const a=Yo(t),s=S.meta.timer
;if(s&&(s.taskId===t.id||a?.parts.some(t=>t.row.id===s.planId)))return false;if(s&&!e){qr.switchIntent={task:t,options:n,current:s,planning:S.meta.planning,interruptions:S.meta.interruptions,
steps:S.meta.actionSteps,schedule:a?.parts.map(t=>[t.date,S.days[t.date]])}
;Cr("<h2>正在计时</h2><p>"+_(s.label||kr(s.cat).name)+"</p>"+"<p>切换会把这次投入记入时序，任务保持原状态。</p>"+'<p id="j-error" role="alert"></p>'+Or("tlSwitchTask","结束计时并切换",Ar("id",t.id),"btn")+" "+Or("jClose","继续当前计时"))
;return false}const i=n.step||Zo(t,a);return vo(a?.cat||zo(),n.label||t.title,a?.id,null,new Date,t.id,n.afterCommit,n.rows||[],i,e)}xo.tlSwitchTask=t=>{const e=qr.switchIntent
;if(!e||e.task.id!==t.dataset.id)return false
;if(e.current!==S.meta.timer||e.planning!==S.meta.planning||e.interruptions!==S.meta.interruptions||e.steps!==S.meta.actionSteps||e.schedule?.some(([t,e])=>S.days[t]!==e))throw Error("计时或任务已改变，请重新选择。")
;return tc(e.task,true,e.options)};function ec(t){const e=S.meta.timer;if(!e)return false;return vo(null,"",null,null,new Date,null,()=>{if(typeof t==="function")t(e.taskId)})}
const nc=t=>S.meta.interruptions?.byTask?.[t]||[];function ac(t){const e=nc(t);return e[e.length-1]||null}function sc(t){const e=ac(t);return e?.status==="pending"?e:null}function ic(t,e,n){return{
...t,byTask:{...t?.byTask,[e]:n.slice()}}}function rc(t,e,n){return{...t,status:e,closedAt:n,rev:t.rev+1}}function oc(t,e){const n=new Map(t.filter(([t])=>t==="meta").map(([,t,e])=>[t,e]))
;const a=["planning","timer","interruptions"];if(!a.some(t=>n.has(t)))return{changes:t,check:e};e=e.slice();for(const t of a)if(!n.has(t)&&!e.some(([e,n])=>e==="meta"&&n===t)){
e.push(["meta",t,S.meta[t]])}const s=n.has("timer")?n.get("timer"):S.meta.timer;if(s?.taskId&&(n.has("timer")||n.has("planning")))Qo(s.taskId,t);const i=S.meta.interruptions
;if(!i?.byTask||n.has("interruptions"))return{changes:t,check:e};let r=i;const o=(t,e,n)=>{if(!t)return;const a=r.byTask[t],s=a?.[a.length-1];if(s?.status!=="pending")return
;r=ic(r,t,[...a.slice(0,-1),rc(s,e,n)])};if(n.has("planning")){const t=new Map((n.get("planning")?.tasks||[]).map(t=>[t.id,t]));for(const e of Object.keys(i.byTask)){const n=t.get(e)
;if(!n||n.cancelled||n.done)o(e,n?.done?"done":"cancelled",(new Date).toISOString())}}const c=n.get("timer");if(c?.taskId&&(c.startISO!==S.meta.timer?.startISO||c.taskId!==S.meta.timer?.taskId)){
o(c.taskId,"resumed",c.startISO)}if(r!==i)t=[...t,["meta","interruptions",r]];return{changes:t,check:e}}function cc(t,e=false){const n=(new Date).toISOString();if(!Wo(t))throw Error("请先选择一件尚未完成的事。")
;t=Qo(t.id);const a=ac(t.id);if(e&&!a)throw Error("没有可修改的说明。");return{id:V(),taskId:t.id,at:e?a.at:n,edit:!!e,note:e?a.note:"",timerStart:!e&&Go(t).running?S.meta.timer.startISO:"",
previousId:a?.id||"",previousRev:a?.rev||0}}const lc=new Set;async function dc(t,e){if(!t?.id||!t.taskId||typeof t.note!=="string")throw Error("无法读取恢复说明。")
;const{id:n,taskId:a,timerStart:s,edit:i,at:r}=t;if(lc.has(n))return false;const o=nc(a),c=ac(a);if(o.some(t=>t.id===n||t.editId===n)){e?.();return true}const l=Uo().find(t=>t.id===a)
;if(!Wo(l))throw Error("任务已完成或取消，输入仍保留在草稿中。");if((c?.id||"")!==t.previousId||(c?.rev||0)!==t.previousRev)throw Error("上次的说明已改变，请核对后再保存。");const d=t.note.trim(),u=new Date(r),p=new Date
;if(!Number.isFinite(+u)||u>p)throw Error("中断时间不正确，请核对设备时间。");let f;if(i){if(!c)throw Error("上次的说明已改变。");f=[...o.slice(0,-1),{...c,note:d,editedAt:p.toISOString(),editId:n,rev:c.rev+1}]}else{
const t=Go(l).running;if(t?S.meta.timer.startISO!==s:!!s)throw Error("原计时已改变，无法再次停止。请核对时序，输入仍保留在草稿中。");if(s&&+u<Date.parse(s))throw Error("中断时刻不能早于计时开始。");f=o.slice()
;if(c?.status==="pending")f[f.length-1]=rc(c,"replaced",r);f.push({id:n,taskId:a,day:l.day,at:r,note:d,timerStart:s||"",status:"pending",rev:1})}const m=ic(S.meta.interruptions,a,f)
;const h=[["meta","interruptions",m]];lc.add(n);try{if(s&&!i)return await vo(null,"",null,null,u,null,e,h);await Tr(h);e?.();return true}finally{lc.delete(n)}}const uc=(()=>{const t="actionSteps"
;const e=()=>S.meta[t]?.byTask||{};const n=t=>t?[t.id,t.rev,t.editId||"",t.status].join("/"):"";const a=t=>t?.editedLabel?t.label||"":""
;const s=(t,e=ac(t.id))=>JSON.stringify([t.id,t.actionEpoch||"",n(e),a(Yo(t)),t.mini||""]);const i=t=>JSON.stringify([s(t),e()[t.id]?.id||"",t.first||""]);const r=(t,e)=>({source:t,step:e})
;function o(t,{minutes:n=null,mini:i=false}={}){if(!Wo(t))return r("closed","");const o=S.meta.timer,c=Yo(t);const l=o&&(o.taskId?o.taskId===t.id:c?.parts.some(t=>t.row.id===o.planId))
;if(l)return r("running",o.actionStep||o.label||t.title);const d=sc(t.id),u=e()[t.id];if(i&&t.mini&&!d)return r("mini",t.mini);if(u?.step&&u.taskId===t.id&&u.basis===s(t))return r(u.source,u.step)
;if(d?.note)return r("resume",d.note);if(a(c))return r("scheduled",c.label);if(n&&n<=15&&t.mini)return r("mini",t.mini);return t.first?r("first",t.first):r("title",t.title)}function c(n,a){const s={
...e()};if(a)s[n]=a;else delete s[n];return["meta",t,{version:1,byTask:s}]}function l(t,e,n){return{id:V(),taskId:t.id,basis:s(t),step:e,source:n,confirmedAt:(new Date).toISOString()}}
async function d(t,e,n){if(!Wo(t)||i(t)!==n||Go(t).running)throw Error("任务已改变，请返回查看最新进度。");const a=e.trim();if(!a)throw Error("请写下要保留的一步。");const s=[t.day,z(t.day,1)].map(t=>["days",t,S.days[t]])
;await Tr([c(t.id,l(t,a,"chosen"))],s)}function u(a,i){const r=new Map(a.filter(([t])=>t==="meta").map(([,t,e])=>[t,e]));const o=["planning","timer","interruptions",t];if(!o.some(t=>r.has(t)))return{
changes:a,check:i};const c=new Set(i.filter(([t])=>t==="meta").map(([,t])=>t));for(const t of o)if(!c.has(t)&&!r.has(t))i=[...i,["meta",t,S.meta[t]]];if(r.has(t))return{changes:a,check:i}
;const d=r.get("planning")||S.meta.planning;let u;const p=(t,n)=>{u??={...e()};if(n)u[t]=n;else delete u[t]};if(r.has("planning")||r.has("interruptions")){
const t=new Map((d?.tasks||[]).map(t=>[t.id,t]));for(const[a,s]of Object.entries(e())){const e=t.get(a),s=r.get("interruptions")?.byTask?.[a]?.at(-1);if(!Wo(e)||s&&n(s)!==n(ac(a)))p(a,null)}}
const f=r.get("timer");if(f?.taskId&&f.actionStep&&(f.taskId!==S.meta.timer?.taskId||f.startISO!==S.meta.timer?.startISO)){const t=d?.tasks?.find(t=>t.id===f.taskId);if(Wo(t)){
const e=r.get("interruptions")?.byTask?.[t.id]?.at(-1);const n=l(t,f.actionStep,"previous");if(e)n.basis=s(t,e);p(t.id,n)}}if(u)a=[...a,["meta",t,{version:1,byTask:u}]];return{changes:a,check:i}}
return{resolve:o,accept:d,batch:u,draftBasis:i}})();function pc(t,e){return uc.batch(t,e)}function fc(t,e,n){
const a=chat.doc.cards[e],s=Ar("key",e),i=a?.status==="added",r=chat.busy.has(chat.doc.id+":"+e)||n||!!chat.request;const o=chat.edits.get(chat.doc.id+":"+e),c=xr(a?.text||t.text)||[]
;let l='<article class="chat-card" data-card-key="'+_(e)+'"><strong>'+_(Rl(t.date))+" 的时间计划</strong>";if(o!==undefined){
l+='<textarea aria-label="编辑计划行" rows="5" data-chat-edit="'+_(e)+'">'+_(o)+"</textarea>"}else{
l+='<div class="plan-table">'+c.map(t=>"<div><time>"+t.start+"–"+t.end+"</time><span>"+_(t.name+" "+t.label)+"</span></div>").join("")+"</div>"}if(i){
l+='<a class="linkbtn" href="#tl?date='+_(t.date)+'">已加到 '+_(Rl(t.date))+" 的计划 ›</a>"+(Jl(a)?Or("planUndo","撤销",s,"linkbtn"):"")}else{
l+='<div class="row">'+Or("planAdd","加入时间计划",s+(r?" disabled":""),"btn sm")+Or("chatEdit","改一下",s+(r?" disabled":""),"linkbtn")+"</div>"}return l+"</article>"}async function mc(t,e){
if(!Cc||!chat.doc)return;const n=chat.doc,a=$l(t),s=n.id+":"+t;if(!Pd()||!a||a.type!=="plan"||n.cards[t]?.status==="added"||chat.request||chat.busy.has(s)){return}
const i=chat.edits.get(s)??a.text,r=xr(i);if(!r){rt("每行填写「开始-结束 类别 内容」，最多 12 行。");return}const o=G(a.date),c=o.plan||[];if(c.length&&!e){
Cr("<h2>当天已有计划</h2>"+Or("planReplace","替换当天的计划",Ar("key",t))+" "+Or("planAppend","加在后面",Ar("key",t))+" "+Or("jClose","取消"));return}chat.busy.add(s);try{const l=br().slice(),d=[]
;let u=l.find(t=>t.name==="杂事");if(!u&&r.some(t=>!l.some(e=>e.name===t.name))){u={id:V(),name:"杂事",color:gr[9]};l.push(u);d.push(["meta","tlcats",l])}const p=r.map(t=>({id:V(),start:t.start,end:t.end,
cat:(l.find(e=>e.name===t.name)||u).id,label:t.label,src:{type:"chat",chatId:n.id}}));o.plan=(e==="replace"?[]:c).concat(p);const f={status:"added",type:"plan",text:i,ref:{date:a.date,
ids:p.map(t=>t.id)},undoUntil:Date.now()+1e4,...e==="replace"?{replaced:c}:{}};await Kl(n,t,f,[["days",a.date,o],...d],[["meta","tlcats",S.meta.tlcats]]);chat.edits.delete(s);setTimeout(()=>{
if(ft==="chat"){render(true)}},10100);jr()}finally{chat.busy.delete(s);render(true)}}async function hc(t){if(!Cc||!chat.doc)return;const e=chat.doc,n=e.cards[t],a=e.id+":"+t
;if(n?.type!=="plan"||n.status!=="added"||!Jl(n)||chat.busy.has(a)){return}chat.busy.add(a);try{const a=G(n.ref.date),s=(a.plan||[]).filter(t=>!n.ref.ids.includes(t.id));const i=n.replaced||[]
;a.plan=i.filter(t=>!s.some(e=>e.id===t.id)).concat(s);await Kl(e,t,{type:"plan",text:n.text,status:"undone"},[["days",n.ref.date,a]])}finally{chat.busy.delete(a);render(true)}}const yc={
planAdd:t=>mc(t.dataset.key),planAppend:t=>mc(t.dataset.key,"append"),planReplace:t=>mc(t.dataset.key,"replace"),planUndo:t=>hc(t.dataset.key)};const vc=(()=>{
const t=new TextEncoder,e=crypto.subtle,n=t=>crypto.getRandomValues(new Uint8Array(t))
;const a=t=>btoa(String.fromCharCode(...new Uint8Array(t))).replaceAll("+","-").replaceAll("/","_").replaceAll("=","")
;const s=t=>Uint8Array.from(atob(t.replaceAll("-","+").replaceAll("_","/")),t=>t.charCodeAt(0));async function i(n,s,i){const r=await e.importKey("raw",n,"HKDF",false,["deriveBits","deriveKey"])
;const o={name:"HKDF",hash:"SHA-256",salt:t.encode("zwgcb/accounts/v1"),info:t.encode(s)};return i?e.deriveKey(o,r,{name:"AES-GCM",length:256
},false,["encrypt","decrypt"]):a(await e.deriveBits(o,r,256))}const r=6e5;async function o(n,a,r){if(!Number.isInteger(r)||r<1e5||r>2e6)throw Error("账号的密码派生次数无效。")
;const o=await e.importKey("raw",t.encode(n),"PBKDF2",false,["deriveBits"]);const c=performance.now();const l=new Uint8Array(await e.deriveBits({name:"PBKDF2",salt:s(a),hash:"SHA-256",iterations:r
},o,256));const d=Math.round(performance.now()-c);try{return{authKey:await i(l,"login"),kek:await i(l,"password-wrap",true),ms:d}}finally{l.fill(0)}}async function c(t,s){const i=n(12)
;const r=new Uint8Array(await e.encrypt({name:"AES-GCM",iv:i},t,s));return a(new Uint8Array([...i,...r]))}async function l(t,n){const a=s(n);return new Uint8Array(await e.decrypt({name:"AES-GCM",
iv:a.slice(0,12)},t,a.slice(12)))}const d="0123456789ABCDEFGHJKMNPQRSTVWXYZ";async function u(t){let n=0n;for(const e of t)n=n<<8n|BigInt(e);let a="";for(let t=0;t<26;t++){a=d[Number(n&31n)]+a;n>>=5n}
const s=new Uint8Array(await e.digest("SHA-256",t)),i=s[0]<<2|s[1]>>6;return(a+d[i>>5]+d[i&31]).match(/.{4}/g).join("-")}async function p(t){const e=t.replace(/[\s-]/g,"")
;if(!/^[a-zA-Z0-9]{28}$/.test(e))throw Error("恢复码应为七组，每组四个字符。");const n=e.toUpperCase().replaceAll("O","0").replace(/[IL]/g,"1")
;if([...n].some(t=>!d.includes(t))||d.indexOf(n[0])>7)throw Error("恢复码格式不正确。");let a=0n;for(const t of n.slice(0,26))a=a<<5n|BigInt(d.indexOf(t));const s=new Uint8Array(16);for(let t=15;t>=0;t--){
s[t]=Number(a&255n);a>>=8n}if((await u(s)).replaceAll("-","")!==n)throw Error("恢复码抄写有误。");try{return{auth:await i(s,"recovery-auth"),kek:await i(s,"recovery-wrap",true)}}finally{s.fill(0)}}
async function f(t){return{dek:await e.importKey("raw",t.slice(0,32),"AES-GCM",false,["encrypt","decrypt"]),mack:await e.importKey("raw",t.slice(32),{name:"HMAC",hash:"SHA-256"
},false,["sign","verify"])}}return{defaultIter:r,password:o,wrap:c,unwrap:l,recovery:p,keys:f,code:()=>u(n(16)),salt:()=>a(n(16)),data:()=>n(64)}})();const gc={view:"",overview:null,note:"",
pending:null,invite:null,busy:false};async function wc(t,e){m();const n=await fetch("/api/"+t,{method:e===undefined?"GET":"POST",cache:"no-store",headers:e===undefined?{}:{
"content-type":"application/json"},body:e===undefined?undefined:JSON.stringify(e)});const a=await n.json();if(!n.ok){const t=a.error?.code
;throw Error(t==="locked"?"尝试过多，请在 "+Math.ceil(a.error.retryAfter/60)+" 分钟后重试。":{invalid_credentials:"用户名、凭证或邀请码不正确，或账号已停用。",invalid_reset:"重置已过期，请重新输入恢复码。",no_session:"登录已过期，请刷新后重新登录。",
forbidden:"此账号没有权限。",protected_admin:"不能对管理员执行此操作。",invalid:"请检查输入的格式。",accounts_unavailable:"账号服务暂不可用；仍可在本机记录。"}[t]||"请求失败，请稍后重试。")}return a}async function bc(t,e){const n=await Jt({id:t});try{
await new Promise((t,a)=>{const s=n.transaction("control","readwrite",{durability:"strict"});s.oncomplete=t;s.onabort=()=>a(s.error);s.objectStore("control").put(e,"accountKeys")})}finally{n.close()}}
function kc(){gc.note="";gc.view="";gc.invite=null;gc.overview=null;gc.pending=null}function xc(t,e,n=""){return'<button class="btn ghost sm" type="button" data-account="'+t+'" '+n+">"+e+"</button>"}
const Sc=(t,e,n="text",a="")=>'<label class="f">'+e+'<input id="ac-'+t+'" type="'+n+'" '+a+"></label>";function Ic(){if(!t)return"";const e=gc.view,n=c
;let a=n?"<p>当前账号：<b>"+_(n.username)+"</b> "+_(n.nickname||"")+"</p>":"<p>用邀请码注册，也可以不登录，继续只存本机。</p>";if(n){try{const t=y.getItem("zwgcb-kdf-ms")
;if(t!==null&&/^\d+$/.test(t))a+='<p id="ac-kdf-time" class="fine">这台设备计算一次密码用时 '+(Number(t)/1e3).toFixed(2)+" 秒</p>"}catch{}}
a+='<p class="fine">账号与访客各有独立的本机记录。登录不会转移访客记录，账号服务也不会自动上传记录。请用「我的记录」备份。</p>'
;if(!e)a+=n?xc("password","修改密码")+xc("logout","退出登录")+(n.role==="admin"?xc("manage","管理账号和邀请码"):""):xc("login","登录")+xc("register","用邀请码注册")+xc("recover","忘记密码");else if(e==="receipt"){
a+="<p>注册成功。这台设备计算一次密码用时 "+(gc.pending.p.ms/1e3).toFixed(2)+' 秒。请抄下七组恢复码，离开后不会再显示。如果密码和恢复码都丢了，云端记录无法解开。</p><code id="ac-receipt">'+_(gc.pending.code)+'</code><label><input type="checkbox" id="ac-ack">我已抄下恢复码</label>'+xc("ack","继续登录","disabled")
}else if(e==="logout")a+="<p>保留记录退出后，同一浏览器重新登录仍可使用。本机有记录、保留副本或草稿时不能清除。</p>"+xc("keep","保留这台设备上的记录")+xc("clear","同时清除这台设备上的记录");else if(e==="manage"&&n?.role==="admin"&&gc.overview){
const t=gc.overview,e=t=>new Date(t).toLocaleDateString("zh-CN")
;a+='<h3>数据库总量</h3><p class="'+(t.db_bytes>4e8?"warn":"fine")+'">'+(t.db_bytes/1e6).toFixed(2)+" / 500 MB</p><h3>邀请码</h3>"+xc("issue","生成邀请码")
;if(gc.invite)a+="<p>仅本次显示：<code>"+_(gc.invite)+"</code> "+xc("copy","复制")+"</p>"
;for(const n of t.invites)a+="<p>"+e(n.expires_at)+" 到期 · "+(n.used_by?"已被 "+_(n.used_by)+" 使用":n.revoked?"已撤销":n.expires_at<=Date.now()?"已过期":"未使用 "+xc("revoke","撤销",'data-id="'+_(n.id)+'"'))+"</p>"
;a+="<h3>用户</h3>";for(const n of t.users){const t='data-id="'+_(n.id)+'"'
;a+='<article class="card"><b>'+_(n.username)+"</b> "+_(n.nickname)+" · "+(n.disabled?"已停用":n.role==="admin"?"管理员":"已启用")+'<p class="fine">注册 '+e(n.created_at)+" · 最近使用 "+e(n.last_seen)+"<br>云端 "+n.doc_count+" 条 · "+n.used_bytes+" B，配额 "+n.quota_bytes/1048576+" MiB</p>"+xc("quota","改配额",t)+(n.role==="admin"?"":xc(n.disabled?"enable":"disable",n.disabled?"启用":"停用",t)+xc("delete","删除账号",t))+"</article>"
}}else{if(e==="register")a+='<p class="warn">同步用的密码和恢复码都丢失，云端记录就无法解开。请妥善保管恢复码。</p>'+Sc("invite","邀请码","password",'autocomplete="off"')
;if(e!=="password")a+=Sc("user","用户名（3–20 位小写字母、数字或下划线）","text",'autocomplete="username" maxlength="20" autocapitalize="none"');if(e==="register")a+=Sc("nick","昵称（可选，最多 12 字）")
;if(e==="recover")a+=Sc("code","恢复码","password",'autocomplete="off"');if(e==="password")a+=Sc("old","当前密码","password",'autocomplete="current-password"')
;a+=Sc("pass",e==="login"?"密码":"新密码（至少 8 位）","password",e==="login"?'autocomplete="current-password"':'autocomplete="new-password"')
;if(e!=="login")a+=Sc("confirm","再输入一次新密码","password",'autocomplete="new-password"');a+=xc("submit",{login:"登录",register:"注册",password:"保存新密码",recover:"重置密码"}[e])}
if(e&&e!=="receipt")a+=xc("back","返回");return'<section class="card" id="account-card"><h2 class="stage">账号</h2>'+a+'<p class="fine" role="status" id="ac-note">'+_(gc.note)+"</p></section>"}
function Ec(){const t=L("#account-card");if(t)t.outerHTML=Ic();if(gc.view==="receipt"){const t=L("#account-card"),e=document.createElement("dialog");e.setAttribute("aria-label","抄下恢复码")
;e.append(...t.childNodes);e.addEventListener("cancel",t=>t.preventDefault());t.append(e);e.showModal()}}async function Dc(t,s){if(dt)await pe();const i=await wc("auth/login",{username:t,
authKey:s.authKey});try{if(!a(i.user)||i.user.username!==t)throw Error("账号返回异常");const r=await vc.unwrap(s.kek,i.wrapped_keys);try{await bc(i.user.id,await vc.keys(r))}finally{r.fill(0)}m()
;n.setItem(e,JSON.stringify(i.user))}catch{await wc("auth/logout",{});throw Error("无法在这台设备上保存钥匙，未完成登录。")}try{n.setItem("zwgcb-kdf-ms:"+i.user.id,String(s.ms))}catch{}o.abort()
;location.replace("#settings");location.reload()}async function Oc(t,a){const i=t=>L("#ac-"+t)?.value||"",r=i("user").trim(),f=i("pass"),y=gc.view,v=vc
;if(["login","register","recover","password","logout","back"].includes(t)){kc();if(t!=="back")gc.view=t;Ec();return}
if(t==="manage"||["issue","revoke","quota","delete","disable","enable","copy"].includes(t)){if(c?.role!=="admin")return;if(t==="copy"){await navigator.clipboard.writeText(gc.invite);return}
gc.invite=null;if(t==="issue")gc.invite=(await wc("admin/invite",{})).code;if(t==="revoke")await wc("admin/revoke",{id:a.dataset.id});if(["quota","delete","disable","enable"].includes(t)){
const I=a.dataset.id,E=gc.overview.users.find(t=>t.id===I),D={action:t,id:I};if(t==="delete"){D.confirm=prompt("永久删除云端数据，无法恢复。请输入用户名 "+E.username+" 确认：");if(D.confirm!==E.username)return}
if(t==="quota"){const O=prompt("新配额（MiB）",String(E.quota_bytes/1048576));if(O===null)return;if(!/^[0-9]+$/.test(O))throw Error("配额须为非负整数。");D.bytes=Number(O)*1048576}await wc("admin/user",D)}
gc.overview=await wc("admin/overview");gc.view="manage";Ec();return}if(t==="keep"||t==="clear"){if(!c)throw Error("请刷新后重试。");const j=dt?await pe():null;async function C(){
if(!dt||!Dt.db||!navigator.locks||ht?.dirty||!d)throw Error("无法确认记录已保存，请选择保留记录退出。");const t=()=>{throw Error("有未上传的记录、保留副本或草稿，请选择保留记录退出。")};const a=({m:e,snap:n})=>{
if(e.previous||Object.keys(e.list).length!==1||Object.keys(n.del).length||Object.values(n.drafts).some(t=>t&&Object.keys(t).length)||ct.some(t=>Object.keys(n.cols[t]).length)||Yt().some(t=>t!==null))t()
};a(j);d();await u;try{await navigator.locks.request(l,{ifAvailable:true},async i=>{if(!i)throw Error("请关闭此账号的其他标签页，再清除本机记录。");a(await pe())
;await Ut(["docs","editions","control"],false,async(e,n,a)=>{_t(a,j.m);if(await Ft(e.objectStore("docs").count())||await Ft(e.objectStore("editions").count()))t()});dt=false;try{
await wc("auth/logout",{});o.abort()}catch(t){dt=true;throw t}m();Dt.db.close();try{await new Promise((t,e)=>{const n=indexedDB.deleteDatabase(St());n.onsuccess=t;n.onerror=()=>e(n.error)})
;for(const t of[kt,xt,T,...jt,"stream20-ui","stream20-vault-log","stream20-switch","stream20-source-change","zwgcb-kdf-ms"])n.removeItem(h(t))}finally{if(s()?.id===c.id)n.removeItem(e)
;location.reload()}})}catch(t){await p();throw t}}if(t==="clear")return C();await wc("auth/logout",{});o.abort();if(s()?.id===c.id)n.removeItem(e);location.reload();return}if(t==="ack"){
if(!L("#ac-ack")?.checked)return;return Dc(gc.pending.username,gc.pending.p)}if(t!=="submit")return;if(y!=="password"&&!/^[a-z0-9_]{3,20}$/.test(r))throw Error("用户名格式不正确。")
;if(y!=="login"&&(f.length<8||f!==i("confirm")))throw Error("密码至少 8 位，两次输入必须一致。");const g=async(t,e)=>{const n=await wc("auth/salt?u="+encodeURIComponent(t));return v.password(e,n.kdf_salt,n.kdf_iter)
};if(y==="login")return Dc(r,await g(r,f));const w=v.defaultIter,b=v.salt(),k=await v.password(f,b,w);let x;try{if(y==="register"){const q=await v.code(),M=await v.recovery(q);x=v.data()
;await wc("auth/register",{username:r,nickname:i("nick"),invite:i("invite"),kdf_salt:b,kdf_iter:w,authKey:k.authKey,wrapped_keys:await v.wrap(k.kek,x),recovery_wrapped:await v.wrap(M.kek,x),
recoveryAuth:M.auth});gc.pending={code:q,username:r,p:k};gc.view="receipt";Ec();return}if(y==="recover"){const N=await v.recovery(i("code").trim());const _=await wc("auth/recover/start",{username:r,
recoveryAuth:N.auth});x=await v.unwrap(N.kek,_.recovery_wrapped);await wc("auth/recover/finish",{token:_.token,kdf_salt:b,kdf_iter:w,authKey:k.authKey,wrapped_keys:await v.wrap(k.kek,x)})
}else if(y==="password"){const R=await g(c.username,i("old"));const H=await wc("auth/keys",{currentAuth:R.authKey});x=await v.unwrap(R.kek,H.wrapped_keys);await wc("auth/password",{
currentAuth:R.authKey,authKey:k.authKey,kdf_salt:b,kdf_iter:w,wrapped_keys:await v.wrap(k.kek,x)})}kc();gc.note="密码已更新，其他设备需要重新登录。";Ec()}finally{x?.fill(0)}}document.addEventListener("change",t=>{
if(t.target.id==="ac-ack")L('#account-card [data-account="ack"]').disabled=!t.target.checked});document.addEventListener("click",async t=>{const e=t.target.closest?.("[data-account]")
;if(!e||gc.busy)return;gc.busy=true;e.disabled=true;const n=L("#ac-note");if(n)n.textContent="处理中…";try{await Oc(e.dataset.account,e);if(n?.isConnected)n.textContent=""}catch(t){
if(n?.isConnected)n.textContent=t.name==="TypeError"?"连接失败，请检查网络后重试。":t.message}finally{gc.busy=false;e.disabled=false}});const Ac={bad_request:"这次没发出去，刷新后再试。",unauthorized:"请重新确认 Claude 使用权限。",
forbidden:"请重新确认 Claude 使用权限。",too_large:"内容太长了，少勾选几项再试。",rate_limited:"点得太快了，等一分钟。",quota_exceeded:"今天的 AI 额度用完了，明天再试。",upstream_limited:"AI 额度用完或请求太频繁，稍后再试。",upstream_error:"AI 服务暂时连不上。",
timeout:"等太久了，可能是网络慢。",not_configured:"AI 尚未完成配置。",offline:"需要联网后才能和 Claude 聊一聊。"}
;const jc=[["review","当天复盘"],["preds","预测"],["caps","随手记"],["events","单件复盘"],["archives","对话存档"],["hyps","当天关联的假设"],["timeline","时序"]];const ai={sessions:new Map,date:null,models:null,request:null,
confirm:null,texts:new Map,diag:null,authBusy:false,authMessage:"",hypResults:new Map,hypRequest:null};let Cc=g;function qc(t,e){const n=AbortSignal.any([o.signal,e.signal]);return fetch(t,{...e,
signal:n,headers:{...e.headers,"x-journal-owner":c?.id||"guest"}})}if(t&&!Cc)document.documentElement?.classList.add("journal-no-ai");function Mc(t=ai.date){if(!ai.sessions.has(t)){
const e=vt["ai-explore:"+t]||{},n=Array.isArray(e.messages)?e.messages.filter(t=>["user","assistant"].includes(t.role)&&typeof t.content==="string"):[];let a=typeof e.input==="string"?e.input:""
;if(n.at(-1)?.role==="user"&&!a)a=n.pop().content;ai.sessions.set(t,{date:t,tab:"summary",messages:n,input:a,materials:e.materials||null,selection:e.selection||null,
contextSummary:e.contextSummary||"",roundModel:e.model||"",roundId:e.id||V(),consent:null,summaryPreview:null,summaryNotice:"",exploreNotice:n.length||a?"已恢复本机草稿":"",summaryError:"",exploreError:"",
retry:null,tokens:0})}return ai.sessions.get(t)}function Tc(){return Object.assign({review:true,preds:true,caps:true,events:false,timeline:false,archives:false,hyps:false},Rs.aiMaterials||{})}
function Nc(t){const e=t.evening;if(!e)return"";const n=e.raw||{},a=[],s=(t,e)=>{if(e)a.push(t+"："+String(e))};if(e.mode==="min"){s("不一样的一刻",n.q1);s("在乎的",n.q2)}else{
const t=n.A||{},e=n.C||{},a=n.E||{};s("时间最多的三块",[t.b0,t.b1,t.b2].filter(Boolean).join(" / "));s("主动做的事",t.self);s("意外回看",n.surprise)
;[["那一刻","fact"],["脑子里的原话","quote"],["身体感觉","body"],["做了什么","did"],["在乎的","care"],["第三人称回看","third"]].forEach(([t,n])=>s(t,e[n]));s("明天留意",a.watch);s("明天的预测",a.tmr)}s("写下的假设",e.D&&e.D.text)
;return a.join("\n")}function Lc(t){const e=S.days[t]||$(t),n=Ue(t),a=Ke(t),s=new Set;(e.preds||[]).forEach(t=>{if(t.hid)s.add(t.hid)});(e.caps||[]).forEach(t=>{if(t.hyp)s.add(t.hyp)})
;if(e.evening&&e.evening.D&&e.evening.D.hid)s.add(e.evening.D.hid);n.forEach(t=>{if(t.Dres&&t.Dres.hid)s.add(t.Dres.hid)})
;const i=Object.values(S.hyps).filter(e=>s.has(e.id)||(e.ev||[]).some(e=>e.date===t));return{timeline:Wr(e,t),review:Nc(e),preds:(e.preds||[]).map(t=>({text:t.text||"",result:t.result||"",
actual:t.actual||""})),caps:(e.caps||[]).filter(e=>Fs(t,e)).map(t=>({time:F(t.at),fact:t.fact||"",emos:t.emos||[],inten:t.inten||0,quote:t.quote||"",care:t.care||""})),events:n.map(Ji).join("\n\n"),
archives:a.map(t=>{const e=t.data||{},n=e.summary||{},a=e.deep_dive||{};return[n.headline,...n.points||[],a.moment,...a.timeline||[],...e.open_questions||[]].filter(Boolean).join("\n")}).join("\n\n"),
hyps:i.map(t=>({no:t.no||0,text:tt(t),sup:Be(t,"sup"),con:Be(t,"con")}))}}function _c(t,e){const n=Lc(t),a=[];["review","events","archives"].forEach(t=>{
if(e[t]&&n[t])a.push(jc.find(e=>e[0]===t)[1]+"\n"+n[t])});return{...e.timeline?{timeline:n.timeline}:{},review:a.join("\n\n"),preds:e.preds?n.preds:[],caps:e.caps?n.caps:[],hyps:e.hyps?n.hyps:[]}}
function Rc(t){if(t.materials){const e=t.materials
;return[e.timeline?.length?"时序 "+e.timeline.length+" 项":"",e.review?"当天文字材料":"",e.preds.length?"预测 "+e.preds.length+" 条":"",e.caps.length?"随手记 "+e.caps.length+" 条":"",e.hyps.length?"当天关联假设 "+e.hyps.length+" 条":""].filter(Boolean).join("、")+"（本轮已固定）"
}const e=t.selection||Tc(),n=Lc(t.date)
;return jc.filter(([t])=>e[t]&&(typeof n[t]==="string"?n[t].length:n[t].length)).map(([t,e])=>e+(Array.isArray(n[t])?" "+n[t].length+" 条":"")).join("、")||"尚未选择材料"}function Hc(t){
if(!t.messages.length&&!t.input){delete vt["ai-explore:"+t.date];return Ce()}const e=ai.request&&ai.request.session===t&&ai.request.mode==="explore"&&!ai.request.finished?ai.request.text:""
;vt["ai-explore:"+t.date]={id:t.roundId,messages:Y(t.messages).concat(e?[{role:"assistant",content:e}]:[]),input:t.input,materials:Y(t.materials),selection:Y(t.selection),
contextSummary:t.contextSummary,model:t.roundModel};const n=Ce();if(!n)t.exploreNotice="草稿未存成功，请先保留页面。";return n}function Bc(t){const e=S.days[t]||{}
;return!!(e.tl?.length||e.tlShort?.length||e.plan?.length||e.evening||(e.preds||[]).length||(e.caps||[]).length||Ue(t).length||Ke(t).length||e.ai||vt["ai-explore:"+t])}function Pc(t){
if(!Bc(t))return"";if(!Cc)return'<button type="button" class="ai-entry" data-act="aiOpen" data-key="'+t+'">和 Claude 聊一聊</button>'
;const e=(S.days[t]||{}).ai||{},n=(e.explores||[]).length,a=(e.summary?"已总结":"还没总结")+(n?" · 探索 "+n+" 次":"");const s=vt["ai-explore:"+t]
;return'<button type="button" class="ai-entry" data-act="aiOpen" data-key="'+t+'"><span>和 Claude 聊一聊</span><small>'+(s?"继续探索草稿":!navigator.onLine?"离线阅读":!e.summary&&!n?"还没聊过":a)+'</small><span aria-hidden="true">›</span></button>'
}function zc(t,e,n=""){ai.texts.set(t,String(e||""));return'<div class="ai-prose '+n+'" id="'+t+'"></div>'}function Jc(t){if(!Cc)return"";const e=(S.days[t]||{}).ai&&S.days[t].ai.summary
;if(!e||!e.text)return""
;return'<button type="button" class="ai-summary-link" data-act="aiOpen" data-key="'+t+'" aria-label="阅读 AI 总结"><span class="ai-eyebrow">Claude 的总结'+(e.stopped?" · 已停止":"")+"</span>"+zc("ai-card-summary",e.text,"ai-six-lines")+'<span class="ai-summary-foot">读完整总结 <span aria-hidden="true">›</span></span></button>'
}function Fc(t,e){if(!t)return;const n=document.createDocumentFragment();String(e||"").split(/\n\s*\n/).forEach(t=>{const e=document.createElement("p");e.textContent=t;n.append(e)})
;t.replaceChildren(n)}function Uc(){_l();ai.texts.forEach((t,e)=>Fc(document.getElementById(e),t));if(ft==="ai")Wc()}function Wc(){const t=ai.request;if(!t||ft!=="ai"||t.session.date!==ai.date)return
;const e=L("#ai-live-"+t.mode);if(!e)return;const n=window.innerHeight+window.scrollY>=document.documentElement.scrollHeight-160;Fc(e,t.text);e.classList.toggle("is-streaming",true)
;if(n&&t.mode==="explore")L("#ai-stream-anchor")?.scrollIntoView({block:"nearest",behavior:"auto"})}function Kc(){render(true)}function Vc(t,e="summary"){if(!Cc||!et(t))return
;if(ai.request)ai.request.ctl.abort();ai.date=t;Mc(t).tab=e;mt=t;const n="#ai?day="+t;if(location.hash===n){ft="ai";Kc()}else location.hash=n}function Yc(t){
return t?.stopReason==="max_tokens"?'<p class="fine" role="status">回答到上限被截断了</p>':""}function $c(t,e){const n=t[e+"Error"]
;return n?'<div class="ai-error" role="status">'+_(n)+(e==="summary"?'<button type="button" class="linkbtn" data-act="aiGenerate">重试</button>':"")+"</div>":""}function Gc(t){
return'<p class="ai-material-line">将发送：'+_(Rc(t))+' <button type="button" class="linkbtn" data-act="aiMaterials">修改</button></p>'}function Xc(t){
const e=(S.days[t.date]||{}).ai&&S.days[t.date].ai.summary,n=ai.request&&ai.request.session===t&&ai.request.mode==="summary"?ai.request:null;let a='<section class="ai-summary-pane" aria-label="总结">'
;if(n)a+='<p class="ai-eyebrow">正在把这一天连起来</p>'+zc("ai-live-summary",n.text,"is-streaming")+'<button type="button" class="btn ghost" data-act="aiStop">停止</button>'+(e?'<p class="fine">完整生成后才会替换上次总结。</p>':"");else if(e&&e.text)a+='<p class="ai-eyebrow">从今天的材料里，看见一点线索</p>'+zc("ai-saved-summary",e.text)+Yc(e)+'<p class="ai-generated">'+U(t.date)+" · "+F(e.at)+" 生成"+(e.stopped?" · 已停止":"")+'</p><div class="ai-summary-actions"><button type="button" class="btn" data-act="aiToExplore">带着总结去探索 <span aria-hidden="true">↗</span></button><button type="button" class="btn ghost" data-act="aiGenerate"'+(ai.request?" disabled":"")+">重新生成</button></div>";else a+='<div class="ai-empty"><span class="ai-date-note">'+U(t.date)+' · 给这一天留一点回声</span><h2>把零散的片段，<br>连成一条线。</h2><p>从你选的记录里，回看发生了什么、<br>什么值得再观察。不急着给自己下结论。</p><button type="button" class="btn" data-act="aiGenerate"'+(ai.request||!navigator.onLine?" disabled":"")+'>生成总结 <span aria-hidden="true">↗</span></button></div>'
;if(!n&&t.summaryPreview)a+='<details class="ai-partial"'+yi("ai:partial:"+t.date)+"><summary>本次未完成的文字</summary>"+zc("ai-summary-partial",t.summaryPreview)+"</details>"
;if(t.summaryNotice)a+='<p class="fine" role="status">'+_(t.summaryNotice)+"</p>";return a+$c(t,"summary")+Gc(t)+"</section>"}function Qc(t){
const e=ai.request&&ai.request.session===t&&ai.request.mode==="explore"?ai.request:null,n=(S.days[t.date]||{}).ai||{},a=n.explores||[];let s='<section class="ai-explore-pane" aria-label="探索">'
;if(!t.messages.length){
s+='<div class="ai-explore-intro"><p class="ai-eyebrow">不用一次想明白</p><h2>从一个小问题开始。</h2><p class="fine">'+(n.summary?"会带上当天的总结，和你选的材料一起聊。":"会从你选的当天材料出发，一次只聊一个问题。")+'</p><div class="ai-starters">'+["哪条预测的落空，最值得再看一眼？","有没有一个小细节，和我对自己的判断不同？","明天可以做什么小尝试，验证今天的发现？"].map((t,e)=>'<button type="button" data-act="aiStarter" data-v="'+e+'"><span>'+t+'</span><span aria-hidden="true">↗</span></button>').join("")+"</div></div>"
}
s+='<div class="ai-messages">'+t.messages.map((t,e)=>'<article class="ai-message '+t.role+'"><span class="ai-eyebrow">'+(t.role==="user"?"我":"Claude")+"</span>"+zc("ai-message-"+e,t.content)+Yc(t)+"</article>").join("")+(e?'<article class="ai-message assistant"><span class="ai-eyebrow">Claude · 正在想</span>'+zc("ai-live-explore",e.text,"is-streaming")+"</article>":"")+'</div><div id="ai-stream-anchor"></div>'
;if(t.tokens>=3e4||t.messages.length>=58)s+='<p class="ai-error">这轮内容已经很长了。先保存，再开新一轮继续探索。</p>';if(t.exploreNotice)s+='<p class="fine" role="status">'+_(t.exploreNotice)+"</p>";s+=$c(t,"explore")
;s+='<div class="ai-composer"><label class="sr-only" for="ai-question">继续探索</label><textarea id="ai-question" rows="2" placeholder="写下你的想法，或一个还没想清楚的问题…"'+(e?" disabled":"")+">"+_(t.input)+'</textarea><div class="ai-compose-tools"><span class="fine">仅本机草稿</span><button type="button" class="btn" data-act="'+(e?"aiStop":"aiSend")+'"'+(!e&&(ai.request||!navigator.onLine)?" disabled":"")+">"+(e?"停止":t.retry&&!t.input?"重试这次追问":"发送")+"</button></div></div>"+Gc(t)
;if(t.messages.length)s+='<div class="ai-round-actions"><button type="button" class="btn ghost" data-act="aiSaveExplore"'+(ai.request?" disabled":"")+">保存这次探索</button>"+El(t.roundId,t.messages.filter(t=>t.role==="assistant").length>=2)+'<button type="button" class="linkbtn" data-act="aiNewRound"'+(ai.request?" disabled":"")+">开新一轮</button></div>"+Dl(t.roundId)
;const i=a.length?a.slice().reverse().map((e,n)=>'<article class="ai-history-item" data-chat-id="'+_(e.id)+'"><div class="row"><span class="fine">'+U(t.date)+" · "+F(e.at)+" · "+e.messages.filter(t=>t.role==="user").length+" 次追问</span>"+El(e.id,true)+'<button type="button" class="linkbtn" data-act="aiDeleteExplore" data-id="'+_(e.id)+'">删除</button></div>'+Dl(e.id)+e.messages.map((t,e)=>'<div class="ai-message '+t.role+'"><span class="ai-eyebrow">'+(t.role==="user"?"我":"Claude")+"</span>"+zc("ai-history-"+n+"-"+e,t.content)+Yc(t)+"</div>").join("")+"</article>").join(""):'<p class="fine">保存后，这一轮会收进当天记录。</p>'
;return s+Bs("ai:history:"+t.date,"ai-history","之前的探索（"+a.length+"）",i,{close:"收起之前的探索（"+a.length+"）",className:"ai-history"})+"</section>"}function Zc(){if(!ai.date){
const t=new URLSearchParams(location.hash.split("?")[1]||"").get("day");ai.date=et(t)?t:mt}const t=Mc();Ll(t)
;return'<div class="ai-page"><div class="ai-tabs" role="tablist" aria-label="聊天方式">'+[["summary","总结"],["explore","探索"]].map(([e,n])=>'<button type="button" role="tab" aria-selected="'+(t.tab===e)+'" data-act="aiTab" data-v="'+e+'">'+n+"</button>").join("")+"</div>"+(!navigator.onLine?'<p class="ai-error" role="status">需要联网。已有内容仍可阅读。</p>':"")+(ai.request&&ai.request.mode!==t.tab?'<p class="fine">'+(ai.request.mode==="summary"?"总结":"探索")+'正在生成 <button type="button" class="linkbtn" data-act="aiStop">停止</button></p>':"")+(t.tab==="summary"?Xc(t):Qc(t))+"</div>"
}function tl(){const t=ft==="ai";document.body.classList.toggle("ai-mode",t);L("#ai-shell").hidden=!t;if(!t)return;document.body.classList.add("writing-mode");L("#writing-shell").hidden=true
;L("#ai-title").textContent="和 Claude 聊一聊 · "+U(ai.date);L("#day-shell").hidden=true;L("#week-shell").hidden=true}function el(t){
return typeof t==="string"&&t.length<=253&&/^[a-z0-9.-]+$/i.test(t)?t:"—"}function nl(){const t=ai.diag;if(!t)return'<p class="fine">还没有请求记录。诊断仅在本次打开期间保留。</p>'
;const e=[["接口",t.endpoint],["HTTP 状态",t.status??"未收到响应"],["耗时",(t.elapsed/1e3).toFixed(1)+" 秒"],["收到结束事件",t.ended?"是":"否"],["收到思考内容",t.thinking?"是":"否"],["结束原因",t.stopReason||"未提供"],["力度是否生效",t.effort==="applied"?"已应用（applied）":t.effort==="dropped"?"中转站拒绝，已降级（dropped）":"未提供 / 未设置"],["input_tokens",t.input_tokens??"未提供"],["output_tokens",t.output_tokens??"未提供"],["cache_read_input_tokens",t.cache_read_input_tokens??"未提供"],["实际节点",t.node==="primary"?"主节点":t.node==="backup"?"备用节点":"未提供 / 未调用"],["发生跳转",t.redirected?"是":"否"],["跳转后的域名",t.redirected?el(t.domain):"—"]]
;return'<dl class="ai-diagnostics">'+e.map(([t,e])=>"<dt>"+t+"</dt><dd>"+_(e)+"</dd>").join("")+'</dl><p class="fine">只存在内存，刷新即清空；不进入导出或同步。</p>'}function al(){if(!Cc&&t)return""
;if(!Cc)return'<section class="card" id="settings-ai"><h2 class="stage">AI</h2><p class="fine">AI 只在 zwgcb.cn 上可用。</p></section>'
;return'<section class="card" id="settings-ai"><h2 class="stage">AI</h2><p class="fine">'+(ai.models?"总结："+_(ai.models.summary)+"<br>探索："+_(ai.models.explore):"模型：测试连接后显示")+'</p><div class="row"><button type="button" class="btn ghost sm" data-act="aiHealth"'+(ai.authBusy?" disabled":"")+">"+(ai.authBusy?"正在测试…":"测试连接")+"</button></div>"+(ai.authMessage?'<p class="fine" role="status">'+_(ai.authMessage)+"</p>":"")+Bs("ai:diagnostic","ai-diagnostic","诊断信息",nl(),{
close:"收起诊断信息"})+"</section>"}function sl(t){return ai.diag={endpoint:t,status:null,elapsed:0,ended:false,thinking:false,stopReason:null,effort:null,input_tokens:null,output_tokens:null,
cache_read_input_tokens:null,node:null,redirected:false,domain:null}}function il(t,e){t.status=e.status;const n=e.headers.get("x-ai-effort")
;t.effort=["applied","dropped","not_requested"].includes(n)?n:null;const a=e.headers.get("x-ai-node");t.node=["primary","backup"].includes(a)?a:null
;t.redirected=e.headers.get("x-ai-redirected")==="true";t.domain=t.redirected?el(e.headers.get("x-ai-redirect-domain")):null}function rl(t,e){if(!e)return
;["input_tokens","output_tokens","cache_read_input_tokens"].forEach(n=>{if(Number.isFinite(e[n])&&e[n]>=0)t[n]=e[n]})}async function ol(){if(!Cc||ai.authBusy||ai.request||ai.hypRequest)return
;if(!navigator.onLine){ai.authMessage=Ac.offline;Kc();return}ai.authBusy=true;ai.authMessage="";const t=sl("/api/health"),e=performance.now();Kc();try{const e=await qc("/api/health",{cache:"no-store",
signal:AbortSignal.timeout(2e4)});il(t,e);if(!e.ok){const t=await e.json().catch(()=>({}));throw{code:e.status===401?"unauthorized":t.error?.code||"upstream_error"}}const n=await e.json()
;if(!n.ok)throw{code:"upstream_error"};ai.models=n.models||null;ai.authMessage="连接正常。"}catch(t){ai.authMessage=Ac[t.code]||Ac[t.name==="TimeoutError"?"timeout":"upstream_error"]}finally{
t.elapsed=performance.now()-e;ai.authBusy=false;Kc()}}function cl(t){return{selection:t.selection||Tc(),materials:t.materials||_c(t.date,Tc())}}function ll(t){
return!!(t.timeline?.length||t.review.trim()||t.preds.length||t.caps.length||t.hyps.length)}function dl(t=null,chat=null){if(t==="hyps"){jl(chat);return}const e=t==="chat"?{date:chat.date
}:Mc(),n=t==="chat"?{selection:Tc(),materials:_c(e.date,Tc())}:cl(e),a=Lc(e.date),s=!!e.materials;ai.confirm={mode:t,selection:Y(n.selection),...t==="chat"?{chatDate:e.date}:{}}
;const i=L("#ai-confirm")
;i.innerHTML='<header class="row"><div><p class="ai-eyebrow">'+U(e.date)+' · 仅这一天</p><h2 id="ai-confirm-title">这次发给 Claude 的内容</h2></div><button type="button" class="icon-button" data-act="aiConsentCancel" aria-label="关闭发送确认">×</button></header><p class="fine">'+(t==="chat"?"所选材料会保留在这段对话中，后续消息也会带上。":"由你选择；本机其他日期的记录不会发送。")+'</p><div class="ai-checklist">'+jc.map(([t,e])=>'<label><input type="checkbox" data-ai-check="'+t+'"'+(n.selection[t]?" checked":"")+(s||!a[t].length?" disabled":"")+"><span>"+e+"</span><small>"+(!a[t].length?"无记录":Array.isArray(a[t])?a[t].length+" 条":"已写")+"</small></label>").join("")+"</div>"+(s?'<p class="fine">这轮材料已固定。保存后开新一轮，才能更换材料。</p>':"")+'<details class="ai-preview"><summary>查看实际发送的文字</summary><div id="ai-material-preview" class="ai-prose"></div></details><p class="ai-error" id="ai-consent-error" role="status"></p><button type="button" class="btn" data-act="aiConsentAccept">'+(t==="chat"?"确认带到下一条消息":t?"确认并发送":"保存选择")+"</button>"
;ul();i.showModal()}function ul(){if(ai.confirm.chatDate){L("#ai-material-preview").textContent=JSON.stringify({date:ai.confirm.chatDate,materials:_c(ai.confirm.chatDate,ai.confirm.selection)},null,2)
;return}const t=Mc(),e=t.materials||_c(t.date,ai.confirm.selection);let n=JSON.stringify({date:t.date,materials:e},null,2)
;if(ai.confirm.mode==="explore")n+="\n\n已有总结：\n"+(t.materials?t.contextSummary:(S.days[t.date]||{}).ai?.summary?.text||"")+"\n\n本轮对话：\n"+t.messages.map(t=>(t.role==="user"?"我":"Claude")+"："+t.content).join("\n\n")+"\n\n我："+(t.input||t.retry?.question||"")
;L("#ai-material-preview").textContent=n}function pl(t,e){return JSON.stringify({date:t.date,selection:e.selection,materials:e.materials})}function fl(t){const e=Mc()
;if(!Cc||ai.request||ai.hypRequest||ai.authBusy)return;e[t+"Error"]="";if(!navigator.onLine){e[t+"Error"]=Ac.offline;Kc();return}if(t==="explore"&&!e.input.trim()&&!e.retry){
e.exploreError="写下一点想法，再发给 Claude。";Kc();L("#ai-question")?.focus();return}if(t==="explore"&&(e.tokens>=3e4||e.messages.length>=58)){e.exploreError="这轮内容已经很长了，保存后开新一轮吧。";Kc();return}const n=cl(e)
;if(!ll(n.materials)){dl(t);return}if(e.consent!==pl(e,n)){dl(t);return}gl(t,e,n)}async function ml(t,e=[]){await Tr([["days",t.date,t]],[],e)}async function hl(t,e,n,a,s){const i=G(t.date)
;i.ai=Object.assign({},i.ai,{summary:{text:e,at:(new Date).toISOString(),model:n||ai.models?.summary||"",stopped:a,...s?{stopReason:s}:{}}});await ml(i)}function yl(t,e,n){
if(n.type==="message_start"){t.model=typeof n.message?.model==="string"?n.message.model:"";t.createdTokens=Number(n.message?.usage?.cache_creation_input_tokens)||0;rl(e,n.message?.usage)}
if(n.type==="message_delta"){rl(e,n.usage);if(typeof n.delta?.stop_reason==="string")t.stopReason=e.stopReason=n.delta.stop_reason}if(n.type==="message_stop"){t.ended=true;e.ended=true}
if(n.type==="error")throw{code:"upstream_error"};const a=n.type==="content_block_start"?n.content_block:null,s=n.type==="content_block_delta"?n.delta:null
;const i=a?.type==="thinking"?a.thinking:s?.type==="thinking_delta"?s.thinking:null;if(typeof i==="string"&&i.length){t.thinking+=i;e.thinking=true}
const r=a?.type==="text"?a.text:s?.type==="text_delta"?s.text:null;if(typeof r==="string"&&r.length){t.text+=r;return true}return false}function vl(t){let e=null,n=false,a=false;const s=async()=>{
if(a||n||e||t.ctl.signal.aborted||document.visibilityState!=="visible"||!navigator.wakeLock?.request)return;n=true;try{const n=await navigator.wakeLock.request("screen");if(a||t.ctl.signal.aborted){
await n.release();return}e=n;n.addEventListener("release",()=>{if(e===n)e=null})}catch{}finally{n=false}};const i=()=>{if(a)return;a=true;document.removeEventListener("visibilitychange",s)
;t.ctl.signal.removeEventListener("abort",i);const n=e;e=null;if(n)Promise.resolve(n.release()).catch(()=>{})};document.addEventListener("visibilitychange",s);t.ctl.signal.addEventListener("abort",i,{
once:true});void s();return i}async function gl(t,e,n){if(!Cc)return;let a={date:e.date,materials:Y(n.materials)},s=null,i="";if(t==="explore"){const t=!e.input.trim()&&e.retry
;s=Y(t?e.retry.base:e.messages);i=t?e.retry.question:e.input.trim();if(s.at(-1)?.role==="user")s.pop();a.summary=e.materials?e.contextSummary:(S.days[e.date]||{}).ai?.summary?.text||""
;a.messages=[...s.map(t=>({role:t.role,content:t.content})),{role:"user",content:i}]}if((new TextEncoder).encode(JSON.stringify(a)).length>65536){e[t+"Error"]=Ac.too_large;Kc();return}const r={mode:t,
session:e,ctl:new AbortController,text:"",thinking:"",stopReason:null,model:"",start:performance.now(),stopped:false,ended:false,frame:null};ai.request=r;const o=sl("/api/"+t);e[t+"Error"]=""
;e[t+"Notice"]="";if(t==="explore"){e.materials=Y(n.materials);e.selection=Y(n.selection);e.contextSummary=a.summary;e.messages=[...s,{role:"user",content:i}];e.input="";e.retry=null;Hc(e)
}else e.summaryPreview=null;Kc();let c="error",l=false;const d=setTimeout(()=>{l=true;r.ctl.abort()},t==="summary"?33e4:66e4),u=vl(r);try{const n=await qc("/api/"+t,{method:"POST",headers:{
"Content-Type":"application/json"},body:JSON.stringify(a),signal:r.ctl.signal});il(o,n);if(!n.ok){const t=await n.json().catch(()=>({}));throw{
code:n.status===401?"unauthorized":n.headers.get("x-ai-upstream-status")==="429"?"upstream_limited":t.error?.code||"upstream_error"}}
if(!n.body||!n.headers.get("content-type")?.includes("text/event-stream"))throw{code:"upstream_error"};const s=n.body.getReader(),i=new TextDecoder;let l="";const d=n=>{
const a=n.split(/\r?\n/).filter(t=>t.startsWith("data:")).map(t=>t.slice(5).trimStart()).join("\n");if(!a)return;let s;try{s=JSON.parse(a)}catch{throw{code:"upstream_error"}}if(yl(r,o,s)){
if(!r.frame)r.frame=requestAnimationFrame(()=>{r.frame=null;Wc()});if(t==="explore"&&!r.draftTimer)r.draftTimer=setTimeout(()=>{r.draftTimer=null;Hc(e)},300)}};try{for(;;){
const{done:t,value:e}=await s.read();if(t)break;l+=i.decode(e,{stream:true});let n;while(n=/\r?\n\r?\n/.exec(l)){d(l.slice(0,n.index));l=l.slice(n.index+n[0].length)}}l+=i.decode();if(l.trim())d(l)
}finally{s.releaseLock()}if(r.stopReason==="max_tokens"&&!r.text.trim())throw{code:"thinking_limit"};if(!r.ended&&r.stopReason!=="max_tokens"||!r.text.trim())throw{code:"upstream_error"};c="complete"
}catch(n){if(r.stopped)c="stopped";else{e[t+"Error"]=n.code==="thinking_limit"?"这次想得太久，没来得及回答，请重试":r.text?"中途断了。已保留屏幕上的文字，可以重试。":Ac[l?"timeout":n.code]||Ac.upstream_error}}finally{clearTimeout(d)
;clearTimeout(r.draftTimer);cancelAnimationFrame(r.frame);r.finished=true;r.ctl.abort();u();o.elapsed=performance.now()-r.start;e[t+"Thinking"]=r.thinking;if(t==="summary"){
const t=(S.days[e.date]||{}).ai?.summary;if(c==="complete"||c==="stopped"&&!t&&r.text){try{await hl(e,r.text,r.model,c==="stopped",r.stopReason)}catch{e.summaryError="总结没存成功，请先保留这个页面。"
;e.summaryPreview=r.text}}else if(r.text)e.summaryPreview=r.text;if(c==="stopped")e.summaryNotice=t?"已停止，保留上次总结。":"已停止。"}else{if(o.status===401){e.messages=s;e.input=i}else{
if(r.text.trim())e.messages.push({role:"assistant",content:r.text,...r.stopReason?{stopReason:r.stopReason}:{}});if(c!=="complete")e.retry={base:s,question:i}}e.roundModel=r.model||e.roundModel
;e.tokens=(o.input_tokens||0)+(o.cache_read_input_tokens||0)+(r.createdTokens||0);e.exploreNotice=c==="stopped"?"已停止，文字留在本机草稿。":"草稿已存 · "+F(new Date);Hc(e)}if(ai.request===r)ai.request=null
;if(ft==="ai"&&ai.date===e.date)Kc()}}async function wl(){const t=Mc();if(ai.request)return false;if(!t.messages.some(t=>t.role==="assistant")){t.exploreError="还没有可保存的回复。";Kc();return false}
const e=G(t.date),n=e.ai||{};e.ai=Object.assign({},n,{explores:[...(n.explores||[]).filter(e=>e.id!==t.roundId),{id:t.roundId,at:(new Date).toISOString(),model:t.roundModel,
messages:t.messages.map(t=>({role:t.role,content:t.content,...t.stopReason?{stopReason:t.stopReason}:{}}))}]});const a=t.input?[]:[[N,"ai-explore:"+t.date]];try{await ml(e,a)}catch{
t.exploreError="这次探索没存成功，请先保留草稿。";Kc();return false}const s=t.input;bl(t,s);rt("这次探索已收进当天记录。");Kc();return true}function bl(t,e=""){Object.assign(t,{messages:[],input:e,materials:null,selection:null,
contextSummary:"",roundId:V(),roundModel:"",retry:null,tokens:0,exploreError:"",exploreNotice:"",consent:null});Hc(t)}function kl(){const t=L("#ai-confirm");if(t.open)t.close();ai.confirm=null}
function xl(){const t=Mc();if(ai.request)return;if(!t.messages.length&&!t.input){bl(t);Kc();return}const e=t.messages.some(t=>t.role==="assistant");ai.confirm={newRound:true};const n=L("#ai-confirm")
;n.innerHTML='<h2 id="ai-confirm-title">先收好这一轮？</h2><p class="fine">'+(e?"保存后可在“之前的探索”里阅读；新一轮会重新选择材料。":"还没收到回复，输入已保存在本机草稿。可以继续这一轮，或放下它重新开始。")+'</p><div class="ai-dialog-actions"><button type="button" class="btn" data-act="aiSaveAndNew"'+(e?"":" disabled")+'>保存并开新一轮</button><button type="button" class="btn ghost" data-act="aiDiscardRound">不保存，开新一轮</button><button type="button" class="linkbtn" data-act="aiConsentCancel">继续这一轮</button></div>'
;n.showModal()}const Sl={aiHypExtract(t){Al(t.dataset.chat)},aiHypEdit(t){Ml(t)},aiHypCancel(t){const e=ql(t);if(e&&!e.saving){delete e.edit;Kc()}},aiHypAdd(t){Tl(t)},aiHypJump(t){yt.hypFilter="all"
;ai.jumpHyp=t.dataset.id;if(location.hash==="#hyps")Kc();else location.hash="#hyps"},aiHypSource(t){const e=S.hyps[t.dataset.id]?.src;if(e?.type==="ai"){
const t="#ai?day="+e.date+"&chat="+encodeURIComponent(e.chatId);if(location.hash===t){ai.sourceHash=null;Kc()}else location.hash=t}},aiOpen(t){const e=t.dataset.key
;Vc(e,t.classList.contains("ai-entry")&&vt["ai-explore:"+e]?"explore":"summary")},aiBack(){if(ai.request){ai.request.stopped=true;ai.request.ctl.abort()}mt=ai.date;location.hash="#review"},aiTab(t){
Mc().tab=t.dataset.v;Kc()},aiToExplore(){Mc().tab="explore";Kc()},aiGenerate(){fl("summary")},aiSend(){fl("explore")},aiStop(){if(ai.request){ai.request.stopped=true;ai.request.ctl.abort()}},
aiStarter(t){Mc().input=t.querySelector("span").textContent;Mc().tab="explore";Hc(Mc());Kc();L("#ai-question")?.focus()},aiHealth(){ol()},aiMaterials(){dl()},aiConsentCancel(){kl()},aiConsentAccept(){
const t=Mc(),e=ai.confirm;if(!e)return;if(e.mode==="hyps"){kl();Cl(e);return}if(e.chatDate){const t=_c(e.chatDate,e.selection);if(!ll(t)){L("#ai-consent-error").textContent="至少选择一项有内容的材料。";return}
chat.attachment={date:e.chatDate,materials:t};Ul();kl();render(true);return}const n={selection:e.selection,materials:t.materials||_c(t.date,e.selection)};if(!ll(n.materials)){
L("#ai-consent-error").textContent="至少选择一项有内容的材料。";return}Rs.aiMaterials=Y(e.selection);fa();t.consent=pl(t,n);const a=e.mode;kl();if(a)gl(a,t,n);else Kc()},aiSaveExplore(){wl()},aiNewRound(){xl()},
async aiSaveAndNew(){if(await wl())kl()},aiDiscardRound(){bl(Mc());kl();Kc()},aiDeleteExplore(t){const e=t.dataset.id;ai.confirm={deleteId:e};const n=L("#ai-confirm")
;n.innerHTML='<h2 id="ai-confirm-title">删除这次探索？</h2><p class="fine">当天复盘和总结会保留。</p><div class="row"><button type="button" class="btn ghost" data-act="aiConsentCancel">取消</button><button type="button" class="btn" data-act="aiDeleteConfirm">删除</button></div>'
;n.showModal()},async aiDeleteConfirm(){const t=G(ai.date);if(!t.ai)return;t.ai.explores=(t.ai.explores||[]).filter(t=>t.id!==ai.confirm.deleteId);try{await ml(t);kl();Kc()}catch{
rt("删除没存成功，请保留页面后再试。")}}};document.addEventListener("input",t=>{if(t.target.dataset.aiHypEdit!==undefined){const e=ql(t.target);if(e)e.edit=t.target.value}if(t.target.id==="ai-question"&&ai.date){
const e=Mc();e.input=t.target.value;Hc(e)}});document.addEventListener("change",t=>{if(t.target.dataset.aiCheck&&ai.confirm){ai.confirm.selection[t.target.dataset.aiCheck]=t.target.checked;ul()}})
;document.addEventListener("keydown",t=>{if(t.target.id==="ai-question"&&(t.ctrlKey||t.metaKey)&&t.key==="Enter"&&!t.isComposing){t.preventDefault();fl("explore")}})
;L("#ai-confirm").addEventListener("cancel",t=>{t.preventDefault();kl()});window.addEventListener("pagehide",()=>{ai.hypRequest?.ctl.abort();if(ai.date)Hc(Mc());if(ai.request){ai.request.stopped=true
;ai.request.ctl.abort()}});window.addEventListener("offline",()=>{ai.hypRequest?.ctl.abort();if(ai.request){ai.request.ctl.abort()}if(["ai","review"].includes(ft))Kc()})
;window.addEventListener("online",()=>{if(["ai","review"].includes(ft))Kc()});function Il(t){return ai.date+"|"+t}function El(t,e){
return e?'<button type="button" class="btn ghost sm" data-act="aiHypExtract" data-chat="'+_(t)+'"'+(ai.request||ai.hypRequest||ai.authBusy?" disabled":"")+">提炼假设</button>":""}function Dl(t){
const e=ai.hypResults.get(Il(t));if(!e)return"";const n=' data-chat="'+_(t)+'"';let a='<div class="ai-hyp-results" data-results-chat="'+_(t)+'" aria-live="polite">'
;if(e.busy)return a+'<p class="fine" role="status">正在从这次对话里提炼假设…</p></div>';if(e.error)a+='<p class="ai-error" role="status">'+_(e.error)+"</p>"
;if(e.hyps?.length===0)a+='<p class="fine">这次对话里没有找到适合验证的假设</p>';return a+(e.hyps||[]).map((t,e)=>{const a=n+' data-index="'+e+'"'
;return'<article class="ai-hyp-card"><p class="ai-hyp-text">'+_(t.text)+'</p><p class="fine">依据：'+_(t.why)+"</p>"+(t.near?'<p class="fine">和 #'+t.near+" 相近</p>":"")+(t.added?'<button type="button" class="linkbtn" data-act="aiHypJump" data-id="'+_(t.added.id)+'">已加入 #'+t.added.no+" ↗</button>":t.edit!==undefined?'<label>确认假设文字<textarea data-ai-hyp-edit=""'+a+' rows="3" maxlength="300"'+(t.saving?" disabled":"")+">"+_(t.edit)+'</textarea></label><p class="fine">确认后会保留来源对话，方便以后回看。只保存这条猜测，不把模型的依据记成证据。</p><div class="row"><button type="button" class="btn sm" data-act="aiHypAdd"'+a+(t.saving?" disabled":"")+">"+(t.saving?"正在保存…":"确认加入")+'</button><button type="button" class="linkbtn" data-act="aiHypCancel"'+a+(t.saving?" disabled":"")+">取消</button></div>":'<button type="button" class="btn ghost sm" data-act="aiHypEdit"'+a+">加入我的假设</button>")+(t.error?'<p class="ai-error">'+_(t.error)+"</p>":"")+"</article>"
}).join("")+"</div>"}function Ol(t){const e=Mc(),n=(S.days[e.date]?.ai?.explores||[]).find(e=>e.id===t);if(t===e.roundId)return{id:t,date:e.date,model:e.roundModel,messages:Y(e.messages)};return n?{
...Y(n),date:e.date}:null}function Al(t){if(!Cc||ai.request||ai.hypRequest||ai.authBusy)return;const chat=Ol(t);if(!chat)return;if(!navigator.onLine){rt(Ac.offline);return}dl("hyps",chat)}
function jl(chat){const t={messages:chat.messages.map(t=>({role:t.role,content:t.content})),hyps:Object.values(S.hyps).map(t=>({no:t.no,text:tt(t)}))};ai.confirm={mode:"hyps",chat:chat,payload:t}
;const e=L("#ai-confirm")
;e.innerHTML='<header class="row"><h2 id="ai-confirm-title">提炼前，确认发送内容</h2><button type="button" class="icon-button" data-act="aiConsentCancel" aria-label="关闭发送确认">×</button></header><p class="fine">会发送这次对话的全文和现有假设的文字。提炼结果只在本次打开期间保留，你确认加入后才会写入记录。</p><details class="ai-preview"><summary>查看实际发送的文字</summary><div id="ai-material-preview" class="ai-prose"></div></details><button type="button" class="btn" data-act="aiConsentAccept">确认并提炼</button>'
;L("#ai-material-preview").textContent=JSON.stringify(t,null,2);e.showModal()}async function Cl(t){if(!Cc||ai.hypRequest||ai.request)return;const e=t.chat.date+"|"+t.chat.id,n=ai.hypResults.get(e),a={
chat:t.chat,busy:true,hyps:n?.hyps};const s=JSON.stringify(t.payload);if((new TextEncoder).encode(s).length>65536){rt("对话或假设库太长了，这次没有发送。");return}ai.hypResults.set(e,a);const i={
ctl:new AbortController},r=sl("/api/hyps"),o=performance.now();ai.hypRequest=i;const c=setTimeout(()=>i.ctl.abort(),33e4),l=vl(i);Kc();try{const e=await qc("/api/hyps",{method:"POST",headers:{
"Content-Type":"application/json"},body:s,signal:i.ctl.signal});il(r,e);const n=await e.json().catch(()=>({}));if(!e.ok)throw{code:e.status===401?"unauthorized":n.error?.code||"upstream_error"}
;if(!Array.isArray(n.hyps)||n.hyps.length>3||n.hyps.some(t=>!t||typeof t.text!=="string"||!t.text.trim()||t.text.length>300||typeof t.why!=="string"||!t.why.trim()||t.why.length>600))throw{
code:"upstream_error"};a.hyps=n.hyps.map(e=>({text:e.text,why:e.why,near:Number.isInteger(e.near)&&t.payload.hyps.some(t=>t.no===e.near)?e.near:null}));r.ended=true}catch(t){
a.error=i.ctl.signal.aborted?"提炼已中止，可以重新提炼。":Ac[t.code]||Ac.upstream_error}finally{clearTimeout(c);l();a.busy=false;r.elapsed=performance.now()-o;if(ai.hypRequest===i)ai.hypRequest=null
;if(ft==="ai")Kc()}}function ql(t){return ai.hypResults.get(Il(t.dataset.chat))?.hyps?.[Number(t.dataset.index)]}function Ml(t){const e=ql(t);if(!e||e.added||e.saving)return;e.edit=e.text;e.error=""
;Kc()}async function Tl(t){const e=ai.hypResults.get(Il(t.dataset.chat)),n=ql(t);if(!Cc||!e||!n||n.added||n.saving||n.edit===undefined||!Pd())return;const a=n.edit.trim();if(!a||a.length>300){
n.error="请写下 1–300 字的假设。";Kc();return}n.saving=true;n.error="";Kc();try{const chat=e.chat,t=G(chat.date),s=t.ai||{},i=[];if(!(s.explores||[]).some(t=>t.id===chat.id)){t.ai={...s,
explores:[...s.explores||[],{id:chat.id,at:(new Date).toISOString(),model:chat.model||"",messages:chat.messages.map(t=>({role:t.role,content:t.content,...t.stopReason?{stopReason:t.stopReason}:{}}))}]
};i.push(["days",chat.date,t])}const r=tn({text:a,src:{type:"ai",date:chat.date,chatId:chat.id}});await Tr([...i,["hyps",r.id,r],["meta","counters",{...S.meta.counters,hypSeq:r.no
}]],[["days",chat.date,S.days[chat.date]]]);n.text=a;n.added={id:r.id,no:r.no};delete n.edit}catch{n.error="没有保存成功，请保留页面并重试。"}finally{n.saving=false;Kc()}}function Nl(t){if(!Cc)return"";const e=t.src
;return e?.type==="ai"&&et(e.date)&&typeof e.chatId==="string"?'<button type="button" class="linkbtn fine" data-act="aiHypSource" data-id="'+_(t.id)+'">来自 '+e.date.slice(5).replace("-","/")+" 的对话</button>":""
}function Ll(t){const e=new URLSearchParams(location.hash.split("?")[1]||"").get("chat");if(!e||ai.sourceHash===location.hash)return;ai.sourceHash=location.hash;t.tab="explore"
;const n=(S.days[t.date]?.ai?.explores||[]).some(t=>t.id===e);if(n){hi("ai:history:"+t.date,true);ai.jumpChat=e}else rt("来源对话已删除或不在这台设备上。")}function _l(){
const t=ft==="hyps"?ai.jumpHyp:ft==="ai"?ai.jumpChat:null;if(!t)return;ai.jumpHyp=null;ai.jumpChat=null;requestAnimationFrame(()=>{
const e=ft==="hyps"?"data-hyp-id":"data-chat-id",n=Array.from(document.querySelectorAll("["+e+"]")).find(n=>n.getAttribute(e)===t);if(n){n.tabIndex=-1;n.focus({preventScroll:true});n.scrollIntoView({
block:"start"})}})}const chat={doc:null,input:"",attachment:null,request:null,error:"",thoughts:new Map,edits:new Map,busy:new Set,queues:new Map,follow:true,search:"",jump:null}
;const Rl=t=>String(t??"").slice(5).replace("-","/")
;const Hl=()=>Object.entries(S.meta).filter(([t,e])=>t.startsWith("chat:")&&e&&typeof e.id==="string"&&Array.isArray(e.messages)).map(([,t])=>t).sort((t,e)=>String(e.updated).localeCompare(String(t.updated)))
;function Bl(){const t=(new Date).toISOString();return{id:V(),title:"新对话",created:t,updated:t,messages:[],cards:{}}}function Pl(){const t=Hl(),e=new Set(t.map(t=>t.id))
;for(const[n,a]of Object.entries(vt)){if(!n.startsWith("chat:")||e.has(n.slice(5))||!a.input&&!a.attachment)continue;t.unshift({id:n.slice(5),title:a.input?.trim()||"已选择的材料",messages:[],
localDraft:true})}return t}const zl=new WeakSet;const Jl=t=>!!t&&zl.has(t)&&Number.isFinite(t.undoUntil)&&Date.now()<=t.undoUntil;function Fl(){if(!Cc)return null
;const t=new URLSearchParams(location.hash.split("?")[1]||"").get("id");if(chat.doc&&(!t||chat.doc.id===t))return chat.doc;const e=t&&S.meta["chat:"+t],n=t&&vt["chat:"+t];chat.doc=Y(e)||Bl()
;chat.doc.cards||={};if(!e&&n&&t)chat.doc.id=t;const a=n?.index,s=n?.reply
;if(s?.role==="assistant"&&Number.isInteger(a)&&a>=0&&a===chat.doc.messages.length&&chat.doc.messages[a-1]?.at===n.userAt)chat.doc.messages.push(Y(s));chat.input=n?.input||""
;chat.attachment=n?.attachment||null;chat.error=t&&!e&&!n?"这次对话已删除或不在这台设备上。":"";chat.follow=true;chat.scrollTop=0;return chat.doc}function Ul(t=chat.doc,e=false){if(!t)return
;const n=chat.request?.doc===t?chat.request:null;if(n&&!e){const t=performance.now();if(t-n.lastDraft<1e3)return;n.lastDraft=t}const a="chat:"+t.id,s=vt[a]||{},i=t===chat.doc;if(i){s.input=chat.input
;s.attachment=Y(chat.attachment)}if(n&&!n.preparing){const e=t.messages[n.index];if(e?.content){s.index=n.index;s.userAt=t.messages[n.index-1]?.at;s.reply=Y(e);if(!n.finishedAt)s.reply.partial=true}}
if(s.input||s.attachment||s.reply)vt[a]=s;else delete vt[a];Ce()
;if(i&&ft==="chat"&&!new URLSearchParams(location.hash.split("?")[1]||"").has("id"))history.replaceState(null,"","#chat?id="+encodeURIComponent(t.id))}function Wl(t){
for(const e of Object.values(t.cards||{}))if(e.type==="plan"&&e.replaced&&Date.now()>e.undoUntil)delete e.replaced;t.updated=(new Date).toISOString();const e=Y(t),n=t.id,a="chat:"+n
;const s=(chat.queues.get(n)||Promise.resolve()).catch(()=>{}).then(()=>Tr([["meta",a,e]]));chat.queues.set(n,s);return s.then(()=>{const t=vt[a];if(!t)return
;if(t.reply&&JSON.stringify(e.messages[t.index])===JSON.stringify(t.reply)){delete t.reply;delete t.index;delete t.userAt}if(!t.input&&!t.attachment&&!t.reply)delete vt[a];Ce()}).finally(()=>{
if(chat.queues.get(n)===s)chat.queues.delete(n)})}async function Kl(t,e,n,a,s=[]){const i=Y(t);i.cards[e]=n;i.updated=(new Date).toISOString();await Tr([...a,["meta","chat:"+t.id,i]],s);t.cards[e]=n
;t.updated=i.updated;if(n.status==="added"&&!n.existing)zl.add(n)}function Vl(t,e=true){const n=[],a=[];let s=0,i=false;const r=String(t).split("\n");const o=t=>{
if(n.at(-1)?.type==="text")n.at(-1).text+=t;else n.push({type:"text",text:t})};for(let t=0;t<r.length;t++){const c=r[t],l=c.trim(),d=t<r.length-1?"\n":""
;if(!e&&t===r.length-1&&("<plan".startsWith(l)||l.startsWith("<plan ")&&!l.includes(">")))break;const u=/^<plan date="(\d{4}-\d{2}-\d{2})">$/.exec(l);if(u){
const a=r.findIndex((e,n)=>n>t&&e.trim()==="</plan>");if(a<0){if(e)o(r.slice(t).join("\n"));break}const s=r.slice(t+1,a),c=[],l=[];for(const t of s)(xr(t)?c:l).push(t)
;if(!i&&et(u[1])&&c.length&&s.length<=12){n.push({type:"plan",date:u[1],text:c.join("\n"),index:2});i=true;if(l.length)o(l.join("\n")+"\n")}else o(r.slice(t,a+1).join("\n")+(a<r.length-1?"\n":""));t=a
;continue}const p=/^<(hyp|pred|ev|ask)(\s[^>]*)?>(.*?)<\/\1>$/.exec(l);if(!p){
if(!e&&t===r.length-1&&(/^<(?:hyp|pred|ev|ask)\b/.test(l)||["<","<h","<hy","<p","<pr","<pre","<e","<a","<as"].includes(l)))continue;o(c+d);continue}const[,f,m="",h]=p,y={};let v=true,g=m
;g=g.replace(/\s+([a-z]+)="([^"]*)"/g,(t,e,n)=>{if(Object.hasOwn(y,e))v=false;y[e]=n;return""});v=v&&!g.trim()&&h.trim().length>0&&[...h].length<=300
;if(f==="hyp"||f==="ask")v=v&&!Object.keys(y).length;if(f==="pred")v=v&&Object.keys(y).length===1&&et(y.date)
;if(f==="ev")v=v&&Object.keys(y).length===2&&/^[1-9]\d*$/.test(y.no||"")&&Number.isSafeInteger(+y.no)&&["sup","con"].includes(y.kind);if(f==="ask"){
v=v&&a.length<2&&r.slice(t+1).every(t=>!t.trim()||/^<ask>[^\n]*<\/ask>$/.test(t.trim()));if(v){a.push(h.trim());continue}}else if(v&&s<2){n.push({type:f,text:h.trim(),...y,index:s++});continue}o(c+d)}
return{parts:n,asks:a}}function Yl(t){if(t.type==="hyp")return Object.values(S.hyps).find(e=>Dn(tt(e),t.text));if(t.type==="pred")return(S.days[t.date]?.preds||[]).find(e=>Dn(e.text,t.text))
;return null}function $l(t){const[e,n]=t.split(":").map(Number),a=Vl(chat.doc.messages[e]?.content||"").parts.find(t=>t.type!=="text"&&t.index===n)
;if(a&&chat.doc.cards[t]?.text)a.text=chat.doc.cards[t].text;return a}function Gl(t,e,n=false){if(t.type==="plan")return fc(t,e,n);const a=chat.doc.cards[e];if(a?.text)t={...t,text:a.text}
;const s=Yl(t),i=t.type==="ev"?Object.values(S.hyps).find(e=>e.no===+t.no):null
;const r=t.type==="hyp"?"假设":t.type==="pred"?t.date===z(P(),1)?"明天的预测":Rl(t.date)+" 的预测":"给 H"+t.no+" 加"+(t.kind==="sup"?"支持证据":"反例")
;const o=' data-key="'+e+'"',c=chat.busy.has(chat.doc.id+":"+e),l=chat.edits.get(chat.doc.id+":"+e)
;let d='<article class="chat-card '+(a?.status==="added"?"is-added":"")+'" data-card-key="'+e+'"><span class="ai-eyebrow">'+_(r)+"</span>"
;d+=l!==undefined?'<label class="sr-only" for="chat-edit-'+e+'">编辑卡片文字</label><textarea id="chat-edit-'+e+'" data-chat-edit="'+e+'" rows="3" maxlength="300">'+_(l)+"</textarea>":"<p>"+_(t.text)+"</p>"
;if(a?.status==="added"){const t=a.type==="pred"?(a.existing?"已有 ":"已加到 ")+Rl(a.ref.date)+" 的预测":(a.existing?"已有 H":"已加入 H")+a.ref.no
;d+='<button class="linkbtn" type="button" data-act="chatCardJump"'+o+">"+_(t)+" ›</button>";if(Jl(a))d+='<button class="linkbtn" type="button" data-act="chatUndo"'+o+(c?" disabled":"")+">撤销</button>"
}else if(s&&l===undefined){d+='<button class="linkbtn" type="button" data-act="chatExisting"'+o+">"+_(t.type==="hyp"?"已有 H"+s.no:"已有 "+Rl(t.date)+" 的预测")+" ›</button>"
}else if(t.type==="ev"&&!i)d+='<span class="fine">找不到 H'+_(t.no)+"</span>";else d+='<div class="row"><button type="button" class="btn sm" data-act="chatAdd"'+o+(c||n||chat.request?" disabled":"")+">"+(c?"正在加入…":"加入")+'</button><button type="button" class="linkbtn" data-act="chatEdit"'+o+(c||n||chat.request?" disabled":"")+">改一下</button></div>"
;return d+"</article>"}function Xl(t,e){const n=e?chat.request:chat.thoughts.get(chat.doc.id+":"+t);if(!n)return""
;const a=n.thinking||"",s=Math.max(1,Math.round(((n.firstText||n.finishedAt||performance.now())-n.start)/1e3))
;if(e&&!n.text)return'<div class="chat-thinking is-thinking" role="status"><span>正在想</span><div>'+_(a||"正在读你说的话…")+"</div></div>";if(!a)return""
;return'<details class="chat-thinking"'+(n.open?" open":"")+' data-thought="'+t+'"><summary>想了 '+s+" 秒</summary><div>"+_(a)+"</div></details>"}function Ql(){
const t=chat.doc,e=t.messages.map(t=>t.role).lastIndexOf("assistant");return t.messages.map((n,a)=>{const s=chat.request?.doc===t&&chat.request.index===a,i=n.role==="assistant"?Vl(n.content,!s):null
;let r=i?i.parts.map(t=>t.type==="text"?'<div class="ai-prose">'+_(t.text)+"</div>":Gl(t,a+":"+t.index,s)).join(""):'<div class="ai-prose">'+_(n.content)+"</div>"
;if(i&&a===e&&!s)r+='<div class="chat-asks">'+i.asks.map(t=>'<button type="button" class="chip" data-act="chatAsk" data-text="'+_(t)+'">'+_(t)+"</button>").join("")+"</div>"
;return'<article class="chat-message '+(n.role==="assistant"?"assistant":"user")+'" data-message="'+a+'">'+(n.ctx?'<span class="chat-context">带了 '+_(Rl(n.ctx.date))+" 的记录</span>":"")+(n.role==="assistant"?Xl(a,s):"")+r+(n.stopReason==="max_tokens"?'<p class="fine">回答到上限被截断了</p>':"")+(n.partial?'<p class="fine">这条回复未完成，已保留收到的文字。</p>':"")+"</article>"
}).join("")}function Zl(){Fl()
;const t=chat.doc.messages.some(t=>t.role==="user")?'<button type="button" class="chat-title" data-act="chatRename">'+_(chat.doc.title)+"</button>":'<span aria-hidden="true"></span>'
;return'<section class="chat-page"><header class="chat-top"><a class="home-link" href="#home" aria-label="回到今天">今天</a><button type="button" class="linkbtn" data-act="chatList">对话列表</button>'+t+'<button type="button" class="linkbtn" data-act="chatNew">新对话</button></header><div id="chat-feed" tabindex="0" aria-label="聊天消息">'+(chat.doc.messages.length?Ql():'<div class="chat-empty"><span class="ai-eyebrow">和 Claude 聊聊</span><h1>从此刻想到的说起。</h1><p>不必先整理好。默认不会发送当天记录。</p>'+["有件事让我反复想，想和你理一理。","我发现自己有个重复的反应。","帮我把一个想法变成可以验证的小尝试。"].map(t=>'<button type="button" data-act="chatAsk" data-text="'+_(t)+'">'+t+" <span>↗</span></button>").join("")+"</div>")+'</div><button type="button" id="chat-latest" class="chip" data-act="chatLatest"'+(chat.follow?" hidden":"")+'>回到最新 ↓</button><footer class="chat-composer">'+(chat.error?'<p class="ai-error" role="status">'+_(chat.error)+(chat.doc.messages.at(-1)?.role==="user"?'<button type="button" class="linkbtn" data-act="chatRetry">重试</button>':"")+"</p>":"")+(chat.attachment?'<div class="chat-context">下一条带上 '+_(Rl(chat.attachment.date))+' 的记录 <button type="button" class="linkbtn" data-act="chatDetach">移除</button></div>':"")+'<div class="chat-input-row"><button type="button" class="icon-button" data-act="chatOptions" aria-label="添加记录和聊天设置">＋</button><label class="sr-only" for="chat-input">给 Claude 发消息</label><textarea id="chat-input" rows="1" placeholder="聊聊你想到的…">'+_(chat.input)+'</textarea><button type="button" class="btn sm" data-act="'+(chat.request?"chatStop":"chatSend")+'">'+(chat.request?"停止":"发送")+'</button></div><p class="fine">'+(Rs.chatHyps===false?"未发送假设清单":"会带上假设编号和文字")+' · <button type="button" class="linkbtn" data-act="chatOptions">设置</button></p></footer></section>'
}function td(){document.body.classList.toggle("chat-mode",ft==="chat");if(ft!=="chat")return;const t=L("#chat-feed");t.addEventListener("scroll",()=>{chat.scrollTop=t.scrollTop
;chat.follow=t.scrollHeight-t.scrollTop-t.clientHeight<90;L("#chat-latest").hidden=chat.follow},{passive:true});nd();const e=new URLSearchParams(location.hash.split("?")[1]||""),n=e.get("msg")
;if(n!==null&&chat.jump!==location.hash){chat.jump=location.hash;requestAnimationFrame(()=>L('#chat-feed [data-message="'+Number(n)+'"]')?.scrollIntoView({block:"start"}))
}else t.scrollTop=chat.follow?t.scrollHeight:chat.scrollTop||0}function ed(){if(ft!=="chat"||chat.request?.doc!==chat.doc)return;const t=L("#chat-feed");if(!t)return
;const e=t.scrollTop,n=chat.follow,a=new Set(Array.from(t.querySelectorAll("[data-card-key]"),t=>t.dataset.cardKey));t.innerHTML=Ql()
;t.querySelectorAll(".chat-message").forEach(t=>t.style.animation="none");t.querySelectorAll("[data-card-key]").forEach(t=>{if(a.has(t.dataset.cardKey))t.style.animation="none"})
;const s=t.querySelector(".is-thinking>div");if(s)s.scrollTop=s.scrollHeight;t.scrollTop=n?t.scrollHeight:e;L("#chat-latest").hidden=n}function nd(){const t=L("#chat-input");if(!t)return
;t.style.height="auto";t.style.height=Math.min(128,t.scrollHeight)+"px"}async function ad(t=chat.input,e=false){if(!Cc||chat.request||ai.request||ai.hypRequest||!Pd())return
;const n=Fl(),a=String(t||"").trim();if(!e&&!a)return;if(!navigator.onLine){chat.error=Ac.offline;render(true);return}const s=e?n.messages.at(-1):{role:"user",content:a,at:(new Date).toISOString(),
...chat.attachment?{ctx:Y(chat.attachment)}:{}};const i=(e?n.messages:[...n.messages,s]).map(t=>({role:t.role,content:t.content,...t.role==="user"&&t.ctx?{ctx:{date:t.ctx.date,
materials:t.ctx.materials}}:{}})).filter(t=>t.content.trim());const r={messages:i,...Rs.chatHyps===false?{}:{hyps:Object.values(S.hyps).map(t=>({no:t.no,text:tt(t)}))}}
;if(i.length>200||(new TextEncoder).encode(JSON.stringify(r)).length>256*1024){chat.error="这次对话太长了，开一个新对话继续";render(true);return}const o=n.title,c=chat.input,l=chat.attachment;if(!e){
n.messages.push(s);if(n.title==="新对话")n.title=[...a].slice(0,20).join("")}chat.error="";chat.follow=true;history.replaceState(null,"","#chat?id="+encodeURIComponent(n.id));const d={doc:n,
index:n.messages.length,ctl:new AbortController,text:"",thinking:"",model:"",start:performance.now(),lastDraft:performance.now(),ended:false,stopReason:null};chat.request=d;d.preparing=true;try{
await Wl(n)}catch{if(!e){n.messages.pop();n.title=o}chat.input=a;chat.error="聊天没存成功，请保留页面后重试。";chat.request=null;Ul(n);render(true);return}if(chat.input===c)chat.input=""
;if(!e&&chat.attachment===l)chat.attachment=null;Ul(n,true);d.preparing=false;const u={role:"assistant",content:"",at:(new Date).toISOString()};n.messages.push(u);const p=sl("/api/chat")
;let f="error",m=false;const h=setTimeout(()=>{m=true;d.ctl.abort()},66e4),y=vl(d);render(true);try{const t=await qc("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},
body:JSON.stringify(r),signal:d.ctl.signal});il(p,t);if(!t.ok){const e=await t.json().catch(()=>({}));throw{
code:t.status===413?"chat_large":t.status===401?"unauthorized":e.error?.code||"upstream_error"}}if(!t.body||!t.headers.get("content-type")?.includes("text/event-stream"))throw{code:"upstream_error"}
;const e=t.body.getReader(),a=new TextDecoder;let s="",i=0;const o=t=>{const e=t.split(/\r?\n/).filter(t=>t.startsWith("data:")).map(t=>t.slice(5).trimStart()).join("\n");if(!e)return
;const a=JSON.parse(e);yl(d,p,a);if(d.text&&!d.firstText)d.firstText=performance.now();u.content=d.text;if(performance.now()-i>80){i=performance.now();ed()}if(performance.now()-d.lastDraft>=1e3){
n.updated=(new Date).toISOString();Ul(n)}};try{for(;;){const{done:t,value:n}=await e.read();if(t)break;s+=a.decode(n,{stream:true});let i;while(i=/\r?\n\r?\n/.exec(s)){o(s.slice(0,i.index))
;s=s.slice(i.index+i[0].length)}}s+=a.decode();if(s.trim())o(s)}finally{e.releaseLock()}if(d.stopReason==="max_tokens"&&!d.text.trim())throw{code:"thinking_limit"}
;if(!d.text.trim()||!d.ended&&d.stopReason!=="max_tokens")throw{code:"upstream_error"};f="complete"}catch(t){
if(chat.doc===n)chat.error=d.stopped?"已停止，收到的文字已保留。":t.code==="chat_large"?"这次对话太长了，开一个新对话继续":t.code==="thinking_limit"?"这次想得太久，没来得及回答，请重试":Ac[m?"timeout":t.code]||"连接中断，收到的文字已保留。"}finally{
clearTimeout(h);y();d.finishedAt=performance.now();d.ctl.abort();p.elapsed=d.finishedAt-d.start;chat.thoughts.set(n.id+":"+d.index,d);u.content=d.text;if(d.stopReason)u.stopReason=d.stopReason
;if(f!=="complete")u.partial=true;if(!d.text.trim())n.messages.pop();n.updated=(new Date).toISOString();Ul(n,true);try{await Wl(n)}catch{if(chat.doc===n)chat.error="聊天没存成功，已保留草稿。请先保留这个页面。"}
if(chat.request===d)chat.request=null;if(ft==="chat"&&chat.doc===n)render(true)}}async function sd(t){const e=chat.doc,n=$l(t),a=e.id+":"+t
;if(!Cc||!n||n.type==="plan"||chat.request||chat.busy.has(a)||e.cards[t]?.status==="added"||!Pd())return;const s=chat.edits.get(a);if(s!==undefined)n.text=s.trim();if(!n.text||[...n.text].length>300){
rt("请保留 1–300 字的文字。");return}const i=Yl(n),r=[],o=[];chat.busy.add(a);render(true);let c;try{const s=(new Date).toISOString(),l=P();if(i){c=n.type==="hyp"?{id:i.id,no:i.no}:{id:i.id,date:n.date}
;o.push(n.type==="hyp"?["hyps",c.id,i]:["days",c.date,S.days[c.date]])}else if(n.type==="hyp"){const t=tn({text:n.text,src:{type:"chat",chatId:e.id,date:l}});c={id:t.id,no:t.no}
;r.push(["hyps",t.id,t],["meta","counters",{...S.meta.counters,hypSeq:t.no}])}else if(n.type==="pred"){const t=G(n.date),a={id:V(),kind:"specific",text:n.text,hid:null,at:s,src:"chat",chatId:e.id,
result:"",actual:""};(t.preds||=[]).push(a);c={id:a.id,date:n.date};r.push(["days",t.date,t])}else{const a=Object.values(S.hyps).find(t=>t.no===+n.no);if(!a){rt("找不到 H"+n.no);return}
const i=Y(a),o="chat:"+e.id+":"+t;c={id:o,hypId:i.id,no:i.no};if(!(i.ev||[]).some(t=>t.id===o)){i.ev=(i.ev||[]).concat({id:o,date:l,kind:n.kind,note:n.text,str:"weak",src:"chat:"+e.id});i.updated=s
;r.push(["hyps",i.id,i])}}const d={status:"added",type:n.type,text:n.text,ref:c,...i?{existing:true}:{undoUntil:Date.now()+1e4}};await Kl(e,t,d,r,o);chat.edits.delete(a);chat.error=""
;if(!i)setTimeout(()=>{if(chat.doc===e&&ft==="chat")render(true)},10100)}catch{chat.error="没有保存成功，请保留页面后重试。";Ul(e)}finally{chat.busy.delete(a);render(true)}}async function id(t){
const e=chat.doc,n=e.cards[t],a=e.id+":"+t;if(!Cc||n?.status!=="added"||n.type==="plan"||n.existing||!Jl(n)||chat.busy.has(a))return;chat.busy.add(a);try{const a=n.ref,s=[];if(n.type==="hyp"){
const t=S.hyps[a.id];if(t?.src?.chatId===e.id){if(t.text!==n.text||t.history?.length||t.ev?.length||t.status!=="test"){rt("这条假设已有后续记录，请在假设页核对。");return}s.push(["hyps",a.id,undefined])}
}else if(n.type==="pred"){const t=G(a.date),i=t.preds?.find(t=>t.id===a.id);if(i?.chatId===e.id){if(i.text!==n.text||i.result||i.actual){rt("这条预测已有后续记录，请在预测页核对。");return}
t.preds=t.preds.filter(t=>t.id!==a.id);s.push(["days",t.date,t])}}else{const t=Y(S.hyps[a.hypId]);if(t){t.ev=(t.ev||[]).filter(t=>t.id!==a.id);s.push(["hyps",t.id,t])}}const i={...n,status:"undone"}
;delete i.undoUntil;await Kl(e,t,i,s);chat.error="";if(n.type==="hyp"&&s.length&&typeof Te==="function")Te({type:"hyp",id:a.id})}catch{chat.error="撤销没存成功，请保留页面重试。";Ul(e)}finally{chat.busy.delete(a)
;render(true)}}function rd(t,e){if(t==="pred"){if(!et(e?.date))return;mt=e.date;chat.target={type:t,id:e.id};location.hash="#pred?date="+e.date}else{yt.hypFilter="all";chat.target={type:"hyp",
id:e.hypId||e.id};location.hash="#hyps"}}function od(t,e){if(!Cc)return""
;const n=t==="hyp"&&e.src?.type==="chat"?e.src.chatId:t==="pred"&&e.src==="chat"?e.chatId:t==="ev"&&typeof e.src==="string"&&e.src.startsWith("chat:")?e.src.slice(5):null;if(!n)return""
;const a=S.meta["chat:"+n];if(!a)return'<span class="fine chat-source">对话已删除</span>'
;const s=Object.keys(a.cards||{}).find(t=>a.cards[t].ref?.id===e.id),i=t==="hyp"?e.src.date:t==="ev"?e.date:H(new Date(e.at))
;return'<button type="button" class="linkbtn fine chat-source" data-act="chatSource" data-chat="'+_(n)+'" data-msg="'+(s?Number(s.split(":")[0]):0)+'">来自 '+_(Rl(i))+" 的聊天</button>"}function cd(){
const t=t=>(new TextEncoder).encode(JSON.stringify(t)).length,e=Hl(),n=t(e),a=t(S),s=e.length?n/e.length:8192;return{count:e.length,size:n,total:a,days:Math.max(0,Math.floor((3*1024*1024-a)/(2*s)))}}
function ld(){if(!Cc)return"";const t=cd()
;return'<section class="card" id="settings-chat"><h2 class="stage">Claude 聊天</h2><p>聊天记录共 '+t.count+" 次、约 "+(t.size/1024).toFixed(1)+" KB</p>"+(lt==="idb"?"":'<p class="fine">全部记录约 '+(t.total/1024).toFixed(1)+" KB。按每天 2 次、"+(t.count?"当前对话平均大小":"每次约 8 KB 的假设")+"估算，约 "+t.days+" 天达到 3 MB。</p>"+(t.total>3*1024*1024?'<p class="ai-error">总数据已超过 3 MB，请导出备份并清理不再需要的聊天；本机备用存储的空间有限。</p>':""))+'<label class="chat-toggle"><input type="checkbox" data-chat-hyps'+(Rs.chatHyps!==false?" checked":"")+'>让 Claude 看到我的假设清单</label><p class="fine">只带编号和文字，不含证据。</p></section>'
}function dd(){const t=chat.search.trim().toLowerCase(),e=Pl().filter(e=>!t||(e.title+" "+e.messages.map(t=>t.content).join(" ")).toLowerCase().includes(t))
;return e.map(t=>'<article class="chat-list-item"><button type="button" data-act="chatOpen" data-id="'+_(t.id)+'"><b>'+_(t.title)+"</b><small>"+(t.localDraft?"未发送草稿":_(Rl(H(new Date(t.updated)))))+" · "+t.messages.filter(t=>t.role==="assistant").length+" 轮 · 已加入 "+Object.values(t.cards||{}).filter(t=>t.status==="added"&&!t.existing).length+' 张卡片</small></button><div class="row">'+(t.localDraft?"":'<button type="button" class="linkbtn" data-act="chatRename" data-id="'+_(t.id)+'">改名</button>')+'<button type="button" class="linkbtn" data-act="chatDelete" data-id="'+_(t.id)+'">删除</button></div></article>').join("")||'<p class="fine">'+(t?"没有找到相关对话。":"还没有保存的对话。")+"</p>"
}function ud(){const t=L("#chat-list")
;t.innerHTML='<header class="row"><h2>对话列表</h2><button type="button" class="icon-button" data-act="chatListClose" aria-label="关闭对话列表">×</button></header><label class="sr-only" for="chat-search">搜索标题和内容</label><input id="chat-search" type="search" placeholder="搜索标题和内容" value="'+_(chat.search)+'"><div id="chat-list-items">'+dd()+"</div>"
;t.showModal()}function pd(){const t=L("#chat-dialog")
;t.innerHTML='<h2>记录与聊天设置</h2><p class="fine">默认不发送当天记录。选中的材料会附在下一条消息上，之后在这段对话里继续发送。</p><label for="chat-date">带上某一天的记录</label><input id="chat-date" type="date" value="'+P()+'"><button type="button" class="btn" data-act="chatChooseDate">选择材料</button><label class="chat-toggle"><input type="checkbox" data-chat-hyps'+(Rs.chatHyps!==false?" checked":"")+'>让 Claude 看到我的假设清单</label><p class="fine">只发送编号和文字，不含证据。</p><button type="button" class="linkbtn" data-act="chatDialogClose">关闭</button>'
;t.showModal()}function fd(t=chat.doc?.id){const e=t===chat.doc?.id?chat.doc:S.meta["chat:"+t];if(!e)return;L("#chat-list").close();const n=L("#chat-dialog")
;n.innerHTML='<h2>给对话改个名字</h2><label for="chat-name">对话标题</label><input id="chat-name" maxlength="80" value="'+_(e.title)+'"><button type="button" class="btn" data-act="chatRenameSave" data-id="'+_(e.id)+'">保存</button><button type="button" class="linkbtn" data-act="chatDialogClose">取消</button>'
;n.showModal()}function md(){if(chat.input)Ul();if(chat.request){chat.request.stopped=true;chat.request.ctl.abort()}for(const t of["chat-list","chat-dialog"])if(L("#"+t).open)L("#"+t).close()
;const t=new URLSearchParams(location.hash.split("?")[1]||"");if(ft==="pred"&&et(t.get("date")))mt=t.get("date")}function hd(){if(!chat.target)return;const t=chat.target;chat.target=null
;requestAnimationFrame(()=>{const e=t.type==="pred"?"data-pred-id":"data-hyp-id",n=Array.from(document.querySelectorAll("["+e+"]")).find(n=>n.getAttribute(e)===t.id);if(n){n.tabIndex=-1;n.focus({
preventScroll:true});n.scrollIntoView({block:"center"})}})}const yd={chatSend(){ad()},chatRetry(){ad("",true)},chatStop(){if(chat.request){chat.request.stopped=true;chat.request.ctl.abort()}},
chatAsk(t){ad(t.dataset.text)},chatLatest(){chat.follow=true;const t=L("#chat-feed");t.scrollTop=t.scrollHeight;L("#chat-latest").hidden=true},chatNew(){if(chat.request){rt("先停止当前回复，再开新对话。");return}
chat.doc=Bl();chat.input="";chat.attachment=null;chat.error="";history.replaceState(null,"","#chat?id="+encodeURIComponent(chat.doc.id));render(true)},chatList:ud,chatListClose(){
const t=L("#chat-list");t.classList.add("closing");setTimeout(()=>{t.close();t.classList.remove("closing")},200)},chatOpen(t){L("#chat-list").close()
;location.hash="#chat?id="+encodeURIComponent(t.dataset.id)},chatRename(t){fd(t.dataset.id||chat.doc.id)},async chatRenameSave(t){const e=L("#chat-name").value.trim();if(!e)return
;const n=t.dataset.id===chat.doc?.id?chat.doc:Y(S.meta["chat:"+t.dataset.id]);if(!n)return;n.title=e;try{if(n.messages.length)await Wl(n);L("#chat-dialog").close();render(true)}catch{rt("改名没有保存成功。")}
},chatDelete(t){const e=L("#chat-dialog");L("#chat-list").close()
;e.innerHTML='<h2>删除这次对话？</h2><p>已加入的假设、预测和证据会保留。</p><button type="button" class="btn" data-act="chatDeleteConfirm" data-id="'+_(t.dataset.id)+'">删除对话</button><button type="button" class="linkbtn" data-act="chatDialogClose">取消</button>'
;e.showModal()},async chatDeleteConfirm(t){const e=t.dataset.id,n="chat:"+e;if(!Cc||!Pd())return;if(chat.request?.doc.id===e||chat.queues.has(e)||[...chat.busy].some(t=>t.startsWith(e+":"))){
rt("请等当前对话保存后再删除。");return}try{await Tr([["meta",n,undefined]],[],[[N,n]]);delete vt[n];Ce();for(const t of[chat.edits,chat.thoughts])for(const n of t.keys())if(n.startsWith(e+":"))t.delete(n)
;if(chat.doc?.id===e){chat.doc=null;chat.input="";chat.attachment=null}L("#chat-dialog").close();history.replaceState(null,"","#chat");render(true)}catch{rt("删除没存成功。")}},chatOptions:pd,
chatDialogClose(){L("#chat-dialog").close()},chatChooseDate(){const t=L("#chat-date").value;if(!et(t))return;L("#chat-dialog").close();dl("chat",{date:t})},chatDetach(){chat.attachment=null;Ul()
;render(true)},chatEdit(t){const e=t.dataset.key;if(chat.busy.has(chat.doc.id+":"+e))return;chat.edits.set(chat.doc.id+":"+e,$l(e).text);render(true)},chatAdd(t){sd(t.dataset.key)},chatUndo(t){
id(t.dataset.key)},chatCardJump(t){const e=chat.doc.cards[t.dataset.key];if(e)rd(e.type,e.ref)},chatExisting(t){const e=$l(t.dataset.key),n=Yl(e);if(n)rd(e.type,e.type==="pred"?{id:n.id,date:e.date}:{
id:n.id})},chatSource(t){location.hash="#chat?id="+encodeURIComponent(t.dataset.chat)+"&msg="+t.dataset.msg}};document.addEventListener("input",t=>{if(t.target.id==="chat-input"){
chat.input=t.target.value;nd();Ul()}if(t.target.dataset.chatEdit)chat.edits.set(chat.doc.id+":"+t.target.dataset.chatEdit,t.target.value);if(t.target.id==="chat-search"){chat.search=t.target.value
;L("#chat-list-items").innerHTML=dd()}});document.addEventListener("change",t=>{if(t.target.hasAttribute("data-chat-hyps")){Rs.chatHyps=t.target.checked;fa()}})
;document.addEventListener("keydown",t=>{if(t.target.id==="chat-input"&&(t.ctrlKey||t.metaKey)&&t.key==="Enter"&&!t.isComposing){t.preventDefault();ad()}});document.addEventListener("toggle",t=>{
if(t.target.dataset.thought!==undefined){const e=+t.target.dataset.thought,n=chat.request?.index===e?chat.request:chat.thoughts.get(chat.doc.id+":"+e);if(n)n.open=t.target.open}},true)
;window.addEventListener("pagehide",()=>{if(chat.request){Ul(chat.request.doc,true);chat.request.stopped=true;chat.request.ctl.abort()}else if(chat.input)Ul()})
;const vd=t=>/^#(?:ai|chat)(?:$|\?)/.test(t);const gd=L("#claude-access"),wd=L("#claude-code"),bd=L("#claude-error");let kd=null;function xd(t){Cc=t
;document.documentElement.classList.toggle("journal-no-ai",!t)}function Sd(){if(!kd)return;const{controller:t,focus:e}=kd;kd=null;t.abort();L("#claude-wait").hidden=true;gd.close();wd.value=""
;bd.textContent="";e?.focus({preventScroll:true})}function Id(){if(!kd)return;const{source:t}=kd;Sd();history.replaceState(null,"",t)}function Ed(t){const e=location.hash;if(kd){const t=kd;Sd()
;if(e===t.source||!e&&t.source==="#home")return true}if(!vd(e))return false;const n=t?.oldURL?new URL(t.oldURL).hash||"#home":e;Dd(e,n);return true}function Dd(t,e){history.replaceState({claudeFrom:e
},"",t);const n=document.activeElement===document.body?L("#navOther"):document.activeElement;kd={dest:t,source:e,focus:n,controller:new AbortController,busy:false};void Od(kd)}async function Od(t,e){
if(t.busy)return;t.busy=true;bd.textContent="";const n=L("#claude-ok");n.disabled=true;wd.readOnly=true;if(!gd.open)L("#claude-wait").hidden=false;try{const a=await v(t.controller.signal,e)
;if(kd!==t||location.hash!==t.dest)return;if(!a&&e!==undefined)throw Error("unavailable");xd(a);if(a){Sd();history.replaceState(null,"",location.href);queueMicrotask(Gd);return}wd.hidden=false
;L("#claude-hint").textContent="输入邀请码，开启对话";n.textContent="确认"}catch(a){if(kd!==t)return;if(a.message==="secure_site_required"){wd.hidden=true
;L("#claude-hint").textContent="Claude 需要在 HTTPS 正式站打开。新标签页与当前页面的本地记录分开保存，原记录仍在这里。";n.textContent="打开正式站";return}const s={invalid_invite:"邀请码不正确，请重新输入",invite_unconfigured:"服务尚未配置邀请码，请联系管理员。",
rate_limited:"尝试过多，请在 15 分钟后重试。",no_session:"登录已失效，请到账号设置重新登录。",identity_changed:"当前账号已变化，请刷新页面。",accounts_unavailable:"授权服务暂不可用，请稍后再试。"}[a.message];bd.textContent=s||"暂时无法确认权限，请检查网络后重试。"
;if(e===undefined){wd.hidden=true;L("#claude-hint").textContent="未能确认使用权限";n.textContent="重试"}}finally{if(kd===t){L("#claude-wait").hidden=true;t.busy=false;n.disabled=false;wd.readOnly=false
;if(!gd.open)gd.showModal();if(wd.hidden)n.focus();else{wd.focus();wd.select()}}}}L("#claude-form").onsubmit=e=>{e.preventDefault();if(!kd||kd.busy)return;if(!t){
const t=kd.dest.startsWith("#ai")?"#ai":"#chat";window.open("https://zwgcb.cn/api/update"+t,"_blank","noopener,noreferrer");Id();return}if(!wd.hidden&&!wd.value.trim()){bd.textContent="请输入邀请码"
;wd.focus();return}void Od(kd,wd.hidden?undefined:wd.value.trim())};wd.oninput=()=>bd.textContent="";L("#claude-cancel").onclick=Id;gd.oncancel=t=>{t.preventDefault();Id()};Sr(gd,Id)
;window.addEventListener("keydown",t=>{if(t.key==="Escape"&&kd&&!gd.open)Id()});o.signal.addEventListener("abort",()=>{xd(false);Sd()
;for(const t of[ai.request,ai.hypRequest,chat.request])t?.ctl.abort();for(const t of document.querySelectorAll("dialog[open]"))t.close()});const Ad="checklist:v1";let jd=false,Cd=false
;window.addEventListener("storage",t=>{if(lt==="local"&&t.key===h(T)||t.key===null)jd=true});function qd(t){if(lt==="local"){if(jd)throw Error("另一个页面更新了记录，请刷新后再勾选。")
;if(Cd)throw Error("原记录暂时无法读取，已暂停保存。")}const e=[["meta",Ad,t]];if(t.completedTrip){e.push(["meta","tripHistory",{trips:[...S.meta.tripHistory?.trips||[],t.completedTrip]}]);delete t.completedTrip}
return Tr(e)}const Md=window.createChecklist?.({read:()=>S.meta[Ad],readPlanning:()=>S.meta.planning,write:qd,dayKey:P,esc:_,toast:rt,openJournalDialog:Cr,jClose:jr,md:U,wdOf:K,ymd:H});const Td=(()=>{
const t=new WeakMap;let e=false;const n=(t,e)=>JSON.stringify(t)===JSON.stringify(e);const a=t=>{const e=$i(t);return e<240?e+1200:e-240};const s=t=>Gi(((t+240)%1440+1440)%1440)
;const i=(t,e)=>z(t,Math.floor((e+240)/1440));const r=(t,e)=>s(t)+"–"+s(e);const o=(t,e)=>t.a<e.b&&e.a<t.b;const c=(t,e)=>JSON.stringify([t,e]);const l=t=>t.label||kr(t.cat).name||"时序安排"
;const d=()=>S.meta.planning?.tasks||[];const u=()=>S.meta.reflows?.records||[];const p=(t,e)=>t.find(t=>t.id===e);const f=(t,e,n)=>{let a=t,s=0;for(const t of n.slice().sort((t,e)=>t.a-e.a)){
if(a>=e)break;if(t.a>a)s+=Math.min(t.a,e)-a;a=Math.max(a,t.b)}return s+Math.max(0,e-a)};const m=t=>[-1,0,1,2].map(e=>z(t,e))
;const h=t=>[...m(t).map(t=>["days",t,S.days[t]]),...["timer","planning","reflows",Ad,"tripHistory"].map(t=>["meta",t,S.meta[t]])]
;const y=(t,e)=>!!S.meta.timer&&(!!e&&e===S.meta.timer.taskId||!!S.meta.timer.planId&&(t?.id===S.meta.timer.planId||t?.parts?.some(t=>t.row.id===S.meta.timer.planId)))
;const v=t=>!!t&&t.flex===true&&(!t.parts||(!t.spanId||t.parts.length===2)&&t.parts.every(t=>t.row.flex===true));const g=t=>w(t,t?.taskId?p(d(),t.taskId):null);function w(t,e){if(!t)return false
;if(y(t,t.taskId)||!e||Wo(e))return true;if(e.cancelled)return!!t.src&&t.src!=="task"&&!v(t);return!v(t)}function b(t,e=P()){const n=new Date,s=F(n),i=a(s);const r=new Map(d().map(t=>[t.id,t]))
;const o=new Map;const u=m(e),p=[],h=[],g=new Set,b=[],k=[];const x=S.meta.planning||{};const I=t==="04:00"?1440:t?a(t):null;const E=[]
;if(t&&(!Number.isInteger(I)||I<=i||I>1440))E.push("请填写当前时刻之后、本记录日结束前的时间。");for(let t=0;t<u.length;t++){const e=u[t],a=(t-1)*1440-240;for(const t of S.days[e]?.tl||[]){
if(t.endISO&&Date.parse(t.endISO)<=+n)continue;const e=a+$i(t.start),s=a+$i(t.end);if(s>e)h.push({a:e,b:s,title:t.label||"已记录的实际时段"})}for(const t of Fo(e)){const n=Ko(e,t);const a=c(n.date,n.id)
;if(g.has(a))continue;g.add(a);const s=n.parts[0],i=n.parts.at(-1);if(!u.includes(s.date))continue;const d=(u.indexOf(s.date)-1)*1440-240+$i(s.row.start),f=d+n.minutes
;if(!Number.isInteger(d)||!Number.isInteger(f)||f<=d)continue;const m=r.get(n.taskId);const h=m&&Wo(m)?m.title:n.label||m?.title||l(n);if(n.taskId)o.set(n.taskId,(o.get(n.taskId)||0)+1);p.push({a:d,
b:f,slot:n,task:m,title:h,occupied:w(n,m),date:s.date,endDate:i.row.end==="24:00"?z(i.date,1):i.date})}}p.sort((t,e)=>t.a-e.a);const D=[],O=p.filter(t=>t.occupied);function j(t,n){
const a=n?.slot,s=t?.id||"";const r=s||"slot:"+a.id;const c=n?.title||t.title;const l={id:r,title:c,taskId:s,label:a?.label||"",date:n?.date||e,endDate:n?.endDate||e,start:a?.start||"",end:a?.end||"",
minutes:a?.minutes||0,primary:!!s&&x.primary?.[e]===s};const d=!!a&&!v(a);const u=y(a,s);const p=t&&!Wo(t)||u||d||a&&(n.a<0||n.a>=1440||n.b>1440||a.taskId&&!t)||t&&(t.day!==e||o.get(s)>1);if(p){
if(n&&n.b>i&&n.a<1440){const t=u?"计时中":d?"固定安排":"保留原安排";k.push({...l,flex:false,why:t,active:n.a<=i})}return}const f={...l,flex:true,why:a?"":"尚无时长"};D.push({task:t,x:n,row:f});b.push(f)}
for(const t of O){if(t.a>=1440||t.b<=0)continue;j(t.task,t)}for(const t of d()){if(t.day!==e||!Wo(t)||o.has(t.id))continue;j(t,null)}b.sort((t,e)=>Number(e.primary)-Number(t.primary))
;const C=k[0]||null,q=C?C.active?0:Math.max(0,a(C.start)-i):null;const M=t&&!E.length?f(i,I,[...O,...h]):null;return{day:e,at:i,spans:p,occupied:O,actual:h,choices:D,cutoff:I,output:{day:e,now:s,
next:C,gap:q,available:M,fixed:k,tasks:b,errors:E}}}const k=(t="")=>b(t).output;function x(t,e,n,a=false){const s=Math.max(e.a,n.a),o=Math.min(e.b,n.b),c=i(t,s)
;const l=c===t?"":c.slice(5,7)+"月"+c.slice(8)+"日 ";return"「"+e.title+"」与「"+n.title+"」在 "+l+r(s,o)+" 重叠 "+(o-s)+" 分钟。"+(a?"请先调整其中一个时段。":"请返回修改时间，或保留其中一项的原安排。")}function I(t,e,n,s){if(!e)return[]
;const i=m(n).map(t=>["days",t,S.days[t]]);const r=b("",n),c=a(e.start);const l={title:t.title,a:c,b:c+e.minutes};if(s&&t.done&&w(e,t))return i;for(const a of r.occupied){
if(a.slot.id===e.id&&a.date===e.date){
if(s&&t.cancelled&&(a.slot.taskId&&a.slot.taskId!==t.id||a.slot.start!==e.start||a.slot.end!==e.end||a.slot.label!==e.label))throw Error("「"+t.title+"」原先关联的时段已修改，请先核对时序。");continue}
if(o(l,a))throw Error(x(n,l,a,true))}if(!s)for(const t of r.actual){if(o(l,t))throw Error(x(n,l,t,true))}return i}function E(t,e){return t.day===e?[]:I(t,Yo(t),e,false)}function D(t){
if(!t.done&&!t.cancelled)return[];return I(t,t.cancelled?t.savedSlot:Yo(t),t.day,true)}function O(t,e,n,a){for(const e of a.slice().sort((t,e)=>t.a-e.a)){if(e.b<=t)continue;if(t+n<=e.a)break;t=e.b}
return t+n<=e?t:null}function j(t,e){const{output:n,at:i,choices:c,cutoff:l,occupied:d,actual:u}=t;const{errors:p}=n;const f=[];for(const t of Object.keys(e)){
if(e[t]?.mode!=="keep"&&!c.some(e=>e.row.id===t))p.push("有任务或安排已经变化，请重新选择。")}for(const t of c){const{x:n,row:s}=t,o=e[s.id]||{},c=o.mode||"keep";const d=n?r(n.a,n.b):"未定时间";const u={id:s.id,
taskId:s.taskId,title:s.title,before:d,after:d,mode:c,reason:"",changed:false,outcome:n?"kept":"unscheduled",beforeLabel:s.label,label:s.label||s.title,oldMinutes:s.minutes,minutes:s.minutes}
;const m={...t,out:u,mode:c};const h=t=>{u.reason=t;u.outcome="failed";m.failed=true;p.push("「"+s.title+"」"+t)};f.push(m);if(c==="keep")continue;if(c==="hold"){if(n){u.after="暂时搁置";u.changed=true
;u.minutes=0;u.outcome="held"}else u.reason="原本就没有安排时段。";continue}if(c==="tomorrow"){if(n)m.to={a:n.a+1440,b:n.b+1440};u.after=n?"明天 "+d:"明天 · 未定时间";u.changed=true;u.outcome="tomorrow";continue}
if(c!=="fit"){h("请重新选择调整方式。");continue}const y=Number(o.minutes??s.minutes);if(!Number.isInteger(y)||y<1||y>1440){h("请填写这次想投入的分钟数。");continue}const v=String(o.label||"").trim();if(v.length>160){
h("请把行动说明缩短至 160 字以内。");continue}m.name=v||s.label||s.title;m.n=y;u.requestedMinutes=y;if(o.start){const t=a(o.start);if(!Number.isInteger(t)||t<i||o.start==="24:00"){h("开始时间已过，请换一个起点。");continue}
if(t+y>(l??1440)){h("超出了可安排的时间范围。");continue}m.to={a:t,b:t+y}}else if(!l){if(n&&n.a>=i&&y<=s.minutes)m.to={a:n.a,b:n.a+y};else h("请指定开始时间，或先设定最晚结束时间。")}else m.auto=true}
const m=f.filter(t=>t.auto).sort((t,e)=>Number(e.row.primary)-Number(t.row.primary));const h=f.filter(t=>!t.auto&&t.to);let y;for(let t=0;t<=m.length;t++){
const t=new Set(f.filter(t=>!t.failed&&t.mode!=="keep").map(t=>t.x));y=[...u,...d.filter(e=>!t.has(e))];const e=[...y,...h.map(t=>t.to)];let n=false;for(const t of m){if(t.failed)continue
;const a=O(i,l,t.n,e);if(a===null){t.failed=true;t.to=null;t.out.outcome="failed";t.out.reason="没有足够的连续空档来安排 "+t.n+" 分钟，"+(t.x?"仍按 "+t.out.before+" 进行。":"仍未安排时间。");if(t.x){n=true;break}continue}t.to={
a:a,b:a+t.n};e.push(t.to)}if(!n)break}const v=f.filter(t=>t.to).map(t=>({...t.to,title:t.row.title,move:t,relocated:!t.x||t.to.a!==t.x.a||t.to.b!==t.x.b}));const g=[];const w=(e,n)=>{if(!o(e,n))return
;const a=x(t.day,e,n);p.push(a);g.push({first:e.title,second:n.title,start:s(Math.max(e.a,n.a)),end:s(Math.min(e.b,n.b)),minutes:Math.min(e.b,n.b)-Math.max(e.a,n.a)});for(const t of[e,n]){
if(!t.relocated)continue;const{move:e}=t;e.failed=true;Object.assign(e.out,{outcome:"failed",reason:"时间冲突，请返回修改。",changed:false,after:e.out.before})}};for(let t=0;t<v.length;t++){const e=v[t]
;if(e.relocated)for(const t of y)w(e,t);for(let n=0;n<t;n++){if(e.relocated||v[n].relocated)w(v[n],e)}}for(const t of f){if(t.mode!=="fit"||!t.to||t.failed)continue;const{out:e,to:n,x:a}=t
;e.after=r(n.a,n.b);e.minutes=t.n;e.label=t.name;e.changed=!a||a.a!==n.a||a.b!==n.b||t.name!==(t.row.label||t.row.title);if(e.changed)e.outcome="adjusted"}const b=f.map(t=>t.out);return{moves:f,
result:{...n,rows:b,collisions:g,changed:b.filter(t=>t.changed).length}}}function C(e={}){const n=b(e.until||"");const{moves:a,result:s}=j(n,e.edits||{});t.set(s,{ctx:n,moves:a,options:Y(e),
snapshot:JSON.stringify(h(n.day)),review:JSON.stringify(s)});return s}function q(e,i){const{ctx:r,options:o}=i;const c=new Date,l=a(F(c));if(P(c)!==r.day)throw Error("已经切换记录日，请返回重新选择。")
;if(JSON.stringify(h(r.day))!==i.snapshot)throw Error("相关任务、计时或日程已经变化，请返回核对后再预览。");let d=C(o);if(!d.errors.length&&n(d.rows,e.rows))return
;const u=i.moves.filter(t=>t.mode==="fit"&&t.out.changed&&t.to&&t.to.a<l);const f=Y(o);const m=u.filter(t=>!!f.edits[t.row.id].start);if(m.length&&r.cutoff>l){
for(const t of m)f.edits[t.row.id].start="";d=C(f);for(const e of m){const n=t.get(d).moves.find(t=>t.row.id===e.row.id);if(n?.to)f.edits[e.row.id].start=s(n.to.a)}d=C(f)}
const y=u[0]||i.moves.find(t=>!n(t.out,p(d.rows,t.row.id)));const v=y&&t.get(d).moves.find(t=>t.row.id===y.row.id);let g;if(u.length){
g="「"+y.row.title+"」原定 "+s(y.to.a)+" 开始，时间已过。"+(v?.to?"现在可以从 "+s(v.to.a)+" 开始，请核对后再确认。":"请返回调整开始时间或时长。")}else{g=d.errors[0]||(y?"「"+y.row.title+"」的可用时间已变化，请核对新安排。":"可用时间已变化，请重新预览。")}t.delete(e)
;throw Object.assign(Error(g),{preview:d,options:f})}function M(t,e){if(!t.to)return[];const n=t.x?.slot.parts||[],a=n[0]?.row;const r=t.to.a,o=t.to.b,c=i(e,r);const l=i(e,o-1)!==c
;const d=l?a?.spanId||V():null;const u=(e,s,i)=>{const r=n[e]?.row||a;const o={...r||{cat:zo(),src:"task",flex:true,taskId:t.task.id,label:t.task.title},id:n[e]?.row?.id||V(),start:s,end:i}
;if(d)o.spanId=d;else delete o.spanId;if(t.name&&t.name!==(t.row.label||t.row.title)){o.label=t.name;o.editedLabel=true}return o};const p=l||s(o)==="00:00"?"24:00":s(o);const f=[{date:c,
row:u(0,s(r),p)}];if(l)f.push({date:z(c,1),row:u(1,"00:00",s(o))});return f}const T=()=>{const t=new Set;return u().slice().reverse().map(e=>{const n=!e.undoneAt&&!t.has(e.day)
;if(!e.undoneAt)t.add(e.day);return{...Y(e),canUndo:n}})};function N(){if(jd||Cd)throw Error("浏览器里的记录已变化，请先刷新。");if(e)throw Error("正在保存，请稍候。")}async function L(t,n){e=true;try{await Tr(t,h(n))
}finally{e=false}}function _(t,e){return Object.fromEntries(e.map(e=>[e,t.primary?.[e]||""]))}function R(t,e){if(!t.primary)t.primary={};for(const n of e){
const e=t.tasks.filter(t=>t.day===n&&!t.done&&!t.cancelled);const a=p(e,t.primary[n])||e[0];if(a)t.primary[n]=a.id;else delete t.primary[n]}}function H(t,e,n,a){return{
tasks:t.filter(t=>!!t.task).map(t=>Y(p(e.tasks,t.task.id))),primary:_(e,a),parts:t.flatMap(t=>t.parts.map(t=>({...Y(t),index:n(t.date).findIndex(e=>e.id===t.row.id)}))),
hadPlan:a.map(t=>[t,Array.isArray(S.days[t]?.plan)])}}function B(){const t=new Map;function e(e){if(!t.has(e)){const n=G(e);n.plan=n.plan||[];t.set(e,n)}return t.get(e)}return{remove({date:t,row:n}){
const a=e(t);a.plan=a.plan.filter(t=>t.id!==n.id)},insert({date:t,row:n,index:a}){const s=e(t);if(s.plan.some(t=>t.id===n.id))throw Error("有安排已改变，请刷新核对。");s.plan.splice(a??s.plan.length,0,Y(n))},
rows(e){return t.get(e)?.plan||Fo(e)},batch(e=[]){const n=new Map(e);return[...t].map(([t,e])=>{if(n.get(t)===false&&!e.plan.length)delete e.plan;return["days",t,e]})}}}
const J=t=>(t.outing?.route||[]).map(t=>[t.id,t.scene]);const U=t=>[t.name,[...t.owners].sort(),t.sources.map(t=>[t.taskId,t.day,t.placeId]).sort()];function W(t,e,n){
const a=new Set((e.requirements||[]).filter(t=>n.has(t.taskId)).map(t=>t.id));const s=e.checked.filter(t=>a.has(t)),i=e.skipped.filter(t=>a.has(t))
;const r=(e.outing?.decisions||[]).filter(t=>a.has(t.id));const o=t.inventory(e).all,c=[];for(const n of new Set([...r.map(t=>t.id),...s,...i])){const a=o.get(n),s=t.decision(e,n);if(a)c.push({id:n,
basis:U(a),...s?{mode:s.mode,scene:s.scene}:{}})}return{scene:e.scene,tripCount:S.meta.tripHistory?.trips?.length||0,checked:s,skipped:i,route:J(e),items:c}}function K(t,e,a,s){const i=s.marks
;if(!i||e.trip||P()!==s.day||e.scene!==i.scene||(S.meta.tripHistory?.trips?.length||0)!==i.tripCount||!n(i.route||[],J(e)))return a;const r=new Set(t.items(e).map(t=>t.id))
;const o=t.inventory(a).all,c=new Set;for(const s of i.items||[]){const{id:i,basis:r,mode:l,scene:d}=s,u=o.get(i)
;if(!u||!n(r,U(u))||t.decision(e,i)||e.checked.includes(i)||e.skipped.includes(i))continue;if(l){a=t.update(a,"decision",{id:i,mode:l,scene:d});if(t.decision(a,i)?.mode!==l)continue}c.add(i)}
const l=new Set(t.items(a).map(t=>t.id));for(const t of["checked","skipped"]){
for(const e of i[t])if((!i.items||c.has(e))&&!r.has(e)&&l.has(e)&&!a.checked.includes(e)&&!a.skipped.includes(e))a[t].push(e)}return a}function $(t,e,a,s=false){const i=Md.model,r=i.current()
;const o=(r.requirements||[]).filter(t=>e.has(t.taskId)&&t.used);if(!s){a.used=Y(o);if(!r.trip)a.marks=W(i,r,e)}else if(a.used?.length){r.requirements=[...r.requirements||[],...Y(a.used)]}
let c=i.syncPlans(r,Y(t.tasks));if(s)c=K(i,r,c,a);if(!n(c.trip?.bag,r.trip?.bag))throw Error("随身物品有变化，请重新核对。");return["meta",Ad,c]}async function X(e){N();const n=t.get(e)
;if(!n||n.review!==JSON.stringify(e))throw Error("请重新预览后再确认。");const{moves:a,ctx:s}=n,i=s.day;if(e.errors.length)throw Error(e.errors[0]);if(!e.changed)throw Error("还没有需要更改的安排。");q(e,n)
;const r=new Date;const o=a.filter(t=>t.out.changed),c=z(i,1);const l=[i,c,z(i,2)];const p=Y(S.meta.planning||{tasks:[]}),f=B();const m=o.map(t=>({...t,parts:t.x?.slot?.parts||[]}))
;const h=H(m,p,Fo,l);h.neighbours=h.parts.flatMap(t=>Fo(t.date).filter(e=>e.id!==t.row.id&&or(e,t.row)).map(e=>({date:t.date,row:Y(e)})));const y={id:V(),day:i,at:r.toISOString(),rows:Y(e.rows),
fixed:Y(e.fixed),before:h};const v=new Set(o.filter(t=>t.mode==="tomorrow"&&t.task).map(t=>t.task.id));for(const t of h.parts)f.remove(t);const g=o.map(t=>({...t,parts:M(t,i)}))
;for(const t of g)for(const e of t.parts)f.insert(e);const w=f.batch();if(v.size){for(const t of p.tasks){if(!v.has(t.id))continue;(p.moves??=[]).push({id:t.id,title:t.title,from:i,to:c,
at:r.getTime(),adjustmentId:y.id});t.day=c;if(p.home?.selected===t.id){y.selected=Y(p.home);delete p.home.selected}}R(p,[i,c]);w.push(["meta","planning",p],$(p,v,y))}y.after=H(g,p,f.rows,l)
;delete y.after.hadPlan;const b={...S.meta.reflows,records:u().slice(),original:{...S.meta.reflows?.original}};if(!b.original[i]){b.original[i]={at:y.at,
parts:s.spans.filter(t=>t.a<1440&&t.b>0).flatMap(t=>Y(t.slot.parts)),tasks:Y(d().filter(t=>t.day===i))}}b.records.push(y);w.push(["meta","reflows",b]);await L(w,i);t.delete(e);return Y(y)}
async function Q(t){N();const e=u(),a=e.findIndex(e=>e.id===t),s=e[a];if(!s||s.undoneAt||e.some((t,e)=>e>a&&t.day===s.day&&!t.undoneAt))throw Error("请先撤销这一天最近的一次调整。");const i={...S.meta.reflows,
records:e.slice()},r={...s},{before:o,after:l,day:d}=r;i.records[a]=r;const f=()=>{throw Error("相关任务或时段已修改，已保留新的内容，不能直接撤销。")};const h=new Set(l.tasks.map(t=>t.id))
;const y=new Set([...l.parts,...o.parts].map(t=>t.row.id));const v=S.meta.timer;if(v&&(h.has(v.taskId)||y.has(v.planId)))throw Error("相关任务还在计时，请先停止计时。");const w=Y(S.meta.planning||{tasks:[]})
;for(const t of l.tasks)if(!n(t,p(w.tasks,t.id)))f();const b=new Map(l.parts.map(t=>[c(t.date,t.row.id),t.row]));for(const t of m(d)){for(const e of Fo(t)){if(!y.has(e.id)&&!h.has(e.taskId))continue
;const a=c(t,e.id);if(!n(e,b.get(a)))f();b.delete(a)}}if(b.size)f();const k=B();for(const t of l.parts)k.remove(t);for(const t of o.parts){for(const e of k.rows(t.date)){
if(g(e)&&or(t.row,e)&&!(o.neighbours||[]).some(a=>a.date===t.date&&n(e,a.row)))f()}}for(const t of o.parts.slice().sort((t,e)=>t.index-e.index))k.insert(t);const x=k.batch(o.hadPlan),I=new Set
;for(const t of o.tasks){const e=p(w.tasks,t.id);if(e.day===t.day)continue;I.add(t.id);e.day=t.day}if(I.size){w.moves=(w.moves||[]).filter(e=>e.adjustmentId!==t);for(const t of[d,z(d,1)]){
if(l.primary[t]===o.primary[t])continue;if((w.primary[t]||"")!==l.primary[t])f();if(o.primary[t])w.primary[t]=o.primary[t];else delete w.primary[t]}
if(r.selected&&w.home?.key===r.selected.key&&!w.home.selected)w.home.selected=r.selected.selected;x.push(["meta","planning",w],$(w,I,r,true))}r.undoneAt=(new Date).toISOString()
;x.push(["meta","reflows",i]);await L(x,d);return Y(r)}return{info:k,preview:C,apply:X,undo:Q,history:T,occupies:g,checkMove:E,checkRestore:D}})();const Nd=(()=>{const t="stream20-plan-drafts",e={
day:P(),part:"daily",edit:null,busy:false,mini:"",stopped:"",lastDay:P()};const n=(()=>{try{return JSON.parse(le.getItem(t))||{}}catch{return{}}})()
;document.addEventListener("stream20:loaded",()=>Object.assign(n,Dt.inputs[t]||{}));const a=()=>{try{le.setItem(t,JSON.stringify(n))}catch{rt("草稿仅在本页保留，请及时保存。")}};const s=(t,e)=>t.find(t=>t.id===e)
;const i=()=>({version:1,tasks:[],primary:{},directions:[],focuses:[],moves:[],...S.meta.planning});const r=()=>Md.model;const o=(t,e=i())=>e.tasks.filter(e=>e.day===t);const c=Wo
;const l=(t,e)=>s(o(t,e).filter(c),e.primary[t])||o(t,e).find(c);const d=t=>t===P()?"今天":t===z(P(),1)?"明天":t===z(P(),-1)?"昨天":U(t);const u=(t,e)=>e.placeId?r().place(t,e.placeId):null
;const p=(t,e)=>e.placeId&&!r().enabled(t.places).some(t=>t.id===e.placeId);const f=(t,e)=>(u(t,e)?.name||e.placeName||"原地点")+(u(t,e)?"已停用":"已删除")
;const m=(t,e)=>[t.when,u(e,t)?.name||t.placeName].filter(Boolean).map(_).join(" · ")
;const h=t=>'<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="'+t+'"/></svg>'
;const y=h("M4 12h16M12 4v16"),v=h("m9 6 6 6-6 6"),g=h("m6 9 6 6 6-6"),w=h("m4 12 5 5 11-11");const b=(t,e,n="",a="")=>'<button type="button" data-do="'+t+'" class="'+n+'" '+a+">"+e+"</button>"
;const k=t=>'<button type="submit" class="leaf-primary">'+t+"</button>";const x=(t,e,n)=>'<option value="'+_(t)+'"'+(t===n?" selected":"")+">"+_(e)+"</option>"
;const I=(t,e)=>'<section class="leaf" data-day="'+_(t)+'">'+e+"</section>";const E=(t,e)=>'<div class="leaf-head"><h1>'+t+"</h1>"+e+"</div>"
;const D=(t,e,n,a="",s=200)=>"<label>"+e+'<input name="'+t+'" maxlength="'+s+'" autocomplete="off" placeholder="'+_(n)+'" value="'+_(a)+'"></label>';const O=t=>'<p class="leaf-note">'+t+"</p>"
;const j=(t,e,n,a)=>"<label>"+e+'<textarea maxlength="480" rows="2" name="'+t+'" placeholder="'+_(n)+'">'+_(a)+"</textarea></label>";function C(){if(jd||Cd)throw Error("记录已变动或无法读取。请先刷新，草稿会保留。")}
async function q(t,e=[],n=true,a=[],s=[]){C();const i=[["meta","planning",t],...e];if(n)i.push(["meta",Ad,r().syncPlans(r().current(),t.tasks)]);await Tr(i,a,s)}function M(t){
return[P(),t.trip?.id||"room",t.scene,t.trip?.stop||0].join("/")}const T=()=>e.part==="week"?"week:"+e.day:e.day;const N=()=>n[T()];const R=()=>e.edit||N()?.id||"";function B(t){e.day=t;e.part="daily"
;e.edit=null;render(true)}function W(t){const e=Object.fromEntries(new FormData(t));if(t.id==="plan-form"){n[t.dataset.day]={id:t.dataset.edit,fields:e,
details:!t.querySelector(".leaf-details").hidden,timing:!t.querySelector(".leaf-timing").hidden}}else{const a="week:"+t.dataset.day;n[a]={...n[a],[t.id]:e}}a()}function $(t){return o(t).length>0}
function G(t,e,n){const a=s(e.tasks,n),i=N()?.id===n?N():null,o=r().current();const c=a&&Yo(a);const u={title:"",...a,items:a?r().itemText(o,a):"",slot:c?.id||"",start:c?.start||"",end:c?.end||"",
cat:c?.cat||zo(),flex:c?.flex===true?"flex":"fixed",...i?.fields};const m=Vo(t,n),h=!!(i?.details||!i&&a&&(a.first||a.criteria||a.items?.length||a.placeId||a.mini||a.when||a.focusId))
;const y=!!(i?.timing||!i&&c);const w=r().enabled(o.places);const I=p(o,u);const E=e.focuses.filter(e=>e.week===J(t)||e.id===u.focusId);const C=a?"编辑这件事":!l(t,e)?d(t)+"，你最想完成什么？":"还想做些什么？"
;const q=c?"时序 · "+c.start+" – "+c.end:"安排具体时间"
;return'<form id="plan-form" data-day="'+t+'" data-edit="'+_(n)+'">'+'<div class="leaf-scroll"><h2 class="leaf-question">'+C+"</h2>"+'<textarea name="title" aria-label="计划内容" required rows="2" maxlength="240" enterkeyhint="done" placeholder="写下一件想完成的事">'+_(u.title)+"</textarea>"+(u.focusId?O("本周重点　"+_(s(e.focuses,u.focusId)?.title)):"")+b("details","第一步、地点与准备"+g,"leaf-fold",'aria-expanded="'+h+'"')+'<div class="leaf-details" '+(h?"":"hidden")+">"+j("first","坐下来，第一步做什么？","从一个看得见的动作开始",u.first)+j("mini","只有 10 分钟时","先做哪一小部分？",u.mini)+j("criteria","怎样才算完成？","写下你想看到的结果",u.criteria)+D("when","准备什么时候开始？","比如，午饭后",u.when)+'<label>在哪里做？<select name="placeId">'+x("",I?"不限定地点（当天各处）":"不限定地点",u.placeId)+w.map(t=>x(t.id,t.name,u.placeId)).join("")+(I?x(u.placeId,f(o,u)+" · 暂不关联",u.placeId):"")+"</select></label>"+(I?'<p class="leaf-missing" id="location-note">保留原地点时，物品不会加入出门清单。选好新地点后点「保存计划」。</p>':"")+D("items","需要带上什么？","用顿号分开，加入对应的出门清单",u.items,480)+(E.length?'<label>关联本周重点<select name="focusId">'+x("","独立安排",u.focusId)+E.map(t=>x(t.id,t.title,u.focusId)).join("")+"</select></label>":"")+"</div>"+b("timing",q+g,"leaf-fold",'aria-expanded="'+y+'"')+'<div class="leaf-timing" '+(y?"":"hidden")+">"+'<label>关联已有时序<select name="slot">'+x("","自行填写",u.slot)+m.map(t=>x(t.id,U(t.date)+" "+t.start+"–"+t.end+" "+t.label,u.slot)).join("")+"</select></label>"+'<div class="leaf-pair"><label>开始'+Er('name="start"',"开始时间",u.start,true)+"</label><label>结束"+Er('name="end"',"结束时间",u.end,true)+"</label></div>"+'<div class="leaf-pair"><label>时序分类<select name="cat">'+Lr(u.cat)+"</select></label>"+'<label>重新安排时<select name="flex">'+x("fixed","固定安排",u.flex)+x("flex","可以调整",u.flex)+"</select></label></div>"+O("结束早于开始时跨午夜。凌晨 4 点前开始的安排记在次日凌晨。")+b("unslot","清除时间关联","leaf-plain")+"</div>"+'<p class="leaf-error" role="alert"></p></div>'+'<div class="leaf-foot">'+(n==="new"&&!$(t)?b("week","本周重点"+v):b("discard","取消编辑"))+k("保存计划")+"</div></form>"
}function X(t,e){const n=i(),a=s(n.focuses,t.focusId),o=s(n.directions,a?.directionId);const c=Yo(t),l=Go(t),d=r().itemText(e,t)
;const u=[m(t,e),c?'<a href="#tl?date='+_(c.date)+'">'+_(c.start)+" – "+_(c.end)+"</a>":"",l.elapsedMs?"已投入 "+Xo(l):"",l.running?"计时中":""].filter(Boolean)
;return(u.length?O(u.join("　")):"")+(d?O("带上　"+_(d)):"")+(a?b("week","本周 · "+_(a.title)+v,"leaf-trace",'data-focus="'+_(a.id)+'" title="'+_(o?.title)+'"'):"")}function Q(t,e,n,a,s){
const i=!c(t),r=uc.resolve(t);const o=!i&&p(s,t);const l=o?'<p class="leaf-missing">'+_(f(s,t))+(t.items?.length?"，物品暂未加入出门清单。":"。")+"</p>"+b("relink","重新选择地点"+v,"leaf-direct"):""
;const d=i?t.cancelled?b("restore","恢复计划"):b("done","撤销完成"):(e?"":b("main","设为最重要"))+b("done","标记完成")+(t.day<=P()?b("move","移到明天"):"")+(t.day!==P()?b("toToday","移到今天"):"")+(n>0?b("up","上移"):"")+(n<a-1?b("down","下移"):"")+b("cancelTask","取消计划")
;return'<article data-task="'+_(t.id)+'" class="leaf-task '+(e?"prime":"")+'">'+(e?'<div class="leaf-kicker">最重要的一件事</div>':"")+'<div class="leaf-title">'+b("edit",_(t.title),"leaf-name")+(e?'<span class="leaf-edit" aria-hidden="true">编辑</span>':"")+"</div>"+(c(t)&&sc(t.id)?at.inPlan(t):e&&r.step!==t.title?'<div class="leaf-first"><small>'+(r.source==="first"?"第一步":r.source==="running"?"正在做":"这次先做")+"</small>"+_(r.step)+"</div>":"")+(e||i||o?X(t,s):"")+l+'<div class="leaf-tools">'+(e&&t.day===P()?b("focus","去行动"+v,"leaf-direct"):"")+(i?d:b("done","完成")+'<details class="leaf-ops"><summary>更多操作'+g+"</summary><div>"+d.replace(b("done","标记完成"),"")+"</div></details>")+"</div></article>"
}function Z(t,e){const a=o(t,e),i=l(t,e),u=a.filter(t=>c(t)&&t!==i);const p=a.filter(t=>!c(t)),f=e.moves.filter(e=>e.from===t);const m=R()||(!a.length?"new":"");const h=m==="new"||s(a,m)
;const w=(e,a)=>b(a,d(e)+(e!==t&&n[e]?.fields?.title?'<span class="draft-dot" aria-label="有草稿"></span>':""),"",'aria-pressed="'+(t===e)+'"')
;const k='<button type="button" class="leaf-date" aria-label="选择计划日期" aria-haspopup="dialog" data-schedule="date" id="plan-date" value="'+t+'">'+U(t)+" · "+K(t)+g+"</button>"
;const x=E(k,'<div class="leaf-tabs">'+w(P(),"today")+w(z(P(),1),"tomorrow")+"</div>")
;const D=f.length?'<details class="leaf-moved"><summary>已改期 · '+f.length+" 件"+g+"</summary>"+f.map(t=>O(_(t.title)+" → "+U(t.to))).join("")+"</details>":""
;if(h)return I(t,x+G(t,e,m).replace('<p class="leaf-error"',(a.length?"":D)+'<p class="leaf-error"'));const j=r().current()
;return I(t,x+'<div class="leaf-scroll">'+(i?Q(i,true,0,1,j):'<h2 class="leaf-question">'+d(t)+"的安排</h2>")+(u.length?"<h3>其他事情</h3>"+u.map((t,e)=>Q(t,false,e,u.length,j)).join(""):"")+(p.length?"<h3>已完成与已取消</h3>"+p.map(t=>Q(t,false,0,0,j)).join(""):"")+D+"</div>"+'<div class="leaf-foot">'+b("week","本周重点"+v)+b("new",y+"再写一件","leaf-primary")+"</div>")
}function tt(t,n){const a=N(),i=J(t),r=n.directions.filter(t=>!t.paused),o=s(n.directions,e.dir);const c=a?.["direction-form"]||o||{},l=a?.["focus-form"]||{};const u=E("本周重点",b("daily","返回"+d(t)+v))
;const p=U(i)+" — "+U(z(i,6));const f=n.focuses.filter(t=>t.week===i||t.id===e.trace);return I(t,u+'<div class="leaf-scroll leaf-week">'+O(p)+f.map(e=>{
const a=n.tasks.filter(t=>t.focusId===e.id),i=s(n.directions,e.directionId)
;return'<article data-week="'+_(e.id)+'">'+(i?O("方向　"+_(i.title)+(i.paused?" · 已暂停":"")):"")+"<h2>"+_(e.title)+"</h2>"+a.map(t=>O(U(t.day)+"　"+_(t.title)+(t.done?"　已完成":t.cancelled?"　已取消":""))).join("")+b("derive","写成"+d(t)+"的行动"+v,"leaf-direct")+"</article>"
}).join("")+'<form id="focus-form" data-day="'+t+'">'+D("title","这周希望推进什么？","写下一件具体的事",l.title)+(r.length?'<label>长期方向<select name="directionId">'+r.map(t=>x(t.id,t.title,l.directionId)).join("")+x("","暂不关联",l.directionId)+"</select></label>":"")+k("保存重点")+"</form><h3>长期方向</h3>"+n.directions.map(t=>'<article data-direction="'+_(t.id)+'">'+_(t.title)+(t.paused?"（已暂停）":"")+'<div class="leaf-tools">'+b("dirEdit","修改")+b("pause",t.paused?"恢复方向":"暂停方向")+"</div></article>").join("")+'<form id="direction-form" data-day="'+t+'">'+D("title",o?"修改长期方向":"未来想往哪里走？","可选，随时可以调整",c.title)+'<input type="hidden" name="directionKey" value="'+_(c.directionKey||c.id)+'">'+k(o?"保存修改":"添加方向")+"</form></div>")
}function nt(){const t=i();return e.part==="week"?tt(e.day,t):Z(e.day,t)}const at=(()=>{const t="stream20-interrupt-draft",n="stream20-quick-draft",a="stream20-flow-draft";let l="",d="";const u=()=>{
const t=S.meta.reflows?.records?.at(-1);return[t?.id,t?.undoneAt].join("/")};function p(){try{if(D.flow){l||=V();const t=JSON.stringify({...D.flow,owner:l,revision:u()});le.setItem(a,t)}else{
if(m(a)?.owner===l)le.removeItem(a);l="";d=""}}catch{rt("浏览器无法保存日程草稿，请在关闭前核对。")}}function f(){d="";try{const t=m(a);if(t?.day===P()&&t.edits&&typeof t.edits==="object"){l=t.owner||V()
;if(t.revision===u()){const e=new Map(Td.info().tasks.map(t=>[t.id,t]));const n=Object.entries(t.edits).filter(([t,n])=>{const a=e.get(t);return a&&n.original===JSON.stringify([a.title,a.start,a.end])
});d=n.length<Object.keys(t.edits).length?"有事项已变动，只恢复了仍匹配的输入。请重新核对。":"已找回上次的输入，请重新预览。";return{day:t.day,until:t.until,edits:Object.fromEntries(n)}}d="上次预览后日程已经更新。请按当前安排重新选择。"}}catch{
d="上次的日程草稿未能读取。原计划未受影响。"}return{day:P(),until:"",edits:{}}}const m=t=>{try{return JSON.parse(le.getItem(t)||"null")}catch{return null}};function y(t,e){try{
e?le.setItem(t,JSON.stringify(e)):le.removeItem(t)}catch{rt("浏览器不能保存草稿，请先保存再关闭。")}}const w=h("M3 11a9 9 0 1 1 3.1 7.6M3 4v7h7");const k=h("M4 12h16m-6-6 6 6-6 6");const I=h("m15 5-7 7 7 7")
;const E=m(t);const D={panel:E?.taskId?"pause":"",pause:E,minutes:null,quick:m(n)||{},current:null,place:null,custom:false,summary:false,flow:null,preview:null,editStep:false,autofocus:false}
;document.addEventListener("stream20:loaded",()=>{D.pause=m(t);D.panel=D.pause?.taskId?"pause":"";D.quick=m(n)||{}});const j=()=>s(i().tasks,D.pause?.taskId)
;const T=()=>ft==="home"&&document.body.dataset.space!=="nature";const N=(t,e,n="",a="")=>b(t,e,n,a);const R=(t,e,n="")=>N(t,e,"leaf-primary",n);const B=()=>N("restart",w+"重新开始","restart-link")
;const z=t=>{const e=Xo(Go(t));return e?"此前已投入 "+e:""};const J=t=>uc.resolve(t).step;const W=t=>'<p class="return-words">'+_(J(t))+"</p>";const K=t=>{
const e="<span>"+(uc.resolve(t).source==="chosen"?"这次先做":"上次停在这里")+"</span>"+_(J(t));return t.day>P()?'<div class="find-resume">'+e+"</div>":N("findResume",e+v,"find-resume")};function $(t){
const e=ac(t.id);if(!e||!e.note||sc(t.id))return"";return'<details class="previous-words"><summary>查看上次的说明'+g+"</summary><p>"+_(e.note)+"</p>"+N("editResume","修改说明")+"</details>"}
function G(t,e,n,a,s){const i=Yo(t),r=z(t),o=uc.resolve(t).source==="chosen";const c=(t,e)=>e?"<div><b>"+t+"</b><span>"+_(e)+"</span></div>":""
;return B()+'<section class="leaf action-page rejoin-page" data-active="'+_(t.id)+'">'+n+'<div class="leaf-scroll">'+st(s)+'<div class="leaf-caption"><span>'+(o?"这次先做":e.note?"上次停在这里":"上次的行动")+"</span>"+a+"</div>"+'<h1 class="return-title">'+_(t.title)+"</h1>"+W(t,e)+'<div class="return-facts">'+(r?'<a href="#tl?date='+H(new Date(e.at))+'">'+r+v+"</a>":"")+"</div>"+'<details class="original-task"><summary>原计划与完成标准'+g+"</summary>"+(o?c("上次说明",e.note):"")+c("目标",t.title)+c("第一步",t.first)+c("完成标准",t.criteria)+c("最小行动",t.mini)+c("时机",t.when)+c("计划时段",i&&U(i.date)+"　"+i.start+" – "+i.end)+N("finishTask","已经完成")+"</details>"+'</div><div class="leaf-foot">'+N("editResume",e.note?"修改说明":"补一句话")+R("resumeTask","接着做"+k)+"</div></section>"
}function X(t){const e=L("#restart-error");if(!e)return rt(t);e.textContent=t;if(D.panel==="compare"||D.panel==="history")e.setAttribute("tabindex","-1")}function Q(t,e=false){D.panel=t;D.autofocus=e
;render(true);if(t&&t!=="flow")L(".leaf-scroll")?.scrollTo({top:0,behavior:"instant"});if(e)Z()}function Z(){const t=L("#pause-note")||L("#quick-step")||L("#quick-title")||L("#own-minutes")
;if(!t||!T())return;t.focus({preventScroll:true});if(t.type!=="number")t.setSelectionRange?.(t.value.length,t.value.length);D.autofocus=false}function tt(t,e,n="",a="",s="restartBack"){
const i=N(s,I+(s==="pauseCancel"?"取消":s==="restartBack"?"今天":"返回"),"restart-back")
;return'<section class="leaf action-page restart-page" id="restart-page" data-panel="'+D.panel+'">'+'<div class="leaf-head">'+i+"<h1>"+t+"</h1>"+(a||"<i></i>")+"</div>"+'<div class="leaf-scroll">'+e+'</div><p id="restart-error" role="alert"></p>'+(n?'<div class="leaf-foot">'+n+"</div>":"")+"</section>"
}function et(){const t=D.pause,e=j();const n=ge.pendingPause()?.id===t.id;const a=!e||!c(e)||!n&&!t.edit&&t.timerStart&&t.timerStart!==S.meta.timer?.startISO;const s=!!t.timerStart&&!t.edit
;const i='<label class="pause-question" for="pause-note">回来先接着做什么？</label>'+'<textarea id="pause-note" maxlength="1200" rows="4" spellcheck="false" placeholder="可以只写几个字">'+_(t.note||"")+"</textarea>"
;const r=n?"已找回中断草稿。请到「我的记录」核对 "+F(t.at)+" 的中断时刻，再保存说明。":a?"这件事或计时已变动。文字已保留，可复制后返回今天。":t.edit?"上次停在 "+U(H(new Date(t.at)))+" "+F(t.at):s?"按 "+F(t.at)+" 停表，填写的时间不计入任务。":"保留这句话，不增加计时记录。"
;const o=!t.note?.trim()
;return tt(t.edit?"修改说明":"被打断了",'<p class="pause-task">'+_(e?.title||t.display||"原任务")+"</p>"+i+O(r),n?R("pauseSave","核对中断时间"):a?N("pauseCancel","返回今天")+R("copyPause","选中文字"):'<span class="pause-moment">'+(s?F(t.at)+"　停在这里":"")+"</span>"+R("pauseEmpty","先停下",!o||t.edit?"hidden":"")+R("pauseSave",t.edit?"保存修改":s?"保存并停下":"保存说明",o&&!t.edit?"hidden":""),"","pauseCancel")
}function nt(){if(D.pause&&ge.pendingPause()?.id===D.pause.id){D.autofocus=false;Q("");return}if(m(t)?.id===D.pause?.id)y(t,null);D.pause=null;D.autofocus=false;e.stopped="";e.mini="";Q("")}
function at(e,n){const a=ge.pendingPause();if(a){D.pause={...a};Q("pause",true);return}if(!e||!c(e))throw Error("请选择一件未完成的事。");D.pause={...cc(e,n),display:e.title};y(t,D.pause);Q("pause",true)}
async function it(){const e=D.pause;if(!e)return;const n=L("#pause-note")?.value??e.note;e.note=n;y(t,e);if(ge.pendingPause()?.id===e.id){location.hash="records";return}C();await dc({...e,
note:n.trim()},nt)}const ct=t=>D.place??(t.trip?.phase==="arrived"?t.scene:"");function lt(t,e=Td.info()){const n=new Set(e.fixed.filter(t=>!t.active&&t.taskId).map(t=>t.taskId))
;const a=i(),s=P(),r=ct(t);const l=t=>{const e=sc(t.id);return(e?.note?32:e?12:0)+(t.id===a.primary[s]?16:0)+(t.placeId&&t.placeId===r?4:0)+(D.minutes<=15&&t.mini?2:0)}
;return o(s,a).filter(t=>c(t)&&!n.has(t.id)&&(!r||!t.placeId||t.placeId===r)).sort((t,e)=>l(e)-l(t)||String(sc(e.id)?.at||"").localeCompare(sc(t.id)?.at||""))}function ut(t){const e=ct(t)
;return'<label class="leaf-picker restart-place">'+_(r().place(t,e)?.name||"选地点")+g+'<select id="restart-place" aria-label="我现在的位置">'+x("","不限地点",e)+r().enabled(t.places).map(t=>x(t.id,t.name,e)).join("")+"</select></label>"
}const pt=t=>t>=60?Math.floor(t/60)+" 小时"+(t%60?" "+t%60+" 分钟":""):t+" 分钟"
;const mt=()=>'<label for="quick-title" class="start-question">接下来想做什么？</label>'+'<textarea id="quick-title" rows="2" maxlength="240" enterkeyhint="done" placeholder="写下一件事">'+_(D.quick.title||"")+"</textarea>"
;const ht=()=>N("replan","调整接下来的安排"+v,"schedule-link")+N("rest","去看溪流");function vt(t){const e=Td.info(),n=e.gap,a=e.next;const s=lt(t,e).length>0
;const i='<div class="room"><div class="room-now"><span>现在</span><time>'+_(e.now)+"</time></div>"+(a?'<div class="next-fixed"><span>'+(n===0?"正在进行":"下一项固定安排")+"</span><b>"+_(a.start)+"　"+_(a.title)+"</b></div>":"")+"</div>"
;const r=a&&n!=null&&n>0?'<p class="open-gap">在这之前，还有 <b>'+pt(n)+"</b></p>":O(n===0?"目前有固定安排，请按实际情况选择。":"还没有明确的下一项固定安排。")
;const l=t=>'<button type="button" data-minutes="'+t+'" '+(n>0&&t>n?"disabled":"")+">"+t+" <small>分钟</small></button>"
;const d='<div class="choices">'+[5,10,15,30,60].map(l).join("")+N("custom","自定义","",'aria-expanded="'+D.custom+'"')+"</div>"
;const u=D.custom?'<div class="own-minutes"><label><input id="own-minutes" type="number" inputmode="numeric" step="1" min="1" max="1440" placeholder="实际可用分钟" aria-label="实际可用分钟" value="'+_(D.own||"")+'"></label>'+N("useOwn","选好了"+v)+"</div>":""
;let p=i+(s?r+"<h2>现在可以拿出多长时间？</h2>"+d+u:(a?r:"")+(o(P()).some(e=>c(e)&&e.placeId&&ct(t)&&e.placeId!==ct(t))?O("这里暂时没有匹配的行动，可以切换地点。"):"")+mt())
;if(s)p+='<div class="fresh-links">'+N("writeQuick","直接写一件事"+v)+(S.meta.reflows?.records?.length?N("history","调整记录"):"")+"</div>";else p+='<div class="fresh-links">'+N("replan","调整安排"+v)+(S.meta.reflows?.records?.length?N("history","调整记录"):"")+"</div>"
;return tt("重新开始",p,s?ht():N("rest","去看溪流")+R("quickStart","开始行动"+k),ut(t))}function gt(t){if(!Number.isInteger(t)||t<1||t>1440)throw Error("请填入实际可用的分钟数。");const e=Td.info()
;if(e.gap>0&&t>e.gap)throw Error("离下一项固定安排只有 "+e.gap+" 分钟，请缩短这一次。");D.minutes=t;D.day=e.day;D.fixedAtPick=e.next?.id;D.gapAtPick=e.gap;D.editStep=false;D.current=lt(r().current(),e)[0]?.id
;Q(D.current?"offer":"write",!D.current)}function wt(t,e){const a=m(n)||{};if(t){const n=a.drafts??={};if(e==null)delete n[t.id];else n[t.id]={version:D.editBasis,text:e}
}else if(e==null)delete a.title;else a.title=e;delete a.steps;y(n,a);D.quick=a}const bt=t=>uc.resolve(t,{minutes:D.minutes});function kt(t){const e=lt(t),n=s(e,D.current)
;if(!n||D.panel==="write")return tt("重新开始",mt(),N("rest","去看溪流")+R("quickStart","开始行动"+k),"","chooseAgain");const{step:a,source:i}=bt(n),o=sc(n.id),c=i==="running"
;const l=D.editStep&&!c,d=D.quick.drafts?.[n.id];const u=l&&d?.version===uc.draftBasis(n)?d.text:a;const p=l?"写下眼前这一步":{mini:"可以先做这一小步",chosen:"这次先做",previous:"上次的行动",resume:"上次停在这里",
scheduled:"这次的安排",running:"正在做"}[i]||"现在可以从这里开始"
;const f='<div class="offer-time">这次拿出 <b>'+D.minutes+" 分钟</b>"+N("chooseAgain","修改")+"</div>"+'<p class="leaf-kicker">'+p+"</p>"+(l?'<textarea id="quick-step" maxlength="480" aria-label="这次先做" rows="3">'+_(u)+"</textarea>":'<h2 class="offer-step">'+_(u)+"</h2>")+(u!==n.title?O("所属计划　"+_(n.title)):"")+(n.placeId?O("地点　"+_(r().place(t,n.placeId)?.name||n.placeName)):"")+(!l?'<div class="fresh-links">'+(c?"":N("shrink","再缩小一点"+v))+N("rest","去看溪流")+"</div>":"")
;const m=l?N("keepOriginal","返回原行动")+R("shrink","保留这一步"):N("another","换一件")+R("quickStart",(c?"回到计时":o?"接着做":"开始行动")+k);return tt("重新开始",f,m,ut(t),"chooseAgain")}async function xt(){C()
;const t=r().current(),n=Y(i()),a=P();const o=!!L("#quick-title");const c=L("#quick-title")?.value.trim();let l=s(n.tasks,D.current);if(o){if(!c)throw Error("写下一件现在想做的事。");l={id:V(),day:a,title:c,
placeId:"",first:"",mini:"",criteria:"",when:"",items:[],createdAt:Date.now(),done:false,cancelled:false};n.tasks.push(l);ot(n,a)}else{if(!l||!s(lt(t),l.id))throw Error("今天的安排有变化，请返回重新选择。")
;const e=Td.info();if(e.day!==D.day||e.next?.id!==D.fixedAtPick||e.gap===0&&D.gapAtPick!==0)throw Error("已进入新的时段，请返回重新选择时间。")
;if(e.next&&e.gap>0&&e.gap<D.minutes)throw Error("现在离下一项安排还有 "+e.gap+" 分钟，请重新选时间。")}if(D.editStep&&!o)throw Error("请先保留或返回原行动。");const d=o?c:bt(l).step;n.home={key:M(t),selected:l.id,show:true,
viaRestart:true,step:d};const u=[["meta","planning",n]];const p=()=>{wt(o?null:l,null);D.current=null;e.mini="";e.stopped="";Q("")};if(Go(l).running){await Tr(u);p()}else await tc(l,false,{rows:u,
afterCommit:p,label:d,step:d})}function St(t){
return t.fixed.length?'<h3>保持不变</h3><div class="fixed-times">'+t.fixed.map(t=>"<div><time>"+_(t.start+"–"+t.end)+"</time><span>"+_(t.title)+"</span><small>"+_(t.why||"固定")+"</small></div>").join("")+"</div>":""
}function It(t){if(t.errors?.length)return _(t.errors[0]);if(t.available==null)return"由你决定最晚安排到几点。睡眠、用餐和路程请另留时间。";return"这段时间里，日程空白合计 "+pt(t.available)+"。只安排你选的事。"}function Et(){
const t=D.flow,e=Td.info(t.until);const n=e.tasks.map(e=>{const n=t.edits[e.id]||{},a=n.mode||"keep";const s=e.start?e.start+"–"+e.end+" · "+e.minutes+" 分钟":"未排时间"
;return'<article data-flow="'+_(e.id)+'" data-original="'+_(JSON.stringify([e.title,e.start,e.end]))+'"><div class="flow-line">'+"<div><strong>"+_(e.title)+"</strong><p>"+(e.primary?"重点　":"")+_(s)+"</p></div>"+'<select name="mode" aria-label="'+_(e.title)+' 的安排">'+x("keep","保留原样",a)+x("fit","调整时间",a)+(e.taskId?x("hold","暂时搁置",a):"")+x("tomorrow","移到明天",a)+"</select></div>"+'<div class="flow-fields" '+(a==="fit"?"":"hidden")+">"+'<div class="leaf-pair"><label>本次分钟数<input inputmode="numeric" type="number" min="1" max="1440" name="minutes" placeholder="手动填写" value="'+_(n.minutes??(e.minutes||""))+'"></label>'+'<label>从几点开始<input type="time" name="start" value="'+_(n.start)+'"></label></div>'+'<label>这次先做什么<input type="text" name="label" maxlength="160" placeholder="可选，保留原任务" value="'+_(n.label)+'"></label></div></article>'
}).join("")
;const a=(d?O(d):"")+'<div class="flow-until"><label for="flow-until">今天最晚安排到</label><input id="flow-until" type="time" value="'+_(t.until)+'" aria-label="今天最晚安排到"></div>'+'<p id="free-total" class="leaf-note">'+It(e)+"</p>"+(n?"<h3>可以调整</h3>"+n:O("没有可调整的事项。可在计划或时序里标明哪些时间可以调整。"))+St(e)+'<p class="leaf-note">原安排不会自动更改。填了截止时间，才会在这之前找连续空档。</p>'
;return tt("接下来的安排",'<form id="flow-form">'+a+"</form>",N("restartBack","放弃调整")+R("previewFlow","预览调整"+k,n?"":"disabled"),N("history","记录"),"chooseAgain")}function Dt(t){
const e=e=>t.querySelector("[name="+e+"]").value;const n=e("mode");const a={mode:n,original:t.dataset.original,minutes:e("minutes"),start:e("start"),label:e("label")};D.flow.edits[t.dataset.flow]=a
;t.querySelector(".flow-fields").hidden=n!=="fit"}function Ot(t,e=false){const n=t.rows.filter(t=>!e||t.changed)
;const a=t=>t.outcome||(t.reason?"failed":t.mode==="hold"?"held":t.mode==="tomorrow"?"tomorrow":t.changed?"adjusted":t.oldMinutes?"kept":"unscheduled");const s=t=>{
const e=t.before||"未排时间",n=t.after||"暂未安排";const s=t.reason==="时间冲突，请返回修改。";const i=s?(t.mode==="tomorrow"?"拟移至明天　":"原安排　")+e:t.reason
;const r=a(t)==="failed"?O(_(i).replace(/\d{2}:\d{2}–\d{2}:\d{2}/g,'<span class="time-pair">$&</span>')):'<div class="delta-time"><span>'+_(e)+"</span>"+(t.changed?k+"<b>"+_(n)+"</b>"+(t.oldMinutes&&t.minutes&&t.oldMinutes!==t.minutes?"<small>"+t.oldMinutes+" → "+t.minutes+" 分</small>":""):"")+"</div>"
;return'<article class="delta-row"><strong>'+_(t.title)+"</strong>"+(t.changed&&t.label&&t.label!==t.title?'<div class="new-label">'+_(t.label)+"</div>":"")+r+"</article>"};return Object.entries({
failed:"未能按要求调整",adjusted:e?"已调整":"本次调整",held:"暂时搁置",tomorrow:"移到明天",kept:"保持原安排",unscheduled:"原本未排时间"}).map(([t,e])=>{const i=n.filter(e=>a(e)===t)
;return i.length?"<h3>"+e+"</h3>"+i.map(s).join(""):""}).join("")}function At(){const t=D.preview
;const e=t.errors?.length?t.errors:!t.changed&&!t.rows.some(t=>t.outcome==="failed"||t.reason)?["没有需要变更的时段。"]:[];const n=[D.recheck,...e].filter(Boolean)
;const a=(n.length?'<div class="review-alert" role="alert">'+[...new Set(n)].map(t=>O(_(t))).join("")+"</div>":"")+Ot(t)+St(t)
;return tt("调整前后",a,N("replan","返回修改")+R("applyFlow",D.recheck?"确认新安排":"确认应用",t.errors?.length||!t.changed?"disabled":""),N("restartBack","放弃"),"replan")}function jt(t){const e=Td.history()
;const n=e.map((t,e)=>{const n=t.rows.filter(t=>t.changed);const a=t.canUndo?N("undoFlow",w+"撤销本次调整","undo-link",'data-key="'+_(t.id)+'"'):t.undoneAt?O("已撤销"):""
;return'<details class="flow-log" '+(e?"":"open")+"><summary>"+U(t.day)+"　"+F(t.at)+"　"+n.length+" 项"+g+"</summary>"+Ot(t,true)+a+"</details>"}).join("")
;return tt(t?"已调整":"调整记录",n||O("还没有确认过日程调整。"),N("replan","再调整")+R("restartBack","回到今天"),"",t?"restartBack":"chooseAgain")}function Ct(n,a){if(!D.panel)return"";if(D.panel==="pause"){
const n=D.pause,a=ac(n.taskId);if(!e.busy&&a&&(a.id===n.id||a.editId===n.id)){if(m(t)?.id===n.id)y(t,null);D.pause=null;D.panel="";return""}return et()}if(D.panel==="choose")return vt(a)
;if(D.panel==="offer"||D.panel==="write")return kt(a);if(D.panel==="flow")return Et();if(D.panel==="compare")return At();return jt(D.panel==="applied")}async function qt(t){
if(!t||!c(t)||t.day>P())return;const n=Y(i()),a=r().current();n.home={key:M(a),selected:t.id,show:true,viaRestart:true,fromPast:t.day<P()};await q(n,[],false);e.mini="";e.stopped=""
;if(!D.pause)D.panel="";location.hash="home"}const Mt={interrupt:t=>at(t,false),editResume:t=>at(t,true),pauseCancel:nt,pauseSave:it,pauseEmpty:it,copyPause:()=>{L("#pause-note").select()},
resumeTask:async t=>{if(!t||!sc(t.id))throw Error("这件事已经更新，请重新打开。");e.stopped="";e.mini="";await tc(t,false,{afterCommit:()=>{render(true);L(".leaf-scroll")?.scrollTo(0,0)}})},findResume:qt,
restart:()=>{D.minutes=null;D.place=null;D.custom=false;D.current=null;D.own="";D.flow=null;D.preview=null;Q("choose")},restartBack:()=>{if(D.flow){D.flow=null;p()}D.preview=null;Q("")},
rest:()=>L("#breathe").click(),chooseAgain:()=>{D.custom=false;D.editStep=false;Q("choose")},custom:()=>{D.custom=!D.custom;Q("choose",D.custom)},useOwn:()=>gt(Number(L("#own-minutes")?.value)),
writeQuick:()=>Q("write",true),another:()=>{const t=lt(r().current()),e=t.findIndex(t=>t.id===D.current);D.editStep=false;if(t.length<2){Q("write",true);return}D.current=t[(e+1)%t.length].id
;Q("offer")},keepOriginal:()=>{D.editStep=false;Q("offer")},shrink:async()=>{const t=s(i().tasks,D.current);if(!c(t))throw Error("任务已经改变，请重新选择。");if(D.editStep){C()
;await uc.accept(t,L("#quick-step").value,D.editBasis);wt(t,null);D.editStep=false}else{D.editBasis=uc.draftBasis(t);D.editStep=true}Q("offer",D.editStep)},quickStart:xt,replan:()=>{
if(!D.flow||D.flow.day!==P())D.flow=f();Q("flow")},history:()=>Q("history"),previewFlow:()=>{if(D.flow.day!==P())throw Error("已切换到新的记录日，请返回重新查看。");document.querySelectorAll("[data-flow]").forEach(Dt)
;d="";D.recheck="";D.preview=Td.preview(D.flow);Q("compare");L(".leaf-scroll")?.scrollTo(0,0)},applyFlow:async()=>{try{await Td.apply(D.preview)}catch(t){if(!t.preview)throw t;D.preview=t.preview
;D.flow=t.options||D.flow;D.recheck=t.message;p();Q("compare");return}D.preview=null;D.flow=null;p();Q("applied")},undoFlow:async(t,e)=>{await Td.undo(e.dataset.key);D.flow=null;p();D.preview=null
;Q("history")}};function Tt(t,e,n,a){return Mt[t](a,e)}function Nt(e){const n=e.target;if(!n.isConnected)return;if(n.id==="pause-note"&&D.pause){D.pause.note=n.value;y(t,D.pause)
;if(!D.pause.edit&&L("[data-do=pauseEmpty]")){L("[data-do=pauseEmpty]").hidden=!!n.value.trim();L("[data-do=pauseSave]").hidden=!n.value.trim()}}else if(n.id==="quick-title"||n.id==="quick-step"){
if(n.id==="quick-title")wt(null,n.value);else if(D.editStep)wt(s(i().tasks,D.current),n.value)}else if(n.id==="own-minutes")D.own=n.value;else if(n.id==="flow-until"){D.flow.until=n.value;p()
;L("#free-total").textContent=It(Td.info(D.flow.until))}else if(n.closest("[data-flow]")&&D.flow){Dt(n.closest("[data-flow]"));p()}}document.addEventListener("input",Nt)
;document.addEventListener("change",t=>{if(t.target.id==="restart-place"){D.place=t.target.value;D.editStep=false;if(D.panel==="offer")D.current=lt(r().current())[0]?.id;Q(D.panel)}else Nt(t)})
;document.addEventListener("click",t=>{const e=t.target.closest("#restart-page [data-minutes]");if(e)yt(()=>gt(Number(e.dataset.minutes)))});document.addEventListener("submit",t=>{
if(t.target.id==="flow-form"){t.preventDefault();yt(Mt.previewFlow)}});document.addEventListener("keydown",t=>{if(t.isComposing||!L("#restart-page")||!T()||Dr().open)return
;if(t.key==="Enter"&&t.target.id==="own-minutes"){t.preventDefault();yt(Mt.useOwn)}if(t.key==="Enter"&&(t.metaKey||t.ctrlKey)&&t.target.id==="pause-note"){t.preventDefault();yt(it)}
if(t.key==="Escape"&&!t.defaultPrevented){if(D.panel==="pause")nt();else Mt.restartBack()}});let Lt=F(new Date);function _t(){if(!dt||document.hidden||e.busy||!D.panel||!T())return;const t=F(new Date)
;if(Lt===t)return;Lt=t;if(D.panel==="choose"&&!document.activeElement?.matches("input,textarea,select"))render(true)
;if(D.panel==="flow"&&L("#free-total"))L("#free-total").textContent=It(Td.info(D.flow.until))}document.addEventListener("visibilitychange",_t);window.addEventListener("pageshow",_t)
;window.addEventListener("river-time",_t);document.addEventListener("stream20:render",()=>{document.body.dataset.panel=L("#restart-page")?.dataset.panel||"";if(D.autofocus&&L("#restart-page"))Z()})
;return{page:Ct,entry:B,resumePage:G,inPlan:K,lastNote:$,knows:t=>Object.hasOwn(Mt,t),handle:Tt,error:X}})();function st(t){if(!t.trip)return"";const e=r().missing(t);if(!e.length)return""
;const n=e.filter(e=>t.trip.pickups?.includes(e.id));const a=n.length?(t.trip.phase==="transit"?"到站再拿":"记得领取")+" · "+n.map(t=>_(t.name)).join("、"):"还有 "+e.length+" 件没带，查看清单"
;return b("leave",a+v,"leaf-missing")}function it(){let t;try{t=r().current()}catch{return Md.view()}const n=i(),a=P(),d=t.trip,u=n.home?.key===M(t)?n.home:{};const p=at.page(n,t);if(p)return p
;const f=n.tasks.find(t=>t.id===S.meta.timer?.taskId&&c(t));const m=d?d.phase==="arrived"||d.phase==="transit"&&u.show||u.viaRestart:u.show;if(!m){let t=Md.view()
;if(S.meta.timer)t=t.replace(">当前行动<",">计时中<").replace(">看行动<",">计时中<");return t+at.entry()}const k=o(a,n).filter(c);if(f&&!k.some(t=>t.id===f.id))k.unshift(f);const I=s(n.tasks,u.selected)
;if(I&&c(I)&&I.day<a&&u.fromPast&&!s(k,I.id))k.push(I);const E=k.filter(e=>e.placeId===t.scene);const D=s(n.tasks,u.selected)
;const j=(D&&!D.cancelled&&(D.day===a||u.fromPast)&&(c(D)||u.finished)?D:null)||(d?s(E,n.primary[a])||E[0]:f)||l(a,n)||f;const C=d?.phase==="transit"
;const q='<div class="leaf-stage"><b>'+_(C?"前往"+d.name:d?.name||"当前行动")+"</b>"+(d?"<small>第 "+d.stop+" 站</small>":"")+b("leave",(C?"回到途中":d?"离开时核对":"出门检查")+v)+"</div>"
;const T=k.length>1||j&&!c(j)&&k.length?'<label class="leaf-picker">换一件'+g+'<select id="choose-task" aria-label="切换当前行动">'+(j&&!k.includes(j)?x(j.id,j.title,j.id):"")+k.map(t=>x(t.id,t.title,j?.id)).join("")+"</select></label>":""
;let N,L;const R=j&&c(j)&&!Go(j).running&&sc(j.id);if(R)return at.resumePage(j,R,q,T,t);if(!j){N="<h1>现在想做什么？</h1>"+O("只写一件事，也可以开始。");L=b("writeNow",y+"写计划","leaf-primary")}else{
const s=j,i=Go(s),r=i.running&&c(s),o=s.done,u=e.mini===s.id,p=e.stopped===s.id&&!r&&!o;const f=Yo(s);const m=uc.resolve(s,{mini:u});const y=["scheduled","chosen","previous"].includes(m.source)
;const g=m.step;const k=r&&m.step!==s.title?m.step:"";const x=[s.day!==a?U(s.day):"",s.when,f?f.start+" – "+f.end:""].filter(Boolean).join(" · ")
;const I=r?"正在做":o?"今天的行动":s.id===l(a,n)?.id?"今天最重要的事":d&&s.placeId===t.scene?"在这里做":"当前行动"
;N='<div class="leaf-caption"><span>'+I+"</span>"+T+"</div>"+"<h1>"+_(s.title)+"</h1>"+(x?O(_(x)):"")+(r?'<a aria-label="查看时序" class="tl-elapsed" href="#tl">'+So()+"<small>查看时序"+v+"</small></a>":"")+(o?'<div class="leaf-check">'+w+"已完成</div>":p?"<h2>这件事做完了吗？</h2>":k?'<div class="leaf-first live-step"><small>这次先做</small>'+_(k)+"</div>":r&&s.criteria?'<div class="leaf-first"><small>完成标准</small>'+_(s.criteria)+"</div>":g!==s.title?'<div class="leaf-first"><small>'+(u?"先做 10 分钟":y?"这次先做":"第一步")+"</small>"+_(g)+"</div>":"")+(!r&&i.elapsedMs?'<a class="leaf-sum" href="#tl?date='+_(f?.date||s.day)+'">已投入 '+Xo(i)+v+"</a>":"")+(r&&i.elapsedMs?O("此前已投入 "+Xo(i)):"")+(S.meta.timer&&!r?'<a class="leaf-sum" href="#tl">正在计时 · '+_(S.meta.timer.label||kr(S.meta.timer.cat).name)+v+"</a>":"")
;if(r)L=b("interrupt","被打断了","interrupt-link")+b("stop","停止计时","leaf-primary");else if(o)L=b("undoTask","撤销完成")+'<a href="#plan" class="leaf-primary">查看计划'+v+"</a>";else if(p){
N+=b("interrupt","留一句话再走"+v,"interrupt-link");L=b("resumeLater","稍后继续")+b("finishTask","确认完成","leaf-primary")}else{if(s.mini)N+=b("mini",(u?y?"回到这次安排":"回到第一步":"只有 10 分钟？")+v,"leaf-tiny")
;N+=b("finishTask","直接完成","quick-complete");L=b("interrupt","被打断了","interrupt-link")+b("start",(i.elapsedMs?"继续行动":"开始行动")+h("m8 5 11 7-11 7z"),"leaf-primary")}}N=st(t)+N;if(j&&c(j))N+=at.lastNote(j)
;return at.entry()+'<section class="leaf action-page" data-active="'+_(j?.id)+'">'+q+'<div class="leaf-scroll">'+N+'</div><div class="leaf-foot">'+L+"</div></section>"}function ot(t,e){const n=l(e,t)
;if(n)t.primary[e]=n.id;else delete t.primary[e]}async function ct(o){W(o);const c=o.dataset.day,l=Y(i()),d=n[c].fields,p=o.dataset.edit;const f=s(l.tasks,p),m=r().current()
;if(p!=="new"&&!f)throw Error("原任务已改变，请刷新确认。");if(!d.title.trim())throw Error("先写下一件想完成的事。");if(f?.day!==undefined&&f.day!==c)throw Error("计划日期已改变，请重新打开这件事。");const h=f||{id:V(),day:c,done:false,
cancelled:false,items:[],createdAt:Date.now()};if(!f)l.tasks.push(h);const y=f?r().itemText(m,f):""
;for(const t of["title","first","mini","criteria","when","placeId","focusId"])h[t]=String(d[t]||"").trim();h.placeName=h.placeId?u(m,h)?.name||h.placeName||d.placeName||"":""
;if(d.items!==y)h.items=d.items;h.updatedAt=Date.now();ot(l,c);const v=f&&Yo(f);const g=d.start||d.end||d.slot?{id:d.slot,start:d.start,end:d.end,cat:d.cat,flex:d.flex==="flex"}:null
;if(!!d.start!==!!d.end)throw Error("请同时填写开始和结束，或清除时间。");const w=$o(h,v&&g?.id===v.id&&d.start===v.start&&d.end===v.end&&d.cat===v.cat&&g.flex===(v.flex===true)?undefined:g)
;await q(l,w,true,[],[[t,c]]);delete n[c];a();e.edit=null;e.part="daily";render(true);L(".leaf-scroll")?.scrollTo(0,0)}async function lt(t){
const r=Y(i()),o=Object.fromEntries(new FormData(t)),c=t.dataset.day;if(!o.title.trim())throw Error("请写下一句话。");if(t.id==="direction-form"){const t=s(r.directions,o.directionKey)
;if(t)t.title=o.title.trim();else r.directions.push({id:V(),title:o.title.trim(),paused:false})}else r.focuses.push({title:o.title.trim(),week:J(c),directionId:o.directionId||"",id:V()})
;await q(r,[],false);if(n["week:"+c])delete n["week:"+c][t.id];a();e.dir=null;render(true)}async function ut(t,n="",a=false,o=false){const c=Y(i()),l=r().copy(r().current());c.home={show:t,key:M(l),
selected:n,finished:a,fromPast:!!(n&&s(c.tasks,n)?.day<P())};if(l.trip&&(o||l.trip.phase!=="transit"))l.trip.phase=t?"arrived":"leave";await q(c,[["meta",Ad,l]],false);e.mini="";e.stopped=""
;if(ft!=="home")location.hash="home";else render(true)}async function pt(t,n){const a=Y(i()),u=s(a.tasks,n),p=[];let f=[];if(!u)return;const m=u.day;if(t==="main"){a.primary[m]=n
;if(m===P()&&a.home)delete a.home.selected}if(["finishTask","undoTask","done","cancelTask","restore","move","toToday"].includes(t)&&Go(u).running)throw Error("这件事还在计时，请先停止计时。")
;if(["done","finishTask","undoTask"].includes(t)){if(u.done&&t!=="finishTask")f=Td.checkRestore(u);u.actionEpoch=V();u.done=t==="done"?!u.done:t==="finishTask";u.completedAt=u.done?Date.now():null
;if(t!=="done")a.home={show:true,selected:n,finished:u.done,key:M(r().current())};else if(a.home?.selected===n)delete a.home.selected}if(t==="cancelTask"||t==="restore"){
if(u.cancelled&&t==="restore")f=Td.checkRestore(u);u.actionEpoch=V();u.cancelled=t==="cancelTask";if(u.cancelled){u.savedSlot=Yo(u);p.push(...$o(u,null))}else if(u.savedSlot){const t=u.savedSlot
;p.push(...$o(u,{...t,id:Vo(u.day,u.id).some(e=>e.id===t.id)?t.id:""}));delete u.savedSlot}}if(t==="move"||t==="toToday"){const e=z(P(),t==="move"?1:0);f=Td.checkMove(u,e);a.moves.push({id:n,
title:u.title,from:m,to:e,at:Date.now(),before:Yo(u)});u.day=e;if(a.home?.selected===n)delete a.home.selected;p.push(...$o(u));ot(a,e)}if(t==="up"||t==="down"){
const e=o(m,a).filter(t=>c(t)&&t.id!==l(m,a)?.id);const n=e[e.indexOf(u)+(t==="up"?-1:1)];if(n){const t=a.tasks.indexOf(u),e=a.tasks.indexOf(n);[a.tasks[t],a.tasks[e]]=[n,u]}}ot(a,m)
;await q(a,p,true,f);e.stopped="";e.mini="";if(t==="move"||t==="toToday")rt("已移到"+d(u.day));render(true)}function mt(t,e){requestAnimationFrame(()=>{const t=e.closest(".leaf-scroll");if(!t)return
;const n=e.getBoundingClientRect(),a=t.getBoundingClientRect();if(n.bottom>a.bottom-8)t.scrollTop+=n.bottom-a.bottom+12;else if(n.top<a.top)t.scrollTop+=n.top-a.top-10})}async function ht(t){
const o=t.dataset.do,c=L("#plan-form"),l=i(),d=e.day;const u=t.closest("[data-task]")?.dataset.task||L(".action-page")?.dataset.active;const p=s(l.tasks,u);if(at.knows(o))return at.handle(o,t,u,p)
;if(o==="writeNow"){e.day=P();e.part="daily";e.edit=null;location.hash="plan";return}if(o==="today"||o==="tomorrow")return B(z(P(),o==="today"?0:1));if(o==="daily"||o==="week"){
e.part=o==="daily"?"daily":"week";e.trace=t.dataset.focus;render(true);return}if(o==="relink"&&p){e.edit=u;e.part="daily";render(true);const t=L("#plan-form [name=placeId]");if(t){t.focus({
preventScroll:true});t.scrollIntoView({block:"center"})}return}if(o==="new"||o==="edit"||o==="derive"){const s=t.closest("[data-week]")?.dataset.week
;if(s&&n[d]?.fields?.title?.trim()&&!confirm("已有未提交的计划。改为从这条重点重新写吗？"))return;if(s){n[d]={id:"new",fields:{focusId:s},details:true};a()}e.part="daily";e.edit=o==="edit"?u:"new";render(true)
;L("#plan-form [name=title]")?.focus({preventScroll:true});return}if(o==="discard"){e.edit=null;delete n[d];a();render(true);return}if(o==="details"||o==="timing"){const e=c.querySelector(".leaf-"+o)
;e.hidden=!e.hidden;t.setAttribute("aria-expanded",String(!e.hidden));W(c);document.body.dataset.widepage=c.querySelector(".leaf-fold[aria-expanded=true]")?"yes":"no"
;if(!e.hidden)mt(c,e.querySelector("label"));return}if(o==="unslot"){for(const t of["slot","start","end"])c.elements[t].value="";W(c);return}if(o==="dirEdit"||o==="pause"){
const a=t.closest("[data-direction]").dataset.direction;if(o==="dirEdit"){e.dir=a;if(n[T()])delete n[T()]["direction-form"];render(true);L("#direction-form [name=title]").focus();return}
const i=Y(l),r=s(i.directions,a);r.paused=!r.paused;return q(i,[],false)}if(o==="action"||o==="arrive"||o==="leave"){const t=l.home?.key===M(r().current())?l.home:{}
;return ut(o!=="leave",o==="leave"?u||"":o==="arrive"?"":t.selected||"",!!t.finished,o==="arrive")}if(o==="focus")return ut(true,u);if(o==="mini"){e.mini=e.mini===u?"":u;render(true);return}
if(o==="resumeLater"){e.stopped="";render(true);return}if(o==="start"&&p){e.stopped="";const{step:t,source:n}=uc.resolve(p,{mini:e.mini===u});await tc(p,false,{step:t,label:n==="first"?p.title:t})
;return}if(o==="stop"){await ec(t=>{e.stopped=t;render(true)});return}return pt(o,u)}async function yt(t){if(e.busy||qr.busy)return;e.busy=true;try{await t()}catch(t){
const e=t?.message||"未能保存，输入仍然保留。",n=L("#plan-form .leaf-error");if(L("#restart-page"))at.error(e);else if(n){n.textContent=e;mt(null,n)}else rt(e)}finally{e.busy=false}}
document.addEventListener("click",t=>{const e=t.target.closest(".leaf [data-do],.pack [data-do],.restart-link");if(!e)return;t.preventDefault();yt(()=>ht(e))});document.addEventListener("submit",t=>{
if(!t.target.matches(".leaf form")||t.target.closest("#restart-page"))return;t.preventDefault();yt(()=>t.target.id==="plan-form"?ct(t.target):lt(t.target))});document.addEventListener("input",t=>{
if(!t.target.closest("#restart-page")&&t.target.matches(".leaf form :is(input,select,textarea)"))W(t.target.form)});document.addEventListener("change",t=>{const e=t.target
;if(e.id==="plan-date"&&et(e.value)){B(e.value);return}if(e.id==="choose-task"){yt(()=>ut(true,e.value));return}
if(e.closest("#restart-page")||!e.matches(".leaf form :is(input,select,textarea)"))return;if(e.name==="placeId"&&L("#location-note"))L("#location-note").hidden=!p(r().current(),{placeId:e.value})
;if(e.name==="slot"){const t=e.form,n=s(Vo(t.dataset.day,t.dataset.edit),e.value);t.elements.flex.value=n?.flex===true?"flex":"fixed"
;for(const e of["start","end","cat"])t.elements[e].value=n?.[e]||(e==="cat"?zo():"")}W(e.form)});const vt=new Map;function gt(t){const e=t.closest(".leaf")
;return[e.dataset.panel||(e.matches(".rejoin-page")?"rejoin":""),e.dataset.day||"home",e.dataset.active,e.querySelector("form")?.id,e.querySelector("form")?.dataset.edit,e.querySelector(".leaf-week")?"week":""].join("/")
}document.addEventListener("stream20:before-render",()=>{const t=L(".leaf-scroll");if(t)vt.set(gt(t),t.scrollTop)});document.addEventListener("stream20:render",()=>{const t=L(".leaf-scroll")
;if(t)t.scrollTop=vt.get(gt(t))||0;document.body.classList.toggle("many-tasks",!!t?.querySelector("form#focus-form")||document.querySelectorAll(".leaf-task").length>1)
;if(!t)delete document.body.dataset.widepage;else document.body.dataset.widepage=t.closest("#plan-form")?.querySelector(".leaf-fold[aria-expanded=true]")?"yes":"no"});function wt(){
const t=document.activeElement;if(t?.matches(".leaf :is(input,select,textarea)"))requestAnimationFrame(()=>mt(t.form,t))}window.visualViewport?.addEventListener("resize",wt)
;window.addEventListener("resize",wt);document.addEventListener("focusin",wt);document.addEventListener("toggle",t=>{const e=t.target;if(e.open&&e.matches("details.leaf-ops"))mt(null,e)},true)
;function bt(){if(!dt||document.hidden||e.busy)return;const t=P();if(t===e.lastDay)return;if(e.day===e.lastDay&&!n[T()]&&!e.edit)e.day=t;e.lastDay=t;if(ft==="home"||ft==="plan")render(true)}
document.addEventListener("visibilitychange",bt);window.addEventListener("pageshow",bt);window.addEventListener("focus",bt);setInterval(bt,15e3);return{view:nt,home:it,action:uc.resolve}})()
;const Ld=(()=>{const t=()=>Md.model;const e=()=>t().current();const n=e=>t().rules(e);const a=(t,e)=>n(t).find(t=>t.id===e);const s=(e,n)=>n==="fixed"?"所有出行":t().place(e,n)?.name||"原场景已移除"
;const i=t=>t==="leave"?"离开时":t==="before"?"出门前":"选择时机";const r=(t,e)=>_(s(t,e.scope))+" · "+i(e.kind);const o=t=>t?P(new Date(t)):"";const c=t=>t?U(o(t)):"";const l={event:"单件复盘",day:"每日复盘",hyp:"假设"}
;const d={original:"原模板",unlink:"移除关联",save:"保存",create:"创建",add:"加入清单",edit:"修改",pause:"停用",resume:"恢复",link:"关联来源",keep:"继续保留",move:"调整顺序",rename:"改名",up:"上移",down:"下移"}
;const u=t=>'<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6"><path d="'+t+'"/></svg>'
;const p=u("m9 5 7 7-7 7"),f=u("m15 5-7 7 7 7"),m=u("M5 12h14M12 5v14");const y=u("m5 13 4 4L19 6")
;const v=(t,e,n="",a="",s="")=>'<button type="button" data-ds="'+t+'" data-key="'+_(n)+'" class="'+a+'" '+s+">"+e+"</button>";const g=t=>'<p class="design-soft">'+t+"</p>";const w=t=>"<h2>"+t+"</h2>"
;const b=t=>"<h3>"+t+"</h3>";const k=encodeURIComponent;const x=()=>new URLSearchParams(location.hash.split("?")[1]);const I=(t,e="")=>"rule="+k(t)+(e?"&from="+k(e):"");const E=t=>{
const e="#design"+(t?"?"+t:"");if(location.hash===e)render(true);else location.hash=e};const D=t=>E("week="+k(J(et(t)?t:P())))
;const O=(t,e,n="",a="")=>'<section class="design-page '+a+'"><header>'+t+'</header><div class="design-scroll" tabindex="-1">'+e+"</div>"+'<p class="design-error" role="alert" hidden></p>'+(n?"<footer>"+n+"</footer>":"")+"</section>"
;const j=(t,e="",n="设计",a="")=>v("back",f+n,a)+"<h1>"+t+"</h1>"+(e||"<i></i>");const C=t=>t?"week="+k(t):"";const q=t=>JSON.stringify([t.updatedAt,t.scope,t.kind,t.index,t.name,t.off,t.sources])
;let M=false,T=null,N=null,R=null,H=false;const B="stream20-design-draft";function F(){try{return JSON.parse(le.getItem(B)||"null")}catch{return null}}function W(t){if(N?.token===t)N=null;try{
if(F()?.token===t)le.removeItem(B)}catch{}}function K(t){if(!t.id&&!t.customName)t.name="";t.sources=[];delete t.basis;t.removed=true}function Y(t){
const e=e=>e?.sources?.some(e=>e.id===t.id&&e.type===t.type);if(e(N))K(N);const n=F();if(e(n)){K(n);try{le.setItem(B,JSON.stringify(n))}catch{try{le.removeItem(B)}catch{}}}}const $=t=>{
const e=t&&Ua(t);return(e?.raw||e)?.nextThen?.trim()||""};function G(){if(!N)return;try{le.setItem(B,JSON.stringify(N))}catch{rt("草稿暂留在这一页，浏览器没有保存它。")}}function X(t){if(N?.token===t)return N
;const e=F();if(e?.token!==t||!Array.isArray(e.sources))return null;if(e.name===undefined)e.name="";else if(!e.basis&&e.sources.length)e.customName=true;if(e.sources.some(t=>!Ua(t))){K(e);N=e;G()}
return N=e}function Q(e,n){const a=n&&Ua(n),s=a?.raw||a;const i=(s?.nextIf||"").trim();const r=/离开|临走|离馆|离校|走出/.test(i);const o=/出门|出发|离家/.test(i)
;const c=t().enabled(e.places).filter(t=>i.includes(t.name));const l=c.length===1?c[0].id:c.length===0&&/所有出行|每次出门|每次出发/.test(i)?"fixed":"";return{scope:l,kind:r!==o?r?"leave":"before":"",name:$(n),
sources:n?[n]:[]}}function Z(t,e){const n=Ua(e),{scope:a,kind:i}=Q(t,e);return{rev:n.reviewRevision||n.updated||n.edited||n._t||n.at||"legacy",scope:a,kind:i,place:a?s(t,a):""}}function at(t,e){
if(e.removed)return{removed:true};const n=e.sources[0];if(!n)return null;if(!Ua(n))return{removed:true};const a=Z(t,n),s=e.basis;const i=Q(t,n)
;if(s&&JSON.stringify(s)===JSON.stringify(a)&&(e.customName||e.id||e.name===i.name))return null;return{current:a,fresh:i,ref:n}}function st(t,e,n){const{removed:a,current:r,fresh:o,ref:c}=n
;const d=e.customName||e.customKind||e.customScope;const u=e=>!e?"待选地点":s(t,e);const p=t=>_(u(t.scope))+" · "+i(t.kind)+"<br>"+_(t.name||"尚未填写动作")
;const f=a?"原记录已删除":!e.basis?"旧草稿缺少来源版本":(l[c.type]||"原记录")+"有变动";const m=[];if(!a){if(r.scope!==e.basis?.scope||r.place!==e.basis?.place)m.push("地点");if(r.kind!==e.basis?.kind)m.push("时机")
;if(!e.id&&o.name!==e.name)m.push("动作")}const h=a?"不会带回原文。可以把余下内容另存为独立提醒。":m.length?"请重新核对"+m.join("、")+"。":"请重新核对这条提醒。"
;const y=a?"":c.type==="hyp"?"<p><small>当前假设</small><br>"+_(tt(Ua(c)))+"</p>":"<p><small>按最新复盘</small><br>"+p(o)+"</p>"
;return'<section class="ds-compare" role="alert"><strong>'+f+"</strong>"+g(h)+"<p><small>草稿"+(d?" · 你修改过":"")+"</small><br>"+p(e)+"</p>"+y+'<div class="ds-between">'+v("keep-draft",a?"转为独立草稿":"沿用草稿","","ds-link")+(!a&&c.type!=="hyp"?v("use-source","改用新版","","ds-link"):"")+"</div></section>"
}function it(t,n,a=""){const s=e();if(t&&!Ua(t))return rt("原记录已移除。");const i=N||F();if(t&&!n&&!i?.id&&i?.sources?.some(e=>e.type===t.type&&e.id===t.id)){E("draft="+k(i.token));return}const r=V()
;const o=n?{id:n.id,scope:n.scope,kind:n.kind,name:n.name,index:n.index,base:q(n),sources:t?[t]:[]}:Q(s,t);N={...o,token:r,ws:a,...t?{basis:Z(s,t)}:{}};G();E("draft="+k(r))}function ot(t,e){
const n=Ua(t);if(!n||H)return g(H?"原记录在另一页有变动，刷新后查看。":"原记录已移除。");const a=t.type==="day"?t.id.slice(0,10):n.date;const s=t.type==="event"?n.facts||n.title:t.type==="day"?n.raw?.C?.fact||n.raw?.q1:tt(n)
;const i=t.type==="event"?n.Dres?.hid:n.D?.hid;const r=(t,n)=>v("source",n+p,t,"ds-link",'data-index="'+e+'"')
;return'<div class="ds-source"><div class="ds-between"><span>'+(et(a)?U(a)+" · ":"")+l[t.type]+"</span>"+r(t.type,t.type==="hyp"?"查看假设":"查看原始复盘")+"</div>"+(typeof s==="string"&&s?"<p>"+_(nt(s,130))+"</p>":"")+(i&&S.hyps[i]?'<div class="ds-between"><span>关联假设</span>'+r("linked","查看假设")+"</div><p>"+_(nt(tt(S.hyps[i]),120))+"</p>":"")+"</div>"
}function ct(t,e){const n=e&&z(e,7),a=new Map;function s(s,i,r){if(!s||!s.day||e&&(s.day<e||s.day>=n))return;for(const e of s.actions||[]){const n=a.get(e.id)||{total:0,done:0,rows:[]}
;const o=s.checked?.includes(e.id)||false;n.total++;if(o)n.done++;const c=i?.id&&i!==t.trip?"checkNote:"+JSON.stringify([i.id,r,s.stop||0,e.id]):"";n.rows.push({key:c,day:s.day,place:s.name,
text:e.name,yes:o,phase:r});a.set(e.id,n)}}for(const e of[...S.meta.tripHistory?.trips||[],t.trip].filter(Boolean)){s(e.before,e,"before");for(const t of e.stops||[])s(t,e,"leave")}if(t.trip)s({
day:t.trip.stationDay,name:t.trip.name,actions:t.trip.actions,checked:t.checked},null,"leave");else if(t.packing)s({...t.packing,checked:t.checked},null,"before");return a}
const lt=t=>t?"进入检查 "+t.total+" 次 · 已勾选 "+t.done+" 次":"还没有对应的检查记录";function ut(t){const e=t.key&&S.meta[t.key]?.text
;return'<article class="ds-observation"><small>'+U(t.day)+" · "+_(t.place)+" · "+i(t.phase)+" · "+(t.yes?"已勾选":"未勾选")+"</small>"+"<p>"+_(t.text)+"</p>"+(e?'<p class="ds-result">'+_(e)+"</p>":"")+(t.key?v("observe",e?"修改结果":"记下这次的结果",t.key,"ds-link"):"")+"</article>"
}function pt(t){const e=[...ct(t).values()].flatMap(t=>t.rows).filter(t=>t.key).sort((t,e)=>e.day.localeCompare(t.day))
;return O(j("过往检查"),g("这里保留每次出行结束时的动作原文。只有你写下的结果会记在这里。")+(e.map(ut).join("")||g("还没有已结束的出行。")))}function mt(t){const e=S.meta[t]?.text||""
;Cr('<div class="ds-note"><h2>这次有什么变化？</h2><p>可以留下一句事实，也可以暂时不判断。</p>'+'<textarea id="ds-feedback" rows="3" aria-label="这次的结果" placeholder="例如，回头时外套还在椅背上。">'+_(e)+"</textarea>"+'<div role="alert"></div><div>'+v("close-note","取消")+v("write-note","保存结果",t,"btn")+"</div>"+(e?"<p>清空后保存可移除这次结果。</p>":"")+"</div>")
;L("#ds-feedback").focus()}async function vt(t){const e=L("#ds-feedback").value.trim();if(!e&&!S.meta[t]){jr();return}M=true;try{await Tr([["meta",t,e?{text:e}:undefined]]);jr();render(true)
;const n=L(".design-detail details");if(n)n.open=true;const a=Array.from(document.querySelectorAll(".design-scroll [data-ds=observe]")).find(e=>e.dataset.key===t)
;a?.closest("article")?.scrollIntoView({block:"nearest"});rt(e?"已记下这次的结果。":"已移除这次的结果。")}catch(t){L(".ds-note [role=alert]").textContent=t.message.includes("另一个页面")?t.message:"未能保存，内容仍在这里。"}finally{
M=false}}function gt(e,n){const a=t=>!t.off&&!t.sceneOff;const s=n.filter(t=>!a(t));const i=n.filter(a)
;const o=(t,n)=>n.length?b(t)+n.map(t=>v("detail","<span><small>"+r(e,t)+(t.sceneOff?" · 场景停用":"")+"</small>"+_(t.name)+"</span>"+p,t.id,"ds-row")).join(""):"";const c=[{id:"fixed",name:"所有出行",
items:e.fixed},...e.places];const l=c.map(n=>{const a=n.items.filter(t=>!t.off),s=a.filter(n=>t().item(e,n.id).kind==="thing").length
;return v("template","<span>"+_(n.name)+"</span><small>"+(n.off?"已停用":s+" 件物品 · "+(a.length-s)+" 个动作")+"</small>"+p,n.id,"ds-place")}).join("");const d=N||F()
;const u=d?v("draft","继续上次未提交的设计"+p,d.token,"ds-link"):"";const f='<div class="ds-between">'+v("recent","看看最近的设计"+p,J(P()),"ds-link")+v("past","过往检查"+p)+"</div>"
;return O("<h1>设计</h1>"+v("new",m+"新建设计","","ds-link"),u+o("来自复盘与假设",i.filter(t=>t.sources.length))+o("自己添加",i.filter(t=>!t.template&&!t.sources.length))+b("场景清单")+l+g("点场景管理物品与动作。固定项会加入每次出行。")+o("模板动作",i.filter(t=>t.template&&!t.sources.length))+o("暂时停用",s)+f,"","design-overview")
}function wt(t,e,n){const a=e.scope==="fixed"||t.scene===e.scope;const i=e.kind==="before"?t.trip||a&&(t.packing||t.checked.length||t.skipped.length):t.trip&&a
;const r=e.kind==="before"?"下次开始出门核对":e.scope==="fixed"?"生成下一站清单":"下次前往"+s(t,e.scope)
;return(n==="pause"?"已停用":n==="remove"?"已删除":n==="resume"?"已恢复":n==="link"?"已使用已有规则":"已保存")+(e.sceneOff?"。场景恢复后才会出现。":i?"。本次核对不变，"+r+"时生效。":"。"+(t.trip?"本站核对不变。":e.kind==="leave"?"下次前往"+(e.scope==="fixed"?"各站":s(t,e.scope))+"时生效。":""))
}function bt(t,e,n){if(!e)return O(j("行为设计"),g("此规则已移除，过去的核对仍保留。"));const a=e.history||[],s=ct(t).get(e.id);const i=e.off?"已停用":e.sceneOff?"场景已停用":"使用中"
;const o=e.sources.map(ot).join("")||g(e.template?"场景模板":e.origin==="source"?"原来源已移除":"自己创建")
;const l="<details><summary>修改历史"+p+"</summary>"+a.slice().reverse().map(e=>"<p><small>"+c(e.at)+" · "+(d[e.op]||"更新")+" · "+r(t,e)+"</small><br>"+_(e.name)+(Number.isInteger(e.index)?" · 第 "+(e.index+1)+" 个动作":"")+"</p>").join("")+(!a.length?g("还没有修改。"):"")+"</details>"
;const u=s?"<details><summary>"+lt(s)+p+"</summary>"+s.rows.slice().reverse().map(ut).join("")+"</details>":g(lt(s))
;const f=T?.id===e.id?'<p class="design-notice" role="status">'+y+_(T.text)+"</p>":"";const m=R?.id===e.id?kt(t,e,R.op):""
;return O(j("行为设计",v("edit","修改",e.id,"ds-link"),n?"本周":"设计",C(n)),f+'<div class="ds-hero"><small>'+r(t,e)+"　·　"+i+"</small>"+w(_(e.name))+"</div>"+b("来源")+o+b("核对记录")+u+l,m||v("remove","删除",e.id,"ds-danger")+v(e.off?"resume":"pause",e.off?"恢复使用":"暂停使用",e.id,"ds-outline"),"design-detail")
}function kt(t,e,n){const a={remove:"删除",pause:"停用",resume:"恢复"}[n]
;return'<div class="ds-ask"><p>'+a+"后，今后的「"+r(t,e)+"」"+(n==="resume"?e.sceneOff?"在恢复场景后会":"会":"不再")+"列出此动作。已开始的核对、背包和历史不变。</p>"+'<div class="ds-between">'+v("cancel","取消")+v("confirm","确认"+a,e.id,"ds-primary")+"</div></div>"
}function xt(t,e,n){const a=z(n,6),s=ct(t,n);const i=t=>t&&o(t)>=n&&o(t)<=a
;const c=e.filter(t=>s.has(t.id)||(!t.createdAt||o(t.createdAt)<=a)&&(!t.template||t.sources.length||i(t.createdAt))).sort((t,e)=>(e.createdAt||0)-(t.createdAt||0))
;const l=c.map(e=>"<article><small>"+r(t,e)+(i(e.createdAt)?" · 本周新增":"")+(e.off||e.sceneOff?" · 已停用":"")+"</small>"+v("detail",_(e.name)+p,e.id,"ds-name")+g(lt(s.get(e.id)))+(R?.id===e.id?kt(t,e,R.op):'<div class="ds-between">'+(i(e.keptAt)?"<small>本周已保留</small>":v("keep","继续保留",e.id,"ds-link"))+v("edit","修改",e.id)+v(e.off?"resume":"pause",e.off?"恢复使用":"暂停使用",e.id)+"</div>")+"</article>").join("")
;return O(j("最近的设计",v("back","设计",""),"周回顾","@week"),"<small>"+U(n)+" — "+U(a)+"</small>"+w("这条提醒，现在还需要吗？")+g("勾选只表示确认。没有出现，可能是这周没去那里。")+(l||g("本周还没有新的设计或检查。")),"","design-week")}function St(e,a){
if(!a.scope||!a.kind)return g("选好场景和时机，就能看到插入位置。");if(!a.name.trim())return g("写一句检查动作，预览它在清单中的位置。");const o=t().preview(e,a,e.scene)
;const c=n(e).filter(t=>t.id!==a.id&&t.scope===a.scope&&t.kind===a.kind).length;const l=Math.min(c,a.index??c);const d=t().similar(e,a),p=d.some(t=>t.exact)
;const f=c?v("up",u("M12 20V4m-6 6 6-6 6 6"),"","ds-move",'aria-label="上移一个动作" '+(!l?"disabled":""))+v("down",u("M12 4v16m-6-6 6 6 6-6"),"","ds-move",'aria-label="下移一个动作" '+(l===c?"disabled":"")):""
;const m=d.map(t=>{const n=t.exact?t.scope==="fixed"?"通用规则已包含":a.scope==="fixed"?"此地点有相同动作，修改已有规则可扩大范围":"相同动作":t.previous?"与曾用文字一致":t.sameSource?"来自同一记录":"文字相近"
;return'<article class="ds-match"><small>'+n+" · "+r(e,t)+(t.off?" · 已停用":"")+"</small><p>"+_(t.name)+'</p><div class="ds-between">'+(t.sceneOff?g("场景已停用"):v("use",t.off?"恢复已停用规则":"使用已有规则",t.id,"ds-link"))+v("revise","修改已有规则",t.id)+"</div></article>"
}).join("");const h=a.scope==="fixed"?e.scene:a.scope;const y=p?"":f;const w=o.map(t=>"<li"+(t.draft?' class="ds-insert"':"")+"><i></i><span>"+_(t.name)+"</span>"+(t.draft?y:"")+"</li>").join("")
;const b=_(s(e,h))+" · "+i(a.kind)+"核对"
;return(m?'<section class="ds-matches">'+m+(a.sources.length?g("使用或修改已有规则会关联这份来源，保留其他来源。"):"")+"</section>":"")+'<div class="design-preview"><h3>'+b+"</h3><ul>"+w+"</ul>"+g((a.scope==="fixed"?"以此站为例。":"")+"按模板和当前计划预览，实际物品随背包变化。"+(o.length>=15?"清单已较长，可以先简化相近的动作。":""))+"</div>"
}function It(t,e){if(!e)return O(j("设计"),g("这份草稿已提交或被放弃。"));const n=e.sources[0],s=e.id&&a(t,e.id);if(e.id&&!s)return O(j("设计"),g("这条设计已被移除，无法继续修改。"),v("abandon","放弃草稿"))
;if(n&&H)return O(j("设计"),g("另一页刚修改了记录，请刷新后核对来源。"),v("abandon","放弃草稿")+v("reload","刷新后核对","","ds-primary"));const r=[{id:"fixed",name:"所有出行"},...t.places.filter(t=>!t.off||t.id===s?.scope)]
;if(!r.some(t=>t.id===e.scope))e.scope="";const o=r.map(t=>'<option value="'+_(t.id)+'" '+(t.id===e.scope?"selected":"")+">"+_(t.name)+(t.off?"（停用）":"")+"</option>").join("")
;const c=t=>v("kind",i(t),t,"",'aria-pressed="'+(e.kind===t)+'"');const d=s?"修改动作":n?"下次提醒我":"新建设计";const u=n?n.type==="hyp"?"来自假设":l[n.type]+"已保存":"";const f="<h1>"+d+"</h1><small>"+u+"</small>"
;const m=at(t,e)
;const h=(m?st(t,e,m):"")+'<div class="ds-grid"><label>适用场景<select id="design-scope"><option value="">请选择地点</option>'+o+"</select></label>"+'<div><span>出现时机</span><div class="ds-kind">'+c("before")+c("leave")+"</div></div></div>"+'<label class="ds-write">提醒自己做什么<textarea id="design-name" rows="2" placeholder="例如，回头看一眼椅背">'+_(e.name)+"</textarea></label>"+g("这是检查动作，不会放进背包。"+(s?.off?"保存后仍停用。":""))+'<div id="design-result">'+(m?"":St(t,e))+"</div>"+(!s&&!n?v("things","需要携带物品？去编辑清单"+p,e.scope||t.scene,"ds-link"):"")
;return O(f,h,v("abandon",s?"取消修改":"放弃创建")+(m?v("to-compare","先核对来源","","ds-outline"):v("save",Et(t,e),"","ds-primary")),"design-edit")}function Et(e,n){
const a=n.scope&&n.kind&&n.name.trim()?t().similar(e,n):[];return a.some(t=>t.exact)?"查看相同动作":n.id?"确认修改":a.length?"仍然单独创建":"确认加入清单"}function Dt(){if(!dt||!Md)return"<p>正在打开清单…</p>";try{
const t=e(),s=x();const i=et(s.get("from"))?s.get("from"):"";if(s.has("past"))return pt(t);if(s.has("draft"))return It(t,X(s.get("draft")));if(s.has("rule"))return bt(t,a(t,s.get("rule")),i)
;if(et(s.get("week")))return xt(t,n(t),s.get("week"));return gt(t,n(t))}catch(t){return O("<h1>设计</h1>",g("这份清单暂时无法展示。原记录已保留。"))}}function Ot(){const t=e(),n=N;G()
;document.querySelectorAll("[data-ds=kind]").forEach(t=>t.setAttribute("aria-pressed",String(t.dataset.key===n.kind)));const a=at(t,n);if(a){const e=L(".ds-compare")
;if(e)e.outerHTML=st(t,n,a);else render(true);return}L("#design-result").innerHTML=St(t,n);L("[data-ds=save]").textContent=Et(t,n);L(".design-error").hidden=true}function At(t){const e=[]
;for(const n of t){if(!Ua(n)||H)throw Error("原记录已改变，请刷新后重新确认。");const t={event:"events",day:"days",hyp:"hyps"}[n.type],a=n.type==="day"?n.id.slice(0,10):n.id;e.push([t,a,S[t][a]])}return e}
async function jt(s,i,r=false){if(M)return;const o=e(),c=i.id&&a(o,i.id);const l=x(),d=l.get("week")||l.get("from")||r&&N.ws||"";const u=location.hash,p=r?N:null;if(p&&at(o,p))throw Error("请先核对来源变化。")
;if(p?.id&&s==="save"&&(!c||p.base!==q(c)))throw Error("这条设计已经改过。请放弃旧稿，核对最新内容后再编辑。");if(s==="save"&&(!i.kind||!i.scope))throw Error("请先选择地点和出现时机。");const f=t().design(o,s,i)
;const m=new Set(n(o).map(t=>t.id));const h=s==="remove"?c:c?a(f,c.id):n(f).find(t=>!m.has(t.id));const y=At(i.sources||[]);M=true;try{if(f!==o)await Tr([["meta",Ad,f]],y,p?[[B]]:[]);T={id:h.id,
text:wt(o,h,s)};R=null;if(p)W(p.token);if(location.hash!==u||ht)return;if(s==="remove"){E(C(d));rt(T.text)}else if(l.get("week")||s==="keep"){render(true);rt(s==="keep"?"已保留，检查方式不变。":T.text)
}else if(l.get("rule")===h.id)render(true);else E(I(h.id,d))}finally{M=false}}function Ct(t){const e=/另一个页面|记录已经改变|请选择|请先|已停用|相同动作|已经改过|请写下|已改变|刷新|请检查/.test(t.message)?t.message:"本机保存失败，输入仍在，请重试。"
;const n=L(".design-error");if(!n)return rt(e);n.textContent=e;n.hidden=false}async function qt(s){const{ds:i,key:r}=s.dataset;if(M)return;const o=x(),c=o.get("week")||o.get("from")||""
;const l=e(),d=N;if(i!=="confirm")R=null;T=null;if(i==="back"){if(r==="@week"){yt.weekKey=c;location.hash="week"}else E(r)
}else if(i==="draft")E("draft="+k(r));else if(i==="reload")location.reload();else if(i==="to-compare")L(".ds-compare")?.scrollIntoView({block:"start"});else if(i==="keep-draft"||i==="use-source"){
const t=at(l,d);if(!t||H&&d.sources.length)return render(true);if(t.removed){if(d.sources.length)K(d);delete d.removed}else{d.basis=t.current;if(i==="use-source"){Object.assign(d,t.fresh)
;delete d.index;delete d.customName;delete d.customKind;delete d.customScope}else if(!d.id)d.customName=d.name!==t.fresh.name}G();render(true);if(L(".design-scroll"))L(".design-scroll").scrollTop=0
}else if(i==="past")E("past=1");else if(i==="observe")mt(r);else if(i==="close-note")jr();else if(i==="write-note")await vt(r);else if(i==="template"||i==="things")Md.openEditor(r);else if(i==="recent")D(r);else if(i==="new")it();else if(i==="detail")E(I(r,c));else if(i==="edit"||i==="revise")it(i==="revise"?d.sources[0]:null,a(l,r),c);else if(i==="source"){
const t=a(l,o.get("rule")).sources[Number(s.dataset.index)];if(H)throw Error("原记录有改动，请刷新。");const e=Ua(t);Wa(r==="linked"?{type:"hyp",id:e?.Dres?.hid||e?.D?.hid}:t)}else if(i==="abandon"){
const t=d.id?I(d.id,d.ws):C(d.ws);W(d.token);E(t)}else if(i==="kind"){if(d.kind!==r){d.kind=r;d.customKind=true;delete d.index;Ot()}}else if(i==="up"||i==="down"){
const t=n(l).filter(t=>t.id!==d.id&&t.scope===d.scope&&t.kind===d.kind).length;d.index=Math.max(0,Math.min(t,(d.index??t)+(i==="up"?-1:1)));Ot();L(".ds-insert")?.scrollIntoView({block:"nearest"})
}else if(i==="save"){if(d.scope&&d.kind&&t().similar(l,d).some(t=>t.exact)){L(".ds-match")?.scrollIntoView({block:"center"});return}await jt("save",d,true)}else if(i==="use"){const t=a(l,r)
;await jt(t.off?"resume":"link",{id:r,sources:d.sources},true)}else if(i==="keep")await jt(i,{id:r});else if(["pause","resume","remove"].includes(i)){R={op:i,id:r,hash:location.hash};render(true)
;L(".ds-ask")?.scrollIntoView({block:"nearest"})}else if(i==="cancel")render(true);else if(i==="confirm"&&R?.hash===location.hash&&r===R.id)await jt(R.op,{id:r})}document.addEventListener("click",t=>{
const e=t.target.closest("[data-ds]");if(!e||!e.isConnected)return;t.preventDefault();qt(e).catch(Ct)});document.addEventListener("input",t=>{if(t.target.id==="design-name"&&N){N.name=t.target.value
;N.customName=true;Ot()}});document.addEventListener("change",t=>{if(t.target.id==="design-scope"&&N){N.scope=t.target.value;N.customScope=true;delete N.index;Ot()}});let Mt=0,Tt=""
;document.addEventListener("stream20:before-render",()=>{Mt=L(".design-scroll")?.scrollTop||0});document.addEventListener("stream20:render",()=>{
if(Tt===location.hash&&L(".design-scroll"))L(".design-scroll").scrollTop=Mt;Tt=location.hash;if(R&&R.hash!==Tt)R=null});window.addEventListener("storage",t=>{
if(t.key!==h("stream20-source-change"))return;try{if(JSON.parse(t.newValue)?.removed)return}catch{}H=true;if(ft==="design"&&!ht)render(true)});return{view:Dt,start:it,week:D,forget:Y}})();(()=>{
const t=t=>Array.isArray(t)?t.filter(t=>t&&typeof t==="object"):[];const e=t=>t.map(t=>_(t.name||"名称未保存")).join("、");const n=t=>t.map(t=>_(t.name||"地点未保存")).join(" → ")
;const a=e=>t(e.stops).filter(t=>t.arrived===true);const s=t=>et(t)?t.slice(0,4)+"年"+U(t):"日期未保存";const i=t=>'<p class="trip-hint">'+t+"</p>"
;const r=(t,e)=>'<button type="button" data-trips="'+t+'">'+e+"</button>";const o=new Map([["add","途中添加"],["acquire","已拿到"],["give","已交出"],["return","已归还"],["restore","恢复随身"],["undoAdd","撤销添加"]])
;const c=new Map([["event","单件复盘"],["day","每日复盘"],["hyp","假设"]]);function l(t){if(Number.isFinite(t.departedAt)&&t.departedAt>0){const e=new Date(t.departedAt)
;if(Number.isFinite(e.getTime()))return s(H(e))+" · "+F(e)+" 出发"}return s(t.day)+" · 记录日"}function d(n,a,s,i){const r=t(a.actions),o=t(a.bag).filter(t=>!t.status)
;const l=Array.isArray(a.checked)?new Set(a.checked):null;const d=t=>l?t.filter(t=>l.has(t.id)).length+" / "+t.length:t.length+" 项";const u=t=>!l?"未记录":l.has(t.id)?"已勾选":"未勾选";const p=[]
;if(o.length)p.push("随身 "+d(o));if(r.length)p.push((s==="before"?"出门动作 ":"动作 ")+d(r));if(!p.length)return"";const f=r.map(e=>{const r=n.id&&e.id?"checkNote:"+JSON.stringify([n.id,s,a.stop||0,e.id]):""
;const o=r&&S.meta[r]?.text;const l=i.get(e.id);const d=l?'<a class="trip-rule" href="#design?rule='+encodeURIComponent(e.id)+'" aria-label="查看行为设计，'+_(e.name)+'">查看设计 ›</a>':""
;const p=[...new Set(t(e.refs).map(t=>c.get(t.type)).filter(Boolean))];const f=p.length?"关联"+p.join("、"):e.origin==="source"?"来自复盘或假设":e.origin==="manual"?"自己添加":""
;return'<div class="trip-action"><span>'+u(e)+"</span><div>"+_(e.name)+(o?'<p class="trip-note">'+_(o)+"</p>":"")+(f||d?'<div class="trip-source">'+(f?"<small>"+f+"</small>":"")+d+"</div>":"")+"</div></div>"
}).join("");const m=l?["已勾选","未勾选"]:["未记录"];const h=m.map(t=>{const n=o.filter(e=>u(e)===t);return n.length?'<div class="trip-things"><span>'+t+"</span><div>"+e(n)+"</div></div>":""}).join("")
;return'<details class="trip-checks"><summary>'+(l?"已勾选":"核对项")+" · "+p.join(" · ")+"</summary>"+f+h+"</details>"}function u(e,n,a){const s=Number.isSafeInteger(n.stop)&&n.stop>0?n.stop:""
;const i=_(n.name||"地点未保存");const r=n.arrived===true?"":"<small>未记录到达</small>"
;const c=t(n.events).filter(t=>o.has(t.op)).map(t=>'<p class="trip-event">'+(t.transit&&t.op!=="add"?"途中 · ":"")+o.get(t.op)+" · "+_(t.name||"名称未保存")+"</p>").join("")
;const l=e.version===19&&Array.isArray(n.events)?"":p(n.bag);return'<li class="trip-stop" data-stop="'+s+'"><div class="trip-heading"><h3>'+i+"</h3>"+r+"</div>"+c+l+d(e,n,"leave",a)+"</li>"}
function p(n){const a=t(n);const s=[["途中添加",a.filter(t=>t.added)],["已交出",a.filter(t=>t.status==="given")],["已归还",a.filter(t=>t.status==="returned")]]
;return s.filter(([,t])=>t.length).map(([t,n])=>i("记录状态 · "+t+" "+e(n))).join("")}function f(r){const o=a(r),c=t(r.stops),f=t(r.route);const m=new Map;try{const t=Md.model
;for(const e of t.rules(t.current()))m.set(e.id,e)}catch{}const h=o.length?'<p class="trip-actual">'+n(o)+"</p>":i("未保存到达确认，下方仅列核对记录。")
;const y=f.length>1||f.length&&f[0].scene!==o[0]?.scene?'<p class="trip-planned">原定路线 · '+n(f)+"</p>":"";const v=t(r.departure)
;const g=Array.isArray(r.departure)?'<div class="trip-departure"><h3>出发时携带 <small>'+v.length+" 件</small></h3>"+(v.length?"<p>"+e(v)+"</p>":"")+"</div>":i("这趟没有单独保存出发时的背包。")
;const w=r.before?d(r,r.before,"before",m):"";const b=et(r.day)&&Number.isFinite(r.departedAt)&&r.day!==H(new Date(r.departedAt))?i("出发记录日 · "+s(r.day)):""
;const k=et(r.endedDay)&&r.day!==r.endedDay?" · 记录日 "+U(r.endedDay):"";const x=!Array.isArray(c.at(-1)?.bag)&&Array.isArray(r.bag)?i("结束时随身 · "+(e(t(r.bag).filter(t=>!t.status))||"无"))+p(r.bag):""
;return'<article class="trip-detail"><p class="trip-date"><span>'+l(r)+"</span>"+(o.length?"<span>确认到达 "+o.length+" 站</span>":"")+"</p>"+h+y+b+g+w+'<ol class="trip-stops">'+c.map(t=>u(r,t,m)).join("")+'<li class="trip-end">本次出行已结束'+k+x+"</li></ol></article>"
}function m(e){const s=t(S.meta.tripHistory?.trips).reverse();const o=et(e)?s.filter(t=>t.day===e):s;const c=Dr();let d=0,u=0;function p(s){const m=o[s],h=20
;const y="<header>"+(m&&o.length>1?r("all","‹ "+(et(e)?"当天":"全部")):"<span></span>")+'<h2 tabindex="-1">出行记录</h2>'+r("close","关闭")+"</header>";let v
;if(m)v=f(m);else if(!o.length)v=i(et(e)?"这一天还没有已结束的出行。":"结束一趟出行后，可以在这里回看。");else{const e=o.slice(d,d+h).map((e,s)=>{const i=a(e),o=t(e.stops);const c=i.length?n(i):o.length?"核对记录 · "+n(o):"未保存站次"
;return r(d+s,"<small>"+l(e)+"</small><span>"+c+"</span>")}).join("")
;v='<div class="trip-list">'+e+'</div><div class="trip-pages">'+(d?r("newer","较新出行"):"")+(d+h<o.length?r("older","更早出行"):"")+"</div>"}
Cr('<section class="trip-archive" aria-label="出行记录">'+y+v+"</section>");const g=c.querySelector(".trip-archive");g.querySelector("h2").focus({preventScroll:true});c.scrollTop=m?0:u
;g.addEventListener("click",t=>{const e=t.target.closest("[data-trips]");if(!e)return;const n=e.dataset.trips;if(n==="close")return jr();if(n==="all")return p(-1);if(n==="older"||n==="newer"){u=0
;d+=n==="older"?h:-h;return p(-1)}u=c.scrollTop;p(Number(n))})}p(et(e)&&o.length>1?-1:0)}document.addEventListener("click",t=>{const e=t.target.closest("[data-trip-history]")
;if(e&&e.isConnected)m(e.dataset.tripHistory)})})();function _d(t){const e=t.find(([t,e])=>t==="meta"&&e==="planning");const n=S.meta.planning||{}
;if(!e&&!t.some(([t,e,n])=>t==="days"&&JSON.stringify(S.days[e]?.plan)!==JSON.stringify(n?.plan)))return;const a=e?e[2]:{...n},s=P();if(!a?.tasks)return
;const i=new Map(t.filter(t=>t[0]==="days").map(t=>[t[1],t[2]]));const r=new Set([...a.tasks,...n.tasks||[]].map(t=>t.day).filter(t=>t>s));const o=(t,e,n)=>({primary:t.primary?.[e]||"",
tasks:(t.tasks||[]).filter(t=>t.day===e&&!t.cancelled&&!t.done).map(t=>{const a=[e,z(e,1)].flatMap(e=>((n.has(e)?n.get(e):S.days[e])?.plan||[]).filter(e=>e.taskId===t.id));return{id:t.id,
title:t.title,slot:a.length?a[0].start+"–"+a.at(-1).end:"",first:t.first||""}})});for(const s of r){const r=o(a,s,i);if(JSON.stringify(r)===JSON.stringify(o(n,s,new Map)))continue
;if(!e&&!t.some(t=>t[0]==="meta"&&t[1]==="planning"))t.push(["meta","planning",a]);a.prepared={...a.prepared};if(r.tasks.length)a.prepared[s]={...r,at:Date.now()};else delete a.prepared[s]
;if(!Object.keys(a.prepared).length)delete a.prepared}}function Rd(t,e){if(t>P())return"";const n=S.meta.planning||{},a=(n.tasks||[]).filter(e=>e.day===t);const s=(n.moves||[]).filter(e=>e.from===t)
;const i=(S.meta.reflows?.records||[]).filter(e=>e.day===t);const r=n.prepared?.[t],o=S.meta.reflows?.original?.[t];const c=r?.tasks||o?.tasks||[]
;const l=Object.values(S.meta.interruptions?.byTask||{}).flat().filter(e=>e.at&&P(new Date(e.at))===t);const d=[...e.tl||[],...e.tlShort||[]],u=d.reduce((t,e)=>t+ar(e),0)
;const p=t=>d.filter(e=>e.taskId===t).reduce((t,e)=>t+ar(e),0);const f=Object.values(S.hyps).filter(e=>e.created===t||e.ev?.some(e=>e.date===t));let m=[],h=false;try{
if(Md)m=Md.model.rules(Md.model.current()).filter(e=>e.createdAt&&P(new Date(e.createdAt))===t)}catch{h=true}const y=S.meta.tripHistory?.trips?.some(e=>e.day===t)
;if(!(y||h||a.length||s.length||l.length||i.length||f.length||m.length||c.length||u))return"";const v=(t,e)=>"<p><small>"+_(t)+"</small><span>"+_(e)+"</span></p>";const g=r?.primary||n.primary?.[t]
;let w="";if(c.length){w+="<h3>"+(r?"提前安排 · "+U(P(new Date(r.at)))+" "+F(r.at):"首次重排前")+"</h3>";for(const t of c.slice().sort((t,e)=>(t.slot||"99").localeCompare(e.slot||"99"))){
const e=(o?.parts||[]).filter(e=>e.row.taskId===t.id);const n=r?t.slot:e.length?e[0].row.start+"–"+e.at(-1).row.end:"";w+=v(n||"未定时",(t.id===r?.primary?"最重要 · ":"")+t.title)}}if(a.length||s.length){
w+="<h3>完成与去向</h3>";for(const t of a){const n=p(t.id)
;w+=v(t.done?"已完成":t.cancelled?"已取消":(e.plan||[]).some(e=>e.taskId===t.id&&e.flex===false)?"未标完成":"未完成",(!r&&t.id===g?"当前重点 · ":"")+t.title+(n?" · "+sr(n):""))}
for(const t of s)w+=v("已改期",t.title+" → "+U(t.to)+(t.at?" · "+F(t.at)+" 调整":"")+(p(t.id)?" · "+sr(p(t.id)):""))}if(l.length||i.length)w+="<h3>中断与调整</h3>";for(const e of l){
const a=(n.tasks||[]).find(t=>t.id===e.taskId)?.title||"当时的任务";const s={pending:"待继续",resumed:(e.closedAt?(P(new Date(e.closedAt))===t?"":U(P(new Date(e.closedAt)))+" ")+F(e.closedAt)+" ":"")+"已继续",
done:"已完成",cancelled:"已取消",replaced:"已更新"}[e.status]||"已结束等待";w+=v(F(e.at)+" 中断",a+" · "+s+(e.note?"\n"+e.note:""))}for(const t of i){
w+=v(F(t.at)+" 调整",(t.rows||[]).filter(t=>t.changed).map(t=>t.title+"　"+(t.before||"未定时")+" → "+(t.after||"暂不安排")).join("\n")+(t.undoneAt?"\n"+F(t.undoneAt)+" 已撤销":""))}
if(f.length||m.length)w+="<h3>假设、证据与提醒</h3>";for(const e of f){w+=v("当前假设",tt(e));for(const n of e.ev||[])if(n.date===t)w+=v(n.kind==="sup"?"支持":"反例",an(n))}if(h)w+=v("提示","暂时读不到清单，其他记录仍可查看。")
;for(const t of m)w+=v("新增提醒",t.name+(t.off||t.sceneOff?"（已停用）":""))
;w+='<div class="trace-links">'+(y?'<button type="button" data-trip-history="'+_(t)+'">当日出行 ›</button>':"")+'<a href="#tl?date='+t+'">查看时序 ›</a>'+(f.length?'<a href="#hyps">假设 ›</a>':"")+(m.length?'<a href="#design">设计 ›</a>':"")+"</div>"
;return'<details class="trace-day"'+yi("trace:"+t)+"><summary>计划与实际<span>"+(u?"已记 "+sr(u):"展开回看")+"</span></summary><div>"+w+"<small>时长按自然日汇总已存时段，含短记录。计划按凌晨 4 点分日。</small></div></details>"}
function Hd(){return Md?Nd.home():'<section class="card">清单资源未加载，请检查本地应用文件。<a href="#review">去复盘</a></section>'}function Bd(t,e){if(t===P())return(new Date).toISOString()
;const n=t.split("-").map(Number),a=/^(\d{1,2}):(\d{2})/.exec(e||"")||[0,"12","00"];return new Date(n[0],n[1]-1,n[2],+a[1],+a[2]).toISOString()}function Pd(){if(!dt){rt("还在打开记录本，稍等几秒再存。");return false
}return true}function zd(t){const e=P();return t>e?"eve":t===e?"morning":"late"}async function Jd(t,e,n=false,a="",s=false){if(!ht||yt.reviewSaving||ht.data._reviewConflict||!Pd())return
;const i=ht,r=i.type+":"+i.key;yt.reviewSaving=true;L("#workspace").inert=true;try{await Tr(t,[],[[N,r]])}catch(t){if(ht===i&&ht.dirty)ls()
;rt(t.message?.includes("另一个页面")?t.message:"复盘保存失败，文字还在，请重试。");return}finally{yt.reviewSaving=false;L("#workspace").inert=false}Te(s?e:null);if(s&&!await Me(e))a="已从本机记录删除，旧备份或草稿未能清理。";if(ht!==i){
if(vt[r]===i.data){delete vt[r];Ce()}return}Ya();yt.skipOpen=false;yt.deleteReview=null;if(e.type==="day")mt=e.id.slice(0,10);render();window.scrollTo(0,0);if(!n){rt(a||"复盘已保存。");return}try{
await Ld.start(e)}catch{rt("复盘已保存，可从原文重新打开提醒预览。")}}const A={remind(){if(!ht||yt.reviewSaving||!["evening","event","min"].includes(ht.type))return;if(!ht.dirty){const t=ht.type==="event"?{type:"event",
id:ht.key}:{type:"day",id:S.days[ht.key]?.evening?.sourceId||ht.key};if(Ua(t)&&!vt[ht.type+":"+ht.key]){Ya();render();return Ld.start(t)}}return A[as[ht.type]](true)},savedRemind(t){
if(yt.reviewSaving)return;const{type:e,id:n}=t.dataset,a={type:e,id:n};if(!Ua(a))return rt("原记录已删除。");if(ht?.dirty&&Ya(true)===false)return;return Ld.start(a)},reviewDesigns(t){
if(ht?.dirty&&Ya(true)===false)return;return Ld.week(t.dataset.key)},loadReviewDraft(){if(ht)Va(ht.type,ht.key)},discardOldReview(){if(!ht)return;const{type:t,key:e}=ht;Ya()
;if(t==="event"&&!S.events[e])return render();Va(t,e)},askDeleteDay(){yt.deleteReview=ht.key;render()},cancelDeleteDay(){yt.deleteReview=null;render()},deleteDayReview(){
if(!ht||yt.deleteReview!==ht.key)return;const t=ht.key,e=G(t);if(!e.evening)return;const n=e.evening.sourceId||t;e.evening=null;return Jd([["days",t,e]],{type:"day",id:n},false,"当天复盘已删除。",true)},
theme(t){Rs.theme=t.dataset.v;fa();ma(Rs.theme);render()},monthFinish(t){const e=!yt.open.has("month:finish");hi("month:finish",e);t.setAttribute("aria-expanded",String(e))
;L("#month-finish").hidden=!e},monthInfo(t){const e=!yt.open.has("month:info");hi("month:info",e);t.setAttribute("aria-expanded",String(e));L("#month-info").hidden=!e},summaryClose(){Ra()},
dismissReminder(t){const e=P(),n=Rs.predDismiss;Rs.predDismiss={date:e,types:Array.from(new Set((n&&n.date===e&&Array.isArray(n.types)?n.types:[]).concat(t.dataset.v)))};fa();render()},
reviewExcerpt(t){const e="excerpt:"+t.dataset.key,n=!yt.open.has(e);hi(e,n);L("#review-excerpt").classList.toggle("expanded",n);t.textContent=n?"收起摘录":"展开摘录";t.setAttribute("aria-expanded",String(n))
},reviewMenu(t){const e=L("#day-actions");e.dataset.key=t.dataset.key;e.dataset.from="review";e.showModal()},summaryMenu(){if(!yt.moreDay)return;const t=L("#day-actions");t.dataset.key=yt.moreDay
;t.dataset.from="summary";t.showModal()},hypMenu(t){Ja(t.dataset.id)},hypMenuClose(){za()},hypFilter(t){yt.hypFilter=t.dataset.v;render()},dayActionsClose(){Pa()},summaryWord(){
const t=L("#day-actions").dataset.key;Pa();A.wordDay({dataset:{key:t}})},summaryCopy(){const t=L("#day-actions").dataset.key;Pa();if(L("#day-actions").dataset.from!=="review")Ra(true,false);A.copy({
dataset:{key:t}})},moreOpen(t){const e=t.dataset.key,n=t.dataset.section;if(!et(e)||!Object.prototype.hasOwnProperty.call(Vn,n))return;yt.moreReturn={day:e,section:n,scroll:window.scrollY,
month:yt.moreMonth};history.replaceState(null,"",$n(e));location.hash=$n(e,n)},moreBack(t){const e=t.dataset.key,n=yt.moreReturn;if(n&&n.day===e&&n.section===t.dataset.section)history.back();else{
history.replaceState(null,"",$n(e));$d()}},fold(t){Ps(t,t.getAttribute("aria-expanded")!=="true")},capExpand(t){const e=t.getAttribute("aria-expanded")!=="true"
;document.querySelectorAll('[data-act="capExpand"]').forEach(e=>{if(e!==t&&e.getAttribute("aria-expanded")==="true")Ps(e,false)})
;Array.from(yt.open).filter(t=>t.startsWith("cap:")).forEach(t=>yt.open.delete(t));Ps(t,e)},deleteCap(t){Zs(t.dataset.key,t.dataset.id)},async undoCap(){if(qr.undo){const t=qr.undo
;clearTimeout(t.timer);qr.undo=null;Qs();try{await t.run()}catch{rt("撤销失败。")}}else ei()},weekPick(t){bs=false;Os(t.dataset.key)},weekMove(t){Ls(+t.dataset.v)},captureToggle(t){
const e=document.getElementById(t.getAttribute("aria-controls"));if(!e)return;const n=t.getAttribute("aria-expanded")!=="true";hi(t.dataset.uiOpen,n);e.hidden=!n
;t.setAttribute("aria-expanded",String(n));t.querySelector(".capture-label").textContent=n?t.dataset.closeLabel:t.dataset.openLabel;t.querySelector(".capture-sign").textContent=n?"−":"＋"},open(t){
const e=null;if(t.dataset.type==="evening"||t.dataset.type==="min"||t.dataset.type==="morning")Va(t.dataset.type,t.dataset.key,e)},writingStep(t){const e=L("#writing-"+t.dataset.v);if(e){e.focus({
preventScroll:true});e.scrollIntoView({block:"start",behavior:xs()?"auto":"smooth"})}},cancel(){if(Ya(true)===false)return;if(ft==="week"){location.hash="#more";return}render();window.scrollTo(0,0)},
pick(t){if(!ht)return;let e=t.dataset.v;if(/^\d+$/.test(e)&&t.dataset.f==="inten")e=+e;const n=st(ht.data,t.dataset.f)
;at(ht.data,t.dataset.f,n===e?["D.op","D.str","hypKind"].includes(t.dataset.f)?n:"":e);ht.dirty=true;vt[ht.type+":"+ht.key]=ht.data;qe();render()},tog(t){if(!ht)return
;const e=(st(ht.data,t.dataset.f)||[]).slice(),n=t.dataset.v,a=e.indexOf(n);if(a>=0)e.splice(a,1);else e.push(n);at(ht.data,t.dataset.f,e);ht.dirty=true;vt[ht.type+":"+ht.key]=ht.data;qe();render()},
more(){ht.data.more=true;render();const t=L("#f-quote");if(t)t.focus()},moment(t){const e=t.dataset.v,n=ht.data;n.C=n.C||{};n.C.src=n.C.src===e?"":e;if(e.startsWith("cap:")&&n.C.src===e){
const t=S.days[ht.key],a=t&&(t.caps||[]).find(t=>t.id===e.slice(4));if(a){if(!n.C.fact)n.C.fact=a.fact||"";if(!n.C.quote)n.C.quote=a.quote||"";if(!n.C.body)n.C.body=(a.body||[]).join("、")
;if(!n.C.did)n.C.did=[a.did,a.wanted&&"想做没做："+a.wanted].filter(Boolean).join("；");if(!n.C.care)n.C.care=a.care||""}}if(e.startsWith("pred:")&&n.C.src===e){
const t=(S.days[ht.key].preds||[]).find(t=>t.id===e.slice(5));if(t&&!n.C.fact)n.C.fact=n.R[t.id]&&n.R[t.id].a?"预测「"+t.text+"」，实际："+n.R[t.id].a:""}ht.dirty=true;vt[ht.type+":"+ht.key]=n;qe();render()},
testHyp(t){const e=S.hyps[t.dataset.id];if(!e)return;const n=ht.data;if(n.hid===e.id){n.hid=null}else{n.hid=e.id;n.specific=tt(e).replace("我可能会","我会")}ht.dirty=true;vt[ht.type+":"+ht.key]=n;qe()
;render()},async saveMorning(){if(!Pd())return;const t=ht.key,e=ht.data,n=G(t),a=(new Date).toISOString(),s=zd(t);if(![e.change,e.emotion,e.specific].some(t=>t?.trim())){rt("至少写一条新预测。");return}
n.preds??=[];[["change",e.change],["emotion",e.emotion],["specific",e.specific]].forEach(t=>{const i=(t[1]||"").trim();if(i)n.preds.push({id:V(),kind:t[0],text:i,
hid:t[0]==="specific"?e.hid||null:null,at:a,src:s,result:"",actual:""})});if(!n.preds.length){rt("至少写一条。");return}if(yt.predSaving)return;const i=ht;yt.predSaving=true;L("#workspace").inert=true;try{
await Tr([["days",t,n]],[],[[N,"morning:"+t]]);if(ht===i){Ya();render()}rt("存好了。晚上见。")}catch(t){rt(t.message||"预测未保存，文字还在。")}finally{yt.predSaving=false;L("#workspace").inert=false}},delPred(t){
if(!Pd())return;const e=G(t.dataset.key);e.preds=e.preds.filter(e=>e.id!==t.dataset.id);Ee("days",t.dataset.key,e).catch(()=>{});render()},async saveEvening(t=false){if(!Pd())return
;const e=ht.key,n=Y(ht.data),a=G(e),s=(new Date).toISOString(),i=a.evening&&a.evening.mode==="std"?a.evening:null;Fd(a,n.R);delete n._reviewBase;const r={...i,reviewRevision:V(),
sourceId:i?i.sourceId||e:e+"|"+V(),mode:"std",at:i?i.at:s,edited:i?s:null,after:n.after||"",surprise:(n.surprise||"").trim(),raw:n,D:i?i.D:null,E:i?i.E:null};const o=[];if(!i||!i.D||i.D.op==="none"){
r.D=Ud(e,n.D,o)}r.E=Wd(e,n.E,i&&i.E,o);a.evening=r;delete a.skip;a.skip=null;return Jd([["days",e,a],...o],{type:"day",id:r.sourceId},t===true,Kd(r.D))},async saveMin(t=false){if(!Pd())return
;const e=ht.key,n=Y(ht.data),a=G(e),s=(new Date).toISOString(),i=a.evening&&a.evening.mode==="min"?a.evening:null;Fd(a,n.R);delete n._reviewBase;const r={...i,reviewRevision:V(),
sourceId:i?i.sourceId||e:e+"|"+V(),mode:"min",edited:i?s:null,at:i?i.at:s,late:e<P(),after:n.after||"",raw:n,D:i?i.D:null};const o=[]
;if((!i||!i.D||i.D.op==="none")&&((n.D.sit||"").trim()||(n.D.rea||"").trim()))r.D=Ud(e,{op:"new",sit:n.D.sit,rea:n.D.rea,review:r.sourceId},o);a.evening=r;a.skip=null;return Jd([["days",e,a],...o],{
type:"day",id:r.sourceId},t===true,Kd(r.D))},skipOpen(){yt.skipOpen=!yt.skipOpen;render()},async skip(t){if(!Pd())return;const e=G(t.dataset.key);e.skip={reason:t.dataset.v,at:(new Date).toISOString()
};yt.skipOpen=false;render();try{await Ee("days",t.dataset.key,e);rt("留白也收好了。下次想写时再来。")}catch(t){}},async saveCap(){if(!Pd()||!ht||ht.type!=="capture"||yt.capSaving)return;const t=Y(ht.data)
;if(!(t.fact||"").trim()&&!(t.quote||"").trim()&&!(t.emos||[]).length){rt("至少写一句发生了什么，或者点一个情绪。");return}const e=ht.key!=="new"
;const n=P(),a=e?ht.key.split("|")[0]:mt>n?n:mt,s=e?ht.key.split("|")[1]:V();const i=G(a),r=i.caps.find(t=>t.id===s);const o={...r,id:s,at:r?r.at:Bd(a,t.time),fact:(t.fact||"").trim(),emos:t.emos||[],
inten:t.inten||0,quote:(t.quote||"").trim(),body:t.body||[],did:(t.did||"").trim(),wanted:(t.wanted||"").trim(),care:(t.care||"").trim(),tags:t.tags||[],hyp:t.hyp&&S.hyps[t.hyp]?t.hyp:null,
hypKind:t.hypKind==="con"?"con":"sup"};o.done=!!(o.quote||o.care);i.caps=r?i.caps.map(t=>t.id===s?o:t):i.caps.concat([o]);const c=ln(a,o,r);const l=ht;yt.capSaving=true
;const d=L('[data-act="saveCap"]');if(d){d.disabled=true;d.textContent="正在保存…"}try{await Tr([["days",a,i],...c],[],[[N,l.type+":"+l.key]]);delete vt[l.type+":"+l.key];Ce();if(!e)Hs()
;yt.capSaving=false;if(ht===l){ht=null;yt.fresh=s;ft="capture";mt=a;if(location.hash!=="#capture")history.replaceState(null,"","#capture");Xs();render();const t=L("#f-fact");if(t){t.focus({
preventScroll:true});Ys()}}rt(o.hyp?"记下了，也给 "+Ge(S.hyps[o.hyp])+" 记了一条"+(o.hypKind==="con"?"反例":"支持")+"。":"记下了。")}catch(t){yt.capSaving=false;if(ht===l)render();rt("这次没存好，内容还在，请稍后再试。")}},editCap(t){
const e=t.dataset.key,n=S.days[e],a=n&&n.caps.find(e=>e.id===t.dataset.id);if(!a)return;ht=null;ft="capture";if(location.hash!=="#capture")history.replaceState(null,"","#capture")
;const s="capture:"+e+"|"+a.id;ht={type:"capture",key:e+"|"+a.id,data:vt[s]?Y(vt[s]):Object.assign(Y(a),{more:true}),dirty:false};render();window.scrollTo(0,0)},delCap(){
if(!ht||ht.type!=="capture"||ht.key==="new")return;const t=ht.key.split("|");Zs(t[0],t[1])},async saveWeek(){if(!Pd()||!ht||yt.reviewSaving)return;const t=ht.key,e=ht,n=Y(ht.data)
;n.at=(new Date).toISOString();yt.reviewSaving=true;try{await Tr([["weeks",t,n]],[],[[N,"week:"+t]]);if(ht===e){delete vt["week:"+t];Ce();ht.dirty=false;render()}rt("已保存周复盘。")}catch(t){
rt(t.message||"未能保存周复盘，文字还在。")}finally{yt.reviewSaving=false}},weekNav(t){ls();const e=z(ht.key,+t.dataset.v);yt.weekKey=e;ht=null;render()},goWeek(t){yt.weekKey=t.dataset.key;ht=null
;if(location.hash==="#week"){ft="week";render()}else location.hash="#week"},hypNew(){yt.hypNew||={};render();L("#hn-sit")?.focus()},hypNewCancel(){yt.hypNew=false;yn();render()},async hypNewSave(){
const t=L("#hn-sit").value.trim(),e=L("#hn-rea").value.trim(),n=L("#hn-ev").value.trim();if(!t||!e)return rt("情境和反应都要写。");const a=tn({no:Ze(),sit:t,rea:e,ev:n?[{date:P(),kind:"sup",note:n,str:"strong"
}]:[]});return wn([["hyps",a.id,a],["meta","counters",{...S.meta.counters,hypSeq:a.no}]],()=>{yt.hypNew=false;yt.hypFilter="test"},"加进清单了，编号 "+Ge(a)+"。")},hypAct(t){za(false);const{id:e,v:n}=t.dataset
;if(yt.hypOpen?.id!==e||yt.hypOpen.act!==n){if(gn())return;yt.hypOpen={id:e,act:n,str:"strong"}}render();const a=Array.from(document.querySelectorAll("[data-hyp-id]")).find(t=>t.dataset.hypId===e)
;(L("#hx-note")||L("#hx-text")||L("#ex-note")||a?.querySelector('.inline [data-act="hypClose"]'))?.focus()},hypStr(t){if(yt.hypOpen)yt.hypOpen.str=t.dataset.v;yn();render();L("#hx-note")?.focus()},
hypClose(){if(yt.hypOpen?.ei!=null&&gn())return;yt.hypOpen=null;yn();render()},evEdit(t){if(yt.hypOpen?.ei!=null&&gn())return;const e=yt.hypOpen,n=e&&S.hyps[e.id],a=+t.dataset.i,s=n&&(n.ev||[])[a]
;if(!s)return;e.ei=a;e.del=null;e.fp=JSON.stringify(s);e.draft={date:s.date||P(),kind:s.kind==="con"?"con":"sup",str:s.str==="weak"?"weak":"strong",note:an(s)};render();const i=L("#ex-note")
;if(i)i.focus()},evPick(t){fn();const e=yt.hypOpen;if(!e||!e.draft)return;e.draft[t.dataset.f]=t.dataset.v;yn();render()},evDelAsk(t){if(yt.hypOpen?.ei!=null&&gn())return
;const e=yt.hypOpen,n=e&&S.hyps[e.id],a=+t.dataset.i,s=n&&(n.ev||[])[a];if(!s)return;e.del=a;e.ei=null;e.fp=JSON.stringify(s);render()},evCancel(){const t=yt.hypOpen;if(t){t.ei=null;t.del=null
;delete t.draft;delete t.fp}yn();render()},async evSave(){if(!Pd())return;fn();const t=yt.hypOpen;if(!t||t.ei==null)return;const e=t.draft||{};if(!/^\d{4}-\d{2}-\d{2}$/.test(e.date||"")){rt("日期没填好。")
;return}const n=mn(t.ei);if(!n)return;const{o:a,h:s,cur:i}=n,r=a.ei;if(e.date!==i.date&&e.date>P()){rt("日期不能是以后的日子。");return}const o=Object.assign({},i,{date:e.date,kind:e.kind==="con"?"con":"sup",
str:e.str==="weak"?"weak":"strong",note:(e.note||"").trim()});if(typeof i.src==="string"&&i.src.startsWith("review:")){if(o.note.trim()===an(i).trim())o.note=i.note;else delete o.src}
if(JSON.stringify(o)===JSON.stringify(i)){a.ei=null;render();rt("没有改动。");return}if(i.src?.startsWith("arc:"))delete o.src;s.ev=s.ev.slice();s.ev[r]=o;s.updated=(new Date).toISOString()
;const c=[["hyps",s.id,s]],l=dn(i);if(l&&l.cap.hyp===s.id&&o.kind!==i.kind){const t=Y(S.days[l.k]);t.caps=t.caps.map(t=>t.id===l.id?Object.assign({},t,{hypKind:o.kind}):t);c.push(["days",l.k,t])}
return wn(c,()=>{a.ei=null;delete a.draft;delete a.fp},"改好了。")},async evDel(){if(!Pd())return;const t=yt.hypOpen;if(!t||t.del==null)return;const e=mn(t.del);if(!e)return;const{o:n,h:a,cur:s}=e,i=n.del
;a.ev=a.ev.filter((t,e)=>e!==i);a.updated=(new Date).toISOString();const r=[["hyps",a.id,a]],o=dn(s);if(o&&o.cap.hyp===a.id){const t=Y(S.days[o.k])
;t.caps=t.caps.map(t=>t.id===o.id?Object.assign({},t,{hyp:null}):t);r.push(["days",o.k,t])}return wn(r,()=>{n.del=null;delete n.fp;if(!a.ev.length)yt.hypOpen=null},"删掉了这条证据。")},async hypEv(t){
const e=Y(S.hyps[t.dataset.id]);if(!e)return;const n=L("#hx-note").value.trim(),a=yt.hypOpen?.str==="weak"?"weak":"strong",s=t.dataset.v;e.ev=(e.ev||[]).concat([{date:P(),kind:s,note:n,str:a}])
;e.updated=(new Date).toISOString();return wn([["hyps",e.id,e]],()=>{yt.hypOpen=null},s==="con"?"反例记下了。":"支持证据已保存。")},async hypStatus(t){za();if(gn())return;const e=Y(S.hyps[t.dataset.id])
;if(!e)return;e.status=t.dataset.v;e.updated=(new Date).toISOString();return wn([["hyps",e.id,e]],()=>{yt.hypOpen=null})},async hypRevise(t){if(!Pd())return;const e=Y(S.hyps[t.dataset.id])
;if(!e)return;const n=(L("#hx-text").value||"").trim();if(!n){rt("改写后的版本不能是空的。");return}if(Dn(n,tt(e))){rt("还没改动。");return}const a=P();en(e,a);e.text=n;e.sit=null;e.rea=null;e.ev=[];e.revisedOn=a
;e.verBy=null;e.status="test";e.updated=(new Date).toISOString();e.reviewRevision=V();return wn([["hyps",e.id,e]],()=>{Te();yt.hypOpen=null},Ge(e)+" 已改写，原文保留在历史中。")},async hypDel(t){
const e=t.dataset.id;return wn([["hyps",e]],async()=>{yt.hypOpen=null;const t={type:"hyp",id:e};Te(t);if(!await Me(t))rt("已删除，旧备份未能清理。")})},logOpen(t){
yt.logOpen=yt.logOpen===t.dataset.key?null:t.dataset.key;render()},copy(t){const e=t.dataset.key;Oi((xi(e)||"【复盘日 "+e+" "+K(e)+"】\n今天还没有记录。")+"\n\n"+Si()+"\n\n"+Ii+"\n"+Di)},copyAll(){
const t=Ve().filter(t=>t<=P()).sort();Oi(t.map(xi).filter(Boolean).join("\n\n")+"\n\n"+Si())},closeCopy(){yt.copy=null;render()},newEvent(){Va("event","new")
;if(ht&&ht.type==="event"&&!S.events[ht.key]&&!ht.data.capRef&&mt<=P()){ht.data.date=mt;render()}},selDay(t){Os(z(mt,+t.dataset.v))},selToday(){Os(js())},calToggle(){yt.cal=!yt.cal
;yt.calMonth=mt.slice(0,7);render()},calMonth(t){const e=+t.dataset.v;if(t.dataset.mode==="pick"){yt.calMonth=Zn(yt.calMonth||mt.slice(0,7),e);render()
;const t=L('#day-picker [data-act="calMonth"][data-v="'+e+'"]');if(t&&!t.disabled)t.focus({preventScroll:true});ea("#day-picker .calendar-grid, #day-picker .calhead > span",e);return}Ha(e)},
calPick(t){const e=t.dataset.key;if(t.dataset.mode==="pick"){yt.cal=false;if(e===mt)render();else Os(e);L("#day-label").focus({preventScroll:true});return}_a(e)},goDay(t){const e=t.dataset.key
;mt=e>z(P(),1)?P():e;yt.cal=false;const n="#"+t.dataset.v;if(location.hash===n)$d();else location.hash=n},eventFromCap(t){const e=We(t.dataset.key,t.dataset.id)
;Va("event",e?e.id:"new|"+t.dataset.key+"|"+t.dataset.id)},editEvent(t){Va("event",t.dataset.id)},evCap(t){const e=t.dataset.v.split("|");$e(ht.data,e[0],e[1]);ht.dirty=true
;vt[ht.type+":"+ht.key]=ht.data;qe();render()},delEventAsk(){ht.data._del=true;render()},delEventNo(){ht.data._del=false;render()},async delEvent(){if(!ht||ht.type!=="event"||!S.events[ht.key])return
;const t=ht.key,e=[["events",t]],n=Ye(S.events[t].capRef);if(n?.c.reviewId===t){const t=G(n.k);delete t.caps.find(t=>t.id===n.c.id).reviewId;e.push(["days",n.k,t])}return Jd(e,{type:"event",id:t
},false,"已删除单件复盘。",true)},async saveEvent(t=false){if(!Pd())return;const e=Y(ht.data),n=P(),a=S.events[ht.key]||null;const s=(e.title||"").trim(),i=(e.facts||"").trim();if(!s&&!i){rt("至少写一句是什么事。")
;return}const r=a?a.id:V(),o=(new Date).toISOString();let c=/^\d{4}-\d{2}-\d{2}$/.test(e.date||"")?e.date:n;if(c>n)c=n;const l=[];const d=a&&a.Dres&&a.Dres.op!=="none"?a.Dres:Ud(c,e.D,l)
;const u=t=>(t||"").trim();const p={...a,reviewRevision:V(),id:r,date:c,created:a?a.created:o,updated:o,capRef:e.capRef||null,title:s||i.slice(0,30),facts:i,quote:u(e.quote),emos:e.emos||[],
inten:e.inten||0,body:e.body||[],expect:u(e.expect),gap:u(e.gap),fork:u(e.fork),alt:u(e.alt),why:u(e.why),care:u(e.care),friend:u(e.friend),nextIf:u(e.nextIf),nextThen:u(e.nextThen),after:e.after||"",
D:e.D,Dres:d};p.done=!!(p.fork||p.care||p.nextThen||d&&d.op!=="none");if(!a&&p.capRef){const t=Ye(p.capRef);if(t){if(We(t.k,t.c.id))return rt("这条随手记已有复盘，请打开原文。");const e=G(t.k)
;e.caps.find(e=>e.id===t.c.id).reviewId=r;l.push(["days",t.k,e])}}return Jd([["events",r,p],...l],{type:"event",id:r},t===true,Kd(d))},async wordEvent(t){const e=S.events[t.dataset.id];if(!e)return
;if(!gt){rt("这里不能保存文件，可以先用「复制给 Claude」把文字留下来。");return}let n;try{n=Yi(zi(e))}catch(t){rt("生成 Word 时出错了，先用「复制给 Claude」把文字留下来。");return}
const a=String(e.title||"").replace(/[\\\/:*?"<>|\s]+/g,"").slice(0,14);try{await gt.save({filename:"单件复盘-"+e.date+(a?"-"+a:"")+".docx",data:n});rt("Word 保存好了。")}catch(t){
if(t&&t.code==="declined")return;rt("没保存成功，可以先用「复制给 Claude」把文字留下来。")}},copyEvent(t){const e=S.events[t.dataset.id];if(e)Oi(Ji(e)+"\n\n"+Si()+"\n\n"+Fi+"\n"+Di)},async wordDay(t){if(!gt){
rt("这里不能保存文件，可以先用「复制给 Claude」把文字留下来。");return}const e=t.dataset.key;let n;try{n=Yi(_i(e))}catch(t){rt("生成 Word 时出错了，先用「复制给 Claude」把文字留下来。");return}try{await gt.save({filename:"复盘-"+e+".docx",data:n})
;rt("Word 保存好了。")}catch(t){if(t&&t.code==="declined")return;if(t&&t.code==="rate_limited")rt("上一个保存窗口还开着，处理完再点一次。");else rt("没保存成功，可以先用「复制给 Claude」把文字留下来。")}},async export(){
if(!confirm("导出的 JSON 含未加密的私人记录，可能包括对话。确定继续？"))return;try{const{snap:t,created:e}=await pe();const n=JSON.stringify({app:"自我观察本",exportedAt:e,...t.cols},null,2);await Le("自我观察本-全部数据-"+P()+".json",n)
;rt("已请求保存 JSON，请检查文件。")}catch(t){if(t?.code!=="declined")rt("没有完成导出，请核对保存中的内容后重试。")}},impOpen(){Va("import","new")},impParse(){const t=ht.data,e=L("#f-text");if(e)t.text=e.value;const n=Sn(t.text)
;if(n.error){t.err=[n.error];t.a=null;render();return}const a=In(n.obj);if(a.length){t.err=a;t.a=null;render();return}t.err=null;t.a=n.obj;t.mode=Ke(n.obj.date).length?null:"add";t.tmr=true
;vt[ht.type+":"+ht.key]=t;qe();render();window.scrollTo(0,0)},impBack(){ht.data.a=null;ht.data.err=null;render()},impMode(t){ht.data.mode=t.dataset.v;render()},impTmr(){ht.data.tmr=!ht.data.tmr
;render()},async impCommit(){if(!Pd()||!ht||!ht.data.a)return;const t=ht.data,e=t.a,n=Ke(e.date);if(n.length&&!t.mode){rt("先选「覆盖」还是「另存一条」。");return}
const a=t.mode&&t.mode!=="add"?S.archives[t.mode]:null;const s=Cn(e,a);if(s.errors.length){render();return}const i=(new Date).toISOString();const r={id:s.recId,date:e.date,time:e.time||"",
chat_link:e.chat_link||"",imported:i,data:e,applied:s.items,tmrPredId:null,resolvedQ:[]};const o=String(e.tomorrow_prediction||"").trim();if(o&&t.tmr){const t=z(e.date,1),n=s.days[t]||G(t)
;r.tmrPredId=V();n.preds=(n.preds||[]).concat([{id:r.tmrPredId,kind:"specific",text:o,hid:null,at:i,src:"eve",result:"",actual:"",arc:r.id}]);s.days[t]=n}if(yt.importSaving)return;const c=ht,l=[]
;s.putIds.forEach(t=>l.push(["hyps",t,s.hs[t]]));s.delIds.forEach(t=>l.push(["hyps",t]));Object.keys(s.days).forEach(t=>l.push(["days",t,s.days[t]]));if(s.seq>Qe())l.push(["meta","counters",{
...S.meta.counters,hypSeq:s.seq}]);l.push(["archives",r.id,r]);if(a)l.push(["archives",a.id]);yt.importSaving=true;L("#workspace").inert=true;try{await Tr(l);Te();if(ht===c){Ya()
;if(e.date<=z(P(),1))mt=e.date;if(location.hash==="#review"){ft="review";render()}else location.hash="#review"}rt("导入好了，归到 "+U(e.date)+(s.items.length?"，假设清单变了 "+s.items.length+" 处":"")+"。")}catch(t){
rt("导入未保存。"+(t.message||"请重试。"))}finally{yt.importSaving=false;L("#workspace").inert=false}},openDay(t){mt=t.dataset.key;if(location.hash==="#review")$d();else location.hash="#review"},
async qToggle(t){if(!Pd())return;const e=Y(S.archives[t.dataset.id]);if(!e)return;const n=+t.dataset.v,a=new Set(e.resolvedQ||[]);if(a.has(n))a.delete(n);else a.add(n)
;e.resolvedQ=Array.from(a).sort((t,e)=>t-e);const s=Ee("archives",e.id,e);render();try{await s}catch(t){}},arcDelAsk(t){yt.arcDel=t.dataset.id;render()},arcDelNo(){yt.arcDel=null;render()},
async arcDel(t){if(!Pd())return;const e=S.archives[t.dataset.id];if(!e)return;const n=Y(S.hyps)||{},a={};jn(e,n,a);const s=An(n),i=[];s.putIds.forEach(t=>i.push(["hyps",t,n[t]]))
;s.delIds.forEach(t=>i.push(["hyps",t]));Object.keys(a).forEach(t=>i.push(["days",t,a[t]]));i.push(["archives",e.id]);try{await Tr(i);Te();yt.arcDel=null;render();rt("存档已删除。独立证据与已判预测保留。")}catch(t){
rt("删除未保存。"+(t.message||"请重试。"))}}};function Fd(t,e){t.preds=t.preds.map(t=>{const n=e&&e[t.id];return n?Object.assign({},t,{result:n.r||"",actual:(n.a||"").trim()}):t})}function Ud(t,e,n){
if(!e||e.op==="none")return{op:"none"};const a=(new Date).toISOString();if(e.op==="new"){const a=(e.sit||"").trim(),s=(e.rea||"").trim();if(!a&&!s)return{op:"none"};const i=tn({no:Ze(),
sit:a||"（情境没写）",rea:s||"（反应没写）",date:t,ev:[{date:t,kind:"sup",note:(e.ev||"").trim(),...e.review?{src:"review:"+e.review}:{},str:e.str==="weak"?"weak":"strong"}]});n.push(["hyps",i.id,i])
;n.push(["meta","counters",{...S.meta.counters,hypSeq:i.no}]);return{op:"new",hid:i.id,text:Ge(i)+" "+tt(i),
line:'<div class="hmeta"><span class="hno">'+Ge(i)+"</span></div>"+'<div class="hmeta"><span class="st test">新假设</span></div>'+Rn(i)}}if(e.op==="old"&&e.hid&&S.hyps[e.hid]){
const s=Y(S.hyps[e.hid]),i=e.kind==="con"?"con":"sup";s.ev=(s.ev||[]).concat([{date:t,kind:i,note:(e.ev||"").trim(),str:e.str==="weak"?"weak":"strong"}]);s.updated=a;n.push(["hyps",s.id,s]);return{
op:"old",hid:s.id,kind:i,text:Ge(s)+" "+tt(s)+"（"+(i==="con"?"反例":"支持")+"）",
line:'<div class="hmeta"><span class="st '+(i==="con"?"revised":"test")+'">'+(i==="con"?"记了一次反例":"记了一次支持")+"</span></div>"+Rn(s)}}return{op:"none"}}function Wd(t,e,n,a){e=e||{};const s={
watch:(e.watch||"").trim(),tmr:(e.tmr||"").trim(),predId:n?n.predId:null};const i=z(t,1);if(s.tmr||s.predId){const t=G(i);if(s.predId&&t.preds.some(t=>t.id===s.predId)){
if(s.tmr)t.preds=t.preds.map(t=>t.id===s.predId?Object.assign({},t,{text:s.tmr}):t);else{t.preds=t.preds.filter(t=>t.id!==s.predId);s.predId=null}}else if(s.tmr){s.predId=V();t.preds.push({
id:s.predId,kind:"specific",text:s.tmr,hid:null,at:(new Date).toISOString(),src:"eve",result:"",actual:""})}a.push(["days",i,t])}return s}function Kd(t){if(!t||t.op==="none")return""
;if(t.op==="new")return"写完了。新假设进了清单。";const e=S.hyps[t.hid];if(!e)return"写完了。";const n=Be(e,"sup"),a=Be(e,"con");if(t.kind==="con")return"记了一次反例。去清单里缩小它的条件。"
;if(e.status==="test"&&n>=3&&a===0)return"这条已经支持 "+n+" 次，可以在清单里升为「较可信」。";return"写完了。"}document.addEventListener("toggle",t=>{const e=t.target
;if(e.isConnected&&e.matches("details[data-ui-open]"))hi(e.dataset.uiOpen,e.open)},true);document.addEventListener("click",t=>{const e=t.target.closest(".tabs a")
;if(e&&e.getAttribute("href")===(location.hash||"#home")){t.preventDefault();$d();return}const n=t.target.closest("[data-act]");if(!n)return
;const a=xo[n.dataset.act]||Po[n.dataset.act]||yc[n.dataset.act];if(a){t.preventDefault();if(qr.busy)return;qr.busy=true;Promise.resolve().then(()=>a(n)).catch(t=>Nr(t.message||"保存失败。")).finally(()=>{
qr.busy=false});return}if(yt.reviewSaving||yt.hypSaving)return;if(!Cc&&n.dataset.act==="aiOpen"){t.preventDefault();location.hash="#ai?day="+n.dataset.key;return}
const s=Cc&&(yd[n.dataset.act]||Sl[n.dataset.act])||A[n.dataset.act];if(s){t.preventDefault();s(n,t)}});document.addEventListener("input",t=>{if(ft==="hyps"&&!ht&&/^(hn|hx|ex)-/.test(t.target.id)){
vn(t.target);yn()}const e=t.target;if(!ht||!e.dataset||!e.dataset.f)return;at(ht.data,e.dataset.f,e.value);ht.dirty=true;if(e.id==="f-fact")Vs();vt[ht.type+":"+ht.key]=ht.data;qe()
;if(e.dataset.f==="specific"){const t=L("#w-specific");if(t)t.textContent=Za(e.value)}if(e.dataset.f==="E.tmr"){const t=L("#w-tmr");if(t)t.textContent=Za(e.value)}if(e.dataset.live==="hyp"){
const t=L("#w-hyp");if(t)t.textContent=ts((ht.data.D.sit||"")+(ht.data.D.rea||""))}});const Vd={today:"pred",log:"more"};function Yd(t){const e=(t||"#home").slice(1).split("?")[0],n=Vd[e]||e
;return["home","plan","tl","memo","pred","capture","review","hyps","more","week","settings","design","records","chat","ai"].includes(n)&&(!["chat","ai"].includes(n)||Cc)?n:"review"}function $d(t){
if(!Ed(t))Gd()}function Gd(){if(ft==="records")ge.leave();if(ft==="home")Md?.leave();if(ft==="memo"){if(Ao.dirty||Dt.pending.size){const t=location.hash
;history.replaceState(null,"",Ao.doc?"#memo?id="+encodeURIComponent(Ao.doc.id):"#memo");Ho().then(async()=>{await Promise.all([...Dt.pending]);if(ft==="memo"&&!Ao.dirty&&!Dt.writeError){
history.replaceState(null,"",t||"#home");$d()}}).catch(()=>{});return}Ao.doc=null}if(Dr().open)jr();ai.hypRequest?.ctl.abort();if(ai.request){ai.request.stopped=true;ai.request.ctl.abort()}kl();Es()
;ja();za(false);if(L("#day-actions").open)L("#day-actions").close();ft=Yd(location.hash);if(ft!=="hyps")yt.designBack=null;if(ft==="tl"){
const t=new URLSearchParams(location.hash.split("?")[1]).get("date");mt=et(t)?t:H(new Date)}md();yt.cal=false;if(ft==="ai"){const t=new URLSearchParams(location.hash.split("?")[1]||"").get("day")
;ai.date=et(t)?t:mt;mt=ai.date}const t=Yn(),e=ft==="more"&&!t.section&&t.day&&yt.moreReturn&&yt.moreReturn.day===t.day;if(t.day){yt.moreDay=t.day;yt.moreMonth=e?yt.moreReturn.month:t.day.slice(0,7)}
if(ht&&ht.dirty){vt[ht.type+":"+ht.key]=ht.data;Ce()}if(ft==="home")mt=P();ht=null;yt.copy=null;yt.arcDel=null;if(yt.hypOpen?.act==="del")yt.hypOpen=null;render(true);if(e){
window.scrollTo(0,yt.moreReturn.scroll);const t=L('#summary-content [data-section="'+yt.moreReturn.section+'"]');if(t)t.focus({preventScroll:true});Na()}else{window.scrollTo(0,0)
;if(ft==="hyps"&&yt.focusHyp){const t=[...document.querySelectorAll("[data-hyp-id]")].find(t=>t.dataset.hypId===yt.focusHyp);yt.focusHyp=null;if(t){t.tabIndex=-1;t.focus({preventScroll:true})
;t.scrollIntoView({block:"center"})}}else if(ft==="hyps"&&yt.hypOpen)(L("#ex-note")||L("#hx-text")||L("#hx-note"))?.scrollIntoView({block:"center"});if(ft==="more"&&!t.section&&yt.moreDay)Na()
;if(t.section){const t=L("#more-reader-heading");if(t)t.focus({preventScroll:true});ea(".more-reader",1)}}}window.addEventListener("hashchange",$d);document.addEventListener("visibilitychange",()=>{
if(!document.hidden)Oo(true)});window.addEventListener("pageshow",()=>Oo(true));document.addEventListener("stream20:before-render",eo);document.addEventListener("stream20:render",ao)
;const Xd=L("#month-scroller");Xd.addEventListener("pointerdown",()=>{Ia=true;Ea=true},{passive:true});window.addEventListener("pointerup",()=>{if(Ea){Ea=false;clearTimeout(Da);Da=setTimeout(Ba,150)}
},{passive:true});window.addEventListener("pointercancel",()=>{Ea=false},{passive:true});Xd.addEventListener("wheel",()=>{Ia=true},{passive:true});Xd.addEventListener("keydown",t=>{
if(["ArrowLeft","ArrowRight","Home","End"].includes(t.key))Ia=true});Xd.addEventListener("scrollend",Ba);if(!("onscrollend"in Xd))Xd.addEventListener("scroll",()=>{clearTimeout(Da)
;Da=setTimeout(Ba,150)},{passive:true});Sr(L("#hyp-actions"),za);Sr(L("#day-actions"),Pa);Sr(L("#day-summary"),()=>Ra());Sr(L("#chat-list"),()=>L("#chat-list").close());Sr(L("#journal-dialog"),()=>{
const t=Dr();if(t.querySelector(".tl-entry")&&!t.querySelector("input,textarea,select"))jr()});L("#hyp-actions").addEventListener("cancel",t=>{t.preventDefault();za()})
;L("#day-actions").addEventListener("cancel",t=>{t.preventDefault();Pa()});L("#day-summary").addEventListener("cancel",t=>{t.preventDefault();Ra()})
;window.addEventListener("resize",()=>requestAnimationFrame(()=>{if(Oa()){qa();Ta();Na()}}));window.addEventListener("online",Ne);window.addEventListener("offline",Ne);const Qd=L("#week-scroller")
;let Zd;Qd.addEventListener("pointerdown",()=>{bs=true;ks=true},{passive:true});window.addEventListener("pointerup",()=>{if(ks){ks=false;clearTimeout(Zd);Zd=setTimeout(Ns,150)}},{passive:true})
;window.addEventListener("pointercancel",()=>{ks=false},{passive:true});Qd.addEventListener("wheel",()=>{bs=true},{passive:true});Qd.addEventListener("keydown",t=>{
if(["ArrowLeft","ArrowRight","Home","End"].includes(t.key))bs=true});Qd.addEventListener("scrollend",Ns);if(!("onscrollend"in Qd))Qd.addEventListener("scroll",()=>{clearTimeout(Zd)
;Zd=setTimeout(Ns,150)},{passive:true});let tu=null;window.addEventListener("resize",()=>{cancelAnimationFrame(tu);tu=requestAnimationFrame(()=>{if(!L("#week-shell").hidden)Ms(J(mt));Vs()})})
;document.addEventListener("keydown",t=>{if(L("#claude-access").open||!L("#navList")?.hidden)return;if(t.key==="Tab"&&L("#hyp-actions").open){
const e=Array.from(L("#hyp-actions").querySelectorAll("button:not([disabled])")),n=e[0],a=e[e.length-1];if(t.shiftKey&&document.activeElement===n){t.preventDefault();a.focus()
}else if(!t.shiftKey&&document.activeElement===a){t.preventDefault();n.focus()}}if(t.key==="Escape"&&L("#hyp-actions").open){t.preventDefault();za();return}if(t.key==="Tab"&&L("#day-actions").open){
const e=Array.from(L("#day-actions").querySelectorAll("button:not([disabled])")),n=e[0],a=e[e.length-1];if(t.shiftKey&&document.activeElement===n){t.preventDefault();a.focus()
}else if(!t.shiftKey&&document.activeElement===a){t.preventDefault();n.focus()}}if((t.ctrlKey||t.metaKey)&&t.key==="Enter"&&!t.isComposing&&ht&&ht.type==="capture"){t.preventDefault();A.saveCap()}
if(t.key==="Escape"&&L("#day-actions").open){t.preventDefault();Pa();return}if(t.key==="Escape"&&Oa()&&yt.moreDay){t.preventDefault();Ra();return}if(t.key==="Escape"&&yt.cal){yt.cal=false;_s()
;L("#day-label").focus({preventScroll:true})}});document.addEventListener("focusin",t=>{if(t.target.matches("#view input,#view textarea"))requestAnimationFrame(()=>{nu()
;if(ss())os();else if(t.target.id==="f-fact")Ys()})});let eu=window.innerHeight;function nu(){const t=document.activeElement,e=t&&/^(INPUT|TEXTAREA)$/.test(t.tagName),n=window.visualViewport
;if(!e)eu=window.innerHeight;const a=!!e&&(eu-window.innerHeight>150||n&&window.innerHeight-n.height>150);document.body.classList.toggle("keyboard-open",a)
;const s=a&&n&&Math.abs(n.scale-1)<.05?Math.max(0,innerHeight-n.height-n.offsetTop):0;document.documentElement.style.setProperty("--writing-pan",(a&&n?n.offsetTop:0)+"px")
;document.documentElement.style.setProperty("--writing-inset",s+"px");document.documentElement.style.setProperty("--writing-vh",(n?n.height:innerHeight)+"px");if(ft==="chat")nd()
;if(a&&ss())requestAnimationFrame(os);if(a&&ht&&ht.type==="capture")requestAnimationFrame(Ys)}if(window.visualViewport){window.visualViewport.addEventListener("resize",nu)
;window.visualViewport.addEventListener("scroll",nu)}window.addEventListener("resize",nu);document.addEventListener("focusout",()=>setTimeout(nu,0))
;if(location.hash==="#review"&&(matchMedia("(display-mode: standalone)").matches||navigator.standalone)&&performance.getEntriesByType("navigation")[0]?.type==="navigate"&&!document.referrer)history.replaceState(null,"","#home")
;const au=!Cc&&vd(location.hash)?location.hash:null;const su=history.state?.claudeFrom;const iu=typeof su==="string"&&su.startsWith("#")&&!vd(su)?su:"#review";if(au)history.replaceState(null,"",iu)
;ft=Yd(location.hash);if(ft==="tl"){const t=new URLSearchParams(location.hash.split("?")[1]).get("date");mt=et(t)?t:H(new Date)}if(ft==="ai"){
const t=new URLSearchParams(location.hash.split("?")[1]||"").get("day");ai.date=et(t)?t:mt;mt=ai.date}const ru=Yn();if(ru.day){yt.moreDay=ru.day;yt.moreMonth=ru.day.slice(0,7)}_e().catch(t=>{
console.error("journal startup",t.name);const e=L("#view");e.textContent="暂时无法打开记录。原有数据已保留，请关闭其他页面后重试。"})})();
