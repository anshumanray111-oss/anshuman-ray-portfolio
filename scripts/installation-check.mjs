import fs from 'node:fs/promises'
const tab=await fetch('http://127.0.0.1:9234/json/new?about:blank',{method:'PUT'}).then(r=>r.json())
const ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise(r=>ws.addEventListener('open',r,{once:true}))
let seq=0;const pending=new Map(),errors=[],results=[]
ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(new Error(m.error.message)):p.resolve(m.result)}else if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.exception?.description??m.params.exceptionDetails.text)})
const send=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}))})
const wait=ms=>new Promise(r=>setTimeout(r,ms)),ev=async expression=>(await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true})).result.value
async function until(expression){for(let i=0;i<50;i++){if(await ev(expression))return;await wait(200)}throw Error('Timed out: '+expression+' '+JSON.stringify(errors)+' '+await ev('document.body.innerText.slice(0,400)'))}
async function go(path='/'){await send('Page.navigate',{url:'http://127.0.0.1:5173'+path});await until(`!!document.querySelector('main h1')`)}
async function shot(name){const r=await send('Page.captureScreenshot',{format:'png'});await fs.writeFile('qa/installation/'+name+'.png',Buffer.from(r.data,'base64'));return r.data}
function check(name,pass,detail){results.push({name,pass,detail});console.log(name,pass?'PASS':'FAIL',detail??'')}
await fs.mkdir('qa/installation',{recursive:true})
await send('Page.enable');await send('Runtime.enable')
await send('Emulation.setDeviceMetricsOverride',{width:960,height:640,deviceScaleFactor:1,mobile:false})
await go();await until("document.querySelector('canvas')?.width>400");await wait(1500)
const current=()=>ev("document.querySelector('[aria-current=true][id$=portal]')?.textContent")
await ev(`window.parts=[];window.rec=new MediaRecorder(document.querySelector('canvas').captureStream(20),{mimeType:'video/webm;codecs=vp8'});rec.ondataavailable=e=>parts.push(e.data);rec.start();true`)
const range=await ev("document.querySelector('[class*=track]').offsetHeight-document.querySelector('[class*=stage]').offsetHeight")
const offset=await ev("document.querySelector('[class*=track]').getBoundingClientRect().top")
const observed=[await current()]
await ev("window.originalCanvas=document.querySelector('canvas');true;true");await shot('entrance')
for(let i=0;i<24;i++){
 await send('Input.dispatchMouseEvent',{type:'mouseWheel',x:550,y:350,deltaX:0,deltaY:range/24+(i===0?offset:0)})
 await wait(350)
 if(i%4===3)observed.push(await current())
 if(i===11)await shot('midpoint');if(i===1)await shot('wide');if(i===5)await shot('detail')
}
await until("document.querySelector('#contact-portal').getAttribute('aria-current')==='true'")
await wait(800)
const data=await ev(`new Promise(resolve=>{rec.onstop=()=>{const r=new FileReader();r.onload=()=>resolve(r.result.split(',')[1]);r.readAsDataURL(new Blob(parts,{type:'video/webm'}))};rec.stop()})`)
await fs.writeFile('qa/installation/scroll.webm',Buffer.from(data,'base64'))
check('Wheel traverses all destinations',new Set(observed).size===7,observed)
await send('Input.dispatchMouseEvent',{type:'mouseWheel',x:550,y:350,deltaX:0,deltaY:-range/2})
await until("document.querySelector('#projects-portal').getAttribute('aria-current')==='true'")
await ev("document.querySelector('[class*=caption] a').click()");await until("location.pathname==='/projects'")
check('Persistent canvas across route transition',await ev("originalCanvas===document.querySelector('canvas')"));await wait(900);await shot('section');check('Reverse scroll and enter Projects',true)
await go();await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true})
await send('Emulation.setTouchEmulationEnabled',{enabled:true})
await ev("scrollTo(0,0)");await wait(500)
await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:195,y:600}]})
for(let y=550;y>=100;y-=50){await send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:195,y}]});await wait(35)}
await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
await shot('mobile');check('Native touch scroll',await ev('scrollY>100 && document.documentElement.scrollWidth<=innerWidth'))
await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]})
await until("!document.querySelector('canvas')")
check('Reduced motion direct links',await ev("document.querySelectorAll('a[id$=portal]').length===7"))
check('Runtime errors',errors.length===0,errors)
await fs.writeFile('qa/installation/results.json',JSON.stringify(results,null,2));ws.close();if(results.some(r=>!r.pass))process.exitCode=1



