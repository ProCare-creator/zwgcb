// Keep only the four paper surfaces. A neighbor has real content but no
// route, focus, document IDs, business listeners, clocks or storage lifecycle.
function createPageCache(order,track){
  const slots=new Map(),readings=new Map(),body=document.body;
  const shell=$('#app').cloneNode(true);
  shell.querySelector('#view').replaceChildren();
  for(const node of shell.querySelectorAll('#workspace > :not(#day-shell,#week-shell,#view)'))node.remove();
  let sharedStyle,revision=0,liveStamp='',liveMarkup='',current=null,preload=0;
  const dayFor=name=>name==='tl'&&planner.flow.mode==='axis'?ymd(new Date()):dayKey();
  const stamp=(name,date)=>[revision,date,dayKey(),
    name==='home'||name==='tl'?Math.floor(Date.now()/60000):'',
    name==='capture'?[ui.capSaving,ui.capSaved,ui.fresh,pendingCaps.size].join(':'):''].join('/');
  function dateFor(name){
    const info=readings.get(name);
    if(info?.pinned||info?.today===dayFor(name))return info.date;
    return dayFor(name);
  }
  function hashFor(name){
    return '#'+name+(name==='tl'&&readings.get(name)?.pinned?'?date='+dateFor(name):'');
  }
  function styles(root){
    // Reuse the already verified application sheet. No URL fetch for each page.
    const link=$('link[rel=stylesheet]');
    if(!sharedStyle){
      try{
        const css=Array.from(link.sheet.cssRules,r=>r.cssText).join('\n');
        if('adoptedStyleSheets' in root&&CSSStyleSheet.prototype.replaceSync){
          sharedStyle=new CSSStyleSheet();
          sharedStyle.replaceSync(css);
        }else{
          sharedStyle=document.createElement('style');
          sharedStyle.textContent=css;
        }
      }catch{sharedStyle=link.cloneNode();}
    }
    if(sharedStyle.nodeType)root.append(sharedStyle.cloneNode(true));
    else root.adoptedStyleSheets=[sharedStyle];
  }
  function slot(name){
    if(slots.has(name))return slots.get(name);
    const host=document.createElement('div');
    host.className='page-neighbor';
    host.dataset.page=name;
    host.inert=true;
    host.setAttribute('aria-hidden','true');
    const root=host.attachShadow({mode:'closed'});
    styles(root);
    const paper=document.createElement('body'),app=shell.cloneNode(true);
    paper.className='by-river has-pager';
    paper.style.cssText='background:none;height:0;overflow:visible;pointer-events:none';
    app.dataset.route=name;
    // Fill the track slot. Do not recalculate the viewport height inside the shadow tree.
    app.style.cssText='position:absolute;inset:0;width:100%;height:100%;transition:none';
    paper.append(app);
    root.append(paper);
    const view=app.querySelector('#view'),workspace=app.querySelector('#workspace');
    view.dataset.view=name;
    view.dataset.writing='false';
    const timeline=name==='tl',journal=timeline||name==='capture';
    if(journal)app.querySelector('.brand>span:last-child').textContent=timeline?'时序':'随手记';
    app.querySelector('#day-shell').hidden=!journal;
    app.querySelector('#week-shell').hidden=!timeline;
    workspace.classList.toggle('has-week',timeline);
    if(timeline)app.querySelector('#week-scroller').innerHTML=weekPanelHTML();
    const value={host,app,paper,view,workspace,name,glass:app.querySelector('.paper-glass')};
    slots.set(name,value);
    track.append(host);
    return value;
  }
  function markup(name,date){
    if(name==='tl')return vTimeline(date);
    if(name==='capture')return fCapture(captureForm(),date,true);
    if(name==='plan')return planner.view();
    return homePaper(true);
  }
  function position(workspace){
    const list=workspace.querySelector('.leaf-scroll,#allItems');
    const editor=workspace.querySelector('#f-fact');
    const risks=Array.from(workspace.querySelectorAll('[data-risks][open]'),el=>el.dataset.risks);
    return {panel:list?.closest('.leaf')?.dataset.panel,top:workspace.scrollTop,list:list?.scrollTop||0,text:editor?.scrollTop||0,risks};
  }
  function restore(workspace,reading){
    if(!reading)return;
    workspace.scrollTop=reading.top;
    const list=workspace.querySelector('.leaf-scroll,#allItems');
    if(list&&(!reading.panel||reading.panel===list.closest('.leaf')?.dataset.panel))list.scrollTop=reading.list;
    const editor=workspace.querySelector('#f-fact');
    if(editor)editor.scrollTop=reading.text||0;
  }
  function prepare(name){
    const page=slot(name),{paper,app,view,workspace}=page;
    const date=dateFor(name),key=stamp(name,date);
    const reading=readings.get(name);
    if(page.key!==key){
      page.markup=markup(name,date);
      view.innerHTML=page.markup;
      page.key=key;
      page.ready=false;
    }
    if(paper.dataset.light!==body.dataset.light)paper.dataset.light=body.dataset.light;
    if(paper.dataset.season!==body.dataset.season)paper.dataset.season=body.dataset.season;
    if(page.ready)return;
    paper.dataset.leaf=name==='plan'?'plan':name!=='home'?'journal':view.querySelector('.action-page')?'action':'';
    paper.dataset.space=reading?.deep&&view.querySelector('.pack')?'deep':'today';
    sizeJournalPaper(paper,view);
    if(name==='tl'||name==='capture'){
      paintDate(app,date,dayFor(name),name==='tl',false);
      if(name==='tl'){
        paintWeekPage(app.querySelector('.week-page'),weekStart(date),date,dayFor(name));
        paintWeekControls(app,weekStart(date));
      }
      else sizeCaptureInput(app);
    }
    if(name==='tl')tlSizeCards(app);
    if(reading?.date===date){
      for(const el of workspace.querySelectorAll('[data-risks]'))el.open=!!reading.risks?.includes(el.dataset.risks);
      restore(workspace,reading);
    }
    else if(name==='tl'&&date===dayFor(name))tlLocate(app);
    else workspace.scrollTop=0;
    if(name==='home')sizeJournalList(view.querySelector('#allItems'));
    page.reading={...reading,...position(workspace),date};
    page.ready=true;
  }
  function warm(){
    if(!current||identityLife.signal.aborted||document.hidden)return;
    const center=order.indexOf(current.name);
    for(const name of order){
      if(name===current.name)continue;
      prepare(name);
      const page=slots.get(name);
      page.host.style.transform='translateX('+(order.indexOf(name)-center)*100+'%)';
    }
  }
  function later(){
    if(current&&!preload)preload=requestAnimationFrame(()=>{
      preload=0;
      if(!body.classList.contains('page-sliding'))warm();
    });
  }
  function invalidate(){
    revision++;
    later();
  }
  function resize(){
    for(const page of slots.values())page.ready=false;
    later();
  }
  function clear(){
    cancelAnimationFrame(preload);
    preload=0;
    for(const page of slots.values())page.host.remove();
    slots.clear();
    liveMarkup='';
    current=null;
  }
  identityLife.signal.addEventListener('abort',()=>{clear();readings.clear()});
  // Handoff after existing before-render listeners have read the live DOM.
  // Only promote matching markup. An intervening edit always takes precedence.
  function mount(view,context,html,enabled){
    const name=enabled?context.route:null,changed=current?.name!==name;
    const workspace=$('#workspace');
    if(current&&changed){
      const old=current.name;
      // A draft begun after the last render keeps its journal day at 04:00.
      if(old==='capture'&&drafts['capture:new'])current.pinned=true;
      readings.set(old,{...current,...position(workspace),deep:body.dataset.space==='deep'});
      if(name){
        const page=slot(old);
        page.view.replaceChildren(...view.childNodes);
        page.key=liveStamp;
        page.markup=liveMarkup;
        page.ready=false;
      }
    }
    body.classList.toggle('has-pager',enabled);
    if(!name){
      clear();
      view.innerHTML=html;
      return null;
    }
    const date=name==='tl'||name==='capture'?context.date:dayKey();
    const saved=readings.get(name),page=slots.get(name);
    const key=stamp(name,date);
    const hit=changed&&page?.ready&&page.key===key;
    const reading=changed?(hit?page.reading:saved?.date===date?saved:null):null;
    if(hit&&page.markup===html)view.replaceChildren(...page.view.childNodes);
    else view.innerHTML=html;
    if(page){
      page.view.replaceChildren();
      page.key=page.markup='';
      page.ready=false;
    }
    current={name,date,today:dayFor(name),pinned:name==='tl'?new URLSearchParams(location.hash.split('?')[1]).has('date'):
      name==='capture'&&(date!==dayKey()||!!context.form?.dirty)};
    liveStamp=key;
    liveMarkup=html;
    later();
    return reading;
  }
  function homeAction(){
    const view=current?.name==='home'?$('#view'):slots.get('home')?.view;
    return view?.querySelector('.restart-link');
  }
  function expose(position,amount=0){
    for(const [name,page] of slots){
      const offset=order.indexOf(name)-position;
      const visible=name!==current?.name&&Math.abs(offset)<1;
      if(visible||page.visible)paintGlass(page.glass,visible?amount:0,-offset);
      if(visible!==page.visible){
        page.host.classList.toggle('in-frame',visible);
        page.visible=visible;
      }
    }
  }
  return {mount,warm,later,restore,expose,homeAction,hashFor,dateFor,invalidate,resize};
}
