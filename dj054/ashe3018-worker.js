function buildAshe3018(K,state,progress,o){
 if(state.side104!==0||o.side104!==0||!o.ashe||!o.a2||!o.deep111||o.sharedLab||o.bevel||o.reduce)
  throw Error('请重新打开原宽艾希式导出页');
 const supportLab=supportsSmile111(state)&&o.detail&&o.smooth&&o.nose&&o.chin&&!o.insertBack;
 const s={...state,supportLab};
 sculpt104(pos,s);
 const out=headBuild(K,s,progress,o.smooth,o.nose,o.chin,o.insertBack,o.detail,false,false,true,true,true);
 if(o.rimLab){progress('修整后颈内缘');out.back=bevelRear111(K,out.back,out.ashe)}
 const a=out.ashe;
 if(a.sideWidth!==0||a.mounts.length!==2||a.holes.length!==8||a.slots.length!==3||a.portCenters.length!==58)
  throw Error('拆件接口不完整，已停止导出');
 a.supportedSmile=!!supportLab;
 return out;
}
