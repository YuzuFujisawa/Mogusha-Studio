// Reuse the preview's exact surface sampler on the files after binary STL serialization.
import {readFileSync as read,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const [src,gen,out]=process.argv.slice(2);
const html=read('V11.1-Preview.html','utf8');
const code=html.match(/<script id="printQA-worker-source" type="text\/plain">([\s\S]*?)<\/script>/)[1];
globalThis.self=globalThis;
new Function(code)();
const results={};
for(const key of ['0','100','114','118']){
  const dir=join(key==='118'?gen:src,key);
  const meta=JSON.parse(read(join(dir,'Ashe-interface.json'),'utf8'));
  const wall={target:3,samples:8000,selfCheck:true,part:'back',loops:{vents:meta.portCenters,neck:meta.neckProfile},
    fit:{width:null,length:null,dy:0,lining:null,compare105:true}};
  const runs=results[key]={};
  for(const mode of ['original','1.2','2.0']){
    const file=mode==='original'?join(dir,'back.stl'):join(out,key,`rear-${mode}.stl`);
    const buf=read(file);
    const s=STLAudit.inspect(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.length),{wall}).summary;
    const {requested,accepted,rejected,belowTarget,minimumSample,thinSamples,comparisonTolerance}=s.wall;
    assert.equal(thinSamples.length,belowTarget);
    const regions={};for(const t of thinSamples)regions[t.region]=(regions[t.region]||0)+1;
    runs[mode]={sha256:createHash('sha256').update(buf).digest('hex'),requested,accepted,rejected,belowTarget,
      minimumSample,comparisonTolerance,paired:thinSamples.filter(x=>x.paired).length,regions,shortest:thinSamples[0],
      self:s.selfIntersection,edges:s.edges,faces:s.faces};
    if(mode==='original'&&key!=='118'){
      const old=JSON.parse(read(join(dir,'preflight.json'),'utf8')).results.parts.back.result.wall;
      for(const k of ['accepted','belowTarget','minimumSample'])assert.equal(s.wall[k],old[k]);
    }
    console.log(key,mode,accepted,belowTarget,minimumSample,regions,runs[mode].paired,s.selfIntersection.potentialPairs);
  }
}
writeFileSync(new URL('rim_web.json',import.meta.url),JSON.stringify(results,null,1)+'\n');
