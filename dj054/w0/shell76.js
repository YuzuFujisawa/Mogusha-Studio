// Local clearance for the two 3018 latch seats. Displace the carrier
// before normal offsets, seam, bores and magnets. Ear vertices stay put.
function seatLift76(v,s){
 for(let i=0;i<Math.min(v.length,nv*3);i+=3){
  const x=v[i],y=v[i+1],z=v[i+2];
  // Translate the front rigidly, fading before the ear inserts.
  v[i+1]-=3.60*form4Ease((-y-5)/50);
  if(s.guard76){
   if(Math.abs(x)<=84||y<=-80||y>=92||z<=-96||z>=104)continue;
   // Blend into the temple over 65 mm. Flatten the crown above the
   // seat without cutting its backing, outer seam or screw lands.
   const weight=form4Ease((Math.abs(x)-84)/18)*form4Gate(y,-80,-15,45,92)*form4Gate(z,-96,-22,36,104);
   const crown=Math.exp(-(((y-14)**2+(z-12)**2)/825));
   v[i]+=Math.sign(x)*(4.15-1.14*crown)*weight;
   continue;
  }
  if(Math.abs(x)<=84||y<=-53||y>=78||z<=-70||z>=104)continue;
  const weight=form4Ease((Math.abs(x)-84)/18)*form4Gate(y,-53,-21,45,78)*form4Gate(z,-70,-18,36,104);
  v[i]+=Math.sign(x)*4.15*weight;
 }
}

// Evaluate in undeformed material coordinates so the protected zone
// cannot drift with the width slider. Use the same field for the seam.
function faceKeys76(v,s){
 for(let j=0;j<4;j++){
  if(!s.face[j])continue;
  const k=j*L,m=s.face[j]*.00001,keys=faceKeys();
  for(let i=0;i<v.length;i+=3){
   const w=s.guard76&&j<2?form4Ease((-base[i+1]-28)/70):1;
   for(let l=i;l<i+3;l++)v[l]+=keys[k+l]*m*w;
  }
 }
}
