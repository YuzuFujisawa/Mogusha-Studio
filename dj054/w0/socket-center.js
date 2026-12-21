// Rare second near-coincident edge at the inner mouth throat. Only after
// the existing socket weld, and only at the exact projected midline anchor.
// Do not touch outer sculpt, the hardware, or change any QA threshold.
function finishSocketCenter(mesh,m){
 const targets=lipRing(m,0),{v,f}=mesh;
 const pairs=[];
 for(let i=0;i<f.length;i+=3)for(let k=0;k<3;k++){
  const a=f[i+k],b=f[i+(k+1)%3];if(a>=b)continue;
  const u=a*3,t=b*3;
  if(Math.max(Math.abs(v[u]),Math.abs(v[t]))>5e-7||v[u+1]!==v[t+1]||v[u+2]!==v[t+2]||v[u+1]>-60)continue;
  const dx=Math.abs(v[u]-v[t]);if(!(dx>0&&dx<=5e-7))continue;
  const keep=Math.abs(v[u])<Math.abs(v[t])?a:b;
  if(Math.abs(v[keep*3])>1e-10||!targets.some(([x,h])=>Math.abs(x)<1e-10&&Math.fround(-h)===v[t+2]))continue;
  pairs.push([keep,keep===a?b:a,dx,'socket']);
 }
 if(pairs.length!==1)return null;
 return weldPair91(mesh,pairs[0]); // two incident faces, link condition, no fan flips
}
