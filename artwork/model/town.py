"""Coarse nearby town context. Output boxes use center XYZ in world metres."""
import json, math
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]; CTX=ROOT/'reference'/'context'
ORIGIN=(74.4016374,24.6611832)
def xy(ll): return ((ll[0]-ORIGIN[0])*101200,(ll[1]-ORIGIN[1])*110780)
boxes=[]
def add(x,y,z,w,d,h,angle,color): boxes.append([round(x,2),round(y,2),round(z,4),round(w,2),round(d,2),round(h,2),round(angle,4),color])
# Approximate road ribbons from OSM centerlines.
roads=json.load(open(CTX/'wider.geojson'))['features']; widths={'motorway':10,'trunk':9,'primary':8,'secondary':7,'tertiary':6,'residential':4.5,'unclassified':4}
# Limit long OSM ways to the 3 km study area without moving the junctions.
def clip(x,y,X,Y):
 t0,t1=0,1
 for q,d in ((x,X-x),(y,Y-y)):
  if abs(d)<1e-9:
   if abs(q)>1500:return
  else:
   t0=max(t0,min((-1500-q)/d,(1500-q)/d));t1=min(t1,max((-1500-q)/d,(1500-q)/d))
 if t0<t1:return (x+t0*(X-x),y+t0*(Y-y)),(x+t1*(X-x),y+t1*(Y-y))
# ---- R24 (21 Dec 2026): core streets, walls and outlines measured on zoom 20-21 satellite views ----
HAND=json.load(open(CTX/'r24_hand.json'))
def in_poly(P,x,y):
 c=False
 for (x1,y1),(x2,y2) in zip(P,P[1:]+P[:1]):
  if (y1>y)!=(y2>y) and x<x1+(y-y1)*(x2-x1)/(y2-y1):c=not c
 return c
TC=HAND['toran_centre'];_ta=math.radians(HAND['toran_road_deg']);TD=(math.cos(_ta),math.sin(_ta));TN=(-TD[1],TD[0])
def tor(u,v):return (TC[0]+u*TD[0]+v*TN[0],TC[1]+u*TD[1]+v*TN[1])
TORAN_CORR=[tor(-14,-16),tor(195,-16),tor(195,10.5),tor(-14,10.5)]   # wall side to the shop fronts
def _lerp(P,x):
 (x1,y1),(x2,y2)=P[0],P[-1];return y1+(x-x1)*(y2-y1)/(x2-x1)
# R25: the market block fills the land between the straight parking road and the Toran road's shop fronts.
def _tor_north(x):  # north edge of the Toran road's north carriageway at map x
 u=(x-TC[0])/TD[0];return tor(u,10.5)[1]
MARKET=[(x,_lerp(HAND['R_pk'],x)-5.5) for x in (-160,-28)]+[(x,_tor_north(x)+1) for x in (-28,-160)]
_u=lambda x:(x-TC[0])/TD[0]
HOTEL_ROW=[tor(_u(-160),-15),tor(_u(-45),-15),tor(_u(-45),-41),tor(_u(-160),-41)]   # R26: hotels behind the pillared wall
NO_TOWN=[TORAN_CORR,MARKET,HOTEL_ROW]+[HAND[k] for k in ('plaza','bharat_plaza','new_dharmshala','nd_cottages','south_field','yashoda')]+HAND['no_houses']+[HAND['bus_stand']['yard']]
def in_core_block(x,y,pad=0):
 return any(in_poly(P,x+dx,y+dy) for P in NO_TOWN for dx,dy in ((0,0),(pad,0),(-pad,0),(0,pad),(0,-pad)))
def _near_approach(x,y):
 return APPROACH_EARLY and min(math.dist((x,y),p) for p in APPROACH_EARLY)<11
_src0=open(Path(__file__).with_name('approach.py')).read();_ns0={'math':math}
exec(_src0[_src0.index('CENTRE=['):_src0.index('def route(k)')],_ns0)
APPROACH_EARLY=[(.997564*u+.069756*v,-.069756*u+.997564*v) for u,v in _ns0['LINE']]
def path(points,width,tone='bcb6ac',height=0):
 for p,q in zip(points,points[1:]):
  pair=clip(*p,*q)
  if not pair:continue
  (x,y),(X,Y)=pair
  if in_core_block((x+X)/2,(y+Y)/2) or _near_approach((x+X)/2,(y+Y)/2):continue
  add((x+X)/2,(y+Y)/2,height-.1+.001*(len(boxes)%19),math.hypot(X-x,Y-y)+width*.38,width,.2,math.atan2(Y-y,X-x),tone)
for f in roads:
 path([xy(p) for p in f['geometry']['coordinates']],widths.get(f['properties']['highway'],4))
mapped=len(boxes)
# Provisional local connections and courtyard envelopes inferred from saved aerial references.
lanes=[  # R24: the provisional lanes through the core were removed; the core streets below are measured
]   # R25: both provisional lanes duplicated mapped roads
for line in lanes:path(line,6,'c1b9af',.021)
for k,w in HAND['roads'].items():
 pts=HAND[k]
 for p,q in zip(pts,pts[1:]):
  (x,y),(X,Y)=p,q;add((x+X)/2,(y+Y)/2,.025-.1,math.hypot(X-x,Y-y)+w*.6,w,.2,math.atan2(Y-y,X-x),'c1b9af')
