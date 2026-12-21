// Verify that the closed-mouth display relief is also present in the
// printable sculpt, while open mouths and the neutral baseline stay unchanged.
import assert from 'node:assert/strict';
import {inflateSync} from 'node:zlib';
import {block,read,span} from '../ashe3018-model.mjs';

const page=read('../Mogusha.html');
const app=block(page,'studio-app'),model=block(page,'studio-model-data');
const D=JSON.parse(model.match(/const D=(.*);/s)[1]);
const raw=inflateSync(Buffer.from(D.p,'base64'));
const base=new Float32Array(raw.buffer,raw.byteOffset,raw.byteLength/4),nv=D.nv;
const source=[
 model,
 'const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));',
 span(app,'const mouthPresets=','function lipRing'),
 span(app,'function recipe53(s,m){','function crown53'),
 span(app,'const form4Keys=','function signature4'),
 span(app,'function flow4(','function widen104'),
 'return {base,nv,form4Apply};'
].join('\n;\n');
const {form4Apply}=new Function('base','nv',source)(base,nv);

function state(mouth,lip4=[0,0,0]){
 return {mouth,lip4,contour:[0,0,0,0],nose4:[0,0,0],face:[0,0,0,0]};
}
function measure(s){
 const before=base.slice(),after=before.slice();
 form4Apply(after,s);
 let max=0,count=0,near=0,far=0,axisOnly=true;
 for(let i=0;i<nv*3;i+=3){
  const dx=after[i]-before[i],dy=after[i+1]-before[i+1],dz=after[i+2]-before[i+2];
  const d=Math.hypot(dx,dy,dz);max=Math.max(max,d);
  if(Math.abs(dx)>1e-7||Math.abs(dz)>1e-7)axisOnly=false;
  if(d>.00001){
   count++;
   const x=Math.abs(before[i]),t=-before[i+2];
   if(x<35&&t>92&&t<144)near++;else far++;
  }
 }
 return {max,count,near,far,axisOnly};
}

const closed=measure(state([34,0,46,0,66,12,30]));
assert(closed.count>0&&closed.near>0,'closed mouth relief missing from printable sculpt');
assert.equal(closed.far,0,'closed relief escaped the mouth region');
assert(closed.max<3,'closed relief exceeds the local displacement cap');
assert(closed.axisOnly,'closed relief changed coordinates outside the facial depth axis');

const open=measure(state([34,96,46,0,66,12,30]));
assert.equal(open.count,0,'open mouth received closed relief');
const neutral=measure(state([0,0,0,0,0,12,30]));
assert.equal(neutral.count,0,'neutral closed mouth changed');
const thick=measure(state([34,0,46,0,66,12,30],[0,0,100]));
assert(thick.max>=closed.max,'lip thickness did not increase the relief envelope');

console.log('Closed relief sync OK:',JSON.stringify({
 closed:{max:+closed.max.toFixed(3),vertices:closed.count},
 neutralVertices:neutral.count,
 openVertices:open.count,
 thicknessMax:+thick.max.toFixed(3)
}));
