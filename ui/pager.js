// A single owner for finger motion, tab clicks and settling. The URL remains
// the last committed route until the paper comes to rest.
const pages=(()=>{
  const order=['plan','tl','home','capture'],last=order.length-1;
  const body=document.body,track=$('#page-track'),touch=$('#page-touch'),glass=$('#app>.paper-glass');
  const cache=createPageCache(order,track),rules=PageMotion.settings;
  const systemMotion=matchMedia('(prefers-reduced-motion:reduce)');
  const ownGesture=[
    'input','textarea','select','option','[contenteditable]:not([contenteditable=false])',
    '[draggable=true]','[role=slider]','[role=scrollbar]','[data-no-page-swipe]',
    '[data-schedule]','.leaf-picker','.pack-place','dialog','[role=dialog]',
    '#day-picker','#week-shell','#month-scroller','#chat-feed','pre','code','canvas','iframe','video'
  ].join(',');
  let tabs=[],active=-1,x=0,width=1,drag=null,moving=false,animation=null,suppress=null,homeAction=null;
  let landscapeAction=null;
  let pendingRefresh=false;
  const river=createRiverMotion(systemMotion,flushRefresh);
  function deferRefresh(){
    if(!moving&&!river.active)return false;
    pendingRefresh=true;
    return true;
  }
  function flushRefresh(){
    if(!pendingRefresh)return;
    pendingRefresh=false;
    if(!identityLife.signal.aborted&&resolveRoute(location.hash)===route)refresh();
  }
  const limit=()=>systemMotion.matches?rules.reducedLimit:rules.rubberLimit;
  const safe=()=>ready&&!identityLife.signal.aborted&&!challenge&&!document.hidden&&
    resolveRoute(location.hash)===route&&!body.classList.contains('keyboard-open')&&
    !body.classList.contains('lifting')&&!ui.cal&&!$('dialog[open]')&&$('#navList')?.hidden;
  const available=()=>active>=0&&route===order[active]&&!river.active&&
    ['today','deep'].includes(body.dataset.space)&&safe();
  function independent(target){
    if(target.closest(ownGesture)||!window.getSelection()?.isCollapsed)return true;
    // Only on contact. A native horizontal scroller gets the entire gesture,
    // even when the contact begins at one of its own limits.
    for(let node=target;node&&node!==body;node=node.parentElement){
      if(node.scrollWidth>node.clientWidth+1&&/auto|scroll/.test(getComputedStyle(node).overflowX))return true;
    }
    return false;
  }
  function paint(position){
    x=position;
    track.style.transform='translate3d('+((active-x)*width)+'px,0,0)';
    const mist=Math.abs(x-Math.round(x))*width/rules.glassRamp;
    cache.expose(x,mist);
    paintGlass(glass,mist,x-active);
    // This sky control shares a row with the stationary clock. Counter its
    // horizontal displacement so it cannot travel across the date.
    if(homeAction){
      const distance=x-order.indexOf('home');
      if(!landscapeAction)homeAction.style.transform='translateX('+distance*width+'px)';
      homeAction.style.opacity=Math.max(0,1-Math.abs(distance));
    }
    const selected=Math.max(0,Math.min(last,x));
    tabs.forEach((tab,i)=>{
      const w=Math.max(0,1-Math.abs(i-selected));
      tab.style.setProperty('--selected',w*100+'%');
    });
  }
  function begin(){
    if(moving)return;
    width=$('#app').getBoundingClientRect().width||innerWidth;
    cache.warm();
    const action=cache.homeAction();
    // On short landscape screens this control normally sits outside the paper
    // window. Preserve its exact resting position while the papers are clipped.
    if(action&&action.closest('body')?.dataset.space!=='deep'&&
      matchMedia('(orientation:landscape) and (max-height:790px) and (min-width:620px), (orientation:landscape) and (max-height:530px)').matches){
      const rect=action.getBoundingClientRect();
      landscapeAction=action;
      homeAction=action.cloneNode(true);
      homeAction.id='page-sky-action';
      homeAction.removeAttribute('data-do');
      homeAction.classList.remove('restart-link');
      homeAction.inert=true;
      homeAction.setAttribute('aria-hidden','true');
      Object.assign(homeAction.style,{position:'fixed',top:rect.y+'px',right:'auto',
        left:rect.x-(order.indexOf('home')-active)*width+'px',width:rect.width+'px'});
      action.style.visibility='hidden';
      body.append(homeAction);
    }else if(innerWidth<620)homeAction=action;
    moving=true;
    body.classList.add('page-sliding');
    paint(x);
  }
  function freeze(){
    if(!animation)return;
    cancelAnimationFrame(animation.id);
    animation=null;
  }
  function reset(){
    freeze();
    if(drag)cancelAnimationFrame(drag.frame);
    drag=null;
    river.reset();
    x=active;
    if(!moving)return;
    moving=false;
    if(landscapeAction){
      landscapeAction.style.removeProperty('visibility');
      homeAction.remove();
      homeAction=landscapeAction=null;
    }else if(homeAction){
      homeAction.style.removeProperty('transform');
      homeAction.style.removeProperty('opacity');
      homeAction=null;
    }
    cache.expose(active);
    paintGlass(glass,0);
    body.classList.remove('page-sliding');
    track.style.removeProperty('transform');
    for(const tab of tabs){
      tab.style.removeProperty('--selected');
    }
    cache.later();
    flushRefresh();
  }
  function finish(goal){
    const commit=active!==goal&&available();
    freeze();
    if(commit){
      // No synthetic hashchange: the existing router runs exactly once.
      // Keeping the rail mounted through render prevents a height transition
      // between the old and the new paper.
      try{
        history.pushState(null,'',cache.hashFor(order[goal]));
        pendingRefresh=false; // The incoming page already reads the latest data.
        enterRoute();
      }finally{reset()}
    }else reset();
  }
  function settle(goal,speed=0){
    freeze();
    if(systemMotion.matches||Math.abs(x-goal)*width<rules.stopPx){finish(goal);return}
    const bounce=x<0||x>last;
    const state={goal,start:performance.now(),step:PageMotion.spring(x,goal,speed,width,limit(),bounce)};
    function tick(time){
      if(animation!==state)return;
      const point=state.step(time-state.start);
      state.velocity=point.velocity;
      if(point.done){finish(goal);return}
      paint(point.position);
      state.id=requestAnimationFrame(tick);
    }
    animation=state;
    state.id=requestAnimationFrame(tick);
  }
  function cancel(){
    if(!drag)return;
    cancelAnimationFrame(drag.frame);
    drag=null;
    if(river.active)river.cancel();
    if(moving)settle(active);
  }
  function down(e){
    suppress=null;
    if(drag&&e.pointerId!==drag.id){cancel();return}
    // A desktop drag can use the landscape itself. Keep mouse selection
    // and normal controls on the paper independent from touch gestures.
    const mouse=e.pointerType==='mouse'&&e.target.closest('#page-touch,#river-land');
    if(!e.isPrimary||e.button!==0||(!mouse&&!['touch','pen'].includes(e.pointerType))||e.defaultPrevented||
      !e.target.closest('#app,#page-touch,#river-land,#returnToday,#breathe')||!safe())return;
    if(e.clientX<=rules.systemEdge||e.clientX>=innerWidth-rules.systemEdge||
      Math.abs((window.visualViewport?.scale||1)-1)>.01)return;
    if(!moving&&!river.active&&independent(e.target))return;
    const canTurn=!mouse&&!!e.target.closest('#app,#page-touch')&&available();
    const canPull=!moving&&river.accepts(e.target);
    if(!canTurn&&!canPull)return;
    // x is the last painted position, including in the middle of a rebound.
    freeze();
    river.freeze();
    drag={id:e.pointerId,sx:e.clientX,sy:e.clientY,lastX:e.clientX,start:x,raw:PageMotion.edge(x,last,limit(),true),
      samples:PageMotion.samples(-e.clientX,e.timeStamp),at:e.timeStamp,canTurn,canPull,horizontal:false,vertical:false};
  }
  function follow(finger,clientX){
    // Discard movement past a neighbor on a wide screen. The first pixel
    // back must move the paper again, without having to undo the excess.
    finger.raw=PageMotion.advance(finger.start,finger.raw+(finger.lastX-clientX)/width,last);
    finger.lastX=clientX;
    return PageMotion.edge(finger.raw,last,limit());
  }
  function move(e){
    if(!drag||e.pointerId!==drag.id)return;
    const dx=e.clientX-drag.sx,dy=e.clientY-drag.sy;
    if(!drag.horizontal&&!drag.vertical){
      const axis=PageMotion.axis(dx,dy);
      if(!axis)return;
      if(!safe()||!window.getSelection()?.isCollapsed){cancel();return}
      if(axis==='y'){
        if(!drag.canPull||Math.abs(dy)<Math.abs(dx)||!river.validDirection(dy)){cancel();return}
        drag.vertical=true;
        river.begin(drag);
      }else{
        if(!drag.canTurn||!available()){cancel();return}
        drag.horizontal=true;
        begin();
      }
      // Capture only after the axis is decided. A list can still scroll
      // natively, including upward from its first item.
      if(e.buttons&&e.isTrusted)touch.setPointerCapture(e.pointerId);
    }
    if(drag.vertical){river.move(drag,e);return;}
    for(const sample of e.getCoalescedEvents?.()||[])drag.samples.add(-sample.clientX,sample.timeStamp);
    drag.samples.add(-e.clientX,e.timeStamp);
    // Keep the velocity samples, draw the latest position at the next display
    // refresh. No easing and no queue of older finger positions.
    const finger=drag;
    finger.position=follow(finger,e.clientX);
    if(!finger.frame)finger.frame=requestAnimationFrame(()=>{
      finger.frame=0;
      if(drag===finger)paint(finger.position);
    });
  }
  function up(e){
    if(!drag||drag.id!==e.pointerId)return;
    const finger=drag;
    cancelAnimationFrame(finger.frame);
    drag=null;
    if(!moving&&!river.active)return;
    suppress={id:e.pointerId,until:performance.now()+rules.clickMs};
    if(river.active){river.up(finger,e);return;}
    if(!finger.horizontal){settle(Math.round(Math.max(0,Math.min(last,x))));return}
    finger.samples.add(-e.clientX,e.timeStamp);
    const end=follow(finger,e.clientX);
    if(end!==x)paint(end);
    const release=finger.samples.release(e.timeStamp);
    const goal=PageMotion.target(finger.start,x,last,width,release);
    settle(goal,release.speed);
  }
  function click(e){
    if(suppress&&e.detail&&performance.now()<suppress.until&&
      (e.pointerId==null||e.pointerId===suppress.id||e.target===touch||e.target.id==='river-land')){
      suppress=null;
      e.preventDefault();
      e.stopImmediatePropagation();
      return;
    }
    if(e.target.closest('#navOther')){reset();return}
    const tab=e.target.closest('nav.tabs .in a[data-r]');
    if(!tab||e.defaultPrevented||e.button||e.altKey||e.metaKey||e.ctrlKey||e.shiftKey)return;
    const goal=order.indexOf(tab.dataset.r);
    if(goal<0)return;
    if(!available()){
      // A tab from an extension page returns to the same explicitly chosen
      // timeline date. Other links to #tl still mean the current civil day.
      if(active<0&&tab.dataset.r==='tl'&&$('#navList').hidden&&!$('dialog[open]')&&!challenge){
        const hash=cache.hashFor('tl');
        if(hash!==tab.hash){e.preventDefault();location.hash=hash}
      }
      return;
    }
    e.preventDefault();
    e.stopImmediatePropagation();
    if(drag||(!moving&&goal===active))return;
    if(systemMotion.matches&&!moving){finish(goal);return}
    const velocity=animation?.velocity||0;
    begin();
    settle(goal,velocity*width/1000);
  }
  function mount(view,context,html){
    const index=order.indexOf(context.route);
    const enabled=ready&&index>=0&&!isWriting()&&!ui.copy;
    if(!enabled||index!==active){
      if(!enabled)reset();
      active=enabled?index:-1;
      x=active;
    }
    if(enabled&&!tabs.length)tabs=order.map(name=>$('nav.tabs .in [data-r="'+name+'"]'));
    return cache.mount(view,context,html,enabled);
  }
  // A rapid tap after a drag can produce down/up but no compatibility click
  // in mobile browsers. Handle just a short tap in the fixed bar, once.
  const bar=$('nav.tabs');
  const canTap=tab=>!drag&&!river.active&&ready&&!challenge&&!identityLife.signal.aborted&&!$('dialog[open]')&&
    ($('#navList').hidden||tab.closest('#navList,#navOther'));
  let press=null;
  bar.addEventListener('touchstart',e=>{
    const tab=e.target.closest('a[data-r],#navOther');
    press=tab&&canTap(tab)&&e.touches.length===1?{tab,finger:e.touches[0],at:e.timeStamp}:null;
  },{passive:true});
  const sameTap=point=>press&&point&&point.identifier===press.finger.identifier&&
    Math.hypot(point.clientX-press.finger.clientX,point.clientY-press.finger.clientY)<=rules.tapSlop;
  bar.addEventListener('touchmove',e=>{if(e.touches.length!==1||!sameTap(e.touches[0]))press=null},{passive:true});
  bar.addEventListener('touchcancel',()=>{press=null},{passive:true});
  bar.addEventListener('touchend',e=>{
    const end=e.changedTouches[0],tap=press,short=sameTap(end);
    press=null;
    if(!short||e.touches.length||!e.cancelable||e.timeStamp-tap.at>rules.clickMs||!canTap(tap.tab))return;
    if(!tap.tab.contains(document.elementFromPoint(end.clientX,end.clientY)))return;
    e.preventDefault();
    tap.tab.click();
  },{passive:false});
  const opts={passive:true,capture:true};
  // WebKit does not support directional touch-action:pan-down. Cancel
  // only a confirmed pull from the top, never a normal scroll or pinch.
  $('#app').addEventListener('touchmove',e=>{
    if(drag?.vertical&&e.touches.length===1&&e.cancelable)e.preventDefault();
  },{passive:false,capture:true});
  window.addEventListener('pointerdown',down,opts);
  window.addEventListener('pointermove',move,opts);
  window.addEventListener('pointerup',up,opts);
  window.addEventListener('pointercancel',e=>{if(e.pointerId===drag?.id)cancel()},opts);
  touch.addEventListener('lostpointercapture',e=>{if(e.pointerId===drag?.id)cancel()});
  window.addEventListener('click',click,true);
  window.addEventListener('pagehide',reset);
  window.addEventListener('blur',reset);
  window.addEventListener('resize',()=>{reset();cache.resize()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)reset();else cache.later()});
  systemMotion.addEventListener('change',()=>{if(animation)finish(animation.goal)});
  identityLife.signal.addEventListener('abort',reset);
  return {mount,reset,deferRefresh,restore:cache.restore,dateFor:cache.dateFor,invalidate:cache.invalidate};
})();
