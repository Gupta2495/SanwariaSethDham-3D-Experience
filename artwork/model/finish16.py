import bpy as B,sys,os
sys.path.insert(0,os.getcwd())
from materials16 import *
D=B.data;S=B.context.scene
for m in D.materials:
 k=m.name.split('.')[0]
 if not m.use_nodes:continue
 p=m.node_tree.nodes.get('Principled BSDF')
 if not p:continue
 if k in ['silver','gold','brass','rail']:
  p.inputs['Roughness'].default_value=.26 if k=='gold' else .35
  continue
 if not spec(k):continue
 key,scale,rough,strength=spec(k)
 print('PBR',k,flush=True)
 n=m.node_tree.nodes;w=m.node_tree.links.new
 coord=n.new('ShaderNodeNewGeometry');vec=n.new('ShaderNodeVectorMath');vec.operation='SCALE';vec.inputs['Scale'].default_value=1/scale;w(coord.outputs['Position'],vec.inputs[0])
 def tex(kind):
  t=n.new('ShaderNodeTexImage');t.projection='BOX';t.projection_blend=.15;w(vec.outputs[0],t.inputs[0])
  im=D.images.load(os.path.abspath('pbr/'+key+'_'+kind+'.jpg'),check_existing=True)
  if kind!='Diffuse':im.colorspace_settings.name='Non-Color'
  if not im.packed_file:im.pack()
  t.image=im;return t.outputs[0]
 col=tex('Diffuse');mix=n.new('ShaderNodeMixRGB');mix.blend_type='MULTIPLY';mix.inputs[0].default_value=1;mix.inputs[2].default_value=(*tint(k,m.diffuse_color[:3]),1)
 w(col,mix.inputs[1]);w(mix.outputs[0],p.inputs['Base Color'])
 mult=n.new('ShaderNodeMath');mult.operation='MULTIPLY';mult.inputs[1].default_value=rough;w(tex('Rough'),mult.inputs[0]);w(mult.outputs[0],p.inputs['Roughness'])
 b=n.new('ShaderNodeBump');b.inputs['Strength'].default_value=strength;b.inputs['Distance'].default_value=.07 if key==grass else .018;w(col,b.inputs['Height']);w(b.outputs[0],p.inputs['Normal'])
 p.inputs['Emission Strength'].default_value=.055
for o in S.objects:
 if o.type=='LIGHT' and o.data.type=='SUN':o.data.angle=.055;o.data.energy=3.15
S.view_settings.view_transform='AgX';S.view_settings.exposure=.55
S.render.resolution_x=1050;S.render.resolution_y=760;S.cycles.samples=5
B.ops.wm.save_as_mainfile(filepath=os.path.abspath('arrival.blend'),compress=True)
for name in ['promenade','colonnade','goldhall','tower','relief','crest']:
 S.camera=D.objects[name];S.render.filepath=os.path.abspath('../renders/pbr-'+name+'.jpg');B.ops.render.render(write_still=True)
