// These are edits in the same public slider and eight-point coordinate system.
// Keep empty() unchanged: unversioned drafts must never opt into this template.
const eyeSet76=[[-24,-13,-47,0,1],[21,-9,6,-26,1],[-11,-14,-22,-39,0],
                [-16,-12,-8,-23,0],[-20,-16,-9,9,1],[-35,-28,1,-25,1]];
function eye76(i){
 const p=i===5?[[-.187,-.077],[-.223,.072],[.101,.032],[.178,.217],
                [-.021,.076],[-.123,.011],[.191,-.097],[.102,-.092]]:emptyPoints();
 return {p,v:eyeSet76[i].slice()};
}
function reference76(){
 return {...empty(),model76:1,guard76:1,index:5,styles:eyeSet76.map((_,i)=>eye76(i)),
         port:[65,31.4,25.76,2.85,22],mouth:[51,100,68,100,86,14,30],oral:3};
}
