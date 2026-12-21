(async()=>{"use strict";if(window.waitForOldShell&&await window.waitForOldShell)return;if(location.origin==="http://zwgcb.cn"){try{if(window.localStorage.length===0){
location.replace("https://zwgcb.cn/api/update"+location.hash);return}}catch{}}const e=location.origin==="https://zwgcb.cn"||["127.0.0.1","localhost"].includes(location.hostname)
;const t="zwgcb-account-device",n=(()=>{try{return window.localStorage}catch{return{getItem(){throw Error("存储不可用")},setItem(){throw Error("存储不可用")},removeItem(){throw Error("存储不可用")}}}})();if(e){
const e=document.querySelector("#view");if(e){e.textContent="正在打开记录本…";e.setAttribute("aria-busy","true")}}
const s=e=>!!e&&typeof e.id==="string"&&/^[a-z0-9_-]{1,128}$/i.test(e.id)&&typeof e.username==="string"&&["admin","user"].includes(e.role);function a(){try{const e=JSON.parse(n.getItem(t))
;return s(e)?e:null}catch{return null}}let i=false,r=false;const o=new AbortController;const c=await(async()=>{if(!e)return null;const o=a();try{const e=await fetch("/api/auth/me",{cache:"no-store",
credentials:"same-origin",signal:AbortSignal.timeout(4500)});if(!e.ok&&e.status!==401)return a();const c=e.status===401?null:(await e.json()).user;if(c!==null&&!s(c))return a();if(a()?.id!==o?.id){
location.reload();i=true;return null}try{if(c)n.setItem(t,JSON.stringify(c));else n.removeItem(t)}catch{i=true}r=true;return c}catch{return a()}})();if(e){try{
const e=JSON.parse(n.getItem("zwgcb-ui"+(c?":"+c.id:""))||"{}");if(["dark","light"].includes(e.theme))document.documentElement.dataset.theme=e.theme;else delete document.documentElement.dataset.theme
}catch{}}const l=c?"journal-device:"+c.id:"";let d=null,u=null;async function p(){if(!l||!navigator.locks)return;await new Promise((e,t)=>{u=navigator.locks.request(l,{mode:"shared"
},()=>new Promise(t=>{d=t;e()}));u.catch(t)})}await p();if(e)document.querySelector("#view")?.removeAttribute("aria-busy");try{n.removeItem("zwgcb-ai");if(c)n.removeItem("zwgcb-ai:"+c.id)}catch{}
const f=c?":"+c.id:"";function m(){if(i||e&&c?.id!==a()?.id)throw Error("本机账号已变化，请刷新后继续。")}const h=e=>(e==="stream20-ui"?"zwgcb-ui":e.replace(/^stream20-/,"zwgcb-v20-"))+f;const y={
getItem:e=>n.getItem(h(e)),setItem:(e,t)=>{m();n.setItem(h(e),t)},removeItem:e=>{m();n.removeItem(h(e))}};if(e){window.addEventListener("storage",e=>{if(e.key!==t&&e.key!==null)return
;if(e.key===null||c?.id!==a()?.id||c?.role!==a()?.role){i=true;o.abort();document.querySelector("#view")?.replaceChildren();location.reload()}});window.addEventListener("pageshow",e=>{
if(e.persisted)location.reload()})}async function g(t,n){if(!e)throw Error("secure_site_required");m();if(!r){const e=await fetch("/api/auth/me",{cache:"no-store",
signal:AbortSignal.any([t,o.signal,AbortSignal.timeout(4500)])});if(!e.ok&&e.status!==401)throw Error("accounts_unavailable");const n=e.ok?(await e.json()).user:null
;if(n?.id!==c?.id)throw Error("identity_changed");r=true}const s=n!==undefined;const a=await fetch("/api/claude/"+(s?"redeem":"access"),{signal:AbortSignal.any([t,o.signal,AbortSignal.timeout(6500)]),
credentials:"same-origin",cache:"no-store",method:s?"POST":"GET",headers:{"x-journal-owner":c?.id||"guest",...s?{"content-type":"application/json"}:{}},body:s?JSON.stringify({code:n}):undefined})
;const i=await a.json();m();if(!a.ok)throw Error(i.error?.code||"unavailable");if(i.accountId!==(c?.id??null)||typeof i.allowed!=="boolean")throw Error("identity_changed");return i.allowed}
const v=r&&await g(o.signal).catch(()=>false);const w={avoid:"最可能拖着不做的事",change:"最有可能做出改变的事",emotion:"最可能让我情绪起伏的",specific:"具体预测"};const b={morning:"当天写",late:"当天写",eve:"前晚出题",chat:"聊天加入"};const k={
hit:"对",miss:"落空",half:"一半"};const x=["焦虑","烦躁","委屈","失落","羞愧","愤怒","紧张","无力","不耐烦","兴奋","被认可","平静"];const I=["胸闷","肩颈紧","心跳快","胃里发紧","脸发热","坐不住","想逃开","没力气","呼吸浅","放松"]
;const E=["预测落空","不像自己","拖延","冲突","纠结","高光"];const O=["太累","忘了","不想面对","没时间","其他"];const D=["充实","好好","努力","认真","尽量","高效","顺利","不错","加油","开心","积极","争取","适当","多一点","少一点","状态好"]
;const j=["情绪最强的一刻","最不像自己的一刻","最有劲的一刻","别的时刻"];const q="review-archive/v1";const C=true;const M="v7.4.0";const T="stream20-data-v1",_="stream20-drafts-v1";const N=e=>document.querySelector(e)
;const L=e=>String(e==null?"":e).replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[e]));const R=e=>String(e).padStart(2,"0")
;const H=e=>e.getFullYear()+"-"+R(e.getMonth()+1)+"-"+R(e.getDate());const P=e=>{const t=e.split("-").map(Number);return new Date(t[0],t[1]-1,t[2])}
;const B=(e=new Date)=>e.getHours()<4?z(H(e),-1):H(e);const z=(e,t)=>{const n=P(e);n.setDate(n.getDate()+t);return H(n)};const U=e=>{const t=P(e);t.setDate(t.getDate()-(t.getDay()+6)%7);return H(t)}
;const J=e=>{const t=new Date(e);return R(t.getHours())+":"+R(t.getMinutes())};const F=e=>{const t=e.split("-");return+t[1]+"月"+ +t[2]+"日"};const W=e=>{const t=e.split("-");return t[1]+"·"+t[2]}
;const K=e=>"周"+"日一二三四五六"[P(e).getDay()];const V=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);const Y=e=>e==null?e:JSON.parse(JSON.stringify(e));const $=e=>({date:e,preds:[],
caps:[],evening:null,skip:null});const G=e=>Y(S.days[e])||$(e);const X=e=>String(e.sit||"").trim().replace(/(的时候|时候|时)$/,"");const Q=e=>String(e.rea||"").trim().replace(/^(我可能会|可能会)/,"")
;const Z=(e,t)=>"在"+X({sit:e})+"时，我可能会"+Q({rea:t});const ee=e=>e&&e.text&&String(e.text).trim()||Z(e&&e.sit,e&&e.rea);const te=e=>typeof e==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(e)&&H(P(e))===e
;const ne=(e,t)=>{e=String(e||"");return e.length>t?e.slice(0,t)+"…":e};function se(e,t,n){const s=t.split(".");if(s.some(e=>Object.hasOwn(Object.prototype,e)||e==="prototype"))return;let a=e
;for(let e=0;e<s.length-1;e++){if(a[s[e]]==null||typeof a[s[e]]!=="object")a[s[e]]={};a=a[s[e]]}a[s[s.length-1]]=n}function ae(e,t){return t.split(".").reduce((e,t)=>e==null?undefined:e[t],e)}
let ie=null;function re(e){const t=N("#toast");t.textContent=e;t.hidden=false;clearTimeout(ie);ie=setTimeout(()=>{t.hidden=true},3200)}function oe(e){const t=e&&e.code
;if(t==="quota_exceeded")return"存储空间已满，暂时无法保存。";if(t==="revoked"||t==="not_granted")return"这个页面暂时不能保存了，刷新试试。";if(t==="invalid_argument")return"这次没存上：当前身份没有写入权限。";return"这次没存上，网络恢复后再点一次保存。"}let S={
days:{},hyps:{},weeks:{},events:{},archives:{},meta:{}};const ce=["days","hyps","weeks","events","archives","meta"];let le="init";let de=false,ue=false,pe=false;let fe="home";let me=B();let he=null
;let ye={open:new Set,disclosureSeen:new Set,skipOpen:false,logOpen:null,hypOpen:null,hypNew:false,copy:null,fresh:null,weekKey:null,arcDel:null,cal:false,calMonth:null,moreMonth:null,moreDay:null,
syncEdit:false,syncErr:null,syncOff:false,syncChecking:false};let ge={};let ve=null;let we=null;const be={};const ke="stream20-idb-primary",xe="stream20-del"
;const Se=(e=c)=>e?"zwgcb-v20-u-"+e.id:"zwgcb-v20";const Ie=()=>c?"zwgcb-u-"+c.id:"zwgcb";const Ee="另一个页面已更新记录，请保留输入，刷新后重试。";const Oe={db:null,persistent:"未申请",notice:"",active:"base",epoch:0,del:{},
inputs:{},pending:new Set,errors:new Set};const De=(e,t)=>JSON.stringify(e)===JSON.stringify(t);function je(){return Object.fromEntries(ce.map(e=>[e,Object.create(null)]))}
const Ae=[_,...["plan-drafts","interrupt-draft","quick-draft","flow-draft","design-draft","inputs"].map(e=>"stream20-"+e)];const qe=(e,t)=>e==="base"?t:[e,t];const Ce=(e,t,n)=>e==="base"?[t,n]:[e,t,n]
;const Me=e=>e==="base"?"docs":"editions";const Te=()=>({format:20,active:"base",rev:0,epoch:0,list:{base:{label:"最初的记录",created:Date.now()}}});const _e=()=>{throw Error("记录结构无法确认，已暂停写入。")}
;const Ne=e=>{if(e?.format!==20||!e.list?.[e.active]||!Number.isSafeInteger(e.rev)||!Number.isSafeInteger(e.epoch))_e()};const Le=(e,t)=>{m();Ne(e)
;if(e.active!==Oe.active||e.epoch!==Oe.epoch||t&&e.rev!==t.rev)throw Error(Ee)};const Re=()=>h("stream20-pending-"+Oe.epoch);let He;function Pe(){if(typeof _t==="function"&&de)_t()
;if(!navigator.locks)return;const e=Oe.errors.size||Ua.size||jo.dirty||Oe.pending.size;if(e&&!He){const e=new Promise(e=>He=e);navigator.locks.request(Re(),{mode:"shared"},()=>e).catch(()=>{He=null})
}else if(!e&&He){He();He=null}}async function Be(){if(navigator.locks&&!await navigator.locks.request(Re(),{ifAvailable:true},e=>!!e))throw Error("另一页还有未保存的输入，请先完成保存或撤销，稍后重试。")}function ze(e){
Oe.pending.add(e);Pe();const t=()=>{Oe.pending.delete(e);Pe()};e.then(()=>{t();if(typeof xt!=="undefined")xt.schedule()},t);return e}function Ue(e=c){return new Promise((t,n)=>{
const s=indexedDB.open(Se(e),1);let a=false;s.onupgradeneeded=()=>{for(const e of["docs","control","editions"])s.result.createObjectStore(e)};s.onblocked=()=>{a=true;n(Error("blocked"))}
;s.onerror=()=>n(s.error);s.onsuccess=()=>{const e=s.result;if(a)return e.close();e.onversionchange=()=>e.close();t(e)}})}const Je=e=>new Promise((t,n)=>{e.onsuccess=()=>t(e.result)
;e.onerror=()=>n(e.error)});async function Fe(e,t,n){m();const s=Oe.db.transaction(e,t?"readwrite":"readonly",t?{durability:"strict"}:undefined);const a=new Promise((e,t)=>{s.oncomplete=()=>e()
;s.onabort=()=>t(s.error||Error("写入中止"))});a.catch(()=>{});try{const e=s.objectStore("control");const i=await Je(e.get("primary"));const r=await n(s,e,i);if(t)m();await a;return r}catch(e){try{
s.abort()}catch{}await a.catch(()=>{});throw e}}function We(e,t,n,s){const a=e.objectStore(Me(n));for(const e of ce)for(const[t,i]of Object.entries(s.cols[e]))a.put(i,Ce(n,e,t))
;for(const e of["del","drafts"])t.put(s[e],qe(n,e))}async function Ke(e,t,n){const s=e.objectStore(Me(n)),a=n==="base"?undefined:IDBKeyRange.bound([n],[n,[]])
;const[i,r,o,c]=await Promise.all([s.getAllKeys(a),s.getAll(a),t.get(qe(n,"del")),t.get(qe(n,"drafts"))].map(Je));const l=je();if(!o||!c||i.length!==r.length)_e();i.forEach((e,t)=>{
const[s,a]=e.slice(-2);if(!ce.includes(s)||typeof a!=="string"||e.length!==(n==="base"?2:3))_e();l[s][a]=r[t]});return{cols:l,del:o,drafts:c}}
const Ve=["zwgcb-data-v1","zwgcb-del","zwgcb-drafts-v1","zwgcb-idb-primary"];const Ye=()=>Ve.map(e=>y.getItem(e));const $e=e=>e&&typeof e==="object"&&!Array.isArray(e);function Ge(e,t={},n={}){
const s=je();if(!$e(e)||Object.keys(e).some(e=>!ce.includes(e)&&!["app","savedAt","exportedAt"].includes(e))||!$e(t)||!$e(n))_e();for(const[e,n]of Object.entries(t)){
if(!ce.includes(e.split("/")[0])||!Number.isSafeInteger(n)||n<=0)_e()}for(const n of ce){if(n in e&&!$e(e[n]))_e();for(const[a,i]of Object.entries(e[n]||{})){
if(!a||Object.hasOwn(Object.prototype,a)||!$e(i)&&!(n==="meta"&&a==="tlcats"&&Array.isArray(i)))_e();if(t[n+"/"+a]&&t[n+"/"+a]>=(i._t||a==="tlcats"&&e[n].tlcatsUpdated?._t||0))continue
;delete t[n+"/"+a];s[n][a]=i}}const a=s.meta["checklist:v1"]
;if(a?.schema!==undefined&&a.schema!==2||a?.trip?.version!==undefined&&a.trip.version!==19||a?.outing?.version!==undefined&&a.outing.version!==19||s.meta.planning?.version!==undefined&&s.meta.planning.version!==1)_e()
;for(const[e,a]of Object.entries(n)){if(!e.startsWith("chat:"))continue;if(t["meta/"+e]){delete n[e];continue}if(!a?.doc)continue;const i=s.meta[e],r=a.doc
;if("chat:"+r.id!==e||!Array.isArray(r.messages))_e();if(!i||r.updated>=i.updated)s.meta[e]=r;delete a.doc;if(!a.input&&!a.attachment&&!a.reply)delete n[e]}const i=Object.keys(n).length?{[_]:n}:{}
;const r={cols:s,del:t,drafts:i};et(r);return r}function Xe(e){return Ge(JSON.parse(e??"{}"),JSON.parse(y.getItem(xe)??"{}"),JSON.parse(y.getItem(_)??"{}"))}function Qe(){return new Promise((e,t)=>{
const n=indexedDB.open(Ie(),1);let s=false,a=false;n.onupgradeneeded=e=>{s=e.oldVersion===0;n.transaction.abort()};n.onerror=a=>{a.preventDefault();s?e(null):t(n.error)};n.onblocked=()=>{a=true
;t(Error("blocked"))};n.onsuccess=()=>{const s=n.result;if(a)return s.close();try{const n=s.transaction(["docs","control"],"readonly"),a=n.objectStore("control"),i=n.objectStore("docs")
;const r=a.get("primary"),o=a.get("accountKeys"),c=i.getAllKeys(),l=i.getAll();n.onabort=()=>{s.close();t(n.error||Error("旧库读取中止"))};n.oncomplete=()=>{s.close();try{const t=je()
;if(!r.result&&c.result.length)_e();if(r.result&&(!$e(r.result)||r.result.format!==undefined))_e();for(const[e,n]of c.result.entries()){
if(!Array.isArray(n)||n.length!==2||!ce.includes(n[0])||typeof n[1]!=="string")_e();t[n[0]][n[1]]=l.result[e]}e({rows:t,primary:!!r.result,keys:o.result,hash:r.result?.hash})}catch(e){t(e)}}}catch(e){
s.close();t(e)}}})}function Ze(e,t){const[n,s,a,i]=e;if(i==="1"&&!t?.primary)_e();return Ge(t?.primary?t.rows:JSON.parse(n??"{}"),JSON.parse(s??"{}"),JSON.parse(a??"{}"))}function et(e){
const{cols:t,drafts:n}=e;const s=n[_]||{};for(const e in s)if(e.startsWith("event:")&&!/^event:new(?:\||$)/.test(e)&&!t.events[e.slice(6)])delete s[e];const a=n["stream20-design-draft"]
;if(a?.sources?.some(({type:e,id:n})=>{if(e==="day"){const e=t.days[n.slice(0,10)]?.evening;return!e||(e.sourceId||n.slice(0,10))!==n}return!t[e==="hyp"?"hyps":"events"][n]}))tt(a)}function tt(e){
if(!e.id&&!e.customName)e.name="";e.sources=[];delete e.basis;e.removed=true}async function nt(t,n){const s=await Fe("control",false,(e,t,n)=>!!n);Oe.foundPrimary=s;let a,i,r;if(!s){if(t)_e();i=Ye()
;a=e?await Qe():null;if(n!==null&&a?.primary)_e();r=n!==null?Xe(n):Ze(i,a)}return Fe(["control","docs","editions"],true,async(e,t,s)=>{if(s){Oe.foundPrimary=true;Ne(s);return{m:s,
snap:await Ke(e,t,s.active)}}if(!r||await Je(e.objectStore("docs").count())||await Je(e.objectStore("editions").count()))_e();s=Te()
;if(a?.primary||i.some(e=>e!==null))s.previous=a?.primary?"idb":"local";if(c&&a?.keys&&!await Je(t.get("accountKeys"))){const{dek:e,mack:n}=a.keys
;if(e?.extractable!==false||n?.extractable!==false||e.algorithm.name!=="AES-GCM"||n.algorithm.name!=="HMAC")_e();t.put({dek:e,mack:n},"accountKeys")}We(e,t,"base",r);const o=await Ke(e,t,"base")
;if(!st(r,o)||n!==y.getItem(T)||!De(i,Ye()))_e();t.put(s,"primary");return{m:s,snap:o,migrated:true}})}function st(e,t){
return De(e.del,t.del)&&De(e.drafts,t.drafts)&&ce.every(n=>Object.keys(e.cols[n]).length===Object.keys(t.cols[n]).length&&Object.entries(e.cols[n]).every(([e,s])=>De(s,t.cols[n][e])))}function at(e){
if(e===null&&le==="local"&&Oe.local!==null)_e();const t=JSON.parse(e??"{}");if(!t?._local)return{m:Te(),snap:Xe(e),other:{}};const{m:n,del:s,drafts:a,other:i}=t._local;Ne(n)
;if(!s||!a||!i||ce.some(e=>!t[e]||typeof t[e]!=="object"||Array.isArray(t[e])))_e();return{m:n,other:i,snap:{cols:Object.fromEntries(ce.map(e=>[e,t[e]])),del:s,drafts:a}}}function it(e){
if(!navigator.locks)throw Error("浏览器无法保护多个页面的写入，已暂停保存。");return navigator.locks.request(h("stream20-local"),()=>{const t=y.getItem(T);if(y.getItem(ke)==="1"||t!==Oe.local)throw Error(Ee);const n=at(t)
;Le(n.m);const s=e(n);const{snap:{cols:a,del:i,drafts:r},m:o,other:c}=n,l=JSON.stringify({...a,_local:{m:o,del:i,drafts:r,other:c}});y.setItem(T,l);Oe.local=l;return s})}async function rt(){
let e=true,t,n;try{m();e=y.getItem(ke)==="1";t=y.getItem(T);if(!e&&t&&JSON.parse(t)?._local)throw Error("local");Oe.db=await Ue();n=await nt(e,t);le="idb";try{y.setItem(ke,"1")
;if(n.m.previous)Oe.notice="已从原版本独立转入记录。旧版原件保留，后续两边各自保存。";if(t!==null)Oe.notice="发现独立的旧快照。已隔离，未覆盖本机记录。"}catch{Oe.notice="浏览器未能保存主库识别标志。请先备份。"}}catch(s){const a=!!Oe.db;Oe.db?.close();Oe.db=null
;if(e||a||i||s.name==="VersionError"||s.message==="blocked"){Oe.notice="本机数据库暂时打不开。请关闭其他页面并刷新重试。请保留浏览器数据，也可以在新环境恢复备份。";render();return}try{m();if(!navigator.locks)_e();if(t===null){
await navigator.locks.request(h("stream20-local"),()=>{if(y.getItem(ke)==="1")_e();t=y.getItem(T);if(t!==null)return;const e=Ze(Ye(),null),n=Te();t=JSON.stringify({...e.cols,_local:{m:n,del:e.del,
drafts:e.drafts,other:{}}});y.setItem(T,t)})}n=at(t);Oe.local=t;le="local";Oe.notice="正在使用容量较小的本机备用存储。建议尽早备份。"}catch{Oe.notice="旧格式记录无法读取。原数据已保留，暂未开放写入，请检查浏览器存储后重试。";render();return}}m()
;const{snap:s,m:a}=n;S=s.cols;Object.assign(Oe,{active:a.active,epoch:a.epoch,del:s.del,inputs:s.drafts,marker:a});ge=Y(Oe.inputs[_]||{});At=Y(ge);const r=Oe.inputs["stream20-inputs"]
;if(r?.hypNew)ye.hypNew=Y(r.hypNew);if(r?.hypOpen&&S.hyps[r.hypOpen.id]){ye.hypOpen=Y(r.hypOpen);ye.hypFilter="all"}document.dispatchEvent(new Event("stream20:loaded"));de=true;refresh();await cn()}
function ot(e){Le(e);if(e.privacy!==Oe.marker.privacy)throw Error(Ee)}function ct(e,t){if(!de||!Ae.includes(e))throw Error("草稿暂不可用");const n=Oe.failedInputs?.has(e)?Oe.failedInputs.get(e):Oe.inputs[e]
;if(De(n,t)&&!Oe.errors.has(e))return;const s=(s,a,i)=>{ot(s);if(!De(a[e],n)&&!De(a[e],t)){if(t===undefined)return;throw Error(Ee)}if(t===undefined)delete a[e];else a[e]=t;s.rev++;if(i){
i.put(a,qe(Oe.active,"drafts"));i.put(s,"primary")}};const a=le==="idb"?Fe("control",true,async(e,t,n)=>s(n,await Je(t.get(qe(Oe.active,"drafts"))),t)):it(({m:e,snap:t})=>s(e,t.drafts))
;if(t===undefined)delete Oe.inputs[e];else Oe.inputs[e]=t;ze(a.then(()=>{Oe.errors.delete(e);Oe.failedInputs?.delete(e)},t=>{Oe.inputConflict=t.message===Ee;Oe.errors.add(e);Oe.failedInputs??=new Map
;if(!Oe.failedInputs.has(e))Oe.failedInputs.set(e,n)}))}const lt={getItem:e=>JSON.stringify(Oe.inputs[e]??null),setItem:(e,t)=>ct(e,JSON.parse(t)),removeItem:e=>ct(e,undefined)}
;function dt(e,t,n,s,a){const i=[],r=Date.now();e.forEach(([e,s,a],o)=>{if(a===undefined){n[e+"/"+s]=r;if(e==="events"||e==="hyps")i.push({type:e==="events"?"event":"hyp",id:s})
;if(e==="meta"&&s.startsWith("chat:"))i.push({type:"chat",id:s.slice(5)})}else delete n[e+"/"+s];if(e==="days"&&t[o]?.caps?.length){const e=new Set((a?.caps||[]).map(e=>e.id))
;for(const n of t[o].caps)if(!e.has(n.id))i.push({type:"cap",id:s+"|"+n.id})}if(e==="days"&&t[o]?.evening&&!a?.evening){const e=t[o].evening.sourceId||s;n["review/"+e]=r;i.push({type:"day",id:e})}})
;if(i.length){a.privacy=(a.privacy||0)+1;for(const{type:e,id:t}of i){const n=s[_]||{},a=s["stream20-design-draft"],i=s["stream20-inputs"];if(e==="event")delete n["event:"+t]
;if(e==="chat")delete n["chat:"+t];if(e==="cap"){delete n["capture:"+t];delete n["event:new|"+t]}if(e==="day")for(const e of["evening:","min:"])delete n[e+t.slice(0,10)]
;if(e==="hyp"&&i?.hypOpen?.id===t)delete i.hypOpen;if(a?.sources?.some(n=>n.type===e&&n.id===t))tt(a)}}return i}function ut(e,t,n=[],s=[]){if(!de)throw Error("本机记录未打开。")
;const a=s.map(([e,t])=>[e,t,Oe.inputs[e]]);const i=Oe.active,r=e.map(([e,n],s)=>[e,n,t[s]]).concat(n);const o=(n,s,o,c,l)=>{Le(n);r.forEach(([e,t,n],a)=>{
if(!De(n,c[a])||Oe.del[e+"/"+t]!==s[e+"/"+t])throw Error(Ee)});for(const[e,t,n]of a){if(e==="stream20-design-draft"&&o[e]?.token!==n?.token)continue
;if(!De(o[e],n)&&!(Oe.failedInputs?.has(e)&&De(o[e],Oe.failedInputs.get(e))))throw Error(Ee);if(t&&o[e])delete o[e][t];else if(!t)delete o[e]}const d=dt(e,t,s,o,n)
;if(ye.hypSaving&&o["stream20-inputs"]&&De(o["stream20-inputs"],Oe.inputs["stream20-inputs"])){const n=o["stream20-inputs"];if(n.hypOpen&&e.some(([e,t])=>e==="hyps"&&t===n.hypOpen.id))delete n.hypOpen
;if(n.hypNew&&e.some(([e],n)=>e==="hyps"&&!t[n]))delete n.hypNew;if(!n.hypNew&&!n.hypOpen)delete o["stream20-inputs"]}n.rev++;n.list[i].changed=Date.now();l(d);return{del:s,d:o,m:n,removed:d}}
;const c=le==="idb"?Fe(["control",Me(i)],true,async(t,n,s)=>{const c=t.objectStore(Me(i))
;const[l,d,...u]=await Promise.all([n.get(qe(i,"del")),n.get(qe(i,"drafts")),...r.map(([e,t])=>c.get(Ce(i,e,t)))].map(Je));return o(s,l,d,u,t=>{for(const[t,n,s]of e){const e=Ce(i,t,n)
;if(s===undefined)c.delete(e);else c.put(s,e)}n.put(l,qe(i,"del"));if(t.length||a.length||ye.hypSaving)n.put(d,qe(i,"drafts"));n.put(s,"primary")})
}):it(({m:t,snap:n})=>o(t,n.del,n.drafts,r.map(([e,t])=>n.cols[e][t]),()=>{for(const[t,s,a]of e){if(a===undefined)delete n.cols[t][s];else n.cols[t][s]=a}}))
;return ze(c.then(({del:t,d:n,m:s,removed:i})=>{Oe.writeError=null;for(const[n,s]of e){const e=n+"/"+s;if(t[e])Oe.del[e]=t[e];else delete Oe.del[e]}if(ye.hypSaving&&!n["stream20-inputs"]){
delete Oe.inputs["stream20-inputs"];Oe.errors.delete("stream20-inputs");Oe.failedInputs?.delete("stream20-inputs")}for(const[e,,t]of a)if(Oe.inputs[e]===t){
if(e in n)Oe.inputs[e]=n[e];else delete Oe.inputs[e];Oe.errors.delete(e);Oe.failedInputs?.delete(e)}if(i.length){for(const e of[_,"stream20-design-draft","stream20-inputs"]){
if(e in n)Oe.inputs[e]=n[e];else delete Oe.inputs[e]}Oe.marker.privacy=s.privacy}Oe.marker.list=s.list},e=>{Oe.writeError=e.message||"write";throw e}))}async function pt(e=Oe.active){m()
;if(!de||ft())throw Error("请等当前回复和记录保存完成后重试。");la();if(jo.dirty)await Ho();while(Oe.pending.size)await Promise.all([...Oe.pending]);await Be()
;if(ft()||Oe.errors.size||Ua.size||ye.reviewSaving||ye.hypSaving||Cr.busy||!on)throw Error("还有未完成的保存，请先处理或重试。");if(le==="local"){const t=y.getItem(T);if(t!==Oe.local)throw Error(Ee)
;const{m:n,snap:s,other:a}=at(t);Le(n);return{m:n,snap:e===n.active?s:a[e],created:(new Date).toISOString()}}return Fe(["control",Me(e)],false,async(t,n,s)=>{Le(s);const a=(new Date).toISOString()
;return{m:s,snap:await Ke(t,n,e),created:a}})}function ft(){return typeof ai!=="undefined"&&(ai.request||ai.hypRequest)||typeof chat!=="undefined"&&(chat.request||chat.busy?.size||chat.queues?.size)}
async function mt(){try{Oe.persistent=navigator.storage?.persist?await navigator.storage.persist()?"已获准":"未获准":"浏览器不支持"}catch{Oe.persistent="未获准"}const e=N("#disk-persist")
;if(e)e.textContent=Oe.persistent}function ht(){const e=ce.reduce((e,t)=>e+Object.keys(S[t]).length,0)
;return'<div id="disk-info"><p>本机存储：'+(le==="idb"?"IndexedDB":"localStorage")+" · "+e+' 份文档</p><p class="fine">持久存储：<span id="disk-persist">'+Oe.persistent+"</span></p>"+bn()+(Oe.notice?'<p class="warn">'+L(Oe.notice)+"</p>":"")+"</div>"
}const yt=(()=>{const e=["days","hyps","weeks","events","archives","meta"];const t=Object.entries,n=Object.values,s=Object.keys,a=Object.hasOwn;const i=e=>!!e&&typeof e==="object"&&!Array.isArray(e)
;const r=e=>typeof e==="string",o=e=>r(e)&&!!e.trim();const c=e=>Number.isSafeInteger(e)&&e>=0&&e<Number.MAX_SAFE_INTEGER;const l=(e,t="记录结构")=>{if(!e)throw Error(t+"无法通过核对。请保留原文件，检查来源版本或换一份完整备份。")}
;const d=(e,t)=>{l(Array.isArray(e),t);return e};const u=(e,t)=>d(e,t).every(r);const p=(e,t,n)=>l(i(e)&&s(e).every(e=>t.includes(e)),n||"字段或版本")
;const f=e=>r(e)&&/^[1-9]\d{3}-\d{2}-\d{2}$/.test(e)&&Number.isFinite(Date.parse(e))&&new Date(e).toISOString().slice(0,10)===e;const m=e=>l(f(e),"记录日期")
;const h=e=>l(r(e)&&/^\d{4}-\d\d-\d\dT(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d{1,3})?)?(?:Z|[+-]\d\d:\d\d)$/.test(e)&&f(e.slice(0,10))&&Number.isFinite(Date.parse(e)),"时间戳")
;const y=e=>r(e)&&/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(e);const g=new Set;const v=e=>{if(e===undefined||g.has(e))return;l(o(e)&&e.length<=128,"计时时区");try{new Intl.DateTimeFormat("zh-CN",{timeZone:e})
}catch{l(false,"计时时区")}g.add(e)};const w=e=>o(e)&&e.length<=256&&!/[\s"'<>\\\x00-\x1f]/.test(e)&&!a(Object.prototype,e)&&e!=="prototype";const b=e=>l(w(e),"记录编号");const k=(e,t,n)=>{b(t)
;l(!e.has(t),n+"编号重复，");e.add(t)};function x(e,t,n=false){const s=new Map;for(const a of d(e,t)){b(a?.id);l(!s.has(a.id),t+"编号重复，");if(n)l(o(a.name),t+"名称");s.set(a.id,a)}return s}
const I=(e,t,n)=>l(e.has(t),n+"关联");const E=(e,t)=>l(u(e,t)&&new Set(e).size===e.length,t);const O=/<(?:div class="(?:hmeta|hs)"|span class="(?:hno|pre|st (?:test|revised))"|br|\/div|\/span)>/g
;function D(e,t=0){l(t<=48,"嵌套层数");if(e===null||typeof e==="boolean")return;if(r(e)){l(e.length<=8*1024*1024,"单段文字长度");return}if(typeof e==="number"){
l(Number.isFinite(e)&&Math.abs(e)<=Number.MAX_SAFE_INTEGER,"数值");return}if(Array.isArray(e)){l(e.length<=2e5,"列表长度");for(const n of e)D(n,t+1);return}l(i(e),"字段类型");for(const n of s(e)){
l(!a(Object.prototype,n)&&n!=="prototype"&&n.length<=4096&&!/[\x00-\x1f<>]/.test(n),"字段名称");const s=e[n];if(n==="line")l(r(s)&&!s.replace(O,"").includes("<"),"复盘显示格式");if(n==="_t")l(c(s),"更新时间")
;if(n==="id"&&r(s))l(!/["'<>\\\x00-\x1f]/.test(s),"编号");if(n==="inten")l(s===""||c(s)&&s<=5,"情绪强度");D(s,t+1)}}function j(e,t=false){p(e,["review","preds","caps","hyps","timeline"],"聊天所选材料")
;if(e.review!=null||t)l(r(e.review),"材料文字");if(e.timeline!=null)l(u(e.timeline,"时序材料"),"时序材料");for(const s of d(t?e.preds:e.preds??[],"预测材料")){p(s,["text","result","actual"],"预测材料")
;l(n(s).every(r),"预测材料")}for(const n of d(t?e.caps:e.caps??[],"随手记材料")){p(n,["time","fact","emos","inten","quote","care"],"随手记材料");if(n.emos!=null)l(u(n.emos,"随手记材料"),"随手记材料")
;for(const e of["time","fact","quote","care"])if(e in n)l(r(n[e]),"随手记材料")}for(const n of d(t?e.hyps:e.hyps??[],"假设材料")){p(n,["no","text","sup","con"],"假设材料")
;l(r(n.text)&&c(n.no)&&["sup","con"].every(e=>!(e in n)||c(n[e])),"假设材料")}}function q(e){p(e,["date","materials"],"聊天附件");m(e.date);if(e.materials!==undefined)j(e.materials)}
function C(e,chat=false,t=false){p(e,["id","state","previous","version","contributors","lastFailure","stopReason",...chat?["base","hyps"]:[]],"回复恢复字段");b(e.id)
;l(["unknown","ok","failed","partial","stopped"].includes(e.state),"回复状态");if(e.base!=null)b(e.base);for(const t of["version","lastFailure"])if(e[t]!=null)b(e[t])
;if(e.stopReason!=null)l(r(e.stopReason),"回复结束原因");if(e.contributors!=null){l(d(e.contributors,"续写请求").length<=29,"续写请求数量");e.contributors.forEach(b)}if(e.previous!=null){l(!t,"嵌套原回答")
;if(!r(e.previous)){const t=e.previous;p(t,["text","generation","stopReason",...chat?["at","cards"]:[]],"原回答");l(r(t.text)&&(!t.stopReason||r(t.stopReason)),"原回答内容");if(t.at!=null)h(t.at)
;C(t.generation,chat,true);if(t.cards!=null)_(t.cards)}}for(const t of d(e.hyps??[],"原假设")){p(t,["no","text"],"原假设");l(c(t.no)&&r(t.text),"原假设")}}function M(e,chat=false){
p(e,chat?["role","content","at","ctx","partial","stopReason","generation","sourceId"]:["role","content","stopReason","partial","generation"],"对话字段")
;l(["user","assistant"].includes(e.role)&&r(e.content),"对话文字及角色");if(e.at!=null)h(e.at);if(e.sourceId!=null){l(e.role==="user","来源问题");b(e.sourceId)}if(e.ctx!=null){l(e.role==="user","聊天材料归属")
;q(e.ctx)}if(e.generation!=null){l(e.role==="assistant","回复归属");C(e.generation,chat)}if(e.partial!=null)l(typeof e.partial==="boolean","回复完成状态");if(e.stopReason!=null)l(r(e.stopReason),"回复结束原因")}
function T(e,t){p(t,["id","title","created","updated","messages","cards","sources","_t"],"聊天记录字段");b(t.id);l(e==="chat:"+t.id&&r(t.title),"聊天标题和编号");h(t.created);h(t.updated)
;for(const e of d(t.messages,"聊天消息"))M(e,true);if(t.cards!=null)_(t.cards,t.messages);if(t.sources!=null){const e=new Map,n=new Set;for(const n of t.messages)if(n.sourceId){
l(!e.has(n.sourceId),"来源问题编号");e.set(n.sourceId,n.content)}for(const s of x(t.sources,"聊天历史来源").values()){
p(s,["id","questionId","question","answer","state","at","request","version","stopReason","links"],"聊天历史来源");b(s.questionId);l(o(s.answer)&&o(s.question)&&e.get(s.questionId)===s.question,"来源问题与回答")
;l(["ok","stopped","partial","unknown"].includes(s.state),"来源完成状态");if(s.at!=null)h(s.at);if(s.stopReason!=null)l(r(s.stopReason),"来源停止原因");if(s.request!=null||s.version!=null){b(s.request)
;b(s.version)}l(d(s.links,"来源引用").length>0,"来源引用");for(const e of s.links){p(e,["type","id","slot","operation","hypId","linkedAt"],"来源卡片")
;l(["hyp","pred","ev"].includes(e.type)&&[0,1].includes(e.slot),"来源卡片位置");b(e.id);if(e.linkedAt!=null)h(e.linkedAt);if(e.type==="ev"){b(e.hypId);if(e.operation!=null)b(e.operation)
}else l(e.hypId==null&&e.operation==null,"来源卡片类型");const t=JSON.stringify([e.type,e.id,e.operation]);l(!n.has(t),"来源引用重复");n.add(t)}}}}function _(e,n){l(i(e),"聊天卡片");for(const[s,a]of t(e)){
p(a,["type","text","status","existing","ref","undoUntil","replaced","operation","kind","date","source"],"聊天卡片字段")
;l(/^(?:0|[1-9]\d*):[012]$/.test(s)&&(!n||n[s.split(":")[0]]?.role==="assistant"),"聊天卡片来源");l(["hyp","pred","ev","plan"].includes(a.type)&&["added","undone"].includes(a.status)&&r(a.text),"聊天卡片类型")
;if(a.source!=null)l(r(a.source),"卡片原文");if(a.operation!=null){l(a.type==="ev"&&["sup","con"].includes(a.kind)&&!a.existing,"证据写入");b(a.operation);m(a.date)}
if(a.existing!=null)l(typeof a.existing==="boolean","已有卡片标志");if(a.undoUntil!=null)l(c(a.undoUntil),"卡片时间");const e=a.ref;if(a.replaced!=null){l(a.type==="plan","替换的时段")
;for(const e of x(a.replaced,"原时间计划").values())l(y(e.start)&&(y(e.end)||e.end==="24:00")&&e.start<e.end,"原时间计划")}if(!e&&a.status==="undone")continue;if(a.type==="plan"){p(e,["date","ids"],"计划卡片")
;m(e.date);E(e.ids,"计划卡片时段");e.ids.forEach(b)}else if(a.type==="pred"){p(e,["date","id"],"预测卡片");m(e.date);b(e.id)}else{p(e,["id","no","hypId"],"假设或证据卡片");b(e.id);l(c(e.no)&&e.no>0,"假设编号")
;if(a.type==="ev")b(e.hypId)}}}function N(e){p(e,["summary","explores"],"当天 AI 记录");if(e.summary!=null){const t=e.summary;p(t,["text","at","model","stopReason","stopped","generation"],"当天总结")
;if(t.generation!=null)C(t.generation);l(r(t.text)&&(t.model==null||r(t.model))&&(t.stopReason==null||r(t.stopReason))&&(t.stopped==null||typeof t.stopped==="boolean"),"当天总结");h(t.at)}
for(const t of x(e.explores||[],"探索记录").values()){p(t,["id","at","model","messages"],"探索字段");h(t.at);if(t.model!=null)l(r(t.model),"探索模型");for(const e of d(t.messages,"探索消息"))M(e)}}function L(e,t){
m(e.slice("ai-explore:".length));p(t,["id","messages","input","materials","selection","contextSummary","model"],"探索草稿");if(t.id!=null)b(t.id);for(const e of d(t.messages||[],"探索草稿"))M(e)
;for(const e of["input","contextSummary","model"])if(t[e]!=null)l(r(t[e]),"探索文字");if(t.materials!=null)j(t.materials,true);if(t.selection!=null){
p(t.selection,["review","preds","caps","events","archives","hyps","timeline"],"探索材料选择");l(n(t.selection).every(e=>typeof e==="boolean"),"探索材料选择")}}function R(e,t,n){b(e.slice(5))
;p(t,["input","attachment","reply","index","userAt"],"聊天草稿");if(t.input!=null)l(r(t.input),"聊天输入");if(t.attachment!=null)q(t.attachment);if(t.reply!=null){M(t.reply,true)
;const e=n?.messages[t.index-1];l(c(t.index)&&t.index>0&&t.reply.role==="assistant"&&e?.role==="user"&&e.at===t.userAt,"未完成回复与原消息");h(t.userAt)}}function H(e){
const t=e.cols.meta["checklist:v1"],n=t?.outing;if(!n||t.trip||n.version!==19||!Array.isArray(n.decisions)||!Array.isArray(t.requirements))return;const s=new Set,a=new Map
;for(const e of t.requirements){
if(e.day===n.day&&!e.used&&!e.inactive)s.add(JSON.stringify([e.taskId,e.day,e.placeId||"",e.id]));else if(e.day!==n.day)a.set(JSON.stringify([e.taskId,e.placeId||"",e.id]),e.day)}
for(const e of n.decisions){if(!Array.isArray(e.keys)||e.keys.length<2||!e.keys.some(e=>s.has(e)))continue;e.keys=e.keys.filter(t=>{if(s.has(t))return true;try{const s=JSON.parse(t)
;return!(Array.isArray(s)&&s.length===4&&s[1]===n.day&&s[3]===e.id&&a.has(JSON.stringify([s[0],s[2],s[3]]))&&JSON.stringify(s)===t)}catch{return true}})}}function P(s){D(s)
;p(s,["cols","del","drafts"],"备份内容");const{cols:f,del:g,drafts:O}=s;p(f,e,"集合名称");l(e.every(e=>i(f[e]))&&i(g)&&i(O),"集合、草稿或删除信息");const{days:q,events:M,hyps:_,weeks:H,archives:P,meta:B}=f
;for(const[n,s]of t(g)){const t=n.indexOf("/"),i=n.slice(0,t),r=n.slice(t+1);l(t>0&&(e.includes(i)||i==="review")&&o(r)&&c(s)&&s>0,"删除标记");if(i==="review"){const e=r.slice(0,10),t=q[e]?.evening;m(e)
;l(!t||(t.sourceId||e)!==r,"已删除的每日复盘")}else if(a(f[i],r)){const e=f[i][r]?._t??(r==="tlcats"&&B.tlcatsUpdated?._t);l(c(e)&&e>s,"已删除的记录")}}for(const n of e)for(const[e,s]of t(f[n])){if(n!=="meta")b(e)
;l(i(s)||n==="meta"&&e==="tlcats"&&Array.isArray(s),"文档");if(["events","hyps","archives"].includes(n))l(s.id===e,"文档内外编号");if(n!=="meta")l(s.version===undefined&&s.schema===undefined,"文档版本")}
const z=B.planning||{},U=B["checklist:v1"],J=B.tripHistory?.trips||[];const F=z.tasks||[],W=x(F,"计划任务"),K=x(z.focuses||[],"周重点"),V=x(z.directions||[],"长期方向");const Y=e=>I(W,e,"计划任务")
;const $=new Set,G=new Set,X=new Set,Q=new Set,Z=new Set;const ee=e=>{if(e)l(a(_,e)||a(g,"hyps/"+e),"假设关联")}
;const te=["planning","checklist:v1","interruptions","actionSteps","timer","pendingTimer","tripHistory","reflows","tlcats","tlcatsUpdated","counters"];for(const[e,n]of t(B)){
if(e.startsWith("chat:"))T(e,n);else if(e.startsWith("memo:")){l(e==="memo:"+n.id&&r(n.text),"备忘录");b(n.id);if(n.created)h(n.created);if(n.updated)h(n.updated)}else if(e.startsWith("checkNote:")){
l(r(n.text),"检查反馈");Z.add(e)}else l(te.includes(e),"未知记录类别");if(e!=="checklist:v1")l(n.schema===undefined,"记录结构版本")
;if(n.version!==undefined)l(["planning","actionSteps"].includes(e)&&n.version===1,"业务版本")}if(B.planning){
p(z,["_t","version","tasks","directions","focuses","primary","moves","home","prepared"],"计划字段或版本");l(Array.isArray(z.tasks),"计划清单");for(const e of F){
p(e,["id","day","title","first","mini","criteria","when","placeId","placeName","focusId","done","cancelled","items","createdAt","updatedAt","completedAt","actionEpoch","savedSlot"],"任务字段");m(e.day)
;l(o(e.title),"任务名称");for(const t of["done","cancelled"])if(t in e)l(typeof e[t]==="boolean","任务状态");for(const t of["createdAt","updatedAt","completedAt"])if(e[t]!=null)l(c(e[t]),"任务时间")
;if(e.focusId)I(K,e.focusId,"周重点");if(e.items!=null)l(r(e.items)||Array.isArray(e.items),"任务物品")}for(const e of V.values())l(o(e.title),"长期方向");for(const e of K.values()){m(e.week);l(o(e.title),"周重点")
;if(e.directionId)I(V,e.directionId,"方向")}for(const[e,n]of t(z.primary||{})){m(e);Y(n);l(W.get(n).day===e,"重点日期")}for(const e of d(z.moves||[],"改期记录")){m(e.from);m(e.to);Y(e.id)}
for(const[e,n]of t(z.prepared||{})){m(e);l(c(n.at),"提前安排时间");x(n.tasks,"提前安排");for(const e of n.tasks)Y(e.id)}}function ne(e){for(const t of d(e,"证据列表")){
l(i(t)&&["sup","con"].includes(t.kind)&&(!t.str||["weak","strong"].includes(t.str)),"证据");if(t.date)m(t.date);if(t.note!=null)l(r(t.note),"证据文字")}}let se=0;const ae=new Set;for(const e of n(_)){
l(c(e.no)&&e.no>0&&!ae.has(e.no),"假设编号");se=Math.max(se,e.no);ae.add(e.no);m(e.created);if(e.revisedOn)m(e.revisedOn);if(e.updated)h(e.updated)
;l((o(e.text)||o(e.sit)||o(e.rea))&&["test","solid","revised"].includes(e.status),"假设");ne(e.ev);for(const t of d(e.history||[],"假设历史")){l(i(t),"历史假设");if(t.from)m(t.from);if(t.to)m(t.to);ne(t.ev||[])
}}if(B.counters||se)l(c(B.counters?.hypSeq)&&B.counters.hypSeq>=se,"假设编号计数器");function ie(e,t=false,n=true){if(n)k($,e?.id,"时间片");else b(e?.id)
;l(y(e.start)&&(y(e.end)||e.end==="24:00"||t&&!e.end),"时段起止");if(e.taskId)Y(e.taskId);if(e.planId)b(e.planId);if(e.cat)b(e.cat);v(e.zone);if(e.ms!==undefined)l(c(e.ms)&&e.ms>0,"时段毫秒数")
;if(e.offsetMs!==undefined)l(c(e.offsetMs)&&e.offsetMs<6e4,"时段偏移");if("startISO"in e||"endISO"in e){h(e.startISO);h(e.endISO);const t=Date.parse(e.endISO)-Date.parse(e.startISO)
;l(t>0&&(e.ms===undefined||t===e.ms),"时段长度")}else l(e.ms>0||!t&&e.end>e.start,"时段长度")}for(const[e,n]of t(q)){m(e);l(n.date===e,"每日记录日期")
;p(n,["date","preds","caps","evening","skip","plan","tl","tlShort","ai","_t"],"每日记录字段");if(n.ai!=null)N(n.ai);for(const e of d(n.preds||[],"预测")){k(X,e?.id,"预测");l(r(e.text),"预测文字");ee(e.hid)
;if(e.at)h(e.at);l(!e.id.includes(".")&&(!e.result||["hit","miss","half"].includes(e.result)),"预测结果")}for(const t of d(n.caps||[],"随手记")){k(G,t?.id,"随手记");h(t.at);ee(t.hyp)
;for(const e of["body","emos","tags"])if(t[e]!=null)l(u(t[e],"随手记"),"随手记");if(t.reviewId)l(M[t.reviewId]?.capRef===e+"|"+t.id,"随手记与单件复盘")}const t=n.evening;if(t!=null){
l(["std","min"].includes(t.mode)&&i(t.raw),"每日复盘");if(t.at)h(t.at);if(t.edited)h(t.edited);if(t.sourceId)l(w(t.sourceId)&&t.sourceId.split("|")[0]===e,"每日复盘来源");ee(t.D?.hid)}
for(const e of["plan","tl","tlShort"])for(const t of d(n[e]||[],"时间片"))ie(t,e==="tlShort")}for(const e of n(M)){m(e.date);l(o(e.title)||o(e.facts),"单件复盘正文");if(e.created)h(e.created)
;if(e.updated)h(e.updated);for(const t of["body","emos"])if(e[t]!=null)l(u(e[t],"单件复盘"),"单件复盘");ee(e.Dres?.hid)}for(const[e,n]of t(H)){m(e);if(n.at)h(n.at)
;l(u(n.said||[],"周复盘")&&u(n.did||[],"周复盘"),"周复盘")}for(const e of n(P)){m(e.date);h(e.imported);l(e.data?.format==="review-archive/v1"&&e.data.date===e.date&&o(e.data.summary?.headline),"对话存档")
;for(const t of[e.data.summary.points,e.data.open_questions,e.data.claude_view,e.data.deep_dive?.timeline,e.data.deep_dive?.gaps])if(t!=null)l(u(t,"存档段落"),"存档段落")
;for(const t of d(e.data.predictions||[],"存档预测"))l(r(t?.text),"存档预测");for(const t of d(e.applied,"存档的假设操作")){l(c(t.no)&&["new","evidence","update"].includes(t.kind),"存档的假设操作");ne(t.ev||[])}
if(e.resolvedQ)l(d(e.resolvedQ,"存档的问题").every(c),"存档的问题")}for(const e of x(B.tlcats||[],"时序类别",true).values())if(e.color)l(/^#[0-9a-f]{6}$/i.test(e.color),"类别色彩")
;const re=B.timer||B.pendingTimer?.timer;l(!(B.timer&&B.pendingTimer),"重复计时");if(B.pendingTimer){l(i(re),"待确认计时");h(B.pendingTimer.until);v(B.pendingTimer.zone)}if(re){
p(re,["_t","cat","label","startISO","zone","actionStep","taskId","planDates","planId"],"计时字段");b(re.cat);h(re.startISO);v(re.zone);if(re.taskId)Y(re.taskId);if(re.planId)b(re.planId)
;for(const[e,n]of t(re.planDates||{})){m(e);b(n)}}for(const e of["actionSteps","interruptions"])if(B[e]){l(i(B[e].byTask),"行动记录");for(const[n,s]of t(B[e].byTask)){Y(n)
;for(const t of e==="interruptions"?d(s,"中断记录"):[s]){k(Q,t?.id,"行动记录");l(t.taskId===n,"行动与任务");if(e==="actionSteps"){l(r(t.step),"下一步");h(t.confirmedAt)}else{m(t.day);h(t.at)
;if(t.timerStart)h(t.timerStart);if(t.closedAt)h(t.closedAt);l(r(t.note)&&c(t.rev)&&["pending","resumed","cancelled","done","replaced"].includes(t.status),"中断记录")}}}}const oe=e=>{l(i(e),"调整快照")
;for(const t of d(e.parts,"调整时段")){m(t.date);ie(t.row,false,false)}for(const t of d(e.tasks,"调整中的任务"))Y(t.id)};if(B.reflows){const e=B.reflows;l(i(e.original),"首次重排");for(const[n,s]of t(e.original)){
m(n);oe(s)}for(const t of x(e.records,"调整记录").values()){m(t.day);h(t.at);if(t.undoneAt)h(t.undoneAt);l(a(e.original,t.day)&&Array.isArray(t.rows),"重排历史");oe(t.before);oe(t.after);if(t.marks){
const e=t.marks;E(e.checked,"撤销勾选");E(e.skipped,"撤销跳过");if(e.route)for(const t of d(e.route,"撤销路线"))l(Array.isArray(t)&&t.length===2&&t.every(w),"撤销路线")
;if(e.items)for(const t of x(e.items,"撤销物品").values())l(Array.isArray(t.basis),"撤销依据")}}}const ce=new Set,le=e=>{if(U?.schema!==2)return;const t=/^(?:i|p|via|out)(\d+)$/.exec(e)
;if(t)l(+t[1]<=U.seq,"清单编号计数器")};const de=(e,t)=>{const n=x(e,t,true);for(const e of n.keys())le(e);return n};const ue=e=>{for(const t of d(e||[],"行为来源")){p(t,["type","id"],"行为来源字段");b(t.id)
;l(["day","hyp","event"].includes(t.type),"行为来源");if(t.type==="event")l(a(M,t.id)||a(g,"events/"+t.id),"单件来源");if(t.type==="hyp")ee(t.id);if(t.type==="day")m(t.id.split("|")[0])}}
;const pe=new Set,fe=new Map,me=new Set;const he=e=>JSON.stringify([e.taskId,e.day,e.placeId||"",e.id]);function ye(e){for(const t of d(e||[],"物品来源")){b(t.id);m(t.day);Y(t.taskId)}}function ge(e,t){
for(const n of de(e,"路线站次").values()){p(n,["scene","id","name"],"路线字段");b(n.scene);if(t)I(pe,n.scene,"待到达站")}}function ve(e,t){for(const n of x(e,"出行决定").values()){
p(n,["id","mode","scene","name","keys"],"物品决定字段");l(["take","later","pickup","omit"].includes(n.mode)&&o(n.name),"物品决定");b(n.scene);E(n.keys,"物品来源");if(t){I(pe,n.scene,"取物地点");I(fe,n.id,"物品决定")
;for(const e of n.keys){I(me,e,"决定与计划");l(JSON.parse(e)[3]===n.id,"决定与物品")}}}}function we(e){const t=de(e,"随身物品");for(const e of t.values()){
l(!e.status||["given","returned"].includes(e.status),"物品去向");ye(e.sources)}return t}function be(e,t,n){const s=de(t.actions,"检查动作");for(const a of s.keys()){
if(e)Z.delete("checkNote:"+JSON.stringify([e.id,n,t.stop||0,a]))}return s}function ke(e,t,n,s){const a=be(e,t,s),i=s==="leave"?we(t.bag):new Map;for(const e of a.keys())l(!i.has(e),"动作与物品编号")
;if(n!==undefined){E(n,"勾选编号");for(const e of n)l(a.has(e)||i.has(e),"勾选内容")}if(t.day)m(t.day);ye(t.sources);for(const e of d(t.events||[],"物品变动")){b(e.id)
;l(o(e.name)&&["add","acquire","give","return","restore","undoAdd"].includes(e.op),"物品变动")}}function xe(e,t){
const n=["version","id","day","departedAt","departure","route","handled","stops","before","bag"]
;p(e,n.concat(t?["stopId","stop","name","phase","deferred","showLeave","stationDay","remaining","routeId","diverted","decisions","actions","waived","ignored","pickups","needs","sources","events"]:["endedDay"]),"出行字段")
;if(!t||e.id){k(ce,e.id,"出行");le(e.id)}if(!t||e.day)m(e.day);if(!t)m(e.endedDay);const s=e.version===19;l(s||e.version===undefined&&!("departure"in e||"remaining"in e||"route"in e),"出行版本");if(s){
b(e.id);m(e.day);l(c(e.departedAt)&&Array.isArray(e.stops)&&e.route?.length,"出发快照");ge(e.route,false);we(e.departure);if(e.handled)E(e.handled,"已处理需求")}
if(e.before)ke(e,e.before,e.before.checked,"before");const a=d(e.stops||[],"实到站次");for(let t=0;t<a.length;t++){const n=a[t];l(o(n.name)&&n.stop===t+1,"实际站号");if(s){
l(n.id===e.id+"/"+n.stop&&Array.isArray(n.checked)&&Array.isArray(n.events),"实际站次");m(n.day);b(n.scene)}ke(e,n,n.checked,"leave")}if(!t){we(e.bag);l(!s||a.length>0,"已结束出行");return}
l(c(e.stop)&&e.stop>0&&o(e.name),"当前站");if(s){l(e.stop===a.length+1&&e.stopId===e.id+"/"+e.stop&&["transit","arrived","leave"].includes(e.phase),"进行中的站次");m(e.stationDay);ge(e.remaining,true)
;ve(e.decisions,false);l(Array.isArray(e.events),"本站物品变动");if(e.routeId)b(e.routeId);if(e.diverted){b(e.diverted.scene);ge(e.diverted.remaining,false)}}de(e.needs,"缺少物品");ke(null,e,U.checked,"leave")}
if(U&&U.schema===undefined){p(U,["_t","scene","places","extra","checked","skipped","leaving"],"旧清单字段");l(c(U.scene)&&d(U.places,"旧地点")[U.scene]&&typeof U.leaving==="boolean","旧清单")
;for(const e of U.places)l(o(e.name)&&d(e.items,"旧物品").length&&e.items.every(o),"旧地点");for(const e of[U.checked,U.skipped,U.extra])l(d(e,"旧清单").every(o),"旧清单")}else if(U){
p(U,["_t","schema","seq","scene","fixed","places","catalog","extra","checked","skipped","trip","requirements","packDay","packing","outing"],"清单字段或版本")
;l(U.schema===2&&c(U.seq)&&(U.trip===null||i(U.trip)),"清单结构或版本");for(const[e,t]of de(U.catalog,"清单目录")){l(["thing","before","leave"].includes(t.kind),"目录类型");fe.set(e,t);ue(t.refs)
;if(t.history)for(const e of d(t.history,"动作版本"))l(c(e.at)&&o(e.name),"过去的动作")}for(const e of de(U.places,"地点").values())if(!e.off)pe.add(e.id);I(pe,U.scene,"当前地点")
;for(const e of[U.fixed,U.extra,...U.places.map(e=>e.items)])for(const t of x(e,"清单模板").keys())I(fe,t,"清单模板");E(U.checked,"清单勾选");E(U.skipped,"清单跳过");if(U.packDay)m(U.packDay)
;for(const e of d(U.requirements||[],"计划需求")){const t=he(e);Y(e.taskId);m(e.day);const n=W.get(e.taskId)
;l(!me.has(t)&&fe.get(e.id)?.kind==="thing"&&n.day===e.day&&(n.placeId||"")===e.placeId,"计划所需物品");me.add(t)}if(U.outing){const e=U.outing;p(e,["day","version","route","away","decisions"],"出发前字段")
;l(!U.trip&&e.version===19&&e.route?.[0]?.scene===U.scene,"出发前路线或版本");m(e.day);ge(e.route,true);ve(e.decisions,true);if(e.away){E(e.away,"暂不考虑地点");for(const t of e.away)I(pe,t,"暂不考虑地点")}}
if(U.packing){l(!U.trip&&U.packing.scene===U.scene,"出发检查");for(const e of be(null,U.packing,"before").values())l(c(e.index),"出发动作顺序")}if(U.trip)xe(U.trip,true)}const Se=new Set
;for(const e of F)if(Array.isArray(e.items))for(const t of e.items){if(r(t))continue;const n=he({...t,day:e.day,taskId:e.id,placeId:e.placeId});l(!Se.has(n)&&me.has(n),"任务与清单物品");Se.add(n)}
l(Se.size===me.size,"计划需求数量");if(B.tripHistory){p(B.tripHistory,["trips","_t"],"出行历史版本");d(B.tripHistory.trips,"出行历史");for(const e of J)xe(e,false)}l(!Z.size,"反馈与历史站次")
;p(O,["drafts-v1","plan-drafts","interrupt-draft","quick-draft","flow-draft","design-draft","inputs"].map(e=>"stream20-"+e),"草稿类别");for(const e of n(O))l(i(e),"草稿内容")
;for(const[e,n]of t(O["stream20-drafts-v1"]||{})){if(e.startsWith("chat:")){l(!a(g,"meta/"+e),"已删除的聊天草稿");R(e,n,B[e]);continue}if(e.startsWith("ai-summary:")){m(e.slice(11))
;p(n,["text","materials","generation"],"总结草稿");l(r(n.text),"总结草稿");j(n.materials,true);C(n.generation);continue}if(e.startsWith("ai-explore:")){L(e,n);continue}
l(i(n)&&/^(morning|evening|min|week|event|capture|import):/.test(e),"表单草稿");if(e.startsWith("event:"))l(!a(g,"events/"+e.slice(6)),"已删除的单件草稿")
;if(/^(evening|min):/.test(e)&&n._reviewBase)l(q[e.split(":")[1]]?.evening,"已删除的复盘草稿")}const Ie=O["stream20-design-draft"];if(Ie)ue(Ie.sources);return true}const B=e=>{try{
return new Date(e).toISOString().slice(0,10)}catch{return""}};function z(e){let a=0;for(const[i,r]of t(e||{})){if(!r)continue
;if(i==="stream20-plan-drafts")for(const[e,n]of t(r))a+=e.startsWith("week:")?s(n).length:1;else if(i==="stream20-quick-draft")a+=(o(r.title)?1:0)+s(r.drafts||{}).length;else if(["stream20-drafts-v1","stream20-inputs"].includes(i))a+=n(r).filter(Boolean).length;else if(s(r).length)a++
}return a}const U=e=>(e["checklist:v1"]?.catalog||[]).filter(e=>e.kind!=="thing"&&(e.origin||e.refs?.length||e.history?.length));const J=e=>t(e).filter(([e])=>e.startsWith("memo:")).map(([,e])=>e)
;const F=e=>t(e).filter(([e])=>e.startsWith("chat:")).map(([,e])=>e);function W({cols:a,drafts:i}){const r=Object.fromEntries(e.map(e=>[e,s(a[e]).length]))
;const{days:o,hyps:c,weeks:l,archives:d,events:u,meta:p}=a;const f=p.planning||{},m=f.tasks||[],h=p["checklist:v1"],y=p.tripHistory?.trips||[],g=J(p),v=U(p)
;const w=n(p.interruptions?.byTask||{}).flat(),b=p.reflows?.records||[];let k="",x="";const I=e=>{if(e&&(!k||e<k))k=e;if(e&&e>x)x=e};let E=0,O=0;for(const[e,n]of t(o)){I(e);E+=n.caps?.length||0
;O+=(n.tl?.length||0)+(n.tlShort?.length||0)}for(const e of s(l))I(e);for(const e of n(c)){I(e.created);I(e.revisedOn);for(const t of[e,...e.history||[]])for(const e of t.ev||[])I(e.date)}
for(const e of[...n(u),...n(d)])I(e.date);for(const e of[...m,...b,...w])I(e.day);for(const e of f.focuses||[])I(e.week);for(const e of y){I(e.day);I(e.endedDay)}I(h?.trip?.day);I(h?.outing?.day)
;I(h?.packDay);for(const e of g){I(B(e.created));I(B(e.updated))}const D=F(p),j=n(o).filter(e=>e.ai?.summary).length;const q=n(o).reduce((e,t)=>e+(t.ai?.explores?.length||0),0);for(const e of D){
I(B(e.created));I(B(e.updated));for(const t of e.messages)if(t.at)I(B(t.at))}if(!k){for(const e of v)if(e.createdAt)I(B(e.createdAt));I(B(p.timer?.startISO||p.pendingTimer?.timer?.startISO))}return{
from:k,to:x,counts:{"每日记录":r.days,"单件复盘":r.events,"个人假设":r.hyps,"行为设计":v.length,"出行历史":y.length,"未完成计划":m.filter(e=>!e.done&&!e.cancelled).length,"未提交草稿":z(i),"周复盘":r.weeks,"对话归档":r.archives,"随手记":E,
"备忘录":g.length,"实际时段":O,"中断记录":w.length,"调整记录":b.length,...D.length?{"聊天对话":D.length,"聊天消息":D.reduce((e,t)=>e+t.messages.length,0)}:{},...j?{"AI总结":j}:{},...q?{"AI探索":q}:{}},documents:r}}
const K=e=>String(e??"").replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[e]));const V=e=>{if(!Number.isFinite(e)||e<=0)return""
;const t=Math.floor(e/6e4),n=e%6e4/1e3;return[t?t+" 分钟":"",n?n+" 秒":""].filter(Boolean).join(" ")};const Y=e=>{const t=e=>Number(e.slice(0,2))*60+Number(e.slice(3))
;const n=e.ms??(e.startISO?Date.parse(e.endISO)-Date.parse(e.startISO):(t(e.end)-t(e.start))*6e4);return V(n)};function $(e,s="",a=""){P(e);if(s)m(s);if(a)m(a)
;if(s&&a&&s>a)throw Error("起始日期不能晚于结束日期。");const{days:i,hyps:o,events:c,weeks:l,archives:d,meta:u}=e.cols;const p=u.planning||{},h=u["checklist:v1"],y=W(e);const g=e=>e?(!s||e>=s)&&(!a||e<=a):!s&&!a
;const v=new Map,w=K;const b=e=>(e||[]).filter(Boolean).join("、");const k=(e,t)=>t==null||t===""?"":"<p><b>"+w(e)+"</b>"+w(t)+"</p>";const x=e=>e?"<p>"+w(e)+"</p>":""
;const I=(e,t)=>!t?"":"<article><h3>"+w(e)+"</h3>"+t+"</article>";const E=(e,t,n)=>{if(!n||!g(e))return;if(!v.has(e))v.set(e,[]);v.get(e).push(I(t,n))}
;const O=e=>e.nextIf||e.nextThen?k("下次","如果"+(e.nextIf||"……")+"，我就"+(e.nextThen||"……")):"";const D=e=>k("写完的感觉",{light:"轻一点",same:"差不多",heavy:"更沉了"}[e]);const j=e=>o[e]?"H"+o[e].no:e?"原假设已移除":""
;const q=e=>k("关联假设",e?.text||j(e?.hid));const C=e=>e.text||"在"+(e.sit||"……")+"时，我可能会"+(e.rea||"……");const M=({done:e,cancelled:t})=>e?"已完成":t?"已取消":"未完成"
;const T=e=>k((e.role==="user"?"我":"Claude")+(e.partial?" · 未完成":e.stopReason==="max_tokens"?" · 已截断":""),e.content);for(const e of F(u)){const t=new Map,n=B(e.created);for(const s of e.messages){
const e=B(s.at)||n;if(!g(e))continue;if(!t.has(e))t.set(e,[]);t.get(e).push(T(s))}for(const[s,a]of t)E(s,g(n)?"聊天 · "+e.title:"聊天 · 续",a.join(""))}const _=new Map((p.tasks||[]).map(e=>[e.id,e]))
;const N=new Map((p.directions||[]).map(e=>[e.id,e]));const L=new Map((p.focuses||[]).map(e=>[e.id,e]));const R=new Map((u.tlcats||["上课","学习","运动","吃饭","娱乐","社交","休息","睡觉","通勤","杂事"].map((e,t)=>({
name:e,id:"c"+t}))).map(e=>[e.id,e.name]));const H=e=>[e.start+(e.end&&e.end!==e.start?"–"+e.end:""),e.label||_.get(e.taskId)?.title,R.get(e.cat)].filter(Boolean).join(" · ")
;for(const[e,n]of t(p.prepared||{}))E(e,"提前的安排",n.tasks.map(e=>k(e.id===n.primary?"最重要":e.slot||"未定时",e.title+(e.id===n.primary&&e.slot?" · "+e.slot:""))).join(""))
;for(const e of L.values())E(e.week,"本周重点",x(e.title)+k("长期方向",N.get(e.directionId)?.title));for(const e of _.values()){
let t=x(e.title)+k("第一步",e.first)+k("最小行动",e.mini)+k("完成标准",e.criteria)+k("何时",e.when)+k("地点",e.placeName)
;t+=k("要带上",Array.isArray(e.items)?b(e.items.map(e=>r(e)?e:e.name)):e.items)+k("周重点",L.get(e.focusId)?.title);t+=k("保留的一步",u.actionSteps?.byTask?.[e.id]?.step)
;E(e.day,(p.primary?.[e.day]===e.id?"最重要的计划":"计划")+" · "+M(e),t)}for(const[e,n]of t(i)){if(!g(e))continue;let t=(n.plan||[]).map(e=>k("计划",H(e))).join("")
;const s=[...n.tl||[],...n.tlShort||[]].sort((e,t)=>e.start.localeCompare(t.start));for(const e of s)t+=k("投入",H(e)+" · "+Y(e))+k("当时在做",e.actionStep);E(e,"计划与实际",t)
;E(e,"预测与对照",(n.preds||[]).map(e=>k({hit:"符合",miss:"落空",half:"部分符合"}[e.result]||"预测",e.text)+k("实际",e.actual)+k("关联假设",j(e.hid))).join(""));for(const t of n.caps||[]){
const n=b(t.emos)+(t.inten?"　强度 "+t.inten+"/5":"")
;E(e,"随手记",x(t.fact)+k("原话",t.quote)+k("感受",n)+k("身体",b(t.body))+k("我做了",t.did)+k("想做没做",t.wanted)+k("在乎",t.care)+k("标记",b(t.tags))+k(t.hypKind==="con"?"反例":"支持",j(t.hyp)))}const a=n.evening;if(a){
const t=a.raw,n=t.A||{},s=t.C||{}
;const i=k("投入最多",b([n.b0,n.b1,n.b2]))+k("主动做的事",n.self)+k("意外",t.surprise||a.surprise)+k("那一刻",s.fact||t.q1)+k("原话",s.quote)+k("身体",s.body)+k("行动",s.did)+k("在乎",s.care||t.q2)+k("换个角度",s.third)+k("下次想试",t.q3)+q(a.D)+k("留意",t.E?.watch||a.E?.watch)+k("明天的预测",t.E?.tmr||a.E?.tmr)+O(t)+D(a.after)
;E(e,a.mode==="std"?"每日复盘":"轻量复盘",i||x("当天已回看。"))}if(n.skip)E(e,"留白",x(n.skip.reason))
;if(n.ai?.summary)E(e,"AI 总结"+(n.ai.summary.stopped?" · 已停止":n.ai.summary.stopReason==="max_tokens"?" · 已截断":""),x(n.ai.summary.text))
;for(const[t,s]of(n.ai?.explores||[]).entries())E(e,"AI 探索 · 第 "+(t+1)+" 轮",s.messages.map(T).join(""))}for(const e of n(u.interruptions?.byTask||{}).flat()){const t={pending:"待继续",replaced:"另留说明",
done:"已完成",cancelled:"已取消",resumed:"已继续"}[e.status];const n=e.timerStart?Date.parse(e.at)-Date.parse(e.timerStart):0;E(e.day,"中断 · "+t,x(_.get(e.taskId)?.title)+k("当段计时",V(n))+k("回来之后",e.note))}
for(const e of u.reflows?.records||[])E(e.day,"当日调整"+(e.undoneAt?" · 已撤销":""),e.rows.map(e=>k(e.title||"安排",[e.before,e.after].filter(Boolean).join(" → "))).join(""));for(const e of n(c)){
const t=e.capRef?.split("|")||[]
;E(e.date,"单件复盘 · "+e.title,x(e.facts)+k("原话",e.quote)+k("感受",b(e.emos)+(e.inten?"　强度 "+e.inten+"/5":""))+k("身体",b(e.body))+k("事前预期",e.expect)+k("实际差异",e.gap)+k("岔路口",e.fork)+k("别的做法",e.alt)+k("选择的原因",e.why)+k("在乎",e.care)+k("换作朋友",e.friend)+q(e.Dres)+O(e)+D(e.after)+k("起点",f(t[0])?t[0]+" 的随手记":"")||x("仅保存了标题。"))
}const z=e=>{const t=e.src?.startsWith("review:")?e.src.slice(7):"",n=t.slice(0,10),s=i[n]?.evening;const a=s&&g(n)&&(s.sourceId||n)===t?s.raw?.q1:""
;return k((e.kind==="con"?"反例":"支持")+(e.str==="weak"?" · 弱":e.str==="strong"?" · 强":""),[e.date,e.note||a||(t?"来源不可用":"")].filter(Boolean).join("　")||"未写说明")};const $=new Map;const G=(e,t,n)=>{
if(e&&g(t)){if(!$.has(e))$.set(e,[]);$.get(e).push(t+" "+n)}};for(const e of n(c))G(e.Dres?.hid,e.date,e.title);for(const[e,n]of t(i))G(n.evening?.D?.hid,e,"每日复盘");for(const e of n(o)){
for(const t of[...e.history||[],e]){const n=t===e?e.revisedOn||e.created:t.from||e.created;const s=(t.ev||[]).filter(e=>g(e.date||n));const a=t!==e?"过去的表述":e.status==="solid"?"较可信":"待验证"
;if(g(n)||s.length)E(g(n)?n:s[0].date,"假设 H"+e.no+" · "+a,x(C(t))+s.map(z).join("")+k("相关复盘",b($.get(e.id))))}}const X=new Map((h?.places||[]).map(e=>[e.id,e]))
;const Q=e=>e==="fixed"?"每次出门":X.get(e)?.name||"原场景已移除";const Z=e=>{if(e.type==="event"){const t=c[e.id];return t?[t.date,g(t.date)?t.title:"单件复盘"].join(" "):"原复盘已移除"}if(e.type==="hyp")return j(e.id)
;const t=e.id.slice(0,10),n=i[t]?.evening;return n&&(n.sourceId||t)===e.id?t+" 每日复盘":"原复盘已移除"};for(const e of U(u)){const t=[{id:"fixed",items:h.fixed
},...h.places].find(t=>t.items.some(t=>t.id===e.id));const n=t?.off||t?.items.find(t=>t.id===e.id)?.off;const s=(e.history||[]).filter(e=>e.at).map(e=>B(e.at)).filter(g)
;const a=s.at(-1)||B(e.createdAt||e.updatedAt);const i=Q(t?.id)
;E(a,"行为设计 · "+(n?"已停用":"已启用"),x("如果"+(e.kind==="leave"?"我准备离开"+(t?.id==="fixed"?"所在地点":i):"我准备出门"+(t?.id==="fixed"?"":"去"+i))+"，我就"+e.name)+k("来源",b((e.refs||[]).map(Z)))+k("曾经的写法",b([...new Set((e.history||[]).filter(t=>t.at&&g(B(t.at))&&t.name!==e.name).map(e=>e.name))])))
}for(const e of u.tripHistory?.trips||[]){if(!g(e.day))continue;const t=(e.route||[]).map(e=>e.name).join(" → ");const n=e.stops.filter(e=>e.arrived).map(e=>e.name).join(" → ")
;let s=k("原定路线",t)+k("确认到达",n)+k("出发时",b(e.departure?.map(e=>e.name)));for(const t of[e.before,...e.stops].filter(Boolean)){const n=t===e.before;if(n&&!t.actions?.length)continue
;s+="<h4>"+w(n?"出门前":"第 "+t.stop+" 站 · "+t.name)+"</h4>";for(const e of t.events||[])s+=k({give:"交出",return:"归还",add:"添加",restore:"恢复随身",acquire:"获得",undoAdd:"撤销添加"}[e.op],e.name)
;for(const a of t.actions||[]){s+=k(!t.checked?"检查":t.checked.includes(a.id)?"已勾选":"未勾选",a.name);const i=u["checkNote:"+JSON.stringify([e.id,n?"before":"leave",t.stop||0,a.id])]
;if(i)s+=k("亲自记录的结果",i.text)}}E(e.day,"出行回看",s+k("结束时随身",b(e.bag.filter(e=>!e.status).map(e=>e.name))))}for(const e of n(d)){const t=e.data,n=t.deep_dive||{}
;let s=x(t.summary.headline)+(t.summary.points||[]).map(x).join("");for(const e of t.predictions||[])s+=k("预测",e.text)+k("实际",e.actual)+k("判断",e.result)
;s+=k("时刻",n.moment)+(n.timeline||[]).map(x).join("")+k("记不清的地方",b(n.gaps));for(const t of e.applied)s+=k("H"+t.no,t.text)+k("原来的判断",t.oldText)+(t.ev||[]).map(z).join("")
;s+=k("行动",t.if_then)+k("明天的预测",t.tomorrow_prediction);for(const[n,a]of(t.open_questions||[]).entries())s+=k(e.resolvedQ?.includes(n)?"已解决":"待解问题",a);s+=k("对话中的其他观点",b(t.claude_view))
;E(e.date,"对话存档",s)}for(const[e,n]of t(l))E(e,"这一周的观察",k("预测偏差",n.dir)+k("我说在乎",b(n.said))+k("时间实际去了",b(n.did))+k("曾以为",n.was)+k("这周看到",n.saw))
;for(const e of J(u))E(B(e.updated||e.created),"备忘",x(e.text));const ee=[...v.keys()].sort().map(e=>"<section><h2>"+w(e||"未注明日期")+"</h2>"+v.get(e).join("")+"</section>").join("")
;const te=[s||y.from,a||y.to].filter(Boolean).join(" 至 ")
;return'<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+"<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'\">"+"<title>我的观察记录</title><style>"+'*{box-sizing:border-box}body{margin:auto;background:#f7f5ef;color:#273e38;max-width:48rem;padding:clamp(1rem,6vw,4.6rem);font:17px/1.85 "Songti SC","SimSun",serif;overflow-wrap:anywhere}'+"header{border-top:3px solid #386451;padding-top:1rem}small,b,h2,h3,h4{font:500 .87rem/1.8 system-ui,sans-serif;color:#486651}"+"h1{font-size:2rem;line-height:1.35;margin:.4em 0}h2{margin:3rem 0 .9rem;padding-top:.75rem;border-top:1px solid #bac7bc;font-size:1.35rem;letter-spacing:.04em}"+"article{margin:1.5rem 0}h3{font-size:1.06rem;color:#193d32;font-weight:600;margin-bottom:.45rem}h4{margin:.5rem 0}p{white-space:pre-wrap;margin:.15em 0}b{margin-right:.9em}"+"@media print{body{background:white;font-size:11pt;padding:0}h2,h3,h4{break-after:avoid}article{break-inside:avoid}}</style>"+"<header><small>溪流之上　·　个人阅读本</small><h1>我的观察记录</h1>"+x(te)+"<small>私人明文，妥善保管。这里只收录供阅读的记录，不能用来恢复应用。周记录归在周一，出行归在出发日。仅有时间戳的设计、备忘和聊天消息按协调世界时归日。不含未发送的草稿和聊天附件。</small></header>"+(ee||x("所选日期内没有可阅读的正文。"))+"</html>"
}return{validate:P,stats:W,readable:$,repairMovedSources:H}})();const gt=(()=>{const e=new TextEncoder,t=new TextDecoder("utf-8",{fatal:true});const n=e.encode("XLYS"),s=37,a=64*1024*1024;const i={
data:20,checklist:2,outing:19,trip:19,planning:20,precision:18,recovery:20,design:19,journal:20,drafts:20};const r=["17.0","18.0","19.0","20.0","7.0.0"]
;const o=e=>Array.from(e,e=>e.toString(16).padStart(2,"0")).join("");const c=()=>{if(!globalThis.crypto?.subtle||!crypto.getRandomValues)throw Error("这里无法使用浏览器加密。请用新版浏览器从本机地址打开，未生成无密码备份。")}
;const l=e=>crypto.getRandomValues(new Uint8Array(e));const d=async t=>o(new Uint8Array(await crypto.subtle.digest("SHA-256",e.encode(JSON.stringify(t)))));async function u(t,n){
if(typeof t!=="string"||!t.length||t.length>1024)throw Error("请填写备份密码。");const s=await crypto.subtle.importKey("raw",e.encode(t),"PBKDF2",false,["deriveKey"]);return crypto.subtle.deriveKey({
name:"PBKDF2",salt:n.subarray(5,21),iterations:6e5,hash:"SHA-256"},s,{name:"AES-GCM",length:256},false,["encrypt","decrypt"])}const p=e=>({name:"AES-GCM",iv:e.subarray(21,33),additionalData:e,
tagLength:128});async function f(t,f,m="7.0.0",h=(new Date).toISOString()){c();if(!r.includes(m))throw Error("来源版本未知。");if(!f||f.length<8)throw Error("请设置至少 8 位密码，建议使用更长的独特短语。");yt.validate(t)
;const y={format:1,versions:i,source:m,id:o(l(16)),created:h,zone:Intl.DateTimeFormat().resolvedOptions().timeZone||"UTC",offset:new Date(h).getTimezoneOffset(),stats:yt.stats(t),digest:await d(t),
snap:t};const g=e.encode(JSON.stringify(y)),v=new Uint8Array(s);if(s+g.length+16>a)throw Error("记录超过本版 64 MiB 文件上限，未生成不完整备份。");v.set(n);v[4]=1;v.set(l(28),5)
;new DataView(v.buffer).setUint32(33,g.length+16);const w=await crypto.subtle.encrypt(p(v),await u(f,v),g);return new Blob([v,w],{type:"application/octet-stream"})}async function m(e,o){c()
;if(!e||e.size<s+16||e.size>a)throw Error("请选择完整备份文件，最大 64 MiB。");const l=new Uint8Array(await e.arrayBuffer()),f=l.subarray(0,s);if(n.some((e,t)=>e!==f[t]))throw Error("无法识别文件。请选择 .stream 完整备份。")
;if(f[4]!==1)throw Error("此备份需要其他版本的应用，请保留原文件。");if(new DataView(f.buffer).getUint32(33)!==l.length-s)throw Error("文件长度不符，可能没有下载完整。");const m=await u(o,f);let h;try{
const e=t.decode(await crypto.subtle.decrypt(p(f),m,l.subarray(s)));h=JSON.parse(e);if(JSON.stringify(h)!==e)throw Error("ambiguous")}catch{throw Error("密码不匹配或文件已损坏。请核对密码，或重新选择原文件。")}
if(h?.format!==1||!r.includes(h.source)||JSON.stringify(h.versions)!==JSON.stringify(i))throw Error("无法识别这份记录的版本。请用相应版本打开。")
;if(!/^[a-f0-9]{32}$/.test(h.id)||typeof h.zone!=="string"||!Number.isInteger(h.offset)||!Number.isFinite(Date.parse(h.created))||new Date(h.created).toISOString()!==h.created)throw Error("备份说明不完整。")
;new Intl.DateTimeFormat("zh-CN",{timeZone:h.zone});yt.validate(h.snap);if(await d(h.snap)!==h.digest||JSON.stringify(yt.stats(h.snap))!==JSON.stringify(h.stats))throw Error("记录内容和文件清单不一致。");return h}
return{pack:f,open:m,hash:d,max:a}})();const vt=(()=>{let e=null,t=false,n=0;const s=e=>e?new Date(e).toLocaleString("zh-CN",{hour12:false}):"还没有"
;const a=e=>!e.from?"还没有带日期的记录":e.from===e.to?e.from:e.from+" 至 "+e.to;const i=e=>Object.values(e.documents).reduce((e,t)=>e+t,0);const r=e=>document.getElementById("vault-"+e)
;const o=(e,t,n="")=>'<button type="button" class="btn '+n+'" id="vault-'+e+'">'+t+"</button>"
;const l=(e,t)=>"<label>"+t+'<input id="vault-'+e+'" type="password" maxlength="1024" autocomplete="off" spellcheck="false"></label>'
;const d=(e,t)=>'<section class="vault-part"><h2>'+e+"</h2>"+t+"</section>";const u=(e,t)=>"<label>"+t+'<input type="date" id="vault-'+e+'"></label>'
;const p=e=>'<div class="vault-grid">'+Object.entries(e.counts).filter(([,e])=>e).map(([e,t])=>"<span>"+L(e)+" <b>"+t+"</b></span>").join("")+"</div>";const f=()=>"stream20-vault-log";function m(e,t){
let n={};try{n=JSON.parse(y.getItem(f())||"{}")||{};if(e){n[e]=t;y.setItem(f(),JSON.stringify(n))}}catch{}return"上次生成　"+L(s(n.pack))+"<br>上次验过文件　"+L(s(n.check))}function g(e){
return Object.entries(e.list).filter(([e])=>e!==Oe.active).map(([e,t])=>'<div class="vault-copy"><strong>'+L(t.label)+"</strong> · "+L(e.slice(0,7))+'<p class="fine">'+(t.staged?"尚未启用 · ":"保留于 ")+L(s(t.pausedAt||t.created))+"</p>"+'<button type="button" class="btn ghost sm" data-version="'+L(e)+'">核对与切换</button> '+'<button type="button" class="linkbtn" data-discard="'+L(e)+'">移除此份</button></div>').join("")
}const v="stream20-interrupt-draft";function w(){const e=Oe.inputs[v],t=S.meta.pendingTimer,n=t?.timer
;if(!n?.taskId||!e?.id||e.edit||e.taskId!==n.taskId||e.timerStart!==n.startISO||typeof e.note!=="string")return null
;if(!(Date.parse(n.startISO)<=Date.parse(e.at)&&Date.parse(e.at)<=Date.parse(t.until)))return null;const s=sc(e.taskId)
;if((s?.id||"")!==e.previousId||(s?.rev||0)!==e.previousRev||nc(e.taskId).some(t=>t.id===e.id||t.editId===e.id))return null;return Wo(Fo().find(t=>t.id===e.taskId))?e:null}function b(e,t,n){
const{id:s,taskId:a,timerStart:i,note:r}=e,o=t.toISOString();const c=nc(a).slice(),l=c.at(-1);if(l?.status==="pending")c[c.length-1]=rc(l,"replaced",o);const d={id:s,taskId:a,day:Qo(a).day,at:o,
note:r,timerStart:i,status:"pending",rev:1};if(n&&r.trim())n.actionStep=r.trim();c.push(n?rc(d,"resumed",n.startISO):d);return["meta","interruptions",ic(S.meta.interruptions,a,c)]}function k(){
const e=S.meta.pendingTimer;if(!e)return"";const{timer:t,until:n}=e,a=w(),i=a?.at||n,r=Date.parse(i)-Date.parse(t.startISO)
;const c=a?"<p>你在 "+L(s(a.at))+" 点了「被打断了」。按这个时刻停表，之后到备份时的时间不计入。</p>"+'<p id="vault-pause-note">中断草稿　'+L(a.note||"还没写说明")+'</p><p class="fine">确认后保存中断和说明。可以回到「今天」继续写。</p>':""
;return d("上次计时，等你确认","<p>"+L(t.label||kr(t.cat).name)+" · "+L(t.zone||e.zone)+"</p><p>从 "+L(s(t.startISO))+" 到 "+L(s(i))+"（按本机时间显示）。之后的时间没有计入。</p>"+c+'<label>实际投入秒数，可改到毫秒<input id="vault-seconds" type="number" min="0" step="0.001" value="'+Math.max(0,r/1e3)+'"></label>'+o("end",a?"确认中断并保存说明":"按这段时长结束")+" "+o("restart",a?"保存中断后从现在继续":"记入后从现在继续","ghost")+'<p class="fine">若不计入原来的时段，请把秒数改为 0。</p>')
}const x="http://zwgcb.cn",I="https://zwgcb.cn";const E=location.origin===I&&/^#records\?receive=([0-9a-f]{32})$/.exec(location.hash)?.[1];function O(){
if(location.origin===x)return d("转到 HTTPS 正式站","<p>把上面这份记录和草稿复制到同一浏览器的新标签页。原页保留，核对后再切换。请允许打开新标签页。</p>"+o("transfer","复制到正式站"))
;if(E)return d("从原页面接收记录","<p>正在核对本机记录。请保留原页面。当前"+(c?"账号为 "+L(c.username):"使用访客身份")+"。</p>");return""}async function D(e){if(location.origin!==x||window.top!==window)throw Error("请在原浏览器中直接打开有记录的页面。")
;const t=Array.from(crypto.getRandomValues(new Uint8Array(16)),e=>e.toString(16).padStart(2,"0")).join("");const n=window.open(I+"/api/update#records?receive="+t,"_blank")
;if(!n)throw Error("浏览器没有打开正式站。请允许新标签页后重试。");let s;const a=new Promise(e=>{const a=s=>{if(s.origin===I&&s.source===n&&s.data?.type==="journal-ready"&&s.data.id===t)e(true)}
;const i=setTimeout(()=>e(false),18e4);s=()=>{clearTimeout(i);window.removeEventListener("message",a)};window.addEventListener("message",a)});try{T("请在新标签页核对。保留此页，直到确认转移成功。")
;const{snap:s,created:i}=await pt();yt.repairMovedSources(s);yt.validate(s);const r=JSON.stringify(s);if((new TextEncoder).encode(r).length>gt.max)throw Error("记录过大，无法一次转移。")
;if(!await a||!e()||n.closed)throw Error("未能连接新页面，请重试。");n.postMessage({type:"journal-copy",id:t,payload:r,created:i},I);T("已向正式站标签页发送副本。请在那里核对，本页原记录仍保留。")}finally{s()}}function j(){if(!E)return false
;const t=window.opener,s=++n;const a=()=>s===n&&fe==="records"&&location.hash==="#records?receive="+E;const i=setTimeout(()=>{o();if(a())T("未收到记录。请返回有数据的原页面，重新点「复制到正式站」。",true)},9e4);function o(){
clearTimeout(i);window.removeEventListener("message",c)}async function c(n){if(!t||n.source!==t||n.origin!==x||n.data?.type!=="journal-copy"||n.data.id!==E)return;o();if(!a())return;window.opener=null
;try{const{payload:t,created:s}=n.data;if(typeof t!=="string"||(new TextEncoder).encode(t).length>gt.max||typeof s!=="string"||new Date(s).toISOString()!==s)throw Error();const i=JSON.parse(t)
;yt.validate(i);const o=await gt.hash(i),c=await pt();if(!a())return;const l={snap:i,id:o.slice(0,32),created:s,stats:yt.stats(i),source:"本机 HTTP 页面"};const d=R(c,l);e={local:c,data:l}
;r("result").innerHTML=d;T("已收到。请核对「待用」一栏，当前记录还没有改变。");M(r("preview"))}catch{if(a())T("未能核对完整记录，请保留两页，返回原页面查看提示。",true)}}if(!t){o();T("请从有数据的原页面点「复制到正式站」。",true);return true}
window.addEventListener("message",c);t.postMessage({type:"journal-ready",id:E},x);return true}function q(){const e=Oe.marker,t=yt.stats({cols:S,drafts:Oe.inputs}),n=g(e)
;return'<div class="vault">'+'<header id="vault-active" data-id="'+L(Oe.active)+'"><div class="vault-kicker">正在使用 · '+L(e.list[Oe.active].label)+(Oe.active==="base"?"":" · "+L(Oe.active.slice(0,7)))+"</div>"+"<h1>"+L(t.from?a(t):"从今天，留下一份记录")+"</h1>"+"<p>保存在这台设备的当前浏览器里。"+(location.protocol==="file:"?"你打开的是文件版。":"本机入口 "+L(location.host)+"。")+"清除网站数据或更换浏览器后，需用备份找回。</p>"+(Oe.notice?'<p class="warn">'+L(Oe.notice)+"</p>":"")+p(t)+'<p class="fine" id="vault-log">'+m()+"</p></header>"+O()+k()+d("带走完整记录","<p>登录和添加主屏幕都不会自动备份你的记录。请把备份另存一处，记住密码。忘记后无法找回。</p>"+'<div class="vault-fields">'+l("pass","设置密码，至少 8 位")+l("repeat","再输入一次")+"</div>"+o("create","创建完整备份")+'<p class="fine">仅备份文件加密。本机记录仍保存在浏览器中。</p>')+'<div id="vault-messages"><p id="vault-status" role="status"></p><p id="vault-error" role="alert"></p></div>'+d("检查备份与恢复",'<p>选择 .stream 备份或旧版 JSON。先核对内容，再决定是否恢复。</p><label class="vault-file">选择备份文件<input type="file" accept=".stream,.json,application/json,application/octet-stream" id="vault-file"></label>'+l("unlock","备份密码，旧版明文 JSON 可留空")+o("check","检查备份文件","ghost")+'<div id="vault-result"></div>')+'<div id="vault-versions">'+(n?d("本机保留的其他记录","<p>每一份都独立保留，不自动合并。</p>"+n):"")+"</div>"+d("留一份可读的文字",'<p>静态网页可以独立阅读，不能用来恢复。日期留空表示不限。</p><div class="vault-fields">'+u("from","从")+u("to","到")+"</div>"+'<label class="vault-agree"><input id="vault-private" type="checkbox">我知道这份文件含未加密的私人内容</label>'+o("read","导出阅读版 HTML","ghost"))+"</div>"
}function C(e,t){const n=document.createElement("a"),s=URL.createObjectURL(e);n.href=s;n.download=t;document.body.append(n);try{n.click()}finally{n.remove();setTimeout(()=>URL.revokeObjectURL(s),6e4)}
}const M=e=>e?.scrollIntoView({block:"nearest"});const T=(e,t=false)=>{if(!r("status"))return;r("status").textContent=t?"":e;r("error").textContent=t?e:"";M(r("messages"))}
;const _=()=>new Promise(e=>setTimeout(e,25));const N=(e,t)=>e.list[t].label+" · "+t.slice(0,7);function R(e,t,n){const i=e.snap,r=t.snap,c=yt.stats(i),l=[];let d=0,u=0,p=0,f=0
;for(const e of ce)for(const[t,n]of Object.entries(i.cols[e])){const s=r.cols[e][t];if(!s)d++;else if(!De(n,s)){p++;if((n._t||0)>(s._t||0))u++}}for(const e in i.del){
const t=e.indexOf("/"),n=e.slice(0,t),s=e.slice(t+1);if(n==="review"){const e=s.slice(0,10),t=r.cols.days[e]?.evening;if(t&&(t.sourceId||e)===s)f++}else if(r.cols[n]?.[s])f++}
if(d)l.push("当前有 "+d+" 份文档在另一份里找不到。");if(u||e.m.list[Oe.active].changed>Date.parse(t.created))l.push("本机有更新的记录，切换后仍会保留。");if(p)l.push("有 "+p+" 份同编号文档内容不同，包含计划与清单等关联数据。")
;if(c.counts.未提交草稿&&!De(i.drafts,r.drafts))l.push("两份记录里的草稿不同。");if(f)l.push("这份记录含本机已删除的内容（"+f+" 处）。切换后原文可能重新可见。");const m=r.cols.meta;if(m["checklist:v1"]?.trip)l.push("有一趟出行还在进行。")
;if(m.timer||m.pendingTimer)l.push("有计时待你确认，之后的时间不会自动计入。");if(i.cols.meta.timer)l.push("当前计时在切换时暂停，切回后需确认。")
;if(!n&&Object.values(e.m.list).some(e=>e.backup===t.id))l.push("这份备份已经恢复过。再次恢复会另存一份，不会叠加记录。")
;const h=Object.entries(t.stats.counts).filter(([e,t])=>t||c.counts[e]).map(([e,t])=>"<tr><th>"+L(e)+"</th><td>"+c.counts[e]+"</td><td>"+t+"</td></tr>").join("")
;return'<section id="vault-preview"><h3>'+(n?"切换前核对":t.source==="本机 HTTP 页面"?"原页面记录核对":"文件检查通过")+"</h3><p>"+L(s(t.created))+" · "+L(t.zone||"本机副本")+(n?"":" · "+(/^[0-9]/.test(t.source)?"v":"")+L(t.source))+"</p>"+"<p>当前　"+L(a(c))+"<br>待用　"+L(a(t.stats))+"</p>"+"<table><thead><tr><th>内容</th><th>当前</th><th>待用</th></tr></thead><tbody>"+h+"</tbody></table>"+l.map(e=>'<p class="warn">'+L(e)+"</p>").join("")+"<p>两份记录分别保存，不合并。切换后随时可以回来。</p>"+(n?"":o("restore","另存一份并核对"))+' <button class="linkbtn" id="vault-cancel">取消</button><div id="vault-report"></div></section>'
}function P(e,t,n){if(!e.timer)return;e.pendingTimer={timer:e.timer,until:t,zone:e.timer.zone||n||Qi(),_t:Date.parse(t)};delete e.timer}
const B=e=>gt.hash([ce.map(t=>Object.keys(e.cols[t]).sort().map(n=>[n,e.cols[t][n]])),e.del,e.drafts]);async function z(e,t){const n=crypto.randomUUID(),s=t.snap
;if(s.cols.meta.timer)delete s.del["meta/pendingTimer"];P(s.cols.meta,t.created,t.zone);yt.validate(s);const a=await B(s);const i=s=>{Le(s,e.m);s.list[n]={label:"恢复自 "+t.created.slice(0,10),
created:Date.now(),backup:t.id,staged:true,imprint:a};s.rev++;return s};if(le==="idb")return Fe(["control","editions"],true,(e,t,a)=>{i(a);We(e,t,n,s);t.put(a,"primary");return{key:n,m:a}})
;return it(e=>{const t=i(e.m);e.other[n]=s;return{key:n,m:t}})}async function U(e,t,n=false){const s=(s,a)=>{Le(s,t);if(!Object.hasOwn(s.list,e)||e===s.active)throw Error(Ee)
;if(n)delete s.list[e];else{const t=Date.now();s.list[s.active].pausedAt=t;if(a.timer)P(a,new Date(s.list[e].pausedAt||t).toISOString());delete s.list[e].staged;delete s.list[e].imprint;s.active=e
;s.epoch++}s.rev++;return s};if(le==="local")return it(t=>{const a=t.m.active;if(!n&&t.other[e].cols.meta.timer)delete t.other[e].del["meta/pendingTimer"];s(t.m,t.other[e].cols.meta);if(!n){
t.other[a]=t.snap;t.snap=t.other[e]}delete t.other[e];return t.m});return Fe(["control",Me(e)],true,async(t,a,i)=>{const r=t.objectStore(Me(e)),o=Ce(e,"meta","timer");const c=await Je(r.get(o)),l={
timer:c};s(i,l);if(n){if(e==="base")r.clear();else r.delete(IDBKeyRange.bound([e],[e,[]]));for(const t of["del","drafts"])a.delete(qe(e,t))}else if(c){const t=qe(e,"del"),n=await Je(a.get(t))
;delete n["meta/pendingTimer"];a.put(n,t);r.delete(o);r.put(l.pendingTimer,Ce(e,"meta","pendingTimer"))}a.put(i,"primary");return i})}function J(e){Oe.marker.list=e.list;const t=g(e)
;r("versions").innerHTML=t?d("本机保留的其他记录",t):""}function F(t,n,s){e={key:t,m:n}
;r("report").innerHTML="<h3>读回核对通过</h3><p>"+L(N(n,t))+" · "+i(yt.stats(s))+" 份文档。正文、编号、删除标记、草稿和关联已核对。</p>"+"<p>切换后，当前这份记录和之后的新增内容都可以分别找回。</p>"+o("switch","确认切换到这份记录")
;if(r("restore"))r("restore").remove();M(r("report"))}function W(){e=null;if(r("result"))r("result").innerHTML=""}function K(){n++;W()}async function Y(s){if(t)return;const a=s.id.slice(6),i=++n
;const o=()=>i===n&&fe==="records";const c=async e=>{if(!o())throw Error("操作已取消");T(e);await _();if(!o())throw Error("操作已取消")};const l=e=>{const t=r(e),n=t.value;t.value="";return n};t=true
;s.disabled=true;try{s.closest(".vault-part")?.append(r("messages"));if(a==="transfer")return await D(o);if(a==="cancel"){W();T("已取消，仍在使用原来的记录。");return}if(a==="end"||a==="restart"){
const{timer:e,until:t}=S.meta.pendingTimer,n=w(),s=Math.round(r("seconds").valueAsNumber*1e3);if(!Number.isSafeInteger(s)||s<0||s>366*864e5)throw Error("请核对实际秒数（最多 366 天）。")
;const i=new Date(Date.parse(e.startISO)+s);if(n&&(+i>Date.parse(t)||+i>Date.now()))throw Error("中断时刻不能晚于备份或当前时间。");const o=ir(e,i).map(e=>({...e,kind:rr(e.row)?"tlShort":"tl"}))
;if(a==="restart"&&e.taskId)Qo(e.taskId);const c=a==="restart"?{...e,startISO:(new Date).toISOString(),zone:Qi()}:undefined;const l=[["meta","pendingTimer"],["meta","timer",c]];if(n)l.push(b(n,i,c))
;await yo(o,l,null,false,()=>{location.hash="tl"},[],n?[[v]]:[]);return}if(a==="create"||a==="read"){const e=a==="create",t=e?l("pass"):"",n=e?l("repeat"):"";const s=r("from").value,i=r("to").value
;if(e&&t!==n)throw Error("两次密码不一致，请重新输入。");if(!e&&(!r("private").checked||s&&i&&s>i))throw Error("请核对日期，并确认导出未加密的私人文字。");await c("正在核对保存中的内容…");const{snap:d,created:u}=await pt(),p=H(new Date(u))
;yt.repairMovedSources(d);await c(e?"正在校验并加密整份记录…":"正在整理所选日期的记录…");const f=e?await gt.pack(d,t,"7.0.0",u):new Blob([yt.readable(d,s,i)],{type:"text/html;charset=utf-8"});if(!o())return
;if(e)r("log").innerHTML=m("pack",u);C(f,"自我观察本_"+(e?"完整备份_":"阅读版_")+p+(e?".stream":".html"));T(e?"已生成备份并发起下载。请找到下载的文件，在下方重新选择并检查。":"已发起阅读版下载，请妥善保管。");return}if(a==="check"){W()
;const t=r("file").files[0],n=l("unlock");await c("正在解密并核对文件结构、编号与关联…");const s=await kt(t,n),a=await pt();if(!o())return;e={local:a,data:s};r("log").innerHTML=m("check",Date.now())
;T("文件可以打开。当前记录没有改变。");r("result").innerHTML=R(a,s);M(r("preview"));return}if(a==="restore"){const{local:t,data:n}=e;await c("正在写入独立副本。当前记录仍可使用…");const{key:s,m:a}=await z(t,n);if(!o())return;J(a)
;await c("正在重新读取并逐份比对…");const i=await pt(s);if(!o())return;Le(i.m,a);if(!st(i.snap,n.snap))throw Error("新副本与原文件不一致，请保留原文件。");yt.validate(i.snap);T("核对完成，等待你确认。");F(s,a,i.snap);return}
if(s.dataset.version){W();const e=s.dataset.version;await c("正在核对保留的记录…");const t=await pt(),n=await pt(e);if(!o())return;Le(n.m,t.m);yt.validate(n.snap);const a=n.m.list[e]
;if(a.staged&&await B(n.snap)!==a.imprint)throw Error("副本与文件不一致。请重新选择原文件。");if(!o())return;r("result").innerHTML=R(t,{snap:n.snap,stats:yt.stats(n.snap),created:a.changed||a.created},true)
;F(e,n.m,n.snap);return}if(s.dataset.discard){W();const e=s.dataset.discard,{m:t}=await pt();if(!o()||!confirm("永久移除「"+N(t,e)+"」？其中独有的记录将无法找回。正在使用的记录不变。"))return;const n=await U(e,t,true);if(o()){
r("active").after(r("messages"));J(n);T("已移除所选副本。")}return}if(a==="switch"){const{key:t,m:n}=e;await c("正在确认其他页面没有新增内容…");await Be();if(!o()||Oe.pending.size||Oe.errors.size)throw Error(Ee)
;await U(t,n);try{y.setItem("stream20-switch",V())}catch{}location.replace(location.href.split("#")[0]+"#records");location.reload()}}catch(e){if(o()){
const t=e.name==="QuotaExceededError"?"空间不足，请保留备份并腾出空间。":e.name==="AbortError"?"写入中止，请重试。":e.message;T((t||"操作没有完成，请重试。")+" 当前记录未被替换。",true);if(a==="restore"||a==="switch")W()}}finally{
s.disabled=false;t=false}}document.addEventListener("click",e=>{const t=e.target.closest(".vault button");if(t){e.preventDefault();Y(t)}});document.addEventListener("change",e=>{
if(e.target===r("file")){K();T("文件已选择，输入密码即可核对。")}});window.addEventListener("storage",e=>{if(e.key===h("stream20-switch")){Oe.notice="其他页面已切换记录，请刷新本页。";re(Oe.notice)}});return{view:q,leave:K,
pendingPause:w,receive:j}})();const wt=e=>{let t="";for(let n=0;n<e.length;n+=32768)t+=String.fromCharCode(...e.subarray(n,n+32768));return btoa(t)}
;const bt=e=>Uint8Array.from(atob(e.replace(/\s/g,"")),e=>e.charCodeAt(0));async function kt(e,t){if(!e||e.size>gt.max||!e.size)throw Error("请选择完整的记录文件，最大 64 MiB。");const n=await e.slice(0,128).text()
;if(!n.trimStart().startsWith("{"))return gt.open(e,t);const s=()=>{throw Error("无法识别这份旧版文件，请保留原件。")};const a=(e,t)=>$e(e)&&Object.keys(e).every(e=>t.includes(e));let i;try{
i=JSON.parse(await e.text())}catch{s()}let r,o={},c,l;if(i?.cipher!==undefined||i?.kdf!==undefined){
if(!a(i,["app","v","kdf","cipher","salt","iv","data"])||i.app!=="自我观察本"||i.v!==1||i.kdf!=="PBKDF2-SHA256-200000"||i.cipher!=="AES-256-GCM")s()
;if(!globalThis.crypto?.subtle||!t)throw Error("请用支持加密的浏览器打开，输入原 GitHub 同步密码。");try{const e=bt(i.salt),n=bt(i.iv);if(e.length!==16||n.length!==12)s()
;const a=await crypto.subtle.importKey("raw",(new TextEncoder).encode(t),"PBKDF2",false,["deriveKey"]);const r=await crypto.subtle.deriveKey({name:"PBKDF2",salt:e,iterations:2e5,hash:"SHA-256"},a,{
name:"AES-GCM",length:256},false,["decrypt"]);const o=await crypto.subtle.decrypt({name:"AES-GCM",iv:n},r,bt(i.data));i=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(o))}catch{
throw Error("旧版同步密码不匹配或文件已损坏。")}if(!a(i,["cols","del","at"]))s();r=i.cols;o=i.del??{};c=i.at;l="旧版 GitHub 加密文件"}else{if(i?.app!=="自我观察本"||!a(i,["app","exportedAt",...ce]))s();r=i;c=i.exportedAt
;l="旧版明文 JSON（不含独立草稿和删除标记）"}if(!$e(r)||!ce.every(e=>$e(r[e]))||!c||!Number.isFinite(new Date(c).getTime()))s();const d=Ge(r,o);const u=Object.values(d.cols.hyps),p=d.cols.meta
;let f=u.reduce((e,t)=>Math.max(e,t.no||0),0);if(u.length&&!p.counters)p.counters={hypSeq:f};if(u.length&&(!Number.isSafeInteger(p.counters.hypSeq)||p.counters.hypSeq<f))s()
;for(const e of u)if(e.no==null){if(e.parent||e.child||e.status==="revised")throw Error("此文件仍有未整理的旧假设，请先在原版打开，确认迁移完成后再次导出。");e.no=++p.counters.hypSeq}yt.validate(d);const m=await gt.hash(d);return{
snap:d,id:m.slice(0,32),digest:m,stats:yt.stats(d),source:l,created:new Date(c).toISOString(),zone:"旧版未记录时区"}}const xt=(()=>{const e="zwgcb-data-v20.stream",t="zwgcb-data.json",n="guest-sync-v20"
;const s="未启用。访客可将当前这份记录加密后同步到自己的 GitHub 私有仓库。";let a=null,i=false,r=false,o="",l=false,d=null,u=null,p=false,f=null;const h=()=>!c&&le==="idb"&&de&&globalThis.crypto?.subtle;function g(){
if(!navigator.onLine)return"离线 · 本机保存";if(!a||c)return"本机保存";if(a.edition!==Oe.active)return"同步暂停";return r?"同步中…":l?"同步暂停":p?"等待同步":a.at?"已同步 "+J(new Date(a.at)):"本机保存"}
const v=(e,t)=>'<button type="button" class="btn ghost sm" data-github="'+e+'"'+(r?" disabled":"")+">"+t+"</button>";function w(){if(c)return"";const e=a||f
;let t='<p class="fine">'+(a?"已选择 "+L(a.repo)+"。只同步开启时的这份访客记录，包含未提交的草稿。":f?"原同步设置仍在，此版本不会自动改写旧文件。可取回旧文件或开启独立新版同步。":s)+"</p>"
;if(a?.edition&&a.edition!==Oe.active)t+='<p class="warn">当前已切换到另一份记录，同步已暂停。切回原来的记录后可以继续。</p>';if(!h())t+='<p class="fine">需要支持加密和主数据库的浏览器。仍可使用本机备份。</p>';else if(i){
t+='<label class="f">私有仓库<input id="gh-repo" autocomplete="off" value="'+L(e?.repo||"")+'" placeholder="所属用户/仓库名"></label>'+'<label class="f">仅授予这个仓库的内容读写权限<input type="password" id="gh-token" autocomplete="off" placeholder="'+(e?"留空沿用已存密钥":"访问密钥")+'"></label>'+'<label class="f">同步密码，至少 8 位<input type="password" id="gh-pass" autocomplete="new-password" placeholder="'+(e?"留空沿用原密码":"请单独保管")+'"></label>'+'<p class="fine">只有你知道同步密码。设备会保存加密后的连接设置以便重开后继续。此功能不能防止能使用当前浏览器的人访问记录。新版使用独立文件，不会覆盖旧版。</p>'+v("setup","连接并开启同步")+v("old","检查旧版同步文件")+v("cancel","取消")
}else{if(a)t+=v("run","立即同步")+v("open","查看云端记录");if(e)t+=v("old","检查旧版同步文件");t+=v("edit",e?"修改同步设置":"设置同步");if(a)t+=v("off","停止新版同步")}
if(d)t+='<p class="warn">云端与本机内容不同，已停止自动覆盖。可先核对云端文件，恢复为独立副本，原来的记录仍保留。</p>'+v("inspect","核对云端文件")+v("keep","确认使用本机这一份")
;return'<section class="card" id="guest-sync"><h2 class="stage">访客同步</h2><p class="fine">'+L(g())+"</p>"+t+'<p id="gh-state" class="'+(l?"warn":"fine")+'" role="status">'+L(o)+"</p></section>"}
function b(){const e=document.getElementById("guest-sync");if(e)e.outerHTML=w();_t()}function k(e){throw Error(e)}const x=()=>{m();if(!h())k("当前记录未启用访客同步。")};async function I(){
return Fe("control",false,async(e,t,s)=>{Le(s);return Je(t.get(n))})}async function E(e,t){x();let s;if(e){const t=await crypto.subtle.generateKey({name:"AES-GCM",length:256
},false,["encrypt","decrypt"]);const n=crypto.getRandomValues(new Uint8Array(12));const a=await crypto.subtle.encrypt({name:"AES-GCM",iv:n},t,(new TextEncoder).encode(JSON.stringify(e)));s={key:t,
iv:n,bytes:a,id:crypto.randomUUID()}}const i=await Fe("control",true,async(e,t,i)=>{Le(i);const r=await Je(t.get(n));if(r?.id!==a?.setting)k("其他页面已变更同步设置，请刷新。");if(s)t.put(s,n);else t.delete(n)
;return i.rev});a=e?{...e,setting:s.id}:null;if(a&&t!==i)queueMicrotask(()=>_(1e3))}function O(e){if(!/^[a-z0-9_-]+\/[a-z0-9_.-]+$/i.test(e.repo)||/\/\.{1,2}$/.test(e.repo))k("请按「用户/仓库」填写仓库名。")
;if(!e.token||!e.pass)k("请填写访问密钥和同步密码。")}async function D(e,t,n=false,s=null){x();O(e);const a=await fetch("https://api.github.com/repos/"+e.repo+t,{headers:{Authorization:"Bearer "+e.token,
Accept:n?"application/vnd.github.raw+json":"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28",...s?{"Content-Type":"application/json"}:{}},method:s?"PUT":"GET",
body:s?JSON.stringify(s):undefined,redirect:"error",credentials:"omit",cache:"no-store",signal:AbortSignal.timeout(6e4)});x();if(t&&!s&&a.status===404)return null
;if([409,422].includes(a.status))k("云端文件已经变化，请再次检查。");if(!a.ok)k("无法连接私有仓库，请核对访问密钥、仓库名和读写权限。");return n?a.blob():a.json()}async function j(e,t){const n=await D(e,"");if(n.private!==true)k("只能使用私有仓库。")
;const s="/contents/"+t,a=await D(e,s);if(!a)return null;if(a.type!=="file"||!a.sha||a.size>gt.max)k("云端文件结构或大小不受支持。")
;const i=a.encoding==="base64"&&a.content?new Blob([bt(a.content)]):await D(e,s,true);if(!i||i.size!==a.size)k("云端文件下载不完整。");return{sha:a.sha,file:new File([i],t,{type:"application/octet-stream"})}}
async function q(e){if(!e)k("仓库中未找到这份文件。");location.hash="records";for(let t=0;t<60;t++){const t=document.getElementById("vault-file");if(t){const n=new DataTransfer;n.items.add(e);t.files=n.files
;t.dispatchEvent(new Event("change",{bubbles:true}));t.scrollIntoView({block:"center"});document.getElementById("vault-unlock")?.focus();return}await new Promise(e=>setTimeout(e,30))}
k("请重新打开「我的记录」检查文件。")}const C=()=>{const e=e=>document.getElementById("gh-"+e)?.value||"",t=a||f;const n=i?e("repo").trim():t?.repo||"";const s=n===t?.repo;const r={repo:n,
token:e("token").trim()||(s?t.token:""),pass:e("pass")||(s?t.pass:""),edition:Oe.active};O(r);return r};async function M(t,n){if(!t||t.edition!==Oe.active)k("切回原先的记录再同步。")
;if(t.pass.length<8)k("新版同步密码至少 8 位。可先检查旧文件，再设置新密码。");const s=await pt(),r=s.snap;yt.repairMovedSources(r);const c=await gt.hash(r),l=await j(t,e);if((l?.sha||null)!==(t.sha||null)){
if(!l)k("云端文件已移除，请重新设置后再上传。");const e=await gt.open(l.file,t.pass);if(e.digest!==c&&n!==l.sha){d={...l,cfg:t};i=false;k("检测到不同的云端记录，请先核对。")}if(e.digest===c){i=false;d=null;await E({...t,sha:l.sha,
digest:c,at:Date.now()},s.m.rev);o="两份记录一致。";return}}if(!n&&l?.sha===t.sha&&c===t.digest){o="记录已同步。";return}if(n&&l?.sha!==n)k("云端记录已变化，请重新核对。");const u=await gt.pack(r,t.pass,undefined,s.created)
;const p={message:"更新加密记录",content:wt(new Uint8Array(await u.arrayBuffer()))};if(l)p.sha=l.sha;const f=await I();if(f?.id!==a?.setting)k("同步设置有变化，请刷新后重试。");const m=await D(t,"/contents/"+e,false,p)
;if(!m?.content?.sha)k("云端尚未确认写入，请重新检查。");i=false;d=null;await E({...t,sha:m.content.sha,digest:c,at:Date.now()},s.m.rev);o="这份记录已加密同步。"}async function T(n){if(r)return;if(n==="cancel"||n==="edit"){
i=n==="edit";o="";l=false;d=null;b();if(!i)_(1e3);return}if(n==="keep"&&(!d||!confirm("将用当前这份记录替换云端最新版。请先核对并另存云端文件。确定继续？")))return;if(n==="off"&&!confirm("停止新版自动同步并移除本机新版连接设置？原记录和仓库文件都保留。"))return
;if(["setup","run","off","keep"].includes(n)){clearTimeout(u);p=false}r=true;l=false;o="正在检查…";_t();if(document.getElementById("gh-state"))document.getElementById("gh-state").textContent=o;try{x()
;const s=async()=>{const s=await I();if(s?.id!==a?.setting){clearTimeout(u);p=false;a=null;d=null;k("另一页面已修改同步设置。本页已停止连接，请刷新。")}if(n==="off"){await E(null);clearTimeout(u);d=null;o="已停止新版同步。";return}
if(n==="inspect")return q(d?.file);if(n==="old"||n==="open"){const s=n==="open"?a:!i&&f?f:C();const r=await j(s,n==="open"?e:t);await q(r?.file);o="请在「我的记录」输入同步密码，核对文件。";return}
const r=n==="setup"?C():n==="keep"?d?.cfg:a;if(n==="setup"&&a&&r.repo===a.repo&&r.edition===a.edition&&r.pass!==a.pass){const t=await j(a,e);if(!t||t.sha!==a.sha)k("云端文件有变化，请先核对。")
;await gt.open(t.file,a.pass);r.sha=a.sha}await M(r,n==="keep"?d?.sha:null)};if(navigator.locks)await navigator.locks.request("zwgcb-v20-guest-sync",s);else await s()}catch(e){l=true
;o=e.name==="Error"?e.message:"同步暂未完成，请检查网络、仓库权限和本机存储。"}finally{r=false;b()}}function _(e=4e3){if(!a||c||i||d||a.edition!==Oe.active)return;p=true;clearTimeout(u);_t();u=setTimeout(()=>{
if(!a||i||d||!navigator.onLine)return;if(r)return _(1e3);p=false;void T("run")},e)}async function N(){if(!h())return;try{const e=JSON.parse(y.getItem("zwgcb-sync")||"null")
;if(e?.repo&&e?.token&&e?.pass)f=e}catch{}try{const e=await I();if(e){const t=await crypto.subtle.decrypt({name:"AES-GCM",iv:e.iv},e.key,e.bytes);a={...JSON.parse((new TextDecoder).decode(t)),
setting:e.id};O(a);_(1500)}}catch{l=true;o="本机同步设置暂时无法读取。原记录仍在。"}if(!i)b()}document.addEventListener("click",e=>{const t=e.target.closest?.("[data-github]");if(t){e.preventDefault()
;void T(t.dataset.github)}});addEventListener("online",()=>_(900));addEventListener("hashchange",()=>{if(i&&location.hash.split("?")[0]!=="#settings"){i=false;_(1e3)}})
;document.addEventListener("visibilitychange",()=>{if(!document.hidden)_(900)});function R(){if(c)return"";if(d)return"云端与本机内容不同，已暂停覆盖。请核对两份记录。"
;if(a&&a.edition!==Oe.active)return"已切换记录，同步暂停。切回原记录后可继续。";return l&&navigator.onLine?"同步暂停。"+o:""}return{card:w,label:g,start:N,schedule:_,issue:R}})();const St=()=>xt.card();const It=()=>xt.start()
;function Et(e,t,n){return Tr([[e,t,n]]).catch(e=>{re(e.message===Ee?Ee:"本机写入失败，请检查存储空间。");throw e})}function Ot(e,t){return Et(e,t,undefined)}let Dt=false;function jt(){if(Dt)return;Dt=true
;Promise.resolve().then(()=>{Dt=false;refresh()})}let At=JSON.parse(JSON.stringify(ge));function qt(){try{lt.setItem(_,JSON.stringify(ge));At=Y(ge);return true}catch{return false}}function Ct(){qt()}
async function Mt(e){const{type:t,id:n}=e;Zu.forget(e);for(const e of t==="event"?["event:"+n]:t==="day"?["min:"+n.slice(0,10),"evening:"+n.slice(0,10)]:[]){delete ge[e];delete At[e]}return true}
function Tt(e){try{y.setItem("stream20-source-change",JSON.stringify({nonce:V(),removed:e,epoch:Oe.epoch}))}catch{}}window.addEventListener("storage",e=>{
if(e.key!==h("stream20-source-change")||!e.newValue)return;let t;try{const n=JSON.parse(e.newValue);if(n.epoch!==Oe.epoch)return;t=n.removed}catch{return}if(!t||!de||!Fs(t))return
;const{type:n,id:s}=t,a=n==="day"?s.slice(0,10):s;const i=n==="event"?["event"]:n==="day"?["min","evening"]:[];if(n==="event")delete S.events[s];if(n==="hyp"){delete S.hyps[s]
;if(ye.hypOpen?.id===s)ye.hypOpen=null}if(n==="day")S.days[a].evening=null;for(const e of i){delete ge[e+":"+a];delete At[e+":"+a]}if(he?.key===a&&i.includes(he.type))he=null;Zu.forget(t);render()})
;function refresh(){if(fe==="records"&&N("#vault-active"))return;_t();if(fe==="memo"&&jo.doc&&N("#memo-text"))return;if(!he||!he.dirty){if(fe!=="hyps"||!ye.hypOpen&&!ye.hypNew)render()}}function _t(){
const e=N("#save-warning"),t=xt.issue();const n=Oe.errors.size>0||Oe.writeError;const s=Oe.writeError===Ee||Oe.errors.size&&Oe.inputConflict
;const a=n?s?"其他页面已更新。请先复制未保存的输入，再刷新核对。":"本机写入失败。请保留页面，检查存储空间后重试。":t;const i=e.querySelector("span");if(i.textContent!==a)i.textContent=a;e.hidden=!a;const r=e.querySelector("button")
;const o=Oe.errors.size||jo.dirty;r.hidden=!n;r.textContent=o?"重试保存":"查看处理方法";r.onclick=()=>{if(!o){i.textContent=s?"请保留当前页面，先复制输入到安全位置，再刷新核对最新版本。":"请保留当前页面，腾出设备空间并允许网站存储，再用原保存按钮重试。不要清除网站数据。";return}
for(const e of Oe.errors)if(Ae.includes(e))ct(e,Oe.inputs[e]);if(jo.dirty)void Ho().catch(e=>re(e.message))};const c=e.querySelector("a");c.hidden=!!n||!t
;c.onclick=()=>requestAnimationFrame(()=>N("#guest-sync")?.scrollIntoView({block:"center"}))}function Nt(e,t){
const n=/\.docx$/.test(e)?"application/vnd.openxmlformats-officedocument.wordprocessingml.document":"application/json";const s=t instanceof Blob?t:new Blob([t],{type:n});const a=()=>{
const t=URL.createObjectURL(s),n=document.createElement("a");n.href=t;n.download=e;document.body.appendChild(n);n.click();setTimeout(()=>{URL.revokeObjectURL(t);n.remove()},4e3);return{status:"saved"}
};let i=null;try{i=new File([s],e,{type:n})}catch(e){}const r=!!(window.matchMedia&&window.matchMedia("(pointer: coarse)").matches);let o=false;if(r&&i&&navigator.share&&navigator.canShare){try{
o=navigator.canShare({files:[i]})}catch(e){}}if(o){return navigator.share({files:[i],title:e}).then(()=>({status:"saved"}),e=>{if(e&&e.name==="AbortError")throw{code:"declined"};return a()})}
return Promise.resolve(a())}async function Lt(){ve={save:({filename:e,data:t})=>Nt(e,t)};await rt();if(!de)return;if(!vt.receive())void It();if(kp&&location.hash===Sp&&!Pu){
history.pushState(null,"",kp);Fu(kp,Sp)}try{if(sessionStorage.getItem("zwgcb-updated")){sessionStorage.removeItem("zwgcb-updated");re("已更新到 "+M+"。")}}catch{}}function Rt(e,t){if(e>t)return"future"
;const n=S.days[e],s=Ft(e).length+Kt(e).length;if(!n)return s?"part":"none";if(n.evening)return n.evening.mode==="std"?"std":"min";if(n.skip)return"skip"
;if(n.preds&&n.preds.length||n.caps&&n.caps.length||s)return"part";return"none"}function Ht(){let e=null;for(const t in S.days){const n=S.days[t]
;if(n.preds&&n.preds.some(e=>e.src!=="eve")||n.caps&&n.caps.length||n.evening||n.skip){if(!e||t<e)e=t}}return e}const Pt=(e,t)=>(e.ev||[]).filter(e=>e.kind===t).length;function Bt(e){
const t=z(e,6),n=B();const s={ws:e,we:t,days:[],misses:[],surprises:[],skips:{},emos:{},tags:{},capN:0,intSum:0,intN:0,preds:0,late:0,rec:0,newHyps:[],sup:0,con:0,revised:[],newInfo:0,heavy:0}
;for(let t=0;t<7;t++){const a=z(e,t),i=Rt(a,n),r=S.days[a];s.days.push({k:a,st:i});if(i==="std"||i==="min")s.rec++;if(!r)continue;(r.preds||[]).forEach(e=>{if(a>n)return;s.preds++
;if(e.src==="late")s.late++;if(e.result==="miss"||e.result==="half")s.misses.push(Object.assign({k:a},e))});(r.caps||[]).forEach(e=>{s.capN++;(e.emos||[]).forEach(e=>{s.emos[e]=(s.emos[e]||0)+1})
;if(e.inten){s.intSum+=e.inten;s.intN++}(e.tags||[]).forEach(e=>{s.tags[e]=(s.tags[e]||0)+1})});if(r.skip)s.skips[r.skip.reason]=(s.skips[r.skip.reason]||0)+1
;if(r.evening&&r.evening.surprise)s.surprises.push({k:a,text:r.evening.surprise});if(r.evening&&r.evening.after==="heavy")s.heavy++}Object.values(S.hyps).forEach(n=>{
if(n.created>=e&&n.created<=t)s.newHyps.push(n);(n.ev||[]).forEach(n=>{if(n.date>=e&&n.date<=t){if(n.kind==="sup")s.sup++;else s.con++}});(n.history||[]).forEach(a=>{
if(a.to>=e&&a.to<=t)s.revised.push(n)})});s.evs=Object.values(S.events).filter(n=>n.date>=e&&n.date<=t).sort((e,t)=>e.date.localeCompare(t.date))
;s.arcs=Object.values(S.archives||{}).filter(n=>n.date>=e&&n.date<=t).sort((e,t)=>e.date.localeCompare(t.date));s.evs.forEach(e=>{if(e.gap)s.surprises.push({k:e.date,
text:(e.title?e.title+"：":"")+e.gap,label:"单件复盘 · 事后回想的预期"})});s.newInfo=s.misses.length+s.surprises.length+(s.tags["不像自己"]||0)+s.con+s.revised.length;return s}function zt(){let e=null
;Object.values(S.hyps).forEach(t=>{if(t.revisedOn&&(!e||t.revisedOn>e))e=t.revisedOn});return e}function Ut(){const e=B()
;const t=Object.values(S.days).filter(t=>t.evening&&t.evening.after&&t.date>=z(e,-6)).sort((e,t)=>t.date.localeCompare(e.date)).slice(0,3);return t.length===3&&t.every(e=>e.evening.after==="heavy")}
const Jt=()=>Object.values(S.hyps).filter(e=>e.status!=="revised").sort((e,t)=>(t.updated||"").localeCompare(e.updated||""))
;const Ft=e=>Object.values(S.events||{}).filter(t=>t.date===e).sort((e,t)=>(e.created||"").localeCompare(t.created||""));const Wt=(e,t)=>Object.values(S.events||{}).find(n=>n.capRef===e+"|"+t)
;const Kt=e=>Object.values(S.archives||{}).filter(t=>t.date===e).sort((e,t)=>String(e.imported||"").localeCompare(String(t.imported||"")))
;const Vt=()=>Array.from(new Set(Object.keys(S.days).concat(Object.values(S.events||{}).map(e=>e.date),Object.values(S.archives||{}).map(e=>e.date))));function Yt(e){if(!e)return null
;const t=e.split("|"),n=S.days[t[0]],s=n&&(n.caps||[]).find(e=>e.id===t[1]);return s?{k:t[0],c:s}:null}function $t(e,t,n){const s=Yt(t+"|"+n);if(!s)return;const a=s.c;e.capRef=t+"|"+n;e.date=t
;if(!e.title)e.title=(a.fact||a.quote||"").slice(0,40);if(!e.facts)e.facts=[a.fact,a.did&&"我做了："+a.did,a.wanted&&"想做没做："+a.wanted].filter(Boolean).join("\n");if(!e.quote)e.quote=a.quote||""
;if(!(e.emos||[]).length)e.emos=(a.emos||[]).slice();if(!e.inten)e.inten=a.inten||0;if(!(e.body||[]).length)e.body=(a.body||[]).slice();if(!e.care)e.care=a.care||""}const Gt=e=>e&&e.no?"H"+e.no:"H?"
;function Xt(e){let t=0;Object.values(e||{}).forEach(e=>{if(e&&e.no>t)t=e.no});return t}const Qt=()=>S.meta&&S.meta.counters&&S.meta.counters.hypSeq||0;const Zt=()=>Math.max(Qt(),Xt(S.hyps))+1
;function en(e){return{id:V(),no:e.no||Zt(),text:e.text||Z(e.sit,e.rea),sit:e.sit||null,rea:e.rea||null,created:e.date||B(),updated:(new Date).toISOString(),status:"test",ev:e.ev||[],history:[],
revisedOn:null,origin:e.origin||"app",...e.src?{src:e.src}:{},verBy:null}}function tn(e,t){e.history=(e.history||[]).concat([{text:ee(e),sit:e.sit||null,rea:e.rea||null,ev:e.ev||[],
from:e.revisedOn||e.created,to:t,by:e.verBy||null,prevRevisedOn:e.revisedOn||null}])}function nn(e){const t={sup:0,con:0,supW:0,conW:0};(e||[]).forEach(e=>{if(e.kind==="con"){t.con++
;if(e.str==="weak")t.conW++}else{t.sup++;if(e.str==="weak")t.supW++}});return t}function sn(e){if(typeof e.src==="string"&&e.src.startsWith("review:")&&!e.note)return Fs({type:"day",id:e.src.slice(7)
})?.raw?.q1||"";return e.note||""}
const an=e=>'<li class="'+(e.kind==="con"?"c":"")+'"><span class="mono">'+(e.date?W(e.date):"")+"</span> "+(e.kind==="con"?"反例":"支持")+'<span class="strg '+(e.str==="weak"?"weak":"strong")+'">'+(e.str==="weak"?"弱":"强")+"</span>"+L(sn(e))+Su("ev",e)+"</li>"
;const rn=()=>'<div class="f"><div class="lab">证据强度</div>'+Qs("D.str",[["strong","强 · 当时记下或预测过"],["weak","弱 · 事后回想"]])+"</div>";let on=false;async function cn(){if(on||!de)return;on=true
;const e=Y(S.hyps)||{},t={},n=new Set;Object.values(e).forEach(s=>{if(s.status==="revised"||!s.parent||!e[s.parent])return;const a=[];let i=e[s.parent],r=0;while(i&&r++<50){a.unshift({text:ee(i),
sit:i.sit||null,rea:i.rea||null,ev:i.ev||[],from:i.created,to:i.revisedOn||s.created,by:null,prevRevisedOn:null});n.add(i.id);i=i.parent?e[i.parent]:null}
s.history=a.concat(Array.isArray(s.history)?s.history:[]);s.revisedOn=s.revisedOn||s.created;s.parent=null;t[s.id]=s});Object.values(e).forEach(e=>{if(e.status==="revised"&&!n.has(e.id)){
e.status="test";e.child=null;t[e.id]=e}});n.forEach(n=>{delete e[n];delete t[n]});let s=Math.max(Qt(),Xt(e));const a=new Set
;Object.values(e).sort((e,t)=>String(e.created||"").localeCompare(String(t.created||""))||String(e.id).localeCompare(String(t.id))).forEach(e=>{if(!e.text){e.text=Z(e.sit,e.rea);t[e.id]=e}
if(!Array.isArray(e.history)){e.history=[];t[e.id]=e}if(!e.no||a.has(e.no)){e.no=++s;t[e.id]=e}a.add(e.no)});const i=Object.keys(t);if(!i.length&&!n.size&&s<=Qt())return;try{
const e=i.map(e=>["hyps",e,t[e]]).concat(Array.from(n,e=>["hyps",e]));if(s>Qt())e.push(["meta","counters",{...S.meta.counters,hypSeq:s}]);await Tr(e)}catch(e){on=false
;Oe.notice="旧假设未能整理，原记录已保留。刷新后会重试。";re(Oe.notice)}refresh()}function ln(e,t,n){const s="cap:"+e+"|"+t.id,a=new Set([n&&n.hyp,t.hyp].filter(Boolean)),i=[];a.forEach(n=>{if(!S.hyps[n])return
;const a=Y(S.hyps[n]),r=JSON.stringify(a.ev||[]);const o=(a.ev||[]).find(e=>e.src===s);a.ev=(a.ev||[]).filter(e=>e.src!==s);if(t.hyp===n)a.ev.push({date:e,kind:t.hypKind==="con"?"con":"sup",
note:t.fact||t.quote||"随手记",str:o&&o.str==="weak"?"weak":"strong",src:s});if(JSON.stringify(a.ev)!==r){a.updated=(new Date).toISOString();i.push(["hyps",n,a])}});return i}function dn(e){
if(!e||typeof e.src!=="string"||!e.src.startsWith("cap:"))return null;const t=e.src.slice(4),n=t.indexOf("|");if(n<0)return null;const s=t.slice(0,n),a=t.slice(n+1),i=S.days[s]
;const r=i&&(i.caps||[]).find(e=>e.id===a);return r?{k:s,id:a,cap:r}:null}function un(e){if(dn(e))return"这条来自一条随手记。以后再改那条随手记，这里会按它重新生成（强弱会保留）。"
;if(e&&typeof e.src==="string"&&e.src.startsWith("arc:"))return"这条来自导入的复盘存档。撤回或替换那份存档时，它会被一起撤回。";return""}function pn(e){const t=ye.hypOpen||{},n=e.ev||[],s=B()
;let a='<div class="inline"><div class="lab">全部证据 · '+n.length+' 条（新的在上）</div><ul class="evs evedit">';n.map((e,t)=>[e,t]).reverse().forEach(([e,n])=>{if(t.ei===n){
const n=t.draft||{},i=(e,t)=>'<div class="seg">'+t.map(t=>'<button type="button" class="'+(n[e]===t[0]?"on":"")+'" data-act="evPick" data-f="'+e+'" data-v="'+t[0]+'" aria-pressed="'+(n[e]===t[0])+'">'+t[1]+"</button>").join("")+"</div>"
;a+='<li class="evform"><div class="f"><label for="ex-date">日期</label><input type="date" id="ex-date" value="'+L(n.date||"")+'" max="'+(e.date&&e.date>s?e.date:s)+'"></div>'+i("kind",[["sup","支持"],["con","反例"]])+i("str",[["strong","强 · 当时记下或预测过"],["weak","弱 · 事后回想"]])+'<input type="text" id="ex-note" value="'+L(n.note||"")+'" placeholder="一句话事实，回看时知道指哪件事">'+(un(e)?'<p class="fine" style="margin:0">'+un(e)+"</p>":"")+'<div class="row"><button type="button" class="btn sm" data-act="evSave">保存</button><button type="button" class="btn ghost sm" data-act="evCancel">算了</button></div></li>'
}else if(t.del===n){
a+='<li class="evform">'+an(e).replace(/^<li[^>]*>|<\/li>$/g,"")+'<p class="muted" style="margin:0">删掉这条证据？删了找不回来。'+(dn(e)?"那条随手记会留着，只是不再算作这条假设的证据。":"")+"</p>"+'<div class="row"><button type="button" class="btn sm red" data-act="evDel">删除</button><button type="button" class="btn ghost sm" data-act="evCancel">算了</button></div></li>'
}else{
a+='<li class="'+(e.kind==="con"?"c":"")+'"><span class="evt">'+an(e).replace(/^<li[^>]*>|<\/li>$/g,"")+(sn(e)?"":'<span class="fine">（没写说明）</span>')+"</span>"+'<span class="evb"><button type="button" class="linkbtn" data-act="evEdit" data-i="'+n+'">改</button><button type="button" class="linkbtn" data-act="evDelAsk" data-i="'+n+'">删</button></span></li>'
}});return a+'</ul><div class="row"><button type="button" class="btn ghost sm" data-act="hypClose">完成</button></div></div>'}function fn(){const e=ye.hypOpen;if(!e||!e.draft)return
;const t=N("#ex-date"),n=N("#ex-note");if(t)e.draft.date=t.value;if(n)e.draft.note=n.value}function mn(e){const t=ye.hypOpen,n=t&&Y(S.hyps[t.id]),s=n&&(n.ev||[])[e];if(!s||JSON.stringify(s)!==t.fp){
re("这条证据刚被更新。请先复制输入，再重新选择证据。");return null}return{o:t,h:n,cur:s}}const hn=e=>JSON.stringify([e?.reviewRevision,e?._t,e?.updated,e?.ev?.length,e?.history?.length]);function yn(){const e=ye.hypOpen
;if(e&&e.act!=="del")e.editVersion??=hn(S.hyps[e.id]);const t=e&&e.act!=="del"&&(e.note||e.text!=null||e.draft)?{...e,del:null}:null;const n=ye.hypNew||null;if(t||n)ct("stream20-inputs",Y({hypOpen:t,
hypNew:n}));else if(Oe.inputs["stream20-inputs"])ct("stream20-inputs",undefined)}function gn(e){const t=ye.hypOpen
;if(ye.hypNew&&["hn-sit","hn-rea","hn-ev"].includes(e.id))ye.hypNew[e.id.slice(3)]=e.value;if(!t)return
;if(e.id==="hx-note")t.note=e.value;else if(e.id==="hx-text")t.text=e.value;else if(e.id==="ex-date"||e.id==="ex-note")fn()}function vn(){const e=ye.hypOpen
;if(!e||!(e.note||e.text!=null||e.ei!=null||e.str==="weak"))return false;ye.hypFilter="all";render();const t=N("#ex-note")||N("#hx-text")||N("#hx-note");t?.scrollIntoView({block:"center"})
;re("请先保存正在写的内容，或点「算了」放弃。");return true}async function wn(e,t,n){if(ye.hypSaving||!ap())return;const s=ye.hypOpen
;if(s?.editVersion&&e.some(([e,t])=>e==="hyps"&&t===s.id)&&s.editVersion!==hn(S.hyps[s.id])){re("这份草稿对应的假设已经变化。请先复制文字，取消草稿后重新核对。");return}ye.hypSaving=true;N("#workspace").inert=true;try{await Tr(e)
}catch(e){const t=/另一个页面|记录已改变/.test(e.message);re(t?"另一个页面已改动记录，请先复制输入，再刷新核对。":"本机保存失败，输入仍在，请重试。");return}finally{ye.hypSaving=false;N("#workspace").inert=false}await t()
;if(ye.hypOpen===s&&s)delete s.editVersion;yn();if(fe==="hyps")render();if(n)re(n)}function bn(){
return'<a class="card journal-link" href="#records"><strong>我的记录</strong><span>备份与恢复</span><b>›</b></a>'}function kn(e,t){let n=0,s=false,a=false;for(let i=t;i<e.length;i++){const t=e[i];if(s){
if(a)a=false;else if(t==="\\")a=true;else if(t==='"')s=false;continue}if(t==='"')s=true;else if(t==="{")n++;else if(t==="}"){n--;if(n===0)return i}}return-1}function xn(e,t){
const n=String(e&&e.message||""),s=/position (\d+)/.exec(n),a=/line (\d+) column (\d+)/.exec(n);let i="",r="";if(s){const e=+s[1],n=t.slice(0,e)
;i="第 "+n.split("\n").length+" 行第 "+(e-n.lastIndexOf("\n"))+" 个字符附近";r="：…"+t.slice(Math.max(0,e-12),e+12).replace(/\s+/g," ")+"…"}else if(a)i="第 "+a[1]+" 行第 "+a[2]+" 个字符附近"
;const o=[],c=e=>"JSON 的第 "+t.slice(0,e).split("\n").length+" 行";const l=t.search(/[“”]/),d=t.search(/,\s*[}\]]/);if(l!==-1)o.push(c(l)+'有中文引号“”，JSON 的引号必须是英文的 "');if(d!==-1)o.push(c(d)+"有一项后面多了逗号")
;return"JSON 写法有错"+(i?"，在"+i:"")+r+"。"+(o.length?"可能的原因："+o.join("；")+"。":"可能复制时少了一部分，或者内容被改动过。")}function Sn(e){const t=String(e||"").replace(/^﻿/,"");if(!t.trim())return{error:"还没粘贴内容。"}
;const n=t.search(/"format"\s*:/);if(n===-1){if(t.indexOf("{")===-1)return{error:"粘贴的内容里没有找到 JSON。存档是一段以 { 开头、以 } 结尾的内容。"};return{error:'找到了花括号，但里面没有 "format" 字段，不像是 '+q+" 存档。确认复制的是 Claude 最后给的那段存档。"}
}let s=-1,a=-1;for(let e=t.lastIndexOf("{",n);e!==-1;e=e>0?t.lastIndexOf("{",e-1):-1){const i=kn(t,e);if(i===-1||i>n){s=e;a=i;break}}if(s===-1)return{error:'找到了 "format"，但它前面没有 {，复制时可能少了开头。'}
;if(a===-1){const e=t.slice(s).trimEnd();try{JSON.parse(e)}catch(t){const n=String(t.message||""),s=/position (\d+)/.exec(n)
;const a=/end of JSON|Unterminated|end of data|Unexpected end/i.test(n)||s&&+s[1]>=e.length-1;if(!a)return{error:xn(t,e)}}return{
error:"JSON 不完整：开头的 { 找不到对应的 }，可能复制时少了结尾。"+(/[“”]/.test(e)?'另外，里面有中文引号“”，JSON 的引号必须是英文的 "。':"")}}const i=t.slice(s,a+1);try{return{obj:JSON.parse(i)}}catch(e){return{error:xn(e,i)}}}function In(e){
const t=[],n=e=>typeof e==="string",s=Array.isArray,a=e=>s(e)&&e.every(n),i=e=>e&&typeof e==="object"&&!s(e);if(!i(e))return["最外层应该是一个 { } 对象。"]
;if(e.format!==q)t.push(e.format?"format 是「"+e.format+"」，这里只认 "+q+"。":'缺少 format 字段，应该写 "format": "'+q+'"。')
;if(!te(e.date))t.push('date 应该是 YYYY-MM-DD 格式的日期，比如 "2026-11-02"'+(e.date?"，现在是「"+e.date+"」":"，现在缺失")+"。");else if(e.date>z(B(),1))t.push("date 是 "+e.date+"，比今天还晚，确认日期没写错。")
;["time","chat_link","if_then","tomorrow_prediction"].forEach(s=>{if(e[s]!=null&&!n(e[s]))t.push(s+" 应该是一段文字。")});if(!i(e.summary))t.push("缺少 summary（总结），里面应该有 headline 和 points。");else{
if(!n(e.summary.headline)||!e.summary.headline.trim())t.push("summary.headline（一句话总结）是空的。");if(e.summary.points!=null&&!a(e.summary.points))t.push('summary.points 应该是一组文字，比如 ["要点 1", "要点 2"]。')}
if(e.predictions!=null){if(!s(e.predictions))t.push("predictions 应该是一个列表。");else e.predictions.forEach((e,s)=>{if(!i(e)||!n(e.text))t.push("predictions 第 "+(s+1)+" 条缺少 text。")})}if(e.deep_dive!=null){
if(!i(e.deep_dive))t.push("deep_dive 应该是一个 { } 对象。");else["timeline","gaps"].forEach(n=>{const s=e.deep_dive[n];if(s!=null&&!a(s))t.push("deep_dive."+n+" 应该是一组文字。")})}
["open_questions","claude_view"].forEach(n=>{if(e[n]!=null&&!a(e[n]))t.push(n+" 应该是一组文字。")});if(e.hypotheses!=null){if(!s(e.hypotheses))t.push("hypotheses 应该是一个列表。");else e.hypotheses.forEach((e,r)=>{
const o="第 "+(r+1)+" 条假设"+(i(e)&&n(e.id)&&e.id?"（"+e.id+"）":"");if(!i(e)){t.push(o+"不是一个 { } 对象。");return}const c=n(e.id)&&/^\s*H\d+\s*$/i.test(e.id)
;if(!["new","update","evidence"].includes(e.op))t.push(o+"：op 是「"+(e.op==null?"空":e.op)+"」，只能是 new、update 或 evidence。");if(e.id!=null&&e.id!==""&&!c)t.push(o+"：id 应该是 H 加数字，比如 H1。")
;if((e.op==="update"||e.op==="evidence")&&!c)t.push(o+"："+e.op+' 必须写明要动的编号，比如 "id": "H1"。');if((e.op==="new"||e.op==="update")&&!(n(e.text)&&e.text.trim()))t.push(o+"："+e.op+" 需要 text（假设原文）。")
;["support","counter"].forEach(a=>{const r=e[a];if(r==null)return;if(!s(r)){t.push(o+"："+a+" 应该是一个列表。");return}r.forEach((e,s)=>{const r=o+"的"+(a==="support"?"支持":"反例")+"证据第 "+(s+1)+" 条"
;if(!i(e)||!n(e.text)||!e.text.trim()){t.push(r+"缺少 text。");return}if(e.date!=null&&e.date!==""&&!te(e.date))t.push(r+"：date「"+e.date+"」不是 YYYY-MM-DD。")
;if(e.strength!=null&&e.strength!==""&&!/^(强|弱|strong|weak)/i.test(String(e.strength).trim()))t.push(r+"：strength 是「"+e.strength+"」，只能是「强」或「弱」。")})})
;if(e.drafts!=null&&!a(e.drafts))t.push(o+"：drafts 应该是一组文字。")})}return t}const En=e=>{const t=/^\s*H(\d+)\s*$/i.exec(String(e||""));return t?+t[1]:null};const On=(e,t)=>{
const n=e=>String(e||"").replace(/[\s，。,.、；;：:！!？?「」“”"']/g,"");return n(e)===n(t)};function Dn(e,t,n,s){return(Array.isArray(e)?e:[]).filter(e=>e&&String(e.text||"").trim()).map(e=>({
date:te(e.date)?e.date:n,kind:t,note:String(e.text).trim(),str:/^(弱|weak)/i.test(String(e.strength||"").trim())?"weak":"strong",src:s}))}function jn(e){const t=[],n=[];Object.keys(e).forEach(n=>{
if(JSON.stringify(e[n])!==JSON.stringify(S.hyps[n]))t.push(n)});Object.keys(S.hyps).forEach(t=>{if(!e[t])n.push(t)});return{putIds:t,delIds:n}}function An(e,t,n){const s="arc:"+e.id,a=[];let i=0
;Object.keys(t).forEach(e=>{const n=t[e];if(n.history?.length){const e=n.history[0],t=[];for(const a of n.history){const r=a.by===s||a===e&&n.origin===s;if(a.ev?.some(e=>e.src===s)){
const e=a.ev.length;a.ev=a.ev.filter(e=>e.src!==s);i+=e-a.ev.length}if(r&&!a.ev?.length)continue;if(r)a.by=null;t.push(a)}if(n.origin===s){n.origin=t.length?t[0].by||null:n.verBy||null}n.history=t}
if(n.verBy===s&&(n.ev||[]).some(e=>e.src!==s)){n.verBy=null;a.push(Gt(n)+" 后来有独立证据，保留其当前表述和独立证据")}if(n.verBy===s&&(n.history||[]).length){n.reviewRevision=V();const e=n.history[n.history.length-1]
;n.history=n.history.slice(0,-1);n.text=e.text;n.sit=e.sit||null;n.rea=e.rea||null;n.ev=e.ev||[];n.verBy=e.by||null;n.revisedOn=e.prevRevisedOn||null;a.push("撤回旧存档对 "+Gt(n)+" 的改写")}
const r=(n.ev||[]).length;n.ev=(n.ev||[]).filter(e=>e.src!==s);i+=r-n.ev.length;if(n.origin===s&&!n.ev.length&&!(n.history||[]).length){delete t[e];a.push("删除旧存档新建的 "+Gt(n)+"（这份里有同编号的会重新建）")
}else if(n.origin===s)n.origin=null});if(i)a.push("撤回旧存档加的 "+i+" 条证据");if(e.tmrPredId){const t=z(e.date,1),s=n[t]||(S.days[t]?Y(S.days[t]):null)
;const i=s?.preds?.find(t=>t.id===e.tmrPredId&&(t.result||t.actual));if(i){delete i.arc;n[t]=s;a.push("保留已填写结果的预测")}else if(s&&(s.preds||[]).some(t=>t.id===e.tmrPredId)){
s.preds=s.preds.filter(t=>t.id!==e.tmrPredId);n[t]=s;a.push("撤回旧存档加到 "+F(t)+" 的预测")}}return a}function qn(e,t){const n=Y(S.hyps)||{},s={},a=V(),i="arc:"+a,r=(new Date).toISOString()
;const o=[],c=[],l=t?An(t,n,s):[];let d=Math.max(Qt(),Xt(S.hyps));const u=e=>Object.values(n).find(t=>t.no===e);(e.hypotheses||[]).forEach((t,s)=>{const a="第 "+(s+1)+" 条假设"+(t.id?"（"+t.id+"）":"")
;const l=En(t.id),p=l?u(l):null,f=String(t.text||"").trim(),m=(t.drafts||[]).filter(e=>String(e).trim());const h=Dn(t.support,"sup",e.date,i).concat(Dn(t.counter,"con",e.date,i));if(t.op==="new"){
if(p&&On(ee(p),f)){p.ev=(p.ev||[]).concat(h);p.updated=r;o.push({kind:"evidence",no:p.no,text:ee(p),ev:h,drafts:m,note:Gt(p)+" 已经是同一句话，只加证据"});return}const t=l&&!p?l:++d;if(t>d)d=t;const s={id:V(),
no:t,text:f,sit:null,rea:null,created:e.date,updated:r,status:"test",ev:h,history:[],revisedOn:null,origin:i,verBy:null};n[s.id]=s;o.push({kind:"new",no:t,text:f,ev:h,drafts:m,
note:p?"H"+l+" 已经是「"+ne(ee(p),18)+"」，这条改存为 H"+t:!l?"没写编号，存为 H"+t:""})}else if(t.op==="update"){if(!p){c.push(a+"：要改写的 "+(t.id||"编号")+" 在清单里不存在。让 Claude 把 op 改成 new，或者核对编号。");return}const n=ee(p)
;if(On(n,f)){p.ev=(p.ev||[]).concat(h);p.updated=r;o.push({kind:"evidence",no:p.no,text:n,ev:h,drafts:m,note:"文字没变，按加证据处理"});return}tn(p,e.date);p.reviewRevision=V();p.text=f;p.sit=null;p.rea=null
;p.ev=h;p.revisedOn=e.date;p.verBy=i;p.status="test";p.updated=r;o.push({kind:"update",no:p.no,text:f,oldText:n,ev:h,drafts:m})}else if(t.op==="evidence"){if(!p){
c.push(a+"：要加证据的 "+(t.id||"编号")+" 在清单里不存在。核对一下编号。");return}p.ev=(p.ev||[]).concat(h);p.updated=r;o.push({kind:"evidence",no:p.no,text:ee(p),ev:h,drafts:m,note:h.length?"":"没有带证据"})}});const p=jn(n)
;return{recId:a,hs:n,days:s,items:o,errors:c,notes:l,seq:d,putIds:p.putIds,delIds:p.delIds}}function Cn(e){const t=String(e||"");if(/没中|不中|未中|落空|没对|错/.test(t))return"miss"
;if(/暂时|一半|部分|待定|还没/.test(t))return"half";if(/中|对|是|准/.test(t))return"hit";return""}function Mn(e){
const t=Math.floor(e/5),n=e%5,s=["M2 2.5H12","M7 2.5V12.5","M7 7.5H11","M3.5 7.5V12.5","M1.5 12.5H12.5"]
;const a=e=>'<svg width="14" height="15" viewBox="0 0 14 15" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="'+s.slice(0,e).join("")+'"/></svg>'
;if(e===0)return'<span class="mono">0</span>';if(t>3)return'<span class="mono">'+e+"</span>";let i="";for(let e=0;e<t;e++)i+=a(5);if(n)i+=a(n);return i+'<span class="mono">'+e+"</span>"}
function Tn(e){let t='<span class="bars" aria-label="强度 '+(e||0)+'/5">';for(let n=1;n<=5;n++)t+='<i class="'+(n<=e?"on":"")+'"></i>';return t+"</span>"}function _n(e,t=e.result){
return e.kind==="change"&&t==="miss"?'<p class="fine pred-miss-hint">没做到也是信息：卡在了哪一步？</p>':""}function Nn(e,t,n){const s=e.result?" r-"+e.result:""
;return'<li data-pred-id="'+L(e.id)+'" class="pred'+s+'"><div class="pk"><span>'+w[e.kind]+'</span><span class="mono">'+J(e.at)+" · "+b[e.src]+"</span></div>"+'<div class="pt">'+L(e.text)+"</div>"+Su("pred",e)+(e.actual?'<div class="pa">实际：'+L(e.actual)+"</div>":"")+_n(e)+(e.result?'<span class="pen '+e.result+'">'+k[e.result]+"</span>":"")+(n&&!e.result?'<button type="button" class="x" data-act="delPred" data-key="'+t+'" data-id="'+e.id+'" aria-label="删掉这条预测">×</button>':"")+"</li>"
}function Ln(e,t,n){if(Ua.has(za(t,e.id)))return"";n=n||{};const s=(e.emos||[]).join(" · ");const a=[];if(e.fact)a.push(["发生",e.fact]);if(e.body&&e.body.length)a.push(["身体",e.body.join(" · ")])
;if(e.did)a.push(["我做了",e.did]);if(e.wanted)a.push(["想做没做",e.wanted])
;return'<article class="cap'+(ye.fresh===e.id?" fresh":"")+'">'+'<div class="cap-top"><span class="mono">'+(n.date?W(t)+" ":"")+J(e.at)+"</span>"+(s?'<span class="emo">'+L(s)+" "+Tn(e.inten||0)+"</span>":"")+(e.tags&&e.tags.length?'<span class="tagline">'+e.tags.map(e=>'<span class="tg">'+L(e)+"</span>").join("")+"</span>":"")+(e.hyp&&S.hyps[e.hyp]?'<span class="tg">'+Gt(S.hyps[e.hyp])+" · "+(e.hypKind==="con"?"反例":"支持")+"</span>":"")+"</div>"+(e.quote?'<div class="quote">'+L(e.quote)+"</div>":"")+(a.length?'<dl class="kv">'+a.map(e=>"<dt>"+e[0]+"</dt><dd>"+L(e[1])+"</dd>").join("")+"</dl>":"")+(e.care?'<div class="care">碰到了我在乎的：<b>'+L(e.care)+"</b></div>":"")+(n.actions!==false?'<div class="row">'+(!e.done?'<span class="pending">还没理清</span>':"")+'<button type="button" class="linkbtn" data-act="editCap" data-key="'+t+'" data-id="'+e.id+'">'+(e.done?"修改":"接着理清")+"</button>"+cs(t,e)+"</div>":"")+"</article>"
}function Rn(e){if(e.sit&&e.rea&&ee(e)===Z(e.sit,e.rea))return'<div class="hs"><span class="pre">在</span>'+L(X(e))+'<span class="pre">时，</span><br><span class="pre">我可能会</span>'+L(Q(e))+"</div>"
;return'<div class="hs">'+L(ee(e))+"</div>"}function Hn(){const e=Object.values(S.hyps).filter(e=>e.status==="test").sort((e,t)=>String(t.updated||"").localeCompare(String(e.updated||"")))
;return'<section class="card testing-hyps"><div class="stage">在测的假设</div>'+(e.length?'<ul class="pins">'+e.slice(0,3).map(e=>'<li><span class="hno">'+Gt(e)+'</span><span class="pin-t">'+L(ee(e))+"</span></li>").join("")+"</ul>":'<p class="fine">还没有在测的假设。可以从一条具体的观察开始。</p>')+'<a class="linkbtn" href="#hyps">打开假设清单 ›</a></section>'
}function Pn(e,t){const n={new:"新增",update:"改写",evidence:"加证据"}[e.kind]||""
;return'<div class="arc-h"><div class="hmeta"><span class="hno">H'+e.no+'</span><span class="st '+(e.kind==="update"?"revised":"test")+'">'+n+"</span>"+(e.note?"<span>"+L(e.note)+"</span>":"")+"</div>"+(e.kind==="update"?'<div class="old">'+L(e.oldText)+"</div>":"")+'<div class="hs">'+L(e.text)+"</div>"+((e.ev||[]).length?'<ul class="evs">'+e.ev.map(an).join("")+"</ul>":"")+((e.drafts||[]).length?'<details class="drafts"'+yi("archive:"+t+":hyp:"+e.no+":drafts")+"><summary>考虑过的其他说法 · "+e.drafts.length+"</summary><ul>"+e.drafts.map(e=>"<li>"+L(e)+"</li>").join("")+"</ul></details>":"")+"</div>"
}function Bn(e){const t=e.data||{},n=t.summary||{},s=t.deep_dive||{},a=e.resolvedQ||[]
;const i=(n.points||[]).filter(Boolean),r=t.predictions||[],o=s.timeline||[],c=s.gaps||[],l=t.open_questions||[],d=t.claude_view||[]
;let u='<section class="arc"><div class="cap-top"><span class="tg">对话复盘</span>'+(t.time?'<span class="mono">'+L(t.time)+"</span>":"")+"</div>";u+='<div class="arc-head">'+L(n.headline)+"</div>"
;if(i.length)u+='<ul class="arc-pts">'+i.map(e=>"<li>"+L(e)+"</li>").join("")+"</ul>";if((e.applied||[]).length)u+='<div class="arc-sec">假设变化</div>'+e.applied.map(t=>Pn(t,e.id)).join("")
;if(r.length)u+='<div class="arc-sec">预测对照</div>'+ss(r)+as(r);if(s.moment||s.note_time||o.length||c.length){u+='<div class="arc-sec">深挖经过</div>'
;if(s.moment||s.note_time)u+='<p class="arc-moment">'+(s.note_time?'<span class="mono">'+L(s.note_time)+"</span> ":"")+L(s.moment||"")+"</p>"
;if(o.length)u+='<ol class="tl">'+o.map(e=>"<li>"+L(e)+"</li>").join("")+"</ol>";if(c.length)u+='<div class="lab">记不清的地方</div><ul class="gaps">'+c.map(e=>"<li>"+L(e)+"</li>").join("")+"</ul>"}
if(t.if_then||t.tomorrow_prediction||l.length){u+='<div class="arc-sec">接下来</div>';const n=[];if(t.if_then)n.push(["如果……我就……",L(t.if_then)])
;if(t.tomorrow_prediction)n.push(["明天的预测",L(t.tomorrow_prediction)+(e.tmrPredId?' <span class="fine">已加到 '+F(z(e.date,1))+"</span>":"")])
;if(n.length)u+='<dl class="kv nx">'+n.map(e=>"<dt>"+e[0]+"</dt><dd>"+e[1]+"</dd>").join("")+"</dl>";if(l.length)u+='<div class="lab">待解问题</div><ul class="qs">'+l.map((t,n)=>{const s=a.includes(n)
;return'<li class="'+(s?"done":"")+'"><button type="button" class="qbtn" data-act="qToggle" data-id="'+e.id+'" data-v="'+n+'" aria-pressed="'+s+'" aria-label="'+(s?"标为没解决":"标为已解决")+'">✓</button><span>'+L(t)+"</span></li>"
}).join("")+"</ul>"}
if(d.length)u+='<details class="cv"'+yi("archive:"+e.id+":claude")+'><summary>Claude 的看法 <span class="tg">不计入证据</span></summary><ul>'+d.map(e=>"<li>"+L(e)+"</li>").join("")+"</ul></details>"
;if(/^https?:\/\//i.test(t.chat_link||""))u+='<p class="fine" style="margin:0"><a href="'+L(t.chat_link)+'" target="_blank" rel="noopener noreferrer">打开原对话</a></p>'
;u+='<div class="row">'+(ye.arcDel===e.id?'<span class="warn">删除会撤回这份存档加的证据、假设和改写。</span><button type="button" class="btn sm red" data-act="arcDel" data-id="'+e.id+'">确定删除</button><button type="button" class="btn ghost sm" data-act="arcDelNo">算了</button>':'<button type="button" class="linkbtn" data-act="arcDelAsk" data-id="'+e.id+'">删除这份存档</button>')+"</div>"
;return u+"</section>"}function zn(e){if(!de)return""
;const t=Ra.predDismiss&&Ra.predDismiss.date===e?Ra.predDismiss.types:[],n=e=>Array.isArray(t)&&t.includes(e),s=z(e,-1),a=S.days[s],i=Ht(),r=P(e).getDay();let o="",c="",l="";if(Ut()&&!n("fuse")){
o="fuse";c="最近三次写完都更沉了。可以先停一停，或只记事实。"}else if(i&&i<=s&&!(a&&(a.evening||a.skip))&&!n("yesterday")){o="yesterday";c="昨天没有收尾，想起了什么可以补记。"
;l='<button type="button" class="linkbtn" data-act="open" data-type="min" data-key="'+s+'">补记昨天</button><button type="button" class="linkbtn" data-act="skipOpen">放过它</button>'
}else if((r===0||r===1)&&!n("week")){const t=r===0?U(e):z(U(e),-7);if(!S.weeks[t]){o="week";c="把这一周连起来看，找找新的线索。"
;l='<button type="button" class="linkbtn" data-act="goWeek" data-key="'+t+'">写周复盘</button>'}}if(!o)return""
;return'<aside class="pred-reminder" aria-label="提醒"><div><p>'+c+"</p>"+(l?'<div class="row">'+l+"</div>":"")+(o==="yesterday"&&ye.skipOpen?'<div class="chips">'+O.map(e=>'<button type="button" class="chip" data-act="skip" data-key="'+s+'" data-v="'+e+'">'+e+"</button>").join("")+"</div>":"")+'</div><button type="button" class="icon-button" data-act="dismissReminder" data-v="'+o+'" aria-label="今天不再显示这条提醒">×</button></aside>'
}function Un(){const e=B(),t=me,n=S.days[t]||$(t);let s=us()+'<div class="stack">'+(t===e?zn(e):"")+os(t,n)+Hn();Kt(t).forEach(e=>{const t=e.data&&e.data.predictions||[]
;if(t.length)s+='<section class="card"><div class="stage"><span class="tag">对话</span>对话复盘里的预测对照'+(e.time?'<span class="right">'+L(e.time)+"</span>":"")+"</div>"+ss(t)+as(t)+"</section>"})
;return s+"</div>"}function Jn(e){const t=U(e),n=Bt(t)
;return'<section class="margin-note"><h2>本周小结</h2><p>收尾 <span class="mono">'+n.rec+'</span> 天 · 新信息 <span class="mono">'+n.newInfo+'</span> 条</p></section><section class="margin-note"><h2>换个角度想一想</h2><p class="prompt-note">如果是朋友经历了今天，<br>你会怎样看待他？</p><p>把同样的耐心，也留一点给自己。</p></section><button class="quiet-link" type="button" data-act="goWeek" data-key="'+t+'">把这一周连起来看 <span aria-hidden="true">↗</span></button><a class="quiet-link" href="#hyps">看看我对自己的新发现 <span aria-hidden="true">↗</span></a>'
}function Fn(e,t,n,s,a,i){
return'<details class="material-row'+(a?" is-empty":"")+'"'+yi("material:"+e+":"+t)+"><summary><span>"+n+"</span><small>"+s+'</small><span class="fold-chevron" aria-hidden="true">›</span></summary><div class="material-body">'+i+"</div></details>"
}function Wn(e,t,n,s,a){
return'<details class="material-item"'+yi(e)+"><summary><time>"+L(t)+'</time><span class="material-excerpt"><b>'+L(n)+"</b><small>"+L(s)+'</small></span><span class="fold-chevron" aria-hidden="true">›</span></summary><div class="material-detail">'+a+"</div></details>"
}function Kn(){const e=B(),t=me,n=S.days[t]||$(t),s=n.preds||[],a=(n.caps||[]).filter(e=>Ja(t,e)).slice().sort((e,t)=>String(t.at).localeCompare(String(e.at))),i=Ft(t),r=Kt(t)
;let o=us()+'<div class="journal-main">'+ds(t,n)+tp(t,n)+Kr(t,n)+Jl(t);if(t>e)return o+"</div>";if(t===e&&de&&Ut())o+='<aside class="review-fuse"><p>最近三次写完都觉得更沉了。可以先停一停，或只记事实，不急着分析原因。</p></aside>'
;o+='<section class="review-materials" aria-label="今天的材料"><h2 class="h2">'+(t===e?"今天":"这一天")+"的材料</h2>"
;o+=Fn(t,"pred","预测",s.length+" 条 · 对 "+s.filter(e=>e.result==="hit").length+" · 落空 "+s.filter(e=>e.result==="miss").length,!s.length,s.length?s.map(e=>Wn("material-pred:"+t+":"+e.id,J(e.at),e.text,(w[e.kind]||"预测")+" · "+(k[e.result]||"待判"),'<ul class="preds">'+Nn(e,t,false)+"</ul>")).join(""):'<p class="fine">这一天没有预测。</p><a class="linkbtn" href="#pred">打开预测页 ›</a>')
;const c=a.slice(0,3).map(e=>Fa(e,t)).join("")+(a.length>3?ma("review-capture-older","展开全部（共 "+a.length+" 条）","收起（仅显示最近 3 条）",a.slice(3).map(e=>Fa(e,t)).join("")):"")
;o+=Fn(t,"caps","随手记",a.length+" 条 · "+a.filter(e=>!e.done).length+" 条没理清",!a.length,c||'<p class="fine">这一天没有随手记。</p><a class="linkbtn" href="#capture">记一个片段 ›</a>')
;let l=i.map(e=>Wn("material-event:"+e.id,e.created?J(e.created):"",e.title||"一件事",e.done?"已收好":"没写完",ls(e))).join("");if(t===e){
const n=Object.values(S.events).filter(n=>!n.done&&n.date!==t&&n.date>=z(e,-14))
;if(n.length)l+='<p class="fine">别的日子还没写完的</p>'+n.slice(0,5).map(e=>'<button type="button" class="compact-open" data-act="editEvent" data-id="'+L(e.id)+'"><time>'+W(e.date)+"</time><span>"+L(e.title)+'</span><span aria-hidden="true">›</span></button>').join("")
}o+=Fn(t,"events","单件复盘",i.length+" 件",!i.length,l+'<button type="button" class="btn ghost sm" data-act="newEvent">复盘一件事</button>')
;const d=r.map(e=>Wn("material-archive:"+e.id,e.time||"",e.data&&e.data.summary&&e.data.summary.headline||"对话复盘","已存档",Bn(e))).join("")
;o+=Fn(t,"archives","对话复盘",r.length+" 份",!r.length,d+'<div class="row"><button type="button" class="btn ghost sm" data-act="impOpen">导入对话复盘</button><button type="button" class="linkbtn" data-act="copy" data-key="'+t+'">复制材料给 Claude</button></div>')
;return o+"</section></div>"}const Vn={pred:"预测",capture:"随手记",review:"复盘",events:"单件复盘",archives:"对话存档"};function Yn(e=location.hash){if(!/^#more(?:\?|$)/.test(e||""))return{day:null,section:null}
;const t=new URLSearchParams((e||"").split("?")[1]||""),n=t.get("day"),s=t.get("section");const a=te(n)&&n<=z(B(),1);return{day:a?n:null,section:a&&Object.prototype.hasOwnProperty.call(Vn,s)?s:null}}
function $n(e,t){return"#more?day="+e+(t?"&section="+t:"")}function Gn(e,t){
const n=S.days[e]||$(e),s=t==="pred"?(n.preds||[]).length:t==="capture"?(n.caps||[]).length:t==="events"?Ft(e).length:t==="archives"?Kt(e).length:null;const a={pred:"把当时的预期，和后来发生的事放在一起看。",
capture:"一次看一个片段，慢慢回到当时。",review:"这一天写下的回看与发现。",events:"从一件具体的事，多认识自己一点。",archives:"已经收进本子里的对话。"};const i={pred:"去预测页",capture:"去随手记页",review:"去复盘页"}
;return us()+'<section class="more-reader"><button type="button" class="more-back" data-act="moreBack" data-key="'+e+'" data-section="'+t+'">‹ 返回日期概览</button><header class="more-reader-head"><p class="more-reader-date">'+e.slice(0,4)+" · "+F(e)+" · "+K(e)+'</p><h1 id="more-reader-heading" tabindex="-1">'+Vn[t]+(s!==null?"<small>共 "+s+" 条</small>":"")+"</h1><p>"+a[t]+"</p></header>"+mi(e,t)+(i[t]?'<div class="row more-reader-tools"><button type="button" class="btn ghost sm" data-act="goDay" data-key="'+e+'" data-v="'+t+'">'+i[t]+"</button></div>":"")+"</section>"
}function Xn(e){return'<button class="review-design-link" type="button" data-act="reviewDesigns" data-key="'+L(e)+'">看看最近的设计<span aria-hidden="true">›</span></button>'}function Qn(){const e=Yn()
;if(e.section)return Gn(e.day,e.section);const t=ye.moreMonth||B().slice(0,7),n=U(B())
;return us()+vs(t)+'<section class="card"><div class="stage">周复盘</div><p class="muted">回看发生过的事，也看看哪些提醒还需要留下。</p><div class="row"><button type="button" class="btn" data-act="goWeek" data-key="'+n+'">这周</button><button type="button" class="btn ghost" data-act="goWeek" data-key="'+z(n,-7)+'">上周</button></div>'+Xn(n)+"</section>"+bn()
}const Zn=(e,t)=>{const n=new Date(+e.slice(0,4),+e.slice(5,7)-1+t,1);return n.getFullYear()+"-"+R(n.getMonth()+1)};function es(e,t){const n=z(B(),1).slice(0,7)
;return'<div class="calhead"><button type="button" class="dnav" data-act="calMonth" data-v="-1" data-mode="'+t+'" aria-label="上个月">‹</button><span>'+e.slice(0,4)+"年"+ +e.slice(5,7)+'月</span><button type="button" class="dnav" data-act="calMonth" data-v="1" data-mode="'+t+'" aria-label="下个月"'+(e>=n?" disabled":"")+">›</button></div>"+hs(e,t)+ys()
}function ts(e,t){if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;document.querySelectorAll(e).forEach(e=>{if(e.animate)e.animate([{opacity:0,
transform:"translateX("+(t<0?-24:24)+"px)"},{opacity:1,transform:"translateX(0)"}],{duration:200,easing:"ease-out"})})}function ns(e){if(!e||!e.length)return"";const t={hit:0,miss:0,half:0,open:0}
;e.forEach(e=>{t[k[e.result]?e.result:"open"]++});const n=[];if(t.hit)n.push('<span class="ok">对 '+t.hit+"</span>");if(t.miss)n.push('<span class="no">落空 '+t.miss+"</span>")
;if(t.half)n.push("一半 "+t.half);if(t.open)n.push("待判 "+t.open);return'<div class="psum"><span><b class="n">'+e.length+"</b> 条预测</span>"+(n.length?"<span>"+n.join(" · ")+"</span>":"")+"</div>"}
function ss(e){if(!e||!e.length)return"";const t={hit:0,miss:0,half:0,other:0};e.forEach(e=>{t[Cn(e.result)||"other"]++});const n=[];if(t.hit)n.push('<span class="ok">中 '+t.hit+"</span>")
;if(t.miss)n.push('<span class="no">没中 '+t.miss+"</span>");if(t.half)n.push("暂时中或一半 "+t.half);if(t.other)n.push("未判 "+t.other)
;return'<div class="psum"><span><b class="n">'+e.length+"</b> 条预测</span>"+(n.length?"<span>"+n.join(" · ")+"</span>":"")+"</div>"}const as=e=>'<ul class="preds">'+e.map(e=>{const t=Cn(e.result)
;return'<li class="pred'+(t==="miss"||t==="half"?" r-"+t:"")+'"><div class="pt">'+L(e.text)+"</div>"+(e.actual?'<div class="pa">实际：'+L(e.actual)+"</div>":"")+(e.result?'<span class="pen '+t+'">'+L(e.result)+"</span>":"")+"</li>"
}).join("")+"</ul>";function is(e){const t={hit:0,miss:0,half:0,open:0};e.forEach(e=>{t[k[e.result]?e.result:"open"]++});return e.length+" 条预测：对 "+t.hit+" · 落空 "+t.miss+" · 一半 "+t.half+" · 待判 "+t.open
}function rs(e){const t={hit:0,miss:0,half:0,other:0};e.forEach(e=>{t[Cn(e.result)||"other"]++});return e.length+" 条预测：中 "+t.hit+" · 没中 "+t.miss+" · 暂时中或一半 "+t.half+(t.other?" · 未判 "+t.other:"")}
function os(e,t){const n=B(),s=(new Date).getHours(),a=s>=18||s<4
;const i=(e,t,n=false)=>'<button type="button" class="btn'+(n?" ghost":"")+'" data-act="open" data-type="morning" data-key="'+e+'">'+t+"</button>"
;let r='<section class="card"><div class="stage"><span class="tag">预</span>'+(e===n?"今天的预测":e>n?"明天的预测":"这一天的预测")+"</div>";if(!de)return r+'<p class="muted">正在打开记录本…</p></section>'
;if(t.preds?.length)r+=ns(t.preds)+'<ul class="preds">'+t.preds.map(s=>Nn(s,e,!t.evening&&e>=n)).join("")+"</ul>";if(e===n&&t.evening){r+='<div class="row">'+i(z(n,1),"给明天出题")+"</div>"
}else if(e===n&&a){r+='<p class="muted">今天还剩一段时间，可以给今晚写一条；也可以直接给明天出题。</p><div class="row">'+i(e,"给今晚写一条")+i(z(n,1),"给明天出题",true)+"</div>"}else if(e===n){
r+='<p class="muted">1 分钟，写 2–3 条今晚能判对错的预测。只预测还没发生的事。</p><div class="row">'+i(e,"写今天的预测")+"</div>"}else if(e>n&&!t.evening){
if(!t.preds.length)r+='<p class="muted">给明天出一道题：写一条明天晚上能判对错的预测，明早打开就能看到。</p>';r+='<div class="row">'+i(e,t.preds.length?"再加一条":"给明天出题",!!t.preds.length)+"</div>"}else if(e<n){
if(!t.preds.length)r+='<p class="muted">这一天没写预测。过去的事没法再预测，可以去「复盘」页补记那天印象最深的一刻。</p>'}
if(e<=n&&!t.evening&&t.preds.some(e=>!e.result))r+='<p class="fine">对错在复盘时判。</p><div class="row"><a class="btn ghost sm" href="#review">去复盘</a></div>';return r+"</section>"}function cs(e,t){
const n=Wt(e,t.id)
;return n?'<button type="button" class="linkbtn" data-act="editEvent" data-id="'+n.id+'">看单件复盘</button>':'<button type="button" class="linkbtn" data-act="eventFromCap" data-key="'+e+'" data-id="'+t.id+'">单独复盘这件</button>'
}function ls(e){const t=(e.emos||[]).join(" · "),n=[];if(e.fork)n.push(["岔路口",e.fork]);if(e.why)n.push(["没选的理由",e.why]);if(e.gap)n.push(["和预期差在",e.gap])
;return'<article class="cap evt">'+'<div class="cap-top"><span class="tg">单件复盘</span><span class="mono">'+W(e.date)+" "+K(e.date)+"</span>"+(t?'<span class="emo">'+L(t)+" "+Tn(e.inten||0)+"</span>":"")+"</div>"+'<div class="evt-title">'+L(e.title)+"</div>"+(e.quote?'<div class="quote">'+L(e.quote)+"</div>":"")+(n.length?'<dl class="kv">'+n.map(e=>"<dt>"+e[0]+"</dt><dd>"+L(e[1])+"</dd>").join("")+"</dl>":"")+(e.care?'<div class="care">碰到了我在乎的：<b>'+L(e.care)+"</b></div>":"")+(e.Dres&&e.Dres.text?'<div class="care">收获：<b>'+L(e.Dres.text)+"</b></div>":"")+(e.nextIf||e.nextThen?'<div class="care">下次：如果'+L(e.nextIf||"___")+"，我就"+L(e.nextThen||"___")+"</div>":"")+'<div class="row">'+(!e.done?'<span class="pending">还没写完</span>':"")+'<button type="button" class="linkbtn" data-act="editEvent" data-id="'+e.id+'">'+(e.done?"修改":"接着写")+"</button>"+Ks("event",e.id)+(ve?'<button type="button" class="linkbtn" data-act="wordEvent" data-id="'+e.id+'">保存为 Word</button>':"")+'<button type="button" class="linkbtn" data-act="copyEvent" data-id="'+e.id+'">复制给 Claude</button></div>'+"</article>"
}function ds(e,t){const n=B(),s=t.evening,a=!!s,i=e>n,r=e<n,o=(t,n,s=false)=>'<button type="button" class="btn'+(s?" ghost":"")+'" data-act="open" data-type="'+t+'" data-key="'+e+'">'+n+"</button>"
;const c=a?"已收好 · "+J(s.at)+" · "+(s.mode==="std"?"标准复盘":"轻量复盘"):i?"明天，留给明天":t.skip?"这一天选择了留白":r?"补记 "+F(e):"今天，哪一刻留在了心里？"
;let l='<section class="card today-card" aria-label="当天复盘">'+Wl(e)+"<h1>"+c+"</h1>";if(a){const t=s.raw||{},n=s.mode==="min"?t.q1:(t.C||{}).fact||t.surprise||(t.A||{}).self,a=ye.open.has("excerpt:"+e)
;if(n)l+='<blockquote class="saved-reflection'+(a?" expanded":"")+'" id="review-excerpt">'+L(n)+'</blockquote><button type="button" class="linkbtn excerpt-toggle" data-act="reviewExcerpt" data-key="'+e+'" aria-controls="review-excerpt" aria-expanded="'+a+'">'+(a?"收起摘录":"展开摘录")+"</button>";else l+='<p class="fine">这一页已经收好。不必每次都有一个结论。</p>'
;if(s.D&&s.D.line)l+='<div class="review-hyp-line">'+L(s.D.text||"已保存假设")+"</div>";l+=Ks("day",s.sourceId||e)
;l+='<div class="row">'+o(s.mode==="std"?"evening":"min","再读一遍 / 接着写",true)+'<button type="button" class="icon-button" data-act="reviewMenu" data-key="'+e+'" aria-label="当天复盘的更多操作">⋯</button></div>'
}else if(i)l+='<a class="btn" href="#pred">写明天的预测</a>';else if(t.skip)l+='<p class="fine">想写了，随时可以继续</p><div class="row">'+o("min","写两句")+"</div>";else if(r)l+='<div class="row">'+o("min","补记 · 只写印象最深的一刻")+"</div>";else{
l+='<div class="row review-primary">'+o("min",ge["min:"+e]?"接着写草稿":"写两句 · 约 2 分钟")+o("evening",ge["evening:"+e]?"继续深入草稿":"深入写一页",true)+'</div><p class="fine">会一起回看：'+(t.preds||[]).length+" 条预测 · "+(t.caps||[]).length+" 条随手记</p>"
}return l+"</section>"}function us(){if(!ye.copy)return""
;return'<section class="card copybox" style="margin-bottom:12px"><div class="stage">复制没成功，手动全选复制</div><textarea id="copyArea" readonly>'+L(ye.copy)+'</textarea><div class="row"><button type="button" class="btn ghost sm" data-act="closeCopy">关掉</button></div></section>'
}const ps={std:"标准版",min:"轻量版",part:"有记录",skip:"放过",none:"空白",future:"空白"};function fs(){try{y.setItem("stream20-ui",JSON.stringify(Ra))}catch(e){}}function ms(e){
if(e==="light"||e==="dark")document.documentElement.dataset.theme=e;else document.documentElement.removeAttribute("data-theme")}function hs(e,t){
const n=B(),s=z(n,1),a=+e.slice(0,4),i=+e.slice(5,7),r=(new Date(a,i-1,1).getDay()+6)%7,o=new Date(a,i,0).getDate(),c=t==="pick"?me:ye.moreDay
;let l='<div class="calendar-grid">'+"一二三四五六日".split("").map(e=>'<div class="wd" aria-hidden="true">'+e+"</div>").join("");for(let e=0;e<r;e++)l+="<span></span>";for(let a=1;a<=o;a++){
const i=e+"-"+R(a),r=Rt(i,n),o=Kt(i).length,d=Ft(i).length;const u=F(i)+" "+K(i)+"，"+(r==="future"?"未来":ps[r])+(i===n?"，今天":"")+(o?"，有对话存档":"")+(d?"，有单件复盘":"")
;l+='<button type="button" class="cday '+r+(i===n?" today":"")+(i===c?" sel":"")+'" data-act="calPick" data-key="'+i+'" data-mode="'+t+'" aria-label="'+u+'" aria-pressed="'+(i===c)+'"'+(i===n?' aria-current="date"':"")+(i>s?" disabled":"")+'><span class="dn">'+a+'</span><span class="mks">'+(o?'<i class="mk a"></i>':"")+(d?'<i class="mk e"></i>':"")+"</span></button>"
}for(let e=(r+o)%7;e&&e<7;e++)l+="<span></span>";return l+"</div>"}function ys(){
return'<div class="calendar-legend"><span><i class="std" aria-hidden="true"></i>标准版</span><span><i class="min" aria-hidden="true"></i>轻量版</span><span><i class="date-sample part" aria-hidden="true">8</i>有记录</span><span><i class="skip" aria-hidden="true"></i>放过</span><span><i class="date-sample a" aria-hidden="true">8</i>对话存档</span><span><i class="date-sample e" aria-hidden="true">8</i>单件复盘</span></div>'
}function gs(e){const t=B(),n=n=>String(n||"").slice(0,7)===e&&String(n).slice(0,10)<=t;let s=0,a=0,i=false;Object.entries(S.days).forEach(([e,t])=>{if(!n(e))return;const r=t.preds||[],o=t.caps||[]
;if(t.evening||t.skip||r.length||o.length)i=true;if(t.evening)s++
;a+=r.filter(e=>e.result==="miss"||e.result==="half").length+(t.evening&&t.evening.surprise?1:0)+o.filter(e=>(e.tags||[]).includes("不像自己")).length});Object.values(S.events).forEach(e=>{if(n(e.date)){
i=true;if(e.gap)a++}});Object.values(S.archives).forEach(e=>{if(n(e.date))i=true});const r=Object.values(S.hyps);r.forEach(e=>{
a+=(e.ev||[]).filter(e=>n(e.date)&&e.kind==="con").length+(e.history||[]).filter(e=>n(e.to)).length});return{rec:s,info:a,any:i,count:r.filter(e=>e.status==="test"||e.status==="solid").length,
solid:r.filter(e=>e.status==="solid").length}}function vs(e){const t=gs(e),n=zt(),s=n?Math.round((P(B())-P(n))/864e5):null
;return'<section class="month-summary" aria-label="本月小结">'+(!t.any?'<p class="fine">这个月还没有记录。</p>':"")+'<div class="month-totals"><button type="button" data-act="monthFinish" aria-expanded="'+ye.open.has("month:finish")+'" aria-controls="month-finish">收尾 '+t.rec+' 天</button><span>·</span><button type="button" data-act="monthInfo" aria-expanded="'+ye.open.has("month:info")+'" aria-controls="month-info">新信息 '+t.info+' 条</button><span>·</span><a href="#hyps">清单 '+t.count+" 条</a><span>（较可信 "+t.solid+'）</span></div><p class="fine" id="month-finish"'+(ye.open.has("month:finish")?"":" hidden")+'>这个月写了晚上复盘的天数（标准版和轻量版都算）</p><p class="fine" id="month-info"'+(ye.open.has("month:info")?"":" hidden")+'>新信息 = 落空的预测 + 意外的反应 + 反例 + 改写。它们提示了值得再观察的地方，不必追求数量。</p><p class="fine">'+(n?"上一次重新认识自己："+(s===0?"今天":s+" 天前")+"，改写了一条假设。":"每次发现都可以慢慢积累，不急着给自己下结论。")+"</p></section>"
}function ws(e){const t=S.days[e]||$(e),n=t.preds||[],s=(t.caps||[]).filter(t=>Ja(e,t)).sort((e,t)=>Date.parse(t.at)-Date.parse(e.at)),a=Kt(e),i=Ft(e),r=Rt(e,B())
;const o=t.evening&&t.evening.raw||{},c=o.q1||o.C&&o.C.fact||o.A&&o.A.self||t.evening&&t.evening.surprise||"",l=r==="future"&&(n.length||s.length||a.length||i.length)?"有记录":ps[r]
;let d='<p class="summary-counts">预测 '+n.length+"（落空 "+n.filter(e=>e.result==="miss").length+"）· 随手记 "+s.length+" · 复盘 "+(t.evening?"已写":t.skip?"放过":"未写")+"</p>"
;if(!n.length&&!s.length&&!t.evening&&!t.skip&&!a.length&&!i.length){d+='<p class="muted">这一天没有记录。</p>'
;if(e===z(B(),-1))d+='<button type="button" class="btn ghost" data-act="open" data-type="min" data-key="'+e+'">补记昨天</button>'}if(t.skip)d+='<p class="fine">这一天选择了放过自己。</p>'
;if(t.evening)d+='<div><p class="summary-excerpt">'+L(c||"这一页已经收好。")+'</p><button type="button" class="summary-link" data-act="moreOpen" data-key="'+e+'" data-section="review">读完整复盘 ›</button></div>'
;if(a.length)d+='<div><p class="summary-section-title">对话存档 · '+a.length+" 份</p>"+a.map(t=>'<button type="button" class="summary-link" data-act="moreOpen" data-key="'+e+'" data-section="archives">'+L(t.data&&t.data.summary&&t.data.summary.headline||"对话复盘")+" ›</button>").join("")+"</div>"
;if(s.length)d+='<div><p class="summary-section-title">随手记 · 最近 '+Math.min(3,s.length)+" 条</p>"+s.slice(0,3).map(t=>Fa(t,e)).join("")+(s.length>3?'<button type="button" class="summary-link" data-act="moreOpen" data-key="'+e+'" data-section="capture">查看全部 '+s.length+" 条 ›</button>":"")+"</div>"
;if(i.length)d+='<button type="button" class="summary-link" data-act="moreOpen" data-key="'+e+'" data-section="events">单件复盘 · '+i.length+" 件 ›</button>"
;return'<header class="summary-head"><div><h2 id="summary-date">'+F(e)+"<small>"+K(e)+'</small></h2><span class="day-status">'+l+'</span></div><button type="button" class="icon-button" data-act="summaryClose" aria-label="关闭当天摘要">×</button></header><div class="summary-body" id="summary-body">'+d+'</div><footer class="summary-actions">'+[["pred","去预测"],["capture","去随手记"],["review","去复盘"]].map(([t,n])=>'<button type="button" class="btn ghost" data-act="goDay" data-key="'+e+'" data-v="'+t+'">'+n+"</button>").join("")+'<button type="button" class="icon-button" id="summary-more" data-act="summaryMenu" aria-label="当天记录的更多操作" aria-haspopup="dialog">⋯</button></footer>'
}let bs=null,ks=0,xs=null,Ss=false,Is=false,Es=false,Os=null;const Ds=()=>fe==="more"&&!he&&!Yn().section;const js=()=>window.matchMedia("(min-width:1024px)").matches;function As(){ks++;if(bs){
bs.skipTransition();bs=null}document.documentElement.classList.remove("summary-transition");["#day-summary","#summary-body","#summary-date"].forEach(e=>{const t=N(e)
;if(t)t.getAnimations().forEach(e=>e.cancel())})}function qs(){document.querySelectorAll("#month-scroller .cday").forEach(e=>{const t=e.dataset.key===ye.moreDay;e.classList.toggle("sel",t)
;e.setAttribute("aria-pressed",String(t))})}function Cs(){const e=N("#month-scroller");if(!e.clientWidth)return;Ss=true;e.scrollTo({left:e.clientWidth,behavior:"instant"})
;[...e.children].forEach((e,t)=>e.inert=t!==1);if(e.children[1])e.style.height=e.children[1].scrollHeight+"px";requestAnimationFrame(()=>requestAnimationFrame(()=>Ss=false))}function Ms(){
const e=ye.moreMonth||B().slice(0,7),t=N("#month-scroller"),n=document.activeElement,s=n&&n.dataset.mode==="more"&&n.dataset.key
;if(!t.children.length)t.innerHTML='<div class="month-page"></div>'.repeat(3);[...t.children].forEach((t,n)=>{const s=hs(Zn(e,n-1),"more");if(t.innerHTML!==s)t.innerHTML=s})
;N("#review-month").textContent=+e.slice(0,4)+"年"+ +e.slice(5,7)+"月";N("#review-month-next").disabled=e>=z(B(),1).slice(0,7);if(xs!==e){xs=e;Cs()
}else if(t.children[1])t.style.height=t.children[1].scrollHeight+"px";if(s){const e=t.querySelector('[data-key="'+s+'"]');if(e&&!e.closest("[inert]"))e.focus({preventScroll:true})}}function Ts(){
const e=Ds()&&!!ye.moreDay,t=N("#day-summary"),n=N("#summary-content"),s=N("#desktop-summary"),a=js();if(!e){if(t.open)t.close();n.innerHTML="";n.dataset.day=""
;document.body.classList.remove("summary-open");N("#summary-placeholder").hidden=false;return}const i=a?s:t;if(n.parentElement!==i){if(t.open)t.close();i.appendChild(n)}
const r=n.dataset.day===ye.moreDay,o=ki(n),c=r&&N("#summary-body")?N("#summary-body").scrollTop:0,l=ws(ye.moreDay);if(n.innerHTML!==l){n.innerHTML=l;const e=wi(n,o.focus);if(e)e.focus({
preventScroll:true})}n.dataset.day=ye.moreDay;if(N("#summary-body"))N("#summary-body").scrollTop=c;N("#summary-placeholder").hidden=true;document.body.classList.toggle("summary-open",!a);if(a){
if(t.open)t.close()}else if(!t.open){const e=document.activeElement;t.show();if(e&&e.isConnected)e.focus({preventScroll:true});if(!xa())t.animate([{transform:"translateY(100%)"},{
transform:"translateY(0)"}],{duration:280,easing:"cubic-bezier(.2,.8,.2,1)"})}}function _s(){if(js()||!N("#day-summary").open)return;const e=N('#month-scroller .cday[data-key="'+ye.moreDay+'"]')
;if(!e||e.closest("[inert]"))return;const t=e.getBoundingClientRect(),n=window.innerHeight-N("#day-summary").offsetHeight-12;if(t.bottom>n)window.scrollBy({top:t.bottom-n,behavior:"instant"
});else if(t.top<8)window.scrollBy({top:t.top-8,behavior:"instant"})}function Ns(){const e=N("#more-shell"),t=e.hidden,n=Ds();e.hidden=!n;if(!n){Ts();return}
if(!ye.disclosureSeen.has("calendar:legend")){hi("calendar:legend",!Ra.legendSeen);Ra.legendSeen=true;fs()}N("#memo-entry").innerHTML=To();const s=Pa("calendar:legend","calendar-legend","图例",ys())
;if(N("#calendar-legend-wrap").innerHTML!==s)N("#calendar-legend-wrap").innerHTML=s;Ms();if(t)Cs();Ts()}function Ls(e){if(!te(e)||e>z(B(),1))return;if(e===ye.moreDay){Rs();return}
const t=ye.moreDay,n=t&&e<t?-1:1;As();const s=ks;ye.moreDay=e;history.replaceState(null,"",$n(e));qs();const a=()=>{if(s!==ks)return;Ts();_s();const t=N('#month-scroller .cday[data-key="'+e+'"]')
;if(t)t.focus({preventScroll:true});N("#view-status").textContent="已切换到 "+F(e)+" "+K(e)};document.documentElement.dataset.dir=n<0?"prev":"next";if(t&&document.startViewTransition&&!xa()){
document.documentElement.classList.add("summary-transition");const e=document.startViewTransition(a);bs=e;e.ready.catch(()=>{});e.finished.catch(()=>{}).finally(()=>{if(s===ks){bs=null
;document.documentElement.classList.remove("summary-transition")}})}else{a();if(t){const e=N("#summary-body");if(e&&e.animate)e.animate(xa()?[{opacity:0},{opacity:1}]:[{opacity:0,
transform:"translateX("+n*24+"px)"},{opacity:1,transform:"translateX(0)"}],{duration:xa()?100:200,easing:"ease-out"})}}const i=N('#month-scroller .cday[data-key="'+e+'"]');if(i&&!xa())i.animate([{
transform:"scale(.85)"},{transform:"scale(1)"}],{duration:120,easing:"ease-out"})}function Rs(e=false,t=true){const n=ye.moreDay;if(!n)return;As();const s=ks;ye.moreDay=null
;if(fe==="more"&&!Yn().section)history.replaceState(null,"","#more");qs();const a=()=>{if(s!==ks)return;Ts();if(t){const e=N('#month-scroller .cday[data-key="'+n+'"]');if(e)e.focus({preventScroll:true
})}};const i=N("#day-summary");if(!e&&!xa()&&i.open){const e=i.animate([{transform:"translateY(0)"},{transform:"translateY(100%)"}],{duration:200,easing:"cubic-bezier(.4,0,1,1)",fill:"forwards"})
;e.finished.then(()=>{e.cancel();a()}).catch(()=>{})}else a()}function Hs(e){const t=Zn(ye.moreMonth||B().slice(0,7),e);if(t>z(B(),1).slice(0,7)){Cs();return}Rs(true,false);Is=false;ye.moreMonth=t
;render();Cs();[N("#month-scroller").children[1],N("#review-month")].forEach(t=>{if(t&&t.animate){t.getAnimations().forEach(e=>e.cancel());t.animate(xa()?[{opacity:0},{opacity:1}]:[{opacity:0,
transform:"translateX("+(e<0?-32:32)+"px)"},{opacity:1,transform:"translateX(0)"}],{duration:xa()?100:180,easing:"ease-out"})}});N("#view-status").textContent="已切换到 "+N("#review-month").textContent}
function Ps(){if(!Ds()||Ss||Es)return;const e=N("#month-scroller"),t=Math.round(e.scrollLeft/e.clientWidth);if(!Is){if(t!==1)Cs();return}Is=false;if(t!==1)Hs(t-1)}function Bs(){
const e=N("#day-actions");if(e.open)e.close();const t=e.dataset.from==="review"?document.querySelector('[data-act="reviewMenu"]'):N("#summary-more");if(t)t.focus({preventScroll:true})}
function zs(e=true){const t=N("#hyp-actions"),n=t.dataset.id;if(t.open)t.close();if(e){const e=Array.from(document.querySelectorAll('[data-act="hypMenu"]')).find(e=>e.dataset.id===n);if(e)e.focus({
preventScroll:true})}}function Us(e){const t=S.hyps[e];if(!t)return;const n=N("#hyp-actions");n.dataset.id=e
;n.innerHTML='<div class="row"><h2 id="hyp-actions-title">'+Gt(t)+' · 更多操作</h2><button type="button" class="icon-button" data-act="hypMenuClose" aria-label="关闭假设操作面板">×</button></div><button type="button" class="btn ghost" data-act="hypAct" data-id="'+L(e)+'" data-v="evs">修改证据</button><button type="button" class="btn ghost" data-act="hypAct" data-id="'+L(e)+'" data-v="rev">缩小条件 / 改写</button><button type="button" class="btn ghost" data-act="hypStatus" data-id="'+L(e)+'" data-v="'+(t.status==="solid"?"test":"solid")+'">'+(t.status==="solid"?"退回待验证":"升为较可信")+'</button><button type="button" class="btn ghost danger" data-act="hypAct" data-id="'+L(e)+'" data-v="del">删除</button>'
;n.showModal()}function Js(){const e=["light","dark"].includes(Ra.theme)?Ra.theme:"system"
;return us()+'<h1 class="h">设置</h1><div class="settings-stack">'+Ec()+xl()+fi()+St()+ad()+Du()+'<section class="card"><h2 class="stage">显示</h2><div class="theme-options" role="group" aria-label="主题">'+[["system","跟随系统"],["light","浅色"],["dark","深色"]].map(([t,n])=>'<button type="button" data-act="theme" data-v="'+t+'" aria-pressed="'+(e===t)+'">'+n+"</button>").join("")+'</div></section><section class="card"><h2 class="stage">关于</h2><p class="fine">自我观察本 · <span class="mono">'+M+'</span></p><p class="fine">溪流之上 · 记录保存在当前浏览器。换设备前请导出完整备份并重新检查文件。</p></section></div>'
}function Fs({type:e,id:t}){if(e==="event")return S.events[t];if(e==="hyp")return S.hyps[t];if(e!=="day"||typeof t!=="string")return;const n=t.slice(0,10),s=S.days[n]?.evening
;if(s&&t===(s.sourceId||n))return s}function Ws(e){const t=Fs(e);if(!t)return re("这份记录已删除。");if(e.type==="hyp"){ye.hypFilter="all";ye.focusHyp=e.id;ye.designBack=location.hash;location.hash="#hyps"
;return}const n=e.type==="event";const s=n?e.id:e.id.slice(0,10);const a=n?"event":t.mode==="std"?"evening":"min";Vs(a,s,null,true)}function Ks(e,t){
return'<button type="button" class="linkbtn review-saved-remind" data-act="savedRemind" data-type="'+e+'" data-id="'+L(t)+'">下次提醒我</button>'}function Vs(e,t,n,s=false){const a=e+":"+t
;let i=!s&&ge[a]?Y(ge[a]):null;if(!i){if(e==="morning")i={change:"",emotion:"",specific:"",hid:null};if(e==="evening"||e==="min"){const n=S.days[t]
;if(n&&n.evening&&n.evening.mode===(e==="evening"?"std":"min"))i=Y(n.evening.raw||{});else i={R:{},A:{},C:{},D:{op:"new"},E:{},after:""};i.R||={};(n?.preds||[]).forEach(e=>{if(!i.R[e.id])i.R[e.id]={
r:e.result||"",a:e.actual||""}})}if(e==="capture"){if(n){i=Y(n);i.more=true}else i={fact:"",emos:[],inten:0,quote:"",body:[],did:"",wanted:"",care:"",tags:[],more:false}}if(e==="week"){
const e=S.weeks[t];i=e?Y(e):{dir:"",said:["","",""],did:["","",""],was:"",saw:""}}if(e==="import")i={text:"",a:null,err:null,mode:null,tmr:true};if(e==="event"){if(S.events[t])i=Y(S.events[t]);else{
i={title:"",date:B(),capRef:null,facts:"",quote:"",emos:[],inten:0,body:[],expect:"",gap:"",fork:"",alt:"",why:"",care:"",friend:"",D:{op:"new"},nextIf:"",nextThen:"",after:""}
;if(t.startsWith("new|")){const e=t.split("|");$t(i,e[1],e[2])}}}}if(e==="event"){if(!i.D||typeof i.D!=="object")i.D={op:"new"};if(!i.D.op)i.D.op="new";i._del=false}
if((e==="evening"||e==="min"||e==="event")&&i.D&&!i.D.str)i.D.str="strong";if(e==="import"){i.a=null;i.err=null;i.mode=null;i.tmr=true}if(e==="evening"||e==="min"){["R","A","C","E"].forEach(e=>{
if(!i[e]||typeof i[e]!=="object")i[e]={}});if(!i.D||typeof i.D!=="object")i.D={op:"new"};if(!i.D.op)i.D.op="new"}if(e==="evening"||e==="min"){
for(const e of S.days[t]?.preds||[])if(!i.R[e.id])i.R[e.id]={r:e.result||"",a:e.actual||""}}ye.deleteReview=null;if(["event","evening","min"].includes(e)){
const n=e==="event"?S.events[t]:S.days[t]?.evening;const s=n?n.reviewRevision||n._t||n.edited||n.at||n.updated||n.created||"legacy":null;if(!Object.hasOwn(i,"_reviewBase"))i._reviewBase=s
;if(i._reviewBase!==s)i._reviewConflict=true}he={type:e,key:t,data:i,dirty:false,fromDesign:s};render();window.scrollTo(0,0)}function Ys(e){if(he){const t=he.type+":"+he.key;if(e&&he.dirty){
ge[t]=he.data;if(!qt()){re("草稿没存成功，请先保留这个页面。");return false}}if(!e){delete ge[t];qt()}}he=null;return true}function $s(e,t,n,s,a){
return'<div class="f"><label for="f-'+e+'">'+t+'</label><textarea id="f-'+e+'" data-f="'+e+'" rows="'+(a||2)+'" placeholder="'+L(n||"")+'">'+L(ae(he.data,e)||"")+"</textarea>"+(s?'<div class="hint">'+s+"</div>":"")+"</div>"
}function Gs(e,t,n){return'<input type="text" id="f-'+e+'" data-f="'+e+'"'+(n?' data-live="'+n+'"':"")+' placeholder="'+L(t||"")+'" value="'+L(ae(he.data,e)||"")+'">'}function Xs(e,t,n,s){
const a=ae(he.data,e);return'<div class="chips">'+t.map(t=>{const i=n?(a||[]).includes(t):a===t
;return'<button type="button" class="chip '+(s||"")+(i?" on":"")+'" data-act="'+(n?"tog":"pick")+'" data-f="'+e+'" data-v="'+L(t)+'" aria-pressed="'+i+'">'+L(t)+"</button>"}).join("")+"</div>"}
function Qs(e,t){const n=ae(he.data,e)
;return'<div class="seg">'+t.map(t=>'<button type="button" class="'+(n===t[0]?"on":"")+'" data-act="pick" data-f="'+e+'" data-v="'+t[0]+'" aria-pressed="'+(n===t[0])+'">'+t[1]+"</button>").join("")+"</div>"
}function Zs(e){const t=D.find(t=>(e||"").includes(t));return t?"「"+t+"」这类词晚上判不了对错。换成看得见的动作或时间点。":""}function ea(e){return/我就是|我这个人|我天生|我一直都/.test(e||"")?"日复盘不下性格结论。写成「在某种情况下我可能会怎样」。":""}
function ta(e,t,n){return'<header class="writing-intro"><p class="sub mono">'+(n||"")+'</p><h1 class="h">'+e+'</h1><p class="lede">'+t+"</p></header>"}const na={morning:"写预测",evening:"标准复盘",
min:"轻量复盘",capture:"编辑随手记",event:"单件复盘",week:"周复盘",import:"导入对话"};const sa={morning:"saveMorning",evening:"saveEvening",min:"saveMin",capture:"saveCap",event:"saveEvent",week:"saveWeek",
import:"impParse"};const aa=()=>!!he&&!(he.type==="capture"&&he.key==="new");function ia(){const e=aa(),t=N("#writing-shell");t.hidden=!e;document.body.classList.toggle("writing-mode",e);if(!e){
document.documentElement.style.removeProperty("--writing-inset");return}const n=N('#writing-shell [data-act="cancel"]');n.textContent=he.fromDesign?"‹ 返回设计":"‹ 先放下"
;n.setAttribute("aria-label",n.textContent.slice(2)+"，保留草稿");N("#writing-title").textContent=na[he.type];N("#writing-steps").hidden=he.type!=="evening";N("#writing-status").textContent=""
;if(he.data._reviewConflict){N("#writing-status").textContent="有更新的记录"
;N("#view").insertAdjacentHTML("afterbegin",'<p class="warn">原记录已更新。请先复制想保留的文字，再打开已保存版本。<button type="button" class="linkbtn" data-act="discardOldReview">放弃这份草稿，打开已存版本</button></p>')
;for(const e of N("#view").querySelectorAll("input,textarea"))e.readOnly=true;for(const e of N("#view").querySelectorAll("button:not([data-act=discardOldReview])"))e.disabled=true
}else if(he.fromDesign&&!he.dirty&&ge[he.type+":"+he.key]){N("#writing-status").textContent="已保存的原文"
;N("#view").insertAdjacentHTML("afterbegin",'<p class="fine">这里显示已存原文，另有未提交的草稿。<button type="button" class="linkbtn" data-act="loadReviewDraft">接着写草稿</button></p>')
;for(const e of N("#view").querySelectorAll("input,textarea,button:not([data-act=loadReviewDraft])"))e.disabled=true}
const s=he.type==="import"&&he.data.a?"impCommit":sa[he.type],a=N('#view [data-act="'+s+'"]');if(a){const e=a.parentElement,t=document.createElement("div");t.id="writing-actions"
;t.className="writing-actions";t.setAttribute("aria-label","保存操作");t.append(a);N("#view").append(t);if(!e.children.length)e.remove()}
if(he.type==="evening")Array.from(N("#view").querySelectorAll(".sec-h")).forEach((e,t)=>{e.id="writing-"+String.fromCharCode(65+t);e.dataset.writingSection=String.fromCharCode(65+t);e.tabIndex=-1})
;N("#view").querySelectorAll(".hint:not(.why-note .hint)").forEach((e,t)=>{const n=parseFloat(getComputedStyle(e).lineHeight);if(e.getBoundingClientRect().height<=n+2)return
;const s="why:"+he.type+":"+he.key+":"+t,a=document.createElement("details"),i=document.createElement("summary");a.className="why-note";a.dataset.uiOpen=s;a.open=ye.open.has(s);i.textContent="为什么这样问？"
;e.before(a);a.append(i,e)});ra();bp()}function ra(){if(!aa()||he.type!=="evening")return
;const e=N("#writing-shell").getBoundingClientRect().bottom+24,t=Array.from(N("#view").querySelectorAll("[data-writing-section]"));let n="A"
;for(const s of t)if(s.getBoundingClientRect().top<=e)n=s.dataset.writingSection;N("#writing-steps").querySelectorAll("button").forEach(e=>{
if(e.dataset.v===n)e.setAttribute("aria-current","step");else e.removeAttribute("aria-current")})}function oa(){if(!aa())return;const e=document.activeElement
;if(!e||!e.matches("#view input,#view textarea"))return;if(document.body.dataset.leaf==="writing"){const t=N("#view"),n=t.getBoundingClientRect()
;const s=n.top+6,a=n.bottom-(N("#writing-actions")?.offsetHeight||0)-8;const i=e.getBoundingClientRect();if(i.top<s||i.height>a-s)t.scrollTop+=i.top-s;else if(i.bottom>a)t.scrollTop+=i.bottom-a;return
}
const t=window.visualViewport,n=t?t.height+t.offsetTop:innerHeight,s=N("#writing-actions"),a=e.getBoundingClientRect(),i=N("#writing-shell").getBoundingClientRect().bottom+8,r=n-(s?s.offsetHeight:64)-8
;if(a.top<i||a.bottom>r){e.scrollIntoView({block:a.height>r-i?"start":"nearest",behavior:"auto"})
;const t=e.getBoundingClientRect(),n=t.top<i?t.top-i:Math.min(Math.max(0,t.bottom-r),Math.max(0,t.top-i));if(n)window.scrollBy({top:n,behavior:"auto"})}}let ca=null
;N("#view").addEventListener("scroll",ra,{passive:true});window.addEventListener("scroll",()=>{if(ca)return;ca=requestAnimationFrame(()=>{ca=null;ra()})},{passive:true});function la(){
if(he&&he.dirty){ge[he.type+":"+he.key]=he.data;qt()}}window.addEventListener("pagehide",la);document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden")la()})
;function da(){const e=he.key,t=he.data,n=new Date,s=B(),a=n.getHours();const i=e===s&&(a>=12||a<4);const r=S.days[e]||$(e)
;let o=ta("对"+(e===s?"今天":F(e))+"的自己下几个预测","写错了正好。晚上最值钱的就是落空的那一条。",F(e)+" "+K(e));if(i)o+='<p class="fine" style="margin:0 0 12px">现在 '+R(a)+":"+R(n.getMinutes())+"。从现在到今晚的事都可以预测，已经发生的不算。</p>"
;o+='<div class="card">';if(r.preds?.length)o+='<div class="lab">已经写下的</div><ul class="preds">'+r.preds.map(t=>Nn(t,e,false)).join("")+"</ul>"
;if((t.avoid||"").trim())o+='<div class="note"><div class="lab">旧问题草稿：最可能拖着不做的事</div><p class="fine">'+L(t.avoid)+'</p><p class="fine">这段原文留给你参考，请在下面改写成你认为会发生的改变。</p></div>'
;o+=$s("change","今天最有可能做出改变的一件事","比如：下午 3 点前打开作业文档，写完第一段","写你真觉得会发生的，不是希望发生的。要能在今晚判对错。");o+=$s("emotion","最可能让我情绪起伏的场合或人","比如：下午的小组讨论")
;o+='<div class="f"><label for="f-specific">一条具体的预测</label><textarea id="f-specific" data-f="specific" data-live="vague" rows="2" placeholder="我会在 10 点前 ___ / 在 ___ 的时候，我会 ___">'+L(t.specific)+'</textarea><div class="warn" id="w-specific">'+Zs(t.specific)+"</div>"
;const c=Jt().filter(e=>e.status==="test").slice(0,6)
;if(c.length)o+='<div class="hint">或者从清单里挑一条「待验证」的来测：</div><div class="chips">'+c.map(e=>'<button type="button" class="chip'+(t.hid===e.id?" on":"")+'" data-act="testHyp" data-id="'+e.id+'">'+Gt(e)+" · "+L(ee(e))+"</button>").join("")+"</div>"
;o+='</div><p class="fine">唯一的要求：晚上能判对错。「今天会很充实」判不了；「组会上我不会主动发言」判得了。</p>';o+='<div class="row"><button type="button" class="btn" data-act="saveMorning">存下预测</button></div></div>';return o}
function ua(){const e=he.key,t=he.data,n=S.days[e]||$(e),s=!!(n.evening&&n.evening.mode==="std");const a=(n.caps||[]).slice().sort((e,t)=>e.at.localeCompare(t.at))
;let i=ta("晚上复盘 · 标准版","从一件记得的事写起，哪一栏都可以留空。",F(e)+" "+K(e));i+='<div class="card"><div class="sec">';i+='<div class="sec-h"><span class="mono">A</span>事实<span class="t">3 分钟 · 只写发生了什么</span></div>'
;i+='<div class="f"><div class="lab">今天时间最多的三块</div>'+Gs("A.b0","第一块")+Gs("A.b1","第二块")+Gs("A.b2","第三块")+"</div>";i+=$s("A.self","没人要求、我自己主动做的事","","")
;i+='<div class="sec-h"><span class="mono">B</span>'+(n.preds.length?"对照":"意外回看")+'<span class="t">2 分钟</span></div>';if(n.preds?.length){
i+=n.preds.map(e=>'<div class="f"><div class="pred'+(t.R[e.id]&&t.R[e.id].r&&t.R[e.id].r!=="hit"?" r-miss":"")+'"><div class="pk"><span>'+w[e.kind]+'</span><span class="mono">'+b[e.src]+'</span></div><div class="pt">'+L(e.text)+"</div></div>"+'<div class="row">'+Qs("R."+e.id+".r",[["hit","对"],["miss","落空"],["half","一半"]])+"</div>"+_n(e,t.R[e.id]&&t.R[e.id].r)+Gs("R."+e.id+".a","实际怎样")+"</div>").join("")
}else{i+=$s("surprise","今天哪一刻，你的反应出乎自己意料？","","没有事前预测，这条可能被事后的解释修饰过，周复盘里会标成弱证据。")}i+='<div class="sec-h"><span class="mono">C</span>深挖一个时刻<span class="t">5–8 分钟</span></div>';const r=Ft(e)
;if(r.length)i+='<p class="fine">今天已经单独复盘过「'+L(r.map(e=>e.title).join("」「"))+"」。这一节可以挑别的时刻，也可以跳过。</p>";const o=[];n.preds.forEach(e=>{const n=t.R[e.id]&&t.R[e.id].r
;if(n==="miss"||n==="half")o.push(["pred:"+e.id,"落空："+e.text])});a.forEach(e=>o.push(["cap:"+e.id,J(e.at)+" "+((e.emos||[]).join("·")||"")+" "+(e.fact||e.quote||"")]));j.forEach(e=>o.push(["m:"+e,e]))
;i+='<div class="lab">选哪一刻（优先选落空的那条）</div><div class="chips">'+o.map(e=>'<button type="button" class="chip'+(t.C.src===e[0]?" on":"")+'" data-act="moment" data-v="'+L(e[0])+'">'+L(e[1].length>26?e[1].slice(0,26)+"…":e[1])+"</button>").join("")+"</div>"
;i+=$s("C.fact","像摄像机一样写：在哪、谁在、说了什么、我做了什么","");i+=$s("C.quote","那一刻脑子里的原话，逐字","比如：再找几篇相关的","",1);i+=$s("C.body","身体的感觉","","",1);i+=$s("C.did","我做了什么；想做但没做的是什么","")
;i+=$s("C.care","这件事碰到了我在乎的什么","被否定？被打断？被认可？失去掌控？","问「它碰到了什么」，得到的是关于你的信息；问「我怎么这么脆弱」，只得到一句自责。");i+=$s("C.third","用第三人称、用自己的名字写一句","___ 在 ___ 的时候 ___","用名字回看自己，情绪卷入更少，更容易看清。")
;i+='<div class="sec-h"><span class="mono">D</span>想记下一条假设吗？<span class="t">可选</span></div>';if(s&&n.evening.D&&n.evening.D.line){
i+='<div class="hyp">'+L(n.evening.D.text||"已保存假设")+'</div><p class="fine">这里保留当时写下的假设。可在「假设」里查看最新内容。</p>'}else{const e=Jt();i+=Qs("D.op",[["new","新假设"],["old","给已有的一条记证据"],["none","今天没看出新东西"]])
;if(t.D.op==="new"){
i+='<div class="pair"><span>在</span>'+Gs("D.sit","什么情况下（比如：计划被临时打乱后）","hyp")+"<span>我可能会</span>"+Gs("D.rea","怎样（比如：放弃当天剩下的全部计划）","hyp")+'</div><div class="warn" id="w-hyp">'+ea((t.D.sit||"")+(t.D.rea||""))+"</div>"
;i+=$s("D.ev","今日证据","一句话，指向上面的事实","",1)+rn()}else if(t.D.op==="old"){if(!e.length)i+='<p class="fine">清单还是空的，先写一条新假设。</p>';else{
i+='<div class="chips">'+e.map(e=>'<button type="button" class="chip'+(t.D.hid===e.id?" on":"")+'" data-act="pick" data-f="D.hid" data-v="'+e.id+'">'+Gt(e)+" · "+L(ee(e))+"</button>").join("")+"</div>"
;i+='<div class="lab">今天的事对它来说是</div>'+Qs("D.kind",[["sup","支持"],["con","反例"]]);i+=$s("D.ev","证据","一句话","",1)+rn()}}}
i+='<div class="sec-h"><span class="mono">E</span>明天<span class="t">30 秒 · 可选</span></div>';i+=$s("E.watch","明天留意：在什么情况下，我会不会怎样","","",1);i+=$s("E.tmr","给明天出一道题（一条能判对错的预测）","明早打开就能看到，不用再想","",1)
;i+='<div class="warn" id="w-tmr">'+Zs(t.E.tmr)+"</div>";i+=ii()+ri()+oi(n);i+='<div class="row"><button type="button" class="btn" data-act="saveEvening">写完了</button></div>';i+="</div></div>";return i
}function pa(){return'<div class="f"><div class="lab">此刻的感受（可选）</div>'+Qs("after",[["light","轻一点"],["same","差不多"],["heavy","更沉了"]])+'<div class="hint">连着三次「更沉了」，首页会提醒你换个写法。</div></div>'}function fa(){
const e=he.key,t=he.data,n=B(),s=S.days[e]||$(e),a=e<n;let i=ta(a?"补记"+F(e):"给今天，留两句话",a?"只写印象最深的一刻就好。":"记下一刻，也可以只写一句话。",F(e)+" "+K(e));i+='<div class="card">';if(s.preds?.length){
i+='<div class="lab">预测对了吗（点一下就行）</div>'+s.preds.map(e=>'<div class="f"><div class="pt" style="font-size:14px">'+L(e.text)+"</div>"+Qs("R."+e.id+".r",[["hit","对"],["miss","落空"],["half","一半"]])+_n(e,t.R[e.id]&&t.R[e.id].r)+"</div>").join("")
}i+=$s("q1",(a?"那天":"今天")+"哪一刻的我，和我以为的自己不一样？","例如：以为自己会一直拖着，结果开始五分钟后，反而不想停了。");i+='<p class="hint friend-hint">如果是朋友经历了今天，你会怎样看待他？</p>';i+=$s("q2","那一刻，我在乎的是什么？","是被理解、能自己做主，还是想把事情做好？")
;i+='<details class="journal-disclosure"'+yi("day:"+he.key+":min-hyp",!!(t.D.sit||t.D.rea))+'><summary>想再往前一步？<small>留一条待验证的发现</small></summary><div class="f"><div class="lab">写成一条假设（可选）</div><div class="pair"><span>在</span>'+Gs("D.sit","什么情况下","hyp")+"<span>我可能会</span>"+Gs("D.rea","怎样","hyp")+'</div><div class="warn" id="w-hyp">'+ea((t.D.sit||"")+(t.D.rea||""))+"</div></div>"
;i+='<p class="fine">没看出规律也没关系。这一栏可以空着，等以后再回来验证。</p></details>';i+=ii()+ri()+oi(s);i+='<div class="row"><button type="button" class="btn" data-act="saveMin">收好这一页</button></div></div>';return i}
function ma(e,t,n,s){const a=fe+":"+(fe==="more"?Yn().day||ye.moreDay:me)+":"+e,i=ye.open.has(a)
;return'<div class="capture-fold"><button type="button" class="capture-toggle" data-act="captureToggle" data-ui-open="'+L(a)+'" data-open-label="'+L(t)+'" data-close-label="'+L(n)+'" aria-expanded="'+i+'" aria-controls="'+e+'"><span class="capture-label">'+L(i?n:t)+'</span><span class="capture-sign" aria-hidden="true">'+(i?"−":"＋")+'</span></button><div class="stack capture-overflow" id="'+e+'"'+(i?"":" hidden")+">"+s+"</div></div>"
}let ha=null,ya=0,ga=null,va=null,wa=false,ba=false,ka=false;const xa=()=>window.matchMedia("(prefers-reduced-motion: reduce)").matches
;const Sa=e=>parseFloat(getComputedStyle(document.documentElement).getPropertyValue(e))||200;function Ia(){
return["tl","pred","review","capture"].includes(fe)&&(!he||he.type==="capture"&&he.key==="new")}function Ea(){++ya;if(ha){ha.skipTransition();ha=null}
document.documentElement.classList.remove("day-transition");[N("#view"),N("#day-label")].forEach(e=>{e.classList.remove("enter-prev","enter-next");e.getAnimations().forEach(e=>e.cancel())})}
function Oa(e){const t=e<0?"enter-prev":"enter-next";[N("#view"),N("#day-label")].forEach(e=>{e.classList.remove("enter-prev","enter-next");if(xa()){if(e.animate)e.animate([{opacity:0},{opacity:1}],{
duration:100})}else{void e.offsetWidth;e.classList.add(t)}})}function Da(e,t=false){if(!te(e)||fe!=="tl"&&e>z(B(),1)||e===me)return;const n=e<me?-1:1;Ea();const s=ya;me=e
;if(fe==="tl")history.replaceState(null,"","#tl?date="+e);ye.cal=false;const a=N("#workspace").getBoundingClientRect().top+window.scrollY;if(window.scrollY>a)window.scrollTo({top:a,behavior:"instant"
});document.documentElement.dataset.dir=n<0?"prev":"next";const i=()=>{if(s!==ya)return;ye.weekFromScroll=t;render();ye.weekFromScroll=false};if(document.startViewTransition&&!xa()){
document.documentElement.classList.add("day-transition");const e=document.startViewTransition(i);ha=e;e.ready.catch(()=>{});e.finished.catch(()=>{}).finally(()=>{if(s===ya){ha=null
;document.documentElement.classList.remove("day-transition")}})}else{i();Oa(n)}}function ja(){return'<div class="week-page"><span class="week-selection" aria-hidden="true"></span>'+Array.from({
length:7},()=>'<button type="button" class="week-day" data-act="weekPick"><span class="week-wd"></span><b></b><i aria-hidden="true"></i></button>').join("")+"</div>"}
const Aa=()=>fe==="tl"?H(new Date):B();const qa=()=>z(B(),1);function Ca(e,t){const n=Aa(),s=qa(),a=Math.round((P(me)-P(t))/864e5);const i=e.querySelector(".week-selection");i.hidden=a<0||a>6
;i.style.setProperty("--i",a);e.querySelectorAll(".week-day").forEach((e,a)=>{const i=z(t,a),r=["std","min","part"].includes(Rt(i,n)),o=i===me;e.dataset.key=i;e.disabled=i>s
;e.classList.toggle("selected",o);e.classList.toggle("today",i===n);e.classList.toggle("recorded",r);e.setAttribute("aria-pressed",String(o))
;if(i===n)e.setAttribute("aria-current","date");else e.removeAttribute("aria-current");e.setAttribute("aria-label",F(i)+" "+K(i)+(o?"，已选中":"")+(r?"，有记录":""))
;e.querySelector(".week-wd").textContent="一二三四五六日"[a];e.querySelector("b").textContent=+i.slice(8)})}function Ma(e){const t=N("#week-scroller");ga=e;va=null;wa=true;[...t.children].forEach((t,n)=>{
Ca(t,z(e,(n-1)*7));t.inert=n!==1});t.scrollTo({left:t.clientWidth,behavior:"instant"});requestAnimationFrame(()=>{wa=false})}function Ta(){const e=N("#week-shell"),t=N("#week-scroller"),n=U(me)
;if(!t.children.length)t.innerHTML=ja().repeat(3);if(e.hidden)return;if(va){Ma(va.base)}if(!ga||ye.weekFromScroll||xa())Ma(n);else if(n!==ga){const e=n<ga?0:2;Ca(t.children[e],n);va={base:n}
;t.scrollTo({left:e*t.clientWidth,behavior:"smooth"})}else[...t.children].forEach((e,t)=>Ca(e,z(n,(t-1)*7)));N("#week-range").textContent=W(n)+" – "+W(z(n,6));N("#week-next").disabled=n>=U(qa())}
function _a(){const e=N("#week-scroller");if(wa||ka||N("#week-shell").hidden||!e.clientWidth)return;if(va){Ma(va.base);return}if(!ba){if(Math.abs(e.scrollLeft-e.clientWidth)>1)Ma(U(me));return}
ba=false;const t=Math.round(e.scrollLeft/e.clientWidth);if(t!==1){const e=z(me,(t-1)*7),n=qa();Da(e>n?n:e,true);if(e===me)Ma(U(me))}}function Na(e){const t=N("#week-scroller");if(va)Ma(va.base)
;const n=z(me,e*7),s=qa();if(e>0&&U(me)>=U(s))return;if(xa())Da(n>s?s:n,true);else{ba=true;t.scrollTo({left:(e<0?0:2)*t.clientWidth,behavior:"smooth"})}}function La(){
const e=Ia(),t=e&&fe!=="capture",n=N("#day-shell");const s=N("#week-shell").hidden;n.hidden=!e;N("#week-shell").hidden=!t;if(t&&s)ga=null;N("#workspace").classList.toggle("has-week",t)
;N("#app").dataset.route=fe;if(!e)return;const a=Aa(),i=me===a?"今天":me===z(a,-1)?"昨天":me===z(a,1)?"明天":"";N("#day-number").textContent=F(me);N("#day-weekday").textContent=K(me)
;N("#day-relative").textContent=i;N("#day-relative").hidden=!i;N("#day-next").disabled=fe!=="tl"&&me>=z(a,1);N("#day-today").hidden=me===a
;N("#day-label").setAttribute("aria-expanded",String(!!ye.cal));N("#day-label").setAttribute("aria-label",F(me)+" "+K(me)+"，选择日期");const r=N("#day-picker");r.hidden=!ye.cal;if(ye.cal){
const e=es(ye.calMonth||me.slice(0,7),"pick");if(r.innerHTML!==e)r.innerHTML=e}if(t){Ta();const e=fe==="review"?Jn(me):"";if(N("#week-notes").innerHTML!==e)N("#week-notes").innerHTML=e}}let Ra={};try{
Ra=JSON.parse(y.getItem("stream20-ui")||"{}")||{}}catch(e){}if(typeof Ra!=="object"||Array.isArray(Ra))Ra={};function Ha(){Ra.captureUses=Math.min(3,(+Ra.captureUses||0)+1);try{
y.setItem("stream20-ui",JSON.stringify(Ra))}catch(e){}}function Pa(e,t,n,s,a={}){if(!ye.disclosureSeen.has(e))hi(e,!!a.open);const i=ye.open.has(e),r=a.close||n
;return'<div class="ui-fold '+(a.className||"")+'"><button type="button" class="fold-toggle" data-act="fold" data-ui-open="'+L(e)+'" data-open-label="'+L(n)+'" data-close-label="'+L(r)+'" aria-expanded="'+i+'" aria-controls="'+t+'"><span class="fold-label">'+L(i?r:n)+'</span><span class="fold-chevron" aria-hidden="true">›</span></button><div class="fold-grid'+(i?" is-open":"")+'" id="'+t+'" aria-hidden="'+!i+'"><div class="fold-inner"'+(i?"":" inert")+">"+s+"</div></div></div>"
}function Ba(e,t){const n=document.getElementById(e.getAttribute("aria-controls"));if(!n)return;hi(e.dataset.uiOpen,t);e.setAttribute("aria-expanded",String(t));n.classList.toggle("is-open",t)
;if(n.id==="capture-moods-more")n.parentElement.dataset.expanded=String(t);n.setAttribute("aria-hidden",String(!t));n.firstElementChild.inert=!t;const s=e.querySelector(".fold-label")
;if(s)s.textContent=t?e.dataset.closeLabel:e.dataset.openLabel;if(t)setTimeout(()=>{
if(n.isConnected&&n.classList.contains("is-open")&&n.getBoundingClientRect().top>window.innerHeight-100)e.scrollIntoView({block:"nearest",behavior:"auto"})},xa()?0:Sa("--t-base"))}function za(e,t){
return e+"|"+t}const Ua=new Map;function Ja(e,t){return!Ua.has(za(e,t.id))}function Fa(e,t){if(!Ja(t,e))return""
;const n="cap:"+za(t,e.id),s=ye.open.has(n),a="cap-panel-"+encodeURIComponent(za(t,e.id));const i=e.fact||e.quote||"留下了一点感受",r=(e.emos||[]).join(" · ")
;return'<div class="cap-row-shell" data-cap-ref="'+L(za(t,e.id))+'"><div class="cap-row-clip"><article class="cap-row'+(ye.fresh===e.id?" just-saved":"")+'"><button type="button" class="cap-compact" data-act="capExpand" data-ui-open="'+L(n)+'" data-key="'+t+'" data-id="'+L(e.id)+'" aria-expanded="'+s+'" aria-controls="'+a+'"><time class="cap-time">'+J(e.at)+'</time><span class="cap-excerpt"><span class="cap-feeling">'+L(r||"未标情绪")+Tn(e.inten||0)+'</span><span class="cap-first-line">'+L(i.split("\n")[0])+'</span></span><span class="cap-mark">'+(!e.done?'<i class="pending-dot" aria-label="还没理清"></i>':"")+'<span class="fold-chevron" aria-hidden="true">›</span></span></button><div class="fold-grid'+(s?" is-open":"")+'" id="'+a+'" aria-hidden="'+!s+'"><div class="fold-inner"'+(s?"":" inert")+">"+Ln(e,t,{
actions:false
})+'<div class="cap-row-actions"><button type="button" class="linkbtn" data-act="editCap" data-key="'+t+'" data-id="'+L(e.id)+'">接着理清</button>'+cs(t,e)+'<button type="button" class="linkbtn cap-delete" data-act="deleteCap" data-key="'+t+'" data-id="'+L(e.id)+'">删除</button></div></div></div></article></div></div>'
}function Wa(e){
return $s("quote","那一刻脑子里的原话，逐字","比如：反正也来不及了","",1)+'<div class="f"><div class="lab">身体的感觉</div>'+Xs("body",I,true)+"</div>"+$s("did","我做了什么","","",1)+$s("wanted","想做但没做的","","",1)+$s("care","它碰到了我在乎的什么","被否定？被打断？被认可？失去掌控？","",1)+'<div class="f"><div class="lab">标记（方便晚上和周复盘找到它）</div>'+Xs("tags",E,true)+"</div>"
}function Ka(){const e=he.data,t=he.key!=="new",n=B(),s=t?he.key.split("|")[0]:me>n?n:me,a=!t&&s!==n;const i="capture-form:"+he.key;let r=t?ta("接着理清这一条","补上原话、身体感觉和它碰到了什么。",F(s)):""
;if(!t&&me>n)r+='<p class="capture-context">明天还没到，随手记会记在今天。</p>';if(a)r+='<p class="capture-context">补记 '+F(s)+" · 记不清的地方可以空着。</p>";r+='<section class="card capture-composer" aria-label="写一条随手记">'
;if(a)r+='<div class="f"><label for="f-time">大概几点</label><input type="time" id="f-time" data-f="time" value="'+L(e.time||"12:00")+'"></div>';r+=$s("fact",a?"那时发生了什么":"刚刚发生了什么","一句话，像摄像机拍到的那样")
;const o=e.emos||[],c=x.slice(6),l=ye.open.has(i+":moods");const d=Xs("emos",c.filter(e=>o.includes(e)),true,"selected-extra").replace(/^<div class="chips">/,"").replace(/<\/div>$/,"")
;let u='<div class="capture-emotion" data-expanded="'+l+'" role="group" aria-label="情绪"><div class="capture-moods"><span class="lab">情绪</span>'+Xs("emos",x.slice(0,6),true).replace(/^<div class="chips">/,"").replace(/<\/div>$/,"")+'<button type="button" class="chip mood-more" data-act="fold" data-ui-open="'+L(i+":moods")+'" aria-expanded="'+l+'" aria-controls="capture-moods-more">更多 <span class="fold-chevron" aria-hidden="true">›</span></button>'+d+'</div><div class="fold-grid'+(l?" is-open":"")+'" id="capture-moods-more" aria-hidden="'+!l+'"><div class="fold-inner"'+(l?"":" inert")+">"+Xs("emos",c,true)+"</div></div></div>"
;u+='<div class="capture-intensity" role="group" aria-label="情绪强度"><span class="lab">强度</span>'+Qs("inten",[[1,"1"],[2,"2"],[3,"3"],[4,"4"],[5,"5"]])+"</div>"
;const p=Jt().slice().sort((e,t)=>(e.no||0)-(t.no||0));if(e.hyp&&!S.hyps[e.hyp])e.hyp=null;if(e.hyp&&!e.hypKind)e.hypKind="sup"
;let f=p.length?'<div class="chips">'+p.map(t=>'<button type="button" class="chip'+(e.hyp===t.id?" on":"")+'" data-act="pick" data-f="hyp" data-v="'+t.id+'">'+Gt(t)+" · "+L(ne(ee(t),16))+"</button>").join("")+"</div>":'<p class="fine">清单里还没有假设，这一项可以空着。</p>'
;if(e.hyp)f+='<div class="lab">这件事对它来说是</div>'+Qs("hypKind",[["sup","支持"],["con","反例"]])+'<p class="fine">存下时会给它记一条强证据。</p>'
;r+='<div class="capture-optionals">'+Pa(i+":feeling","capture-feeling","当时的感受（可选）",u,{open:!!(o.length||e.inten)})+Pa(i+":hyp","capture-hyp","关联一条假设（可选）",f,{open:!!e.hyp
})+Pa(i+":extra","capture-extra","补充原话、身体、在乎的（可选）",Wa(e),{open:t||!!e.more})+"</div>"
;r+='<div class="capture-save"><button type="button" class="btn" data-act="saveCap"'+(ye.capSaving?" disabled":"")+">"+(ye.capSaving?"正在保存…":ye.capSaved?"已存下 ✓":t?"存好":"先存下")+"</button>"+(t?'<button type="button" class="linkbtn cap-delete" data-act="delCap">删掉这条</button>':"")+"</div></section>"
;if(!t&&(+Ra.captureUses||0)<3)r+='<p class="capture-tip">先记事实，理清可以晚点。</p>';if(t)return r
;const m=S.days[s],h=m?(m.caps||[]).filter(e=>Ja(s,e)).slice().sort((e,t)=>(Date.parse(t.at)||0)-(Date.parse(e.at)||0)):[]
;r+='<h2 class="h2 capture-list-title">'+(s===n?"今天":F(s))+" · "+h.length+" 条</h2>"
;r+=h.length?'<div class="capture-list">'+h.slice(0,3).map(e=>Fa(e,s)).join("")+(h.length>3?Pa("capture:"+s+":older","capture-older","展开全部（共 "+h.length+" 条）",h.slice(3).map(e=>Fa(e,s)).join(""),{
close:"收起（仅显示最近 3 条）",className:"capture-rest"}):"")+"</div>":'<p class="fine">'+(s===n?"今天还没有记。":"这一天没有随手记。")+"</p>";const y=[];if(s===n)for(let e=1;e<=14;e++){const t=z(n,-e),s=S.days[t]
;if(s)(s.caps||[]).filter(e=>!e.done&&Ja(t,e)).forEach(e=>y.push([t,e]))}if(y.length){let e="",t=null
;y.sort((e,t)=>t[0].localeCompare(e[0])||(Date.parse(t[1].at)||0)-(Date.parse(e[1].at)||0)).forEach(([n,s])=>{if(n!==t){if(t)e+="</div>"
;e+='<h3 class="pending-date">'+F(n)+" "+K(n)+'</h3><div class="capture-list">';t=n}e+=Fa(s,n)});e+="</div>";r+=Pa("capture:pending","capture-pending","过去 14 天还有 "+y.length+" 条没理清",e,{
className:"capture-pending",close:"收起往日未完成（共 "+y.length+" 条）"})}return r}function Va(){if(!he||he.type!=="capture")return;const e=N("#f-fact");if(!e)return
;const t=getComputedStyle(e),n=parseFloat(t.lineHeight),s=parseFloat(t.paddingTop)+parseFloat(t.paddingBottom)+2;e.style.height="0px"
;e.style.height=Math.min(n*6+s,Math.max(n*2+s,e.scrollHeight+2))+"px";e.style.overflowY=e.scrollHeight>n*6+s?"auto":"hidden"}function Ya(){if(aa()){oa();return}const e=N(".capture-save");if(!e)return
;const t=window.visualViewport,n=t?t.height+t.offsetTop:window.innerHeight;if(e.getBoundingClientRect().bottom>n-8)e.scrollIntoView({block:"nearest",behavior:"auto"})}let $a=null,Ga=null
;function Xa(){ye.capSaved=true;clearTimeout($a);clearTimeout(Ga);$a=setTimeout(()=>{ye.capSaved=false;const e=N('[data-act="saveCap"]');if(e&&!ye.capSaving)e.textContent=he&&he.key==="new"?"先存下":"存好"
},1200);Ga=setTimeout(()=>{ye.fresh=null;document.querySelectorAll(".just-saved").forEach(e=>e.classList.remove("just-saved"))},1500)}function Qa(){const e=N("#undo-toast");e.hidden=!Ua.size&&!Cr.undo
;if(Cr.undo){N("#undo-text").textContent=Cr.undo.label;return}N("#undo-text").textContent=Ua.size>1?"待删除 "+Ua.size+" 条":"等待删除"}function Za(e,t){if(!ap()||Ua.has(za(e,t)))return
;const n=za(e,t),s=S.days[e];if(!s||!(s.caps||[]).some(e=>e.id===t))return;const a={k:e,id:t,timer:setTimeout(()=>ei(n),5e3)};Ua.set(n,a);Pe();document.querySelectorAll("[data-cap-ref]").forEach(e=>{
if(e.dataset.capRef===n){e.classList.add("is-removing");e.inert=true}});if(he&&he.type==="capture"&&he.key===n){he=null;render()}else setTimeout(()=>{if(Ua.has(n))render()},xa()?0:Sa("--t-base"));Qa()
;N("#undo-cap").focus({preventScroll:true})}async function ei(e){const t=Ua.get(e);if(!t)return;Ua.delete(e);Pe();Qa();const n=G(t.k),s=(n.caps||[]).find(e=>e.id===t.id);try{if(s){const a=ln(t.k,{
id:t.id,hyp:null},s);n.caps=n.caps.filter(e=>e.id!==t.id);await Tr([["days",t.k,n],...a]);delete ge["capture:"+e];qt()}}catch(e){re("这次没删成功，请稍后重试。")}render()}function ti(){
Ua.forEach(e=>clearTimeout(e.timer));Ua.clear();Pe();Qa();render();re("已撤销删除。");const e=N(".cap-compact");if(e)e.focus({preventScroll:true})}function ni(){
const e=he.key,t=z(e,6),n=Bt(e),s=he.data,a=B();const i=Object.keys(S.days).filter(e=>{const t=Rt(e,a);return t==="std"||t==="min"}).length
;const r=Object.values(S.hyps).some(e=>(e.history||[]).length)
;let o='<div class="row" style="justify-content:space-between;margin-bottom:6px"><button type="button" class="linkbtn" data-act="weekNav" data-v="-7">‹ 上一周</button><span class="sub mono">'+W(e)+" – "+W(t)+"</span>"+(e<U(a)?'<button type="button" class="linkbtn" data-act="weekNav" data-v="7">下一周 ›</button>':"<span></span>")+"</div>"
;o+='<h1 class="h">周复盘</h1><p class="lede">把几天的记录放在一起，看看哪些事值得再想一想。</p>'+Xn(e);o+='<div class="card"><div class="stage">这周的材料<span class="right">自动汇总</span></div>'
;o+='<div class="grid5">'+"一二三四五六日".split("").map(e=>'<div class="wd">'+e+"</div>").join("")+n.days.map(e=>'<div class="cell '+e.st+(e.k===a?" today":"")+'" title="'+F(e.k)+'"></div>').join("")+"</div>"
;o+='<div class="figs"><span>收尾<b>'+n.rec+"</b>天</span><span>预测<b>"+n.preds+'</b>条</span><span class="redb">落空<b>'+n.misses.length+"</b>条</span><span>随手记<b>"+n.capN+"</b>条</span></div>"
;const c=Object.entries(n.skips);if(c.length)o+='<p class="note">放过的原因：'+c.map(e=>L(e[0])+" ×"+e[1]).join("，")+"</p>";o+="</div>";o+='<h2 class="h2">落空的预测，排在一起看</h2>'
;if(n.misses.length||n.surprises.length){
o+='<ul class="preds">'+n.misses.map(e=>'<li class="pred r-'+e.result+'"><div class="pk"><span class="mono">'+W(e.k)+"</span><span>"+w[e.kind]+(e.src==="late"?" · "+b[e.src]:"")+'</span></div><div class="pt">'+L(e.text)+"</div>"+(e.actual?'<div class="pa">实际：'+L(e.actual)+"</div>":"")+'<span class="pen">'+k[e.result]+"</span></li>").join("")+n.surprises.map(e=>'<li class="pred r-half"><div class="pk"><span class="mono">'+W(e.k)+"</span><span>"+L(e.label||"意外回看 · 弱证据")+'</span></div><div class="pt">'+L(e.text)+"</div></li>").join("")+"</ul>"
}else o+='<p class="fine">这周还没有记下落空的预测。</p>';const l=Object.entries(n.emos).sort((e,t)=>t[1]-e[1])
;if(l.length)o+='<h2 class="h2">随手记里的情绪</h2><div class="chips">'+l.map(e=>'<span class="chip">'+L(e[0])+" ×"+e[1]+"</span>").join("")+"</div>"+(n.intN?'<p class="fine" style="margin-top:6px">平均强度 '+(n.intSum/n.intN).toFixed(1)+" / 5</p>":"")
;if(n.evs.length)o+='<h2 class="h2">这周单独复盘的事 · '+n.evs.length+'</h2><div class="stack">'+n.evs.map(ls).join("")+"</div>";if(n.arcs.length){const e=[],t=[],s=[];n.arcs.forEach(n=>{
(n.applied||[]).forEach(s=>{if(s.kind==="new")e.push([n,s]);else if(s.kind==="update")t.push([n,s])});(n.data&&n.data.open_questions||[]).forEach((e,t)=>{
if(!(n.resolvedQ||[]).includes(t))s.push([n,e,t])})});o+='<h2 class="h2">这周的对话存档 · '+n.arcs.length+' 份</h2><div class="card">'
;o+='<div class="lab">新增的假设</div>'+(e.length?'<ul class="qs">'+e.map(([e,t])=>'<li><span class="hno">H'+t.no+"</span><span>"+L(t.text)+' <span class="fine">'+W(e.date)+"</span></span></li>").join("")+"</ul>":'<p class="fine">没有</p>')
;o+='<div class="lab">改写的假设</div>'+(t.length?'<ul class="qs">'+t.map(([e,t])=>'<li><span class="hno">H'+t.no+'</span><span><span class="old">'+L(t.oldText)+"</span><br>"+L(t.text)+' <span class="fine">'+W(e.date)+"</span></span></li>").join("")+"</ul>":'<p class="fine">没有</p>')
;o+='<div class="lab">还没解决的问题</div>'+(s.length?'<ul class="qs">'+s.map(([e,t,n])=>'<li><button type="button" class="qbtn" data-act="qToggle" data-id="'+e.id+'" data-v="'+n+'" aria-pressed="false" aria-label="标为已解决">✓</button><span>'+L(t)+' <span class="fine">'+W(e.date)+"</span></span></li>").join("")+"</ul>":'<p class="fine">这周的存档里没有待解的问题，或者都已经标为解决。</p>')
;o+="</div>"}o+='<h2 class="h2">这周的假设</h2><p class="muted">新增 '+n.newHyps.length+" 条 · 支持 +"+n.sup+' · <span style="color:var(--red)">反例 +'+n.con+"</span> · 改写 "+n.revised.length+" 条</p>"
;if(i>=14&&!r)o+='<p class="warn" style="margin-top:6px">最近两周没有改写过假设。有想法的话，可以再读读原来的记录。</p>';if(n.heavy>=3)o+='<p class="warn" style="margin-top:6px">这周有 '+n.heavy+" 次写完觉得更沉了。累了可以先收起这一页。</p>"
;o+='<h2 class="h2">写下来</h2><div class="card">';o+=$s("dir","同一方向的预测错误","比如：总是高估自己早上的执行力","把上面的落空排在一起：是不是总在高估或低估自己的某一方面？")
;o+='<div class="f"><div class="lab">我说我最在乎的三件事</div>'+Gs("said.0","1")+Gs("said.1","2")+Gs("said.2","3")+"</div>"
;o+='<div class="f"><div class="lab">这周时间实际去的三件事</div>'+Gs("did.0","1")+Gs("did.1","2")+Gs("did.2","3")+'<div class="hint">两边不一致不一定是坏事，也可能说明「说的」那份该改了。</div></div>'
;o+='<div class="f"><div class="lab">被动摇的旧印象</div><div class="pair"><span>以前我以为自己</span>'+Gs("was","")+"<span>这周看到</span>"+Gs("saw","")+"</div></div>";o+='<p class="fine">有新发现的话，也可以到「假设」里补充证据。</p>'
;o+='<div class="row"><button type="button" class="btn" data-act="saveWeek">存下周复盘</button>'+(S.weeks[e]?'<span class="fine">已存过，可以改了再存</span>':"")+"</div></div>";return o}function si(e,t){
if(t&&t.op!=="none"&&t.line)return'<div class="hyp">'+L(t.text||"已保存假设")+'</div><p class="fine">这里保留当时写下的假设。可在「假设」里查看最新内容。</p>';const n=Jt()
;let s=Qs("D.op",[["new","新假设"],["old","给已有的一条记证据"],["none","没看出新东西"]]);if(e.D.op==="new"){
s+='<div class="pair"><span>在</span>'+Gs("D.sit","什么情况下","hyp")+"<span>我可能会</span>"+Gs("D.rea","怎样","hyp")+'</div><div class="warn" id="w-hyp">'+ea((e.D.sit||"")+(e.D.rea||""))+"</div>"
;s+=$s("D.ev","证据","当时看到或听到的事","",1)+rn()}else if(e.D.op==="old"){
if(!n.length)s+='<p class="fine">清单还是空的，先写一条新假设。</p>';else s+='<div class="chips">'+n.map(t=>'<button type="button" class="chip'+(e.D.hid===t.id?" on":"")+'" data-act="pick" data-f="D.hid" data-v="'+t.id+'">'+Gt(t)+" · "+L(ee(t))+"</button>").join("")+'</div><div class="lab">这件事对它来说是</div>'+Qs("D.kind",[["sup","支持"],["con","反例"]])+$s("D.ev","证据","一句话","",1)+rn()
}return s}function ii(){
return'<section class="review-next" aria-labelledby="next-time"><h2 id="next-time">下一次 <small>可选</small></h2>'+$s("nextIf","如果","再遇到什么情况？","",1)+$s("nextThen","我就","想试着做的一件小事","",2)+'<button class="review-remind" type="button" data-act="remind"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="M6 4q0-1 1-1h10q1 0 1 1v17l-6-4-6 4Z"/></svg>下次提醒我<span aria-hidden="true">›</span></button>'+'<p class="fine">先保存复盘，再预览出行清单。确认加入后才会提醒。</p></section>'
}function ri(){return'<details class="review-fold"'+yi("after:"+he.type+":"+he.key,!!he.data.after)+"><summary>写完的感受</summary>"+pa()+"</details>"}function oi(e){if(!e?.evening)return""
;return ye.deleteReview===he.key?'<section class="review-delete"><p>确定删除当天复盘？原文无法恢复。随手记、预测结果、已存假设及检查动作会保留，设计中将无法查看原文。</p><button class="btn red sm" type="button" data-act="deleteDayReview">确认删除</button> <button class="linkbtn" type="button" data-act="cancelDeleteDay">取消</button></section>':'<button class="linkbtn" type="button" data-act="askDeleteDay">删除当天复盘</button>'
}function ci(){const e=he.data,t=B(),n=S.events[he.key],s=!!n;const a=e.capRef&&Yt(e.capRef)
;let i='<header class="review-title"><p>'+L(F(e.date||t))+" · "+K(e.date||t)+(a?"　来自 "+L(J(a.c.at))+" 的随手记":"")+"</p><h1>回到那一刻</h1><p>想起多少就写多少，也可以只记一件事。</p></header>"
;i+='<div class="card"><div class="sec">';if(!s&&!e.capRef){const e=[];for(let n=0;n<=2;n++){const s=z(t,-n),a=S.days[s];if(a)(a.caps||[]).forEach(t=>{if(!Wt(s,t.id))e.push([s,t])})}
e.sort((e,t)=>t[1].at.localeCompare(e[1].at))
;if(e.length)i+='<div class="f"><div class="lab">从随手记里挑一件（可选）</div><div class="chips">'+e.slice(0,6).map(e=>'<button type="button" class="chip" data-act="evCap" data-v="'+e[0]+"|"+e[1].id+'">'+L((e[0]===t?"":W(e[0])+" ")+J(e[1].at)+" "+(e[1].fact||e[1].quote||"").slice(0,16))+"</button>").join("")+"</div></div>"
}const r=(e,t,n,s=false)=>'<details class="review-fold"'+yi("event:"+he.key+":"+e,s)+"><summary"+(e==="hyp"?' id="review-hypothesis"':"")+">"+t+"</summary>"+n+"</details>"
;i+=$s("facts","发生了什么？","写下眼前发生的事。","",3);i+=$s("quote","当时我在想什么？","还记得那句话吗？","",2);i+=$s("fork","我做了什么选择？","也可以写下没有做的事。","",2)
;i+=r("meta","标题和日期",'<div class="f"><label for="f-title">标题</label>'+Gs("title","留空时取经过的第一句")+'</div><div class="f"><label for="f-date">发生在哪天</label><input type="date" id="f-date" data-f="date" value="'+L(e.date)+'" max="'+t+'"></div>')
;i+=r("feel","当时的感受与在意的事",'<div class="f"><div class="lab">当时的情绪</div>'+Xs("emos",x,true)+'<div class="lab">强度（可选）</div>'+Qs("inten",[[1,"1"],[2,"2"],[3,"3"],[4,"4"],[5,"5"]])+"</div>"+'<div class="f"><div class="lab">身体的感觉</div>'+Xs("body",I,true)+"</div>"+$s("care","有什么是我在乎的？")+$s("friend","如果朋友也遇到这件事，我会怎样看待他？"))
;i+=r("expect","当初的预期与其他选择",$s("expect","事前我以为会怎样？")+$s("gap","实际和预期有何不同？")+$s("alt","当时还有什么别的做法？")+$s("why","没选它的原因是什么？"))
;i+=r("hyp","我可能有怎样的行为规律？",si(e,n?.Dres),!!(e.D.sit||e.D.rea||e.D.hid||n?.Dres?.hid));i+=ii()+ri()
;i+='<div class="row"><button type="button" class="btn" data-act="saveEvent">存下</button>'+(s?e._del?'<span class="warn">删掉后无法恢复。设计将不再显示原文，已存假设和检查动作会保留。</span><button type="button" class="btn sm red" data-act="delEvent">确定删除</button><button type="button" class="btn ghost sm" data-act="delEventNo">算了</button>':'<button type="button" class="btn ghost" data-act="delEventAsk">删掉这次复盘</button>':"")+"</div></div></div>"
;return i}function li(e){const t=nn(e.ev),n={new:"新增",update:"改写",evidence:"加证据"}[e.kind]
;return'<div class="pv-row"><span class="hno">H'+e.no+'</span><div class="pv-b"><div><b>'+n+"</b>"+(e.note?' <span class="fine">'+L(e.note)+"</span>":"")+"</div>"+(e.kind==="update"?'<div class="old">'+L(e.oldText)+"</div>":"")+"<div>"+L(e.text)+"</div>"+'<div class="fine">支持 +'+t.sup+(t.sup?"（强 "+(t.sup-t.supW)+" · 弱 "+t.supW+"）":"")+" · 反例 +"+t.con+(t.con?"（强 "+(t.con-t.conW)+" · 弱 "+t.conW+"）":"")+"</div></div></div>"
}function di(){const e=he.data;let t=ta("导入对话复盘","把 Claude 在对话最后给的那段存档整段粘贴进来。前后带着别的文字、或者包在 ``` 里都没关系。写入之前会先给你看预览。","");if(!e.a){
t+='<div class="card"><div class="f"><label for="f-text">粘贴存档</label><textarea id="f-text" data-f="text" rows="9" class="mono-in" placeholder="{ &quot;format&quot;: &quot;review-archive/v1&quot;, … }">'+L(e.text||"")+"</textarea></div>"
;if(e.err&&e.err.length)t+='<div class="errbox"><b>没法导入，什么都没写入。</b>'+e.err.slice(0,8).map(e=>"<p>"+L(e)+"</p>").join("")+(e.err.length>8?"<p>还有 "+(e.err.length-8)+" 处类似问题。</p>":"")+"</div>"
;t+='<div class="row"><button type="button" class="btn" data-act="impParse">检查并预览</button></div></div>'
;t+='<p class="fine" style="margin-top:12px">还没有存档？在「今天」或「记录」页点「复制给 Claude」，复盘结束时 Claude 会按格式给出这段 JSON。</p>';return t}const n=e.a,s=B(),a=Kt(n.date),i=e.mode&&e.mode!=="add"?S.archives[e.mode]:null
;const r=qn(n,i),o=n.summary||{},c=n.deep_dive||{};const l=n.date===s?"（今天）":n.date===z(s,-1)?"（昨天）":"";t+='<div class="card pv">'
;t+='<div class="stage">归到哪一天</div><p style="margin:0"><b>'+n.date.slice(0,4)+"年"+F(n.date)+" "+K(n.date)+"</b>"+l+(n.time?' · <span class="mono">'+L(n.time)+"</span>":"")+"</p>";if(a.length){
t+='<div class="lab">这一天已经有 '+a.length+' 份对话存档，这份怎么放？</div><div class="chips">'+a.map(t=>'<button type="button" class="chip'+(e.mode===t.id?" on":"")+'" data-act="impMode" data-v="'+t.id+'">覆盖「'+L(ne(t.data&&t.data.summary&&t.data.summary.headline||"",14))+"」</button>").join("")+'<button type="button" class="chip'+(e.mode==="add"?" on":"")+'" data-act="impMode" data-v="add">另存一条</button></div>'
;t+=e.mode?i?'<p class="fine">覆盖：删掉旧存档，撤回它加的证据、新建的假设和改写，再写入这份。</p>':'<p class="fine">另存一条：两份都保留。同样的证据存两次，也会算两次。</p>':'<p class="warn" style="margin:0">先选「覆盖」还是「另存一条」。</p>'}
t+='<div class="stage">一句话总结</div><p style="margin:0">'+L(o.headline)+"</p>";t+='<div class="stage">假设清单会怎么变</div>';if(!r.items.length&&!r.errors.length)t+='<p class="fine">这份存档没有动假设清单。</p>'
;t+=r.items.map(li).join("");if(r.notes.length)t+='<ul class="arc-pts">'+r.notes.map(e=>"<li>"+L(e)+"</li>").join("")+"</ul>"
;if(r.errors.length)t+='<div class="errbox"><b>没法导入，什么都没写入。</b>'+r.errors.map(e=>"<p>"+L(e)+"</p>").join("")+"</div>"
;const d=["预测对照 "+(n.predictions||[]).length+" 条","深挖经过 "+(c.timeline||[]).length+" 步"+((c.gaps||[]).length?"，记不清 "+c.gaps.length+" 处":"")];if(n.if_then)d.push("一条「如果……我就……」")
;d.push("待解问题 "+(n.open_questions||[]).length+" 个");d.push("Claude 的看法 "+(n.claude_view||[]).length+" 条，不计入证据");d.push(/^https?:\/\//i.test(n.chat_link||"")?"有原对话链接":"没有原对话链接")
;t+='<div class="stage">其他内容</div><ul class="arc-pts">'+d.map(e=>"<li>"+L(e)+"</li>").join("")+"</ul>";const u=String(n.tomorrow_prediction||"").trim()
;if(u)t+='<div class="f"><div class="lab">明天的预测：'+L(u)+'</div><div class="chips"><button type="button" class="chip'+(e.tmr?" on":"")+'" data-act="impTmr" aria-pressed="'+!!e.tmr+'">'+(e.tmr?"✓ ":"")+"同时加到 "+F(z(n.date,1))+" 的预测里</button></div></div>"
;const p=r.errors.length||a.length&&!e.mode
;t+='<div class="row"><button type="button" class="btn" data-act="impCommit"'+(p?" disabled":"")+'>确认写入</button><button type="button" class="btn ghost" data-act="impBack">重新粘贴</button></div></div>'
;return t}function ui(){const e=Object.values(S.hyps),t=ye.hypFilter||"test",n=e=>e.status==="solid"?"solid":"test"
;let s='<div class="hyp-heading"><h1 class="h">自我假设清单</h1><button type="button" class="btn ghost sm" data-act="hypNew">＋ 手动加一条</button></div><p class="hyp-intro">每条都带着证据，是你对自己的当前理解。</p><div class="seg hyp-filter" role="group" aria-label="筛选假设">'+[["test","待验证 "+e.filter(e=>n(e)==="test").length],["solid","较可信 "+e.filter(e=>n(e)==="solid").length],["all","全部"]].map(([e,n])=>'<button type="button" class="'+(t===e?"on":"")+'" data-act="hypFilter" data-v="'+e+'" aria-pressed="'+(t===e)+'">'+n+"</button>").join("")+"</div>"
;if(ye.hypNew)s+='<div class="card hyp-new"><div class="pair"><span>在</span><input type="text" id="hn-sit" value="'+L(ye.hypNew.sit)+'" placeholder="什么情况下"><span>我可能会</span><input type="text" id="hn-rea" value="'+L(ye.hypNew.rea)+'" placeholder="怎样"></div><input type="text" id="hn-ev" value="'+L(ye.hypNew.ev)+'" placeholder="证据（一句话，可选）"><div class="row"><button type="button" class="btn sm" data-act="hypNewSave">加进清单</button><button type="button" class="btn ghost sm" data-act="hypNewCancel">算了</button></div></div>'
;const a=e.filter(e=>t==="all"||n(e)===t).sort((e,t)=>(e.no||0)-(t.no||0))
;if(a.length)s+='<div class="stack hyp-list">'+a.map(pi).join("")+"</div>";else s+='<p class="fine">'+(e.length?"这里还没有"+(t==="solid"?"较可信":"待验证")+"的假设。":"还没有假设。从一件具体的事开始，慢慢积累证据。")+"</p>"
;if(ye.designBack)s='<a class="linkbtn" href="'+L(ye.designBack)+'">‹ 返回设计</a>'+s
;if(!e.length)s+='<div class="hyp example"><div class="hmeta"><span class="st test">示例</span></div><div class="hs"><span class="pre">在</span>计划被临时打乱后<span class="pre">时，</span><br><span class="pre">我可能会</span>放弃当天剩下的全部计划</div><p class="fine">复盘里留下的假设，也会出现在这里。</p></div>'
;return s}function pi(e){
const t=Pt(e,"sup"),n=Pt(e,"con"),s=nn(e.ev),a=ye.hypOpen&&ye.hypOpen.id===e.id?ye.hypOpen.act:null,i=e.status==="solid"?"solid":"test",r=e.history||[],o=(e.ev||[]).slice().sort((e,t)=>String(e.date||"").localeCompare(String(t.date||""))),c=o.slice(-2).reverse()
;let l='<article class="hyp '+i+'" data-hyp-id="'+L(e.id)+'"><div class="hmeta"><span class="hno">'+Gt(e)+'</span><span class="st '+i+'">'+(i==="solid"?"较可信":"待验证")+"</span><span>首次 "+F(e.created)+"</span></div>"+Rn(e)+Md(e)+Su("hyp",e)
;l+='<div class="hmeta evidence-counts"><span class="tally">支持 '+Mn(t)+'</span><span aria-hidden="true">｜</span><span class="tally con">反例 '+Mn(n)+"</span>"+(s.supW+s.conW?"<span>其中弱证据 "+(s.supW+s.conW)+"</span>":"")+"</div>"
;if(a&&ye.hypOpen.editVersion&&ye.hypOpen.editVersion!==hn(e))l+='<p class="warn">这份草稿来自更早的版本，请先复制输入，取消草稿后重新核对。</p>';if(a==="evs")l+=pn(e);else if(c.length){
l+='<ul class="evs recent-evidence">'+c.map(an).join("")+"</ul>"
;if(o.length>2)l+='<details class="all-evidence"'+yi("hyp:"+e.id+":evidence")+"><summary>全部 "+o.length+' 条证据 ›</summary><ul class="evs">'+o.slice().reverse().map(an).join("")+"</ul></details>"}
if(n>0)l+='<p class="suggest r">有反例了，先缩小条件</p>';else if(i==="test"&&t>=3)l+='<p class="suggest">可以升为较可信</p>'
;l+='<div class="row hyp-primary"><button type="button" class="btn ghost sm" data-act="hypAct" data-id="'+L(e.id)+'" data-v="sup">＋ 支持</button><button type="button" class="btn ghost sm" data-act="hypAct" data-id="'+L(e.id)+'" data-v="con">＋ 反例</button><button type="button" class="icon-button" data-act="hypMenu" data-id="'+L(e.id)+'" aria-label="'+Gt(e)+' 更多操作">⋯</button></div>'
;l+=Ks("hyp",e.id);if(r.length)l+='<details class="hist"'+yi("hyp:"+e.id+":history")+"><summary>改写过 "+r.length+" 次，看旧版本</summary><ol>"+r.slice().reverse().map(e=>{const t=nn(e.ev)
;return'<li><span class="old">'+L(e.text)+'</span><br><span class="fine">'+(e.from?F(e.from):"")+" – "+F(e.to)+" · 支持 "+t.sup+" · 反例 "+t.con+"</span>"+(e.ev||[]).filter(e=>typeof e.src==="string"&&e.src.startsWith("chat:")).map(e=>"<div>"+L(sn(e))+Su("ev",e)+"</div>").join("")+"</li>"
}).join("")+"</ol></details>";if(a==="sup"||a==="con"){const t=ye.hypOpen&&ye.hypOpen.str||"strong"
;l+='<div class="inline"><input type="text" id="hx-note" value="'+L(ye.hypOpen.note)+'" placeholder="'+(a==="sup"?"支持它的事实":"和它对不上的事实")+'（一句话）"><div class="seg">'+[["strong","强 · 当时记下或预测过"],["weak","弱 · 事后回想"]].map(e=>'<button type="button" class="'+(t===e[0]?"on":"")+'" data-act="hypStr" data-v="'+e[0]+'" aria-pressed="'+(t===e[0])+'">'+e[1]+"</button>").join("")+'</div><div class="row"><button type="button" class="btn sm'+(a==="con"?" red":"")+'" data-act="hypEv" data-id="'+e.id+'" data-v="'+a+'">记下'+(a==="con"?"反例":"支持")+'</button><button type="button" class="btn ghost sm" data-act="hypClose">算了</button></div></div>'
}
if(a==="rev")l+='<div class="inline"><div class="lab">改写后的版本（编号不变，旧版存进历史）</div><textarea id="hx-text" rows="3">'+L(ye.hypOpen.text??ee(e))+'</textarea><p class="fine">比如「计划被打乱后会放弃」遇到反例，可能改成「计划被打乱、而且当时已经很累时，会放弃」。条件越精确，你就越了解自己。改写后支持数和反例数从零算起。</p><div class="row"><button type="button" class="btn sm" data-act="hypRevise" data-id="'+e.id+'">改写</button><button type="button" class="btn ghost sm" data-act="hypClose">算了</button></div></div>'
;if(a==="del")l+='<div class="inline"><p class="muted">删掉后找不回来。确定删除这条？</p><div class="row"><button type="button" class="btn sm red" data-act="hypDel" data-id="'+e.id+'">删除</button><button type="button" class="btn ghost sm" data-act="hypClose">算了</button></div></div>'
;return l+"</article>"}function fi(){
return'<section class="card" id="settings-data"><h2 class="stage">我的记录</h2>'+ht()+'<p class="fine">新旧文件都可以在「我的记录」检查并另存恢复。保存某一天的 Word，可到「回顾」点选日期后打开「⋯」。</p>'+'<details><summary>旧版数据交换与文字复制</summary><p class="fine">旧版 JSON 含未加密的私人内容，不含草稿和删除状态。完整恢复请使用加密备份。</p>'+'<div class="row"><button type="button" class="btn ghost" data-act="export">导出明文 JSON</button><a class="btn ghost" href="#records">导入文件</a>'+'<button type="button" class="btn ghost" data-act="copyAll">复制全部为文字</button></div></details></section>'
}function mi(e,t){const n=S.days[e]||$(e),s=n.evening;let a="";if(t==="archives")a=Kt(e).map(Bn).join("")
;if(t==="pred"&&(n.preds||[]).length)a=ns(n.preds)+'<ul class="preds">'+n.preds.map(t=>Nn(t,e,false)).join("")+"</ul>";if(t==="capture"){
const t=(n.caps||[]).slice().sort((e,t)=>t.at.localeCompare(e.at));a=t.slice(0,3).map(t=>Ln(t,e)).join("")
;if(t.length>3)a+=ma("more-capture-older","展开全部（共 "+t.length+" 条）","收起（仅显示最近 3 条）",t.slice(3).map(t=>Ln(t,e)).join(""))}if(t==="review"&&s){const t=s.raw||{};const n=[];if(s.mode==="std"){
const A=t.A||{};const e=[A.b0,A.b1,A.b2].filter(Boolean).join(" / ");if(e)n.push(["三块时间",e]);if(A.self)n.push(["主动做的",A.self]);if(t.surprise)n.push(["意外",t.surprise]);const s=t.C||{}
;if(s.fact)n.push(["那一刻",s.fact]);if(s.quote)n.push(["原话",s.quote]);if(s.care)n.push(["在乎的",s.care]);if(s.third)n.push(["第三人称",s.third]);const a=t.E||{};if(a.watch)n.push(["明天留意",a.watch])}else{
if(t.q1)n.push(["不一样的",t.q1]);if(t.q2)n.push(["在乎的",t.q2])}if(t.nextIf||t.nextThen)n.push(["下次","如果"+(t.nextIf||"…")+"，我就"+(t.nextThen||"…")])
;a='<section class="card">'+(n.length?'<dl class="kv">'+n.map(e=>"<dt>"+e[0]+"</dt><dd>"+L(e[1])+"</dd>").join("")+"</dl>":'<p class="muted">这一天的复盘已经收好。</p>')
;if(s.D&&s.D.line)a+='<div class="hyp">'+L(s.D.text||"已保存假设")+"</div>";a+=Ks("day",s.sourceId||e)+"</section>"}if(t==="events")a=Ft(e).map(ls).join("")
;if(!a)a='<section class="card"><p class="muted">'+(t==="review"&&n.skip?"这一天，你选择了放过自己。":"这一天还没有"+Vn[t]+"记录。")+"</p></section>";return'<div class="more-content">'+a+"</div>"}function hi(e,t){
ye.disclosureSeen.add(e);if(t)ye.open.add(e);else ye.open.delete(e)}function yi(e,t=false){if(!ye.disclosureSeen.has(e))hi(e,t);return' data-ui-open="'+L(e)+'"'+(ye.open.has(e)?" open":"")}
const gi=["id","data-act","data-key","data-id","data-f","data-v","data-mode","data-type","aria-controls","href"];function vi(e){if(!e||!e.getAttribute)return null
;if(e.tagName==="SUMMARY"&&e.parentElement.dataset.uiOpen)return{tag:"SUMMARY",disclosure:e.parentElement.dataset.uiOpen};const t=gi.filter(t=>e.hasAttribute(t)).map(t=>[t,e.getAttribute(t)])
;return t.length?{tag:e.tagName,attrs:t}:null}function wi(e,t){if(!t)return null
;const n=Array.from(e.querySelectorAll(t.tag)).filter(e=>t.disclosure?e.parentElement.dataset.uiOpen===t.disclosure:t.attrs.every(([t,n])=>e.getAttribute(t)===n))
;const s=n.filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility!=="hidden");return n.length===1?n[0]:s.length===1?s[0]:null}let bi=null;function ki(e){
e.querySelectorAll("details[data-ui-open]").forEach(e=>hi(e.dataset.uiOpen,e.open));const t=e.contains(document.activeElement)?document.activeElement:null;return{focus:vi(t),start:t&&t.selectionStart,
end:t&&t.selectionEnd,direction:t&&t.selectionDirection,x:window.scrollX,y:window.scrollY,
inputs:Array.from(e.querySelectorAll("input:not([data-f]),textarea:not([data-f]),select:not([data-f])")).filter(e=>e.type!=="file"&&e.type!=="password").map(e=>({identity:vi(e),value:e.value,
checked:e.checked}))}}function render(t=false){if(i&&o.signal.aborted)return;if(!de&&e){N("#view").innerHTML='<p class="muted" role="status">'+(Oe.notice||"正在打开记录本…")+"</p>";return}
if((ai.request&&fe==="ai"||chat.request&&fe==="chat")&&!t)return;ai.texts.clear();const n=N("#view"),s=ki(n),a=n.scrollTop;_t();const r=["week","memo"].includes(fe)?"more":fe
;document.querySelectorAll(".tabs a").forEach(e=>{const t=e.dataset.r===r;e.classList.toggle("on",t);if(t)e.setAttribute("aria-current","page");else e.removeAttribute("aria-current")})
;if(!he&&fe==="capture")he={type:"capture",key:"new",data:ge["capture:new"]?Y(ge["capture:new"]):{fact:"",emos:[],inten:0,quote:"",body:[],did:"",wanted:"",care:"",tags:[],more:false},dirty:false}
;if(!he&&fe==="week"){const e=ye.weekKey||U(B());const t=S.weeks[e];he={type:"week",key:e,data:ge["week:"+e]?Y(ge["week:"+e]):t?Y(t):{dir:"",said:["","",""],did:["","",""],was:"",saw:""},dirty:false}}
let c;if(he){c={morning:da,evening:ua,min:fa,capture:Ka,week:ni,event:ci,import:di}[he.type]()}else{const e={home:np,records:vt.view,design:()=>Zu.view(),plan:Qu.view,tl:uo,memo:Lo,pred:Un,review:Kn,
hyps:ui,more:Qn,settings:Js,ai:nd,chat:ru};c=(e[fe]||Un)()}const l={route:fe,type:he?he.type:"",form:he,date:fe==="more"?Yn().day||ye.moreDay||ye.moreMonth:me}
;const d=bi&&bi.route===l.route&&bi.type===l.type;document.dispatchEvent(new CustomEvent("stream20:before-render",{detail:{view:n,route:fe,samePage:d}}));n.dataset.view=he?he.type:fe
;n.dataset.writing=String(!!he&&!(he.type==="capture"&&he.key==="new"));La();n.innerHTML=c
;if(!he&&fe==="home"&&S.meta.pendingTimer)n.insertAdjacentHTML("afterbegin",'<a class="timer-resume" href="#records">上次计时待确认，点此核对时间 ›</a>');if(he&&["event","week","min","evening"].includes(he.type)){
n.scrollTop=d&&bi.form===he?a:0}Ns();ia();sd();Vl();ou();Tu();document.body.classList.toggle("memo-writing",!!N("#memo-text"));Ro();if(fe!=="home"&&fe!=="plan")vo();Va()
;const u=N("#review-excerpt"),p=N(".excerpt-toggle");if(u&&p&&!u.classList.contains("expanded"))p.hidden=u.scrollHeight<=u.clientHeight+1;if(d){
if(fe!=="plan"&&fe!=="home"&&fe!=="design"&&fe!=="hyps"&&bi.form===he&&bi.date===l.date)s.inputs.forEach(e=>{const t=wi(n,e.identity)
;if(t&&t.id!=="pack-place"&&t.id!=="copyArea"&&!t.id.startsWith("vault-")&&!t.id.startsWith("ac-")&&t.type!=="password"&&t.type!=="file"&&!t.id.startsWith("ai-")&&!t.id.startsWith("chat-")&&!t.id.startsWith("memo-")&&!t.hasAttribute("data-chat-hyps")){
t.value=e.value;if(typeof e.checked==="boolean")t.checked=e.checked}});const e=wi(n,s.focus);if(e&&!e.disabled&&e.getClientRects().length){e.focus({preventScroll:true})
;if(typeof s.start==="number"&&e.setSelectionRange)e.setSelectionRange(s.start,s.end,s.direction||"none")}window.scrollTo(s.x,s.y);if(bi.date!==l.date&&l.date){const e=N("#view-status")
;e.textContent=l.date.length===10?"已切换到 "+F(l.date)+" "+K(l.date):"已切换到 "+l.date}}bi=l;document.dispatchEvent(new CustomEvent("stream20:render",{detail:{view:n,route:fe,samePage:d}}))
;if(!d&&!N("#week-shell").hidden)Ma(U(me));if(!d&&!N("#more-shell").hidden)N("#month-scroller").scrollLeft=N("#month-scroller").clientWidth
;const f=s.focus&&s.focus.attrs&&s.focus.attrs.some(([e,t])=>e==="id"&&t==="copyArea");const m=N("#copyArea");if(m&&(!d||!f)){m.focus();m.select()}}function xi(e){const t=Ft(e)
;if(!S.days[e]&&!t.length)return"";const n=S.days[e]||$(e);const s=["【复盘日 "+e+" "+K(e)+"】"];if(n.preds&&n.preds.length){s.push("预测：")
;n.preds.forEach((e,t)=>s.push(t+1+". ["+w[e.kind]+"｜"+b[e.src]+" "+J(e.at)+"] "+e.text+(e.result?" → "+k[e.result]:"")+(e.actual?"；实际："+e.actual:"")))}else s.push("预测：今天没写。")
;if(n.caps&&n.caps.length){s.push("随手记：")
;n.caps.slice().sort((e,t)=>e.at.localeCompare(t.at)).forEach(e=>s.push("- "+J(e.at)+" ["+((e.emos||[]).join("/")||"未标情绪")+(e.inten?" "+e.inten+"/5":"")+"] "+(e.fact||"")+(e.quote?"；原话：「"+e.quote+"」":"")+(e.body&&e.body.length?"；身体："+e.body.join("、"):"")+(e.did?"；做了："+e.did:"")+(e.wanted?"；想做没做："+e.wanted:"")+(e.care?"；碰到在乎的："+e.care:"")+(e.tags&&e.tags.length?"；标记："+e.tags.join("、"):"")))
}const a=n.evening;if(a&&a.raw){const e=a.raw;if(a.mode==="std"){const A=e.A||{};const t=[A.b0,A.b1,A.b2].filter(Boolean);if(t.length)s.push("时间最多的三块："+t.join(" / "));if(A.self)s.push("主动做的事："+A.self)
;if(e.surprise)s.push("意外回看："+e.surprise);const n=e.C||{}
;if(n.fact||n.quote)s.push("已写的深挖："+[n.fact,n.quote&&"原话「"+n.quote+"」",n.body&&"身体："+n.body,n.did,n.care&&"在乎："+n.care].filter(Boolean).join("；"))}else{if(e.q1)s.push("不一样的一刻："+e.q1)
;if(e.q2)s.push("在乎的："+e.q2)}if(e.nextIf||e.nextThen)s.push("下次：如果"+(e.nextIf||"…")+"，我就"+(e.nextThen||"…"));if(a.D&&a.D.text)s.push("今天的假设："+a.D.text)}t.forEach(e=>s.push(Ui(e)));return s.join("\n")}
function Si(){const e=Jt().slice().sort((e,t)=>(e.no||0)-(t.no||0));const t="当前假设清单（编号固定。改写或加证据用原编号；新增的假设用下一个编号 H"+Zt()+"，再新增就依次往后排）：";if(!e.length)return t+"\n还是空的。";return t+"\n"+e.map(e=>{
const t=nn(e.ev)
;return"- "+Gt(e)+" ["+(e.status==="solid"?"较可信":"待验证")+"｜支持 "+t.sup+(t.supW?"（弱 "+t.supW+"）":"")+"｜反例 "+t.con+(t.conW?"（弱 "+t.conW+"）":"")+((e.history||[]).length?"｜改写过 "+e.history.length+" 次":"")+"] "+ee(e)
}).join("\n")}const Ii="请按 B、C、D 的顺序问我：先对照预测，再挑一个时刻深挖，最后写成一条假设。只问事实，不安慰，不给建议，每次只问一个问题。我开始解释原因或评价自己时，把我拉回「当时发生了什么」。最后帮我把发现写成「在___时，我可能会___」，并指出它和清单里哪一条有关，是支持还是反例。"
;const Ei=`review-archive/v1 格式说明（字段名照抄，值换成这次复盘的内容）：\n{\n  "format": "review-archive/v1",\n  "date": "复盘的是哪一天，YYYY-MM-DD",\n  "time": "对话起止时间，比如 19:11-19:37，不知道就留空",\n  "chat_link": "这次对话的链接，没有就留空字符串",\n  "summary": {\n    "headline": "一句话总结",\n    "points": ["要点 1", "要点 2"]\n  },\n  "predictions": [\n    {"text": "预测原文", "actual": "实际情况", "result": "中 / 没中 / 暂时中"}\n  ],\n  "deep_dive": {\n    "note_time": "深挖的那一刻，比如 18:02",\n    "moment": "那一刻是什么事",\n    "timeline": ["按时间顺序的事实，一条一句"],\n    "gaps": ["记不清或缺失的地方"]\n  },\n  "hypotheses": [\n    {\n      "op": "new（新增）/ update（改写已有的一条）/ evidence（只给已有的一条加证据）",\n      "id": "H 编号。update 和 evidence 用清单里的原编号；new 用清单给出的下一个编号",\n      "text": "在___时，我可能会___（new 和 update 必填；evidence 可以不写）",\n      "support": [{"date": "YYYY-MM-DD，不确定就留空", "text": "支持它的事实", "strength": "强 或 弱（事后回忆的算弱）"}],\n      "counter": [{"date": "", "text": "和它对不上的事实", "strength": "强 或 弱"}],\n      "drafts": ["考虑过但没采用的其他说法"]\n    }\n  ],\n  "if_then": "如果___，我就___",\n  "tomorrow_prediction": "给明天的一条能判对错的预测",\n  "open_questions": ["还没解决的问题"],\n  "claude_view": ["你自己的推测和看法"]\n}\n规则：\n- support 和 counter 只放我亲口说过的事实，不放你的推测。你的推测和看法写进 claude_view，这部分永远不会计入证据。\n- 某个字段没有内容，就给空字符串 "" 或空列表 []，不要删掉字段。\n- 整段必须是合法 JSON：用英文双引号，最后一项后面不加逗号。`
;const Oi="复盘结束时，按 review-archive/v1 格式输出一段 JSON 存档，放在代码块里。\n\n"+Ei;function Di(e){const t=()=>re("已复制，粘贴给 Claude 就行");const n=()=>{ye.copy=e;render();window.scrollTo(0,0)};try{
const s=navigator.clipboard&&navigator.clipboard.writeText(e);if(s)s.then(t,n);else n()}catch(e){n()}}
const ji=e=>String(e==null?"":e).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");function Ai(e,t){t=t||{}
;const n=(t.b?"<w:b/>":"")+(t.color?'<w:color w:val="'+t.color+'"/>':"")
;return String(e==null?"":e).split("\n").map((e,t)=>"<w:r>"+(n?"<w:rPr>"+n+"</w:rPr>":"")+(t?"<w:br/>":"")+'<w:t xml:space="preserve">'+ji(e)+"</w:t></w:r>").join("")}
const qi=(e,t)=>"<w:p>"+(t?'<w:pPr><w:pStyle w:val="'+t+'"/></w:pPr>':"")+e+"</w:p>";const Ci=e=>qi(Ai(e),"Heading1"),Mi=e=>qi(Ai(e),"Heading2"),Ti=(e,t)=>qi(Ai(e),t)
;const _i=(e,t)=>t&&String(t).trim()?qi(Ai(e+"：",{b:true,color:"4D596B"})+Ai(String(t).trim())):"";function Ni(e,t){if(!t)return"";const n=S.days[e]||$(e);if(t.startsWith("pred:")){
const e=n.preds.find(e=>e.id===t.slice(5));return e?"落空的预测："+e.text:""}if(t.startsWith("cap:")){const e=n.caps.find(e=>e.id===t.slice(4));return e?"随手记 "+J(e.at)+" "+(e.fact||e.quote||""):""}
return t.startsWith("m:")?t.slice(2):""}function Li(e){const t=S.days[e]||$(e),n=t.evening,s=[];s.push(Ti("自我观察本","Small"));s.push(Ti(e.slice(0,4)+"年"+F(e)+" "+K(e),"Title"))
;s.push(Ti(n?n.mode==="std"?"晚上复盘：标准版":n.late?"第二天补记（轻量版）":"晚上复盘：轻量版":t.skip?"这一天放过了，原因："+t.skip.reason:"这一天还没有复盘","Small"));Kt(e).forEach(e=>{s.push.apply(s,Hi(e))});s.push(Ci("当天的预测"))
;if(t.preds?.length)s.push(Ti(is(t.preds),"Small"));if(t.preds?.length)t.preds.forEach((e,t)=>{s.push(qi(Ai(t+1+". ",{b:true})+Ai(e.text)+(e.result?Ai("　"+k[e.result],{b:true,
color:e.result==="hit"?"2C7150":"B5362B"}):"")));s.push(Ti(w[e.kind]+" · "+b[e.src]+" "+J(e.at)+(e.actual?" · 实际："+e.actual:""),"Small"))});else s.push(Ti("这一天没写预测。","Small"));s.push(Ci("随手记"))
;const a=(t.caps||[]).slice().sort((e,t)=>e.at.localeCompare(t.at));if(a.length)a.forEach(e=>{s.push(Mi(J(e.at)+(e.emos&&e.emos.length?"　"+e.emos.join(" · "):"")+(e.inten?"　强度 "+e.inten+"/5":"")))
;if(e.quote)s.push(Ti("「"+e.quote+"」","Quote"));s.push(_i("发生",e.fact),_i("身体",(e.body||[]).join("、")),_i("我做了",e.did),_i("想做没做",e.wanted),_i("碰到了我在乎的",e.care),_i("标记",(e.tags||[]).join("、")))
});else s.push(Ti("这一天没有随手记。","Small"));if(n&&n.raw){const t=n.raw;s.push(Ci(n.mode==="std"?"晚上复盘":"轻量版三句"));if(n.mode==="std"){const a=t.A||{},i=t.C||{},r=t.E||{}
;s.push(Mi("A 事实"),_i("时间最多的三块",[a.b0,a.b1,a.b2].filter(Boolean).join(" / ")),_i("没人要求、自己主动做的事",a.self));if(t.surprise)s.push(Mi("B 意外回看"),Ti(t.surprise))
;if(i.fact||i.quote||i.body||i.did||i.care||i.third){
s.push(Mi("C 深挖一个时刻"),_i("选的时刻",Ni(e,i.src)),_i("那一刻",i.fact),_i("脑子里的原话",i.quote),_i("身体的感觉",i.body),_i("做了什么，想做没做的",i.did),_i("碰到了我在乎的",i.care),_i("第三人称",i.third))}
if(n.D&&n.D.text)s.push(Mi("D 写成一条假设"),Ti(n.D.text));if(r.watch||r.tmr)s.push(Mi("E 明天"),_i("留意",r.watch),_i("给明天出的题",r.tmr))}else{s.push(_i("哪一刻的我，和以为的自己不一样",t.q1),_i("那一刻在乎的",t.q2))
;if(n.D&&n.D.text)s.push(_i("假设",n.D.text))}if(t.nextIf||t.nextThen)s.push(_i("下次","如果"+(t.nextIf||"…")+"，我就"+(t.nextThen||"…")));s.push(_i("写完的感觉",{light:"轻一点",same:"差不多",heavy:"更沉了"}[n.after]))}
const i=Ft(e);if(i.length){s.push(Ci("单件复盘"));i.forEach(e=>{s.push.apply(s,Pi(e,true))})}s.push(Ci("当前的自我假设清单"));const r=Jt();if(r.length)r.slice().sort((e,t)=>(e.no||0)-(t.no||0)).forEach(e=>{
s.push(Ti(Gt(e)+"　"+ee(e)),Ti((e.status==="solid"?"较可信":"待验证")+" · 支持 "+Pt(e,"sup")+" 次 · 反例 "+Pt(e,"con")+" 次","Small"))});else s.push(Ti("清单还是空的。","Small"))
;s.push(Ti("导出于 "+H(new Date)+" "+J((new Date).toISOString()),"Small"))
;return'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+s.filter(Boolean).join("")+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1304" w:bottom="1440" w:left="1304" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>'
}const Ri={light:"轻一点",same:"差不多",heavy:"更沉了"};function Hi(e){const t=e.data||{},n=t.summary||{},s=t.deep_dive||{},a=[],i=e.resolvedQ||[];const r={new:"新增",update:"改写",evidence:"加证据"}
;a.push(Ci("对话复盘"+(t.time?"　"+t.time:"")));a.push(qi(Ai(n.headline||"",{b:true})));(n.points||[]).forEach(e=>a.push(Ti("· "+e)));if((e.applied||[]).length){a.push(Mi("假设变化"));e.applied.forEach(e=>{
a.push(qi(Ai("H"+e.no+" "+(r[e.kind]||"")+"　",{b:true,color:"23477A"})+Ai(e.text)));if(e.kind==="update")a.push(Ti("原来："+e.oldText,"Small"))
;(e.ev||[]).forEach(e=>a.push(Ti((e.kind==="con"?"反例":"支持")+"（"+(e.str==="weak"?"弱":"强")+"）"+(e.date?" "+e.date:"")+"："+e.note,"Small")))})}const o=t.predictions||[];if(o.length){
a.push(Mi("预测对照"),Ti(rs(o),"Small"));o.forEach((e,t)=>{const n=Cn(e.result);a.push(qi(Ai(t+1+". ",{b:true})+Ai(e.text)+(e.result?Ai("　"+e.result,{b:true,
color:n==="hit"?"2C7150":n==="miss"?"B5362B":"4D596B"}):"")),e.actual?Ti("实际："+e.actual,"Small"):"")})}const c=s.timeline||[],l=s.gaps||[];if(s.moment||c.length||l.length){a.push(Mi("深挖经过"))
;if(s.moment||s.note_time)a.push(_i(s.note_time||"那一刻",s.moment||""));c.forEach((e,t)=>a.push(Ti(t+1+". "+e)));if(l.length){a.push(Ti("记不清的地方：","Small"));l.forEach(e=>a.push(Ti("· "+e,"Small")))}}
const d=t.open_questions||[];if(t.if_then||t.tomorrow_prediction||d.length){a.push(Mi("接下来"),_i("如果……我就……",t.if_then),_i("明天的预测",t.tomorrow_prediction));if(d.length){a.push(Ti("待解问题：","Small"))
;d.forEach((e,t)=>a.push(Ti("· "+e+(i.includes(t)?"（已解决）":""))))}}const u=t.claude_view||[];if(u.length){a.push(Mi("Claude 的看法（不计入证据）"));u.forEach(e=>a.push(Ti("· "+e,"Small")))}
if(/^https?:\/\//i.test(t.chat_link||""))a.push(_i("原对话",t.chat_link));return a}function Pi(e,t){const n=[],s=(e,s)=>{const a=s.filter(Boolean);if(!a.length)return;if(!t)n.push(Mi(e))
;n.push.apply(n,a)};if(t)n.push(Mi(e.title||"单件复盘"));const a=(e.emos||[]).join("、")+(e.inten?"，强度 "+e.inten+"/5":"")
;s("慢放",[_i("经过",e.facts),e.quote?Ti("「"+e.quote+"」","Quote"):"",_i("情绪",a),_i("身体",(e.body||[]).join("、"))]);s("预期和实际",[_i("事前以为",e.expect),_i("实际差在",e.gap)])
;s("岔路口",[_i("做选择的那一刻",e.fork),_i("别的做法",e.alt),_i("没选它的理由",e.why)]);s("它碰到了什么",[_i("碰到了我在乎的",e.care),_i("换成好朋友，我会怎么看他",e.friend)])
;s("收获",[_i("假设",e.Dres&&e.Dres.text),e.nextIf||e.nextThen?_i("下次","如果"+(e.nextIf||"___")+"，我就"+(e.nextThen||"___")):"",_i("写完的感觉",Ri[e.after])]);return n}function Bi(e){
return'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+e.filter(Boolean).join("")+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1304" w:bottom="1440" w:left="1304" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>'
}function zi(e){
const t=[Ti("自我观察本 · 单件复盘","Small"),Ti(e.title||"单件复盘","Title"),Ti(e.date.slice(0,4)+"年"+F(e.date)+" "+K(e.date)+" 的事"+(e.created?" · 复盘于 "+F(H(new Date(e.created)))+" "+J(e.created):""),"Small")].concat(Pi(e,false))
;const n=e.Dres&&e.Dres.hid&&S.hyps[e.Dres.hid]
;if(n)t.push(Mi("相关的假设"),Ti(Gt(n)+"　"+ee(n)),Ti((n.status==="solid"?"较可信":n.status==="revised"?"已改写":"待验证")+" · 支持 "+Pt(n,"sup")+" 次 · 反例 "+Pt(n,"con")+" 次","Small"))
;t.push(Ti("导出于 "+H(new Date)+" "+J((new Date).toISOString()),"Small"));return Bi(t)}function Ui(e){const t=["【单件复盘 "+e.date+" "+K(e.date)+"】"+(e.title||"")];const n=(e,n)=>{
if(n&&String(n).trim())t.push(e+"："+String(n).trim())};n("经过",e.facts);n("原话",e.quote&&"「"+e.quote+"」");n("情绪",(e.emos||[]).join("、")+(e.inten?" "+e.inten+"/5":""));n("身体",(e.body||[]).join("、"))
;n("事前以为（事后回想）",e.expect);n("实际差在",e.gap);n("做选择的那一刻",e.fork);n("别的做法",e.alt);n("没选它的理由",e.why);n("碰到了我在乎的",e.care);n("换成好朋友，我会怎么看他",e.friend);n("假设",e.Dres&&e.Dres.text)
;if(e.nextIf||e.nextThen)n("下次","如果"+(e.nextIf||"___")+"，我就"+(e.nextThen||"___"));return t.join("\n")}
const Ji="这是我单独复盘的一件事。请只问事实，一次一个问题，帮我看清那个岔路口：当时我看到了什么、脑子里说了什么、为什么走了那条路。我开始解释原因或评价自己时，把我拉回「当时发生了什么」。不安慰，不给建议。最后帮我写成「在___时，我可能会___」，并指出它和清单里哪一条有关，是支持还是反例。"
;const Fi='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'+'<w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:eastAsia="Microsoft YaHei" w:cs="Calibri"/><w:sz w:val="22"/><w:szCs w:val="22"/><w:lang w:val="en-US" w:eastAsia="zh-CN"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="100" w:line="312" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>'+'<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>'+'<w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:spacing w:after="120"/></w:pPr><w:rPr><w:b/><w:color w:val="1D2C45"/><w:sz w:val="40"/><w:szCs w:val="40"/></w:rPr></w:style>'+'<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="320" w:after="120"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:color w:val="23477A"/><w:sz w:val="28"/><w:szCs w:val="28"/></w:rPr></w:style>'+'<w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="200" w:after="80"/><w:outlineLvl w:val="1"/></w:pPr><w:rPr><w:b/><w:color w:val="1D2C45"/><w:sz w:val="23"/><w:szCs w:val="23"/></w:rPr></w:style>'+'<w:style w:type="paragraph" w:customStyle="1" w:styleId="Quote"><w:name w:val="Quote Line"/><w:basedOn w:val="Normal"/><w:qFormat/><w:pPr><w:ind w:left="360"/></w:pPr><w:rPr><w:b/><w:color w:val="23477A"/><w:sz w:val="24"/><w:szCs w:val="24"/></w:rPr></w:style>'+'<w:style w:type="paragraph" w:customStyle="1" w:styleId="Small"><w:name w:val="Small Note"/><w:basedOn w:val="Normal"/><w:qFormat/><w:rPr><w:color w:val="7A8494"/><w:sz w:val="19"/><w:szCs w:val="19"/></w:rPr></w:style>'+"</w:styles>"
;const Wi=(()=>{const e=new Uint32Array(256);for(let t=0;t<256;t++){let n=t;for(let e=0;e<8;e++)n=n&1?3988292384^n>>>1:n>>>1;e[t]=n>>>0}return e})();function Ki(e){let t=4294967295
;for(let n=0;n<e.length;n++)t=Wi[(t^e[n])&255]^t>>>8;return(t^4294967295)>>>0}function Vi(e,t){const n=new TextEncoder,s=[],a=[],i=new Date
;const r=(i.getHours()<<11|i.getMinutes()<<5|i.getSeconds()>>1)&65535;const o=(i.getFullYear()-1980<<9|i.getMonth()+1<<5|i.getDate())&65535;let c=0;e.forEach(e=>{
const t=n.encode(e.name),i=n.encode(e.text),l=Ki(i),d=i.length;const u=new DataView(new ArrayBuffer(30));u.setUint32(0,67324752,true);u.setUint16(4,20,true);u.setUint16(6,2048,true)
;u.setUint16(8,0,true);u.setUint16(10,r,true);u.setUint16(12,o,true);u.setUint32(14,l,true);u.setUint32(18,d,true);u.setUint32(22,d,true);u.setUint16(26,t.length,true);u.setUint16(28,0,true)
;s.push(new Uint8Array(u.buffer),t,i);const p=new DataView(new ArrayBuffer(46));p.setUint32(0,33639248,true);p.setUint16(4,20,true);p.setUint16(6,20,true);p.setUint16(8,2048,true)
;p.setUint16(10,0,true);p.setUint16(12,r,true);p.setUint16(14,o,true);p.setUint32(16,l,true);p.setUint32(20,d,true);p.setUint32(24,d,true);p.setUint16(28,t.length,true);p.setUint32(42,c,true)
;a.push(new Uint8Array(p.buffer),t);c+=30+t.length+d});const l=a.reduce((e,t)=>e+t.length,0),d=new DataView(new ArrayBuffer(22));d.setUint32(0,101010256,true);d.setUint16(8,e.length,true)
;d.setUint16(10,e.length,true);d.setUint32(12,l,true);d.setUint32(16,c,true);return new Blob(s.concat(a,[new Uint8Array(d.buffer)]),{type:t})}function Yi(e){
const t="http://schemas.openxmlformats.org/officeDocument/2006/relationships/",n="http://schemas.openxmlformats.org/package/2006/relationships";return Vi([{name:"[Content_Types].xml",
text:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>'
},{name:"_rels/.rels",
text:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="'+n+'"><Relationship Id="rId1" Type="'+t+'officeDocument" Target="word/document.xml"/></Relationships>'},{
name:"word/_rels/document.xml.rels",
text:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="'+n+'"><Relationship Id="rId1" Type="'+t+'styles" Target="styles.xml"/></Relationships>'},{name:"word/document.xml",
text:e},{name:"word/styles.xml",text:Fi}],"application/vnd.openxmlformats-officedocument.wordprocessingml.document")}function $i(e){if(e==="24:00"){return 1440}
if(!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(e)){return NaN}return Number(e.slice(0,2))*60+Number(e.slice(3))}const Gi=e=>R(Math.floor(e/60))+":"+R(e%60)
;const Xi=e=>e>=60?Math.floor(e/60)+" 小时"+(e%60?" "+e%60+" 分":""):e+" 分";const Qi=()=>Intl.DateTimeFormat().resolvedOptions().timeZone;const Zi=new Map;function er(e,t){if(!t){const t=new Date(e)
;return{date:H(t),clock:J(t)}}let n=Zi.get(t);if(!n){n=new Intl.DateTimeFormat("en-CA",{timeZone:t,hourCycle:"h23",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit"})
;Zi.set(t,n)}const s=Object.fromEntries(n.formatToParts(e).map(e=>[e.type,e.value]));return{date:s.year+"-"+s.month+"-"+s.day,clock:s.hour+":"+s.minute}}function tr(e,t,n){if(!n||n===Qi()){
const t=new Date(e);t.setHours(24,0,0,0);return+t}let s=e,a=e+36*36e5;while(a-s>1){const e=Math.floor((s+a)/2);if(er(e,n).date===t)s=e;else a=e}return a}
const nr=e=>Number.isFinite(Date.parse(e.startISO))&&Number.isFinite(Date.parse(e.endISO));function sr(e){if(nr(e))return Math.max(0,Date.parse(e.endISO)-Date.parse(e.startISO))
;if(Number.isFinite(e.ms))return Math.max(0,e.ms);const t=$i(e.end)-$i(e.start);return Number.isFinite(t)?Math.max(0,t)*6e4:0}function ar(e){if(e<=0)return"0 分钟";if(e<1e3)return"不足 1 秒"
;const t=Math.floor(e/1e3),n=[];const s=Math.floor(t/3600),a=Math.floor(t/60)%60,i=t%60;if(s)n.push(s+" 小时");if(a)n.push(a+" 分钟");if(i)n.push(i+" 秒");return n.join(" ")}function ir(e,t,n=false){
let s=Date.parse(e.startISO);const a=+new Date(t),i=[],r=e.zone||Qi();if(!Number.isFinite(s)||!Number.isFinite(a)||a<=s)return i;while(s<a){const{date:t,clock:o}=er(s,r);const c=tr(s,t,r)
;if(!(c>s))throw Error("无法确认计时日期，原计时已保留。请核对设备时间。");const l=Math.min(c,a);const d={...n?{live:true}:{id:V()},start:o,end:l===c?"24:00":er(l,r).clock,startISO:new Date(s).toISOString(),
endISO:new Date(l).toISOString(),ms:l-s,zone:r,cat:e.cat,label:e.label||"",src:"timer",...e.actionStep?{actionStep:e.actionStep}:{},...e.planId?{planId:e.planDates?.[t]||e.planId}:{},...e.taskId?{
taskId:e.taskId}:{}};i.push({date:t,row:d});s=l}return i}const rr=e=>sr(e)<6e4&&(e.start===e.end||!e.end);const or=(e,t)=>e.start<t.end&&t.start<e.end;function cr(e){
return $i(e.start)*6e4+(nr(e)?Date.parse(e.startISO)%6e4:e.offsetMs||0)}function lr(e){if(!e.end||e.precision==="cut")return cr(e)+sr(e);return $i(e.end)*6e4+(nr(e)?Date.parse(e.endISO)%6e4:0)}
function dr(e,t,n,s){const a=t-cr(e),i=n-t;const r=Gi(Math.floor(t/6e4)),o=Gi(Math.floor(n/6e4));if(nr(e)){const t=Date.parse(e.startISO)+a;return{...e,id:s,start:r,end:o,
startISO:new Date(t).toISOString(),endISO:new Date(t+i).toISOString(),ms:i}}const c={...e,id:s,start:r,end:o};if(t%6e4||n%6e4||Number.isFinite(e.ms))Object.assign(c,{ms:i,offsetMs:t%6e4,
precision:"cut"});return c}function ur(e,t,n=false){const s=[],a=[t];for(const i of e){if(i.id===t.id)continue;let e=cr(i),r=lr(i),o=cr(t),c=lr(t);if(nr(i)&&nr(t)){
o=e+Date.parse(t.startISO)-Date.parse(i.startISO);c=o+sr(t);r=e+sr(i)}const l=lr(i)-e!==sr(i)||lr(t)-cr(t)!==sr(t);if(l&&!(nr(i)&&nr(t))){
const t=Math.min(e,r),n=Math.max(e,r),s=Math.min(o,c),a=Math.max(o,c);if(t<a&&s<n)throw Error("调钟时段与手动记录重叠，请先核对实际时段，原记录已保留。")}if(!(e<c&&o<r)){a.push(i);continue}if(!n){s.push(i);continue}
if(l&&nr(i)&&nr(t)){const t=(t,n,s)=>{const a=Date.parse(i.startISO)+t-e,o=Date.parse(i.startISO)+n-e;return{...i,id:s,startISO:new Date(a).toISOString(),endISO:new Date(o).toISOString(),ms:o-a,
start:t===e?i.start:er(a,i.zone).clock,end:n===r?i.end:er(o,i.zone).clock}};if(e<o)a.push(t(e,o,i.id));if(r>c)a.push(t(c,r,e<o?V():i.id));continue}if(e<o)a.push(dr(i,e,o,i.id))
;if(r>c)a.push(dr(i,c,r,e<o?V():i.id))}if(s.length)return{conflicts:s};return{rows:a.sort((e,t)=>e.start.localeCompare(t.start))}}function pr(e,t,n){if(!e||!t)return null
;return ir(e,n,true).find(e=>e.date===t)?.row||null}function fr(e){const t=[],n=[];let s=0;function a(){for(let e=s;e<t.length;e++)t[e].columns=n.length;s=t.length;n.length=0}
for(const s of[...e].sort((e,t)=>cr(e)-cr(t))){const e=cr(s)/6e4,i=lr(s)/6e4;if(n.every(t=>t<=e))a();let r=n.findIndex(t=>t<=e);if(r<0)r=n.length;n[r]=i;t.push({r:s,lane:r,a:e,b:i})}a();return t}
function mr(e,t,n){const s=[];let a=t;const i=e.map(e=>[Math.floor(cr(e)/6e4),Math.ceil(lr(e)/6e4)]).sort((e,t)=>e[0]-t[0]);for(const[e,t]of i){if(e>=n)break;if(e>a)s.push([a,e]);a=Math.max(a,t,e+1)}
if(a<n)s.push([a,n]);return s}function hr(e,t,n,s){for(const a of s){for(const s of[$i(a.start),$i(a.end)]){if(s<=n)e=Math.max(e,s);else t=Math.min(t,s)}}const a=t-e<=30?e:Math.min(n,t-30);return{
start:Gi(a),end:Gi(Math.min(a+30,t))}}function yr(e,t=1440,n=null,s={},a=null){const i=e.plan||[],r=new Map,o=new Set,c=new Map;const l=new Map(i.map(e=>[e.id,[]]));const d=[],u=[]
;const p=e.date||a?.date||(n?.startISO?er(Date.parse(n.startISO),n.zone||Qi()).date:"");const f=a?.elapsed??t*6e4;const m=a?.midnight??(p?+new Date(p+"T00:00:00"):0);const h=([e,t],n)=>{const s=[]
;for(const[a,i]of n){if(i<=e)continue;if(a>=t)break;if(a>e)s.push([e,a]);e=Math.max(e,i)}if(t>e)s.push([e,t]);return s};const y=e=>e.reduce((e,[t,n])=>e+n-t,0);const g=(e,t)=>{if(!t.length)return
;e.push(...t);e.sort((e,t)=>e[0]-t[0])};const v=(e,t,n)=>{const s=sr(e);if(!s)return;const a=nr(e),c=cr(e)
;const u=a?Date.parse(e.startISO):Number.isFinite(c)?n?+new Date(n+"T"+e.start)+(e.offsetMs||0):c:NaN;const p=u+s;if(!Number.isFinite(u))return;const f=t?h([u,p],d):[[u,p]];if(t){g(d,f)
;r.set(e.cat,(r.get(e.cat)||0)+y(f))}for(const n of i){if(n.taskId&&e.taskId&&n.taskId!==e.taskId)continue;const s=e.planId===n.id;if(!s&&(!t||e.taskId||e.planId||e.cat!==n.cat))continue;let a=f
;if(!s){const e=u+$i(n.start)*6e4-c,t=u+$i(n.end)*6e4-c;a=f.map(([n,s])=>[Math.max(n,e),Math.min(s,t)]).filter(([e,t])=>e<t)}if(e.live&&a.length)o.add(n.id);const i=l.get(n.id)
;for(const e of a)g(i,h(e,i))}};const w=new Map;let b=0,k=0;function x(e,n){const s=sr(e);if(n){r.set(e.cat,(r.get(e.cat)||0)+s);if($i(e.start)<=t)b+=s}
if(l.has(e.planId))w.set(e.planId,(w.get(e.planId)||0)+s)}for(const t of[...e.tl||[],...e.tlShort||[]]){if(!t.end&&!nr(t))x(t,true);else v(t,true,p)}if(n)v(n,true,p)
;if(i.length)for(const[e,t]of Object.entries(s)){for(const n of t)if(l.has(n.planId)){if(!n.end&&!nr(n))x(n,false);else v(n,false,e)}}for(const[e,t]of r)r.set(e,t/6e4);for(const e of i){
const t=l.get(e.id);c.set(e.id,(y(t)+(w.get(e.id)||0))/6e4);let n=($i(e.end)-$i(e.start))*6e4;for(const e of t){if(!n)break;for(const[t,s]of h(e,u)){const e=Math.min(n,s-t);if(!e)break;g(u,[[t,t+e]])
;n-=e}}k+=Math.min(n,w.get(e.id)||0)}return{categories:r,byPlan:c,activePlans:o,completed:(y(u)+k)/6e4,unrecorded:Math.max(0,y(h([m,m+f],d))-b)/6e4,planned:i.reduce((e,t)=>e+$i(t.end)-$i(t.start),0)}}
const gr=["上课","学习","运动","吃饭","娱乐","社交","休息","睡觉","通勤","杂事"];const vr=["#315747","#496746","#a94c37","#e5a386","#868e83","#b6cfa0","#bacfa6","#57635a","#6f8070","#626c62"];const wr=gr.map((e,t)=>({
id:"c"+t,name:e,color:vr[t]}));const br=()=>Array.isArray(S.meta.tlcats)?S.meta.tlcats:wr;const kr=e=>br().find(t=>t.id===e)||{id:e,name:"已删除的类别",color:"#837e78"};function xr(e){
const t=e.trim().split(/\r?\n/);if(!t.length||t.length>12){return null}const n=[];for(const e of t){const t=/^(\d\d:\d\d)\s*[-–]\s*(\d\d:\d\d)\s+(\S{1,30})(?:\s+(.{1,160}))?$/.exec(e.trim())
;if(!t||!($i(t[1])<$i(t[2]))){return null}n.push({start:t[1],end:t[2],name:t[3],label:t[4]||""})}return n}function Sr(e,t){let n;const s=t=>{const n=e.getBoundingClientRect()
;return t.target===e&&(t.clientX<n.left||t.clientX>=n.right||t.clientY<n.top||t.clientY>=n.bottom)};e.addEventListener("pointerdown",e=>{n=e.isPrimary&&e.button===0&&s(e)?e:null})
;e.addEventListener("pointercancel",()=>n=null);e.addEventListener("touchstart",e=>{if(n&&e.cancelable)e.preventDefault()},{passive:false});function a(e){const a=n;n=null
;if(!a||!s(e)||Math.hypot(e.clientX-a.clientX,e.clientY-a.clientY)>12)return;e.preventDefault();e.stopPropagation();t()}e.addEventListener("pointerup",e=>{
if(e.pointerType==="touch"&&n?.pointerId===e.pointerId)a(e)});e.addEventListener("click",a)}function Ir(e){if(N("#schedule-picker"))return
;const t=e.dataset.schedule==="date",n=e.hasAttribute("data-optional");const s=document.createElement("dialog");s.id="schedule-picker";s.setAttribute("aria-labelledby","schedule-heading")
;const a=(e,t,n="")=>'<button type="button" data-pick="'+e+'" '+n+">"+t+"</button>";const i=e.value;let r=i,o=t?i.slice(0,7):"",c=false,l=false;const d=(i||J(new Date)).split(":")
;s.innerHTML='<header><h2 id="schedule-heading">'+L(e.getAttribute("aria-label"))+"</h2>"+(t?"":a("mode","手动输入",'class="linkbtn"'))+"</header>"+'<div class="pick-content"></div><footer>'+a("cancel","取消",'class="btn ghost"')+(n?a("clear","清除",'class="linkbtn"'):"")+a("ok","确认",'class="btn"')+"</footer>"
;const u=e=>s.querySelector(e),p=u(".pick-content"),f=u("[data-pick=ok]");function m(){const e=P(o+"-01"),t=new Date(e.getFullYear(),e.getMonth()+1,0).getDate()
;p.innerHTML='<div class="pick-month">'+a("prev","‹",'aria-label="上月"'+(o==="1000-01"?" disabled":""))+'<strong aria-live="polite">'+e.getFullYear()+"年"+(e.getMonth()+1)+"月</strong>"+a("next","›",'aria-label="下月"'+(o==="9999-12"?" disabled":""))+"</div>"+'<div class="pick-grid">'+Array.from("一二三四五六日",e=>"<span>"+e+"</span>").join("")+"<i></i>".repeat((e.getDay()+6)%7)+Array.from({
length:t},(e,t)=>{const n=o+"-"+R(t+1);return a("day",t+1,'data-date="'+n+'" aria-label="'+n+" "+K(n)+'" aria-pressed="'+(r===n)+'"')
}).join("")+'</div><div class="pick-caption" aria-live="polite"></div>';h()}function h(){u(".pick-caption").textContent="已选　"+r.slice(0,4)+"年"+F(r)+" "+K(r)}function y(){
const e=d.map((e,t)=>/^\d{2}$/.test(e)&&Number(e)<(t?60:24)?"":t?"分钟应为 00–59":"小时应为 00–23");f.disabled=e.some(Boolean);u(".pick-caption").textContent=e.filter(Boolean).join("，")
;s.querySelectorAll("input").forEach((t,n)=>t.setAttribute("aria-invalid",String(!!e[n])));if(!f.disabled)r=d.join(":");return!f.disabled}let g=0;const v=e=>e===0||e>12;function w(){
const e=Number(d[g]),t=u(".pick-dial");const n=u(".pick-hand");n.style.transform="rotate("+e*(g?6:30)+"deg)";n.style.height=(g?e%5?34:41:v(e)?25.5:41)+"%";n.classList.toggle("fine",!!(g&&e%5))
;u('[data-pick=unit][data-index="'+g+'"]').textContent=d[g];for(const n of t.querySelectorAll("button")){const t=Number(n.dataset.value)===e;n.setAttribute("aria-pressed",String(t))
;n.tabIndex=t||g&&Number(n.dataset.value)===e-e%5?0:-1}y()}function b(){const e=u(".pick-dial")
;for(const e of s.querySelectorAll("[data-pick=unit]"))e.setAttribute("aria-pressed",String(Number(e.dataset.index)===g));e.setAttribute("aria-label",g?"分钟":"小时");e.classList.toggle("minutes",!!g)
;e.innerHTML='<i class="pick-hand"></i>'+Array.from({length:g?60:24},(e,t)=>{const n=t*(g?6:30);if(g&&t%5)return'<i class="pick-tick" style="transform:rotate('+n+'deg)"></i>'
;const s=!g&&v(t),i=s?25.5:41,r=n*Math.PI/180
;return a("number",R(t),'data-value="'+t+'" aria-label="'+R(t)+(g?" 分":" 时")+'" class="'+(s?"inner":"outer")+'" style="left:'+(50+i*Math.sin(r))+"%;top:"+(50-i*Math.cos(r))+'%"')}).join("");w()}
function k(e){let t=null,n=false;function s(t){const s=e.getBoundingClientRect();const a=(t.clientX-s.left)/s.width-.5,i=(t.clientY-s.top)/s.height-.5;const r=Math.hypot(a,i);if(r<.1||!n&&r>.51)return
;const o=g?60:12;let c=Math.round(Math.atan2(a,-i)*o/(2*Math.PI)+o)%o;if(!g){const e=n?v(Number(d[0]))?.35:.315:.3325;if(r<e)c=c?c+12:0;else if(!c)c=12}if(!n||d[g]!==R(c)){n=true;d[g]=R(c);w()}}
e.onpointerdown=a=>{if(!a.isPrimary||a.button!==0||t!==null)return;t=a.pointerId;n=false;e.setPointerCapture(t);s(a)};e.onpointermove=e=>{if(e.pointerId===t)s(e)};e.onpointerup=e=>{
if(e.pointerId!==t)return;s(e);t=null;if(n&&!g){g=1;b()}};e.onlostpointercapture=e.onpointercancel=e=>{if(e.pointerId===t)t=null}}function x(){u("[data-pick=mode]").hidden=l
;u("[data-pick=mode]").textContent=c?"时钟选择":"手动输入";if(n)u("[data-pick=clear]").hidden=l;if(l){p.innerHTML="<p>确认后清除这个时间。</p>"+a("restore","保留时间",'class="linkbtn"');f.disabled=false;return}
p.innerHTML='<div class="pick-pair">'+["小时","分钟"].map((e,t)=>c?'<input aria-label="'+e+'" aria-describedby="pick-help" inputmode="numeric" autocomplete="off" data-index="'+t+'" value="'+L(d[t])+'">':a("unit",d[t],'data-index="'+t+'" aria-label="调整'+e+'"')).join('<span aria-hidden="true">:</span>')+"</div>"+(c?"":'<div class="pick-dial" role="group"></div>')+'<div class="pick-caption" id="pick-help" role="status"></div>'
;if(c){y();const e=u("input");e.focus({preventScroll:true});e.select()}else{k(u(".pick-dial"));b()}}const I=window.visualViewport;function E(){
s.style.setProperty("--visible",(I?.height||innerHeight)+"px");s.style.bottom=Math.max(0,innerHeight-(I?.height||innerHeight)-(I?.offsetTop||0))+"px"
;if(s.contains(document.activeElement)&&document.activeElement.matches("input"))document.activeElement.scrollIntoView({block:"nearest"})}const O=()=>D(false,true);function D(t=false,n=false){
if(!s.isConnected)return;window.removeEventListener("popstate",O);for(const e of["scroll","resize"])I?.removeEventListener(e,E);s.close();s.remove();if(!n&&history.state?.schedulePicker)history.back()
;if(t&&e.isConnected){e.value=l?"":r;e.dispatchEvent(new Event("change",{bubbles:true}))}(e.id==="plan-date"?N("#plan-date"):e)?.focus({preventScroll:true})}Sr(s,D);s.oncancel=e=>{e.preventDefault()
;D()};s.onclose=()=>D();s.onkeydown=e=>{if(!e.target.matches("[data-pick=number],[data-pick=unit]"))return;const t=e.target.dataset.index;const n=t===undefined?g:Number(t),s=n?59:23;const a={
ArrowUp:-1,ArrowLeft:-1,ArrowDown:1,ArrowRight:1}[e.key];if(!a&&!["Home","End"].includes(e.key))return;e.preventDefault();const i=Number(d[n])
;d[n]=R(e.key==="Home"?0:e.key==="End"?s:Math.max(0,Math.min(s,i+a)));if(n!==g){g=n;b()}else w();if(t===undefined)u('.pick-dial [tabindex="0"]').focus({preventScroll:true})};s.oninput=e=>{
d[e.target.dataset.index]=e.target.value;y()};s.onclick=e=>{const n=e.target.closest("[data-pick]");if(!n)return;const{pick:s,date:a,index:i}=n.dataset;switch(s){case"cancel":return D();case"ok":
if(t||l||y())D(true);return;case"prev":case"next":{const e=P(o+"-01");e.setMonth(e.getMonth()+(s==="next"?1:-1));o=H(e).slice(0,7);m();u("[data-pick="+s+"]").focus({preventScroll:true});return}
case"day":u("[aria-pressed=true]")?.setAttribute("aria-pressed","false");n.setAttribute("aria-pressed","true");r=a;h();return;case"unit":g=Number(i);b();return;case"number":if(e.detail)return
;d[g]=R(Number(n.dataset.value));g=1;b();u('.pick-dial [tabindex="0"]').focus({preventScroll:true});return;case"clear":l=true;break;case"restore":l=false;break;case"mode":if(!y()){
u("[aria-invalid=true]")?.focus();return}l=false;c=!c;break}x()};document.body.append(s);history.pushState({schedulePicker:true},"");window.addEventListener("popstate",O)
;for(const e of["scroll","resize"])I?.addEventListener(e,E);E();s.showModal();if(t)m();else x()}document.addEventListener("click",e=>{const t=e.target.closest("[data-schedule]");if(t)Ir(t)})
;document.addEventListener("keydown",e=>{if(e.target.matches("input[data-schedule]")&&["Enter"," "].includes(e.key)){e.preventDefault();Ir(e.target)}});function Er(e,t,n,s=false){
return'<input readonly role="button" inputmode="none" aria-haspopup="dialog" data-schedule="time" '+(s?'data-optional placeholder="选择时间" ':"")+e+' aria-label="'+L(t)+'" value="'+L(n==="24:00"?"00:00":n)+'">'
}const Or=()=>N("#journal-dialog");const Dr=(e,t,n="",s="btn ghost sm")=>'<button type="button" class="'+s+'" data-act="'+e+'" '+n+">"+L(t)+"</button>";const jr=(e,t)=>"data-"+e+'="'+L(t)+'"'
;const Ar=()=>Or().close();function qr(e){const t=Or();t.innerHTML=e;if(!t.open){t.showModal()}}const Cr={busy:false,asked:null,undo:null};function Mr(e,t){clearTimeout(Cr.undo?.timer);Cr.undo={
label:e,run:t,timer:setTimeout(()=>{Cr.undo=null;Qa()},1e4)};Qa()}async function Tr(e,t=[],n=[]){if(typeof ep==="function")ep(e);if(typeof oc==="function")({changes:e,check:t}=oc(e,t))
;if(typeof pc==="function")({changes:e,check:t}=pc(e,t));if(le==="local"&&(typeof Vu!=="undefined"&&Vu||typeof Yu!=="undefined"&&Yu))throw Error("本地记录已改变或暂时无法读取，请刷新后重试。")
;if(e.some(([e,t])=>e==="meta"&&t==="tlcats")){e=[...e,["meta","tlcatsUpdated",{}]]}if(typeof xu==="function")e=xu(e);const s=new Set(e.map(([e,t])=>JSON.stringify([e,t])))
;if(s.size!==e.length)throw Error("同一份记录有两处更改，请重新确认。");for(const[e,n,s]of t){if(JSON.stringify(S[e][n])!==JSON.stringify(s))throw Error("记录已经改变，请重新确认。")}
t=t.filter(([e,t])=>!s.has(JSON.stringify([e,t])));const a=Date.now(),i=e.map(([e,t,n])=>[e,t,n===undefined||Array.isArray(n)?n:{...n,_t:a}])
;if(S.meta.pendingTimer&&i.some(([e,t,n])=>e==="meta"&&t==="timer"&&n)&&!i.some(([e,t])=>e==="meta"&&t==="pendingTimer"))throw Error("请先到「我的记录」确认恢复的计时。");const r=i.map(([e,t])=>S[e][t])
;await ut(i,r,t,n);for(const[e,t,n]of i){if(n===undefined)delete S[e][t];else S[e][t]=n;if(e==="meta"&&t.startsWith("chat:")&&typeof chat!=="undefined"&&chat.doc?.id===t.slice(5)){
if(n?.sources)chat.doc.sources=Y(n.sources);else delete chat.doc.sources}}jt()}const _r=e=>{if(N("#j-error")){N("#j-error").textContent=e}else{re(e)}}
;const Nr=e=>[...br(),...e&&!br().some(t=>t.id===e)?[kr(e)]:[]].map(t=>'<option value="'+L(t.id)+'"'+(t.id===e?" selected":"")+">"+L(t.name)+"</option>").join("")
;const Lr=e=>/^#[\da-f]{6}$/i.test(kr(e).color)?kr(e).color:"#837e78";function Rr(e){return e?.parts.length===2?Object.fromEntries(e.parts.map(({date:e,row:t})=>[e,t.id])):null}function Hr(e){
if(!e?.planId||e.planDates)return e;let t;for(const n in S.days){for(const s of S.days[n].plan||[]){if(s.id!==e.planId)continue;if(t||!s.spanId||e.taskId&&e.taskId!==s.taskId)return e;t=Ko(n,s)}}
const n=Rr(t);return n?{...e,planDates:n}:e}function Pr(e,t){return t&&(e.planId===t||e.planDates&&Object.values(e.planDates).includes(t))}function Br(e,t,n=new Date){
const s=Hr(S.meta.timer),a=pr(s,t,n),i={};if(e.plan?.length){for(const[e,n]of Object.entries(S.days))if(e!==t&&(n.tl||n.tlShort))i[e]=[...n.tl||[],...n.tlShort||[]];for(const n of e.plan){
if(!n.spanId)continue;const s=Ko(t,n).parts.find(e=>e.date!==t);if(!s)continue;const a=(e,t,s)=>e?.map(e=>e.planId===t&&(!e.taskId||e.taskId===n.taskId)?{...e,planId:s}:e);e={...e,
tl:a(e.tl,s.row.id,n.id),tlShort:a(e.tlShort,s.row.id,n.id)};if(i[s.date])i[s.date]=a(i[s.date],n.id,s.row.id)}if(s?.planId&&e.plan.some(e=>Pr(s,e.id))){
for(const{date:e,row:a}of ir(s,n,true))if(e!==t)i[e]=[...i[e]||[],a]}}const r=+new Date(t+"T00:00:00"),o=+new Date(z(t,1)+"T00:00:00");const c=Math.max(0,Math.min(+n,o)-r);const l=yr(e,Gr(t,n),a,i,{
date:t,midnight:r,elapsed:c});const d=[...l.categories].sort((e,t)=>t[1]-e[1]).map(([e,t])=>kr(e).name+" · "+ar(Math.round(t*6e4))+(e===a?.cat?a.end==="24:00"?"（已跨日继续）":"（进行中）":""))
;for(const t of e.tlShort||[])d.push("其中短时投入 · "+t.start+"　"+(t.label||kr(t.cat).name)+" · "+ar(sr(t)));for(const t of e.tl||[])if(zr(t))d.push("其中 "+Ur(t))
;d.push("未记录 · "+ar(Math.round(l.unrecorded*6e4)));return{s:l,lines:d}}function zr(e){return nr(e)?lr(e)-cr(e)-sr(e):0}function Ur(e){const t=zr(e)
;return e.start+"–"+e.end+" "+(e.label||kr(e.cat).name)+(t?"（当地时钟"+(t>0?"前跳":"回拨")+"）":"")+" · 实际 "+ar(sr(e))}function Jr(e){const t=e.taskId&&Fo().find(t=>t.id===e.taskId);if(e.taskId&&!Wo(t)){
const n=typeof Xu!=="undefined"&&Xu.occupies&&!Xu.occupies(e);return(t?.done?"已完成":t?.cancelled?"已取消":"关联已变动")+(n?" · 已释放":"")}const n=e.spanId?Hr(S.meta.timer):S.meta.timer
;return n&&(Pr(n,e.id)||n.taskId&&n.taskId===e.taskId)?"计时中":""}function Fr(e,t){const n=t.byPlan.get(e.id)||0,s=$i(e.end)-$i(e.start),a=Jr(e)
;const i=ar(Math.round(n*6e4)),r=n>s?"，超出 "+ar(Math.round((n-s)*6e4)):""
;return"计划 "+e.start+"–"+e.end+" "+kr(e.cat).name+" "+(e.label||"")+" → 实际做了 "+i+"（"+Math.min(100,Math.round(100*n/s))+"%"+r+(a?"，"+a:"")+"）"}function Wr(e,t){const{s:n}=Br(e,t)
;return[...[...e.tl||[],...e.tlShort||[]].map(e=>Ur(e)),...(e.plan||[]).map(e=>Fr(e,n))].slice(0,120).map(e=>e.slice(0,300))}function Kr(e,t){
if(!t.tl?.length&&!t.tlShort?.length&&!t.plan?.length&&!pr(S.meta.timer,e,new Date)){return""}
return'<a class="card journal-link" href="#tl?date='+e+'"><strong>今天的时间</strong><span>'+L(Br(t,e).lines.slice(0,3).join("　"))+"</span><b>›</b></a>"}const Vr=1.25;function Yr(e,t,n){
const s=t?'<span class="tl-state">'+L(t.split(" · ")[0])+"</span>":Dr("tlFromPlan","开始",n+' aria-label="开始 '+L(e.label||kr(e.cat).name)+'"',"tl-inline")
;const chat=e.src?.type==="chat"&&Cl?'<a class="tl-chat" href="#chat?id='+encodeURIComponent(e.src.chatId)+'">对话 ↗</a>':"";return s+chat}function $r(e){const t=G(me).plan?.find(t=>t.id===e.dataset.id)
;if(!t)return;const n=jr("id",t.id)+' data-kind="plan"'
;qr('<h2 class="tl-title">'+L(t.label||kr(t.cat).name)+"</h2><p>"+L(t.start+"–"+t.end)+"　"+L(kr(t.cat).name)+'</p><div class="row tl-actions">'+Yr(t,Jr(t),n)+Dr("tlEdit","编辑",n)+Dr("jClose","关闭")+"</div>")
;const s=Or().querySelector(".tl-chat");if(s)s.addEventListener("click",Ar)}function Gr(e,t){const n=H(t);return e<n?1440:e>n?0:$i(J(t))}function Xr(e,t=new Date){const n=Hr(S.meta.timer),s=H(t)
;let a=pr(n,me,t);if(!a&&n&&Date.parse(n.startISO)<=+t){const e=er(+t,n.zone);if(e.date===me)a={...n,live:true,start:e.clock,end:e.clock,startISO:t.toISOString(),endISO:t.toISOString(),ms:0}}
const i=(e.tl||[]).filter(zr);const r=(e.tl||[]).filter(e=>!zr(e)),o=e.plan||[];const c=a&&zr(a);if(a&&!c)r.push(a);const l=a?.end==="24:00"
;const d=l?"当日计入 ":a&&Date.parse(a.startISO)>Date.parse(n.startISO)?"今天已计 ":"已持续 "
;const u=a?'<div class="tl-progress"><div class="tl-live-title"><b>'+(l?"已跨日继续":"正在进行")+"</b> "+L(a.label||kr(a.cat).name)+"</div><small>"+a.start+'–<span class="tl-through">'+a.end+'</span><span class="tl-spent" data-prefix="'+d+'" data-since="'+Date.parse(a.startISO)+'" data-until="'+(a.end==="24:00"?Date.parse(a.endISO):"")+'">'+d+ar(a.ms)+"</span></small></div>":""
;const p=(e.tlShort||[]).reduce((e,t)=>e+sr(t),0);const f=p?'<p class="fine">短时投入合计 '+ar(p)+"，明细见当天小结。</p>":"";const m=i.map(e=>Dr("tlEdit",Ur(e),jr("id",e.id)+' data-kind="tl"',"tl-shift")).join("")
;const h=Gr(me,t);const y=Vr,g=e=>e*y;function v(e,t){return fr(e).map(({r:e,lane:n,a:s,b:a,columns:i})=>{const r="top:"+g(s)+"px;height:"+(a-s)*y+"px;left:"+n/i*100+"%;width:"+100/i+"%"
;if(e.live)return'<div class="tl-live" style="'+r+'">'+u+"</div>";const o=jr("id",e.id)+" "+jr("kind",t);const c=t==="plan",l=c?Jr(e):"";const d=e.label||kr(e.cat).name,p=e.start+"–"+e.end
;const f=c?Yr(e,l,o):"";const m=Dr(c?"tlDetails":"tlEdit",d,o+' aria-label="'+L(d+" "+p+" "+l)+'"',"tl-row-main");const h="<time>"+L(p)+"</time>"
;return'<div class="tl-block '+t+'" '+jr("row",e.id)+' data-hour="'+Math.floor(s/60)+'" style="'+r+";--tint:"+Lr(e.cat)+'">'+'<div class="tl-body">'+m+h+"<small>"+ar(sr(e))+"</small>"+f+"</div></div>"
}).join("")}const w=v(o,"plan"),b=v(r,"tl");const k=mr([...r,...e.tlShort||[]],0,h);const x=m||c?"":k.map(([e,t])=>{
const n=jr("start",Gi(e))+" "+jr("end",Gi(t))+' data-hour="'+Math.floor(e/60)+'" aria-label="补记 '+Gi(e)+"–"+Gi(t)+' 内的时段" style="top:'+g(e)+"px;height:"+g(t-e)+'px"'
;return Dr("tlGap",t-e<24?"":"＋ 补记",n,t-e<24?"tl-gap tl-tiny":"tl-gap")}).join("");let I="";for(let e=0;e<=1440;e+=60){I+='<time style="top:'+g(e)+'px">'+(e===1440?"次日 00:00":Gi(e))+"</time>"}
const E=me===s?'<div class="tl-now-line" aria-hidden="true" style="top:'+g(h)+'px"></div>':""
;const O='<div class="tl-columns"><span></span><b>计划</b><div><b>实际</b>'+Dr("tlNow","回到现在","","linkbtn")+"</div></div>"
;return m+f+(c?u:"")+O+'<div class="tl-chart" style="height:'+g(1440)+'px"><div class="tl-axis">'+I+"</div>"+'<div class="tl-track tl-plans">'+w+'</div><div class="tl-track tl-actual">'+x+b+"</div>"+E+"</div>"
}let Qr,Zr=false;function eo(){const e=N(".tl-chart");if(!e)return null;return e.getBoundingClientRect().top-N("#workspace").getBoundingClientRect().top}function to(){const e=eo()
;Qr=e!==null&&e<N("#workspace").clientHeight?e:null}function no(){const e=N(".tl-chart");if(!e)return;const t=N("#day-shell").offsetHeight+N(".tl-columns").offsetHeight+16+60*Vr
;N("#workspace").scrollTop+=eo()+$i(J(new Date))*Vr-t}function so(e){co();if(!N(".tl-chart"))return;const{samePage:t}=e.detail;const n=Zr||!t&&me===H(new Date);Zr=false;const s=Qr
;requestAnimationFrame(()=>{if(!N(".tl-chart"))return;if(n)no();else if(t&&s!==null)N("#workspace").scrollTop+=eo()-s})}function ao(){const e=N(".tl-plans");if(!e)return;const t=N(".tl-actual")
;let n=null;t.addEventListener("touchstart",e=>{n=e.touches[0].clientY},{passive:true});t.onpointerdown=e=>{if(e.pointerType!=="touch")n=null};t.onclick=t=>{
const s=t.target.closest(".tl-gap"),a=n??t.clientY;n=null;if(!s)return;const i=s.getBoundingClientRect();if(t.detail&&(a<i.top||a>=i.bottom)){t.stopPropagation();return}
s.dataset.minute=t.detail?Math.floor((a-e.getBoundingClientRect().top)/Vr):$i(s.dataset.start)};let s=null;e.onpointerdown=t=>{
s=t.isPrimary&&t.button===0&&t.target===e?[t.clientX,t.clientY,N("#workspace").scrollTop]:null};e.onpointermove=e=>{if(s&&Math.hypot(e.clientX-s[0],e.clientY-s[1])>8)s=null};e.onpointercancel=()=>{
s=null};e.onclick=t=>{if(t.target!==e||!s||Math.abs(N("#workspace").scrollTop-s[2])>3)return;s=null;const n=t.clientY-e.getBoundingClientRect().top;if(n>=0&&n<1440*Vr)mo("plan",{
start:Gi(Math.min(1439,Math.round(n/Vr)))})}}function io(e){
return Array.from(document.querySelectorAll(".tl-chart .tl-mark,.tl-chart .tl-tiny")).filter(t=>t.dataset.hour===e).sort((e,t)=>e.offsetTop-t.offsetTop)}function ro(e){const t=e.dataset.hour,n=io(t)
;if(!n.length)return;const s=n.map(e=>{if(e.classList.contains("tl-gap")){const{start:t,end:n}=e.dataset
;return'<div class="tl-entry tl-missing">'+Dr("tlGap",t+"–"+n+"　补记空档 ›",jr("start",t)+" "+jr("end",n),"tl-inline")+"</div>"}const t=e.querySelector(".tl-row-main"),n=e.querySelector("time")
;const s=Array.from(e.querySelectorAll(".tl-inline,.tl-state,.tl-chat"),e=>e.outerHTML).join("")
;return'<div class="tl-entry"><div>'+n.outerHTML+" · "+(e.classList.contains("plan")?"计划":"实际")+t.outerHTML+"</div>"+s+"</div>"});qr("<h2>"+R(t)+":00 附近的时段</h2>"+s.join("")+Dr("jClose","关闭"))
;Or().querySelector(".tl-row-main,.tl-inline")?.focus({preventScroll:true})}let oo;function co(){oo?.disconnect();const e=N(".tl-board");if(!e)return;ao()
;const t=N("#day-shell"),n=e.querySelector(".tl-axis");function s(e){const t=e.clientHeight,n=e.clientWidth;const s=parseFloat(getComputedStyle(e).fontSize);const a=n/s,i=t/s
;const r=e.querySelector(".tl-state");const o=r?Math.max(3,r.textContent.length):2.5;const c=a<o+4.5;const l=e.querySelector(".tl-chat");const d=l&&!c&&i>=9.2&&a>=8
;e.classList.toggle("tl-mark",t<32||i<1.8||a<2.1);e.classList.toggle("tl-compact",c);e.classList.toggle("tl-timespan",i>=4.6&&a>=7.1);e.classList.toggle("tl-long",i>=6.4&&a>=7.1)
;e.classList.toggle("tl-wrap",c?i>=3.1:i>=(d?10.2:7.6));e.classList.toggle("tl-source",!!d);const u=e.firstElementChild;if(u.scrollWidth>n+1||u.scrollHeight>t){
e.classList.remove("tl-source","tl-long","tl-timespan");e.classList.add("tl-compact");if(u.scrollHeight>t)e.classList.remove("tl-wrap")}}function a(){
e.style.setProperty("--tl-head",t.offsetHeight+"px");e.querySelectorAll(".tl-block").forEach(s);const a=new Map;e.querySelectorAll(".tl-mark,.tl-tiny").forEach(e=>{const t=e.dataset.hour
;a.set(t,(a.get(t)||0)+1)});n.querySelectorAll(".tl-near").forEach(e=>{if(!a.has(e.dataset.hour))e.remove()});for(const[e,t]of a){let s=n.querySelector('[data-hour="'+e+'"]');if(!s){
s=document.createElement("button");s.type="button";s.className="tl-near";s.dataset.act="tlHour";s.dataset.hour=e;s.style.top=(Number(e)*60+14)*Vr+"px";n.append(s)}s.textContent=t+"项"
;s.setAttribute("aria-label",R(e)+"点的短时段与空档，共"+t+"项")}}a();oo=new ResizeObserver(a);for(const n of[t,e.querySelector("h2"),e.querySelector(".tl-chart")])oo.observe(n)}function lo(e){
const{s:t,lines:n}=Br(e,me)
;return"<h2>当天小结</h2>"+n.map(e=>"<p>"+L(e)+"</p>").join("")+(e.plan||[]).map(e=>"<p>"+L(Fr(e,t))+"</p>").join("")+(e.plan?.length?"<strong>计划 "+Xi(t.planned)+"，按计划完成 "+ar(Math.round(t.completed*6e4))+"</strong>":"")
}function uo(){Eo=H(new Date);Oo=qa();const e=G(me),t=S.meta.timer
;const n='<section id="tl-now" class="card"><span class="fine">'+(t?"正在做":"当前行动")+"</span><h2>"+(t?L(kr(t.cat).name)+' <small class="tl-elapsed">本次共 '+ar(Math.max(0,Date.now()-Date.parse(t.startISO)))+"</small>":"现在在做什么？")+"</h2>"+(t?"<p>"+L(t.label)+"</p>"+(t.actionStep&&t.actionStep!==t.label?'<p class="fine">这次先做　'+L(t.actionStep)+"</p>":"")+Dr("tlStop","结束")+" "+Dr("tlRenameTimer","改备注"):"")+"</section>"
;const s=me===H(new Date)?'<div class="tl-cats">'+br().map(e=>'<div style="--tint:'+Lr(e.id)+'">'+Dr("tlStart",e.name,jr("cat",e.id),"tl-cat")+Dr("tlStartNote","…",jr("cat",e.id)+' aria-label="'+L(e.name)+'备注"',"tl-more")+"</div>").join("")+"</div>":""
;return'<div class="tl-page">'+n+s+'<div class="row">'+Dr("tlNewPlan","排计划")+(me<=Eo?Dr("tlNew","补记时段"):"")+Dr("tlCategories","管理类别","","linkbtn")+'</div><section class="card tl-board"><h2>时间线</h2>'+Xr(e)+'</section><section class="card" id="tl-summary">'+lo(e)+"</section></div>"
}function po(e,t,n){
return"<label>"+t+'<span class="tl-times">'+Dr("tlStep","−5",jr("field",e)+' data-delta="-5"')+Er('id="tl-'+e+'"',e==="start"?"开始时间":"结束时间",n)+Dr("tlStep","+5",jr("field",e)+' data-delta="5"')+"</span></label>"
}function fo(e,t){const n=G(e),s=pr(S.meta.timer,e,t);const a=[...n.tl||[],...n.tlShort||[]];if(s)a.push(s);const i=mr(a,0,Gr(e,t));if(!i.length)return null;const[r,o]=i[i.length-1];return{
start:Gi(Math.max(r,o-30)),end:Gi(o)}}function mo(e,t={}){if(e==="tl"&&!t.start){t=fo(me,new Date);if(!t)return re("这一天还没有可补记的完整分钟。")}const n=e==="plan"&&t.id?Ko(me,t):null;if(n)t=n.parts[0].row
;const s=n?.date||me,a=t.start||Gi(Math.min(1410,$i(J(new Date)))),i=n?.end||t.end||Gi(Math.min(1440,$i(a)+30))
;const r=e==="plan"?'<label>安排方式<select id="tl-flex"><option value="fixed">固定安排</option><option value="flexible"'+(t.flex===true?" selected":"")+">可以调整</option></select></label>":""
;qr("<h2>"+(t.id?"编辑":e==="tl"?"补记":"新增")+(e==="tl"?"实际时段":"计划")+'</h2><label>类别<select id="tl-cat">'+Nr(t.cat||br()[0]?.id)+'</select></label><label>备注<input id="tl-label" maxlength="160" value="'+L(t.label||"")+'"></label>'+po("start","开始",a)+po("end","结束（00:00 表示午夜）",i)+r+'<p id="j-error" role="status"></p><div class="row">'+Dr("tlSave","保存","","btn")+(t.id?Dr("tlDelete","删除"):"")+Dr("jClose","取消")+"</div>")
;Cr.editor={span:n,date:s,kind:e,row:t}}function ho(){const{date:e,kind:t,row:n}=Cr.editor,s=N("#tl-cat").value,a=N("#tl-start").value,i=N("#tl-end").value==="00:00"?"24:00":N("#tl-end").value
;const r=t==="tl"&&nr(n);const o=t==="tl"&&a===n.start&&(i===n.end||i==="24:00"&&n.end==="00:00");if(!s||!Number.isFinite($i(a)+$i(i))||a===i&&!o||a==="00:00"&&i==="24:00"&&t==="plan"&&n.taskId){
return _r("请填写类别和两个不同的时间。")}const c={...n,id:n.id||V(),cat:s,start:a,end:i,label:N("#tl-label").value.trim(),src:n.src||"manual"};if(t==="plan"){
c.flex=N("#tl-flex")?N("#tl-flex").value==="flexible":n.flex===true;const t=Fo().find(e=>e.id===n.taskId);if(t)return yo([],$o(t,c,true));const s=Cr.editor.span?.parts||[]
;if(i<a)c.spanId=n.spanId||V();else delete c.spanId;const r=[];const o=[{...c,end:i<a?"24:00":i}];if(i<a)o.push({...c,id:s[1]?.row.id||V(),start:"00:00"})
;for(let t=0;t<Math.max(o.length,s.length);t++){const n=z(e,t),a=G(n);a.plan=(a.plan||[]).filter(e=>e.id!==s[t]?.row.id);if(o[t])a.plan.push(o[t]);r.push(["days",n,a])}return yo([],r)}if(o){
c.end=n.end;return yo([{date:e,kind:t,row:c}],[])}if(r||n.ms!==undefined){for(const e of["startISO","endISO","ms","zone","offsetMs","precision"])delete c[e];c.src="manual"}if(i<a){return yo([{date:e,
kind:t,row:{...c,end:"24:00"}},{date:z(e,1),kind:t,row:{...c,id:V(),start:"00:00"}}],[])}return yo([{date:e,kind:t,row:c}],[])}async function yo(e,t,n,s=false,a,i=[],r=[]){
const o=e.some(e=>e.kind!=="plan")&&!t.some(([e,t])=>e==="meta"&&t==="timer");if(o){const t=S.meta.timer,n=new Date,s=H(n);const a=$i(J(n))*6e4+n.getSeconds()*1e3+n.getMilliseconds()
;i=[...i,["meta","timer",t]];for(const{date:i,kind:r,row:o}of e){if(r==="plan")continue;const e=nr(o)?Date.parse(o.endISO)>+n:i>s||i===s&&lr(o)>a;if(e){
_r("实际时段不能包含未来时间。请将结束时间调整到当前时间（"+s+" "+J(n)+"）或更早。");return false}if(!t)continue;const c=pr(t,i,n);if(!c)continue;const l=t.label||kr(t.cat).name;const d=(e,t)=>{
const n=new Date(t),s=n.getSeconds(),a=n.getMilliseconds();return s||a?e+":"+R(s)+(a?"."+String(a).padStart(3,"0"):""):e};const u=i+" "+d(c.start,c.startISO)+"–"+d(c.end,c.endISO);let p;try{
p=ur([c],o).conflicts}catch(e){throw Error("「"+l+"」"+u+"："+e.message)}if(p){_r("与正在计时的「"+l+"」重叠（"+u+"）。请调整时间，或取消后先处理计时。");return false}}}const c=new Map,l=[];for(const{date:t,kind:n,row:a}of e){
const e=c.get(t)||G(t);c.set(t,e);const i=e[n]||[];if(n==="plan"){e.plan=i.filter(e=>e.id!==a.id).concat(a)}else{const t=(e.tlShort||[]).filter(e=>!e.end&&!nr(e))
;const n=(e.tlShort||[]).filter(e=>e.end||nr(e));const i=ur([...e.tl||[],...n],a,s);if(i.conflicts)l.push(...i.conflicts);else{const n=i.rows.filter(e=>!rr(e));const s=[...t,...i.rows.filter(rr)]
;if(e.tl||n.length)e.tl=n;if(e.tlShort||s.length)e.tlShort=s}}}if(l.length){const s=S.meta.timer;const o=[...t,...[...c.keys()].map(e=>["days",e])].map(([e,t])=>[e,t,S[e][t]]);Cr.crop=()=>{
if(t.some(([e,t])=>e==="meta"&&t==="timer")&&s!==S.meta.timer){Ar();throw Error("计时已改变，请重新确认。")}if(o.some(([e,t,n])=>S[e][t]!==n)){Ar();throw Error("记录已经改变，请重新核对重叠时段。")}return yo(e,t,n,true,a,i,r)}
;qr("<h2>实际时段重叠</h2><p>"+l.map(e=>L(e.start+"–"+e.end+" "+kr(e.cat).name+" "+e.label)).join("<br>")+'</p><p id="j-error" role="alert"></p>'+Dr("tlCrop","裁剪相邻时段","","btn")+" "+Dr("jClose","取消"))
;return false}await Tr([...c].map(([e,t])=>["days",e,t]).concat(t),i,r);Ar();render(true);a?.();if(xa()){return true}const d=N("#tl-now");if(n&&d){const e=d.getBoundingClientRect();d.animate([{
transform:"translate("+(n.x-e.x)+"px,"+(n.y-e.y)+"px) scale(.35)",opacity:.3},{transform:"none",opacity:1}],{duration:220})}for(const{row:t}of e){
document.querySelector('[data-row="'+CSS.escape(t.id)+'"]')?.animate([{transform:"scaleY(.1)",opacity:0},{transform:"scaleY(1)",opacity:1}],{duration:220})}return true}
function go(e,t="",n,s,a=new Date,i,r,o=[],c="",l=false){const d=S.meta.timer;if(!Number.isFinite(+a)||d&&!(+a>=Date.parse(d.startISO))){_r("结束时间早于开始时间或日期异常，请检查设备时钟。原计时已保留。");return false}
if(!d&&!e)return false;let u=null,p;if(e&&n){for(const[e,t]of Object.entries(S.days)){u=t.plan?.find(e=>e.id===n);if(u){p=e;break}}if(!u||u.taskId&&i&&u.taskId!==i)throw Error("时段关联已改变，请重新选择。")
;if(u.taskId)i=u.taskId}const f=e&&i&&Qo(i,o);const m=Hr(d);if(e&&d&&(i&&d.taskId===i||Pr(m,n)))return false;if(e&&d&&!l){if(f)return ec(f,false,{rows:o,label:t,afterCommit:r,step:c});Cr.switchFree={
current:d,cat:e,label:t,planId:n,origin:s,selected:u}
;qr("<h2>正在计时</h2><p>"+L(d.label||kr(d.cat).name)+"</p>"+"<p>结束这段计时，开始「"+L(t||kr(e).name)+'」？</p><p id="j-error" role="alert"></p>'+Dr("tlSwitchFree","结束计时并切换","","btn")+" "+Dr("jClose","继续当前计时"))
;return false}const h=f&&Yo(f);const y=h||u&&Ko(p,u);const g=Rr(y);const v=d?ir(m,a).map(e=>({...e,kind:rr(e.row)?"tlShort":"tl"})):[];const w=e?{cat:e,label:t,startISO:a.toISOString(),zone:Qi(),
...f?{taskId:i,actionStep:c||Zo(f,h)}:{},...g?{planDates:g}:{},...n?{planId:n}:{}}:undefined;const b=(y?.parts||[]).map(({date:e})=>["days",e,S.days[e]])
;return yo(v,[...o,["meta","timer",w]],s,false,r,b)}function vo(){const e=S.meta.timer;if(!de||!e||Cr.asked===e.startISO||Date.now()-Date.parse(e.startISO)<=16*36e5||Or().open){return}
Cr.asked=e.startISO;qr("<h2>还在做「"+L(kr(e.cat).name)+"」吗？</h2>"+Dr("tlEndAt","在某个时间结束")+" "+Dr("jClose","继续"))}function wo(){
qr("<h2>管理类别</h2>"+br().map(e=>'<div class="row"><b>'+L(e.name)+"</b>"+Dr("tlCategoryEdit","编辑",jr("cat",e.id),"linkbtn")+"</div>").join("")+Dr("tlCategoryEdit","添加类别")+" "+Dr("jClose","完成"))}
function bo(e){const t=br().find(t=>t.id===e)
;qr("<h2>"+(t?"编辑类别":"添加类别")+'</h2><label>名称<input id="tl-name" maxlength="30" value="'+L(t?.name||"")+'"></label><label>颜色<input type="color" id="tl-color" value="'+Lr(e)+'"></label><p id="j-error"></p>'+Dr("tlCategorySave","保存",jr("cat",e||""))+" "+(t?Dr("tlCategoryDelete","删除",jr("cat",e)):"")+" "+Dr("jClose","取消"))
}function ko(e,t){
qr("<h2>"+L(kr(e).name)+'</h2><label>备注<input id="tl-note" maxlength="160" value="'+L(t?S.meta.timer.label:"")+'"></label>'+Dr(t?"tlNoteSave":"tlNoteStart",t?"保存":"开始",jr("cat",e))+" "+Dr("jClose","取消"))
;N("#tl-note").focus()}const xo={tlDetails:$r,tlHour:ro,tlNow(){const e=H(new Date);if(me===e)no();else{Zr=true;Da(e)}},jClose:Ar,tlCategories:wo,tlCategoryEdit:e=>bo(e.dataset.cat),
async tlCategorySave(e){const t=e.dataset.cat||V(),n=N("#tl-name").value.trim(),s=N("#tl-color").value;if(!n||br().some(e=>e.id!==t&&e.name===n)){return _r("请填写不重复的类别名称。")}
const a=br().slice(),i=a.findIndex(e=>e.id===t);a.splice(i<0?a.length:i,i<0?0:1,{id:t,name:n,color:s});await Tr([["meta","tlcats",a]]);wo()},async tlCategoryDelete(e){
await Tr([["meta","tlcats",br().filter(t=>t.id!==e.dataset.cat)]]);wo()},tlStart:e=>go(e.dataset.cat,"",null,e.getBoundingClientRect()),tlStartNote:e=>ko(e.dataset.cat,false),
tlRenameTimer:()=>ko(S.meta.timer.cat,true),async tlNoteSave(){await Tr([["meta","timer",{...S.meta.timer,label:N("#tl-note").value.trim()}]]);Ar()},
tlNoteStart:e=>go(e.dataset.cat,N("#tl-note").value.trim()),tlStop:()=>go(null),tlEndAt(){
qr('<h2>在某个时间结束</h2><label>日期<input id="tl-end-day" readonly role="button" data-schedule="date" aria-haspopup="dialog" aria-label="结束日期" value="'+H(new Date)+'"></label><label>时间'+Er('id="tl-end-at"',"结束时间",J(new Date))+'</label><p id="j-error"></p>'+Dr("tlEndAtSave","结束")+" "+Dr("jClose","继续"))
},tlEndAtSave(){const e=new Date(N("#tl-end-day").value+"T"+N("#tl-end-at").value);if(!Number.isFinite(+e)||e>new Date){return _r("请选择已经过去的时间。")}return go(null,"",null,null,e)},
tlEdit:e=>mo(e.dataset.kind,G(me)[e.dataset.kind].find(t=>t.id===e.dataset.id)),tlNewPlan:()=>mo("plan"),tlNew:()=>mo("tl"),tlGap(e){const t=$i(e.dataset.start),n=$i(e.dataset.end)
;const s=Math.max(t,Math.min(n-1,Number(e.dataset.minute)||t));const a=hr(t,n,s,G(me).plan||[]);mo("tl",a)},tlFromPlan(e){const t=G(me).plan?.find(t=>t.id===e.dataset.id)
;if(!t)throw Error("时段已改变，请重新选择。");if(t.taskId)return ec(Qo(t.taskId),false,{label:t.label});return go(t.cat,t.label,t.id,e.getBoundingClientRect())},tlSwitchFree(){const e=Cr.switchFree
;if(!e||e.current!==S.meta.timer)throw Error("原计时已改变，请重新确认。");if(e.selected&&!Object.values(S.days).some(t=>t.plan?.includes(e.selected)))throw Error("时段已改变，请重新选择。")
;return go(e.cat,e.label,e.planId,e.origin,new Date,null,null,[],"",true)},tlStep(e){const t=N("#tl-"+e.dataset.field),n=e.dataset.field==="end"&&t.value==="00:00"?1440:$i(t.value)
;t.value=Gi(Math.max(0,Math.min(e.dataset.field==="end"?1440:1439,n+Number(e.dataset.delta)))%1440)},tlSave:ho,tlCrop:()=>Cr.crop(),async tlDelete(){const{date:e,kind:t,row:n}=Cr.editor,s=G(e)
;if(t==="plan"){const s=Cr.editor.span.parts.map(e=>({...e,kind:t}));const a=s.map(({date:e,row:t})=>{const n=G(e);n.plan=n.plan.filter(e=>e.id!==t.id);return["days",e,n]});await Tr(a);Ar()
;Mr("已删除时段",()=>{const t=n.taskId&&Fo().find(e=>e.id===n.taskId);if(n.taskId&&(!t||Yo(t)||Uo(t.day,n.start)!==e))throw Error("任务已调整，请在计划页面重新关联。");return yo(s,[])});return}
s[t]=s[t].filter(e=>e.id!==n.id);await Tr([["days",e,s]]);Ar();Mr("已删除时段",()=>yo([{date:e,kind:t,row:n}],[]))}};function So(e=Date.now()){
const t=S.meta.timer?Math.max(0,Math.floor((e-Date.parse(S.meta.timer.startISO))/1e3)):0;return R(Math.floor(t/3600))+":"+R(Math.floor(t/60)%60)+":"+R(t%60)}let Io=Math.floor(Date.now()/6e4),Eo,Oo
;function Do(e=false){if(document.hidden||!S.meta.timer&&fe!=="tl")return;const t=Math.floor(Date.now()/6e4),n=N(".tl-elapsed"),s=S.meta.timer;if(n&&fe!=="tl"){
if(n.firstChild?.nodeType===3)n.firstChild.nodeValue=So();else n.textContent=So()}if(n&&s&&fe==="tl")n.textContent="本次共 "+ar(Math.max(0,Date.now()-Date.parse(s.startISO)));if(n&&s&&fe==="tl"){
const e=N(".tl-spent");if(e&&!e.dataset.until){const t=Math.max(0,Date.now()-Number(e.dataset.since));e.textContent=e.dataset.prefix+ar(t);const n=N(".tl-live");if(n)n.style.height=t/6e4*Vr+"px"}}
if(!e&&t===Io)return;Io=t;if(fe==="review"&&s&&!he&&!document.activeElement?.matches("textarea,input")){const e=document.querySelector('.journal-link[href^="#tl?date="] span')
;if(e)e.textContent=Br(G(me),me).lines.slice(0,3).join("　")}if(fe==="tl"&&N(".tl-board")){const e=H(new Date);if(e!==Eo&&!Or().open){
if(me===Eo&&!new URLSearchParams(location.hash.split("?")[1]).has("date")){me=e;Zr=true}render(true);return}if(Oo!==qa()||e!==Eo){Oo=qa();La()}vo();const t=G(me),n=N(".tl-board")
;const s=document.activeElement;const a=n.contains(s)?s.dataset:null;n.innerHTML="<h2>时间线</h2>"+Xr(t);co();N("#tl-summary").innerHTML=lo(t)
;if(a)Array.from(n.querySelectorAll("[data-act]")).find(e=>e.getClientRects().length&&["act","id","start","kind","hour"].every(t=>e.dataset[t]===a[t]))?.focus({preventScroll:true})}}
setInterval(Do,1e3);const jo={doc:null,dirty:false,timer:null,q:"",menu:false,error:""};const Ao=e=>"memo:"+e
;const qo=()=>Object.entries(S.meta).filter(([e,t])=>e.startsWith("memo:")&&t&&typeof t.text==="string").map(([,e])=>e);const Co=(e,t)=>String(t.updated).localeCompare(String(e.updated))
;const Mo=e=>e.text.trim().split(/\r?\n/)[0];function To(){const e=qo().sort(Co)
;return'<a class="card journal-link" href="#memo"><strong>备忘录</strong><span>'+e.length+" 条"+(e.length?" · "+L(Mo(e[0])):"")+"</span><b>›</b></a>"}function _o(){
const e=jo.q.trim().toLocaleLowerCase(),t=qo().filter(t=>t.text.toLocaleLowerCase().includes(e)).sort((e,t)=>Number(t.pinned)-Number(e.pinned)||Co(e,t))
;return t.map(e=>'<a class="memo-item" href="#memo?id='+encodeURIComponent(e.id)+'"><strong>'+(e.pinned?"<small>置顶</small> ":"")+L(Mo(e))+"</strong><span>"+L((e.text.trim().split(/\r?\n/)[1]||"").slice(0,90))+"</span><time>"+L(new Date(e.updated).toLocaleString("zh-CN",{
month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit"}))+"</time></a>").join("")||'<p class="fine">'+(e?"没有匹配的备忘。":"还没有备忘。")+"</p>"}function No(e){const t=(new Date).toISOString();return{id:e,
text:"",pinned:false,created:t,updated:t,items:[],due:null,remind:null}}function Lo(){const e=new URLSearchParams(location.hash.split("?")[1]).get("id");if(!e){
return'<section class="card"><div class="memo-head"><h1>备忘录</h1>'+Dr("memoNew","新建")+'</div><input id="memo-search" type="search" aria-label="搜索备忘全文" placeholder="搜索全文" value="'+L(jo.q)+'"><div id="memo-list">'+_o()+"</div></section>"
}if(jo.doc?.id!==e){jo.doc=Y(S.meta[Ao(e)])||No(e);jo.dirty=false;jo.error="";jo.menu=false}const t=jo.doc
;return'<section class="memo-editor"><header class="memo-head"><a href="#memo">‹ 备忘录</a><a class="home-link" href="#home" aria-label="回到今天">今天</a><span class="fine" id="memo-status">'+L(jo.error)+"</span>"+Dr("memoMenu","⋯",'aria-label="备忘菜单"')+"</header>"+(jo.menu?'<div class="row memo-menu">'+Dr("memoPin",t.pinned?"取消置顶":"置顶")+Dr("memoDelete","删除")+"</div>":"")+'<textarea id="memo-text" aria-label="备忘正文" placeholder="第一行写标题">'+L(t.text)+"</textarea></section>"
}function Ro(){const e=N("#memo-text");if(e){e.style.height="auto";e.style.height=Math.max(e.scrollHeight,window.innerHeight*.6)+"px"}}async function Ho(){clearTimeout(jo.timer);const e=jo.doc
;if(!e||!jo.dirty){return}const t=Y(e);jo.dirty=false;try{if(t.text.trim()){await Tr([["meta",Ao(t.id),t]])}else if(S.meta[Ao(t.id)]){await Tr([["meta",Ao(t.id)]])}
if(e===jo.doc&&!jo.dirty&&N("#memo-status")){jo.error="";N("#memo-status").textContent="";N("#memo-text").dataset.saved="true"}}catch{if(e===jo.doc){jo.dirty=true;jo.error="保存失败，请重试"}
throw Error("备忘保存失败。请保留页面。")}finally{Pe()}}async function Po(){const e=Y(jo.doc);clearTimeout(jo.timer);jo.dirty=false;if(S.meta[Ao(e.id)]){await Tr([["meta",Ao(e.id)]])}Pe();jo.doc=null
;location.hash="#memo";if(e.text.trim()){Mr("已删除备忘",()=>Tr([["meta",Ao(e.id),e]]))}}const Bo={memoNew(){location.hash="#memo?id="+V()},memoMenu(){jo.menu=!jo.menu;render(true)},async memoPin(){
jo.doc.pinned=!jo.doc.pinned;jo.doc.updated=(new Date).toISOString();jo.dirty=true;jo.menu=false;await Ho();render(true)},memoDelete:Po};document.addEventListener("input",e=>{
if(e.target.id==="memo-search"){jo.q=e.target.value;N("#memo-list").innerHTML=_o()}if(e.target.id==="memo-text"){jo.doc.text=e.target.value;jo.doc.updated=(new Date).toISOString();jo.dirty=true;Pe()
;jo.error="";Ro();N("#memo-status").textContent="";delete e.target.dataset.saved;clearTimeout(jo.timer);jo.timer=setTimeout(()=>Ho().catch(e=>re(e.message)),1e3)}})
;window.addEventListener("pagehide",()=>Ho().catch(e=>re(e.message)));document.addEventListener("visibilitychange",()=>{if(document.hidden){Ho().catch(e=>re(e.message))}})
;const zo=()=>(br().find(e=>e.name==="杂事")||br()[0])?.id||"c9";const Uo=(e,t)=>t<"04:00"?z(e,1):e;const Jo=e=>S.days[e]?.plan||[];const Fo=()=>S.meta.planning?.tasks||[]
;const Wo=e=>!!e?.id&&!e.done&&!e.cancelled;function Ko(e,t){const n=[{date:e,row:t}];if(t.spanId){const s=z(e,t.start==="00:00"?-1:1);const a=e=>e.spanId===t.spanId;const[i,r]=Jo(s).filter(a)
;if(i&&!r&&i.id&&i.id!==t.id&&i.taskId===t.taskId&&Jo(e).filter(a).length===1){if(t.start==="00:00"&&i.end==="24:00")n.unshift({date:s,row:i});else if(t.end==="24:00"&&i.start==="00:00")n.push({
date:s,row:i})}}const s=n[0],a=n[n.length-1].row;return{...s.row,date:s.date,end:a.end==="24:00"?"00:00":a.end,minutes:n.reduce((e,{row:t})=>e+$i(t.end)-$i(t.start),0),parts:n}}function Vo(e,t=""){
const n=[];for(const s of[e,z(e,1)]){for(const a of Jo(s)){if(a.taskId&&a.taskId!==t||Uo(e,a.start)!==s)continue;const i=Ko(s,a);if(a.id===i.id)n.push(i)}}
return n.sort((e,t)=>(e.date+e.start).localeCompare(t.date+t.start))}function Yo(e){if(!e?.id)return null;const t=Fo().find(t=>t.id===e.id);for(const n of new Set([e.day,t?.day])){if(!n)continue
;for(const t of[n,z(n,1)]){const n=Jo(t).find(t=>t.taskId===e.id);if(n)return Ko(t,n)}}return null}function $o(e,t,n=false){const s=new Map;function a(e,t,n){const a=s.get(e)||G(e)
;const i=a.plan||[],r=i.findIndex(e=>e.id===t);if(r<0&&!n)return;if(r<0)i.push(n);else if(n)i[r]=n;else i.splice(r,1);a.plan=i;s.set(e,a)}function i(){
return[...s].filter(([e,t])=>JSON.stringify(t.plan)!==JSON.stringify(S.days[e]?.plan)).map(([e,t])=>["days",e,t])}function r(e){for(const{date:t,row:n}of e?.parts||[]){const{taskId:e,...s}=n
;a(t,n.id,n.src==="task"?null:s)}}const o=Yo(e);const c=t===undefined?o:t;if(!c||!c.start&&!c.end&&!c.id){r(o);return i()}if(!e?.id||!te(e.day))throw Error("请确认计划日期。");const l=Vo(e.day,e.id)
;let d=c.id&&c.id!==o?.id?l.find(e=>e.id===c.id):o;if(c.id&&!d)throw Error("该时段已更改，请重新选择。");let u=c.start||"",p=c.end||"";if(!u&&!p&&c.id){u=d.start;p=d.end}if(p==="24:00")p="00:00"
;const f=d?.minutes===1440&&u==="00:00"&&p==="00:00";if(!Number.isFinite($i(u)+$i(p))||u==="24:00"||u===p&&!f)throw Error("请填写两个不同的起止时间，或清空两个时间。");const m=Uo(e.day,u)
;const h=e=>typeof Xu==="undefined"||!Xu.occupies||Xu.occupies(e);const y=Jo(m).some(t=>t.taskId&&t.taskId!==e.id&&h(t)&&t.start===u&&Ko(m,t).end===p);if(y)throw Error("已有其他任务安排在同一时段，请调整时间。")
;const g=l.filter(e=>e.id!==d?.id&&h(e)&&e.date===m&&e.start===u&&e.end===p);if(g.length&&(!d||d.date!==m||d.start!==u||d.end!==p)){const t=g.find(t=>t.label===e.title&&(!c.cat||c.cat===t.cat))
;if(!d&&t)d=t;else throw Error("时序中已有相同时间，请直接关联该时段或调整时间。")}if(o&&o.id!==d?.id)r(o);const v=p!=="00:00"&&p<u;const w=d?.parts||[];const b=w[0]?.row;const k=!b||b.src==="task"
;const x=n?c.label:k&&!b?.editedLabel?e.title:b.label;const I={...b||{src:"task"},id:b?.id||V(),cat:c.cat||b?.cat||zo(),start:u,end:v||p==="00:00"?"24:00":p,label:x||"",taskId:e.id}
;if(typeof c.flex==="boolean")I.flex=c.flex;if(k&&n&&c.label!==b?.label)I.editedLabel=true;if(v)I.spanId=b?.spanId||V();else delete I.spanId;const E=[{date:m,row:I}];if(v)E.push({date:z(m,1),row:{
...I,id:w[1]?.row.id||V(),start:"00:00",end:p}});for(const e of w){if(!E.some(t=>t.date===e.date&&t.row.id===e.row.id))a(e.date,e.row.id,null)}for(const e of E)a(e.date,e.row.id,e.row);const O=i()
;const D=S.meta.timer;if(D?.planId&&!D.taskId&&w.some(({row:e})=>e.id===D.planId)){const t={...D,taskId:e.id};if(v)t.planDates=Object.fromEntries(E.map(e=>[e.date,e.row.id]))
;O.push(["meta","timer",t])}return O}function Go(e,t=new Date){const n=Yo(e),s=S.meta.timer;const a=new Set(n?.parts.map(e=>e.row.id)||[]);const i=t=>t.taskId?t.taskId===e.id:a.has(t.planId)
;const r=!!s&&i(s);let o=0,c=0;for(const e of Object.values(S.days)){for(const t of e.tl||[])if(i(t))o+=sr(t);for(const t of e.tlShort||[])if(i(t))c+=sr(t)}o+=c;const l={planned:n?.minutes||0,
actual:Math.floor(o/6e4),running:r,...c?{shortMs:c}:{},live:r?Math.max(0,Math.floor((+t-Date.parse(s.startISO))/6e4)):0};return Object.defineProperty(l,"elapsedMs",{value:o})}function Xo(e){
return e?.elapsedMs?ar(e.elapsedMs):""}function Qo(e,t=[]){const n=Fo().find(t=>t.id===e);const s=t.find(([e,t])=>e==="meta"&&t==="planning");const a=s?s[2]?.tasks?.find(t=>t.id===e):n
;if(!Wo(a)||n&&!Wo(n))throw Error("这件事已完成、取消或已变动，请先到计划中恢复。");return a}function Zo(e,t){const n=typeof Qu!=="undefined"&&Qu.action?.(e)?.step;const s=typeof ac==="function"&&ac(e.id)?.note
;return n||s||t?.editedLabel&&t.label||e.first||e.title}function ec(e,t=false,n={}){if(!e?.id)return false;if(!Wo(e))throw Error("这件事已经完成或取消，请先恢复任务。");e=Qo(e.id,n.rows);const s=Yo(e),a=S.meta.timer
;if(a&&(a.taskId===e.id||s?.parts.some(e=>e.row.id===a.planId)))return false;if(a&&!t){Cr.switchIntent={task:e,options:n,current:a,planning:S.meta.planning,interruptions:S.meta.interruptions,
steps:S.meta.actionSteps,schedule:s?.parts.map(e=>[e.date,S.days[e.date]])}
;qr("<h2>正在计时</h2><p>"+L(a.label||kr(a.cat).name)+"</p>"+"<p>切换会把这次投入记入时序，任务保持原状态。</p>"+'<p id="j-error" role="alert"></p>'+Dr("tlSwitchTask","结束计时并切换",jr("id",e.id),"btn")+" "+Dr("jClose","继续当前计时"))
;return false}const i=n.step||Zo(e,s);return go(s?.cat||zo(),n.label||e.title,s?.id,null,new Date,e.id,n.afterCommit,n.rows||[],i,t)}xo.tlSwitchTask=e=>{const t=Cr.switchIntent
;if(!t||t.task.id!==e.dataset.id)return false
;if(t.current!==S.meta.timer||t.planning!==S.meta.planning||t.interruptions!==S.meta.interruptions||t.steps!==S.meta.actionSteps||t.schedule?.some(([e,t])=>S.days[e]!==t))throw Error("计时或任务已改变，请重新选择。")
;return ec(t.task,true,t.options)};function tc(e){const t=S.meta.timer;if(!t)return false;return go(null,"",null,null,new Date,null,()=>{if(typeof e==="function")e(t.taskId)})}
const nc=e=>S.meta.interruptions?.byTask?.[e]||[];function sc(e){const t=nc(e);return t[t.length-1]||null}function ac(e){const t=sc(e);return t?.status==="pending"?t:null}function ic(e,t,n){return{
...e,byTask:{...e?.byTask,[t]:n.slice()}}}function rc(e,t,n){return{...e,status:t,closedAt:n,rev:e.rev+1}}function oc(e,t){const n=new Map(e.filter(([e])=>e==="meta").map(([,e,t])=>[e,t]))
;const s=["planning","timer","interruptions"];if(!s.some(e=>n.has(e)))return{changes:e,check:t};t=t.slice();for(const e of s)if(!n.has(e)&&!t.some(([t,n])=>t==="meta"&&n===e)){
t.push(["meta",e,S.meta[e]])}const a=n.has("timer")?n.get("timer"):S.meta.timer;if(a?.taskId&&(n.has("timer")||n.has("planning")))Qo(a.taskId,e);const i=S.meta.interruptions
;if(!i?.byTask||n.has("interruptions"))return{changes:e,check:t};let r=i;const o=(e,t,n)=>{if(!e)return;const s=r.byTask[e],a=s?.[s.length-1];if(a?.status!=="pending")return
;r=ic(r,e,[...s.slice(0,-1),rc(a,t,n)])};if(n.has("planning")){const e=new Map((n.get("planning")?.tasks||[]).map(e=>[e.id,e]));for(const t of Object.keys(i.byTask)){const n=e.get(t)
;if(!n||n.cancelled||n.done)o(t,n?.done?"done":"cancelled",(new Date).toISOString())}}const c=n.get("timer");if(c?.taskId&&(c.startISO!==S.meta.timer?.startISO||c.taskId!==S.meta.timer?.taskId)){
o(c.taskId,"resumed",c.startISO)}if(r!==i)e=[...e,["meta","interruptions",r]];return{changes:e,check:t}}function cc(e,t=false){const n=(new Date).toISOString();if(!Wo(e))throw Error("请先选择一件尚未完成的事。")
;e=Qo(e.id);const s=sc(e.id);if(t&&!s)throw Error("没有可修改的说明。");return{id:V(),taskId:e.id,at:t?s.at:n,edit:!!t,note:t?s.note:"",timerStart:!t&&Go(e).running?S.meta.timer.startISO:"",
previousId:s?.id||"",previousRev:s?.rev||0}}const lc=new Set;async function dc(e,t){if(!e?.id||!e.taskId||typeof e.note!=="string")throw Error("无法读取恢复说明。")
;const{id:n,taskId:s,timerStart:a,edit:i,at:r}=e;if(lc.has(n))return false;const o=nc(s),c=sc(s);if(o.some(e=>e.id===n||e.editId===n)){t?.();return true}const l=Fo().find(e=>e.id===s)
;if(!Wo(l))throw Error("任务已完成或取消，输入仍保留在草稿中。");if((c?.id||"")!==e.previousId||(c?.rev||0)!==e.previousRev)throw Error("上次的说明已改变，请核对后再保存。");const d=e.note.trim(),u=new Date(r),p=new Date
;if(!Number.isFinite(+u)||u>p)throw Error("中断时间不正确，请核对设备时间。");let f;if(i){if(!c)throw Error("上次的说明已改变。");f=[...o.slice(0,-1),{...c,note:d,editedAt:p.toISOString(),editId:n,rev:c.rev+1}]}else{
const e=Go(l).running;if(e?S.meta.timer.startISO!==a:!!a)throw Error("原计时已改变，无法再次停止。请核对时序，输入仍保留在草稿中。");if(a&&+u<Date.parse(a))throw Error("中断时刻不能早于计时开始。");f=o.slice()
;if(c?.status==="pending")f[f.length-1]=rc(c,"replaced",r);f.push({id:n,taskId:s,day:l.day,at:r,note:d,timerStart:a||"",status:"pending",rev:1})}const m=ic(S.meta.interruptions,s,f)
;const h=[["meta","interruptions",m]];lc.add(n);try{if(a&&!i)return await go(null,"",null,null,u,null,t,h);await Tr(h);t?.();return true}finally{lc.delete(n)}}const uc=(()=>{const e="actionSteps"
;const t=()=>S.meta[e]?.byTask||{};const n=e=>e?[e.id,e.rev,e.editId||"",e.status].join("/"):"";const s=e=>e?.editedLabel?e.label||"":""
;const a=(e,t=sc(e.id))=>JSON.stringify([e.id,e.actionEpoch||"",n(t),s(Yo(e)),e.mini||""]);const i=e=>JSON.stringify([a(e),t()[e.id]?.id||"",e.first||""]);const r=(e,t)=>({source:e,step:t})
;function o(e,{minutes:n=null,mini:i=false}={}){if(!Wo(e))return r("closed","");const o=S.meta.timer,c=Yo(e);const l=o&&(o.taskId?o.taskId===e.id:c?.parts.some(e=>e.row.id===o.planId))
;if(l)return r("running",o.actionStep||o.label||e.title);const d=ac(e.id),u=t()[e.id];if(i&&e.mini&&!d)return r("mini",e.mini);if(u?.step&&u.taskId===e.id&&u.basis===a(e))return r(u.source,u.step)
;if(d?.note)return r("resume",d.note);if(s(c))return r("scheduled",c.label);if(n&&n<=15&&e.mini)return r("mini",e.mini);return e.first?r("first",e.first):r("title",e.title)}function c(n,s){const a={
...t()};if(s)a[n]=s;else delete a[n];return["meta",e,{version:1,byTask:a}]}function l(e,t,n){return{id:V(),taskId:e.id,basis:a(e),step:t,source:n,confirmedAt:(new Date).toISOString()}}
async function d(e,t,n){if(!Wo(e)||i(e)!==n||Go(e).running)throw Error("任务已改变，请返回查看最新进度。");const s=t.trim();if(!s)throw Error("请写下要保留的一步。");const a=[e.day,z(e.day,1)].map(e=>["days",e,S.days[e]])
;await Tr([c(e.id,l(e,s,"chosen"))],a)}function u(s,i){const r=new Map(s.filter(([e])=>e==="meta").map(([,e,t])=>[e,t]));const o=["planning","timer","interruptions",e];if(!o.some(e=>r.has(e)))return{
changes:s,check:i};const c=new Set(i.filter(([e])=>e==="meta").map(([,e])=>e));for(const e of o)if(!c.has(e)&&!r.has(e))i=[...i,["meta",e,S.meta[e]]];if(r.has(e))return{changes:s,check:i}
;const d=r.get("planning")||S.meta.planning;let u;const p=(e,n)=>{u??={...t()};if(n)u[e]=n;else delete u[e]};if(r.has("planning")||r.has("interruptions")){
const e=new Map((d?.tasks||[]).map(e=>[e.id,e]));for(const[s,a]of Object.entries(t())){const t=e.get(s),a=r.get("interruptions")?.byTask?.[s]?.at(-1);if(!Wo(t)||a&&n(a)!==n(sc(s)))p(s,null)}}
const f=r.get("timer");if(f?.taskId&&f.actionStep&&(f.taskId!==S.meta.timer?.taskId||f.startISO!==S.meta.timer?.startISO)){const e=d?.tasks?.find(e=>e.id===f.taskId);if(Wo(e)){
const t=r.get("interruptions")?.byTask?.[e.id]?.at(-1);const n=l(e,f.actionStep,"previous");if(t)n.basis=a(e,t);p(e.id,n)}}if(u)s=[...s,["meta",e,{version:1,byTask:u}]];return{changes:s,check:i}}
return{resolve:o,accept:d,batch:u,draftBasis:i}})();function pc(e,t){return uc.batch(e,t)}const fc=new WeakMap;function mc(e,t,n){
const s=chat.doc.cards[t],a=jr("key",t),i=s?.status==="added",r=chat.busy.has(chat.doc.id+":"+t)||n||!!chat.request;const o=chat.edits.get(chat.doc.id+":"+t),c=xr(s?.text||e.text)||[]
;let l='<article class="chat-card" data-card-key="'+L(t)+'"><strong>'+L(Nd(e.date))+" 的时间计划</strong>";if(o!==undefined){
l+='<textarea aria-label="编辑计划行" rows="5" data-chat-edit="'+L(t)+'">'+L(o)+"</textarea>"}else{
l+='<div class="plan-table">'+c.map(e=>"<div><time>"+e.start+"–"+e.end+"</time><span>"+L(e.name+" "+e.label)+"</span></div>").join("")+"</div>"}if(i){
l+='<a class="linkbtn" href="#tl?date='+L(e.date)+'">已加到 '+L(Nd(e.date))+" 的计划 ›</a>"+(zd(s)?Dr("planUndo","撤销",a,"linkbtn"):"")}else{
l+='<div class="row">'+Dr("planAdd","加入时间计划",a+(r?" disabled":""),"btn sm")+Dr("chatEdit","改一下",a+(r?" disabled":""),"linkbtn")+"</div>"}return l+"</article>"}async function hc(e,t){
if(!Cl||!chat.doc)return;const n=chat.doc,s=tu(e),a=n.id+":"+e;if(!ap()||!s||s.type!=="plan"||n.cards[e]?.status==="added"||chat.request||chat.busy.size||chat.queues.size){return}
const i=chat.edits.get(a)??s.text,r=xr(i);if(!r){re("每行填写「开始-结束 类别 内容」，最多 12 行。");return}const o=G(s.date),c=o.plan||[];if(c.length&&!t){
qr("<h2>当天已有计划</h2>"+Dr("planReplace","替换当天的计划",jr("key",e))+" "+Dr("planAppend","加在后面",jr("key",e))+" "+Dr("jClose","取消"));return}chat.busy.add(a);try{const l=br().slice(),d=[]
;let u=l.find(e=>e.name==="杂事");if(!u&&r.some(e=>!l.some(t=>t.name===e.name))){u={id:V(),name:"杂事",color:vr[9]};l.push(u);d.push(["meta","tlcats",l])}const p=r.map(e=>({id:V(),start:e.start,end:e.end,
cat:(l.find(t=>t.name===e.name)||u).id,label:e.label,src:{type:"chat",chatId:n.id}}));o.plan=(t==="replace"?[]:c).concat(p);const f={status:"added",type:"plan",text:i,ref:{date:s.date,
ids:p.map(e=>e.id)},undoUntil:Date.now()+1e4,...t==="replace"?{replaced:c}:{}};await Xd(n,e,f,[["days",s.date,o],...d],[["meta","tlcats",S.meta.tlcats]]);fc.set(f,Y(p));chat.edits.delete(a)
;setTimeout(()=>{if(fe==="chat"){render(true)}},10100);Ar()}catch{re("计划没有保存成功，请核对后重试。")}finally{chat.busy.delete(a);render(true)}}async function yc(e){if(!Cl||!chat.doc)return
;const t=chat.doc,n=t.cards[e],s=t.id+":"+e;if(n?.type!=="plan"||n.status!=="added"||!zd(n)||chat.request||chat.busy.size||chat.queues.size){return}chat.busy.add(s);try{
const s=G(n.ref.date),a=(s.plan||[]).filter(e=>!n.ref.ids.includes(e.id));const i=(s.plan||[]).filter(e=>n.ref.ids.includes(e.id));if(JSON.stringify(i)!==JSON.stringify(fc.get(n))){re("计划已经修改，未撤销。")
;return}const r=n.replaced||[];s.plan=r.filter(e=>!a.some(t=>t.id===e.id)).concat(a);await Xd(t,e,{type:"plan",text:n.text,status:"undone"},[["days",n.ref.date,s]])}catch{re("撤销没有保存成功，请核对后重试。")
}finally{chat.busy.delete(s);render(true)}}const gc={planAdd:e=>hc(e.dataset.key),planAppend:e=>hc(e.dataset.key,"append"),planReplace:e=>hc(e.dataset.key,"replace"),planUndo:e=>yc(e.dataset.key)}
;const vc=(()=>{const e=new TextEncoder,t=crypto.subtle,n=e=>crypto.getRandomValues(new Uint8Array(e))
;const s=e=>btoa(String.fromCharCode(...new Uint8Array(e))).replaceAll("+","-").replaceAll("/","_").replaceAll("=","")
;const a=e=>Uint8Array.from(atob(e.replaceAll("-","+").replaceAll("_","/")),e=>e.charCodeAt(0));async function i(n,a,i){const r=await t.importKey("raw",n,"HKDF",false,["deriveBits","deriveKey"])
;const o={name:"HKDF",hash:"SHA-256",salt:e.encode("zwgcb/accounts/v1"),info:e.encode(a)};return i?t.deriveKey(o,r,{name:"AES-GCM",length:256
},false,["encrypt","decrypt"]):s(await t.deriveBits(o,r,256))}const r=6e5;async function o(n,s,r){if(!Number.isInteger(r)||r<1e5||r>2e6)throw Error("账号的密码派生次数无效。")
;const o=await t.importKey("raw",e.encode(n),"PBKDF2",false,["deriveBits"]);const c=performance.now();const l=new Uint8Array(await t.deriveBits({name:"PBKDF2",salt:a(s),hash:"SHA-256",iterations:r
},o,256));const d=Math.round(performance.now()-c);try{return{authKey:await i(l,"login"),kek:await i(l,"password-wrap",true),ms:d}}finally{l.fill(0)}}async function c(e,a){const i=n(12)
;const r=new Uint8Array(await t.encrypt({name:"AES-GCM",iv:i},e,a));return s(new Uint8Array([...i,...r]))}async function l(e,n){const s=a(n);return new Uint8Array(await t.decrypt({name:"AES-GCM",
iv:s.slice(0,12)},e,s.slice(12)))}const d="0123456789ABCDEFGHJKMNPQRSTVWXYZ";async function u(e){let n=0n;for(const t of e)n=n<<8n|BigInt(t);let s="";for(let e=0;e<26;e++){s=d[Number(n&31n)]+s;n>>=5n}
const a=new Uint8Array(await t.digest("SHA-256",e)),i=a[0]<<2|a[1]>>6;return(s+d[i>>5]+d[i&31]).match(/.{4}/g).join("-")}async function p(e){const t=e.replace(/[\s-]/g,"")
;if(!/^[a-zA-Z0-9]{28}$/.test(t))throw Error("恢复码应为七组，每组四个字符。");const n=t.toUpperCase().replaceAll("O","0").replace(/[IL]/g,"1")
;if([...n].some(e=>!d.includes(e))||d.indexOf(n[0])>7)throw Error("恢复码格式不正确。");let s=0n;for(const e of n.slice(0,26))s=s<<5n|BigInt(d.indexOf(e));const a=new Uint8Array(16);for(let e=15;e>=0;e--){
a[e]=Number(s&255n);s>>=8n}if((await u(a)).replaceAll("-","")!==n)throw Error("恢复码抄写有误。");try{return{auth:await i(a,"recovery-auth"),kek:await i(a,"recovery-wrap",true)}}finally{a.fill(0)}}
async function f(e){return{dek:await t.importKey("raw",e.slice(0,32),"AES-GCM",false,["encrypt","decrypt"]),mack:await t.importKey("raw",e.slice(32),{name:"HMAC",hash:"SHA-256"
},false,["sign","verify"])}}return{defaultIter:r,password:o,wrap:c,unwrap:l,recovery:p,keys:f,code:()=>u(n(16)),salt:()=>s(n(16)),data:()=>n(64)}})();const wc={view:"",overview:null,note:"",
pending:null,invite:null,busy:false};async function bc(e,t){m();const n=await fetch("/api/"+e,{method:t===undefined?"GET":"POST",cache:"no-store",headers:t===undefined?{}:{
"content-type":"application/json"},body:t===undefined?undefined:JSON.stringify(t)});const s=await n.json();if(!n.ok){const e=s.error?.code
;throw Error(e==="locked"?"尝试过多，请在 "+Math.ceil(s.error.retryAfter/60)+" 分钟后重试。":{invalid_credentials:"用户名、凭证或邀请码不正确，或账号已停用。",invalid_reset:"重置已过期，请重新输入恢复码。",no_session:"登录已过期，请刷新后重新登录。",
forbidden:"此账号没有权限。",protected_admin:"不能对管理员执行此操作。",invalid:"请检查输入的格式。",accounts_unavailable:"账号服务暂不可用；仍可在本机记录。"}[e]||"请求失败，请稍后重试。")}return s}async function kc(e,t){const n=await Ue({id:e});try{
await new Promise((e,s)=>{const a=n.transaction("control","readwrite",{durability:"strict"});a.oncomplete=e;a.onabort=()=>s(a.error);a.objectStore("control").put(t,"accountKeys")})}finally{n.close()}}
function xc(){wc.note="";wc.view="";wc.invite=null;wc.overview=null;wc.pending=null}function Sc(e,t,n=""){return'<button class="btn ghost sm" type="button" data-account="'+e+'" '+n+">"+t+"</button>"}
const Ic=(e,t,n="text",s="")=>'<label class="f">'+t+'<input id="ac-'+e+'" type="'+n+'" '+s+"></label>";function Ec(){if(!e)return"";const t=wc.view,n=c
;let s=n?"<p>当前账号：<b>"+L(n.username)+"</b> "+L(n.nickname||"")+"</p>":"<p>用邀请码注册，也可以不登录，继续只存本机。</p>";if(n){try{const e=y.getItem("zwgcb-kdf-ms")
;if(e!==null&&/^\d+$/.test(e))s+='<p id="ac-kdf-time" class="fine">这台设备计算一次密码用时 '+(Number(e)/1e3).toFixed(2)+" 秒</p>"}catch{}}
s+='<p class="fine">账号与访客各有独立的本机记录。登录不会转移访客记录，账号服务也不会自动上传记录。请用「我的记录」备份。</p>'
;if(!t)s+=n?Sc("password","修改密码")+Sc("logout","退出登录")+(n.role==="admin"?Sc("manage","管理账号和邀请码"):""):Sc("login","登录")+Sc("register","用邀请码注册")+Sc("recover","忘记密码");else if(t==="receipt"){
s+="<p>注册成功。这台设备计算一次密码用时 "+(wc.pending.p.ms/1e3).toFixed(2)+' 秒。请抄下七组恢复码，离开后不会再显示。如果密码和恢复码都丢了，云端记录无法解开。</p><code id="ac-receipt">'+L(wc.pending.code)+'</code><label><input type="checkbox" id="ac-ack">我已抄下恢复码</label>'+Sc("ack","继续登录","disabled")
}else if(t==="logout")s+="<p>保留记录退出后，同一浏览器重新登录仍可使用。本机有记录、保留副本或草稿时不能清除。</p>"+Sc("keep","保留这台设备上的记录")+Sc("clear","同时清除这台设备上的记录");else if(t==="manage"&&n?.role==="admin"&&wc.overview){
const e=wc.overview,t=e=>new Date(e).toLocaleDateString("zh-CN")
;s+='<h3>数据库总量</h3><p class="'+(e.db_bytes>4e8?"warn":"fine")+'">'+(e.db_bytes/1e6).toFixed(2)+" / 500 MB</p><h3>邀请码</h3>"+Sc("issue","生成邀请码")
;if(wc.invite)s+="<p>仅本次显示：<code>"+L(wc.invite)+"</code> "+Sc("copy","复制")+"</p>"
;for(const n of e.invites)s+="<p>"+t(n.expires_at)+" 到期 · "+(n.used_by?"已被 "+L(n.used_by)+" 使用":n.revoked?"已撤销":n.expires_at<=Date.now()?"已过期":"未使用 "+Sc("revoke","撤销",'data-id="'+L(n.id)+'"'))+"</p>"
;s+="<h3>用户</h3>";for(const n of e.users){const e='data-id="'+L(n.id)+'"'
;s+='<article class="card"><b>'+L(n.username)+"</b> "+L(n.nickname)+" · "+(n.disabled?"已停用":n.role==="admin"?"管理员":"已启用")+'<p class="fine">注册 '+t(n.created_at)+" · 最近使用 "+t(n.last_seen)+"<br>云端 "+n.doc_count+" 条 · "+n.used_bytes+" B，配额 "+n.quota_bytes/1048576+" MiB</p>"+Sc("quota","改配额",e)+(n.role==="admin"?"":Sc(n.disabled?"enable":"disable",n.disabled?"启用":"停用",e)+Sc("delete","删除账号",e))+"</article>"
}}else{if(t==="register")s+='<p class="warn">同步用的密码和恢复码都丢失，云端记录就无法解开。请妥善保管恢复码。</p>'+Ic("invite","邀请码","password",'autocomplete="off"')
;if(t!=="password")s+=Ic("user","用户名（3–20 位小写字母、数字或下划线）","text",'autocomplete="username" maxlength="20" autocapitalize="none"');if(t==="register")s+=Ic("nick","昵称（可选，最多 12 字）")
;if(t==="recover")s+=Ic("code","恢复码","password",'autocomplete="off"');if(t==="password")s+=Ic("old","当前密码","password",'autocomplete="current-password"')
;s+=Ic("pass",t==="login"?"密码":"新密码（至少 8 位）","password",t==="login"?'autocomplete="current-password"':'autocomplete="new-password"')
;if(t!=="login")s+=Ic("confirm","再输入一次新密码","password",'autocomplete="new-password"');s+=Sc("submit",{login:"登录",register:"注册",password:"保存新密码",recover:"重置密码"}[t])}
if(t&&t!=="receipt")s+=Sc("back","返回");return'<section class="card" id="account-card"><h2 class="stage">账号</h2>'+s+'<p class="fine" role="status" id="ac-note">'+L(wc.note)+"</p></section>"}
function Oc(){const e=N("#account-card");if(e)e.outerHTML=Ec();if(wc.view==="receipt"){const e=N("#account-card"),t=document.createElement("dialog");t.setAttribute("aria-label","抄下恢复码")
;t.append(...e.childNodes);t.addEventListener("cancel",e=>e.preventDefault());e.append(t);t.showModal()}}async function Dc(e,a){if(de)await pt();const i=await bc("auth/login",{username:e,
authKey:a.authKey});try{if(!s(i.user)||i.user.username!==e)throw Error("账号返回异常");const r=await vc.unwrap(a.kek,i.wrapped_keys);try{await kc(i.user.id,await vc.keys(r))}finally{r.fill(0)}m()
;n.setItem(t,JSON.stringify(i.user))}catch{await bc("auth/logout",{});throw Error("无法在这台设备上保存钥匙，未完成登录。")}try{n.setItem("zwgcb-kdf-ms:"+i.user.id,String(a.ms))}catch{}o.abort()
;location.replace("#settings");location.reload()}async function jc(e,s){const i=e=>N("#ac-"+e)?.value||"",r=i("user").trim(),f=i("pass"),y=wc.view,g=vc
;if(["login","register","recover","password","logout","back"].includes(e)){xc();if(e!=="back")wc.view=e;Oc();return}
if(e==="manage"||["issue","revoke","quota","delete","disable","enable","copy"].includes(e)){if(c?.role!=="admin")return;if(e==="copy"){await navigator.clipboard.writeText(wc.invite);return}
wc.invite=null;if(e==="issue")wc.invite=(await bc("admin/invite",{})).code;if(e==="revoke")await bc("admin/revoke",{id:s.dataset.id});if(["quota","delete","disable","enable"].includes(e)){
const I=s.dataset.id,E=wc.overview.users.find(e=>e.id===I),O={action:e,id:I};if(e==="delete"){O.confirm=prompt("永久删除云端数据，无法恢复。请输入用户名 "+E.username+" 确认：");if(O.confirm!==E.username)return}
if(e==="quota"){const D=prompt("新配额（MiB）",String(E.quota_bytes/1048576));if(D===null)return;if(!/^[0-9]+$/.test(D))throw Error("配额须为非负整数。");O.bytes=Number(D)*1048576}await bc("admin/user",O)}
wc.overview=await bc("admin/overview");wc.view="manage";Oc();return}if(e==="keep"||e==="clear"){if(!c)throw Error("请刷新后重试。");const j=de?await pt():null;async function q(){
if(!de||!Oe.db||!navigator.locks||he?.dirty||!d)throw Error("无法确认记录已保存，请选择保留记录退出。");const e=()=>{throw Error("有未上传的记录、保留副本或草稿，请选择保留记录退出。")};const s=({m:t,snap:n})=>{
if(t.previous||Object.keys(t.list).length!==1||Object.keys(n.del).length||Object.values(n.drafts).some(e=>e&&Object.keys(e).length)||ce.some(e=>Object.keys(n.cols[e]).length)||Ye().some(e=>e!==null))e()
};s(j);d();await u;try{await navigator.locks.request(l,{ifAvailable:true},async i=>{if(!i)throw Error("请关闭此账号的其他标签页，再清除本机记录。");s(await pt())
;await Fe(["docs","editions","control"],false,async(t,n,s)=>{Le(s,j.m);if(await Je(t.objectStore("docs").count())||await Je(t.objectStore("editions").count()))e()});de=false;try{
await bc("auth/logout",{});o.abort()}catch(e){de=true;throw e}m();Oe.db.close();try{await new Promise((e,t)=>{const n=indexedDB.deleteDatabase(Se());n.onsuccess=e;n.onerror=()=>t(n.error)})
;for(const e of[ke,xe,T,...Ae,"stream20-claude-history-v1","stream20-claude-tests-v1","stream20-ui","stream20-vault-log","stream20-switch","stream20-source-change","zwgcb-kdf-ms"])n.removeItem(h(e))
}finally{if(a()?.id===c.id)n.removeItem(t);location.reload()}})}catch(e){await p();throw e}}if(e==="clear")return q();await bc("auth/logout",{});o.abort();if(a()?.id===c.id)n.removeItem(t)
;location.reload();return}if(e==="ack"){if(!N("#ac-ack")?.checked)return;return Dc(wc.pending.username,wc.pending.p)}if(e!=="submit")return
;if(y!=="password"&&!/^[a-z0-9_]{3,20}$/.test(r))throw Error("用户名格式不正确。");if(y!=="login"&&(f.length<8||f!==i("confirm")))throw Error("密码至少 8 位，两次输入必须一致。");const v=async(e,t)=>{
const n=await bc("auth/salt?u="+encodeURIComponent(e));return g.password(t,n.kdf_salt,n.kdf_iter)};if(y==="login")return Dc(r,await v(r,f));const w=g.defaultIter,b=g.salt(),k=await g.password(f,b,w)
;let x;try{if(y==="register"){const C=await g.code(),M=await g.recovery(C);x=g.data();await bc("auth/register",{username:r,nickname:i("nick"),invite:i("invite"),kdf_salt:b,kdf_iter:w,
authKey:k.authKey,wrapped_keys:await g.wrap(k.kek,x),recovery_wrapped:await g.wrap(M.kek,x),recoveryAuth:M.auth});wc.pending={code:C,username:r,p:k};wc.view="receipt";Oc();return}if(y==="recover"){
const _=await g.recovery(i("code").trim());const L=await bc("auth/recover/start",{username:r,recoveryAuth:_.auth});x=await g.unwrap(_.kek,L.recovery_wrapped);await bc("auth/recover/finish",{
token:L.token,kdf_salt:b,kdf_iter:w,authKey:k.authKey,wrapped_keys:await g.wrap(k.kek,x)})}else if(y==="password"){const R=await v(c.username,i("old"));const H=await bc("auth/keys",{
currentAuth:R.authKey});x=await g.unwrap(R.kek,H.wrapped_keys);await bc("auth/password",{currentAuth:R.authKey,authKey:k.authKey,kdf_salt:b,kdf_iter:w,wrapped_keys:await g.wrap(k.kek,x)})}xc()
;wc.note="密码已更新，其他设备需要重新登录。";Oc()}finally{x?.fill(0)}}document.addEventListener("change",e=>{if(e.target.id==="ac-ack")N('#account-card [data-account="ack"]').disabled=!e.target.checked})
;document.addEventListener("click",async e=>{const t=e.target.closest?.("[data-account]");if(!t||wc.busy)return;wc.busy=true;t.disabled=true;const n=N("#ac-note");if(n)n.textContent="处理中…";try{
await jc(t.dataset.account,t);if(n?.isConnected)n.textContent=""}catch(e){if(n?.isConnected)n.textContent=e.name==="TypeError"?"连接失败，请检查网络后重试。":e.message}finally{wc.busy=false;t.disabled=false}})
;const Ac={site:3e4,health:2e4,headers:9e4,idle:12e4,firstSignal:15e4,firstText:48e4,progress:18e4,heartbeat:15e3,clientIdle:6e4,chat:6e5,explore:6e5,summary:3e5,hyps:3e5,grace:45e3,attempts:3,
retryBudget:3e4,errorBody:5e3,backoff:600,jitter:250};const qc=["input_tokens","output_tokens","cache_read_input_tokens","cache_creation_input_tokens","cache_hit"]
;const Cc=["end_turn","max_tokens","length","stop_sequence","refusal","tool_use","pause_turn","model_context_window_exceeded"];function Mc(e,t){const n=t?.error||t
;const s=[n?.type,n?.code,n?.message].filter(e=>typeof e==="string").join(" ").toLowerCase()
;if(/insufficient[_ ](funds|balance|credit|quota)|quota[_ ](exceeded|exhausted)|exceeded.*quota|credit balance.*(low|insufficient)|out of credit|额度不足|余额不足/.test(s))return"quota_exceeded"
;if(/context[_ ](window|length)|too many (input )?tokens|prompt is too long|上下文过长/.test(s)||e===413)return"too_large"
;if(/unsupported[_ ](parameter|model)|(?:effort|thinking|output_config|xhigh|max_tokens).*(?:invalid|not supported|unsupported|unknown|not permitted)|(?:invalid|unsupported|unknown).*(?:effort|thinking|output_config|xhigh|max_tokens)/.test(s))return"unsupported"
;if([401,403].includes(e)||/authentication_error|invalid_api_key|permission_error/.test(s))return"provider_auth";if(/rate[_ ]limit|too many requests|请求过于频繁/.test(s))return"rate_limited"
;if(e===429)return"upstream_limited";if(e===400||e===422)return"rejected";return"upstream_error"}function Tc(e){if(e.type==="message_start"&&e.message)return"model"
;if(e.type==="content_block_start"&&e.content_block?.type==="thinking")return"thinking";const t=e.type==="content_block_start"?e.content_block:e.type==="content_block_delta"?e.delta:null
;if(t?.type==="thinking_delta"&&t.thinking)return"thinking";if(["text","text_delta"].includes(t?.type)&&typeof t.text==="string"&&t.text)return"text"
;if(e.type==="message_delta"&&e.delta?.stop_reason)return"model"}async function _c(e,t,n,s=()=>{}){const a=e.getReader(),i=new TextDecoder("utf-8",{fatal:true});let r="",o=false
;const c=()=>a.cancel().catch(()=>{});t.addEventListener("abort",c,{once:true});try{for(;;){t.throwIfAborted();const e=await a.read();t.throwIfAborted();if(e.done)o=true;else if(e.value.length)s()
;try{r+=i.decode(e.value,{stream:!o})}catch{throw{code:"data_error"}}let c;while(c=/\r\n\r\n|\n\r?\n|\r\r(?!\n)/.exec(r)){const e=r.slice(0,c.index).split(/\r\n?|\n/);r=r.slice(c.index+c[0].length)
;const t=e.filter(e=>e.startsWith("data:")).map(e=>e.slice(5).trimStart()).join("\n");if(!t)continue;let s;try{s=JSON.parse(t)}catch{throw{code:"data_error"}}if(typeof s?.type!=="string")throw{
code:"data_error"};if(n(s)===true)return}if(r.length>1048576)throw{code:"data_error"};if(o)throw{code:"incomplete"}}}finally{t.removeEventListener("abort",c);if(!o)c();a.releaseLock()}}const Nc={
chat:"自由对话",explore:"探索",summary:"总结",hyps:"提炼假设",health:"基础检测",probe:"真实模型检测"};const Lc={unknown:"未确认完成",ok:"成功",failed:"失败",partial:"中断",stopped:"主动停止"};const Rc={client:"前端",site:"网站服务端",
access:"授权",relay:"上游",stream:"流式传输",output:"模型输出"};const Hc={start:"开始请求",response:"网站首次响应",authorized:"权限与配置检查通过",attempt:"尝试连接",headers:"上游响应",outcome:"尝试结束",model:"首次模型信号",thinking:"首次思考信号",
text:"首次正文",stop:"收到结束事件",result:"收到提炼结果",hidden:"页面隐藏",visible:"返回前台",offline:"网络离线",finish:"结束"};const Pc={offline:"当前网络不可用，请检查网络连接。",site:"暂时无法连接网站服务。",unauthorized:"请重新确认 Claude 使用权限。",
forbidden:"请重新确认 Claude 使用权限。",no_session:"登录已过期，请重新登录。",identity_changed:"账号已变化，请刷新页面。",accounts_unavailable:"授权服务暂不可用。",provider_auth:"上游拒绝访问，请联系管理员检查服务凭据或权限。",not_configured:"AI 服务配置异常，请联系管理员。",
quota_exceeded:"当前 AI 服务额度不足。",rate_limited:"请求较为频繁，请稍后重试。",upstream_limited:"上游限制了请求，额度或频率原因尚未确认。",unsupported:"当前模型服务不支持所需配置。",too_large:"当前内容过长，请开启新对话或调整材料。",bad_request:"请求格式未通过检查。",
rejected:"上游拒绝了请求，具体原因尚未确认。",redirect:"服务转向异常，请联系管理员。",unreachable:"模型节点无法建立连接。",connect_timeout:"建立连接超时。",headers_timeout:"等待上游首次响应超时。",site_timeout:"等待网站响应超时。",idle_timeout:"上游传输超时。",
link_timeout:"网站数据传输超时。",signal_timeout:"等待首次模型信号超时。",text_timeout:"等待首次正文超时。",progress_timeout:"长时间未收到模型进展。",total_timeout:"本次请求已达到总时限。",upstream_error:"模型服务暂时不可用，请稍后重试。",
network:"上游连接异常，请求是否受理尚未确认。",stream_error:"回复过程中连接中断。",incomplete:"未收到完整结束事件。",data_error:"回复数据接收异常。",max_tokens:"本次回答已达到输出限制，可继续生成。",thinking_limit:"这次想得太久，没来得及回答，请重试",stopped:"已停止生成，回答未完成。",
unknown:"本次请求未完成，原因尚未确认。",mismatch:"测试回复与 OK 不符。",storage:"本机保存失败，本次请求未发送。"};const Bc=e=>e==="primary"?"主节点":e==="backup"?"备用节点":"未获取";const zc=e=>Number.isSafeInteger(e)&&e>=0?e:undefined
;const Uc=(e,t)=>typeof e==="string"&&Object.hasOwn(t,e)?e:undefined;const Jc=e=>typeof e==="string"&&/^claude-(?:sonnet|opus|haiku)-\d{1,2}(?:[.-]\d{1,2})?(?:-\d{8})?$/.test(e)?e:undefined
;const Fc=e=>typeof e==="string"&&/^REQ-[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(e)?e:undefined;function Wc(e){if(e?.v!==1||!Fc(e.id)||!Uc(e.mode,Nc)||!zc(e.start)||e.start>864e13)return
;const t={v:1,id:e.id,mode:e.mode,start:e.start,result:Uc(e.result,Lc)||"unknown",model:Jc(e.model),returned:Jc(e.returned),summaryModel:Jc(e.summaryModel),
effort:["medium","high","xhigh"].includes(e.effort)?e.effort:undefined,code:Uc(e.code,Pc),stage:Uc(e.stage,Rc),stopReason:Cc.includes(e.stopReason)?e.stopReason:undefined}
;for(const n of["end","elapsed","status","max","response","firstSignal","firstText","after",...qc])t[n]=zc(e[n])
;for(const n of["online","configured","sent","thinking","ended","partial","authorized","stream","backup","cache_hit"])if(typeof e[n]==="boolean")t[n]=e[n]
;t.events=(Array.isArray(e.events)?e.events:[]).filter(e=>Uc(e?.name,Hc)&&zc(e.ms)!=null).slice(-48).map(e=>({name:e.name,ms:e.ms,n:zc(e.n)}))
;t.attempts=(Array.isArray(e.attempts)?e.attempts:[]).slice(0,3).filter(e=>["primary","backup"].includes(e?.node)).map(e=>{const t={node:e.node,code:Uc(e.code,Pc)}
;for(const n of["n","status","ms","duration","delay","after","start","wait"])t[n]=zc(e[n]);return t});return t}
const Kc=e=>["health","probe"].includes(e)?"stream20-claude-tests-v1":"stream20-claude-history-v1";const Vc=new Map;let Yc=false;function $c(e="chat"){if(o.signal.aborted)return[];const t=Kc(e)
;let n=[];try{n=JSON.parse(y.getItem(t)||"[]").map(Wc).filter(Boolean)}catch{Yc=true}const s=new Map(n.map(e=>[e.id,e]));for(const e of Vc.values())if(Kc(e.mode)===t)s.set(e.id,e)
;return[...s.values()].sort((e,t)=>t.start-e.start).slice(0,30)}function Gc(e){if(o.signal.aborted||e.cleared)return;const t=Wc(e);if(!t)return;const n=Kc(e.mode)
;const s=[t,...$c(e.mode).filter(e=>e.id!==t.id)].sort((e,t)=>t.start-e.start).slice(0,30);try{y.setItem(n,JSON.stringify(s));Vc.delete(e.id)}catch{Yc=true;Vc.set(e.id,t)
;if(Vc.size>60)Vc.delete(Vc.keys().next().value)}}function Xc(e,t,n){const s=Math.max(0,Date.now()-e.start);if(e.events.length<32||!["hidden","visible"].includes(t))e.events.push({name:t,ms:s,n:n})
;Gc(e)}function Qc(e){const t=e.split("/").pop();const n={v:1,id:"REQ-"+crypto.randomUUID(),mode:t,start:Date.now(),online:navigator.onLine,result:"unknown",attempts:[],events:[]}
;if(!["health","probe"].includes(t))ai.diag=n;Xc(n,"start");return n}function Zc(){for(const e of["chat","health"])y.removeItem(Kc(e));Vc.clear();Yc=false
;for(const e of[ai.request,ai.hypRequest,chat.request,ai.test])if(e?.diag)e.diag.cleared=true;ai.diag=null}const el=e=>e==null?"未获取":new Date(e).toLocaleString("zh-CN",{hour12:false})
;const tl=e=>e==null?"未获取":(e/1e3).toFixed(3)+" 秒";const nl=e=>e==null?"未获取":e?"是":"否";function sl(e){const t=Wc(e);if(!t)return""
;const n=t.attempts,s=n.at(-1),a=t.mode==="health",i=!a&&t.mode!=="hyps";const r=e=>e==null?"未获取":e?"正常":"异常"
;const o=[["请求编号",t.id],["类型",Nc[t.mode]],["结果",Lc[t.result]],["开始",el(t.start)],["结束",el(t.end)],...t.code?[["故障阶段",Rc[t.stage]],["错误分类",t.code],["说明",Pc[t.code]]]:[],["浏览器联网信号",r(t.online)],["网站 HTTP",t.status],["网站服务",r(t.status!=null?t.status<500:t.code==="site"?false:undefined)],["Claude 权限",r(t.authorized)],["服务配置",r(t.configured)],["模型调用",a?"未检测":t.result==="ok"?"正常":t.firstText!=null?"已收到正文":t.stage==="relay"?"异常":undefined],["收到有效流事件",i?nl(t.stream):"未检测"],["收到结束事件",i?nl(t.ended):"未检测"],["完整回复",a?"未检测":t.result==="ok"?"正常":t.firstText!=null?"异常":"未获取"],["结束原因",t.code||t.stopReason],["模型停止原因",t.stopReason],["收到思考信号",nl(t.thinking)],["已保留部分内容",nl(t.partial)],[a?"对话模型":"请求模型",t.model],...a?[["总结模型",t.summaryModel],["备用配置",nl(t.backup)]]:[],["返回模型",t.returned],["项目要求强度",t.mode==="summary"?"high":t.mode==="hyps"?"medium":"xhigh"],["服务端配置强度",t.effort],["发起上游调用的强度",t.sent?t.effort:undefined],["上游确认生效强度",undefined],["最大输出 Token",t.max],["连接耗时",undefined],["网站首次响应",tl(t.response)],["首次模型信号",tl(t.firstSignal)],["首次正文",tl(t.firstText)],["总耗时",tl(t.elapsed)],...qc.map(e=>[e,t[e]]),["当前节点",Bc(s?.node)],["上游 HTTP",s?.status],["自动重试",n.length?n.length-1:undefined],["切换备用后成功",n.some(e=>e.node==="backup")?nl(s.node==="backup"&&t.result==="ok"):"未切换"],["服务建议等待",tl(t.after)]]
;const c=n.map(e=>["第 "+e.n+" 次",Bc(e.node)+" · HTTP "+(e.status??"未获取")+" · 上游首响应 "+tl(e.ms)+" · "+(e.code||Lc[t.result])+" · 耗时 "+tl(e.duration)+(e.delay!=null?" · 计划等待 "+tl(e.delay):"")+(e.wait!=null?" · 实际等待 "+tl(e.wait):"")+(e.after!=null?" · Retry-After "+tl(e.after):"")])
;const l=t.events.map(e=>["+"+tl(e.ms),Hc[e.name]+(e.n?" · 第 "+e.n+" 次 "+Bc(n[e.n-1]?.node):"")]);return[...o,...c,...l].map(([e,t])=>e+"  "+(t??"未获取")).join("\n")}function al(e){
if(e.firstText)return"";const t=Math.max(0,Math.floor((Date.now()-e.diag.start)/1e3));return(e.phase||"正在连接")+" · "+t+" 秒"+(t>=60?"。本次响应耗时较长，可继续等待或停止生成。":"")}function il(e){
return'<span class="fine" data-claude-status="'+e.diag.id+'">'+L(al(e))+"</span>"}function rl(e){if(e.result==="unknown")return"未确认完成，请检查已收到的内容。"
;if(e.attempts?.length>1&&new Set(e.attempts.map(e=>e.node)).size===2&&e.attempts.every(e=>["unreachable","connect_timeout"].includes(e.code)))return"主备节点均未能建立连接，请稍后重试。"
;const t=e.partial&&e.result==="partial"&&e.code!=="max_tokens"?"已保留收到的内容。":"";return(Pc[e.code]||"")+t+(e.code==="rate_limited"&&e.after?"建议等待 "+Math.ceil(e.after/1e3)+" 秒。":"")}function ol(){
return!!(ai.restoring||ai.request||ai.hypRequest||ai.test||typeof chat!=="undefined"&&chat.request)}function cl(e){
return window.confirm((e?"将参考原问题、材料和已收到的正文发起新请求续写，可能出现重复。":"将按原问题和当时的材料重新请求，原请求可能已被受理。")+"可能产生新的 API 调用费用。是否继续？")}function ll(e,t){if(!e)return t;if(e.length>=12&&t.startsWith(e))return t
;const n=e.slice(-4096);if(t.length>=12){const s=t.slice(0,12);for(let a=n.indexOf(s);a>=0;a=n.indexOf(s,a+1)){if(t.startsWith(n.slice(a)))return e+t.slice(n.length-a)}}return e+t}
function dl(e,t,n,s){const a=t?.generation;const i={id:e.id,version:n?a.version||a.id:e.id,state:"unknown"};if(n)i.contributors=[...a.contributors||[],a.id].slice(-29)
;if(a?.previous)i.previous=Y(a.previous);else if(!n&&a&&(t.content||t.text)){const{base:e,hyps:n,...r}=a;i.previous={text:t.content||t.text,generation:Y(r)};if(t.at)i.previous.at=t.at
;if(t.stopReason)i.previous.stopReason=t.stopReason;if(s)i.previous.cards=Y(s)}return i}function ul(e){return typeof e.previous==="string"?{text:e.previous,generation:{
id:"legacy-"+crypto.randomUUID(),state:"unknown"}}:Y(e.previous)}function pl(e){return!!e.generated?.trim()&&e.text!==e.prefix}function fl(e){return!o.signal.aborted&&c?.id===e.owner}function ml(e,t){
e.messages.push({role:"assistant",content:t},{role:"user",content:"请紧接上文自然续写，不要重复已有文字。"})}function hl(e,t){for(const n of qc)if(zc(t?.[n])!=null)e[n]=t[n]
;if(typeof t?.cache_hit==="boolean")e.cache_hit=t.cache_hit}function yl(e,t,n){if(n.type==="error")throw{code:Mc(200,n)};const s=Tc(n),a=Math.max(0,Date.now()-t.start);if(n.type==="message_start"){
e.model=t.returned=Jc(n.message?.model);e.createdTokens=zc(n.message?.usage?.cache_creation_input_tokens)||0;hl(t,n.message?.usage)}if(n.type==="message_delta"){hl(t,n.usage)
;const s=n.delta?.stop_reason;if(s!=null){const n=Cc.includes(s)?s:"unknown";if(e.stopReason&&e.stopReason!==n)throw{code:"data_error"};e.stopReason=t.stopReason=n}}if(n.type==="message_stop"){
e.ended=t.ended=true;Xc(t,"stop");return}if(!s)return;t.stream=true;if(t.firstSignal==null){t.firstSignal=a;Xc(t,"model")}const i=n.content_block||n.delta;if(s==="thinking"){
if(typeof i.thinking==="string")e.thinking+=i.thinking;e.phase="正在思考";if(!t.thinking){t.thinking=true;Xc(t,"thinking")}}if(s==="text"){if(t.firstText==null){t.firstText=a
;e.firstText=performance.now()||1;Xc(t,"text")}e.generated=(e.generated||"")+i.text;e.text=ll(e.prefix,e.generated);return true}}function gl(e,t){
const n=e.diag,s=n.attempts.at(-1),a=Date.now()-n.start;if(t.step==="authorized"){n.configured=n.authorized=true;n.model=Jc(t.model);n.max=t.max;n.effort=t.effort;e.phase="正在等待响应"
}else if(t.step==="attempt"){if(s?.delay!=null)s.wait=zc(t.wait);n.attempts.push({n:t.n,node:t.node,start:a});n.after=undefined;n.sent=true
;e.phase=t.n===1?"正在等待响应":(t.node==="backup"?"正在尝试备用连接":"正在重新连接")+" · 第 "+(t.n-1)+" 次"}else if(t.step==="headers"&&s){s.status=t.status;s.ms=t.ms;e.phase="正在等待响应"}else if(t.step==="outcome"&&s){
Object.assign(s,{code:t.code,delay:t.delay,after:t.after,duration:t.duration});n.after=t.after
;if(t.delay!=null)e.phase=(t.code==="rate_limited"?"请求较为频繁，等待重试":t.next==="backup"?"正在尝试备用连接":"正在重新连接")+" · 第 "+t.n+" 次"}else if(t.step==="failure")throw{code:Uc(t.code,Pc)||"unknown"};else return
;Xc(n,t.step,t.n)}async function vl(e,t,n=()=>{}){const s=e.diag,a=s.mode,i=a==="health",r=a==="probe",c=r?"chat":a;const l=AbortSignal.any([o.signal,e.ctl.signal]);let d,u,p,f="client",m,h=()=>{}
;const y=t=>{if(!l.aborted){e.failure=t;e.ctl.abort()}};const g=(e,t)=>setTimeout(()=>y(t),e);const refresh=()=>{const t=N('[data-claude-status="'+s.id+'"]');if(t)t.textContent=al(e)};const v=()=>{
refresh();u=setTimeout(v,1e3)};const w=()=>{const t=document.visibilityState==="hidden";if(t)e.flush?.();Xc(s,t?"hidden":"visible");refresh()};const b=()=>{Xc(s,"offline");y("offline")};let k=false,x
;const I=()=>{k=true;e.flush?.();clearTimeout(x);x=setTimeout(()=>{k=false},1500)};const E=()=>{e.flush?.();e.unconfirmed=true;e.ctl.abort()};const O=()=>{
if(s.response!=null&&document.visibilityState==="visible")j(Ac.clientIdle)};const D=()=>e.flush?.();const j=e=>{clearTimeout(d);d=g(e,"link_timeout")};const q=()=>l.throwIfAborted();try{q()
;if(navigator.onLine===false)throw{code:"offline"};const o=i?undefined:JSON.stringify(t);if(o&&(new TextEncoder).encode(o).length>(c==="chat"?262144:65536))throw{code:"too_large"};f="site"
;document.addEventListener("visibilitychange",w);document.addEventListener("visibilitychange",O);document.addEventListener("freeze",D);window.addEventListener("offline",b)
;window.addEventListener("pagehide",E);window.addEventListener("beforeunload",I);if(!i)h=md(e);v();p=g(i?Ac.health:Ac[c]+Ac.grace,i?"site_timeout":"total_timeout");d=g(Ac.site,"site_timeout")
;const u=Ml("/api/"+c,{cache:"no-store",method:i?"GET":"POST",headers:{"x-ai-protocol":"1","x-ai-request-id":s.id,...i?{}:{"Content-Type":"application/json"}},body:o,signal:l});let y
;const k=new Promise((e,t)=>{y=()=>t(l.reason);l.addEventListener("abort",y,{once:true})});let x;try{x=await Promise.race([u,k])}finally{l.removeEventListener("abort",y)}q();s.status=x.status
;s.response=Date.now()-s.start;Xc(s,"response");j(Ac.clientIdle);e.phase="正在等待响应";refresh();if(!x.ok){const e=await x.json().catch(()=>null)
;const t=Uc(e?.error?.code,Pc)||(x.status===413?"too_large":"site");if(["forbidden","unauthorized","no_session","identity_changed","accounts_unavailable"].includes(t))f="access"
;if(["forbidden","unauthorized","no_session"].includes(t))s.authorized=false;if(t==="not_configured"){s.authorized=true;s.configured=false}
if(/^\d+$/.test(x.headers.get("retry-after")))s.after=Number(x.headers.get("retry-after"))*1e3;throw{code:t}}const C=x.headers.get("x-ai-protocol")==="1";if(i){const e=await x.json();q()
;if(!e.ok||!e.chat||!e.summary)throw{code:"not_configured"};s.configured=s.authorized=true;s.model=Jc(e.chat.model);s.summaryModel=Jc(e.summary.model);s.effort=e.chat.effort;s.max=e.chat.max
;s.backup=e.backup;ai.models=e.models;Xc(s,"authorized")}else if(a==="hyps"&&!C){m=await x.json();q()}else{if(!x.body||!x.headers.get("content-type")?.includes("text/event-stream"))throw{
code:"data_error"};f="relay";await _c(x.body,l,t=>{q();if(C){if(t.type!=="journal")throw{code:"data_error"};if(t.step==="result"&&a==="hyps"){m=t.result;s.returned=Jc(t.model);hl(s,t.usage)
;s.stopReason="end_turn";Xc(s,"result");return true}if(t.step!=="model"){gl(e,t);refresh();return}t=t.event}f="stream";s.ended??=false;s.thinking??=false;if(yl(e,s,t)){if(!e.painted){e.painted=true
;refresh()}n()}else if(!e.firstText)refresh();return e.ended},()=>j(Ac.clientIdle));q()}if(a==="hyps"){
if(!Array.isArray(m?.hyps)||m.hyps.length>3||m.hyps.some(e=>typeof e?.text!=="string"||!e.text.trim()||e.text.length>300||typeof e.why!=="string"||!e.why.trim()||e.why.length>600))throw{
code:"data_error"}}else if(!i){f="output";if(!e.ended)throw{code:"incomplete"};if(["max_tokens","length"].includes(e.stopReason))throw{code:e.generated?.trim()?"max_tokens":"thinking_limit"}
;if(e.stopReason==="model_context_window_exceeded")throw{code:"too_large"};if(!pl(e)||!(e.stopReason==="end_turn"||a!=="summary"&&e.stopReason==="stop_sequence"))throw{code:"data_error"}
;if(r&&e.generated.trim()!=="OK")throw{code:"mismatch"}}s.result="ok";return m}catch(t){s.code=e.stopped?"stopped":e.failure||Uc(t?.code,Pc)||(f==="site"?"site":f==="stream"?"stream_error":"unknown")
;if(e.unconfirmed||k||o.signal.aborted){s.result="unknown";delete s.code}else if(e.stopped)s.result="stopped";else{
s.stage=s.code==="offline"?"client":["incomplete","data_error","idle_timeout","stream_error","link_timeout"].includes(s.code)?"stream":f
;s.result=e.generated&&!r||["incomplete","stream_error"].includes(s.code)?"partial":"failed";if(["incomplete","stream_error"].includes(s.code))s.ended=false
;if(s.stage==="stream"&&s.stream==null&&s.attempts.at(-1)?.status===200)s.stream=false}if(!r&&e.generated)s.partial=true}finally{clearTimeout(u);clearTimeout(d);clearTimeout(p);h()
;document.removeEventListener("visibilitychange",w);document.removeEventListener("visibilitychange",O);document.removeEventListener("freeze",D);window.removeEventListener("offline",b)
;window.removeEventListener("pagehide",E);window.removeEventListener("beforeunload",I);clearTimeout(x);e.ctl.abort();if(s.result!=="unknown"){s.end=Date.now();s.elapsed=Math.max(0,s.end-s.start)}
const t=s.attempts.at(-1);if(t&&s.elapsed!=null)t.duration??=Math.max(0,s.elapsed-t.start);if(s.result==="unknown")Gc(s);else Xc(s,"finish")}}function wl(e,t="查看诊断"){
return Fc(e)?'<button type="button" class="linkbtn" data-claude="'+e+'">'+t+"</button>":""}function bl(e){if(!e)return"";let t=wl(e.id)||'<span class="fine">该回答对应的诊断记录已不在当前保存范围内。</span>'
;if(e.version&&e.version!==e.id){t+=wl(e.version,"初始生成诊断");const n=(e.contributors||[]).filter(t=>t!==e.version)
;if(n.length)t+="<details><summary>此前续写诊断</summary>"+n.map((e,t)=>wl(e,"续写 "+(t+1))).join("")+"</details>"}return t+wl(e.lastFailure,"最近失败诊断")}function kl(e,t,n){const{id:s,previous:a}=t
;const i=(t,n)=>'<button type="button" class="linkbtn" data-act="'+e+'Recover" data-id="'+L(s)+'" data-op="'+n+'">'+t+"</button>"
;return'<div class="claude-actions">'+(n?i("继续生成","continue"):"")+i(n?"重新生成":"重试","retry")+(a?i("恢复原回答","restore"):"")+bl(t)+"</div>"}function xl(){if(!e)return""
;return'<section class="card" id="'+(Cl?"settings-ai":"settings-claude")+'" ><h2 class="stage">Claude 服务</h2><button type="button" class="btn ghost sm" data-claude="open">服务状态与故障诊断</button></section>'
}function Sl(e){if(!e)return'<p class="fine">该回答对应的诊断记录已不在当前保存范围内，可能已清空或超过保留上限。</p>';let t="";return'<dl class="claude-facts">'+sl(e).split("\n").map(e=>{
const n=e.indexOf("  "),s=e.slice(0,n),a=e.slice(n+2);const i={"浏览器联网信号":"连接与输出","请求模型":"模型配置","对话模型":"模型配置","连接耗时":"阶段耗时",input_tokens:"用量与节点","第 1 次":"节点尝试"
}[s]||(s.startsWith("+")&&t!=="时间线"?"时间线":"");if(i)t=i;return(i?"</dl><h3>"+i+'</h3><dl class="claude-facts">':"")+"<dt>"+L(s)+"</dt><dd>"+L(a)+"</dd>"}).join("")+"</dl>"}const Il={filter:"all",
query:"",current:null};function El(e){return(Il.filter==="all"||e.result===Il.filter)&&e.id.toLowerCase().includes(Il.query.toLowerCase())}function Ol(e){
return e.map(e=>'<button type="button" class="claude-row" data-claude="'+e.id+'"><span>'+Nc[e.mode]+" · "+Lc[e.result]+"</span><small>"+el(e.start)+" ›</small><small>"+L(rl(e)||tl(e.elapsed))+(e.attempts.some(e=>e.node==="backup")?" · 经过备用节点":"")+"</small></button>").join("")||'<p class="fine">暂无记录</p>'
}function Dl(e){const t=N("#claude-center"),n=$c(),s=$c("health");const a=(e,t)=>'<button type="button" class="linkbtn" data-claude="'+e+'">'+t+"</button>"
;const i=e=>'<div class="row"><h2 class="stage">'+e+"</h2>"+a("close","关闭")+"</div>";const r=[...n,...s].find(t=>t.id===e);Il.current=e;if(e){
t.innerHTML=i("请求详情")+'<div class="claude-actions">'+a("back","‹ 请求历史")+(r?a("copy","复制本条诊断"):"")+"</div>"+Sl(r)}else{const e=ai.test
;t.innerHTML=i("Claude 服务诊断")+"<h3>最近业务请求</h3>"+Ol(n.slice(0,1))+'<h3>连接检测</h3><p class="fine">基础检测仅检查网站、权限与配置，不调用模型。真实检测只发送「只回复 OK」，可能产生费用。</p>'+'<div class="claude-actions">'+(e?il(e)+a("stop","停止检测"):a("health","基础检测")+a("probe","真实模型检测"))+"</div>"+Ol(s.slice(0,1))+(s.length>1?"<details><summary>更多检测记录</summary>"+Ol(s.slice(1))+"</details>":"")+'<h3>请求历史 · 本机最近 30 次</h3><div class="claude-actions"><select aria-label="筛选请求" id="claude-filter">'+Object.entries({
all:"全部",...Lc
}).map(([e,t])=>'<option value="'+e+'"'+(e===Il.filter?" selected":"")+">"+t+"</option>").join("")+'</select><input id="claude-search" placeholder="按请求编号查找" aria-label="请求编号" value="'+L(Il.query)+'"></div>'+'<div class="claude-actions">'+a("batch","复制筛选结果")+a("clear","清空诊断记录")+'</div><div id="claude-list">'+Ol(n.filter(El))+"</div>"
;const r=()=>{Il.filter=N("#claude-filter").value;Il.query=N("#claude-search").value.trim();N("#claude-list").innerHTML=Ol(n.filter(El))};N("#claude-filter").onchange=r;N("#claude-search").oninput=r}
if(Yc)t.insertAdjacentHTML("afterbegin",'<p class="ai-error">本机诊断存储异常，部分记录可能仅本次可见。</p>');if(!t.open)t.showModal();t.scrollTop=0}async function jl(e){if(ol()||o.signal.aborted)return
;if(e==="probe"&&!window.confirm("真实模型检测将发送一次简短的 Claude 请求，可能产生少量 API 调用费用。继续吗？"))return;const t=ai.test={ctl:new AbortController,text:"",thinking:"",diag:Qc(e)};Dl();try{await vl(t,e==="probe"?{
messages:[{role:"user",content:"只回复 OK"}]}:null)}finally{ai.test=null;if(N("#claude-center").open&&!o.signal.aborted&&!Il.current)Dl(t.diag.id)}}document.addEventListener("click",async e=>{
const t=e.target.closest?.("[data-claude]")?.dataset.claude;if(!t||o.signal.aborted)return;e.preventDefault();const n=N("#claude-center");if(t==="close")n.close();if(t==="open"){Il.filter="all"
;Il.query="";Dl()}if(t==="back")Dl();if(Fc(t))Dl(t);if(t==="health"||t==="probe")await jl(t);if(t==="stop"&&ai.test){ai.test.stopped=true;ai.test.ctl.abort()}
if(t==="clear"&&window.confirm("清空本机本账号的业务诊断和检测记录？聊天、复盘和设置会保留。")){try{Zc();Dl()}catch{re("清空失败，请检查存储权限。")}}if(t==="copy"||t==="batch"){
const e=t==="batch"?$c().filter(El):[...$c(),...$c("health")].filter(e=>e.id===Il.current);if(!e.length)return re("没有可复制的记录。");const s=e.map(sl).join("\n\n——\n\n");try{
await navigator.clipboard.writeText(s);if(n.open)n.querySelector('[data-claude="'+t+'"]').textContent="已复制 "+e.length+" 条"}catch{if(n.open){const e=document.createElement("textarea");e.readOnly=true
;e.value=s;n.prepend(e);e.select()}}}});o.signal.addEventListener("abort",()=>{Vc.clear();ai.diag=null;ai.test?.ctl.abort();N("#claude-center")?.replaceChildren?.()})
;N("#claude-center")?.addEventListener("close",()=>{if(ai.test){ai.test.stopped=true;ai.test.ctl.abort()}});const Al=Pc
;const ql=[["review","当天复盘"],["preds","预测"],["caps","随手记"],["events","单件复盘"],["archives","对话存档"],["hyps","当天关联的假设"],["timeline","时序"]];const ai={sessions:new Map,date:null,models:null,request:null,
confirm:null,texts:new Map,diag:null,hypResults:new Map,hypRequest:null};let Cl=v;function Ml(e,t){const n=AbortSignal.any([o.signal,t.signal]);return fetch(e,{...t,signal:n,headers:{...t.headers,
"x-journal-owner":c?.id||"guest"}})}if(e&&!Cl)document.documentElement?.classList.add("journal-no-ai");function Tl(e=ai.date){if(!ai.sessions.has(e)){
const t=ge["ai-explore:"+e]||{},n=Array.isArray(t.messages)?t.messages.filter(e=>["user","assistant"].includes(e.role)&&typeof e.content==="string"):[];let s=typeof t.input==="string"?t.input:""
;if(n.at(-1)?.role==="user"&&!s)s=n.pop().content;ai.sessions.set(e,{date:e,tab:"summary",messages:n,input:s,materials:t.materials||null,selection:t.selection||null,
contextSummary:t.contextSummary||"",roundModel:t.model||"",roundId:t.id||V(),consent:null,summaryPreview:ge["ai-summary:"+e]?.text||null,summaryNotice:"",exploreNotice:n.length||s?"已恢复本机草稿":"",
summaryError:"",exploreError:"",retry:null,tokens:0})}return ai.sessions.get(e)}function _l(){return Object.assign({review:true,preds:true,caps:true,events:false,timeline:false,archives:false,
hyps:false},Ra.aiMaterials||{})}function Nl(e){const t=e.evening;if(!t)return"";const n=t.raw||{},s=[],a=(e,t)=>{if(t)s.push(e+"："+String(t))};if(t.mode==="min"){a("不一样的一刻",n.q1);a("在乎的",n.q2)}else{
const e=n.A||{},t=n.C||{},s=n.E||{};a("时间最多的三块",[e.b0,e.b1,e.b2].filter(Boolean).join(" / "));a("主动做的事",e.self);a("意外回看",n.surprise)
;[["那一刻","fact"],["脑子里的原话","quote"],["身体感觉","body"],["做了什么","did"],["在乎的","care"],["第三人称回看","third"]].forEach(([e,n])=>a(e,t[n]));a("明天留意",s.watch);a("明天的预测",s.tmr)}a("写下的假设",t.D&&t.D.text)
;return s.join("\n")}function Ll(e){const t=S.days[e]||$(e),n=Ft(e),s=Kt(e),a=new Set;(t.preds||[]).forEach(e=>{if(e.hid)a.add(e.hid)});(t.caps||[]).forEach(e=>{if(e.hyp)a.add(e.hyp)})
;if(t.evening&&t.evening.D&&t.evening.D.hid)a.add(t.evening.D.hid);n.forEach(e=>{if(e.Dres&&e.Dres.hid)a.add(e.Dres.hid)})
;const i=Object.values(S.hyps).filter(t=>a.has(t.id)||(t.ev||[]).some(t=>t.date===e));return{timeline:Wr(t,e),review:Nl(t),preds:(t.preds||[]).map(e=>({text:e.text||"",result:e.result||"",
actual:e.actual||""})),caps:(t.caps||[]).filter(t=>Ja(e,t)).map(e=>({time:J(e.at),fact:e.fact||"",emos:e.emos||[],inten:e.inten||0,quote:e.quote||"",care:e.care||""})),events:n.map(Ui).join("\n\n"),
archives:s.map(e=>{const t=e.data||{},n=t.summary||{},s=t.deep_dive||{};return[n.headline,...n.points||[],s.moment,...s.timeline||[],...t.open_questions||[]].filter(Boolean).join("\n")}).join("\n\n"),
hyps:i.map(e=>({no:e.no||0,text:ee(e),sup:Pt(e,"sup"),con:Pt(e,"con")}))}}function Rl(e,t){const n=Ll(e),s=[];["review","events","archives"].forEach(e=>{
if(t[e]&&n[e])s.push(ql.find(t=>t[0]===e)[1]+"\n"+n[e])});return{...t.timeline?{timeline:n.timeline}:{},review:s.join("\n\n"),preds:t.preds?n.preds:[],caps:t.caps?n.caps:[],hyps:t.hyps?n.hyps:[]}}
function Hl(e){if(e.materials){const t=e.materials
;return[t.timeline?.length?"时序 "+t.timeline.length+" 项":"",t.review?"当天文字材料":"",t.preds.length?"预测 "+t.preds.length+" 条":"",t.caps.length?"随手记 "+t.caps.length+" 条":"",t.hyps.length?"当天关联假设 "+t.hyps.length+" 条":""].filter(Boolean).join("、")+"（本轮已固定）"
}const t=e.selection||_l(),n=Ll(e.date)
;return ql.filter(([e])=>t[e]&&(typeof n[e]==="string"?n[e].length:n[e].length)).map(([e,t])=>t+(Array.isArray(n[e])?" "+n[e].length+" 条":"")).join("、")||"尚未选择材料"}function Pl(e,t,n,s=[]){
const a=n.map(e=>({role:e.role,content:e.content,...e.partial?{partial:true}:{},...e.stopReason?{stopReason:e.stopReason}:{},...e.generation?{generation:Y(e.generation)}:{}}))
;const i=s.find(t=>t.id===e);if(i){if(JSON.stringify(i.messages)===JSON.stringify(a))return i;e=crypto.randomUUID()}return{id:e,at:(new Date).toISOString(),model:t||"",messages:a}}function Bl(e){
if(!e.messages.length&&!e.input){delete ge["ai-explore:"+e.date];return qt()}const t=ai.request&&ai.request.session===e&&ai.request.mode==="explore"&&!ai.request.finished?ai.request:null
;const n=Y(e.messages).concat(t?[{role:"assistant",content:t.text,partial:true,generation:Y(t.generation)}]:e.retry?.generation?[{role:"assistant",content:"",partial:true,
generation:Y(e.retry.generation)}]:[]);const s=S.days[e.date]?.ai?.explores;if(s?.some(t=>t.id===e.roundId)&&(!t||pl(t))){e.roundId=Pl(e.roundId,e.roundModel,n,s).id}ge["ai-explore:"+e.date]={
id:e.roundId,messages:n,input:e.input,materials:Y(e.materials),selection:Y(e.selection),contextSummary:e.contextSummary,model:e.roundModel};const a=qt();if(!a)e.exploreNotice="草稿未存成功，请先保留页面。";return a
}function zl(e){const t=S.days[e]||{}
;return!!(t.tl?.length||t.tlShort?.length||t.plan?.length||t.evening||(t.preds||[]).length||(t.caps||[]).length||Ft(e).length||Kt(e).length||t.ai||ge["ai-explore:"+e]||ge["ai-summary:"+e])}
function Ul(e){if(!e)return"还没总结";if(e.stopped)return"上次总结已停止";if(["max_tokens","length"].includes(e.stopReason))return"上次总结已截断";return e.generation?.state==="ok"?"已总结":"已有总结"}function Jl(e){
if(!zl(e))return"";if(!Cl)return'<button type="button" class="ai-entry" data-act="aiOpen" data-key="'+e+'">和 Claude 聊一聊</button>'
;const t=(S.days[e]||{}).ai||{},n=(t.explores||[]).length,s=Ul(t.summary)+(n?" · 探索 "+n+" 次":"");const a=ge["ai-explore:"+e]
;return'<button type="button" class="ai-entry" data-act="aiOpen" data-key="'+e+'"><span>和 Claude 聊一聊</span><small>'+(a?"继续探索草稿":!navigator.onLine?"离线阅读":!t.summary&&!n?"还没聊过":s)+'</small><span aria-hidden="true">›</span></button>'
}function Fl(e,t,n=""){ai.texts.set(e,String(t||""));return'<div class="ai-prose '+n+'" id="'+e+'"></div>'}function Wl(e){if(!Cl)return"";const t=(S.days[e]||{}).ai&&S.days[e].ai.summary
;if(!t||!t.text)return""
;return'<button type="button" class="ai-summary-link" data-act="aiOpen" data-key="'+e+'" aria-label="阅读 AI 总结"><span class="ai-eyebrow">Claude 的总结'+" · "+Ul(t)+"</span>"+Fl("ai-card-summary",t.text,"ai-six-lines")+'<span class="ai-summary-foot">查看总结 <span aria-hidden="true">›</span></span></button>'
}function Kl(e,t){if(!e)return;const n=document.createDocumentFragment();String(t||"").split(/\n\s*\n/).forEach(e=>{const t=document.createElement("p");t.textContent=e;n.append(t)})
;e.replaceChildren(n)}function Vl(){_d();ai.texts.forEach((e,t)=>Kl(document.getElementById(t),e));if(fe==="ai")Yl()}function Yl(){const e=ai.request;if(!e||fe!=="ai"||e.session.date!==ai.date)return
;const t=N("#ai-live-"+e.mode);if(!t)return;const n=window.innerHeight+window.scrollY>=document.documentElement.scrollHeight-160;Kl(t,e.text);t.classList.toggle("is-streaming",true)
;if(n&&e.mode==="explore")N("#ai-stream-anchor")?.scrollIntoView({block:"nearest",behavior:"auto"})}function $l(){render(true)}function Gl(e,t="summary"){if(!Cl||!te(e))return
;if(ai.request)ai.request.ctl.abort();ai.date=e;Tl(e).tab=t;me=e;const n="#ai?day="+e;if(location.hash===n){fe="ai";$l()}else location.hash=n}function Xl(e){
return["max_tokens","length"].includes(e?.stopReason)?'<p class="fine" role="status">回答到上限被截断了</p>':e?.partial?'<p class="fine">未完成</p>':""}function Ql(e,t){
const n=t==="summary",s=n?ge["ai-summary:"+e.date]:e.messages.at(-1);const a=!n&&e.retry?e.retry.generation:s?.generation,i=ai.request?.session===e&&ai.request.mode===t;let r=e[t+"Error"],o=""
;if(!i&&a&&a.state!=="ok"){const i=$c().find(e=>e.id===(a.lastFailure||a.id));r||=i&&i.result!=="ok"?rl(i):a.state==="stopped"?"已停止生成。":"本次回答未确认完成。";if(n){
if(!e.summaryUnsaved&&["max_tokens","length"].includes(a.stopReason))r="本次总结已达到输出长度限制，尚未完整生成。"+(a.lastFailure?r:"");if(s.text&&!e.summaryUnsaved)r+="已保留未完成草稿。"
;if(S.days[e.date]?.ai?.summary)r+=S.days[e.date].ai.summary.generation?.state==="ok"?"上一次完整总结仍然保留。":"上一次总结仍然保留。"}o=kl(t,a,n?s.text:e.retry?"":s.content)
;if(r&&e[t+"Id"]&&![a.id,a.lastFailure].includes(e[t+"Id"]))o=wl(e[t+"Id"])+o}else if(!i&&r&&e[t+"Id"])o=wl(e[t+"Id"]);return(r?'<div class="ai-error" role="status">'+L(r)+"</div>":"")+o}
function Zl(e){return'<p class="ai-material-line">将发送：'+L(Hl(e))+' <button type="button" class="linkbtn" data-act="aiMaterials">修改</button></p>'}function ed(e){
const t=(S.days[e.date]||{}).ai&&S.days[e.date].ai.summary,n=ai.request&&ai.request.session===e&&ai.request.mode==="summary"?ai.request:null;let s='<section class="ai-summary-pane" aria-label="总结">'
;if(n)s+=il(n)+Fl("ai-live-summary",n.text,"is-streaming")+'<button type="button" class="btn ghost" data-act="aiStop">停止</button>'+(t?'<p class="fine">完整生成后才会替换上次总结。</p>':"");else if(t&&t.text)s+=(e.summaryPreview?'<button type="button" class="linkbtn" data-act="aiViewSaved">查看上次总结</button>':"")+'<p class="ai-eyebrow">从今天的材料里，看见一点线索</p>'+Fl("ai-saved-summary",t.text)+Xl(t)+bl(t.generation)+'<p class="ai-generated">'+F(e.date)+" · "+J(t.at)+" 生成"+(t.stopped?" · 已停止":"")+'</p><div class="ai-summary-actions"><button type="button" class="btn" data-act="aiToExplore">带着总结去探索 <span aria-hidden="true">↗</span></button><button type="button" class="btn ghost" data-act="aiGenerate"'+(ai.request?" disabled":"")+">重新生成</button></div>";else s+='<div class="ai-empty"><span class="ai-date-note">'+F(e.date)+' · 给这一天留一点回声</span><h2>把零散的片段，<br>连成一条线。</h2><p>从你选的记录里，回看发生了什么、<br>什么值得再观察。不急着给自己下结论。</p><button type="button" class="btn" data-act="aiGenerate"'+(ai.request||!navigator.onLine?" disabled":"")+'>生成总结 <span aria-hidden="true">↗</span></button></div>'
;if(!n&&e.summaryPreview)s+='<details class="ai-partial"'+yi("ai:partial:"+e.date)+"><summary>本次未完成的文字</summary>"+Fl("ai-summary-partial",e.summaryPreview)+"</details>"
;if(e.summaryNotice)s+='<p class="fine" role="status">'+L(e.summaryNotice)+"</p>";return s+Ql(e,"summary")+Zl(e)+"</section>"}function td(e){
const t=ai.request&&ai.request.session===e&&ai.request.mode==="explore"?ai.request:null,n=(S.days[e.date]||{}).ai||{},s=n.explores||[];let a='<section class="ai-explore-pane" aria-label="探索">'
;if(!e.messages.length){
a+='<div class="ai-explore-intro"><p class="ai-eyebrow">不用一次想明白</p><h2>从一个小问题开始。</h2><p class="fine">'+(n.summary?"会带上当天的总结，和你选的材料一起聊。":"会从你选的当天材料出发，一次只聊一个问题。")+'</p><div class="ai-starters">'+["哪条预测的落空，最值得再看一眼？","有没有一个小细节，和我对自己的判断不同？","明天可以做什么小尝试，验证今天的发现？"].map((e,t)=>'<button type="button" data-act="aiStarter" data-v="'+t+'"><span>'+e+'</span><span aria-hidden="true">↗</span></button>').join("")+"</div></div>"
}
a+='<div class="ai-messages">'+e.messages.map((t,n)=>'<article class="ai-message '+t.role+'"><span class="ai-eyebrow">'+(t.role==="user"?"我":"Claude")+"</span>"+Fl("ai-message-"+n,t.content)+Xl(t)+(t.generation?.state==="ok"||n<e.messages.length-1?bl(t.generation):"")+"</article>").join("")+(t?'<article class="ai-message assistant"><span class="ai-eyebrow">Claude</span>'+il(t)+Fl("ai-live-explore",t.text,"is-streaming")+"</article>":"")+'</div><div id="ai-stream-anchor"></div>'
;if(e.tokens>=3e4||e.messages.length>=58)a+='<p class="ai-error">这轮内容已经很长了。先保存，再开新一轮继续探索。</p>';if(e.exploreNotice)a+='<p class="fine" role="status">'+L(e.exploreNotice)+"</p>";a+=Ql(e,"explore")
;a+='<div class="ai-composer"><label class="sr-only" for="ai-question">继续探索</label><textarea id="ai-question" rows="2" placeholder="写下你的想法，或一个还没想清楚的问题…"'+(t?" disabled":"")+">"+L(e.input)+'</textarea><div class="ai-compose-tools"><span class="fine">仅本机草稿</span><button type="button" class="btn" data-act="'+(t?"aiStop":"aiSend")+'"'+(!t&&(ai.request||!navigator.onLine)?" disabled":"")+">"+(t?"停止":e.retry&&!e.input?"重试这次追问":"发送")+"</button></div></div>"+Zl(e)
;if(e.messages.length)a+='<div class="ai-round-actions"><button type="button" class="btn ghost" data-act="aiSaveExplore"'+(ai.request?" disabled":"")+">保存这次探索</button>"+Sd(e.roundId,e.messages.filter(e=>e.role==="assistant").length>=2)+'<button type="button" class="linkbtn" data-act="aiNewRound"'+(ai.request?" disabled":"")+">开新一轮</button></div>"+Id(e.roundId)
;const i=s.length?s.slice().reverse().map((t,n)=>'<article class="ai-history-item" data-chat-id="'+L(t.id)+'"><div class="row"><span class="fine">'+F(e.date)+" · "+J(t.at)+" · "+t.messages.filter(e=>e.role==="user").length+" 次追问</span>"+Sd(t.id,true)+'<button type="button" class="linkbtn" data-act="aiDeleteExplore" data-id="'+L(t.id)+'">删除</button></div>'+Id(t.id)+t.messages.map((e,t)=>'<div class="ai-message '+e.role+'"><span class="ai-eyebrow">'+(e.role==="user"?"我":"Claude")+"</span>"+Fl("ai-history-"+n+"-"+t,e.content)+Xl(e)+bl(e.generation)+"</div>").join("")+"</article>").join(""):'<p class="fine">保存后，这一轮会收进当天记录。</p>'
;return a+Pa("ai:history:"+e.date,"ai-history","之前的探索（"+s.length+"）",i,{close:"收起之前的探索（"+s.length+"）",className:"ai-history"})+"</section>"}function nd(){if(!ai.date){
const e=new URLSearchParams(location.hash.split("?")[1]||"").get("day");ai.date=te(e)?e:me}const e=Tl();Td(e)
;return'<div class="ai-page"><div class="ai-tabs" role="tablist" aria-label="聊天方式">'+[["summary","总结"],["explore","探索"]].map(([t,n])=>'<button type="button" role="tab" aria-selected="'+(e.tab===t)+'" data-act="aiTab" data-v="'+t+'">'+n+"</button>").join("")+"</div>"+(!navigator.onLine?'<p class="ai-error" role="status">需要联网。已有内容仍可阅读。</p>':"")+(ai.request&&ai.request.mode!==e.tab?'<p class="fine">'+(ai.request.mode==="summary"?"总结":"探索")+'正在生成 <button type="button" class="linkbtn" data-act="aiStop">停止</button></p>':"")+(e.tab==="summary"?ed(e):td(e))+"</div>"
}function sd(){const e=fe==="ai";document.body.classList.toggle("ai-mode",e);N("#ai-shell").hidden=!e;if(!e)return;document.body.classList.add("writing-mode");N("#writing-shell").hidden=true
;N("#ai-title").textContent="和 Claude 聊一聊 · "+F(ai.date);N("#day-shell").hidden=true;N("#week-shell").hidden=true}function ad(){
return e?"":'<section class="card" id="settings-ai"><h2 class="stage">AI</h2><p class="fine">AI 只在 zwgcb.cn 上可用。</p></section>'}function id(e){return{selection:e.selection||_l(),
materials:e.materials||Rl(e.date,_l())}}function rd(e){return!!(e.timeline?.length||e.review.trim()||e.preds.length||e.caps.length||e.hyps.length)}function od(e=null,chat=null){if(e==="hyps"){Dd(chat)
;return}const t=e==="chat"?{date:chat.date}:Tl(),n=e==="chat"?{selection:_l(),materials:Rl(t.date,_l())}:id(t),s=Ll(t.date),a=!!t.materials;ai.confirm={mode:e,selection:Y(n.selection),...e==="chat"?{
chatDate:t.date}:{}};const i=N("#ai-confirm")
;i.innerHTML='<header class="row"><div><p class="ai-eyebrow">'+F(t.date)+' · 仅这一天</p><h2 id="ai-confirm-title">这次发给 Claude 的内容</h2></div><button type="button" class="icon-button" data-act="aiConsentCancel" aria-label="关闭发送确认">×</button></header><p class="fine">'+(e==="chat"?"所选材料会保留在这段对话中，后续消息也会带上。":"由你选择；本机其他日期的记录不会发送。")+'</p><div class="ai-checklist">'+ql.map(([e,t])=>'<label><input type="checkbox" data-ai-check="'+e+'"'+(n.selection[e]?" checked":"")+(a||!s[e].length?" disabled":"")+"><span>"+t+"</span><small>"+(!s[e].length?"无记录":Array.isArray(s[e])?s[e].length+" 条":"已写")+"</small></label>").join("")+"</div>"+(a?'<p class="fine">这轮材料已固定。保存后开新一轮，才能更换材料。</p>':"")+'<details class="ai-preview"><summary>查看实际发送的文字</summary><div id="ai-material-preview" class="ai-prose"></div></details><p class="ai-error" id="ai-consent-error" role="status"></p><button type="button" class="btn" data-act="aiConsentAccept">'+(e==="chat"?"确认带到下一条消息":e?"确认并发送":"保存选择")+"</button>"
;cd();i.showModal()}function cd(){if(ai.confirm.chatDate){N("#ai-material-preview").textContent=JSON.stringify({date:ai.confirm.chatDate,materials:Rl(ai.confirm.chatDate,ai.confirm.selection)},null,2)
;return}const e=Tl(),t=e.materials||Rl(e.date,ai.confirm.selection);let n=JSON.stringify({date:e.date,materials:t},null,2)
;if(ai.confirm.mode==="explore")n+="\n\n已有总结：\n"+(e.materials?e.contextSummary:(S.days[e.date]||{}).ai?.summary?.text||"")+"\n\n本轮对话：\n"+e.messages.map(e=>(e.role==="user"?"我":"Claude")+"："+e.content).join("\n\n")+"\n\n我："+(e.input||e.retry?.question||"")
;N("#ai-material-preview").textContent=n}function ld(e,t){return JSON.stringify({date:e.date,selection:t.selection,materials:t.materials})}function dd(e){const t=Tl();if(!Cl||ol())return
;t[e+"Error"]="";if(e==="summary"&&ge["ai-summary:"+t.date]&&!window.confirm("使用当前选择重新总结会替换未完成的草稿，并可能产生调用费用。要继续吗？"))return;if(e==="explore"&&!t.input.trim()&&t.retry){hd("explore",{dataset:{
op:"retry",id:t.retry.generation.id}});return}if(e==="explore"&&!t.input.trim()&&!t.retry){t.exploreError="写下一点想法，再发给 Claude。";$l();N("#ai-question")?.focus();return}
if(e==="explore"&&(t.tokens>=3e4||t.messages.length>=58)){t.exploreError="这轮内容已经很长了，保存后开新一轮吧。";$l();return}const n=id(t);if(!rd(n.materials)){od(e);return}if(t.consent!==ld(t,n)){od(e);return}
yd(e,t,n)}async function ud(e,t=[]){await Tr([["days",e.date,e]],[],t)}async function pd(e,t){const n=e.session,s=G(n.date)
;if(ai.request!==e||!fl(e)||ai.sessions.get(n.date)!==n||e.diag.result!=="ok"||!e.ended||e.stopReason!=="end_turn"||!pl(e)||e.stopped||e.unconfirmed||ge[t]?.generation?.id!==e.diag.id||JSON.stringify(s.ai?.summary)!==e.basis)throw Error("总结已变化")
;const{previous:a,...i}=e.generation;s.ai={...s.ai,summary:{text:e.text,at:(new Date).toISOString(),model:e.model||ai.models?.summary||"",stopped:false,stopReason:e.stopReason,generation:i}}
;await ud(s,[[_,t]])}async function fd(e){if(!e)return false;if(typeof Oe==="undefined")return true;await Promise.allSettled([...Oe.pending]);return!Oe.errors.has(_)}function md(e){
let t=null,n=false,s=false;const a=async()=>{if(s||n||t||e.ctl.signal.aborted||document.visibilityState!=="visible"||!navigator.wakeLock?.request)return;n=true;try{
const n=await navigator.wakeLock.request("screen");if(s||e.ctl.signal.aborted){await n.release();return}t=n;n.addEventListener("release",()=>{if(t===n)t=null})}catch{}finally{n=false}};const i=()=>{
if(s)return;s=true;document.removeEventListener("visibilitychange",a);e.ctl.signal.removeEventListener("abort",i);const n=t;t=null;if(n)Promise.resolve(n.release()).catch(()=>{})}
;document.addEventListener("visibilitychange",a);e.ctl.signal.addEventListener("abort",i,{once:true});void a();return i}async function hd(e,t){if(!Cl||ol()||o.signal.aborted||ai.restoring)return
;const n=Tl(),s=e==="summary",a=s?ge["ai-summary:"+n.date]:n.messages.at(-1);const i=!s&&n.retry?n.retry.generation:a?.generation,r=t.dataset.op;if(!i||i.id!==t.dataset.id||i.state==="ok")return
;if(!s&&!n.retry&&n.messages.at(-2)?.role!=="user")return;if(r==="restore"&&i.previous){const t=ul(i),r="ai-summary:"+n.date;const c={generation:t.generation};if(s){ge[r]={...c,text:t.text,
materials:a.materials};n.summaryPreview=t.text}else{n.messages[n.messages.length-1]={...c,role:"assistant",partial:true,content:t.text,...t.stopReason?{stopReason:t.stopReason}:{}}}ai.restoring=true
;const l=await fd(s?qt():Bl(n));ai.restoring=false;if(o.signal.aborted)return;if(!l){if(s){ge[r]=a;n.summaryPreview=a.text}else n.messages[n.messages.length-1]=a;n[e+"Error"]="原回答未保存，请保留页面重试。"}else{
n[e+"Id"]=t.generation.id;n[e+"Error"]="";n[e+"Thinking"]=""}$l();return}if(!cl(r==="continue"))return;return yd(e,n,{materials:s?a.materials:n.materials,selection:n.selection},{op:r,
text:s?a.text:n.retry?"":a.content})}async function yd(e,t,n,s){if(!Cl||ol()||o.signal.aborted||ai.sessions.get(t.date)!==t)return;const a=e==="summary",i="ai-summary:"+t.date;const r={date:t.date,
materials:Y(n.materials)},l=s?.op==="continue"?s.text:"";let d,u;if(!a){d=Y(s?t.retry?.base||t.messages.slice(0,-2):t.messages);u=s?t.retry?.question||t.messages.at(-2).content:t.input.trim()
;if(d.at(-1)?.role==="user")d.pop();r.summary=t.materials?t.contextSummary:(S.days[t.date]||{}).ai?.summary?.text||"";r.messages=[...d.filter(e=>e.content.trim()).map(e=>({role:e.role,
content:e.content})),{role:"user",content:u}];if(l)ml(r,l)}else if(l)r.continueFrom=l;const p=Qc(e);t[e+"Id"]=p.id;t[e+"Error"]="";t[e+"Notice"]=""
;if((new TextEncoder).encode(JSON.stringify(r)).length>65536||r.messages?.length>60){Object.assign(p,{result:"failed",code:"too_large",stage:"client",end:Date.now(),elapsed:Date.now()-p.start})
;Xc(p,"finish");t[e+"Error"]=Al.too_large;$l();return}const f=a?ge[i]:s&&!t.retry?t.messages.at(-1):null;const m=s||a&&f&&JSON.stringify(f.materials)===JSON.stringify(r.materials)
;let h=dl(p,m?f:null,!!l);const y=ai.request={mode:e,session:t,owner:c?.id,basis:JSON.stringify(S.days[t.date]?.ai?.summary),ctl:new AbortController,diag:p,generation:h,prefix:l,text:l,thinking:"",
start:performance.now()};if(!a){t.materials=Y(n.materials);t.selection=Y(n.selection);t.contextSummary=r.summary;t.messages=[...d,{role:"user",content:u}];if(!s)t.input="";t.retry=null
}else t.summaryPreview=null;y.flush=()=>{if(ai.request!==y||!fl(y))return false;if(f&&!y.finished&&!pl(y))return true;if(!a)return Bl(t);ge[i]={text:y.text,materials:y.materials||r.materials,
generation:Y(h)};return qt()};y.flush();$l();await vl(y,r,()=>{if(!fl(y)||ai.request!==y)return;if(!y.frame)y.frame=requestAnimationFrame(()=>{y.frame=null;Yl()});if(!y.checkpoint){y.checkpoint=true
;y.flush()}else if(!y.draftTimer)y.draftTimer=setTimeout(()=>{y.draftTimer=null;y.flush()},800)});clearTimeout(y.draftTimer);cancelAnimationFrame(y.frame);y.finished=true;if(ai.request!==y||!fl(y)){
if(ai.request===y)ai.request=null;return}h.state=p.result;if(y.stopReason)h.stopReason=y.stopReason;if(!pl(y)&&(f?.content||f?.text)){y.text=f.content||f.text;y.materials=f.materials
;y.stopReason=f.stopReason||f.generation.stopReason;y.generation=h={...f.generation,lastFailure:p.id}}t[e+"Thinking"]=y.thinking;if(p.result!=="ok"&&p.code!=="max_tokens")t[e+"Error"]=rl(p);if(a){
if(p.result==="ok")h.state="unknown";t.summaryPreview=y.text;t.summaryUnsaved=!await fd(y.flush());if(t.summaryUnsaved)t.summaryError="草稿没有存成功，请先保留页面。"
;if(p.result==="ok"&&!t.summaryUnsaved&&ai.request===y&&fl(y)){try{h.state="ok";await pd(y,i);if(ai.request===y&&fl(y)&&ge[i]?.generation.id===p.id){delete ge[i];t.summaryPreview=null
;t.summaryError="";t.summaryUnsaved=false;qt()}}catch{h.state="unknown";t.summaryError="总结没存成功，请先保留这个页面。"}}}else{if(y.text.trim()||s){t.messages.push({role:"assistant",content:y.text,generation:h,
...p.result!=="ok"?{partial:true}:{},...y.stopReason?{stopReason:y.stopReason}:{}})}else{t.retry={base:d,question:u,generation:h}}t.roundModel=y.model||t.roundModel
;t.tokens=(p.input_tokens||0)+(p.cache_read_input_tokens||0)+(y.createdTokens||0);const e=h.previous;if(p.result==="ok")delete h.previous;const n=await fd(Bl(t));if(!n&&e){h.previous=e
;h.state="unknown";t.messages.at(-1).partial=true}t.exploreNotice=n?"草稿已存 · "+J(new Date):"草稿未存成功，请先保留页面。"}if(ai.request===y)ai.request=null;if(fl(y)&&fe==="ai"&&ai.date===t.date)$l()}
async function gd(){const e=Tl();if(ai.request)return false;if(!e.messages.some(e=>e.role==="assistant")){e.exploreError="还没有可保存的回复。";$l();return false}const t=G(e.date),n=t.ai||{},s=n.explores||[]
;const a=Pl(e.roundId,e.roundModel,e.messages,s);t.ai={...n,explores:s.includes(a)?s:[...s,a]};const i=e.input?[]:[[_,"ai-explore:"+e.date]];try{await ud(t,i)}catch{e.exploreError="这次探索没存成功，请先保留草稿。"
;$l();return false}const r=e.input;vd(e,r);re("这次探索已收进当天记录。");$l();return true}function vd(e,t=""){Object.assign(e,{messages:[],input:t,materials:null,selection:null,contextSummary:"",roundId:V(),
roundModel:"",retry:null,tokens:0,exploreError:"",exploreNotice:"",consent:null});Bl(e)}function wd(){const e=N("#ai-confirm");if(e.open)e.close();ai.confirm=null}function bd(){const e=Tl()
;if(ai.request)return;if(!e.messages.length&&!e.input){vd(e);$l();return}const t=e.messages.some(e=>e.role==="assistant");ai.confirm={newRound:true};const n=N("#ai-confirm")
;n.innerHTML='<h2 id="ai-confirm-title">先收好这一轮？</h2><p class="fine">'+(t?"保存后可在“之前的探索”里阅读；新一轮会重新选择材料。":"还没收到回复，输入已保存在本机草稿。可以继续这一轮，或放下它重新开始。")+'</p><div class="ai-dialog-actions"><button type="button" class="btn" data-act="aiSaveAndNew"'+(t?"":" disabled")+'>保存并开新一轮</button><button type="button" class="btn ghost" data-act="aiDiscardRound">不保存，开新一轮</button><button type="button" class="linkbtn" data-act="aiConsentCancel">继续这一轮</button></div>'
;n.showModal()}const kd={aiHypExtract(e){Od(e.dataset.chat)},aiHypEdit(e){qd(e)},aiHypCancel(e){const t=Ad(e);if(t&&!t.saving){delete t.edit;$l()}},aiHypAdd(e){Cd(e)},aiHypJump(e){ye.hypFilter="all"
;ai.jumpHyp=e.dataset.id;if(location.hash==="#hyps")$l();else location.hash="#hyps"},aiHypSource(e){const t=S.hyps[e.dataset.id]?.src;if(t?.type==="ai"){
const e="#ai?day="+t.date+"&chat="+encodeURIComponent(t.chatId);if(location.hash===e){ai.sourceHash=null;$l()}else location.hash=e}},aiOpen(e){const t=e.dataset.key
;Gl(t,e.classList.contains("ai-entry")&&ge["ai-explore:"+t]?"explore":"summary")},aiBack(){if(ai.request){ai.request.stopped=true;ai.request.ctl.abort()}me=ai.date;location.hash="#review"},aiTab(e){
Tl().tab=e.dataset.v;$l()},aiToExplore(){Tl().tab="explore";$l()},aiViewSaved(){N("#ai-saved-summary")?.scrollIntoView({block:"start"})},aiGenerate(){dd("summary")},aiSend(){dd("explore")},aiStop(){
if(ai.request){ai.request.stopped=true;ai.request.ctl.abort()}},aiStarter(e){Tl().input=e.querySelector("span").textContent;Tl().tab="explore";Bl(Tl());$l();N("#ai-question")?.focus()},
summaryRecover(e){hd("summary",e)},exploreRecover(e){hd("explore",e)},aiHypStop(){if(ai.hypRequest){ai.hypRequest.stopped=true;ai.hypRequest.ctl.abort()}},aiHypRetry(e){
const t=ai.hypResults.get(xd(e.dataset.chat))?.retry;if(t&&!ol()&&cl(false))jd(t)},aiMaterials(){od()},aiConsentCancel(){wd()},aiConsentAccept(){const e=Tl(),t=ai.confirm;if(!t)return
;if(t.mode==="hyps"){wd();jd(t);return}if(t.chatDate){const e=Rl(t.chatDate,t.selection);if(!rd(e)){N("#ai-consent-error").textContent="至少选择一项有内容的材料。";return}chat.attachment={date:t.chatDate,
materials:e};$d();wd();render(true);return}const n={selection:t.selection,materials:e.materials||Rl(e.date,t.selection)};if(!rd(n.materials)){N("#ai-consent-error").textContent="至少选择一项有内容的材料。";return}
Ra.aiMaterials=Y(t.selection);fs();e.consent=ld(e,n);const s=t.mode;wd();if(s)yd(s,e,n);else $l()},aiSaveExplore(){gd()},aiNewRound(){bd()},async aiSaveAndNew(){if(await gd())wd()},aiDiscardRound(){
vd(Tl());wd();$l()},aiDeleteExplore(e){const t=e.dataset.id;ai.confirm={deleteId:t};const n=N("#ai-confirm")
;n.innerHTML='<h2 id="ai-confirm-title">删除这次探索？</h2><p class="fine">当天复盘和总结会保留。</p><div class="row"><button type="button" class="btn ghost" data-act="aiConsentCancel">取消</button><button type="button" class="btn" data-act="aiDeleteConfirm">删除</button></div>'
;n.showModal()},async aiDeleteConfirm(){const e=G(ai.date);if(!e.ai)return;e.ai.explores=(e.ai.explores||[]).filter(e=>e.id!==ai.confirm.deleteId);try{await ud(e);wd();$l()}catch{
re("删除没存成功，请保留页面后再试。")}}};document.addEventListener("input",e=>{if(e.target.dataset.aiHypEdit!==undefined){const t=Ad(e.target);if(t)t.edit=e.target.value}if(e.target.id==="ai-question"&&ai.date){
const t=Tl();t.input=e.target.value;Bl(t)}});document.addEventListener("change",e=>{if(e.target.dataset.aiCheck&&ai.confirm){ai.confirm.selection[e.target.dataset.aiCheck]=e.target.checked;cd()}})
;document.addEventListener("keydown",e=>{if(e.target.id==="ai-question"&&(e.ctrlKey||e.metaKey)&&e.key==="Enter"&&!e.isComposing){e.preventDefault();dd("explore")}})
;N("#ai-confirm").addEventListener("cancel",e=>{e.preventDefault();wd()});window.addEventListener("pagehide",()=>{if(ai.date&&!ai.request)Bl(Tl())});window.addEventListener("offline",()=>{
if(["ai","review"].includes(fe))$l()});window.addEventListener("online",()=>{if(["ai","review"].includes(fe))$l()});function xd(e){return ai.date+"|"+e}function Sd(e,t){
return t?'<button type="button" class="btn ghost sm" data-act="aiHypExtract" data-chat="'+L(e)+'"'+(ol()?" disabled":"")+">提炼假设</button>":""}function Id(e){const t=ai.hypResults.get(xd(e))
;if(!t)return"";const n=' data-chat="'+L(e)+'"';let s='<div class="ai-hyp-results" data-results-chat="'+L(e)+'" aria-live="polite">'
;if(t.busy)return s+il(ai.hypRequest)+'<button type="button" class="linkbtn" data-act="aiHypStop">停止</button></div>'
;if(t.error)s+='<p class="ai-error" role="status">'+L(t.error)+'</p><button type="button" class="linkbtn" data-act="aiHypRetry"'+n+">重试</button>"+wl(t.failureId||t.requestId)
;if(t.hyps?.length===0)s+='<p class="fine">这次对话里没有找到适合验证的假设</p>';return s+(t.hyps||[]).map((e,t)=>{const s=n+' data-index="'+t+'"'
;return'<article class="ai-hyp-card"><p class="ai-hyp-text">'+L(e.text)+'</p><p class="fine">依据：'+L(e.why)+"</p>"+(e.near?'<p class="fine">和 #'+e.near+" 相近</p>":"")+(e.added?'<button type="button" class="linkbtn" data-act="aiHypJump" data-id="'+L(e.added.id)+'">已加入 #'+e.added.no+" ↗</button>":e.edit!==undefined?'<label>确认假设文字<textarea data-ai-hyp-edit=""'+s+' rows="3" maxlength="300"'+(e.saving?" disabled":"")+">"+L(e.edit)+'</textarea></label><p class="fine">确认后会保留来源对话，方便以后回看。只保存这条猜测，不把模型的依据记成证据。</p><div class="row"><button type="button" class="btn sm" data-act="aiHypAdd"'+s+(e.saving?" disabled":"")+">"+(e.saving?"正在保存…":"确认加入")+'</button><button type="button" class="linkbtn" data-act="aiHypCancel"'+s+(e.saving?" disabled":"")+">取消</button></div>":'<button type="button" class="btn ghost sm" data-act="aiHypEdit"'+s+">加入我的假设</button>")+(e.error?'<p class="ai-error">'+L(e.error)+"</p>":"")+"</article>"
}).join("")+"</div>"}function Ed(e){const t=Tl(),n=(S.days[t.date]?.ai?.explores||[]).find(t=>t.id===e);if(e===t.roundId)return{id:e,date:t.date,model:t.roundModel,messages:Y(t.messages)};return n?{
...Y(n),date:t.date}:null}function Od(e){if(!Cl||ol())return;const chat=Ed(e);if(!chat)return;if(!navigator.onLine){re(Al.offline);return}od("hyps",chat)}function Dd(chat){const e={
messages:chat.messages.map(e=>({role:e.role,content:e.content})),hyps:Object.values(S.hyps).map(e=>({no:e.no,text:ee(e)}))};ai.confirm={mode:"hyps",chat:chat,payload:e};const t=N("#ai-confirm")
;t.innerHTML='<header class="row"><h2 id="ai-confirm-title">提炼前，确认发送内容</h2><button type="button" class="icon-button" data-act="aiConsentCancel" aria-label="关闭发送确认">×</button></header><p class="fine">会发送这次对话的全文和现有假设的文字。提炼结果只在本次打开期间保留，你确认加入后才会写入记录。</p><details class="ai-preview"><summary>查看实际发送的文字</summary><div id="ai-material-preview" class="ai-prose"></div></details><button type="button" class="btn" data-act="aiConsentAccept">确认并提炼</button>'
;N("#ai-material-preview").textContent=JSON.stringify(e,null,2);t.showModal()}async function jd(e){if(!Cl||ol()||o.signal.aborted)return
;const t=e.chat.date+"|"+e.chat.id,n=ai.hypResults.get(t),s=Qc("hyps");const a={chat:e.chat,busy:true,hyps:n?.hyps,requestId:n?.requestId||s.id};ai.hypResults.set(t,a);const i=ai.hypRequest={
owner:c?.id,ctl:new AbortController,diag:s};$l();try{const t=await vl(i,e.payload);if(!fl(i)||ai.hypRequest!==i)return;if(t){a.requestId=s.id;a.hyps=t.hyps.map(t=>({text:t.text,why:t.why,
near:Number.isInteger(t.near)&&e.payload.hyps.some(e=>e.no===t.near)?t.near:null}))}else{if(n?.hyps)a.chat=n.chat;a.failureId=s.id;a.error=rl(s);a.retry=e}}finally{a.busy=false
;if(ai.hypRequest===i)ai.hypRequest=null;if(fl(i)&&fe==="ai")$l()}}function Ad(e){return ai.hypResults.get(xd(e.dataset.chat))?.hyps?.[Number(e.dataset.index)]}function qd(e){const t=Ad(e)
;if(!t||t.added||t.saving)return;t.edit=t.text;t.error="";$l()}async function Cd(e){const t=ai.hypResults.get(xd(e.dataset.chat)),n=Ad(e)
;if(!Cl||!t||!n||n.added||n.saving||n.edit===undefined||!ap())return;const s=n.edit.trim();if(!s||s.length>300){n.error="请写下 1–300 字的假设。";$l();return}n.saving=true;n.error="";$l();try{
const chat=t.chat,e=G(chat.date),a=e.ai||{},i=[];const r=a.explores||[];const o=Pl(t.sourceId||chat.id,chat.model,chat.messages,r);if(!r.includes(o)){e.ai={...a,explores:[...r,o]}
;i.push(["days",chat.date,e])}const c=en({text:s,src:{type:"ai",date:chat.date,chatId:o.id}});await Tr([...i,["hyps",c.id,c],["meta","counters",{...S.meta.counters,hypSeq:c.no
}]],[["days",chat.date,S.days[chat.date]]]);t.sourceId=o.id;n.text=s;n.added={id:c.id,no:c.no};delete n.edit}catch{n.error="没有保存成功，请保留页面并重试。"}finally{n.saving=false;$l()}}function Md(e){
if(!Cl)return"";const t=e.src
;return t?.type==="ai"&&te(t.date)&&typeof t.chatId==="string"?'<button type="button" class="linkbtn fine" data-act="aiHypSource" data-id="'+L(e.id)+'">来自 '+t.date.slice(5).replace("-","/")+" 的对话</button>":""
}function Td(e){const t=new URLSearchParams(location.hash.split("?")[1]||"").get("chat");if(!t||ai.sourceHash===location.hash)return;ai.sourceHash=location.hash;e.tab="explore"
;const n=(S.days[e.date]?.ai?.explores||[]).some(e=>e.id===t);if(n){hi("ai:history:"+e.date,true);ai.jumpChat=t}else re("来源对话已删除或不在这台设备上。")}function _d(){
const e=fe==="hyps"?ai.jumpHyp:fe==="ai"?ai.jumpChat:null;if(!e)return;ai.jumpHyp=null;ai.jumpChat=null;requestAnimationFrame(()=>{
const t=fe==="hyps"?"data-hyp-id":"data-chat-id",n=Array.from(document.querySelectorAll("["+t+"]")).find(n=>n.getAttribute(t)===e);if(n){n.tabIndex=-1;n.focus({preventScroll:true});n.scrollIntoView({
block:"start"})}})}const chat={doc:null,input:"",attachment:null,request:null,error:"",thoughts:new Map,edits:new Map,busy:new Set,queues:new Map,follow:true,search:"",jump:null}
;const Nd=e=>String(e??"").slice(5).replace("-","/")
;const Ld=()=>Object.entries(S.meta).filter(([e,t])=>e.startsWith("chat:")&&t&&typeof t.id==="string"&&Array.isArray(t.messages)).map(([,e])=>e).sort((e,t)=>String(t.updated).localeCompare(String(e.updated)))
;function Rd(){const e=(new Date).toISOString();return{id:V(),title:"新对话",created:e,updated:e,messages:[],cards:{}}}function Hd(){const e=Ld(),t=new Set(e.map(e=>e.id))
;for(const[n,s]of Object.entries(ge)){if(!n.startsWith("chat:")||t.has(n.slice(5))||!s.input&&!s.attachment)continue;e.unshift({id:n.slice(5),title:s.input?.trim()||"已选择的材料",messages:[],
localDraft:true})}return e}const Pd=new WeakSet;function Bd(e,t=false){if(!e?.operation||e.type!=="ev")return false;try{const n="chat-undo:"+(c?.id||"guest")+":"+e.operation;if(t){
sessionStorage.setItem(n,String(e.undoUntil));setTimeout(()=>{try{sessionStorage.removeItem(n)}catch{}},10100)}return sessionStorage.getItem(n)===String(e.undoUntil)}catch{return false}}
const zd=e=>!!e&&!e.existing&&e.status==="added"&&Number.isFinite(e.undoUntil)&&Date.now()<=e.undoUntil&&(Pd.has(e)||Bd(e));function Ud(e,t){
return Object.fromEntries(Object.entries(e.cards).filter(([e])=>e.startsWith(t+":")))}function Jd(e,t,n={}){for(const n of Object.keys(Ud(e,t)))delete e.cards[n]
;for(const[s,a]of Object.entries(n))if(s.startsWith(t+":"))e.cards[s]=a;for(const n of chat.edits.keys())if(n.startsWith(e.id+":"+t+":"))chat.edits.delete(n)}function Fd(e){
return e?.generation?.version||e?.generation?.id}function Wd(e){const t=[];for(const n of Object.values(S.hyps)){for(const s of n.ev||[])if(s.id===e)t.push({h:n,e:s})
;for(const s of n.history||[])if(s.ev?.some(t=>t.id===e))t.push({h:n})}return t}function Kd(e,t,n,s){const a=e.ref
;return!!n&&t.id===a.hypId&&t.no===a.no&&n.kind===s.kind&&t.no===+s.no&&n.note===e.text&&n.src==="chat:"+chat.doc.id&&(!e.operation||n.operation===e.operation)}function Vd(e,t){const n=Wd(e.ref.id)
;if(!n.length)return"missing";const{h:s,e:a}=n[0];return n.length===1&&Kd(e,s,a,t)?"added":"changed"}function Yd(){if(!Cl||o.signal.aborted)return null
;const e=new URLSearchParams(location.hash.split("?")[1]||"").get("id");if(chat.doc&&(!e||chat.doc.id===e))return chat.doc;const t=e&&S.meta["chat:"+e],n=e&&ge["chat:"+e];chat.doc=Y(t)||Rd()
;chat.doc.cards||={};if(!t&&n&&e)chat.doc.id=e;const s=n?.index,a=n?.reply;if(a?.role==="assistant"&&Number.isInteger(s)&&s>0&&chat.doc.messages[s-1]?.at===n.userAt){const e=chat.doc.messages[s]
;if(s===chat.doc.messages.length||s===chat.doc.messages.length-1&&a.generation?.base&&a.generation.base===e?.generation?.id){if(e)bu(chat.doc,s);if(e&&Fd(e)!==Fd(a))Jd(chat.doc,s)
;chat.doc.messages[s]=Y(a)}}chat.errorId=null;chat.input=n?.input||"";chat.attachment=n?.attachment||null;chat.error=e&&!t&&!n?"这次对话已删除或不在这台设备上。":"";chat.follow=true;chat.scrollTop=0;return chat.doc}
function $d(e=chat.doc,t=false){if(!e||o.signal.aborted)return;const n=chat.request?.doc===e?chat.request:null;if(n&&!t){const e=performance.now();if(e-n.lastDraft<1e3)return;n.lastDraft=e}
const s="chat:"+e.id,a=ge[s]||{},i=e===chat.doc;if(i){a.input=chat.input;a.attachment=Y(chat.attachment)}if(n&&!n.preparing&&(!n.prior||n.finishedAt||pl(n))){const t=e.messages[n.index]
;if(t?.content||t?.generation){a.index=n.index;a.userAt=e.messages[n.index-1]?.at;a.reply=Y(t);if(!n.finishedAt)a.reply.partial=true}}if(a.input||a.attachment||a.reply)ge[s]=a;else delete ge[s]
;if(!qt())chat.error="聊天草稿未保存，请先保留页面。";if(i&&fe==="chat"&&!new URLSearchParams(location.hash.split("?")[1]||"").has("id"))history.replaceState(null,"","#chat?id="+encodeURIComponent(e.id))}
function Gd(e){for(const t of Object.values(e.cards||{}))if(t.type==="plan"&&t.replaced&&Date.now()>t.undoUntil)delete t.replaced;e.updated=(new Date).toISOString();const t=Y(e),n=e.id,s="chat:"+n
;const a=c?.id;const i=(chat.queues.get(n)||Promise.resolve()).catch(()=>{}).then(()=>{if(o.signal.aborted||a!==c?.id)throw Error("账号已变化");return Tr([["meta",s,t]])});chat.queues.set(n,i)
;return i.then(()=>{if(o.signal.aborted||a!==c?.id)return;const e=ge[s];if(!e)return
;if(e.reply&&(JSON.stringify(t.messages[e.index])===JSON.stringify(e.reply)||t.messages[e.index]?.generation?.state==="ok"&&t.messages[e.index].generation.id===e.reply.generation?.id)){delete e.reply
;delete e.index;delete e.userAt}if(!e.input&&!e.attachment&&!e.reply)delete ge[s];qt()}).finally(()=>{if(chat.queues.get(n)===i)chat.queues.delete(n)})}async function Xd(e,t,n,s,a=[]){
if(o.signal.aborted||chat.request||chat.queues.has(e.id))throw Error("对话已变化");const i=S.meta["chat:"+e.id],r=Number(t.split(":")[0]);const c=e.messages[r],l=i?.messages[r]
;if(l&&Fd(l)!==Fd(c)&&c.generation?.base!==l.generation?.id)throw Error("回答已变化");if(n.status==="added"&&n.type!=="plan")n.source=eu(t,e)?.text;const d=Y(e);d.cards[t]=n
;d.updated=(new Date).toISOString();if(n.type!=="plan"&&!n.existing&&n.status==="added"){gu(d,r,c,Number(t.split(":")[1]),n,d.updated)}await Tr([...s,["meta","chat:"+e.id,d]],a)
;if(o.signal.aborted)return;const u=S.meta["chat:"+e.id];e.cards[t]=n;e.updated=d.updated;if(d.messages[r-1]?.sourceId)e.messages[r-1].sourceId=d.messages[r-1].sourceId
;if(u?.sources)e.sources=Y(u.sources);else delete e.sources;if(n.status==="added"&&!n.existing){Pd.add(n);Bd(n,true)}}function Qd(e,t=true){const n=[],s=[];let a=0,i=false
;const r=String(e).split("\n");const o=e=>{if(n.at(-1)?.type==="text")n.at(-1).text+=e;else n.push({type:"text",text:e})};for(let e=0;e<r.length;e++){const c=r[e],l=c.trim(),d=e<r.length-1?"\n":""
;if(!t&&e===r.length-1&&("<plan".startsWith(l)||l.startsWith("<plan ")&&!l.includes(">")))break;const u=/^<plan date="(\d{4}-\d{2}-\d{2})">$/.exec(l);if(u){
const s=r.findIndex((t,n)=>n>e&&t.trim()==="</plan>");if(s<0){if(t)o(r.slice(e).join("\n"));break}const a=r.slice(e+1,s),c=[],l=[];for(const e of a)(xr(e)?c:l).push(e)
;if(!i&&te(u[1])&&c.length&&a.length<=12){n.push({type:"plan",date:u[1],text:c.join("\n"),index:2});i=true;if(l.length)o(l.join("\n")+"\n")}else o(r.slice(e,s+1).join("\n")+(s<r.length-1?"\n":""));e=s
;continue}const p=/^<(hyp|pred|ev|ask)(\s[^>]*)?>(.*?)<\/\1>$/.exec(l);if(!p){
if(!t&&e===r.length-1&&(/^<(?:hyp|pred|ev|ask)\b/.test(l)||["<","<h","<hy","<p","<pr","<pre","<e","<a","<as"].includes(l)))continue;o(c+d);continue}const[,f,m="",h]=p,y={};let g=true,v=m
;v=v.replace(/\s+([a-z]+)="([^"]*)"/g,(e,t,n)=>{if(Object.hasOwn(y,t))g=false;y[t]=n;return""});g=g&&!v.trim()&&h.trim().length>0&&[...h].length<=300
;if(f==="hyp"||f==="ask")g=g&&!Object.keys(y).length;if(f==="pred")g=g&&Object.keys(y).length===1&&te(y.date)
;if(f==="ev")g=g&&Object.keys(y).length===2&&/^[1-9]\d*$/.test(y.no||"")&&Number.isSafeInteger(+y.no)&&["sup","con"].includes(y.kind);if(f==="ask"){
g=g&&s.length<2&&r.slice(e+1).every(e=>!e.trim()||/^<ask>[^\n]*<\/ask>$/.test(e.trim()));if(g){s.push(h.trim());continue}}else if(g&&a<2){n.push({type:f,text:h.trim(),...y,index:a++});continue}o(c+d)}
return{parts:n,asks:s}}function Zd(e){if(e.type==="hyp")return Object.values(S.hyps).find(t=>On(ee(t),e.text));if(e.type==="pred")return(S.days[e.date]?.preds||[]).find(t=>On(t.text,e.text))
;return null}function eu(e,t=chat.doc){const[n,s]=e.split(":").map(Number);return Qd(t.messages[n]?.content||"").parts.find(e=>e.type!=="text"&&e.index===s)}function tu(e){
const t=eu(e),n=chat.doc.cards[e];if(t&&n?.text)t.text=n.text;return t}function nu(e,t,n=false){if(e.type==="plan")return mc(e,t,n);let s=chat.doc.cards[t]
;if(s&&(s.type!==e.type||s.source&&s.source!==e.text))return'<article class="chat-card"><p>'+L(e.text)+'</p><span class="fine">卡片内容已变化，请核对已保存的记录。</span></article>'
;if(s?.status==="added"&&(s.type==="hyp"&&!S.hyps[s.ref.id]||s.type==="pred"&&!S.days[s.ref.date]?.preds?.some(e=>e.id===s.ref.id)))return'<article class="chat-card"><p>'+L(s.text||e.text)+'</p><span class="fine">关联记录已不存在。</span></article>'
;if(s?.type==="ev"&&s.status==="added"){const t=Vd(s,e);if(t==="changed")return'<article class="chat-card"><p>'+L(e.text)+'</p><span class="fine">证据或关联已变化，请到假设库核对。</span></article>'
;if(t==="missing")s={...s,status:"missing"}}if(s?.text)e={...e,text:s.text};const a=Zd(e),i=e.type==="ev"?Object.values(S.hyps).find(t=>t.no===+e.no):null
;const r=e.type==="hyp"?"假设":e.type==="pred"?e.date===z(B(),1)?"明天的预测":Nd(e.date)+" 的预测":"给 H"+e.no+" 加"+(e.kind==="sup"?"支持证据":"反例")
;const o=' data-key="'+t+'"',c=chat.busy.has(chat.doc.id+":"+t),l=chat.edits.get(chat.doc.id+":"+t)
;let d='<article class="chat-card '+(s?.status==="added"?"is-added":"")+'" data-card-key="'+t+'"><span class="ai-eyebrow">'+L(r)+"</span>"
;d+=l!==undefined?'<label class="sr-only" for="chat-edit-'+t+'">编辑卡片文字</label><textarea id="chat-edit-'+t+'" data-chat-edit="'+t+'" rows="3" maxlength="300">'+L(l)+"</textarea>":"<p>"+L(e.text)+"</p>"
;if(s?.status==="added"){const e=s.type==="pred"?(s.existing?"已有 ":"已加到 ")+Nd(s.ref.date)+" 的预测":(s.existing?"已有 H":"已加入 H")+s.ref.no
;d+='<button class="linkbtn" type="button" data-act="chatCardJump"'+o+">"+L(e)+" ›</button>";if(zd(s))d+='<button class="linkbtn" type="button" data-act="chatUndo"'+o+(c?" disabled":"")+">撤销</button>"
}else if(a&&l===undefined){d+='<button class="linkbtn" type="button" data-act="chatExisting"'+o+">"+L(e.type==="hyp"?"已有 H"+a.no:"已有 "+Nd(e.date)+" 的预测")+" ›</button>"
}else if(e.type==="ev"&&!i)d+='<span class="fine">找不到 H'+L(e.no)+"</span>";else d+='<div class="row"><button type="button" class="btn sm" data-act="chatAdd"'+o+(c||n||chat.request?" disabled":"")+">"+(c?"正在加入…":"加入")+'</button><button type="button" class="linkbtn" data-act="chatEdit"'+o+(c||n||chat.request?" disabled":"")+">改一下</button></div>"
;return d+"</article>"}function su(e,t){const n=t?chat.request:chat.thoughts.get(chat.doc.id+":"+e);if(!n)return""
;const s=n.thinking||"",a=Math.max(1,Math.round(((n.firstText||n.finishedAt||performance.now())-n.start)/1e3))
;if(t&&!n.firstText)return'<div class="chat-thinking is-thinking" role="status">'+il(n)+"<div>"+L(s)+"</div></div>";if(!s)return""
;return'<details class="chat-thinking"'+(n.open?" open":"")+' data-thought="'+e+'"><summary>想了 '+a+" 秒</summary><div>"+L(s)+"</div></details>"}function au(e,t){if(!e.partial)return bl(e.generation)
;const n=e.generation;if(!n)return'<p class="fine">这条回复未完成，已保留收到的文字。</p>';const s=t===chat.doc.messages.length-1&&$c().find(e=>e.id===(n.lastFailure||n.id))
;const a=n.state==="stopped"?"已停止生成，回答未完成。":n.state==="unknown"?"未确认完成。":"这条回复未完成。";const i=s&&s.result!=="ok"?rl(s):a
;return'<div class="fine">'+L(i)+"</div>"+(t===chat.doc.messages.length-1?kl("chat",n,e.content):bl(n))}function iu(e){const t=chat.doc,n=t.messages.map(e=>e.role).lastIndexOf("assistant")
;return t.messages.map((s,a)=>{if(e!=null&&a!==e)return"";const i=chat.request?.doc===t&&chat.request.index===a,r=s.role==="assistant"?Qd(s.content,!i):null
;let o=r?r.parts.map(e=>e.type==="text"?'<div class="ai-prose">'+L(e.text)+"</div>":nu(e,a+":"+e.index,i)).join(""):'<div class="ai-prose">'+L(s.content)+"</div>"
;if(r&&a===n&&!i)o+='<div class="chat-asks">'+r.asks.map(e=>'<button type="button" class="chip" data-act="chatAsk" data-text="'+L(e)+'">'+L(e)+"</button>").join("")+"</div>"
;return'<article class="chat-message '+(s.role==="assistant"?"assistant":"user")+'" data-message="'+a+'">'+(s.ctx?'<span class="chat-context">带了 '+L(Nd(s.ctx.date))+" 的记录</span>":"")+(s.role==="assistant"?su(a,i):"")+o+(!i?au(s,a)+(s.stopReason==="max_tokens"&&!s.generation?'<p class="fine">回答到上限被截断了</p>':""):"")+"</article>"
}).join("")}function ru(){Yd()
;const e=chat.doc.messages.some(e=>e.role==="user")?'<button type="button" class="chat-title" data-act="chatRename">'+L(chat.doc.title)+"</button>":'<span aria-hidden="true"></span>'
;return'<section class="chat-page"><header class="chat-top"><a class="home-link" href="#home" aria-label="回到今天">今天</a><button type="button" class="linkbtn" data-act="chatList">对话列表</button>'+e+'<button type="button" class="linkbtn" data-act="chatNew">新对话</button></header><div id="chat-feed" tabindex="0" aria-label="聊天消息">'+(chat.doc.messages.length?iu():'<div class="chat-empty"><span class="ai-eyebrow">和 Claude 聊聊</span><h1>从此刻想到的说起。</h1><p>不必先整理好。默认不会发送当天记录。</p>'+["有件事让我反复想，想和你理一理。","我发现自己有个重复的反应。","帮我把一个想法变成可以验证的小尝试。"].map(e=>'<button type="button" data-act="chatAsk" data-text="'+L(e)+'">'+e+" <span>↗</span></button>").join("")+"</div>")+'</div><button type="button" id="chat-latest" class="chip" data-act="chatLatest"'+(chat.follow?" hidden":"")+'>回到最新 ↓</button><footer class="chat-composer">'+(chat.error?'<p class="ai-error" role="status">'+L(chat.error)+wl(chat.errorId)+(chat.doc.messages.at(-1)?.role==="user"?'<button type="button" class="linkbtn" data-act="chatRetry">重试</button>':"")+"</p>":"")+(chat.attachment?'<div class="chat-context">下一条带上 '+L(Nd(chat.attachment.date))+' 的记录 <button type="button" class="linkbtn" data-act="chatDetach">移除</button></div>':"")+'<div class="chat-input-row"><button type="button" class="icon-button" data-act="chatOptions" aria-label="添加记录和聊天设置">＋</button><label class="sr-only" for="chat-input">给 Claude 发消息</label><textarea id="chat-input" rows="1" placeholder="聊聊你想到的…">'+L(chat.input)+'</textarea><button type="button" class="btn sm" data-act="'+(chat.request?"chatStop":"chatSend")+'">'+(chat.request?"停止":"发送")+'</button></div><p class="fine">'+(Ra.chatHyps===false?"未发送假设清单":"会带上假设编号和文字")+' · <button type="button" class="linkbtn" data-act="chatOptions">设置</button></p></footer></section>'
}function ou(){document.body.classList.toggle("chat-mode",fe==="chat");if(fe!=="chat")return;const e=N("#chat-feed");e.addEventListener("scroll",()=>{if(!e.isConnected||fe!=="chat")return
;chat.scrollTop=e.scrollTop;chat.follow=e.scrollHeight-e.scrollTop-e.clientHeight<90;N("#chat-latest").hidden=chat.follow},{passive:true});lu()
;const t=new URLSearchParams(location.hash.split("?")[1]||""),n=t.get("msg");if(n!==null&&chat.jump!==location.hash){const s=chat.doc,a=t.get("source"),i=s.sources?.find(e=>e.id===a)
;const r=a?vu(s,i):Number(n);chat.jump=location.hash;if(a&&r<1){Iu(s,i);return}if(!Number.isInteger(r)||r<1||s.messages[r]?.role!=="assistant"){re("原始回答已无法完整恢复。");return}requestAnimationFrame(()=>{
if(chat.doc!==s||fe!=="chat"||!e.isConnected)return;const t=e.querySelector('[data-message="'+r+'"]');if(t){t.classList.add("chat-cited");t.scrollIntoView({block:"center"})}})
}else e.scrollTop=chat.follow?e.scrollHeight:chat.scrollTop||0}function cu(){if(fe!=="chat"||chat.request?.doc!==chat.doc)return;const e=N("#chat-feed");if(!e)return
;const t=e.scrollTop,n=chat.follow,s=chat.request.index;const a=e.querySelector('[data-message="'+s+'"]');if(a){a.outerHTML=iu(s);e.lastElementChild.style.animation="none"}
const i=e.querySelector(".is-thinking>div");if(i)i.scrollTop=i.scrollHeight;e.scrollTop=n?e.scrollHeight:t;N("#chat-latest").hidden=n}function lu(){const e=N("#chat-input");if(!e)return
;e.style.height="auto";e.style.height=Math.min(128,e.scrollHeight)+"px"}async function du(e){if(ol()||!Cl||!ap()||chat.busy.size||chat.queues.size||o.signal.aborted)return
;const t=chat.doc,n=t.messages.at(-1),s=n?.generation,a=e.dataset.op;if(!n?.partial||!s||s.id!==e.dataset.id)return;if(a!=="restore"&&!cl(a==="continue"))return;const i=Y(t),r=t.messages.length-1
;bu(i,r);if(JSON.stringify(i.sources)!==JSON.stringify(t.sources)){try{await Gd(i)}catch{chat.error="原回答来源未能保存，已取消替换。";render(true);return}if(chat.doc!==t||o.signal.aborted)return;Object.assign(t,i)}
if(a==="restore"&&s.previous){const e=ul(s),a=Y(t),i=a.messages.length-1;const r={...e.generation,...s.hyps?{hyps:s.hyps}:{}};a.messages[i]={role:"assistant",at:e.at||n.at,content:e.text,partial:true,
generation:r,...e.stopReason?{stopReason:e.stopReason}:{}};Jd(a,i,e.cards);try{await Gd(a);if(chat.doc!==t||o.signal.aborted)return;Object.assign(t,a);chat.error="";chat.errorId=null
;chat.thoughts.delete(t.id+":"+i);const e=ge["chat:"+t.id];if(e?.reply){delete e.reply;delete e.index;delete e.userAt;$d(t)}}catch{chat.error="原回答未保存，请保留页面重试。"}render(true);return}
if(a!=="restore")await uu("",true,a)}async function uu(e=chat.input,t=false,n=""){if(!Cl||ol()||!ap()||chat.busy.size||chat.queues.size||o.signal.aborted)return;const s=Yd(),a=String(e||"").trim()
;if(!t&&!a)return;const i=n?s.messages.at(-1):null,r=s.messages.length-(i?1:0);const l=t?s.messages[r-1]:{role:"user",content:a,at:(new Date).toISOString(),...chat.attachment?{ctx:Y(chat.attachment)
}:{}};if(l?.role!=="user")return;const d=(t?s.messages.slice(0,r):[...s.messages,l]).map(e=>({role:e.role,content:e.content,...e.role==="user"&&e.ctx?{ctx:{date:e.ctx.date,materials:e.ctx.materials}
}:{}})).filter(e=>e.content.trim());const u=i?i.generation.hyps:Ra.chatHyps===false?undefined:Object.values(S.hyps).map(e=>({no:e.no,text:ee(e)}));const p={messages:d,...u?{hyps:u}:{}
},f=n==="continue"?i.content:"";if(f)ml(p,f);const m=Qc("chat");if(d.length>200||(new TextEncoder).encode(JSON.stringify(p)).length>256*1024){Object.assign(m,{result:"failed",code:"too_large",
stage:"client",end:Date.now(),elapsed:Date.now()-m.start});Xc(m,"finish");chat.error="这次对话太长了，开一个新对话继续";chat.errorId=m.id;render(true);return}const h=s.title,y=chat.input,g=chat.attachment;if(!t){
s.messages.push(l);if(s.title==="新对话")s.title=[...a].slice(0,20).join("")}chat.error="";chat.errorId=null;chat.follow=true;history.replaceState(null,"","#chat?id="+encodeURIComponent(s.id))
;const v=chat.request={doc:s,owner:c?.id,prior:i,index:t?r:s.messages.length,diag:m,ctl:new AbortController,prefix:f,text:f,thinking:"",start:performance.now(),lastDraft:performance.now(),
preparing:true};try{await Gd(s)}catch{if(!fl(v)||chat.request!==v){if(chat.request===v)chat.request=null;return}Object.assign(m,{result:"failed",code:"storage",stage:"client",end:Date.now(),
elapsed:Date.now()-m.start});Xc(m,"finish");if(!t){s.messages.pop();s.title=h}chat.errorId=m.id;chat.error="聊天没存成功，请保留页面后重试。";chat.request=null;$d(s);render(true);return}if(chat.request!==v||!fl(v)){
if(chat.request===v)chat.request=null;return}if(chat.doc===s&&!t){if(chat.input===y)chat.input="";if(chat.attachment===g)chat.attachment=null}const w=i?Ud(s,v.index):{};const b=dl(m,i,!!f,w)
;if(u)b.hyps=u;if(i)b.base=i.generation.id;if(i&&!f)Jd(s,v.index);const k={role:"assistant",content:f,at:(new Date).toISOString(),partial:true,generation:b};s.messages[v.index]=k;v.preparing=false
;v.flush=()=>$d(s,true);v.flush();let x=-Infinity;if(chat.doc===s)render(true);await vl(v,p,()=>{if(chat.request!==v||!fl(v))return;k.content=v.text;const e=performance.now();if(e-x>80){x=e;cu()}
if(!v.checkpoint||e-v.lastDraft>=1e3){v.checkpoint=true;v.lastDraft=e;v.flush()}});if(chat.request!==v||!fl(v)){if(chat.request===v)chat.request=null;return}v.finishedAt=performance.now()
;chat.thoughts.set(s.id+":"+v.index,{thinking:v.thinking,firstText:v.firstText,start:v.start,finishedAt:v.finishedAt});b.state=m.result;if(v.stopReason)k.stopReason=v.stopReason
;if(m.result!=="ok"&&!pl(v)&&i?.content){i.generation.lastFailure=m.id;s.messages[v.index]=i;Jd(s,v.index,w);chat.thoughts.delete(s.id+":"+v.index)}s.updated=(new Date).toISOString()
;if(m.result==="ok"){k.partial=true;b.state="unknown"}v.flush();if(m.result==="ok"){delete k.partial;b.state="ok"}const I=b.previous;if(m.result==="ok"){delete b.hyps;delete b.previous}try{await Gd(s)
}catch{if(m.result==="ok"){k.partial=true;b.state="unknown";if(I)b.previous=I;if(u)b.hyps=u;v.flush()}if(chat.doc===s)chat.error="聊天没存成功，请先保留这个页面。"}if(chat.request===v)chat.request=null
;if(fe==="chat"&&chat.doc===s)render(true)}async function pu(e){const t=chat.doc,n=tu(e),s=t.id+":"+e
;if(!Cl||!n||n.type==="plan"||chat.request||chat.busy.size||chat.queues.size||!ap()||o.signal.aborted)return;const a=t.cards[e];if(a&&(a.type!==n.type||a.source&&a.source!==eu(e)?.text)){
re("卡片内容已变化，请核对。");return}if(a?.status==="added"){if(a.type!=="ev")return;const e=Vd(a,n);if(e!=="missing"){re(e==="added"?"这条证据已存在。":"证据关联已变化，请核对。");return}}const i=chat.edits.get(s)
;if(i!==undefined)n.text=i.trim();if(!n.text||[...n.text].length>300){re("请保留 1–300 字的文字。");return}let r=Zd(n),c={};const l=[],d=[];chat.busy.add(s);render(true);let u;try{
const i=(new Date).toISOString(),o=B();if(r){u=n.type==="hyp"?{id:r.id,no:r.no}:{id:r.id,date:n.date};d.push(n.type==="hyp"?["hyps",u.id,r]:["days",u.date,S.days[u.date]])}else if(n.type==="hyp"){
const e=en({text:n.text,src:{type:"chat",chatId:t.id,date:o}});u={id:e.id,no:e.no};l.push(["hyps",e.id,e],["meta","counters",{...S.meta.counters,hypSeq:e.no}])}else if(n.type==="pred"){
const e=G(n.date),s={id:V(),kind:"specific",text:n.text,hid:null,at:i,src:"chat",chatId:t.id,result:"",actual:""};(e.preds||=[]).push(s);u={id:s.id,date:n.date};l.push(["days",e.date,e])}else{
const s=Object.values(S.hyps).filter(e=>e.no===+n.no);if(s.length!==1){re("找不到唯一的 H"+n.no);return}if(a?.ref?.hypId&&a.ref.hypId!==s[0].id){re("假设编号归属已变化，请核对。");return}
const p=Y(s[0]),[f,m]=e.split(":"),h=Fd(t.messages[f]);const y="chat:"+t.id+":"+e;const g=h&&h.length<=200?"chat-ev:"+h+":"+m:"chat-ev:"+crypto.randomUUID();const v=Wd(g);u={id:g,hypId:p.id,no:p.no}
;if(v.length){const e=v[0];if(v.length!==1||!Kd({ref:u,text:n.text},e.h,e.e,n)){re("证据编号冲突，未写入，请核对假设库。");return}r=e.e}else{if(!t.messages[f]?.generation?.version&&Wd(y).length){
re("历史证据归属无法确认，已保留原记录，请核对。");return}c={operation:crypto.randomUUID(),kind:n.kind,date:o};p.ev=(p.ev||[]).concat({id:g,...c,note:n.text,str:"weak",src:"chat:"+t.id});p.updated=i;l.push(["hyps",p.id,p])
}d.push(["hyps",p.id,s[0]])}const p={status:"added",type:n.type,text:n.text,ref:u,...c,...r?{existing:true}:{undoUntil:Date.now()+1e4}};await Xd(t,e,p,l,d);chat.edits.delete(s);chat.error=""
;if(!r)setTimeout(()=>{if(chat.doc===t&&fe==="chat")render(true)},10100)}catch{chat.error="没有保存成功，请保留页面后重试。";$d(t)}finally{chat.busy.delete(s);render(true)}}async function fu(e){
const t=chat.doc,n=t.cards[e],s=t.id+":"+e;if(!Cl||n?.status!=="added"||n.type==="plan"||n.existing||!zd(n)||chat.busy.size||chat.request||chat.queues.size||o.signal.aborted)return;chat.busy.add(s)
;try{const s=n.ref,a=[];if(n.type==="hyp"){const e=S.hyps[s.id];if(e?.src?.chatId===t.id){
const t=Object.values(S.days).some(e=>e.evening?.D?.hid===s.id||e.caps?.some(e=>e.hyp===s.id)||e.preds?.some(e=>e.hid===s.id))||Object.values(S.events||{}).some(e=>e.Dres?.hid===s.id)
;if(t||e.text!==n.text||e.history?.length||e.ev?.length||e.status!=="test"){re("这条假设已有后续记录，请在假设页核对。");return}a.push(["hyps",s.id,undefined])}}else if(n.type==="pred"){
const e=G(s.date),i=e.preds?.find(e=>e.id===s.id);if(i?.chatId===t.id){if(i.text!==n.text||i.hid||i.result||i.actual){re("这条预测已有后续记录，请在预测页核对。");return}e.preds=e.preds.filter(e=>e.id!==s.id)
;a.push(["days",e.date,e])}}else{const i=tu(e),r=Y(S.hyps[s.hypId])
;const o=Ld().some(n=>n.messages.some(e=>Object.values(e.generation?.previous?.cards||{}).some(e=>e.status==="added"&&e.ref?.id===s.id))||Object.entries(n.cards||{}).some(([a,i])=>(n.id!==t.id||a!==e)&&i.status==="added"&&i.ref?.id===s.id))
;if(o||!n.operation||!i||Vd(n,i)!=="added"){re("证据已变化或另有引用，未撤销，请核对。");return}const c=r.ev.findIndex(e=>e.id===s.id);const l={id:s.id,operation:n.operation,kind:n.kind,date:n.date,note:n.text,
str:"weak",src:"chat:"+t.id};if(Object.keys(r.ev[c]).length!==Object.keys(l).length||Object.entries(l).some(([e,t])=>r.ev[c][e]!==t)){re("证据已经修改，未撤销。");return}r.ev.splice(c,1);a.push(["hyps",r.id,r])}
const i={...n,status:"undone"};delete i.undoUntil;await Xd(t,e,i,a);chat.error="";if(n.type==="hyp"&&a.length&&typeof Tt==="function")Tt({type:"hyp",id:s.id})}catch{chat.error="撤销没存成功，请保留页面重试。";$d(t)
}finally{chat.busy.delete(s);render(true)}}function mu(e,t){if(e==="pred"){if(!te(t?.date))return;me=t.date;chat.target={type:e,id:t.id};location.hash="#pred?date="+t.date}else{ye.hypFilter="all"
;chat.target={type:"hyp",id:t.hypId||t.id};location.hash="#hyps"}}function hu(e,t,n,s){return e.type===t&&e.id===n&&e.operation===s}function yu(e,t,n){const s=e.messages[t-1],a=n.generation
;if(s?.role!=="user"||!n.content)return;const i=n.partial?a?.state==="stopped"?"stopped":a?.state==="partial"?"partial":"unknown":a?.state==="ok"||n.stopReason==="end_turn"?"ok":"unknown"
;const r=n.stopReason||a?.stopReason;return{question:s.content,answer:n.content,state:i,...n.at?{at:n.at}:{},...a?.id?{request:a.id,version:Fd(n)}:{},...r?{stopReason:r}:{}}}function gu(e,t,n,s,a,i){
const r=yu(e,t,n);if(!r)throw Error("无法核对原问题");const o=e.messages[t-1],c=e.sources||=[];if(c.some(e=>e.links.some(e=>hu(e,a.type,a.ref.id,a.operation))))return;o.sourceId||=crypto.randomUUID()
;let l=c.find(e=>e.questionId===o.sourceId&&e.request===r.request&&e.answer===r.answer);if(!l){l={id:crypto.randomUUID(),questionId:o.sourceId,...r,links:[]};c.push(l)}l.links.push({type:a.type,
id:a.ref.id,slot:s,...i?{linkedAt:i}:{},...a.type==="ev"?{hypId:a.ref.hypId,...a.operation?{operation:a.operation}:{}}:{}})}function vu(e,t){if(!t)return-1
;const n=e.messages.findIndex(e=>e.role==="user"&&e.sourceId===t.questionId);const s=e.messages[n+1]
;return n>=0&&e.messages[n].content===t.question&&s?.role==="assistant"&&s.generation?.id===t.request&&s.content===t.answer?n+1:-1}function wu(e,t){const n=e.messages[t],s=n?.generation?.previous,a=[]
;if(n?.role!=="assistant"||e.messages[t-1]?.role!=="user")return a;const i=(n,s,i)=>{if(n.generation?.contributors?.length)return;for(const[r,o]of Object.entries(s||{})){
if(!r.startsWith(t+":")||!o.ref||o.existing||o.status!=="added"||o.type==="plan")continue;const s=Number(r.split(":")[1]);const c=Qd(n.content).parts.find(e=>e.index===s)
;if(c?.type!==o.type||c.text!==(o.source??o.text))continue;const l=S.hyps[o.ref.hypId];if(o.type==="ev"){
const t=[...l?.ev||[],...(l?.history||[]).flatMap(e=>e.ev||[])].find(e=>e.id===o.ref.id&&e.operation===o.operation);if(!t||t.src!=="chat:"+e.id||+c.no!==o.ref.no||c.kind!==(o.kind||t.kind))continue
;if(o.operation&&o.ref.id!=="chat-ev:"+Fd(n)+":"+s)continue;if(!o.operation&&(t.note!==o.text||o.ref.id!=="chat:"+e.id+":"+r))continue}if(o.type==="hyp"&&S.hyps[o.ref.id]?.src?.chatId!==e.id)continue
;if(o.type==="pred"&&!S.days[o.ref.date]?.preds?.some(t=>t.id===o.ref.id&&t.chatId===e.id))continue;a.push({mi:t,reply:n,slot:s,c:o,current:i})}};i(n,e.cards,true);if(s?.cards)i({...s,content:s.text,
partial:true},s.cards,false);return a}function bu(e,t){for(const{reply:n,slot:s,c:a}of wu(e,t))gu(e,t,n,s,a)}function ku(e,t,n,s){const a=e.sources?.find(e=>e.links.some(e=>hu(e,t,n,s)));if(a)return{
source:a,index:vu(e,a)};const i=[];const r=new Set(Object.keys(e.cards||{}).filter(t=>e.cards[t].ref?.id===n).map(e=>Number(e.split(":")[0])));e.messages.forEach((e,t)=>{
if(e.generation?.previous?.cards)r.add(t)});for(const a of r)for(const r of wu(e,a)){const{c:e}=r;if(hu({type:e.type,id:e.ref.id,operation:e.operation},t,n,s))i.push(r)}if(i.length!==1)return{index:-1
};const{mi:o,reply:c,current:l}=i[0];const d=ge["chat:"+e.id],u=chat.doc?.id===e.id?chat.doc.messages[o]:null;const p=u||(d?.index===o&&d.reply?.generation?.base===c.generation?.id?d.reply:null)
;const f=p&&(p.content!==c.content||p.generation?.id!==c.generation?.id);return{source:yu(e,o,c),index:l&&!f?o:-1}}function xu(e){const t=new Map;function n(e,n,s){if(!e||!s.id)return
;if(!t.has(e))t.set(e,[]);t.get(e).push({type:n,id:s.id,operation:s.operation})}const s=e=>[...e?.ev||[],...(e?.history||[]).flatMap(e=>e.ev||[])];for(const[t,a,i]of e){if(t==="hyps"){
const e=S.hyps[a];if(!e)continue;if(e.src?.type==="chat"&&i?.src?.chatId!==e.src.chatId)n(e.src.chatId,"hyp",e);const t=s(i)
;for(const a of s(e))if(typeof a.src==="string"&&a.src.startsWith("chat:")&&!t.some(e=>e.id===a.id&&e.operation===a.operation&&e.src===a.src))n(a.src.slice(5),"ev",a)}else if(t==="days"){
for(const e of S.days[a]?.preds||[])if(e.src==="chat"&&!i?.preds?.some(t=>t.id===e.id&&t.chatId===e.chatId))n(e.chatId,"pred",e)}}if(!t.size)return e;const a=e.slice();for(const[e,n]of t){
const t="chat:"+e,s=a.findIndex(([e,n])=>e==="meta"&&n===t);const i=s<0?S.meta[t]:a[s][2];if(!i?.sources?.length)continue;const r=i.sources.map(e=>({...e,
links:e.links.filter(e=>!n.some(t=>hu(e,t.type,t.id,t.operation)))})).filter(e=>e.links.length);const o={...i,sources:r};if(!r.length)delete o.sources;a[s<0?a.length:s]=["meta",t,o]}return a}
function Su(e,t){if(!Cl)return""
;const n=e==="hyp"&&t.src?.type==="chat"?t.src.chatId:e==="pred"&&t.src==="chat"?t.chatId:e==="ev"&&typeof t.src==="string"&&t.src.startsWith("chat:")?t.src.slice(5):null;if(!n)return""
;const s=S.meta["chat:"+n];if(!s)return'<span class="fine chat-source">对话已删除</span>';const{source:a,index:i}=ku(s,e,t.id,t.operation)
;const r=e==="hyp"?t.src.date:e==="ev"?t.date:String(t.at||"").slice(0,10);const o=i>0?"来自 "+Nd(r)+" 的聊天":a?"查看历史来源":"原始回答已无法完整恢复 · 查看所属对话"
;return'<button type="button" class="linkbtn fine chat-source" data-act="chatSource" data-chat="'+L(n)+'" data-type="'+e+'" data-ref="'+L(t.id)+'" data-operation="'+L(t.operation||"")+'"'+(i>0?' data-msg="'+i+'"':"")+">"+L(o)+"</button>"
}function Iu(e,t){const n=N("#chat-dialog")
;const s=t?.state==="ok"?"当时已完整生成。":t?.stopReason==="max_tokens"?"当时达到输出上限，仅显示已收到的内容。":t?.state==="stopped"?"当时已主动停止生成。":t?.state==="partial"?"当时生成中断，仅显示已收到的内容。":"当时未确认完整生成。"
;n.innerHTML='<section class="chat-origin"><h2>历史来源</h2>'+(t?'<p class="fine">'+(t.at?L(new Date(t.at).toLocaleString("zh-CN"))+" · ":"")+"当前回答已变化。"+s+'</p><h3>当时的问题</h3><div class="ai-prose">'+L(t.question)+'</div><h3>当时的 Claude 回答</h3><div class="ai-prose">'+L(t.answer)+"</div>":"<p>原始回答已无法完整恢复。</p>")+'<div class="row"><button type="button" class="linkbtn" data-act="chatOpenCurrent" data-chat="'+L(e.id)+'">'+(t?"查看当前对话":"查看所属对话")+'</button><button type="button" class="btn ghost sm" data-act="chatDialogClose">返回</button></div></section>'
;n.onclose=()=>{n.querySelector(".chat-origin")?.remove();n.onclose=null};n.showModal();n.scrollTop=0}function Eu(e){if(o.signal.aborted||!Cl)return
;const{chat:t,type:n,ref:s,operation:a}=e.dataset,i=S.meta["chat:"+t];if(!i){re("对话已删除");return}const{source:r,index:c}=ku(i,n,s,a||undefined);if(c<1){Iu(i,r);return}chat.jump=null
;location.hash="#chat?id="+encodeURIComponent(t)+"&msg="+c+(r.id?"&source="+encodeURIComponent(r.id):"")}function Ou(){
const e=e=>(new TextEncoder).encode(JSON.stringify(e)).length,t=Ld(),n=e(t),s=e(S),a=t.length?n/t.length:8192;return{count:t.length,size:n,total:s,days:Math.max(0,Math.floor((3*1024*1024-s)/(2*a)))}}
function Du(){if(!Cl)return"";const e=Ou()
;return'<section class="card" id="settings-chat"><h2 class="stage">Claude 聊天</h2><p>聊天记录共 '+e.count+" 次、约 "+(e.size/1024).toFixed(1)+" KB</p>"+(le==="idb"?"":'<p class="fine">全部记录约 '+(e.total/1024).toFixed(1)+" KB。按每天 2 次、"+(e.count?"当前对话平均大小":"每次约 8 KB 的假设")+"估算，约 "+e.days+" 天达到 3 MB。</p>"+(e.total>3*1024*1024?'<p class="ai-error">总数据已超过 3 MB，请导出备份并清理不再需要的聊天；本机备用存储的空间有限。</p>':""))+'<label class="chat-toggle"><input type="checkbox" data-chat-hyps'+(Ra.chatHyps!==false?" checked":"")+'>让 Claude 看到我的假设清单</label><p class="fine">只带编号和文字，不含证据。</p></section>'
}function ju(){const e=chat.search.trim().toLowerCase(),t=Hd().filter(t=>!e||(t.title+" "+t.messages.map(e=>e.content).join(" ")).toLowerCase().includes(e))
;return t.map(e=>'<article class="chat-list-item"><button type="button" data-act="chatOpen" data-id="'+L(e.id)+'"><b>'+L(e.title)+"</b><small>"+(e.localDraft?"未发送草稿":L(Nd(H(new Date(e.updated)))))+" · "+e.messages.filter(e=>e.role==="assistant").length+" 轮 · 已加入 "+Object.values(e.cards||{}).filter(e=>e.status==="added"&&!e.existing).length+' 张卡片</small></button><div class="row">'+(e.localDraft?"":'<button type="button" class="linkbtn" data-act="chatRename" data-id="'+L(e.id)+'">改名</button>')+'<button type="button" class="linkbtn" data-act="chatDelete" data-id="'+L(e.id)+'">删除</button></div></article>').join("")||'<p class="fine">'+(e?"没有找到相关对话。":"还没有保存的对话。")+"</p>"
}function Au(){const e=N("#chat-list")
;e.innerHTML='<header class="row"><h2>对话列表</h2><button type="button" class="icon-button" data-act="chatListClose" aria-label="关闭对话列表">×</button></header><label class="sr-only" for="chat-search">搜索标题和内容</label><input id="chat-search" type="search" placeholder="搜索标题和内容" value="'+L(chat.search)+'"><div id="chat-list-items">'+ju()+"</div>"
;e.showModal()}function qu(){const e=N("#chat-dialog")
;e.innerHTML='<h2>记录与聊天设置</h2><p class="fine">默认不发送当天记录。选中的材料会附在下一条消息上，之后在这段对话里继续发送。</p><label for="chat-date">带上某一天的记录</label><input id="chat-date" type="date" value="'+B()+'"><button type="button" class="btn" data-act="chatChooseDate">选择材料</button><label class="chat-toggle"><input type="checkbox" data-chat-hyps'+(Ra.chatHyps!==false?" checked":"")+'>让 Claude 看到我的假设清单</label><p class="fine">只发送编号和文字，不含证据。</p><button type="button" class="linkbtn" data-act="chatDialogClose">关闭</button>'
;e.showModal()}function Cu(e=chat.doc?.id){const t=e===chat.doc?.id?chat.doc:S.meta["chat:"+e];if(!t)return;N("#chat-list").close();const n=N("#chat-dialog")
;n.innerHTML='<h2>给对话改个名字</h2><label for="chat-name">对话标题</label><input id="chat-name" maxlength="80" value="'+L(t.title)+'"><button type="button" class="btn" data-act="chatRenameSave" data-id="'+L(t.id)+'">保存</button><button type="button" class="linkbtn" data-act="chatDialogClose">取消</button>'
;n.showModal()}function Mu(){if(chat.input)$d();if(chat.request){chat.request.unconfirmed=true;chat.request.ctl.abort()}for(const e of["chat-list","chat-dialog"])if(N("#"+e).open)N("#"+e).close()
;const e=new URLSearchParams(location.hash.split("?")[1]||"");if(fe==="pred"&&te(e.get("date")))me=e.get("date")}function Tu(){if(!chat.target)return;const e=chat.target;chat.target=null
;requestAnimationFrame(()=>{const t=e.type==="pred"?"data-pred-id":"data-hyp-id",n=Array.from(document.querySelectorAll("["+t+"]")).find(n=>n.getAttribute(t)===e.id);if(n){n.tabIndex=-1;n.focus({
preventScroll:true});n.scrollIntoView({block:"center"})}})}const _u={chatRecover:du,chatSend(){uu()},chatRetry(){if(cl(false))uu("",true)},chatStop(){if(chat.request){chat.request.stopped=true
;chat.request.ctl.abort()}},chatAsk(e){uu(e.dataset.text)},chatLatest(){chat.follow=true;const e=N("#chat-feed");e.scrollTop=e.scrollHeight;N("#chat-latest").hidden=true},chatNew(){if(chat.request){
re("先停止当前回复，再开新对话。");return}chat.doc=Rd();chat.input="";chat.attachment=null;chat.error="";history.replaceState(null,"","#chat?id="+encodeURIComponent(chat.doc.id));render(true)},chatList:Au,
chatListClose(){const e=N("#chat-list");e.classList.add("closing");setTimeout(()=>{e.close();e.classList.remove("closing")},200)},chatOpen(e){N("#chat-list").close()
;location.hash="#chat?id="+encodeURIComponent(e.dataset.id)},chatRename(e){Cu(e.dataset.id||chat.doc.id)},async chatRenameSave(e){const t=N("#chat-name").value.trim();if(!t)return
;const n=e.dataset.id===chat.doc?.id?chat.doc:Y(S.meta["chat:"+e.dataset.id]);if(!n)return;n.title=t;try{if(n.messages.length)await Gd(n);N("#chat-dialog").close();render(true)}catch{re("改名没有保存成功。")}
},chatDelete(e){const t=N("#chat-dialog");N("#chat-list").close()
;t.innerHTML='<h2>删除这次对话？</h2><p>已加入的假设、预测和证据会保留，聊天及其历史来源将删除。</p><button type="button" class="btn" data-act="chatDeleteConfirm" data-id="'+L(e.dataset.id)+'">删除对话</button><button type="button" class="linkbtn" data-act="chatDialogClose">取消</button>'
;t.showModal()},async chatDeleteConfirm(e){const t=e.dataset.id,n="chat:"+t;if(!Cl||!ap())return;if(chat.request?.doc.id===t||chat.queues.has(t)||[...chat.busy].some(e=>e.startsWith(t+":"))){
re("请等当前对话保存后再删除。");return}try{await Tr([["meta",n,undefined]],[],[[_,n]]);delete ge[n];qt();for(const e of[chat.edits,chat.thoughts])for(const n of e.keys())if(n.startsWith(t+":"))e.delete(n)
;if(chat.doc?.id===t){chat.doc=null;chat.input="";chat.attachment=null}N("#chat-dialog").close();history.replaceState(null,"","#chat");render(true)}catch{re("删除没存成功。")}},chatOptions:qu,
chatDialogClose(){N("#chat-dialog").close()},chatChooseDate(){const e=N("#chat-date").value;if(!te(e))return;N("#chat-dialog").close();od("chat",{date:e})},chatDetach(){chat.attachment=null;$d()
;render(true)},chatEdit(e){const t=e.dataset.key;if(chat.busy.has(chat.doc.id+":"+t))return;chat.edits.set(chat.doc.id+":"+t,tu(t).text);render(true)},chatAdd(e){pu(e.dataset.key)},chatUndo(e){
fu(e.dataset.key)},chatCardJump(e){const t=chat.doc.cards[e.dataset.key];if(t)mu(t.type,t.ref)},chatExisting(e){const t=tu(e.dataset.key),n=Zd(t);if(n)mu(t.type,t.type==="pred"?{id:n.id,date:t.date}:{
id:n.id})},chatSource:Eu,chatOpenCurrent(e){N("#chat-dialog").close();location.hash="#chat?id="+encodeURIComponent(e.dataset.chat)}};document.addEventListener("input",e=>{
if(e.target.id==="chat-input"){chat.input=e.target.value;lu();$d()}if(e.target.dataset.chatEdit)chat.edits.set(chat.doc.id+":"+e.target.dataset.chatEdit,e.target.value)
;if(e.target.id==="chat-search"){chat.search=e.target.value;N("#chat-list-items").innerHTML=ju()}});document.addEventListener("change",e=>{if(e.target.hasAttribute("data-chat-hyps")){
Ra.chatHyps=e.target.checked;fs()}});document.addEventListener("keydown",e=>{if(e.target.id==="chat-input"&&(e.ctrlKey||e.metaKey)&&e.key==="Enter"&&!e.isComposing){e.preventDefault();uu()}})
;document.addEventListener("toggle",e=>{if(e.target.dataset.thought!==undefined){const t=+e.target.dataset.thought,n=chat.request?.index===t?chat.request:chat.thoughts.get(chat.doc.id+":"+t)
;if(n)n.open=e.target.open}},true);window.addEventListener("pagehide",()=>{if(!chat.request&&chat.input)$d()});const Nu=e=>/^#(?:ai|chat)(?:$|\?)/.test(e)
;const Lu=N("#claude-access"),Ru=N("#claude-code"),Hu=N("#claude-error");let Pu=null;function Bu(e){Cl=e;document.documentElement.classList.toggle("journal-no-ai",!e)}function zu(){if(!Pu)return
;const{controller:e,focus:t}=Pu;Pu=null;e.abort();N("#claude-wait").hidden=true;Lu.close();Ru.value="";Hu.textContent="";t?.focus({preventScroll:true})}function Uu(){if(!Pu)return;const{source:e}=Pu
;zu();history.replaceState(null,"",e)}function Ju(e){const t=location.hash;if(Pu){const e=Pu;zu();if(t===e.source||!t&&e.source==="#home")return true}if(!Nu(t))return false
;const n=e?.oldURL?new URL(e.oldURL).hash||"#home":t;Fu(t,n);return true}function Fu(e,t){history.replaceState({claudeFrom:t},"",e)
;const n=document.activeElement===document.body?N("#navOther"):document.activeElement;Pu={dest:e,source:t,focus:n,controller:new AbortController,busy:false};void Wu(Pu)}async function Wu(e,t){
if(e.busy)return;e.busy=true;Hu.textContent="";const n=N("#claude-ok");n.disabled=true;Ru.readOnly=true;if(!Lu.open)N("#claude-wait").hidden=false;try{const s=await g(e.controller.signal,t)
;if(Pu!==e||location.hash!==e.dest)return;if(!s&&t!==undefined)throw Error("unavailable");Bu(s);if(s){zu();history.replaceState(null,"",location.href);queueMicrotask(mp);return}Ru.hidden=false
;N("#claude-hint").textContent="输入邀请码，开启对话";n.textContent="确认"}catch(s){if(Pu!==e)return;if(s.message==="secure_site_required"){Ru.hidden=true
;N("#claude-hint").textContent="Claude 需要在 HTTPS 正式站打开。新标签页与当前页面的本地记录分开保存，原记录仍在这里。";n.textContent="打开正式站";return}const a={invalid_invite:"邀请码不正确，请重新输入",invite_unconfigured:"服务尚未配置邀请码，请联系管理员。",
rate_limited:"尝试过多，请在 15 分钟后重试。",no_session:"登录已失效，请到账号设置重新登录。",identity_changed:"当前账号已变化，请刷新页面。",accounts_unavailable:"授权服务暂不可用，请稍后再试。"}[s.message];Hu.textContent=a||"暂时无法确认权限，请检查网络后重试。"
;if(t===undefined){Ru.hidden=true;N("#claude-hint").textContent="未能确认使用权限";n.textContent="重试"}}finally{if(Pu===e){N("#claude-wait").hidden=true;e.busy=false;n.disabled=false;Ru.readOnly=false
;if(!Lu.open)Lu.showModal();if(Ru.hidden)n.focus();else{Ru.focus();Ru.select()}}}}N("#claude-form").onsubmit=t=>{t.preventDefault();if(!Pu||Pu.busy)return;if(!e){
const e=Pu.dest.startsWith("#ai")?"#ai":"#chat";window.open("https://zwgcb.cn/api/update"+e,"_blank","noopener,noreferrer");Uu();return}if(!Ru.hidden&&!Ru.value.trim()){Hu.textContent="请输入邀请码"
;Ru.focus();return}void Wu(Pu,Ru.hidden?undefined:Ru.value.trim())};Ru.oninput=()=>Hu.textContent="";N("#claude-cancel").onclick=Uu;Lu.oncancel=e=>{e.preventDefault();Uu()};Sr(Lu,Uu)
;window.addEventListener("keydown",e=>{if(e.key==="Escape"&&Pu&&!Lu.open)Uu()});o.signal.addEventListener("abort",()=>{Bu(false);zu()
;for(const e of[ai.request,ai.hypRequest,chat.request])e?.ctl.abort();for(const e of document.querySelectorAll("dialog[open]"))e.close()});const Ku="checklist:v1";let Vu=false,Yu=false
;window.addEventListener("storage",e=>{if(le==="local"&&e.key===h(T)||e.key===null)Vu=true});function $u(e){if(le==="local"){if(Vu)throw Error("另一个页面更新了记录，请刷新后再勾选。")
;if(Yu)throw Error("原记录暂时无法读取，已暂停保存。")}const t=[["meta",Ku,e]];if(e.completedTrip){t.push(["meta","tripHistory",{trips:[...S.meta.tripHistory?.trips||[],e.completedTrip]}]);delete e.completedTrip}
return Tr(t)}const Gu=window.createChecklist?.({read:()=>S.meta[Ku],readPlanning:()=>S.meta.planning,write:$u,dayKey:B,esc:L,toast:re,openJournalDialog:qr,jClose:Ar,md:F,wdOf:K,ymd:H});const Xu=(()=>{
const e=new WeakMap;let t=false;const n=(e,t)=>JSON.stringify(e)===JSON.stringify(t);const s=e=>{const t=$i(e);return t<240?t+1200:t-240};const a=e=>Gi(((e+240)%1440+1440)%1440)
;const i=(e,t)=>z(e,Math.floor((t+240)/1440));const r=(e,t)=>a(e)+"–"+a(t);const o=(e,t)=>e.a<t.b&&t.a<e.b;const c=(e,t)=>JSON.stringify([e,t]);const l=e=>e.label||kr(e.cat).name||"时序安排"
;const d=()=>S.meta.planning?.tasks||[];const u=()=>S.meta.reflows?.records||[];const p=(e,t)=>e.find(e=>e.id===t);const f=(e,t,n)=>{let s=e,a=0;for(const e of n.slice().sort((e,t)=>e.a-t.a)){
if(s>=t)break;if(e.a>s)a+=Math.min(e.a,t)-s;s=Math.max(s,e.b)}return a+Math.max(0,t-s)};const m=e=>[-1,0,1,2].map(t=>z(e,t))
;const h=e=>[...m(e).map(e=>["days",e,S.days[e]]),...["timer","planning","reflows",Ku,"tripHistory"].map(e=>["meta",e,S.meta[e]])]
;const y=(e,t)=>!!S.meta.timer&&(!!t&&t===S.meta.timer.taskId||!!S.meta.timer.planId&&(e?.id===S.meta.timer.planId||e?.parts?.some(e=>e.row.id===S.meta.timer.planId)))
;const g=e=>!!e&&e.flex===true&&(!e.parts||(!e.spanId||e.parts.length===2)&&e.parts.every(e=>e.row.flex===true));const v=e=>w(e,e?.taskId?p(d(),e.taskId):null);function w(e,t){if(!e)return false
;if(y(e,e.taskId)||!t||Wo(t))return true;if(t.cancelled)return!!e.src&&e.src!=="task"&&!g(e);return!g(e)}function b(e,t=B()){const n=new Date,a=J(n),i=s(a);const r=new Map(d().map(e=>[e.id,e]))
;const o=new Map;const u=m(t),p=[],h=[],v=new Set,b=[],k=[];const x=S.meta.planning||{};const I=e==="04:00"?1440:e?s(e):null;const E=[]
;if(e&&(!Number.isInteger(I)||I<=i||I>1440))E.push("请填写当前时刻之后、本记录日结束前的时间。");for(let e=0;e<u.length;e++){const t=u[e],s=(e-1)*1440-240;for(const e of S.days[t]?.tl||[]){
if(e.endISO&&Date.parse(e.endISO)<=+n)continue;const t=s+$i(e.start),a=s+$i(e.end);if(a>t)h.push({a:t,b:a,title:e.label||"已记录的实际时段"})}for(const e of Jo(t)){const n=Ko(t,e);const s=c(n.date,n.id)
;if(v.has(s))continue;v.add(s);const a=n.parts[0],i=n.parts.at(-1);if(!u.includes(a.date))continue;const d=(u.indexOf(a.date)-1)*1440-240+$i(a.row.start),f=d+n.minutes
;if(!Number.isInteger(d)||!Number.isInteger(f)||f<=d)continue;const m=r.get(n.taskId);const h=m&&Wo(m)?m.title:n.label||m?.title||l(n);if(n.taskId)o.set(n.taskId,(o.get(n.taskId)||0)+1);p.push({a:d,
b:f,slot:n,task:m,title:h,occupied:w(n,m),date:a.date,endDate:i.row.end==="24:00"?z(i.date,1):i.date})}}p.sort((e,t)=>e.a-t.a);const O=[],D=p.filter(e=>e.occupied);function j(e,n){
const s=n?.slot,a=e?.id||"";const r=a||"slot:"+s.id;const c=n?.title||e.title;const l={id:r,title:c,taskId:a,label:s?.label||"",date:n?.date||t,endDate:n?.endDate||t,start:s?.start||"",end:s?.end||"",
minutes:s?.minutes||0,primary:!!a&&x.primary?.[t]===a};const d=!!s&&!g(s);const u=y(s,a);const p=e&&!Wo(e)||u||d||s&&(n.a<0||n.a>=1440||n.b>1440||s.taskId&&!e)||e&&(e.day!==t||o.get(a)>1);if(p){
if(n&&n.b>i&&n.a<1440){const e=u?"计时中":d?"固定安排":"保留原安排";k.push({...l,flex:false,why:e,active:n.a<=i})}return}const f={...l,flex:true,why:s?"":"尚无时长"};O.push({task:e,x:n,row:f});b.push(f)}
for(const e of D){if(e.a>=1440||e.b<=0)continue;j(e.task,e)}for(const e of d()){if(e.day!==t||!Wo(e)||o.has(e.id))continue;j(e,null)}b.sort((e,t)=>Number(t.primary)-Number(e.primary))
;const q=k[0]||null,C=q?q.active?0:Math.max(0,s(q.start)-i):null;const M=e&&!E.length?f(i,I,[...D,...h]):null;return{day:t,at:i,spans:p,occupied:D,actual:h,choices:O,cutoff:I,output:{day:t,now:a,
next:q,gap:C,available:M,fixed:k,tasks:b,errors:E}}}const k=(e="")=>b(e).output;function x(e,t,n,s=false){const a=Math.max(t.a,n.a),o=Math.min(t.b,n.b),c=i(e,a)
;const l=c===e?"":c.slice(5,7)+"月"+c.slice(8)+"日 ";return"「"+t.title+"」与「"+n.title+"」在 "+l+r(a,o)+" 重叠 "+(o-a)+" 分钟。"+(s?"请先调整其中一个时段。":"请返回修改时间，或保留其中一项的原安排。")}function I(e,t,n,a){if(!t)return[]
;const i=m(n).map(e=>["days",e,S.days[e]]);const r=b("",n),c=s(t.start);const l={title:e.title,a:c,b:c+t.minutes};if(a&&e.done&&w(t,e))return i;for(const s of r.occupied){
if(s.slot.id===t.id&&s.date===t.date){
if(a&&e.cancelled&&(s.slot.taskId&&s.slot.taskId!==e.id||s.slot.start!==t.start||s.slot.end!==t.end||s.slot.label!==t.label))throw Error("「"+e.title+"」原先关联的时段已修改，请先核对时序。");continue}
if(o(l,s))throw Error(x(n,l,s,true))}if(!a)for(const e of r.actual){if(o(l,e))throw Error(x(n,l,e,true))}return i}function E(e,t){return e.day===t?[]:I(e,Yo(e),t,false)}function O(e){
if(!e.done&&!e.cancelled)return[];return I(e,e.cancelled?e.savedSlot:Yo(e),e.day,true)}function D(e,t,n,s){for(const t of s.slice().sort((e,t)=>e.a-t.a)){if(t.b<=e)continue;if(e+n<=t.a)break;e=t.b}
return e+n<=t?e:null}function j(e,t){const{output:n,at:i,choices:c,cutoff:l,occupied:d,actual:u}=e;const{errors:p}=n;const f=[];for(const e of Object.keys(t)){
if(t[e]?.mode!=="keep"&&!c.some(t=>t.row.id===e))p.push("有任务或安排已经变化，请重新选择。")}for(const e of c){const{x:n,row:a}=e,o=t[a.id]||{},c=o.mode||"keep";const d=n?r(n.a,n.b):"未定时间";const u={id:a.id,
taskId:a.taskId,title:a.title,before:d,after:d,mode:c,reason:"",changed:false,outcome:n?"kept":"unscheduled",beforeLabel:a.label,label:a.label||a.title,oldMinutes:a.minutes,minutes:a.minutes}
;const m={...e,out:u,mode:c};const h=e=>{u.reason=e;u.outcome="failed";m.failed=true;p.push("「"+a.title+"」"+e)};f.push(m);if(c==="keep")continue;if(c==="hold"){if(n){u.after="暂时搁置";u.changed=true
;u.minutes=0;u.outcome="held"}else u.reason="原本就没有安排时段。";continue}if(c==="tomorrow"){if(n)m.to={a:n.a+1440,b:n.b+1440};u.after=n?"明天 "+d:"明天 · 未定时间";u.changed=true;u.outcome="tomorrow";continue}
if(c!=="fit"){h("请重新选择调整方式。");continue}const y=Number(o.minutes??a.minutes);if(!Number.isInteger(y)||y<1||y>1440){h("请填写这次想投入的分钟数。");continue}const g=String(o.label||"").trim();if(g.length>160){
h("请把行动说明缩短至 160 字以内。");continue}m.name=g||a.label||a.title;m.n=y;u.requestedMinutes=y;if(o.start){const e=s(o.start);if(!Number.isInteger(e)||e<i||o.start==="24:00"){h("开始时间已过，请换一个起点。");continue}
if(e+y>(l??1440)){h("超出了可安排的时间范围。");continue}m.to={a:e,b:e+y}}else if(!l){if(n&&n.a>=i&&y<=a.minutes)m.to={a:n.a,b:n.a+y};else h("请指定开始时间，或先设定最晚结束时间。")}else m.auto=true}
const m=f.filter(e=>e.auto).sort((e,t)=>Number(t.row.primary)-Number(e.row.primary));const h=f.filter(e=>!e.auto&&e.to);let y;for(let e=0;e<=m.length;e++){
const e=new Set(f.filter(e=>!e.failed&&e.mode!=="keep").map(e=>e.x));y=[...u,...d.filter(t=>!e.has(t))];const t=[...y,...h.map(e=>e.to)];let n=false;for(const e of m){if(e.failed)continue
;const s=D(i,l,e.n,t);if(s===null){e.failed=true;e.to=null;e.out.outcome="failed";e.out.reason="没有足够的连续空档来安排 "+e.n+" 分钟，"+(e.x?"仍按 "+e.out.before+" 进行。":"仍未安排时间。");if(e.x){n=true;break}continue}e.to={
a:s,b:s+e.n};t.push(e.to)}if(!n)break}const g=f.filter(e=>e.to).map(e=>({...e.to,title:e.row.title,move:e,relocated:!e.x||e.to.a!==e.x.a||e.to.b!==e.x.b}));const v=[];const w=(t,n)=>{if(!o(t,n))return
;const s=x(e.day,t,n);p.push(s);v.push({first:t.title,second:n.title,start:a(Math.max(t.a,n.a)),end:a(Math.min(t.b,n.b)),minutes:Math.min(t.b,n.b)-Math.max(t.a,n.a)});for(const e of[t,n]){
if(!e.relocated)continue;const{move:t}=e;t.failed=true;Object.assign(t.out,{outcome:"failed",reason:"时间冲突，请返回修改。",changed:false,after:t.out.before})}};for(let e=0;e<g.length;e++){const t=g[e]
;if(t.relocated)for(const e of y)w(t,e);for(let n=0;n<e;n++){if(t.relocated||g[n].relocated)w(g[n],t)}}for(const e of f){if(e.mode!=="fit"||!e.to||e.failed)continue;const{out:t,to:n,x:s}=e
;t.after=r(n.a,n.b);t.minutes=e.n;t.label=e.name;t.changed=!s||s.a!==n.a||s.b!==n.b||e.name!==(e.row.label||e.row.title);if(t.changed)t.outcome="adjusted"}const b=f.map(e=>e.out);return{moves:f,
result:{...n,rows:b,collisions:v,changed:b.filter(e=>e.changed).length}}}function q(t={}){const n=b(t.until||"");const{moves:s,result:a}=j(n,t.edits||{});e.set(a,{ctx:n,moves:s,options:Y(t),
snapshot:JSON.stringify(h(n.day)),review:JSON.stringify(a)});return a}function C(t,i){const{ctx:r,options:o}=i;const c=new Date,l=s(J(c));if(B(c)!==r.day)throw Error("已经切换记录日，请返回重新选择。")
;if(JSON.stringify(h(r.day))!==i.snapshot)throw Error("相关任务、计时或日程已经变化，请返回核对后再预览。");let d=q(o);if(!d.errors.length&&n(d.rows,t.rows))return
;const u=i.moves.filter(e=>e.mode==="fit"&&e.out.changed&&e.to&&e.to.a<l);const f=Y(o);const m=u.filter(e=>!!f.edits[e.row.id].start);if(m.length&&r.cutoff>l){
for(const e of m)f.edits[e.row.id].start="";d=q(f);for(const t of m){const n=e.get(d).moves.find(e=>e.row.id===t.row.id);if(n?.to)f.edits[t.row.id].start=a(n.to.a)}d=q(f)}
const y=u[0]||i.moves.find(e=>!n(e.out,p(d.rows,e.row.id)));const g=y&&e.get(d).moves.find(e=>e.row.id===y.row.id);let v;if(u.length){
v="「"+y.row.title+"」原定 "+a(y.to.a)+" 开始，时间已过。"+(g?.to?"现在可以从 "+a(g.to.a)+" 开始，请核对后再确认。":"请返回调整开始时间或时长。")}else{v=d.errors[0]||(y?"「"+y.row.title+"」的可用时间已变化，请核对新安排。":"可用时间已变化，请重新预览。")}e.delete(t)
;throw Object.assign(Error(v),{preview:d,options:f})}function M(e,t){if(!e.to)return[];const n=e.x?.slot.parts||[],s=n[0]?.row;const r=e.to.a,o=e.to.b,c=i(t,r);const l=i(t,o-1)!==c
;const d=l?s?.spanId||V():null;const u=(t,a,i)=>{const r=n[t]?.row||s;const o={...r||{cat:zo(),src:"task",flex:true,taskId:e.task.id,label:e.task.title},id:n[t]?.row?.id||V(),start:a,end:i}
;if(d)o.spanId=d;else delete o.spanId;if(e.name&&e.name!==(e.row.label||e.row.title)){o.label=e.name;o.editedLabel=true}return o};const p=l||a(o)==="00:00"?"24:00":a(o);const f=[{date:c,
row:u(0,a(r),p)}];if(l)f.push({date:z(c,1),row:u(1,"00:00",a(o))});return f}const T=()=>{const e=new Set;return u().slice().reverse().map(t=>{const n=!t.undoneAt&&!e.has(t.day)
;if(!t.undoneAt)e.add(t.day);return{...Y(t),canUndo:n}})};function _(){if(Vu||Yu)throw Error("浏览器里的记录已变化，请先刷新。");if(t)throw Error("正在保存，请稍候。")}async function N(e,n){t=true;try{await Tr(e,h(n))
}finally{t=false}}function L(e,t){return Object.fromEntries(t.map(t=>[t,e.primary?.[t]||""]))}function R(e,t){if(!e.primary)e.primary={};for(const n of t){
const t=e.tasks.filter(e=>e.day===n&&!e.done&&!e.cancelled);const s=p(t,e.primary[n])||t[0];if(s)e.primary[n]=s.id;else delete e.primary[n]}}function H(e,t,n,s){return{
tasks:e.filter(e=>!!e.task).map(e=>Y(p(t.tasks,e.task.id))),primary:L(t,s),parts:e.flatMap(e=>e.parts.map(e=>({...Y(e),index:n(e.date).findIndex(t=>t.id===e.row.id)}))),
hadPlan:s.map(e=>[e,Array.isArray(S.days[e]?.plan)])}}function P(){const e=new Map;function t(t){if(!e.has(t)){const n=G(t);n.plan=n.plan||[];e.set(t,n)}return e.get(t)}return{remove({date:e,row:n}){
const s=t(e);s.plan=s.plan.filter(e=>e.id!==n.id)},insert({date:e,row:n,index:s}){const a=t(e);if(a.plan.some(e=>e.id===n.id))throw Error("有安排已改变，请刷新核对。");a.plan.splice(s??a.plan.length,0,Y(n))},
rows(t){return e.get(t)?.plan||Jo(t)},batch(t=[]){const n=new Map(t);return[...e].map(([e,t])=>{if(n.get(e)===false&&!t.plan.length)delete t.plan;return["days",e,t]})}}}
const U=e=>(e.outing?.route||[]).map(e=>[e.id,e.scene]);const F=e=>[e.name,[...e.owners].sort(),e.sources.map(e=>[e.taskId,e.day,e.placeId]).sort()];function W(e,t,n){
const s=new Set((t.requirements||[]).filter(e=>n.has(e.taskId)).map(e=>e.id));const a=t.checked.filter(e=>s.has(e)),i=t.skipped.filter(e=>s.has(e))
;const r=(t.outing?.decisions||[]).filter(e=>s.has(e.id));const o=e.inventory(t).all,c=[];for(const n of new Set([...r.map(e=>e.id),...a,...i])){const s=o.get(n),a=e.decision(t,n);if(s)c.push({id:n,
basis:F(s),...a?{mode:a.mode,scene:a.scene}:{}})}return{scene:t.scene,tripCount:S.meta.tripHistory?.trips?.length||0,checked:a,skipped:i,route:U(t),items:c}}function K(e,t,s,a){const i=a.marks
;if(!i||t.trip||B()!==a.day||t.scene!==i.scene||(S.meta.tripHistory?.trips?.length||0)!==i.tripCount||!n(i.route||[],U(t)))return s;const r=new Set(e.items(t).map(e=>e.id))
;const o=e.inventory(s).all,c=new Set;for(const a of i.items||[]){const{id:i,basis:r,mode:l,scene:d}=a,u=o.get(i)
;if(!u||!n(r,F(u))||e.decision(t,i)||t.checked.includes(i)||t.skipped.includes(i))continue;if(l){s=e.update(s,"decision",{id:i,mode:l,scene:d});if(e.decision(s,i)?.mode!==l)continue}c.add(i)}
const l=new Set(e.items(s).map(e=>e.id));for(const e of["checked","skipped"]){
for(const t of i[e])if((!i.items||c.has(t))&&!r.has(t)&&l.has(t)&&!s.checked.includes(t)&&!s.skipped.includes(t))s[e].push(t)}return s}function $(e,t,s,a=false){const i=Gu.model,r=i.current()
;const o=(r.requirements||[]).filter(e=>t.has(e.taskId)&&e.used);if(!a){s.used=Y(o);if(!r.trip)s.marks=W(i,r,t)}else if(s.used?.length){r.requirements=[...r.requirements||[],...Y(s.used)]}
let c=i.syncPlans(r,Y(e.tasks));if(a)c=K(i,r,c,s);if(!n(c.trip?.bag,r.trip?.bag))throw Error("随身物品有变化，请重新核对。");return["meta",Ku,c]}async function X(t){_();const n=e.get(t)
;if(!n||n.review!==JSON.stringify(t))throw Error("请重新预览后再确认。");const{moves:s,ctx:a}=n,i=a.day;if(t.errors.length)throw Error(t.errors[0]);if(!t.changed)throw Error("还没有需要更改的安排。");C(t,n)
;const r=new Date;const o=s.filter(e=>e.out.changed),c=z(i,1);const l=[i,c,z(i,2)];const p=Y(S.meta.planning||{tasks:[]}),f=P();const m=o.map(e=>({...e,parts:e.x?.slot?.parts||[]}))
;const h=H(m,p,Jo,l);h.neighbours=h.parts.flatMap(e=>Jo(e.date).filter(t=>t.id!==e.row.id&&or(t,e.row)).map(t=>({date:e.date,row:Y(t)})));const y={id:V(),day:i,at:r.toISOString(),rows:Y(t.rows),
fixed:Y(t.fixed),before:h};const g=new Set(o.filter(e=>e.mode==="tomorrow"&&e.task).map(e=>e.task.id));for(const e of h.parts)f.remove(e);const v=o.map(e=>({...e,parts:M(e,i)}))
;for(const e of v)for(const t of e.parts)f.insert(t);const w=f.batch();if(g.size){for(const e of p.tasks){if(!g.has(e.id))continue;(p.moves??=[]).push({id:e.id,title:e.title,from:i,to:c,
at:r.getTime(),adjustmentId:y.id});e.day=c;if(p.home?.selected===e.id){y.selected=Y(p.home);delete p.home.selected}}R(p,[i,c]);w.push(["meta","planning",p],$(p,g,y))}y.after=H(v,p,f.rows,l)
;delete y.after.hadPlan;const b={...S.meta.reflows,records:u().slice(),original:{...S.meta.reflows?.original}};if(!b.original[i]){b.original[i]={at:y.at,
parts:a.spans.filter(e=>e.a<1440&&e.b>0).flatMap(e=>Y(e.slot.parts)),tasks:Y(d().filter(e=>e.day===i))}}b.records.push(y);w.push(["meta","reflows",b]);await N(w,i);e.delete(t);return Y(y)}
async function Q(e){_();const t=u(),s=t.findIndex(t=>t.id===e),a=t[s];if(!a||a.undoneAt||t.some((e,t)=>t>s&&e.day===a.day&&!e.undoneAt))throw Error("请先撤销这一天最近的一次调整。");const i={...S.meta.reflows,
records:t.slice()},r={...a},{before:o,after:l,day:d}=r;i.records[s]=r;const f=()=>{throw Error("相关任务或时段已修改，已保留新的内容，不能直接撤销。")};const h=new Set(l.tasks.map(e=>e.id))
;const y=new Set([...l.parts,...o.parts].map(e=>e.row.id));const g=S.meta.timer;if(g&&(h.has(g.taskId)||y.has(g.planId)))throw Error("相关任务还在计时，请先停止计时。");const w=Y(S.meta.planning||{tasks:[]})
;for(const e of l.tasks)if(!n(e,p(w.tasks,e.id)))f();const b=new Map(l.parts.map(e=>[c(e.date,e.row.id),e.row]));for(const e of m(d)){for(const t of Jo(e)){if(!y.has(t.id)&&!h.has(t.taskId))continue
;const s=c(e,t.id);if(!n(t,b.get(s)))f();b.delete(s)}}if(b.size)f();const k=P();for(const e of l.parts)k.remove(e);for(const e of o.parts){for(const t of k.rows(e.date)){
if(v(t)&&or(e.row,t)&&!(o.neighbours||[]).some(s=>s.date===e.date&&n(t,s.row)))f()}}for(const e of o.parts.slice().sort((e,t)=>e.index-t.index))k.insert(e);const x=k.batch(o.hadPlan),I=new Set
;for(const e of o.tasks){const t=p(w.tasks,e.id);if(t.day===e.day)continue;I.add(e.id);t.day=e.day}if(I.size){w.moves=(w.moves||[]).filter(t=>t.adjustmentId!==e);for(const e of[d,z(d,1)]){
if(l.primary[e]===o.primary[e])continue;if((w.primary[e]||"")!==l.primary[e])f();if(o.primary[e])w.primary[e]=o.primary[e];else delete w.primary[e]}
if(r.selected&&w.home?.key===r.selected.key&&!w.home.selected)w.home.selected=r.selected.selected;x.push(["meta","planning",w],$(w,I,r,true))}r.undoneAt=(new Date).toISOString()
;x.push(["meta","reflows",i]);await N(x,d);return Y(r)}return{info:k,preview:q,apply:X,undo:Q,history:T,occupies:v,checkMove:E,checkRestore:O}})();const Qu=(()=>{const e="stream20-plan-drafts",t={
day:B(),part:"daily",edit:null,busy:false,mini:"",stopped:"",lastDay:B()};const n=(()=>{try{return JSON.parse(lt.getItem(e))||{}}catch{return{}}})()
;document.addEventListener("stream20:loaded",()=>Object.assign(n,Oe.inputs[e]||{}));const s=()=>{try{lt.setItem(e,JSON.stringify(n))}catch{re("草稿仅在本页保留，请及时保存。")}};const a=(e,t)=>e.find(e=>e.id===t)
;const i=()=>({version:1,tasks:[],primary:{},directions:[],focuses:[],moves:[],...S.meta.planning});const r=()=>Gu.model;const o=(e,t=i())=>t.tasks.filter(t=>t.day===e);const c=Wo
;const l=(e,t)=>a(o(e,t).filter(c),t.primary[e])||o(e,t).find(c);const d=e=>e===B()?"今天":e===z(B(),1)?"明天":e===z(B(),-1)?"昨天":F(e);const u=(e,t)=>t.placeId?r().place(e,t.placeId):null
;const p=(e,t)=>t.placeId&&!r().enabled(e.places).some(e=>e.id===t.placeId);const f=(e,t)=>(u(e,t)?.name||t.placeName||"原地点")+(u(e,t)?"已停用":"已删除")
;const m=(e,t)=>[e.when,u(t,e)?.name||e.placeName].filter(Boolean).map(L).join(" · ")
;const h=e=>'<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="'+e+'"/></svg>'
;const y=h("M4 12h16M12 4v16"),g=h("m9 6 6 6-6 6"),v=h("m6 9 6 6 6-6"),w=h("m4 12 5 5 11-11");const b=(e,t,n="",s="")=>'<button type="button" data-do="'+e+'" class="'+n+'" '+s+">"+t+"</button>"
;const k=e=>'<button type="submit" class="leaf-primary">'+e+"</button>";const x=(e,t,n)=>'<option value="'+L(e)+'"'+(e===n?" selected":"")+">"+L(t)+"</option>"
;const I=(e,t)=>'<section class="leaf" data-day="'+L(e)+'">'+t+"</section>";const E=(e,t)=>'<div class="leaf-head"><h1>'+e+"</h1>"+t+"</div>"
;const O=(e,t,n,s="",a=200)=>"<label>"+t+'<input name="'+e+'" maxlength="'+a+'" autocomplete="off" placeholder="'+L(n)+'" value="'+L(s)+'"></label>';const D=e=>'<p class="leaf-note">'+e+"</p>"
;const j=(e,t,n,s)=>"<label>"+t+'<textarea maxlength="480" rows="2" name="'+e+'" placeholder="'+L(n)+'">'+L(s)+"</textarea></label>";function q(){if(Vu||Yu)throw Error("记录已变动或无法读取。请先刷新，草稿会保留。")}
async function C(e,t=[],n=true,s=[],a=[]){q();const i=[["meta","planning",e],...t];if(n)i.push(["meta",Ku,r().syncPlans(r().current(),e.tasks)]);await Tr(i,s,a)}function M(e){
return[B(),e.trip?.id||"room",e.scene,e.trip?.stop||0].join("/")}const T=()=>t.part==="week"?"week:"+t.day:t.day;const _=()=>n[T()];const R=()=>t.edit||_()?.id||"";function P(e){t.day=e;t.part="daily"
;t.edit=null;render(true)}function W(e){const t=Object.fromEntries(new FormData(e));if(e.id==="plan-form"){n[e.dataset.day]={id:e.dataset.edit,fields:t,
details:!e.querySelector(".leaf-details").hidden,timing:!e.querySelector(".leaf-timing").hidden}}else{const s="week:"+e.dataset.day;n[s]={...n[s],[e.id]:t}}s()}function $(e){return o(e).length>0}
function G(e,t,n){const s=a(t.tasks,n),i=_()?.id===n?_():null,o=r().current();const c=s&&Yo(s);const u={title:"",...s,items:s?r().itemText(o,s):"",slot:c?.id||"",start:c?.start||"",end:c?.end||"",
cat:c?.cat||zo(),flex:c?.flex===true?"flex":"fixed",...i?.fields};const m=Vo(e,n),h=!!(i?.details||!i&&s&&(s.first||s.criteria||s.items?.length||s.placeId||s.mini||s.when||s.focusId))
;const y=!!(i?.timing||!i&&c);const w=r().enabled(o.places);const I=p(o,u);const E=t.focuses.filter(t=>t.week===U(e)||t.id===u.focusId);const q=s?"编辑这件事":!l(e,t)?d(e)+"，你最想完成什么？":"还想做些什么？"
;const C=c?"时序 · "+c.start+" – "+c.end:"安排具体时间"
;return'<form id="plan-form" data-day="'+e+'" data-edit="'+L(n)+'">'+'<div class="leaf-scroll"><h2 class="leaf-question">'+q+"</h2>"+'<textarea name="title" aria-label="计划内容" required rows="2" maxlength="240" enterkeyhint="done" placeholder="写下一件想完成的事">'+L(u.title)+"</textarea>"+(u.focusId?D("本周重点　"+L(a(t.focuses,u.focusId)?.title)):"")+b("details","第一步、地点与准备"+v,"leaf-fold",'aria-expanded="'+h+'"')+'<div class="leaf-details" '+(h?"":"hidden")+">"+j("first","坐下来，第一步做什么？","从一个看得见的动作开始",u.first)+j("mini","只有 10 分钟时","先做哪一小部分？",u.mini)+j("criteria","怎样才算完成？","写下你想看到的结果",u.criteria)+O("when","准备什么时候开始？","比如，午饭后",u.when)+'<label>在哪里做？<select name="placeId">'+x("",I?"不限定地点（当天各处）":"不限定地点",u.placeId)+w.map(e=>x(e.id,e.name,u.placeId)).join("")+(I?x(u.placeId,f(o,u)+" · 暂不关联",u.placeId):"")+"</select></label>"+(I?'<p class="leaf-missing" id="location-note">保留原地点时，物品不会加入出门清单。选好新地点后点「保存计划」。</p>':"")+O("items","需要带上什么？","用顿号分开，加入对应的出门清单",u.items,480)+(E.length?'<label>关联本周重点<select name="focusId">'+x("","独立安排",u.focusId)+E.map(e=>x(e.id,e.title,u.focusId)).join("")+"</select></label>":"")+"</div>"+b("timing",C+v,"leaf-fold",'aria-expanded="'+y+'"')+'<div class="leaf-timing" '+(y?"":"hidden")+">"+'<label>关联已有时序<select name="slot">'+x("","自行填写",u.slot)+m.map(e=>x(e.id,F(e.date)+" "+e.start+"–"+e.end+" "+e.label,u.slot)).join("")+"</select></label>"+'<div class="leaf-pair"><label>开始'+Er('name="start"',"开始时间",u.start,true)+"</label><label>结束"+Er('name="end"',"结束时间",u.end,true)+"</label></div>"+'<div class="leaf-pair"><label>时序分类<select name="cat">'+Nr(u.cat)+"</select></label>"+'<label>重新安排时<select name="flex">'+x("fixed","固定安排",u.flex)+x("flex","可以调整",u.flex)+"</select></label></div>"+D("结束早于开始时跨午夜。凌晨 4 点前开始的安排记在次日凌晨。")+b("unslot","清除时间关联","leaf-plain")+"</div>"+'<p class="leaf-error" role="alert"></p></div>'+'<div class="leaf-foot">'+(n==="new"&&!$(e)?b("week","本周重点"+g):b("discard","取消编辑"))+k("保存计划")+"</div></form>"
}function X(e,t){const n=i(),s=a(n.focuses,e.focusId),o=a(n.directions,s?.directionId);const c=Yo(e),l=Go(e),d=r().itemText(t,e)
;const u=[m(e,t),c?'<a href="#tl?date='+L(c.date)+'">'+L(c.start)+" – "+L(c.end)+"</a>":"",l.elapsedMs?"已投入 "+Xo(l):"",l.running?"计时中":""].filter(Boolean)
;return(u.length?D(u.join("　")):"")+(d?D("带上　"+L(d)):"")+(s?b("week","本周 · "+L(s.title)+g,"leaf-trace",'data-focus="'+L(s.id)+'" title="'+L(o?.title)+'"'):"")}function Q(e,t,n,s,a){
const i=!c(e),r=uc.resolve(e);const o=!i&&p(a,e);const l=o?'<p class="leaf-missing">'+L(f(a,e))+(e.items?.length?"，物品暂未加入出门清单。":"。")+"</p>"+b("relink","重新选择地点"+g,"leaf-direct"):""
;const d=i?e.cancelled?b("restore","恢复计划"):b("done","撤销完成"):(t?"":b("main","设为最重要"))+b("done","标记完成")+(e.day<=B()?b("move","移到明天"):"")+(e.day!==B()?b("toToday","移到今天"):"")+(n>0?b("up","上移"):"")+(n<s-1?b("down","下移"):"")+b("cancelTask","取消计划")
;return'<article data-task="'+L(e.id)+'" class="leaf-task '+(t?"prime":"")+'">'+(t?'<div class="leaf-kicker">最重要的一件事</div>':"")+'<div class="leaf-title">'+b("edit",L(e.title),"leaf-name")+(t?'<span class="leaf-edit" aria-hidden="true">编辑</span>':"")+"</div>"+(c(e)&&ac(e.id)?se.inPlan(e):t&&r.step!==e.title?'<div class="leaf-first"><small>'+(r.source==="first"?"第一步":r.source==="running"?"正在做":"这次先做")+"</small>"+L(r.step)+"</div>":"")+(t||i||o?X(e,a):"")+l+'<div class="leaf-tools">'+(t&&e.day===B()?b("focus","去行动"+g,"leaf-direct"):"")+(i?d:b("done","完成")+'<details class="leaf-ops"><summary>更多操作'+v+"</summary><div>"+d.replace(b("done","标记完成"),"")+"</div></details>")+"</div></article>"
}function Z(e,t){const s=o(e,t),i=l(e,t),u=s.filter(e=>c(e)&&e!==i);const p=s.filter(e=>!c(e)),f=t.moves.filter(t=>t.from===e);const m=R()||(!s.length?"new":"");const h=m==="new"||a(s,m)
;const w=(t,s)=>b(s,d(t)+(t!==e&&n[t]?.fields?.title?'<span class="draft-dot" aria-label="有草稿"></span>':""),"",'aria-pressed="'+(e===t)+'"')
;const k='<button type="button" class="leaf-date" aria-label="选择计划日期" aria-haspopup="dialog" data-schedule="date" id="plan-date" value="'+e+'">'+F(e)+" · "+K(e)+v+"</button>"
;const x=E(k,'<div class="leaf-tabs">'+w(B(),"today")+w(z(B(),1),"tomorrow")+"</div>")
;const O=f.length?'<details class="leaf-moved"><summary>已改期 · '+f.length+" 件"+v+"</summary>"+f.map(e=>D(L(e.title)+" → "+F(e.to))).join("")+"</details>":""
;if(h)return I(e,x+G(e,t,m).replace('<p class="leaf-error"',(s.length?"":O)+'<p class="leaf-error"'));const j=r().current()
;return I(e,x+'<div class="leaf-scroll">'+(i?Q(i,true,0,1,j):'<h2 class="leaf-question">'+d(e)+"的安排</h2>")+(u.length?"<h3>其他事情</h3>"+u.map((e,t)=>Q(e,false,t,u.length,j)).join(""):"")+(p.length?"<h3>已完成与已取消</h3>"+p.map(e=>Q(e,false,0,0,j)).join(""):"")+O+"</div>"+'<div class="leaf-foot">'+b("week","本周重点"+g)+b("new",y+"再写一件","leaf-primary")+"</div>")
}function ee(e,n){const s=_(),i=U(e),r=n.directions.filter(e=>!e.paused),o=a(n.directions,t.dir);const c=s?.["direction-form"]||o||{},l=s?.["focus-form"]||{};const u=E("本周重点",b("daily","返回"+d(e)+g))
;const p=F(i)+" — "+F(z(i,6));const f=n.focuses.filter(e=>e.week===i||e.id===t.trace);return I(e,u+'<div class="leaf-scroll leaf-week">'+D(p)+f.map(t=>{
const s=n.tasks.filter(e=>e.focusId===t.id),i=a(n.directions,t.directionId)
;return'<article data-week="'+L(t.id)+'">'+(i?D("方向　"+L(i.title)+(i.paused?" · 已暂停":"")):"")+"<h2>"+L(t.title)+"</h2>"+s.map(e=>D(F(e.day)+"　"+L(e.title)+(e.done?"　已完成":e.cancelled?"　已取消":""))).join("")+b("derive","写成"+d(e)+"的行动"+g,"leaf-direct")+"</article>"
}).join("")+'<form id="focus-form" data-day="'+e+'">'+O("title","这周希望推进什么？","写下一件具体的事",l.title)+(r.length?'<label>长期方向<select name="directionId">'+r.map(e=>x(e.id,e.title,l.directionId)).join("")+x("","暂不关联",l.directionId)+"</select></label>":"")+k("保存重点")+"</form><h3>长期方向</h3>"+n.directions.map(e=>'<article data-direction="'+L(e.id)+'">'+L(e.title)+(e.paused?"（已暂停）":"")+'<div class="leaf-tools">'+b("dirEdit","修改")+b("pause",e.paused?"恢复方向":"暂停方向")+"</div></article>").join("")+'<form id="direction-form" data-day="'+e+'">'+O("title",o?"修改长期方向":"未来想往哪里走？","可选，随时可以调整",c.title)+'<input type="hidden" name="directionKey" value="'+L(c.directionKey||c.id)+'">'+k(o?"保存修改":"添加方向")+"</form></div>")
}function ne(){const e=i();return t.part==="week"?ee(t.day,e):Z(t.day,e)}const se=(()=>{const e="stream20-interrupt-draft",n="stream20-quick-draft",s="stream20-flow-draft";let l="",d="";const u=()=>{
const e=S.meta.reflows?.records?.at(-1);return[e?.id,e?.undoneAt].join("/")};function p(){try{if(O.flow){l||=V();const e=JSON.stringify({...O.flow,owner:l,revision:u()});lt.setItem(s,e)}else{
if(m(s)?.owner===l)lt.removeItem(s);l="";d=""}}catch{re("浏览器无法保存日程草稿，请在关闭前核对。")}}function f(){d="";try{const e=m(s);if(e?.day===B()&&e.edits&&typeof e.edits==="object"){l=e.owner||V()
;if(e.revision===u()){const t=new Map(Xu.info().tasks.map(e=>[e.id,e]));const n=Object.entries(e.edits).filter(([e,n])=>{const s=t.get(e);return s&&n.original===JSON.stringify([s.title,s.start,s.end])
});d=n.length<Object.keys(e.edits).length?"有事项已变动，只恢复了仍匹配的输入。请重新核对。":"已找回上次的输入，请重新预览。";return{day:e.day,until:e.until,edits:Object.fromEntries(n)}}d="上次预览后日程已经更新。请按当前安排重新选择。"}}catch{
d="上次的日程草稿未能读取。原计划未受影响。"}return{day:B(),until:"",edits:{}}}const m=e=>{try{return JSON.parse(lt.getItem(e)||"null")}catch{return null}};function y(e,t){try{
t?lt.setItem(e,JSON.stringify(t)):lt.removeItem(e)}catch{re("浏览器不能保存草稿，请先保存再关闭。")}}const w=h("M3 11a9 9 0 1 1 3.1 7.6M3 4v7h7");const k=h("M4 12h16m-6-6 6 6-6 6");const I=h("m15 5-7 7 7 7")
;const E=m(e);const O={panel:E?.taskId?"pause":"",pause:E,minutes:null,quick:m(n)||{},current:null,place:null,custom:false,summary:false,flow:null,preview:null,editStep:false,autofocus:false}
;document.addEventListener("stream20:loaded",()=>{O.pause=m(e);O.panel=O.pause?.taskId?"pause":"";O.quick=m(n)||{}});const j=()=>a(i().tasks,O.pause?.taskId)
;const T=()=>fe==="home"&&document.body.dataset.space!=="nature";const _=(e,t,n="",s="")=>b(e,t,n,s);const R=(e,t,n="")=>_(e,t,"leaf-primary",n);const P=()=>_("restart",w+"重新开始","restart-link")
;const z=e=>{const t=Xo(Go(e));return t?"此前已投入 "+t:""};const U=e=>uc.resolve(e).step;const W=e=>'<p class="return-words">'+L(U(e))+"</p>";const K=e=>{
const t="<span>"+(uc.resolve(e).source==="chosen"?"这次先做":"上次停在这里")+"</span>"+L(U(e));return e.day>B()?'<div class="find-resume">'+t+"</div>":_("findResume",t+g,"find-resume")};function $(e){
const t=sc(e.id);if(!t||!t.note||ac(e.id))return"";return'<details class="previous-words"><summary>查看上次的说明'+v+"</summary><p>"+L(t.note)+"</p>"+_("editResume","修改说明")+"</details>"}
function G(e,t,n,s,a){const i=Yo(e),r=z(e),o=uc.resolve(e).source==="chosen";const c=(e,t)=>t?"<div><b>"+e+"</b><span>"+L(t)+"</span></div>":""
;return P()+'<section class="leaf action-page rejoin-page" data-active="'+L(e.id)+'">'+n+'<div class="leaf-scroll">'+ae(a)+'<div class="leaf-caption"><span>'+(o?"这次先做":t.note?"上次停在这里":"上次的行动")+"</span>"+s+"</div>"+'<h1 class="return-title">'+L(e.title)+"</h1>"+W(e,t)+'<div class="return-facts">'+(r?'<a href="#tl?date='+H(new Date(t.at))+'">'+r+g+"</a>":"")+"</div>"+'<details class="original-task"><summary>原计划与完成标准'+v+"</summary>"+(o?c("上次说明",t.note):"")+c("目标",e.title)+c("第一步",e.first)+c("完成标准",e.criteria)+c("最小行动",e.mini)+c("时机",e.when)+c("计划时段",i&&F(i.date)+"　"+i.start+" – "+i.end)+_("finishTask","已经完成")+"</details>"+'</div><div class="leaf-foot">'+_("editResume",t.note?"修改说明":"补一句话")+R("resumeTask","接着做"+k)+"</div></section>"
}function X(e){const t=N("#restart-error");if(!t)return re(e);t.textContent=e;if(O.panel==="compare"||O.panel==="history")t.setAttribute("tabindex","-1")}function Q(e,t=false){O.panel=e;O.autofocus=t
;render(true);if(e&&e!=="flow")N(".leaf-scroll")?.scrollTo({top:0,behavior:"instant"});if(t)Z()}function Z(){const e=N("#pause-note")||N("#quick-step")||N("#quick-title")||N("#own-minutes")
;if(!e||!T())return;e.focus({preventScroll:true});if(e.type!=="number")e.setSelectionRange?.(e.value.length,e.value.length);O.autofocus=false}function ee(e,t,n="",s="",a="restartBack"){
const i=_(a,I+(a==="pauseCancel"?"取消":a==="restartBack"?"今天":"返回"),"restart-back")
;return'<section class="leaf action-page restart-page" id="restart-page" data-panel="'+O.panel+'">'+'<div class="leaf-head">'+i+"<h1>"+e+"</h1>"+(s||"<i></i>")+"</div>"+'<div class="leaf-scroll">'+t+'</div><p id="restart-error" role="alert"></p>'+(n?'<div class="leaf-foot">'+n+"</div>":"")+"</section>"
}function te(){const e=O.pause,t=j();const n=vt.pendingPause()?.id===e.id;const s=!t||!c(t)||!n&&!e.edit&&e.timerStart&&e.timerStart!==S.meta.timer?.startISO;const a=!!e.timerStart&&!e.edit
;const i='<label class="pause-question" for="pause-note">回来先接着做什么？</label>'+'<textarea id="pause-note" maxlength="1200" rows="4" spellcheck="false" placeholder="可以只写几个字">'+L(e.note||"")+"</textarea>"
;const r=n?"已找回中断草稿。请到「我的记录」核对 "+J(e.at)+" 的中断时刻，再保存说明。":s?"这件事或计时已变动。文字已保留，可复制后返回今天。":e.edit?"上次停在 "+F(H(new Date(e.at)))+" "+J(e.at):a?"按 "+J(e.at)+" 停表，填写的时间不计入任务。":"保留这句话，不增加计时记录。"
;const o=!e.note?.trim()
;return ee(e.edit?"修改说明":"被打断了",'<p class="pause-task">'+L(t?.title||e.display||"原任务")+"</p>"+i+D(r),n?R("pauseSave","核对中断时间"):s?_("pauseCancel","返回今天")+R("copyPause","选中文字"):'<span class="pause-moment">'+(a?J(e.at)+"　停在这里":"")+"</span>"+R("pauseEmpty","先停下",!o||e.edit?"hidden":"")+R("pauseSave",e.edit?"保存修改":a?"保存并停下":"保存说明",o&&!e.edit?"hidden":""),"","pauseCancel")
}function ne(){if(O.pause&&vt.pendingPause()?.id===O.pause.id){O.autofocus=false;Q("");return}if(m(e)?.id===O.pause?.id)y(e,null);O.pause=null;O.autofocus=false;t.stopped="";t.mini="";Q("")}
function se(t,n){const s=vt.pendingPause();if(s){O.pause={...s};Q("pause",true);return}if(!t||!c(t))throw Error("请选择一件未完成的事。");O.pause={...cc(t,n),display:t.title};y(e,O.pause);Q("pause",true)}
async function ie(){const t=O.pause;if(!t)return;const n=N("#pause-note")?.value??t.note;t.note=n;y(e,t);if(vt.pendingPause()?.id===t.id){location.hash="records";return}q();await dc({...t,
note:n.trim()},ne)}const ce=e=>O.place??(e.trip?.phase==="arrived"?e.scene:"");function le(e,t=Xu.info()){const n=new Set(t.fixed.filter(e=>!e.active&&e.taskId).map(e=>e.taskId))
;const s=i(),a=B(),r=ce(e);const l=e=>{const t=ac(e.id);return(t?.note?32:t?12:0)+(e.id===s.primary[a]?16:0)+(e.placeId&&e.placeId===r?4:0)+(O.minutes<=15&&e.mini?2:0)}
;return o(a,s).filter(e=>c(e)&&!n.has(e.id)&&(!r||!e.placeId||e.placeId===r)).sort((e,t)=>l(t)-l(e)||String(ac(t.id)?.at||"").localeCompare(ac(e.id)?.at||""))}function ue(e){const t=ce(e)
;return'<label class="leaf-picker restart-place">'+L(r().place(e,t)?.name||"选地点")+v+'<select id="restart-place" aria-label="我现在的位置">'+x("","不限地点",t)+r().enabled(e.places).map(e=>x(e.id,e.name,t)).join("")+"</select></label>"
}const pe=e=>e>=60?Math.floor(e/60)+" 小时"+(e%60?" "+e%60+" 分钟":""):e+" 分钟"
;const me=()=>'<label for="quick-title" class="start-question">接下来想做什么？</label>'+'<textarea id="quick-title" rows="2" maxlength="240" enterkeyhint="done" placeholder="写下一件事">'+L(O.quick.title||"")+"</textarea>"
;const he=()=>_("replan","调整接下来的安排"+g,"schedule-link")+_("rest","去看溪流");function ge(e){const t=Xu.info(),n=t.gap,s=t.next;const a=le(e,t).length>0
;const i='<div class="room"><div class="room-now"><span>现在</span><time>'+L(t.now)+"</time></div>"+(s?'<div class="next-fixed"><span>'+(n===0?"正在进行":"下一项固定安排")+"</span><b>"+L(s.start)+"　"+L(s.title)+"</b></div>":"")+"</div>"
;const r=s&&n!=null&&n>0?'<p class="open-gap">在这之前，还有 <b>'+pe(n)+"</b></p>":D(n===0?"目前有固定安排，请按实际情况选择。":"还没有明确的下一项固定安排。")
;const l=e=>'<button type="button" data-minutes="'+e+'" '+(n>0&&e>n?"disabled":"")+">"+e+" <small>分钟</small></button>"
;const d='<div class="choices">'+[5,10,15,30,60].map(l).join("")+_("custom","自定义","",'aria-expanded="'+O.custom+'"')+"</div>"
;const u=O.custom?'<div class="own-minutes"><label><input id="own-minutes" type="number" inputmode="numeric" step="1" min="1" max="1440" placeholder="实际可用分钟" aria-label="实际可用分钟" value="'+L(O.own||"")+'"></label>'+_("useOwn","选好了"+g)+"</div>":""
;let p=i+(a?r+"<h2>现在可以拿出多长时间？</h2>"+d+u:(s?r:"")+(o(B()).some(t=>c(t)&&t.placeId&&ce(e)&&t.placeId!==ce(e))?D("这里暂时没有匹配的行动，可以切换地点。"):"")+me())
;if(a)p+='<div class="fresh-links">'+_("writeQuick","直接写一件事"+g)+(S.meta.reflows?.records?.length?_("history","调整记录"):"")+"</div>";else p+='<div class="fresh-links">'+_("replan","调整安排"+g)+(S.meta.reflows?.records?.length?_("history","调整记录"):"")+"</div>"
;return ee("重新开始",p,a?he():_("rest","去看溪流")+R("quickStart","开始行动"+k),ue(e))}function ve(e){if(!Number.isInteger(e)||e<1||e>1440)throw Error("请填入实际可用的分钟数。");const t=Xu.info()
;if(t.gap>0&&e>t.gap)throw Error("离下一项固定安排只有 "+t.gap+" 分钟，请缩短这一次。");O.minutes=e;O.day=t.day;O.fixedAtPick=t.next?.id;O.gapAtPick=t.gap;O.editStep=false;O.current=le(r().current(),t)[0]?.id
;Q(O.current?"offer":"write",!O.current)}function we(e,t){const s=m(n)||{};if(e){const n=s.drafts??={};if(t==null)delete n[e.id];else n[e.id]={version:O.editBasis,text:t}
}else if(t==null)delete s.title;else s.title=t;delete s.steps;y(n,s);O.quick=s}const be=e=>uc.resolve(e,{minutes:O.minutes});function ke(e){const t=le(e),n=a(t,O.current)
;if(!n||O.panel==="write")return ee("重新开始",me(),_("rest","去看溪流")+R("quickStart","开始行动"+k),"","chooseAgain");const{step:s,source:i}=be(n),o=ac(n.id),c=i==="running"
;const l=O.editStep&&!c,d=O.quick.drafts?.[n.id];const u=l&&d?.version===uc.draftBasis(n)?d.text:s;const p=l?"写下眼前这一步":{mini:"可以先做这一小步",chosen:"这次先做",previous:"上次的行动",resume:"上次停在这里",
scheduled:"这次的安排",running:"正在做"}[i]||"现在可以从这里开始"
;const f='<div class="offer-time">这次拿出 <b>'+O.minutes+" 分钟</b>"+_("chooseAgain","修改")+"</div>"+'<p class="leaf-kicker">'+p+"</p>"+(l?'<textarea id="quick-step" maxlength="480" aria-label="这次先做" rows="3">'+L(u)+"</textarea>":'<h2 class="offer-step">'+L(u)+"</h2>")+(u!==n.title?D("所属计划　"+L(n.title)):"")+(n.placeId?D("地点　"+L(r().place(e,n.placeId)?.name||n.placeName)):"")+(!l?'<div class="fresh-links">'+(c?"":_("shrink","再缩小一点"+g))+_("rest","去看溪流")+"</div>":"")
;const m=l?_("keepOriginal","返回原行动")+R("shrink","保留这一步"):_("another","换一件")+R("quickStart",(c?"回到计时":o?"接着做":"开始行动")+k);return ee("重新开始",f,m,ue(e),"chooseAgain")}async function xe(){q()
;const e=r().current(),n=Y(i()),s=B();const o=!!N("#quick-title");const c=N("#quick-title")?.value.trim();let l=a(n.tasks,O.current);if(o){if(!c)throw Error("写下一件现在想做的事。");l={id:V(),day:s,title:c,
placeId:"",first:"",mini:"",criteria:"",when:"",items:[],createdAt:Date.now(),done:false,cancelled:false};n.tasks.push(l);oe(n,s)}else{if(!l||!a(le(e),l.id))throw Error("今天的安排有变化，请返回重新选择。")
;const t=Xu.info();if(t.day!==O.day||t.next?.id!==O.fixedAtPick||t.gap===0&&O.gapAtPick!==0)throw Error("已进入新的时段，请返回重新选择时间。")
;if(t.next&&t.gap>0&&t.gap<O.minutes)throw Error("现在离下一项安排还有 "+t.gap+" 分钟，请重新选时间。")}if(O.editStep&&!o)throw Error("请先保留或返回原行动。");const d=o?c:be(l).step;n.home={key:M(e),selected:l.id,show:true,
viaRestart:true,step:d};const u=[["meta","planning",n]];const p=()=>{we(o?null:l,null);O.current=null;t.mini="";t.stopped="";Q("")};if(Go(l).running){await Tr(u);p()}else await ec(l,false,{rows:u,
afterCommit:p,label:d,step:d})}function Se(e){
return e.fixed.length?'<h3>保持不变</h3><div class="fixed-times">'+e.fixed.map(e=>"<div><time>"+L(e.start+"–"+e.end)+"</time><span>"+L(e.title)+"</span><small>"+L(e.why||"固定")+"</small></div>").join("")+"</div>":""
}function Ie(e){if(e.errors?.length)return L(e.errors[0]);if(e.available==null)return"由你决定最晚安排到几点。睡眠、用餐和路程请另留时间。";return"这段时间里，日程空白合计 "+pe(e.available)+"。只安排你选的事。"}function Ee(){
const e=O.flow,t=Xu.info(e.until);const n=t.tasks.map(t=>{const n=e.edits[t.id]||{},s=n.mode||"keep";const a=t.start?t.start+"–"+t.end+" · "+t.minutes+" 分钟":"未排时间"
;return'<article data-flow="'+L(t.id)+'" data-original="'+L(JSON.stringify([t.title,t.start,t.end]))+'"><div class="flow-line">'+"<div><strong>"+L(t.title)+"</strong><p>"+(t.primary?"重点　":"")+L(a)+"</p></div>"+'<select name="mode" aria-label="'+L(t.title)+' 的安排">'+x("keep","保留原样",s)+x("fit","调整时间",s)+(t.taskId?x("hold","暂时搁置",s):"")+x("tomorrow","移到明天",s)+"</select></div>"+'<div class="flow-fields" '+(s==="fit"?"":"hidden")+">"+'<div class="leaf-pair"><label>本次分钟数<input inputmode="numeric" type="number" min="1" max="1440" name="minutes" placeholder="手动填写" value="'+L(n.minutes??(t.minutes||""))+'"></label>'+'<label>从几点开始<input type="time" name="start" value="'+L(n.start)+'"></label></div>'+'<label>这次先做什么<input type="text" name="label" maxlength="160" placeholder="可选，保留原任务" value="'+L(n.label)+'"></label></div></article>'
}).join("")
;const s=(d?D(d):"")+'<div class="flow-until"><label for="flow-until">今天最晚安排到</label><input id="flow-until" type="time" value="'+L(e.until)+'" aria-label="今天最晚安排到"></div>'+'<p id="free-total" class="leaf-note">'+Ie(t)+"</p>"+(n?"<h3>可以调整</h3>"+n:D("没有可调整的事项。可在计划或时序里标明哪些时间可以调整。"))+Se(t)+'<p class="leaf-note">原安排不会自动更改。填了截止时间，才会在这之前找连续空档。</p>'
;return ee("接下来的安排",'<form id="flow-form">'+s+"</form>",_("restartBack","放弃调整")+R("previewFlow","预览调整"+k,n?"":"disabled"),_("history","记录"),"chooseAgain")}function Oe(e){
const t=t=>e.querySelector("[name="+t+"]").value;const n=t("mode");const s={mode:n,original:e.dataset.original,minutes:t("minutes"),start:t("start"),label:t("label")};O.flow.edits[e.dataset.flow]=s
;e.querySelector(".flow-fields").hidden=n!=="fit"}function De(e,t=false){const n=e.rows.filter(e=>!t||e.changed)
;const s=e=>e.outcome||(e.reason?"failed":e.mode==="hold"?"held":e.mode==="tomorrow"?"tomorrow":e.changed?"adjusted":e.oldMinutes?"kept":"unscheduled");const a=e=>{
const t=e.before||"未排时间",n=e.after||"暂未安排";const a=e.reason==="时间冲突，请返回修改。";const i=a?(e.mode==="tomorrow"?"拟移至明天　":"原安排　")+t:e.reason
;const r=s(e)==="failed"?D(L(i).replace(/\d{2}:\d{2}–\d{2}:\d{2}/g,'<span class="time-pair">$&</span>')):'<div class="delta-time"><span>'+L(t)+"</span>"+(e.changed?k+"<b>"+L(n)+"</b>"+(e.oldMinutes&&e.minutes&&e.oldMinutes!==e.minutes?"<small>"+e.oldMinutes+" → "+e.minutes+" 分</small>":""):"")+"</div>"
;return'<article class="delta-row"><strong>'+L(e.title)+"</strong>"+(e.changed&&e.label&&e.label!==e.title?'<div class="new-label">'+L(e.label)+"</div>":"")+r+"</article>"};return Object.entries({
failed:"未能按要求调整",adjusted:t?"已调整":"本次调整",held:"暂时搁置",tomorrow:"移到明天",kept:"保持原安排",unscheduled:"原本未排时间"}).map(([e,t])=>{const i=n.filter(t=>s(t)===e)
;return i.length?"<h3>"+t+"</h3>"+i.map(a).join(""):""}).join("")}function je(){const e=O.preview
;const t=e.errors?.length?e.errors:!e.changed&&!e.rows.some(e=>e.outcome==="failed"||e.reason)?["没有需要变更的时段。"]:[];const n=[O.recheck,...t].filter(Boolean)
;const s=(n.length?'<div class="review-alert" role="alert">'+[...new Set(n)].map(e=>D(L(e))).join("")+"</div>":"")+De(e)+Se(e)
;return ee("调整前后",s,_("replan","返回修改")+R("applyFlow",O.recheck?"确认新安排":"确认应用",e.errors?.length||!e.changed?"disabled":""),_("restartBack","放弃"),"replan")}function Ae(e){const t=Xu.history()
;const n=t.map((e,t)=>{const n=e.rows.filter(e=>e.changed);const s=e.canUndo?_("undoFlow",w+"撤销本次调整","undo-link",'data-key="'+L(e.id)+'"'):e.undoneAt?D("已撤销"):""
;return'<details class="flow-log" '+(t?"":"open")+"><summary>"+F(e.day)+"　"+J(e.at)+"　"+n.length+" 项"+v+"</summary>"+De(e,true)+s+"</details>"}).join("")
;return ee(e?"已调整":"调整记录",n||D("还没有确认过日程调整。"),_("replan","再调整")+R("restartBack","回到今天"),"",e?"restartBack":"chooseAgain")}function qe(n,s){if(!O.panel)return"";if(O.panel==="pause"){
const n=O.pause,s=sc(n.taskId);if(!t.busy&&s&&(s.id===n.id||s.editId===n.id)){if(m(e)?.id===n.id)y(e,null);O.pause=null;O.panel="";return""}return te()}if(O.panel==="choose")return ge(s)
;if(O.panel==="offer"||O.panel==="write")return ke(s);if(O.panel==="flow")return Ee();if(O.panel==="compare")return je();return Ae(O.panel==="applied")}async function Ce(e){
if(!e||!c(e)||e.day>B())return;const n=Y(i()),s=r().current();n.home={key:M(s),selected:e.id,show:true,viaRestart:true,fromPast:e.day<B()};await C(n,[],false);t.mini="";t.stopped=""
;if(!O.pause)O.panel="";location.hash="home"}const Me={interrupt:e=>se(e,false),editResume:e=>se(e,true),pauseCancel:ne,pauseSave:ie,pauseEmpty:ie,copyPause:()=>{N("#pause-note").select()},
resumeTask:async e=>{if(!e||!ac(e.id))throw Error("这件事已经更新，请重新打开。");t.stopped="";t.mini="";await ec(e,false,{afterCommit:()=>{render(true);N(".leaf-scroll")?.scrollTo(0,0)}})},findResume:Ce,
restart:()=>{O.minutes=null;O.place=null;O.custom=false;O.current=null;O.own="";O.flow=null;O.preview=null;Q("choose")},restartBack:()=>{if(O.flow){O.flow=null;p()}O.preview=null;Q("")},
rest:()=>N("#breathe").click(),chooseAgain:()=>{O.custom=false;O.editStep=false;Q("choose")},custom:()=>{O.custom=!O.custom;Q("choose",O.custom)},useOwn:()=>ve(Number(N("#own-minutes")?.value)),
writeQuick:()=>Q("write",true),another:()=>{const e=le(r().current()),t=e.findIndex(e=>e.id===O.current);O.editStep=false;if(e.length<2){Q("write",true);return}O.current=e[(t+1)%e.length].id
;Q("offer")},keepOriginal:()=>{O.editStep=false;Q("offer")},shrink:async()=>{const e=a(i().tasks,O.current);if(!c(e))throw Error("任务已经改变，请重新选择。");if(O.editStep){q()
;await uc.accept(e,N("#quick-step").value,O.editBasis);we(e,null);O.editStep=false}else{O.editBasis=uc.draftBasis(e);O.editStep=true}Q("offer",O.editStep)},quickStart:xe,replan:()=>{
if(!O.flow||O.flow.day!==B())O.flow=f();Q("flow")},history:()=>Q("history"),previewFlow:()=>{if(O.flow.day!==B())throw Error("已切换到新的记录日，请返回重新查看。");document.querySelectorAll("[data-flow]").forEach(Oe)
;d="";O.recheck="";O.preview=Xu.preview(O.flow);Q("compare");N(".leaf-scroll")?.scrollTo(0,0)},applyFlow:async()=>{try{await Xu.apply(O.preview)}catch(e){if(!e.preview)throw e;O.preview=e.preview
;O.flow=e.options||O.flow;O.recheck=e.message;p();Q("compare");return}O.preview=null;O.flow=null;p();Q("applied")},undoFlow:async(e,t)=>{await Xu.undo(t.dataset.key);O.flow=null;p();O.preview=null
;Q("history")}};function Te(e,t,n,s){return Me[e](s,t)}function _e(t){const n=t.target;if(!n.isConnected)return;if(n.id==="pause-note"&&O.pause){O.pause.note=n.value;y(e,O.pause)
;if(!O.pause.edit&&N("[data-do=pauseEmpty]")){N("[data-do=pauseEmpty]").hidden=!!n.value.trim();N("[data-do=pauseSave]").hidden=!n.value.trim()}}else if(n.id==="quick-title"||n.id==="quick-step"){
if(n.id==="quick-title")we(null,n.value);else if(O.editStep)we(a(i().tasks,O.current),n.value)}else if(n.id==="own-minutes")O.own=n.value;else if(n.id==="flow-until"){O.flow.until=n.value;p()
;N("#free-total").textContent=Ie(Xu.info(O.flow.until))}else if(n.closest("[data-flow]")&&O.flow){Oe(n.closest("[data-flow]"));p()}}document.addEventListener("input",_e)
;document.addEventListener("change",e=>{if(e.target.id==="restart-place"){O.place=e.target.value;O.editStep=false;if(O.panel==="offer")O.current=le(r().current())[0]?.id;Q(O.panel)}else _e(e)})
;document.addEventListener("click",e=>{const t=e.target.closest("#restart-page [data-minutes]");if(t)ye(()=>ve(Number(t.dataset.minutes)))});document.addEventListener("submit",e=>{
if(e.target.id==="flow-form"){e.preventDefault();ye(Me.previewFlow)}});document.addEventListener("keydown",e=>{if(e.isComposing||!N("#restart-page")||!T()||Or().open)return
;if(e.key==="Enter"&&e.target.id==="own-minutes"){e.preventDefault();ye(Me.useOwn)}if(e.key==="Enter"&&(e.metaKey||e.ctrlKey)&&e.target.id==="pause-note"){e.preventDefault();ye(ie)}
if(e.key==="Escape"&&!e.defaultPrevented){if(O.panel==="pause")ne();else Me.restartBack()}});let Ne=J(new Date);function Le(){if(!de||document.hidden||t.busy||!O.panel||!T())return;const e=J(new Date)
;if(Ne===e)return;Ne=e;if(O.panel==="choose"&&!document.activeElement?.matches("input,textarea,select"))render(true)
;if(O.panel==="flow"&&N("#free-total"))N("#free-total").textContent=Ie(Xu.info(O.flow.until))}document.addEventListener("visibilitychange",Le);window.addEventListener("pageshow",Le)
;window.addEventListener("river-time",Le);document.addEventListener("stream20:render",()=>{document.body.dataset.panel=N("#restart-page")?.dataset.panel||"";if(O.autofocus&&N("#restart-page"))Z()})
;return{page:qe,entry:P,resumePage:G,inPlan:K,lastNote:$,knows:e=>Object.hasOwn(Me,e),handle:Te,error:X}})();function ae(e){if(!e.trip)return"";const t=r().missing(e);if(!t.length)return""
;const n=t.filter(t=>e.trip.pickups?.includes(t.id));const s=n.length?(e.trip.phase==="transit"?"到站再拿":"记得领取")+" · "+n.map(e=>L(e.name)).join("、"):"还有 "+t.length+" 件没带，查看清单"
;return b("leave",s+g,"leaf-missing")}function ie(){let e;try{e=r().current()}catch{return Gu.view()}const n=i(),s=B(),d=e.trip,u=n.home?.key===M(e)?n.home:{};const p=se.page(n,e);if(p)return p
;const f=n.tasks.find(e=>e.id===S.meta.timer?.taskId&&c(e));const m=d?d.phase==="arrived"||d.phase==="transit"&&u.show||u.viaRestart:u.show;if(!m){let e=Gu.view()
;if(S.meta.timer)e=e.replace(">当前行动<",">计时中<").replace(">看行动<",">计时中<");return e+se.entry()}const k=o(s,n).filter(c);if(f&&!k.some(e=>e.id===f.id))k.unshift(f);const I=a(n.tasks,u.selected)
;if(I&&c(I)&&I.day<s&&u.fromPast&&!a(k,I.id))k.push(I);const E=k.filter(t=>t.placeId===e.scene);const O=a(n.tasks,u.selected)
;const j=(O&&!O.cancelled&&(O.day===s||u.fromPast)&&(c(O)||u.finished)?O:null)||(d?a(E,n.primary[s])||E[0]:f)||l(s,n)||f;const q=d?.phase==="transit"
;const C='<div class="leaf-stage"><b>'+L(q?"前往"+d.name:d?.name||"当前行动")+"</b>"+(d?"<small>第 "+d.stop+" 站</small>":"")+b("leave",(q?"回到途中":d?"离开时核对":"出门检查")+g)+"</div>"
;const T=k.length>1||j&&!c(j)&&k.length?'<label class="leaf-picker">换一件'+v+'<select id="choose-task" aria-label="切换当前行动">'+(j&&!k.includes(j)?x(j.id,j.title,j.id):"")+k.map(e=>x(e.id,e.title,j?.id)).join("")+"</select></label>":""
;let _,N;const R=j&&c(j)&&!Go(j).running&&ac(j.id);if(R)return se.resumePage(j,R,C,T,e);if(!j){_="<h1>现在想做什么？</h1>"+D("只写一件事，也可以开始。");N=b("writeNow",y+"写计划","leaf-primary")}else{
const a=j,i=Go(a),r=i.running&&c(a),o=a.done,u=t.mini===a.id,p=t.stopped===a.id&&!r&&!o;const f=Yo(a);const m=uc.resolve(a,{mini:u});const y=["scheduled","chosen","previous"].includes(m.source)
;const v=m.step;const k=r&&m.step!==a.title?m.step:"";const x=[a.day!==s?F(a.day):"",a.when,f?f.start+" – "+f.end:""].filter(Boolean).join(" · ")
;const I=r?"正在做":o?"今天的行动":a.id===l(s,n)?.id?"今天最重要的事":d&&a.placeId===e.scene?"在这里做":"当前行动"
;_='<div class="leaf-caption"><span>'+I+"</span>"+T+"</div>"+"<h1>"+L(a.title)+"</h1>"+(x?D(L(x)):"")+(r?'<a aria-label="查看时序" class="tl-elapsed" href="#tl">'+So()+"<small>查看时序"+g+"</small></a>":"")+(o?'<div class="leaf-check">'+w+"已完成</div>":p?"<h2>这件事做完了吗？</h2>":k?'<div class="leaf-first live-step"><small>这次先做</small>'+L(k)+"</div>":r&&a.criteria?'<div class="leaf-first"><small>完成标准</small>'+L(a.criteria)+"</div>":v!==a.title?'<div class="leaf-first"><small>'+(u?"先做 10 分钟":y?"这次先做":"第一步")+"</small>"+L(v)+"</div>":"")+(!r&&i.elapsedMs?'<a class="leaf-sum" href="#tl?date='+L(f?.date||a.day)+'">已投入 '+Xo(i)+g+"</a>":"")+(r&&i.elapsedMs?D("此前已投入 "+Xo(i)):"")+(S.meta.timer&&!r?'<a class="leaf-sum" href="#tl">正在计时 · '+L(S.meta.timer.label||kr(S.meta.timer.cat).name)+g+"</a>":"")
;if(r)N=b("interrupt","被打断了","interrupt-link")+b("stop","停止计时","leaf-primary");else if(o)N=b("undoTask","撤销完成")+'<a href="#plan" class="leaf-primary">查看计划'+g+"</a>";else if(p){
_+=b("interrupt","留一句话再走"+g,"interrupt-link");N=b("resumeLater","稍后继续")+b("finishTask","确认完成","leaf-primary")}else{if(a.mini)_+=b("mini",(u?y?"回到这次安排":"回到第一步":"只有 10 分钟？")+g,"leaf-tiny")
;_+=b("finishTask","直接完成","quick-complete");N=b("interrupt","被打断了","interrupt-link")+b("start",(i.elapsedMs?"继续行动":"开始行动")+h("m8 5 11 7-11 7z"),"leaf-primary")}}_=ae(e)+_;if(j&&c(j))_+=se.lastNote(j)
;return se.entry()+'<section class="leaf action-page" data-active="'+L(j?.id)+'">'+C+'<div class="leaf-scroll">'+_+'</div><div class="leaf-foot">'+N+"</div></section>"}function oe(e,t){const n=l(t,e)
;if(n)e.primary[t]=n.id;else delete e.primary[t]}async function ce(o){W(o);const c=o.dataset.day,l=Y(i()),d=n[c].fields,p=o.dataset.edit;const f=a(l.tasks,p),m=r().current()
;if(p!=="new"&&!f)throw Error("原任务已改变，请刷新确认。");if(!d.title.trim())throw Error("先写下一件想完成的事。");if(f?.day!==undefined&&f.day!==c)throw Error("计划日期已改变，请重新打开这件事。");const h=f||{id:V(),day:c,done:false,
cancelled:false,items:[],createdAt:Date.now()};if(!f)l.tasks.push(h);const y=f?r().itemText(m,f):""
;for(const e of["title","first","mini","criteria","when","placeId","focusId"])h[e]=String(d[e]||"").trim();h.placeName=h.placeId?u(m,h)?.name||h.placeName||d.placeName||"":""
;if(d.items!==y)h.items=d.items;h.updatedAt=Date.now();oe(l,c);const g=f&&Yo(f);const v=d.start||d.end||d.slot?{id:d.slot,start:d.start,end:d.end,cat:d.cat,flex:d.flex==="flex"}:null
;if(!!d.start!==!!d.end)throw Error("请同时填写开始和结束，或清除时间。");const w=$o(h,g&&v?.id===g.id&&d.start===g.start&&d.end===g.end&&d.cat===g.cat&&v.flex===(g.flex===true)?undefined:v)
;await C(l,w,true,[],[[e,c]]);delete n[c];s();t.edit=null;t.part="daily";render(true);N(".leaf-scroll")?.scrollTo(0,0)}async function le(e){
const r=Y(i()),o=Object.fromEntries(new FormData(e)),c=e.dataset.day;if(!o.title.trim())throw Error("请写下一句话。");if(e.id==="direction-form"){const e=a(r.directions,o.directionKey)
;if(e)e.title=o.title.trim();else r.directions.push({id:V(),title:o.title.trim(),paused:false})}else r.focuses.push({title:o.title.trim(),week:U(c),directionId:o.directionId||"",id:V()})
;await C(r,[],false);if(n["week:"+c])delete n["week:"+c][e.id];s();t.dir=null;render(true)}async function ue(e,n="",s=false,o=false){const c=Y(i()),l=r().copy(r().current());c.home={show:e,key:M(l),
selected:n,finished:s,fromPast:!!(n&&a(c.tasks,n)?.day<B())};if(l.trip&&(o||l.trip.phase!=="transit"))l.trip.phase=e?"arrived":"leave";await C(c,[["meta",Ku,l]],false);t.mini="";t.stopped=""
;if(fe!=="home")location.hash="home";else render(true)}async function pe(e,n){const s=Y(i()),u=a(s.tasks,n),p=[];let f=[];if(!u)return;const m=u.day;if(e==="main"){s.primary[m]=n
;if(m===B()&&s.home)delete s.home.selected}if(["finishTask","undoTask","done","cancelTask","restore","move","toToday"].includes(e)&&Go(u).running)throw Error("这件事还在计时，请先停止计时。")
;if(["done","finishTask","undoTask"].includes(e)){if(u.done&&e!=="finishTask")f=Xu.checkRestore(u);u.actionEpoch=V();u.done=e==="done"?!u.done:e==="finishTask";u.completedAt=u.done?Date.now():null
;if(e!=="done")s.home={show:true,selected:n,finished:u.done,key:M(r().current())};else if(s.home?.selected===n)delete s.home.selected}if(e==="cancelTask"||e==="restore"){
if(u.cancelled&&e==="restore")f=Xu.checkRestore(u);u.actionEpoch=V();u.cancelled=e==="cancelTask";if(u.cancelled){u.savedSlot=Yo(u);p.push(...$o(u,null))}else if(u.savedSlot){const e=u.savedSlot
;p.push(...$o(u,{...e,id:Vo(u.day,u.id).some(t=>t.id===e.id)?e.id:""}));delete u.savedSlot}}if(e==="move"||e==="toToday"){const t=z(B(),e==="move"?1:0);f=Xu.checkMove(u,t);s.moves.push({id:n,
title:u.title,from:m,to:t,at:Date.now(),before:Yo(u)});u.day=t;if(s.home?.selected===n)delete s.home.selected;p.push(...$o(u));oe(s,t)}if(e==="up"||e==="down"){
const t=o(m,s).filter(e=>c(e)&&e.id!==l(m,s)?.id);const n=t[t.indexOf(u)+(e==="up"?-1:1)];if(n){const e=s.tasks.indexOf(u),t=s.tasks.indexOf(n);[s.tasks[e],s.tasks[t]]=[n,u]}}oe(s,m)
;await C(s,p,true,f);t.stopped="";t.mini="";if(e==="move"||e==="toToday")re("已移到"+d(u.day));render(true)}function me(e,t){requestAnimationFrame(()=>{const e=t.closest(".leaf-scroll");if(!e)return
;const n=t.getBoundingClientRect(),s=e.getBoundingClientRect();if(n.bottom>s.bottom-8)e.scrollTop+=n.bottom-s.bottom+12;else if(n.top<s.top)e.scrollTop+=n.top-s.top-10})}async function he(e){
const o=e.dataset.do,c=N("#plan-form"),l=i(),d=t.day;const u=e.closest("[data-task]")?.dataset.task||N(".action-page")?.dataset.active;const p=a(l.tasks,u);if(se.knows(o))return se.handle(o,e,u,p)
;if(o==="writeNow"){t.day=B();t.part="daily";t.edit=null;location.hash="plan";return}if(o==="today"||o==="tomorrow")return P(z(B(),o==="today"?0:1));if(o==="daily"||o==="week"){
t.part=o==="daily"?"daily":"week";t.trace=e.dataset.focus;render(true);return}if(o==="relink"&&p){t.edit=u;t.part="daily";render(true);const e=N("#plan-form [name=placeId]");if(e){e.focus({
preventScroll:true});e.scrollIntoView({block:"center"})}return}if(o==="new"||o==="edit"||o==="derive"){const a=e.closest("[data-week]")?.dataset.week
;if(a&&n[d]?.fields?.title?.trim()&&!confirm("已有未提交的计划。改为从这条重点重新写吗？"))return;if(a){n[d]={id:"new",fields:{focusId:a},details:true};s()}t.part="daily";t.edit=o==="edit"?u:"new";render(true)
;N("#plan-form [name=title]")?.focus({preventScroll:true});return}if(o==="discard"){t.edit=null;delete n[d];s();render(true);return}if(o==="details"||o==="timing"){const t=c.querySelector(".leaf-"+o)
;t.hidden=!t.hidden;e.setAttribute("aria-expanded",String(!t.hidden));W(c);document.body.dataset.widepage=c.querySelector(".leaf-fold[aria-expanded=true]")?"yes":"no"
;if(!t.hidden)me(c,t.querySelector("label"));return}if(o==="unslot"){for(const e of["slot","start","end"])c.elements[e].value="";W(c);return}if(o==="dirEdit"||o==="pause"){
const s=e.closest("[data-direction]").dataset.direction;if(o==="dirEdit"){t.dir=s;if(n[T()])delete n[T()]["direction-form"];render(true);N("#direction-form [name=title]").focus();return}
const i=Y(l),r=a(i.directions,s);r.paused=!r.paused;return C(i,[],false)}if(o==="action"||o==="arrive"||o==="leave"){const e=l.home?.key===M(r().current())?l.home:{}
;return ue(o!=="leave",o==="leave"?u||"":o==="arrive"?"":e.selected||"",!!e.finished,o==="arrive")}if(o==="focus")return ue(true,u);if(o==="mini"){t.mini=t.mini===u?"":u;render(true);return}
if(o==="resumeLater"){t.stopped="";render(true);return}if(o==="start"&&p){t.stopped="";const{step:e,source:n}=uc.resolve(p,{mini:t.mini===u});await ec(p,false,{step:e,label:n==="first"?p.title:e})
;return}if(o==="stop"){await tc(e=>{t.stopped=e;render(true)});return}return pe(o,u)}async function ye(e){if(t.busy||Cr.busy)return;t.busy=true;try{await e()}catch(e){
const t=e?.message||"未能保存，输入仍然保留。",n=N("#plan-form .leaf-error");if(N("#restart-page"))se.error(t);else if(n){n.textContent=t;me(null,n)}else re(t)}finally{t.busy=false}}
document.addEventListener("click",e=>{const t=e.target.closest(".leaf [data-do],.pack [data-do],.restart-link");if(!t)return;e.preventDefault();ye(()=>he(t))});document.addEventListener("submit",e=>{
if(!e.target.matches(".leaf form")||e.target.closest("#restart-page"))return;e.preventDefault();ye(()=>e.target.id==="plan-form"?ce(e.target):le(e.target))});document.addEventListener("input",e=>{
if(!e.target.closest("#restart-page")&&e.target.matches(".leaf form :is(input,select,textarea)"))W(e.target.form)});document.addEventListener("change",e=>{const t=e.target
;if(t.id==="plan-date"&&te(t.value)){P(t.value);return}if(t.id==="choose-task"){ye(()=>ue(true,t.value));return}
if(t.closest("#restart-page")||!t.matches(".leaf form :is(input,select,textarea)"))return;if(t.name==="placeId"&&N("#location-note"))N("#location-note").hidden=!p(r().current(),{placeId:t.value})
;if(t.name==="slot"){const e=t.form,n=a(Vo(e.dataset.day,e.dataset.edit),t.value);e.elements.flex.value=n?.flex===true?"flex":"fixed"
;for(const t of["start","end","cat"])e.elements[t].value=n?.[t]||(t==="cat"?zo():"")}W(t.form)});const ge=new Map;function ve(e){const t=e.closest(".leaf")
;return[t.dataset.panel||(t.matches(".rejoin-page")?"rejoin":""),t.dataset.day||"home",t.dataset.active,t.querySelector("form")?.id,t.querySelector("form")?.dataset.edit,t.querySelector(".leaf-week")?"week":""].join("/")
}document.addEventListener("stream20:before-render",()=>{const e=N(".leaf-scroll");if(e)ge.set(ve(e),e.scrollTop)});document.addEventListener("stream20:render",()=>{const e=N(".leaf-scroll")
;if(e)e.scrollTop=ge.get(ve(e))||0;document.body.classList.toggle("many-tasks",!!e?.querySelector("form#focus-form")||document.querySelectorAll(".leaf-task").length>1)
;if(!e)delete document.body.dataset.widepage;else document.body.dataset.widepage=e.closest("#plan-form")?.querySelector(".leaf-fold[aria-expanded=true]")?"yes":"no"});function we(){
const e=document.activeElement;if(e?.matches(".leaf :is(input,select,textarea)"))requestAnimationFrame(()=>me(e.form,e))}window.visualViewport?.addEventListener("resize",we)
;window.addEventListener("resize",we);document.addEventListener("focusin",we);document.addEventListener("toggle",e=>{const t=e.target;if(t.open&&t.matches("details.leaf-ops"))me(null,t)},true)
;function be(){if(!de||document.hidden||t.busy)return;const e=B();if(e===t.lastDay)return;if(t.day===t.lastDay&&!n[T()]&&!t.edit)t.day=e;t.lastDay=e;if(fe==="home"||fe==="plan")render(true)}
document.addEventListener("visibilitychange",be);window.addEventListener("pageshow",be);window.addEventListener("focus",be);setInterval(be,15e3);return{view:ne,home:ie,action:uc.resolve}})()
;const Zu=(()=>{const e=()=>Gu.model;const t=()=>e().current();const n=t=>e().rules(t);const s=(e,t)=>n(e).find(e=>e.id===t);const a=(t,n)=>n==="fixed"?"所有出行":e().place(t,n)?.name||"原场景已移除"
;const i=e=>e==="leave"?"离开时":e==="before"?"出门前":"选择时机";const r=(e,t)=>L(a(e,t.scope))+" · "+i(t.kind);const o=e=>e?B(new Date(e)):"";const c=e=>e?F(o(e)):"";const l={event:"单件复盘",day:"每日复盘",hyp:"假设"}
;const d={original:"原模板",unlink:"移除关联",save:"保存",create:"创建",add:"加入清单",edit:"修改",pause:"停用",resume:"恢复",link:"关联来源",keep:"继续保留",move:"调整顺序",rename:"改名",up:"上移",down:"下移"}
;const u=e=>'<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6"><path d="'+e+'"/></svg>'
;const p=u("m9 5 7 7-7 7"),f=u("m15 5-7 7 7 7"),m=u("M5 12h14M12 5v14");const y=u("m5 13 4 4L19 6")
;const g=(e,t,n="",s="",a="")=>'<button type="button" data-ds="'+e+'" data-key="'+L(n)+'" class="'+s+'" '+a+">"+t+"</button>";const v=e=>'<p class="design-soft">'+e+"</p>";const w=e=>"<h2>"+e+"</h2>"
;const b=e=>"<h3>"+e+"</h3>";const k=encodeURIComponent;const x=()=>new URLSearchParams(location.hash.split("?")[1]);const I=(e,t="")=>"rule="+k(e)+(t?"&from="+k(t):"");const E=e=>{
const t="#design"+(e?"?"+e:"");if(location.hash===t)render(true);else location.hash=t};const O=e=>E("week="+k(U(te(e)?e:B())))
;const D=(e,t,n="",s="")=>'<section class="design-page '+s+'"><header>'+e+'</header><div class="design-scroll" tabindex="-1">'+t+"</div>"+'<p class="design-error" role="alert" hidden></p>'+(n?"<footer>"+n+"</footer>":"")+"</section>"
;const j=(e,t="",n="设计",s="")=>g("back",f+n,s)+"<h1>"+e+"</h1>"+(t||"<i></i>");const q=e=>e?"week="+k(e):"";const C=e=>JSON.stringify([e.updatedAt,e.scope,e.kind,e.index,e.name,e.off,e.sources])
;let M=false,T=null,_=null,R=null,H=false;const P="stream20-design-draft";function J(){try{return JSON.parse(lt.getItem(P)||"null")}catch{return null}}function W(e){if(_?.token===e)_=null;try{
if(J()?.token===e)lt.removeItem(P)}catch{}}function K(e){if(!e.id&&!e.customName)e.name="";e.sources=[];delete e.basis;e.removed=true}function Y(e){
const t=t=>t?.sources?.some(t=>t.id===e.id&&t.type===e.type);if(t(_))K(_);const n=J();if(t(n)){K(n);try{lt.setItem(P,JSON.stringify(n))}catch{try{lt.removeItem(P)}catch{}}}}const $=e=>{
const t=e&&Fs(e);return(t?.raw||t)?.nextThen?.trim()||""};function G(){if(!_)return;try{lt.setItem(P,JSON.stringify(_))}catch{re("草稿暂留在这一页，浏览器没有保存它。")}}function X(e){if(_?.token===e)return _
;const t=J();if(t?.token!==e||!Array.isArray(t.sources))return null;if(t.name===undefined)t.name="";else if(!t.basis&&t.sources.length)t.customName=true;if(t.sources.some(e=>!Fs(e))){K(t);_=t;G()}
return _=t}function Q(t,n){const s=n&&Fs(n),a=s?.raw||s;const i=(a?.nextIf||"").trim();const r=/离开|临走|离馆|离校|走出/.test(i);const o=/出门|出发|离家/.test(i)
;const c=e().enabled(t.places).filter(e=>i.includes(e.name));const l=c.length===1?c[0].id:c.length===0&&/所有出行|每次出门|每次出发/.test(i)?"fixed":"";return{scope:l,kind:r!==o?r?"leave":"before":"",name:$(n),
sources:n?[n]:[]}}function Z(e,t){const n=Fs(t),{scope:s,kind:i}=Q(e,t);return{rev:n.reviewRevision||n.updated||n.edited||n._t||n.at||"legacy",scope:s,kind:i,place:s?a(e,s):""}}function se(e,t){
if(t.removed)return{removed:true};const n=t.sources[0];if(!n)return null;if(!Fs(n))return{removed:true};const s=Z(e,n),a=t.basis;const i=Q(e,n)
;if(a&&JSON.stringify(a)===JSON.stringify(s)&&(t.customName||t.id||t.name===i.name))return null;return{current:s,fresh:i,ref:n}}function ae(e,t,n){const{removed:s,current:r,fresh:o,ref:c}=n
;const d=t.customName||t.customKind||t.customScope;const u=t=>!t?"待选地点":a(e,t);const p=e=>L(u(e.scope))+" · "+i(e.kind)+"<br>"+L(e.name||"尚未填写动作")
;const f=s?"原记录已删除":!t.basis?"旧草稿缺少来源版本":(l[c.type]||"原记录")+"有变动";const m=[];if(!s){if(r.scope!==t.basis?.scope||r.place!==t.basis?.place)m.push("地点");if(r.kind!==t.basis?.kind)m.push("时机")
;if(!t.id&&o.name!==t.name)m.push("动作")}const h=s?"不会带回原文。可以把余下内容另存为独立提醒。":m.length?"请重新核对"+m.join("、")+"。":"请重新核对这条提醒。"
;const y=s?"":c.type==="hyp"?"<p><small>当前假设</small><br>"+L(ee(Fs(c)))+"</p>":"<p><small>按最新复盘</small><br>"+p(o)+"</p>"
;return'<section class="ds-compare" role="alert"><strong>'+f+"</strong>"+v(h)+"<p><small>草稿"+(d?" · 你修改过":"")+"</small><br>"+p(t)+"</p>"+y+'<div class="ds-between">'+g("keep-draft",s?"转为独立草稿":"沿用草稿","","ds-link")+(!s&&c.type!=="hyp"?g("use-source","改用新版","","ds-link"):"")+"</div></section>"
}function ie(e,n,s=""){const a=t();if(e&&!Fs(e))return re("原记录已移除。");const i=_||J();if(e&&!n&&!i?.id&&i?.sources?.some(t=>t.type===e.type&&t.id===e.id)){E("draft="+k(i.token));return}const r=V()
;const o=n?{id:n.id,scope:n.scope,kind:n.kind,name:n.name,index:n.index,base:C(n),sources:e?[e]:[]}:Q(a,e);_={...o,token:r,ws:s,...e?{basis:Z(a,e)}:{}};G();E("draft="+k(r))}function oe(e,t){
const n=Fs(e);if(!n||H)return v(H?"原记录在另一页有变动，刷新后查看。":"原记录已移除。");const s=e.type==="day"?e.id.slice(0,10):n.date;const a=e.type==="event"?n.facts||n.title:e.type==="day"?n.raw?.C?.fact||n.raw?.q1:ee(n)
;const i=e.type==="event"?n.Dres?.hid:n.D?.hid;const r=(e,n)=>g("source",n+p,e,"ds-link",'data-index="'+t+'"')
;return'<div class="ds-source"><div class="ds-between"><span>'+(te(s)?F(s)+" · ":"")+l[e.type]+"</span>"+r(e.type,e.type==="hyp"?"查看假设":"查看原始复盘")+"</div>"+(typeof a==="string"&&a?"<p>"+L(ne(a,130))+"</p>":"")+(i&&S.hyps[i]?'<div class="ds-between"><span>关联假设</span>'+r("linked","查看假设")+"</div><p>"+L(ne(ee(S.hyps[i]),120))+"</p>":"")+"</div>"
}function ce(e,t){const n=t&&z(t,7),s=new Map;function a(a,i,r){if(!a||!a.day||t&&(a.day<t||a.day>=n))return;for(const t of a.actions||[]){const n=s.get(t.id)||{total:0,done:0,rows:[]}
;const o=a.checked?.includes(t.id)||false;n.total++;if(o)n.done++;const c=i?.id&&i!==e.trip?"checkNote:"+JSON.stringify([i.id,r,a.stop||0,t.id]):"";n.rows.push({key:c,day:a.day,place:a.name,
text:t.name,yes:o,phase:r});s.set(t.id,n)}}for(const t of[...S.meta.tripHistory?.trips||[],e.trip].filter(Boolean)){a(t.before,t,"before");for(const e of t.stops||[])a(e,t,"leave")}if(e.trip)a({
day:e.trip.stationDay,name:e.trip.name,actions:e.trip.actions,checked:e.checked},null,"leave");else if(e.packing)a({...e.packing,checked:e.checked},null,"before");return s}
const le=e=>e?"进入检查 "+e.total+" 次 · 已勾选 "+e.done+" 次":"还没有对应的检查记录";function ue(e){const t=e.key&&S.meta[e.key]?.text
;return'<article class="ds-observation"><small>'+F(e.day)+" · "+L(e.place)+" · "+i(e.phase)+" · "+(e.yes?"已勾选":"未勾选")+"</small>"+"<p>"+L(e.text)+"</p>"+(t?'<p class="ds-result">'+L(t)+"</p>":"")+(e.key?g("observe",t?"修改结果":"记下这次的结果",e.key,"ds-link"):"")+"</article>"
}function pe(e){const t=[...ce(e).values()].flatMap(e=>e.rows).filter(e=>e.key).sort((e,t)=>t.day.localeCompare(e.day))
;return D(j("过往检查"),v("这里保留每次出行结束时的动作原文。只有你写下的结果会记在这里。")+(t.map(ue).join("")||v("还没有已结束的出行。")))}function me(e){const t=S.meta[e]?.text||""
;qr('<div class="ds-note"><h2>这次有什么变化？</h2><p>可以留下一句事实，也可以暂时不判断。</p>'+'<textarea id="ds-feedback" rows="3" aria-label="这次的结果" placeholder="例如，回头时外套还在椅背上。">'+L(t)+"</textarea>"+'<div role="alert"></div><div>'+g("close-note","取消")+g("write-note","保存结果",e,"btn")+"</div>"+(t?"<p>清空后保存可移除这次结果。</p>":"")+"</div>")
;N("#ds-feedback").focus()}async function ge(e){const t=N("#ds-feedback").value.trim();if(!t&&!S.meta[e]){Ar();return}M=true;try{await Tr([["meta",e,t?{text:t}:undefined]]);Ar();render(true)
;const n=N(".design-detail details");if(n)n.open=true;const s=Array.from(document.querySelectorAll(".design-scroll [data-ds=observe]")).find(t=>t.dataset.key===e)
;s?.closest("article")?.scrollIntoView({block:"nearest"});re(t?"已记下这次的结果。":"已移除这次的结果。")}catch(e){N(".ds-note [role=alert]").textContent=e.message.includes("另一个页面")?e.message:"未能保存，内容仍在这里。"}finally{
M=false}}function ve(t,n){const s=e=>!e.off&&!e.sceneOff;const a=n.filter(e=>!s(e));const i=n.filter(s)
;const o=(e,n)=>n.length?b(e)+n.map(e=>g("detail","<span><small>"+r(t,e)+(e.sceneOff?" · 场景停用":"")+"</small>"+L(e.name)+"</span>"+p,e.id,"ds-row")).join(""):"";const c=[{id:"fixed",name:"所有出行",
items:t.fixed},...t.places];const l=c.map(n=>{const s=n.items.filter(e=>!e.off),a=s.filter(n=>e().item(t,n.id).kind==="thing").length
;return g("template","<span>"+L(n.name)+"</span><small>"+(n.off?"已停用":a+" 件物品 · "+(s.length-a)+" 个动作")+"</small>"+p,n.id,"ds-place")}).join("");const d=_||J()
;const u=d?g("draft","继续上次未提交的设计"+p,d.token,"ds-link"):"";const f='<div class="ds-between">'+g("recent","看看最近的设计"+p,U(B()),"ds-link")+g("past","过往检查"+p)+"</div>"
;return D("<h1>设计</h1>"+g("new",m+"新建设计","","ds-link"),u+o("来自复盘与假设",i.filter(e=>e.sources.length))+o("自己添加",i.filter(e=>!e.template&&!e.sources.length))+b("场景清单")+l+v("点场景管理物品与动作。固定项会加入每次出行。")+o("模板动作",i.filter(e=>e.template&&!e.sources.length))+o("暂时停用",a)+f,"","design-overview")
}function we(e,t,n){const s=t.scope==="fixed"||e.scene===t.scope;const i=t.kind==="before"?e.trip||s&&(e.packing||e.checked.length||e.skipped.length):e.trip&&s
;const r=t.kind==="before"?"下次开始出门核对":t.scope==="fixed"?"生成下一站清单":"下次前往"+a(e,t.scope)
;return(n==="pause"?"已停用":n==="remove"?"已删除":n==="resume"?"已恢复":n==="link"?"已使用已有规则":"已保存")+(t.sceneOff?"。场景恢复后才会出现。":i?"。本次核对不变，"+r+"时生效。":"。"+(e.trip?"本站核对不变。":t.kind==="leave"?"下次前往"+(t.scope==="fixed"?"各站":a(e,t.scope))+"时生效。":""))
}function be(e,t,n){if(!t)return D(j("行为设计"),v("此规则已移除，过去的核对仍保留。"));const s=t.history||[],a=ce(e).get(t.id);const i=t.off?"已停用":t.sceneOff?"场景已停用":"使用中"
;const o=t.sources.map(oe).join("")||v(t.template?"场景模板":t.origin==="source"?"原来源已移除":"自己创建")
;const l="<details><summary>修改历史"+p+"</summary>"+s.slice().reverse().map(t=>"<p><small>"+c(t.at)+" · "+(d[t.op]||"更新")+" · "+r(e,t)+"</small><br>"+L(t.name)+(Number.isInteger(t.index)?" · 第 "+(t.index+1)+" 个动作":"")+"</p>").join("")+(!s.length?v("还没有修改。"):"")+"</details>"
;const u=a?"<details><summary>"+le(a)+p+"</summary>"+a.rows.slice().reverse().map(ue).join("")+"</details>":v(le(a))
;const f=T?.id===t.id?'<p class="design-notice" role="status">'+y+L(T.text)+"</p>":"";const m=R?.id===t.id?ke(e,t,R.op):""
;return D(j("行为设计",g("edit","修改",t.id,"ds-link"),n?"本周":"设计",q(n)),f+'<div class="ds-hero"><small>'+r(e,t)+"　·　"+i+"</small>"+w(L(t.name))+"</div>"+b("来源")+o+b("核对记录")+u+l,m||g("remove","删除",t.id,"ds-danger")+g(t.off?"resume":"pause",t.off?"恢复使用":"暂停使用",t.id,"ds-outline"),"design-detail")
}function ke(e,t,n){const s={remove:"删除",pause:"停用",resume:"恢复"}[n]
;return'<div class="ds-ask"><p>'+s+"后，今后的「"+r(e,t)+"」"+(n==="resume"?t.sceneOff?"在恢复场景后会":"会":"不再")+"列出此动作。已开始的核对、背包和历史不变。</p>"+'<div class="ds-between">'+g("cancel","取消")+g("confirm","确认"+s,t.id,"ds-primary")+"</div></div>"
}function xe(e,t,n){const s=z(n,6),a=ce(e,n);const i=e=>e&&o(e)>=n&&o(e)<=s
;const c=t.filter(e=>a.has(e.id)||(!e.createdAt||o(e.createdAt)<=s)&&(!e.template||e.sources.length||i(e.createdAt))).sort((e,t)=>(t.createdAt||0)-(e.createdAt||0))
;const l=c.map(t=>"<article><small>"+r(e,t)+(i(t.createdAt)?" · 本周新增":"")+(t.off||t.sceneOff?" · 已停用":"")+"</small>"+g("detail",L(t.name)+p,t.id,"ds-name")+v(le(a.get(t.id)))+(R?.id===t.id?ke(e,t,R.op):'<div class="ds-between">'+(i(t.keptAt)?"<small>本周已保留</small>":g("keep","继续保留",t.id,"ds-link"))+g("edit","修改",t.id)+g(t.off?"resume":"pause",t.off?"恢复使用":"暂停使用",t.id)+"</div>")+"</article>").join("")
;return D(j("最近的设计",g("back","设计",""),"周回顾","@week"),"<small>"+F(n)+" — "+F(s)+"</small>"+w("这条提醒，现在还需要吗？")+v("勾选只表示确认。没有出现，可能是这周没去那里。")+(l||v("本周还没有新的设计或检查。")),"","design-week")}function Se(t,s){
if(!s.scope||!s.kind)return v("选好场景和时机，就能看到插入位置。");if(!s.name.trim())return v("写一句检查动作，预览它在清单中的位置。");const o=e().preview(t,s,t.scene)
;const c=n(t).filter(e=>e.id!==s.id&&e.scope===s.scope&&e.kind===s.kind).length;const l=Math.min(c,s.index??c);const d=e().similar(t,s),p=d.some(e=>e.exact)
;const f=c?g("up",u("M12 20V4m-6 6 6-6 6 6"),"","ds-move",'aria-label="上移一个动作" '+(!l?"disabled":""))+g("down",u("M12 4v16m-6-6 6 6 6-6"),"","ds-move",'aria-label="下移一个动作" '+(l===c?"disabled":"")):""
;const m=d.map(e=>{const n=e.exact?e.scope==="fixed"?"通用规则已包含":s.scope==="fixed"?"此地点有相同动作，修改已有规则可扩大范围":"相同动作":e.previous?"与曾用文字一致":e.sameSource?"来自同一记录":"文字相近"
;return'<article class="ds-match"><small>'+n+" · "+r(t,e)+(e.off?" · 已停用":"")+"</small><p>"+L(e.name)+'</p><div class="ds-between">'+(e.sceneOff?v("场景已停用"):g("use",e.off?"恢复已停用规则":"使用已有规则",e.id,"ds-link"))+g("revise","修改已有规则",e.id)+"</div></article>"
}).join("");const h=s.scope==="fixed"?t.scene:s.scope;const y=p?"":f;const w=o.map(e=>"<li"+(e.draft?' class="ds-insert"':"")+"><i></i><span>"+L(e.name)+"</span>"+(e.draft?y:"")+"</li>").join("")
;const b=L(a(t,h))+" · "+i(s.kind)+"核对"
;return(m?'<section class="ds-matches">'+m+(s.sources.length?v("使用或修改已有规则会关联这份来源，保留其他来源。"):"")+"</section>":"")+'<div class="design-preview"><h3>'+b+"</h3><ul>"+w+"</ul>"+v((s.scope==="fixed"?"以此站为例。":"")+"按模板和当前计划预览，实际物品随背包变化。"+(o.length>=15?"清单已较长，可以先简化相近的动作。":""))+"</div>"
}function Ie(e,t){if(!t)return D(j("设计"),v("这份草稿已提交或被放弃。"));const n=t.sources[0],a=t.id&&s(e,t.id);if(t.id&&!a)return D(j("设计"),v("这条设计已被移除，无法继续修改。"),g("abandon","放弃草稿"))
;if(n&&H)return D(j("设计"),v("另一页刚修改了记录，请刷新后核对来源。"),g("abandon","放弃草稿")+g("reload","刷新后核对","","ds-primary"));const r=[{id:"fixed",name:"所有出行"},...e.places.filter(e=>!e.off||e.id===a?.scope)]
;if(!r.some(e=>e.id===t.scope))t.scope="";const o=r.map(e=>'<option value="'+L(e.id)+'" '+(e.id===t.scope?"selected":"")+">"+L(e.name)+(e.off?"（停用）":"")+"</option>").join("")
;const c=e=>g("kind",i(e),e,"",'aria-pressed="'+(t.kind===e)+'"');const d=a?"修改动作":n?"下次提醒我":"新建设计";const u=n?n.type==="hyp"?"来自假设":l[n.type]+"已保存":"";const f="<h1>"+d+"</h1><small>"+u+"</small>"
;const m=se(e,t)
;const h=(m?ae(e,t,m):"")+'<div class="ds-grid"><label>适用场景<select id="design-scope"><option value="">请选择地点</option>'+o+"</select></label>"+'<div><span>出现时机</span><div class="ds-kind">'+c("before")+c("leave")+"</div></div></div>"+'<label class="ds-write">提醒自己做什么<textarea id="design-name" rows="2" placeholder="例如，回头看一眼椅背">'+L(t.name)+"</textarea></label>"+v("这是检查动作，不会放进背包。"+(a?.off?"保存后仍停用。":""))+'<div id="design-result">'+(m?"":Se(e,t))+"</div>"+(!a&&!n?g("things","需要携带物品？去编辑清单"+p,t.scope||e.scene,"ds-link"):"")
;return D(f,h,g("abandon",a?"取消修改":"放弃创建")+(m?g("to-compare","先核对来源","","ds-outline"):g("save",Ee(e,t),"","ds-primary")),"design-edit")}function Ee(t,n){
const s=n.scope&&n.kind&&n.name.trim()?e().similar(t,n):[];return s.some(e=>e.exact)?"查看相同动作":n.id?"确认修改":s.length?"仍然单独创建":"确认加入清单"}function Oe(){if(!de||!Gu)return"<p>正在打开清单…</p>";try{
const e=t(),a=x();const i=te(a.get("from"))?a.get("from"):"";if(a.has("past"))return pe(e);if(a.has("draft"))return Ie(e,X(a.get("draft")));if(a.has("rule"))return be(e,s(e,a.get("rule")),i)
;if(te(a.get("week")))return xe(e,n(e),a.get("week"));return ve(e,n(e))}catch(e){return D("<h1>设计</h1>",v("这份清单暂时无法展示。原记录已保留。"))}}function De(){const e=t(),n=_;G()
;document.querySelectorAll("[data-ds=kind]").forEach(e=>e.setAttribute("aria-pressed",String(e.dataset.key===n.kind)));const s=se(e,n);if(s){const t=N(".ds-compare")
;if(t)t.outerHTML=ae(e,n,s);else render(true);return}N("#design-result").innerHTML=Se(e,n);N("[data-ds=save]").textContent=Ee(e,n);N(".design-error").hidden=true}function je(e){const t=[]
;for(const n of e){if(!Fs(n)||H)throw Error("原记录已改变，请刷新后重新确认。");const e={event:"events",day:"days",hyp:"hyps"}[n.type],s=n.type==="day"?n.id.slice(0,10):n.id;t.push([e,s,S[e][s]])}return t}
async function Ae(a,i,r=false){if(M)return;const o=t(),c=i.id&&s(o,i.id);const l=x(),d=l.get("week")||l.get("from")||r&&_.ws||"";const u=location.hash,p=r?_:null;if(p&&se(o,p))throw Error("请先核对来源变化。")
;if(p?.id&&a==="save"&&(!c||p.base!==C(c)))throw Error("这条设计已经改过。请放弃旧稿，核对最新内容后再编辑。");if(a==="save"&&(!i.kind||!i.scope))throw Error("请先选择地点和出现时机。");const f=e().design(o,a,i)
;const m=new Set(n(o).map(e=>e.id));const h=a==="remove"?c:c?s(f,c.id):n(f).find(e=>!m.has(e.id));const y=je(i.sources||[]);M=true;try{if(f!==o)await Tr([["meta",Ku,f]],y,p?[[P]]:[]);T={id:h.id,
text:we(o,h,a)};R=null;if(p)W(p.token);if(location.hash!==u||he)return;if(a==="remove"){E(q(d));re(T.text)}else if(l.get("week")||a==="keep"){render(true);re(a==="keep"?"已保留，检查方式不变。":T.text)
}else if(l.get("rule")===h.id)render(true);else E(I(h.id,d))}finally{M=false}}function qe(e){const t=/另一个页面|记录已经改变|请选择|请先|已停用|相同动作|已经改过|请写下|已改变|刷新|请检查/.test(e.message)?e.message:"本机保存失败，输入仍在，请重试。"
;const n=N(".design-error");if(!n)return re(t);n.textContent=t;n.hidden=false}async function Ce(a){const{ds:i,key:r}=a.dataset;if(M)return;const o=x(),c=o.get("week")||o.get("from")||""
;const l=t(),d=_;if(i!=="confirm")R=null;T=null;if(i==="back"){if(r==="@week"){ye.weekKey=c;location.hash="week"}else E(r)
}else if(i==="draft")E("draft="+k(r));else if(i==="reload")location.reload();else if(i==="to-compare")N(".ds-compare")?.scrollIntoView({block:"start"});else if(i==="keep-draft"||i==="use-source"){
const e=se(l,d);if(!e||H&&d.sources.length)return render(true);if(e.removed){if(d.sources.length)K(d);delete d.removed}else{d.basis=e.current;if(i==="use-source"){Object.assign(d,e.fresh)
;delete d.index;delete d.customName;delete d.customKind;delete d.customScope}else if(!d.id)d.customName=d.name!==e.fresh.name}G();render(true);if(N(".design-scroll"))N(".design-scroll").scrollTop=0
}else if(i==="past")E("past=1");else if(i==="observe")me(r);else if(i==="close-note")Ar();else if(i==="write-note")await ge(r);else if(i==="template"||i==="things")Gu.openEditor(r);else if(i==="recent")O(r);else if(i==="new")ie();else if(i==="detail")E(I(r,c));else if(i==="edit"||i==="revise")ie(i==="revise"?d.sources[0]:null,s(l,r),c);else if(i==="source"){
const e=s(l,o.get("rule")).sources[Number(a.dataset.index)];if(H)throw Error("原记录有改动，请刷新。");const t=Fs(e);Ws(r==="linked"?{type:"hyp",id:t?.Dres?.hid||t?.D?.hid}:e)}else if(i==="abandon"){
const e=d.id?I(d.id,d.ws):q(d.ws);W(d.token);E(e)}else if(i==="kind"){if(d.kind!==r){d.kind=r;d.customKind=true;delete d.index;De()}}else if(i==="up"||i==="down"){
const e=n(l).filter(e=>e.id!==d.id&&e.scope===d.scope&&e.kind===d.kind).length;d.index=Math.max(0,Math.min(e,(d.index??e)+(i==="up"?-1:1)));De();N(".ds-insert")?.scrollIntoView({block:"nearest"})
}else if(i==="save"){if(d.scope&&d.kind&&e().similar(l,d).some(e=>e.exact)){N(".ds-match")?.scrollIntoView({block:"center"});return}await Ae("save",d,true)}else if(i==="use"){const e=s(l,r)
;await Ae(e.off?"resume":"link",{id:r,sources:d.sources},true)}else if(i==="keep")await Ae(i,{id:r});else if(["pause","resume","remove"].includes(i)){R={op:i,id:r,hash:location.hash};render(true)
;N(".ds-ask")?.scrollIntoView({block:"nearest"})}else if(i==="cancel")render(true);else if(i==="confirm"&&R?.hash===location.hash&&r===R.id)await Ae(R.op,{id:r})}document.addEventListener("click",e=>{
const t=e.target.closest("[data-ds]");if(!t||!t.isConnected)return;e.preventDefault();Ce(t).catch(qe)});document.addEventListener("input",e=>{if(e.target.id==="design-name"&&_){_.name=e.target.value
;_.customName=true;De()}});document.addEventListener("change",e=>{if(e.target.id==="design-scope"&&_){_.scope=e.target.value;_.customScope=true;delete _.index;De()}});let Me=0,Te=""
;document.addEventListener("stream20:before-render",()=>{Me=N(".design-scroll")?.scrollTop||0});document.addEventListener("stream20:render",()=>{
if(Te===location.hash&&N(".design-scroll"))N(".design-scroll").scrollTop=Me;Te=location.hash;if(R&&R.hash!==Te)R=null});window.addEventListener("storage",e=>{
if(e.key!==h("stream20-source-change"))return;try{if(JSON.parse(e.newValue)?.removed)return}catch{}H=true;if(fe==="design"&&!he)render(true)});return{view:Oe,start:ie,week:O,forget:Y}})();(()=>{
const e=e=>Array.isArray(e)?e.filter(e=>e&&typeof e==="object"):[];const t=e=>e.map(e=>L(e.name||"名称未保存")).join("、");const n=e=>e.map(e=>L(e.name||"地点未保存")).join(" → ")
;const s=t=>e(t.stops).filter(e=>e.arrived===true);const a=e=>te(e)?e.slice(0,4)+"年"+F(e):"日期未保存";const i=e=>'<p class="trip-hint">'+e+"</p>"
;const r=(e,t)=>'<button type="button" data-trips="'+e+'">'+t+"</button>";const o=new Map([["add","途中添加"],["acquire","已拿到"],["give","已交出"],["return","已归还"],["restore","恢复随身"],["undoAdd","撤销添加"]])
;const c=new Map([["event","单件复盘"],["day","每日复盘"],["hyp","假设"]]);function l(e){if(Number.isFinite(e.departedAt)&&e.departedAt>0){const t=new Date(e.departedAt)
;if(Number.isFinite(t.getTime()))return a(H(t))+" · "+J(t)+" 出发"}return a(e.day)+" · 记录日"}function d(n,s,a,i){const r=e(s.actions),o=e(s.bag).filter(e=>!e.status)
;const l=Array.isArray(s.checked)?new Set(s.checked):null;const d=e=>l?e.filter(e=>l.has(e.id)).length+" / "+e.length:e.length+" 项";const u=e=>!l?"未记录":l.has(e.id)?"已勾选":"未勾选";const p=[]
;if(o.length)p.push("随身 "+d(o));if(r.length)p.push((a==="before"?"出门动作 ":"动作 ")+d(r));if(!p.length)return"";const f=r.map(t=>{const r=n.id&&t.id?"checkNote:"+JSON.stringify([n.id,a,s.stop||0,t.id]):""
;const o=r&&S.meta[r]?.text;const l=i.get(t.id);const d=l?'<a class="trip-rule" href="#design?rule='+encodeURIComponent(t.id)+'" aria-label="查看行为设计，'+L(t.name)+'">查看设计 ›</a>':""
;const p=[...new Set(e(t.refs).map(e=>c.get(e.type)).filter(Boolean))];const f=p.length?"关联"+p.join("、"):t.origin==="source"?"来自复盘或假设":t.origin==="manual"?"自己添加":""
;return'<div class="trip-action"><span>'+u(t)+"</span><div>"+L(t.name)+(o?'<p class="trip-note">'+L(o)+"</p>":"")+(f||d?'<div class="trip-source">'+(f?"<small>"+f+"</small>":"")+d+"</div>":"")+"</div></div>"
}).join("");const m=l?["已勾选","未勾选"]:["未记录"];const h=m.map(e=>{const n=o.filter(t=>u(t)===e);return n.length?'<div class="trip-things"><span>'+e+"</span><div>"+t(n)+"</div></div>":""}).join("")
;return'<details class="trip-checks"><summary>'+(l?"已勾选":"核对项")+" · "+p.join(" · ")+"</summary>"+f+h+"</details>"}function u(t,n,s){const a=Number.isSafeInteger(n.stop)&&n.stop>0?n.stop:""
;const i=L(n.name||"地点未保存");const r=n.arrived===true?"":"<small>未记录到达</small>"
;const c=e(n.events).filter(e=>o.has(e.op)).map(e=>'<p class="trip-event">'+(e.transit&&e.op!=="add"?"途中 · ":"")+o.get(e.op)+" · "+L(e.name||"名称未保存")+"</p>").join("")
;const l=t.version===19&&Array.isArray(n.events)?"":p(n.bag);return'<li class="trip-stop" data-stop="'+a+'"><div class="trip-heading"><h3>'+i+"</h3>"+r+"</div>"+c+l+d(t,n,"leave",s)+"</li>"}
function p(n){const s=e(n);const a=[["途中添加",s.filter(e=>e.added)],["已交出",s.filter(e=>e.status==="given")],["已归还",s.filter(e=>e.status==="returned")]]
;return a.filter(([,e])=>e.length).map(([e,n])=>i("记录状态 · "+e+" "+t(n))).join("")}function f(r){const o=s(r),c=e(r.stops),f=e(r.route);const m=new Map;try{const e=Gu.model
;for(const t of e.rules(e.current()))m.set(t.id,t)}catch{}const h=o.length?'<p class="trip-actual">'+n(o)+"</p>":i("未保存到达确认，下方仅列核对记录。")
;const y=f.length>1||f.length&&f[0].scene!==o[0]?.scene?'<p class="trip-planned">原定路线 · '+n(f)+"</p>":"";const g=e(r.departure)
;const v=Array.isArray(r.departure)?'<div class="trip-departure"><h3>出发时携带 <small>'+g.length+" 件</small></h3>"+(g.length?"<p>"+t(g)+"</p>":"")+"</div>":i("这趟没有单独保存出发时的背包。")
;const w=r.before?d(r,r.before,"before",m):"";const b=te(r.day)&&Number.isFinite(r.departedAt)&&r.day!==H(new Date(r.departedAt))?i("出发记录日 · "+a(r.day)):""
;const k=te(r.endedDay)&&r.day!==r.endedDay?" · 记录日 "+F(r.endedDay):"";const x=!Array.isArray(c.at(-1)?.bag)&&Array.isArray(r.bag)?i("结束时随身 · "+(t(e(r.bag).filter(e=>!e.status))||"无"))+p(r.bag):""
;return'<article class="trip-detail"><p class="trip-date"><span>'+l(r)+"</span>"+(o.length?"<span>确认到达 "+o.length+" 站</span>":"")+"</p>"+h+y+b+v+w+'<ol class="trip-stops">'+c.map(e=>u(r,e,m)).join("")+'<li class="trip-end">本次出行已结束'+k+x+"</li></ol></article>"
}function m(t){const a=e(S.meta.tripHistory?.trips).reverse();const o=te(t)?a.filter(e=>e.day===t):a;const c=Or();let d=0,u=0;function p(a){const m=o[a],h=20
;const y="<header>"+(m&&o.length>1?r("all","‹ "+(te(t)?"当天":"全部")):"<span></span>")+'<h2 tabindex="-1">出行记录</h2>'+r("close","关闭")+"</header>";let g
;if(m)g=f(m);else if(!o.length)g=i(te(t)?"这一天还没有已结束的出行。":"结束一趟出行后，可以在这里回看。");else{const t=o.slice(d,d+h).map((t,a)=>{const i=s(t),o=e(t.stops);const c=i.length?n(i):o.length?"核对记录 · "+n(o):"未保存站次"
;return r(d+a,"<small>"+l(t)+"</small><span>"+c+"</span>")}).join("")
;g='<div class="trip-list">'+t+'</div><div class="trip-pages">'+(d?r("newer","较新出行"):"")+(d+h<o.length?r("older","更早出行"):"")+"</div>"}
qr('<section class="trip-archive" aria-label="出行记录">'+y+g+"</section>");const v=c.querySelector(".trip-archive");v.querySelector("h2").focus({preventScroll:true});c.scrollTop=m?0:u
;v.addEventListener("click",e=>{const t=e.target.closest("[data-trips]");if(!t)return;const n=t.dataset.trips;if(n==="close")return Ar();if(n==="all")return p(-1);if(n==="older"||n==="newer"){u=0
;d+=n==="older"?h:-h;return p(-1)}u=c.scrollTop;p(Number(n))})}p(te(t)&&o.length>1?-1:0)}document.addEventListener("click",e=>{const t=e.target.closest("[data-trip-history]")
;if(t&&t.isConnected)m(t.dataset.tripHistory)})})();function ep(e){const t=e.find(([e,t])=>e==="meta"&&t==="planning");const n=S.meta.planning||{}
;if(!t&&!e.some(([e,t,n])=>e==="days"&&JSON.stringify(S.days[t]?.plan)!==JSON.stringify(n?.plan)))return;const s=t?t[2]:{...n},a=B();if(!s?.tasks)return
;const i=new Map(e.filter(e=>e[0]==="days").map(e=>[e[1],e[2]]));const r=new Set([...s.tasks,...n.tasks||[]].map(e=>e.day).filter(e=>e>a));const o=(e,t,n)=>({primary:e.primary?.[t]||"",
tasks:(e.tasks||[]).filter(e=>e.day===t&&!e.cancelled&&!e.done).map(e=>{const s=[t,z(t,1)].flatMap(t=>((n.has(t)?n.get(t):S.days[t])?.plan||[]).filter(t=>t.taskId===e.id));return{id:e.id,
title:e.title,slot:s.length?s[0].start+"–"+s.at(-1).end:"",first:e.first||""}})});for(const a of r){const r=o(s,a,i);if(JSON.stringify(r)===JSON.stringify(o(n,a,new Map)))continue
;if(!t&&!e.some(e=>e[0]==="meta"&&e[1]==="planning"))e.push(["meta","planning",s]);s.prepared={...s.prepared};if(r.tasks.length)s.prepared[a]={...r,at:Date.now()};else delete s.prepared[a]
;if(!Object.keys(s.prepared).length)delete s.prepared}}function tp(e,t){if(e>B())return"";const n=S.meta.planning||{},s=(n.tasks||[]).filter(t=>t.day===e);const a=(n.moves||[]).filter(t=>t.from===e)
;const i=(S.meta.reflows?.records||[]).filter(t=>t.day===e);const r=n.prepared?.[e],o=S.meta.reflows?.original?.[e];const c=r?.tasks||o?.tasks||[]
;const l=Object.values(S.meta.interruptions?.byTask||{}).flat().filter(t=>t.at&&B(new Date(t.at))===e);const d=[...t.tl||[],...t.tlShort||[]],u=d.reduce((e,t)=>e+sr(t),0)
;const p=e=>d.filter(t=>t.taskId===e).reduce((e,t)=>e+sr(t),0);const f=Object.values(S.hyps).filter(t=>t.created===e||t.ev?.some(t=>t.date===e));let m=[],h=false;try{
if(Gu)m=Gu.model.rules(Gu.model.current()).filter(t=>t.createdAt&&B(new Date(t.createdAt))===e)}catch{h=true}const y=S.meta.tripHistory?.trips?.some(t=>t.day===e)
;if(!(y||h||s.length||a.length||l.length||i.length||f.length||m.length||c.length||u))return"";const g=(e,t)=>"<p><small>"+L(e)+"</small><span>"+L(t)+"</span></p>";const v=r?.primary||n.primary?.[e]
;let w="";if(c.length){w+="<h3>"+(r?"提前安排 · "+F(B(new Date(r.at)))+" "+J(r.at):"首次重排前")+"</h3>";for(const e of c.slice().sort((e,t)=>(e.slot||"99").localeCompare(t.slot||"99"))){
const t=(o?.parts||[]).filter(t=>t.row.taskId===e.id);const n=r?e.slot:t.length?t[0].row.start+"–"+t.at(-1).row.end:"";w+=g(n||"未定时",(e.id===r?.primary?"最重要 · ":"")+e.title)}}if(s.length||a.length){
w+="<h3>完成与去向</h3>";for(const e of s){const n=p(e.id)
;w+=g(e.done?"已完成":e.cancelled?"已取消":(t.plan||[]).some(t=>t.taskId===e.id&&t.flex===false)?"未标完成":"未完成",(!r&&e.id===v?"当前重点 · ":"")+e.title+(n?" · "+ar(n):""))}
for(const e of a)w+=g("已改期",e.title+" → "+F(e.to)+(e.at?" · "+J(e.at)+" 调整":"")+(p(e.id)?" · "+ar(p(e.id)):""))}if(l.length||i.length)w+="<h3>中断与调整</h3>";for(const t of l){
const s=(n.tasks||[]).find(e=>e.id===t.taskId)?.title||"当时的任务";const a={pending:"待继续",resumed:(t.closedAt?(B(new Date(t.closedAt))===e?"":F(B(new Date(t.closedAt)))+" ")+J(t.closedAt)+" ":"")+"已继续",
done:"已完成",cancelled:"已取消",replaced:"已更新"}[t.status]||"已结束等待";w+=g(J(t.at)+" 中断",s+" · "+a+(t.note?"\n"+t.note:""))}for(const e of i){
w+=g(J(e.at)+" 调整",(e.rows||[]).filter(e=>e.changed).map(e=>e.title+"　"+(e.before||"未定时")+" → "+(e.after||"暂不安排")).join("\n")+(e.undoneAt?"\n"+J(e.undoneAt)+" 已撤销":""))}
if(f.length||m.length)w+="<h3>假设、证据与提醒</h3>";for(const t of f){w+=g("当前假设",ee(t));for(const n of t.ev||[])if(n.date===e)w+=g(n.kind==="sup"?"支持":"反例",sn(n))}if(h)w+=g("提示","暂时读不到清单，其他记录仍可查看。")
;for(const e of m)w+=g("新增提醒",e.name+(e.off||e.sceneOff?"（已停用）":""))
;w+='<div class="trace-links">'+(y?'<button type="button" data-trip-history="'+L(e)+'">当日出行 ›</button>':"")+'<a href="#tl?date='+e+'">查看时序 ›</a>'+(f.length?'<a href="#hyps">假设 ›</a>':"")+(m.length?'<a href="#design">设计 ›</a>':"")+"</div>"
;return'<details class="trace-day"'+yi("trace:"+e)+"><summary>计划与实际<span>"+(u?"已记 "+ar(u):"展开回看")+"</span></summary><div>"+w+"<small>时长按自然日汇总已存时段，含短记录。计划按凌晨 4 点分日。</small></div></details>"}
function np(){return Gu?Qu.home():'<section class="card">清单资源未加载，请检查本地应用文件。<a href="#review">去复盘</a></section>'}function sp(e,t){if(e===B())return(new Date).toISOString()
;const n=e.split("-").map(Number),s=/^(\d{1,2}):(\d{2})/.exec(t||"")||[0,"12","00"];return new Date(n[0],n[1]-1,n[2],+s[1],+s[2]).toISOString()}function ap(){if(!de){re("还在打开记录本，稍等几秒再存。");return false
}return true}function ip(e){const t=B();return e>t?"eve":e===t?"morning":"late"}async function rp(e,t,n=false,s="",a=false){if(!he||ye.reviewSaving||he.data._reviewConflict||!ap())return
;const i=he,r=i.type+":"+i.key;ye.reviewSaving=true;N("#workspace").inert=true;try{await Tr(e,[],[[_,r]])}catch(e){if(he===i&&he.dirty)la()
;re(e.message?.includes("另一个页面")?e.message:"复盘保存失败，文字还在，请重试。");return}finally{ye.reviewSaving=false;N("#workspace").inert=false}Tt(a?t:null);if(a&&!await Mt(t))s="已从本机记录删除，旧备份或草稿未能清理。";if(he!==i){
if(ge[r]===i.data){delete ge[r];qt()}return}Ys();ye.skipOpen=false;ye.deleteReview=null;if(t.type==="day")me=t.id.slice(0,10);render();window.scrollTo(0,0);if(!n){re(s||"复盘已保存。");return}try{
await Zu.start(t)}catch{re("复盘已保存，可从原文重新打开提醒预览。")}}const A={remind(){if(!he||ye.reviewSaving||!["evening","event","min"].includes(he.type))return;if(!he.dirty){const e=he.type==="event"?{type:"event",
id:he.key}:{type:"day",id:S.days[he.key]?.evening?.sourceId||he.key};if(Fs(e)&&!ge[he.type+":"+he.key]){Ys();render();return Zu.start(e)}}return A[sa[he.type]](true)},savedRemind(e){
if(ye.reviewSaving)return;const{type:t,id:n}=e.dataset,s={type:t,id:n};if(!Fs(s))return re("原记录已删除。");if(he?.dirty&&Ys(true)===false)return;return Zu.start(s)},reviewDesigns(e){
if(he?.dirty&&Ys(true)===false)return;return Zu.week(e.dataset.key)},loadReviewDraft(){if(he)Vs(he.type,he.key)},discardOldReview(){if(!he)return;const{type:e,key:t}=he;Ys()
;if(e==="event"&&!S.events[t])return render();Vs(e,t)},askDeleteDay(){ye.deleteReview=he.key;render()},cancelDeleteDay(){ye.deleteReview=null;render()},deleteDayReview(){
if(!he||ye.deleteReview!==he.key)return;const e=he.key,t=G(e);if(!t.evening)return;const n=t.evening.sourceId||e;t.evening=null;return rp([["days",e,t]],{type:"day",id:n},false,"当天复盘已删除。",true)},
theme(e){Ra.theme=e.dataset.v;fs();ms(Ra.theme);render()},monthFinish(e){const t=!ye.open.has("month:finish");hi("month:finish",t);e.setAttribute("aria-expanded",String(t))
;N("#month-finish").hidden=!t},monthInfo(e){const t=!ye.open.has("month:info");hi("month:info",t);e.setAttribute("aria-expanded",String(t));N("#month-info").hidden=!t},summaryClose(){Rs()},
dismissReminder(e){const t=B(),n=Ra.predDismiss;Ra.predDismiss={date:t,types:Array.from(new Set((n&&n.date===t&&Array.isArray(n.types)?n.types:[]).concat(e.dataset.v)))};fs();render()},
reviewExcerpt(e){const t="excerpt:"+e.dataset.key,n=!ye.open.has(t);hi(t,n);N("#review-excerpt").classList.toggle("expanded",n);e.textContent=n?"收起摘录":"展开摘录";e.setAttribute("aria-expanded",String(n))
},reviewMenu(e){const t=N("#day-actions");t.dataset.key=e.dataset.key;t.dataset.from="review";t.showModal()},summaryMenu(){if(!ye.moreDay)return;const e=N("#day-actions");e.dataset.key=ye.moreDay
;e.dataset.from="summary";e.showModal()},hypMenu(e){Us(e.dataset.id)},hypMenuClose(){zs()},hypFilter(e){ye.hypFilter=e.dataset.v;render()},dayActionsClose(){Bs()},summaryWord(){
const e=N("#day-actions").dataset.key;Bs();A.wordDay({dataset:{key:e}})},summaryCopy(){const e=N("#day-actions").dataset.key;Bs();if(N("#day-actions").dataset.from!=="review")Rs(true,false);A.copy({
dataset:{key:e}})},moreOpen(e){const t=e.dataset.key,n=e.dataset.section;if(!te(t)||!Object.prototype.hasOwnProperty.call(Vn,n))return;ye.moreReturn={day:t,section:n,scroll:window.scrollY,
month:ye.moreMonth};history.replaceState(null,"",$n(t));location.hash=$n(t,n)},moreBack(e){const t=e.dataset.key,n=ye.moreReturn;if(n&&n.day===t&&n.section===e.dataset.section)history.back();else{
history.replaceState(null,"",$n(t));fp()}},fold(e){Ba(e,e.getAttribute("aria-expanded")!=="true")},capExpand(e){const t=e.getAttribute("aria-expanded")!=="true"
;document.querySelectorAll('[data-act="capExpand"]').forEach(t=>{if(t!==e&&t.getAttribute("aria-expanded")==="true")Ba(t,false)})
;Array.from(ye.open).filter(e=>e.startsWith("cap:")).forEach(e=>ye.open.delete(e));Ba(e,t)},deleteCap(e){Za(e.dataset.key,e.dataset.id)},async undoCap(){if(Cr.undo){const e=Cr.undo
;clearTimeout(e.timer);Cr.undo=null;Qa();try{await e.run()}catch{re("撤销失败。")}}else ti()},weekPick(e){ba=false;Da(e.dataset.key)},weekMove(e){Na(+e.dataset.v)},captureToggle(e){
const t=document.getElementById(e.getAttribute("aria-controls"));if(!t)return;const n=e.getAttribute("aria-expanded")!=="true";hi(e.dataset.uiOpen,n);t.hidden=!n
;e.setAttribute("aria-expanded",String(n));e.querySelector(".capture-label").textContent=n?e.dataset.closeLabel:e.dataset.openLabel;e.querySelector(".capture-sign").textContent=n?"−":"＋"},open(e){
const t=null;if(e.dataset.type==="evening"||e.dataset.type==="min"||e.dataset.type==="morning")Vs(e.dataset.type,e.dataset.key,t)},writingStep(e){const t=N("#writing-"+e.dataset.v);if(t){t.focus({
preventScroll:true});t.scrollIntoView({block:"start",behavior:xa()?"auto":"smooth"})}},cancel(){if(Ys(true)===false)return;if(fe==="week"){location.hash="#more";return}render();window.scrollTo(0,0)},
pick(e){if(!he)return;let t=e.dataset.v;if(/^\d+$/.test(t)&&e.dataset.f==="inten")t=+t;const n=ae(he.data,e.dataset.f)
;se(he.data,e.dataset.f,n===t?["D.op","D.str","hypKind"].includes(e.dataset.f)?n:"":t);he.dirty=true;ge[he.type+":"+he.key]=he.data;Ct();render()},tog(e){if(!he)return
;const t=(ae(he.data,e.dataset.f)||[]).slice(),n=e.dataset.v,s=t.indexOf(n);if(s>=0)t.splice(s,1);else t.push(n);se(he.data,e.dataset.f,t);he.dirty=true;ge[he.type+":"+he.key]=he.data;Ct();render()},
more(){he.data.more=true;render();const e=N("#f-quote");if(e)e.focus()},moment(e){const t=e.dataset.v,n=he.data;n.C=n.C||{};n.C.src=n.C.src===t?"":t;if(t.startsWith("cap:")&&n.C.src===t){
const e=S.days[he.key],s=e&&(e.caps||[]).find(e=>e.id===t.slice(4));if(s){if(!n.C.fact)n.C.fact=s.fact||"";if(!n.C.quote)n.C.quote=s.quote||"";if(!n.C.body)n.C.body=(s.body||[]).join("、")
;if(!n.C.did)n.C.did=[s.did,s.wanted&&"想做没做："+s.wanted].filter(Boolean).join("；");if(!n.C.care)n.C.care=s.care||""}}if(t.startsWith("pred:")&&n.C.src===t){
const e=(S.days[he.key].preds||[]).find(e=>e.id===t.slice(5));if(e&&!n.C.fact)n.C.fact=n.R[e.id]&&n.R[e.id].a?"预测「"+e.text+"」，实际："+n.R[e.id].a:""}he.dirty=true;ge[he.type+":"+he.key]=n;Ct();render()},
testHyp(e){const t=S.hyps[e.dataset.id];if(!t)return;const n=he.data;if(n.hid===t.id){n.hid=null}else{n.hid=t.id;n.specific=ee(t).replace("我可能会","我会")}he.dirty=true;ge[he.type+":"+he.key]=n;Ct()
;render()},async saveMorning(){if(!ap())return;const e=he.key,t=he.data,n=G(e),s=(new Date).toISOString(),a=ip(e);if(![t.change,t.emotion,t.specific].some(e=>e?.trim())){re("至少写一条新预测。");return}
n.preds??=[];[["change",t.change],["emotion",t.emotion],["specific",t.specific]].forEach(e=>{const i=(e[1]||"").trim();if(i)n.preds.push({id:V(),kind:e[0],text:i,
hid:e[0]==="specific"?t.hid||null:null,at:s,src:a,result:"",actual:""})});if(!n.preds.length){re("至少写一条。");return}if(ye.predSaving)return;const i=he;ye.predSaving=true;N("#workspace").inert=true;try{
await Tr([["days",e,n]],[],[[_,"morning:"+e]]);if(he===i){Ys();render()}re("存好了。晚上见。")}catch(e){re(e.message||"预测未保存，文字还在。")}finally{ye.predSaving=false;N("#workspace").inert=false}},delPred(e){
if(!ap())return;const t=G(e.dataset.key);t.preds=t.preds.filter(t=>t.id!==e.dataset.id);Et("days",e.dataset.key,t).catch(()=>{});render()},async saveEvening(e=false){if(!ap())return
;const t=he.key,n=Y(he.data),s=G(t),a=(new Date).toISOString(),i=s.evening&&s.evening.mode==="std"?s.evening:null;op(s,n.R);delete n._reviewBase;const r={...i,reviewRevision:V(),
sourceId:i?i.sourceId||t:t+"|"+V(),mode:"std",at:i?i.at:a,edited:i?a:null,after:n.after||"",surprise:(n.surprise||"").trim(),raw:n,D:i?i.D:null,E:i?i.E:null};const o=[];if(!i||!i.D||i.D.op==="none"){
r.D=cp(t,n.D,o)}r.E=lp(t,n.E,i&&i.E,o);s.evening=r;delete s.skip;s.skip=null;return rp([["days",t,s],...o],{type:"day",id:r.sourceId},e===true,dp(r.D))},async saveMin(e=false){if(!ap())return
;const t=he.key,n=Y(he.data),s=G(t),a=(new Date).toISOString(),i=s.evening&&s.evening.mode==="min"?s.evening:null;op(s,n.R);delete n._reviewBase;const r={...i,reviewRevision:V(),
sourceId:i?i.sourceId||t:t+"|"+V(),mode:"min",edited:i?a:null,at:i?i.at:a,late:t<B(),after:n.after||"",raw:n,D:i?i.D:null};const o=[]
;if((!i||!i.D||i.D.op==="none")&&((n.D.sit||"").trim()||(n.D.rea||"").trim()))r.D=cp(t,{op:"new",sit:n.D.sit,rea:n.D.rea,review:r.sourceId},o);s.evening=r;s.skip=null;return rp([["days",t,s],...o],{
type:"day",id:r.sourceId},e===true,dp(r.D))},skipOpen(){ye.skipOpen=!ye.skipOpen;render()},async skip(e){if(!ap())return;const t=G(e.dataset.key);t.skip={reason:e.dataset.v,at:(new Date).toISOString()
};ye.skipOpen=false;render();try{await Et("days",e.dataset.key,t);re("留白也收好了。下次想写时再来。")}catch(e){}},async saveCap(){if(!ap()||!he||he.type!=="capture"||ye.capSaving)return;const e=Y(he.data)
;if(!(e.fact||"").trim()&&!(e.quote||"").trim()&&!(e.emos||[]).length){re("至少写一句发生了什么，或者点一个情绪。");return}const t=he.key!=="new"
;const n=B(),s=t?he.key.split("|")[0]:me>n?n:me,a=t?he.key.split("|")[1]:V();const i=G(s),r=i.caps.find(e=>e.id===a);const o={...r,id:a,at:r?r.at:sp(s,e.time),fact:(e.fact||"").trim(),emos:e.emos||[],
inten:e.inten||0,quote:(e.quote||"").trim(),body:e.body||[],did:(e.did||"").trim(),wanted:(e.wanted||"").trim(),care:(e.care||"").trim(),tags:e.tags||[],hyp:e.hyp&&S.hyps[e.hyp]?e.hyp:null,
hypKind:e.hypKind==="con"?"con":"sup"};o.done=!!(o.quote||o.care);i.caps=r?i.caps.map(e=>e.id===a?o:e):i.caps.concat([o]);const c=ln(s,o,r);const l=he;ye.capSaving=true
;const d=N('[data-act="saveCap"]');if(d){d.disabled=true;d.textContent="正在保存…"}try{await Tr([["days",s,i],...c],[],[[_,l.type+":"+l.key]]);delete ge[l.type+":"+l.key];qt();if(!t)Ha()
;ye.capSaving=false;if(he===l){he=null;ye.fresh=a;fe="capture";me=s;if(location.hash!=="#capture")history.replaceState(null,"","#capture");Xa();render();const e=N("#f-fact");if(e){e.focus({
preventScroll:true});Ya()}}re(o.hyp?"记下了，也给 "+Gt(S.hyps[o.hyp])+" 记了一条"+(o.hypKind==="con"?"反例":"支持")+"。":"记下了。")}catch(e){ye.capSaving=false;if(he===l)render();re("这次没存好，内容还在，请稍后再试。")}},editCap(e){
const t=e.dataset.key,n=S.days[t],s=n&&n.caps.find(t=>t.id===e.dataset.id);if(!s)return;he=null;fe="capture";if(location.hash!=="#capture")history.replaceState(null,"","#capture")
;const a="capture:"+t+"|"+s.id;he={type:"capture",key:t+"|"+s.id,data:ge[a]?Y(ge[a]):Object.assign(Y(s),{more:true}),dirty:false};render();window.scrollTo(0,0)},delCap(){
if(!he||he.type!=="capture"||he.key==="new")return;const e=he.key.split("|");Za(e[0],e[1])},async saveWeek(){if(!ap()||!he||ye.reviewSaving)return;const e=he.key,t=he,n=Y(he.data)
;n.at=(new Date).toISOString();ye.reviewSaving=true;try{await Tr([["weeks",e,n]],[],[[_,"week:"+e]]);if(he===t){delete ge["week:"+e];qt();he.dirty=false;render()}re("已保存周复盘。")}catch(e){
re(e.message||"未能保存周复盘，文字还在。")}finally{ye.reviewSaving=false}},weekNav(e){la();const t=z(he.key,+e.dataset.v);ye.weekKey=t;he=null;render()},goWeek(e){ye.weekKey=e.dataset.key;he=null
;if(location.hash==="#week"){fe="week";render()}else location.hash="#week"},hypNew(){ye.hypNew||={};render();N("#hn-sit")?.focus()},hypNewCancel(){ye.hypNew=false;yn();render()},async hypNewSave(){
const e=N("#hn-sit").value.trim(),t=N("#hn-rea").value.trim(),n=N("#hn-ev").value.trim();if(!e||!t)return re("情境和反应都要写。");const s=en({no:Zt(),sit:e,rea:t,ev:n?[{date:B(),kind:"sup",note:n,str:"strong"
}]:[]});return wn([["hyps",s.id,s],["meta","counters",{...S.meta.counters,hypSeq:s.no}]],()=>{ye.hypNew=false;ye.hypFilter="test"},"加进清单了，编号 "+Gt(s)+"。")},hypAct(e){zs(false);const{id:t,v:n}=e.dataset
;if(ye.hypOpen?.id!==t||ye.hypOpen.act!==n){if(vn())return;ye.hypOpen={id:t,act:n,str:"strong"}}render();const s=Array.from(document.querySelectorAll("[data-hyp-id]")).find(e=>e.dataset.hypId===t)
;(N("#hx-note")||N("#hx-text")||N("#ex-note")||s?.querySelector('.inline [data-act="hypClose"]'))?.focus()},hypStr(e){if(ye.hypOpen)ye.hypOpen.str=e.dataset.v;yn();render();N("#hx-note")?.focus()},
hypClose(){if(ye.hypOpen?.ei!=null&&vn())return;ye.hypOpen=null;yn();render()},evEdit(e){if(ye.hypOpen?.ei!=null&&vn())return;const t=ye.hypOpen,n=t&&S.hyps[t.id],s=+e.dataset.i,a=n&&(n.ev||[])[s]
;if(!a)return;t.ei=s;t.del=null;t.fp=JSON.stringify(a);t.draft={date:a.date||B(),kind:a.kind==="con"?"con":"sup",str:a.str==="weak"?"weak":"strong",note:sn(a)};render();const i=N("#ex-note")
;if(i)i.focus()},evPick(e){fn();const t=ye.hypOpen;if(!t||!t.draft)return;t.draft[e.dataset.f]=e.dataset.v;yn();render()},evDelAsk(e){if(ye.hypOpen?.ei!=null&&vn())return
;const t=ye.hypOpen,n=t&&S.hyps[t.id],s=+e.dataset.i,a=n&&(n.ev||[])[s];if(!a)return;t.del=s;t.ei=null;t.fp=JSON.stringify(a);render()},evCancel(){const e=ye.hypOpen;if(e){e.ei=null;e.del=null
;delete e.draft;delete e.fp}yn();render()},async evSave(){if(!ap())return;fn();const e=ye.hypOpen;if(!e||e.ei==null)return;const t=e.draft||{};if(!/^\d{4}-\d{2}-\d{2}$/.test(t.date||"")){re("日期没填好。")
;return}const n=mn(e.ei);if(!n)return;const{o:s,h:a,cur:i}=n,r=s.ei;if(t.date!==i.date&&t.date>B()){re("日期不能是以后的日子。");return}const o=Object.assign({},i,{date:t.date,kind:t.kind==="con"?"con":"sup",
str:t.str==="weak"?"weak":"strong",note:(t.note||"").trim()});if(typeof i.src==="string"&&i.src.startsWith("review:")){if(o.note.trim()===sn(i).trim())o.note=i.note;else delete o.src}
if(JSON.stringify(o)===JSON.stringify(i)){s.ei=null;render();re("没有改动。");return}if(i.src?.startsWith("arc:"))delete o.src;a.ev=a.ev.slice();a.ev[r]=o;a.updated=(new Date).toISOString()
;const c=[["hyps",a.id,a]],l=dn(i);if(l&&l.cap.hyp===a.id&&o.kind!==i.kind){const e=Y(S.days[l.k]);e.caps=e.caps.map(e=>e.id===l.id?Object.assign({},e,{hypKind:o.kind}):e);c.push(["days",l.k,e])}
return wn(c,()=>{s.ei=null;delete s.draft;delete s.fp},"改好了。")},async evDel(){if(!ap())return;const e=ye.hypOpen;if(!e||e.del==null)return;const t=mn(e.del);if(!t)return;const{o:n,h:s,cur:a}=t,i=n.del
;s.ev=s.ev.filter((e,t)=>t!==i);s.updated=(new Date).toISOString();const r=[["hyps",s.id,s]],o=dn(a);if(o&&o.cap.hyp===s.id){const e=Y(S.days[o.k])
;e.caps=e.caps.map(e=>e.id===o.id?Object.assign({},e,{hyp:null}):e);r.push(["days",o.k,e])}return wn(r,()=>{n.del=null;delete n.fp;if(!s.ev.length)ye.hypOpen=null},"删掉了这条证据。")},async hypEv(e){
const t=Y(S.hyps[e.dataset.id]);if(!t)return;const n=N("#hx-note").value.trim(),s=ye.hypOpen?.str==="weak"?"weak":"strong",a=e.dataset.v;t.ev=(t.ev||[]).concat([{date:B(),kind:a,note:n,str:s}])
;t.updated=(new Date).toISOString();return wn([["hyps",t.id,t]],()=>{ye.hypOpen=null},a==="con"?"反例记下了。":"支持证据已保存。")},async hypStatus(e){zs();if(vn())return;const t=Y(S.hyps[e.dataset.id])
;if(!t)return;t.status=e.dataset.v;t.updated=(new Date).toISOString();return wn([["hyps",t.id,t]],()=>{ye.hypOpen=null})},async hypRevise(e){if(!ap())return;const t=Y(S.hyps[e.dataset.id])
;if(!t)return;const n=(N("#hx-text").value||"").trim();if(!n){re("改写后的版本不能是空的。");return}if(On(n,ee(t))){re("还没改动。");return}const s=B();tn(t,s);t.text=n;t.sit=null;t.rea=null;t.ev=[];t.revisedOn=s
;t.verBy=null;t.status="test";t.updated=(new Date).toISOString();t.reviewRevision=V();return wn([["hyps",t.id,t]],()=>{Tt();ye.hypOpen=null},Gt(t)+" 已改写，原文保留在历史中。")},async hypDel(e){
const t=e.dataset.id;return wn([["hyps",t]],async()=>{ye.hypOpen=null;const e={type:"hyp",id:t};Tt(e);if(!await Mt(e))re("已删除，旧备份未能清理。")})},logOpen(e){
ye.logOpen=ye.logOpen===e.dataset.key?null:e.dataset.key;render()},copy(e){const t=e.dataset.key;Di((xi(t)||"【复盘日 "+t+" "+K(t)+"】\n今天还没有记录。")+"\n\n"+Si()+"\n\n"+Ii+"\n"+Oi)},copyAll(){
const e=Vt().filter(e=>e<=B()).sort();Di(e.map(xi).filter(Boolean).join("\n\n")+"\n\n"+Si())},closeCopy(){ye.copy=null;render()},newEvent(){Vs("event","new")
;if(he&&he.type==="event"&&!S.events[he.key]&&!he.data.capRef&&me<=B()){he.data.date=me;render()}},selDay(e){Da(z(me,+e.dataset.v))},selToday(){Da(Aa())},calToggle(){ye.cal=!ye.cal
;ye.calMonth=me.slice(0,7);render()},calMonth(e){const t=+e.dataset.v;if(e.dataset.mode==="pick"){ye.calMonth=Zn(ye.calMonth||me.slice(0,7),t);render()
;const e=N('#day-picker [data-act="calMonth"][data-v="'+t+'"]');if(e&&!e.disabled)e.focus({preventScroll:true});ts("#day-picker .calendar-grid, #day-picker .calhead > span",t);return}Hs(t)},
calPick(e){const t=e.dataset.key;if(e.dataset.mode==="pick"){ye.cal=false;if(t===me)render();else Da(t);N("#day-label").focus({preventScroll:true});return}Ls(t)},goDay(e){const t=e.dataset.key
;me=t>z(B(),1)?B():t;ye.cal=false;const n="#"+e.dataset.v;if(location.hash===n)fp();else location.hash=n},eventFromCap(e){const t=Wt(e.dataset.key,e.dataset.id)
;Vs("event",t?t.id:"new|"+e.dataset.key+"|"+e.dataset.id)},editEvent(e){Vs("event",e.dataset.id)},evCap(e){const t=e.dataset.v.split("|");$t(he.data,t[0],t[1]);he.dirty=true
;ge[he.type+":"+he.key]=he.data;Ct();render()},delEventAsk(){he.data._del=true;render()},delEventNo(){he.data._del=false;render()},async delEvent(){if(!he||he.type!=="event"||!S.events[he.key])return
;const e=he.key,t=[["events",e]],n=Yt(S.events[e].capRef);if(n?.c.reviewId===e){const e=G(n.k);delete e.caps.find(e=>e.id===n.c.id).reviewId;t.push(["days",n.k,e])}return rp(t,{type:"event",id:e
},false,"已删除单件复盘。",true)},async saveEvent(e=false){if(!ap())return;const t=Y(he.data),n=B(),s=S.events[he.key]||null;const a=(t.title||"").trim(),i=(t.facts||"").trim();if(!a&&!i){re("至少写一句是什么事。")
;return}const r=s?s.id:V(),o=(new Date).toISOString();let c=/^\d{4}-\d{2}-\d{2}$/.test(t.date||"")?t.date:n;if(c>n)c=n;const l=[];const d=s&&s.Dres&&s.Dres.op!=="none"?s.Dres:cp(c,t.D,l)
;const u=e=>(e||"").trim();const p={...s,reviewRevision:V(),id:r,date:c,created:s?s.created:o,updated:o,capRef:t.capRef||null,title:a||i.slice(0,30),facts:i,quote:u(t.quote),emos:t.emos||[],
inten:t.inten||0,body:t.body||[],expect:u(t.expect),gap:u(t.gap),fork:u(t.fork),alt:u(t.alt),why:u(t.why),care:u(t.care),friend:u(t.friend),nextIf:u(t.nextIf),nextThen:u(t.nextThen),after:t.after||"",
D:t.D,Dres:d};p.done=!!(p.fork||p.care||p.nextThen||d&&d.op!=="none");if(!s&&p.capRef){const e=Yt(p.capRef);if(e){if(Wt(e.k,e.c.id))return re("这条随手记已有复盘，请打开原文。");const t=G(e.k)
;t.caps.find(t=>t.id===e.c.id).reviewId=r;l.push(["days",e.k,t])}}return rp([["events",r,p],...l],{type:"event",id:r},e===true,dp(d))},async wordEvent(e){const t=S.events[e.dataset.id];if(!t)return
;if(!ve){re("这里不能保存文件，可以先用「复制给 Claude」把文字留下来。");return}let n;try{n=Yi(zi(t))}catch(e){re("生成 Word 时出错了，先用「复制给 Claude」把文字留下来。");return}
const s=String(t.title||"").replace(/[\\\/:*?"<>|\s]+/g,"").slice(0,14);try{await ve.save({filename:"单件复盘-"+t.date+(s?"-"+s:"")+".docx",data:n});re("Word 保存好了。")}catch(e){
if(e&&e.code==="declined")return;re("没保存成功，可以先用「复制给 Claude」把文字留下来。")}},copyEvent(e){const t=S.events[e.dataset.id];if(t)Di(Ui(t)+"\n\n"+Si()+"\n\n"+Ji+"\n"+Oi)},async wordDay(e){if(!ve){
re("这里不能保存文件，可以先用「复制给 Claude」把文字留下来。");return}const t=e.dataset.key;let n;try{n=Yi(Li(t))}catch(e){re("生成 Word 时出错了，先用「复制给 Claude」把文字留下来。");return}try{await ve.save({filename:"复盘-"+t+".docx",data:n})
;re("Word 保存好了。")}catch(e){if(e&&e.code==="declined")return;if(e&&e.code==="rate_limited")re("上一个保存窗口还开着，处理完再点一次。");else re("没保存成功，可以先用「复制给 Claude」把文字留下来。")}},async export(){
if(!confirm("导出的 JSON 含未加密的私人记录，可能包括对话。确定继续？"))return;try{const{snap:e,created:t}=await pt();const n=JSON.stringify({app:"自我观察本",exportedAt:t,...e.cols},null,2);await Nt("自我观察本-全部数据-"+B()+".json",n)
;re("已请求保存 JSON，请检查文件。")}catch(e){if(e?.code!=="declined")re("没有完成导出，请核对保存中的内容后重试。")}},impOpen(){Vs("import","new")},impParse(){const e=he.data,t=N("#f-text");if(t)e.text=t.value;const n=Sn(e.text)
;if(n.error){e.err=[n.error];e.a=null;render();return}const s=In(n.obj);if(s.length){e.err=s;e.a=null;render();return}e.err=null;e.a=n.obj;e.mode=Kt(n.obj.date).length?null:"add";e.tmr=true
;ge[he.type+":"+he.key]=e;Ct();render();window.scrollTo(0,0)},impBack(){he.data.a=null;he.data.err=null;render()},impMode(e){he.data.mode=e.dataset.v;render()},impTmr(){he.data.tmr=!he.data.tmr
;render()},async impCommit(){if(!ap()||!he||!he.data.a)return;const e=he.data,t=e.a,n=Kt(t.date);if(n.length&&!e.mode){re("先选「覆盖」还是「另存一条」。");return}
const s=e.mode&&e.mode!=="add"?S.archives[e.mode]:null;const a=qn(t,s);if(a.errors.length){render();return}const i=(new Date).toISOString();const r={id:a.recId,date:t.date,time:t.time||"",
chat_link:t.chat_link||"",imported:i,data:t,applied:a.items,tmrPredId:null,resolvedQ:[]};const o=String(t.tomorrow_prediction||"").trim();if(o&&e.tmr){const e=z(t.date,1),n=a.days[e]||G(e)
;r.tmrPredId=V();n.preds=(n.preds||[]).concat([{id:r.tmrPredId,kind:"specific",text:o,hid:null,at:i,src:"eve",result:"",actual:"",arc:r.id}]);a.days[e]=n}if(ye.importSaving)return;const c=he,l=[]
;a.putIds.forEach(e=>l.push(["hyps",e,a.hs[e]]));a.delIds.forEach(e=>l.push(["hyps",e]));Object.keys(a.days).forEach(e=>l.push(["days",e,a.days[e]]));if(a.seq>Qt())l.push(["meta","counters",{
...S.meta.counters,hypSeq:a.seq}]);l.push(["archives",r.id,r]);if(s)l.push(["archives",s.id]);ye.importSaving=true;N("#workspace").inert=true;try{await Tr(l);Tt();if(he===c){Ys()
;if(t.date<=z(B(),1))me=t.date;if(location.hash==="#review"){fe="review";render()}else location.hash="#review"}re("导入好了，归到 "+F(t.date)+(a.items.length?"，假设清单变了 "+a.items.length+" 处":"")+"。")}catch(e){
re("导入未保存。"+(e.message||"请重试。"))}finally{ye.importSaving=false;N("#workspace").inert=false}},openDay(e){me=e.dataset.key;if(location.hash==="#review")fp();else location.hash="#review"},
async qToggle(e){if(!ap())return;const t=Y(S.archives[e.dataset.id]);if(!t)return;const n=+e.dataset.v,s=new Set(t.resolvedQ||[]);if(s.has(n))s.delete(n);else s.add(n)
;t.resolvedQ=Array.from(s).sort((e,t)=>e-t);const a=Et("archives",t.id,t);render();try{await a}catch(e){}},arcDelAsk(e){ye.arcDel=e.dataset.id;render()},arcDelNo(){ye.arcDel=null;render()},
async arcDel(e){if(!ap())return;const t=S.archives[e.dataset.id];if(!t)return;const n=Y(S.hyps)||{},s={};An(t,n,s);const a=jn(n),i=[];a.putIds.forEach(e=>i.push(["hyps",e,n[e]]))
;a.delIds.forEach(e=>i.push(["hyps",e]));Object.keys(s).forEach(e=>i.push(["days",e,s[e]]));i.push(["archives",t.id]);try{await Tr(i);Tt();ye.arcDel=null;render();re("存档已删除。独立证据与已判预测保留。")}catch(e){
re("删除未保存。"+(e.message||"请重试。"))}}};function op(e,t){e.preds=e.preds.map(e=>{const n=t&&t[e.id];return n?Object.assign({},e,{result:n.r||"",actual:(n.a||"").trim()}):e})}function cp(e,t,n){
if(!t||t.op==="none")return{op:"none"};const s=(new Date).toISOString();if(t.op==="new"){const s=(t.sit||"").trim(),a=(t.rea||"").trim();if(!s&&!a)return{op:"none"};const i=en({no:Zt(),
sit:s||"（情境没写）",rea:a||"（反应没写）",date:e,ev:[{date:e,kind:"sup",note:(t.ev||"").trim(),...t.review?{src:"review:"+t.review}:{},str:t.str==="weak"?"weak":"strong"}]});n.push(["hyps",i.id,i])
;n.push(["meta","counters",{...S.meta.counters,hypSeq:i.no}]);return{op:"new",hid:i.id,text:Gt(i)+" "+ee(i),
line:'<div class="hmeta"><span class="hno">'+Gt(i)+"</span></div>"+'<div class="hmeta"><span class="st test">新假设</span></div>'+Rn(i)}}if(t.op==="old"&&t.hid&&S.hyps[t.hid]){
const a=Y(S.hyps[t.hid]),i=t.kind==="con"?"con":"sup";a.ev=(a.ev||[]).concat([{date:e,kind:i,note:(t.ev||"").trim(),str:t.str==="weak"?"weak":"strong"}]);a.updated=s;n.push(["hyps",a.id,a]);return{
op:"old",hid:a.id,kind:i,text:Gt(a)+" "+ee(a)+"（"+(i==="con"?"反例":"支持")+"）",
line:'<div class="hmeta"><span class="st '+(i==="con"?"revised":"test")+'">'+(i==="con"?"记了一次反例":"记了一次支持")+"</span></div>"+Rn(a)}}return{op:"none"}}function lp(e,t,n,s){t=t||{};const a={
watch:(t.watch||"").trim(),tmr:(t.tmr||"").trim(),predId:n?n.predId:null};const i=z(e,1);if(a.tmr||a.predId){const e=G(i);if(a.predId&&e.preds.some(e=>e.id===a.predId)){
if(a.tmr)e.preds=e.preds.map(e=>e.id===a.predId?Object.assign({},e,{text:a.tmr}):e);else{e.preds=e.preds.filter(e=>e.id!==a.predId);a.predId=null}}else if(a.tmr){a.predId=V();e.preds.push({
id:a.predId,kind:"specific",text:a.tmr,hid:null,at:(new Date).toISOString(),src:"eve",result:"",actual:""})}s.push(["days",i,e])}return a}function dp(e){if(!e||e.op==="none")return""
;if(e.op==="new")return"写完了。新假设进了清单。";const t=S.hyps[e.hid];if(!t)return"写完了。";const n=Pt(t,"sup"),s=Pt(t,"con");if(e.kind==="con")return"记了一次反例。去清单里缩小它的条件。"
;if(t.status==="test"&&n>=3&&s===0)return"这条已经支持 "+n+" 次，可以在清单里升为「较可信」。";return"写完了。"}document.addEventListener("toggle",e=>{const t=e.target
;if(t.isConnected&&t.matches("details[data-ui-open]"))hi(t.dataset.uiOpen,t.open)},true);document.addEventListener("click",e=>{const t=e.target.closest(".tabs a")
;if(t&&t.getAttribute("href")===(location.hash||"#home")){e.preventDefault();fp();return}const n=e.target.closest("[data-act]");if(!n)return
;const s=xo[n.dataset.act]||Bo[n.dataset.act]||gc[n.dataset.act];if(s){e.preventDefault();if(Cr.busy)return;Cr.busy=true;Promise.resolve().then(()=>s(n)).catch(e=>_r(e.message||"保存失败。")).finally(()=>{
Cr.busy=false});return}if(ye.reviewSaving||ye.hypSaving)return;if(!Cl&&n.dataset.act==="aiOpen"){e.preventDefault();location.hash="#ai?day="+n.dataset.key;return}
const a=Cl&&(_u[n.dataset.act]||kd[n.dataset.act])||A[n.dataset.act];if(a){e.preventDefault();a(n,e)}});document.addEventListener("input",e=>{if(fe==="hyps"&&!he&&/^(hn|hx|ex)-/.test(e.target.id)){
gn(e.target);yn()}const t=e.target;if(!he||!t.dataset||!t.dataset.f)return;se(he.data,t.dataset.f,t.value);he.dirty=true;if(t.id==="f-fact")Va();ge[he.type+":"+he.key]=he.data;Ct()
;if(t.dataset.f==="specific"){const e=N("#w-specific");if(e)e.textContent=Zs(t.value)}if(t.dataset.f==="E.tmr"){const e=N("#w-tmr");if(e)e.textContent=Zs(t.value)}if(t.dataset.live==="hyp"){
const e=N("#w-hyp");if(e)e.textContent=ea((he.data.D.sit||"")+(he.data.D.rea||""))}});const up={today:"pred",log:"more"};function pp(e){const t=(e||"#home").slice(1).split("?")[0],n=up[t]||t
;return["home","plan","tl","memo","pred","capture","review","hyps","more","week","settings","design","records","chat","ai"].includes(n)&&(!["chat","ai"].includes(n)||Cl)?n:"review"}function fp(e){
if(!Ju(e))mp()}function mp(){if(fe==="records")vt.leave();if(fe==="home")Gu?.leave();if(fe==="memo"){if(jo.dirty||Oe.pending.size){const e=location.hash
;history.replaceState(null,"",jo.doc?"#memo?id="+encodeURIComponent(jo.doc.id):"#memo");Ho().then(async()=>{await Promise.all([...Oe.pending]);if(fe==="memo"&&!jo.dirty&&!Oe.writeError){
history.replaceState(null,"",e||"#home");fp()}}).catch(()=>{});return}jo.doc=null}if(Or().open)Ar();ai.hypRequest?.ctl.abort();if(ai.request){ai.request.unconfirmed=true;ai.request.ctl.abort()}wd()
;Ea();As();zs(false);if(N("#day-actions").open)N("#day-actions").close();fe=pp(location.hash);if(fe!=="hyps")ye.designBack=null;if(fe==="tl"){
const e=new URLSearchParams(location.hash.split("?")[1]).get("date");me=te(e)?e:H(new Date)}Mu();ye.cal=false;if(fe==="ai"){const e=new URLSearchParams(location.hash.split("?")[1]||"").get("day")
;ai.date=te(e)?e:me;me=ai.date}const e=Yn(),t=fe==="more"&&!e.section&&e.day&&ye.moreReturn&&ye.moreReturn.day===e.day;if(e.day){ye.moreDay=e.day;ye.moreMonth=t?ye.moreReturn.month:e.day.slice(0,7)}
if(he&&he.dirty){ge[he.type+":"+he.key]=he.data;qt()}if(fe==="home")me=B();he=null;ye.copy=null;ye.arcDel=null;if(ye.hypOpen?.act==="del")ye.hypOpen=null;render(true);if(t){
window.scrollTo(0,ye.moreReturn.scroll);const e=N('#summary-content [data-section="'+ye.moreReturn.section+'"]');if(e)e.focus({preventScroll:true});_s()}else{window.scrollTo(0,0)
;if(fe==="hyps"&&ye.focusHyp){const e=[...document.querySelectorAll("[data-hyp-id]")].find(e=>e.dataset.hypId===ye.focusHyp);ye.focusHyp=null;if(e){e.tabIndex=-1;e.focus({preventScroll:true})
;e.scrollIntoView({block:"center"})}}else if(fe==="hyps"&&ye.hypOpen)(N("#ex-note")||N("#hx-text")||N("#hx-note"))?.scrollIntoView({block:"center"});if(fe==="more"&&!e.section&&ye.moreDay)_s()
;if(e.section){const e=N("#more-reader-heading");if(e)e.focus({preventScroll:true});ts(".more-reader",1)}}}window.addEventListener("hashchange",fp);document.addEventListener("visibilitychange",()=>{
if(!document.hidden)Do(true)});window.addEventListener("pageshow",()=>Do(true));document.addEventListener("stream20:before-render",to);document.addEventListener("stream20:render",so)
;const hp=N("#month-scroller");hp.addEventListener("pointerdown",()=>{Is=true;Es=true},{passive:true});window.addEventListener("pointerup",()=>{if(Es){Es=false;clearTimeout(Os);Os=setTimeout(Ps,150)}
},{passive:true});window.addEventListener("pointercancel",()=>{Es=false},{passive:true});hp.addEventListener("wheel",()=>{Is=true},{passive:true});hp.addEventListener("keydown",e=>{
if(["ArrowLeft","ArrowRight","Home","End"].includes(e.key))Is=true});hp.addEventListener("scrollend",Ps);if(!("onscrollend"in hp))hp.addEventListener("scroll",()=>{clearTimeout(Os)
;Os=setTimeout(Ps,150)},{passive:true});Sr(N("#hyp-actions"),zs);Sr(N("#day-actions"),Bs);Sr(N("#day-summary"),()=>Rs());Sr(N("#chat-list"),()=>N("#chat-list").close());Sr(N("#journal-dialog"),()=>{
const e=Or();if(e.querySelector(".tl-entry")&&!e.querySelector("input,textarea,select"))Ar()});N("#hyp-actions").addEventListener("cancel",e=>{e.preventDefault();zs()})
;N("#day-actions").addEventListener("cancel",e=>{e.preventDefault();Bs()});N("#day-summary").addEventListener("cancel",e=>{e.preventDefault();Rs()})
;window.addEventListener("resize",()=>requestAnimationFrame(()=>{if(Ds()){Cs();Ts();_s()}}));window.addEventListener("online",_t);window.addEventListener("offline",_t);const yp=N("#week-scroller")
;let gp;yp.addEventListener("pointerdown",()=>{ba=true;ka=true},{passive:true});window.addEventListener("pointerup",()=>{if(ka){ka=false;clearTimeout(gp);gp=setTimeout(_a,150)}},{passive:true})
;window.addEventListener("pointercancel",()=>{ka=false},{passive:true});yp.addEventListener("wheel",()=>{ba=true},{passive:true});yp.addEventListener("keydown",e=>{
if(["ArrowLeft","ArrowRight","Home","End"].includes(e.key))ba=true});yp.addEventListener("scrollend",_a);if(!("onscrollend"in yp))yp.addEventListener("scroll",()=>{clearTimeout(gp)
;gp=setTimeout(_a,150)},{passive:true});let vp=null;window.addEventListener("resize",()=>{cancelAnimationFrame(vp);vp=requestAnimationFrame(()=>{if(!N("#week-shell").hidden)Ma(U(me));Va()})})
;document.addEventListener("keydown",e=>{if(N("#claude-access").open||!N("#navList")?.hidden)return;if(e.key==="Tab"&&N("#hyp-actions").open){
const t=Array.from(N("#hyp-actions").querySelectorAll("button:not([disabled])")),n=t[0],s=t[t.length-1];if(e.shiftKey&&document.activeElement===n){e.preventDefault();s.focus()
}else if(!e.shiftKey&&document.activeElement===s){e.preventDefault();n.focus()}}if(e.key==="Escape"&&N("#hyp-actions").open){e.preventDefault();zs();return}if(e.key==="Tab"&&N("#day-actions").open){
const t=Array.from(N("#day-actions").querySelectorAll("button:not([disabled])")),n=t[0],s=t[t.length-1];if(e.shiftKey&&document.activeElement===n){e.preventDefault();s.focus()
}else if(!e.shiftKey&&document.activeElement===s){e.preventDefault();n.focus()}}if((e.ctrlKey||e.metaKey)&&e.key==="Enter"&&!e.isComposing&&he&&he.type==="capture"){e.preventDefault();A.saveCap()}
if(e.key==="Escape"&&N("#day-actions").open){e.preventDefault();Bs();return}if(e.key==="Escape"&&Ds()&&ye.moreDay){e.preventDefault();Rs();return}if(e.key==="Escape"&&ye.cal){ye.cal=false;La()
;N("#day-label").focus({preventScroll:true})}});document.addEventListener("focusin",e=>{if(e.target.matches("#view input,#view textarea"))requestAnimationFrame(()=>{bp()
;if(aa())oa();else if(e.target.id==="f-fact")Ya()})});let wp=window.innerHeight;function bp(){const e=document.activeElement,t=e&&/^(INPUT|TEXTAREA)$/.test(e.tagName),n=window.visualViewport
;if(!t)wp=window.innerHeight;const s=!!t&&(wp-window.innerHeight>150||n&&window.innerHeight-n.height>150);document.body.classList.toggle("keyboard-open",s)
;const a=s&&n&&Math.abs(n.scale-1)<.05?Math.max(0,innerHeight-n.height-n.offsetTop):0;document.documentElement.style.setProperty("--writing-pan",(s&&n?n.offsetTop:0)+"px")
;document.documentElement.style.setProperty("--writing-inset",a+"px");document.documentElement.style.setProperty("--writing-vh",(n?n.height:innerHeight)+"px");if(fe==="chat")lu()
;if(s&&aa())requestAnimationFrame(oa);if(s&&he&&he.type==="capture")requestAnimationFrame(Ya)}if(window.visualViewport){window.visualViewport.addEventListener("resize",bp)
;window.visualViewport.addEventListener("scroll",bp)}window.addEventListener("resize",bp);document.addEventListener("focusout",()=>setTimeout(bp,0))
;if(location.hash==="#review"&&(matchMedia("(display-mode: standalone)").matches||navigator.standalone)&&performance.getEntriesByType("navigation")[0]?.type==="navigate"&&!document.referrer)history.replaceState(null,"","#home")
;const kp=!Cl&&Nu(location.hash)?location.hash:null;const xp=history.state?.claudeFrom;const Sp=typeof xp==="string"&&xp.startsWith("#")&&!Nu(xp)?xp:"#review";if(kp)history.replaceState(null,"",Sp)
;fe=pp(location.hash);if(fe==="tl"){const e=new URLSearchParams(location.hash.split("?")[1]).get("date");me=te(e)?e:H(new Date)}if(fe==="ai"){
const e=new URLSearchParams(location.hash.split("?")[1]||"").get("day");ai.date=te(e)?e:me;me=ai.date}const Ip=Yn();if(Ip.day){ye.moreDay=Ip.day;ye.moreMonth=Ip.day.slice(0,7)}Lt().catch(e=>{
console.error("journal startup",e.name);const t=N("#view");t.textContent="暂时无法打开记录。原有数据已保留，请关闭其他页面后重试。"})})();
