// e20c7ae V11.1-Ashe-3018 only. No third-party code / embedded model.
'use strict';
function replace(s,a,b){if(s.split(a).length!==2)throw Error('W0 hook count: '+a.slice(0,90));return s.replace(a,()=>b)}
function mask3018(dest){
 const f=t=>t<=0?0:t>=1?1:t*t*t*(10+t*(6*t-15));
 for(let i=0;i<Math.min(dest.length,3*nv);i+=3){
  const y=base[i+1],z=base[i+2],T=.7350334447826237*y+.678030851105604*z-18.697667640262637;
  const temple=f((z+40)/40),chin=f((-z-104)/34);
  const k=f((-y-12-22*temple+28*chin)/(24+6*temple+10*f((-z-61)/38)+10*chin))*f((-T-23)/25);
  if(k<1)for(let j=i;j<i+3;j++)dest[j]=k===0?base[j]:base[j]+(dest[j]-base[j])*k;
 }
 if(dest.length>3*nv)dest.set(base.subarray(3*nv,dest.length),3*nv);
}
function buildAshe3018(K,state,progress,o){
 if(o.rearW0!==true)return paired3018(K,state,progress,o);
 if(state.side104!==0||o.side104!==0||!o.ashe||!o.a2||!o.deep111||o.sharedLab||o.bevel||o.reduce)
  throw Error('W0 固定后壳只适用原宽 3018 深底');
 // Reconstruct the unmodified W0 on this kernel, including the requested rim.
 const ref=empty(),opt={...o,smooth:true,nose:true,chin:true,detail:true,insertBack:false};
 progress('重建原宽 3018 基准后壳');
 const baseline=paired3018(K,ref,progress,opt);
 const same=JSON.stringify(ref)===JSON.stringify(state)&&o.smooth&&o.nose&&o.detail&&o.chin&&!o.insertBack;
 const out=same?baseline:paired3018(K,state,progress,o,true);
 const a=out.ashe,b=baseline.ashe;
 for(const key of ['type','hardware','sideWidth','diameter','plane','verticalY','arcR','offsetPerPart','earMarginY','mounts','holes','slots','portCenters','ventAxes']){
  if(a[key]===undefined||JSON.stringify(a[key])!==JSON.stringify(b[key]))throw Error('W0 接口不一致，停止共壳：'+key);
 }
 const rear=m=>JSON.stringify(m.neckProfile.filter(p=>p[0]>=31));
 if(!a.neckProfile.some(p=>p[0]>=31)||rear(a)!==rear(b))throw Error('W0 耳后颈缘不一致，停止共壳');
 // The normal job105 preflight still inspects these exact final parts and their intersections.
 out.back=baseline.back;
 if(o.rimLab)a.rearRim=b.rearRim;
 a.rearW0={id:'Ashe-3018-W0-S1-'+(o.rimLab?'R12':'R0'),reference:'default-W0',candidateOnly:true,physicalFit:'unverified'};
 return out;
}
function patchModel(s){
 const edit=(a,b)=>s=replace(s,a,b);
 edit('function buildAshe3018(K,state,progress,o){','function paired3018(K,state,progress,o,locked=false){');
 edit('const s={...state,supportLab};','const s={...state,supportLab,locked3018:locked};');
 edit(' widen104(dest,mm);',` if(s.locked3018){
  if(mm!==0)throw Error('固定接口仅限 W0');
  s.live3018=dest.slice(0,nv*3);
  mask3018(dest);
 }
 widen104(dest,mm);`);
 edit('const dims=size(v,nv),{low,high,span}=dims;',`const live3018=size(v,nv),dims=s.locked3018?size(base,nv):live3018,{low,high,span}=dims;
 if(s.locked3018){const [x,y,z]=live3018.span;
  if(y/290.31<.82||y/290.31>1.2||z/309.56<.82||z/309.56>1.2||x<190||x>285)throw Error('当前壳体超出艾希接口的适配范围');
 }`);
 edit('profile.push(knots[L-1]);meta.neckProfile=profile;',`profile.push(knots[L-1]);
 if(s.locked3018){
  meta.liveSpan3018=live3018.span;
  const raw=size(s.live3018,nv),dz=raw.high[2]-high[2],ry=raw.span[1]/span[1]-1,rz=raw.span[2]/span[2]-1;
  for(const p of profile){
   const t=clamp((31-p[0])/59,0,1),k=t*t*t*(10+t*(6*t-15));
   if(k===0)continue;
   p[0]+=k*(p[0]-earBounds.high[1])*ry;
   p[1]+=k*(dz+(p[1]-H)*rz);
  }
 }
 meta.neckProfile=profile;`);
 return s+'\n'+mask3018+'\n'+buildAshe3018+'\n';
}
function patchPage(page,{mode='opt-in',probe=false}={}){
 const fs=require('node:fs');
 const inject=(id,fn)=>{const mark='<script id="'+id+'" type="text/plain">';const i=page.indexOf(mark),j=page.indexOf('</script>',i);if(i<0||j<0)throw Error('missing '+id);const src=page.slice(i+mark.length,j),r=fn(src);new (require('node:vm').Script)(r,{filename:id});page=page.slice(0,i+mark.length)+r+page.slice(j)};
 inject('print105-model',patchModel);
 if(mode==='always'){
  inject('studio-print-ui',s=>replace(s,'options={side104:0,ashe:true,a2:true,deep111:true,','options={rearW0:true,side104:0,ashe:true,a2:true,deep111:true,'));
  inject('studio-app',s=>replace(s,' widen104(dest,mm);',` mask3018(dest);\n widen104(dest,mm);`)+'\n'+mask3018+'\n');
 }else if(mode!=='opt-in')throw Error('mode');
 if(probe)page+='\n<script>\n'+fs.readFileSync(__dirname+'/probe.js','utf8')+'\n</script>\n';
 return page;
}
module.exports={patchModel,mask3018,patchPage};
if(require.main===module){
 const fs=require('node:fs'),[src,dst,...flags]=process.argv.slice(2);
 if(!src||!dst)throw Error('node rear.cjs BASELINE.html NEW.html [--always] [--probe]');
 const html=patchPage(fs.readFileSync(src,'utf8'),{mode:flags.includes('--always')?'always':'opt-in',probe:flags.includes('--probe')});
 fs.writeFileSync(dst,html,{flag:'wx'});
}
