import bpy as B,math,os,json
from mathutils import Vector
B.ops.wm.open_mainfile(filepath=os.path.abspath('arrival.blend'))
S=B.context.scene
S.camera=B.data.objects['shrine']
q=B.data.objects["quarter"];a=math.radians(-4);q.location=(91*math.cos(a)-26*math.sin(a),91*math.sin(a)+26*math.cos(a),5.9);q.rotation_euler=(Vector((28*math.cos(a),28*math.sin(a),14))-q.location).to_track_quat("-Z","Y").to_euler()
S.render.resolution_percentage=100
S.render.filepath='//../renders/shrine.jpg'
q=B.data.objects["south"];q.location=(86*math.cos(a)+29*math.sin(a),86*math.sin(a)-29*math.cos(a),7.1);q.rotation_euler=(Vector((27*math.cos(a),27*math.sin(a),15))-q.location).to_track_quat("-Z","Y").to_euler()
a=math.radians(-4)
B.ops.object.empty_add(type='PLAIN_AXES',location=(1.8*math.cos(a),1.8*math.sin(a),3.4))
o=B.context.object;o.name='Empty niche • centre';o.empty_display_size=.17;o.rotation_euler.z=a
cams=[dict(name=o.name,position=list(o.location),rotationXYZ=list(o.rotation_euler),lens_mm=o.data.lens,type=o.data.type,orthographic_span=o.data.ortho_scale) for o in S.objects if o.type=='CAMERA']
json.dump(cams,open('../cameras/views.json','w'),indent=2)
B.ops.wm.save_as_mainfile(filepath=os.path.abspath('arrival.blend'),compress=True)
