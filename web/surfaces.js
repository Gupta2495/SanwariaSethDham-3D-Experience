// surfaces.js - R28: weathered materials painted in the shader, so nothing has to be downloaded.
// Concrete roads get cast slabs with joints, broom marks, wheel tracks, patches, stains and dusty edges.
// Town houses get windows, sunshades, floor lines and rain streaks. Soil, fields and leaves get variation.
const N=256
let noise
function build(T){
 if(noise)return noise
 let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647
 const grid=(n)=>{const g=Float32Array.from({length:n*n},rnd);return (x,y)=>{   // tileable value noise
  const fx=x*n/N,fy=y*n/N,i=Math.floor(fx),j=Math.floor(fy),s=t=>t*t*(3-2*t),a=s(fx-i),b=s(fy-j),q=(u,v)=>g[(v%n)*n+u%n]
  return (q(i,j)*(1-a)+q(i+1,j)*a)*(1-b)+(q(i,j+1)*(1-a)+q(i+1,j+1)*a)*b}}
 const fbm=list=>{const f=list.map(([n,w])=>[grid(n),w]);return (x,y)=>f.reduce((t,[g,w])=>t+g(x,y)*w,0)}
 const grit=fbm([[128,.55],[256,.45]]),cloud=fbm([[4,.5],[9,.27],[21,.15],[50,.08]]),vein=fbm([[5,.6],[13,.28],[37,.12]]),cover=grid(3)
 const broom=Float32Array.from({length:N},rnd),d=new Uint8Array(N*N*4)
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const k=4*(y*N+x),crack=Math.max(0,1-Math.abs(vein(x,y)-.5)*95)*(cover(x,y)>.52?1:0)
  d[k]=255*grit(x,y);d[k+1]=255*Math.min(1,Math.max(0,(cloud(x,y)-.5)*1.9+.5));d[k+2]=255*crack
  d[k+3]=255*(.6*broom[x]+.4*grit(x,(y>>3)<<3))
 }
 noise=new T.DataTexture(d,N,N,T.RGBAFormat)
 noise.wrapS=noise.wrapT=T.RepeatWrapping;noise.magFilter=T.LinearFilter;noise.minFilter=T.LinearMipmapLinearFilter
 noise.generateMipmaps=true;noise.anisotropy=8;noise.needsUpdate=true
 return noise
}
export const noiseMap=build
const CONCRETE=new Set(['bcb6ac','c1b9af','b8b5a9','c4bcae','c9c4bb','bcad98','cfc8ba','d9d2c4','adaaa4','c9c1b4','bba993','c9b693','d6c6a4','c9c1ad'])
const HOUSE=new Set(['C7B9A2','D0B5AC','E1D5C0','B3BFBC','D7C8AD','E6CFC4','e6d8c6','ead6cb','d9cfc0','e3cfc0','d4cbbf','d9cdb8','e6e1d6','ddd5c6'])
const SHOP=new Set(['d6c7ae','dcc8aa','e2d1b6','bfb19a','dccdb4','cdbfa9','cdb796','d6bfa3','c4b59c','e2d9c8','b99a7b','e9e6df'])
const FIELD=new Set(['b9a47a','c4ae84','a99a6c','9a9a63','8c8f5a','c9b58e','b3a06f'])
// 1 concrete, 2 house, 3 plain weathering, 4 field, 5 shop front, 6 pale concrete slab without tracks
export function skinOf([x,y,z,w,d,h,t,color],source=color){
 if(CONCRETE.has(source)&&h<=.25)return w>17&&d<17&&w>d*1.6?1:6
 if(HOUSE.has(source)&&h>=4&&Math.min(w,d)>2.5)return 2
 if(SHOP.has(source)&&h>=4)return 5
 if(FIELD.has(source)&&h<.1)return 4
 return w*d>1.2&&Math.max(w,d,h)>1.6?3:0
}
const VERT=`attribute vec4 skin;flat varying vec4 vSkin;flat varying vec3 vDim,vNl;varying vec3 vLoc;varying vec2 vAlong;\n`
const VMAIN=`#include <begin_vertex>
 vSkin=skin;vDim=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
 vLoc=position*vDim;vNl=normal;
 vec2 wpos=(instanceMatrix*vec4(position,1.)).xz;vec2 ax=instanceMatrix[0].xz/max(vDim.x,.0001);
 vAlong=vec2(dot(wpos,ax),dot(wpos,vec2(-ax.y,ax.x)));`
