// Load the temple page at several viewports, record readiness time, console errors, failed requests and a screenshot.
import fs from 'node:fs';fs.mkdirSync('out',{recursive:true})
import {chromium} from 'playwright'
const base=process.argv[2]||'http://127.0.0.1:8080/index.html'
const tag=process.argv[3]||'local'
const only=process.argv[4]
const vps={
 macbook:{viewport:{width:1440,height:900}},
 desktop:{viewport:{width:1920,height:1080}},
 iphone:{viewport:{width:390,height:844},isMobile:true,hasTouch:true},
 iphoneLand:{viewport:{width:844,height:390},isMobile:true,hasTouch:true},
 android:{viewport:{width:412,height:915},isMobile:true,hasTouch:true},
 tablet:{viewport:{width:820,height:1180},isMobile:true,hasTouch:true},
}
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})
const out={}
for(const [name,opt] of Object.entries(vps)){
 if(only&&!only.split(',').includes(name))continue
 const ctx=await browser.newContext({...opt,deviceScaleFactor:1})
 const page=await ctx.newPage()
 const errors=[],failed=[];let bytes=0,requests=0
 page.on('console',m=>{if(m.type()==='error'||m.type()==='warning')errors.push(m.type()+': '+m.text().slice(0,200))})
 page.on('pageerror',e=>errors.push('pageerror: '+e.message))
 page.on('requestfailed',r=>failed.push(r.url()+' '+r.failure()?.errorText))
 page.on('response',async r=>{requests++;try{const h=await r.headerValue('content-length');bytes+=+h||0}catch{}})
 const t0=Date.now()
 await page.goto(base,{waitUntil:'domcontentloaded',timeout:120000})
 await page.waitForFunction(()=>document.getElementById('load').hidden,null,{timeout:240000,polling:500}).catch(e=>errors.push('NOT READY '+e.message.slice(0,80)))
 const ready=(Date.now()-t0)/1000
 await page.waitForTimeout(1500)
 const info=await page.evaluate(()=>({heap:performance.memory?Math.round(performance.memory.usedJSHeapSize/1048576):null}))
 await page.screenshot({path:`out/${tag}-${name}.jpg`,quality:70,type:'jpeg'})
 out[name]={ready,requests,mb:+(bytes/1048576).toFixed(1),heapMB:info.heap,errors,failed}
 console.log(name,JSON.stringify(out[name]))
 await ctx.close()
}
await browser.close()
