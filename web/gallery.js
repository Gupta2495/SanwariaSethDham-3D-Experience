import {out} from './measure.js?r41'
import {galleryLayout} from './collision.js?r41'
import * as T from './three.module.min.js'
// Repeating gallery bays with original painted flute and peacock motifs.
export function gallery(scene,fest,render){
 const g=new T.Group();g.rotation.y=-Math.PI/45;scene.add(g)
 const cv=document.createElement('canvas');cv.width=768;cv.height=512
 const p=cv.getContext('2d')
 const pieces=[],pillars=[]
 function box(x,y,z,w,d,h,color,angle=0){pieces.push([x,z,-y,w,h,d,color,angle])}
 function oval(x,y,a,b,c,r=0){p.fillStyle=c;p.beginPath();p.ellipse(x,y,a,b,r,0,Math.PI*2);p.fill()}
 function line(x,y,X,Y,c,w){p.beginPath();p.moveTo(x,y);p.lineTo(X,Y);p.strokeStyle=c;p.lineWidth=w;p.stroke()}
 function flower(x,y,r){
  for(let j=0;j<8;j++){let a=j*Math.PI/4;oval(x+r*Math.cos(a),y+r*Math.sin(a),r*.82,r*.5,'#bf4b47',a)}
  oval(x,y,r*.55,r*.55,'#e7ac3c')
 }
 const images=[]
 function picture(i){
  p.fillStyle='#fff3d9';p.fillRect(0,0,768,512)
  p.strokeStyle='#bf802d';p.lineWidth=16;p.strokeRect(36,39,696,430)
  for(let j=0;j<14;j++)for(let y of [18,491]){flower(22+j*55,y,9);oval(49+j*55,y,11,4,'#367854',.5)}
  for(let j=0;j<8;j++)for(let x of [17,750])flower(x,68+j*52,9)
  p.fillStyle='#37212a';p.fillRect(192,61,384,382);p.fillStyle='#dcac4f';p.fillRect(200,69,368,366)

  const copy=cv.cloneNode();copy.getContext('2d').drawImage(cv,0,0)
  const map=new T.CanvasTexture(copy);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  images.push({copy,map})
  return new T.MeshStandardMaterial({map,roughness:.62})
 }
 const art=[0,1,2,3].map(picture)
 const sheet=new Image()
 sheet.onload=()=>{
  const w=sheet.width/2,h=sheet.height/2
  images.forEach(({copy,map},i)=>{
   copy.getContext('2d').drawImage(sheet,(i%2)*w+4,Math.floor(i/2)*h+4,w-8,h-8,205,75,358,354)
   map.needsUpdate=true
  });render()
 }
 sheet.src='./krishna.jpg'
 const blush=0xe3b69e,cream=0xffe5ba,red=0xb97461
 function pier(x,y,top=5.12,r=.49){
  pillars.push([x,1.75,-y,r,top-1.75,r,blush,0])
  for(const [z,w,h] of [[1.84,1.7,.18],[2.02,1.48,.18],[top-.17,1.95,.34]])box(x,y,z,w*r,w*r,h,blush)
 }
 // Four transverse supports per bay leave the central procession line clear.
 for(const x of [146,150,154,158,162,166,170,174,178,181].map(out)){
  for(const y of [-7.48,-2.55,2.55,7.48])pier(x,y,6.07,.55)
  box(x,0,5.98,.28,15.84,.18,blush)
 }
 for(const side of [-1,1]){
  for(const a of [45,65,85])pier(132+14.6*Math.cos(a*Math.PI/180),side*14.6*Math.sin(a*Math.PI/180),6.01,.54)
  // Solid annex to the outer corner. The garden-facing turn stays open.
  box(116,side*45.5,2.89,26,17,4.58,blush)
  for(const [X,Y,A] of [[125.6,side*37,side>0?0:Math.PI],[103,side*51.5,-Math.PI/2]]){
   const m=new T.Mesh(new T.PlaneGeometry(4.12,2.48),art[(side>0?0:2)+(X===103?1:0)])
   m.position.set(X+.16*Math.sin(A),3.83,-Y+.16*Math.cos(A));m.rotation.y=A;g.add(m)
  }
  pier(side>0?121:103,side*37,5.16)
  for(let x of [74,87])pier(x,side*49,5.13)
  for(let y of [14,20,26,32])pier(126,side*y,5.13,.43)
 }
 let index=0
 // Flush connections at the bends
 for(const sign of [-1,1]){
  box(97,sign*50.8,1.748,5,5.6,.036,red)
  box(100.4,sign*34.1,1.748,4.8,5.9,.036,red)
  box(126.2,sign*34.1,1.748,5.8,5.9,.036,red)
  box(126,sign*10,1.748,9.9,6,.036,red)
  box(98,sign*47,1.744,2.1,2.1,.035,red)
 }
 const frames=new T.PlaneGeometry(4.84,2.48)
 // Coordinates are the wall centre and inward normal. Separate runs preserve cross entrances.
 function run(x,y,angle,count,rail=true,width=5.65){
  const u=Math.cos(angle),v=Math.sin(angle)
  for(let i=0;i<count;i++){
   const X=x+6*u*i,Y=y+6*v*i
   function local(t,n,z,w,d,h,color,a=0){
    box(X+t*u+n*v,Y+t*v-n*u,z,w,d,h,color,angle+a)
   }
   local(0,0,3.45,6,.26,3.4,cream)
   local(0,.17,2.16,6,.12,.82,red)
   const m=new T.Mesh(frames,art[index++%4])
   m.position.set(X+.31*v,3.83,-Y+.31*u);m.rotation.y=angle;g.add(m)
   pier(X-2.98*u+.05*v,Y-2.98*v-.05*u,5.12,.415)
   local(0,width/2,X< -19?1.751:1.754,6,width,.036,red)
   for(let n of [.62,width-.55])local(0,n,1.776,6,.075,.015,0xf7dac2)
   for(let t=-3;t<3;t+=1.5)local(t,width*.5,1.774,.022,width,.003,0x995848)
   local(-2.91,width/2,5.05,.24,width,.14,0xe6bda7)
   for(let j=0;j<12;j++){
    const a=j*Math.PI/6
    local(.4*Math.cos(a),width/2-.4*Math.sin(a),5.08,.4,.13,.055,0xcd9b7e,a)
   }
   if(rail){
    for(const z of [2.28,2.68,3.04])local(0,width-.37,z,6,.055,.058,0x916e52)
    for(const t of [-2.93,0])local(t,width-.37,2.42,.08,.08,1.34,0x916e52)
   }
  }
 }
 // North, room returns, east, south and west, clockwise
 galleryLayout(run)
 // Fill the short wall returns beside the gate and the two garden corners.
 for(const k of [-1,1]){
  for(const [x,w] of [[6.2,2.1],[14.6,2.15],[101.5,2.42]]){
   const m=new T.Mesh(new T.PlaneGeometry(w,2.34),art[index++%4])
   box(x,53.04*k,3.44,w+.22,.25,3.38,cream)
   m.rotation.y=k>0?0:Math.PI;m.position.set(x,3.78,-52.73*k);g.add(m)
  }
  const m=new T.Mesh(new T.PlaneGeometry(1.72,2.12),art[index++%4])
  m.position.set(-19.23,3.76,-51.88*k);m.rotation.y=Math.PI/2;g.add(m)
  box(-19.55,51.94*k,3.45,.26,2.02,3.4,cream)
 }
 // Raised semicircular soffit, concentric mouldings and radial stone ribs.
 for(const radius of [2.1,2.45,8.8,9.15,15.5,15.9]){
  const ring=new T.Mesh(new T.TorusGeometry(radius,.085,8,72,Math.PI),new T.MeshStandardMaterial({color:0xffdda3}))
  ring.rotation.order='YXZ';ring.rotation.x=-Math.PI/2;ring.rotation.y=-Math.PI/2
  ring.position.set(130,5.97,0);g.add(ring)
 }
 for(let i=-7;i<=7;i++){
  const a=i*Math.PI/16
  box(130+9*Math.cos(a),9*Math.sin(a),5.988,13,.13,.092,0xffedcc,a)
 }
 const profile=[[0,.88],[.1,.88],[.125,.76],[.18,.77],[.2,.9],[.225,.89],[.25,.68],[.31,.68],[.325,.76],[.35,.76],[.36,.63],[.66,.63],[.67,.77],[.7,.77],[.715,.64],[.76,.64],[.78,.81],[.81,.81],[.83,.72],[.865,.85],[.9,1.04],[1,1.1]]
 function batch(rows,geo){
  const mat=new T.MeshStandardMaterial({roughness:.84});fest.wash(mat)
  const mesh=new T.InstancedMesh(geo,mat,rows.length),obj=new T.Object3D()
  rows.forEach(([x,y,z,w,h,d,col,a],i)=>{
   obj.position.set(x,y,z);obj.rotation.y=a;obj.scale.set(w,h,d);obj.updateMatrix()
   mesh.setMatrixAt(i,obj.matrix);mesh.setColorAt(i,new T.Color(col))
  })
  mesh.receiveShadow=mesh.castShadow=true;g.add(mesh)
 }
 batch(pieces,new T.BoxGeometry())
 batch(pillars,new T.LatheGeometry(profile.map(([h,r])=>new T.Vector2(r,h)),8))
}
