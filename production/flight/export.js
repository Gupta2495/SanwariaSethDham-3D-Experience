window.extract=()=>{
 s.updateMatrixWorld(true)
 let chunks=[],buf=new Float32Array(1900000),n=0,tot=0
 const V=new T.Vector3(),A=new T.Matrix4(),B=new T.Matrix4(),M=new T.Matrix4().makeRotationY(Math.PI/45)
 s.traverseVisible(m=>{
 if(!m.isMesh||m===sky||m===gate||!m.material.color)return
 let g=m.geometry,p=g.attributes.position,uv=g.attributes.uv,tex=m.material.name==='murti',idx=g.index,ct=idx?idx.count:p.count
 if(tex){
 let im=m.material.map.image,cv=document.createElement('canvas');cv.width=im.width;cv.height=im.height;cv.getContext('2d').drawImage(im,0,0);window.pic=cv.toDataURL();console.log('MURTI',ct,im.width,im.height,m.material.map.flipY)}
 for(let j=0;j<(m.isInstancedMesh?m.count:1);j++){
 A.multiplyMatrices(M,m.matrixWorld);let c=m.material.color.clone()
 if(m.isInstancedMesh){m.getMatrixAt(j,B);A.multiply(B);if(m.instanceColor)m.getColorAt(j,c)}
 let color=tex?-1:c.getHex()
 for(let k=0;k<ct;k++){
 let i=idx?idx.getX(k):k
 V.fromBufferAttribute(p,i).applyMatrix4(A)
 buf[n++]=V.x;buf[n++]=-V.z;buf[n++]=V.y
 buf[n++]=tex?uv.getX(i):0;buf[n++]=tex?uv.getY(i):0
 if(k%3===2){buf[n++]=color;tot++;if(n>1899900){chunks.push(buf.slice(0,n));n=0}}
 }
 }
 })
 chunks.push(buf.slice(0,n));console.log('faces',tot)
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(chunks));a.download='scene.bin';a.click()
}
const wait=setInterval(()=>{if(!byId('walk').disabled&&Object.keys(layerMeshes).length===5){clearInterval(wait);window.ready=true}},200)
