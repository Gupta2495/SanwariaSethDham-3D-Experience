import {setupMap} from './map.js?r29'
import {views,start} from './destinations.js?r29'
const button=document.getElementById('map')
const stroll={
 start,names:Object.keys(start),
 get man(){return window.visit?.stroll.man??{visible:false}},
 position:()=>window.visit?.stroll.position(),
 go:name=>window.visit.stroll.go(name)
}
setupMap({views,stroll,button,goView:j=>window.visit.goView(j),ready:()=>!document.getElementById('walk').disabled})
button.disabled=false
import('./app.js?r29').catch(window.fallback)
