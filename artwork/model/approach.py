import math,json,random
from math import sin,cos,pi
rng=random.Random(23)
rows=json.load(open('town.json'))
plants=json.load(open('plants.json'))
a=math.radians(-4);road=.37;beam=road+6.096
def item(x,y,z,w,d,h,t,col,leaf=False):
 (plants if leaf else rows).append([round(x*cos(a)-y*sin(a),3),round(x*sin(a)+y*cos(a),3),round(z,3),round(w,3),round(d,3),round(h,3),round(t+a,5),col])
# R23: the approach follows the real route traced from close satellite views (map frame, metres):
# straight dark-roofed double corridor from the south campus gate, then the two white canopies curving
# north-west to the NW campus gate. Lanes sit 7.8 m either side of this centreline.
CENTRE=[(228.5,-128),(228,-100),(228,-60),(227.5,-20),(226,5),(225.2,20),(224.6,40),(224.2,60),(217.6,80),
 (206,100),(194,117),(180,129),(160,138.8),(140,144.5),(126,149),(114,154)]
CANOPY_FROM_Y=8   # white canopies north of this map Y; dark corridor roof south of it
def _local(X,Y):return (.997564*X-.069756*Y,.069756*X+.997564*Y)
def _dense(P,step=8):
 out=[]
 for (x1,y1),(x2,y2) in zip(P,P[1:]):
  n=max(1,int(round(math.hypot(x2-x1,y2-y1)/step)))
  out+=[(x1+(x2-x1)*i/n,y1+(y2-y1)*i/n) for i in range(n)]
 out.append(P[-1])
 sm=[out[0]]+[((a[0]+2*b[0]+c[0])/4,(a[1]+2*b[1]+c[1])/4) for a,b,c in zip(out,out[1:],out[2:])]+[out[-1]]
 return sm
LINE=_dense([_local(*p) for p in CENTRE])
def route(k):
 pts=[]
 for i,(x,y) in enumerate(LINE):
  a=LINE[max(0,i-1)];b=LINE[min(len(LINE)-1,i+1)];dx,dy=b[0]-a[0],b[1]-a[1];l=math.hypot(dx,dy)
  pts.append((x+k*dy/l,y-k*dx/l))   # k>0 = right of travel (east on the corridor, outside on the curve)
 return pts
def canopy(x,y):return -.069756*x+.997564*y>CANOPY_FROM_Y   # map-frame Y of a local point
N=0
BRIDGE=5.0
def deck(my):   # deck height by map Y: ramps 8..-6 (north) and -112..-127 (south gate)
 if my>8 or my<-127:return road
 if my>-6:return road+(BRIDGE-road)*(8-my)/14
 if my<-112:return road+(BRIDGE-road)*(my+127)/15
 return BRIDGE
