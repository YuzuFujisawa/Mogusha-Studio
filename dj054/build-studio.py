"""W0 single-page editor. Optional artwork must stay outside the repository."""
from pathlib import Path
import re,sys,base64,subprocess,hashlib
w=Path(__file__).resolve().parent; root=w.parent
s=(root/'V11.1-Ashe-3018.html').read_text()
assert hashlib.sha256(s.encode()).hexdigest()=='9e4703a6013d5ae2a89802cfaf519d1ca4ab59b6680af5c043d60bb6387697bf'
art='';dest=root/'Mogusha.html'
if len(sys.argv)>1:
 from PIL import Image
 from io import BytesIO
 dest=Path(sys.argv[2]).resolve()
 if dest==root or root in dest.parents or dest.suffix!='.html':raise ValueError('Private preview must be a separate .html outside the Git checkout')
 img=Image.open(sys.argv[1]).convert('RGBA');img.thumbnail((1536,1536),Image.Resampling.LANCZOS);buf=BytesIO();img.save(buf,format='PNG');art='data:image/png;base64,'+base64.b64encode(buf.getvalue()).decode()
def read(f):return (w/f).read_text()
def change(a,b,n=1):
 global s
 if s.count(a)!=n:raise RuntimeError((a[:85],s.count(a),n))
 s=s.replace(a,b,n)
def first(a,b):
 global s
 assert a in s,a
 s=s.replace(a,b,1)
def cut(a,b,v):
 global s
 i=s.index(a);j=s.index(b,i+len(a));s=s[:i]+v+s[j:]
change('<title>蘑菇莎捏脸屋 · V11.1 · 艾希式原宽</title>','<title>蘑菇莎捏脸屋 · 原宽 3018</title>')
change('<body>','<style>'+read('paper-w0.css')+'</style><body>')
change('眼型、眼眶与视窗工具','眼型、眼眶、眉窗和眼片')
change('<button>视窗</button></div>', '''<button>眉窗</button><button id="paperTab"><svg viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8" aria-hidden="true"><path d="M2 12Q12 -2 22 12Q12 26 2 12Z"/><circle cx="12" cy="12" r="4"/></svg>眼片</button></div>'''+read('paper-w0.html'))
change('const ivory=0xffe5cd','const ivory=0xffe3d8')
change('rear=piece(new Uint32Array(0),0x93c4c7)','rear=piece(new Uint32Array(0),ivory)')
change('const ink=document.createElement',read('w0/paper-surface.js')+'\n'+read('paper-w0.js').replace('@@PRIVATE_EYES@@',art)+'\nconst ink=document.createElement')
change('sh.uniforms.eyeField={value:mapEye};','sh.uniforms.paperOn=paperUniform;sh.uniforms.eyeField={value:mapEye};')
change('uniform sampler2D eyeField;', 'uniform float paperOn; uniform sampler2D eyeField;')
change(' outgoingLight=mix(outgoingLight, dye.rgb', ' if(paperOn>.5 && dye.b<.11 && dye.g>dye.r+.025 && dye.g>dye.b+.025){ if(dye.g>.47 && dye.a>.48)discard; dye.rgb=vec3(.039,.018,.014); }\n outgoingLight=mix(outgoingLight, dye.rgb')
change('function paint(s){let sig=JSON.stringify([s.index', '''const paperUniform={value:0};
function paint(s){const wearing=paperActive(s);paperUniform.value=wearing?1:0;let sig=JSON.stringify([wearing,paper.line,eyeMode,group,s.index''')
change(' if(filled){let g=brush.createLinearGradient', ' if(wearing){drawPaperInk(pts,box)}else{\n if(filled){let g=brush.createLinearGradient')
change("brush.strokeStyle='#53d6bd';brush.stroke()}}", "brush.strokeStyle='#53d6bd';brush.stroke()}}}")
change("brush.fillStyle=warn?'#ff9061':'#66dfc4';", "brush.fillStyle=warn?'#ff9061':(wearing&&!(group===0&&eyeMode===2)?'#231917':'#66dfc4');")
change('syncOral(s,gap);rend.render(scene,cam);', 'syncOral(s,gap);paperUpdate(s);rend.render(scene,cam);')
change('if(compare){s=empty();if(group===0','if(compare&&!(group===0&&eyeMode===3)){s=empty();if(group===0')
change('const autosave=\'mogusha:v111:ashe3018\'',"const autosave='mogusha:w0:studio:1'")
change("const sources=['mogusha:v111:lab1'", "const sources=['mogusha:v111:ashe3018','mogusha:v111:lab1'")
change('const old=JSON.parse(raw);state=clean(old);', 'const old=JSON.parse(raw);state=clean(old);paper=paperClean(old.paper);')
change('let historyList=[J(state)]','let historyList=[J(paperSnapshot())]')
change('function persist(){try{localStorage.setItem(autosave,J(state))}catch{}}', "function persist(){try{localStorage.setItem(autosave,J(paperSnapshot()))}catch{flash('自动存档不可用，请导出 JSON')}}")
change('function commit(){let str=J(state);','function commit(){let str=J(paperSnapshot());')
change('state=JSON.parse(historyList[cursor+=step]);fit=null;','const snap=JSON.parse(historyList[cursor+=step]);restorePaper(snap.paper);delete snap.paper;state=snap;fit=null;')
change('function refresh(){let o=shape(state),b=o.box;', '''function refresh(){let o=shape(state),b=o.box;syncPaper();
 $('compare').textContent=group<2&&eyeMode===3?'按住看素眼':'按住对比';''')
