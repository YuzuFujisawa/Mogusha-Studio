// A1, local to headBuild. No reference assets or fixed STL in this path.
function asheFixture(){
 const len=Math.hypot(.735,.678), C=.735/len,S=.678/len,half=.24;
 const size=(data,count)=>{
  const low=[Infinity,Infinity,Infinity],high=low.map(x=>-x);
  for(let i=0;i<count*3;i++) {let k=i%3; low[k]=Math.min(low[k],data[i]);high[k]=Math.max(high[k],data[i])}
  return {low,high,span:high.map((x,k)=>x-low[k])}
 };
 const dims=size(v,nv),{low,high,span}=dims;
 const sy=span[1]/290.31,sz=span[2]/309.56,mid=low[1]+span[1]*.421;
 if(sy<.82||sy>1.2||sz<.82||sz>1.2||span[0]<190||span[0]>285)throw Error('当前壳体超出艾希接口的适配范围');
 const earBounds=size(pos.subarray(nv*3),ne*2);
 const Y=earBounds.high[1]+6.1*sy,R=48*Math.min(sy,sz),D=C*mid+S*high[2]+(18.69/len-S*156.41)*sy;
 const z0=(D-C*(Y-R+R*C))/S-R*S;
 function seam(delta){
  const a=[[-216,-222],[Y+delta,-222]];
  for(let i=0;i<=48;i++){
   let t=i/48*Math.atan2(S,C);
   a.push([Y-R+(R+delta)*Math.cos(t),z0+(R+delta)*Math.sin(t)]);
  }
  a.push([(D+delta-S*220)/C,220],[-216,220]);return cut(a,0,-190,190);
 }
 // Keep the full ear mesh in the front half, even on a custom face.
 let minEar=Infinity;
 for(let i=nv*3;i<3*(nv+ne*2);i+=3){
  const y=pos[i+1],z=pos[i+2];let dy=z<=z0?Y-y:z>=z0+R*S?(D-S*z)/C-y:Y-R+Math.sqrt(R*R-(z-z0)**2)-y;
  minEar=Math.min(minEar,dy);
 }
 if(minEar<1)throw Error('耳廓离分壳面太近，不能拆件');
 const local=(x,d,u)=>[x,C*(D+d)-S*u,S*(D+d)+C*u];
 const meta={type:'Ashe A1',units:'mm',span,earMarginY:minEar,verticalY:Y,arcR:R,plane:[0,C,S,D],offsetPerPart:half,sideWidth:s.side104,diameter:3.52,holes:[],slots:[],vents:58};
 // A radial ray cast for each sampled strip on the actual deformed body.
 // Origin: T = D+d; H is tangential within the seam; A points out.
 function stripFrame(ax,au){
  const point=(h,d,r)=>local(ax*r+au*h,d,au*r-ax*h);
  const pts=new Float64Array(3*nv);
  for(let j=0;j<pts.length;j+=3){const x=v[j],y=v[j+1],z=v[j+2],u=C*z-S*y;
   pts[j]=au*x-ax*u;pts[j+1]=C*y+S*z-D;pts[j+2]=ax*x+au*u;
  }
  const tris=[];
  for(let j=0;j<body.length;j+=3){let a=body[j]*3,b=body[j+1]*3,c=body[j+2]*3;
   if(pts[a+2]<60||Math.abs(pts[a+1])>40)continue;
   const x=pts[a],y=pts[a+1],z=pts[a+2],u=pts[b]-x,g=pts[b+1]-y,k=pts[c]-x,h=pts[c+1]-y,det=u*h-k*g;
   if(Math.abs(det)>1e-10)tris.push([x,y,z,u,g,k,h,pts[b+2]-z,pts[c+2]-z,det]);
  }
  function outerAt(H,d){let top=-Infinity;
   for(const [x,y,z,u,g,k,h,a,b,det] of tris){const f=((H-x)*h-(d-y)*k)/det,m=((d-y)*u-(H-x)*g)/det;
    if(f>=-1e-6&&m>=-1e-6&&f+m<1.000001)top=Math.max(top,z+f*a+m*b);
   }
   if(!Number.isFinite(top))throw Error('接口超出壳面范围');return top;
  }
  return {point,outerAt};
 }
 // Unit, orthogonal frame. Loft from a flat seat to a buried curved cap.
 function pad(frame,h0,h1,d0,d1,bottom,cap,n,m){
  const V=[],F=[],step=n+1,N=step*(m+1);
  for(let k=0;k<2;k++)for(let i=0;i<=m;i++)for(let j=0;j<=n;j++){
   let h=h0+(h1-h0)*j/n,d=d0+(d1-d0)*i/m,r=k?cap(h,d):bottom;
   if(k&&!(r>bottom+.3))throw Error('安装面材料不足');
   V.push(...frame.point(h,d,r));
  }
  const wall=(a,b)=>F.push(a,b,b+N,a,b+N,a+N);
  for(let i=0;i<m;i++)for(let j=0;j<n;j++){
   let a=i*step+j,b=a+1,c=b+step,e=a+step;
   F.push(a,e,c,a,c,b,a+N,b+N,c+N,a+N,c+N,e+N);
   if(!i)wall(a,b);if(!j)wall(e,a);if(i===m-1)wall(c,e);if(j===n-1)wall(b,c);
  }
  const g={v:Float32Array.from(V),f:Uint32Array.from(F)};audit(g);return mesh(g.v,g.f);
 }
 const mods=[[],[]],neg=[[],[]],bores=[[],[]];
 const range=(k,a,b)=>k?[a,b]:[-b,-a];
 const box=(fr,h0,h1,lo,hi,r0,r1)=>pad(fr,h0,h1,lo,hi,r0,()=>r1,1,1);
 // Measure the strip over both halves together, so a single recess stays planar.
 function stock(fr,hw,depth){
  let lo=Infinity,hi=-Infinity;
  for(let j=-6;j<=6;j++)for(let i=-10;i<=10;i++){
   const r=fr.outerAt(hw*i/10,depth*j/6);lo=Math.min(lo,r);hi=Math.max(hi,r);
  }
  if(hi-lo>11)throw Error('安装位曲率过大，请更换侧宽或脸型');
  return lo;
 }
 function pocket(ax,au,width,height,depth){
  let fr=stripFrame(ax,au);const b=width/2;
  // Tilt the pocket in the seam plane to match the side wall. Retain the
  // same shell anchor and mating cross section for both halves.
  if(ax){
   const tilt=Math.atan((fr.outerAt(13,0)-fr.outerAt(-13,0))/26);
   const c=Math.cos(tilt),sn=Math.sin(tilt),h0=fr.outerAt(0,0)*sn;
   const tangent=stripFrame(ax*c-au*sn,au*c+ax*sn);
   fr={point:(h,d,r)=>tangent.point(h+h0,d,r),outerAt:(h,d)=>tangent.outerAt(h+h0,d)};
  }
  const top=stock(fr,b+2.8,depth+2.6)-3.35,baseR=top-height;
  if(baseR<82)throw Error('内侧槽位超出适配范围');
  for(let k=0;k<2;k++){
   mods[k].push(pad(fr,-b-2.8,b+2.8,...range(k,half+.11,depth+2.6),baseR-2.6,(h,d)=>fr.outerAt(h,d)-1.16,16,4));
   neg[k].push(box(fr,-b,b,...range(k,-.42,depth+half+.11),baseR,top));
  }
  meta.slots.push({width,height,depth,center:fr.point(0,0,(top+baseR)/2)});
 }
 stage('定位额心与双侧配合槽');
 pocket(0,1,57.3,9.2,4.6);
 for(const side of [-1,1]){
  const a=.422; pocket(side*Math.cos(a),Math.sin(a),30.4,10.4,3.4);
  const fr=stripFrame(side,0),r=stock(fr,19.2,19.4)-1.2;
  for(let k=0;k<2;k++){
   const sign=k?1:-1;
   mods[k].push(pad(fr,-19.2,19.2,...range(k,half+.09,19.4),r-3.2,(h,d)=>fr.outerAt(h,d)-.85,10,6));
   neg[k].push(box(fr,-16.4,16.4,...range(k,-.7,16.28),r,r+17));
   for(const i of [-1,1]){
    const d=sign*9.775+2.025+i*.105,u=-.365-sign*.125+i*10.497;
    const [x,y,z]=local(side*r,d,u);
    const a0=side*r-11,a1=side*r+18;
    bores[k].push(cut(circle(y,z,1.76,1.76,48),0,Math.min(a0,a1),Math.max(a0,a1)));
    meta.holes.push({side,part:k?'back':'front',center:[x,y,z]});
   }
  }
 }
 function install(part,k){
  const name=k?'后壳':'前脸',gen=part.genus();
  stage(name+' · 安装座与跨缝四孔');
  part=verify(add(part,keep(M.union(mods[k]))),name+'安装座');
  if(part.genus()!==gen)throw Error(name+'安装座连接异常');
  part=verify(sub(part,keep(M.union(neg[k]))),name+'配合槽及侧凹位');
  if(part.genus()!==gen)throw Error(name+'凹槽穿透或被封闭');
  part=verify(sub(part,keep(M.union(bores[k]))),name+'侧孔');
  if(part.genus()!==gen+4)throw Error(name+'未得到四个独立安装孔');
  return part;
 }
 // Staggered rows of independent radiused triangles. Through Y, away from seam and neck.
 function ventTools(){
  let tools=[];meta.portCenters=[];
  const px=span[0]/11.15;
  for(const [j,count] of [6,7,8,9,8,7,6,4,3].entries()){
   const z=high[2]-(210.37-22*j)*sz;
   for(let i=0;i<count;i++){
    const x=px*(i-(count-1)/2),ring=[];
    for(let k=0;k<3;k++)for(let l=0;l<=8;l++){
     const a=Math.PI/2+k*Math.PI*2/3,b=a+(l/4-1)*Math.PI/3;
     ring.push([x+5.65*Math.cos(a)+2.15*Math.cos(b),z+5.65*Math.sin(a)+2.15*Math.sin(b)]);
    }
    tools.push(cut(ring,1,61,208));meta.portCenters.push([x,z]);
   }
  }
  if(tools.length!==58)throw Error('通风孔排布异常');return tools;
 }
 return {meta,seam,install,ventTools};
}
