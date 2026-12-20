// Run the standalone page's actual worker and retain its serialized meshes outside the checkout.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {cases} from '../handoff/v11.1/audit/shared.mjs';
const [dir,...names]=process.argv.slice(2);
const read=name=>readFileSync(new URL(name,import.meta.url),'utf8').replaceAll('\r\n','\n');
const page=read('../V11.1-A2-Lab.html');
const src=id=>page.match(new RegExp(`<script id="${id}" type="text/plain">([\\s\\S]*?)</script>`))[1];
const ui=src('studio-print-ui');
const code=['studio-three','studio-compress','studio-model-data','studio-print-core','printQA-worker-source','print105-model']
 .map(src).concat(ui.slice(ui.indexOf('async function job105'),ui.indexOf('const stop105='))).join('\n;\n');
const base=read('qa111.html').split('let deep111=id>=100;')[1].split('const send=postMessage')[0];
if(!base)throw Error('qa111.html fixture not found');
const run=new Function('module','exports','require','process','input','wasm','save',code+`
function baseline(id){let deep111=id>=100;${base}return {s,opt}}
const {s,opt}=baseline(input.id);
if(input.sample){const t=input.sample;s.face=t.face.slice();s.index=t.index||0;s.side104=t.width;
 if(t.oral){s.oral=t.oral;s.mouth=[34,96,46,0,66,16,30]}}
Object.assign(opt,input.flags);self.postMessage=m=>save(m,binary,s,opt);
return job105({data:{s:clean(s),options:opt,wasm,fit:{width:null,length:null,dy:0,lining:null}}})`);
globalThis.self=globalThis;
for(const name of names){
 const [part,key]=name.split('-');
 const sample=part==='fixed'?cases[key]:null;
 if(part==='fixed'&&!sample)throw Error('unknown case '+key);
 const flags={rimLab:!['old','plain'].includes(part),sharedLab:!!sample,supportLab:part==='support'||(part==='fixed'&&key==='teeth')};
 const input={id:sample?118:Number(key),sample,flags};
 const dest=join(dir,name);mkdirSync(dest,{recursive:true});let done=false;
 const save=(m,binary,s,opt)=>{
  if(m.error)throw Error(name+' '+m.error);
  if(!m.out)return;
  const {out,result:r}=m,hashes={},parts={};
  for(const [k,p] of Object.entries(r.parts)){
   const b=Buffer.from(binary(out[k]));writeFileSync(join(dest,k+'.stl'),b);
   hashes[k]=createHash('sha256').update(b).digest('hex');
   const a=p.result;parts[k]={triangles:a.triangles,accepted:a.wall.accepted,low:a.wall.belowTarget,minimum:a.wall.minimumSample,
    boundary:a.edges.boundary,nonManifold:a.edges.nonManifold,zero:a.faces.zeroArea,components:a.components.count,
    self:a.selfIntersection.potentialPairs,complete:a.selfIntersection.complete};
  }
  const info={input:s,options:opt,hashes,parts,blocked:r.blocked,warning:r.warning,assembly:r.assembly.pairs,fit:r.fit.worst.distance,lab:out.ashe?.lab,rim:out.ashe?.rearRim};
  writeFileSync(join(dest,'worker.json'),JSON.stringify(info,null,1));
  writeFileSync(join(dest,'Ashe-interface.json'),JSON.stringify(out.ashe));
  console.log(name,r.blocked,r.warning,parts.back,hashes.back.slice(0,12),info.rim);
  done=true;if(r.blocked)process.exitCode=1;
 };
 try{await run(undefined,undefined,undefined,undefined,input,src('studio-wasm'),save);if(!done)throw Error(name+' incomplete')}
 catch(e){console.error(e.message);process.exitCode=1}
}
