// Display only. P4 controls, master coordinates and fabrication worker stay intact.
// Replace a rectangular block of the rest surface using its ACTUAL perimeter.
// No canvas strokes, projected mouth texture, colour strip, or coplanar plate.
const lipSkin5=(()=>{
 const rows=[27471,27470,27469,27468,27467,27466,27465,27464,27463,27462,27461,27460,27459,27458,27457,27554,27556,27558,27560,27562,27564,27566,27568,27570,27572];
 const W=20,H=rows.length-1,id=(j,k)=>rows[k]+384*j,mask=new Uint8Array(nv);
 for(let j=-W;j<=W;j++)for(let k=0;k<=H;k++)mask[id(j,k)]=1;
 function trim(ob){
  const f=ob.geometry.index.array,a=[];
  for(let i=0;i<f.length;i+=3)if(!mask[f[i]]||!mask[f[i+1]]||!mask[f[i+2]])a.push(f[i],f[i+1],f[i+2]);
  if(f.length-a.length!==W*2*H*6)throw Error('当前母模的口周拓扑不同');
  ob.geometry.setIndex(new T.BufferAttribute(new Uint16Array(a),1));
 }
 trim(head);let splitReady=false;
 const material=new T.MeshStandardMaterial({color:ivory,roughness:.73,side:T.DoubleSide,vertexColors:true});
 material.onBeforeCompile=head.material.onBeforeCompile;
 const geo=new T.BufferGeometry(),skin=new T.Mesh(geo,material);skin.name='Mouth • adaptive skin';skin.frustumCulled=false;scene.add(skin);
 const U=6,V=9,C=2*W*U+1,R=H*V+1,N=C*R,capacity=N+12*2048;
 const positions=new Float32Array(capacity*3),normals=new Float32Array(capacity*3),colors=new Float32Array(capacity*3),indices=new Uint32Array((N*2+24*2048)*3);
 const dynamic=(a,n)=>new T.BufferAttribute(a,n).setUsage(T.DynamicDrawUsage);
 geo.setAttribute('position',dynamic(positions,3));geo.setAttribute('normal',dynamic(normals,3));geo.setAttribute('color',dynamic(colors,3));geo.setIndex(dynamic(indices,1));
 const points=new Float32Array(3*N),temp=new Float32Array(3*C*(H+1)),dist=new Float32Array(N);
 // Catmull-Rom in the interior. Endpoints coincide with P4 vertices. The
 // unused in-between edge samples are omitted from the final surface.
 function spline(n,count){
  const knots=[];
  for(let j=0;j<=count*n;j++){
   const i=Math.min(count-1,Math.floor(j/n)),f=j/n-i,u=1-f;
   knots.push([Math.max(0,i-1),i,i+1,Math.min(count,i+2),-.5*f*u*u,u*(1+f-1.5*f*f),f*(1+u-1.5*u*u),-.5*u*f*f]);
  }return knots
 }
 const ku=spline(U,W*2),kv=spline(V,H);
 function prepare(){
  for(let j=0;j<=H;j++)for(let i=0;i<C;i++){
   const [p,q,r,s,a,b,c,d]=ku[i],ip=id(p-W,j)*3,iq=id(q-W,j)*3,ir=id(r-W,j)*3,is=id(s-W,j)*3;
   const o=(j*C+i)*3;
   for(let l=0;l<3;l++)temp[o+l]=pos[ip+l]*a+pos[iq+l]*b+pos[ir+l]*c+pos[is+l]*d;
  }
  for(let j=0;j<R;j++){
   const [p,q,r,s,a,b,c,d]=kv[j],n=C*3;
   for(let k=0;k<n;k++)points[j*n+k]=temp[p*n+k]*a+temp[q*n+k]*b+temp[r*n+k]*c+temp[s*n+k]*d;
  }
 }
 // Same indexed boundary as the original head. Connect the nearest interior
 // row to coarse boundary vertices with fans. No T-junctions.
 const tri=[];
 function stitch(a,b,n,k,sgn){for(let i=0;i<k;i++){
  const j=i*n,mid=j+Math.floor(n/2);
  const add=(x,y,z)=>sgn?tri.push(x,z,y):tri.push(x,y,z);
  for(let l=Math.max(1,j);l<Math.min(j+n,n*k-1);l++)add(a(l<mid?j:j+n),b(l),b(l+1));
  add(a(j),b(mid),a(j+n));
 }}
 stitch(i=>i,i=>C+i,U,2*W,false);stitch(i=>(R-1)*C+i,i=>(R-2)*C+i,U,2*W,true);
 stitch(i=>i*C,i=>i*C+1,V,H,true);stitch(i=>i*C+C-1,i=>i*C+C-2,V,H,false);
 for(let j=1;j<R-2;j++)for(let i=1;i<C-2;i++){const a=j*C+i;tri.push(a,a+C,a+C+1,a,a+C+1,a+1)}
 const topology=new Uint32Array(tri);
 let shapeKey='',expressionKey='',used=0,at=0;
 const bell=x=>Math.exp(-x*x),smooth=(x,a,b)=>form4Ease((x-a)/(b-a));
 function point(k,x,y,t,light){
  const o=3*k;positions[o]=x;positions[o+1]=y;positions[o+2]=-t;
  colors[o]=colors[o+1]=colors[o+2]=light;
 }
 function sculpt(m){
  const roll=m.op?lipRoll(m)[0][0]:0,A=m.a+roll,B=m.h+roll;
  const h=m.thickness*.01,volume=1+.45*h,rs=1+.24*h;
  const gain=clamp(m.a/14,.58,1);
  positions.set(points);colors.fill(1,0,3*N);
  for(let j=0,k=0;j<R;j++)for(let i=0;i<C;i++,k++){
   const x=points[k*3],y=points[k*3+1],t=-points[k*3+2],a=Math.abs(x);
   if(a>A+9||Math.abs(t-m.cy)>B+20){dist[k]=100;continue}
   const u=x/A,f=Math.abs(u),u2=u*u;
   if(m.op){
    // The original sculpt already contains any user-selected lip fullness.
    // Do not add a raised annulus or a second crevice on the face.
    const mid=m.cy-m.bend*(x/m.a)**2+m.flow(x);
    const half=B-.6*m.r*m.h*Math.min(u2,1)*(1-roll/2.1);
    dist[k]=Math.hypot(u,(t-mid)/half)-1;
   }else{
    const r=t-m.line(x),edge=smooth(Math.min(i,C-1-i),0,2*U)*smooth(Math.min(j,R-1-j),0,2*V);
    const cap=1-smooth(f,.60,1.03),end=bell((a-A*.92)/(1.5*gain));
    // A rolled upper plane falls away into the lower plane. The measured
    // reference has a shallow centre bow, not two symmetric lumps.
    const w=gain*rs,fold=1-smooth(f,.45,1.10),q=r/(.65*w);
    const turn=.89*volume*gain*fold*Math.tanh(q)*bell(r/(4.35*w));
    const low=.29*volume*gain*cap*bell((r-2.7*w)/(1.38*w));
    const dip=.19*volume*gain*fold*bell((r-.28*w)/(.74*w));
    const pocket=.22*end*bell(r/(1.92*rs));
    const delta=turn+dip+pocket-low;
    const ao=.21*fold*bell(q*.79)+.04*end*bell(r/1.85);
    point(k,x,y+edge*delta,t,1-edge*ao);
   }
  }
 }
 function closed(){indices.set(topology);at=topology.length;used=N}
 function open(m,F){
  at=0;used=N;
  const cuts=new Map(),segments=[];
  function put(a,b,c){indices[at++]=a;indices[at++]=b;indices[at++]=c}
  function cross(a,b){
   const key=Math.min(a,b)*N+Math.max(a,b);if(cuts.has(key))return cuts.get(key);
   const d=clamp(dist[a]/(dist[a]-dist[b]),.0005,.9995),k=used++,u=a*3,v=b*3;
   const q=l=>positions[u+l]+(positions[v+l]-positions[u+l])*d;
   point(k,q(0),q(1),-q(2),1);cuts.set(key,k);return k;
  }
  for(let i=0;i<topology.length;i+=3){
   const a=topology[i],b=topology[i+1],c=topology[i+2];
   const x=dist[a]>=0,y=dist[b]>=0,z=dist[c]>=0;
   if(x&&y&&z){put(a,b,c);continue}
   if(!x&&!y&&!z)continue;
   const t=[a,b,c],row=[];
   for(let j=0;j<3;j++){
    const v=t[j],w=t[(j+1)%3];if(dist[v]>=0)row.push(v);
    if((dist[v]>=0)!==(dist[w]>=0))row.push(cross(v,w));
   }
   for(let j=2;j<row.length;j++)put(row[0],row[j-1],row[j]);
   for(let j=0;j<row.length;j++){
    const a=row[j],b=row[(j+1)%row.length];if(a>=N&&b>=N)segments.push([a,b]);
   }
  }
  // Extrude the actual mouth rim into the oral cavity. Positions of all
  // columns at the fold are shared with the front, not a transparent mask.
  const last=used,roll=lipRoll(m)[0][0],A=m.a+roll;
  let shift=0;
  const levels=lipRoll(m).map(([r,d])=>[1-r/roll,d,1-.56*Math.sqrt(d/roll)]).slice(1);
  for(const [side,depth,light] of [...levels,[1,1.35,.34],[1,2.9,.24],[1,4.2,.22]]){
   for(let k=N;k<last;k++){
    const o=3*k,x=positions[o],y=positions[o+1],v=-positions[o+2],u=x/A;
    const bend=m.cy-m.bend*(x/m.a)**2+m.flow(x),r=roll*(1-side);
    const h=m.h+roll-.6*m.r*m.h*u*u*(1-roll/2.1);
    const X=u*(m.a+r),Z=m.cy-m.bend*(X/m.a)**2+m.flow(X)+(v-bend)*(m.h+r-.6*m.r*m.h*u*u*(1-r/2.1))/h;
    const blend=smooth(depth,0,2.9),d=y+depth+blend*(F(X,Z)-y);
    point(used++,X,d,Z,light);
   }
   const n=last-N;
   for(const [a,b] of segments){const l=a+shift,r=b+shift;put(r,l,l+n);put(r,l+n,r+n)}
   shift+=n;
  }
  if(used>capacity||at>indices.length)throw Error('唇缘超出预览网格容量');
 }
 function finish(normal){
  normals.fill(0,0,used*3);
  for(let k=0;k<at;k+=3){
   const a=3*indices[k],b=3*indices[k+1],c=3*indices[k+2],p=positions,n=normals;
   const u=p[b]-p[a],v=p[b+1]-p[a+1],w=p[b+2]-p[a+2],r=p[c]-p[a],s=p[c+1]-p[a+1],t=p[c+2]-p[a+2];
   const x=v*t-w*s,y=w*r-u*t,z=u*s-v*r;
   n[a]+=x;n[a+1]+=y;n[a+2]+=z;n[b]+=x;n[b+1]+=y;n[b+2]+=z;n[c]+=x;n[c+1]+=y;n[c+2]+=z;
  }
  for(let j=0;j<used;j++){
   const v=3*j,i=j%C,k=Math.floor(j/C);
   if(j<N&&(i<2*U||k<2*V||C-1-i<2*U||R-1-k<2*V)){
    const fade=form4Ease(Math.min(i/U,k/V,(C-1-i)/U,(R-1-k)/V)/2);
    const x=Math.min(2*W-1,Math.floor(i/U)),z=Math.min(H-1,Math.floor(k/V)),u=i/U-x,w=k/V-z;
    const a=3*id(x-W,z),b=3*id(x+1-W,z),c=3*id(x-W,z+1),d=3*id(x+1-W,z+1);
    const s=fade/(Math.hypot(normals[v],normals[v+1],normals[v+2])||1);
    for(let l=0;l<3;l++)normals[v+l]=normals[v+l]*s+(1-fade)*((1-u)*((1-w)*normal[a+l]+w*normal[c+l])+u*((1-w)*normal[b+l]+w*normal[d+l]));
   }
   const x=normals[v],y=normals[v+1],z=normals[v+2],f=1/(Math.sqrt(x*x+y*y+z*z)||1);
   normals[v]*=f;normals[v+1]*=f;normals[v+2]*=f;
  }
  for(const attr of Object.values(geo.attributes))attr.needsUpdate=true;
  geo.index.needsUpdate=true;geo.setDrawRange(0,at);geo.boundingSphere=null;
 }
 function refresh(s,gap){
  skin.visible=!sampleView;skin.position.y=-gap/2;
  if(!skin.visible)return;
  if(split&&!splitReady){trim(face);splitReady=true}
  const key=signature4(s),sig=key+';'+s.mouth.slice(0,5).join('/')+';'+s.lip4.join('/')+';'+split;
  if(expressionKey===sig)return;
  if(shapeKey!==key){prepare();shapeKey=key}
  const m=spec(s);sculpt(m);if(m.op)open(m,field(s));else closed();
  finish((split?face:head).geometry.attributes.normal.array);expressionKey=sig;
 }
 return {refresh,skin,geo,points,get used(){return used},rows,W,H,id,N,U,V,C,R};
})();
