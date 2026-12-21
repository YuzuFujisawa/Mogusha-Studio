def integrate(s,w):
    d=w/'w0'
    def e(a,b):
        nonlocal s
        if s.count(a)!=1:raise RuntimeError((a[:150],s.count(a)))
        s=s.replace(a,b)
    e('function hardwareFitW0(out,fit){',(d/'inspect4.js').read_text()+'\nfunction hardwareFitW0(out,fit){')
    e('const stacks=[1,2,3].map(stackMm=>{','const stacks=[1,2,3,...(fit.outerStack!=null?[fit.outerStack]:[])].map(stackMm=>{')
    e('const worst=stacks.reduce((a,b)=>','const custom=stacks.length===4?stacks.pop():null;\n const worst=stacks.reduce((a,b)=>')
    e("rodCount:8,physicalFit:'unverified',stacks,...worst", "rodCount:8,physicalFit:'unverified',custom,stacks,...worst")
    e('  result.fit=compare105(result.parts,fit);', '''  progress('实测磁槽与孔座 · 检查眉窗通光…');
  result.audit4=inspectForm4(out,s,fit);
  result.fit=compare105(result.parts,fit);''')
    e('return {offsetY:dy,minimum:sample.minimum,','return {offsetY:dy,custom:sample.custom,minimum:sample.minimum,')
    e("  files['checks.json']=text(JSON.stringify({checks,cuts", (d/'brow-sample4.js').read_text()+"  files['checks.json']=text(JSON.stringify({brow4,checks,cuts")
    e("'新切面仅用于取样。", "brow4.error?'双眉窗试片未生成：'+brow4.error:'brow-bridge 是本次实际前脸的双眉窗截片。仅检查开口；不要让边缘接触眼睛。去毛刺并隔开皮肤，避免强光，不要在走动时使用。',\n   '新切面仅用于取样。")
    e("const stack=2;\n for(const hole of partsMeta.holes)","const stack=fitSettings?.outerStack??2;\n for(const hole of partsMeta.holes)")
    e("?'按外叠厚 2 mm 示意螺杆与螺头占位。", "?'按外叠厚 '+stack+' mm 示意螺杆与螺头占位。")
    e('  result.viewport=out.viewport||null;', '  result.viewport=out.viewport||null;result.browCoupon=out.brow4||null;')
    e(' <label for="fit103-dy">', ''' <div class="fit103-fields p4-numbers">
  <label>搭扣外叠厚 · mm<input id="stack4" type="text" inputmode="decimal" maxlength="6" placeholder="选填 · 扣板＋外垫片"></label>
  <label>真人瞳距 · mm<input id="ipd4" type="text" inputmode="decimal" maxlength="6" placeholder="假设 62"></label>
  <label>瞳孔到窗前参考面<input id="depth4" type="text" inputmode="decimal" maxlength="6" placeholder="假设 28 mm"></label>
  <label>瞳孔低于窗心<input id="level4" type="text" inputmode="decimal" maxlength="6" placeholder="假设 0 mm"></label>
 </div>
 <p>瞳位以双窗各自外框中心为准，上方填负值。只试算，不移动窗口或修改螺丝孔。测距以眉窗中央附近的外表面为参考。</p>
 <label for="fit103-dy">''')
    e('function read105(){', '''const fit4ids=['stack4','ipd4','depth4','level4'];
function readNum4(id,lo,hi,name){
 const text=$(id).value.trim();if(!text)return null;
 const value=Number(text.replace(',','.'));
 if(!/^-?\\d+(?:[.,]\\d+)?$/.test(text)||!Number.isFinite(value)||value<lo||value>hi)throw Error(name+'请填写 '+lo+' 至 '+hi+' mm，或留空。');
 return value;
}
function read105(){
 const extra={outerStack:readNum4('stack4',0,6,'外叠厚'),eyes4:readNum4('ipd4',40,85,'真人瞳距'),depth4:readNum4('depth4',12,85,'瞳孔距离'),level4:readNum4('level4',-25,25,'瞳孔位置')};''')
    e('return {...fit,lining:null};','return {...fit,...extra,lining:null};')
    e('return {...fit,lining};','return {...fit,...extra,lining};')
    e('pad105.oninput=fitWidth.oninput=', 'for(const id of fit4ids)$(id).oninput=changeFit103;\npad105.oninput=fitWidth.oninput=')
    e(" pad105.value=fitWidth.value=fitLength.value='';", " for(const id of fit4ids)$(id).value='';\n pad105.value=fitWidth.value=fitLength.value='';")
    e('  const hw=result.hardwareFit;', '  const hw=result.hardwareFit;\n'+(d/'report4.js').read_text())
    e(" line('原宽配套拆件 · '+a.rearW0.id.split('-').slice(-1)[0]+' · 未验证实物互换，先试配同包零件。');", ''' const qa=current.audit4;
 const through=qa.sight.eyes.map(a=>a.passed);
 line(`眉窗单孔 ${fmt(qa.sight.area,1)} mm² · 先用双窗试片看视线。`+(!through.every(Boolean)?' 当前试算有遮挡，请核对瞳位。':''),true);
 if(hf.custom){const c=hf.custom;line('按自填 '+fmt(c.stackMm,2)+' mm 外叠厚：'+(c.possibleContact?'螺杆疑接触':'杆距 '+fmt(c.minimum,2)+' mm'+(c.afterLining==null?'':'，扣内衬余 '+fmt(c.afterLining,2)+' mm')),c.below20||c.possibleContact||c.afterLining<0)}
 if(current.nose?.after.below)line('鼻下有低于 3 mm 的局部读数，请查看报告和切片。',true);
 line('6 个磁槽、8 个螺孔已核对 · 仅同包配套。');''')
    e("$('couponNote').hidden=false;", "$('couponNote').hidden=false;\n $('coupons3018').textContent=out.brow4?.genus===2?'下载五金＋双眉窗试片（ZIP）':'下载五金试片 · 5 对（ZIP）';")
    e("'可先试印一侧锁扣座、顶槽和一侧磁铁槽。每组配对打印。'", "(out.brow4?.genus===2?'brow-bridge 为实际前脸截片，检查视线；去毛刺，边缘勿靠眼睛。五金试片按对使用。':'本组双眉窗试片未生成，仍可下载五金试片。')")
    e(' return {positions105:positions,review,fitSamples', (d/'dense4.js').read_text()+' return {perioral4,positions105:positions,review,fitSamples')
    e('  show(result);', '''  const local4=result.parts.front.result.wall.perioral4;
  if(local4?.below||!local4?.accepted)result.warning=true;
  show(result);
  if(local4)row('鼻唇与下巴 · 成品网格逐面复核',[
   `前脸局部 ${local4.examined} 个面心，近正对命中 ${local4.accepted}，最短 ${fmt(local4.minimum)} mm。`,
   `低于 3 mm：${local4.below} 处，反向也偏短 ${local4.paired} 处。`+(local4.location?' 最短点 XYZ：'+local4.location.map(n=>fmt(n,1)).join(' / '):''),
   '排除共顶点与斜向读数。此为开孔后局部复查，不保证整壳最小厚度。'
  ],local4.below||!local4.accepted?'warn':'good');''')
    e(" if(current.nose?.after.below)line('鼻下有低于 3 mm 的局部读数，请查看报告和切片。',true);", " const local=current.parts.front.result.wall.perioral4;\n if(local?.below)line(`出件鼻唇区有 ${local.below} 处偏薄，最短 ${fmt(local.minimum,3)} mm，先看截面。`,true);\n else if(current.nose?.after.below)line('切孔前有鼻下偏薄读数，请复核成品切片。',true);")
    e('下巴内壁最多向内移动 3.10 mm；张嘴时加宽安装台阶外圈。','下巴内壁补厚上限 3.10 mm；唇形精调后，口周按需另加至多 0.30 mm，张嘴时加宽台阶外圈。')
    return s
