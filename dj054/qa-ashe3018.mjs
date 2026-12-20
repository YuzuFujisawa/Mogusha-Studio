// Use the in-memory geometry during development; use the finished page for acceptance.
import {writeFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {geometry,read,block,span} from './ashe3018-model.mjs';
const [dir,...names]=process.argv.slice(2);
const page=names[0]==='--model'?(names.shift(),geometry()):read('../V11.1-Ashe-3018.html');
const ui=block(page,'studio-print-ui');
const job=['studio-three','studio-compress','studio-model-data','studio-print-core','printQA-worker-source','print105-model']
 .map(id=>block(page,id)).concat(span(ui,'async function job105','const stop105=')).join('\n;\n');
const fixture=span(read('qa111.html'),'let deep111=id>=100;', 'const send=postMessage');
globalThis.self=globalThis;
const run=new Function('module','exports','require','process','id','wasm','save','rim',job+`
${fixture}
Object.assign(opt,{side104:0,deep111:true,rimLab:rim});
const state=clean(s);
self.postMessage=m=>save(m,binary,state,opt);
return job105({data:{s:state,options:opt,wasm,fit:{width:null,length:null,dy:0,lining:null}}});`);
for(const name of names){
 const dest=join(dir,name);mkdirSync(dest,{recursive:true});let done=false;
 function save(m,binary,state,opt){
  if(m.error)throw Error(m.error);
  if(!m.out)return;
  const {out,result:r}=m,parts={};
  assert.ok(out.coupons,out.couponError);writeFileSync(join(dest,'samples.zip'),out.coupons);
  for(const [k,{result:a}] of Object.entries(r.parts)){
   const b=Buffer.from(binary(out[k]));writeFileSync(join(dest,k+'.stl'),b);
   parts[k]={sha256:createHash('sha256').update(b).digest('hex'),triangles:a.triangles,accepted:a.wall.accepted,low:a.wall.belowTarget,
    boundary:a.edges.boundary,nonManifold:a.edges.nonManifold,zero:a.faces.zeroArea,components:a.components.count,
    self:a.selfIntersection.potentialPairs,complete:a.selfIntersection.complete};
  }
  const info={input:state,options:opt,parts,blocked:r.blocked,warning:r.warning,assembly:r.assembly.pairs,fit:r.fit.worst.distance,support:out.ashe.supportedSmile};
  writeFileSync(join(dest,'worker.json'),JSON.stringify(info,null,1));
  writeFileSync(join(dest,'Ashe-interface.json'),JSON.stringify(out.ashe));
  console.log(name,info.fit,info.support,Object.values(parts).map(v=>[v.triangles,v.low,v.self]),r.blocked);
  assert.equal(state.side104,0);assert.equal(out.ashe.sideWidth,0);assert.equal(r.blocked,false);
  assert.ok(r.assembly.pairs.every(p=>p.ok&&p.volume===0));done=true;
 }
 try{await run(undefined,undefined,undefined,undefined,Number(name.split('-')[0]),block(page,'studio-wasm'),save,!name.endsWith('-raw'));assert.ok(done)}
 catch(e){console.error(name,e.message);process.exitCode=1}
}
