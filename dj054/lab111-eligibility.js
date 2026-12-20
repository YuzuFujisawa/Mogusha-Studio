function supportsSmile111(s){
 const ref=empty();
 return s.oral===4&&s.index===4&&s.face.join()==='16,32,-46,-92'&&s.mouth.join()==='34,96,46,0,66,16,30'&&
   s.toothGauge===0&&s.dent.every(v=>v===0)&&s.portStyle==='B'&&s.port.join()===ref.port.join()&&
   s.styles[4].v.every(v=>v===0)&&s.styles[4].p.every(pt=>pt.every(v=>v===0));
}
