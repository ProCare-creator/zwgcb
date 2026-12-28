(function(g){
  'use strict';
  function boot(){
    if(g.stream)return;
    const $=id=>document.getElementById('river-'+id);
    const notify=(key,detail)=>g.dispatchEvent(new CustomEvent('river-'+key,{detail}));
    const cfg=g.StreamConfig, media=cfg.resources;
    const prefs=new g.StreamPreferences(cfg.levels);
    const shell=$('shell'), panel=$('sheet');
    const life=new AbortController();
    const on=(el,event,fn)=>el.addEventListener(event,fn,{signal:life.signal});
    const click=(id,fn)=>on($(id),'click',fn);
    const fmt=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
    const range=(el,n)=>{el.value=n;el.style.setProperty('--value',(100*n/el.max)+'%');};
    const stateNames={off:'未开启',loading:'正在载入',playing:'播放中',paused:'暂停',error:'载入失败，可重试'};
    let scene,photo,warningTimer,background=false,worldActive=false;
    const view=new g.StreamView($('photo'),media.images,v=>{
      photo=v;
      if(v.mode==='missing') message('本季画面不可用，请检查本地文件或离线缓存');
      else if(!shell.dataset.loaded){shell.dataset.loaded='true';performance.mark('stream-visible');}
      details();
      notify('photo',v);
    });
    const audio=g.StreamAudio ? new g.StreamAudio({onStatus:soundState}) : null;
    const clock=new g.StreamTime.LocalClock(cfg,update,()=>prefs.environment);
    on(g,'stream:zone',()=>clock.tick());
    const getAudio=()=>audio?.status() || {state:'error',enabled:false,active:[],errors:['audio']};
    const channels={};
    function message(text){
      clearTimeout(warningTimer);$('note').textContent=text;
      notify('message',text);
      warningTimer=setTimeout(()=>$('note').textContent='',3800);
    }
    function motionLabel(){
      if(prefs.environment.motion==='static')return '已选择静态画面';
      if(!scene.scene.videoEnabled)return '此时段为静态画面';
      const motion=view.motion?.status();
      return ({
        loading:'正在载入动态画面',playing:scene.scene.video.label,paused:'动态画面已暂停',
        reduced:'已按设备设置减少动态',offline:'离线，暂用静态画面',
        slow:'网络较慢，暂用静态画面',blocked:'播放受限，暂用静态画面',
        error:'视频暂不可用，显示静态画面',static:'静态画面'
      })[motion?.state]||'';
    }
    function details(){
      if(!panel.open||!scene)return;
      const sound=getAudio(), s=cfg.calendar.seasons[scene.season];
      const motion=motionLabel();
      const label=[s.name+'季 · '+scene.phaseName,motion].filter(Boolean).join('　');
      if($('landscape').textContent!==label)$('landscape').textContent=label;
      const mode={linear:'线性光过渡',static:'静态校样',nearest:'所需图片不全，沿用本季已载入校样',backup:'低清备用',missing:'加载失败'};
      const names=photo?.ids.map(k=>media.images[k].label).join(' → ')||'';
      const visual=photo?names+' · '+mode[photo.mode]:'读取中';
      const note=scene.scene.registered?'': '本季昼夜待补，沿用本季基准。';
      $('material').textContent=visual+'。'+note;
      if(!$('info').open)return;
      const tracks=sound.active.map(k=>cfg.tracks[k]+' · '+(scene.scene.stems[k]?.url||''));
      const sources=photo?.ids.map(k=>media.images[k].source).join('\n');
      const local=g.StreamOffline?.status() || (document.getElementById("river/assets/visual/day.webp")?'随身版 · 压缩素材已内嵌':location.protocol==='file:'?'本地文件':navigator.serviceWorker?.controller?'由应用缓存管理':'本地网页');
      const failure=sound.errors.length?'失败项　'+sound.errors.map(k=>cfg.tracks[k]||k).join('、'):'';
      $('actual').textContent=[
        '当前时间　'+fmt(scene.realDate)+' '+scene.realTime,
        (scene.simulated?'调试预览':'自然环境')+'　'+s.name+'季 · '+scene.phaseName+'　'+scene.time,
        '天气预设　'+scene.weather+'，未联网',
        visual+(photo?.mode==='linear'?'　后图 '+(photo.mix*100).toFixed(1)+'%':''),
        note,photo?.paths.join('\n'),sources,motion&&'画面　'+motion,
        view.motion?.status().state==='playing'&&scene.scene.video?.source,
        '声音　'+scene.scene.soundStatus+' · '+stateNames[sound.state],...tracks,failure,
        scene.season==='winter'?'冬季沿用静默枝叶、无鸟鸣和滴水的设定。':'',
        '离线　'+local
      ].filter(Boolean).join('\n');
    }
    function soundState(status){
      const active=status.enabled;
      $('sound').setAttribute('aria-pressed',active);
      $('sound').setAttribute('aria-label',active?'关闭声音':'开启声音');
      $('power').setAttribute('aria-checked',active);
      $('audio-state').textContent=status.enabled&&status.errors.length?'部分声部不可用':stateNames[status.state];
      if(status.state==='error'&&audio)message('声音暂时不可用，轻触声音键重试');
      details();
      notify('audio',status);
    }
    function toggleAudio(){
      if(!audio)return message('声音模块暂时不可用');
      const s=getAudio();
      if(s.enabled&&s.state!=='paused')audio.stop();
      else audio.start();
    }
    function levels(){
      const values=prefs.levels();
      values.master*=scene?.volume??1;
      for(const [track,gain] of Object.entries(scene.gains))values[track]*=gain;
      audio?.setLevels(values);
      for(const [key,c] of Object.entries(channels)){
        const muted=!!prefs.muted[key], unavailable=key!=='master'&&!scene.scene.stems[key];
        c.button.disabled=c.slider.disabled=unavailable;
        c.row.classList.toggle('river-unavailable',unavailable);
        const percent=Math.round(prefs.values[key]*100);
        range(c.slider,percent);
        c.out.textContent=unavailable?'无':muted?'静音':percent+'%';
        c.button.setAttribute('aria-pressed',muted);
        c.button.setAttribute('aria-label',(muted?'恢复':'静音')+cfg.tracks[key]);
      }
    }
    // The clock and environment preferences are always live. Don't start a
    // second video decoder (or a network transfer) behind the welcome screen,
    // a film or an unrelated page. Standalone river pages have no curtain.
    let checkingAccess=false,checkingUpdate=false,settled=false,settleTimer;
    const inSettings=()=>document.getElementById('view')?.dataset.view==='settings';
    let settingsVisible=inSettings();
    function resetSettle(){
      clearTimeout(settleTimer);settleTimer=undefined;settled=false;
    }
    function syncView(){
      const visible=!worldActive&&!checkingAccess&&(!checkingUpdate||shell.dataset.mode==='nature')&&shell.dataset.mode!=='other'&&
        !shell.classList.contains('world-poster')&&!document.getElementById('world-curtain');
      if(!visible){
        resetSettle();
        view.visible(false);
        if(view.motion.video?.networkState===HTMLMediaElement.NETWORK_LOADING)view.motion.clear();
        return;
      }
      // The journal is often visible for just a moment between a film and
      // another action. Use the bundled still until the reader settles here.
      const compact=matchMedia('(pointer:coarse)').matches||Math.min(innerWidth,innerHeight)<=600||
        navigator.connection?.saveData||/^(slow-2g|2g|3g)$/.test(navigator.connection?.effectiveType)||
        navigator.connection?.downlink>0&&navigator.connection.downlink<3;
      const header=shell.dataset.mode==='today'||shell.dataset.mode==='deep';
      if(scene&&header&&!settled&&(compact||settingsVisible)&&g.StreamPreviews){
        view.preview(scene.visual);
        if(!settleTimer)settleTimer=setTimeout(()=>{
          settleTimer=undefined;settled=true;syncView();
        },settingsVisible?3200:1600);
        return;
      }
      if(!header)resetSettle();
      const motion=prefs.environment.motion;
      if(scene)view.update(scene.visual,{motion:settingsVisible&&header&&compact&&motion==='auto'?'static':motion,scene});
      view.visible(true);
    }
    on(g,'stream20:checking-access',e=>{checkingAccess=e.detail;syncView()});
    on(g,'stream20:checking-update',e=>{checkingUpdate=e.detail;syncView()});
    on(document,'stream20:render',()=>{
      if(settingsVisible!==inSettings()){settingsVisible=inSettings();resetSettle();syncView()}
    });
    on(g,'stream20:scene-ready',syncView);
    function update(next){
      const needsLevels=!scene||next.season!==scene.season||next.volume!==scene.volume||
        Object.keys(next.gains).some(k=>scene.gains[k]!==next.gains[k]);
      scene=next;
      shell.dataset.season=scene.season;shell.dataset.phase=scene.phase;
      const dim=scene.season==='summer' && scene.scene.image==='night';
      panel.classList.toggle('river-dim',dim);
      g.StreamFace.paint($('digits'),$('date'),scene);
      $('clock').dateTime=fmt(scene.realDate)+'T'+scene.realTime;
      syncView();
      audio?.setScene(scene.scene.soundBank,scene.minute/60,scene.phase,scene.activity);
      if(needsLevels)levels();
      if(panel.open)controls();
      notify('time',scene);
    }
    function controls(){
      const {season,period,motion}=prefs.environment;
      for(const [name,value] of Object.entries({season,period,motion:motion==='static'?'static':'dynamic'})){
        for(const b of $(name).children)b.setAttribute('aria-pressed',b.value===value);
      }
      const automatic=season==='auto'&&period==='auto';
      $('natural-reset').disabled=automatic;
      $('restore').textContent=automatic?'回到此刻':'回到偏好';
      if(document.activeElement!==$('sim-date'))$('sim-date').value=fmt(scene.date);
      for(const button of $('seasons').children)button.setAttribute('aria-pressed',button.value===scene.season);
      for(const button of $('periods').children)button.setAttribute('aria-pressed',button.value===scene.phase);
      if(document.activeElement!==$('moment'))$('moment').value=scene.time;
      range($('minute'),Math.floor(scene.minute));
      $('when').textContent=(scene.simulated?'模拟':automatic?'此刻':'偏好')+' · '+cfg.calendar.seasons[scene.season].name+'季'+scene.phaseName;
      $('replay').textContent=clock.running?'停止演示':'演示一天 · '+cfg.demoSeconds+' 秒';
      details();
    }
    function applyEnvironment(changes){
      const retry=changes.motion==='dynamic'&&view.motion.status().state==='error';
      $('remember').hidden=prefs.setEnvironment(changes);
      if(retry)view.motion.retry();
      clock.reset();
    }
    function build(){
      function choice(section,key,label,handler,accessibleName){
        const b=document.createElement('button');
        b.type='button';
        if(accessibleName)b.setAttribute('aria-label',accessibleName);
        b.value=key;b.innerHTML=label;$(section).append(b);on(b,'click',handler);
      }
      function preference(group,id,label,accessibleName){
        choice(group,id,label,()=>applyEnvironment({[group]:id}),accessibleName);
      }
      preference('season','auto','自动','自动，跟随当前季节');
      preference('period','auto','自动','自动，跟随当前时间');
      for(const [id,s] of Object.entries(cfg.calendar.seasons))preference('season',id,s.name,s.name+'季');
      for(const [id,p] of Object.entries(cfg.proofs))preference('period',id,p.name+'<small>'+p.at+'</small>',p.name+' '+p.at);
      preference('motion','dynamic','动态溪流');
      preference('motion','static','静态画面');
      for(const [id,s] of Object.entries(cfg.calendar.seasons))choice('seasons',id,s.name,()=>clock.season(id));
      for(const [id,p] of Object.entries(cfg.proofs))choice('periods',id,p.name+'<small>'+p.at+'</small>',()=>clock.setTime(g.StreamTime.minutes(p.at)));
      for(const [key,label] of Object.entries(cfg.tracks)){
        const row=document.createElement('div');row.className='river-channel';
        row.innerHTML='<button type="button" id="river-mute-'+key+'"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 8h3l4-4v12l-4-4H2z"/><path class="river-wave" d="M12 7Q15 10 12 13M15 5Q20 10 15 15"/><path class="river-strike" d="m13 8 4 4m0-4-4 4"/></svg>'+label+'</button>'+
          '<input type="range" id="river-vol-'+key+'" aria-label="'+label+'" min="0" max="100" step="1"><output></output>';
        $(key==='master'?'levels':'stems').append(row);
        const [button,slider,out]=row.children;
        channels[key]={row,button,slider,out};
        on(button,'click',()=>{prefs.muted[key]=!prefs.muted[key];prefs.save();levels();});
        on(slider,'input',()=>{prefs.values[key]=slider.valueAsNumber/100;prefs.muted[key]=false;levels();});
        on(slider,'change',()=>prefs.save());
      }
    }
    function setPanel(debug=false){
      if(!debug&&scene?.simulated)clock.reset();
      panel.classList.toggle('river-preview',debug);
      panel.setAttribute('aria-label',$('caption').textContent=debug?'环境调试':'环境设置');
      $('back').hidden=$('sim').hidden=!debug;
      $('natural').hidden=$('natural-reset').hidden=debug;
      $('debug').hidden=debug;
      $('hide').hidden=shell.dataset.mode!=='nature';
      $('info').open=false;
      $('balance').open=debug;
      shell.classList.add('river-covered');
      if(!panel.open)panel.showModal();
      $('scroll').scrollTop=0;controls();levels();soundState(getAudio());
    }
    function quiet(value){
      value=!!value&&shell.dataset.mode==='nature';
      shell.classList.toggle('river-quiet',value);
      $('hud').inert=value;
      $('land').setAttribute('aria-label',value?'恢复界面':'隐藏界面');
      if(panel.open)panel.close();
      if(value)$('land').focus({preventScroll:true});
      notify('quiet',value);
    }
    function setMode(mode){
      if(!['today','nature','deep','other'].includes(mode))return;
      if(shell.dataset.mode===mode)return;
      // 模式切换只影响可见性，不重建音频、画布或时钟。
      if(panel.open)panel.close();
      if(shell.classList.contains('river-quiet'))quiet(false);
      if(mode!=='nature'&&shell.contains(document.activeElement))document.activeElement.blur();
      shell.dataset.mode=mode;
      syncView();
      shell.inert=mode!=='nature';
      shell.setAttribute('aria-hidden',String(shell.inert));
      notify('mode',mode);
    }
    function hidden(value){
      if(background===value)return;
      background=value;
      if(value){resetSettle();clock.hidden(true);view.rest();audio?.setHidden(true);prefs.save();}
      else{clock.hidden(false);audio?.setHidden(worldActive);}
    }
    function setWorldActive(value){
      worldActive=!!value;
      syncView();
      audio?.setHidden(background||worldActive);
    }
    function destroy(){
      life.abort();clearTimeout(warningTimer);resetSettle();clock.destroy();view.destroy();audio?.destroy();
      if(panel.open)panel.close();
      delete g.stream;
    }
    build();
    click('natural-reset',()=>applyEnvironment({season:'auto',period:'auto'}));
    click('power',toggleAudio);click('sound',toggleAudio);
    click('settings',()=>setPanel());click('debug',()=>setPanel(true));click('back',()=>setPanel());
    click('land',()=>quiet(!shell.classList.contains('river-quiet')));click('hide',()=>quiet(true));
    click('close',()=>panel.close());click('sheet',e=>{if(e.target===panel)panel.close();});
    on(panel,'close',()=>{
      if(panel.open)return;
      shell.classList.remove('river-covered');
      if(scene?.simulated||clock.running)clock.reset();
    });
    click('restore',()=>clock.reset());click('replay',()=>clock.toggleDay());
    click('defaults',()=>{prefs.reset();levels();});
    if(document.fullscreenEnabled&&document.documentElement.requestFullscreen){
      $('fullscreen').hidden=false;
      click('fullscreen',async()=>{
        try{
          if(document.fullscreenElement)await document.exitFullscreen();
          else await document.documentElement.requestFullscreen();
        }catch{$('fullscreen').hidden=true;}
        panel.close();
      });
      on(document,'fullscreenchange',()=>$('fullscreen').textContent=document.fullscreenElement?'退出全屏':'全屏显示');
    }
    on($('info'),'toggle',details);
    on($('minute'),'input',e=>clock.setTime(e.target.valueAsNumber));
    on($('moment'),'change',e=>{if(e.target.value)clock.setTime(g.StreamTime.minutes(e.target.value));});
    on($('sim-date'),'change',e=>{if(e.target.value&&e.target.validity.valid)clock.setDate(e.target.value.split('-').map(Number));});
    // 环境对话框不向业务表单冒泡。保留浏览器自身的 Tab 和 Escape 处理。
    for(const type of ['click','change','input','keydown'])on(panel,type,e=>e.stopPropagation());
    on(document,'keydown',e=>{
      if(shell.dataset.mode!=='nature'||panel.open||e.defaultPrevented||e.isComposing)return;
      if(e.target.closest?.('textarea,select,[contenteditable],dialog'))return;
      if(e.repeat||e.metaKey||e.altKey||e.ctrlKey||e.target.tagName==='INPUT')return;
      if(e.key==='Escape'&&!panel.open)quiet(false);
      if(e.key.toLowerCase()==='d'){if(!panel.open)quiet(false);setPanel(true);}
    });
    on(document,'visibilitychange',()=>hidden(document.hidden));
    on(g,'pagehide',e=>{hidden(true);if(!e.persisted)destroy();});
    on(g,'pageshow',()=>hidden(document.hidden));
    on(g,'stream-offline-change',details);
    on(g,'river-motion',details);
    on(g,'storage',e=>{
      if(e.key!==g.StreamPreferences.environmentKey&&e.key!==null)return;
      prefs.readEnvironment();$('remember').hidden=true;
      clock.tick();
    });
    g.stream={
      clock,view,audio,prefs,config:cfg,get scene(){return scene;},
      get mode(){return shell.dataset.mode;},get isQuiet(){return shell.classList.contains('river-quiet');},
      quiet,setMode,setWorldActive,toggleSound:toggleAudio,openSettings:()=>setPanel(),debug:()=>setPanel(true),destroy
    };
    setMode(document.body.dataset.space);
    clock.tick();soundState(getAudio());
    if(document.hidden)hidden(true);
    notify('ready',g.stream);
  }
  // 常规版 defer 加载。便携版内联时等待资源块、业务外壳和事件监听器就绪。
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});
  else boot();
})(globalThis);
