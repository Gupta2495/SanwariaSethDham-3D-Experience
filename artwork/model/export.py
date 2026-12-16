import json,struct,re,subprocess,os,copy
palette=dict(stone='dcae90',arch='e1b596',rib='c39478',gold='f2b936',brass='b9791c',silver='ccd0d4',fabric='432080',ivory='f1dfc5',marble='eee9de',inlay='4f2430',rose='ab4747',leaf='366137',garden='74964a',tile='d7c9b7',pot='ad4d32',rail='848889',wood='51322a',bark='754939',plinth='e6c4aa',flag='ff791f',court='c9bda9',grille='d4a444',vip='ccb391',context='c5b9a6',screen='665048',walk='8c9591',apron='cec1af',cover='d4b89a',roundroof='ffe0b1',paving='dacaba',threshold='c6b69f')
palette.update(sand='ce946e',trim='efc196',boss='e2ac85',joint='865946',terrace='98887b',dry='a89663',garden='678536',olive='668d3b',juniper='426828',canopy='264f23',check='c49c83',leaf='355e34',link='988e80',rib='b47c64')
def rgb(k):return [(v/255)**2.2 for v in bytes.fromhex(palette[k])]
def key(n):
 k=re.sub('[0-9]+$','',n)
 return k if k in palette else 'stone'
json.dump({k:rgb(k) for k in palette},open('palette.json','w'))
from texture import maps,embed,pattern
maps()
names=['temple','courtyard','sanctum','towers','landscape','entrance']
for n in names:
 for e in ['obj','glb']:
  if not os.getenv('REUSE'):subprocess.run([os.getenv('SCULTA','sculta'),'eval','--scene','--out','/tmp/'+n+'.'+e,n+'.sculta'],check=True,stdout=subprocess.DEVNULL)
def pack(files,out):
 data=b'';g=dict(asset={'version':'2.0'},scene=0,scenes=[{'nodes':[]}],accessors=[],nodes=[],bufferViews=[],meshes=[],materials=[])
 for k in palette:
  g['materials'].append(dict(name=k,doubleSided=True,pbrMetallicRoughness=dict(baseColorFactor=rgb(k)+[1],metallicFactor=.65 if k in ('gold','brass','silver') else 0,roughnessFactor=.34 if k in ('gold','brass','silver') else .72)))
 for n in files:
  f=open('/tmp/'+n+'.glb','rb');h=struct.unpack('<4sIIII',f.read(20));t=json.loads(f.read(h[-2]));f.read(8)
  for v in t['bufferViews']:v['byteOffset']=v.get('byteOffset',0)+len(data)
  data+=f.read()
  for a in t['accessors']:a['bufferView']+=len(g['bufferViews'])
  lut={}
  for o in t['nodes']:
   k=key(o['name']);m=o['mesh']
   if (k,m) not in lut:
    mesh=copy.deepcopy(t['meshes'][m]);lut[k,m]=len(g['meshes']);g['meshes'].append(mesh)
    for p in mesh['primitives']:
     p['material']=list(palette).index(k);p['indices']+=len(g['accessors'])
     for attr in p['attributes']:p['attributes'][attr]+=len(g['accessors'])
   o['mesh']=lut[k,m];g['nodes'].append(o)
  for a in ['bufferViews','accessors']:g[a]+=t[a]
 g['scenes'][0]['nodes']=list(range(len(g['nodes'])));g['buffers']=[dict(byteLength=len(data))]
 data=embed(g,data)
 j=json.dumps(g,separators=(',',':')).encode();j+=b' '*(-len(j)%4)
 open(out+'.glb','wb').write(struct.pack('<4sIIII',b'glTF',2,len(j)+len(data)+28,len(j),0x4e4f534a)+j+struct.pack('<II',len(data),0x004e4942)+data)
for n in ['entrance','sanctum','towers']:pack([n],n)
pack(names[:-1],'temple')
with open('temple.obj','w') as f:
 print('mtllib temple.mtl',file=f);count=0
 for n in names[:-1]:
  base=count
  for line in open('/tmp/'+n+'.obj'):
   if line.startswith('v '):
    count+=1
    x,y,z=map(float,line.split()[1:])
    scale=6 if pattern(matname)=='lawn' else 1.85
    line+=f'vt {(x+.46*y)/scale:.6f} {(y+z)/scale:.6f}\n'
   if line.startswith('o '):matname=key(line.split()[1]);line+='usemtl '+key(line.split()[1])+'\n'
   if line.startswith('f '):line='f '+' '.join(str(int(a)+base)+'/'+str(int(a)+base) for a in line.split()[1:])+'\n'
   f.write(line)
with open('temple.mtl','w') as f:
 for k in palette:
  print('newmtl',k,'\nKd',*rgb(k),file=f)
  if pattern(k):print('map_Kd',pattern(k)+'.png',file=f)
