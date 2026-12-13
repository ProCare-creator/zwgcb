function createChecklist({read, write, esc, toast, openJournalDialog, jClose, md, wdOf, ymd}) {
  const $ = s => document.querySelector(s);
  const model = checklistModel(read);
  const {current,items,pending,missing,place,enabled,update} = model;
  const svg = (d,cls='') => '<svg class="'+cls+'" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>';
  const pencil = svg('M4 16 16 4a2.8 2.8 0 0 1 4 4L8 20l-5 1zM14 6l4 4');
  const arrow = svg('M4 12h16m-6-6 6 6-6 6');
  const check = svg('m5 12 4 4 10-10');
  const pin = svg('M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 0-6 0 3 3 0 0 0 6 0');
  const btn = (action,text,attrs='') => '<button type="button" class="pack-'+action+'" data-pack="'+action+'" '+attrs+'>'+text+'</button>';
  const plus = svg('M5 12h14M12 5v14');
  const ref = id => 'data-id="'+esc(id)+'"';
  const options = (choices,id) => choices.map(x=>'<option value="'+esc(x.id)+'"'+(id===x.id?' selected':'')+'>'+esc(x.name)+(x.off?'（停用）':'')+'</option>').join('');
  const choices = s => enabled(s.places).filter(x=>x.id!==s.scene);
  let highlight=false, dialog=null, saving=Promise.resolve();

  function placeLabel(s) {
    const name=esc(s.trip?.name ?? place(s).name);
    if (s.trip) return '<span class="pack-place">'+pin+'<span>'+name+'</span></span>';
    return '<label class="pack-place">'+pin+'<span>'+name+'</span>'+svg('m6 9 6 6 6-6')+
      '<select id="pack-place" aria-label="切换场景">'+options(enabled(s.places),s.scene)+'</select></label>';
  }
  function row(s,x,i) {
    const done=s.checked.includes(x.id), skip=s.skipped.includes(x.id);
    const action=s.trip ? s.trip.actions.some(a=>a.id===x.id) : x.kind==='before';
    const mark='<span class="pack-box">'+(done ? check : skip ? svg('M6 12h12') : '')+'</span>';
    const main=btn('check',mark+'<span>'+esc(x.name)+'</span>',ref(x.id)+' role="checkbox" aria-checked="'+done+'" id="pack-item-'+i+'"');
    let side='';
    if (action) side='<span class="pack-tag">动作</span>';
    else if (s.trip) side=btn('handoff','交出 / 归还',ref(x.id)+' aria-label="交出或归还，'+esc(x.name)+'"');
    else if (!done) side=btn('skip',skip?'撤销':'这次不带',ref(x.id)+' id="pack-skip-'+i+'" aria-pressed="'+skip+'" aria-label="'+(skip?'撤销这次不带':'这次不带')+'，'+esc(x.name)+'"');
    return '<li class="pack-row '+(done?'is-checked':skip?'is-skipped':highlight?'is-missing':'')+'">'+main+side+'</li>';
  }
  function needs(s) {
    const rows=missing(s);
    if (!rows.length) return '';
    return '<aside class="pack-needs"><b>本站需要，还没带</b>'+rows.map(x=>
      '<div><span>'+esc(x.name)+'</span>'+btn('acquire','已拿到',ref(x.id)+' aria-label="已拿到，'+esc(x.name)+'"')+'</div>').join('')+'</aside>';
  }
  function given(s) {
    const rows=s.trip.bag.filter(x=>x.status);
    if (!rows.length) return '';
    return '<details class="pack-given" data-ui-open="pack-given"><summary>已交出或归还 · '+rows.length+' 件</summary>'+
      rows.map(x=>'<div><span>'+esc(x.name)+' · '+(x.status==='given'?'已交出':'已归还')+'</span>'+
        btn('restore','撤销',ref(x.id)+' aria-label="撤销，'+esc(x.name)+'"')+'</div>').join('')+'</details>';
  }
  function view() {
    let s;
    try { s=current(); } catch(e) { return '<p role="alert">'+esc(e.message)+'</p>'; }
    const now=ymd(new Date()), left=pending(s), list=items(s), t=s.trip;
    const date='<time datetime="'+now+'">'+md(now)+' · '+wdOf(now)+'</time>';
    const stage=t ? '<span>第 '+t.stop+' 站</span>'+arrow+'<strong>离开时核对</strong>' : '<strong>出门前</strong>'+arrow+'<span>离开时</span>';
    const remaining=left.length?'还剩 '+left.length+' 项':'已核对完';
    const progress='<div class="pack-progress" aria-hidden="true"><i style="width:'+Math.round(100*(1-left.length/(list.length||1)))+'%"></i></div>';
    const warn=highlight && left.length ? '<p class="pack-warn" role="alert">还没核对「'+esc(left[0].name)+'」'+(left.length>1?'等 '+left.length+' 项':'')+'。</p>' : '';
    const lines=list.map((x,i)=>row(s,x,i)).join('');
    const add=btn('add',plus+(t?'途中加一件':'临时加一件'));
    const canMove=t && choices(s).length;
    const primary=canMove?'去下一站':t?'结束本次出行':'确认出发';
    return '<div class="pack'+(t?' pack-trip':'')+'"><div class="pack-date"><h1>今天</h1>'+date+btn('edit',pencil+'编辑清单')+'</div>'+
      '<section aria-labelledby="pack-title" class="pack-sheet">'+
      '<header><h2 id="pack-title">必看清单</h2>'+placeLabel(s)+'</header>'+
      '<div class="pack-stage">'+stage+'<span role="status">'+remaining+'</span></div>'+
      progress+warn+(t?needs(s):'')+(lines?'<ul class="pack-list">'+lines+'</ul>':'<p class="muted">'+(t?'没有待核对的随身物品。':'可以临时加一件，或编辑清单。')+'</p>')+
      (t?given(s):'')+'<footer>'+add+btn('confirm',primary+arrow)+'</footer>'+
      (canMove?btn('finish','结束本次出行'):'')+'</section></div>';
  }

  const title = {thing:'随身物品',before:'出门前的动作',leave:'离开时的动作'};
  const input = (name,value='',hint='',max=80) => '<input type="text" name="'+name+'" maxlength="'+max+'" value="'+esc(value)+'" placeholder="'+esc(hint)+'" autocomplete="off" enterkeyhint="done">';
  const submit = text => '<button class="btn" type="submit">'+text+'</button>';
  function show(heading,body,buttons,focus) {
    openJournalDialog('<form id="pack-form"><h2>'+esc(heading)+'</h2>'+body+
      '<p class="warn" id="pack-error" role="alert"></p><div class="pack-buttons">'+buttons+'</div></form>');
    $('#journal-dialog').scrollTop=0;
    if (focus) $('#pack-form [name="'+focus+'"]')?.focus();
  }
  function preview(s,id) {
    const t=update(s,'next',id).trip;
    const text=t.needs.length ? '<p class="pack-warn">还没带上'+t.needs.map(x=>'「'+esc(x.name)+'」').join('、')+'。</p>' : '';
    return '<p class="fine">随身带走 '+t.bag.filter(x=>!x.status).length+' 件，到下一站重新核对。</p>'+text;
  }
  function open(action,s,id) {
    const cancel=btn('cancel','取消');
    dialog={action,scene:s.scene,stamp:s._t,stop:s.trip?.stop,id};
    if (action==='edit') {
      dialog.draft=model.copy(s);
      dialog.scope=s.scene;
      dialog.target=s.scene;
      editor();
    } else if (action==='add') {
      show(s.trip?'途中加一件':'临时加一件','<label>物品'+input('item','','例如，雨伞')+'</label>'+
        (s.trip?'<p class="fine">加入随身物品，离开时还要再核对。</p>':''),submit('加入本次')+cancel,'item');
    } else if (action==='handoff') {
      const x=s.trip.bag.find(b=>b.id===id);
      show(x.name,'<p class="fine">交出或归还后，后面的站点不用再找它。本次出行结束前可撤销。</p>'+
        '<div class="pack-choice">'+btn('give','已交出')+btn('return','已归还')+(x.added?btn('undoAdd','撤销途中添加'):'')+'</div>',cancel);
    } else if (action==='next') {
      const places=choices(s);
      show('去下一站','<label>目的地<select name="to">'+options(places,places[0].id)+'</select></label>'+
        '<div id="pack-preview" aria-live="polite">'+preview(s,places[0].id)+'</div>',submit('确认前往')+cancel);
    } else if (action==='finish') {
      show('结束本次出行？','<p>已核对完第 '+s.trip.stop+' 站。结束后清除本次勾选和临时物品，保留清单模板。</p>',submit('确认结束')+cancel);
    }
  }

  // All management screens share one disposable draft. Browsing templates
  // never switches the active scene. Cancel discards even nested edits.
  function editor() {
    const d=dialog,s=d.draft,scope=d.scope;
    d.screen='list';
    const scenes=scope==='places', local=scope===d.target;
    const rows=scenes?s.places:model.members(s,scope);
    const tab=(id,name)=>btn('scope',name,ref(id)+' aria-pressed="'+(id===scope)+'"');
    const tabs='<div class="pack-tabs">'+tab('fixed','固定项')+tab(d.target,'场景项')+(s.trip?'':tab('extra','临时项'))+'</div>';
    const picker=local?'<div class="pack-picker"><select aria-label="查看场景模板" name="target">'+options(s.places,d.target)+'</select>'+btn('places','管理场景')+'</div>':'';
    const tip=scenes?'点名称改名、停用或删除。':scope==='fixed'?'每次出门都用，和场景项重复时只列一次。':
      scope==='extra'?'只用于这一趟，结束出行后清除。':s.trip?'仅修改模板，不改本次已带物品和本站核对项。':'点名称编辑，用箭头排序。';
    const html=rows.map((r,i)=>{
      const x=scenes?r:model.item(s,r.id);
      const sub=[scenes?'':title[x.kind],r.off?'已停用':''].filter(Boolean).join(' · ');
      const move=(act,path,label,disabled)=>btn(act,svg(path),ref(x.id)+' aria-label="'+label+'，'+esc(x.name)+'"'+(disabled?' disabled':''));
      return '<div class="pack-entry'+(r.off?' off':'')+'">'+btn('detail','<span>'+esc(x.name)+(sub?'<small>'+sub+'</small>':'')+'</span>',ref(x.id))+
        move('up','M12 20V4m-6 6 6-6 6 6','上移',!i)+move('down','M12 4v16m-6-6 6 6 6-6','下移',i===rows.length-1)+'</div>';
    }).join('');
    const list=html||'<p class="fine">还没有添加。</p>';
    show(scenes?'管理场景':'编辑清单',(scenes?'':tabs)+picker+'<p class="fine">'+tip+'</p>'+
      '<div class="pack-entries">'+list+'</div>'+btn('new',plus+(scenes?'添加场景':'添加一项')),
      scenes?btn('back','返回清单'):submit('保存清单')+btn('cancel','取消'));
  }
  function detail(id) {
    const d=dialog,s=d.draft,scenes=d.scope==='places';
    d.screen='detail'; d.id=id;
    const members=scenes?s.places:model.members(s,d.scope);
    const r=members.find(x=>x.id===id);
    const x=scenes?r:model.item(s,id);
    const shared=!scenes && id && model.groups(s).filter(a=>a.some(row=>row.id===id)).length>1;
    const type=scenes?'':'<label>类型<select name="kind">'+options(Object.entries(title).map(([id,name])=>({id,name})),x?.kind||'thing')+'</select></label>';
    const name='<label>'+(scenes?'场景名':'名称')+input(scenes?'place':'label',x?.name,scenes?'例如，宿舍':'例如，水杯',scenes?24:80)+'</label>';
    const hint=d.scope==='extra'?'临时项只影响这一趟。':shared?'多个清单共用这一项。改名会同步到各组，停用或删除只影响本组。':scenes?'删除场景也会删除其中的模板项。':'检查动作只在指定时机出现，不会带去下一站。';
    const controls=id?'<div class="pack-ops">'+btn('pause',r.off?'恢复':'停用')+btn('remove',scenes?'删除场景':'删除本项')+'</div>':'';
    show((id?'编辑':'添加')+(scenes?'场景':'清单项'),name+type+'<p class="fine">'+hint+'</p>'+controls+
      '<p class="fine">返回后点「保存清单」生效。</p>',submit('完成')+btn('back','返回'),id?null:scenes?'place':'label');
  }
  function applyDetail(form) {
    const d=dialog, s=d.draft;
    if (d.scope==='places') {
      const id=model.changePlace(s,d.id,form.get('place'));
      if (!d.id) d.target=id;
    } else {
      model.editRow(s,d.scope,d.id,form.get('label'),form.get('kind'));
    }
    editor();
  }
  function editClick(action,id,button) {
    const d=dialog;
    if (action==='detail' || action==='new') return detail(id);
    if (action==='places') d.scope='places';
    if (action==='scope') d.scope=id;
    if (action==='back' && d.screen==='list') d.scope=d.target;
    if (['pause','remove','up','down'].includes(action)) {
      if (action==='remove' && !button.dataset.sure) {
        button.dataset.sure='1'; button.textContent='确认删除'; return;
      }
      model.manage(d.draft,d.scope,id||d.id,action);
      if (!place(d.draft,d.target)) d.target=d.draft.scene;
    }
    const offset=$('#journal-dialog').scrollTop;
    editor();
    if (action==='up' || action==='down') $('#journal-dialog').scrollTop=offset;
  }
  function report(e,d) {
    const error=$('#journal-dialog[open] #pack-error');
    if (error && d && d===dialog) {
      error.textContent=e.message;
      error.scrollIntoView({block:'nearest'});
    } else toast(e.message || '本机保存失败，请重试。');
  }
  function queue(action,value,d=null) {
    const run=async()=>{
      const s=current();
      if (d && (d!==dialog || !$('#journal-dialog[open]'))) return;
      if (d && (d.scene!==s.scene || d.stamp!==s._t || d.stop!==s.trip?.stop))
        throw Error('清单已更新，请关闭后重新编辑。');
      if (action==='confirm' || (action==='finish' && !d)) {
        if (!document.querySelector('.pack') || value!==(s.trip?.stop||0)) return;
        if (pending(s).length) {
          highlight=true;
          $('.pack').outerHTML=view();
          const first=$('.pack .is-missing .pack-check');
          first?.focus({preventScroll:true});
          first?.scrollIntoView({block:'nearest'});
          return;
        }
        if (s.trip) return open(action==='finish'||!choices(s).length?'finish':'next',s);
        action='depart';
      }
      const next=update(s,action,value);
      if (next===s) return;
      const transition=['depart','next','finish'].includes(action);
      if (transition || action==='place' || !pending(next).length) highlight=false;
      await write(next);
      if (d && dialog===d && $('#journal-dialog[open]')) { dialog=null; jClose(); }
      if (transition && $('.pack')) {
        window.scrollTo(0,0);
        toast(action==='finish'?'本次出行已结束，可以开始下一趟了。':action==='depart'?'已出发，离开时记得再核对。':'下一站 · '+next.trip.name);
      }
    };
    saving=saving.then(run).catch(e=>{
      const select=$('#pack-place');
      if (select) select.value=read()?.scene ?? select.querySelector('[selected]')?.value;
      report(e,d);
    });
    return saving;
  }
  document.addEventListener('click',e=>{
    const button=e.target.closest('[data-pack]');
    if (!button) return;
    const {pack:action,id}=button.dataset;
    try {
      if (action==='cancel') { dialog=null; jClose(); return; }
      if (button.closest('#pack-form')) {
        if (dialog?.action==='edit') editClick(action,id,button);
        else if (dialog?.action==='handoff') queue(action,dialog.id,dialog);
        return;
      }
      const s=current();
      if (['add','edit','handoff'].includes(action)) return open(action,s,id);
      queue(action,id ?? (s.trip?.stop||0));
    } catch(e) { report(e,dialog); }
  });
  document.addEventListener('change',e=>{
    const x=e.target;
    if (x.id==='pack-place') return queue('place',x.value);
    if (!x.closest('#pack-form') || !dialog) return;
    if (x.name==='target') { dialog.scope=dialog.target=x.value; editor(); }
    if (x.name==='to') $('#pack-preview').innerHTML=preview(current(),x.value);
  });
  document.addEventListener('submit',async e=>{
    if (e.target.id!=='pack-form' || !dialog) return;
    e.preventDefault();
    const f=e.target, submit=f.querySelector('[type=submit]'), d=dialog;
    if (!submit || submit.disabled) return;
    const data=new FormData(f);
    if (d.action==='edit' && d.screen==='detail') {
      try { applyDetail(data); } catch(e) { report(e,d); }
      return;
    }
    submit.disabled=true;
    await queue(d.action,d.action==='edit'?d.draft:d.action==='add'?data.get('item'):data.get('to'),d);
    submit.disabled=false;
  });
  return {view,leave(){ highlight=false; dialog=null; }};
}
