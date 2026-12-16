globalThis.MutationObserver=class{observe(){}}; 
import {setupMap} from '../web/map.js'
const els={}
function el(){return {appendChild(x){this.append(x);return x},dataset:{},children:[],setAttribute(){},querySelector:k=>els[k]??=el(),addEventListener(k,f){this[k]=f},append(...x){this.children.push(...x)},replaceChildren(){this.children=[]},focus(){},showModal(){},close(){}}}
globalThis.document={getElementById:el,createElement:el,createElementNS:el,head:el(),body:el()}
globalThis.fetch=async()=>({json:()=>[]})
import {views,start} from '../web/destinations.js'
let dest;const button=el()
setupMap({views,button,goView:j=>dest=j,stroll:{start,names:Object.keys(start),man:{visible:false},go:n=>dest=n}})
let count=0
for(let [name,id] of [...views.map(([n],i)=>[n,i]),...Object.keys(start).map(n=>[n,n])]){
 if(id===23)continue
 button.click();els.input.value=name.toLowerCase();els.input.oninput()
 const item=els['.dm-list'].children.map(x=>x.children[0]).find(b=>b.textContent===name&&b.children[0].textContent===(typeof id==='string'?'Walk start':'Viewpoint'))
 item.onclick();els['.dm-go'].onclick();if(dest!==id)throw Error(name);count++
}
console.log(count,'search and selection checks passed')
