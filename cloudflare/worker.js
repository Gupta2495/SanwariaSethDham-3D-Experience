const base='https://raw.githubusercontent.com/Gupta2495/SanwariaSethDham-3D-Experience/main/web/'
const types={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',json:'application/json',glb:'model/gltf-binary',jpg:'image/jpeg',png:'image/png',txt:'text/plain; charset=utf-8'}
export default {
 async fetch(request,env,ctx){
  if(!['GET','HEAD'].includes(request.method))return new Response(null,{status:405})
  const url=new URL(request.url)
  const landing=url.hostname==='spaces.nivantdigitech.com'&&!url.searchParams.has('drawing')
  const name=url.pathname==='/'?(landing?'spaces.html':'index.html'):url.pathname==='/sanwaliya-seth'?'index.html':url.pathname.slice(1)
  if(name==='darshan.mp4'){
   const headers=new Headers()
   if(request.headers.has('range'))headers.set('Range',request.headers.get('range'))
   const film=await fetch(base+name,{method:request.method,headers,cf:{cacheEverything:true,cacheTtlByStatus:{'200-299':600,'400-599':0}}})
   if(!film.ok)return new Response(null,{status:film.status,headers:film.headers})
   const out=new Headers(film.headers)
   out.set('Content-Type','video/mp4')
   out.set('Cache-Control','public, max-age=300')
   out.set('Accept-Ranges','bytes')
   return new Response(film.body,{status:film.status,headers:out})
  }
  if(!/^[\w-][\w.-]*\.(html|js|json|glb|jpg|png|txt)$/.test(name)&&name!=='LICENSE')return new Response('Not found',{status:404})
  url.pathname='/'+name
  url.search=['index.html','visit.js','walk.js','app.js'].includes(name)?'?r34':name==='flight.html'?'?r35':''
  const cache=caches.default
  const key=new Request(url.href)
  let res=await cache.match(key)
  if(!res){
   const src=await fetch(base+name+url.search,{redirect:'manual'})
   if(!src.ok)return new Response('Asset unavailable',{status:src.status===404?404:502})
   const ext=name.split('.').pop()
   // Large binaries may be shown from the browser cache for a day while they revalidate in the background.
   const cacheControl=['glb','png','jpg'].includes(ext)?'public, max-age=300, s-maxage=300, stale-while-revalidate=86400':'public, max-age=60, s-maxage=300'
   const headers=new Headers({'Content-Type':types[ext]||types.txt,'Cache-Control':cacheControl,'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'})
   if(src.headers.has('etag'))headers.set('ETag',src.headers.get('etag'))
   res=new Response(src.body,{headers})
   ctx.waitUntil(cache.put(key,res.clone()))
  }
  // Answer revalidation with 304 so returning visitors do not download the 15 MB model again.
  const tag=res.headers.get('ETag'),asked=request.headers.get('If-None-Match')
  if(tag&&asked&&asked.split(',').some(t=>t.trim().replace(/^W\//,'')===tag.replace(/^W\//,'')))return new Response(null,{status:304,headers:res.headers})
  return request.method==='HEAD'?new Response(null,{headers:res.headers}):res
 }
}
