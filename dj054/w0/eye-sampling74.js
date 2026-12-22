// A straight bore grazing a subdivision point can leave a microscopic
// triangle between two intersections and that point. Redistribute only
// newly inserted outer samples along an existing mesh edge before CSG.
// The master, 160-point cutter, rolled lids and audit thresholds stay fixed.
function separateBore74(v,f,start,loop){
 const near=.0002,clear=.003,bins=new Map(),hits=new Map();
 for(let j=0;j<loop.length;j++){
  const [x,t]=loop[j],[u,w]=loop[(j+1)%loop.length],dx=u-x,dt=w-t;
  const len=Math.hypot(dx,dt);
  if(!len)continue;
  for(let k=Math.floor(Math.min(t,w)-near);k<=Math.floor(Math.max(t,w)+near);k++){
   if(!bins.has(k))bins.set(k,[]);
   bins.get(k).push({x,t,dx:dx/len,dt:dt/len,len});
  }
 }
 for(let i=start;i<v.length/3;i++){
  if(v[i*3+1]>=-40)continue;
  const x=Math.abs(v[3*i]),t=-v[3*i+2],row=bins.get(Math.floor(t));
  if(!row)continue;
  for(const s of row){
   const a=x-s.x,b=t-s.t,d=b*s.dx-a*s.dt;
   if(Math.abs(d)>=near)continue;
   const along=a*s.dx+b*s.dt;
   if(along<.01||along>s.len-.01)continue;
   hits.set(i,{x,t,s,d,score:0});
   break;
  }
 }
 if(!hits.size)return 0;
 // Favour a transverse edge going farther into the same half-plane.
 // Stay below 5% of the edge and 0.006 mm in 3D. Skip adjacent hits.
 for(let j=0;j<f.length;j+=3)for(let h=0;h<3;h++){
  const i=f[j+h],p=hits.get(i);
  if(!p)continue;
  const b=f[j+(h+1)%3];
  if(hits.has(b)){p.skip=true;hits.get(b).skip=true;continue}
  const dx=Math.abs(v[3*b])-p.x,dt=-v[3*b+2]-p.t,dy=v[3*b+1]-v[3*i+1];
  const across=(dt*p.s.dx-dx*p.s.dt)*(p.d<0?-1:1);
  if(across<clear*20)continue;
  const score=across/Math.hypot(dx,dy,dt);
  if(score>=.5&&score>p.score){p.score=score;p.b=b;p.k=clear/across}
 }
 let moved=0;
 for(const [i,p] of hits)if(!p.skip&&p.score){
  for(let a=0;a<3;a++)v[3*i+a]+=p.k*(v[3*p.b+a]-v[3*i+a]);
  moved++;
 }
 return moved;
}
