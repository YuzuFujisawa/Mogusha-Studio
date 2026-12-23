// Never copy paper image data. Keep the geometry of each face on this device.
const variants76=[null,null,null,null];
function switch76(next,reset=false){
 const here=family77(state);
 if(!reset&&next===here)return;
 if(!reset){
  variants76[here]=J(state);
  try{localStorage.setItem(autosave+':face:'+here,variants76[here])}catch{}
 }
 let restored;
 if(!reset)try{
  const raw=variants76[next]||localStorage.getItem(autosave+':face:'+next);
  if(raw){const v=clean(JSON.parse(raw));if(family77(v)===next)restored=v}
 }catch{}
 state=restored||(next?reference76(next):empty());
 fit=null;eyeMode=0;bank53=0;
 setTab(group===2?2:0);commit();
 flash((reset?'已还原':restored?'已恢复':'已切换到')+['原版脸','少女','御姐','萝莉'][next]+' · 可撤销');
}
$('mature77').onclick=()=>switch76(2);
$('round77').onclick=()=>switch76(3);
$('ref76').onclick=()=>switch76(1);
$('old76').onclick=()=>switch76(0);
$('restore76').onclick=()=>switch76(family77(state),true);

$('guard76').onclick=()=>{
 if(state.fair77)return;
 if(state.model76){
  state.guard76=1;state.fair77=1;state.contour.fill(0);
  fit=null;setTab(2);commit();
  flash('已升级侧脸，旧轮廓已重置 · 可撤销 · 请成套导出');
  return;
 }
 if(state.guard76)delete state.guard76;
 else state.guard76=1;
 fit=null;commit();
 flash((state.guard76?'已保护扣座':'已恢复原联动')+' · 前后壳须成套导出');
};
