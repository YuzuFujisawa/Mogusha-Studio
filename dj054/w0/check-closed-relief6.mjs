// Real editor and worker buffers. The fine crease belongs on the shared
// patch, never on the sparse master (which may also drive an open mouth).
import assert from 'node:assert/strict';
import {block,read} from '../ashe3018-model.mjs';
import {editor, closedExamples6, legacySweet6} from './mouth-fixture6.mjs';
const page=read('../Mogusha.html');
const worker=new Function('self',[
  ...['studio-three','studio-compress','studio-model-data','print105-model'].map(id=>block(page,id)),
  'return {empty,clean,sculpt104,pos,spec,nv,closedPatch6};'
].join('\n;\n'))(globalThis);
const {empty,lipSkin5:skin,mouthPresets,updateMesh,pos,spec}=editor;
const {C,R,N,geo}=skin;
function preset(index){
  const s=empty();
  s.mouth.splice(0,5,...mouthPresets[index].slice(1));
  return s;
}
function preview(s){
  updateMesh(s);
  skin.refresh(s,0);
  worker.sculpt104(worker.pos,s,0);
  assert.deepEqual(pos,worker.pos,'editor and print sculpt disagree');
  return geo.attributes.position.array.slice(0,3*skin.used);
}

// Sample the centre column at 0.05 mm. Fit a quadratic to the two
// surrounding bands, excluding the lip itself and the turn under the nose.
function centreHeight(p,cy){
  const samples=[];
  for(let j=0;j<R;j++){
    const k=3*(j*C+(C-1)/2);
    assert(Math.abs(p[k])<.0001);
    samples.push([-p[k+2]-cy,p[k+1]]);
  }
  const offsets=Array.from({length:361},(_,i)=>(i-180)/20);
  const section=offsets.map(t=>{
    const j=samples.findIndex(([r])=>r>=t);
    assert(j>0);
    const [a,u]=samples[j-1],[b,v]=samples[j];
    return [t,u+(v-u)*(t-a)/(b-a)];
  });
  // Symmetric offsets make the linear term independent of the other two.
  const band=section.filter(([t])=>Math.abs(t)>5.5);
  const sum=fn=>band.reduce((total,[t,y])=>total+fn(t,y),0);
  const n=band.length,s2=sum(t=>t*t),s4=sum(t=>t**4),sy=sum((t,y)=>y);
  const a=(n*sum((t,y)=>t*t*y)-s2*sy)/(n*s4-s2*s2),b=sum((t,y)=>t*y)/s2;
  const lip=section.filter(([t])=>Math.abs(t)<4).map(([t,y])=>y-a*t*t-b*t);
  return Math.max(...lip)-Math.min(...lip);
}
function checkClosed(s){
  const p=preview(s),m=spec(s);
  assert.equal(skin.used,N);
  const patch=worker.closedPatch6(worker.pos.slice(0,worker.nv*3),worker.spec(s));
  assert.deepEqual(p,patch.surface);
  let count=0,max=0;
  for(let k=0;k<3*N;k+=3){
    assert.equal(p[k],skin.points[k]);
    assert.equal(p[k+2],skin.points[k+2]);
    const d=Math.abs(p[k+1]-skin.points[k+1]);
    if(!d)continue;
    assert(Math.abs(p[k])<1.22*m.a && Math.abs(-p[k+2]-m.cy)<20);
    max=Math.max(max,d);count++;
  }
  assert(count>100&&max<1,'missing or exaggerated fine relief');
  return {p,max,height:centreHeight(p,m.cy)};
}
const closed=preset(0),smile=preset(1),opened=preset(3);
assert.deepEqual(empty().mouth,closed.mouth);
assert.deepEqual(worker.empty().mouth,closed.mouth);
assert(spec(closed).a<spec(smile).a && spec(closed).bend<0 && spec(smile).bend>0);
const openMesh=preview(opened),master=pos.slice();
const a=checkClosed(closed),b=checkClosed(smile);
assert.deepEqual(pos,master,'zero-thickness crease baked into master');
assert(Math.abs(a.height-.72)<.05 && Math.abs(b.height-.80)<.05);
assert.deepEqual(preview(closed),a.p);
assert.deepEqual(preview(opened),openMesh);
assert.deepEqual(preview(smile),b.p);
const thick=preset(1);thick.lip4[2]=100;
assert(checkClosed(thick).max>b.max);
assert.deepEqual(preview(smile),b.p,'stale thickness on return');
for(const mouth of [[0,0,0,0,0,12,30],[15,0,68,0,20,17,35],[34,0,46,0,66,12,30]]){
  const s=worker.clean({...worker.empty(),mouth});
  assert.deepEqual(s.mouth,mouth);
  checkClosed(s);
}
console.log('Closed relief, legacy arrays and switch order OK. Central relief in mm:',
            a.height.toFixed(3),b.height.toFixed(3));

