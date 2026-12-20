import {accessible,elevation} from './paths.js?r29'
import {freeStep} from './collision.js?r29'

export function fleet(T,s){
 const root=new T.Group(),materials=new Map()
 s.add(root)
 const box=new T.BoxGeometry(),cylinder=new T.CylinderGeometry(.5,.5,1,18)
 const rubber=0x242628,chrome=0xc9d3d5,cream=0xffe9b4,black=0x252a33
 function piece(group,geometry,color,x,y,z,w,h,d){
  if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({
   color,roughness:color===chrome?.33:.69,metalness:color===chrome?.48:.1
  }))
  const mesh=new T.Mesh(geometry,materials.get(color))
  mesh.position.set(x,y,z)
  mesh.scale.set(w,h,d)
  mesh.castShadow=mesh.receiveShadow=true
  group.add(mesh)
  return mesh
 }
 const block=(group,color,...args)=>piece(group,box,color,...args)
 function wheel(group,x,y,z,r,w){
  const mount=new T.Group()
  mount.position.set(x,y,z)
  mount.rotation.z=Math.PI/2
  group.add(mount)
  piece(mount,cylinder,rubber,0,0,0,2*r,w,2*r)
  for(const side of [-1,1]){
   piece(mount,cylinder,chrome,0,side*w*.51,0,r*1.28,.018,r*1.28)
   piece(mount,cylinder,black,0,side*w*.57,0,r*.49,.016,r*.49)
  }
 }
 function scooter(color){
  const g=new T.Group()
  block(g,color,0,.115,0,.56,.1,.44)
  block(g,black,0,.164,0,.51,.032,.38)
  for(const side of [-1,1]){
   wheel(g,side*.31,.235,0,.235,.105)
   block(g,color,side*.31,.437,0,.13,.067,.32)
   block(g,black,side*.226,1.195,.165,.132,.045,.048)
  }
  block(g,chrome,0,.65,.192,.041,1.08,.04).rotation.x=.048
  block(g,color,0,.53,.2,.072,.52,.068).rotation.x=.048
  block(g,chrome,0,1.195,.165,.472,.035,.035)
  block(g,black,0,1.213,.174,.12,.062,.091)
  block(g,0x7be8ff,0,1.248,.174,.087,.009,.044)
  return g
 }
 const parkScooters=[]
 function position(record,x,y,h,z){
  Object.assign(record,{x,y,h})
  record.model.position.set(.997564*x+.069756*y,z,.069756*x-.997564*y)
  record.model.rotation.y=-Math.PI/2-h-.069813
 }
 function add(list,model,x,y,h,w,d){
  const record={model,w,d,home:[x,y,h]}
  list.push(record)
  root.add(model)
  position(record,x,y,h,elevation(x,y))
 }
 add(parkScooters,scooter(0x24bfb5),213,1.35,0,.37,.24)
 add(parkScooters,scooter(0xe7942b),213,-1.35,0,.37,.24)
 add(parkScooters,scooter(0xc74761),214.05,1.35,0,.37,.24)
 let mounted
 function blocked(x,y,padding=.17,ignore=mounted){
  return parkScooters.some(record=>{
   if(record===ignore)return false
   const dx=x-record.x,dy=y-record.y,c=Math.cos(record.h),q=Math.sin(record.h)
   return Math.abs(dx*q+dy*c)<record.w+padding&&Math.abs(dx*c-dy*q)<record.d+padding
  })
 }
 // Use the original road slabs in map coordinates, including the parking connection and prasad frontage.
 let roads=[]
 fetch('town.json?r21').then(response=>response.json()).then(rows=>{
  roads=rows.filter(([, ,z,w,d,h,,color])=>z<.15&&h<=.28&&w>=3&&d>=3&&
   ['bcb6ac','c1b9af','b8b5a9'].includes(color))
 }).catch(()=>{})
 function exterior(x,y){
  if(x<=201.2&&x>180&&Math.abs(y)<11)return false
  if(x>201.2&&x<223&&Math.abs(y)<9.8)return true
  if((x>=199&&y>=-53||y>=57&&Math.abs(x)<202)&&accessible(x,y))return true
  if(x>-21&&x<199&&Math.abs(y)<57)return false
  if(x< -315||x>256||y< -65||y>460)return false
  const X=.997564*x+.069756*y,Y=.997564*y-.069756*x
  return roads.some(([px,py,,w,d,,h])=>{
   const dx=X-px,dy=Y-py,c=Math.cos(h),q=Math.sin(h)
   return Math.abs(dx*c+dy*q)<w/2-.24&&Math.abs(dy*c-dx*q)<d/2-.24
  })
 }
 function allowed(x,y){
  return exterior(x,y)&&freeStep(x,y)&&!blocked(x,y,.34)
 }
 function nearby(x,y){
  return parkScooters.filter(record=>Math.hypot(record.x-x,record.y-y)<1.7)
   .sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0]
 }
 function ride(x,y,h,z){
  mounted??=nearby(x,y)
  if(mounted)position(mounted,x,y,h,z)
 }
 function park(x,y,h,z){
  if(!mounted)return
  for(const side of [1,-1]){
   const X=x+.82*side*Math.sin(h),Y=y+.82*side*Math.cos(h)
   if(allowed(X,Y)){
    position(mounted,X,Y,h,elevation(X,Y))
    mounted=undefined
    return
   }
  }
  // A narrow aisle stays clear when its scooter returns to the rental stand.
  const [X,Y,H]=mounted.home
  position(mounted,X,Y,H,elevation(X,Y))
  mounted=undefined
 }
 return {mountable:(x,y)=>!!nearby(x,y),ride,park,allowed,blocked}
}
