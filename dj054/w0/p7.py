def integrate(s,w):
    d=w/'w0'
    def e(a,b,n=1):
        nonlocal s
        if s.count(a)!=n:raise ValueError((s.count(a),n,a[:120]))
        s=s.replace(a,b)
    def both(a,b):e(a,b,2)
    both('formRev:4,contour:', 'formRev:4,finish7:p7Default(),contour:')
    both('function sculpt104(dest,s,mm=s.side104){', (d/'master75.js').read_text()+'\nfunction sculpt104(dest,s,mm=s.side104){')
    both(' dest.set(base.subarray(0,dest.length));', ''' dest.set(base.subarray(0,dest.length));
 dest.set(restShape75().subarray(0,dest.length));''')
    both('function form4Apply(dest,s){',(d/'surface7.js').read_text()+'\nfunction form4Apply(dest,s){')
    both(' // Only the broad, user-controlled volume', ' shape7(dest,s);\n // Only the broad, user-controlled volume')
    both("function signature4(s){return [s.face,", "function signature4(s){return [geometryKey7(s),s.face,")
    both('let s=empty();s.face=a.face.slice();', '''let s=empty();s.face=a.face.slice();
 if(a.finish7!==undefined&&(!ok(a.finish7,4)||a.finish7.some(x=>x<0)))throw Error('精修参数无效');
 s.finish7=a.finish7?a.finish7.slice():p7Neutral();''')
    e('let s=empty(false);s.face=', 'let s=empty(false);s.finish7=p7Neutral();s.face=')
    e('let s=empty();s.face=[0,1,4,5]', 'let s=empty();s.finish7=p7Neutral();s.face=[0,1,4,5]')
    both('if(s.nose4.some(Boolean)||s.contour.some(Boolean)||s.lip4[2]){','if(s.finish7.some(Boolean)||s.nose4.some(Boolean)||s.contour.some(Boolean)||s.lip4[2]){')
    both('sculpt104(ref,{...s,contour:', 'sculpt104(ref,{...s,finish7:p7Neutral(),contour:')
    both('function portGap(s){return gap2D(shape(s).pts,portOffset(sightLoop(s),portFlare(s)))}', '''function portGap(s){const pts=shape(s).pts;return gap2D(eyeProfile7(s,pts)?.rim||pts,portOffset(sightLoop(s),portFlare(s)))}
'''+(d/'eye7.js').read_text())
    both("let outline=shape(s).pts;\n for(let side of [-1,1]){", "let outline=shape(s).pts;const lids7=eyeProfile7(s,outline);\n for(let side of [-1,1]){")
    both("let old=front.genus();front=verify(sub(front,cut(outline.map(([x,y])=>[side*x,-y]),1,-170,-22)),'眼眶');", """let old=front.genus();
 const lid7=lids7?eyeTool7(lids7,side,refined||{v,f:body},w):null;
 const bore7=lid7?mesh(lid7.v,lid7.f):cut(outline.map(([x,y])=>[side*x,-y]),1,-170,-22);
 front=verify(sub(front,bore7),'眼眶');""")
    both('viewport:{style:s.portStyle,','viewport:{lidRollMm:lids7?.radius||0,style:s.portStyle,')
    e('const paperUniform={value:0};', 'const paperUniform={value:0};\n'+(d/'lid-view7.js').read_text())
    e('sh.uniforms.paperOn=paperUniform;', 'sh.uniforms.lidOn7=lidActive7;sh.uniforms.paperOn=paperUniform;')
    e('uniform float paperOn; uniform sampler2D eyeField;', 'uniform float paperOn; uniform float lidOn7; uniform sampler2D eyeField;')
    e('if(paperOn>.5 && dye.b<.11', 'if((paperOn>.5||lidOn7>.5) && dye.b<.11')
    e('const wearing=paperActive(s);paperUniform.value=', 'const wearing=paperActive(s);displayLids7(s,wearing);paperUniform.value=')
    e('JSON.stringify([wearing,paper.line,eyeMode,group,s.index', 'JSON.stringify([wearing,paper.line,eyeMode,group,sampleView,s.finish7,s.index')
    e(" if(s.show){const loop=sightLoop(s),warn=", """ if(lidOuter7){brush.beginPath();lidOuter7.forEach(([x,t],i)=>i?brush.lineTo(x,t):brush.moveTo(x,t));brush.closePath();brush.fillStyle='#00ff00';brush.fill()}
 if(s.show){const loop=sightLoop(s),warn=""")
    e('aimPreview6(s);syncOral(s,gap);','lidGroup7.position.y=-gap/2;aimPreview6(s);syncOral(s,gap);')
    e('const sig=[s.face,s.contour,s.nose4].join', 'const sig=[geometryKey7(s),s.face,s.contour,s.nose4].join')
    e('JSON.stringify([s.index,s.styles[s.index],s.face,s.contour,s.nose4])','JSON.stringify([s.index,s.styles[s.index],s.face,s.contour,s.nose4,s.finish7])')
    e('const baseY=Math.max(...pts.map(([x,t],i)=>depths[i]-slope*(x-p0)-rise*(t-t0)))+3.4;', '''const baseY=Math.max(...pts.map(([x,t],i)=>depths[i]-slope*(x-p0)-rise*(t-t0)))+3.4;
 const edge7=lidOuter7?eyeProfile7(s,pts):null;''')
    e('depths[i]-.09,-(t0+b*scale)', 'depths[i]+(edge7?edge7.rows[6][i][2]-.035:-.09),-(t0+b*scale)')
    e('if(group!==3)s.lip4=state.lip4;', 'if(group!==3)s.lip4=state.lip4;if(group!==2||faceBank4!==3)s.finish7=state.finish7;else s.finish7=p7Neutral();')
    e("['鼻梁高度','鼻尖大小','鼻尖翘度'],'鼻子']]", "['鼻梁高度','鼻尖大小','鼻尖翘度'],'鼻子'],['finish7',['眼睑立体','柔和下颌','鼻尖柔化','唇齿细节'],'精修']]")
    e("['基础脸型','轮廓','鼻子']", "['基础脸型','轮廓','鼻子','精修']")
    e("'斜侧或侧面看鼻尖'][faceBank4]", "'斜侧或侧面看鼻尖','0 为原形 · 按住对比'][faceBank4]")
    e("'还原'+faceGroups4[faceBank4][2]", "faceBank4===3?'推荐精修':'还原'+faceGroups4[faceBank4][2]")
    e('if(group===2){groupFace4().fill(0);state.side104=0}', 'if(group===2){if(faceBank4===3)state.finish7=p7Default();else groupFace4().fill(0);state.side104=0}')
    e('let input=v=>{slideValues()[j]=clamp(v,-100,100);', '''if(i===2&&faceBank4===3)el.min=0;
 let input=v=>{slideValues()[j]=clamp(v,+el.min,100);''')
    # Continuous fine volume, not painted shading. Stored presets and motion
    # remain shared; the added falloff is disabled for legacy roles.
    both('const m={a,h,cy,bend,r,depth,clear:play/100,line,span,op,...profile};', 'const m={a,h,cy,bend,r,depth,clear:play/100,line,span,op,...profile,detail7:(s.finish7?.[3]||0)*.01};')
    both('const sharp=.5+.5*Math.tanh(normal/(.365-.055*f*f));','const sharp=.5+.5*Math.tanh(normal/(.365-.055*f*f+.037*m.detail7));')
    both('return edge*size*fade*delta;', '''const arc7=bell(f/.66)*(.105*bell((r-2.01)/1.85)-.052*bell((r+2.55)/2.40));
  const tip7=bell((f-.77)/.23)*bell((r-.35)/1.5)*.038;
  return edge*size*fade*(delta+shoulder*m.detail7*(tip7-arc7));''')
    # No reduction in audit criteria. Rebuild the *same sculpt* only on
    # a CSG sliver. The retry changes the cutter sampling, not user state.
    both('function lipTool(m,F,preview=false){', 'function lipTool(m,F,preview=false,recut7=false){')
    both('last=roll[0][0],N=224,V=[],I=[];', 'last=roll[0][0],N=recut7?240:224,V=[],I=[];')
    both('V.push(x,F(x,t)+z,-t);','V.push(x,F(x,t)+z-(recut7&&k===1?.044:0),-t);')
    both('const bore=lipTool(m,F);audit(bore);','const bore=lipTool(m,F,false,s.retryLip7);audit(bore);')
    both('   if(!repaired)throw error;', '''   if(!repaired){
    if(eyeLoop&&s.retryRim7===true&&eyeProfile7(s,eyeLoop)&&rimSliver75(g,eyeLoop))error.rimSliver75=true;
    throw error;
   }''')
    e(' const out=headBuild(K,s,progress,o.smooth,o.nose,o.chin,o.insertBack,o.detail,false,false,true,true,true,o.rearFdm===true);', ''' let out;
 const retry7=[[false,false]];
 if(s.finish7.some(Boolean)){
  if(s.mouth[1])retry7.push([true,false]);
  if(s.finish7[0])retry7.push([false,true]);
  if(s.finish7[0]&&s.mouth[1])retry7.push([true,true]);
 }
 for(const [i,[retryLip7,retryRim7]] of retry7.entries()){
  if(i)progress('重采样开口曲面 · '+i);
  try{
   out=headBuild(K,{...s,retryLip7,retryRim7},progress,o.smooth,o.nose,o.chin,o.insertBack,o.detail,false,false,true,true,true,o.rearFdm===true);
   out.viewport.sampling7={retry:i,rimSliver75:retryRim7===10&&i>0,eyeSteps:retryRim7===10?10:retryRim7?8:6,lipSteps:retryLip7?240:224,entryOverlap:retryLip7?.044:0};break;
  }catch(e){
   if(!String(e.message).includes('网格体积或退化面异常'))throw e;
   if(i+1===retry7.length){
    // Last eight-step cut failed only at the rolled rim. Preserve the
    // lip sampling and run one final ten-step cut before full inspection.
    if(!e.rimSliver75||retryRim7!==true||o.recrop71)throw e;
    retry7.push([retryLip7,10]);
   }
  }
 }''')
    e("if(result.viewport){const v=result.viewport;row('眉部视窗',", """if(result.viewport){const v=result.viewport;
   const r=v.sampling7;
   row('眼眶与唇缘 · 实际加工',[v.lidRollMm?'保留眼洞，向外倒圆上限 '+fmt(v.lidRollMm,2)+' mm · '+r.eyeSteps+' 段':'原轮廓直切（精修为零或当前眼角、间距不适合倒圆）',r.retry?'重新采样 '+r.retry+' 次后完整复检，嘴沿 '+r.lipSteps+' 段。':'没有触发开口重切。'],'warn');
   row('眉部视窗',""")
    both('const base=(single?2.36:1.68)*','const base=(single?2.36:1.68)*(1+m.detail7*(normal?.13:.05))*')
    both('crown=d.base*(1-.08*side);','crown=d.base*(1-.08*side)*(1-.085*m.detail7*smooth53((w-.44)/.39));')
    both('const fang=(d.single&&k<0)?0:d.point*(.62*Math.exp(-4.4*u*u)+.38*Math.exp(-1.21*u*u));','''const apex7=.62+.07*m.detail7;
 const fang=(d.single&&k<0)?0:d.point*(apex7*Math.exp(-(4.4-.5*m.detail7)*u*u)+(1-apex7)*Math.exp(-1.21*u*u));''')
    both('edge*size*fade*(delta+shoulder*m.detail7*(tip7-arc7))','edge*size*fade*(delta+shoulder*m.detail7*.40*(tip7-arc7))')
    both('const fold=.055*Math.exp(-((u/.12)**2)-(((v-.04)/.46)**2));', '''const fold=(.055+.053*m.detail7)*Math.exp(-((u/(.12+.022*m.detail7))**2)-(((v-.04)/.46)**2));
  const curve7=1+m.detail7*(.11-.18*z+.09*Math.exp(-((Math.abs(u)-.28)**2)/.047));''')
    both('*(1+d.size*.0021)*top*(1-fold)', '*(1+d.size*.0021)*top*(1-fold)*curve7')
    both('let d=Math.min(80-x,t-47,129-t,-58-y);','''const orbit7=!!s.finish7?.[0]&&x>9&&x<95&&t>8&&t<103&&y< -50;
  // Preserve nasal smoothing across the inner edge of the orbital zone.
  const nasal=Math.min(26-x,t-54,106-t,-58-y);
  let d=orbit7?Math.max(nasal,Math.min(95-x,x-9,t-8,115-t,-50-y)):Math.min(80-x,t-47,129-t,-58-y);
  // Extend the same bicubic reconstruction over the entire front.
  d=Math.max(d,Math.min(96-x,t+84,-y-36));''')
    both('for(const [l,r,u,b] of boxes)d=Math.min', 'for(const [l,r,u,b] of (orbit7?boxes.slice(1):boxes))d=Math.min')
    e("r.lastChild.textContent=label});", "if(group===2&&faceBank4===3){el.style.setProperty('--l','0%');el.style.setProperty('--r',p+'%');label=String(v);el.setAttribute('aria-valuetext',label)}r.lastChild.textContent=label});")
    e('const autosave=\'mogusha:w0:studio:p4\'',"const autosave='mogusha:w0:studio:p7'")
    e("const sources=['mogusha:w0:studio:as1'", "const sources=['mogusha:w0:studio:p4','mogusha:w0:studio:as1'")
    e('const live=new Set([JSON.parse(localStorage.getItem(prior))', '''const p4key='mogusha:w0:studio:p4';
  const live=new Set([JSON.parse(localStorage.getItem(p4key))?.paper?.id,...(JSON.parse(localStorage.getItem(p4key+':library'))||[]).map(x=>x.data?.paper?.id),JSON.parse(localStorage.getItem(prior))''')
    e('<small>P6</small>', '<small>P7</small>')
    e('W0-Studio-3018-P6-AS1','W0-Studio-3018-P7-AS1',2)
    e('Ashe-3018-W0-P6-AS1-R12','Ashe-3018-W0-P7-AS1-R12')
    # Only the authorized relative-height table is included, not its source mesh.
    orbit=(d/'orbit71.js').read_text().replace('__TABLE__',(d/'orbit71.json').read_text())
    both('const p7Neutral=',orbit+'\nconst p7Neutral=')
    both('const orbit7=!!s.finish7?.[0]&&x>9', 'const orbit7=x>9')
    both('if(s.finish7.some(Boolean)||s.nose4.some(Boolean)||s.contour.some(Boolean)||s.lip4[2]){','{')
    both('sculpt104(ref,{...s,finish7:p7Neutral(),contour:[0,0,0,0],nose4:[0,0,0],lip4:[0,0,0]},0);', '''ref.set(base.subarray(0,ref.length));
  for(let j=0;j<4;j++)if(s.face[j]){
   const k=j*L,m=s.face[j]*.00001,keys=faceKeys();
   for(let i=0;i<ref.length;i++)ref[i]+=keys[k+i]*m;
  }''')
    e("'0 为原形 · 按住对比'", "'眼窝随眼型 · 按住对比'")
    e('<small>P7</small>','<small>P7.5-F</small>')
    e("const autosave='mogusha:w0:studio:p7'", "const autosave='mogusha:w0:studio:p71'")
    e("const sources=['mogusha:w0:studio:p4'", "const sources=['mogusha:w0:studio:p7','mogusha:w0:studio:p4'")
    e('const live=new Set([JSON.parse(localStorage.getItem(p4key))', '''const p7key='mogusha:w0:studio:p7';
  const live=new Set([JSON.parse(localStorage.getItem(p7key))?.paper?.id,...(JSON.parse(localStorage.getItem(p7key+':library'))||[]).map(x=>x.data?.paper?.id),JSON.parse(localStorage.getItem(p4key))''')
    from w0.orbitbuild71 import add71
    return add71(s,d).replace('W0-P7-AS1','W0-P75F-AS1').replace('3018-P7-AS1','3018-P75F-AS1')
