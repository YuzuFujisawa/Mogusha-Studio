// Capture only the paired seam-midpoint collapse where a Boolean intersection
// rounds to the same YZ as an existing buried vertex. A real feature edge or
// a multi-fan/colliding triangle cannot be repaired here.
function throat4(g,m,cleanup=false){
 const match=[0,1.55].flatMap(d=>lipRing(m,d).filter(([x])=>Math.abs(x)<1e-9).map(([,t])=>Math.fround(-t)));
 const shifts=[];
 for(let pass=0;pass<4;pass++){
  const {v,f}=g;let pair=null;
  for(let i=0;i<f.length&&!pair;i+=3){
   const a=f[i]*3,b=f[i+1]*3,c=f[i+2]*3;
   if(v[a+1]>-60||Math.abs(v[a])>.75)continue;
   const x=v[b]-v[a],y=v[b+1]-v[a+1],z=v[b+2]-v[a+2],u=v[c]-v[a],h=v[c+1]-v[a+1],t=v[c+2]-v[a+2];
   if(!cleanup&&(y*t-h*z)**2+(z*u-x*t)**2+(x*h-y*u)**2>1e-16)continue;
   for(let j=0;j<3;j++){
    let k=f[i+j],d=f[i+(j+1)%3];if(Math.abs(v[3*k])>Math.abs(v[3*d]))[k,d]=[d,k];
    if(Math.abs(v[3*k])>1e-10||v[3*k+1]!==v[3*d+1]||v[3*k+2]!==v[3*d+2]||!match.includes(v[3*k+2]))continue;
    const delta=Math.abs(v[3*k]-v[3*d]);if(!(delta>0&&delta<=.000005))continue;
    pair=[k,d,delta,'socket'];break;
   }
  }
  if(!pair)break;
  const fix=weldPair91(g,pair);if(!fix)return null;
  g=fix.mesh;shifts.push(fix.shift);
 }
 return shifts.length?{mesh:g,shift:Math.max(...shifts),region:'socket',steps:shifts.length}:null;
}
