const fingers=new Map();
let pinch6=null;
function pair6(){
 const [a,b]=fingers.values();
 return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,span:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))};
}
function viewPoint6(x,y){
 const rect=cv.getBoundingClientRect();
 const units=(cam.userData.fullHeight6||2*cam.top*zoom)/Math.max(1,rect.height);
 return {zoom,pan,center,units,x,y,cx:rect.left+rect.width/2,cy:rect.top+rect.height/2};
}
function zoomTo6(start,x,y,scale){
 // A fixed point under the original pinch centre must project to the new
 // centre, even if clamping or coalesced events skip the intermediate pose.
 zoom=clamp(scale,.6,5);
 const du=start.units/start.zoom,dv=start.units/zoom;
 pan=clamp(start.pan+(start.x-start.cx)*du-(x-start.cx)*dv,-120,120);
 center=clamp(start.center-(start.y-start.cy)*du+(y-start.cy)*dv,-165,165);
}
function rebase6(){
 if(fingers.size!==2){pinch6=null;return}
 const {x,y,span}=pair6();pinch6={...viewPoint6(x,y),span};
}
function releasePreview6(){fingers.clear();pinch6=null}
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
  zoomTo6(start,now.x,now.y,start.zoom*now.span/start.span);
 }else return;
 selectRow('views',split?4:-1);request();
};
cv.onlostpointercapture=cv.onpointerup=cv.onpointercancel=e=>{
 if(fingers.delete(e.pointerId))rebase6();
};
