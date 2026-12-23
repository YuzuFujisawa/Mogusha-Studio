// Exercise the actual inline code. No rendering, downloads or browser needed.
import assert from 'node:assert/strict';
import {block,read,span} from '../ashe3018-model.mjs';
const page=read('../Mogusha.html'),get=id=>block(page,id),app=get('studio-app');
new Function(app);
assert.match(app,/let state=reference76\(\),group=0/);
const editor=new Function('self',[get('studio-compress'),get('studio-model-data'),
 span(app,'const dec=', 'globalThis.studioBoot'),span(app,'const clamp=','// Coordinates: x right'),
 span(app,'const mouthPresets=','function spec(s)'),span(app,'function portRanges(s)','// Query the negative-Y surface'),
 span(app,'function gap2D(A,B)','// Export-only interpolation.'),
 `const nodes={},$=id=>nodes[id]??={},storage=new Map(),autosave='test',J=JSON.stringify;
 const localStorage={setItem:(k,v)=>storage.set(k,v),getItem:k=>storage.get(k)};
 let group=2,state=reference76(),fit=null,eyeMode=0,bank53=0,cursor=0,historyList=[J(state)];
 const paperSnapshot=()=>state,restorePaper=()=>{},refresh=()=>{},flash=()=>{},setTab=()=>{};`,
 span(app,'function persist(){','function refresh(){'),
 span(app,'const variants76=', 'presets.forEach((r,i)=>'),
 'return {eyeProfile7,empty,reference76,stock77,clean,shape,sculpt104,valid,changePoint,portGap,commit,nodes,current:()=>state,saved:()=>JSON.parse(storage.get(autosave))};'].join('\n;\n'))(globalThis);
const model=new Function('self',[...['studio-three','studio-compress','studio-model-data','print105-model'].map(get),
 'return {eyeProfile7,clean,shape,reference76,sculpt104,base,nv,adhesiveSet,pos};'].join('\n;\n'))(globalThis);
