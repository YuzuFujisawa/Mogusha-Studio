// Only used in offline probes. No exports, downloads, fetch or bypasses.
(() => {
 'use strict';
 function fixture(id){
  const s=empty(),opt={smooth:true,nose:true,chin:true,detail:true,bevel:false,reduce:false,ashe:true,a2:true,deep111:true,insertBack:false,side104:0,rimLab:true,rearW0:true};
  const flat=[34,96,46,0,66,16,30],shape=[16,32,-46,-92];
  switch(id){
   case '100':break;
   case 'cat5':s.mouth=[39,0,98,0,0,12,30];s.lip4=[57,-44,0];break;
   case 'slight5':s.mouth=[-13,27,13,0,-8,12,30];break;
   case 'grin5':s.mouth=[35,66,78,0,-20,12,30];s.oral=4;break;
   case 'laugh5':s.mouth=[34,96,46,0,66,12,30];s.oral=4;break;
   case 'kitten':s.mouth=[-6,0,30,0,0,12,30];s.lip4=[88,28,12];break;
   case 'kitopen':s.mouth=[-6,32,30,0,0,12,30];s.lip4=[88,28,12];s.oral=1;break;
   case 'joy4':s.mouth=[21,0,65,0,4,12,30];s.lip4=[0,44,18];break;
   case 'flat4':s.mouth=flat;s.lip4=[72,50,80];s.oral=4;s.index=4;s.nose4=[20,34,50];break;
   case 'fang4':s.mouth=flat;s.lip4=[-70,-45,-56];s.oral=3;s.contour=[8,83,-20,20];break;
   case 'warm4':s.contour=[35,83,52,40];s.nose4=[-40,-32,57];s.lip4=[88,28,12];s.mouth=[-6,0,30,0,0,12,30];s.index=3;break;
   case 'cool4':s.contour=[-55,-52,-65,-35];s.nose4=[62,42,-28];s.lip4=[0,44,18];s.mouth=[21,0,65,0,4,12,30];s.index=3;break;
   case 'thin4':s.face=[-100,-51,0,0];s.index=3;s.mouth=[-13,27,13,0,-8,12,30];s.contour=[-35,56,-29,18];s.nose4=[-15,8,20];s.lip4=[30,-50,42];break;
   case 'allPlus4':s.contour.fill(100);s.nose4.fill(100);s.lip4.fill(100);break;
   case 'allMinus4':s.contour.fill(-100);s.nose4.fill(-100);s.lip4.fill(-100);break;
   case 'plus4':s.face.fill(100);s.contour.fill(100);s.nose4.fill(100);s.lip4.fill(100);break;
   case 'minus4':s.face.fill(-100);s.contour.fill(-100);s.nose4.fill(-100);s.lip4.fill(-100);s.index=5;break;
   case 'open4':s.contour.fill(-100);s.nose4=[100,-100,100];s.mouth=[-13,27,13,0,-8,12,30];s.lip4=[100,100,100];break;
   case 'opposed4':s.face=[100,-100,0,100];s.contour=[-100,100,-100,100];s.nose4=[-100,100,-100];s.lip4=[100,-100,-100];break;
   case 'high4':s.nose4=[100,100,-100];break;
   case 'low4':s.nose4=[-100,-100,100];break;
   case 'tip4':s.nose4=[0,100,0];break;
   case 'small4':s.nose4=[0,-100,0];break;
   case 'tilt4':s.nose4=[0,0,100];break;
   case 'bridge4':s.nose4=[100,0,0];break;
   case 'pout4':s.mouth=[-23,0,-25,10,0,12,30];s.lip4=[-40,-31,70];break;
   case 'cross4':s.mouth=[-61,64,41,0,62,15,30];s.lip4=[-60,33,60];s.nose4=[28,-20,55];s.oral=2;break;
   case 'p50':s.port[0]=50;break;
   case 'p80':s.port[0]=80;break;
   case 'p80slim':s.port[0]=80;s.face.fill(-100);s.index=5;break;
   case 'cheek51':s.face=[-100,-51,0,0];s.index=3;s.mouth=[-13,27,13,0,-8,12,30];break;
   case 'cheek51closed':s.face=[-100,-51,0,0];s.index=3;break;
   case '101':s.face.fill(100);break;
   case '106':s.face.fill(-100);s.index=5;break;
   case '103':s.index=3;s.mouth=flat;s.oral=2;break;
   case '104':s.index=4;s.face=shape;s.mouth=flat;s.oral=4;break;
   case '105':s.index=1;s.mouth=[-13,27,13,0,-8,12,30];break;
   case '108':s.index=2;s.mouth=flat;s.oral=3;s.styles[2].p[1]=[1,-1];opt.insertBack=true;break;
   case 'wide':s.face[0]=100;break;
   case 'narrow':s.face[0]=-100;break;
   case 'cheek':s.face[1]=100;break;
   case 'long':s.face[2]=100;break;
   case 'short':s.face[2]=-100;break;
   case 'chin':s.face[3]=100;break;
   case 'min':s.face.fill(-100);break;
   case 'slim':s.face[1]=-100;break;
   case 'point':s.face[3]=-100;break;
   case 'tongue':s.index=2;s.oral=1;s.mouth=[24,62,20,0,33,16,30];s.dent=[0,0,0,0,52,-20];break;
   case 'opposite':s.index=3;s.face=[100,-100,100,-100];break;
   case 'reverse':s.index=5;s.face=[-100,100,-100,100];break;
   case 'custom':s.face=shape;break;
   case 'mix':s.index=1;s.face=[-48,84,-24,78];s.port=[62,22,26,6.5,9];s.mouth=[-13,27,13,0,-8,12,30];s.styles[1].v=[12,-6,5,7,-9];break;
   default:throw Error('Unknown W0 case '+id);
  }
  return {state:clean(s),opt};
 }
 function motion(state){
  const raw=base.slice(),trial=base.slice();sculpt104(raw,state);sculpt104(trial,{...state,locked3018:true});
  const m={front:0,central:0,ear:0,seam:0,seat:0,side:0,frontCount:0,changed:0,rawMax:0,liveMax:0};
  for(let j=0;j<3*n;j+=3){
   const x=raw[j],y=raw[j+1],z=raw[j+2],d=Math.hypot(x-trial[j],y-trial[j+1],z-trial[j+2]);
   if(j>=3*nv){m.ear=Math.max(m.ear,Math.hypot(trial[j]-base[j],trial[j+1]-base[j+1],trial[j+2]-base[j+2]));continue}
   const C=.7350334447826237,S=.678030851105604,t=C*base[j+1]+S*base[j+2]-18.697667640262637,u=C*base[j+2]-S*base[j+1];
   const v=Math.hypot(trial[j]-base[j],trial[j+1]-base[j+1],trial[j+2]-base[j+2]);
   if(t>=-10)m.seam=Math.max(m.seam,v);
   if(t>=-34.16&&t<=23.07&&Math.abs(u)<=20.87)m.seat=Math.max(m.seat,v);
   if(Math.abs(x)<90&&y< -55&&z> -143&&z<10){m.front=Math.max(m.front,d);m.frontCount++}
   if(y< -70&&z<0)m.central=Math.max(m.central,d);
   if(d>0)m.changed++;
   m.side=Math.max(m.side,d);m.rawMax=Math.max(m.rawMax,Math.hypot(x-base[j],y-base[j+1],z-base[j+2]));m.liveMax=Math.max(m.liveMax,v);
  }
  return m;
 }
 function hash(bytes){
  // SHA-256 fallback when the page has an opaque origin.
  const B=new Uint8Array((bytes.length+72)&~63),dv=new DataView(B.buffer);B.set(bytes);B[bytes.length]=128;dv.setUint32(B.length-4,bytes.length*8);
  const H=[],K=[],w=new Int32Array(64),r=(x,n)=>x>>>n|x<<(32-n);
  for(let i=2;K.length<64;i++){let j=2;while(j*j<=i&&i%j)j++;if(j*j<=i)continue;
   if(H.length<8)H.push(Math.sqrt(i)*4294967296|0);K.push(Math.cbrt(i)*4294967296|0)}
  for(let k=0;k<B.length;k+=64){let [a,b,c,d,e,f,g,h]=H;
   for(let i=0;i<64;i++){
    const x=w[i-15],y=w[i-2];w[i]=i<16?dv.getInt32(k+i*4):w[i-16]+(r(x,7)^r(x,18)^x>>>3)+w[i-7]+(r(y,17)^r(y,19)^y>>>10);
    const p=h+(r(e,6)^r(e,11)^r(e,25))+((e&f)^(~e&g))+K[i]+w[i],q=(r(a,2)^r(a,13)^r(a,22))+((a&b)^(a&c)^(b&c));
    h=g;g=f;f=e;e=d+p|0;d=c;c=b;b=a;a=p+q|0;
   }
   const A=[a,b,c,d,e,f,g,h];for(let j=0;j<8;j++)H[j]=H[j]+A[j]|0;
  }
  return H.map(x=>(x>>>0).toString(16).padStart(8,'0')).join('');
 }
 function measure(out){
  const a=out.ashe,[,C,S,D]=a.plane,R=a.arcR,Y=a.verticalY,z0=(D-C*(Y-R+R*C))/S-R*S;
  let boreMax=0,ringMin=Infinity,ringMax=0,stockMin=Infinity,stockMax=0,cornerMax=0,cornerCount=0;
  const centers=[],dist=(p,q)=>Math.hypot(...p.map((x,i)=>x-q[i]));
  for(const h of a.holes){
   const v=out[h.part].v,r=[[],[]];
   for(let i=0;i<v.length;i+=3){
    const x=v[i]-h.center[0];if(Math.abs(x)>5)continue;
    const y=v[i+1]-h.center[1],z=v[i+2]-h.center[2],d=x*h.axis[0]+y*h.axis[1]+z*h.axis[2];
    if(d>1||d< -4)continue;
    const l=Math.sqrt(x*x+y*y+z*z-d*d);
    if(Math.abs(l-1.76)<.0001){r[+(d< -1.5)].push([v[i],v[i+1],v[i+2]]);ringMin=Math.min(ringMin,l*2);ringMax=Math.max(ringMax,l*2)}
   }
   if(!r.every(q=>q.length===48))throw Error('3018 孔环数量异常 '+r.map(q=>q.length));
   const [o,b]=r.map(q=>[0,1,2].map(j=>q.reduce((s,p)=>s+p[j],0)/48));
   boreMax=Math.max(boreMax,dist(o,h.center));stockMin=Math.min(stockMin,dist(o,b));stockMax=Math.max(stockMax,dist(o,b));centers.push(o);
  }
  for(const slot of a.slots)for(const sign of [-1,1]){
   const v=out[sign>0?'back':'front'].v;
   for(const d of [0,slot.depth])for(const u of [-1,1])for(const w of [-1,1]){
    const [x,y,z]=slot.center.map((p,i)=>p+sign*(.35+d)*a.plane[i]+u*slot.width/2*slot.along[i]+w*slot.height/2*slot.across[i]);let min=Infinity;
    for(let i=0;i<v.length;i+=3){const dx=v[i]-x;if(Math.abs(dx)>1)continue;min=Math.min(min,dx*dx+(v[i+1]-y)**2+(v[i+2]-z)**2)}
    cornerCount++;cornerMax=Math.max(cornerMax,Math.sqrt(min));
   }
  }
  const {v,f}=out.front,keys=[];
  function near(j){const y=v[3*j+1],z=v[3*j+2];return Math.abs(.24+(z<=z0?y-Y:z>=z0+R*S?C*y+S*z-D:Math.hypot(z-z0,y-Y+R)-R))<.006}
  for(let j=0;j<f.length;j+=3)if(near(f[j])&&near(f[j+1])&&near(f[j+2])){
   const t=[0,1,2].map(i=>Array.from(v.subarray(f[j+i]*3,f[j+i]*3+3)).join(','));
   keys.push(t.map((q,i)=>[q,t[(i+1)%3],t[(i+2)%3]].join('/')).sort()[0]);
  }
  const text=s=>hash(new TextEncoder().encode(s));
  const pitches=[];for(const k of [0,4])for(const [i,j] of [[0,1],[2,3],[0,2],[1,3]])pitches.push(dist(centers[k+i],centers[k+j]));
  return {boreMax,ringMin,ringMax,stockMin,stockMax,pitches,cornerMax,cornerCount,seamN:keys.length,seamHash:text(keys.sort().join('|')),centerHash:text(JSON.stringify(centers)),fixtureHash:text(JSON.stringify([a.plane,a.verticalY,a.arcR,a.mounts,a.holes,a.slots,a.portCenters,a.ventAxes,a.neckProfile.filter(p=>p[0]>=31)]))};
 }
 async function one({data:{id,wasm,paired,rim}}){
  const send=postMessage.bind(self);
  try{
   const {state,opt}=fixture(String(id)),start=Date.now();Object.assign(opt,{rearW0:!paired,rimLab:rim!==false});
   const master=base.slice();
   for(let i=0;i<4;i++)if(state.face[i]){
    const scale=state.face[i]*.00001,keys=faceKeys();
    for(let j=0;j<master.length;j++)master[j]+=keys[i*L+j]*scale;
   }
   form4Apply(master,state);
   const delta={vertices:master.length/3,contour:state.contour,nose:state.nose4,lip:state.lip4,mouth:state.mouth};delete opt.rearW0;
   self.postMessage=m=>{
    if(!m.out){send(m);return}
    const {out,result:r}=m,parts={};
    for(const [k,val] of Object.entries(r.parts)){
     const p=val.result;
     parts[k]={tri:p.triangles,vol:p.signedVolume,sha256:hash(binary(out[k])),low:p.wall.belowTarget,accepted:p.wall.accepted,self:p.selfIntersection.potentialPairs,complete:p.selfIntersection.complete,edges:p.edges.boundary+p.edges.nonManifold,zero:p.faces.zeroArea,components:p.components.count};
    }
    send({done:true,id,probe4:{measured:r.parts.front.result.wall.perioral4,nose:out.nose?.after,arch:out.archSteps,socket:out.socketWeld,slots:r.audit4.slots.length,minMargin:r.audit4.margin,bores:r.audit4.bores.length,stock:r.audit4.minWall,watched:r.audit4.sight.eyes.map(e=>[e.passed,e.rays]),sample:out.brow4},brow:out.viewport.style,browPoints:out.qaLoops.port.length,portGap:out.viewport.projectedGap,vents:out.ashe.portCenters.length,ventSteps:out.ashe.ventArcSteps,eye:state.index+1,face:state.face,ms:Date.now()-start,mode:out.ashe.rearW0?.id||'paired',parts,delta,...measure(out),blocked:r.blocked,warning:r.warning,assembly:r.assembly.pairs,fit:r.fit.worst?.distance,rods:r.hardwareFit?.stacks.map(x=>x.minimum),couponCount:out.coupons?Object.keys(fflate.unzipSync(out.coupons)).filter(n=>n.endsWith('.stl')).length:0,support:out.ashe.supportedSmile,coupons:!!out.coupons,couponError:out.couponError});
   };
   await job105({data:{s:state,master,options:opt,wasm,fit:{width:null,length:null,dy:0,lining:null}}});
  }catch(e){send({error:e.message||String(e)})}
 }
 function source(get){
  const ui=get('studio-print-ui'),i=ui.indexOf('async function job105'),j=ui.indexOf('const stop105=',i);
  if(i<0||j<=i)throw Error('找不到 job105');
  return ['studio-three','studio-compress','studio-model-data','studio-print-core','printQA-worker-source','print105-model'].map(get).concat(ui.slice(i,j),String(fixture),String(motion),String(hash),String(measure),'self.onmessage='+one).join('\n;\n');
 }
 async function run(ids=[100,101,106,104,'mix'],opts={}){
  if(run.busy)throw Error('W0 核查尚未结束');
  const doc=opts.doc||document;
  const get=id=>doc.getElementById(id).textContent,url=URL.createObjectURL(new Blob([source(get)],{type:'application/javascript'}));
  const data=run.rows=[];run.busy=true;
  try{
   for(const id of ids){
    run.phase={id,phase:'启动'};
    const row=await new Promise(resolve=>{
     const w=new Worker(url);let timer;
     const finish=r=>{clearTimeout(timer);w.terminate();resolve(r)};
     const arm=()=>{clearTimeout(timer);timer=setTimeout(()=>finish({id,error:'超时'}),90000)};
     w.onmessage=({data:m})=>{if(m.phase){arm();run.phase={id,phase:m.phase}}else finish({id,...m})};
     w.onerror=e=>finish({id,error:e.message||'worker failed'});w.onmessageerror=()=>finish({id,error:'message failed'});
     arm();w.postMessage({id,wasm:get('studio-wasm'),paired:!!opts.paired,rim:opts.rim!==false});
    });
    if(row.done){
     const base=data[0]||row;
     row.sameDefault=String(base.id)==='100'&&base.done?{back:row.parts.back.sha256===base.parts.back.sha256,fixture:row.fixtureHash===base.fixtureHash,seam:row.seamHash===base.seamHash,bores:row.centerHash===base.centerHash}:null;
    }
    data.push(row);if(opts.log)opts.log(row);
   }
   return data;
  }finally{URL.revokeObjectURL(url);run.busy=false;run.phase=null}
 }
 globalThis.testRearW0=run;
 if(typeof module==='object'&&module.exports)module.exports={fixture,motion,hash,source};
})();
