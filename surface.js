// 只保留界面状态。项目数据仍交给 checklistModel 与 journalWrite。
(()=>{
  'use strict';
  const $=id=>document.getElementById(id), q=sel=>document.querySelector(sel);
  const app=$('app'), view=$('view'), tabs=q('nav.tabs'), dlg=$('journal-dialog'), body=document.body;
  const icon=(paths,cls='')=>'<svg class="'+cls+'" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="1.65" fill="none" stroke-linecap="round" stroke-linejoin="round">'+paths+'</svg>';
  const line=d=>'<path d="'+d+'"/>';
  const circle=(x,y,r)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'"/>';
  const waves=icon(line('M2.5 14q2.3-2.4 4.75 0t4.75 0 4.75 0 4.75 0M3 18.5q2.2-2 4.5 0t4.5 0 4.5 0 4.5 0M2.5 10l5-5.5 4 4L15 4l6.5 6'));
  const sounds=icon(line('M3 9h3.4l5.4-4.5v15L6.4 15H3z')+
    '<path class="s-muted" d="m16 9.8 4.5 4.5m0-4.5L16 14.3"/>'+
    '<path class="s-live" d="M15.4 8.4a5.1 5.1 0 0 1 0 7.2M18.3 5.6a9 9 0 0 1 0 12.8"/>');
  const icons={
    plan:line('M6 3h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2M8 3v18m3-13h5m-5 4h4'),
    pred:circle(12,12,9.3)+line('m15.8 8.2-2.3 5.3-5.3 2.3 2.3-5.3z'),
    capture:line('M12 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-6M8 16l.7-3.5 9.4-9.4a2.1 2.1 0 0 1 3 3l-9.4 9.3L8 16m8-11 3 3'),
    tl:circle(12,12,9.2)+line('M12 6v6l4 2.5'),
    home:line('M2 16h20M5 20h14M5.5 15.8a6.5 6.5 0 1 1 13 0M12 2v2.6M3.5 6.1l1.9 2M20.5 6.1l-1.9 2'),
    review:line('M12 6c-3-2-6.5-2.5-10-2v15c3.5-.5 7 0 10 2 3-2 6.5-2.5 10-2V4c-3.5-.5-7 0-10 2Zm0 .1V21'),
    hyps:line('M9 17c0-3-4-3.6-4-8a7 7 0 1 1 14 0c0 4.4-4 5-4 8ZM9.5 20h5M11 22h2M9.7 9.1A2.7 2.7 0 0 1 12.5 6'),
    design:line('M3 7h12m4 0h2M3 17h2m4 0h12')+circle(17,7,2.4)+circle(7,17,2.4),
    settings:circle(12,8,4)+line('M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2'),
    chat:line('M4 4h16v12H9l-5 4z'),
    records:line('M4 7h16v13H4zM3 4h18v3H3zM10 11h4'),
    more:line('M7 2v5m10-5v5M3 10h18M5 4.5h14a2 2 0 0 1 2 2V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6.5a2 2 0 0 1 2-2ZM7 14h2m3 0h1m3 0h1m-10 3h2m3 0h1')
  };
  const home=document.createElement('a');home.href='#home';home.dataset.r='home';home.textContent='今天';
  const bar=q('nav.tabs .in'), plan=document.createElement('a');
  plan.href='#plan';plan.dataset.r='plan';plan.textContent='计划';
  const other=document.createElement('div');other.id='navList';other.hidden=true;
  const more=document.createElement('button');more.type='button';more.id='navOther';
  more.setAttribute('aria-expanded','false');more.setAttribute('aria-controls','navList');
  more.innerHTML=icon(circle(4.7,12,1.4)+circle(12,12,1.4)+circle(19.3,12,1.4))+'<span>更多</span>';
  const link=r=>tabs.querySelector('[data-r="'+r+'"]');
  const records=document.createElement('a');records.href='#records';records.dataset.r='records';records.textContent='我的记录';
  const settings=document.createElement('a');settings.href='#settings';settings.dataset.r='settings';settings.textContent='账号设置';
  other.append(link('pred'),link('review'),link('hyps'),link('design'),link('more'),records,link('chat'),settings);
  bar.replaceChildren(plan,link('tl'),home,link('capture'),more);
  tabs.append(other);
  function menu(show,popped=false){
    if(show===!other.hidden)return;
    more.setAttribute('aria-expanded',String(show));
    other.hidden=!show;
    if(show){
      history.pushState({moreMenu:true},'');
      other.scrollTop=0;
      other.firstElementChild.focus({preventScroll:true});
    }else{
      more.focus({preventScroll:true});
      if(!popped&&history.state?.moreMenu)history.back();
    }
  }
  more.onclick=()=>menu(other.hidden);
  window.addEventListener('popstate',()=>menu(false,true));
  window.addEventListener('hashchange',()=>menu(false,true));
  // Consume outside gestures before the timeline or an underlying link receives them.
  for(const type of ['pointerdown','pointerup','click'])document.addEventListener(type,e=>{
    if(other.hidden||more.contains(e.target)||other.contains(e.target))return;
    e.stopImmediatePropagation();
    if(type==='click'){e.preventDefault();menu(false)}
  },true);
  other.addEventListener('click',e=>{
    const a=e.target.closest('a');
    if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    if(a.hash===(location.hash||'#home')){menu(false);return}
    e.preventDefault();
    e.stopPropagation();
    menu(false,true);
    location.replace(a.href);
  });
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!other.hidden){e.preventDefault();menu(false);}});

  for(const a of tabs.querySelectorAll('[data-r]')){
    if(!icons[a.dataset.r])continue;
    const label=a.textContent.trim();
    a.innerHTML=icon(icons[a.dataset.r])+'<span>'+label+'</span>';
  }
  // 时间和手势入口在业务重绘的 #view 外面，始终只有一份。
  const top=document.createElement('div');top.id='todaySky';
  top.innerHTML='<time id="localTime"><svg id="localDigits" viewBox="0 0 243 72" role="img" fill="currentColor" fill-rule="evenodd"></svg><span id="localDate"></span></time>'+
    '<div id="skyActions"><button type="button" id="soundToday" aria-pressed="false" aria-label="开启声音">'+sounds+'</button>'+
    '<button type="button" id="breathe" aria-label="收起清单，看溪流">'+waves+'看溪流</button></div>';
  app.before(top);
  const back=document.createElement('button');back.type='button';back.id='returnToday';
  back.innerHTML=icon(line('M4 19V5a2 2 0 0 1 2-2h13v15H6a2 2 0 0 0-2 2m15-2v3H6a2 2 0 0 1-2-2M8 3v15M11 8h5'))+'回到今天';
  body.append(back);
  const notice=document.createElement('div');notice.id='surface-note';notice.setAttribute('role','status');body.append(notice);
  let noticeTimer;
  function message(text){
    if(!text||body.dataset.space==='nature')return;
    notice.textContent=text;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>notice.textContent='',3000);
  }
  let route='',space='today',prior='today',draft=null,scroll=0,prevKey='',focus=null,flash=null;
  const writing=['event','week','evening','min','morning','import'];
  const journal={records:'我的记录',tl:'时序',capture:'随手记',review:'复盘',more:'回顾',pred:'预测',hyps:'假设',settings:'设置',memo:'备忘'};
  const title=q('.top .brand>span:last-child');
  const systemDark=matchMedia('(prefers-color-scheme:dark)');
  function paperMode(){
    const theme=document.documentElement.dataset.theme;
    body.dataset.light=theme==='dark'||(!theme&&systemDark.matches)?'night':theme==='light'?'day':body.dataset.sun||'day';
  }
  systemDark.addEventListener('change',paperMode);
  new MutationObserver(paperMode).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  const onHome=()=>['home','plan','design',...writing,...Object.keys(journal)].includes(view.dataset.view)||(!view.dataset.view&&['','#home'].includes(location.hash));
  function updateClock(scene){
    if(!scene)return;
    const date=scene.realDate||new Date(),clock=$('localTime');
    const time=scene.realTime||[date.getHours(),date.getMinutes()].map(x=>String(x).padStart(2,'0')).join(':');
    if(window.StreamFace)window.StreamFace.paint($('localDigits'),$('localDate'),scene);
    else{$('localDate').textContent=time;}
    clock.dateTime=[date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-')+'T'+time;
    body.dataset.season=scene.season;
    const v=scene.visual;
    const night=v?.ids?.includes('night')?(v.ids.length===1?1:v.ids[0]==='night'?1-v.mix:v.mix):0;
    body.dataset.sun=night>.63?'night':scene.season==='summer'&&['dusk','night'].includes(scene.phase)?'dusk':'day';paperMode();
  }
  function audioState(s){
    const enabled=s?.enabled&&s.state!=='paused';
    $('soundToday').setAttribute('aria-pressed',String(!!enabled));
    $('soundToday').setAttribute('aria-label',enabled?'关闭声音':'开启声音');
  }
  function syncRiver(){
    const river=window.stream;if(!river)return;
    river.setMode(space);updateClock(river.scene);audioState(river.audio?.status());
  }
  function setMode(next){
    space=body.dataset.space=next;body.classList.toggle('by-river',next!=='other');
    app.inert=tabs.inert=next==='nature';top.inert=next==='nature'||next==='other';
    back.inert=next!=='nature';
    window.stream?.setMode(next);
    if(next!=='nature')body.classList.remove('no-chrome');
    if(next==='nature')notice.textContent='';
    measure();
  }
  let savedPackScroll=0;
  function enterNature(){
    if(!onHome()||space==='nature')return;
    prior=space;focus=document.activeElement;
    const sc=$('allItems');savedPackScroll=scroll=sc?.scrollTop||0;
    draft=null;
    if(dlg.open&&$('pack-form')){
      const field=lastField?.isConnected?lastField:null;
      draft={field,start:field?.selectionStart,end:field?.selectionEnd,top:dlg.scrollTop};
      dlg.close();
    }
    setMode('nature');
    back.focus({preventScroll:true});
  }
  function resume(){
    if(space!=='nature')return;
    if(window.stream?.isQuiet){window.stream.quiet(false);return;}
    setMode(prior);
    const sc=$('allItems');if(sc)sc.scrollTop=scroll=savedPackScroll;
    if(draft&&$('pack-form')){
      const {field,start,end,top}=draft;draft=null;
      dlg.showModal();dlg.scrollTop=top;
      if(field){field.focus({preventScroll:true});if(start!=null)field.setSelectionRange(start,end);}
      alignEditor();
    }else if(focus?.isConnected)focus.focus({preventScroll:true});
  }
  // 触屏拖动后，部分浏览器只派发 touchend，随后不会再合成 click。
  // 仅在返回键内完成的短距离单指点击由这里接管。鼠标和键盘仍走 click。
  let returnTouch=null;
  back.addEventListener('touchstart',e=>{
    returnTouch=e.touches.length===1?e.touches[0]:null;
  },{passive:true});
  back.addEventListener('touchcancel',()=>{returnTouch=null;});
  back.addEventListener('touchend',e=>{
    const end=e.changedTouches[0],start=returnTouch;returnTouch=null;
    if(!start||!end||end.identifier!==start.identifier||e.touches.length)return;
    if(Math.hypot(start.clientX-end.clientX,start.clientY-end.clientY)>12)return;
    if(!back.contains(document.elementFromPoint(end.clientX,end.clientY)))return;
    if(e.cancelable)e.preventDefault();
    resume();
  },{passive:false});
  const updateSizes=()=>{
    const box=$('allItems');
    if(!box||!onHome())return;
    const span=box.scrollHeight-box.clientHeight,y=Math.max(0,Math.min(span,box.scrollTop));
    box.classList.toggle('more-above',span>3&&y>1);
    box.classList.toggle('more-below',span>3&&span-y>1);
    if(span>3){
      const size=Math.max(6,100*box.clientHeight/box.scrollHeight),rail=box.nextElementSibling;
      rail.style.setProperty('--thumb',size+'%');rail.style.setProperty('--offset',y/span*(100-size)+'%');
    }
  };
  function measure(){
    const pack=q('#view .pack');
    body.classList.toggle('journey',!!pack?.classList.contains('pack-trip'));
    body.classList.toggle('with-exit',!!pack?.querySelector('.pack-finish'));
    const n=Number(pack?.dataset.count)||0;
    body.style.setProperty('--lines',Math.min(3,Math.max(2,n)));
    body.classList.toggle('extended',n>3||!!pack?.querySelector('.pack-given,.pack-needs'));
    requestAnimationFrame(updateSizes);
  }
  function refresh(){
    const was=route;route=view.dataset.view||'home';
    menu(false);
    more.classList.toggle('chosen',!!other.querySelector('.on'));
    const modeName=writing.includes(route)||view.dataset.writing==='true'?'writing':journal[route]?'journal':route==='design'?'design':route==='plan'?'plan':route==='home'&&q('.action-page')?'action':'';
    body.dataset.leaf=modeName;
    if(modeName==='journal'){
      if(was!==route)$('workspace').scrollTop=0;
      title.textContent=journal[route];
      q('.top .brand').setAttribute('aria-label',journal[route]+' · 回到今天');
    }
    $('breathe').setAttribute('aria-label','收起观察本，看溪流');
    back.lastChild.nodeValue=modeName==='journal'?'回到'+journal[route]:modeName==='writing'?'继续写':route==='design'?'回到设计':route==='plan'?'回到计划':'回到今天';
    if(modeName){
      if(space!=='nature')setMode('today');
      return;
    }
    if(route!=='home'){
      draft=null;lastField=null;
      if(space!=='other')setMode('other');
      return;
    }
    if(space==='other'||!body.dataset.space)setMode('today');
    home.classList.add('on');home.setAttribute('aria-current','page');
    const pack=q('.pack'),sc=$('allItems');
    if(!pack||!sc)return;
    const key=pack.dataset.scene+'/'+pack.dataset.stop;
    if(key!==prevKey)scroll=0;
    prevKey=key;measure();
    sc.scrollTop=scroll;
    if(flash){
      const row=Array.from(sc.querySelectorAll('.pack-check')).find(b=>b.dataset.id===flash);
      if(row)row.classList.add('just-toggled');
      const meter=pack.querySelector('.pack-progress i');
      if(meter?.animate&&oldProgress&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
        meter.animate([{width:oldProgress},{width:meter.style.width}],{duration:230,easing:'ease-out'});
      }
      flash=null;
    }
  }
  function deep(value){
    setMode(value?'deep':'today');
    const next=value?$('foldList'):$('openList');
    next?.focus({preventScroll:true});
  }
  function swipe(){
    let drag=null,block=false;
    const finish=(e,commit)=>{
      if(!drag)return;
      const dy=e.clientY-drag.y;
      const speed=Math.abs(dy)/Math.max(1,performance.now()-drag.at);
      body.classList.remove('lifting');body.style.removeProperty('--lift');
      if(commit&&drag.moved&&(Math.abs(dy)>56||(speed>.46&&Math.abs(dy)>20))){
        block=true;setTimeout(()=>block=false,285);
        if(dy<0)deep(true);
        else if(space==='deep')deep(false);else enterNature();
      }
      drag=null;
    };
    view.addEventListener('pointerdown',e=>{
      if(!e.isPrimary||e.button!==0||!e.target.closest('.pack-stage,.pack-sheet header')||e.target.closest('button,select,label'))return;
      drag={y:e.clientY,at:performance.now(),moved:false};view.setPointerCapture(e.pointerId);
    });
    view.addEventListener('pointermove',e=>{
      if(!drag)return;
      const dy=e.clientY-drag.y;
      if(Math.abs(dy)<6&&!drag.moved)return;
      drag.moved=true;body.classList.add('lifting');
      body.style.setProperty('--lift',Math.max(-90,Math.min(160,dy*(space==='deep'&&dy<0?.1:.72)))+'px');
    });
    view.addEventListener('pointerup',e=>finish(e,true));
    view.addEventListener('pointercancel',e=>finish(e,false));
    view.addEventListener('click',e=>{if(block){e.preventDefault();e.stopImmediatePropagation();block=false;}},true);
  }
  let lastField=null;
  function alignEditor(){
    const vp=window.visualViewport;
    const height=vp?.height||innerHeight, top=vp?.offsetTop||0;
    dlg.style.setProperty('--visible',height+'px');
    dlg.style.setProperty('--vtop',top+'px');
    if(!dlg.open||!$('pack-form'))return;
    const active=document.activeElement;
    if(active?.matches('#pack-form input,#pack-form select')){
      requestAnimationFrame(()=>{
        const box=active.getBoundingClientRect(),actions=q('.pack-buttons');
        const ceiling=dlg.getBoundingClientRect().bottom-(actions?.offsetHeight||0)-15;
        if(box.bottom>ceiling)dlg.scrollTop+=box.bottom-ceiling;
        else if(box.top<dlg.getBoundingClientRect().top+8)dlg.scrollTop+=box.top-dlg.getBoundingClientRect().top-8;
      });
    }
  }
  const watch=new MutationObserver(()=>{body.classList.toggle('sheet-edit',dlg.open&&!!$('pack-form'));alignEditor();});
  watch.observe(dlg,{attributes:true,attributeFilter:['open'],childList:true});
  dlg.addEventListener('focusin',e=>{if(e.target.matches('input,select')){lastField=e.target;alignEditor();}});
  window.visualViewport?.addEventListener('resize',alignEditor);
  window.visualViewport?.addEventListener('scroll',alignEditor);
  window.addEventListener('resize',()=>{alignEditor();updateSizes();});
  let oldProgress;
  document.addEventListener('stream20:before-render',()=>{
    oldProgress=q('.pack-progress i')?.style.width;
    if($('allItems'))scroll=$('allItems').scrollTop;
  });
  document.addEventListener('stream20:render',refresh);
  document.addEventListener('stream20:missing',updateSizes);
  document.addEventListener('stream20:item-added',e=>{
    const sc=$('allItems');if(!sc||!e.detail)return;
    const row=Array.from(sc.querySelectorAll('.pack-check')).find(el=>el.dataset.id===e.detail);
    if(!row)return;
    const frame=sc.getBoundingClientRect(),pos=row.getBoundingClientRect();
    if(pos.bottom>frame.bottom||pos.top<frame.top)sc.scrollTop+=pos.top-frame.top-sc.clientHeight/2+pos.height/2;
    updateSizes();
  });
  document.addEventListener('scroll',e=>{if(e.target.id==='allItems'&&space!=='nature'){scroll=e.target.scrollTop;updateSizes();}},true);
  app.addEventListener('transitionend',updateSizes);
  if(window.ResizeObserver)new ResizeObserver(updateSizes).observe(view);
  view.addEventListener('toggle',updateSizes,true);
  document.addEventListener('click',e=>{
    const el=e.target.closest('button,a');
    if(!el)return;
    if(el.matches('.pack-check,.pack-skip'))flash=el.dataset.id;
    if(el.id==='breathe'||el.id==='pauseDraft')enterNature();
    if(el.id==='returnToday')resume();
    if(el.id==='openList')deep(true);
    if(el.id==='foldList')deep(false);
    if(el.id==='soundToday'){
      if(window.stream)window.stream.toggleSound();else message('声音尚未就绪，清单可以照常使用');
    }
  },true);
  document.addEventListener('keydown',e=>{
    if(e.key!=='Escape'||e.defaultPrevented||q('dialog[open]'))return;
    if(space==='deep')deep(false);
    else if(space==='nature'&&!window.stream?.isQuiet)resume();
  },true);
  window.addEventListener('river-ready',syncRiver);
  window.addEventListener('river-time',e=>updateClock(e.detail));
  window.addEventListener('river-audio',e=>audioState(e.detail));
  window.addEventListener('river-message',e=>message(e.detail));
  window.addEventListener('river-quiet',e=>{body.classList.toggle('no-chrome',e.detail);back.inert=e.detail;});
  swipe();refresh();syncRiver();alignEditor();
  if('serviceWorker' in navigator&&location.protocol!=='file:'&&window.isSecureContext&&document.currentScript?.src){
    const sw=navigator.serviceWorker;
    let worker,timer;
    function collect(){
      clearTimeout(timer);
      if(worker)timer=setTimeout(()=>{
        const list=performance.getEntriesByType('resource').filter(e=>e.name.includes('/river/assets/')&&!(e.responseStatus>=400)).map(e=>e.name);
        worker.postMessage({type:'stream20-accessed',list});
      },45);
    }
    sw.addEventListener('message',e=>{
      if(e.data?.type!=='stream20-state')return;
      const {photos,tracks}=e.data;
      window.StreamOffline={status:()=>'已缓存 '+photos+' 张画面、'+tracks+' 组声音'};
      window.dispatchEvent(new Event('stream-offline-change'));
    });
    function showUpdate(){
      if($('upgrade-note'))return;
      const note=document.createElement('aside');note.id='upgrade-note';note.setAttribute('role','status');
      note.textContent='新版本已准备好。保存输入，关闭所有自我观察本页面后重新打开即可更新。';
      const b=document.createElement('button');b.className='btn ghost sm';b.textContent='知道了';b.onclick=()=>note.remove();
      note.append(b);body.append(note);
    }
    sw.register('./sw.js',{scope:'./',updateViaCache:'none'}).then(reg=>{
      const waiting=()=>{if(reg.waiting&&sw.controller)showUpdate()};
      waiting();
      reg.addEventListener('updatefound',()=>reg.installing?.addEventListener('statechange',waiting));
      document.addEventListener('visibilitychange',()=>{if(!document.hidden&&navigator.onLine)reg.update().catch(()=>{});});
      return sw.ready;
    }).then(reg=>{
      worker=reg.active;collect();
      if(window.PerformanceObserver)new PerformanceObserver(collect).observe({entryTypes:['resource']});
    }).catch(()=>{});
  }
})();
