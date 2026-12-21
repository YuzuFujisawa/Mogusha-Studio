// Fast camera-only checks on built handlers, without a DOM, assets or WebGL.
import assert from 'node:assert/strict';
import {block,read,span} from '../ashe3018-model.mjs';
const app=block(read('../Mogusha.html'),'studio-app');
const source=span(app,'function placeCamera6(', 'function aimPreview6(')+span(app,'const fingers=new Map()',"$('compare').onpointerdown");
const setup=new Function('yaw','pitch','zoom','bounds',`
 let center=0,pan=0,split=false,at=null,hidden;
 const cam={position:{set(){}},userData:{},lookAt(...v){at=v}};
 const cv={setPointerCapture(){},getBoundingClientRect(){return bounds}};
 const clamp=(v,a,b)=>Math.max(a,Math.min(v,b)),request=()=>{},selectRow=()=>{};
 const document={hidden:false,addEventListener(type,f){if(type==='visibilitychange')hidden=()=>{document.hidden=true;f()}}};
 ${source}
 function draw(){cam.top=bounds.height/(2*zoom);placeCamera6(-103,-115);return {at,zoom,yaw,pitch}}
 return {cv,draw,hidden,active:()=>fingers.size};`);
const dot=(a,b)=>a.reduce((r,x,i)=>r+x*b[i],0),add=(a,b,k)=>a.map((x,i)=>x+b[i]*k);
let count=0;
for(const [yaw,pitch] of [[0,0],[Math.PI/2,0],[Math.PI,0],[.72,.27],[0,1.3],[-1.3,-.9]]){
 const right=[Math.cos(yaw),Math.sin(yaw),0],up=[-Math.sin(yaw)*Math.sin(pitch),Math.cos(yaw)*Math.sin(pitch),Math.cos(pitch)];
 for(const reverse of [false,true])for(const initial of [.6,2.1,4.22,5]){
  const {cv,draw,hidden,active}=setup(yaw,pitch,initial,{left:12,top:54,width:390,height:412});
  const point=(x,y)=>{const {zoom,at}=draw();return add(add(at,right,(x-207)/zoom),up,(260-y)/zoom)};
  const check=(p,x,y)=>{const {zoom,at}=draw(),d=add(p,at,-1);assert(Math.abs(dot(d,right)*zoom+207-x)<1e-7);assert(Math.abs(260-dot(d,up)*zoom-y)<1e-7);count++};
  const send=(kind,i,x,y)=>cv['onpointer'+kind]({pointerId:i,clientX:x,clientY:y});
  const held=point(173,230);send('down',1,123,230);send('down',2,223,230);
  for(const size of [50,74,37,50]){
   for(const id of reverse?[2,1]:[1,2]){send('move',id,198+(id===2?size:-size),246);if(reverse)draw()}
   check(held,198,246);
  }
  hidden();assert.equal(active(),0);send('move',1,20,50);assert.equal(draw().yaw,yaw);
  const cursor=point(162,238);
  for(const dir of [1,-1]){cv.onwheel({clientX:162,clientY:238,deltaY:65*dir,preventDefault(){}});check(cursor,162,238)}
 }
}
console.log('Screen-space pan, pinch, wheel and visibility handoff OK:',count,'point checks');
