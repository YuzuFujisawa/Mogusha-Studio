"""Local P3: adjust the uncut rest mesh once, then run the existing shape keys.
Only prepare a new copy at build time; no deformation mask in the editor.
"""
import base64,json,re,struct,zlib

def rounded(s):
    m=re.search(r'<script id="studio-model-data"[^>]*>\s*const D=(.*?);\s*</script>',s,re.S)
    model=json.loads(m[1]); enc=model['p']; data=bytearray(zlib.decompress(base64.b64decode(enc)))
    assert len(data)==77540*12 and model['nv']==55298
    def ease(t):
        return 0. if t<=0 else 1. if t>=1 else t*t*(3.-2.*t)
    for i in range(0,model['nv']*12,12):
        x,y,z=struct.unpack_from('<fff',data,i)
        if y<=48 or z<=-68 or z>=142:continue
        weight=ease((y-48)/122)*ease((z+68)/100)*(1.-ease((z-80)/62))
        struct.pack_into('<f',data,i,x*(1.-.095*weight))
    assert s.count(enc)==1
    return s.replace(enc,base64.b64encode(zlib.compress(data,9)).decode())

def integrate(s,w):
    s=rounded(s)
    def one(a,b,n=1):
        nonlocal s
        if s.count(a)!=n:raise RuntimeError((s.count(a),a[:100]))
        s=s.replace(a,b)
    one('const portDefault=()=>[60,23.5,27,7,11];','const portDefault=()=>[60,23.5,25.76,2.85,16.56];',2)
    a=s.index('// B window in local mm');b=s.index('function portOffset(',a)
    one(s[a:b],(w/'w0/as1.js').read_text(),2)
    # On sharp tips, offset no more than .65 mm along the angle bisector.
    one('k=delta/(1+u[0]*v[0]+u[1]*v[1]);','k=delta/Math.hypot(u[0]+v[0],u[1]+v[1]);',2)
    one("portStyle:'B'","portStyle:'AS1'",2)
    one("portStyle='B'","portStyle='AS1'",2)
    one("portStyle!=='B'","portStyle!=='AS1'",2)
    one("s.portStyle==='B'","s.portStyle==='AS1'")
    one('''// V8.2: legacy ellipse values (including skew in mm, not degrees) must
  // never reach the B cutter. Retain other validated draft fields.
  if(a.portStyle==='B'&&Array.isArray(a.port)&&a.port.length===5&&a.port.every(Number.isFinite)){
   s.port=a.port.map'''.replace('\n  ','\n '),'''// Keep B placement, never reinterpret a broad B arch as a slender AS1.
 if(['B','AS1'].includes(a.portStyle)&&Array.isArray(a.port)&&a.port.length===5&&a.port.every(Number.isFinite)){
  const saved=a.portStyle==='AS1'?a.port:[...a.port.slice(0,2),...portDefault().slice(2)];
  s.port=saved.map''',2)
    one("'mogusha:w0:studio:1'","'mogusha:w0:studio:as1'")
    one("const sources=['mogusha:v111:ashe3018'","const sources=['mogusha:w0:studio:1','mogusha:v111:ashe3018'")
    one("const backup=autosave+':before-v82'","const backup=autosave+':before-as1'")
    one('localStorage.setItem(autosave,J(state))','localStorage.setItem(autosave,J(paperSnapshot()))')
    one('const live=new Set([paper.id,', '''const previous='mogusha:w0:studio:1';
  const keepOld=[previous,autosave+':before-as1'].map(k=>JSON.parse(localStorage.getItem(k))?.paper?.id);
  const prevLib=JSON.parse(localStorage.getItem(previous+':library'))||[];
  const live=new Set([...keepOld,...prevLib.map(x=>x.data?.paper?.id),paper.id,''')
    one('旧视窗转为 B 型','视窗已换为艾希原形')
    one('B 型 · 弧顶 77% · 平底 100% · 圆滑扩口 · ', '艾希细眉窗 · ')
    one('请点「显示眼型与视窗」查看视窗','请先显示眼型')
    one('薄荷色为视窗投影（非实际切孔）','薄荷色为投影，导出时开孔')
    one("v.style==='B'?'B 型平底圆弧 · 内侧扩口 '","v.style==='AS1'?'艾希细眉窗 · 内侧扩口 '")
    one("'旧草稿椭圆直通孔'","'旧版视窗'")
    one("' / 视窗参数 '","' / 艾希细眉窗 AS1（中心距、向下、弦长、最大开口、倾角） '")
    one("brush.fill();brush.lineWidth=.32;brush.strokeStyle='#112e32';brush.stroke()}","brush.fill()}")
    # Recut from the same unperforated shell if a tangent intersection makes
    # a sliver. Fixed aperture centers and axes. Non-central vent pairs only:
    # rotate the cutting rings symmetrically by +/−0.01° on retry so a long
    # straight edge no longer grazes the exact same mesh vertex.
    one('const tools=[],P=THREE.Vector3;meta.portCenters=[];',
        'const tools=[],P=THREE.Vector3;meta.portCenters=[];\n const twist=steps===9?0:steps===12?.01:-.01;meta.ventPairTwistDeg=twist;',2)
    one('for(const [x,y,z,angle] of layout){','for(const [x,y,z,nominal] of layout){\n  const angle=nominal+(x?twist:0);',2)
    one('function vents111(){','function vents111(steps=9){',2)
    one('const tools=[],P=THREE.Vector3;meta.portCenters=[];',
        'const tools=[],P=THREE.Vector3;meta.portCenters=[];meta.ventAxes=[];meta.ventArcSteps=steps;',2)
    one('for(let k=0;k<=9;k++){\n    const a=(90+angle+j*120)*Math.PI/180,b=a+Math.PI*(k/9*2-1)/3;',
        'for(let k=0;k<=steps;k++){\n    const a=(90+angle+j*120)*Math.PI/180,b=a+Math.PI*(k/steps*2-1)/3;',2)
    one('''   const prior=back.genus(),holes=kit.ventTools();
   back=verify(sub(back,keep(M.union(holes))),'后脑通风');
   if(back.genus()!==prior+58)throw Error('后脑通风孔未全部贯穿');''','''   const prior=back.genus(),blankRear=back;
   for(const steps of [9,12,15]){
    const holes=kit.ventTools(steps);
    const trial=verify(sub(blankRear,keep(M.union(holes))),'后脑通风');
    if(trial.genus()!==prior+58)throw Error('后脑通风孔未全部贯穿');
    const mm=trial.getMesh();
    try{audit({v:mm.vertProperties,f:mm.triVerts})}
    catch(e){
     if(!a2||steps===15||!String(e.message).includes('网格体积或退化面异常'))throw e;
     stage('重采样通风孔圆角…');continue;
    }
    back=trial;break;
   }
   if(back===blankRear)throw Error('后脑通风孔切削失败');''',2)
    one('W0-Studio-3018-P2','W0-Studio-3018-P3-AS1',2)
    one('Ashe-3018-W0-P2-R12','Ashe-3018-W0-P3-AS1-R12')
    one('58 孔配套后壳 · 3018 搭扣','58 孔圆后壳 · 3018 搭扣')
    one('不同脸型请配套使用。','眉窗更细，先检查视野。请用本次同包前后壳。')
    return s
