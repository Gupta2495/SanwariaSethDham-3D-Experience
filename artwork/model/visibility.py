import bpy as B,json,math,os
from mathutils import Vector
B.ops.wm.read_factory_settings(use_empty=True)
S=B.context.scene
D=B.data
def mat(name,rgb):
 m=D.materials.new(name);m.diffuse_color=(*rgb,1);return m
stone=mat('Clay',(.79,.69,.57));grass=mat('Planting',(.28,.4,.29));ground=mat('Ground',(.49,.48,.41));road=mat('Road',(.31,.32,.31))
B.ops.wm.obj_import(filepath=os.path.abspath('temple.obj'),forward_axis='Y',up_axis='Z')
zone={'cover':mat('Covered passage',(.64,.51,.36)),'roundroof':mat('Round roof',(.89,.73,.49)),'grille':mat('Metal study',(.33,.26,.19)),'screen':road,'walk':mat('Northeast strip',(.18,.22,.24)),'vip':mat('VIP apron',(.60,.46,.31)),'link':mat('Gallery cap',(.74,.62,.47)),'threshold':mat('Axis',(.42,.38,.32)),'paving':mat('Walkway',(.62,.54,.43)),'arc':mat('Crescent',(.91,.78,.56)),'roof':mat('Auxiliary roof',(.56,.46,.36)),'context':ground}
for o in S.objects:
 o.data.materials.clear();o.data.materials.append(grass if 'garden' in o.name else ground if 'court' in o.name else next((m for k,m in zone.items() if o.name.startswith(k)),stone))
print('CHECK',len(S.objects),S.objects[0].name, S.objects[0].dimensions[:],flush=True)
def mesh(name,v,f,m):
 d=D.meshes.new(name);d.from_pydata(v,[],f);o=D.objects.new(name,d);S.collection.objects.link(o);d.materials.append(m)
Z=json.load(open('elevation.json'))
def height(x,y):
 u=230.06+x/34.73;v=82.11-y/34.73;i=int(u);j=int(v)
 return -.1+min(1,max(0,(max(abs(x-92)-155,abs(y)-165))/120))*(sum(Z[j+b][i+a]*(1-abs(u-i-a))*(1-abs(v-j-b)) for a in (0,1) for b in (0,1))-435)
mesh('DEM',[(x,y,height(x,y)) for x in range(-750,751,15) for y in range(-750,751,15)],[(i,i+101,i+102,i+1) for i in range(10100) if i%101!=100],ground)
for w in json.load(open('../reference/context/roads.geojson'))['features']:
 pts=[Vector(((x-74.4016374)*101200,(y-24.6611832)*110780,0)) for x,y in w['geometry']['coordinates']]
 vs=[];fs=[]
 for a,b in zip(pts,pts[1:]):
  d=b-a;n=math.ceil(d.length/6);e=Vector((-d.y,d.x,0)).normalized()*3
  for j in range(n+1):
   for p in (a+d*j/n+e,a+d*j/n-e):vs.append((p.x,p.y,height(p.x,p.y)+.24))
   if j:fs.append(tuple(len(vs)+i for i in (-4,-3,-1,-2)))
 mesh('OSM'+w['properties']['osm_id'],vs,fs,road)
S.render.engine='CYCLES';S.cycles.samples=3;S.cycles.use_denoising=False;S.cycles.max_bounces=2
S.world=D.worlds.new('Sky');S.world.color=(.32,.52,.78)
B.ops.object.light_add(type='SUN');sun=B.context.object;sun.data.energy=3.6;sun.data.angle=.16;sun.rotation_euler=(.65,.55,.1)
S.render.resolution_x=1200;S.render.resolution_y=800;S.render.resolution_percentage=100
S.render.image_settings.file_format='JPEG';S.render.image_settings.quality=96
# Model X is eastward along the approach
def local(x,y,z):
 t=math.radians(-4)
 return (x*math.cos(t)-y*math.sin(t),x*math.sin(t)+y*math.cos(t),z)
# Low emission for shaded areas in inspection views only.
for m in D.materials:
 m.use_nodes=True
 shader=m.node_tree.nodes.get('Principled BSDF')
 if shader:
  shader.inputs['Base Color'].default_value=m.diffuse_color
  shader.inputs['Emission Color'].default_value=m.diffuse_color
  shader.inputs['Emission Strength'].default_value=.21
for o in S.objects:
 if o.name.startswith('grille'):o.hide_render=True
for name,p,q,l in [('inside',local(175,0,1.95),local(134,0,3.8),21),('open',local(215,-4,2.3),local(193,0,7.9),28)]:
 B.ops.object.camera_add(location=p);o=B.context.object;S.camera=o;o.rotation_euler=(Vector(q)-Vector(p)).to_track_quat('-Z','Y').to_euler();o.data.lens=l
 S.cycles.samples=5;S.cycles.max_bounces=1
 S.render.resolution_x,S.render.resolution_y=1080,720
 S.render.filepath=os.path.abspath('../renders/'+name+'-study.jpg')
 B.ops.render.render(write_still=True)
