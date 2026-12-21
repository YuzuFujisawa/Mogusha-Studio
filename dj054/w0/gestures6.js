const fingers=new Map();
let pinch6=null;
function pair6(){
 const [a,b]=fingers.values();
 return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,span:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))};
}
function rebase6(){
 // Both contacts share a single camera snapshot. Accumulating clamped
 // deltas separately made a two-finger pan change zoom at either limit.
 pinch6=fingers.size===2?{...pair6(),zoom,pan,center,units:2*cam.top*zoom/Math.max(1,vp.clientHeight)}:null;
}
cv.onpointerdown=e=>{
 try{cv.setPointerCapture(e.pointerId)}catch{}
 fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
 rebase6();
};
cv.onpointermove=e=>{
 const p=fingers.get(e.pointerId);
 if(!p)return;
 const dx=e.clientX-p.x,dy=e.clientY-p.y;
 p.x=e.clientX;p.y=e.clientY;
 if(fingers.size===1){
  yaw-=dx*.01;pitch=clamp(pitch+dy*.01,-1.53,1.53);
 }else if(pinch6){
  const start=pinch6,now=pair6();
  zoom=clamp(start.zoom*now.span/start.span,.6,5);
  const units=start.units/zoom;
  pan=clamp(start.pan-(now.x-start.x)*units,-120,120);
  center=clamp(start.center+(now.y-start.y)*units,-165,165);
 }else return;
 selectRow('views',split?4:-1);request();
};
cv.onlostpointercapture=cv.onpointerup=cv.onpointercancel=e=>{
 if(fingers.delete(e.pointerId))rebase6();
};
