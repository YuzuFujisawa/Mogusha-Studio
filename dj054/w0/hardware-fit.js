// Classic print worker. Digital M3 shanks only; do not replace the shell audit.
function hardwareFitW0(out,fit){
 const m=out?.ashe,s=m?.hardware?.screw,{width,length,dy,lining}=fit;
 const range=(x,a,b)=>Number.isFinite(x)&&x>=a&&x<=b;
 if(m?.sideWidth!==0||m.units!=='mm'||s?.count!==8||s.diameter!==3||s.length!==10||
    m.holes?.length!==8||m.mounts?.length!==2)throw Error('缺少原宽 3018 螺杆参数');
 if(!Number.isInteger(dy)||Math.abs(dy)>10||lining!=null&&!range(lining,0,50)||
    (width!=null||length!=null)&&!(range(width,100,240)&&range(length,120,280)))throw Error('请核对头部试算参数');
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],add=(a,b,k)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];
 const vec=a=>a?.length===3&&a.every(Number.isFinite),unit=a=>vec(a)&&Math.abs(dot(a,a)-1)<1e-7;
 const rods=m.holes.map(({side,part,center,axis})=>{
  const {along:u,across:v}=m.mounts.find(a=>a.side===side)||{};
  if(!vec(center)||![axis,u,v].every(unit)||side*axis[0]<=0||side*center[0]<=0||
     Math.max(...[dot(axis,u),dot(axis,v),dot(u,v)].map(Math.abs))>1e-7)throw Error('锁扣孔轴异常');
  return {side,part,center,axis,u,v};
 });
 for(const side of [-1,1])for(const part of ['front','back']){
  const pair=rods.filter(r=>r.side===side&&r.part===part);
  if(pair.length!==2||Math.hypot(...add(pair[0].center,pair[1].center,-1))<s.diameter)throw Error('锁扣孔位不完整');
 }
 const turn=Math.PI*2,step=turn/720,arc=turn/128;
 const bands=(width?[null]:[.75,.80,.85]).map(ratio=>{
  if(!ratio)return {ratio,a:width/2,b:length/2};
  let perimeter=0;
  for(let i=0;i<720;i++){
   const t=i*step,w=(i+1)*step;
   perimeter+=Math.hypot(ratio*(Math.cos(w)-Math.cos(t)),Math.sin(w)-Math.sin(t));
  }
  const b=580/perimeter;return {ratio,a:ratio*b,b};
 });
 // GJK distance: p is on the rod-minus-band hull. Its support plane bounds the gap below.
 // The 40 mm band is filled to avoid reporting positive gaps for engulfed screws.
 function distance({center,axis,u,v},{a,b},stack){
  function support(d){
   const t=Math.round(Math.atan2(d[1]*b,d[0]*a)/step)*step;
   const w=Math.round(Math.atan2(-dot(d,v),-dot(d,u))/arc)*arc;
   const tip=add(center,axis,stack-(dot(d,axis)>0?s.length:0));
   const q=add(add(tip,u,1.5*Math.cos(w)),v,1.5*Math.sin(w));
   return [q[0]-a*Math.cos(t),q[1]-20-dy-b*Math.sin(t),q[2]-(d[2]>=0?20:-20)];
  }
  let p=support(axis),face=[p];
  for(let it=0;it<48;it++){
   const hi=Math.sqrt(dot(p,p));if(hi<1e-7)return 0;
   const q=support(p),lo=dot(q,p)/hi;
   if(hi-lo<1e-7)return Math.max(0,Math.min(hi,lo));
   // New closest face contains q: test q, its segments, and interior triangle projections.
   let best=dot(q,q),next=[q];p=q;
   function take(x,f){const r=dot(x,x);if(r<best){best=r;p=x;next=f}}
   for(let i=0;i<face.length;i++){
    const x=face[i],e=add(x,q,-1),ee=dot(e,e),eq=-dot(e,q),h=eq/ee;
    if(h>0&&h<1)take(add(q,e,h),[q,x]);
    for(let j=0;j<i;j++){
     const y=face[j],f=add(y,q,-1),ff=dot(f,f),ef=dot(e,f),fq=-dot(f,q),det=ee*ff-ef*ef;
     if(det<=0)continue;
     const i1=(eq*ff-fq*ef)/det,i2=(fq*ee-eq*ef)/det;
     if(i1>0&&i2>0&&i1+i2<1)take(add(add(q,e,i1),f,i2),[q,x,y]);
    }
   }
   face=next;
  }
  return 0; // Possible overlap or no certified separation. Never display as usable clearance.
 }
 const stacks=[1,2,3].map(stackMm=>{
  let d=Infinity,nearest;
  for(const band of bands)for(const [holeIndex,rod] of rods.entries()){
   const gap=distance(rod,band,stackMm);
   if(gap<d){d=gap;nearest={holeIndex,side:rod.side,part:rod.part,ratio:band.ratio,width:2*band.a,length:2*band.b}}
  }
  return {stackMm,minimum:d||null,possibleContact:!d,below20:d<20,
          afterLining:d&&lining!=null?d-lining:null,...nearest};
 });
 const worst=stacks.reduce((a,b)=>(a.minimum??0)<=(b.minimum??0)?a:b);
 return {mode:width?'diameters':'580mm-simulation',offsetY:dy,liningMm:lining??null,
         targetIncludingLining:20,rodCount:8,physicalFit:'unverified',stacks,...worst};
}