const FRAG=`flat varying vec4 vSkin;flat varying vec3 vDim,vNl;varying vec3 vLoc;varying vec2 vAlong;uniform sampler2D grit;float glowWin=0.;
float hash1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float lineAt(float x,float size,float w){float f=fwidth(x)+.0005,d=abs(fract(x/size+.5)-.5)*size;float r=max(w,f);return (1.-smoothstep(r*.55,r*1.15,d))*min(1.,w/f+.12);}
float box2(vec2 p,vec2 c,vec2 h){vec2 q=abs(p-c)-h;vec2 f=fwidth(p)+.001;vec2 a=1.-smoothstep(-f*.5,f*.5,q);return a.x*a.y;}
vec3 concrete(vec3 base,vec2 p,float across,float halfW,float road,float seed){
 vec4 near=texture2D(grit,p/2.3),mid=texture2D(grit,p/13.),far=texture2D(grit,p/71.+.37);
 vec2 slab=road>.5?vec2(4.5,max(3.,halfW)):vec2(4.05,4.05);
 vec2 q=road>.5?vec2(p.x,across+halfW):p;vec2 id=floor(q/slab);
 float tone=hash1(id+seed);
 vec3 c=base*(.86+.28*mid.g*.55+.28*far.g*.45);
 c*=.93+.13*tone;c*=.9+.2*near.r;
 c*=.955+.09*texture2D(grit,vec2(p.x/.9,p.y/5.)).a;                       // broom finish
 if(tone>.94)c*=vec3(.84,.85,.87);                                         // recast slab
 float joint=max(lineAt(q.x,slab.x,.022),lineAt(q.y,slab.y,.018));
 float dust=max(1.-smoothstep(0.,.42,abs(fract(q.x/slab.x+.5)-.5)*slab.x),1.-smoothstep(0.,.3,abs(fract(q.y/slab.y+.5)-.5)*slab.y));
 c*=1.-.1*dust*(.4+mid.g);
 c*=1.-.33*texture2D(grit,p/9.+.21).b*step(.45,hash1(id+3.));             // hairline cracks
 float spill=smoothstep(.74,.93,texture2D(grit,p/7.7+.6).g);c*=1.-.11*spill;
 if(road>.5){
  float a=abs(across),lane=min(halfW*.5,2.9),track=exp(-pow((abs(a-lane)-.82)/.34,2.));
  c*=1.-.13*track*(.55+.6*far.g);
  float edge=smoothstep(halfW-.95,halfW-.05,a+(mid.g-.5)*1.3);c=mix(c,vec3(.545,.445,.31)*(.85+.3*near.r),edge*.8);
 }else c=mix(c,vec3(.56,.47,.35),.3*smoothstep(.55,.9,far.g));
 return mix(c,c*.42,joint);
}
vec3 pavers(vec3 base,vec2 p,float grass){
 vec4 near=texture2D(grit,p/1.9),mid=texture2D(grit,p/15.),far=texture2D(grit,p/67.);
 vec2 s=vec2(.42,.21),q=p/s;q.x+=.5*step(1.,mod(q.y,2.));vec2 id=floor(q),f=abs(fract(q)-.5);
 float fade=1.-smoothstep(.12,.6,max(fwidth(q.x),fwidth(q.y)));
 vec3 c=base*(.84+.18*mid.g+.18*far.g)*(.92+.16*near.r)*mix(1.,.88+.24*hash1(id),fade);
 float gap=max(smoothstep(.43,.49,f.x),smoothstep(.36,.47,f.y))*fade;c=mix(c,c*.58,gap);
 float tuft=grass*smoothstep(.36,.62,.6*mid.g+.4*texture2D(grit,p/5.).g);
 return mix(c,vec3(.24,.32,.11)*(.7+.6*near.r),tuft*max(gap,.62*smoothstep(.45,.75,near.g+mid.r*.35)));
}
vec3 plaster(vec3 base,vec3 l,vec3 d,vec3 n,float seed){
 float s=abs(n.x)>.5?l.z:l.x,z=l.y+d.y*.5;vec2 p=abs(n.y)>.5?l.xz:vec2(s,z);
 vec4 a=texture2D(grit,p/5.1+seed),b=texture2D(grit,vec2(p.x/3.3+seed,p.y/27.));
 vec3 c=base*(.87+.26*a.g)*(.95+.1*texture2D(grit,p/1.3).r);
 if(abs(n.y)<.5){c*=1.-.15*smoothstep(.6,.95,b.g)*smoothstep(d.y*.25,d.y,z);c=mix(c,vec3(.45,.36,.26),.45*(1.-smoothstep(.1,1.1,z+a.g*.5)));}
 else c*=1.-.12*smoothstep(.45,.9,a.g);
 return c;
}
vec3 facade(vec3 c,vec3 l,vec3 d,vec3 n,float seed,float shop,float raised){
 bool side=abs(n.x)>.5;float W=side?d.z:d.x,s=(side?l.z:l.x)+W*.5,z=l.y+d.y*.5;
 float face=hash1(vec2(seed*91.,n.x*3.+n.z*7.));
 float bays=max(1.,floor(W/2.9)),bw=W/bays,fl=3.25,f=floor(z/fl),k=floor(s/bw);
 vec2 q=vec2(s-(k+.5)*bw,z-f*fl);float pick=hash1(vec2(k+seed*17.,f+face*31.));
 c=mix(c,c*1.13,lineAt(z,fl,.13)*step(1.,z));
 if(d.y-f*fl<2.6)return c;
 if(f<.5&&raised<.5&&(shop>.5||pick>.45)){
  float w=shop>.5?bw*.42:.62,h=shop>.5?1.3:1.08;
  float m=box2(q,vec2(0.,h+.02),vec2(w,h));
  vec3 door=shop>.5?mix(vec3(.31,.37,.42),vec3(.42,.27,.2),step(.6,pick)):mix(vec3(.24,.15,.09),vec3(.18,.31,.35),step(.75,pick));
  door*=shop>.5?.75+.25*step(.5,fract(q.y*7.)):.85+.15*step(.06,abs(q.x));
  if(shop>.5&&pick<.45)door=vec3(.075,.062,.05)+.09*texture2D(grit,q*.7+pick).rgb;
  c=mix(c,door,m);glowWin=max(glowWin,m*step(.35,pick)*step(.5,shop));
  if(shop>.5)c=mix(c,mix(vec3(.72,.16,.12),mix(vec3(.13,.29,.5),vec3(.85,.62,.16),step(.66,face)),step(.33,face)),box2(q,vec2(0.,2.83),vec2(bw*.46,.24)));
  return c;
 }
 if(face<.22&&shop<.5)return c;
 if(pick<.2)return c;
 vec2 h=pick>.7?vec2(.78,.62):vec2(.5,.66);vec2 o=vec2(0.,1.62);
 c=mix(c,c*.52,box2(q,o+vec2(.05,h.y-.02),vec2(h.x+.2,.24)));                 // shade under the chajja
 c=mix(c,vec3(.83,.8,.73),box2(q,o,h+.09));
 float g=box2(q,o,h);vec3 glass=mix(vec3(.07,.1,.12),vec3(.2,.27,.3),clamp((q.y-1.)*.8,0.,1.));
 if(pick>.5)glass=mix(vec3(.3,.2,.13),vec3(.2,.33,.34),step(.62,pick))*(.8+.2*step(.5,fract(q.y*9.)));
 c=mix(c,glass,g);c=mix(c,vec3(.7,.67,.6),g*(1.-smoothstep(.02,.04,abs(q.x))));
 c=mix(c,c*1.22,box2(q,o+vec2(0.,h.y+.19),vec2(h.x+.26,.055)));
 glowWin=max(glowWin,g*step(.72,hash1(vec2(pick,seed))));
 return c;
}\n`
const FMAIN=`#include <color_fragment>
 {float kind=vSkin.x;vec3 c=diffuseColor.rgb;vec3 nn=vNl;
  if((kind>.5&&kind<1.5||kind>5.5&&kind<6.5)&&nn.y>.5)c=concrete(c,vAlong,vLoc.z,vDim.z*.5,kind<1.5?1.:0.,vSkin.y);
  else if(kind>6.5&&nn.y>.5)c=pavers(c,vAlong,kind>7.5?1.:0.);
  else if(kind>3.5&&kind<4.5){float r=.5+.5*sin(vLoc.z*5.2);float fade=1.-smoothstep(.25,1.1,fwidth(vLoc.z)*5.2);vec4 a=texture2D(grit,vAlong/47.),b=texture2D(grit,vAlong/6.);c*=.8+.42*a.g;c*=.93+.14*b.r-.13*r*fade;}
  else if(kind>1.5){c=plaster(c,vLoc,vDim,nn,vSkin.y);if((kind<2.5||kind>4.5&&kind<5.5)&&abs(nn.y)<.5)c=facade(c,vLoc,vDim,nn,vSkin.y,kind>4.5?1.:0.,vSkin.z);}
  diffuseColor.rgb=c;}`
