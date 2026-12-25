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
# R29: the satellite shows the temple 11.5 m further north and 3 m further west than the model had it. The temple stays the
# origin of the scene, so the finished town moves the other way by SHIFT. Everything in this file is in the satellite frame.
SHIFT=(3,-11.5)
tl=lambda x,y:(C4*x+S4*y-SHIFT[0],-S4*x+C4*y-SHIFT[1])            # temple-local to satellite frame
loc=lambda pts:Polygon([tl(x,y) for x,y in pts])
rect=lambda cx,cy,w,d,deg:translate(rotate(box(-w/2,-d/2,w/2,d/2),deg,origin=(0,0)),cx,cy)
MARKET=Polygon([(-212,214),(-212,150),(-190,130),(-26,106),(-20,180),(-60,206),(-146,224)])
WESTPARK=Polygon([(-322,240),(-300,160),(-222,146),(-146,134),(-146,214),(-300,250)])
GREEN=translate(rotate(box(-21,-18,21,18),-9,origin=(0,0)),-303,303)          # empty green plot, owner's review
BIKES=Polygon([(8,380),(116,358),(116,321),(4,327)]).intersection(Polygon(H['parking_lot_r25']))
CARS={'72848e','e5dfd3','837a69','d7d9db','536474','cacac5','ede3ca'}
# ---- take out what is replaced ----
HOUSES={'C7B9A2','D0B5AC','E1D5C0','B3BFBC','D7C8AD','E6CFC4','A99A8A','DDD1BE'}
HOTELS={'e6d8c6','ead6cb','d9cfc0','e3cfc0','d4cbbf','b7ab9b','2f3133'}
KEEPLOW={'c1b9af','c9c4bb','c4bcae','b8b5a9'}
hand=set()
for k in H['roads']:
 if k in('R_pn','R_nd'):continue
 for p,q in zip(H[k],H[k][1:]):hand.add((round((p[0]+q[0])/2,1),round((p[1]+q[1])/2,1)))
ND=[(-122,-160),(-98,-177),(-73,-195),(-44,-215),(-8,-233),(28,-246),(57,-251),(93,-255),(129,-257),(158,-266),(184,-284)]   # main road north of the New Dharamshala, from the satellite view
H['R_back']=[[-37,-51.5],[23,-52.8],[73.8,-56],[126,-60.5]];H['R_sg']=[p for p in H['R_sg'] if p[0]>205];H['R_sw']=[[62,-110],[40,-104],[-37,-94],[-37,-51.5]];H['R_nd']=ND;H['roads'].update(R_nd=13,R_back=6.4,R_sw=4.5,R_sg=9)
WPW=[(-306.8,176.8),(-300.7,175.7),(-295.8,174.8),(-282.3,172.4),(-257.9,157.2),(-226.1,149.9),(-174.8,149.2),(-155,146)]   # plain wall of the west parking
def WALLY(x):
 for p,q in zip(WPW,WPW[1:]):
  if x<=q[0]:return p[1]+(q[1]-p[1])*(max(x,p[0])-p[0])/(q[0]-p[0])
 return WPW[-1][1]
