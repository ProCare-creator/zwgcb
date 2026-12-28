// This helper is deliberately GET-only. Never repeat a model request, a code
// redemption or a write. A successful read includes completion of the JSON body.
async function readJournalJSON(path,headers,ownerSignal,deadlines){
 for(const [index,ms] of deadlines.entries()){
  const deadline=AbortSignal.timeout(ms);
  const signal=AbortSignal.any([ownerSignal,deadline]);
  let status=0;
  try{
   signal.throwIfAborted();
   const r=await fetch(path,{credentials:'same-origin',cache:'no-store',redirect:'error',
    headers,signal,priority:'high'});
   status=r.status;
   if([502,503,504].includes(status)&&index+1<deadlines.length){
    await r.body?.cancel().catch(()=>{});throw Error('transient');
   }
   if(!r.ok){
    const data=await r.json().catch(()=>null);
    return {status,data};
   }
   return {status,data:await r.json()};
  }catch(e){
   // Only a transport error, an interrupted body or a temporary gateway error
   // can be retried. Never turn an identity change or quota response into a retry.
   if(ownerSignal.aborted||navigator.onLine===false||index+1===deadlines.length||
     status>=400&&![502,503,504].includes(status))throw e;
   await new Promise(resolve=>setTimeout(resolve,240));
  }
 }
}
