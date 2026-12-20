from pathlib import Path
import re, subprocess
w=Path(__file__).resolve().parent
base=(w.parent/'V10.6-Preview.html').read_text()
def one(a,b,c):
    if a.count(b)!=1: raise RuntimeError(str(a.count(b))+' anchors: '+b[:76])
    return a.replace(b,c)
def read(n):return (w/n).read_text()
def patchModel(a):
    a=a.replace('\n  \n  return (','\n\n  return (')
    a=one(a,'bevel=true,reduce=false){','bevel=true,reduce=false,ashe=false){')
    a=one(a," stage('前后分壳');function seam(d){",read('ashe-a1.js')+"\n const kit=ashe?asheFixture():null;\n stage('前后分壳');function seam(d){if(kit)return kit.seam(d);")
    a=one(a," stage('后脑通风与侧边穿带孔');", """ if(kit){
   front=kit.install(front,0);back=kit.install(back,1);
   stage('后壳 · 58 个圆角三角通风孔');
   const prior=back.genus(),holes=kit.ventTools();
   back=verify(sub(back,keep(M.union(holes))),'后脑通风');
   if(back.genus()!==prior+58)throw Error('后脑通风孔未全部贯穿');
 }else{
 stage('后脑通风与侧边穿带孔');""")
    a=one(a," stage('三件装配检查');", " }\n stage('三件装配检查');")
    a=one(a,' return {reduction,chin,',' return {ashe:kit?.meta||null,reduction,chin,')
    return a

def printer(a):
    a=one(a,'o.detail,o.bevel,o.reduce);','o.detail,o.bevel,o.reduce,!!o.ashe);')
    a=one(a,"loops:part==='front'?out.qaLoops:undefined,","loops:part==='front'?out.qaLoops:(out.ashe?{vents:out.ashe.portCenters}:undefined),")
    a=one(a,'  result.fit=compare105',"  if(out.ashe){result.ashe=out.ashe;result.warning=true}\n  result.fit=compare105")
    a=one(a,"function reset(){current=", "function reset(){clearAshe();current=")
    a=one(a,'see4=function(){reset();return originalSee4()}', 'see4=function(){reset();const r=originalSee4();syncAshe();return r}')
    a=one(a,"version:10,build:'10.6-preview'", "version:10,build:options.ashe?'10.6-Ashe-A1':'10.6-preview'")
    a=one(a,"reduce:checked('reduce')};", "reduce:!isAshe&&checked('reduce'),ashe:isAshe};")
    a=one(a,"const originalSee4=",read('ashe-viewer.js')+'\n'+read('ashe-ui.js')+'\nconst originalSee4=')
    a=one(a,"try{download('DJ054-'+(options.side104?", "try{download((options.ashe?'Ashe-A1-':'DJ054-')+(options.side104?")
    a=one(a,"fullFiles04(modelState,meshOutput,options);download(options.side104?", "fullFiles04(modelState,meshOutput,options,report);download(options.ashe?'Ashe-A1-W'+options.side104+'-fit.zip':options.side104?")
    a=one(a,"  setupExports(out,s);", "  setupExports(out,s);if(out.ashe)showAshe(out);")
    a=one(a,"  if($('whole').open)(success?panel:msg).scrollIntoView({block:'start'});", "  syncAshe();if($('whole').open)(success&&options.ashe?$('asheResult'):success?panel:msg).scrollIntoView({block:'start'});")
    a=one(a,'phase=>{msg.textContent=phase}',"phase=>{msg.textContent=phase;if(isAshe)$('asheInfo').textContent=phase}")
    return a

