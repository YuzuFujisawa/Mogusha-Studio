// Offline diagnostics only. Not included in the editor. Instrument a copy
// of print105-model and retain only triangles intersecting the fit region.
function fitStages6(src){
 const after=(needle,extra)=>{
  if(src.split(needle).length!==2)throw Error('Unexpected model: '+needle);
  src=src.replace(needle,needle+extra);
 };
 after("let shell=verify(sub(hollow,neck),'壳体');", "record6('blank',shell);");
 after('if(a2)shell=kit.lands111(shell);',"record6('lands',shell);");
 after("stage('切出眼眶和视窗');", "record6('split',front,back);");
 after("'眼眶未形成独立孔');", "if(side===1)record6('eyes',front,back);");
 after("stage('合并口部结构');", "record6('windows',front,back);");
 after("name+'配合槽及侧凹位');", "record6(k?'slotsB':'slotsF',part);");
 after('front=kit.install(front,0);back=kit.install(back,1);',"record6('bores',front,back);");
 return src+`\n;const stages6={};
 function record6(k,...solids){
  const all=[];
  for(const solid of solids){
   const {vertProperties:v,triVerts:f}=solid.getMesh();
   for(let i=0;i<f.length;i+=3){
    const a=3*f[i],b=3*f[i+1],c=3*f[i+2];
    const lo=Math.min(v[a+2],v[b+2],v[c+2]),hi=Math.max(v[a+2],v[b+2],v[c+2]);
    if(k==='blank'?lo>42||hi< -42:![-20,0,20].some(z=>lo<=z&&hi>z))continue;
    for(const j of [a,b,c])all.push(v[j],v[j+1],v[j+2]);
   }
  }
  stages6[k]=new Uint8Array(Float32Array.from(all).buffer);
 }\n`;
}
if(typeof module==='object'&&module.exports)module.exports=fitStages6;
