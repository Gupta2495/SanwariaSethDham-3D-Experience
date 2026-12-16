import bpy as B,bmesh,math,json,os
from mathutils import Vector
S=B.context.scene;D=B.data
for o in S.objects:
 if o.name.startswith(('Parking •','OSM')):o.hide_render=True;o.hide_viewport=True
def add(name,rows,leaf=False):
 bm=bmesh.new()
 if leaf:bmesh.ops.create_icosphere(bm,subdivisions=2,radius=1)
 else:bmesh.ops.create_cube(bm,size=1)
 bm.verts.index_update()
 shape=[tuple(v.co) for v in bm.verts];faces=[tuple(v.index for v in f.verts) for f in bm.faces];bm.free()
 vs=[];fs=[];colors=[]
 for x,y,z,w,d,h,t,col in rows:
  a=math.cos(t);b=math.sin(t);n=len(vs)
  vs.extend((x+i*w*a-j*d*b,y+i*w*b+j*d*a,z+k*h) for i,j,k in shape)
  fs.extend(tuple(n+p for p in f) for f in faces)
  colors.extend([tuple((v/255)**2.2 for v in bytes.fromhex(col))+(1.,)]*len(shape))
 data=D.meshes.new(name);data.from_pydata(vs,[],fs);data.update()
 layer=data.color_attributes.new(name='Tint',type='FLOAT_COLOR',domain='POINT')
 layer.data.foreach_set('color',[v for row in colors for v in row])
 if leaf:data.polygons.foreach_set('use_smooth',[True]*len(fs))
 o=D.objects.new(name,data);S.collection.objects.link(o)
 m=D.materials.new(name);data.materials.append(m);m.use_nodes=True
 n=m.node_tree.nodes;v=n.new('ShaderNodeVertexColor');v.layer_name='Tint'
 m.node_tree.links.new(v.outputs[0],n.get('Principled BSDF').inputs['Base Color'])
S.objects['DEM'].hide_render=True;S.objects['DEM'].hide_viewport=True
add('Study ground',[[0,0,-.27,12000,12000,.22,0,'799559']])
for layer in ('town','plants','details'):add(layer,json.load(open(layer+'.json')),layer=='plants')
S.render.resolution_x=1080;S.render.resolution_y=720;S.cycles.samples=4
S.world.use_nodes=True
n=S.world.node_tree.nodes;w=S.world.node_tree.links.new
sky=n.new('ShaderNodeTexSky');sky.sky_type='NISHITA';sky.sun_disc=False;sky.sun_elevation=.69;sky.air_density=1.2;sky.dust_density=2.4
w(sky.outputs[0],n.get('Background').inputs[0]);n.get('Background').inputs[1].default_value=.17
for label,x,y,span in [('district18',0,0,3000),('near18',0,0,1000),('gate18',188,-13,340),('parking19',-128,297,515),('cottage19',-66,-292,208),('yashoda19',32,121,145),('canopy19',154,68,222)]:
 B.ops.object.camera_add(location=(x,y,1800));cam=B.context.object;cam.name=label;cam.rotation_euler=(0,0,0);cam.data.type='ORTHO';cam.data.ortho_scale=span;cam.data.clip_end=5000
for name,p,q,l in [('canopyWalk',(212.2,-18.85,2.2),(213.38,-1.89,2.5),22),('canopyAir',(284,-41,91),(193,56,1),28)]:
 B.ops.object.camera_add(location=p);cam=B.context.object;cam.name=name;cam.rotation_euler=(Vector(q)-Vector(p)).to_track_quat('-Z','Y').to_euler();cam.data.lens=l
S.cycles.max_bounces=2;S.camera=D.objects['near18']
B.ops.wm.save_as_mainfile(filepath=os.path.abspath('arrival.blend'),compress=True)
for name in ['parking19','canopy19','cottage19','yashoda19','canopyAir','canopyWalk','near18','gate18','district18','eastgate','parking','northside']:
 S.render.resolution_x=S.render.resolution_y=880;S.cycles.samples=2;S.cycles.use_denoising=False;S.render.use_persistent_data=True
 S.camera=D.objects[name];S.render.filepath=os.path.abspath('../renders/'+name+'.jpg')
 B.ops.render.render(write_still=True)
