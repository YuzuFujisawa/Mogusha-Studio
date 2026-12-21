from pathlib import Path
import subprocess

def integrate(s,w):
    # No shared-rear deformation in either path. Only a copy of the user's full
    # sculpt is handed to the fabrication worker. Never re-fit to a generic head.
    d=w/'w0'
    def one(a,b,n=1):
        nonlocal s
        if s.count(a)!=n:raise RuntimeError((s.count(a),a[:92]))
        s=s.replace(a,b)
    one('async function job105({data:{s,options:o,fit,wasm}}){','async function job105({data:{s,options:o,fit,wasm}}){\n'+(d/'hardware-fit.js').read_text())
    one('  result.fit=compare105(result.parts,fit);', '''  result.fit=compare105(result.parts,fit);
  progress('试算 8 根 M3 螺杆与头围带间距…');
  result.hardwareFit=hardwareFitW0(out,fit);
  result.hardwareFit.positions=positions105(fit).map(dy=>{
    const sample=hardwareFitW0(out,{...fit,dy});
    return {offsetY:dy,minimum:sample.minimum,possibleContact:sample.possibleContact,stacks:sample.stacks};
  });
  if(result.hardwareFit.below20||result.hardwareFit.possibleContact)result.warning=true;''')
    one("line(`锁扣座中心深 ${fmt(a.mounts[0].centerDepth,2)} mm。未计入螺母及螺杆占位，需实物试配。`);", """const hf=current.hardwareFit;
 const readings=hf.stacks.map(x=>x.possibleContact?'疑接触':fmt(x.minimum,2));
 line(`M3×10 杆距：${readings.join(' / ')} mm（外侧叠厚假设 1 / 2 / 3 mm）。`,hf.below20);
 line('裸壳与杆距分开试算，未计入螺母。20 mm 已含内衬，不能据此确认合身。');
 line('原宽固定后壳 · '+a.rearW0.id.split('-').slice(-1)[0]+' · 未验证实物互换，先试配同包零件。');""")
    one("  row('五金与装配'", """  const hw=result.hardwareFit;
  row('螺杆占位 · 仅供试配',[
   '从锁扣座外侧装入，假设 Ø3 mm 平端螺杆。叠厚 = 外侧扣板及头下垫片总厚，不是锁扣总高。',
   ...hw.stacks.map(t=>'叠厚 '+t.stackMm+' mm · '+(t.possibleContact?'疑似接触或无法确认分离':'最短 '+fmt(t.minimum,2)+' mm'+(t.afterLining==null?'':'，扣内衬后 '+fmt(t.afterLining,2)+' mm'))),
   '按当前试算头型和位置；不含螺母、眼镜及穿脱动作。实际叠厚和螺纹请另量。'
  ],hw.below20?'warn':'');
  row('五金与装配'""")
    one("  info.push('艾希式 · 原宽深底", """  if(out.ashe.rearW0)info.push('数字共壳编号 '+out.ashe.rearW0.id+'；请用同包配对件。固定接口会限制极端侧脸变化，未验证跨包实物互换。');
  if(report?.results?.hardwareFit){const fit=report.results.hardwareFit;
   info.push('眼片与眼线为外观预览，STL 不含图片或彩色信息。','M3×10 仅杆部；外叠厚 1 / 2 / 3 mm 的模拟杆距：'+fit.stacks.map(t=>t.possibleContact?'疑接触':t.minimum.toFixed(2)+' mm').join(' / ')+'。未计螺母，需实测。');}
  info.push('艾希式 · 原宽深底""")
    one('11.1-Ashe-3018-W0-r1','W0-Studio-3018-S1',2)
    one('    let mode, yaw, pitch, zoom, expanded = 140, width = 0, height = 0;', (d/'hardware-view.js').read_text()+'\n    let mode, yaw, pitch, zoom, expanded = 140, width = 0, height = 0;')
    one('      slider.disabled = mode >= 2;', '      fitting(mode);\n      slider.disabled = mode >= 2;')
    one('<label class="printQA-surface"><input type="checkbox" id="rim3018" checked>后颈内缘修边 1.2 mm</label>', '<input id="rim3018" type="checkbox" checked hidden><p>后颈内缘固定修边 1.2 mm，统一使用同一原宽后壳。四项脸型在耳根与接缝附近逐渐减弱。</p>')
    one("rimLab:$('rim3018').checked", 'rimLab:true')
    one('，请关闭修边后重试','，未生成完整后壳，请保留草稿并检查造型',s.count('，请关闭修边后重试'))
    one('前脸连耳 · 后壳 58 孔 · 两侧锁扣 · 三组磁铁槽','前脸连耳 · 58 孔固定后壳 · 3018 搭扣')
    one('>表面、后颈与内壁</summary>', '>高级出件设置</summary>')
    one('<div id="printQA-exports" hidden aria-label="分件 STL 下载"></div>', '''<details id="singleParts" hidden><summary>单独下载零件</summary><div id="printQA-exports" hidden aria-label="分件 STL 下载"></div></details>''')
    one('exportsBox.hidden=!ready;', "$('singleParts').hidden=!ready;exportsBox.hidden=!ready;")
    one('M3×10 杆距：','头围带到 M3×10 螺杆：')
    one('原宽固定后壳 · ', '原宽共壳试配 · ')
    one('裸壳与杆距分开试算，未计入螺母。20 mm 已含内衬，不能据此确认合身。','未计螺母和眼镜。单侧 20 mm 已含内衬，试算不等于真人适配。')
    one('>艾希式拆件<span>原宽', '>导出头壳<span>原宽')
    one("'Ashe-3018-W0.zip'", "'Mogusha-'+meshOutput.ashe.rearW0.id+'.zip'")
    one("'Ashe-3018-W0-'+key+'.stl'", "'Mogusha-'+meshOutput.ashe.rearW0.id+'-'+key+'.stl'")
    one("'Ashe-3018-W0-hardware-samples.zip'", "'Mogusha-'+meshOutput.ashe.rearW0.id+'-coupons.zip'")
    one('W0-Studio-3018-S1','W0-Studio-3018-P2',2)
    one('58 孔固定后壳','58 孔配套后壳')
    one('后颈内缘固定修边 1.2 mm，统一使用同一原宽后壳。四项脸型在耳根与接缝附近逐渐减弱。','出件时根据当前完整母模自动分壳，后颈内缘修边 1.2 mm。不同脸型请配套使用。')
    one('原宽共壳试配 · ','原宽配套拆件 · ')
    one('数字共壳编号 ','出件编号 ')
    one('固定接口会限制极端侧脸变化，未验证跨包实物互换。','按本次完整母模加工，请勿跨包混装。')
    one('a.supportedSmile=!!supportLab;',"a.rearW0={id:'Ashe-3018-W0-P2-R12',physicalFit:'unverified',perSculpt:true};a.supportedSmile=!!supportLab;")
    one('   arm();w.postMessage({s,options,fit,wasm:', '''   const master=base.slice();sculpt104(master,s,0);
   arm();w.postMessage({s,master,options,fit,wasm:''')
    one("$('studio-wasm').textContent});", "$('studio-wasm').textContent},[master.buffer]);")
    one('async function job105({data:{s,options:o,fit,wasm}})', 'async function job105({data:{s,master,options:o,fit,wasm}})')
    one('const out=buildAshe3018(K,s,progress,o);', 'const out=buildAshe3018(K,s,progress,o,master);')
    one('function buildAshe3018(K,state,progress,o){','function buildAshe3018(K,state,progress,o,master){')
    one(' sculpt104(pos,s);\n const out=headBuild', ''' progress('校对本次完整母模…');
 if(!(master instanceof Float32Array)||master.length!==pos.length)throw Error('未收到母模快照');
 sculpt104(pos,s,0);
 for(let j=0;j<pos.length;j++)if(!Number.isFinite(master[j])||master[j]!==pos[j])throw Error('母模与出件参数不一致，未拆件');
 pos.set(master);
 const out=headBuild''')
    one('  if(eyeLoop&&!eyeWeld){', '''  if(eyeLoop&&socketWeld&&lower&&s.mouth[1]){
   const fixed=finishSocketCenter(g,spec(s));
   if(fixed){g=fixed.mesh;audit(g);socketWeld.centerShift=fixed.shift}
  }
  if(eyeLoop&&!eyeWeld){''',2)
    one('function weldCut91(g,outline,socketLoop=null){',(d/'socket-center.js').read_text()+'function weldCut91(g,outline,socketLoop=null){',2)
    one('蘑菇莎捏脸屋 · 封孔母模','完整母模 · 导出时拆件')
    one('单侧目标 20 mm，已包含内衬。留空时用三种同头围的椭圆试算。极窄脸型可能不足。','20 mm 是含海绵的设计参考，并非佩戴合格线。可填写头宽、头长和受压后海绵厚度复核，不改变出件。')
    one('未计螺母和眼镜。单侧 20 mm 已含内衬，试算不等于真人适配。','20 mm 为含海绵的设计参考。未计螺母、眼镜和动作，须实测。')
    one('function bevelRear111(K,g,meta){','function bevelRear111(K,g,meta,steps=144){')
    one('for(let deg=-72;deg<=72;deg++){','for(let sample=0;sample<=steps;sample++){const deg=-72+144*sample/steps;')
    one('meta.rearRim={offset:1.2,removedMm3:loss,flips};','meta.rearRim={offset:1.2,removedMm3:loss,flips,steps};')
    one('out.back=bevelRear111(K,out.back,out.ashe)', '''try{out.back=bevelRear111(K,out.back,out.ashe)}catch(e){
   if(!String(e.message).includes('网格体积或退化面异常'))throw e;
   progress('按原深度重采样后颈切缘…');out.back=bevelRear111(K,out.back,out.ashe,160);
  }''')
    return s