change("if(ports){syncPorts();", "if(eyeMode===3){request();return}if(ports){syncPorts();")
change('if(i===2){if(!state.show){state.show=true;commit()}view(3)}', '''if(i===2||i===3){if(i===3)filled=true;if(!state.show){state.show=true;commit()}view(3)}''')
change('const ceramic=new T.MeshStandardMaterial({color:0xffe5cd','const ceramic=new T.MeshStandardMaterial({color:ivory')
change("if(i===3)filled=true;if(!state.show)","if(i===3){filled=true;refresh()}if(!state.show)")
cut('function request(){if(!pending)', 'function resizePreview()',read('w0/frames6.js'))
change('center=i===3?(group===3?-106:-53):0;request()', 'center=i===3?(group===3?-106:-53):0;if(i===3&&group<2&&eyeMode===3){zoom=1.66;center=-50}request()')
cut('function loadData(data){','function library()', 'function loadData(data){return importRole(data)}\n')
cut("$('keep').onclick=()", "$('save').onclick=()", "$('keep').onclick=savePaperRole;$('roleW0').onclick=paperArchive;\n")
change("$('save').onclick=()=>{shelf();", "$('save').onclick=()=>{shelf();$('roleW0').hidden=!getPaperData(paper.id);")
change('if(f.size>1e6)throw Error()', 'if(f.size>12e6)throw Error()')
change('请选择 DJ01 至 DJ05 单份 JSON。','请选择角色或草稿 JSON，最大 12 MB。')
change("$('json').onclick=()=>download('DJ054.json',J(exportState()))", "$('json').onclick=()=>download('Mogusha-shape.json',J(exportState()))")
change('嘴型、口腔与脸型一起存档，六款眼型独立记忆。口腔页可导出当前嘴部试片。','本机存档可保留眼片。跨设备请导出角色文件，含个人眼片的文件请勿公开。')
change('<textarea id="code"','''<button id="roleW0" type="button" hidden>导出角色 JSON（含眼片）</button><button class="primary" id="json">仅造型 JSON</button><button id="browse">导入 JSON</button><input id="upload" hidden type="file" accept=".json,application/json"><details><summary>参数码、SVG 与素体</summary><textarea id="code"''')
change('<button id="browse">导入文件</button><input id="upload" hidden type="file" accept=".json,application/json">','')
change('<button class="primary" id="json">导出 JSON</button>','')
change('并阅读质检结果。</p></dialog>','并阅读质检结果。</p></details></dialog>')
change('wireMouth();\nif([', 'paperWire();wireMouth();\nif([')
change('view(eyeMode?3:0)}', '''view(eyeMode?3:0)}
if(paper.id)restorePaper(paper);
if(PAPER_SAMPLE&&!paper.id&&!new URLSearchParams(location.search).has('flat')&&!localStoragePaperSeen()){
 paper=paperInit('demo','auto');historyList[cursor]=J(paperSnapshot());restorePaper(paper);
}
function localStoragePaperSeen(){try{return !!localStorage.getItem(autosave)}catch{return false}}
window.addEventListener('pagehide',()=>{if(!working4)collectPaper()});''')
change("'隐藏眼型与视窗':'显示眼型与视窗'", "'隐藏眼型':'显示眼型'")
from w0.merge import integrate
from w0.p3 import integrate as p3
from w0.p4 import integrate as p4
from w0.ui4 import integrate as ui4
from w0.print4 import integrate as print4
from w0.p5 import integrate as p5
from w0.p6 import integrate as p6
s=p5(print4(ui4(p4(p3(integrate(s,w),w),w),w),w),w)
s=p6(s,w)
from w0.fdm6 import integrate as fdm6
s=fdm6(s,w)
cut('const fingers=new Map();','cv.onwheel=e=>',read('w0/gestures6.js'))
# Follow the current mouth's height and facial depth in close-up only.
change('let focusLips5=false;', 'let focusLips5=false;\n'+read('w0/camera6.js'))
cut(' const eyeY5=focusLips5', 'syncOral(s,gap);paperUpdate(s);', ' aimPreview6(s);')
change('center=i===3?(group===3?-115:-53):0;', 'center=0;baseHeight6=i===3&&group!==3?-53:0;focusNose6=i===3&&group===2&&faceBank4===2;')
change('zoom=1.66;center=-50','zoom=1.66;baseHeight6=-50')
change('if(i===3&&group===2&&faceBank4===2){center=-74;zoom=2.12;yaw=.90;pan=-116}', 'if(focusNose6){baseHeight6=0;zoom=2.12;yaw=.90}')
change('function view(i){focusLips5=', 'function view(i){releasePreview6();focusLips5=')
change('function setSample(k){sampleView=k;', 'function setSample(k){releasePreview6();baseHeight6=0;focusNose6=false;sampleView=k;')
change('if(i!==3&&focusLips5){focusLips5=false;view(0)}','if((i!==3&&focusLips5)||(i!==2&&focusNose6))view(0);')
change('faceBank4=j;tab(2)', 'if(focusNose6&&j!==2)view(0);faceBank4=j;tab(2)')
change('cam.position.set(pan+900*Math.sin(yaw)*Math.cos(pitch),d-900*Math.cos(yaw)*Math.cos(pitch),-m.cy+center+900*Math.sin(pitch));cam.lookAt(pan,d,-m.cy+center)', 'placeCamera6(d,-m.cy)')
change('fingers.clear();if(drag)', 'releasePreview6();if(drag)')
change('cv.onwheel=e=>{e.preventDefault();zoom=clamp(zoom*Math.exp(-e.deltaY*.0017),.6,5);request()};', '''cv.onwheel=e=>{e.preventDefault();if(fingers.size)return;
 const x=e.clientX,y=e.clientY;
 zoomTo6(viewPoint6(x,y),x,y,zoom*Math.exp(-e.deltaY*.0017));request()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)releasePreview6()});''')
