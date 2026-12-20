// Only in the fabrication inspector. This is not part of the renderer for the face,
// the boolean model or its printable meshes. Units mm; nominal drawing, not measured.
const fitting=(()=>{
 const partsMeta=out.ashe,hw=partsMeta.hardware,overlays=[],V=a=>new T.Vector3(...a);
 let enabled=false;
 const bar=document.createElement('button'),note=document.createElement('div');
 bar.type='button';bar.textContent='显示五金示意';bar.hidden=note.hidden=true;
 bar.style.cssText='min-height:40px;width:calc(100% - 16px);margin:0 8px 8px';
 note.style.cssText='color:#ffd893;padding:0 12px 12px;line-height:1.5;font-size:12px';
 reverse.after(bar,note);
 const mat=(color,opacity=1)=>{
  const m=new T.MeshStandardMaterial({color,roughness:.45,metalness:.34,transparent:opacity<1,opacity,depthWrite:opacity===1});resources.push(m);return m;
 };
 const brass=mat(0xffbb57),nickel=mat(0xc8d6ed),plate=mat(0x6a92b9,.55);
 const make=(g,m,p,kind,slot=-1)=>{
  const mesh=new T.Mesh(g,m);resources.push(g);mesh.visible=false;mesh.position.copy(p);scene.add(mesh);
  overlays.push({mesh,kind,slot});return mesh;
 };
 const cylinder=(p,axis,r,h,kind,m)=>{
  const obj=make(new T.CylinderGeometry(r,r,h,32),m,p,kind);
  obj.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis);
 };
 const box=(p,x,y,w,h,d,kind,m,slot=-1)=>{
  const z=x.clone().cross(y).normalize();const ob=make(new T.BoxGeometry(w,h,d),m,p,kind,slot);
  ob.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z));
 };
 const stack=2;
 for(const hole of partsMeta.holes){
  const n=V(hole.axis),p=V(hole.center),kind=hole.part==='back'?1:0;
  cylinder(p.clone().addScaledVector(n,stack-hw.screw.length/2),n,hw.screw.diameter/2,hw.screw.length,kind,brass);
  cylinder(p.clone().addScaledVector(n,stack+hw.screw.headHeight/2),n,hw.screw.headDiameter/2,hw.screw.headHeight,kind,nickel);
 }
 // Translucent split foot references, not a working clasp.
 for(const mount of partsMeta.mounts){
  const n=V(mount.normal),x=V(mount.along),y=V(mount.across);
  const t=hw.latch.rearRow+hw.latch.endOffsets[0];
  for(const [l,r,k] of [[t-hw.latch.size[1],-.27,0],[.27,t,1]]){
   const p=V(mount.origin).addScaledVector(n,stack/2+.01).addScaledVector(x,(l+r)/2);
   box(p,x,y,r-l,hw.latch.size[0],stack,k,plate);
  }
 }
 for(const [i,s] of partsMeta.slots.entries()){
  const [w,h,d]=hw.magnets[Number(i!==0)].listed;
  for(const sign of [-1,1]){
   const center=V(s.center).addScaledVector(V(partsMeta.plane.slice(0,3)),sign*(s.mouthOffset+s.depth-.1-d/2));
   box(center,V(s.along),V(s.across),w,h,d,sign>0?1:0,brass,i);
  }
 }
 function place(k){
  bar.hidden=k!==7&&k<9;bar.setAttribute('aria-pressed',String(enabled));bar.textContent=enabled?'隐藏五金示意':'显示五金示意';
  note.hidden=!enabled||bar.hidden;
  note.textContent=k===7?'按外叠厚 2 mm 示意螺杆与螺头占位。半透明为底板范围，不含螺母、活动机构。':'按图示中值和 0.10 mm 底胶示意磁铁，不代表实测吸力或装配。';
  for(const row of overlays){const p=parts[row.kind];row.mesh.visible=enabled&&!bar.hidden&&p.visible&&(k===7?row.slot<0:row.slot===k-9)}
 }
 on(bar,'click',()=>{enabled=!enabled;place(mode);draw()});return place;
})();
