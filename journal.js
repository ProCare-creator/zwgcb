(async()=>{"use strict";if(window.waitForOldShell&&await window.waitForOldShell)return;if(location.origin==="http://zwgcb.cn"){try{if(window.localStorage.length===0){
location.replace("https://zwgcb.cn/api/update"+location.hash);return}}catch{}}const e=location.origin==="https://zwgcb.cn"||["127.0.0.1","localhost"].includes(location.hostname)
;const t="zwgcb-account-device",n=(()=>{try{return window.localStorage}catch{return{getItem(){throw Error("存储不可用")},setItem(){throw Error("存储不可用")},removeItem(){throw Error("存储不可用")}}}})();if(e){
const e=document.querySelector("#view");if(e){e.textContent="正在打开记录本…";e.setAttribute("aria-busy","true")}}
const a=e=>!!e&&typeof e.id==="string"&&/^[a-z0-9_-]{1,128}$/i.test(e.id)&&typeof e.username==="string"&&["admin","user"].includes(e.role);function s(){try{const e=JSON.parse(n.getItem(t))
;return a(e)?e:null}catch{return null}}let i=false,r=false;const o=new AbortController;const c=await(async()=>{if(!e)return null;const o=s();try{const e=await fetch("/api/auth/me",{cache:"no-store",
credentials:"same-origin",signal:AbortSignal.timeout(4500)});if(!e.ok&&e.status!==401)return s();const c=e.status===401?null:(await e.json()).user;if(c!==null&&!a(c))return s();if(s()?.id!==o?.id){
location.reload();i=true;return null}try{if(c)n.setItem(t,JSON.stringify(c));else n.removeItem(t)}catch{i=true}r=true;return c}catch{return s()}})();if(e){try{
const e=JSON.parse(n.getItem("zwgcb-ui"+(c?":"+c.id:""))||"{}");if(["dark","light"].includes(e.theme))document.documentElement.dataset.theme=e.theme;else delete document.documentElement.dataset.theme
}catch{}}const l=c?"journal-device:"+c.id:"";let d=null,u=null;async function p(){if(!l||!navigator.locks)return;await new Promise((e,t)=>{u=navigator.locks.request(l,{mode:"shared"
},()=>new Promise(t=>{d=t;e()}));u.catch(t)})}await p();if(e)document.querySelector("#view")?.removeAttribute("aria-busy");try{n.removeItem("zwgcb-ai");if(c)n.removeItem("zwgcb-ai:"+c.id)}catch{}
const f=c?":"+c.id:"";function m(){if(i||e&&c?.id!==s()?.id)throw Error("本机账号已变化，请刷新后继续。")}const h=e=>(e==="stream20-ui"?"zwgcb-ui":e.replace(/^stream20-/,"zwgcb-v20-"))+f;const y={
getItem:e=>n.getItem(h(e)),setItem:(e,t)=>{m();n.setItem(h(e),t)},removeItem:e=>{m();n.removeItem(h(e))}};if(e){window.addEventListener("storage",e=>{if(e.key!==t&&e.key!==null)return
;if(e.key===null||c?.id!==s()?.id||c?.role!==s()?.role){i=true;o.abort();document.querySelector("#view")?.replaceChildren();location.reload()}});window.addEventListener("pageshow",e=>{
if(e.persisted)location.reload()})}async function v(t,n){if(!e)throw Error("secure_site_required");m();if(!r){const e=await fetch("/api/auth/me",{cache:"no-store",
signal:AbortSignal.any([t,o.signal,AbortSignal.timeout(4500)])});if(!e.ok&&e.status!==401)throw Error("accounts_unavailable");const n=e.ok?(await e.json()).user:null
;if(n?.id!==c?.id)throw Error("identity_changed");r=true}const a=n!==undefined;const s=await fetch("/api/claude/"+(a?"redeem":"access"),{signal:AbortSignal.any([t,o.signal,AbortSignal.timeout(6500)]),
credentials:"same-origin",cache:"no-store",method:a?"POST":"GET",headers:{"x-journal-owner":c?.id||"guest",...a?{"content-type":"application/json"}:{}},body:a?JSON.stringify({code:n}):undefined})
;const i=await s.json();m();if(!s.ok)throw Error(i.error?.code||"unavailable");if(i.accountId!==(c?.id??null)||typeof i.allowed!=="boolean")throw Error("identity_changed");return i.allowed}
const g=r&&await v(o.signal).catch(()=>false);const w={avoid:"最可能拖着不做的事",change:"最有可能做出改变的事",emotion:"最可能让我情绪起伏的",specific:"具体预测"};const b={morning:"当天写",late:"当天写",eve:"前晚出题",chat:"聊天加入"};const k={
hit:"对",miss:"落空",half:"一半"};const x=["焦虑","烦躁","委屈","失落","羞愧","愤怒","紧张","无力","不耐烦","兴奋","被认可","平静"];const I=["胸闷","肩颈紧","心跳快","胃里发紧","脸发热","坐不住","想逃开","没力气","呼吸浅","放松"]
;const E=["预测落空","不像自己","拖延","冲突","纠结","高光"];const D=["太累","忘了","不想面对","没时间","其他"];const O=["充实","好好","努力","认真","尽量","高效","顺利","不错","加油","开心","积极","争取","适当","多一点","少一点","状态好"]
;const j=["情绪最强的一刻","最不像自己的一刻","最有劲的一刻","别的时刻"];const C="review-archive/v1";const q=true;const M="v7.3.1";const T="stream20-data-v1",N="stream20-drafts-v1";const L=e=>document.querySelector(e)
;const _=e=>String(e==null?"":e).replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[e]));const R=e=>String(e).padStart(2,"0")
;const H=e=>e.getFullYear()+"-"+R(e.getMonth()+1)+"-"+R(e.getDate());const P=e=>{const t=e.split("-").map(Number);return new Date(t[0],t[1]-1,t[2])}
;const B=(e=new Date)=>e.getHours()<4?z(H(e),-1):H(e);const z=(e,t)=>{const n=P(e);n.setDate(n.getDate()+t);return H(n)};const J=e=>{const t=P(e);t.setDate(t.getDate()-(t.getDay()+6)%7);return H(t)}
;const F=e=>{const t=new Date(e);return R(t.getHours())+":"+R(t.getMinutes())};const U=e=>{const t=e.split("-");return+t[1]+"月"+ +t[2]+"日"};const W=e=>{const t=e.split("-");return t[1]+"·"+t[2]}
;const K=e=>"周"+"日一二三四五六"[P(e).getDay()];const V=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);const Y=e=>e==null?e:JSON.parse(JSON.stringify(e));const $=e=>({date:e,preds:[],
caps:[],evening:null,skip:null});const G=e=>Y(S.days[e])||$(e);const X=e=>String(e.sit||"").trim().replace(/(的时候|时候|时)$/,"");const Q=e=>String(e.rea||"").trim().replace(/^(我可能会|可能会)/,"")
;const Z=(e,t)=>"在"+X({sit:e})+"时，我可能会"+Q({rea:t});const ee=e=>e&&e.text&&String(e.text).trim()||Z(e&&e.sit,e&&e.rea);const te=e=>typeof e==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(e)&&H(P(e))===e
;const ne=(e,t)=>{e=String(e||"");return e.length>t?e.slice(0,t)+"…":e};function ae(e,t,n){const a=t.split(".");if(a.some(e=>Object.hasOwn(Object.prototype,e)||e==="prototype"))return;let s=e
;for(let e=0;e<a.length-1;e++){if(s[a[e]]==null||typeof s[a[e]]!=="object")s[a[e]]={};s=s[a[e]]}s[a[a.length-1]]=n}function se(e,t){return t.split(".").reduce((e,t)=>e==null?undefined:e[t],e)}
let ie=null;function re(e){const t=L("#toast");t.textContent=e;t.hidden=false;clearTimeout(ie);ie=setTimeout(()=>{t.hidden=true},3200)}function oe(e){const t=e&&e.code
;if(t==="quota_exceeded")return"存储空间已满，暂时无法保存。";if(t==="revoked"||t==="not_granted")return"这个页面暂时不能保存了，刷新试试。";if(t==="invalid_argument")return"这次没存上：当前身份没有写入权限。";return"这次没存上，网络恢复后再点一次保存。"}let S={
days:{},hyps:{},weeks:{},events:{},archives:{},meta:{}};const ce=["days","hyps","weeks","events","archives","meta"];let le="init";let de=false,ue=false,pe=false;let fe="home";let me=B();let he=null
;let ye={open:new Set,disclosureSeen:new Set,skipOpen:false,logOpen:null,hypOpen:null,hypNew:false,copy:null,fresh:null,weekKey:null,arcDel:null,cal:false,calMonth:null,moreMonth:null,moreDay:null,
syncEdit:false,syncErr:null,syncOff:false,syncChecking:false};let ve={};let ge=null;let we=null;const be={};const ke="stream20-idb-primary",xe="stream20-del"
;const Se=(e=c)=>e?"zwgcb-v20-u-"+e.id:"zwgcb-v20";const Ie=()=>c?"zwgcb-u-"+c.id:"zwgcb";const Ee="另一个页面已更新记录，请保留输入，刷新后重试。";const De={db:null,persistent:"未申请",notice:"",active:"base",epoch:0,del:{},
inputs:{},pending:new Set,errors:new Set};const Oe=(e,t)=>JSON.stringify(e)===JSON.stringify(t);function Ae(){return Object.fromEntries(ce.map(e=>[e,Object.create(null)]))}
const je=[N,...["plan-drafts","interrupt-draft","quick-draft","flow-draft","design-draft","inputs"].map(e=>"stream20-"+e)];const Ce=(e,t)=>e==="base"?t:[e,t];const qe=(e,t,n)=>e==="base"?[t,n]:[e,t,n]
;const Me=e=>e==="base"?"docs":"editions";const Te=()=>({format:20,active:"base",rev:0,epoch:0,list:{base:{label:"最初的记录",created:Date.now()}}});const Ne=()=>{throw Error("记录结构无法确认，已暂停写入。")}
;const Le=e=>{if(e?.format!==20||!e.list?.[e.active]||!Number.isSafeInteger(e.rev)||!Number.isSafeInteger(e.epoch))Ne()};const _e=(e,t)=>{m();Le(e)
;if(e.active!==De.active||e.epoch!==De.epoch||t&&e.rev!==t.rev)throw Error(Ee)};const Re=()=>h("stream20-pending-"+De.epoch);let He;function Pe(){if(typeof Nt==="function"&&de)Nt()
;if(!navigator.locks)return;const e=De.errors.size||Js.size||Ao.dirty||De.pending.size;if(e&&!He){const e=new Promise(e=>He=e);navigator.locks.request(Re(),{mode:"shared"},()=>e).catch(()=>{He=null})
}else if(!e&&He){He();He=null}}async function Be(){if(navigator.locks&&!await navigator.locks.request(Re(),{ifAvailable:true},e=>!!e))throw Error("另一页还有未保存的输入，请先完成保存或撤销，稍后重试。")}function ze(e){
De.pending.add(e);Pe();const t=()=>{De.pending.delete(e);Pe()};e.then(()=>{t();if(typeof xt!=="undefined")xt.schedule()},t);return e}function Je(e=c){return new Promise((t,n)=>{
const a=indexedDB.open(Se(e),1);let s=false;a.onupgradeneeded=()=>{for(const e of["docs","control","editions"])a.result.createObjectStore(e)};a.onblocked=()=>{s=true;n(Error("blocked"))}
;a.onerror=()=>n(a.error);a.onsuccess=()=>{const e=a.result;if(s)return e.close();e.onversionchange=()=>e.close();t(e)}})}const Fe=e=>new Promise((t,n)=>{e.onsuccess=()=>t(e.result)
;e.onerror=()=>n(e.error)});async function Ue(e,t,n){m();const a=De.db.transaction(e,t?"readwrite":"readonly",t?{durability:"strict"}:undefined);const s=new Promise((e,t)=>{a.oncomplete=()=>e()
;a.onabort=()=>t(a.error||Error("写入中止"))});s.catch(()=>{});try{const e=a.objectStore("control");const i=await Fe(e.get("primary"));const r=await n(a,e,i);if(t)m();await s;return r}catch(e){try{
a.abort()}catch{}await s.catch(()=>{});throw e}}function We(e,t,n,a){const s=e.objectStore(Me(n));for(const e of ce)for(const[t,i]of Object.entries(a.cols[e]))s.put(i,qe(n,e,t))
;for(const e of["del","drafts"])t.put(a[e],Ce(n,e))}async function Ke(e,t,n){const a=e.objectStore(Me(n)),s=n==="base"?undefined:IDBKeyRange.bound([n],[n,[]])
;const[i,r,o,c]=await Promise.all([a.getAllKeys(s),a.getAll(s),t.get(Ce(n,"del")),t.get(Ce(n,"drafts"))].map(Fe));const l=Ae();if(!o||!c||i.length!==r.length)Ne();i.forEach((e,t)=>{
const[a,s]=e.slice(-2);if(!ce.includes(a)||typeof s!=="string"||e.length!==(n==="base"?2:3))Ne();l[a][s]=r[t]});return{cols:l,del:o,drafts:c}}
const Ve=["zwgcb-data-v1","zwgcb-del","zwgcb-drafts-v1","zwgcb-idb-primary"];const Ye=()=>Ve.map(e=>y.getItem(e));const $e=e=>e&&typeof e==="object"&&!Array.isArray(e);function Ge(e,t={},n={}){
const a=Ae();if(!$e(e)||Object.keys(e).some(e=>!ce.includes(e)&&!["app","savedAt","exportedAt"].includes(e))||!$e(t)||!$e(n))Ne();for(const[e,n]of Object.entries(t)){
if(!ce.includes(e.split("/")[0])||!Number.isSafeInteger(n)||n<=0)Ne()}for(const n of ce){if(n in e&&!$e(e[n]))Ne();for(const[s,i]of Object.entries(e[n]||{})){
if(!s||Object.hasOwn(Object.prototype,s)||!$e(i)&&!(n==="meta"&&s==="tlcats"&&Array.isArray(i)))Ne();if(t[n+"/"+s]&&t[n+"/"+s]>=(i._t||s==="tlcats"&&e[n].tlcatsUpdated?._t||0))continue
;delete t[n+"/"+s];a[n][s]=i}}const s=a.meta["checklist:v1"]
;if(s?.schema!==undefined&&s.schema!==2||s?.trip?.version!==undefined&&s.trip.version!==19||s?.outing?.version!==undefined&&s.outing.version!==19||a.meta.planning?.version!==undefined&&a.meta.planning.version!==1)Ne()
;for(const[e,s]of Object.entries(n)){if(!e.startsWith("chat:"))continue;if(t["meta/"+e]){delete n[e];continue}if(!s?.doc)continue;const i=a.meta[e],r=s.doc
;if("chat:"+r.id!==e||!Array.isArray(r.messages))Ne();if(!i||r.updated>=i.updated)a.meta[e]=r;delete s.doc;if(!s.input&&!s.attachment&&!s.reply)delete n[e]}const i=Object.keys(n).length?{[N]:n}:{}
;const r={cols:a,del:t,drafts:i};et(r);return r}function Xe(e){return Ge(JSON.parse(e??"{}"),JSON.parse(y.getItem(xe)??"{}"),JSON.parse(y.getItem(N)??"{}"))}function Qe(){return new Promise((e,t)=>{
const n=indexedDB.open(Ie(),1);let a=false,s=false;n.onupgradeneeded=e=>{a=e.oldVersion===0;n.transaction.abort()};n.onerror=s=>{s.preventDefault();a?e(null):t(n.error)};n.onblocked=()=>{s=true
;t(Error("blocked"))};n.onsuccess=()=>{const a=n.result;if(s)return a.close();try{const n=a.transaction(["docs","control"],"readonly"),s=n.objectStore("control"),i=n.objectStore("docs")
;const r=s.get("primary"),o=s.get("accountKeys"),c=i.getAllKeys(),l=i.getAll();n.onabort=()=>{a.close();t(n.error||Error("旧库读取中止"))};n.oncomplete=()=>{a.close();try{const t=Ae()
;if(!r.result&&c.result.length)Ne();if(r.result&&(!$e(r.result)||r.result.format!==undefined))Ne();for(const[e,n]of c.result.entries()){
if(!Array.isArray(n)||n.length!==2||!ce.includes(n[0])||typeof n[1]!=="string")Ne();t[n[0]][n[1]]=l.result[e]}e({rows:t,primary:!!r.result,keys:o.result,hash:r.result?.hash})}catch(e){t(e)}}}catch(e){
a.close();t(e)}}})}function Ze(e,t){const[n,a,s,i]=e;if(i==="1"&&!t?.primary)Ne();return Ge(t?.primary?t.rows:JSON.parse(n??"{}"),JSON.parse(a??"{}"),JSON.parse(s??"{}"))}function et(e){
const{cols:t,drafts:n}=e;const a=n[N]||{};for(const e in a)if(e.startsWith("event:")&&!/^event:new(?:\||$)/.test(e)&&!t.events[e.slice(6)])delete a[e];const s=n["stream20-design-draft"]
;if(s?.sources?.some(({type:e,id:n})=>{if(e==="day"){const e=t.days[n.slice(0,10)]?.evening;return!e||(e.sourceId||n.slice(0,10))!==n}return!t[e==="hyp"?"hyps":"events"][n]}))tt(s)}function tt(e){
if(!e.id&&!e.customName)e.name="";e.sources=[];delete e.basis;e.removed=true}async function nt(t,n){const a=await Ue("control",false,(e,t,n)=>!!n);De.foundPrimary=a;let s,i,r;if(!a){if(t)Ne();i=Ye()
;s=e?await Qe():null;if(n!==null&&s?.primary)Ne();r=n!==null?Xe(n):Ze(i,s)}return Ue(["control","docs","editions"],true,async(e,t,a)=>{if(a){De.foundPrimary=true;Le(a);return{m:a,
snap:await Ke(e,t,a.active)}}if(!r||await Fe(e.objectStore("docs").count())||await Fe(e.objectStore("editions").count()))Ne();a=Te()
;if(s?.primary||i.some(e=>e!==null))a.previous=s?.primary?"idb":"local";if(c&&s?.keys&&!await Fe(t.get("accountKeys"))){const{dek:e,mack:n}=s.keys
;if(e?.extractable!==false||n?.extractable!==false||e.algorithm.name!=="AES-GCM"||n.algorithm.name!=="HMAC")Ne();t.put({dek:e,mack:n},"accountKeys")}We(e,t,"base",r);const o=await Ke(e,t,"base")
;if(!at(r,o)||n!==y.getItem(T)||!Oe(i,Ye()))Ne();t.put(a,"primary");return{m:a,snap:o,migrated:true}})}function at(e,t){
return Oe(e.del,t.del)&&Oe(e.drafts,t.drafts)&&ce.every(n=>Object.keys(e.cols[n]).length===Object.keys(t.cols[n]).length&&Object.entries(e.cols[n]).every(([e,a])=>Oe(a,t.cols[n][e])))}function st(e){
if(e===null&&le==="local"&&De.local!==null)Ne();const t=JSON.parse(e??"{}");if(!t?._local)return{m:Te(),snap:Xe(e),other:{}};const{m:n,del:a,drafts:s,other:i}=t._local;Le(n)
;if(!a||!s||!i||ce.some(e=>!t[e]||typeof t[e]!=="object"||Array.isArray(t[e])))Ne();return{m:n,other:i,snap:{cols:Object.fromEntries(ce.map(e=>[e,t[e]])),del:a,drafts:s}}}function it(e){
if(!navigator.locks)throw Error("浏览器无法保护多个页面的写入，已暂停保存。");return navigator.locks.request(h("stream20-local"),()=>{const t=y.getItem(T);if(y.getItem(ke)==="1"||t!==De.local)throw Error(Ee);const n=st(t)
;_e(n.m);const a=e(n);const{snap:{cols:s,del:i,drafts:r},m:o,other:c}=n,l=JSON.stringify({...s,_local:{m:o,del:i,drafts:r,other:c}});y.setItem(T,l);De.local=l;return a})}async function rt(){
let e=true,t,n;try{m();e=y.getItem(ke)==="1";t=y.getItem(T);if(!e&&t&&JSON.parse(t)?._local)throw Error("local");De.db=await Je();n=await nt(e,t);le="idb";try{y.setItem(ke,"1")
;if(n.m.previous)De.notice="已从原版本独立转入记录。旧版原件保留，后续两边各自保存。";if(t!==null)De.notice="发现独立的旧快照。已隔离，未覆盖本机记录。"}catch{De.notice="浏览器未能保存主库识别标志。请先备份。"}}catch(a){const s=!!De.db;De.db?.close();De.db=null
;if(e||s||i||a.name==="VersionError"||a.message==="blocked"){De.notice="本机数据库暂时打不开。请关闭其他页面并刷新重试。请保留浏览器数据，也可以在新环境恢复备份。";render();return}try{m();if(!navigator.locks)Ne();if(t===null){
await navigator.locks.request(h("stream20-local"),()=>{if(y.getItem(ke)==="1")Ne();t=y.getItem(T);if(t!==null)return;const e=Ze(Ye(),null),n=Te();t=JSON.stringify({...e.cols,_local:{m:n,del:e.del,
drafts:e.drafts,other:{}}});y.setItem(T,t)})}n=st(t);De.local=t;le="local";De.notice="正在使用容量较小的本机备用存储。建议尽早备份。"}catch{De.notice="旧格式记录无法读取。原数据已保留，暂未开放写入，请检查浏览器存储后重试。";render();return}}m()
;const{snap:a,m:s}=n;S=a.cols;Object.assign(De,{active:s.active,epoch:s.epoch,del:a.del,inputs:a.drafts,marker:s});ve=Y(De.inputs[N]||{});jt=Y(ve);const r=De.inputs["stream20-inputs"]
;if(r?.hypNew)ye.hypNew=Y(r.hypNew);if(r?.hypOpen&&S.hyps[r.hypOpen.id]){ye.hypOpen=Y(r.hypOpen);ye.hypFilter="all"}document.dispatchEvent(new Event("stream20:loaded"));de=true;refresh();await cn()}
function ot(e){_e(e);if(e.privacy!==De.marker.privacy)throw Error(Ee)}function ct(e,t){if(!de||!je.includes(e))throw Error("草稿暂不可用");const n=De.failedInputs?.has(e)?De.failedInputs.get(e):De.inputs[e]
;if(Oe(n,t)&&!De.errors.has(e))return;const a=(a,s,i)=>{ot(a);if(!Oe(s[e],n)&&!Oe(s[e],t)){if(t===undefined)return;throw Error(Ee)}if(t===undefined)delete s[e];else s[e]=t;a.rev++;if(i){
i.put(s,Ce(De.active,"drafts"));i.put(a,"primary")}};const s=le==="idb"?Ue("control",true,async(e,t,n)=>a(n,await Fe(t.get(Ce(De.active,"drafts"))),t)):it(({m:e,snap:t})=>a(e,t.drafts))
;if(t===undefined)delete De.inputs[e];else De.inputs[e]=t;ze(s.then(()=>{De.errors.delete(e);De.failedInputs?.delete(e)},t=>{De.inputConflict=t.message===Ee;De.errors.add(e);De.failedInputs??=new Map
;if(!De.failedInputs.has(e))De.failedInputs.set(e,n)}))}const lt={getItem:e=>JSON.stringify(De.inputs[e]??null),setItem:(e,t)=>ct(e,JSON.parse(t)),removeItem:e=>ct(e,undefined)}
;function dt(e,t,n,a,s){const i=[],r=Date.now();e.forEach(([e,a,s],o)=>{if(s===undefined){n[e+"/"+a]=r;if(e==="events"||e==="hyps")i.push({type:e==="events"?"event":"hyp",id:a})
;if(e==="meta"&&a.startsWith("chat:"))i.push({type:"chat",id:a.slice(5)})}else delete n[e+"/"+a];if(e==="days"&&t[o]?.caps?.length){const e=new Set((s?.caps||[]).map(e=>e.id))
;for(const n of t[o].caps)if(!e.has(n.id))i.push({type:"cap",id:a+"|"+n.id})}if(e==="days"&&t[o]?.evening&&!s?.evening){const e=t[o].evening.sourceId||a;n["review/"+e]=r;i.push({type:"day",id:e})}})
;if(i.length){s.privacy=(s.privacy||0)+1;for(const{type:e,id:t}of i){const n=a[N]||{},s=a["stream20-design-draft"],i=a["stream20-inputs"];if(e==="event")delete n["event:"+t]
;if(e==="chat")delete n["chat:"+t];if(e==="cap"){delete n["capture:"+t];delete n["event:new|"+t]}if(e==="day")for(const e of["evening:","min:"])delete n[e+t.slice(0,10)]
;if(e==="hyp"&&i?.hypOpen?.id===t)delete i.hypOpen;if(s?.sources?.some(n=>n.type===e&&n.id===t))tt(s)}}return i}function ut(e,t,n=[],a=[]){if(!de)throw Error("本机记录未打开。")
;const s=a.map(([e,t])=>[e,t,De.inputs[e]]);const i=De.active,r=e.map(([e,n],a)=>[e,n,t[a]]).concat(n);const o=(n,a,o,c,l)=>{_e(n);r.forEach(([e,t,n],s)=>{
if(!Oe(n,c[s])||De.del[e+"/"+t]!==a[e+"/"+t])throw Error(Ee)});for(const[e,t,n]of s){if(e==="stream20-design-draft"&&o[e]?.token!==n?.token)continue
;if(!Oe(o[e],n)&&!(De.failedInputs?.has(e)&&Oe(o[e],De.failedInputs.get(e))))throw Error(Ee);if(t&&o[e])delete o[e][t];else if(!t)delete o[e]}const d=dt(e,t,a,o,n)
;if(ye.hypSaving&&o["stream20-inputs"]&&Oe(o["stream20-inputs"],De.inputs["stream20-inputs"])){const n=o["stream20-inputs"];if(n.hypOpen&&e.some(([e,t])=>e==="hyps"&&t===n.hypOpen.id))delete n.hypOpen
;if(n.hypNew&&e.some(([e],n)=>e==="hyps"&&!t[n]))delete n.hypNew;if(!n.hypNew&&!n.hypOpen)delete o["stream20-inputs"]}n.rev++;n.list[i].changed=Date.now();l(d);return{del:a,d:o,m:n,removed:d}}
;const c=le==="idb"?Ue(["control",Me(i)],true,async(t,n,a)=>{const c=t.objectStore(Me(i))
;const[l,d,...u]=await Promise.all([n.get(Ce(i,"del")),n.get(Ce(i,"drafts")),...r.map(([e,t])=>c.get(qe(i,e,t)))].map(Fe));return o(a,l,d,u,t=>{for(const[t,n,a]of e){const e=qe(i,t,n)
;if(a===undefined)c.delete(e);else c.put(a,e)}n.put(l,Ce(i,"del"));if(t.length||s.length||ye.hypSaving)n.put(d,Ce(i,"drafts"));n.put(a,"primary")})
}):it(({m:t,snap:n})=>o(t,n.del,n.drafts,r.map(([e,t])=>n.cols[e][t]),()=>{for(const[t,a,s]of e){if(s===undefined)delete n.cols[t][a];else n.cols[t][a]=s}}))
;return ze(c.then(({del:t,d:n,m:a,removed:i})=>{De.writeError=null;for(const[n,a]of e){const e=n+"/"+a;if(t[e])De.del[e]=t[e];else delete De.del[e]}if(ye.hypSaving&&!n["stream20-inputs"]){
delete De.inputs["stream20-inputs"];De.errors.delete("stream20-inputs");De.failedInputs?.delete("stream20-inputs")}for(const[e,,t]of s)if(De.inputs[e]===t){
if(e in n)De.inputs[e]=n[e];else delete De.inputs[e];De.errors.delete(e);De.failedInputs?.delete(e)}if(i.length){for(const e of[N,"stream20-design-draft","stream20-inputs"]){
if(e in n)De.inputs[e]=n[e];else delete De.inputs[e]}De.marker.privacy=a.privacy}De.marker.list=a.list},e=>{De.writeError=e.message||"write";throw e}))}async function pt(e=De.active){m()
;if(!de||ft())throw Error("请等当前回复和记录保存完成后重试。");ls();if(Ao.dirty)await Ho();while(De.pending.size)await Promise.all([...De.pending]);await Be()
;if(ft()||De.errors.size||Js.size||ye.reviewSaving||ye.hypSaving||qr.busy||!on)throw Error("还有未完成的保存，请先处理或重试。");if(le==="local"){const t=y.getItem(T);if(t!==De.local)throw Error(Ee)
;const{m:n,snap:a,other:s}=st(t);_e(n);return{m:n,snap:e===n.active?a:s[e],created:(new Date).toISOString()}}return Ue(["control",Me(e)],false,async(t,n,a)=>{_e(a);const s=(new Date).toISOString()
;return{m:a,snap:await Ke(t,n,e),created:s}})}function ft(){return typeof ai!=="undefined"&&(ai.request||ai.hypRequest)||typeof chat!=="undefined"&&(chat.request||chat.busy?.size||chat.queues?.size)}
async function mt(){try{De.persistent=navigator.storage?.persist?await navigator.storage.persist()?"已获准":"未获准":"浏览器不支持"}catch{De.persistent="未获准"}const e=L("#disk-persist")
;if(e)e.textContent=De.persistent}function ht(){const e=ce.reduce((e,t)=>e+Object.keys(S[t]).length,0)
;return'<div id="disk-info"><p>本机存储：'+(le==="idb"?"IndexedDB":"localStorage")+" · "+e+' 份文档</p><p class="fine">持久存储：<span id="disk-persist">'+De.persistent+"</span></p>"+bn()+(De.notice?'<p class="warn">'+_(De.notice)+"</p>":"")+"</div>"
}const yt=(()=>{const e=["days","hyps","weeks","events","archives","meta"];const t=Object.entries,n=Object.values,a=Object.keys,s=Object.hasOwn;const i=e=>!!e&&typeof e==="object"&&!Array.isArray(e)
;const r=e=>typeof e==="string",o=e=>r(e)&&!!e.trim();const c=e=>Number.isSafeInteger(e)&&e>=0&&e<Number.MAX_SAFE_INTEGER;const l=(e,t="记录结构")=>{if(!e)throw Error(t+"无法通过核对。请保留原文件，检查来源版本或换一份完整备份。")}
;const d=(e,t)=>{l(Array.isArray(e),t);return e};const u=(e,t)=>d(e,t).every(r);const p=(e,t,n)=>l(i(e)&&a(e).every(e=>t.includes(e)),n||"字段或版本")
;const f=e=>r(e)&&/^[1-9]\d{3}-\d{2}-\d{2}$/.test(e)&&Number.isFinite(Date.parse(e))&&new Date(e).toISOString().slice(0,10)===e;const m=e=>l(f(e),"记录日期")
;const h=e=>l(r(e)&&/^\d{4}-\d\d-\d\dT(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d{1,3})?)?(?:Z|[+-]\d\d:\d\d)$/.test(e)&&f(e.slice(0,10))&&Number.isFinite(Date.parse(e)),"时间戳")
;const y=e=>r(e)&&/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(e);const v=new Set;const g=e=>{if(e===undefined||v.has(e))return;l(o(e)&&e.length<=128,"计时时区");try{new Intl.DateTimeFormat("zh-CN",{timeZone:e})
}catch{l(false,"计时时区")}v.add(e)};const w=e=>o(e)&&e.length<=256&&!/[\s"'<>\\\x00-\x1f]/.test(e)&&!s(Object.prototype,e)&&e!=="prototype";const b=e=>l(w(e),"记录编号");const k=(e,t,n)=>{b(t)
;l(!e.has(t),n+"编号重复，");e.add(t)};function x(e,t,n=false){const a=new Map;for(const s of d(e,t)){b(s?.id);l(!a.has(s.id),t+"编号重复，");if(n)l(o(s.name),t+"名称");a.set(s.id,s)}return a}
const I=(e,t,n)=>l(e.has(t),n+"关联");const E=(e,t)=>l(u(e,t)&&new Set(e).size===e.length,t);const D=/<(?:div class="(?:hmeta|hs)"|span class="(?:hno|pre|st (?:test|revised))"|br|\/div|\/span)>/g
;function O(e,t=0){l(t<=48,"嵌套层数");if(e===null||typeof e==="boolean")return;if(r(e)){l(e.length<=8*1024*1024,"单段文字长度");return}if(typeof e==="number"){
l(Number.isFinite(e)&&Math.abs(e)<=Number.MAX_SAFE_INTEGER,"数值");return}if(Array.isArray(e)){l(e.length<=2e5,"列表长度");for(const n of e)O(n,t+1);return}l(i(e),"字段类型");for(const n of a(e)){
l(!s(Object.prototype,n)&&n!=="prototype"&&n.length<=4096&&!/[\x00-\x1f<>]/.test(n),"字段名称");const a=e[n];if(n==="line")l(r(a)&&!a.replace(D,"").includes("<"),"复盘显示格式");if(n==="_t")l(c(a),"更新时间")
;if(n==="id"&&r(a))l(!/["'<>\\\x00-\x1f]/.test(a),"编号");if(n==="inten")l(a===""||c(a)&&a<=5,"情绪强度");O(a,t+1)}}function j(e,t=false){p(e,["review","preds","caps","hyps","timeline"],"聊天所选材料")
;if(e.review!=null||t)l(r(e.review),"材料文字");if(e.timeline!=null)l(u(e.timeline,"时序材料"),"时序材料");for(const a of d(t?e.preds:e.preds??[],"预测材料")){p(a,["text","result","actual"],"预测材料")
;l(n(a).every(r),"预测材料")}for(const n of d(t?e.caps:e.caps??[],"随手记材料")){p(n,["time","fact","emos","inten","quote","care"],"随手记材料");if(n.emos!=null)l(u(n.emos,"随手记材料"),"随手记材料")
;for(const e of["time","fact","quote","care"])if(e in n)l(r(n[e]),"随手记材料")}for(const n of d(t?e.hyps:e.hyps??[],"假设材料")){p(n,["no","text","sup","con"],"假设材料")
;l(r(n.text)&&c(n.no)&&["sup","con"].every(e=>!(e in n)||c(n[e])),"假设材料")}}function C(e){p(e,["date","materials"],"聊天附件");m(e.date);if(e.materials!==undefined)j(e.materials)}function q(e,chat=false){
p(e,chat?["role","content","at","ctx","partial","stopReason"]:["role","content","stopReason"],"对话字段");l(["user","assistant"].includes(e.role)&&r(e.content),"对话文字及角色");if(e.at!=null)h(e.at)
;if(e.ctx!=null){l(e.role==="user","聊天材料归属");C(e.ctx)}if(e.partial!=null)l(typeof e.partial==="boolean","回复完成状态");if(e.stopReason!=null)l(r(e.stopReason),"回复结束原因")}function M(e,n){
p(n,["id","title","created","updated","messages","cards","_t"],"聊天记录字段");b(n.id);l(e==="chat:"+n.id&&r(n.title),"聊天标题和编号");h(n.created);h(n.updated);for(const e of d(n.messages,"聊天消息"))q(e,true)
;if(n.cards!=null)l(i(n.cards),"聊天卡片");for(const[e,a]of t(n.cards||{})){p(a,["type","text","status","existing","ref","undoUntil","replaced"],"聊天卡片字段")
;l(/^(?:0|[1-9]\d*):[012]$/.test(e)&&n.messages[e.split(":")[0]]?.role==="assistant","聊天卡片来源");l(["hyp","pred","ev","plan"].includes(a.type)&&["added","undone"].includes(a.status)&&r(a.text),"聊天卡片类型")
;if(a.existing!=null)l(typeof a.existing==="boolean","已有卡片标志");if(a.undoUntil!=null)l(c(a.undoUntil),"卡片时间");const t=a.ref;if(a.replaced!=null){l(a.type==="plan","替换的时段")
;for(const e of x(a.replaced,"原时间计划").values())l(y(e.start)&&(y(e.end)||e.end==="24:00")&&e.start<e.end,"原时间计划")}if(!t&&a.status==="undone")continue;if(a.type==="plan"){p(t,["date","ids"],"计划卡片")
;m(t.date);E(t.ids,"计划卡片时段");t.ids.forEach(b)}else if(a.type==="pred"){p(t,["date","id"],"预测卡片");m(t.date);b(t.id)}else{p(t,["id","no","hypId"],"假设或证据卡片");b(t.id);l(c(t.no)&&t.no>0,"假设编号")
;if(a.type==="ev")b(t.hypId)}}}function T(e){p(e,["summary","explores"],"当天 AI 记录");if(e.summary!=null){const t=e.summary;p(t,["text","at","model","stopReason","stopped"],"当天总结")
;l(r(t.text)&&(t.model==null||r(t.model))&&(t.stopReason==null||r(t.stopReason))&&(t.stopped==null||typeof t.stopped==="boolean"),"当天总结");h(t.at)}for(const t of x(e.explores||[],"探索记录").values()){
p(t,["id","at","model","messages"],"探索字段");h(t.at);if(t.model!=null)l(r(t.model),"探索模型");for(const e of d(t.messages,"探索消息"))q(e)}}function N(e,t){m(e.slice("ai-explore:".length))
;p(t,["id","messages","input","materials","selection","contextSummary","model"],"探索草稿");if(t.id!=null)b(t.id);for(const e of d(t.messages||[],"探索草稿"))q(e)
;for(const e of["input","contextSummary","model"])if(t[e]!=null)l(r(t[e]),"探索文字");if(t.materials!=null)j(t.materials,true);if(t.selection!=null){
p(t.selection,["review","preds","caps","events","archives","hyps","timeline"],"探索材料选择");l(n(t.selection).every(e=>typeof e==="boolean"),"探索材料选择")}}function L(e,t,n){b(e.slice(5))
;p(t,["input","attachment","reply","index","userAt"],"聊天草稿");if(t.input!=null)l(r(t.input),"聊天输入");if(t.attachment!=null)C(t.attachment);if(t.reply!=null){q(t.reply,true)
;const e=n?.messages[t.index-1];l(c(t.index)&&t.index>0&&t.reply.role==="assistant"&&e?.role==="user"&&e.at===t.userAt,"未完成回复与原消息");h(t.userAt)}}function _(e){
const t=e.cols.meta["checklist:v1"],n=t?.outing;if(!n||t.trip||n.version!==19||!Array.isArray(n.decisions)||!Array.isArray(t.requirements))return;const a=new Set,s=new Map
;for(const e of t.requirements){
if(e.day===n.day&&!e.used&&!e.inactive)a.add(JSON.stringify([e.taskId,e.day,e.placeId||"",e.id]));else if(e.day!==n.day)s.set(JSON.stringify([e.taskId,e.placeId||"",e.id]),e.day)}
for(const e of n.decisions){if(!Array.isArray(e.keys)||e.keys.length<2||!e.keys.some(e=>a.has(e)))continue;e.keys=e.keys.filter(t=>{if(a.has(t))return true;try{const a=JSON.parse(t)
;return!(Array.isArray(a)&&a.length===4&&a[1]===n.day&&a[3]===e.id&&s.has(JSON.stringify([a[0],a[2],a[3]]))&&JSON.stringify(a)===t)}catch{return true}})}}function R(a){O(a)
;p(a,["cols","del","drafts"],"备份内容");const{cols:f,del:v,drafts:D}=a;p(f,e,"集合名称");l(e.every(e=>i(f[e]))&&i(v)&&i(D),"集合、草稿或删除信息");const{days:j,events:C,hyps:q,weeks:_,archives:R,meta:H}=f
;for(const[n,a]of t(v)){const t=n.indexOf("/"),i=n.slice(0,t),r=n.slice(t+1);l(t>0&&(e.includes(i)||i==="review")&&o(r)&&c(a)&&a>0,"删除标记");if(i==="review"){const e=r.slice(0,10),t=j[e]?.evening;m(e)
;l(!t||(t.sourceId||e)!==r,"已删除的每日复盘")}else if(s(f[i],r)){const e=f[i][r]?._t??(r==="tlcats"&&H.tlcatsUpdated?._t);l(c(e)&&e>a,"已删除的记录")}}for(const n of e)for(const[e,a]of t(f[n])){if(n!=="meta")b(e)
;l(i(a)||n==="meta"&&e==="tlcats"&&Array.isArray(a),"文档");if(["events","hyps","archives"].includes(n))l(a.id===e,"文档内外编号");if(n!=="meta")l(a.version===undefined&&a.schema===undefined,"文档版本")}
const P=H.planning||{},B=H["checklist:v1"],z=H.tripHistory?.trips||[];const J=P.tasks||[],F=x(J,"计划任务"),U=x(P.focuses||[],"周重点"),W=x(P.directions||[],"长期方向");const K=e=>I(F,e,"计划任务")
;const V=new Set,Y=new Set,$=new Set,G=new Set,X=new Set;const Q=e=>{if(e)l(s(q,e)||s(v,"hyps/"+e),"假设关联")}
;const Z=["planning","checklist:v1","interruptions","actionSteps","timer","pendingTimer","tripHistory","reflows","tlcats","tlcatsUpdated","counters"];for(const[e,n]of t(H)){
if(e.startsWith("chat:"))M(e,n);else if(e.startsWith("memo:")){l(e==="memo:"+n.id&&r(n.text),"备忘录");b(n.id);if(n.created)h(n.created);if(n.updated)h(n.updated)}else if(e.startsWith("checkNote:")){
l(r(n.text),"检查反馈");X.add(e)}else l(Z.includes(e),"未知记录类别");if(e!=="checklist:v1")l(n.schema===undefined,"记录结构版本")
;if(n.version!==undefined)l(["planning","actionSteps"].includes(e)&&n.version===1,"业务版本")}if(H.planning){
p(P,["_t","version","tasks","directions","focuses","primary","moves","home","prepared"],"计划字段或版本");l(Array.isArray(P.tasks),"计划清单");for(const e of J){
p(e,["id","day","title","first","mini","criteria","when","placeId","placeName","focusId","done","cancelled","items","createdAt","updatedAt","completedAt","actionEpoch","savedSlot"],"任务字段");m(e.day)
;l(o(e.title),"任务名称");for(const t of["done","cancelled"])if(t in e)l(typeof e[t]==="boolean","任务状态");for(const t of["createdAt","updatedAt","completedAt"])if(e[t]!=null)l(c(e[t]),"任务时间")
;if(e.focusId)I(U,e.focusId,"周重点");if(e.items!=null)l(r(e.items)||Array.isArray(e.items),"任务物品")}for(const e of W.values())l(o(e.title),"长期方向");for(const e of U.values()){m(e.week);l(o(e.title),"周重点")
;if(e.directionId)I(W,e.directionId,"方向")}for(const[e,n]of t(P.primary||{})){m(e);K(n);l(F.get(n).day===e,"重点日期")}for(const e of d(P.moves||[],"改期记录")){m(e.from);m(e.to);K(e.id)}
for(const[e,n]of t(P.prepared||{})){m(e);l(c(n.at),"提前安排时间");x(n.tasks,"提前安排");for(const e of n.tasks)K(e.id)}}function ee(e){for(const t of d(e,"证据列表")){
l(i(t)&&["sup","con"].includes(t.kind)&&(!t.str||["weak","strong"].includes(t.str)),"证据");if(t.date)m(t.date);if(t.note!=null)l(r(t.note),"证据文字")}}let te=0;const ne=new Set;for(const e of n(q)){
l(c(e.no)&&e.no>0&&!ne.has(e.no),"假设编号");te=Math.max(te,e.no);ne.add(e.no);m(e.created);if(e.revisedOn)m(e.revisedOn);if(e.updated)h(e.updated)
;l((o(e.text)||o(e.sit)||o(e.rea))&&["test","solid","revised"].includes(e.status),"假设");ee(e.ev);for(const t of d(e.history||[],"假设历史")){l(i(t),"历史假设");if(t.from)m(t.from);if(t.to)m(t.to);ee(t.ev||[])
}}if(H.counters||te)l(c(H.counters?.hypSeq)&&H.counters.hypSeq>=te,"假设编号计数器");function ae(e,t=false,n=true){if(n)k(V,e?.id,"时间片");else b(e?.id)
;l(y(e.start)&&(y(e.end)||e.end==="24:00"||t&&!e.end),"时段起止");if(e.taskId)K(e.taskId);if(e.planId)b(e.planId);if(e.cat)b(e.cat);g(e.zone);if(e.ms!==undefined)l(c(e.ms)&&e.ms>0,"时段毫秒数")
;if(e.offsetMs!==undefined)l(c(e.offsetMs)&&e.offsetMs<6e4,"时段偏移");if("startISO"in e||"endISO"in e){h(e.startISO);h(e.endISO);const t=Date.parse(e.endISO)-Date.parse(e.startISO)
;l(t>0&&(e.ms===undefined||t===e.ms),"时段长度")}else l(e.ms>0||!t&&e.end>e.start,"时段长度")}for(const[e,n]of t(j)){m(e);l(n.date===e,"每日记录日期")
;p(n,["date","preds","caps","evening","skip","plan","tl","tlShort","ai","_t"],"每日记录字段");if(n.ai!=null)T(n.ai);for(const e of d(n.preds||[],"预测")){k($,e?.id,"预测");l(r(e.text),"预测文字");Q(e.hid)
;if(e.at)h(e.at);l(!e.id.includes(".")&&(!e.result||["hit","miss","half"].includes(e.result)),"预测结果")}for(const t of d(n.caps||[],"随手记")){k(Y,t?.id,"随手记");h(t.at);Q(t.hyp)
;for(const e of["body","emos","tags"])if(t[e]!=null)l(u(t[e],"随手记"),"随手记");if(t.reviewId)l(C[t.reviewId]?.capRef===e+"|"+t.id,"随手记与单件复盘")}const t=n.evening;if(t!=null){
l(["std","min"].includes(t.mode)&&i(t.raw),"每日复盘");if(t.at)h(t.at);if(t.edited)h(t.edited);if(t.sourceId)l(w(t.sourceId)&&t.sourceId.split("|")[0]===e,"每日复盘来源");Q(t.D?.hid)}
for(const e of["plan","tl","tlShort"])for(const t of d(n[e]||[],"时间片"))ae(t,e==="tlShort")}for(const e of n(C)){m(e.date);l(o(e.title)||o(e.facts),"单件复盘正文");if(e.created)h(e.created)
;if(e.updated)h(e.updated);for(const t of["body","emos"])if(e[t]!=null)l(u(e[t],"单件复盘"),"单件复盘");Q(e.Dres?.hid)}for(const[e,n]of t(_)){m(e);if(n.at)h(n.at)
;l(u(n.said||[],"周复盘")&&u(n.did||[],"周复盘"),"周复盘")}for(const e of n(R)){m(e.date);h(e.imported);l(e.data?.format==="review-archive/v1"&&e.data.date===e.date&&o(e.data.summary?.headline),"对话存档")
;for(const t of[e.data.summary.points,e.data.open_questions,e.data.claude_view,e.data.deep_dive?.timeline,e.data.deep_dive?.gaps])if(t!=null)l(u(t,"存档段落"),"存档段落")
;for(const t of d(e.data.predictions||[],"存档预测"))l(r(t?.text),"存档预测");for(const t of d(e.applied,"存档的假设操作")){l(c(t.no)&&["new","evidence","update"].includes(t.kind),"存档的假设操作");ee(t.ev||[])}
if(e.resolvedQ)l(d(e.resolvedQ,"存档的问题").every(c),"存档的问题")}for(const e of x(H.tlcats||[],"时序类别",true).values())if(e.color)l(/^#[0-9a-f]{6}$/i.test(e.color),"类别色彩")
;const se=H.timer||H.pendingTimer?.timer;l(!(H.timer&&H.pendingTimer),"重复计时");if(H.pendingTimer){l(i(se),"待确认计时");h(H.pendingTimer.until);g(H.pendingTimer.zone)}if(se){
p(se,["_t","cat","label","startISO","zone","actionStep","taskId","planDates","planId"],"计时字段");b(se.cat);h(se.startISO);g(se.zone);if(se.taskId)K(se.taskId);if(se.planId)b(se.planId)
;for(const[e,n]of t(se.planDates||{})){m(e);b(n)}}for(const e of["actionSteps","interruptions"])if(H[e]){l(i(H[e].byTask),"行动记录");for(const[n,a]of t(H[e].byTask)){K(n)
;for(const t of e==="interruptions"?d(a,"中断记录"):[a]){k(G,t?.id,"行动记录");l(t.taskId===n,"行动与任务");if(e==="actionSteps"){l(r(t.step),"下一步");h(t.confirmedAt)}else{m(t.day);h(t.at)
;if(t.timerStart)h(t.timerStart);if(t.closedAt)h(t.closedAt);l(r(t.note)&&c(t.rev)&&["pending","resumed","cancelled","done","replaced"].includes(t.status),"中断记录")}}}}const ie=e=>{l(i(e),"调整快照")
;for(const t of d(e.parts,"调整时段")){m(t.date);ae(t.row,false,false)}for(const t of d(e.tasks,"调整中的任务"))K(t.id)};if(H.reflows){const e=H.reflows;l(i(e.original),"首次重排");for(const[n,a]of t(e.original)){
m(n);ie(a)}for(const t of x(e.records,"调整记录").values()){m(t.day);h(t.at);if(t.undoneAt)h(t.undoneAt);l(s(e.original,t.day)&&Array.isArray(t.rows),"重排历史");ie(t.before);ie(t.after);if(t.marks){
const e=t.marks;E(e.checked,"撤销勾选");E(e.skipped,"撤销跳过");if(e.route)for(const t of d(e.route,"撤销路线"))l(Array.isArray(t)&&t.length===2&&t.every(w),"撤销路线")
;if(e.items)for(const t of x(e.items,"撤销物品").values())l(Array.isArray(t.basis),"撤销依据")}}}const re=new Set,oe=e=>{if(B?.schema!==2)return;const t=/^(?:i|p|via|out)(\d+)$/.exec(e)
;if(t)l(+t[1]<=B.seq,"清单编号计数器")};const ce=(e,t)=>{const n=x(e,t,true);for(const e of n.keys())oe(e);return n};const le=e=>{for(const t of d(e||[],"行为来源")){p(t,["type","id"],"行为来源字段");b(t.id)
;l(["day","hyp","event"].includes(t.type),"行为来源");if(t.type==="event")l(s(C,t.id)||s(v,"events/"+t.id),"单件来源");if(t.type==="hyp")Q(t.id);if(t.type==="day")m(t.id.split("|")[0])}}
;const de=new Set,ue=new Map,pe=new Set;const fe=e=>JSON.stringify([e.taskId,e.day,e.placeId||"",e.id]);function me(e){for(const t of d(e||[],"物品来源")){b(t.id);m(t.day);K(t.taskId)}}function he(e,t){
for(const n of ce(e,"路线站次").values()){p(n,["scene","id","name"],"路线字段");b(n.scene);if(t)I(de,n.scene,"待到达站")}}function ye(e,t){for(const n of x(e,"出行决定").values()){
p(n,["id","mode","scene","name","keys"],"物品决定字段");l(["take","later","pickup","omit"].includes(n.mode)&&o(n.name),"物品决定");b(n.scene);E(n.keys,"物品来源");if(t){I(de,n.scene,"取物地点");I(ue,n.id,"物品决定")
;for(const e of n.keys){I(pe,e,"决定与计划");l(JSON.parse(e)[3]===n.id,"决定与物品")}}}}function ve(e){const t=ce(e,"随身物品");for(const e of t.values()){
l(!e.status||["given","returned"].includes(e.status),"物品去向");me(e.sources)}return t}function ge(e,t,n){const a=ce(t.actions,"检查动作");for(const s of a.keys()){
if(e)X.delete("checkNote:"+JSON.stringify([e.id,n,t.stop||0,s]))}return a}function we(e,t,n,a){const s=ge(e,t,a),i=a==="leave"?ve(t.bag):new Map;for(const e of s.keys())l(!i.has(e),"动作与物品编号")
;if(n!==undefined){E(n,"勾选编号");for(const e of n)l(s.has(e)||i.has(e),"勾选内容")}if(t.day)m(t.day);me(t.sources);for(const e of d(t.events||[],"物品变动")){b(e.id)
;l(o(e.name)&&["add","acquire","give","return","restore","undoAdd"].includes(e.op),"物品变动")}}function be(e,t){
const n=["version","id","day","departedAt","departure","route","handled","stops","before","bag"]
;p(e,n.concat(t?["stopId","stop","name","phase","deferred","showLeave","stationDay","remaining","routeId","diverted","decisions","actions","waived","ignored","pickups","needs","sources","events"]:["endedDay"]),"出行字段")
;if(!t||e.id){k(re,e.id,"出行");oe(e.id)}if(!t||e.day)m(e.day);if(!t)m(e.endedDay);const a=e.version===19;l(a||e.version===undefined&&!("departure"in e||"remaining"in e||"route"in e),"出行版本");if(a){
b(e.id);m(e.day);l(c(e.departedAt)&&Array.isArray(e.stops)&&e.route?.length,"出发快照");he(e.route,false);ve(e.departure);if(e.handled)E(e.handled,"已处理需求")}
if(e.before)we(e,e.before,e.before.checked,"before");const s=d(e.stops||[],"实到站次");for(let t=0;t<s.length;t++){const n=s[t];l(o(n.name)&&n.stop===t+1,"实际站号");if(a){
l(n.id===e.id+"/"+n.stop&&Array.isArray(n.checked)&&Array.isArray(n.events),"实际站次");m(n.day);b(n.scene)}we(e,n,n.checked,"leave")}if(!t){ve(e.bag);l(!a||s.length>0,"已结束出行");return}
l(c(e.stop)&&e.stop>0&&o(e.name),"当前站");if(a){l(e.stop===s.length+1&&e.stopId===e.id+"/"+e.stop&&["transit","arrived","leave"].includes(e.phase),"进行中的站次");m(e.stationDay);he(e.remaining,true)
;ye(e.decisions,false);l(Array.isArray(e.events),"本站物品变动");if(e.routeId)b(e.routeId);if(e.diverted){b(e.diverted.scene);he(e.diverted.remaining,false)}}ce(e.needs,"缺少物品");we(null,e,B.checked,"leave")}
if(B&&B.schema===undefined){p(B,["_t","scene","places","extra","checked","skipped","leaving"],"旧清单字段");l(c(B.scene)&&d(B.places,"旧地点")[B.scene]&&typeof B.leaving==="boolean","旧清单")
;for(const e of B.places)l(o(e.name)&&d(e.items,"旧物品").length&&e.items.every(o),"旧地点");for(const e of[B.checked,B.skipped,B.extra])l(d(e,"旧清单").every(o),"旧清单")}else if(B){
p(B,["_t","schema","seq","scene","fixed","places","catalog","extra","checked","skipped","trip","requirements","packDay","packing","outing"],"清单字段或版本")
;l(B.schema===2&&c(B.seq)&&(B.trip===null||i(B.trip)),"清单结构或版本");for(const[e,t]of ce(B.catalog,"清单目录")){l(["thing","before","leave"].includes(t.kind),"目录类型");ue.set(e,t);le(t.refs)
;if(t.history)for(const e of d(t.history,"动作版本"))l(c(e.at)&&o(e.name),"过去的动作")}for(const e of ce(B.places,"地点").values())if(!e.off)de.add(e.id);I(de,B.scene,"当前地点")
;for(const e of[B.fixed,B.extra,...B.places.map(e=>e.items)])for(const t of x(e,"清单模板").keys())I(ue,t,"清单模板");E(B.checked,"清单勾选");E(B.skipped,"清单跳过");if(B.packDay)m(B.packDay)
;for(const e of d(B.requirements||[],"计划需求")){const t=fe(e);K(e.taskId);m(e.day);const n=F.get(e.taskId)
;l(!pe.has(t)&&ue.get(e.id)?.kind==="thing"&&n.day===e.day&&(n.placeId||"")===e.placeId,"计划所需物品");pe.add(t)}if(B.outing){const e=B.outing;p(e,["day","version","route","away","decisions"],"出发前字段")
;l(!B.trip&&e.version===19&&e.route?.[0]?.scene===B.scene,"出发前路线或版本");m(e.day);he(e.route,true);ye(e.decisions,true);if(e.away){E(e.away,"暂不考虑地点");for(const t of e.away)I(de,t,"暂不考虑地点")}}
if(B.packing){l(!B.trip&&B.packing.scene===B.scene,"出发检查");for(const e of ge(null,B.packing,"before").values())l(c(e.index),"出发动作顺序")}if(B.trip)be(B.trip,true)}const ke=new Set
;for(const e of J)if(Array.isArray(e.items))for(const t of e.items){if(r(t))continue;const n=fe({...t,day:e.day,taskId:e.id,placeId:e.placeId});l(!ke.has(n)&&pe.has(n),"任务与清单物品");ke.add(n)}
l(ke.size===pe.size,"计划需求数量");if(H.tripHistory){p(H.tripHistory,["trips","_t"],"出行历史版本");d(H.tripHistory.trips,"出行历史");for(const e of z)be(e,false)}l(!X.size,"反馈与历史站次")
;p(D,["drafts-v1","plan-drafts","interrupt-draft","quick-draft","flow-draft","design-draft","inputs"].map(e=>"stream20-"+e),"草稿类别");for(const e of n(D))l(i(e),"草稿内容")
;for(const[e,n]of t(D["stream20-drafts-v1"]||{})){if(e.startsWith("chat:")){l(!s(v,"meta/"+e),"已删除的聊天草稿");L(e,n,H[e]);continue}if(e.startsWith("ai-explore:")){N(e,n);continue}
l(i(n)&&/^(morning|evening|min|week|event|capture|import):/.test(e),"表单草稿");if(e.startsWith("event:"))l(!s(v,"events/"+e.slice(6)),"已删除的单件草稿")
;if(/^(evening|min):/.test(e)&&n._reviewBase)l(j[e.split(":")[1]]?.evening,"已删除的复盘草稿")}const xe=D["stream20-design-draft"];if(xe)le(xe.sources);return true}const H=e=>{try{
return new Date(e).toISOString().slice(0,10)}catch{return""}};function P(e){let s=0;for(const[i,r]of t(e||{})){if(!r)continue
;if(i==="stream20-plan-drafts")for(const[e,n]of t(r))s+=e.startsWith("week:")?a(n).length:1;else if(i==="stream20-quick-draft")s+=(o(r.title)?1:0)+a(r.drafts||{}).length;else if(["stream20-drafts-v1","stream20-inputs"].includes(i))s+=n(r).filter(Boolean).length;else if(a(r).length)s++
}return s}const B=e=>(e["checklist:v1"]?.catalog||[]).filter(e=>e.kind!=="thing"&&(e.origin||e.refs?.length||e.history?.length));const z=e=>t(e).filter(([e])=>e.startsWith("memo:")).map(([,e])=>e)
;const J=e=>t(e).filter(([e])=>e.startsWith("chat:")).map(([,e])=>e);function F({cols:s,drafts:i}){const r=Object.fromEntries(e.map(e=>[e,a(s[e]).length]))
;const{days:o,hyps:c,weeks:l,archives:d,events:u,meta:p}=s;const f=p.planning||{},m=f.tasks||[],h=p["checklist:v1"],y=p.tripHistory?.trips||[],v=z(p),g=B(p)
;const w=n(p.interruptions?.byTask||{}).flat(),b=p.reflows?.records||[];let k="",x="";const I=e=>{if(e&&(!k||e<k))k=e;if(e&&e>x)x=e};let E=0,D=0;for(const[e,n]of t(o)){I(e);E+=n.caps?.length||0
;D+=(n.tl?.length||0)+(n.tlShort?.length||0)}for(const e of a(l))I(e);for(const e of n(c)){I(e.created);I(e.revisedOn);for(const t of[e,...e.history||[]])for(const e of t.ev||[])I(e.date)}
for(const e of[...n(u),...n(d)])I(e.date);for(const e of[...m,...b,...w])I(e.day);for(const e of f.focuses||[])I(e.week);for(const e of y){I(e.day);I(e.endedDay)}I(h?.trip?.day);I(h?.outing?.day)
;I(h?.packDay);for(const e of v){I(H(e.created));I(H(e.updated))}const O=J(p),j=n(o).filter(e=>e.ai?.summary).length;const C=n(o).reduce((e,t)=>e+(t.ai?.explores?.length||0),0);for(const e of O){
I(H(e.created));I(H(e.updated));for(const t of e.messages)if(t.at)I(H(t.at))}if(!k){for(const e of g)if(e.createdAt)I(H(e.createdAt));I(H(p.timer?.startISO||p.pendingTimer?.timer?.startISO))}return{
from:k,to:x,counts:{"每日记录":r.days,"单件复盘":r.events,"个人假设":r.hyps,"行为设计":g.length,"出行历史":y.length,"未完成计划":m.filter(e=>!e.done&&!e.cancelled).length,"未提交草稿":P(i),"周复盘":r.weeks,"对话归档":r.archives,"随手记":E,
"备忘录":v.length,"实际时段":D,"中断记录":w.length,"调整记录":b.length,...O.length?{"聊天对话":O.length,"聊天消息":O.reduce((e,t)=>e+t.messages.length,0)}:{},...j?{"AI总结":j}:{},...C?{"AI探索":C}:{}},documents:r}}
const U=e=>String(e??"").replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[e]));const W=e=>{if(!Number.isFinite(e)||e<=0)return""
;const t=Math.floor(e/6e4),n=e%6e4/1e3;return[t?t+" 分钟":"",n?n+" 秒":""].filter(Boolean).join(" ")};const K=e=>{const t=e=>Number(e.slice(0,2))*60+Number(e.slice(3))
;const n=e.ms??(e.startISO?Date.parse(e.endISO)-Date.parse(e.startISO):(t(e.end)-t(e.start))*6e4);return W(n)};function V(e,a="",s=""){R(e);if(a)m(a);if(s)m(s)
;if(a&&s&&a>s)throw Error("起始日期不能晚于结束日期。");const{days:i,hyps:o,events:c,weeks:l,archives:d,meta:u}=e.cols;const p=u.planning||{},h=u["checklist:v1"],y=F(e);const v=e=>e?(!a||e>=a)&&(!s||e<=s):!a&&!s
;const g=new Map,w=U;const b=e=>(e||[]).filter(Boolean).join("、");const k=(e,t)=>t==null||t===""?"":"<p><b>"+w(e)+"</b>"+w(t)+"</p>";const x=e=>e?"<p>"+w(e)+"</p>":""
;const I=(e,t)=>!t?"":"<article><h3>"+w(e)+"</h3>"+t+"</article>";const E=(e,t,n)=>{if(!n||!v(e))return;if(!g.has(e))g.set(e,[]);g.get(e).push(I(t,n))}
;const D=e=>e.nextIf||e.nextThen?k("下次","如果"+(e.nextIf||"……")+"，我就"+(e.nextThen||"……")):"";const O=e=>k("写完的感觉",{light:"轻一点",same:"差不多",heavy:"更沉了"}[e]);const j=e=>o[e]?"H"+o[e].no:e?"原假设已移除":""
;const C=e=>k("关联假设",e?.text||j(e?.hid));const q=e=>e.text||"在"+(e.sit||"……")+"时，我可能会"+(e.rea||"……");const M=({done:e,cancelled:t})=>e?"已完成":t?"已取消":"未完成"
;const T=e=>k((e.role==="user"?"我":"Claude")+(e.partial?" · 未完成":e.stopReason==="max_tokens"?" · 已截断":""),e.content);for(const e of J(u)){const t=new Map,n=H(e.created);for(const a of e.messages){
const e=H(a.at)||n;if(!v(e))continue;if(!t.has(e))t.set(e,[]);t.get(e).push(T(a))}for(const[a,s]of t)E(a,v(n)?"聊天 · "+e.title:"聊天 · 续",s.join(""))}const N=new Map((p.tasks||[]).map(e=>[e.id,e]))
;const L=new Map((p.directions||[]).map(e=>[e.id,e]));const _=new Map((p.focuses||[]).map(e=>[e.id,e]));const P=new Map((u.tlcats||["上课","学习","运动","吃饭","娱乐","社交","休息","睡觉","通勤","杂事"].map((e,t)=>({
name:e,id:"c"+t}))).map(e=>[e.id,e.name]));const V=e=>[e.start+(e.end&&e.end!==e.start?"–"+e.end:""),e.label||N.get(e.taskId)?.title,P.get(e.cat)].filter(Boolean).join(" · ")
;for(const[e,n]of t(p.prepared||{}))E(e,"提前的安排",n.tasks.map(e=>k(e.id===n.primary?"最重要":e.slot||"未定时",e.title+(e.id===n.primary&&e.slot?" · "+e.slot:""))).join(""))
;for(const e of _.values())E(e.week,"本周重点",x(e.title)+k("长期方向",L.get(e.directionId)?.title));for(const e of N.values()){
let t=x(e.title)+k("第一步",e.first)+k("最小行动",e.mini)+k("完成标准",e.criteria)+k("何时",e.when)+k("地点",e.placeName)
;t+=k("要带上",Array.isArray(e.items)?b(e.items.map(e=>r(e)?e:e.name)):e.items)+k("周重点",_.get(e.focusId)?.title);t+=k("保留的一步",u.actionSteps?.byTask?.[e.id]?.step)
;E(e.day,(p.primary?.[e.day]===e.id?"最重要的计划":"计划")+" · "+M(e),t)}for(const[e,n]of t(i)){if(!v(e))continue;let t=(n.plan||[]).map(e=>k("计划",V(e))).join("")
;const a=[...n.tl||[],...n.tlShort||[]].sort((e,t)=>e.start.localeCompare(t.start));for(const e of a)t+=k("投入",V(e)+" · "+K(e))+k("当时在做",e.actionStep);E(e,"计划与实际",t)
;E(e,"预测与对照",(n.preds||[]).map(e=>k({hit:"符合",miss:"落空",half:"部分符合"}[e.result]||"预测",e.text)+k("实际",e.actual)+k("关联假设",j(e.hid))).join(""));for(const t of n.caps||[]){
const n=b(t.emos)+(t.inten?"　强度 "+t.inten+"/5":"")
;E(e,"随手记",x(t.fact)+k("原话",t.quote)+k("感受",n)+k("身体",b(t.body))+k("我做了",t.did)+k("想做没做",t.wanted)+k("在乎",t.care)+k("标记",b(t.tags))+k(t.hypKind==="con"?"反例":"支持",j(t.hyp)))}const s=n.evening;if(s){
const t=s.raw,n=t.A||{},a=t.C||{}
;const i=k("投入最多",b([n.b0,n.b1,n.b2]))+k("主动做的事",n.self)+k("意外",t.surprise||s.surprise)+k("那一刻",a.fact||t.q1)+k("原话",a.quote)+k("身体",a.body)+k("行动",a.did)+k("在乎",a.care||t.q2)+k("换个角度",a.third)+k("下次想试",t.q3)+C(s.D)+k("留意",t.E?.watch||s.E?.watch)+k("明天的预测",t.E?.tmr||s.E?.tmr)+D(t)+O(s.after)
;E(e,s.mode==="std"?"每日复盘":"轻量复盘",i||x("当天已回看。"))}if(n.skip)E(e,"留白",x(n.skip.reason))
;if(n.ai?.summary)E(e,"AI 总结"+(n.ai.summary.stopped?" · 已停止":n.ai.summary.stopReason==="max_tokens"?" · 已截断":""),x(n.ai.summary.text))
;for(const[t,a]of(n.ai?.explores||[]).entries())E(e,"AI 探索 · 第 "+(t+1)+" 轮",a.messages.map(T).join(""))}for(const e of n(u.interruptions?.byTask||{}).flat()){const t={pending:"待继续",replaced:"另留说明",
done:"已完成",cancelled:"已取消",resumed:"已继续"}[e.status];const n=e.timerStart?Date.parse(e.at)-Date.parse(e.timerStart):0;E(e.day,"中断 · "+t,x(N.get(e.taskId)?.title)+k("当段计时",W(n))+k("回来之后",e.note))}
for(const e of u.reflows?.records||[])E(e.day,"当日调整"+(e.undoneAt?" · 已撤销":""),e.rows.map(e=>k(e.title||"安排",[e.before,e.after].filter(Boolean).join(" → "))).join(""));for(const e of n(c)){
const t=e.capRef?.split("|")||[]
;E(e.date,"单件复盘 · "+e.title,x(e.facts)+k("原话",e.quote)+k("感受",b(e.emos)+(e.inten?"　强度 "+e.inten+"/5":""))+k("身体",b(e.body))+k("事前预期",e.expect)+k("实际差异",e.gap)+k("岔路口",e.fork)+k("别的做法",e.alt)+k("选择的原因",e.why)+k("在乎",e.care)+k("换作朋友",e.friend)+C(e.Dres)+D(e)+O(e.after)+k("起点",f(t[0])?t[0]+" 的随手记":"")||x("仅保存了标题。"))
}const Y=e=>{const t=e.src?.startsWith("review:")?e.src.slice(7):"",n=t.slice(0,10),a=i[n]?.evening;const s=a&&v(n)&&(a.sourceId||n)===t?a.raw?.q1:""
;return k((e.kind==="con"?"反例":"支持")+(e.str==="weak"?" · 弱":e.str==="strong"?" · 强":""),[e.date,e.note||s||(t?"来源不可用":"")].filter(Boolean).join("　")||"未写说明")};const $=new Map;const G=(e,t,n)=>{
if(e&&v(t)){if(!$.has(e))$.set(e,[]);$.get(e).push(t+" "+n)}};for(const e of n(c))G(e.Dres?.hid,e.date,e.title);for(const[e,n]of t(i))G(n.evening?.D?.hid,e,"每日复盘");for(const e of n(o)){
for(const t of[...e.history||[],e]){const n=t===e?e.revisedOn||e.created:t.from||e.created;const a=(t.ev||[]).filter(e=>v(e.date||n));const s=t!==e?"过去的表述":e.status==="solid"?"较可信":"待验证"
;if(v(n)||a.length)E(v(n)?n:a[0].date,"假设 H"+e.no+" · "+s,x(q(t))+a.map(Y).join("")+k("相关复盘",b($.get(e.id))))}}const X=new Map((h?.places||[]).map(e=>[e.id,e]))
;const Q=e=>e==="fixed"?"每次出门":X.get(e)?.name||"原场景已移除";const Z=e=>{if(e.type==="event"){const t=c[e.id];return t?[t.date,v(t.date)?t.title:"单件复盘"].join(" "):"原复盘已移除"}if(e.type==="hyp")return j(e.id)
;const t=e.id.slice(0,10),n=i[t]?.evening;return n&&(n.sourceId||t)===e.id?t+" 每日复盘":"原复盘已移除"};for(const e of B(u)){const t=[{id:"fixed",items:h.fixed
},...h.places].find(t=>t.items.some(t=>t.id===e.id));const n=t?.off||t?.items.find(t=>t.id===e.id)?.off;const a=(e.history||[]).filter(e=>e.at).map(e=>H(e.at)).filter(v)
;const s=a.at(-1)||H(e.createdAt||e.updatedAt);const i=Q(t?.id)
;E(s,"行为设计 · "+(n?"已停用":"已启用"),x("如果"+(e.kind==="leave"?"我准备离开"+(t?.id==="fixed"?"所在地点":i):"我准备出门"+(t?.id==="fixed"?"":"去"+i))+"，我就"+e.name)+k("来源",b((e.refs||[]).map(Z)))+k("曾经的写法",b([...new Set((e.history||[]).filter(t=>t.at&&v(H(t.at))&&t.name!==e.name).map(e=>e.name))])))
}for(const e of u.tripHistory?.trips||[]){if(!v(e.day))continue;const t=(e.route||[]).map(e=>e.name).join(" → ");const n=e.stops.filter(e=>e.arrived).map(e=>e.name).join(" → ")
;let a=k("原定路线",t)+k("确认到达",n)+k("出发时",b(e.departure?.map(e=>e.name)));for(const t of[e.before,...e.stops].filter(Boolean)){const n=t===e.before;if(n&&!t.actions?.length)continue
;a+="<h4>"+w(n?"出门前":"第 "+t.stop+" 站 · "+t.name)+"</h4>";for(const e of t.events||[])a+=k({give:"交出",return:"归还",add:"添加",restore:"恢复随身",acquire:"获得",undoAdd:"撤销添加"}[e.op],e.name)
;for(const s of t.actions||[]){a+=k(!t.checked?"检查":t.checked.includes(s.id)?"已勾选":"未勾选",s.name);const i=u["checkNote:"+JSON.stringify([e.id,n?"before":"leave",t.stop||0,s.id])]
;if(i)a+=k("亲自记录的结果",i.text)}}E(e.day,"出行回看",a+k("结束时随身",b(e.bag.filter(e=>!e.status).map(e=>e.name))))}for(const e of n(d)){const t=e.data,n=t.deep_dive||{}
;let a=x(t.summary.headline)+(t.summary.points||[]).map(x).join("");for(const e of t.predictions||[])a+=k("预测",e.text)+k("实际",e.actual)+k("判断",e.result)
;a+=k("时刻",n.moment)+(n.timeline||[]).map(x).join("")+k("记不清的地方",b(n.gaps));for(const t of e.applied)a+=k("H"+t.no,t.text)+k("原来的判断",t.oldText)+(t.ev||[]).map(Y).join("")
;a+=k("行动",t.if_then)+k("明天的预测",t.tomorrow_prediction);for(const[n,s]of(t.open_questions||[]).entries())a+=k(e.resolvedQ?.includes(n)?"已解决":"待解问题",s);a+=k("对话中的其他观点",b(t.claude_view))
;E(e.date,"对话存档",a)}for(const[e,n]of t(l))E(e,"这一周的观察",k("预测偏差",n.dir)+k("我说在乎",b(n.said))+k("时间实际去了",b(n.did))+k("曾以为",n.was)+k("这周看到",n.saw))
;for(const e of z(u))E(H(e.updated||e.created),"备忘",x(e.text));const ee=[...g.keys()].sort().map(e=>"<section><h2>"+w(e||"未注明日期")+"</h2>"+g.get(e).join("")+"</section>").join("")
;const te=[a||y.from,s||y.to].filter(Boolean).join(" 至 ")
;return'<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+"<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'\">"+"<title>我的观察记录</title><style>"+'*{box-sizing:border-box}body{margin:auto;background:#f7f5ef;color:#273e38;max-width:48rem;padding:clamp(1rem,6vw,4.6rem);font:17px/1.85 "Songti SC","SimSun",serif;overflow-wrap:anywhere}'+"header{border-top:3px solid #386451;padding-top:1rem}small,b,h2,h3,h4{font:500 .87rem/1.8 system-ui,sans-serif;color:#486651}"+"h1{font-size:2rem;line-height:1.35;margin:.4em 0}h2{margin:3rem 0 .9rem;padding-top:.75rem;border-top:1px solid #bac7bc;font-size:1.35rem;letter-spacing:.04em}"+"article{margin:1.5rem 0}h3{font-size:1.06rem;color:#193d32;font-weight:600;margin-bottom:.45rem}h4{margin:.5rem 0}p{white-space:pre-wrap;margin:.15em 0}b{margin-right:.9em}"+"@media print{body{background:white;font-size:11pt;padding:0}h2,h3,h4{break-after:avoid}article{break-inside:avoid}}</style>"+"<header><small>溪流之上　·　个人阅读本</small><h1>我的观察记录</h1>"+x(te)+"<small>私人明文，妥善保管。这里只收录供阅读的记录，不能用来恢复应用。周记录归在周一，出行归在出发日。仅有时间戳的设计、备忘和聊天消息按协调世界时归日。不含未发送的草稿和聊天附件。</small></header>"+(ee||x("所选日期内没有可阅读的正文。"))+"</html>"
}return{validate:R,stats:F,readable:V,repairMovedSources:_}})();const vt=(()=>{const e=new TextEncoder,t=new TextDecoder("utf-8",{fatal:true});const n=e.encode("XLYS"),a=37,s=64*1024*1024;const i={
data:20,checklist:2,outing:19,trip:19,planning:20,precision:18,recovery:20,design:19,journal:20,drafts:20};const r=["17.0","18.0","19.0","20.0","7.0.0"]
;const o=e=>Array.from(e,e=>e.toString(16).padStart(2,"0")).join("");const c=()=>{if(!globalThis.crypto?.subtle||!crypto.getRandomValues)throw Error("这里无法使用浏览器加密。请用新版浏览器从本机地址打开，未生成无密码备份。")}
;const l=e=>crypto.getRandomValues(new Uint8Array(e));const d=async t=>o(new Uint8Array(await crypto.subtle.digest("SHA-256",e.encode(JSON.stringify(t)))));async function u(t,n){
if(typeof t!=="string"||!t.length||t.length>1024)throw Error("请填写备份密码。");const a=await crypto.subtle.importKey("raw",e.encode(t),"PBKDF2",false,["deriveKey"]);return crypto.subtle.deriveKey({
name:"PBKDF2",salt:n.subarray(5,21),iterations:6e5,hash:"SHA-256"},a,{name:"AES-GCM",length:256},false,["encrypt","decrypt"])}const p=e=>({name:"AES-GCM",iv:e.subarray(21,33),additionalData:e,
tagLength:128});async function f(t,f,m="7.0.0",h=(new Date).toISOString()){c();if(!r.includes(m))throw Error("来源版本未知。");if(!f||f.length<8)throw Error("请设置至少 8 位密码，建议使用更长的独特短语。");yt.validate(t)
;const y={format:1,versions:i,source:m,id:o(l(16)),created:h,zone:Intl.DateTimeFormat().resolvedOptions().timeZone||"UTC",offset:new Date(h).getTimezoneOffset(),stats:yt.stats(t),digest:await d(t),
snap:t};const v=e.encode(JSON.stringify(y)),g=new Uint8Array(a);if(a+v.length+16>s)throw Error("记录超过本版 64 MiB 文件上限，未生成不完整备份。");g.set(n);g[4]=1;g.set(l(28),5)
;new DataView(g.buffer).setUint32(33,v.length+16);const w=await crypto.subtle.encrypt(p(g),await u(f,g),v);return new Blob([g,w],{type:"application/octet-stream"})}async function m(e,o){c()
;if(!e||e.size<a+16||e.size>s)throw Error("请选择完整备份文件，最大 64 MiB。");const l=new Uint8Array(await e.arrayBuffer()),f=l.subarray(0,a);if(n.some((e,t)=>e!==f[t]))throw Error("无法识别文件。请选择 .stream 完整备份。")
;if(f[4]!==1)throw Error("此备份需要其他版本的应用，请保留原文件。");if(new DataView(f.buffer).getUint32(33)!==l.length-a)throw Error("文件长度不符，可能没有下载完整。");const m=await u(o,f);let h;try{
const e=t.decode(await crypto.subtle.decrypt(p(f),m,l.subarray(a)));h=JSON.parse(e);if(JSON.stringify(h)!==e)throw Error("ambiguous")}catch{throw Error("密码不匹配或文件已损坏。请核对密码，或重新选择原文件。")}
if(h?.format!==1||!r.includes(h.source)||JSON.stringify(h.versions)!==JSON.stringify(i))throw Error("无法识别这份记录的版本。请用相应版本打开。")
;if(!/^[a-f0-9]{32}$/.test(h.id)||typeof h.zone!=="string"||!Number.isInteger(h.offset)||!Number.isFinite(Date.parse(h.created))||new Date(h.created).toISOString()!==h.created)throw Error("备份说明不完整。")
;new Intl.DateTimeFormat("zh-CN",{timeZone:h.zone});yt.validate(h.snap);if(await d(h.snap)!==h.digest||JSON.stringify(yt.stats(h.snap))!==JSON.stringify(h.stats))throw Error("记录内容和文件清单不一致。");return h}
return{pack:f,open:m,hash:d,max:s}})();const gt=(()=>{let e=null,t=false,n=0;const a=e=>e?new Date(e).toLocaleString("zh-CN",{hour12:false}):"还没有"
;const s=e=>!e.from?"还没有带日期的记录":e.from===e.to?e.from:e.from+" 至 "+e.to;const i=e=>Object.values(e.documents).reduce((e,t)=>e+t,0);const r=e=>document.getElementById("vault-"+e)
;const o=(e,t,n="")=>'<button type="button" class="btn '+n+'" id="vault-'+e+'">'+t+"</button>"
;const l=(e,t)=>"<label>"+t+'<input id="vault-'+e+'" type="password" maxlength="1024" autocomplete="off" spellcheck="false"></label>'
;const d=(e,t)=>'<section class="vault-part"><h2>'+e+"</h2>"+t+"</section>";const u=(e,t)=>"<label>"+t+'<input type="date" id="vault-'+e+'"></label>'
;const p=e=>'<div class="vault-grid">'+Object.entries(e.counts).filter(([,e])=>e).map(([e,t])=>"<span>"+_(e)+" <b>"+t+"</b></span>").join("")+"</div>";const f=()=>"stream20-vault-log";function m(e,t){
let n={};try{n=JSON.parse(y.getItem(f())||"{}")||{};if(e){n[e]=t;y.setItem(f(),JSON.stringify(n))}}catch{}return"上次生成　"+_(a(n.pack))+"<br>上次验过文件　"+_(a(n.check))}function v(e){
return Object.entries(e.list).filter(([e])=>e!==De.active).map(([e,t])=>'<div class="vault-copy"><strong>'+_(t.label)+"</strong> · "+_(e.slice(0,7))+'<p class="fine">'+(t.staged?"尚未启用 · ":"保留于 ")+_(a(t.pausedAt||t.created))+"</p>"+'<button type="button" class="btn ghost sm" data-version="'+_(e)+'">核对与切换</button> '+'<button type="button" class="linkbtn" data-discard="'+_(e)+'">移除此份</button></div>').join("")
}const g="stream20-interrupt-draft";function w(){const e=De.inputs[g],t=S.meta.pendingTimer,n=t?.timer
;if(!n?.taskId||!e?.id||e.edit||e.taskId!==n.taskId||e.timerStart!==n.startISO||typeof e.note!=="string")return null
;if(!(Date.parse(n.startISO)<=Date.parse(e.at)&&Date.parse(e.at)<=Date.parse(t.until)))return null;const a=ac(e.taskId)
;if((a?.id||"")!==e.previousId||(a?.rev||0)!==e.previousRev||nc(e.taskId).some(t=>t.id===e.id||t.editId===e.id))return null;return Wo(Uo().find(t=>t.id===e.taskId))?e:null}function b(e,t,n){
const{id:a,taskId:s,timerStart:i,note:r}=e,o=t.toISOString();const c=nc(s).slice(),l=c.at(-1);if(l?.status==="pending")c[c.length-1]=rc(l,"replaced",o);const d={id:a,taskId:s,day:Qo(s).day,at:o,
note:r,timerStart:i,status:"pending",rev:1};if(n&&r.trim())n.actionStep=r.trim();c.push(n?rc(d,"resumed",n.startISO):d);return["meta","interruptions",ic(S.meta.interruptions,s,c)]}function k(){
const e=S.meta.pendingTimer;if(!e)return"";const{timer:t,until:n}=e,s=w(),i=s?.at||n,r=Date.parse(i)-Date.parse(t.startISO)
;const c=s?"<p>你在 "+_(a(s.at))+" 点了「被打断了」。按这个时刻停表，之后到备份时的时间不计入。</p>"+'<p id="vault-pause-note">中断草稿　'+_(s.note||"还没写说明")+'</p><p class="fine">确认后保存中断和说明。可以回到「今天」继续写。</p>':""
;return d("上次计时，等你确认","<p>"+_(t.label||kr(t.cat).name)+" · "+_(t.zone||e.zone)+"</p><p>从 "+_(a(t.startISO))+" 到 "+_(a(i))+"（按本机时间显示）。之后的时间没有计入。</p>"+c+'<label>实际投入秒数，可改到毫秒<input id="vault-seconds" type="number" min="0" step="0.001" value="'+Math.max(0,r/1e3)+'"></label>'+o("end",s?"确认中断并保存说明":"按这段时长结束")+" "+o("restart",s?"保存中断后从现在继续":"记入后从现在继续","ghost")+'<p class="fine">若不计入原来的时段，请把秒数改为 0。</p>')
}const x="http://zwgcb.cn",I="https://zwgcb.cn";const E=location.origin===I&&/^#records\?receive=([0-9a-f]{32})$/.exec(location.hash)?.[1];function D(){
if(location.origin===x)return d("转到 HTTPS 正式站","<p>把上面这份记录和草稿复制到同一浏览器的新标签页。原页保留，核对后再切换。请允许打开新标签页。</p>"+o("transfer","复制到正式站"))
;if(E)return d("从原页面接收记录","<p>正在核对本机记录。请保留原页面。当前"+(c?"账号为 "+_(c.username):"使用访客身份")+"。</p>");return""}async function O(e){if(location.origin!==x||window.top!==window)throw Error("请在原浏览器中直接打开有记录的页面。")
;const t=Array.from(crypto.getRandomValues(new Uint8Array(16)),e=>e.toString(16).padStart(2,"0")).join("");const n=window.open(I+"/api/update#records?receive="+t,"_blank")
;if(!n)throw Error("浏览器没有打开正式站。请允许新标签页后重试。");let a;const s=new Promise(e=>{const s=a=>{if(a.origin===I&&a.source===n&&a.data?.type==="journal-ready"&&a.data.id===t)e(true)}
;const i=setTimeout(()=>e(false),18e4);a=()=>{clearTimeout(i);window.removeEventListener("message",s)};window.addEventListener("message",s)});try{T("请在新标签页核对。保留此页，直到确认转移成功。")
;const{snap:a,created:i}=await pt();yt.repairMovedSources(a);yt.validate(a);const r=JSON.stringify(a);if((new TextEncoder).encode(r).length>vt.max)throw Error("记录过大，无法一次转移。")
;if(!await s||!e()||n.closed)throw Error("未能连接新页面，请重试。");n.postMessage({type:"journal-copy",id:t,payload:r,created:i},I);T("已向正式站标签页发送副本。请在那里核对，本页原记录仍保留。")}finally{a()}}function j(){if(!E)return false
;const t=window.opener,a=++n;const s=()=>a===n&&fe==="records"&&location.hash==="#records?receive="+E;const i=setTimeout(()=>{o();if(s())T("未收到记录。请返回有数据的原页面，重新点「复制到正式站」。",true)},9e4);function o(){
clearTimeout(i);window.removeEventListener("message",c)}async function c(n){if(!t||n.source!==t||n.origin!==x||n.data?.type!=="journal-copy"||n.data.id!==E)return;o();if(!s())return;window.opener=null
;try{const{payload:t,created:a}=n.data;if(typeof t!=="string"||(new TextEncoder).encode(t).length>vt.max||typeof a!=="string"||new Date(a).toISOString()!==a)throw Error();const i=JSON.parse(t)
;yt.validate(i);const o=await vt.hash(i),c=await pt();if(!s())return;const l={snap:i,id:o.slice(0,32),created:a,stats:yt.stats(i),source:"本机 HTTP 页面"};const d=R(c,l);e={local:c,data:l}
;r("result").innerHTML=d;T("已收到。请核对「待用」一栏，当前记录还没有改变。");M(r("preview"))}catch{if(s())T("未能核对完整记录，请保留两页，返回原页面查看提示。",true)}}if(!t){o();T("请从有数据的原页面点「复制到正式站」。",true);return true}
window.addEventListener("message",c);t.postMessage({type:"journal-ready",id:E},x);return true}function C(){const e=De.marker,t=yt.stats({cols:S,drafts:De.inputs}),n=v(e)
;return'<div class="vault">'+'<header id="vault-active" data-id="'+_(De.active)+'"><div class="vault-kicker">正在使用 · '+_(e.list[De.active].label)+(De.active==="base"?"":" · "+_(De.active.slice(0,7)))+"</div>"+"<h1>"+_(t.from?s(t):"从今天，留下一份记录")+"</h1>"+"<p>保存在这台设备的当前浏览器里。"+(location.protocol==="file:"?"你打开的是文件版。":"本机入口 "+_(location.host)+"。")+"清除网站数据或更换浏览器后，需用备份找回。</p>"+(De.notice?'<p class="warn">'+_(De.notice)+"</p>":"")+p(t)+'<p class="fine" id="vault-log">'+m()+"</p></header>"+D()+k()+d("带走完整记录","<p>登录和添加主屏幕都不会自动备份你的记录。请把备份另存一处，记住密码。忘记后无法找回。</p>"+'<div class="vault-fields">'+l("pass","设置密码，至少 8 位")+l("repeat","再输入一次")+"</div>"+o("create","创建完整备份")+'<p class="fine">仅备份文件加密。本机记录仍保存在浏览器中。</p>')+'<div id="vault-messages"><p id="vault-status" role="status"></p><p id="vault-error" role="alert"></p></div>'+d("检查备份与恢复",'<p>选择 .stream 备份或旧版 JSON。先核对内容，再决定是否恢复。</p><label class="vault-file">选择备份文件<input type="file" accept=".stream,.json,application/json,application/octet-stream" id="vault-file"></label>'+l("unlock","备份密码，旧版明文 JSON 可留空")+o("check","检查备份文件","ghost")+'<div id="vault-result"></div>')+'<div id="vault-versions">'+(n?d("本机保留的其他记录","<p>每一份都独立保留，不自动合并。</p>"+n):"")+"</div>"+d("留一份可读的文字",'<p>静态网页可以独立阅读，不能用来恢复。日期留空表示不限。</p><div class="vault-fields">'+u("from","从")+u("to","到")+"</div>"+'<label class="vault-agree"><input id="vault-private" type="checkbox">我知道这份文件含未加密的私人内容</label>'+o("read","导出阅读版 HTML","ghost"))+"</div>"
}function q(e,t){const n=document.createElement("a"),a=URL.createObjectURL(e);n.href=a;n.download=t;document.body.append(n);try{n.click()}finally{n.remove();setTimeout(()=>URL.revokeObjectURL(a),6e4)}
}const M=e=>e?.scrollIntoView({block:"nearest"});const T=(e,t=false)=>{if(!r("status"))return;r("status").textContent=t?"":e;r("error").textContent=t?e:"";M(r("messages"))}
;const N=()=>new Promise(e=>setTimeout(e,25));const L=(e,t)=>e.list[t].label+" · "+t.slice(0,7);function R(e,t,n){const i=e.snap,r=t.snap,c=yt.stats(i),l=[];let d=0,u=0,p=0,f=0
;for(const e of ce)for(const[t,n]of Object.entries(i.cols[e])){const a=r.cols[e][t];if(!a)d++;else if(!Oe(n,a)){p++;if((n._t||0)>(a._t||0))u++}}for(const e in i.del){
const t=e.indexOf("/"),n=e.slice(0,t),a=e.slice(t+1);if(n==="review"){const e=a.slice(0,10),t=r.cols.days[e]?.evening;if(t&&(t.sourceId||e)===a)f++}else if(r.cols[n]?.[a])f++}
if(d)l.push("当前有 "+d+" 份文档在另一份里找不到。");if(u||e.m.list[De.active].changed>Date.parse(t.created))l.push("本机有更新的记录，切换后仍会保留。");if(p)l.push("有 "+p+" 份同编号文档内容不同，包含计划与清单等关联数据。")
;if(c.counts.未提交草稿&&!Oe(i.drafts,r.drafts))l.push("两份记录里的草稿不同。");if(f)l.push("这份记录含本机已删除的内容（"+f+" 处）。切换后原文可能重新可见。");const m=r.cols.meta;if(m["checklist:v1"]?.trip)l.push("有一趟出行还在进行。")
;if(m.timer||m.pendingTimer)l.push("有计时待你确认，之后的时间不会自动计入。");if(i.cols.meta.timer)l.push("当前计时在切换时暂停，切回后需确认。")
;if(!n&&Object.values(e.m.list).some(e=>e.backup===t.id))l.push("这份备份已经恢复过。再次恢复会另存一份，不会叠加记录。")
;const h=Object.entries(t.stats.counts).filter(([e,t])=>t||c.counts[e]).map(([e,t])=>"<tr><th>"+_(e)+"</th><td>"+c.counts[e]+"</td><td>"+t+"</td></tr>").join("")
;return'<section id="vault-preview"><h3>'+(n?"切换前核对":t.source==="本机 HTTP 页面"?"原页面记录核对":"文件检查通过")+"</h3><p>"+_(a(t.created))+" · "+_(t.zone||"本机副本")+(n?"":" · "+(/^[0-9]/.test(t.source)?"v":"")+_(t.source))+"</p>"+"<p>当前　"+_(s(c))+"<br>待用　"+_(s(t.stats))+"</p>"+"<table><thead><tr><th>内容</th><th>当前</th><th>待用</th></tr></thead><tbody>"+h+"</tbody></table>"+l.map(e=>'<p class="warn">'+_(e)+"</p>").join("")+"<p>两份记录分别保存，不合并。切换后随时可以回来。</p>"+(n?"":o("restore","另存一份并核对"))+' <button class="linkbtn" id="vault-cancel">取消</button><div id="vault-report"></div></section>'
}function P(e,t,n){if(!e.timer)return;e.pendingTimer={timer:e.timer,until:t,zone:e.timer.zone||n||Qi(),_t:Date.parse(t)};delete e.timer}
const B=e=>vt.hash([ce.map(t=>Object.keys(e.cols[t]).sort().map(n=>[n,e.cols[t][n]])),e.del,e.drafts]);async function z(e,t){const n=crypto.randomUUID(),a=t.snap
;if(a.cols.meta.timer)delete a.del["meta/pendingTimer"];P(a.cols.meta,t.created,t.zone);yt.validate(a);const s=await B(a);const i=a=>{_e(a,e.m);a.list[n]={label:"恢复自 "+t.created.slice(0,10),
created:Date.now(),backup:t.id,staged:true,imprint:s};a.rev++;return a};if(le==="idb")return Ue(["control","editions"],true,(e,t,s)=>{i(s);We(e,t,n,a);t.put(s,"primary");return{key:n,m:s}})
;return it(e=>{const t=i(e.m);e.other[n]=a;return{key:n,m:t}})}async function J(e,t,n=false){const a=(a,s)=>{_e(a,t);if(!Object.hasOwn(a.list,e)||e===a.active)throw Error(Ee)
;if(n)delete a.list[e];else{const t=Date.now();a.list[a.active].pausedAt=t;if(s.timer)P(s,new Date(a.list[e].pausedAt||t).toISOString());delete a.list[e].staged;delete a.list[e].imprint;a.active=e
;a.epoch++}a.rev++;return a};if(le==="local")return it(t=>{const s=t.m.active;if(!n&&t.other[e].cols.meta.timer)delete t.other[e].del["meta/pendingTimer"];a(t.m,t.other[e].cols.meta);if(!n){
t.other[s]=t.snap;t.snap=t.other[e]}delete t.other[e];return t.m});return Ue(["control",Me(e)],true,async(t,s,i)=>{const r=t.objectStore(Me(e)),o=qe(e,"meta","timer");const c=await Fe(r.get(o)),l={
timer:c};a(i,l);if(n){if(e==="base")r.clear();else r.delete(IDBKeyRange.bound([e],[e,[]]));for(const t of["del","drafts"])s.delete(Ce(e,t))}else if(c){const t=Ce(e,"del"),n=await Fe(s.get(t))
;delete n["meta/pendingTimer"];s.put(n,t);r.delete(o);r.put(l.pendingTimer,qe(e,"meta","pendingTimer"))}s.put(i,"primary");return i})}function F(e){De.marker.list=e.list;const t=v(e)
;r("versions").innerHTML=t?d("本机保留的其他记录",t):""}function U(t,n,a){e={key:t,m:n}
;r("report").innerHTML="<h3>读回核对通过</h3><p>"+_(L(n,t))+" · "+i(yt.stats(a))+" 份文档。正文、编号、删除标记、草稿和关联已核对。</p>"+"<p>切换后，当前这份记录和之后的新增内容都可以分别找回。</p>"+o("switch","确认切换到这份记录")
;if(r("restore"))r("restore").remove();M(r("report"))}function W(){e=null;if(r("result"))r("result").innerHTML=""}function K(){n++;W()}async function Y(a){if(t)return;const s=a.id.slice(6),i=++n
;const o=()=>i===n&&fe==="records";const c=async e=>{if(!o())throw Error("操作已取消");T(e);await N();if(!o())throw Error("操作已取消")};const l=e=>{const t=r(e),n=t.value;t.value="";return n};t=true
;a.disabled=true;try{a.closest(".vault-part")?.append(r("messages"));if(s==="transfer")return await O(o);if(s==="cancel"){W();T("已取消，仍在使用原来的记录。");return}if(s==="end"||s==="restart"){
const{timer:e,until:t}=S.meta.pendingTimer,n=w(),a=Math.round(r("seconds").valueAsNumber*1e3);if(!Number.isSafeInteger(a)||a<0||a>366*864e5)throw Error("请核对实际秒数（最多 366 天）。")
;const i=new Date(Date.parse(e.startISO)+a);if(n&&(+i>Date.parse(t)||+i>Date.now()))throw Error("中断时刻不能晚于备份或当前时间。");const o=ir(e,i).map(e=>({...e,kind:rr(e.row)?"tlShort":"tl"}))
;if(s==="restart"&&e.taskId)Qo(e.taskId);const c=s==="restart"?{...e,startISO:(new Date).toISOString(),zone:Qi()}:undefined;const l=[["meta","pendingTimer"],["meta","timer",c]];if(n)l.push(b(n,i,c))
;await yo(o,l,null,false,()=>{location.hash="tl"},[],n?[[g]]:[]);return}if(s==="create"||s==="read"){const e=s==="create",t=e?l("pass"):"",n=e?l("repeat"):"";const a=r("from").value,i=r("to").value
;if(e&&t!==n)throw Error("两次密码不一致，请重新输入。");if(!e&&(!r("private").checked||a&&i&&a>i))throw Error("请核对日期，并确认导出未加密的私人文字。");await c("正在核对保存中的内容…");const{snap:d,created:u}=await pt(),p=H(new Date(u))
;yt.repairMovedSources(d);await c(e?"正在校验并加密整份记录…":"正在整理所选日期的记录…");const f=e?await vt.pack(d,t,"7.0.0",u):new Blob([yt.readable(d,a,i)],{type:"text/html;charset=utf-8"});if(!o())return
;if(e)r("log").innerHTML=m("pack",u);q(f,"自我观察本_"+(e?"完整备份_":"阅读版_")+p+(e?".stream":".html"));T(e?"已生成备份并发起下载。请找到下载的文件，在下方重新选择并检查。":"已发起阅读版下载，请妥善保管。");return}if(s==="check"){W()
;const t=r("file").files[0],n=l("unlock");await c("正在解密并核对文件结构、编号与关联…");const a=await kt(t,n),s=await pt();if(!o())return;e={local:s,data:a};r("log").innerHTML=m("check",Date.now())
;T("文件可以打开。当前记录没有改变。");r("result").innerHTML=R(s,a);M(r("preview"));return}if(s==="restore"){const{local:t,data:n}=e;await c("正在写入独立副本。当前记录仍可使用…");const{key:a,m:s}=await z(t,n);if(!o())return;F(s)
;await c("正在重新读取并逐份比对…");const i=await pt(a);if(!o())return;_e(i.m,s);if(!at(i.snap,n.snap))throw Error("新副本与原文件不一致，请保留原文件。");yt.validate(i.snap);T("核对完成，等待你确认。");U(a,s,i.snap);return}
if(a.dataset.version){W();const e=a.dataset.version;await c("正在核对保留的记录…");const t=await pt(),n=await pt(e);if(!o())return;_e(n.m,t.m);yt.validate(n.snap);const s=n.m.list[e]
;if(s.staged&&await B(n.snap)!==s.imprint)throw Error("副本与文件不一致。请重新选择原文件。");if(!o())return;r("result").innerHTML=R(t,{snap:n.snap,stats:yt.stats(n.snap),created:s.changed||s.created},true)
;U(e,n.m,n.snap);return}if(a.dataset.discard){W();const e=a.dataset.discard,{m:t}=await pt();if(!o()||!confirm("永久移除「"+L(t,e)+"」？其中独有的记录将无法找回。正在使用的记录不变。"))return;const n=await J(e,t,true);if(o()){
r("active").after(r("messages"));F(n);T("已移除所选副本。")}return}if(s==="switch"){const{key:t,m:n}=e;await c("正在确认其他页面没有新增内容…");await Be();if(!o()||De.pending.size||De.errors.size)throw Error(Ee)
;await J(t,n);try{y.setItem("stream20-switch",V())}catch{}location.replace(location.href.split("#")[0]+"#records");location.reload()}}catch(e){if(o()){
const t=e.name==="QuotaExceededError"?"空间不足，请保留备份并腾出空间。":e.name==="AbortError"?"写入中止，请重试。":e.message;T((t||"操作没有完成，请重试。")+" 当前记录未被替换。",true);if(s==="restore"||s==="switch")W()}}finally{
a.disabled=false;t=false}}document.addEventListener("click",e=>{const t=e.target.closest(".vault button");if(t){e.preventDefault();Y(t)}});document.addEventListener("change",e=>{
if(e.target===r("file")){K();T("文件已选择，输入密码即可核对。")}});window.addEventListener("storage",e=>{if(e.key===h("stream20-switch")){De.notice="其他页面已切换记录，请刷新本页。";re(De.notice)}});return{view:C,leave:K,
pendingPause:w,receive:j}})();const wt=e=>{let t="";for(let n=0;n<e.length;n+=32768)t+=String.fromCharCode(...e.subarray(n,n+32768));return btoa(t)}
;const bt=e=>Uint8Array.from(atob(e.replace(/\s/g,"")),e=>e.charCodeAt(0));async function kt(e,t){if(!e||e.size>vt.max||!e.size)throw Error("请选择完整的记录文件，最大 64 MiB。");const n=await e.slice(0,128).text()
;if(!n.trimStart().startsWith("{"))return vt.open(e,t);const a=()=>{throw Error("无法识别这份旧版文件，请保留原件。")};const s=(e,t)=>$e(e)&&Object.keys(e).every(e=>t.includes(e));let i;try{
i=JSON.parse(await e.text())}catch{a()}let r,o={},c,l;if(i?.cipher!==undefined||i?.kdf!==undefined){
if(!s(i,["app","v","kdf","cipher","salt","iv","data"])||i.app!=="自我观察本"||i.v!==1||i.kdf!=="PBKDF2-SHA256-200000"||i.cipher!=="AES-256-GCM")a()
;if(!globalThis.crypto?.subtle||!t)throw Error("请用支持加密的浏览器打开，输入原 GitHub 同步密码。");try{const e=bt(i.salt),n=bt(i.iv);if(e.length!==16||n.length!==12)a()
;const s=await crypto.subtle.importKey("raw",(new TextEncoder).encode(t),"PBKDF2",false,["deriveKey"]);const r=await crypto.subtle.deriveKey({name:"PBKDF2",salt:e,iterations:2e5,hash:"SHA-256"},s,{
name:"AES-GCM",length:256},false,["decrypt"]);const o=await crypto.subtle.decrypt({name:"AES-GCM",iv:n},r,bt(i.data));i=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(o))}catch{
throw Error("旧版同步密码不匹配或文件已损坏。")}if(!s(i,["cols","del","at"]))a();r=i.cols;o=i.del??{};c=i.at;l="旧版 GitHub 加密文件"}else{if(i?.app!=="自我观察本"||!s(i,["app","exportedAt",...ce]))a();r=i;c=i.exportedAt
;l="旧版明文 JSON（不含独立草稿和删除标记）"}if(!$e(r)||!ce.every(e=>$e(r[e]))||!c||!Number.isFinite(new Date(c).getTime()))a();const d=Ge(r,o);const u=Object.values(d.cols.hyps),p=d.cols.meta
;let f=u.reduce((e,t)=>Math.max(e,t.no||0),0);if(u.length&&!p.counters)p.counters={hypSeq:f};if(u.length&&(!Number.isSafeInteger(p.counters.hypSeq)||p.counters.hypSeq<f))a()
;for(const e of u)if(e.no==null){if(e.parent||e.child||e.status==="revised")throw Error("此文件仍有未整理的旧假设，请先在原版打开，确认迁移完成后再次导出。");e.no=++p.counters.hypSeq}yt.validate(d);const m=await vt.hash(d);return{
snap:d,id:m.slice(0,32),digest:m,stats:yt.stats(d),source:l,created:new Date(c).toISOString(),zone:"旧版未记录时区"}}const xt=(()=>{const e="zwgcb-data-v20.stream",t="zwgcb-data.json",n="guest-sync-v20"
;const a="未启用。访客可将当前这份记录加密后同步到自己的 GitHub 私有仓库。";let s=null,i=false,r=false,o="",l=false,d=null,u=null,p=false,f=null;const h=()=>!c&&le==="idb"&&de&&globalThis.crypto?.subtle;function v(){
if(!navigator.onLine)return"离线 · 本机保存";if(!s||c)return"本机保存";if(s.edition!==De.active)return"同步暂停";return r?"同步中…":l?"同步暂停":p?"等待同步":s.at?"已同步 "+F(new Date(s.at)):"本机保存"}
const g=(e,t)=>'<button type="button" class="btn ghost sm" data-github="'+e+'"'+(r?" disabled":"")+">"+t+"</button>";function w(){if(c)return"";const e=s||f
;let t='<p class="fine">'+(s?"已选择 "+_(s.repo)+"。只同步开启时的这份访客记录，包含未提交的草稿。":f?"原同步设置仍在，此版本不会自动改写旧文件。可取回旧文件或开启独立新版同步。":a)+"</p>"
;if(s?.edition&&s.edition!==De.active)t+='<p class="warn">当前已切换到另一份记录，同步已暂停。切回原来的记录后可以继续。</p>';if(!h())t+='<p class="fine">需要支持加密和主数据库的浏览器。仍可使用本机备份。</p>';else if(i){
t+='<label class="f">私有仓库<input id="gh-repo" autocomplete="off" value="'+_(e?.repo||"")+'" placeholder="所属用户/仓库名"></label>'+'<label class="f">仅授予这个仓库的内容读写权限<input type="password" id="gh-token" autocomplete="off" placeholder="'+(e?"留空沿用已存密钥":"访问密钥")+'"></label>'+'<label class="f">同步密码，至少 8 位<input type="password" id="gh-pass" autocomplete="new-password" placeholder="'+(e?"留空沿用原密码":"请单独保管")+'"></label>'+'<p class="fine">只有你知道同步密码。设备会保存加密后的连接设置以便重开后继续。此功能不能防止能使用当前浏览器的人访问记录。新版使用独立文件，不会覆盖旧版。</p>'+g("setup","连接并开启同步")+g("old","检查旧版同步文件")+g("cancel","取消")
}else{if(s)t+=g("run","立即同步")+g("open","查看云端记录");if(e)t+=g("old","检查旧版同步文件");t+=g("edit",e?"修改同步设置":"设置同步");if(s)t+=g("off","停止新版同步")}
if(d)t+='<p class="warn">云端与本机内容不同，已停止自动覆盖。可先核对云端文件，恢复为独立副本，原来的记录仍保留。</p>'+g("inspect","核对云端文件")+g("keep","确认使用本机这一份")
;return'<section class="card" id="guest-sync"><h2 class="stage">访客同步</h2><p class="fine">'+_(v())+"</p>"+t+'<p id="gh-state" class="'+(l?"warn":"fine")+'" role="status">'+_(o)+"</p></section>"}
function b(){const e=document.getElementById("guest-sync");if(e)e.outerHTML=w();Nt()}function k(e){throw Error(e)}const x=()=>{m();if(!h())k("当前记录未启用访客同步。")};async function I(){
return Ue("control",false,async(e,t,a)=>{_e(a);return Fe(t.get(n))})}async function E(e,t){x();let a;if(e){const t=await crypto.subtle.generateKey({name:"AES-GCM",length:256
},false,["encrypt","decrypt"]);const n=crypto.getRandomValues(new Uint8Array(12));const s=await crypto.subtle.encrypt({name:"AES-GCM",iv:n},t,(new TextEncoder).encode(JSON.stringify(e)));a={key:t,
iv:n,bytes:s,id:crypto.randomUUID()}}const i=await Ue("control",true,async(e,t,i)=>{_e(i);const r=await Fe(t.get(n));if(r?.id!==s?.setting)k("其他页面已变更同步设置，请刷新。");if(a)t.put(a,n);else t.delete(n)
;return i.rev});s=e?{...e,setting:a.id}:null;if(s&&t!==i)queueMicrotask(()=>N(1e3))}function D(e){if(!/^[a-z0-9_-]+\/[a-z0-9_.-]+$/i.test(e.repo)||/\/\.{1,2}$/.test(e.repo))k("请按「用户/仓库」填写仓库名。")
;if(!e.token||!e.pass)k("请填写访问密钥和同步密码。")}async function O(e,t,n=false,a=null){x();D(e);const s=await fetch("https://api.github.com/repos/"+e.repo+t,{headers:{Authorization:"Bearer "+e.token,
Accept:n?"application/vnd.github.raw+json":"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28",...a?{"Content-Type":"application/json"}:{}},method:a?"PUT":"GET",
body:a?JSON.stringify(a):undefined,redirect:"error",credentials:"omit",cache:"no-store",signal:AbortSignal.timeout(6e4)});x();if(t&&!a&&s.status===404)return null
;if([409,422].includes(s.status))k("云端文件已经变化，请再次检查。");if(!s.ok)k("无法连接私有仓库，请核对访问密钥、仓库名和读写权限。");return n?s.blob():s.json()}async function j(e,t){const n=await O(e,"");if(n.private!==true)k("只能使用私有仓库。")
;const a="/contents/"+t,s=await O(e,a);if(!s)return null;if(s.type!=="file"||!s.sha||s.size>vt.max)k("云端文件结构或大小不受支持。")
;const i=s.encoding==="base64"&&s.content?new Blob([bt(s.content)]):await O(e,a,true);if(!i||i.size!==s.size)k("云端文件下载不完整。");return{sha:s.sha,file:new File([i],t,{type:"application/octet-stream"})}}
async function C(e){if(!e)k("仓库中未找到这份文件。");location.hash="records";for(let t=0;t<60;t++){const t=document.getElementById("vault-file");if(t){const n=new DataTransfer;n.items.add(e);t.files=n.files
;t.dispatchEvent(new Event("change",{bubbles:true}));t.scrollIntoView({block:"center"});document.getElementById("vault-unlock")?.focus();return}await new Promise(e=>setTimeout(e,30))}
k("请重新打开「我的记录」检查文件。")}const q=()=>{const e=e=>document.getElementById("gh-"+e)?.value||"",t=s||f;const n=i?e("repo").trim():t?.repo||"";const a=n===t?.repo;const r={repo:n,
token:e("token").trim()||(a?t.token:""),pass:e("pass")||(a?t.pass:""),edition:De.active};D(r);return r};async function M(t,n){if(!t||t.edition!==De.active)k("切回原先的记录再同步。")
;if(t.pass.length<8)k("新版同步密码至少 8 位。可先检查旧文件，再设置新密码。");const a=await pt(),r=a.snap;yt.repairMovedSources(r);const c=await vt.hash(r),l=await j(t,e);if((l?.sha||null)!==(t.sha||null)){
if(!l)k("云端文件已移除，请重新设置后再上传。");const e=await vt.open(l.file,t.pass);if(e.digest!==c&&n!==l.sha){d={...l,cfg:t};i=false;k("检测到不同的云端记录，请先核对。")}if(e.digest===c){i=false;d=null;await E({...t,sha:l.sha,
digest:c,at:Date.now()},a.m.rev);o="两份记录一致。";return}}if(!n&&l?.sha===t.sha&&c===t.digest){o="记录已同步。";return}if(n&&l?.sha!==n)k("云端记录已变化，请重新核对。");const u=await vt.pack(r,t.pass,undefined,a.created)
;const p={message:"更新加密记录",content:wt(new Uint8Array(await u.arrayBuffer()))};if(l)p.sha=l.sha;const f=await I();if(f?.id!==s?.setting)k("同步设置有变化，请刷新后重试。");const m=await O(t,"/contents/"+e,false,p)
;if(!m?.content?.sha)k("云端尚未确认写入，请重新检查。");i=false;d=null;await E({...t,sha:m.content.sha,digest:c,at:Date.now()},a.m.rev);o="这份记录已加密同步。"}async function T(n){if(r)return;if(n==="cancel"||n==="edit"){
i=n==="edit";o="";l=false;d=null;b();if(!i)N(1e3);return}if(n==="keep"&&(!d||!confirm("将用当前这份记录替换云端最新版。请先核对并另存云端文件。确定继续？")))return;if(n==="off"&&!confirm("停止新版自动同步并移除本机新版连接设置？原记录和仓库文件都保留。"))return
;if(["setup","run","off","keep"].includes(n)){clearTimeout(u);p=false}r=true;l=false;o="正在检查…";Nt();if(document.getElementById("gh-state"))document.getElementById("gh-state").textContent=o;try{x()
;const a=async()=>{const a=await I();if(a?.id!==s?.setting){clearTimeout(u);p=false;s=null;d=null;k("另一页面已修改同步设置。本页已停止连接，请刷新。")}if(n==="off"){await E(null);clearTimeout(u);d=null;o="已停止新版同步。";return}
if(n==="inspect")return C(d?.file);if(n==="old"||n==="open"){const a=n==="open"?s:!i&&f?f:q();const r=await j(a,n==="open"?e:t);await C(r?.file);o="请在「我的记录」输入同步密码，核对文件。";return}
const r=n==="setup"?q():n==="keep"?d?.cfg:s;if(n==="setup"&&s&&r.repo===s.repo&&r.edition===s.edition&&r.pass!==s.pass){const t=await j(s,e);if(!t||t.sha!==s.sha)k("云端文件有变化，请先核对。")
;await vt.open(t.file,s.pass);r.sha=s.sha}await M(r,n==="keep"?d?.sha:null)};if(navigator.locks)await navigator.locks.request("zwgcb-v20-guest-sync",a);else await a()}catch(e){l=true
;o=e.name==="Error"?e.message:"同步暂未完成，请检查网络、仓库权限和本机存储。"}finally{r=false;b()}}function N(e=4e3){if(!s||c||i||d||s.edition!==De.active)return;p=true;clearTimeout(u);Nt();u=setTimeout(()=>{
if(!s||i||d||!navigator.onLine)return;if(r)return N(1e3);p=false;void T("run")},e)}async function L(){if(!h())return;try{const e=JSON.parse(y.getItem("zwgcb-sync")||"null")
;if(e?.repo&&e?.token&&e?.pass)f=e}catch{}try{const e=await I();if(e){const t=await crypto.subtle.decrypt({name:"AES-GCM",iv:e.iv},e.key,e.bytes);s={...JSON.parse((new TextDecoder).decode(t)),
setting:e.id};D(s);N(1500)}}catch{l=true;o="本机同步设置暂时无法读取。原记录仍在。"}if(!i)b()}document.addEventListener("click",e=>{const t=e.target.closest?.("[data-github]");if(t){e.preventDefault()
;void T(t.dataset.github)}});addEventListener("online",()=>N(900));addEventListener("hashchange",()=>{if(i&&location.hash.split("?")[0]!=="#settings"){i=false;N(1e3)}})
;document.addEventListener("visibilitychange",()=>{if(!document.hidden)N(900)});function R(){if(c)return"";if(d)return"云端与本机内容不同，已暂停覆盖。请核对两份记录。"
;if(s&&s.edition!==De.active)return"已切换记录，同步暂停。切回原记录后可继续。";return l&&navigator.onLine?"同步暂停。"+o:""}return{card:w,label:v,start:L,schedule:N,issue:R}})();const St=()=>xt.card();const It=()=>xt.start()
;function Et(e,t,n){return Tr([[e,t,n]]).catch(e=>{re(e.message===Ee?Ee:"本机写入失败，请检查存储空间。");throw e})}function Dt(e,t){return Et(e,t,undefined)}let Ot=false;function At(){if(Ot)return;Ot=true
;Promise.resolve().then(()=>{Ot=false;refresh()})}let jt=JSON.parse(JSON.stringify(ve));function Ct(){try{lt.setItem(N,JSON.stringify(ve));jt=Y(ve);return true}catch{return false}}function qt(){Ct()}
async function Mt(e){const{type:t,id:n}=e;Ld.forget(e);for(const e of t==="event"?["event:"+n]:t==="day"?["min:"+n.slice(0,10),"evening:"+n.slice(0,10)]:[]){delete ve[e];delete jt[e]}return true}
function Tt(e){try{y.setItem("stream20-source-change",JSON.stringify({nonce:V(),removed:e,epoch:De.epoch}))}catch{}}window.addEventListener("storage",e=>{
if(e.key!==h("stream20-source-change")||!e.newValue)return;let t;try{const n=JSON.parse(e.newValue);if(n.epoch!==De.epoch)return;t=n.removed}catch{return}if(!t||!de||!Ua(t))return
;const{type:n,id:a}=t,s=n==="day"?a.slice(0,10):a;const i=n==="event"?["event"]:n==="day"?["min","evening"]:[];if(n==="event")delete S.events[a];if(n==="hyp"){delete S.hyps[a]
;if(ye.hypOpen?.id===a)ye.hypOpen=null}if(n==="day")S.days[s].evening=null;for(const e of i){delete ve[e+":"+s];delete jt[e+":"+s]}if(he?.key===s&&i.includes(he.type))he=null;Ld.forget(t);render()})
;function refresh(){if(fe==="records"&&L("#vault-active"))return;Nt();if(fe==="memo"&&Ao.doc&&L("#memo-text"))return;if(!he||!he.dirty){if(fe!=="hyps"||!ye.hypOpen&&!ye.hypNew)render()}}function Nt(){
const e=L("#save-warning"),t=xt.issue();const n=De.errors.size>0||De.writeError;const a=De.writeError===Ee||De.errors.size&&De.inputConflict
;const s=n?a?"其他页面已更新。请先复制未保存的输入，再刷新核对。":"本机写入失败。请保留页面，检查存储空间后重试。":t;const i=e.querySelector("span");if(i.textContent!==s)i.textContent=s;e.hidden=!s;const r=e.querySelector("button")
;const o=De.errors.size||Ao.dirty;r.hidden=!n;r.textContent=o?"重试保存":"查看处理方法";r.onclick=()=>{if(!o){i.textContent=a?"请保留当前页面，先复制输入到安全位置，再刷新核对最新版本。":"请保留当前页面，腾出设备空间并允许网站存储，再用原保存按钮重试。不要清除网站数据。";return}
for(const e of De.errors)if(je.includes(e))ct(e,De.inputs[e]);if(Ao.dirty)void Ho().catch(e=>re(e.message))};const c=e.querySelector("a");c.hidden=!!n||!t
;c.onclick=()=>requestAnimationFrame(()=>L("#guest-sync")?.scrollIntoView({block:"center"}))}function Lt(e,t){
const n=/\.docx$/.test(e)?"application/vnd.openxmlformats-officedocument.wordprocessingml.document":"application/json";const a=t instanceof Blob?t:new Blob([t],{type:n});const s=()=>{
const t=URL.createObjectURL(a),n=document.createElement("a");n.href=t;n.download=e;document.body.appendChild(n);n.click();setTimeout(()=>{URL.revokeObjectURL(t);n.remove()},4e3);return{status:"saved"}
};let i=null;try{i=new File([a],e,{type:n})}catch(e){}const r=!!(window.matchMedia&&window.matchMedia("(pointer: coarse)").matches);let o=false;if(r&&i&&navigator.share&&navigator.canShare){try{
o=navigator.canShare({files:[i]})}catch(e){}}if(o){return navigator.share({files:[i],title:e}).then(()=>({status:"saved"}),e=>{if(e&&e.name==="AbortError")throw{code:"declined"};return s()})}
return Promise.resolve(s())}async function _t(){ge={save:({filename:e,data:t})=>Lt(e,t)};await rt();if(!de)return;if(!gt.receive())void It();if(au&&location.hash===iu&&!kd){
history.pushState(null,"",au);Dd(au,iu)}try{if(sessionStorage.getItem("zwgcb-updated")){sessionStorage.removeItem("zwgcb-updated");re("已更新到 "+M+"。")}}catch{}}function Rt(e,t){if(e>t)return"future"
;const n=S.days[e],a=Ut(e).length+Kt(e).length;if(!n)return a?"part":"none";if(n.evening)return n.evening.mode==="std"?"std":"min";if(n.skip)return"skip"
;if(n.preds&&n.preds.length||n.caps&&n.caps.length||a)return"part";return"none"}function Ht(){let e=null;for(const t in S.days){const n=S.days[t]
;if(n.preds&&n.preds.some(e=>e.src!=="eve")||n.caps&&n.caps.length||n.evening||n.skip){if(!e||t<e)e=t}}return e}const Pt=(e,t)=>(e.ev||[]).filter(e=>e.kind===t).length;function Bt(e){
const t=z(e,6),n=B();const a={ws:e,we:t,days:[],misses:[],surprises:[],skips:{},emos:{},tags:{},capN:0,intSum:0,intN:0,preds:0,late:0,rec:0,newHyps:[],sup:0,con:0,revised:[],newInfo:0,heavy:0}
;for(let t=0;t<7;t++){const s=z(e,t),i=Rt(s,n),r=S.days[s];a.days.push({k:s,st:i});if(i==="std"||i==="min")a.rec++;if(!r)continue;(r.preds||[]).forEach(e=>{if(s>n)return;a.preds++
;if(e.src==="late")a.late++;if(e.result==="miss"||e.result==="half")a.misses.push(Object.assign({k:s},e))});(r.caps||[]).forEach(e=>{a.capN++;(e.emos||[]).forEach(e=>{a.emos[e]=(a.emos[e]||0)+1})
;if(e.inten){a.intSum+=e.inten;a.intN++}(e.tags||[]).forEach(e=>{a.tags[e]=(a.tags[e]||0)+1})});if(r.skip)a.skips[r.skip.reason]=(a.skips[r.skip.reason]||0)+1
;if(r.evening&&r.evening.surprise)a.surprises.push({k:s,text:r.evening.surprise});if(r.evening&&r.evening.after==="heavy")a.heavy++}Object.values(S.hyps).forEach(n=>{
if(n.created>=e&&n.created<=t)a.newHyps.push(n);(n.ev||[]).forEach(n=>{if(n.date>=e&&n.date<=t){if(n.kind==="sup")a.sup++;else a.con++}});(n.history||[]).forEach(s=>{
if(s.to>=e&&s.to<=t)a.revised.push(n)})});a.evs=Object.values(S.events).filter(n=>n.date>=e&&n.date<=t).sort((e,t)=>e.date.localeCompare(t.date))
;a.arcs=Object.values(S.archives||{}).filter(n=>n.date>=e&&n.date<=t).sort((e,t)=>e.date.localeCompare(t.date));a.evs.forEach(e=>{if(e.gap)a.surprises.push({k:e.date,
text:(e.title?e.title+"：":"")+e.gap,label:"单件复盘 · 事后回想的预期"})});a.newInfo=a.misses.length+a.surprises.length+(a.tags["不像自己"]||0)+a.con+a.revised.length;return a}function zt(){let e=null
;Object.values(S.hyps).forEach(t=>{if(t.revisedOn&&(!e||t.revisedOn>e))e=t.revisedOn});return e}function Jt(){const e=B()
;const t=Object.values(S.days).filter(t=>t.evening&&t.evening.after&&t.date>=z(e,-6)).sort((e,t)=>t.date.localeCompare(e.date)).slice(0,3);return t.length===3&&t.every(e=>e.evening.after==="heavy")}
const Ft=()=>Object.values(S.hyps).filter(e=>e.status!=="revised").sort((e,t)=>(t.updated||"").localeCompare(e.updated||""))
;const Ut=e=>Object.values(S.events||{}).filter(t=>t.date===e).sort((e,t)=>(e.created||"").localeCompare(t.created||""));const Wt=(e,t)=>Object.values(S.events||{}).find(n=>n.capRef===e+"|"+t)
;const Kt=e=>Object.values(S.archives||{}).filter(t=>t.date===e).sort((e,t)=>String(e.imported||"").localeCompare(String(t.imported||"")))
;const Vt=()=>Array.from(new Set(Object.keys(S.days).concat(Object.values(S.events||{}).map(e=>e.date),Object.values(S.archives||{}).map(e=>e.date))));function Yt(e){if(!e)return null
;const t=e.split("|"),n=S.days[t[0]],a=n&&(n.caps||[]).find(e=>e.id===t[1]);return a?{k:t[0],c:a}:null}function $t(e,t,n){const a=Yt(t+"|"+n);if(!a)return;const s=a.c;e.capRef=t+"|"+n;e.date=t
;if(!e.title)e.title=(s.fact||s.quote||"").slice(0,40);if(!e.facts)e.facts=[s.fact,s.did&&"我做了："+s.did,s.wanted&&"想做没做："+s.wanted].filter(Boolean).join("\n");if(!e.quote)e.quote=s.quote||""
;if(!(e.emos||[]).length)e.emos=(s.emos||[]).slice();if(!e.inten)e.inten=s.inten||0;if(!(e.body||[]).length)e.body=(s.body||[]).slice();if(!e.care)e.care=s.care||""}const Gt=e=>e&&e.no?"H"+e.no:"H?"
;function Xt(e){let t=0;Object.values(e||{}).forEach(e=>{if(e&&e.no>t)t=e.no});return t}const Qt=()=>S.meta&&S.meta.counters&&S.meta.counters.hypSeq||0;const Zt=()=>Math.max(Qt(),Xt(S.hyps))+1
;function en(e){return{id:V(),no:e.no||Zt(),text:e.text||Z(e.sit,e.rea),sit:e.sit||null,rea:e.rea||null,created:e.date||B(),updated:(new Date).toISOString(),status:"test",ev:e.ev||[],history:[],
revisedOn:null,origin:e.origin||"app",...e.src?{src:e.src}:{},verBy:null}}function tn(e,t){e.history=(e.history||[]).concat([{text:ee(e),sit:e.sit||null,rea:e.rea||null,ev:e.ev||[],
from:e.revisedOn||e.created,to:t,by:e.verBy||null,prevRevisedOn:e.revisedOn||null}])}function nn(e){const t={sup:0,con:0,supW:0,conW:0};(e||[]).forEach(e=>{if(e.kind==="con"){t.con++
;if(e.str==="weak")t.conW++}else{t.sup++;if(e.str==="weak")t.supW++}});return t}function an(e){if(typeof e.src==="string"&&e.src.startsWith("review:")&&!e.note)return Ua({type:"day",id:e.src.slice(7)
})?.raw?.q1||"";return e.note||""}
const sn=e=>'<li class="'+(e.kind==="con"?"c":"")+'"><span class="mono">'+(e.date?W(e.date):"")+"</span> "+(e.kind==="con"?"反例":"支持")+'<span class="strg '+(e.str==="weak"?"weak":"strong")+'">'+(e.str==="weak"?"弱":"强")+"</span>"+_(an(e))+od("ev",e)+"</li>"
;const rn=()=>'<div class="f"><div class="lab">证据强度</div>'+Qa("D.str",[["strong","强 · 当时记下或预测过"],["weak","弱 · 事后回想"]])+"</div>";let on=false;async function cn(){if(on||!de)return;on=true
;const e=Y(S.hyps)||{},t={},n=new Set;Object.values(e).forEach(a=>{if(a.status==="revised"||!a.parent||!e[a.parent])return;const s=[];let i=e[a.parent],r=0;while(i&&r++<50){s.unshift({text:ee(i),
sit:i.sit||null,rea:i.rea||null,ev:i.ev||[],from:i.created,to:i.revisedOn||a.created,by:null,prevRevisedOn:null});n.add(i.id);i=i.parent?e[i.parent]:null}
a.history=s.concat(Array.isArray(a.history)?a.history:[]);a.revisedOn=a.revisedOn||a.created;a.parent=null;t[a.id]=a});Object.values(e).forEach(e=>{if(e.status==="revised"&&!n.has(e.id)){
e.status="test";e.child=null;t[e.id]=e}});n.forEach(n=>{delete e[n];delete t[n]});let a=Math.max(Qt(),Xt(e));const s=new Set
;Object.values(e).sort((e,t)=>String(e.created||"").localeCompare(String(t.created||""))||String(e.id).localeCompare(String(t.id))).forEach(e=>{if(!e.text){e.text=Z(e.sit,e.rea);t[e.id]=e}
if(!Array.isArray(e.history)){e.history=[];t[e.id]=e}if(!e.no||s.has(e.no)){e.no=++a;t[e.id]=e}s.add(e.no)});const i=Object.keys(t);if(!i.length&&!n.size&&a<=Qt())return;try{
const e=i.map(e=>["hyps",e,t[e]]).concat(Array.from(n,e=>["hyps",e]));if(a>Qt())e.push(["meta","counters",{...S.meta.counters,hypSeq:a}]);await Tr(e)}catch(e){on=false
;De.notice="旧假设未能整理，原记录已保留。刷新后会重试。";re(De.notice)}refresh()}function ln(e,t,n){const a="cap:"+e+"|"+t.id,s=new Set([n&&n.hyp,t.hyp].filter(Boolean)),i=[];s.forEach(n=>{if(!S.hyps[n])return
;const s=Y(S.hyps[n]),r=JSON.stringify(s.ev||[]);const o=(s.ev||[]).find(e=>e.src===a);s.ev=(s.ev||[]).filter(e=>e.src!==a);if(t.hyp===n)s.ev.push({date:e,kind:t.hypKind==="con"?"con":"sup",
note:t.fact||t.quote||"随手记",str:o&&o.str==="weak"?"weak":"strong",src:a});if(JSON.stringify(s.ev)!==r){s.updated=(new Date).toISOString();i.push(["hyps",n,s])}});return i}function dn(e){
if(!e||typeof e.src!=="string"||!e.src.startsWith("cap:"))return null;const t=e.src.slice(4),n=t.indexOf("|");if(n<0)return null;const a=t.slice(0,n),s=t.slice(n+1),i=S.days[a]
;const r=i&&(i.caps||[]).find(e=>e.id===s);return r?{k:a,id:s,cap:r}:null}function un(e){if(dn(e))return"这条来自一条随手记。以后再改那条随手记，这里会按它重新生成（强弱会保留）。"
;if(e&&typeof e.src==="string"&&e.src.startsWith("arc:"))return"这条来自导入的复盘存档。撤回或替换那份存档时，它会被一起撤回。";return""}function pn(e){const t=ye.hypOpen||{},n=e.ev||[],a=B()
;let s='<div class="inline"><div class="lab">全部证据 · '+n.length+' 条（新的在上）</div><ul class="evs evedit">';n.map((e,t)=>[e,t]).reverse().forEach(([e,n])=>{if(t.ei===n){
const n=t.draft||{},i=(e,t)=>'<div class="seg">'+t.map(t=>'<button type="button" class="'+(n[e]===t[0]?"on":"")+'" data-act="evPick" data-f="'+e+'" data-v="'+t[0]+'" aria-pressed="'+(n[e]===t[0])+'">'+t[1]+"</button>").join("")+"</div>"
;s+='<li class="evform"><div class="f"><label for="ex-date">日期</label><input type="date" id="ex-date" value="'+_(n.date||"")+'" max="'+(e.date&&e.date>a?e.date:a)+'"></div>'+i("kind",[["sup","支持"],["con","反例"]])+i("str",[["strong","强 · 当时记下或预测过"],["weak","弱 · 事后回想"]])+'<input type="text" id="ex-note" value="'+_(n.note||"")+'" placeholder="一句话事实，回看时知道指哪件事">'+(un(e)?'<p class="fine" style="margin:0">'+un(e)+"</p>":"")+'<div class="row"><button type="button" class="btn sm" data-act="evSave">保存</button><button type="button" class="btn ghost sm" data-act="evCancel">算了</button></div></li>'
}else if(t.del===n){
s+='<li class="evform">'+sn(e).replace(/^<li[^>]*>|<\/li>$/g,"")+'<p class="muted" style="margin:0">删掉这条证据？删了找不回来。'+(dn(e)?"那条随手记会留着，只是不再算作这条假设的证据。":"")+"</p>"+'<div class="row"><button type="button" class="btn sm red" data-act="evDel">删除</button><button type="button" class="btn ghost sm" data-act="evCancel">算了</button></div></li>'
}else{
s+='<li class="'+(e.kind==="con"?"c":"")+'"><span class="evt">'+sn(e).replace(/^<li[^>]*>|<\/li>$/g,"")+(an(e)?"":'<span class="fine">（没写说明）</span>')+"</span>"+'<span class="evb"><button type="button" class="linkbtn" data-act="evEdit" data-i="'+n+'">改</button><button type="button" class="linkbtn" data-act="evDelAsk" data-i="'+n+'">删</button></span></li>'
}});return s+'</ul><div class="row"><button type="button" class="btn ghost sm" data-act="hypClose">完成</button></div></div>'}function fn(){const e=ye.hypOpen;if(!e||!e.draft)return
;const t=L("#ex-date"),n=L("#ex-note");if(t)e.draft.date=t.value;if(n)e.draft.note=n.value}function mn(e){const t=ye.hypOpen,n=t&&Y(S.hyps[t.id]),a=n&&(n.ev||[])[e];if(!a||JSON.stringify(a)!==t.fp){
re("这条证据刚被更新。请先复制输入，再重新选择证据。");return null}return{o:t,h:n,cur:a}}const hn=e=>JSON.stringify([e?.reviewRevision,e?._t,e?.updated,e?.ev?.length,e?.history?.length]);function yn(){const e=ye.hypOpen
;if(e&&e.act!=="del")e.editVersion??=hn(S.hyps[e.id]);const t=e&&e.act!=="del"&&(e.note||e.text!=null||e.draft)?{...e,del:null}:null;const n=ye.hypNew||null;if(t||n)ct("stream20-inputs",Y({hypOpen:t,
hypNew:n}));else if(De.inputs["stream20-inputs"])ct("stream20-inputs",undefined)}function vn(e){const t=ye.hypOpen
;if(ye.hypNew&&["hn-sit","hn-rea","hn-ev"].includes(e.id))ye.hypNew[e.id.slice(3)]=e.value;if(!t)return
;if(e.id==="hx-note")t.note=e.value;else if(e.id==="hx-text")t.text=e.value;else if(e.id==="ex-date"||e.id==="ex-note")fn()}function gn(){const e=ye.hypOpen
;if(!e||!(e.note||e.text!=null||e.ei!=null||e.str==="weak"))return false;ye.hypFilter="all";render();const t=L("#ex-note")||L("#hx-text")||L("#hx-note");t?.scrollIntoView({block:"center"})
;re("请先保存正在写的内容，或点「算了」放弃。");return true}async function wn(e,t,n){if(ye.hypSaving||!Bd())return;const a=ye.hypOpen
;if(a?.editVersion&&e.some(([e,t])=>e==="hyps"&&t===a.id)&&a.editVersion!==hn(S.hyps[a.id])){re("这份草稿对应的假设已经变化。请先复制文字，取消草稿后重新核对。");return}ye.hypSaving=true;L("#workspace").inert=true;try{await Tr(e)
}catch(e){const t=/另一个页面|记录已改变/.test(e.message);re(t?"另一个页面已改动记录，请先复制输入，再刷新核对。":"本机保存失败，输入仍在，请重试。");return}finally{ye.hypSaving=false;L("#workspace").inert=false}await t()
;if(ye.hypOpen===a&&a)delete a.editVersion;yn();if(fe==="hyps")render();if(n)re(n)}function bn(){
return'<a class="card journal-link" href="#records"><strong>我的记录</strong><span>备份与恢复</span><b>›</b></a>'}function kn(e,t){let n=0,a=false,s=false;for(let i=t;i<e.length;i++){const t=e[i];if(a){
if(s)s=false;else if(t==="\\")s=true;else if(t==='"')a=false;continue}if(t==='"')a=true;else if(t==="{")n++;else if(t==="}"){n--;if(n===0)return i}}return-1}function xn(e,t){
const n=String(e&&e.message||""),a=/position (\d+)/.exec(n),s=/line (\d+) column (\d+)/.exec(n);let i="",r="";if(a){const e=+a[1],n=t.slice(0,e)
;i="第 "+n.split("\n").length+" 行第 "+(e-n.lastIndexOf("\n"))+" 个字符附近";r="：…"+t.slice(Math.max(0,e-12),e+12).replace(/\s+/g," ")+"…"}else if(s)i="第 "+s[1]+" 行第 "+s[2]+" 个字符附近"
;const o=[],c=e=>"JSON 的第 "+t.slice(0,e).split("\n").length+" 行";const l=t.search(/[“”]/),d=t.search(/,\s*[}\]]/);if(l!==-1)o.push(c(l)+'有中文引号“”，JSON 的引号必须是英文的 "');if(d!==-1)o.push(c(d)+"有一项后面多了逗号")
;return"JSON 写法有错"+(i?"，在"+i:"")+r+"。"+(o.length?"可能的原因："+o.join("；")+"。":"可能复制时少了一部分，或者内容被改动过。")}function Sn(e){const t=String(e||"").replace(/^﻿/,"");if(!t.trim())return{error:"还没粘贴内容。"}
;const n=t.search(/"format"\s*:/);if(n===-1){if(t.indexOf("{")===-1)return{error:"粘贴的内容里没有找到 JSON。存档是一段以 { 开头、以 } 结尾的内容。"};return{error:'找到了花括号，但里面没有 "format" 字段，不像是 '+C+" 存档。确认复制的是 Claude 最后给的那段存档。"}
}let a=-1,s=-1;for(let e=t.lastIndexOf("{",n);e!==-1;e=e>0?t.lastIndexOf("{",e-1):-1){const i=kn(t,e);if(i===-1||i>n){a=e;s=i;break}}if(a===-1)return{error:'找到了 "format"，但它前面没有 {，复制时可能少了开头。'}
;if(s===-1){const e=t.slice(a).trimEnd();try{JSON.parse(e)}catch(t){const n=String(t.message||""),a=/position (\d+)/.exec(n)
;const s=/end of JSON|Unterminated|end of data|Unexpected end/i.test(n)||a&&+a[1]>=e.length-1;if(!s)return{error:xn(t,e)}}return{
error:"JSON 不完整：开头的 { 找不到对应的 }，可能复制时少了结尾。"+(/[“”]/.test(e)?'另外，里面有中文引号“”，JSON 的引号必须是英文的 "。':"")}}const i=t.slice(a,s+1);try{return{obj:JSON.parse(i)}}catch(e){return{error:xn(e,i)}}}function In(e){
const t=[],n=e=>typeof e==="string",a=Array.isArray,s=e=>a(e)&&e.every(n),i=e=>e&&typeof e==="object"&&!a(e);if(!i(e))return["最外层应该是一个 { } 对象。"]
;if(e.format!==C)t.push(e.format?"format 是「"+e.format+"」，这里只认 "+C+"。":'缺少 format 字段，应该写 "format": "'+C+'"。')
;if(!te(e.date))t.push('date 应该是 YYYY-MM-DD 格式的日期，比如 "2026-11-02"'+(e.date?"，现在是「"+e.date+"」":"，现在缺失")+"。");else if(e.date>z(B(),1))t.push("date 是 "+e.date+"，比今天还晚，确认日期没写错。")
;["time","chat_link","if_then","tomorrow_prediction"].forEach(a=>{if(e[a]!=null&&!n(e[a]))t.push(a+" 应该是一段文字。")});if(!i(e.summary))t.push("缺少 summary（总结），里面应该有 headline 和 points。");else{
if(!n(e.summary.headline)||!e.summary.headline.trim())t.push("summary.headline（一句话总结）是空的。");if(e.summary.points!=null&&!s(e.summary.points))t.push('summary.points 应该是一组文字，比如 ["要点 1", "要点 2"]。')}
if(e.predictions!=null){if(!a(e.predictions))t.push("predictions 应该是一个列表。");else e.predictions.forEach((e,a)=>{if(!i(e)||!n(e.text))t.push("predictions 第 "+(a+1)+" 条缺少 text。")})}if(e.deep_dive!=null){
if(!i(e.deep_dive))t.push("deep_dive 应该是一个 { } 对象。");else["timeline","gaps"].forEach(n=>{const a=e.deep_dive[n];if(a!=null&&!s(a))t.push("deep_dive."+n+" 应该是一组文字。")})}
["open_questions","claude_view"].forEach(n=>{if(e[n]!=null&&!s(e[n]))t.push(n+" 应该是一组文字。")});if(e.hypotheses!=null){if(!a(e.hypotheses))t.push("hypotheses 应该是一个列表。");else e.hypotheses.forEach((e,r)=>{
const o="第 "+(r+1)+" 条假设"+(i(e)&&n(e.id)&&e.id?"（"+e.id+"）":"");if(!i(e)){t.push(o+"不是一个 { } 对象。");return}const c=n(e.id)&&/^\s*H\d+\s*$/i.test(e.id)
;if(!["new","update","evidence"].includes(e.op))t.push(o+"：op 是「"+(e.op==null?"空":e.op)+"」，只能是 new、update 或 evidence。");if(e.id!=null&&e.id!==""&&!c)t.push(o+"：id 应该是 H 加数字，比如 H1。")
;if((e.op==="update"||e.op==="evidence")&&!c)t.push(o+"："+e.op+' 必须写明要动的编号，比如 "id": "H1"。');if((e.op==="new"||e.op==="update")&&!(n(e.text)&&e.text.trim()))t.push(o+"："+e.op+" 需要 text（假设原文）。")
;["support","counter"].forEach(s=>{const r=e[s];if(r==null)return;if(!a(r)){t.push(o+"："+s+" 应该是一个列表。");return}r.forEach((e,a)=>{const r=o+"的"+(s==="support"?"支持":"反例")+"证据第 "+(a+1)+" 条"
;if(!i(e)||!n(e.text)||!e.text.trim()){t.push(r+"缺少 text。");return}if(e.date!=null&&e.date!==""&&!te(e.date))t.push(r+"：date「"+e.date+"」不是 YYYY-MM-DD。")
;if(e.strength!=null&&e.strength!==""&&!/^(强|弱|strong|weak)/i.test(String(e.strength).trim()))t.push(r+"：strength 是「"+e.strength+"」，只能是「强」或「弱」。")})})
;if(e.drafts!=null&&!s(e.drafts))t.push(o+"：drafts 应该是一组文字。")})}return t}const En=e=>{const t=/^\s*H(\d+)\s*$/i.exec(String(e||""));return t?+t[1]:null};const Dn=(e,t)=>{
const n=e=>String(e||"").replace(/[\s，。,.、；;：:！!？?「」“”"']/g,"");return n(e)===n(t)};function On(e,t,n,a){return(Array.isArray(e)?e:[]).filter(e=>e&&String(e.text||"").trim()).map(e=>({
date:te(e.date)?e.date:n,kind:t,note:String(e.text).trim(),str:/^(弱|weak)/i.test(String(e.strength||"").trim())?"weak":"strong",src:a}))}function An(e){const t=[],n=[];Object.keys(e).forEach(n=>{
if(JSON.stringify(e[n])!==JSON.stringify(S.hyps[n]))t.push(n)});Object.keys(S.hyps).forEach(t=>{if(!e[t])n.push(t)});return{putIds:t,delIds:n}}function jn(e,t,n){const a="arc:"+e.id,s=[];let i=0
;Object.keys(t).forEach(e=>{const n=t[e];if(n.history?.length){const e=n.history[0],t=[];for(const s of n.history){const r=s.by===a||s===e&&n.origin===a;if(s.ev?.some(e=>e.src===a)){
const e=s.ev.length;s.ev=s.ev.filter(e=>e.src!==a);i+=e-s.ev.length}if(r&&!s.ev?.length)continue;if(r)s.by=null;t.push(s)}if(n.origin===a){n.origin=t.length?t[0].by||null:n.verBy||null}n.history=t}
if(n.verBy===a&&(n.ev||[]).some(e=>e.src!==a)){n.verBy=null;s.push(Gt(n)+" 后来有独立证据，保留其当前表述和独立证据")}if(n.verBy===a&&(n.history||[]).length){n.reviewRevision=V();const e=n.history[n.history.length-1]
;n.history=n.history.slice(0,-1);n.text=e.text;n.sit=e.sit||null;n.rea=e.rea||null;n.ev=e.ev||[];n.verBy=e.by||null;n.revisedOn=e.prevRevisedOn||null;s.push("撤回旧存档对 "+Gt(n)+" 的改写")}
const r=(n.ev||[]).length;n.ev=(n.ev||[]).filter(e=>e.src!==a);i+=r-n.ev.length;if(n.origin===a&&!n.ev.length&&!(n.history||[]).length){delete t[e];s.push("删除旧存档新建的 "+Gt(n)+"（这份里有同编号的会重新建）")
}else if(n.origin===a)n.origin=null});if(i)s.push("撤回旧存档加的 "+i+" 条证据");if(e.tmrPredId){const t=z(e.date,1),a=n[t]||(S.days[t]?Y(S.days[t]):null)
;const i=a?.preds?.find(t=>t.id===e.tmrPredId&&(t.result||t.actual));if(i){delete i.arc;n[t]=a;s.push("保留已填写结果的预测")}else if(a&&(a.preds||[]).some(t=>t.id===e.tmrPredId)){
a.preds=a.preds.filter(t=>t.id!==e.tmrPredId);n[t]=a;s.push("撤回旧存档加到 "+U(t)+" 的预测")}}return s}function Cn(e,t){const n=Y(S.hyps)||{},a={},s=V(),i="arc:"+s,r=(new Date).toISOString()
;const o=[],c=[],l=t?jn(t,n,a):[];let d=Math.max(Qt(),Xt(S.hyps));const u=e=>Object.values(n).find(t=>t.no===e);(e.hypotheses||[]).forEach((t,a)=>{const s="第 "+(a+1)+" 条假设"+(t.id?"（"+t.id+"）":"")
;const l=En(t.id),p=l?u(l):null,f=String(t.text||"").trim(),m=(t.drafts||[]).filter(e=>String(e).trim());const h=On(t.support,"sup",e.date,i).concat(On(t.counter,"con",e.date,i));if(t.op==="new"){
if(p&&Dn(ee(p),f)){p.ev=(p.ev||[]).concat(h);p.updated=r;o.push({kind:"evidence",no:p.no,text:ee(p),ev:h,drafts:m,note:Gt(p)+" 已经是同一句话，只加证据"});return}const t=l&&!p?l:++d;if(t>d)d=t;const a={id:V(),
no:t,text:f,sit:null,rea:null,created:e.date,updated:r,status:"test",ev:h,history:[],revisedOn:null,origin:i,verBy:null};n[a.id]=a;o.push({kind:"new",no:t,text:f,ev:h,drafts:m,
note:p?"H"+l+" 已经是「"+ne(ee(p),18)+"」，这条改存为 H"+t:!l?"没写编号，存为 H"+t:""})}else if(t.op==="update"){if(!p){c.push(s+"：要改写的 "+(t.id||"编号")+" 在清单里不存在。让 Claude 把 op 改成 new，或者核对编号。");return}const n=ee(p)
;if(Dn(n,f)){p.ev=(p.ev||[]).concat(h);p.updated=r;o.push({kind:"evidence",no:p.no,text:n,ev:h,drafts:m,note:"文字没变，按加证据处理"});return}tn(p,e.date);p.reviewRevision=V();p.text=f;p.sit=null;p.rea=null
;p.ev=h;p.revisedOn=e.date;p.verBy=i;p.status="test";p.updated=r;o.push({kind:"update",no:p.no,text:f,oldText:n,ev:h,drafts:m})}else if(t.op==="evidence"){if(!p){
c.push(s+"：要加证据的 "+(t.id||"编号")+" 在清单里不存在。核对一下编号。");return}p.ev=(p.ev||[]).concat(h);p.updated=r;o.push({kind:"evidence",no:p.no,text:ee(p),ev:h,drafts:m,note:h.length?"":"没有带证据"})}});const p=An(n)
;return{recId:s,hs:n,days:a,items:o,errors:c,notes:l,seq:d,putIds:p.putIds,delIds:p.delIds}}function qn(e){const t=String(e||"");if(/没中|不中|未中|落空|没对|错/.test(t))return"miss"
;if(/暂时|一半|部分|待定|还没/.test(t))return"half";if(/中|对|是|准/.test(t))return"hit";return""}function Mn(e){
const t=Math.floor(e/5),n=e%5,a=["M2 2.5H12","M7 2.5V12.5","M7 7.5H11","M3.5 7.5V12.5","M1.5 12.5H12.5"]
;const s=e=>'<svg width="14" height="15" viewBox="0 0 14 15" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="'+a.slice(0,e).join("")+'"/></svg>'
;if(e===0)return'<span class="mono">0</span>';if(t>3)return'<span class="mono">'+e+"</span>";let i="";for(let e=0;e<t;e++)i+=s(5);if(n)i+=s(n);return i+'<span class="mono">'+e+"</span>"}
function Tn(e){let t='<span class="bars" aria-label="强度 '+(e||0)+'/5">';for(let n=1;n<=5;n++)t+='<i class="'+(n<=e?"on":"")+'"></i>';return t+"</span>"}function Nn(e,t=e.result){
return e.kind==="change"&&t==="miss"?'<p class="fine pred-miss-hint">没做到也是信息：卡在了哪一步？</p>':""}function Ln(e,t,n){const a=e.result?" r-"+e.result:""
;return'<li data-pred-id="'+_(e.id)+'" class="pred'+a+'"><div class="pk"><span>'+w[e.kind]+'</span><span class="mono">'+F(e.at)+" · "+b[e.src]+"</span></div>"+'<div class="pt">'+_(e.text)+"</div>"+od("pred",e)+(e.actual?'<div class="pa">实际：'+_(e.actual)+"</div>":"")+Nn(e)+(e.result?'<span class="pen '+e.result+'">'+k[e.result]+"</span>":"")+(n&&!e.result?'<button type="button" class="x" data-act="delPred" data-key="'+t+'" data-id="'+e.id+'" aria-label="删掉这条预测">×</button>':"")+"</li>"
}function _n(e,t,n){if(Js.has(zs(t,e.id)))return"";n=n||{};const a=(e.emos||[]).join(" · ");const s=[];if(e.fact)s.push(["发生",e.fact]);if(e.body&&e.body.length)s.push(["身体",e.body.join(" · ")])
;if(e.did)s.push(["我做了",e.did]);if(e.wanted)s.push(["想做没做",e.wanted])
;return'<article class="cap'+(ye.fresh===e.id?" fresh":"")+'">'+'<div class="cap-top"><span class="mono">'+(n.date?W(t)+" ":"")+F(e.at)+"</span>"+(a?'<span class="emo">'+_(a)+" "+Tn(e.inten||0)+"</span>":"")+(e.tags&&e.tags.length?'<span class="tagline">'+e.tags.map(e=>'<span class="tg">'+_(e)+"</span>").join("")+"</span>":"")+(e.hyp&&S.hyps[e.hyp]?'<span class="tg">'+Gt(S.hyps[e.hyp])+" · "+(e.hypKind==="con"?"反例":"支持")+"</span>":"")+"</div>"+(e.quote?'<div class="quote">'+_(e.quote)+"</div>":"")+(s.length?'<dl class="kv">'+s.map(e=>"<dt>"+e[0]+"</dt><dd>"+_(e[1])+"</dd>").join("")+"</dl>":"")+(e.care?'<div class="care">碰到了我在乎的：<b>'+_(e.care)+"</b></div>":"")+(n.actions!==false?'<div class="row">'+(!e.done?'<span class="pending">还没理清</span>':"")+'<button type="button" class="linkbtn" data-act="editCap" data-key="'+t+'" data-id="'+e.id+'">'+(e.done?"修改":"接着理清")+"</button>"+ca(t,e)+"</div>":"")+"</article>"
}function Rn(e){if(e.sit&&e.rea&&ee(e)===Z(e.sit,e.rea))return'<div class="hs"><span class="pre">在</span>'+_(X(e))+'<span class="pre">时，</span><br><span class="pre">我可能会</span>'+_(Q(e))+"</div>"
;return'<div class="hs">'+_(ee(e))+"</div>"}function Hn(){const e=Object.values(S.hyps).filter(e=>e.status==="test").sort((e,t)=>String(t.updated||"").localeCompare(String(e.updated||"")))
;return'<section class="card testing-hyps"><div class="stage">在测的假设</div>'+(e.length?'<ul class="pins">'+e.slice(0,3).map(e=>'<li><span class="hno">'+Gt(e)+'</span><span class="pin-t">'+_(ee(e))+"</span></li>").join("")+"</ul>":'<p class="fine">还没有在测的假设。可以从一条具体的观察开始。</p>')+'<a class="linkbtn" href="#hyps">打开假设清单 ›</a></section>'
}function Pn(e,t){const n={new:"新增",update:"改写",evidence:"加证据"}[e.kind]||""
;return'<div class="arc-h"><div class="hmeta"><span class="hno">H'+e.no+'</span><span class="st '+(e.kind==="update"?"revised":"test")+'">'+n+"</span>"+(e.note?"<span>"+_(e.note)+"</span>":"")+"</div>"+(e.kind==="update"?'<div class="old">'+_(e.oldText)+"</div>":"")+'<div class="hs">'+_(e.text)+"</div>"+((e.ev||[]).length?'<ul class="evs">'+e.ev.map(sn).join("")+"</ul>":"")+((e.drafts||[]).length?'<details class="drafts"'+yi("archive:"+t+":hyp:"+e.no+":drafts")+"><summary>考虑过的其他说法 · "+e.drafts.length+"</summary><ul>"+e.drafts.map(e=>"<li>"+_(e)+"</li>").join("")+"</ul></details>":"")+"</div>"
}function Bn(e){const t=e.data||{},n=t.summary||{},a=t.deep_dive||{},s=e.resolvedQ||[]
;const i=(n.points||[]).filter(Boolean),r=t.predictions||[],o=a.timeline||[],c=a.gaps||[],l=t.open_questions||[],d=t.claude_view||[]
;let u='<section class="arc"><div class="cap-top"><span class="tg">对话复盘</span>'+(t.time?'<span class="mono">'+_(t.time)+"</span>":"")+"</div>";u+='<div class="arc-head">'+_(n.headline)+"</div>"
;if(i.length)u+='<ul class="arc-pts">'+i.map(e=>"<li>"+_(e)+"</li>").join("")+"</ul>";if((e.applied||[]).length)u+='<div class="arc-sec">假设变化</div>'+e.applied.map(t=>Pn(t,e.id)).join("")
;if(r.length)u+='<div class="arc-sec">预测对照</div>'+aa(r)+sa(r);if(a.moment||a.note_time||o.length||c.length){u+='<div class="arc-sec">深挖经过</div>'
;if(a.moment||a.note_time)u+='<p class="arc-moment">'+(a.note_time?'<span class="mono">'+_(a.note_time)+"</span> ":"")+_(a.moment||"")+"</p>"
;if(o.length)u+='<ol class="tl">'+o.map(e=>"<li>"+_(e)+"</li>").join("")+"</ol>";if(c.length)u+='<div class="lab">记不清的地方</div><ul class="gaps">'+c.map(e=>"<li>"+_(e)+"</li>").join("")+"</ul>"}
if(t.if_then||t.tomorrow_prediction||l.length){u+='<div class="arc-sec">接下来</div>';const n=[];if(t.if_then)n.push(["如果……我就……",_(t.if_then)])
;if(t.tomorrow_prediction)n.push(["明天的预测",_(t.tomorrow_prediction)+(e.tmrPredId?' <span class="fine">已加到 '+U(z(e.date,1))+"</span>":"")])
;if(n.length)u+='<dl class="kv nx">'+n.map(e=>"<dt>"+e[0]+"</dt><dd>"+e[1]+"</dd>").join("")+"</dl>";if(l.length)u+='<div class="lab">待解问题</div><ul class="qs">'+l.map((t,n)=>{const a=s.includes(n)
;return'<li class="'+(a?"done":"")+'"><button type="button" class="qbtn" data-act="qToggle" data-id="'+e.id+'" data-v="'+n+'" aria-pressed="'+a+'" aria-label="'+(a?"标为没解决":"标为已解决")+'">✓</button><span>'+_(t)+"</span></li>"
}).join("")+"</ul>"}
if(d.length)u+='<details class="cv"'+yi("archive:"+e.id+":claude")+'><summary>Claude 的看法 <span class="tg">不计入证据</span></summary><ul>'+d.map(e=>"<li>"+_(e)+"</li>").join("")+"</ul></details>"
;if(/^https?:\/\//i.test(t.chat_link||""))u+='<p class="fine" style="margin:0"><a href="'+_(t.chat_link)+'" target="_blank" rel="noopener noreferrer">打开原对话</a></p>'
;u+='<div class="row">'+(ye.arcDel===e.id?'<span class="warn">删除会撤回这份存档加的证据、假设和改写。</span><button type="button" class="btn sm red" data-act="arcDel" data-id="'+e.id+'">确定删除</button><button type="button" class="btn ghost sm" data-act="arcDelNo">算了</button>':'<button type="button" class="linkbtn" data-act="arcDelAsk" data-id="'+e.id+'">删除这份存档</button>')+"</div>"
;return u+"</section>"}function zn(e){if(!de)return""
;const t=Rs.predDismiss&&Rs.predDismiss.date===e?Rs.predDismiss.types:[],n=e=>Array.isArray(t)&&t.includes(e),a=z(e,-1),s=S.days[a],i=Ht(),r=P(e).getDay();let o="",c="",l="";if(Jt()&&!n("fuse")){
o="fuse";c="最近三次写完都更沉了。可以先停一停，或只记事实。"}else if(i&&i<=a&&!(s&&(s.evening||s.skip))&&!n("yesterday")){o="yesterday";c="昨天没有收尾，想起了什么可以补记。"
;l='<button type="button" class="linkbtn" data-act="open" data-type="min" data-key="'+a+'">补记昨天</button><button type="button" class="linkbtn" data-act="skipOpen">放过它</button>'
}else if((r===0||r===1)&&!n("week")){const t=r===0?J(e):z(J(e),-7);if(!S.weeks[t]){o="week";c="把这一周连起来看，找找新的线索。"
;l='<button type="button" class="linkbtn" data-act="goWeek" data-key="'+t+'">写周复盘</button>'}}if(!o)return""
;return'<aside class="pred-reminder" aria-label="提醒"><div><p>'+c+"</p>"+(l?'<div class="row">'+l+"</div>":"")+(o==="yesterday"&&ye.skipOpen?'<div class="chips">'+D.map(e=>'<button type="button" class="chip" data-act="skip" data-key="'+a+'" data-v="'+e+'">'+e+"</button>").join("")+"</div>":"")+'</div><button type="button" class="icon-button" data-act="dismissReminder" data-v="'+o+'" aria-label="今天不再显示这条提醒">×</button></aside>'
}function Jn(){const e=B(),t=me,n=S.days[t]||$(t);let a=ua()+'<div class="stack">'+(t===e?zn(e):"")+oa(t,n)+Hn();Kt(t).forEach(e=>{const t=e.data&&e.data.predictions||[]
;if(t.length)a+='<section class="card"><div class="stage"><span class="tag">对话</span>对话复盘里的预测对照'+(e.time?'<span class="right">'+_(e.time)+"</span>":"")+"</div>"+aa(t)+sa(t)+"</section>"})
;return a+"</div>"}function Fn(e){const t=J(e),n=Bt(t)
;return'<section class="margin-note"><h2>本周小结</h2><p>收尾 <span class="mono">'+n.rec+'</span> 天 · 新信息 <span class="mono">'+n.newInfo+'</span> 条</p></section><section class="margin-note"><h2>换个角度想一想</h2><p class="prompt-note">如果是朋友经历了今天，<br>你会怎样看待他？</p><p>把同样的耐心，也留一点给自己。</p></section><button class="quiet-link" type="button" data-act="goWeek" data-key="'+t+'">把这一周连起来看 <span aria-hidden="true">↗</span></button><a class="quiet-link" href="#hyps">看看我对自己的新发现 <span aria-hidden="true">↗</span></a>'
}function Un(e,t,n,a,s,i){
return'<details class="material-row'+(s?" is-empty":"")+'"'+yi("material:"+e+":"+t)+"><summary><span>"+n+"</span><small>"+a+'</small><span class="fold-chevron" aria-hidden="true">›</span></summary><div class="material-body">'+i+"</div></details>"
}function Wn(e,t,n,a,s){
return'<details class="material-item"'+yi(e)+"><summary><time>"+_(t)+'</time><span class="material-excerpt"><b>'+_(n)+"</b><small>"+_(a)+'</small></span><span class="fold-chevron" aria-hidden="true">›</span></summary><div class="material-detail">'+s+"</div></details>"
}function Kn(){const e=B(),t=me,n=S.days[t]||$(t),a=n.preds||[],s=(n.caps||[]).filter(e=>Fs(t,e)).slice().sort((e,t)=>String(t.at).localeCompare(String(e.at))),i=Ut(t),r=Kt(t)
;let o=ua()+'<div class="journal-main">'+da(t,n)+Rd(t,n)+Kr(t,n)+Bc(t);if(t>e)return o+"</div>";if(t===e&&de&&Jt())o+='<aside class="review-fuse"><p>最近三次写完都觉得更沉了。可以先停一停，或只记事实，不急着分析原因。</p></aside>'
;o+='<section class="review-materials" aria-label="今天的材料"><h2 class="h2">'+(t===e?"今天":"这一天")+"的材料</h2>"
;o+=Un(t,"pred","预测",a.length+" 条 · 对 "+a.filter(e=>e.result==="hit").length+" · 落空 "+a.filter(e=>e.result==="miss").length,!a.length,a.length?a.map(e=>Wn("material-pred:"+t+":"+e.id,F(e.at),e.text,(w[e.kind]||"预测")+" · "+(k[e.result]||"待判"),'<ul class="preds">'+Ln(e,t,false)+"</ul>")).join(""):'<p class="fine">这一天没有预测。</p><a class="linkbtn" href="#pred">打开预测页 ›</a>')
;const c=s.slice(0,3).map(e=>Us(e,t)).join("")+(s.length>3?ms("review-capture-older","展开全部（共 "+s.length+" 条）","收起（仅显示最近 3 条）",s.slice(3).map(e=>Us(e,t)).join("")):"")
;o+=Un(t,"caps","随手记",s.length+" 条 · "+s.filter(e=>!e.done).length+" 条没理清",!s.length,c||'<p class="fine">这一天没有随手记。</p><a class="linkbtn" href="#capture">记一个片段 ›</a>')
;let l=i.map(e=>Wn("material-event:"+e.id,e.created?F(e.created):"",e.title||"一件事",e.done?"已收好":"没写完",la(e))).join("");if(t===e){
const n=Object.values(S.events).filter(n=>!n.done&&n.date!==t&&n.date>=z(e,-14))
;if(n.length)l+='<p class="fine">别的日子还没写完的</p>'+n.slice(0,5).map(e=>'<button type="button" class="compact-open" data-act="editEvent" data-id="'+_(e.id)+'"><time>'+W(e.date)+"</time><span>"+_(e.title)+'</span><span aria-hidden="true">›</span></button>').join("")
}o+=Un(t,"events","单件复盘",i.length+" 件",!i.length,l+'<button type="button" class="btn ghost sm" data-act="newEvent">复盘一件事</button>')
;const d=r.map(e=>Wn("material-archive:"+e.id,e.time||"",e.data&&e.data.summary&&e.data.summary.headline||"对话复盘","已存档",Bn(e))).join("")
;o+=Un(t,"archives","对话复盘",r.length+" 份",!r.length,d+'<div class="row"><button type="button" class="btn ghost sm" data-act="impOpen">导入对话复盘</button><button type="button" class="linkbtn" data-act="copy" data-key="'+t+'">复制材料给 Claude</button></div>')
;return o+"</section></div>"}const Vn={pred:"预测",capture:"随手记",review:"复盘",events:"单件复盘",archives:"对话存档"};function Yn(e=location.hash){if(!/^#more(?:\?|$)/.test(e||""))return{day:null,section:null}
;const t=new URLSearchParams((e||"").split("?")[1]||""),n=t.get("day"),a=t.get("section");const s=te(n)&&n<=z(B(),1);return{day:s?n:null,section:s&&Object.prototype.hasOwnProperty.call(Vn,a)?a:null}}
function $n(e,t){return"#more?day="+e+(t?"&section="+t:"")}function Gn(e,t){
const n=S.days[e]||$(e),a=t==="pred"?(n.preds||[]).length:t==="capture"?(n.caps||[]).length:t==="events"?Ut(e).length:t==="archives"?Kt(e).length:null;const s={pred:"把当时的预期，和后来发生的事放在一起看。",
capture:"一次看一个片段，慢慢回到当时。",review:"这一天写下的回看与发现。",events:"从一件具体的事，多认识自己一点。",archives:"已经收进本子里的对话。"};const i={pred:"去预测页",capture:"去随手记页",review:"去复盘页"}
;return ua()+'<section class="more-reader"><button type="button" class="more-back" data-act="moreBack" data-key="'+e+'" data-section="'+t+'">‹ 返回日期概览</button><header class="more-reader-head"><p class="more-reader-date">'+e.slice(0,4)+" · "+U(e)+" · "+K(e)+'</p><h1 id="more-reader-heading" tabindex="-1">'+Vn[t]+(a!==null?"<small>共 "+a+" 条</small>":"")+"</h1><p>"+s[t]+"</p></header>"+mi(e,t)+(i[t]?'<div class="row more-reader-tools"><button type="button" class="btn ghost sm" data-act="goDay" data-key="'+e+'" data-v="'+t+'">'+i[t]+"</button></div>":"")+"</section>"
}function Xn(e){return'<button class="review-design-link" type="button" data-act="reviewDesigns" data-key="'+_(e)+'">看看最近的设计<span aria-hidden="true">›</span></button>'}function Qn(){const e=Yn()
;if(e.section)return Gn(e.day,e.section);const t=ye.moreMonth||B().slice(0,7),n=J(B())
;return ua()+ga(t)+'<section class="card"><div class="stage">周复盘</div><p class="muted">回看发生过的事，也看看哪些提醒还需要留下。</p><div class="row"><button type="button" class="btn" data-act="goWeek" data-key="'+n+'">这周</button><button type="button" class="btn ghost" data-act="goWeek" data-key="'+z(n,-7)+'">上周</button></div>'+Xn(n)+"</section>"+bn()
}const Zn=(e,t)=>{const n=new Date(+e.slice(0,4),+e.slice(5,7)-1+t,1);return n.getFullYear()+"-"+R(n.getMonth()+1)};function ea(e,t){const n=z(B(),1).slice(0,7)
;return'<div class="calhead"><button type="button" class="dnav" data-act="calMonth" data-v="-1" data-mode="'+t+'" aria-label="上个月">‹</button><span>'+e.slice(0,4)+"年"+ +e.slice(5,7)+'月</span><button type="button" class="dnav" data-act="calMonth" data-v="1" data-mode="'+t+'" aria-label="下个月"'+(e>=n?" disabled":"")+">›</button></div>"+ha(e,t)+ya()
}function ta(e,t){if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;document.querySelectorAll(e).forEach(e=>{if(e.animate)e.animate([{opacity:0,
transform:"translateX("+(t<0?-24:24)+"px)"},{opacity:1,transform:"translateX(0)"}],{duration:200,easing:"ease-out"})})}function na(e){if(!e||!e.length)return"";const t={hit:0,miss:0,half:0,open:0}
;e.forEach(e=>{t[k[e.result]?e.result:"open"]++});const n=[];if(t.hit)n.push('<span class="ok">对 '+t.hit+"</span>");if(t.miss)n.push('<span class="no">落空 '+t.miss+"</span>")
;if(t.half)n.push("一半 "+t.half);if(t.open)n.push("待判 "+t.open);return'<div class="psum"><span><b class="n">'+e.length+"</b> 条预测</span>"+(n.length?"<span>"+n.join(" · ")+"</span>":"")+"</div>"}
function aa(e){if(!e||!e.length)return"";const t={hit:0,miss:0,half:0,other:0};e.forEach(e=>{t[qn(e.result)||"other"]++});const n=[];if(t.hit)n.push('<span class="ok">中 '+t.hit+"</span>")
;if(t.miss)n.push('<span class="no">没中 '+t.miss+"</span>");if(t.half)n.push("暂时中或一半 "+t.half);if(t.other)n.push("未判 "+t.other)
;return'<div class="psum"><span><b class="n">'+e.length+"</b> 条预测</span>"+(n.length?"<span>"+n.join(" · ")+"</span>":"")+"</div>"}const sa=e=>'<ul class="preds">'+e.map(e=>{const t=qn(e.result)
;return'<li class="pred'+(t==="miss"||t==="half"?" r-"+t:"")+'"><div class="pt">'+_(e.text)+"</div>"+(e.actual?'<div class="pa">实际：'+_(e.actual)+"</div>":"")+(e.result?'<span class="pen '+t+'">'+_(e.result)+"</span>":"")+"</li>"
}).join("")+"</ul>";function ia(e){const t={hit:0,miss:0,half:0,open:0};e.forEach(e=>{t[k[e.result]?e.result:"open"]++});return e.length+" 条预测：对 "+t.hit+" · 落空 "+t.miss+" · 一半 "+t.half+" · 待判 "+t.open
}function ra(e){const t={hit:0,miss:0,half:0,other:0};e.forEach(e=>{t[qn(e.result)||"other"]++});return e.length+" 条预测：中 "+t.hit+" · 没中 "+t.miss+" · 暂时中或一半 "+t.half+(t.other?" · 未判 "+t.other:"")}
function oa(e,t){const n=B(),a=(new Date).getHours(),s=a>=18||a<4
;const i=(e,t,n=false)=>'<button type="button" class="btn'+(n?" ghost":"")+'" data-act="open" data-type="morning" data-key="'+e+'">'+t+"</button>"
;let r='<section class="card"><div class="stage"><span class="tag">预</span>'+(e===n?"今天的预测":e>n?"明天的预测":"这一天的预测")+"</div>";if(!de)return r+'<p class="muted">正在打开记录本…</p></section>'
;if(t.preds?.length)r+=na(t.preds)+'<ul class="preds">'+t.preds.map(a=>Ln(a,e,!t.evening&&e>=n)).join("")+"</ul>";if(e===n&&t.evening){r+='<div class="row">'+i(z(n,1),"给明天出题")+"</div>"
}else if(e===n&&s){r+='<p class="muted">今天还剩一段时间，可以给今晚写一条；也可以直接给明天出题。</p><div class="row">'+i(e,"给今晚写一条")+i(z(n,1),"给明天出题",true)+"</div>"}else if(e===n){
r+='<p class="muted">1 分钟，写 2–3 条今晚能判对错的预测。只预测还没发生的事。</p><div class="row">'+i(e,"写今天的预测")+"</div>"}else if(e>n&&!t.evening){
if(!t.preds.length)r+='<p class="muted">给明天出一道题：写一条明天晚上能判对错的预测，明早打开就能看到。</p>';r+='<div class="row">'+i(e,t.preds.length?"再加一条":"给明天出题",!!t.preds.length)+"</div>"}else if(e<n){
if(!t.preds.length)r+='<p class="muted">这一天没写预测。过去的事没法再预测，可以去「复盘」页补记那天印象最深的一刻。</p>'}
if(e<=n&&!t.evening&&t.preds.some(e=>!e.result))r+='<p class="fine">对错在复盘时判。</p><div class="row"><a class="btn ghost sm" href="#review">去复盘</a></div>';return r+"</section>"}function ca(e,t){
const n=Wt(e,t.id)
;return n?'<button type="button" class="linkbtn" data-act="editEvent" data-id="'+n.id+'">看单件复盘</button>':'<button type="button" class="linkbtn" data-act="eventFromCap" data-key="'+e+'" data-id="'+t.id+'">单独复盘这件</button>'
}function la(e){const t=(e.emos||[]).join(" · "),n=[];if(e.fork)n.push(["岔路口",e.fork]);if(e.why)n.push(["没选的理由",e.why]);if(e.gap)n.push(["和预期差在",e.gap])
;return'<article class="cap evt">'+'<div class="cap-top"><span class="tg">单件复盘</span><span class="mono">'+W(e.date)+" "+K(e.date)+"</span>"+(t?'<span class="emo">'+_(t)+" "+Tn(e.inten||0)+"</span>":"")+"</div>"+'<div class="evt-title">'+_(e.title)+"</div>"+(e.quote?'<div class="quote">'+_(e.quote)+"</div>":"")+(n.length?'<dl class="kv">'+n.map(e=>"<dt>"+e[0]+"</dt><dd>"+_(e[1])+"</dd>").join("")+"</dl>":"")+(e.care?'<div class="care">碰到了我在乎的：<b>'+_(e.care)+"</b></div>":"")+(e.Dres&&e.Dres.text?'<div class="care">收获：<b>'+_(e.Dres.text)+"</b></div>":"")+(e.nextIf||e.nextThen?'<div class="care">下次：如果'+_(e.nextIf||"___")+"，我就"+_(e.nextThen||"___")+"</div>":"")+'<div class="row">'+(!e.done?'<span class="pending">还没写完</span>':"")+'<button type="button" class="linkbtn" data-act="editEvent" data-id="'+e.id+'">'+(e.done?"修改":"接着写")+"</button>"+Ka("event",e.id)+(ge?'<button type="button" class="linkbtn" data-act="wordEvent" data-id="'+e.id+'">保存为 Word</button>':"")+'<button type="button" class="linkbtn" data-act="copyEvent" data-id="'+e.id+'">复制给 Claude</button></div>'+"</article>"
}function da(e,t){const n=B(),a=t.evening,s=!!a,i=e>n,r=e<n,o=(t,n,a=false)=>'<button type="button" class="btn'+(a?" ghost":"")+'" data-act="open" data-type="'+t+'" data-key="'+e+'">'+n+"</button>"
;const c=s?"已收好 · "+F(a.at)+" · "+(a.mode==="std"?"标准复盘":"轻量复盘"):i?"明天，留给明天":t.skip?"这一天选择了留白":r?"补记 "+U(e):"今天，哪一刻留在了心里？"
;let l='<section class="card today-card" aria-label="当天复盘">'+Jc(e)+"<h1>"+c+"</h1>";if(s){const t=a.raw||{},n=a.mode==="min"?t.q1:(t.C||{}).fact||t.surprise||(t.A||{}).self,s=ye.open.has("excerpt:"+e)
;if(n)l+='<blockquote class="saved-reflection'+(s?" expanded":"")+'" id="review-excerpt">'+_(n)+'</blockquote><button type="button" class="linkbtn excerpt-toggle" data-act="reviewExcerpt" data-key="'+e+'" aria-controls="review-excerpt" aria-expanded="'+s+'">'+(s?"收起摘录":"展开摘录")+"</button>";else l+='<p class="fine">这一页已经收好。不必每次都有一个结论。</p>'
;if(a.D&&a.D.line)l+='<div class="review-hyp-line">'+_(a.D.text||"已保存假设")+"</div>";l+=Ka("day",a.sourceId||e)
;l+='<div class="row">'+o(a.mode==="std"?"evening":"min","再读一遍 / 接着写",true)+'<button type="button" class="icon-button" data-act="reviewMenu" data-key="'+e+'" aria-label="当天复盘的更多操作">⋯</button></div>'
}else if(i)l+='<a class="btn" href="#pred">写明天的预测</a>';else if(t.skip)l+='<p class="fine">想写了，随时可以继续</p><div class="row">'+o("min","写两句")+"</div>";else if(r)l+='<div class="row">'+o("min","补记 · 只写印象最深的一刻")+"</div>";else{
l+='<div class="row review-primary">'+o("min",ve["min:"+e]?"接着写草稿":"写两句 · 约 2 分钟")+o("evening",ve["evening:"+e]?"继续深入草稿":"深入写一页",true)+'</div><p class="fine">会一起回看：'+(t.preds||[]).length+" 条预测 · "+(t.caps||[]).length+" 条随手记</p>"
}return l+"</section>"}function ua(){if(!ye.copy)return""
;return'<section class="card copybox" style="margin-bottom:12px"><div class="stage">复制没成功，手动全选复制</div><textarea id="copyArea" readonly>'+_(ye.copy)+'</textarea><div class="row"><button type="button" class="btn ghost sm" data-act="closeCopy">关掉</button></div></section>'
}const pa={std:"标准版",min:"轻量版",part:"有记录",skip:"放过",none:"空白",future:"空白"};function fa(){try{y.setItem("stream20-ui",JSON.stringify(Rs))}catch(e){}}function ma(e){
if(e==="light"||e==="dark")document.documentElement.dataset.theme=e;else document.documentElement.removeAttribute("data-theme")}function ha(e,t){
const n=B(),a=z(n,1),s=+e.slice(0,4),i=+e.slice(5,7),r=(new Date(s,i-1,1).getDay()+6)%7,o=new Date(s,i,0).getDate(),c=t==="pick"?me:ye.moreDay
;let l='<div class="calendar-grid">'+"一二三四五六日".split("").map(e=>'<div class="wd" aria-hidden="true">'+e+"</div>").join("");for(let e=0;e<r;e++)l+="<span></span>";for(let s=1;s<=o;s++){
const i=e+"-"+R(s),r=Rt(i,n),o=Kt(i).length,d=Ut(i).length;const u=U(i)+" "+K(i)+"，"+(r==="future"?"未来":pa[r])+(i===n?"，今天":"")+(o?"，有对话存档":"")+(d?"，有单件复盘":"")
;l+='<button type="button" class="cday '+r+(i===n?" today":"")+(i===c?" sel":"")+'" data-act="calPick" data-key="'+i+'" data-mode="'+t+'" aria-label="'+u+'" aria-pressed="'+(i===c)+'"'+(i===n?' aria-current="date"':"")+(i>a?" disabled":"")+'><span class="dn">'+s+'</span><span class="mks">'+(o?'<i class="mk a"></i>':"")+(d?'<i class="mk e"></i>':"")+"</span></button>"
}for(let e=(r+o)%7;e&&e<7;e++)l+="<span></span>";return l+"</div>"}function ya(){
return'<div class="calendar-legend"><span><i class="std" aria-hidden="true"></i>标准版</span><span><i class="min" aria-hidden="true"></i>轻量版</span><span><i class="date-sample part" aria-hidden="true">8</i>有记录</span><span><i class="skip" aria-hidden="true"></i>放过</span><span><i class="date-sample a" aria-hidden="true">8</i>对话存档</span><span><i class="date-sample e" aria-hidden="true">8</i>单件复盘</span></div>'
}function va(e){const t=B(),n=n=>String(n||"").slice(0,7)===e&&String(n).slice(0,10)<=t;let a=0,s=0,i=false;Object.entries(S.days).forEach(([e,t])=>{if(!n(e))return;const r=t.preds||[],o=t.caps||[]
;if(t.evening||t.skip||r.length||o.length)i=true;if(t.evening)a++
;s+=r.filter(e=>e.result==="miss"||e.result==="half").length+(t.evening&&t.evening.surprise?1:0)+o.filter(e=>(e.tags||[]).includes("不像自己")).length});Object.values(S.events).forEach(e=>{if(n(e.date)){
i=true;if(e.gap)s++}});Object.values(S.archives).forEach(e=>{if(n(e.date))i=true});const r=Object.values(S.hyps);r.forEach(e=>{
s+=(e.ev||[]).filter(e=>n(e.date)&&e.kind==="con").length+(e.history||[]).filter(e=>n(e.to)).length});return{rec:a,info:s,any:i,count:r.filter(e=>e.status==="test"||e.status==="solid").length,
solid:r.filter(e=>e.status==="solid").length}}function ga(e){const t=va(e),n=zt(),a=n?Math.round((P(B())-P(n))/864e5):null
;return'<section class="month-summary" aria-label="本月小结">'+(!t.any?'<p class="fine">这个月还没有记录。</p>':"")+'<div class="month-totals"><button type="button" data-act="monthFinish" aria-expanded="'+ye.open.has("month:finish")+'" aria-controls="month-finish">收尾 '+t.rec+' 天</button><span>·</span><button type="button" data-act="monthInfo" aria-expanded="'+ye.open.has("month:info")+'" aria-controls="month-info">新信息 '+t.info+' 条</button><span>·</span><a href="#hyps">清单 '+t.count+" 条</a><span>（较可信 "+t.solid+'）</span></div><p class="fine" id="month-finish"'+(ye.open.has("month:finish")?"":" hidden")+'>这个月写了晚上复盘的天数（标准版和轻量版都算）</p><p class="fine" id="month-info"'+(ye.open.has("month:info")?"":" hidden")+'>新信息 = 落空的预测 + 意外的反应 + 反例 + 改写。它们提示了值得再观察的地方，不必追求数量。</p><p class="fine">'+(n?"上一次重新认识自己："+(a===0?"今天":a+" 天前")+"，改写了一条假设。":"每次发现都可以慢慢积累，不急着给自己下结论。")+"</p></section>"
}function wa(e){const t=S.days[e]||$(e),n=t.preds||[],a=(t.caps||[]).filter(t=>Fs(e,t)).sort((e,t)=>Date.parse(t.at)-Date.parse(e.at)),s=Kt(e),i=Ut(e),r=Rt(e,B())
;const o=t.evening&&t.evening.raw||{},c=o.q1||o.C&&o.C.fact||o.A&&o.A.self||t.evening&&t.evening.surprise||"",l=r==="future"&&(n.length||a.length||s.length||i.length)?"有记录":pa[r]
;let d='<p class="summary-counts">预测 '+n.length+"（落空 "+n.filter(e=>e.result==="miss").length+"）· 随手记 "+a.length+" · 复盘 "+(t.evening?"已写":t.skip?"放过":"未写")+"</p>"
;if(!n.length&&!a.length&&!t.evening&&!t.skip&&!s.length&&!i.length){d+='<p class="muted">这一天没有记录。</p>'
;if(e===z(B(),-1))d+='<button type="button" class="btn ghost" data-act="open" data-type="min" data-key="'+e+'">补记昨天</button>'}if(t.skip)d+='<p class="fine">这一天选择了放过自己。</p>'
;if(t.evening)d+='<div><p class="summary-excerpt">'+_(c||"这一页已经收好。")+'</p><button type="button" class="summary-link" data-act="moreOpen" data-key="'+e+'" data-section="review">读完整复盘 ›</button></div>'
;if(s.length)d+='<div><p class="summary-section-title">对话存档 · '+s.length+" 份</p>"+s.map(t=>'<button type="button" class="summary-link" data-act="moreOpen" data-key="'+e+'" data-section="archives">'+_(t.data&&t.data.summary&&t.data.summary.headline||"对话复盘")+" ›</button>").join("")+"</div>"
;if(a.length)d+='<div><p class="summary-section-title">随手记 · 最近 '+Math.min(3,a.length)+" 条</p>"+a.slice(0,3).map(t=>Us(t,e)).join("")+(a.length>3?'<button type="button" class="summary-link" data-act="moreOpen" data-key="'+e+'" data-section="capture">查看全部 '+a.length+" 条 ›</button>":"")+"</div>"
;if(i.length)d+='<button type="button" class="summary-link" data-act="moreOpen" data-key="'+e+'" data-section="events">单件复盘 · '+i.length+" 件 ›</button>"
;return'<header class="summary-head"><div><h2 id="summary-date">'+U(e)+"<small>"+K(e)+'</small></h2><span class="day-status">'+l+'</span></div><button type="button" class="icon-button" data-act="summaryClose" aria-label="关闭当天摘要">×</button></header><div class="summary-body" id="summary-body">'+d+'</div><footer class="summary-actions">'+[["pred","去预测"],["capture","去随手记"],["review","去复盘"]].map(([t,n])=>'<button type="button" class="btn ghost" data-act="goDay" data-key="'+e+'" data-v="'+t+'">'+n+"</button>").join("")+'<button type="button" class="icon-button" id="summary-more" data-act="summaryMenu" aria-label="当天记录的更多操作" aria-haspopup="dialog">⋯</button></footer>'
}let ba=null,ka=0,xa=null,Sa=false,Ia=false,Ea=false,Da=null;const Oa=()=>fe==="more"&&!he&&!Yn().section;const Aa=()=>window.matchMedia("(min-width:1024px)").matches;function ja(){ka++;if(ba){
ba.skipTransition();ba=null}document.documentElement.classList.remove("summary-transition");["#day-summary","#summary-body","#summary-date"].forEach(e=>{const t=L(e)
;if(t)t.getAnimations().forEach(e=>e.cancel())})}function Ca(){document.querySelectorAll("#month-scroller .cday").forEach(e=>{const t=e.dataset.key===ye.moreDay;e.classList.toggle("sel",t)
;e.setAttribute("aria-pressed",String(t))})}function qa(){const e=L("#month-scroller");if(!e.clientWidth)return;Sa=true;e.scrollTo({left:e.clientWidth,behavior:"instant"})
;[...e.children].forEach((e,t)=>e.inert=t!==1);if(e.children[1])e.style.height=e.children[1].scrollHeight+"px";requestAnimationFrame(()=>requestAnimationFrame(()=>Sa=false))}function Ma(){
const e=ye.moreMonth||B().slice(0,7),t=L("#month-scroller"),n=document.activeElement,a=n&&n.dataset.mode==="more"&&n.dataset.key
;if(!t.children.length)t.innerHTML='<div class="month-page"></div>'.repeat(3);[...t.children].forEach((t,n)=>{const a=ha(Zn(e,n-1),"more");if(t.innerHTML!==a)t.innerHTML=a})
;L("#review-month").textContent=+e.slice(0,4)+"年"+ +e.slice(5,7)+"月";L("#review-month-next").disabled=e>=z(B(),1).slice(0,7);if(xa!==e){xa=e;qa()
}else if(t.children[1])t.style.height=t.children[1].scrollHeight+"px";if(a){const e=t.querySelector('[data-key="'+a+'"]');if(e&&!e.closest("[inert]"))e.focus({preventScroll:true})}}function Ta(){
const e=Oa()&&!!ye.moreDay,t=L("#day-summary"),n=L("#summary-content"),a=L("#desktop-summary"),s=Aa();if(!e){if(t.open)t.close();n.innerHTML="";n.dataset.day=""
;document.body.classList.remove("summary-open");L("#summary-placeholder").hidden=false;return}const i=s?a:t;if(n.parentElement!==i){if(t.open)t.close();i.appendChild(n)}
const r=n.dataset.day===ye.moreDay,o=ki(n),c=r&&L("#summary-body")?L("#summary-body").scrollTop:0,l=wa(ye.moreDay);if(n.innerHTML!==l){n.innerHTML=l;const e=wi(n,o.focus);if(e)e.focus({
preventScroll:true})}n.dataset.day=ye.moreDay;if(L("#summary-body"))L("#summary-body").scrollTop=c;L("#summary-placeholder").hidden=true;document.body.classList.toggle("summary-open",!s);if(s){
if(t.open)t.close()}else if(!t.open){const e=document.activeElement;t.show();if(e&&e.isConnected)e.focus({preventScroll:true});if(!xs())t.animate([{transform:"translateY(100%)"},{
transform:"translateY(0)"}],{duration:280,easing:"cubic-bezier(.2,.8,.2,1)"})}}function Na(){if(Aa()||!L("#day-summary").open)return;const e=L('#month-scroller .cday[data-key="'+ye.moreDay+'"]')
;if(!e||e.closest("[inert]"))return;const t=e.getBoundingClientRect(),n=window.innerHeight-L("#day-summary").offsetHeight-12;if(t.bottom>n)window.scrollBy({top:t.bottom-n,behavior:"instant"
});else if(t.top<8)window.scrollBy({top:t.top-8,behavior:"instant"})}function La(){const e=L("#more-shell"),t=e.hidden,n=Oa();e.hidden=!n;if(!n){Ta();return}
if(!ye.disclosureSeen.has("calendar:legend")){hi("calendar:legend",!Rs.legendSeen);Rs.legendSeen=true;fa()}L("#memo-entry").innerHTML=To();const a=Ps("calendar:legend","calendar-legend","图例",ya())
;if(L("#calendar-legend-wrap").innerHTML!==a)L("#calendar-legend-wrap").innerHTML=a;Ma();if(t)qa();Ta()}function _a(e){if(!te(e)||e>z(B(),1))return;if(e===ye.moreDay){Ra();return}
const t=ye.moreDay,n=t&&e<t?-1:1;ja();const a=ka;ye.moreDay=e;history.replaceState(null,"",$n(e));Ca();const s=()=>{if(a!==ka)return;Ta();Na();const t=L('#month-scroller .cday[data-key="'+e+'"]')
;if(t)t.focus({preventScroll:true});L("#view-status").textContent="已切换到 "+U(e)+" "+K(e)};document.documentElement.dataset.dir=n<0?"prev":"next";if(t&&document.startViewTransition&&!xs()){
document.documentElement.classList.add("summary-transition");const e=document.startViewTransition(s);ba=e;e.ready.catch(()=>{});e.finished.catch(()=>{}).finally(()=>{if(a===ka){ba=null
;document.documentElement.classList.remove("summary-transition")}})}else{s();if(t){const e=L("#summary-body");if(e&&e.animate)e.animate(xs()?[{opacity:0},{opacity:1}]:[{opacity:0,
transform:"translateX("+n*24+"px)"},{opacity:1,transform:"translateX(0)"}],{duration:xs()?100:200,easing:"ease-out"})}}const i=L('#month-scroller .cday[data-key="'+e+'"]');if(i&&!xs())i.animate([{
transform:"scale(.85)"},{transform:"scale(1)"}],{duration:120,easing:"ease-out"})}function Ra(e=false,t=true){const n=ye.moreDay;if(!n)return;ja();const a=ka;ye.moreDay=null
;if(fe==="more"&&!Yn().section)history.replaceState(null,"","#more");Ca();const s=()=>{if(a!==ka)return;Ta();if(t){const e=L('#month-scroller .cday[data-key="'+n+'"]');if(e)e.focus({preventScroll:true
})}};const i=L("#day-summary");if(!e&&!xs()&&i.open){const e=i.animate([{transform:"translateY(0)"},{transform:"translateY(100%)"}],{duration:200,easing:"cubic-bezier(.4,0,1,1)",fill:"forwards"})
;e.finished.then(()=>{e.cancel();s()}).catch(()=>{})}else s()}function Ha(e){const t=Zn(ye.moreMonth||B().slice(0,7),e);if(t>z(B(),1).slice(0,7)){qa();return}Ra(true,false);Ia=false;ye.moreMonth=t
;render();qa();[L("#month-scroller").children[1],L("#review-month")].forEach(t=>{if(t&&t.animate){t.getAnimations().forEach(e=>e.cancel());t.animate(xs()?[{opacity:0},{opacity:1}]:[{opacity:0,
transform:"translateX("+(e<0?-32:32)+"px)"},{opacity:1,transform:"translateX(0)"}],{duration:xs()?100:180,easing:"ease-out"})}});L("#view-status").textContent="已切换到 "+L("#review-month").textContent}
function Pa(){if(!Oa()||Sa||Ea)return;const e=L("#month-scroller"),t=Math.round(e.scrollLeft/e.clientWidth);if(!Ia){if(t!==1)qa();return}Ia=false;if(t!==1)Ha(t-1)}function Ba(){
const e=L("#day-actions");if(e.open)e.close();const t=e.dataset.from==="review"?document.querySelector('[data-act="reviewMenu"]'):L("#summary-more");if(t)t.focus({preventScroll:true})}
function za(e=true){const t=L("#hyp-actions"),n=t.dataset.id;if(t.open)t.close();if(e){const e=Array.from(document.querySelectorAll('[data-act="hypMenu"]')).find(e=>e.dataset.id===n);if(e)e.focus({
preventScroll:true})}}function Ja(e){const t=S.hyps[e];if(!t)return;const n=L("#hyp-actions");n.dataset.id=e
;n.innerHTML='<div class="row"><h2 id="hyp-actions-title">'+Gt(t)+' · 更多操作</h2><button type="button" class="icon-button" data-act="hypMenuClose" aria-label="关闭假设操作面板">×</button></div><button type="button" class="btn ghost" data-act="hypAct" data-id="'+_(e)+'" data-v="evs">修改证据</button><button type="button" class="btn ghost" data-act="hypAct" data-id="'+_(e)+'" data-v="rev">缩小条件 / 改写</button><button type="button" class="btn ghost" data-act="hypStatus" data-id="'+_(e)+'" data-v="'+(t.status==="solid"?"test":"solid")+'">'+(t.status==="solid"?"退回待验证":"升为较可信")+'</button><button type="button" class="btn ghost danger" data-act="hypAct" data-id="'+_(e)+'" data-v="del">删除</button>'
;n.showModal()}function Fa(){const e=["light","dark"].includes(Rs.theme)?Rs.theme:"system"
;return ua()+'<h1 class="h">设置</h1><div class="settings-stack">'+Ic()+fi()+St()+al()+ld()+'<section class="card"><h2 class="stage">显示</h2><div class="theme-options" role="group" aria-label="主题">'+[["system","跟随系统"],["light","浅色"],["dark","深色"]].map(([t,n])=>'<button type="button" data-act="theme" data-v="'+t+'" aria-pressed="'+(e===t)+'">'+n+"</button>").join("")+'</div></section><section class="card"><h2 class="stage">关于</h2><p class="fine">自我观察本 · <span class="mono">'+M+'</span></p><p class="fine">溪流之上 · 记录保存在当前浏览器。换设备前请导出完整备份并重新检查文件。</p></section></div>'
}function Ua({type:e,id:t}){if(e==="event")return S.events[t];if(e==="hyp")return S.hyps[t];if(e!=="day"||typeof t!=="string")return;const n=t.slice(0,10),a=S.days[n]?.evening
;if(a&&t===(a.sourceId||n))return a}function Wa(e){const t=Ua(e);if(!t)return re("这份记录已删除。");if(e.type==="hyp"){ye.hypFilter="all";ye.focusHyp=e.id;ye.designBack=location.hash;location.hash="#hyps"
;return}const n=e.type==="event";const a=n?e.id:e.id.slice(0,10);const s=n?"event":t.mode==="std"?"evening":"min";Va(s,a,null,true)}function Ka(e,t){
return'<button type="button" class="linkbtn review-saved-remind" data-act="savedRemind" data-type="'+e+'" data-id="'+_(t)+'">下次提醒我</button>'}function Va(e,t,n,a=false){const s=e+":"+t
;let i=!a&&ve[s]?Y(ve[s]):null;if(!i){if(e==="morning")i={change:"",emotion:"",specific:"",hid:null};if(e==="evening"||e==="min"){const n=S.days[t]
;if(n&&n.evening&&n.evening.mode===(e==="evening"?"std":"min"))i=Y(n.evening.raw||{});else i={R:{},A:{},C:{},D:{op:"new"},E:{},after:""};i.R||={};(n?.preds||[]).forEach(e=>{if(!i.R[e.id])i.R[e.id]={
r:e.result||"",a:e.actual||""}})}if(e==="capture"){if(n){i=Y(n);i.more=true}else i={fact:"",emos:[],inten:0,quote:"",body:[],did:"",wanted:"",care:"",tags:[],more:false}}if(e==="week"){
const e=S.weeks[t];i=e?Y(e):{dir:"",said:["","",""],did:["","",""],was:"",saw:""}}if(e==="import")i={text:"",a:null,err:null,mode:null,tmr:true};if(e==="event"){if(S.events[t])i=Y(S.events[t]);else{
i={title:"",date:B(),capRef:null,facts:"",quote:"",emos:[],inten:0,body:[],expect:"",gap:"",fork:"",alt:"",why:"",care:"",friend:"",D:{op:"new"},nextIf:"",nextThen:"",after:""}
;if(t.startsWith("new|")){const e=t.split("|");$t(i,e[1],e[2])}}}}if(e==="event"){if(!i.D||typeof i.D!=="object")i.D={op:"new"};if(!i.D.op)i.D.op="new";i._del=false}
if((e==="evening"||e==="min"||e==="event")&&i.D&&!i.D.str)i.D.str="strong";if(e==="import"){i.a=null;i.err=null;i.mode=null;i.tmr=true}if(e==="evening"||e==="min"){["R","A","C","E"].forEach(e=>{
if(!i[e]||typeof i[e]!=="object")i[e]={}});if(!i.D||typeof i.D!=="object")i.D={op:"new"};if(!i.D.op)i.D.op="new"}if(e==="evening"||e==="min"){
for(const e of S.days[t]?.preds||[])if(!i.R[e.id])i.R[e.id]={r:e.result||"",a:e.actual||""}}ye.deleteReview=null;if(["event","evening","min"].includes(e)){
const n=e==="event"?S.events[t]:S.days[t]?.evening;const a=n?n.reviewRevision||n._t||n.edited||n.at||n.updated||n.created||"legacy":null;if(!Object.hasOwn(i,"_reviewBase"))i._reviewBase=a
;if(i._reviewBase!==a)i._reviewConflict=true}he={type:e,key:t,data:i,dirty:false,fromDesign:a};render();window.scrollTo(0,0)}function Ya(e){if(he){const t=he.type+":"+he.key;if(e&&he.dirty){
ve[t]=he.data;if(!Ct()){re("草稿没存成功，请先保留这个页面。");return false}}if(!e){delete ve[t];Ct()}}he=null;return true}function $a(e,t,n,a,s){
return'<div class="f"><label for="f-'+e+'">'+t+'</label><textarea id="f-'+e+'" data-f="'+e+'" rows="'+(s||2)+'" placeholder="'+_(n||"")+'">'+_(se(he.data,e)||"")+"</textarea>"+(a?'<div class="hint">'+a+"</div>":"")+"</div>"
}function Ga(e,t,n){return'<input type="text" id="f-'+e+'" data-f="'+e+'"'+(n?' data-live="'+n+'"':"")+' placeholder="'+_(t||"")+'" value="'+_(se(he.data,e)||"")+'">'}function Xa(e,t,n,a){
const s=se(he.data,e);return'<div class="chips">'+t.map(t=>{const i=n?(s||[]).includes(t):s===t
;return'<button type="button" class="chip '+(a||"")+(i?" on":"")+'" data-act="'+(n?"tog":"pick")+'" data-f="'+e+'" data-v="'+_(t)+'" aria-pressed="'+i+'">'+_(t)+"</button>"}).join("")+"</div>"}
function Qa(e,t){const n=se(he.data,e)
;return'<div class="seg">'+t.map(t=>'<button type="button" class="'+(n===t[0]?"on":"")+'" data-act="pick" data-f="'+e+'" data-v="'+t[0]+'" aria-pressed="'+(n===t[0])+'">'+t[1]+"</button>").join("")+"</div>"
}function Za(e){const t=O.find(t=>(e||"").includes(t));return t?"「"+t+"」这类词晚上判不了对错。换成看得见的动作或时间点。":""}function es(e){return/我就是|我这个人|我天生|我一直都/.test(e||"")?"日复盘不下性格结论。写成「在某种情况下我可能会怎样」。":""}
function ts(e,t,n){return'<header class="writing-intro"><p class="sub mono">'+(n||"")+'</p><h1 class="h">'+e+'</h1><p class="lede">'+t+"</p></header>"}const ns={morning:"写预测",evening:"标准复盘",
min:"轻量复盘",capture:"编辑随手记",event:"单件复盘",week:"周复盘",import:"导入对话"};const as={morning:"saveMorning",evening:"saveEvening",min:"saveMin",capture:"saveCap",event:"saveEvent",week:"saveWeek",
import:"impParse"};const ss=()=>!!he&&!(he.type==="capture"&&he.key==="new");function is(){const e=ss(),t=L("#writing-shell");t.hidden=!e;document.body.classList.toggle("writing-mode",e);if(!e){
document.documentElement.style.removeProperty("--writing-inset");return}const n=L('#writing-shell [data-act="cancel"]');n.textContent=he.fromDesign?"‹ 返回设计":"‹ 先放下"
;n.setAttribute("aria-label",n.textContent.slice(2)+"，保留草稿");L("#writing-title").textContent=ns[he.type];L("#writing-steps").hidden=he.type!=="evening";L("#writing-status").textContent=""
;if(he.data._reviewConflict){L("#writing-status").textContent="有更新的记录"
;L("#view").insertAdjacentHTML("afterbegin",'<p class="warn">原记录已更新。请先复制想保留的文字，再打开已保存版本。<button type="button" class="linkbtn" data-act="discardOldReview">放弃这份草稿，打开已存版本</button></p>')
;for(const e of L("#view").querySelectorAll("input,textarea"))e.readOnly=true;for(const e of L("#view").querySelectorAll("button:not([data-act=discardOldReview])"))e.disabled=true
}else if(he.fromDesign&&!he.dirty&&ve[he.type+":"+he.key]){L("#writing-status").textContent="已保存的原文"
;L("#view").insertAdjacentHTML("afterbegin",'<p class="fine">这里显示已存原文，另有未提交的草稿。<button type="button" class="linkbtn" data-act="loadReviewDraft">接着写草稿</button></p>')
;for(const e of L("#view").querySelectorAll("input,textarea,button:not([data-act=loadReviewDraft])"))e.disabled=true}
const a=he.type==="import"&&he.data.a?"impCommit":as[he.type],s=L('#view [data-act="'+a+'"]');if(s){const e=s.parentElement,t=document.createElement("div");t.id="writing-actions"
;t.className="writing-actions";t.setAttribute("aria-label","保存操作");t.append(s);L("#view").append(t);if(!e.children.length)e.remove()}
if(he.type==="evening")Array.from(L("#view").querySelectorAll(".sec-h")).forEach((e,t)=>{e.id="writing-"+String.fromCharCode(65+t);e.dataset.writingSection=String.fromCharCode(65+t);e.tabIndex=-1})
;L("#view").querySelectorAll(".hint:not(.why-note .hint)").forEach((e,t)=>{const n=parseFloat(getComputedStyle(e).lineHeight);if(e.getBoundingClientRect().height<=n+2)return
;const a="why:"+he.type+":"+he.key+":"+t,s=document.createElement("details"),i=document.createElement("summary");s.className="why-note";s.dataset.uiOpen=a;s.open=ye.open.has(a);i.textContent="为什么这样问？"
;e.before(s);s.append(i,e)});rs();nu()}function rs(){if(!ss()||he.type!=="evening")return
;const e=L("#writing-shell").getBoundingClientRect().bottom+24,t=Array.from(L("#view").querySelectorAll("[data-writing-section]"));let n="A"
;for(const a of t)if(a.getBoundingClientRect().top<=e)n=a.dataset.writingSection;L("#writing-steps").querySelectorAll("button").forEach(e=>{
if(e.dataset.v===n)e.setAttribute("aria-current","step");else e.removeAttribute("aria-current")})}function os(){if(!ss())return;const e=document.activeElement
;if(!e||!e.matches("#view input,#view textarea"))return;if(document.body.dataset.leaf==="writing"){const t=L("#view"),n=t.getBoundingClientRect()
;const a=n.top+6,s=n.bottom-(L("#writing-actions")?.offsetHeight||0)-8;const i=e.getBoundingClientRect();if(i.top<a||i.height>s-a)t.scrollTop+=i.top-a;else if(i.bottom>s)t.scrollTop+=i.bottom-s;return
}
const t=window.visualViewport,n=t?t.height+t.offsetTop:innerHeight,a=L("#writing-actions"),s=e.getBoundingClientRect(),i=L("#writing-shell").getBoundingClientRect().bottom+8,r=n-(a?a.offsetHeight:64)-8
;if(s.top<i||s.bottom>r){e.scrollIntoView({block:s.height>r-i?"start":"nearest",behavior:"auto"})
;const t=e.getBoundingClientRect(),n=t.top<i?t.top-i:Math.min(Math.max(0,t.bottom-r),Math.max(0,t.top-i));if(n)window.scrollBy({top:n,behavior:"auto"})}}let cs=null
;L("#view").addEventListener("scroll",rs,{passive:true});window.addEventListener("scroll",()=>{if(cs)return;cs=requestAnimationFrame(()=>{cs=null;rs()})},{passive:true});function ls(){
if(he&&he.dirty){ve[he.type+":"+he.key]=he.data;Ct()}}window.addEventListener("pagehide",ls);document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden")ls()})
;function ds(){const e=he.key,t=he.data,n=new Date,a=B(),s=n.getHours();const i=e===a&&(s>=12||s<4);const r=S.days[e]||$(e)
;let o=ts("对"+(e===a?"今天":U(e))+"的自己下几个预测","写错了正好。晚上最值钱的就是落空的那一条。",U(e)+" "+K(e));if(i)o+='<p class="fine" style="margin:0 0 12px">现在 '+R(s)+":"+R(n.getMinutes())+"。从现在到今晚的事都可以预测，已经发生的不算。</p>"
;o+='<div class="card">';if(r.preds?.length)o+='<div class="lab">已经写下的</div><ul class="preds">'+r.preds.map(t=>Ln(t,e,false)).join("")+"</ul>"
;if((t.avoid||"").trim())o+='<div class="note"><div class="lab">旧问题草稿：最可能拖着不做的事</div><p class="fine">'+_(t.avoid)+'</p><p class="fine">这段原文留给你参考，请在下面改写成你认为会发生的改变。</p></div>'
;o+=$a("change","今天最有可能做出改变的一件事","比如：下午 3 点前打开作业文档，写完第一段","写你真觉得会发生的，不是希望发生的。要能在今晚判对错。");o+=$a("emotion","最可能让我情绪起伏的场合或人","比如：下午的小组讨论")
;o+='<div class="f"><label for="f-specific">一条具体的预测</label><textarea id="f-specific" data-f="specific" data-live="vague" rows="2" placeholder="我会在 10 点前 ___ / 在 ___ 的时候，我会 ___">'+_(t.specific)+'</textarea><div class="warn" id="w-specific">'+Za(t.specific)+"</div>"
;const c=Ft().filter(e=>e.status==="test").slice(0,6)
;if(c.length)o+='<div class="hint">或者从清单里挑一条「待验证」的来测：</div><div class="chips">'+c.map(e=>'<button type="button" class="chip'+(t.hid===e.id?" on":"")+'" data-act="testHyp" data-id="'+e.id+'">'+Gt(e)+" · "+_(ee(e))+"</button>").join("")+"</div>"
;o+='</div><p class="fine">唯一的要求：晚上能判对错。「今天会很充实」判不了；「组会上我不会主动发言」判得了。</p>';o+='<div class="row"><button type="button" class="btn" data-act="saveMorning">存下预测</button></div></div>';return o}
function us(){const e=he.key,t=he.data,n=S.days[e]||$(e),a=!!(n.evening&&n.evening.mode==="std");const s=(n.caps||[]).slice().sort((e,t)=>e.at.localeCompare(t.at))
;let i=ts("晚上复盘 · 标准版","从一件记得的事写起，哪一栏都可以留空。",U(e)+" "+K(e));i+='<div class="card"><div class="sec">';i+='<div class="sec-h"><span class="mono">A</span>事实<span class="t">3 分钟 · 只写发生了什么</span></div>'
;i+='<div class="f"><div class="lab">今天时间最多的三块</div>'+Ga("A.b0","第一块")+Ga("A.b1","第二块")+Ga("A.b2","第三块")+"</div>";i+=$a("A.self","没人要求、我自己主动做的事","","")
;i+='<div class="sec-h"><span class="mono">B</span>'+(n.preds.length?"对照":"意外回看")+'<span class="t">2 分钟</span></div>';if(n.preds?.length){
i+=n.preds.map(e=>'<div class="f"><div class="pred'+(t.R[e.id]&&t.R[e.id].r&&t.R[e.id].r!=="hit"?" r-miss":"")+'"><div class="pk"><span>'+w[e.kind]+'</span><span class="mono">'+b[e.src]+'</span></div><div class="pt">'+_(e.text)+"</div></div>"+'<div class="row">'+Qa("R."+e.id+".r",[["hit","对"],["miss","落空"],["half","一半"]])+"</div>"+Nn(e,t.R[e.id]&&t.R[e.id].r)+Ga("R."+e.id+".a","实际怎样")+"</div>").join("")
}else{i+=$a("surprise","今天哪一刻，你的反应出乎自己意料？","","没有事前预测，这条可能被事后的解释修饰过，周复盘里会标成弱证据。")}i+='<div class="sec-h"><span class="mono">C</span>深挖一个时刻<span class="t">5–8 分钟</span></div>';const r=Ut(e)
;if(r.length)i+='<p class="fine">今天已经单独复盘过「'+_(r.map(e=>e.title).join("」「"))+"」。这一节可以挑别的时刻，也可以跳过。</p>";const o=[];n.preds.forEach(e=>{const n=t.R[e.id]&&t.R[e.id].r
;if(n==="miss"||n==="half")o.push(["pred:"+e.id,"落空："+e.text])});s.forEach(e=>o.push(["cap:"+e.id,F(e.at)+" "+((e.emos||[]).join("·")||"")+" "+(e.fact||e.quote||"")]));j.forEach(e=>o.push(["m:"+e,e]))
;i+='<div class="lab">选哪一刻（优先选落空的那条）</div><div class="chips">'+o.map(e=>'<button type="button" class="chip'+(t.C.src===e[0]?" on":"")+'" data-act="moment" data-v="'+_(e[0])+'">'+_(e[1].length>26?e[1].slice(0,26)+"…":e[1])+"</button>").join("")+"</div>"
;i+=$a("C.fact","像摄像机一样写：在哪、谁在、说了什么、我做了什么","");i+=$a("C.quote","那一刻脑子里的原话，逐字","比如：再找几篇相关的","",1);i+=$a("C.body","身体的感觉","","",1);i+=$a("C.did","我做了什么；想做但没做的是什么","")
;i+=$a("C.care","这件事碰到了我在乎的什么","被否定？被打断？被认可？失去掌控？","问「它碰到了什么」，得到的是关于你的信息；问「我怎么这么脆弱」，只得到一句自责。");i+=$a("C.third","用第三人称、用自己的名字写一句","___ 在 ___ 的时候 ___","用名字回看自己，情绪卷入更少，更容易看清。")
;i+='<div class="sec-h"><span class="mono">D</span>想记下一条假设吗？<span class="t">可选</span></div>';if(a&&n.evening.D&&n.evening.D.line){
i+='<div class="hyp">'+_(n.evening.D.text||"已保存假设")+'</div><p class="fine">这里保留当时写下的假设。可在「假设」里查看最新内容。</p>'}else{const e=Ft();i+=Qa("D.op",[["new","新假设"],["old","给已有的一条记证据"],["none","今天没看出新东西"]])
;if(t.D.op==="new"){
i+='<div class="pair"><span>在</span>'+Ga("D.sit","什么情况下（比如：计划被临时打乱后）","hyp")+"<span>我可能会</span>"+Ga("D.rea","怎样（比如：放弃当天剩下的全部计划）","hyp")+'</div><div class="warn" id="w-hyp">'+es((t.D.sit||"")+(t.D.rea||""))+"</div>"
;i+=$a("D.ev","今日证据","一句话，指向上面的事实","",1)+rn()}else if(t.D.op==="old"){if(!e.length)i+='<p class="fine">清单还是空的，先写一条新假设。</p>';else{
i+='<div class="chips">'+e.map(e=>'<button type="button" class="chip'+(t.D.hid===e.id?" on":"")+'" data-act="pick" data-f="D.hid" data-v="'+e.id+'">'+Gt(e)+" · "+_(ee(e))+"</button>").join("")+"</div>"
;i+='<div class="lab">今天的事对它来说是</div>'+Qa("D.kind",[["sup","支持"],["con","反例"]]);i+=$a("D.ev","证据","一句话","",1)+rn()}}}
i+='<div class="sec-h"><span class="mono">E</span>明天<span class="t">30 秒 · 可选</span></div>';i+=$a("E.watch","明天留意：在什么情况下，我会不会怎样","","",1);i+=$a("E.tmr","给明天出一道题（一条能判对错的预测）","明早打开就能看到，不用再想","",1)
;i+='<div class="warn" id="w-tmr">'+Za(t.E.tmr)+"</div>";i+=ii()+ri()+oi(n);i+='<div class="row"><button type="button" class="btn" data-act="saveEvening">写完了</button></div>';i+="</div></div>";return i
}function ps(){return'<div class="f"><div class="lab">此刻的感受（可选）</div>'+Qa("after",[["light","轻一点"],["same","差不多"],["heavy","更沉了"]])+'<div class="hint">连着三次「更沉了」，首页会提醒你换个写法。</div></div>'}function fs(){
const e=he.key,t=he.data,n=B(),a=S.days[e]||$(e),s=e<n;let i=ts(s?"补记"+U(e):"给今天，留两句话",s?"只写印象最深的一刻就好。":"记下一刻，也可以只写一句话。",U(e)+" "+K(e));i+='<div class="card">';if(a.preds?.length){
i+='<div class="lab">预测对了吗（点一下就行）</div>'+a.preds.map(e=>'<div class="f"><div class="pt" style="font-size:14px">'+_(e.text)+"</div>"+Qa("R."+e.id+".r",[["hit","对"],["miss","落空"],["half","一半"]])+Nn(e,t.R[e.id]&&t.R[e.id].r)+"</div>").join("")
}i+=$a("q1",(s?"那天":"今天")+"哪一刻的我，和我以为的自己不一样？","例如：以为自己会一直拖着，结果开始五分钟后，反而不想停了。");i+='<p class="hint friend-hint">如果是朋友经历了今天，你会怎样看待他？</p>';i+=$a("q2","那一刻，我在乎的是什么？","是被理解、能自己做主，还是想把事情做好？")
;i+='<details class="journal-disclosure"'+yi("day:"+he.key+":min-hyp",!!(t.D.sit||t.D.rea))+'><summary>想再往前一步？<small>留一条待验证的发现</small></summary><div class="f"><div class="lab">写成一条假设（可选）</div><div class="pair"><span>在</span>'+Ga("D.sit","什么情况下","hyp")+"<span>我可能会</span>"+Ga("D.rea","怎样","hyp")+'</div><div class="warn" id="w-hyp">'+es((t.D.sit||"")+(t.D.rea||""))+"</div></div>"
;i+='<p class="fine">没看出规律也没关系。这一栏可以空着，等以后再回来验证。</p></details>';i+=ii()+ri()+oi(a);i+='<div class="row"><button type="button" class="btn" data-act="saveMin">收好这一页</button></div></div>';return i}
function ms(e,t,n,a){const s=fe+":"+(fe==="more"?Yn().day||ye.moreDay:me)+":"+e,i=ye.open.has(s)
;return'<div class="capture-fold"><button type="button" class="capture-toggle" data-act="captureToggle" data-ui-open="'+_(s)+'" data-open-label="'+_(t)+'" data-close-label="'+_(n)+'" aria-expanded="'+i+'" aria-controls="'+e+'"><span class="capture-label">'+_(i?n:t)+'</span><span class="capture-sign" aria-hidden="true">'+(i?"−":"＋")+'</span></button><div class="stack capture-overflow" id="'+e+'"'+(i?"":" hidden")+">"+a+"</div></div>"
}let hs=null,ys=0,vs=null,gs=null,ws=false,bs=false,ks=false;const xs=()=>window.matchMedia("(prefers-reduced-motion: reduce)").matches
;const Ss=e=>parseFloat(getComputedStyle(document.documentElement).getPropertyValue(e))||200;function Is(){
return["tl","pred","review","capture"].includes(fe)&&(!he||he.type==="capture"&&he.key==="new")}function Es(){++ys;if(hs){hs.skipTransition();hs=null}
document.documentElement.classList.remove("day-transition");[L("#view"),L("#day-label")].forEach(e=>{e.classList.remove("enter-prev","enter-next");e.getAnimations().forEach(e=>e.cancel())})}
function Ds(e){const t=e<0?"enter-prev":"enter-next";[L("#view"),L("#day-label")].forEach(e=>{e.classList.remove("enter-prev","enter-next");if(xs()){if(e.animate)e.animate([{opacity:0},{opacity:1}],{
duration:100})}else{void e.offsetWidth;e.classList.add(t)}})}function Os(e,t=false){if(!te(e)||fe!=="tl"&&e>z(B(),1)||e===me)return;const n=e<me?-1:1;Es();const a=ys;me=e
;if(fe==="tl")history.replaceState(null,"","#tl?date="+e);ye.cal=false;const s=L("#workspace").getBoundingClientRect().top+window.scrollY;if(window.scrollY>s)window.scrollTo({top:s,behavior:"instant"
});document.documentElement.dataset.dir=n<0?"prev":"next";const i=()=>{if(a!==ys)return;ye.weekFromScroll=t;render();ye.weekFromScroll=false};if(document.startViewTransition&&!xs()){
document.documentElement.classList.add("day-transition");const e=document.startViewTransition(i);hs=e;e.ready.catch(()=>{});e.finished.catch(()=>{}).finally(()=>{if(a===ys){hs=null
;document.documentElement.classList.remove("day-transition")}})}else{i();Ds(n)}}function As(){return'<div class="week-page"><span class="week-selection" aria-hidden="true"></span>'+Array.from({
length:7},()=>'<button type="button" class="week-day" data-act="weekPick"><span class="week-wd"></span><b></b><i aria-hidden="true"></i></button>').join("")+"</div>"}
const js=()=>fe==="tl"?H(new Date):B();const Cs=()=>z(B(),1);function qs(e,t){const n=js(),a=Cs(),s=Math.round((P(me)-P(t))/864e5);const i=e.querySelector(".week-selection");i.hidden=s<0||s>6
;i.style.setProperty("--i",s);e.querySelectorAll(".week-day").forEach((e,s)=>{const i=z(t,s),r=["std","min","part"].includes(Rt(i,n)),o=i===me;e.dataset.key=i;e.disabled=i>a
;e.classList.toggle("selected",o);e.classList.toggle("today",i===n);e.classList.toggle("recorded",r);e.setAttribute("aria-pressed",String(o))
;if(i===n)e.setAttribute("aria-current","date");else e.removeAttribute("aria-current");e.setAttribute("aria-label",U(i)+" "+K(i)+(o?"，已选中":"")+(r?"，有记录":""))
;e.querySelector(".week-wd").textContent="一二三四五六日"[s];e.querySelector("b").textContent=+i.slice(8)})}function Ms(e){const t=L("#week-scroller");vs=e;gs=null;ws=true;[...t.children].forEach((t,n)=>{
qs(t,z(e,(n-1)*7));t.inert=n!==1});t.scrollTo({left:t.clientWidth,behavior:"instant"});requestAnimationFrame(()=>{ws=false})}function Ts(){const e=L("#week-shell"),t=L("#week-scroller"),n=J(me)
;if(!t.children.length)t.innerHTML=As().repeat(3);if(e.hidden)return;if(gs){Ms(gs.base)}if(!vs||ye.weekFromScroll||xs())Ms(n);else if(n!==vs){const e=n<vs?0:2;qs(t.children[e],n);gs={base:n}
;t.scrollTo({left:e*t.clientWidth,behavior:"smooth"})}else[...t.children].forEach((e,t)=>qs(e,z(n,(t-1)*7)));L("#week-range").textContent=W(n)+" – "+W(z(n,6));L("#week-next").disabled=n>=J(Cs())}
function Ns(){const e=L("#week-scroller");if(ws||ks||L("#week-shell").hidden||!e.clientWidth)return;if(gs){Ms(gs.base);return}if(!bs){if(Math.abs(e.scrollLeft-e.clientWidth)>1)Ms(J(me));return}
bs=false;const t=Math.round(e.scrollLeft/e.clientWidth);if(t!==1){const e=z(me,(t-1)*7),n=Cs();Os(e>n?n:e,true);if(e===me)Ms(J(me))}}function Ls(e){const t=L("#week-scroller");if(gs)Ms(gs.base)
;const n=z(me,e*7),a=Cs();if(e>0&&J(me)>=J(a))return;if(xs())Os(n>a?a:n,true);else{bs=true;t.scrollTo({left:(e<0?0:2)*t.clientWidth,behavior:"smooth"})}}function _s(){
const e=Is(),t=e&&fe!=="capture",n=L("#day-shell");const a=L("#week-shell").hidden;n.hidden=!e;L("#week-shell").hidden=!t;if(t&&a)vs=null;L("#workspace").classList.toggle("has-week",t)
;L("#app").dataset.route=fe;if(!e)return;const s=js(),i=me===s?"今天":me===z(s,-1)?"昨天":me===z(s,1)?"明天":"";L("#day-number").textContent=U(me);L("#day-weekday").textContent=K(me)
;L("#day-relative").textContent=i;L("#day-relative").hidden=!i;L("#day-next").disabled=fe!=="tl"&&me>=z(s,1);L("#day-today").hidden=me===s
;L("#day-label").setAttribute("aria-expanded",String(!!ye.cal));L("#day-label").setAttribute("aria-label",U(me)+" "+K(me)+"，选择日期");const r=L("#day-picker");r.hidden=!ye.cal;if(ye.cal){
const e=ea(ye.calMonth||me.slice(0,7),"pick");if(r.innerHTML!==e)r.innerHTML=e}if(t){Ts();const e=fe==="review"?Fn(me):"";if(L("#week-notes").innerHTML!==e)L("#week-notes").innerHTML=e}}let Rs={};try{
Rs=JSON.parse(y.getItem("stream20-ui")||"{}")||{}}catch(e){}if(typeof Rs!=="object"||Array.isArray(Rs))Rs={};function Hs(){Rs.captureUses=Math.min(3,(+Rs.captureUses||0)+1);try{
y.setItem("stream20-ui",JSON.stringify(Rs))}catch(e){}}function Ps(e,t,n,a,s={}){if(!ye.disclosureSeen.has(e))hi(e,!!s.open);const i=ye.open.has(e),r=s.close||n
;return'<div class="ui-fold '+(s.className||"")+'"><button type="button" class="fold-toggle" data-act="fold" data-ui-open="'+_(e)+'" data-open-label="'+_(n)+'" data-close-label="'+_(r)+'" aria-expanded="'+i+'" aria-controls="'+t+'"><span class="fold-label">'+_(i?r:n)+'</span><span class="fold-chevron" aria-hidden="true">›</span></button><div class="fold-grid'+(i?" is-open":"")+'" id="'+t+'" aria-hidden="'+!i+'"><div class="fold-inner"'+(i?"":" inert")+">"+a+"</div></div></div>"
}function Bs(e,t){const n=document.getElementById(e.getAttribute("aria-controls"));if(!n)return;hi(e.dataset.uiOpen,t);e.setAttribute("aria-expanded",String(t));n.classList.toggle("is-open",t)
;if(n.id==="capture-moods-more")n.parentElement.dataset.expanded=String(t);n.setAttribute("aria-hidden",String(!t));n.firstElementChild.inert=!t;const a=e.querySelector(".fold-label")
;if(a)a.textContent=t?e.dataset.closeLabel:e.dataset.openLabel;if(t)setTimeout(()=>{
if(n.isConnected&&n.classList.contains("is-open")&&n.getBoundingClientRect().top>window.innerHeight-100)e.scrollIntoView({block:"nearest",behavior:"auto"})},xs()?0:Ss("--t-base"))}function zs(e,t){
return e+"|"+t}const Js=new Map;function Fs(e,t){return!Js.has(zs(e,t.id))}function Us(e,t){if(!Fs(t,e))return""
;const n="cap:"+zs(t,e.id),a=ye.open.has(n),s="cap-panel-"+encodeURIComponent(zs(t,e.id));const i=e.fact||e.quote||"留下了一点感受",r=(e.emos||[]).join(" · ")
;return'<div class="cap-row-shell" data-cap-ref="'+_(zs(t,e.id))+'"><div class="cap-row-clip"><article class="cap-row'+(ye.fresh===e.id?" just-saved":"")+'"><button type="button" class="cap-compact" data-act="capExpand" data-ui-open="'+_(n)+'" data-key="'+t+'" data-id="'+_(e.id)+'" aria-expanded="'+a+'" aria-controls="'+s+'"><time class="cap-time">'+F(e.at)+'</time><span class="cap-excerpt"><span class="cap-feeling">'+_(r||"未标情绪")+Tn(e.inten||0)+'</span><span class="cap-first-line">'+_(i.split("\n")[0])+'</span></span><span class="cap-mark">'+(!e.done?'<i class="pending-dot" aria-label="还没理清"></i>':"")+'<span class="fold-chevron" aria-hidden="true">›</span></span></button><div class="fold-grid'+(a?" is-open":"")+'" id="'+s+'" aria-hidden="'+!a+'"><div class="fold-inner"'+(a?"":" inert")+">"+_n(e,t,{
actions:false
})+'<div class="cap-row-actions"><button type="button" class="linkbtn" data-act="editCap" data-key="'+t+'" data-id="'+_(e.id)+'">接着理清</button>'+ca(t,e)+'<button type="button" class="linkbtn cap-delete" data-act="deleteCap" data-key="'+t+'" data-id="'+_(e.id)+'">删除</button></div></div></div></article></div></div>'
}function Ws(e){
return $a("quote","那一刻脑子里的原话，逐字","比如：反正也来不及了","",1)+'<div class="f"><div class="lab">身体的感觉</div>'+Xa("body",I,true)+"</div>"+$a("did","我做了什么","","",1)+$a("wanted","想做但没做的","","",1)+$a("care","它碰到了我在乎的什么","被否定？被打断？被认可？失去掌控？","",1)+'<div class="f"><div class="lab">标记（方便晚上和周复盘找到它）</div>'+Xa("tags",E,true)+"</div>"
}function Ks(){const e=he.data,t=he.key!=="new",n=B(),a=t?he.key.split("|")[0]:me>n?n:me,s=!t&&a!==n;const i="capture-form:"+he.key;let r=t?ts("接着理清这一条","补上原话、身体感觉和它碰到了什么。",U(a)):""
;if(!t&&me>n)r+='<p class="capture-context">明天还没到，随手记会记在今天。</p>';if(s)r+='<p class="capture-context">补记 '+U(a)+" · 记不清的地方可以空着。</p>";r+='<section class="card capture-composer" aria-label="写一条随手记">'
;if(s)r+='<div class="f"><label for="f-time">大概几点</label><input type="time" id="f-time" data-f="time" value="'+_(e.time||"12:00")+'"></div>';r+=$a("fact",s?"那时发生了什么":"刚刚发生了什么","一句话，像摄像机拍到的那样")
;const o=e.emos||[],c=x.slice(6),l=ye.open.has(i+":moods");const d=Xa("emos",c.filter(e=>o.includes(e)),true,"selected-extra").replace(/^<div class="chips">/,"").replace(/<\/div>$/,"")
;let u='<div class="capture-emotion" data-expanded="'+l+'" role="group" aria-label="情绪"><div class="capture-moods"><span class="lab">情绪</span>'+Xa("emos",x.slice(0,6),true).replace(/^<div class="chips">/,"").replace(/<\/div>$/,"")+'<button type="button" class="chip mood-more" data-act="fold" data-ui-open="'+_(i+":moods")+'" aria-expanded="'+l+'" aria-controls="capture-moods-more">更多 <span class="fold-chevron" aria-hidden="true">›</span></button>'+d+'</div><div class="fold-grid'+(l?" is-open":"")+'" id="capture-moods-more" aria-hidden="'+!l+'"><div class="fold-inner"'+(l?"":" inert")+">"+Xa("emos",c,true)+"</div></div></div>"
;u+='<div class="capture-intensity" role="group" aria-label="情绪强度"><span class="lab">强度</span>'+Qa("inten",[[1,"1"],[2,"2"],[3,"3"],[4,"4"],[5,"5"]])+"</div>"
;const p=Ft().slice().sort((e,t)=>(e.no||0)-(t.no||0));if(e.hyp&&!S.hyps[e.hyp])e.hyp=null;if(e.hyp&&!e.hypKind)e.hypKind="sup"
;let f=p.length?'<div class="chips">'+p.map(t=>'<button type="button" class="chip'+(e.hyp===t.id?" on":"")+'" data-act="pick" data-f="hyp" data-v="'+t.id+'">'+Gt(t)+" · "+_(ne(ee(t),16))+"</button>").join("")+"</div>":'<p class="fine">清单里还没有假设，这一项可以空着。</p>'
;if(e.hyp)f+='<div class="lab">这件事对它来说是</div>'+Qa("hypKind",[["sup","支持"],["con","反例"]])+'<p class="fine">存下时会给它记一条强证据。</p>'
;r+='<div class="capture-optionals">'+Ps(i+":feeling","capture-feeling","当时的感受（可选）",u,{open:!!(o.length||e.inten)})+Ps(i+":hyp","capture-hyp","关联一条假设（可选）",f,{open:!!e.hyp
})+Ps(i+":extra","capture-extra","补充原话、身体、在乎的（可选）",Ws(e),{open:t||!!e.more})+"</div>"
;r+='<div class="capture-save"><button type="button" class="btn" data-act="saveCap"'+(ye.capSaving?" disabled":"")+">"+(ye.capSaving?"正在保存…":ye.capSaved?"已存下 ✓":t?"存好":"先存下")+"</button>"+(t?'<button type="button" class="linkbtn cap-delete" data-act="delCap">删掉这条</button>':"")+"</div></section>"
;if(!t&&(+Rs.captureUses||0)<3)r+='<p class="capture-tip">先记事实，理清可以晚点。</p>';if(t)return r
;const m=S.days[a],h=m?(m.caps||[]).filter(e=>Fs(a,e)).slice().sort((e,t)=>(Date.parse(t.at)||0)-(Date.parse(e.at)||0)):[]
;r+='<h2 class="h2 capture-list-title">'+(a===n?"今天":U(a))+" · "+h.length+" 条</h2>"
;r+=h.length?'<div class="capture-list">'+h.slice(0,3).map(e=>Us(e,a)).join("")+(h.length>3?Ps("capture:"+a+":older","capture-older","展开全部（共 "+h.length+" 条）",h.slice(3).map(e=>Us(e,a)).join(""),{
close:"收起（仅显示最近 3 条）",className:"capture-rest"}):"")+"</div>":'<p class="fine">'+(a===n?"今天还没有记。":"这一天没有随手记。")+"</p>";const y=[];if(a===n)for(let e=1;e<=14;e++){const t=z(n,-e),a=S.days[t]
;if(a)(a.caps||[]).filter(e=>!e.done&&Fs(t,e)).forEach(e=>y.push([t,e]))}if(y.length){let e="",t=null
;y.sort((e,t)=>t[0].localeCompare(e[0])||(Date.parse(t[1].at)||0)-(Date.parse(e[1].at)||0)).forEach(([n,a])=>{if(n!==t){if(t)e+="</div>"
;e+='<h3 class="pending-date">'+U(n)+" "+K(n)+'</h3><div class="capture-list">';t=n}e+=Us(a,n)});e+="</div>";r+=Ps("capture:pending","capture-pending","过去 14 天还有 "+y.length+" 条没理清",e,{
className:"capture-pending",close:"收起往日未完成（共 "+y.length+" 条）"})}return r}function Vs(){if(!he||he.type!=="capture")return;const e=L("#f-fact");if(!e)return
;const t=getComputedStyle(e),n=parseFloat(t.lineHeight),a=parseFloat(t.paddingTop)+parseFloat(t.paddingBottom)+2;e.style.height="0px"
;e.style.height=Math.min(n*6+a,Math.max(n*2+a,e.scrollHeight+2))+"px";e.style.overflowY=e.scrollHeight>n*6+a?"auto":"hidden"}function Ys(){if(ss()){os();return}const e=L(".capture-save");if(!e)return
;const t=window.visualViewport,n=t?t.height+t.offsetTop:window.innerHeight;if(e.getBoundingClientRect().bottom>n-8)e.scrollIntoView({block:"nearest",behavior:"auto"})}let $s=null,Gs=null
;function Xs(){ye.capSaved=true;clearTimeout($s);clearTimeout(Gs);$s=setTimeout(()=>{ye.capSaved=false;const e=L('[data-act="saveCap"]');if(e&&!ye.capSaving)e.textContent=he&&he.key==="new"?"先存下":"存好"
},1200);Gs=setTimeout(()=>{ye.fresh=null;document.querySelectorAll(".just-saved").forEach(e=>e.classList.remove("just-saved"))},1500)}function Qs(){const e=L("#undo-toast");e.hidden=!Js.size&&!qr.undo
;if(qr.undo){L("#undo-text").textContent=qr.undo.label;return}L("#undo-text").textContent=Js.size>1?"待删除 "+Js.size+" 条":"等待删除"}function Zs(e,t){if(!Bd()||Js.has(zs(e,t)))return
;const n=zs(e,t),a=S.days[e];if(!a||!(a.caps||[]).some(e=>e.id===t))return;const s={k:e,id:t,timer:setTimeout(()=>ei(n),5e3)};Js.set(n,s);Pe();document.querySelectorAll("[data-cap-ref]").forEach(e=>{
if(e.dataset.capRef===n){e.classList.add("is-removing");e.inert=true}});if(he&&he.type==="capture"&&he.key===n){he=null;render()}else setTimeout(()=>{if(Js.has(n))render()},xs()?0:Ss("--t-base"));Qs()
;L("#undo-cap").focus({preventScroll:true})}async function ei(e){const t=Js.get(e);if(!t)return;Js.delete(e);Pe();Qs();const n=G(t.k),a=(n.caps||[]).find(e=>e.id===t.id);try{if(a){const s=ln(t.k,{
id:t.id,hyp:null},a);n.caps=n.caps.filter(e=>e.id!==t.id);await Tr([["days",t.k,n],...s]);delete ve["capture:"+e];Ct()}}catch(e){re("这次没删成功，请稍后重试。")}render()}function ti(){
Js.forEach(e=>clearTimeout(e.timer));Js.clear();Pe();Qs();render();re("已撤销删除。");const e=L(".cap-compact");if(e)e.focus({preventScroll:true})}function ni(){
const e=he.key,t=z(e,6),n=Bt(e),a=he.data,s=B();const i=Object.keys(S.days).filter(e=>{const t=Rt(e,s);return t==="std"||t==="min"}).length
;const r=Object.values(S.hyps).some(e=>(e.history||[]).length)
;let o='<div class="row" style="justify-content:space-between;margin-bottom:6px"><button type="button" class="linkbtn" data-act="weekNav" data-v="-7">‹ 上一周</button><span class="sub mono">'+W(e)+" – "+W(t)+"</span>"+(e<J(s)?'<button type="button" class="linkbtn" data-act="weekNav" data-v="7">下一周 ›</button>':"<span></span>")+"</div>"
;o+='<h1 class="h">周复盘</h1><p class="lede">把几天的记录放在一起，看看哪些事值得再想一想。</p>'+Xn(e);o+='<div class="card"><div class="stage">这周的材料<span class="right">自动汇总</span></div>'
;o+='<div class="grid5">'+"一二三四五六日".split("").map(e=>'<div class="wd">'+e+"</div>").join("")+n.days.map(e=>'<div class="cell '+e.st+(e.k===s?" today":"")+'" title="'+U(e.k)+'"></div>').join("")+"</div>"
;o+='<div class="figs"><span>收尾<b>'+n.rec+"</b>天</span><span>预测<b>"+n.preds+'</b>条</span><span class="redb">落空<b>'+n.misses.length+"</b>条</span><span>随手记<b>"+n.capN+"</b>条</span></div>"
;const c=Object.entries(n.skips);if(c.length)o+='<p class="note">放过的原因：'+c.map(e=>_(e[0])+" ×"+e[1]).join("，")+"</p>";o+="</div>";o+='<h2 class="h2">落空的预测，排在一起看</h2>'
;if(n.misses.length||n.surprises.length){
o+='<ul class="preds">'+n.misses.map(e=>'<li class="pred r-'+e.result+'"><div class="pk"><span class="mono">'+W(e.k)+"</span><span>"+w[e.kind]+(e.src==="late"?" · "+b[e.src]:"")+'</span></div><div class="pt">'+_(e.text)+"</div>"+(e.actual?'<div class="pa">实际：'+_(e.actual)+"</div>":"")+'<span class="pen">'+k[e.result]+"</span></li>").join("")+n.surprises.map(e=>'<li class="pred r-half"><div class="pk"><span class="mono">'+W(e.k)+"</span><span>"+_(e.label||"意外回看 · 弱证据")+'</span></div><div class="pt">'+_(e.text)+"</div></li>").join("")+"</ul>"
}else o+='<p class="fine">这周还没有记下落空的预测。</p>';const l=Object.entries(n.emos).sort((e,t)=>t[1]-e[1])
;if(l.length)o+='<h2 class="h2">随手记里的情绪</h2><div class="chips">'+l.map(e=>'<span class="chip">'+_(e[0])+" ×"+e[1]+"</span>").join("")+"</div>"+(n.intN?'<p class="fine" style="margin-top:6px">平均强度 '+(n.intSum/n.intN).toFixed(1)+" / 5</p>":"")
;if(n.evs.length)o+='<h2 class="h2">这周单独复盘的事 · '+n.evs.length+'</h2><div class="stack">'+n.evs.map(la).join("")+"</div>";if(n.arcs.length){const e=[],t=[],a=[];n.arcs.forEach(n=>{
(n.applied||[]).forEach(a=>{if(a.kind==="new")e.push([n,a]);else if(a.kind==="update")t.push([n,a])});(n.data&&n.data.open_questions||[]).forEach((e,t)=>{
if(!(n.resolvedQ||[]).includes(t))a.push([n,e,t])})});o+='<h2 class="h2">这周的对话存档 · '+n.arcs.length+' 份</h2><div class="card">'
;o+='<div class="lab">新增的假设</div>'+(e.length?'<ul class="qs">'+e.map(([e,t])=>'<li><span class="hno">H'+t.no+"</span><span>"+_(t.text)+' <span class="fine">'+W(e.date)+"</span></span></li>").join("")+"</ul>":'<p class="fine">没有</p>')
;o+='<div class="lab">改写的假设</div>'+(t.length?'<ul class="qs">'+t.map(([e,t])=>'<li><span class="hno">H'+t.no+'</span><span><span class="old">'+_(t.oldText)+"</span><br>"+_(t.text)+' <span class="fine">'+W(e.date)+"</span></span></li>").join("")+"</ul>":'<p class="fine">没有</p>')
;o+='<div class="lab">还没解决的问题</div>'+(a.length?'<ul class="qs">'+a.map(([e,t,n])=>'<li><button type="button" class="qbtn" data-act="qToggle" data-id="'+e.id+'" data-v="'+n+'" aria-pressed="false" aria-label="标为已解决">✓</button><span>'+_(t)+' <span class="fine">'+W(e.date)+"</span></span></li>").join("")+"</ul>":'<p class="fine">这周的存档里没有待解的问题，或者都已经标为解决。</p>')
;o+="</div>"}o+='<h2 class="h2">这周的假设</h2><p class="muted">新增 '+n.newHyps.length+" 条 · 支持 +"+n.sup+' · <span style="color:var(--red)">反例 +'+n.con+"</span> · 改写 "+n.revised.length+" 条</p>"
;if(i>=14&&!r)o+='<p class="warn" style="margin-top:6px">最近两周没有改写过假设。有想法的话，可以再读读原来的记录。</p>';if(n.heavy>=3)o+='<p class="warn" style="margin-top:6px">这周有 '+n.heavy+" 次写完觉得更沉了。累了可以先收起这一页。</p>"
;o+='<h2 class="h2">写下来</h2><div class="card">';o+=$a("dir","同一方向的预测错误","比如：总是高估自己早上的执行力","把上面的落空排在一起：是不是总在高估或低估自己的某一方面？")
;o+='<div class="f"><div class="lab">我说我最在乎的三件事</div>'+Ga("said.0","1")+Ga("said.1","2")+Ga("said.2","3")+"</div>"
;o+='<div class="f"><div class="lab">这周时间实际去的三件事</div>'+Ga("did.0","1")+Ga("did.1","2")+Ga("did.2","3")+'<div class="hint">两边不一致不一定是坏事，也可能说明「说的」那份该改了。</div></div>'
;o+='<div class="f"><div class="lab">被动摇的旧印象</div><div class="pair"><span>以前我以为自己</span>'+Ga("was","")+"<span>这周看到</span>"+Ga("saw","")+"</div></div>";o+='<p class="fine">有新发现的话，也可以到「假设」里补充证据。</p>'
;o+='<div class="row"><button type="button" class="btn" data-act="saveWeek">存下周复盘</button>'+(S.weeks[e]?'<span class="fine">已存过，可以改了再存</span>':"")+"</div></div>";return o}function si(e,t){
if(t&&t.op!=="none"&&t.line)return'<div class="hyp">'+_(t.text||"已保存假设")+'</div><p class="fine">这里保留当时写下的假设。可在「假设」里查看最新内容。</p>';const n=Ft()
;let a=Qa("D.op",[["new","新假设"],["old","给已有的一条记证据"],["none","没看出新东西"]]);if(e.D.op==="new"){
a+='<div class="pair"><span>在</span>'+Ga("D.sit","什么情况下","hyp")+"<span>我可能会</span>"+Ga("D.rea","怎样","hyp")+'</div><div class="warn" id="w-hyp">'+es((e.D.sit||"")+(e.D.rea||""))+"</div>"
;a+=$a("D.ev","证据","当时看到或听到的事","",1)+rn()}else if(e.D.op==="old"){
if(!n.length)a+='<p class="fine">清单还是空的，先写一条新假设。</p>';else a+='<div class="chips">'+n.map(t=>'<button type="button" class="chip'+(e.D.hid===t.id?" on":"")+'" data-act="pick" data-f="D.hid" data-v="'+t.id+'">'+Gt(t)+" · "+_(ee(t))+"</button>").join("")+'</div><div class="lab">这件事对它来说是</div>'+Qa("D.kind",[["sup","支持"],["con","反例"]])+$a("D.ev","证据","一句话","",1)+rn()
}return a}function ii(){
return'<section class="review-next" aria-labelledby="next-time"><h2 id="next-time">下一次 <small>可选</small></h2>'+$a("nextIf","如果","再遇到什么情况？","",1)+$a("nextThen","我就","想试着做的一件小事","",2)+'<button class="review-remind" type="button" data-act="remind"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="M6 4q0-1 1-1h10q1 0 1 1v17l-6-4-6 4Z"/></svg>下次提醒我<span aria-hidden="true">›</span></button>'+'<p class="fine">先保存复盘，再预览出行清单。确认加入后才会提醒。</p></section>'
}function ri(){return'<details class="review-fold"'+yi("after:"+he.type+":"+he.key,!!he.data.after)+"><summary>写完的感受</summary>"+ps()+"</details>"}function oi(e){if(!e?.evening)return""
;return ye.deleteReview===he.key?'<section class="review-delete"><p>确定删除当天复盘？原文无法恢复。随手记、预测结果、已存假设及检查动作会保留，设计中将无法查看原文。</p><button class="btn red sm" type="button" data-act="deleteDayReview">确认删除</button> <button class="linkbtn" type="button" data-act="cancelDeleteDay">取消</button></section>':'<button class="linkbtn" type="button" data-act="askDeleteDay">删除当天复盘</button>'
}function ci(){const e=he.data,t=B(),n=S.events[he.key],a=!!n;const s=e.capRef&&Yt(e.capRef)
;let i='<header class="review-title"><p>'+_(U(e.date||t))+" · "+K(e.date||t)+(s?"　来自 "+_(F(s.c.at))+" 的随手记":"")+"</p><h1>回到那一刻</h1><p>想起多少就写多少，也可以只记一件事。</p></header>"
;i+='<div class="card"><div class="sec">';if(!a&&!e.capRef){const e=[];for(let n=0;n<=2;n++){const a=z(t,-n),s=S.days[a];if(s)(s.caps||[]).forEach(t=>{if(!Wt(a,t.id))e.push([a,t])})}
e.sort((e,t)=>t[1].at.localeCompare(e[1].at))
;if(e.length)i+='<div class="f"><div class="lab">从随手记里挑一件（可选）</div><div class="chips">'+e.slice(0,6).map(e=>'<button type="button" class="chip" data-act="evCap" data-v="'+e[0]+"|"+e[1].id+'">'+_((e[0]===t?"":W(e[0])+" ")+F(e[1].at)+" "+(e[1].fact||e[1].quote||"").slice(0,16))+"</button>").join("")+"</div></div>"
}const r=(e,t,n,a=false)=>'<details class="review-fold"'+yi("event:"+he.key+":"+e,a)+"><summary"+(e==="hyp"?' id="review-hypothesis"':"")+">"+t+"</summary>"+n+"</details>"
;i+=$a("facts","发生了什么？","写下眼前发生的事。","",3);i+=$a("quote","当时我在想什么？","还记得那句话吗？","",2);i+=$a("fork","我做了什么选择？","也可以写下没有做的事。","",2)
;i+=r("meta","标题和日期",'<div class="f"><label for="f-title">标题</label>'+Ga("title","留空时取经过的第一句")+'</div><div class="f"><label for="f-date">发生在哪天</label><input type="date" id="f-date" data-f="date" value="'+_(e.date)+'" max="'+t+'"></div>')
;i+=r("feel","当时的感受与在意的事",'<div class="f"><div class="lab">当时的情绪</div>'+Xa("emos",x,true)+'<div class="lab">强度（可选）</div>'+Qa("inten",[[1,"1"],[2,"2"],[3,"3"],[4,"4"],[5,"5"]])+"</div>"+'<div class="f"><div class="lab">身体的感觉</div>'+Xa("body",I,true)+"</div>"+$a("care","有什么是我在乎的？")+$a("friend","如果朋友也遇到这件事，我会怎样看待他？"))
;i+=r("expect","当初的预期与其他选择",$a("expect","事前我以为会怎样？")+$a("gap","实际和预期有何不同？")+$a("alt","当时还有什么别的做法？")+$a("why","没选它的原因是什么？"))
;i+=r("hyp","我可能有怎样的行为规律？",si(e,n?.Dres),!!(e.D.sit||e.D.rea||e.D.hid||n?.Dres?.hid));i+=ii()+ri()
;i+='<div class="row"><button type="button" class="btn" data-act="saveEvent">存下</button>'+(a?e._del?'<span class="warn">删掉后无法恢复。设计将不再显示原文，已存假设和检查动作会保留。</span><button type="button" class="btn sm red" data-act="delEvent">确定删除</button><button type="button" class="btn ghost sm" data-act="delEventNo">算了</button>':'<button type="button" class="btn ghost" data-act="delEventAsk">删掉这次复盘</button>':"")+"</div></div></div>"
;return i}function li(e){const t=nn(e.ev),n={new:"新增",update:"改写",evidence:"加证据"}[e.kind]
;return'<div class="pv-row"><span class="hno">H'+e.no+'</span><div class="pv-b"><div><b>'+n+"</b>"+(e.note?' <span class="fine">'+_(e.note)+"</span>":"")+"</div>"+(e.kind==="update"?'<div class="old">'+_(e.oldText)+"</div>":"")+"<div>"+_(e.text)+"</div>"+'<div class="fine">支持 +'+t.sup+(t.sup?"（强 "+(t.sup-t.supW)+" · 弱 "+t.supW+"）":"")+" · 反例 +"+t.con+(t.con?"（强 "+(t.con-t.conW)+" · 弱 "+t.conW+"）":"")+"</div></div></div>"
}function di(){const e=he.data;let t=ts("导入对话复盘","把 Claude 在对话最后给的那段存档整段粘贴进来。前后带着别的文字、或者包在 ``` 里都没关系。写入之前会先给你看预览。","");if(!e.a){
t+='<div class="card"><div class="f"><label for="f-text">粘贴存档</label><textarea id="f-text" data-f="text" rows="9" class="mono-in" placeholder="{ &quot;format&quot;: &quot;review-archive/v1&quot;, … }">'+_(e.text||"")+"</textarea></div>"
;if(e.err&&e.err.length)t+='<div class="errbox"><b>没法导入，什么都没写入。</b>'+e.err.slice(0,8).map(e=>"<p>"+_(e)+"</p>").join("")+(e.err.length>8?"<p>还有 "+(e.err.length-8)+" 处类似问题。</p>":"")+"</div>"
;t+='<div class="row"><button type="button" class="btn" data-act="impParse">检查并预览</button></div></div>'
;t+='<p class="fine" style="margin-top:12px">还没有存档？在「今天」或「记录」页点「复制给 Claude」，复盘结束时 Claude 会按格式给出这段 JSON。</p>';return t}const n=e.a,a=B(),s=Kt(n.date),i=e.mode&&e.mode!=="add"?S.archives[e.mode]:null
;const r=Cn(n,i),o=n.summary||{},c=n.deep_dive||{};const l=n.date===a?"（今天）":n.date===z(a,-1)?"（昨天）":"";t+='<div class="card pv">'
;t+='<div class="stage">归到哪一天</div><p style="margin:0"><b>'+n.date.slice(0,4)+"年"+U(n.date)+" "+K(n.date)+"</b>"+l+(n.time?' · <span class="mono">'+_(n.time)+"</span>":"")+"</p>";if(s.length){
t+='<div class="lab">这一天已经有 '+s.length+' 份对话存档，这份怎么放？</div><div class="chips">'+s.map(t=>'<button type="button" class="chip'+(e.mode===t.id?" on":"")+'" data-act="impMode" data-v="'+t.id+'">覆盖「'+_(ne(t.data&&t.data.summary&&t.data.summary.headline||"",14))+"」</button>").join("")+'<button type="button" class="chip'+(e.mode==="add"?" on":"")+'" data-act="impMode" data-v="add">另存一条</button></div>'
;t+=e.mode?i?'<p class="fine">覆盖：删掉旧存档，撤回它加的证据、新建的假设和改写，再写入这份。</p>':'<p class="fine">另存一条：两份都保留。同样的证据存两次，也会算两次。</p>':'<p class="warn" style="margin:0">先选「覆盖」还是「另存一条」。</p>'}
t+='<div class="stage">一句话总结</div><p style="margin:0">'+_(o.headline)+"</p>";t+='<div class="stage">假设清单会怎么变</div>';if(!r.items.length&&!r.errors.length)t+='<p class="fine">这份存档没有动假设清单。</p>'
;t+=r.items.map(li).join("");if(r.notes.length)t+='<ul class="arc-pts">'+r.notes.map(e=>"<li>"+_(e)+"</li>").join("")+"</ul>"
;if(r.errors.length)t+='<div class="errbox"><b>没法导入，什么都没写入。</b>'+r.errors.map(e=>"<p>"+_(e)+"</p>").join("")+"</div>"
;const d=["预测对照 "+(n.predictions||[]).length+" 条","深挖经过 "+(c.timeline||[]).length+" 步"+((c.gaps||[]).length?"，记不清 "+c.gaps.length+" 处":"")];if(n.if_then)d.push("一条「如果……我就……」")
;d.push("待解问题 "+(n.open_questions||[]).length+" 个");d.push("Claude 的看法 "+(n.claude_view||[]).length+" 条，不计入证据");d.push(/^https?:\/\//i.test(n.chat_link||"")?"有原对话链接":"没有原对话链接")
;t+='<div class="stage">其他内容</div><ul class="arc-pts">'+d.map(e=>"<li>"+_(e)+"</li>").join("")+"</ul>";const u=String(n.tomorrow_prediction||"").trim()
;if(u)t+='<div class="f"><div class="lab">明天的预测：'+_(u)+'</div><div class="chips"><button type="button" class="chip'+(e.tmr?" on":"")+'" data-act="impTmr" aria-pressed="'+!!e.tmr+'">'+(e.tmr?"✓ ":"")+"同时加到 "+U(z(n.date,1))+" 的预测里</button></div></div>"
;const p=r.errors.length||s.length&&!e.mode
;t+='<div class="row"><button type="button" class="btn" data-act="impCommit"'+(p?" disabled":"")+'>确认写入</button><button type="button" class="btn ghost" data-act="impBack">重新粘贴</button></div></div>'
;return t}function ui(){const e=Object.values(S.hyps),t=ye.hypFilter||"test",n=e=>e.status==="solid"?"solid":"test"
;let a='<div class="hyp-heading"><h1 class="h">自我假设清单</h1><button type="button" class="btn ghost sm" data-act="hypNew">＋ 手动加一条</button></div><p class="hyp-intro">每条都带着证据，是你对自己的当前理解。</p><div class="seg hyp-filter" role="group" aria-label="筛选假设">'+[["test","待验证 "+e.filter(e=>n(e)==="test").length],["solid","较可信 "+e.filter(e=>n(e)==="solid").length],["all","全部"]].map(([e,n])=>'<button type="button" class="'+(t===e?"on":"")+'" data-act="hypFilter" data-v="'+e+'" aria-pressed="'+(t===e)+'">'+n+"</button>").join("")+"</div>"
;if(ye.hypNew)a+='<div class="card hyp-new"><div class="pair"><span>在</span><input type="text" id="hn-sit" value="'+_(ye.hypNew.sit)+'" placeholder="什么情况下"><span>我可能会</span><input type="text" id="hn-rea" value="'+_(ye.hypNew.rea)+'" placeholder="怎样"></div><input type="text" id="hn-ev" value="'+_(ye.hypNew.ev)+'" placeholder="证据（一句话，可选）"><div class="row"><button type="button" class="btn sm" data-act="hypNewSave">加进清单</button><button type="button" class="btn ghost sm" data-act="hypNewCancel">算了</button></div></div>'
;const s=e.filter(e=>t==="all"||n(e)===t).sort((e,t)=>(e.no||0)-(t.no||0))
;if(s.length)a+='<div class="stack hyp-list">'+s.map(pi).join("")+"</div>";else a+='<p class="fine">'+(e.length?"这里还没有"+(t==="solid"?"较可信":"待验证")+"的假设。":"还没有假设。从一件具体的事开始，慢慢积累证据。")+"</p>"
;if(ye.designBack)a='<a class="linkbtn" href="'+_(ye.designBack)+'">‹ 返回设计</a>'+a
;if(!e.length)a+='<div class="hyp example"><div class="hmeta"><span class="st test">示例</span></div><div class="hs"><span class="pre">在</span>计划被临时打乱后<span class="pre">时，</span><br><span class="pre">我可能会</span>放弃当天剩下的全部计划</div><p class="fine">复盘里留下的假设，也会出现在这里。</p></div>'
;return a}function pi(e){
const t=Pt(e,"sup"),n=Pt(e,"con"),a=nn(e.ev),s=ye.hypOpen&&ye.hypOpen.id===e.id?ye.hypOpen.act:null,i=e.status==="solid"?"solid":"test",r=e.history||[],o=(e.ev||[]).slice().sort((e,t)=>String(e.date||"").localeCompare(String(t.date||""))),c=o.slice(-2).reverse()
;let l='<article class="hyp '+i+'" data-hyp-id="'+_(e.id)+'"><div class="hmeta"><span class="hno">'+Gt(e)+'</span><span class="st '+i+'">'+(i==="solid"?"较可信":"待验证")+"</span><span>首次 "+U(e.created)+"</span></div>"+Rn(e)+Nl(e)+od("hyp",e)
;l+='<div class="hmeta evidence-counts"><span class="tally">支持 '+Mn(t)+'</span><span aria-hidden="true">｜</span><span class="tally con">反例 '+Mn(n)+"</span>"+(a.supW+a.conW?"<span>其中弱证据 "+(a.supW+a.conW)+"</span>":"")+"</div>"
;if(s&&ye.hypOpen.editVersion&&ye.hypOpen.editVersion!==hn(e))l+='<p class="warn">这份草稿来自更早的版本，请先复制输入，取消草稿后重新核对。</p>';if(s==="evs")l+=pn(e);else if(c.length){
l+='<ul class="evs recent-evidence">'+c.map(sn).join("")+"</ul>"
;if(o.length>2)l+='<details class="all-evidence"'+yi("hyp:"+e.id+":evidence")+"><summary>全部 "+o.length+' 条证据 ›</summary><ul class="evs">'+o.slice().reverse().map(sn).join("")+"</ul></details>"}
if(n>0)l+='<p class="suggest r">有反例了，先缩小条件</p>';else if(i==="test"&&t>=3)l+='<p class="suggest">可以升为较可信</p>'
;l+='<div class="row hyp-primary"><button type="button" class="btn ghost sm" data-act="hypAct" data-id="'+_(e.id)+'" data-v="sup">＋ 支持</button><button type="button" class="btn ghost sm" data-act="hypAct" data-id="'+_(e.id)+'" data-v="con">＋ 反例</button><button type="button" class="icon-button" data-act="hypMenu" data-id="'+_(e.id)+'" aria-label="'+Gt(e)+' 更多操作">⋯</button></div>'
;l+=Ka("hyp",e.id);if(r.length)l+='<details class="hist"'+yi("hyp:"+e.id+":history")+"><summary>改写过 "+r.length+" 次，看旧版本</summary><ol>"+r.slice().reverse().map(e=>{const t=nn(e.ev)
;return'<li><span class="old">'+_(e.text)+'</span><br><span class="fine">'+(e.from?U(e.from):"")+" – "+U(e.to)+" · 支持 "+t.sup+" · 反例 "+t.con+"</span></li>"}).join("")+"</ol></details>"
;if(s==="sup"||s==="con"){const t=ye.hypOpen&&ye.hypOpen.str||"strong"
;l+='<div class="inline"><input type="text" id="hx-note" value="'+_(ye.hypOpen.note)+'" placeholder="'+(s==="sup"?"支持它的事实":"和它对不上的事实")+'（一句话）"><div class="seg">'+[["strong","强 · 当时记下或预测过"],["weak","弱 · 事后回想"]].map(e=>'<button type="button" class="'+(t===e[0]?"on":"")+'" data-act="hypStr" data-v="'+e[0]+'" aria-pressed="'+(t===e[0])+'">'+e[1]+"</button>").join("")+'</div><div class="row"><button type="button" class="btn sm'+(s==="con"?" red":"")+'" data-act="hypEv" data-id="'+e.id+'" data-v="'+s+'">记下'+(s==="con"?"反例":"支持")+'</button><button type="button" class="btn ghost sm" data-act="hypClose">算了</button></div></div>'
}
if(s==="rev")l+='<div class="inline"><div class="lab">改写后的版本（编号不变，旧版存进历史）</div><textarea id="hx-text" rows="3">'+_(ye.hypOpen.text??ee(e))+'</textarea><p class="fine">比如「计划被打乱后会放弃」遇到反例，可能改成「计划被打乱、而且当时已经很累时，会放弃」。条件越精确，你就越了解自己。改写后支持数和反例数从零算起。</p><div class="row"><button type="button" class="btn sm" data-act="hypRevise" data-id="'+e.id+'">改写</button><button type="button" class="btn ghost sm" data-act="hypClose">算了</button></div></div>'
;if(s==="del")l+='<div class="inline"><p class="muted">删掉后找不回来。确定删除这条？</p><div class="row"><button type="button" class="btn sm red" data-act="hypDel" data-id="'+e.id+'">删除</button><button type="button" class="btn ghost sm" data-act="hypClose">算了</button></div></div>'
;return l+"</article>"}function fi(){
return'<section class="card" id="settings-data"><h2 class="stage">我的记录</h2>'+ht()+'<p class="fine">新旧文件都可以在「我的记录」检查并另存恢复。保存某一天的 Word，可到「回顾」点选日期后打开「⋯」。</p>'+'<details><summary>旧版数据交换与文字复制</summary><p class="fine">旧版 JSON 含未加密的私人内容，不含草稿和删除状态。完整恢复请使用加密备份。</p>'+'<div class="row"><button type="button" class="btn ghost" data-act="export">导出明文 JSON</button><a class="btn ghost" href="#records">导入文件</a>'+'<button type="button" class="btn ghost" data-act="copyAll">复制全部为文字</button></div></details></section>'
}function mi(e,t){const n=S.days[e]||$(e),a=n.evening;let s="";if(t==="archives")s=Kt(e).map(Bn).join("")
;if(t==="pred"&&(n.preds||[]).length)s=na(n.preds)+'<ul class="preds">'+n.preds.map(t=>Ln(t,e,false)).join("")+"</ul>";if(t==="capture"){
const t=(n.caps||[]).slice().sort((e,t)=>t.at.localeCompare(e.at));s=t.slice(0,3).map(t=>_n(t,e)).join("")
;if(t.length>3)s+=ms("more-capture-older","展开全部（共 "+t.length+" 条）","收起（仅显示最近 3 条）",t.slice(3).map(t=>_n(t,e)).join(""))}if(t==="review"&&a){const t=a.raw||{};const n=[];if(a.mode==="std"){
const A=t.A||{};const e=[A.b0,A.b1,A.b2].filter(Boolean).join(" / ");if(e)n.push(["三块时间",e]);if(A.self)n.push(["主动做的",A.self]);if(t.surprise)n.push(["意外",t.surprise]);const a=t.C||{}
;if(a.fact)n.push(["那一刻",a.fact]);if(a.quote)n.push(["原话",a.quote]);if(a.care)n.push(["在乎的",a.care]);if(a.third)n.push(["第三人称",a.third]);const s=t.E||{};if(s.watch)n.push(["明天留意",s.watch])}else{
if(t.q1)n.push(["不一样的",t.q1]);if(t.q2)n.push(["在乎的",t.q2])}if(t.nextIf||t.nextThen)n.push(["下次","如果"+(t.nextIf||"…")+"，我就"+(t.nextThen||"…")])
;s='<section class="card">'+(n.length?'<dl class="kv">'+n.map(e=>"<dt>"+e[0]+"</dt><dd>"+_(e[1])+"</dd>").join("")+"</dl>":'<p class="muted">这一天的复盘已经收好。</p>')
;if(a.D&&a.D.line)s+='<div class="hyp">'+_(a.D.text||"已保存假设")+"</div>";s+=Ka("day",a.sourceId||e)+"</section>"}if(t==="events")s=Ut(e).map(la).join("")
;if(!s)s='<section class="card"><p class="muted">'+(t==="review"&&n.skip?"这一天，你选择了放过自己。":"这一天还没有"+Vn[t]+"记录。")+"</p></section>";return'<div class="more-content">'+s+"</div>"}function hi(e,t){
ye.disclosureSeen.add(e);if(t)ye.open.add(e);else ye.open.delete(e)}function yi(e,t=false){if(!ye.disclosureSeen.has(e))hi(e,t);return' data-ui-open="'+_(e)+'"'+(ye.open.has(e)?" open":"")}
const vi=["id","data-act","data-key","data-id","data-f","data-v","data-mode","data-type","aria-controls","href"];function gi(e){if(!e||!e.getAttribute)return null
;if(e.tagName==="SUMMARY"&&e.parentElement.dataset.uiOpen)return{tag:"SUMMARY",disclosure:e.parentElement.dataset.uiOpen};const t=vi.filter(t=>e.hasAttribute(t)).map(t=>[t,e.getAttribute(t)])
;return t.length?{tag:e.tagName,attrs:t}:null}function wi(e,t){if(!t)return null
;const n=Array.from(e.querySelectorAll(t.tag)).filter(e=>t.disclosure?e.parentElement.dataset.uiOpen===t.disclosure:t.attrs.every(([t,n])=>e.getAttribute(t)===n))
;const a=n.filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility!=="hidden");return n.length===1?n[0]:a.length===1?a[0]:null}let bi=null;function ki(e){
e.querySelectorAll("details[data-ui-open]").forEach(e=>hi(e.dataset.uiOpen,e.open));const t=e.contains(document.activeElement)?document.activeElement:null;return{focus:gi(t),start:t&&t.selectionStart,
end:t&&t.selectionEnd,direction:t&&t.selectionDirection,x:window.scrollX,y:window.scrollY,
inputs:Array.from(e.querySelectorAll("input:not([data-f]),textarea:not([data-f]),select:not([data-f])")).filter(e=>e.type!=="file"&&e.type!=="password").map(e=>({identity:gi(e),value:e.value,
checked:e.checked}))}}function render(t=false){if(i&&o.signal.aborted)return;if(!de&&e){L("#view").innerHTML='<p class="muted" role="status">'+(De.notice||"正在打开记录本…")+"</p>";return}
if((ai.request&&fe==="ai"||chat.request&&fe==="chat")&&!t)return;ai.texts.clear();const n=L("#view"),a=ki(n),s=n.scrollTop;Nt();const r=["week","memo"].includes(fe)?"more":fe
;document.querySelectorAll(".tabs a").forEach(e=>{const t=e.dataset.r===r;e.classList.toggle("on",t);if(t)e.setAttribute("aria-current","page");else e.removeAttribute("aria-current")})
;if(!he&&fe==="capture")he={type:"capture",key:"new",data:ve["capture:new"]?Y(ve["capture:new"]):{fact:"",emos:[],inten:0,quote:"",body:[],did:"",wanted:"",care:"",tags:[],more:false},dirty:false}
;if(!he&&fe==="week"){const e=ye.weekKey||J(B());const t=S.weeks[e];he={type:"week",key:e,data:ve["week:"+e]?Y(ve["week:"+e]):t?Y(t):{dir:"",said:["","",""],did:["","",""],was:"",saw:""},dirty:false}}
let c;if(he){c={morning:ds,evening:us,min:fs,capture:Ks,week:ni,event:ci,import:di}[he.type]()}else{const e={home:Hd,records:gt.view,design:()=>Ld.view(),plan:Nd.view,tl:uo,memo:_o,pred:Jn,review:Kn,
hyps:ui,more:Qn,settings:Fa,ai:Zc,chat:Zl};c=(e[fe]||Jn)()}const l={route:fe,type:he?he.type:"",form:he,date:fe==="more"?Yn().day||ye.moreDay||ye.moreMonth:me}
;const d=bi&&bi.route===l.route&&bi.type===l.type;document.dispatchEvent(new CustomEvent("stream20:before-render",{detail:{view:n,route:fe,samePage:d}}));n.dataset.view=he?he.type:fe
;n.dataset.writing=String(!!he&&!(he.type==="capture"&&he.key==="new"));_s();n.innerHTML=c
;if(!he&&fe==="home"&&S.meta.pendingTimer)n.insertAdjacentHTML("afterbegin",'<a class="timer-resume" href="#records">上次计时待确认，点此核对时间 ›</a>');if(he&&["event","week","min","evening"].includes(he.type)){
n.scrollTop=d&&bi.form===he?s:0}La();is();el();Uc();ed();hd();document.body.classList.toggle("memo-writing",!!L("#memo-text"));Ro();if(fe!=="home"&&fe!=="plan")go();Vs()
;const u=L("#review-excerpt"),p=L(".excerpt-toggle");if(u&&p&&!u.classList.contains("expanded"))p.hidden=u.scrollHeight<=u.clientHeight+1;if(d){
if(fe!=="plan"&&fe!=="home"&&fe!=="design"&&fe!=="hyps"&&bi.form===he&&bi.date===l.date)a.inputs.forEach(e=>{const t=wi(n,e.identity)
;if(t&&t.id!=="pack-place"&&t.id!=="copyArea"&&!t.id.startsWith("vault-")&&!t.id.startsWith("ac-")&&t.type!=="password"&&t.type!=="file"&&!t.id.startsWith("ai-")&&!t.id.startsWith("chat-")&&!t.id.startsWith("memo-")&&!t.hasAttribute("data-chat-hyps")){
t.value=e.value;if(typeof e.checked==="boolean")t.checked=e.checked}});const e=wi(n,a.focus);if(e&&!e.disabled&&e.getClientRects().length){e.focus({preventScroll:true})
;if(typeof a.start==="number"&&e.setSelectionRange)e.setSelectionRange(a.start,a.end,a.direction||"none")}window.scrollTo(a.x,a.y);if(bi.date!==l.date&&l.date){const e=L("#view-status")
;e.textContent=l.date.length===10?"已切换到 "+U(l.date)+" "+K(l.date):"已切换到 "+l.date}}bi=l;document.dispatchEvent(new CustomEvent("stream20:render",{detail:{view:n,route:fe,samePage:d}}))
;if(!d&&!L("#week-shell").hidden)Ms(J(me));if(!d&&!L("#more-shell").hidden)L("#month-scroller").scrollLeft=L("#month-scroller").clientWidth
;const f=a.focus&&a.focus.attrs&&a.focus.attrs.some(([e,t])=>e==="id"&&t==="copyArea");const m=L("#copyArea");if(m&&(!d||!f)){m.focus();m.select()}}function xi(e){const t=Ut(e)
;if(!S.days[e]&&!t.length)return"";const n=S.days[e]||$(e);const a=["【复盘日 "+e+" "+K(e)+"】"];if(n.preds&&n.preds.length){a.push("预测：")
;n.preds.forEach((e,t)=>a.push(t+1+". ["+w[e.kind]+"｜"+b[e.src]+" "+F(e.at)+"] "+e.text+(e.result?" → "+k[e.result]:"")+(e.actual?"；实际："+e.actual:"")))}else a.push("预测：今天没写。")
;if(n.caps&&n.caps.length){a.push("随手记：")
;n.caps.slice().sort((e,t)=>e.at.localeCompare(t.at)).forEach(e=>a.push("- "+F(e.at)+" ["+((e.emos||[]).join("/")||"未标情绪")+(e.inten?" "+e.inten+"/5":"")+"] "+(e.fact||"")+(e.quote?"；原话：「"+e.quote+"」":"")+(e.body&&e.body.length?"；身体："+e.body.join("、"):"")+(e.did?"；做了："+e.did:"")+(e.wanted?"；想做没做："+e.wanted:"")+(e.care?"；碰到在乎的："+e.care:"")+(e.tags&&e.tags.length?"；标记："+e.tags.join("、"):"")))
}const s=n.evening;if(s&&s.raw){const e=s.raw;if(s.mode==="std"){const A=e.A||{};const t=[A.b0,A.b1,A.b2].filter(Boolean);if(t.length)a.push("时间最多的三块："+t.join(" / "));if(A.self)a.push("主动做的事："+A.self)
;if(e.surprise)a.push("意外回看："+e.surprise);const n=e.C||{}
;if(n.fact||n.quote)a.push("已写的深挖："+[n.fact,n.quote&&"原话「"+n.quote+"」",n.body&&"身体："+n.body,n.did,n.care&&"在乎："+n.care].filter(Boolean).join("；"))}else{if(e.q1)a.push("不一样的一刻："+e.q1)
;if(e.q2)a.push("在乎的："+e.q2)}if(e.nextIf||e.nextThen)a.push("下次：如果"+(e.nextIf||"…")+"，我就"+(e.nextThen||"…"));if(s.D&&s.D.text)a.push("今天的假设："+s.D.text)}t.forEach(e=>a.push(Ji(e)));return a.join("\n")}
function Si(){const e=Ft().slice().sort((e,t)=>(e.no||0)-(t.no||0));const t="当前假设清单（编号固定。改写或加证据用原编号；新增的假设用下一个编号 H"+Zt()+"，再新增就依次往后排）：";if(!e.length)return t+"\n还是空的。";return t+"\n"+e.map(e=>{
const t=nn(e.ev)
;return"- "+Gt(e)+" ["+(e.status==="solid"?"较可信":"待验证")+"｜支持 "+t.sup+(t.supW?"（弱 "+t.supW+"）":"")+"｜反例 "+t.con+(t.conW?"（弱 "+t.conW+"）":"")+((e.history||[]).length?"｜改写过 "+e.history.length+" 次":"")+"] "+ee(e)
}).join("\n")}const Ii="请按 B、C、D 的顺序问我：先对照预测，再挑一个时刻深挖，最后写成一条假设。只问事实，不安慰，不给建议，每次只问一个问题。我开始解释原因或评价自己时，把我拉回「当时发生了什么」。最后帮我把发现写成「在___时，我可能会___」，并指出它和清单里哪一条有关，是支持还是反例。"
;const Ei=`review-archive/v1 格式说明（字段名照抄，值换成这次复盘的内容）：\n{\n  "format": "review-archive/v1",\n  "date": "复盘的是哪一天，YYYY-MM-DD",\n  "time": "对话起止时间，比如 19:11-19:37，不知道就留空",\n  "chat_link": "这次对话的链接，没有就留空字符串",\n  "summary": {\n    "headline": "一句话总结",\n    "points": ["要点 1", "要点 2"]\n  },\n  "predictions": [\n    {"text": "预测原文", "actual": "实际情况", "result": "中 / 没中 / 暂时中"}\n  ],\n  "deep_dive": {\n    "note_time": "深挖的那一刻，比如 18:02",\n    "moment": "那一刻是什么事",\n    "timeline": ["按时间顺序的事实，一条一句"],\n    "gaps": ["记不清或缺失的地方"]\n  },\n  "hypotheses": [\n    {\n      "op": "new（新增）/ update（改写已有的一条）/ evidence（只给已有的一条加证据）",\n      "id": "H 编号。update 和 evidence 用清单里的原编号；new 用清单给出的下一个编号",\n      "text": "在___时，我可能会___（new 和 update 必填；evidence 可以不写）",\n      "support": [{"date": "YYYY-MM-DD，不确定就留空", "text": "支持它的事实", "strength": "强 或 弱（事后回忆的算弱）"}],\n      "counter": [{"date": "", "text": "和它对不上的事实", "strength": "强 或 弱"}],\n      "drafts": ["考虑过但没采用的其他说法"]\n    }\n  ],\n  "if_then": "如果___，我就___",\n  "tomorrow_prediction": "给明天的一条能判对错的预测",\n  "open_questions": ["还没解决的问题"],\n  "claude_view": ["你自己的推测和看法"]\n}\n规则：\n- support 和 counter 只放我亲口说过的事实，不放你的推测。你的推测和看法写进 claude_view，这部分永远不会计入证据。\n- 某个字段没有内容，就给空字符串 "" 或空列表 []，不要删掉字段。\n- 整段必须是合法 JSON：用英文双引号，最后一项后面不加逗号。`
;const Di="复盘结束时，按 review-archive/v1 格式输出一段 JSON 存档，放在代码块里。\n\n"+Ei;function Oi(e){const t=()=>re("已复制，粘贴给 Claude 就行");const n=()=>{ye.copy=e;render();window.scrollTo(0,0)};try{
const a=navigator.clipboard&&navigator.clipboard.writeText(e);if(a)a.then(t,n);else n()}catch(e){n()}}
const Ai=e=>String(e==null?"":e).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");function ji(e,t){t=t||{}
;const n=(t.b?"<w:b/>":"")+(t.color?'<w:color w:val="'+t.color+'"/>':"")
;return String(e==null?"":e).split("\n").map((e,t)=>"<w:r>"+(n?"<w:rPr>"+n+"</w:rPr>":"")+(t?"<w:br/>":"")+'<w:t xml:space="preserve">'+Ai(e)+"</w:t></w:r>").join("")}
const Ci=(e,t)=>"<w:p>"+(t?'<w:pPr><w:pStyle w:val="'+t+'"/></w:pPr>':"")+e+"</w:p>";const qi=e=>Ci(ji(e),"Heading1"),Mi=e=>Ci(ji(e),"Heading2"),Ti=(e,t)=>Ci(ji(e),t)
;const Ni=(e,t)=>t&&String(t).trim()?Ci(ji(e+"：",{b:true,color:"4D596B"})+ji(String(t).trim())):"";function Li(e,t){if(!t)return"";const n=S.days[e]||$(e);if(t.startsWith("pred:")){
const e=n.preds.find(e=>e.id===t.slice(5));return e?"落空的预测："+e.text:""}if(t.startsWith("cap:")){const e=n.caps.find(e=>e.id===t.slice(4));return e?"随手记 "+F(e.at)+" "+(e.fact||e.quote||""):""}
return t.startsWith("m:")?t.slice(2):""}function _i(e){const t=S.days[e]||$(e),n=t.evening,a=[];a.push(Ti("自我观察本","Small"));a.push(Ti(e.slice(0,4)+"年"+U(e)+" "+K(e),"Title"))
;a.push(Ti(n?n.mode==="std"?"晚上复盘：标准版":n.late?"第二天补记（轻量版）":"晚上复盘：轻量版":t.skip?"这一天放过了，原因："+t.skip.reason:"这一天还没有复盘","Small"));Kt(e).forEach(e=>{a.push.apply(a,Hi(e))});a.push(qi("当天的预测"))
;if(t.preds?.length)a.push(Ti(ia(t.preds),"Small"));if(t.preds?.length)t.preds.forEach((e,t)=>{a.push(Ci(ji(t+1+". ",{b:true})+ji(e.text)+(e.result?ji("　"+k[e.result],{b:true,
color:e.result==="hit"?"2C7150":"B5362B"}):"")));a.push(Ti(w[e.kind]+" · "+b[e.src]+" "+F(e.at)+(e.actual?" · 实际："+e.actual:""),"Small"))});else a.push(Ti("这一天没写预测。","Small"));a.push(qi("随手记"))
;const s=(t.caps||[]).slice().sort((e,t)=>e.at.localeCompare(t.at));if(s.length)s.forEach(e=>{a.push(Mi(F(e.at)+(e.emos&&e.emos.length?"　"+e.emos.join(" · "):"")+(e.inten?"　强度 "+e.inten+"/5":"")))
;if(e.quote)a.push(Ti("「"+e.quote+"」","Quote"));a.push(Ni("发生",e.fact),Ni("身体",(e.body||[]).join("、")),Ni("我做了",e.did),Ni("想做没做",e.wanted),Ni("碰到了我在乎的",e.care),Ni("标记",(e.tags||[]).join("、")))
});else a.push(Ti("这一天没有随手记。","Small"));if(n&&n.raw){const t=n.raw;a.push(qi(n.mode==="std"?"晚上复盘":"轻量版三句"));if(n.mode==="std"){const s=t.A||{},i=t.C||{},r=t.E||{}
;a.push(Mi("A 事实"),Ni("时间最多的三块",[s.b0,s.b1,s.b2].filter(Boolean).join(" / ")),Ni("没人要求、自己主动做的事",s.self));if(t.surprise)a.push(Mi("B 意外回看"),Ti(t.surprise))
;if(i.fact||i.quote||i.body||i.did||i.care||i.third){
a.push(Mi("C 深挖一个时刻"),Ni("选的时刻",Li(e,i.src)),Ni("那一刻",i.fact),Ni("脑子里的原话",i.quote),Ni("身体的感觉",i.body),Ni("做了什么，想做没做的",i.did),Ni("碰到了我在乎的",i.care),Ni("第三人称",i.third))}
if(n.D&&n.D.text)a.push(Mi("D 写成一条假设"),Ti(n.D.text));if(r.watch||r.tmr)a.push(Mi("E 明天"),Ni("留意",r.watch),Ni("给明天出的题",r.tmr))}else{a.push(Ni("哪一刻的我，和以为的自己不一样",t.q1),Ni("那一刻在乎的",t.q2))
;if(n.D&&n.D.text)a.push(Ni("假设",n.D.text))}if(t.nextIf||t.nextThen)a.push(Ni("下次","如果"+(t.nextIf||"…")+"，我就"+(t.nextThen||"…")));a.push(Ni("写完的感觉",{light:"轻一点",same:"差不多",heavy:"更沉了"}[n.after]))}
const i=Ut(e);if(i.length){a.push(qi("单件复盘"));i.forEach(e=>{a.push.apply(a,Pi(e,true))})}a.push(qi("当前的自我假设清单"));const r=Ft();if(r.length)r.slice().sort((e,t)=>(e.no||0)-(t.no||0)).forEach(e=>{
a.push(Ti(Gt(e)+"　"+ee(e)),Ti((e.status==="solid"?"较可信":"待验证")+" · 支持 "+Pt(e,"sup")+" 次 · 反例 "+Pt(e,"con")+" 次","Small"))});else a.push(Ti("清单还是空的。","Small"))
;a.push(Ti("导出于 "+H(new Date)+" "+F((new Date).toISOString()),"Small"))
;return'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+a.filter(Boolean).join("")+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1304" w:bottom="1440" w:left="1304" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>'
}const Ri={light:"轻一点",same:"差不多",heavy:"更沉了"};function Hi(e){const t=e.data||{},n=t.summary||{},a=t.deep_dive||{},s=[],i=e.resolvedQ||[];const r={new:"新增",update:"改写",evidence:"加证据"}
;s.push(qi("对话复盘"+(t.time?"　"+t.time:"")));s.push(Ci(ji(n.headline||"",{b:true})));(n.points||[]).forEach(e=>s.push(Ti("· "+e)));if((e.applied||[]).length){s.push(Mi("假设变化"));e.applied.forEach(e=>{
s.push(Ci(ji("H"+e.no+" "+(r[e.kind]||"")+"　",{b:true,color:"23477A"})+ji(e.text)));if(e.kind==="update")s.push(Ti("原来："+e.oldText,"Small"))
;(e.ev||[]).forEach(e=>s.push(Ti((e.kind==="con"?"反例":"支持")+"（"+(e.str==="weak"?"弱":"强")+"）"+(e.date?" "+e.date:"")+"："+e.note,"Small")))})}const o=t.predictions||[];if(o.length){
s.push(Mi("预测对照"),Ti(ra(o),"Small"));o.forEach((e,t)=>{const n=qn(e.result);s.push(Ci(ji(t+1+". ",{b:true})+ji(e.text)+(e.result?ji("　"+e.result,{b:true,
color:n==="hit"?"2C7150":n==="miss"?"B5362B":"4D596B"}):"")),e.actual?Ti("实际："+e.actual,"Small"):"")})}const c=a.timeline||[],l=a.gaps||[];if(a.moment||c.length||l.length){s.push(Mi("深挖经过"))
;if(a.moment||a.note_time)s.push(Ni(a.note_time||"那一刻",a.moment||""));c.forEach((e,t)=>s.push(Ti(t+1+". "+e)));if(l.length){s.push(Ti("记不清的地方：","Small"));l.forEach(e=>s.push(Ti("· "+e,"Small")))}}
const d=t.open_questions||[];if(t.if_then||t.tomorrow_prediction||d.length){s.push(Mi("接下来"),Ni("如果……我就……",t.if_then),Ni("明天的预测",t.tomorrow_prediction));if(d.length){s.push(Ti("待解问题：","Small"))
;d.forEach((e,t)=>s.push(Ti("· "+e+(i.includes(t)?"（已解决）":""))))}}const u=t.claude_view||[];if(u.length){s.push(Mi("Claude 的看法（不计入证据）"));u.forEach(e=>s.push(Ti("· "+e,"Small")))}
if(/^https?:\/\//i.test(t.chat_link||""))s.push(Ni("原对话",t.chat_link));return s}function Pi(e,t){const n=[],a=(e,a)=>{const s=a.filter(Boolean);if(!s.length)return;if(!t)n.push(Mi(e))
;n.push.apply(n,s)};if(t)n.push(Mi(e.title||"单件复盘"));const s=(e.emos||[]).join("、")+(e.inten?"，强度 "+e.inten+"/5":"")
;a("慢放",[Ni("经过",e.facts),e.quote?Ti("「"+e.quote+"」","Quote"):"",Ni("情绪",s),Ni("身体",(e.body||[]).join("、"))]);a("预期和实际",[Ni("事前以为",e.expect),Ni("实际差在",e.gap)])
;a("岔路口",[Ni("做选择的那一刻",e.fork),Ni("别的做法",e.alt),Ni("没选它的理由",e.why)]);a("它碰到了什么",[Ni("碰到了我在乎的",e.care),Ni("换成好朋友，我会怎么看他",e.friend)])
;a("收获",[Ni("假设",e.Dres&&e.Dres.text),e.nextIf||e.nextThen?Ni("下次","如果"+(e.nextIf||"___")+"，我就"+(e.nextThen||"___")):"",Ni("写完的感觉",Ri[e.after])]);return n}function Bi(e){
return'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+e.filter(Boolean).join("")+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1304" w:bottom="1440" w:left="1304" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>'
}function zi(e){
const t=[Ti("自我观察本 · 单件复盘","Small"),Ti(e.title||"单件复盘","Title"),Ti(e.date.slice(0,4)+"年"+U(e.date)+" "+K(e.date)+" 的事"+(e.created?" · 复盘于 "+U(H(new Date(e.created)))+" "+F(e.created):""),"Small")].concat(Pi(e,false))
;const n=e.Dres&&e.Dres.hid&&S.hyps[e.Dres.hid]
;if(n)t.push(Mi("相关的假设"),Ti(Gt(n)+"　"+ee(n)),Ti((n.status==="solid"?"较可信":n.status==="revised"?"已改写":"待验证")+" · 支持 "+Pt(n,"sup")+" 次 · 反例 "+Pt(n,"con")+" 次","Small"))
;t.push(Ti("导出于 "+H(new Date)+" "+F((new Date).toISOString()),"Small"));return Bi(t)}function Ji(e){const t=["【单件复盘 "+e.date+" "+K(e.date)+"】"+(e.title||"")];const n=(e,n)=>{
if(n&&String(n).trim())t.push(e+"："+String(n).trim())};n("经过",e.facts);n("原话",e.quote&&"「"+e.quote+"」");n("情绪",(e.emos||[]).join("、")+(e.inten?" "+e.inten+"/5":""));n("身体",(e.body||[]).join("、"))
;n("事前以为（事后回想）",e.expect);n("实际差在",e.gap);n("做选择的那一刻",e.fork);n("别的做法",e.alt);n("没选它的理由",e.why);n("碰到了我在乎的",e.care);n("换成好朋友，我会怎么看他",e.friend);n("假设",e.Dres&&e.Dres.text)
;if(e.nextIf||e.nextThen)n("下次","如果"+(e.nextIf||"___")+"，我就"+(e.nextThen||"___"));return t.join("\n")}
const Fi="这是我单独复盘的一件事。请只问事实，一次一个问题，帮我看清那个岔路口：当时我看到了什么、脑子里说了什么、为什么走了那条路。我开始解释原因或评价自己时，把我拉回「当时发生了什么」。不安慰，不给建议。最后帮我写成「在___时，我可能会___」，并指出它和清单里哪一条有关，是支持还是反例。"
;const Ui='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'+'<w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:eastAsia="Microsoft YaHei" w:cs="Calibri"/><w:sz w:val="22"/><w:szCs w:val="22"/><w:lang w:val="en-US" w:eastAsia="zh-CN"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="100" w:line="312" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>'+'<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>'+'<w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:spacing w:after="120"/></w:pPr><w:rPr><w:b/><w:color w:val="1D2C45"/><w:sz w:val="40"/><w:szCs w:val="40"/></w:rPr></w:style>'+'<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="320" w:after="120"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:color w:val="23477A"/><w:sz w:val="28"/><w:szCs w:val="28"/></w:rPr></w:style>'+'<w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="200" w:after="80"/><w:outlineLvl w:val="1"/></w:pPr><w:rPr><w:b/><w:color w:val="1D2C45"/><w:sz w:val="23"/><w:szCs w:val="23"/></w:rPr></w:style>'+'<w:style w:type="paragraph" w:customStyle="1" w:styleId="Quote"><w:name w:val="Quote Line"/><w:basedOn w:val="Normal"/><w:qFormat/><w:pPr><w:ind w:left="360"/></w:pPr><w:rPr><w:b/><w:color w:val="23477A"/><w:sz w:val="24"/><w:szCs w:val="24"/></w:rPr></w:style>'+'<w:style w:type="paragraph" w:customStyle="1" w:styleId="Small"><w:name w:val="Small Note"/><w:basedOn w:val="Normal"/><w:qFormat/><w:rPr><w:color w:val="7A8494"/><w:sz w:val="19"/><w:szCs w:val="19"/></w:rPr></w:style>'+"</w:styles>"
;const Wi=(()=>{const e=new Uint32Array(256);for(let t=0;t<256;t++){let n=t;for(let e=0;e<8;e++)n=n&1?3988292384^n>>>1:n>>>1;e[t]=n>>>0}return e})();function Ki(e){let t=4294967295
;for(let n=0;n<e.length;n++)t=Wi[(t^e[n])&255]^t>>>8;return(t^4294967295)>>>0}function Vi(e,t){const n=new TextEncoder,a=[],s=[],i=new Date
;const r=(i.getHours()<<11|i.getMinutes()<<5|i.getSeconds()>>1)&65535;const o=(i.getFullYear()-1980<<9|i.getMonth()+1<<5|i.getDate())&65535;let c=0;e.forEach(e=>{
const t=n.encode(e.name),i=n.encode(e.text),l=Ki(i),d=i.length;const u=new DataView(new ArrayBuffer(30));u.setUint32(0,67324752,true);u.setUint16(4,20,true);u.setUint16(6,2048,true)
;u.setUint16(8,0,true);u.setUint16(10,r,true);u.setUint16(12,o,true);u.setUint32(14,l,true);u.setUint32(18,d,true);u.setUint32(22,d,true);u.setUint16(26,t.length,true);u.setUint16(28,0,true)
;a.push(new Uint8Array(u.buffer),t,i);const p=new DataView(new ArrayBuffer(46));p.setUint32(0,33639248,true);p.setUint16(4,20,true);p.setUint16(6,20,true);p.setUint16(8,2048,true)
;p.setUint16(10,0,true);p.setUint16(12,r,true);p.setUint16(14,o,true);p.setUint32(16,l,true);p.setUint32(20,d,true);p.setUint32(24,d,true);p.setUint16(28,t.length,true);p.setUint32(42,c,true)
;s.push(new Uint8Array(p.buffer),t);c+=30+t.length+d});const l=s.reduce((e,t)=>e+t.length,0),d=new DataView(new ArrayBuffer(22));d.setUint32(0,101010256,true);d.setUint16(8,e.length,true)
;d.setUint16(10,e.length,true);d.setUint32(12,l,true);d.setUint32(16,c,true);return new Blob(a.concat(s,[new Uint8Array(d.buffer)]),{type:t})}function Yi(e){
const t="http://schemas.openxmlformats.org/officeDocument/2006/relationships/",n="http://schemas.openxmlformats.org/package/2006/relationships";return Vi([{name:"[Content_Types].xml",
text:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>'
},{name:"_rels/.rels",
text:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="'+n+'"><Relationship Id="rId1" Type="'+t+'officeDocument" Target="word/document.xml"/></Relationships>'},{
name:"word/_rels/document.xml.rels",
text:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="'+n+'"><Relationship Id="rId1" Type="'+t+'styles" Target="styles.xml"/></Relationships>'},{name:"word/document.xml",
text:e},{name:"word/styles.xml",text:Ui}],"application/vnd.openxmlformats-officedocument.wordprocessingml.document")}function $i(e){if(e==="24:00"){return 1440}
if(!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(e)){return NaN}return Number(e.slice(0,2))*60+Number(e.slice(3))}const Gi=e=>R(Math.floor(e/60))+":"+R(e%60)
;const Xi=e=>e>=60?Math.floor(e/60)+" 小时"+(e%60?" "+e%60+" 分":""):e+" 分";const Qi=()=>Intl.DateTimeFormat().resolvedOptions().timeZone;const Zi=new Map;function er(e,t){if(!t){const t=new Date(e)
;return{date:H(t),clock:F(t)}}let n=Zi.get(t);if(!n){n=new Intl.DateTimeFormat("en-CA",{timeZone:t,hourCycle:"h23",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit"})
;Zi.set(t,n)}const a=Object.fromEntries(n.formatToParts(e).map(e=>[e.type,e.value]));return{date:a.year+"-"+a.month+"-"+a.day,clock:a.hour+":"+a.minute}}function tr(e,t,n){if(!n||n===Qi()){
const t=new Date(e);t.setHours(24,0,0,0);return+t}let a=e,s=e+36*36e5;while(s-a>1){const e=Math.floor((a+s)/2);if(er(e,n).date===t)a=e;else s=e}return s}
const nr=e=>Number.isFinite(Date.parse(e.startISO))&&Number.isFinite(Date.parse(e.endISO));function ar(e){if(nr(e))return Math.max(0,Date.parse(e.endISO)-Date.parse(e.startISO))
;if(Number.isFinite(e.ms))return Math.max(0,e.ms);const t=$i(e.end)-$i(e.start);return Number.isFinite(t)?Math.max(0,t)*6e4:0}function sr(e){if(e<=0)return"0 分钟";if(e<1e3)return"不足 1 秒"
;const t=Math.floor(e/1e3),n=[];const a=Math.floor(t/3600),s=Math.floor(t/60)%60,i=t%60;if(a)n.push(a+" 小时");if(s)n.push(s+" 分钟");if(i)n.push(i+" 秒");return n.join(" ")}function ir(e,t,n=false){
let a=Date.parse(e.startISO);const s=+new Date(t),i=[],r=e.zone||Qi();if(!Number.isFinite(a)||!Number.isFinite(s)||s<=a)return i;while(a<s){const{date:t,clock:o}=er(a,r);const c=tr(a,t,r)
;if(!(c>a))throw Error("无法确认计时日期，原计时已保留。请核对设备时间。");const l=Math.min(c,s);const d={...n?{live:true}:{id:V()},start:o,end:l===c?"24:00":er(l,r).clock,startISO:new Date(a).toISOString(),
endISO:new Date(l).toISOString(),ms:l-a,zone:r,cat:e.cat,label:e.label||"",src:"timer",...e.actionStep?{actionStep:e.actionStep}:{},...e.planId?{planId:e.planDates?.[t]||e.planId}:{},...e.taskId?{
taskId:e.taskId}:{}};i.push({date:t,row:d});a=l}return i}const rr=e=>ar(e)<6e4&&(e.start===e.end||!e.end);const or=(e,t)=>e.start<t.end&&t.start<e.end;function cr(e){
return $i(e.start)*6e4+(nr(e)?Date.parse(e.startISO)%6e4:e.offsetMs||0)}function lr(e){if(!e.end||e.precision==="cut")return cr(e)+ar(e);return $i(e.end)*6e4+(nr(e)?Date.parse(e.endISO)%6e4:0)}
function dr(e,t,n,a){const s=t-cr(e),i=n-t;const r=Gi(Math.floor(t/6e4)),o=Gi(Math.floor(n/6e4));if(nr(e)){const t=Date.parse(e.startISO)+s;return{...e,id:a,start:r,end:o,
startISO:new Date(t).toISOString(),endISO:new Date(t+i).toISOString(),ms:i}}const c={...e,id:a,start:r,end:o};if(t%6e4||n%6e4||Number.isFinite(e.ms))Object.assign(c,{ms:i,offsetMs:t%6e4,
precision:"cut"});return c}function ur(e,t,n=false){const a=[],s=[t];for(const i of e){if(i.id===t.id)continue;let e=cr(i),r=lr(i),o=cr(t),c=lr(t);if(nr(i)&&nr(t)){
o=e+Date.parse(t.startISO)-Date.parse(i.startISO);c=o+ar(t);r=e+ar(i)}const l=lr(i)-e!==ar(i)||lr(t)-cr(t)!==ar(t);if(l&&!(nr(i)&&nr(t))){
const t=Math.min(e,r),n=Math.max(e,r),a=Math.min(o,c),s=Math.max(o,c);if(t<s&&a<n)throw Error("调钟时段与手动记录重叠，请先核对实际时段，原记录已保留。")}if(!(e<c&&o<r)){s.push(i);continue}if(!n){a.push(i);continue}
if(l&&nr(i)&&nr(t)){const t=(t,n,a)=>{const s=Date.parse(i.startISO)+t-e,o=Date.parse(i.startISO)+n-e;return{...i,id:a,startISO:new Date(s).toISOString(),endISO:new Date(o).toISOString(),ms:o-s,
start:t===e?i.start:er(s,i.zone).clock,end:n===r?i.end:er(o,i.zone).clock}};if(e<o)s.push(t(e,o,i.id));if(r>c)s.push(t(c,r,e<o?V():i.id));continue}if(e<o)s.push(dr(i,e,o,i.id))
;if(r>c)s.push(dr(i,c,r,e<o?V():i.id))}if(a.length)return{conflicts:a};return{rows:s.sort((e,t)=>e.start.localeCompare(t.start))}}function pr(e,t,n){if(!e||!t)return null
;return ir(e,n,true).find(e=>e.date===t)?.row||null}function fr(e){const t=[],n=[];let a=0;function s(){for(let e=a;e<t.length;e++)t[e].columns=n.length;a=t.length;n.length=0}
for(const a of[...e].sort((e,t)=>cr(e)-cr(t))){const e=cr(a)/6e4,i=lr(a)/6e4;if(n.every(t=>t<=e))s();let r=n.findIndex(t=>t<=e);if(r<0)r=n.length;n[r]=i;t.push({r:a,lane:r,a:e,b:i})}s();return t}
function mr(e,t,n){const a=[];let s=t;const i=e.map(e=>[Math.floor(cr(e)/6e4),Math.ceil(lr(e)/6e4)]).sort((e,t)=>e[0]-t[0]);for(const[e,t]of i){if(e>=n)break;if(e>s)a.push([s,e]);s=Math.max(s,t,e+1)}
if(s<n)a.push([s,n]);return a}function hr(e,t,n,a){for(const s of a){for(const a of[$i(s.start),$i(s.end)]){if(a<=n)e=Math.max(e,a);else t=Math.min(t,a)}}const s=t-e<=30?e:Math.min(n,t-30);return{
start:Gi(s),end:Gi(Math.min(s+30,t))}}function yr(e,t=1440,n=null,a={},s=null){const i=e.plan||[],r=new Map,o=new Set,c=new Map;const l=new Map(i.map(e=>[e.id,[]]));const d=[],u=[]
;const p=e.date||s?.date||(n?.startISO?er(Date.parse(n.startISO),n.zone||Qi()).date:"");const f=s?.elapsed??t*6e4;const m=s?.midnight??(p?+new Date(p+"T00:00:00"):0);const h=([e,t],n)=>{const a=[]
;for(const[s,i]of n){if(i<=e)continue;if(s>=t)break;if(s>e)a.push([e,s]);e=Math.max(e,i)}if(t>e)a.push([e,t]);return a};const y=e=>e.reduce((e,[t,n])=>e+n-t,0);const v=(e,t)=>{if(!t.length)return
;e.push(...t);e.sort((e,t)=>e[0]-t[0])};const g=(e,t,n)=>{const a=ar(e);if(!a)return;const s=nr(e),c=cr(e)
;const u=s?Date.parse(e.startISO):Number.isFinite(c)?n?+new Date(n+"T"+e.start)+(e.offsetMs||0):c:NaN;const p=u+a;if(!Number.isFinite(u))return;const f=t?h([u,p],d):[[u,p]];if(t){v(d,f)
;r.set(e.cat,(r.get(e.cat)||0)+y(f))}for(const n of i){if(n.taskId&&e.taskId&&n.taskId!==e.taskId)continue;const a=e.planId===n.id;if(!a&&(!t||e.taskId||e.planId||e.cat!==n.cat))continue;let s=f
;if(!a){const e=u+$i(n.start)*6e4-c,t=u+$i(n.end)*6e4-c;s=f.map(([n,a])=>[Math.max(n,e),Math.min(a,t)]).filter(([e,t])=>e<t)}if(e.live&&s.length)o.add(n.id);const i=l.get(n.id)
;for(const e of s)v(i,h(e,i))}};const w=new Map;let b=0,k=0;function x(e,n){const a=ar(e);if(n){r.set(e.cat,(r.get(e.cat)||0)+a);if($i(e.start)<=t)b+=a}
if(l.has(e.planId))w.set(e.planId,(w.get(e.planId)||0)+a)}for(const t of[...e.tl||[],...e.tlShort||[]]){if(!t.end&&!nr(t))x(t,true);else g(t,true,p)}if(n)g(n,true,p)
;if(i.length)for(const[e,t]of Object.entries(a)){for(const n of t)if(l.has(n.planId)){if(!n.end&&!nr(n))x(n,false);else g(n,false,e)}}for(const[e,t]of r)r.set(e,t/6e4);for(const e of i){
const t=l.get(e.id);c.set(e.id,(y(t)+(w.get(e.id)||0))/6e4);let n=($i(e.end)-$i(e.start))*6e4;for(const e of t){if(!n)break;for(const[t,a]of h(e,u)){const e=Math.min(n,a-t);if(!e)break;v(u,[[t,t+e]])
;n-=e}}k+=Math.min(n,w.get(e.id)||0)}return{categories:r,byPlan:c,activePlans:o,completed:(y(u)+k)/6e4,unrecorded:Math.max(0,y(h([m,m+f],d))-b)/6e4,planned:i.reduce((e,t)=>e+$i(t.end)-$i(t.start),0)}}
const vr=["上课","学习","运动","吃饭","娱乐","社交","休息","睡觉","通勤","杂事"];const gr=["#315747","#496746","#a94c37","#e5a386","#868e83","#b6cfa0","#bacfa6","#57635a","#6f8070","#626c62"];const wr=vr.map((e,t)=>({
id:"c"+t,name:e,color:gr[t]}));const br=()=>Array.isArray(S.meta.tlcats)?S.meta.tlcats:wr;const kr=e=>br().find(t=>t.id===e)||{id:e,name:"已删除的类别",color:"#837e78"};function xr(e){
const t=e.trim().split(/\r?\n/);if(!t.length||t.length>12){return null}const n=[];for(const e of t){const t=/^(\d\d:\d\d)\s*[-–]\s*(\d\d:\d\d)\s+(\S{1,30})(?:\s+(.{1,160}))?$/.exec(e.trim())
;if(!t||!($i(t[1])<$i(t[2]))){return null}n.push({start:t[1],end:t[2],name:t[3],label:t[4]||""})}return n}function Sr(e,t){let n;const a=t=>{const n=e.getBoundingClientRect()
;return t.target===e&&(t.clientX<n.left||t.clientX>=n.right||t.clientY<n.top||t.clientY>=n.bottom)};e.addEventListener("pointerdown",e=>{n=e.isPrimary&&e.button===0&&a(e)?e:null})
;e.addEventListener("pointercancel",()=>n=null);e.addEventListener("touchstart",e=>{if(n&&e.cancelable)e.preventDefault()},{passive:false});function s(e){const s=n;n=null
;if(!s||!a(e)||Math.hypot(e.clientX-s.clientX,e.clientY-s.clientY)>12)return;e.preventDefault();e.stopPropagation();t()}e.addEventListener("pointerup",e=>{
if(e.pointerType==="touch"&&n?.pointerId===e.pointerId)s(e)});e.addEventListener("click",s)}function Ir(e){if(L("#schedule-picker"))return
;const t=e.dataset.schedule==="date",n=e.hasAttribute("data-optional");const a=document.createElement("dialog");a.id="schedule-picker";a.setAttribute("aria-labelledby","schedule-heading")
;const s=(e,t,n="")=>'<button type="button" data-pick="'+e+'" '+n+">"+t+"</button>";const i=e.value;let r=i,o=t?i.slice(0,7):"",c=false,l=false;const d=(i||F(new Date)).split(":")
;a.innerHTML='<header><h2 id="schedule-heading">'+_(e.getAttribute("aria-label"))+"</h2>"+(t?"":s("mode","手动输入",'class="linkbtn"'))+"</header>"+'<div class="pick-content"></div><footer>'+s("cancel","取消",'class="btn ghost"')+(n?s("clear","清除",'class="linkbtn"'):"")+s("ok","确认",'class="btn"')+"</footer>"
;const u=e=>a.querySelector(e),p=u(".pick-content"),f=u("[data-pick=ok]");function m(){const e=P(o+"-01"),t=new Date(e.getFullYear(),e.getMonth()+1,0).getDate()
;p.innerHTML='<div class="pick-month">'+s("prev","‹",'aria-label="上月"'+(o==="1000-01"?" disabled":""))+'<strong aria-live="polite">'+e.getFullYear()+"年"+(e.getMonth()+1)+"月</strong>"+s("next","›",'aria-label="下月"'+(o==="9999-12"?" disabled":""))+"</div>"+'<div class="pick-grid">'+Array.from("一二三四五六日",e=>"<span>"+e+"</span>").join("")+"<i></i>".repeat((e.getDay()+6)%7)+Array.from({
length:t},(e,t)=>{const n=o+"-"+R(t+1);return s("day",t+1,'data-date="'+n+'" aria-label="'+n+" "+K(n)+'" aria-pressed="'+(r===n)+'"')
}).join("")+'</div><div class="pick-caption" aria-live="polite"></div>';h()}function h(){u(".pick-caption").textContent="已选　"+r.slice(0,4)+"年"+U(r)+" "+K(r)}function y(){
const e=d.map((e,t)=>/^\d{2}$/.test(e)&&Number(e)<(t?60:24)?"":t?"分钟应为 00–59":"小时应为 00–23");f.disabled=e.some(Boolean);u(".pick-caption").textContent=e.filter(Boolean).join("，")
;a.querySelectorAll("input").forEach((t,n)=>t.setAttribute("aria-invalid",String(!!e[n])));if(!f.disabled)r=d.join(":");return!f.disabled}let v=0;const g=e=>e===0||e>12;function w(){
const e=Number(d[v]),t=u(".pick-dial");const n=u(".pick-hand");n.style.transform="rotate("+e*(v?6:30)+"deg)";n.style.height=(v?e%5?34:41:g(e)?25.5:41)+"%";n.classList.toggle("fine",!!(v&&e%5))
;u('[data-pick=unit][data-index="'+v+'"]').textContent=d[v];for(const n of t.querySelectorAll("button")){const t=Number(n.dataset.value)===e;n.setAttribute("aria-pressed",String(t))
;n.tabIndex=t||v&&Number(n.dataset.value)===e-e%5?0:-1}y()}function b(){const e=u(".pick-dial")
;for(const e of a.querySelectorAll("[data-pick=unit]"))e.setAttribute("aria-pressed",String(Number(e.dataset.index)===v));e.setAttribute("aria-label",v?"分钟":"小时");e.classList.toggle("minutes",!!v)
;e.innerHTML='<i class="pick-hand"></i>'+Array.from({length:v?60:24},(e,t)=>{const n=t*(v?6:30);if(v&&t%5)return'<i class="pick-tick" style="transform:rotate('+n+'deg)"></i>'
;const a=!v&&g(t),i=a?25.5:41,r=n*Math.PI/180
;return s("number",R(t),'data-value="'+t+'" aria-label="'+R(t)+(v?" 分":" 时")+'" class="'+(a?"inner":"outer")+'" style="left:'+(50+i*Math.sin(r))+"%;top:"+(50-i*Math.cos(r))+'%"')}).join("");w()}
function k(e){let t=null,n=false;function a(t){const a=e.getBoundingClientRect();const s=(t.clientX-a.left)/a.width-.5,i=(t.clientY-a.top)/a.height-.5;const r=Math.hypot(s,i);if(r<.1||!n&&r>.51)return
;const o=v?60:12;let c=Math.round(Math.atan2(s,-i)*o/(2*Math.PI)+o)%o;if(!v){const e=n?g(Number(d[0]))?.35:.315:.3325;if(r<e)c=c?c+12:0;else if(!c)c=12}if(!n||d[v]!==R(c)){n=true;d[v]=R(c);w()}}
e.onpointerdown=s=>{if(!s.isPrimary||s.button!==0||t!==null)return;t=s.pointerId;n=false;e.setPointerCapture(t);a(s)};e.onpointermove=e=>{if(e.pointerId===t)a(e)};e.onpointerup=e=>{
if(e.pointerId!==t)return;a(e);t=null;if(n&&!v){v=1;b()}};e.onlostpointercapture=e.onpointercancel=e=>{if(e.pointerId===t)t=null}}function x(){u("[data-pick=mode]").hidden=l
;u("[data-pick=mode]").textContent=c?"时钟选择":"手动输入";if(n)u("[data-pick=clear]").hidden=l;if(l){p.innerHTML="<p>确认后清除这个时间。</p>"+s("restore","保留时间",'class="linkbtn"');f.disabled=false;return}
p.innerHTML='<div class="pick-pair">'+["小时","分钟"].map((e,t)=>c?'<input aria-label="'+e+'" aria-describedby="pick-help" inputmode="numeric" autocomplete="off" data-index="'+t+'" value="'+_(d[t])+'">':s("unit",d[t],'data-index="'+t+'" aria-label="调整'+e+'"')).join('<span aria-hidden="true">:</span>')+"</div>"+(c?"":'<div class="pick-dial" role="group"></div>')+'<div class="pick-caption" id="pick-help" role="status"></div>'
;if(c){y();const e=u("input");e.focus({preventScroll:true});e.select()}else{k(u(".pick-dial"));b()}}const I=window.visualViewport;function E(){
a.style.setProperty("--visible",(I?.height||innerHeight)+"px");a.style.bottom=Math.max(0,innerHeight-(I?.height||innerHeight)-(I?.offsetTop||0))+"px"
;if(a.contains(document.activeElement)&&document.activeElement.matches("input"))document.activeElement.scrollIntoView({block:"nearest"})}const D=()=>O(false,true);function O(t=false,n=false){
if(!a.isConnected)return;window.removeEventListener("popstate",D);for(const e of["scroll","resize"])I?.removeEventListener(e,E);a.close();a.remove();if(!n&&history.state?.schedulePicker)history.back()
;if(t&&e.isConnected){e.value=l?"":r;e.dispatchEvent(new Event("change",{bubbles:true}))}(e.id==="plan-date"?L("#plan-date"):e)?.focus({preventScroll:true})}Sr(a,O);a.oncancel=e=>{e.preventDefault()
;O()};a.onclose=()=>O();a.onkeydown=e=>{if(!e.target.matches("[data-pick=number],[data-pick=unit]"))return;const t=e.target.dataset.index;const n=t===undefined?v:Number(t),a=n?59:23;const s={
ArrowUp:-1,ArrowLeft:-1,ArrowDown:1,ArrowRight:1}[e.key];if(!s&&!["Home","End"].includes(e.key))return;e.preventDefault();const i=Number(d[n])
;d[n]=R(e.key==="Home"?0:e.key==="End"?a:Math.max(0,Math.min(a,i+s)));if(n!==v){v=n;b()}else w();if(t===undefined)u('.pick-dial [tabindex="0"]').focus({preventScroll:true})};a.oninput=e=>{
d[e.target.dataset.index]=e.target.value;y()};a.onclick=e=>{const n=e.target.closest("[data-pick]");if(!n)return;const{pick:a,date:s,index:i}=n.dataset;switch(a){case"cancel":return O();case"ok":
if(t||l||y())O(true);return;case"prev":case"next":{const e=P(o+"-01");e.setMonth(e.getMonth()+(a==="next"?1:-1));o=H(e).slice(0,7);m();u("[data-pick="+a+"]").focus({preventScroll:true});return}
case"day":u("[aria-pressed=true]")?.setAttribute("aria-pressed","false");n.setAttribute("aria-pressed","true");r=s;h();return;case"unit":v=Number(i);b();return;case"number":if(e.detail)return
;d[v]=R(Number(n.dataset.value));v=1;b();u('.pick-dial [tabindex="0"]').focus({preventScroll:true});return;case"clear":l=true;break;case"restore":l=false;break;case"mode":if(!y()){
u("[aria-invalid=true]")?.focus();return}l=false;c=!c;break}x()};document.body.append(a);history.pushState({schedulePicker:true},"");window.addEventListener("popstate",D)
;for(const e of["scroll","resize"])I?.addEventListener(e,E);E();a.showModal();if(t)m();else x()}document.addEventListener("click",e=>{const t=e.target.closest("[data-schedule]");if(t)Ir(t)})
;document.addEventListener("keydown",e=>{if(e.target.matches("input[data-schedule]")&&["Enter"," "].includes(e.key)){e.preventDefault();Ir(e.target)}});function Er(e,t,n,a=false){
return'<input readonly role="button" inputmode="none" aria-haspopup="dialog" data-schedule="time" '+(a?'data-optional placeholder="选择时间" ':"")+e+' aria-label="'+_(t)+'" value="'+_(n==="24:00"?"00:00":n)+'">'
}const Dr=()=>L("#journal-dialog");const Or=(e,t,n="",a="btn ghost sm")=>'<button type="button" class="'+a+'" data-act="'+e+'" '+n+">"+_(t)+"</button>";const Ar=(e,t)=>"data-"+e+'="'+_(t)+'"'
;const jr=()=>Dr().close();function Cr(e){const t=Dr();t.innerHTML=e;if(!t.open){t.showModal()}}const qr={busy:false,asked:null,undo:null};function Mr(e,t){clearTimeout(qr.undo?.timer);qr.undo={
label:e,run:t,timer:setTimeout(()=>{qr.undo=null;Qs()},1e4)};Qs()}async function Tr(e,t=[],n=[]){if(typeof _d==="function")_d(e);if(typeof oc==="function")({changes:e,check:t}=oc(e,t))
;if(typeof pc==="function")({changes:e,check:t}=pc(e,t));if(le==="local"&&(typeof jd!=="undefined"&&jd||typeof Cd!=="undefined"&&Cd))throw Error("本地记录已改变或暂时无法读取，请刷新后重试。")
;if(e.some(([e,t])=>e==="meta"&&t==="tlcats")){e=[...e,["meta","tlcatsUpdated",{}]]}const a=new Set(e.map(([e,t])=>JSON.stringify([e,t])));if(a.size!==e.length)throw Error("同一份记录有两处更改，请重新确认。")
;for(const[e,n,a]of t){if(JSON.stringify(S[e][n])!==JSON.stringify(a))throw Error("记录已经改变，请重新确认。")}t=t.filter(([e,t])=>!a.has(JSON.stringify([e,t])))
;const s=Date.now(),i=e.map(([e,t,n])=>[e,t,n===undefined||Array.isArray(n)?n:{...n,_t:s}])
;if(S.meta.pendingTimer&&i.some(([e,t,n])=>e==="meta"&&t==="timer"&&n)&&!i.some(([e,t])=>e==="meta"&&t==="pendingTimer"))throw Error("请先到「我的记录」确认恢复的计时。");const r=i.map(([e,t])=>S[e][t])
;await ut(i,r,t,n);for(const[e,t,n]of i){if(n===undefined)delete S[e][t];else S[e][t]=n}At()}const Nr=e=>{if(L("#j-error")){L("#j-error").textContent=e}else{re(e)}}
;const Lr=e=>[...br(),...e&&!br().some(t=>t.id===e)?[kr(e)]:[]].map(t=>'<option value="'+_(t.id)+'"'+(t.id===e?" selected":"")+">"+_(t.name)+"</option>").join("")
;const _r=e=>/^#[\da-f]{6}$/i.test(kr(e).color)?kr(e).color:"#837e78";function Rr(e){return e?.parts.length===2?Object.fromEntries(e.parts.map(({date:e,row:t})=>[e,t.id])):null}function Hr(e){
if(!e?.planId||e.planDates)return e;let t;for(const n in S.days){for(const a of S.days[n].plan||[]){if(a.id!==e.planId)continue;if(t||!a.spanId||e.taskId&&e.taskId!==a.taskId)return e;t=Ko(n,a)}}
const n=Rr(t);return n?{...e,planDates:n}:e}function Pr(e,t){return t&&(e.planId===t||e.planDates&&Object.values(e.planDates).includes(t))}function Br(e,t,n=new Date){
const a=Hr(S.meta.timer),s=pr(a,t,n),i={};if(e.plan?.length){for(const[e,n]of Object.entries(S.days))if(e!==t&&(n.tl||n.tlShort))i[e]=[...n.tl||[],...n.tlShort||[]];for(const n of e.plan){
if(!n.spanId)continue;const a=Ko(t,n).parts.find(e=>e.date!==t);if(!a)continue;const s=(e,t,a)=>e?.map(e=>e.planId===t&&(!e.taskId||e.taskId===n.taskId)?{...e,planId:a}:e);e={...e,
tl:s(e.tl,a.row.id,n.id),tlShort:s(e.tlShort,a.row.id,n.id)};if(i[a.date])i[a.date]=s(i[a.date],n.id,a.row.id)}if(a?.planId&&e.plan.some(e=>Pr(a,e.id))){
for(const{date:e,row:s}of ir(a,n,true))if(e!==t)i[e]=[...i[e]||[],s]}}const r=+new Date(t+"T00:00:00"),o=+new Date(z(t,1)+"T00:00:00");const c=Math.max(0,Math.min(+n,o)-r);const l=yr(e,Gr(t,n),s,i,{
date:t,midnight:r,elapsed:c});const d=[...l.categories].sort((e,t)=>t[1]-e[1]).map(([e,t])=>kr(e).name+" · "+sr(Math.round(t*6e4))+(e===s?.cat?s.end==="24:00"?"（已跨日继续）":"（进行中）":""))
;for(const t of e.tlShort||[])d.push("其中短时投入 · "+t.start+"　"+(t.label||kr(t.cat).name)+" · "+sr(ar(t)));for(const t of e.tl||[])if(zr(t))d.push("其中 "+Jr(t))
;d.push("未记录 · "+sr(Math.round(l.unrecorded*6e4)));return{s:l,lines:d}}function zr(e){return nr(e)?lr(e)-cr(e)-ar(e):0}function Jr(e){const t=zr(e)
;return e.start+"–"+e.end+" "+(e.label||kr(e.cat).name)+(t?"（当地时钟"+(t>0?"前跳":"回拨")+"）":"")+" · 实际 "+sr(ar(e))}function Fr(e){const t=e.taskId&&Uo().find(t=>t.id===e.taskId);if(e.taskId&&!Wo(t)){
const n=typeof Td!=="undefined"&&Td.occupies&&!Td.occupies(e);return(t?.done?"已完成":t?.cancelled?"已取消":"关联已变动")+(n?" · 已释放":"")}const n=e.spanId?Hr(S.meta.timer):S.meta.timer
;return n&&(Pr(n,e.id)||n.taskId&&n.taskId===e.taskId)?"计时中":""}function Ur(e,t){const n=t.byPlan.get(e.id)||0,a=$i(e.end)-$i(e.start),s=Fr(e)
;const i=sr(Math.round(n*6e4)),r=n>a?"，超出 "+sr(Math.round((n-a)*6e4)):""
;return"计划 "+e.start+"–"+e.end+" "+kr(e.cat).name+" "+(e.label||"")+" → 实际做了 "+i+"（"+Math.min(100,Math.round(100*n/a))+"%"+r+(s?"，"+s:"")+"）"}function Wr(e,t){const{s:n}=Br(e,t)
;return[...[...e.tl||[],...e.tlShort||[]].map(e=>Jr(e)),...(e.plan||[]).map(e=>Ur(e,n))].slice(0,120).map(e=>e.slice(0,300))}function Kr(e,t){
if(!t.tl?.length&&!t.tlShort?.length&&!t.plan?.length&&!pr(S.meta.timer,e,new Date)){return""}
return'<a class="card journal-link" href="#tl?date='+e+'"><strong>今天的时间</strong><span>'+_(Br(t,e).lines.slice(0,3).join("　"))+"</span><b>›</b></a>"}const Vr=1.25;function Yr(e,t,n){
const a=t?'<span class="tl-state">'+_(t.split(" · ")[0])+"</span>":Or("tlFromPlan","开始",n+' aria-label="开始 '+_(e.label||kr(e.cat).name)+'"',"tl-inline")
;const chat=e.src?.type==="chat"&&Cc?'<a class="tl-chat" href="#chat?id='+encodeURIComponent(e.src.chatId)+'">对话 ↗</a>':"";return a+chat}function $r(e){const t=G(me).plan?.find(t=>t.id===e.dataset.id)
;if(!t)return;const n=Ar("id",t.id)+' data-kind="plan"'
;Cr('<h2 class="tl-title">'+_(t.label||kr(t.cat).name)+"</h2><p>"+_(t.start+"–"+t.end)+"　"+_(kr(t.cat).name)+'</p><div class="row tl-actions">'+Yr(t,Fr(t),n)+Or("tlEdit","编辑",n)+Or("jClose","关闭")+"</div>")
;const a=Dr().querySelector(".tl-chat");if(a)a.addEventListener("click",jr)}function Gr(e,t){const n=H(t);return e<n?1440:e>n?0:$i(F(t))}function Xr(e,t=new Date){const n=Hr(S.meta.timer),a=H(t)
;let s=pr(n,me,t);if(!s&&n&&Date.parse(n.startISO)<=+t){const e=er(+t,n.zone);if(e.date===me)s={...n,live:true,start:e.clock,end:e.clock,startISO:t.toISOString(),endISO:t.toISOString(),ms:0}}
const i=(e.tl||[]).filter(zr);const r=(e.tl||[]).filter(e=>!zr(e)),o=e.plan||[];const c=s&&zr(s);if(s&&!c)r.push(s);const l=s?.end==="24:00"
;const d=l?"当日计入 ":s&&Date.parse(s.startISO)>Date.parse(n.startISO)?"今天已计 ":"已持续 "
;const u=s?'<div class="tl-progress"><div class="tl-live-title"><b>'+(l?"已跨日继续":"正在进行")+"</b> "+_(s.label||kr(s.cat).name)+"</div><small>"+s.start+'–<span class="tl-through">'+s.end+'</span><span class="tl-spent" data-prefix="'+d+'" data-since="'+Date.parse(s.startISO)+'" data-until="'+(s.end==="24:00"?Date.parse(s.endISO):"")+'">'+d+sr(s.ms)+"</span></small></div>":""
;const p=(e.tlShort||[]).reduce((e,t)=>e+ar(t),0);const f=p?'<p class="fine">短时投入合计 '+sr(p)+"，明细见当天小结。</p>":"";const m=i.map(e=>Or("tlEdit",Jr(e),Ar("id",e.id)+' data-kind="tl"',"tl-shift")).join("")
;const h=Gr(me,t);const y=Vr,v=e=>e*y;function g(e,t){return fr(e).map(({r:e,lane:n,a:a,b:s,columns:i})=>{const r="top:"+v(a)+"px;height:"+(s-a)*y+"px;left:"+n/i*100+"%;width:"+100/i+"%"
;if(e.live)return'<div class="tl-live" style="'+r+'">'+u+"</div>";const o=Ar("id",e.id)+" "+Ar("kind",t);const c=t==="plan",l=c?Fr(e):"";const d=e.label||kr(e.cat).name,p=e.start+"–"+e.end
;const f=c?Yr(e,l,o):"";const m=Or(c?"tlDetails":"tlEdit",d,o+' aria-label="'+_(d+" "+p+" "+l)+'"',"tl-row-main");const h="<time>"+_(p)+"</time>"
;return'<div class="tl-block '+t+'" '+Ar("row",e.id)+' data-hour="'+Math.floor(a/60)+'" style="'+r+";--tint:"+_r(e.cat)+'">'+'<div class="tl-body">'+m+h+"<small>"+sr(ar(e))+"</small>"+f+"</div></div>"
}).join("")}const w=g(o,"plan"),b=g(r,"tl");const k=mr([...r,...e.tlShort||[]],0,h);const x=m||c?"":k.map(([e,t])=>{
const n=Ar("start",Gi(e))+" "+Ar("end",Gi(t))+' data-hour="'+Math.floor(e/60)+'" aria-label="补记 '+Gi(e)+"–"+Gi(t)+' 内的时段" style="top:'+v(e)+"px;height:"+v(t-e)+'px"'
;return Or("tlGap",t-e<24?"":"＋ 补记",n,t-e<24?"tl-gap tl-tiny":"tl-gap")}).join("");let I="";for(let e=0;e<=1440;e+=60){I+='<time style="top:'+v(e)+'px">'+(e===1440?"次日 00:00":Gi(e))+"</time>"}
const E=me===a?'<div class="tl-now-line" aria-hidden="true" style="top:'+v(h)+'px"></div>':""
;const D='<div class="tl-columns"><span></span><b>计划</b><div><b>实际</b>'+Or("tlNow","回到现在","","linkbtn")+"</div></div>"
;return m+f+(c?u:"")+D+'<div class="tl-chart" style="height:'+v(1440)+'px"><div class="tl-axis">'+I+"</div>"+'<div class="tl-track tl-plans">'+w+'</div><div class="tl-track tl-actual">'+x+b+"</div>"+E+"</div>"
}let Qr,Zr=false;function eo(){const e=L(".tl-chart");if(!e)return null;return e.getBoundingClientRect().top-L("#workspace").getBoundingClientRect().top}function to(){const e=eo()
;Qr=e!==null&&e<L("#workspace").clientHeight?e:null}function no(){const e=L(".tl-chart");if(!e)return;const t=L("#day-shell").offsetHeight+L(".tl-columns").offsetHeight+16+60*Vr
;L("#workspace").scrollTop+=eo()+$i(F(new Date))*Vr-t}function ao(e){co();if(!L(".tl-chart"))return;const{samePage:t}=e.detail;const n=Zr||!t&&me===H(new Date);Zr=false;const a=Qr
;requestAnimationFrame(()=>{if(!L(".tl-chart"))return;if(n)no();else if(t&&a!==null)L("#workspace").scrollTop+=eo()-a})}function so(){const e=L(".tl-plans");if(!e)return;const t=L(".tl-actual")
;let n=null;t.addEventListener("touchstart",e=>{n=e.touches[0].clientY},{passive:true});t.onpointerdown=e=>{if(e.pointerType!=="touch")n=null};t.onclick=t=>{
const a=t.target.closest(".tl-gap"),s=n??t.clientY;n=null;if(!a)return;const i=a.getBoundingClientRect();if(t.detail&&(s<i.top||s>=i.bottom)){t.stopPropagation();return}
a.dataset.minute=t.detail?Math.floor((s-e.getBoundingClientRect().top)/Vr):$i(a.dataset.start)};let a=null;e.onpointerdown=t=>{
a=t.isPrimary&&t.button===0&&t.target===e?[t.clientX,t.clientY,L("#workspace").scrollTop]:null};e.onpointermove=e=>{if(a&&Math.hypot(e.clientX-a[0],e.clientY-a[1])>8)a=null};e.onpointercancel=()=>{
a=null};e.onclick=t=>{if(t.target!==e||!a||Math.abs(L("#workspace").scrollTop-a[2])>3)return;a=null;const n=t.clientY-e.getBoundingClientRect().top;if(n>=0&&n<1440*Vr)mo("plan",{
start:Gi(Math.min(1439,Math.round(n/Vr)))})}}function io(e){
return Array.from(document.querySelectorAll(".tl-chart .tl-mark,.tl-chart .tl-tiny")).filter(t=>t.dataset.hour===e).sort((e,t)=>e.offsetTop-t.offsetTop)}function ro(e){const t=e.dataset.hour,n=io(t)
;if(!n.length)return;const a=n.map(e=>{if(e.classList.contains("tl-gap")){const{start:t,end:n}=e.dataset
;return'<div class="tl-entry tl-missing">'+Or("tlGap",t+"–"+n+"　补记空档 ›",Ar("start",t)+" "+Ar("end",n),"tl-inline")+"</div>"}const t=e.querySelector(".tl-row-main"),n=e.querySelector("time")
;const a=Array.from(e.querySelectorAll(".tl-inline,.tl-state,.tl-chat"),e=>e.outerHTML).join("")
;return'<div class="tl-entry"><div>'+n.outerHTML+" · "+(e.classList.contains("plan")?"计划":"实际")+t.outerHTML+"</div>"+a+"</div>"});Cr("<h2>"+R(t)+":00 附近的时段</h2>"+a.join("")+Or("jClose","关闭"))
;Dr().querySelector(".tl-row-main,.tl-inline")?.focus({preventScroll:true})}let oo;function co(){oo?.disconnect();const e=L(".tl-board");if(!e)return;so()
;const t=L("#day-shell"),n=e.querySelector(".tl-axis");function a(e){const t=e.clientHeight,n=e.clientWidth;const a=parseFloat(getComputedStyle(e).fontSize);const s=n/a,i=t/a
;const r=e.querySelector(".tl-state");const o=r?Math.max(3,r.textContent.length):2.5;const c=s<o+4.5;const l=e.querySelector(".tl-chat");const d=l&&!c&&i>=9.2&&s>=8
;e.classList.toggle("tl-mark",t<32||i<1.8||s<2.1);e.classList.toggle("tl-compact",c);e.classList.toggle("tl-timespan",i>=4.6&&s>=7.1);e.classList.toggle("tl-long",i>=6.4&&s>=7.1)
;e.classList.toggle("tl-wrap",c?i>=3.1:i>=(d?10.2:7.6));e.classList.toggle("tl-source",!!d);const u=e.firstElementChild;if(u.scrollWidth>n+1||u.scrollHeight>t){
e.classList.remove("tl-source","tl-long","tl-timespan");e.classList.add("tl-compact");if(u.scrollHeight>t)e.classList.remove("tl-wrap")}}function s(){
e.style.setProperty("--tl-head",t.offsetHeight+"px");e.querySelectorAll(".tl-block").forEach(a);const s=new Map;e.querySelectorAll(".tl-mark,.tl-tiny").forEach(e=>{const t=e.dataset.hour
;s.set(t,(s.get(t)||0)+1)});n.querySelectorAll(".tl-near").forEach(e=>{if(!s.has(e.dataset.hour))e.remove()});for(const[e,t]of s){let a=n.querySelector('[data-hour="'+e+'"]');if(!a){
a=document.createElement("button");a.type="button";a.className="tl-near";a.dataset.act="tlHour";a.dataset.hour=e;a.style.top=(Number(e)*60+14)*Vr+"px";n.append(a)}a.textContent=t+"项"
;a.setAttribute("aria-label",R(e)+"点的短时段与空档，共"+t+"项")}}s();oo=new ResizeObserver(s);for(const n of[t,e.querySelector("h2"),e.querySelector(".tl-chart")])oo.observe(n)}function lo(e){
const{s:t,lines:n}=Br(e,me)
;return"<h2>当天小结</h2>"+n.map(e=>"<p>"+_(e)+"</p>").join("")+(e.plan||[]).map(e=>"<p>"+_(Ur(e,t))+"</p>").join("")+(e.plan?.length?"<strong>计划 "+Xi(t.planned)+"，按计划完成 "+sr(Math.round(t.completed*6e4))+"</strong>":"")
}function uo(){Eo=H(new Date);Do=Cs();const e=G(me),t=S.meta.timer
;const n='<section id="tl-now" class="card"><span class="fine">'+(t?"正在做":"当前行动")+"</span><h2>"+(t?_(kr(t.cat).name)+' <small class="tl-elapsed">本次共 '+sr(Math.max(0,Date.now()-Date.parse(t.startISO)))+"</small>":"现在在做什么？")+"</h2>"+(t?"<p>"+_(t.label)+"</p>"+(t.actionStep&&t.actionStep!==t.label?'<p class="fine">这次先做　'+_(t.actionStep)+"</p>":"")+Or("tlStop","结束")+" "+Or("tlRenameTimer","改备注"):"")+"</section>"
;const a=me===H(new Date)?'<div class="tl-cats">'+br().map(e=>'<div style="--tint:'+_r(e.id)+'">'+Or("tlStart",e.name,Ar("cat",e.id),"tl-cat")+Or("tlStartNote","…",Ar("cat",e.id)+' aria-label="'+_(e.name)+'备注"',"tl-more")+"</div>").join("")+"</div>":""
;return'<div class="tl-page">'+n+a+'<div class="row">'+Or("tlNewPlan","排计划")+(me<=Eo?Or("tlNew","补记时段"):"")+Or("tlCategories","管理类别","","linkbtn")+'</div><section class="card tl-board"><h2>时间线</h2>'+Xr(e)+'</section><section class="card" id="tl-summary">'+lo(e)+"</section></div>"
}function po(e,t,n){
return"<label>"+t+'<span class="tl-times">'+Or("tlStep","−5",Ar("field",e)+' data-delta="-5"')+Er('id="tl-'+e+'"',e==="start"?"开始时间":"结束时间",n)+Or("tlStep","+5",Ar("field",e)+' data-delta="5"')+"</span></label>"
}function fo(e,t){const n=G(e),a=pr(S.meta.timer,e,t);const s=[...n.tl||[],...n.tlShort||[]];if(a)s.push(a);const i=mr(s,0,Gr(e,t));if(!i.length)return null;const[r,o]=i[i.length-1];return{
start:Gi(Math.max(r,o-30)),end:Gi(o)}}function mo(e,t={}){if(e==="tl"&&!t.start){t=fo(me,new Date);if(!t)return re("这一天还没有可补记的完整分钟。")}const n=e==="plan"&&t.id?Ko(me,t):null;if(n)t=n.parts[0].row
;const a=n?.date||me,s=t.start||Gi(Math.min(1410,$i(F(new Date)))),i=n?.end||t.end||Gi(Math.min(1440,$i(s)+30))
;const r=e==="plan"?'<label>安排方式<select id="tl-flex"><option value="fixed">固定安排</option><option value="flexible"'+(t.flex===true?" selected":"")+">可以调整</option></select></label>":""
;Cr("<h2>"+(t.id?"编辑":e==="tl"?"补记":"新增")+(e==="tl"?"实际时段":"计划")+'</h2><label>类别<select id="tl-cat">'+Lr(t.cat||br()[0]?.id)+'</select></label><label>备注<input id="tl-label" maxlength="160" value="'+_(t.label||"")+'"></label>'+po("start","开始",s)+po("end","结束（00:00 表示午夜）",i)+r+'<p id="j-error" role="status"></p><div class="row">'+Or("tlSave","保存","","btn")+(t.id?Or("tlDelete","删除"):"")+Or("jClose","取消")+"</div>")
;qr.editor={span:n,date:a,kind:e,row:t}}function ho(){const{date:e,kind:t,row:n}=qr.editor,a=L("#tl-cat").value,s=L("#tl-start").value,i=L("#tl-end").value==="00:00"?"24:00":L("#tl-end").value
;const r=t==="tl"&&nr(n);const o=t==="tl"&&s===n.start&&(i===n.end||i==="24:00"&&n.end==="00:00");if(!a||!Number.isFinite($i(s)+$i(i))||s===i&&!o||s==="00:00"&&i==="24:00"&&t==="plan"&&n.taskId){
return Nr("请填写类别和两个不同的时间。")}const c={...n,id:n.id||V(),cat:a,start:s,end:i,label:L("#tl-label").value.trim(),src:n.src||"manual"};if(t==="plan"){
c.flex=L("#tl-flex")?L("#tl-flex").value==="flexible":n.flex===true;const t=Uo().find(e=>e.id===n.taskId);if(t)return yo([],$o(t,c,true));const a=qr.editor.span?.parts||[]
;if(i<s)c.spanId=n.spanId||V();else delete c.spanId;const r=[];const o=[{...c,end:i<s?"24:00":i}];if(i<s)o.push({...c,id:a[1]?.row.id||V(),start:"00:00"})
;for(let t=0;t<Math.max(o.length,a.length);t++){const n=z(e,t),s=G(n);s.plan=(s.plan||[]).filter(e=>e.id!==a[t]?.row.id);if(o[t])s.plan.push(o[t]);r.push(["days",n,s])}return yo([],r)}if(o){
c.end=n.end;return yo([{date:e,kind:t,row:c}],[])}if(r||n.ms!==undefined){for(const e of["startISO","endISO","ms","zone","offsetMs","precision"])delete c[e];c.src="manual"}if(i<s){return yo([{date:e,
kind:t,row:{...c,end:"24:00"}},{date:z(e,1),kind:t,row:{...c,id:V(),start:"00:00"}}],[])}return yo([{date:e,kind:t,row:c}],[])}async function yo(e,t,n,a=false,s,i=[],r=[]){
const o=e.some(e=>e.kind!=="plan")&&!t.some(([e,t])=>e==="meta"&&t==="timer");if(o){const t=S.meta.timer,n=new Date,a=H(n);const s=$i(F(n))*6e4+n.getSeconds()*1e3+n.getMilliseconds()
;i=[...i,["meta","timer",t]];for(const{date:i,kind:r,row:o}of e){if(r==="plan")continue;const e=nr(o)?Date.parse(o.endISO)>+n:i>a||i===a&&lr(o)>s;if(e){
Nr("实际时段不能包含未来时间。请将结束时间调整到当前时间（"+a+" "+F(n)+"）或更早。");return false}if(!t)continue;const c=pr(t,i,n);if(!c)continue;const l=t.label||kr(t.cat).name;const d=(e,t)=>{
const n=new Date(t),a=n.getSeconds(),s=n.getMilliseconds();return a||s?e+":"+R(a)+(s?"."+String(s).padStart(3,"0"):""):e};const u=i+" "+d(c.start,c.startISO)+"–"+d(c.end,c.endISO);let p;try{
p=ur([c],o).conflicts}catch(e){throw Error("「"+l+"」"+u+"："+e.message)}if(p){Nr("与正在计时的「"+l+"」重叠（"+u+"）。请调整时间，或取消后先处理计时。");return false}}}const c=new Map,l=[];for(const{date:t,kind:n,row:s}of e){
const e=c.get(t)||G(t);c.set(t,e);const i=e[n]||[];if(n==="plan"){e.plan=i.filter(e=>e.id!==s.id).concat(s)}else{const t=(e.tlShort||[]).filter(e=>!e.end&&!nr(e))
;const n=(e.tlShort||[]).filter(e=>e.end||nr(e));const i=ur([...e.tl||[],...n],s,a);if(i.conflicts)l.push(...i.conflicts);else{const n=i.rows.filter(e=>!rr(e));const a=[...t,...i.rows.filter(rr)]
;if(e.tl||n.length)e.tl=n;if(e.tlShort||a.length)e.tlShort=a}}}if(l.length){const a=S.meta.timer;const o=[...t,...[...c.keys()].map(e=>["days",e])].map(([e,t])=>[e,t,S[e][t]]);qr.crop=()=>{
if(t.some(([e,t])=>e==="meta"&&t==="timer")&&a!==S.meta.timer){jr();throw Error("计时已改变，请重新确认。")}if(o.some(([e,t,n])=>S[e][t]!==n)){jr();throw Error("记录已经改变，请重新核对重叠时段。")}return yo(e,t,n,true,s,i,r)}
;Cr("<h2>实际时段重叠</h2><p>"+l.map(e=>_(e.start+"–"+e.end+" "+kr(e.cat).name+" "+e.label)).join("<br>")+'</p><p id="j-error" role="alert"></p>'+Or("tlCrop","裁剪相邻时段","","btn")+" "+Or("jClose","取消"))
;return false}await Tr([...c].map(([e,t])=>["days",e,t]).concat(t),i,r);jr();render(true);s?.();if(xs()){return true}const d=L("#tl-now");if(n&&d){const e=d.getBoundingClientRect();d.animate([{
transform:"translate("+(n.x-e.x)+"px,"+(n.y-e.y)+"px) scale(.35)",opacity:.3},{transform:"none",opacity:1}],{duration:220})}for(const{row:t}of e){
document.querySelector('[data-row="'+CSS.escape(t.id)+'"]')?.animate([{transform:"scaleY(.1)",opacity:0},{transform:"scaleY(1)",opacity:1}],{duration:220})}return true}
function vo(e,t="",n,a,s=new Date,i,r,o=[],c="",l=false){const d=S.meta.timer;if(!Number.isFinite(+s)||d&&!(+s>=Date.parse(d.startISO))){Nr("结束时间早于开始时间或日期异常，请检查设备时钟。原计时已保留。");return false}
if(!d&&!e)return false;let u=null,p;if(e&&n){for(const[e,t]of Object.entries(S.days)){u=t.plan?.find(e=>e.id===n);if(u){p=e;break}}if(!u||u.taskId&&i&&u.taskId!==i)throw Error("时段关联已改变，请重新选择。")
;if(u.taskId)i=u.taskId}const f=e&&i&&Qo(i,o);const m=Hr(d);if(e&&d&&(i&&d.taskId===i||Pr(m,n)))return false;if(e&&d&&!l){if(f)return ec(f,false,{rows:o,label:t,afterCommit:r,step:c});qr.switchFree={
current:d,cat:e,label:t,planId:n,origin:a,selected:u}
;Cr("<h2>正在计时</h2><p>"+_(d.label||kr(d.cat).name)+"</p>"+"<p>结束这段计时，开始「"+_(t||kr(e).name)+'」？</p><p id="j-error" role="alert"></p>'+Or("tlSwitchFree","结束计时并切换","","btn")+" "+Or("jClose","继续当前计时"))
;return false}const h=f&&Yo(f);const y=h||u&&Ko(p,u);const v=Rr(y);const g=d?ir(m,s).map(e=>({...e,kind:rr(e.row)?"tlShort":"tl"})):[];const w=e?{cat:e,label:t,startISO:s.toISOString(),zone:Qi(),
...f?{taskId:i,actionStep:c||Zo(f,h)}:{},...v?{planDates:v}:{},...n?{planId:n}:{}}:undefined;const b=(y?.parts||[]).map(({date:e})=>["days",e,S.days[e]])
;return yo(g,[...o,["meta","timer",w]],a,false,r,b)}function go(){const e=S.meta.timer;if(!de||!e||qr.asked===e.startISO||Date.now()-Date.parse(e.startISO)<=16*36e5||Dr().open){return}
qr.asked=e.startISO;Cr("<h2>还在做「"+_(kr(e.cat).name)+"」吗？</h2>"+Or("tlEndAt","在某个时间结束")+" "+Or("jClose","继续"))}function wo(){
Cr("<h2>管理类别</h2>"+br().map(e=>'<div class="row"><b>'+_(e.name)+"</b>"+Or("tlCategoryEdit","编辑",Ar("cat",e.id),"linkbtn")+"</div>").join("")+Or("tlCategoryEdit","添加类别")+" "+Or("jClose","完成"))}
function bo(e){const t=br().find(t=>t.id===e)
;Cr("<h2>"+(t?"编辑类别":"添加类别")+'</h2><label>名称<input id="tl-name" maxlength="30" value="'+_(t?.name||"")+'"></label><label>颜色<input type="color" id="tl-color" value="'+_r(e)+'"></label><p id="j-error"></p>'+Or("tlCategorySave","保存",Ar("cat",e||""))+" "+(t?Or("tlCategoryDelete","删除",Ar("cat",e)):"")+" "+Or("jClose","取消"))
}function ko(e,t){
Cr("<h2>"+_(kr(e).name)+'</h2><label>备注<input id="tl-note" maxlength="160" value="'+_(t?S.meta.timer.label:"")+'"></label>'+Or(t?"tlNoteSave":"tlNoteStart",t?"保存":"开始",Ar("cat",e))+" "+Or("jClose","取消"))
;L("#tl-note").focus()}const xo={tlDetails:$r,tlHour:ro,tlNow(){const e=H(new Date);if(me===e)no();else{Zr=true;Os(e)}},jClose:jr,tlCategories:wo,tlCategoryEdit:e=>bo(e.dataset.cat),
async tlCategorySave(e){const t=e.dataset.cat||V(),n=L("#tl-name").value.trim(),a=L("#tl-color").value;if(!n||br().some(e=>e.id!==t&&e.name===n)){return Nr("请填写不重复的类别名称。")}
const s=br().slice(),i=s.findIndex(e=>e.id===t);s.splice(i<0?s.length:i,i<0?0:1,{id:t,name:n,color:a});await Tr([["meta","tlcats",s]]);wo()},async tlCategoryDelete(e){
await Tr([["meta","tlcats",br().filter(t=>t.id!==e.dataset.cat)]]);wo()},tlStart:e=>vo(e.dataset.cat,"",null,e.getBoundingClientRect()),tlStartNote:e=>ko(e.dataset.cat,false),
tlRenameTimer:()=>ko(S.meta.timer.cat,true),async tlNoteSave(){await Tr([["meta","timer",{...S.meta.timer,label:L("#tl-note").value.trim()}]]);jr()},
tlNoteStart:e=>vo(e.dataset.cat,L("#tl-note").value.trim()),tlStop:()=>vo(null),tlEndAt(){
Cr('<h2>在某个时间结束</h2><label>日期<input id="tl-end-day" readonly role="button" data-schedule="date" aria-haspopup="dialog" aria-label="结束日期" value="'+H(new Date)+'"></label><label>时间'+Er('id="tl-end-at"',"结束时间",F(new Date))+'</label><p id="j-error"></p>'+Or("tlEndAtSave","结束")+" "+Or("jClose","继续"))
},tlEndAtSave(){const e=new Date(L("#tl-end-day").value+"T"+L("#tl-end-at").value);if(!Number.isFinite(+e)||e>new Date){return Nr("请选择已经过去的时间。")}return vo(null,"",null,null,e)},
tlEdit:e=>mo(e.dataset.kind,G(me)[e.dataset.kind].find(t=>t.id===e.dataset.id)),tlNewPlan:()=>mo("plan"),tlNew:()=>mo("tl"),tlGap(e){const t=$i(e.dataset.start),n=$i(e.dataset.end)
;const a=Math.max(t,Math.min(n-1,Number(e.dataset.minute)||t));const s=hr(t,n,a,G(me).plan||[]);mo("tl",s)},tlFromPlan(e){const t=G(me).plan?.find(t=>t.id===e.dataset.id)
;if(!t)throw Error("时段已改变，请重新选择。");if(t.taskId)return ec(Qo(t.taskId),false,{label:t.label});return vo(t.cat,t.label,t.id,e.getBoundingClientRect())},tlSwitchFree(){const e=qr.switchFree
;if(!e||e.current!==S.meta.timer)throw Error("原计时已改变，请重新确认。");if(e.selected&&!Object.values(S.days).some(t=>t.plan?.includes(e.selected)))throw Error("时段已改变，请重新选择。")
;return vo(e.cat,e.label,e.planId,e.origin,new Date,null,null,[],"",true)},tlStep(e){const t=L("#tl-"+e.dataset.field),n=e.dataset.field==="end"&&t.value==="00:00"?1440:$i(t.value)
;t.value=Gi(Math.max(0,Math.min(e.dataset.field==="end"?1440:1439,n+Number(e.dataset.delta)))%1440)},tlSave:ho,tlCrop:()=>qr.crop(),async tlDelete(){const{date:e,kind:t,row:n}=qr.editor,a=G(e)
;if(t==="plan"){const a=qr.editor.span.parts.map(e=>({...e,kind:t}));const s=a.map(({date:e,row:t})=>{const n=G(e);n.plan=n.plan.filter(e=>e.id!==t.id);return["days",e,n]});await Tr(s);jr()
;Mr("已删除时段",()=>{const t=n.taskId&&Uo().find(e=>e.id===n.taskId);if(n.taskId&&(!t||Yo(t)||Jo(t.day,n.start)!==e))throw Error("任务已调整，请在计划页面重新关联。");return yo(a,[])});return}
a[t]=a[t].filter(e=>e.id!==n.id);await Tr([["days",e,a]]);jr();Mr("已删除时段",()=>yo([{date:e,kind:t,row:n}],[]))}};function So(e=Date.now()){
const t=S.meta.timer?Math.max(0,Math.floor((e-Date.parse(S.meta.timer.startISO))/1e3)):0;return R(Math.floor(t/3600))+":"+R(Math.floor(t/60)%60)+":"+R(t%60)}let Io=Math.floor(Date.now()/6e4),Eo,Do
;function Oo(e=false){if(document.hidden||!S.meta.timer&&fe!=="tl")return;const t=Math.floor(Date.now()/6e4),n=L(".tl-elapsed"),a=S.meta.timer;if(n&&fe!=="tl"){
if(n.firstChild?.nodeType===3)n.firstChild.nodeValue=So();else n.textContent=So()}if(n&&a&&fe==="tl")n.textContent="本次共 "+sr(Math.max(0,Date.now()-Date.parse(a.startISO)));if(n&&a&&fe==="tl"){
const e=L(".tl-spent");if(e&&!e.dataset.until){const t=Math.max(0,Date.now()-Number(e.dataset.since));e.textContent=e.dataset.prefix+sr(t);const n=L(".tl-live");if(n)n.style.height=t/6e4*Vr+"px"}}
if(!e&&t===Io)return;Io=t;if(fe==="review"&&a&&!he&&!document.activeElement?.matches("textarea,input")){const e=document.querySelector('.journal-link[href^="#tl?date="] span')
;if(e)e.textContent=Br(G(me),me).lines.slice(0,3).join("　")}if(fe==="tl"&&L(".tl-board")){const e=H(new Date);if(e!==Eo&&!Dr().open){
if(me===Eo&&!new URLSearchParams(location.hash.split("?")[1]).has("date")){me=e;Zr=true}render(true);return}if(Do!==Cs()||e!==Eo){Do=Cs();_s()}go();const t=G(me),n=L(".tl-board")
;const a=document.activeElement;const s=n.contains(a)?a.dataset:null;n.innerHTML="<h2>时间线</h2>"+Xr(t);co();L("#tl-summary").innerHTML=lo(t)
;if(s)Array.from(n.querySelectorAll("[data-act]")).find(e=>e.getClientRects().length&&["act","id","start","kind","hour"].every(t=>e.dataset[t]===s[t]))?.focus({preventScroll:true})}}
setInterval(Oo,1e3);const Ao={doc:null,dirty:false,timer:null,q:"",menu:false,error:""};const jo=e=>"memo:"+e
;const Co=()=>Object.entries(S.meta).filter(([e,t])=>e.startsWith("memo:")&&t&&typeof t.text==="string").map(([,e])=>e);const qo=(e,t)=>String(t.updated).localeCompare(String(e.updated))
;const Mo=e=>e.text.trim().split(/\r?\n/)[0];function To(){const e=Co().sort(qo)
;return'<a class="card journal-link" href="#memo"><strong>备忘录</strong><span>'+e.length+" 条"+(e.length?" · "+_(Mo(e[0])):"")+"</span><b>›</b></a>"}function No(){
const e=Ao.q.trim().toLocaleLowerCase(),t=Co().filter(t=>t.text.toLocaleLowerCase().includes(e)).sort((e,t)=>Number(t.pinned)-Number(e.pinned)||qo(e,t))
;return t.map(e=>'<a class="memo-item" href="#memo?id='+encodeURIComponent(e.id)+'"><strong>'+(e.pinned?"<small>置顶</small> ":"")+_(Mo(e))+"</strong><span>"+_((e.text.trim().split(/\r?\n/)[1]||"").slice(0,90))+"</span><time>"+_(new Date(e.updated).toLocaleString("zh-CN",{
month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit"}))+"</time></a>").join("")||'<p class="fine">'+(e?"没有匹配的备忘。":"还没有备忘。")+"</p>"}function Lo(e){const t=(new Date).toISOString();return{id:e,
text:"",pinned:false,created:t,updated:t,items:[],due:null,remind:null}}function _o(){const e=new URLSearchParams(location.hash.split("?")[1]).get("id");if(!e){
return'<section class="card"><div class="memo-head"><h1>备忘录</h1>'+Or("memoNew","新建")+'</div><input id="memo-search" type="search" aria-label="搜索备忘全文" placeholder="搜索全文" value="'+_(Ao.q)+'"><div id="memo-list">'+No()+"</div></section>"
}if(Ao.doc?.id!==e){Ao.doc=Y(S.meta[jo(e)])||Lo(e);Ao.dirty=false;Ao.error="";Ao.menu=false}const t=Ao.doc
;return'<section class="memo-editor"><header class="memo-head"><a href="#memo">‹ 备忘录</a><a class="home-link" href="#home" aria-label="回到今天">今天</a><span class="fine" id="memo-status">'+_(Ao.error)+"</span>"+Or("memoMenu","⋯",'aria-label="备忘菜单"')+"</header>"+(Ao.menu?'<div class="row memo-menu">'+Or("memoPin",t.pinned?"取消置顶":"置顶")+Or("memoDelete","删除")+"</div>":"")+'<textarea id="memo-text" aria-label="备忘正文" placeholder="第一行写标题">'+_(t.text)+"</textarea></section>"
}function Ro(){const e=L("#memo-text");if(e){e.style.height="auto";e.style.height=Math.max(e.scrollHeight,window.innerHeight*.6)+"px"}}async function Ho(){clearTimeout(Ao.timer);const e=Ao.doc
;if(!e||!Ao.dirty){return}const t=Y(e);Ao.dirty=false;try{if(t.text.trim()){await Tr([["meta",jo(t.id),t]])}else if(S.meta[jo(t.id)]){await Tr([["meta",jo(t.id)]])}
if(e===Ao.doc&&!Ao.dirty&&L("#memo-status")){Ao.error="";L("#memo-status").textContent="";L("#memo-text").dataset.saved="true"}}catch{if(e===Ao.doc){Ao.dirty=true;Ao.error="保存失败，请重试"}
throw Error("备忘保存失败。请保留页面。")}finally{Pe()}}async function Po(){const e=Y(Ao.doc);clearTimeout(Ao.timer);Ao.dirty=false;if(S.meta[jo(e.id)]){await Tr([["meta",jo(e.id)]])}Pe();Ao.doc=null
;location.hash="#memo";if(e.text.trim()){Mr("已删除备忘",()=>Tr([["meta",jo(e.id),e]]))}}const Bo={memoNew(){location.hash="#memo?id="+V()},memoMenu(){Ao.menu=!Ao.menu;render(true)},async memoPin(){
Ao.doc.pinned=!Ao.doc.pinned;Ao.doc.updated=(new Date).toISOString();Ao.dirty=true;Ao.menu=false;await Ho();render(true)},memoDelete:Po};document.addEventListener("input",e=>{
if(e.target.id==="memo-search"){Ao.q=e.target.value;L("#memo-list").innerHTML=No()}if(e.target.id==="memo-text"){Ao.doc.text=e.target.value;Ao.doc.updated=(new Date).toISOString();Ao.dirty=true;Pe()
;Ao.error="";Ro();L("#memo-status").textContent="";delete e.target.dataset.saved;clearTimeout(Ao.timer);Ao.timer=setTimeout(()=>Ho().catch(e=>re(e.message)),1e3)}})
;window.addEventListener("pagehide",()=>Ho().catch(e=>re(e.message)));document.addEventListener("visibilitychange",()=>{if(document.hidden){Ho().catch(e=>re(e.message))}})
;const zo=()=>(br().find(e=>e.name==="杂事")||br()[0])?.id||"c9";const Jo=(e,t)=>t<"04:00"?z(e,1):e;const Fo=e=>S.days[e]?.plan||[];const Uo=()=>S.meta.planning?.tasks||[]
;const Wo=e=>!!e?.id&&!e.done&&!e.cancelled;function Ko(e,t){const n=[{date:e,row:t}];if(t.spanId){const a=z(e,t.start==="00:00"?-1:1);const s=e=>e.spanId===t.spanId;const[i,r]=Fo(a).filter(s)
;if(i&&!r&&i.id&&i.id!==t.id&&i.taskId===t.taskId&&Fo(e).filter(s).length===1){if(t.start==="00:00"&&i.end==="24:00")n.unshift({date:a,row:i});else if(t.end==="24:00"&&i.start==="00:00")n.push({
date:a,row:i})}}const a=n[0],s=n[n.length-1].row;return{...a.row,date:a.date,end:s.end==="24:00"?"00:00":s.end,minutes:n.reduce((e,{row:t})=>e+$i(t.end)-$i(t.start),0),parts:n}}function Vo(e,t=""){
const n=[];for(const a of[e,z(e,1)]){for(const s of Fo(a)){if(s.taskId&&s.taskId!==t||Jo(e,s.start)!==a)continue;const i=Ko(a,s);if(s.id===i.id)n.push(i)}}
return n.sort((e,t)=>(e.date+e.start).localeCompare(t.date+t.start))}function Yo(e){if(!e?.id)return null;const t=Uo().find(t=>t.id===e.id);for(const n of new Set([e.day,t?.day])){if(!n)continue
;for(const t of[n,z(n,1)]){const n=Fo(t).find(t=>t.taskId===e.id);if(n)return Ko(t,n)}}return null}function $o(e,t,n=false){const a=new Map;function s(e,t,n){const s=a.get(e)||G(e)
;const i=s.plan||[],r=i.findIndex(e=>e.id===t);if(r<0&&!n)return;if(r<0)i.push(n);else if(n)i[r]=n;else i.splice(r,1);s.plan=i;a.set(e,s)}function i(){
return[...a].filter(([e,t])=>JSON.stringify(t.plan)!==JSON.stringify(S.days[e]?.plan)).map(([e,t])=>["days",e,t])}function r(e){for(const{date:t,row:n}of e?.parts||[]){const{taskId:e,...a}=n
;s(t,n.id,n.src==="task"?null:a)}}const o=Yo(e);const c=t===undefined?o:t;if(!c||!c.start&&!c.end&&!c.id){r(o);return i()}if(!e?.id||!te(e.day))throw Error("请确认计划日期。");const l=Vo(e.day,e.id)
;let d=c.id&&c.id!==o?.id?l.find(e=>e.id===c.id):o;if(c.id&&!d)throw Error("该时段已更改，请重新选择。");let u=c.start||"",p=c.end||"";if(!u&&!p&&c.id){u=d.start;p=d.end}if(p==="24:00")p="00:00"
;const f=d?.minutes===1440&&u==="00:00"&&p==="00:00";if(!Number.isFinite($i(u)+$i(p))||u==="24:00"||u===p&&!f)throw Error("请填写两个不同的起止时间，或清空两个时间。");const m=Jo(e.day,u)
;const h=e=>typeof Td==="undefined"||!Td.occupies||Td.occupies(e);const y=Fo(m).some(t=>t.taskId&&t.taskId!==e.id&&h(t)&&t.start===u&&Ko(m,t).end===p);if(y)throw Error("已有其他任务安排在同一时段，请调整时间。")
;const v=l.filter(e=>e.id!==d?.id&&h(e)&&e.date===m&&e.start===u&&e.end===p);if(v.length&&(!d||d.date!==m||d.start!==u||d.end!==p)){const t=v.find(t=>t.label===e.title&&(!c.cat||c.cat===t.cat))
;if(!d&&t)d=t;else throw Error("时序中已有相同时间，请直接关联该时段或调整时间。")}if(o&&o.id!==d?.id)r(o);const g=p!=="00:00"&&p<u;const w=d?.parts||[];const b=w[0]?.row;const k=!b||b.src==="task"
;const x=n?c.label:k&&!b?.editedLabel?e.title:b.label;const I={...b||{src:"task"},id:b?.id||V(),cat:c.cat||b?.cat||zo(),start:u,end:g||p==="00:00"?"24:00":p,label:x||"",taskId:e.id}
;if(typeof c.flex==="boolean")I.flex=c.flex;if(k&&n&&c.label!==b?.label)I.editedLabel=true;if(g)I.spanId=b?.spanId||V();else delete I.spanId;const E=[{date:m,row:I}];if(g)E.push({date:z(m,1),row:{
...I,id:w[1]?.row.id||V(),start:"00:00",end:p}});for(const e of w){if(!E.some(t=>t.date===e.date&&t.row.id===e.row.id))s(e.date,e.row.id,null)}for(const e of E)s(e.date,e.row.id,e.row);const D=i()
;const O=S.meta.timer;if(O?.planId&&!O.taskId&&w.some(({row:e})=>e.id===O.planId)){const t={...O,taskId:e.id};if(g)t.planDates=Object.fromEntries(E.map(e=>[e.date,e.row.id]))
;D.push(["meta","timer",t])}return D}function Go(e,t=new Date){const n=Yo(e),a=S.meta.timer;const s=new Set(n?.parts.map(e=>e.row.id)||[]);const i=t=>t.taskId?t.taskId===e.id:s.has(t.planId)
;const r=!!a&&i(a);let o=0,c=0;for(const e of Object.values(S.days)){for(const t of e.tl||[])if(i(t))o+=ar(t);for(const t of e.tlShort||[])if(i(t))c+=ar(t)}o+=c;const l={planned:n?.minutes||0,
actual:Math.floor(o/6e4),running:r,...c?{shortMs:c}:{},live:r?Math.max(0,Math.floor((+t-Date.parse(a.startISO))/6e4)):0};return Object.defineProperty(l,"elapsedMs",{value:o})}function Xo(e){
return e?.elapsedMs?sr(e.elapsedMs):""}function Qo(e,t=[]){const n=Uo().find(t=>t.id===e);const a=t.find(([e,t])=>e==="meta"&&t==="planning");const s=a?a[2]?.tasks?.find(t=>t.id===e):n
;if(!Wo(s)||n&&!Wo(n))throw Error("这件事已完成、取消或已变动，请先到计划中恢复。");return s}function Zo(e,t){const n=typeof Nd!=="undefined"&&Nd.action?.(e)?.step;const a=typeof sc==="function"&&sc(e.id)?.note
;return n||a||t?.editedLabel&&t.label||e.first||e.title}function ec(e,t=false,n={}){if(!e?.id)return false;if(!Wo(e))throw Error("这件事已经完成或取消，请先恢复任务。");e=Qo(e.id,n.rows);const a=Yo(e),s=S.meta.timer
;if(s&&(s.taskId===e.id||a?.parts.some(e=>e.row.id===s.planId)))return false;if(s&&!t){qr.switchIntent={task:e,options:n,current:s,planning:S.meta.planning,interruptions:S.meta.interruptions,
steps:S.meta.actionSteps,schedule:a?.parts.map(e=>[e.date,S.days[e.date]])}
;Cr("<h2>正在计时</h2><p>"+_(s.label||kr(s.cat).name)+"</p>"+"<p>切换会把这次投入记入时序，任务保持原状态。</p>"+'<p id="j-error" role="alert"></p>'+Or("tlSwitchTask","结束计时并切换",Ar("id",e.id),"btn")+" "+Or("jClose","继续当前计时"))
;return false}const i=n.step||Zo(e,a);return vo(a?.cat||zo(),n.label||e.title,a?.id,null,new Date,e.id,n.afterCommit,n.rows||[],i,t)}xo.tlSwitchTask=e=>{const t=qr.switchIntent
;if(!t||t.task.id!==e.dataset.id)return false
;if(t.current!==S.meta.timer||t.planning!==S.meta.planning||t.interruptions!==S.meta.interruptions||t.steps!==S.meta.actionSteps||t.schedule?.some(([e,t])=>S.days[e]!==t))throw Error("计时或任务已改变，请重新选择。")
;return ec(t.task,true,t.options)};function tc(e){const t=S.meta.timer;if(!t)return false;return vo(null,"",null,null,new Date,null,()=>{if(typeof e==="function")e(t.taskId)})}
const nc=e=>S.meta.interruptions?.byTask?.[e]||[];function ac(e){const t=nc(e);return t[t.length-1]||null}function sc(e){const t=ac(e);return t?.status==="pending"?t:null}function ic(e,t,n){return{
...e,byTask:{...e?.byTask,[t]:n.slice()}}}function rc(e,t,n){return{...e,status:t,closedAt:n,rev:e.rev+1}}function oc(e,t){const n=new Map(e.filter(([e])=>e==="meta").map(([,e,t])=>[e,t]))
;const a=["planning","timer","interruptions"];if(!a.some(e=>n.has(e)))return{changes:e,check:t};t=t.slice();for(const e of a)if(!n.has(e)&&!t.some(([t,n])=>t==="meta"&&n===e)){
t.push(["meta",e,S.meta[e]])}const s=n.has("timer")?n.get("timer"):S.meta.timer;if(s?.taskId&&(n.has("timer")||n.has("planning")))Qo(s.taskId,e);const i=S.meta.interruptions
;if(!i?.byTask||n.has("interruptions"))return{changes:e,check:t};let r=i;const o=(e,t,n)=>{if(!e)return;const a=r.byTask[e],s=a?.[a.length-1];if(s?.status!=="pending")return
;r=ic(r,e,[...a.slice(0,-1),rc(s,t,n)])};if(n.has("planning")){const e=new Map((n.get("planning")?.tasks||[]).map(e=>[e.id,e]));for(const t of Object.keys(i.byTask)){const n=e.get(t)
;if(!n||n.cancelled||n.done)o(t,n?.done?"done":"cancelled",(new Date).toISOString())}}const c=n.get("timer");if(c?.taskId&&(c.startISO!==S.meta.timer?.startISO||c.taskId!==S.meta.timer?.taskId)){
o(c.taskId,"resumed",c.startISO)}if(r!==i)e=[...e,["meta","interruptions",r]];return{changes:e,check:t}}function cc(e,t=false){const n=(new Date).toISOString();if(!Wo(e))throw Error("请先选择一件尚未完成的事。")
;e=Qo(e.id);const a=ac(e.id);if(t&&!a)throw Error("没有可修改的说明。");return{id:V(),taskId:e.id,at:t?a.at:n,edit:!!t,note:t?a.note:"",timerStart:!t&&Go(e).running?S.meta.timer.startISO:"",
previousId:a?.id||"",previousRev:a?.rev||0}}const lc=new Set;async function dc(e,t){if(!e?.id||!e.taskId||typeof e.note!=="string")throw Error("无法读取恢复说明。")
;const{id:n,taskId:a,timerStart:s,edit:i,at:r}=e;if(lc.has(n))return false;const o=nc(a),c=ac(a);if(o.some(e=>e.id===n||e.editId===n)){t?.();return true}const l=Uo().find(e=>e.id===a)
;if(!Wo(l))throw Error("任务已完成或取消，输入仍保留在草稿中。");if((c?.id||"")!==e.previousId||(c?.rev||0)!==e.previousRev)throw Error("上次的说明已改变，请核对后再保存。");const d=e.note.trim(),u=new Date(r),p=new Date
;if(!Number.isFinite(+u)||u>p)throw Error("中断时间不正确，请核对设备时间。");let f;if(i){if(!c)throw Error("上次的说明已改变。");f=[...o.slice(0,-1),{...c,note:d,editedAt:p.toISOString(),editId:n,rev:c.rev+1}]}else{
const e=Go(l).running;if(e?S.meta.timer.startISO!==s:!!s)throw Error("原计时已改变，无法再次停止。请核对时序，输入仍保留在草稿中。");if(s&&+u<Date.parse(s))throw Error("中断时刻不能早于计时开始。");f=o.slice()
;if(c?.status==="pending")f[f.length-1]=rc(c,"replaced",r);f.push({id:n,taskId:a,day:l.day,at:r,note:d,timerStart:s||"",status:"pending",rev:1})}const m=ic(S.meta.interruptions,a,f)
;const h=[["meta","interruptions",m]];lc.add(n);try{if(s&&!i)return await vo(null,"",null,null,u,null,t,h);await Tr(h);t?.();return true}finally{lc.delete(n)}}const uc=(()=>{const e="actionSteps"
;const t=()=>S.meta[e]?.byTask||{};const n=e=>e?[e.id,e.rev,e.editId||"",e.status].join("/"):"";const a=e=>e?.editedLabel?e.label||"":""
;const s=(e,t=ac(e.id))=>JSON.stringify([e.id,e.actionEpoch||"",n(t),a(Yo(e)),e.mini||""]);const i=e=>JSON.stringify([s(e),t()[e.id]?.id||"",e.first||""]);const r=(e,t)=>({source:e,step:t})
;function o(e,{minutes:n=null,mini:i=false}={}){if(!Wo(e))return r("closed","");const o=S.meta.timer,c=Yo(e);const l=o&&(o.taskId?o.taskId===e.id:c?.parts.some(e=>e.row.id===o.planId))
;if(l)return r("running",o.actionStep||o.label||e.title);const d=sc(e.id),u=t()[e.id];if(i&&e.mini&&!d)return r("mini",e.mini);if(u?.step&&u.taskId===e.id&&u.basis===s(e))return r(u.source,u.step)
;if(d?.note)return r("resume",d.note);if(a(c))return r("scheduled",c.label);if(n&&n<=15&&e.mini)return r("mini",e.mini);return e.first?r("first",e.first):r("title",e.title)}function c(n,a){const s={
...t()};if(a)s[n]=a;else delete s[n];return["meta",e,{version:1,byTask:s}]}function l(e,t,n){return{id:V(),taskId:e.id,basis:s(e),step:t,source:n,confirmedAt:(new Date).toISOString()}}
async function d(e,t,n){if(!Wo(e)||i(e)!==n||Go(e).running)throw Error("任务已改变，请返回查看最新进度。");const a=t.trim();if(!a)throw Error("请写下要保留的一步。");const s=[e.day,z(e.day,1)].map(e=>["days",e,S.days[e]])
;await Tr([c(e.id,l(e,a,"chosen"))],s)}function u(a,i){const r=new Map(a.filter(([e])=>e==="meta").map(([,e,t])=>[e,t]));const o=["planning","timer","interruptions",e];if(!o.some(e=>r.has(e)))return{
changes:a,check:i};const c=new Set(i.filter(([e])=>e==="meta").map(([,e])=>e));for(const e of o)if(!c.has(e)&&!r.has(e))i=[...i,["meta",e,S.meta[e]]];if(r.has(e))return{changes:a,check:i}
;const d=r.get("planning")||S.meta.planning;let u;const p=(e,n)=>{u??={...t()};if(n)u[e]=n;else delete u[e]};if(r.has("planning")||r.has("interruptions")){
const e=new Map((d?.tasks||[]).map(e=>[e.id,e]));for(const[a,s]of Object.entries(t())){const t=e.get(a),s=r.get("interruptions")?.byTask?.[a]?.at(-1);if(!Wo(t)||s&&n(s)!==n(ac(a)))p(a,null)}}
const f=r.get("timer");if(f?.taskId&&f.actionStep&&(f.taskId!==S.meta.timer?.taskId||f.startISO!==S.meta.timer?.startISO)){const e=d?.tasks?.find(e=>e.id===f.taskId);if(Wo(e)){
const t=r.get("interruptions")?.byTask?.[e.id]?.at(-1);const n=l(e,f.actionStep,"previous");if(t)n.basis=s(e,t);p(e.id,n)}}if(u)a=[...a,["meta",e,{version:1,byTask:u}]];return{changes:a,check:i}}
return{resolve:o,accept:d,batch:u,draftBasis:i}})();function pc(e,t){return uc.batch(e,t)}function fc(e,t,n){
const a=chat.doc.cards[t],s=Ar("key",t),i=a?.status==="added",r=chat.busy.has(chat.doc.id+":"+t)||n||!!chat.request;const o=chat.edits.get(chat.doc.id+":"+t),c=xr(a?.text||e.text)||[]
;let l='<article class="chat-card" data-card-key="'+_(t)+'"><strong>'+_(Rl(e.date))+" 的时间计划</strong>";if(o!==undefined){
l+='<textarea aria-label="编辑计划行" rows="5" data-chat-edit="'+_(t)+'">'+_(o)+"</textarea>"}else{
l+='<div class="plan-table">'+c.map(e=>"<div><time>"+e.start+"–"+e.end+"</time><span>"+_(e.name+" "+e.label)+"</span></div>").join("")+"</div>"}if(i){
l+='<a class="linkbtn" href="#tl?date='+_(e.date)+'">已加到 '+_(Rl(e.date))+" 的计划 ›</a>"+(Jl(a)?Or("planUndo","撤销",s,"linkbtn"):"")}else{
l+='<div class="row">'+Or("planAdd","加入时间计划",s+(r?" disabled":""),"btn sm")+Or("chatEdit","改一下",s+(r?" disabled":""),"linkbtn")+"</div>"}return l+"</article>"}async function mc(e,t){
if(!Cc||!chat.doc)return;const n=chat.doc,a=$l(e),s=n.id+":"+e;if(!Bd()||!a||a.type!=="plan"||n.cards[e]?.status==="added"||chat.request||chat.busy.has(s)){return}
const i=chat.edits.get(s)??a.text,r=xr(i);if(!r){re("每行填写「开始-结束 类别 内容」，最多 12 行。");return}const o=G(a.date),c=o.plan||[];if(c.length&&!t){
Cr("<h2>当天已有计划</h2>"+Or("planReplace","替换当天的计划",Ar("key",e))+" "+Or("planAppend","加在后面",Ar("key",e))+" "+Or("jClose","取消"));return}chat.busy.add(s);try{const l=br().slice(),d=[]
;let u=l.find(e=>e.name==="杂事");if(!u&&r.some(e=>!l.some(t=>t.name===e.name))){u={id:V(),name:"杂事",color:gr[9]};l.push(u);d.push(["meta","tlcats",l])}const p=r.map(e=>({id:V(),start:e.start,end:e.end,
cat:(l.find(t=>t.name===e.name)||u).id,label:e.label,src:{type:"chat",chatId:n.id}}));o.plan=(t==="replace"?[]:c).concat(p);const f={status:"added",type:"plan",text:i,ref:{date:a.date,
ids:p.map(e=>e.id)},undoUntil:Date.now()+1e4,...t==="replace"?{replaced:c}:{}};await Kl(n,e,f,[["days",a.date,o],...d],[["meta","tlcats",S.meta.tlcats]]);chat.edits.delete(s);setTimeout(()=>{
if(fe==="chat"){render(true)}},10100);jr()}finally{chat.busy.delete(s);render(true)}}async function hc(e){if(!Cc||!chat.doc)return;const t=chat.doc,n=t.cards[e],a=t.id+":"+e
;if(n?.type!=="plan"||n.status!=="added"||!Jl(n)||chat.busy.has(a)){return}chat.busy.add(a);try{const a=G(n.ref.date),s=(a.plan||[]).filter(e=>!n.ref.ids.includes(e.id));const i=n.replaced||[]
;a.plan=i.filter(e=>!s.some(t=>t.id===e.id)).concat(s);await Kl(t,e,{type:"plan",text:n.text,status:"undone"},[["days",n.ref.date,a]])}finally{chat.busy.delete(a);render(true)}}const yc={
planAdd:e=>mc(e.dataset.key),planAppend:e=>mc(e.dataset.key,"append"),planReplace:e=>mc(e.dataset.key,"replace"),planUndo:e=>hc(e.dataset.key)};const vc=(()=>{
const e=new TextEncoder,t=crypto.subtle,n=e=>crypto.getRandomValues(new Uint8Array(e))
;const a=e=>btoa(String.fromCharCode(...new Uint8Array(e))).replaceAll("+","-").replaceAll("/","_").replaceAll("=","")
;const s=e=>Uint8Array.from(atob(e.replaceAll("-","+").replaceAll("_","/")),e=>e.charCodeAt(0));async function i(n,s,i){const r=await t.importKey("raw",n,"HKDF",false,["deriveBits","deriveKey"])
;const o={name:"HKDF",hash:"SHA-256",salt:e.encode("zwgcb/accounts/v1"),info:e.encode(s)};return i?t.deriveKey(o,r,{name:"AES-GCM",length:256
},false,["encrypt","decrypt"]):a(await t.deriveBits(o,r,256))}const r=6e5;async function o(n,a,r){if(!Number.isInteger(r)||r<1e5||r>2e6)throw Error("账号的密码派生次数无效。")
;const o=await t.importKey("raw",e.encode(n),"PBKDF2",false,["deriveBits"]);const c=performance.now();const l=new Uint8Array(await t.deriveBits({name:"PBKDF2",salt:s(a),hash:"SHA-256",iterations:r
},o,256));const d=Math.round(performance.now()-c);try{return{authKey:await i(l,"login"),kek:await i(l,"password-wrap",true),ms:d}}finally{l.fill(0)}}async function c(e,s){const i=n(12)
;const r=new Uint8Array(await t.encrypt({name:"AES-GCM",iv:i},e,s));return a(new Uint8Array([...i,...r]))}async function l(e,n){const a=s(n);return new Uint8Array(await t.decrypt({name:"AES-GCM",
iv:a.slice(0,12)},e,a.slice(12)))}const d="0123456789ABCDEFGHJKMNPQRSTVWXYZ";async function u(e){let n=0n;for(const t of e)n=n<<8n|BigInt(t);let a="";for(let e=0;e<26;e++){a=d[Number(n&31n)]+a;n>>=5n}
const s=new Uint8Array(await t.digest("SHA-256",e)),i=s[0]<<2|s[1]>>6;return(a+d[i>>5]+d[i&31]).match(/.{4}/g).join("-")}async function p(e){const t=e.replace(/[\s-]/g,"")
;if(!/^[a-zA-Z0-9]{28}$/.test(t))throw Error("恢复码应为七组，每组四个字符。");const n=t.toUpperCase().replaceAll("O","0").replace(/[IL]/g,"1")
;if([...n].some(e=>!d.includes(e))||d.indexOf(n[0])>7)throw Error("恢复码格式不正确。");let a=0n;for(const e of n.slice(0,26))a=a<<5n|BigInt(d.indexOf(e));const s=new Uint8Array(16);for(let e=15;e>=0;e--){
s[e]=Number(a&255n);a>>=8n}if((await u(s)).replaceAll("-","")!==n)throw Error("恢复码抄写有误。");try{return{auth:await i(s,"recovery-auth"),kek:await i(s,"recovery-wrap",true)}}finally{s.fill(0)}}
async function f(e){return{dek:await t.importKey("raw",e.slice(0,32),"AES-GCM",false,["encrypt","decrypt"]),mack:await t.importKey("raw",e.slice(32),{name:"HMAC",hash:"SHA-256"
},false,["sign","verify"])}}return{defaultIter:r,password:o,wrap:c,unwrap:l,recovery:p,keys:f,code:()=>u(n(16)),salt:()=>a(n(16)),data:()=>n(64)}})();const gc={view:"",overview:null,note:"",
pending:null,invite:null,busy:false};async function wc(e,t){m();const n=await fetch("/api/"+e,{method:t===undefined?"GET":"POST",cache:"no-store",headers:t===undefined?{}:{
"content-type":"application/json"},body:t===undefined?undefined:JSON.stringify(t)});const a=await n.json();if(!n.ok){const e=a.error?.code
;throw Error(e==="locked"?"尝试过多，请在 "+Math.ceil(a.error.retryAfter/60)+" 分钟后重试。":{invalid_credentials:"用户名、凭证或邀请码不正确，或账号已停用。",invalid_reset:"重置已过期，请重新输入恢复码。",no_session:"登录已过期，请刷新后重新登录。",
forbidden:"此账号没有权限。",protected_admin:"不能对管理员执行此操作。",invalid:"请检查输入的格式。",accounts_unavailable:"账号服务暂不可用；仍可在本机记录。"}[e]||"请求失败，请稍后重试。")}return a}async function bc(e,t){const n=await Je({id:e});try{
await new Promise((e,a)=>{const s=n.transaction("control","readwrite",{durability:"strict"});s.oncomplete=e;s.onabort=()=>a(s.error);s.objectStore("control").put(t,"accountKeys")})}finally{n.close()}}
function kc(){gc.note="";gc.view="";gc.invite=null;gc.overview=null;gc.pending=null}function xc(e,t,n=""){return'<button class="btn ghost sm" type="button" data-account="'+e+'" '+n+">"+t+"</button>"}
const Sc=(e,t,n="text",a="")=>'<label class="f">'+t+'<input id="ac-'+e+'" type="'+n+'" '+a+"></label>";function Ic(){if(!e)return"";const t=gc.view,n=c
;let a=n?"<p>当前账号：<b>"+_(n.username)+"</b> "+_(n.nickname||"")+"</p>":"<p>用邀请码注册，也可以不登录，继续只存本机。</p>";if(n){try{const e=y.getItem("zwgcb-kdf-ms")
;if(e!==null&&/^\d+$/.test(e))a+='<p id="ac-kdf-time" class="fine">这台设备计算一次密码用时 '+(Number(e)/1e3).toFixed(2)+" 秒</p>"}catch{}}
a+='<p class="fine">账号与访客各有独立的本机记录。登录不会转移访客记录，账号服务也不会自动上传记录。请用「我的记录」备份。</p>'
;if(!t)a+=n?xc("password","修改密码")+xc("logout","退出登录")+(n.role==="admin"?xc("manage","管理账号和邀请码"):""):xc("login","登录")+xc("register","用邀请码注册")+xc("recover","忘记密码");else if(t==="receipt"){
a+="<p>注册成功。这台设备计算一次密码用时 "+(gc.pending.p.ms/1e3).toFixed(2)+' 秒。请抄下七组恢复码，离开后不会再显示。如果密码和恢复码都丢了，云端记录无法解开。</p><code id="ac-receipt">'+_(gc.pending.code)+'</code><label><input type="checkbox" id="ac-ack">我已抄下恢复码</label>'+xc("ack","继续登录","disabled")
}else if(t==="logout")a+="<p>保留记录退出后，同一浏览器重新登录仍可使用。本机有记录、保留副本或草稿时不能清除。</p>"+xc("keep","保留这台设备上的记录")+xc("clear","同时清除这台设备上的记录");else if(t==="manage"&&n?.role==="admin"&&gc.overview){
const e=gc.overview,t=e=>new Date(e).toLocaleDateString("zh-CN")
;a+='<h3>数据库总量</h3><p class="'+(e.db_bytes>4e8?"warn":"fine")+'">'+(e.db_bytes/1e6).toFixed(2)+" / 500 MB</p><h3>邀请码</h3>"+xc("issue","生成邀请码")
;if(gc.invite)a+="<p>仅本次显示：<code>"+_(gc.invite)+"</code> "+xc("copy","复制")+"</p>"
;for(const n of e.invites)a+="<p>"+t(n.expires_at)+" 到期 · "+(n.used_by?"已被 "+_(n.used_by)+" 使用":n.revoked?"已撤销":n.expires_at<=Date.now()?"已过期":"未使用 "+xc("revoke","撤销",'data-id="'+_(n.id)+'"'))+"</p>"
;a+="<h3>用户</h3>";for(const n of e.users){const e='data-id="'+_(n.id)+'"'
;a+='<article class="card"><b>'+_(n.username)+"</b> "+_(n.nickname)+" · "+(n.disabled?"已停用":n.role==="admin"?"管理员":"已启用")+'<p class="fine">注册 '+t(n.created_at)+" · 最近使用 "+t(n.last_seen)+"<br>云端 "+n.doc_count+" 条 · "+n.used_bytes+" B，配额 "+n.quota_bytes/1048576+" MiB</p>"+xc("quota","改配额",e)+(n.role==="admin"?"":xc(n.disabled?"enable":"disable",n.disabled?"启用":"停用",e)+xc("delete","删除账号",e))+"</article>"
}}else{if(t==="register")a+='<p class="warn">同步用的密码和恢复码都丢失，云端记录就无法解开。请妥善保管恢复码。</p>'+Sc("invite","邀请码","password",'autocomplete="off"')
;if(t!=="password")a+=Sc("user","用户名（3–20 位小写字母、数字或下划线）","text",'autocomplete="username" maxlength="20" autocapitalize="none"');if(t==="register")a+=Sc("nick","昵称（可选，最多 12 字）")
;if(t==="recover")a+=Sc("code","恢复码","password",'autocomplete="off"');if(t==="password")a+=Sc("old","当前密码","password",'autocomplete="current-password"')
;a+=Sc("pass",t==="login"?"密码":"新密码（至少 8 位）","password",t==="login"?'autocomplete="current-password"':'autocomplete="new-password"')
;if(t!=="login")a+=Sc("confirm","再输入一次新密码","password",'autocomplete="new-password"');a+=xc("submit",{login:"登录",register:"注册",password:"保存新密码",recover:"重置密码"}[t])}
if(t&&t!=="receipt")a+=xc("back","返回");return'<section class="card" id="account-card"><h2 class="stage">账号</h2>'+a+'<p class="fine" role="status" id="ac-note">'+_(gc.note)+"</p></section>"}
function Ec(){const e=L("#account-card");if(e)e.outerHTML=Ic();if(gc.view==="receipt"){const e=L("#account-card"),t=document.createElement("dialog");t.setAttribute("aria-label","抄下恢复码")
;t.append(...e.childNodes);t.addEventListener("cancel",e=>e.preventDefault());e.append(t);t.showModal()}}async function Dc(e,s){if(de)await pt();const i=await wc("auth/login",{username:e,
authKey:s.authKey});try{if(!a(i.user)||i.user.username!==e)throw Error("账号返回异常");const r=await vc.unwrap(s.kek,i.wrapped_keys);try{await bc(i.user.id,await vc.keys(r))}finally{r.fill(0)}m()
;n.setItem(t,JSON.stringify(i.user))}catch{await wc("auth/logout",{});throw Error("无法在这台设备上保存钥匙，未完成登录。")}try{n.setItem("zwgcb-kdf-ms:"+i.user.id,String(s.ms))}catch{}o.abort()
;location.replace("#settings");location.reload()}async function Oc(e,a){const i=e=>L("#ac-"+e)?.value||"",r=i("user").trim(),f=i("pass"),y=gc.view,v=vc
;if(["login","register","recover","password","logout","back"].includes(e)){kc();if(e!=="back")gc.view=e;Ec();return}
if(e==="manage"||["issue","revoke","quota","delete","disable","enable","copy"].includes(e)){if(c?.role!=="admin")return;if(e==="copy"){await navigator.clipboard.writeText(gc.invite);return}
gc.invite=null;if(e==="issue")gc.invite=(await wc("admin/invite",{})).code;if(e==="revoke")await wc("admin/revoke",{id:a.dataset.id});if(["quota","delete","disable","enable"].includes(e)){
const I=a.dataset.id,E=gc.overview.users.find(e=>e.id===I),D={action:e,id:I};if(e==="delete"){D.confirm=prompt("永久删除云端数据，无法恢复。请输入用户名 "+E.username+" 确认：");if(D.confirm!==E.username)return}
if(e==="quota"){const O=prompt("新配额（MiB）",String(E.quota_bytes/1048576));if(O===null)return;if(!/^[0-9]+$/.test(O))throw Error("配额须为非负整数。");D.bytes=Number(O)*1048576}await wc("admin/user",D)}
gc.overview=await wc("admin/overview");gc.view="manage";Ec();return}if(e==="keep"||e==="clear"){if(!c)throw Error("请刷新后重试。");const j=de?await pt():null;async function C(){
if(!de||!De.db||!navigator.locks||he?.dirty||!d)throw Error("无法确认记录已保存，请选择保留记录退出。");const e=()=>{throw Error("有未上传的记录、保留副本或草稿，请选择保留记录退出。")};const a=({m:t,snap:n})=>{
if(t.previous||Object.keys(t.list).length!==1||Object.keys(n.del).length||Object.values(n.drafts).some(e=>e&&Object.keys(e).length)||ce.some(e=>Object.keys(n.cols[e]).length)||Ye().some(e=>e!==null))e()
};a(j);d();await u;try{await navigator.locks.request(l,{ifAvailable:true},async i=>{if(!i)throw Error("请关闭此账号的其他标签页，再清除本机记录。");a(await pt())
;await Ue(["docs","editions","control"],false,async(t,n,a)=>{_e(a,j.m);if(await Fe(t.objectStore("docs").count())||await Fe(t.objectStore("editions").count()))e()});de=false;try{
await wc("auth/logout",{});o.abort()}catch(e){de=true;throw e}m();De.db.close();try{await new Promise((e,t)=>{const n=indexedDB.deleteDatabase(Se());n.onsuccess=e;n.onerror=()=>t(n.error)})
;for(const e of[ke,xe,T,...je,"stream20-ui","stream20-vault-log","stream20-switch","stream20-source-change","zwgcb-kdf-ms"])n.removeItem(h(e))}finally{if(s()?.id===c.id)n.removeItem(t)
;location.reload()}})}catch(e){await p();throw e}}if(e==="clear")return C();await wc("auth/logout",{});o.abort();if(s()?.id===c.id)n.removeItem(t);location.reload();return}if(e==="ack"){
if(!L("#ac-ack")?.checked)return;return Dc(gc.pending.username,gc.pending.p)}if(e!=="submit")return;if(y!=="password"&&!/^[a-z0-9_]{3,20}$/.test(r))throw Error("用户名格式不正确。")
;if(y!=="login"&&(f.length<8||f!==i("confirm")))throw Error("密码至少 8 位，两次输入必须一致。");const g=async(e,t)=>{const n=await wc("auth/salt?u="+encodeURIComponent(e));return v.password(t,n.kdf_salt,n.kdf_iter)
};if(y==="login")return Dc(r,await g(r,f));const w=v.defaultIter,b=v.salt(),k=await v.password(f,b,w);let x;try{if(y==="register"){const q=await v.code(),M=await v.recovery(q);x=v.data()
;await wc("auth/register",{username:r,nickname:i("nick"),invite:i("invite"),kdf_salt:b,kdf_iter:w,authKey:k.authKey,wrapped_keys:await v.wrap(k.kek,x),recovery_wrapped:await v.wrap(M.kek,x),
recoveryAuth:M.auth});gc.pending={code:q,username:r,p:k};gc.view="receipt";Ec();return}if(y==="recover"){const N=await v.recovery(i("code").trim());const _=await wc("auth/recover/start",{username:r,
recoveryAuth:N.auth});x=await v.unwrap(N.kek,_.recovery_wrapped);await wc("auth/recover/finish",{token:_.token,kdf_salt:b,kdf_iter:w,authKey:k.authKey,wrapped_keys:await v.wrap(k.kek,x)})
}else if(y==="password"){const R=await g(c.username,i("old"));const H=await wc("auth/keys",{currentAuth:R.authKey});x=await v.unwrap(R.kek,H.wrapped_keys);await wc("auth/password",{
currentAuth:R.authKey,authKey:k.authKey,kdf_salt:b,kdf_iter:w,wrapped_keys:await v.wrap(k.kek,x)})}kc();gc.note="密码已更新，其他设备需要重新登录。";Ec()}finally{x?.fill(0)}}document.addEventListener("change",e=>{
if(e.target.id==="ac-ack")L('#account-card [data-account="ack"]').disabled=!e.target.checked});document.addEventListener("click",async e=>{const t=e.target.closest?.("[data-account]")
;if(!t||gc.busy)return;gc.busy=true;t.disabled=true;const n=L("#ac-note");if(n)n.textContent="处理中…";try{await Oc(t.dataset.account,t);if(n?.isConnected)n.textContent=""}catch(e){
if(n?.isConnected)n.textContent=e.name==="TypeError"?"连接失败，请检查网络后重试。":e.message}finally{gc.busy=false;t.disabled=false}});const Ac={bad_request:"这次没发出去，刷新后再试。",unauthorized:"请重新确认 Claude 使用权限。",
forbidden:"请重新确认 Claude 使用权限。",too_large:"内容太长了，少勾选几项再试。",rate_limited:"点得太快了，等一分钟。",quota_exceeded:"今天的 AI 额度用完了，明天再试。",upstream_limited:"AI 额度用完或请求太频繁，稍后再试。",upstream_error:"AI 服务暂时连不上。",
timeout:"等太久了，可能是网络慢。",not_configured:"AI 尚未完成配置。",offline:"需要联网后才能和 Claude 聊一聊。"}
;const jc=[["review","当天复盘"],["preds","预测"],["caps","随手记"],["events","单件复盘"],["archives","对话存档"],["hyps","当天关联的假设"],["timeline","时序"]];const ai={sessions:new Map,date:null,models:null,request:null,
confirm:null,texts:new Map,diag:null,authBusy:false,authMessage:"",hypResults:new Map,hypRequest:null};let Cc=g;function qc(e,t){const n=AbortSignal.any([o.signal,t.signal]);return fetch(e,{...t,
signal:n,headers:{...t.headers,"x-journal-owner":c?.id||"guest"}})}if(e&&!Cc)document.documentElement?.classList.add("journal-no-ai");function Mc(e=ai.date){if(!ai.sessions.has(e)){
const t=ve["ai-explore:"+e]||{},n=Array.isArray(t.messages)?t.messages.filter(e=>["user","assistant"].includes(e.role)&&typeof e.content==="string"):[];let a=typeof t.input==="string"?t.input:""
;if(n.at(-1)?.role==="user"&&!a)a=n.pop().content;ai.sessions.set(e,{date:e,tab:"summary",messages:n,input:a,materials:t.materials||null,selection:t.selection||null,
contextSummary:t.contextSummary||"",roundModel:t.model||"",roundId:t.id||V(),consent:null,summaryPreview:null,summaryNotice:"",exploreNotice:n.length||a?"已恢复本机草稿":"",summaryError:"",exploreError:"",
retry:null,tokens:0})}return ai.sessions.get(e)}function Tc(){return Object.assign({review:true,preds:true,caps:true,events:false,timeline:false,archives:false,hyps:false},Rs.aiMaterials||{})}
function Nc(e){const t=e.evening;if(!t)return"";const n=t.raw||{},a=[],s=(e,t)=>{if(t)a.push(e+"："+String(t))};if(t.mode==="min"){s("不一样的一刻",n.q1);s("在乎的",n.q2)}else{
const e=n.A||{},t=n.C||{},a=n.E||{};s("时间最多的三块",[e.b0,e.b1,e.b2].filter(Boolean).join(" / "));s("主动做的事",e.self);s("意外回看",n.surprise)
;[["那一刻","fact"],["脑子里的原话","quote"],["身体感觉","body"],["做了什么","did"],["在乎的","care"],["第三人称回看","third"]].forEach(([e,n])=>s(e,t[n]));s("明天留意",a.watch);s("明天的预测",a.tmr)}s("写下的假设",t.D&&t.D.text)
;return a.join("\n")}function Lc(e){const t=S.days[e]||$(e),n=Ut(e),a=Kt(e),s=new Set;(t.preds||[]).forEach(e=>{if(e.hid)s.add(e.hid)});(t.caps||[]).forEach(e=>{if(e.hyp)s.add(e.hyp)})
;if(t.evening&&t.evening.D&&t.evening.D.hid)s.add(t.evening.D.hid);n.forEach(e=>{if(e.Dres&&e.Dres.hid)s.add(e.Dres.hid)})
;const i=Object.values(S.hyps).filter(t=>s.has(t.id)||(t.ev||[]).some(t=>t.date===e));return{timeline:Wr(t,e),review:Nc(t),preds:(t.preds||[]).map(e=>({text:e.text||"",result:e.result||"",
actual:e.actual||""})),caps:(t.caps||[]).filter(t=>Fs(e,t)).map(e=>({time:F(e.at),fact:e.fact||"",emos:e.emos||[],inten:e.inten||0,quote:e.quote||"",care:e.care||""})),events:n.map(Ji).join("\n\n"),
archives:a.map(e=>{const t=e.data||{},n=t.summary||{},a=t.deep_dive||{};return[n.headline,...n.points||[],a.moment,...a.timeline||[],...t.open_questions||[]].filter(Boolean).join("\n")}).join("\n\n"),
hyps:i.map(e=>({no:e.no||0,text:ee(e),sup:Pt(e,"sup"),con:Pt(e,"con")}))}}function _c(e,t){const n=Lc(e),a=[];["review","events","archives"].forEach(e=>{
if(t[e]&&n[e])a.push(jc.find(t=>t[0]===e)[1]+"\n"+n[e])});return{...t.timeline?{timeline:n.timeline}:{},review:a.join("\n\n"),preds:t.preds?n.preds:[],caps:t.caps?n.caps:[],hyps:t.hyps?n.hyps:[]}}
function Rc(e){if(e.materials){const t=e.materials
;return[t.timeline?.length?"时序 "+t.timeline.length+" 项":"",t.review?"当天文字材料":"",t.preds.length?"预测 "+t.preds.length+" 条":"",t.caps.length?"随手记 "+t.caps.length+" 条":"",t.hyps.length?"当天关联假设 "+t.hyps.length+" 条":""].filter(Boolean).join("、")+"（本轮已固定）"
}const t=e.selection||Tc(),n=Lc(e.date)
;return jc.filter(([e])=>t[e]&&(typeof n[e]==="string"?n[e].length:n[e].length)).map(([e,t])=>t+(Array.isArray(n[e])?" "+n[e].length+" 条":"")).join("、")||"尚未选择材料"}function Hc(e){
if(!e.messages.length&&!e.input){delete ve["ai-explore:"+e.date];return Ct()}const t=ai.request&&ai.request.session===e&&ai.request.mode==="explore"&&!ai.request.finished?ai.request.text:""
;ve["ai-explore:"+e.date]={id:e.roundId,messages:Y(e.messages).concat(t?[{role:"assistant",content:t}]:[]),input:e.input,materials:Y(e.materials),selection:Y(e.selection),
contextSummary:e.contextSummary,model:e.roundModel};const n=Ct();if(!n)e.exploreNotice="草稿未存成功，请先保留页面。";return n}function Pc(e){const t=S.days[e]||{}
;return!!(t.tl?.length||t.tlShort?.length||t.plan?.length||t.evening||(t.preds||[]).length||(t.caps||[]).length||Ut(e).length||Kt(e).length||t.ai||ve["ai-explore:"+e])}function Bc(e){
if(!Pc(e))return"";if(!Cc)return'<button type="button" class="ai-entry" data-act="aiOpen" data-key="'+e+'">和 Claude 聊一聊</button>'
;const t=(S.days[e]||{}).ai||{},n=(t.explores||[]).length,a=(t.summary?"已总结":"还没总结")+(n?" · 探索 "+n+" 次":"");const s=ve["ai-explore:"+e]
;return'<button type="button" class="ai-entry" data-act="aiOpen" data-key="'+e+'"><span>和 Claude 聊一聊</span><small>'+(s?"继续探索草稿":!navigator.onLine?"离线阅读":!t.summary&&!n?"还没聊过":a)+'</small><span aria-hidden="true">›</span></button>'
}function zc(e,t,n=""){ai.texts.set(e,String(t||""));return'<div class="ai-prose '+n+'" id="'+e+'"></div>'}function Jc(e){if(!Cc)return"";const t=(S.days[e]||{}).ai&&S.days[e].ai.summary
;if(!t||!t.text)return""
;return'<button type="button" class="ai-summary-link" data-act="aiOpen" data-key="'+e+'" aria-label="阅读 AI 总结"><span class="ai-eyebrow">Claude 的总结'+(t.stopped?" · 已停止":"")+"</span>"+zc("ai-card-summary",t.text,"ai-six-lines")+'<span class="ai-summary-foot">读完整总结 <span aria-hidden="true">›</span></span></button>'
}function Fc(e,t){if(!e)return;const n=document.createDocumentFragment();String(t||"").split(/\n\s*\n/).forEach(e=>{const t=document.createElement("p");t.textContent=e;n.append(t)})
;e.replaceChildren(n)}function Uc(){_l();ai.texts.forEach((e,t)=>Fc(document.getElementById(t),e));if(fe==="ai")Wc()}function Wc(){const e=ai.request;if(!e||fe!=="ai"||e.session.date!==ai.date)return
;const t=L("#ai-live-"+e.mode);if(!t)return;const n=window.innerHeight+window.scrollY>=document.documentElement.scrollHeight-160;Fc(t,e.text);t.classList.toggle("is-streaming",true)
;if(n&&e.mode==="explore")L("#ai-stream-anchor")?.scrollIntoView({block:"nearest",behavior:"auto"})}function Kc(){render(true)}function Vc(e,t="summary"){if(!Cc||!te(e))return
;if(ai.request)ai.request.ctl.abort();ai.date=e;Mc(e).tab=t;me=e;const n="#ai?day="+e;if(location.hash===n){fe="ai";Kc()}else location.hash=n}function Yc(e){
return e?.stopReason==="max_tokens"?'<p class="fine" role="status">回答到上限被截断了</p>':""}function $c(e,t){const n=e[t+"Error"]
;return n?'<div class="ai-error" role="status">'+_(n)+(t==="summary"?'<button type="button" class="linkbtn" data-act="aiGenerate">重试</button>':"")+"</div>":""}function Gc(e){
return'<p class="ai-material-line">将发送：'+_(Rc(e))+' <button type="button" class="linkbtn" data-act="aiMaterials">修改</button></p>'}function Xc(e){
const t=(S.days[e.date]||{}).ai&&S.days[e.date].ai.summary,n=ai.request&&ai.request.session===e&&ai.request.mode==="summary"?ai.request:null;let a='<section class="ai-summary-pane" aria-label="总结">'
;if(n)a+='<p class="ai-eyebrow">正在把这一天连起来</p>'+zc("ai-live-summary",n.text,"is-streaming")+'<button type="button" class="btn ghost" data-act="aiStop">停止</button>'+(t?'<p class="fine">完整生成后才会替换上次总结。</p>':"");else if(t&&t.text)a+='<p class="ai-eyebrow">从今天的材料里，看见一点线索</p>'+zc("ai-saved-summary",t.text)+Yc(t)+'<p class="ai-generated">'+U(e.date)+" · "+F(t.at)+" 生成"+(t.stopped?" · 已停止":"")+'</p><div class="ai-summary-actions"><button type="button" class="btn" data-act="aiToExplore">带着总结去探索 <span aria-hidden="true">↗</span></button><button type="button" class="btn ghost" data-act="aiGenerate"'+(ai.request?" disabled":"")+">重新生成</button></div>";else a+='<div class="ai-empty"><span class="ai-date-note">'+U(e.date)+' · 给这一天留一点回声</span><h2>把零散的片段，<br>连成一条线。</h2><p>从你选的记录里，回看发生了什么、<br>什么值得再观察。不急着给自己下结论。</p><button type="button" class="btn" data-act="aiGenerate"'+(ai.request||!navigator.onLine?" disabled":"")+'>生成总结 <span aria-hidden="true">↗</span></button></div>'
;if(!n&&e.summaryPreview)a+='<details class="ai-partial"'+yi("ai:partial:"+e.date)+"><summary>本次未完成的文字</summary>"+zc("ai-summary-partial",e.summaryPreview)+"</details>"
;if(e.summaryNotice)a+='<p class="fine" role="status">'+_(e.summaryNotice)+"</p>";return a+$c(e,"summary")+Gc(e)+"</section>"}function Qc(e){
const t=ai.request&&ai.request.session===e&&ai.request.mode==="explore"?ai.request:null,n=(S.days[e.date]||{}).ai||{},a=n.explores||[];let s='<section class="ai-explore-pane" aria-label="探索">'
;if(!e.messages.length){
s+='<div class="ai-explore-intro"><p class="ai-eyebrow">不用一次想明白</p><h2>从一个小问题开始。</h2><p class="fine">'+(n.summary?"会带上当天的总结，和你选的材料一起聊。":"会从你选的当天材料出发，一次只聊一个问题。")+'</p><div class="ai-starters">'+["哪条预测的落空，最值得再看一眼？","有没有一个小细节，和我对自己的判断不同？","明天可以做什么小尝试，验证今天的发现？"].map((e,t)=>'<button type="button" data-act="aiStarter" data-v="'+t+'"><span>'+e+'</span><span aria-hidden="true">↗</span></button>').join("")+"</div></div>"
}
s+='<div class="ai-messages">'+e.messages.map((e,t)=>'<article class="ai-message '+e.role+'"><span class="ai-eyebrow">'+(e.role==="user"?"我":"Claude")+"</span>"+zc("ai-message-"+t,e.content)+Yc(e)+"</article>").join("")+(t?'<article class="ai-message assistant"><span class="ai-eyebrow">Claude · 正在想</span>'+zc("ai-live-explore",t.text,"is-streaming")+"</article>":"")+'</div><div id="ai-stream-anchor"></div>'
;if(e.tokens>=3e4||e.messages.length>=58)s+='<p class="ai-error">这轮内容已经很长了。先保存，再开新一轮继续探索。</p>';if(e.exploreNotice)s+='<p class="fine" role="status">'+_(e.exploreNotice)+"</p>";s+=$c(e,"explore")
;s+='<div class="ai-composer"><label class="sr-only" for="ai-question">继续探索</label><textarea id="ai-question" rows="2" placeholder="写下你的想法，或一个还没想清楚的问题…"'+(t?" disabled":"")+">"+_(e.input)+'</textarea><div class="ai-compose-tools"><span class="fine">仅本机草稿</span><button type="button" class="btn" data-act="'+(t?"aiStop":"aiSend")+'"'+(!t&&(ai.request||!navigator.onLine)?" disabled":"")+">"+(t?"停止":e.retry&&!e.input?"重试这次追问":"发送")+"</button></div></div>"+Gc(e)
;if(e.messages.length)s+='<div class="ai-round-actions"><button type="button" class="btn ghost" data-act="aiSaveExplore"'+(ai.request?" disabled":"")+">保存这次探索</button>"+El(e.roundId,e.messages.filter(e=>e.role==="assistant").length>=2)+'<button type="button" class="linkbtn" data-act="aiNewRound"'+(ai.request?" disabled":"")+">开新一轮</button></div>"+Dl(e.roundId)
;const i=a.length?a.slice().reverse().map((t,n)=>'<article class="ai-history-item" data-chat-id="'+_(t.id)+'"><div class="row"><span class="fine">'+U(e.date)+" · "+F(t.at)+" · "+t.messages.filter(e=>e.role==="user").length+" 次追问</span>"+El(t.id,true)+'<button type="button" class="linkbtn" data-act="aiDeleteExplore" data-id="'+_(t.id)+'">删除</button></div>'+Dl(t.id)+t.messages.map((e,t)=>'<div class="ai-message '+e.role+'"><span class="ai-eyebrow">'+(e.role==="user"?"我":"Claude")+"</span>"+zc("ai-history-"+n+"-"+t,e.content)+Yc(e)+"</div>").join("")+"</article>").join(""):'<p class="fine">保存后，这一轮会收进当天记录。</p>'
;return s+Ps("ai:history:"+e.date,"ai-history","之前的探索（"+a.length+"）",i,{close:"收起之前的探索（"+a.length+"）",className:"ai-history"})+"</section>"}function Zc(){if(!ai.date){
const e=new URLSearchParams(location.hash.split("?")[1]||"").get("day");ai.date=te(e)?e:me}const e=Mc();Ll(e)
;return'<div class="ai-page"><div class="ai-tabs" role="tablist" aria-label="聊天方式">'+[["summary","总结"],["explore","探索"]].map(([t,n])=>'<button type="button" role="tab" aria-selected="'+(e.tab===t)+'" data-act="aiTab" data-v="'+t+'">'+n+"</button>").join("")+"</div>"+(!navigator.onLine?'<p class="ai-error" role="status">需要联网。已有内容仍可阅读。</p>':"")+(ai.request&&ai.request.mode!==e.tab?'<p class="fine">'+(ai.request.mode==="summary"?"总结":"探索")+'正在生成 <button type="button" class="linkbtn" data-act="aiStop">停止</button></p>':"")+(e.tab==="summary"?Xc(e):Qc(e))+"</div>"
}function el(){const e=fe==="ai";document.body.classList.toggle("ai-mode",e);L("#ai-shell").hidden=!e;if(!e)return;document.body.classList.add("writing-mode");L("#writing-shell").hidden=true
;L("#ai-title").textContent="和 Claude 聊一聊 · "+U(ai.date);L("#day-shell").hidden=true;L("#week-shell").hidden=true}function tl(e){
return typeof e==="string"&&e.length<=253&&/^[a-z0-9.-]+$/i.test(e)?e:"—"}function nl(){const e=ai.diag;if(!e)return'<p class="fine">还没有请求记录。诊断仅在本次打开期间保留。</p>'
;const t=[["接口",e.endpoint],["HTTP 状态",e.status??"未收到响应"],["耗时",(e.elapsed/1e3).toFixed(1)+" 秒"],["收到结束事件",e.ended?"是":"否"],["收到思考内容",e.thinking?"是":"否"],["结束原因",e.stopReason||"未提供"],["力度是否生效",e.effort==="applied"?"已应用（applied）":e.effort==="dropped"?"中转站拒绝，已降级（dropped）":"未提供 / 未设置"],["input_tokens",e.input_tokens??"未提供"],["output_tokens",e.output_tokens??"未提供"],["cache_read_input_tokens",e.cache_read_input_tokens??"未提供"],["实际节点",e.node==="primary"?"主节点":e.node==="backup"?"备用节点":"未提供 / 未调用"],["发生跳转",e.redirected?"是":"否"],["跳转后的域名",e.redirected?tl(e.domain):"—"]]
;return'<dl class="ai-diagnostics">'+t.map(([e,t])=>"<dt>"+e+"</dt><dd>"+_(t)+"</dd>").join("")+'</dl><p class="fine">只存在内存，刷新即清空；不进入导出或同步。</p>'}function al(){if(!Cc&&e)return""
;if(!Cc)return'<section class="card" id="settings-ai"><h2 class="stage">AI</h2><p class="fine">AI 只在 zwgcb.cn 上可用。</p></section>'
;return'<section class="card" id="settings-ai"><h2 class="stage">AI</h2><p class="fine">'+(ai.models?"总结："+_(ai.models.summary)+"<br>探索："+_(ai.models.explore):"模型：测试连接后显示")+'</p><div class="row"><button type="button" class="btn ghost sm" data-act="aiHealth"'+(ai.authBusy?" disabled":"")+">"+(ai.authBusy?"正在测试…":"测试连接")+"</button></div>"+(ai.authMessage?'<p class="fine" role="status">'+_(ai.authMessage)+"</p>":"")+Ps("ai:diagnostic","ai-diagnostic","诊断信息",nl(),{
close:"收起诊断信息"})+"</section>"}function sl(e){return ai.diag={endpoint:e,status:null,elapsed:0,ended:false,thinking:false,stopReason:null,effort:null,input_tokens:null,output_tokens:null,
cache_read_input_tokens:null,node:null,redirected:false,domain:null}}function il(e,t){e.status=t.status;const n=t.headers.get("x-ai-effort")
;e.effort=["applied","dropped","not_requested"].includes(n)?n:null;const a=t.headers.get("x-ai-node");e.node=["primary","backup"].includes(a)?a:null
;e.redirected=t.headers.get("x-ai-redirected")==="true";e.domain=e.redirected?tl(t.headers.get("x-ai-redirect-domain")):null}function rl(e,t){if(!t)return
;["input_tokens","output_tokens","cache_read_input_tokens"].forEach(n=>{if(Number.isFinite(t[n])&&t[n]>=0)e[n]=t[n]})}async function ol(){if(!Cc||ai.authBusy||ai.request||ai.hypRequest)return
;if(!navigator.onLine){ai.authMessage=Ac.offline;Kc();return}ai.authBusy=true;ai.authMessage="";const e=sl("/api/health"),t=performance.now();Kc();try{const t=await qc("/api/health",{cache:"no-store",
signal:AbortSignal.timeout(2e4)});il(e,t);if(!t.ok){const e=await t.json().catch(()=>({}));throw{code:t.status===401?"unauthorized":e.error?.code||"upstream_error"}}const n=await t.json()
;if(!n.ok)throw{code:"upstream_error"};ai.models=n.models||null;ai.authMessage="连接正常。"}catch(e){ai.authMessage=Ac[e.code]||Ac[e.name==="TimeoutError"?"timeout":"upstream_error"]}finally{
e.elapsed=performance.now()-t;ai.authBusy=false;Kc()}}function cl(e){return{selection:e.selection||Tc(),materials:e.materials||_c(e.date,Tc())}}function ll(e){
return!!(e.timeline?.length||e.review.trim()||e.preds.length||e.caps.length||e.hyps.length)}function dl(e=null,chat=null){if(e==="hyps"){jl(chat);return}const t=e==="chat"?{date:chat.date
}:Mc(),n=e==="chat"?{selection:Tc(),materials:_c(t.date,Tc())}:cl(t),a=Lc(t.date),s=!!t.materials;ai.confirm={mode:e,selection:Y(n.selection),...e==="chat"?{chatDate:t.date}:{}}
;const i=L("#ai-confirm")
;i.innerHTML='<header class="row"><div><p class="ai-eyebrow">'+U(t.date)+' · 仅这一天</p><h2 id="ai-confirm-title">这次发给 Claude 的内容</h2></div><button type="button" class="icon-button" data-act="aiConsentCancel" aria-label="关闭发送确认">×</button></header><p class="fine">'+(e==="chat"?"所选材料会保留在这段对话中，后续消息也会带上。":"由你选择；本机其他日期的记录不会发送。")+'</p><div class="ai-checklist">'+jc.map(([e,t])=>'<label><input type="checkbox" data-ai-check="'+e+'"'+(n.selection[e]?" checked":"")+(s||!a[e].length?" disabled":"")+"><span>"+t+"</span><small>"+(!a[e].length?"无记录":Array.isArray(a[e])?a[e].length+" 条":"已写")+"</small></label>").join("")+"</div>"+(s?'<p class="fine">这轮材料已固定。保存后开新一轮，才能更换材料。</p>':"")+'<details class="ai-preview"><summary>查看实际发送的文字</summary><div id="ai-material-preview" class="ai-prose"></div></details><p class="ai-error" id="ai-consent-error" role="status"></p><button type="button" class="btn" data-act="aiConsentAccept">'+(e==="chat"?"确认带到下一条消息":e?"确认并发送":"保存选择")+"</button>"
;ul();i.showModal()}function ul(){if(ai.confirm.chatDate){L("#ai-material-preview").textContent=JSON.stringify({date:ai.confirm.chatDate,materials:_c(ai.confirm.chatDate,ai.confirm.selection)},null,2)
;return}const e=Mc(),t=e.materials||_c(e.date,ai.confirm.selection);let n=JSON.stringify({date:e.date,materials:t},null,2)
;if(ai.confirm.mode==="explore")n+="\n\n已有总结：\n"+(e.materials?e.contextSummary:(S.days[e.date]||{}).ai?.summary?.text||"")+"\n\n本轮对话：\n"+e.messages.map(e=>(e.role==="user"?"我":"Claude")+"："+e.content).join("\n\n")+"\n\n我："+(e.input||e.retry?.question||"")
;L("#ai-material-preview").textContent=n}function pl(e,t){return JSON.stringify({date:e.date,selection:t.selection,materials:t.materials})}function fl(e){const t=Mc()
;if(!Cc||ai.request||ai.hypRequest||ai.authBusy)return;t[e+"Error"]="";if(!navigator.onLine){t[e+"Error"]=Ac.offline;Kc();return}if(e==="explore"&&!t.input.trim()&&!t.retry){
t.exploreError="写下一点想法，再发给 Claude。";Kc();L("#ai-question")?.focus();return}if(e==="explore"&&(t.tokens>=3e4||t.messages.length>=58)){t.exploreError="这轮内容已经很长了，保存后开新一轮吧。";Kc();return}const n=cl(t)
;if(!ll(n.materials)){dl(e);return}if(t.consent!==pl(t,n)){dl(e);return}gl(e,t,n)}async function ml(e,t=[]){await Tr([["days",e.date,e]],[],t)}async function hl(e,t,n,a,s){const i=G(e.date)
;i.ai=Object.assign({},i.ai,{summary:{text:t,at:(new Date).toISOString(),model:n||ai.models?.summary||"",stopped:a,...s?{stopReason:s}:{}}});await ml(i)}function yl(e,t,n){
if(n.type==="message_start"){e.model=typeof n.message?.model==="string"?n.message.model:"";e.createdTokens=Number(n.message?.usage?.cache_creation_input_tokens)||0;rl(t,n.message?.usage)}
if(n.type==="message_delta"){rl(t,n.usage);if(typeof n.delta?.stop_reason==="string")e.stopReason=t.stopReason=n.delta.stop_reason}if(n.type==="message_stop"){e.ended=true;t.ended=true}
if(n.type==="error")throw{code:"upstream_error"};const a=n.type==="content_block_start"?n.content_block:null,s=n.type==="content_block_delta"?n.delta:null
;const i=a?.type==="thinking"?a.thinking:s?.type==="thinking_delta"?s.thinking:null;if(typeof i==="string"&&i.length){e.thinking+=i;t.thinking=true}
const r=a?.type==="text"?a.text:s?.type==="text_delta"?s.text:null;if(typeof r==="string"&&r.length){e.text+=r;return true}return false}function vl(e){let t=null,n=false,a=false;const s=async()=>{
if(a||n||t||e.ctl.signal.aborted||document.visibilityState!=="visible"||!navigator.wakeLock?.request)return;n=true;try{const n=await navigator.wakeLock.request("screen");if(a||e.ctl.signal.aborted){
await n.release();return}t=n;n.addEventListener("release",()=>{if(t===n)t=null})}catch{}finally{n=false}};const i=()=>{if(a)return;a=true;document.removeEventListener("visibilitychange",s)
;e.ctl.signal.removeEventListener("abort",i);const n=t;t=null;if(n)Promise.resolve(n.release()).catch(()=>{})};document.addEventListener("visibilitychange",s);e.ctl.signal.addEventListener("abort",i,{
once:true});void s();return i}async function gl(e,t,n){if(!Cc)return;let a={date:t.date,materials:Y(n.materials)},s=null,i="";if(e==="explore"){const e=!t.input.trim()&&t.retry
;s=Y(e?t.retry.base:t.messages);i=e?t.retry.question:t.input.trim();if(s.at(-1)?.role==="user")s.pop();a.summary=t.materials?t.contextSummary:(S.days[t.date]||{}).ai?.summary?.text||""
;a.messages=[...s.map(e=>({role:e.role,content:e.content})),{role:"user",content:i}]}if((new TextEncoder).encode(JSON.stringify(a)).length>65536){t[e+"Error"]=Ac.too_large;Kc();return}const r={mode:e,
session:t,ctl:new AbortController,text:"",thinking:"",stopReason:null,model:"",start:performance.now(),stopped:false,ended:false,frame:null};ai.request=r;const o=sl("/api/"+e);t[e+"Error"]=""
;t[e+"Notice"]="";if(e==="explore"){t.materials=Y(n.materials);t.selection=Y(n.selection);t.contextSummary=a.summary;t.messages=[...s,{role:"user",content:i}];t.input="";t.retry=null;Hc(t)
}else t.summaryPreview=null;Kc();let c="error",l=false;const d=setTimeout(()=>{l=true;r.ctl.abort()},e==="summary"?33e4:66e4),u=vl(r);try{const n=await qc("/api/"+e,{method:"POST",headers:{
"Content-Type":"application/json"},body:JSON.stringify(a),signal:r.ctl.signal});il(o,n);if(!n.ok){const e=await n.json().catch(()=>({}));throw{
code:n.status===401?"unauthorized":n.headers.get("x-ai-upstream-status")==="429"?"upstream_limited":e.error?.code||"upstream_error"}}
if(!n.body||!n.headers.get("content-type")?.includes("text/event-stream"))throw{code:"upstream_error"};const s=n.body.getReader(),i=new TextDecoder;let l="";const d=n=>{
const a=n.split(/\r?\n/).filter(e=>e.startsWith("data:")).map(e=>e.slice(5).trimStart()).join("\n");if(!a)return;let s;try{s=JSON.parse(a)}catch{throw{code:"upstream_error"}}if(yl(r,o,s)){
if(!r.frame)r.frame=requestAnimationFrame(()=>{r.frame=null;Wc()});if(e==="explore"&&!r.draftTimer)r.draftTimer=setTimeout(()=>{r.draftTimer=null;Hc(t)},300)}};try{for(;;){
const{done:e,value:t}=await s.read();if(e)break;l+=i.decode(t,{stream:true});let n;while(n=/\r?\n\r?\n/.exec(l)){d(l.slice(0,n.index));l=l.slice(n.index+n[0].length)}}l+=i.decode();if(l.trim())d(l)
}finally{s.releaseLock()}if(r.stopReason==="max_tokens"&&!r.text.trim())throw{code:"thinking_limit"};if(!r.ended&&r.stopReason!=="max_tokens"||!r.text.trim())throw{code:"upstream_error"};c="complete"
}catch(n){if(r.stopped)c="stopped";else{t[e+"Error"]=n.code==="thinking_limit"?"这次想得太久，没来得及回答，请重试":r.text?"中途断了。已保留屏幕上的文字，可以重试。":Ac[l?"timeout":n.code]||Ac.upstream_error}}finally{clearTimeout(d)
;clearTimeout(r.draftTimer);cancelAnimationFrame(r.frame);r.finished=true;r.ctl.abort();u();o.elapsed=performance.now()-r.start;t[e+"Thinking"]=r.thinking;if(e==="summary"){
const e=(S.days[t.date]||{}).ai?.summary;if(c==="complete"||c==="stopped"&&!e&&r.text){try{await hl(t,r.text,r.model,c==="stopped",r.stopReason)}catch{t.summaryError="总结没存成功，请先保留这个页面。"
;t.summaryPreview=r.text}}else if(r.text)t.summaryPreview=r.text;if(c==="stopped")t.summaryNotice=e?"已停止，保留上次总结。":"已停止。"}else{if(o.status===401){t.messages=s;t.input=i}else{
if(r.text.trim())t.messages.push({role:"assistant",content:r.text,...r.stopReason?{stopReason:r.stopReason}:{}});if(c!=="complete")t.retry={base:s,question:i}}t.roundModel=r.model||t.roundModel
;t.tokens=(o.input_tokens||0)+(o.cache_read_input_tokens||0)+(r.createdTokens||0);t.exploreNotice=c==="stopped"?"已停止，文字留在本机草稿。":"草稿已存 · "+F(new Date);Hc(t)}if(ai.request===r)ai.request=null
;if(fe==="ai"&&ai.date===t.date)Kc()}}async function wl(){const e=Mc();if(ai.request)return false;if(!e.messages.some(e=>e.role==="assistant")){e.exploreError="还没有可保存的回复。";Kc();return false}
const t=G(e.date),n=t.ai||{};t.ai=Object.assign({},n,{explores:[...(n.explores||[]).filter(t=>t.id!==e.roundId),{id:e.roundId,at:(new Date).toISOString(),model:e.roundModel,
messages:e.messages.map(e=>({role:e.role,content:e.content,...e.stopReason?{stopReason:e.stopReason}:{}}))}]});const a=e.input?[]:[[N,"ai-explore:"+e.date]];try{await ml(t,a)}catch{
e.exploreError="这次探索没存成功，请先保留草稿。";Kc();return false}const s=e.input;bl(e,s);re("这次探索已收进当天记录。");Kc();return true}function bl(e,t=""){Object.assign(e,{messages:[],input:t,materials:null,selection:null,
contextSummary:"",roundId:V(),roundModel:"",retry:null,tokens:0,exploreError:"",exploreNotice:"",consent:null});Hc(e)}function kl(){const e=L("#ai-confirm");if(e.open)e.close();ai.confirm=null}
function xl(){const e=Mc();if(ai.request)return;if(!e.messages.length&&!e.input){bl(e);Kc();return}const t=e.messages.some(e=>e.role==="assistant");ai.confirm={newRound:true};const n=L("#ai-confirm")
;n.innerHTML='<h2 id="ai-confirm-title">先收好这一轮？</h2><p class="fine">'+(t?"保存后可在“之前的探索”里阅读；新一轮会重新选择材料。":"还没收到回复，输入已保存在本机草稿。可以继续这一轮，或放下它重新开始。")+'</p><div class="ai-dialog-actions"><button type="button" class="btn" data-act="aiSaveAndNew"'+(t?"":" disabled")+'>保存并开新一轮</button><button type="button" class="btn ghost" data-act="aiDiscardRound">不保存，开新一轮</button><button type="button" class="linkbtn" data-act="aiConsentCancel">继续这一轮</button></div>'
;n.showModal()}const Sl={aiHypExtract(e){Al(e.dataset.chat)},aiHypEdit(e){Ml(e)},aiHypCancel(e){const t=ql(e);if(t&&!t.saving){delete t.edit;Kc()}},aiHypAdd(e){Tl(e)},aiHypJump(e){ye.hypFilter="all"
;ai.jumpHyp=e.dataset.id;if(location.hash==="#hyps")Kc();else location.hash="#hyps"},aiHypSource(e){const t=S.hyps[e.dataset.id]?.src;if(t?.type==="ai"){
const e="#ai?day="+t.date+"&chat="+encodeURIComponent(t.chatId);if(location.hash===e){ai.sourceHash=null;Kc()}else location.hash=e}},aiOpen(e){const t=e.dataset.key
;Vc(t,e.classList.contains("ai-entry")&&ve["ai-explore:"+t]?"explore":"summary")},aiBack(){if(ai.request){ai.request.stopped=true;ai.request.ctl.abort()}me=ai.date;location.hash="#review"},aiTab(e){
Mc().tab=e.dataset.v;Kc()},aiToExplore(){Mc().tab="explore";Kc()},aiGenerate(){fl("summary")},aiSend(){fl("explore")},aiStop(){if(ai.request){ai.request.stopped=true;ai.request.ctl.abort()}},
aiStarter(e){Mc().input=e.querySelector("span").textContent;Mc().tab="explore";Hc(Mc());Kc();L("#ai-question")?.focus()},aiHealth(){ol()},aiMaterials(){dl()},aiConsentCancel(){kl()},aiConsentAccept(){
const e=Mc(),t=ai.confirm;if(!t)return;if(t.mode==="hyps"){kl();Cl(t);return}if(t.chatDate){const e=_c(t.chatDate,t.selection);if(!ll(e)){L("#ai-consent-error").textContent="至少选择一项有内容的材料。";return}
chat.attachment={date:t.chatDate,materials:e};Ul();kl();render(true);return}const n={selection:t.selection,materials:e.materials||_c(e.date,t.selection)};if(!ll(n.materials)){
L("#ai-consent-error").textContent="至少选择一项有内容的材料。";return}Rs.aiMaterials=Y(t.selection);fa();e.consent=pl(e,n);const a=t.mode;kl();if(a)gl(a,e,n);else Kc()},aiSaveExplore(){wl()},aiNewRound(){xl()},
async aiSaveAndNew(){if(await wl())kl()},aiDiscardRound(){bl(Mc());kl();Kc()},aiDeleteExplore(e){const t=e.dataset.id;ai.confirm={deleteId:t};const n=L("#ai-confirm")
;n.innerHTML='<h2 id="ai-confirm-title">删除这次探索？</h2><p class="fine">当天复盘和总结会保留。</p><div class="row"><button type="button" class="btn ghost" data-act="aiConsentCancel">取消</button><button type="button" class="btn" data-act="aiDeleteConfirm">删除</button></div>'
;n.showModal()},async aiDeleteConfirm(){const e=G(ai.date);if(!e.ai)return;e.ai.explores=(e.ai.explores||[]).filter(e=>e.id!==ai.confirm.deleteId);try{await ml(e);kl();Kc()}catch{
re("删除没存成功，请保留页面后再试。")}}};document.addEventListener("input",e=>{if(e.target.dataset.aiHypEdit!==undefined){const t=ql(e.target);if(t)t.edit=e.target.value}if(e.target.id==="ai-question"&&ai.date){
const t=Mc();t.input=e.target.value;Hc(t)}});document.addEventListener("change",e=>{if(e.target.dataset.aiCheck&&ai.confirm){ai.confirm.selection[e.target.dataset.aiCheck]=e.target.checked;ul()}})
;document.addEventListener("keydown",e=>{if(e.target.id==="ai-question"&&(e.ctrlKey||e.metaKey)&&e.key==="Enter"&&!e.isComposing){e.preventDefault();fl("explore")}})
;L("#ai-confirm").addEventListener("cancel",e=>{e.preventDefault();kl()});window.addEventListener("pagehide",()=>{ai.hypRequest?.ctl.abort();if(ai.date)Hc(Mc());if(ai.request){ai.request.stopped=true
;ai.request.ctl.abort()}});window.addEventListener("offline",()=>{ai.hypRequest?.ctl.abort();if(ai.request){ai.request.ctl.abort()}if(["ai","review"].includes(fe))Kc()})
;window.addEventListener("online",()=>{if(["ai","review"].includes(fe))Kc()});function Il(e){return ai.date+"|"+e}function El(e,t){
return t?'<button type="button" class="btn ghost sm" data-act="aiHypExtract" data-chat="'+_(e)+'"'+(ai.request||ai.hypRequest||ai.authBusy?" disabled":"")+">提炼假设</button>":""}function Dl(e){
const t=ai.hypResults.get(Il(e));if(!t)return"";const n=' data-chat="'+_(e)+'"';let a='<div class="ai-hyp-results" data-results-chat="'+_(e)+'" aria-live="polite">'
;if(t.busy)return a+'<p class="fine" role="status">正在从这次对话里提炼假设…</p></div>';if(t.error)a+='<p class="ai-error" role="status">'+_(t.error)+"</p>"
;if(t.hyps?.length===0)a+='<p class="fine">这次对话里没有找到适合验证的假设</p>';return a+(t.hyps||[]).map((e,t)=>{const a=n+' data-index="'+t+'"'
;return'<article class="ai-hyp-card"><p class="ai-hyp-text">'+_(e.text)+'</p><p class="fine">依据：'+_(e.why)+"</p>"+(e.near?'<p class="fine">和 #'+e.near+" 相近</p>":"")+(e.added?'<button type="button" class="linkbtn" data-act="aiHypJump" data-id="'+_(e.added.id)+'">已加入 #'+e.added.no+" ↗</button>":e.edit!==undefined?'<label>确认假设文字<textarea data-ai-hyp-edit=""'+a+' rows="3" maxlength="300"'+(e.saving?" disabled":"")+">"+_(e.edit)+'</textarea></label><p class="fine">确认后会保留来源对话，方便以后回看。只保存这条猜测，不把模型的依据记成证据。</p><div class="row"><button type="button" class="btn sm" data-act="aiHypAdd"'+a+(e.saving?" disabled":"")+">"+(e.saving?"正在保存…":"确认加入")+'</button><button type="button" class="linkbtn" data-act="aiHypCancel"'+a+(e.saving?" disabled":"")+">取消</button></div>":'<button type="button" class="btn ghost sm" data-act="aiHypEdit"'+a+">加入我的假设</button>")+(e.error?'<p class="ai-error">'+_(e.error)+"</p>":"")+"</article>"
}).join("")+"</div>"}function Ol(e){const t=Mc(),n=(S.days[t.date]?.ai?.explores||[]).find(t=>t.id===e);if(e===t.roundId)return{id:e,date:t.date,model:t.roundModel,messages:Y(t.messages)};return n?{
...Y(n),date:t.date}:null}function Al(e){if(!Cc||ai.request||ai.hypRequest||ai.authBusy)return;const chat=Ol(e);if(!chat)return;if(!navigator.onLine){re(Ac.offline);return}dl("hyps",chat)}
function jl(chat){const e={messages:chat.messages.map(e=>({role:e.role,content:e.content})),hyps:Object.values(S.hyps).map(e=>({no:e.no,text:ee(e)}))};ai.confirm={mode:"hyps",chat:chat,payload:e}
;const t=L("#ai-confirm")
;t.innerHTML='<header class="row"><h2 id="ai-confirm-title">提炼前，确认发送内容</h2><button type="button" class="icon-button" data-act="aiConsentCancel" aria-label="关闭发送确认">×</button></header><p class="fine">会发送这次对话的全文和现有假设的文字。提炼结果只在本次打开期间保留，你确认加入后才会写入记录。</p><details class="ai-preview"><summary>查看实际发送的文字</summary><div id="ai-material-preview" class="ai-prose"></div></details><button type="button" class="btn" data-act="aiConsentAccept">确认并提炼</button>'
;L("#ai-material-preview").textContent=JSON.stringify(e,null,2);t.showModal()}async function Cl(e){if(!Cc||ai.hypRequest||ai.request)return;const t=e.chat.date+"|"+e.chat.id,n=ai.hypResults.get(t),a={
chat:e.chat,busy:true,hyps:n?.hyps};const s=JSON.stringify(e.payload);if((new TextEncoder).encode(s).length>65536){re("对话或假设库太长了，这次没有发送。");return}ai.hypResults.set(t,a);const i={
ctl:new AbortController},r=sl("/api/hyps"),o=performance.now();ai.hypRequest=i;const c=setTimeout(()=>i.ctl.abort(),33e4),l=vl(i);Kc();try{const t=await qc("/api/hyps",{method:"POST",headers:{
"Content-Type":"application/json"},body:s,signal:i.ctl.signal});il(r,t);const n=await t.json().catch(()=>({}));if(!t.ok)throw{code:t.status===401?"unauthorized":n.error?.code||"upstream_error"}
;if(!Array.isArray(n.hyps)||n.hyps.length>3||n.hyps.some(e=>!e||typeof e.text!=="string"||!e.text.trim()||e.text.length>300||typeof e.why!=="string"||!e.why.trim()||e.why.length>600))throw{
code:"upstream_error"};a.hyps=n.hyps.map(t=>({text:t.text,why:t.why,near:Number.isInteger(t.near)&&e.payload.hyps.some(e=>e.no===t.near)?t.near:null}));r.ended=true}catch(e){
a.error=i.ctl.signal.aborted?"提炼已中止，可以重新提炼。":Ac[e.code]||Ac.upstream_error}finally{clearTimeout(c);l();a.busy=false;r.elapsed=performance.now()-o;if(ai.hypRequest===i)ai.hypRequest=null
;if(fe==="ai")Kc()}}function ql(e){return ai.hypResults.get(Il(e.dataset.chat))?.hyps?.[Number(e.dataset.index)]}function Ml(e){const t=ql(e);if(!t||t.added||t.saving)return;t.edit=t.text;t.error=""
;Kc()}async function Tl(e){const t=ai.hypResults.get(Il(e.dataset.chat)),n=ql(e);if(!Cc||!t||!n||n.added||n.saving||n.edit===undefined||!Bd())return;const a=n.edit.trim();if(!a||a.length>300){
n.error="请写下 1–300 字的假设。";Kc();return}n.saving=true;n.error="";Kc();try{const chat=t.chat,e=G(chat.date),s=e.ai||{},i=[];if(!(s.explores||[]).some(e=>e.id===chat.id)){e.ai={...s,
explores:[...s.explores||[],{id:chat.id,at:(new Date).toISOString(),model:chat.model||"",messages:chat.messages.map(e=>({role:e.role,content:e.content,...e.stopReason?{stopReason:e.stopReason}:{}}))}]
};i.push(["days",chat.date,e])}const r=en({text:a,src:{type:"ai",date:chat.date,chatId:chat.id}});await Tr([...i,["hyps",r.id,r],["meta","counters",{...S.meta.counters,hypSeq:r.no
}]],[["days",chat.date,S.days[chat.date]]]);n.text=a;n.added={id:r.id,no:r.no};delete n.edit}catch{n.error="没有保存成功，请保留页面并重试。"}finally{n.saving=false;Kc()}}function Nl(e){if(!Cc)return"";const t=e.src
;return t?.type==="ai"&&te(t.date)&&typeof t.chatId==="string"?'<button type="button" class="linkbtn fine" data-act="aiHypSource" data-id="'+_(e.id)+'">来自 '+t.date.slice(5).replace("-","/")+" 的对话</button>":""
}function Ll(e){const t=new URLSearchParams(location.hash.split("?")[1]||"").get("chat");if(!t||ai.sourceHash===location.hash)return;ai.sourceHash=location.hash;e.tab="explore"
;const n=(S.days[e.date]?.ai?.explores||[]).some(e=>e.id===t);if(n){hi("ai:history:"+e.date,true);ai.jumpChat=t}else re("来源对话已删除或不在这台设备上。")}function _l(){
const e=fe==="hyps"?ai.jumpHyp:fe==="ai"?ai.jumpChat:null;if(!e)return;ai.jumpHyp=null;ai.jumpChat=null;requestAnimationFrame(()=>{
const t=fe==="hyps"?"data-hyp-id":"data-chat-id",n=Array.from(document.querySelectorAll("["+t+"]")).find(n=>n.getAttribute(t)===e);if(n){n.tabIndex=-1;n.focus({preventScroll:true});n.scrollIntoView({
block:"start"})}})}const chat={doc:null,input:"",attachment:null,request:null,error:"",thoughts:new Map,edits:new Map,busy:new Set,queues:new Map,follow:true,search:"",jump:null}
;const Rl=e=>String(e??"").slice(5).replace("-","/")
;const Hl=()=>Object.entries(S.meta).filter(([e,t])=>e.startsWith("chat:")&&t&&typeof t.id==="string"&&Array.isArray(t.messages)).map(([,e])=>e).sort((e,t)=>String(t.updated).localeCompare(String(e.updated)))
;function Pl(){const e=(new Date).toISOString();return{id:V(),title:"新对话",created:e,updated:e,messages:[],cards:{}}}function Bl(){const e=Hl(),t=new Set(e.map(e=>e.id))
;for(const[n,a]of Object.entries(ve)){if(!n.startsWith("chat:")||t.has(n.slice(5))||!a.input&&!a.attachment)continue;e.unshift({id:n.slice(5),title:a.input?.trim()||"已选择的材料",messages:[],
localDraft:true})}return e}const zl=new WeakSet;const Jl=e=>!!e&&zl.has(e)&&Number.isFinite(e.undoUntil)&&Date.now()<=e.undoUntil;function Fl(){if(!Cc)return null
;const e=new URLSearchParams(location.hash.split("?")[1]||"").get("id");if(chat.doc&&(!e||chat.doc.id===e))return chat.doc;const t=e&&S.meta["chat:"+e],n=e&&ve["chat:"+e];chat.doc=Y(t)||Pl()
;chat.doc.cards||={};if(!t&&n&&e)chat.doc.id=e;const a=n?.index,s=n?.reply
;if(s?.role==="assistant"&&Number.isInteger(a)&&a>=0&&a===chat.doc.messages.length&&chat.doc.messages[a-1]?.at===n.userAt)chat.doc.messages.push(Y(s));chat.input=n?.input||""
;chat.attachment=n?.attachment||null;chat.error=e&&!t&&!n?"这次对话已删除或不在这台设备上。":"";chat.follow=true;chat.scrollTop=0;return chat.doc}function Ul(e=chat.doc,t=false){if(!e)return
;const n=chat.request?.doc===e?chat.request:null;if(n&&!t){const e=performance.now();if(e-n.lastDraft<1e3)return;n.lastDraft=e}const a="chat:"+e.id,s=ve[a]||{},i=e===chat.doc;if(i){s.input=chat.input
;s.attachment=Y(chat.attachment)}if(n&&!n.preparing){const t=e.messages[n.index];if(t?.content){s.index=n.index;s.userAt=e.messages[n.index-1]?.at;s.reply=Y(t);if(!n.finishedAt)s.reply.partial=true}}
if(s.input||s.attachment||s.reply)ve[a]=s;else delete ve[a];Ct()
;if(i&&fe==="chat"&&!new URLSearchParams(location.hash.split("?")[1]||"").has("id"))history.replaceState(null,"","#chat?id="+encodeURIComponent(e.id))}function Wl(e){
for(const t of Object.values(e.cards||{}))if(t.type==="plan"&&t.replaced&&Date.now()>t.undoUntil)delete t.replaced;e.updated=(new Date).toISOString();const t=Y(e),n=e.id,a="chat:"+n
;const s=(chat.queues.get(n)||Promise.resolve()).catch(()=>{}).then(()=>Tr([["meta",a,t]]));chat.queues.set(n,s);return s.then(()=>{const e=ve[a];if(!e)return
;if(e.reply&&JSON.stringify(t.messages[e.index])===JSON.stringify(e.reply)){delete e.reply;delete e.index;delete e.userAt}if(!e.input&&!e.attachment&&!e.reply)delete ve[a];Ct()}).finally(()=>{
if(chat.queues.get(n)===s)chat.queues.delete(n)})}async function Kl(e,t,n,a,s=[]){const i=Y(e);i.cards[t]=n;i.updated=(new Date).toISOString();await Tr([...a,["meta","chat:"+e.id,i]],s);e.cards[t]=n
;e.updated=i.updated;if(n.status==="added"&&!n.existing)zl.add(n)}function Vl(e,t=true){const n=[],a=[];let s=0,i=false;const r=String(e).split("\n");const o=e=>{
if(n.at(-1)?.type==="text")n.at(-1).text+=e;else n.push({type:"text",text:e})};for(let e=0;e<r.length;e++){const c=r[e],l=c.trim(),d=e<r.length-1?"\n":""
;if(!t&&e===r.length-1&&("<plan".startsWith(l)||l.startsWith("<plan ")&&!l.includes(">")))break;const u=/^<plan date="(\d{4}-\d{2}-\d{2})">$/.exec(l);if(u){
const a=r.findIndex((t,n)=>n>e&&t.trim()==="</plan>");if(a<0){if(t)o(r.slice(e).join("\n"));break}const s=r.slice(e+1,a),c=[],l=[];for(const e of s)(xr(e)?c:l).push(e)
;if(!i&&te(u[1])&&c.length&&s.length<=12){n.push({type:"plan",date:u[1],text:c.join("\n"),index:2});i=true;if(l.length)o(l.join("\n")+"\n")}else o(r.slice(e,a+1).join("\n")+(a<r.length-1?"\n":""));e=a
;continue}const p=/^<(hyp|pred|ev|ask)(\s[^>]*)?>(.*?)<\/\1>$/.exec(l);if(!p){
if(!t&&e===r.length-1&&(/^<(?:hyp|pred|ev|ask)\b/.test(l)||["<","<h","<hy","<p","<pr","<pre","<e","<a","<as"].includes(l)))continue;o(c+d);continue}const[,f,m="",h]=p,y={};let v=true,g=m
;g=g.replace(/\s+([a-z]+)="([^"]*)"/g,(e,t,n)=>{if(Object.hasOwn(y,t))v=false;y[t]=n;return""});v=v&&!g.trim()&&h.trim().length>0&&[...h].length<=300
;if(f==="hyp"||f==="ask")v=v&&!Object.keys(y).length;if(f==="pred")v=v&&Object.keys(y).length===1&&te(y.date)
;if(f==="ev")v=v&&Object.keys(y).length===2&&/^[1-9]\d*$/.test(y.no||"")&&Number.isSafeInteger(+y.no)&&["sup","con"].includes(y.kind);if(f==="ask"){
v=v&&a.length<2&&r.slice(e+1).every(e=>!e.trim()||/^<ask>[^\n]*<\/ask>$/.test(e.trim()));if(v){a.push(h.trim());continue}}else if(v&&s<2){n.push({type:f,text:h.trim(),...y,index:s++});continue}o(c+d)}
return{parts:n,asks:a}}function Yl(e){if(e.type==="hyp")return Object.values(S.hyps).find(t=>Dn(ee(t),e.text));if(e.type==="pred")return(S.days[e.date]?.preds||[]).find(t=>Dn(t.text,e.text))
;return null}function $l(e){const[t,n]=e.split(":").map(Number),a=Vl(chat.doc.messages[t]?.content||"").parts.find(e=>e.type!=="text"&&e.index===n)
;if(a&&chat.doc.cards[e]?.text)a.text=chat.doc.cards[e].text;return a}function Gl(e,t,n=false){if(e.type==="plan")return fc(e,t,n);const a=chat.doc.cards[t];if(a?.text)e={...e,text:a.text}
;const s=Yl(e),i=e.type==="ev"?Object.values(S.hyps).find(t=>t.no===+e.no):null
;const r=e.type==="hyp"?"假设":e.type==="pred"?e.date===z(B(),1)?"明天的预测":Rl(e.date)+" 的预测":"给 H"+e.no+" 加"+(e.kind==="sup"?"支持证据":"反例")
;const o=' data-key="'+t+'"',c=chat.busy.has(chat.doc.id+":"+t),l=chat.edits.get(chat.doc.id+":"+t)
;let d='<article class="chat-card '+(a?.status==="added"?"is-added":"")+'" data-card-key="'+t+'"><span class="ai-eyebrow">'+_(r)+"</span>"
;d+=l!==undefined?'<label class="sr-only" for="chat-edit-'+t+'">编辑卡片文字</label><textarea id="chat-edit-'+t+'" data-chat-edit="'+t+'" rows="3" maxlength="300">'+_(l)+"</textarea>":"<p>"+_(e.text)+"</p>"
;if(a?.status==="added"){const e=a.type==="pred"?(a.existing?"已有 ":"已加到 ")+Rl(a.ref.date)+" 的预测":(a.existing?"已有 H":"已加入 H")+a.ref.no
;d+='<button class="linkbtn" type="button" data-act="chatCardJump"'+o+">"+_(e)+" ›</button>";if(Jl(a))d+='<button class="linkbtn" type="button" data-act="chatUndo"'+o+(c?" disabled":"")+">撤销</button>"
}else if(s&&l===undefined){d+='<button class="linkbtn" type="button" data-act="chatExisting"'+o+">"+_(e.type==="hyp"?"已有 H"+s.no:"已有 "+Rl(e.date)+" 的预测")+" ›</button>"
}else if(e.type==="ev"&&!i)d+='<span class="fine">找不到 H'+_(e.no)+"</span>";else d+='<div class="row"><button type="button" class="btn sm" data-act="chatAdd"'+o+(c||n||chat.request?" disabled":"")+">"+(c?"正在加入…":"加入")+'</button><button type="button" class="linkbtn" data-act="chatEdit"'+o+(c||n||chat.request?" disabled":"")+">改一下</button></div>"
;return d+"</article>"}function Xl(e,t){const n=t?chat.request:chat.thoughts.get(chat.doc.id+":"+e);if(!n)return""
;const a=n.thinking||"",s=Math.max(1,Math.round(((n.firstText||n.finishedAt||performance.now())-n.start)/1e3))
;if(t&&!n.text)return'<div class="chat-thinking is-thinking" role="status"><span>正在想</span><div>'+_(a||"正在读你说的话…")+"</div></div>";if(!a)return""
;return'<details class="chat-thinking"'+(n.open?" open":"")+' data-thought="'+e+'"><summary>想了 '+s+" 秒</summary><div>"+_(a)+"</div></details>"}function Ql(){
const e=chat.doc,t=e.messages.map(e=>e.role).lastIndexOf("assistant");return e.messages.map((n,a)=>{const s=chat.request?.doc===e&&chat.request.index===a,i=n.role==="assistant"?Vl(n.content,!s):null
;let r=i?i.parts.map(e=>e.type==="text"?'<div class="ai-prose">'+_(e.text)+"</div>":Gl(e,a+":"+e.index,s)).join(""):'<div class="ai-prose">'+_(n.content)+"</div>"
;if(i&&a===t&&!s)r+='<div class="chat-asks">'+i.asks.map(e=>'<button type="button" class="chip" data-act="chatAsk" data-text="'+_(e)+'">'+_(e)+"</button>").join("")+"</div>"
;return'<article class="chat-message '+(n.role==="assistant"?"assistant":"user")+'" data-message="'+a+'">'+(n.ctx?'<span class="chat-context">带了 '+_(Rl(n.ctx.date))+" 的记录</span>":"")+(n.role==="assistant"?Xl(a,s):"")+r+(n.stopReason==="max_tokens"?'<p class="fine">回答到上限被截断了</p>':"")+(n.partial?'<p class="fine">这条回复未完成，已保留收到的文字。</p>':"")+"</article>"
}).join("")}function Zl(){Fl()
;const e=chat.doc.messages.some(e=>e.role==="user")?'<button type="button" class="chat-title" data-act="chatRename">'+_(chat.doc.title)+"</button>":'<span aria-hidden="true"></span>'
;return'<section class="chat-page"><header class="chat-top"><a class="home-link" href="#home" aria-label="回到今天">今天</a><button type="button" class="linkbtn" data-act="chatList">对话列表</button>'+e+'<button type="button" class="linkbtn" data-act="chatNew">新对话</button></header><div id="chat-feed" tabindex="0" aria-label="聊天消息">'+(chat.doc.messages.length?Ql():'<div class="chat-empty"><span class="ai-eyebrow">和 Claude 聊聊</span><h1>从此刻想到的说起。</h1><p>不必先整理好。默认不会发送当天记录。</p>'+["有件事让我反复想，想和你理一理。","我发现自己有个重复的反应。","帮我把一个想法变成可以验证的小尝试。"].map(e=>'<button type="button" data-act="chatAsk" data-text="'+_(e)+'">'+e+" <span>↗</span></button>").join("")+"</div>")+'</div><button type="button" id="chat-latest" class="chip" data-act="chatLatest"'+(chat.follow?" hidden":"")+'>回到最新 ↓</button><footer class="chat-composer">'+(chat.error?'<p class="ai-error" role="status">'+_(chat.error)+(chat.doc.messages.at(-1)?.role==="user"?'<button type="button" class="linkbtn" data-act="chatRetry">重试</button>':"")+"</p>":"")+(chat.attachment?'<div class="chat-context">下一条带上 '+_(Rl(chat.attachment.date))+' 的记录 <button type="button" class="linkbtn" data-act="chatDetach">移除</button></div>':"")+'<div class="chat-input-row"><button type="button" class="icon-button" data-act="chatOptions" aria-label="添加记录和聊天设置">＋</button><label class="sr-only" for="chat-input">给 Claude 发消息</label><textarea id="chat-input" rows="1" placeholder="聊聊你想到的…">'+_(chat.input)+'</textarea><button type="button" class="btn sm" data-act="'+(chat.request?"chatStop":"chatSend")+'">'+(chat.request?"停止":"发送")+'</button></div><p class="fine">'+(Rs.chatHyps===false?"未发送假设清单":"会带上假设编号和文字")+' · <button type="button" class="linkbtn" data-act="chatOptions">设置</button></p></footer></section>'
}function ed(){document.body.classList.toggle("chat-mode",fe==="chat");if(fe!=="chat")return;const e=L("#chat-feed");e.addEventListener("scroll",()=>{chat.scrollTop=e.scrollTop
;chat.follow=e.scrollHeight-e.scrollTop-e.clientHeight<90;L("#chat-latest").hidden=chat.follow},{passive:true});nd();const t=new URLSearchParams(location.hash.split("?")[1]||""),n=t.get("msg")
;if(n!==null&&chat.jump!==location.hash){chat.jump=location.hash;requestAnimationFrame(()=>L('#chat-feed [data-message="'+Number(n)+'"]')?.scrollIntoView({block:"start"}))
}else e.scrollTop=chat.follow?e.scrollHeight:chat.scrollTop||0}function td(){if(fe!=="chat"||chat.request?.doc!==chat.doc)return;const e=L("#chat-feed");if(!e)return
;const t=e.scrollTop,n=chat.follow,a=new Set(Array.from(e.querySelectorAll("[data-card-key]"),e=>e.dataset.cardKey));e.innerHTML=Ql()
;e.querySelectorAll(".chat-message").forEach(e=>e.style.animation="none");e.querySelectorAll("[data-card-key]").forEach(e=>{if(a.has(e.dataset.cardKey))e.style.animation="none"})
;const s=e.querySelector(".is-thinking>div");if(s)s.scrollTop=s.scrollHeight;e.scrollTop=n?e.scrollHeight:t;L("#chat-latest").hidden=n}function nd(){const e=L("#chat-input");if(!e)return
;e.style.height="auto";e.style.height=Math.min(128,e.scrollHeight)+"px"}async function ad(e=chat.input,t=false){if(!Cc||chat.request||ai.request||ai.hypRequest||!Bd())return
;const n=Fl(),a=String(e||"").trim();if(!t&&!a)return;if(!navigator.onLine){chat.error=Ac.offline;render(true);return}const s=t?n.messages.at(-1):{role:"user",content:a,at:(new Date).toISOString(),
...chat.attachment?{ctx:Y(chat.attachment)}:{}};const i=(t?n.messages:[...n.messages,s]).map(e=>({role:e.role,content:e.content,...e.role==="user"&&e.ctx?{ctx:{date:e.ctx.date,
materials:e.ctx.materials}}:{}})).filter(e=>e.content.trim());const r={messages:i,...Rs.chatHyps===false?{}:{hyps:Object.values(S.hyps).map(e=>({no:e.no,text:ee(e)}))}}
;if(i.length>200||(new TextEncoder).encode(JSON.stringify(r)).length>256*1024){chat.error="这次对话太长了，开一个新对话继续";render(true);return}const o=n.title,c=chat.input,l=chat.attachment;if(!t){
n.messages.push(s);if(n.title==="新对话")n.title=[...a].slice(0,20).join("")}chat.error="";chat.follow=true;history.replaceState(null,"","#chat?id="+encodeURIComponent(n.id));const d={doc:n,
index:n.messages.length,ctl:new AbortController,text:"",thinking:"",model:"",start:performance.now(),lastDraft:performance.now(),ended:false,stopReason:null};chat.request=d;d.preparing=true;try{
await Wl(n)}catch{if(!t){n.messages.pop();n.title=o}chat.input=a;chat.error="聊天没存成功，请保留页面后重试。";chat.request=null;Ul(n);render(true);return}if(chat.input===c)chat.input=""
;if(!t&&chat.attachment===l)chat.attachment=null;Ul(n,true);d.preparing=false;const u={role:"assistant",content:"",at:(new Date).toISOString()};n.messages.push(u);const p=sl("/api/chat")
;let f="error",m=false;const h=setTimeout(()=>{m=true;d.ctl.abort()},66e4),y=vl(d);render(true);try{const e=await qc("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},
body:JSON.stringify(r),signal:d.ctl.signal});il(p,e);if(!e.ok){const t=await e.json().catch(()=>({}));throw{
code:e.status===413?"chat_large":e.status===401?"unauthorized":t.error?.code||"upstream_error"}}if(!e.body||!e.headers.get("content-type")?.includes("text/event-stream"))throw{code:"upstream_error"}
;const t=e.body.getReader(),a=new TextDecoder;let s="",i=0;const o=e=>{const t=e.split(/\r?\n/).filter(e=>e.startsWith("data:")).map(e=>e.slice(5).trimStart()).join("\n");if(!t)return
;const a=JSON.parse(t);yl(d,p,a);if(d.text&&!d.firstText)d.firstText=performance.now();u.content=d.text;if(performance.now()-i>80){i=performance.now();td()}if(performance.now()-d.lastDraft>=1e3){
n.updated=(new Date).toISOString();Ul(n)}};try{for(;;){const{done:e,value:n}=await t.read();if(e)break;s+=a.decode(n,{stream:true});let i;while(i=/\r?\n\r?\n/.exec(s)){o(s.slice(0,i.index))
;s=s.slice(i.index+i[0].length)}}s+=a.decode();if(s.trim())o(s)}finally{t.releaseLock()}if(d.stopReason==="max_tokens"&&!d.text.trim())throw{code:"thinking_limit"}
;if(!d.text.trim()||!d.ended&&d.stopReason!=="max_tokens")throw{code:"upstream_error"};f="complete"}catch(e){
if(chat.doc===n)chat.error=d.stopped?"已停止，收到的文字已保留。":e.code==="chat_large"?"这次对话太长了，开一个新对话继续":e.code==="thinking_limit"?"这次想得太久，没来得及回答，请重试":Ac[m?"timeout":e.code]||"连接中断，收到的文字已保留。"}finally{
clearTimeout(h);y();d.finishedAt=performance.now();d.ctl.abort();p.elapsed=d.finishedAt-d.start;chat.thoughts.set(n.id+":"+d.index,d);u.content=d.text;if(d.stopReason)u.stopReason=d.stopReason
;if(f!=="complete")u.partial=true;if(!d.text.trim())n.messages.pop();n.updated=(new Date).toISOString();Ul(n,true);try{await Wl(n)}catch{if(chat.doc===n)chat.error="聊天没存成功，已保留草稿。请先保留这个页面。"}
if(chat.request===d)chat.request=null;if(fe==="chat"&&chat.doc===n)render(true)}}async function sd(e){const t=chat.doc,n=$l(e),a=t.id+":"+e
;if(!Cc||!n||n.type==="plan"||chat.request||chat.busy.has(a)||t.cards[e]?.status==="added"||!Bd())return;const s=chat.edits.get(a);if(s!==undefined)n.text=s.trim();if(!n.text||[...n.text].length>300){
re("请保留 1–300 字的文字。");return}const i=Yl(n),r=[],o=[];chat.busy.add(a);render(true);let c;try{const s=(new Date).toISOString(),l=B();if(i){c=n.type==="hyp"?{id:i.id,no:i.no}:{id:i.id,date:n.date}
;o.push(n.type==="hyp"?["hyps",c.id,i]:["days",c.date,S.days[c.date]])}else if(n.type==="hyp"){const e=en({text:n.text,src:{type:"chat",chatId:t.id,date:l}});c={id:e.id,no:e.no}
;r.push(["hyps",e.id,e],["meta","counters",{...S.meta.counters,hypSeq:e.no}])}else if(n.type==="pred"){const e=G(n.date),a={id:V(),kind:"specific",text:n.text,hid:null,at:s,src:"chat",chatId:t.id,
result:"",actual:""};(e.preds||=[]).push(a);c={id:a.id,date:n.date};r.push(["days",e.date,e])}else{const a=Object.values(S.hyps).find(e=>e.no===+n.no);if(!a){re("找不到 H"+n.no);return}
const i=Y(a),o="chat:"+t.id+":"+e;c={id:o,hypId:i.id,no:i.no};if(!(i.ev||[]).some(e=>e.id===o)){i.ev=(i.ev||[]).concat({id:o,date:l,kind:n.kind,note:n.text,str:"weak",src:"chat:"+t.id});i.updated=s
;r.push(["hyps",i.id,i])}}const d={status:"added",type:n.type,text:n.text,ref:c,...i?{existing:true}:{undoUntil:Date.now()+1e4}};await Kl(t,e,d,r,o);chat.edits.delete(a);chat.error=""
;if(!i)setTimeout(()=>{if(chat.doc===t&&fe==="chat")render(true)},10100)}catch{chat.error="没有保存成功，请保留页面后重试。";Ul(t)}finally{chat.busy.delete(a);render(true)}}async function id(e){
const t=chat.doc,n=t.cards[e],a=t.id+":"+e;if(!Cc||n?.status!=="added"||n.type==="plan"||n.existing||!Jl(n)||chat.busy.has(a))return;chat.busy.add(a);try{const a=n.ref,s=[];if(n.type==="hyp"){
const e=S.hyps[a.id];if(e?.src?.chatId===t.id){if(e.text!==n.text||e.history?.length||e.ev?.length||e.status!=="test"){re("这条假设已有后续记录，请在假设页核对。");return}s.push(["hyps",a.id,undefined])}
}else if(n.type==="pred"){const e=G(a.date),i=e.preds?.find(e=>e.id===a.id);if(i?.chatId===t.id){if(i.text!==n.text||i.result||i.actual){re("这条预测已有后续记录，请在预测页核对。");return}
e.preds=e.preds.filter(e=>e.id!==a.id);s.push(["days",e.date,e])}}else{const e=Y(S.hyps[a.hypId]);if(e){e.ev=(e.ev||[]).filter(e=>e.id!==a.id);s.push(["hyps",e.id,e])}}const i={...n,status:"undone"}
;delete i.undoUntil;await Kl(t,e,i,s);chat.error="";if(n.type==="hyp"&&s.length&&typeof Tt==="function")Tt({type:"hyp",id:a.id})}catch{chat.error="撤销没存成功，请保留页面重试。";Ul(t)}finally{chat.busy.delete(a)
;render(true)}}function rd(e,t){if(e==="pred"){if(!te(t?.date))return;me=t.date;chat.target={type:e,id:t.id};location.hash="#pred?date="+t.date}else{ye.hypFilter="all";chat.target={type:"hyp",
id:t.hypId||t.id};location.hash="#hyps"}}function od(e,t){if(!Cc)return""
;const n=e==="hyp"&&t.src?.type==="chat"?t.src.chatId:e==="pred"&&t.src==="chat"?t.chatId:e==="ev"&&typeof t.src==="string"&&t.src.startsWith("chat:")?t.src.slice(5):null;if(!n)return""
;const a=S.meta["chat:"+n];if(!a)return'<span class="fine chat-source">对话已删除</span>'
;const s=Object.keys(a.cards||{}).find(e=>a.cards[e].ref?.id===t.id),i=e==="hyp"?t.src.date:e==="ev"?t.date:H(new Date(t.at))
;return'<button type="button" class="linkbtn fine chat-source" data-act="chatSource" data-chat="'+_(n)+'" data-msg="'+(s?Number(s.split(":")[0]):0)+'">来自 '+_(Rl(i))+" 的聊天</button>"}function cd(){
const e=e=>(new TextEncoder).encode(JSON.stringify(e)).length,t=Hl(),n=e(t),a=e(S),s=t.length?n/t.length:8192;return{count:t.length,size:n,total:a,days:Math.max(0,Math.floor((3*1024*1024-a)/(2*s)))}}
function ld(){if(!Cc)return"";const e=cd()
;return'<section class="card" id="settings-chat"><h2 class="stage">Claude 聊天</h2><p>聊天记录共 '+e.count+" 次、约 "+(e.size/1024).toFixed(1)+" KB</p>"+(le==="idb"?"":'<p class="fine">全部记录约 '+(e.total/1024).toFixed(1)+" KB。按每天 2 次、"+(e.count?"当前对话平均大小":"每次约 8 KB 的假设")+"估算，约 "+e.days+" 天达到 3 MB。</p>"+(e.total>3*1024*1024?'<p class="ai-error">总数据已超过 3 MB，请导出备份并清理不再需要的聊天；本机备用存储的空间有限。</p>':""))+'<label class="chat-toggle"><input type="checkbox" data-chat-hyps'+(Rs.chatHyps!==false?" checked":"")+'>让 Claude 看到我的假设清单</label><p class="fine">只带编号和文字，不含证据。</p></section>'
}function dd(){const e=chat.search.trim().toLowerCase(),t=Bl().filter(t=>!e||(t.title+" "+t.messages.map(e=>e.content).join(" ")).toLowerCase().includes(e))
;return t.map(e=>'<article class="chat-list-item"><button type="button" data-act="chatOpen" data-id="'+_(e.id)+'"><b>'+_(e.title)+"</b><small>"+(e.localDraft?"未发送草稿":_(Rl(H(new Date(e.updated)))))+" · "+e.messages.filter(e=>e.role==="assistant").length+" 轮 · 已加入 "+Object.values(e.cards||{}).filter(e=>e.status==="added"&&!e.existing).length+' 张卡片</small></button><div class="row">'+(e.localDraft?"":'<button type="button" class="linkbtn" data-act="chatRename" data-id="'+_(e.id)+'">改名</button>')+'<button type="button" class="linkbtn" data-act="chatDelete" data-id="'+_(e.id)+'">删除</button></div></article>').join("")||'<p class="fine">'+(e?"没有找到相关对话。":"还没有保存的对话。")+"</p>"
}function ud(){const e=L("#chat-list")
;e.innerHTML='<header class="row"><h2>对话列表</h2><button type="button" class="icon-button" data-act="chatListClose" aria-label="关闭对话列表">×</button></header><label class="sr-only" for="chat-search">搜索标题和内容</label><input id="chat-search" type="search" placeholder="搜索标题和内容" value="'+_(chat.search)+'"><div id="chat-list-items">'+dd()+"</div>"
;e.showModal()}function pd(){const e=L("#chat-dialog")
;e.innerHTML='<h2>记录与聊天设置</h2><p class="fine">默认不发送当天记录。选中的材料会附在下一条消息上，之后在这段对话里继续发送。</p><label for="chat-date">带上某一天的记录</label><input id="chat-date" type="date" value="'+B()+'"><button type="button" class="btn" data-act="chatChooseDate">选择材料</button><label class="chat-toggle"><input type="checkbox" data-chat-hyps'+(Rs.chatHyps!==false?" checked":"")+'>让 Claude 看到我的假设清单</label><p class="fine">只发送编号和文字，不含证据。</p><button type="button" class="linkbtn" data-act="chatDialogClose">关闭</button>'
;e.showModal()}function fd(e=chat.doc?.id){const t=e===chat.doc?.id?chat.doc:S.meta["chat:"+e];if(!t)return;L("#chat-list").close();const n=L("#chat-dialog")
;n.innerHTML='<h2>给对话改个名字</h2><label for="chat-name">对话标题</label><input id="chat-name" maxlength="80" value="'+_(t.title)+'"><button type="button" class="btn" data-act="chatRenameSave" data-id="'+_(t.id)+'">保存</button><button type="button" class="linkbtn" data-act="chatDialogClose">取消</button>'
;n.showModal()}function md(){if(chat.input)Ul();if(chat.request){chat.request.stopped=true;chat.request.ctl.abort()}for(const e of["chat-list","chat-dialog"])if(L("#"+e).open)L("#"+e).close()
;const e=new URLSearchParams(location.hash.split("?")[1]||"");if(fe==="pred"&&te(e.get("date")))me=e.get("date")}function hd(){if(!chat.target)return;const e=chat.target;chat.target=null
;requestAnimationFrame(()=>{const t=e.type==="pred"?"data-pred-id":"data-hyp-id",n=Array.from(document.querySelectorAll("["+t+"]")).find(n=>n.getAttribute(t)===e.id);if(n){n.tabIndex=-1;n.focus({
preventScroll:true});n.scrollIntoView({block:"center"})}})}const yd={chatSend(){ad()},chatRetry(){ad("",true)},chatStop(){if(chat.request){chat.request.stopped=true;chat.request.ctl.abort()}},
chatAsk(e){ad(e.dataset.text)},chatLatest(){chat.follow=true;const e=L("#chat-feed");e.scrollTop=e.scrollHeight;L("#chat-latest").hidden=true},chatNew(){if(chat.request){re("先停止当前回复，再开新对话。");return}
chat.doc=Pl();chat.input="";chat.attachment=null;chat.error="";history.replaceState(null,"","#chat?id="+encodeURIComponent(chat.doc.id));render(true)},chatList:ud,chatListClose(){
const e=L("#chat-list");e.classList.add("closing");setTimeout(()=>{e.close();e.classList.remove("closing")},200)},chatOpen(e){L("#chat-list").close()
;location.hash="#chat?id="+encodeURIComponent(e.dataset.id)},chatRename(e){fd(e.dataset.id||chat.doc.id)},async chatRenameSave(e){const t=L("#chat-name").value.trim();if(!t)return
;const n=e.dataset.id===chat.doc?.id?chat.doc:Y(S.meta["chat:"+e.dataset.id]);if(!n)return;n.title=t;try{if(n.messages.length)await Wl(n);L("#chat-dialog").close();render(true)}catch{re("改名没有保存成功。")}
},chatDelete(e){const t=L("#chat-dialog");L("#chat-list").close()
;t.innerHTML='<h2>删除这次对话？</h2><p>已加入的假设、预测和证据会保留。</p><button type="button" class="btn" data-act="chatDeleteConfirm" data-id="'+_(e.dataset.id)+'">删除对话</button><button type="button" class="linkbtn" data-act="chatDialogClose">取消</button>'
;t.showModal()},async chatDeleteConfirm(e){const t=e.dataset.id,n="chat:"+t;if(!Cc||!Bd())return;if(chat.request?.doc.id===t||chat.queues.has(t)||[...chat.busy].some(e=>e.startsWith(t+":"))){
re("请等当前对话保存后再删除。");return}try{await Tr([["meta",n,undefined]],[],[[N,n]]);delete ve[n];Ct();for(const e of[chat.edits,chat.thoughts])for(const n of e.keys())if(n.startsWith(t+":"))e.delete(n)
;if(chat.doc?.id===t){chat.doc=null;chat.input="";chat.attachment=null}L("#chat-dialog").close();history.replaceState(null,"","#chat");render(true)}catch{re("删除没存成功。")}},chatOptions:pd,
chatDialogClose(){L("#chat-dialog").close()},chatChooseDate(){const e=L("#chat-date").value;if(!te(e))return;L("#chat-dialog").close();dl("chat",{date:e})},chatDetach(){chat.attachment=null;Ul()
;render(true)},chatEdit(e){const t=e.dataset.key;if(chat.busy.has(chat.doc.id+":"+t))return;chat.edits.set(chat.doc.id+":"+t,$l(t).text);render(true)},chatAdd(e){sd(e.dataset.key)},chatUndo(e){
id(e.dataset.key)},chatCardJump(e){const t=chat.doc.cards[e.dataset.key];if(t)rd(t.type,t.ref)},chatExisting(e){const t=$l(e.dataset.key),n=Yl(t);if(n)rd(t.type,t.type==="pred"?{id:n.id,date:t.date}:{
id:n.id})},chatSource(e){location.hash="#chat?id="+encodeURIComponent(e.dataset.chat)+"&msg="+e.dataset.msg}};document.addEventListener("input",e=>{if(e.target.id==="chat-input"){
chat.input=e.target.value;nd();Ul()}if(e.target.dataset.chatEdit)chat.edits.set(chat.doc.id+":"+e.target.dataset.chatEdit,e.target.value);if(e.target.id==="chat-search"){chat.search=e.target.value
;L("#chat-list-items").innerHTML=dd()}});document.addEventListener("change",e=>{if(e.target.hasAttribute("data-chat-hyps")){Rs.chatHyps=e.target.checked;fa()}})
;document.addEventListener("keydown",e=>{if(e.target.id==="chat-input"&&(e.ctrlKey||e.metaKey)&&e.key==="Enter"&&!e.isComposing){e.preventDefault();ad()}});document.addEventListener("toggle",e=>{
if(e.target.dataset.thought!==undefined){const t=+e.target.dataset.thought,n=chat.request?.index===t?chat.request:chat.thoughts.get(chat.doc.id+":"+t);if(n)n.open=e.target.open}},true)
;window.addEventListener("pagehide",()=>{if(chat.request){Ul(chat.request.doc,true);chat.request.stopped=true;chat.request.ctl.abort()}else if(chat.input)Ul()})
;const vd=e=>/^#(?:ai|chat)(?:$|\?)/.test(e);const gd=L("#claude-access"),wd=L("#claude-code"),bd=L("#claude-error");let kd=null;function xd(e){Cc=e
;document.documentElement.classList.toggle("journal-no-ai",!e)}function Sd(){if(!kd)return;const{controller:e,focus:t}=kd;kd=null;e.abort();L("#claude-wait").hidden=true;gd.close();wd.value=""
;bd.textContent="";t?.focus({preventScroll:true})}function Id(){if(!kd)return;const{source:e}=kd;Sd();history.replaceState(null,"",e)}function Ed(e){const t=location.hash;if(kd){const e=kd;Sd()
;if(t===e.source||!t&&e.source==="#home")return true}if(!vd(t))return false;const n=e?.oldURL?new URL(e.oldURL).hash||"#home":t;Dd(t,n);return true}function Dd(e,t){history.replaceState({claudeFrom:t
},"",e);const n=document.activeElement===document.body?L("#navOther"):document.activeElement;kd={dest:e,source:t,focus:n,controller:new AbortController,busy:false};void Od(kd)}async function Od(e,t){
if(e.busy)return;e.busy=true;bd.textContent="";const n=L("#claude-ok");n.disabled=true;wd.readOnly=true;if(!gd.open)L("#claude-wait").hidden=false;try{const a=await v(e.controller.signal,t)
;if(kd!==e||location.hash!==e.dest)return;if(!a&&t!==undefined)throw Error("unavailable");xd(a);if(a){Sd();history.replaceState(null,"",location.href);queueMicrotask(Gd);return}wd.hidden=false
;L("#claude-hint").textContent="输入邀请码，开启对话";n.textContent="确认"}catch(a){if(kd!==e)return;if(a.message==="secure_site_required"){wd.hidden=true
;L("#claude-hint").textContent="Claude 需要在 HTTPS 正式站打开。新标签页与当前页面的本地记录分开保存，原记录仍在这里。";n.textContent="打开正式站";return}const s={invalid_invite:"邀请码不正确，请重新输入",invite_unconfigured:"服务尚未配置邀请码，请联系管理员。",
rate_limited:"尝试过多，请在 15 分钟后重试。",no_session:"登录已失效，请到账号设置重新登录。",identity_changed:"当前账号已变化，请刷新页面。",accounts_unavailable:"授权服务暂不可用，请稍后再试。"}[a.message];bd.textContent=s||"暂时无法确认权限，请检查网络后重试。"
;if(t===undefined){wd.hidden=true;L("#claude-hint").textContent="未能确认使用权限";n.textContent="重试"}}finally{if(kd===e){L("#claude-wait").hidden=true;e.busy=false;n.disabled=false;wd.readOnly=false
;if(!gd.open)gd.showModal();if(wd.hidden)n.focus();else{wd.focus();wd.select()}}}}L("#claude-form").onsubmit=t=>{t.preventDefault();if(!kd||kd.busy)return;if(!e){
const e=kd.dest.startsWith("#ai")?"#ai":"#chat";window.open("https://zwgcb.cn/api/update"+e,"_blank","noopener,noreferrer");Id();return}if(!wd.hidden&&!wd.value.trim()){bd.textContent="请输入邀请码"
;wd.focus();return}void Od(kd,wd.hidden?undefined:wd.value.trim())};wd.oninput=()=>bd.textContent="";L("#claude-cancel").onclick=Id;gd.oncancel=e=>{e.preventDefault();Id()};Sr(gd,Id)
;window.addEventListener("keydown",e=>{if(e.key==="Escape"&&kd&&!gd.open)Id()});o.signal.addEventListener("abort",()=>{xd(false);Sd()
;for(const e of[ai.request,ai.hypRequest,chat.request])e?.ctl.abort();for(const e of document.querySelectorAll("dialog[open]"))e.close()});const Ad="checklist:v1";let jd=false,Cd=false
;window.addEventListener("storage",e=>{if(le==="local"&&e.key===h(T)||e.key===null)jd=true});function qd(e){if(le==="local"){if(jd)throw Error("另一个页面更新了记录，请刷新后再勾选。")
;if(Cd)throw Error("原记录暂时无法读取，已暂停保存。")}const t=[["meta",Ad,e]];if(e.completedTrip){t.push(["meta","tripHistory",{trips:[...S.meta.tripHistory?.trips||[],e.completedTrip]}]);delete e.completedTrip}
return Tr(t)}const Md=window.createChecklist?.({read:()=>S.meta[Ad],readPlanning:()=>S.meta.planning,write:qd,dayKey:B,esc:_,toast:re,openJournalDialog:Cr,jClose:jr,md:U,wdOf:K,ymd:H});const Td=(()=>{
const e=new WeakMap;let t=false;const n=(e,t)=>JSON.stringify(e)===JSON.stringify(t);const a=e=>{const t=$i(e);return t<240?t+1200:t-240};const s=e=>Gi(((e+240)%1440+1440)%1440)
;const i=(e,t)=>z(e,Math.floor((t+240)/1440));const r=(e,t)=>s(e)+"–"+s(t);const o=(e,t)=>e.a<t.b&&t.a<e.b;const c=(e,t)=>JSON.stringify([e,t]);const l=e=>e.label||kr(e.cat).name||"时序安排"
;const d=()=>S.meta.planning?.tasks||[];const u=()=>S.meta.reflows?.records||[];const p=(e,t)=>e.find(e=>e.id===t);const f=(e,t,n)=>{let a=e,s=0;for(const e of n.slice().sort((e,t)=>e.a-t.a)){
if(a>=t)break;if(e.a>a)s+=Math.min(e.a,t)-a;a=Math.max(a,e.b)}return s+Math.max(0,t-a)};const m=e=>[-1,0,1,2].map(t=>z(e,t))
;const h=e=>[...m(e).map(e=>["days",e,S.days[e]]),...["timer","planning","reflows",Ad,"tripHistory"].map(e=>["meta",e,S.meta[e]])]
;const y=(e,t)=>!!S.meta.timer&&(!!t&&t===S.meta.timer.taskId||!!S.meta.timer.planId&&(e?.id===S.meta.timer.planId||e?.parts?.some(e=>e.row.id===S.meta.timer.planId)))
;const v=e=>!!e&&e.flex===true&&(!e.parts||(!e.spanId||e.parts.length===2)&&e.parts.every(e=>e.row.flex===true));const g=e=>w(e,e?.taskId?p(d(),e.taskId):null);function w(e,t){if(!e)return false
;if(y(e,e.taskId)||!t||Wo(t))return true;if(t.cancelled)return!!e.src&&e.src!=="task"&&!v(e);return!v(e)}function b(e,t=B()){const n=new Date,s=F(n),i=a(s);const r=new Map(d().map(e=>[e.id,e]))
;const o=new Map;const u=m(t),p=[],h=[],g=new Set,b=[],k=[];const x=S.meta.planning||{};const I=e==="04:00"?1440:e?a(e):null;const E=[]
;if(e&&(!Number.isInteger(I)||I<=i||I>1440))E.push("请填写当前时刻之后、本记录日结束前的时间。");for(let e=0;e<u.length;e++){const t=u[e],a=(e-1)*1440-240;for(const e of S.days[t]?.tl||[]){
if(e.endISO&&Date.parse(e.endISO)<=+n)continue;const t=a+$i(e.start),s=a+$i(e.end);if(s>t)h.push({a:t,b:s,title:e.label||"已记录的实际时段"})}for(const e of Fo(t)){const n=Ko(t,e);const a=c(n.date,n.id)
;if(g.has(a))continue;g.add(a);const s=n.parts[0],i=n.parts.at(-1);if(!u.includes(s.date))continue;const d=(u.indexOf(s.date)-1)*1440-240+$i(s.row.start),f=d+n.minutes
;if(!Number.isInteger(d)||!Number.isInteger(f)||f<=d)continue;const m=r.get(n.taskId);const h=m&&Wo(m)?m.title:n.label||m?.title||l(n);if(n.taskId)o.set(n.taskId,(o.get(n.taskId)||0)+1);p.push({a:d,
b:f,slot:n,task:m,title:h,occupied:w(n,m),date:s.date,endDate:i.row.end==="24:00"?z(i.date,1):i.date})}}p.sort((e,t)=>e.a-t.a);const D=[],O=p.filter(e=>e.occupied);function j(e,n){
const a=n?.slot,s=e?.id||"";const r=s||"slot:"+a.id;const c=n?.title||e.title;const l={id:r,title:c,taskId:s,label:a?.label||"",date:n?.date||t,endDate:n?.endDate||t,start:a?.start||"",end:a?.end||"",
minutes:a?.minutes||0,primary:!!s&&x.primary?.[t]===s};const d=!!a&&!v(a);const u=y(a,s);const p=e&&!Wo(e)||u||d||a&&(n.a<0||n.a>=1440||n.b>1440||a.taskId&&!e)||e&&(e.day!==t||o.get(s)>1);if(p){
if(n&&n.b>i&&n.a<1440){const e=u?"计时中":d?"固定安排":"保留原安排";k.push({...l,flex:false,why:e,active:n.a<=i})}return}const f={...l,flex:true,why:a?"":"尚无时长"};D.push({task:e,x:n,row:f});b.push(f)}
for(const e of O){if(e.a>=1440||e.b<=0)continue;j(e.task,e)}for(const e of d()){if(e.day!==t||!Wo(e)||o.has(e.id))continue;j(e,null)}b.sort((e,t)=>Number(t.primary)-Number(e.primary))
;const C=k[0]||null,q=C?C.active?0:Math.max(0,a(C.start)-i):null;const M=e&&!E.length?f(i,I,[...O,...h]):null;return{day:t,at:i,spans:p,occupied:O,actual:h,choices:D,cutoff:I,output:{day:t,now:s,
next:C,gap:q,available:M,fixed:k,tasks:b,errors:E}}}const k=(e="")=>b(e).output;function x(e,t,n,a=false){const s=Math.max(t.a,n.a),o=Math.min(t.b,n.b),c=i(e,s)
;const l=c===e?"":c.slice(5,7)+"月"+c.slice(8)+"日 ";return"「"+t.title+"」与「"+n.title+"」在 "+l+r(s,o)+" 重叠 "+(o-s)+" 分钟。"+(a?"请先调整其中一个时段。":"请返回修改时间，或保留其中一项的原安排。")}function I(e,t,n,s){if(!t)return[]
;const i=m(n).map(e=>["days",e,S.days[e]]);const r=b("",n),c=a(t.start);const l={title:e.title,a:c,b:c+t.minutes};if(s&&e.done&&w(t,e))return i;for(const a of r.occupied){
if(a.slot.id===t.id&&a.date===t.date){
if(s&&e.cancelled&&(a.slot.taskId&&a.slot.taskId!==e.id||a.slot.start!==t.start||a.slot.end!==t.end||a.slot.label!==t.label))throw Error("「"+e.title+"」原先关联的时段已修改，请先核对时序。");continue}
if(o(l,a))throw Error(x(n,l,a,true))}if(!s)for(const e of r.actual){if(o(l,e))throw Error(x(n,l,e,true))}return i}function E(e,t){return e.day===t?[]:I(e,Yo(e),t,false)}function D(e){
if(!e.done&&!e.cancelled)return[];return I(e,e.cancelled?e.savedSlot:Yo(e),e.day,true)}function O(e,t,n,a){for(const t of a.slice().sort((e,t)=>e.a-t.a)){if(t.b<=e)continue;if(e+n<=t.a)break;e=t.b}
return e+n<=t?e:null}function j(e,t){const{output:n,at:i,choices:c,cutoff:l,occupied:d,actual:u}=e;const{errors:p}=n;const f=[];for(const e of Object.keys(t)){
if(t[e]?.mode!=="keep"&&!c.some(t=>t.row.id===e))p.push("有任务或安排已经变化，请重新选择。")}for(const e of c){const{x:n,row:s}=e,o=t[s.id]||{},c=o.mode||"keep";const d=n?r(n.a,n.b):"未定时间";const u={id:s.id,
taskId:s.taskId,title:s.title,before:d,after:d,mode:c,reason:"",changed:false,outcome:n?"kept":"unscheduled",beforeLabel:s.label,label:s.label||s.title,oldMinutes:s.minutes,minutes:s.minutes}
;const m={...e,out:u,mode:c};const h=e=>{u.reason=e;u.outcome="failed";m.failed=true;p.push("「"+s.title+"」"+e)};f.push(m);if(c==="keep")continue;if(c==="hold"){if(n){u.after="暂时搁置";u.changed=true
;u.minutes=0;u.outcome="held"}else u.reason="原本就没有安排时段。";continue}if(c==="tomorrow"){if(n)m.to={a:n.a+1440,b:n.b+1440};u.after=n?"明天 "+d:"明天 · 未定时间";u.changed=true;u.outcome="tomorrow";continue}
if(c!=="fit"){h("请重新选择调整方式。");continue}const y=Number(o.minutes??s.minutes);if(!Number.isInteger(y)||y<1||y>1440){h("请填写这次想投入的分钟数。");continue}const v=String(o.label||"").trim();if(v.length>160){
h("请把行动说明缩短至 160 字以内。");continue}m.name=v||s.label||s.title;m.n=y;u.requestedMinutes=y;if(o.start){const e=a(o.start);if(!Number.isInteger(e)||e<i||o.start==="24:00"){h("开始时间已过，请换一个起点。");continue}
if(e+y>(l??1440)){h("超出了可安排的时间范围。");continue}m.to={a:e,b:e+y}}else if(!l){if(n&&n.a>=i&&y<=s.minutes)m.to={a:n.a,b:n.a+y};else h("请指定开始时间，或先设定最晚结束时间。")}else m.auto=true}
const m=f.filter(e=>e.auto).sort((e,t)=>Number(t.row.primary)-Number(e.row.primary));const h=f.filter(e=>!e.auto&&e.to);let y;for(let e=0;e<=m.length;e++){
const e=new Set(f.filter(e=>!e.failed&&e.mode!=="keep").map(e=>e.x));y=[...u,...d.filter(t=>!e.has(t))];const t=[...y,...h.map(e=>e.to)];let n=false;for(const e of m){if(e.failed)continue
;const a=O(i,l,e.n,t);if(a===null){e.failed=true;e.to=null;e.out.outcome="failed";e.out.reason="没有足够的连续空档来安排 "+e.n+" 分钟，"+(e.x?"仍按 "+e.out.before+" 进行。":"仍未安排时间。");if(e.x){n=true;break}continue}e.to={
a:a,b:a+e.n};t.push(e.to)}if(!n)break}const v=f.filter(e=>e.to).map(e=>({...e.to,title:e.row.title,move:e,relocated:!e.x||e.to.a!==e.x.a||e.to.b!==e.x.b}));const g=[];const w=(t,n)=>{if(!o(t,n))return
;const a=x(e.day,t,n);p.push(a);g.push({first:t.title,second:n.title,start:s(Math.max(t.a,n.a)),end:s(Math.min(t.b,n.b)),minutes:Math.min(t.b,n.b)-Math.max(t.a,n.a)});for(const e of[t,n]){
if(!e.relocated)continue;const{move:t}=e;t.failed=true;Object.assign(t.out,{outcome:"failed",reason:"时间冲突，请返回修改。",changed:false,after:t.out.before})}};for(let e=0;e<v.length;e++){const t=v[e]
;if(t.relocated)for(const e of y)w(t,e);for(let n=0;n<e;n++){if(t.relocated||v[n].relocated)w(v[n],t)}}for(const e of f){if(e.mode!=="fit"||!e.to||e.failed)continue;const{out:t,to:n,x:a}=e
;t.after=r(n.a,n.b);t.minutes=e.n;t.label=e.name;t.changed=!a||a.a!==n.a||a.b!==n.b||e.name!==(e.row.label||e.row.title);if(t.changed)t.outcome="adjusted"}const b=f.map(e=>e.out);return{moves:f,
result:{...n,rows:b,collisions:g,changed:b.filter(e=>e.changed).length}}}function C(t={}){const n=b(t.until||"");const{moves:a,result:s}=j(n,t.edits||{});e.set(s,{ctx:n,moves:a,options:Y(t),
snapshot:JSON.stringify(h(n.day)),review:JSON.stringify(s)});return s}function q(t,i){const{ctx:r,options:o}=i;const c=new Date,l=a(F(c));if(B(c)!==r.day)throw Error("已经切换记录日，请返回重新选择。")
;if(JSON.stringify(h(r.day))!==i.snapshot)throw Error("相关任务、计时或日程已经变化，请返回核对后再预览。");let d=C(o);if(!d.errors.length&&n(d.rows,t.rows))return
;const u=i.moves.filter(e=>e.mode==="fit"&&e.out.changed&&e.to&&e.to.a<l);const f=Y(o);const m=u.filter(e=>!!f.edits[e.row.id].start);if(m.length&&r.cutoff>l){
for(const e of m)f.edits[e.row.id].start="";d=C(f);for(const t of m){const n=e.get(d).moves.find(e=>e.row.id===t.row.id);if(n?.to)f.edits[t.row.id].start=s(n.to.a)}d=C(f)}
const y=u[0]||i.moves.find(e=>!n(e.out,p(d.rows,e.row.id)));const v=y&&e.get(d).moves.find(e=>e.row.id===y.row.id);let g;if(u.length){
g="「"+y.row.title+"」原定 "+s(y.to.a)+" 开始，时间已过。"+(v?.to?"现在可以从 "+s(v.to.a)+" 开始，请核对后再确认。":"请返回调整开始时间或时长。")}else{g=d.errors[0]||(y?"「"+y.row.title+"」的可用时间已变化，请核对新安排。":"可用时间已变化，请重新预览。")}e.delete(t)
;throw Object.assign(Error(g),{preview:d,options:f})}function M(e,t){if(!e.to)return[];const n=e.x?.slot.parts||[],a=n[0]?.row;const r=e.to.a,o=e.to.b,c=i(t,r);const l=i(t,o-1)!==c
;const d=l?a?.spanId||V():null;const u=(t,s,i)=>{const r=n[t]?.row||a;const o={...r||{cat:zo(),src:"task",flex:true,taskId:e.task.id,label:e.task.title},id:n[t]?.row?.id||V(),start:s,end:i}
;if(d)o.spanId=d;else delete o.spanId;if(e.name&&e.name!==(e.row.label||e.row.title)){o.label=e.name;o.editedLabel=true}return o};const p=l||s(o)==="00:00"?"24:00":s(o);const f=[{date:c,
row:u(0,s(r),p)}];if(l)f.push({date:z(c,1),row:u(1,"00:00",s(o))});return f}const T=()=>{const e=new Set;return u().slice().reverse().map(t=>{const n=!t.undoneAt&&!e.has(t.day)
;if(!t.undoneAt)e.add(t.day);return{...Y(t),canUndo:n}})};function N(){if(jd||Cd)throw Error("浏览器里的记录已变化，请先刷新。");if(t)throw Error("正在保存，请稍候。")}async function L(e,n){t=true;try{await Tr(e,h(n))
}finally{t=false}}function _(e,t){return Object.fromEntries(t.map(t=>[t,e.primary?.[t]||""]))}function R(e,t){if(!e.primary)e.primary={};for(const n of t){
const t=e.tasks.filter(e=>e.day===n&&!e.done&&!e.cancelled);const a=p(t,e.primary[n])||t[0];if(a)e.primary[n]=a.id;else delete e.primary[n]}}function H(e,t,n,a){return{
tasks:e.filter(e=>!!e.task).map(e=>Y(p(t.tasks,e.task.id))),primary:_(t,a),parts:e.flatMap(e=>e.parts.map(e=>({...Y(e),index:n(e.date).findIndex(t=>t.id===e.row.id)}))),
hadPlan:a.map(e=>[e,Array.isArray(S.days[e]?.plan)])}}function P(){const e=new Map;function t(t){if(!e.has(t)){const n=G(t);n.plan=n.plan||[];e.set(t,n)}return e.get(t)}return{remove({date:e,row:n}){
const a=t(e);a.plan=a.plan.filter(e=>e.id!==n.id)},insert({date:e,row:n,index:a}){const s=t(e);if(s.plan.some(e=>e.id===n.id))throw Error("有安排已改变，请刷新核对。");s.plan.splice(a??s.plan.length,0,Y(n))},
rows(t){return e.get(t)?.plan||Fo(t)},batch(t=[]){const n=new Map(t);return[...e].map(([e,t])=>{if(n.get(e)===false&&!t.plan.length)delete t.plan;return["days",e,t]})}}}
const J=e=>(e.outing?.route||[]).map(e=>[e.id,e.scene]);const U=e=>[e.name,[...e.owners].sort(),e.sources.map(e=>[e.taskId,e.day,e.placeId]).sort()];function W(e,t,n){
const a=new Set((t.requirements||[]).filter(e=>n.has(e.taskId)).map(e=>e.id));const s=t.checked.filter(e=>a.has(e)),i=t.skipped.filter(e=>a.has(e))
;const r=(t.outing?.decisions||[]).filter(e=>a.has(e.id));const o=e.inventory(t).all,c=[];for(const n of new Set([...r.map(e=>e.id),...s,...i])){const a=o.get(n),s=e.decision(t,n);if(a)c.push({id:n,
basis:U(a),...s?{mode:s.mode,scene:s.scene}:{}})}return{scene:t.scene,tripCount:S.meta.tripHistory?.trips?.length||0,checked:s,skipped:i,route:J(t),items:c}}function K(e,t,a,s){const i=s.marks
;if(!i||t.trip||B()!==s.day||t.scene!==i.scene||(S.meta.tripHistory?.trips?.length||0)!==i.tripCount||!n(i.route||[],J(t)))return a;const r=new Set(e.items(t).map(e=>e.id))
;const o=e.inventory(a).all,c=new Set;for(const s of i.items||[]){const{id:i,basis:r,mode:l,scene:d}=s,u=o.get(i)
;if(!u||!n(r,U(u))||e.decision(t,i)||t.checked.includes(i)||t.skipped.includes(i))continue;if(l){a=e.update(a,"decision",{id:i,mode:l,scene:d});if(e.decision(a,i)?.mode!==l)continue}c.add(i)}
const l=new Set(e.items(a).map(e=>e.id));for(const e of["checked","skipped"]){
for(const t of i[e])if((!i.items||c.has(t))&&!r.has(t)&&l.has(t)&&!a.checked.includes(t)&&!a.skipped.includes(t))a[e].push(t)}return a}function $(e,t,a,s=false){const i=Md.model,r=i.current()
;const o=(r.requirements||[]).filter(e=>t.has(e.taskId)&&e.used);if(!s){a.used=Y(o);if(!r.trip)a.marks=W(i,r,t)}else if(a.used?.length){r.requirements=[...r.requirements||[],...Y(a.used)]}
let c=i.syncPlans(r,Y(e.tasks));if(s)c=K(i,r,c,a);if(!n(c.trip?.bag,r.trip?.bag))throw Error("随身物品有变化，请重新核对。");return["meta",Ad,c]}async function X(t){N();const n=e.get(t)
;if(!n||n.review!==JSON.stringify(t))throw Error("请重新预览后再确认。");const{moves:a,ctx:s}=n,i=s.day;if(t.errors.length)throw Error(t.errors[0]);if(!t.changed)throw Error("还没有需要更改的安排。");q(t,n)
;const r=new Date;const o=a.filter(e=>e.out.changed),c=z(i,1);const l=[i,c,z(i,2)];const p=Y(S.meta.planning||{tasks:[]}),f=P();const m=o.map(e=>({...e,parts:e.x?.slot?.parts||[]}))
;const h=H(m,p,Fo,l);h.neighbours=h.parts.flatMap(e=>Fo(e.date).filter(t=>t.id!==e.row.id&&or(t,e.row)).map(t=>({date:e.date,row:Y(t)})));const y={id:V(),day:i,at:r.toISOString(),rows:Y(t.rows),
fixed:Y(t.fixed),before:h};const v=new Set(o.filter(e=>e.mode==="tomorrow"&&e.task).map(e=>e.task.id));for(const e of h.parts)f.remove(e);const g=o.map(e=>({...e,parts:M(e,i)}))
;for(const e of g)for(const t of e.parts)f.insert(t);const w=f.batch();if(v.size){for(const e of p.tasks){if(!v.has(e.id))continue;(p.moves??=[]).push({id:e.id,title:e.title,from:i,to:c,
at:r.getTime(),adjustmentId:y.id});e.day=c;if(p.home?.selected===e.id){y.selected=Y(p.home);delete p.home.selected}}R(p,[i,c]);w.push(["meta","planning",p],$(p,v,y))}y.after=H(g,p,f.rows,l)
;delete y.after.hadPlan;const b={...S.meta.reflows,records:u().slice(),original:{...S.meta.reflows?.original}};if(!b.original[i]){b.original[i]={at:y.at,
parts:s.spans.filter(e=>e.a<1440&&e.b>0).flatMap(e=>Y(e.slot.parts)),tasks:Y(d().filter(e=>e.day===i))}}b.records.push(y);w.push(["meta","reflows",b]);await L(w,i);e.delete(t);return Y(y)}
async function Q(e){N();const t=u(),a=t.findIndex(t=>t.id===e),s=t[a];if(!s||s.undoneAt||t.some((e,t)=>t>a&&e.day===s.day&&!e.undoneAt))throw Error("请先撤销这一天最近的一次调整。");const i={...S.meta.reflows,
records:t.slice()},r={...s},{before:o,after:l,day:d}=r;i.records[a]=r;const f=()=>{throw Error("相关任务或时段已修改，已保留新的内容，不能直接撤销。")};const h=new Set(l.tasks.map(e=>e.id))
;const y=new Set([...l.parts,...o.parts].map(e=>e.row.id));const v=S.meta.timer;if(v&&(h.has(v.taskId)||y.has(v.planId)))throw Error("相关任务还在计时，请先停止计时。");const w=Y(S.meta.planning||{tasks:[]})
;for(const e of l.tasks)if(!n(e,p(w.tasks,e.id)))f();const b=new Map(l.parts.map(e=>[c(e.date,e.row.id),e.row]));for(const e of m(d)){for(const t of Fo(e)){if(!y.has(t.id)&&!h.has(t.taskId))continue
;const a=c(e,t.id);if(!n(t,b.get(a)))f();b.delete(a)}}if(b.size)f();const k=P();for(const e of l.parts)k.remove(e);for(const e of o.parts){for(const t of k.rows(e.date)){
if(g(t)&&or(e.row,t)&&!(o.neighbours||[]).some(a=>a.date===e.date&&n(t,a.row)))f()}}for(const e of o.parts.slice().sort((e,t)=>e.index-t.index))k.insert(e);const x=k.batch(o.hadPlan),I=new Set
;for(const e of o.tasks){const t=p(w.tasks,e.id);if(t.day===e.day)continue;I.add(e.id);t.day=e.day}if(I.size){w.moves=(w.moves||[]).filter(t=>t.adjustmentId!==e);for(const e of[d,z(d,1)]){
if(l.primary[e]===o.primary[e])continue;if((w.primary[e]||"")!==l.primary[e])f();if(o.primary[e])w.primary[e]=o.primary[e];else delete w.primary[e]}
if(r.selected&&w.home?.key===r.selected.key&&!w.home.selected)w.home.selected=r.selected.selected;x.push(["meta","planning",w],$(w,I,r,true))}r.undoneAt=(new Date).toISOString()
;x.push(["meta","reflows",i]);await L(x,d);return Y(r)}return{info:k,preview:C,apply:X,undo:Q,history:T,occupies:g,checkMove:E,checkRestore:D}})();const Nd=(()=>{const e="stream20-plan-drafts",t={
day:B(),part:"daily",edit:null,busy:false,mini:"",stopped:"",lastDay:B()};const n=(()=>{try{return JSON.parse(lt.getItem(e))||{}}catch{return{}}})()
;document.addEventListener("stream20:loaded",()=>Object.assign(n,De.inputs[e]||{}));const a=()=>{try{lt.setItem(e,JSON.stringify(n))}catch{re("草稿仅在本页保留，请及时保存。")}};const s=(e,t)=>e.find(e=>e.id===t)
;const i=()=>({version:1,tasks:[],primary:{},directions:[],focuses:[],moves:[],...S.meta.planning});const r=()=>Md.model;const o=(e,t=i())=>t.tasks.filter(t=>t.day===e);const c=Wo
;const l=(e,t)=>s(o(e,t).filter(c),t.primary[e])||o(e,t).find(c);const d=e=>e===B()?"今天":e===z(B(),1)?"明天":e===z(B(),-1)?"昨天":U(e);const u=(e,t)=>t.placeId?r().place(e,t.placeId):null
;const p=(e,t)=>t.placeId&&!r().enabled(e.places).some(e=>e.id===t.placeId);const f=(e,t)=>(u(e,t)?.name||t.placeName||"原地点")+(u(e,t)?"已停用":"已删除")
;const m=(e,t)=>[e.when,u(t,e)?.name||e.placeName].filter(Boolean).map(_).join(" · ")
;const h=e=>'<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="'+e+'"/></svg>'
;const y=h("M4 12h16M12 4v16"),v=h("m9 6 6 6-6 6"),g=h("m6 9 6 6 6-6"),w=h("m4 12 5 5 11-11");const b=(e,t,n="",a="")=>'<button type="button" data-do="'+e+'" class="'+n+'" '+a+">"+t+"</button>"
;const k=e=>'<button type="submit" class="leaf-primary">'+e+"</button>";const x=(e,t,n)=>'<option value="'+_(e)+'"'+(e===n?" selected":"")+">"+_(t)+"</option>"
;const I=(e,t)=>'<section class="leaf" data-day="'+_(e)+'">'+t+"</section>";const E=(e,t)=>'<div class="leaf-head"><h1>'+e+"</h1>"+t+"</div>"
;const D=(e,t,n,a="",s=200)=>"<label>"+t+'<input name="'+e+'" maxlength="'+s+'" autocomplete="off" placeholder="'+_(n)+'" value="'+_(a)+'"></label>';const O=e=>'<p class="leaf-note">'+e+"</p>"
;const j=(e,t,n,a)=>"<label>"+t+'<textarea maxlength="480" rows="2" name="'+e+'" placeholder="'+_(n)+'">'+_(a)+"</textarea></label>";function C(){if(jd||Cd)throw Error("记录已变动或无法读取。请先刷新，草稿会保留。")}
async function q(e,t=[],n=true,a=[],s=[]){C();const i=[["meta","planning",e],...t];if(n)i.push(["meta",Ad,r().syncPlans(r().current(),e.tasks)]);await Tr(i,a,s)}function M(e){
return[B(),e.trip?.id||"room",e.scene,e.trip?.stop||0].join("/")}const T=()=>t.part==="week"?"week:"+t.day:t.day;const N=()=>n[T()];const R=()=>t.edit||N()?.id||"";function P(e){t.day=e;t.part="daily"
;t.edit=null;render(true)}function W(e){const t=Object.fromEntries(new FormData(e));if(e.id==="plan-form"){n[e.dataset.day]={id:e.dataset.edit,fields:t,
details:!e.querySelector(".leaf-details").hidden,timing:!e.querySelector(".leaf-timing").hidden}}else{const a="week:"+e.dataset.day;n[a]={...n[a],[e.id]:t}}a()}function $(e){return o(e).length>0}
function G(e,t,n){const a=s(t.tasks,n),i=N()?.id===n?N():null,o=r().current();const c=a&&Yo(a);const u={title:"",...a,items:a?r().itemText(o,a):"",slot:c?.id||"",start:c?.start||"",end:c?.end||"",
cat:c?.cat||zo(),flex:c?.flex===true?"flex":"fixed",...i?.fields};const m=Vo(e,n),h=!!(i?.details||!i&&a&&(a.first||a.criteria||a.items?.length||a.placeId||a.mini||a.when||a.focusId))
;const y=!!(i?.timing||!i&&c);const w=r().enabled(o.places);const I=p(o,u);const E=t.focuses.filter(t=>t.week===J(e)||t.id===u.focusId);const C=a?"编辑这件事":!l(e,t)?d(e)+"，你最想完成什么？":"还想做些什么？"
;const q=c?"时序 · "+c.start+" – "+c.end:"安排具体时间"
;return'<form id="plan-form" data-day="'+e+'" data-edit="'+_(n)+'">'+'<div class="leaf-scroll"><h2 class="leaf-question">'+C+"</h2>"+'<textarea name="title" aria-label="计划内容" required rows="2" maxlength="240" enterkeyhint="done" placeholder="写下一件想完成的事">'+_(u.title)+"</textarea>"+(u.focusId?O("本周重点　"+_(s(t.focuses,u.focusId)?.title)):"")+b("details","第一步、地点与准备"+g,"leaf-fold",'aria-expanded="'+h+'"')+'<div class="leaf-details" '+(h?"":"hidden")+">"+j("first","坐下来，第一步做什么？","从一个看得见的动作开始",u.first)+j("mini","只有 10 分钟时","先做哪一小部分？",u.mini)+j("criteria","怎样才算完成？","写下你想看到的结果",u.criteria)+D("when","准备什么时候开始？","比如，午饭后",u.when)+'<label>在哪里做？<select name="placeId">'+x("",I?"不限定地点（当天各处）":"不限定地点",u.placeId)+w.map(e=>x(e.id,e.name,u.placeId)).join("")+(I?x(u.placeId,f(o,u)+" · 暂不关联",u.placeId):"")+"</select></label>"+(I?'<p class="leaf-missing" id="location-note">保留原地点时，物品不会加入出门清单。选好新地点后点「保存计划」。</p>':"")+D("items","需要带上什么？","用顿号分开，加入对应的出门清单",u.items,480)+(E.length?'<label>关联本周重点<select name="focusId">'+x("","独立安排",u.focusId)+E.map(e=>x(e.id,e.title,u.focusId)).join("")+"</select></label>":"")+"</div>"+b("timing",q+g,"leaf-fold",'aria-expanded="'+y+'"')+'<div class="leaf-timing" '+(y?"":"hidden")+">"+'<label>关联已有时序<select name="slot">'+x("","自行填写",u.slot)+m.map(e=>x(e.id,U(e.date)+" "+e.start+"–"+e.end+" "+e.label,u.slot)).join("")+"</select></label>"+'<div class="leaf-pair"><label>开始'+Er('name="start"',"开始时间",u.start,true)+"</label><label>结束"+Er('name="end"',"结束时间",u.end,true)+"</label></div>"+'<div class="leaf-pair"><label>时序分类<select name="cat">'+Lr(u.cat)+"</select></label>"+'<label>重新安排时<select name="flex">'+x("fixed","固定安排",u.flex)+x("flex","可以调整",u.flex)+"</select></label></div>"+O("结束早于开始时跨午夜。凌晨 4 点前开始的安排记在次日凌晨。")+b("unslot","清除时间关联","leaf-plain")+"</div>"+'<p class="leaf-error" role="alert"></p></div>'+'<div class="leaf-foot">'+(n==="new"&&!$(e)?b("week","本周重点"+v):b("discard","取消编辑"))+k("保存计划")+"</div></form>"
}function X(e,t){const n=i(),a=s(n.focuses,e.focusId),o=s(n.directions,a?.directionId);const c=Yo(e),l=Go(e),d=r().itemText(t,e)
;const u=[m(e,t),c?'<a href="#tl?date='+_(c.date)+'">'+_(c.start)+" – "+_(c.end)+"</a>":"",l.elapsedMs?"已投入 "+Xo(l):"",l.running?"计时中":""].filter(Boolean)
;return(u.length?O(u.join("　")):"")+(d?O("带上　"+_(d)):"")+(a?b("week","本周 · "+_(a.title)+v,"leaf-trace",'data-focus="'+_(a.id)+'" title="'+_(o?.title)+'"'):"")}function Q(e,t,n,a,s){
const i=!c(e),r=uc.resolve(e);const o=!i&&p(s,e);const l=o?'<p class="leaf-missing">'+_(f(s,e))+(e.items?.length?"，物品暂未加入出门清单。":"。")+"</p>"+b("relink","重新选择地点"+v,"leaf-direct"):""
;const d=i?e.cancelled?b("restore","恢复计划"):b("done","撤销完成"):(t?"":b("main","设为最重要"))+b("done","标记完成")+(e.day<=B()?b("move","移到明天"):"")+(e.day!==B()?b("toToday","移到今天"):"")+(n>0?b("up","上移"):"")+(n<a-1?b("down","下移"):"")+b("cancelTask","取消计划")
;return'<article data-task="'+_(e.id)+'" class="leaf-task '+(t?"prime":"")+'">'+(t?'<div class="leaf-kicker">最重要的一件事</div>':"")+'<div class="leaf-title">'+b("edit",_(e.title),"leaf-name")+(t?'<span class="leaf-edit" aria-hidden="true">编辑</span>':"")+"</div>"+(c(e)&&sc(e.id)?ae.inPlan(e):t&&r.step!==e.title?'<div class="leaf-first"><small>'+(r.source==="first"?"第一步":r.source==="running"?"正在做":"这次先做")+"</small>"+_(r.step)+"</div>":"")+(t||i||o?X(e,s):"")+l+'<div class="leaf-tools">'+(t&&e.day===B()?b("focus","去行动"+v,"leaf-direct"):"")+(i?d:b("done","完成")+'<details class="leaf-ops"><summary>更多操作'+g+"</summary><div>"+d.replace(b("done","标记完成"),"")+"</div></details>")+"</div></article>"
}function Z(e,t){const a=o(e,t),i=l(e,t),u=a.filter(e=>c(e)&&e!==i);const p=a.filter(e=>!c(e)),f=t.moves.filter(t=>t.from===e);const m=R()||(!a.length?"new":"");const h=m==="new"||s(a,m)
;const w=(t,a)=>b(a,d(t)+(t!==e&&n[t]?.fields?.title?'<span class="draft-dot" aria-label="有草稿"></span>':""),"",'aria-pressed="'+(e===t)+'"')
;const k='<button type="button" class="leaf-date" aria-label="选择计划日期" aria-haspopup="dialog" data-schedule="date" id="plan-date" value="'+e+'">'+U(e)+" · "+K(e)+g+"</button>"
;const x=E(k,'<div class="leaf-tabs">'+w(B(),"today")+w(z(B(),1),"tomorrow")+"</div>")
;const D=f.length?'<details class="leaf-moved"><summary>已改期 · '+f.length+" 件"+g+"</summary>"+f.map(e=>O(_(e.title)+" → "+U(e.to))).join("")+"</details>":""
;if(h)return I(e,x+G(e,t,m).replace('<p class="leaf-error"',(a.length?"":D)+'<p class="leaf-error"'));const j=r().current()
;return I(e,x+'<div class="leaf-scroll">'+(i?Q(i,true,0,1,j):'<h2 class="leaf-question">'+d(e)+"的安排</h2>")+(u.length?"<h3>其他事情</h3>"+u.map((e,t)=>Q(e,false,t,u.length,j)).join(""):"")+(p.length?"<h3>已完成与已取消</h3>"+p.map(e=>Q(e,false,0,0,j)).join(""):"")+D+"</div>"+'<div class="leaf-foot">'+b("week","本周重点"+v)+b("new",y+"再写一件","leaf-primary")+"</div>")
}function ee(e,n){const a=N(),i=J(e),r=n.directions.filter(e=>!e.paused),o=s(n.directions,t.dir);const c=a?.["direction-form"]||o||{},l=a?.["focus-form"]||{};const u=E("本周重点",b("daily","返回"+d(e)+v))
;const p=U(i)+" — "+U(z(i,6));const f=n.focuses.filter(e=>e.week===i||e.id===t.trace);return I(e,u+'<div class="leaf-scroll leaf-week">'+O(p)+f.map(t=>{
const a=n.tasks.filter(e=>e.focusId===t.id),i=s(n.directions,t.directionId)
;return'<article data-week="'+_(t.id)+'">'+(i?O("方向　"+_(i.title)+(i.paused?" · 已暂停":"")):"")+"<h2>"+_(t.title)+"</h2>"+a.map(e=>O(U(e.day)+"　"+_(e.title)+(e.done?"　已完成":e.cancelled?"　已取消":""))).join("")+b("derive","写成"+d(e)+"的行动"+v,"leaf-direct")+"</article>"
}).join("")+'<form id="focus-form" data-day="'+e+'">'+D("title","这周希望推进什么？","写下一件具体的事",l.title)+(r.length?'<label>长期方向<select name="directionId">'+r.map(e=>x(e.id,e.title,l.directionId)).join("")+x("","暂不关联",l.directionId)+"</select></label>":"")+k("保存重点")+"</form><h3>长期方向</h3>"+n.directions.map(e=>'<article data-direction="'+_(e.id)+'">'+_(e.title)+(e.paused?"（已暂停）":"")+'<div class="leaf-tools">'+b("dirEdit","修改")+b("pause",e.paused?"恢复方向":"暂停方向")+"</div></article>").join("")+'<form id="direction-form" data-day="'+e+'">'+D("title",o?"修改长期方向":"未来想往哪里走？","可选，随时可以调整",c.title)+'<input type="hidden" name="directionKey" value="'+_(c.directionKey||c.id)+'">'+k(o?"保存修改":"添加方向")+"</form></div>")
}function ne(){const e=i();return t.part==="week"?ee(t.day,e):Z(t.day,e)}const ae=(()=>{const e="stream20-interrupt-draft",n="stream20-quick-draft",a="stream20-flow-draft";let l="",d="";const u=()=>{
const e=S.meta.reflows?.records?.at(-1);return[e?.id,e?.undoneAt].join("/")};function p(){try{if(D.flow){l||=V();const e=JSON.stringify({...D.flow,owner:l,revision:u()});lt.setItem(a,e)}else{
if(m(a)?.owner===l)lt.removeItem(a);l="";d=""}}catch{re("浏览器无法保存日程草稿，请在关闭前核对。")}}function f(){d="";try{const e=m(a);if(e?.day===B()&&e.edits&&typeof e.edits==="object"){l=e.owner||V()
;if(e.revision===u()){const t=new Map(Td.info().tasks.map(e=>[e.id,e]));const n=Object.entries(e.edits).filter(([e,n])=>{const a=t.get(e);return a&&n.original===JSON.stringify([a.title,a.start,a.end])
});d=n.length<Object.keys(e.edits).length?"有事项已变动，只恢复了仍匹配的输入。请重新核对。":"已找回上次的输入，请重新预览。";return{day:e.day,until:e.until,edits:Object.fromEntries(n)}}d="上次预览后日程已经更新。请按当前安排重新选择。"}}catch{
d="上次的日程草稿未能读取。原计划未受影响。"}return{day:B(),until:"",edits:{}}}const m=e=>{try{return JSON.parse(lt.getItem(e)||"null")}catch{return null}};function y(e,t){try{
t?lt.setItem(e,JSON.stringify(t)):lt.removeItem(e)}catch{re("浏览器不能保存草稿，请先保存再关闭。")}}const w=h("M3 11a9 9 0 1 1 3.1 7.6M3 4v7h7");const k=h("M4 12h16m-6-6 6 6-6 6");const I=h("m15 5-7 7 7 7")
;const E=m(e);const D={panel:E?.taskId?"pause":"",pause:E,minutes:null,quick:m(n)||{},current:null,place:null,custom:false,summary:false,flow:null,preview:null,editStep:false,autofocus:false}
;document.addEventListener("stream20:loaded",()=>{D.pause=m(e);D.panel=D.pause?.taskId?"pause":"";D.quick=m(n)||{}});const j=()=>s(i().tasks,D.pause?.taskId)
;const T=()=>fe==="home"&&document.body.dataset.space!=="nature";const N=(e,t,n="",a="")=>b(e,t,n,a);const R=(e,t,n="")=>N(e,t,"leaf-primary",n);const P=()=>N("restart",w+"重新开始","restart-link")
;const z=e=>{const t=Xo(Go(e));return t?"此前已投入 "+t:""};const J=e=>uc.resolve(e).step;const W=e=>'<p class="return-words">'+_(J(e))+"</p>";const K=e=>{
const t="<span>"+(uc.resolve(e).source==="chosen"?"这次先做":"上次停在这里")+"</span>"+_(J(e));return e.day>B()?'<div class="find-resume">'+t+"</div>":N("findResume",t+v,"find-resume")};function $(e){
const t=ac(e.id);if(!t||!t.note||sc(e.id))return"";return'<details class="previous-words"><summary>查看上次的说明'+g+"</summary><p>"+_(t.note)+"</p>"+N("editResume","修改说明")+"</details>"}
function G(e,t,n,a,s){const i=Yo(e),r=z(e),o=uc.resolve(e).source==="chosen";const c=(e,t)=>t?"<div><b>"+e+"</b><span>"+_(t)+"</span></div>":""
;return P()+'<section class="leaf action-page rejoin-page" data-active="'+_(e.id)+'">'+n+'<div class="leaf-scroll">'+se(s)+'<div class="leaf-caption"><span>'+(o?"这次先做":t.note?"上次停在这里":"上次的行动")+"</span>"+a+"</div>"+'<h1 class="return-title">'+_(e.title)+"</h1>"+W(e,t)+'<div class="return-facts">'+(r?'<a href="#tl?date='+H(new Date(t.at))+'">'+r+v+"</a>":"")+"</div>"+'<details class="original-task"><summary>原计划与完成标准'+g+"</summary>"+(o?c("上次说明",t.note):"")+c("目标",e.title)+c("第一步",e.first)+c("完成标准",e.criteria)+c("最小行动",e.mini)+c("时机",e.when)+c("计划时段",i&&U(i.date)+"　"+i.start+" – "+i.end)+N("finishTask","已经完成")+"</details>"+'</div><div class="leaf-foot">'+N("editResume",t.note?"修改说明":"补一句话")+R("resumeTask","接着做"+k)+"</div></section>"
}function X(e){const t=L("#restart-error");if(!t)return re(e);t.textContent=e;if(D.panel==="compare"||D.panel==="history")t.setAttribute("tabindex","-1")}function Q(e,t=false){D.panel=e;D.autofocus=t
;render(true);if(e&&e!=="flow")L(".leaf-scroll")?.scrollTo({top:0,behavior:"instant"});if(t)Z()}function Z(){const e=L("#pause-note")||L("#quick-step")||L("#quick-title")||L("#own-minutes")
;if(!e||!T())return;e.focus({preventScroll:true});if(e.type!=="number")e.setSelectionRange?.(e.value.length,e.value.length);D.autofocus=false}function ee(e,t,n="",a="",s="restartBack"){
const i=N(s,I+(s==="pauseCancel"?"取消":s==="restartBack"?"今天":"返回"),"restart-back")
;return'<section class="leaf action-page restart-page" id="restart-page" data-panel="'+D.panel+'">'+'<div class="leaf-head">'+i+"<h1>"+e+"</h1>"+(a||"<i></i>")+"</div>"+'<div class="leaf-scroll">'+t+'</div><p id="restart-error" role="alert"></p>'+(n?'<div class="leaf-foot">'+n+"</div>":"")+"</section>"
}function te(){const e=D.pause,t=j();const n=gt.pendingPause()?.id===e.id;const a=!t||!c(t)||!n&&!e.edit&&e.timerStart&&e.timerStart!==S.meta.timer?.startISO;const s=!!e.timerStart&&!e.edit
;const i='<label class="pause-question" for="pause-note">回来先接着做什么？</label>'+'<textarea id="pause-note" maxlength="1200" rows="4" spellcheck="false" placeholder="可以只写几个字">'+_(e.note||"")+"</textarea>"
;const r=n?"已找回中断草稿。请到「我的记录」核对 "+F(e.at)+" 的中断时刻，再保存说明。":a?"这件事或计时已变动。文字已保留，可复制后返回今天。":e.edit?"上次停在 "+U(H(new Date(e.at)))+" "+F(e.at):s?"按 "+F(e.at)+" 停表，填写的时间不计入任务。":"保留这句话，不增加计时记录。"
;const o=!e.note?.trim()
;return ee(e.edit?"修改说明":"被打断了",'<p class="pause-task">'+_(t?.title||e.display||"原任务")+"</p>"+i+O(r),n?R("pauseSave","核对中断时间"):a?N("pauseCancel","返回今天")+R("copyPause","选中文字"):'<span class="pause-moment">'+(s?F(e.at)+"　停在这里":"")+"</span>"+R("pauseEmpty","先停下",!o||e.edit?"hidden":"")+R("pauseSave",e.edit?"保存修改":s?"保存并停下":"保存说明",o&&!e.edit?"hidden":""),"","pauseCancel")
}function ne(){if(D.pause&&gt.pendingPause()?.id===D.pause.id){D.autofocus=false;Q("");return}if(m(e)?.id===D.pause?.id)y(e,null);D.pause=null;D.autofocus=false;t.stopped="";t.mini="";Q("")}
function ae(t,n){const a=gt.pendingPause();if(a){D.pause={...a};Q("pause",true);return}if(!t||!c(t))throw Error("请选择一件未完成的事。");D.pause={...cc(t,n),display:t.title};y(e,D.pause);Q("pause",true)}
async function ie(){const t=D.pause;if(!t)return;const n=L("#pause-note")?.value??t.note;t.note=n;y(e,t);if(gt.pendingPause()?.id===t.id){location.hash="records";return}C();await dc({...t,
note:n.trim()},ne)}const ce=e=>D.place??(e.trip?.phase==="arrived"?e.scene:"");function le(e,t=Td.info()){const n=new Set(t.fixed.filter(e=>!e.active&&e.taskId).map(e=>e.taskId))
;const a=i(),s=B(),r=ce(e);const l=e=>{const t=sc(e.id);return(t?.note?32:t?12:0)+(e.id===a.primary[s]?16:0)+(e.placeId&&e.placeId===r?4:0)+(D.minutes<=15&&e.mini?2:0)}
;return o(s,a).filter(e=>c(e)&&!n.has(e.id)&&(!r||!e.placeId||e.placeId===r)).sort((e,t)=>l(t)-l(e)||String(sc(t.id)?.at||"").localeCompare(sc(e.id)?.at||""))}function ue(e){const t=ce(e)
;return'<label class="leaf-picker restart-place">'+_(r().place(e,t)?.name||"选地点")+g+'<select id="restart-place" aria-label="我现在的位置">'+x("","不限地点",t)+r().enabled(e.places).map(e=>x(e.id,e.name,t)).join("")+"</select></label>"
}const pe=e=>e>=60?Math.floor(e/60)+" 小时"+(e%60?" "+e%60+" 分钟":""):e+" 分钟"
;const me=()=>'<label for="quick-title" class="start-question">接下来想做什么？</label>'+'<textarea id="quick-title" rows="2" maxlength="240" enterkeyhint="done" placeholder="写下一件事">'+_(D.quick.title||"")+"</textarea>"
;const he=()=>N("replan","调整接下来的安排"+v,"schedule-link")+N("rest","去看溪流");function ve(e){const t=Td.info(),n=t.gap,a=t.next;const s=le(e,t).length>0
;const i='<div class="room"><div class="room-now"><span>现在</span><time>'+_(t.now)+"</time></div>"+(a?'<div class="next-fixed"><span>'+(n===0?"正在进行":"下一项固定安排")+"</span><b>"+_(a.start)+"　"+_(a.title)+"</b></div>":"")+"</div>"
;const r=a&&n!=null&&n>0?'<p class="open-gap">在这之前，还有 <b>'+pe(n)+"</b></p>":O(n===0?"目前有固定安排，请按实际情况选择。":"还没有明确的下一项固定安排。")
;const l=e=>'<button type="button" data-minutes="'+e+'" '+(n>0&&e>n?"disabled":"")+">"+e+" <small>分钟</small></button>"
;const d='<div class="choices">'+[5,10,15,30,60].map(l).join("")+N("custom","自定义","",'aria-expanded="'+D.custom+'"')+"</div>"
;const u=D.custom?'<div class="own-minutes"><label><input id="own-minutes" type="number" inputmode="numeric" step="1" min="1" max="1440" placeholder="实际可用分钟" aria-label="实际可用分钟" value="'+_(D.own||"")+'"></label>'+N("useOwn","选好了"+v)+"</div>":""
;let p=i+(s?r+"<h2>现在可以拿出多长时间？</h2>"+d+u:(a?r:"")+(o(B()).some(t=>c(t)&&t.placeId&&ce(e)&&t.placeId!==ce(e))?O("这里暂时没有匹配的行动，可以切换地点。"):"")+me())
;if(s)p+='<div class="fresh-links">'+N("writeQuick","直接写一件事"+v)+(S.meta.reflows?.records?.length?N("history","调整记录"):"")+"</div>";else p+='<div class="fresh-links">'+N("replan","调整安排"+v)+(S.meta.reflows?.records?.length?N("history","调整记录"):"")+"</div>"
;return ee("重新开始",p,s?he():N("rest","去看溪流")+R("quickStart","开始行动"+k),ue(e))}function ge(e){if(!Number.isInteger(e)||e<1||e>1440)throw Error("请填入实际可用的分钟数。");const t=Td.info()
;if(t.gap>0&&e>t.gap)throw Error("离下一项固定安排只有 "+t.gap+" 分钟，请缩短这一次。");D.minutes=e;D.day=t.day;D.fixedAtPick=t.next?.id;D.gapAtPick=t.gap;D.editStep=false;D.current=le(r().current(),t)[0]?.id
;Q(D.current?"offer":"write",!D.current)}function we(e,t){const a=m(n)||{};if(e){const n=a.drafts??={};if(t==null)delete n[e.id];else n[e.id]={version:D.editBasis,text:t}
}else if(t==null)delete a.title;else a.title=t;delete a.steps;y(n,a);D.quick=a}const be=e=>uc.resolve(e,{minutes:D.minutes});function ke(e){const t=le(e),n=s(t,D.current)
;if(!n||D.panel==="write")return ee("重新开始",me(),N("rest","去看溪流")+R("quickStart","开始行动"+k),"","chooseAgain");const{step:a,source:i}=be(n),o=sc(n.id),c=i==="running"
;const l=D.editStep&&!c,d=D.quick.drafts?.[n.id];const u=l&&d?.version===uc.draftBasis(n)?d.text:a;const p=l?"写下眼前这一步":{mini:"可以先做这一小步",chosen:"这次先做",previous:"上次的行动",resume:"上次停在这里",
scheduled:"这次的安排",running:"正在做"}[i]||"现在可以从这里开始"
;const f='<div class="offer-time">这次拿出 <b>'+D.minutes+" 分钟</b>"+N("chooseAgain","修改")+"</div>"+'<p class="leaf-kicker">'+p+"</p>"+(l?'<textarea id="quick-step" maxlength="480" aria-label="这次先做" rows="3">'+_(u)+"</textarea>":'<h2 class="offer-step">'+_(u)+"</h2>")+(u!==n.title?O("所属计划　"+_(n.title)):"")+(n.placeId?O("地点　"+_(r().place(e,n.placeId)?.name||n.placeName)):"")+(!l?'<div class="fresh-links">'+(c?"":N("shrink","再缩小一点"+v))+N("rest","去看溪流")+"</div>":"")
;const m=l?N("keepOriginal","返回原行动")+R("shrink","保留这一步"):N("another","换一件")+R("quickStart",(c?"回到计时":o?"接着做":"开始行动")+k);return ee("重新开始",f,m,ue(e),"chooseAgain")}async function xe(){C()
;const e=r().current(),n=Y(i()),a=B();const o=!!L("#quick-title");const c=L("#quick-title")?.value.trim();let l=s(n.tasks,D.current);if(o){if(!c)throw Error("写下一件现在想做的事。");l={id:V(),day:a,title:c,
placeId:"",first:"",mini:"",criteria:"",when:"",items:[],createdAt:Date.now(),done:false,cancelled:false};n.tasks.push(l);oe(n,a)}else{if(!l||!s(le(e),l.id))throw Error("今天的安排有变化，请返回重新选择。")
;const t=Td.info();if(t.day!==D.day||t.next?.id!==D.fixedAtPick||t.gap===0&&D.gapAtPick!==0)throw Error("已进入新的时段，请返回重新选择时间。")
;if(t.next&&t.gap>0&&t.gap<D.minutes)throw Error("现在离下一项安排还有 "+t.gap+" 分钟，请重新选时间。")}if(D.editStep&&!o)throw Error("请先保留或返回原行动。");const d=o?c:be(l).step;n.home={key:M(e),selected:l.id,show:true,
viaRestart:true,step:d};const u=[["meta","planning",n]];const p=()=>{we(o?null:l,null);D.current=null;t.mini="";t.stopped="";Q("")};if(Go(l).running){await Tr(u);p()}else await ec(l,false,{rows:u,
afterCommit:p,label:d,step:d})}function Se(e){
return e.fixed.length?'<h3>保持不变</h3><div class="fixed-times">'+e.fixed.map(e=>"<div><time>"+_(e.start+"–"+e.end)+"</time><span>"+_(e.title)+"</span><small>"+_(e.why||"固定")+"</small></div>").join("")+"</div>":""
}function Ie(e){if(e.errors?.length)return _(e.errors[0]);if(e.available==null)return"由你决定最晚安排到几点。睡眠、用餐和路程请另留时间。";return"这段时间里，日程空白合计 "+pe(e.available)+"。只安排你选的事。"}function Ee(){
const e=D.flow,t=Td.info(e.until);const n=t.tasks.map(t=>{const n=e.edits[t.id]||{},a=n.mode||"keep";const s=t.start?t.start+"–"+t.end+" · "+t.minutes+" 分钟":"未排时间"
;return'<article data-flow="'+_(t.id)+'" data-original="'+_(JSON.stringify([t.title,t.start,t.end]))+'"><div class="flow-line">'+"<div><strong>"+_(t.title)+"</strong><p>"+(t.primary?"重点　":"")+_(s)+"</p></div>"+'<select name="mode" aria-label="'+_(t.title)+' 的安排">'+x("keep","保留原样",a)+x("fit","调整时间",a)+(t.taskId?x("hold","暂时搁置",a):"")+x("tomorrow","移到明天",a)+"</select></div>"+'<div class="flow-fields" '+(a==="fit"?"":"hidden")+">"+'<div class="leaf-pair"><label>本次分钟数<input inputmode="numeric" type="number" min="1" max="1440" name="minutes" placeholder="手动填写" value="'+_(n.minutes??(t.minutes||""))+'"></label>'+'<label>从几点开始<input type="time" name="start" value="'+_(n.start)+'"></label></div>'+'<label>这次先做什么<input type="text" name="label" maxlength="160" placeholder="可选，保留原任务" value="'+_(n.label)+'"></label></div></article>'
}).join("")
;const a=(d?O(d):"")+'<div class="flow-until"><label for="flow-until">今天最晚安排到</label><input id="flow-until" type="time" value="'+_(e.until)+'" aria-label="今天最晚安排到"></div>'+'<p id="free-total" class="leaf-note">'+Ie(t)+"</p>"+(n?"<h3>可以调整</h3>"+n:O("没有可调整的事项。可在计划或时序里标明哪些时间可以调整。"))+Se(t)+'<p class="leaf-note">原安排不会自动更改。填了截止时间，才会在这之前找连续空档。</p>'
;return ee("接下来的安排",'<form id="flow-form">'+a+"</form>",N("restartBack","放弃调整")+R("previewFlow","预览调整"+k,n?"":"disabled"),N("history","记录"),"chooseAgain")}function De(e){
const t=t=>e.querySelector("[name="+t+"]").value;const n=t("mode");const a={mode:n,original:e.dataset.original,minutes:t("minutes"),start:t("start"),label:t("label")};D.flow.edits[e.dataset.flow]=a
;e.querySelector(".flow-fields").hidden=n!=="fit"}function Oe(e,t=false){const n=e.rows.filter(e=>!t||e.changed)
;const a=e=>e.outcome||(e.reason?"failed":e.mode==="hold"?"held":e.mode==="tomorrow"?"tomorrow":e.changed?"adjusted":e.oldMinutes?"kept":"unscheduled");const s=e=>{
const t=e.before||"未排时间",n=e.after||"暂未安排";const s=e.reason==="时间冲突，请返回修改。";const i=s?(e.mode==="tomorrow"?"拟移至明天　":"原安排　")+t:e.reason
;const r=a(e)==="failed"?O(_(i).replace(/\d{2}:\d{2}–\d{2}:\d{2}/g,'<span class="time-pair">$&</span>')):'<div class="delta-time"><span>'+_(t)+"</span>"+(e.changed?k+"<b>"+_(n)+"</b>"+(e.oldMinutes&&e.minutes&&e.oldMinutes!==e.minutes?"<small>"+e.oldMinutes+" → "+e.minutes+" 分</small>":""):"")+"</div>"
;return'<article class="delta-row"><strong>'+_(e.title)+"</strong>"+(e.changed&&e.label&&e.label!==e.title?'<div class="new-label">'+_(e.label)+"</div>":"")+r+"</article>"};return Object.entries({
failed:"未能按要求调整",adjusted:t?"已调整":"本次调整",held:"暂时搁置",tomorrow:"移到明天",kept:"保持原安排",unscheduled:"原本未排时间"}).map(([e,t])=>{const i=n.filter(t=>a(t)===e)
;return i.length?"<h3>"+t+"</h3>"+i.map(s).join(""):""}).join("")}function Ae(){const e=D.preview
;const t=e.errors?.length?e.errors:!e.changed&&!e.rows.some(e=>e.outcome==="failed"||e.reason)?["没有需要变更的时段。"]:[];const n=[D.recheck,...t].filter(Boolean)
;const a=(n.length?'<div class="review-alert" role="alert">'+[...new Set(n)].map(e=>O(_(e))).join("")+"</div>":"")+Oe(e)+Se(e)
;return ee("调整前后",a,N("replan","返回修改")+R("applyFlow",D.recheck?"确认新安排":"确认应用",e.errors?.length||!e.changed?"disabled":""),N("restartBack","放弃"),"replan")}function je(e){const t=Td.history()
;const n=t.map((e,t)=>{const n=e.rows.filter(e=>e.changed);const a=e.canUndo?N("undoFlow",w+"撤销本次调整","undo-link",'data-key="'+_(e.id)+'"'):e.undoneAt?O("已撤销"):""
;return'<details class="flow-log" '+(t?"":"open")+"><summary>"+U(e.day)+"　"+F(e.at)+"　"+n.length+" 项"+g+"</summary>"+Oe(e,true)+a+"</details>"}).join("")
;return ee(e?"已调整":"调整记录",n||O("还没有确认过日程调整。"),N("replan","再调整")+R("restartBack","回到今天"),"",e?"restartBack":"chooseAgain")}function Ce(n,a){if(!D.panel)return"";if(D.panel==="pause"){
const n=D.pause,a=ac(n.taskId);if(!t.busy&&a&&(a.id===n.id||a.editId===n.id)){if(m(e)?.id===n.id)y(e,null);D.pause=null;D.panel="";return""}return te()}if(D.panel==="choose")return ve(a)
;if(D.panel==="offer"||D.panel==="write")return ke(a);if(D.panel==="flow")return Ee();if(D.panel==="compare")return Ae();return je(D.panel==="applied")}async function qe(e){
if(!e||!c(e)||e.day>B())return;const n=Y(i()),a=r().current();n.home={key:M(a),selected:e.id,show:true,viaRestart:true,fromPast:e.day<B()};await q(n,[],false);t.mini="";t.stopped=""
;if(!D.pause)D.panel="";location.hash="home"}const Me={interrupt:e=>ae(e,false),editResume:e=>ae(e,true),pauseCancel:ne,pauseSave:ie,pauseEmpty:ie,copyPause:()=>{L("#pause-note").select()},
resumeTask:async e=>{if(!e||!sc(e.id))throw Error("这件事已经更新，请重新打开。");t.stopped="";t.mini="";await ec(e,false,{afterCommit:()=>{render(true);L(".leaf-scroll")?.scrollTo(0,0)}})},findResume:qe,
restart:()=>{D.minutes=null;D.place=null;D.custom=false;D.current=null;D.own="";D.flow=null;D.preview=null;Q("choose")},restartBack:()=>{if(D.flow){D.flow=null;p()}D.preview=null;Q("")},
rest:()=>L("#breathe").click(),chooseAgain:()=>{D.custom=false;D.editStep=false;Q("choose")},custom:()=>{D.custom=!D.custom;Q("choose",D.custom)},useOwn:()=>ge(Number(L("#own-minutes")?.value)),
writeQuick:()=>Q("write",true),another:()=>{const e=le(r().current()),t=e.findIndex(e=>e.id===D.current);D.editStep=false;if(e.length<2){Q("write",true);return}D.current=e[(t+1)%e.length].id
;Q("offer")},keepOriginal:()=>{D.editStep=false;Q("offer")},shrink:async()=>{const e=s(i().tasks,D.current);if(!c(e))throw Error("任务已经改变，请重新选择。");if(D.editStep){C()
;await uc.accept(e,L("#quick-step").value,D.editBasis);we(e,null);D.editStep=false}else{D.editBasis=uc.draftBasis(e);D.editStep=true}Q("offer",D.editStep)},quickStart:xe,replan:()=>{
if(!D.flow||D.flow.day!==B())D.flow=f();Q("flow")},history:()=>Q("history"),previewFlow:()=>{if(D.flow.day!==B())throw Error("已切换到新的记录日，请返回重新查看。");document.querySelectorAll("[data-flow]").forEach(De)
;d="";D.recheck="";D.preview=Td.preview(D.flow);Q("compare");L(".leaf-scroll")?.scrollTo(0,0)},applyFlow:async()=>{try{await Td.apply(D.preview)}catch(e){if(!e.preview)throw e;D.preview=e.preview
;D.flow=e.options||D.flow;D.recheck=e.message;p();Q("compare");return}D.preview=null;D.flow=null;p();Q("applied")},undoFlow:async(e,t)=>{await Td.undo(t.dataset.key);D.flow=null;p();D.preview=null
;Q("history")}};function Te(e,t,n,a){return Me[e](a,t)}function Ne(t){const n=t.target;if(!n.isConnected)return;if(n.id==="pause-note"&&D.pause){D.pause.note=n.value;y(e,D.pause)
;if(!D.pause.edit&&L("[data-do=pauseEmpty]")){L("[data-do=pauseEmpty]").hidden=!!n.value.trim();L("[data-do=pauseSave]").hidden=!n.value.trim()}}else if(n.id==="quick-title"||n.id==="quick-step"){
if(n.id==="quick-title")we(null,n.value);else if(D.editStep)we(s(i().tasks,D.current),n.value)}else if(n.id==="own-minutes")D.own=n.value;else if(n.id==="flow-until"){D.flow.until=n.value;p()
;L("#free-total").textContent=Ie(Td.info(D.flow.until))}else if(n.closest("[data-flow]")&&D.flow){De(n.closest("[data-flow]"));p()}}document.addEventListener("input",Ne)
;document.addEventListener("change",e=>{if(e.target.id==="restart-place"){D.place=e.target.value;D.editStep=false;if(D.panel==="offer")D.current=le(r().current())[0]?.id;Q(D.panel)}else Ne(e)})
;document.addEventListener("click",e=>{const t=e.target.closest("#restart-page [data-minutes]");if(t)ye(()=>ge(Number(t.dataset.minutes)))});document.addEventListener("submit",e=>{
if(e.target.id==="flow-form"){e.preventDefault();ye(Me.previewFlow)}});document.addEventListener("keydown",e=>{if(e.isComposing||!L("#restart-page")||!T()||Dr().open)return
;if(e.key==="Enter"&&e.target.id==="own-minutes"){e.preventDefault();ye(Me.useOwn)}if(e.key==="Enter"&&(e.metaKey||e.ctrlKey)&&e.target.id==="pause-note"){e.preventDefault();ye(ie)}
if(e.key==="Escape"&&!e.defaultPrevented){if(D.panel==="pause")ne();else Me.restartBack()}});let Le=F(new Date);function _e(){if(!de||document.hidden||t.busy||!D.panel||!T())return;const e=F(new Date)
;if(Le===e)return;Le=e;if(D.panel==="choose"&&!document.activeElement?.matches("input,textarea,select"))render(true)
;if(D.panel==="flow"&&L("#free-total"))L("#free-total").textContent=Ie(Td.info(D.flow.until))}document.addEventListener("visibilitychange",_e);window.addEventListener("pageshow",_e)
;window.addEventListener("river-time",_e);document.addEventListener("stream20:render",()=>{document.body.dataset.panel=L("#restart-page")?.dataset.panel||"";if(D.autofocus&&L("#restart-page"))Z()})
;return{page:Ce,entry:P,resumePage:G,inPlan:K,lastNote:$,knows:e=>Object.hasOwn(Me,e),handle:Te,error:X}})();function se(e){if(!e.trip)return"";const t=r().missing(e);if(!t.length)return""
;const n=t.filter(t=>e.trip.pickups?.includes(t.id));const a=n.length?(e.trip.phase==="transit"?"到站再拿":"记得领取")+" · "+n.map(e=>_(e.name)).join("、"):"还有 "+t.length+" 件没带，查看清单"
;return b("leave",a+v,"leaf-missing")}function ie(){let e;try{e=r().current()}catch{return Md.view()}const n=i(),a=B(),d=e.trip,u=n.home?.key===M(e)?n.home:{};const p=ae.page(n,e);if(p)return p
;const f=n.tasks.find(e=>e.id===S.meta.timer?.taskId&&c(e));const m=d?d.phase==="arrived"||d.phase==="transit"&&u.show||u.viaRestart:u.show;if(!m){let e=Md.view()
;if(S.meta.timer)e=e.replace(">当前行动<",">计时中<").replace(">看行动<",">计时中<");return e+ae.entry()}const k=o(a,n).filter(c);if(f&&!k.some(e=>e.id===f.id))k.unshift(f);const I=s(n.tasks,u.selected)
;if(I&&c(I)&&I.day<a&&u.fromPast&&!s(k,I.id))k.push(I);const E=k.filter(t=>t.placeId===e.scene);const D=s(n.tasks,u.selected)
;const j=(D&&!D.cancelled&&(D.day===a||u.fromPast)&&(c(D)||u.finished)?D:null)||(d?s(E,n.primary[a])||E[0]:f)||l(a,n)||f;const C=d?.phase==="transit"
;const q='<div class="leaf-stage"><b>'+_(C?"前往"+d.name:d?.name||"当前行动")+"</b>"+(d?"<small>第 "+d.stop+" 站</small>":"")+b("leave",(C?"回到途中":d?"离开时核对":"出门检查")+v)+"</div>"
;const T=k.length>1||j&&!c(j)&&k.length?'<label class="leaf-picker">换一件'+g+'<select id="choose-task" aria-label="切换当前行动">'+(j&&!k.includes(j)?x(j.id,j.title,j.id):"")+k.map(e=>x(e.id,e.title,j?.id)).join("")+"</select></label>":""
;let N,L;const R=j&&c(j)&&!Go(j).running&&sc(j.id);if(R)return ae.resumePage(j,R,q,T,e);if(!j){N="<h1>现在想做什么？</h1>"+O("只写一件事，也可以开始。");L=b("writeNow",y+"写计划","leaf-primary")}else{
const s=j,i=Go(s),r=i.running&&c(s),o=s.done,u=t.mini===s.id,p=t.stopped===s.id&&!r&&!o;const f=Yo(s);const m=uc.resolve(s,{mini:u});const y=["scheduled","chosen","previous"].includes(m.source)
;const g=m.step;const k=r&&m.step!==s.title?m.step:"";const x=[s.day!==a?U(s.day):"",s.when,f?f.start+" – "+f.end:""].filter(Boolean).join(" · ")
;const I=r?"正在做":o?"今天的行动":s.id===l(a,n)?.id?"今天最重要的事":d&&s.placeId===e.scene?"在这里做":"当前行动"
;N='<div class="leaf-caption"><span>'+I+"</span>"+T+"</div>"+"<h1>"+_(s.title)+"</h1>"+(x?O(_(x)):"")+(r?'<a aria-label="查看时序" class="tl-elapsed" href="#tl">'+So()+"<small>查看时序"+v+"</small></a>":"")+(o?'<div class="leaf-check">'+w+"已完成</div>":p?"<h2>这件事做完了吗？</h2>":k?'<div class="leaf-first live-step"><small>这次先做</small>'+_(k)+"</div>":r&&s.criteria?'<div class="leaf-first"><small>完成标准</small>'+_(s.criteria)+"</div>":g!==s.title?'<div class="leaf-first"><small>'+(u?"先做 10 分钟":y?"这次先做":"第一步")+"</small>"+_(g)+"</div>":"")+(!r&&i.elapsedMs?'<a class="leaf-sum" href="#tl?date='+_(f?.date||s.day)+'">已投入 '+Xo(i)+v+"</a>":"")+(r&&i.elapsedMs?O("此前已投入 "+Xo(i)):"")+(S.meta.timer&&!r?'<a class="leaf-sum" href="#tl">正在计时 · '+_(S.meta.timer.label||kr(S.meta.timer.cat).name)+v+"</a>":"")
;if(r)L=b("interrupt","被打断了","interrupt-link")+b("stop","停止计时","leaf-primary");else if(o)L=b("undoTask","撤销完成")+'<a href="#plan" class="leaf-primary">查看计划'+v+"</a>";else if(p){
N+=b("interrupt","留一句话再走"+v,"interrupt-link");L=b("resumeLater","稍后继续")+b("finishTask","确认完成","leaf-primary")}else{if(s.mini)N+=b("mini",(u?y?"回到这次安排":"回到第一步":"只有 10 分钟？")+v,"leaf-tiny")
;N+=b("finishTask","直接完成","quick-complete");L=b("interrupt","被打断了","interrupt-link")+b("start",(i.elapsedMs?"继续行动":"开始行动")+h("m8 5 11 7-11 7z"),"leaf-primary")}}N=se(e)+N;if(j&&c(j))N+=ae.lastNote(j)
;return ae.entry()+'<section class="leaf action-page" data-active="'+_(j?.id)+'">'+q+'<div class="leaf-scroll">'+N+'</div><div class="leaf-foot">'+L+"</div></section>"}function oe(e,t){const n=l(t,e)
;if(n)e.primary[t]=n.id;else delete e.primary[t]}async function ce(o){W(o);const c=o.dataset.day,l=Y(i()),d=n[c].fields,p=o.dataset.edit;const f=s(l.tasks,p),m=r().current()
;if(p!=="new"&&!f)throw Error("原任务已改变，请刷新确认。");if(!d.title.trim())throw Error("先写下一件想完成的事。");if(f?.day!==undefined&&f.day!==c)throw Error("计划日期已改变，请重新打开这件事。");const h=f||{id:V(),day:c,done:false,
cancelled:false,items:[],createdAt:Date.now()};if(!f)l.tasks.push(h);const y=f?r().itemText(m,f):""
;for(const e of["title","first","mini","criteria","when","placeId","focusId"])h[e]=String(d[e]||"").trim();h.placeName=h.placeId?u(m,h)?.name||h.placeName||d.placeName||"":""
;if(d.items!==y)h.items=d.items;h.updatedAt=Date.now();oe(l,c);const v=f&&Yo(f);const g=d.start||d.end||d.slot?{id:d.slot,start:d.start,end:d.end,cat:d.cat,flex:d.flex==="flex"}:null
;if(!!d.start!==!!d.end)throw Error("请同时填写开始和结束，或清除时间。");const w=$o(h,v&&g?.id===v.id&&d.start===v.start&&d.end===v.end&&d.cat===v.cat&&g.flex===(v.flex===true)?undefined:g)
;await q(l,w,true,[],[[e,c]]);delete n[c];a();t.edit=null;t.part="daily";render(true);L(".leaf-scroll")?.scrollTo(0,0)}async function le(e){
const r=Y(i()),o=Object.fromEntries(new FormData(e)),c=e.dataset.day;if(!o.title.trim())throw Error("请写下一句话。");if(e.id==="direction-form"){const e=s(r.directions,o.directionKey)
;if(e)e.title=o.title.trim();else r.directions.push({id:V(),title:o.title.trim(),paused:false})}else r.focuses.push({title:o.title.trim(),week:J(c),directionId:o.directionId||"",id:V()})
;await q(r,[],false);if(n["week:"+c])delete n["week:"+c][e.id];a();t.dir=null;render(true)}async function ue(e,n="",a=false,o=false){const c=Y(i()),l=r().copy(r().current());c.home={show:e,key:M(l),
selected:n,finished:a,fromPast:!!(n&&s(c.tasks,n)?.day<B())};if(l.trip&&(o||l.trip.phase!=="transit"))l.trip.phase=e?"arrived":"leave";await q(c,[["meta",Ad,l]],false);t.mini="";t.stopped=""
;if(fe!=="home")location.hash="home";else render(true)}async function pe(e,n){const a=Y(i()),u=s(a.tasks,n),p=[];let f=[];if(!u)return;const m=u.day;if(e==="main"){a.primary[m]=n
;if(m===B()&&a.home)delete a.home.selected}if(["finishTask","undoTask","done","cancelTask","restore","move","toToday"].includes(e)&&Go(u).running)throw Error("这件事还在计时，请先停止计时。")
;if(["done","finishTask","undoTask"].includes(e)){if(u.done&&e!=="finishTask")f=Td.checkRestore(u);u.actionEpoch=V();u.done=e==="done"?!u.done:e==="finishTask";u.completedAt=u.done?Date.now():null
;if(e!=="done")a.home={show:true,selected:n,finished:u.done,key:M(r().current())};else if(a.home?.selected===n)delete a.home.selected}if(e==="cancelTask"||e==="restore"){
if(u.cancelled&&e==="restore")f=Td.checkRestore(u);u.actionEpoch=V();u.cancelled=e==="cancelTask";if(u.cancelled){u.savedSlot=Yo(u);p.push(...$o(u,null))}else if(u.savedSlot){const e=u.savedSlot
;p.push(...$o(u,{...e,id:Vo(u.day,u.id).some(t=>t.id===e.id)?e.id:""}));delete u.savedSlot}}if(e==="move"||e==="toToday"){const t=z(B(),e==="move"?1:0);f=Td.checkMove(u,t);a.moves.push({id:n,
title:u.title,from:m,to:t,at:Date.now(),before:Yo(u)});u.day=t;if(a.home?.selected===n)delete a.home.selected;p.push(...$o(u));oe(a,t)}if(e==="up"||e==="down"){
const t=o(m,a).filter(e=>c(e)&&e.id!==l(m,a)?.id);const n=t[t.indexOf(u)+(e==="up"?-1:1)];if(n){const e=a.tasks.indexOf(u),t=a.tasks.indexOf(n);[a.tasks[e],a.tasks[t]]=[n,u]}}oe(a,m)
;await q(a,p,true,f);t.stopped="";t.mini="";if(e==="move"||e==="toToday")re("已移到"+d(u.day));render(true)}function me(e,t){requestAnimationFrame(()=>{const e=t.closest(".leaf-scroll");if(!e)return
;const n=t.getBoundingClientRect(),a=e.getBoundingClientRect();if(n.bottom>a.bottom-8)e.scrollTop+=n.bottom-a.bottom+12;else if(n.top<a.top)e.scrollTop+=n.top-a.top-10})}async function he(e){
const o=e.dataset.do,c=L("#plan-form"),l=i(),d=t.day;const u=e.closest("[data-task]")?.dataset.task||L(".action-page")?.dataset.active;const p=s(l.tasks,u);if(ae.knows(o))return ae.handle(o,e,u,p)
;if(o==="writeNow"){t.day=B();t.part="daily";t.edit=null;location.hash="plan";return}if(o==="today"||o==="tomorrow")return P(z(B(),o==="today"?0:1));if(o==="daily"||o==="week"){
t.part=o==="daily"?"daily":"week";t.trace=e.dataset.focus;render(true);return}if(o==="relink"&&p){t.edit=u;t.part="daily";render(true);const e=L("#plan-form [name=placeId]");if(e){e.focus({
preventScroll:true});e.scrollIntoView({block:"center"})}return}if(o==="new"||o==="edit"||o==="derive"){const s=e.closest("[data-week]")?.dataset.week
;if(s&&n[d]?.fields?.title?.trim()&&!confirm("已有未提交的计划。改为从这条重点重新写吗？"))return;if(s){n[d]={id:"new",fields:{focusId:s},details:true};a()}t.part="daily";t.edit=o==="edit"?u:"new";render(true)
;L("#plan-form [name=title]")?.focus({preventScroll:true});return}if(o==="discard"){t.edit=null;delete n[d];a();render(true);return}if(o==="details"||o==="timing"){const t=c.querySelector(".leaf-"+o)
;t.hidden=!t.hidden;e.setAttribute("aria-expanded",String(!t.hidden));W(c);document.body.dataset.widepage=c.querySelector(".leaf-fold[aria-expanded=true]")?"yes":"no"
;if(!t.hidden)me(c,t.querySelector("label"));return}if(o==="unslot"){for(const e of["slot","start","end"])c.elements[e].value="";W(c);return}if(o==="dirEdit"||o==="pause"){
const a=e.closest("[data-direction]").dataset.direction;if(o==="dirEdit"){t.dir=a;if(n[T()])delete n[T()]["direction-form"];render(true);L("#direction-form [name=title]").focus();return}
const i=Y(l),r=s(i.directions,a);r.paused=!r.paused;return q(i,[],false)}if(o==="action"||o==="arrive"||o==="leave"){const e=l.home?.key===M(r().current())?l.home:{}
;return ue(o!=="leave",o==="leave"?u||"":o==="arrive"?"":e.selected||"",!!e.finished,o==="arrive")}if(o==="focus")return ue(true,u);if(o==="mini"){t.mini=t.mini===u?"":u;render(true);return}
if(o==="resumeLater"){t.stopped="";render(true);return}if(o==="start"&&p){t.stopped="";const{step:e,source:n}=uc.resolve(p,{mini:t.mini===u});await ec(p,false,{step:e,label:n==="first"?p.title:e})
;return}if(o==="stop"){await tc(e=>{t.stopped=e;render(true)});return}return pe(o,u)}async function ye(e){if(t.busy||qr.busy)return;t.busy=true;try{await e()}catch(e){
const t=e?.message||"未能保存，输入仍然保留。",n=L("#plan-form .leaf-error");if(L("#restart-page"))ae.error(t);else if(n){n.textContent=t;me(null,n)}else re(t)}finally{t.busy=false}}
document.addEventListener("click",e=>{const t=e.target.closest(".leaf [data-do],.pack [data-do],.restart-link");if(!t)return;e.preventDefault();ye(()=>he(t))});document.addEventListener("submit",e=>{
if(!e.target.matches(".leaf form")||e.target.closest("#restart-page"))return;e.preventDefault();ye(()=>e.target.id==="plan-form"?ce(e.target):le(e.target))});document.addEventListener("input",e=>{
if(!e.target.closest("#restart-page")&&e.target.matches(".leaf form :is(input,select,textarea)"))W(e.target.form)});document.addEventListener("change",e=>{const t=e.target
;if(t.id==="plan-date"&&te(t.value)){P(t.value);return}if(t.id==="choose-task"){ye(()=>ue(true,t.value));return}
if(t.closest("#restart-page")||!t.matches(".leaf form :is(input,select,textarea)"))return;if(t.name==="placeId"&&L("#location-note"))L("#location-note").hidden=!p(r().current(),{placeId:t.value})
;if(t.name==="slot"){const e=t.form,n=s(Vo(e.dataset.day,e.dataset.edit),t.value);e.elements.flex.value=n?.flex===true?"flex":"fixed"
;for(const t of["start","end","cat"])e.elements[t].value=n?.[t]||(t==="cat"?zo():"")}W(t.form)});const ve=new Map;function ge(e){const t=e.closest(".leaf")
;return[t.dataset.panel||(t.matches(".rejoin-page")?"rejoin":""),t.dataset.day||"home",t.dataset.active,t.querySelector("form")?.id,t.querySelector("form")?.dataset.edit,t.querySelector(".leaf-week")?"week":""].join("/")
}document.addEventListener("stream20:before-render",()=>{const e=L(".leaf-scroll");if(e)ve.set(ge(e),e.scrollTop)});document.addEventListener("stream20:render",()=>{const e=L(".leaf-scroll")
;if(e)e.scrollTop=ve.get(ge(e))||0;document.body.classList.toggle("many-tasks",!!e?.querySelector("form#focus-form")||document.querySelectorAll(".leaf-task").length>1)
;if(!e)delete document.body.dataset.widepage;else document.body.dataset.widepage=e.closest("#plan-form")?.querySelector(".leaf-fold[aria-expanded=true]")?"yes":"no"});function we(){
const e=document.activeElement;if(e?.matches(".leaf :is(input,select,textarea)"))requestAnimationFrame(()=>me(e.form,e))}window.visualViewport?.addEventListener("resize",we)
;window.addEventListener("resize",we);document.addEventListener("focusin",we);document.addEventListener("toggle",e=>{const t=e.target;if(t.open&&t.matches("details.leaf-ops"))me(null,t)},true)
;function be(){if(!de||document.hidden||t.busy)return;const e=B();if(e===t.lastDay)return;if(t.day===t.lastDay&&!n[T()]&&!t.edit)t.day=e;t.lastDay=e;if(fe==="home"||fe==="plan")render(true)}
document.addEventListener("visibilitychange",be);window.addEventListener("pageshow",be);window.addEventListener("focus",be);setInterval(be,15e3);return{view:ne,home:ie,action:uc.resolve}})()
;const Ld=(()=>{const e=()=>Md.model;const t=()=>e().current();const n=t=>e().rules(t);const a=(e,t)=>n(e).find(e=>e.id===t);const s=(t,n)=>n==="fixed"?"所有出行":e().place(t,n)?.name||"原场景已移除"
;const i=e=>e==="leave"?"离开时":e==="before"?"出门前":"选择时机";const r=(e,t)=>_(s(e,t.scope))+" · "+i(t.kind);const o=e=>e?B(new Date(e)):"";const c=e=>e?U(o(e)):"";const l={event:"单件复盘",day:"每日复盘",hyp:"假设"}
;const d={original:"原模板",unlink:"移除关联",save:"保存",create:"创建",add:"加入清单",edit:"修改",pause:"停用",resume:"恢复",link:"关联来源",keep:"继续保留",move:"调整顺序",rename:"改名",up:"上移",down:"下移"}
;const u=e=>'<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6"><path d="'+e+'"/></svg>'
;const p=u("m9 5 7 7-7 7"),f=u("m15 5-7 7 7 7"),m=u("M5 12h14M12 5v14");const y=u("m5 13 4 4L19 6")
;const v=(e,t,n="",a="",s="")=>'<button type="button" data-ds="'+e+'" data-key="'+_(n)+'" class="'+a+'" '+s+">"+t+"</button>";const g=e=>'<p class="design-soft">'+e+"</p>";const w=e=>"<h2>"+e+"</h2>"
;const b=e=>"<h3>"+e+"</h3>";const k=encodeURIComponent;const x=()=>new URLSearchParams(location.hash.split("?")[1]);const I=(e,t="")=>"rule="+k(e)+(t?"&from="+k(t):"");const E=e=>{
const t="#design"+(e?"?"+e:"");if(location.hash===t)render(true);else location.hash=t};const D=e=>E("week="+k(J(te(e)?e:B())))
;const O=(e,t,n="",a="")=>'<section class="design-page '+a+'"><header>'+e+'</header><div class="design-scroll" tabindex="-1">'+t+"</div>"+'<p class="design-error" role="alert" hidden></p>'+(n?"<footer>"+n+"</footer>":"")+"</section>"
;const j=(e,t="",n="设计",a="")=>v("back",f+n,a)+"<h1>"+e+"</h1>"+(t||"<i></i>");const C=e=>e?"week="+k(e):"";const q=e=>JSON.stringify([e.updatedAt,e.scope,e.kind,e.index,e.name,e.off,e.sources])
;let M=false,T=null,N=null,R=null,H=false;const P="stream20-design-draft";function F(){try{return JSON.parse(lt.getItem(P)||"null")}catch{return null}}function W(e){if(N?.token===e)N=null;try{
if(F()?.token===e)lt.removeItem(P)}catch{}}function K(e){if(!e.id&&!e.customName)e.name="";e.sources=[];delete e.basis;e.removed=true}function Y(e){
const t=t=>t?.sources?.some(t=>t.id===e.id&&t.type===e.type);if(t(N))K(N);const n=F();if(t(n)){K(n);try{lt.setItem(P,JSON.stringify(n))}catch{try{lt.removeItem(P)}catch{}}}}const $=e=>{
const t=e&&Ua(e);return(t?.raw||t)?.nextThen?.trim()||""};function G(){if(!N)return;try{lt.setItem(P,JSON.stringify(N))}catch{re("草稿暂留在这一页，浏览器没有保存它。")}}function X(e){if(N?.token===e)return N
;const t=F();if(t?.token!==e||!Array.isArray(t.sources))return null;if(t.name===undefined)t.name="";else if(!t.basis&&t.sources.length)t.customName=true;if(t.sources.some(e=>!Ua(e))){K(t);N=t;G()}
return N=t}function Q(t,n){const a=n&&Ua(n),s=a?.raw||a;const i=(s?.nextIf||"").trim();const r=/离开|临走|离馆|离校|走出/.test(i);const o=/出门|出发|离家/.test(i)
;const c=e().enabled(t.places).filter(e=>i.includes(e.name));const l=c.length===1?c[0].id:c.length===0&&/所有出行|每次出门|每次出发/.test(i)?"fixed":"";return{scope:l,kind:r!==o?r?"leave":"before":"",name:$(n),
sources:n?[n]:[]}}function Z(e,t){const n=Ua(t),{scope:a,kind:i}=Q(e,t);return{rev:n.reviewRevision||n.updated||n.edited||n._t||n.at||"legacy",scope:a,kind:i,place:a?s(e,a):""}}function ae(e,t){
if(t.removed)return{removed:true};const n=t.sources[0];if(!n)return null;if(!Ua(n))return{removed:true};const a=Z(e,n),s=t.basis;const i=Q(e,n)
;if(s&&JSON.stringify(s)===JSON.stringify(a)&&(t.customName||t.id||t.name===i.name))return null;return{current:a,fresh:i,ref:n}}function se(e,t,n){const{removed:a,current:r,fresh:o,ref:c}=n
;const d=t.customName||t.customKind||t.customScope;const u=t=>!t?"待选地点":s(e,t);const p=e=>_(u(e.scope))+" · "+i(e.kind)+"<br>"+_(e.name||"尚未填写动作")
;const f=a?"原记录已删除":!t.basis?"旧草稿缺少来源版本":(l[c.type]||"原记录")+"有变动";const m=[];if(!a){if(r.scope!==t.basis?.scope||r.place!==t.basis?.place)m.push("地点");if(r.kind!==t.basis?.kind)m.push("时机")
;if(!t.id&&o.name!==t.name)m.push("动作")}const h=a?"不会带回原文。可以把余下内容另存为独立提醒。":m.length?"请重新核对"+m.join("、")+"。":"请重新核对这条提醒。"
;const y=a?"":c.type==="hyp"?"<p><small>当前假设</small><br>"+_(ee(Ua(c)))+"</p>":"<p><small>按最新复盘</small><br>"+p(o)+"</p>"
;return'<section class="ds-compare" role="alert"><strong>'+f+"</strong>"+g(h)+"<p><small>草稿"+(d?" · 你修改过":"")+"</small><br>"+p(t)+"</p>"+y+'<div class="ds-between">'+v("keep-draft",a?"转为独立草稿":"沿用草稿","","ds-link")+(!a&&c.type!=="hyp"?v("use-source","改用新版","","ds-link"):"")+"</div></section>"
}function ie(e,n,a=""){const s=t();if(e&&!Ua(e))return re("原记录已移除。");const i=N||F();if(e&&!n&&!i?.id&&i?.sources?.some(t=>t.type===e.type&&t.id===e.id)){E("draft="+k(i.token));return}const r=V()
;const o=n?{id:n.id,scope:n.scope,kind:n.kind,name:n.name,index:n.index,base:q(n),sources:e?[e]:[]}:Q(s,e);N={...o,token:r,ws:a,...e?{basis:Z(s,e)}:{}};G();E("draft="+k(r))}function oe(e,t){
const n=Ua(e);if(!n||H)return g(H?"原记录在另一页有变动，刷新后查看。":"原记录已移除。");const a=e.type==="day"?e.id.slice(0,10):n.date;const s=e.type==="event"?n.facts||n.title:e.type==="day"?n.raw?.C?.fact||n.raw?.q1:ee(n)
;const i=e.type==="event"?n.Dres?.hid:n.D?.hid;const r=(e,n)=>v("source",n+p,e,"ds-link",'data-index="'+t+'"')
;return'<div class="ds-source"><div class="ds-between"><span>'+(te(a)?U(a)+" · ":"")+l[e.type]+"</span>"+r(e.type,e.type==="hyp"?"查看假设":"查看原始复盘")+"</div>"+(typeof s==="string"&&s?"<p>"+_(ne(s,130))+"</p>":"")+(i&&S.hyps[i]?'<div class="ds-between"><span>关联假设</span>'+r("linked","查看假设")+"</div><p>"+_(ne(ee(S.hyps[i]),120))+"</p>":"")+"</div>"
}function ce(e,t){const n=t&&z(t,7),a=new Map;function s(s,i,r){if(!s||!s.day||t&&(s.day<t||s.day>=n))return;for(const t of s.actions||[]){const n=a.get(t.id)||{total:0,done:0,rows:[]}
;const o=s.checked?.includes(t.id)||false;n.total++;if(o)n.done++;const c=i?.id&&i!==e.trip?"checkNote:"+JSON.stringify([i.id,r,s.stop||0,t.id]):"";n.rows.push({key:c,day:s.day,place:s.name,
text:t.name,yes:o,phase:r});a.set(t.id,n)}}for(const t of[...S.meta.tripHistory?.trips||[],e.trip].filter(Boolean)){s(t.before,t,"before");for(const e of t.stops||[])s(e,t,"leave")}if(e.trip)s({
day:e.trip.stationDay,name:e.trip.name,actions:e.trip.actions,checked:e.checked},null,"leave");else if(e.packing)s({...e.packing,checked:e.checked},null,"before");return a}
const le=e=>e?"进入检查 "+e.total+" 次 · 已勾选 "+e.done+" 次":"还没有对应的检查记录";function ue(e){const t=e.key&&S.meta[e.key]?.text
;return'<article class="ds-observation"><small>'+U(e.day)+" · "+_(e.place)+" · "+i(e.phase)+" · "+(e.yes?"已勾选":"未勾选")+"</small>"+"<p>"+_(e.text)+"</p>"+(t?'<p class="ds-result">'+_(t)+"</p>":"")+(e.key?v("observe",t?"修改结果":"记下这次的结果",e.key,"ds-link"):"")+"</article>"
}function pe(e){const t=[...ce(e).values()].flatMap(e=>e.rows).filter(e=>e.key).sort((e,t)=>t.day.localeCompare(e.day))
;return O(j("过往检查"),g("这里保留每次出行结束时的动作原文。只有你写下的结果会记在这里。")+(t.map(ue).join("")||g("还没有已结束的出行。")))}function me(e){const t=S.meta[e]?.text||""
;Cr('<div class="ds-note"><h2>这次有什么变化？</h2><p>可以留下一句事实，也可以暂时不判断。</p>'+'<textarea id="ds-feedback" rows="3" aria-label="这次的结果" placeholder="例如，回头时外套还在椅背上。">'+_(t)+"</textarea>"+'<div role="alert"></div><div>'+v("close-note","取消")+v("write-note","保存结果",e,"btn")+"</div>"+(t?"<p>清空后保存可移除这次结果。</p>":"")+"</div>")
;L("#ds-feedback").focus()}async function ve(e){const t=L("#ds-feedback").value.trim();if(!t&&!S.meta[e]){jr();return}M=true;try{await Tr([["meta",e,t?{text:t}:undefined]]);jr();render(true)
;const n=L(".design-detail details");if(n)n.open=true;const a=Array.from(document.querySelectorAll(".design-scroll [data-ds=observe]")).find(t=>t.dataset.key===e)
;a?.closest("article")?.scrollIntoView({block:"nearest"});re(t?"已记下这次的结果。":"已移除这次的结果。")}catch(e){L(".ds-note [role=alert]").textContent=e.message.includes("另一个页面")?e.message:"未能保存，内容仍在这里。"}finally{
M=false}}function ge(t,n){const a=e=>!e.off&&!e.sceneOff;const s=n.filter(e=>!a(e));const i=n.filter(a)
;const o=(e,n)=>n.length?b(e)+n.map(e=>v("detail","<span><small>"+r(t,e)+(e.sceneOff?" · 场景停用":"")+"</small>"+_(e.name)+"</span>"+p,e.id,"ds-row")).join(""):"";const c=[{id:"fixed",name:"所有出行",
items:t.fixed},...t.places];const l=c.map(n=>{const a=n.items.filter(e=>!e.off),s=a.filter(n=>e().item(t,n.id).kind==="thing").length
;return v("template","<span>"+_(n.name)+"</span><small>"+(n.off?"已停用":s+" 件物品 · "+(a.length-s)+" 个动作")+"</small>"+p,n.id,"ds-place")}).join("");const d=N||F()
;const u=d?v("draft","继续上次未提交的设计"+p,d.token,"ds-link"):"";const f='<div class="ds-between">'+v("recent","看看最近的设计"+p,J(B()),"ds-link")+v("past","过往检查"+p)+"</div>"
;return O("<h1>设计</h1>"+v("new",m+"新建设计","","ds-link"),u+o("来自复盘与假设",i.filter(e=>e.sources.length))+o("自己添加",i.filter(e=>!e.template&&!e.sources.length))+b("场景清单")+l+g("点场景管理物品与动作。固定项会加入每次出行。")+o("模板动作",i.filter(e=>e.template&&!e.sources.length))+o("暂时停用",s)+f,"","design-overview")
}function we(e,t,n){const a=t.scope==="fixed"||e.scene===t.scope;const i=t.kind==="before"?e.trip||a&&(e.packing||e.checked.length||e.skipped.length):e.trip&&a
;const r=t.kind==="before"?"下次开始出门核对":t.scope==="fixed"?"生成下一站清单":"下次前往"+s(e,t.scope)
;return(n==="pause"?"已停用":n==="remove"?"已删除":n==="resume"?"已恢复":n==="link"?"已使用已有规则":"已保存")+(t.sceneOff?"。场景恢复后才会出现。":i?"。本次核对不变，"+r+"时生效。":"。"+(e.trip?"本站核对不变。":t.kind==="leave"?"下次前往"+(t.scope==="fixed"?"各站":s(e,t.scope))+"时生效。":""))
}function be(e,t,n){if(!t)return O(j("行为设计"),g("此规则已移除，过去的核对仍保留。"));const a=t.history||[],s=ce(e).get(t.id);const i=t.off?"已停用":t.sceneOff?"场景已停用":"使用中"
;const o=t.sources.map(oe).join("")||g(t.template?"场景模板":t.origin==="source"?"原来源已移除":"自己创建")
;const l="<details><summary>修改历史"+p+"</summary>"+a.slice().reverse().map(t=>"<p><small>"+c(t.at)+" · "+(d[t.op]||"更新")+" · "+r(e,t)+"</small><br>"+_(t.name)+(Number.isInteger(t.index)?" · 第 "+(t.index+1)+" 个动作":"")+"</p>").join("")+(!a.length?g("还没有修改。"):"")+"</details>"
;const u=s?"<details><summary>"+le(s)+p+"</summary>"+s.rows.slice().reverse().map(ue).join("")+"</details>":g(le(s))
;const f=T?.id===t.id?'<p class="design-notice" role="status">'+y+_(T.text)+"</p>":"";const m=R?.id===t.id?ke(e,t,R.op):""
;return O(j("行为设计",v("edit","修改",t.id,"ds-link"),n?"本周":"设计",C(n)),f+'<div class="ds-hero"><small>'+r(e,t)+"　·　"+i+"</small>"+w(_(t.name))+"</div>"+b("来源")+o+b("核对记录")+u+l,m||v("remove","删除",t.id,"ds-danger")+v(t.off?"resume":"pause",t.off?"恢复使用":"暂停使用",t.id,"ds-outline"),"design-detail")
}function ke(e,t,n){const a={remove:"删除",pause:"停用",resume:"恢复"}[n]
;return'<div class="ds-ask"><p>'+a+"后，今后的「"+r(e,t)+"」"+(n==="resume"?t.sceneOff?"在恢复场景后会":"会":"不再")+"列出此动作。已开始的核对、背包和历史不变。</p>"+'<div class="ds-between">'+v("cancel","取消")+v("confirm","确认"+a,t.id,"ds-primary")+"</div></div>"
}function xe(e,t,n){const a=z(n,6),s=ce(e,n);const i=e=>e&&o(e)>=n&&o(e)<=a
;const c=t.filter(e=>s.has(e.id)||(!e.createdAt||o(e.createdAt)<=a)&&(!e.template||e.sources.length||i(e.createdAt))).sort((e,t)=>(t.createdAt||0)-(e.createdAt||0))
;const l=c.map(t=>"<article><small>"+r(e,t)+(i(t.createdAt)?" · 本周新增":"")+(t.off||t.sceneOff?" · 已停用":"")+"</small>"+v("detail",_(t.name)+p,t.id,"ds-name")+g(le(s.get(t.id)))+(R?.id===t.id?ke(e,t,R.op):'<div class="ds-between">'+(i(t.keptAt)?"<small>本周已保留</small>":v("keep","继续保留",t.id,"ds-link"))+v("edit","修改",t.id)+v(t.off?"resume":"pause",t.off?"恢复使用":"暂停使用",t.id)+"</div>")+"</article>").join("")
;return O(j("最近的设计",v("back","设计",""),"周回顾","@week"),"<small>"+U(n)+" — "+U(a)+"</small>"+w("这条提醒，现在还需要吗？")+g("勾选只表示确认。没有出现，可能是这周没去那里。")+(l||g("本周还没有新的设计或检查。")),"","design-week")}function Se(t,a){
if(!a.scope||!a.kind)return g("选好场景和时机，就能看到插入位置。");if(!a.name.trim())return g("写一句检查动作，预览它在清单中的位置。");const o=e().preview(t,a,t.scene)
;const c=n(t).filter(e=>e.id!==a.id&&e.scope===a.scope&&e.kind===a.kind).length;const l=Math.min(c,a.index??c);const d=e().similar(t,a),p=d.some(e=>e.exact)
;const f=c?v("up",u("M12 20V4m-6 6 6-6 6 6"),"","ds-move",'aria-label="上移一个动作" '+(!l?"disabled":""))+v("down",u("M12 4v16m-6-6 6 6 6-6"),"","ds-move",'aria-label="下移一个动作" '+(l===c?"disabled":"")):""
;const m=d.map(e=>{const n=e.exact?e.scope==="fixed"?"通用规则已包含":a.scope==="fixed"?"此地点有相同动作，修改已有规则可扩大范围":"相同动作":e.previous?"与曾用文字一致":e.sameSource?"来自同一记录":"文字相近"
;return'<article class="ds-match"><small>'+n+" · "+r(t,e)+(e.off?" · 已停用":"")+"</small><p>"+_(e.name)+'</p><div class="ds-between">'+(e.sceneOff?g("场景已停用"):v("use",e.off?"恢复已停用规则":"使用已有规则",e.id,"ds-link"))+v("revise","修改已有规则",e.id)+"</div></article>"
}).join("");const h=a.scope==="fixed"?t.scene:a.scope;const y=p?"":f;const w=o.map(e=>"<li"+(e.draft?' class="ds-insert"':"")+"><i></i><span>"+_(e.name)+"</span>"+(e.draft?y:"")+"</li>").join("")
;const b=_(s(t,h))+" · "+i(a.kind)+"核对"
;return(m?'<section class="ds-matches">'+m+(a.sources.length?g("使用或修改已有规则会关联这份来源，保留其他来源。"):"")+"</section>":"")+'<div class="design-preview"><h3>'+b+"</h3><ul>"+w+"</ul>"+g((a.scope==="fixed"?"以此站为例。":"")+"按模板和当前计划预览，实际物品随背包变化。"+(o.length>=15?"清单已较长，可以先简化相近的动作。":""))+"</div>"
}function Ie(e,t){if(!t)return O(j("设计"),g("这份草稿已提交或被放弃。"));const n=t.sources[0],s=t.id&&a(e,t.id);if(t.id&&!s)return O(j("设计"),g("这条设计已被移除，无法继续修改。"),v("abandon","放弃草稿"))
;if(n&&H)return O(j("设计"),g("另一页刚修改了记录，请刷新后核对来源。"),v("abandon","放弃草稿")+v("reload","刷新后核对","","ds-primary"));const r=[{id:"fixed",name:"所有出行"},...e.places.filter(e=>!e.off||e.id===s?.scope)]
;if(!r.some(e=>e.id===t.scope))t.scope="";const o=r.map(e=>'<option value="'+_(e.id)+'" '+(e.id===t.scope?"selected":"")+">"+_(e.name)+(e.off?"（停用）":"")+"</option>").join("")
;const c=e=>v("kind",i(e),e,"",'aria-pressed="'+(t.kind===e)+'"');const d=s?"修改动作":n?"下次提醒我":"新建设计";const u=n?n.type==="hyp"?"来自假设":l[n.type]+"已保存":"";const f="<h1>"+d+"</h1><small>"+u+"</small>"
;const m=ae(e,t)
;const h=(m?se(e,t,m):"")+'<div class="ds-grid"><label>适用场景<select id="design-scope"><option value="">请选择地点</option>'+o+"</select></label>"+'<div><span>出现时机</span><div class="ds-kind">'+c("before")+c("leave")+"</div></div></div>"+'<label class="ds-write">提醒自己做什么<textarea id="design-name" rows="2" placeholder="例如，回头看一眼椅背">'+_(t.name)+"</textarea></label>"+g("这是检查动作，不会放进背包。"+(s?.off?"保存后仍停用。":""))+'<div id="design-result">'+(m?"":Se(e,t))+"</div>"+(!s&&!n?v("things","需要携带物品？去编辑清单"+p,t.scope||e.scene,"ds-link"):"")
;return O(f,h,v("abandon",s?"取消修改":"放弃创建")+(m?v("to-compare","先核对来源","","ds-outline"):v("save",Ee(e,t),"","ds-primary")),"design-edit")}function Ee(t,n){
const a=n.scope&&n.kind&&n.name.trim()?e().similar(t,n):[];return a.some(e=>e.exact)?"查看相同动作":n.id?"确认修改":a.length?"仍然单独创建":"确认加入清单"}function De(){if(!de||!Md)return"<p>正在打开清单…</p>";try{
const e=t(),s=x();const i=te(s.get("from"))?s.get("from"):"";if(s.has("past"))return pe(e);if(s.has("draft"))return Ie(e,X(s.get("draft")));if(s.has("rule"))return be(e,a(e,s.get("rule")),i)
;if(te(s.get("week")))return xe(e,n(e),s.get("week"));return ge(e,n(e))}catch(e){return O("<h1>设计</h1>",g("这份清单暂时无法展示。原记录已保留。"))}}function Oe(){const e=t(),n=N;G()
;document.querySelectorAll("[data-ds=kind]").forEach(e=>e.setAttribute("aria-pressed",String(e.dataset.key===n.kind)));const a=ae(e,n);if(a){const t=L(".ds-compare")
;if(t)t.outerHTML=se(e,n,a);else render(true);return}L("#design-result").innerHTML=Se(e,n);L("[data-ds=save]").textContent=Ee(e,n);L(".design-error").hidden=true}function Ae(e){const t=[]
;for(const n of e){if(!Ua(n)||H)throw Error("原记录已改变，请刷新后重新确认。");const e={event:"events",day:"days",hyp:"hyps"}[n.type],a=n.type==="day"?n.id.slice(0,10):n.id;t.push([e,a,S[e][a]])}return t}
async function je(s,i,r=false){if(M)return;const o=t(),c=i.id&&a(o,i.id);const l=x(),d=l.get("week")||l.get("from")||r&&N.ws||"";const u=location.hash,p=r?N:null;if(p&&ae(o,p))throw Error("请先核对来源变化。")
;if(p?.id&&s==="save"&&(!c||p.base!==q(c)))throw Error("这条设计已经改过。请放弃旧稿，核对最新内容后再编辑。");if(s==="save"&&(!i.kind||!i.scope))throw Error("请先选择地点和出现时机。");const f=e().design(o,s,i)
;const m=new Set(n(o).map(e=>e.id));const h=s==="remove"?c:c?a(f,c.id):n(f).find(e=>!m.has(e.id));const y=Ae(i.sources||[]);M=true;try{if(f!==o)await Tr([["meta",Ad,f]],y,p?[[P]]:[]);T={id:h.id,
text:we(o,h,s)};R=null;if(p)W(p.token);if(location.hash!==u||he)return;if(s==="remove"){E(C(d));re(T.text)}else if(l.get("week")||s==="keep"){render(true);re(s==="keep"?"已保留，检查方式不变。":T.text)
}else if(l.get("rule")===h.id)render(true);else E(I(h.id,d))}finally{M=false}}function Ce(e){const t=/另一个页面|记录已经改变|请选择|请先|已停用|相同动作|已经改过|请写下|已改变|刷新|请检查/.test(e.message)?e.message:"本机保存失败，输入仍在，请重试。"
;const n=L(".design-error");if(!n)return re(t);n.textContent=t;n.hidden=false}async function qe(s){const{ds:i,key:r}=s.dataset;if(M)return;const o=x(),c=o.get("week")||o.get("from")||""
;const l=t(),d=N;if(i!=="confirm")R=null;T=null;if(i==="back"){if(r==="@week"){ye.weekKey=c;location.hash="week"}else E(r)
}else if(i==="draft")E("draft="+k(r));else if(i==="reload")location.reload();else if(i==="to-compare")L(".ds-compare")?.scrollIntoView({block:"start"});else if(i==="keep-draft"||i==="use-source"){
const e=ae(l,d);if(!e||H&&d.sources.length)return render(true);if(e.removed){if(d.sources.length)K(d);delete d.removed}else{d.basis=e.current;if(i==="use-source"){Object.assign(d,e.fresh)
;delete d.index;delete d.customName;delete d.customKind;delete d.customScope}else if(!d.id)d.customName=d.name!==e.fresh.name}G();render(true);if(L(".design-scroll"))L(".design-scroll").scrollTop=0
}else if(i==="past")E("past=1");else if(i==="observe")me(r);else if(i==="close-note")jr();else if(i==="write-note")await ve(r);else if(i==="template"||i==="things")Md.openEditor(r);else if(i==="recent")D(r);else if(i==="new")ie();else if(i==="detail")E(I(r,c));else if(i==="edit"||i==="revise")ie(i==="revise"?d.sources[0]:null,a(l,r),c);else if(i==="source"){
const e=a(l,o.get("rule")).sources[Number(s.dataset.index)];if(H)throw Error("原记录有改动，请刷新。");const t=Ua(e);Wa(r==="linked"?{type:"hyp",id:t?.Dres?.hid||t?.D?.hid}:e)}else if(i==="abandon"){
const e=d.id?I(d.id,d.ws):C(d.ws);W(d.token);E(e)}else if(i==="kind"){if(d.kind!==r){d.kind=r;d.customKind=true;delete d.index;Oe()}}else if(i==="up"||i==="down"){
const e=n(l).filter(e=>e.id!==d.id&&e.scope===d.scope&&e.kind===d.kind).length;d.index=Math.max(0,Math.min(e,(d.index??e)+(i==="up"?-1:1)));Oe();L(".ds-insert")?.scrollIntoView({block:"nearest"})
}else if(i==="save"){if(d.scope&&d.kind&&e().similar(l,d).some(e=>e.exact)){L(".ds-match")?.scrollIntoView({block:"center"});return}await je("save",d,true)}else if(i==="use"){const e=a(l,r)
;await je(e.off?"resume":"link",{id:r,sources:d.sources},true)}else if(i==="keep")await je(i,{id:r});else if(["pause","resume","remove"].includes(i)){R={op:i,id:r,hash:location.hash};render(true)
;L(".ds-ask")?.scrollIntoView({block:"nearest"})}else if(i==="cancel")render(true);else if(i==="confirm"&&R?.hash===location.hash&&r===R.id)await je(R.op,{id:r})}document.addEventListener("click",e=>{
const t=e.target.closest("[data-ds]");if(!t||!t.isConnected)return;e.preventDefault();qe(t).catch(Ce)});document.addEventListener("input",e=>{if(e.target.id==="design-name"&&N){N.name=e.target.value
;N.customName=true;Oe()}});document.addEventListener("change",e=>{if(e.target.id==="design-scope"&&N){N.scope=e.target.value;N.customScope=true;delete N.index;Oe()}});let Me=0,Te=""
;document.addEventListener("stream20:before-render",()=>{Me=L(".design-scroll")?.scrollTop||0});document.addEventListener("stream20:render",()=>{
if(Te===location.hash&&L(".design-scroll"))L(".design-scroll").scrollTop=Me;Te=location.hash;if(R&&R.hash!==Te)R=null});window.addEventListener("storage",e=>{
if(e.key!==h("stream20-source-change"))return;try{if(JSON.parse(e.newValue)?.removed)return}catch{}H=true;if(fe==="design"&&!he)render(true)});return{view:De,start:ie,week:D,forget:Y}})();(()=>{
const e=e=>Array.isArray(e)?e.filter(e=>e&&typeof e==="object"):[];const t=e=>e.map(e=>_(e.name||"名称未保存")).join("、");const n=e=>e.map(e=>_(e.name||"地点未保存")).join(" → ")
;const a=t=>e(t.stops).filter(e=>e.arrived===true);const s=e=>te(e)?e.slice(0,4)+"年"+U(e):"日期未保存";const i=e=>'<p class="trip-hint">'+e+"</p>"
;const r=(e,t)=>'<button type="button" data-trips="'+e+'">'+t+"</button>";const o=new Map([["add","途中添加"],["acquire","已拿到"],["give","已交出"],["return","已归还"],["restore","恢复随身"],["undoAdd","撤销添加"]])
;const c=new Map([["event","单件复盘"],["day","每日复盘"],["hyp","假设"]]);function l(e){if(Number.isFinite(e.departedAt)&&e.departedAt>0){const t=new Date(e.departedAt)
;if(Number.isFinite(t.getTime()))return s(H(t))+" · "+F(t)+" 出发"}return s(e.day)+" · 记录日"}function d(n,a,s,i){const r=e(a.actions),o=e(a.bag).filter(e=>!e.status)
;const l=Array.isArray(a.checked)?new Set(a.checked):null;const d=e=>l?e.filter(e=>l.has(e.id)).length+" / "+e.length:e.length+" 项";const u=e=>!l?"未记录":l.has(e.id)?"已勾选":"未勾选";const p=[]
;if(o.length)p.push("随身 "+d(o));if(r.length)p.push((s==="before"?"出门动作 ":"动作 ")+d(r));if(!p.length)return"";const f=r.map(t=>{const r=n.id&&t.id?"checkNote:"+JSON.stringify([n.id,s,a.stop||0,t.id]):""
;const o=r&&S.meta[r]?.text;const l=i.get(t.id);const d=l?'<a class="trip-rule" href="#design?rule='+encodeURIComponent(t.id)+'" aria-label="查看行为设计，'+_(t.name)+'">查看设计 ›</a>':""
;const p=[...new Set(e(t.refs).map(e=>c.get(e.type)).filter(Boolean))];const f=p.length?"关联"+p.join("、"):t.origin==="source"?"来自复盘或假设":t.origin==="manual"?"自己添加":""
;return'<div class="trip-action"><span>'+u(t)+"</span><div>"+_(t.name)+(o?'<p class="trip-note">'+_(o)+"</p>":"")+(f||d?'<div class="trip-source">'+(f?"<small>"+f+"</small>":"")+d+"</div>":"")+"</div></div>"
}).join("");const m=l?["已勾选","未勾选"]:["未记录"];const h=m.map(e=>{const n=o.filter(t=>u(t)===e);return n.length?'<div class="trip-things"><span>'+e+"</span><div>"+t(n)+"</div></div>":""}).join("")
;return'<details class="trip-checks"><summary>'+(l?"已勾选":"核对项")+" · "+p.join(" · ")+"</summary>"+f+h+"</details>"}function u(t,n,a){const s=Number.isSafeInteger(n.stop)&&n.stop>0?n.stop:""
;const i=_(n.name||"地点未保存");const r=n.arrived===true?"":"<small>未记录到达</small>"
;const c=e(n.events).filter(e=>o.has(e.op)).map(e=>'<p class="trip-event">'+(e.transit&&e.op!=="add"?"途中 · ":"")+o.get(e.op)+" · "+_(e.name||"名称未保存")+"</p>").join("")
;const l=t.version===19&&Array.isArray(n.events)?"":p(n.bag);return'<li class="trip-stop" data-stop="'+s+'"><div class="trip-heading"><h3>'+i+"</h3>"+r+"</div>"+c+l+d(t,n,"leave",a)+"</li>"}
function p(n){const a=e(n);const s=[["途中添加",a.filter(e=>e.added)],["已交出",a.filter(e=>e.status==="given")],["已归还",a.filter(e=>e.status==="returned")]]
;return s.filter(([,e])=>e.length).map(([e,n])=>i("记录状态 · "+e+" "+t(n))).join("")}function f(r){const o=a(r),c=e(r.stops),f=e(r.route);const m=new Map;try{const e=Md.model
;for(const t of e.rules(e.current()))m.set(t.id,t)}catch{}const h=o.length?'<p class="trip-actual">'+n(o)+"</p>":i("未保存到达确认，下方仅列核对记录。")
;const y=f.length>1||f.length&&f[0].scene!==o[0]?.scene?'<p class="trip-planned">原定路线 · '+n(f)+"</p>":"";const v=e(r.departure)
;const g=Array.isArray(r.departure)?'<div class="trip-departure"><h3>出发时携带 <small>'+v.length+" 件</small></h3>"+(v.length?"<p>"+t(v)+"</p>":"")+"</div>":i("这趟没有单独保存出发时的背包。")
;const w=r.before?d(r,r.before,"before",m):"";const b=te(r.day)&&Number.isFinite(r.departedAt)&&r.day!==H(new Date(r.departedAt))?i("出发记录日 · "+s(r.day)):""
;const k=te(r.endedDay)&&r.day!==r.endedDay?" · 记录日 "+U(r.endedDay):"";const x=!Array.isArray(c.at(-1)?.bag)&&Array.isArray(r.bag)?i("结束时随身 · "+(t(e(r.bag).filter(e=>!e.status))||"无"))+p(r.bag):""
;return'<article class="trip-detail"><p class="trip-date"><span>'+l(r)+"</span>"+(o.length?"<span>确认到达 "+o.length+" 站</span>":"")+"</p>"+h+y+b+g+w+'<ol class="trip-stops">'+c.map(e=>u(r,e,m)).join("")+'<li class="trip-end">本次出行已结束'+k+x+"</li></ol></article>"
}function m(t){const s=e(S.meta.tripHistory?.trips).reverse();const o=te(t)?s.filter(e=>e.day===t):s;const c=Dr();let d=0,u=0;function p(s){const m=o[s],h=20
;const y="<header>"+(m&&o.length>1?r("all","‹ "+(te(t)?"当天":"全部")):"<span></span>")+'<h2 tabindex="-1">出行记录</h2>'+r("close","关闭")+"</header>";let v
;if(m)v=f(m);else if(!o.length)v=i(te(t)?"这一天还没有已结束的出行。":"结束一趟出行后，可以在这里回看。");else{const t=o.slice(d,d+h).map((t,s)=>{const i=a(t),o=e(t.stops);const c=i.length?n(i):o.length?"核对记录 · "+n(o):"未保存站次"
;return r(d+s,"<small>"+l(t)+"</small><span>"+c+"</span>")}).join("")
;v='<div class="trip-list">'+t+'</div><div class="trip-pages">'+(d?r("newer","较新出行"):"")+(d+h<o.length?r("older","更早出行"):"")+"</div>"}
Cr('<section class="trip-archive" aria-label="出行记录">'+y+v+"</section>");const g=c.querySelector(".trip-archive");g.querySelector("h2").focus({preventScroll:true});c.scrollTop=m?0:u
;g.addEventListener("click",e=>{const t=e.target.closest("[data-trips]");if(!t)return;const n=t.dataset.trips;if(n==="close")return jr();if(n==="all")return p(-1);if(n==="older"||n==="newer"){u=0
;d+=n==="older"?h:-h;return p(-1)}u=c.scrollTop;p(Number(n))})}p(te(t)&&o.length>1?-1:0)}document.addEventListener("click",e=>{const t=e.target.closest("[data-trip-history]")
;if(t&&t.isConnected)m(t.dataset.tripHistory)})})();function _d(e){const t=e.find(([e,t])=>e==="meta"&&t==="planning");const n=S.meta.planning||{}
;if(!t&&!e.some(([e,t,n])=>e==="days"&&JSON.stringify(S.days[t]?.plan)!==JSON.stringify(n?.plan)))return;const a=t?t[2]:{...n},s=B();if(!a?.tasks)return
;const i=new Map(e.filter(e=>e[0]==="days").map(e=>[e[1],e[2]]));const r=new Set([...a.tasks,...n.tasks||[]].map(e=>e.day).filter(e=>e>s));const o=(e,t,n)=>({primary:e.primary?.[t]||"",
tasks:(e.tasks||[]).filter(e=>e.day===t&&!e.cancelled&&!e.done).map(e=>{const a=[t,z(t,1)].flatMap(t=>((n.has(t)?n.get(t):S.days[t])?.plan||[]).filter(t=>t.taskId===e.id));return{id:e.id,
title:e.title,slot:a.length?a[0].start+"–"+a.at(-1).end:"",first:e.first||""}})});for(const s of r){const r=o(a,s,i);if(JSON.stringify(r)===JSON.stringify(o(n,s,new Map)))continue
;if(!t&&!e.some(e=>e[0]==="meta"&&e[1]==="planning"))e.push(["meta","planning",a]);a.prepared={...a.prepared};if(r.tasks.length)a.prepared[s]={...r,at:Date.now()};else delete a.prepared[s]
;if(!Object.keys(a.prepared).length)delete a.prepared}}function Rd(e,t){if(e>B())return"";const n=S.meta.planning||{},a=(n.tasks||[]).filter(t=>t.day===e);const s=(n.moves||[]).filter(t=>t.from===e)
;const i=(S.meta.reflows?.records||[]).filter(t=>t.day===e);const r=n.prepared?.[e],o=S.meta.reflows?.original?.[e];const c=r?.tasks||o?.tasks||[]
;const l=Object.values(S.meta.interruptions?.byTask||{}).flat().filter(t=>t.at&&B(new Date(t.at))===e);const d=[...t.tl||[],...t.tlShort||[]],u=d.reduce((e,t)=>e+ar(t),0)
;const p=e=>d.filter(t=>t.taskId===e).reduce((e,t)=>e+ar(t),0);const f=Object.values(S.hyps).filter(t=>t.created===e||t.ev?.some(t=>t.date===e));let m=[],h=false;try{
if(Md)m=Md.model.rules(Md.model.current()).filter(t=>t.createdAt&&B(new Date(t.createdAt))===e)}catch{h=true}const y=S.meta.tripHistory?.trips?.some(t=>t.day===e)
;if(!(y||h||a.length||s.length||l.length||i.length||f.length||m.length||c.length||u))return"";const v=(e,t)=>"<p><small>"+_(e)+"</small><span>"+_(t)+"</span></p>";const g=r?.primary||n.primary?.[e]
;let w="";if(c.length){w+="<h3>"+(r?"提前安排 · "+U(B(new Date(r.at)))+" "+F(r.at):"首次重排前")+"</h3>";for(const e of c.slice().sort((e,t)=>(e.slot||"99").localeCompare(t.slot||"99"))){
const t=(o?.parts||[]).filter(t=>t.row.taskId===e.id);const n=r?e.slot:t.length?t[0].row.start+"–"+t.at(-1).row.end:"";w+=v(n||"未定时",(e.id===r?.primary?"最重要 · ":"")+e.title)}}if(a.length||s.length){
w+="<h3>完成与去向</h3>";for(const e of a){const n=p(e.id)
;w+=v(e.done?"已完成":e.cancelled?"已取消":(t.plan||[]).some(t=>t.taskId===e.id&&t.flex===false)?"未标完成":"未完成",(!r&&e.id===g?"当前重点 · ":"")+e.title+(n?" · "+sr(n):""))}
for(const e of s)w+=v("已改期",e.title+" → "+U(e.to)+(e.at?" · "+F(e.at)+" 调整":"")+(p(e.id)?" · "+sr(p(e.id)):""))}if(l.length||i.length)w+="<h3>中断与调整</h3>";for(const t of l){
const a=(n.tasks||[]).find(e=>e.id===t.taskId)?.title||"当时的任务";const s={pending:"待继续",resumed:(t.closedAt?(B(new Date(t.closedAt))===e?"":U(B(new Date(t.closedAt)))+" ")+F(t.closedAt)+" ":"")+"已继续",
done:"已完成",cancelled:"已取消",replaced:"已更新"}[t.status]||"已结束等待";w+=v(F(t.at)+" 中断",a+" · "+s+(t.note?"\n"+t.note:""))}for(const e of i){
w+=v(F(e.at)+" 调整",(e.rows||[]).filter(e=>e.changed).map(e=>e.title+"　"+(e.before||"未定时")+" → "+(e.after||"暂不安排")).join("\n")+(e.undoneAt?"\n"+F(e.undoneAt)+" 已撤销":""))}
if(f.length||m.length)w+="<h3>假设、证据与提醒</h3>";for(const t of f){w+=v("当前假设",ee(t));for(const n of t.ev||[])if(n.date===e)w+=v(n.kind==="sup"?"支持":"反例",an(n))}if(h)w+=v("提示","暂时读不到清单，其他记录仍可查看。")
;for(const e of m)w+=v("新增提醒",e.name+(e.off||e.sceneOff?"（已停用）":""))
;w+='<div class="trace-links">'+(y?'<button type="button" data-trip-history="'+_(e)+'">当日出行 ›</button>':"")+'<a href="#tl?date='+e+'">查看时序 ›</a>'+(f.length?'<a href="#hyps">假设 ›</a>':"")+(m.length?'<a href="#design">设计 ›</a>':"")+"</div>"
;return'<details class="trace-day"'+yi("trace:"+e)+"><summary>计划与实际<span>"+(u?"已记 "+sr(u):"展开回看")+"</span></summary><div>"+w+"<small>时长按自然日汇总已存时段，含短记录。计划按凌晨 4 点分日。</small></div></details>"}
function Hd(){return Md?Nd.home():'<section class="card">清单资源未加载，请检查本地应用文件。<a href="#review">去复盘</a></section>'}function Pd(e,t){if(e===B())return(new Date).toISOString()
;const n=e.split("-").map(Number),a=/^(\d{1,2}):(\d{2})/.exec(t||"")||[0,"12","00"];return new Date(n[0],n[1]-1,n[2],+a[1],+a[2]).toISOString()}function Bd(){if(!de){re("还在打开记录本，稍等几秒再存。");return false
}return true}function zd(e){const t=B();return e>t?"eve":e===t?"morning":"late"}async function Jd(e,t,n=false,a="",s=false){if(!he||ye.reviewSaving||he.data._reviewConflict||!Bd())return
;const i=he,r=i.type+":"+i.key;ye.reviewSaving=true;L("#workspace").inert=true;try{await Tr(e,[],[[N,r]])}catch(e){if(he===i&&he.dirty)ls()
;re(e.message?.includes("另一个页面")?e.message:"复盘保存失败，文字还在，请重试。");return}finally{ye.reviewSaving=false;L("#workspace").inert=false}Tt(s?t:null);if(s&&!await Mt(t))a="已从本机记录删除，旧备份或草稿未能清理。";if(he!==i){
if(ve[r]===i.data){delete ve[r];Ct()}return}Ya();ye.skipOpen=false;ye.deleteReview=null;if(t.type==="day")me=t.id.slice(0,10);render();window.scrollTo(0,0);if(!n){re(a||"复盘已保存。");return}try{
await Ld.start(t)}catch{re("复盘已保存，可从原文重新打开提醒预览。")}}const A={remind(){if(!he||ye.reviewSaving||!["evening","event","min"].includes(he.type))return;if(!he.dirty){const e=he.type==="event"?{type:"event",
id:he.key}:{type:"day",id:S.days[he.key]?.evening?.sourceId||he.key};if(Ua(e)&&!ve[he.type+":"+he.key]){Ya();render();return Ld.start(e)}}return A[as[he.type]](true)},savedRemind(e){
if(ye.reviewSaving)return;const{type:t,id:n}=e.dataset,a={type:t,id:n};if(!Ua(a))return re("原记录已删除。");if(he?.dirty&&Ya(true)===false)return;return Ld.start(a)},reviewDesigns(e){
if(he?.dirty&&Ya(true)===false)return;return Ld.week(e.dataset.key)},loadReviewDraft(){if(he)Va(he.type,he.key)},discardOldReview(){if(!he)return;const{type:e,key:t}=he;Ya()
;if(e==="event"&&!S.events[t])return render();Va(e,t)},askDeleteDay(){ye.deleteReview=he.key;render()},cancelDeleteDay(){ye.deleteReview=null;render()},deleteDayReview(){
if(!he||ye.deleteReview!==he.key)return;const e=he.key,t=G(e);if(!t.evening)return;const n=t.evening.sourceId||e;t.evening=null;return Jd([["days",e,t]],{type:"day",id:n},false,"当天复盘已删除。",true)},
theme(e){Rs.theme=e.dataset.v;fa();ma(Rs.theme);render()},monthFinish(e){const t=!ye.open.has("month:finish");hi("month:finish",t);e.setAttribute("aria-expanded",String(t))
;L("#month-finish").hidden=!t},monthInfo(e){const t=!ye.open.has("month:info");hi("month:info",t);e.setAttribute("aria-expanded",String(t));L("#month-info").hidden=!t},summaryClose(){Ra()},
dismissReminder(e){const t=B(),n=Rs.predDismiss;Rs.predDismiss={date:t,types:Array.from(new Set((n&&n.date===t&&Array.isArray(n.types)?n.types:[]).concat(e.dataset.v)))};fa();render()},
reviewExcerpt(e){const t="excerpt:"+e.dataset.key,n=!ye.open.has(t);hi(t,n);L("#review-excerpt").classList.toggle("expanded",n);e.textContent=n?"收起摘录":"展开摘录";e.setAttribute("aria-expanded",String(n))
},reviewMenu(e){const t=L("#day-actions");t.dataset.key=e.dataset.key;t.dataset.from="review";t.showModal()},summaryMenu(){if(!ye.moreDay)return;const e=L("#day-actions");e.dataset.key=ye.moreDay
;e.dataset.from="summary";e.showModal()},hypMenu(e){Ja(e.dataset.id)},hypMenuClose(){za()},hypFilter(e){ye.hypFilter=e.dataset.v;render()},dayActionsClose(){Ba()},summaryWord(){
const e=L("#day-actions").dataset.key;Ba();A.wordDay({dataset:{key:e}})},summaryCopy(){const e=L("#day-actions").dataset.key;Ba();if(L("#day-actions").dataset.from!=="review")Ra(true,false);A.copy({
dataset:{key:e}})},moreOpen(e){const t=e.dataset.key,n=e.dataset.section;if(!te(t)||!Object.prototype.hasOwnProperty.call(Vn,n))return;ye.moreReturn={day:t,section:n,scroll:window.scrollY,
month:ye.moreMonth};history.replaceState(null,"",$n(t));location.hash=$n(t,n)},moreBack(e){const t=e.dataset.key,n=ye.moreReturn;if(n&&n.day===t&&n.section===e.dataset.section)history.back();else{
history.replaceState(null,"",$n(t));$d()}},fold(e){Bs(e,e.getAttribute("aria-expanded")!=="true")},capExpand(e){const t=e.getAttribute("aria-expanded")!=="true"
;document.querySelectorAll('[data-act="capExpand"]').forEach(t=>{if(t!==e&&t.getAttribute("aria-expanded")==="true")Bs(t,false)})
;Array.from(ye.open).filter(e=>e.startsWith("cap:")).forEach(e=>ye.open.delete(e));Bs(e,t)},deleteCap(e){Zs(e.dataset.key,e.dataset.id)},async undoCap(){if(qr.undo){const e=qr.undo
;clearTimeout(e.timer);qr.undo=null;Qs();try{await e.run()}catch{re("撤销失败。")}}else ti()},weekPick(e){bs=false;Os(e.dataset.key)},weekMove(e){Ls(+e.dataset.v)},captureToggle(e){
const t=document.getElementById(e.getAttribute("aria-controls"));if(!t)return;const n=e.getAttribute("aria-expanded")!=="true";hi(e.dataset.uiOpen,n);t.hidden=!n
;e.setAttribute("aria-expanded",String(n));e.querySelector(".capture-label").textContent=n?e.dataset.closeLabel:e.dataset.openLabel;e.querySelector(".capture-sign").textContent=n?"−":"＋"},open(e){
const t=null;if(e.dataset.type==="evening"||e.dataset.type==="min"||e.dataset.type==="morning")Va(e.dataset.type,e.dataset.key,t)},writingStep(e){const t=L("#writing-"+e.dataset.v);if(t){t.focus({
preventScroll:true});t.scrollIntoView({block:"start",behavior:xs()?"auto":"smooth"})}},cancel(){if(Ya(true)===false)return;if(fe==="week"){location.hash="#more";return}render();window.scrollTo(0,0)},
pick(e){if(!he)return;let t=e.dataset.v;if(/^\d+$/.test(t)&&e.dataset.f==="inten")t=+t;const n=se(he.data,e.dataset.f)
;ae(he.data,e.dataset.f,n===t?["D.op","D.str","hypKind"].includes(e.dataset.f)?n:"":t);he.dirty=true;ve[he.type+":"+he.key]=he.data;qt();render()},tog(e){if(!he)return
;const t=(se(he.data,e.dataset.f)||[]).slice(),n=e.dataset.v,a=t.indexOf(n);if(a>=0)t.splice(a,1);else t.push(n);ae(he.data,e.dataset.f,t);he.dirty=true;ve[he.type+":"+he.key]=he.data;qt();render()},
more(){he.data.more=true;render();const e=L("#f-quote");if(e)e.focus()},moment(e){const t=e.dataset.v,n=he.data;n.C=n.C||{};n.C.src=n.C.src===t?"":t;if(t.startsWith("cap:")&&n.C.src===t){
const e=S.days[he.key],a=e&&(e.caps||[]).find(e=>e.id===t.slice(4));if(a){if(!n.C.fact)n.C.fact=a.fact||"";if(!n.C.quote)n.C.quote=a.quote||"";if(!n.C.body)n.C.body=(a.body||[]).join("、")
;if(!n.C.did)n.C.did=[a.did,a.wanted&&"想做没做："+a.wanted].filter(Boolean).join("；");if(!n.C.care)n.C.care=a.care||""}}if(t.startsWith("pred:")&&n.C.src===t){
const e=(S.days[he.key].preds||[]).find(e=>e.id===t.slice(5));if(e&&!n.C.fact)n.C.fact=n.R[e.id]&&n.R[e.id].a?"预测「"+e.text+"」，实际："+n.R[e.id].a:""}he.dirty=true;ve[he.type+":"+he.key]=n;qt();render()},
testHyp(e){const t=S.hyps[e.dataset.id];if(!t)return;const n=he.data;if(n.hid===t.id){n.hid=null}else{n.hid=t.id;n.specific=ee(t).replace("我可能会","我会")}he.dirty=true;ve[he.type+":"+he.key]=n;qt()
;render()},async saveMorning(){if(!Bd())return;const e=he.key,t=he.data,n=G(e),a=(new Date).toISOString(),s=zd(e);if(![t.change,t.emotion,t.specific].some(e=>e?.trim())){re("至少写一条新预测。");return}
n.preds??=[];[["change",t.change],["emotion",t.emotion],["specific",t.specific]].forEach(e=>{const i=(e[1]||"").trim();if(i)n.preds.push({id:V(),kind:e[0],text:i,
hid:e[0]==="specific"?t.hid||null:null,at:a,src:s,result:"",actual:""})});if(!n.preds.length){re("至少写一条。");return}if(ye.predSaving)return;const i=he;ye.predSaving=true;L("#workspace").inert=true;try{
await Tr([["days",e,n]],[],[[N,"morning:"+e]]);if(he===i){Ya();render()}re("存好了。晚上见。")}catch(e){re(e.message||"预测未保存，文字还在。")}finally{ye.predSaving=false;L("#workspace").inert=false}},delPred(e){
if(!Bd())return;const t=G(e.dataset.key);t.preds=t.preds.filter(t=>t.id!==e.dataset.id);Et("days",e.dataset.key,t).catch(()=>{});render()},async saveEvening(e=false){if(!Bd())return
;const t=he.key,n=Y(he.data),a=G(t),s=(new Date).toISOString(),i=a.evening&&a.evening.mode==="std"?a.evening:null;Fd(a,n.R);delete n._reviewBase;const r={...i,reviewRevision:V(),
sourceId:i?i.sourceId||t:t+"|"+V(),mode:"std",at:i?i.at:s,edited:i?s:null,after:n.after||"",surprise:(n.surprise||"").trim(),raw:n,D:i?i.D:null,E:i?i.E:null};const o=[];if(!i||!i.D||i.D.op==="none"){
r.D=Ud(t,n.D,o)}r.E=Wd(t,n.E,i&&i.E,o);a.evening=r;delete a.skip;a.skip=null;return Jd([["days",t,a],...o],{type:"day",id:r.sourceId},e===true,Kd(r.D))},async saveMin(e=false){if(!Bd())return
;const t=he.key,n=Y(he.data),a=G(t),s=(new Date).toISOString(),i=a.evening&&a.evening.mode==="min"?a.evening:null;Fd(a,n.R);delete n._reviewBase;const r={...i,reviewRevision:V(),
sourceId:i?i.sourceId||t:t+"|"+V(),mode:"min",edited:i?s:null,at:i?i.at:s,late:t<B(),after:n.after||"",raw:n,D:i?i.D:null};const o=[]
;if((!i||!i.D||i.D.op==="none")&&((n.D.sit||"").trim()||(n.D.rea||"").trim()))r.D=Ud(t,{op:"new",sit:n.D.sit,rea:n.D.rea,review:r.sourceId},o);a.evening=r;a.skip=null;return Jd([["days",t,a],...o],{
type:"day",id:r.sourceId},e===true,Kd(r.D))},skipOpen(){ye.skipOpen=!ye.skipOpen;render()},async skip(e){if(!Bd())return;const t=G(e.dataset.key);t.skip={reason:e.dataset.v,at:(new Date).toISOString()
};ye.skipOpen=false;render();try{await Et("days",e.dataset.key,t);re("留白也收好了。下次想写时再来。")}catch(e){}},async saveCap(){if(!Bd()||!he||he.type!=="capture"||ye.capSaving)return;const e=Y(he.data)
;if(!(e.fact||"").trim()&&!(e.quote||"").trim()&&!(e.emos||[]).length){re("至少写一句发生了什么，或者点一个情绪。");return}const t=he.key!=="new"
;const n=B(),a=t?he.key.split("|")[0]:me>n?n:me,s=t?he.key.split("|")[1]:V();const i=G(a),r=i.caps.find(e=>e.id===s);const o={...r,id:s,at:r?r.at:Pd(a,e.time),fact:(e.fact||"").trim(),emos:e.emos||[],
inten:e.inten||0,quote:(e.quote||"").trim(),body:e.body||[],did:(e.did||"").trim(),wanted:(e.wanted||"").trim(),care:(e.care||"").trim(),tags:e.tags||[],hyp:e.hyp&&S.hyps[e.hyp]?e.hyp:null,
hypKind:e.hypKind==="con"?"con":"sup"};o.done=!!(o.quote||o.care);i.caps=r?i.caps.map(e=>e.id===s?o:e):i.caps.concat([o]);const c=ln(a,o,r);const l=he;ye.capSaving=true
;const d=L('[data-act="saveCap"]');if(d){d.disabled=true;d.textContent="正在保存…"}try{await Tr([["days",a,i],...c],[],[[N,l.type+":"+l.key]]);delete ve[l.type+":"+l.key];Ct();if(!t)Hs()
;ye.capSaving=false;if(he===l){he=null;ye.fresh=s;fe="capture";me=a;if(location.hash!=="#capture")history.replaceState(null,"","#capture");Xs();render();const e=L("#f-fact");if(e){e.focus({
preventScroll:true});Ys()}}re(o.hyp?"记下了，也给 "+Gt(S.hyps[o.hyp])+" 记了一条"+(o.hypKind==="con"?"反例":"支持")+"。":"记下了。")}catch(e){ye.capSaving=false;if(he===l)render();re("这次没存好，内容还在，请稍后再试。")}},editCap(e){
const t=e.dataset.key,n=S.days[t],a=n&&n.caps.find(t=>t.id===e.dataset.id);if(!a)return;he=null;fe="capture";if(location.hash!=="#capture")history.replaceState(null,"","#capture")
;const s="capture:"+t+"|"+a.id;he={type:"capture",key:t+"|"+a.id,data:ve[s]?Y(ve[s]):Object.assign(Y(a),{more:true}),dirty:false};render();window.scrollTo(0,0)},delCap(){
if(!he||he.type!=="capture"||he.key==="new")return;const e=he.key.split("|");Zs(e[0],e[1])},async saveWeek(){if(!Bd()||!he||ye.reviewSaving)return;const e=he.key,t=he,n=Y(he.data)
;n.at=(new Date).toISOString();ye.reviewSaving=true;try{await Tr([["weeks",e,n]],[],[[N,"week:"+e]]);if(he===t){delete ve["week:"+e];Ct();he.dirty=false;render()}re("已保存周复盘。")}catch(e){
re(e.message||"未能保存周复盘，文字还在。")}finally{ye.reviewSaving=false}},weekNav(e){ls();const t=z(he.key,+e.dataset.v);ye.weekKey=t;he=null;render()},goWeek(e){ye.weekKey=e.dataset.key;he=null
;if(location.hash==="#week"){fe="week";render()}else location.hash="#week"},hypNew(){ye.hypNew||={};render();L("#hn-sit")?.focus()},hypNewCancel(){ye.hypNew=false;yn();render()},async hypNewSave(){
const e=L("#hn-sit").value.trim(),t=L("#hn-rea").value.trim(),n=L("#hn-ev").value.trim();if(!e||!t)return re("情境和反应都要写。");const a=en({no:Zt(),sit:e,rea:t,ev:n?[{date:B(),kind:"sup",note:n,str:"strong"
}]:[]});return wn([["hyps",a.id,a],["meta","counters",{...S.meta.counters,hypSeq:a.no}]],()=>{ye.hypNew=false;ye.hypFilter="test"},"加进清单了，编号 "+Gt(a)+"。")},hypAct(e){za(false);const{id:t,v:n}=e.dataset
;if(ye.hypOpen?.id!==t||ye.hypOpen.act!==n){if(gn())return;ye.hypOpen={id:t,act:n,str:"strong"}}render();const a=Array.from(document.querySelectorAll("[data-hyp-id]")).find(e=>e.dataset.hypId===t)
;(L("#hx-note")||L("#hx-text")||L("#ex-note")||a?.querySelector('.inline [data-act="hypClose"]'))?.focus()},hypStr(e){if(ye.hypOpen)ye.hypOpen.str=e.dataset.v;yn();render();L("#hx-note")?.focus()},
hypClose(){if(ye.hypOpen?.ei!=null&&gn())return;ye.hypOpen=null;yn();render()},evEdit(e){if(ye.hypOpen?.ei!=null&&gn())return;const t=ye.hypOpen,n=t&&S.hyps[t.id],a=+e.dataset.i,s=n&&(n.ev||[])[a]
;if(!s)return;t.ei=a;t.del=null;t.fp=JSON.stringify(s);t.draft={date:s.date||B(),kind:s.kind==="con"?"con":"sup",str:s.str==="weak"?"weak":"strong",note:an(s)};render();const i=L("#ex-note")
;if(i)i.focus()},evPick(e){fn();const t=ye.hypOpen;if(!t||!t.draft)return;t.draft[e.dataset.f]=e.dataset.v;yn();render()},evDelAsk(e){if(ye.hypOpen?.ei!=null&&gn())return
;const t=ye.hypOpen,n=t&&S.hyps[t.id],a=+e.dataset.i,s=n&&(n.ev||[])[a];if(!s)return;t.del=a;t.ei=null;t.fp=JSON.stringify(s);render()},evCancel(){const e=ye.hypOpen;if(e){e.ei=null;e.del=null
;delete e.draft;delete e.fp}yn();render()},async evSave(){if(!Bd())return;fn();const e=ye.hypOpen;if(!e||e.ei==null)return;const t=e.draft||{};if(!/^\d{4}-\d{2}-\d{2}$/.test(t.date||"")){re("日期没填好。")
;return}const n=mn(e.ei);if(!n)return;const{o:a,h:s,cur:i}=n,r=a.ei;if(t.date!==i.date&&t.date>B()){re("日期不能是以后的日子。");return}const o=Object.assign({},i,{date:t.date,kind:t.kind==="con"?"con":"sup",
str:t.str==="weak"?"weak":"strong",note:(t.note||"").trim()});if(typeof i.src==="string"&&i.src.startsWith("review:")){if(o.note.trim()===an(i).trim())o.note=i.note;else delete o.src}
if(JSON.stringify(o)===JSON.stringify(i)){a.ei=null;render();re("没有改动。");return}if(i.src?.startsWith("arc:"))delete o.src;s.ev=s.ev.slice();s.ev[r]=o;s.updated=(new Date).toISOString()
;const c=[["hyps",s.id,s]],l=dn(i);if(l&&l.cap.hyp===s.id&&o.kind!==i.kind){const e=Y(S.days[l.k]);e.caps=e.caps.map(e=>e.id===l.id?Object.assign({},e,{hypKind:o.kind}):e);c.push(["days",l.k,e])}
return wn(c,()=>{a.ei=null;delete a.draft;delete a.fp},"改好了。")},async evDel(){if(!Bd())return;const e=ye.hypOpen;if(!e||e.del==null)return;const t=mn(e.del);if(!t)return;const{o:n,h:a,cur:s}=t,i=n.del
;a.ev=a.ev.filter((e,t)=>t!==i);a.updated=(new Date).toISOString();const r=[["hyps",a.id,a]],o=dn(s);if(o&&o.cap.hyp===a.id){const e=Y(S.days[o.k])
;e.caps=e.caps.map(e=>e.id===o.id?Object.assign({},e,{hyp:null}):e);r.push(["days",o.k,e])}return wn(r,()=>{n.del=null;delete n.fp;if(!a.ev.length)ye.hypOpen=null},"删掉了这条证据。")},async hypEv(e){
const t=Y(S.hyps[e.dataset.id]);if(!t)return;const n=L("#hx-note").value.trim(),a=ye.hypOpen?.str==="weak"?"weak":"strong",s=e.dataset.v;t.ev=(t.ev||[]).concat([{date:B(),kind:s,note:n,str:a}])
;t.updated=(new Date).toISOString();return wn([["hyps",t.id,t]],()=>{ye.hypOpen=null},s==="con"?"反例记下了。":"支持证据已保存。")},async hypStatus(e){za();if(gn())return;const t=Y(S.hyps[e.dataset.id])
;if(!t)return;t.status=e.dataset.v;t.updated=(new Date).toISOString();return wn([["hyps",t.id,t]],()=>{ye.hypOpen=null})},async hypRevise(e){if(!Bd())return;const t=Y(S.hyps[e.dataset.id])
;if(!t)return;const n=(L("#hx-text").value||"").trim();if(!n){re("改写后的版本不能是空的。");return}if(Dn(n,ee(t))){re("还没改动。");return}const a=B();tn(t,a);t.text=n;t.sit=null;t.rea=null;t.ev=[];t.revisedOn=a
;t.verBy=null;t.status="test";t.updated=(new Date).toISOString();t.reviewRevision=V();return wn([["hyps",t.id,t]],()=>{Tt();ye.hypOpen=null},Gt(t)+" 已改写，原文保留在历史中。")},async hypDel(e){
const t=e.dataset.id;return wn([["hyps",t]],async()=>{ye.hypOpen=null;const e={type:"hyp",id:t};Tt(e);if(!await Mt(e))re("已删除，旧备份未能清理。")})},logOpen(e){
ye.logOpen=ye.logOpen===e.dataset.key?null:e.dataset.key;render()},copy(e){const t=e.dataset.key;Oi((xi(t)||"【复盘日 "+t+" "+K(t)+"】\n今天还没有记录。")+"\n\n"+Si()+"\n\n"+Ii+"\n"+Di)},copyAll(){
const e=Vt().filter(e=>e<=B()).sort();Oi(e.map(xi).filter(Boolean).join("\n\n")+"\n\n"+Si())},closeCopy(){ye.copy=null;render()},newEvent(){Va("event","new")
;if(he&&he.type==="event"&&!S.events[he.key]&&!he.data.capRef&&me<=B()){he.data.date=me;render()}},selDay(e){Os(z(me,+e.dataset.v))},selToday(){Os(js())},calToggle(){ye.cal=!ye.cal
;ye.calMonth=me.slice(0,7);render()},calMonth(e){const t=+e.dataset.v;if(e.dataset.mode==="pick"){ye.calMonth=Zn(ye.calMonth||me.slice(0,7),t);render()
;const e=L('#day-picker [data-act="calMonth"][data-v="'+t+'"]');if(e&&!e.disabled)e.focus({preventScroll:true});ta("#day-picker .calendar-grid, #day-picker .calhead > span",t);return}Ha(t)},
calPick(e){const t=e.dataset.key;if(e.dataset.mode==="pick"){ye.cal=false;if(t===me)render();else Os(t);L("#day-label").focus({preventScroll:true});return}_a(t)},goDay(e){const t=e.dataset.key
;me=t>z(B(),1)?B():t;ye.cal=false;const n="#"+e.dataset.v;if(location.hash===n)$d();else location.hash=n},eventFromCap(e){const t=Wt(e.dataset.key,e.dataset.id)
;Va("event",t?t.id:"new|"+e.dataset.key+"|"+e.dataset.id)},editEvent(e){Va("event",e.dataset.id)},evCap(e){const t=e.dataset.v.split("|");$t(he.data,t[0],t[1]);he.dirty=true
;ve[he.type+":"+he.key]=he.data;qt();render()},delEventAsk(){he.data._del=true;render()},delEventNo(){he.data._del=false;render()},async delEvent(){if(!he||he.type!=="event"||!S.events[he.key])return
;const e=he.key,t=[["events",e]],n=Yt(S.events[e].capRef);if(n?.c.reviewId===e){const e=G(n.k);delete e.caps.find(e=>e.id===n.c.id).reviewId;t.push(["days",n.k,e])}return Jd(t,{type:"event",id:e
},false,"已删除单件复盘。",true)},async saveEvent(e=false){if(!Bd())return;const t=Y(he.data),n=B(),a=S.events[he.key]||null;const s=(t.title||"").trim(),i=(t.facts||"").trim();if(!s&&!i){re("至少写一句是什么事。")
;return}const r=a?a.id:V(),o=(new Date).toISOString();let c=/^\d{4}-\d{2}-\d{2}$/.test(t.date||"")?t.date:n;if(c>n)c=n;const l=[];const d=a&&a.Dres&&a.Dres.op!=="none"?a.Dres:Ud(c,t.D,l)
;const u=e=>(e||"").trim();const p={...a,reviewRevision:V(),id:r,date:c,created:a?a.created:o,updated:o,capRef:t.capRef||null,title:s||i.slice(0,30),facts:i,quote:u(t.quote),emos:t.emos||[],
inten:t.inten||0,body:t.body||[],expect:u(t.expect),gap:u(t.gap),fork:u(t.fork),alt:u(t.alt),why:u(t.why),care:u(t.care),friend:u(t.friend),nextIf:u(t.nextIf),nextThen:u(t.nextThen),after:t.after||"",
D:t.D,Dres:d};p.done=!!(p.fork||p.care||p.nextThen||d&&d.op!=="none");if(!a&&p.capRef){const e=Yt(p.capRef);if(e){if(Wt(e.k,e.c.id))return re("这条随手记已有复盘，请打开原文。");const t=G(e.k)
;t.caps.find(t=>t.id===e.c.id).reviewId=r;l.push(["days",e.k,t])}}return Jd([["events",r,p],...l],{type:"event",id:r},e===true,Kd(d))},async wordEvent(e){const t=S.events[e.dataset.id];if(!t)return
;if(!ge){re("这里不能保存文件，可以先用「复制给 Claude」把文字留下来。");return}let n;try{n=Yi(zi(t))}catch(e){re("生成 Word 时出错了，先用「复制给 Claude」把文字留下来。");return}
const a=String(t.title||"").replace(/[\\\/:*?"<>|\s]+/g,"").slice(0,14);try{await ge.save({filename:"单件复盘-"+t.date+(a?"-"+a:"")+".docx",data:n});re("Word 保存好了。")}catch(e){
if(e&&e.code==="declined")return;re("没保存成功，可以先用「复制给 Claude」把文字留下来。")}},copyEvent(e){const t=S.events[e.dataset.id];if(t)Oi(Ji(t)+"\n\n"+Si()+"\n\n"+Fi+"\n"+Di)},async wordDay(e){if(!ge){
re("这里不能保存文件，可以先用「复制给 Claude」把文字留下来。");return}const t=e.dataset.key;let n;try{n=Yi(_i(t))}catch(e){re("生成 Word 时出错了，先用「复制给 Claude」把文字留下来。");return}try{await ge.save({filename:"复盘-"+t+".docx",data:n})
;re("Word 保存好了。")}catch(e){if(e&&e.code==="declined")return;if(e&&e.code==="rate_limited")re("上一个保存窗口还开着，处理完再点一次。");else re("没保存成功，可以先用「复制给 Claude」把文字留下来。")}},async export(){
if(!confirm("导出的 JSON 含未加密的私人记录，可能包括对话。确定继续？"))return;try{const{snap:e,created:t}=await pt();const n=JSON.stringify({app:"自我观察本",exportedAt:t,...e.cols},null,2);await Lt("自我观察本-全部数据-"+B()+".json",n)
;re("已请求保存 JSON，请检查文件。")}catch(e){if(e?.code!=="declined")re("没有完成导出，请核对保存中的内容后重试。")}},impOpen(){Va("import","new")},impParse(){const e=he.data,t=L("#f-text");if(t)e.text=t.value;const n=Sn(e.text)
;if(n.error){e.err=[n.error];e.a=null;render();return}const a=In(n.obj);if(a.length){e.err=a;e.a=null;render();return}e.err=null;e.a=n.obj;e.mode=Kt(n.obj.date).length?null:"add";e.tmr=true
;ve[he.type+":"+he.key]=e;qt();render();window.scrollTo(0,0)},impBack(){he.data.a=null;he.data.err=null;render()},impMode(e){he.data.mode=e.dataset.v;render()},impTmr(){he.data.tmr=!he.data.tmr
;render()},async impCommit(){if(!Bd()||!he||!he.data.a)return;const e=he.data,t=e.a,n=Kt(t.date);if(n.length&&!e.mode){re("先选「覆盖」还是「另存一条」。");return}
const a=e.mode&&e.mode!=="add"?S.archives[e.mode]:null;const s=Cn(t,a);if(s.errors.length){render();return}const i=(new Date).toISOString();const r={id:s.recId,date:t.date,time:t.time||"",
chat_link:t.chat_link||"",imported:i,data:t,applied:s.items,tmrPredId:null,resolvedQ:[]};const o=String(t.tomorrow_prediction||"").trim();if(o&&e.tmr){const e=z(t.date,1),n=s.days[e]||G(e)
;r.tmrPredId=V();n.preds=(n.preds||[]).concat([{id:r.tmrPredId,kind:"specific",text:o,hid:null,at:i,src:"eve",result:"",actual:"",arc:r.id}]);s.days[e]=n}if(ye.importSaving)return;const c=he,l=[]
;s.putIds.forEach(e=>l.push(["hyps",e,s.hs[e]]));s.delIds.forEach(e=>l.push(["hyps",e]));Object.keys(s.days).forEach(e=>l.push(["days",e,s.days[e]]));if(s.seq>Qt())l.push(["meta","counters",{
...S.meta.counters,hypSeq:s.seq}]);l.push(["archives",r.id,r]);if(a)l.push(["archives",a.id]);ye.importSaving=true;L("#workspace").inert=true;try{await Tr(l);Tt();if(he===c){Ya()
;if(t.date<=z(B(),1))me=t.date;if(location.hash==="#review"){fe="review";render()}else location.hash="#review"}re("导入好了，归到 "+U(t.date)+(s.items.length?"，假设清单变了 "+s.items.length+" 处":"")+"。")}catch(e){
re("导入未保存。"+(e.message||"请重试。"))}finally{ye.importSaving=false;L("#workspace").inert=false}},openDay(e){me=e.dataset.key;if(location.hash==="#review")$d();else location.hash="#review"},
async qToggle(e){if(!Bd())return;const t=Y(S.archives[e.dataset.id]);if(!t)return;const n=+e.dataset.v,a=new Set(t.resolvedQ||[]);if(a.has(n))a.delete(n);else a.add(n)
;t.resolvedQ=Array.from(a).sort((e,t)=>e-t);const s=Et("archives",t.id,t);render();try{await s}catch(e){}},arcDelAsk(e){ye.arcDel=e.dataset.id;render()},arcDelNo(){ye.arcDel=null;render()},
async arcDel(e){if(!Bd())return;const t=S.archives[e.dataset.id];if(!t)return;const n=Y(S.hyps)||{},a={};jn(t,n,a);const s=An(n),i=[];s.putIds.forEach(e=>i.push(["hyps",e,n[e]]))
;s.delIds.forEach(e=>i.push(["hyps",e]));Object.keys(a).forEach(e=>i.push(["days",e,a[e]]));i.push(["archives",t.id]);try{await Tr(i);Tt();ye.arcDel=null;render();re("存档已删除。独立证据与已判预测保留。")}catch(e){
re("删除未保存。"+(e.message||"请重试。"))}}};function Fd(e,t){e.preds=e.preds.map(e=>{const n=t&&t[e.id];return n?Object.assign({},e,{result:n.r||"",actual:(n.a||"").trim()}):e})}function Ud(e,t,n){
if(!t||t.op==="none")return{op:"none"};const a=(new Date).toISOString();if(t.op==="new"){const a=(t.sit||"").trim(),s=(t.rea||"").trim();if(!a&&!s)return{op:"none"};const i=en({no:Zt(),
sit:a||"（情境没写）",rea:s||"（反应没写）",date:e,ev:[{date:e,kind:"sup",note:(t.ev||"").trim(),...t.review?{src:"review:"+t.review}:{},str:t.str==="weak"?"weak":"strong"}]});n.push(["hyps",i.id,i])
;n.push(["meta","counters",{...S.meta.counters,hypSeq:i.no}]);return{op:"new",hid:i.id,text:Gt(i)+" "+ee(i),
line:'<div class="hmeta"><span class="hno">'+Gt(i)+"</span></div>"+'<div class="hmeta"><span class="st test">新假设</span></div>'+Rn(i)}}if(t.op==="old"&&t.hid&&S.hyps[t.hid]){
const s=Y(S.hyps[t.hid]),i=t.kind==="con"?"con":"sup";s.ev=(s.ev||[]).concat([{date:e,kind:i,note:(t.ev||"").trim(),str:t.str==="weak"?"weak":"strong"}]);s.updated=a;n.push(["hyps",s.id,s]);return{
op:"old",hid:s.id,kind:i,text:Gt(s)+" "+ee(s)+"（"+(i==="con"?"反例":"支持")+"）",
line:'<div class="hmeta"><span class="st '+(i==="con"?"revised":"test")+'">'+(i==="con"?"记了一次反例":"记了一次支持")+"</span></div>"+Rn(s)}}return{op:"none"}}function Wd(e,t,n,a){t=t||{};const s={
watch:(t.watch||"").trim(),tmr:(t.tmr||"").trim(),predId:n?n.predId:null};const i=z(e,1);if(s.tmr||s.predId){const e=G(i);if(s.predId&&e.preds.some(e=>e.id===s.predId)){
if(s.tmr)e.preds=e.preds.map(e=>e.id===s.predId?Object.assign({},e,{text:s.tmr}):e);else{e.preds=e.preds.filter(e=>e.id!==s.predId);s.predId=null}}else if(s.tmr){s.predId=V();e.preds.push({
id:s.predId,kind:"specific",text:s.tmr,hid:null,at:(new Date).toISOString(),src:"eve",result:"",actual:""})}a.push(["days",i,e])}return s}function Kd(e){if(!e||e.op==="none")return""
;if(e.op==="new")return"写完了。新假设进了清单。";const t=S.hyps[e.hid];if(!t)return"写完了。";const n=Pt(t,"sup"),a=Pt(t,"con");if(e.kind==="con")return"记了一次反例。去清单里缩小它的条件。"
;if(t.status==="test"&&n>=3&&a===0)return"这条已经支持 "+n+" 次，可以在清单里升为「较可信」。";return"写完了。"}document.addEventListener("toggle",e=>{const t=e.target
;if(t.isConnected&&t.matches("details[data-ui-open]"))hi(t.dataset.uiOpen,t.open)},true);document.addEventListener("click",e=>{const t=e.target.closest(".tabs a")
;if(t&&t.getAttribute("href")===(location.hash||"#home")){e.preventDefault();$d();return}const n=e.target.closest("[data-act]");if(!n)return
;const a=xo[n.dataset.act]||Bo[n.dataset.act]||yc[n.dataset.act];if(a){e.preventDefault();if(qr.busy)return;qr.busy=true;Promise.resolve().then(()=>a(n)).catch(e=>Nr(e.message||"保存失败。")).finally(()=>{
qr.busy=false});return}if(ye.reviewSaving||ye.hypSaving)return;if(!Cc&&n.dataset.act==="aiOpen"){e.preventDefault();location.hash="#ai?day="+n.dataset.key;return}
const s=Cc&&(yd[n.dataset.act]||Sl[n.dataset.act])||A[n.dataset.act];if(s){e.preventDefault();s(n,e)}});document.addEventListener("input",e=>{if(fe==="hyps"&&!he&&/^(hn|hx|ex)-/.test(e.target.id)){
vn(e.target);yn()}const t=e.target;if(!he||!t.dataset||!t.dataset.f)return;ae(he.data,t.dataset.f,t.value);he.dirty=true;if(t.id==="f-fact")Vs();ve[he.type+":"+he.key]=he.data;qt()
;if(t.dataset.f==="specific"){const e=L("#w-specific");if(e)e.textContent=Za(t.value)}if(t.dataset.f==="E.tmr"){const e=L("#w-tmr");if(e)e.textContent=Za(t.value)}if(t.dataset.live==="hyp"){
const e=L("#w-hyp");if(e)e.textContent=es((he.data.D.sit||"")+(he.data.D.rea||""))}});const Vd={today:"pred",log:"more"};function Yd(e){const t=(e||"#home").slice(1).split("?")[0],n=Vd[t]||t
;return["home","plan","tl","memo","pred","capture","review","hyps","more","week","settings","design","records","chat","ai"].includes(n)&&(!["chat","ai"].includes(n)||Cc)?n:"review"}function $d(e){
if(!Ed(e))Gd()}function Gd(){if(fe==="records")gt.leave();if(fe==="home")Md?.leave();if(fe==="memo"){if(Ao.dirty||De.pending.size){const e=location.hash
;history.replaceState(null,"",Ao.doc?"#memo?id="+encodeURIComponent(Ao.doc.id):"#memo");Ho().then(async()=>{await Promise.all([...De.pending]);if(fe==="memo"&&!Ao.dirty&&!De.writeError){
history.replaceState(null,"",e||"#home");$d()}}).catch(()=>{});return}Ao.doc=null}if(Dr().open)jr();ai.hypRequest?.ctl.abort();if(ai.request){ai.request.stopped=true;ai.request.ctl.abort()}kl();Es()
;ja();za(false);if(L("#day-actions").open)L("#day-actions").close();fe=Yd(location.hash);if(fe!=="hyps")ye.designBack=null;if(fe==="tl"){
const e=new URLSearchParams(location.hash.split("?")[1]).get("date");me=te(e)?e:H(new Date)}md();ye.cal=false;if(fe==="ai"){const e=new URLSearchParams(location.hash.split("?")[1]||"").get("day")
;ai.date=te(e)?e:me;me=ai.date}const e=Yn(),t=fe==="more"&&!e.section&&e.day&&ye.moreReturn&&ye.moreReturn.day===e.day;if(e.day){ye.moreDay=e.day;ye.moreMonth=t?ye.moreReturn.month:e.day.slice(0,7)}
if(he&&he.dirty){ve[he.type+":"+he.key]=he.data;Ct()}if(fe==="home")me=B();he=null;ye.copy=null;ye.arcDel=null;if(ye.hypOpen?.act==="del")ye.hypOpen=null;render(true);if(t){
window.scrollTo(0,ye.moreReturn.scroll);const e=L('#summary-content [data-section="'+ye.moreReturn.section+'"]');if(e)e.focus({preventScroll:true});Na()}else{window.scrollTo(0,0)
;if(fe==="hyps"&&ye.focusHyp){const e=[...document.querySelectorAll("[data-hyp-id]")].find(e=>e.dataset.hypId===ye.focusHyp);ye.focusHyp=null;if(e){e.tabIndex=-1;e.focus({preventScroll:true})
;e.scrollIntoView({block:"center"})}}else if(fe==="hyps"&&ye.hypOpen)(L("#ex-note")||L("#hx-text")||L("#hx-note"))?.scrollIntoView({block:"center"});if(fe==="more"&&!e.section&&ye.moreDay)Na()
;if(e.section){const e=L("#more-reader-heading");if(e)e.focus({preventScroll:true});ta(".more-reader",1)}}}window.addEventListener("hashchange",$d);document.addEventListener("visibilitychange",()=>{
if(!document.hidden)Oo(true)});window.addEventListener("pageshow",()=>Oo(true));document.addEventListener("stream20:before-render",to);document.addEventListener("stream20:render",ao)
;const Xd=L("#month-scroller");Xd.addEventListener("pointerdown",()=>{Ia=true;Ea=true},{passive:true});window.addEventListener("pointerup",()=>{if(Ea){Ea=false;clearTimeout(Da);Da=setTimeout(Pa,150)}
},{passive:true});window.addEventListener("pointercancel",()=>{Ea=false},{passive:true});Xd.addEventListener("wheel",()=>{Ia=true},{passive:true});Xd.addEventListener("keydown",e=>{
if(["ArrowLeft","ArrowRight","Home","End"].includes(e.key))Ia=true});Xd.addEventListener("scrollend",Pa);if(!("onscrollend"in Xd))Xd.addEventListener("scroll",()=>{clearTimeout(Da)
;Da=setTimeout(Pa,150)},{passive:true});Sr(L("#hyp-actions"),za);Sr(L("#day-actions"),Ba);Sr(L("#day-summary"),()=>Ra());Sr(L("#chat-list"),()=>L("#chat-list").close());Sr(L("#journal-dialog"),()=>{
const e=Dr();if(e.querySelector(".tl-entry")&&!e.querySelector("input,textarea,select"))jr()});L("#hyp-actions").addEventListener("cancel",e=>{e.preventDefault();za()})
;L("#day-actions").addEventListener("cancel",e=>{e.preventDefault();Ba()});L("#day-summary").addEventListener("cancel",e=>{e.preventDefault();Ra()})
;window.addEventListener("resize",()=>requestAnimationFrame(()=>{if(Oa()){qa();Ta();Na()}}));window.addEventListener("online",Nt);window.addEventListener("offline",Nt);const Qd=L("#week-scroller")
;let Zd;Qd.addEventListener("pointerdown",()=>{bs=true;ks=true},{passive:true});window.addEventListener("pointerup",()=>{if(ks){ks=false;clearTimeout(Zd);Zd=setTimeout(Ns,150)}},{passive:true})
;window.addEventListener("pointercancel",()=>{ks=false},{passive:true});Qd.addEventListener("wheel",()=>{bs=true},{passive:true});Qd.addEventListener("keydown",e=>{
if(["ArrowLeft","ArrowRight","Home","End"].includes(e.key))bs=true});Qd.addEventListener("scrollend",Ns);if(!("onscrollend"in Qd))Qd.addEventListener("scroll",()=>{clearTimeout(Zd)
;Zd=setTimeout(Ns,150)},{passive:true});let eu=null;window.addEventListener("resize",()=>{cancelAnimationFrame(eu);eu=requestAnimationFrame(()=>{if(!L("#week-shell").hidden)Ms(J(me));Vs()})})
;document.addEventListener("keydown",e=>{if(L("#claude-access").open||!L("#navList")?.hidden)return;if(e.key==="Tab"&&L("#hyp-actions").open){
const t=Array.from(L("#hyp-actions").querySelectorAll("button:not([disabled])")),n=t[0],a=t[t.length-1];if(e.shiftKey&&document.activeElement===n){e.preventDefault();a.focus()
}else if(!e.shiftKey&&document.activeElement===a){e.preventDefault();n.focus()}}if(e.key==="Escape"&&L("#hyp-actions").open){e.preventDefault();za();return}if(e.key==="Tab"&&L("#day-actions").open){
const t=Array.from(L("#day-actions").querySelectorAll("button:not([disabled])")),n=t[0],a=t[t.length-1];if(e.shiftKey&&document.activeElement===n){e.preventDefault();a.focus()
}else if(!e.shiftKey&&document.activeElement===a){e.preventDefault();n.focus()}}if((e.ctrlKey||e.metaKey)&&e.key==="Enter"&&!e.isComposing&&he&&he.type==="capture"){e.preventDefault();A.saveCap()}
if(e.key==="Escape"&&L("#day-actions").open){e.preventDefault();Ba();return}if(e.key==="Escape"&&Oa()&&ye.moreDay){e.preventDefault();Ra();return}if(e.key==="Escape"&&ye.cal){ye.cal=false;_s()
;L("#day-label").focus({preventScroll:true})}});document.addEventListener("focusin",e=>{if(e.target.matches("#view input,#view textarea"))requestAnimationFrame(()=>{nu()
;if(ss())os();else if(e.target.id==="f-fact")Ys()})});let tu=window.innerHeight;function nu(){const e=document.activeElement,t=e&&/^(INPUT|TEXTAREA)$/.test(e.tagName),n=window.visualViewport
;if(!t)tu=window.innerHeight;const a=!!t&&(tu-window.innerHeight>150||n&&window.innerHeight-n.height>150);document.body.classList.toggle("keyboard-open",a)
;const s=a&&n&&Math.abs(n.scale-1)<.05?Math.max(0,innerHeight-n.height-n.offsetTop):0;document.documentElement.style.setProperty("--writing-pan",(a&&n?n.offsetTop:0)+"px")
;document.documentElement.style.setProperty("--writing-inset",s+"px");document.documentElement.style.setProperty("--writing-vh",(n?n.height:innerHeight)+"px");if(fe==="chat")nd()
;if(a&&ss())requestAnimationFrame(os);if(a&&he&&he.type==="capture")requestAnimationFrame(Ys)}if(window.visualViewport){window.visualViewport.addEventListener("resize",nu)
;window.visualViewport.addEventListener("scroll",nu)}window.addEventListener("resize",nu);document.addEventListener("focusout",()=>setTimeout(nu,0))
;if(location.hash==="#review"&&(matchMedia("(display-mode: standalone)").matches||navigator.standalone)&&performance.getEntriesByType("navigation")[0]?.type==="navigate"&&!document.referrer)history.replaceState(null,"","#home")
;const au=!Cc&&vd(location.hash)?location.hash:null;const su=history.state?.claudeFrom;const iu=typeof su==="string"&&su.startsWith("#")&&!vd(su)?su:"#review";if(au)history.replaceState(null,"",iu)
;fe=Yd(location.hash);if(fe==="tl"){const e=new URLSearchParams(location.hash.split("?")[1]).get("date");me=te(e)?e:H(new Date)}if(fe==="ai"){
const e=new URLSearchParams(location.hash.split("?")[1]||"").get("day");ai.date=te(e)?e:me;me=ai.date}const ru=Yn();if(ru.day){ye.moreDay=ru.day;ye.moreMonth=ru.day.slice(0,7)}_t().catch(e=>{
console.error("journal startup",e.name);const t=L("#view");t.textContent="暂时无法打开记录。原有数据已保留，请关闭其他页面后重试。"})})();
