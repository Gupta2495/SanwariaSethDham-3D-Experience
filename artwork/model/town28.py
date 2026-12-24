"""R28: the real town. Replaces the invented houses and lanes in town.json with open building outlines and roads
(reference/context/town28_open.json), and writes web/land.png (greenery, paving, water) and web/trees.json.
Land cover and roof colours were read once from satellite views and stored as land28.json; no imagery is kept.
Run after town.py and rework28.py. Heights are estimates: the open data has none."""
import json,math,random
from pathlib import Path
from shapely.geometry import Polygon,LineString,Point,box
from shapely.ops import unary_union
from shapely.affinity import rotate,translate
from shapely.prepared import prep
here=Path(__file__).parent;ctx=here.parent/'reference/context';web=here.parent.parent/'web'
D=json.loads((ctx/'town28_open.json').read_text());H=json.loads((ctx/'r24_hand.json').read_text());L=json.loads((ctx/'land28.json').read_text())
rows=json.loads((here/'town.json').read_text())
rng=random.Random(28);EXT=(-920,-840,930,850)          # area covered by the open data
inext=lambda x,y:EXT[0]<x<EXT[2] and EXT[1]<y<EXT[3]
C4,S4=math.cos(math.pi/45),math.sin(math.pi/45)
loc=lambda pts:Polygon([(C4*x+S4*y,-S4*x+C4*y) for x,y in pts])   # temple-local to map frame
rect=lambda cx,cy,w,d,deg:translate(rotate(box(-w/2,-d/2,w/2,d/2),deg,origin=(0,0)),cx,cy)
MARKET=Polygon([(-212,214),(-212,150),(-190,130),(-26,106),(-22,176)])
# ---- take out what is replaced ----
HOUSES={'C7B9A2','D0B5AC','E1D5C0','B3BFBC','D7C8AD','E6CFC4','A99A8A','DDD1BE'}
HOTELS={'e6d8c6','ead6cb','d9cfc0','e3cfc0','d4cbbf','b7ab9b','2f3133'}
KEEPLOW={'c1b9af','c9c4bb','c4bcae','b8b5a9'}
hand=set()
for k in H['roads']:
 if k in('R_pn','R_nd'):continue
 for p,q in zip(H[k],H[k][1:]):hand.add((round((p[0]+q[0])/2,1),round((p[1]+q[1])/2,1)))
def drop(b):
 x,y,z,w,d,h,t,c=b[:8]
 if not inext(x,y):return False
 if c in HOUSES or c in HOTELS:return True
 if c=='bcb6ac':return True
 if c=='c1b9af' and d<=11 and (round(x,1),round(y,1)) not in hand and w<200:return True
 if MARKET.contains(Point(x,y)) and (h>2 and c not in('e3b9a4','695a47') or c in{'8f8476','b8aa94','6d88a6','5b7fa8','b5651d','c0504d','3f7f8f','6c8c3c','d39a3a','cbbfa9'}):return True
 if x<-340 and 240<y<340 and c in{'e6e1d6','c8c2b5','8e9296','c8ced2','c0392b','2e6da4','e0a33a','dddddd','3e8e5e','f1f1f1'}:return True   # old bus stand guess
 if h==.04 and w==252 and -600<x<470 and -560<y<500:return True
 return False
rows=[b for b in rows if not drop(b)]
out=[];add=lambda x,y,z,w,d,h,t,c,skin=None:out.append([round(x,2),round(y,2),round(z,3),round(w,2),round(d,2),round(h,2),round(t,4),c]+([skin] if skin is not None else []))
# ---- roads ----
handlines=[LineString(H[k]).buffer(H['roads'][k]/2+.5) for k in H['roads'] if k not in('R_pn','R_nd')]
handroads=unary_union(handlines);roadpoly=[handroads]
PARK=Polygon(H['parking_lot_r25']) if H.get('parking_lot_r25') and isinstance(H['parking_lot_r25'][0],list) else None
toran=LineString([(-233,140),(-25,103)]).buffer(12)
for cls,pts in D['roads']:
 w={'tertiary':8.5,'unclassified':7,'service':5}.get(cls,5.4);line=LineString(pts)
 roadpoly.append(line.buffer(w/2+.4))
 for (x,y),(X,Y) in zip(pts,pts[1:]):
  n=math.hypot(X-x,Y-y)
  if n<.6:continue
  mid=Point((x+X)/2,(y+Y)/2)
  if (handroads.contains(mid) or toran.contains(mid)):continue
  add((x+X)/2,(y+Y)/2,-.082 if cls=='tertiary' else -.09,n+w*.45,w,.2,math.atan2(Y-y,X-x),'c1b9af' if cls=='tertiary' else 'bcb6ac')
