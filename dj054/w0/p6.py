"""P6 closed-lip surface, shared by the app and the fabrication worker."""
def integrate(s, w):
    def edit(old, new, count=1):
        nonlocal s
        if s.count(old) != count:
            raise ValueError((s.count(old), old[:100]))
        s = s.replace(old, new)

    def both(old, new):
        edit(old, new, 2)

    d = w / 'w0'
    # Saved mouth arrays are always read as-is. New defaults and the two
    # preset buttons use the existing width and bend controls in both engines.
    both("['闭嘴',0,0,0,0,0],['微笑',15,0,68,0,20]",
         "['闭嘴',-56,0,-28,0,0],['微笑',10,0,74,0,20]")
    both('const mouthDefault=()=>[0,0,0,0,0,12,30];',
         'const mouthDefault=()=>[...mouthPresets[0].slice(1),12,30];')
    both('function spec(s){', (d / 'lip-grid6.js').read_text() + '\nfunction spec(s){')
    both('function refineFace04(v,s,detail=true){',
         (d / 'closed-print6.js').read_text() +
         '\nfunction refineFace04(v,s,detail=true,closed=null,smooth=true){')
    both('  if(d<=0||valence[i]!==4)continue;',
         '  if(!smooth||closed?.mask[i]||d<=0||valence[i]!==4)continue;')
    both(' // Retriangulate only the immediate neighbors in their original triangle planes.',
         ' let removed6=0;\n // Retriangulate only the immediate neighbors in their original triangle planes.')
    both('  const ab=edges.get(key(a,b)),bc=edges.get(key(b,c)),ca=edges.get(key(c,a));',
         '''  if(closed&&closed.mask[a]&&closed.mask[b]&&closed.mask[c]){removed6++;continue}
  const ab=edges.get(key(a,b)),bc=edges.get(key(b,c)),ca=edges.get(key(c,a));''')
    both(' return {v:vertices,f:faces,stats:{quads:count,segments:3,fineQuads,maxOffset}};',
         ''' if(closed){
  if(removed6!==2*closed.quads)throw Error('闭口区域母模拓扑不同，已停止出件');
  closed.append(vertices,faces);
 }
 return {v:vertices,f:faces,stats:{quads:count,segments:3,fineQuads,maxOffset,
   ...(closed?{closedLipTriangles:closed.triangles}:{})}};''')
    both(' const refined=smooth?refineFace04(v,s,detail):null;',
         ''' const closed6=s.mouth[1]?null:closedPatch6(v,spec(s));
 const refined=smooth||closed6?refineFace04(v,s,detail,closed6,smooth):null;''')
    both(' let outer=refined?mesh(refined.v,refined.f):mesh(v,body),inner=mesh(w,body);',
         ''' if(closed6&&lower)chin.closed6=supportClosed6(w,closed6);
 let outer=refined?mesh(refined.v,refined.f):mesh(v,body),inner=mesh(w,body);''')
    # Remove P5's shallow cutter. The surface is already stitched before CSG.
    start = ' }else{\n  // Preserve the original groove when possible.'
    end = '\n }\n if(kit){'
    a = s.index(start)
    both(s[a:s.index(end, a)], '')
    # Keep the coupon outline and its own backing. It uses the same relief
    # profile, not the installed shell's inner wall or a copy of the viewport.
    a = s.index(' let rs=[0,.21,.5,.8,1.2,1.8,2.5,3.2,4,4.8,5.6,6.5];')
    b = s.index(' return {plate:mat.finish(),bowl:null', a)
    both(s[a:b], """ const profile=lipProfile6(m);
 const rs=Array.from({length:53},(_,i)=>(i-26)*.25);
 mat.strip(xs,rs,(x,r)=>{
  const t=line(x)+r;
  return [t,profile(x,t),4.35];
 },()=>0);
""")
    edit('唇形精调后，口周按需另加至多 0.30 mm，张嘴时加宽台阶外圈。',
         '唇形精调后，口周按需另加至多 0.30 mm。闭口曲面可再局部补厚至多 1.60 mm，张嘴时加宽台阶外圈。')
    edit('导出浅嘴线 · 1 件 STL', '导出立体闭口试片 · 1 件 STL')
    edit('01 只有浅嘴线，未穿孔。','01 为立体闭口试片，未穿孔。试片背面不代表头壳内壁。')
    edit('`闭口 · 宽 ${(m.a*2).toFixed(1)} mm`','`立体闭口 · 宽 ${(m.a*2).toFixed(1)} mm`')
    a = s.index('  const groove=(out.log||[]).filter')
    b = s.index('  result.smoothing=', a)
    edit(s[a:b], '  result.grooveSegments=[];\n')
    a = s.index("  if(groove.length>1)row(")
    b = s.index('\n', a)
    edit(s[a:b], """  if(out.smoothing?.closedLipTriangles){
   const gain=result.chin?.closed6;
   row('立体闭口 · 前壳',[
    '上下唇和嘴角已生成在前壳上。预览阴影不参与打印。',
    gain?'闭口额外补厚最多 '+fmt(gain.peak,3)+' mm，请核对内衬净空。':'下巴补厚已关闭，请检查唇部薄壁。'
   ],gain?'good':'warn');
  }""")
    edit("if(out.smoothing&&options.detail)row(", "if(out.smoothing&&options.smooth&&options.detail)row(")
    edit("if(out.smoothing)row('鼻部与脸颊光顺'", "if(out.smoothing&&options.smooth)row('鼻部与脸颊光顺'")
    edit("['使用原始外表面网格。']", "['鼻部和脸颊保留母模网格。']")
    both('W0-Studio-3018-P5-AS1', 'W0-Studio-3018-P6-AS1')
    assert s.count('Ashe-3018-W0-P5-AS1-R12') == 1
    return s.replace('Ashe-3018-W0-P5-AS1-R12', 'Ashe-3018-W0-P6-AS1-R12')
