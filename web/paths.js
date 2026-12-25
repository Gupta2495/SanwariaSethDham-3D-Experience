import {weathered} from './surfaces.js?r41'
import {out,back,inCourt} from './measure.js?r41'
import {collisionRevision,unblocked} from "./collision.js?r41"

// Temple-local coordinates in metres. One surface definition for the visitor and model.
const mix=(x,a,b)=>Math.min(1,Math.max(0,(x-a)/(b-a)))
const stand=(x,y)=>x>=199&&x<=216.6&&y>=-46&&y<=-38  // R30: beside the forecourt, south of the gate
// R23: covered approach centreline (temple-local metres), shared with artwork/model/approach.py.
export const approachLine=[[240.7,-123.0],[240.1,-116.1],[239.4,-109.1],[238.8,-102.1],[238.2,-94.9],[237.7,-87.2],[237.1,-79.2],[236.5,-71.2],[236.0,-63.2],[235.4,-55.3],[234.8,-47.3],[234.1,-39.3],[233.5,-31.3],[232.8,-23.4],[232.0,-15.3],[231.1,-7.1],[230.0,1.2],[228.9,9.2],[228.0,16.9],[227.1,24.2],[226.4,31.0],[225.7,37.6],[225.1,44.3],[224.5,50.9],[223.9,57.6],[222.8,64.2],[220.6,70.7],[217.9,77.2],[214.9,83.7],[211.0,90.1],[206.6,96.4],[202.3,102.6],[197.9,108.2],[193.6,113.6],[188.4,119.0],[181.8,124.4],[174.5,129.3],[167.5,132.7],[160.6,135.5],[153.8,138.0],[146.9,139.8],[140.2,141.2],[133.3,142.7],[126.2,144.4],[119.3,146.2],[112.9,148.2],[106.8,150.3]]
function southApproach(x,y,inner=-1,outer=12.2){
 for(let i=0;i<approachLine.length-1;i++){
  const [ax,ay]=approachLine[i],[bx,by]=approachLine[i+1],dx=bx-ax,dy=by-ay
  const t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy)))
  const d=Math.hypot(x-ax-t*dx,y-ay-t*dy);if(d>inner&&d<outer)return true
 }
 return false
}
export function elevation(x,y){
 const a=Math.abs(y)
 if(stand(x,y))return .37
 if(x>150&&inCourt(y)){if(x>=218)return .08;x=back(x)}   // the rest is in modelled positions
 if(x>=-11.6&&x<=-9&&a<=13.36)return 2.22
 if(x>=197&&x<=201&&a<11)return 1.75-.139*Math.min(10,Math.floor((x-197)/.36))
 if(x>=179&&x<197&&a<11)return 1.75
 if(x>=194&&x<=197&&a>=11&&a<30)return 1.75-.695*(mix(a,11,19.34)+mix(a,21.14,29.48))
 if(x>=-18&&x<=-14&&a<52)return 1.77
 if(x>=6&&x<=15&&y>=56&&y<=60)return 1.75-.167*Math.floor((y-56)/.4)
 if(x>=-9.8&&x<=57&&a<=(x<23?13.36:7.5))return (Math.abs(x-15.5)<6.2||Math.abs(x-41)<6.2)&&a<6.25?2.29:2.22
 if(x>=57&&x<59&&a<=5.5)return 2.22-.1175*Math.floor((x-57)/.5)
 if(x>=8&&x<=17&&a>=13.36&&a<15.5)return 2.22-.1175*Math.floor((a-13.36)/.535)
 if(x>=-20&&x<=182&&a<=56){
  if(!pathSurface(x,y)&&x>18&&x<121&&a>5.5&&a<46)return 1.14
  if(x<=132||a<=7.2||Math.hypot(x-130,y)<=17)return 1.75
 }
 if(x>=-18&&x<=-14&&a<52)return 1.77
 if(x>=197&&x<218&&a<24)return .37
 return y>153?.15:.08
}
export function passages(T,s,fest){
 const root=new T.Group();root.rotation.y=-Math.PI/45;s.add(root)
 sanctumPortal(T,root)
 const mats={}
 function slab(x,y,z,w,d,h,col=0xe4c1a4,angle=0){
  if(!mats[col]){fest.wash(mats[col]=new T.MeshStandardMaterial({color:col,roughness:.78}));if([0xb8b5a9,0xc5bfb4,0x687379].includes(col))weathered(T,mats[col],'concrete');else if([0xf4e4cc].includes(col))weathered(T,mats[col],'marble');else if([0xb37458,0xe4c1a4].includes(col))weathered(T,mats[col],'stone')}
  if(x+w/2>150&&x<199){const a=out(x-w/2),b=out(x+w/2);if(w>4)w=b-a;x=(a+b)/2}
  let m=new T.Mesh(new T.BoxGeometry(w,h,d),mats[col]);m.position.set(x,z-h/2,-y);m.rotation.x=angle;m.castShadow=m.receiveShadow=true;root.add(m);return m
 }
 const cream=0xf4e4cc,rose=0xb37458,gold=0xc69076
 // Flush landing from the recessed doorway to the inner mandap.
 slab(7.68,0,2.225,3.21,6.6,.055,cream)
 for(const side of [-1,1])slab(7.68,side*1.81,2.23,3.21,.07,.012,gold)
 // Three open-front stalls. Keep the through lane and approach clear.
 slab(209.9,-42,.37,13.8,8,.4,0x687379)
 slab(216.7,-42,.55,.2,8,.2,cream)
 for(const y of [-45,-43,-41,-39])slab(213,y,.38,4,.09,.02,0xffebad)
 slab(215,-42,.38,.09,6,.02,0xffebad)
 for(const y of [-40,-44])slab(216.7,y,2.65,.12,.12,2.2,0x254447)
 const board=document.createElement('canvas');board.width=1024;board.height=192
 const ctx=board.getContext('2d')
 ctx.fillStyle='#104447';ctx.fillRect(0,0,1024,192)
 ctx.strokeStyle=ctx.fillStyle='#fff4ce';ctx.lineWidth=6;ctx.strokeRect(9,9,1006,174)
 ctx.font='bold 88px sans-serif';ctx.textAlign='center';ctx.fillText('P   |   SEGWAY',512,128)
 const ink=new T.CanvasTexture(board);ink.colorSpace=T.SRGBColorSpace
 const sign=new T.Mesh(new T.PlaneGeometry(5.12,.96),new T.MeshBasicMaterial({map:ink}))
 sign.rotation.y=-Math.PI/2;sign.position.set(216.62,2.47,42);root.add(sign)
 slab(156.125,0,1.75,52.25,14.4,1.55,cream)
 for(const k of [-1,1])slab(180.25,k*8.7,1.75,4,3,1.55,cream)
 slab(125.5,0,1.75,9,34,.89,cream)
 const disc=slab(130,0,1.746,1,1,1.57,cream)
 disc.geometry=new T.CylinderGeometry(17,17,1.57,80,1,false,0,Math.PI)
 slab(93.5,0,1.69,55,10.8,1.5,rose)
 slab(61.5,0,1.75,9,10.8,1.56,cream)
 for(const side of [-1,1]){
  slab(80,side*24.3,1.75,8,39.4,1.57,cream)
  slab(65,side*18,1.749,22,6.6,1.56,cream)
  slab(57,side*47,1.742,78,2,1.56,rose)
  slab(10.5,side*20.25,1.749,4.8,9.5,1.5,rose)
  slab(12,side*15.5,1.749,9,.4,1.56,cream)
  for(let i=0;i<4;i++){
   slab(12.5,side*(13.6275+i*.535),2.22-i*.1175,8,.535,.53,cream)
   if(side===1)slab(57.25+i*.5,0,2.22-i*.1175,10.8,.5,.54,cream).rotation.y=Math.PI/2
  }
  if(side===1)for(let i=0;i<10;i++)slab(10.5,56.2+i*.4,1.75-i*.167,9,.4,1.8-i*.167,rose)
  const first=root.children.length

  slab(156.2,side*6.7,1.76,51.9,.17,.03,rose)
  // Rebuild the partition around a clear opening in each direction.
  const y=side*8
  for(const [x,w] of [[12.9,2.2],[19,4]])slab(x,y,11.18,w,.4,9.4)
  slab(15.5,y,11.18,3,.4,5.72)
  for(const k of [-1,1]){
   const x=15.5+k*1.43
   slab(x,y,5.52,.28,.64,3.74,rose)
   for(const z of [2.11,2.27,5.08,5.34])slab(x,y,z,.43,.83,.135,gold)
   // Open brass leaves folded back against the jambs
   for(let i=0;i<8;i++)slab(x,y+side*(.38+i*.15),4.56,.05,.052,2.76,gold)
   for(const z of [1.92,2.55,4.54])slab(x,y+.9*side,z,.1,1.21,.085,gold)
  }
  for(let i=0;i<3;i++)slab(15.5,y,5.4+i*.16,3.6+.26*i,1+.18*i,.16,i===1?gold:rose)
  for(const part of root.children.slice(first))if(part.position.x<22)part.position.y+=.42
 }
}
export function accessible(x,y){return pathSurface(x,y)&&unblocked(x,y)}

