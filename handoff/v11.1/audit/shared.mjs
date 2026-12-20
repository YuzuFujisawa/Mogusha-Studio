// A2 feasibility experiment only. The shipped HTML and model data are never rewritten.
export const cases={
  wide:{face:[100,0,0,0]},long:{face:[0,0,100,0]},cheek:{face:[0,100,0,0]},
  wideAll:{face:[100,100,100,100]},narrowAll:{face:[-100,-100,-100,-100]},
  shaped:{face:[16,32,-46,-92]},teeth:{face:[16,32,-46,-92],index:4,oral:4},
  standard:{face:[0,0,0,0]},
};
for(const c of Object.values(cases))Object.assign(c,{width:8,deep:true});
cases['104']={...cases.teeth,width:4};

export function adapt(worker,guardEye=false){
  function change(from,to){
    if(worker.split(from).length!==2)throw Error('A2 source changed: '+from);
    worker=worker.replace(from,to);
  }
  // Use the unsculpted body widened at the same setting as the registration surface.
  change(' widen104(dest,mm);',` const fade=t=>t<=0?0:t>=1?1:t*t*t*(10+t*(6*t-15));
 for(let i=0;i<dest.length;i+=3){
  const y=base[i+1],z=base[i+2],T=.7350334447826237*y+.678030851105604*z-18.69766764026;
  const length=${guardEye?'58-20*fade((-z-8)/22)':'58'};
  const k=i>=nv*3?0:fade((-y+3)/length)*fade((-T-13)/34);
  for(let a=i;a<i+3;a++)dest[a]=base[a]+(dest[a]-base[a])*k;
 }
 widen104(dest,mm);`);
  change('const dims=size(v,nv),{low,high,span}=dims;',`const standard=base.slice(0,nv*3);widen104(standard,s.side104);
 const dims=size(standard,nv),{low,high,span}=dims;`);
  // Follow the chin at the front; blend back to the unmodified seam height before the ear.
  change('profile.push(knots[L-1]);meta.neckProfile=profile;',`profile.push(knots[L-1]);
 const live=size(v,nv),deltaHeight=(live.span[2]-span[2])/span[2];
 for(const p of profile){const t=clamp((34-p[0])/60,0,1);p[1]+=deltaHeight*(p[1]-H)*t*t*(3-2*t)}
 meta.neckProfile=profile;`);
  return worker;
}

// Diagnostic only: the original conservative rectangle around the insert also
// suppresses reinforcement far outside its curved flange at the lower corners.
export function chinTrial(worker){
  const old='if(r>=10)return true;';
  if(worker.split(old).length!==2)throw Error('chin clearance guard changed');
  return worker.replace(old,`if(r>=10)return true;
    // Minimum distance to the actual 224-segment perimeter in X,-Z, with land
    // and socket allowance. Keep the existing guard over the entire seating area.
    const A=m.a+2.1,H=m.h+2.1,B=m.bend*(A/m.a)**2;
    if(Math.abs(X)>A||Math.abs(T-m.cy+B*(X/A)**2)>H){
      let dist=Infinity,px=-A,pt=m.cy-B;
      for(let j=1;j<=224;j++){
        const angle=j*2*Math.PI/224,u=-Math.cos(angle),x=A*u,t=m.cy-B*u*u-H*Math.sin(angle);
        const ex=x-px,et=t-pt,k=clamp(((X-px)*ex+(T-pt)*et)/(ex*ex+et*et),0,1);
        dist=Math.min(dist,Math.hypot(X-px-k*ex,T-pt-k*et));px=x;pt=t;
      }
      if(dist>4.4+m.clear+3.25+1)return true;
    }`);
}

// For the single large-smile test fixture only. Add an interior allowance
// *before* union with the unmodified socket. Never change the tooth/insert job.
export function supportTrial(worker){
  const begin='const chin=lower?chinWall91(w,v,nrm,s):null;';
  if(worker.split(begin).length!==2)throw Error('inner shell hook changed');
  return chinTrial(worker).replace(begin,begin+`
 if(s.oral!==4||s.face.join()!=='16,32,-46,-92'||s.mouth.join()!=='34,96,46,0,66,16,30')throw Error('test fixture only');
 const fieldTrial=field(s),easeTrial=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
 for(let i=0;i<w.length;i+=3){
   const x=w[i],t=-w[i+2],ax=Math.abs(x);
   if(w[i+1]>-80||ax>28||t<89||t>123)continue;
   const nose=easeTrial((11-ax)/5)*easeTrial((7-Math.abs(t-95))/3);
   const cheek=easeTrial((7-Math.abs(ax-20))/4)*easeTrial((9-Math.abs(t-114))/4);
   const extra=Math.max(nose*.24,cheek*.14);
   if(extra>0)w[i+1]+=Math.max(0,Math.min(extra,fieldTrial(x,t)+4.95-w[i+1]));
 }`);
}
