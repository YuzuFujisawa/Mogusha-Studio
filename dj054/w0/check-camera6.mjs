// Exercise the built page's camera on the real deformed face and lip rings.
// Projection checks use Three.js without a GPU, browser or user artwork.
import assert from 'node:assert/strict';
import {block, read, span} from '../ashe3018-model.mjs';

const page=read('../Mogusha.html'),app=block(page,'studio-app');
const section=(a,b)=>span(app,a,b);
const source=[
  ...['studio-three','studio-compress','studio-model-data'].map(id=>block(page,id)),
  'const T=THREE,scene=new T.Scene(),cam=new T.OrthographicCamera(-180,180,180,-180,1,2400);let split=false,lastMesh="";',
  section('const dec=','globalThis.studioBoot'),
  section('const attr=new T.BufferAttribute(pos','scene.add(cam)'),
  section('const clamp=','function clean('),
  section('const mouthPresets=','// Highlight only contact'),
  section('const smooth53=','function fusedArch('),
  section('let earFrame4=','function draw()'),
  section('const orbitView71=', 'function flatTeeth5('),
  section('const lipExamples4=','const groupFace4='),
  `let yaw=0,pitch=0,zoom=1,center=0,pan=0,group=3,compare=false,sampleView=0,
    eyeMode=0,faceBank4=0;
   const selectRow=()=>{},request=()=>{},releasePreview6=()=>{};`,
  section('let focusLips5=false;', "Array.from($('views').children)"),
  `function project(s,w,h,a,b){
    yaw=a;pitch=b;const gap=split?39:0;`,
  section(' const ratio=w/h,scale=Math.max(337/', ' orbitView71.visible(gap);'),
  `aimPreview6(s);
    cam.updateMatrixWorld();
   }
   return {T,cam,empty,spec,lipRing,field,updateMesh,mouthPresets,lipExamples4,
     view,project,group:g=>group=g,compare:v=>compare=v,
     offset:(x,z)=>{pan=x;center=z},cameraState:()=>({zoom,center,pan,focusLips5})};`
].join('\n;\n');
const api=new Function('self',source)(globalThis);
const {T,cam,empty,spec,lipRing,field,updateMesh,mouthPresets,lipExamples4,view,project}=api;
const sizes=[[320,200],[375,280],[390,360],[430,480],[844,220],[1200,720]];
const angles=[[0,0],[.56,0],[-1.12,.28],[1.12,-.28],[0,.68]];
const cases=[];
for(const [name,...m] of mouthPresets){const s=empty();s.mouth.splice(0,5,...m);cases.push([name,s])}
for(const [name,m,l] of lipExamples4){const s=empty();s.mouth.splice(0,5,...m);s.lip4=l.slice();cases.push([name,s])}
const limits=process.argv.includes('--stress')?Array.from({length:64},(_,i)=>i):[
  0,1,2,3,4,7,8,11,12,15,16,19,23,24,27,28,31,32,39,47,48,55,56,60,63
];
for(const i of limits){
 const s=empty(),a=Array.from({length:6},(_,j)=>i&(1<<j)?100:-100);
 s.mouth=[a[0],a[1]>0?100:0,a[2],a[3],0,12,30];s.face=[0,a[4],a[5],a[4]];
 s.lip4=[a[2],a[0],a[1]];cases.push(['limit '+i,s]);
}
let count=0,oldError=0,newError=0,extent=0;
const vec=(x,y,z)=>new T.Vector3(x,y,z);
function anchor(s){
 const m=spec(s),ts=lipRing(m,0,224).map(p=>p[1]),t=(Math.min(...ts)+Math.max(...ts))/2;
 return vec(0,field(s)(0,t),-t);
}
view(3);
assert.deepEqual(api.cameraState(),{zoom:4.22,center:0,pan:0,focusLips5:true});
for(const [name,s] of cases){
 updateMesh(s);
 const m=spec(s),F=field(s),target=anchor(s);
 const rim=lipRing(m,0,224).map(([x,t])=>vec(x,F(x,t),-t));
 oldError=Math.max(oldError,target.distanceTo(vec(0,-102,-115)));
 for(const [w,h] of sizes)for(const [a,b] of angles){
  project(s,w,h,a,b);
  const p=target.clone().project(cam);
  const error=Math.hypot(p.x*w/2,p.y*h/2);
  newError=Math.max(newError,error);
  assert(error<1,`${name}: centre shifted by ${error}px`);
  for(const v of rim){
   const q=v.clone().project(cam);
   extent=Math.max(extent,Math.abs(q.x),Math.abs(q.y));
   assert(Math.abs(q.x)<.9 && Math.abs(q.y)<.9,`${name}: lip outside framing`);
  }
  count++;
 }
}
// Manual offsets remain after reshaping, and Compare locks the camera.
const s=cases[3][1],other=cases.at(-1)[1];
api.offset(3,-7);updateMesh(s);project(s,390,360,.56,.28);
const before=cam.position.clone(),rotation=cam.quaternion.clone();
api.compare(true);
updateMesh(other);project(other,390,360,.56,.28);
assert(cam.position.distanceTo(before)<1e-9);
assert(cam.quaternion.angleTo(rotation)<1e-7);
api.compare(false);project(other,390,360,.56,.28);
assert(cam.position.distanceTo(before)>1);
assert.equal(api.cameraState().pan,3);
assert.equal(api.cameraState().center,-7);
// The normal front, side and eye close-up use the original centres.
view(0);project(other,390,360,0,0);
assert.deepEqual(cam.position.toArray(),[0,21-900,0]);
api.group(0);view(3);project(other,390,360,0,0);
assert.deepEqual(cam.position.toArray(),[0,21-900,-53]);
api.group(3);view(3);project(other,390,360,0,0);
assert(Math.hypot(...anchor(other).project(cam).toArray().slice(0,2))<.002);
console.log(`${count} view projections: old focus error up to ${oldError.toFixed(2)} mm, new projected centre error up to ${newError.toFixed(3)} px, rim extent ${extent.toFixed(3)}`);
console.log('Manual offsets, Compare, front view, eye close-up and refocus OK');
