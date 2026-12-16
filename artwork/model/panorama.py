import bpy as B,math,os
from mathutils import Vector
B.ops.wm.open_mainfile(filepath=os.path.abspath('review.blend'))
S=B.context.scene
a=math.radians(-4)
B.ops.object.camera_add(location=(58*math.cos(a)-33*math.sin(a),58*math.sin(a)+33*math.cos(a),1.95))
cam=B.context.object;cam.name='Courtyard panorama'
cam.rotation_euler=(math.pi/2,0,a);cam.data.type='PANO';cam.data.panorama_type='EQUIRECTANGULAR';cam.data.clip_end=3000
S.camera=cam;S.cycles.samples=3;S.render.resolution_percentage=100;S.render.resolution_x=2048;S.render.resolution_y=1024
S.render.filepath=os.path.abspath('../renders/panorama.jpg')
B.ops.render.render(write_still=True)
