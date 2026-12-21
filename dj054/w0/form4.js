// W0 P4. Sparse shape fields on the P3 rest surface, never on an already
// sculpted position buffer. Positive X is the wearer's left, -Y is anterior.
const form4Keys=['contour','nose4','lip4'];
const form4Ease=t=>t<=0?0:t>=1?1:t*t*t*(10+t*(6*t-15));
const form4Gate=(v,a,b,c,d)=>form4Ease((v-a)/(b-a))*form4Ease((d-v)/(d-c));
const field4Cache=[];
function shapeField4(index){
 if(field4Cache[index])return field4Cache[index];
 const loc=[],offset=[];
 for(let i=0;i<nv*3;i+=3){
  const x=base[i],a=Math.abs(x),sign=Math.sign(x),y=base[i+1],t=-base[i+2];
  if(y>=-2||t< -30||t>151)continue;
  const add=(j,k)=>{if(Math.abs(k)>1e-7){loc.push(i+j);offset.push(k)}};
  const F=form4Gate;
  if(index===0){
   // Temple: no movement on the latch land or the ear base.
   add(0,sign*3.75*F(a,64,99,130,145)*F(t,-30,13,32,84)*form4Ease((-y-7)/44));
  }else if(index===1){
   const w=F(a,17,43,55,88)*F(t,57,84,91,125)*form4Ease((-y-50)/32);
   add(1,-3.65*w);add(0,.84*sign*w);
  }else if(index===2){
   add(0,sign*4.80*F(t,61,101,115,147)*F(a,25,53,90,114)*form4Ease((-y-3)/43));
  }else if(index===3){
   const w=F(a,38,72,86,113)*F(t,2,51,78,127)*form4Ease((-y-14)/47);
   add(1,-3.10*w);add(0,1.12*sign*w);
  }else if(a<30&&y< -78&&t>=25&&t<111){
   const ap=F(t,62,83,90,108)*form4Ease((26-a)/21);
   if(index===4)add(1,-2.75*F(t,25,56,65,87)*form4Ease((23-a)/22));
   if(index===5){add(0,x*.145*ap);add(1,-1.85*ap);add(2,(87-t)*.065*ap)}
   if(index===6){add(2,2.55*ap);add(1,-.55*F(t,66,81,85,101)*form4Ease((18-a)/13))}
  }
 }
 return field4Cache[index]={loc:Uint32Array.from(loc),offset:Float32Array.from(offset)};
}
function form4Apply(dest,s){
 const keys=[...s.contour,...s.nose4];
 // At maximum tip volume a large downward pitch compresses the underside.
 // Ease the combined pitch only, avoiding a sharp inflection below the tip.
 if(keys[6]<0&&keys[5]>0)keys[6]*=1-.54*form4Ease(keys[5]/100);
 for(let j=0;j<7;j++)if(keys[j]){
  const {loc,offset}=shapeField4(j),k=keys[j]*.01;
  for(let i=0;i<loc.length;i++)if(loc[i]<dest.length)dest[loc[i]]+=offset[i]*k;
 }
 const m=spec(s),amount=s.lip4[2]*.01;
 // Keep the closed-mouth relief from the editor on the printable face.
 // This is deliberately a shallow, local deformation. It follows the same
 // curved mouth line and fades before the cheeks, chin and seam land.
 if(!m.op&&(s.mouth.slice(0,5).some(Boolean)||s.lip4[2])){
  const h=m.thickness*.01,volume=1+.45*h,rs=1+.24*h;
  const gain=clamp(m.a/14,.58,1),bow=clamp(m.lift/1.43,0,1);
  const smile=clamp(m.bend/4.6,0,1),fullness=clamp(h,0,1)*(1-smile);
  const line=x=>m.line(x)-.64*gain*bow*Math.exp(-((x/(.225*m.a))**2));
  const slope=(x=>line(x+.1)-line(x-.1));
  for(let i=0;i<Math.min(nv*3,dest.length);i+=3){
   const x=dest[i],ax=Math.abs(x),y=dest[i+1],t=-dest[i+2];
   if(y>-72||t<92||t>144||ax>m.a+10)continue;
   const f=ax/m.a,edge=form4Ease((m.a+10-ax)/(m.a*.46+10))*form4Gate(t,92,105,129,144);
   const r=(t-line(x))/Math.hypot(1,slope(x)*5),fold=1-form4Ease((f-.52)/.55);
   const end=Math.exp(-(((f-.92)/.115)**2)),core=Math.exp(-((f/.55)**2));
   const w=gain*rs*(1-.23*form4Ease((f-.32)/.68)),q=r/(.63*w),size=volume*gain;
   const turn=.83*size*fold*Math.tanh(q)*Math.exp(-((r/(3.9*w))**2));
   const dip=.19*size*fold*Math.exp(-(((r-.23*w)/(.69*w))**2));
   const upper=(.10+.19*bow+.16*fullness)*core*Math.exp(-(((r+1.48*w)/(1.65*w))**2));
   const lower=(.42+.33*fullness)*core*Math.exp(-(((r-2.34*w)/(1.82*w))**2));
   const pocket=(.16+.14*smile)*end*Math.exp(-((r/(1.56*rs))**2))*(1-form4Ease((f-1)/.22));
   const delta=turn+dip+pocket-size*(upper+lower)*(1-form4Ease((f-.67)/.35));
   dest[i+1]+=edge*delta;
  }
 }
 if(!s.lip4[2])return;
 for(let i=0;i<Math.min(nv*3,dest.length);i+=3){
  const x=Math.abs(dest[i]),y=dest[i+1],t=-dest[i+2];
  if(y> -72||t<92||t>144||x>m.a+10)continue;
  const dist=t-m.line(x),h=m.span(x),w=form4Ease((m.a+10-x)/(m.a*.46+10))*form4Gate(t,92,105,129,144);
  const lo=(dist-h-3.4)/5.65,hi=(dist+h+3.3)/5.8;
  // Relief with a gradual shoulder: keep the mouth aperture and seat in XZ.
  const dy=w*(amount>0?1.42:.83)*amount*(.80*Math.exp(-hi*hi)+Math.exp(-lo*lo));
  dest[i+1]-=dy;
 }
}
function signature4(s){return [s.face,s.contour,s.nose4,s.lip4[2]?s.lip4:0,s.lip4[2]?s.mouth.slice(0,5):0].join('|')}
function flow4(a,h,op,params){
 const [cat,corner,thickness]=params||[0,0,0];
 const amp=Math.min(1,a/16)*(op?Math.min(.65,.22+h*.055):1);
 const wave=cat*.026*amp,tail=corner*.021*amp;
 // A single smooth vertical warp of X. The edge, floor, tongue and jaw
 // reference the same deflection, including beyond the two lip corners.
 const flow=x=>{const u=Math.min(1,Math.abs(x)/a),p=u*u;return wave*6.75*p*(1-p)*(1-p)-tail*form4Ease((u-.49)/.51)};
 return {flow,up:Math.max(0,tail)+Math.max(0,-wave),lift:wave*.55,thickness};
}
