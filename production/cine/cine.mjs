// Sanwaliya Seth 3D flythrough recorder: drives the live site's camera along path.json, saves JPEG frames.
import puppeteer from 'puppeteer-core';
import fs from 'fs';
const [W,H,FPS,T0,T1,OUT]=[+process.argv[2],+process.argv[3],+process.argv[4],+process.argv[5],+process.argv[6],process.argv[7]];
const K=JSON.parse(fs.readFileSync(process.env.PATH_JSON||new URL('./path.json',import.meta.url),'utf8'));
// SITE defaults to production. Use SITE=http://127.0.0.1:8080 with npm start to record the local branch.
const SITE=(process.env.SITE||'https://spaces.nivantdigitech.com').replace(/\/$/,'');
const CHROME=process.env.CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
fs.mkdirSync(OUT,{recursive:true});
const appRes=await fetch(SITE+'/app.js?r34');
const app=(await appRes.text())+"\nwindow.__cine={c,o,r,s,T,render,view,views,get current(){return current}};\n";
const b=await puppeteer.launch({executablePath:CHROME,headless:'new',
  args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--enable-unsafe-webgpu',`--window-size=${W},${H}`]});
const pg=await b.newPage(); await pg.setViewport({width:W,height:H,deviceScaleFactor:1});
await pg.setRequestInterception(true);
pg.on('request',rq=>{ if(rq.url().includes('/app.js')) rq.respond({status:200,contentType:'text/javascript',body:app}); else rq.continue(); });
await pg.goto(SITE+(SITE.includes('nivantdigitech')?'/sanwaliya-seth':'/index.html')+'#darshan',{timeout:120000});
await pg.waitForFunction("window.__cine && !document.getElementById('walk').disabled",{timeout:300000});
await pg.addStyleTag({content:"body>*:not(canvas):not(#stage){visibility:hidden!important}"});
await new Promise(r=>setTimeout(r,1500));
console.log('gpu',await pg.evaluate(()=>{const g=window.__cine.r.getContext();const e=g.getExtension('WEBGL_debug_renderer_info');return e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):'?'}));
await pg.evaluate((K)=>{const C=window.__cine,T=C.T;const ts=K.map(k=>k.t),n=K.length;
const P=new T.CatmullRomCurve3(K.map(k=>new T.Vector3(...k.p)),false,'centripetal');
const G=new T.CatmullRomCurve3(K.map(k=>new T.Vector3(...k.tg)),false,'centripetal');
const us=K.map((k,i)=>i/(n-1));const d=[],m=[];for(let i=0;i<n-1;i++)d.push((us[i+1]-us[i])/(ts[i+1]-ts[i]));
m[0]=0;m[n-1]=0;for(let i=1;i<n-1;i++){m[i]=(d[i-1]*d[i]<=0)?0:2/(1/d[i-1]+1/d[i])}
const U=t=>{if(t<=ts[0])return 0;if(t>=ts[n-1])return 1;let i=0;while(t>ts[i+1])i++;const h=ts[i+1]-ts[i],s=(t-ts[i])/h,s2=s*s,s3=s2*s;return (2*s3-3*s2+1)*us[i]+(s3-2*s2+s)*h*m[i]+(-2*s3+3*s2)*us[i+1]+(s3-s2)*h*m[i+1]};
const F=t=>{if(t<=ts[0])return K[0].fov;if(t>=ts[n-1])return K[n-1].fov;let i=0;while(t>ts[i+1])i++;let s=(t-ts[i])/(ts[i+1]-ts[i]);s=s*s*(3-2*s);return K[i].fov+(K[i+1].fov-K[i].fov)*s};
window.__shot=t=>{const u=U(t);C.c.position.copy(P.getPoint(u));C.o.target.copy(G.getPoint(u));C.c.fov=F(t);C.c.updateProjectionMatrix();C.c.lookAt(C.o.target);C.render();return C.r.domElement.toDataURL('image/jpeg',.95)}},K);
const N=Math.round((T1-T0)*FPS),t0=Date.now();
for(let i=0;i<N;i++){const fn=`${OUT}/f${String(Math.round(T0*FPS)+i).padStart(5,'0')}.jpg`;if(fs.existsSync(fn))continue;
 const d=await pg.evaluate(t=>window.__shot(t),T0+i/FPS);fs.writeFileSync(fn,Buffer.from(d.split(',')[1],'base64'));
 if(i%60==0)console.log(i,N,((Date.now()-t0)/1000).toFixed(1));}
console.log('done',((Date.now()-t0)/1000).toFixed(1));await b.close();
