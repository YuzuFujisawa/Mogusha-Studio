"""Rear-only FDM option in the single-page print pipeline."""
def integrate(s,w):
    def edit(old,new,n=1):
        nonlocal s
        if s.count(old)!=n: raise RuntimeError((old[:90],s.count(old),n))
        s=s.replace(old,new)
    edit('function headBuild(K,s,', (w/'w0/rear-fdm6.js').read_text()+'function headBuild(K,s,',2)
    edit('ashe=false,a2=false,deep111=false){','ashe=false,a2=false,deep111=false,rearFdm=false){',2)
    edit('neck=kit.prepare111()}else if(bevel){','''neck=kit.prepare111();
  if(rearFdm){
   stage('生成 FDM 后壳内壁…');
   kit.meta.fdm6=rearFdm6(w,v,nrm,kit.meta);
   inner=verify(mesh(w,body),'FDM 内表面');
  }
 }else if(bevel){''',2)
    edit('o.detail,false,false,true,true,true);','o.detail,false,false,true,true,true,o.rearFdm===true);')
    edit("a.supportedSmile=!!supportLab;", """if(a.fdm6)a.rearW0.id+='-back-FDM2';
 a.rearW0.frontTargetMm=3;
 a.rearW0.backTargetMm=a.fdm6?2:3;
 a.supportedSmile=!!supportLab;""")
    edit('const wall={target:3,samples:8000','const wall={target:part==="back"?out.ashe.rearW0.backTargetMm:3,samples:8000')
    # Only build one inner solid. The resin path retains the original operation order.
    edit("inner=mesh(w,body);verify(outer,'外表面');verify(inner,'内表面');",
         "inner=rearFdm?null:mesh(w,body);verify(outer,'外表面');if(inner)verify(inner,'内表面');",2)
    edit('<p id="msg4" role="status">','''<fieldset id="rearProcess6">
  <legend>后壳打印方式</legend>
  <label><input type="radio" name="rear6" id="resin6" checked>光固化 · 3 mm</label>
  <label><input type="radio" name="rear6" id="fdm6">FDM · 2 mm</label>
 </fieldset>
 <p class="shellLine" id="rearHint6">前脸固定光固化 3 mm。后壳接缝、颈口与五金座保留原厚度。</p>
 <p id="msg4" role="status">''')
    edit('#whole .shellLine{font-size:13px;', '''#whole #rearProcess6{display:grid;grid-template-columns:1fr 1fr;gap:6px;border:none;min-width:0;padding:0;margin:10px 0 0}
#rearProcess6 legend{font-size:14px;font-weight:600;padding:0 0 6px}
#rearProcess6 label{display:flex;align-items:center;justify-content:center;gap:5px;min-height:44px;border-radius:10px;background:#233441;border:1px solid #445561;font-size:clamp(12px,3.4vw,14px);cursor:pointer}
#rearProcess6 input{appearance:auto;width:16px;height:16px;margin:0;accent-color:#9ce6d6}
#rearProcess6 label:has(:checked){background:#203e3f;color:#b4f7e7;border-color:#9ce6d6}
#whole .shellLine{font-size:13px;''')
    edit("options={side104:0,ashe:true", "options={rearFdm:$('fdm6').checked,side104:0,ashe:true")
    edit("querySelectorAll('button,input')];controls.forEach", """querySelectorAll('button,input:not([name="rear6"])')];controls.forEach""")
    edit("ack.onchange=syncExports;", """ack.onchange=syncExports;
// Allow changing process during automatic generation on mobile. Reject the
// pending worker first, then release its controls before starting a new job.
$('rearProcess6').onchange=async()=>{
 if(working4){stop105.click();await Promise.resolve()}
 if(working4||!asheDialog.open)return;
 reset();see4();
 if(!$('run4').disabled)$('run4').click();
};""")
    edit("settings:{...options,shellTarget:3,samplesPerPart:8000}",
         "settings:{...options,shellTarget:options.rearFdm?null:3,shellTargets:{front:3,back:options.rearFdm?2:3},samplesPerPart:8000}")
    edit("lines.push('低于 3 mm 目标 '+w.belowTarget","lines.push('低于 '+w.target+' mm 目标 '+w.belowTarget")
    edit("低于 3 mm 的读数：前脸 ${low('front')}，后壳 ${low('back')}。",
         "前脸 <3 mm 有 ${low('front')} 点，后壳 <${a.rearW0.backTargetMm} mm 有 ${low('back')} 点。")
    edit("b.textContent='下载 '+PrintPreflight.LABELS[key]+' STL · '", """const name6=key==='back'?(out.ashe.fdm6?'后壳 FDM 2 mm':'后壳光固化 3 mm'):PrintPreflight.LABELS[key];
  b.textContent='下载 '+name6+' STL · '""")
    edit("if(out.ashe.rearW0)info.push('出件编号 '", """info.push('目标壁厚 · 前脸光固化 3 mm，后壳'+(out.ashe.fdm6?' FDM 2 mm':'光固化 3 mm')+'。后壳颈口、接缝与安装座保留原厚度。');
  if(out.ashe.rearW0)info.push('出件编号 '""")
    edit("download('Ashe-3018-W0-preflight.json',", "download(options.rearFdm?'Ashe-3018-W0-back-FDM2-preflight.json':'Ashe-3018-W0-preflight.json',")
    edit("if(out.ashe)showAshe(out);$('get4').textContent='下载整套 STL（ZIP）';",
         "if(out.ashe)showAshe(out);$('get4').textContent=out.ashe.fdm6?'下载整套 STL · FDM 后壳（ZIP）':'下载整套 STL（ZIP）';")
    return s
