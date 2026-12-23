// Exercise the built range handlers, refresh, history and frame queue. Replace
// the browser's row elements, storage, clock and WebGL draw with test doubles.
import assert from 'node:assert/strict';
import {block, read, span} from '../ashe3018-model.mjs';
const app=block(read('../Mogusha.html'),'studio-app');
const section=(a,b)=>span(app,a,b);

function element(){
  return {
    dataset:{}, children:[], style:{setProperty(){}}, classList:{toggle(){}},
    setAttribute(key,v){this[key]=v;},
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
const setup=new Function('element','group','lip','bank','index','family',[
  section('const eyeSet76=', 'const extent='),
  section('const p7Neutral=', '\n'),
  `const controls={}, $=id=>controls[id]??=element(), document={createElement:element};
   const D={names:['a','b','c','d']}, presets=eyeDefaults6.map((_,i)=>({name:'test '+i})), eyeMode=0, filled=false;
   let state={index:index??0,show:true,styles:eyeDefaults6.map(v=>({v:v.slice()})),face:[0,0,0,0],oral:4,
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
  `if(family)state=reference76(family);lipBank4=lip;
   if(family&&group===2){
    faceBank4=bank;
    $('face4').children=Array.from({length:4},element);
   }
   if(group<3)tab(group);
   else {if(group===4)bank53=bank; rows53();refresh()}
   frames.shift()();
   stats.sync=stats.shape=stats.draw=0;
   return {stats,frames,$,tab,get:()=>state,history:()=>historyList,sliderPosition6,sliderValue6,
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
  const ui=setup(element,group,lip,bank), el=ui.input(0),initial=getValue(ui.get());
  const expected=p=>group===0?Math.round(initial+p*(p<0?100+initial:100-initial)/100):p;
  for(let i=1;i<=120;i++){
    move(el,i-61);
    assert.equal(getValue(ui.get()),expected(i-61),'missed input');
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
  ui.$('undo').onclick(); frame(ui); assert.equal(getValue(ui.get()),initial);
  ui.$('redo').onclick(); frame(ui); assert.equal(getValue(ui.get()),expected(75));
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
// All six approved presets show a centered zero for all five controls.
const defaults=[[16,15,-43,0,0],[32,19,0,0,0],[17,-17,-14,0,0],[0,0,0,0,0],[0,0,0,0,0],[0,0,0,-21,0]];
let roundTrips=0;
for(let i=0;i<6;i++){
 const ui=setup(element,0,0,0,i);const values=()=>ui.get().styles[i].v;
 for(let j=0;j<5;j++){
  const base=defaults[i][j],r=ui.$('rows').children[j],el=ui.input(j);
  const [minus,plus,zero]=r.querySelectorAll('button');
  assert.equal(values()[j],base);
  assert.equal(+el.value,0);assert.equal(r.lastChild.textContent,'0');assert.equal(el['aria-valuetext'],'0');
  for(let v=-100;v<=100;v++){
   const pos=ui.sliderPosition6(v,base);
   assert(pos>=-100&&pos<=100);
   assert.equal(ui.sliderValue6(pos,base),v,'lost absolute adjustment');roundTrips++;
  }
  minus.onclick();frame(ui);assert.equal(values()[j],base-1);assert.equal(r.lastChild.textContent,'-1');
  plus.onclick();frame(ui);assert.equal(values()[j],base);assert.equal(r.lastChild.textContent,'0');
  move(el,100);el.onchange();frame(ui);assert.equal(values()[j],100);
  assert.equal(r.lastChild.textContent,'+'+(100-base));
  move(el,-100);el.onchange();frame(ui);assert.equal(values()[j],-100);
  assert.equal(r.lastChild.textContent,String(-100-base));
  zero.onclick();frame(ui);assert.equal(values()[j],base);assert.equal(r.lastChild.textContent,'0');assert.equal(+el.value,0);
 }
 // Restored numeric drafts are displayed relative to the new baseline
 // rather than overwritten or merely relabeled as the new default.
 values()[0]=0;ui.tab(0);frame(ui);assert.equal(values()[0],0);
 assert.equal(ui.$('rows').children[0].lastChild.textContent,String(-defaults[i][0]));
}
console.log('Eye baseline: 30 controls centered at zero, both limits, +/- and zero buttons, '+roundTrips+' exact round trips OK');
console.log('Slider frames, commit, cancellation, undo, redo and mouth snapping OK');

// Preset-specific zeros for all shape banks. Verify an actual input event
// at either end and reset with the button, including the active eye style.
for(const family of [1,2,3])for(const bank of [-1,0,1,2]){
 const ui=setup(element,bank<0?0:2,0,bank,0,family);
 if(bank>=0)assert.equal(ui.$('face4').children[1].hidden,true);
 if(bank===1){
  assert.match(ui.$('measure').textContent,/扣座固定/);
  assert(ui.$('guard76').hidden);
  continue;
 }
 const values=()=>bank<0?ui.get().styles[ui.get().index].v:ui.get()[['face','contour','nose4'][bank]];
 const start=values().slice();
 for(const [j,base] of start.entries()){
  const row=ui.$('rows').children[j],el=ui.input(j);
  assert.equal(+el.value,0);
  for(const limit of [-100,100]){
   move(el,limit);el.onchange();frame(ui);
   assert.equal(values()[j],limit);
   row.querySelectorAll('button')[2].onclick();frame(ui);
   assert.equal(values()[j],base);
   assert.equal(+el.value,0);
  }
 }
}
console.log('All three families use their own neutral values, full ranges and reset buttons.');
