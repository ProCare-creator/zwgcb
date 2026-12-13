function checklistModel(e){const t=e=>e.normalize("NFKC").replace(/\s+/g,"").toLowerCase();const n=["thing","before","leave"];const s=e=>typeof e==="string"&&!!t(e)
;const i=e=>Array.isArray(e)&&e.every(s);const a=e=>new Set(e).size===e.length;const c=(e,n)=>e.id===n.id||t(e.name)===t(n.name);const r=e=>JSON.parse(JSON.stringify(e))
;const o=(e,t)=>e.find(e=>e.id===t);const l=(e,t=e.scene)=>o(e.places,t);const d=(e,t)=>t==="fixed"?e.fixed:t==="extra"?e.extra:l(e,t)?.items
;const p=e=>[e.fixed,...e.places.map(e=>e.items),e.extra];const f=(e,t)=>o(e.catalog,t);const u=e=>e.filter(e=>!e.off);const m=(e,t)=>e.includes(t)?e.filter(e=>e!==t):[...e,t]
;const h=({id:e,name:t})=>({id:e,name:t});const g=(e,t)=>t+ ++e.seq;const k=()=>{throw Error("这份清单格式异常，原记录已保留。")};function v(e){const t=new Set(p(e).flat().map(e=>e.id))
;e.catalog=e.catalog.filter(e=>t.has(e.id))}function b(e){const t=e=>Array.isArray(e)&&e.every(e=>e&&s(e.id))&&a(e.map(e=>e.id));const c=e=>t(e)&&e.every(e=>s(e.name))
;const r=e.trip
;if(e.schema!==2||!Number.isSafeInteger(e.seq)||e.seq<0||!c(e.places)||!u(e.places).length||!l(e)||l(e).off||!c(e.catalog)||!e.catalog.every(e=>n.includes(e.kind))||!p(e).every(n=>t(n)&&n.every(t=>f(e,t.id)))||!i(e.checked)||!i(e.skipped)||r!==null&&(!r||!Number.isSafeInteger(r.stop)||r.stop<1||!s(r.name)||!c(r.bag)||!c(r.actions)||!c(r.needs)||!r.bag.every(e=>!e.status||["given","returned"].includes(e.status))||!a([...r.bag,...r.actions].map(e=>e.id))))k()
;return e}function w(e,s,i,a="thing"){i=i.trim();if(!i||!n.includes(a))throw Error("请写下物品或动作。");const c=d(e,s);const r=e.catalog.find(e=>e.kind===a&&t(e.name)===t(i))
;if(r&&o(c,r.id))throw Error("这一组已经有了，请检查是否已停用。");const l=r||{id:g(e,"i"),name:i,kind:a};if(!r)e.catalog.push(l);c.push({id:l.id});return l}function x(e,n,s){s=s.trim()
;const i=f(e,n);if(!s)throw Error("名称不能为空。");if(e.catalog.some(e=>e.kind===i.kind&&e.id!==n&&t(e.name)===t(s)))throw Error("这个名称已经存在。可删除本项，再添加已有名称。");i.name=s}
function y(e,n,s,i,a){if(!s)return w(e,n,i,a);const c=f(e,s),r=d(e,n),l=r.findIndex(e=>e.id===s);const u=n==="extra"&&p(e).some(e=>e!==r&&o(e,s));if(c.kind===a){
if(c.name===i.trim())return;if(!u)return x(e,s,i);if(t(c.name)===t(i))return}w(e,n,i,a);const m=r.pop();r[l]={...r[l],id:m.id};v(e)}function j(e,n,s){s=s.trim()
;if(!s)throw Error("请填写场景名。");if(e.places.some(e=>e.id!==n&&t(e.name)===t(s)))throw Error("这个场景名已经用了。");if(n){l(e,n).name=s;return n}const i={id:g(e,"p"),name:s,items:[]}
;e.places.push(i);return i.id}function E(e,t,n,s){const i=t==="places"?e.places:d(e,t);const a=i.findIndex(e=>e.id===n);if(a<0)return;const c=i[a];if(s==="up"||s==="down"){
const e=a+(s==="up"?-1:1);if(i[e])[i[e],i[a]]=[i[a],i[e]];return}if(s!=="remove"&&s!=="pause")return;if(t==="places"&&!c.off&&u(i).length===1)throw Error("请至少保留一个可用场景。")
;if(t==="places"&&n===e.scene&&e.trip)throw Error("本次出行结束后再停用或删除当前场景。");if(s==="pause")c.off=!c.off;else i.splice(a,1);if(t==="places"&&n===e.scene)e.scene=u(i)[0].id;v(e)}
function M(e,t=e.scene,n=true){const s=new Set([...u(e.fixed),...u(l(e,t).items),...n?u(e.extra):[]].map(e=>e.id));return[...s].map(t=>f(e,t))}
const S=e=>e.trip.bag.filter(e=>!e.status);const q=e=>e.trip?[...S(e),...e.trip.actions]:M(e).filter(e=>e.kind!=="leave")
;const C=e=>q(e).filter(t=>!e.checked.includes(t.id)&&!e.skipped.includes(t.id));const A=e=>e.trip.needs.filter(t=>!S(e).some(e=>c(e,t)));function I(e,t){const n=!e.trip
;const s=M(e,t,n);const i=n?s.filter(t=>t.kind==="thing"&&!e.skipped.includes(t.id)).map(h):e.trip.bag.map(e=>e.status?{...h(e),status:e.status}:h(e));return{name:l(e,t).name,
stop:n?1:e.trip.stop+1,bag:i,actions:s.filter(e=>e.kind==="leave").map(h),needs:n?[]:s.filter(e=>e.kind==="thing"&&!i.some(t=>!t.status&&c(e,t))).map(h)}}function L(e){const n={
schema:2,seq:0,scene:"",catalog:[],fixed:[],places:[],extra:[],checked:[],skipped:[],trip:null};const s="摸到钥匙和校园卡",i="电脑装进包里",a="充电器和线都带上";const c="电脑和充电器";const r=[{name:"图书馆",
items:[s,i,a],action:"看一眼插座和桌面"},{name:"实验室",items:[s,i,a,"实验记录本"],action:"检查工位和插座"},{name:"教室",items:[s,"课本和笔记本","笔袋"],action:"回头看椅背和桌面"}]
;const o=e=>e.name==="实验室"&&e.items.length===3&&e.items[0]===s&&e.items[1]===c&&e.items[2]==="实验记录本";const l=e?e.places.map(e=>{if(o(e))return r[1]
;const t=r.find(t=>e.name===t.name&&e.items.length===t.items.length&&e.items.every((e,n)=>e===t.items[n]));return t||{name:e.name,items:e.items}}):r
;const d=l.every(e=>e.items.includes(s));if(d)w(n,"fixed",s);for(const e of l){const i=j(n,null,e.name);const a=new Set;for(const c of e.items){if(d&&c===s||a.has(t(c)))continue
;a.add(t(c));w(n,i,c)}if(e.action)w(n,i,e.action,"leave")}n.scene=n.places[e?.scene??0].id;if(e){if(e._t!==undefined)n._t=e._t
;for(const s of e.extra)if(!n.extra.some(e=>t(f(n,e.id).name)===t(s)))w(n,"extra",s);const s=s=>{const r=o(e.places[e.scene])&&s.includes(c)?[...s,i,a]:s
;return q(n).filter(e=>r.some(n=>t(n)===t(e.name))).map(e=>e.id)};n.skipped=s(e.skipped);n.checked=s(e.checked).filter(e=>!n.skipped.includes(e));if(e.leaving){n.trip={
...I(n,n.scene),actions:[]};n.skipped=[];n.extra=[];v(n)}}return n}function N(){const t=e();if(t===undefined)return L();if(!t||typeof t!=="object")k();if("schema"in t)return b(t)
;if(!Array.isArray(t.places)||!Number.isInteger(t.scene)||!t.places[t.scene]||!t.places.every(e=>e&&s(e.name)&&i(e.items)&&e.items.length)||!i(t.extra)||!i(t.checked)||!i(t.skipped)||typeof t.leaving!=="boolean")k()
;return b(L(t))}function T(e,n,s){const i=e.trip;const a=r(e);if(n==="check"||n==="skip"){const t=o(q(e),s);if(!t||n==="skip"&&(i||t.kind!=="thing"))return e
;a.checked=n==="check"?m(e.checked,s):e.checked.filter(e=>e!==s);a.skipped=n==="skip"?m(e.skipped,s):e.skipped.filter(e=>e!==s)}else if(n==="place"){
if(i||!l(e,s)||l(e,s).off||s===e.scene)return e;a.scene=s}else if(n==="edit"){const{places:t,seq:n,catalog:c,fixed:o,extra:l,scene:d}=r(s);Object.assign(a,{places:t,seq:n,
catalog:c,fixed:o,extra:l,scene:d});if(!i){const t=t=>f(e,t)?.name===f(a,t)?.name;a.checked=a.checked.filter(t);a.skipped=a.skipped.filter(t)}}else if(n==="add"){const n=s.trim()
;if(!n)throw Error("写下这次要带的物品。");if(!i){if(q(e).some(e=>e.kind==="thing"&&t(e.name)===t(n)))throw Error("这件已经在清单里了。");w(a,"extra",n)}else{const s=i.bag.find(e=>t(e.name)===t(n))
;if(s)throw Error(s.status?"这件已交出或归还，请在下方撤销。":"这件已经在清单里了。");const c=[...i.needs,...e.catalog.filter(e=>e.kind==="thing")].find(e=>t(e.name)===t(n))
;if(c&&o(i.bag,c.id))throw Error("这件已按出发时的名称记录。");const r=c?h(c):{id:g(a,"i"),name:n};a.trip.bag.push({...r,added:true})}}else if(n==="acquire"){const t=i&&o(A(e),s);if(!t)return e
;const n=i.bag.find(e=>c(e,t));if(n){const e=o(a.trip.bag,n.id);delete e.status;delete e.wasChecked}else a.trip.bag.push({...h(t),added:true})
}else if(n==="give"||n==="return"||n==="restore"||n==="undoAdd"){const t=i&&o(a.trip.bag,s);if(!t)return e;if(n==="restore"){if(!t.status)return e;delete t.status
;if(t.wasChecked)a.checked.push(t.id);delete t.wasChecked}else if(n==="undoAdd"){if(!t.added||t.status)return e;a.trip.bag=a.trip.bag.filter(e=>e.id!==t.id)}else{
if(t.status)return e;t.status=n==="give"?"given":"returned";t.wasChecked=e.checked.includes(t.id)}}else if(["depart","next","finish"].includes(n)){
if(C(e).length||(n==="depart"?!!i:!i))return e;if(n==="next"){if(!l(e,s)||l(e,s).off||s===e.scene)return e;a.scene=s}a.trip=n==="finish"?null:I(e,a.scene);a.checked=[];a.skipped=[]
;a.extra=[];v(a)}else return e;const d=new Set(q(a).map(e=>e.id));a.checked=a.checked.filter(e=>d.has(e));a.skipped=a.skipped.filter(e=>d.has(e));return b(a)}return{current:N,
items:q,pending:C,missing:A,update:T,copy:r,place:l,enabled:u,members:d,item:f,addRow:w,editRow:y,rename:x,changePlace:j,manage:E,groups:p}}
function createChecklist({read:e,write:t,esc:n,toast:s,openJournalDialog:i,jClose:a,md:c,wdOf:r,ymd:o}){const l=e=>document.querySelector(e);const d=checklistModel(e)
;const{current:p,items:f,pending:u,missing:m,place:h,enabled:g,update:k}=d
;const v=(e,t="")=>'<svg class="'+t+'" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+e+'"/></svg>'
;const b=v("M4 16 16 4a2.8 2.8 0 0 1 4 4L8 20l-5 1zM14 6l4 4");const w=v("M4 12h16m-6-6 6 6-6 6");const x=v("m5 12 4 4 10-10")
;const y=v("M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 0-6 0 3 3 0 0 0 6 0")
;const j=(e,t,n="")=>'<button type="button" class="pack-'+e+'" data-pack="'+e+'" '+n+">"+t+"</button>";const E=v("M5 12h14M12 5v14");const M=e=>'data-id="'+n(e)+'"'
;const S=(e,t)=>e.map(e=>'<option value="'+n(e.id)+'"'+(t===e.id?" selected":"")+">"+n(e.name)+(e.off?"（停用）":"")+"</option>").join("")
;const q=e=>g(e.places).filter(t=>t.id!==e.scene);let C=false,A=null,I=Promise.resolve();function L(e){const t=n(e.trip?.name??h(e).name)
;if(e.trip)return'<span class="pack-place">'+y+"<span>"+t+"</span></span>"
;return'<label class="pack-place">'+y+"<span>"+t+"</span>"+v("m6 9 6 6 6-6")+'<select id="pack-place" aria-label="切换场景">'+S(g(e.places),e.scene)+"</select></label>"}
function N(e,t,s){const i=e.checked.includes(t.id),a=e.skipped.includes(t.id);const c=e.trip?e.trip.actions.some(e=>e.id===t.id):t.kind==="before"
;const r='<span class="pack-box">'+(i?x:a?v("M6 12h12"):"")+"</span>"
;const o=j("check",r+"<span>"+n(t.name)+"</span>",M(t.id)+' role="checkbox" aria-checked="'+i+'" id="pack-item-'+s+'"');let l=""
;if(c)l='<span class="pack-tag">动作</span>';else if(e.trip)l=j("handoff","交出 / 归还",M(t.id)+' aria-label="交出或归还，'+n(t.name)+'"');else if(!i)l=j("skip",a?"撤销":"这次不带",M(t.id)+' id="pack-skip-'+s+'" aria-pressed="'+a+'" aria-label="'+(a?"撤销这次不带":"这次不带")+"，"+n(t.name)+'"')
;return'<li class="pack-row '+(i?"is-checked":a?"is-skipped":C?"is-missing":"")+'">'+o+l+"</li>"}function T(e){const t=m(e);if(!t.length)return""
;return'<aside class="pack-needs"><b>本站需要，还没带</b>'+t.map(e=>"<div><span>"+n(e.name)+"</span>"+j("acquire","已拿到",M(e.id)+' aria-label="已拿到，'+n(e.name)+'"')+"</div>").join("")+"</aside>"
}function O(e){const t=e.trip.bag.filter(e=>e.status);if(!t.length)return""
;return'<details class="pack-given" data-ui-open="pack-given"><summary>已交出或归还 · '+t.length+" 件</summary>"+t.map(e=>"<div><span>"+n(e.name)+" · "+(e.status==="given"?"已交出":"已归还")+"</span>"+j("restore","撤销",M(e.id)+' aria-label="撤销，'+n(e.name)+'"')+"</div>").join("")+"</details>"
}function _(){let e;try{e=p()}catch(e){return'<p role="alert">'+n(e.message)+"</p>"}const t=o(new Date),s=u(e),i=f(e),a=e.trip
;const l='<time datetime="'+t+'">'+c(t)+" · "+r(t)+"</time>";const d=a?"<span>第 "+a.stop+" 站</span>"+w+"<strong>离开时核对</strong>":"<strong>出门前</strong>"+w+"<span>离开时</span>"
;const m=s.length?"还剩 "+s.length+" 项":"已核对完";const h='<div class="pack-progress" aria-hidden="true"><i style="width:'+Math.round(100*(1-s.length/(i.length||1)))+'%"></i></div>'
;const g=C&&s.length?'<p class="pack-warn" role="alert">还没核对「'+n(s[0].name)+"」"+(s.length>1?"等 "+s.length+" 项":"")+"。</p>":"";const k=i.map((t,n)=>N(e,t,n)).join("")
;const v=j("add",E+(a?"途中加一件":"临时加一件"));const x=a&&q(e).length;const y=x?"去下一站":a?"结束本次出行":"确认出发"
;return'<div class="pack'+(a?" pack-trip":"")+'"><div class="pack-date"><h1>今天</h1>'+l+j("edit",b+"编辑清单")+"</div>"+'<section aria-labelledby="pack-title" class="pack-sheet">'+'<header><h2 id="pack-title">必看清单</h2>'+L(e)+"</header>"+'<div class="pack-stage">'+d+'<span role="status">'+m+"</span></div>"+h+g+(a?T(e):"")+(k?'<ul class="pack-list">'+k+"</ul>":'<p class="muted">'+(a?"没有待核对的随身物品。":"可以临时加一件，或编辑清单。")+"</p>")+(a?O(e):"")+"<footer>"+v+j("confirm",y+w)+"</footer>"+(x?j("finish","结束本次出行"):"")+"</section></div>"
}const D={thing:"随身物品",before:"出门前的动作",leave:"离开时的动作"}
;const z=(e,t="",s="",i=80)=>'<input type="text" name="'+e+'" maxlength="'+i+'" value="'+n(t)+'" placeholder="'+n(s)+'" autocomplete="off" enterkeyhint="done">'
;const J=e=>'<button class="btn" type="submit">'+e+"</button>";function P(e,t,s,a){
i('<form id="pack-form"><h2>'+n(e)+"</h2>"+t+'<p class="warn" id="pack-error" role="alert"></p><div class="pack-buttons">'+s+"</div></form>");l("#journal-dialog").scrollTop=0
;if(a)l('#pack-form [name="'+a+'"]')?.focus()}function R(e,t){const s=k(e,"next",t).trip
;const i=s.needs.length?'<p class="pack-warn">还没带上'+s.needs.map(e=>"「"+n(e.name)+"」").join("、")+"。</p>":""
;return'<p class="fine">随身带走 '+s.bag.filter(e=>!e.status).length+" 件，到下一站重新核对。</p>"+i}function V(e,t,n){const s=j("cancel","取消");A={action:e,scene:t.scene,stamp:t._t,
stop:t.trip?.stop,id:n};if(e==="edit"){A.draft=d.copy(t);A.scope=t.scene;A.target=t.scene;B()}else if(e==="add"){
P(t.trip?"途中加一件":"临时加一件","<label>物品"+z("item","","例如，雨伞")+"</label>"+(t.trip?'<p class="fine">加入随身物品，离开时还要再核对。</p>':""),J("加入本次")+s,"item")}else if(e==="handoff"){
const e=t.trip.bag.find(e=>e.id===n)
;P(e.name,'<p class="fine">交出或归还后，后面的站点不用再找它。本次出行结束前可撤销。</p>'+'<div class="pack-choice">'+j("give","已交出")+j("return","已归还")+(e.added?j("undoAdd","撤销途中添加"):"")+"</div>",s)
}else if(e==="next"){const e=q(t)
;P("去下一站",'<label>目的地<select name="to">'+S(e,e[0].id)+"</select></label>"+'<div id="pack-preview" aria-live="polite">'+R(t,e[0].id)+"</div>",J("确认前往")+s)}else if(e==="finish"){
P("结束本次出行？","<p>已核对完第 "+t.trip.stop+" 站。结束后清除本次勾选和临时物品，保留清单模板。</p>",J("确认结束")+s)}}function B(){const e=A,t=e.draft,s=e.scope;e.screen="list";const i=s==="places",a=s===e.target
;const c=i?t.places:d.members(t,s);const r=(e,t)=>j("scope",t,M(e)+' aria-pressed="'+(e===s)+'"')
;const o='<div class="pack-tabs">'+r("fixed","固定项")+r(e.target,"场景项")+(t.trip?"":r("extra","临时项"))+"</div>"
;const l=a?'<div class="pack-picker"><select aria-label="查看场景模板" name="target">'+S(t.places,e.target)+"</select>"+j("places","管理场景")+"</div>":""
;const p=i?"点名称改名、停用或删除。":s==="fixed"?"每次出门都用，和场景项重复时只列一次。":s==="extra"?"只用于这一趟，结束出行后清除。":t.trip?"仅修改模板，不改本次已带物品和本站核对项。":"点名称编辑，用箭头排序。";const f=c.map((e,s)=>{
const a=i?e:d.item(t,e.id);const r=[i?"":D[a.kind],e.off?"已停用":""].filter(Boolean).join(" · ")
;const o=(e,t,s,i)=>j(e,v(t),M(a.id)+' aria-label="'+s+"，"+n(a.name)+'"'+(i?" disabled":""))
;return'<div class="pack-entry'+(e.off?" off":"")+'">'+j("detail","<span>"+n(a.name)+(r?"<small>"+r+"</small>":"")+"</span>",M(a.id))+o("up","M12 20V4m-6 6 6-6 6 6","上移",!s)+o("down","M12 4v16m-6-6 6 6 6-6","下移",s===c.length-1)+"</div>"
}).join("");const u=f||'<p class="fine">还没有添加。</p>'
;P(i?"管理场景":"编辑清单",(i?"":o)+l+'<p class="fine">'+p+"</p>"+'<div class="pack-entries">'+u+"</div>"+j("new",E+(i?"添加场景":"添加一项")),i?j("back","返回清单"):J("保存清单")+j("cancel","取消"))}
function F(e){const t=A,n=t.draft,s=t.scope==="places";t.screen="detail";t.id=e;const i=s?n.places:d.members(n,t.scope);const a=i.find(t=>t.id===e);const c=s?a:d.item(n,e)
;const r=!s&&e&&d.groups(n).filter(t=>t.some(t=>t.id===e)).length>1;const o=s?"":'<label>类型<select name="kind">'+S(Object.entries(D).map(([e,t])=>({id:e,name:t
})),c?.kind||"thing")+"</select></label>";const l="<label>"+(s?"场景名":"名称")+z(s?"place":"label",c?.name,s?"例如，宿舍":"例如，水杯",s?24:80)+"</label>"
;const p=t.scope==="extra"?"临时项只影响这一趟。":r?"多个清单共用这一项。改名会同步到各组，停用或删除只影响本组。":s?"删除场景也会删除其中的模板项。":"检查动作只在指定时机出现，不会带去下一站。"
;const f=e?'<div class="pack-ops">'+j("pause",a.off?"恢复":"停用")+j("remove",s?"删除场景":"删除本项")+"</div>":""
;P((e?"编辑":"添加")+(s?"场景":"清单项"),l+o+'<p class="fine">'+p+"</p>"+f+'<p class="fine">返回后点「保存清单」生效。</p>',J("完成")+j("back","返回"),e?null:s?"place":"label")}function H(e){
const t=A,n=t.draft;if(t.scope==="places"){const s=d.changePlace(n,t.id,e.get("place"));if(!t.id)t.target=s}else{d.editRow(n,t.scope,t.id,e.get("label"),e.get("kind"))}B()}
function K(e,t,n){const s=A;if(e==="detail"||e==="new")return F(t);if(e==="places")s.scope="places";if(e==="scope")s.scope=t;if(e==="back"&&s.screen==="list")s.scope=s.target
;if(["pause","remove","up","down"].includes(e)){if(e==="remove"&&!n.dataset.sure){n.dataset.sure="1";n.textContent="确认删除";return}d.manage(s.draft,s.scope,t||s.id,e)
;if(!h(s.draft,s.target))s.target=s.draft.scene}const i=l("#journal-dialog").scrollTop;B();if(e==="up"||e==="down")l("#journal-dialog").scrollTop=i}function G(e,t){
const n=l("#journal-dialog[open] #pack-error");if(n&&t&&t===A){n.textContent=e.message;n.scrollIntoView({block:"nearest"})}else s(e.message||"本机保存失败，请重试。")}function Q(n,i,c=null){
const r=async()=>{const e=p();if(c&&(c!==A||!l("#journal-dialog[open]")))return;if(c&&(c.scene!==e.scene||c.stamp!==e._t||c.stop!==e.trip?.stop))throw Error("清单已更新，请关闭后重新编辑。")
;if(n==="confirm"||n==="finish"&&!c){if(!document.querySelector(".pack")||i!==(e.trip?.stop||0))return;if(u(e).length){C=true;l(".pack").outerHTML=_()
;const e=l(".pack .is-missing .pack-check");e?.focus({preventScroll:true});e?.scrollIntoView({block:"nearest"});return}
if(e.trip)return V(n==="finish"||!q(e).length?"finish":"next",e);n="depart"}const r=k(e,n,i);if(r===e)return;const o=["depart","next","finish"].includes(n)
;if(o||n==="place"||!u(r).length)C=false;await t(r);if(c&&A===c&&l("#journal-dialog[open]")){A=null;a()}if(o&&l(".pack")){window.scrollTo(0,0)
;s(n==="finish"?"本次出行已结束，可以开始下一趟了。":n==="depart"?"已出发，离开时记得再核对。":"下一站 · "+r.trip.name)}};I=I.then(r).catch(t=>{const n=l("#pack-place")
;if(n)n.value=e()?.scene??n.querySelector("[selected]")?.value;G(t,c)});return I}document.addEventListener("click",e=>{const t=e.target.closest("[data-pack]");if(!t)return
;const{pack:n,id:s}=t.dataset;try{if(n==="cancel"){A=null;a();return}if(t.closest("#pack-form")){if(A?.action==="edit")K(n,s,t);else if(A?.action==="handoff")Q(n,A.id,A);return}
const e=p();if(["add","edit","handoff"].includes(n))return V(n,e,s);Q(n,s??(e.trip?.stop||0))}catch(e){G(e,A)}});document.addEventListener("change",e=>{const t=e.target
;if(t.id==="pack-place")return Q("place",t.value);if(!t.closest("#pack-form")||!A)return;if(t.name==="target"){A.scope=A.target=t.value;B()}
if(t.name==="to")l("#pack-preview").innerHTML=R(p(),t.value)});document.addEventListener("submit",async e=>{if(e.target.id!=="pack-form"||!A)return;e.preventDefault()
;const t=e.target,n=t.querySelector("[type=submit]"),s=A;if(!n||n.disabled)return;const i=new FormData(t);if(s.action==="edit"&&s.screen==="detail"){try{H(i)}catch(e){G(e,s)}return
}n.disabled=true;await Q(s.action,s.action==="edit"?s.draft:s.action==="add"?i.get("item"):i.get("to"),s);n.disabled=false});return{view:_,leave(){C=false;A=null}}}
