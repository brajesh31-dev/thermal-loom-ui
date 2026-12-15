import {spawn} from 'node:child_process';
import {createServer} from 'node:http';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve,sep} from 'node:path';
import assert from 'node:assert/strict';

const root=resolve(process.env.SITE_ROOT||'.');
const browser=process.env.CHROME_PATH||process.env.CHROMIUM_BIN||'chromium';
const profile=await mkdtemp(join(tmpdir(),'thermal-browser-'));
const delay=ms=>new Promise(r=>setTimeout(r,ms));
const server=createServer(async(req,res)=>{
  try{
    const pathname=new URL(req.url,'http://localhost').pathname;
    const file=resolve(root,'.'+pathname+(pathname.endsWith('/')?'index.html':''));
    if(!file.startsWith(root+sep))return res.writeHead(403).end();
    const types={html:'text/html',js:'text/javascript',css:'text/css',svg:'image/svg+xml'};
    const bytes=await readFile(file);
    res.writeHead(200,{'Content-Type':types[file.split('.').at(-1)]||'text/plain'}).end(bytes);
  }catch{if(!res.headersSent)res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const chrome=spawn(browser,['--no-sandbox','--headless','--disable-gpu','--disable-dev-shm-usage','--no-first-run','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{stdio:['ignore','ignore','pipe']});
let stderr='',launchError,ws;
chrome.stderr.on('data',data=>{stderr=(stderr+data).slice(-4000);});
chrome.on('error',error=>{launchError=error;});
try{
  let port;
  for(let i=0;i<300 && !port;i++){
    if(launchError)throw launchError;
    if(chrome.exitCode!==null)throw Error('Chromium exited: '+stderr);
    await delay(100);
    port=(await readFile(join(profile,'DevToolsActivePort'),'utf8').catch(()=>'' )).split('\n')[0];
  }
  assert(port,'Chromium did not start: '+stderr);
  const [tab]=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();
  ws=new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((ok,fail)=>{ws.addEventListener('open',ok,{once:true});ws.addEventListener('error',fail,{once:true});});
  let id=0;const queue=new Map(),exceptions=[];
  ws.addEventListener('message',event=>{
    const data=JSON.parse(event.data),slot=queue.get(data.id);
    if(data.method==='Runtime.exceptionThrown')exceptions.push(data.params.exceptionDetails.text);
    if(!slot)return;
    queue.delete(data.id);
    if(data.error)slot.reject(new Error(data.error.message));else slot.resolve(data.result);
  });
  const cdp=(method,params={})=>new Promise((resolve,reject)=>{
    queue.set(++id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));
  });
  const run=async expression=>{
    const r=await cdp('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});
    if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);
    return r.result.value;
  };
  let visit=0;
  const open=async path=>{
    const query="?qa="+(++visit);
    await cdp('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+path+query});
    for(let i=0;i<100;i++){
      await delay(40);
      if(await run('location.pathname==='+JSON.stringify(path)+'&&location.search==='+JSON.stringify(query)+'&&document.readyState==="complete"'))return;
    }
    throw Error('Page never loaded: '+path);
  };
  await cdp('Runtime.enable');await cdp('Page.bringToFront');await cdp('Emulation.setFocusEmulationEnabled',{enabled:true});
  const tags=['aperture-sampler','gradient-comparator','band-preview'];
  await open('/');
  assert.equal(await run(JSON.stringify(tags)+".every(s=>document.querySelector('thermal-'+s)?.shadowRoot)"),true);
  const isolate=async slug=>{
   await open('/'+slug+'/');assert.deepEqual(await run(JSON.stringify(tags)+".filter(s=>customElements.get('thermal-'+s))"),[slug]);
   await run(`window.widget=document.querySelector('thermal-${slug}');window.panel=widget.shadowRoot;window.el=s=>panel.querySelector(s);`);
   assert.equal(await run('document.documentElement.scrollWidth<=innerWidth'),true);
  };
  const key=async(key,code,n)=>{
   for(const type of ['rawKeyDown','keyUp'])await cdp('Input.dispatchKeyEvent',{type,key,code,windowsVirtualKeyCode:n});
  };
  const setup=async()=>{
   await run(`window.svg=el('svg');window.events=[];for(const type of ['thermal-window','thermal-preview','thermal-cancel'])widget.addEventListener(type,e=>events.push([type,e.detail.window.start,e.detail.window.end,e.composed]));window.point=i=>{
      const r=svg.getBoundingClientRect();return {x:r.left+(68+(i+.5)*584/16)*r.width/720,y:r.top+r.height*.48};};svg.scrollIntoView({block:'center'});`);
   await delay(135);
  };
  const pointer=async(type,i)=>cdp('Input.dispatchMouseEvent',{type,...await run('point('+i+')'),button:'left',buttons:type==='mouseReleased'?0:1,clickCount:1});
  await isolate('aperture-sampler');await setup();
  assert.deepEqual(await run('widget.window'),{start:2,end:11,resolution:1});
  await run("el('.resolution').focus()");await key('End','End',35);await key('Enter','Enter',13);
  assert.equal(await run('widget.window.resolution'),4);assert.equal(await run('widget.statistics.groups.at(-1).end'),11);
  await run('svg.scrollIntoView({block:"center"});events.length=0');await delay(135);
  await pointer('mousePressed',4);await pointer('mouseMoved',7);
  assert.equal(await run('widget.window.start'),2);assert.equal(await run("svg.querySelectorAll('.is-open').length"),4);
  await key('Escape','Escape',27);await pointer('mouseReleased',7);
  assert.deepEqual(await run('events'),[['thermal-preview',4,7,true],['thermal-cancel',2,11,true]]);
  await pointer('mousePressed',4);await pointer('mouseMoved',8);await pointer('mouseReleased',8);
  assert.deepEqual(await run('widget.window'),{start:4,end:8,resolution:4});
  assert.deepEqual(await run('events.at(-1)'),['thermal-window',4,8,true]);
  assert.equal(await run('parseFloat(getComputedStyle(el(".vane")).transitionDuration)>0'),true);
  if(process.env.SCREENSHOT_DIR){
   const {writeFile}=await import('node:fs/promises');
   const capture=async slug=>{const shot=await cdp('Page.captureScreenshot',{format:'png'});await writeFile(join(process.env.SCREENSHOT_DIR,'thermal-'+slug+'.png'),Buffer.from(shot.data,'base64'));};
   await run('scrollTo(0,0)');await capture('aperture');
  }
  await isolate('gradient-comparator');
  assert.equal(await run('widget.readings.difference'),4.2);
  await run("el('.swap').focus()");await key(' ','Space',32);
  assert.equal(await run('widget.readings.difference'),-4.2);
  await run('widget.readings={inside:12,outside:12}');
  assert.match(await run("el('#summary').textContent"),/match/);
  assert.equal(await run("getComputedStyle(el('.arm')).transitionDelay"),'0.11s');
  await isolate('band-preview');
  await run("el('.next').focus()");await key(' ','Space',32);assert.equal(await run('widget.position'),1);
  await run("el('.next').focus()");await key(' ','Space',32);
  assert.match(await run("el('.read').textContent"),/Below band/);
  assert.equal(await run("el('.cold').classList.contains('on')"),true);
  assert.equal(await run("getComputedStyle(el('.cold .lower')).transitionDelay"),'0.05s');
  await run('widget.position=4');assert.match(await run("el('.read').textContent"),/In band/);
  await cdp('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:2,mobile:true});
  await cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  await cdp('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
  await isolate('aperture-sampler');await setup();
  const touch=async(type,i)=>cdp('Input.dispatchTouchEvent',{type,touchPoints:i===undefined?[]:[{...await run('point('+i+')'),id:0}]});
  await touch('touchStart',3);await touch('touchMove',9);await delay(65);
  assert.equal(await run('widget.window.start'),2);assert.equal(await run("svg.querySelectorAll('.is-open').length"),7);
  await touch('touchCancel');
  assert.deepEqual(await run('events.at(-1)'),['thermal-cancel',2,11,true]);
  await touch('touchStart',5);await touch('touchMove',12);await delay(65);await touch('touchEnd');
  assert.deepEqual(await run('widget.window'),{start:5,end:12,resolution:1});
  assert.equal(await run("getComputedStyle(el('.vane')).transitionDuration"),'0s');
  const centerOfSwap = "(()=>{const r=el('.swap').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};})()";
  const centerOfFinalSample = "(()=>{const r=el('[data-index=\"7\"]').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};})()";
  const tap=async (point)=>{
   const pos=await (point==='swap' ? run(centerOfSwap) : run(centerOfFinalSample));
   await cdp('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{...pos,id:0}]});
   await cdp('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  };
  await isolate('gradient-comparator');await run("el('.swap').scrollIntoView({block:'center'})");await delay(120);
  await tap('swap');await delay(80);assert.equal(await run('widget.readings.difference'),-4.2);
  assert.equal(await run("getComputedStyle(el('.arm')).transitionDuration"),'0s');
  await isolate('band-preview');await run("el('[data-index=\"7\"]').scrollIntoView({block:'center'})");await delay(120);
  await tap('final-sample');await delay(80);
  assert.equal(await run('widget.position'),7);
  assert.match(await run("el('.read').textContent"),/Above band/);
  assert.equal(await run("getComputedStyle(el('.warm .lower')).transitionDuration"),'0s');
  assert.deepEqual(exceptions,[]);
  console.log('Chromium gallery + three isolated routes: keyboard, pointer draft/cancel/commit, 390px real touch, staged timing and reduced motion passed.');
}finally{
  ws?.close();chrome.kill();await new Promise(r=>server.close(r));
  for(let i=0;i<4;i++){try{await rm(profile,{recursive:true,force:true});break;}catch{await delay(80);}}
}
