// Broad changes in material coordinates, before facial controls.
// Keep the seam, ear carrier and jaw underside on the same lattice.
function face76(v,s){
 const E=form4Ease,G=(x,w)=>Math.exp(-((x/w)**2));
 for(let i=0;i<3*nv;i+=3){
  const x=v[i],a=Math.abs(x),y=v[i+1],t=-v[i+2],h=153.14-t;
  // Sculpt a different jaw line for each family. Fade before the ear,
  // latch footprint and neck. Never remap the mouth or eye contours.
  if(s.family77&&y<0&&h>=0&&h<131){
   const band=s.fair77?E((-y-10)/82)*E((125-h)/60):E(-y/(56+36*E((h-14)/46)))*E((131-h)/64);
   const scale=s.family77===2?-.072-.025*G(h-13,21):.072+.116*G(h-6,21);
   v[i]+=x*band*scale;
  }
  if(y>=-26||h<0||h>209||a>=103)continue;
  const k=E((-y-26)/34)*E((103-a)/23),front=k*E(h/12)*E((209-h)/46);
  const bridge=1.01*G(a,12)*G(h-97,24)+.36*G(a,22)*G(h-126,28);
  const inner=.54*G(a-22,11)*G(h-89,18);
  const cheek=.48*G(a-49,25)*G(h-86,8)+.22*G(a-35,35)*G(h-68,15);
  const tip=.45*G(a-9,5)*G(h-70,8)-.19*G(a,4)*G(h-68,4);
  const jaw=2.25*G(h-10,10)-1.1*G(h-38,12);
  // Expand the silhouette without inflating the front of the cheeks.
  v[i]+=Math.sign(x)*jaw*E(a/34)*E((-y-26)/27)*E(h/5);
  v[i+1]-=front*(bridge-inner-cheek+tip+.22*G(h-157,35))+
           k*2.4*G(h,8)*G(a,29);
 }
}
function crease76(f,d){
 const G=(x,w)=>Math.exp(-((x/w)**2)),E=form4Ease;
 const mid=G(f-.50,.29),wing=G(f-.85,.15);
 const rise=mid*(.44+.22*G(d-9.6,2.2)-.23*G(d-6.5,1.45))+
            wing*(.30*G(d-6.4,2.15)-.16*G(d-2,2.3));
 const core=G(f-.47,.26),rim=G(f-.72,.12);
 const edge=.145*G(f-.41,.28)*G(d-5.08,1.03);
 const returnSlope=.117*core*G(d-8,2.26)-(.16*rim+.13*G(f-.27,.16))*G(d-11,3.36);
 const end=G(f-.81,.085)*(.18*G(d-2,2.26)-.14*G(d-4.85,1.6));
 const fold=.083*G(f-.47,.235)*G(d-5.17,.94)+
            G(f-.68,.106)*(.125*G(d-3.96,1.6)+.087*G(d-8.1,1.52));
 return (rise+edge+returnSlope+end+fold)*E((d+4)/4)*E((19-d)/8)*E((f-.04)/.23)*E((1-f)/.13);
}
