function buildLab111(K,state,progress,o){
 const trial=!!(o.rimLab||o.sharedLab||o.supportLab);
 if(trial&&(!o.ashe||!o.a2||o.bevel||o.reduce))throw Error('请在 A2 原精度下使用装配试验');
 const s={...state,sharedLab:!!o.sharedLab,supportLab:!!o.supportLab};
 if((s.sharedLab||s.supportLab)&&(!o.deep111||!o.smooth||!o.chin||!o.nose||!o.detail||o.insertBack))
  throw Error('共壳与补厚需要参考深底和默认光顺、细分、补厚设置');
 if(s.sharedLab&&s.side104!==8)throw Error('共壳仅支持每侧 +8 mm');
 if(s.supportLab&&(![4,8].includes(s.side104)||!supportsSmile111(s)))throw Error('请选择指定的大笑平牙样例和 +4 或 +8 mm 壳宽');
 sculpt104(pos,s);
 const out=headBuild(K,s,progress,o.smooth,o.nose,o.chin,o.insertBack,o.detail,o.bevel,o.reduce,!!o.ashe,!!o.a2,!!o.deep111);
 if(!trial)return out;
 if(s.sharedLab){
  progress('生成固定的深底 W8 标准后壳');
  const ref=empty();ref.side104=8;sculpt104(pos,ref);
  const standard=headBuild(K,ref,progress,true,true,true,false,true,false,false,true,true,true);
  for(const k of ['plane','verticalY','arcR','holes','slots','mounts','portCenters','ventAxes']){
   if(JSON.stringify(out.ashe[k])!==JSON.stringify(standard.ashe[k]))throw Error('接口与标准后壳不匹配，请改用配对壳');
  }
  out.back=standard.back;
 }
 if(o.rimLab){progress('修整后颈内缘 · 1.2 mm');out.back=bevelRear111(K,out.back,out.ashe)}
 out.ashe.lab={revision:1,shared:!!o.sharedLab,support:!!o.supportLab,rimMm:o.rimLab?1.2:0,
   rear:o.sharedLab?'A2-L1-deep-W8-'+(o.rimLab?'R12':'R0'):'paired'};
 return out;
}
