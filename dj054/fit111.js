// V11.1. Local to asheFixture. +T is back/up, U is tangent to the upper seam.
const panels=[];
if(a2){meta.type='Ashe A2';meta.mounts=[];meta.ventAxes=[]}
function prepare111(){
 // Section in Y,Z; maximum at the ear seam. Keep the chin point uncut.
 const H=high[2]-156.41,rz=sz,ry=sy;
 const knots=[[-164,-227],[-62,-187],[-44,-166],[-36,-156],[-32,-150],[-28,-143.1],[-21,-135],[-11,-125.5],[0,-116.5],[12,-108.1],[23,-102],[31,-98.6],[36,-95.1],[39,-91.5],[41,-86.8],[42.5,-81.5],[43.57,-79.5],[44.8,-82.7],[48,-88.7],[52,-92.6],[57.5,-95.7],[63,-96.15],[89,-96.44],[119,-96.73],[182,-96.8]].map(([y,z])=>[Y+(y-43.57)*ry,H+z*rz]);
 const L=knots.length,slopes=knots.slice(1).map(([y,z],i)=>(z-knots[i][1])/(y-knots[i][0]));
 const tangent=knots.map((_,i)=>!i?slopes[0]:i===L-1?slopes[i-1]:slopes[i]*slopes[i-1]<=0?0:2/(1/slopes[i]+1/slopes[i-1]));
 const profile=[];
 for(let i=0;i<L-1;i++){
  const [y,z]=knots[i],[b,c]=knots[i+1],dy=b-y,n=Math.ceil(dy/(i>18?6:i>=11?.68:1.95));
  for(let j=0;j<n;j++){
   const a=j/n,u=1-a;
   profile.push([y+a*dy,z+(c-z)*a*a*(3-2*a)+dy*a*u*(u*tangent[i]-a*tangent[i+1])]);
  }
 }
 profile.push(knots[L-1]);meta.neckProfile=profile;
 for(let i=nv*3;i<3*(nv+ne*2);i+=3){const y=pos[i+1];let j=0;while(j+2<profile.length&&profile[j+1][0]<y)j++;
  const [a,b]=profile[j],[c,d]=profile[j+1];if(pos[i+2]<b+(y-a)*(d-b)/(c-a)+.6)throw Error('耳垂与随形颈口过近，请调整脸型或切换 A1');
 }
 return cut([...profile,[knots[L-1][0],-246],[knots[0][0],-246]],0,-190,190);
}
function mount111(side){
 const fr=stripFrame(side,0),tilt=(d,u)=>.0996*d+.0568*u;
 const slope=(h,d)=>tilt(d,-side*h);
 const tilted={point:(h,d,r)=>fr.point(h,d,r+slope(h,d)),outerAt:(h,d)=>fr.outerAt(h,d)-slope(h,d)};
 // Anchor to the current temple, NOT to an absolute X or scaled fastener.
 let cap=Infinity;
 const sideRadius=20.87,lo=-34.16,hi=23.07;
 for(let i=0;i<=12;i++)for(let j=0;j<=20;j++)cap=Math.min(cap,tilted.outerAt(-sideRadius+i*2*sideRadius/12,lo+(hi-lo)*j/20));
 const target=deep111?8.24:4.26;
 const r=Math.min(tilted.outerAt(0,0)-target,cap-1.53);
 if(r<90||tilted.outerAt(0,0)-r>13)throw Error('耳上凹位净空不足，请调整侧宽或改用 A1');
 const basePad=pad(tilted,-sideRadius,sideRadius,lo,hi,r-3.27,(h,d)=>tilted.outerAt(h,d)-1.08,10,15);
 // Profile begins at the planar floor, rolling into the wall. One continuous
 // land is split by the same seam as the shell. Inner fillet radius 0.85 mm.
 const V=[],F=[],rows=[];
 for(let j=0;j<=5;j++){let a=j*Math.PI/10;rows.push([.85*(1-Math.cos(a)),.85*Math.sin(a)])}
 rows.push([18,.85]);
 const N=32;
 for(const [zr,dr] of rows){
  const rad=1.16+dr;
  for(let k=0;k<4;k++)for(let j=0;j<8;j++){
   const a=Math.PI/2*(k+j/7);
   const h=(k===0||k===3?1:-1)*(16.45-1.16)+.35*side+rad*Math.cos(a);
   const d=(k<2?18.92-1.16:-30.04+1.16)+rad*Math.sin(a);
   V.push(...tilted.point(h,d,r+zr));
  }
 }
 for(let k=1;k<rows.length;k++)for(let i=0;i<N;i++){
  const a=(k-1)*N+i,b=(k-1)*N+(i+1)%N;F.push(a,b,b+N,a,b+N,a+N);
 }
 const end=(rows.length-1)*N;
 for(let i=1;i<N-1;i++)F.push(0,i+1,i,end,end+i,end+i+1);
 const g={v:Float32Array.from(V),f:Uint32Array.from(F)};audit(g);panels.push([basePad,mesh(g.v,g.f)]);
 meta.mounts.push({side,r,mode:deep111?'reference':'shallow',centerDepth:tilted.outerAt(0,0)-r,offsetSlope:[.0996,.0568],limitsT:[-30.04,18.92],spanU:32.9,rootRadius:.85,backingX:3.27});
 for(let k=0;k<2;k++)for(const i of [-1,1]){
  const sign=k?1:-1,d=sign*9.775+2.025+i*.105,u=-.365-sign*.125+i*10.497;
  const [x,y,z]=local(side*(r+tilt(d,u)),d,u);
  bores[k].push(cut(circle(y,z,1.76,1.76,48),0,x-17,x+17));
  meta.holes.push({side,part:k?'back':'front',center:[x,y,z]});
 }
}
function lands111(shell){
 const genus=shell.genus();
 for(const [boss,tool] of panels){
  shell=verify(add(shell,boss),'跨缝安装底座');
  if(shell.genus()!==genus)throw Error('安装座连接异常');
  shell=verify(sub(shell,tool),'弧角安装凹位');
  if(shell.genus()!==genus)throw Error('安装座凹位意外穿透');
 }
 return shell;
}
// Layout landmarks in a normalized reference frame: abs X, Y, Z, roll in degrees.
// Six centerline and 26 paired centers. No baked mesh or STL records.
function vents111(){
 const layout=[
 [92.24,44.56,99.84,-8.43],[76.41,-8.99,118.35,-59.71],[81.79,100.01,-52.89,58.67],[82.93,80.83,103.94,-26.73],
 [69.11,32.6,126.95,2.61],[70.33,68.93,121.73,-18.42],[98.3,73.95,74.02,-31.33],[22.83,142.46,-50.92,-58.43],
 [57.55,126.69,-52.59,-59.59],[77.56,124.79,-14.67,-56.75],[78.5,112.79,85.72,-45.8],[0,38.75,150.2,0],
 [54.35,134.06,88.92,-51.75],[47.43,145.56,-16.13,-58.63],[42.9,-20.03,138.21,-53.32],[97.87,90.69,-11.79,56.3],
 [95.76,97.95,48.34,-40.94],[75.02,130.62,53.07,-55.43],[0,159.54,-3.66,-60],[37.79,153.43,52.99,-57.1],
 [93.87,106.96,17.77,-56.29],[72.49,135.35,18.73,-58.71],[55.37,10.06,135.97,30.61],[49.18,112.79,116.06,-40.21],
 [41.21,44.24,142.27,-15.19],[41.36,83.62,134.24,-19.83],[38.54,154.95,18.55,-58.43],[25.59,12.33,147.57,-2.4],
 [0,160.79,35.75,-60],[0,86.96,140.93,0],[0,117.94,124.33,60],[0,145.83,91.28,-60]];
 const tools=[],P=THREE.Vector3;meta.portCenters=[];
 const origin=new P(0,high[1]-139.1*sy,high[2]-134.4*sz);
 const hit=new P(),A=new P(),B=new P(),E=new P();
 for(const [x,y,z,angle] of layout){
  const dir=new P(x?x*1.085:.00031,(y-29)*1.058*sy,(z-22)*1.045*sz).normalize();
  const ray=new THREE.Ray(origin,dir);let far=0,at=0;
  for(let i=0;i<body.length;i+=3){
   const j=body[i]*3;
   if(v[j]<-8||v[j+2]<-75||v[j+1]<-48)continue;
   if(!ray.intersectTriangle(A.fromArray(v,j),B.fromArray(v,3*body[i+1]),E.fromArray(v,3*body[i+2]),false,hit))continue;
   const dist=hit.distanceTo(origin);if(dist>far){at=i;far=dist}
  }
  if(far<80||far>185)throw Error('通风孔定位失败 '+[x,y,z,far].join('/'));
  const center=origin.clone().addScaledVector(dir,far),N=new P();if(!x)center.x=0;
  for(let j=0;j<3;j++)N.add(A.fromArray(nrm,3*body[at+j]));
  if(!x)N.x=0;N.normalize();if(N.dot(dir)<.64)throw Error('通风切面过斜');
  const axis=new P(x/(108*108),(y-29)/(133*133),(z-22)/(143*143)).normalize();
  const u=new P().crossVectors(axis,Math.abs(axis.z)>.8?new P(0,1,0):new P(0,0,1)).normalize();
  u.addScaledVector(N,-u.dot(N)).normalize();const h=new P().crossVectors(N,u);
  for(const sign of x?[1,-1]:[1]){
   const ring=[],V=[],F=[];
   for(let j=0;j<3;j++)for(let k=0;k<=9;k++){
    const a=(90+angle+j*120)*Math.PI/180,b=a+Math.PI*(k/9*2-1)/3;
    ring.push([6.36*Math.cos(a)+3.2*Math.cos(b),6.36*Math.sin(a)+3.2*Math.sin(b)]);
   }
   for(const d of [-13,9])for(const [q,r] of ring){
    const p=center.clone().addScaledVector(N,d).addScaledVector(u,q).addScaledVector(h,r);
    V.push(sign*p.x,p.y,p.z);
   }
   const n=ring.length;
   for(let i=0;i<n;i++){const j=(i+1)%n;F.push(i,j,j+n,i,j+n,i+n)}
   for(let i=1;i<n-1;i++)F.push(0,i+1,i,n,n+i,n+i+1);
   if(sign<0)F.reverse();
   const g={v:Float32Array.from(V),f:Uint32Array.from(F)};audit(g);
   tools.push(mesh(g.v,g.f));meta.portCenters.push([sign*center.x,center.y,center.z]);meta.ventAxes.push([sign*N.x,N.y,N.z]);
  }
 }
 if(tools.length!==58)throw Error('通风孔数异常');return tools;
}
