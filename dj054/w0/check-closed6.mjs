// Run with Node 24: quick shell, coupon and preview checks by default.
// --print also runs the real W0 worker on each closed preset and a legacy draft, in memory.
// --regions with --print lists wall warnings by shell region and the lowest sample XYZ.
// --fit with --print reports the selected head rings and position comparison as JSON.
// --rear-fdm with --print uses the 2 mm rear shell only.
// --neck-audit-dir=... saves default-case STL and wall samples to a new/empty external directory.
// --limits adds two combinations of width, height, bend and thickness limits.
// --thickness adds opposite slider limits for each of the closed cases.
// --prefix=... reads previously generated <prefix>-<id>.stl instead.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,realpathSync,readdirSync} from 'node:fs';
import {isAbsolute,relative,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {Worker} from 'node:worker_threads';
import {block, read} from '../ashe3018-model.mjs';
import {editor, legacySweet6} from './mouth-fixture6.mjs';
import probe from './probe.js';

const page=read('../Mogusha.html'), get=id=>block(page,id);
const api=new Function('self',[
  ...['studio-three','studio-compress','studio-model-data','print105-model'].map(get),
  'return {pos,nv,sculpt104,refineFace04,closedPatch6,spec,shutPanel,audit,binary};'
].join('\n;\n'))(globalThis);
const {empty,lipSkin5:skin,mouthPresets,lipExamples4}=editor;
const cases=[['100',mouthPresets[0].slice(1)],['smile',mouthPresets[1].slice(1)],
  ...lipExamples4.map(([name,m,l])=>[{'猫嘴':'cat5','嘟嘴':'pout4'}[name],m,l]),
  ['joy4',legacySweet6[1],legacySweet6[2]]];
if(process.argv.includes('--thickness')){
 for(const [id,m,l=[0,0,0]] of cases.slice()){
  cases.push([id+'-thin',m,[l[0],l[1],-100]],[id+'-thick',m,[l[0],l[1],100]]);
 }
}
if(process.argv.includes('--limits'))cases.push(
 ['tiny',[-100,0,100,100,0],[100,100,-100]],
 ['wide6',[100,0,-100,-100,0],[100,-100,100]]
);
const prefix=process.argv.find(x=>x.startsWith('--prefix='))?.slice(9);
const full=process.argv.includes('--print');
assert(!(full&&prefix));
const regions=process.argv.includes('--regions');
const fdm=process.argv.includes('--rear-fdm');
assert(!fdm||full,'--rear-fdm requires --print');
assert(!regions||full,'--regions requires --print');
const auditDirArg=process.argv.find(x=>x.startsWith('--neck-audit-dir='))?.slice('--neck-audit-dir='.length);
let auditDir;
if(auditDirArg!==undefined){
 assert(full&&regions&&process.env.P6_CASE==='100','neck audit requires P6_CASE=100 --print --regions');
 assert(isAbsolute(auditDirArg),'use an absolute path for an existing empty directory');
 auditDir=realpathSync(auditDirArg);
 const root=realpathSync(fileURLToPath(new URL('../../',import.meta.url)));
 const rel=relative(root,auditDir);
 assert(rel.startsWith('..'+(process.platform==='win32'?'\\':'/'))||isAbsolute(rel),'do not write STL inside the repository');
 assert.equal(readdirSync(auditDir).length,0,'audit directory must be empty');
}

function reportRegions(id,shell,wall){
 const rows=Object.entries(wall.regions);
 const total=key=>rows.reduce((n,[,row])=>n+row[key],0);
 assert.equal(total('below'),wall.belowTarget);
 assert.equal(total('accepted'),wall.accepted);
 assert.equal(total('opposing'),wall.review.totals.opposing);
 for(const [zone,row] of rows){
  const review=wall.review.regions[zone];
  const point=row.position?.map(x=>x.toFixed(2)).join('/');
  console.log(id,shell,zone,'low/accepted',row.below+'/'+row.accepted,
    'opposing',row.opposing,'paired',review?.paired??0,'shared',row.shared,
    'min mm',row.minimum?.toFixed(4)??'-','XYZ',point??'-');
 }
}

// The same production closure and WASM bytes used by the webpage. Set only
// the worker transport and environment for normal tests. Explicit offline
// audits also record the generated cutter surfaces without altering them.
function fabricate(state,master){
 const script=`
 const {workerData:d,parentPort}=require('node:worker_threads'),vm=require('node:vm');
 globalThis.self=globalThis;
 globalThis.location={href:d.url};
 globalThis.module=globalThis.exports=undefined;
 globalThis.input6=d.input;
 globalThis.postMessage=m=>{
  if(m.phase)return;
  if(!m.out)return parentPort.postMessage(m);
  const r=m.result,front=r.parts.front.result;
  parentPort.postMessage({bytes:binary(m.out.front),neckAudit:d.audit?{
    back:binary(m.out.back),results:{meta:m.out.ashe,loops:m.out.qaLoops,viewport:m.out.viewport,
      portTools:globalThis.tools6,parts:Object.fromEntries(['front','back'].map(key=>[key,{wall:r.parts[key].result.wall}]))}
  }:null,targets:[front.wall.target,r.parts.back.result.wall.target],rear:m.out.ashe.rearW0,
    blocked:r.blocked,warning:r.warning,
    walls:d.regions?['front','back'].map(key=>{
      const {regions,review,belowTarget,accepted}=r.parts[key].result.wall;
      return {regions,review:{totals:review.totals,regions:review.regions},belowTarget,accepted};
    }):null,
    local:front.wall.perioral4,self:front.selfIntersection,assembly:r.assembly.pairs,
    below:[front.wall.belowTarget,r.parts.back.result.wall.belowTarget],
    fitReport:d.fitReport?r.fit:null,clearance:r.fit.worst?.distance,extra:m.out.chin?.closed6?.peak});
 };
 const capture=d.audit?'const savedTool6=portTool;globalThis.tools6={};portTool=(...args)=>{const g=savedTool6(...args);globalThis.tools6[args[1]]={v:Array.from(g.v),f:Array.from(g.f)};return g};':'';
 vm.runInThisContext(d.js+'\\n;'+capture+'input6.options=fixture("100").opt;input6.options.rearFdm=d.fdm;job105({data:input6});',{
  filename:'Mogusha-worker.js',importModuleDynamically:vm.constants.USE_MAIN_CONTEXT_DEFAULT_LOADER
 });`;
 const worker=new Worker(script,{eval:true,workerData:{fitReport:process.argv.includes('--fit'),
  regions,fdm,audit:!!auditDir,url:new URL('../../Mogusha.html',import.meta.url).href,js:probe.source(get),
  input:{s:state,master,wasm:get('studio-wasm'),fit:{width:null,length:null,dy:0,lining:null}}
 }});
 return new Promise((resolve,reject)=>{
  worker.once('error',reject);
  worker.once('message',r=>{worker.terminate();r.error?reject(Error(r.error)):resolve(r)});
 });
}

// Intersect rays parallel to Y through actual preview vertices. Use the
// outermost hit, including any duplicate layer that covers the lips.
function compare(stl,m){
 const bytes=new DataView(stl.buffer,stl.byteOffset,stl.byteLength);
 const nf=bytes.getUint32(80,true);
 assert.equal(bytes.byteLength,84+50*nf);
 const p=skin.geo.attributes.position.array, bins=new Map(), hits=new Map();
 const bin=(x,z)=>Math.floor(x)*512+Math.floor(z);
 let inward=0,outward=0;
 for(let k=0;k<skin.N*3;k+=3){
  const delta=p[k+1]-skin.points[k+1];
  if(Math.abs(delta)<.002)continue;
  const b=bin(p[k],p[k+2]);
  if(!bins.has(b))bins.set(b,[]);
  bins.get(b).push(k);hits.set(k,Infinity);
  inward=Math.max(inward,delta);outward=Math.max(outward,-delta);
 }
 const f=i=>bytes.getFloat32(i,true);
 for(let i=96;i<bytes.byteLength;i+=50){
  const x=f(i),y=f(i+4),z=f(i+8);
  if(y>-50||Math.abs(x)>m.a+20||Math.abs(z+m.cy)>38)continue;
  const u=f(i+12),v=f(i+16),w=f(i+20),r=f(i+24),s=f(i+28),t=f(i+32);
  const det=(u-x)*(t-z)-(r-x)*(w-z);
  if(Math.abs(det)<1e-10)continue;
  for(let a=Math.floor(Math.min(x,u,r));a<=Math.max(x,u,r);a++)
  for(let b=Math.floor(Math.min(z,w,t));b<=Math.max(z,w,t);b++){
   const pts=bins.get(bin(a,b));if(!pts)continue;
   for(const k of pts){
    const dx=p[k]-x,dz=p[k+2]-z;
    const h=(dx*(t-z)-dz*(r-x))/det,j=((u-x)*dz-(w-z)*dx)/det;
    if(h>=-1e-7&&j>=-1e-7&&h+j<=1.0000001)
     hits.set(k,Math.min(hits.get(k),y+h*(v-y)+j*(s-y)));
   }
  }
 }
 let error=0;
 for(const [k,y] of hits)error=Math.max(error,Math.abs(p[k+1]-y));
 assert(inward>.1&&outward>.1&&hits.size>100);
 assert(error<.005,'outer lip mismatch (mm) '+error);
 return {samples:hits.size,error,inward,outward};
}

const only=process.env.P6_CASE;
if(only)assert(cases.some(([id])=>id===only),'unknown P6_CASE');
for(const [id,mouth,lips] of cases){
 if(only && id!==only)continue;
 const s=empty();s.mouth.splice(0,5,...mouth);if(lips)s.lip4=lips.slice();
 editor.updateMesh(s);skin.refresh(s,0);
 api.sculpt104(api.pos,s,0);assert.deepEqual(api.pos,editor.pos);
 const original=api.pos.slice(),m=api.spec(s),v=api.pos.slice(0,3*api.nv);
 const patch=api.closedPatch6(v,m);
 const coupon=api.shutPanel(s,false);
 assert(!coupon.unsafe);api.audit(coupon.plate);
 for(const smooth of [true,false]){
  const outer=api.refineFace04(v,s,true,patch,smooth);
  api.audit(outer);
  const match=compare(api.binary(outer),m);
  if(smooth)console.log(id,'uncut',match);
 }
 assert.deepEqual(original,api.pos);
 if(full||prefix){
  let bytes;
  if(full){
   const r=await fabricate(s,original);
   assert.deepEqual(r.targets,[3,fdm?2:3]);
   assert.equal(r.rear.backTargetMm,fdm?2:3);
   assert.equal(r.rear.id.endsWith('-back-FDM2'),fdm);
   if(r.fitReport)console.log(id,'fit',JSON.stringify(r.fitReport));
   if(regions)r.walls.forEach((wall,i)=>reportRegions(id,i?'back':'front',wall));
   assert(!r.blocked&&r.self.complete&&!r.self.potentialPairs);
   assert(r.assembly.every(p=>p.ok&&p.empty));
   assert(r.local.accepted>0&&!r.local.below);
   assert(Number.isFinite(r.extra)&&r.extra>=0&&r.extra<=1.6,'missing closed support report');
   console.log(id,'wall',r.local.minimum,'warning',r.warning,'below (front/back)',r.below,
               'clearance',r.clearance,'extra',r.extra);
   bytes=r.bytes;
   if(auditDir){
    writeFileSync(join(auditDir,'front.stl'),bytes,{flag:'wx'});
    writeFileSync(join(auditDir,'back.stl'),r.neckAudit.back,{flag:'wx'});
    writeFileSync(join(auditDir,'results.json'),JSON.stringify(r.neckAudit.results),{flag:'wx'});
   }
  }else bytes=readFileSync(prefix+'-'+id+'.stl');
  console.log(id,'STL',compare(bytes,m));
 }
}
