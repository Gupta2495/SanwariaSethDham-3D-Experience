from devotional import *
import struct,json,numpy as np
from pathlib import Path
for name in ['sanctum','temple']:
 path=Path(name+'.glb')
 raw=path.read_bytes();size=struct.unpack_from('<I',raw,12)[0]
 g=json.loads(raw[20:20+size]);buf=bytearray(raw[28+size:])
 if any(n.get('name')=='Darshan_murti' for n in g['nodes']):continue
 def add(raw):
  i=len(buf);buf.extend(raw);buf.extend(bytes(-len(buf)%4))
  g['bufferViews'].append(dict(buffer=0,byteOffset=i,byteLength=len(raw)))
  return len(g['bufferViews'])-1
 def attr(a,kind):
  index=kind=='SCALAR'
  a=np.asarray(a,dtype='<u4' if index else '<f4')
  d=dict(bufferView=add(a.tobytes()),componentType=5125 if index else 5126,count=len(a),type=kind)
  if kind=='VEC3':d.update(min=a.min(0).tolist(),max=a.max(0).tolist())
  g['accessors'].append(d);return len(g['accessors'])-1
 for m in g['materials']:
  if m['name']=='fabric':m['pbrMetallicRoughness']['baseColorFactor']=rgb(blue)+[1]
 for k,(pts,tri) in mesh.items():
  p=np.array([(x,z,-y) for x,y,z in pts]);f=np.array(tri);n=np.zeros_like(p)
  a,b,c=p[f].transpose(1,0,2);unit=np.cross(b-a,c-a)
  for j in range(3):np.add.at(n,f[:,j],unit)
  n/=np.maximum(1e-12,np.linalg.norm(n,axis=1))[:,None]
  attrs=dict(POSITION=attr(p,'VEC3'),NORMAL=attr(n,'VEC3'))
  pbr=dict(baseColorFactor=rgb(colors[k])+[1],metallicFactor=.0,roughnessFactor=.45)
  m=dict(name=k,pbrMetallicRoughness=pbr,doubleSided=True)
  if k=='murti':
   attrs['TEXCOORD_0']=attr([(u,1-v) for u,v in uv],'VEC2')
   g['images'].append(dict(bufferView=add(Path('../renders/darshan.png').read_bytes()),mimeType='image/png'))
   g['textures'].append(dict(source=len(g['images'])-1))
   pbr['baseColorTexture']=dict(index=len(g['textures'])-1)
   m.update(extensions={'KHR_materials_unlit':{}})
   g.setdefault('extensionsUsed',[]).append('KHR_materials_unlit')
  g['materials'].append(m)
  g['meshes'].append(dict(primitives=[dict(attributes=attrs,indices=attr(f.ravel(),'SCALAR'),material=len(g['materials'])-1)]))
  g['scenes'][0]['nodes'].append(len(g['nodes']))
  g['nodes'].append(dict(name='Darshan_'+k,mesh=len(g['meshes'])-1))
 g['buffers'][0]['byteLength']=len(buf)
 j=json.dumps(g,separators=(',',':')).encode();j+=b' '*(-len(j)%4)
 path.write_bytes(struct.pack('<4sIIII',b'glTF',2,len(j)+len(buf)+28,len(j),0x4e4f534a)+j+struct.pack('<II',len(buf),0x004e4942)+buf)
obj=Path('temple.obj');mtl=Path('temple.mtl')
data=obj.read_text()
if 'Darshan_murti' not in data:
 first=data.count('\nv ')+1;u=data.count('\nvt ')+1
 with obj.open('a') as out,mtl.open('a') as mats:
  for k,(pts,faces) in mesh.items():
   print('newmtl',k,'\nKd',*rgb(colors[k]),file=mats)
   print('o Darshan_'+k+'\nusemtl '+k,file=out)
   for pt in pts:print('v',*pt,file=out)
   if k=='murti':
    print('map_Kd ../renders/darshan.png\nmap_d -imfchan a ../renders/darshan.png',file=mats)
    for a in uv:print('vt',*a,file=out)
   for f in faces:print('f',*[str(first+i)+('/'+str(u+i) if k=='murti' else '') for i in f],file=out)
   first+=len(pts)
