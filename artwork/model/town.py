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
def path(points,width,tone='bcb6ac',height=0):
 for p,q in zip(points,points[1:]):
  pair=clip(*p,*q)
  if not pair:continue
  (x,y),(X,Y)=pair
  add((x+X)/2,(y+Y)/2,height-.1+.001*(len(boxes)%19),math.hypot(X-x,Y-y)+width*.38,width,.2,math.atan2(Y-y,X-x),tone)
for f in roads:
 path([xy(p) for p in f['geometry']['coordinates']],widths.get(f['properties']['highway'],4))
mapped=len(boxes)
# Provisional local connections and courtyard envelopes inferred from saved aerial references.
lanes=[
 [(-144,-324),(-161,-224),(-173,-159),(-192,3)],
 [(-192,3),(-135,14),(-88,9),(-55,-9),(-21,-8)],
 [(-154,-72),(-93,-70),(-41,-63),(-16,-58),(95,-65),(120,-75),(150,-127),(221,-122),(324,-119)],
 [(-114,122),(-85,78),(-78,12),(-93,-70),(-112,-162)],
 [(-41,-63),(-43,4),(-39,54),(66,77)],
 [(-131,-230),(-90,-203),(-64,-218),(26,-255),(112,-269),(187,-280)],
 [(-112,-162),(-64,-218),(-42,-109),(-41,-63)],
 [(-274,145),(-204,125),(-123,111),(-20,87),(66,77)],[(219,-53),(220,-15),(195,-14)],
 [(-285,161),(-336,203),(-388,259),(-446,290)],
 [(-280,136),(-265,240),(-200,227),(104,144)],
 [(221,-122),(245,-122),(252,-26),(219,-23)]]
for line in lanes:path(line,6,'c1b9af',.021)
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
def cottage(i,j,z,w,d,h,col):at(-66,-292,-.278,i,j,z,w,d,h,col)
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
# Northern parking, separate Meera Rangmanch roof and west shed.
cx,cy,a=-133,298,-.211
def lot(i,j,z,w,d,h,col):at(cx,cy,a,i,j,z,w,d,h,col)
lot(0,0,.02,417,161,.18,'bcad98')

for i in (-163,-74,46,99,197):
 lot(i,0,.15,4.5,137,.12,'667844')
for i,w in [(-118,70),(-14,100),(147,79)]:
 for offset in range(-w//2+5,w//2-3,14):
  for j in range(-60,63,4):
   lot(i+offset,j,.15,6.1,.1,.035,'ede3ca')
   if rng.random()<(.31 if i==147 else .10):
    lot(i+offset,j+2,.74,4.3,1.97,1.2,rng.choice(['e5dfd3','837a69','d7d9db','72848e']))
    lot(i+offset,j+2,1.55,2.32,1.68,.52,'536474')
    lot(i+offset,j+2,1.84,1.98,1.62,.08,'cacac5')
for x,y,w,d in [(-184,11,32,92),(73,2,34,117)]:
 for j in range(-int(d/2)+2,int(d/2),9):
  for off in [-1,1]:lot(x+off*(w/2-1),y+j,3.7,.48,.48,7.4,'74797b')
 for j in range(24):lot(x,y+(j-11.5)*d/24,7.55,w,d/24+.02,.32,['abb4b9','d9d8d3'][j%2])
# East-side counter range facing parking, and food court frontage.
lot(216,-20,2.45,13,84,5,'b99a7b')
lot(216,-20,5.08,14,85,.3,'b09778')
lot(211,-47,5.3,14,30,.22,'454c57')
lot(216,-47,.16,28,39,.08,'c2b29c')
for j in range(-60,-33,4):lot(209,j,1.8,.42,3,1.8,'564d44')
lot(-68,-82,2.1,202,5,4.2,'968779')
lot(-68,-82,4.23,205,5.9,.25,'454955')
# Access loop projected into the parking grid. Leave both ends unobstructed.
def world(i,j):return (cx+i*math.cos(a)-j*math.sin(a),cy+i*math.sin(a)+j*math.cos(a))
def concrete(pts,width=10):path(pts,width,'c9c4bb',.128)
for j in (-92,92):
 concrete([world(-218,j),world(235,j)],14)
for i in (-218,235):
 concrete([world(i,-92),world(i,92)],13)
# Open aprons either side of counter and shed
for i,j,w,d in [(-208,0,23,157),(219,50,32,39),(219,-74,32,17)]:
 lot(i,j,.079,w,d,.085,'d4cfc4')
for i in [-207,-81,38,106,204]:
 lot(i,0,.144,6,182,.022,'c4bfb6')
for j in [-73,73]:lot(0,j,.151,416,8,.016,'d4cfc4')
concrete([(-391,455),world(-218,92)],14)
concrete([world(235,92),(150,283),(231,240)],14)
concrete([(-285,161),(-345,235),world(-218,-92)])
concrete([(-446,290),(-388,259),world(-218,-92)])
concrete([world(235,-92),(92,152),(81,146)],13)
concrete([world(235,45),(150,283)])
concrete([(-39,54),(-23,65),(10,69),(66,65),(114,62),(144,54)],9)
concrete([(66,65),(66,77)])
roads.extend(boxes[-12:])
# The paired yard shells in temple.glb correspond to Yashoda Vihar and Bhojanshala.

add(286,-78,4.6,30,84,.55,0,'bdc6c4')
for y in range(-114,-36,7):
 for x in (272,300):add(x,y,2.2,.58,.58,4.45,0,'898d8b')
def near(x,y,r):
 for X,Y,z,w,d,h,t,col in roads:
  u,v=x-X,y-Y
  if abs(u*math.cos(t)+v*math.sin(t))<w/2+r and abs(v*math.cos(t)-u*math.sin(t))<d/2+r:return True
 return False
for y in range(-365,416,19):
 for x in range(-320,462,19):
  X=x+rng.uniform(-2,2);Y=y+rng.uniform(-2,2)
  if (-49<X<248 and -108<Y<108) or (-162<X<45 and -380<Y<-233) or (-380<X<131 and 155<Y<433) or (74<X<237 and 98<Y<188) or (-250<X<-140 and 55<Y<132) or (240<X<321 and -143<Y<6) or (-48<X<127 and 90<Y<356) or near(X,Y,11) or rng.random() < (.12 if X<110 and -245<Y<121 else .54):continue
  w,d,h=rng.randint(10,16),rng.randint(10,16),rng.choice([4,7,7,10,13])
  add(X,Y,h/2-.1,w,d,h,-.12,rng.choice(['C7B9A2','D0B5AC','E1D5C0','B3BFBC','D7C8AD']))
  add(X,Y,h,w+.28,d+.28,.32,-.12,'A99A8A')
  if rng.random()<.43:add(X+2,Y+3,h+1,4,4,2,-.12,'DDD1BE')
# Low green field variation beyond the core, schematic only
for x in range(-1500,1500,125):
 for y in range(-1500,1500,125):
  if abs(x)<450 and abs(y)<410:continue
  add(x+62.5,y+62.5,-.154,124.4,124.4,.04,0,rng.choice(['738f56','83a668','8ca866','809659','749857','739059']))
Path(__file__).with_name('town.json').write_text(json.dumps(boxes,separators=(',',':')))
print(len(boxes),cx,cy,mapped)
