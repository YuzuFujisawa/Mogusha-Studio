 // Supplemental, AFTER Boolean. No changes to the original warning gates.
 let perioral4;
 if(options.part==='front'){
  progress('逐面复核鼻下、唇缘与台阶',.985);
  let examined=0,accepted=0,below=0,paired=0,minimum=null,location=null,returnMinimum=null;
  for(let face=0;face<F;face++){
   const j=3*face,x=centers[j],y=centers[j+1],z=centers[j+2];
   if(!valid[face]||Math.abs(x)>48||y> -68||z> -56||z< -146)continue;
   examined++;
   const p=[x,y,z],d=normal(face).map(q=>-q),h=ray(face,p,d);
   if(h.hit<0||sharesVertex(face,h.hit))continue;
   const n=normal(h.hit);if(d[0]*n[0]+d[1]*n[1]+d[2]*n[2]<.95)continue;
   accepted++;
   if(minimum===null||minimum>h.distance){minimum=h.distance;location=p}
   if(h.distance<target-comparisonTolerance){
    below++;
    const q=p.map((v,k)=>v+h.distance*d[k]),back=ray(h.hit,q,n.map(u=>-u));
    if(back.hit>=0&&back.distance<target-comparisonTolerance){paired++;if(returnMinimum==null||returnMinimum>h.distance)returnMinimum=h.distance}
   }
  }
  perioral4={examined,accepted,minimum,location,below,paired,returnMinimum,cutoff:.95,method:'front |x|<=48, y<=-68, z=-146..-56; every valid triangle centroid; skip shared vertices; normal chord. Not global minimum.'};
 }
