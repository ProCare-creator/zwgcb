function checklistModel(e){const t="摸到钥匙和校园卡";const n=()=>({scene:0,places:[{name:"图书馆",items:[t,"电脑装进包里","充电器和线都带上"]},{name:"实验室",items:[t,"电脑和充电器","实验记录本"]},{name:"教室",
items:[t,"课本和笔记本","笔袋"]}],extra:[],checked:[],skipped:[],leaving:false});const s=e=>typeof e==="string"&&e.trim().length>0;const a=e=>Array.isArray(e)&&e.every(s);function c(){
const t=e();if(t===undefined)return n()
;if(!t||!Number.isInteger(t.scene)||!Array.isArray(t.places)||!t.places[t.scene]||!t.places.every(e=>e&&s(e.name)&&a(e.items)&&e.items.length)||!a(t.extra)||!a(t.checked)||!a(t.skipped)||typeof t.leaving!=="boolean"){
throw Error("这份清单格式异常，原记录已保留。")}return t}const i=e=>[...new Set([...e.places[e.scene].items,...e.extra])];const r=e=>i(e).filter(t=>!e.leaving||!e.skipped.includes(t))
;const l=e=>r(e).filter(t=>!e.checked.includes(t)&&!e.skipped.includes(t));const o=(e,t)=>e.includes(t)?e.filter(e=>e!==t):[...e,t];function p(e,t,n){const s={...e}
;if(t==="check"||t==="skip"){if(!r(e).includes(n)||e.leaving&&t==="skip")return e;s.checked=t==="check"?o(e.checked,n):e.checked.filter(e=>e!==n)
;s.skipped=t==="skip"?o(e.skipped,n):e.skipped.filter(e=>e!==n)}else if(t==="confirm"){if(l(e).length)return e;s.leaving=!e.leaving;s.checked=[];if(e.leaving){s.skipped=[]
;s.extra=[]}}else if(e.leaving){return e}else if(t==="add"){const t=n.trim();if(!t)throw Error("写下这次要带的物品。");if(i(e).includes(t))throw Error("这件已经在清单里了。");s.extra=[...e.extra,t]
}else if(t==="place"||t==="edit"){if(t==="place"){if(!Number.isInteger(n)||!e.places[n]||n===e.scene)return e;s.scene=n}else{const t=n.name.trim()
;const a=[...new Set(n.text.split(/\r?\n/).map(e=>e.trim()).filter(Boolean))];if(!t||!a.length)throw Error("请填写场景名，至少保留一项物品。")
;if(e.places.some((n,s)=>s!==e.scene&&n.name===t))throw Error("这个场景名已经用了。");s.places=e.places.map((n,s)=>s===e.scene?{name:t,items:a}:n);s.extra=e.extra.filter(e=>!a.includes(e))}
const a=new Set(i(s));s.checked=e.checked.filter(e=>a.has(e));s.skipped=e.skipped.filter(e=>a.has(e))}else return e;return s}return{current:c,items:r,pending:l,update:p}}
function createChecklist({read:e,write:t,esc:n,toast:s,openJournalDialog:a,jClose:c,md:i,wdOf:r,ymd:l}){const o=e=>document.querySelector(e)
;const{current:p,items:d,pending:u,update:f}=checklistModel(e)
;const m=(e,t="")=>'<svg class="'+t+'" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+e+'"/></svg>'
;const k=m("M4 16 16 4a2.8 2.8 0 0 1 4 4L8 20l-5 1zM14 6l4 4");const h=m("M4 12h16m-6-6 6 6-6 6");const g=m("m5 12 4 4 10-10")
;const v=m("M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 0-6 0 3 3 0 0 0 6 0")
;const b=(e,t,n="")=>'<button type="button" class="pack-'+e+'" data-pack="'+e+'" '+n+">"+t+"</button>";let w=false;function x(e){const t=n(e.places[e.scene].name)
;if(e.leaving)return'<span class="pack-place">'+v+"<span>"+t+"</span></span>"
;const s=e.places.map((t,s)=>'<option value="'+s+'"'+(e.scene===s?" selected":"")+">"+n(t.name)+"</option>").join("")
;return'<label class="pack-place">'+v+"<span>"+t+"</span>"+m("m6 9 6 6 6-6")+'<select id="pack-place" aria-label="切换场景">'+s+"</select></label>"}function y(e,t,s){
const a=e.checked.includes(t),c=e.skipped.includes(t);const i='data-index="'+s+'"';const r='<span class="pack-box">'+(a?g:c?m("M6 12h12"):"")+"</span>"
;const l=b("check",r+"<span>"+n(t)+"</span>",i+' role="checkbox" aria-checked="'+a+'" id="pack-item-'+s+'"')
;const o=e.leaving||a?"":b("skip",c?"撤销":"这次不带",i+' id="pack-skip-'+s+'" aria-pressed="'+c+'" aria-label="'+(c?"撤销这次不带":"这次不带")+"，"+n(t)+'"')
;return'<li class="pack-row '+(a?"is-checked":c?"is-skipped":w?"is-missing":"")+'">'+l+o+"</li>"}function M(){let e;try{e=p()}catch(e){return'<p role="alert">'+n(e.message)+"</p>"}
const t=l(new Date),s=u(e),a=d(e);const c='<time datetime="'+t+'">'+i(t)+" · "+r(t)+"</time>";const o=e.leaving?"":b("edit",k+"编辑清单")
;const f=e.leaving?"<span>出门前</span>"+h+"<strong>离开时核对</strong>":"<strong>出门前</strong>"+h+"<span>离开时</span>";const g=s.length?"还剩 "+s.length+" 项":"已核对完"
;const v='<div class="pack-progress" aria-hidden="true"><i style="width:'+Math.round(100*(1-s.length/(a.length||1)))+'%"></i></div>'
;const M=w&&s.length?'<p class="pack-warn" role="alert">还没核对「'+n(s[0])+"」"+(s.length>1?"等 "+s.length+" 项":"")+"。</p>":"";const E=a.map((t,n)=>y(e,t,n)).join("")
;const S=e.leaving?"":b("add",m("M5 12h14M12 5v14")+"临时加一件")
;return'<div class="pack"><div class="pack-date"><h1>今天</h1>'+c+o+"</div>"+'<section aria-labelledby="pack-title" class="pack-sheet">'+'<header><h2 id="pack-title">必看清单</h2>'+x(e)+"</header>"+'<div class="pack-stage">'+f+'<span role="status">'+g+"</span></div>"+v+M+(E?'<ul class="pack-list">'+E+"</ul>":'<p class="muted">本次没有需要带回的物品。</p>')+"<footer>"+S+b("confirm",(e.leaving?"结束本次出行":"确认出发")+h)+"</footer></section></div>"
}let E=null,S=Promise.resolve();function j(e,t){const s=t.places[t.scene],c=e==="add";E={action:e,scene:t.scene,stamp:t._t}
;const i=c?'<label>物品<input type="text" maxlength="80" name="item" placeholder="例如，雨伞" autocomplete="off" enterkeyhint="done"></label>':'<label>场景名<input type="text" name="place" maxlength="16" value="'+n(s.name)+'"></label>'+'<label>每行一项<textarea rows="5" name="lines">'+n(s.items.join("\n"))+"</textarea></label>"+'<p class="fine">只修改这个场景。新增或改名的物品需要重新勾选。</p>'
;a('<form id="pack-form"><h2>'+(c?"临时加一件":"编辑清单")+"</h2>"+i+'<p class="warn" id="pack-error" role="alert"></p><div class="row"><button class="btn" type="submit">'+(c?"加入本次":"保存清单")+"</button>"+b("cancel","取消")+"</div></form>")
;if(c)o("#pack-form input").focus()}function L(n,a,i=null){const r=async()=>{const e=p();if(i&&(i.scene!==e.scene||i.stamp!==e._t||e.leaving))throw Error("清单已更新，请关闭后重新编辑。")
;if(n==="confirm"&&a!==e.leaving)return;if(n==="confirm"&&u(e).length){w=true;if(o(".pack")){o(".pack").outerHTML=M();const e=o(".is-missing .pack-check");e?.focus({
preventScroll:true});e?.scrollIntoView({block:"nearest"})}return}const r=f(e,n,a);if(r===e)return;if(n==="confirm"||n==="place"||!u(r).length)w=false;await t(r)
;if(i&&E===i&&o("#pack-form"))c();if(n==="confirm"&&o(".pack")){window.scrollTo(0,0);s(e.leaving?"本次出行已结束，可以开始下一趟了。":"已出发，离开时记得再核对。")}};S=S.then(r).catch(t=>{
const n=o("#pack-place");if(n)n.value=String(e()?.scene??0);const a=o("#pack-error")
;if(i&&a&&E===i&&a.closest("dialog").open)a.textContent=t.message;else s(t.message||"本机保存失败，请重试。")});return S}document.addEventListener("click",e=>{
const t=e.target.closest("[data-pack]");if(!t)return;const{pack:n,index:s}=t.dataset;if(n==="cancel"){E=null;c();return}if(n==="add"||n==="edit"){j(n,p());return}
L(n,n==="confirm"?p().leaving:d(p())[Number(s)])});document.addEventListener("change",e=>{if(e.target.id==="pack-place")L("place",Number(e.target.value))})
;document.addEventListener("submit",async e=>{if(e.target.id!=="pack-form")return;e.preventDefault();const t=e.target,n=t.querySelector("[type=submit]");if(n.disabled)return
;const s=new FormData(t),a=E.action;n.disabled=true;await L(a,a==="add"?s.get("item"):{name:s.get("place"),text:s.get("lines")},E);n.disabled=false});return{view:M,leave(){w=false
;E=null}}}
