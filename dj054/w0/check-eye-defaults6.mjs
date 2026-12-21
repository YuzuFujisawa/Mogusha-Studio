// Public editor defaults, draft compatibility, and unchanged brow-window calculation.
import assert from 'node:assert/strict';
import {block,read,span} from '../ashe3018-model.mjs';
const page=read('../Mogusha.html'),app=block(page,'studio-app'),worker=block(page,'print105-model');
const expected=[[16,15,-43,0,0],[32,19,0,0,0],[17,-17,-14,0,0],[0,0,0,0,0],[0,0,0,0,0],[0,0,0,-21,0]];
const neutral=Array.from({length:6},()=>[0,0,0,0,0]);
const model=block(page,'studio-model-data');
function setup(src,editor){
 const common=[model,span(src,'const clamp=','// Coordinates: x right'),
   span(src,'const mouthDefault=','function spec(s)'),
   span(src,'function portRanges(s)','// Query the negative-Y surface'),
   span(src,'function gap2D(A,B)','// Export-only interpolation.')];
 if(editor)common.push(`
   let state=empty(),group=0,fit=null,commits=0,migratedPort=false;
   const current=()=>state.styles[state.index],commit=()=>{commits++},nodes={};
   const $=id=>nodes[id]??=( {style:{},children:[],setAttribute(k,v){this[k]=v}} );
   `,span(src,"$('reset').onclick=", "const pad=$('pad')"),
   span(src,'function syncPorts()','function setPortRange('),
   `return {empty,clean,valid,shape,portGap,reset(s,g=0){state=s;group=g;$('reset').onclick();return {state,commits}},
   note(s,legacy=false){state=s;migratedPort=legacy;syncPorts();return {text:$('portNote').textContent,color:$('portNote').style.color}}};`);
 else common.push('return {empty,clean,valid,shape,portGap};');
 return new Function(common.join('\n;\n'))();
}
const api=setup(app,true),print=setup(worker,false);
const state=api.empty(),old=print.empty();
const params=s=>s.styles.map(e=>e.v);
assert.deepEqual(params(state),expected);
assert.deepEqual(params(old),neutral);
assert.deepEqual(params(api.clean(old)),neutral);
const custom=structuredClone(old);custom.styles[2].v=[9,-12,4,-8,7];custom.styles[2].p[1]=[.5,.25];
assert.deepEqual(api.clean(custom),print.clean(custom));
assert.deepEqual(api.clean({version:'DJ01',values:Array(24).fill(0)}),print.clean({version:'DJ01',values:Array(24).fill(0)}));
assert.deepEqual(api.clean(state),print.clean(state));
const gaps=[];
for(let i=0;i<6;i++){
 const s=api.empty();s.index=i;
 assert(api.valid(s));assert.deepEqual(api.shape(s),print.shape(s));
 assert(api.shape(s).pts.flat().every(Number.isFinite));
 const gap=api.portGap(s).mm;gaps.push(gap);assert(gap>=3,`eye ${i+1}: projected gap below 3 mm`);
 assert.equal(gap,print.portGap(s).mm);
 s.styles[i].v[0]=-99;s.styles[i].p[0]=[1,1];
 const before=structuredClone(s.styles);
 const restored=api.reset(s).state;
 assert.deepEqual(restored.styles[i].v,expected[i]);
 assert(restored.styles[i].p.every(p=>p.every(v=>v===0)));
 assert.deepEqual(restored.styles.filter((_,j)=>i!==j),before.filter((_,j)=>i!==j));
 const text=api.note(restored).text;
 assert(!text.includes('艾希细眉窗'));assert(text.startsWith('薄荷色为投影，导出时开孔'));assert(text.includes('含扩口投影净距 '));
 const saved=restored.styles[i].v.slice();restored.styles[i].p[0]=[1,1];
 api.reset(restored,1);assert.deepEqual(restored.styles[i].v,saved);
 assert(restored.styles[i].p.every(p=>p.every(v=>v===0)));
}
assert.deepEqual(params(api.empty()),expected);
const hidden=api.empty();hidden.show=false;
assert(api.note(hidden,true).text.startsWith('已迁移旧视窗 · 请先显示眼型'));
assert.equal(api.note(hidden).color,'#ffad86');
console.log('Six eye defaults/reset, DJ01/DJ05 draft preservation, print/editor shape equality, and brow-window note OK');
console.log('Default projected gaps (mm):',gaps.map(x=>x.toFixed(2)).join(', '));
