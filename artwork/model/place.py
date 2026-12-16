import bpy as B,os,sys,math,json
from mathutils import Vector
sys.path.insert(0,os.getcwd())
from devotional import *
B.ops.wm.open_mainfile(filepath=os.path.abspath('arrival.blend'))
S=B.context.scene
for o in list(S.objects):
 if o.name.startswith('Darshan_'):B.data.objects.remove(o,do_unlink=True)
 if o.name.startswith('Empty niche'):o.name='Pedestal centre'
 if o.type=='MESH' and o.name.startswith('fabric'):
  m=o.data.materials[0];m.diffuse_color=(*rgb(blue),1)
  sh=m.node_tree.nodes.get('Principled BSDF').inputs
  for k in ['Base Color','Emission Color']:sh[k].default_value=m.diffuse_color
for k,(pts,faces) in mesh.items():
 d=B.data.meshes.new(k);d.from_pydata(pts,[],faces);d.update()
 o=B.data.objects.new('Darshan_'+k,d);S.collection.objects.link(o)
 m=B.data.materials.new(k);m.use_nodes=True;d.materials.append(m);m.diffuse_color=(*rgb(colors[k]),1)
 n=m.node_tree.nodes;w=m.node_tree.links.new
 p=n.get('Principled BSDF');p.inputs['Base Color'].default_value=m.diffuse_color
 p.inputs['Emission Color'].default_value=m.diffuse_color;p.inputs['Emission Strength'].default_value=.3;m.cycles.emission_sampling_method='NONE'
 if k=='murti':
  u=d.uv_layers.new()
  for l in d.loops:u.data[l.index].uv=uv[l.vertex_index]
  im=n.new('ShaderNodeTexImage');im.image=B.data.images.load(os.path.abspath('../renders/darshan.png'));im.image.pack()
  emit=n.new('ShaderNodeEmission');w(im.outputs['Color'],emit.inputs[0])
  tr=n.new('ShaderNodeBsdfTransparent');mix=n.new('ShaderNodeMixShader')
  w(im.outputs['Alpha'],mix.inputs[0]);w(tr.outputs[0],mix.inputs[1]);w(emit.outputs[0],mix.inputs[2]);w(mix.outputs[0],n.get('Material Output').inputs['Surface'])
  o.visible_shadow=False
 else:
  for f in d.polygons:f.use_smooth=True
S.view_settings.view_transform='Standard'
S.render.resolution_percentage=100;S.render.resolution_x=820;S.render.resolution_y=980
S.cycles.samples=10
S.use_nodes=False
B.ops.object.camera_add(location=point(6.55,0,5.05));cam=S.camera=B.context.object;cam.name='Darshan_camera'
cam.rotation_euler=(Vector(point(1.65,0,5.05))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.lens=43
S.render.filepath=os.path.abspath('../renders/murti-view.jpg')
B.ops.wm.save_as_mainfile(filepath=os.path.abspath('arrival.blend'),compress=True)
B.ops.render.render(write_still=True)
cam.location=point(5.85,2.45,4.56);cam.rotation_euler=(Vector(point(2.01,0,5.05))-cam.location).to_track_quat("-Z","Y").to_euler();cam.data.lens=36;S.render.filepath=os.path.abspath("../renders/angle.jpg");B.ops.render.render(write_still=True)
S.camera=B.data.objects['shrine'];S.render.resolution_x=980;S.render.resolution_y=680
S.render.filepath=os.path.abspath('../renders/shrine.jpg');B.ops.render.render(write_still=True)
