let isAshe=false,disposeAshe=null;
const asheDialog=$('whole'),asheMode=$('asheMode'),asheResult=$('asheResult'),infoA=$('asheInfo');
function clearAshe(){
 if(disposeAshe)disposeAshe();disposeAshe=null;asheResult.replaceChildren();asheResult.hidden=true;
 infoA.textContent=isAshe?'按本次脸型与壳宽生成 · 前脸连耳，后壳 58 孔':'原版结构 · 保留 23 孔和穿带孔';
}
function syncAshe(){
 asheMode.checked=isAshe;asheDialog.classList.toggle('asheOn',isAshe);
 $('run4').textContent=isAshe?'一键拆件并质检':'生成并检查 STL';
 $('printQA-reduce').disabled=isAshe||working4;
 $('printQA-reduce').closest('label').hidden=isAshe;
 $('asheQuick').disabled=working4||$('run4').disabled;
 if(!working4)infoA.textContent=isAshe?(current&&!current.blocked&&meshOutput?'拆件已生成 · 见下方本次实件与检测结果':$('run4').disabled?$('msg4').textContent:'按当前壳面计算，沿耳后分开 · 58 孔后壳'):'原版结构 · 保留 23 孔和穿带孔';
 if(isAshe)$('overview').textContent=$('overview').textContent.replace('23 个通风孔','58 个通风孔');
}
function showAshe(out){
 const a=out.ashe;asheResult.hidden=false;
 const h=document.createElement('h3');h.textContent='本次实件 · '+(out.insert?'前脸 / 后壳 / 口腔':'前脸 / 后壳');
 const p=document.createElement('p');p.textContent=(a.sideWidth?'每侧 +'+a.sideWidth+' mm':'原宽')+' · 侧孔 '+a.holes.length+' 个 · 配合槽 '+a.slots.length+' 组 · 后壳 '+a.vents+' 孔';
 const div=document.createElement('div');asheResult.append(h,p,div);
 disposeAshe=mountAsheViewer(div,out);
 const note=document.createElement('p');note.textContent='分离距离只用于查看，不改变 STL。请复核配件、孔缘与净空；只用同一包内的前后壳。';asheResult.append(note);
}
const ordinaryOpen=$('fullBuild').onclick;
function openAshe(on){
 if(working4)return;
 isAshe=on;ordinaryOpen();syncAshe();asheDialog.scrollTop=0;
 if(on&&!$('run4').disabled)$('run4').click();
}
$('fullBuild').onclick=()=>openAshe(false);
$('asheStart').onclick=()=>openAshe(true);
$('asheQuick').onclick=()=>$('run4').click();
asheMode.onchange=()=>{isAshe=asheMode.checked;see4();syncAshe()};
asheDialog.addEventListener('close',()=>{if(!working4)reset()});
