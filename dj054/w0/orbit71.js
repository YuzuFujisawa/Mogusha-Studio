// Relative orbital sections, stored in thousandths of a millimetre.
// This table contains no source mesh, inner shell or image.
const sections71=__TABLE__;
// Filter in *lid coordinates*, not on the XYZ shell: the lateral direction
// gets a wider footprint than the cross section, preserving the shelf.
const surface73=(()=>{
 const raw=sections71;
 const cols=raw.map((col,i)=>Float64Array.from(col,(v,j)=>{
  let Q=0,W=0;
  for(let k=-6;k<=6;k++){
   const x=Math.min(96,Math.max(0,i+k)),w=Math.exp(-.5*k*k/3.42);
   Q+=raw[x][j]*w;W+=w;
  }
  return Q/W;
 }));
 return cols.map(col=>Float64Array.from(col,(v,j)=>{
  if(j<2||j>126)return v;
  return .0625*(col[j-2]+4*col[j-1]+6*v+4*col[j+1]+col[j+2]);
 }));
})();
// Uniform cubic B-splines: values and the first two derivatives are
// continuous across sample boundaries. Extrapolate the platform tangent.
function smooth73(a,b,c,d,t){
 const u=1-t;return (a*u*u*u+b*(4-6*t*t+3*t*t*t)+c*(4-6*u*u+3*u*u*u)+d*t*t*t)/6;
}
function row73(column,j,t){
 const b=column[j],c=column[j+1];
 return smooth73(j?column[j-1]:2*b-c,b,c,j<127?column[j+2]:2*c-b,t);
}
function track73(p,j,t){
 const a=p[j],b=p[j+1];
 return smooth73(j?p[j-1]:2*a-b,a,b,j<p.length-2?p[j+2]:2*b-a,t);
}
// Local upper bridge: smooth in a lid-relative orthonormal plane. The
// original lower shelf and measured depth are left intact. No filtering of
// the master, opening, hardware or other features. Reuse for each update.
function bridge74(upper,span,raw,E){
 const cols=Math.ceil(span)+41,xMin=-20,zMin=Math.floor(Math.min(...upper.map(p=>p[1])))-40;
 const rows=Math.ceil(Math.max(...upper.map(p=>p[1])))-zMin+7,N=cols*rows;
 const tail=new Float64Array(N),reach=Math.min(20,span*.4);
 const segments=upper.slice(1).map(([x,z],i)=>{
  const [u,v]=upper[i],dx=x-u,dz=z-v;
  return {u,v,dx,dz,inv:1/(dx*dx+dz*dz||1)};
 });
 const transition=new Float64Array(N);
 const shoulder=new Float64Array(N),field=new Float64Array(N),level=new Float64Array(N),soft=new Float64Array(N);
 for(let i=0;i<cols;i++){
  // Smooth upper envelope avoids following the near-vertical turn down
  // into a corner. Isolated point drags must not crease the forehead.
  const x=i+xMin;let m=Infinity;
  for(const [u,z] of upper)m=Math.min(m,z+(u-x)*(u-x)/20);
  const edge=E((Math.min(x,span-x)+12)/21);
  for(let j=0;j<rows;j++){
   const h=j+zMin,k=j*cols+i,d=m-h;
   if(x>=-9&&x<=span+10)field[k]=raw(x,h,1,1,0);
   // Begin above the lid. The inner corner turns more sharply and needs
   // a wider lateral blend. Leave the lateral turn to the separate tail mask.
   // Near the nose the smoothed track cuts across the descending
   // eyelid. Carry the short filter through its zero-height return,
   // fading below the inner canthus and before the central opening.
   const nasal=E((12-x)/8)*E((x+9)/7)*E((3-h)/6);
   const ramp=E((d-1.05)/4.6);
   shoulder[k]=(ramp+(1-ramp)*nasal)*E((span-x-2)/11)*E((x+9)/9);
   // Roll the upper outer corner into the temple. Measure clearance
   // normal to the actual lid, including its steep turn at the tip.
   if(x>span-reach&&x<span+13&&h<0&&h>-32){
    let r2=64;
    for(const {u,v,dx,dz,inv} of segments){
     const a=x-u,b=h-v,t=Math.max(0,Math.min(1,(a*dx+b*dz)*inv));
     r2=Math.min(r2,(a-t*dx)**2+(b-t*dz)**2);
    }
    tail[k]=E((x-span+reach)/(.6*reach))*E((span+13-x)/6)*
            E(-h/4)*E((h+32)/8)*E((Math.sqrt(r2)-.5)/6);
   }
   // Overlap the transition from the vertical shelf to the turning
   // canthal frame. The wider filter must never jump at their junction.
   const wing=E((x-span+23)/10)*E((span+5-x)/9);
   level[k]=E((d-5.15+2.15*wing)/7.6);
   // Broaden only the bend between the rim and the forehead. Ease out
   // across the wing and leave the turned tip on its own canthal frame.
   transition[k]=E((d-1)/4)*E((17-d)/10)*E((x+10)/8)*E((span+4-x)/13);
   soft[k]=E((d-6.8)/10)*edge;
  }
 }
 const blur=(p,sx,sy)=>{
  const q=new Float64Array(N),r=new Float64Array(N);
  function axis(src,dst,n,lines,step,stride,sigma){
   const L=Math.ceil(sigma*3.7),w=new Float64Array(L+1);let total=0;
   for(let j=0;j<=L;j++){w[j]=Math.exp(-.5*j*j/(sigma*sigma));total+=(j?2:1)*w[j]}
   for(let i=0;i<lines;i++)for(let j=0,k=i*stride;j<n;j++,k+=step){
    let sum=src[k];for(let a=1;a<=L;a++)sum+=w[a]*((a<=j?src[k-a*step]:0)+(a+j<n?src[k+a*step]:0));
    dst[k]=sum/total;
   }
  }
  axis(p,q,cols,rows,1,cols,sx);axis(q,r,rows,cols,cols,1,sy);return r;
 };
 const crest=blur(field,1.84,1.01),rounded=blur(field,2.23,1.54);
 for(let i=0;i<N;i++)crest[i]+=.78*transition[i]*(rounded[i]-crest[i]);
 const mix=blur(field,3.32,2.08),m=blur(level,1.26,1.06),broad=blur(field,5.3,3.34);
 for(let i=0;i<N;i++)mix[i]+=soft[i]*(broad[i]-mix[i]);
 function lookup(p,i,j,x,z){
  const k=j*cols+i;
  return smooth73(track73(p,k-cols,x),track73(p,k,x),track73(p,k+cols,x),track73(p,k+2*cols,x),z);
 }
 return function(x,z,old){
  x-=xMin;z-=zMin;const i=Math.floor(x),j=Math.floor(z);
  if(i<1||j<1||i+2>=cols||j+2>=rows)return old;
  const a=x-i,b=z-j,weight=lookup(m,i,j,a,b);
  // Ease the crest into the temple without flattening the shelf at the rim.
  const medial=E((span-x-xMin-3)/12);
  const base=lookup(shoulder,i,j,a,b)*(.40+.45*medial);
  const blend=base+(.92-base)*lookup(tail,i,j,a,b);
  if(weight<.000001&&blend<.000001)return old;
  const local=old+(lookup(crest,i,j,a,b)-old)*blend;
  const value=local+(lookup(mix,i,j,a,b)-local)*weight;
  return old+(value-old)*E((x-1)/9)*E((cols-2-x)/9)*E((z-1)/7)*E((rows-2-z)/6);
 };
}

