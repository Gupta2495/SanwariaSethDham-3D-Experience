import json,itertools
d={k:v for k,*v in json.load(open('spans.json'))}
edges=[]
for a,b in itertools.combinations(d,2):
 t=[min(d[a][j+1],d[b][j+1])-max(d[a][j],d[b][j]) for j in [0,2,4]]
 if min(t)>=0 and max(t[:2])>0:edges.append((a,b))
seen={'East'}
for i in d:
 for a,b in edges:
  if a in seen or b in seen:seen.update([a,b])
assert len(seen)==len(d),set(d)-seen
print(len(seen),'connected perimeter and return roof plates;',len(edges),'touching pairs.')
print('Only box envelopes included. This does not verify public access or structural support.')
for a,b in edges:print(a,b)
import math
# Rotate exported vertices back to the temple axis, then compare actual span bounds.
a=math.radians(4);C=math.cos(a);S=math.sin(a)
parts={}
for line in open('temple.obj'):
 if line.startswith('o '):name=line.split()[1];pts=parts.setdefault(name,[])
 elif line.startswith('v '):
  x,y,z=map(float,line.split()[1:4]);pts.append((x*C-y*S,x*S+y*C,z))
bounds={n:[p for v in zip(*ps) for p in (min(v),max(v))] for n,ps in parts.items()}
actual={}
for key,box in d.items():
 hits=[v for n,v in bounds.items() if n.startswith('link') and max(abs(i-j) for i,j in zip(v,box))<.001]
 assert len(hits)==1,key
 actual[key]=hits[0]
for u,v in edges:
 assert all(min(actual[u][j+1],actual[v][j+1])-max(actual[u][j],actual[v][j])>-.001 for j in (0,2,4))
print('Verified all 21 roof envelopes on exported OBJ, 1 mm numerical tolerance.')
for sign in [-1,1]:
 hits=[n for n,p in parts.items() if any(8<x<13 and 12.2<y*sign<13 and 4.26<z<4.82 for x,y,z in p)]
 print('Hall column vertices inside arm',sign,hits)
 assert hits
for y in [0,8,-8]:
 hits=[n for n,(l,r,b,t,lo,hi) in bounds.items() if l<(217 if not y else 196) and r>(67 if not y else 180) and b<y<t and hi>1.81 and lo<3.5]
 print(y,len(hits),hits[:10])
 assert (hits and all(n.startswith('grille') for n in hits)) if not y else not hits
# Independently decode the GLB, including reused meshes and Y-up node transforms.
import struct
with open('temple.glb','rb') as f:
 magic,ver,size,n,t=struct.unpack('<4sIIII',f.read(20))
 assert magic==b'glTF' and ver==2
 gl=json.loads(f.read(n));length,kind=struct.unpack('<II',f.read(8));binary=f.read(length)
 assert f.tell()==size
links=0
for node in gl['nodes']:
 if not node['name'].startswith('link'):continue
 assert 'rotation' not in node and 'matrix' not in node
 prim=gl['meshes'][node['mesh']]['primitives'][0]
 acc=gl['accessors'][prim['attributes']['POSITION']]
 buf=gl['bufferViews'][acc['bufferView']]
 p=[]
 for i in range(acc['count']):
  off=buf.get('byteOffset',0)+acc.get('byteOffset',0)+i*buf.get('byteStride',12)
  x,z,ny=[a*s+t for a,s,t in zip(struct.unpack_from('<fff',binary,off),node.get('scale',[1]*3),node.get('translation',[0]*3))]
  p.append((x*C+ny*S,x*S-ny*C,z))
 box=[a for v in zip(*p) for a in (min(v),max(v))]
 assert max(abs(i-j) for i,j in zip(bounds[node['name']],box))<.001
 links+=1
