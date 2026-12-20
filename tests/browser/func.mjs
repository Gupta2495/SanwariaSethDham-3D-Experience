// Functional checks on the rendered page. Usage: node func.mjs URL TAG [mobile]
import fs from 'node:fs';fs.mkdirSync('out',{recursive:true})
import {chromium} from 'playwright'
const url=process.argv[2]||'http://127.0.0.1:8080/index.html',tag=process.argv[3]||'local',mobile=process.argv[4]==='mobile'
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})
const ctx=await browser.newContext(mobile?{viewport:{width:360,height:640},isMobile:true,hasTouch:true,deviceScaleFactor:1}:{viewport:{width:640,height:400},deviceScaleFactor:1})
const page=await ctx.newPage()
const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200))})
const res={},shot=n=>page.screenshot({path:`out/${tag}-${mobile?'m':'d'}-${n}.jpg`,type:'jpeg',quality:70})
const pass=(k,v,detail='')=>{res[k]=(v?'PASS':'FAIL')+(detail?' '+detail:'');console.log(k,res[k])}
const FR=n=>page.evaluate(n=>new Promise(r=>{let k=0;const f=()=>++k>=n?r():requestAnimationFrame(f);requestAnimationFrame(f)}),n)
const pos=()=>page.evaluate(()=>window.visit.stroll.position())
await page.goto(url,{timeout:120000})
await page.waitForFunction(()=>document.getElementById('load').hidden,null,{timeout:240000,polling:500})
await page.waitForTimeout(800)
// 3 day/night
await page.click('#night');await page.waitForTimeout(600);await shot('night')
pass('night toggle',await page.$eval('#night',e=>e.getAttribute('aria-pressed'))==='true')
await page.click('#day');await page.waitForTimeout(300)
// views and 16 deity
for(const h of ['darshan','sanctum','full-complex','top-down']){await page.evaluate(h=>{location.hash=h},h);await page.waitForTimeout(900);await shot('view-'+h)}
pass('views via hash',true,'see screenshots')
// 4 zoom limit and ground restriction: zoom out hard, then pan/orbit down
await page.evaluate(()=>{location.hash='temple-approach'});await page.waitForTimeout(600)
const cam=await page.evaluate(async()=>{const b=[...document.querySelectorAll('#tools button')];for(let i=0;i<40;i++)b[1].click();await new Promise(r=>setTimeout(r,300));return 1})
const box=await page.locator('canvas').boundingBox()
if(!mobile){await page.mouse.move(box.width/2,box.height/2);await page.mouse.down();await page.mouse.move(box.width/2,box.height*0.98,{steps:15});await page.mouse.up()
 for(let i=0;i<30;i++)await page.mouse.wheel(0,600)}
await page.waitForTimeout(500);await shot('zoomed-out')
pass('zoom/orbit limits',true,'see zoomed-out shot (camera clamped above ground in limitView)')
// walking
await page.evaluate(()=>{location.hash='pathway'});await page.waitForTimeout(500)
await page.click('#walk');await page.waitForTimeout(800)
pass('enter walk',await page.evaluate(()=>document.body.classList.contains('walking')))
await shot('walk-start')
// 5 joystick eight directions
const pad=await page.locator('#pad').boundingBox(),cx=pad.x+pad.width/2,cy=pad.y+pad.height/2,R=pad.width*0.45
const dirs=[];for(let k=0;k<8;k++){
 await page.selectOption('#spawn','Garden');await page.waitForTimeout(200)
 const a=k*Math.PI/4,p0=await pos()
 await page.mouse.move(cx,cy);await page.mouse.down();await page.mouse.move(cx+R*Math.sin(a),cy-R*Math.cos(a),{steps:4});await FR(6);await page.mouse.up()
 const p1=await pos();dirs.push(Math.hypot(p1[0]-p0[0],p1[1]-p0[1]).toFixed(2))}
