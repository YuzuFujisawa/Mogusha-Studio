// Standalone W0 page; both print entry points run the same audited job.
import {writeFileSync} from 'node:fs';
import {Script} from 'node:vm';
import {geometry,change,read,block,span,hw,slotSize} from './ashe3018-model.mjs';
let s=geometry();
const edit=(...args)=>s=change(s,...args);
const replace=(a,b,v)=>edit(span(s,a,b),v);
const notes=[
 '3018 无锁搭扣 × 2｜每侧一只，短端朝后壳。每侧四孔，沿斜底量 21 × 19.5 mm。',
 '后排距分缝 11.8，前排取 7.7 mm。图上前排标 7.6，与总孔距差 0.1 mm，请核对实物。',
 'M3 × 10 圆头螺钉 × 8｜头径 5.2，高 1.7，螺距 0.5 mm。壳孔 Ø3.52，锁扣孔 Ø3.5 mm。',
 '螺钉从外向内时，扣板和外垫片若合计 1–3 mm，螺杆约伸出内壁 3.75–5.75 mm。请实测，不要把螺杆直接压在内衬上。',
 ...hw.magnets.map((m,i)=>`${i?'两侧':'顶部'}磁铁 × ${m.count}｜图示 ${m.listed.join(' × ')} mm，各向 ±${m.plusMinus}。槽 ${slotSize(m).join(' × ')} mm。`),
 '按商家实际尺寸范围留量。与标称 60 × 10 × 5、30 × 10 × 3 的足尺寸磁铁不通用。',
 '槽口相对间距设计值 0.70 mm。先干装检查磁极、胶层、磁面间距与吸力。核对螺钉露头、螺母与内衬，未验证快拆。'
];
edit('V11.1 · 艾希式 A2 试验','V11.1 · 艾希式原宽');
edit('mogusha:v111:trial','mogusha:v111:ashe3018');
edit("const sources=['mogusha:v11:1'", "const sources=['mogusha:v111:lab1','mogusha:v111:trial','mogusha:v11:1'");
edit("flash(migratedPort?'旧视窗已迁移为 B 型，其他参数保留'", "flash(data.side104?'已读取草稿，本页统一使用原宽':migratedPort?'旧视窗已迁移为 B 型'");
edit('11.1-Ashe-A2','11.1-Ashe-3018-W0-r1',2);
edit('<button id="fullBuild">打印</button><button class="primary" id="save">存档</button>', '<button id="save">存档</button><button class="primary" id="fullBuild" aria-label="导出艾希式 STL">导出</button>');
edit('请通过“打印”生成实际 STL','请通过“导出”生成艾希式 STL');
edit('<button>预拆</button><button id="asheStart" type="button">一键拆件</button>', '<button id="asheStart" type="button">看拆件</button>');
edit("$('views').children).slice(0,5)","$('views').children).slice(0,4)");
edit("button.setAttribute('aria-pressed', String(button.classList.contains('on')));", "if(button.id!=='asheStart')button.setAttribute('aria-pressed', String(button.classList.contains('on')));");
replace('<div id="facebar" hidden>','<div id="mouthPicks"','\n');
edit("$('facebar').hidden=i!==2;",'',2);
replace('const widthButtons104=', 'let o=shape(state),b=o.box;', 'function refresh(){');
edit("{eyeMode=2;setTab(0);view(3)}", "{eyeMode=previewQuery.has('eyes')?2:0;setTab(0);view(eyeMode?3:0)}");
edit("+' · 后壳 23 个通风孔'",'');
edit('</style><body><main>',read('ashe3018.css')+'</style><body><main>');
const panel=read('ashe3018-panel.html').replace('{{hardware}}',notes.map(t=>`<p>${t}</p>`).join('\n'))
 .replace('{{fit}}',span(s,'<details id="fit103">','<label class="printQA-surface"><input id="printQA-reduce"'))
 .replace('{{brow}}',span(s,'<svg id="windows"','<p id="msg4"'))
 .replace('{{surface}}',span(s,'<label class="printQA-surface"><input id="printQA-smooth"','<div id="asheResult"')
  .replace('V10 鼻尖局部细分（试验）','鼻尖局部细分').replace('同时关闭局部细分与颈口倒角可对照 V9.2。','').replace('关闭可恢复 V9 下巴。',''));
