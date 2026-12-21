function createChecklist({read, readPlanning, write, dayKey, esc, toast, openJournalDialog, jClose, md, wdOf, ymd}) {
  const $ = s => document.querySelector(s);
  const model = checklistModel(read,dayKey);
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
  const choices = s => enabled(s.places).filter(x=>x.id!==s.scene||s.trip?.remaining?.[0]?.scene===s.scene);
  const folded=t=>t?.phase==='transit' && t.deferred && !t.showLeave;
  let highlight=false, dialog=null, saving=Promise.resolve(), proposedStop='';

  function placeLabel(s) {
    const name=esc(s.trip?.name ?? place(s).name);
    if (s.trip) return '<label class="pack-place">'+pin+'<span>'+name+'</span>'+svg('m6 9 6 6 6-6')+
      '<select id="change-destination" aria-label="'+(s.trip.phase==='transit'?'临时改变目的地':'选择下一站，先核对本站')+'">'+options(enabled(s.places),s.scene)+'</select></label>';
    return '<label class="pack-place">'+pin+'<span>'+name+'</span>'+svg('m6 9 6 6 6-6')+
      '<select id="pack-place" aria-label="切换场景">'+options(enabled(s.places),s.scene)+'</select></label>';
  }
  function row(s,x,i) {
    const done=s.checked.includes(x.id), skip=s.skipped.includes(x.id);
    const action=s.trip ? s.trip.actions.some(a=>a.id===x.id) : x.kind==='before';
    const mark='<span class="pack-box">'+(done ? check : skip ? svg('M6 12h12') : '')+'</span>';
    const other=!s.trip&&!action?locations(s,x).filter(p=>p.id!==s.scene):[];
    const tag=other.length?(locations(s,x).length>1?'共用':other[0].name):(x.sources?.length?'计划':'');
    const source=tag&&!s.trip?'<small class="thing-source" data-from="'+esc(tag)+'" aria-label="'+esc(tag)+'"></small>':'';
    const quantity=x.quantity?' × '+x.quantity+(s.amounts?.[x.id]&&s.amounts[x.id]<x.quantity?'（已备 '+s.amounts[x.id]+'，还差 '+(x.quantity-s.amounts[x.id])+'）':''):'';
    const main=btn('check',mark+'<span>'+esc(x.name+quantity)+source+'</span>',ref(x.id)+' role="checkbox" aria-checked="'+done+'" id="pack-item-'+i+'"');
    let side='';
    if (action) side='<span class="pack-tag">'+(s.trip?.phase==='transit' && !s.trip.showLeave?'离开时':'动作')+'</span>';
    else if (s.trip) side=btn('handoff','交出 / 归还',ref(x.id)+' aria-label="交出或归还，'+esc(x.name)+'"');
    else if (!done) side=btn('skip',skip?'撤销':'这次不带',ref(x.id)+' id="pack-skip-'+i+'" aria-pressed="'+skip+'" aria-label="'+(skip?'撤销这次不带':'这次不带')+'，'+esc(x.name)+'"');
    if(!s.trip&&!action&&!skip){
      const more=btn('how','···',ref(x.id)+' aria-label="来源和携带方式，'+esc(x.name)+'"');
      if(x.sources.length||model.routeOf(s).length>1)side=more;
      else side='<span class="pack-simple">'+side+more+'</span>';
    }
    return '<li class="pack-row '+(done?'is-checked':skip?'is-skipped':highlight?'is-missing':'')+'">'+main+side+'</li>';
  }
  const locations=(s,x)=>(x.owners||[]).map(id=>place(s,id)).filter(Boolean);
  const reason=(s,x)=>{
    const places=locations(s,x).map(p=>p.name);
    const title=x.sources?.[0]?.title||'';
    if(places.length>1)return places.join('、')+'都要用';
    if(places.length&&title.startsWith('前往'+places[0]))return '今天还要'+title.replace(/^前往/,'去');
    if(places.length&&title.includes(places[0]))return '今天 · '+title;
    return [places[0],title].filter(Boolean).join(' · ')||'今天的计划';
  };
  function ahead(s,inv){
    const {ahead,deferred}=inv;
    const offer=x=>'<div class="ahead-item"><div><small>'+esc(reason(s,x))+'</small><b>'+esc(x.name)+'</b></div>'+
      btn('take','这趟带上',ref(x.id)+' aria-label="这趟带上，'+esc(x.name)+'"')+
      btn('decide','···',ref(x.id)+' aria-label="更多安排，'+esc(x.name)+'"')+'</div>';
    const away=(s.outing?.away||[]).map(id=>'<div>'+btn('reconsider','这趟不去'+esc(place(s,id).name)+' · 撤销',ref(id))+'</div>').join('');
    const later=deferred.length?'<details class="put-aside"><summary>另有安排 · '+deferred.length+' 件</summary>'+deferred.map(x=>{
      const d=model.decision(s,x.id);
      const text={later:'稍后再带',omit:'这趟不带',pickup:'到'+place(s,d.scene).name+'再拿'}[d.mode];
      return '<div>'+btn('decide',esc(x.name)+' · '+esc(text)+' ›',ref(x.id))+'</div>';
    }).join('')+'</details>':'';
    const rest=ahead.length>2?'<details class="ahead-rest"><summary>还有 '+(ahead.length-1)+' 件 · '+esc(ahead.slice(1).map(x=>x.name).join('、'))+'</summary>'+ahead.slice(1).map(offer).join('')+'</details>':'';
    return (ahead.length?'<aside class="ahead" aria-label="今天其他地方还要用">'+ahead.slice(0,rest?1:2).map(offer).join('')+rest+'</aside>':'')+later+(away?'<details class="put-aside"><summary>这趟不去 · '+s.outing.away.length+' 处</summary>'+away+'</details>':'');
  }
  function needs(s) {
    const rows=missing(s);
    if(!rows.length)return '';
    const transit=s.trip.phase==='transit';
    const title=rows.every(x=>s.trip.pickups?.includes(x.id))?(transit?'到站再拿':'在这里领取')+' · '+rows.length+' 件':
      (transit?'去'+esc(s.trip.name)+' · ':'本站')+'还有 '+rows.length+' 件没带';
    return '<aside class="pack-needs"><b>'+title+'</b>'+rows.map(x=>{
      const pickup=s.trip.pickups?.includes(x.id);
      return '<div><span>'+esc(x.name)+(pickup?(transit?' · 到站再拿':' · 记得领取'):'')+'</span>'+
        btn('acquire','已拿到',ref(x.id)+' aria-label="已拿到，'+esc(x.name)+'"')+
        btn('need','···',ref(x.id)+' aria-label="安排，'+esc(x.name)+'"')+'</div>';
    }).join('')+'</aside>';
  }
  function given(s) {
    const rows=s.trip.bag.filter(x=>x.status);
    if (!rows.length) return '';
    return '<details class="pack-given" data-ui-open="pack-given"><summary>已交出或归还 · '+rows.length+' 件</summary>'+
      rows.map(x=>'<div><span>'+esc(x.name)+' · '+(x.status==='given'?'已交出':'已归还')+'</span>'+
        btn('acquire','重新拿到',ref(x.id)+' aria-label="重新拿到，'+esc(x.name)+'"')+btn('restore','撤销',ref(x.id)+' aria-label="撤销，'+esc(x.name)+'"')+'</div>').join('')+'</details>';
  }
  function view() {
    let s;
    try { s=current(); } catch(e) { return '<p role="alert">'+esc(e.message)+'</p>'; }
    const left=pending(s), list=items(s), t=s.trip, closed=folded(t);
    const shown=closed?list.slice(0,list.length-t.actions.length):list;
    const rest=closed?left.filter(x=>!t.actions.some(a=>a.id===x.id)):left;
    const stage=t ? '<strong>'+(t.phase==='transit'?'前往途中':'离开时核对')+'</strong><small>第 '+t.stop+' 站</small>' : '<strong>出门前</strong>';
    const route=model.routeOf(s);
    const inv=model.inventory(s);
    const routeLabel=route.length>1?route.map(r=>esc(r.name)).join(' → '):'';
    const journey=routeLabel?btn('route','<span>'+routeLabel+'</span>'+pencil,'aria-label="修改本次路线"'):'';
    const editRoute=btn('route',plus+'下一站','aria-label="添加下一站，编辑本次路线"');
    const trail='<div class="outing-tools">'+(routeLabel?journey:editRoute)+'<button type="button" data-trip-history>出行记录 ›</button></div>';
    const remaining=closed?(rest.length?'待核 <b>'+rest.length+'</b> 件':shown.length?'随身已核':'无随身物品'):
      left.length?'还剩 <b>'+left.length+'</b> 项':list.length?'已核对完':'暂无物品';
    const progress='<div class="pack-progress" aria-hidden="true"><i style="width:'+(shown.length?Math.round(100*(1-rest.length/shown.length)):0)+'%"></i></div>';
    const target=proposedStop&&choices(s).find(p=>p.id===proposedStop);
    const instruction=target?'去「'+esc(target.name)+'」前，请先核对本站剩下的 '+left.length+' 项。':
      left.length?'还没核对「'+esc(left[0].name)+'」'+(left.length>1?'等 '+left.length+' 项':'')+'。':'';
    const changed=t?[...inv.all.values()].flatMap(x=>{
      const bag=t.bag.find(v=>v.id===x.id&&!v.status);
      if(bag&&x.quantity>(bag.quantity||1))return [x.name+' 还差 '+(x.quantity-(bag.quantity||1))];
      if(bag?.sources?.length&&!x.sources.length)return [x.name+' 已无任务用途，仍请带回'];
      return [];
    }):[];
    if(t)for(const x of t.bag)if(!x.status&&x.sources?.length&&!inv.all.has(x.id))changed.push(x.name+' 仍在随身，请确认去向');
    const warn=highlight && left.length && !closed ? '<p class="pack-warn" role="alert">'+instruction+'</p>' : '';
    let section='';
    const reveal=closed?'<li class="pack-row">'+btn('reveal','离开时另查 '+(left.length-rest.length)+' 项 · 展开'+svg('m6 9 6 6 6-6'),'aria-expanded="false"')+'</li>':'';
    const lines=shown.map((x,i)=>{
      const group=t?(t.actions.some(a=>a.id===x.id)?'本站动作':'随身物品'):x.kind==='before'?'出门动作':
        x.owners?.includes('fixed')?'固定随身':
        route.find(r=>x.owners?.includes(r.scene))?.name||locations(s,x)[0]?.name||(x.sources?.length?'计划所需':'临时携带');
      const label=group!==section?'<li class="pack-group">'+esc(group)+'</li>':'';
      section=group;
      return label+row(s,x,i);
    }).join('')+reveal;
    const add=btn('add',plus+(t?'途中加一件':'临时加一件'));
    const canMove=t && choices(s).length;
    const primary=canMove?'去下一站':t?'结束本次出行':'确认出发';
    const open='<button type="button" id="openList" aria-expanded="false" aria-controls="allItems">展开清单'+svg('m6 15 6-6 6 6')+'</button>';
    const fold='<button type="button" id="foldList" aria-expanded="true" aria-controls="allItems">收起'+svg('m6 9 6 6 6-6')+'</button>';
    return '<div class="pack'+(routeLabel?' has-route':'')+(t?' pack-trip':'')+(t?.phase==='transit'?' in-transit':'')+'" data-count="'+(shown.length+Number(!!closed))+'" data-scene="'+esc(s.scene)+'" data-stop="'+(t?.stop||0)+'">'+
      '<div class="pack-stage">'+placeLabel(s)+'<i></i>'+stage+open+fold+'</div>'+
      '<section aria-labelledby="pack-title" class="pack-sheet">'+
      '<header><h1 id="pack-title">必看清单</h1><span class="pack-remaining" role="status">'+remaining+'</span>'+
      '<button class="to-action" type="button" data-do="'+(t?.phase==='transit'?'arrive':'action')+'">'+(t?.phase==='transit'?'我已到达':t?'看行动':'当前行动')+svg('m9 6 6 6-6 6')+'</button>'+
      btn('edit',pencil+'<span>编辑</span>','aria-label="编辑清单"')+'</header>'+progress+
      '<div class="pack-window"><div class="pack-scroll" id="allItems" tabindex="0" role="region" aria-label="本次要核对的物品和动作">'+warn+(changed.length?'<p class="pack-warn">'+esc(changed.join(' · '))+'</p>':'')+(t?needs(s):ahead(s,inv))+(routeLabel?trail:'')+(lines?'<ul class="pack-list">'+lines+'</ul>':'<p class="muted">'+(t?'没有待核对的随身物品。':'可以临时加一件，或编辑清单。')+'</p>')+
      (t?given(s):'')+(routeLabel?'':trail)+'</div><i aria-hidden="true" class="pack-rail"></i></div><footer>'+add+btn('confirm',primary+arrow)+
      (canMove?btn('finish','结束本次出行'):'')+'</footer></section></div>';
  }

  const title = {thing:'随身物品',before:'出门前的动作',leave:'离开时的动作'};
  const input = (name,value='',hint='',max=80) => '<input type="text" name="'+name+'" maxlength="'+max+'" value="'+esc(value)+'" placeholder="'+esc(hint)+'" autocomplete="off" enterkeyhint="done">';
  const submit = text => '<button class="btn" type="submit">'+text+'</button>';
  function show(heading,body,buttons,focus) {
    openJournalDialog('<form id="pack-form"><div class="draft-heading"><h2>'+esc(heading)+'</h2>'+
      '<button type="button" id="pauseDraft" aria-label="暂留输入，去看溪流">'+svg('M3 8q2-2 4.5 0t4.5 0 4.5 0 4.5 0M3 14q2-2 4.5 0t4.5 0 4.5 0 4.5 0')+'看溪流</button></div>'+body+
      '<p class="warn" id="pack-error" role="alert"></p><div class="pack-buttons">'+buttons+'</div></form>');
    $('#journal-dialog').scrollTop=0;
    if (focus) $('#pack-form [name="'+focus+'"]')?.focus();
  }
  function preview(s,id) {
    const t=update(s,'next',id).trip;
    const text=t.needs.length?'<p class="pack-warn">还没带上'+t.needs.map(x=>'「'+esc(x.name)+'」').join('、')+'。</p>'+
      t.needs.map(x=>'<label class="need-choice"><span>'+esc(x.name)+'</span><select data-need="'+esc(x.id)+'">'+
      '<option value="continue">继续前往</option><option value="pickup"'+(t.pickups?.includes(x.id)?' selected':'')+'>到站再拿</option><option value="omit">本站忽略</option></select></label>').join('')+
      btn('backHome','先回去拿 ›'):'';
    return '<p class="fine">随身带走 '+t.bag.filter(x=>!x.status).length+' 件，到下一站重新核对。</p>'+text;
  }
  function routeEditor(s){
    const stops=dialog.route;
    const places=enabled(s.places);
    const action=(act,i,text,disabled)=>btn(act,text,ref(i)+(disabled?' disabled':''));
    const rows=stops.map((r,i)=>{
      const locked=!!s.trip&&!i;
      return '<li class="route-stop"><span><small>'+(locked?'当前':i+1)+'</small>'+esc(r.name)+'</span>'+
        (locked?'':action('routeUp',i,'上移',i<=(s.trip?1:0))+action('routeDown',i,'下移',i===stops.length-1)+action('routeRemove',i,'移除',stops.length===1))+'</li>';
    }).join('');
    const next=places.find(x=>x.id!==stops.at(-1).scene)||places[0];
    const lack=s.trip&&stops[1]?model.shortfall(s,stops[1].scene):[];
    const note=lack.length?'<p class="pack-warn">去'+esc(stops[1].name)+'还缺 '+lack.map(x=>esc(x.name)).join('、')+'。离开前可选到站再拿或先回去拿。</p>':'';
    show('这次出门','<p class="fine">'+(s.trip?'只调整之后的站点。背包和已核对的记录不变。':'只选确定要去的地方。后面没想好，可以先留空。')+'</p>'+
      '<ol class="route-stops">'+rows+'</ol>'+note+'<div class="pack-picker"><select name="station" aria-label="下一站">'+options(places,next.id)+'</select>'+
      btn('routeAdd',plus+'添加下一站')+'</div><p class="fine">同一地点可以再去一次。</p>',submit(s.trip?'更新后续站点':'按这条路线准备')+btn('cancel','取消'));
  }
  function chooseMode(s,x){
    const places=enabled(s.places);
    const scene=model.decision(s,x.id)?.scene||locations(s,x)[0]?.id||s.scene;
    const labels={fixed:'固定随身',extra:'临时携带',any:'不限地点'};
    const from=x.owners.map(id=>labels[id]||place(s,id)?.name).filter(Boolean).join('、');
    const sources=x.sources.map(r=>'<li>'+esc(r.title)+'</li>').join('');
    const placesNeeded=locations(s,x);
    const both=placesNeeded.length>1?'都要用':'';
    const leaveOut=dialog.action==='decide'&&placesNeeded.length===1&&!model.routeOf(s).some(r=>r.scene===scene);
    const kept=dialog.action==='how';
    show(x.name,'<p class="fine">'+esc(from)+both+'</p>'+(sources?'<ul class="from-plans">'+sources+'</ul>':'')+
      '<div class="pack-choice">'+(kept?btn('cancel','保留在清单'):btn('take','这趟带上，加入核对'))+btn('later','稍后出门再带')+
      '<div class="pack-picker"><select name="collect" aria-label="领取地点">'+options(places,scene)+'</select>'+btn('pickup','到这里再拿')+'</div>'+
      btn('omit','这件这趟不带')+(leaveOut?btn('away','这趟不去'+esc(place(s,scene).name),ref(scene)):'')+'</div><p class="fine">只影响这次出门，保留原计划和模板。</p>',btn('cancel','返回'));
  }
  function open(action,s,id) {
    const cancel=btn('cancel','取消');
    dialog={action,scene:s.scene,stamp:s._t,stop:s.trip?.stop,id};
    dialog.day=dayKey();
    if(action==='route'){
      dialog.route=model.copy(model.routeOf(s));
      routeEditor(s);
    }else if(action==='how'||action==='decide'){
      chooseMode(s,model.inventory(s).all.get(id));
    }else if(action==='need'){
      const x=missing(s).find(x=>x.id===id);
      show(x.name,'<div class="pack-choice">'+(s.trip.phase==='transit'?btn('pickup','到站再拿'):'')+btn('omit','本站忽略')+btn('backHome','先回去拿')+'</div>',cancel);
    }else if (action==='edit') {
      dialog.draft=model.copy(s);
      dialog.scope=['fixed','places'].includes(id)||!!id && place(s,id)?id:s.scene;
      dialog.target=place(s,id)?.id||s.scene;
      editor();
    } else if (action==='add') {
      show(s.trip?'途中加一件':'临时加一件','<label>物品'+input('item','','例如，雨伞')+'</label>'+
        (s.trip?'<p class="fine">加入随身物品，离开时还要再核对。</p>':''),submit('加入本次')+cancel,'item');
    } else if (action==='handoff') {
      const x=s.trip.bag.find(b=>b.id===id);
      show(x.name,'<p class="fine">交出或归还后不再计入随身物品。若下一站仍需要，会提示补拿。出行结束前可撤销。</p>'+
        '<div class="pack-choice">'+btn('give','已交出')+btn('return','已归还')+(x.added?btn('undoAdd','撤销途中添加'):'')+'</div>',cancel);
    } else if (action==='next') {
      const places=choices(s);
      const target=places.find(p=>p.id===proposedStop)||places.find(p=>p.id===s.trip.remaining?.[0]?.scene)||places[0];
      show('去下一站','<label>目的地<select name="to">'+options(places,target.id)+'</select></label>'+
        '<div id="pack-preview" aria-live="polite">'+preview(s,target.id)+'</div>',submit('确认前往')+cancel);
    } else if (action==='finish') {
      if(id&&place(s,id)){
        const target=place(s,id),needs=id===s.scene?missing(s):model.shortfall(s,id);
        show('先回去拿？','<p>结束这趟出行，打开去'+esc(target.name)+'的出门清单。</p>'+
          '<p class="fine">'+needs.map(x=>esc(x.name)).join('、')+'仍需核对。没有记录到达新地点。</p>',submit('结束并重新准备')+cancel);
      }else show('结束本次出行？','<p>已核对完第 '+s.trip.stop+' 站。结束后清除本次勾选和临时物品，保留清单模板。</p>',submit('确认结束')+cancel);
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
    const timing=scenes||s.trip||scope==='extra'?'':s.packing?' 本次出门动作已保留，修改从下次出门生效。':
      s.checked.length||s.skipped.length?' 新增的出门动作将一并加入本次核对。':'';
    const html=rows.map((r,i)=>{
      const x=scenes?r:model.item(s,r.id);
      const sub=[scenes?'':title[x.kind],r.off?'已停用':''].filter(Boolean).join(' · ');
      const move=(act,path,label,disabled)=>btn(act,svg(path),ref(x.id)+' aria-label="'+label+'，'+esc(x.name)+'"'+(disabled?' disabled':''));
      return '<div class="pack-entry'+(r.off?' off':'')+'">'+btn('detail','<span>'+esc(x.name)+(sub?'<small>'+sub+'</small>':'')+'</span>',ref(x.id))+
        move('up','M12 20V4m-6 6 6-6 6 6','上移',!i)+move('down','M12 4v16m-6-6 6 6 6-6','下移',i===rows.length-1)+'</div>';
    }).join('');
    const list=html||'<p class="fine">还没有添加。</p>';
    show(scenes?'管理场景':'编辑清单',(scenes?'':tabs)+picker+'<p class="fine">'+tip+timing+'</p>'+
      '<div class="pack-entries">'+list+'</div>'+btn('new',plus+(scenes?'添加场景':'添加一项')),
      scenes?btn('back','返回清单'):submit('保存清单')+btn('cancel','取消'));
  }
  function placeImpact(s,id) {
    const tasks=(readPlanning?.()?.tasks||[]).filter(t=>t.placeId===id&&!t.done&&!t.cancelled)
      .sort((a,b)=>String(a.day).localeCompare(String(b.day)));
    const actions=model.rules(s).filter(x=>x.scope===id);
    const today=dayKey(), where=s.scene===id;
    const trip=where&&s.trip?'这里是当前站。本次出行结束后才能停用或删除。':
      s.trip?.stops?.some(stop=>stop.scene===id)?'本次出行已到过这里，站次、核对和背包记录保留。':
      where&&!s.trip&&(s.checked.length||s.skipped.length)?'正在核对此处。切换后，此处独有的勾选将清除。':'';
    const summary=tasks.map(t=>{
      const things=model.itemText(s,t);
      return esc(t.day===today?'今天':t.day)+' · '+esc(t.title)+(things?'（带上 '+esc(things)+'）':'');
    });
    return (trip?'<p class="pack-warn">'+trip+'</p>':'')+
      (tasks.length?'<div class="pack-warn"><b>未完成计划 '+tasks.length+' 件</b><br>'+summary.join('<br>')+
        '<br>计划保留，所需物品暂停加入清单。可在「计划」重新选择地点，或暂不关联。</div>':'')+
      (actions.length?'<p class="fine">受影响的动作 '+actions.length+' 项 · '+actions.map(x=>esc(x.name)).join('、')+'</p>':'');
  }
  function detail(id) {
    const d=dialog,s=d.draft,scenes=d.scope==='places';
    d.screen='detail'; d.id=id;
    const members=scenes?s.places:model.members(s,d.scope);
    const r=members.find(x=>x.id===id);
    const x=scenes?r:model.item(s,id);
    const shared=!scenes && id && model.groups(s).filter(a=>a.some(row=>row.id===id)).length>1;
    const permanentAction=d.scope!=='extra' && !!x?.kind && x.kind!=='thing';
    const kinds=Object.entries(title).filter(([id])=>!permanentAction || id!=='thing');
    const type=scenes?'':'<label>类型<select name="kind">'+options(kinds.map(([id,name])=>({id,name})),x?.kind||'thing')+'</select></label>';
    const name='<label>'+(scenes?'场景名':'名称')+input(scenes?'place':'label',x?.name,scenes?'例如，宿舍':'例如，水杯',scenes?24:permanentAction?Math.max(240,x.name.length):80)+'</label>';
    const where=d.scope==='fixed'?'所有出行':place(s,d.scope)?.name;
    const hint=d.scope==='extra'?'临时项只影响这一趟。':shared?'多个清单共用这一项。改名会同步到各组，停用或删除只影响本组。':
      scenes?(id?'停用后此处的清单和动作会暂停。删除将移除场景模板和设计，已完成的出行保留。':'场景名可在以后修改。'):
      permanentAction?'停用或删除后，'+esc(where)+' · '+title[x.kind]+'将在后续清单中移除。当前快照与过去的核对保持原样。':
      '随身物品会跟着你去下一站。检查动作只在指定时机出现，不放进背包。';
    const controls=id?'<div class="pack-ops">'+btn('pause',r.off?'恢复':'停用')+btn('remove',scenes?'删除场景':'删除本项')+'</div>':'';
    show((id?'编辑':'添加')+(scenes?'场景':'清单项'),name+type+'<p class="fine">'+hint+'</p>'+(scenes&&id?placeImpact(s,id):'')+controls+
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
      let s=current();
      if (d && (d!==dialog || !$('#journal-dialog[open]'))) return;
      if (d && (d.day!==dayKey() || d.scene!==s.scene || d.stamp!==s._t || d.stop!==s.trip?.stop))
        throw Error('清单已更新，请关闭后重新编辑。');
      if(action==='redirect'){
        const {from,stop,to}=value;
        if(!s.trip || s.scene!==from || s.trip.stop!==stop || !choices(s).some(p=>p.id===to))return;
        if(s.trip.phase==='transit')value=to;
        else{
          // This is a proposal only. Re-use the regular departure checks,
          // preview and final confirmation. No station write on selection.
          proposedStop=to;
          action='confirm';
          value=stop;
        }
      }
      if (action==='confirm' || (action==='finish' && !d)) {
        if (!document.querySelector('.pack') || value!==(s.trip?.stop||0)) return;
        if (pending(s).length) {
          if(folded(s.trip)){
            s=update(s,'reveal',value);
            await write(s);
            if(!$('.pack'))return;
          }
          highlight=true;
          $('.pack').outerHTML=view();
          const first=$('.pack .is-missing .pack-check');
          first?.focus({preventScroll:true});
          const list=$('.pack-scroll');
          if(list && first) list.scrollTop=Math.max(0,first.getBoundingClientRect().top-list.getBoundingClientRect().top-70);
          else first?.scrollIntoView({block:'nearest'});
          document.dispatchEvent(new CustomEvent('stream20:missing'));
          return;
        }
        if (s.trip) return open(action==='finish'||!choices(s).length?'finish':'next',s);
        action='depart';
      }
      if(action==='decision'&&!value.scene){
        const row=model.inventory(s).all.get(value.id);
        if(!row||(!d&&!model.inventory(s).ahead.some(x=>x.id===value.id)))return;
        value.scene=locations(s,row)[0]?.id||s.scene;
      }
      const next=update(s,action,value);
      if (next===s) return;
      const transition=['depart','next','finish'].includes(action);
      if (transition || action==='place' || action==='redirect' || !pending(next).length) highlight=false;
      await write(next);
      if(transition || action==='redirect'||action==='route')proposedStop='';
      if(action==='decision'&&value.mode==='take'){
        // Keep the next unresolved suggestion in sight when there are several.
        if(model.inventory(next).ahead.length)$('.pack-scroll')?.scrollTo(0,0);
        else document.dispatchEvent(new CustomEvent('stream20:item-added',{detail:value.id}));
        toast('已加入清单，装好后再勾选。');
      }
      if(action==='route'||action==='finish'||action==='next'||action==='depart')$('.pack-scroll')?.scrollTo(0,0);
      if(action==='reveal'){
        const first=next.trip.actions[0]?.id;
        document.dispatchEvent(new CustomEvent('stream20:item-added',{detail:first}));
        Array.from(document.querySelectorAll('.pack-check')).find(x=>x.dataset.id===first)?.focus({preventScroll:true});
      }
      if(action==='add'||action==='acquire'){
        const ids=new Set(items(s).map(x=>x.id));
        document.dispatchEvent(new CustomEvent('stream20:item-added',{detail:items(next).find(x=>!ids.has(x.id))?.id}));
      }
      if (d && dialog===d && $('#journal-dialog[open]')) { dialog=null; jClose(); }
      if (transition && $('.pack')) {
        window.scrollTo(0,0);
        toast(action==='finish'?'本次出行已结束，可以开始下一趟了。':action==='depart'?'已出发，离开时记得再核对。':'下一站 · '+next.trip.name);
      }
    };
    saving=saving.then(run).catch(e=>{
      const select=$('#pack-place, #change-destination');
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
      if (action==='cancel') { if(dialog?.action==='next')proposedStop=''; dialog=null; jClose(); return; }
      if (button.closest('#pack-form')) {
        if (dialog?.action==='edit') editClick(action,id,button);
        else if(dialog?.action==='route'){
          const stops=dialog.route,i=Number(id);
          if(action==='routeAdd'){
            const {id:scene,name}=place(current(),$('#pack-form [name=station]').value);
            stops.push({id:'',scene,name});
          }else if(action==='routeRemove')stops.splice(i,1);
          else if(action==='routeUp'||action==='routeDown'){
            const to=i+(action==='routeUp'?-1:1);
            [stops[i],stops[to]]=[stops[to],stops[i]];
          }
          routeEditor(current());
          if(action==='routeAdd')$('.pack-routeAdd').scrollIntoView({block:'center'});
        }else if(action==='backHome'){
          proposedStop='';
          if(pending(current()).length){dialog=null;jClose();return queue('finish',current().trip.stop);}
          open('finish',current(),$('#pack-form [name=to]')?.value||current().scene);
        }else if(dialog?.action==='need')queue('needMode',{id:dialog.id,mode:action},dialog);
        else if(action==='away')queue(action,id,dialog);
        else if(['how','decide'].includes(dialog?.action))queue('decision',{id:dialog.id,mode:action,scene:$('#pack-form [name=collect]').value},dialog);
        else if (dialog?.action==='handoff') queue(action,dialog.id,dialog);
        return;
      }
      const s=current();
      if(action==='take')return queue('decision',{id,mode:'take'});
      if (['add','edit','handoff','route','how','decide','need'].includes(action)) return open(action,s,id);
      queue(action,id ?? (s.trip?.stop||0));
    } catch(e) { report(e,dialog); }
  });
  document.addEventListener('change',e=>{
    const x=e.target;
    if(x.id==='change-destination'){
      const {scene:from,stop}=x.closest('.pack').dataset,to=x.value;
      x.value=from;
      return queue('redirect',{from,stop:Number(stop),to});
    }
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
    const modes=Array.from(f.querySelectorAll('[data-need]'),el=>[el.dataset.need,el.value]);
    await queue(d.action,d.action==='finish'?{prepare:d.id}:d.action==='route'?d.route:d.action==='edit'?d.draft:d.action==='add'?data.get('item'):{to:data.get('to'),modes},d);
    submit.disabled=false;
  });
  return {model,view,openEditor(scope){open('edit',current(),scope);},leave(){ highlight=false; proposedStop=''; dialog=null; }};
}
