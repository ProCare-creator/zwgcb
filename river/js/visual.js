(function(g){
  'use strict';
  // 本地 file: 的图片可显示但读取像素受同源策略限制。夏季从相同 WebP 字节的惰性脚本读取。
  const portable = path => document.getElementById(path)?.textContent;
  async function localPhoto(path){
    const data=portable(path);
    if(data)return 'data:image/'+(path.endsWith('.jpg')?'jpeg':'webp')+';base64,'+data;
    if(location.protocol!=='file:' || !/\/(morning|day|dusk|night)\.webp$/.test(path))return path;
    return new Promise(resolve=>{
      const s=document.createElement('script');
      s.src=path+'.js'; s.async=true;
      s.onload=s.onerror=()=>{resolve(s.photo?'data:image/webp;base64,'+s.photo:path);s.remove();s.photo=null;};
      document.head.append(s);
    });
  }
  class PhotoCache{
    constructor(index){this.index=index;this.items=new Map();}
    async load(id){
      const item=this.index[id];
      for(const src of [item.src,item.fallback]){
        try{
          const image=new Image();
          image.decoding='async';image.draggable=false;image.alt='';
          image.src=await localPhoto(src);
          await image.decode();
          if(image.naturalWidth)return {image,id,src,backup:src!==item.src};
        }catch{}
      }
      this.items.delete(id);
      return null;
    }
    get(id){
      if(!this.items.has(id))this.items.set(id,this.load(id));
      return this.items.get(id);
    }
    async cachedAlternative(id){
      // 离线跨时段时只检查本应用缓存中同季的其他校样，绝不借用其他季节。
      if(location.protocol==='file:'||!navigator.serviceWorker?.controller)return null;
      try{
        const source=this.index[id],keys=await caches.keys();
        const prefix='zwgcb-river-media-';
        const key=keys.find(k=>k.startsWith(prefix));
        if(!key)return null;
        const cache=await caches.open(key);
        const hour=p=>g.StreamTime.minutes(p.time);
        const peers=Object.entries(this.index).filter(([name,p])=>name!==id&&p.season===source.season&&p.time&&source.time);
        peers.sort((a,b)=>Math.abs(hour(a[1])-hour(source))-Math.abs(hour(b[1])-hour(source)));
        for(const [name,p] of peers)if(await cache.match(p.src)){
          const item=await this.load(name);
          if(item)return item;
        }
      }catch{}
      return null;
    }
    retain(ids){for(const id of this.items.keys())if(!ids.includes(id))this.items.delete(id);}
  }
  class SceneView{
    constructor(root,index,onChange){
      this.root=root;this.cache=new PhotoCache(index);this.light=new g.StreamLight();
      this.onChange=onChange;this.version=0;
    }
    show(node){
      if(this.root.firstChild!==node)this.root.replaceChildren(node);
      this.root.dataset.ready='true';
    }
    update(visual){
      // 不堆积拖动进度条时产生的中间帧。
      const tag=visual.ids.join('-')+'@'+visual.mix.toFixed(5);
      if(this.target?.tag===tag&&!this.status?.failed)return;
      this.target={...visual,tag};
      if(!this.busy)this.flush();
    }
    async flush(){
      this.busy=true;
      const request=this.target;
      const {ids,mix,tag}=request;
      const key=ids.join('-'), version=this.version;
      const alive=()=>version===this.version && this.target?.ids.join('-')===key;
      const start=performance.now();
      this.cache.retain(ids);
      if(key!==this.light.key)this.light.clear();
      try{
        const photos=await Promise.all(ids.map(id=>this.cache.get(id)));
        if(!alive())return;
        const usable=photos.filter(Boolean);
        let actual=usable,mode='static',failed=usable.length!==ids.length;
        if(!usable.length){
          const spare=await this.cache.cachedAlternative(ids[mix<.5?0:ids.length-1]);
          if(!alive())return;
          if(spare)usable.push(spare);
        }
        if(!usable.length){
          this.root.replaceChildren();this.root.dataset.ready='false';
          mode='missing';
        }else if(usable.length===2 && !usable.some(p=>p.backup)){
          try{
            const {width,height}=g.StreamVisualIndex;
            const frame=await this.light.paint(key,usable.map(p=>p.image),mix,width,height);
            if(!alive())return;
            let c=this.root.firstChild;
            if(!(c instanceof HTMLCanvasElement)){
              c=document.createElement('canvas');c.width=width;c.height=height;
            }
            c.getContext('2d',{alpha:false}).putImageData(frame,0,0);
            this.show(c);mode='linear';
          }catch{
            if(!alive())return;
            this.light.clear();
            actual=[usable[mix<.5?0:1]];mode='nearest';this.show(actual[0].image);
          }
        }else{
          actual=[usable.length===1?usable[0]:usable[mix<.5?0:1]];
          mode=actual[0].backup?'backup':failed?'nearest':'static';
          this.show(actual[0].image);
        }
        const ms=performance.now()-start;
        this.status={mode,failed,tag,ids:actual.map(p=>p.id),paths:actual.map(p=>p.src),mix,ms};
        this.onChange(this.status);
      }finally{
        this.busy=false;
        if(this.target && this.target!==request)this.flush();
      }
    }
    rest(){
      this.version++;this.target=null;this.cache.retain([]);this.light.clear();
    }
    destroy(){this.rest();this.root.replaceChildren();}
  }
  g.StreamView=SceneView;
})(globalThis);
