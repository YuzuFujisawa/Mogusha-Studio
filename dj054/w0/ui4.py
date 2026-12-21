def integrate(s,w):
    d=w/'w0'
    def e(a,b):
        nonlocal s
        if s.count(a)!=1:raise RuntimeError((a[:135],s.count(a)))
        s=s.replace(a,b)
    e('<div id="mouthPicks" hidden>', '''<div id="face4" class="p4Bank" hidden></div><div id="mouth4" class="p4Bank" hidden></div><div id="lipPicks4" class="p4Bank" hidden></div><div id="mouthPicks" hidden>''')
    e('<body>', '<style>'+(d/'p4.css').read_text()+'</style><body>')
    e("'tabs','eyeModes','presets'", "'tabs','face4','mouth4','lipPicks4','eyeModes','presets'")
    e('const current=()=>state.styles', (d/'p4-ui.js').read_text()+'\nconst current=()=>state.styles')
    e('slideValues=()=>group===2?state.face:', 'slideValues=()=>group===2?groupFace4():')
    e('if(i!==1)(i===2?D.names:', 'if(i!==1)(i===2?faceGroups4[faceBank4][1]:')
    e('if(group===2){state.face=[0,0,0,0];state.side104=0}', 'if(group===2){groupFace4().fill(0);state.side104=0}')
    e("$('reset').textContent=['还原此眼型','还原八点','脸型归零'][group];", "$('reset').textContent=['还原此眼型','还原八点','还原'+faceGroups4[faceBank4][2]][group];")
    e("group===2?'完整母模 · 导出时拆件'", "group===2?['完整母模 · 导出时拆件','左右同步 · 按住对比','斜侧或侧面看鼻尖'][faceBank4]")
    e('function refresh(){let o=shape(state),b=o.box;syncPaper();', 'function refresh(){let o=shape(state),b=o.box;syncPaper();syncForm4();')
    e('function rows53(){', 'function rows53(){\n if(group===3&&lipBank4){lipRows4();return}')
    e('function sync53(m,open){', 'function sync53(m,open){\n if(group===3&&lipBank4){syncLip4();return}')
    e("$('reset').textContent=group===3?'还原嘴型'", "$('reset').textContent=group===3?(lipBank4?'还原唇形':'还原嘴型')")
    e("if(group===3)state.mouth.splice(0,5,...mouthDefault().slice(0,5));else reset53();", "if(group===3){if(!lipBank4)state.mouth.splice(0,5,...mouthDefault().slice(0,5));state.lip4.fill(0)}else reset53();")
    e('state.mouth.splice(0,5,...r.slice(1));commit()', 'state.mouth.splice(0,5,...r.slice(1));state.lip4.fill(0);commit()')
    e("selectRow('mouthPicks',mouthPresets.findIndex", "selectRow('mouthPicks',state.lip4.some(Boolean)?-1:mouthPresets.findIndex")
    e('function example53(){state.mouth=', 'function example53(){state.lip4.fill(0);state.mouth=')
    e('else if(bank53===2)state.mouth.splice(0,5,34,96,46,0,66);', 'else if(bank53===2){state.lip4.fill(0);state.mouth.splice(0,5,34,96,46,0,66)}')
    e('paperWire();wireMouth();','wireForm4();paperWire();wireMouth();')
    e('if(group!==3)s.lip4=state.lip4;', '''if(group!==3)s.lip4=state.lip4;
 if(group===3&&lipBank4){s.mouth=state.mouth.slice();s.oral=state.oral;s.dent=state.dent;s.toothGauge=state.toothGauge}''')
    e('if(i===3&&group<2&&eyeMode===3){zoom=1.66;center=-50}request()', 'if(i===3&&group<2&&eyeMode===3){zoom=1.66;center=-50}if(i===3&&group===2&&faceBank4===2){center=-74;zoom=2.12;yaw=.90;pan=-116}request()')
    e('for(let ob of [ears,...(split?[face,rear]:[head])])ob.geometry.computeVertexNormals()', '''if(!ears.geometry.attributes.normal||earFrame4!==s.face.join(',')){ears.geometry.computeVertexNormals();earFrame4=s.face.join(',')}
 if(split){face.geometry.computeVertexNormals();rear.geometry.computeVertexNormals()}else fastNormal4(head.geometry,body,pos)''')
    e('function updateMesh(s){', (d/'normal4.js').read_text()+'\nfunction updateMesh(s){')
    e('<small>V11.1</small>', '<small>P4</small>')
    e('let migratedPort=false;', 'let migratedPort=false,retainedPaper4=false;')
    e('state=clean(old);paper=paperClean(old.paper);', 'state=clean(old);paper=paperClean(old.paper);retainedPaper4=!!old.paper;')
    e('if(PAPER_SAMPLE&&!paper.id&&', 'if(PAPER_SAMPLE&&!retainedPaper4&&!paper.id&&')
    e('if(!lipBank4)state.mouth.splice(0,5,...mouthDefault().slice(0,5));state.lip4.fill(0)', 'if(!lipBank4)state.mouth.splice(0,5,...mouthDefault().slice(0,5));else state.lip4.fill(0)')
    e("(lipBank4?'还原唇形':'还原嘴型')", "(lipBank4?'还原唇形':'还原基础')")
    return s