const start=editor.reference76(),buttons=editor.nodes;
assert.deepEqual(start,model.reference76());
assert.deepEqual(start,editor.clean(start));
assert.equal(start.model76,1);
assert.equal(start.index,5);
assert(!editor.clean(editor.empty()).model76);
assert.throws(()=>model.clean({...start,model76:2}));
buttons.old76.onclick();
assert.deepEqual(editor.current(),editor.empty());
buttons.undo.onclick();
assert.deepEqual(editor.current(),start);
buttons.redo.onclick();
assert.deepEqual(editor.current(),editor.empty());
editor.current().nose4[2]=13;
editor.commit();
buttons.ref76.onclick();
editor.current().index=2;
editor.commit();
buttons.old76.onclick();
assert.equal(editor.current().nose4[2],13);
buttons.ref76.onclick();
assert.equal(editor.current().index,2);
assert.deepEqual(model.clean(editor.saved()),editor.current());
buttons.restore76.onclick();
assert.deepEqual(editor.current(),start);
// Only an explicit, reversible upgrade resets the retired contour bank.
assert.equal(start.guard76,1);
assert.equal(start.fair77,1);
assert.throws(()=>model.clean({...start,guard76:2}));
assert.throws(()=>model.clean({...start,guard76:0}));
assert.throws(()=>model.clean({...start,fair77:2}));
const previous=structuredClone(start);
delete previous.guard76;delete previous.fair77;
previous.contour[0]=-20;
assert.deepEqual(model.clean(previous),previous);
delete editor.current().guard76;delete editor.current().fair77;
editor.current().contour[0]=-20;editor.commit();
assert.deepEqual(editor.saved(),previous);
buttons.guard76.onclick();
assert.deepEqual(editor.current(),start);
buttons.undo.onclick();
assert.deepEqual(editor.current(),previous);
buttons.redo.onclick();
assert.deepEqual(editor.current(),start);
const sculpt=s=>{
 const a=model.base.slice(),b=a.slice();
 editor.sculpt104(a,s,0);
 model.sculpt104(b,model.clean(s),0);
 assert.deepEqual(a,b);
 return a;
};
const home=sculpt(start), legacy=sculpt(previous);
const seat=[],profile=[];
for(let i=0;i<3*model.nv;i+=3){
 const x=Math.abs(home[i]),y=home[i+1],z=home[i+2];
 const d=.735033445*y+.678030851*z-18.697668,u=.735033445*z-.678030851*y;
 if(x>100&&d>=-34.16&&d<=23.07&&Math.abs(u)<=20.87)seat.push(i);
 if(x>50&&y< -65&&z< -25&&z> -80)profile.push(i);
}
assert(seat.length>800&&profile.length>50);
function motion(a,b,region){
 let r=0;
 for(const i of region)r=Math.max(r,Math.hypot(...[0,1,2].map(k=>a[i+k]-b[i+k])));
 return r;
}
for(const sign of [-1,1]){
 const s=structuredClone(start);
 s.face[0]=sign*100;
 const edited=sculpt(s);
 assert.equal(motion(home,edited,seat),0);
 assert(motion(home,edited,profile)>1);
 s.face[1]=sign*100;s.contour[0]=sign*100;
 assert.equal(motion(home,sculpt(s),seat),0);
 delete s.guard76;delete s.fair77;
 assert(motion(legacy,sculpt(s),seat)>4);
}
for(const id of [1,2,3]){
 const s=model.reference76(id),rest=sculpt(s);
 assert.equal(motion(home,rest,seat),0);
 s.contour.fill(70);
 assert.deepEqual(sculpt(s),rest);
 for(const sign of [-1,1]){
  s.face.fill(sign*100);
  assert.equal(motion(rest,sculpt(s),seat),0);
  model.sculpt104(model.pos,s,0);
  assert(!model.adhesiveSet(s,false,false,true,false).unsafe);
  s.face[0]=-100;s.face[1]=100;
  assert.equal(motion(rest,sculpt(s),seat),0);
 }
}
console.log('Seat guard, saved drafts and profile response passed.',seat.length);
for(let i=0;i<6;i++){
 const s={...editor.reference76(),index:i};
 assert(editor.valid(s)&&editor.portGap(s).mm>=3);
 assert.deepEqual(model.clean(s),s);
 const profile=editor.eyeProfile7(s);
 assert.equal(profile.rows.length,i===0?15:7);
 assert.deepEqual(profile,model.eyeProfile7(s));
 if(i===0){
  const coarse=editor.eyeProfile7({...s,retryRim7:false});
  for(const j of [0,1,2])assert.deepEqual(profile.rows[7*j],coarse.rows[3*j]);
 }
 for(let j=0;j<8;j++){
  const v=editor.clean(s);
  editor.changePoint(v,j,[.75,-.5]);
  assert(editor.valid(v));
  assert.notDeepEqual(v.styles[i].p,s.styles[i].p);
  assert.deepEqual(model.shape(model.clean(v)),editor.shape(v));
 }
 for(const finish7 of [s.finish7,[0,0,0,0]]){
  const v={...s,finish7},a=model.base.slice(),b=a.slice();
  editor.sculpt104(a,v,0);
  model.sculpt104(b,model.clean(v),0);
  assert.deepEqual(a,b);
  assert.deepEqual(a.subarray(3*model.nv),model.base.subarray(3*model.nv));
 }
}
console.log('Both templates, undo/redo, reload, six shapes, 48 edits and 12 shared master meshes passed.');

// Each family owns its own draft. Re-select, reset and undo must never
// overwrite either the classic slot or a different family's parameters.
assert.throws(()=>model.clean({...start,family77:4}));
assert.throws(()=>model.clean({...editor.empty(),family77:3}));
for(const [id,button,other] of [[2,buttons.mature77,buttons.round77],[3,buttons.round77,buttons.mature77]]){
 const preset=editor.reference76(id);
 assert.deepEqual(model.reference76(id),preset);
 assert.deepEqual(editor.clean(preset),preset);
 assert.equal(preset.guard76,1);
 const old=structuredClone(preset);
 delete old.fair77;
 old.contour=id===2?[-13,-4,-17,-5]:[14,8,21,8];
 assert.deepEqual(editor.stock77(old),old);
 assert.deepEqual(editor.stock77(preset),preset);
 assert.deepEqual(model.clean(old),old);
 assert.notDeepEqual(sculpt(old),sculpt(preset));
 button.onclick();
 assert.deepEqual(editor.current(),preset);
 editor.current().face[2]+=3;
 editor.commit();
 const edit=structuredClone(editor.current());
 other.onclick();button.onclick();
 assert.deepEqual(editor.current(),edit);
 assert.deepEqual(model.clean(editor.saved()),edit);
 buttons.restore76.onclick();
 assert.deepEqual(editor.current(),preset);
 buttons.undo.onclick();
 assert.deepEqual(editor.current(),edit);
 buttons.redo.onclick();
 assert.deepEqual(editor.current(),preset);
 for(let index=0;index<6;index++){
  const s={...preset,index};
  assert(editor.valid(s)&&editor.portGap(s).mm>=3);
  assert.deepEqual(editor.shape(s),model.shape(model.clean(s)));
  sculpt(s);
  for(let j=0;j<8;j++){
   const v=editor.clean(s);
   editor.changePoint(v,j,[.75,-.5]);
   assert(editor.valid(v));
   assert.notDeepEqual(v.styles[index].p,s.styles[index].p);
   assert.deepEqual(editor.shape(v),model.shape(model.clean(v)));
  }
 }
}
buttons.ref76.onclick();
assert.deepEqual(editor.current(),start);
console.log('Two additional families, saved edits, resets, undo and 96 handle edits passed.');

