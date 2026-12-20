const labRim=$('labRim'),labShared=$('labShared'),labSupport=$('labSupport');
function labFlags(){return {rimLab:labRim.checked,sharedLab:labShared.checked,supportLab:labSupport.checked}}
function syncLab(a2){
 $('lab111').hidden=!a2;
 const active=id=>$('printQA-'+id).checked;
 const deep=a2&&style111.value==='3',width=state.side104||0;
 const normal=['smooth','detail','nose','chin'].every(active)&&!active('insert');
 const shared=deep&&normal&&width===8;
 $('labWidth').textContent=width?'每侧 +'+width+' mm':'原宽';
 $('sharedHint').textContent=!deep||width!==8?'仅适用参考深底 +8 mm。可用上方按钮切换。':
   !normal?'需开启光顺、细分、鼻部和下巴补厚，关闭口腔背面补厚。':'耳侧轮廓会随接口调整。请以生成后的实件为准，勿与旧壳混装。';
 const support=deep&&[4,8].includes(width)&&normal&&supportsSmile111(state);
 $('supportHint').textContent=support?'仅用于当前大笑平牙样例。仍需核对上唇和粘合间隙。':'仅限指定大笑平牙参数，需深底 +4 或 +8 mm 与默认表面设置。';
 for(const [el,valid] of [[labRim,a2],[labShared,shared],[labSupport,support]]){
  if(!valid)el.checked=false;
  el.disabled=working4||!valid;
 }
 $('labSummary').textContent=[labShared.checked?'深底共壳':'专属配对',labRim.checked?'后颈已选修边':'原颈缘',
   ...(labSupport.checked?['平牙补厚']:[]),fitPosition103(Number(fitY.value))+' 试算'].join(' · ');
}
function useLabPreset(smile){
 if(working4)return;
 if(smile){
  state=empty();state.index=4;state.oral=4;state.face=[16,32,-46,-92];state.mouth=[34,96,46,0,66,16,30];fit=null;
 }
 state.side104=8;commit();
 style111.value='3';
 for(const id of ['smooth','detail','nose','chin','insert'])$('printQA-'+id).checked=id!=='insert';
 labRim.checked=labShared.checked=true;labSupport.checked=smile;
 fitY.value='8';see4();changeFit103();syncAshe();
}
$('labPreset').onclick=()=>useLabPreset(false);
$('labSmile').onclick=()=>useLabPreset(true);
for(const el of [labRim,labShared,labSupport])el.onchange=()=>{if(!working4)see4()};
function labName(o){
 if(!o.a2)return '';
 return 'Lab1-'+(o.sharedLab?'Shared-':'Pair-')+(o.rimLab?'R12-':'R0-')+(o.supportLab?'Smile-':'');
}