# Toran Dwar road: two carriageways either side of the planted median, plaza paving south of Yashoda Vihar.
add(*tor(88,-1.7),-.077,206,23.4,.2,_ta,'c1b9af')
_e=tor(177.4,0);add((_e[0]-25)/2,(_e[1]+103)/2,-.078,math.dist(_e,(-25,103))+8,21,.2,math.atan2(103-_e[1],-25-_e[0]),'c1b9af')
_P=HAND['plaza'];_cx=sum(p[0] for p in _P)/len(_P);_cy=sum(p[1] for p in _P)/len(_P)
for i in range(-60,64,8):
 for j in range(-30,32,8):
  if in_poly(_P,_cx+i,_cy+j):add(_cx+i,_cy+j,-.076,8.05,8.05,.2,0,'c9c4bb')
roads=list(boxes)
def court(x,y,w,d,a):
 for sign in [-1,1]:
  for u,v,W,H in [(0,sign*(d/2-5),w,10),(sign*(w/2-5),0,10,d-10)]:
   X=x+u*math.cos(a)-v*math.sin(a);Y=y+u*math.sin(a)+v*math.cos(a)
   add(X,Y,3.35,W,H,7,a,'D8BA95');add(X,Y,7,W+.4,H+.4,.36,a,'EDD7BB')
# Uploads: Complete view, Parking, Sri sanwaria seth mandir cottage new.
import random
rng=random.Random(92)
def at(cx,cy,a,i,j,z,w,d,h,col):
 add(cx+i*math.cos(a)-j*math.sin(a),cy+i*math.sin(a)+j*math.cos(a),z,w,d,h,a,col)
# R25: New Dharmashala (Sri Sanwaliya Seth cottage hotel) measured on zoom-20 satellite views: the main block is a
# ring of wings round two courtyards and a central block; the cottage wings to the south sit round planted gardens.
ND=HAND['new_dharmshala_r25'];_na=math.radians(ND['deg'])
def nd(i,j,z,w,d,h,col):at(*ND['c'],_na,i,j,z,w,d,h,col)
W_,D_=ND['w'],ND['d']
nd(0,0,.01,W_+6,D_+6,.14,'bba993')
for i,j,w,d in [(0,D_/2-7,W_,14),(0,-D_/2+7,W_,14),(-W_/2+7,0,14,D_-28),(W_/2-7,0,14,D_-28)]:
 nd(i,j,6,w,d,12,'ddd3c2');nd(i,j,12.18,w+.5,d+.5,.36,'eee5d6')
nd(0,0,7,46,22,14,'d6cab5');nd(0,0,14.2,46.5,22.5,.4,'eee5d6')
for s_ in (-1,1):
 nd(s_*35,0,.08,22,D_-30,.16,'9c9a8a')                               # the two inner courtyards
 nd(s_*(W_/2-7),0,12.5,3,D_-30,.4,'c9a86a')                           # open galleries on the side wings
for x,y,w,d,deg in ND['cottage']:
 t=math.radians(deg);add(x,y,4,w,d,8,t,'e4d8c4');add(x,y,8.15,w+.4,d+.4,.3,t,'c9b89e')
for x,y,w,d,deg in ND['gardens']:
 t=math.radians(deg);add(x,y,.02,w,d,.12,t,'5f8f3f')
 for k in range(5):
  gx,gy=x+(k-2)*w/5*math.cos(t),y+(k-2)*w/5*math.sin(t)
  add(gx,gy,1.5,.35,.35,3,0,'695a47');add(gx,gy,3.9,2.8,2.8,2.4,0,rng.choice(['4f7a3a','5d8a42','467036']))
for x,y,w,d,deg in ND['sheds']:add(x,y,2.8,w,d,5.6,math.radians(deg),'ddd5c6');add(x,y,5.75,w+.6,d+.6,.3,math.radians(deg),'5f7fa6')
# R25: Yashoda Vihar dharmashala, its real outline (the old yard shells in temple.glb are hidden by app.js).
YB=HAND['yashoda_block'];_ya=math.radians(YB['deg'])
def _in_court(u,v):return any(u1<=u<=u2 and v1<=v<=v2 for u1,u2,v1,v2 in YB['courts'])
for u1,u2,v1,v2 in YB['parts']:
 v=v1+2
 while v<v2:
  run=None
  for k in range(int((u2-u1)/2)+1):
   u=u1+1+k*2;inside_=u<u2 and not _in_court(u,v)
   if inside_ and run is None:run=u-1
   if (not inside_ or u+2>=u2) and run is not None:
    e=u+1 if inside_ else u-1;at(*YB['c'],_ya,(run+e)/2,v,YB['h']/2,e-run,4.02,YB['h'],'e8cfc2');at(*YB['c'],_ya,(run+e)/2,v,YB['h']+.15,e-run,4.02,.3,'eee3cf');run=None
  v+=4
for u1,u2,v1,v2 in YB['courts']:at(*YB['c'],_ya,(u1+u2)/2,(v1+v2)/2,.06,u2-u1,v2-v1,.12,'b9ae9c')
def _strip(p,q,w,z,h,col):add((p[0]+q[0])/2,(p[1]+q[1])/2,z,math.dist(p,q),w,h,math.atan2(q[1]-p[1],q[0]-p[0]),col)
_poly_cg=HAND['cleared_ground'];add(303,42,-.06,84,90,.16,0,'d6c6a4')
# R25: bus stand north-west of Bhakt Meera Bai Circle: paved yard, office and parked buses.
BS=HAND['bus_stand']
def _poly_box(P,z,h,col):
 cx=sum(p[0] for p in P)/4;cy=sum(p[1] for p in P)/4;t=math.atan2(P[1][1]-P[0][1],P[1][0]-P[0][0])
 w=(math.dist(P[0],P[1])+math.dist(P[2],P[3]))/2;d=(math.dist(P[1],P[2])+math.dist(P[3],P[0]))/2;add(cx,cy,z,w,d,h,t,col);return cx,cy,t,w,d
