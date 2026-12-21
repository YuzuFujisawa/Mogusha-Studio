// Exercise the actual built preset buttons with minimal DOM doubles.
import assert from 'node:assert/strict';
import {block, read, span} from '../ashe3018-model.mjs';
import {editor, legacySweet6} from './mouth-fixture6.mjs';

const page=read('../Mogusha.html'),app=block(page,'studio-app');
assert(!page.includes('甜笑'),'removed label still present in the website');
const element=()=>({
  children:[],hidden:false,on:false,textContent:'',innerHTML:'',
  setAttribute(){},addEventListener(){},
  append(child){this.children.push(child)},
  classList:{toggle(name,value){this.owner.on=value},owner:null}
});
function node(){
  const e=element();
  e.classList.owner=e;
  return e;
}
const setup=new Function('empty','spec','legacy','node',[
  `const state=empty(),nodes={},$=id=>nodes[id]??=node();
   state.mouth.splice(0,5,...legacy[1]);state.lip4=legacy[2].slice();
   let group=3,commits=0;
   const D={names:[]},document={createElement:node,addEventListener(){}},window={addEventListener(){}};
   const tab=j=>setTab(j),setTab=j=>{group=j;syncForm4()},commit=()=>{commits++;syncForm4()};`,
  app.match(/^function pathData\(pts\).*$/m)[0],
  app.match(/^function selectRow\(id,i\).*$/m)[0],
  span(app,'let faceBank4=0','const current=()=>state.styles'),
  `wireForm4();$('mouth4').children[1].onclick();
   return {state,$,commits:()=>commits,lipExamples4};`
].join('\n;\n'));
const ui=setup(editor.empty,editor.spec,legacySweet6,node);
const bank=ui.$('lipPicks4');
assert(!bank.hidden&&ui.$('mouthPicks').hidden);
assert.deepEqual(bank.children.map(b=>b.textContent),['猫嘴','嘟嘴']);
assert.deepEqual(ui.state.mouth.slice(0,5),legacySweet6[1]);
assert.deepEqual(ui.state.lip4,legacySweet6[2]);
assert(bank.children.every(b=>!b.on),'legacy draft selected a different preset');
for(let i=0;i<bank.children.length;i++){
  const [,m,l]=ui.lipExamples4[i],b=bank.children[i];
  assert(b.innerHTML.includes('<svg'));
  b.onclick();
  assert.deepEqual(ui.state.mouth.slice(0,5),m);
  assert.deepEqual(ui.state.lip4,l);
  assert.deepEqual(bank.children.map(e=>e.on),bank.children.map((_,j)=>i===j));
}
assert.equal(ui.commits(),2);
ui.$('mouth4').children[0].onclick();
assert(bank.hidden&&!ui.$('mouthPicks').hidden);
console.log('Two fine preset buttons, both click handlers, active states and legacy draft preserved');
