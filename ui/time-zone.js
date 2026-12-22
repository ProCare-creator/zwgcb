// Keep instants and calendar labels separate. Storage is scoped to the
// current account, just like the theme. Empty selection follows the device.
function createStreamZone(storage) {
  const key='stream20-time-zone';
  const options=new Map([
    ['', '跟随设备'],
    ['Asia/Singapore', '新加坡'],
    ['Asia/Shanghai', '中国 · 北京时间'],
    ['America/New_York', '美国东部 · 纽约'],
    ['America/Chicago', '美国中部 · 芝加哥'],
    ['America/Denver', '美国山地 · 丹佛'],
    ['America/Phoenix', '美国亚利桑那 · 凤凰城'],
    ['America/Los_Angeles', '美国太平洋 · 洛杉矶'],
    ['America/Anchorage', '美国阿拉斯加 · 安克雷奇'],
    ['Pacific/Honolulu', '美国夏威夷 · 檀香山']
  ]);
  const formats=new Map();
  function format(zone){
    if(!formats.has(zone))formats.set(zone,new Intl.DateTimeFormat('en-CA',{
      timeZone:zone,hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'
    }));
    return formats.get(zone);
  }
  let selected='';
  try{
    const saved=storage.getItem(key);
    if(saved&&options.has(saved)){format(saved);selected=saved;}
  }catch{}
  function choose(zone){
    if(!options.has(zone))throw Error('请选择列表中的时区。');
    if(zone)format(zone);
    selected=zone;
    try{storage.setItem(key,zone);return true;}catch{return false;}
  }
  const two=n=>String(n).padStart(2,'0');
  function parts(value=Date.now(),zone=selected){
    const d=new Date(value);
    if(!zone||!Number.isFinite(+d))return {
      date:d.getFullYear()+'-'+two(d.getMonth()+1)+'-'+two(d.getDate()),
      clock:two(d.getHours())+':'+two(d.getMinutes())
    };
    const fields={};
    for(const p of format(zone).formatToParts(d))fields[p.type]=p.value;
    return {date:fields.year+'-'+fields.month+'-'+fields.day,clock:fields.hour+':'+fields.minute};
  }
  // The calendar date for the two clock faces only supplies year, month,
  // day and weekday. Keep the clock separate to avoid device DST gaps.
  function face(d=new Date()){
    const {date,clock}=parts(d);
    return {realDate:selected?new Date(date+'T12:00'):d,realTime:clock};
  }
  function offset(ms){
    const {date,clock}=parts(ms);
    return Date.parse(date+'T'+clock+'Z')-Math.floor(ms/60000)*60000;
  }
  // Interpret a datetime-local value in the chosen zone. Use the earlier
  // occurrence at a fall fold and advance through a spring gap, like Date.
  function instant(label){
    if(!selected)return +new Date(label);
    const wall=Date.parse(label+'Z');
    if(!Number.isFinite(wall))return NaN;
    const before=offset(wall-86400000);
    const first=wall-before;
    const actual=offset(first);
    if(actual===before)return first;
    const second=wall-actual;
    return offset(second)===actual?second:first;
  }
  // Snapshot the very same minute the journal displays. For device mode the
  // UTC offset is enough. Do not send the device's region or location.
  function forAI(selectedDate,ms=Date.now()){
    const {date,clock}=parts(ms);
    return {date,clock,zone:selected,offset:offset(ms)/60000,selectedDate:selectedDate||date};
  }
  return {options,choose,parts,face,instant,offset,forAI,get selected(){return selected;},
    get zone(){return selected||Intl.DateTimeFormat().resolvedOptions().timeZone;}};
}
