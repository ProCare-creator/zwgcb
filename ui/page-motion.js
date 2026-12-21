// Shared gesture rules. Distances in CSS pixels, event times in ms.
// The rail itself uses page widths (increasing to the left) and pages/second.
const PageMotion=(()=>{
  const settings=Object.freeze({
    slop:6, horizontalRatio:1.28, diagonalLimit:14, systemEdge:24,
    sampleMs:90, stoppedMs:72, reversalPx:3, minSampleMs:8,
    flickSpeed:.48, flickTravel:18, projectionMs:180, maxProjection:.85, snap:.5,
    nearPage:.2, riverSnap:.22, riverMin:68, riverMax:120, riverFlick:26,
    glassRamp:84,
    rubberSlope:.56, rubberLimit:.16, reducedLimit:.045,
    spring:21, speedGain:1.35, edgeSpring:25, maxSpeed:8,
    stopPx:.3, stopPxPerSecond:6, clickMs:450, tapSlop:12
  });
  const c=settings;
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  function axis(dx,dy){
    const x=Math.abs(dx),y=Math.abs(dy);
    if(Math.max(x,y)<c.slop)return '';
    if(x>=y*c.horizontalRatio)return 'x';
    if(y>=x||x>=c.diagonalLimit)return 'y';
    return '';
  }

  // Forget the approach after a real reversal. A pause at lift-off counts
  // as zero speed, even on devices which send no stationary move events.
  function samples(x,t){
    const points=[{x,t}];
    let sign=0,tip=points[0];
    function add(x,t){
      const last=points.at(-1);
      if(!Number.isFinite(x)||t<last.t||x===last.x)return;
      const point={x,t};
      if(!sign)sign=Math.sign(x-last.x);
      if((x-tip.x)*sign<=-c.reversalPx){
        points.length=0;
        points.push(tip);
        sign=-sign;
      }
      if((x-tip.x)*sign>0)tip=point;
      points.push(point);
      while(points.length>2&&points[1].t<=t-c.sampleMs)points.shift();
    }
    function release(t){
      const last=points.at(-1),start=points[0];
      const age=Math.max(0,t-last.t);
      if(points.length<2||age>=c.stoppedMs)return {speed:0,travel:0};
      // Interpolate a sample at the cutoff so sparse and dense inputs agree.
      const first=points[1],cut=Math.max(start.t,last.t-c.sampleMs);
      const x0=cut===start.t?start.x:start.x+(first.x-start.x)*(cut-start.t)/(first.t-start.t);
      const travel=last.x-x0;
      const speed=travel/Math.max(c.minSampleMs,t-cut)*(1-(age/c.stoppedMs)**2);
      return {speed,travel};
    }
    return {add,release};
  }

  // Bounded rubber band. The exact inverse prevents a jump on re-grab.
  function edge(x,last,limit,inverse=false){
    const base=clamp(x,0,last),d=x-base;
    if(!d)return x;
    if(inverse)return base+d/(c.rubberSlope*(1-Math.min(.999,Math.abs(d)/limit)));
    return base+d*c.rubberSlope/(1+Math.abs(d)*c.rubberSlope/limit);
  }
  // Wide screens can fit several paper widths. Only the immediate neighbor
  // is a valid landing for this contact. Keep raw excess at the true ends so
  // that their spring still responds to distance.
  function advance(start,raw,last){
    const center=Math.round(clamp(start,0,last));
    return clamp(raw,center>1?center-1:-Infinity,center<last-1?center+1:Infinity);
  }
  function target(start,x,last,width,{speed,travel}){
    if(x<=0||x>=last)return clamp(x,0,last);
    const origin=Math.round(clamp(start,0,last));
    // A high instantaneous speed over just a few pixels is often tap
    // jitter, or the end of a pull that returned to its starting point.
    if(Math.abs(x-start)*width+1e-6<c.flickTravel)return Math.round(x);
    const dir=Math.sign(speed);
    const projected=x+clamp(speed*c.projectionMs/width,-c.maxProjection,c.maxProjection);
    let goal=origin+Math.sign(projected-origin)*Math.floor(Math.abs(projected-origin)+1-c.snap);
    if(Math.abs(speed)>=c.flickSpeed&&Math.abs(travel)>=c.flickTravel){
      // A final pull back towards the departure page cancels a turn.
      // A second flick near the end of a turn may go on to the next page.
      const reverse=(x-start)*dir<0;
      const first=dir>0?Math.floor(start+c.nearPage)+1:Math.ceil(start-c.nearPage)-1;
      goal=reverse?origin:first;
    }
    return clamp(goal,Math.max(0,origin-1),Math.min(last,origin+1));
  }

  // 0 is the current page, 1 is the full river. A tall sheet should still
  // be dismissible with a single thumb. A fresh catch can pull it back.
  function riverTarget(start,position,height,{speed,travel}){
    if(position<=0||position>=1)return clamp(position,0,1);
    const delta=(position-start)*height;
    if(Math.abs(delta)<c.riverFlick)return Math.round(position);
    if(Math.abs(speed)>=c.flickSpeed&&Math.abs(travel)>=c.flickTravel)return speed>0?1:0;
    const threshold=clamp(height*c.riverSnap,c.riverMin,c.riverMax);
    if(Math.abs(delta)>=threshold)return delta>0?1:0;
    return Math.round(position);
  }

  // Closed-form critically damped spring. Every sample uses true elapsed time
  // from release, never a per-frame friction factor or a fixed end timestamp.
  function spring(from,goal,speed,width,limit,atEdge=false){
    const d=from-goal;
    let v=clamp(speed*1000/width,-c.maxSpeed,c.maxSpeed);
    if(atEdge)v*=c.rubberSlope*(1-Math.min(1,Math.abs(d)/limit))**2;
    const rate=(atEdge?c.edgeSpring:c.spring)+Math.abs(v)*c.speedGain;
    // Keep the approach monotone and bound an outward impulse near a stop.
    if(v*d<0)v=Math.sign(v)*Math.min(Math.abs(v),rate*Math.abs(d));
    const b=v+rate*d;
    return ms=>{
      const t=Math.max(0,ms)/1000,decay=Math.exp(-rate*t);
      const offset=(d+b*t)*decay,velocity=(v-rate*b*t)*decay;
      const done=Math.abs(offset)*width<=c.stopPx&&Math.abs(velocity)*width<=c.stopPxPerSecond;
      return {position:done?goal:goal+offset,velocity:done?0:velocity,done};
    };
  }
  return {settings,axis,samples,edge,advance,target,riverTarget,spring};
})();
