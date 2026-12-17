'use strict';
// Loopback only. No upstream HTTP client and no on-disk account database.
const {server}=require('./release-fixture.cjs');
const wait=ms=>new Promise(done=>setTimeout(done,ms));
async function model(_,opts){
 const request=JSON.parse(opts.body);
 if(!request.stream)return Response.json({stop_reason:'end_turn',content:[{type:'text',text:JSON.stringify({hyps:[{text:'先安排十分钟，可能更容易开始。',why:'可以比较不同日子的启动时间。',near:null}]})}]});
 const chunks=['可以从一件小事开始。','\n\n今天有没有一个瞬间，','你本来打算再等等，','后来却迈出了第一步？','\n\n试着写下当时发生了什么，','再看看是什么让你改变了主意。'];
 return new Response(new ReadableStream({
   async start(c){
     const send=e=>c.enqueue(new TextEncoder().encode('event: '+e.type+'\ndata: '+JSON.stringify(e)+'\n\n'));
     send({type:'message_start',message:{model:'mock',usage:{input_tokens:7}}});
     for(const text of chunks){
       await wait(220);
       if(opts.signal.aborted||c.desiredSize===null)return;
       send({type:'content_block_delta',delta:{type:'text_delta',text}});
     }
     send({type:'message_delta',delta:{stop_reason:'end_turn'},usage:{output_tokens:40}});
     send({type:'message_stop'});c.close();
   }
 }),{headers:{'content-type':'text/event-stream'}});
}
module.exports={model};
if(require.main===module){
 const code=process.env.PREVIEW_CODE;
 if(!code)throw Error('Set a temporary PREVIEW_CODE');
 server({model,code,port:49173}).then(app=>console.log(app.origin));
}