_cx,_cy,_t,_w,_d=_poly_box(BS['yard'],-.07,.2,'c9b693')
_poly_box(BS['building'],4,8,'e6e1d6');_poly_box(BS['building'],8.2,.4,'c8c2b5')
for k in range(6):   # R26: shelter roof on posts, buses in bays beside the office
 sx,sy=-372+k*5.2,281-k*2.6
 for q in (-1,1):add(sx+q*6.5*math.sin(_t),sy-q*6.5*math.cos(_t),2.2,.3,.3,4.4,_t,'8e9296')
add(-359,274.5,4.5,30,15,.25,_t,'c8ced2')
for k in range(7):
 for r in (-1,):
  bx,by=-388+k*4.6*math.cos(_t)+r*14*math.sin(_t),285+k*4.6*math.sin(_t)-r*14*math.cos(_t)
  if rng.random()<.8:add(bx,by,1.7,2.6,11,3.1,_t,rng.choice(['c0392b','2e6da4','e0a33a','dddddd','3e8e5e']));add(bx,by,3.3,2.5,10.6,.15,_t,'f1f1f1')
for p,q,w in HAND['shop_strip_west']:_strip(p,q,w,2.2,4.4,'e9e6df') if '_strip' in globals() else None
# R25: east of the parking: Prasad counter, its sheds and walkway, and the Vaid Vidyalaya rest house.
EP=HAND['east_of_parking']
def _strip_unused(p,q,w,z,h,col):add((p[0]+q[0])/2,(p[1]+q[1])/2,z,math.dist(p,q),w,h,math.atan2(q[1]-p[1],q[0]-p[0]),col)
_strip(*EP['walkway'][:2],EP['walkway'][2],.03,.16,'d9d2c4')
_strip(*EP['shed_orange'][:2],EP['shed_orange'][2],2.3,4.6,'ddd5c6');_strip(*EP['shed_orange'][:2],EP['shed_orange'][2]+.8,4.75,.25,'c4875a')
_strip(*EP['shed_dark'][:2],EP['shed_dark'][2],2.3,4.6,'ddd5c6');_strip(*EP['shed_dark'][:2],EP['shed_dark'][2]+.8,4.75,.25,'4f6077')
_poly_box(EP['prasad_counter'],2.8,5.6,'e2d9c8');_poly_box(EP['prasad_counter'],5.75,.35,'4f6077')
VV=EP['vaid_vidyalaya'];_poly_box(VV['wall'],.03,.1,'c9c1ad')
for (x1,y1),(x2,y2) in zip(VV['wall'],VV['wall'][1:]+VV['wall'][:1]):_strip((x1,y1),(x2,y2),.3,1.1,2.2,'d8cfc0')
for x,y,w,d in VV['wings']:add(x,y,4,w,d,8,math.radians(-1),'d9cdb8');add(x,y,8.2,w+.4,d+.4,.4,math.radians(-1),'6f8fc0')
for gx,gy in [(150,225),(160,228),(170,225),(178,230),(150,215),(175,216)]:add(gx,gy,1.5,.35,.35,3,0,'695a47');add(gx,gy,4,3.4,3.4,2.8,0,'4f7a3a')
# R24: Bharat Plaza / Shri Sanwaliya Seth Mandaphiya, the courtyard block south of the Toran road.
court(-200,95.5,73,46,math.radians(-8.9))
# R26: hotel frontage south of the Toran road, a continuous street wall behind the pillared wall.
_uu=_u(-158)
while _uu<_u(-47):
 w=rng.choice([9,11,12,14]);hh=rng.choice([10,13,13,16,16,19]);x,y=tor(_uu+w/2,-25)
 add(x,y,hh/2,w-.3,18,hh,_ta,rng.choice(['e6d8c6','ead6cb','d9cfc0','e3cfc0','d4cbbf']));add(x,y,hh+.15,w,18.3,.3,_ta,'b7ab9b')
 if rng.random()<.6:add(x+2,y-3,hh+1,2.4,2.4,1.6,_ta,'2f3133')
 _uu+=w
# R26: concrete apron in front of the Toran Dwar.
add(*tor(-18,0),-.074,30,27,.2,_ta,'cfc8ba')
# The paired yard shells in temple.glb correspond to Yashoda Vihar and Bhojanshala.

# R26: the big shed east of the corridor has a white and grey striped barrel-vault roof.
for k,(dx,dz,w) in enumerate([(0,6.9,9),(7,6.4,6),(-7,6.4,6),(11.6,5.3,5),(-11.6,5.3,5),(14.2,3.8,3),(-14.2,3.8,3)]):
 for j in range(21):
  y=-114+j*4;add(286+dx,y+2,dz,w+.2,4.02,.4,0,'f2f2ee' if j%2 else '9aa2a6')
for y in range(-114,-36,7):
 for x in (272,300):add(x,y,1.9,.58,.58,3.8,0,'898d8b')
for y in range(-108,4,9):add(256,y,1.6,.35,.35,3.2,0,'695a47');add(256,y,4.2,3.6,3.6,3,0,rng.choice(['4f7a3a','5d8a42','467036']))
def near(x,y,r):
 for X,Y,z,w,d,h,t,col in roads:
  u,v=x-X,y-Y
  if abs(u*math.cos(t)+v*math.sin(t))<w/2+r and abs(v*math.cos(t)-u*math.sin(t))<d/2+r:return True
 return False
