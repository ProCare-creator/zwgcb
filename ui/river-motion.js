// Only the decorative backing gets per-frame styles. Changing inherited
// variables on the body would also restyle every row of a long journal.
const plainPaper=matchMedia('(prefers-reduced-motion:reduce), (prefers-reduced-transparency:reduce), (prefers-contrast:more), (forced-colors:active)');
function paintGlass(layer,amount,offset){
  const active=amount>0&&!plainPaper.matches;
  layer.classList.toggle('gliding',active);
  if(!active){
    layer.style.removeProperty('--mist');
    layer.style.removeProperty('--glint');
    return;
  }
  layer.style.setProperty('--mist',Math.min(1,amount).toFixed(3));
  layer.style.setProperty('--glint',Math.round(50+Math.min(1,Math.max(-1,offset))*70)+'%');
}

function createRiverMotion(reduced,afterRest){
  const app=$('#app'),bar=$('nav.tabs'),glass=app.querySelector('.paper-glass');
  const body=document.body,photo=$('#river-photo'),rules=PageMotion.settings;
  const inNature=()=>body.dataset.space==='nature';
  const clamp=v=>Math.min(1,Math.max(0,v));
  let scene=null,animation=null;

  // A scrolling list owns the entire contact, even if it reaches its top
  // partway through. The header and unobstructed landscape always work.
  function accepts(target){
    if(scene)return true;
    if(!body.classList.contains('by-river'))return false;
    if(inNature())return !!target.closest('#river-land,#returnToday');
    if(!target.closest('#app,#page-touch,#breathe')||target.closest(
      '#day-shell,.tl-chart,.decision,[data-no-river-swipe]'))return false;
    // The extended checklist's own header collapses it before a further
    // downward pull can reveal the river. Its controls keep their taps.
    if(target.closest('.pack-stage,.pack-sheet header')&&
      (body.dataset.space==='deep'||target.closest('button,select,label')))return false;
    for(let node=target;node&&node!==body;node=node.parentElement){
      if(node.scrollTop>1)return false;
      if(node.scrollHeight>node.clientHeight+1&&!node.matches('#workspace,.leaf-scroll,#allItems')&&
        /auto|scroll/.test(getComputedStyle(node).overflowY))return false;
    }
    return true;
  }

  function paint(value){
    const s=scene;
    s.value=clamp(value);
    const y=s.value*s.height;
    const translate='translate3d(0,'+y+'px,0)';
    app.style.transform=bar.style.transform=translate;
    const fade=1-clamp(s.value*3);
    s.actions.style.opacity=fade;
    if(s.restart){
      s.restart.style.transform='translateY('+(-y)+'px)';
      s.restart.style.opacity=fade;
    }
    if(s.stage)s.stage.style.opacity=fade;
    photo.style.setProperty('--reveal',s.value);
    const show=s.quiet?0:clamp(1-(s.height-y)/110);
    s.controls.style.opacity=s.back.style.opacity=show;
    paintGlass(glass,Math.min(y,s.height-y)/rules.glassRamp,s.value*2-1);
  }
  function freeze(){
    if(!animation)return;
    cancelAnimationFrame(animation.frame);
    animation=null;
  }
  function reset(){
    freeze();
    if(!scene)return;
    const s=scene;
    scene=null;
    for(const node of [app,bar,s.restart])node?.style.removeProperty('transform');
    for(const node of [s.actions,s.controls,s.back,s.restart,s.stage])node?.style.removeProperty('opacity');
    photo.style.removeProperty('--reveal');
    paintGlass(glass,0);
    // Resolve the mode's off-screen transform with transitions still disabled.
    // Otherwise lifting the finger would start the button's CSS animation again.
    void app.offsetHeight;
    body.classList.remove('river-pulling');
    afterRest();
  }
  function finish(goal){
    if(!scene)return;
    if(goal!==Number(inNature()))document.dispatchEvent(new CustomEvent('stream20:river',{
      detail:goal?'nature':'return'
    }));
    reset();
  }
  function settle(goal,speed=0){
    if(!scene)return;
    freeze();
    const {value,height}=scene;
    if(reduced.matches||Math.abs(value-goal)*height<rules.stopPx){finish(goal);return;}
    const state={goal,start:performance.now(),step:PageMotion.spring(value,goal,speed,height)};
    const tick=time=>{
      if(state!==animation)return;
      const point=state.step(time-state.start);
      if(point.done){finish(goal);return;}
      paint(point.position);
      state.frame=requestAnimationFrame(tick);
    };
    animation=state;
    state.frame=requestAnimationFrame(tick);
  }
  function begin(finger){
    if(!scene){
      // Measured once. No layout reads or business renders while following a finger.
      const height=app.getBoundingClientRect().height+(parseFloat(getComputedStyle(app).bottom)||0);
      scene={height:Math.max(1,height),value:Number(inNature()),quiet:body.classList.contains('no-chrome'),
        actions:$('#skyActions'),controls:$('#river-actions'),back:$('#returnToday'),
        restart:$('#view .restart-link'),stage:$('#view .pack-stage')};
      body.classList.add('river-pulling');
    }
    finger.origin=scene.value;
    finger.samples=PageMotion.samples(finger.sy,finger.at);
    finger.lastY=finger.sy;
    finger.position=scene.value;
  }
  function follow(finger,e){
    for(const point of e.getCoalescedEvents?.()||[])finger.samples.add(point.clientY,point.timeStamp);
    finger.samples.add(e.clientY,e.timeStamp);
    finger.position=clamp(finger.position+(e.clientY-finger.lastY)/scene.height);
    finger.lastY=e.clientY;
  }
  function move(finger,e){
    follow(finger,e);
    if(!finger.frame)finger.frame=requestAnimationFrame(()=>{
      finger.frame=0;
      if(scene)paint(finger.position);
    });
  }
  function up(finger,e){
    if(!finger.vertical){settle(Math.round(scene.value));return;}
    follow(finger,e);
    if(scene.value!==finger.position)paint(finger.position);
    const release=finger.samples.release(e.timeStamp);
    settle(PageMotion.riverTarget(finger.origin,scene.value,scene.height,release),release.speed);
  }
  reduced.addEventListener('change',()=>{if(animation)finish(animation.goal)});
  return {accepts,begin,move,up,freeze,reset,get active(){return !!scene},
    validDirection:dy=>scene||(inNature()?dy<0:dy>0),cancel:()=>settle(Number(inNature()))};
}
