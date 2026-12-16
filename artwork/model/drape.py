import bpy as B, os
B.ops.wm.open_mainfile(filepath=os.path.abspath('arrival.blend'))
S=B.context.scene
lot=B.data.objects['Parking • OSM 1228404879']
lot.modifiers.clear()
from mathutils import Vector
dem=B.data.objects['DEM']
p=[v.co.copy() for v in lot.data.vertices]
v=[];f=[]
for i in range(41):
 for j in range(41):
  pt=p[0].lerp(p[1],i/40).lerp(p[3].lerp(p[2],i/40),j/40)
  ok,q,_,_=dem.ray_cast(Vector((pt.x,pt.y,100)),Vector((0,0,-1)))
  assert ok
  v.append((pt.x,pt.y,q.z+.35))
  k=len(v)-1
  if i*j:f.append((k-42,k-41,k,k-1))
lot.data.clear_geometry();lot.data.from_pydata(v,[],f);lot.data.update()
S.camera=B.data.objects['parking'];S.render.filepath=os.path.abspath('../renders/parking.jpg')
B.ops.render.render(write_still=True)
B.ops.wm.save_as_mainfile(filepath=os.path.abspath('arrival.blend'))
