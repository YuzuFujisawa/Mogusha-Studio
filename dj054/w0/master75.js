// The original quad topology is the carrier for a continuous rest surface.
// Ribs in the design cage are spaced 10 mm vertically and 10 degrees
// around a vertical axis. Values are control radii, not samples on the skin.
// A cubic B-spline has a shared tangent and curvature between adjacent ribs.
const cage75=[
 // dome and forehead
 [ 94, 94, 95, 97, 99,100,100, 99, 98], // T = -90
 [100,100,101,103,105,106,106,105,104],
 [104,104,105,107,109,110,111,111,110],
 [106,106,107,109,110,112,113,113,112],
 [107,107,108,110,112,113,114,114,113],
 [108,108,109,111,112,114,115,115,114],
 [108,108,109,111,113,114,115,115,114],
 [107.5,108,109,110.5,112,114,115,115,114],
 [107,107,108,109.5,111.5,113,114,114,113],
 [105.5,106,106.5,108,110,112,113.5,113.5,113], // T = 0
 // brow and uncut eye bed. Lid relief follows the eight handles later.
 [104,104,105,106.5,108.5,111,112.5,112.5,112],
 [102,101.5,102.5,104,106.5,109,111,111,111],
 [100,99,99.5,101,103,107,109.5,110,110],
 [98,96.5,96,97,99,103.5,107,108,108],
 [97,94.5,93,93,95,100,104,105,105],
 [98,95,92,91,92,97,101.5,102,102],
 // cheekbone, philtrum and continuous return to the jaw
 [101,98,94.5,93,94,97.5,99,99,99],
 [105,100,98,96.5,97,98,97.5,97,96],
 [105,102,98.5,97.5,97.5,97,95,93,91],
 [102.05,100.25,97,96,96,94.5,91,87,83],
 [97.30,96.10,94.5,93.5,92.5,90,85,80,76],
 [94,93,91,90,88,83,76,70,65],
 [91,89.5,87,85,80,71,63,57,52],
 [88,86,82,75,63,54,48,43,39],
 [85,81,72,61,50,43,40,37,35]
];
function cubic75(a,b,c,d,u){
 const w=1-u;
 return (a*w*w*w+b*(4-6*u*u+3*u*u*u)+c*(4-6*w*w+3*w*w*w)+d*u*u*u)/6;
}
function radius75(angle,t){
 const f=angle/10,j=Math.floor(f),g=t/10+9,i=Math.floor(g);
 const ring=k=>{
  const v=cage75[Math.max(0,Math.min(cage75.length-1,k))];
  return cubic75(v[Math.abs(j-1)],v[j],v[j+1],v[Math.min(j+2,8)],f-j);
 };
 return cubic75(ring(i-1),ring(i),ring(i+1),ring(i+2),g-i);
}
// The narrow tip sits above a broader, continuously lofted upper lip.
// Evaluate its relief in projected millimetres, also at subdivision points.
function tip75(x,t){
 const bridge=form4Ease((86-t)/12);
 const crown=6.65*Math.exp(-((x/(6.76+.52*bridge))**2)-(((t-84.52)/(7.73+1.28*bridge))**2));
 const returnToLip=.64*Math.exp(-((x/10.5)**2)-(((t-96.6)/6.4)**2));
 // Taper the last few millimetres without lengthening the bridge.
 // The narrow summit and its broad shoulder cancel below the tip.
 const summit=.48*Math.exp(-((x/3.18)**2)-(((t-86.03)/3.45)**2));
 const shoulder=.39*Math.exp(-((x/5.85)**2)-(((t-84.52)/5.65)**2));
 return (crown+returnToLip+summit-shoulder)*form4Ease((30-Math.abs(x))/6)*form4Ease((t-50)/8)*form4Ease((116-t)/7);
}
// Evaluate once on the undeformed lattice. Facial expressions, old save
// keys and the local editing fields remain offsets on the new rest shape.
let rest75;
function restShape75(){
 if(rest75)return rest75;
 const out=base.slice(0,3*nv),E=form4Ease;
 for(let i=0;i<out.length;i+=3){
  const x=base[i],u=Math.abs(x),y=base[i+1],t=-base[i+2];
  if(y>=-25||t<=-89||t>155)continue;
  const forward=-y-9,r=Math.hypot(u,forward),a=Math.atan2(u,forward)*180/Math.PI;
  if(a>=75||r<25)continue;
  // Carry the dome transition across the full forehead to avoid a band
  // of rapid normal change between the upper ribs.
  const blend=E((t+89)/94)*E((75-a)/22)*E((forward-16)/27);
  // At the underside of the chin, continue along the original material
  // coordinates instead of collapsing multiple rows onto one polar ray.
  const cap=E((t-107)/35),ridge=Math.exp(-((u/24)**2));
  const dr=radius75(a,t)-r;
  const dx=x*dr/r,dy=-forward*dr/r;
  out[i]+=blend*((1-cap)*dx-cap*.053*x);
  out[i+1]+=blend*((1-cap)*dy+cap*(1.1-3.65*ridge)-tip75(out[i],t));
 }
 return rest75=out;
}
