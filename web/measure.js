// measure.js - R30: corrections measured on satellite views and photographs, applied to the model as it loads.
// 1. The main gate really stands 13 m further out than it was modelled. The covered way (150 to 178 m) is lengthened.
// 2. The upper storey of the temple was a low band. In photographs the wings and the rear mandap have a full second storey,
//    about as high as the ground floor; the front mandap has a lower one. All in the temple's own axes, metres.
const A=150,B=178,D=13
export const out=x=>x<=A?x:x>=B?x+D:x+(x-A)*D/(B-A)          // modelled position to real position
export const back=x=>x<=A?x:x>=B+D?x-D:A+(x-A)*(B-A)/(B-A+D)  // and the other way
export const inCourt=y=>Math.abs(y)<=58
const C=.997564,S=.069756
const toLocal=(x,z)=>[C*x+S*z,S*x-C*z],toWorld=(u,v)=>[C*u+S*v,S*u-C*v]
export const STOREY={floor:8.36,eave:10.81,wings:4.3,front:1.05,split:31.6}
export const raise=(z,u)=>{const {floor,eave,wings,front,split}=STOREY,h=u<split?wings:front;return z<=floor?z:z>=eave?z+h:z+(z-floor)*h/(eave-floor)}
// Cut triangles at the plane u=split, so the front mandap's roof can stay lower than the wings behind it.
function halves(T,geo){
 const p=geo.attributes.position,uv=geo.attributes.uv,sides=[[[],[]],[[],[]]]
 for(let i=0;i<p.count;i+=3){
  const t=[0,1,2].map(j=>({p:[p.getX(i+j),p.getY(i+j),p.getZ(i+j)],t:uv?[uv.getX(i+j),uv.getY(i+j)]:[0,0]}));for(const q of t)q.d=toLocal(q.p[0],q.p[2])[0]-STOREY.split
  for(const [k,s] of [[0,-1],[1,1]]){const poly=[]
   for(let j=0;j<3;j++){const a=t[j],b=t[(j+1)%3];if(a.d*s>=0)poly.push(a);if(a.d*b.d<0){const f=a.d/(a.d-b.d),m=(x,y)=>x.map((v,n)=>v+(y[n]-v)*f);poly.push({p:m(a.p,b.p),t:m(a.t,b.t)})}}
   for(let j=1;j<poly.length-1;j++)for(const q of [poly[0],poly[j],poly[j+1]]){sides[k][0].push(...q.p);sides[k][1].push(...q.t)}}
 }
 return sides.map(([v,t])=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(t,2));return g})
}
// Returns the corrected pieces of one loaded mesh.
export function corrected(T,geo,id){
 const a=geo.attributes.position;let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9,z0=1e9,z1=-1e9
 for(let i=0;i<a.count;i++){const [u,v]=toLocal(a.getX(i),a.getZ(i)),z=a.getY(i);u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v);z0=Math.min(z0,z);z1=Math.max(z1,z)}
 const um=(u0+u1)/2,vm=(v0+v1)/2
 if(u1>A&&inCourt(vm)){
  const d=out(um)-um,small=u1-u0<4
  for(let i=0;i<a.count;i++){let [u,v]=toLocal(a.getX(i),a.getZ(i));u=small?u+d:out(u);if(z1<.45)u=Math.min(u,217.6);const [x,z]=toWorld(u,v);a.setX(i,x);a.setZ(i,z)}
  return [geo]
 }
 if(z1<=STOREY.floor+.02||um<-13||um>62||Math.abs(vm)>17||id>=8806)return [geo]
 if(id>=6583&&id<=8456||id>8456&&um<10.5&&(Math.abs(vm)<9.5||z0>17)){          // spires keep their own height; the two side ones stand on the raised roof
  if(id>=7777&&id<=8456||id>8456&&Math.abs(vm)>9.5)geo.translate(0,3.2,0)
  return [geo]
 }
 const pyramid=id>=996&&id<=1011,parts=!pyramid&&u0<STOREY.split-1.2&&u1>STOREY.split+1.2?halves(T,geo):[geo]
 parts.forEach((g,k)=>{const q=g.attributes.position,u=parts.length>1?(k?99:0):pyramid?99:um;for(let i=0;i<q.count;i++)q.setY(i,raise(q.getY(i),u))})
 return parts
}
