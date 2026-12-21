"""P4: modify the two copies of the exact P3 model, not the large generated page."""
def integrate(s,w):
    d=w/'w0'
    def edit(a,b,n=1):
        nonlocal s
        if s.count(a)!=n:raise ValueError((s.count(a),n,a[:115]))
        s=s.replace(a,b)
    def both(a,b):edit(a,b,2)
    both('basis5:23,face:[0,0,0,0]', 'basis5:23,face:[0,0,0,0],formRev:4,contour:[0,0,0,0],nose4:[0,0,0],lip4:[0,0,0]')
    both('function widen104(v,mm){',(d/'form4.js').read_text()+'\nfunction widen104(v,mm){')
    both(' widen104(dest,mm);',' widen104(dest,mm);form4Apply(dest,s);')
    both('let s=empty();s.face=a.face.slice();','''let s=empty();s.face=a.face.slice();
 for(const k of form4Keys)if(a[k]!==undefined){
  if(!ok(a[k],s[k].length))throw Error('局部造型参数无效');s[k]=a[k].slice();
 }''')
    # Preserve legacy assembly registration even when tip height changes the bbox.
    both('const dims=size(v,nv),{low,high,span}=dims;', '''const dims=size(v,nv),{low,high,span}=dims;
 if(s.nose4.some(Boolean)||s.contour.some(Boolean)||s.lip4[2]){
  const ref=new Float32Array(v.length);
  sculpt104(ref,{...s,contour:[0,0,0,0],nose4:[0,0,0],lip4:[0,0,0]},0);
  const anchor=size(ref,nv);low[1]=anchor.low[1];span[1]=high[1]-low[1];
 }''')
    both('const line=x=>cy-bend*Math.min(1,(x/a)**2);','const profile=flow4(a,h,op,s.lip4);\n const line=x=>cy-bend*Math.min(1,(x/a)**2)+profile.flow(x);')
    both('depth,clear:play/100,line,span,op}', 'depth,clear:play/100,line,span,op,...profile}')
    both('m.cy-m.bend*(x/m.a)**2+v*','m.cy-m.bend*(x/m.a)**2+m.flow(x)+v*')
    both('  return [x,t]};\n const mesh=()', '  return [x,t+m.flow(x)]};\n const mesh=()')
    both('v=(t-m.cy+.45*m.bend*u*u)/m.h;', 'v=(t-m.flow(x)-m.cy+.45*m.bend*u*u)/m.h;')
    both('const mouthTop=m.op?m.cy-m.h', 'const mouthTop=m.op?m.cy-m.up-m.h')
    both('m.cy-Math.max(0,m.bend)-2;', 'm.cy-m.up-Math.max(0,m.bend)-2;')
    both('m.cy-Math.max(0,m.bend)-1.34;', 'm.cy-m.up-Math.max(0,m.bend)-1.34;')
    both('Math.abs(t-m.cy)<m.h+Math.abs(m.bend)*2+16','Math.abs(t-m.flow(x)-m.cy)<m.h+Math.abs(m.bend)*2+16')
    both('Math.abs(T-m.cy)-m.h-2.1','Math.abs(T-m.flow(X)-m.cy)-m.h-2.1')
    # Compensate for the shear of the curved mouth. The mating flange, original
    # clearance, tooth geometry and the seat stay put; only grow its outer wall.
    both('outer=inner+(wideRim?3.25:1.9)', 'outer=inner+(wideRim?rim4(s):1.9)')
    both('rimWidth:m.op?3.25:null','rimWidth:m.op?rim4(s):null')
    both('function chinWall91(w,v,nrm,s){','''function rim4(s){
 const [wave,corner]=s.lip4;
 return 3.25+.006*Math.abs(wave)+.005*Math.abs(corner);
}
function chinWall91(w,v,nrm,s){''')
    both('const deficit=3.15-support;', '''const custom=m.op&&s.lip4.some(Boolean);
  const extra4=custom?.22*form4Ease((34-Math.abs(x))/9)*form4Gate(t,97,106,128,140):0;
  const deficit=3.15+extra4-support;''')
    both('d*=smooth(edge);', 'd*=custom?smooth(Math.max(edge,(Math.abs(x)-m.a+4)/6)):smooth(edge);')
    both('half=.74,ts=','half=.74*(1+.0029*m.thickness),ts=')
    both('Math.pow(r/.44,2)','Math.pow(r/(.44*(1+.0029*m.thickness)),2)')
    both('let id=s.face.join(\':\');if(patchCache', 'let id=signature4(s);if(patchCache')
    edit("return s.oral===4&&s.index===4&&s.face.join()", "return !form4Keys.some(k=>s[k].some(Boolean))&&s.oral===4&&s.index===4&&s.face.join()")
    both('function weldCut91(g,outline,socketLoop=null){',(d/'throat4.js').read_text()+'function weldCut91(g,outline,socketLoop=null){')
    both('||(bevel&&neckWeld101(g));','||(bevel&&neckWeld101(g))||(lower&&mouth.op&&throat4(g,mouth));')
    both('socketWeld={shift:repaired.shift};', 'socketWeld={shift:repaired.shift,steps:repaired.steps||1};')
    both('  if(eyeLoop&&!eyeWeld){','''  if(eyeLoop&&lower&&s.mouth[1]&&s.lip4.some(Boolean)){
   const more=throat4(g,spec(s),true);
   if(more){g=more.mesh;audit(g);socketWeld={...socketWeld,shift:Math.max(more.shift,socketWeld?.shift||0),steps:(socketWeld?.steps||0)+more.steps}}
  }
  if(eyeLoop&&!eyeWeld){''')
    edit(' if(s.supportLab){\n if(s.oral!==4', ''' if(lower&&!s.mouth[1]&&s.lip4.some(Boolean)&&nose?.after.below){
  const m=spec(s);let peak=0,count=0;
  for(let i=0;i<w.length;i+=3){
   const x=w[i],t=-w[i+2];if(Math.abs(x)>29||t<96||t>121||w[i+1]>-76)continue;
   const extra=.26*form4Gate(t,96,105,113,121)*form4Ease((29-Math.abs(x))/9);
   if(extra>0){count++;w[i+1]+=extra;peak=Math.max(peak,extra)}
  }
  chin.mouthSupport={peak,count,cap:.26};
 }
 if(lower&&s.mouth[1]&&s.lip4.some(Boolean)){
  const F=field(s),m=spec(s);let peak=0,count=0;
  for(let i=0;i<w.length;i+=3){
   const x=w[i],t=-w[i+2];if(Math.abs(x)>34||t<96||t>126||w[i+1]>-76)continue;
   const extra=.30*form4Gate(t,96,103,115,126)*form4Ease((34-Math.abs(x))/8);
   const gain=Math.max(0,Math.min(extra,F(x,t)+4.46-w[i+1]));
   if(gain>0){count++;w[i+1]+=gain;peak=Math.max(peak,gain)}
  }
  chin.mouthSupport={peak,count,cap:4.46};
 }
 if(s.supportLab){
 if(s.oral!==4''')
    both('function archMesh(s,m,F,quick=false){','function archMesh(s,m,F,quick=false,stations=224){')
    both('const segments=quick?112:224;', 'const segments=quick?112:stations;')
    both('Math.ceil(Math.max(48,A/.32,H/.21));let section=[];', 'Math.ceil(Math.max(48,A/.32,H/.21))+(s.extraRings4||0);let section=[];')
    both('return {plate,socket,bowl,m,insertStats,unsafe:', 'return {plate,socket,bowl,m,insertStats,wideRim,insertBack,unsafe:')
    both('function fusedArch(K,s,p){','''function fusedArch(K,s,p){
 if(!p.bowl||s.oral<2)return p;
 for(const [steps,extra] of [[224,0],[224,2],[240,4],[256,7]]){
  const parts=extra?adhesiveSet({...s,extraRings4:extra},false,false,p.wideRim,p.insertBack):p;
  try{return weldArch4(K,s,{...parts,archSteps:{steps,extra}})}
  catch(e){if(steps===256||!String(e.message).includes('网格体积或退化面异常'))throw e}
 }
}
function weldArch4(K,s,p){''')
    both('tooth=archMesh(s,p.m,field(s));','tooth=archMesh(s,p.m,field(s),false,p.archSteps.steps);')
    both('return {ashe:kit?.meta||null,reduction,', 'return {ashe:kit?.meta||null,archSteps:p.archSteps||null,reduction,')
    # More relief on a custom nose only if the measured surface requires it.
    both('goal=3.09,limit=.90;', 'goal=3.09,limit=s.nose4.some(Boolean)?1.85:.90;')
    edit('鼻部局部前后净空最多减少 0.90 mm。','鼻部局部补厚上限 0.90 mm，调整鼻型后为 1.85 mm。')
    edit('mc.lineWidth=.97;', 'mc.lineWidth=.97*(1+.0029*m.thickness);')
    edit('mc.lineWidth=.46;', 'mc.lineWidth=.46*(1+.0029*m.thickness);')
    edit("s.mouth.slice(0,5).join('/')+':'+s.face[2]", "s.mouth.slice(0,5).join('/')+':'+s.face[2]+':'+s.lip4.join('/')")
    edit("let sig=s.face.join(',')+'/'", "let sig=signature4(s)+'/'")
    edit("const sig=s.face.join('/');", "const sig=[s.face,s.contour,s.nose4].join('/');")
    edit('const token=JSON.stringify([s.index,s.styles[s.index],s.face]);','const token=JSON.stringify([s.index,s.styles[s.index],s.face,s.contour,s.nose4]);')
    edit('JSON.stringify([s.face,s.mouth,s.oral', 'JSON.stringify([signature4(s),s.lip4,s.mouth,s.oral')
    edit('JSON.stringify([s.mouth,s.face,sampleView', 'JSON.stringify([s.mouth,signature4(s),s.lip4,sampleView')
    edit('s.face=state.face.slice();s.side104=state.side104','s.face=state.face.slice();s.contour=state.contour;s.nose4=state.nose4;s.side104=state.side104')
    edit('s.index=state.index;s.show=state.show;if(group!==2)', '''s.index=state.index;s.show=state.show;
 if(group!==3)s.lip4=state.lip4;
 if(group===2){if(faceBank4!==0)s.face=state.face;if(faceBank4!==1)s.contour=state.contour;if(faceBank4!==2)s.nose4=state.nose4}
 if(group!==2)''')
    edit('W0-Studio-3018-P3-AS1','W0-Studio-3018-P4-AS1',2)
    edit('Ashe-3018-W0-P3-AS1-R12','Ashe-3018-W0-P4-AS1-R12')
    edit('const autosave=\'mogusha:w0:studio:as1\'',"const autosave='mogusha:w0:studio:p4'")
    edit("const sources=['mogusha:w0:studio:1'", "const sources=['mogusha:w0:studio:as1','mogusha:w0:studio:1'")
    edit("const live=new Set([...keepOld,", "const prior='mogusha:w0:studio:as1';\n  const live=new Set([JSON.parse(localStorage.getItem(prior))?.paper?.id,...(JSON.parse(localStorage.getItem(prior+':library'))||[]).map(x=>x.data?.paper?.id),...keepOld,")
    return s