roads=unary_union(roadpoly)
# ---- places that are already modelled ----
app=json.loads((ctx/'approach28.json').read_text())
Yb=H['yashoda_block'];yash=translate(rotate(unary_union([box(a,c,b,d) for a,b,c,d in Yb['parts']]),Yb['deg'],origin=(0,0)),*Yb['c'])
N=H['new_dharmshala_r25']
EP=H['east_of_parking']
solid=[loc([(-24,-60),(-24,60),(236,60),(236,-62)]),loc(app).buffer(0) if False else LineString([(C4*x+S4*y,-S4*x+C4*y) for x,y in app]).buffer(14),yash.buffer(2),rect(-200,95.5,79,52,-8.9),rect(*N['c'],126,72,N['deg']),
 *[rect(x,y,w+2,d+2,g) for x,y,w,d,g in N['cottage']+N['sheds']],rect(286,-73,42,94,0),toran,Polygon(H['plaza']).buffer(1),Polygon(EP['vaid_vidyalaya']['wall']).buffer(2),
 *[LineString(EP[k][:2]).buffer(EP[k][2]/2+1) for k in('walkway','shed_orange','shed_dark')],Polygon(EP['prasad_counter']).buffer(1),LineString(H['pillared_wall']).buffer(2.5)]
if PARK:solid.append(PARK.buffer(1))
solid.append(Polygon([(-330,300),(-332,425),(96,395),(100,175),(-190,236),(-300,258)]))    # parking and its shop strip
solid.append(Polygon([(-300,236),(-296,160),(-222,146),(-214,216)]))                        # west parking
def canal(pts,w):return LineString(pts).buffer(w/2)
CANAL=[(-196.5,243.6),(82,178)];COVER=[(-307,267),(-196.5,243.6)]
solid+=[canal(CANAL,8),canal(COVER,8)]
AMPH=(243,207);solid.append(Point(AMPH).buffer(36))
keep=unary_union(solid);pk=prep(keep)
walls=unary_union([LineString(H['walls'][k]).buffer(.7) for k in('south_boundary','campus_west')])
# ---- buildings ----
WALL=['efe9dd','e9e1d2','f1ece4','e6d9c4','ecd9cf','e7cdc2','d5dfe2','c9dbe6','dfe3d2','e5d3a9','d9c8b4','eadfce'];OLDW=['d9cdbb','cbb9a4','e0d3c0','c4b3a1','dcc7b4','cfd3d0']
core=Point(20,-170).buffer(118)
def grid(poly,deg):  # split an outline into rectangles in its own direction
 q=rotate(poly,-deg,origin=(0,0));xs=sorted({round(x,1) for x,_ in q.exterior.coords});ys=sorted({round(y,1) for _,y in q.exterior.coords})
 def thin(v,m=1.1):
  o=[v[0]]
  for a in v[1:]:
   if a-o[-1]>=m:o.append(a)
  o[-1]=v[-1] if v[-1]-o[-1]<m else o[-1];return o
 xs,ys=thin(xs),thin(ys);R=[]
 for y0,y1 in zip(ys,ys[1:]):
  run=None
  for x0,x1 in zip(xs,xs[1:]):
   c=box(x0,y0,x1,y1);inside=c.intersection(q).area>.5*c.area
   if inside and run:run[1]=x1
   elif inside:run=[x0,x1]
   if not inside and run:R.append((run[0],run[1],y0,y1));run=None
  if run:R.append((run[0],run[1],y0,y1))
 m=[]                      # join rows with the same span
 for r in R:
  for k,s in enumerate(m):
   if s[0]==r[0] and s[1]==r[1] and s[3]==r[2]:m[k]=(s[0],s[1],s[2],r[3]);break
  else:m.append(r)
 return m
