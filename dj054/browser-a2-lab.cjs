// Usage: NODE_PATH pointing at playwright-core's parent; node browser-a2-lab.cjs OUT [smile|standard]
const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
const {mkdirSync,writeFileSync}=require('node:fs'),{join,resolve}=require('node:path');
const url=require('node:url').pathToFileURL(resolve(__dirname,'../V11.1-A2-Lab.html')).href;
const dir=resolve(process.argv[2]),smile=process.argv[3]==='smile';mkdirSync(dir,{recursive:true});
(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']});
 const p=await b.newPage({viewport:{width:smile?390:360,height:844},isMobile:true,hasTouch:true,acceptDownloads:true});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200))});
 const el=id=>p.locator('#'+id);p.setDefaultTimeout(12000);
 try{
  await p.goto(url);await el('studioBoot').waitFor({state:'hidden'});
  await el('save').click();const saved=await el('code').inputValue();const sample=JSON.parse(saved);
  sample.face=[14,0,0,0];sample.side104=4;
  await p.evaluate(s=>localStorage.setItem('mogusha:v111:trial',JSON.stringify(s)),sample);
  await p.reload();await el('studioBoot').waitFor({state:'hidden'});await el('save').click();
  assert.deepEqual(JSON.parse(await el('code').inputValue()).face,sample.face);await el('close').click();
  await el('asheStart').click();assert(await el('lab111').isVisible());
  await el('style111').selectOption('1');assert(await el('lab111').isHidden());
  await el('style111').selectOption('2');assert(await el('labShared').isDisabled());
  await el('labPreset').click();assert(await el('labShared').isChecked());
  if(smile){await p.locator('#labOral summary').click();await el('labSmile').click();assert(await el('labSupport').isChecked())}
  assert.equal(await el('fit103-dy').inputValue(),'8');
  const width=()=>p.evaluate(()=>{const x=document.querySelector('#whole');return [x.clientWidth,x.scrollWidth]});
  const initial=await width();assert.equal(initial[0],initial[1]);
  await el('asheQuick').click();
  await p.waitForFunction(()=>!document.querySelector('#run4').disabled&&!document.querySelector('#printQA').hidden,null,{timeout:180000});
  console.log(await el('msg4').innerText());assert(await el('labResult').isVisible());
  assert(await el('get4').isHidden());assert(!(await el('printQA-ack').isChecked()));
  const final=await width();assert.equal(final[0],final[1]);
  const views=p.locator('#asheResult nav button');const canvas=p.locator('#asheResult canvas');
  const names=[];
  for(const [i,view] of [[0,'front'],[5,'side'],[6,'back'],[7,'seat'],[8,'neck'],[3,'inside'],...(smile?[[4,'oral']]:[])]){
   const btn=views.nth(i);await btn.click();assert.equal(await btn.getAttribute('aria-pressed'),'true');
   await p.evaluate(()=>new Promise(res=>requestAnimationFrame(()=>requestAnimationFrame(()=>res()))));
   await canvas.screenshot({path:join(dir,view+'.png')});names.push(await btn.innerText());
  }
  await el('printQA-ack').check();assert(await el('get4').isVisible());
  async function save(button,file){
   const item=p.waitForEvent('download',{timeout:45000});await button.click();const d=await item;
   await d.saveAs(join(dir,file));return d.suggestedFilename();
  }
  const files={};
  for(const [i,k] of ['front','back',...(smile?['insert']:[])].entries())files[k]=await save(p.locator('#printQA-exports button').nth(i),k+'.stl');
  files.zip=await save(el('get4'),'parts.zip');files.report=await save(el('printQA-report'),'report.json');
  const summary=await el('labResult').innerText();await el('labRim').uncheck();
  for(const id of ['get4','printQA-report','asheResult'])assert(await el(id).isHidden());
  assert(!(await el('printQA-ack').isChecked()));await el('exit4').click();
  if(smile)await el('undo').click();
  await el('save').click();assert.deepEqual(JSON.parse(await el('code').inputValue()).face,sample.face);
  assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem('mogusha:v111:trial'))),sample);
  assert.deepEqual(errors,[]);
  const result={version:b.version(),viewport:p.viewportSize(),initial,final,summary,files,names,errors};
  writeFileSync(join(dir,'browser.json'),JSON.stringify(result,null,1));console.log(result);
 }catch(e){console.error(errors,await el('msg4').textContent().catch(()=>''));await p.screenshot({path:join(dir,'failed.png')});throw e}
 finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
