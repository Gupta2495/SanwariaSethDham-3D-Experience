import {out} from './measure.js?r41'
// Local-space broad phase shared by visitor movement and traffic.
const size=12,clearance=.22,cells=new Map()
const cell=(x,y)=>`${x}/${y}`
export let collisionRevision=0

export function registerBox(x,y,w,d,angle=0){
 if(![x,y,w,d,angle].every(Number.isFinite)||w<=0||d<=0)return
 const c=Math.cos(angle),s=Math.sin(angle),a=w/2,b=d/2
 const X=Math.abs(c)*a+Math.abs(s)*b+clearance,Y=Math.abs(s)*a+Math.abs(c)*b+clearance
 const box={x,y,c,s,a,b}
 for(let i=Math.floor((x-X)/size);i<=Math.floor((x+X)/size);i++){
  for(let j=Math.floor((y-Y)/size);j<=Math.floor((y+Y)/size);j++){
   const k=cell(i,j)
   if(!cells.has(k))cells.set(k,[])
   cells.get(k).push(box)
  }
 }
 collisionRevision++
}

export function unblocked(x,y){
 const boxes=cells.get(cell(Math.floor(x/size),Math.floor(y/size)))
 return !boxes?.some(({x:X,y:Y,c,s,a,b})=>{
  const dx=x-X,dy=y-Y
  const u=Math.max(0,Math.abs(c*dx+s*dy)-a),v=Math.max(0,Math.abs(c*dy-s*dx)-b)
  return u*u+v*v<clearance*clearance
 })
}

export function freeStep(x,y){
 return x>=-410&&x<=445&&y>=-145&&y<=405&&unblocked(x,y)
}

// Walls and rails follow the same individual runs as gallery.js, including the openings at the bends.
function galleryRun(x,y,angle,count,rail=true,width=5.65){
 const u=Math.cos(angle),v=Math.sin(angle),length=6*count,t=(length-6)/2
 registerBox(x+t*u,y+t*v,length,.26,angle)
 if(rail)registerBox(x+t*u+(width-.37)*v,y+t*v-(width-.37)*u,length,.075,angle)
 for(let i=0;i<count;i++)registerBox(x+(6*i-2.98)*u+.05*v,y+(6*i-2.98)*v-.05*u,.7,.7,angle)
}
export function galleryLayout(bay){
 // Leave the full depth of both corners free for perpendicular traffic.
 for(const side of [-1,1]){
  const y=side*53.04
  for(const x of [-16,-10,-4,2,19,25,31,37,43,49,55,61,67,73,79,85,91,97])
   bay(x,y,side===1?0:Math.PI,1,x>=-10&&x!==2&&x!==19&&x!==73&&x!==79&&x!==85&&x!==97)
  bay(102.97,side>0?45.9:-39.9,-Math.PI/2,2,false,4.8)
  bay(side>0?106:118,37*side,side===1?0:Math.PI,3,true,5.8)
  bay(130.4,side>0?28:-16,-Math.PI/2,3,false,8.9)
 }
 for(let y=-48;y<=48;y+=6)bay(-19.55,y,Math.PI/2,1,Math.abs(y)>=24&&Math.abs(y)<=42)
}
galleryLayout(galleryRun)
for(const sign of [-1,1]){
 for(const [x,w] of [[6.2,2.32],[14.6,2.37],[101.5,2.64]])registerBox(x,sign*53.04,w,.25)
 registerBox(-19.55,sign*51.94,.26,2.02)
}
for(const side of [-1,1]){
 for(const x of [146,150,154,158,162,166,170,174,178,181])for(const y of [2.55,7.48])registerBox(out(x),side*y,.94,.94)
 for(const angle of [45,65,85]){
  const a=angle*Math.PI/180
  registerBox(132+14.6*Math.cos(a),side*14.6*Math.sin(a),.92,.92)
 }
 registerBox(116,side*45.5,26,17)
 for(const x of [103,109,115,121])registerBox(x,side*37,.83,.83)
 for(const x of [74,87])registerBox(x,side*49,.83,.83)
 for(const y of [14,20,26,32])registerBox(126,side*y,.73,.73)
 // Leaves are folded against the jambs. Keep the opening clear.
 for(const [x,w] of [[12.9,2.2],[19,4]])registerBox(x,side*8,w,.4)
 for(const x of [14.07,16.93])registerBox(x,side*8.91,.28,1.25)
 for(const x of [15.5,41]){
  for(const a of [Math.PI/12,Math.PI/4,5*Math.PI/12])for(const k of [-1,1]){
   registerBox(x+k*5.65*Math.cos(a),side*5.65*Math.sin(a),1.1,1.1)
  }
 }
}

// Stone supports on the perimeter, cross aisles, annexes and connecting hall.
for(const side of [-1,1]){
 for(const x of [-9,-3.83,1.33,6.5,11.67,16.83,22])registerBox(x,side*12.6,1.18,1.18)
 for(const x of [-9,22])for(const y of [2.52,7.56])registerBox(x,side*y,1.18,1.18)
 registerBox(6.27,side*2.7,1.65,1.55)
 registerBox(6.49,side*3.7,.89,.96)
 for(const x of [22,27.2,32.4,37.6,42.8,48])registerBox(x,side*7,1.18,1.18)
 for(const x of [22,48,50,52,56])registerBox(x,side*2.35,1.18,1.18)
 for(const x of [22,31])for(const y of [7.5,12.5])registerBox(x,side*y,1.18,1.18)
 registerBox(50,side*7,1.18,1.18)
 for(const x of [-14.5])for(const y of [14,20])registerBox(x,side*y,1.14,1.14)
 for(const x of [-15])for(const y of [5,9])registerBox(x,side*y,1.14,1.14)
 for(const x of [-9,-3,3,9])registerBox(x,side*19,1.14,1.14)
 for(const x of [8.5,12.5])for(const y of [15,21])registerBox(x,side*y,1.14,1.14)
 registerBox(56.3,side*18,4.55,4.95)
 for(const y of [15.96,20.04])registerBox(59.05,side*y,.85,.85)
}

// Solid rooms are boxes in the temple model. Their flanking corridors stay open.
// R28: hollow parikrama round the sanctum (inner.js). Outer rear wall, sanctum rear wall, altar and silver counter.
registerBox(-8.32,0,3.23,20.1)
registerBox(-3.03,0,1.34,10)
registerBox(-1.08,0,1.7,6.6)
registerBox(5.75,0,.95,3.95)
registerBox(216.7,-42,.2,8)
for(const side of [-1,1]){
 registerBox(1.4,side*4.15,10.2,1.7)
 registerBox(-1.715,side*8.93,16.43,2.26)
 registerBox(9.2,side*8,5.4,.4)
 for(const y of [5.13,7.67])registerBox(6.6,side*y,.42,.3)
 for(const j of [1,2,4,5]){const a=side*j*Math.PI/6;registerBox(15.5+5.457*Math.cos(a),5.457*Math.sin(a),1.8,.08,a+Math.PI/2)}
 registerBox(out(188),side*18.95,10,17.5)
 registerBox(out(188),side*23,13,12)
 for(const y of [5,10.94])registerBox(out(198.96),side*y,3.36,.07)
}
registerBox(1,-26,8,10)
registerBox(46,11.5,10,6)
