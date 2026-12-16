import {collisionRevision,unblocked} from "./collision.js?r27"

// Temple-local coordinates in metres. One surface definition for the visitor and model.
const mix=(x,a,b)=>Math.min(1,Math.max(0,(x-a)/(b-a)))
export function elevation(x,y){
 const a=Math.abs(y)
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
 const mats={}
 function slab(x,y,z,w,d,h,col=0xe4c1a4,angle=0){
  if(!mats[col])fest.wash(mats[col]=new T.MeshStandardMaterial({color:col,roughness:.78}))
  let m=new T.Mesh(new T.BoxGeometry(w,h,d),mats[col]);m.position.set(x,z-h/2,-y);m.rotation.x=angle;m.castShadow=m.receiveShadow=true;root.add(m);return m
 }
 const cream=0xf4e4cc,rose=0xb37458,gold=0xc69076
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
  for(const [x,w] of [[12.5,3],[19,4]])slab(x,y,11.18,w,.4,9.4)
  slab(15.5,y,11.18,3,.4,5.72)
  for(const k of [-1,1]){
   const x=15.5+k*1.43
   slab(x,y,5.52,.28,.64,3.74,rose)
   for(const z of [2.11,2.27,5.08,5.34])slab(x,y,z,.43,.83,.135,gold)
   // Open brass leaves folded back against the jambs
   for(let i=0;i<8;i++)slab(x,y+side*(.38+i*.15),4.56,.05,.052,2.76,gold)
   for(const z of [1.92,2.55,4.54])slab(x,y+.9*side,z,.1,1.21,.085,gold)
   const l=15.5+k*3.02
   for(let i=-8;i<=8;i++)slab(l+i*.19,1.85*side,2.95,.04,.047,1.1,gold)
   for(const z of [2,2.54,2.95])slab(l,side*1.85,z,3.18,.065,.065,gold)
  }
  for(let i=0;i<3;i++)slab(15.5,y,5.4+i*.16,3.6+.26*i,1+.18*i,.16,i===1?gold:rose)
  for(const part of root.children.slice(first))if(part.position.x<22)part.position.y+=.42
 }
}
export function accessible(x,y){return pathSurface(x,y)&&unblocked(x,y)}

function pathSurface(x,y){
 const a=Math.abs(y),near=(X,Y,r)=>Math.hypot(x-X,a-Y)<r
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