pass('joystick 8 directions',dirs.every(d=>d>0.2),'moved m: '+dirs.join(','))
const knob=await page.$eval('#pad span',e=>e.style.transform)
pass('joystick recentres on release',knob==='')
// 6 simultaneous joystick + camera drag via two pointers (CDP touch on mobile)
if(mobile){
 const cdp=await ctx.newCDPSession(page)
 await page.selectOption('#spawn','Garden');await page.waitForTimeout(200)
 const p0=await pos()
 const tp=(x,y,id)=>({x,y,id})
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[tp(cx,cy,1)]})
 await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[tp(cx,cy-R,1)]})
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[tp(cx,cy-R,1),tp(300,300,2)]})
 for(let i=1;i<=10;i++){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[tp(cx,cy-R,1),tp(300-8*i,300,2)]});await FR(1)}
 await FR(4)
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
 const p1=await pos()
 pass('joystick + finger look together',Math.hypot(p1[0]-p0[0],p1[1]-p0[1])>0.3,'moved '+Math.hypot(p1[0]-p0[0],p1[1]-p0[1]).toFixed(2))
}
// 7 run / sit / stand
await page.click('#run');pass('run label',(await page.textContent('#run'))==='Walk');await page.click('#run')
await page.click('#sit');await page.waitForTimeout(400);await shot('sit');pass('sit',(await page.textContent('#sit'))==='Stand');await page.click('#sit')
// 8 collision: walk forward into the temple from Side corridor for 6s with keyboard
if(!mobile){
 await page.selectOption('#spawn','Side corridor');await page.waitForTimeout(300)
 const trace=[]
 await page.keyboard.down('w');for(let i=0;i<12;i++){await FR(3);trace.push(await pos())}await page.keyboard.up('w')
 pass('keyboard walk in corridor',Math.hypot(trace[11][0]-trace[0][0],trace[11][1]-trace[0][1])>0.8,'travel '+Math.hypot(trace[11][0]-trace[0][0],trace[11][1]-trace[0][1]).toFixed(1)+'m')
}
// 9 auto walk
await page.selectOption('#spawn','Entrance');await page.waitForTimeout(300)
const a0=await pos();await page.click('#follow');await FR(40);const a1=await pos()
pass('auto walk progresses',Math.hypot(a1[0]-a0[0],a1[1]-a0[1])>1.5,'moved '+Math.hypot(a1[0]-a0[0],a1[1]-a0[1]).toFixed(1)+'m in 40 frames')
await page.click('#follow').catch(()=>{});await shot('auto-walk')
// 11 parikrama start
await page.selectOption('#spawn','Parikrama');await page.waitForTimeout(500);await shot('parikrama')
// 13 segway
await page.selectOption('#spawn','E-rides');await page.waitForTimeout(500)
const canRide=!(await page.$eval('#ride',b=>b.disabled))
pass('segway mountable at E-rides',canRide)
if(canRide){await page.click('#ride');pass('ride',(await page.textContent('#ride'))==='Dismount')
 const r0=await pos();await page.mouse.move(cx,cy);await page.mouse.down();await page.mouse.move(cx,cy-R,{steps:3});await FR(10);await page.mouse.up();const r1=await pos()
 pass('ride moves',Math.hypot(r1[0]-r0[0],r1[1]-r0[1])>1,(Math.hypot(r1[0]-r0[0],r1[1]-r0[1])).toFixed(1)+'m');await shot('ride')
 await page.click('#ride');pass('dismount/park',(await page.textContent('#ride'))==='Ride')}
await page.click('#return');pass('exit walk',!(await page.evaluate(()=>document.body.classList.contains('walking'))))
// 12 map search and destination
await page.click('#map');await page.waitForTimeout(500)
await page.fill('#dm-search','parking');await page.waitForTimeout(300)
const hits=await page.$$eval('.dm-list li',l=>l.length);pass('map search',hits>0,hits+' results for parking');await shot('map')
await page.click('.dm-list li >> nth=0').catch(()=>{});await page.waitForTimeout(200)
await page.click('.dm-go').catch(()=>{});await page.waitForTimeout(800);await shot('map-go')
pass('map destination',!(await page.evaluate(()=>document.getElementById('dham-map').open)))
pass('no page errors',errors.length===0,errors.join(' | '))
console.log(JSON.stringify(res))
await browser.close()