concrete=lambda pts,width=10:path(pts,width,'c9c4bb',.128)
# ---- Revision 22: the owner's annotated map of 21 Dec 2026, traced by reference/context/trace_r22.py ----
# Parking lot, parking west, the two shopping rows, Yashoda Vihar gate, campus walls and gates, New Dharmashala gate,
# Toran Dwar colonnade, streets and houses all come from r22_trace.json (map frame = this file's frame).
T22=json.load(open(CTX/'r22_trace.json'));REG=T22['regions']
# R25: the parking stops at the north road and its east edge follows the satellite view.
REG['parking_lot']=HAND['parking_lot_r25']
# R23 (21 Dec 2026): measured on close satellite views registered to the model frame (see model-history.md).
AXIS=math.radians(81)                       # parking blocks, tree rows, Meera Rangmanch and market rows
TREE_ROWS=[-200,-105,48]                    # map X of each parking tree row at map Y=250 (rows lean east going north)
COLON=((-227.5,125.0),(-52,97.3))           # pillared wall on the south edge of the Toran road (R24)
TORAN=(-227,138.3)                          # Toran Dwar centre on the road's median (R24)
_src=open(Path(__file__).with_name('approach.py')).read();_ns={'math':math}
exec(_src[_src.index('CENTRE=['):_src.index('def route(k)')],_ns)
APPROACH=[(.997564*u+.069756*v,-.069756*u+.997564*v) for u,v in _ns['LINE']]   # map frame
def seg_dist(x,y,P):
 best=1e9
 for (ax,ay),(bx,by) in zip(P,P[1:]):
  dx,dy=bx-ax,by-ay;t=max(0,min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy)));best=min(best,math.hypot(x-ax-t*dx,y-ay-t*dy))
 return best
def _px(p):return (400+p[0]/1.5,40+p[1]/1.5)
_F=T22['fit'];_c,_s=math.cos(math.radians(_F['theta_deg'])),math.sin(math.radians(_F['theta_deg']))
def _m(px,py):a=(px-_F['tx'])*_F['S'];b=(py-_F['ty'])*_F['S'];return (_c*a+_s*b,_s*a-_c*b)
CAMPUS=[_m(*_px(p)) for p in [(575,300),(655,230),(870,280),(1035,420),(1020,600),(935,640),(700,683),(560,650),(545,590),(545,455)]]
def inside(P,x,y):
 c=False
 for (x1,y1),(x2,y2) in zip(P,P[1:]+P[:1]):
  if (y1>y)!=(y2>y) and x<x1+(y-y1)*(x2-x1)/(y2-y1):c=not c
 return c
def in_any(x,y,keys,pad=0):
 return any(inside(REG[k],x+dx,y+dy) for k in keys for dx,dy in ((0,0),(pad,0),(-pad,0),(0,pad),(0,-pad)))
def long_axis(P):
 e=max(zip(P,P[1:]+P[:1]),key=lambda e:math.dist(*e));return math.atan2(e[1][1]-e[0][1],e[1][0]-e[0][0])
def fill(P,a,step,fn):
 """Call fn(x,y) on a grid aligned with angle a for every node inside polygon P."""
 ca,sa=math.cos(a),math.sin(a);cx=sum(p[0] for p in P)/len(P);cy=sum(p[1] for p in P)/len(P)
 R=max(math.dist((cx,cy),p) for p in P)
 i=-R
 while i<=R:
  j=-R
  while j<=R:
   x,y=cx+i*ca-j*sa,cy+i*sa+j*ca
   if inside(P,x,y):fn(x,y,i,j)
   j+=step[1]
  i+=step[0]
def edge_facing(P,nx,ny):
 """Longest polygon edge whose outward normal points most toward (nx,ny)."""
 area=sum(x1*y2-x2*y1 for (x1,y1),(x2,y2) in zip(P,P[1:]+P[:1]))
 best=None
 for (x1,y1),(x2,y2) in zip(P,P[1:]+P[:1]):
  L=math.dist((x1,y1),(x2,y2))
  ox,oy=((y2-y1)/L,-(x2-x1)/L) if area>0 else (-(y2-y1)/L,(x2-x1)/L)
  s=(ox*nx+oy*ny)*min(L,60)
  if best is None or s>best[0]:best=(s,(x1,y1),(x2,y2),ox,oy)
 return best[1:]
rngR=random.Random(22)
# Streets traced from the map that the OSM ribbons do not already cover.
traced=[]
for seg in T22['roads']:
 (x1,y1),(x2,y2)=seg['a'],seg['b'];L=math.dist((x1,y1),(x2,y2));mx,my=(x1+x2)/2,(y1+y2)/2
 if L<5 or (-49<mx<248 and -108<my<108) or in_any(mx,my,['yashoda','new_dharmshala_compound','parking_lot','parking_west']) or near(mx,my,3.5):continue
 if seg_dist(mx,my,APPROACH)<13+L/2 or seg_dist(mx,my,list(COLON))<4+min(seg['w'],7)/2 or in_core_block(mx,my,2):continue
 if any(abs((mx-a)*math.sin(t)-(my-b)*math.cos(t))<3.2 and abs((mx-a)*math.cos(t)+(my-b)*math.sin(t))<l/2+1 for a,b,l,t in traced):continue
 t=math.atan2(y2-y1,x2-x1);traced.append((mx,my,L,t))
 tone='c9c4bb' if in_any(mx,my,['parking_lot','parking_west']) else 'c1b9af'
 add(mx,my,.021-.1+.001*(len(boxes)%19),L+min(seg['w'],7)*.38,min(seg['w'],7),.2,t,tone)
 roads.append(boxes[-1])
