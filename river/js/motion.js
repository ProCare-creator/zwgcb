// A single silent decoder is shared by the paper, checklist and river views.
// The registered photograph or mixed-light canvas stays underneath at all times.
(function(g){
  'use strict';
  function exposure(scene){
    const {ids,mix}=scene.visual;
    if(ids.length===1)return 1;
    // Fade into the existing dawn/dusk light, never tint or reverse a movie.
    if(ids[1]==='dusk')return Math.max(0,1-(scene.minute-900)/90);
    if(ids[0]==='night')return Math.min(1,Math.max(0,(scene.minute-360)/30));
    return 1-Math.min(mix,1-mix)*.8;
  }
  class Motion{
    constructor(root){
      this.root=root;
      this.state='idle';
      this.shown=true;
      this.generation=0;
      this.reduce=matchMedia('(prefers-reduced-motion: reduce)');
      this.network=navigator.connection;
      this.life=new AbortController();
      const on=(el,event,fn)=>el?.addEventListener(event,fn,{signal:this.life.signal,passive:true,capture:true});
      const refresh=()=>this.retry();
      on(g,'online',refresh);on(g,'offline',refresh);
      on(this.reduce,'change',refresh);on(this.network,'change',refresh);
      const gesture=()=>{
        if(this.state==='blocked'&&this.canRun())this.play();
      };
      on(document,'pointerdown',gesture);on(document,'touchend',gesture);on(document,'keydown',gesture);
    }
    retry(){
      this.failed=null;
      this.sync();
    }
    status(){
      return {state:this.state,id:this.id||this.scene?.scene.image||null,src:this.video?.getAttribute('src')||null};
    }
    report(state){
      const key=state+'-'+this.status().id;
      if(this.last===key)return;
      this.last=key;this.state=state;
      this.root.dataset.motion=state;
      g.dispatchEvent(new CustomEvent('river-motion',{detail:this.status()}));
    }
    player(){
      if(this.video)return this.video;
      const v=this.video=document.createElement('video');
      v.className='river-movie';v.loop=true;v.defaultMuted=v.muted=true;
      v.playsInline=true;v.controls=false;v.disablePictureInPicture=true;
      v.disableRemotePlayback=true;v.tabIndex=-1;
      for(const flag of ['muted','playsinline','webkit-playsinline'])v.setAttribute(flag,'');
      v.setAttribute('aria-hidden','true');v.preload='none';
      const listen=(name,fn)=>v.addEventListener(name,fn,{signal:this.life.signal});
      listen('error',()=>{if(this.id&&v.error)this.fail()});
      // A transfer can take longer than the stall limit on mobile. Keep
      // the photograph up while the decoder continues to receive bytes.
      listen('progress',()=>{if(this.canRun()&&this.timeout)this.watch()});
      listen('waiting',()=>{if(this.canRun()&&!v.paused)this.watch()});
      listen('playing',()=>{if(!this.canRun())v.pause();else this.reveal()});
      listen('pause',()=>{
        // Mobile low-power policies sometimes pause without rejecting play().
        if(this.canRun()&&v.paused&&this.state==='playing'){
          this.hide();this.report('blocked');
        }
      });
      this.root.append(v);
      return v;
    }
    // A short-lived still of the outgoing frame bridges a source change.
    // Never keep a second playing video, and never show an empty decoder.
    hold(node){
      if(!node||this.reduce.matches||!this.shown||document.hidden||this.cover)return;
      const width=node.videoWidth||node.naturalWidth||node.width;
      const height=node.videoHeight||node.naturalHeight||node.height;
      if(!width||!height)return;
      const c=document.createElement('canvas');
      c.className='river-previous';c.width=width;c.height=height;
      try{c.getContext('2d',{alpha:false}).drawImage(node,0,0,width,height)}catch{return}
      this.cover=c;this.root.append(c);
      this.fadeTimer=setTimeout(()=>this.fade(),1300);
    }
    fade(){
      const c=this.cover;if(!c)return;
      clearTimeout(this.fadeTimer);
      this.cover=null;
      requestAnimationFrame(()=>{c.style.opacity='0'});
      setTimeout(()=>c.remove(),550);
    }
    hide(){
      if(this.video)this.video.style.opacity='0';
    }
    canRun(){return !!this.id&&this.shown&&!document.hidden&&!this.sleeping}
    clear(){
      this.generation++;
      clearTimeout(this.timeout);this.timeout=null;
      if(!this.id)return;
      const v=this.video;
      this.id=null;
      this.hide();
      v.autoplay=false;v.pause();v.removeAttribute('src');v.load();
    }
    fail(){
      this.failed=this.id;this.clear();this.fade();this.report('error');
    }
    watch(){
      clearTimeout(this.timeout);this.timeout=null;
      this.timeout=setTimeout(()=>{if(this.canRun())this.fail()},20000);
    }
    reveal(){
      if(!this.canRun())return;
      const v=this.video,n=this.generation;
      const ready=()=>{
        if(this.awaiting===n)this.awaiting=null;
        if(n!==this.generation||!this.canRun()||v.paused||v.readyState<2)return;
        clearTimeout(this.timeout);this.timeout=null;
        v.style.opacity=String(exposure(this.scene));
        this.report('playing');this.fade();
      };
      if(this.awaiting===n)return;
      this.awaiting=n;
      if(v.requestVideoFrameCallback)v.requestVideoFrameCallback(ready);
      else requestAnimationFrame(()=>requestAnimationFrame(ready));
    }
    play(){
      const n=++this.generation,v=this.video;
      v.autoplay=true;v.muted=true;
      this.report('loading');this.watch();
      v.play().then(()=>{
        if(this.generation===n&&this.canRun()&&v.readyState>=2)this.reveal();
      }).catch(e=>{
        if(n!==this.generation||!this.canRun())return;
        if(e.name!=='NotAllowedError'&&e.name!=='AbortError'){this.fail();return}
        clearTimeout(this.timeout);this.timeout=null;this.hide();this.fade();this.report('blocked');
      });
    }
    policy(){
      if(!this.scene?.scene.videoEnabled||this.choice==='static')return 'static';
      if(navigator.onLine===false)return 'offline';
      if(this.choice!=='dynamic'){
        if(this.reduce.matches)return 'reduced';
        if(this.network?.saveData||['slow-2g','2g'].includes(this.network?.effectiveType))return 'slow';
      }
      return '';
    }
    set({scene,motion='auto'},ready){
      if(this.choice!==motion||this.scene?.scene.image!==scene.scene.image)this.failed=null;
      this.choice=motion;this.scene=scene;this.ready=ready;this.sleeping=false;
      this.sync();
    }
    suspend(){
      this.sleeping=true;this.sync();
    }
    visible(show){this.shown=show;this.sync()}
    sync(){
      if(!this.scene||this.life.signal.aborted)return;
      const scene=this.scene.scene;
      if(!this.ready&&this.id&&this.choice!=='static'&&this.shown&&!this.sleeping&&!document.hidden&&navigator.onLine!==false)return;
      const reason=this.policy();
      if(reason||this.id&&this.id!==scene.image){
        if(this.id&&this.state==='playing'&&Number(this.video.style.opacity)>.5)this.hold(this.video);
        this.clear();
        if(reason){this.fade();this.report(reason);return}
      }
      if(this.sleeping||!this.shown||document.hidden){
        this.generation++;clearTimeout(this.timeout);this.timeout=null;
        if(this.id){this.video.autoplay=false;this.video.pause()}
        this.report('paused');return;
      }
      if(!this.ready)return;
      if(this.failed===scene.image){this.fade();this.report('error');return}
      if(this.id===scene.image){
        if(this.state==='playing')this.video.style.opacity=String(exposure(this.scene));
        else if(this.state==='paused')this.play();
        return;
      }
      const v=this.player();
      this.id=scene.image;
      v.src=scene.video.src;
      this.play();
    }
    destroy(){
      this.life.abort();this.clear();clearTimeout(this.fadeTimer);
      this.video?.remove();this.cover?.remove();
    }
  }
  g.StreamMotion=Motion;
})(globalThis);