// Inner support only. Keep the outer cheek free of a fixed lower recess.
// Fit one smooth track per edit. Point-to-segment distances are useful
// for the small edge roll but can switch branches farther down the cheek.
function lowerSupport75(loop,x0,t0,c,s,span){
 const E=form4Ease,n=96,step=span/n,line=new Float64Array(n+1);
 const lower=loop.slice(80).concat([loop[0]]).map(([x,t])=>
  [(x-x0)*c+(t-t0)*s,(t-t0)*c-(x-x0)*s]);
 for(let i=0;i<=n;i++){
  const x=i*step;
  let w=0,h=0;
  for(let j=0;j<lower.length-1;j++){
   const [a,b]=lower[j],[u,v]=lower[j+1];
   const d=(x-(a+u)*.5)/4.6;
   const k=Math.abs(a-u)*Math.exp(-d*d);
   w+=k;h+=k*(b+v)*.5;
  }
  line[i]=h/(w||1);
 }
 return (u,height,t)=>{
  if(u<=0||u>=span||height<=0||t>=95)return 0;
  const f=u/step,i=Math.min(n-1,Math.floor(f));
  const d=height-track73(line,i,f-i);
  if(d<=-10||d>=16)return 0;
  const gain=E(u/16)*E((span-u)/17)*E(height/10)*E((95-t)/11)*E((d+10)/9);
  return .48*gain*E((16-d)/10);
 };
}

