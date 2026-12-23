def integrate(s,d):
    def e(a,b,n=1):
        nonlocal s
        if s.count(a)!=n: raise ValueError((s.count(a),n,a[:120]))
        s=s.replace(a,b)
    hook='function sculpt104(dest,s,mm=s.side104){'
    e(hook,(d/'shell76.js').read_text()+hook,2)
    op='widen104(dest,mm);form4Apply(dest,s);'
    e(op,op+'seatLift76(dest,s);',2)
    e(''' for(let j=0;j<4;j++){
  if(!s.face[j])continue;
  const k=j*L,m=s.face[j]*.00001,data=faceKeys();
  for(let i=0;i<dest.length;i++)dest[i]+=data[k+i]*m;
 }''',' faceKeys76(dest,s);',2)
    e('''  for(let j=0;j<4;j++)if(s.face[j]){
   const k=j*L,m=s.face[j]*.00001,keys=faceKeys();
   for(let i=0;i<ref.length;i++)ref[i]+=keys[k+i]*m;
  }''','  faceKeys76(ref,s);',2)
    e('if(loc[i]<dest.length)dest[loc[i]]+=offset[i]*k;', '''if(loc[i]<dest.length){
   const w=s.guard76&&j===0?form4Ease((-base[loc[i]+1]-28)/34):1;
   dest[loc[i]]+=offset[i]*k*w;
  }''',2)
    e('const keys=[...s.contour,...s.nose4];','const keys=[...(s.fair77?[0,0,0,0]:s.contour),...s.nose4];',2)
    e('  faceKeys76(ref,s);','  if(s.fair77)span[2]=size(base,nv).span[2];else faceKeys76(ref,s);',2)
    e('const target=deep111?8.24:4.26;', 'const target=s.guard76?3.16:4.26;',2)
    e("mode:deep111?'reference':'shallow'", "mode:s.guard76?'guard76':'clearance76',targetDepth:target,maxLiftX:4.15,frontAdvance:3.6",2)
    e('Ashe-3018-W0-r1','Ashe-3018-W0-P77B',2)
    e('W0-P7-AS1','W0-P77B-AS1')
    e('3018-P7-AS1','3018-P77B-AS1',2)
    e('P7.5-G','P7.7-B',3)
    e('导出头壳<span>原宽','导出头壳<span>77B 同包配对')
    e('艾希式 · 原宽深底','艾希式 · 77B 外移扣座')
    e('艾希式原宽','艾希式 77B')
    e('头壳原宽','77B 扣座局部外移，前后壳须同包配对')
    e('已读取草稿，保留原宽','已读取草稿，使用新版扣座')
    e('原宽 3018','77B 3018',2)
    e('原宽艾希式','77B 艾希式')
    e('Ashe-3018-W0-back-FDM2-preflight','Ashe-3018-W0-P77B-back-FDM2-preflight')
    e('Ashe-3018-W0-preflight','Ashe-3018-W0-P77B-preflight')
    hook='function seatLift76(v,s){'
    e(hook,(d/'face76.js').read_text()+hook,2)
    op='dest.set(restShape75().subarray(0,dest.length));'
    e(op,op+'if(s.model76)face76(dest,s);',2)
    e('s.face=a.face.slice();','''s.face=a.face.slice();
 if(a.model76!==undefined&&![0,1].includes(a.model76))throw Error('无法识别的脸型版本');
 if(a.model76===1)s.model76=1;
 if(a.guard76!==undefined&&![0,1].includes(a.guard76))throw Error('无法识别的扣座保护参数');
 if(a.guard76===1)s.guard76=1;
 if(a.fair77!==undefined){
  if(a.fair77!==1||!s.guard76||!s.model76)throw Error('侧脸版本与扣座设置不一致');
  s.fair77=1;
 }
 if(a.family77!==undefined){
  if(!s.model76||![2,3].includes(a.family77))throw Error('无法识别的整脸预设');
  s.family77=a.family77;
 }''',2)
    e('function orbit71(loop,c,s){','function orbit71(loop,c,s,style=0){',2)
    for k in ['eye','eyelids']:
        args=f'orbit71({k}.pts,{k}.c,{k}.sn'
        e(args+')',args+',s.model76)',2)
    e('-shoulder+fold);','-shoulder+fold+(style?crease76(u/span,distance)*E(-height/6):0));',2)
    e('thick=2.65','thick=s.model76?4.16:2.65',2)
    e('function insertBack92(g,side,N){','function insertBack92(g,side,N,style){',2)
    e('radius=2.67, limit=.60','radius=style?3.31:2.67, limit=.60',2)
    e('insertBack92(bowl,rearSide,N)','insertBack92(bowl,rearSide,N,s.model76)',2)
    e('if(m.op)d=Math.min(d,Math.max(x-m.a-2,Math.abs(t-m.line(x))-m.h-2));',
      'if(m.op)d=Math.min(d,Math.max(x-m.a-2,Math.abs(t-m.line(x))-m.h-2,s.model76?(m.line(x)-m.h-t-1)*3:0));',2)
    e('function geometryKey7(s){return [s.finish7','function geometryKey7(s){return [family77(s),s.guard76||0,s.fair77||0,s.finish7',2)
    for prefix in ['[s.index,s.styles[s.index],s.face,s.contour,s.nose4,s.finish7]', '[s.face,s.nose4,s.contour,s.index,s.styles[s.index],s.port,s.finish7,wearing,paper.line]']:
        e(prefix,'[family77(s),s.guard76||0,s.fair77||0,'+prefix[1:])
    e('const emptyPoints=',(d/'preset76.js').read_text()+'const emptyPoints=',2)
    e('let state=empty(),group=0,compare=', 'let state=reference76(),group=0,compare=')
    e('s=empty();if(group===0&&eyeMode===2)','s=stock77(state);if(group===0&&eyeMode===2)')
    e('group===0?eyeDefaults6[state.index][j]:0','group===0?stock77(state).styles[state.index].v[j]:group===2&&state.family77&&faceBank4!==3?stock77(state)[faceGroups4[faceBank4][0]][j]:0')
    e('current().p=emptyPoints();else state.styles[state.index]=freshEye6(state.index);',
      'current().p=stock77(state).styles[state.index].p;else state.styles[state.index]=stock77(state).styles[state.index];')
    e('else groupFace4().fill(0);','else state[faceGroups4[faceBank4][0]]=stock77(state)[faceGroups4[faceBank4][0]];')
    e('state.port=empty().port;','state.port=stock77(state).port;',2)
    e('...mouthDefault().slice(0,5)','...stock77(state).mouth.slice(0,5)')
    e('dental?0:mouthDefault()[k]','dental?0:stock77(state).mouth[k]')
    e("if(group===2)selectRow('face4',faceBank4);", """if(group===2){
  const contour=$('face4').children[1];
  if(contour)contour.hidden=!!state.fair77;
  selectRow('face4',faceBank4);
 }""")
    e("'完整母模 · 导出时拆件'", "state.fair77?'四项脸型 · 扣座固定':'完整母模 · 导出时拆件'")
    e('function tab(i){group=i;', 'function tab(i){if(i===2&&state.fair77&&faceBank4===1)faceBank4=0;group=i;')
    e('function refresh(){sliderDirty6=false;',"""function refresh(){sliderDirty6=false;
 if(group===2&&state.fair77&&faceBank4===1){tab(2);return}
 $('faces76').hidden=group!==2&&(group!==0||eyeMode!==0);
 $('guard76').hidden=group!==2||!!state.fair77;
 $('guard76').title=state.model76?'改用新版侧脸，清零旧轮廓四项，可撤销':'扣座保护，切换后前后壳需成套导出';
 $('guard76').setAttribute('aria-pressed',String(!state.model76&&!!state.guard76));
 $('guard76').textContent=state.model76?'升级侧脸':state.guard76?'扣座保护·开':'扣座保护·关';
 $('ref76').setAttribute('aria-pressed',String(family77(state)===1));
 $('mature77').setAttribute('aria-pressed',String(family77(state)===2));
 $('round77').setAttribute('aria-pressed',String(family77(state)===3));
 $('old76').setAttribute('aria-pressed',String(!state.model76));""")
    e("presets.forEach((r,i)=>{let b=", (d/'switch76.js').read_text()+"presets.forEach((r,i)=>{let b=")
    e('<div id="eyeModes"', '''<div id="faces76" role="group" aria-label="切换整脸">
 <button id="mature77" title="收窄下颌，细长眼">御姐</button>
 <button id="ref76" title="柔和脸型，浅上睑">少女</button>
 <button id="round77" title="圆下巴，大圆眼">萝莉</button>
 <button id="old76">原版</button>
 <button id="guard76" hidden title="脸宽和太阳穴渐变到固定扣座，切换后前后壳需成套导出">扣座保护</button>
 <button id="restore76" aria-label="还原当前整脸">还原</button>
</div>
<div id="eyeModes"''')
    e('</style><body><main>', '''#faces76:not([hidden]){display:flex;gap:4px;margin:0 0 7px;align-items:center}
#faces76 button{flex:1;min-height:38px;border:1px solid #415565;border-radius:10px;font-size:13px;white-space:nowrap;background:#1c2b38;color:#deecee}
#faces76 button[aria-pressed=true]{border-color:#8cdecc;background:#234941;color:#b8ffef;font-weight:700}
#faces76 #guard76{flex:none;padding-inline:5px;font-size:12px}
#face4 button[hidden],#faces76 #guard76[hidden]{display:none!important}
#faces76 button{padding-inline:3px;min-width:0}
@media(max-width:359px){#faces76 button{font-size:12px}#faces76 #guard76{padding-inline:2px}#faces76:not([hidden]){gap:2px}}
#faces76 #restore76{flex:none;border-color:transparent;background:none;color:#afc6d6}
</style><body><main>''')
    e('const m={a,h,cy,bend,r,depth,clear:', 'const m={model76:s.model76,a,h,cy,bend,r,depth,clear:',2)
    e('const R=Math.min(.68,m.h*.21,m.a*.065);',
      'const R=m.model76?Math.min(2.04,m.h*.245,m.a*.11):Math.min(.68,m.h*.21,m.a*.065);',2)
    hook=' const chin=lower?chinWall91(w,v,nrm,s):null;'
    e(hook,hook+'\n'+(d/'lip76.js').read_text(),2)
    # Keep both ends and the midpoint of the exact same fillet. The first
    # wide eye has a grazing intersection on the 6/8/10/12 row cutters.
    e('const rows=[],steps=s.retryRim7===10?10:s.retryRim7?8:6;', '''const fine76=s.retryRim7===14||(s.retryRim7===undefined&&s.model76&&s.index===0);
 const rows=[],steps=fine76?14:s.retryRim7===10?10:s.retryRim7?8:6;''',2)
    e('edge7.rows[6][i][2]', 'edge7.rows[edge7.rows.length-1][i][2]')
    e('layers[j][k],u=j/6;', 'layers[j][k],u=j/(layers.length-1);')
    step='if(!o.recrop71&&s.finish7.some(Boolean)){'
    e(step,step+'\n  if(s.model76&&s.index===0&&s.finish7[0])retry7.unshift([false,14]);')
    e('eyeSteps:retryRim7===10?10:retryRim7?8:6','eyeSteps:retryRim7===14?14:retryRim7===10?10:retryRim7?8:6')
    e('[6,8].includes(previous71.eyeSteps)','[6,8,14].includes(previous71.eyeSteps)')
    # Limit automatic mouth travel towards the nose on a short chin.
    # Keep manual lip controls, socket clearance and raster bounds intact.
    e('117.2+.042*s.face[2]-.048*rise',
      '117.2+(s.fair77&&s.face[2]<0?Math.tanh(.042*s.face[2]):.042*s.face[2])-.048*rise',2)
    # Re-tessellate the same rolled lip if a straight-eye export
    # hits a coincident triangle. All topology and print gates still run.
    e(' for(const [i,[retryLip7,retryRim7]] of retry7.entries()){', '''
 if(!o.recrop71&&s.fair77&&s.mouth[1]&&!s.finish7.some(Boolean))retry7.push([true,false]);
 for(const [i,[retryLip7,retryRim7]] of retry7.entries()){''')
    return s
