// inner.js - R28: the parikrama inside the main temple, the silver front of the Garbhagriha, the gold mandap arches,
// and the shikhar's attached spires and crown. Temple-local metres: x along the axis, y across, z up.
// The corridor's width and finish are estimated; no photograph of it was found.
import {weathered} from './surfaces.js?r41'
import {STOREY} from './measure.js?r41'
let carveMaps
// Original repeating relief: lotus roundels between scroll bands. White on grey, tinted by each material.
function carved(T){
 if(carveMaps)return carveMaps
 const cv=document.createElement('canvas');cv.width=cv.height=512;const p=cv.getContext('2d')
 p.fillStyle='#dcdcdc';p.fillRect(0,0,512,512)
 const leaf=(x,y,a,b,r,c)=>{p.fillStyle=c;p.beginPath();p.ellipse(x,y,a,b,r,0,7);p.fill()}
 const lotus=(x,y,r)=>{leaf(x,y,r*1.12,r*1.12,0,'#c2c2c2');for(const [n,q,c] of [[12,.72,'#efefef'],[8,.45,'#ffffff']])for(let j=0;j<n;j++){const a=j*2*Math.PI/n;leaf(x+r*q*.8*Math.cos(a)+2,y+r*q*.8*Math.sin(a)+3,r*.34,r*.13,a,'#a3a3a3');leaf(x+r*q*.8*Math.cos(a),y+r*q*.8*Math.sin(a),r*.34,r*.13,a,c)}leaf(x,y,r*.17,r*.17,0,'#b5b5b5')}
 for(const x of [0,256,512])for(const y of [128,384])lotus(x,y,64)
 for(const x of [128,384])for(const y of [0,256,512])lotus(x,y,46)
 p.lineCap='round'
 for(const [c,o,w] of [['#ababab',4,9],['#f4f4f4',0,6]]){p.strokeStyle=c;p.lineWidth=w
  for(const x of [128,384])for(const y of [128,384])for(const k of [-1,1]){p.beginPath();for(let i=0;i<=40;i++){const a=i/40*5.4,r=5+i*1.05;p.lineTo(x+k*24+k*r*Math.cos(a)+o,y+r*Math.sin(a)*k+o)}p.stroke()}}
 const map=new T.CanvasTexture(cv);map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;map.repeat.set(1.5,1.5)
 return carveMaps=map
}
export function carvedMaterial(T,color,{rough=.5,metal=.2,emissive=0,bump=1.2,scale}={}){
 let map=carved(T);if(scale){map=map.clone();map.repeat.set(scale,scale);map.needsUpdate=true}
 return new T.MeshStandardMaterial({color,map,bumpMap:map,bumpScale:bump,roughness:rough,metalness:metal,emissive})
}
function kit(T,scene,fest){
 const root=new T.Group();root.rotation.y=-Math.PI/45;scene.add(root)
 const rows={},box=(mat,x,y,z0,w,d,h,a=0)=>(rows[mat]??=[]).push([x,z0+h/2,-y,w,h,d,a])
 // Box whose texture repeats once per metre and a half, so relief is never stretched.
 function plate(mat,x,y,z0,w,d,h,a=0){
  const g=new T.BoxGeometry(w,h,d),uv=g.attributes.uv,n=g.attributes.normal
  for(let i=0;i<uv.count;i++){const s=Math.abs(n.getX(i))>.5?d:w,t=Math.abs(n.getY(i))>.5?d:h;uv.setXY(i,uv.getX(i)*s/1.5,uv.getY(i)*t/1.5)}
  const m=new T.Mesh(g,mat);m.position.set(x,z0+h/2,-y);m.rotation.y=a;m.receiveShadow=m.castShadow=true;root.add(m);return m
 }
 function flush(mats){
  const o=new T.Object3D(),geo=new T.BoxGeometry()
  for(const k in rows){const mesh=new T.InstancedMesh(geo,mats[k],rows[k].length)
   rows[k].forEach(([x,y,z,w,h,d,a],i)=>{o.position.set(x,y,z);o.rotation.y=a;o.scale.set(w,h,d);o.updateMatrix();mesh.setMatrixAt(i,o.matrix)})
   mesh.castShadow=mesh.receiveShadow=true;root.add(mesh)}
 }
 return {root,box,plate,flush}
}
export const PARIKRAMA={inner:5,outer:7.8,back:-3.7,rear:-6.7,mouth:6.5,ceiling:6.25}

