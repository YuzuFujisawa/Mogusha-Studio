// Re-evaluate the lip on the verified master. The editor's display buffers,
// lighting and cut indices never enter the shell. Keep one undivided master
// edge at the perimeter. Interior grid vertices are shared by both triangles.
function closedPatch6(v,m){
 const grid=mouthGrid6(),{W,H,U,V,C,R,N,id,points}=grid;
 grid.prepare(v);
 const surface=new Float32Array(3*N);
 closedLips6(grid,m,surface);
 // Crop to the active relief plus an undisturbed band of coarse cells.
 let cols=0,top=H,bottom=0;
 for(let j=1;j<R-1;j++)for(let i=1;i<C-1;i++){
  const k=3*(j*C+i)+1;
  if(Math.abs(surface[k]-points[k])<.0001)continue;
  cols=Math.max(cols,Math.abs(i/U-W));
  top=Math.min(top,j/V);bottom=Math.max(bottom,j/V);
 }
 if(!cols||top>=bottom)throw Error('闭口起伏采样异常');
 cols=Math.min(W,Math.ceil(cols)+1);
 top=Math.max(0,Math.floor(top)-1);bottom=Math.min(H,Math.ceil(bottom)+1);
 const wide=2*cols*U,high=(bottom-top)*V,stride=wide+1;
 const mask=new Uint8Array(v.length/3),tri=lipTriangles6(cols,bottom-top,U,V);
 const start=top*V*C+(W-cols)*U;
 const sample=(i,j)=>3*(start+j*C+i);
 for(let j=top;j<=bottom;j++)for(let i=-cols;i<=cols;i++){
  const k=id(i,j);
  if(k>=mask.length||mask[k])throw Error('口周母模行表不匹配');
  mask[k]=1;
 }
 // Reuse the original vertex numbers on the master lattice. At the outer
 // band fade the spline into the straight boundary edges to avoid a ridge.
 function append(vertices,faces){
  const ids=new Uint32Array(stride*(high+1));
  for(let j=0;j<=high;j++)for(let i=0;i<=wide;i++){
   const coarse=!(i%U||j%V),outer=!i||!j||i===wide||j===high;
   if(outer&&!coarse)continue;
   const n=coarse?id(i/U-cols,j/V+top):vertices.length/3;
   ids[j*stride+i]=n;
   if(outer)continue;
   const p=sample(i,j),fade=form4Ease(Math.min(i/U,(wide-i)/U,j/V,(high-j)/V));
   for(let d=0;d<3;d++){
    let x=surface[p+d];
    if(fade<1){
     const a=i%U/U,b=j%V/V,o=sample(i-i%U,j-j%V)+d;
     const bilinear=(1-b)*((1-a)*points[o]+a*points[o+3*U])+b*((1-a)*points[o+3*C*V]+a*points[o+3*C*V+3*U]);
     x=bilinear+(x-bilinear)*fade;
    }
    vertices[3*n+d]=x;
   }
  }
  for(const index of tri)faces.push(ids[index]);
 }
 return {mask,append,quads:2*cols*(bottom-top),triangles:tri.length/3,
         surface,points,start,wide,high,C};
}

// Reserve material on the inner wall only under the closed relief. For each
// inner triangle test nearby outer surface samples against its actual plane
// and edges. Accumulate the required Y displacement before applying it.
function supportClosed6(w,patch){
 const {surface,points,start,wide,high,C}=patch;
 const radius=3.10,cap=1.6,cell=(x,z)=>Math.floor(x/4)*128+Math.floor(z/4);
 const bins=new Map(),extra=new Float32Array(w.length/3);
 for(let j=1;j<high;j++)for(let i=1;i<wide;i++){
  const k=3*(start+j*C+i);
  if(surface[k+1]-points[k+1]<.002)continue;
  const key=cell(surface[k],surface[k+2]);
  if(!bins.has(key))bins.set(key,[]);
  bins.get(key).push(k);
 }
 const t=new THREE.Triangle(),p=new THREE.Vector3(),near=new THREE.Vector3();
 for(let i=0;i<body.length;i+=3){
  const a=body[i],b=body[i+1],c=body[i+2];
  if(Math.abs(w[3*a])>48||w[3*a+1]>-56||w[3*a+2]>-78||w[3*a+2]<-157)continue;
  t.a.fromArray(w,3*a);t.b.fromArray(w,3*b);t.c.fromArray(w,3*c);
  const x0=Math.floor((Math.min(t.a.x,t.b.x,t.c.x)-radius)/4),x1=Math.floor((Math.max(t.a.x,t.b.x,t.c.x)+radius)/4);
  const z0=Math.floor((Math.min(t.a.z,t.b.z,t.c.z)-radius)/4),z1=Math.floor((Math.max(t.a.z,t.b.z,t.c.z)+radius)/4);
  let push=0;
  for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){
   const list=bins.get(x*128+z);if(!list)continue;
   for(const k of list){
    p.fromArray(surface,k);t.closestPointToPoint(p,near);
    const d2=p.distanceToSquared(near);if(d2>=radius*radius)continue;
    const d=Math.sqrt(d2),ny=(near.y-p.y)/d;
    if(!(ny>.25))throw Error('闭口内壁朝向异常，请调整嘴型');
    push=Math.max(push,(radius-d)/ny);
   }
  }
  if(push)for(const k of [a,b,c])extra[k]=Math.max(extra[k],push);
 }
 // Spread the shoulder one ring. Never reduce a required correction.
 const spread=extra.slice();
 for(let i=0;i<body.length;i+=3){
  const a=body[i],b=body[i+1],c=body[i+2],v=.48*Math.max(extra[a],extra[b],extra[c]);
  if(v)for(const k of [a,b,c])spread[k]=Math.max(spread[k],v);
 }
 let peak=0,count=0;
 for(let i=0;i<spread.length;i++)if(spread[i]){
  if(spread[i]>cap)throw Error('闭口补厚超出局部限值，请减小嘴唇厚度或调整嘴型');
  w[3*i+1]+=spread[i];peak=Math.max(peak,spread[i]);count++;
 }
 return {peak,count,cap};
}
