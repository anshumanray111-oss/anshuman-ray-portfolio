import fs from 'node:fs/promises'
const tab=await fetch('http://127.0.0.1:9223/json/new?about:blank',{method:'PUT'}).then(r=>r.json())
const ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise(r=>ws.addEventListener('open',r,{once:true}))
let seq=0;const pending=new Map(),errors=[]
ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(m.error):p.resolve(m.result)}else if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.text+': '+(m.params.exceptionDetails.exception?.description??''))})
const send=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}))})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const evaluate=async expression=>(await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true})).result.value
await send('Page.enable');await send('Runtime.enable');await send('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false})
await send('Page.navigate',{url:'http://127.0.0.1:5173/'});await wait(4500)
await fs.mkdir('qa',{recursive:true})
await fs.writeFile('qa/hub-desktop.png',Buffer.from((await send('Page.captureScreenshot',{format:'png'})).data,'base64'))
console.log(JSON.stringify({desktop:await evaluate(`({title:document.title,canvas:!!document.querySelector('canvas'),overflow:document.documentElement.scrollWidth>innerWidth,links:[...document.querySelectorAll('[aria-label="Spatial destinations"] a')].map(a=>({text:a.textContent,x:a.getBoundingClientRect().x,y:a.getBoundingClientRect().y,width:a.getBoundingClientRect().width}))})`),errors},null,2))
if(process.argv.includes('--full')){
 const routes=['about','education','skills','projects','experience','certifications','contact'];const results=[]
 for(const route of routes){await evaluate(`document.getElementById('${route}-portal').click()`);await wait(1900);const result=await evaluate(`({path:location.pathname,heading:document.querySelector('main h1')?.textContent,focus:document.activeElement?.tagName})`);await evaluate('history.back()');await wait(1500);result.back=await evaluate('location.pathname');results.push(result)}
 await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await send('Emulation.setTouchEmulationEnabled',{enabled:true});await wait(1500)
 await fs.writeFile('qa/hub-mobile.png',Buffer.from((await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width:390,height:1200,scale:1}})).data,'base64'))
 console.log('MOBILE',await evaluate(`({overflow:document.documentElement.scrollWidth>innerWidth,links:[...document.querySelectorAll('[aria-label="Spatial destinations"] a')].map(a=>({text:a.textContent,x:a.getBoundingClientRect().x,y:a.getBoundingClientRect().y}))})`))
 for(const route of routes){await send('Page.navigate',{url:'http://127.0.0.1:5173/'+route});await wait(350);results.push({mobileDirect:route,...await evaluate(`({heading:document.querySelector('main h1')?.textContent,overflow:document.documentElement.scrollWidth>innerWidth})`)})}
 await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await send('Page.navigate',{url:'http://127.0.0.1:5173/'});await wait(1800)
 const before=await evaluate(`document.getElementById('projects-portal').style.cssText`);await wait(700);const after=await evaluate(`document.getElementById('projects-portal').style.cssText`)
 results.push({reducedMotionStable:before===after});await evaluate(`document.getElementById('projects-portal').focus()`);await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});await wait(250);results.push({keyboardReduced:await evaluate('location.pathname')})
 await send('Page.addScriptToEvaluateOnNewDocument',{source:`const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...args){return type.startsWith('webgl')?null:original.call(this,type,...args)}`});await send('Page.navigate',{url:'http://127.0.0.1:5173/'});await wait(1000);results.push({fallbackLinks:await evaluate(`document.querySelectorAll('[aria-label="Spatial destinations"] a').length`)});await evaluate(`document.getElementById('contact-portal').click()`);await wait(250);results.push({fallbackContact:await evaluate('location.pathname')})
 console.log(JSON.stringify({results,errors},null,2));await fs.writeFile('qa/test-results.json',JSON.stringify({results,errors},null,2))
}
ws.close()
