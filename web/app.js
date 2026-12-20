import {registerBox} from './collision.js?r30'
import {views} from './destinations.js?r30'
import {gallery} from './gallery.js?r30'
import {passages,elevation} from './paths.js?r30'
import * as T from './three.module.min.js'
import {OrbitControls} from './OrbitControls.js'
import {GLTFLoader} from './GLTFLoader.js'
import {walking} from './walk.js?r30'
import {festival} from './festival.js?r30'
const byId=id=>document.getElementById(id),stage=byId('stage'),note=byId('note'),place=byId('place')
let stroll,gate
const s=new T.Scene,c=new T.PerspectiveCamera(43,1,.08,24000),r=new T.WebGLRenderer({canvas:document.querySelector('canvas'),logarithmicDepthBuffer:true,antialias:true,alpha:true}),o=new OrbitControls(c,r.domElement)
r.setPixelRatio(Math.min(devicePixelRatio,1.75));o.maxPolarAngle=Math.PI*.96;o.minDistance=.35;o.maxDistance=5000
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
 if(stroll?.man.visible)return
 limitView();sky.position.copy(c.position);r.render(s,c)
}
o.addEventListener('change',render)
let current=24
const slug=n=>n.toLowerCase().replaceAll(' ','-')
const fromHash=()=>{let j=views.findIndex(v=>slug(v[0])===location.hash.slice(1));return j<0||j===23?17:j}
current=fromHash()

for(let j of [17,3,5,46,8,47,4,13,50,51,52,24,25]){
 place.add(new Option(({17:'Temple approach',3:'Full complex',11:'Sanctum',24:'Darshan'})[j]||views[j][0],j))
}
place.onchange=()=>{const j=+place.value;history.replaceState(null,'','#'+slug(views[j][0]));view(j);place.blur()}
window.onhashchange=()=>{stroll.exit();view(fromHash())}
function view(j){
 current=j;place.value=j;
 if(place.value===''){const extra=new Option(views[j][0],j);extra.hidden=true;place.add(extra);place.value=j}
 note.textContent='Drag to orbit · Scroll or pinch to zoom'
let [n,x,y,z,l,a,b]=views[j];a-=.06981;o.target.set(.99756*x+.06976*y,z,.06976*x-.99756*y);c.fov=(views[j][7]||43)+(j>=11&&c.aspect<1?11:0);if(j===24)c.fov=Math.max(41,2*Math.atan(.317/c.aspect)*180/Math.PI);c.updateProjectionMatrix();if(j<11||j===16||j===21||j===26||j===32||j===35)l*=Math.max(1,Math.min(1.95,(j===9||j===21?1.24:j<3?1.03:.88)/c.aspect));if(j>=28&&j<=30)l=[3000,1000,340][j-28]/(2*Math.tan(c.fov*Math.PI/360)*Math.max(1,c.aspect));c.position.copy(o.target).add(new T.Vector3(Math.cos(a)*Math.cos(b),Math.sin(b),-Math.sin(a)*Math.cos(b)).multiplyScalar(l));o.update();render()}
document.querySelectorAll('#tools button').forEach((el,j)=>el.onclick=()=>{if(j===2)return view(current);c.position.sub(o.target).multiplyScalar(j?1.3:.77).add(o.target);o.update()})
const fest=festival(T,s)
passages(T,s,fest)
gallery(s,fest,render)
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

// Cast concrete carriageways. Keep the surveyed endpoints and leave junctions unpainted.
function finishRoads(rows){
 const marks=[]
 for(const row of rows){
  const [x,y,z,w,d,h,t,color]=row
  if(!['bcb6ac','c1b9af','b8b5a9'].includes(color)||h>.25||d<3)continue
  row[7]=color==='b8b5a9'?'c9c1b4':'adaaa4'
  if(w<17||w<d*2||Math.hypot(x,y)>1050)continue
  const c=Math.cos(t),s=Math.sin(t),top=z+h/2+.009
  function strip(u,v,l,b,col){
   marks.push([x+c*u-s*v,y+s*u+c*v,top,l,b,.008,t,col])
  }
  for(const side of [-1,1])strip(0,side*(d/2-.24),w-10,.105,'eee9d9')
  for(let u=7;u<w-6;u+=6){
   if(d>=5.8)strip(u-w/2,0,2.4,.115,'f6f2df')
   strip(u-w/2-1.8,0,.032,d-.65,'918e86')
  }
 }
 rows.push(...marks)
}
const layerMeshes={}
const reliefColors={d9aa8d:'dfb59f',efc6a5:'edc7b0',ac7964:'ba8775',d2c3a4:'deb39e',ac9679:'c49581',d6c09c:'e7bea8'}
const stonePalette={creamEdge:0xf5d294,creamDrum:0xffefce,stone:0xdfb59f,sand:0xdfb59f,arch:0xeac0a9,rib:0xca9884,plinth:0xe2b49d,trim:0xeec9b1,boss:0xe9baa2,terrace:0xd5aa96,link:0xd7a993,joint:0xa77969,cover:0xdfb59f,roundroof:0xffe6b8,ivory:0xeac2ad,grille:0xbc8972,entryGate:0xbc8972,edge:0xd0a28a,gold:0xe5b599,brass:0xcc9880}

