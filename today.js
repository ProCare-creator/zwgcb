function checklistModel(e,t=()=>""){const n=e=>e.normalize("NFKC").replace(/\s+/g,"").toLowerCase();const i=["thing","before","leave"];const s=e=>typeof e==="string"&&!!n(e)
;const a=e=>Array.isArray(e)&&e.every(s);const o=e=>new Set(e).size===e.length;const r=(e,t)=>e.id&&t.id?e.id===t.id:n(e.name)===n(t.name);const c=e=>JSON.parse(JSON.stringify(e))
;const d=(e,t)=>e.find(e=>e.id===t);const l=(e,t=e.scene)=>d(e.places,t);const p=(e,t)=>t==="fixed"?e.fixed:t==="extra"?e.extra:l(e,t)?.items;const f=e=>[e.fixed,...e.places.map(e=>e.items),e.extra]
;const u=(e,t)=>d(e.catalog,t);const m=e=>e.filter(e=>!e.off);const g=(e,t)=>e.includes(t)?e.filter(e=>e!==t):[...e,t];const h=({id:e,name:t,sources:n,quantity:i})=>({id:e,name:t,...i?{quantity:i}:{},
...n?.length?{sources:c(n)}:{}});const k=(e,t)=>t+ ++e.seq;const v=()=>{throw Error("这份清单格式异常，原记录已保留。")};function y(e){const t=new Map(e.catalog.map(e=>[e.id,e])),n=new Set
;const i=[e.fixed,l(e).items,e.extra];const s=i.flat();for(const a of[...m(s),...s.filter(e=>e.off),...f(e).filter(e=>!i.includes(e)).flat()]){const i=t.get(a.id);if(i.kind==="thing")continue
;if(n.has(a.id)){a.id=k(e,"i");e.catalog.push({...c(i),id:a.id})}else n.add(a.id)}return e}function b(e){const t=new Set(f(e).flat().map(e=>e.id));for(const n of e.requirements||[])t.add(n.id)
;for(const n of e.trip?.bag||[])t.add(n.id);for(const n of e.trip?.decisions||[])if(n.mode==="pickup")t.add(n.id);e.catalog=e.catalog.filter(e=>t.has(e.id))}function w(e){
const t=e=>Array.isArray(e)&&e.every(e=>e&&s(e.id))&&o(e.map(e=>e.id));const n=e=>t(e)&&e.every(e=>s(e.name));if(!n(e.catalog))v();const r=new Map(e.catalog.map(e=>[e.id,e]));const c=e.trip
;if(e.schema!==2||!Number.isSafeInteger(e.seq)||e.seq<0||!n(e.places)||!m(e.places).length||!l(e)||l(e).off||!e.catalog.every(e=>i.includes(e.kind))||!f(e).every(e=>t(e)&&e.every(e=>r.has(e.id)))||!a(e.checked)||!a(e.skipped)||e.packing!==undefined&&(c||e.packing?.scene!==e.scene||!n(e.packing.actions)||!e.packing.actions.every(e=>Number.isSafeInteger(e.index)&&e.index>=0))||e.requirements!==undefined&&(!Array.isArray(e.requirements)||!e.requirements.every(e=>e&&s(e.taskId)&&s(e.day)&&r.get(e.id)?.kind==="thing"&&typeof e.placeId==="string")||!o(e.requirements.map(U)))||c!==null&&(!c||!Number.isSafeInteger(c.stop)||c.stop<1||!s(c.name)||!n(c.bag)||!n(c.actions)||!n(c.needs)||!c.bag.every(e=>!e.status||["given","returned"].includes(e.status))||!o([...c.bag,...c.actions].map(e=>e.id))))v()
;const d=e=>n(e)&&e.every(e=>s(e.scene));const p=e.outing
;if(p!==undefined&&(c||p?.version!==19||!s(p.day)||!d(p.route)||!p.route.length||p.route[0].scene!==e.scene||p.away!==undefined&&!a(p.away)||!t(p.decisions)||!p.decisions.every(e=>["take","pickup","later","omit"].includes(e.mode)&&a(e.keys)&&s(e.scene))))v()
;if(c?.version===19&&(!d(c.route)||!d(c.remaining)||!n(c.departure)||!Array.isArray(c.events)||!Array.isArray(c.stops)||!Array.isArray(c.decisions)))v();return e}function x(e=[]){const t=new Map
;for(const n of e){if(!s(n?.type)||!s(n?.id))throw Error("来源编号无效。");const{type:e,id:i}=n;t.set(JSON.stringify([e,i]),{type:e,id:i})}return[...t.values()]}const q=(e,t)=>e===t||e==="fixed"||t==="fixed"
;const I=e=>n(e||"").replace(/[。.]+$/u,"");function E(e){const t=new Map(e.catalog.map(e=>[e.id,e])),n=[];for(const i of[{id:"fixed",items:e.fixed},...e.places]){const e={before:0,leave:0}
;for(const s of i.items){const a=t.get(s.id);if(a.kind==="thing")continue;n.push({id:a.id,scope:i.id,kind:a.kind,name:a.name,index:e[a.kind]++,sceneOff:!!i.off,off:!!s.off,sources:x(a.refs),
origin:a.origin||"template",template:!a.origin,createdAt:a.createdAt||0,updatedAt:a.updatedAt||0,keptAt:a.keptAt||0,history:a.history||[]})}}return n}function j(e,{id:t,kind:n,name:i,scope:s}){
if(!I(i))throw Error("请写下一个具体动作。");if(s==="extra"){if(e.extra.some(s=>s.id!==t&&u(e,s.id).kind===n&&I(u(e,s.id).name)===I(i)))throw Error("临时清单里已经有这个动作。");return}
const a=E(e).find(e=>e.id!==t&&e.kind===n&&q(e.scope,s)&&I(e.name)===I(i));if(a)throw Error((a.scope==="fixed"?"所有出行":l(e,a.scope).name)+"已包含相同动作"+(a.off?"（已停用）":"")+"。可以在「设计」中编辑或恢复。")}
function M(e,t){const n=I(t.name),i=x(t.sources),s=[];const a=e=>{const t=new Set;for(const n of e.split(/检查|确认|看一眼|一眼|回头|一下|看看|带上|拿走|拿上|记得|核对|[\s\p{P}]+/u)){
for(let e=1;e<n.length;e++)t.add(n.slice(e-1,e+1))}return t};const o=a(n);for(const r of E(e)){if(r.id===t.id||r.kind!==t.kind||!q(r.scope,t.scope))continue;const e=I(r.name);const c=!!n&&e===n
;const d=!!n&&!c&&r.history.some(e=>I(e.name)===n);const l=i.some(e=>r.sources.some(t=>e.type===t.type&&e.id===t.id));let p=0;for(const t of a(e))if(o.has(t))p++;if(c||d||l||p)s.push({...r,exact:c,
previous:d,sameSource:l,common:p})}return s.sort((e,t)=>t.exact-e.exact||t.previous-e.previous||t.sameSource-e.sameSource||t.common-e.common)}function O(e,t,n,i=Date.now()){const s=u(e,t.id)
;s.updatedAt=i;if(n==="create")s.createdAt=i;if(n==="keep")s.keptAt=i;const{scope:a,name:o,kind:r,index:c,off:d}=t;(s.history??=[]).push({op:n,at:i,scope:a,name:o,kind:r,index:c,off:d})}
function C(e,t){const n=new Map(E(e).map(e=>[e.id,e])),i=Date.now();for(const e of E(t)){const s=n.get(e.id)
;if(!s)O(t,e,"create",i);else if(s.name!==e.name||s.kind!==e.kind||s.scope!==e.scope||s.index!==e.index||s.off!==e.off){if(!s.history.length)O(t,s,"original",0)
;O(t,e,s.off!==e.off?e.off?"pause":"resume":"save",i)}}}function D(e,{type:t,id:n}){let i;for(const s of E(e)){const a=s.sources.filter(e=>e.type!==t||e.id!==n);if(a.length===s.sources.length)continue
;i??=c(e);u(i,s.id).refs=a;O(i,s,"unlink")}return i||e}function N(e,t,n,i=false){const{scope:s,kind:a}=n,o=(n.name||"").trim();if(!["before","leave"].includes(a))throw Error("请选择出门前或离开时。")
;if(!s||s!=="fixed"&&!l(e,s))throw Error("请选择适用场景。");if(!i){if(l(e,s)?.off&&t?.scope!==s)throw Error("请先恢复这个场景。");j(e,{id:t?.id,scope:s,kind:a,name:o})}const r=p(e,s);const c=t?u(e,t.id):{id:k(e,"i"),
origin:n.sources?.length?"source":"manual"};const f=t?.scope===s&&t.kind===a;const m=Number.isInteger(n.index)?Math.max(0,n.index):f?t.index:Infinity;if(!t)e.catalog.push(c);if(!f||m!==t.index){
let n={id:c.id};if(t){const i=p(e,t.scope);n=i.splice(i.findIndex(e=>e.id===c.id),1)[0]}const i=new Set(e.catalog.filter(e=>e.kind===a).map(e=>e.id));const s=r.filter(e=>i.has(e.id))
;const o=s[m]?r.indexOf(s[m]):s.length?r.indexOf(s.at(-1))+1:r.length;r.splice(o,0,n)}if(i)delete d(r,c.id).off;Object.assign(c,{kind:a,name:o});return c}function L(e,t,n={}){
const i=n.id&&d(E(e),n.id);if(!i&&(n.id||t!=="save"))throw Error("这条设计已不存在，请刷新后重试。");const s=c(e);if(!e.trip&&!e.packing&&(e.checked.length||e.skipped.length))s.packing=ae(e);let a=i&&u(s,i.id)
;if(t==="remove"){H(s,i.scope,i.id,"remove");return w(ue(s))}if(t==="save"){a=N(s,i,n)}else if(t==="pause"||t==="resume"){if(t==="resume")j(s,i);d(p(s,i.scope),i.id).off=t==="pause"
}else if(!["link","keep"].includes(t))throw Error("未知的设计操作。");const o=x([...i?.sources||[],...["save","resume","link"].includes(t)?n.sources||[]:[]]);const r=o.length!==(i?.sources.length||0)
;if(r)a.refs=o;const l=d(E(s),a.id);const f=!i||["scope","kind","name","index","off"].some(e=>l[e]!==i[e]);if(!f&&!r&&t!=="keep")return e;if(i&&!i.history.length)O(s,i,"original",0)
;O(s,l,!i?"create":!f&&r?"link":t);return w(ue(s))}function T(e,t,n){if(!t.scope||!["before","leave"].includes(t.kind)||t.scope!=="fixed"&&!l(e,t.scope))return[]
;const i=t.scope==="fixed"?l(e,n)?.id||e.scene:t.scope;const s=c(e),a=t.id&&d(E(s),t.id);const o=N(s,a,t,true);const r=G(s,i,false,o.id)
;const p=t.kind==="leave"?r.filter(e=>e.kind==="thing").concat(r.filter(e=>e.kind==="leave")):r.filter(e=>e.kind!=="leave");return p.map(({id:e,name:t,kind:n})=>({id:e,name:t,kind:n,draft:e===o.id}))}
function B(e,t,n,s="thing"){n=n.trim();if(!n||!i.includes(s))throw Error("请写下物品或动作。");const a=p(e,t);if(s!=="thing")j(e,{scope:t,kind:s,name:n});const o=s==="thing"&&V(e,n)
;if(o&&d(a,o.id))throw Error("这一组已经有了，请检查是否已停用。");const r=o||{id:k(e,"i"),name:n,kind:s};if(!o)e.catalog.push(r);a.push({id:r.id});return r}function P(e,t,i){i=i.trim();const s=u(e,t)
;if(!i)throw Error("名称不能为空。");if(s.kind!=="thing")j(e,{scope:d(E(e),t)?.scope||"extra",kind:s.kind,id:t,name:i
});else if(e.catalog.some(e=>e.kind===s.kind&&e.id!==t&&n(e.name)===n(i)))throw Error("这个名称已经存在。可删除本项，再添加已有名称。");s.name=i}function R(e,t,i,s,a){if(!i)return B(e,t,s,a)
;const o=u(e,i),r=p(e,t),c=r.findIndex(e=>e.id===i);if(o.kind!=="thing"&&a!==o.kind&&t!=="extra"){if(!["before","leave"].includes(a))throw Error("检查动作不会放进背包。请单独添加随身物品。");j(e,{scope:t,id:i,kind:a,
name:s});o.kind=a;o.name=s.trim();return o}const l=t==="extra"&&(f(e).some(e=>e!==r&&d(e,i))||(e.requirements||[]).some(e=>e.id===i)||(e.trip?.bag||[]).some(e=>e.id===i));if(o.kind===a){
if(o.name===s.trim())return;if(!l)return P(e,i,s);if(n(o.name)===n(s))return}B(e,t,s,a);const m=r.pop();r[c]={...r[c],id:m.id};b(e)}function J(e,t,i){i=i.trim();if(!i)throw Error("请填写场景名。")
;if(e.places.some(e=>e.id!==t&&n(e.name)===n(i)))throw Error("这个场景名已经用了。");if(t){l(e,t).name=i;return t}const s={id:k(e,"p"),name:i,items:[]};e.places.push(s);return s.id}function H(e,t,n,i){
const s=t==="places"?e.places:p(e,t);const a=s.findIndex(e=>e.id===n);if(a<0)return;const o=s[a];if(i==="up"||i==="down"){const e=a+(i==="up"?-1:1);if(s[e])[s[e],s[a]]=[s[a],s[e]];return}
if(i!=="remove"&&i!=="pause")return;if(t==="places"&&!o.off&&m(s).length===1)throw Error("请至少保留一个可用场景。");if(t==="places"&&n===e.scene&&e.trip)throw Error("本次出行结束后再停用或删除当前场景。")
;if(i==="pause")o.off=!o.off;else s.splice(a,1);if(t==="places"&&n===e.scene)e.scene=m(s)[0].id;b(e)}const _=[["摸到钥匙和校园卡","钥匙","校园卡","钥匙和校园卡"],["电脑装进包里","电脑","笔记本电脑"],["充电器和线都带上","充电器","充电线","充电器和线"]]
;function V(e,t,i){const s=n(t),a=_.find(e=>e.includes(s));const o=t=>i?i.names.get(t):e.catalog.find(e=>e.kind==="thing"&&n(e.name)===t);return o(s)||a&&(o(a[0])||a===_[1]&&a.map(o).find(Boolean))}
function z(e,t){const n=t.items;if(!Array.isArray(n))return n||"";return n.map(t=>{if(typeof t==="string")return t;const n=u(e,t.id);const i=n&&(!t.name||V(e,t.name)?.id!==t.id)?n.name:t.name
;return t.quantity?i+"×"+t.quantity:i}).filter(Boolean).join("、")}function U(e){return JSON.stringify([e.taskId,e.day,e.placeId,e.id])}function F(e,t,i){
const s=Array.isArray(t)?t:(t||"").split(/[、，,;；\r\n]+/);const a=new Map;for(const t of s){let s=t?.id&&i.ids.get(t.id);let o=(typeof t==="string"?t:t?.name||s?.name||"").trim()
;const r=typeof t==="string"?o.match(/^(.+)×([1-9]\d{0,4})$/):null;const c=r?Number(r[2]):t?.quantity;if(r)o=r[1].trim();if(!o)continue;if(o.length>80)throw Error("每件物品最多 80 个字，多件物品请用顿号分开。")
;if(!s)s=V(e,o,i);if(!s){s={id:k(e,"i"),name:o,kind:"thing"};e.catalog.push(s);i.ids.set(s.id,s);i.names.set(n(o),s)}if(s.kind!=="thing")throw Error("请检查计划中的随身物品。");if(V(e,o,i)?.id!==s.id)o=s.name
;if(c)a.set(s.id,{id:s.id,name:o,quantity:(a.get(s.id)?.quantity||0)+c});else if(!a.has(s.id))a.set(s.id,{id:s.id,name:o})}return[...a.values()]}function K(e,t){const i=c(e)
;const s=new Set((e.requirements||[]).filter(e=>e.used).map(U));const a={ids:new Map,names:new Map};for(const e of i.catalog){a.ids.set(e.id,e);if(e.kind==="thing")a.names.set(n(e.name),e)}
i.requirements=[];for(const e of t){e.items=F(i,e.items,a);for(const{id:t,quantity:n}of e.items){const a={id:t,taskId:e.id,day:e.day,placeId:e.placeId||"",title:e.title};if(n)a.quantity=n
;if(e.places?.length>1)a.alternatives=[...e.places];if(e.done||e.cancelled||e.held||e.forward||e.uncertain)a.inactive=true;if(s.has(U(a)))a.used=true;i.requirements.push(a)}}b(i);return w(ue(i))}
function $(e,t=e.scene,n=true){return new Set([...m(e.fixed),...m(l(e,t).items),...n?m(e.extra):[]].map(e=>e.id))}function W(e,n=e.scene){const i=t(),s=new Map;for(const t of e.requirements||[]){
if(t.inactive||t.used||t.day!==i||t.placeId&&t.placeId!==n&&!t.alternatives?.includes(n))continue;if(!s.has(t.id))s.set(t.id,[]);s.get(t.id).push(t)}return s}function G(e,t=e.scene,n=true,i){
const s=$(e,t,false),a=W(e,t);for(const e of a.keys())s.add(e);if(n)for(const t of m(e.extra))s.add(t.id);const o=new Map(e.catalog.map(e=>[e.id,e]));const r=new Set,c=e=>e.kind+":"+I(e.name)
;if(i)r.add(c(o.get(i)));return[...s].map(e=>a.has(e)?{...o.get(e),sources:a.get(e)}:o.get(e)).filter(e=>{if(e.kind==="thing"||e.id===i)return true;const t=c(e);if(r.has(t))return false;r.add(t)
;return true})}const Q=(e,t)=>e.places.some(e=>e.id===t&&!e.off);const X=e=>e.trip?[{id:e.trip.stopId||"current",scene:e.scene,name:e.trip.name},...e.trip.remaining||[]]:e.outing?.route||[{id:"",
scene:e.scene,name:l(e).name}];const Y=e=>(e.requirements||[]).filter(n=>n.day===t()&&!n.inactive&&!n.used&&(!n.placeId||Q(e,n.placeId)||n.alternatives?.some(t=>Q(e,t))))
;const Z=(e,t)=>d(e.outing?.decisions||[],t);const ee=(e,t)=>["later","pickup","omit"].includes(Z(e,t)?.mode);function te(e){const t=new Map,n=new Set,i=Y(e);const s=(n,i="",s)=>{
if(!t.has(n))t.set(n,{...u(e,n),owners:[],sources:[]});const a=t.get(n);if(i&&!a.owners.includes(i))a.owners.push(i);if(s)a.sources.push(s)};const a=(e,t)=>{s(e,t);n.add(e)};const o=t=>{
for(const{id:n}of m(p(e,t)))if(u(e,n).kind==="thing")a(n,t)};const r=t=>t.alternatives?X(e).find(e=>t.alternatives.includes(e.scene))?.scene||t.alternatives.find(t=>Q(e,t)):t.placeId
;for(const e of i)s(e.id,r(e)||"any",e);o("fixed");for(const t of new Set(X(e).map(e=>e.scene))){o(t);for(const e of i)if(!e.placeId||r(e)===t)n.add(e.id)}
for(const i of e.outing?.decisions||[])if(i.mode==="take"&&t.has(i.id))n.add(i.id);o("extra");for(const n of t.values()){
const t=n.sources.filter(t=>t.quantity&&(!t.placeId||X(e).some(e=>e.scene===r(t))));if(t.length)n.quantity=t.reduce((e,t)=>e+t.quantity,0)}
const c=new Set((e.outing?.away||[]).filter(t=>!X(e).some(e=>e.scene===t)));const d=[...n].filter(t=>!ee(e,t)).map(e=>t.get(e))
;const l=[...t.values()].filter(t=>!n.has(t.id)&&!ee(e,t.id)&&t.owners.some(e=>!c.has(e)));const f=[...t.values()].filter(t=>ee(e,t.id));return{selected:d,ahead:l,deferred:f,all:t}}function ne(e,n){
if(!Array.isArray(n)||!n.length||n.some(t=>!Q(e,t.scene)))throw Error("请保留一个可用的目的地。");const i=X(e);const s=n.map(t=>({id:t.id&&i.some(e=>e.id===t.id&&e.scene===t.scene)?t.id:k(e,"via"),scene:t.scene,
name:l(e,t.scene).name}));if(!o(s.map(e=>e.id)))v();if(e.trip){if(s[0].scene!==e.scene)throw Error("请先核对当前站。");e.trip.remaining=s.slice(1);delete e.trip.diverted}else{e.scene=s[0].scene;e.outing={
version:19,day:t(),route:s,decisions:e.outing?.decisions||[],away:(e.outing?.away||[]).filter(e=>!s.some(t=>t.scene===e))}}}function ie(e){if(!e.outing)return;if(e.outing.day!==t()){delete e.outing
;return}const n=e.outing;if(n.route[0].scene!==e.scene)n.route[0]={id:k(e,"via"),scene:e.scene};n.route=n.route.filter(t=>Q(e,t.scene)).map(t=>({...t,name:l(e,t.scene).name}))
;if(n.away)n.away=n.away.filter(t=>Q(e,t)&&!n.route.some(e=>e.scene===t));const i=new Set(Y(e).map(U));const s=new Set(n.route.flatMap(t=>[...$(e,t.scene)]));n.decisions=n.decisions.flatMap(t=>{
const n=u(e,t.id);if(n?.kind!=="thing"||!Q(e,t.scene))return[];const a=t.keys.filter(e=>i.has(e));if(t.keys.length?!a.length:!s.has(t.id))return[];return[{...t,name:n.name,keys:a}]})}
const se=e=>e.trip.bag.filter(e=>!e.status);function ae(e){const n=[];G(e).filter(e=>e.kind!=="leave").forEach((e,t)=>{if(e.kind==="before")n.push({id:e.id,name:e.name,index:t,...e.origin?{
origin:e.origin}:{}})});return{scene:e.scene,name:l(e).name,day:e.packDay||t(),actions:n}}function oe(e,t){const n=e=>JSON.stringify(e.extra.map(t=>[t.id,t.off,u(e,t.id).kind,u(e,t.id).name]))
;if(n(e)===n(t))return;const i=new Set(e.extra.map(e=>e.id));const s=t.packing.actions.filter(e=>!i.has(e.id));const a=new Set(s.map(e=>I(e.name)))
;let o=G(t).filter(e=>e.kind==="thing").length+s.length;for(const e of m(t.extra)){const n=u(t,e.id);if(n.kind==="before"&&!a.has(I(n.name)))s.push({id:n.id,name:n.name,index:o++})}t.packing.actions=s
}function re(e){if(e.trip)return[...se(e),...e.trip.actions];const t=te(e).selected;if(!e.packing){G(e).filter(e=>e.kind!=="leave").forEach((e,n)=>{if(e.kind==="before")t.splice(n,0,e)});return t}
for(const{id:n,name:i,index:s}of e.packing.actions)t.splice(s,0,{id:n,name:i,kind:"before"});return t}const ce=e=>re(e).filter(t=>!e.checked.includes(t.id)&&!e.skipped.includes(t.id))
;const de=e=>e.trip.needs.filter(t=>!se(e).some(e=>r(e,t))&&!e.trip.events?.some(e=>e.id===t.id&&["give","return"].includes(e.op)));function le(e,t){if(!e.trip||!Q(e,t))return[];const n={...e,scene:t,
trip:fe(e,t)};return de(ue(n))}function pe(e){const n=e.trip;return{id:n.stopId||(n.id||"legacy")+"/"+n.stop,arrived:["arrived","leave"].includes(n.phase),events:c(n.events||[]),...n.routeId?{
routeId:n.routeId}:{},scene:e.scene,name:n.name,day:n.stationDay||t(),stop:n.stop,bag:c(n.bag),actions:c(n.actions),checked:[...e.checked],sources:c(n.sources||[])}}function fe(e,n,i=false){
const s=!e.trip;const a=G(e,n,s);const o=s?re(e).filter(t=>t.kind==="thing"&&!e.skipped.includes(t.id)).map(h):i?c(e.trip.bag):e.trip.bag.map(e=>e.status?{...h(e),status:e.status}:h(e))
;const d=$(e,n,s);const p={name:l(e,n).name,stop:s?1:e.trip.stop+(i?0:1),bag:o,actions:a.filter(e=>e.kind==="leave").map(e=>({...h(e),...e.origin?{origin:e.origin}:{}})),
needs:s?[]:a.filter(e=>d.has(e.id)&&e.kind==="thing"&&!o.some(t=>!t.status&&r(e,t))).map(({id:e,name:t})=>({id:e,name:t}))}
;if(a.some(e=>e.kind==="leave"&&(e.origin||e.history?.length||e.refs?.length)))p.deferred=true;if(t()){p.day=e.trip?.day||t();if(s){const t=X(e).map((e,t)=>({...e,id:e.id||"first"}));Object.assign(p,{
version:19,departure:c(o),departedAt:Date.now(),route:t,remaining:t.slice(1),routeId:t[0].id,decisions:c(e.outing?.decisions||[]),events:[]})}else{
for(const t of["version","departure","departedAt","route","remaining","decisions","handled"])if(e.trip[t]!==undefined)p[t]=c(e.trip[t]);p.events=i?c(e.trip.events||[]):[];if(!i&&p.remaining){
const e=p.remaining.findIndex(e=>e.scene===n);if(e>=0)p.routeId=p.remaining.splice(e,1)[0].id}if(i){p.stopId=e.trip.stopId;const t=e.trip.diverted||{routeId:e.trip.routeId||"",scene:e.scene,
remaining:c(e.trip.remaining||[])};p.remaining=c(t.remaining);if(t.scene===n){if(t.routeId)p.routeId=t.routeId}else{p.diverted=c(t);const e=p.remaining.findIndex(e=>e.scene===n)
;if(e>=0)p.routeId=p.remaining.splice(e,1)[0].id}}}p.ignored=[];p.pickups=[];for(const e of p.decisions||[]){if(e.mode==="omit"||e.mode==="later")p.ignored.push(e.id)
;if(e.mode==="pickup"&&e.scene===n)p.pickups.push(e.id);if(e.mode==="pickup"&&e.scene!==n&&(s||p.remaining.some(t=>t.scene===e.scene)))p.ignored.push(e.id)}
if(!s)p.needs=p.needs.filter(e=>!p.ignored.includes(e.id));for(const e of p.decisions||[])if(e.mode==="pickup"&&e.scene===n&&!p.needs.some(t=>t.id===e.id)&&!p.bag.some(t=>t.id===e.id))p.needs.push({
id:e.id,name:e.name});p.stationDay=t();if(s){const t=c(e.packing||ae(e));t.checked=t.actions.filter(t=>e.checked.includes(t.id)).map(e=>e.id);p.before=t}else if(e.trip.before)p.before=c(e.trip.before)
;p.stops=c(e.trip?.stops||[]);if(!s&&!i)p.stops.push(pe(e));if(!s&&e.trip.id)p.id=e.trip.id;p.waived=s?a.filter(t=>e.skipped.includes(t.id)).flatMap(e=>(e.sources||[]).map(U)):[...e.trip.waived||[]]
;if(i)p.phase="transit"}return p}function ue(e){const n=e.trip;if(!n)ie(e);if(n){if(n.remaining)n.remaining=n.remaining.filter(t=>Q(e,t.scene)).map(t=>({...t,name:l(e,t.scene).name}))
;n.needs=n.needs.filter(e=>!e.fromPlan);const t=new Set([...n.handled||[],...n.waived||[],...(n.sources||[]).map(U)]);for(const t of n.pickups||[]){const i=u(e,t)
;if(i&&!n.ignored?.includes(t)&&!se(e).some(e=>r(i,e))&&!n.needs.some(e=>r(i,e))&&!n.bag.some(e=>e.status&&r(e,i))&&($(e,e.scene,false).has(t)||W(e).has(t)))n.needs.push({id:t,name:i.name,
fromPlan:true})}for(const[i,s]of W(e)){const a=u(e,i);const o=s.filter(e=>!t.has(U(e)));if(!o.length||n.ignored?.includes(i))continue;if(se(e).some(e=>r(e,a))){(n.sources??=[]).push(...c(o))
}else if(!n.needs.some(e=>r(e,a))){n.needs.push({id:i,name:a.name,sources:c(o),fromPlan:true})}}}else if(e.packDay&&e.packDay!==t()){const t=$(e);for(const n of e.packing?.actions||[])t.add(n.id)
;e.checked=e.checked.filter(e=>t.has(e));e.skipped=e.skipped.filter(e=>t.has(e))}if(!n&&e.amounts){const t=te(e).all;for(const[n,i]of Object.entries(e.amounts)){
if(!t.get(n)?.quantity)delete e.amounts[n];else if(t.get(n).quantity>i)e.checked=e.checked.filter(e=>e!==n)}if(!Object.keys(e.amounts).length)delete e.amounts}const i=new Set(re(e).map(e=>e.id))
;e.checked=e.checked.filter(e=>i.has(e));e.skipped=e.skipped.filter(e=>i.has(e));if(!n&&!e.packing&&t()&&(e.checked.length||e.skipped.length)){const t=ae(e);if(t.actions.length)e.packing=t}return e}
function me(e,n){const i=n.trip;const s=[...c(i.stops||[]),pe(n)];const a=new Set(i.handled||[]);for(const t of e.requirements||[])if(a.has(U(t)))t.used=true;e.completedTrip={id:i.id||k(e,"out"),
day:i.day||t(),endedDay:t(),stops:s,bag:c(i.bag)};if(i.before)e.completedTrip.before=c(i.before)
;for(const t of["version","departure","departedAt","route","handled"])if(i[t]!==undefined)e.completedTrip[t]=c(i[t])}function ge(e){const t={schema:2,seq:0,scene:"",catalog:[],fixed:[],places:[],
extra:[],checked:[],skipped:[],trip:null};const i="摸到钥匙和校园卡",s="电脑装进包里",a="充电器和线都带上";const o="电脑和充电器";const r=[{name:"图书馆",items:[i,s,a],action:"看一眼插座和桌面"},{name:"实验室",items:[i,s,a,"实验记录本"],
action:"检查工位和插座"},{name:"教室",items:[i,"课本和笔记本","笔袋"],action:"回头看椅背和桌面"}];const c=e=>e.name==="实验室"&&e.items.length===3&&e.items[0]===i&&e.items[1]===o&&e.items[2]==="实验记录本";const d=e?e.places.map(e=>{
if(c(e))return r[1];const t=r.find(t=>e.name===t.name&&e.items.length===t.items.length&&e.items.every((e,n)=>e===t.items[n]));return t||{name:e.name,items:e.items}}):r
;const l=d.every(e=>e.items.includes(i));if(l)B(t,"fixed",i);for(const e of d){const s=J(t,null,e.name);const a=new Set;for(const o of e.items){if(l&&o===i||a.has(n(o)))continue;a.add(n(o));B(t,s,o)}
if(e.action)B(t,s,e.action,"leave")}t.scene=t.places[e?.scene??0].id;if(e){if(e._t!==undefined)t._t=e._t;for(const i of e.extra)if(!t.extra.some(e=>n(u(t,e.id).name)===n(i)))B(t,"extra",i)
;const i=i=>{const r=c(e.places[e.scene])&&i.includes(o)?[...i,s,a]:i;return re(t).filter(e=>r.some(t=>n(t)===n(e.name))).map(e=>e.id)};t.skipped=i(e.skipped)
;t.checked=i(e.checked).filter(e=>!t.skipped.includes(e));if(e.leaving){t.trip={...fe(t,t.scene),actions:[]}
;for(const e of["version","departure","departedAt","route","remaining","routeId","events","decisions","pickups","ignored"])delete t.trip[e];t.skipped=[];t.extra=[];b(t)}}return t}function he(){
const t=e();if(t===undefined)return ge();if(!t||typeof t!=="object")v();if("schema"in t)return w(ue(y(c(w(t)))))
;if(!Array.isArray(t.places)||!Number.isInteger(t.scene)||!t.places[t.scene]||!t.places.every(e=>e&&s(e.name)&&a(e.items)&&e.items.length)||!a(t.extra)||!a(t.checked)||!a(t.skipped)||typeof t.leaving!=="boolean")v()
;return w(ge(t))}function ke(e,i,s){const a=e.trip;const o=c(e);if(i==="route"){ne(o,s)}else if(i==="away"||i==="reconsider"){if(a||!Q(e,s)||X(e).some(e=>e.scene===s))return e;if(!o.outing)ne(o,X(e))
;const t=new Set(o.outing.away||[]);if(i==="away")t.add(s);else t.delete(s);o.outing.away=[...t]}else if(i==="decision"){if(a)return e;const{id:t,mode:n,scene:i}=s;const r=te(e).all.get(t)
;if(!r||!["take","pickup","later","omit"].includes(n)||!Q(e,i))return e;if(!o.outing)ne(o,X(e));const c=o.outing.decisions.filter(e=>e.id!==t);c.push({id:t,mode:n,scene:i,name:r.name,
keys:r.sources.map(U)});o.outing.decisions=c;o.skipped=e.skipped.filter(e=>e!==t)}else if(i==="needMode"){if(!a||!d(de(e),s.id))return e;ve(o.trip,s.id,s.mode)}else if(i==="reveal"){
if(!a?.deferred||a.phase!=="transit"||a.showLeave||a.stop!==s)return e;o.trip.showLeave=true}else if(i==="check"||i==="skip"){const n=d(re(e),s);if(!n||i==="skip"&&(a||n.kind!=="thing"))return e
;o.checked=i==="check"?g(e.checked,s):e.checked.filter(e=>e!==s);o.skipped=i==="skip"?g(e.skipped,s):e.skipped.filter(e=>e!==s);if(!a&&n.quantity){
if(o.checked.includes(s))(o.amounts??={})[s]=n.quantity;else if(o.amounts)delete o.amounts[s]}if(!a&&t())o.packDay=t();if(!a&&!o.checked.length&&!o.skipped.length)delete o.packing
}else if(i==="place"){if(a||!l(e,s)||l(e,s).off||s===e.scene)return e;o.scene=s;if(o.outing)o.outing.route[0]={id:k(o,"via"),scene:s,name:l(e,s).name}}else if(i==="edit"){
const{places:t,seq:n,catalog:i,fixed:r,extra:l,scene:p}=c(s);if(a&&p!==e.scene)throw Error("本次出行仍在进行，请先核对本站。");Object.assign(o,{places:t,seq:n,catalog:i,fixed:r,extra:l,scene:p});C(e,o)
;if(o.packing)oe(e,o);if(!a){const t=t=>e.packing?.actions.some(n=>n.id===t&&!d(e.extra,t))||u(e,t)?.name===u(o,t)?.name;o.checked=o.checked.filter(t);o.skipped=o.skipped.filter(t)}
}else if(i==="add"){const t=s.trim();if(!t)throw Error("写下这次要带的物品。");if(!a){const n=V(o,t);if(n&&$(e).has(n.id))throw Error("这件已经在清单里了。");B(o,"extra",n?.name||t)
;if(n&&o.outing)o.outing.decisions=o.outing.decisions.filter(e=>e.id!==n.id)}else{const i=a.bag.find(e=>n(e.name)===n(t));if(i)throw Error(i.status?"这件已交出或归还，请在下方撤销。":"这件已经在清单里了。")
;const s=a.needs.find(e=>n(e.name)===n(t))||V(e,t);if(s&&d(a.bag,s.id))throw Error("这件已按出发时的名称记录。");const r=s?h(s):{id:k(o,"i"),name:t};o.trip.bag.push({...r,added:true})
;if(!u(o,r.id))o.catalog.push({id:r.id,name:r.name,kind:"thing"})}}else if(i==="acquire"){const t=a&&(d(de(e),s)||a.bag.find(e=>e.id===s&&e.status));if(!t)return e;const n=a.bag.find(e=>r(e,t));if(n){
const e=d(o.trip.bag,n.id);delete e.status;delete e.wasChecked}else o.trip.bag.push({...h(t),added:true})}else if(i==="give"||i==="return"||i==="restore"||i==="undoAdd"){const t=a&&d(o.trip.bag,s)
;if(!t)return e;if(i==="restore"){if(!t.status)return e;delete t.status;if(t.wasChecked)o.checked.push(t.id);delete t.wasChecked}else if(i==="undoAdd"){if(!t.added||t.status)return e
;o.trip.bag=o.trip.bag.filter(e=>e.id!==t.id);if(o.trip.sources)o.trip.sources=o.trip.sources.filter(e=>e.id!==t.id);b(o)}else{if(t.status)return e;t.status=i==="give"?"given":"returned"
;t.wasChecked=e.checked.includes(t.id)}}else if(i==="redirect"){if(a?.phase!=="transit"||!l(e,s)||l(e,s).off||s===e.scene)return e;o.scene=s;o.trip=fe(e,s,true)
;o.checked=o.checked.filter(e=>d(a.bag,e))}else if(["depart","next","finish"].includes(i)){if(ce(e).length||(i==="depart"?!!a:!a))return e;const n=i==="next"&&typeof s==="object"?s.modes:null
;if(i==="next"){s=typeof s==="object"?s.to:s;if(!Q(e,s)||s===e.scene&&a.remaining?.[0]?.scene!==s)return e;o.scene=s}o.trip=i==="finish"?null:fe(e,o.scene);if(o.trip)o.trip.phase="transit"
;if(t()&&o.trip&&!o.trip.id)o.trip.id=k(o,"out");if(o.trip&&t()){o.trip.stopId=o.trip.id+"/"+o.trip.stop;if(!a&&o.trip.routeId==="first"){o.trip.routeId=o.trip.route[0].id=k(o,"via")}
if(n)for(const[e,t]of n)ve(o.trip,e,t)}if(t()&&i==="finish")me(o,e);if(i==="finish"&&s?.prepare&&Q(e,s.prepare))o.scene=s.prepare;delete o.outing;delete o.packing;o.checked=[];o.skipped=[];o.extra=[]
;delete o.amounts;b(o)}else return e;if(a&&t()&&["give","return","restore","undoAdd","add","acquire"].includes(i)){const t=i==="add"?o.trip.bag.at(-1):d(a.bag,s)||d(a.needs,s);const{id:n,name:r}=t
;if(i==="give"||i==="return"){o.trip.needs=o.trip.needs.filter(e=>e.id!==n);o.trip.pickups=(a.pickups||[]).filter(e=>e!==n)}(o.trip.events??=[]).push({op:i,id:n,name:r,transit:a.phase==="transit"})
;if(i==="restore"){const e=a.events?.findLast(e=>e.id===n&&e.key)?.key;if(e)o.trip.handled=(a.handled||[]).filter(t=>t!==e)
}else if(["give","return"].includes(i)&&["arrived","leave"].includes(a.phase)){const t=W(e).get(n)||[];if(t.length===1){const e=U(t[0]);o.trip.events.at(-1).key=e
;o.trip.handled=[...new Set([...a.handled||[],e])]}}}if(!a&&e.packing&&o.scene!==e.scene){const t=new Set(e.packing.actions.map(e=>e.id));o.checked=o.checked.filter(e=>!t.has(e));delete o.packing}
return w(ue(o))}function ve(e,t,n){if(n==="continue"){e.pickups=(e.pickups||[]).filter(e=>e!==t);return}if(!["omit","pickup"].includes(n))return;if(n==="omit"){(e.ignored??=[]).push(t)
;e.needs=e.needs.filter(e=>e.id!==t)}else if(!e.pickups?.includes(t))(e.pickups??=[]).push(t)}return{inventory:te,routeOf:X,decision:Z,shortfall:le,current:he,items:re,pending:ce,missing:de,update:ke,
copy:c,place:l,enabled:m,members:p,item:u,addRow:B,editRow:R,rename:P,changePlace:J,manage:H,groups:f,syncPlans:K,itemText:z,rules:E,design:L,similar:M,preview:T,unlink:D}}
function createChecklist({read:e,readPlanning:t,write:n,dayKey:i,esc:s,toast:a,openJournalDialog:o,jClose:r,md:c,wdOf:d,ymd:l}){const p=e=>document.querySelector(e);const f=checklistModel(e,i)
;const{current:u,items:m,pending:g,missing:h,place:k,enabled:v,update:y}=f
;const b=(e,t="")=>'<svg class="'+t+'" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+e+'"/></svg>'
;const w=b("M4 16 16 4a2.8 2.8 0 0 1 4 4L8 20l-5 1zM14 6l4 4");const x=b("M4 12h16m-6-6 6 6-6 6");const q=b("m5 12 4 4 10-10")
;const I=b("M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 0-6 0 3 3 0 0 0 6 0");const E=(e,t,n="")=>'<button type="button" class="pack-'+e+'" data-pack="'+e+'" '+n+">"+t+"</button>"
;const j=b("M5 12h14M12 5v14");const M=e=>'data-id="'+s(e)+'"';const O=(e,t)=>e.map(e=>'<option value="'+s(e.id)+'"'+(t===e.id?" selected":"")+">"+s(e.name)+(e.off?"（停用）":"")+"</option>").join("")
;const C=e=>v(e.places).filter(t=>t.id!==e.scene||e.trip?.remaining?.[0]?.scene===e.scene);const D=e=>e?.phase==="transit"&&e.deferred&&!e.showLeave;let N=false,L=null,T=Promise.resolve(),B=""
;function P(e){const t=s(e.trip?.name??k(e).name)
;if(e.trip)return'<label class="pack-place">'+I+"<span>"+t+"</span>"+b("m6 9 6 6 6-6")+'<select id="change-destination" aria-label="'+(e.trip.phase==="transit"?"临时改变目的地":"选择下一站，先核对本站")+'">'+O(v(e.places),e.scene)+"</select></label>"
;return'<label class="pack-place">'+I+"<span>"+t+"</span>"+b("m6 9 6 6 6-6")+'<select id="pack-place" aria-label="切换场景">'+O(v(e.places),e.scene)+"</select></label>"}function R(e,t,n){
const i=e.checked.includes(t.id),a=e.skipped.includes(t.id);const o=e.trip?e.trip.actions.some(e=>e.id===t.id):t.kind==="before";const r='<span class="pack-box">'+(i?q:a?b("M6 12h12"):"")+"</span>"
;const c=!e.trip&&!o?J(e,t).filter(t=>t.id!==e.scene):[];const d=c.length?J(e,t).length>1?"共用":c[0].name:t.sources?.length?"计划":""
;const l=d&&!e.trip?'<small class="thing-source" data-from="'+s(d)+'" aria-label="'+s(d)+'"></small>':""
;const p=t.quantity?" × "+t.quantity+(e.amounts?.[t.id]&&e.amounts[t.id]<t.quantity?"（已备 "+e.amounts[t.id]+"，还差 "+(t.quantity-e.amounts[t.id])+"）":""):""
;const u=E("check",r+"<span>"+s(t.name+p)+l+"</span>",M(t.id)+' role="checkbox" aria-checked="'+i+'" id="pack-item-'+n+'"');let m=""
;if(o)m='<span class="pack-tag">'+(e.trip?.phase==="transit"&&!e.trip.showLeave?"离开时":"动作")+"</span>";else if(e.trip)m=E("handoff","交出 / 归还",M(t.id)+' aria-label="交出或归还，'+s(t.name)+'"');else if(!i)m=E("skip",a?"撤销":"这次不带",M(t.id)+' id="pack-skip-'+n+'" aria-pressed="'+a+'" aria-label="'+(a?"撤销这次不带":"这次不带")+"，"+s(t.name)+'"')
;if(!e.trip&&!o&&!a){const n=E("how","···",M(t.id)+' aria-label="来源和携带方式，'+s(t.name)+'"');if(t.sources.length||f.routeOf(e).length>1)m=n;else m='<span class="pack-simple">'+m+n+"</span>"}
return'<li class="pack-row '+(i?"is-checked":a?"is-skipped":N?"is-missing":"")+'">'+u+m+"</li>"}const J=(e,t)=>(t.owners||[]).map(t=>k(e,t)).filter(Boolean);const H=(e,t)=>{
const n=J(e,t).map(e=>e.name);const i=t.sources?.[0]?.title||"";if(n.length>1)return n.join("、")+"都要用";if(n.length&&i.startsWith("前往"+n[0]))return"今天还要"+i.replace(/^前往/,"去")
;if(n.length&&i.includes(n[0]))return"今天 · "+i;return[n[0],i].filter(Boolean).join(" · ")||"今天的计划"};function _(e,t){const{ahead:n,deferred:i}=t
;const a=t=>'<div class="ahead-item"><div><small>'+s(H(e,t))+"</small><b>"+s(t.name)+"</b></div>"+E("take","这趟带上",M(t.id)+' aria-label="这趟带上，'+s(t.name)+'"')+E("decide","···",M(t.id)+' aria-label="更多安排，'+s(t.name)+'"')+"</div>"
;const o=(e.outing?.away||[]).map(t=>"<div>"+E("reconsider","这趟不去"+s(k(e,t).name)+" · 撤销",M(t))+"</div>").join("")
;const r=i.length?'<details class="put-aside"><summary>另有安排 · '+i.length+" 件</summary>"+i.map(t=>{const n=f.decision(e,t.id);const i={later:"稍后再带",omit:"这趟不带",pickup:"到"+k(e,n.scene).name+"再拿"
}[n.mode];return"<div>"+E("decide",s(t.name)+" · "+s(i)+" ›",M(t.id))+"</div>"}).join("")+"</details>":""
;const c=n.length>2?'<details class="ahead-rest"><summary>还有 '+(n.length-1)+" 件 · "+s(n.slice(1).map(e=>e.name).join("、"))+"</summary>"+n.slice(1).map(a).join("")+"</details>":""
;return(n.length?'<aside class="ahead" aria-label="今天其他地方还要用">'+n.slice(0,c?1:2).map(a).join("")+c+"</aside>":"")+r+(o?'<details class="put-aside"><summary>这趟不去 · '+e.outing.away.length+" 处</summary>"+o+"</details>":"")
}function V(e){const t=h(e);if(!t.length)return"";const n=e.trip.phase==="transit"
;const i=t.every(t=>e.trip.pickups?.includes(t.id))?(n?"到站再拿":"在这里领取")+" · "+t.length+" 件":(n?"去"+s(e.trip.name)+" · ":"本站")+"还有 "+t.length+" 件没带"
;return'<aside class="pack-needs"><b>'+i+"</b>"+t.map(t=>{const i=e.trip.pickups?.includes(t.id)
;return"<div><span>"+s(t.name)+(i?n?" · 到站再拿":" · 记得领取":"")+"</span>"+E("acquire","已拿到",M(t.id)+' aria-label="已拿到，'+s(t.name)+'"')+E("need","···",M(t.id)+' aria-label="安排，'+s(t.name)+'"')+"</div>"
}).join("")+"</aside>"}function z(e){const t=e.trip.bag.filter(e=>e.status);if(!t.length)return""
;return'<details class="pack-given" data-ui-open="pack-given"><summary>已交出或归还 · '+t.length+" 件</summary>"+t.map(e=>"<div><span>"+s(e.name)+" · "+(e.status==="given"?"已交出":"已归还")+"</span>"+E("acquire","重新拿到",M(e.id)+' aria-label="重新拿到，'+s(e.name)+'"')+E("restore","撤销",M(e.id)+' aria-label="撤销，'+s(e.name)+'"')+"</div>").join("")+"</details>"
}function U(){let e;try{e=u()}catch(e){return'<p role="alert">'+s(e.message)+"</p>"}const t=g(e),n=m(e),i=e.trip,a=D(i);const o=a?n.slice(0,n.length-i.actions.length):n
;const r=a?t.filter(e=>!i.actions.some(t=>t.id===e.id)):t;const c=i?"<strong>"+(i.phase==="transit"?"前往途中":"离开时核对")+"</strong><small>第 "+i.stop+" 站</small>":"<strong>出门前</strong>";const d=f.routeOf(e)
;const l=f.inventory(e);const p=d.length>1?d.map(e=>s(e.name)).join(" → "):"";const h=p?E("route","<span>"+p+"</span>"+w,'aria-label="修改本次路线"'):""
;const k=E("route",j+"下一站",'aria-label="添加下一站，编辑本次路线"');const v='<div class="outing-tools">'+(p?h:k)+'<button type="button" data-trip-history>出行记录 ›</button></div>'
;const y=a?r.length?"待核 <b>"+r.length+"</b> 件":o.length?"随身已核":"无随身物品":t.length?"还剩 <b>"+t.length+"</b> 项":n.length?"已核对完":"暂无物品"
;const q='<div class="pack-progress" aria-hidden="true"><i style="width:'+(o.length?Math.round(100*(1-r.length/o.length)):0)+'%"></i></div>';const I=B&&C(e).find(e=>e.id===B)
;const M=I?"去「"+s(I.name)+"」前，请先核对本站剩下的 "+t.length+" 项。":t.length?"还没核对「"+s(t[0].name)+"」"+(t.length>1?"等 "+t.length+" 项":"")+"。":"";const O=i?[...l.all.values()].flatMap(e=>{
const t=i.bag.find(t=>t.id===e.id&&!t.status);if(t&&e.quantity>(t.quantity||1))return[e.name+" 还差 "+(e.quantity-(t.quantity||1))];if(t?.sources?.length&&!e.sources.length)return[e.name+" 已无任务用途，仍请带回"]
;return[]}):[];if(i)for(const e of i.bag)if(!e.status&&e.sources?.length&&!l.all.has(e.id))O.push(e.name+" 仍在随身，请确认去向");const L=N&&t.length&&!a?'<p class="pack-warn" role="alert">'+M+"</p>":""
;let T="";const H=a?'<li class="pack-row">'+E("reveal","离开时另查 "+(t.length-r.length)+" 项 · 展开"+b("m6 9 6 6 6-6"),'aria-expanded="false"')+"</li>":"";const U=o.map((t,n)=>{
const a=i?i.actions.some(e=>e.id===t.id)?"本站动作":"随身物品":t.kind==="before"?"出门动作":t.owners?.includes("fixed")?"固定随身":d.find(e=>t.owners?.includes(e.scene))?.name||J(e,t)[0]?.name||(t.sources?.length?"计划所需":"临时携带")
;const o=a!==T?'<li class="pack-group">'+s(a)+"</li>":"";T=a;return o+R(e,t,n)}).join("")+H;const F=E("add",j+(i?"途中加一件":"临时加一件"));const K=i&&C(e).length;const $=K?"去下一站":i?"结束本次出行":"确认出发"
;const W='<button type="button" id="openList" aria-expanded="false" aria-controls="allItems">展开清单'+b("m6 15 6-6 6 6")+"</button>"
;const G='<button type="button" id="foldList" aria-expanded="true" aria-controls="allItems">收起'+b("m6 9 6 6 6-6")+"</button>"
;return'<div class="pack'+(p?" has-route":"")+(i?" pack-trip":"")+(i?.phase==="transit"?" in-transit":"")+'" data-count="'+(o.length+Number(!!a))+'" data-scene="'+s(e.scene)+'" data-stop="'+(i?.stop||0)+'">'+'<div class="pack-stage">'+P(e)+"<i></i>"+c+W+G+"</div>"+'<section aria-labelledby="pack-title" class="pack-sheet">'+'<header><h1 id="pack-title">必看清单</h1><span class="pack-remaining" role="status">'+y+"</span>"+'<button class="to-action" type="button" data-do="'+(i?.phase==="transit"?"arrive":"action")+'">'+(i?.phase==="transit"?"我已到达":i?"看行动":"当前行动")+b("m9 6 6 6-6 6")+"</button>"+E("edit",w+"<span>编辑</span>",'aria-label="编辑清单"')+"</header>"+q+'<div class="pack-window"><div class="pack-scroll" id="allItems" tabindex="0" role="region" aria-label="本次要核对的物品和动作">'+L+(O.length?'<p class="pack-warn">'+s(O.join(" · "))+"</p>":"")+(i?V(e):_(e,l))+(p?v:"")+(U?'<ul class="pack-list">'+U+"</ul>":'<p class="muted">'+(i?"没有待核对的随身物品。":"可以临时加一件，或编辑清单。")+"</p>")+(i?z(e):"")+(p?"":v)+'</div><i aria-hidden="true" class="pack-rail"></i></div><footer>'+F+E("confirm",$+x)+(K?E("finish","结束本次出行"):"")+"</footer></section></div>"
}const F={thing:"随身物品",before:"出门前的动作",leave:"离开时的动作"}
;const K=(e,t="",n="",i=80)=>'<input type="text" name="'+e+'" maxlength="'+i+'" value="'+s(t)+'" placeholder="'+s(n)+'" autocomplete="off" enterkeyhint="done">'
;const $=e=>'<button class="btn" type="submit">'+e+"</button>";function W(e,t,n,i){
o('<form id="pack-form"><div class="draft-heading"><h2>'+s(e)+"</h2>"+'<button type="button" id="pauseDraft" aria-label="暂留输入，去看溪流">'+b("M3 8q2-2 4.5 0t4.5 0 4.5 0 4.5 0M3 14q2-2 4.5 0t4.5 0 4.5 0 4.5 0")+"看溪流</button></div>"+t+'<p class="warn" id="pack-error" role="alert"></p><div class="pack-buttons">'+n+"</div></form>")
;p("#journal-dialog").scrollTop=0;if(i)p('#pack-form [name="'+i+'"]')?.focus()}function G(e,t){const n=y(e,"next",t).trip
;const i=n.needs.length?'<p class="pack-warn">还没带上'+n.needs.map(e=>"「"+s(e.name)+"」").join("、")+"。</p>"+n.needs.map(e=>'<label class="need-choice"><span>'+s(e.name)+'</span><select data-need="'+s(e.id)+'">'+'<option value="continue">继续前往</option><option value="pickup"'+(n.pickups?.includes(e.id)?" selected":"")+'>到站再拿</option><option value="omit">本站忽略</option></select></label>').join("")+E("backHome","先回去拿 ›"):""
;return'<p class="fine">随身带走 '+n.bag.filter(e=>!e.status).length+" 件，到下一站重新核对。</p>"+i}function Q(e){const t=L.route;const n=v(e.places);const i=(e,t,n,i)=>E(e,n,M(t)+(i?" disabled":""))
;const a=t.map((n,a)=>{const o=!!e.trip&&!a
;return'<li class="route-stop"><span><small>'+(o?"当前":a+1)+"</small>"+s(n.name)+"</span>"+(o?"":i("routeUp",a,"上移",a<=(e.trip?1:0))+i("routeDown",a,"下移",a===t.length-1)+i("routeRemove",a,"移除",t.length===1))+"</li>"
}).join("");const o=n.find(e=>e.id!==t.at(-1).scene)||n[0];const r=e.trip&&t[1]?f.shortfall(e,t[1].scene):[]
;const c=r.length?'<p class="pack-warn">去'+s(t[1].name)+"还缺 "+r.map(e=>s(e.name)).join("、")+"。离开前可选到站再拿或先回去拿。</p>":""
;W("这次出门",'<p class="fine">'+(e.trip?"只调整之后的站点。背包和已核对的记录不变。":"只选确定要去的地方。后面没想好，可以先留空。")+"</p>"+'<ol class="route-stops">'+a+"</ol>"+c+'<div class="pack-picker"><select name="station" aria-label="下一站">'+O(n,o.id)+"</select>"+E("routeAdd",j+"添加下一站")+'</div><p class="fine">同一地点可以再去一次。</p>',$(e.trip?"更新后续站点":"按这条路线准备")+E("cancel","取消"))
}function X(e,t){const n=v(e.places);const i=f.decision(e,t.id)?.scene||J(e,t)[0]?.id||e.scene;const a={fixed:"固定随身",extra:"临时携带",any:"不限地点"}
;const o=t.owners.map(t=>a[t]||k(e,t)?.name).filter(Boolean).join("、");const r=t.sources.map(e=>"<li>"+s(e.title)+"</li>").join("");const c=J(e,t);const d=c.length>1?"都要用":""
;const l=L.action==="decide"&&c.length===1&&!f.routeOf(e).some(e=>e.scene===i);const p=L.action==="how"
;W(t.name,'<p class="fine">'+s(o)+d+"</p>"+(r?'<ul class="from-plans">'+r+"</ul>":"")+'<div class="pack-choice">'+(p?E("cancel","保留在清单"):E("take","这趟带上，加入核对"))+E("later","稍后出门再带")+'<div class="pack-picker"><select name="collect" aria-label="领取地点">'+O(n,i)+"</select>"+E("pickup","到这里再拿")+"</div>"+E("omit","这件这趟不带")+(l?E("away","这趟不去"+s(k(e,i).name),M(i)):"")+'</div><p class="fine">只影响这次出门，保留原计划和模板。</p>',E("cancel","返回"))
}function Y(e,t,n){const a=E("cancel","取消");L={action:e,scene:t.scene,stamp:t._t,stop:t.trip?.stop,id:n};L.day=i();if(e==="route"){L.route=f.copy(f.routeOf(t));Q(t)}else if(e==="how"||e==="decide"){
X(t,f.inventory(t).all.get(n))}else if(e==="need"){const e=h(t).find(e=>e.id===n)
;W(e.name,'<div class="pack-choice">'+(t.trip.phase==="transit"?E("pickup","到站再拿"):"")+E("omit","本站忽略")+E("backHome","先回去拿")+"</div>",a)}else if(e==="edit"){L.draft=f.copy(t)
;L.scope=["fixed","places"].includes(n)||!!n&&k(t,n)?n:t.scene;L.target=k(t,n)?.id||t.scene;Z()}else if(e==="add"){
W(t.trip?"途中加一件":"临时加一件","<label>物品"+K("item","","例如，雨伞")+"</label>"+(t.trip?'<p class="fine">加入随身物品，离开时还要再核对。</p>':""),$("加入本次")+a,"item")}else if(e==="handoff"){const e=t.trip.bag.find(e=>e.id===n)
;W(e.name,'<p class="fine">交出或归还后不再计入随身物品。若下一站仍需要，会提示补拿。出行结束前可撤销。</p>'+'<div class="pack-choice">'+E("give","已交出")+E("return","已归还")+(e.added?E("undoAdd","撤销途中添加"):"")+"</div>",a)}else if(e==="next"){
const e=C(t);const n=e.find(e=>e.id===B)||e.find(e=>e.id===t.trip.remaining?.[0]?.scene)||e[0]
;W("去下一站",'<label>目的地<select name="to">'+O(e,n.id)+"</select></label>"+'<div id="pack-preview" aria-live="polite">'+G(t,n.id)+"</div>",$("确认前往")+a)}else if(e==="finish"){if(n&&k(t,n)){
const e=k(t,n),i=n===t.scene?h(t):f.shortfall(t,n);W("先回去拿？","<p>结束这趟出行，打开去"+s(e.name)+"的出门清单。</p>"+'<p class="fine">'+i.map(e=>s(e.name)).join("、")+"仍需核对。没有记录到达新地点。</p>",$("结束并重新准备")+a)
}else W("结束本次出行？","<p>已核对完第 "+t.trip.stop+" 站。结束后清除本次勾选和临时物品，保留清单模板。</p>",$("确认结束")+a)}}function Z(){const e=L,t=e.draft,n=e.scope;e.screen="list";const i=n==="places",a=n===e.target
;const o=i?t.places:f.members(t,n);const r=(e,t)=>E("scope",t,M(e)+' aria-pressed="'+(e===n)+'"')
;const c='<div class="pack-tabs">'+r("fixed","固定项")+r(e.target,"场景项")+(t.trip?"":r("extra","临时项"))+"</div>"
;const d=a?'<div class="pack-picker"><select aria-label="查看场景模板" name="target">'+O(t.places,e.target)+"</select>"+E("places","管理场景")+"</div>":""
;const l=i?"点名称改名、停用或删除。":n==="fixed"?"每次出门都用，和场景项重复时只列一次。":n==="extra"?"只用于这一趟，结束出行后清除。":t.trip?"仅修改模板，不改本次已带物品和本站核对项。":"点名称编辑，用箭头排序。"
;const p=i||t.trip||n==="extra"?"":t.packing?" 本次出门动作已保留，修改从下次出门生效。":t.checked.length||t.skipped.length?" 新增的出门动作将一并加入本次核对。":"";const u=o.map((e,n)=>{const a=i?e:f.item(t,e.id)
;const r=[i?"":F[a.kind],e.off?"已停用":""].filter(Boolean).join(" · ");const c=(e,t,n,i)=>E(e,b(t),M(a.id)+' aria-label="'+n+"，"+s(a.name)+'"'+(i?" disabled":""))
;return'<div class="pack-entry'+(e.off?" off":"")+'">'+E("detail","<span>"+s(a.name)+(r?"<small>"+r+"</small>":"")+"</span>",M(a.id))+c("up","M12 20V4m-6 6 6-6 6 6","上移",!n)+c("down","M12 4v16m-6-6 6 6 6-6","下移",n===o.length-1)+"</div>"
}).join("");const m=u||'<p class="fine">还没有添加。</p>'
;W(i?"管理场景":"编辑清单",(i?"":c)+d+'<p class="fine">'+l+p+"</p>"+'<div class="pack-entries">'+m+"</div>"+E("new",j+(i?"添加场景":"添加一项")),i?E("back","返回清单"):$("保存清单")+E("cancel","取消"))}function ee(e,n){
const a=(t?.()?.tasks||[]).filter(e=>e.placeId===n&&!e.done&&!e.cancelled).sort((e,t)=>String(e.day).localeCompare(String(t.day)));const o=f.rules(e).filter(e=>e.scope===n);const r=i(),c=e.scene===n
;const d=c&&e.trip?"这里是当前站。本次出行结束后才能停用或删除。":e.trip?.stops?.some(e=>e.scene===n)?"本次出行已到过这里，站次、核对和背包记录保留。":c&&!e.trip&&(e.checked.length||e.skipped.length)?"正在核对此处。切换后，此处独有的勾选将清除。":""
;const l=a.map(t=>{const n=f.itemText(e,t);return s(t.day===r?"今天":t.day)+" · "+s(t.title)+(n?"（带上 "+s(n)+"）":"")})
;return(d?'<p class="pack-warn">'+d+"</p>":"")+(a.length?'<div class="pack-warn"><b>未完成计划 '+a.length+" 件</b><br>"+l.join("<br>")+"<br>计划保留，所需物品暂停加入清单。可在「计划」重新选择地点，或暂不关联。</div>":"")+(o.length?'<p class="fine">受影响的动作 '+o.length+" 项 · "+o.map(e=>s(e.name)).join("、")+"</p>":"")
}function te(e){const t=L,n=t.draft,i=t.scope==="places";t.screen="detail";t.id=e;const a=i?n.places:f.members(n,t.scope);const o=a.find(t=>t.id===e);const r=i?o:f.item(n,e)
;const c=!i&&e&&f.groups(n).filter(t=>t.some(t=>t.id===e)).length>1;const d=t.scope!=="extra"&&!!r?.kind&&r.kind!=="thing";const l=Object.entries(F).filter(([e])=>!d||e!=="thing")
;const p=i?"":'<label>类型<select name="kind">'+O(l.map(([e,t])=>({id:e,name:t})),r?.kind||"thing")+"</select></label>"
;const u="<label>"+(i?"场景名":"名称")+K(i?"place":"label",r?.name,i?"例如，宿舍":"例如，水杯",i?24:d?Math.max(240,r.name.length):80)+"</label>";const m=t.scope==="fixed"?"所有出行":k(n,t.scope)?.name
;const g=t.scope==="extra"?"临时项只影响这一趟。":c?"多个清单共用这一项。改名会同步到各组，停用或删除只影响本组。":i?e?"停用后此处的清单和动作会暂停。删除将移除场景模板和设计，已完成的出行保留。":"场景名可在以后修改。":d?"停用或删除后，"+s(m)+" · "+F[r.kind]+"将在后续清单中移除。当前快照与过去的核对保持原样。":"随身物品会跟着你去下一站。检查动作只在指定时机出现，不放进背包。"
;const h=e?'<div class="pack-ops">'+E("pause",o.off?"恢复":"停用")+E("remove",i?"删除场景":"删除本项")+"</div>":""
;W((e?"编辑":"添加")+(i?"场景":"清单项"),u+p+'<p class="fine">'+g+"</p>"+(i&&e?ee(n,e):"")+h+'<p class="fine">返回后点「保存清单」生效。</p>',$("完成")+E("back","返回"),e?null:i?"place":"label")}function ne(e){
const t=L,n=t.draft;if(t.scope==="places"){const i=f.changePlace(n,t.id,e.get("place"));if(!t.id)t.target=i}else{f.editRow(n,t.scope,t.id,e.get("label"),e.get("kind"))}Z()}function ie(e,t,n){const i=L
;if(e==="detail"||e==="new")return te(t);if(e==="places")i.scope="places";if(e==="scope")i.scope=t;if(e==="back"&&i.screen==="list")i.scope=i.target;if(["pause","remove","up","down"].includes(e)){
if(e==="remove"&&!n.dataset.sure){n.dataset.sure="1";n.textContent="确认删除";return}f.manage(i.draft,i.scope,t||i.id,e);if(!k(i.draft,i.target))i.target=i.draft.scene}
const s=p("#journal-dialog").scrollTop;Z();if(e==="up"||e==="down")p("#journal-dialog").scrollTop=s}function se(e,t){const n=p("#journal-dialog[open] #pack-error");if(n&&t&&t===L){
n.textContent=e.message;n.scrollIntoView({block:"nearest"})}else a(e.message||"本机保存失败，请重试。")}function ae(t,s,o=null){const c=async()=>{let e=u();if(o&&(o!==L||!p("#journal-dialog[open]")))return
;if(o&&(o.day!==i()||o.scene!==e.scene||o.stamp!==e._t||o.stop!==e.trip?.stop))throw Error("清单已更新，请关闭后重新编辑。");if(t==="redirect"){const{from:n,stop:i,to:a}=s
;if(!e.trip||e.scene!==n||e.trip.stop!==i||!C(e).some(e=>e.id===a))return;if(e.trip.phase==="transit")s=a;else{B=a;t="confirm";s=i}}if(t==="confirm"||t==="finish"&&!o){
if(!document.querySelector(".pack")||s!==(e.trip?.stop||0))return;if(g(e).length){if(D(e.trip)){e=y(e,"reveal",s);await n(e);if(!p(".pack"))return}N=true;p(".pack").outerHTML=U()
;const t=p(".pack .is-missing .pack-check");t?.focus({preventScroll:true});const i=p(".pack-scroll")
;if(i&&t)i.scrollTop=Math.max(0,t.getBoundingClientRect().top-i.getBoundingClientRect().top-70);else t?.scrollIntoView({block:"nearest"});document.dispatchEvent(new CustomEvent("stream20:missing"))
;return}if(e.trip)return Y(t==="finish"||!C(e).length?"finish":"next",e);t="depart"}if(t==="decision"&&!s.scene){const t=f.inventory(e).all.get(s.id)
;if(!t||!o&&!f.inventory(e).ahead.some(e=>e.id===s.id))return;s.scene=J(e,t)[0]?.id||e.scene}const c=y(e,t,s);if(c===e)return;const d=["depart","next","finish"].includes(t)
;if(d||t==="place"||t==="redirect"||!g(c).length)N=false;await n(c);if(d||t==="redirect"||t==="route")B="";if(t==="decision"&&s.mode==="take"){
if(f.inventory(c).ahead.length)p(".pack-scroll")?.scrollTo(0,0);else document.dispatchEvent(new CustomEvent("stream20:item-added",{detail:s.id}));a("已加入清单，装好后再勾选。")}
if(t==="route"||t==="finish"||t==="next"||t==="depart")p(".pack-scroll")?.scrollTo(0,0);if(t==="reveal"){const e=c.trip.actions[0]?.id;document.dispatchEvent(new CustomEvent("stream20:item-added",{
detail:e}));Array.from(document.querySelectorAll(".pack-check")).find(t=>t.dataset.id===e)?.focus({preventScroll:true})}if(t==="add"||t==="acquire"){const t=new Set(m(e).map(e=>e.id))
;document.dispatchEvent(new CustomEvent("stream20:item-added",{detail:m(c).find(e=>!t.has(e.id))?.id}))}if(o&&L===o&&p("#journal-dialog[open]")){L=null;r()}if(d&&p(".pack")){window.scrollTo(0,0)
;a(t==="finish"?"本次出行已结束，可以开始下一趟了。":t==="depart"?"已出发，离开时记得再核对。":"下一站 · "+c.trip.name)}};T=T.then(c).catch(t=>{const n=p("#pack-place, #change-destination")
;if(n)n.value=e()?.scene??n.querySelector("[selected]")?.value;se(t,o)});return T}document.addEventListener("click",e=>{const t=e.target.closest("[data-pack]");if(!t)return
;const{pack:n,id:i}=t.dataset;try{if(n==="cancel"){if(L?.action==="next")B="";L=null;r();return}if(t.closest("#pack-form")){if(L?.action==="edit")ie(n,i,t);else if(L?.action==="route"){
const e=L.route,t=Number(i);if(n==="routeAdd"){const{id:t,name:n}=k(u(),p("#pack-form [name=station]").value);e.push({id:"",scene:t,name:n})
}else if(n==="routeRemove")e.splice(t,1);else if(n==="routeUp"||n==="routeDown"){const i=t+(n==="routeUp"?-1:1);[e[t],e[i]]=[e[i],e[t]]}Q(u());if(n==="routeAdd")p(".pack-routeAdd").scrollIntoView({
block:"center"})}else if(n==="backHome"){B="";if(g(u()).length){L=null;r();return ae("finish",u().trip.stop)}Y("finish",u(),p("#pack-form [name=to]")?.value||u().scene)
}else if(L?.action==="need")ae("needMode",{id:L.id,mode:n},L);else if(n==="away")ae(n,i,L);else if(["how","decide"].includes(L?.action))ae("decision",{id:L.id,mode:n,
scene:p("#pack-form [name=collect]").value},L);else if(L?.action==="handoff")ae(n,L.id,L);return}const e=u();if(n==="take")return ae("decision",{id:i,mode:"take"})
;if(["add","edit","handoff","route","how","decide","need"].includes(n))return Y(n,e,i);ae(n,i??(e.trip?.stop||0))}catch(e){se(e,L)}});document.addEventListener("change",e=>{const t=e.target
;if(t.id==="change-destination"){const{scene:e,stop:n}=t.closest(".pack").dataset,i=t.value;t.value=e;return ae("redirect",{from:e,stop:Number(n),to:i})}
if(t.id==="pack-place")return ae("place",t.value);if(!t.closest("#pack-form")||!L)return;if(t.name==="target"){L.scope=L.target=t.value;Z()}if(t.name==="to")p("#pack-preview").innerHTML=G(u(),t.value)
});document.addEventListener("submit",async e=>{if(e.target.id!=="pack-form"||!L)return;e.preventDefault();const t=e.target,n=t.querySelector("[type=submit]"),i=L;if(!n||n.disabled)return
;const s=new FormData(t);if(i.action==="edit"&&i.screen==="detail"){try{ne(s)}catch(e){se(e,i)}return}n.disabled=true;const a=Array.from(t.querySelectorAll("[data-need]"),e=>[e.dataset.need,e.value])
;await ae(i.action,i.action==="finish"?{prepare:i.id}:i.action==="route"?i.route:i.action==="edit"?i.draft:i.action==="add"?s.get("item"):{to:s.get("to"),modes:a},i);n.disabled=false});return{model:f,
view:U,openEditor(e){Y("edit",u(),e)},leave(){N=false;B="";L=null}}}
