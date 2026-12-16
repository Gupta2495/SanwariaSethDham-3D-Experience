import bpy as B,math,json,os
from mathutils import Vector
B.ops.wm.open_mainfile(filepath=os.path.abspath('review.blend'))
S=B.context.scene
def surface(name,points,rgb):
 m=B.data.materials.new(name);m.diffuse_color=(*rgb,1)
 d=B.data.meshes.new(name);d.from_pydata(points,[],[list(range(len(points)))]);o=B.data.objects.new(name,d);S.collection.objects.link(o);d.materials.append(m)
Z=json.load(open("elevation.json"))

def height(x,y):
 u=230.06+x/34.73;v=82.11-y/34.73;i=int(u);j=int(v)
 return -.1+min(1,max(0,(max(abs(x-92)-130,abs(y)-80))/120))*(sum(Z[j+b][i+a]*(1-abs(u-i-a))*(1-abs(v-j-b)) for a in (0,1) for b in (0,1))-435)
P=[((x-74.4016374)*101200,(y-24.6611832)*110780) for x,y in json.load(open('../reference/context/controls.geojson'))['features'][-1]['geometry']['coordinates'][0][:-1]]
print(P,flush=True)
surface('Parking • OSM 1228404879',[(x,y,0) for x,y in P],(.04,.33,.35))
lot=B.data.objects['Parking • OSM 1228404879']
sub=lot.modifiers.new('Grid','SUBSURF');sub.subdivision_type='SIMPLE';sub.levels=6;sub.render_levels=6
sw=lot.modifiers.new('On terrain','SHRINKWRAP');sw.target=B.data.objects['DEM'];sw.offset=.95
S.cycles.samples=3
for name,p,q,l in [('parking',(126,526,340),(63,165,0),39),('eastgate',(259,-51,28),(173,-12,5),48),('garden',(116,-8.11,5),(49,-3.4,9),36),('northside',(95,151,92),(81,-7,4),29)]:
 B.ops.object.camera_add(location=p);o=B.context.object;o.name=name;S.camera=o;o.rotation_euler=(Vector(q)-Vector(p)).to_track_quat('-Z','Y').to_euler();o.data.clip_end=3000;o.data.lens=l
 S.render.filepath=os.path.abspath('../renders/'+name+'.jpg')
 if name!='parking':B.ops.render.render(write_still=True)
B.ops.wm.save_as_mainfile(filepath=os.path.abspath('arrival.blend'))