replace('<dialog id="whole">','<dialog id="modal">',panel);
replace('async function build04()', '// V8 opens', '');
replace('  info.push(out.ashe.type+', ' if(settings){',`  info.push('艾希式 · 原宽深底 · 仅限同包配对。后颈修边 '+(settings.rimLab?'1.2 mm':'关')+'。'+(out.ashe.supportedSmile?'指定大笑平牙内壁已局部加强。':''),...${JSON.stringify(notes)});
  files['hardware.json']=txt(J(out.ashe.hardware));
 }
`);
replace(' if(s.side104)info.push(',"for(let k of ['front','back','insert'])",' ');
replace('let isAshe=false,disposeAshe=null;', 'const originalSee4=see4;',read('ashe3018-ui.js')+'\n');
edit("$('printQA-reduce').onchange=$('printQA-bevel').onchange=", "$('rim3018').onchange=");
edit("reset();clear4();$('msg4').textContent='打印设置已改变", "reset();clear4();syncAshe();$('msg4').textContent='打印设置已改变");
replace(' style111.disabled=true;', ' try{\n  fitSettings=read105();',` const checked=id=>!!$('printQA-'+id).checked;
 options={side104:0,ashe:true,a2:true,deep111:true,bevel:false,reduce:false,rimLab:$('rim3018').checked,
   smooth:checked('smooth'),nose:checked('nose'),chin:checked('chin'),insertBack:checked('insert'),detail:checked('detail')};
 $('run4').hidden=true;
`);
edit("if(isAshe)$('asheInfo').textContent=phase",'');
edit("$('get4').textContent='下载全部试件 ZIP（含 STL）'", "$('get4').textContent='下载整套 STL（ZIP）'");
edit("  show(result);",`  show(result);
  $('qaMore').open=result.blocked;
  row('五金与装配',['锁扣、螺杆、螺母和磁铁未计入裸壳试算，详见五金尺寸。',
    ...(out.ashe.supportedSmile?['指定大笑平牙内侧已加强，仍需核对上唇和粘合间隙。']:[])],'warn');`);
replace('download((options.a2?',"+key+'.stl'", "download('Ashe-3018-W0-'");
replace('download(options.ashe?',',zip4)',"download('Ashe-3018-W0.zip'");
edit('DJ054-print-qa.json','Ashe-3018-W0-preflight.json');
edit('function buildAshe3018(K,state,progress,o){', read('ashe3018-coupons.js')+'\nfunction buildAshe3018(K,state,progress,o){');
edit('  const transfer=new Set();',`  const transfer=new Set();
   if(!result.blocked){
    progress('截取锁扣与磁铁试片…');
    try{out.coupons=coupons3018(K,out);transfer.add(out.coupons.buffer)}
    catch(e){out.couponError=e.message||String(e)}
   }`);
edit(' exportsBox.hidden=!ready;'," $('coupons3018').hidden=!ready||!meshOutput.coupons;exportsBox.hidden=!ready;");
edit('function mountAsheViewer(host, out)', 'function mountAsheViewer(host, out, exploded)');
replace('    // Share the typed arrays without modifying','      const g = new T.BufferGeometry();',read('ashe3018-normals.js')+`    function part(data,color) {
      const {v,f}=shaded(data.v,data.f);
`);
edit('    const buttons = Array.from(root.querySelectorAll(\'nav button\'));',`    const buttons = Array.from(root.querySelectorAll('nav button'));
    const reverse=document.createElement('button');reverse.type='button';reverse.hidden=true;
    reverse.style.cssText='width:calc(100% - 16px);margin:0 8px 8px;min-height:40px;color:#aaeadb';
    tabs.after(reverse);
    let rearSlot=false;
    on(reverse,'click',()=>{rearSlot=!rearSlot;select(mode)});`);
edit('      mode = n;',`      if(n!==mode)rearSlot=false;
      mode = n;
      reverse.hidden=n<9;
      reverse.textContent=rearSlot?'切换到前脸磁铁槽':'切换到后壳磁铁槽';`);
edit('        zoom = 1;',`        if(n>=9&&rearSlot){yaw-=Math.PI;pitch=-pitch}
        zoom = 1;`);
edit('    select(1);','    select(exploded?1:0);');
edit("['合拢','斜侧','前脸内侧','后壳内侧','仅口腔']", "['合拢','拆开','前脸内侧','后壳内侧','口腔']");
edit("['正侧','后脑','四孔特写','仰视']", "['正侧','后脑','锁扣座','仰视','顶槽','左槽','右槽']");
edit("if(mouth)tabs.children[4].style.gridColumn='1 / -1';", "if(!mouth)tabs.lastChild.style.gridColumn='span 2';");
edit('yaw = [.22,1.10','yaw = [0,1.10');edit('pitch = [.09,.19','pitch = [0,.19');
edit('Math.PI/2,.001][mode];','Math.PI/2,.001,Math.PI,Math.PI-.22,Math.PI+.22][mode];');
edit('0,0,0,-1.51][mode];','0,0,0,-1.51,.64,.65,.65][mode];');
edit('const scale = mode===7?',`const slot=out.ashe.slots[mode-9];
        const scale = slot?Math.max((slot.width+21)/w,44/h)*.5/zoom:mode===7?`);
edit('        if(mode===7){', '        if(slot)target.fromArray(slot.center);\n        if(mode===7){');
edit('p.visible = mode < 2 || (mode>=5 && i<2) || i === mode-2;', 'p.visible = mode>=9 ? i===Number(rearSlot) : mode < 2 || (mode>=5 && i<2) || i === mode-2;');
edit("mode>=5?'合拢':'单件'", "mode>=9?(rearSlot?'后壳':'前脸'):mode>=5?'合拢':'单件'");
for(const id of ['studio-app','studio-print-ui','print105-model','printQA-worker-source','studio-ui-script'])new Script(block(s,id),{filename:id});
writeFileSync(new URL('../V11.1-Ashe-3018.html',import.meta.url),s);
