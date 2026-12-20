// Project the same eye outline on the deformed smooth preview. Each query walks
// only triangles in one 4 mm cell, not every face. Keep the foremost -Y hit.
function localEyeSurface(v,faces){
 const stride=32,cells=Array.from({length:stride*stride},()=>[]);
 for(let i=0;i<faces.length;i+=3){
  const a=3*faces[i],b=3*faces[i+1],c=3*faces[i+2];
  if(v[a+1]>=-8&&v[b+1]>=-8&&v[c+1]>=-8)continue;
  const x=v[a],t=-v[a+2],u=v[b]-x,h=-v[b+2]-t,j=v[c]-x,k=-v[c+2]-t;
  const l=Math.floor((x+Math.min(0,u,j))/4),r=Math.floor((x+Math.max(0,u,j))/4);
  if(r<0||l>27)continue;
  const lo=Math.floor((t+Math.min(0,h,k))/4),hi=Math.floor((t+Math.max(0,h,k))/4);
  if(hi<0||lo>27)continue;
  const det=u*k-h*j;if(Math.abs(det)<1e-10)continue;
  const tri=[x,t,u,h,j,k,det,v[a+1],v[b+1]-v[a+1],v[c+1]-v[a+1]];
  for(let y=Math.max(0,lo);y<=Math.min(27,hi);y++)for(let z=Math.max(0,l);z<=Math.min(27,r);z++)cells[z+y*stride].push(tri);
 }
 return (x,t)=>{
  let y=Infinity;
  for(const [a,b,u,h,j,k,det,ay,cy,dy] of cells[Math.floor(x/4)+stride*Math.floor(t/4)]||[]){
   const l=((x-a)*k-(t-b)*j)/det,m=(u*(t-b)-h*(x-a))/det;
   if(l>=-1e-7&&m>=-1e-7&&l+m<=1.0000001)y=Math.min(y,ay+l*cy+m*dy);
  }
  return y>=-8?null:y;
 };
}
