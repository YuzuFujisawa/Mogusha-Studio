// P7. All adjustments are measured in mm, relative to the uncut P6 sculpt.
// Four legacy controls. The fixed supraorbital section is not a slider.
const p7Neutral=()=>[0,0,0,0],p7Default=()=>[80,68,72,74];
function geometryKey7(s){return [s.finish7,s.index,s.styles[s.index].v,...s.styles[s.index].p].join(':')}
// Fill the hollow between the nose and the medial cheek. Keep the
// centreline fixed and use a long return below the nose to avoid a ridge.
function medialFill75(x,t,y){
 if(x>=48||t<=49||t>=112||y>=-56)return 0;
 const E=form4Ease,bell=u=>Math.exp(-u*u),r=(x/18.5)**2;
 // Keep one broad crest. Ease its inner shoulder, then fill the small
 // secondary dip at the outer end of the transverse section.
 const gain=1-.063*bell((x-20.5)/5.2)-.062*bell((x-9)/3.45);
 const medial=3.10*r*Math.exp(1-r)*gain*E((48-x)/14)*E((112-t)/38);
 const outer=.65*bell((x-31)/6.8)*E((47-x)/9)*E(x/14)*E((105-t)/29);
 return (medial+outer)*E((-y-56)/28)*E((t-49)/32);
}
function shape7(v,s){
 const [eye,curve,nose]=s.finish7||p7Neutral();
 const B=x=>Math.exp(-x*x),F=form4Gate,E=form4Ease;
 const eyelids=shape(s),recess=orbit71(eyelids.pts,eyelids.c,eyelids.sn);
 // Index the current eye polyline in projection. Falloff is independent of
 // the density of points, including near the two tightly sampled corners.
 const cells=new Map();
 if(eye)for(let j=0;j<160;j++){
  const [x,t]=eyelids.pts[j],[a,b]=eyelids.pts[(j+1)%160],u=a-x,w=b-t;
  const seg=[x,t,u,w,1/(u*u+w*w||1),j<80];
  for(let l=Math.floor((Math.min(x,a)-11)/6);l<=Math.floor((Math.max(x,a)+11)/6);l++)
   for(let h=Math.floor((Math.min(t,b)-11)/6);h<=Math.floor((Math.max(t,b)+11)/6);h++){
    const k=l*64+h;if(!cells.has(k))cells.set(k,[]);cells.get(k).push(seg)
   }
 }
 for(let i=0;i<Math.min(nv*3,v.length);i+=3){
  const x=v[i],a=Math.abs(x),y=v[i+1],t=-v[i+2];
  if(t<0||t>172||y>=-8)continue;
  v[i+1]-=medialFill75(a,t,y);
  if(curve){
   const gain=curve*.01,cheek=F(t,56,84,96,126)*F(a,23,45,63,92)*E((-y-42)/37);
   // Pull out the lower cheeks, not the chin point. Avoid the neck cut and
   // fade in the native chin-length coordinate before the ear transition.
   const chinT=-base[i+2],edge=E((-y-24)/39);
   const jaw=F(chinT,104,134,141,154)*F(a,9,31,62,87)*edge;
   v[i]+=gain*Math.sign(x)*(3.55*jaw+.8*cheek);
   v[i+1]-=gain*(1.48*cheek+.42*jaw);
  }
  if(nose&&t>=28&&t<109&&a<29&&y< -80){
   // Reduce the tip-depth contrast without flattening the bridge. A broad
   // root, a smaller tip projection and a gradual underside are separate.
   const g=nose*.01,tip=F(t,57,85,88,108)*B(a/13.8)*E((28-a)/9);
   const root=F(t,29,50,63,81)*B(a/13)*E((27-a)/7);
   v[i+1]+=g*(3.08*tip-.57*root);
   v[i+2]+=.84*g*tip;
  }
  if(t<100&&a<104)v[i+1]+=recess(a,t,y)*E(t/9)*E((100-t)/7);
  if(!eye||t<3||t>101||a<6||a>105||y>-27)continue;
  const box=eyelids.box;
  if(a<box.x-11||a>box.x+box.w+11||t<box.y-11||t>box.y+box.h+11)continue;
  const cell=cells.get(Math.floor(a/6)*64+Math.floor(t/6));if(!cell)continue;
  let best=121,upper=false;
  for(let j=0;j<cell.length;j++){
   const q=cell[j],dx=a-q[0],dz=t-q[1],u=clamp((dx*q[2]+dz*q[3])*q[4],0,1);
   const r=(dx-u*q[2])**2+(dz-u*q[3])**2;
   if(r<best){best=r;upper=q[5]}
  }
  if(best>=121)continue;
  const k=E((-y-27)/36)*E((a-6)/15)*E((101-t)/14)*E((t-3)/10);
  const central=E((a-box.x+3)/12)*E((box.x+box.w+3-a)/12);
  const r=Math.sqrt(best),power=.01*eye*k;
  // The source already includes the upper platform. Do not press a
  // second trough into it when changing the eyelid return strength.
  if(upper)v[i+1]+=power*((.54-.52*central)*B(r/4.6))*E((11-r)/3);
  else v[i+1]+=power*lowerLid74(r,central);
 }
}
