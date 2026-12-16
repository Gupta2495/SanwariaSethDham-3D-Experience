import bpy as B,os,json,math,bmesh
from mathutils import Vector
D=B.data;S=B.context.scene
for n in ['stone1298','stone1092']:D.objects[n].hide_render=D.objects[n].hide_viewport=True
for m in D.materials:
 if m.name.split('.')[0]=='tile':
  for n in m.node_tree.nodes:
   if n.type=='MIX_RGB':n.inputs[2].default_value=(.65,.8,1,1)
exec(open('environs.py').read().split('def add')[1].split("S.objects['DEM']")[0].join(['def add','']).replace('if leaf:bmesh.ops.create_icosphere(bm,subdivisions=2,radius=1)',"if leaf:bmesh.ops.create_icosphere(bm,subdivisions=2,radius=1)\n elif name=='crowns':bmesh.ops.create_cone(bm,cap_ends=True,segments=12,radius1=.5,radius2=.5,depth=1)"))
for k in ('town','plants'):B.data.objects.remove(D.objects[k],do_unlink=True)
add('plants',json.load(open('plants.json')),True)
for k in ('town','corridor','crowns'):add(k,json.load(open(k+'.json')))
def point(x,y,z):
 a=-math.pi/45
 return Vector((x*math.cos(a)-y*math.sin(a),x*math.sin(a)+y*math.cos(a),z))
views=[('sideExit',(-1,76,2),(10.5,54,3.4)),('tileWalk',(67,47,1.87),(43,47,1.75)),('stonePosts',(213,-6,2),(206,15,2.7)),('mesh20',(104,0,2),(91,0,.7)),('inside20',(69,51,2.45),(45,51,2.35))]
views.append(('gateClear',(232,0,3),(189,0,6)))
cam=D.objects['canopyWalk'];cam.location=point(208,37,2.1);cam.rotation_euler=(point(201,56,2.6)-cam.location).to_track_quat('-Z','Y').to_euler()
D.objects['parking19'].data.ortho_scale=565
for name,p,q in views:
 B.ops.object.camera_add(location=point(*p));cam=B.context.object;cam.name=name;cam.rotation_euler=(point(*q)-point(*p)).to_track_quat('-Z','Y').to_euler();cam.data.lens=24
B.ops.wm.save_as_mainfile(filepath=os.path.abspath('arrival.blend'),compress=True)
S.render.resolution_x=900;S.render.resolution_y=600;S.cycles.samples=2;S.cycles.use_denoising=False;S.render.use_persistent_data=True;S.cycles.max_bounces=1
for name in ['gateClear','parking19','sideExit','canopyAir','canopyWalk','stonePosts','canopy19','gate18','near18','yashoda19','district18','northside','parking','eastgate']:
 S.render.resolution_y=900 if name in ('parking19','canopy19','gate18','near18','yashoda19','district18') else 600;S.camera=D.objects[name];S.render.filepath=os.path.abspath('../renders/'+name+'.jpg');B.ops.render.render(write_still=True)
