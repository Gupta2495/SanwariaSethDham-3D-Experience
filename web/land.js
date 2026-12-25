// land.js - R28: real greenery, paving, water and trees of Mandphiya on the ground plane.
// land.png: R greenery, G paving and bare pale ground, B water; 2.5 m cells. trees.json: [x, y, crown radius, shade], map frame.
import {weathered} from './surfaces.js?r41'
export const LAND={x:-561,y:-527.5,w:1105,h:980}
export function land(T,scene,ground,render){
 const map=new T.TextureLoader().load('land.png?r41',()=>render())
 const before=ground.onBeforeCompile;ground.onBeforeCompile=(sh,r)=>{before?.(sh,r);sh.uniforms.land={value:map}
  sh.fragmentShader='uniform sampler2D land;\n'+sh.fragmentShader.replace('/*LAND*/',`
   vec2 q=(vec2(p.x,-p.y)-vec2(${LAND.x.toFixed(1)},${LAND.y.toFixed(1)}))/vec2(${LAND.w}.,${LAND.h}.);vec2 in01=smoothstep(vec2(0.),vec2(.02),q)*smoothstep(vec2(0.),vec2(.02),1.-q);
   float on=in01.x*in01.y;vec2 wob=(texture2D(grit,p/9.).rg-.5)*.0045;vec4 k=texture2D(land,clamp(q+wob,0.,1.))*on;
   float gr=smoothstep(.3,.62,k.r+(a.r-.5)*.22);vec3 grass=mix(vec3(.105,.175,.05),vec3(.225,.29,.095),b.g)*(.72+.56*a.r)*(.85+.3*texture2D(grit,p/1.1).r);
   vec3 earth=c*vec3(.95,.93,.92);vec3 pale=vec3(.60,.545,.455)*(.84+.2*b.g+.16*f.g)*(.93+.14*a.r);
   c=mix(c,earth,on);c=mix(c,pale,smoothstep(.35,.75,k.g)*.75);c=mix(c,grass,gr*.94);
   vec3 wet=mix(vec3(.05,.085,.075),vec3(.13,.18,.16),.5+.5*texture2D(grit,p/19.).g);c=mix(c,vec3(.27,.23,.15),smoothstep(.12,.4,k.b));c=mix(c,wet,smoothstep(.38,.55,k.b));`)}
 fetch('trees.json?r41').then(r=>r.json()).then(trees=>{
  const g=new T.IcosahedronGeometry(1,1),a=g.attributes.position,v=new T.Vector3()
  for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i);v.multiplyScalar(1+.2*Math.sin(v.x*9.1+v.y*4.3)*Math.sin(v.y*8.7+v.z*5.1)+.09*Math.sin(17*v.z+11*v.x));a.setXYZ(i,v.x,v.y,v.z);v.normalize();g.attributes.normal.setXYZ(i,v.x,v.y,v.z)}
  const leaf=new T.MeshStandardMaterial({roughness:.95});weathered(T,leaf,'leaf',true)
  const crowns=new T.InstancedMesh(g,leaf,trees.length*3),trunks=new T.InstancedMesh(new T.CylinderGeometry(.7,1,1,6),new T.MeshStandardMaterial({color:0x5d4c3c,roughness:1}),trees.length)
  const o=new T.Object3D(),col=new T.Color(),tones=[0x3f6430,0x4a6d33,0x55783a,0x5f8040,0x6b8747]
  trees.forEach(([x,y,r,s],i)=>{
   const h=2.1+r*.75,n=k=>{const q=Math.sin(i*12.9898+k*78.233)*43758.5453;return q-Math.floor(q)}
   o.rotation.set(0,n(1)*6.3,0);o.position.set(x,h/2-.15,-y);o.scale.set(.09+.035*r,h,.09+.035*r);o.updateMatrix();trunks.setMatrixAt(i,o.matrix)
   for(let k=0;k<3;k++){const t=n(2)*6.3+k*2.1,d=k?r*.42:0,f=k?.68:.86;o.rotation.y=n(k+4)*6.3
    o.position.set(x+d*Math.cos(t),h+r*(k?.32:.5),-y+d*Math.sin(t));o.scale.set(r*f,r*f*(.74+.16*n(k+7)),r*f);o.updateMatrix();crowns.setMatrixAt(i*3+k,o.matrix)
    crowns.setColorAt(i*3+k,col.setHex(tones[(s+k+i)%5]))}
  })
  for(const m of [crowns,trunks]){m.castShadow=m.receiveShadow=true;scene.add(m)}
  render()
 }).catch(()=>{})
}