const ground=new T.Mesh(new T.PlaneGeometry(60000,60000),new T.MeshStandardMaterial({color:0x799559,roughness:1}))
ground.rotation.x=-Math.PI/2;ground.position.y=-.16;ground.receiveShadow=true;s.add(ground)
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
 fetch(k+'.json?r21').then(res=>res.json()).then(rows=>{
  rows=rows.filter(([X,Y,z,w,d,h,t,color])=>{
   const x=.997564*X-.069756*Y,y=.069756*X+.997564*Y
   if(k==='corridor'&&color==='bc8872')return false
   if(x>66&&x<109&&y>135&&y<166){
    if(k==='plants'||k==='crowns'||k==='corridor')return false
    if(k==='town'&&['d2c3a4','ac9679','617c3c','d7c9b5','725338'].includes(color))return false
   }
   return true
  })
  if(k==='town')finishRoads(rows)
  const geo=k==='crowns'?new T.CylinderGeometry(.5,.5,1,12):k==='plants'?new T.IcosahedronGeometry(1,1):new T.BoxGeometry()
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
  fest.wash(mesh.material);mesh.receiveShadow=true;mesh.castShadow=true;s.add(mesh);layerMeshes[k]=mesh;if(permanent){r.shadowMap.needsUpdate=true;render()}else setLayer(k)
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
if([1088,1089].includes(id)||id>=4245&&id<=4313||id>=4322&&id<=4390||id>=1647&&id<=1710&&(id-1647)%7===0)return
if(['stone1298','stone1092'].includes(m.name))return
let col=m.material.name;if(id>=1584&&id<=1643)col=id>1600||id===1585?'creamEdge':'creamDrum';
if(id>=3720&&id<=6582&&['gold','brass','silver','ivory'].includes(col))col='inner'+col
if(col==='gold'&&id>=6583&&id<=8458)col='finial';if(col==='grille'&&Number(m.name.slice(6))>=2394&&Number(m.name.slice(6))<=2474)col='entryGate'
if(col==='tile')m.material.color.setRGB(.65,.8,1)
if(!mats[col]){let material=mats[col]=m.material.clone();if(col!=='murti'){material.metalness*=.66;
if(['silver','rail'].includes(col))material.roughness=.36
if(col.startsWith('inner')){
 material.metalness=col==='innerivory'?0:.35;material.roughness=.32
 if(col==='innersilver')material.color.setHex(0xe4e8f0)
 if(col==='innergold'||col==='innerbrass')material.color.setHex(col==='innergold'?0xffc443:0xd79a32)
}
if(col==='finial'){material.color.setHex(0xffbe38);material.roughness=.26;material.metalness=.45}
const lawn=col==='dry'||col==='garden'
if(col.startsWith('cream'))material.emissive.setHex(0x423622)
if(lawn||stonePalette[col]){
 material.color.setHex(lawn?0x499434:stonePalette[col]);material.metalness=0;material.roughness=.82
 material.userData.relief=lawn?'grass':'stone'
}}}
let geo=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();geo.applyMatrix4(m.matrixWorld);let lift=0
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
if(lift)geo.translate(0,lift,0);
(groups[col]??=[]).push(geo.attributes.position.array);if(geo.attributes.uv)(uvs[col]??=[]).push(geo.attributes.uv.array)})
for(let col in groups){let ar=groups[col],v=new Float32Array(ar.reduce((n,a)=>n+a.length,0)),k=0;for(let a of ar){v.set(a,k);k+=a.length}let geo=new T.BufferGeometry;geo.setAttribute('position',new T.BufferAttribute(v,3));if(uvs[col]){
const uv=new Float32Array(v.length/3*2);let start=0
for(const a of uvs[col]){uv.set(a,start);start+=a.length}
geo.setAttribute('uv',new T.BufferAttribute(uv,2));delete uvs[col]
if(col!=='murti'&&!mats[col].normalMap){mats[col].bumpMap=mats[col].map;mats[col].bumpScale=0.04}
}
geo.computeVertexNormals();const part=new T.Mesh(geo,mats[col]);part.castShadow=part.receiveShadow=col!=='murti';if(col==="entryGate")gate=part;if(col!=="murti")fest.wash(part.material);s.add(part)}
for(let key in groups)delete groups[key];byId("load").hidden=true;byId("map").disabled=byId("walk").disabled=false;shade();note.textContent='Drag to orbit · Pinch to zoom · Two fingers to pan';view(current)
},undefined,window.fallback)


new ResizeObserver(()=>{c.aspect=stage.clientWidth/stage.clientHeight;r.setSize(stage.clientWidth,stage.clientHeight,false);c.updateProjectionMatrix();if(!stroll.man.visible)view(current)}).observe(stage)
