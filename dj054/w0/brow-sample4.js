  // Extract a separate connected two-aperture bridge. Do NOT fabricate a
  // guessed aperture on flat stock. Never let optional sampling fail hardware.
  let brow4=null;
  for(const trim of [0,.117,-.193])try{
   const L=out.qaLoops.port,X=Math.max(...L.map(a=>a[0])),top=Math.min(...L.map(a=>a[1])),bot=Math.max(...L.map(a=>a[1]));
   const b=bot+3.1+trim,t=top-5.15+trim*.53,span=X+5.25+trim*.87;
   const desc={center:[0,0,0],axes:[[1,0,0],[0,1,0],[0,0,1]],limits:[[-span,span],[-151,-46],[-b,-t]]};
   const cut=box(desc),raw=keep(source.front.intersect(cut)),q=raw.getMesh();
   if(q.mergeFromVert?.length)throw Error('切缘需要焊接');
   const g={v:q.vertProperties,f:q.triVerts};audit(g);
   const file=binary(g),test=STLAudit.inspect(file.buffer).summary;
   if(test.components.count!==1||!test.checks.closedOrientedEdges||test.signedVolume<=0||raw.genus()!==2||body(g).genus()!==2)throw Error('截面可能碰到眼眶或眉窗边界');
   const xg=g.v;let worst=0;
   for(const side of [-1,1])for(const [x,h] of L){
    let near=Infinity;for(let j=0;j<xg.length;j+=3)near=Math.min(near,(side*x-xg[j])**2+(h+xg[j+2])**2);
    worst=Math.max(worst,Math.sqrt(near));
   }
   if(worst>.001)throw Error('所截试片没有保留完整孔缘');
   files['brow-bridge.stl']=file;
   brow4={genus:2,dimensions:test.bounds.dimensions,checks:test.checks,verticesProjectedDeviation:worst,purpose:'aperture coupon, not wearable',trim};break;
  }catch(e){brow4={error:String(e.message||e)};}
  out.brow4=brow4;
