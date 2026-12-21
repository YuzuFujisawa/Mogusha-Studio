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
// Closed lips, in mm. Negative Y is forward. A broad upper slope turns
// across a fine seam into a shallower lower lip, then relaxes into the chin.
// The smile has a fuller centre below the seam. Fade the crease earlier
// than the underlying volume so the ends blend into the cheek.
function lipProfile6(m){
 const A=m.a,h=m.thickness*.01,smile=form4Ease(m.bend/3.4);
 const bell=x=>Math.exp(-x*x);
 const gain=clamp(A/10,.65,1),{bow,purse}=m,sweet=m.curl*smile;
 const line=x=>m.cy-m.bend*(x/A)**2+m.flow(x);
 const size=gain*(1+.24*h),scale=(1+.14*h)*Math.sqrt(gain);
 return (x,t,edge=1,colors=null,k=0)=>{
  const f=Math.abs(x/A);
  if(f>=1.22||Math.abs(t-m.cy)>=20)return 0;
  const slope=(line(x+.1)-line(x-.1))*5;
  // Slope compensation belongs at the seam. Away from it a steep
  // turning point would project vertical ridges onto the chin.
  const v=(t-line(x))/scale;
  const base=(t-m.cy+.55*m.bend*f*f)/scale;
  // Widen the blend with the offset so r stays monotone in t even
  // when the seam and the broad arc are several millimetres apart.
  const offset=v-base;
  const r=base+offset*bell(v/Math.hypot(3.1,1.25*offset));
  if(Math.abs(r)>=16)return 0;
  const centre=bell(f/.52),shoulder=bell(f/.97)*(1-form4Ease((f-.7)/.52));
  // A fine central arch with two softer lobes, a lifted smile with
  // tapered tips, or a shorter seam with more lower-lip volume.
  const corner=bell((f-.85)/.15);
  const fold=(1-.28*f*f)*(1-form4Ease((f-.54-.07*smile+.10*purse)/.47))
             *(1-.12*bow*bell(f/.22)-.14*sweet*corner-.07*purse);
  const upper=-(.71+.025*smile)*bell((r+2.55)/6.35);
  const lower=(.34+.17*smile*centre)*bell((r-6.2)/4.6)
             +(.105+.095*smile)*bell((r-.52)/1.04)
             -(.05+.11*smile)*centre*bell((r-1.91)/1.64);
  // Keep broad volume and sharp seam independent. Broad volume falls
  // off sooner on the sides, while the seam finishes in a narrow point.
  const soft=.5+.5*Math.tanh(r/3.4);
  const normal=v/Math.hypot(1,slope);
  const sharp=.5+.5*Math.tanh(normal/(.365-.055*f*f));
  const lobes=bow*bell((f*f-.14)/.155);
  const lowerRoll=(.075*lobes+.105*sweet*centre+.135*purse*bell(f/.43))*bell((r-2.25)/1.94);
  const dimple=.075*sweet*corner*bell((r-.26)/1.7)*(1-form4Ease((f-.9)/.32));
  const delta=shoulder*(upper+(lower-upper)*soft)+fold*(lower-upper)*(sharp-soft)
             +dimple-shoulder*lowerRoll;
  const fade=(1-form4Ease((Math.abs(r)-9)/7))*(1-form4Ease((Math.abs(t-m.cy)-15)/5));
  if(colors){
   const ao=.028*fold*bell(normal/.43);
   colors[k*3]=colors[k*3+1]=colors[k*3+2]=1-edge*ao;
  }
  return edge*size*fade*delta;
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
