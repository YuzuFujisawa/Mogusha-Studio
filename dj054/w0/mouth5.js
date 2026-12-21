// Editor-only geometry and shading. The closed surface sampler also feeds
// the print worker, which builds its own indexed shell against the master.
const lipSkin5=(()=>{
 const grid=mouthGrid6(),{rows,W,H,id,U,V,C,R,N,points,prepare}=grid;
 const mask=new Uint8Array(nv);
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
 const capacity=N+12*2048;
 const positions=new Float32Array(capacity*3),normals=new Float32Array(capacity*3),colors=new Float32Array(capacity*3),indices=new Uint32Array((N*2+24*2048)*3);
 const dynamic=(a,n)=>new T.BufferAttribute(a,n).setUsage(T.DynamicDrawUsage);
 geo.setAttribute('position',dynamic(positions,3));geo.setAttribute('normal',dynamic(normals,3));geo.setAttribute('color',dynamic(colors,3));geo.setIndex(dynamic(indices,1));
 const dist=new Float32Array(N),topology=lipTriangles6(W,H,U,V);
 let shapeKey='',expressionKey='',used=0,at=0;
 const smooth=(x,a,b)=>form4Ease((x-a)/(b-a));
 function point(k,x,y,t,light){
  const o=3*k;positions[o]=x;positions[o+1]=y;positions[o+2]=-t;
  colors[o]=colors[o+1]=colors[o+2]=light;
 }
 function sculpt(m){
  colors.fill(1,0,3*N);
  if(!m.op)return closedLips6(grid,m,positions,colors);
  const roll=lipRoll(m)[0][0]+margin,A=m.a+roll,B=m.h+roll;
  positions.set(points);
  for(let k=0;k<N;k++){
   const x=points[k*3],t=-points[k*3+2],u=x/A;
   dist[k]=Math.abs(x)>A+9||Math.abs(t-m.cy)>B+20?100:
    Math.hypot(u,(t-midAt(m,x))/heightAt(m,roll,Math.min(1,Math.abs(u))))-1;
  }
 }
 // A uniform angular grid avoids carrying short, irregular cut edges into
 // the turned lip. The first row follows lipRoll; the last is the dish centre.
 const steps=320,sector=Math.PI*2/steps;
 const circle=Array.from({length:steps},(_,j)=>[-Math.cos(j*sector),-Math.sin(j*sector)]);
 const midAt=(m,x)=>m.cy-m.bend*(x/m.a)**2+m.flow(x);
 const heightAt=(m,r,u)=>m.h+r-.6*m.r*m.h*u*u*(1-r/2.1);
 const margin=.42; // strip of undecorated facial surface outside the roll
 let well=null;
 function closed(){indices.set(topology);at=topology.length;used=N;well=null}
 function open(m,F,style){
  at=0;used=N;
  const cuts=new Map(),next=new Map();
  const roll=lipRoll(m),outside=roll[0][0]+margin,width=m.a+outside;
  // Keep the clip path clear of grid vertices. Move only the display
  // sample, by a few microns. Clamping each intersection independently
  // can reverse the tiny edge between two cuts at the same vertex.
  for(let i=0;i<N;i++)if(Math.abs(dist[i])<.00025){
   const x=positions[i*3],t=-positions[i*3+2],u=x/width;
   const scale=1.00025/(1+dist[i]),nx=x*scale;
   const nt=midAt(m,nx)+(t-midAt(m,x))*scale*heightAt(m,outside,u*scale)/heightAt(m,outside,u);
   point(i,nx,positions[i*3+1]+F(nx,nt)-F(x,t),nt,1);
   dist[i]=.00025;
  }
  function put(a,b,c){indices[at++]=a;indices[at++]=b;indices[at++]=c}
  function cross(a,b){
   const key=Math.min(a,b)*N+Math.max(a,b);if(cuts.has(key))return cuts.get(key);
   const k=used++,u=3*a,v=3*b;
   // A linear interpolation of a distance field can double back near
   // the tips of a wide, very shallow smile. Solve on the original edge.
   let lo=0,hi=1;
   for(let j=0;j<19;j++){
    const d=(lo+hi)*.5,x=positions[u]+(positions[v]-positions[u])*d;
    const t=-positions[u+2]-(positions[v+2]-positions[u+2])*d;
    const p=x/width,q=(t-midAt(m,x))/heightAt(m,outside,p);
    if((p*p+q*q>=1)===(dist[a]>=0))lo=d;else hi=d;
   }
   const d=(lo+hi)*.5;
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
    const a=row[j],b=row[(j+1)%row.length];if(a>=N&&b>=N)next.set(a,b);
   }
  }
  // Preserve the order of the clipped triangles, even across the angle wrap.
  // A shared vertex on both sides of every edge keeps the surface watertight.
  const start=used;
  function phase(i){
   const x=positions[3*i],u=x/width;
   const v=(-positions[3*i+2]-midAt(m,x))/heightAt(m,outside,u);
   return Math.atan2(-v,-u)/sector;
  }
  const residual=i=>positions[3*i+1]-F(positions[3*i],-positions[3*i+2]);
  const bias=new Float32Array(steps);
  const index=j=>(j+steps)%steps;
  let i=N,from=phase(i),j=Math.round(from);
  const end=j+steps;
  for(let k=0;k<next.size;k++){
   const b=next.get(i),angle=phase(b);
   const to=angle+steps*Math.round((from-angle)/steps);
   const stop=Math.max(j,Math.round(to)),mid=Math.round((j+stop)*.5);
   const d0=residual(i),d1=residual(b);
   // Bridge each clipped edge once, advancing on the uniform ring only
   // when a sector changes. Carry the face's height residual onto the lip.
   put(b,i,start+index(mid));
   for(;j<stop;j++){
    bias[index(j)]=d0+(d1-d0)*clamp((j-from)/(to-from),0,1);
    put(j<mid?i:b,start+index(j),start+index(j+1));
   }
   i=b;from=to;
  }
  if(i!==N||j!==end||next.size!==start-N)throw Error('口周边界未闭合');
  function connect(row){
   if(row===start)return;
   for(let j=0;j<steps;j++){
    const a=row+j,b=row+(j+1)%steps;
    put(b-steps,a-steps,a);put(b-steps,a,b);
   }
  }
  // Offsets and depth are relative to the same deformed face as the cutter.
  function band(r,d,light){
   const row=used,fade=1-smooth(d,0,2.9);
   for(let j=0;j<steps;j++){
    const [u,v]=circle[j],x=(m.a+r)*u,t=midAt(m,x)+v*heightAt(m,r,u);
    point(used++,x,F(x,t)+fade*bias[j]+d,t,light);
   }
   connect(row);
  }
  for(const [r,d] of roll)band(r,d,1-.53*Math.sqrt(d/roll[0][0]));
  band(0,1.35,.35);band(0,2.35,.26);band(0,2.95,.21);
  const throat=used-steps;
  // Only the visible return is modelled here. Keep clear of the crown and
  // bridge to the upper wall, without drawing the hidden mating faces.
  for(let i=1;i<=10;i++){
   const u=i/10;
   band(2.1*smooth53(u),2.95+2.55*u-.22*Math.sin(Math.PI*u),.21-.05*smooth53(u*1.5));
  }
  const flange=used-steps;
  // Front of the insert, with the same warped disc, relief and depth as
  // adhesiveSet. Reuse the flange row, instead of intersecting two meshes.
  const rings=36;
  for(let n=rings-1;n>=0;n--){
   const radius=n/rings,row=used,z=5.5+(m.depth-5.5)*dome53(radius);
   const gain=smooth53((1-radius)/.26),light=.16+.105*gain;
   for(let j=0;j<(n?steps:1);j++){
    const [u,v]=circle[j],x=(m.a+2.1)*u*radius,t=midAt(m,x)+(m.h+2.1)*v*radius;
    const d=Math.max(5.5,z-gain*relief(m,x,t,style));
    point(used++,x,F(x,t)+d,t,light);
   }
   if(n)connect(row);
   else for(let j=0;j<steps;j++)put(row-steps+(j+1)%steps,row-steps+j,row);
  }
  well={start,steps,throat,flange,center:used-1};
  if(used>capacity||at>indices.length)throw Error('唇缘超出预览网格容量');
 }
 // The return curves away from the throat before joining the dish.
 // Blend normals along the depth of each section. Do not blur across the
 // mouth, the outer roll or the tongue, even on very shallow openings.
 function softenReturn(){
  const first=well.throat-steps,last=well.flange+3*steps;
  const scratch=new Float32Array((last-first)*3);
  const stride=steps*3;
  for(let pass=0;pass<10;pass++){
   for(let k=3*first;k<3*last;k++){
    scratch[k-3*first]=.25*(normals[k-stride]+2*normals[k]+normals[k+stride]);
   }
   normals.set(scratch,3*first);
  }
  for(let i=3*first;i<3*last;i+=3){
   const scale=1/(Math.hypot(normals[i],normals[i+1],normals[i+2])||1);
   normals[i]*=scale;normals[i+1]*=scale;normals[i+2]*=scale;
  }
 }
 function finish(normal){
  normals.fill(0,0,used*3);
  for(let k=0;k<at;k+=3){
   const a=3*indices[k],b=3*indices[k+1],c=3*indices[k+2],p=positions,n=normals;
   const u=p[b]-p[a],v=p[b+1]-p[a+1],w=p[b+2]-p[a+2],r=p[c]-p[a],s=p[c+1]-p[a+1],t=p[c+2]-p[a+2];
   let x=v*t-w*s,y=w*r-u*t,z=u*s-v*r;
   // Balance the two normals where narrow return bands meet broad dish
   // triangles. Area weighting there can turn the highlight inside out.
   if(well&&indices[k]>=well.start&&indices[k+1]>=well.start&&indices[k+2]>=well.start){
    const scale=1/(Math.sqrt(x*x+y*y+z*z)||1);
    x*=scale;y*=scale;z*=scale;
   }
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
  if(well)softenReturn();
  for(const attr of Object.values(geo.attributes))attr.needsUpdate=true;
  geo.index.needsUpdate=true;geo.setDrawRange(0,at);geo.boundingSphere=null;
 }
 function refresh(s,gap){
  skin.visible=!sampleView;skin.position.y=-gap/2;
  if(!skin.visible)return;
  if(split&&!splitReady){trim(face);splitReady=true}
  const key=signature4(s),tongue=s.oral?s.dent.slice(4):'plain';
  const sig=[key,s.mouth.slice(0,6),tongue,s.lip4,split].join(';');
  if(expressionKey===sig)return;
  if(shapeKey!==key){prepare(pos);shapeKey=key}
  const m=spec(s);sculpt(m);if(m.op)open(m,field(s),s.oral);else closed();
  finish((split?face:head).geometry.attributes.normal.array);expressionKey=sig;
 }
 return {refresh,skin,geo,points,get used(){return used},get well(){return well},rows,W,H,id,N,U,V,C,R};
})();