rc=L['roof'];count=0
for i,(src,conf,pts) in enumerate(D['buildings']):
 p=Polygon(pts).buffer(0)
 if p.is_empty or p.area<14:continue
 if p.intersection(keep).area>.3*p.area:continue
 cut=p.difference(roads).difference(keep).difference(walls)
 if cut.geom_type!='Polygon':cut=max(getattr(cut,'geoms',[p]),key=lambda g:g.area)
 if cut.area<12 or cut.area<.35*p.area:continue
 p=Polygon(cut.exterior).simplify(.5)
 if p.geom_type!='Polygon' or p.area<12:continue
 r=p.minimum_rotated_rectangle.exterior.coords;e=max(zip(r,r[1:]),key=lambda s:math.dist(*s));deg=math.degrees(math.atan2(e[1][1]-e[0][1],e[1][0]-e[0][0]))
 if deg>90:deg-=180
 if deg<=-90:deg+=180
 if p.area>.86*p.minimum_rotated_rectangle.area:
  q=rotate(p.minimum_rotated_rectangle,-deg,origin=(0,0)).bounds;k=math.sqrt(p.area/p.minimum_rotated_rectangle.area);cx,cy=(q[0]+q[2])/2,(q[1]+q[3])/2
  rects=[(cx+(q[0]-cx)*k,cx+(q[2]-cx)*k,cy+(q[1]-cy)*k,cy+(q[3]-cy)*k)]
 else:rects=grid(p,deg)
 if not rects:continue
 c=p.centroid;old=core.contains(c);tin=rc[i][0]=='t';roof=rc[i][1];near=p.distance(roads)<7;R0=random.Random(i*7+3);a=p.area
 market=MARKET.buffer(3).contains(c)
 if market:fl=1 if a<900 else 2
 elif tin:fl=1
 elif a<32:fl=1
 elif old:fl=R0.choice([1,1,2,2])
 elif near and a>110:fl=R0.choice([2,3,3,4])
 else:fl=R0.choice([1,2,2,3] if a>70 else [1,1,2])
 hgt=(3.5 if fl==1 and not market else 4.4 if market and fl==1 else 3.25*fl+.5)*(1 if a<900 else 1.05)
 bus=Point(-386,326).distance(p)<12 and a>900
 if bus:hgt=5.6
 wall=R0.choice(OLDW if old else WALL);t=math.radians(deg);ct,st=math.cos(t),math.sin(t);count+=1
 for x0,x1,y0,y1 in rects:
  w,d=x1-x0,y1-y0;u,v=(x0+x1)/2,(y0+y1)/2;X,Y=u*ct-v*st,u*st+v*ct
  add(X,Y,hgt/2-.1,w,d,hgt,t,wall,5 if market or (near and fl<4 and i%5<2) else 2)
  if tin:add(X,Y,hgt,w+.5,d+.5,.16,t,roof,3)
  else:add(X,Y,hgt-.02,w+.3,d+.3,.22,t,roof,3)
 if not tin and a>45:
  x0,x1,y0,y1=max(rects,key=lambda q:(q[1]-q[0])*(q[3]-q[2]));w,d=x1-x0,y1-y0
  for s,W,DD in((1,w,.16),(-1,w,.16)):   # parapets on the long sides
   u,v=(x0+x1)/2,(y0+y1)/2+s*(d/2-.08);add(u*ct-v*st,u*st+v*ct,hgt+.5,W,DD,.85,t,wall,3)
  if min(w,d)>5:
   u,v=x0+1.9,y1-1.9;add(u*ct-v*st,u*st+v*ct,hgt+1.25,3,3,2.5,t,wall,3)
   if R0.random()<.6:u,v=x1-1.4,y0+1.4;add(u*ct-v*st,u*st+v*ct,hgt+.85,1.3,1.3,1.4,t,'2a2c30' if R0.random()<.7 else 'dfe4e6',3)
# awnings over the market lanes
for k in range(70):
 x,y=rng.uniform(-120,-34),rng.uniform(112,206)
 if MARKET.contains(Point(x,y)) and not toran.buffer(2).contains(Point(x,y)) and not roads.contains(Point(x,y)):add(x,y,rng.uniform(2.7,3.4),rng.uniform(2.5,5),rng.uniform(2,3.4),.07,math.radians(-13),rng.choice(['3f6fa8','5b8ec2','c9a83f','b8443a','d9d5cb','3f7f8f']),3)
# ---- canal beside the parking: walls, slab over the west part ----
def strip(p,q,off,w,z,h,c,skin=3):
 n=math.dist(p,q);t=math.atan2(q[1]-p[1],q[0]-p[0]);add((p[0]+q[0])/2-off*math.sin(t),(p[1]+q[1])/2+off*math.cos(t),z,n,w,h,t,c,skin)
