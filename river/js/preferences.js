(function(g) {
  'use strict';
  const key='stream20.mix.v1';
  const environmentKey='zwgcb-river-preference-v1';
  const choices={
    season:['auto','spring','summer','autumn','winter'],
    period:['auto','morning','day','dusk','night'],
    motion:['auto','dynamic','static']
  };
  function environment(input){
    const result={};
    for(const [name,allowed] of Object.entries(choices)){
      result[name]=allowed.includes(input?.[name]) ? input[name] : 'auto';
    }
    return Object.freeze(result);
  }
  class Preferences {
    constructor(defaults){
      this.readEnvironment();
      this.defaults={...defaults};
      this.values={...defaults};this.muted={};
      try{
        const saved=JSON.parse(localStorage.getItem(key));
        if(!saved)return;
        for(const name of Object.keys(defaults)){
          const v=saved.values?.[name];
          if(Number.isFinite(v)&&v>=0&&v<=1)this.values[name]=v;
          this.muted[name]=saved.muted?.[name]===true;
        }
      }catch{} // 私密窗口或禁用存储时只保留本次设置。
    }
    // Device preferences contain no dates, account IDs or journal fields.
    // Re-read the current value on storage events instead of replaying old ones.
    readEnvironment(){
      let value;
      try{value=JSON.parse(g.localStorage.getItem(environmentKey));}catch{}
      this.environment=environment(value);
    }
    setEnvironment(changes){
      this.environment=environment({...this.environment,...changes});
      try{
        g.localStorage.setItem(environmentKey,JSON.stringify(this.environment));
        return true;
      }catch{return false;}
    }
    save(){try{localStorage.setItem(key,JSON.stringify({values:this.values,muted:this.muted}));}catch{}}
    reset(){this.values={...this.defaults};this.muted={};this.save();}
    levels(){
      return Object.fromEntries(Object.entries(this.values).map(([k,v])=>[k,this.muted[k]?0:v]));
    }
  }
  Preferences.environmentKey=environmentKey;
  g.StreamPreferences=Preferences;
})(globalThis);
