import {setupMap} from './map.js?r38'
import {views,start} from './destinations.js?r38'
const button=document.getElementById('map')
const stroll={
 start,names:Object.keys(start),
 get man(){return window.visit?.stroll.man??{visible:false}},
 position:()=>window.visit?.stroll.position(),
 go:name=>window.visit.stroll.go(name)
}
setupMap({views,stroll,button,goView:j=>window.visit.goView(j),ready:()=>!document.getElementById('walk').disabled})
button.disabled=false
import('./app.js?r38').catch(window.fallback)
