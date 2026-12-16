import bpy as B,json,math,os
from mathutils import Vector
B.ops.wm.read_factory_settings(use_empty=True)
S=B.context.scene
D=B.data
def mat(name,rgb):
 m=D.materials.new(name);m.diffuse_color=(*rgb,1);return m
stone=mat('Clay',(.79,.69,.57));grass=mat('Planting',(.28,.4,.29));ground=mat('Ground',(.49,.48,.41));road=mat('Road',(.31,.32,.31))
B.ops.wm.obj_import(filepath=os.path.abspath('temple.obj'),forward_axis='Y',up_axis='Z')
import re
palette=json.load(open("palette.json"))
materials={}
for k,rgb in palette.items():
 m=materials[k]=mat(k,rgb);m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF').inputs
 p['Base Color'].default_value=(*rgb,1)
 p['Metallic'].default_value=.53 if k in ['gold','silver','brass'] else .02
 p['Roughness'].default_value=.37 if k in ['gold','silver','brass'] else .68
 p['Emission Color'].default_value=(*rgb,1);p['Emission Strength'].default_value=.13;m.cycles.emission_sampling_method='NONE'
 exec(open('surface.py').read())
for o in S.objects:
 k=re.sub('[0-9]+$','',o.name)
 o.data.materials.clear();o.data.materials.append(materials.get(k,materials['stone']))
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
S.render.engine='CYCLES';S.cycles.samples=3;S.cycles.use_denoising=False;S.cycles.max_bounces=0
S.world=D.worlds.new('Sky');S.world.color=(.32,.52,.78)
B.ops.object.light_add(type='SUN');sun=B.context.object;sun.data.energy=3.6;sun.data.angle=.16;sun.rotation_euler=(.65,.55,.1)
S.render.resolution_x=1200;S.render.resolution_y=800;S.render.resolution_percentage=100
S.render.image_settings.file_format='JPEG';S.render.image_settings.quality=96
# Model X is eastward along the approach
def local(x,y,z):
 t=math.radians(-4)
 return (x*math.cos(t)-y*math.sin(t),x*math.sin(t)+y*math.cos(t),z)
def bulb(x,y,z,power,tint,size):
 B.ops.object.light_add(type='POINT',location=local(x,y,z));o=B.context.object;o.data.energy=power;o.data.color=tint;o.data.shadow_soft_size=size
for x in (41,15.5,29):
 bulb(x,0,6,1600,(1,.91,.8),.79)
for a in (-1,1):
 bulb(4.3,a*1.82,5.6,380,(1,.94,.83),.58)
 bulb(12,3*a,4.5,340,(1,.79,.44),1.3)
def shot(name,p,q,l):
 B.ops.object.camera_add(location=local(*p));o=B.context.object;o.name=name;o.rotation_euler=(Vector(local(*q))-o.location).to_track_quat('-Z','Y').to_euler();o.data.lens=l;o.data.clip_end=3000
 S.camera=o;S.render.filepath=os.path.abspath('../renders/'+name+'.jpg')
 if os.getenv('DRAFT'):S.render.resolution_percentage=38;S.cycles.samples=2
 else:S.render.resolution_percentage=94 if name in ["tower","courts","colonnade","relief"] else 71;S.cycles.samples=10 if name in ['shrine','goldhall','ceiling','outerdome','gateway'] else 3
 if name not in ['shrine','ceiling','gateway','outerdome','goldhall']:B.ops.render.render(write_still=True)
views=[('tower',(68,16,36),(0,0,26),44),('courts',(205,0,81),(66,0,9),35),('colonnade',(63,30,2.3),(45,50,3.5),22),('relief',(24,8,27),(0,0,24),33),('shrine',(8.51,0,4.48),(1.2,0,4.45),23),('goldhall',(20.25,0,3.34),(10,0,5.25),16),('outerdome',(46,0,3),(41,0,5.5),11),('ceiling',(6,0,2.9),(4.85,0,7.4),20),('promenade',(106,0,3),(30,0,9),32),('small',(74,12,3.6),(59,18,4),34),('gallery',(67,40,2),(39,50,2.85),32),('gateway',(14,0,3.4),(5,0,4.3),25),('axis',(315,0,125),(109,0,4),32),('hallroof',(110,20,52),(23,0,15),41),('quarter',(91,26,5.9),(28,0,14),40),('front',(112,0,3),(20,0,17),42),('aerial',(126,119,60),(38,0,10),49),('south',(86,-29,7.1),(27,0,15),40)]
S.use_nodes=True
nodes=S.node_tree.nodes
blur=nodes.new('CompositorNodeBlur');blur.filter_type='GAUSS';blur.size_x=2;blur.size_y=2
S.node_tree.links.new(nodes.get('Render Layers').outputs[0],blur.inputs[0])
S.node_tree.links.new(blur.outputs[0],nodes.get('Composite').inputs[0])
ViewsExtra=[("link",(226,123,164),(92,9,0),36)]
views+=ViewsExtra
for args in (views[:4] if os.getenv('TEST') else views):shot(*args)
if os.getenv('TEST'):quit()
for name,p,q,l in [('stairs',(221,0,3.4),(194,0,6.9),33),('ramp',(209,33,5.4),(196,15,2.25),29),('landing',(227,-15,32),(194,0,2),24),('roof',(195,-90,62),(155,0,4),47),('inside',(175,0,1.95),(134,0,3.8),21),('gatefront',(217,0,3),(193,0,8.05),42),('gatewide',(237,-5,8),(188,0,7.8),27),('gateside',(214,17,3.6),(191,5,7),33)]:
 B.ops.object.camera_add(location=local(*p));o=B.context.object;o.name=name;o.rotation_euler=(Vector(local(*q))-o.location).to_track_quat('-Z','Y').to_euler();o.data.lens=l
for name,x,w in [('connections',95,255),('east',171,132),('middle',84,132),('west',14,132),('plan',95,255),('district',91,390)]:
 B.ops.object.camera_add(location=local(x,38 if name=='district' else 0,340));o=B.context.object;o.name=name;S.camera=o;o.data.type='ORTHO';o.data.ortho_scale=w;o.rotation_euler.z=math.radians(-4) if name!='plan' else 0
 S.render.filepath=os.path.abspath('../renders/'+name+'.jpg');S.cycles.samples=2;B.ops.render.render(write_still=True)
S.camera=D.objects['shrine']
B.ops.wm.save_as_mainfile(filepath=os.path.abspath('review.blend'))
