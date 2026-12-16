// 两张同机位照片在场景线性 RGB 中插值。查表代替逐像素幂运算。
// 函数自包含，可在离线 file: 页面通过 Blob Worker 执行。
(function(g){
  function mixer(){
    const linear=new Float32Array(256), encode=new Uint8Array(65536);
    for(let i=0;i<256;i++){
      const x=i/255;
      linear[i]=65535*(x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
    }
    for(let i=0;i<65536;i++){
      const x=i/65535;
      encode[i]=Math.round(255*(x<=.0031308?12.92*x:1.055*x**(1/2.4)-.055));
    }
    const a=new Float32Array(256), b=new Float32Array(256);
    const table=new Uint8Array(65536);
    return (left,right,t,out)=>{
      for(let i=0;i<256;i++){a[i]=linear[i]*(1-t);b[i]=linear[i]*t;}
      for(let i=0;i<256;i++)for(let j=0;j<256;j++)table[(i<<8)+j]=encode[(a[i]+b[j]+.5)|0];
      for(let i=0;i<out.length;i+=4){
        out[i]=table[(left[i]<<8)+right[i]];
        out[i+1]=table[(left[i+1]<<8)+right[i+1]];
        out[i+2]=table[(left[i+2]<<8)+right[i+2]];
        out[i+3]=255;
      }
    };
  }
  function thread(){
    const mix=mixer(); let left,right;
    self.onmessage=({data})=>{
      if(data.left){left=data.left;right=data.right;}
      const output=data.out||new Uint8ClampedArray(left.length);
      mix(left,right,data.t,output);
      self.postMessage(output,[output.buffer]);
    };
  }
  class Light {
    constructor(){this.clear();}
    clear(){
      if(this.worker)this.worker.terminate();
      if(this.reject)this.reject(new Error('cancelled'));
      this.key=this.worker=this.out=this.pix=this.reject=null;
    }
    setup(key,photos,w,h){
      this.clear();
      const c=document.createElement('canvas'); c.width=w;c.height=h;
      const ctx=c.getContext('2d',{willReadFrequently:true,alpha:false});
      this.pix=photos.map(p=>{ctx.drawImage(p,0,0,w,h);return ctx.getImageData(0,0,w,h).data;});
      c.width=c.height=1;
      this.key=key;
      if(typeof Worker!=='undefined'&&!this.sync){
        const url=URL.createObjectURL(new Blob([mixer.toString(),'\n(',thread.toString(),')();'],{type:'text/javascript'}));
        try{this.worker=new Worker(url);}catch{this.sync=true;}
        finally{URL.revokeObjectURL(url);}
      }
    }
    async paint(key,photos,t,w,h){
      if(this.key!==key)this.setup(key,photos,w,h);
      if(this.worker){
        const buffer=this.out;
        try{
          this.out=await new Promise((resolve,reject)=>{
            this.reject=reject;
            this.worker.onmessage=e=>resolve(e.data);
            this.worker.onerror=()=>reject(new Error('worker'));
            const [left,right]=this.pix||[];
            this.worker.postMessage({left,right,t,out:buffer},[left?.buffer,right?.buffer,buffer?.buffer].filter(Boolean));
            this.pix=null;
          });
          this.reject=null;
        }catch(error){
          if(error.message==='cancelled')throw error;
          this.sync=true;this.setup(key,photos,w,h);
        }
      }
      if(!this.worker){
        this.mix ||= mixer();
        this.out ||= new Uint8ClampedArray(w*h*4);
        this.mix(...this.pix,t,this.out);
      }
      return new ImageData(this.out,w,h);
    }
  }
  g.StreamLight=Light;
})(globalThis);
