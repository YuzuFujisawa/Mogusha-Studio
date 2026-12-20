// A separate download. Intersect the exact audited float32 meshes, retaining
// the assembly coordinate system. Never substitute an idealized socket.
function coupons3018(K,out){
 const meta=out.ashe,n=meta.plane.slice(0,3),trash=[],files={},checks={};
 const keep=m=>{
  trash.push(m);
  if(m.status()!=='NoError'||m.isEmpty())throw Error('试片实体异常');
  return m;
 };
 const body=({v,f})=>keep(new K.Manifold(new K.Mesh({numProp:3,vertProperties:v,triVerts:f,
  faceID:Uint32Array.from({length:f.length/3},(_,i)=>i)})));
 function box({center,axes,limits}){
  const v=[],f=[0,2,3,0,3,1,4,5,7,4,7,6,0,1,5,0,5,4,2,6,7,2,7,3,0,4,6,0,6,2,1,3,7,1,7,5];
  for(let k=0;k<8;k++)for(let i=0;i<3;i++)v.push(axes.reduce((s,u,j)=>s+u[i]*limits[j][(k>>j)&1],center[i]));
  const [x,y,z]=axes.map(t=>new THREE.Vector3(...t));if(x.cross(y).dot(z)<0)f.reverse();
  return body({v:Float32Array.from(v),f:Uint32Array.from(f)});
 }
 try{
  const source={front:body(out.front),back:body(out.back)},cuts={};
  for(const a of meta.mounts){
   cuts[a.side<0?'latch-Xminus':'latch-Xplus']={center:a.origin,axes:[a.along,a.across,a.normal],
    limits:[[-32.11,21.63],[-18.79,18.79],[-6.2,16.2]]};
  }
  for(const [i,s] of meta.slots.entries()){
   const w=s.width/2+4.05,h=s.height/2,d=s.depth+4.32;
   cuts[['magnet-top','magnet-Xminus','magnet-Xplus'][i]]={center:s.center,axes:[s.along,s.across,n],
    limits:[[-w,w],[-h-3.89,h+14.17],[-d,d]]};
  }
  for(const [name,cut] of Object.entries(cuts)){
   const tool=box(cut),pair=[];
   for(const [part,original] of Object.entries(source)){
    const id=name+'-'+part,raw=keep(original.intersect(tool)),mesh=raw.getMesh();
    if(mesh.mergeFromVert?.length)throw Error(id+' 需要焊接');
    const g={v:mesh.vertProperties,f:mesh.triVerts};audit(g);
    const obj=body(g);pair.push(obj);
    const file=binary(g),q=STLAudit.inspect(file.buffer).summary;
    if(!q.checks.closedOrientedEdges||q.components.count!==1||q.signedVolume<=0||obj.genus()!==(name.startsWith('latch')?2:0))
     throw Error(id+' 截取后不完整');
    checks[id]={triangles:q.triangles,closed:q.checks.closedOrientedEdges,components:q.components.count,
      genus:obj.genus(),volume:q.signedVolume,dimensions:q.bounds.dimensions};
    files[id+'.stl']=file;
   }
   const overlap=pair[0].intersect(pair[1]);trash.push(overlap);
   if(overlap.status()!=='NoError'||!overlap.isEmpty())throw Error(name+' 试片装配异常');
  }
  const text=fflate.strToU8;
  files['checks.json']=text(JSON.stringify({checks,cuts,hardware:meta.hardware,holes:meta.holes,slots:meta.slots},null,1));
  files['README.txt']=text(['艾希式原宽 · 五金试片 · 单位 mm，按 100% 切片。只配同名 front / back。',
   'latch 是锁扣座，magnet 是磁铁槽。top 为额顶，Xminus 与 Xplus 为模型两侧。每组两片，均保留原装配坐标。',
   '先选一对 latch、一对 magnet-top 和一对侧槽。分开排版，避免支撑落在配合面。清洗固化后实测和干装。',
   '3018 短端朝后，孔距 21 × 19.5。试 M3 × 10 时检查螺杆露出、螺帽、垫片及开合活动空间。',
   '磁铁先量长宽厚与吸合方向。留意胶层厚度，检查合拢间隙和吸力。',
   '新切面仅用于取样。仅预检闭合、连通、孔数与同组相交，未验收打印、强度、五金或佩戴。'].join('\n'));
  return fflate.zipSync(files,{level:1});
 }finally{for(const obj of trash.reverse())if(!obj.isDeleted())obj.delete()}
}