# Live range edits share the preview frame. Keep snapping the mouth input
# immediately so a release between frames still uses the legal opening.
change('function refresh(){let o=shape(state),b=o.box;',
       'function refresh(){sliderDirty6=false;const o=group<2?shape(state):null,b=o?.box;')
change('if(group===0)state.show=true;refresh()};el.oninput=',
       'if(group===0)state.show=true;queueSlider6()};el.oninput=')
change('values()[j]=x;refresh()', 'values()[j]=x;if(+el.value!==x)el.value=x;queueSlider6()')
# P6 mobile acceptance: user-selected defaults for eyes 1, 2, 3 and 6.
# Only the interactive editor starts with these values. Saved numeric
# styles (including DJ01's original neutral geometry) are not migrated,
# and the print worker continues to consume the exported explicit styles.
first('const emptyPoints=()=>Array.from({length:8},()=>[0,0]),fresh=()=>({v:[0,0,0,0,0],p:emptyPoints()});', '''const emptyPoints=()=>Array.from({length:8},()=>[0,0]),fresh=()=>({v:[0,0,0,0,0],p:emptyPoints()});
// eye width, height, spacing, vertical position, outer tilt
const eyeDefaults6=[[16,15,-43,0,0],[32,19,0,0,0],[17,-17,-14,0,0],[0,0,0,0,0],[0,0,0,0,0],[0,0,0,-21,0]];
const freshEye6=i=>({v:eyeDefaults6[i].slice(),p:emptyPoints()});''')
first("const empty=()=>({version:'DJ05'", "const empty=(useEyeDefaults6=true)=>({version:'DJ05'")
first('styles:presets.map(fresh),show:true', 'styles:presets.map((_,i)=>useEyeDefaults6?freshEye6(i):fresh()),show:true')
first("if(a?.version==='DJ01'&&ok(a.values,24)){let s=empty();", "if(a?.version==='DJ01'&&ok(a.values,24)){let s=empty(false);")
change('else state.styles[state.index]=fresh();fit=null;commit()', 'else state.styles[state.index]=freshEye6(state.index);fit=null;commit()')
# Show eye adjustments relative to their approved neutral shape, without
# changing the absolute values in old drafts or the print worker. Map each
# half of the track to the corresponding original safe parameter interval:
# all defaults are centered at 0, and both original endpoints remain usable.
change('const current=()=>state.styles[state.index],slideValues=()=>group===2?groupFace4():current().v;', '''const current=()=>state.styles[state.index],slideValues=()=>group===2?groupFace4():current().v;
const sliderBase6=j=>group===0?eyeDefaults6[state.index][j]:0;
const sliderPosition6=(v,b)=>100*(v-b)/(v<b?100+b:100-b);
const sliderValue6=(p,b)=>Math.round(b+clamp(p,-100,100)*(p<0?100+b:100-b)/100);''')
change("let el=r.querySelector('input'),v=slideValues()[j];el.value=v;el.style.setProperty('--l',Math.min(50,50+v/2)+'%');el.style.setProperty('--r',Math.max(50,50+v/2)+'%');r.lastChild.textContent=(v>0?'+':'')+v",
       "let el=r.querySelector('input'),b=sliderBase6(j),v=slideValues()[j]-b,p=sliderPosition6(slideValues()[j],b),label=(v>0?'+':'')+v;el.value=p;el.setAttribute('aria-valuetext',label);el.style.setProperty('--l',Math.min(50,50+p/2)+'%');el.style.setProperty('--r',Math.max(50,50+p/2)+'%');r.lastChild.textContent=label")
change('<input type="range" min="-100" max="100" id="r${j}">', '''<input type="range" min="-100" max="100" step="${i===0?'any':'1'}" id="r${j}">''')
change('el.oninput=()=>input(+el.value);el.onchange=commit;', 'el.oninput=()=>input(sliderValue6(+el.value,sliderBase6(j)));el.onchange=commit;')
change('zero.onclick=()=>{input(0);commit()};', 'zero.onclick=()=>{input(sliderBase6(j));commit()};')
from w0.p7 import integrate as p7
s=p7(s,w)
for name in ['studio-app','studio-ui-script','studio-print-ui','print105-model','printQA-worker-source']:
 block=re.search(r'<script id="'+name+'"[^>]*>(.*?)</script>',s,re.S)[1]
 subprocess.run(['node','--check'],input=block,text=True,check=True)
assert 'ref-front' not in s and 'T01-Fit' not in s
assert not art or art in s
out=dest.with_suffix('.next');out.write_bytes(s.encode());out.replace(dest);print(dest.name,len(s.encode()))