app=json.loads((ctx/'approach28.json').read_text())
APP=LineString([(C4*x+S4*y,-S4*x+C4*y) for x,y in app])
def drop(b):
 x,y,z,w,d,h,t,c=b[:8]
 if not inext(x,y):return False
 if c in HOUSES or c in HOTELS:return True
 if c=='bcb6ac':return True
 if c=='c1b9af' and d<=11 and (round(x,1),round(y,1)) not in hand and w<200:return True
 if MARKET.contains(Point(x,y)) and (h>2 and c not in('e3b9a4','695a47') or c in{'8f8476','b8aa94','6d88a6','5b7fa8','b5651d','c0504d','3f7f8f','6c8c3c','d39a3a','cbbfa9'}):return True
 if x<-340 and 240<y<340 and c in{'e6e1d6','c8c2b5','8e9296','c8ced2','c0392b','2e6da4','e0a33a','dddddd','3e8e5e','f1f1f1'}:return True   # old bus stand guess
 # ---- owner's section review, 25 Dec ----
 if 200<x<250 and y<17 and c in{'d9d4c8','b9b4a8','5e6f86','4a5a70','cfc9bc','c4bdb0'}:return True   # raised bridges and dark roofs
 if c in{'c1b9af','bcb6ac'}:return True                                                        # roads are drawn by web/roads.js
 if c=='b8b5a9' and h<.1 or c=='617c3c' and APP.distance(Point(x,y))<4 and -13<y<4:return True   # carriageways; gap in the median at the gate
 if c in{'f5e6c7','e4ca97','d6c09c','d2c3a4','ac9679','d7c9b5'} and y<15.5 and APP.distance(Point(x,y))<13.5:return True   # the canopies stop short of the gate stairs
 if c=='c1b9af' and w>400 and d==9:return True                                                 # the old narrow parking road
 if c=='e9e6df' and x<-180 and 235<y<270:return True                                           # white canopy
 if c=='d6c6a4' and w==84:return True                                                          # concrete on the open ground
 if c in{'ddd5c6','5f7fa6'} and abs(x-26.5)<2 and abs(y+355.6)<2:return True                   # temporary blue roof
 if c in{'d9d6cf','efece6','cfcbc2'} and (29<x<52 and -392<y<-256 or math.dist((x,y),(-31,-53))<5.5):return True
 if c in{'d9d6cf','efece6','cfcbc2'} and 98<x<118 and 48<y<149 and LineString([(114.6,146),(100.9,51)]).distance(Point(x,y))<1.5:return True   # rebuilt below, up to the temple wall
 if c in CARS and (GREEN.contains(Point(x,y)) or BIKES.contains(Point(x,y))):return True
 if MARKET.buffer(6).contains(Point(x,y)) and (c in{'a89a88','8f8476','b8aa94'} and w==7.7 or h==.12 and d==9.8 or c in{'2e6da4','b5651d','c0504d','3f7f8f','6c8c3c','d39a3a'}):return True
 if c in{'d9d6cf','efece6','cfcbc2'} and (-180<x<-146 and 134<y<200 or -14<x<18 and -264<y<-236):return True
 if (c=='bcad98' or c in CARS) and -315<x<-150 and 130<y<240 and y<WALLY(x)+(6 if c=='bcad98' else 2):return True   # nothing outside the parking wall
 if h==.04 and w==252 and -600<x<470 and -560<y<500:return True
 return False
rows=[b for b in rows if not drop(b)]
for b in rows:
 if b[7] in('ddd5c6','5f7fa6') and math.dist(b[:2],(-112.4,-246.8))<1:b[0]-=5.3;b[1]+=1.5   # permanent blue roof stands outside the campus wall
out=[];add=lambda x,y,z,w,d,h,t,c,skin=None:out.append([round(x,2),round(y,2),round(z,3),round(w,2),round(d,2),round(h,2),round(t,4),c]+([skin] if skin is not None else []))
# ---- roads ----
handlines=[LineString(H[k]).buffer(H['roads'][k]/2+.5) for k in H['roads'] if k!='R_pn']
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
  pass
# one two-way road between the parking shops and the market (it was wrongly a canal), and the road behind the temple
def along(p,q,off,w,z,h,c,skin=None,e=0):
 n=math.dist(p,q);t=math.atan2(q[1]-p[1],q[0]-p[0]);add((p[0]+q[0])/2-off*math.sin(t),(p[1]+q[1])/2+off*math.cos(t),z,n+e,w,h,t,c,skin)
PK=[(-306,253.3),(97,168.2)]
along(*PK,19.2,5.2,-.02,.2,'c9c0b0',7)
_n=math.dist(*PK);_u=((PK[1][0]-PK[0][0])/_n,(PK[1][1]-PK[0][1])/_n)
for k in range(4,int(_n)-4,7):
 q=(PK[0][0]+_u[0]*k,PK[0][1]+_u[1]*k);along(q,(q[0]+_u[0]*3,q[1]+_u[1]*3),7,.16,.075,.02,'eeeadd',0)
BACK=[tl(-26.3,-58),tl(-26.3,55)]
roadpoly+=[LineString(PK).buffer(21,cap_style=2),LineString(BACK).buffer(4)]
roads=unary_union(roadpoly)
# ---- places that are already modelled ----
Yb=H['yashoda_block'];yash=translate(rotate(unary_union([box(a,c,b,d) for a,b,c,d in Yb['parts']]),Yb['deg'],origin=(0,0)),*Yb['c'])
N=H['new_dharmshala_r25']
EP=H['east_of_parking']
solid=[loc([(-24,-60),(-24,60),(236,60),(236,-62)]),loc(app).buffer(0) if False else LineString([(C4*x+S4*y,-S4*x+C4*y) for x,y in app]).buffer(14),yash.buffer(2),rect(-200,95.5,79,52,-8.9),rect(*N['c'],126,72,N['deg']),
 *[rect(x,y,w+2,d+2,g) for x,y,w,d,g in N['cottage']+N['sheds']],rect(286,-73,42,94,0),toran,Polygon(H['plaza']).buffer(1),Polygon(EP['vaid_vidyalaya']['wall']).buffer(2),
 *[LineString(EP[k][:2]).buffer(EP[k][2]/2+1) for k in('walkway','shed_orange','shed_dark')],Polygon(EP['prasad_counter']).buffer(1),LineString(H['pillared_wall']).buffer(2.5)]
