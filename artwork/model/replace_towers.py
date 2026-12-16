import bpy as B,os,math,re
from mathutils import Vector
D=B.data;S=B.context.scene
names={l.split()[0] for l in open('/tmp/old15.sculta') if l.strip()}
old=[o for o in S.objects if o.name in names]
print('Found towers',len(old),len(names),flush=True)
assert len(old)==len(names)
materials={re.sub('[0-9]+$','',o.name):o.data.materials[0] for o in S.objects if o.type=='MESH' and o.data.materials}
D.batch_remove(ids=old)
B.ops.wm.obj_import(filepath='/tmp/towers.obj',forward_axis='Y',up_axis='Z')
for o in B.context.selected_objects:
 k=re.sub('[0-9]+$','',o.name)
 o.data.materials.clear();o.data.materials.append(materials[k])
S.render.resolution_x=1160;S.render.resolution_y=1060;S.cycles.samples=4
def local(x,y,z):
 t=math.radians(-4)
 return Vector((x*math.cos(t)-y*math.sin(t),x*math.sin(t)+y*math.cos(t),z))
for name,p,q,l in [('tower',(52,40,7),(0,0,23),52),('relief',(27,21,25),(0,0,25),34),('crest',(61,6,36),(1,0,23),49)]:
 o=D.objects.get(name)
 if not o:B.ops.object.camera_add();o=B.context.object;o.name=name
 o.location=local(*p);o.rotation_euler=(local(*q)-o.location).to_track_quat('-Z','Y').to_euler();o.data.lens=l
 S.camera=o;S.render.filepath=os.path.abspath('../renders/'+name+'.jpg')
 B.ops.render.render(write_still=True)
S.camera=D.objects['tower']
B.ops.wm.save_as_mainfile(filepath=os.path.abspath('arrival.blend'),compress=True)
