// Local clearance for the two 3018 latch seats. Displace the carrier
// before normal offsets, seam, bores and magnets. Ear vertices stay put.
function seatLift76(v,s){
 if(s.fair77)return carrier77(v,s);
 for(let i=0;i<Math.min(v.length,nv*3);i+=3){
  const x=v[i],y=v[i+1],z=v[i+2];
  // Translate the front rigidly, fading before the ear inserts.
  v[i+1]-=3.60*form4Ease((-y-5)/50);
  if(s.guard76){
   if(Math.abs(x)<=84||y<=-80||y>=92||z<=-96||z>=104)continue;
   // Blend into the temple over 65 mm. Flatten the crown above the
   // seat without cutting its backing, outer seam or screw lands.
   const weight=form4Ease((Math.abs(x)-84)/18)*form4Gate(y,-80,-15,45,92)*form4Gate(z,-96,-22,36,104);
   const crown=Math.exp(-(((y-14)**2+(z-12)**2)/825));
   v[i]+=Math.sign(x)*(4.15-1.14*crown)*weight;
   continue;
  }
  if(Math.abs(x)<=84||y<=-53||y>=78||z<=-70||z>=104)continue;
  const weight=form4Ease((Math.abs(x)-84)/18)*form4Gate(y,-53,-21,45,78)*form4Gate(z,-70,-18,36,104);
  v[i]+=Math.sign(x)*4.15*weight;
 }
}

// Evaluate in undeformed material coordinates so the protected zone
// cannot drift with the width slider. Use the same field for the seam.
function faceKeys76(v,s){
 if(s.fair77)return controls77(v,s);
 for(let j=0;j<4;j++){
  if(!s.face[j])continue;
  const k=j*L,m=s.face[j]*.00001,keys=faceKeys();
  for(let i=0;i<v.length;i+=3){
   const w=s.guard76&&j<2?form4Ease((-base[i+1]-28)/70):1;
   for(let l=i;l<i+3;l++)v[l]+=keys[k+l]*m*w;
  }
 }
}
// The carrier and its joint frame use rest coordinates, not sculpted
// dimensions. Only the print step cuts the flat land and screw holes.
function carrier77(v,s){
 const E=form4Ease,G=form4Gate,r=restShape75();
 for(let i=0;i<Math.min(v.length,nv*3);i+=3){
  const x=r[i],a=Math.abs(x),y=r[i+1],z=r[i+2];
  v[i+1]-=3.60*E((-v[i+1]-5)/50);
  if(a<=56||y<=-104||y>=92||z<=-136||z>=104)continue;
  const seat=G(y,-80,-15,45,92)*G(z,-96,-22,36,104)*E((a-84)/18);
  const crown=Math.exp(-(((y-14)**2+(z-12)**2)/825));
  const side=G(y,-96,-13,45,92)*G(z,-132,-17,36,104)*E((a-56)/45);
  const free=E((-y+16)/47)*E((-z+9)/44);
  const across=.735033445*z-.678030851*y;
  const fixed=E((.735033445*y+.678030851*z+39)/18)*E((44-Math.abs(across))/17);
  const blend=free*(1-fixed);
  const lift=(4.15-1.14*crown)*seat;
  const design=blend*(4.15*side-lift)+(1-fixed)*fairOffset77(x,y,z,s);
  v[i]+=Math.sign(x)*(lift+design);
 }
}
// All adjustments fade before reaching the ear base. Face width acts
// across the cheek, cheek fullness controls depth below the lower lid.
function controls77(v,s){
 const E=form4Ease,r=restShape75(),keys=faceKeys();
 const [width,cheek,length,chin]=s.face;
 // A narrow cheek and high fullness otherwise pull the temple in opposite
 // directions. Ease out the narrowing above the cheek, clear of the rim.
 const temple=E((-width-15)/85)*(.34+.17*cheek/100);
 const brow=.25*E((width-15)/85);
 // Prevent an overfilled narrow cheek from pulling the lower eye wall.
 const lowerLid=.30*E((-width-25)/75)*E((cheek-20)/80);
 for(let i=0;i<Math.min(v.length,nv*3);i+=3){
  const x=r[i],a=Math.abs(x),y=r[i+1],t=-r[i+2];
  if(y>=-12||t<2)continue;
  const front=E((-y-12)/84),band=front*E((t-6)/64)*E((.678030851*t-.735033445*y-18)/19);
  const fullness=cheek*.01*(1-lowerLid*E((98-t)/33))*band*Math.exp(-(((a-54)/41)**2+((t-87)/31)**2));
  const spread=width*.00057*(1-brow*E((58-t)/17)*E((57-a)/23));
  v[i]+=spread*x*band+1.35*fullness*x/55;
  v[i+1]-=3.6*fullness;
  if(temple&&a>65&&y< -27&&t>12&&t<97){
   const fade=E((a-65)/17)*E((-y-27)/15)*E((t-12)/24)*E((97-t)/20);
   v[i]+=Math.sign(x)*temple*fade*Math.exp(-(((t-47)/15)**2+((y+63)/22)**2));
  }
  const low=E((t-52)/50)*E((-y-12)/49);
  v[i+2]+=keys[2*L+i+2]*length*.000006*low;
  v[i]+=keys[3*L+i]*chin*.000008*low;
 }
}