// Cubic B-spline controls for the change in Y (0.001 mm) across
// the inner, middle, outer and terminal parts of the editable upper lid.
// Spacing is 0.75 mm up the lid. Missing end controls are zero so that
// displacement, slope and curvature all vanish outside the band.
const fold75=[
 [18,24,5,-21,-18,7,-27,-83,-125,-125,-100,-63,-25],
 [-4,-34,-48,-59,-47,-29,-36,-30,-40,-29,-13,-4,0],
 [-6,-23,0,31,62,60,0,-63,-112,-114,-89,-53,-20],
 [25,22,3,-15,-11,67,93,127,133,115,82,46,16]
];
function foldSection75(row,t){
 const i=Math.floor(t),a=t-i,b=1-a;
 return ((row[i-1]||0)*b*b*b+(row[i]||0)*(4-6*a*a+3*a*a*a)+
         (row[i+1]||0)*(4-6*b*b+3*b*b*b)+(row[i+2]||0)*a*a*a)/6000;
}
function upperFold75(u,d){
 const t=(d-1.25)/.75;
 if(t<=-2||t>=fold75[0].length+1)return 0;
 const i=u<.42?0:u<.64?1:2;
 const k=form4Ease(i===0?(u-.18)/.22:i===1?(u-.42)/.24:(u-.64)/.16);
 return ((1-k)*foldSection75(fold75[i],t)+k*foldSection75(fold75[i+1],t))*form4Ease(d/1.65);
}

