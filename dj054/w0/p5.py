"""P5: preview-only geometry, plus a new preset made of existing P4 values."""
def integrate(s,w):
    def edit(a,b):
        nonlocal s
        assert s.count(a)==1,(s.count(a),a[:100]);s=s.replace(a,b)
    # P4 worker, old JSON values, OBJ and printable cutter expressions stay unchanged.
    a=s.index('const lineTex=document.createElement');b=s.index('function disposeGroup()',a)
    s=s[:a]+(w/'w0/mouth5.js').read_text()+'\n'+s[b:]
    edit("let sampleView=0,partSig='',built=null,headMouthSig='';", "let sampleView=0,partSig='',built=null;")
    edit('previewMouth(s);openUniform.value=m.op?1:0;', 'lipSkin5.refresh(s,gap);')
    a=s.index('function showWell(s,m){');b=s.index('let bank53=',a)
    s=s[:a]+'''function showWell(s,m){
 // The editor's inner wall and dish are part of the lip skin.
 if(s.oral===4)flatTeeth5(s,m);else if(s.oral>1)previewTeeth(s)
}

'''+s[b:]
    edit("['猫嘴',[-6,0,30,0,0],[88,28,12]]", "['猫嘴',[39,0,98,0,0],[57,-44,0]]")
    edit('`浅嘴线 · 宽 ${(m.a*2).toFixed(1)} mm`','`闭口 · 宽 ${(m.a*2).toFixed(1)} mm`')
    edit('<small>P4</small>','<small>P6</small>')
    edit('function view(i){sampleView=0;', 'let focusLips5=false;\nfunction view(i){focusLips5=i===3&&group===3;sampleView=0;')
    edit('group===3?2.7:1.59','group===3?4.22:1.59')
    edit('group===3?-106:-53','group===3?-115:-53')
    edit('function setTab(i){if(i===1)', 'function setTab(i){if(i!==3&&focusLips5){focusLips5=false;view(0)}if(i===1)')
    edit('cam.position.set(pan+900*Math.sin(yaw)*Math.cos(pitch),21-900*Math.cos(yaw)*Math.cos(pitch),center+900*Math.sin(pitch));cam.lookAt(pan,21,center);', '''const eyeY5=focusLips5&&group===3?-102:21;
 cam.position.set(pan+900*Math.sin(yaw)*Math.cos(pitch),eyeY5-900*Math.cos(yaw)*Math.cos(pitch),center+900*Math.sin(pitch));cam.lookAt(pan,eyeY5,center);''')
    edit('// DJ03: head preview is a projected aperture;', '// P5: mouth preview uses a local surface;')
    edit('  const result=await PrintPreflight.run(K,out,(g,part,tick)=>{', '  const inspect5=()=>PrintPreflight.run(K,out,(g,part,tick)=>{')
    edit('  if(out.ashe){result.ashe=out.ashe;result.warning=true}', '''  let result=await inspect5();
  // Retry only an unsuccessful case. A P4-compatible, extremely short
  // median edge must also belong to one of the offending triangle pairs.
  const self5=result.parts.front.result.selfIntersection;
  if(result.blocked&&s.mouth[1]&&o.chin&&self5.complete&&self5.potentialPairs>0&&self5.examples.length===self5.potentialPairs){
   const {v,f}=out.front;
   const midpoint5=j=>{for(let k=3*j;k<3*j+3;k++)if(Math.abs(v[3*f[k]])<.000006)return true;return false};
   if(self5.examples.every(e=>midpoint5(e.faceA)&&midpoint5(e.faceB))){
    const fix=throat4(out.front,spec(s),true);
    if(fix){
     audit(fix.mesh);out.front=fix.mesh;
     out.socketWeld={...out.socketWeld,steps:(out.socketWeld?.steps||0)+fix.steps,shift:Math.max(out.socketWeld?.shift||0,fix.shift),retry5:self5.potentialPairs};
     progress('复核口腔中线与整套装配…');result=await inspect5();
    }
   }
  }
  if(out.ashe){result.ashe=out.ashe;result.warning=true}''')

    edit('Ashe-3018-W0-P4-AS1-R12','Ashe-3018-W0-P5-AS1-R12')
    assert s.count('W0-Studio-3018-P4-AS1')==2
    s=s.replace('W0-Studio-3018-P4-AS1','W0-Studio-3018-P5-AS1')
    return s
