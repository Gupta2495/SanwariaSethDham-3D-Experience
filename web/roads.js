// roads.js - R29: the real road network as continuous cast-concrete carriageways, on top of the ground and never under it.
// roads.json comes from artwork/model/roads29.py. Map frame, metres.
import {roadway,weathered} from './surfaces.js?r41'
// The satellite shows the temple 11.5 m further north and 3 m further west in the town than the model had it.
// The temple is the origin of the scene, so the town is moved instead.
export const SHIFT=[3,-11.5]
export const SHIFT_LOCAL=[.997564*3+.069756*11.5,.069756*3-.997564*11.5]   // the same move in the temple's own axes
const TOP=.07,VERGE=-.035
let lines=[]
// True on a carriageway, at least `inset` metres from its edge.
export function onRoad(X,Y,inset=.24){
 return lines.some(([w,p])=>{const h=w/2-inset
  for(let i=0;i<p.length-3;i+=2){const dx=p[i+2]-p[i],dy=p[i+3]-p[i+1],t=Math.max(0,Math.min(1,((X-p[i])*dx+(Y-p[i+1])*dy)/(dx*dx+dy*dy)))
   if(Math.hypot(X-p[i]-t*dx,Y-p[i+1]-t*dy)<h)return true}
  return false})
}
export function roads(T,scene,fest,render){
 return fetch('roads.json?r41').then(r=>r.json()).then(R=>{
  lines=R.l
  const flat=(p,z)=>{const n=p.length/2,v=new Float32Array(n*3),q=new Float32Array(n*3);for(let i=0;i<n;i++){v[i*3]=p[i*2];v[i*3+1]=z;v[i*3+2]=-p[i*2+1];q[i*3+1]=1}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(v,3));g.setAttribute('normal',new T.BufferAttribute(q,3));return g}
  const top=flat(R.p,TOP),way=new Float32Array(R.s.length*3);R.s.forEach((s,i)=>way.set([s,R.t[i],R.h[i]],i*3));top.setAttribute('way',new T.BufferAttribute(way,3))
  const put=(g,m)=>{const q=new T.Mesh(g,m);q.receiveShadow=true;scene.add(q);return q}
  const slab=new T.MeshStandardMaterial({color:0xb3aea3,roughness:.93});fest.wash(slab);roadway(T,slab);put(top,slab)
  const dust=new T.MeshStandardMaterial({color:0xb09a75,roughness:1});fest.wash(dust);weathered(T,dust,'dust');put(flat(R.g,VERGE),dust)
  const side=[],nn=[];for(const e of R.e)for(let i=0;i<e.length-3;i+=2){const a=[e[i],e[i+1]],b=[e[i+2],e[i+3]],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,n=[(b[1]-a[1])/l,0,(b[0]-a[0])/l]
   for(const [q,z] of [[a,TOP],[a,-.2],[b,-.2],[a,TOP],[b,-.2],[b,TOP]]){side.push(q[0],z,-q[1]);nn.push(...n)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(side,3));g.setAttribute('normal',new T.Float32BufferAttribute(nn,3))
  const edge=new T.MeshStandardMaterial({color:0x8e8576,roughness:1,side:T.DoubleSide});fest.wash(edge);put(g,edge)
  render()
 }).catch(()=>{})
}