function orbit71(loop,c,s){
 const [x0,t0]=loop[0],dx=loop[80][0]-x0,dt=loop[80][1]-t0;
 const span=dx*c+dt*s,E=form4Ease;
 const upper=loop.slice(0,81).map(([x,t])=>[(x-x0)*c+(t-t0)*s,(t-t0)*c-(x-x0)*s]);
 // Interpolate the actual eyelid, with much less smoothing in the centre
 // than at the highly curved ends. Avoid kinks when dragging a single point.
 const n=144, h=span/n, track=new Float64Array(n+1);
 for(let i=0;i<=n;i++){
  const u=i*h,edge=E((Math.min(u,span-u)-1)/8),r=4.7-2.75*edge;
  let w=0,z=0;
  for(let j=0;j<80;j++){
   const [a,b]=upper[j],[p,q]=upper[j+1],d=(u-(a+p)*.5)/r;
   if(Math.abs(d)>3.8)continue;
   const k=(p-a)*Math.exp(-d*d);
   z+=k*(q+b)*.5;w+=k;
  }
  track[i]=z/(w||1);
 }
 // Avoid a hinge in the orbital shelf above an isolated, sharply dragged
 // control. Only soften high curvature; leave the aperture itself untouched.
 for(let pass=0;pass<3;pass++){
  const raw=track.slice();
  for(let j=0;j<=n;j++){
   const q=Math.ceil(3/h),a=raw[Math.max(0,j-q)],b=raw[Math.min(n,j+q)];
   const d=.5*(a+b)-raw[j];track[j]+=.53*d*E((Math.abs(d)-.27)/1.7);
  }
 }
 // Canthal frame. The inscribed arc runs back from the actual outer tip;
 // unlike a continued vertical height profile it does not run into the temple.
 const tip=upper[80][1],ramp=Math.min(1,span/49);
 const angle=Math.max(-.17,Math.min(1.15,Math.atan2(tip-upper[57][1],span-upper[57][0])));
 const ca=Math.cos(angle),sa=Math.sin(angle),R=140,inc=.20,rail=new Float64Array(R+1);
 const arc=upper.slice(32).reverse().map(([a,b])=>[(span-a)*ca+(tip-b)*sa,(tip-b)*ca-(span-a)*sa]);
 for(let j=0;j<=R;j++){
  const A=j*inc;let w=.00001,z=0;
  for(let i=0;i<arc.length-1;i++){
   const [a,b]=arc[i],[p,q]=arc[i+1],dd=(A-(a+p)/2)/3.4;
   if(Math.abs(dd)>4)continue;
   const k=Math.hypot(p-a,q-b)*Math.exp(-dd*dd);
   z+=k*(q+b)*.5;w+=k;
  }
  rail[j]=z/w;
 }
 const root=rail[0];
 for(let j=0;j<=R;j++)rail[j]-=root*Math.exp(-((j*inc/4.2)**2));
 function raw(u,height,guard,top,mode){
  if(u< -9||u>span+10)return 0;
  const v=clamp(u/span,0,1);
  const l=clamp(u/h,0,n),j=Math.min(n-1,Math.floor(l)),k=l-j;
  const endSlope=u<0?(track[1]-track[0])/h:(track[n]-track[n-1])/h;
  const ext=u<0?u:Math.max(0,u-span);
  const z=track73(track,j,k)+endSlope*5*Math.tanh(ext/5);
  const d=z-height;

  const fade=E((u+9)/14)*E((span+10-u)/16)*guard*E((32-d)/10)*E((d+8)/7);
  const X=span-u,H=tip-height,A=X*ca+H*sa;
  const mix=E((18*ramp-X)/(14*ramp))*E((26*ramp-A)/(12*ramp));
  let end=0;
  if(mix>0&&A> -6){
   const I=clamp(A/inc,0,R),q=Math.min(R-1,Math.floor(I)),k=I-q;
   const z=track73(rail,q,k)+(A<0?(rail[1]-rail[0])/inc*3*Math.tanh(A/3):0);
   const B=H*ca-X*sa-z;
   const a=E((A+3.2*ramp)/(21.8*ramp)),peak=1.18+4.05*E((A+3.4*ramp)/(15.1*ramp));
   const t=B-peak,root=Math.sqrt(t*t+1.25);
   // Gentle asymmetrical rounding and monotone return: avoid a second ridge
   // between the end of the shelf and the unmodified temple surface.
   const g=E((A+6)/10)*E((B+7)/6)*E((23-B)/11)*E((X+9)/7)*guard;
   const h=.71+1.97*a,inside=.15+.28*a,falloff=.119+.167*a;
   const cut=(inside-falloff)*.5*t-(inside+falloff)*.5*(root-1.118);
   const z0=h+cut;
   end=g*(mode?E((20-B)/8)*E((B+7)/5):.5*(z0+Math.sqrt(z0*z0+.55)));
  }
  if(mode)return ((1-mix)*fade*E((d+6)/6)*E((19-d)/9)+mix*end)*top;
  if(!fade)return mix*end;
  // C1 entry to the lateral columns instead of clamping across the brow.
  const easeEnd=t=>t>=.14?t:t<=-.08?.03:.03+(t+.08)**2/.44;
  const f=v<.5?easeEnd(u/span):1-easeEnd(1-u/span);
  const L=clamp((f-.04)*96/.92,0,96),i=Math.min(95,Math.floor(L)),m=L-i;
  const D=Math.max(0,d*4),r=Math.min(127,Math.floor(D)),b=D-r;
  const value=smooth73(row73(surface73[i?i-1:0],r,b),row73(surface73[i],r,b),
      row73(surface73[i+1],r,b),row73(surface73[i<95?i+2:96],r,b),m);
  const blend=E((d-12)/12),nearEnd=1-E((Math.min(u,span-u)+1)/10);
  // Continue the platform into the opening with matching value and slope.
  // Hard clamping at 0 and -2 was visible just beyond the inner canthus.
  const below=Math.min(0,d);
  const slope=((1-m)*(surface73[i][1]-surface73[i][0])+m*(surface73[i+1][1]-surface73[i+1][0]))*.004;
  const shelf=value*.001+2.1*slope*Math.tanh(below/2.1);
  return (1-mix)*fade*shelf*(1-.94*blend)*(1-.53*nearEnd*E((d-5)/9))+mix*end;
 }
 const bridge=bridge74(upper,span,raw,E);
 const support=lowerSupport75(loop,x0,t0,c,s,span);
 return function(x,t,y,mode=0){
  const u=(x-x0)*c+(t-t0)*s;
  if(u< -19||u>span+19||x<5||x>104||y> -25)return 0;
  const height=(t-t0)*c-(x-x0)*s;
  const guard=E((x-5)/15)*E((104-x)/18)*E((-y-25)/32);
  if(mode)return Math.max(raw(u,height,guard,E(t/10),mode),guard*support(u,height,t));
  // Let the lid shelf run into the new brow without moving the canthi.
  const central=E((u-3)/14)*E((span-u-4)/15)*E(-height/8);
  // Shorten the flat part in the middle only. Use the editable track
  // to fade the return across the crest, never the projected eye box.
  const v=clamp(u/h,0,n),j=Math.min(n-1,Math.floor(v));
  const distance=track73(track,j,v-j)-height;
  const mid=E((u/span-.05)/.42)*E((1-u/span)/.42)*E(-height/8);
  // Move the existing bend away from the opening in lid coordinates.
  // Keep the transition shallow and let it fade before the brow.
  const wing=E((u/span-.56)/.38)*E((span-u)/9)*E(-height/6);
  const shift=(.77*mid+.82*wing)*
              E((distance+3)/5)*E((12-distance)/7);
  const z=height+.80*central-.92*mid+shift;
  const d=distance-shift;
  const roll=.605*mid*E((d+6)/6)*E((10-d)/7);
  const tail=1.24*wing*E((distance+6)/7)*E((8.20-distance)/7.6);
  const brow=(.47*mid+.16*wing)*E((distance-3.60)/5.65)*E((14-distance)/6.8);
  const inner=.12*E((u/span-.10)/.13)*E((.53-u/span)/.26)*E(-height/6)*
              E((distance-.7)/4.3)*E((11-distance)/4.5);
  // Tighten the brow side of the existing fold along the editable lid.
  // Keep the opening and the temple fixed, tapering off at both corners.
  const outer=E((u/span-.42)/.34);
  const band=E((u-2)/12)*E((span-u-2)/9)*E(-height/7);
  const offset=(distance-7.52-.36*outer)/1.82;
  const shoulder=(.155+.105*outer)*band*Math.exp(-offset*offset)*
                 E((distance-2)/2)*E((14-distance)/3);
  const fold=band*upperFold75(u/span,distance);
  return guard*((1+.14*central)*bridge(u,z,raw(u,z,1,1,0))+roll-tail-brow-inner-shoulder+fold);
 };
}

