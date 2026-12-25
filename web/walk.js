import {start} from './destinations.js?r41'
import {accessible as allowed,elevation as floor,routeHome} from "./paths.js?r41"
import {visitor} from './visitor.js?r41'
import {fleet} from './fleet.js?r41'
import {freeStep} from './collision.js?r41'
export function walking(T,s,c,o,r,sky,restore){
 const $=id=>document.getElementById(id),man=visitor(),vehicles=fleet(T,s),keys=new Set(),canvas=r.domElement
 man.visible=false;s.add(man)
 let x,y,h,pitch=0,phase=0,speed=0,last=0,drag,frame
 let auto=false,free=true,run=false,sitting=false,riding=false
 const canStep=(x,y)=>riding?vehicles.allowed(x,y):!vehicles.blocked(x,y)&&(free?freeStep(x,y):allowed(x,y))
 // R28: keep walking smooth. When 12 frames average under about 42 fps, draw fewer pixels; full sharpness returns on leaving.
 const sharp=Math.min(devicePixelRatio,1.75);let ratio=sharp,spent=0,count=0
 function sharpness(v){ratio=v;r.setPixelRatio(v);r.setSize(canvas.clientWidth,canvas.clientHeight,false)}
 function pace(ms){
  if(ms>250)return
  spent+=ms;if(++count<12)return
  const mean=spent/count;spent=count=0
  if(mean>24&&ratio>.8)sharpness(Math.max(.8,ratio*Math.max(.7,Math.sqrt(19/mean))))
 }
 function controls(){
  for(const [id,label,active] of [['free',free?'Free roam ✓':'Free roam',free],['run',run?'Walk':'Run',run],['sit',sitting?'Stand':'Sit',sitting],['ride',riding?'Dismount':'Ride',riding]]){
   $(id).textContent=label
   $(id).setAttribute('aria-pressed',String(active))
  }
  $('ride').disabled=!riding&&!vehicles.mountable(x,y)
  $('run').disabled=riding
  $('sit').disabled=riding
 }
 function dismount(){
  if(!riding)return
  vehicles.park(x,y,h,floor(x,y))
  riding=false
 }
 $('free').onclick=()=>{follow(false);free=!free;controls()}
 $('run').onclick=()=>{run=!run;sitting=false;controls()}
 $('sit').onclick=()=>{follow(false);resetInput();pitch=0;sitting=!sitting;controls()}
 $('ride').onclick=()=>{
  if(riding)dismount()
  else if(vehicles.mountable(x,y)){follow(false);sitting=false;riding=true;vehicles.ride(x,y,h,floor(x,y))}
  controls()
 }
 function follow(v){
  if(v){resetInput();dismount();sitting=false;controls()}
  auto=v;$('follow').textContent=v?'Pause':'Auto walk'
 }
 $('follow').onclick=()=>follow(!auto)

 for(const name in start){
  const option=new Option(name,name)
  option.hidden=!['Covered approach','Entrance','Garden','Parikrama','Side corridor','Temple approach','Mandap','E-rides','Parking'].includes(name)
  $('spawn').add(option)
 }
 const clip=T.MathUtils.clamp
 const world=(x,y,z)=>new T.Vector3(.997564*x+.069756*y,z,.069756*x-.997564*y)
 function place(){
  resetInput()
  dismount();sitting=false;follow(false)
  ;[x,y,h]=start[$('spawn').value];man.position.copy(world(x,y,floor(x,y)));pitch=0;speed=0;controls()
 }
 function tick(now){
  if(document.querySelector('dialog[open]')?.open){resetInput();last=now;frame=requestAnimationFrame(tick);return}
  if(!man.visible)return
  pace(now-last)
  const dt=Math.min((now-last)/1000,.06);last=now
  let turning=false
  if(auto){
   const point=routeHome(x,y)
   if(!point||Math.hypot(x-10,y)<.15)follow(false)
   else{
    const target=Math.atan2(point[1]-y,x-point[0])
    const diff=Math.atan2(Math.sin(target-h),Math.cos(target-h))
    h+=clip(diff,-dt*3,dt*3);turning=Math.abs(diff)>.002; if(Math.abs(diff)<=dt*3)turning=false
   }
  }
  h+=dt*1.86*(keys.has('d')-keys.has('a'))
  const dir=sitting?0:auto?(turning?0:1):keys.has('w')-keys.has('s')+forward
  const lateral=sitting||auto?0:side
  const stride=dt*(riding?7:run?5.1:keys.has('shift')?3.2:1.58)/Math.max(1,Math.hypot(dir,lateral))
  const dx=(-Math.cos(h)*dir+Math.sin(h)*lateral)*stride
  const dy=(Math.sin(h)*dir+Math.cos(h)*lateral)*stride
  let ox=x,oy=y
  if(canStep(x+dx,y+dy)){x+=dx;y+=dy}
  else if(canStep(x+dx,y))x+=dx
  else if(canStep(x,y+dy))y+=dy
  const d=Math.hypot(ox-x,oy-y);if(auto&&!turning&&d===0&&dt>0)follow(false)
  phase+=(dir<0?-1:1)*d*(run?2.22:4.08);speed+=((d>0?1:0)-speed)*Math.min(1,dt*12)
  let z=Math.max(floor(x,y)+.018,man.position.y+(floor(x,y)-man.position.y)*Math.min(1,dt*22))
  man.position.copy(world(x,y,z));man.rotation.y=-Math.PI/2-h-.069813
  man.animate(phase,speed,now/1000,riding?'ride':sitting?'sit':run?'run':'walk')
  if(riding)vehicles.ride(x,y,h,z)
  $('ride').disabled=!riding&&!vehicles.mountable(x,y)
  let dist=c.aspect<.8?3.45:2.95
  for(let t=.5;t<dist;t+=.18)if(!canStep(x+Math.cos(h)*t,y-Math.sin(h)*t)){dist=Math.max(.55,t-.22);break}
  if(sitting&&dist<1.65)dist=Math.max(.35,dist-.15)
  c.position.copy(world(x+Math.cos(h)*dist,y-Math.sin(h)*dist,z+(sitting?(dist<1.65?1.78:1.22):2.05)))
  c.lookAt(world(x-(sitting?.1:2)*Math.cos(h),y+(sitting?.1:2)*Math.sin(h),z+(sitting?.54:1.22)+pitch))
  sky.position.copy(c.position);r.render(s,c);frame=requestAnimationFrame(tick)
 }
 function enter(name){
  if(man.visible)return
  free=true
  const entry=({'segway-parking':'E-rides','parikrama-path':'Parikrama','behind-the-garbhagriha':'Parikrama','yashoda-vihar':'Side exit','sanctum-gate':'Mandap','passage':'Gate hall','side-arcade':'North arcade','rear-gallery':'Rear gallery','gallery-murals':'Side corridor','inside-corridor':'Side corridor','right-passage':'Right gate','left-passage':'Left gate','side-exit':'Side exit','main-mandap':'Mandap','round-junction':'Round junction','gate-frontage':'Entrance','north-parking':'Parking','outer-dome':'Outer dome','garden-walk':'Garden','pathway':'Temple approach'})[location.hash.slice(1)]
  if(start[name])$('spawn').value=name
  else if(entry)$('spawn').value=entry
  document.body.classList.add('walking');man.visible=true;o.enabled=false
  c.fov=61;c.near=.055;c.updateProjectionMatrix();place();restore(true)
  $('note').textContent='Joystick to move · Drag the scene to look'
  last=performance.now();frame=requestAnimationFrame(tick)
 }
 function exit(){
  if(!man.visible)return

  dismount();cancelAnimationFrame(frame);resetInput();drag=null;man.visible=false;o.enabled=true
  document.body.classList.remove('walking');if(ratio!==sharp)sharpness(sharp);restore(false)
 }
 $('walk').onclick=enter;$('return').onclick=exit;$('spawn').onchange=()=>{place();$('spawn').blur()}
 const map={arrowup:'w',arrowdown:'s',arrowleft:'a',arrowright:'d'}
 for(let type of ['keydown','keyup'])window.addEventListener(type,e=>{
  if(!man.visible||e.target.tagName==='SELECT'||document.querySelector('dialog[open]')?.open)return
  let k=e.key.toLowerCase();k=map[k]||k
  if(k==='escape')exit()
  if(['w','a','s','d','shift'].includes(k)){e.preventDefault();if(k!=='shift')follow(false);if(type==='keydown'){if(k==='w'||k==='s'){sitting=false;controls()}keys.add(k)}else keys.delete(k)}
 })
 window.addEventListener('blur',()=>resetInput())
 const pad=$('pad'),knob=pad.firstElementChild
 let pointer=null,forward=0,side=0
 function center(e){
  if(e&&e.pointerId!==pointer)return
  pointer=null;forward=side=0
  pad.classList.remove('held');knob.style.transform=''
 }
 function resetInput(){keys.clear();drag=null;center()}
 function steer(e){
  if(e.pointerId!==pointer)return
  const b=pad.getBoundingClientRect(),radius=(b.width-knob.offsetWidth)/2-3
  const u=e.clientX-b.left-b.width/2,v=e.clientY-b.top-b.height/2
  const length=Math.hypot(u,v),ratio=Math.min(1,length/radius)
  const ux=u/(length||1),uy=v/(length||1)
  const amount=Math.max(0,(ratio-.14)/.86)
  side=ux*amount;forward=-uy*amount
  if(amount&&sitting){sitting=false;controls()}
  knob.style.transform='translate('+ux*radius*ratio+'px,'+uy*radius*ratio+'px)'
 }
 pad.onpointerdown=e=>{
  if(pointer!==null||!man.visible||e.button!==0)return
  e.preventDefault();follow(false);pointer=e.pointerId;pad.setPointerCapture(pointer)
  pad.classList.add('held');steer(e)
 }
 pad.onpointermove=steer
 pad.onlostpointercapture=pad.onpointerup=pad.onpointercancel=center
 document.addEventListener('visibilitychange',()=>{if(document.hidden)resetInput()})
 canvas.addEventListener('pointerdown',e=>{if(man.visible&&!drag){follow(false);drag=e;canvas.setPointerCapture(e.pointerId)}})
 canvas.addEventListener('pointermove',e=>{if(drag&&e.pointerId===drag.pointerId){h-=(e.clientX-drag.clientX)*.006;pitch=clip(pitch+(e.clientY-drag.clientY)*.009,-1.4,3.1);drag=e}})
 canvas.addEventListener('lostpointercapture',e=>{if(drag?.pointerId===e.pointerId)drag=null})
 function go(name){
  if(!Object.hasOwn(start,name))return
  if(!man.visible){enter(name);return}
  $('spawn').value=name;place()
 }
 return {man,exit,allowed,go,position:()=>[x,y],names:Object.keys(start),start}
}