// Smooth the continuous arch in the editor only. Preserve every original
// triangle and the cached fabrication coordinates. Separate cap normals
// keep the two flat ends from pulling the crown highlights sideways.
function flatTeeth5(s,m){
 const {v,f}=previewArch(s),F=field(s),caps=new Map(),tri=f.slice();
 for(let i=0;i<tri.length;i+=3){
  const x=v[3*f[i]];
  if(x!==v[3*f[i+1]]||x!==v[3*f[i+2]])continue;
  for(let j=i;j<i+3;j++){
   const k=f[j];
   if(!caps.has(k))caps.set(k,v.length/3+caps.size);
   tri[j]=caps.get(k);
  }
 }
 const p=new Float32Array(v.length+3*caps.size);
 p.set(v);
 for(const [src,dest] of caps)p.set(v.subarray(src*3,src*3+3),dest*3);
 const colors=new Float32Array(p.length);
 for(let i=0;i<p.length;i+=3){
  const x=p[i],t=-p[i+2],depth=p[i+1]-F(x,t);
  // Shade the embedded root, retaining a clear continuous free edge.
  const root=smooth53((m.line(x)-m.span(x)-t+.4)/1.28);
  const light=1-.78*root*smooth53((depth-4.15)/1.4);
  colors[i]=colors[i+1]=colors[i+2]=light;
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.BufferAttribute(p,3));
 geo.setAttribute('color',new T.BufferAttribute(colors,3));
 geo.setIndex(new T.BufferAttribute(tri,1));
 geo.computeVertexNormals();
 const mat=new T.MeshStandardMaterial({color:0xffe5cd,side:T.DoubleSide,roughness:.74,vertexColors:true});
 oralGroup.add(new T.Mesh(geo,mat));
}
