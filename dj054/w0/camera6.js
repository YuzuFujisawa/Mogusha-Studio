// Orthographic close-up follows the opening, or the closed lip's centreline.
// Keep the user's pan/height offsets relative to that focus.
let mouthAnchor6=null,noseAnchor6=null,focusNose6=false,baseHeight6=0;
// Pan in the orthographic camera's right/up basis, not world X/Z. Keep
// the preset pivot separate so turning the head preserves the screen offset.
function placeCamera6(y,z){
 const c=Math.cos(yaw),s=Math.sin(yaw),u=Math.cos(pitch),v=Math.sin(pitch);
 const x=pan*c-center*s*v;
 y+=pan*s+center*c*v;z+=center*u;
 cam.position.set(x+900*s*u,y-900*c*u,z+900*v);
 cam.lookAt(x,y,z);
 cam.userData.fullHeight6=2*cam.top*zoom;
}
function aimPreview6(s){
 let targetY=21,targetZ=baseHeight6;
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
 if(focusNose6&&group===2&&faceBank4===2){
  // The centreline runs through the bridge, tip and subnasal crease.
  // Use the tip's local depth and a smooth weighted Z instead of a step
  // between adjacent samples when pitch/height sliders move.
  if(!compare||!noseAnchor6){
   let min=Infinity,h=0,weight=0;
   for(let k=27466;k<=27475;k++)min=Math.min(min,pos[k*3+1]);
   for(let k=27466;k<=27475;k++){
    const w=Math.exp((min-pos[k*3+1])*1.8);
    h+=pos[k*3+2]*w;weight+=w;
   }
   noseAnchor6=[min,h/weight];
  }
  [targetY,targetZ]=noseAnchor6;
 }else noseAnchor6=null;
 placeCamera6(targetY,targetZ);
}
