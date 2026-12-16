import bpy as B,os,math
from mathutils import Vector
B.ops.wm.open_mainfile(filepath=os.path.abspath('review.blend'))
S=B.context.scene;S.camera=B.data.objects['outerdome']
S.world.color=(.015,.022,.058)
for o in S.objects:
 if o.type=='LIGHT':o.data.energy*=.035
for m in B.data.materials:
 if m.use_nodes and m.node_tree.nodes.get('Principled BSDF'):m.node_tree.nodes.get('Principled BSDF').inputs['Emission Strength'].default_value=.015
for x,y,z,color,w in [(41,0,7.92,(.05,1,.03),710),(41,3,3.6,(1,0,.39),430),(41,-3,3.6,(.95,0,.58),435),(38,0,3,(.48,.01,1),372)]:
 a=math.radians(-4)
 B.ops.object.light_add(type='POINT',location=(x*math.cos(a)-y*math.sin(a),x*math.sin(a)+y*math.cos(a),z))
 o=B.context.object;o.data.color=color;o.data.energy=w;o.data.shadow_soft_size=.5
S.render.filepath=os.path.abspath('../renders/festival.jpg')
S.cycles.samples=8
B.ops.render.render(write_still=True)
