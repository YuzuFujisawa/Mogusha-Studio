function request(){
 if(pending)return;
 pending=true;
 const frame=()=>{
  try{
   // Keep pending set while refresh() calls request(). Controls and WebGL
   // then see the same final slider values, without waiting a second frame.
   if(sliderDirty6)refresh();
   draw();
  }catch(e){
   pending=false;
   globalThis.studioBoot?.fail(e.message);
   console.error(e);
  }
 };
 if(document.hidden)setTimeout(frame,16);else requestAnimationFrame(frame);
}
let sliderDirty6=false;
function queueSlider6(){
 // Only defer presentation. Commit, cancel and undo still run synchronously
 // and their refresh() supersedes any pending slider refresh.
 sliderDirty6=true;
 request();
}
