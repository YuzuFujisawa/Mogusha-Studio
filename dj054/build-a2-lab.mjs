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
w+='\n'+read('lab111-eligibility.js')+'\n'+read('rim111.js')+'\n'+read('lab111-worker.js');
edit(old,w);
edit('  sculpt104(pos,s);\n  const out=headBuild(K,s,progress,o.smooth,o.nose,o.chin,o.insertBack,o.detail,o.bevel,o.reduce,!!o.ashe,!!o.a2,!!o.deep111);',
     '  const out=buildLab111(K,s,progress,o);');
edit('mogusha:v111:trial','mogusha:v111:lab1');
edit("const sources=['mogusha:v11:1'", "const sources=['mogusha:v111:trial','mogusha:v11:1'");
edit('V11.1 · 艾希式 A2 试验','V11.1 · A2 装配实验室');
edit('11.1-Ashe-A2','11.1-A2-Lab1',2);
edit('整壳 · STL 打印中心 V11.1','STL 打印中心 · A2 实验室');
edit('id="asheStart" type="button">一键拆件','id="asheStart" type="button">A2 拆件');
edit(" if(on&&!$('run4').disabled)$('run4').click();", " if(on)$('asheInfo').textContent='选择配对方式，再生成实际网格';");
edit('</style><body><main>',read('lab111.css')+'</style><body><main>');
edit('<button type="button" id="asheQuick">',read('lab111-panel.html')+'<button type="button" id="asheQuick">');
edit('function syncAshe(){',read('lab111-eligibility.js')+'\n'+read('lab111-ui.js')+'\nfunction syncAshe(){');
edit(' style111.disabled=working4;', ' style111.disabled=working4;syncLab(a2);');
edit(' options={side104:state.side104??0,',' options={...labFlags(),side104:state.side104??0,');
edit(" $('fit103-position').textContent=fitPosition103(Number(fitY.value));", " $('fit103-position').textContent=fitPosition103(Number(fitY.value));syncLab(isAshe&&style111.value!=='1');");
edit("reset();clear4();$('msg4').textContent='打印设置已改变", "reset();clear4();syncAshe();$('msg4').textContent='打印设置已改变");
edit("download((options.a2?", "download(labName(options)+(options.a2?");
edit("download(options.ashe?(options.a2?", "download(labName(options)+(options.ashe?(options.a2?");
edit("+options.side104+'-fit.zip':'DJ054-fit.zip',zip4)","+options.side104+'-fit.zip':'DJ054-fit.zip'),zip4)");
edit("  files['Ashe-interface.json']=",`  if(out.ashe.lab){
   const x=out.ashe.lab;
   info.push('A2 装配试验 L1 · '+(x.shared?'标准后壳 '+x.rear:'专属配对壳')+' · 后颈修边 '+x.rimMm+' mm · 大笑平牙补厚 '+(x.support?'开':'关'));
   if(x.shared)info.push('仅复核同编号的后壳，不与旧版或其他侧宽混用。实际孔槽和树脂公差需试装。');
  }
  files['Ashe-interface.json']=`);
edit(' const div=document.createElement(\'div\');asheResult.append(h,p,div);',` const div=document.createElement('div');asheResult.append(h,p,div);
 if(a.lab){
   const l=a.lab,b=document.createElement('p');b.id='labResult';
   b.textContent=[l.shared?'标准后壳 '+l.rear:'专属配对后壳',l.rimMm?'后颈修边 1.2 mm':'原颈缘',...(l.support?['大笑平牙已补厚']:[])].join(' · ');
   asheResult.insertBefore(b,div);
 }`);
edit('  show(result);',`  show(result);
  if(out.ashe?.lab){
   const l=out.ashe.lab;
   row('装配试验 · 需试印',[
    l.shared?'共壳编号 '+l.rear+'。耳侧轮廓可能改变，主编辑器仅显示原造型。':'本次为专属配对壳。',
    ...(l.rimMm?['后颈内缘退让 1.2 mm，切缘仍需检查。']:[]),
    ...(l.support?['已在下巴、鼻下和嘴角增加内壁材料。上唇和口腔粘合面仍需复核。']:[]),
    '前后位置只影响截圈试算，不会生成内衬或移动头壳。'
   ],'warn');
  }`);
edit('yaw = [.22,1.10','yaw = [0,1.10');edit('pitch = [.09,.19','pitch = [0,.19');
edit('    select(1);','    select(0);');
for(const id of ['studio-app','studio-print-ui','print105-model','printQA-worker-source'])new Script(block(id),{filename:id});
writeFileSync(file('../V11.1-A2-Lab.html'),s);
