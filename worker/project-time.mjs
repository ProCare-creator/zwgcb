// Use the journal clock only for answers. Never use it for auth, rate limits or storage.
const zones=new Map([
  ['', '跟随设备'],['Asia/Singapore','新加坡'],['Asia/Shanghai','北京时间'],
  ['America/New_York','纽约'],['America/Chicago','芝加哥'],['America/Denver','丹佛'],
  ['America/Phoenix','凤凰城'],['America/Los_Angeles','洛杉矶'],
  ['America/Anchorage','安克雷奇'],['Pacific/Honolulu','檀香山']
]);
function validDate(k){
  return typeof k==='string'&&/^[1-9]\d{3}-\d\d-\d\d$/.test(k)&&Number.isFinite(Date.parse(k))&&new Date(k).toISOString().slice(0,10)===k;
}
function clean(raw){
  const {date,clock,zone,offset}=raw||{};
  if(!validDate(date)||typeof clock!=='string'||!/^([01]\d|2[0-3]):[0-5]\d$/.test(clock)||
    !zones.has(zone)||!Number.isInteger(offset)||offset< -720||offset>840)throw Error('bad_request');
  return {date,clock,zone,offset};
}
export function readProjectTime(raw){
  if(raw===undefined)return {};
  const projectTime=clean(raw);
  if(!validDate(raw.selectedDate)||typeof raw.allowAuto!=='boolean')throw Error('bad_request');
  projectTime.selectedDate=raw.selectedDate;
  projectTime.allowAuto=raw.allowAuto;
  if(raw.reference!==undefined)projectTime.reference=clean(raw.reference);
  return {projectTime};
}
// Shift calendar labels, not instants that could cross a daylight saving transition.
const shift=(key,n)=>new Date(Date.parse(key)+n*86400000).toISOString().slice(0,10);
const two=n=>String(n).padStart(2,'0');
function display({date,clock,zone,offset}){
  const label=zones.get(zone)+' UTC'+(offset<0?'-':'+')+two(Math.floor(Math.abs(offset)/60))+':'+two(Math.abs(offset)%60);
  const weekday='周'+'日一二三四五六'[new Date(date).getUTCDay()];
  return date+' '+weekday+' '+clock+'（'+label+'）';
}
export function projectTimeText(input,chat){
  const actual=input.projectTime;
  if(!actual){
    if(!chat)return '';
    const today=new Date(Date.now()+8*3600000).toISOString().slice(0,10);
    return '\n旧版客户端未提供项目时钟。北京时间的今天：'+today+'，明天：'+shift(today,1)+'。不要假定用户选择了这个时区。';
  }
  const {date,clock}=actual.reference||actual,day=clock<'04:00'?shift(date,-1):date;
  const selected=chat?(input.messages.at(-1)?.ctx?.date||input.materials?.date||actual.selectedDate):input.date;
  const rule=actual.reference?'用户在设置中为本次指定的参考时间优先：'+display(actual.reference)+'。本次问题中的“现在”、今天、明天等均以此为准。明确询问真实时钟时再区分两者。':
    actual.allowAuto?'默认按项目时钟。若本次问题明确要求以另一个时刻为基准（例如“假设现在是明早八点”），自行计算并临时切换，回答开头简短标明参考日期和时分。仅提到事件或截止时间不算切换。':
    '按项目时钟回答，不要自行切换参考时刻。';
  return '\n项目当前时间（发送时）：'+display(actual)+'。'+rule+
    '\n仅本次有效，不延续上轮的临时时间，不得声称修改了项目时钟或时区。'+
    '\n按本次参考时间计算，自然日和时间轴按午夜换日，今天是 '+date+'，明天是 '+shift(date,1)+'。'+
    '\n项目“今天”页、复盘和预测按凌晨 04:00 换日，当前复盘日为 '+day+'，下一复盘日为 '+shift(day,1)+'。临时切换后按相同规则重新计算。'+
    '\n'+(chat?'本次选中的记录日期':'本次复盘材料日期')+'为 '+selected+'，仅表示查看范围。旧对话和材料日期不能替代当前时间。'+
    (chat?'用户明确指定安排日期时按指定日期。否则 plan 按自然日，pred 按复盘日。未提供时间轴时不要猜测正在做的事。':
      '回顾和总结以材料日期为准，材料中“明天”指 '+shift(selected,1)+'。');
}
