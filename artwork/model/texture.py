from materials16 import spec,tint
import numpy as np,struct,zlib
from pathlib import Path
rng=np.random.default_rng(44)
def chunk(t,d):
 return struct.pack('>I',len(d))+t+d+struct.pack('>I',zlib.crc32(t+d))
def noise(n,N=256):
 a=rng.normal(size=(n,n))
 p=np.arange(N)*n/N
 j=np.floor(p).astype(int)
 f=p-j;f=f*f*(3-2*f)
 def up(a):return a[:,j]*(1-f)+a[:,(j+1)%n]*f
 return up(up(a).T)
def pattern(k):
 if k in ('garden','dry','olive','leaf','canopy','juniper'):return 'lawn'
 if k in ('stone','rib','boss','trim','sand','arch','plinth','tile','terrace','link'):return 'stonegrain'
def maps():
 for name in ['stonegrain','lawn']:
  v=(6*noise(4)+4*noise(12)+4*noise(32)+5*noise(64)+7*noise(256))
  v=240+v if name=='stonegrain' else 228+v*1.67
  rows=b''.join(b'\x00'+row.tobytes() for row in v.clip(100,255).astype(np.uint8))
  Path(name+'.png').write_bytes(b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',256,256,8,0,0,0,0))+chunk(b'IDAT',zlib.compress(rows))+chunk(b'IEND',b''))
def embed(g,data):
 buf=bytearray(data)
 def add(d):
  start=len(buf);buf.extend(d);buf.extend(bytes(-len(buf)%4))
  g['bufferViews'].append(dict(buffer=0,byteOffset=start,byteLength=len(d)))
  return len(g['bufferViews'])-1
 textures={}
 for k in ['stonegrain','lawn']:
  textures[k]=len(textures)
  g.setdefault('images',[]).append(dict(bufferView=add(Path(k+'.png').read_bytes()),mimeType='image/png'))
  g.setdefault('textures',[]).append(dict(source=textures[k]))
 def vectors(i):
  a=g['accessors'][i];v=g['bufferViews'][a['bufferView']]
  return np.ndarray((a['count'],3),dtype='<f4',buffer=buf,offset=v.get('byteOffset',0)+a.get('byteOffset',0),strides=(v.get('byteStride',12),4)).copy()
 for mesh in g['meshes']:
  for p in mesh['primitives']:
   m=g['materials'][p['material']];tex=pattern(m['name'])
   k=m['name'];pbr=m['pbrMetallicRoughness']
   if spec(k):
    tex,scale,rough,power=spec(k)
    if tex not in textures:
     textures[tex]=len(g['textures'])
     for kind in ['Diffuse','Rough','nor_gl']:
      g['images'].append(dict(bufferView=add(Path(f'pbr/{tex}_{kind}.jpg').read_bytes()),mimeType='image/jpeg'))
      g['textures'].append(dict(source=len(g['images'])-1))
    idx=textures[tex]
    if 'metallicRoughnessTexture' not in pbr:
     pbr.update(baseColorFactor=list(tint(k,pbr['baseColorFactor']))+[1],metallicRoughnessTexture={'index':idx+1},roughnessFactor=rough)
     m['normalTexture']={'index':idx+2,'scale':power}
   elif tex:scale=6 if tex=='lawn' else 1.85
   else:continue
   m['pbrMetallicRoughness']['baseColorTexture']={'index':textures[tex]}
   attr=p['attributes'];pos=vectors(attr['POSITION']);norm=vectors(attr['NORMAL'])
   axis=np.argmax(abs(norm),axis=1)
   uv=np.column_stack((np.where(axis==0,pos[:,2],pos[:,0]),np.where(axis==1,pos[:,2],pos[:,1])))/ scale
   attr['TEXCOORD_0']=len(g['accessors'])
   g['accessors'].append(dict(bufferView=add(uv.astype('<f4').tobytes()),componentType=5126,count=len(uv),type='VEC2'))
 g['buffers'][0]['byteLength']=len(buf)
 return bytes(buf)
