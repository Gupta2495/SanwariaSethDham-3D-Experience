// Exercises cloudflare/worker.js with a mocked GitHub origin and edge cache. Node 22+, no dependencies.
import assert from 'node:assert/strict'
const store=new Map(),origin=[]
globalThis.caches={default:{match:async r=>store.get(r.url)?.clone(),put:async(r,res)=>{store.set(r.url,res)}}}
globalThis.fetch=async(url,init={})=>{origin.push(url);const name=url.split('/web/')[1].split('?')[0]
 if(name==='missing.js')return new Response('',{status:404})
 if(name==='darshan.mp4')return new Response('mp4',{status:init.headers?.get('Range')?206:200,headers:{'Content-Range':'bytes 0-2/3'}})
 return new Response('body:'+name,{headers:{etag:'W/"abc"'}})}
const {default:worker}=await import('../cloudflare/worker.js')
const ctx={waitUntil(){}},get=(p,h={},host='spaces.nivantdigitech.com',method='GET')=>worker.fetch(new Request('https://'+host+p,{method,headers:h}),{},ctx)
let r=await get('/');assert.equal(await r.text(),'body:spaces.html')
r=await get('/',{}, 'sanwariasethdham-3d-experience.gupta-nikhilesh24.workers.dev');assert.equal(await r.text(),'body:index.html')
r=await get('/?drawing=0');assert.equal(await r.text(),'body:index.html')
r=await get('/sanwaliya-seth');assert.equal(await r.text(),'body:index.html');assert.match(r.headers.get('content-type'),/text\/html/)
r=await get('/temple.glb?r21');assert.equal(r.status,200);assert.match(r.headers.get('cache-control'),/stale-while-revalidate/);assert.equal(r.headers.get('content-type'),'model/gltf-binary')
const before=origin.length
r=await get('/temple.glb?r21',{'If-None-Match':'W/"abc"'});assert.equal(r.status,304);assert.equal(origin.length,before,'served from edge cache')
r=await get('/temple.glb',{'If-None-Match':'"other"'});assert.equal(r.status,200)
r=await get('/app.js?r34');assert.match(r.headers.get('cache-control'),/max-age=60/)
r=await get('/darshan.mp4',{Range:'bytes=0-2'});assert.equal(r.status,206);assert.equal(r.headers.get('accept-ranges'),'bytes')
r=await get('/missing.js');assert.equal(r.status,404)
r=await get('/../secret.env');assert.equal(r.status,404)
r=await get('/x.env');assert.equal(r.status,404)
r=await get('/app.js',{},'spaces.nivantdigitech.com','POST');assert.equal(r.status,405)
r=await get('/app.js',{},'spaces.nivantdigitech.com','HEAD');assert.equal(r.status,200);assert.equal(r.body,null)
console.log('worker routing, caching and 304 checks passed')
