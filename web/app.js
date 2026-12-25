import {registerBox} from './collision.js?r41'
import {views} from './destinations.js?r41'
import {gallery} from './gallery.js?r41'
import {passages,elevation} from './paths.js?r41'
import * as T from './three.module.min.js'
import {OrbitControls} from './OrbitControls.js'
import {GLTFLoader} from './GLTFLoader.js'
import {walking} from './walk.js?r41'
import {festival} from './festival.js?r41'
import {skinned,skinOf,weathered} from './surfaces.js?r41'
import {interior,spires,taper} from './inner.js?r41'
import {land} from './land.js?r41'
import {corrected,out,inCourt} from './measure.js?r41'
import {roads,SHIFT} from './roads.js?r41'
import {buildings,fittings,clearOf} from './buildings.js?r41'
import {toranDwar,toranFootprints} from './toran.js?r41'
const byId=id=>document.getElementById(id),stage=byId('stage'),note=byId('note'),place=byId('place')
let stroll,gate
const s=new T.Scene,c=new T.PerspectiveCamera(43,1,.08,24000),r=new T.WebGLRenderer({canvas:document.querySelector('canvas'),logarithmicDepthBuffer:true,antialias:true,alpha:true}),o=new OrbitControls(c,r.domElement)
r.setPixelRatio(Math.min(devicePixelRatio,1.75));o.maxPolarAngle=Math.PI*.96;o.minDistance=.35;o.maxDistance=5000
// R26: move freely to any place: pan along the ground (right-drag, two fingers, or arrow/WASD keys),
// zoom toward the pointer, and double-click or double-tap the ground to fly there.
o.screenSpacePanning=false;o.zoomToCursor=true;o.keyPanSpeed=28
// Keep interactive camera positions above the ground, including after OrbitControls pans.
function limitView(){
 if(current===23){o.maxDistance=1;return}
 const p=c.position,t=o.target
 const half=Math.tan(c.fov*Math.PI/360)*Math.max(1,c.aspect)
 const max=1500/half
 o.maxDistance=max
 const delta=p.clone().sub(t)
 let distance=Math.min(max,delta.length())
 if(!distance)return
 const scale=distance/max
 const reach=1150*(1-T.MathUtils.smoothstep(scale,.57,1))
 t.x=T.MathUtils.clamp(t.x,-reach,reach);t.z=T.MathUtils.clamp(t.z,-reach,reach)
 t.y=T.MathUtils.clamp(t.y,0,Math.min(150,reach))
 const sph=new T.Spherical().setFromVector3(delta)
 sph.radius=distance
 const ceiling=Math.acos(T.MathUtils.clamp((.65-t.y)/distance,-1,1))
 const tilt=(1-T.MathUtils.smoothstep(scale,.46,1))*Math.PI
 sph.phi=Math.max(.00001,Math.min(ceiling,tilt,sph.phi))
 p.copy(t).add(delta.setFromSpherical(sph))
 p.y=Math.max(.65,p.y)
 c.lookAt(t)
 const near=Math.max(.06,Math.min(45,p.y*.025))
 if(c.near!==near){c.near=near;c.updateProjectionMatrix()}
}

