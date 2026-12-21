// Orthographic close-up follows the opening, or the closed lip's centreline.
// Keep the user's pan/height offsets relative to that focus.
let mouthAnchor6=null;
function aimPreview6(s){
 let targetY=21,targetZ=center;
 if(focusLips5&&group===3){
  // Holding Compare changes the sculpt. Keep the same camera so the
  // difference in expression is visible without a second camera jump.
  if(!compare||!mouthAnchor6){
   const m=spec(s),rim=lipRing(m,0,64);
   let low=Infinity,high=-Infinity;
   for(const [,t] of rim){low=Math.min(low,t);high=Math.max(high,t)}
   const t=(low+high)/2;
   mouthAnchor6=[field(s)(0,t),-t];
  }
  targetY=mouthAnchor6[0];targetZ+=mouthAnchor6[1];
 }else mouthAnchor6=null;
 cam.position.set(pan+900*Math.sin(yaw)*Math.cos(pitch),
  targetY-900*Math.cos(yaw)*Math.cos(pitch),targetZ+900*Math.sin(pitch));
 cam.lookAt(pan,targetY,targetZ);
}
