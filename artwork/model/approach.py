import math,json,random
from math import sin,cos,pi
rng=random.Random(23)
rows=json.load(open('town.json'))
plants=json.load(open('plants.json'))
a=math.radians(-4);road=.37;beam=road+6.096
def item(x,y,z,w,d,h,t,col,leaf=False):
 (plants if leaf else rows).append([round(x*cos(a)-y*sin(a),3),round(x*sin(a)+y*cos(a),3),round(z,3),round(w,3),round(d,3),round(h,3),round(t+a,5),col])
# R22: the pillared approach now starts at the new south campus gate (owner's map, local 239.5,-118.2).
GATE_S=(239.5,-118.2);N=7
def route(k):
 d=(207-GATE_S[0],-67-GATE_S[1]);l=math.hypot(*d);nx,ny=d[1]/l,-d[0]/l
 pre=[(GATE_S[0]+d[0]*i/N+k*nx,GATE_S[1]+d[1]*i/N+k*ny) for i in range(N)]
 return pre+[(207+k,-59+i*8) for i in range(8)]+[(102+(105+k)*cos(t*pi/64),5+(147+k)*sin(t*pi/64)) for t in range(33)]+[(102-i*6,152+k) for i in range(1,5)]
def campus(x,y):return not (x<101 and y>140)  # pillars stop at the NW campus gate
for k in [-6,0,6]:
 pts=route(k)
 for i,((x,y),(u,v)) in enumerate(zip(pts,pts[1:])):
  t=math.atan2(v-y,u-x);dx=-sin(t);dy=cos(t);L=math.hypot(u-x,v-y);X=(x+u)/2;Y=(y+v)/2
  if k:
   item(X,Y,road-.035+.003*(i%2),L+.21,7.84,.07,t,'b8b5a9')
   covered=N+11<=i<N+39
   if covered:item(X,Y,beam+.28+.003*(i%2),L+.29,8.13,.18,t,'f5e6c7')
   for s in [-1,1]:
    if covered:item(X+s*dx*3.98,Y+s*dy*3.98,beam+.14,L+.29,.14,.29,t,'e4ca97')
    if not abs(y)<11 and campus(x,y):
     item(x+s*dx*3.65,y+s*dy*3.65,road+3.048,.30,.30,6.096,t,'d2c3a4')
     item(x+s*dx*3.65,y+s*dy*3.65,road+.35,.48,.48,.70,t,'ac9679')
   if N+11<=i<=N+39:item(x,y,beam+.095,.28,8,.19,t,'d6c09c')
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
P=T22['regions']['parking_lot'];cx=sum(p[0] for p in P)/len(P);cy=sum(p[1] for p in P)/len(P)
gates=T22['gates']['parking']
for (x1,y1),(x2,y2) in zip(P,P[1:]+P[:1]):
 L=math.hypot(x2-x1,y2-y1)
 for k in range(int(L//11)):
  X,Y=x1+(x2-x1)*(k+.5)*11/L,y1+(y2-y1)*(k+.5)*11/L;r=math.hypot(cx-X,cy-Y);X+=(cx-X)*4/r;Y+=(cy-Y)*4/r
  if any(math.hypot(X-g[0],Y-g[1])<9 for g in gates):continue
  rows.append([X,Y,1.75,.42,.42,3.4,0,'695a47'])
  plants.append([X,Y,4,2.14,2.08,2.52,0,rng.choice(['487043','506b3e','567849'])])
json.dump(rows,open('town.json','w'));json.dump(plants,open('plants.json','w'))