function render(){
 if(new URLSearchParams(location.search).has('drawing'))return
 if(stroll?.man.visible)return
 limitView();sky.position.copy(c.position);r.render(s,c)
}
o.addEventListener('change',render)
{const held=new Set(),move=()=>{if(!held.size||stroll?.man.visible)return;const d=c.position.clone().sub(o.target),k=Math.max(.6,d.length()*.012),f=new T.Vector3(-d.x,0,-d.z).normalize(),side=new T.Vector3(-f.z,0,f.x),m=new T.Vector3()
 if(held.has('w')||held.has('arrowup'))m.add(f);if(held.has('s')||held.has('arrowdown'))m.sub(f);if(held.has('d')||held.has('arrowright'))m.add(side);if(held.has('a')||held.has('arrowleft'))m.sub(side)
 if(m.lengthSq()){m.normalize().multiplyScalar(k);o.target.add(m);c.position.add(m);o.update()}requestAnimationFrame(move)}
 globalThis.addEventListener?.('keydown',e=>{if(stroll?.man.visible)return;if(/input|select|textarea/i.test(e.target.tagName)||e.metaKey||e.ctrlKey)return;const k=e.key.toLowerCase();if(!['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k))return;e.preventDefault();if(!held.size){held.add(k);move()}else held.add(k)})
 globalThis.addEventListener?.('keyup',e=>held.delete(e.key.toLowerCase()));globalThis.addEventListener?.('blur',()=>held.clear())
 const fly=(x,y)=>{if(stroll?.man.visible)return;const rc=new T.Raycaster(),ndc=new T.Vector2(x/innerWidth*2-1,-(y/innerHeight)*2+1);rc.setFromCamera(ndc,c)
  const hit=rc.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),new T.Vector3());if(!hit)return
  const from=o.target.clone(),off=c.position.clone().sub(o.target),L0=off.length(),dist=Math.min(L0,90),dir=off.clone().normalize(),to=hit,t0=performance.now()
  const step=n=>{const k=Math.min(1,(n-t0)/650),e=k*k*(3-2*k);o.target.lerpVectors(from,to,e);c.position.copy(o.target).addScaledVector(dir,L0*(1-e)+dist*e);o.update();if(k<1)requestAnimationFrame(step)}
  requestAnimationFrame(step)}
 r.domElement.addEventListener?.('dblclick',e=>fly(e.clientX,e.clientY))
 let lastTap=0;r.domElement.addEventListener?.('touchend',e=>{if(e.touches.length||e.changedTouches.length!==1)return;const n=performance.now(),t=e.changedTouches[0];if(n-lastTap<320)fly(t.clientX,t.clientY);lastTap=n})}
let current=24
const slug=n=>n.toLowerCase().replaceAll(' ','-')
const fromHash=()=>{let j=views.findIndex(v=>slug(v[0])===location.hash.slice(1));return j<0||j===23?17:j}
current=fromHash()

for(let j of [17,3,5,57,8,58,4,13,61,62,64,63,24,31,65,32,37,66,67,68,69,25]){
 place.add(new Option(({17:'Temple approach',3:'Full complex',11:'Sanctum',24:'Darshan'})[j]||views[j][0],j))
}
{const g=document.createElement('optgroup');if(g.append){g.label='Review places';const s0=views.findIndex(v=>v[0]==='Toran Dwar');views.forEach((v,j)=>{if(j>=s0&&j<s0+11)g.append(new Option(v[0],j))});place.append(g)}}
place.onchange=()=>{const j=+place.value;history.replaceState(null,'','#'+slug(views[j][0]));view(j);place.blur()}
window.onhashchange=()=>{stroll.exit();view(fromHash())}
function view(j){
 current=j;place.value=j;
 if(place.value===''){const extra=new Option(views[j][0],j);extra.hidden=true;place.add(extra);place.value=j}
 note.textContent='Drag to orbit · Right-drag, two fingers or W A S D to move · Scroll to zoom · Double-click to fly there'
let [n,x,y,z,l,a,b]=views[j];a-=.06981;o.target.set(.99756*x+.06976*y,z,.06976*x-.99756*y);c.fov=(views[j][7]||43)+(j>=11&&c.aspect<1?11:0);if(j===24)c.fov=Math.max(41,2*Math.atan(.317/c.aspect)*180/Math.PI);c.updateProjectionMatrix();if(j<11||j===16||j===21||j===26||j===32||j===35)l*=Math.max(1,Math.min(1.95,(j===9||j===21?1.24:j<3?1.03:.88)/c.aspect));if(j>=28&&j<=30)l=[3000,1000,340][j-28]/(2*Math.tan(c.fov*Math.PI/360)*Math.max(1,c.aspect));c.position.copy(o.target).add(new T.Vector3(Math.cos(a)*Math.cos(b),Math.sin(b),-Math.sin(a)*Math.cos(b)).multiplyScalar(l));o.update();render()}
document.querySelectorAll('#tools button').forEach((el,j)=>el.onclick=()=>{if(j===2)return view(current);c.position.sub(o.target).multiplyScalar(j?1.3:.77).add(o.target);o.update()})
const fest=festival(T,s)
passages(T,s,fest)
// Toran Dwar across the two carriageways, central pier on the median (R24, zoom 21 satellite view). Satellite frame (-227,138.3).
const toranAt={x:-227+SHIFT[0],z:-138.3-SHIFT[1],angle:1.4155,span:22}
toranDwar(T,s,fest,toranAt)
for(const f of toranFootprints(toranAt)){const X=f.x,Y=-f.z;registerBox(.997564*X-.069756*Y,.069756*X+.997564*Y,f.w,f.d,(f.angle??0)+Math.PI/45)}
gallery(s,fest,render)
interior(T,s,fest);spires(T,s,fest)
const built=buildings();fittings(T,s,built)
s.add(new T.HemisphereLight(0xfff9ed,0xb2a493,1.65));let sun=new T.DirectionalLight(0xfff4da,2.2);sun.position.set(80,100,65);s.add(sun)
sun.target.position.set(81,0,5.66);sun.position.set(161,100,70);s.add(sun.target)
Object.assign(sun.shadow.camera,{left:-130,right:130,top:130,bottom:-130,near:1,far:330})
sun.shadow.camera.updateProjectionMatrix()
sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.00016;sun.shadow.normalBias=.045
r.shadowMap.type=T.PCFShadowMap;r.shadowMap.autoUpdate=false
function shade(){
 sun.castShadow=r.shadowMap.enabled=true
 r.shadowMap.needsUpdate=true
 for(const mat of Object.values(mats))mat.needsUpdate=true
 render()
}
const groups={},mats={},uvs={}
const accent=[]
for(let [x,y,z,color,w] of [[41,0,7.9,0x35ff43,83],[41,3,3.6,0xff008f,78],[41,-3,3.6,0xec00ff,78],[39,0,4,0x9900ff,42]]){
 const light=new T.PointLight(color,w,10);light.position.set(.99756*x+.06976*y,z,.06976*x-.99756*y);light.visible=false;accent.push(light);s.add(light)
}

function lighting(on){
 fest.set(on)
 for(const l of accent)l.visible=on
 sun.intensity=on?.19:2.2;sun.color.setHex(on?0x9badff:0xfff4da)
 s.children.find(l=>l.isHemisphereLight).intensity=on?.43:1.65
 sky.material.uniforms.top.value.setHex(on?0x030719:0x609bce)
 sky.material.uniforms.low.value.setHex(on?0x243256:0xeee7d9)
 for(const id of ['day','night']){
  const selected=on===(id==='night');byId(id).classList.toggle('on',selected);byId(id).setAttribute('aria-pressed',selected)
 }
 render()
}
byId('day').onclick=()=>lighting(false);byId('night').onclick=()=>lighting(true)

for(let [x,y,z,p] of [[5,1,5,22],[5,-2,4,17],[15,0,6,32],[41,0,6,32]]){
 const lamp=new T.PointLight(0xffefd3,p,10);lamp.position.set(.99756*x+.06976*y,z,.06976*x-.99756*y);s.add(lamp)
}

// Cast concrete carriageways. No painted lines: the photographs show bare slabs. Joints come from surfaces.js.
function finishRoads(rows){
 const marks=[]
 for(const row of rows){
  const [x,y,z,w,d,h,t,color]=row
  if(!['bcb6ac','c1b9af','b8b5a9'].includes(color)||h>.25||d<3)continue
  row[7]=color==='b8b5a9'?'c9c1b4':'bcb3a3'
 }
 rows.push(...marks)
}
// Uneven leaf mass instead of a smooth ball.
function foliage(){
 const g=new T.IcosahedronGeometry(1,2),a=g.attributes.position,v=new T.Vector3()
 for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i);const n=Math.sin(v.x*7.1+v.y*3.3)*Math.sin(v.y*6.7+v.z*4.1)*Math.sin(v.z*7.9+v.x*2.7);v.multiplyScalar(1+.24*n+.06*Math.sin(23*v.x+17*v.y+19*v.z));a.setXYZ(i,v.x,v.y,v.z);v.normalize();g.attributes.normal.setXYZ(i,v.x,v.y,v.z)}
 return g
}
const layerMeshes={}
const reliefColors={d9aa8d:'dfb59f',efc6a5:'edc7b0',ac7964:'ba8775',d2c3a4:'deb39e',ac9679:'c49581',d6c09c:'e7bea8'}
const stonePalette={creamEdge:0xf5d294,creamDrum:0xffefce,stone:0xd9b69c,sand:0xdbb99f,arch:0xe3c2a8,rib:0xc69d85,plinth:0xd9b297,trim:0xe8ccb2,boss:0xe0ba9f,terrace:0xcfa990,link:0xd2a98f,joint:0xa07a67,cover:0xd9b69c,roundroof:0xffe6b8,ivory:0xeac2ad,grille:0xbc8972,entryGate:0xbc8972,edge:0xd0a28a,gold:0xe5b599,brass:0xcc9880}

