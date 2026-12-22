// Node 24. Default: six eye shapes and eight editable points.
// --print runs the production job on the two handoff drafts in memory.
// --all adds the other four shapes. --finish uses the recommended finish.
import assert from 'node:assert/strict';
// P74_AUDIT_DIR: existing directory outside the repo for local section checks.
import {isAbsolute,relative,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {readFileSync,realpathSync,writeFileSync} from 'node:fs';
import {Worker} from 'node:worker_threads';
import {block,read,span} from '../ashe3018-model.mjs';
import probe from './probe.js';
const page=read('../Mogusha.html'),get=id=>block(page,id),app=get('studio-app');
const editor=new Function('self',[get('studio-compress'),get('studio-model-data'),span(app,'const dec=', 'globalThis.studioBoot'),span(app,'const clamp=','// Coordinates: x right'),
 span(app,'const mouthPresets=','function spec(s)'),span(app,'function portRanges(s)','// Query the negative-Y surface'),
 span(app,'function gap2D(A,B)','// Export-only interpolation.'),
 'return {empty,clean,shape,shape7,restShape75,sculpt104,valid,changePoint,orbit71,lowerLid74,lowerReturn74};'].join('\n;\n'))(globalThis);
const model=new Function('self',[...['studio-three','studio-compress','studio-model-data','print105-model'].map(get),
 'return {clean,shape,shape7,restShape75,sculpt104,eyeProfile7,rimSliver75,orbit71,base,separateBore74,lowerLid74,lowerReturn74};'].join('\n;\n'))(globalThis);
const args=process.argv.slice(2),only=Number(process.env.P74_EYE||0);
assert(Number.isInteger(only)&&only>=0&&only<=6);
const dir=process.env.P74_AUDIT_DIR&&realpathSync(process.env.P74_AUDIT_DIR);
if(dir){
 const repo=realpathSync(fileURLToPath(new URL('../../',import.meta.url)));
 const rel=relative(repo,dir);
 assert(args.includes('--print')&&!isAbsolute(rel)&&rel.split(/[\\/]/)[0]==='..','Choose an external audit folder with --print');
}
// A second lobe in the lower offset produces a visible line across the
// cheek. Exercise the complete return including both blended endpoints.
for(const central of [0,.25,.5,.75,1]){
 let previous=Infinity;
 for(let i=0;i<=240;i++){
  const r=i/20,v=model.lowerLid74(r,central);
  assert.equal(v,editor.lowerLid74(r,central));
  assert(v>=0&&v<=previous,'lower return reversed at '+r);
  if(r>=11)assert.equal(v,0);
  previous=v;
 }
}
// Preview and export must start from the same uninterrupted cage. The
// head interface, ears and rear remain on the original lattice.
const rest=model.restShape75(),source=model.base;
assert.deepEqual(editor.restShape75(),rest);
const regions=[[-55,-15],[10,45],[60,92],[101,120],[130,145]];
const hits=regions.map(()=>0);
for(let i=0;i<rest.length;i+=3){
 const y=source[i+1],t=-source[i+2],dx=rest[i]-source[i],dy=rest[i+1]-y;
 assert.equal(rest[i+2],-t);
 assert(Number.isFinite(dx+dy)&&Math.hypot(dx,dy)<9,'invalid master at '+i);
 if(y>=-25||t<=-89)assert(dx===0&&dy===0);
 regions.forEach(([lo,hi],j)=>{if(t>lo&&t<hi&&Math.hypot(dx,dy)>.25)hits[j]++});
}
assert(hits.every(n=>n>80),'missing face region '+hits);
// A new point next to a straight segment may slide along its mesh edge,
// never an original vertex, the cutter, a distant sample or a point without a transverse edge.
{
 const loop=[[20,45],[30,45],[30,55],[20,55]],before=structuredClone(loop);
 const v=[25,-80,-45.0001, 27,-80,-46, 26,-80,-46, 27,-80,-45.0001];
 const f=[3,1,2],initial=v.slice();
 assert.equal(model.separateBore74(v,f,3,loop),1);
 assert.deepEqual(v.slice(0,9),initial.slice(0,9));
 assert(Math.hypot(...v.slice(9).map((x,k)=>x-initial[k+9]))<=.006);
 assert(v[11]<initial[11]);
 assert.deepEqual(loop,before);
 assert.equal(model.separateBore74(v,f,3,loop),0);
}
// A failed triangle away from the rim must veto the extra cut.
{
 const loop=[[30,57]],f=[0,1,2],v=[30,-94,-57,30.00001,-94,-57,30,-94,-57.00001];
 assert(model.rimSliver75({v,f},loop));
 assert(!model.rimSliver75({v:v.map((a,i)=>i%3===1?0:a),f},loop));
 assert(!model.rimSliver75({v:[...v,0,-80,-90,0,-80,-90.00001,.00001,-80,-90],f:[...f,3,4,5]},loop));
 assert(!model.rimSliver75({v:[30,-94,-57,31,-94,-57,30,-94,-58],f},loop));
}
// Peak change of slope in the orbit displacement (degrees per 0.5 mm
// sample), independent of lighting and the topology of the cut mesh.
function checkOrbit(field,screen,i){
 function turn(from,to,start,end,vertical,positiveOnly=false){
  let peak=0;
  for(let a=from;a<=to;a+=.5){
   let prev,angle;
   for(let b=start;b<=end;b+=.5){
    const x=vertical?a:b,t=vertical?b:a,y=field(x,t,-90);
    assert.equal(y,screen(x,t,-90));
    assert(Number.isFinite(y));
    if(b>start){
     const slope=Math.atan((y-prev)/.5);
     if(angle!==undefined)peak=Math.max(peak,positiveOnly?slope-angle:Math.abs(slope-angle));
     angle=slope;
    }
    prev=y;
   }
  }
  return peak*180/Math.PI;
 }
 // Short positive bend on the nasal return, and both signs on the crest.
 // These limits only apply to the two supplied profiles, not custom drafts.
 const nasal=turn(22,30,40,52,true,true),middle=turn(40,65,25,41,true);
 assert(nasal>0&&nasal<3.5,'nasal return '+i+': '+nasal);
 assert(middle>0&&middle<13.5,'central ridge '+i+': '+middle);
 const upper=turn(65,75,30,46,true),side=turn(32,55,79,89,false);
 // P7.4-C peaks for the fixed handoff drafts: 13.29/12.54 and 3.41/2.20.
 assert(upper>0&&upper<11,'upper tail '+i+': '+upper);
 assert(side>0&&side<(i===5?3.3:2.1),'temple '+i+': '+side);
}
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
  parentPort.postMessage({auditData:d.save?{stl,loops:m.out.qaLoops,wall:f.wall,backLow:r.parts.back.result.wall.belowTarget}:null,
   sampling:m.out.viewport.sampling7,blocked:r.blocked,warning:r.warning,loop:m.out.qaLoops.eye,
   bytes:stl.byteLength,triangles:audit(m.out.front).triangles,self:f.selfIntersection,
   back:r.parts.back.result.selfIntersection,assembly:r.assembly.pairs,
   target:f.wall.target,eye:f.wall.regions['眼眶附近'],low:f.wall.belowTarget,
   roll:m.out.viewport.lidRollMm,samples:m.out.smoothing?.boreSamples74});
 };
 vm.runInThisContext(d.js+'\\n;input.options=fixture("100").opt;job105({data:input});',{
  importModuleDynamically:vm.constants.USE_MAIN_CONTEXT_DEFAULT_LOADER
 });`;
 const w=new Worker(code,{eval:true,workerData:{save:!!dir,url:new URL('../../Mogusha.html',import.meta.url).href,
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
 // Isolate the effect of the eye on the lower cheek. The legacy
 // jaw and tip sliders are centred at their recommended positions.
 const neutral={...s,finish7:[0,68,72,0]};
 const cheeks=[];
 for(const side of [-1,1])for(let x=32;x<=82;x+=5)for(let t=102;t<=140;t+=2){
  cheeks.push(side*x,-90,-t);
 }
 const preview=source.slice(),printed=source.slice();
 editor.sculpt104(preview,s,0);
 model.sculpt104(printed,s,0);
 assert.deepEqual(printed,preview);
 assert.deepEqual(printed.subarray(model.restShape75().length),source.subarray(model.restShape75().length));
 for(const api of [editor,model]){
  const points=cheeks.slice();
  api.shape7(points,neutral);
  assert.deepEqual(points,cheeks,'eye moved the lower cheek '+i);
 }
 const initial=editor.shape(s).pts;
 // Each permitted recut samples the same endpoints and middle of the
 // circular arc, independently of the current eight handles.
 const profile=retryRim7=>model.eyeProfile7({...s,finish7:[80,0,0,0],retryRim7},initial);
 const first=profile(false);
 assert(first&&first.rows.length===7);
 for(const [choice,n] of [[true,8],[10,10]]){
  const other=profile(choice);
  assert.equal(other.rows.length,n+1);
  assert.equal(other.radius,first.radius);
  assert.deepEqual(other.rim,first.rim);
  for(const f of [0,.5,1])assert.deepEqual(other.rows[n*f],first.rows[6*f]);
 }
 let lowerRest,supportRest;
 let rest;
 for(let j=-1;j<8;j++){
  const copy=structuredClone(s);
  if(j>=0)editor.changePoint(copy,j,[1.5,j%2?2:-2]);
  assert(editor.valid(copy));
  const eye=editor.shape(copy);
  if(j>=0)assert.notDeepEqual(eye.pts,initial);
  assert.deepEqual(eye.pts,model.shape(model.clean(copy)).pts);
  const field=model.orbit71(eye.pts,eye.c,eye.sn);
  const screen=editor.orbit71(eye.pts,eye.c,eye.sn),samples=[];
  for(const [x,t] of initial.slice(0,81))for(let h=0;h<=32;h+=2){
   const value=field(x,t-h,-90);
   assert(Number.isFinite(value));
   assert.equal(value,screen(x,t-h,-90));
   samples.push(value);
  }
  const lower=model.lowerReturn74(eye,80),live=editor.lowerReturn74(eye,80),lowerSamples=[];
  for(const [x,t] of initial.slice(80))for(let h=1;h<=12;h+=2){
   const d=lower(x,t+h,-90);
   assert(Number.isFinite(d));
   assert.equal(d,live(x,t+h,-90));
   lowerSamples.push(d);
  }
  // The inner support follows the handles without hollowing the outer cheek.
  const cheek=[];
  for(const [x,t] of initial.slice(80))for(let h=0;h<=30;h+=2){
   const d=field(x,t+h,-90),support=field(x,t+h,-90,1);
   assert(Number.isFinite(d)&&Number.isFinite(support)&&support>=0&&support<=1);
   assert.equal(d,screen(x,t+h,-90));
   assert.equal(support,screen(x,t+h,-90,1));
   cheek.push(support);
  }
  for(const [x,t] of eye.pts.slice(110,131))for(let h=2;h<=30;h+=2){
   assert(Math.abs(field(x,t+h,-90))<1e-6,'fixed lower recess '+i);
  }
  if(j===-1)supportRest=cheek;
  else if(j>=5)assert.notDeepEqual(cheek,supportRest,'lower support ignored control '+j);
  if(j===-1)lowerRest=lowerSamples;
  else if(j>=5)assert.notDeepEqual(lowerSamples,lowerRest,'lower return ignored control '+j);
  if(j===-1&&i>=5)checkOrbit(field,screen,i);
  if(j===-1)rest=samples;
  else if(j<=4)assert.notDeepEqual(samples,rest,'orbit did not follow upper control '+j);
  assert.deepEqual(eye.pts,editor.shape(copy).pts);
 }
 if(!args.includes('--print')||(!only&&i<5&&!args.includes('--all')))continue;
 const r=await print(s);
 assert.deepEqual(r.loop,initial);
 assert.equal(r.bytes,84+50*r.triangles);
 if(r.blocked||!r.assembly.every(p=>p.ok&&p.empty))
  console.error(JSON.stringify({eye:i,blocked:r.blocked,sampling:r.sampling,front:r.self,back:r.back,assembly:r.assembly}));
 assert(!r.blocked&&r.assembly.length&&r.assembly.every(p=>p.ok&&p.empty));
 for(const a of [r.self,r.back])assert(a.complete&&a.potentialPairs===0);
 assert(r.target===3&&r.eye.accepted>0);
 if(!s.finish7[0])assert.equal(r.roll,0);
 if(r.sampling.eyeSteps===10){
  assert((r.sampling.firstContacts>0||r.sampling.rimSliver75===true)&&r.sampling.retry>=2);
  assert(r.roll>0);
 }
 if(dir){
  const name=join(dir,'eye'+i+(args.includes('--finish')?'-finish':'-zero'));
  const {stl,...data}=r.auditData;
  writeFileSync(name+'.stl',new Uint8Array(stl),{flag:'wx'});
  writeFileSync(name+'.json',JSON.stringify(data),{flag:'wx'});
 }
 console.log('eye',i,'triangles',r.triangles,'warning',r.warning,'front low',r.low,
             'eye low/opposing',r.eye.below,r.eye.opposing,'resampled',r.samples,'fillet rows',r.sampling.eyeSteps,'retries',r.sampling.retry);
}
console.log('Eye projection and eight control point checks passed');
