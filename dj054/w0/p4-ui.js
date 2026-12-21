let faceBank4=0,lipBank4=0;
const faceGroups4=[['face',D.names,'脸型'],['contour',['太阳穴','苹果肌','下颌宽度','侧脸弧度'],'轮廓'],['nose4',['鼻梁高度','鼻尖大小','鼻尖翘度'],'鼻子']];
const lipExamples4=[
 ['猫嘴',[-6,0,30,0,0],[88,28,12]],['甜笑',[21,0,65,0,4],[0,44,18]],['嘟嘴',[-23,0,-25,10,0],[-40,-31,70]]
];
const groupFace4=()=>state[faceGroups4[faceBank4][0]];
function p4Bank(label,buttons,id,run){
 const el=$(id);el.setAttribute('role','group');el.setAttribute('aria-label',label);
 buttons.forEach((title,j)=>{const b=document.createElement('button');b.type='button';b.textContent=title;b.onclick=()=>run(j);el.append(b)})
}
function syncForm4(){
 $('face4').hidden=group!==2;$('mouth4').hidden=group!==3;
 $('lipPicks4').hidden=group!==3||lipBank4===0;$('mouthPicks').hidden=group!==3||lipBank4!==0;
 if(group===2)selectRow('face4',faceBank4);
 if(group===3){selectRow('mouth4',lipBank4);
  selectRow('lipPicks4',lipExamples4.findIndex(([,m,l])=>m.every((x,i)=>x===state.mouth[i])&&l.every((x,i)=>x===state.lip4[i])))}
}
function lipRows4(){
 const root=$('rows');root.replaceChildren();
 for(const [j,label] of ['猫嘴弧度','嘴角走势','嘴唇厚度'].entries()){
  const r=document.createElement('div');r.className='row';r.dataset.lip=j;
  r.innerHTML=`<label for="m4-${j}">${label}</label><button type="button" class="step" aria-label="减小${label}">−</button><input type="range" id="m4-${j}" min="-100" max="100"><button type="button" class="step" aria-label="增大${label}">＋</button><button type="button" aria-label="还原${label}" title="还原">0</button>`;
  const [,minus,input,plus,zero]=r.children;
  const edit=(x,save=true)=>{state.lip4[j]=clamp(x,-100,100);if(save)commit();else queueSlider6()};
  input.oninput=()=>edit(+input.value,false);input.onchange=input.onpointercancel=commit;
  minus.onclick=()=>edit(state.lip4[j]-1);plus.onclick=()=>edit(state.lip4[j]+1);zero.onclick=()=>edit(0);root.append(r);
 }
}
function syncLip4(){
 for(const row of $('rows').children){const j=+row.dataset.lip,v=state.lip4[j],slider=row.children[2];slider.value=v;
 slider.style.setProperty('--l',Math.min(50,50+v/2)+'%');slider.style.setProperty('--r',Math.max(50,50+v/2)+'%');row.lastChild.textContent=(v>0?'+':'')+v}
}
function wireForm4(){
 p4Bank('捏脸分组',['基础脸型','轮廓','鼻子'],'face4',j=>{faceBank4=j;tab(2)});
 p4Bank('嘴型分组',['基础嘴型','唇形精调'],'mouth4',j=>{lipBank4=j;setTab(3)});
 p4Bank('表情预设',lipExamples4.map(r=>r[0]),'lipPicks4',i=>{
  const [,m,l]=lipExamples4[i];state.mouth.splice(0,5,...m);state.lip4=l.slice();commit()
 });
 lipExamples4.forEach(([label,m,l],i)=>{
  const b=$('lipPicks4').children[i],s=spec({...empty(),mouth:[...m,12,30],lip4:l});
  const p=Array.from({length:81},(_,k)=>{const x=s.a*(k/40-1);return [x,s.line(x)]});
  b.innerHTML=`<svg viewBox="-24 107 48 20" aria-hidden="true"><path d="${pathData(p).slice(0,-1)}" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round"/></svg>${label}`
 });
 // Hold to repeat. Use the input/change path so one gesture commits once.
 const panel=$('panel');let hold=null,suppress=null;
 function stop(e){const h=hold;if(!h||e?.pointerId!=null&&h.id!==e.pointerId)return;
  clearTimeout(h.timer);hold=null;
  if(h.moved){suppress=h.button;h.input.dispatchEvent(new Event('change',{bubbles:true}));setTimeout(()=>{if(suppress===h.button)suppress=null},480)}
 }
 panel.addEventListener('pointerdown',e=>{
  suppress=null;const b=e.target.closest('button.step');if(!b||b.disabled||e.button!==0||hold||!b.closest('#rows'))return;
  const input=b.parentElement.querySelector('input[type=range]');if(!input||input.disabled)return;
  const dir=b.nextElementSibling===input?-1:1;if(input.id==='m1')return;
  const h=hold={button:b,input,id:e.pointerId,moved:false};try{b.setPointerCapture(e.pointerId)}catch{}
  function tick(){if(hold!==h||!b.isConnected||b.disabled)return;
   const v=clamp(+input.value+dir,+input.min,+input.max);if(+input.value!==v){h.moved=true;input.value=v;input.dispatchEvent(new Event('input',{bubbles:true}))}
   h.timer=setTimeout(tick,77)
  }h.timer=setTimeout(tick,410);
 });
 for(const type of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(type,stop,true);
 window.addEventListener('blur',()=>stop());document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 panel.addEventListener('click',e=>{if(suppress&&e.target.closest('button')===suppress){suppress=null;e.preventDefault();e.stopImmediatePropagation()}},true);
}