// --print [--all] [--zero] [--fdm] exercises the real offline job in memory.
import {Worker} from 'node:worker_threads';
import probe from './probe.js';
const flags=new Set(process.argv.slice(2));
async function inspect(s,fdm){
 const master=model.base.slice();
 model.sculpt104(master,s,0);
 const worker=new Worker(`
 const {parentPort,workerData:d}=require('node:worker_threads'),vm=require('node:vm');
 globalThis.self=globalThis;
 globalThis.location={href:d.url};
 globalThis.module=globalThis.exports=undefined;
 globalThis.input=d.input;
 globalThis.postMessage=m=>{
  if(m.phase)return;
  if(!m.out)return parentPort.postMessage({error:m.error||'job failed'});
  parentPort.postMessage({report:m.result,meta:m.out.ashe,loop:m.out.qaLoops.eye});
 };
 vm.runInThisContext(d.src,{importModuleDynamically:vm.constants.USE_MAIN_CONTEXT_DEFAULT_LOADER});
 `,{eval:true,workerData:{
  url:new URL('../../Mogusha.html',import.meta.url).href,
  src:probe.source(get)+'\n;input.options=fixture("100").opt;input.options.rearFdm='+fdm+';job105({data:input});',
  input:{s,master,wasm:get('studio-wasm'),fit:{width:null,length:null,dy:0,lining:null}}
 }});
 try{
  const msg=await new Promise((resolve,reject)=>{worker.once('message',resolve);worker.once('error',reject)});
  if(msg.error)throw Error(msg.error);
  const {report:r,meta,loop}=msg;
  assert.deepEqual(loop,editor.shape(s).pts);
  const parts=s.mouth[1]?['front','back','insert']:['front','back'];
  assert(!r.blocked&&r.assembly.pairs.length===(parts.length===3?3:1)&&r.assembly.pairs.every(p=>p.ok&&p.empty&&p.volume===0));
  assert(meta.holes.length===8&&meta.slots.length===3&&meta.portCenters.length===58);
  assert(r.audit4.minWall>=3&&r.hardwareFit.minimum>=20&&r.fit.below20===0&&r.fit.crossings===0);
  if(s.guard76)for(const seat of meta.mounts){
   assert.equal(seat.mode,'guard76');
   assert(seat.centerDepth>=3.16-1e-6&&seat.centerDepth<3.35);
  }
  const walls={};
  for(const key of parts){
   const p=r.parts[key].result;
   assert(p.components.count===1&&p.signedVolume>0);
   assert(p.edges.boundary===0&&p.edges.nonManifold===0&&p.edges.winding===0);
   assert(p.faces.zeroArea===0&&p.faces.nearDegenerate===0&&p.faces.duplicates===0);
   assert(p.selfIntersection.complete&&!p.selfIntersection.potentialPairs);
   assert.equal(p.wall.target,fdm&&key==='back'?2:3);
   walls[key]=p.wall.belowTarget;
  }
  console.log({eye:s.index+1,fdm,warning:r.warning,walls,insert:r.parts.insert?.result.wall.insertOpposing,
    minimumRod:r.hardwareFit.minimum,positions:r.fit.positions.map(p=>[p.minimum,p.misses])});
 }finally{await worker.terminate()}
}
const family=Number(process.env.P77_FAMILY||1);
assert([1,2,3].includes(family));
const eye=Number(process.env.P74_EYE||editor.reference76(family).index+1);
assert(Number.isInteger(eye)&&eye>=1&&eye<=6);
if(flags.has('--print'))for(const index of flags.has('--all')?[0,1,2,3,4,5]:[eye-1]){
 const s={...editor.reference76(family),index};
 if(process.env.P77_FACE){
  const values=process.env.P77_FACE.split(',').map(Number);
  assert(values.length===4&&values.every(x=>Number.isInteger(x)&&Math.abs(x)<=100));
  s.face=values;
 }
 if(flags.has('--zero'))s.finish7.fill(0);
 await inspect(s,flags.has('--fdm'));
}