assert links==len(d)
print('GLB verified:',links,'gallery spans agree with OBJ within 1 mm.')
# Verify the rectangular junction solids in the local frame.
for sign in (-1,1):
 chain=[]
 for y,w,h,base,top in [(4.55,11.5,2.7,1.75,10.91),(8.04,11.5,4.42,5.08,6.19),(14.5,11.8,17.6,5.66,5.90),(18.95,10,17.5,.12,5.67)]:
  target=[188-w/2,188+w/2,sign*y-h/2,sign*y+h/2,base,top]
  matches=[v for v in bounds.values() if max(abs(a-b) for a,b in zip(v,target))<.001]
  assert len(matches)==1,target
  chain.append(matches[0])
 for u,v in zip(chain,chain[1:]):
  assert min(min(u[j+1],v[j+1])-max(u[j],v[j]) for j in (0,2,4))>.005
 print('Gate side',sign,'pier, passage lintel, cornice and wing overlap in OBJ.')
with open('entrance.glb','rb') as f:
 n=struct.unpack('<4sIIII',f.read(20))[3]
 names={v['name'] for v in json.loads(f.read(n))['nodes'] if 'mesh' in v}
for path in ['temple.glb','entrance.glb']:
 with open(path,'rb') as f:
  magic,ver,size,n,t=struct.unpack('<4sIIII',f.read(20))
  assert magic==b'glTF' and ver==2
  gl=json.loads(f.read(n));length,kind=struct.unpack('<II',f.read(8));binary=f.read(length)
  assert f.tell()==size
 links=0;errors=[]
 for node in gl['nodes']:
  if node['name'] not in names:continue
  assert 'matrix' not in node
  prim=gl['meshes'][node['mesh']]['primitives'][0]
  acc=gl['accessors'][prim['attributes']['POSITION']]
  buf=gl['bufferViews'][acc['bufferView']]
  p=[]
  for i in range(acc['count']):
   off=buf.get('byteOffset',0)+acc.get('byteOffset',0)+i*buf.get('byteStride',12)
   x,z,ny=[a*s+t for a,s,t in zip(struct.unpack_from('<fff',binary,off),node.get('scale',[1]*3),node.get('translation',[0]*3))]
   if 'rotation' in node:
    a,b,c,w=node['rotation'];u,v,r=node.get('translation',[0]*3)
    X,Y,Z=x-u,z-v,ny-r
    j,k,l=2*(b*Z-c*Y),2*(c*X-a*Z),2*(a*Y-b*X)
    x,z,ny=x+w*j+b*l-c*k,z+w*k+c*j-a*l,ny+w*l+a*k-b*j
   p.append((x*C+ny*S,x*S-ny*C,z))
  box=[a for v in zip(*p) for a in (min(v),max(v))]
  errors.append(max(abs(i-j) for i,j in zip(bounds[node["name"]],box)))
  links+=1
 assert links==len(names);print(path,links,"Maximum gate bounds discrepancy (m)",max(errors))
 assert max(errors)<.005
# Check exported tread levels and the endpoint elevations of the ramp faces.
for y in [-8,0,8]:
 flight=sorted((l,r,hi) for n,(l,r,b,t,lo,hi) in bounds.items() if n.startswith('stair') and l>196 and b<y<t)
 assert len(flight)==10
 for j,(l,r,h) in enumerate(flight):
  assert max(abs(l-197-j*.36),abs(r-l-.36),abs(h-1.75+j*.139))<.001
 print('Stair flight',y,'ten connected levels from apron to deck')
for sign in (-1,1):
 for y,h in [(11,1.75),(19.34,1.055),(21.14,1.055),(29.48,.36)]:
  endpoints=[z for n,v in parts.items() if n.startswith('ramp') for x,u,z in v if abs(u-sign*y)<.001 and z>.1]
  assert len(endpoints)>=(2 if y in (11,29.48) else 4) and all(abs(z-h)<.001 for z in endpoints)
 print('Ramp',sign,'matches upper, intermediate and lower levels')
