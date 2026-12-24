// Every file the site references must exist in web/, be servable by the Cloudflare Worker,
// and generated layers in artwork/model must match the deployed copies in web/.
import fs from 'node:fs'
import crypto from 'node:crypto'
const web=new URL('../web/',import.meta.url),art=new URL('../artwork/model/',import.meta.url)
const files=fs.readdirSync(web),fail=[]
const served=/^[\w-][\w.-]*\.(html|js|json|glb|jpg|png|txt)$/
for(const f of files)if(!served.test(f)&&f!=='LICENSE'&&f!=='darshan.mp4')fail.push('worker cannot serve web/'+f)
for(const f of files.filter(f=>/\.(js|html)$/.test(f))){
 if(['three.module.min.js','GLTFLoader.js','OrbitControls.js','BufferGeometryUtils.js'].includes(f))continue
 const src=fs.readFileSync(new URL(f,web),'utf8')
 const refs=[...src.matchAll(/(?:from\s*|import\(|fetch\(|src=|href=|\.src\s*=\s*|new URL\()\s*['"]?\.?\/?([\w-]+\.(?:json|js|glb|jpg|png|mp4|html|txt))(?![\w.])/g)].map(m=>m[1])
 for(const k of ['town','plants','details','corridor','crowns'])if(src.includes(`'${k}'`)&&src.includes(".json?r40"))refs.push(k+'.json')
 for(const r of refs)if(!files.includes(r))fail.push(`${f} references missing ${r}`)
}
const hash=u=>crypto.createHash('sha256').update(fs.readFileSync(u)).digest('hex')
for(const f of ['temple.glb','town.json','plants.json','details.json','corridor.json','crowns.json','materials.txt'])
 if(fs.existsSync(new URL(f,art))&&hash(new URL(f,art))!==hash(new URL(f,web)))fail.push(`artwork/model/${f} differs from web/${f}: copy the regenerated file into web/`)
if(fail.length){console.error(fail.join('\n'));process.exit(1)}
console.log(`asset checks passed for ${files.length} files`)
