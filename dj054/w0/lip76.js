 // Use the assembled front surface as the stop. Keep the seating land
 // and its intersection with the existing socket at their original depths.
 if(lower&&s.model76&&s.mouth[1]){
  const F=field(s);
  let peak=0,count=0;
  for(let i=0;i<w.length;i+=3){
   const x=w[i],t=-w[i+2];
   if(Math.abs(x)>=35||t<=92||t>=133||w[i+1]>=-76)continue;
   const extra=.32*form4Gate(t,92,100,119,133)*form4Ease((35-Math.abs(x))/9);
   const gain=Math.max(0,Math.min(extra,F(x,t)+4.42-w[i+1]));
   if(gain>0){count++;w[i+1]+=gain;peak=Math.max(peak,gain)}
  }
  chin.lipSupport76={count,peak};
 }