def campus(x,y):return True  # the route now ends at the NW gate
for k in [-7.8,0,7.8]:
 pts=route(k)
 for i,((x,y),(u,v)) in enumerate(zip(pts,pts[1:])):
  t=math.atan2(v-y,u-x);dx=-sin(t);dy=cos(t);L=math.hypot(u-x,v-y);X=(x+u)/2;Y=(y+v)/2
  if k and not canopy(X,Y):
   # R26: south of the canopies the queue runs on raised bridges (owner): decks 5 m up on paired piers,
   # parapets, a slate-blue ribbed roof, open underneath, with ramps at both ends.
   n=max(1,int(L/1.0))
   for q in range(n):
    f0=(q+.5)/n;PX,PY=x+(u-x)*f0,y+(v-y)*f0;my=-.069756*PX+.997564*PY;h=deck(my)
    item(PX,PY,h-.2,L/n+.06,7.6,.4,t,'b9b4a8')
    for sd in [-1,1]:item(PX+sd*dx*3.7,PY+sd*dy*3.7,h+.55,L/n+.06,.22,1.1,t,'d9d4c8')
    if h>BRIDGE-.01:
     item(PX,PY,h+3.25,L/n+.08,8.6,.16,t,'5e6f86')
     if q%2==0:item(PX,PY,h+3.38,.18,8.7,.12,t,'4a5a70')
   for q in range(n):
    f0=(q+.5)/n;PX,PY=x+(u-x)*f0,y+(v-y)*f0;my=-.069756*PX+.997564*PY;h=deck(my)
    if h>1.4 and round(my)%7==0:
     for sd in [-1,1]:item(PX+sd*dx*3,PY+sd*dy*3,(h-.4)/2,.7,.7,h-.4,t,'cfc9bc')
     item(PX,PY,h-.55,.5,7.4,.3,t,'c4bdb0')
   if deck(-.069756*X+.997564*Y)>BRIDGE-.01:
    for sd in [-1,1]:item(x+sd*dx*3.65,y+sd*dy*3.65,deck(-.069756*x+.997564*y)+1.65,.26,.26,3.2,t,'d9d4c8')
  elif k:
   item(X,Y,road-.035+.003*(i%2),L+.21,7.84,.07,t,'b8b5a9')
   covered=True;roof='f5e6c7'
   if covered:item(X,Y,beam+.28+.003*(i%2),L+.29,8.13,.18,t,roof)
   for s in [-1,1]:
    if covered:item(X+s*dx*3.98,Y+s*dy*3.98,beam+.14,L+.29,.14,.29,t,'e4ca97')
    if not abs(y)<11 and campus(x,y):
     item(x+s*dx*3.65,y+s*dy*3.65,road+3.048,.30,.30,6.096,t,'d2c3a4')
     item(x+s*dx*3.65,y+s*dy*3.65,road+.35,.48,.48,.70,t,'ac9679')
   item(x,y,beam+.095,.28,8,.19,t,'d6c09c')
  elif abs(Y)>11:
   item(X,Y,road-.02,L+.12,3.7,.22,t,'617c3c')
   for s in [-1,1]:item(X+s*dx*1.84,Y+s*dy*1.84,road+.08,L+.10,.18,.24,t,'d7c9b5')
   if i%3==0 and campus(x,y):
    item(X,Y,2.07,.21,.21,3.36,t,'725338')
    for j in range(7):item(X+.65*cos(j),Y+.65*sin(j),3.85+rng.uniform(-.6,.6),1.10,1.09,1.38,t,rng.choice(['547e3b','699943','477037']),True)
   for j in range(6):item(X+(j-2.5)*cos(t)*L/6,Y+(j-2.5)*sin(t)*L/6,.91,.65,.76,.62,t,rng.choice(['608b39','729a43','42642c']),True)
# Trees around the R22 parking lot (owner's map), 4 m inside its boundary.
from pathlib import Path
T22=json.load(open(Path(__file__).resolve().parents[1]/'reference'/'context'/'r22_trace.json'))
P=json.load(open(Path(__file__).resolve().parents[1]/'reference'/'context'/'r24_hand.json'))['parking_lot_r25'];cx=sum(p[0] for p in P)/len(P);cy=sum(p[1] for p in P)/len(P)
gates=T22['gates']['parking']
for (x1,y1),(x2,y2) in zip(P,P[1:]+P[:1]):
 L=math.hypot(x2-x1,y2-y1)
 for k in range(int(L//11)):
  X,Y=x1+(x2-x1)*(k+.5)*11/L,y1+(y2-y1)*(k+.5)*11/L;r=math.hypot(cx-X,cy-Y);X+=(cx-X)*4/r;Y+=(cy-Y)*4/r
  if any(math.hypot(X-g[0],Y-g[1])<9 for g in gates):continue
  rows.append([X,Y,1.75,.42,.42,3.4,0,'695a47'])
  plants.append([X,Y,4,2.14,2.08,2.52,0,rng.choice(['487043','506b3e','567849'])])
# R23: the three tree rows that divide the parking blocks (lean east going north, 81 degree axis).
for xb in [-200,-105,48]:
 for Y in range(254,384,9):
  X=xb+(Y-250)/math.tan(math.radians(81))
  rows.append([X,Y,1.75,.42,.42,3.4,0,'695a47'])
  plants.append([X,Y,4,2.14,2.08,2.52,0,rng.choice(['487043','506b3e','567849'])])
json.dump(rows,open('town.json','w'));json.dump(plants,open('plants.json','w'))
