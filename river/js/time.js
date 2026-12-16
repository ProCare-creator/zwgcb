(function (g) {
  'use strict';
  const two = x => String(x).padStart(2,'0');
  const minutes = str => Number(str.slice(0,2))*60 + Number(str.slice(3,5));
  const hhmm = m => two(Math.floor(m/60)%24)+':'+two(Math.floor(m%60));
  function seasonOf(d,calendar) {
    if (calendar.resolveSeason) return calendar.resolveSeason(d,calendar);
    const month = ((d.getMonth() + (calendar.hemisphere === 'south' ? 6 : 0)) % 12)+1;
    return Object.keys(calendar.seasons).find(k => calendar.seasons[k].months.includes(month));
  }
  function atTime(date, config, override = {}) {
    const {calendar,proofs,phases,scenes} = config;
    const season = override.season || seasonOf(date,calendar);
    const m = override.minute ?? (date.getHours()*60+date.getMinutes()+date.getSeconds()/60);
    const route = calendar.sunRoute?.(date,config.route) || config.route;
    let i=0;
    while (i<route.length-2 && minutes(route[i+1][0])<=m) i++;
    const [start,a] = route[i], [end,b] = route[i+1];
    const u = Math.max(0,Math.min(1,(m-minutes(start))/(minutes(end)-minutes(start))));
    const w = a === b ? 0 : u*u*(3-2*u);
    const x = scenes[season][a], y = scenes[season][b];
    const interpolate = k => proofs[a][k]*(1-w)+proofs[b][k]*w;
    let phase=phases[0];
    for (const item of phases) if (minutes(item[0])<=m) phase=item;
    const chosen = w<.5 ? x : y;
    // 仅对同季、同底片的已配准光照启用插值。
    const pair=x.registered && y.registered && x.image!==y.image && w>0 && w<1;
    return {date,minute:m,time:hhmm(m),season,phase:phase[1],phaseName:phase[2],scene:chosen,
      term:calendar.solarTerm?.(date),seasonalProgress:calendar.seasonalProgress?.(date),
      weather:calendar.weather?.(date,season) || chosen.weather,
      visual:pair ? {ids:[x.image,y.image],mix:w} : {ids:[chosen.image],mix:0},
      activity:{birds:interpolate('birds'),wind:interpolate('wind')},
      gains:Object.fromEntries(Object.keys(x.gains).map(k=>[k,x.gains[k]+(y.gains[k]-x.gains[k])*w])),
      volume:x.volume*(1-w)+y.volume*w, simulated:!!override.date || !!override.season || override.minute!=null};
  }
  class LocalClock {
    constructor(config,notify) {this.config=config;this.notify=notify;this.override={};this.demo=null;}
    get running(){return !!this.demo;}
    read(date=new Date()){
      if(this.override.date){
        const [y,m,d]=this.override.date;
        date=new Date(y,m-1,d,date.getHours(),date.getMinutes(),date.getSeconds());
      }
      return atTime(date,this.config,this.override);
    }
    tick(){
      clearTimeout(this.timer);
      if (this.sleeping) return;
      if(this.demo){
        const progress=(performance.now()-this.demo.start)/(1000*this.config.demoSeconds);
        this.override.minute=(this.demo.minute+progress*1440)%1440;
        if(progress>=1){this.override.minute=this.demo.minute;this.demo=null;}
      }
      const date=new Date();
      this.notify(this.read(date));
      const ms=this.config.refreshSeconds*1000;
      this.timer=setTimeout(()=>this.tick(),this.running ? 200 : ms-date.getTime()%ms+12);
    }
    season(key){
      const {calendar}=this.config;
      const date=this.read().date;
      if(seasonOf(date,calendar)!==key){
        const months=calendar.seasons[key].months;
        const month=((months[Math.floor(months.length/2)]-1+(calendar.hemisphere==='south'?6:0))%12)+1;
        const y=date.getFullYear();
        this.override.date=[y,month,Math.min(date.getDate(),new Date(y,month,0).getDate())];
      }
      this.override.season=key;
      this.tick();
    }
    setDate(parts){
      delete this.override.season;
      this.override.date=parts;
      this.tick();
    }
    setTime(minute){
      this.demo=null;
      this.override.minute=Math.min(1439.999,Math.max(0,minute));this.tick();
    }
    toggleDay(){
      if (this.running) this.demo=null;
      else this.demo={start:performance.now(),minute:this.read().minute};
      this.tick();
    }
    reset(){this.demo=null;this.override={};this.tick();}
    hidden(flag){
      if(flag){
        clearTimeout(this.timer);
        if(!this.sleeping) this.pauseAt=performance.now();
        this.sleeping=true;
      } else {
        if(this.sleeping && this.running) this.demo.start+=performance.now()-this.pauseAt;
        this.sleeping=false;this.tick();
      }
    }
    destroy(){clearTimeout(this.timer);this.sleeping=true;this.demo=null;}
  }
  g.StreamTime={LocalClock,minutes,hhmm,seasonOf,atTime};
})(globalThis);