// The two fine presets and one legacy draft use existing sliders.
// Check the seam on the dense surface as well as the curve used by the UI.
const oldDraft=worker.clean({...worker.empty(),mouth:[...legacySweet6[1],12,30],lip4:legacySweet6[2]});
assert.deepEqual(oldDraft.mouth,[...legacySweet6[1],12,30]);
assert.deepEqual(oldDraft.lip4,legacySweet6[2]);
checkClosed(oldDraft);
const expressions=closedExamples6.map(([name,mouth,lip4])=>{
  const s=empty();
  s.mouth.splice(0,5,...mouth);
  s.lip4=lip4.slice();
  const m=spec(s),up=f=>m.cy-m.line(f*m.a);
  const {p}=checkClosed(s);
  for(const f of [-.65,-.35,0,.35,.65]){
    let slope=-Infinity,offset=Infinity;
    for(let j=1;j<R;j++){
      const row=j*C;
      // Find the closest vertex of this row at the requested mouth width.
      let i=0;
      while(i<C-1 && p[3*(row+i)]<f*m.a)i++;
      if(i && Math.abs(p[3*(row+i-1)]-f*m.a)<Math.abs(p[3*(row+i)]-f*m.a))i--;
      const k=3*(row+i),prev=k-3*C;
      const depth=n=>p[n+1]-skin.points[n+1];
      const rate=(depth(k)-depth(prev))/(p[prev+2]-p[k+2]);
      if(rate>slope){
        slope=rate;
        offset=-(p[prev+2]+p[k+2])/2-m.line((p[prev]+p[k])/2);
      }
    }
    assert(slope>.25 && Math.abs(offset)<.38,name+' crease detached from centreline');
  }
  const open=structuredClone(s);
  open.mouth[1]=32;
  preview(open);
  assert.deepEqual(preview(s),p,name+' changed after reopening');
  return up;
});
const [cat,pout,sweet]=expressions;
assert(cat(0)-cat(.4)>1 && cat(.8)>cat(0),'missing central cat arch');
assert(sweet(0)===0 && sweet(.8)>2.8 && sweet(1)>4.3,'sweet corners too flat');
assert(pout(.45)>pout(0)+.4 && pout(1)>-1.5 && pout(1)<-.8,'pursed arc lost');
console.log('Fine presets and legacy draft: five seam sections each, expressive arcs and reopening OK');

// Compare the mean forward position in a fixed central strip and at
// each corner. Use the final surface, including both coarse and fine fields.
function projection(p,m){
  const sum=[0,0,0],count=[0,0,0];
  for(let k=0;k<p.length;k+=3){
    if(Math.abs(-p[k+2]-m.cy)>3.5)continue;
    const x=p[k]/m.a,f=Math.abs(x);
    const zone=f<.10?0:f>=.95&&f<1.06?(x<0?1:2):-1;
    if(zone<0)continue;
    sum[zone]-=p[k+1];
    count[zone]++;
  }
  assert(count.every(n=>n>0));
  return sum.map((v,i)=>v/count[i]);
}
const variants=[...mouthPresets.slice(0,2).map(([name,...m])=>[name,m,[0,0,0]]),
                ...closedExamples6];
for(const [name,mouth,lip] of variants){
  const s=empty();
  s.mouth.splice(0,5,...mouth);
  s.lip4=lip.slice();
  const arc=()=>{const m=spec(s);return [0,.25,.55,.75,1].map(f=>m.line(f*m.a))};
  const expected=arc();
  const sample=h=>{
    s.lip4[2]=h;
    assert.deepEqual(arc(),expected,name+' thickness changed the expression');
    return projection(preview(s),spec(s));
  };
  const zero=sample(0);
  let previous=-Infinity,minus;
  for(const h of [-100,-75,-50,-25,-1,0,1,25,50,75,100]){
    const [centre,left,right]=sample(h).map((v,i)=>v-zero[i]);
    assert(centre>previous,name+' centre reversed direction');
    assert(Math.max(Math.abs(left),Math.abs(right))<.07,name+' corner moved too far');
    if(Math.abs(h)===100)assert(Math.abs(centre)>.75,name+' insufficient thickness range');
    if(h===1)assert(Math.abs(centre+minus)<.0005,name+' unequal steps around zero');
    if(h===-1)minus=centre;
    previous=centre;
  }
  assert.deepEqual(sample(0),zero,name+' stale volume on reset');
}
console.log('Four closed presets and one legacy draft at 11 thickness values: stable arc, centre and both corners OK');
