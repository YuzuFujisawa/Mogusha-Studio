// Preview a four-way subdivision of the two upper-face blocks, never a
// superposed skin. Edge samples lie on the original unsplit edges. The
// outermost normals are interpolated from the old neighbours.
const orbitView71=(()=>{
 const S=4,U=42*S,V=34*S,W=U+1,B=(U+1)*(V+1),count=2*B;
 const xyz=new Float32Array(3*count),normals=new Float32Array(3*count),tri=[],mask=new Uint8Array(nv);
 const original=(side,x,t)=>27459+384*(x+(side?4:-46))+t+14;
 for(let side=0;side<2;side++){
  for(let j=0;j<=V/S;j++)for(let i=0;i<=U/S;i++)mask[original(side,i,j)]=1;
  for(let j=0;j<V;j++)for(let i=0;i<U;i++){
   const a=side*B+j*W+i;tri.push(a+W,a,a+1,a+W,a+1,a+1+W);
  }
 }
 function trim(mesh){
  const source=mesh.geometry.index.array,index=[];
  for(let i=0;i<source.length;i+=3){
   if(!mask[source[i]]||!mask[source[i+1]]||!mask[source[i+2]])index.push(source[i],source[i+1],source[i+2]);
  }
  if(source.length-index.length!==2*(U/S)*(V/S)*6)throw Error('上眼眶与母模拓扑不符');
  mesh.geometry.setIndex(new T.BufferAttribute(new source.constructor(index),1));
 }
 trim(head);
 const geometry=new T.BufferGeometry();geometry.setIndex(tri);
 for(const [k,v] of [['position',xyz],['normal',normals]])geometry.setAttribute(k,new T.BufferAttribute(v,3).setUsage(T.DynamicDrawUsage));
 const mesh=new T.Mesh(geometry,head.material);mesh.name='Upper orbit';mesh.frustumCulled=false;scene.add(mesh);
 let trimSplit=false;
 const spline=(index,num)=>{
  const a=Math.min(num-1,Math.floor(index/S)),f=index/S-a,u=1-f;
  return [a,f,-.5*f*u*u,u*(1+f-1.5*f*f),f*(1+u-1.5*u*u),-.5*u*f*f];
 };
 // Evaluate both eye layers against the visible surface. Outside the
 // trimmed block (usually the lower corners) the original face is visible.
 let surface=null;
 function project(){
  if(surface)return surface;
  const fine=localEyeSurface(xyz,geometry.index.array.subarray(6*U*V));
  let fallback=null;
  return surface=(x,t)=>fine(x,t)??(fallback??=localEyeSurface(pos,body))(x,t);
 }
 const across=Array.from({length:U+1},(_,i)=>spline(i,U/S)),height=Array.from({length:V+1},(_,i)=>spline(i,V/S));
 const edge=new Float32Array(count),virtual=new Float32Array(3*count);
 function update(s){
  surface=null;
  if(split&&!trimSplit){trim(face);trimSplit=true}
  const field=refineOrbit71(pos,s),baseNormals=(split?face:head).geometry.attributes.normal.array;
  for(let side=0;side<2;side++){
   for(let j=0;j<=V;j++)for(let i=0;i<=U;i++){
    const id=side*B+j*W+i,p=id*3,x=across[i],z=height[j],a=original(side,x[0],z[0]);
    const tx=x[1],tz=z[1],fade=form4Ease(Math.min(i,U-i,j,V-j)/6);
    edge[id]=fade;
    const b=a+384,c=a+1,d=b+1,wa=(1-tx)*(1-tz),wb=tx*(1-tz),wc=(1-tx)*tz,wd=tx*tz;
    let X=0,Y=0,Z=0;
    for(let q=0;q<4;q++)for(let r=0;r<4;r++){
     const h=a+(r-1)*384+q-1,w=x[r+2]*z[q+2],k=3*h;
     X+=w*pos[k];Y+=w*(pos[k+1]-field.value[h]);Z+=w*pos[k+2];
    }
    Y+=field.D(Math.abs(X),-Z,Y);xyz[p]=X;xyz[p+1]=Y;xyz[p+2]=Z;
    if(fade<1)for(let axis=0;axis<3;axis++){
     const A=3*a+axis,B=3*b+axis,C=3*c+axis,D=3*d+axis;
     const linear=wa*pos[A]+wb*pos[B]+wc*pos[C]+wd*pos[D];
     xyz[p+axis]=linear+fade*(xyz[p+axis]-linear);
     virtual[p+axis]=wa*baseNormals[A]+wb*baseNormals[B]+wc*baseNormals[C]+wd*baseNormals[D];
    }
   }
  }
  geometry.attributes.position.needsUpdate=true;
  geometry.computeVertexNormals();
  for(let j=0;j<count;j++)if(edge[j]<1)for(let k=3*j;k<3*j+3;k++)normals[k]=virtual[k]+edge[j]*(normals[k]-virtual[k]);
  geometry.attributes.normal.needsUpdate=true;
 }
 function visible(gap){mesh.position.y=-gap/2;mesh.visible=!sampleView}
 return {mesh,update,visible,project};
})();
