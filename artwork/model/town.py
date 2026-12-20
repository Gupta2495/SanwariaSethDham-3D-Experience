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
NO_TOWN=[TORAN_CORR]+[HAND[k] for k in ('plaza','bharat_plaza','new_dharmshala','south_field','yashoda')]
def in_core_block(x,y,pad=0):
 return any(in_poly(P,x+dx,y+dy) for P in NO_TOWN for dx,dy in ((0,0),(pad,0),(-pad,0),(0,pad),(0,-pad)))
def path(points,width,tone='bcb6ac',height=0):
 for p,q in zip(points,points[1:]):
  pair=clip(*p,*q)
  if not pair:continue
  (x,y),(X,Y)=pair
  if in_core_block((x+X)/2,(y+Y)/2):continue
  add((x+X)/2,(y+Y)/2,height-.1+.001*(len(boxes)%19),math.hypot(X-x,Y-y)+width*.38,width,.2,math.atan2(Y-y,X-x),tone)
for f in roads:
 path([xy(p) for p in f['geometry']['coordinates']],widths.get(f['properties']['highway'],4))
mapped=len(boxes)
# Provisional local connections and courtyard envelopes inferred from saved aerial references.
lanes=[  # R24: the provisional lanes through the core were removed; the core streets below are measured
 [(-285,161),(-336,203),(-388,259),(-446,290)],
 [(221,-122),(245,-122),(252,-26),(219,-23)]]
for line in lanes:path(line,6,'c1b9af',.021)
for k,w in HAND['roads'].items():
 pts=HAND[k]
 for p,q in zip(pts,pts[1:]):
  (x,y),(X,Y)=p,q;add((x+X)/2,(y+Y)/2,.025-.1,math.hypot(X-x,Y-y)+w*.6,w,.2,math.atan2(Y-y,X-x),'c1b9af')
# Toran Dwar road: two carriageways either side of the planted median, plaza paving south of Yashoda Vihar.
add(*tor(88,-1.7),-.077,206,23.4,.2,_ta,'c1b9af')
_e=tor(177.4,0);add((_e[0]-17.5)/2,(_e[1]+104)/2,-.078,math.dist(_e,(-17.5,104))+8,21,.2,math.atan2(104-_e[1],-17.5-_e[0]),'c1b9af')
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
def cottage(i,j,z,w,d,h,col):at(-56.6,-289.4,-.2705,i*.79,j,z,w*.79 if w>d else w,d,h,col)   # R24: fitted to the satellite outline
cottage(0,0,.01,148,87,.14,'bba993')
for i,j,w,d in [(0,30,132,17),(0,-30,132,17),(-56,0,20,43),(56,0,20,43),(0,0,42,18)]:
 cottage(i,j,4,w,d,8,'d2b99c');cottage(i,j,8.18,w+.5,d+.5,.36,'e8d7be')
for i in (-1,1):
 cottage(i*44,0,4,3,43,8,'b39878')
 cottage(i*46,0,8.25,3,43,.2,'91816c')
cottage(0,-51,2,8,25,4,'ceb79d')
cottage(0,-64,1.98,60,4,4,'ceb79d')
cottage(-28,-54,2,4,18,4,'ceb79d')
cottage(28,-54,2,4,18,4,'ceb79d')
for x,y in [(-144,-330),(12,-344)]:add(x,y,3,9,35,6,-.18,'617da0')
# R24: Bharat Plaza / Shri Sanwaliya Seth Mandaphiya, the courtyard block south of the Toran road.
court(-200,95.5,73,46,math.radians(-8.9))
# The paired yard shells in temple.glb correspond to Yashoda Vihar and Bhojanshala.

add(286,-78,4.6,30,84,.55,0,'bdc6c4')
for y in range(-114,-36,7):
 for x in (272,300):add(x,y,2.2,.58,.58,4.45,0,'898d8b')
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
shops(REG['shops_south'],11)
P=REG['shops_south'];a=long_axis(P)
def stall_row(x,y,i,j):
 if near(x,y,2) or not in_any(x,y,['shops_south'],4) or any(in_poly(TORAN_CORR,x+13*math.cos(AXIS)*s_,y+13*math.sin(AXIS)*s_) for s_ in (-1,0,1)):return
 h=rngR.choice([3.6,4.2,4.2,6.8]);add(x,y,h/2,26,6.2,h,AXIS,rngR.choice(['cfc0a6','d8c9ae','c9b99c']))
 add(x,y,h+.12,26.4,7.4,.22,AXIS,rngR.choice(['6f8fb0','8f9aa3','5d7a96','a89a88']))
fill(P,AXIS,(28,10),stall_row)
# Concrete boundary walls along the owner's black lines; openings at the red gates.
gates=[g for k in T22['gates'] for g in T22['gates'][k]]
wall=[]
for seg in T22['walls']:
 (x1,y1),(x2,y2)=seg['a'],seg['b'];L=math.dist((x1,y1),(x2,y2));mx,my=(x1+x2)/2,(y1+y2)/2;t=math.atan2(y2-y1,x2-x1)
 if L<3 or near(mx,my,.2) or any(math.dist((mx,my),g)<7 for g in gates) or in_poly(HAND['wall_zone'],mx,my) or any(in_poly(P,mx,my) for P in HAND['wall_drop']):continue
 if any(near(x1+(x2-x1)*f,y1+(y2-y1)*f,.3) or in_core_block(x1+(x2-x1)*f,y1+(y2-y1)*f) for f in (.1,.3,.5,.7,.9)):continue   # no wall across a street or a building
 if any(abs((mx-a)*math.sin(u)-(my-b)*math.cos(u))<1.2 and abs((mx-a)*math.cos(u)+(my-b)*math.sin(u))<l/2 for a,b,l,u in wall):continue
 wall.append((mx,my,L,t));add(mx,my,1.15,L+.3,.32,2.4,t,'d8cfc0');add(mx,my,2.42,L+.4,.46,.12,t,'efe7d8')
# R24: walls around the temple measured on the satellite views; each one runs on to meet the temple compound.
for pts in HAND['walls'].values():
 for (x1,y1),(x2,y2) in zip(pts,pts[1:]):
  mx,my,L,t=(x1+x2)/2,(y1+y2)/2,math.dist((x1,y1),(x2,y2)),math.atan2(y2-y1,x2-x1)
  wall.append((mx,my,L,t));add(mx,my,1.15,L+.32,.32,2.4,t,'d8cfc0');add(mx,my,2.42,L+.46,.46,.12,t,'efe7d8')
T22['gates']['campus_new']=[[228.5,-136.3]]   # centred on the covered corridor, between the boundary walls
def wall_angle(g):
 return min(wall,key=lambda s:math.dist(g,s[:2]))[3] if wall else 0
def gate(g,span,post,height,tone,leaves=True,lintel=True):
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
for x in range(-1500,1500,125):
 for y in range(-1500,1500,125):
  if abs(x)<450 and abs(y)<410:continue
  add(x+62.5,y+62.5,-.154,124.4,124.4,.04,0,rng.choice(['738f56','83a668','8ca866','809659','749857','739059']))
Path(__file__).with_name('town.json').write_text(json.dumps(boxes,separators=(',',':')))
print(len(boxes),mapped,len(traced),'traced streets',len(wall),'wall runs')
