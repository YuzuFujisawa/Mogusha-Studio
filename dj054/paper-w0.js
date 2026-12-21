// Appearance is separate from model state. Only short asset IDs enter undo history.
const PAPER_SAMPLE='@@PRIVATE_EYES@@';
const paperInit=(id='',format='auto')=>({id,format,size:100,spacing:0,level:0,line:true});
let paper=paperInit(),paperImage=null,paperTicket=0,paperReady='',paperFrame='',paperMessage='',paperRecent='';
const paperAssets=new Map(),paperBackup='mogusha:w0:paper:';
function paperRemember(key,data){paperAssets.set(key,data);try{localStorage.setItem(paperBackup+key,data)}catch{paperMessage='图像仅本次可用，请另存角色 JSON'}}
function getPaperData(key){if(!key)return '';if(key==='demo')return PAPER_SAMPLE;if(paperAssets.has(key))return paperAssets.get(key);try{return localStorage.getItem(paperBackup+key)||''}catch{return ''}}
function paperClean(p){
 if(!p||typeof p!=='object')return paperInit();
 const id=typeof p.id==='string'&&/^(demo|p[0-9a-z]{6,40})$/.test(p.id)?p.id:'';
 const num=(k,lo,hi,fallback)=>Number.isFinite(p[k])?clamp(p[k],lo,hi):fallback;
 return {id,format:['pair','single'].includes(p.format)?p.format:'auto',size:Math.round(num('size',50,170,100)),spacing:Math.round(10*num('spacing',-32,32,0))/10,level:Math.round(10*num('level',-16,16,0))/10,line:p.line!==false};
}
function paperKey(){return 'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,9)}
function imageLocal(data){return new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=()=>reject(Error('图片读取失败，请使用 PNG 或 JPG'));i.src=data})}
function canvasW(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
// A projection histogram ignores blank margins. White-backed JPGs are left intact.
function paperScan(img,force){
 const sc=Math.min(1,1024/Math.max(img.width,img.height));const W=Math.round(img.width*sc),H=Math.round(img.height*sc);
 if(Math.min(W,H)<12)throw Error('图片过窄或分辨率不足');
 const c=canvasW(W,H),ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0,W,H);
 const data=ctx.getImageData(0,0,W,H).data,col=new Int32Array(W),mask=new Uint8Array(W*H);
 let solid=0;for(let i=0;i<mask.length;i++)if(data[i*4+3]>30)solid++;
 const alpha=solid<mask.length*.96;
 for(let k=0;k<W*H;k++){
  const j=k*4;if(data[j+3]<36||(!alpha&&Math.min(data[j],data[j+1],data[j+2])>237))continue;
  mask[k]=1;col[k%W]++;
 }
 const rect=(l,r)=>{
  let x0=W,y0=H,x1=-1,y1=-1,total=0;
  for(let x=l;x<r;x++){if(col[x]<Math.max(2,H*.003))continue;for(let i=x;i<mask.length;i+=W){if(!mask[i])continue;const y=(i/W)|0;total++;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}}
  if(total<48||x1-x0<5||y1-y0<5)return null;
  return {x:x0,y:y0,w:x1-x0+1,h:y1-y0+1,total};
 };
 const all=rect(0,W);if(!all)throw Error('没有辨认出眼片，请换一张图片');
 const mid=Math.round(all.x+all.w/2),left=all.x+Math.floor(.32*all.w),right=all.x+Math.ceil(.68*all.w);
 let split=mid,score=Infinity;
 for(let i=left;i<right;i++){
  const weight=col[i]+col[i-1]+col[i+1]+.36*H*Math.abs(i-mid)/all.w;
  if(weight<score){split=i;score=weight}
 }
 if(col[split]>.18*all.h)split=mid;
 const p=rect(0,split),q=rect(split,W);
 const pair=force==='pair'||(force!=='single'&&p&&q&&all.w/all.h>1.34&&Math.min(p.total,q.total)>.20*Math.max(p.total,q.total)&&(col[split]<.2*all.h||all.w/all.h>1.78));
 if(pair&&(!p||!q))throw Error('图片未能分成两只眼，请改用单眼');
 const crop=box=>{
  const kx=img.width/W,ky=img.height/H,ww=box.w*kx,hh=box.h*ky;
  const f=Math.min(1,768/Math.max(ww,hh));const local=canvasW(Math.max(1,Math.round(ww*f)),Math.max(1,Math.round(hh*f)));
  const g=local.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(img,box.x*kx,box.y*ky,ww,hh,0,0,local.width,local.height);return local;
 };
 return {pair:!!pair,images:pair?[crop(p),crop(q)]:[crop(all)]};
}
async function paperLoad(key,format,src,action){
 const ticket=++paperTicket;
 try{
  if(!src)throw Error('未找到本地眼片，请重新导入');
  if(src.length>11000000||!/^data:image\/(png|jpeg|webp);base64,/.test(src))throw Error('眼片格式不支持');
  const image=await imageLocal(src);if(ticket!==paperTicket)return;
  if(image.naturalWidth*image.naturalHeight>32000000)throw Error('图片像素过多，请先裁切');
  const decoded=paperScan(image,format);
  if(action==='import'){
   paperMessage='';if(key!=='demo')paperRemember(key,src);
   paper={...paperInit(key,format),line:paper.line};
  }else if(paper.id!==key||paper.format!==format)return;
  paperImage=decoded;paperReady=key+':'+format;paperFrame='';lastInk='';paperRecent='';
  if(action){state.show=true;filled=true;commit();collectPaper()}else refresh();
 }catch(e){if(ticket===paperTicket){paperRecent='';paperMessage=e.message;syncPaper();if(action)flash(e.message)}}
}
// Preview-only planar prints. Sample the deformed skin, fit a plane behind each
// aperture, and run UVs in orthonormal mm, never scaling image axes separately.
const paperLayer=new T.Group();scene.add(paperLayer);
let paperMeshes=[],paperSurfaceSig='',paperSurface=null,paperSource=null;
function paperActive(s){return !!(paperImage&&paperReady===paper.id+':'+paper.format&&s.show&&filled&&!(compare&&group===0&&eyeMode===3))}
function clearPaperMeshes(){
 for(const p of paperMeshes){paperLayer.remove(p.rim,p.print);p.rim.geometry.dispose();p.print.geometry.dispose();p.rim.material.dispose();p.print.material.mapForRelease.dispose();p.print.material.dispose()}
 paperMeshes=[];paperFrame='';paperSource=null;
}
function printTexture(src){
 const c=canvasW(src.width,src.height),g=c.getContext('2d');g.fillStyle='#f4f5f8';g.fillRect(0,0,c.width,c.height);g.drawImage(src,0,0);
 const t=new T.CanvasTexture(c);t.flipY=false;t.colorSpace=T.SRGBColorSpace;t.anisotropy=2;return t;
}
function paperRebuild(s,pts,box){
 clearPaperMeshes();
 const sig=s.face.join('/');
 if(!paperSurface||paperSurfaceSig!==sig){paperSurface=localEyeSurface(pos,body);paperSurfaceSig=sig}
 const p0=box.x+box.w*.5,t0=box.y+box.h*.5;
 // Sample the actual front triangles along the loop. A limited fit does not change the face.
 const depths=pts.map(([x,t])=>{try{return paperSurface(x,t)}catch{return null}});
 if(depths.some(a=>a==null)){for(let i=0;i<depths.length;i++)if(depths[i]==null)depths[i]=depths.find(a=>a!==null)??-65}
 let xx=0,xt=0,tt=0,xy=0,ty=0;
 const mean=depths.reduce((a,b)=>a+b,0)/depths.length;
 pts.forEach(([x,t],i)=>{x-=p0;t-=t0;const y=depths[i]-mean;xx+=x*x;xt+=x*t;tt+=t*t;xy+=x*y;ty+=t*y});
 const det=xx*tt-xt*xt;
 const slope=clamp((xy*tt-ty*xt)/det,-1.2,1.2),rise=clamp((ty*xx-xy*xt)/det,-.75,.75);
 const baseY=Math.max(...pts.map(([x,t],i)=>depths[i]-slope*(x-p0)-rise*(t-t0)))+3.4;
 const planeY=(x,t)=>baseY+slope*(x-p0)+rise*(t-t0);
 const tris=T.ShapeUtils.triangulateShape(pts.map(([x,t])=>new T.Vector2(x,t)),[]).flat();
 const N=pts.length;
 for(const side of [-1,1]){
  const V=[],W=[],I=[],colors=[],rimColors=[];
  const src=paperImage.images[side===1&&paperImage.pair?1:0];
  pts.forEach(([x,t],i)=>{
   const y=planeY(x,t);V.push(side*x,y,-t);
   const a=x-p0,b=t-t0,scale=1.005;
   W.push(side*(p0+a*scale),depths[i]-.09,-(t0+b*scale),side*x,y+.05,-t);
   const l=i*2,r=((i+1)%N)*2;I.push(l,r,r+1,l,r+1,l+1);
   const sh=.78+.2*clamp((t-box.y)/box.h,0,1);colors.push(sh,sh,sh);
   rimColors.push(.55,.42,.35,.27,.22,.22);
  });
  const geom=(v,c,idx)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(idx);return g};
  const sheet=geom(V,colors,tris);
  sheet.setAttribute('uv',new T.BufferAttribute(new Float32Array(2*N),2));
  const mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{printMap:{value:printTexture(src)}},vertexShader:`attribute vec3 color;varying vec2 at;varying vec3 shade;
    void main(){at=uv;shade=color;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 at;varying vec3 shade;uniform sampler2D printMap;
    void main(){vec3 tex=texture2D(printMap,clamp(at,0.,1.)).rgb;
    if(min(at.x,at.y)<0.||max(at.x,at.y)>1.)tex=vec3(.905,.913,.94);
    gl_FragColor=vec4(tex*shade,1.);
    #include <colorspace_fragment>
    }`});
  mat.mapForRelease=mat.uniforms.printMap.value;
  const print=new T.Mesh(sheet,mat),rim=new T.Mesh(geom(W,rimColors,I),new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
  rim.frustumCulled=print.frustumCulled=false;paperLayer.add(rim,print);
  const ax=new T.Vector3(1,side*slope,0).normalize(),ay=new T.Vector3(0,rise,-1);ay.addScaledVector(ax,-ax.dot(ay)).normalize();
  paperMeshes.push({print,rim,side,ax,ay,p0,t0,planeY,src,box});
 }
 paperSource=paperImage;
}
function paperUpdate(s){
 paperLayer.visible=paperActive(s)&&!sampleView;
 if(!paperLayer.visible){if(!paper.id&&paperMeshes.length)clearPaperMeshes();return}
 const token=JSON.stringify([s.index,s.styles[s.index],s.face]);
 const sliders=paper.size+'/'+paper.spacing+'/'+paper.level;
 if(paperFrame!==token||paperSource!==paperImage){const o=shape(s);paperRebuild(s,o.pts,o.box);paperFrame=token}
 else if(paperRecent===sliders)return;
 paperRecent=sliders;
 for(const p of paperMeshes){
  const {print,side,ax,ay,p0,t0,planeY,src,box}=p;const x=p0-1.2+paper.spacing/2,t=t0-.06*box.h+paper.level;
  const centerPt=new T.Vector3(side*x,planeY(x,t),-t);
  const h=box.w*.74*paper.size/100,w=h*src.width/src.height,dir=!paperImage.pair&&side===1?-1:1;
  const pos=print.geometry.attributes.position,uv=print.geometry.attributes.uv,v=new T.Vector3();
  for(let i=0;i<pos.count;i++){v.fromBufferAttribute(pos,i).sub(centerPt);uv.setXY(i,.5+v.dot(ax)/w*dir,.5+v.dot(ay)/h)}
  uv.needsUpdate=true;
 }
}
function drawPaperInk(pts,box){
 // Preview only. Keep a copy of the exact aperture; all makeup stays outside it.
 const g=brush,N=pts.length,scale=clamp(box.w/51,.67,1.22);
 const loop=a=>{g.beginPath();g.moveTo(...a[0]);for(let i=1;i<a.length;i++)g.lineTo(...a[i]);g.closePath()};
 g.save();
 if(paper.line){
  // The eight anchors keep their semantic order even after sculpting.
  // Arc coordinates run from the inner corner (0) out to the temple (80).
  const side=pts.map(([x,y],i)=>{
   const a=pts[(i+N-3)%N],b=pts[(i+3)%N],u=b[0]-a[0],v=b[1]-a[1],d=Math.hypot(u,v)||1;
   return (height,along=0)=>[x+scale*(v*height+u*along)/d,y+scale*(v*along-u*height)/d];
  });
  const smooth=(i,a,b)=>{const t=clamp((i-a)/(b-a),0,1);return t*t*(3-2*t)};
  const width=i=>i<=80? .17+4.92*smooth(i,2,42)+.68*smooth(i,41,64)-2.5*smooth(i,65,80)
                      : .17+3.1*(1-smooth(i,80,99))+.43*smooth(i,99,118)*(1-smooth(i,129,150));
  const edge=side.map((pt,i)=>pt(width(i)));
  const color=g.createLinearGradient(box.x,0,box.x+box.w,0);
  color.addColorStop(0,'#200d09');color.addColorStop(.31,'#090405');color.addColorStop(.67,'#070405');color.addColorStop(1,'#160706');
  g.fillStyle=color;
  // Rounded joins without mitres at steep corners. The inner path is cut out last.
  g.beginPath();g.moveTo(...edge[0]);
  for(let i=1;i<=N;i++){
   const a=edge[i%N],b=edge[(i+1)%N];g.quadraticCurveTo(...a,(a[0]+b[0])*.5,(a[1]+b[1])*.5);
  }
  g.closePath();g.fill();
  // Small swept accents on the lash line, not a uniform stroke around the iris.
  function flick(i,dir,len,h){
   const a=i-6*dir,b=i+2*dir;
   g.beginPath();g.moveTo(...side[a](width(a)-.7));
   g.quadraticCurveTo(...side[i](width(i)-.05),...side[i](width(i)+h,dir*len));
   g.quadraticCurveTo(...side[i](width(i)-.1,dir*len*.45),...side[b](width(b)-1.9));
   g.lineTo(...pts[i]);g.closePath();g.fill();
  }
  flick(34,-1,3.4,1.5);flick(48,1,5.9,2.45);flick(59,1,5.1,1.85);
  const tip=side[73](8.4,2.25);
  g.beginPath();g.moveTo(...side[60](width(60)-.55));
  g.bezierCurveTo(...side[65](width(65)+.03),...side[70](width(70)+.85),...tip);
  g.bezierCurveTo(...side[78](3.9),...side[87](2.9),...side[97](.14));
  g.lineTo(...pts[80]);g.lineTo(...pts[67]);g.closePath();g.fill();
 }
 // Internal aperture signal consumed by the preview shader, never an STL contour.
 loop(pts);g.fillStyle='#00ff00';g.fill();g.restore();
}
const paperSliders=[['大小','size',50,170,1,100,' %'],['间距','spacing',-32,32,.5,0,' mm'],['上下','level',-16,16,.5,0,' mm']];
function paperWire(){
 for(const [name,key,lo,hi,step,zero,unit] of paperSliders){
  const r=document.createElement('div');r.className='pSlide';r.innerHTML=`<label for="pp-${key}">${name}</label><button type="button" aria-label="减小眼片${name}">−</button><input type="range" id="pp-${key}" min="${lo}" max="${hi}" step="${step}"><button type="button" aria-label="增大眼片${name}">＋</button><button type="button" title="还原此项" aria-label="还原眼片${name}" id="ppVal-${key}"></button>`;
  const [,minus,slider,plus,reset]=r.children;
  const set=(v,save)=>{paper[key]=clamp(v,lo,hi);if(save)commit();else{syncPaper();request()}};
  slider.oninput=()=>set(+slider.value,false);slider.onchange=slider.onpointercancel=commit;
  minus.onclick=()=>set(paper[key]-step,true);plus.onclick=()=>set(paper[key]+step,true);reset.onclick=()=>set(zero,true);$('paperRows').append(r);
 }
 $('paperLine').onchange=()=>{paper.line=$('paperLine').checked;commit()};
 $('paperZero').onclick=()=>{paper=paperInit(paper.id,paper.format);commit()};
 $('paperPick').onclick=()=>$('paperFile').click();
 $('paperFile').onchange=async()=>{
  const file=$('paperFile').files[0];$('paperFile').value='';if(!file)return;
  const id=++paperTicket;paperMessage='读取图片中…';syncPaper();
  try{
   if(file.size>24*1024*1024)throw Error('图片大于 24 MB，请先裁切');
   const url=URL.createObjectURL(file);let source;
   try{source=await imageLocal(url)}finally{URL.revokeObjectURL(url)}
   if(id!==paperTicket)return;
   if(source.width*source.height>32000000)throw Error('图片像素过多，请先裁切');
   const scale=Math.min(1,1540/Math.max(source.width,source.height)),c=canvasW(Math.max(1,Math.round(source.width*scale)),Math.max(1,Math.round(source.height*scale)));
   c.getContext('2d').drawImage(source,0,0,c.width,c.height);
   const src=c.toDataURL('image/png');await paperLoad(paperKey(),'auto',src,'import');
  }catch(e){paperMessage=e.message;syncPaper()}
 };
 $('paperDemo').onclick=()=>paperLoad('demo','auto',PAPER_SAMPLE,'import');
 $('paperRemove').onclick=()=>{++paperTicket;paper=paperInit();paperImage=null;paperReady='';paperRecent='';paperMessage='';clearPaperMeshes();commit()};
}
let lastPaperMini=null;
function syncPaper(){
 const active=group<2&&eyeMode===3,has=!!paperImage&&paperReady===paper.id+':'+paper.format;
 $('paper').hidden=!active;$('measure').parentElement.hidden=active;
 if(!active)return;
 $('paperPick').querySelector('span').textContent=has?'换眼片':'＋ 导入眼片';
 $('paperRemove').hidden=$('paperMini').hidden=!has;
 $('paperDemo').hidden=!PAPER_SAMPLE||has;
 if(has&&lastPaperMini!==paperImage){const g=$('paperMini').getContext('2d');g.clearRect(0,0,124,62);for(let i=0;i<2;i++){let a=paperImage.images[paperImage.pair?i:0],z=Math.min(56/a.width,56/a.height);g.save();g.translate(31+62*i,31);if(!paperImage.pair&&i===1)g.scale(-1,1);g.drawImage(a,-a.width*z/2,-a.height*z/2,a.width*z,a.height*z);g.restore()}lastPaperMini=paperImage}
 $('paperHint').textContent=paperMessage||(!has?'单眼或左右成对，建议透明底 PNG。只在本机处理。':!filled||!state.show?'已隐藏试戴，点上方「显示」或切回实色。':(paperImage.pair?'双眼保留原高光':'单眼左右镜像')+' · 间距正值向外，上下正值向下');
 $('paperLine').checked=paper.line;$('paperLine').disabled=$('paperZero').disabled=!has;
 for(const [name,key,lo,hi,step,zero,unit] of paperSliders){const s=$('pp-'+key),v=paper[key];s.value=v;s.style.setProperty('--pct',(v-lo)*100/(hi-lo)+'%');$('ppVal-'+key).textContent=(v>0&&lo<0?'+':'')+v+unit;for(const el of s.parentNode.querySelectorAll('input,button'))el.disabled=!has}
}
function restorePaper(p){
 ++paperTicket;paperMessage='';paperRecent='';paper=paperClean(p);
 if(!paper.id){paperImage=null;paperReady='';clearPaperMeshes();return}
 if(paperReady===paper.id+':'+paper.format&&paperImage)return;
 paperImage=null;paperReady='';clearPaperMeshes();
 paperLoad(paper.id,paper.format,getPaperData(paper.id));
}
function paperSnapshot(){return {...state,paper:{...paper}}}
async function importRole(data){
 try{
  const got=clean(data),p=paperClean(data.paper);
  if(data.eyeArtwork){
   const src=data.eyeArtwork;
   if(typeof src!=='string'||!/^data:image\/(png|webp|jpeg);base64,/.test(src)||src.length>11000000)throw Error();
   const i=await imageLocal(src);if(i.width*i.height>5000000)throw Error();
   paperScan(i,p.format);p.id=paperKey();paperRemember(p.id,src);
  }
  if(p.id&&!getPaperData(p.id))p.id='';
  migratedPort=data.portStyle!=='B'||J(data.port)!==J(got.port);state=got;fit=null;restorePaper(p);if(p.id)filled=true;
  commit();$('modal').close();flash(data.side104?'已读取草稿，保留原宽':migratedPort?'已读取草稿，旧视窗转为 B 型':'已读取 '+presets[state.index].name+' 草稿');
 }catch{statusText('角色文件格式或图片有误，当前调整已保留。')}
}
function paperArchive(){
 const src=getPaperData(paper.id);
 if(!src){statusText('请先导入眼片');return}
 download('Mogusha-role.json',J({...exportState(),paper:{...paper,id:''},eyeArtwork:src}));
 statusText('角色文件包含眼片，请自行保管。');
}
function savePaperRole(){
 const a=library(),name=$('title').value.trim()||'草稿 '+(a.length+1);
 if(paper.id&&paper.id!=='demo'&&!localPaperSaved(paper.id)){statusText('本机图片存储不足，请使用「角色 JSON（含眼片）」。');return}
 a.unshift({name,data:paperSnapshot()});if(store(a)){$('title').value='';statusText('已另存：'+name+' · 点名称恢复')}
}
function localPaperSaved(id){try{return !!localStorage.getItem(paperBackup+id)}catch{return false}}
function collectPaper(){
 try{
  const live=new Set([paper.id,...library().map(x=>x.data?.paper?.id),...historyList.map(x=>JSON.parse(x).paper?.id)]);
  for(const id of paperAssets.keys())if(!live.has(id))paperAssets.delete(id);
  const auto=JSON.parse(localStorage.getItem(autosave));if(auto?.paper)live.add(auto.paper.id);
  for(let i=localStorage.length-1;i>=0;i--){const k=localStorage.key(i);if(k?.startsWith(paperBackup)&&!live.has(k.slice(paperBackup.length)))localStorage.removeItem(k)}
 }catch{}
}
