export function festival(T,s){
 const power={value:0}
 // World-space washes keep the repeating arcade and path lights to one shader pass.
 function wash(mat){
  const relief=mat.userData.relief
  mat.customProgramCacheKey=()=>relief||'original'
  mat.onBeforeCompile=shader=>{
   if(relief&&mat.map){
    const gain=relief==='grass'?'clamp(.63+detail*3.7,.66,1.43)':'clamp(.70+detail*.92,.73,1.17)'
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
     float detail=dot(texture2D(map,vMapUv).rgb,vec3(.2126,.7152,.0722));
     diffuseColor.rgb*=${gain};`)
   }
   shader.uniforms.festival=power
   shader.vertexShader='varying vec3 sitePos;\n'+shader.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
    vec3 wp=cameraPosition+(mvPosition.xyz*mat3(viewMatrix));
    sitePos=vec3(.997564*wp.x+.069756*wp.z,.069756*wp.x-.997564*wp.z,wp.y);`)
   shader.fragmentShader='varying vec3 sitePos;uniform float festival;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   if(festival>0.5){
    float u=sitePos.x, v=abs(sitePos.y), z=sitePos.z;
    vec3 amber=vec3(1.,.51,.13);
    float edge=min(abs(v-51.),min(abs(u+17.),abs(u-126.)));
    float arcade=(1.-smoothstep(2.,9.,edge))*step(-24.,u)*step(u,132.)*step(v,57.);
    float path=step(58.,u)*step(u,199.)*(1.-smoothstep(5.,12.,v));
    float gate=(1.-smoothstep(6.,12.,abs(u-189.)))*step(v,30.);
    float shrine=(1.-smoothstep(6.,16.,v))*step(-10.,u)*step(u,57.);
    float spill=pow(.5+.5*cos(1.0472*(v>42.?u:v)),2.);
    float beam=pow(.5+.5*cos(u*1.15+v*.35),2.);
    vec3 hues=mix(vec3(1.45,.018,.13),vec3(1.22,.03,.51),.5+.5*cos(.45*u));
    vec3 sideColor=sitePos.y>0.?vec3(.03,1.34,.24):vec3(.045,.49,2.1);
    vec3 rim=mix(sideColor,amber,smoothstep(5.2,6.5,z));
    vec3 glow=rim*arcade*(.5+spill*1.36)*smoothstep(1.,3.1,z);
    glow+=amber*(path*(.16+.45*pow(.5+.5*cos(u*.79),4.))+gate*(.3+spill));
    float inside=(1.-smoothstep(8.,10.,u))*(1.-smoothstep(3.,5.,v))*(1.-smoothstep(7.,10.,z));
    glow+=shrine*(.51+beam*1.36)*mix(hues,amber,inside)*smoothstep(1.6,3.4,z);
    float chapel=1.-smoothstep(2.7,6.6,length(vec2(u-57.,v-18.)));
    glow+=chapel*amber*(.42+.69*beam)*smoothstep(1.4,3.3,z);
    float road=abs(length(vec2((u-102.)/105.,(sitePos.y-5.)/147.))-1.);
    if(u>100.&&sitePos.y>5.)glow+=amber*(1.-smoothstep(.06,.14,road))*(.39+.28*sin((u-sitePos.y)*.64));
    outgoingLight+=diffuseColor.rgb*glow;
   }
   #include <opaque_fragment>`)
  }
 }
 const lamps=[]
 for(const [x,y,z,tx,ty,tz,color] of [[62,-14,1,43,0,8,0xff3988],[58,17,1,42,0,9,0x40ebce],[21,22,2,6,0,19,0xffab36],[16,-21,2,9,0,12,0x9c64ff]]){
  const l=new T.SpotLight(color,1050,52,.54,.63,1.75)
  l.position.set(.99756*x+.06976*y,z,.06976*x-.99756*y)
  l.target.position.set(tx*.99756,tz,.06976*tx);s.add(l,l.target);lamps.push(l);l.visible=false
 }
 const dots=[]
 for(let i of [-1,1]){
  for(const x of [55,59])for(const y of [16,20])dots.push([x,y*i,4.2])
  for(let x=-17;x<127;x+=6)dots.push([x,48*i,4.07])
  for(let x=68;x<121;x+=4)dots.push([x,5*i,3.1])
  for(let x=134;x<183;x+=4)dots.push([x,7*i,4.12])
  for(let j=3;j<=31;j++){let t=j*Math.PI/64;dots.push([102+(105+6*i)*Math.cos(t),5+(147+6*i)*Math.sin(t),6.38])}
 }
 let bulbs=new T.InstancedMesh(new T.SphereGeometry(.112,8,6),new T.MeshBasicMaterial({color:0xffebad}),dots.length)
 dots.forEach(([x,y,z],i)=>bulbs.setMatrixAt(i,new T.Matrix4().makeTranslation(.99756*x+.06976*y,z,.06976*x-.99756*y)))
 s.add(bulbs);bulbs.visible=false
 return {wash,set(on){power.value=+on;bulbs.visible=on;for(let l of lamps)l.visible=on}}
}