def app(a):
    a=patchModel(a)
    a=one(a,"build:'10.6-preview',...settings", "build:out.ashe?'10.6-Ashe-A1':'10.6-preview',...settings")
    a=one(a,"'蘑菇莎捏脸屋 DJ05.4 · 树脂几何试配版'", "out.ashe?'蘑菇莎捏脸屋 · 10.6 艾希式 A1 数字试件':'蘑菇莎捏脸屋 DJ05.4 · 树脂几何试配版'")
    a=one(a,"Array.from($('views').children).forEach((b,i)=>b.onclick=()=>view(i));", "Array.from($('views').children).slice(0,5).forEach((b,i)=>b.onclick=()=>view(i));")
    a+='\nsetTimeout(()=>{if(!frameId&&cv.clientWidth&&cv.clientHeight)try{draw()}catch(e){globalThis.studioBoot?.fail(e.message)}},550);\n'
    a=one(a,"const autosave='mogusha:v9-preview:1'","const autosave='mogusha:ashe-a1:1'")
    a=one(a,'const raw=localStorage.getItem(autosave);',"const raw=localStorage.getItem(autosave)||localStorage.getItem('mogusha:v9-preview:1');")
    a=one(a,'function fullFiles04(s,out,settings){let files={},txt=fflate.strToU8;let info=[];', '''function fullFiles04(s,out,settings,report){let files={},txt=fflate.strToU8;let info=[];
 if(out.ashe){
  files['Ashe-interface.json']=txt(J(out.ashe));files['preflight.json']=txt(J(report));
  info.push('艾希式 A1 · 仅适配本次捏脸及侧宽，不与参考后壳混装。','每侧 4 孔，孔径 3.52 mm，三组槽口。五金未定，配合公差待试印。','后壳 58 孔；保留 V10.6 颈口。接缝两侧切具各偏移 0.24 mm，非实测最小间隙。');
 }''')
    a=one(a,"'抽厚目标约 3.15 mm，开口边、颈口、耳根和台阶需人工复核。接缝沿 Y 预留 0.48 mm，穿带孔需另配固定。'", "out.ashe?'A1 数字试件 · 孔边、卡槽与剩余净空需独立复核。':'抽厚目标约 3.15 mm，开口边、颈口、耳根和台阶需人工复核。接缝沿 Y 预留 0.48 mm，穿带孔需另配固定。'")
    return a
def wall(a):
    return one(a,'if(y>=68&&col<=2',"if(loops?.vents?loops.vents.some(([cx,cz])=>y>=60&&(X-cx)**2+(z-cz)**2<=13**2):y>=68&&col<=2")

def replaceblock(m):
    before,name,src,after=m.groups()
    if name in mods:
        src=mods[name](src)
        subprocess.run(['node','--check'],input=src,text=True,check=True)
    return before+src+after
mods={'studio-app':app,'print105-model':patchModel,'studio-print-ui':printer,'printQA-worker-source':wall}
page=re.sub(r'(<script id="([\w-]+)"[^>]*>)(.*?)(</script>)',replaceblock,base,flags=re.S)
page=one(page,'<title>蘑菇莎捏脸屋 · V10.6 装配与切缘复核','<title>蘑菇莎捏脸屋 · A1 艾希式拆件')
page=one(page,'<button>拆件</button></div></section>','<button>预拆</button><button id="asheStart" type="button">一键拆件</button></div></section>')
page=one(page,'<div id="overview"></div>',read('ashe-panel.html')+'<div id="overview"></div>')
page=one(page,'<section id="printQA"','<div id="asheResult" hidden></div><section id="printQA"')
page=one(page,'</head>', '<style>'+read('ashe.css')+'</style></head>') if '</head>' in page else one(page,'<body>','<style>'+read('ashe.css')+'</style><body>')
page=one(page,'<title>蘑菇莎捏脸屋 · A1 艾希式拆件','<title>蘑菇莎捏脸屋 · V11.0 一键拆件')
page=one(page,'V10.6 试验','V11.0')
page=page.replace('V10.6','V11.0').replace('10.6-Ashe-A1','11.0-Ashe-A1').replace('10.6-preview','11.0-classic').replace('10.6 艾希式','V11.0 艾希式').replace('蘑菇莎捏脸屋 DJ05.4 · 树脂几何试配版','蘑菇莎捏脸屋 V11.0 · 经典拆件试配版')
# Copy legacy saves once, never overwrite production or preview keys.
page=one(page,"const autosave='mogusha:ashe-a1:1'", "const autosave='mogusha:v11:1'")
page=one(page,"const raw=localStorage.getItem(autosave)||localStorage.getItem('mogusha:v9-preview:1');", """const sources=['dj053:arch:1','mogusha:ashe-a1:1','mogusha:v9-preview:1','dj051:teeth:1','dj05:bond:1','dj04:studio:1','dj03:oral:1','dj02:release:1'];
 if(localStorage.getItem(libraryKey)===null){for(const key of sources){try{const saved=localStorage.getItem(key+':library'),items=JSON.parse(saved);if(Array.isArray(items)&&items.length){localStorage.setItem(libraryKey,saved);break}}catch{}}}
 let raw=localStorage.getItem(autosave);if(!raw){for(const key of sources){try{const draft=localStorage.getItem(key);if(!draft)continue;clean(JSON.parse(draft));raw=draft;break}catch{}}}""")
assert not any(x in page for x in ['ref-front','ref-rear','T01-Fit','printQA-t01'])
for block in re.findall(r'<script id="(?:studio-app|studio-print-ui|print105-model)"[^>]*>(.*?)</script>',page,re.S):
    subprocess.run(['node','--check'],input=block,text=True,check=True)
dest=w.parent/'DJ054.html';tmp=dest.with_suffix('.next');tmp.write_bytes(page.encode());tmp.replace(dest)
print('Built',len(page.encode()))
