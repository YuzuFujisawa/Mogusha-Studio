// Static model checks, not print preflight. Does not create STL or run any boolean.
'use strict';
const {patchModel}=require('./rear.cjs'),{fixture,motion,hash,source}=require('./probe.js');
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm'),crypto=require('node:crypto');
const [file='/tmp/w0/source/V11.1-Ashe-3018.html',...names]=process.argv.slice(2),html=fs.readFileSync(file,'utf8');
const get=id=>html.split(`<script id="${id}" type="text/plain">`)[1].split('</script>')[0],model=patchModel(get('print105-model'));
new vm.Script(source(id=>id==='print105-model'?model:get(id)));
assert.equal(hash(new TextEncoder().encode('abc')),crypto.createHash('sha256').update('abc').digest('hex'));
function scan(){
 const start=Date.now(),rows={};
 const mask=new Float64Array(base);for(let i=0;i<mask.length;i+=3)mask[i]+=1e8;mask3018(mask);
 const used=new Uint8Array(nv);
 for(let i=0;i<nv;i++)used[i]=+(mask[i*3]!==base[i*3]);
 // Exact support of the original face-normal sum and three smoothing passes.
 const active=used.slice();
 for(let i=0;i<body.length;i+=3){const a=body[i],b=body[i+1],c=body[i+2];if(used[a]||used[b]||used[c])active[a]=active[b]=active[c]=1}
 for(let n=0;n<3;n++){
  const prev=active.slice();
  for(let i=0;i<q.length;i+=4)for(let j=0;j<4;j++)if(prev[q[i+(j+1)%4]])active[q[i+j]]=1;
 }
 const zones={};
 function hit(k,i){const a=zones[k]??=[0,0,0];a[0]++;a[1]+=used[i];a[2]+=active[i]}
 for(let i=0;i<nv;i++){
  const y=base[3*i+1],z=base[3*i+2],T=.7350334447826237*y+.678030851105604*z-18.697667640262637,U=.7350334447826237*z-.678030851105604*y;
  if(T>=-3||y>=42)hit('split',i);
  if(T>=-34.16&&T<=23.07&&Math.abs(U)<=20.87)hit('mount',i);
  if(T>=-8.64&&T<=8.64)hit('magnetBand',i);
  if(y>=-3.3&&z>=-103.2&&z<=-36.3)hit('earRoot',i);
 }
 for(const id of names.length?names:['100','101','106','104','105','103','108','wide','narrow','cheek','long','short','chin','min','custom','mix']){
  const {state}=fixture(id);const m=motion(state);
  if(m.ear||m.seam||m.seat)throw Error(id+' interface moved');
  rows[id]={face:state.face,eye:state.index+1,...m};
 }
 return {nv,ne,zones,rows,seconds:(Date.now()-start)/1000};
}
// Native deflate on the CLI avoids the emulated JS inflater. Same integer and Float32 data.
const script=[get('studio-model-data'),model.replace(/^const dec=.*$/m,'const dec=(k,t)=>decode(D[k],t);'),String(fixture),String(motion),String(scan),'return scan()'].join('\n;\n');
const decode=(text,T)=>{const b=require('node:zlib').inflateSync(Buffer.from(text,'base64'));return new T(b.buffer,b.byteOffset,b.length/T.BYTES_PER_ELEMENT)};
const result=new Function('names','decode',script)(names,decode);
console.log(JSON.stringify(result));
