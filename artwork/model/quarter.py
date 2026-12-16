import bpy as B,math,os
from mathutils import Vector
B.ops.wm.open_mainfile(filepath=os.path.abspath('review.blend'))
S=B.context.scene;S.camera=o=B.data.objects['quarter']
def v(x,y,z):
 a=math.radians(-4)
 return Vector((x*math.cos(a)-y*math.sin(a),x*math.sin(a)+y*math.cos(a),z))
o.location=v(91,26,5.9);o.rotation_euler=(v(28,0,14)-o.location).to_track_quat('-Z','Y').to_euler()
S.cycles.samples=4
S.render.filepath=os.path.abspath('../renders/quarter.jpg')
B.ops.render.render(write_still=True)
B.ops.wm.save_as_mainfile(filepath=os.path.abspath('review.blend'))
