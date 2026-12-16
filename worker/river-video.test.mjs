import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHandler} from './worker.mjs';
const handle=createHandler(),origin='https://zwgcb.cn/river/assets/video/';
const request=(range,headers={},method='GET',file='day.mp4',mime='video/mp4')=>handle(
  new Request(origin+file,{method,headers:{cookie:'private=test',...range?{range}:{},...headers}}),
  {ASSETS:{fetch:async r=>{
    assert.equal(r.headers.has('cookie')||r.headers.has('range'),false);
    return new Response('0123456789',{headers:{'content-type':mime,'content-length':'10',etag:'"v1"'}});
  }}});
test('river range probe, suffix, open range and clamp use inclusive offsets',async()=>{
 for(const [range,body,interval] of [['0-1','01','0-1'],['4-','456789','4-9'],['-3','789','7-9'],['7-20','789','7-9']]){
   const res=await request('bytes='+range);assert.equal(res.status,206);
   assert.equal(res.headers.get('content-range'),'bytes '+interval+'/10');
   assert.equal(res.headers.get('content-length'),String(body.length));
   assert.equal(res.headers.get('content-type'),'video/mp4');assert.equal(await res.text(),body);
 }
});
test('river files support GET, HEAD and reject wrong assets or unsafe method',async()=>{
 for(const file of ['spring','morning','day','autumn','winter']){
   const res=await request(null,{},'GET',file+'.mp4');assert.equal(await res.text(),'0123456789');
   assert.equal(res.headers.get('accept-ranges'),'bytes');
 }
 assert.equal((await request(null,{},'HEAD')).body,null);
 assert.equal((await request(null,{},'POST')).status,405);
 assert.equal((await request(null,{},'GET','night.mp4')).status,404);
 assert.equal((await request(null,{},'GET','spring.mp4','text/html')).status,502);
});
test('river invalid range and mismatched validators',async()=>{
 for(const range of ['3-1','10-','-0']){
   const r=await request('bytes='+range);assert.equal(r.status,416);assert.equal(r.headers.get('content-range'),'bytes */10');
 }
 assert.equal((await request('bytes=1-2',{'If-Range':'"stale"'})).status,200);
 assert.equal((await request('bytes=1-2',{'If-Range':'"v1"'})).status,206);
});