// Roads and paths outside the campus, in real positions.
function townPath(x,y){
 const a=Math.abs(y)
 const tx=x-3.8,ty=y+11.26   // town coordinates before the temple was set to its place on the satellite view
 if(tx>=77&&tx<=85&&ty>=68&&ty<=160)return true
 if(tx>=68&&tx<=106&&ty>=143&&ty<=161)return true
 if(x>215&&x<239&&a<6.6)return true          // from the gate across both roads
 if(southApproach(x,y,4.9,10.4))return true  // the two approach roads
 if(x>=57&&x<=121&&a<4.17)return true
 if(x>=121&&x<=218&&a<(x>=182&&x<=195?2.75:6.6))return true
 if(x>76.5&&x<83.5&&a<52.55)return true
 if(x>=-18.5&&x<=102.3&&a>48.7&&a<52.55)return true
 if(x>=19&&x<=101&&a>46.22&&a<47.65)return true
 if(x>73.5&&x<87.5&&a>44.4&&a<52.4)return true
 if(x>=-17&&x<=10&&a>=16.3&&a<=17.9)return true
 if(x>=-18.45&&x<=-15.5&&a<=52.4)return true
 if(x>=-9&&x<=10&&a>=16&&a<=18)return true
 if(x>59&&x<=80&&Math.abs(a-18)<1.36)return true
 if(x>=66&&x<=75&&a>15.4&&a<20.5)return true
 if(x>=101&&x<=128&&a>32.7&&a<36.3)return true
 if(x>=124&&x<=128.4&&a>=32.6&&a<=36.4)return true
 if(x>=123&&x<=128.9&&a<=34)return true
 if(x>=131&&x<=145&&a<=16&&Math.hypot(x-130,y)<13.45)return true
 if(x>=179&&x<182&&a<9)return true
 if(x>=180&&x<=196&&a>=6.95&&a<=9)return true
 if(x>=194&&x<=196.55&&a<=29.4)return true
 if(x>=196&&x<205&&a>=29&&a<=31)return true
 if(x>=199&&x<=215&&a<=10&&(a<4.2||Math.abs(x-207)>2))return true
 // Parking loop and through aisles in the reference map frame
 const X=.99756*tx+.06976*ty+133,Y=.99756*ty-.06976*tx-298
 const u=.97782*X-.20944*Y,v=.20944*X+.97782*Y
 if(tx>75&&tx<84&&ty>=144&&ty<=177)return true
 if(u>=-222&&u<=240&&Math.abs(v)<=96){
  if(Math.abs(Math.abs(v)-92)<4.5||Math.abs(u+218)<4||Math.abs(u-235)<5)return true
  if(Math.abs(Math.abs(v)-73)<3.5&&u<235)return true
  if([-207,-81,38,106,204].some(j=>Math.abs(j-u)<2.7)&&!(v< -77&&v> -87&&u<33&&u> -169))return true
 }
 return false
}
function pathSurface(x,y){
 const a=Math.abs(y),near=(X,Y,r)=>Math.hypot(x-X,a-Y)<r
 // R28: the parikrama is inside the temple, round the Garbhagriha (walls in inner.js).
 if(x>=-6.4&&x<=9.6&&a>=5.3&&a<=7.5)return true
 if(x>=-6.4&&x<=-4&&a<=7.5)return true
 if(stand(x,y))return true
 if(x>=214&&x<=218.5&&y>=-47&&y<=6)return true   // from the gate to the e-rides
 if(townPath(x,y))return true
 if(x>150&&inCourt(y))x=back(x)
 if(x>=6.1&&x<=11.75&&a<11.85)return true
 if(x>=-.13&&x<10.1&&a<1.65)return true
 if(x>=122&&x<=131&&[14,20,26,32].some(j=>near(126,j,.73)))return false
 if(x>=123&&x<=129&&a>=8.4&&a<32.7)return true
 if(x>=102.55&&x<=129.2&&a>=36.55&&a<55)return false
 if(x>144&&x<182&&Math.abs(a-2.55)<.86&&[146,150,154,158,162,166,170,174,178,181].some(j=>Math.abs(x-j)<.78))return false
 if(x>98.5&&x<=102.38&&a>=32.6&&a<=52.55)return ![32,39,46,53].some(j=>Math.abs(x-99)<.79&&Math.abs(a-j)<.79)
 if(x>=9.85&&x<57){
  if(a<1.35)return true
  if(x>14.45&&x<16.55&&a<8.6)return true
  if(x>=9.85&&x<=21.4&&a>2.2&&a<7.5){
   if(Math.abs(x-18.2)<1&&a<3.4)return false
   for(let t of [Math.PI/12,Math.PI/4,5*Math.PI/12])for(let k of [-1,1])if(near(15.5+k*5.65*Math.cos(t),5.65*Math.sin(t),.84))return false
   return true
  }
  if(a>8.45&&a<12&&x<21)return true
  if(a>=12&&a<15.3&&x>12.75&&x<15.84)return true
  if(a>13.8&&a<15.35&&x<15.84&&x>9.6)return true
  if(x>=22&&x<48&&a<6.1){
   if((x<23||x>47)&&a>1.38)return false
   if(x>37&&x<45&&a>5.3)return false
   for(let t of [Math.PI/12,Math.PI/4,5*Math.PI/12])for(let k of [-1,1])if(near(41+k*5.65*Math.cos(t),5.65*Math.sin(t),.87))return false
   return true
  }
 }
 if(x>9.32&&x<11.67&&a>14&&a<52.6)return true
 if(x>9.32&&x<11.67&&y>51&&y<80)return true
 if(x>6&&x<15&&y>=58&&y<80)return true
 if(y>=64&&y<=72&&x>=-24&&x<=134)return true
 return false
}
// Half-metre flood fill for the two-way path network. Cache the next turn toward the mandap.
let field,fieldRevision
export function routeHome(x,y){
 const w=1400,n=w*1100,key=(x,y)=>Math.round(2*x)+940+w*(Math.round(2*y)+120)
 if(!field||fieldRevision!==collisionRevision){
  fieldRevision=collisionRevision
  field=new Int32Array(n);const q=new Int32Array(n);let head=0,tail=1
  const goal=key(10,0);field[goal]=goal;q[0]=goal
  while(head<tail){
   const i=q[head++]
   for(const j of [i-1,i+1,i-w,i+w]){
    if(field[j]!==0)continue
    if(accessible((j%w-940)/2,(Math.floor(j/w)-120)/2)){field[j]=i;q[tail++]=j}
    else field[j]=-1
   }
  }
 }
 let j=key(x,y)
 if(!(field[j]>0)){
  j=[j+1,j-1,j+w,j-w,j+w+1,j+w-1,j-w-1,j-w+1].find(k=>field[k]>0)
  if(!j)return null
 }
 let target
 for(let i=0;i<7;i++){
  if(i)j=field[j]
  const X=(j%w-940)/2,Y=(Math.floor(j/w)-120)/2
  let clear=true
  for(let n=1;n<=14;n++)if(!accessible(x+(X-x)*n/14,y+(Y-y)*n/14)){clear=false;break}
  if(!clear)continue
  target=[X,Y]
 }
 return target
}

