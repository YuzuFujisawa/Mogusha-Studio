const asheDialog=$('whole'),asheResult=$('asheResult');
let disposeAshe=null,exploded=false;
function clearAshe(){
 disposeAshe?.();disposeAshe=null;asheResult.replaceChildren();asheResult.hidden=true;
 $('couponNote').hidden=true;$('couponNote').textContent='';
 $('quickQA').replaceChildren();$('run4').hidden=false;$('qaMore').open=false;
}
function syncAshe(){
 $('run4').hidden=!!meshOutput||working4;
 $('run4').textContent='生成艾希式拆件';
 $('overview').textContent=presets[state.index].name+' · '+(state.mouth[1]?variants[state.oral]+' · 含口腔 3 件':'闭口 · 2 件');
 if(!state.show||$('run4').disabled)$('browSettings').open=true;
}
function showAshe(out){
 const a=out.ashe,r=current.fit,short=r.worst.distance;
 asheResult.hidden=false;
 const host=document.createElement('div');asheResult.append(host);
 disposeAshe=mountAsheViewer(host,out,exploded);
 const result=$('quickQA');
 const line=(text,warn=false)=>{
  const p=document.createElement('p');p.textContent=text;if(warn)p.className='attention';result.append(p);
 };
 const where=r.mode==='diameters'?'自填头型':'58 cm 模拟';
 line(where+' · '+(r.crossings?'截圈可能穿壳':`裸壳净空 ${fmt(short,2)} mm / 目标 20 mm`),r.crossings||short<20);
 const low=k=>current.parts[k].result.wall.belowTarget;
 line(`低于 3 mm 的读数：前脸 ${low('front')}，后壳 ${low('back')}。`+(a.supportedSmile?'平牙下巴已加强，仍需复核上唇。':''),low('front')+low('back')>0);
 line(`锁扣座中心深 ${fmt(a.mounts[0].centerDepth,2)} mm。未计入螺母及螺杆占位，需实物试配。`);
 $('couponNote').hidden=false;
 $('couponNote').textContent=out.coupons?'可先试印一侧锁扣座、顶槽和一侧磁铁槽。每组配对打印。':'未生成五金试片：'+out.couponError;
}
$('coupons3018').onclick=()=>{
 if(!canExport()||!meshOutput.coupons)return;
 try{download('Ashe-3018-W0-hardware-samples.zip',meshOutput.coupons)}
 catch(e){$('couponNote').textContent='试片下载失败：'+e.message}
};
const ordinaryOpen=$('fullBuild').onclick;
function openAshe(split){
 if(working4)return;
 exploded=split;ordinaryOpen();asheDialog.scrollTop=0;
 if(!$('run4').disabled)$('run4').click();
}
$('fullBuild').onclick=()=>openAshe(false);
$('asheStart').onclick=()=>openAshe(true);
asheDialog.addEventListener('close',()=>{if(!working4)reset()});
