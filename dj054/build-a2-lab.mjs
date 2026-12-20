// Build from the frozen preview, never in place. The editor keeps its normal fast mesh.
import {readFileSync,writeFileSync} from 'node:fs';
import {Script} from 'node:vm';
import {adapt,supportTrial} from '../handoff/v11.1/audit/shared.mjs';
const file=name=>new URL(name,import.meta.url);
const read=name=>readFileSync(file(name),'utf8').replaceAll('\r\n','\n');
let s=read('../V11.1-Preview.html');
function change(text,a,b,n=1){
  if(text.split(a).length!==n+1)throw Error('Unexpected baseline: '+a.slice(0,75));
  return text.replaceAll(a,()=>b);
}
const edit=(...args)=>s=change(s,...args);
const block=id=>s.match(new RegExp(`<script id="${id}" type="text/plain">([\\s\\S]*?)</script>`))[1];
const old=block('print105-model');
let w=supportTrial(adapt(old,true));
const model=(...args)=>w=change(w,...args);
model(' const fade=t=>t<=0?0:', ' if(s.sharedLab){\n const fade=t=>t<=0?0:');
model(' widen104(dest,mm);',' }\n widen104(dest,mm);');
model('const dims=size(standard,nv)','const dims=size(s.sharedLab?standard:v,nv)');
model('const live=size(v,nv),deltaHeight=', 'if(s.sharedLab){const live=size(v,nv),deltaHeight=');
model(' meta.neckProfile=profile;', '} meta.neckProfile=profile;');
model('if(Math.abs(X)>A||Math.abs(T-m.cy+B*(X/A)**2)>H){','if(s.supportLab&&(Math.abs(X)>A||Math.abs(T-m.cy+B*(X/A)**2)>H)){');
model(' if(s.oral!==4||s.face.join()', ' if(s.supportLab){\n if(s.oral!==4||s.face.join()');
model(' let outer=refined?', ' }\n let outer=refined?');
w+='\n'+read('rim111.js')+'\n'+read('lab111-worker.js');
edit(old,w);
edit('  sculpt104(pos,s);\n  const out=headBuild(K,s,progress,o.smooth,o.nose,o.chin,o.insertBack,o.detail,o.bevel,o.reduce,!!o.ashe,!!o.a2,!!o.deep111);',
     '  const out=buildLab111(K,s,progress,o);');
edit('mogusha:v111:trial','mogusha:v111:lab1');
edit("const sources=['mogusha:v11:1'", "const sources=['mogusha:v111:trial','mogusha:v11:1'");
edit('V11.1 · 艾希式 A2 试验','V11.1 · A2 装配实验室');
edit('11.1-Ashe-A2','11.1-A2-Lab1',2);
edit('整壳 · STL 打印中心 V11.1','STL 打印中心 · A2 实验室');
for(const id of ['studio-app','studio-print-ui','print105-model','printQA-worker-source'])new Script(block(id),{filename:id});
writeFileSync(file('../V11.1-A2-Lab.html'),s);
