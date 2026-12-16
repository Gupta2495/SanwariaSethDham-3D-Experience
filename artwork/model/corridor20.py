import math,json,random
from math import sin,cos,pi
rng=random.Random(20)
a=-pi/45
rows=[];rounds=[]
stone='d9aa8d';light='efc6a5';shade='ac7964'
def b(x,y,z,w,d,h,col=stone,t=0,round=False):
 (rounds if round else rows).append([float('%.3f'%v) for v in (x*cos(a)-y*sin(a),y*cos(a)+x*sin(a),z+h/2,w,d,h,t+a)]+[col])
# Continuous running grid, including stepped returns
cells=set()
def area(l,r,m,n):
 cells.update((x,y) for x in range(l,r) for y in range(m,n))
for name,l,r,m,n,*_ in json.load(open('spans.json')):
 area(math.ceil(l),math.floor(r),math.ceil(m),math.floor(n))
side=set()
for s in [-1,1]:
 for x in range(19,98):
  for y in (46,47):side.add((x,y if s>0 else -y-1))
 for x in range(104,121):
  for y in (29,30):side.add((x,y if s>0 else -y-1))
 for y in range(7,29):
  for x in (119,120):side.add((x,y if s>0 else -y-1))
for x,y in sorted(cells|side):
 z=.87 if (x,y) in cells else .303
 b(x+.5,y+.5,z-.033,1,1,.035,'ca9686')
 b(x+.5,y+.5,z,.951,.951,.018,rng.choice(['e5bd99','d7ae94','d3b398','dec4a6','e7c9aa','d8b595','d7bfa6']))
# Outer facade in its own tangent frame
def wall(X,Y,t,L,exit=False):
 def w(u,v,z,l,d,h,c=stone,rd=False):b(X+u*cos(t)-v*sin(t),Y+u*sin(t)+v*cos(t),z,l,d,h,c,t,rd)
 for l,r in ([(0,26),(35,L)] if exit else [(0,L)]):
  w((l+r)/2,0,.16,r-l,.5,4.14)
  for z,d,h,c in [(.17,.83,.56,shade),(.73,.94,.13,light),(1.03,.65,.11,stone),(4.09,.88,.18,shade)]:
   w((l+r)/2,0,z,r-l,d,h,c)
  for i in range(l,r,3):
   for z,d,h,c in [(.86,.57,.35,stone),(1.21,.47,.14,light),(1.35,.33,2.35,stone),(3.7,.47,.18,light),(3.88,.63,.26,stone)]:
    w(i,.28,z,d,d*.64,h,c)
   for j in range(7):w(i,.29,1.5+j*.34,.38,.27,.036,light)
 for z,d,h,c in [(4.23,1.7,.14,light),(4.37,1.38,.36,stone),(4.73,1.56,.12,light),(4.85,1.1,.18,shade)]:w(L/2,0,z,L,d,h,c)
 for i in range(L):
  u=i+.5;k=1 if i%3==1 else .56
  w(u,.24,5.03,1,.34,.23)
  for j,width in enumerate([.94,.78,.55,.33,.49,.29]):
   w(u,.25,5.26+j*.16*k,width,.31,.165*k,light if j==4 else stone)
  w(u,.428,5.12,.39,.05,.4*k,shade,True)
  w(u,.455,5.16,.31,.053,.32*k,light,True)
wall(-20,54,0,149,True);wall(129,-54,pi,149);wall(-20,-54,pi/2,108)
for s in (-1,1):
 wall(129,54*s,-s*pi/2,22) if s==1 else wall(129,-32,-pi/2,22)
 wall(131,32*s if s==1 else -9,-pi/2,23)
 b(130,32*s,.18,2,.5,4.1)
# Side exit, open central bay
b(54.5,54,-.09,149,1.4,.27,shade)
b(10.5,63,-.095,22,18,.128,"c9bfb0")
b(10.5,55,-.08,10,2,.26,shade)
b(10.5,55,.17,10,2,.7)
b(10.5,55,4.28,11,2.6,.61);b(10.5,55,4.77,11.5,3,.15,light)
for j in range(5):b(10.5,56.18+j*.36,-.02,9,.37,.89-.162*j,'bc8872')
for x in [6,9,12,15]:
 b(x,55.63,.87,.39,.39,3.42)
 for z,w in [(.89,.64),(1.26,.49),(3.86,.53),(4.07,.72)]:b(x,55.63,z,w,w,.21,light)
for x in (7.5,13.5):
 for i in range(18):b(x-1.36+i*.16,54.9,.87,.047,.07,3.42,'673d32')
 for z in (1,1.8,2.7,3.96):b(x,54.9,z,3,.11,.08,'573730')
# Decorate existing 20 ft structural cores, separate finial-topped median posts
def pillar(x,y,t,top):
 def p(z,w,h,c=stone,rd=False):b(x,y,.37+z,w,w,h,c,t,rd)
 p(0,.88,.31);p(.31,.76,.17,light);p(.48,.64,.39);p(.87,.69,.1,light)
 p(.97,.55,top-.97)
 for z in [1,1.86,2.76,3.55,top-.38]:
  for j,width in enumerate([.62,.69,.63]):p(z+j*.072,width,.07,light if j==1 else stone)
 for z in (1.42,2.31,3.18):
  for i in range(4):
   q=t+i*pi/2
   b(x+.28*cos(q),y+.28*sin(q),z+.37,.043,.21,.19,light,q,True)
 p(top-.16,.77,.16)
for X,Y,Z,W,D,H,T,C in json.load(open('town.json')):
 if C=='d2c3a4' and H==6.096:pillar(X*cos(a)+Y*sin(a),Y*cos(a)-X*sin(a),T-a,H)
for i in range(1,41,3):
 if i==7:continue
 route=[(207,-59+j*8) for j in range(8)]+[(102+105*cos(j*pi/64),5+147*sin(j*pi/64)) for j in range(33)]
 x,y=route[i];u,v=route[min(i+1,40)];t=math.atan2(v-y,u-x)
 pillar(x,y,t,4.23)
 for j,d in enumerate([.7,.83,1.02,1.14,.99,.85,.69,.51,.34,.17]):
  b(x,y,4.6+.13*j,d,d,.135,light if j%2 else stone,t,True)
for key,data in [('corridor',rows),('crowns',rounds)]:
 print(key,len(data));json.dump(data,open(key+'.json','w'),separators=(',',':'))
