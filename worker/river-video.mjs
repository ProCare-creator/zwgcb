// Only these public, silent encodes go through the Worker. Static Assets can
// otherwise serve a complete 200 to Safari's initial two-byte range probe.
const movie=/^\/river\/assets\/video\/(?:spring|morning|day|autumn|winter)\.mp4$/;
export async function serveRiverVideo(request,assets){
  const url=new URL(request.url);
  if(!movie.test(url.pathname))return new Response(null,{status:404});
  if(!['GET','HEAD'].includes(request.method))return new Response(null,{status:405,headers:{allow:'GET, HEAD'}});
  // Do not forward cookies, auth or conditional/range headers to the origin.
  url.search='';
  const asset=await assets.fetch(new Request(url,{headers:{'Accept-Encoding':'identity'}}));
  if(asset.status!==200||!/^video\/mp4\b/i.test(asset.headers.get('content-type')||'')){
    await asset.body?.cancel();
    return new Response(null,{status:asset.status>=400?asset.status:502});
  }
  const headers=new Headers({
    'Content-Type':'video/mp4','Accept-Ranges':'bytes',
    'Cache-Control':'public, max-age=604800, no-transform',
    'X-Content-Type-Options':'nosniff'
  });
  for(const key of ['etag','last-modified','content-length']){
    if(asset.headers.has(key))headers.set(key,asset.headers.get(key));
  }
  if(request.method==='HEAD'){
    await asset.body?.cancel();
    return new Response(null,{headers});
  }
  const condition=request.headers.get('if-range');
  const range=/^bytes=(\d*)-(\d*)$/i.exec(request.headers.get('range')||'');
  if(!range||(!range[1]&&!range[2])||condition&&condition!==headers.get('etag')&&condition!==headers.get('last-modified')){
    return new Response(asset.body,{headers});
  }
  // Assets are bounded to 10 MiB by the build. Materialize only for ranges.
  // A fixed-length body gives the runtime the correct wire Content-Length.
  const bytes=new Uint8Array(await asset.arrayBuffer()),size=bytes.length;
  const start=range[1]?Number(range[1]):Math.max(0,size-Number(range[2]));
  const end=range[1]&&range[2]?Math.min(Number(range[2]),size-1):size-1;
  if(start>end||start>=size){
    return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size,'Accept-Ranges':'bytes'}});
  }
  headers.set('Content-Range','bytes '+start+'-'+end+'/'+size);
  headers.set('Content-Length',String(end-start+1));
  return new Response(bytes.subarray(start,end+1),{status:206,headers});
}
