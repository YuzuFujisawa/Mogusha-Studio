// Worker-only audit of actual, post-Boolean meshes. Nominals do not certify fit.
function inspectForm4(out,s,fit){
 const m=out.ashe,plane=m.plane.slice(0,3),base=out.front,{slots,holes}=m;
 const dot=(u,v)=>u[0]*v[0]+u[1]*v[1]+u[2]*v[2],add=(a,v,k)=>a.map((x,i)=>x+k*v[i]);
 const measurements=[],bores=[],limits=a=>[Math.min(...a),Math.max(...a)];
 const strict=(condition,msg)=>{if(!condition)throw Error(msg+'，请检查当前造型或还原本组后重试')};
 for(const [i,p] of slots.entries()){
  const source=m.hardware.magnets[i?1:0],sizes=source.listed,err=source.plusMinus;
  for(const sign of [-1,1]){
   const part=sign<0?'front':'back',v=out[part].v,w=p.width/2,h=p.height/2,C=p.center,U=p.along,V=p.across;
   const rings=Array.from({length:8},()=>[]);
   for(let j=0;j<v.length;j+=3){
    const x=v[j]-C[0],y=v[j+1]-C[1],z=v[j+2]-C[2];if(Math.abs(x)>w+10||Math.abs(z)>w+10)continue;
    const a=x*U[0]+y*U[1]+z*U[2];if(Math.abs(Math.abs(a)-w)>.001)continue;
    const b=x*V[0]+y*V[1]+z*V[2];if(Math.abs(Math.abs(b)-h)>.001)continue;
    const t=sign*(x*plane[0]+y*plane[1]+z*plane[2]),bottom=t>p.mouthOffset+p.depth/2;
    if(Math.abs(t-p.mouthOffset-(bottom?p.depth:0))>.001)continue;
    rings[(a>0?1:0)+(b>0?2:0)+(bottom?4:0)].push([a,b,t]);
   }
   strict(rings.every(c=>c.length===1),'磁槽的入口或底部不完整');
   const z=rings.map(c=>c[0]),dims=[[0,2,4,6].map(j=>z[j+1][0]-z[j][0]),[0,1,4,5].map(j=>z[j+2][1]-z[j][1]),[0,1,2,3].map(j=>z[j+4][2]-z[j][2])].map(limits);
   const margin=dims.map(([lo],j)=>(lo-sizes[j]-err)/(j<2?2:1));
   strict(margin.every(x=>x>.198),'磁槽小于设计余量');
   measurements.push({slot:i,part,dimensions:dims,margin,listed:sizes,plusMinus:err});
  }
 }
 for(const [i,p] of holes.entries()){
  const {v}=out[p.part],C=p.center,N=p.axis,rings=[[],[]];
  for(let j=0;j<v.length;j+=3){
   const x=v[j]-C[0];if(Math.abs(x)>6)continue;
   const y=v[j+1]-C[1],z=v[j+2]-C[2],t=x*N[0]+y*N[1]+z*N[2];
   if(t< -4||t>1)continue;
   const r=Math.hypot(x-N[0]*t,y-N[1]*t,z-N[2]*t);
   if(Math.abs(2*r-m.diameter)<.0002)rings[+(t< -1.5)].push([t,2*r]);
  }
  strict(rings.every(r=>r.length===48),'搭扣孔边缘不完整');
  const floor=limits(rings[0].map(p=>p[0])),inner=limits(rings[1].map(p=>p[0]));
  const wall=[floor[0]-inner[1],floor[1]-inner[0]];
  strict(wall[0]>=3,'搭扣座轴向厚度低于 3 mm');
  const diameter=limits(rings.flat().map(p=>p[1]));
  bores.push({id:i,part:p.part,side:p.side,diameter,wall,inscribed:diameter[0]*Math.cos(Math.PI/48)});
 }
 const minWall=Math.min(...bores.map(r=>r.wall[0])),stack=fit.outerStack??null;
 const screwExcess=[...new Set([1,2,3,...(stack==null?[]:[stack])])].map(mm=>({mm,estimate:10-mm-minWall}));
 const margin=Math.min(...measurements.flatMap(q=>q.margin));
 const top=measurements[0],side=measurements[2];
 const magnetFit=[top,side].map(q=>({slot:q.slot===0?'top':'side',pairGapNominal:2*(slots[q.slot].mouthOffset+slots[q.slot].depth-q.listed[2]-.10),pairGapWorst:2*(slots[q.slot].mouthOffset+slots[q.slot].depth-q.listed[2]-q.plusMinus-.10)}));
 const sight=inspectSight4(base,s,fit);
 return {bores,slots:measurements,margin,minWall,screwExcess,magnetFit,sight,arch:out.archSteps||null,physicalFit:'unverified'};
}
// A pinhole trial from two hypothetical pupils. Count the solid-angle bins
// going through the measured brow polygon without hitting the actual front.
// Does not model eye motion, pupil diameter, lining, hair or oblique sight
// around the aperture. No pass/fail criterion for human vision.
function inspectSight4({v,f},s,fit){
 const loop=sightLoop(s),box=extent(loop),b=box,spacing=fit.eyes4??62;
 const depth=fit.depth4??28,delta=fit.level4??0;
 let area=0;const lines=loop.map(([x,t],j)=>{const [u,w]=loop[(j+1)%loop.length];area+=x*w-t*u;return [x,t,u,w]});
 const inLoop=(x,t)=>{let yes=false;for(const [a,b,c,d] of lines)if((t>b)!==(t>d)&&x<(c-a)*(t-b)/(d-b)+a)yes=!yes;return yes};
 const eyes=[];
 for(const side of [-1,1]){
  const tris=[];let near=Infinity,far=-Infinity;
  const P=new THREE.Vector3(),D=new THREE.Vector3(),hit=new THREE.Vector3(),ray=new THREE.Ray(P,D);
  const pt=k=>new THREE.Vector3(side*v[3*k],v[3*k+1],-v[3*k+2]);
  for(let j=0;j<f.length;j+=3){
   const a=f[j]*3,b=f[j+1]*3,c=f[j+2]*3;
   if(Math.min(v[a+1],v[b+1],v[c+1])>-28||Math.min(-v[a+2],-v[b+2],-v[c+2])>box.y+box.h+26||Math.max(-v[a+2],-v[b+2],-v[c+2])<box.y-26)continue;
   const l=Math.min(side*v[a],side*v[b],side*v[c]),r=Math.max(side*v[a],side*v[b],side*v[c]);
   if(r<Math.min(spacing/2,box.x)-26||l>Math.max(spacing/2,box.x+box.w)+26)continue;
   const A=pt(f[j]),B=pt(f[j+1]),C=pt(f[j+2]);tris.push([A,B,C]);
   for(const a of [A,B,C])if(a.x>=box.x-2&&a.x<=box.x+box.w+2&&a.z>=box.y-2&&a.z<=box.y+box.h+2){near=Math.min(near,a.y);far=Math.max(far,a.y)}
  }
  const px=spacing/2,pz=s.port[1]+delta;
  const local=tris.flat().filter(a=>Math.abs(a.x-s.port[0]/2)<3&&Math.abs(a.z-s.port[1])<6);
  const y0=local.length?Math.min(...local.map(a=>a.y)):near;
  if(!Number.isFinite(y0)||!Number.isFinite(far))throw Error('眉窗射线参考面不可用');
  P.set(px,y0+depth,pz);
  const bins=[];
  for(const [A,B,C] of tris){
   if(Math.min(A.y,B.y,C.y)>=P.y)continue;
   const proj=(a,k)=>P[k]+(a[k]-P[k])*depth/Math.max(.0001,P.y-a.y);
   const X=[proj(A,'x'),proj(B,'x'),proj(C,'x')],Z=[proj(A,'z'),proj(B,'z'),proj(C,'z')];
   const l=Math.min(...X),r=Math.max(...X),t=Math.min(...Z),d=Math.max(...Z);
   if(r<b.x||l>b.x+b.w||d<b.y||t>b.y+b.h)continue;
   bins.push({l,r,t,d,A,B,C});
  }
  let rays=0,passed=0,lo=90,hi=-90,up=90,down=-90,midSpan=0;
  const trace=(x,t)=>{
   D.set(x-px,-depth,t-pz).normalize();
   for(const q of bins){if(x<q.l||x>q.r||t<q.t||t>q.d)continue;
    if(ray.intersectTriangle(q.A,q.B,q.C,false,hit))return false}
   return true;
  };
  const angle=u=>Math.atan2(u,depth)*180/Math.PI;
  const step=.32;
  for(let x=b.x+step*.5;x<b.x+b.w;x+=step){
   let count=0;
   for(let t=b.y+step*.5;t<b.y+b.h;t+=step){if(!inLoop(x,t))continue;
    rays++;if(!trace(x,t)){count=0;continue}passed++;count++;
    lo=Math.min(lo,angle(x-px));hi=Math.max(hi,angle(x-px));up=Math.min(up,angle(t-pz));down=Math.max(down,angle(t-pz));
    midSpan=Math.max(midSpan,angle(t+step/2-pz)-angle(t+step/2-count*step-pz));
   }
  }
  eyes.push({side,rays,passed,origin:[side*px,P.y,-pz],referenceY:y0,horizontal:passed?[lo,hi]:null,vertical:passed?[up,down]:null,largestContinuousColumnDeg:midSpan});
 }
 return {area:Math.abs(area)/2,spacing,depth,delta,eyes,stepMm:.32,mode:'projected aperture samples, point eyes relative to local facial reference; not human field of view'};
}
