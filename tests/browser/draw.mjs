// Drawing review mode: renders the campus plan, draws a box mark, exports a PNG and an elevation. Usage: node draw.mjs http://127.0.0.1:8080/index.html local
import fs from 'node:fs';fs.mkdirSync('out',{recursive:true})
import {chromium} from 'playwright'
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']})
const p=await (await b.newContext({viewport:{width:1100,height:700},deviceScaleFactor:1,acceptDownloads:true})).newPage()
const errs=[];p.on('pageerror',e=>errs.push(e.message))
await p.goto(process.argv[2]+'?drawing=0');await p.waitForSelector('#drawing',{timeout:300000});await p.waitForTimeout(3000)
await p.screenshot({path:'out/'+process.argv[3]+'-drawing-plan.jpg',type:'jpeg',quality:75})
await p.click('#pen button:has-text("Box")');const c=await p.locator('#drawing canvas').boundingBox()
await p.mouse.move(c.x+300,c.y+200);await p.mouse.down();await p.mouse.move(c.x+500,c.y+350,{steps:5});await p.mouse.up();await p.waitForTimeout(500)
const marks=await p.evaluate(()=>JSON.parse(localStorage.getItem('dham.site.r31')||'[]').length)
const dl=p.waitForEvent('download');await p.click('[data-a=png]');const f=await dl;
await p.selectOption('#drawing select','2');await p.waitForTimeout(4000);await p.screenshot({path:'out/'+process.argv[3]+'-drawing-elev.jpg',type:'jpeg',quality:75})
console.log(JSON.stringify({marks,png:f.suggestedFilename(),errs}));await b.close()
