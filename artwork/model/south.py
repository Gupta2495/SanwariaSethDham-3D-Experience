import bpy as B,math,os
from mathutils import Vector
B.ops.wm.open_mainfile(filepath=os.path.abspath('review.blend'))
S=B.context.scene
def v(x,y,z):
 a=math.radians(-4)
 return Vector((x*math.cos(a)-y*math.sin(a),x*math.sin(a)+y*math.cos(a),z))
for name,p,q,l in [('south',(86,-29,7.1),(27,0,15),40),('link',(226,123,164),(92,9,0),36)]:
 if name=='link':
  B.ops.object.camera_add();B.context.object.name='link'
 S.camera=o=B.data.objects[name];o.data.lens=l;o.location=v(*p);o.rotation_euler=(v(*q)-o.location).to_track_quat('-Z','Y').to_euler()
 S.cycles.samples=3
 S.render.filepath=os.path.abspath('../renders/'+name+'.jpg')
 B.ops.render.render(write_still=True)
S.camera=B.data.objects['shrine']
B.ops.wm.save_as_mainfile(filepath=os.path.abspath('review.blend'),compress=True)
