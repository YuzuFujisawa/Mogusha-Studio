// Fabrication inspector only. Keep 35-degree groups and all positions.
// At the eye the Boolean clips large triangles into thin strips. Average
// by the angle they occupy at each corner, not by their unrelated areas.
function eyeNormals73(g){
 const P=g.attributes.position.array,F=g.index.array,N=g.attributes.normal.array;
 const acc=new Float32Array(N.length),angle=(x,y)=>Math.atan2(x,y);
 for(let i=0;i<F.length;i+=3){
  const a=3*F[i],b=3*F[i+1],c=3*F[i+2];
  if(P[a+1]>-20||P[a+2]>2||P[a+2]<-112||Math.abs(P[a])>113)continue;
  const x=P[b]-P[a],y=P[b+1]-P[a+1],z=P[b+2]-P[a+2];
  const u=P[c]-P[a],v=P[c+1]-P[a+1],w=P[c+2]-P[a+2];
  const X=y*w-z*v,Y=z*u-x*w,Z=x*v-y*u,l=Math.hypot(X,Y,Z);
  if(!l)continue;
  const ab=x*u+y*v+z*w,A=angle(l,ab),B=angle(l,x*x+y*y+z*z-ab);
  for(let j=0;j<3;j++){
   const r=j===0?a:j===1?b:c,m=(j===0?A:j===1?B:Math.max(0,Math.PI-A-B))/l;
   acc[r]+=m*X;acc[r+1]+=m*Y;acc[r+2]+=m*Z;
  }
 }
 for(let j=0;j<N.length;j+=3){
  if(P[j+1]>=-36||P[j+2]>-9||P[j+2]<-98||Math.abs(P[j])>=101)continue;
  const l=Math.hypot(acc[j],acc[j+1],acc[j+2]);if(l<1e-6)continue;
  const x=Math.abs(P[j]),t=-P[j+2],z=-P[j+1];
  const w=Math.max(0,Math.min(1,(z-36)/10,(101-x)/10,(x-6)/9,(t-9)/10,(98-t)/10));
  for(let k=j;k<j+3;k++)N[k]+=w*(acc[k]/l-N[k]);
  const r=Math.hypot(N[j],N[j+1],N[j+2])||1;
  N[j]/=r;N[j+1]/=r;N[j+2]/=r;
 }
 g.attributes.normal.needsUpdate=true;
}
