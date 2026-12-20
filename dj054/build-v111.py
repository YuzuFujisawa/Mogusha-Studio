"""Generate the separate 11.1 candidate from the public V11.0 release."""
from pathlib import Path
import re,subprocess
w=Path(__file__).resolve().parent
s=(w.parent/'DJ054.html').read_text()
def change(a,b,n=1):
 global s
 if s.count(a)!=n:raise ValueError((a[:60],n,s.count(a)))
 s=s.replace(a,b)
def model(a,b):change(a,b,2)
model('reduce=false,ashe=false){','reduce=false,ashe=false,a2=false,deep111=false){\n a2=!!ashe&&a2;if(a2)bevel=false;')
model('const mods=[[],[]],neg=[[],[]],bores=[[],[]];',"const mods=[[],[]],neg=[[],[]],bores=[[],[]];\n"+(w/'fit111.js').read_text())
model('  const fr=stripFrame(side,0),r=stock(fr,19.2,19.4)-1.2;', '  if(a2){mount111(side);continue}\n  const fr=stripFrame(side,0),r=stock(fr,19.2,19.4)-1.2;')
model('return {meta,seam,install,ventTools};', 'return {meta,seam,install,ventTools:a2?vents111:ventTools,lands111,prepare111};')
model(' const kit=ashe?asheFixture():null;', '')
model(' if(bevel){\n  const cutter=neckEntry101'," const kit=ashe?asheFixture():null;\n if(a2){stage('随形颈缘 · 下颌与耳后过渡');neck=kit.prepare111()}else if(bevel){\n  const cutter=neckEntry101")
model("const hollow=sub(outer,inner),shell=verify(sub(hollow,neck),'壳体');", "const hollow=sub(outer,inner);let shell=verify(sub(hollow,neck),'壳体');if(a2)shell=kit.lands111(shell);")
change('o.reduce,!!o.ashe);','o.reduce,!!o.ashe,!!o.a2,!!o.deep111);')
change("loops:part==='front'?out.qaLoops:(out.ashe?{vents:out.ashe.portCenters}:undefined),", "loops:part==='front'?{...out.qaLoops,neck:out.ashe?.neckProfile}:(out.ashe?{vents:out.ashe.portCenters,neck:out.ashe.neckProfile}:undefined),")
change('if(loops?.vents?loops.vents.some(([cx,cz])=>y>=60&&(X-cx)**2+(z-cz)**2<=13**2):','if(loops?.neck?loops.vents.some(([cx,cy,cz])=>(X-cx)**2+(y-cy)**2+(z-cz)**2<225):loops?.vents?loops.vents.some(([cx,cz])=>y>=60&&(X-cx)**2+(z-cz)**2<=13**2):')
change("if(z<=-65&&Math.abs(Math.hypot(x/79,(y-36)/85)-1)<.09)return '颈口附近';", "if(loops?.neck?(z<-65&&loops.neck.some(([Y,Z])=>(Y-y)**2+(Z-z)**2<49)):z<=-65&&Math.abs(Math.hypot(x/79,(y-36)/85)-1)<.09)return '颈口附近';",2)
change('V11.0','V11.1',s.count('V11.0'))
change('V11.1 一键拆件','V11.1 · 艾希式 A2 试验')
change("const autosave='mogusha:v11:1'","const autosave='mogusha:v111:trial'")
change("const sources=['dj053:arch:1'", "const sources=['mogusha:v11:1','dj053:arch:1'")
change("build:options.ashe?'11.0-Ashe-A1':'11.0-classic'", "build:options.a2?'11.1-Ashe-A2':options.ashe?'11.1-Ashe-A1':'11.1-classic'")
change("build:out.ashe?'11.0-Ashe-A1':'11.0-classic'", "build:settings.a2?'11.1-Ashe-A2':out.ashe?'11.1-Ashe-A1':'11.1-classic'")
change("(options.ashe?'Ashe-A1-':'DJ054-')","(options.a2?(options.deep111?'Ashe-A2-deep-':'Ashe-A2-shallow-'):options.ashe?'Ashe-A1-':'DJ054-')")
change("options.ashe?'Ashe-A1-W'+options.side104", "options.ashe?(options.a2?(options.deep111?'Ashe-A2-deep-W':'Ashe-A2-shallow-W'):'Ashe-A1-W')+options.side104")
change("info.push('艾希式 A1 · 仅适配", "info.push(out.ashe.type+' · 仅适配")
change("'后壳 58 孔；保留 V11.1 颈口。接缝两侧切具各偏移 0.24 mm，非实测最小间隙。'", "(settings.a2?(settings.deep111?'参考深底 · ':'浅底 · ')+'A2 随形颈口，环绕式 58 孔，斜底四孔凹位。':'A1 椭圆颈口，后脑 58 孔。')+'接缝两侧切具各偏移 0.24 mm，非实测最小间隙。'")
change("out.ashe?'蘑菇莎捏脸屋 · V11.1 艾希式 A1 数字试件'", "out.ashe?'蘑菇莎捏脸屋 · V11.1 '+out.ashe.type+' 数字试件'")
change("out.ashe?'A1 数字试件", "out.ashe?'数字试件")
change('A1 试验</small>', 'V11.1</small>')
change('根据当前捏脸和壳宽定位。每侧四孔 Ø3.52 mm，三组内槽。原精度，沿用蘑菇莎颈口。五金与公差尚待试装。','''</p><label for="style111">拆件方案<select id="style111" style="flex:1;max-width:100%;background:#233c48;border:1px solid #52756f;color:#b4f1df;border-radius:10px;font:600 14px system-ui;padding:10px"><option value="2">A2 · 浅底 / 环绕孔</option><option value="3">A2 · 参考深底 / 环绕孔</option><option value="1">A1 · 直底 / 后脑孔</option></select></label><p id="text111"></p><p>每侧四孔 Ø3.52 mm，三组内槽。请用同一包内的前后壳，不保证与原件互换。''')
change('颈口为 158 × 170 mm 的椭圆切口，未按真人头围校准。','<span id="neck111"></span>未按真人头围校准。')
change('function syncAshe(){', '''const style111=$('style111');
style111.onchange=()=>{if(!working4)see4()};
function syncAshe(){
 const a2=isAshe&&style111.value!=='1';
 style111.disabled=working4;
 $('text111').textContent=a2?(style111.value==='3'?'参考深底更接近原件，但占用侧向净空。':'浅底优先保留侧向净空。')+'58 孔环绕头顶和后脑，颈缘随形上收，不套旧椭圆倒角。':'保留 V11.0 的直底凹位及椭圆颈口。';
 $('neck111').textContent=a2?'A2 为随形颈口。':'颈口为 158 × 170 mm 椭圆切口。';
 const bevelLabel=$('printQA-bevel').closest('label');bevelLabel.hidden=a2;bevelLabel.nextElementSibling.hidden=a2;$('printQA-bevel').disabled=a2||working4;''')
