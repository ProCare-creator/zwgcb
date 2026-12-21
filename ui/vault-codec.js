// Binary container v1. Only the fixed framing, KDF salt, nonce and length are public.
const vaultCodec=(()=>{
  const enc=new TextEncoder(),dec=new TextDecoder('utf-8',{fatal:true});
  const magic=enc.encode('XLYS'),size=37,max=64*1024*1024;
  const versions={data:20,checklist:2,outing:19,trip:19,planning:20,precision:18,recovery:20,design:19,journal:20,drafts:20};
  const sources=['17.0','18.0','19.0','20.0','7.0.0'];
  const hex=bytes=>Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
  const requireCrypto=()=>{
    if(!globalThis.crypto?.subtle||!crypto.getRandomValues)throw Error('这里无法使用浏览器加密。请用新版浏览器从本机地址打开，未生成无密码备份。');
  };
  const random=n=>crypto.getRandomValues(new Uint8Array(n));
  const hash=async data=>hex(new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(JSON.stringify(data)))));
  async function derive(pass,header){
    if(typeof pass!=='string'||!pass.length||pass.length>1024)throw Error('请填写备份密码。');
    const baseKey=await crypto.subtle.importKey('raw',enc.encode(pass),'PBKDF2',false,['deriveKey']);
    return crypto.subtle.deriveKey({name:'PBKDF2',salt:header.subarray(5,21),iterations:600000,hash:'SHA-256'},baseKey,
      {name:'AES-GCM',length:256},false,['encrypt','decrypt']);
  }
  const algo=h=>({name:'AES-GCM',iv:h.subarray(21,33),additionalData:h,tagLength:128});
  async function pack(snap,pass,source='7.0.0',created=new Date().toISOString()){
    requireCrypto();
    if(!sources.includes(source))throw Error('来源版本未知。');
    if(!pass||pass.length<8)throw Error('请设置至少 8 位密码，建议使用更长的独特短语。');
    recordModel.validate(snap);
    const clock=globalThis.StreamZone;
    const payload={format:1,versions,source,id:hex(random(16)),created,zone:clock?.zone||Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC',
      offset:clock?.selected?-clock.offset(Date.parse(created))/60000:new Date(created).getTimezoneOffset(),stats:recordModel.stats(snap),digest:await hash(snap),snap};
    const bytes=enc.encode(JSON.stringify(payload)),header=new Uint8Array(size);
    if(size+bytes.length+16>max)throw Error('记录超过本版 64 MiB 文件上限，未生成不完整备份。');
    header.set(magic);header[4]=1;header.set(random(28),5);
    new DataView(header.buffer).setUint32(33,bytes.length+16);
    const encrypted=await crypto.subtle.encrypt(algo(header),await derive(pass,header),bytes);
    return new Blob([header,encrypted],{type:'application/octet-stream'});
  }
  async function open(file,pass){
    requireCrypto();
    if(!file||file.size<size+16||file.size>max)throw Error('请选择完整备份文件，最大 64 MiB。');
    const bytes=new Uint8Array(await file.arrayBuffer()),h=bytes.subarray(0,size);
    if(magic.some((v,i)=>v!==h[i]))throw Error('无法识别文件。请选择 .stream 完整备份。');
    if(h[4]!==1)throw Error('此备份需要其他版本的应用，请保留原文件。');
    if(new DataView(h.buffer).getUint32(33)!==bytes.length-size)throw Error('文件长度不符，可能没有下载完整。');
    const key=await derive(pass,h);let data;
    try{
      const text=dec.decode(await crypto.subtle.decrypt(algo(h),key,bytes.subarray(size)));
      data=JSON.parse(text);
      // Our single compact encoding excludes duplicate object keys as well as ambiguous numbers.
      if(JSON.stringify(data)!==text)throw Error('ambiguous');
    }
    catch{throw Error('密码不匹配或文件已损坏。请核对密码，或重新选择原文件。')}
    if(data?.format!==1||!sources.includes(data.source)||JSON.stringify(data.versions)!==JSON.stringify(versions))throw Error('无法识别这份记录的版本。请用相应版本打开。');
    if(!/^[a-f0-9]{32}$/.test(data.id)||typeof data.zone!=='string'||!Number.isInteger(data.offset)||
       !Number.isFinite(Date.parse(data.created))||new Date(data.created).toISOString()!==data.created)throw Error('备份说明不完整。');
    new Intl.DateTimeFormat('zh-CN',{timeZone:data.zone});
    recordModel.validate(data.snap);
    if(await hash(data.snap)!==data.digest||JSON.stringify(recordModel.stats(data.snap))!==JSON.stringify(data.stats))throw Error('记录内容和文件清单不一致。');
    return data;
  }
  return {pack,open,hash,max};
})();