# Parking lot and the west parking: paved base, marked bays, a few cars, white roof sheds.
def pave(P,a,tone='bcad98'):
 ca,sa=math.cos(a),math.sin(a)
 def strip(x,y,i,j):add(x,y,.02,12.4,12.4,.18,a,tone)
 fill(P,a,(12,12),strip)
def tree_row_dist(x,y):
 return min(abs((x-(xb+(y-250)/math.tan(AXIS)))*math.sin(AXIS)) for xb in TREE_ROWS)
SHED=[sh for sh in T22['sheds'] if in_any(sh['c'][0],sh['c'][1],['parking_lot'])]
def in_shed(x,y,pad=2):
 for sh in SHED:
  (cx,cy),t=sh['c'],AXIS;u=(x-cx)*math.cos(t)+(y-cy)*math.sin(t);v=-(x-cx)*math.sin(t)+(y-cy)*math.cos(t)
  if abs(u)<max(sh['w'],sh['d'])/2+pad and abs(v)<min(sh['w'],sh['d'])/2+pad:return True
 return False
for key in ['parking_lot','parking_west']:
 P=REG[key];a=AXIS;pave(P,a)
 def bay(x,y,i,j):
  if tree_row_dist(x,y)<4 or in_shed(x,y) or near(x,y,1.5):return
  if round(i/5.5)%3==2:return              # aisle after each double row of 5.5 m deep bays
  add(x,y,.15,5.4,.1,.035,a,'ede3ca')    # bay line, running along the block axis
  if rngR.random()<.18:
   cx,cy=x-1.3*math.sin(a),y+1.3*math.cos(a)
   add(cx,cy,.74,4.3,1.97,1.2,a,rngR.choice(['e5dfd3','837a69','d7d9db','72848e']))
   add(cx,cy,1.55,2.32,1.68,.52,a,'536474');add(cx,cy,1.84,1.98,1.62,.08,a,'cacac5')
 fill(P,a,(5.5,2.6),bay)
for sh in T22['sheds']:
 if not in_any(sh['c'][0],sh['c'][1],['parking_lot','parking_west']):continue
 (x,y),w,d,t=sh['c'],sh['w'],sh['d'],(AXIS if in_any(sh['c'][0],sh['c'][1],['parking_lot']) else sh['t']);n=max(2,int(w/4))
 for k in range(n):
  u=(k-(n-1)/2)*w/n
  add(x+u*math.cos(t),y+u*math.sin(t),7.55 if d>12 else 3.4,w/n+.02,d,.32,t,['abb4b9','d9d8d3'][k%2])
 for k in range(0,int(w),9):
  for s in (-1,1):
   u,v=k-w/2+2,s*(d/2-1);add(x+u*math.cos(t)-v*math.sin(t),y+u*math.sin(t)+v*math.cos(t),(7.4 if d>12 else 3.3)/2,.48,.48,7.4 if d>12 else 3.3,t,'74797b')
# Prasad counter: a long hall inside the lot's east edge, counters facing the parking.
(e1,e2,ox,oy)=edge_facing(REG['parking_lot'],1,0);t=math.atan2(e2[1]-e1[1],e2[0]-e1[0]);L=math.dist(e1,e2)*.62
mx,my=(e1[0]+e2[0])/2-ox*7,(e1[1]+e2[1])/2-oy*7
add(mx,my,2.45,L,11,5,t,'b99a7b');add(mx,my,5.08,L+1,12,.3,t,'454c57')
for k in range(int(L/4)):
 u=k*4-L/2+2;add(mx+u*math.cos(t)-ox*5.6,my+u*math.sin(t)-oy*5.6,1.6,2.8,.12,2.2,t,'6c7b84')