if PARK:solid.append(PARK.buffer(1))
solid.append(Polygon([(-330,300),(-332,425),(96,395),(100,175),(-190,236),(-300,258)]))    # parking and its shop strip
solid+=[WESTPARK,MARKET.buffer(3),rect(71,153,42,36,-10),rect(-325,372,12,86,-7)]           # west parking, market, temporary shed, blue shed
AMPH=(243,207);solid.append(Point(AMPH).buffer(36))
keep=unary_union(solid);pk=prep(keep)
walls=unary_union([LineString(H['walls'][k]).buffer(.7) for k in('south_boundary','campus_west')])
# ---- buildings ----
# mixed bright colours (owner)
WALL=['f2eee6','ecd9b8','e9a99a','8fbcd8','a9cfa5','f0cf7a','e8bcae','f4efe4','7fb0c9','efb58a','c9b3d6','dfe8ea','e58f86','bcd8c0'];OLDW=['e6d9c2','d9a58f','9cc0d2','b4cda6','e8c988','d8c6b0','e2b3a2','c5d4d8']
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
 elif old:fl=R0.choice([1,2,2,3])
 elif near and a>110:fl=R0.choice([2,3,3,3,4])
 else:fl=R0.choice([2,2,3,3] if a>60 else [1,2,2])          # mostly 2-3 floors (owner)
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
# houses whose walls touch the boundary along the road south of the temple (owner)
taken=unary_union([Polygon(p[2]).buffer(.4) for p in D['buildings']]);RS=random.Random(5);SB=[(-28,-58.4),(0,-60.8),(50,-65.1),(94,-69.4)]
for p,q in zip(SB,SB[1:]):
 n=math.dist(p,q);t=math.atan2(q[1]-p[1],q[0]-p[0]);u=0
 while u<n-4:
  w=min(RS.uniform(6.5,11),n-u);d=RS.uniform(7,10);x=p[0]+(u+w/2)*math.cos(t)+d/2*math.sin(t);y=p[1]+(u+w/2)*math.sin(t)-d/2*math.cos(t);u+=w
  if rect(x,y,w,d,math.degrees(t)).intersection(taken).area>.35*w*d:continue
  hh=RS.choice([7,7,10.25]);c=RS.choice(WALL);add(x,y,hh/2-.1,w-.15,d,hh,t,c,2);add(x,y,hh,w,d+.2,.22,t,'cdc3b3',3)
  add(x+1.5*math.cos(t),y+1.5*math.sin(t),hh+1.2,2.8,2.8,2.4,t,c,3)
# two ground-level roads with plants, open to the sky, in place of the queue bridges
for (x,y),(u,v) in zip(app,app[1:]):
 p,q=[(C4*a+S4*b,-S4*a+C4*b) for a,b in((x,y),(u,v))]
 if (p[1]+q[1])/2>2:continue
 continue
def wall(pts,h=2.4,c='dcd7cc'):
 for p,q in zip(pts,pts[1:]):along(p,q,0,.35,h/2,h,c,3,.3);along(p,q,0,.5,h+.05,.12,'efece6',0,.4)
def posts(x,y,deg,span,h,c):
 t=math.radians(deg)
 for s_ in(-1,1):add(x+s_*span/2*math.cos(t),y+s_*span/2*math.sin(t),h/2,.7,.7,h,t,c,3);add(x+s_*span/2*math.cos(t),y+s_*span/2*math.sin(t),h+.1,.95,.95,.22,t,'efe6d6',0)
# west parking: paver blocks, grass between them on the north part, plain wall with a small gate left of the striped shed
for b in rows:
 if b[7]=='bcad98' and WESTPARK.contains(Point(b[0],b[1])):b[7]='b9b0a2';b.append(7)
