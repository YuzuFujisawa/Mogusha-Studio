// Replay pointer events against the built editor, without a GPU or touch device.
import assert from 'node:assert/strict';
import {block, read, span} from '../ashe3018-model.mjs';

const app = block(read('../Mogusha.html'), 'studio-app');
const handlers = span(app, 'const fingers=new Map()', "$('compare').onpointerdown");
const setup = new Function('cv', 'cam', 'vp', 'zoom', `
  let yaw=0, pitch=0, pan=0, center=-115, split=false;
  const document={hidden:false,addEventListener(type,fn){if(type==='visibilitychange')cv.hide=()=>{document.hidden=true;fn()}}};
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), request=()=>{}, selectRow=()=>{};
  ${handlers}
  return ()=>({zoom,pan,center,yaw,pitch});
`);
function preview(zoom, redraw) {
  const cv = {setPointerCapture(){},getBoundingClientRect:()=>({left:10,top:0,width:360,height:400})}, cam = {top:200/zoom,userData:{fullHeight6:400}};
  const state = setup(cv,cam,{clientHeight:400},zoom);
  function send(type,pointerId,clientX,clientY) {
    cv['on'+type]({pointerId,clientX,clientY});
    if (redraw) cam.top = 200/state().zoom;
  }
  send('pointerdown',1,140,200);
  send('pointerdown',2,240,200);
  return {send,state};
}
function near(actual,expected) {
  for (const [key,value] of Object.entries(expected))
    assert(Math.abs(value-actual[key])<1e-9, `${key}: got ${actual[key]}, expected ${value}`);
}

// The same two contacts can arrive in either order or straddle a frame.
// Translation at a zoom limit must not permanently change magnification.
for (const reverse of [true,false]) for (const redraw of [true,false]) {
  for (const zoom of [.6, 4.22, 5]) {
    const {send,state} = preview(zoom,redraw);
    const pair = (a,b) => {
      for (const p of reverse?[b,a]:[a,b]) send('pointermove',...p);
    };
    pair([1,160,210],[2,260,210]);
    near(state(),{zoom,pan:-20/zoom,center:-115+10/zoom,yaw:0,pitch:0});
    pair([1,120,180],[2,260,220]);
    near(state(),{zoom:Math.min(5,zoom*Math.hypot(140,40)/100),pan:0,center:-115});
    pair([1,175,200],[2,205,200]);
    near(state(),{zoom:Math.max(.6,.3*zoom),pan:0,center:-115});
    pair([1,140,200],[2,240,200]);
    near(state(),{zoom,pan:0,center:-115});
  }
}

// A remaining finger rotates from its last position, even after cancellation.
for (const end of ['pointerup','pointercancel','lostpointercapture']) {
  const {send,state} = preview(2,true);
  send('pointermove',1,115,200);
  send('pointermove',2,265,200);
  send(end,2);
  send('pointermove',2,300,350);
  send('pointermove',1,120,202);
  near(state(),{zoom:3,yaw:-.05,pitch:.02,pan:0,center:-115});
  send('pointerdown',3,220,202);
  send('lostpointercapture',2);
  send('pointermove',3,240,202);
  near(state(),{zoom:3.6,yaw:-.05,pitch:.02});
}
console.log('Gesture replay OK: 12 order/frame/zoom cases, 3 finger handoffs');
