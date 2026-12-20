// A2 rear only. Work on the final float32 mesh, before the standard preflight.
function bevelRear111(K,g,meta){
 const {v,f}=g,profile=meta.neckProfile;
 const fail=why=>{throw Error('后颈修边：'+why+'，请关闭修边后重试')};
 const pt=(a,i)=>[a[3*i],a[3*i+1],a[3*i+2]];
 const sub=(a,b)=>a.map((x,i)=>x-b[i]);
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
 const norm=a=>Math.sqrt(dot(a,a));
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 function rim(y){
  let i=0,j=profile.length-1;
  while(j-i>1){const k=(i+j)>>1;if(profile[k][0]<y)i=k;else j=k}
  const [l,a]=profile[i],[r,b]=profile[j];return a+(b-a)*(y-l)/(r-l);
 }
 const edge=new Set(),on=new Uint8Array(v.length/3);
 for(let i=0;i<on.length;i++)on[i]=Math.abs(v[3*i+2]-rim(v[3*i+1]))<.0001;
 for(let i=0;i<f.length;i+=3){
  const a=f[i],b=f[i+1],c=f[i+2];if(on[a]+on[b]+on[c]!==2)continue;
  const p=pt(v,a),n=cross(sub(pt(v,b),p),sub(pt(v,c),p));
  if(n[2]>.3*norm(n))for(const k of [a,b,c])if(on[k])edge.add(k);
 }
 const ring=[...edge].map(i=>pt(v,i)).map(p=>({p,t:Math.atan2(p[0],p[1]-20)})).sort((a,b)=>a.t-b.t);
 const V=[],F=[];let j=0;
 for(let deg=-72;deg<=72;deg++){
  const theta=deg*Math.PI/180,s=Math.sin(theta),c=Math.cos(theta);
  while(j<ring.length&&ring[j].t<theta)j++;
  if(!j||j===ring.length||ring[j].t-ring[j-1].t>.09)fail('内缘不连续');
  const a=ring[j-1].p,d=sub(ring[j].p,a),h=[c,-s,0];
  const k=dot(sub([0,20,0],a),h)/dot(d,h);
  const [x,y,z]=a.map((q,i)=>q+k*d[i]),r=x*s+(y-20)*c;
  const t=Math.min(1,Math.max(0,(Math.abs(deg)-58)/13)),off=1.2-2.2*t*t*(3-2*t);
  if(!(r>60&&r<150))fail('半径超出范围');
  for(const [dz,rho] of [[-7,50],[-7,r+off+9.1],[5,r+off-6.5],[5,50]])V.push(s*rho,20+c*rho,z+dz);
 }
 const end=V.length/3-4;
 for(let i=0;i<end;i+=4)for(let k=0;k<4;k++){
  const a=i+k,b=i+(k+1)%4;F.push(a,b,b+4,a,b+4,a+4);
 }
 F.push(0,2,1,0,3,2,end,end+1,end+2,end,end+2,end+3);
 let vol=0;for(let i=0;i<F.length;i+=3)vol+=dot(cross(pt(V,F[i]),pt(V,F[i+1])),pt(V,F[i+2]));
 if(vol<0)F.reverse();
 const trash=[];
 // Re-triangulate tiny slivers only on the flat side of the cut. At float32
 // precision these faces can have poor normals despite being on the same plane.
 function condition({v,f}){
  const edges=new Map(),N=v.length/3,ids=[];
  const put=i=>{for(let k=0;k<3;k++)edges.set(f[i+k]*N+f[i+(k+1)%3],i)};
  for(let i=0;i<f.length;i+=3){
   if([f[i],f[i+1],f[i+2]].every(k=>v[3*k+1]>46&&v[3*k+2]<-84)){
    ids.push(i);put(i);
   }
  }
  function score(a,b,c){
   const p=pt(v,a),q=pt(v,b),r=pt(v,c),u=sub(q,p),w=sub(r,p);
   const n=cross(u,w),l=norm(n),sides=[norm(u),norm(sub(q,r)),norm(w)],longest=Math.max(...sides);
   return {n:n.map(x=>x/l),h:l/longest,k:sides.indexOf(longest)};
  }
  let flips=0;
  for(let pass=0;pass<12;pass++){
   const last=flips;
   for(const i of ids){
    const first=score(f[i],f[i+1],f[i+2]);if(first.h>=.0002)continue;
    const k=first.k,a=f[i+k],b=f[i+(k+1)%3],c=f[i+(k+2)%3],j=edges.get(b*N+a);
    if(j===undefined)continue;
    const d=[f[j],f[j+1],f[j+2]].find(t=>t!==a&&t!==b);
    if(edges.has(c*N+d)||edges.has(d*N+c))continue;
    const second=score(b,a,d),left=score(c,a,d),right=score(d,b,c);
    if(second.h<.0002||Math.min(left.h,right.h)<=first.h*1.1)continue;
    if(Math.abs(dot(sub(pt(v,c),pt(v,a)),second.n))>.000035)continue;
    if(!(dot(left.n,second.n)>.9999&&dot(right.n,second.n)>.9999))continue;
    edges.delete(a*N+b);edges.delete(b*N+a);f.set([c,a,d],i);f.set([d,b,c],j);put(i);put(j);flips++;
   }
   if(last===flips)break;
  }
  return flips;
 }
 function keep(m){trash.push(m);if(m.status()!=='NoError'||m.isEmpty())fail('实体不完整');return m}
 function exact(v,f){
  const ids=Uint32Array.from({length:f.length/3},(_,i)=>i);
  return keep(new K.Manifold(new K.Mesh({numProp:3,vertProperties:v,triVerts:f,faceID:ids})));
 }
 try{
  const shell=exact(v,f),tool=exact(Float32Array.from(V),Uint32Array.from(F));
  const cut=keep(shell.subtract(tool)),loss=shell.volume()-cut.volume();
  if(cut.genus()!==shell.genus()||!(loss>10&&loss<150))fail('切除量或孔数异常');
  const output=cut.getMesh();if(output.mergeFromVert?.length)fail('接缝需要焊合');
  const result={v:output.vertProperties,f:output.triVerts};
  const flips=condition(result);audit(result);
  meta.rearRim={offset:1.2,removedMm3:loss,flips};
  return result;
 }finally{for(const m of trash.reverse())if(!m.isDeleted())m.delete()}
}