# Shopping rows: shutters, awnings and sign bands on the face toward the parking (north).
def shops(P,depth,face=(0,1)):
 (x1,y1),(x2,y2),ox,oy=edge_facing(P,*face);t=math.atan2(y2-y1,x2-x1);L=math.dist((x1,y1),(x2,y2))
 n=int(L//4.6)
 for k in range(n):
  u=(k+.5)*L/n;bx,by=x1+u*math.cos(t)-ox*(depth/2+.6),y1+u*math.sin(t)-oy*(depth/2+.6)
  h=rngR.choice([4.2,4.2,7.6]);add(bx,by,h/2,L/n-.08,depth,h,t,rngR.choice(['dcc8aa','d6bfa3','e2d1b6','cdb796']))
  add(bx,by,h+.12,L/n+.1,depth+.3,.24,t,'a89a88')
  fx,fy=bx+ox*(depth/2+.05),by+oy*(depth/2+.05)
  add(fx,fy,1.45,L/n-1.1,.1,2.6,t,rngR.choice(['7d8a91','5f6f78','9b7b5c','8a9aa3']))
  add(fx+ox*.05,fy+oy*.05,3.2,L/n-.9,.08,.62,t,'f3ead6')
  add(fx+ox*.75,fy+oy*.75,2.78,L/n-.2,1.5,.08,t,rngR.choice(['c0504d','3f7f8f','d39a3a','6c8c3c','b5651d']))
shops(REG['shops_north'],9)
P=REG['shops_south'];a=long_axis(P)
def stall_row(x,y,i,j):
 if near(x,y,2) or not in_any(x,y,['shops_south'],4) or any(in_poly(TORAN_CORR,x+13*math.cos(AXIS)*s_,y+13*math.sin(AXIS)*s_) for s_ in (-1,0,1)):return
 h=rngR.choice([3.6,4.2,4.2,6.8]);add(x,y,h/2,26,6.2,h,AXIS,rngR.choice(['cfc0a6','d8c9ae','c9b99c']))
 add(x,y,h+.12,26.4,7.4,.22,AXIS,rngR.choice(['6f8fb0','8f9aa3','5d7a96','a89a88']))
# R25: the market block (between the parking road and the Toran road), lanes as on the satellite view.
def market_cell(x,y,i,j):
 if not in_poly(MARKET,x,y) or near(x,y,3):return
 if any(abs(x-L)<3.6 for L in HAND['market_lanes_x']):return   # R26: the four north-south shop lanes
 for L in HAND['market_lanes_x']:
  if 3.6<=abs(x-L)<8.5:add(x-math.copysign(3.9,x-L),y,2.9,1.5,9.8,.12,_ta+math.pi/2,rngR.choice(['c0504d','3f7f8f','d39a3a','6c8c3c','b5651d','2e6da4']))
 h=rngR.choice([4.2,5.8,7.6,7.6,10.4]);add(x,y,h/2,7.4,10.6,h,_ta+math.pi/2,rngR.choice(['cdbfa9','d6c7ae','c4b59c','dccdb4','bfb19a']))
 add(x,y,h+.1,7.7,10.9,.2,_ta+math.pi/2,rngR.choice(['a89a88','8f8476','5b7fa8','b8aa94','6d88a6']))
 # shop shutters on the Toran road front
 if abs(y-(_tor_north(x)+1+5.6))<5.6:add(x-.0,y-5.35,1.5,6.4,.12,2.6,_ta,rngR.choice(['7d8a91','5f6f78','9b7b5c']))
_mc=[sum(p[0] for p in MARKET)/4,sum(p[1] for p in MARKET)/4]
fill(MARKET,_ta+math.pi/2,(4,4),lambda x,y,i,j:add(x,y,-.075,4.05,4.05,.2,_ta,'c4bcae') if in_poly(MARKET,x,y) else None)
fill(MARKET,_ta+math.pi/2,(11,7.8),market_cell)
# R26: boundary walls 2.6 m high in grey-white concrete with a coping and pilasters every 4.5 m.
def wall_box(mx,my,L,t):
 add(mx,my,1.3,L+.46,.46,2.6,t,'d9d6cf');add(mx,my,2.66,L+.6,.62,.14,t,'efece6')
 for k in range(int(L/4.5)+1):
  u=-L/2+k*4.5;add(mx+u*math.cos(t),my+u*math.sin(t),1.35,.62,.66,2.7,t,'cfcbc2')
# Concrete boundary walls along the owner's black lines; openings at the red gates.
gates=[g for k in T22['gates'] for g in T22['gates'][k]]
wall=[]
for seg in T22['walls']:
 (x1,y1),(x2,y2)=seg['a'],seg['b'];L=math.dist((x1,y1),(x2,y2));mx,my=(x1+x2)/2,(y1+y2)/2;t=math.atan2(y2-y1,x2-x1)
 if L<3 or near(mx,my,.2) or any(math.dist((mx,my),g)<7 for g in gates) or in_poly(HAND['wall_zone'],mx,my) or any(in_poly(P,mx,my) for P in HAND['wall_drop']):continue
 if any(near(x1+(x2-x1)*f,y1+(y2-y1)*f,.3) or in_core_block(x1+(x2-x1)*f,y1+(y2-y1)*f) for f in (.1,.3,.5,.7,.9)):continue   # no wall across a street or a building
 if (mx>245 and -110<my<130) or seg_dist(mx,my,HAND['walls']['east_boundary'])<9 or seg_dist(mx,my,HAND['walls']['south_boundary'])<9:continue   # R25: measured boundary replaces it
 if any(abs((mx-a)*math.sin(u)-(my-b)*math.cos(u))<1.2 and abs((mx-a)*math.cos(u)+(my-b)*math.sin(u))<l/2 for a,b,l,u in wall):continue
 wall.append((mx,my,L,t));wall_box(mx,my,L,t)
# R24: walls around the temple measured on the satellite views; each one runs on to meet the temple compound.
def _off_road(p,R=HAND['R_sg'],keep=5.5):
 x,y=p;best=None
 for (ax,ay),(bx,by) in zip(R,R[1:]):
  dx,dy=bx-ax,by-ay;t=max(0,min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy)));cx,cy=ax+t*dx,ay+t*dy;d=math.hypot(x-cx,y-cy)
  if best is None or d<best[0]:best=(d,cx,cy,dx,dy)
 d,cx,cy,dx,dy=best
 if d>=keep and y>cy:return p
 L=math.hypot(dx,dy);nx,ny=-dy/L,dx/L
 if ny<0:nx,ny=-nx,-ny
 return [cx+nx*keep,cy+ny*keep]
for _k,pts in HAND['walls'].items():
 if _k in ('south_boundary','east_boundary'):pts=[_off_road(p) if p[0]>95 else p for p in pts]
 for (x1,y1),(x2,y2) in zip(pts,pts[1:]):
  mx,my,L,t=(x1+x2)/2,(y1+y2)/2,math.dist((x1,y1),(x2,y2)),math.atan2(y2-y1,x2-x1)
  wall.append((mx,my,L,t));wall_box(mx,my,L,t)