for s in(-1,1):strip(*CANAL,s*3.7,.4,.35,1.1,'c9c5bb')
strip(*COVER,0,8,.12,.5,'d6d2c8',6)
strip(*CANAL,0,7,-.04,.1,'4c5a50',0)
for f in(.18,.52,.93):
 x=CANAL[0][0]+f*(CANAL[1][0]-CANAL[0][0]);y=CANAL[0][1]+f*(CANAL[1][1]-CANAL[0][1]);add(x,y,.2,6,9,.3,math.radians(-13.2),'d2cdc2',6)
# ---- bus stand: buses in the yard north-east of the saw-tooth hall ----
bt=math.radians(-37)
for k in range(9):
 x,y=-372+k*4.6,366-k*3.4;add(x,y,1.75,2.6,11,3.1,bt,['c0392b','2e6da4','e0a33a','e8e8e6','3e8e5e'][k%5],0);add(x,y,3.4,2.5,10.6,.15,bt,'f1f1f1',0);add(x,y,2.3,2.66,10,.8,bt,'39444b',0)
# ---- water and laser show amphitheatre ----
for j in range(7):
 r=11.5+j*2.1
 for k in range(26):
  a=math.radians(190+k*160/25);add(AMPH[0]+r*math.cos(a),AMPH[1]+r*math.sin(a),(.45+.42*j)/2,2.1,r*math.radians(160/25)*1.06,.45+.42*j,a,'cfc6b6' if j%2 else 'dcd4c6',3)
for k in range(27):
 a=math.radians(188+k*164/26);x,y=AMPH[0]+27.6*math.cos(a),AMPH[1]+27.6*math.sin(a);add(x,y,3.2,.45,.45,6.4,a,'ebe5d8',0);add(x+2.6*math.cos(a),y+2.6*math.sin(a),6.5,6.2,3.3,.3,a,'e2dbcd',3)
add(*AMPH,.12,20,12,.25,0,'c9c0b0',6);add(AMPH[0],AMPH[1]+13,.25,26,9,.5,0,'b9b2a4',6);add(AMPH[0],AMPH[1]+13,.52,24.6,7.6,.06,0,'4f7f8c',0)
for k in range(9):add(AMPH[0]-10+k*2.5,AMPH[1]+13,.8,.12,.12,.6,0,'8b9296',0)
# ---- tent hall beside the pond (DM Vatika) ----
for u,w,c in((-26,20,'e6e4de'),(0,24,'d98f7d'),(27,26,'e3cfc3')):
 t=math.radians(46);x,y=172+u*math.cos(t),-441+u*math.sin(t);add(x,y,2.6,w,24,5.2,t,'e9e2d6',3)
 for k in range(6):add(x+(k-2.5)*w/6*math.cos(t),y+(k-2.5)*w/6*math.sin(t),5.5+.35*(2.5-abs(k-2.5)),w/6+.1,25,.3,t,c if k%2 else 'eeeae2',3)
rows+=out
text=json.dumps(rows,separators=(',',':'));(here/'town.json').write_text(text);(web/'town.json').write_text(text)
# ---- trees: skip anything standing on a building, road or modelled place ----
blocks=[Polygon(p[2]).buffer(.5) for p in D['buildings']]
from shapely.strtree import STRtree
tree=STRtree(blocks);T=[];rp=prep(roads)
hold=prep(unary_union([yash,rect(-200,95.5,79,52,-8.9),rect(*N['c'],126,72,N['deg']),loc([(-22,-57),(-22,57),(236,57),(236,-57)]),Point(AMPH).buffer(31),toran,LineString([(C4*x+S4*y,-S4*x+C4*y) for x,y in app]).buffer(11),Polygon([(-330,300),(-332,425),(96,395),(100,175),(-190,236),(-300,258)]),canal(CANAL,8)]))
for x,y,r,g in L['trees']:
 P=Point(x,y)
 if rp.contains(P) or hold.contains(P) or any(blocks[i].contains(P) for i in tree.query(P)):continue
 T.append([x,y,r,g])
(web/'trees.json').write_text(json.dumps(T,separators=(',',':')))
print(count,'buildings',len(out),'new boxes',len(rows),'rows',len(T),'trees')
