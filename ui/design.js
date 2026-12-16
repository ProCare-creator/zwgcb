// A design is the action in the existing checklist. This layer only holds
// uncommitted form values. A source is always a pointer into the journal.
const design=(()=>{
  const model=()=>checklist.model;
  const now=()=>model().current();
  const list=s=>model().rules(s);
  const find=(s,id)=>list(s).find(r=>r.id===id);
  const scopeName=(s,key)=>key==='fixed'?'所有出行':model().place(s,key)?.name||'原场景已移除';
  const moment=k=>k==='leave'?'离开时':k==='before'?'出门前':'选择时机';
  const where=(s,r)=>esc(scopeName(s,r.scope))+' · '+moment(r.kind);
  const dateOf=t=>t?dayKey(new Date(t)):'';
  const dateText=t=>t?md(dateOf(t)):'';
  const label={event:'单件复盘',day:'每日复盘',hyp:'假设'};
  const names={original:'原模板',unlink:'移除关联',save:'保存',create:'创建',add:'加入清单',edit:'修改',pause:'停用',resume:'恢复',link:'关联来源',keep:'继续保留',move:'调整顺序',rename:'改名',up:'上移',down:'下移'};
  const svg=d=>'<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6"><path d="'+d+'"/></svg>';
  const right=svg('m9 5 7 7-7 7'), left=svg('m15 5-7 7 7 7'), add=svg('M5 12h14M12 5v14');
  const tick=svg('m5 13 4 4L19 6');
  const btn=(act,text,key='',cls='',attrs='')=>'<button type="button" data-ds="'+act+'" data-key="'+esc(key)+'" class="'+cls+'" '+attrs+'>'+text+'</button>';
  const note=text=>'<p class="design-soft">'+text+'</p>';
  const title=text=>'<h2>'+text+'</h2>';
  const sub=text=>'<h3>'+text+'</h3>';
  const enc=encodeURIComponent;
  const params=()=>new URLSearchParams(location.hash.split('?')[1]);
  const routeFor=(id,ws='')=>'rule='+enc(id)+(ws?'&from='+enc(ws):'');
  const open=q=>{const h='#design'+(q?'?'+q:''); if(location.hash===h)render(true);else location.hash=h;};
  const week=ws=>open('week='+enc(weekStart(validDate(ws)?ws:dayKey())));
  const shell=(head,body,foot='',cls='')=>'<section class="design-page '+cls+'"><header>'+head+'</header><div class="design-scroll" tabindex="-1">'+body+'</div>'+
    '<p class="design-error" role="alert" hidden></p>'+(foot?'<footer>'+foot+'</footer>':'')+'</section>';
  const heading=(text,extra='',back='设计',q='')=>btn('back',left+back,q)+'<h1>'+text+'</h1>'+(extra||'<i></i>');
  const toWeek=ws=>ws?'week='+enc(ws):'';

  const version=r=>JSON.stringify([r.updatedAt,r.scope,r.kind,r.index,r.name,r.off,r.sources]);
  let busy=false, notice=null, draft=null, confirmOp=null, staleSource=false;
  const cacheKey='stream20-design-draft';
  function saved(){
    try{return JSON.parse(draftStore.getItem(cacheKey)||'null');}catch{return null;}
  }
  function erase(token){
    if(draft?.token===token)draft=null;
    try{if(saved()?.token===token)draftStore.removeItem(cacheKey);}catch{}
  }
  function detach(d){
    // Only an independently entered action (or a rule being edited) may survive a deleted source.
    if(!d.id&&!d.customName)d.name='';
    d.sources=[];delete d.basis;d.removed=true;
  }
  function forget(ref){
    const matches=d=>d?.sources?.some(p=>p.id===ref.id&&p.type===ref.type);
    if(matches(draft))detach(draft);
    const cached=saved();
    if(matches(cached)){
      detach(cached);
      try{draftStore.setItem(cacheKey,JSON.stringify(cached));}
      catch{try{draftStore.removeItem(cacheKey);}catch{}}
    }
  }
  const sourceText=ref=>{
    const doc=ref&&reviewSource(ref);
    return (doc?.raw||doc)?.nextThen?.trim()||'';
  };
  function remember(){
    if(!draft)return;
    // Keep the editable action together with the place and moment from that same proposal.
    try{draftStore.setItem(cacheKey,JSON.stringify(draft));}
    catch{toast('草稿暂留在这一页，浏览器没有保存它。');}
  }
  function recover(token){
    if(draft?.token===token)return draft;
    const d=saved();
    if(d?.token!==token||!Array.isArray(d.sources))return null;
    // A legacy draft without its own action or revision requires confirmation too.
    if(d.name===undefined)d.name='';
    else if(!d.basis&&d.sources.length)d.customName=true;
    if(d.sources.some(x=>!reviewSource(x))){detach(d);draft=d;remember();}
    return draft=d;
  }
  function prefill(s,ref){
    const doc=ref&&reviewSource(ref), raw=doc?.raw||doc;
    const clause=(raw?.nextIf||'').trim();
    const leave=/离开|临走|离馆|离校|走出/.test(clause);
    const before=/出门|出发|离家/.test(clause);
    const matches=model().enabled(s.places).filter(p=>clause.includes(p.name));
    const scope=matches.length===1?matches[0].id:matches.length===0&&/所有出行|每次出门|每次出发/.test(clause)?'fixed':'';
    return {scope,kind:leave!==before?(leave?'leave':'before'):'',name:sourceText(ref),sources:ref?[ref]:[]};
  }
  // Only the action input, a revision and non-private selection metadata go in the draft.
  // Do not snapshot a private journal entry, hypothesis or evidence in the checklist.
  function basis(s,ref){
    const doc=reviewSource(ref), {scope,kind}=prefill(s,ref);
    return {rev:doc.reviewRevision||doc.updated||doc.edited||doc._t||doc.at||'legacy',
      scope,kind,place:scope?scopeName(s,scope):''};
  }
  function comparison(s,d){
    if(d.removed)return {removed:true};
    const ref=d.sources[0];
    if(!ref)return null;
    if(!reviewSource(ref))return {removed:true};
    const current=basis(s,ref), previous=d.basis;
    const fresh=prefill(s,ref);
    if(previous&&JSON.stringify(previous)===JSON.stringify(current)&&
      (d.customName||d.id||d.name===fresh.name))return null;
    return {current,fresh,ref};
  }
  function compareView(s,d,change){
    const {removed,current,fresh,ref}=change;
    const own=d.customName||d.customKind||d.customScope;
    const place=key=>!key?'待选地点':scopeName(s,key);
    const desc=x=>esc(place(x.scope))+' · '+moment(x.kind)+'<br>'+esc(x.name||'尚未填写动作');
    const intro=removed?'原记录已删除':!d.basis?'旧草稿缺少来源版本':(label[ref.type]||'原记录')+'有变动';
    const changed=[];
    if(!removed){
      if(current.scope!==d.basis?.scope||current.place!==d.basis?.place)changed.push('地点');
      if(current.kind!==d.basis?.kind)changed.push('时机');
      if(!d.id&&fresh.name!==d.name)changed.push('动作');
    }
    const diff=removed?'不会带回原文。可以把余下内容另存为独立提醒。':
      (changed.length?'请重新核对'+changed.join('、')+'。':'请重新核对这条提醒。');
    const latest=removed?'':ref.type==='hyp'?'<p><small>当前假设</small><br>'+esc(hypText(reviewSource(ref)))+'</p>':
      '<p><small>按最新复盘</small><br>'+desc(fresh)+'</p>';
    return '<section class="ds-compare" role="alert"><strong>'+intro+'</strong>'+note(diff)+
      '<p><small>草稿'+(own?' · 你修改过':'')+'</small><br>'+desc(d)+'</p>'+latest+
      '<div class="ds-between">'+btn('keep-draft',removed?'转为独立草稿':'沿用草稿','','ds-link')+
      (!removed&&ref.type!=='hyp'?btn('use-source','改用新版','','ds-link'):'')+'</div></section>';
  }
  function start(ref,r,ws=''){
    const s=now();
    if(ref&&!reviewSource(ref))return toast('原记录已移除。');
    const cached=draft||saved();
    if(ref&&!r&&!cached?.id&&cached?.sources?.some(x=>x.type===ref.type&&x.id===ref.id)){
      open('draft='+enc(cached.token));return;
    }
    const token=newId();
    const values=r?{id:r.id,scope:r.scope,kind:r.kind,name:r.name,index:r.index,base:version(r),sources:ref?[ref]:[]}:prefill(s,ref);
    draft={...values,token,ws,...(ref?{basis:basis(s,ref)}:{})};
    remember();
    open('draft='+enc(token));
  }
  function sourceInfo(ref,i){
    const x=reviewSource(ref);
    if(!x||staleSource)return note(staleSource?'原记录在另一页有变动，刷新后查看。':'原记录已移除。');
    const date=ref.type==='day'?ref.id.slice(0,10):x.date;
    const fact=ref.type==='event'?(x.facts||x.title):ref.type==='day'?(x.raw?.C?.fact||x.raw?.q1):hypText(x);
    const hyp=ref.type==='event'?x.Dres?.hid:x.D?.hid;
    const jump=(type,text)=>btn('source',text+right,type,'ds-link','data-index="'+i+'"');
    return '<div class="ds-source"><div class="ds-between"><span>'+(validDate(date)?md(date)+' · ':'')+label[ref.type]+'</span>'+
      jump(ref.type,ref.type==='hyp'?'查看假设':'查看原始复盘')+'</div>'+
      (typeof fact==='string'&&fact?'<p>'+esc(trunc(fact,130))+'</p>':'')+
      (hyp&&S.hyps[hyp]?'<div class="ds-between"><span>关联假设</span>'+jump('linked','查看假设')+'</div><p>'+esc(trunc(hypText(S.hyps[hyp]),120))+'</p>':'')+'</div>';
  }
  function countChecks(s,ws){
    const end=ws&&addDays(ws,7), counts=new Map();
    function addCheck(stop,trip,phase){
      if(!stop||!stop.day||(ws&&(stop.day<ws||stop.day>=end)))return;
      for(const row of stop.actions||[]){
        const stats=counts.get(row.id)||{total:0,done:0,rows:[]};
        const yes=stop.checked?.includes(row.id)||false;
        stats.total++;if(yes)stats.done++;
        const key=trip?.id&&trip!==s.trip?'checkNote:'+JSON.stringify([trip.id,phase,stop.stop||0,row.id]):'';
        stats.rows.push({key,day:stop.day,place:stop.name,text:row.name,yes,phase});
        counts.set(row.id,stats);
      }
    }
    for(const trip of [...(S.meta.tripHistory?.trips||[]),s.trip].filter(Boolean)){
      addCheck(trip.before,trip,'before');
      for(const stop of trip.stops||[])addCheck(stop,trip,'leave');
    }
    if(s.trip)addCheck({day:s.trip.stationDay,name:s.trip.name,actions:s.trip.actions,checked:s.checked},null,'leave');
    else if(s.packing)addCheck({...s.packing,checked:s.checked},null,'before');
    return counts;
  }
  const countLine=a=>a?'进入检查 '+a.total+' 次 · 已勾选 '+a.done+' 次':'还没有对应的检查记录';
  // Optional, first-person feedback is separate from the immutable trip.
  function resultRow(x){
    const feedback=x.key&&S.meta[x.key]?.text;
    return '<article class="ds-observation"><small>'+md(x.day)+' · '+esc(x.place)+' · '+moment(x.phase)+' · '+(x.yes?'已勾选':'未勾选')+'</small>'+
      '<p>'+esc(x.text)+'</p>'+(feedback?'<p class="ds-result">'+esc(feedback)+'</p>':'')+
      (x.key?btn('observe',feedback?'修改结果':'记下这次的结果',x.key,'ds-link'):'')+'</article>';
  }
  function past(s){
    const rows=[...countChecks(s).values()].flatMap(a=>a.rows).filter(x=>x.key).sort((a,b)=>b.day.localeCompare(a.day));
    return shell(heading('过往检查'),note('这里保留每次出行结束时的动作原文。只有你写下的结果会记在这里。')+
      (rows.map(resultRow).join('')||note('还没有已结束的出行。')));
  }
  function observe(key){
    const prev=S.meta[key]?.text||'';
    openJournalDialog('<div class="ds-note"><h2>这次有什么变化？</h2><p>可以留下一句事实，也可以暂时不判断。</p>'+
      '<textarea id="ds-feedback" rows="3" aria-label="这次的结果" placeholder="例如，回头时外套还在椅背上。">'+esc(prev)+'</textarea>'+
      '<div role="alert"></div><div>'+btn('close-note','取消')+btn('write-note','保存结果',key,'btn')+'</div>'+
      (prev?'<p>清空后保存可移除这次结果。</p>':'')+'</div>');
    $('#ds-feedback').focus();
  }
  async function record(key){
    const text=$('#ds-feedback').value.trim();
    if(!text&&!S.meta[key]){jClose();return;}
    busy=true;
    try{
      await journalWrite([['meta',key,text?{text}:undefined]]);
      jClose();render(true);
      const history=$('.design-detail details');
      if(history)history.open=true;
      const link=Array.from(document.querySelectorAll('.design-scroll [data-ds=observe]')).find(x=>x.dataset.key===key);
      link?.closest('article')?.scrollIntoView({block:'nearest'});
      toast(text?'已记下这次的结果。':'已移除这次的结果。');
    }catch(e){
      $('.ds-note [role=alert]').textContent=e.message.includes('另一个页面')?e.message:'未能保存，内容仍在这里。';
    }finally{busy=false;}
  }
  function overview(s,rules){
    const active=r=>!r.off&&!r.sceneOff;
    const paused=rules.filter(r=>!active(r));
    const regular=rules.filter(active);
    const group=(heading,rows)=>rows.length?sub(heading)+rows.map(r=>btn('detail','<span><small>'+where(s,r)+(r.sceneOff?' · 场景停用':'')+'</small>'+esc(r.name)+'</span>'+right,r.id,'ds-row')).join(''):'';
    const scopes=[{id:'fixed',name:'所有出行',items:s.fixed},...s.places];
    const scenes=scopes.map(p=>{
      const items=p.items.filter(x=>!x.off),n=items.filter(x=>model().item(s,x.id).kind==='thing').length;
      return btn('template','<span>'+esc(p.name)+'</span><small>'+(p.off?'已停用':n+' 件物品 · '+(items.length-n)+' 个动作')+'</small>'+right,p.id,'ds-place');
    }).join('');
    const d=draft||saved();
    const resume=d?btn('draft','继续上次未提交的设计'+right,d.token,'ds-link'):'';
    const management='<div class="ds-between">'+btn('recent','看看最近的设计'+right,weekStart(dayKey()),'ds-link')+btn('past','过往检查'+right)+'</div>';
    return shell('<h1>设计</h1>'+btn('new',add+'新建设计','','ds-link'),
      resume+group('来自复盘与假设',regular.filter(r=>r.sources.length))+group('自己添加',regular.filter(r=>!r.template&&!r.sources.length))+
      sub('场景清单')+scenes+note('点场景管理物品与动作。固定项会加入每次出行。')+
      group('模板动作',regular.filter(r=>r.template&&!r.sources.length))+group('暂时停用',paused)+management,'','design-overview');
  }
  function effect(s,r,op){
    const relevant=r.scope==='fixed'||s.scene===r.scope;
    const frozen=r.kind==='before'?(s.trip||relevant&&(s.packing||s.checked.length||s.skipped.length)):s.trip&&relevant;
    const when=r.kind==='before'?'下次开始出门核对':r.scope==='fixed'?'生成下一站清单':'下次前往'+scopeName(s,r.scope);
    return (op==='pause'?'已停用':op==='remove'?'已删除':op==='resume'?'已恢复':op==='link'?'已使用已有规则':'已保存')+
      (r.sceneOff?'。场景恢复后才会出现。':frozen?'。本次核对不变，'+when+'时生效。':'。'+(s.trip?'本站核对不变。':r.kind==='leave'?'下次前往'+(r.scope==='fixed'?'各站':scopeName(s,r.scope))+'时生效。':''));
  }
  function detail(s,r,ws){
    if(!r)return shell(heading('行为设计'),note('此规则已移除，过去的核对仍保留。'));
    const history=r.history||[], stats=countChecks(s).get(r.id);
    const paused=r.off?'已停用':r.sceneOff?'场景已停用':'使用中';
    const origin=r.sources.map(sourceInfo).join('')||note(r.template?'场景模板':r.origin==='source'?'原来源已移除':'自己创建');
    const h='<details><summary>修改历史'+right+'</summary>'+history.slice().reverse().map(x=>'<p><small>'+dateText(x.at)+' · '+(names[x.op]||'更新')+' · '+where(s,x)+'</small><br>'+esc(x.name)+(Number.isInteger(x.index)?' · 第 '+(x.index+1)+' 个动作':'')+'</p>').join('')+
      (!history.length?note('还没有修改。'):'')+'</details>';
    const seen=stats?'<details><summary>'+countLine(stats)+right+'</summary>'+stats.rows.slice().reverse().map(resultRow).join('')+'</details>':note(countLine(stats));
    const msg=notice?.id===r.id?'<p class="design-notice" role="status">'+tick+esc(notice.text)+'</p>':'';
    const ask=confirmOp?.id===r.id?confirmation(s,r,confirmOp.op):'';
    return shell(heading('行为设计',btn('edit','修改',r.id,'ds-link'),ws?'本周':'设计',toWeek(ws)),
      msg+'<div class="ds-hero"><small>'+where(s,r)+'　·　'+paused+'</small>'+title(esc(r.name))+'</div>'+
      sub('来源')+origin+sub('核对记录')+seen+h,
      ask||btn('remove','删除',r.id,'ds-danger')+btn(r.off?'resume':'pause',r.off?'恢复使用':'暂停使用',r.id,'ds-outline'),'design-detail');
  }
  function confirmation(s,r,op){
    const what={remove:'删除',pause:'停用',resume:'恢复'}[op];
    return '<div class="ds-ask"><p>'+what+'后，今后的「'+where(s,r)+'」'+(op==='resume'?(r.sceneOff?'在恢复场景后会':'会'):'不再')+'列出此动作。已开始的核对、背包和历史不变。</p>'+
      '<div class="ds-between">'+btn('cancel','取消')+btn('confirm','确认'+what,r.id,'ds-primary')+'</div></div>';
  }
  function weekly(s,rules,ws){
    const end=addDays(ws,6), stats=countChecks(s,ws);
    const inWeek=t=>t&&dateOf(t)>=ws&&dateOf(t)<=end;
    const rows=rules.filter(r=>stats.has(r.id)||((!r.createdAt||dateOf(r.createdAt)<=end)&&(!r.template||r.sources.length||inWeek(r.createdAt)))).sort((a,b)=>(b.createdAt||0)-(a.createdAt||0));
    const html=rows.map(r=>'<article><small>'+where(s,r)+(inWeek(r.createdAt)?' · 本周新增':'')+(r.off||r.sceneOff?' · 已停用':'')+'</small>'+
      btn('detail',esc(r.name)+right,r.id,'ds-name')+note(countLine(stats.get(r.id)))+
      (confirmOp?.id===r.id?confirmation(s,r,confirmOp.op):'<div class="ds-between">'+(inWeek(r.keptAt)?'<small>本周已保留</small>':btn('keep','继续保留',r.id,'ds-link'))+
        btn('edit','修改',r.id)+btn(r.off?'resume':'pause',r.off?'恢复使用':'暂停使用',r.id)+'</div>')+'</article>').join('');
    return shell(heading('最近的设计',btn('back','设计',''),'周回顾','@week'),'<small>'+md(ws)+' — '+md(end)+'</small>'+title('这条提醒，现在还需要吗？')+
      note('勾选只表示确认。没有出现，可能是这周没去那里。')+(html||note('本周还没有新的设计或检查。')),'','design-week');
  }

  function preview(s,d){
    if(!d.scope||!d.kind)return note('选好场景和时机，就能看到插入位置。');
    if(!d.name.trim())return note('写一句检查动作，预览它在清单中的位置。');
    const rows=model().preview(s,d,s.scene);
    const n=list(s).filter(r=>r.id!==d.id&&r.scope===d.scope&&r.kind===d.kind).length;
    const i=Math.min(n,d.index??n);
    const candidates=model().similar(s,d), exact=candidates.some(r=>r.exact);
    const move=n?btn('up',svg('M12 20V4m-6 6 6-6 6 6'),'','ds-move','aria-label="上移一个动作" '+(!i?'disabled':''))+
      btn('down',svg('M12 4v16m-6-6 6 6 6-6'),'','ds-move','aria-label="下移一个动作" '+(i===n?'disabled':'')):'';
    const matches=candidates.map(r=>{
      const why=r.exact?(r.scope==='fixed'?'通用规则已包含':d.scope==='fixed'?'此地点有相同动作，修改已有规则可扩大范围':'相同动作'):r.previous?'与曾用文字一致':r.sameSource?'来自同一记录':'文字相近';
      return '<article class="ds-match"><small>'+why+' · '+where(s,r)+(r.off?' · 已停用':'')+'</small><p>'+esc(r.name)+'</p><div class="ds-between">'+
        (r.sceneOff?note('场景已停用'):btn('use',r.off?'恢复已停用规则':'使用已有规则',r.id,'ds-link'))+
        btn('revise','修改已有规则',r.id)+'</div></article>';
    }).join('');
    const scene=d.scope==='fixed'?s.scene:d.scope;
    const position=exact?'':move;
    const lis=rows.map(x=>'<li'+(x.draft?' class="ds-insert"':'')+'><i></i><span>'+esc(x.name)+'</span>'+(x.draft?position:'')+'</li>').join('');
    const head=esc(scopeName(s,scene))+' · '+moment(d.kind)+'核对';
    return (matches?'<section class="ds-matches">'+matches+(d.sources.length?note('使用或修改已有规则会关联这份来源，保留其他来源。'):'')+'</section>':'')+
      '<div class="design-preview"><h3>'+head+'</h3><ul>'+lis+'</ul>'+
      note((d.scope==='fixed'?'以此站为例。':'')+'按模板和当前计划预览，实际物品随背包变化。'+(rows.length>=15?'清单已较长，可以先简化相近的动作。':''))+'</div>';
  }
  function editor(s,d){
    if(!d)return shell(heading('设计'),note('这份草稿已提交或被放弃。'));
    const ref=d.sources[0],old=d.id&&find(s,d.id);
    if(d.id&&!old)return shell(heading('设计'),note('这条设计已被移除，无法继续修改。'),btn('abandon','放弃草稿'));
    if(ref&&staleSource)return shell(heading('设计'),note('另一页刚修改了记录，请刷新后核对来源。'),btn('abandon','放弃草稿')+btn('reload','刷新后核对','','ds-primary'));
    const available=[{id:'fixed',name:'所有出行'},...s.places.filter(p=>!p.off||p.id===old?.scope)];
    if(!available.some(x=>x.id===d.scope))d.scope='';
    const options=available.map(p=>'<option value="'+esc(p.id)+'" '+(p.id===d.scope?'selected':'')+'>'+esc(p.name)+(p.off?'（停用）':'')+'</option>').join('');
    const kind=k=>btn('kind',moment(k),k,'','aria-pressed="'+(d.kind===k)+'"');
    const title=old?'修改动作':ref?'下次提醒我':'新建设计';
    const hint=ref?(ref.type==='hyp'?'来自假设':label[ref.type]+'已保存'):'';
    const head='<h1>'+title+'</h1><small>'+hint+'</small>';
    const change=comparison(s,d);
    const body=(change?compareView(s,d,change):'')+'<div class="ds-grid"><label>适用场景<select id="design-scope"><option value="">请选择地点</option>'+options+'</select></label>'+
      '<div><span>出现时机</span><div class="ds-kind">'+kind('before')+kind('leave')+'</div></div></div>'+
      '<label class="ds-write">提醒自己做什么<textarea id="design-name" rows="2" placeholder="例如，回头看一眼椅背">'+esc(d.name)+'</textarea></label>'+
      note('这是检查动作，不会放进背包。'+(old?.off?'保存后仍停用。':''))+
      '<div id="design-result">'+(change?'':preview(s,d))+'</div>'+
      (!old&&!ref?btn('things','需要携带物品？去编辑清单'+right,d.scope||s.scene,'ds-link'):'');
    return shell(head,body,btn('abandon',old?'取消修改':'放弃创建')+
      (change?btn('to-compare','先核对来源','','ds-outline'):btn('save',saveText(s,d),'','ds-primary')),'design-edit');
  }
  function saveText(s,d){
    const matches=d.scope&&d.kind&&d.name.trim()?model().similar(s,d):[];
    return matches.some(r=>r.exact)?'查看相同动作':d.id?'确认修改':matches.length?'仍然单独创建':'确认加入清单';
  }
  function view(){
    if(!ready||!checklist)return '<p>正在打开清单…</p>';
    try{
      const s=now(),q=params();
      const ws=validDate(q.get('from'))?q.get('from'):'';
      if(q.has('past'))return past(s);
      if(q.has('draft'))return editor(s,recover(q.get('draft')));
      if(q.has('rule'))return detail(s,find(s,q.get('rule')),ws);
      if(validDate(q.get('week')))return weekly(s,list(s),q.get('week'));
      return overview(s,list(s));
    }catch(e){return shell('<h1>设计</h1>',note('这份清单暂时无法展示。原记录已保留。'));}
  }
  function updatePreview(){
    const s=now(),d=draft;
    remember();
    document.querySelectorAll('[data-ds=kind]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.key===d.kind)));
    const change=comparison(s,d);
    if(change){
      const zone=$('.ds-compare');
      if(zone)zone.outerHTML=compareView(s,d,change);else render(true);
      return;
    }
    $('#design-result').innerHTML=preview(s,d);
    $('[data-ds=save]').textContent=saveText(s,d);
    $('.design-error').hidden=true;
  }
  function sourceChecks(refs){
    const checks=[];
    for(const ref of refs){
      if(!reviewSource(ref)||staleSource)throw Error('原记录已改变，请刷新后重新确认。');
      const col={event:'events',day:'days',hyp:'hyps'}[ref.type],id=ref.type==='day'?ref.id.slice(0,10):ref.id;
      checks.push([col,id,S[col][id]]);
    }
    return checks;
  }
  async function commit(op,data,fromEditor=false){
    if(busy)return;
    const s=now(), prev=data.id&&find(s,data.id);
    const q=params(),ws=q.get('week')||q.get('from')||(fromEditor&&draft.ws)||'';
    const base=location.hash, d=fromEditor?draft:null;
    if(d&&comparison(s,d))throw Error('请先核对来源变化。');
    if(d?.id && op==='save'&&(!prev||d.base!==version(prev)))throw Error('这条设计已经改过。请放弃旧稿，核对最新内容后再编辑。');
    if(op==='save'&&(!data.kind||!data.scope))throw Error('请先选择地点和出现时机。');
    const next=model().design(s,op,data);
    const oldIds=new Set(list(s).map(r=>r.id));
    const r=op==='remove'?prev:prev?find(next,prev.id):list(next).find(x=>!oldIds.has(x.id));
    const checks=sourceChecks(data.sources||[]);
    busy=true;
    try{
      if(next!==s)await journalWrite([['meta',checklistKey,next]],checks,d?[[cacheKey]]:[]);
      notice={id:r.id,text:effect(s,r,op)};
      confirmOp=null;
      if(d)erase(d.token);
      if(location.hash!==base||form)return;
      if(op==='remove'){open(toWeek(ws));toast(notice.text);}
      else if(q.get('week')||op==='keep'){
        render(true);
        toast(op==='keep'?'已保留，检查方式不变。':notice.text);
      }else if(q.get('rule')===r.id)render(true);
      else open(routeFor(r.id,ws));
    }finally{busy=false;}
  }
  function report(e){
    const msg=/另一个页面|记录已经改变|请选择|请先|已停用|相同动作|已经改过|请写下|已改变|刷新|请检查/.test(e.message)?e.message:'本机保存失败，输入仍在，请重试。';
    const el=$('.design-error');
    if(!el)return toast(msg);
    el.textContent=msg;el.hidden=false;
  }
  async function dispatch(el){
    const {ds:a,key:k}=el.dataset;
    if(busy)return;
    const q=params(),ws=q.get('week')||q.get('from')||'';
    const s=now(),d=draft;
    if(a!=='confirm')confirmOp=null;
    notice=null;
    if(a==='back'){
      if(k==='@week'){ui.weekKey=ws;location.hash='week';}
      else open(k);
    }else if(a==='draft')open('draft='+enc(k));
    else if(a==='reload')location.reload();
    else if(a==='to-compare')$('.ds-compare')?.scrollIntoView({block:'start'});
    else if(a==='keep-draft'||a==='use-source'){
      const change=comparison(s,d);
      if(!change||staleSource&&d.sources.length)return render(true);
      if(change.removed){if(d.sources.length)detach(d);delete d.removed;}
      else{
        d.basis=change.current;
        if(a==='use-source'){
          Object.assign(d,change.fresh);
          delete d.index;delete d.customName;delete d.customKind;delete d.customScope;
        }else if(!d.id)d.customName=d.name!==change.fresh.name;
      }
      remember();render(true);
      if($('.design-scroll'))$('.design-scroll').scrollTop=0;
    }
    else if(a==='past')open('past=1');
    else if(a==='observe')observe(k);
    else if(a==='close-note')jClose();
    else if(a==='write-note')await record(k);
    else if(a==='template'||a==='things')checklist.openEditor(k);
    else if(a==='recent')week(k);
    else if(a==='new')start();
    else if(a==='detail')open(routeFor(k,ws));
    else if(a==='edit'||a==='revise')start(a==='revise'?d.sources[0]:null,find(s,k),ws);
    else if(a==='source'){
      const ref=find(s,q.get('rule')).sources[Number(el.dataset.index)];
      if(staleSource)throw Error('原记录有改动，请刷新。');
      const doc=reviewSource(ref);
      openDesignSource(k==='linked'?{type:'hyp',id:doc?.Dres?.hid||doc?.D?.hid}:ref);
    }else if(a==='abandon'){
      const target=d.id?routeFor(d.id,d.ws):toWeek(d.ws);
      erase(d.token);open(target);
    }else if(a==='kind'){
      if(d.kind!==k){d.kind=k;d.customKind=true;delete d.index;updatePreview();}
    }else if(a==='up'||a==='down'){
      const n=list(s).filter(r=>r.id!==d.id&&r.scope===d.scope&&r.kind===d.kind).length;
      d.index=Math.max(0,Math.min(n,(d.index??n)+(a==='up'?-1:1)));
      updatePreview();$('.ds-insert')?.scrollIntoView({block:'nearest'});
    }else if(a==='save'){
      if(d.scope&&d.kind&&model().similar(s,d).some(r=>r.exact)){
        $('.ds-match')?.scrollIntoView({block:'center'});return;
      }
      await commit('save',d,true);
    }else if(a==='use'){
      const r=find(s,k);
      await commit(r.off?'resume':'link',{id:k,sources:d.sources},true);
    }else if(a==='keep')await commit(a,{id:k});
    else if(['pause','resume','remove'].includes(a)){
      confirmOp={op:a,id:k,hash:location.hash};render(true);
      $('.ds-ask')?.scrollIntoView({block:'nearest'});
    }else if(a==='cancel')render(true);
    else if(a==='confirm'&&confirmOp?.hash===location.hash&&k===confirmOp.id)await commit(confirmOp.op,{id:k});
  }
  document.addEventListener('click',e=>{
    const el=e.target.closest('[data-ds]');
    if(!el||!el.isConnected)return;
    e.preventDefault();dispatch(el).catch(report);
  });
  document.addEventListener('input',e=>{
    if(e.target.id==='design-name'&&draft){draft.name=e.target.value;draft.customName=true;updatePreview();}
  });
  document.addEventListener('change',e=>{
    if(e.target.id==='design-scope'&&draft){draft.scope=e.target.value;draft.customScope=true;delete draft.index;updatePreview();}
  });
  let scroll=0, pageHash='';
  document.addEventListener('stream20:before-render',()=>{scroll=$('.design-scroll')?.scrollTop||0;});
  document.addEventListener('stream20:render',()=>{
    if(pageHash===location.hash&&$('.design-scroll'))$('.design-scroll').scrollTop=scroll;
    pageHash=location.hash;
    if(confirmOp&&confirmOp.hash!==pageHash)confirmOp=null;
  });
  window.addEventListener('storage',e=>{
    if(e.key!==scopedKey('stream20-source-change'))return;
    try{if(JSON.parse(e.newValue)?.removed)return;}catch{}
    staleSource=true;
    if(route==='design'&&!form)render(true);
  });
  return {view,start,week,forget};
})();
