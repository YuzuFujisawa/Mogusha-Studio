// A2 feasibility experiment only. The shipped HTML and model data are never rewritten.
export const cases={
  wide:{face:[100,0,0,0]},long:{face:[0,0,100,0]},cheek:{face:[0,100,0,0]},
  wideAll:{face:[100,100,100,100]},narrowAll:{face:[-100,-100,-100,-100]},
  shaped:{face:[16,32,-46,-92]},teeth:{face:[16,32,-46,-92],index:4,oral:4},
  standard:{face:[0,0,0,0]},
};
for(const c of Object.values(cases))Object.assign(c,{width:8,deep:true});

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
