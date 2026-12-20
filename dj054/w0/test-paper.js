// In-browser QA. Use on a disposable origin with a loaded editor; no user art needed.
// Run await paperW0Test(). It creates a synthetic paired sample and one single image.
async function paperW0Test(){
 const ok=(c,m)=>{if(!c)throw Error(m)},wait=ms=>new Promise(r=>setTimeout(r,ms));
 const c=document.createElement('canvas');c.width=600;c.height=240;const g=c.getContext('2d');
 function iris(x,color){g.beginPath();g.ellipse(x,120,90,105,0,0,7);g.fillStyle=color;g.fill();g.beginPath();g.arc(x-30,84,11,0,7);g.fillStyle='white';g.fill()}
 iris(150,'#ad3460');iris(450,'#395075');
 const orig=state,old=paper,dl=download,group0=group,mode=eyeMode,oldView=[yaw,pitch,pan,center,zoom],stored=localStorage.getItem(autosave),snap=historyList.slice(),index=cursor;
 let params,role;
 try{
  state=empty();setTab(0);$('paperTab').click();
  await paperLoad(paperKey(),'auto',c.toDataURL(),'import');draw();
  ok(paperImage.pair&&paperMeshes.length===2&&paperLayer.visible,'pair');
  function leftColor(i){const s=paperImage.images[i];return s.getContext('2d').getImageData(s.width/2,s.height/2,1,1).data[0]}
  ok(leftColor(0)>leftColor(1),'distinct eyes');
  const ref=JSON.stringify(state),xyz=pos.slice(),pts=JSON.stringify(shape(state).pts);
  for(const [key,value] of [['size',110],['spacing',-3.5],['level',2]]){const el=$('pp-'+key);el.value=value;el.oninput();el.onchange();draw();ok(paper[key]===value,key)}
  $('paperLine').click();ok(!paper.line,'eyeline');$('undo').click();ok(paper.line,'undo');$('redo').click();ok(!paper.line,'redo');
  ok(ref===JSON.stringify(state)&&pts===JSON.stringify(shape(state).pts)&&xyz.every((x,i)=>x===pos[i]),'geometry isolation');
  download=(n,d)=>{if(n==='Mogusha-role.json')role=JSON.parse(d);else params=JSON.parse(d)};
  $('save').click();$('roleW0').click();$('json').click();$('close').click();
  ok(!params.paper&&!params.eyeArtwork&&role.eyeArtwork&&role.paper.spacing===-3.5,'archive boundary');
  $('paperRemove').click();draw();ok(!paperLayer.visible,'remove');
  g.fillStyle='white';g.fillRect(0,0,600,240);iris(300,'#804870');await paperLoad(paperKey(),'auto',c.toDataURL('image/jpeg'),'import');draw();
  ok(!paperImage.pair&&paperMeshes[0].src===paperMeshes[1].src,'single');
  await importRole(role);for(let i=0;i<30&&!paperImage;i++)await wait(60);draw();
  ok(paperImage?.pair&&paper.size===110&&!paper.line&&paper.level===2,'role');
  $('paperZero').click();ok(paper.size===100&&paper.line&&paper.spacing===0,'reset');
  for(const w of [-100,0,100])for(let i=0;i<6;i++){
   state.index=i;state.face.fill(w);state.styles[i].v.fill(w);refresh();draw();
   ok(paperLayer.visible&&paperMeshes.every(m=>m.print.geometry.attributes.uv.array.every(Number.isFinite)),'finite UV');
   ok(shape(state).pts.every(([x,t])=>paperSurface(x,t)!=null),'surface');
  }
  await importRole({...params,side104:8});draw();ok(!paperLayer.visible&&state.side104===0,'legacy W0');
  return {result:'pass',eyes:6,poses:18,gl:rend.getContext().getError()};
 }finally{
  state=orig;download=dl;restorePaper(old);historyList=snap;cursor=index;eyeMode=mode;setTab(group0);[yaw,pitch,pan,center,zoom]=oldView;
  if(stored===null)localStorage.removeItem(autosave);else localStorage.setItem(autosave,stored);collectPaper();refresh();
 }
}
