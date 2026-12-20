<!doctype html><html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Sanwaliya Seth · Drawing desk</title><body><script>
const images=DATA.map(src=>{const i=new Image();i.src=src;return i})

function architect(){
 const panel=document.createElement('section')
 document.body.append(panel)
 panel.id='drawing'
 panel.innerHTML=`<style>
 #drawing{position:fixed;inset:0;background:#fbf9f4;color:#1c3636;z-index:99999;display:flex;flex-direction:column;font:14px system-ui}
 #drawing nav{display:flex;align-items:center;gap:6px;padding:8px;flex-wrap:wrap;border-bottom:1px solid #ddd8ce}
 #drawing b{font: bold 19px Georgia;margin:0 auto 0 6px}
 #drawing :is(button,select,a){all:unset;cursor:pointer;font:600 13px system-ui;padding:8px 10px;border-radius:6px;background:#edeae2;color:#213839}
 #drawing :focus-visible{outline:2px solid blue}
 #drawing button[aria-pressed=true],#drawing .primary{background:#144845;color:white}
 #drawing canvas{position:static;flex:1;width:100%;height:0;min-height:0;touch-action:none;cursor:crosshair}
 #drawing small{padding:6px 12px;font-size:12px}
 #drawing input{width:34px;height:28px}
 @media(max-width:600px){#drawing nav{gap:3px;padding:4px}#drawing :is(button,select,a){padding:6px;font-size:12px}#drawing b{font-size:15px}}
 </style><nav><b>Sanwaliya Seth · Site review</b><select aria-label="Drawing"></select><button data-a="minus">−</button><button data-a="plus">+</button><button data-a="fit">Fit</button><button data-a="png" class="primary">Save PNG</button><button data-a="save">Save marks</button><button data-a="open">Load marks</button><a href="./">Exit</a></nav>
 <nav id="pen"><input type="color" aria-label="Ink color"><button data-a="undo">Undo</button><button data-a="redo">Redo</button></nav><canvas></canvas><small></small>`
 const pick=panel.querySelector('select'),ink=panel.querySelector('input'),pad=panel.querySelector('canvas'),ctx=pad.getContext('2d'),hint=panel.querySelector('small')
 const sheets=[
 ['Campus plan',90,0,262,146],['Wider site',0,100,1000,840],['Left elevation',90,25,262,65,1],['Right elevation',-90,25,262,65,-1],['Entrance elevation',0,25,158,65,2],['Rear elevation',0,25,158,65,-2],['Gate and roads',205,0,120,156],['Temple plan',23,0,96,65]]
 sheets.forEach(([name],i)=>pick.add(new Option(name,i)))
 const key='dham.site.r31',base=document.createElement('canvas')
 let marks=[],redo=[],draft,drag,tool,scale,X,Y,side,name
 try{marks=JSON.parse(localStorage.getItem(key)||'[]')}catch{}
 function save(){try{localStorage.setItem(key,JSON.stringify(marks))}catch{hint.textContent='Use Save marks to keep your work.'}}
 const pixel=([x,y])=>[pad.width/2+(x-X)*scale,pad.height/2-(y-Y)*scale]
 function draw(){
  ctx.drawImage(base,0,0)
  for(const m of draft?[...marks,draft]:marks){
   if(m.side!==side)continue
   const pts=m.pts.map(pixel),[x,y]=pts[0],[u,v]=pts.at(-1)
   ctx.beginPath();ctx.strokeStyle=ctx.fillStyle=m.color;ctx.lineWidth=5;ctx.lineJoin=ctx.lineCap='round'
   if(m.tool==='Box')ctx.rect(x,y,u-x,v-y)
   else if(m.tool==='Note'){
    ctx.font='bold 29px sans-serif';ctx.strokeStyle='white';ctx.strokeText(m.label,x,y);ctx.fillText(m.label,x,y);continue
   }else{
    ctx.moveTo(x,y);for(const p of pts)ctx.lineTo(...p)
    if(m.tool==='Boundary'){ctx.setLineDash([19,9])}
    if(m.tool==='Arrow'){let a=Math.atan2(v-y,u-x);for(let d of [-.5,.5]){ctx.moveTo(u,v);ctx.lineTo(u-24*Math.cos(a+d),v-24*Math.sin(a+d))}}
   }
   ctx.stroke();ctx.setLineDash([])
  }
  const w=pad.width,h=pad.height
  ctx.fillStyle='#123535ed';ctx.fillRect(0,h-78,w,78)
  ctx.fillStyle='#fff9eb';ctx.font='bold 26px Georgia';ctx.fillText('Sanwaliya Seth  /  '+name,20,h-29,w*.54)
  let d=10**Math.floor(Math.log10(w*.22/scale))
  while(d*2*scale<w*.22)d*=2
  ctx.font='22px sans-serif';ctx.fillText(+d.toFixed(3)+' m · model',w*.69,h-39);ctx.fillRect(w*.69,h-24,d*scale,5)
 }
 function renderSheet(){
  const img=images[pick.selectedIndex],g=base.getContext('2d')
  const [,cx,cy,w,h]=sheets[pick.selectedIndex],factor=scale/Math.min(1800/w,808/h)
  const [x,y]=pixel([cx,cy])
  g.fillStyle='#f3efe5';g.fillRect(0,0,base.width,base.height)
  g.drawImage(img,0,0,1800,812,x-900*factor,y-405*factor,1800*factor,812*factor)
  draw()
 }
 function fit(){
  let w,h;[name,X,Y,w,h,side=0]=sheets[pick.selectedIndex]
  scale=Math.min(pad.width/w,(pad.height-82)/h);Y-=40/scale;renderSheet()
 }
 pick.selectedIndex=Math.max(0,Math.min(7,parseInt(new URLSearchParams(location.search).get('drawing'))||0))
 pick.onchange=fit
 function resize(){
  pad.width=base.width=pad.clientWidth*2;pad.height=base.height=Math.max(160,pad.clientHeight*2)

 }
 new ResizeObserver(resize).observe(pad)
 const tools={Pan:'#144845',Boundary:'#f21d54',Road:'#007bff',Box:'#ff9500',Arrow:'#9229ef',Pen:'#00ffd0',Note:'#142c38'}
 for(const [label,color] of Object.entries(tools)){
  const el=document.createElement('button');el.textContent=label;el.style.borderBottom='4px solid '+color
  ink.before(el);el.onclick=()=>{
   tool=label;ink.value=color
   for(const b of panel.querySelectorAll('#pen button'))b.setAttribute('aria-pressed',b===el)
   hint.textContent=label==='Note'?'Tap to label a correction.':label==='Pan'?'Drag to pan · Scroll or use + / − to zoom · Marks stay on this device.':'Drag to draw · Change ink with the color swatch · Save marks to share all views.'
  }
  if(label==='Pan')el.click()
 }
 const at=e=>[X+(e.offsetX*2-pad.width/2)/scale,Y-(e.offsetY*2-pad.height/2)/scale]
 pad.onpointerdown=e=>{
  if(drag)return
  const p=at(e)
  if(tool==='Note'){
   const label=prompt('Correction note')
   if(label){marks.push({tool,label,side,color:ink.value,pts:[p]});redo=[];save();draw()}return
  }
  pad.setPointerCapture(e.pointerId);drag={p,id:e.pointerId}
  if(tool!=='Pan')draft={side,tool,color:ink.value,pts:[p,p]}
 }
 pad.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return
  const p=at(e)
  if(!draft){
   drag.delta=[drag.p[0]-p[0],drag.p[1]-p[1]]
   ctx.fillStyle='#f3efe5';ctx.fillRect(0,0,pad.width,pad.height)
   ctx.drawImage(base,-drag.delta[0]*scale,drag.delta[1]*scale);return
  }
  if(['Pen','Road'].includes(tool))draft.pts.push(p);else draft.pts[1]=p
  draw()
 }
 pad.onlostpointercapture=e=>{
  if(drag?.id!==e.pointerId)return
  if(draft){marks.push(draft);redo=[];save()}
  const delta=drag.delta;drag=draft=null
  if(delta){X+=delta[0];Y+=delta[1];renderSheet()}else draw()
 }
 function zoom(f,p=[X,Y]){
  let next=Math.max(.12,Math.min(900,scale*f))
  X=p[0]+(X-p[0])*scale/next;Y=p[1]+(Y-p[1])*scale/next;scale=next;renderSheet()
 }
 let timer,steps=0
 pad.onwheel=e=>{
  e.preventDefault();if(drag)return
  steps=Math.max(-5,Math.min(5,steps+Math.sign(-e.deltaY)))
  const p=at(e);clearTimeout(timer)
  timer=setTimeout(()=>{zoom(1.2**steps,p);steps=0},95)
 }
 function download(blob,file){
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=file;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
 }
 panel.onclick=async e=>{
  switch(e.target.dataset.a){
   case 'plus':zoom(1.4);return
   case 'minus':zoom(1/1.4);return
   case 'fit':fit();return
   case 'png':pad.toBlob(b=>download(b,name+'.png'));return
   case 'save':download(new Blob([JSON.stringify({model:'Dham31',marks})]),'site-marks.json');return
   case 'open':{
    let file=document.createElement('input');file.type='file';file.accept='.json'
    file.onchange=async()=>{try{
     const data=JSON.parse(await file.files[0].text())
     if(data.model!=='Dham31'||!data.marks.every(m=>m.pts.length&&m.pts.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite))))throw Error()
     if(!marks.length||confirm('Replace current marks with the saved set?')){marks=data.marks;redo=[];save();draw()}
    }catch{alert('Choose a site-marks.json file.')}}
    file.click();return
   }
   case 'undo':{const i=marks.findLastIndex(m=>m.side===side);if(i>=0)redo.push(...marks.splice(i,1));break}
   case 'redo':{const i=redo.findLastIndex(m=>m.side===side);if(i>=0)marks.push(...redo.splice(i,1));break}
   default:return
  }
  save();draw()
 }
}

Promise.all(images.map(i=>i.decode())).then(architect)
</script></body></html>
