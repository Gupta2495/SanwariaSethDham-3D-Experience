import * as T from './three.module.min.js'
// Shared geometry and materials: the figure uses ~90 parts but only a handful of shapes and colours.
const shapes=new Map(),paints=new Map()
const shared=(map,key,make)=>map.get(key)??map.set(key,make()).get(key)
export function visitor(){
 const root=new T.Group(),body=new T.Group();root.add(body)
 const skin=0x9d5734,ivory=0xfff3df,blue=0x155366,gold=0xe6aa51,hair=0x201619
 function piece(parent,x,y,z,w,h,d,color,shape){
  const m=new T.Mesh(shape||shared(shapes,'sphere',()=>new T.SphereGeometry(1,18,12)),shared(paints,color,()=>new T.MeshStandardMaterial({color,roughness:.79})))
  m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m
 }
 function taper(p,x,y,z,w,h,d,k,a=1){return piece(p,x,y,z,w,h,d,k,shared(shapes,'taper'+a,()=>new T.CylinderGeometry(a,1,1,24)))}
 function joint(p,x,y,z){let q=new T.Group();p.add(q);q.position.set(x,y,z);return q}
 const chest=joint(body,0,1.03,0)
 taper(chest,0,.174,0,.169,.417,.116,blue,1.18)
 piece(chest,0,.35,0,.22,.082,.133,blue)
 const skirt=taper(body,0,.84,0,.238,.45,.175,blue,.71)
 const hem=taper(body,0,.628,0,.239,.019,.177,gold)
 taper(chest,0,.431,0,.073,.123,.075,skin)
 taper(chest,0,.41,0,.091,.065,.095,gold)
 for(let i=0;i<4;i++)piece(chest,0,.36-i*.054,.131,.01,.01,.01,gold)
 const head=joint(chest,0,.572,0)
 piece(head,0,0,0,.12,.157,.13,skin);piece(head,0,.068,-.024,.129,.119,.134,hair)
 piece(head,0,.009,-.078,.118,.115,.07,hair);piece(head,0,-.018,.127,.019,.034,.023,skin)
 piece(head,0,-.081,.093,.063,.017,.021,hair)
 piece(head,0,.04,.126,.008,.026,.005,0xd44219)
 const limbs=[]
 for(let i of [-1,1]){
  piece(head,i*.115,0,0,.019,.034,.021,skin);piece(head,i*.05,.005,.12,.013,.009,.007,hair)
  let hip=joint(body,.098*i,.884,0),knee=joint(hip,0,-.414,0),foot=joint(knee,0,-.405,0)
  piece(hip,0,-.203,0,.094,.257,.105,ivory)
  taper(knee,0,-.17,0,.054,.397,.06,ivory,1.6)
  piece(knee,0,-.042,0,.085,.135,.095,ivory)
  for(let j=0;j<3;j++)piece(knee,0,-.32-j*.019,0,.062,.03,.067,ivory)
  piece(foot,0,-.027,.052,.06,.044,.119,skin)
  let arm=joint(chest,i*.212,.336,0),elbow=joint(arm,0,-.295,0)
  arm.rotation.z=i*.115;piece(arm,0,-.123,0,.079,.213,.085,blue)
  taper(elbow,0,-.101,0,.053,.267,.058,blue,1.23)
  taper(elbow,0,-.228,0,.054,.025,.06,gold)
  piece(elbow,0,-.302,.012,.044,.092,.054,skin)
  limbs.push({i,hip,knee,foot,arm,elbow})
 }
 const scarf=joint(chest,-.123,.39,0)
 for(let i of [-1,1]){
  let cloth=piece(scarf,0,-.333,i*.153,.097,.704,.022,0xdf7e29,shared(shapes,'box',()=>new T.BoxGeometry()))
  cloth.rotation.x=-i*.056
  for(let k of [-.42,.42])piece(cloth,k,0,0,.047,1,1.04,gold,shared(shapes,'box',()=>new T.BoxGeometry()))
 }
 piece(scarf,0,.017,0,.055,.045,.15,0xdf7e29)
 // Folded legs, measured from the seat rather than the standing hips.
 const seat=joint(root,0,0,0)
 seat.visible=false
 taper(seat,0,.229,0,.233,.23,.185,blue,.79)
 piece(seat,0,.164,.031,.291,.127,.22,blue)
 const up=new T.Vector3(0,1,0)
 function segment(a,b,r,color){
  const A=new T.Vector3(...a),B=new T.Vector3(...b),mid=A.clone().lerp(B,.5)
  const m=piece(seat,mid.x,mid.y,mid.z,1,1,1,color,new T.CapsuleGeometry(r,A.distanceTo(B),6,16))
  m.quaternion.setFromUnitVectors(up,B.sub(A).normalize())
 }
 for(const i of [-1,1]){
  const knee=[.35*i,.13,.269],ankle=[-.19*i,.078,.415+i*.067]
  segment([.095*i,.18,.016],knee,.109,blue)
  segment(knee,ankle,.071,ivory)
  segment(ankle,[-.30*i,.071,.355+i*.067],.05,skin)
  piece(seat,.295*i,.121,.227,.08,.105,.108,ivory)
 }
 const shadow=new T.Mesh(new T.CircleGeometry(1,28),new T.MeshBasicMaterial({color:0x271813,transparent:true,opacity:.23,depthWrite:false}))
 shadow.rotation.x=-Math.PI/2;shadow.scale.set(.27,.33,1);shadow.position.y=.018;root.add(shadow)
 root.animate=(t,v,time,mode)=>{
  const running=mode==='run',sitting=mode==='sit',riding=mode==='ride'
  const pose=sitting||riding
  if(pose)v=0
  const a=Math.sin(t)*v
  seat.visible=sitting
  skirt.visible=hem.visible=!sitting
  shadow.scale.set(sitting?.5:.27,sitting?.46:.33,1)
  shadow.position.z=sitting?.18:0
  body.position.y=sitting?-.72:riding? .18:(running? .055:.021)*v*(1+Math.cos(2*t))+.004*Math.sin(time*2)
  body.rotation.x=0;chest.rotation.x=sitting?.055:riding?.13:running?.21*v:.035*v
  body.rotation.z=.027*a;chest.rotation.y=.126*a;head.rotation.y=-.075*a
  scarf.rotation.x=.07*a
  let reach=0
  for(let {i,hip,knee,foot,arm,elbow} of limbs){
   hip.visible=!sitting
   arm.rotation.z=i*(sitting?.29:.115)
   let flex=v*Math.max(0,i*Math.cos(t))
   hip.rotation.x=i*(running? .81:.47)*a-.51*flex;knee.rotation.x=(running?1.32:.82)*flex+.04*v
   reach=Math.max(reach,.414*Math.cos(hip.rotation.x)+.405*Math.cos(hip.rotation.x+knee.rotation.x))
   foot.rotation.x=-hip.rotation.x-knee.rotation.x+.34*flex
   arm.rotation.x=-i*(running? .76:.44)*a+.09;elbow.rotation.x=running?-.24-.92*v:-.21-.17*v-.08*i*a
   if(sitting){
    hip.rotation.x=-1.91;knee.rotation.x=2.85;foot.rotation.x=-1.1
    arm.rotation.x=-.22;elbow.rotation.x=-.57
   }
   if(riding){
    hip.rotation.x=i*.21-.12;knee.rotation.x=.14;foot.rotation.x=-hip.rotation.x-.14-.13
    arm.rotation.x=-.94;elbow.rotation.x=-.2
   }
  }
  if(!pose){
   const flight=running?.064*v*Math.pow(Math.sin(t),4):0
   body.position.y=reach-.813+flight
  }
 }
 return root
}
