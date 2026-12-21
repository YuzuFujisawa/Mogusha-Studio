// Apply only to the inner blank, before splitting and boring. The original
// 3.15 mm offset includes 0.15 mm sampling allowance. Keep it for both modes.
function rearFdm6(w,v,nrm,meta){
 const [,C,S,D]=meta.plane,Y=meta.verticalY,R=meta.arcR;
 const z0=(D-C*(Y-R+R*C))/S-R*S;
 const profile=meta.neckProfile;
 const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
 function rim(y){
  let i=0,j=profile.length-1;
  while(j-i>1){const k=(i+j)>>1;if(profile[k][0]<y)i=k;else j=k}
  const [a,b]=profile[i],[c,d]=profile[j];
  return b+(y-a)*(d-b)/(c-a);
 }
 let moved=0,full=0;
 for(let i=0;i<v.length;i+=3){
  const y=v[i+1],z=v[i+2],t=C*y+S*z-D,u=C*z-S*y;
  // The transition follows the vertical, circular and oblique seam.
  const seam=z<=z0?y-Y:z>=z0+R*S?t:y-Y+R-Math.sqrt(R*R-(z-z0)**2);
  if(seam<=12)continue;
  const neck=Math.min(z-rim(y),w[i+2]-rim(w[i+1]));
  // Retain neck, magnet pockets, and both latch pads with a smooth runout.
  const pad=Math.max(Math.abs(u)-25,t-27);
  const shift=smooth((seam-12)/14)*smooth((neck-14)/14)*smooth(pad/12);
  if(!shift)continue;
  for(let k=0;k<3;k++)w[i+k]=v[i+k]-(3.15-shift)*nrm[i+k];
  moved++;if(shift===1)full++;
 }
 if(!full)throw Error('后壳 FDM 内壁未生成');
 return {moved,full,offsetMm:2.15};
}
