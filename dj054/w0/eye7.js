// Shared projected profile. Keep the original 160-point clear aperture.
// A homothetic return is safe only about a kernel point; an edited concave
// aperture can have no such point. In that case retain the original bore.
function eyeProfile7(s,pts=shape(s).pts){
 const level=(s.finish7?.[0]||0)/100;
 if(!level)return null;
 const box=extent(pts),cx=box.x+box.w/2,ct=box.y+box.h/2;
 const n=pts.length,limits=[];
 for(let i=0;i<n;i++){
  const [x,t]=pts[i],[u,v]=pts[(i+1)%n];
  const r=((x-cx)*(v-t)-(t-ct)*(u-x))/(Math.hypot(u-x,v-t)||1);
  if(r<.18)return null;
  limits.push(Math.hypot(x-cx,t-ct));
 }
 const port=portOffset(sightLoop(s),portFlare(s)),clear=gap2D(pts,port).mm;
 const radius=Math.min(.98*level,Math.max(0,clear-3.04),.08*Math.min(box.w,box.h));
 if(radius<.05)return null;
 const max=Math.max(...limits),rim=pts.map(([x,t],j)=>{
  const w=radius*(.84-.16*Math.sin(2*Math.PI*(j-80)/n));
  const k=w/Math.max(limits[j],max*.64);
  return [x+(x-cx)*k,t+(t-ct)*k];
 });
 const depth=j=>level*(1.22+.27*Math.sin(2*Math.PI*j/n));
 const rows=[],steps=s.retryRim7===10?10:s.retryRim7?8:6;
 for(let k=0;k<=steps;k++){
  const a=Math.PI*.5*k/steps,r=1-Math.sin(a),h=1-Math.cos(a);
  rows.push(pts.map(([x,t],j)=>[x+(rim[j][0]-x)*r,t+(rim[j][1]-t)*r,depth(j)*h]));
 }
 return {rim,rows,radius,clearance:gap2D(rim,port).mm};
}
function eyeTool7(profile,side,outer,inner){
 const N=profile.rim.length,face=profile.rim.map(([x,t])=>[side*x,t]);
 const F=portSurface(outer.v,outer.f,face),G=portSurface(inner,body,face);
 const v=[],f=[],rows=profile.rows;
 // Begin in front of the curved surface and continue through the entire
 // inner shell. At the narrowest ring the original aperture is unchanged.
 const end=rows.length-1,levels=Array.from({length:end+3},(_,i)=>i-1);let remaining=Infinity;
 for(let k=0;k<levels.length;k++){
  const row=levels[k];
  for(const [x,t,d] of rows[clamp(row,0,end)]){
   const X=side*x,y=row<0?-170:row===end+1?-22:F(X,t)+d-(row===0?.014:0);
   if(row===end)remaining=Math.min(remaining,G(X,t)-y);
   v.push(X,y,-t);
  }
  if(k)for(let i=0;i<N;i++){const a=(k-1)*N+i,b=(k-1)*N+(i+1)%N;f.push(a,b,b+N,a,b+N,a+N)}
 }
 if(!(remaining>1.2))throw Error('眼眶内缘余量不足，请降低眼睑精修');
 for(const [k,row,sign] of [[0,0,-1],[levels.length-1,end,1]]){
  const pts=rows[row].map(([x,t])=>new THREE.Vector2(x,t));
  for(let [a,b,c] of THREE.ShapeUtils.triangulateShape(pts,[])){
   if(sign*((pts[b].x-pts[a].x)*(pts[c].y-pts[a].y)-(pts[b].y-pts[a].y)*(pts[c].x-pts[a].x))<0)[a,b]=[b,a];
   f.push(k*N+a,k*N+b,k*N+c);
  }
 }
 if(side<0)f.reverse();
 const g={v:Float32Array.from(v),f:Uint32Array.from(f)};audit(g);return g;
}

// Only consider another sample count when every failed triangle in the
// front mesh lies at the rolled eye cut. Never edit or accept that mesh.
function rimSliver75({v,f},loop){
 let found=false;
 for(let i=0;i<f.length;i+=3){
  const a=3*f[i],b=3*f[i+1],c=3*f[i+2];
  const u=v[b]-v[a],d=v[b+1]-v[a+1],w=v[b+2]-v[a+2];
  const r=v[c]-v[a],s=v[c+1]-v[a+1],t=v[c+2]-v[a+2];
  const x=d*t-w*s,y=w*r-u*t,z=u*s-d*r;
  if(x*x+y*y+z*z>1e-16)continue;
  for(const k of [a,b,c]){
   if(v[k+1]>=-40||!loop.some(([p,h])=>Math.hypot(Math.abs(v[k])-p,v[k+2]+h)<1.7))return false;
  }
  found=true;
 }
 return found;
}
