// Node 24. Default: six eye shapes and eight editable points.
// --print runs the production job on the two handoff drafts in memory.
// --all adds the other four shapes. --finish uses the recommended finish.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Worker} from 'node:worker_threads';
import {block,read,span} from '../ashe3018-model.mjs';
import probe from './probe.js';
const page=read('../Mogusha.html'),get=id=>block(page,id),app=get('studio-app');
const editor=new Function([get('studio-model-data'),span(app,'const clamp=','// Coordinates: x right'),
 span(app,'const mouthPresets=','function spec(s)'),span(app,'function portRanges(s)','// Query the negative-Y surface'),
 span(app,'function gap2D(A,B)','// Export-only interpolation.'),
 'return {empty,clean,shape,valid,changePoint};'].join('\n;\n'))();
const model=new Function('self',[...['studio-three','studio-compress','studio-model-data','print105-model'].map(get),
 'return {clean,shape,orbit71,base,sculpt104,audit,separateBore74};'].join('\n;\n'))(globalThis);
const args=process.argv.slice(2),only=Number(process.env.P74_EYE||0);
assert(Number.isInteger(only)&&only>=0&&only<=6);
function print(s){
 const master=model.base.slice();
 model.sculpt104(master,s,0);
 const code=`
 const {workerData:d,parentPort}=require('node:worker_threads'),vm=require('node:vm');
 globalThis.self=globalThis;
 globalThis.location={href:d.url};
 globalThis.module=globalThis.exports=undefined;
 globalThis.input=d.input;
 globalThis.postMessage=m=>{
  if(m.phase)return;
  if(!m.out)return parentPort.postMessage(m);
  const r=m.result,f=r.parts.front.result;
  const stl=binary(m.out.front);
  parentPort.postMessage({blocked:r.blocked,warning:r.warning,loop:m.out.qaLoops.eye,
   bytes:stl.byteLength,triangles:audit(m.out.front).triangles,self:f.selfIntersection,
   back:r.parts.back.result.selfIntersection,assembly:r.assembly.pairs,
   target:f.wall.target,eye:f.wall.regions['眼眶附近'],low:f.wall.belowTarget,
   roll:m.out.viewport.lidRollMm,samples:m.out.smoothing?.boreSamples74});
 };
 vm.runInThisContext(d.js+'\\n;input.options=fixture("100").opt;job105({data:input});',{
  importModuleDynamically:vm.constants.USE_MAIN_CONTEXT_DEFAULT_LOADER
 });`;
 const w=new Worker(code,{eval:true,workerData:{url:new URL('../../Mogusha.html',import.meta.url).href,
  js:probe.source(get),input:{s,master,wasm:get('studio-wasm'),fit:{width:null,length:null,dy:0,lining:null}}}});
 return new Promise((resolve,reject)=>{
  w.once('error',reject);
  w.once('message',r=>{w.terminate();r.error?reject(Error(r.error)):resolve(r)});
 });
}
for(let i=1;i<=6;i++){
 if(only&&i!==only)continue;
 const s=i>=5?editor.clean(JSON.parse(readFileSync(new URL('../../handoff/p74/eye'+i+'-zero.json',import.meta.url)))):editor.empty();
 if(i<5){s.index=i-1;s.finish7.fill(0)}
 assert.equal(s.index,i-1);
 assert.deepEqual(s.finish7,[0,0,0,0]);
 if(args.includes('--finish'))s.finish7=editor.empty().finish7;
 const initial=editor.shape(s).pts;
 for(let j=-1;j<8;j++){
  const copy=structuredClone(s);
  if(j>=0)editor.changePoint(copy,j,[1.5,j%2?2:-2]);
  assert(editor.valid(copy));
  const eye=editor.shape(copy);
  if(j>=0)assert.notDeepEqual(eye.pts,initial);
  assert.deepEqual(eye.pts,model.shape(model.clean(copy)).pts);
  const field=model.orbit71(eye.pts,eye.c,eye.sn);
  for(const [x,t] of eye.pts.slice(0,81))for(let h=0;h<=32;h+=2)
   assert(Number.isFinite(field(x,t-h,-90)));
  assert.deepEqual(eye.pts,editor.shape(copy).pts);
 }
 if(!args.includes('--print')||(!only&&i<5&&!args.includes('--all')))continue;
 const r=await print(s);
 assert.deepEqual(r.loop,initial);
 assert.equal(r.bytes,84+50*r.triangles);
 assert(!r.blocked&&r.assembly.length&&r.assembly.every(p=>p.ok&&p.empty));
 for(const a of [r.self,r.back])assert(a.complete&&a.potentialPairs===0);
 assert(r.target===3&&r.eye.accepted>0);
 if(!s.finish7[0])assert.equal(r.roll,0);
 console.log('eye',i,'triangles',r.triangles,'warning',r.warning,'front low',r.low,
             'eye low/opposing',r.eye.below,r.eye.opposing,'resampled',r.samples);
}
console.log('Eye projection and eight control point checks passed');
