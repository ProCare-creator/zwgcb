(function(g) {
  const key='stream20.mix.v1';
  class Preferences {
    constructor(defaults){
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
    save(){try{localStorage.setItem(key,JSON.stringify({values:this.values,muted:this.muted}));}catch{}}
    reset(){this.values={...this.defaults};this.muted={};this.save();}
    levels(){
      return Object.fromEntries(Object.entries(this.values).map(([k,v])=>[k,this.muted[k]?0:v]));
    }
  }
  g.StreamPreferences=Preferences;
})(globalThis);
