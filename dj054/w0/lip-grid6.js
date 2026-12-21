// Shared numeric surface. Each caller owns its scratch arrays. No display
// indices, normals, materials or browser state are needed in the print worker.
function mouthGrid6(){
 const rows=[27471,27470,27469,27468,27467,27466,27465,27464,27463,27462,27461,27460,27459,27458,27457,27554,27556,27558,27560,27562,27564,27566,27568,27570,27572];
 const W=20,H=rows.length-1,id=(j,k)=>rows[k]+384*j;
 const U=6,V=9,C=2*W*U+1,R=H*V+1,N=C*R;
 const points=new Float32Array(3*N),temp=new Float32Array(3*C*(H+1));
 // Catmull-Rom in the interior. Endpoints coincide with P4 vertices. The
 // unused in-between edge samples are omitted from the final surface.
 function spline(n,count){
  const knots=[];
  for(let j=0;j<=count*n;j++){
   const i=Math.min(count-1,Math.floor(j/n)),f=j/n-i,u=1-f;
   knots.push([Math.max(0,i-1),i,i+1,Math.min(count,i+2),-.5*f*u*u,u*(1+f-1.5*f*f),f*(1+u-1.5*u*u),-.5*u*f*f]);
  }return knots
 }
 const ku=spline(U,W*2),kv=spline(V,H);
 function prepare(pos){
  for(let j=0;j<=H;j++)for(let i=0;i<C;i++){
   const [p,q,r,s,a,b,c,d]=ku[i],ip=id(p-W,j)*3,iq=id(q-W,j)*3,ir=id(r-W,j)*3,is=id(s-W,j)*3;
   const o=(j*C+i)*3;
   for(let l=0;l<3;l++)temp[o+l]=pos[ip+l]*a+pos[iq+l]*b+pos[ir+l]*c+pos[is+l]*d;
  }
  for(let j=0;j<R;j++){
   const [p,q,r,s,a,b,c,d]=kv[j],n=C*3;
   for(let k=0;k<n;k++)points[j*n+k]=temp[p*n+k]*a+temp[q*n+k]*b+temp[r*n+k]*c+temp[s*n+k]*d;
  }
 }
 return {rows,W,H,id,U,V,C,R,N,points,prepare};
}
// Connect a fine rectangle to the existing quad boundary without T-junctions.
function lipTriangles6(W,H,U,V){
 const C=2*W*U+1,R=H*V+1;
 const tri=[];
 function stitch(a,b,n,k,sgn){for(let i=0;i<k;i++){
  const j=i*n,mid=j+Math.floor(n/2);
  const add=(x,y,z)=>sgn?tri.push(x,z,y):tri.push(x,y,z);
  for(let l=Math.max(1,j);l<Math.min(j+n,n*k-1);l++)add(a(l<mid?j:j+n),b(l),b(l+1));
  add(a(j),b(mid),a(j+n));
 }}
 stitch(i=>i,i=>C+i,U,2*W,false);stitch(i=>(R-1)*C+i,i=>(R-2)*C+i,U,2*W,true);
 stitch(i=>i*C,i=>i*C+1,V,H,true);stitch(i=>i*C+C-1,i=>i*C+C-2,V,H,false);
 for(let j=1;j<R-2;j++)for(let i=1;i<C-2;i++){const a=j*C+i;tri.push(a,a+C,a+C+1,a,a+C+1,a+1)}
 return new Uint32Array(tri);
}
function lipProfile6(m){
 const A=m.a;
 const bell=x=>Math.exp(-x*x),smooth=(x,a,b)=>form4Ease((x-a)/(b-a));
 const h=m.thickness*.01,volume=1+.45*h,rs=1+.24*h;
 const gain=clamp(m.a/14,.58,1);
 const bow=clamp(m.lift/1.43,0,1),smile=clamp(m.bend/4.6,0,1);
 const fullness=clamp(h,0,1)*(1-smile);
 const line=x=>m.cy-m.bend*(x/m.a)**2+m.flow(x)-.64*gain*bow*bell(x/(.225*A));
 return (x,t,edge=1,colors=null,k=0)=>{
  const f=Math.abs(x/A);
  if(f>1.22||Math.abs(t-m.cy)>20)return 0;
  // Follow the local normal to the smile, continuing its slope past the
  // corner while the relief tapers out. Never clamp the centreline there.
  const slope=(line(x+.1)-line(x-.1))*5,r=(t-line(x))/Math.hypot(1,slope);
  const fold=1-smooth(f,.52,1.07),end=bell((f-.92)/.115);
  const core=bell(f/.55),w=gain*rs*(1-.23*smooth(f,.32,1));
  const q=r/(.63*w),size=volume*gain;
  const turn=.83*size*fold*Math.tanh(q)*bell(r/(3.9*w));
  const dip=.19*size*fold*bell((r-.23*w)/(.69*w));
  const upper=(.10+.19*bow+.16*fullness)*core*bell((r+1.48*w)/(1.65*w));
  const lower=(.42+.33*fullness)*core*bell((r-2.34*w)/(1.82*w));
  const pocket=(.16+.14*smile)*end*bell(r/(1.56*rs))*(1-smooth(f,1,1.22));
  const delta=turn+dip+pocket-size*(upper+lower)*(1-smooth(f,.67,1.02));
  if(colors){
   const ao=.19*fold*bell(q*.79)+.04*end*bell(r/1.6)*(1-smooth(f,1,1.22));
   colors[k*3]=colors[k*3+1]=colors[k*3+2]=1-edge*ao;
  }
  return edge*delta;
 };
}
function closedLips6(grid,m,positions,colors){
 const {U,V,C,R,points}=grid,profile=lipProfile6(m);
 positions.set(points);
 for(let j=0,k=0;j<R;j++)for(let i=0;i<C;i++,k++){
  const x=points[k*3],t=-points[k*3+2];
  if(Math.abs(x)>m.a*1.22||Math.abs(t-m.cy)>20)continue;
  const edge=form4Ease(Math.min(i,C-1-i)/(2*U))*form4Ease(Math.min(j,R-1-j)/(2*V));
  positions[k*3+1]+=profile(x,t,edge,colors,k);
 }
}