const chain=(T,mat,key,edit)=>{
 const before=mat.onBeforeCompile;mat.onBeforeCompile=(sh,r)=>{before?.call(mat,sh,r);sh.uniforms.grit={value:build(T)};edit(sh)}
 mat.customProgramCacheKey=()=>key+(mat.userData.relief||'')
}
// Instanced boxes. Call after fest.wash, which supplies the night uniform.
export function skinned(T,mesh,kinds,raised=()=>false){
 const a=new Float32Array(kinds.length*4)
 kinds.forEach((k,i)=>{a[i*4]=k;a[i*4+1]=(i*.61803)%1;a[i*4+2]=raised(i)?1:0})
 mesh.geometry.setAttribute('skin',new T.InstancedBufferAttribute(a,4))
 chain(T,mesh.material,'skin28',sh=>{
  sh.vertexShader=VERT+sh.vertexShader.replace('#include <begin_vertex>',VMAIN)
  sh.fragmentShader=FRAG+sh.fragmentShader.replace('#include <color_fragment>',FMAIN).replace('#include <opaque_fragment>',`
   if(festival>.5&&glowWin>0.)outgoingLight+=vec3(1.,.67,.31)*glowWin*.62;
   #include <opaque_fragment>`)
 })
}
// Continuous carriageways: attribute way = metres along, metres across, half width.
export function roadway(T,mat){
 chain(T,mat,'road29',sh=>{
  sh.vertexShader=VERT.replace('attribute vec4 skin;','attribute vec3 way;')+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vSkin=vec4(1.,0.,0.,0.);vDim=vec3(1.,1.,way.z*2.);vNl=vec3(0.,1.,0.);vLoc=vec3(0.,0.,way.y);vAlong=way.xy;`)
  sh.fragmentShader=FRAG+sh.fragmentShader.replace('#include <color_fragment>',FMAIN)
 })
}
// Plain meshes: 'concrete' paving, 'soil' for the ground plane, 'leaf' for foliage. World coordinates.
export function weathered(T,mat,type,instanced=false){
 chain(T,mat,'weather-'+type+instanced,sh=>{
  sh.vertexShader='varying vec3 wPos28;\n'+sh.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
   wPos28=(modelMatrix*${instanced?'instanceMatrix*':''}vec4(transformed,1.)).xyz;`)
  const body={
   concrete:`vec4 a=texture2D(grit,p/2.3),b=texture2D(grit,p/13.),f=texture2D(grit,p/71.);vec2 id=floor(p/3.6);
    float jw=.02,fx=fwidth(p.x)+.0005;vec2 e=abs(fract(p/3.6+.5)-.5)*3.6;float j=1.-smoothstep(max(jw,fx)*.5,max(jw,fx)*1.1,min(e.x,e.y));
    c*=(.84+.17*b.g+.17*f.g)*(.91+.18*a.r)*(.95+.1*fract(sin(dot(id,vec2(127.1,311.7)))*43758.5));
    c*=1.-.1*smoothstep(.72,.93,texture2D(grit,p/7.7).g);c*=1.-.26*texture2D(grit,p/9.).b;c=mix(c,c*.5,j*min(1.,jw/fx+.12));`,
   paver:`vec4 a=texture2D(grit,p/1.9),b=texture2D(grit,p/15.),f=texture2D(grit,p/67.);vec2 q=p/vec2(.42,.21);q.x+=.5*step(1.,mod(q.y,2.));vec2 id=floor(q),e=abs(fract(q)-.5);
    float fade=1.-smoothstep(.12,.6,max(fwidth(q.x),fwidth(q.y)));c*=(.84+.18*b.g+.18*f.g)*(.92+.16*a.r)*mix(1.,.86+.28*fract(sin(dot(id,vec2(127.1,311.7)))*43758.5),fade);
    c=mix(c,c*.58,max(smoothstep(.43,.49,e.x),smoothstep(.36,.47,e.y))*fade);`,
   soil:`vec4 a=texture2D(grit,p/3.7),b=texture2D(grit,p/31.),f=texture2D(grit,p/263.);
    c*=(.8+.24*b.g+.2*f.g)*(.9+.2*a.r);float g=smoothstep(.56,.8,b.g*.55+f.g*.5);c=mix(c,vec3(.33,.36,.17)*(.75+.5*a.r),g*.55);
    c=mix(c,c*.8,.6*smoothstep(.7,.9,texture2D(grit,p/11.+.4).g));/*LAND*/`,
   dust:`vec4 a=texture2D(grit,p/3.7),b=texture2D(grit,p/31.),f=texture2D(grit,p/9.);c*=(.82+.3*b.g)*(.86+.28*a.r);c=mix(c,vec3(.3,.33,.15)*(.75+.5*a.r),.6*smoothstep(.72,.9,f.g*.6+b.g*.4));`,
   stone:`float up=wPos28.y,s=p.x*.8+p.y*.6;float flatness=abs(normalize(cross(dFdx(wPos28),dFdy(wPos28))).y);if(flatness>.55){up=p.y;s=p.x;}vec4 a=texture2D(grit,vec2(s,up)/2.1),b=texture2D(grit,vec2(s/2.7,up/19.)),f=texture2D(grit,vec2(s,up)/23.);
    c*=(.86+.26*f.g)*(.92+.16*a.r);c*=1.-.24*smoothstep(.55,.95,b.g);
    float cs=abs(fract(up/.42)-.5);c*=1.-.15*smoothstep(.45,.5,cs)*(1.-smoothstep(.04,.2,fwidth(up)))*(1.-smoothstep(.25,.45,flatness));
    c=mix(c,c*vec3(.72,.7,.68),.5*smoothstep(.6,.9,f.g*.6+b.g*.4));`,
   marble:`vec4 a=texture2D(grit,p/3.1),b=texture2D(grit,p/17.);vec2 e=abs(fract(p/.92+.5)-.5)*.92;float fx=fwidth(p.x)+.0005;
    c*=.94+.09*b.g;c=mix(c,c*vec3(.8,.82,.84),.45*a.b+.18*smoothstep(.6,.95,a.g));c*=1.-.3*(1.-smoothstep(max(.007,fx)*.5,max(.007,fx)*1.2,min(e.x,e.y)))*min(1.,.012/fx+.1);`,
   grass:`vec4 a=texture2D(grit,p/1.7),b=texture2D(grit,p/13.),f=texture2D(grit,p/57.);c*=(.74+.3*b.g+.22*f.g)*(.8+.4*a.r);c=mix(c,vec3(.42,.4,.2),.35*smoothstep(.62,.95,b.g));`,
   leaf:`vec2 l=p*.9+wPos28.yy*vec2(.7,-.6);vec4 a=texture2D(grit,l/1.15),b=texture2D(grit,l/4.3);
    c*=.42+.72*a.r+.38*(b.g-.4);c=mix(c,vec3(.36,.42,.13),.28*smoothstep(.62,.9,a.r));`
  }[type]
  sh.fragmentShader='varying vec3 wPos28;uniform sampler2D grit;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   {vec2 p=wPos28.xz;vec3 c=diffuseColor.rgb;${body}diffuseColor.rgb=c;}`)
 })
}