// Displacements in micrometres, fitted only to the three generated
// masters. Rows follow -Z, columns follow -Y at 10 mm knot intervals.
// Evaluate the same C2 patch on the left and right, in rest coordinates.
const sideKnots77=[
 [
  188,14,-195,-476,-864,-1332,-1690,-1707,-1373,-875,
  361,166,-70,-363,-765,-1293,-1658,-1395,-724,-16,
  552,338,59,-313,-772,-1241,-1362,-636,222,847,
  744,504,138,-443,-1015,-986,-92,1129,1546,1514,
  894,596,165,-604,-1188,48,2574,3407,2687,1748,
  992,668,222,-602,-1044,1328,4100,4100,2783,1521,
  1002,732,309,-458,-754,1285,2615,2326,1647,969,
  841,644,287,-464,-932,-60,-235,-280,30,245,
  552,335,5,-698,-1203,-943,-1722,-1879,-1197,-474,
  331,114,-156,-576,-894,-1183,-2116,-2259,-1689,-990,
  265,181,79,-74,-344,-921,-1642,-1848,-1614,-1224,
  272,289,285,204,-59,-534,-1002,-1255,-1295,-1229,
  300,364,391,321,122,-159,-441,-703,-933,-1131,
 ],
 [
  193,25,-175,-441,-804,-1236,-1576,-1640,-1398,-1000,
  357,141,-118,-451,-925,-1513,-1877,-1623,-982,-292,
  532,274,-66,-532,-1155,-1792,-1971,-1224,-298,429,
  693,406,-34,-731,-1496,-1704,-1049,165,796,991,
  785,481,34,-762,-1388,-297,1752,2433,1908,1179,
  803,516,141,-533,-733,1787,4100,3656,2227,981,
  733,523,233,-244,-100,2269,3267,2406,1412,562,
  530,385,160,-308,-373,822,435,47,55,43,
  249,54,-200,-719,-961,-569,-1590,-1675,-1064,-473,
  78,-140,-386,-743,-1003,-1363,-2290,-2194,-1559,-872,
  75,-34,-167,-373,-723,-1324,-1883,-1897,-1546,-1085,
  132,93,16,-156,-492,-941,-1275,-1381,-1295,-1125,
  197,175,109,-43,-277,-525,-723,-879,-994,-1080,
 ],
 [
  189,25,-182,-474,-903,-1457,-1896,-1893,-1429,-763,
  372,202,-5,-245,-551,-1020,-1472,-1220,-501,206,
  579,406,186,-80,-346,-650,-723,68,764,1120,
  806,600,301,-156,-541,-247,1360,2477,2259,1740,
  1013,705,287,-457,-1024,508,4012,4100,3082,1906,
  1194,818,299,-675,-1372,815,4100,4100,2832,1615,
  1287,947,382,-686,-1450,50,1457,1726,1411,1001,
  1173,915,413,-668,-1659,-1341,-1580,-1160,-378,206,
  879,639,220,-746,-1653,-1777,-2586,-2506,-1558,-577,
  612,397,79,-509,-1048,-1519,-2427,-2514,-1894,-1110,
  486,408,289,76,-264,-890,-1625,-1869,-1677,-1311,
  430,466,478,410,158,-321,-823,-1139,-1251,-1256,
  400,500,573,561,414,150,-163,-492,-806,-1091,
 ],
];
function fairOffset77(x,y,z,s){
 const E=form4Ease,p=-y,t=-z;
 const mask=E((Math.abs(x)-55)/24)*E(p/34)*E((104-p)/28)*E((t-5)/30)*E((139-t)/36)*(1-E((45-p)/22)*E((61-t)/30));
 if(!mask)return 0;
 const knots=sideKnots77[family77(s)-1],u=p/10,w=t/10;
 function basis(d){
  d=Math.abs(d);
  return d>=2?0:d>=1?(2-d)**3/6:(4-6*d*d+3*d*d*d)/6;
 }
 let a=0;
 for(let j=Math.max(1,Math.floor(w)-1);j<=Math.min(13,w+2);j++){
  let b=0;
  for(let i=Math.max(1,Math.floor(u)-1);i<=Math.min(10,u+2);i++)b+=basis(i-u)*knots[10*(j-1)+i-1];
  a+=basis(j-w)*b;
 }
 return mask*a*.001;
}
