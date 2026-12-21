import {collisionRevision,unblocked} from "./collision.js?r38"

// Temple-local coordinates in metres. One surface definition for the visitor and model.
const mix=(x,a,b)=>Math.min(1,Math.max(0,(x-a)/(b-a)))
const stand=(x,y)=>x>=199&&x<=216.6&&y>=-20&&y<=-12  // R23: moved 13 m west, clear of the real covered corridor
// R23: covered approach centreline (temple-local metres), shared with artwork/model/approach.py.
export const approachLine=[[236.9,-111.7],[236.3,-104.8],[235.6,-97.8],[235.0,-90.8],[234.4,-83.6],[233.9,-75.9],[233.3,-67.9],[232.7,-59.9],[232.2,-51.9],[231.6,-44.0],[231.0,-36.0],[230.3,-28.0],[229.7,-20.0],[229.0,-12.1],[228.2,-4.0],[227.3,4.2],[226.2,12.5],[225.1,20.5],[224.2,28.2],[223.3,35.5],[222.6,42.3],[221.9,48.9],[221.3,55.6],[220.7,62.2],[220.1,68.9],[219.0,75.5],[216.8,82.0],[214.1,88.5],[211.1,95.0],[207.2,101.4],[202.8,107.7],[198.5,113.9],[194.1,119.5],[189.8,124.9],[184.6,130.3],[178.0,135.7],[170.7,140.6],[163.7,144.0],[156.8,146.8],[150.0,149.3],[143.1,151.1],[136.4,152.5],[129.5,154.0],[122.4,155.7],[115.5,157.5],[109.1,159.5],[103.0,161.6]]
function southApproach(x,y){
 for(let i=0;i<approachLine.length-1;i++){
  const [ax,ay]=approachLine[i],[bx,by]=approachLine[i+1],dx=bx-ax,dy=by-ay
  const t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy)))
  if(Math.hypot(x-ax-t*dx,y-ay-t*dy)<12.2)return true
 }
 return false
}
export function elevation(x,y){
 const a=Math.abs(y)
 if(stand(x,y))return .37
 if(southApproach(x,y))return .37
 if(x>=-13.3&&x<=-9&&a<=12.1)return 2.22
 if(x>=197&&x<=201&&a<11)return 1.75-.139*Math.min(10,Math.floor((x-197)/.36))
 if(x>=179&&x<197&&a<11)return 1.75
 if(x>=194&&x<=197&&a>=11&&a<30)return 1.75-.695*(mix(a,11,19.34)+mix(a,21.14,29.48))
 if(x>=-18&&x<=-14&&a<52)return 1.77
 if(y>136&&y<=164&&x>=68&&x<=109)return .37
 if(x>=77&&x<=85&&y>=71&&y<=143)return .365
 if(x>=6&&x<=15&&y>=56&&y<=60)return 1.75-.167*Math.floor((y-56)/.4)
 if(x>=-9.8&&x<=57&&a<=(x<23?13.36:7.5))return (Math.abs(x-15.5)<6.2||Math.abs(x-41)<6.2)&&a<6.25?2.29:2.22
 if(x>=57&&x<59&&a<=5.5)return 2.22-.1175*Math.floor((x-57)/.5)
 if(x>=8&&x<=17&&a>=13.36&&a<15.5)return 2.22-.1175*Math.floor((a-13.36)/.535)
 if(x>=-20&&x<=182&&a<=56){
  if(!pathSurface(x,y)&&x>18&&x<121&&a>5.5&&a<46)return 1.14
  if(x<=132||a<=7.2||Math.hypot(x-130,y)<=17)return 1.75
 }
 if(x>=-18&&x<=-14&&a<52)return 1.77
 if(y>136&&y<=164&&x>75||x>=197&&x<218)return .37
 return y>164?.15:.08
}
export function passages(T,s,fest){
 const root=new T.Group();root.rotation.y=-Math.PI/45;s.add(root)
 sanctumPortal(T,root)
 const mats={}
 function slab(x,y,z,w,d,h,col=0xe4c1a4,angle=0){
  if(!mats[col])fest.wash(mats[col]=new T.MeshStandardMaterial({color:col,roughness:.78}))
  let m=new T.Mesh(new T.BoxGeometry(w,h,d),mats[col]);m.position.set(x,z-h/2,-y);m.rotation.x=angle;m.castShadow=m.receiveShadow=true;root.add(m);return m
 }
 const cream=0xf4e4cc,rose=0xb37458,gold=0xc69076
 // Flush landing from the recessed doorway to the inner mandap.
 slab(7.68,0,2.225,3.21,6.6,.055,cream)
 for(const side of [-1,1])slab(7.68,side*1.81,2.23,3.21,.07,.012,gold)
 // Three open-front stalls. Keep the through lane and approach clear.
 slab(209.9,-16,.37,13.8,8,.4,0x687379)
 slab(216.7,-16,.55,.2,8,.2,cream)
 for(const y of [-19,-17,-15,-13])slab(213,y,.38,4,.09,.02,0xffebad)
 slab(215,-16,.38,.09,6,.02,0xffebad)
 for(const y of [-14,-18])slab(216.7,y,2.65,.12,.12,2.2,0x254447)
 const board=document.createElement('canvas');board.width=1024;board.height=192
 const ctx=board.getContext('2d')
 ctx.fillStyle='#104447';ctx.fillRect(0,0,1024,192)
 ctx.strokeStyle=ctx.fillStyle='#fff4ce';ctx.lineWidth=6;ctx.strokeRect(9,9,1006,174)
 ctx.font='bold 88px sans-serif';ctx.textAlign='center';ctx.fillText('P   |   SEGWAY',512,128)
 const ink=new T.CanvasTexture(board);ink.colorSpace=T.SRGBColorSpace
 const sign=new T.Mesh(new T.PlaneGeometry(5.12,.96),new T.MeshBasicMaterial({map:ink}))
 sign.rotation.y=-Math.PI/2;sign.position.set(216.62,2.47,16);root.add(sign)
 // Level rear extension and flush stone inlay around the sanctum
 slab(-11.1,0,2.22,4.4,24.2,1.46,cream)
 slab(-13.18,0,3.04,.14,24,.86,rose)
 for(const x of [-12.39,-10.45])slab(x,0,2.24,.065,23.6,.024,gold)
 for(const side of [-1,1]){
  for(const y of [10,11.8])slab(-.7,side*y,2.24,21.9,.06,.025,gold)
 }
 slab(87.5,152,.364,39,8,.38,0xb8b5a9)
 slab(81,107,.365,8,82,.415,0xc5bfb4)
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

function pathSurface(x,y){
 const a=Math.abs(y),near=(X,Y,r)=>Math.hypot(x-X,a-Y)<r
 if(x>=-12.9&&x<=-9&&a<=11.8)return true
 if(x>=-9&&x<12&&a>=9.7&&a<11.85)return true
 if(stand(x,y))return true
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
 if(x>=77&&x<=85&&y>=68&&y<=160)return true
 if(x>=68&&x<=106&&y>=143&&y<=161)return true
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
 if(y>=-56&&y<=5&&Math.abs(Math.abs(x-207)-6)<3)return true
 if(x>=102&&y>5)for(let k of [-6,6]){
  if(Math.abs(Math.hypot((x-102)/(105+k),(y-5)/(147+k))-1)<.019)return true
 }
 if(x>=79&&x<=102&&Math.abs(Math.abs(y-152)-6)<3)return true
 // Parking loop and through aisles in the reference map frame
 const X=.99756*x+.06976*y+133,Y=.99756*y-.06976*x-298
 const u=.97782*X-.20944*Y,v=.20944*X+.97782*Y
 if(x>75&&x<84&&y>=144&&y<=177)return true
 if(u>=-222&&u<=240&&Math.abs(v)<=96){
  if(Math.abs(Math.abs(v)-92)<4.5||Math.abs(u+218)<4||Math.abs(u-235)<5)return true
  if(Math.abs(Math.abs(v)-73)<3.5&&u<235)return true
  if([-207,-81,38,106,204].some(j=>Math.abs(j-u)<2.7)&&!(v< -77&&v> -87&&u<33&&u> -169))return true
 }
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
 const blocks=[],round=[],stone=0xf0dbc1,shade=0xcab192,gold=0xe7b95c,silver=0xd5cdc0,dark=0x594330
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
  // Inset repoussé guardian, headdress, raised hand and gada.
  const x=k*2.86
  box(x,2.22,.41,1.04,3.74,.18,dark)
  box(x,2.22,.515,.94,3.62,.052,0x948679)
  for(const d of [-1,1]){
   box(x+d*.48,2.22,.58,.05,3.7,.07,gold)
   stroke(x+d*.105,1.68,x+d*.15,.91,.61,.17,silver)
   oval(x+d*.15,.83,.65,.24,.14,.18,silver)
   stroke(x+d*.18,2.64,x+d*.32,2.23,.65,.13,silver)
   stroke(x+d*.32,2.23,x+d*.29,d===k?2.04:2.55,.71,.115,silver)
   oval(x+d*.06,3.02,.806,.039,.025,.025,dark)
  }
  oval(x,2.38,.63,.54,.82,.25,silver)
  oval(x,1.84,.65,.58,.73,.27,0xc3ad85)
  oval(x,2.12,.78,.51,.09,.06,gold)
  oval(x,3,.68,.35,.46,.26,silver);crown(x,3.22,.68,.405)
  oval(x,2.56,.77,.13,.17,.06,gold)
  box(x+k*.34,1.77,.79,.047,1.83,.05,gold)
  oval(x+k*.34,1.03,.79,.23,.32,.2,gold)
  rosette(x,3.8,.6,.14)
 }
 box(0,5.49,.12,7.35,2.21,.48,stone)
 for(const [y,w] of [[4.43,5.12],[4.59,5.46],[4.8,6.04],[5.39,6.27],[6.62,6.3]])box(0,y,.46,w,.14,.43,shade)
 for(let i=-6;i<=6;i++){
  const x=i*.442
  box(x,5.1,.43,.393,.48,.35,stone)
  rosette(x,5.1,.63,.156)
  box(x,4.69-.08*Math.cos(i),.74,.275,.285,.042,gold,.13*Math.sin(i))
 }
 // Sheshashayi Vishnu above the lintel, on seven hoods over the ocean.
 box(0,6,.42,4.48,1.19,.17,gold)
 box(0,6,.52,4.34,1.08,.05,0x225457)
 for(let j=0;j<3;j++)for(let i=-9;i<=9;i++)
  oval(i*.222,5.56+j*.056+.017*Math.sin(i*1.7),.56,.28,.034,.04,0x77bdb3)
 for(let i=0;i<18;i++)oval(-1.41+i*.166,5.79,.63,.32,.18,.14,0xbc9356)
 for(let j=-3;j<=3;j++){
  const a=j*.41
  const x=-1.27+.49*Math.sin(a),y=6.02+.36*Math.cos(a)
  stroke(-1.48,5.87,x,y,.64,.055,gold)
  oval(x,y,.68,.148,.25,.09,gold,-a)
  oval(x,y+.04,.73,.045,.06,.03,dark)
 }
 const blue=0x68b9d1
 oval(-1.13,6.04,.78,.28,.26,.15,blue);crown(-1.14,6.16,.78,.23)
 oval(-.64,5.99,.78,.84,.275,.16,blue,-.11)
 stroke(-.9,6,-1.4,5.96,.85,.082,blue)
 stroke(-.88,6.03,-.39,5.9,.87,.074,blue)
 stroke(-.75,6.07,-.57,6.27,.8,.062,blue)
 oval(-.55,6.31,.82,.15,.15,.055,gold)
 oval(.09,5.97,.76,.99,.23,.17,gold)
 stroke(.27,6.02,1.22,5.91,.79,.12,gold)
 stroke(.24,5.94,1.31,5.88,.84,.08,blue)
 oval(1.53,6,.74,.28,.43,.16,0xd36244)
 oval(1.48,6.23,.77,.17,.2,.11,gold);crown(1.48,6.34,.77,.15)
 stroke(1.48,6.08,1.24,5.91,.85,.065,gold)
 for(const [rows,geo] of [[blocks,new T.BoxGeometry()],[round,new T.SphereGeometry(.5,12,8)]]){
  const mesh=new T.InstancedMesh(geo,new T.MeshStandardMaterial({roughness:.56,metalness:.23}),rows.length)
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