add(-231,222.5,.06,158,21,.16,math.radians(-11.9),'b9b0a2',8)
wall([(-311,240),(-306.8,176.8),(-300.7,175.7)]);wall(WPW[2:]);posts(-298.2,175.2,-10,4.9,3,'d9a58f')
add(-159,184,.05,28,62,.18,math.radians(-10),'b9b0a2',7)      # the parking runs up to the Bhojanshala wall
add(-151,146.5,1.6,8,5.5,3.2,math.radians(-12),'a9cfd8',2);add(-151,146.5,3.3,8.6,6.1,.2,math.radians(-12),'d8d2c4',3)
wall([(112.6,131),(103.4,66)],2.5)
# green plot, two-wheeler parking, long blue shed
add(-303,303,.12,42,36,.1,math.radians(-9),'6b7d3c',4)
bx0,by0,bx1,by1=BIKES.bounds;t=math.radians(-9);RB=random.Random(3)
for a in range(-16,17):
 for k in range(-45,46):
  x=(bx0+bx1)/2+k*1.35*math.cos(t)-a*4.4*math.sin(t);y=(by0+by1)/2+k*1.35*math.sin(t)+a*4.4*math.cos(t)
  if not BIKES.buffer(-2).contains(Point(x,y)) or RB.random()<.25:continue
  add(x,y,.58,.34,1.75,.62,t,RB.choice(['23252b','8d1f22','2b3f63','3a3a3d','6b6e72']),0);add(x,y,.98,.62,.1,.14,t,'1b1b1d',0)
L_=math.radians(82.8);add(-325,372,2.4,82,8.6,4.8,L_,'d9d5cb',5);add(-325,372,4.95,83,9.8,.25,L_,'6f8fb8',3)
# New Dharamshala campus: wall on the right up to the main gate beside the trees, wall between campus and the blue shed outside
wall([(34,-388),(37,-336),(41,-300),(40.5,-262),(26.6,-256.3)])
nt=math.radians(N['deg']);nl=lambda u,v:(N['c'][0]+u*math.cos(nt)-v*math.sin(nt),N['c'][1]+u*math.sin(nt)+v*math.cos(nt))
wall([nl(-63.6,-40),nl(-63.6,40),nl(-20,41.5),nl(60,41.5)])
# ---- bus stand: buses in the yard north-east of the saw-tooth hall ----
bt=math.radians(-37)
for k in range(7):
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
# the approach stands on the same ground as every other road
for b in rows:
 if APP.distance(Point(b[0],b[1]))<13.5 and b[2]-b[5]/2>.15 and b[7] in('e4ca97','d2c3a4','ac9679','d7c9b5','f5e6c7','d6c09c','617c3c','725338','c4bdb0','b9b4a8'):b[2]=round(b[2]-.31,3)
exec((here/'roads29.py').read_text())
for b in rows:b[0]=round(b[0]+SHIFT[0],2);b[1]=round(b[1]+SHIFT[1],2)
text=json.dumps(rows,separators=(',',':'));(here/'town.json').write_text(text);(web/'town.json').write_text(text)
# ---- trees: skip anything standing on a building, road or modelled place ----
blocks=[Polygon(p[2]).buffer(.5) for p in D['buildings']]
from shapely.strtree import STRtree
tree=STRtree(blocks);T=[];rp=prep(roads)
hold=prep(unary_union([*[LineString(EP[k][:2]).buffer(EP[k][2]/2+3,cap_style=2) for k in('walkway','shed_orange','shed_dark')],Polygon(EP['prasad_counter']).buffer(3),Polygon(EP['vaid_vidyalaya']['wall']).buffer(-1),yash,rect(-200,95.5,79,52,-8.9),rect(*N['c'],126,72,N['deg']),loc([(-22,-57),(-22,57),(236,57),(236,-57)]),Point(AMPH).buffer(31),toran,LineString([(C4*x+S4*y,-S4*x+C4*y) for x,y in app]).buffer(11),Polygon([(-330,300),(-332,425),(96,395),(100,175),(-190,236),(-300,258)])]))
for x,y,r,g in L['trees']:
 P=Point(x,y)
 if rp.contains(P) or hold.contains(P) or any(blocks[i].contains(P) for i in tree.query(P)):continue
 T.append([round(x+SHIFT[0],1),round(y+SHIFT[1],1),r,g])
(web/'trees.json').write_text(json.dumps(T,separators=(',',':')))
print(count,'buildings',len(out),'new boxes',len(rows),'rows',len(T),'trees')