// Use the same lower-lid profile at original and subdivided points.
function lowerLid74(r,central){
 // Positive, monotonically decreasing compact profile. Zero slope at
 // the rim and zero value, slope and curvature where it meets the cheek.
 // Match the upper return at the two corners.
 const u=Math.min(1,r/11),f=(1-u)**4*(1+4*u);
 const corner=.54*Math.exp(-((r/4.6)**2))*form4Ease((11-r)/3);
 return corner+central*(.676*f-corner);
}
// shape7 already applied the roll at coarse vertices. As for the upper
// orbit, subtract the interpolated contribution before evaluating the
// continuous return. Fade out at both corners and above the lower lid.
function lowerReturn74(eye,level){
 const E=form4Ease,{x:left,w,y:top,h}=eye.box,right=left+w,mid=top+h/2;
 const pts=eye.pts,segments=[];
 for(let j=80;j<160;j++){
  const [a,b]=pts[j],[u,v]=pts[(j+1)%160],dx=u-a,dt=v-b;
  segments.push({a,b,dx,dt,inv:1/(dx*dx+dt*dt||1)});
 }
 return (x,t,y)=>{
  if(x<=left||x>=right||t<=mid||t>=top+h+11||y>=-48)return 0;
  const gain=E((x-left)/11)*E((right-x)/11)*E((t-mid)/8)*E((-y-48)/16)*E((96-t)/12);
  if(!gain)return 0;
  let best=121;
  for(const {a,b,dx,dt,inv} of segments){
   const u=x-a,v=t-b,s=clamp((u*dx+v*dt)*inv,0,1);
   best=Math.min(best,(u-s*dx)**2+(v-s*dt)**2);
  }
  return best<121?gain*level*.01*lowerLid74(Math.sqrt(best),E((x-left+3)/12)*E((right+3-x)/12)):0;
 };
}

