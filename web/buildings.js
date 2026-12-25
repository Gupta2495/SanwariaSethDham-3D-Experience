// buildings.js - R28: the dharamshalas, shaped after photographs on measured footprints.
// Yashoda Vihar after the owner's own photo; Nand Niketan and the New Dharamshala after their Google Maps photos (not copied).
import {SHIFT} from './roads.js?r41'
// Rows use the town.json layout [x, y, zCentre, width, depth, height, angle, colour, skin] in the map frame.
const rad=d=>d*Math.PI/180
const PINK='f0b3a1',RUST='a4412f',CREAM='efe6d2',WHITE='f1efe8',TILE='a9684a',YELLOW='e6c871',RED='bf4a43',OLD='e9dcc6'
// The road in front of Nand Niketan's west gate is open: no houses there.
export function clearOf([x,y,,w,d,h]){x-=SHIFT[0];y-=SHIFT[1];const t=rad(-8.9),X=x+200,Y=y-95.5,u=X*Math.cos(t)+Y*Math.sin(t),v=-X*Math.sin(t)+Y*Math.cos(t);return !(u>-54&&u<-37&&Math.abs(v)<27&&h>1&&w<20&&d<20)}
export function buildings(){
 const rows=[],signs=[],heads=[]
 // Frame at (cx,cy), u along deg, v to its left. b(u,v,zBase,w,d,h,colour,skin)
 const frame=(cx,cy,deg)=>{const t=rad(deg),c=Math.cos(t),s=Math.sin(t),at=(u,v)=>[cx+c*u-s*v,cy+s*u+c*v]
  return {at,deg,b:(u,v,z,w,d,h,col,skin)=>{const [x,y]=at(u,v);rows.push([x,y,z+h/2,w,d,h,t,col,skin])},
   sub:(u,v,rot)=>frame(...at(u,v),deg+rot),sign:(u,v,z,w,h,text,o={})=>{const [x,y]=at(u,v);signs.push({x,y,z,w,h,angle:t,text,...o})}}}
 // Fill rectangles minus holes. A hole with a height keeps building above it.
 function block(F,parts,holes,H,col,skin=2){
  const us=[...new Set([...parts,...holes].flatMap(r=>[r[0],r[1]]))].sort((a,b)=>a-b),vs=[...new Set([...parts,...holes].flatMap(r=>[r[2],r[3]]))].sort((a,b)=>a-b)
  const hit=(r,u,v)=>u>r[0]&&u<r[1]&&v>r[2]&&v<r[3]
  for(let j=0;j<vs.length-1;j++){let run=null
   const put=(a,b,z)=>{const h=H-z;F.b((a+b)/2,(vs[j]+vs[j+1])/2,z,b-a,vs[j+1]-vs[j],h,col,skin);F.b((a+b)/2,(vs[j]+vs[j+1])/2,H,b-a,vs[j+1]-vs[j],.12,'cfc4ae',3)}
   for(let i=0;i<us.length-1;i++){const u=(us[i]+us[i+1])/2,v=(vs[j]+vs[j+1])/2
    let z=parts.some(r=>hit(r,u,v))?0:null;for(const h of holes)if(z!==null&&hit(h,u,v))z=h[4]??null
    if(z!==null&&z>=H)z=null
    if(run&&run[2]===z&&z!==null)run[1]=us[i+1]
    else{if(run)put(...run);run=z===null?null:[us[i],us[i+1],z]}}
   if(run)put(...run)}
 }
 const rail=(F,a1,a2,b,z,col,step=.32,h=.95)=>{const w=a2-a1,m=(a1+a2)/2;F.b(m,b,z+h-.06,w,.07,.07,col,0);F.b(m,b,z+.12,w,.05,.05,col,0);F.b(m,b,z+h*.62,w,.04,.04,col,0)
  for(let a=a1;a<=a2+.01;a+=step)F.b(a,b,z,.035,.035,h,col,0)}
 // Pillared open gallery floor: back wall with doors, slab, pillars, parapet or rail.
 function gallery(F,a1,a2,z,h,deep,wall,pillar,edge,solid){
  const n=Math.max(1,Math.round((a2-a1)/3.1)),s=(a2-a1)/n,m=(a1+a2)/2
  F.b(m,-deep-.06,z,a2-a1,.14,h,wall,3);F.b(m,-deep/2+.12,z-.16,a2-a1,deep+.3,.16,'d8ccb6',3)
  for(let i=0;i<=n;i++){const a=a1+i*s;F.b(a,-.2,z,.3,.3,h,pillar,0);F.b(a,-.2,z,.42,.42,.24,pillar,0);F.b(a,-.2,z+h-.3,.46,.46,.3,pillar,0)}
  for(let i=0;i<n;i++){const a=a1+(i+.5)*s;F.b(a-.6,-deep+.03,z,.95,.08,2.1,'6f6a58',0);F.b(a+.75,-deep+.03,z+.95,.8,.08,1.05,'47565c',0)}
  if(solid){F.b(m,.02,z-.1,a2-a1,.14,1.05,edge,3);F.b(m,.02,z+.95,a2-a1,.24,.1,CREAM,0);for(let i=0;i<n*2;i++)F.b(a1+(i+.5)*s/2,.1,z+.12,s*.34,.05,.56,'8e2f2c',0)}
  else rail(F,a1+.1,a2-.1,-.05,z,edge)
 }
 const shops=(F,a1,a2,h,col,deep=.5)=>{const w=a2-a1,m=(a1+a2)/2;F.b(m,.12-deep/2,0,w,deep,h,col,5)
  const n=Math.max(1,Math.round(w/4)),s=w/n;['b8443a','5f7486','c07f3a','8c8f86','a33b32'].forEach((c,i)=>{for(let k=i;k<n;k+=5)F.b(a1+(k+.5)*s,1,h-1,s*.94,2,.07,c,3)})}
 const shutter=(F,a,b,z,w=1.5,h=1.35)=>{F.b(a,b,z-.08,w+.22,.1,h+.16,'cdb99a',0);for(const k of [-1,1]){F.b(a+k*w/4,b+.05,z,w/2-.05,.08,h,'f3ebd3',0);for(const q of [.12,.56])F.b(a+k*w/4,b+.1,z+h*q,w/2-.24,.03,h*.32,'dccfae',0)}F.b(a,b+.22,z+h+.12,w+.5,.55,.09,'d9b39c',0)}

 // ---- Yashoda Vihar: measured outline, front on the south, facing the temple's short side exit gate ----
 {const F=frame(36,140,-9.5),H=12.2,G=4.9,parts=[[-53,-25,-36,21],[-25,6,-34.4,13],[6,51,-39,1]]
  const courts=[[-26.6,.4,-20,1.7],[8.5,38.5,-22.8,-9.8]]
  block(F,parts,[...courts,[-9.7,-5.3,-34.4,-20,G]],H,PINK)
  block(F,[[-25,6,-37,-34.4]],[[-9.7,-5.3,-37,-34.4,G],[-24.6,-14.5,-37,-34.4,8.7],[-.5,5.6,-37,-34.4,8.7]],H,PINK,3)   // front: windows are modelled, not painted
  for(const [u1,u2,v1,v2] of courts){F.b((u1+u2)/2,(v1+v2)/2,.02,u2-u1,v2-v1,.12,'c9c4bb',6)
   for(const [u,v,rot,len] of [[(u1+u2)/2,v2,180,u2-u1],[(u1+u2)/2,v1,0,u2-u1],[u1,(v1+v2)/2,-90,v2-v1],[u2,(v1+v2)/2,90,v2-v1]]){ // white room blocks inside
    const Q=F.sub(u,v,rot),gate=v===-20,gap=a=>gate&&Math.abs(a-5.6)<2.9   // the gateway opens into this courtyard
    for(const z of [.1,4]){if(gate&&z<1){Q.b((2.7-len/2)/2,.05,z,2.7+len/2,.1,3.6,'f2efe6',3);Q.b((8.5+len/2)/2,.05,z,len/2-8.5,.1,3.6,'f2efe6',3)}else Q.b(0,.05,z,len,.1,3.6,'f2efe6',3);for(let a=-len/2+1.6;a<len/2-1;a+=3){if(z<1&&gap(a))continue;Q.b(a,.12,z,.95,.08,2.1,'d8a93c',0);Q.b(a+1.25,.12,z+.95,.85,.08,1.05,'56666b',0)}}
    Q.b(0,.8,3.75,len,1.6,.18,'e7ddcb',3);rail(Q,-len/2+.2,len/2-.2,1.5,3.93,'f4f2ec',.4)
    for(let a=-len/2+.3;a<len/2;a+=3)if(!gap(a))Q.b(a,1.4,.1,.24,.24,3.65,'f4f2ec',0)}}
  const E=F.sub(-7.5,-37,180) // a runs along the front, b points out across the plaza to the temple's side exit
  for(const [a1,a2] of [[-13.3,-7],[7,17.3]]){
   E.b((a1+a2)/2,-2.65,0,a2-a1,.12,8.7,'d9c9b0',5);E.b((a1+a2)/2,-1.3,0,a2-a1,2.6,.35,'c6bfb0',3)
   for(let a=a1+.5;a<a2;a+=2.9){E.b(a,-.3,.35,.42,.42,4.1,'ebe6da',0);E.b(a,-.3,4.2,.7,.7,.3,'ebe6da',0)}
   E.b((a1+a2)/2,.75,3.75,a2-a1,1.9,.08,'8a7455',3);E.b((a1+a2)/2,-1.2,4.5,a2-a1,2.7,.42,CREAM,3)
   gallery(E,a1,a2,4.95,3.7,2.5,'ecd9bb','e4c983','efeee9',false)
   E.b((a1+a2)/2,.35,8.65,a2-a1,1,.16,CREAM,3)
   for(let a=a1+1.9;a<a2-.8;a+=3.1)shutter(E,a,.05,9.6)
   E.b((a1+a2)/2,.45,H,a2-a1,1.5,.2,'d8ccb4',3);E.b((a1+a2)/2,.95,H+.1,a2-a1+.2,.5,.12,TILE,3);rail(E,a1+.2,a2-.2,.2,H+.2,'e9e9e6',.42,.85)}
  // Centre: the tall gateway, two balcony floors with angled ends, white jharokha between red-brown pilasters.
  const P=1.7
  for(const k of [-1,1]){
   E.b(k*2.75,P*.35,0,1.05,P+1.1,4.3,'e8dcc0',3);E.b(k*2.75,P*.4,0,1.3,P+1.3,.5,'d8cbb0',3)
   E.b(k*5.1,P*.25,0,3.6,P*.9,4.7,'b9b3a2',3);for(const z of [.6,1.7,2.8,3.9])E.b(k*5.1,P*.72,z,3.5,.05,.05,'8f8a7b',0)
   shutter(E,k*5.1,P*.7,1.5,1.35,1.7);E.b(k*5.1,P*.72,3.55,1.4,.1,.75,'f1efe9',0)
   heads.push({at:E.at(k*2.1,P+.35),z:4.05,angle:rad(E.deg),k})
   E.b(k*1.75,P*.5+.2,G+.9,.42,P+.3,H-G-.9,RUST,3);E.b(k*6.75,.3,G,.55,.9,H-G+.35,RUST,3)
   for(const z of [5.6,9.0]){ // angled balcony ends
    const Q=E.sub(k*6.05,P*.52,-k*40);Q.b(0,0,z-.22,2,1.1,.22,CREAM,3);rail(Q,-1,1,.5,z,'f3f3f0');Q.b(0,.62,z-.42,2.1,.5,.12,TILE,3)}
   for(const z of [5.6,9.0]){E.b(k*3.55,P*.5,z-.24,3.7,P+.3,.24,CREAM,3);rail(E,k*3.55-1.75,k*3.55+1.75,P+.08,z,'f3f3f0')
    E.b(k*3.55,P+.3,z-.4,3.8,.55,.13,TILE,3);E.b(k*3.55,P+.5,z-.52,3.8,.3,.1,'8c5238',3);shutter(E,k*3.5,.05,z+.6,1.9,1.7)}
   E.b(k*3.6,P*.55+.2,H+.95,.32,.32,.6,RUST,0)}
  E.b(0,P*.3,G-.55,13.4,P+.9,.95,CREAM,3);E.b(0,P+.32,G-.05,7,.12,.55,'f6efdc',0)
  E.sign(0,P+.4,G+.23,5.4,.62,'यशोदा   विहार',{ink:'#a5251c'})
  for(const [z,h] of [[5.55,3.05],[9.0,2.6]]){E.b(0,P*.6+.1,z,2.9,P+.5,h,'f0e9d8',3);for(let i=-2;i<=2;i++){E.b(i*.55,P+.56,z+.25,.42,.06,1,'d9d0b8',0);E.b(i*.55,P+.56,z+1.35,.34,.06,h-1.75,'8d8f86',0);E.b(i*.55-.27,P+.58,z,.07,.08,h,'ddd2ba',0)}
   E.b(0,P+.6,z+h,3.3,1.1,.13,TILE,3);E.b(0,P+.3,z+h+.13,3,.8,.13,'8c5238',3)}
  E.b(0,P*.55,H,12.6,P+1.6,.26,'d9cdb6',3);E.b(0,P*.55,H-.35,11.6,P+.9,.35,'e9dfca',3);E.b(0,P*.45,H+.26,11.8,P+1,.7,PINK,3);rail(E,-5.9,5.9,P+.55,H+.95,'ececea',.42,.8)
  // South side towards the plaza: shops under awnings with an open balcony above.
  for(const [u,v,w] of [[-39,-36,28],[28.5,-39,45]]){const S=F.sub(u,v,180);shops(S,-w/2+.2,w/2-.2,4.3,'d9b9a2',.6);S.b(0,.55,4.35,w-.4,1.5,.2,CREAM,3);rail(S,-w/2+.4,w/2-.4,1.2,4.55,'f1f1ee',.45);S.b(0,.4,H,w,1.1,.2,'d8ccb4',3)}
  F.b(20,-3,H,5,4,2.4,OLD,2);F.b(-39,-28,H,4,4,2.2,OLD,2);for(const [u,v] of [[14,-33],[30,-4],[-12,8],[-44,-30]]){F.b(u,v,H+.7,1.5,1.5,1.5,'22252a',0)}
 }
 // ---- Nand Niketan: yellow galleries with red pierced parapets, shops below, gateway in the middle of the long side ----
 {const F=frame(-200,95.5,-8.9),W=73,D=46,H=11.6,c=[-W/2+12,W/2-12,-D/2+12,D/2-12]
  block(F,[[-W/2+2.4,W/2,-D/2,D/2]],[c,[-W/2+2.4,c[0],-2.6,2.6,3.8]],H,YELLOW)
  F.b(0,D/2+.06,0,W+.1,.2,H,PINK,2)   // plain pink wall towards the Toran road, as in the gate photo
  F.b((c[0]+c[1])/2,(c[2]+c[3])/2,.02,c[1]-c[0],c[3]-c[2],.12,'c4bcae',6)
  // R29: gate, shops and galleries on the west side (owner)
  const S=F.sub(-W/2,0,90),L=D
  S.b(0,-1.2,0,L,2.4,.3,'c6bfb0',3)
  for(const [a1,a2] of [[-L/2,-3],[3,L/2]]){S.b((a1+a2)/2,-2.35,.2,a2-a1,.14,3.6,YELLOW,5);for(let a=a1+.4;a<=a2;a+=4){S.b(a,-.25,.2,.5,.5,3.7,'e2bf66',0)}}
  for(const z of [4.1,7.75])gallery(S,-L/2,L/2,z,3.4,2.3,'ecd48a','edd488',RED,true)
  S.b(0,.3,11.25,L+.6,3.2,.22,'d9c9a4',3);S.b(0,1.75,11.35,L+.6,.25,.5,RED,3)
  S.b(0,.95,3.55,4.4,.08,.05,RED,0)
  S.sign(0,.22,4.62,6.4,1.15,'नन्द निकेतन\nधर्मशाला',{ink:'#2d5a3c',paper:'#e9e4d3'})
  for(let k=0;k<6;k++){const a=-L/2+3.6+k*7.8;if(Math.abs(a)>4)S.b(a,1.3,3.1,6.2,2.7,.08,['9a9a90','b8443a','5f7486','c9a24b'][k%4],3)}
 }
 // ---- New Dharamshala (Shri Sanwaliya Seth New Cottage Hotel): cream floors, brown bands, open stilt parking below ----
 {const F=frame(-52.9,-281.9,-16.3),W=121,D=67.6,H=11.2,B='bd8260',C='f0e8da'
  F.b(0,0,-.06,W+7,D+7,.14,'bba993',6)
  const wing=(u,v,w,d)=>{F.b(u,v,3.3,w,d,H-3.3,C,2);F.b(u,v,.05,Math.max(1,w-5),Math.max(1,d-5),3.3,'d8cbb6',2)
   for(const z of [3.15,6.75,10.45])F.b(u,v,z,w+.3,d+.3,.5,B,3);F.b(u,v,H,w,d,.1,'cdbfa6',3)
   for(const s of [-1,1]){for(let a=-w/2+.5;a<=w/2;a+=4)F.b(u+a,v+s*(d/2-.35),.05,.45,.45,3.2,'e6ddcd',0);for(let a=-w/2+6;a<w/2;a+=12)F.b(u+a,v+s*(d/2+.12),3.3,.8,.3,H-3.3,B,3)
    for(let a=-w/2+.6;a<w/2;a+=1.9)F.b(u+a,v+s*(d/2+.05),H,.95,.3,.6,B,0)}
   for(const s of [-1,1]){for(let a=-d/2+.5;a<=d/2;a+=4)F.b(u+s*(w/2-.35),v+a,.05,.45,.45,3.2,'e6ddcd',0);for(let a=-d/2+.6;a<d/2;a+=1.9)F.b(u+s*(w/2+.05),v+a,H,.3,.95,.6,B,0)}}
  wing(0,D/2-7,W,14);wing(0,-D/2+7,W,14);wing(-W/2+7,0,14,D-28);wing(W/2-7,0,14,D-28);wing(0,0,46,22)
  for(const s of [-1,1]){F.b(s*35,0,.02,21,D-31,.14,'5f7f35',4);for(const q of [-9,0,9])F.b(s*35+(q?3:-4),q,.16,2.2,2.2,.9,'4f7a3a',0)   // garden courts (owner);F.b(s*35,0,.03,2,D-31,.16,'cfc7b8',6)}
  for(const u of [-48,-20,18,46])F.b(u,D/2-6,H,3.4,3.4,2.1,C,2)
  const E=F.sub(0,D/2,0)   // main entrance on the north (owner)
  E.b(0,2.2,0,16,4.4,.35,'cfc7b8',3);for(const a of [-7,-2.6,2.6,7])E.b(a,3.9,.35,.6,.6,3.7,'e6ddcd',0);E.b(0,2.2,4.05,16.4,5,.5,B,3);E.b(0,2.1,4.55,15,4,3.2,C,2);E.b(0,2.1,7.75,15.6,4.6,.35,B,3);E.b(0,.12,.35,5,.12,3.2,'4a3a2c',0)
  E.sign(0,.45,9.5,13,2.1,'श्री सांवलिया सेठ\nन्यू कॉटेज होटल',{ink:'#8c1f3b',paper:'#f3eef6'})
  for(const [x,y,w,d,deg] of [[-59.7,-345,40,14,75],[-23.5,-376.8,77,7.4,-12],[-16,-360,32,13,75]]){const Q=frame(x,y,deg);Q.b(0,0,0,w,d,8,C,2);for(const z of [3.2,7.3])Q.b(0,0,z,w+.3,d+.3,.45,B,3);Q.b(0,0,8,w,d,.1,'cdbfa6',3)}
 }
 // ---- Market: three long rows, shops on both sides, from the parking road to the Toran road (owner) ----
 {const G=frame(-53,158,-10);G.b(0,0,-.06,64,73,.16,'c4bcae',6)
  for(const [x,y] of [[-73.5,162.5],[-54,159],[-34.5,155.5]]){const F=frame(x,y,85),L=69,w=12.5;F.b(0,0,0,L,w-1,4.3,'e4d6be',3);F.b(0,0,4.3,L+.6,w+2.2,.28,'cfc4b0',3)
   for(const [v,r] of [[w/2,0],[-w/2,180]]){const Q=F.sub(0,v,r);Q.b(0,-.4,0,L,.8,4.3,'e8dcc6',5);Q.b(0,.55,4.05,L,1.3,.14,'d9cfbd',3)}
   for(const v of [-1,1])F.b(0,v*w/2,4.58,L,.16,.8,'e8dcc6',3);for(const a of [-26,-4,20])F.b(a,1,4.58,1.4,1.4,1.4,'24272c',0)}}
 // ---- New Bhojanshala: gate on the Toran road, straight wall against the parking (owner). Heights and front are estimated ----
 {const F=frame(-114.5,170.5,-10),W=58,D=71,H=7.6,C='e8b9aa'
  block(F,[[-W/2,W/2,-D/2,D/2]],[[9,18,4,30],[9,18,-28,-2],[-14,-8,-D/2,-D/2+7,4.4]],H,C)
  for(const [v1,v2] of [[4,30],[-28,-2]])F.b(13.5,(v1+v2)/2,.02,9,v2-v1,.12,'c9c0b0',6)
  F.b(-W/2-.12,0,0,.24,D,H+.9,'dfa999',3)
  const S=F.sub(-11,-D/2,180);for(const k of [-1,1])S.b(k*3.6,.5,0,1.1,1.4,5.2,'d9a58f',3);S.b(0,.5,5,9.2,1.6,2.4,'e8b9aa',3);S.b(0,.5,7.4,10,2,.25,'8a3b40',3);S.b(0,1.5,5.15,11,.12,.22,'6d2a30',0);S.b(0,1.42,5.35,10.6,.12,1.9,'6d2a30',0);S.sign(0,1.5,6.7,10.2,.7,'श्री साँवलियाजी मन्दिर मण्डल, मण्डफिया',{ink:'#f0c95a',paper:'#8c2a33'});S.sign(0,1.5,5.85,10.2,1,'श्री साँवलिया सेठ भोजनशाला',{ink:'#1f3aa8',paper:'#f1df9a'})
  for(const v of [-1,1])F.b(0,v*(D/2-.08),H,W,.16,.9,C,3);F.b(W/2-.08,0,H,.16,D,.9,C,3)
  for(const [u,v] of [[-20,-24],[-18,20],[24,28]]){F.b(u,v,H,4,4,2.4,C,2);F.b(u+5,v,H+.2,1.5,1.5,1.5,'24272c',0)}}
 // ---- Public facilities in the middle of the shop row, facing the parking (owner) ----
 {const F=frame(-52,226.6,-11.9);F.b(0,0,0,19,9.6,5.4,'cfe0e4',2);F.b(0,0,5.4,20,10.6,.3,'5f8fa6',3);const N=F.sub(0,4.8,0)
  for(const a of [-7,-4,4,7])N.b(a,.06,.1,1.1,.1,2.2,'4a6b78',0);N.b(0,1,3.1,20,2,.14,'5f8fa6',3);N.sign(0,.12,4.3,8,1,'जन सुविधाएँ',{ink:'#134a5c',paper:'#eef5f6'})}}
 // Measured on the satellite view; move with the town.
 for(const r of rows){r[0]+=SHIFT[0];r[1]+=SHIFT[1]}for(const q of signs){q.x+=SHIFT[0];q.y+=SHIFT[1]}for(const q of heads)q.at=[q.at[0]+SHIFT[0],q.at[1]+SHIFT[1]]
 return {rows,signs,heads}
}
// Painted name boards and the two black elephant heads of the Yashoda gateway.
export function fittings(T,scene,{signs,heads}){
 for(const {x,y,z,w,h,angle,text,ink='#8c1f1f',paper} of signs){
  const cv=document.createElement('canvas');cv.width=1024;cv.height=Math.max(64,Math.round(1024*h/w));const p=cv.getContext('2d'),lines=text.split('\n')
  if(paper){p.fillStyle=paper;p.fillRect(0,0,cv.width,cv.height)}
  p.fillStyle=ink;p.textAlign='center';p.textBaseline='middle';p.font=`700 ${Math.round(cv.height/lines.length*.66)}px "Noto Sans Devanagari","Kohinoor Devanagari",Mangal,sans-serif`
  lines.forEach((l,i)=>p.fillText(l,512,cv.height*(i+.53)/lines.length,980))
  const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map,transparent:!paper,roughness:.8,polygonOffset:true,polygonOffsetFactor:-2}))
  m.position.set(x,z,-y);m.rotation.y=angle+Math.PI;scene.add(m)}
 const black=new T.MeshStandardMaterial({color:0x26262a,roughness:.45}),ivory=new T.MeshStandardMaterial({color:0xe9e2cf,roughness:.6}),ball=new T.SphereGeometry(1,20,14)
 for(const {at,z,angle,k} of heads){const g=new T.Group();g.position.set(at[0],z,-at[1]);g.rotation.y=angle;scene.add(g)
  const put=(x,y,d,a,b,c,m=black)=>{const q=new T.Mesh(ball,m);q.position.set(x,y,d);q.scale.set(a,b,c);q.castShadow=true;g.add(q);return q}
  put(k*.35,.12,0,.4,.5,.42);put(k*.1,.02,-.05,.3,.34,.34);put(k*.5,.05,-.36,.36,.44,.07);put(k*.22,.5,0,.26,.17,.3);put(k*.05,.14,-.36,.035,.035,.035,ivory)
  const path=new T.CatmullRomCurve3([[k*.1,.05],[-k*.3,-.12],[-k*.68,-.02],[-k*.9,.3],[-k*1.12,.26]].map(([x,y])=>new T.Vector3(x,y,-.12)))
  const trunk=new T.Mesh(new T.TubeGeometry(path,24,.15,10),black);trunk.castShadow=true;g.add(trunk);put(-k*.12,-.3,-.25,.3,.05,.05,ivory)}
}
