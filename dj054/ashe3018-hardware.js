// The two halves of a latch sit on ONE oblique plane. Keep the transverse
// direction along its intersection with the seam, not along a YZ projection.
function latch3018(side,r){
 const {latch}=meta.hardware;
 const [a,b]=meta.mounts.at(-1).offsetSlope;
 const origin=new THREE.Vector3().fromArray(local(side*(r-b*.35),0,-.35));
 const U=new THREE.Vector3(side*b,-S,C).normalize();
 const N=new THREE.Vector3(side,-a*C+b*S,-a*S-b*C).normalize();
 const T=new THREE.Vector3().crossVectors(U,N).multiplyScalar(side).normalize();
 Object.assign(meta.mounts.at(-1),{origin:origin.toArray(),normal:N.toArray(),along:T.toArray(),across:U.toArray()});
 const count=48,radius=meta.diameter/2;
 for(const k of [0,1])for(const sign of [-1,1]){
  const t=latch.rearRow-(k?0:latch.pitch[1]),u=sign*latch.pitch[0]/2;
  const center=origin.clone().addScaledVector(T,t).addScaledVector(U,u),V=[],F=[];
  for(const h of [-9,16])for(let j=0;j<count;j++){
   const angle=j*2*Math.PI/count;
   const v=center.clone().addScaledVector(N,h).addScaledVector(T,radius*Math.cos(angle))
    .addScaledVector(U,side*radius*Math.sin(angle));
   V.push(...v.toArray());
  }
  for(let i=0;i<count;i++){
   const j=(i+1)%count;F.push(i,j,j+count,i,j+count,i+count);
   if(i>0&&i<count-1)F.push(0,j,i,count,i+count,j+count);
  }
  const g={v:Float32Array.from(V),f:Uint32Array.from(F)};audit(g);
  bores[k].push(mesh(g.v,g.f));
  meta.holes.push({side,part:k?'back':'front',center:center.toArray(),axis:N.toArray()});
 }
}