const ground=new T.Mesh(new T.PlaneGeometry(60000,60000),new T.MeshStandardMaterial({color:0xc2ae88,roughness:1})   /* R26: dusty ground as on the satellite */)
ground.rotation.x=-Math.PI/2;ground.position.y=-.16;ground.receiveShadow=true;s.add(ground)
weathered(T,ground.material,'soil');land(T,s,ground.material,()=>{r.shadowMap.needsUpdate=true;render()})
roads(T,s,fest,()=>{r.shadowMap.needsUpdate=true;render()})
s.fog=null
const sky=new T.Mesh(new T.SphereGeometry(19000,40,24),new T.ShaderMaterial({
side:T.BackSide,depthWrite:false,uniforms:{top:{value:new T.Color(0x609bce)},low:{value:new T.Color(0xeee7d9)}},
vertexShader:'varying vec3 direction;void main(){direction=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:'varying vec3 direction;uniform vec3 top,low;void main(){vec3 d=normalize(direction); float h=smoothstep(-.04,.68,d.y);float a=max(dot(d,normalize(vec3(.8,1.,.65))),0.);gl_FragColor=vec4(mix(low,top,sqrt(h))+smoothstep(.1,.42,top.b)*vec3(.45,.36,.20)*pow(a,16.)+smoothstep(.1,.42,top.b)*vec3(1.)*pow(a,800.),1.);\n#include <colorspace_fragment>\n}'
}))
sky.renderOrder=-10;s.add(sky)
function setLayer(k){
 if(layerMeshes[k])layerMeshes[k].visible=true
 r.shadowMap.needsUpdate=true;render()
}
for(const k of ['town','plants','details','corridor','crowns']){
 const permanent=['corridor','crowns'].includes(k)
 const outside=(x,y)=>{const u=.997564*x-.069756*y,v=.069756*x+.997564*y;return u>202||Math.abs(v)>58&&!(u>5&&u<17&&v<66)}
 fetch(k+'.json?r41').then(res=>res.json()).then(rows=>{
  rows=rows.filter(([X,Y,z,w,d,h,t,color])=>{
   const x=.997564*X-.069756*Y,y=.069756*X+.997564*Y
   if(k==='corridor'&&color==='bc8872')return false
   return true
  })
  if(k!=='town')for(const q of rows)if(outside(q[0],q[1])){q[0]+=SHIFT[0];q[1]+=SHIFT[1];q[2]-=.31}   // the covered approach belongs to the town
   else{const u=.997564*q[0]-.069756*q[1],v=.069756*q[0]+.997564*q[1];if(u>150&&inCourt(v)){const n=out(u);if(q[3]>3&&u<178)q[3]*=1.464;q[0]=.997564*n+.069756*v;q[1]=.997564*v-.069756*n}}
  if(k!=='town')rows=rows.filter(([X,Y])=>!(X>205&&X<245&&Y>-16&&Y<4))
  if(k==='plants')rows=rows.filter(([X,Y])=>{const u=.997564*X-.069756*Y,v=.069756*X+.997564*Y;return !(u>205&&u<250&&Math.abs(v)<8)})   // the way from the gate across the approach is open
  let source=[]
  if(k==='town'){rows=rows.filter(clearOf);for(const q of rows)if(q[7]==='e8b15a')q[7]='dbb99f';rows.push(...built.rows);source=rows.map(q=>q[7]);finishRoads(rows)}
  const geo=k==='crowns'?new T.CylinderGeometry(.5,.5,1,12):k==='plants'?foliage():new T.BoxGeometry()
  const mesh=new T.InstancedMesh(geo,new T.MeshStandardMaterial({roughness:.91}),rows.length)
  const obj=new T.Object3D()
  rows.forEach(([x,y,z,w,d,h,t,color],i)=>{
   const u=.997564*x-.069756*y,v=Math.abs(.069756*x+.997564*y)
   if((k==='corridor'||k==='crowns')&&u<133&&v<57&&color!=='c9bfb0'){
    if(z<.38&&w<=1&&d<=1)z+=1.43
    else z+=.86
   }
   if((k==='plants'||k==='details')&&u<132&&v<54)z+=.87
   if((k==='town'||k==='corridor')&&h>.65){
    const signed=.069756*x+.997564*y,base=elevation(u,signed)
    if(z-h/2<base+1.25&&z+h/2>base+.38)registerBox(u,signed,w,d,t+Math.PI/45)
   }
   obj.position.set(x,z,-y);obj.rotation.y=t;obj.scale.set(w,h,d);obj.updateMatrix()
   mesh.setMatrixAt(i,obj.matrix);mesh.setColorAt(i,new T.Color('#'+(reliefColors[color]||color)))
  })
  fest.wash(mesh.material)
  if(k==='town'||k==='corridor')skinned(T,mesh,rows.map((q,i)=>q[8]??(k==='town'?i>=source.length?0:skinOf(q,source[i]):Math.max(q[3],q[4])>1.6?3:0)),i=>rows[i][2]-rows[i][5]/2>2)
  if(k==='plants')weathered(T,mesh.material,'leaf',true)
  mesh.receiveShadow=true;mesh.castShadow=true;s.add(mesh);layerMeshes[k]=mesh;if(permanent){r.shadowMap.needsUpdate=true;render()}else setLayer(k)
 }).catch(()=>{if(permanent)return window.fallback();note.textContent='Layer unavailable · '+k})
}
const hallLights=[]
for(const x of [1.67,14,41]){
 const lamp=new T.PointLight(0xffdda0,24,15);lamp.position.set(x,6,.0699*x);s.add(lamp);hallLights.push(lamp)
}

stroll=walking(T,s,c,o,r,sky,on=>{
 if(gate)gate.visible=!on
 r.shadowMap.needsUpdate=true
 if(!on)view(current)
})

window.visit={stroll,goView(j){stroll.exit();history.replaceState(null,'','#'+slug(views[j][0]));view(j)}}
const YASHODA=[[-24,186],[82,166],[97,130],[90,95],[25,98],[-24,104]]
function inYashoda(x,y){let c=false;for(let i=0,j=YASHODA.length-1;i<YASHODA.length;j=i++){const [x1,y1]=YASHODA[i],[x2,y2]=YASHODA[j];if((y1>y)!==(y2>y)&&x<x1+(y-y1)*(x2-x1)/(y2-y1))c=!c}return c}
new GLTFLoader().load('temple.glb?r21',g=>{
g.scene.updateMatrixWorld(true)
g.scene.traverse(m=>{if(!m.isMesh)return
const id=Number(m.name.replace(/^[a-z]+/i,""))
// Superseded wall piers cut through the painted bays. Keep the garden-facing row.
if([[1099,1155,4],[1306,1362,4],[1165,1185,4],[1371,1391,4],[1275,1281,2],[1481,1487,2]].some(([a,b,n])=>id>=a&&id<=b&&(id-a)%n===0))return
if([1095,1301,1159,1160,1365,1366,1249,1455,1516,1518,1520,1522,1224,1430,1226,1432,1238,1444,1240,1446].includes(id))return
if(id===1245||id===1451||id>=1250&&id<=1253||id>=1456&&id<=1459)return
if(id>=1537&&id<=1583&&id!==1560)return
if(id>=30&&id<=38||id>=3383&&id<=3387||id>=3552&&id<=3556||id>=3543&&id<=3550||id>=3712&&id<=3719)return
if(id>=2475&&id<=2493||id>=2495&&id<=2498)return   // R29: invented houses, curved path and yard slabs that buried the real roads
if([1533,1534,39,40,41,42,43,1295,1501,7742,7743,7744,8082,8083,8084,8422,8423,8424].includes(id)||[1088,1089].includes(id)||id>=4245&&id<=4313||id>=4322&&id<=4390||id>=1647&&id<=1710&&(id-1647)%7===0)return
if(['stone1298','stone1092'].includes(m.name))return
let col=m.material.name;if(id>=1584&&id<=1643)col=id>1600||id===1585?'creamEdge':'creamDrum';
if(id>=3720&&id<=6582&&['gold','brass','silver','ivory'].includes(col))col='inner'+col
if(col==='gold'&&id>=6583&&id<=8458)col='finial';if(col==='grille'&&Number(m.name.slice(6))>=2394&&Number(m.name.slice(6))<=2474)col='entryGate'
if(col==='tile')m.material.color.setRGB(.65,.8,1)
if(!mats[col]){let material=mats[col]=m.material.clone();if(col!=='murti'){material.metalness*=.66;
if(['silver','rail'].includes(col))material.roughness=.36
if(col.startsWith('inner')){
 material.metalness=col==='innerivory'?0:.3;material.roughness=col==='innerivory'?.8:.32
 if(col==='innerivory')material.color.setHex(0xe3c0a9)
 if(col==='innersilver')material.color.setHex(0xe4e8f0)
 if(col==='innergold'||col==='innerbrass')material.color.setHex(col==='innergold'?0xffc443:0xd79a32)
}
if(col==='finial'){material.color.setHex(0xffbe38);material.roughness=.26;material.metalness=.45}
const lawn=col==='dry'||col==='garden'
if(col.startsWith('cream'))material.emissive.setHex(0x423622)
if(lawn||stonePalette[col]){
 material.color.setHex(lawn?0x86a35c:stonePalette[col]);material.metalness=0;material.roughness=.82
 if(!lawn)material.userData.relief='stone';else material.map=null
 material.userData.weather=lawn?'grass':'stone'
}}}
let geo=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();geo.applyMatrix4(m.matrixWorld);let lift=0
if(id===0){const a=geo.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),y=-a.getZ(i),u=Math.max(-21.4,Math.min(132,.997564*x-.069756*y)),v=Math.max(-56.5,Math.min(56.5,.069756*x+.997564*y));a.setX(i,.997564*u+.069756*v);a.setZ(i,.069756*u-.997564*v)}}   // the yard ends at the temple wall
// R25: the old yard shells where Yashoda Vihar stands are replaced by its measured block in town.json.
geo.computeBoundingBox();{const b=geo.boundingBox,X=(b.min.x+b.max.x)/2,Y=-(b.min.z+b.max.z)/2;if(inYashoda(X,Y)){geo.dispose();return}}
if(id>=1535&&id<=1643)lift=1.5
else if(id===1||id>=2501&&id<=3381)lift=1.456
else if(id>=39&&id<=1089||id===1526||id===1527||id>=3720&&id<=8805||m.name.startsWith('Darshan_'))lift=.42
else if(id>=1090&&id<=1525||id>=3382&&id<=3719)lift=(id>=3382&&id<3479||id>=3551&&id<3648)?.7:.86
else if(id>=2&&id<=29)lift=col==='garden'||col==='dry'?.88:1.45
else if(id>=8806)lift=col==='check'||col==='marble'?1.45:.86
// Recess the shrine as a unit. Hold the rear face at -9 and preserve both domes.
const recess=2.93,axis=Math.PI/45
if(id===39){
 geo.rotateY(axis).translate(9,0,0).scale(1-recess/10,1,1).translate(-9,0,0).rotateY(-axis)
}else if(id>=40&&id<=44||id===1295||id===1501||id>=5445&&id<=6582||col==='murti'||m.name.startsWith('Darshan_')){
 geo.translate(-recess*Math.cos(axis),0,-recess*Math.sin(axis))
}
if(id>=6583&&id<=7776)taper(geo,0,0,0,12.2,34.9,.68)
else if(id>=7777&&id<=8116)taper(geo,0,5.2,-12,12.2,22.2,.72)
else if(id>=8117&&id<=8456)taper(geo,0,5.2,12,12.2,22.2,.72)
if(lift)geo.translate(0,lift,0);
for(const part of corrected(T,geo,id)){(groups[col]??=[]).push(part.attributes.position.array);if(part.attributes.uv)(uvs[col]??=[]).push(part.attributes.uv.array)}})
for(let col in groups){let ar=groups[col],v=new Float32Array(ar.reduce((n,a)=>n+a.length,0)),k=0;for(let a of ar){v.set(a,k);k+=a.length}let geo=new T.BufferGeometry;geo.setAttribute('position',new T.BufferAttribute(v,3));if(uvs[col]){
const uv=new Float32Array(v.length/3*2);let start=0
for(const a of uvs[col]){uv.set(a,start);start+=a.length}
geo.setAttribute('uv',new T.BufferAttribute(uv,2));delete uvs[col]
if(col!=='murti'&&!mats[col].normalMap){mats[col].bumpMap=mats[col].map;mats[col].bumpScale=0.04}
}
geo.computeVertexNormals();const part=new T.Mesh(geo,mats[col]);part.castShadow=part.receiveShadow=col!=='murti';if(col==="entryGate")gate=part;if(col!=="murti")fest.wash(part.material);{const w=part.material.userData.weather||(/^(leaf|juniper|olive)$/.test(col)?'leaf':col==='marble'?'marble':/^(paving|walk|court|apron)$/.test(col)?'concrete':col==='vip'?'paver':'');if(w)weathered(T,part.material,w);if(col==='marble'){part.material.color.setHex(0xf3efe6);part.material.map=part.material.bumpMap=part.material.normalMap=null}}s.add(part)}
for(let key in groups)delete groups[key];byId("load").hidden=true;byId("map").disabled=byId("walk").disabled=false;shade();note.textContent='Drag to orbit · Pinch to zoom · Two fingers to pan';view(current)
},undefined,window.fallback)


