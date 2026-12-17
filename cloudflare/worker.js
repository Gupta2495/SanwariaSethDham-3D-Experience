const base='https://raw.githubusercontent.com/Gupta2495/SanwariaSethDham-3D-Experience/main/web/'
const types={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',json:'application/json',glb:'model/gltf-binary',jpg:'image/jpeg',png:'image/png',txt:'text/plain; charset=utf-8'}
export default {
 async fetch(request,env,ctx){
  if(!['GET','HEAD'].includes(request.method))return new Response(null,{status:405})
  const url=new URL(request.url)
  const name=url.pathname==='/'?'index.html':url.pathname.slice(1)
  if(!/^[\w-][\w.-]*\.(html|js|json|glb|jpg|png|txt)$/.test(name)&&name!=='LICENSE')return new Response('Not found',{status:404})
  url.pathname='/'+name
  url.search=''
  const cache=caches.default
  const key=new Request(url.href)
  let res=await cache.match(key)
  if(!res){
   const src=await fetch(base+name,{redirect:'manual'})
   if(!src.ok)return new Response('Asset unavailable',{status:src.status===404?404:502})
   const headers=new Headers({'Content-Type':types[name.split('.').pop()]||types.txt,'Cache-Control':'public, max-age=60, s-maxage=300','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'})
   if(src.headers.has('etag'))headers.set('ETag',src.headers.get('etag'))
   res=new Response(src.body,{headers})
   ctx.waitUntil(cache.put(key,res.clone()))
  }
  return request.method==='HEAD'?new Response(null,{headers:res.headers}):res
 }
}