export function interior(T,scene,fest){
 const {root,box,plate,flush}=kit(T,scene,fest),P=PARIKRAMA
 const std=(color,o={})=>{const m=new T.MeshStandardMaterial({color,roughness:.8,...o});return m}
 const stone=std(0xd9b69c);fest.wash(stone);weathered(T,stone,'stone')
 const marble=std(0xf1ece2,{roughness:.32});weathered(T,marble,'marble')
 const mats={stone,marble,red:std(0x9c3f35,{roughness:.4}),pale:std(0xead0ba),dark:std(0xb08d78),gold:std(0xf0b93f,{roughness:.3,metalness:.35}),glow:new T.MeshBasicMaterial({color:0xffe2ae})}
 const silver=carvedMaterial(T,0xe9edf3,{rough:.36,metal:.3}),gold=carvedMaterial(T,0xffc648,{rough:.34,metal:.22,emissive:0x2a1a02}),pink=carvedMaterial(T,0xe2bda5,{rough:.86,metal:0})
 // A little self-light stands in for corridor lamps, so no extra light is computed for every pixel.
 for(const [m,e] of [[stone,0x33241a],[marble,0x3a342b],[mats.pale,0x3b2c20],[mats.dark,0x2b1d14],[pink,0x33241a]])m.emissive.setHex(e)
 const base=2.2,top=12.7+STOREY.wings,C=P.ceiling
 // Hollow the block that used to be solid: outer wall, rear wall, sanctum wall, and the mass above the corridor.
 for(const k of [-1,1]){
  box('stone',(-9.93+6.5)/2,k*(P.outer+10.06)/2,base,16.43,10.06-P.outer,top-base)
  box('stone',(P.back+6.5)/2,k*(2.76+P.inner)/2,base,6.5-P.back,P.inner-2.76,top-base)
  box('stone',(P.rear+6.5)/2,k*(P.inner+P.outer)/2,C,6.5-P.rear,P.outer-P.inner,top-C)
  box('stone',9.2,k*8,base,5.4,.4,6.7)                       // closes the hall side, so the path starts indoors
 }
 box('stone',(-9.93+P.rear)/2,0,base,9.93+P.rear,20.12,top-base)
 box('stone',(P.back-2.36)/2,0,base,-2.36-P.back,2*P.inner,top-base)
 box('stone',(P.rear+P.back)/2,0,C,P.back-P.rear,2*P.inner,top-C)
 // Marble floor with red border lines, joined round the back of the sanctum.
 const w=P.outer-P.inner,mid=(P.outer+P.inner)/2,cx=(P.rear+P.back)/2,dx=P.back-P.rear
 for(const k of [-1,1]){
  box('marble',(P.rear+9.6)/2,k*mid,base+.005,9.6-P.rear,w,.03)
  for(const o of [P.inner+.28,P.outer-.28])box('red',(8.9+(o<mid?P.back-.28:P.rear+.28))/2,k*o,base+.036,8.9-(o<mid?P.back-.28:P.rear+.28),.07,.006)
 }
 box('marble',cx,0,base+.005,dx,2*P.inner,.03)
 box('red',P.back-.28,0,base+.036,.07,2*P.inner+.56,.006);box('red',P.rear+.28,0,base+.036,.07,2*P.outer-.56,.006)
 // Carved dado and frieze, pilasters, ceiling ribs and lamps along the whole walk.
 const run=(x,y,a,len,out)=>{ // wall centre, direction, inward normal sign
  const u=[Math.cos(a),Math.sin(a)],n=[-Math.sin(a)*out,Math.cos(a)*out],at=(t,o)=>[x+u[0]*t+n[0]*o,y+u[1]*t+n[1]*o]
  plate(pink,...at(0,.05),base+.03,len,.1,.95,a);plate(pink,...at(0,.05),5.3,len,.1,.6,a)
  box('pale',...at(0,.09),base+.98,len,.2,.1,a);box('pale',...at(0,.11),5.9,len,.24,.14,a);box('gold',...at(0,.08),5.22,len,.18,.06,a)
  const c=Math.max(1,Math.round(len/2.6)),s=len/c
  for(let i=0;i<=c;i++){const t=-len/2+i*s;for(const [z,h,q] of [[base,.3,.62],[base+.3,2.6,.42],[base+2.9,.14,.6],[base+3.04,.5,.46],[base+3.54,.28,.74]])box(q>.55?'pale':'stone',...at(t,.1),z,q,q*.62,h,a)}
  for(let i=0;i<c;i++){const t=-len/2+(i+.5)*s   // arched niche with a lamp; left empty, no figures
   box('pale',...at(t,.05),base+1.2,1.3,.12,1.95,a);box('dark',...at(t,.07),base+1.3,1.02,.12,1.45,a)
   for(let j=0;j<5;j++){const b=(j-2)*.21;box('dark',...at(t+b,.07),base+2.75,.2,.12,.24-.05*Math.abs(j-2),a)}
   box('gold',...at(t,.2),base+1.42,.22,.16,.05,a);box('glow',...at(t,.2),base+1.47,.045,.045,.1,a)}
 }
 const L=6.4-P.back
 for(const k of [-1,1]){run((6.4+P.back)/2,k*P.inner,k>0?0:Math.PI,L,1);run((6.4+P.rear)/2,k*P.outer,k>0?0:Math.PI,6.4-P.rear,-1)}
 run(P.back,0,Math.PI/2,2*P.inner,1);run(P.rear,0,Math.PI/2,2*P.outer,-1)
 for(const k of [-1,1])for(let x=-5.2;x<6.5;x+=2.6){box('pale',x,k*mid,C-.2,.32,w,.2);box('glow',x+1.3,k*mid,C-.05,.5,.5,.05)}
 for(const y of [-5,-2.5,0,2.5,5]){box('pale',cx,y,C-.2,dx,.32,.2);box('glow',cx,y+(y<0?1.2:-1.2),C-.05,.5,.5,.05)}
 // Entrances to the parikrama from the mandap: a carved cusped arch on each side of the Garbhagriha.
 const arch=(half,rise,spring,topZ,wide,depth,lobes)=>{
  const f=new T.Shape();f.moveTo(-wide,spring);f.lineTo(-wide,topZ);f.lineTo(wide,topZ);f.lineTo(wide,spring);f.lineTo(half,spring)
  for(let i=0;i<=108;i++){const t=Math.PI*i/108,q=1-.085*Math.abs(Math.sin(lobes*t));f.lineTo(Math.cos(t)*half*q,spring+Math.sin(t)*rise*q)}
  f.lineTo(-wide,spring);const g=new T.ExtrudeGeometry(f,{depth,bevelEnabled:true,bevelSize:.035,bevelThickness:.035,bevelSegments:1});g.translate(0,0,-depth/2)
  const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/1.1,uv.getY(i)/1.1);return g}
 for(const k of [-1,1]){
  const m=new T.Mesh(arch(1.12,1.35,4.35,6.4,1.42,.3,9),gold);m.position.set(6.55,0,-k*mid);m.rotation.y=Math.PI/2;m.castShadow=true;root.add(m)
  for(const q of [-1,1])plate(pink,6.6,k*mid+q*1.27,base,.42,.3,2.2)
 }
 // Sanctum lined in silver, with the carved silver counter across the doorway.
 for(const k of [-1,1])plate(silver,2.1,k*2.735,base+.05,8.3,.05,5.1)
 plate(silver,5.75,0,base,.75,3.7,.98);plate(silver,5.75,0,base+.98,.95,3.95,.09)
 // Gold cusped arches between the twelve mandap pillars, gold sleeves above carved pink shafts, and brass railings.
 const ring=arch(1.02,1.28,4.55,6.52,1.36,.24,9)
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6,r=5.65*Math.cos(Math.PI/12),m=new T.Mesh(ring,gold)
  m.position.set(15.5+r*Math.cos(a),0,-r*Math.sin(a));m.rotation.y=a+Math.PI/2;m.castShadow=m.receiveShadow=true;root.add(m)
  const b=a+Math.PI/12,X=15.5+5.65*Math.cos(b),Y=5.65*Math.sin(b)
  const sleeve=new T.Mesh(new T.CylinderGeometry(.6,.56,1.35,12),gold);sleeve.position.set(X,4.98,-Y);root.add(sleeve)
  const shaft=new T.Mesh(new T.CylinderGeometry(.57,.6,1.5,8),pink);shaft.position.set(X,3.4,-Y);root.add(shaft)
  plate(gold,15.5+4.79*Math.cos(a),4.79*Math.sin(a),6,2.52,.06,.72,a+Math.PI/2)
  if(i%3){const x=15.5+r*Math.cos(a),y=r*Math.sin(a),t=a+Math.PI/2
   for(const z of [.12,.55,1.02])box('gold',x,y,base+z,1.8,.06,.055,t)
   for(let j=-6;j<=6;j++)box('gold',x+j*.14*Math.cos(t),y+j*.14*Math.sin(t),base+.05,.028,.028,1,t)}
 }
 flush(mats)
}

