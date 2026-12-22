import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const read=name=>readFileSync(new URL(name,import.meta.url),'utf8');
const app=read('app.html');
const helpers=app.slice(app.indexOf('const pad ='),app.indexOf('const md ='));
function fixture(storage={}){
  const scope=vm.createContext({Date,localStorage:storage,Event,dispatchEvent(){},newId:()=>1});
  scope.window=scope;
  return vm.runInContext([read('time-zone.js'),helpers,read('timeline-core.js'),read('flow-core.js'),
    '({zone:appZone,ymd,hm,dayKey,weekStart,tlZone,tlSplit,deadline:flowCore.deadline})'].join('\n'),scope);
}

test('时区偏好可恢复，跟随设备或存储不可用时仍可读钟',()=>{
  const store={value:'unknown',getItem(){return this.value;},setItem(k,v){this.value=v;}};
  const {zone}=fixture(store);
  assert.equal(zone.selected,'');
  assert.equal(zone.choose('Asia/Singapore'),true);
  assert.equal(fixture(store).zone.selected,'Asia/Singapore');
  zone.choose('');
  assert.equal(fixture(store).zone.zone,Intl.DateTimeFormat().resolvedOptions().timeZone);
  const temporary=fixture().zone;
  assert.equal(temporary.choose('America/Chicago'),false);
  assert.equal(temporary.parts('2026-07-01T08:00Z').clock,'03:00');
});

test('自然日与生活日分别按所选时区的午夜和 04:00 换日',()=>{
  const {zone,ymd,dayKey,hm,weekStart}=fixture();
  for(const region of ['Asia/Shanghai','Asia/Singapore']){
    zone.choose(region);
    const time=new Date('2026-12-20T16:00:00Z');
    assert.equal(ymd(time),'2026-12-21');
    assert.equal(hm(time),'00:00');
    assert.equal(dayKey(time),'2026-12-20');
    assert.equal(dayKey(new Date('2026-12-20T20:00Z')),'2026-12-21');
  }
  zone.choose('America/New_York');
  assert.equal(dayKey(new Date('2026-12-21T08:59:59Z')),'2026-12-20');
  assert.equal(dayKey(new Date('2026-12-21T09:00Z')),'2026-12-21');
  assert.equal(weekStart('2026-12-21'),'2026-12-21');
});

test('美国各区的夏令时、重复小时和截止时间',()=>{
  const {zone,deadline}=fixture();
  for(const [city,winter,summer] of [
    ['America/New_York','07','08'],['America/Chicago','06','07'],
    ['America/Denver','05','06'],['America/Phoenix','05','05'],
    ['America/Los_Angeles','04','05'],['America/Anchorage','03','04'],['Pacific/Honolulu','02','02']
  ]){
    zone.choose(city);
    assert.equal(zone.parts('2026-01-01T12:00Z').clock,winter+':00');
    assert.equal(zone.parts('2026-07-01T12:00Z').clock,summer+':00');
  }
  zone.choose('America/New_York');
  assert.equal(zone.instant('2026-03-08T02:15'),Date.parse('2026-03-08T07:15Z'));
  assert.equal(zone.instant('2026-03-08T04:00'),Date.parse('2026-03-08T08:00Z'));
  assert.equal(zone.instant('2026-11-01T01:30'),Date.parse('2026-11-01T05:30Z'));
  assert.equal(zone.instant('2026-11-01T04:00'),Date.parse('2026-11-01T09:00Z'));
  const task={due:'2026-07-01',clock:'09:00'};
  assert.equal(deadline(task,Date.parse('2026-07-01T13:00Z')).state,'已到截止时间');
});

test('跨时区后按计时开始地拆分午夜，夏令时当天按真实经过时间计算',()=>{
  const {zone,tlZone,tlSplit}=fixture();
  zone.choose('America/New_York');
  const timer={zone:tlZone(),startISO:'2026-03-08T04:30:00Z'};
  for(const region of ['America/New_York','Asia/Shanghai']){
    zone.choose(region);
    const rows=tlSplit(timer,new Date('2026-03-09T04:15Z'));
    assert.equal(rows.length,3);
    assert.equal(rows[0].row.start,'23:30');
    assert.equal(rows[1].date,'2026-03-08');
    assert.equal(rows[1].row.ms,23*3600000);
    assert.equal(rows[2].row.end,'00:15');
  }
});

test('AI uses one snapshot from the project clock including device follow and DST',()=>{
 const {zone}=fixture();
 for(const choice of zone.options.keys()){
  zone.choose(choice);
  for(const ms of [Date.parse('2026-11-01T05:30:00Z'),Date.parse('2026-11-01T06:30:00Z')]){
   const t=zone.forAI('2026-02-15',ms);
   assert.equal(t.date,zone.parts(ms).date);assert.equal(t.clock,zone.parts(ms).clock);
   assert.equal(t.zone,choice);assert.equal(t.selectedDate,'2026-02-15');
   assert.equal(Date.parse(t.date+'T'+t.clock+'Z')-t.offset*60000,ms);
  }
 }
});
