// Never copy paper image data. Keep the geometry of each face on this device.
const variants76=[null,null];
function switch76(next,reset=false){
 const here=state.model76||0;
 if(!reset&&next===here)return;
 if(!reset){
  variants76[here]=J(state);
  try{localStorage.setItem(autosave+':face:'+here,variants76[here])}catch{}
 }
 let restored;
 if(!reset)try{
  const raw=variants76[next]||localStorage.getItem(autosave+':face:'+next);
  if(raw){const v=clean(JSON.parse(raw));if((v.model76||0)===next)restored=v}
 }catch{}
 state=restored||(next?reference76():empty());
 fit=null;eyeMode=0;bank53=0;
 setTab(0);commit();
 flash((reset?'已还原':restored?'已恢复':'已切换到')+(next?'参考脸':'原版脸')+' · 可撤销');
}
$('ref76').onclick=()=>switch76(1);
$('old76').onclick=()=>switch76(0);
$('restore76').onclick=()=>switch76(state.model76||0,true);

$('guard76').onclick=()=>{
 if(state.guard76)delete state.guard76;
 else state.guard76=1;
 fit=null;commit();
 flash((state.guard76?'已保护扣座':'已恢复原联动')+' · 前后壳须成套导出');
};
