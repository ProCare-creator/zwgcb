/* Stage 13: continuous Web Audio playback from the approved prints and cue bank.
 * No network service, worklet, or autoplay dependency. See river/README.md.
 */
(function (g) {
  'use strict';
  const random = (a, b) => a + Math.random() * (b - a);
  const unit = n => Math.min(1, Math.max(0, Number(n) || 0));
  const db = n => Math.pow(10, n / 20);
  const halfPi = Math.PI / 2;
  const defaults = {master:.72, stream:.8, falls:.8, wind:.8, plants:.8, animals:.8, drops:.8};
  const batches = [['stream','falls'], ['wind','plants'], ['drops','animals']];
  // Independent stream, falls and forest changes. A stalled UI leaves a seamless loop.
  const rolls = {stream:[12,21,2.55], falls:[15,24,3.1], wind:[7,12,1.95]};
  function gain(ctx, out, value=0) {
    const node=ctx.createGain();
    node.gain.value=value;
    node.connect(out);
    return node;
  }
  function target(param, value, t, tau=.055) {
    param.cancelScheduledValues(t);
    param.setTargetAtTime(value,t,tau);
  }
  // A sine/cosine pair keeps uncorrelated water recordings at nearly constant power.
  function curve(param, t, seconds, up) {
    const start=param.value;
    const angle=Math.asin(unit(start));
    param.cancelScheduledValues(t);
    param.setValueAtTime(start,t);
    for(let i=1;i<=24;i++){
      const x=i/24;
      param.linearRampToValueAtTime(Math.sin(angle*(1-x)+(up ? halfPi*x : 0)), t+x*seconds);
    }
  }
  async function loadData(url, signal) {
    const embedded=g.StreamAudioFiles?.[url] || document.getElementById(url)?.textContent;
    if(embedded) return embedded.trim();
    if(location.protocol !== 'file:'){
      const res=await fetch(url,{signal});
      if(!res.ok) throw Error('Audio '+res.status);
      const text=(await res.text()).trim(), header='document.currentScript.audio="';
      if(!text.startsWith(header) || !text.endsWith('";')) throw Error('Bad audio wrapper');
      return text.slice(header.length,-2);
    }
    // Browsers commonly reject fetch(file://...). Load only the selected local track.
    return new Promise((resolve,reject)=>{
      const tag=document.createElement('script');
      const finish=()=>{
        const data=tag.audio;
        tag.onload=tag.onerror=null;
        delete tag.audio;
        signal.removeEventListener('abort',finish);
        tag.remove();
        if(data && !signal.aborted) resolve(data);
        else reject(Error('Audio unavailable'));
      };
      signal.addEventListener('abort',finish,{once:true});
      tag.onload=tag.onerror=finish;
      tag.src=url;
      document.head.appendChild(tag);
    });
  }
  function bytes(str){
    if(Uint8Array.fromBase64) return Uint8Array.fromBase64(str).buffer;
    const raw=atob(str), array=new Uint8Array(raw.length);
    for(let i=0;i<raw.length;i++) array[i]=raw.charCodeAt(i);
    return array.buffer;
  }
  function join(buffer, cue, fade) {
    const rate=buffer.sampleRate;
    const a=Math.round((cue.at+.13)*rate);
    const b=Math.round((cue.at+cue.dur-.13)*rate);
    const n=Math.round(fade*rate);
    for(let ch=0;ch<buffer.numberOfChannels;ch++){
      const data=buffer.getChannelData(ch);
      for(let i=0;i<n;i++){
        const x=i/n, angle=halfPi*x*x*(3-2*x);
        data[b-n+i]=data[b-n+i]*Math.cos(angle)+data[a+i]*Math.sin(angle);
      }
    }
    return [(a+n)/rate,b/rate];
  }

  class Season {
    constructor(engine,key) {
      this.engine=engine;
      this.key=key;
      this.ctx=engine.ctx;
      this.spec=g.StreamAudioIndex[key];
      this.bus=gain(this.ctx,engine.out);
      this.parts={};
      this.nodes=new Set();
      this.failed=new Set();
      this.deck={};
      this.next={};
      this.startTime=this.ctx.currentTime;
      this.feature=this.lastLeaf=this.touch=-Infinity;
    }
    get memory(){
      return Object.values(this.parts).reduce((sum,p)=>sum+p.buf.length*p.buf.numberOfChannels*4,0);
    }
    attach(id,buf){
      const cues=this.spec.tracks[id].cues;
      if(buf.duration+.06<this.spec.tracks[id].duration || buf.numberOfChannels!==2) throw Error('Incomplete stereo track');
      const part=this.parts[id]={cues,buf,channel:gain(this.ctx,this.bus)};
      if(cues.bed) part.loop=join(buf,cues.bed[0],rolls[id][2]);
      this.failed.delete(id);
      this.level(id);
    }
    level(id) {
      const part=this.parts[id];
      if(!part) return;
      const env=this.engine;
      const scale=id==='animals' ? unit(env.birds/.16) : 1;
      const value=env.levels[id]*scale;
      if(part.level===value) return;
      target(part.channel.gain,value,this.ctx.currentTime,part.level==null ? .19 : .065);
      part.level=value;
    }
    // Draw without replacement and avoid repeating a recent cue on deck refill.
    draw(id,type) {
      const list=this.parts[id]?.cues[type];
      if(!list?.length) return null;
      const deck=this.deck[type] ||= {left:[],recent:[]};
      if(!deck.left.length) deck.left=list.map((_,i)=>i);
      const pool=deck.left.filter(i=>!deck.recent.includes(i));
      const available=pool.length ? pool : deck.left;
      const index=available[Math.floor(random(0,available.length))];
      deck.left.splice(deck.left.indexOf(index),1);
      deck.recent.unshift(index);
      deck.recent.length=Math.min(deck.recent.length,Math.floor(list.length/2),4);
      return index;
    }
    voice(id,volume) {
      const part=this.parts[id];
      const source=this.ctx.createBufferSource();
      source.buffer=part.buf;
      const envelope=gain(this.ctx,part.channel,volume);
      source.connect(envelope);
      const v={source,envelope};
      this.nodes.add(v);
      source.onended=()=>{
        source.disconnect();
        envelope.disconnect();
        this.nodes.delete(v);
      };
      return v;
    }
    roll(id,t) {
      const p=this.parts[id], [low,high,fade]=rolls[id];
      const [a,b]=p.loop;
      const v=this.voice(id,p.now?0:1);
      const source=v.source;
      source.loop=true;
      source.loopStart=a;
      source.loopEnd=b;
      // Shift by at least 24% of the loop away from the position still audible.
      const span=b-a;
      const offset=p.now ? a+((p.offset-a+t-p.started+random(.24,.76)*span)%span) : random(a,b);
      if(p.now){
        curve(v.envelope.gain,t,fade,true);
        curve(p.now.envelope.gain,t,fade,false);
        p.now.source.stop(t+fade+.04);
      }
      source.start(t,offset);
      p.now=v;
      p.started=t;
      p.offset=offset;
      p.next=t+random(low,high);
    }
    cue(id,type,t,trim=0,index=this.draw(id,type)) {
      const c=this.parts[id]?.cues[type]?.[index];
      if(!c) return 0;
      const {source,envelope}=this.voice(id,0);
      const level=db(trim+random(-1.35,.65));
      const edge=Math.min(.013,c.dur*.15);
      const vol=envelope.gain;
      vol.setValueAtTime(0,t);
      vol.linearRampToValueAtTime(level,t+edge);
      vol.setValueAtTime(level,t+c.dur-edge);
      vol.linearRampToValueAtTime(0,t+c.dur);
      source.start(t,c.at,c.dur);
      return c.dur;
    }
    events(now) {
      const r=this.spec.rules, e=this.engine;
      const due=(id,first,last,fn)=>{
        this.next[id] ??= now+random(first,last);
        if(this.next[id]>now+.65) return;
        const t=Math.max(this.next[id],now+.03);
        this.next[id]=t+fn(t);
      };
      if(this.parts.stream){
        due('spray',1,7,t=>{
          this.cue('stream','spray',t);
          return random(1.35,5.5)/r.spray;
        });
        if(this.parts.stream.cues.rill){
          due('rill',4,14,t=>{
            const d=this.cue('stream','rill',t);
            if(Math.random()<1.55*r.drip) this.cue('drops','drip',t+random(1.5,d-1.35),-1);
            return d+random(7,20);
          });
        }
      }
      if(this.parts.drops){
        if(!this.spec.tracks.stream.cues.rill && r.drip){
          due('drip',6,18,t=>{
            this.cue('drops','drip',t);
            return r.dripGap+random(3,14)/r.drip;
          });
        }
        if(e.phase==='morning' && now-this.startTime<r.dewLimit){
          due('dew',4,9,t=>{
            const age=t-this.startTime;
            if(age<r.dewLimit) this.cue('drops','dew',t,-age/45);
            return random(11,20)+age*.37;
          });
        }
      }
      if((this.parts.wind || this.parts.plants) && e.wind){
        due('gust',8,25,t=>{
          const i=this.parts.wind ? this.draw('wind','gust') : this.draw('plants','rustle');
          const d=Math.max(this.cue('wind','gust',t,0,i),this.cue('plants','rustle',t,0,i));
          const peak=t+this.spec.tracks.wind.cues.gust[i].peak;
          if(r.leaf && this.parts.plants && peak-this.feature>24 && peak-this.lastLeaf>50 && Math.random()<.36*r.leaf){
            this.cue('plants','leaf',peak+random(.55,1.6));
            if(peak-this.touch>200 && Math.random()<.36){
              this.cue('plants','touch',peak+2.7,-1.4);
              this.touch=peak;
            }
            this.lastLeaf=peak;
            this.feature=peak+3;
          }
          return Math.max(d+3,random(16,36)*.55/Math.max(.1,r.windScale*e.wind));
        });
      }
      if(this.parts.animals && e.birds>.01 && r.bird){
        due('bird',24,53,t=>{
          if(t-this.feature<r.rest) return random(10,23);
          let dur=this.cue('animals','bird',t,this.key==='spring'?0:-1.2);
          if(this.key==='spring' && Math.random()<.57){
            const wait=dur+random(2.7,5.2);
            dur=wait+this.cue('animals','bird',t+wait,-2.6);
          }
          this.feature=t+dur;
          return dur+r.birdGap-31*Math.log(1-Math.random())/(r.bird*e.birds);
        });
      } else delete this.next.bird;
    }
    tick(){
      const now=this.ctx.currentTime;
      for(const id of Object.keys(rolls)){
        const p=this.parts[id];
        if(p && (!p.now || p.next<=now+1.3)) this.roll(id,Math.max(p.next||0,now+.025));
      }
      this.events(now);
    }
    dispose(){
      clearTimeout(this.timer);
      this.bus.disconnect();
      for(const {source,envelope} of this.nodes){
        source.onended=null;
        source.stop();
        source.disconnect();
        envelope.disconnect();
      }
      this.nodes.clear();
      for(const part of Object.values(this.parts)) part.channel.disconnect();
      this.parts={};
    }
  }

  class StreamAudio {
    constructor({onStatus=()=>{}}={}){
      this.notify=onStatus;
      this.levels={...defaults};
      this.enabled=this.hidden=this.dead=false;
      this.season='summer';
      this.phase='morning';
      this.birds=1;
      this.wind=.55;
      this.fading=new Set();
      this.decoders=new Map();
      this.errors=[];
    }
    status(){
      const ctx=this.ctx?.state || 'none';
      const active=this.live?.key===this.season ? Object.keys(this.live.parts) : [];
      const pools=new Set([this.live,this.loading?.pool,...this.fading]);
      const memory=Array.from(pools).reduce((sum,p)=>sum+(p?.memory||0),0);
      const state=!this.enabled ? (this.error?'error':'off') :
        (this.hidden || ctx!=='running') ? 'paused' : active.length ? 'playing' : 'loading';
      return {state,enabled:this.enabled,season:this.season,active,errors:this.errors.slice(),
        bytes:memory,context:ctx,loading:!!this.loading,playingSeason:this.live?.key || null};
    }
    emit(){ if(!this.dead) this.notify(this.status()); }
    setLevels(values){
      for(const id of Object.keys(defaults)){
        if(values[id]==null) continue;
        this.levels[id]=unit(values[id]);
        this.live?.level(id);
      }
      if(this.enabled && !this.hidden) this.volume();
    }
    setScene(key,hour,phase,activity={}){
      if(!g.StreamAudioIndex?.[key]) return;
      const changed=key!==this.season;
      this.season=key;
      this.phase=phase || (hour<5 || hour>=20 ? 'night' : hour<9 ? 'morning' : hour<17 ? 'day' : 'dusk');
      const night=this.phase==='deep' || this.phase==='night';
      this.birds=night ? 0 : unit(activity.birds??(this.phase==='morning'?1:.45));
      this.wind=unit(activity.wind??(night ? .35 : .55));
      this.live?.level('animals');
      if(changed){
        this.error=false;
        this.errors=[];
        this.request();
        this.emit();
      }
    }
    volume(){
      if(this.out) target(this.out.gain,this.enabled && !this.hidden ? this.levels.master : 0,this.ctx.currentTime,.044);
    }
    start(){
      if(this.dead) return;
      if(this.live?.failed.size) this.live.complete=false;
      this.enabled=true;
      this.error=false;
      this.errors=[];
      clearTimeout(this.suspendTimer);
      try{
        if(!this.ctx){
          const Audio=g.AudioContext||g.webkitAudioContext;
          this.ctx=new Audio({latencyHint:'playback'});
          this.out=gain(this.ctx,this.ctx.destination);
          this.ctx.onstatechange=()=>this.emit();
        }
        this.wake();
      } catch { this.fail(['context']); }
    }
    wake(){
      if(!this.enabled || this.hidden || this.dead) return;
      clearTimeout(this.suspendTimer);
      this.ctx.resume().catch(()=>{ if(this.enabled && !this.hidden && !this.dead) this.fail(['context']); });
      this.volume();
      clearInterval(this.timer);
      this.timer=setInterval(()=>this.live?.tick(),420);
      this.request();
      this.emit();
    }
    pause(){
      clearInterval(this.timer);
      clearTimeout(this.suspendTimer);
      this.loading?.abort.abort();
      this.volume();
      if(this.ctx) this.suspendTimer=setTimeout(()=>{
        if(!this.enabled || this.hidden){
          this.ctx.suspend().catch(()=>{});
          if(!this.enabled) this.release();
          this.emit();
        }
      },320);
      this.emit();
    }
    stop(){
      this.enabled=this.error=false;
      this.errors=[];
      this.pause();
    }
    fail(errors){
      this.errors=errors;
      this.enabled=false;
      this.error=true;
      this.pause();
    }
    setHidden(value){
      if(this.hidden===!!value) return;
      this.hidden=!!value;
      if(this.enabled) this.hidden ? this.pause() : this.wake();
    }
    request(){
      if(!this.enabled || this.hidden || this.dead) return;
      // Only one batch at a time. Aborted decodeAudioData calls settle before the next batch.
      if(this.loading){
        if(this.loading.pool.key!==this.season) this.loading.abort.abort();
        return;
      }
      if(this.live?.key===this.season && this.live.complete) {
        this.errors=Array.from(this.live.failed);
        return;
      }
      // Complete the current transition before allocating a third season. Multiple
      // taps during this short interval collapse into the latest selection.
      if(this.fading.size && this.live?.key!==this.season){
        const previous=this.fading.values().next().value;
        if(!previous.retiringFast){
          curve(this.live.bus.gain,this.ctx.currentTime,.42,true);
          this.retire(previous,true);
        }
        return;
      }
      if(!g.StreamAudioIndex?.[this.season]) return this.fail(['index']);
      const pool=this.live?.key===this.season ? this.live : new Season(this,this.season);
      const job=this.loading={pool,abort:new AbortController()};
      this.hydrate(job).catch(()=>{
        if(!job.abort.signal.aborted) this.fail(['decode']);
      }).finally(()=>{
        if(pool!==this.live) pool.dispose();
        this.loading=null;
        if(job.abort.signal.aborted || this.season!==pool.key) this.request();
        this.emit();
      });
    }
    async read(track,signal){
      const controller=new AbortController();
      const cancel=()=>controller.abort();
      const timer=setTimeout(cancel,14000);
      signal.addEventListener('abort',cancel,{once:true});
      try{
        const base64=await loadData(track.url,controller.signal);
        if(controller.signal.aborted) throw Error('Cancelled');
        // Use the bank rate, not a device's 48/96 kHz output rate, for stored PCM.
        if(!this.decoders.has(track.rate)){
          const Offline=g.OfflineAudioContext || g.webkitOfflineAudioContext;
          let decoder;
          try { decoder=new Offline(2,1,track.rate); } catch { decoder=this.ctx; }
          this.decoders.set(track.rate,decoder);
        }
        const decoder=this.decoders.get(track.rate);
        return await new Promise((resolve,reject)=>{
          // Some browsers deliver failures through both the callback and a rejected Promise.
          decoder.decodeAudioData(bytes(base64),resolve,reject)?.catch(reject);
        });
      } finally {
        signal.removeEventListener('abort',cancel);
        clearTimeout(timer);
      }
    }
    async hydrate({pool,abort:{signal}}){
      for(const ids of batches){
        await Promise.all(ids.map(async id=>{
          const desc=pool.spec.tracks[id];
          if(signal.aborted || !desc || pool.parts[id]) return;
          try{
            const buf=await this.read(desc,signal);
            if(!signal.aborted) pool.attach(id,buf);
          } catch {
            if(!signal.aborted) pool.failed.add(id);
          }
        }));
        if(signal.aborted) return;
        if(pool!==this.live && Object.keys(pool.parts).length){
          const prev=this.live;
          if(prev) this.retire(prev);
          this.live=pool;
          for(const id of Object.keys(pool.parts)) pool.level(id);
          curve(pool.bus.gain,this.ctx.currentTime,prev?2.7:1.35,true);
        }
        if(this.live===pool) pool.tick();
        this.errors=Array.from(pool.failed);
        this.emit();
      }
      if(this.live!==pool) this.fail(this.errors);
      else pool.complete=true;
    }
    retire(pool,fast=false){
      const delay=fast ? .42 : 2.7;
      pool.retiringFast=fast;
      this.fading.add(pool);
      clearTimeout(pool.timer);
      curve(pool.bus.gain,this.ctx.currentTime,delay,false);
      pool.timer=setTimeout(()=>{
        pool.dispose();
        this.fading.delete(pool);
        if(fast) this.request();
        this.emit();
      },delay*1000+80);
    }
    release(){
      this.live?.dispose();
      this.live=null;
      for(const pool of this.fading) pool.dispose();
      this.fading.clear();
    }
    destroy(){
      if(this.dead) return;
      this.dead=true;
      this.enabled=false;
      clearTimeout(this.suspendTimer);
      clearInterval(this.timer);
      this.loading?.abort.abort();
      this.release();
      this.decoders.clear();
      if(this.ctx){
        this.ctx.onstatechange=null;
        this.ctx.close().catch(()=>{});
      }
    }
  }
  g.StreamAudio=StreamAudio;
})(globalThis);
