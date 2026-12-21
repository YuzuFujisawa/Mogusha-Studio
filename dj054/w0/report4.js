  const qa4=result.audit4,sv=qa4.sight;
  row('眉窗通光 · 仅试算',[
   `单孔正投影 ${fmt(sv.area,2)} mm² · 瞳距 ${sv.spacing}，参考距离 ${sv.depth}，上下偏移 ${sv.delta} mm。`,
   ...sv.eyes.map(a=>(a.side>0?'佩戴者左':'佩戴者右')+'：'+a.passed+'/'+a.rays+' 条采样线无遮挡，单列最大连续竖向角约 '+fmt(a.largestContinuousColumnDeg,1)+'°。'),
   '只算正面孔区内的采样线（间距 0.32 mm），不是视野百分比。假设点状瞳孔，不计头发、眼镜、内衬或眼球转动。实戴前请先试窗。'
  ],'warn');
  row('磁槽与 M3 · 按本次网格核对',[
   ...[0,1,2].map(i=>{
    const pair=qa4.slots.filter(p=>p.slot===i),min=j=>Math.min(...pair.map(q=>q.dimensions[j][0]));
    return ['顶槽','侧槽 −X','侧槽 +X'][i]+' 两半取小：'+[0,1,2].map(j=>fmt(min(j),2)).join(' × ')+' mm';
   }),
   '按磁铁标注最大值，长宽每边或深度总余量最少约 '+fmt(qa4.margin,2)+' mm。以 0.10 mm 底胶估算，磁面间距（标注中值）顶 / 侧 '+qa4.magnetFit.map(m=>fmt(m.pairGapNominal,2)).join(' / ')+' mm。需复核吸力与收缩。',
   `8 个孔 · 多边形内切直径最低 ${fmt(Math.min(...qa4.bores.map(p=>p.inscribed)),3)} mm，座厚按孔轴最低 ${fmt(qa4.minWall,3)} mm。`,
   'M3×10 杆头伸入内侧的估计（未计螺母）：'+qa4.screwExcess.map(p=>p.mm+' mm 叠厚 → '+fmt(p.estimate,2)+' mm').join('；')+'。',
   '尺寸从孔环和槽角读取。孔口仍需检查毛刺、螺母和保护帽；不代表实测配合。'
  ],'warn');
  if(qa4.arch?.extra)row('牙根局部重采样',[`保持外轮廓与台阶，凹面增加 ${qa4.arch.extra} 圈，牙排取 ${qa4.arch.steps} 段，再次检查几何。`],'warn');
