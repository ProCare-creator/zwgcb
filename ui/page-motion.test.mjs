import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const motion=vm.runInNewContext(readFileSync(new URL('page-motion.js',import.meta.url),'utf8')+'; PageMotion');
const {axis,samples,edge,target,spring,settings:c}=motion;
const close=(a,b,tolerance=1e-8)=>assert.ok(Math.abs(a-b)<tolerance,a+' vs '+b);
const release=(speed,travel=90*Math.sign(speed))=>({speed,travel});

test('下拉看溪流，上拉返回。短抖动、停顿、快速反向和中途接住分别处理',()=>{
  const target=motion.riverTarget;
  for(const h of [300,470,700,960]){
    for(const start of [0,1]){
      const dir=start?-1:1;
      const drop=(px,speed,travel)=>target(start,start+dir*px/h,h,release(speed*dir,travel));
      assert.equal(drop(20,1),start);
      assert.equal(drop(40,0),start);
      assert.equal(drop(40,.8),1-start);
      assert.equal(drop(40,.8,dir*8),start);
      assert.equal(drop(128,0),1-start);
      assert.equal(drop(128,-1),start);
      assert.equal(drop(h+10,0),1-start);
    }
    assert.equal(target(.62,.62,h,release(0)),1);
    assert.equal(target(.62,.62-42/h,h,release(-1)),0);
    assert.equal(target(.38,.38+42/h,h,release(1)),1);
  }
});

test('点击、斜向观察、纵向优先和横向意图',()=>{
  for(const sign of [1,-1]){
    assert.equal(axis(sign*5,4),'');
    assert.equal(axis(sign*9,8),'');
    assert.equal(axis(sign*17,14),'y');
    assert.equal(axis(sign*5,-9),'y');
    assert.equal(axis(sign*16,4),'x');
  }
});

test('90 毫秒速度窗口按时间裁剪，停住后失效，重复坐标不刷新速度',()=>{
  for(const dt of [4,8,10,20,40]){
    const p=samples(300,0);
    for(let t=dt;t<=240;t+=dt)p.add(300-t*.6,t);
    close(p.release(240).speed,-.6);
    p.add(156,300);
    assert.equal(p.release(320).speed,0);
  }
});

test('快速反向覆盖之前的长距离，过滤末尾触点微抖',()=>{
  const v=samples(0,0);
  v.add(70,30);v.add(130,60);v.add(129,61);
  assert.ok(v.release(62).speed>1);
  v.add(100,85);v.add(66,110);
  close(v.release(110).speed,-1.28);
  assert.equal(target(1,1.7,3,390,v.release(110)),1);
  assert.equal(target(2,2,3,390,release(-2.3)),2);
  assert.equal(target(2,1.984,3,390,release(-2.3)),2);
});

test('相同距离的快扫、慢拖、消速停留分别判断，短抖动不翻页',()=>{
  for(const w of [320,390,430,535]){
    assert.equal(target(1,1+35/w,3,w,release(.83,35)),2);
    assert.equal(target(1,1+35/w,3,w,release(.08,7)),1);
    assert.equal(target(1,1+8/w,3,w,release(.8,8)),1);
    assert.equal(target(1,1.6,3,w,release(0)),2);
    assert.equal(target(2,1.39,3,w,release(0)),1);
    assert.equal(target(1,1.4,3,w,release(.35)),2);
    assert.equal(target(2,1.65,3,w,release(0)),2);
  }
});

test('只进相邻页，连续抓取可反向也可继续，不会循环或越界',()=>{
  for(const n of [0,1,2,3])for(const d of [-1,1]){
    assert.equal(target(n,n+.12*d,3,390,release(9*d)),Math.max(0,Math.min(n+d,3)));
  }
  for(const start of [2.28,2.45,2.6,2.81]){
    assert.equal(target(start,start-.19,3,390,release(-1)),2);
    assert.equal(target(3-start,3-start+.19,3,390,release(1)),1);
  }
  assert.equal(target(1.9,2.13,3,390,release(.7)),3);
  assert.equal(target(1.2,.98,3,390,release(-.67)),0);
});

test('采样间隔极短也不让轻触和刚刚拉回起点的动作翻页',()=>{
  for(const width of [320,390,430,535])for(const dir of [-1,1]){
    for(let px=0;px<c.flickTravel;px++){
      const x=1+dir*px/width;
      assert.equal(target(1,x,3,width,release(dir*px/8,dir*px)),1);
      assert.equal(target(1,x,3,width,release(dir*3,dir*155)),1);
    }
    assert.equal(target(1,1+dir*c.flickTravel/width,3,width,release(dir,dir*c.flickTravel)),1+dir);
  }
});

test('边界内 1∶1，两端斜率递减、有上界，再次接管对应同一位置',()=>{
  for(const limit of [c.rubberLimit,c.reducedLimit]){
    for(let i=0;i<=300;i++)assert.equal(edge(i/100,3,limit),i/100);
    let prev=0,step=1;
    for(let i=1;i<=200;i++){
      const d=i/100,p=edge(3+d,3,limit)-3;
      assert(p>prev&&p-prev<step&&p<limit);
      close(edge(-d,3,limit),-p);
      close(edge(p+3,3,limit,true),3+d);
      close(edge(-p,3,limit,true),-d);
      step=p-prev;prev=p;
    }
  }
});

test('宽屏单指拖过多个纸面仍停在邻页，反向一像素即可拉回',()=>{
  const {advance}=motion;
  for(const [start,dir] of [[0,1],[1,1],[2,-1],[3,-1]]){
    const limit=advance(start,start+4*dir,3);
    assert.equal(limit,start+dir);
    close(advance(start,limit-dir/429,3),limit-dir/429);
  }
  assert.equal(advance(0,-1,3),-1);
  assert.equal(advance(3,4,3),4);
});

test('释放点和初速度延续，快扫更早靠近目标，慢拖先沿原趋势减速',()=>{
  const fast=spring(1.35,2,1.3,390,c.rubberLimit);
  const slow=spring(1.35,2,.08,390,c.rubberLimit);
  close(fast(0).position,1.35);
  close(fast(0).velocity,1.3*1000/390);
  assert.ok(fast(75).position>slow(75).position);
  const cancel=spring(1.09,1,.12,390,c.rubberLimit);
  assert(cancel(2).position>1.09);
  assert(cancel(100).position<1.09);
});

test('不同刷新率和丢帧使用相同时间轴，终点精确，不反复越过目标',()=>{
  for(const hz of [30,60,90,120,144]){
    const s=spring(1.2,2,1,390,c.rubberLimit);
    let prev=1.2;
    for(let f=0;f<=hz;f++){
      const at=s(f*1000/hz);
      assert(at.position>=prev&&at.position<=2);
      prev=at.position;
      if(f*5===hz)close(at.position,s(200).position);
    }
    assert.equal(prev,2);
    assert.equal(s(1500).velocity,0);
  }
});

test('边缘松手速度经阻尼映射，外拉和回拉都有限且不反跳',()=>{
  for(const limit of [c.rubberLimit,c.reducedLimit]){
    for(const dx of [.05,.2,.7,1.3])for(const v of [-4,-.1,0,.6,6]){
      const from=edge(-dx,3,limit);
      const bounce=spring(from,0,v,390,limit,true);
      for(let t=0;t<600;t+=5){
        const x=bounce(t).position;
        assert(x>=-limit&&x<=0);
      }
      assert.equal(bounce(600).position,0);
    }
  }
});
