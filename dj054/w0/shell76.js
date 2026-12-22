// Local clearance for the two 3018 latch seats. Displace the carrier
// before normal offsets, seam, bores and magnets. Ear vertices stay put.
function seatLift76(v){
 for(let i=0;i<Math.min(v.length,nv*3);i+=3){
  const x=v[i],y=v[i+1],z=v[i+2];
  // Translate the front rigidly, fading before the ear inserts.
  v[i+1]-=3.60*form4Ease((-y-5)/50);
  if(Math.abs(x)<=84||y<=-53||y>=78||z<=-70||z>=104)continue;
  const weight=form4Ease((Math.abs(x)-84)/18)*form4Gate(y,-53,-21,45,78)*form4Gate(z,-70,-18,36,104);
  v[i]+=Math.sign(x)*4.15*weight;
 }
}