// Remove the coarse displacement and evaluate the exact same section after
// interpolation. The coarse master itself stays available to the offsetter.
function refineOrbit71(v,s){
 const eye=shape(s),section=orbit71(eye.pts,eye.c,eye.sn),mask=new Float32Array(nv),value=new Float32Array(nv);
 const lower=s.finish7?.[0]?lowerReturn74(eye,s.finish7[0]):null;
 const cheek=new Uint8Array(nv);
 const orbit=(x,t,y)=>section(x,t,y)*form4Ease(t/9)*form4Ease((100-t)/7);
 // Subtract the interpolated tip and re-evaluate its continuous
 // relief alongside the lids. Keep the support mask independent.
 const tip=(x,t,y)=>x<30&&t>50&&t<116&&y< -60?tip75(x,t):0;
 const D=(x,t,y)=>orbit(x,t,y)+(lower?lower(x,t,y):0)-tip(x,t,y);
 for(let i=0;i<nv;i++){
  const a=3*i,x=Math.abs(v[a]),t=-v[a+2],y=v[a+1];
  if(y>=-30||x>104||t<=0||t>116)continue;
  const nose=tip(x,t,y);
  if(x<5||t>100){value[i]=-nose;continue}
  const roll=lower?lower(x,t,y):0;
  value[i]=orbit(x,t,y)+roll;mask[i]=section(x,t,y,1);
  // Keep six steps on the optional lower roll and the upper corner.
  // Do not extend the inner support just to increase tessellation.
  if(roll>.014||(t>50&&Math.abs(value[i])>.04))cheek[i]=1;
  value[i]-=nose;
 }
 return {mask,value,D,cheek};
}
function orbitSupport71(w,v,s,nrm){
 const {mask}=refineOrbit71(v,s);
 for(let i=0;i<nv;i++)if(mask[i]>0){
  const a=3*i,r=.42*mask[i];
  for(let k=0;k<3;k++)w[a+k]-=nrm[a+k]*r;
 }
}
