// Exercise the built range handlers, refresh, history and frame queue. Replace
// the browser's row elements, storage, clock and WebGL draw with test doubles.
import assert from 'node:assert/strict';
import {block, read, span} from '../ashe3018-model.mjs';
const app=block(read('../Mogusha.html'),'studio-app');
const section=(a,b)=>span(app,a,b);

function element(){
  return {
    dataset:{}, children:[], style:{setProperty(){}}, classList:{toggle(){}},
    append(row){ this.children.push(row); },
    replaceChildren(){ this.children=[]; },
    set innerHTML(html){
      this.children=Array.from({length:5},element);
      this.firstChild=this.children[0]; this.lastChild=this.children[4];
      const input=this.children[2];
      for(const key of ['min','max']) input[key]=html.match(new RegExp(key+'="([^"]+)"'))[1];
    },
    querySelector(){ return this.children[2]; },
    querySelectorAll(q){ return q==='button'?[this.children[1],this.children[3],this.children[4]]:this.children; }
  };
}
const setup=new Function('element','group','lip','bank',[
  `const controls={}, $=id=>controls[id]??=element(), document={createElement:element};
   const D={names:['a','b','c','d']}, presets=[{name:'test'}], eyeMode=0, filled=false;
   let state={index:0,show:true,styles:[{v:[0,0,0,0,0]}],face:[0,0,0,0],oral:4,
     lip4:[0,0,0],mouth:[0,32,0,0,0,12,30],dent:[0,0,0,0,0,0],toothGauge:0};
   const J=JSON.stringify, paperSnapshot=()=>state, restorePaper=()=>{}, autosave='mock';
   const frames=[], requestAnimationFrame=cb=>frames.push(cb);
   const stats={sync:0,shape:0,draw:0,saves:0}, localStorage={setItem(){stats.saves++}};
   const syncPaper=()=>stats.sync++, shape=()=>{stats.shape++;return {box:{w:42,h:24}}};
   const clamp=(x,a,b)=>Math.max(a,Math.min(x,b)), selectRow=()=>{};
   let pending=false,sampleView=0;
   function draw(){pending=false;stats.draw++;stats.rendered=J(state)}`,
  section('function request()', 'function resizePreview()'),
  section('let historyList=[J(paperSnapshot())', 'function wireForm4()'),
  section('const current=()=>state.styles', "[...$('eyeModes').children]"),
  section('const mFields=', 'function setSample('),
  section('function mRefresh()', 'function wireMouth()'),
  section('let bank53=0;', 'function change53('),
  section('const mouthPresets=', 'function lipRing('),
  section('const form4Ease=', '\n'),
  section('function flow4(', 'function widen104('),
  section('const smooth53=', 'function archMesh('),
  `lipBank4=lip;
   if(group<3)tab(group);
   else {if(group===4)bank53=bank; rows53();refresh()}
   frames.shift()();
   stats.sync=stats.shape=stats.draw=0;
   return {stats,frames,$,tab,get:()=>state,history:()=>historyList,
     input:i=>$('rows').children[i].children[2]};`
].join('\n;\n'));

function frame(ui){
  assert.equal(ui.frames.length,1);
  ui.frames.shift()();
  assert.equal(ui.frames.length,0,'a refresh queued an extra frame');
  assert.equal(ui.stats.rendered,JSON.stringify(ui.get()),'stale preview');
}
function move(el,v){el.value=v;el.oninput()}
for (const [group,lip,getValue,bank=0] of [
  [3,0,s=>s.mouth[0]], [3,1,s=>s.lip4[0]], [2,0,s=>s.face[0]],
  [0,0,s=>s.styles[0].v[0]], [4,0,s=>s.dent[4],1], [4,0,s=>s.dent[0]]
]){
  const ui=setup(element,group,lip,bank), el=ui.input(0);
  for(let i=1;i<=120;i++){
    move(el,i-61);
    assert.equal(getValue(ui.get()),i-61,'missed input');
    if(i%6===0)frame(ui);
  }
  const {sync,draw,shape,saves}=ui.stats;
  console.log({group,lip,bank,sync,draw,shape,saves});
  assert.equal(sync,20); assert.equal(draw,20); assert.equal(saves,0);
  assert.equal(shape,group<2?20:0,'unexpected eye measurement count');
  move(el,75);
  el.onchange(); // Commit before the scheduled draw.
  assert.equal(ui.stats.saves,1);
  assert.equal(ui.history().length,2);
  frame(ui);
  assert.equal(ui.stats.sync,21,'duplicate refresh on release');
  ui.$('undo').onclick(); frame(ui); assert.equal(getValue(ui.get()),0);
  ui.$('redo').onclick(); frame(ui); assert.equal(getValue(ui.get()),75);
}
const ui=setup(element,3,0), open=ui.input(1);
move(open,8); assert.equal(+open.value,0);
move(open,9); assert.equal(+open.value,18);
open.onpointercancel(); open.onchange();
ui.$('undo').onclick(); frame(ui);
assert.equal(+open.value,32,'queued input overwrote undo');
assert.equal(ui.history().length,2);
// A fast tab switch must supersede a queued range refresh.
move(open,52);
ui.tab(2);
frame(ui);
assert.equal(+ui.input(0).value,0);
assert.equal(ui.get().mouth[1],52);
console.log('Slider frames, commit, cancellation, undo, redo and mouth snapping OK');
