import {readFileSync} from 'node:fs';
import {supportTrial} from '../handoff/v11.1/audit/shared.mjs';
export const read=name=>readFileSync(new URL(name,import.meta.url),'utf8').replaceAll('\r\n','\n');
export const hw=JSON.parse(read('ashe3018-spec.json'));
export function change(text,a,b,n=1){
 if(text.split(a).length!==n+1)throw Error('Unexpected source: '+a.slice(0,80));
 return text.replaceAll(a,()=>b);
}
export function span(text,start,end){
 const i=text.indexOf(start),j=text.indexOf(end,i+start.length);
 if(i<0||j<0)throw Error('Missing block: '+start);
 return text.slice(i,j);
}
export const block=(s,id)=>s.match(new RegExp(`<script id="${id}" type="text/plain">([\\s\\S]*?)</script>`))[1];
export function slotSize(m){
 const a=hw.extraBeyondMax;
 return m.listed.map((n,i)=>+(n+m.plusMinus+(i===2?a.depthTotal:2*a.perEdge)).toFixed(3));
}
export function geometry(){
 let s=read('../V11.1-Preview.html');
 const both=(a,b)=>s=change(s,a,b,2);
 both('s.side104=a.side104;', 's.side104=0;');
 both("meta.type='Ashe A2';",`meta.type='Ashe A2 · 3018';meta.hardware=${JSON.stringify(hw)};meta.diameter=meta.hardware.screw.shellBore;`);
 const hole=span(s,' meta.mounts.push({side,r,mode:', 'function lands111(shell)');
 both(hole,hole.slice(0,hole.indexOf(' for(let k='))+' latch3018(side,r);\n}\n'+read('ashe3018-hardware.js'));
 const [top,sides]=hw.magnets.map(slotSize);
 both('pocket(0,1,57.3,9.2,4.6);',`pocket(0,1,${top});`);
 both('Math.sin(a),30.4,10.4,a2?3.2:3.4);',`Math.sin(a),${sides});`);
 both('meta.slots.push({width,height,depth,center:fr.point(0,0,(top+baseR)/2)});',`const center=fr.point(0,0,(top+baseR)/2);
  const dir=p=>p.map((x,i)=>x-center[i]);
  meta.slots.push({width,height,depth,center,along:dir(fr.point(1,0,(top+baseR)/2)),
   across:dir(fr.point(0,0,(top+baseR)/2+1)),mouthOffset:half+.11});`);
 both('请调整侧宽或改用 A1','请调整脸型');both('请更换侧宽或脸型','请调整脸型');both('请调整脸型或切换 A1','请调整脸型');
 const original=block(s,'print105-model');
 let worker=supportTrial(original);
 for(const [a,b] of [['if(Math.abs(X)>A||Math.abs(T-m.cy+B*(X/A)**2)>H){','if(s.supportLab&&(Math.abs(X)>A||Math.abs(T-m.cy+B*(X/A)**2)>H)){'],
  [' if(s.oral!==4||s.face.join()', ' if(s.supportLab){\n if(s.oral!==4||s.face.join()'],[' let outer=refined?', ' }\n let outer=refined?']])worker=change(worker,a,b);
 worker+='\n'+['lab111-eligibility.js','rim111.js','ashe3018-worker.js'].map(read).join('\n');
 s=change(s,original,worker);
 return change(s,span(s,'  sculpt104(pos,s);\n  const out=headBuild(K,s,progress,','  const result=await PrintPreflight.run('),
  '  const out=buildAshe3018(K,s,progress,o);\n');
}
