// Before/after render comparison: serve main on :8081 and this branch on :8080, then compare out/ab-*.png.
import fs from 'node:fs';fs.mkdirSync('out',{recursive:true})
import {chromium} from 'playwright'
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']})
for(const [tag,port] of [['before',8081],['after',8080]]){
 const p=await (await b.newContext({viewport:{width:800,height:500},deviceScaleFactor:1})).newPage()
 await p.goto(`http://127.0.0.1:${port}/index.html#corridor`);await p.waitForFunction(()=>document.getElementById('load').hidden,null,{timeout:240000});await p.waitForTimeout(4000)
 await p.screenshot({path:`out/ab-${tag}-corridor.png`})
 await p.evaluate(()=>{location.hash='darshan'});await p.waitForTimeout(1500);await p.screenshot({path:`out/ab-${tag}-darshan.png`})
 await p.evaluate(()=>{location.hash='pathway'});await p.waitForTimeout(800);await p.click('#walk');await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
 await p.screenshot({path:`out/ab-${tag}-walk.png`})
}
await b.close()