// Shikhar as in the photographs: a curve that narrows towards the crown, rows of attached spires, a large gold crown.
export function taper(geo,level,cx,cy,z0,z1,least){
 const a=geo.attributes.position,X=.997564*cx+.069756*cy,Z=.069756*cx-.997564*cy
 for(let i=0;i<a.count;i++){const t=Math.min(1,Math.max(0,(a.getY(i)-level-z0)/(z1-z0))),f=1-(1-least)*Math.pow(t,1.35)
  a.setX(i,X+(a.getX(i)-X)*f);a.setZ(i,Z+(a.getZ(i)-Z)*f)}
}
export function spires(T,scene,fest){
 const {root,box,flush}=kit(T,scene,fest)
 const make=c=>{const m=new T.MeshStandardMaterial({color:c,roughness:.86});fest.wash(m);weathered(T,m,'stone');return m}
 const mats={a:make(0xd9b69c),b:make(0xe6c9ae),c:make(0xc39a82)},gold=new T.MeshStandardMaterial({color:0xffbe38,roughness:.24,metalness:.45,emissive:0x2b1a00})
 const kalash=(x,y,z,s)=>{
  const g=new T.LatheGeometry([[0,0],[1.55,0],[1.7,.16],[1.45,.36],[.95,.5],[1.35,.82],[1.5,1.2],[1.2,1.65],[.6,1.95],[.42,2.1],[.66,2.25],[.4,2.42],[.24,2.9],[.05,3.6],[0,3.62]].map(([r,h])=>new T.Vector2(r*s,h*s)),20)
  const m=new T.Mesh(g,gold);m.position.set(x,z,-y);m.castShadow=true;root.add(m)}
 function amalaka(x,y,z,r,h){ // ribbed stone disc below the kalash
  const g=new T.CylinderGeometry(r,r,h,28,2),a=g.attributes.position
  for(let i=0;i<a.count;i++){const q=Math.atan2(a.getZ(i),a.getX(i)),k=(Math.abs(a.getY(i))<.01?1.13:.86)*(1+.05*Math.cos(q*14));a.setX(i,a.getX(i)*k);a.setZ(i,a.getZ(i)*k)}
  g.computeVertexNormals();const m=new T.Mesh(g,mats.b);m.position.set(x,z+h/2,-y);m.castShadow=true;root.add(m)}
 function spire(x,y,z0,h,half){
  const n=Math.max(7,Math.round(h/.85)),s=h/n
  for(let i=0;i<n;i++){const r=half*(1-.62*Math.pow((i+.3)/n,1.45)),z=z0+i*s
   box('a',x,y,z,2*r,2*r,s*.8);box('c',x,y,z+s*.8,1.86*r,1.86*r,s*.2)
   for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){box('b',x+u*r,y+v*r,z,u?.3*r:.72*r,v?.3*r:.72*r,s*.84);box('a',x+u*r*1.1,y+v*r*1.1,z+s*.12,u?.2*r:.3*r,v?.2*r:.3*r,s*.55)}
   for(const u of [-1,1])for(const v of [-1,1])box('b',x+u*r*.83,y+v*r*.83,z+s*.1,.42*r,.42*r,s*.62)}
  const t=half*.4;amalaka(x,y,z0+h,t*1.25,t*.7);kalash(x,y,z0+h+t*.7,t*.52)
 }
 for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){spire(6*u,6*v,12.5,13.2,2.55);spire(7.9*u,7.9*v,15.7,8,1.85)}
 for(const u of [-1,1])for(const v of [-1,1]){spire(6.2*u,6.2*v,14.5,8.6,1.7);spire(8*u,3.5*v,16.2,4.6,1.05);spire(3.5*u,8*v,16.2,4.6,1.05)}
 amalaka(0,0,34.35,3.5,1.1);kalash(0,0,35.3,1.42)
 for(const k of [-1,1]){for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]])spire(5.2+2.5*u,k*12+2.5*v,15.7,4.7,.95);amalaka(5.2,k*12,25.1,1.5,.5);kalash(5.2,k*12,25.55,.62)}
 // Where the high roof of the wings meets the lower front mandap.
 const e=STOREY.split-.3,H=11.6+STOREY.front,T1=11.6+STOREY.wings
 box('a',e,0,H-.6,.6,19.2,T1-H+.6);for(const [z,d,h] of [[H+.7,.9,.2],[T1-1.1,.85,.22],[T1-.55,1.05,.18],[T1-.2,1.2,.22]])box('b',e,0,z,d,19.4,h)
 flush(mats)
}