T22['gates']['campus_new']=[HAND['gate_south']]   # R25: on the road's north edge, centred on the covered corridor
# R26: wall along the north edge of the parking, open at the owner's gates.
_pw=HAND['parking_north_wall']
for (x1,y1),(x2,y2) in zip(_pw['line'],_pw['line'][1:]):
 L=math.dist((x1,y1),(x2,y2));n=max(1,int(L/6))
 for k in range(n):
  ax,ay=x1+(x2-x1)*k/n,y1+(y2-y1)*k/n;bx,by=x1+(x2-x1)*(k+1)/n,y1+(y2-y1)*(k+1)/n;mx_=(ax+bx)/2
  if any(abs(mx_-g)<5 for g in _pw['gates_x']):continue
  wall_box((ax+bx)/2,(ay+by)/2,L/n,math.atan2(by-ay,bx-ax))
 for g in _pw['gates_x']:
  if min(x1,x2)<=g<=max(x1,x2):
   gy=y1+(g-x1)*(y2-y1)/(x2-x1)
   for q in (-1,1):add(g+q*5,gy,1.8,1.1,1.1,3.6,0,'cdbfa8');add(g+q*5,gy,3.7,1.4,1.4,.3,0,'efe7d8')
T22['gates']['parking']=[g for g in T22['gates']['parking'] if g[1]<380]
def wall_angle(g):
 return min(wall,key=lambda s:math.dist(g,s[:2]))[3] if wall else 0
def gate(g,span,post,height,tone,leaves=False,lintel=True):   # R26: gates stand open, no loose leaves
 t=wall_angle(g);x,y=g
 for s in (-1,1):
  px,py=x+s*(span/2+post/2)*math.cos(t),y+s*(span/2+post/2)*math.sin(t)
  add(px,py,height/2,post,post,height,t,tone);add(px,py,height+.15,post+.35,post+.35,.3,t,'efcdb9')
  if leaves:  # both leaves swung fully open against the inside of the posts
   add(px-s*(post/2+.08)*math.cos(t)-1.4*math.sin(t),py-s*(post/2+.08)*math.sin(t)+1.4*math.cos(t),1.4,.08,span/2-.2,2.6,t,'8a6a3a')
 if lintel:
  add(x,y,height-.35,span+post*2,post*.8,.7,t,tone);add(x,y,height+.55,span*.45,post*.5,1.1,t,'efcdb9')
for g in T22['gates']['parking']:gate(g,7,.9,3.4,'cdbfa8',leaves=False,lintel=False)
for g in T22['gates']['campus_new']:gate(g,11,1.3,5.6,'e3b9a4')
for g in HAND['dharmshala_gate']['c']:wall.append((*g,0,math.radians(HAND['dharmshala_gate']['deg'])));gate(g,6,1.1,4.6,'e3b9a4');wall.pop()
# Yashoda Vihar entrance: on its east front, facing the campus gate across the lane.
_yg=HAND['yashoda_gate'];wall.append((*_yg['c'],0,math.radians(_yg['deg'])));gate(_yg['c'],5,1,4.2,'e9c3b8');wall.pop()
# Carved pillared wall on the south edge of the Toran road (the Toran itself is web/toran.js).
PW=HAND['pillared_wall']
for (cx1,cy1),(cx2,cy2) in zip(PW,PW[1:]):
 t=math.atan2(cy2-cy1,cx2-cx1);L=math.dist((cx1,cy1),(cx2,cy2))
 for k in range(0,int(L/3.6)+1):
  u=k*3.6;x,y=cx1+u*math.cos(t),cy1+u*math.sin(t)
  add(x,y,1.45,.7,.7,2.9,t,'e3b9a4');add(x,y,2.98,.95,.95,.22,t,'d4a58f');add(x,y,3.3,.78,.78,.45,t,'efcdb9');add(x,y,3.72,.34,.34,.4,t,'e8b15a')
  if u+3.6<=L:
   m=u+1.8;x,y=cx1+m*math.cos(t),cy1+m*math.sin(t)
   add(x,y,.8,2.9,.45,1.6,t,'e9c7b4');add(x,y,1.66,3.0,.55,.14,t,'efcdb9')
   for s_ in (-1,1):add(x-s_*.25*math.sin(t),y+s_*.25*math.cos(t),.85,1.6,.04,.8,t,'d4a58f')
# Median between the two carriageways, behind the Toran's central pier: pillar, planted bed, pillar,
# the same rhythm as the pillars on the semicircle at the temple entrance.
ML=HAND['median_length'];add(*tor(ML/2+1.5,0),.07,ML-2,1.5,.14,_ta,'cfc3b4')
k=0
while 3+k*4.2<=ML:
 u=3+k*4.2;x,y=tor(u,0)
 add(x,y,.3,1.05,1.05,.45,_ta,'d4a58f');add(x,y,1.85,.62,.62,2.7,_ta,'e3b9a4');add(x,y,3.3,.98,.98,.24,_ta,'efcdb9')
 add(x,y,3.62,.74,.74,.42,_ta,'e3b9a4');add(x,y,4.0,.3,.3,.36,_ta,'e8b15a')
 if u+4.2<=ML:
  x,y=tor(u+2.1,0)
  add(x,y,.38,3.1,.9,.62,_ta,'d4a58f');add(x,y,.88,2.9,.72,.5,_ta,'5f8a3f')
  for d_ in (-.9,0,.9):X,Y=tor(u+2.1+d_,0);add(X,Y,1.32,.62,.62,.5,_ta+.4,'6e9a4a')
 k+=1
