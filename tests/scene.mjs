globalThis.Image=class{}
globalThis.self=globalThis
globalThis.createImageBitmap=async blob=>{let bytes=await blob.arrayBuffer();let v=new DataView(bytes);if(v.getUint16(0)===65496)return {width:1024,height:1024};if(v.getUint32(0)!==0x89504e47)throw Error('Invalid PNG');return {width:v.getUint32(16),height:v.getUint32(20)}}
import fs from 'node:fs'
import {fileURLToPath} from 'node:url';process.chdir(fileURLToPath(new URL('../web/',import.meta.url)))
import * as Base from '../web/three.module.min.js'
import {GLTFLoader as Loader} from '../web/GLTFLoader.js'
const T={...Base,TextureLoader:class{load(){return {}}},WebGLRenderer:class{domElement=elem();shadowMap={};setPixelRatio(){}setSize(){}render(){}}}
class GLTFLoader extends Loader {load(url,ok){const b=fs.readFileSync('temple.glb');this.parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'',ok,console.error)}}
class OrbitControls {target=new T.Vector3();addEventListener(){}update(){}}
const listeners={},key=k=>({key:k,target:{}})
let raf,clock=0
function requestAnimationFrame(f){raf=f;return 1}
function cancelAnimationFrame(){raf=null}
function Option(text,value){this.text=text;this.value=value}
const history={},window={addEventListener(t,f){(listeners[t]??=[]).push(f)},fallback(e){throw e}},location={hash:''}
const fetch=async path=>({json:()=>JSON.parse(fs.readFileSync(path.split('?')[0]))})
const fields={}
function elem(){return {clientWidth:1280,clientHeight:800,get firstElementChild(){return this._k??=elem()},offsetWidth:40,getBoundingClientRect:()=>({left:0,top:0,width:140,height:140}),setPointerCapture(){},add(o){this.value??=o.value},classList:{toggle(){},add(){},remove(){}},addEventListener(){},setAttribute(){},style:{}}}
const cv={getContext:()=>new Proxy({},{get:()=>()=>{}}),cloneNode:()=>cv};const document={addEventListener(){},createElement:()=>cv,querySelector:elem,querySelectorAll:()=>[],getElementById:k=>fields[k]??=elem(),body:elem()}
const devicePixelRatio=1
class ResizeObserver{constructor(f){this.f=f}observe(){this.f()}}
let code=['surfaces.js','measure.js','roads.js','land.js','inner.js','buildings.js','destinations.js','collision.js','fleet.js','gallery.js','paths.js','festival.js','toran.js','visitor.js','walk.js','app.js'].map(k=>fs.readFileSync(k,'utf8').replace(/^import .*$/gm,'').replaceAll('export const','const').replace('export let','let').replaceAll('export function','function')).join('\n')
const setupMap=()=>{}
eval(code.replace('function walking(', 'function walking(').replace('const $=id=>','const allowed=accessible,floor=elevation;const $=id=>')+`;
const allowed=accessible,floor=elevation
const deadline=performance.now()+30000
function checkScene(){
 if(!gate||!byId("load").hidden||Object.keys(layerMeshes).length!==5){
  if(performance.now()>deadline)throw Error("Model or scene layers did not load within 30 seconds")
  return setTimeout(checkScene,50)
 }
for(const k of [-1,1]){for(let x=104;x<=128;x++)for(let y=38;y<54;y++)if(freeStep(x,k*y)||allowed(x,k*y))throw Error('annex');for(let x=101;x<=128;x++)if(!allowed(x,k*34))throw Error('turn '+x)}
 console.log('metal',mats.innergold.color.getHexString(),mats.innersilver.color.getHexString(),mats.innerbrass.color.getHexString())
 console.log('palette',mats.garden.color.getHexString(),mats.dry.color.getHexString(),mats.stone.color.getHexString(),mats.finial.color.getHexString())
 s.updateMatrixWorld(true)
const panels=[]
s.traverse(m=>{if(m.geometry?.type==='PlaneGeometry'&&m.material.map?.isCanvasTexture)panels.push(m)})
console.log('paintings',panels.length)
const solids=[]
s.traverse(m=>{if(!m.isMesh||m.isInstancedMesh||panels.includes(m))return
const a=m.geometry.attributes.position;if(!a)return
const v=new T.Vector3()
for(let i=0;i<a.count-2;i+=3){
 let box=new T.Box3()
 for(let j=0;j<3;j++)box.expandByPoint(v.fromBufferAttribute(a,i+j).applyMatrix4(m.matrixWorld))
 if(box.max.y>2.65&&box.min.y<5.03)solids.push([box,m.material.name])
}})
for(const panel of panels){
 let b=new T.Box3().setFromObject(panel),v=new T.Vector3(),p=panel.position
 const hits=new Set()
 const inv=panel.matrixWorld.clone().invert()
 for(const [box,name] of solids)if(box.intersectsBox(b)){
 let t=box.clone().applyMatrix4(inv)
 if(t.max.z>0&&t.min.z<.001&&t.max.y>-.99&&t.min.y<.99&&t.min.x<panel.geometry.parameters.width/2-.12&&t.max.x>-.5*panel.geometry.parameters.width+.12)hits.add(name)}
 if(hits.size)console.log('possible',p.x,-p.z,...hits)
}
for(const k of [-1,1]){
for(const [a,b,y,d] of [[-17,101,51,0],[-51,51,-17,1],[34,51,101,1],[0,34,125,1],[0,51,80,1],[16,51,10.5,1]]){
let bad=[]
for(let i=a;i<=b;i+=.25)if(!(d?allowed(y,i*k):allowed(i,y*k)))bad.push(i)
if(bad.length)throw Error(k,y,bad.slice(0,24),bad.length)
}}
 // R28: a full parikrama inside the temple, and no path on the old outside plinth.
 const loop=[[8,1.4],[8,6.4],[-5.2,6.4],[-5.2,-6.4],[8,-6.4],[8,-1.4]]
 for(let i=1;i<loop.length;i++)for(let t=0;t<=1;t+=.004){const x=loop[i-1][0]+(loop[i][0]-loop[i-1][0])*t,y=loop[i-1][1]+(loop[i][1]-loop[i-1][1])*t;if(!allowed(x,y)||!freeStep(x,y))throw Error('parikrama '+x.toFixed(2)+' '+y.toFixed(2))}
 for(const [x,y] of [[-11,0],[-11,8],[0,10.8],[0,-10.8]])if(allowed(x,y))throw Error('outside parikrama')
 for(let id of ['night','day','night'])byId(id).onclick()
 byId('walk').onclick()
 if(gate.visible)throw Error('gate')
 console.log('start',stroll.man.position.toArray(),stroll.allowed(207,54))
 for(let x=10;x<218;x+=.1)if(!stroll.allowed(x,0))throw Error('gap')
 for(let name of ['E-rides','Covered approach','Entrance','Garden','Side corridor','Temple approach','Outer dome','Mandap','Right gate','Left gate','Right passage','Left passage','Side exit','North shrine','South shrine','Round junction','Parking','Dharamshala road','Gate hall','North arcade','South arcade','Rear gallery']){
 byId('spawn').value=name;byId('spawn').blur=()=>{};byId('spawn').onchange()
 byId('follow').onclick()
 clock=clock||performance.now();for(let i=0;i<6500;i++){clock+=50;raf(clock);if(byId('follow').textContent==='Auto walk')break}
 console.log('end',stroll.man.position.toArray())
 if(stroll.man.position.x>10.2)throw Error(name)}
 stroll.go('E-rides')
 byId('ride').onclick();raf(clock+=40)
 if(byId('ride').textContent!=='Dismount')throw Error('ride')
 byId('ride').onclick()
 stroll.go('Garden')
 for(const id of ['free','run','sit','sit']){byId(id).onclick();raf(clock+=40)}
 if(byId('sit').textContent!=='Sit'||byId('run').textContent!=='Walk')throw Error('pose')
 for(const [x,y] of [[146,2.55],[113,43],[125,-50],[43,53.04]])if(freeStep(x,y))throw Error('free collision')
 byId('return').onclick();if(!gate.visible||stroll.man.visible)throw Error('return')
 console.log('OK')
}
checkScene()`)
