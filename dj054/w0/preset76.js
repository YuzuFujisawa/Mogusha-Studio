// These are edits in the same public slider and eight-point coordinate system.
// Keep empty() unchanged: unversioned drafts must never opt into this template.
const eyeSet76=[[-24,-13,-47,0,1],[21,-9,6,-26,1],[-11,-14,-22,-39,0],
                [-16,-12,-8,-23,0],[-20,-16,-9,9,1],[-35,-28,1,-25,1]];
function eye76(i){
 const p=i===5?[[-.187,-.077],[-.223,.072],[.101,.032],[.178,.217],
                [-.021,.076],[-.123,.011],[.191,-.097],[.102,-.092]]:emptyPoints();
 return {p,v:eyeSet76[i].slice()};
}
function reference76(id=1){
 const s={...empty(),model76:1,guard76:1,fair77:1,index:5,styles:eyeSet76.map((_,i)=>eye76(i)),
         port:[65,31.4,25.76,2.85,22],mouth:[51,100,68,100,86,14,30],oral:3};
 // Only public editor values, never meshes or images.
 if(id===2||id===3){
  s.family77=id;
  if(id===2){
   s.face=[-11,-7,0,-17];
   s.nose4=[9,5,-53];
   s.port=[65,34,25,2.85,17];
   s.mouth=[-49,0,-8,75,0,14,30];
   s.oral=0;
   s.index=2;
   s.styles[s.index]={"v":[-42,-57,-38,-66,-2],"p":[[-0.087,0.072],[0.194,-0.048],[0.202,0.006],[-0.032,0.026],[-0.322,-0.128],[-0.106,-0.19],[0.073,-0.02],[-0.145,-0.006]]};
  }
  if(id===3){
   s.face=[12,14,0,25];
   s.nose4=[-12,-10,44];
   s.port=[66,25.9,24,2.85,14];
   s.mouth=[-21,100,14,80,94,14,30];
   s.oral=3;
   s.index=1;
   s.styles[s.index]={"v":[32,49,47,-40,10],"p":[[-1.136,-1.143],[-0.774,-0.041],[0.153,0.942],[-0.637,0.365],[0.125,0.663],[1.597,0.739],[-0.839,-0.395],[1.616,-0.691]]};
  }
 }
 return s;
}
function family77(s){return s.family77||s.model76||0}
function stock77(s){
 if(!s.model76)return empty();
 const neutral=reference76(family77(s));
 // Legacy contour zero points must also survive compare and bank reset.
 if(!s.fair77){
  delete neutral.fair77;
  if(!s.guard76)delete neutral.guard76;
  if(s.family77===2)neutral.contour=[-13,-4,-17,-5];
  if(s.family77===3)neutral.contour=[14,8,21,8];
 }
 return neutral;
}
