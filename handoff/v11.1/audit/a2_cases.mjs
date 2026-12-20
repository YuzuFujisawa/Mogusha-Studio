// Use the built preview's actual job, clean() and binary STL writer, not a port of the fixture.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';

const root=process.argv[2];
if(!root) throw Error('usage: node a2_cases.mjs OUT [case ...]');
const samples=JSON.parse(readFileSync('handoff/v11.1/samples.json','utf8'));
const html=readFileSync('V11.1-Preview.html','utf8');
const src=id=>{
  const m=html.match(new RegExp(`<script id="${id}" type="text/plain">([\\s\\S]*?)</script>`));
  if(!m) throw Error(id);
  return m[1];
};
const ui=src('studio-print-ui');
const worker=['studio-three','studio-compress','studio-model-data','studio-print-core','printQA-worker-source','print105-model']
  .map(src).concat(ui.slice(ui.indexOf('async function job105'),ui.indexOf('const stop105='))).join('\n;\n');
const tests={
  '0':{}, '100':{deep:true}, '114':{deep:true,width:4},
  max:{face:[100,100,100,100]}, min:{face:[-100,-100,-100,-100]},
  eye6:{index:5},
  custom:{face:[16,32,-46,-92]},
  ...Object.fromEntries([0,1,2,3].map(i=>['axis'+i,{face:Array.from({length:4},(_,j)=>i===j?100:0)}]))
};
if(process.argv.includes('118'))tests['118']={deep:true,width:8};
const compile=new Function('module','exports','require','process','input','wasmText','save',worker+`\n;async function runCase({face,index=0,width=0,deep=false},wasm){
  const s=empty(); if(face)s.face=face.slice();s.index=index;s.side104=width;
  const options={smooth:true,nose:true,chin:true,detail:true,bevel:false,reduce:false,ashe:true,a2:true,deep111:deep,insertBack:false};
  await job105({data:{s:clean(s),options,wasm,fit:{width:null,length:null,dy:0,lining:null}}});
}; self.postMessage=m=>save(m,binary);return runCase(input,wasmText)`);
globalThis.self=globalThis;
for(const name of process.argv.length>3 ? process.argv.slice(3) : Object.keys(tests)){
  const input=tests[name];assert(input);
  const dir=join(root,name);mkdirSync(dir,{recursive:true});
  const ref=samples.find(s=>String(s.case_id)===name);
  let done=false;
  const save=(m,binary)=>{
    if(m.error) throw Error(`${name}: ${m.error}`);
    if(!m.out)return;
    const {out,result}=m, hashes={};
    for(const part of ['front','back']){
      const bytes=Buffer.from(binary(out[part]));
      hashes[part]=createHash('sha256').update(bytes).digest('hex');
      if(ref) console.log(name,part,'SHA match:',hashes[part]===ref.parts[part].stlSha256,bytes.readUInt32LE(80));
      writeFileSync(join(dir,part+'.stl'),bytes);
    }
    const info={input,hashes,blocked:result.blocked,warning:result.warning,fit:result.fit.worst,assembly:result.assembly.pairs};
    writeFileSync(join(dir,'worker.json'),JSON.stringify(info,null,2));
    writeFileSync(join(dir,'Ashe-interface.json'),JSON.stringify(out.ashe));
    console.log(name,info.blocked,info.warning,info.fit?.distance,hashes.back.slice(0,12));
    done=true;
  };
  await compile(undefined,undefined,undefined,undefined,input,src('studio-wasm'),save); assert(done);
}