# Houses only where the map shows built-up land, each turned to its nearest street.
keep_out=['parking_lot','parking_west','shops_north','shops_south','yashoda','new_dharmshala_compound']
bins={}
for X,Y,f,_ in T22['built']:
 k=(int((X+2000)//13),int((Y+2000)//13))
 if k not in bins or f>bins[k][2]:bins[k]=(X,Y,f)
def street_angle(x,y):
 b=min(roads,key=lambda r:abs((x-r[0])*math.sin(r[6])-(y-r[1])*math.cos(r[6]))+max(0,abs((x-r[0])*math.cos(r[6])+(y-r[1])*math.sin(r[6]))-r[3]/2))
 return b[6]
placed=[]
for (X,Y,f) in bins.values():
 if (-49<X<248 and -108<Y<108) or (-162<X<45 and -380<Y<-233) or (74<X<237 and 98<Y<188) or (-250<X<-140 and 55<Y<132) or (240<X<321 and -143<Y<6):continue
 if in_any(X,Y,keep_out,6) or near(X,Y,5.5) or inside(CAMPUS,X,Y) or seg_dist(X,Y,APPROACH)<16 or in_core_block(X,Y,7):continue
 if any(abs(X-a)<11 and abs(Y-b)<11 for a,b in placed):continue   # no two houses on top of each other
 (ax,ay),(bx,by)=COLON;_d=((X-ax)*(by-ay)-(Y-ay)*(bx-ax))/math.dist(COLON[0],COLON[1]);_t=((X-ax)*(bx-ax)+(Y-ay)*(by-ay))/math.dist(COLON[0],COLON[1])**2
 if (-.1<_t<1.1 and -26<_d<10) or math.dist((X,Y),TORAN)<30:continue   # keep the Toran road and its pillared wall open
 t=street_angle(X,Y);w,d,h=rngR.randint(8,12),rngR.randint(8,12),rngR.choice([4,7,7,7,10,13])
 add(X,Y,h/2-.1,w,d,h,t,rngR.choice(['C7B9A2','D0B5AC','E1D5C0','B3BFBC','D7C8AD','E6CFC4']))
 add(X,Y,h,w+.28,d+.28,.32,t,'A99A8A');placed.append((X,Y))
 if rngR.random()<.4:add(X+1.5*math.cos(t),Y+1.5*math.sin(t),h+1,3.6,3.6,2,t,'DDD1BE')
# Low green field variation beyond the core, schematic only
# R26: farmland as long irregular strips in dust, ochre and olive (the satellite shows dry fields, not lawn).
for bx in range(-1500,1500,250):
 for by in range(-1500,1500,250):
  if abs(bx+125)<575 and abs(by+125)<535:continue
  a=rng.choice([0,math.pi/2])+rng.uniform(-.25,.25);y0=-125
  while y0<125:
   w=rng.uniform(14,42);cx,cy=bx+125-(y0+w/2)*math.sin(a),by+125+(y0+w/2)*math.cos(a)
   add(cx,cy,-.154,252,w+.2,.04,a,rng.choice(['b9a47a','c4ae84','a99a6c','9a9a63','8c8f5a','c9b58e','b3a06f']));y0+=w
# R26: window bands, one per floor, on the large blocks (Yashoda Vihar, Bharat Plaza, New Dharmashala, hotels).
for b in [b for b in boxes if b[7] in ('e8cfc2','ddd3c2','d6cab5','D8BA95','e6d8c6','ead6cb','d9cfc0','e3cfc0','d4cbbf','e4d8c4') and b[5]>=6.5]:
 X,Y,z,w,d,h,t,_=b;base=z-h/2;f=base+1.9
 while f<base+h-1.2:add(X,Y,f,w+.08,d+.08,1.05,t,'5f6770');f+=3.2
# R26: no unfinished streets. A street piece whose end touches no other paved surface is a stub: remove it,
# and repeat so that a dead-end chain of short pieces goes too. Measured roads (HAND) are never removed.
_hand_keys=set()
for k in HAND['roads']:
 for p,q in zip(HAND[k],HAND[k][1:]):_hand_keys.add((round((p[0]+q[0])/2,2),round((p[1]+q[1])/2,2)))
PAVED={'bcb6ac','c1b9af','c9c4bb','c4bcae','b9b2a6','bcad98','cdbb98','b8b5a9'}
def _is_street(b):return b[7] in ('bcb6ac','c1b9af') and b[5]==.2 and b[2]<0 and b[4]<=11 and (b[0],b[1]) not in _hand_keys and abs(b[0])<1350 and abs(b[1])<1350
def _inside(b,x,y,pad):
 dx,dy=x-b[0],y-b[1];c,s_=math.cos(b[6]),math.sin(b[6]);u=dx*c+dy*s_;v=-dx*s_+dy*c
 return abs(u)<=b[3]/2+pad and abs(v)<=b[4]/2+pad
for _pass in range(6):
 pav=[b for b in boxes if b[7] in PAVED and b[5]<=.25 and b[2]<.1]
 grid={}
 for i,b in enumerate(pav):
  r=max(b[3],b[4])/2+3
  for gx in range(int((b[0]-r)//40),int((b[0]+r)//40)+1):
   for gy in range(int((b[1]-r)//40),int((b[1]+r)//40)+1):grid.setdefault((gx,gy),[]).append(i)
 drop=set()
 for i,b in enumerate(pav):
  if not _is_street(b) or b[3]>45:continue
  c,s_=math.cos(b[6]),math.sin(b[6]);h=b[3]/2-b[4]*.19
  for e in (1,-1):
   x,y=b[0]+e*h*c,b[1]+e*h*s_
   hit=any(j!=i and _inside(pav[j],x,y,2.5) for j in grid.get((int(x//40),int(y//40)),[]))
   if not hit:drop.add(id(b));break
 if not drop:break
 boxes=[b for b in boxes if id(b) not in drop]
 print('stub pass',_pass,len(drop))
Path(__file__).with_name('town.json').write_text(json.dumps(boxes,separators=(',',':')))
print(len(boxes),mapped,len(traced),'traced streets',len(wall),'wall runs')