new ResizeObserver(()=>{c.aspect=stage.clientWidth/stage.clientHeight;r.setSize(stage.clientWidth,stage.clientHeight,false);c.updateProjectionMatrix();if(!stroll.man.visible)view(current)}).observe(stage)

function architect(){
 o.enabled=false
 r.shadowMap.enabled=false
 sky.visible=false
 s.background=new T.Color(0xf3efe5)
 const panel=document.createElement('section')
 document.body.append(panel)
 panel.id='drawing'
 panel.innerHTML=`<style>
 #drawing{position:fixed;inset:0;background:#fbf9f4;color:#1c3636;z-index:99999;display:flex;flex-direction:column;font:14px system-ui}
 #drawing nav{display:flex;align-items:center;gap:6px;padding:8px;flex-wrap:wrap;border-bottom:1px solid #ddd8ce}
 #drawing b{font: bold 19px Georgia;margin:0 auto 0 6px}
 #drawing :is(button,select,a){all:unset;cursor:pointer;font:600 13px system-ui;padding:8px 10px;border-radius:6px;background:#edeae2;color:#213839}
 #drawing :focus-visible{outline:2px solid blue}
 #drawing button[aria-pressed=true],#drawing .primary{background:#144845;color:white}
 #drawing canvas{position:static;flex:1;width:100%;height:0;min-height:0;touch-action:none;cursor:crosshair}
 #drawing small{padding:6px 12px;font-size:12px}
 #drawing input{width:34px;height:28px}
 @media(max-width:600px){#drawing nav{gap:3px;padding:4px}#drawing :is(button,select,a){padding:6px;font-size:12px}#drawing b{font-size:15px}}
 </style><nav><b>Sanwaliya Seth · Site review</b><select aria-label="Drawing"></select><button data-a="minus">−</button><button data-a="plus">+</button><button data-a="fit">Fit</button><button data-a="png" class="primary">Save PNG</button><button data-a="save">Save marks</button><button data-a="open">Load marks</button><a href="./">Exit</a></nav>
 <nav id="pen"><input type="color" aria-label="Ink color"><button data-a="undo">Undo</button><button data-a="redo">Redo</button></nav><canvas></canvas><small></small>`
 const pick=panel.querySelector('select'),ink=panel.querySelector('input'),pad=panel.querySelector('canvas'),ctx=pad.getContext('2d'),hint=panel.querySelector('small')
 const sheets=[
 ['Campus plan',90,0,262,146],['Wider site',0,100,1000,840],['Left elevation',90,25,262,65,1],['Right elevation',-90,25,262,65,-1],['Entrance elevation',0,25,158,65,2],['Rear elevation',0,25,158,65,-2],['Gate and roads',205,0,120,156],['Temple plan',23,0,96,65]]
 sheets.forEach(([name],i)=>pick.add(new Option(name,i)))
 const key='dham.site.r31',cam=new T.OrthographicCamera(),base=document.createElement('canvas')
 let marks=[],redo=[],draft,drag,tool,scale,X,Y,side,name
 try{marks=JSON.parse(localStorage.getItem(key)||'[]')}catch{}
 function save(){try{localStorage.setItem(key,JSON.stringify(marks))}catch{hint.textContent='Use Save marks to keep your work.'}}
 const pixel=([x,y])=>[pad.width/2+(x-X)*scale,pad.height/2-(y-Y)*scale]
 function draw(){
  ctx.drawImage(base,0,0)
  for(const m of draft?[...marks,draft]:marks){
   if(m.side!==side)continue
   const pts=m.pts.map(pixel),[x,y]=pts[0],[u,v]=pts.at(-1)
   ctx.beginPath();ctx.strokeStyle=ctx.fillStyle=m.color;ctx.lineWidth=5;ctx.lineJoin=ctx.lineCap='round'
   if(m.tool==='Box')ctx.rect(x,y,u-x,v-y)
   else if(m.tool==='Note'){
    ctx.font='bold 29px sans-serif';ctx.strokeStyle='white';ctx.strokeText(m.label,x,y);ctx.fillText(m.label,x,y);continue
   }else{
    ctx.moveTo(x,y);for(const p of pts)ctx.lineTo(...p)
    if(m.tool==='Boundary'){ctx.setLineDash([19,9])}
    if(m.tool==='Arrow'){let a=Math.atan2(v-y,u-x);for(let d of [-.5,.5]){ctx.moveTo(u,v);ctx.lineTo(u-24*Math.cos(a+d),v-24*Math.sin(a+d))}}
   }
   ctx.stroke();ctx.setLineDash([])
  }
  const w=pad.width,h=pad.height
  ctx.fillStyle='#123535ed';ctx.fillRect(0,h-78,w,78)
  ctx.fillStyle='#fff9eb';ctx.font='bold 26px Georgia';ctx.fillText('Sanwaliya Seth  /  '+name,20,h-29,w*.54)
  let d=10**Math.floor(Math.log10(w*.22/scale))
  while(d*2*scale<w*.22)d*=2
  ctx.font='22px sans-serif';ctx.fillText(+d.toFixed(3)+' m · model',w*.69,h-39);ctx.fillRect(w*.69,h-24,d*scale,5)
 }
 function renderSheet(){
  let a=pad.width/scale/2,b=pad.height/scale/2
  Object.assign(cam,{left:-a,right:a,top:b,bottom:-b,near:side?1000-(side===2?201:side===-2?22:57):1,far:side?1000+(side===2?22:side===-2?201:57):1100})
  cam.updateProjectionMatrix()
  const target=side?new T.Vector3(Math.abs(side)===1?X:0,Y,Math.abs(side)===2?-X:0):new T.Vector3(X,0,-Y)
  cam.up.set(0,side?1:0,side?0:-1)
  cam.position.copy(target).add(new T.Vector3(side===2?1000:side===-2?-1000:0,side?0:1000,Math.abs(side)===1?1000*side:0))
  cam.lookAt(target);cam.rotateOnWorldAxis(new T.Vector3(0,1,0),-Math.PI/45);cam.position.applyAxisAngle(new T.Vector3(0,1,0),-Math.PI/45)
  if(side)layerMeshes.town.visible=false
  r.render(s,cam);layerMeshes.town.visible=true
  base.getContext('2d').drawImage(r.domElement,0,0,pad.width,pad.height);draw()
 }
 function fit(){
  let w,h;[name,X,Y,w,h,side=0]=sheets[pick.selectedIndex]
  scale=Math.min(pad.width/w,(pad.height-82)/h);Y-=40/scale;renderSheet()
 }
 pick.selectedIndex=Math.max(0,Math.min(7,parseInt(new URLSearchParams(location.search).get('drawing'))||0))
 pick.onchange=fit
 function resize(){
  pad.width=base.width=pad.clientWidth*2;pad.height=base.height=Math.max(160,pad.clientHeight*2)
  r.setPixelRatio(2);r.setSize(pad.width/2,pad.height/2,false);fit()
 }
 new ResizeObserver(resize).observe(pad)
 const tools={Pan:'#144845',Boundary:'#f21d54',Road:'#007bff',Box:'#ff9500',Arrow:'#9229ef',Pen:'#00ffd0',Note:'#142c38'}
 for(const [label,color] of Object.entries(tools)){
  const el=document.createElement('button');el.textContent=label;el.style.borderBottom='4px solid '+color
  ink.before(el);el.onclick=()=>{
   tool=label;ink.value=color
   for(const b of panel.querySelectorAll('#pen button'))b.setAttribute('aria-pressed',b===el)
   hint.textContent=label==='Note'?'Tap to label a correction.':label==='Pan'?'Drag to pan · Scroll or use + / − to zoom · Marks stay on this device.':'Drag to draw · Change ink with the color swatch · Save marks to share all views.'
  }
  if(label==='Pan')el.click()
 }
 const at=e=>[X+(e.offsetX*2-pad.width/2)/scale,Y-(e.offsetY*2-pad.height/2)/scale]
 pad.onpointerdown=e=>{
  if(drag)return
  const p=at(e)
  if(tool==='Note'){
   const label=prompt('Correction note')
   if(label){marks.push({tool,label,side,color:ink.value,pts:[p]});redo=[];save();draw()}return
  }
  pad.setPointerCapture(e.pointerId);drag={p,id:e.pointerId}
  if(tool!=='Pan')draft={side,tool,color:ink.value,pts:[p,p]}
 }
 pad.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return
  const p=at(e)
  if(!draft){
   drag.delta=[drag.p[0]-p[0],drag.p[1]-p[1]]
   ctx.fillStyle='#f3efe5';ctx.fillRect(0,0,pad.width,pad.height)
   ctx.drawImage(base,-drag.delta[0]*scale,drag.delta[1]*scale);return
  }
  if(['Pen','Road'].includes(tool))draft.pts.push(p);else draft.pts[1]=p
  draw()
 }
 pad.onlostpointercapture=e=>{
  if(drag?.id!==e.pointerId)return
  if(draft){marks.push(draft);redo=[];save()}
  const delta=drag.delta;drag=draft=null
  if(delta){X+=delta[0];Y+=delta[1];renderSheet()}else draw()
 }
 function zoom(f,p=[X,Y]){
  let next=Math.max(.12,Math.min(900,scale*f))
  X=p[0]+(X-p[0])*scale/next;Y=p[1]+(Y-p[1])*scale/next;scale=next;renderSheet()
 }
 let timer,steps=0
 pad.onwheel=e=>{
  e.preventDefault();if(drag)return
  steps=Math.max(-5,Math.min(5,steps+Math.sign(-e.deltaY)))
  const p=at(e);clearTimeout(timer)
  timer=setTimeout(()=>{zoom(1.2**steps,p);steps=0},95)
 }
 function download(blob,file){
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=file;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
 }
 panel.onclick=async e=>{
  switch(e.target.dataset.a){
   case 'plus':zoom(1.4);return
   case 'minus':zoom(1/1.4);return
   case 'fit':fit();return
   case 'png':pad.toBlob(b=>download(b,name+'.png'));return
   case 'save':download(new Blob([JSON.stringify({model:'Dham31',marks})]),'site-marks.json');return
   case 'open':{
    let file=document.createElement('input');file.type='file';file.accept='.json'
    file.onchange=async()=>{try{
     const data=JSON.parse(await file.files[0].text())
     if(data.model!=='Dham31'||!data.marks.every(m=>m.pts.length&&m.pts.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite))))throw Error()
     if(!marks.length||confirm('Replace current marks with the saved set?')){marks=data.marks;redo=[];save();draw()}
    }catch{alert('Choose a site-marks.json file.')}}
    file.click();return
   }
   case 'undo':{const i=marks.findLastIndex(m=>m.side===side);if(i>=0)redo.push(...marks.splice(i,1));break}
   case 'redo':{const i=redo.findLastIndex(m=>m.side===side);if(i>=0)marks.push(...redo.splice(i,1));break}
   default:return
  }
  save();draw()
 }
}

if(new URLSearchParams(location.search).has('drawing')){
 byId('load').textContent='Preparing drawings…'
 const wait=setInterval(()=>{
  if(!byId('walk').disabled&&Object.keys(layerMeshes).length===5){clearInterval(wait);architect()}
 },150)
}