change(" const checked=id=>!!$('printQA-'+id).checked;", " style111.disabled=true;const a2=isAshe&&style111.value!=='1';const checked=id=>!!$('printQA-'+id).checked;")
change("bevel:checked('bevel'),reduce:!isAshe", "a2,deep111:a2&&style111.value==='3',bevel:!a2&&checked('bevel'),reduce:!isAshe")
change("h.textContent='本次实件 · '","h.textContent=(options.a2?(options.deep111?'A2 深底':'A2 浅底'):'A1')+' 本次实件 · '")
change("'按当前壳面计算，沿耳后分开 · 58 孔后壳'", "(a2?'A2 · 环绕 58 孔 / 耳后上收':'A1 · 后脑 58 孔 / 椭圆颈口')")
# Reinforce pocket walls without moving the slot opening or narrowing the throat.
model('const top=stock(fr,b+2.8,depth+2.6)-3.35,baseR=top-height;', 'const land111=a2?3.25:2.8,wall111=a2?3.59:2.6;const top=stock(fr,b+land111,depth+wall111)-3.35,baseR=top-height;')
model('pad(fr,-b-2.8,b+2.8,...range(k,half+.11,depth+2.6),baseR-2.6,','pad(fr,-b-land111,b+land111,...range(k,half+.11,depth+wall111),baseR-(a2?3.2:2.6),')
model('Math.sin(a),30.4,10.4,3.4);','Math.sin(a),30.4,10.4,a2?3.2:3.4);')
from view111 import enhance
enhance(change)
assert not any(t in s for t in ['ref-front','ref-rear','T01-Fit','printQA-t01'])
for k in ['studio-app','studio-print-ui','print105-model','printQA-worker-source']:
 block=re.search('<script id="'+k+'"[^>]*>(.*?)</script>',s,re.S)[1]
 subprocess.run(['node','--check'],input=block,text=True,check=True)
(w.parent/'V11.1-Preview.html').write_bytes(s.encode());print('V11.1',len(s.encode()))
