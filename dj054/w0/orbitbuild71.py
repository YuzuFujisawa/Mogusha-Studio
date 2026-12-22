def add71(s,d):
    def both(a,b):
        nonlocal s
        assert s.count(a)==2,(a,s.count(a))
        s=s.replace(a,b)
    both(' const closed6=s.mouth[1]?null:closedPatch6(v,spec(s));',' orbitSupport71(w,v,s,nrm);\n const closed6=s.mouth[1]?null:closedPatch6(v,spec(s));')
    both(' const m=spec(s),N=detail?6:3,weight=', ' const orbit=refineOrbit71(v,s);\n const m=spec(s),N=detail?6:3,weight=')
    both('  d=Math.min(d,Math.max(x-m.a-10,Math.abs(t-m.line(x))-m.h-8));','''  // Keep the orbital surface continuous up to and across the brow
  // aperture. It is still pierced later using the same projected outline.
  if(orbit7){
   const cover=Math.min(x-9,95-x,t-8,103-t,-50-y);
   d=Math.max(d,Math.min(cover,8*form4Ease((75-t)/12)));
   if(orbit.mask[i]>.01)d=Math.max(d,8*form4Ease(orbit.mask[i]*4));
  }
  // Keep the lip seam untouched while carrying the face patches around it.
  if(m.op)d=Math.min(d,Math.max(x-m.a-2,Math.abs(t-m.line(x))-m.h-2));
  else d=Math.min(d,Math.max(x-m.a-5,Math.abs(t-m.line(x))-5));''')
    both('const fine=detail&&ids.every(id=>weight[id]>.99999&&Math.abs(v[3*id])<12&&v[3*id+2]<-66&&v[3*id+2]>-96);','''// The small tip needs the same tessellation as the upper lid.
  // Mark every touching quad fine so a 12-step edge can always meet 6.
  const tipPoint=id=>Math.abs(v[3*id])<12&&v[3*id+2]<-70&&v[3*id+2]>-99&&v[3*id+1]<-72;
  const fine=detail&&(ids.every(id=>weight[id]>.99999&&Math.abs(v[3*id])<22&&v[3*id+2]<-61&&v[3*id+2]>-101)||ids.some(i=>tipPoint(i)||orbit.mask[i]>.54||orbit.cheek?.[i]||
   // Subdivide the fading nasal and temple returns without thickening
   // the support mask.
   (orbit.mask[i]>.10&&v[3*i+2]>-50&&(Math.abs(v[3*i])<34||Math.abs(v[3*i])>76))));''')
    both('  for(let k=0;k<3;k++)vertices.push(base[k]+scale*delta[k]);','''  for(let k=0;k<3;k++)vertices.push(base[k]+scale*delta[k]);
  if(!linear&&w>0&&Math.abs(base[0])<105&&base[2]>-116&&base[1]<-37){
   const D=orbit.value,g=u>=t?(1-u)*D[a]+(u-t)*D[b]+t*D[c]:(1-t)*D[a]+u*D[c]+(t-u)*D[d];
   let p=0;
   for(let n=0;n<16;n++)p+=basis[i][n%4]*basis[j][n>>2]*D[ids[n]];
   const off=orbit.D(Math.abs(vertices[3*index]),-vertices[3*index+2],vertices[3*index+1]);
   vertices[3*index+1]+=w*(off-(g+scale*w*(p-g)));
  }''')
    # Three nested levels. Every neighbour of a 12x12 block shares two
    # points with a 6x6 block's mask; never generate a 12-to-3 border.
    both('N=detail?6:3,weight=', 'N=detail?12:3,weight=')
    both('const dense=new Set(),steps=new Uint8Array(selected.length);','const dense=new Set(),crest73=new Set(),steps=new Uint8Array(selected.length);let crestCount73=0;')
    both('steps[i/4]=fine?6:3;', '''const crest=fine&&ids.every((j,k)=>weight[j]>.999&&active.has(key(ids[(k+1)%4],j)))&&
   (ids.every(tipPoint)||(ids.every(j=>orbit.mask[j]>.54)&&ids.some(j=>orbit.value[j]>2.05)));
  steps[i/4]=crest?12:fine?6:3;
  if(crest){
   crestCount73++;
   for(let j=0;j<4;j++)crest73.add(key(ids[j],ids[(j+1)%4]));
  }''')
    both('const hop=n===6&&!dense.has(reverse)?2:1;', '''if(n===12&&!dense.has(reverse))throw Error('眼窝高密边界缺少过渡面');
   const hop=(n===6&&!dense.has(reverse))||(n===12&&!crest73.has(reverse))?2:1;''')
    both('segments:3,fineQuads,maxOffset,','segments:3,fineQuads:fineQuads-crestCount73,crestCount73,maxOffset,')
    both('function refineFace04(v,s,detail=true,closed=null,smooth=true){',
         (d/'eye-sampling74.js').read_text()+'\nfunction refineFace04(v,s,detail=true,closed=null,smooth=true){')
    both(' let removed6=0;', """ const eyeLoop74=shape(s).pts;
 const boreSamples74=smooth&&!eyeProfile7(s,eyeLoop74)
   ?separateBore74(vertices,faces,nv,eyeLoop74):0;
 let removed6=0;""")
    both('crestCount73,maxOffset,','crestCount73,boreSamples74,maxOffset,')
    def once(a,b):
        nonlocal s
        assert s.count(a)==1,(a,s.count(a))
        s=s.replace(a,b)
    once('    function part(data,color) {', (d/'orbit-normal73.js').read_text()+'\n    function part(data,color) {')
    once('      g.computeVertexNormals();\n      g.computeBoundingBox();','      g.computeVertexNormals();\n      if(data===out.front)eyeNormals73(g);\n      g.computeBoundingBox();')
    once("row('鼻尖局部细分',['细分为 6 × 6 的曲面块共 '+out.smoothing.fineQuads+' 块。请结合实际切片复核。']", "row('鼻尖与眼窝细分',['6 × 6 曲面块 '+out.smoothing.fineQuads+' 块，眼窝 12 × 12 加密 '+out.smoothing.crestCount73+' 块。请结合实际切片复核。']")
    once('const get=localEyeSurface(pos,body),rows=profile.rows','const get=orbitView71.project(),rows=profile.rows')
    once('paperSurface=localEyeSurface(pos,body);','paperSurface=orbitView71.project();')
    once('y+d-(j===0?.055:0),-t','y+d-(j===0?.014:0),-t')
    once('function flatTeeth5(s,m){',(d/'orbit-view71.js').read_text()+'\nfunction flatTeeth5(s,m){')
    once('else fastNormal4(head.geometry,body,pos)}','else fastNormal4(head.geometry,body,pos);orbitView71.update(s)}')
    once('lidGroup7.position.y=-gap/2;', 'orbitView71.visible(gap);lidGroup7.position.y=-gap/2;')
    # Non-adjacent contacts strictly at the rounded eye wall can be caused by
    # tangency with the refined surface. Retry the cutter once, never the audit.
    once('const retry7=[[false,false]];', 'const retry7=o.recrop71?[[o.keepLip71===true,o.recrop71]]:[[false,false]];')
    once('if(s.finish7.some(Boolean)){\n  if(s.mouth[1])retry7', 'if(!o.recrop71&&s.finish7.some(Boolean)){\n  if(s.mouth[1])retry7')
    once('const out=buildAshe3018(K,s,progress,o,master);', 'let out=buildAshe3018(K,s,progress,o,master);')
    once('  const self5=result.parts.front.result.selfIntersection;', '''  const first71=result.parts.front.result.selfIntersection;
  // A failed solid may already have selected eight rows after a degenerate
  // triangle at six. Allow one recut of the same fillet, then rerun all QA.
  const previous71=out.viewport.sampling7;
  if(result.blocked && out.viewport.lidRollMm && [6,8].includes(previous71.eyeSteps) &&
    first71.complete && first71.potentialPairs && first71.examples.length===first71.potentialPairs &&
    first71.examples.every(({center:[x,y,z]})=>y< -40&&shape(s).pts.some(([u,t])=>Math.hypot(Math.abs(x)-u,z+t)<1.7))){
    progress('沿原眼型复切倒圆并完整复检…');
    const fresh=buildAshe3018(K,s,progress,{...o,keepLip71:previous71.lipSteps===240,recrop71:previous71.eyeSteps===8?10:true},master);
    fresh.viewport.sampling7.firstContacts=first71.potentialPairs;
    fresh.viewport.sampling7.retry=previous71.retry+1;out=fresh;result=await inspect5();
  }
  const self5=result.parts.front.result.selfIntersection;''')
    # More triangles, not a weaker gate: keep epsilon, BVH predicate and
    # complete=true unchanged. Only the bounded front scan gets more time.
    once('samples:8000,selfCheck:true,part,loops:',"samples:8000,selfCheck:true,part,pairLimit:part==='front'&&out.smoothing?.crestCount73?36000000:20000000,loops:")
    return s
