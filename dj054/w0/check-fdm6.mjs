// Node 24. Run the built page's production worker, STL and ZIP exporters.
// DOM controls and the final download sink are simulated. No files written.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {Worker} from 'node:worker_threads';
import {block,read,span} from '../ashe3018-model.mjs';
import probe from './probe.js';

const page=read('../Mogusha.html'),get=id=>block(page,id);
const ui=get('studio-print-ui'),app=get('studio-app');
assert.match(page,/id="resin6" checked/);
assert.match(page,/id="fdm6">FDM · 2 mm/);
assert.match(ui,/options=\{rearFdm:\$\('fdm6'\).checked/);
const handler=span(ui,"$('rearProcess6').onchange=","reportButton.onclick=");
const switchMode=new Function('busy','disabled',`
 let working4=busy,cleared=0,runs=0,stops=0;
 const asheDialog={open:true},stop105={click(){stops++;queueMicrotask(()=>working4=false)}};
 const reset=()=>cleared++,see4=()=>{},run={disabled,click(){runs++}},field={};
 const $=id=>id==='run4'?run:field;
 ${handler}
 return field.onchange().then(()=>[stops,cleared,runs]);
`);
assert.deepEqual(await switchMode(true,false),[1,1,1]);
assert.deepEqual(await switchMode(false,false),[0,1,1]);
assert.deepEqual(await switchMode(false,true),[0,1,0]);

const exports6=[
 'const J=JSON.stringify;',
 span(app,'function fullFiles04','async function solidKernel04'),
 span(ui,'function reportFor(','// Runs as a classic worker.'),
 `const options=input.opt,buttons=[],downloads=[];
 const document={createElement:()=>({})},exportsBox={replaceChildren(){buttons.length=0},append:b=>buttons.push(b)};
 let meshOutput,modelState,ready=false;
 const canExport=()=>ready,download=(name,bytes)=>downloads.push({name,bytes});
 self.postMessage=m=>{
  if(m.phase)return;
  if(!m.out)return send6(m);
  try{
   const {out,result}=m;
   if(result.blocked)throw Error("preflight blocked");
   const report=reportFor('review-required',result);
   setupExports(out,input.state);
   for(const b of buttons)b.onclick();
   if(downloads.length)throw Error('download before acknowledgement');
   ready=true;
   for(const b of buttons)b.onclick();
   const files=fflate.unzipSync(fullFiles04(input.state,out,options,report));
   const json=name=>JSON.parse(fflate.strFromU8(files[name]));
   const singles=downloads.map(({name,bytes})=>{
    const k=name.split('-').at(-1);
    if(!files[k]||files[k].length!==bytes.length||bytes.some((b,i)=>b!==files[k][i]))
     throw Error('ZIP differs from '+name);
    return name;
   });
   const rows=Object.fromEntries(Object.entries(result.parts).map(([k,{result:p}])=>[k,{
    triangles:p.triangles,volume:p.signedVolume,target:p.wall.target,median:p.wall.median,
    low:p.wall.belowTarget,opposing:p.wall.review?.totals.opposing
   }]));
   send6({rows,singles,targets:json('preflight.json').settings.shellTargets,
    profile:json('print-settings.json').rearFdm,meta:json('Ashe-interface.json'),
    assembly:result.assembly.pairs,seat:result.audit4.minWall,
    front:files['front.stl'],insert:files['insert.stl'],back:files['back.stl']});
  }catch(e){send6({error:e.stack})}
 };
 const master=base.slice();
 sculpt104(master,input.state,0);
 job105({data:{s:input.state,master,options,wasm:wasm6,fit:{width:null,length:null,dy:0,lining:null}}});`
].join('\n;\n');
async function run(id,fdm){
 const js=probe.source(get)+'\n;const input=fixture('+JSON.stringify(id)+');input.opt.rearFdm='+fdm+';\n'+exports6;
 const w=new Worker(`
 const {parentPort,workerData:d}=require('node:worker_threads'),vm=require('node:vm');
 globalThis.self=globalThis;globalThis.location={href:d.url};
 globalThis.module=globalThis.exports=undefined;
 globalThis.wasm6=d.wasm;globalThis.send6=m=>parentPort.postMessage(m);
 vm.runInThisContext(d.js,{filename:'Mogusha-worker.js',importModuleDynamically:vm.constants.USE_MAIN_CONTEXT_DEFAULT_LOADER});
 `,{eval:true,workerData:{js,wasm:get('studio-wasm'),url:new URL('../../Mogusha.html',import.meta.url).href}});
 try{
  const r=await new Promise((resolve,reject)=>{w.once('error',reject);w.once('message',resolve)});
  if(r.error)throw Error(r.error);
  assert.deepEqual(r.targets,{front:3,back:fdm?2:3});
  assert.equal(r.profile,fdm);
  assert.equal(r.rows.front.target,3);
  assert.equal(r.rows.back.target,r.targets.back);
  assert(Math.abs(r.rows.back.median-r.targets.back-.15)<.05);
  assert.equal(r.singles.length,r.insert?3:2);
  assert(r.singles.some(n=>n.endsWith('-back.stl')&&n.includes('-back-FDM2')===fdm));
  assert(r.assembly.every(p=>p.ok&&p.empty));
  assert(r.seat>=3&&r.meta.holes.length===8&&r.meta.portCenters.length===58);
  console.log(id,fdm?'FDM':'resin',r.rows,'seat',r.seat);
  return r;
 }finally{await w.terminate()}
}
// Face order may change during Booleans. Compare oriented XYZ triples,
// allowing cyclic rotations but never a flipped winding or an epsilon.
function geometry(bytes){
 const b=Buffer.from(bytes.buffer,bytes.byteOffset,bytes.byteLength),faces=[];
 for(let i=96;i<b.length;i+=50){
  const a=b.toString('hex',i,i+12),c=b.toString('hex',i+12,i+24),d=b.toString('hex',i+24,i+36);
  faces.push([a+c+d,c+d+a,d+a+c].sort()[0]);
 }
 const h=createHash('sha256');
 for(const f of faces.sort())h.update(f);
 return h.digest('hex');
}
for(const id of (process.argv.length>2?process.argv.slice(2):['100','grin5'])){
 const a=await run(id,false),b=await run(id,true);
 for(const key of ['front','insert'])if(a[key]||b[key])assert.equal(geometry(a[key]),geometry(b[key]),key);
 for(const k of ['mounts','holes','slots','portCenters','ventAxes','plane','neckProfile'])
  assert.deepEqual(a.meta[k],b.meta[k],k);
 assert(b.rows.back.volume<a.rows.back.volume);
 console.log(id,'front, insert, hardware, vents, neckline, package and single exports checked');
}