// The portal faces the mandap. Local axes are across the doorway, up, and outward.
function sanctumPortal(T,root){
 const portal=new T.Group()
 portal.position.set(6.07,2.22,0);portal.rotation.y=Math.PI/2;root.add(portal)
 const blocks=[],round=[],stone=0xe4e7ec,shade=0xb9bec6,gold=0xf0bb4a,silver=0xd9dde3,dark=0x4a4d55
 const box=(...a)=>blocks.push(a),oval=(...a)=>round.push(a)
 function stroke(x,y,X,Y,z,r,c){
  oval((x+X)/2,(y+Y)/2,z,Math.hypot(X-x,Y-y)+r,r,r,c,Math.atan2(Y-y,X-x))
 }
 function rosette(x,y,z,r){
  for(let j=0;j<8;j++){
   const a=j*Math.PI/4
   oval(x+r*.57*Math.cos(a),y+r*.57*Math.sin(a),z,r,.36*r,.07,stone,a)
  }
  oval(x,y,z+.04,.55*r,.55*r,.08,gold)
 }
 function crown(x,y,z,r){
  for(let j=0;j<4;j++)oval(x,y+j*r*.23,z,r*(1-j*.2),r*.4,.15,gold)
 }
 for(const k of [-1,1]){
  box(k*2.93,2.44,.13,2.02,4.88,.43,stone)
  for(let j=0;j<3;j++){
   const x=k*(1.98+j*.137)
   box(x,2.25,.42,.13,4.5,.25,shade)
   for(let i=0;i<26;i++)box(x,.097+i*.17,.58,.144,.135,.105,stone)
  }
  const p=k*3.69
  box(p,2.67,.39,.64,5.34,.78,stone)
  for(const y of [.15,.36,.55,1.15,1.29,2.95,3.16,4.54,4.72,5.08]){
   box(p,y,.39,.88,.13,.96,shade);box(p,y+.07,.39,.91,.07,.99,stone)
  }
  for(let j=0;j<5;j++)rosette(p,1.55+j*.29,.805,.123)
  // Clocks mounted on the outer jambs, with contrasting bezels.
  oval(p,3.65,.92,.72,.72,.13,k<0?shade:dark)
  oval(p,3.65,1,.602,.602,.045,0xfff6dd)
  for(let i=0;i<12;i++){
   const a=i*Math.PI/6
   box(p+.25*Math.cos(a),3.65+.25*Math.sin(a),1.03,.053,.016,.015,dark,a)
  }
  stroke(p,3.65,p-.115,3.73,1.05,.026,dark)
  stroke(p,3.65,p+.135,3.82,1.05,.018,dark)
  // Embossed silver door panels with lotus roundels, as on the real silver front. No figures are drawn.
  const x=k*2.86
  box(x,2.22,.41,1.04,3.74,.18,shade)
  for(let j=0;j<4;j++){const y=.86+j*.9
   box(x,y,.52,.86,.78,.06,stone);box(x,y,.56,.7,.62,.05,shade);rosette(x,y,.63,.21)
   for(const u of [-1,1])for(const v of [-1,1])oval(x+u*.29,y+v*.25,.62,.1,.1,.06,gold)}
  for(const d of [-1,1])box(x+d*.5,2.22,.56,.05,3.7,.08,gold)
 }
 box(0,5.49,.12,7.35,2.21,.48,stone)
 for(const [y,w] of [[4.43,5.12],[4.59,5.46],[4.8,6.04],[5.39,6.27],[6.62,6.3]])box(0,y,.46,w,.14,.43,shade)
 for(let i=-6;i<=6;i++){
  const x=i*.442
  box(x,5.1,.43,.393,.48,.35,stone)
  rosette(x,5.1,.63,.156)
  box(x,4.69-.08*Math.cos(i),.74,.275,.285,.042,gold,.13*Math.sin(i))
 }
 // Carved band above the lintel: a row of lotus roundels between beads.
 box(0,6,.42,4.48,1.19,.17,gold)
 box(0,6,.52,4.34,1.08,.05,shade)
 for(let j=-3;j<=3;j++)rosette(j*.6,6,.62,j?.2:.3)
 for(let i=-14;i<=14;i++)for(const y of [5.52,6.48])oval(i*.15,y,.58,.09,.09,.07,stone)
 for(const [rows,geo] of [[blocks,new T.BoxGeometry()],[round,new T.SphereGeometry(.5,12,8)]]){
  const mesh=new T.InstancedMesh(geo,new T.MeshStandardMaterial({roughness:.38,metalness:.28}),rows.length)
  const obj=new T.Object3D()
  rows.forEach(([x,y,z,w,h,d,c,a=0],i)=>{
   obj.position.set(x,y,z);obj.rotation.z=a;obj.scale.set(w,h,d);obj.updateMatrix()
   mesh.setMatrixAt(i,obj.matrix);mesh.setColorAt(i,new T.Color(c))
  })
  mesh.receiveShadow=true;portal.add(mesh)
 }
 const light=new T.PointLight(0xffe4b0,19,8)
 light.position.set(0,4.7,2.3);portal.add(light)
}
