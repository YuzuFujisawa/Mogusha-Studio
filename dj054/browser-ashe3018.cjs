const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
const {mkdirSync,writeFileSync}=require('node:fs'),{join,resolve}=require('node:path');
const url=require('node:url').pathToFileURL(resolve(__dirname,'../V11.1-Ashe-3018.html')).href;
const dir=resolve(process.argv[2]),smile=process.argv[3]==='smile';mkdirSync(dir,{recursive:true});
(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']});
 const p=await b.newPage({viewport:{width:smile?390:360,height:844},isMobile:true,hasTouch:true,acceptDownloads:true});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200))});
 const el=id=>p.locator('#'+id);p.setDefaultTimeout(12000);
 const shot=name=>p.screenshot({path:join(dir,name+'.png')});
 const checkWidth=async id=>{
  const xy=await el(id).evaluate(e=>[e.clientWidth,e.scrollWidth]);assert.equal(xy[0],xy[1],id);return xy[0];
 };
 try{
  await p.goto(url);await el('studioBoot').waitFor({state:'hidden'});
  await el('save').click();const sample=JSON.parse(await el('code').inputValue());await el('close').click();
  if(smile){
   Object.assign(sample,{face:[16,32,-46,-92],index:4,oral:4,mouth:[34,96,46,0,66,16,30],side104:8});
   await p.evaluate(s=>localStorage.setItem('mogusha:v111:lab1',JSON.stringify(s)),sample);
   await p.reload();await el('studioBoot').waitFor({state:'hidden'});await el('save').click();
   assert.deepEqual(JSON.parse(await el('code').inputValue()),{...sample,side104:0});await el('close').click();
  }
  await shot('editor');await checkWidth('views');await checkWidth('panel');
  await p.locator('#tabs button').nth(1).click();assert.equal(await p.locator('#w104-4,#w104-8,#style111,#asheMode').count(),0);
  await el(smile?'asheStart':'fullBuild').click();
  await p.waitForFunction(()=>!document.querySelector('#run4').disabled&&!document.querySelector('#printQA').hidden,null,{timeout:180000});
  console.log(await el('msg4').innerText(),await el('quickQA').innerText());assert(await el('asheResult').isVisible());
  assert(await el('get4').isHidden());assert(await el('coupons3018').isHidden());assert(!(await el('printQA-ack').isChecked()));
  const width=await checkWidth('whole');const views=p.locator('#asheResult nav button');
  assert.equal(await views.nth(smile?1:0).getAttribute('aria-pressed'),'true');await shot('result');
  const names=[];
  for(const [i,view] of [[0,'front'],[1,'apart'],[5,'side'],[6,'back'],[7,'seat'],[9,'top'],[10,'left'],[11,'right'],[8,'neck'],[3,'inside'],...(smile?[[4,'oral']]:[])]){
   const btn=views.nth(i);await btn.click();assert.equal(await btn.getAttribute('aria-pressed'),'true');
   await p.evaluate(()=>new Promise(res=>requestAnimationFrame(()=>requestAnimationFrame(()=>res()))));
   await p.locator('#asheResult canvas').screenshot({path:join(dir,view+'.png')});names.push(await btn.innerText());
   if(i>=9){
    await p.getByText('切换到后壳磁铁槽').click();assert.equal(await p.locator('#asheResult output').innerText(),'后壳');
    await p.locator('#asheResult canvas').screenshot({path:join(dir,view+'-rear.png')});
   }
  }
  await p.locator('#qaMore summary').first().click();await checkWidth('whole');await p.locator('#qaMore summary').first().click();
  await el('printQA-ack').check();assert(await el('get4').isVisible());await shot('download');
  async function save(button,file){
   const item=p.waitForEvent('download',{timeout:45000});await button.click();const d=await item;
   await d.saveAs(join(dir,file));return d.suggestedFilename();
  }
  const files={};
  for(const [i,k] of ['front','back',...(smile?['insert']:[])].entries())files[k]=await save(p.locator('#printQA-exports button').nth(i),k+'.stl');
  files.zip=await save(el('get4'),'parts.zip');files.report=await save(el('printQA-report'),'report.json');
  files.coupons=await save(el('coupons3018'),'samples.zip');
  const summary=await el('quickQA').innerText();await p.locator('#hardware3018 summary').click();await checkWidth('whole');
  await p.locator('#shellSettings summary').click();await el('rim3018').uncheck();
  for(const id of ['get4','coupons3018','printQA-report','asheResult'])assert(await el(id).isHidden());
  assert(!(await el('printQA-ack').isChecked()));await el('exit4').click();
  if(smile)assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem('mogusha:v111:lab1'))),sample);
  await el('fullBuild').click();await el('stop105').click();await el('run4').waitFor({state:'visible'});
  assert(await el('get4').isHidden());assert.match(await el('msg4').innerText(),/已取消/);
  assert.deepEqual(errors,[]);
  const result={version:b.version(),viewport:p.viewportSize(),width,summary,files,names,errors};
  writeFileSync(join(dir,'browser.json'),JSON.stringify(result,null,1));console.log(result);
 }catch(e){console.error(errors,await el('msg4').textContent().catch(()=>''));await shot('failed');throw e}
 finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
