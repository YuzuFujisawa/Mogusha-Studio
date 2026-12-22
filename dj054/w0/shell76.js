// Local clearance for the two 3018 latch seats. Displace the carrier
// before normal offsets, seam, bores and magnets. Ear vertices stay put.
function seatLift76(v){
 for(let i=0;i<Math.min(v.length,nv*3);i+=3){
  const x=v[i],y=v[i+1],z=v[i+2];
  if(Math.abs(x)<=84||y<=-53||y>=111||z<=-36||z>=104)continue;
  const weight=form4Ease((Math.abs(x)-84)/18)*form4Gate(y,-53,-21,45,111)*form4Gate(z,-36,-19,36,104);
  v[i]+=Math.sign(x)*5.45*weight;
 }
}
