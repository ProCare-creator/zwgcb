// Loopback-only preview. In-memory publisher, local films and a mock AI.
const {server}=require('./release-fixture.cjs');
(async()=>{
 const {prepareLibrary}=await import('./world-library.mjs');
 const pkg=await prepareLibrary(process.argv[2]);
 const model=async(_,options)=>{
  if(!JSON.parse(options.body).stream)return Response.json({stop_reason:'end_turn',content:[{type:'text',text:'{"hyps":[]}'}]});
  const events=[{type:'message_start',message:{model:'local-preview'}},
   {type:'content_block_delta',delta:{type:'text_delta',text:'这是本地预览回复。访客已可直接进入对话，本次没有调用在线模型。'}},
   {type:'message_delta',delta:{stop_reason:'end_turn'}},{type:'message_stop'}];
  return new Response(events.map(e=>'data: '+JSON.stringify(e)+'\n\n').join(''),{headers:{'content-type':'text/event-stream'}});
 };
 const app=await server({port:Number(process.argv[3])||8796,model});
 app.installWorld(pkg);
 // Optional clock for showing the launch flow before the morning grant.
 // Affects this loopback preview tab only. No application records are reset.
 app.edge=`<script>
 (()=>{
   const preset=new URLSearchParams(location.search).get('hour');
   if(!['09','14','22'].includes(preset))return;
   const NativeDate=Date,start=NativeDate.now(),demo=new NativeDate(start);
   demo.setHours(Number(preset),0,0,0);
   window.Date=class extends NativeDate {
     constructor(...a){if(a.length)super(...a);else super(Date.now())}
     static now(){return NativeDate.now()-start+demo.getTime()}
   };
 })();
 </script>`;
 console.log('Local preview',app.origin,pkg.library.scenes.length,'scenes');
 process.on('SIGINT',()=>app.close());
})().catch(e=>{console.error(e);process.exit(1)});
