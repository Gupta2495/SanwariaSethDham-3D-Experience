from math import *
import random
rng=random.Random(24)
colors=dict(murti='ffffff',edge='dfad42')
blue='2412af'
def rgb(v):return [(i/255)**2.2 for i in bytes.fromhex(v)]
A=radians(-4)
def point(x,y,z):return (x*cos(A)-y*sin(A),x*sin(A)+y*cos(A),z)
mesh={k:([],[]) for k in colors}
# Fixed shrine-local panel with the original silver plate inside its UV bounds.
uv=[]
pts,faces=mesh['murti']
def panel(x,y,d=0):
 return point(2.01+d,(x-561)*2.748/1106,3.49+(1230-y)*2.748/1106)
for x,y in [(8,1230),(1114,1230),(1114,8),(8,8)]:
 pts.append(panel(x,y))
 uv.append((x/1122,1-y/1402))
faces.extend([(0,1,2),(0,2,3)])
def block(k,x,y,z,l,w,h,slope=0):
 p,f=mesh[k];n=len(p)
 for t in [-1,1]:
  for a,b in [(-1,-1),(1,-1),(1,1),(-1,1)]:p.append(point(x+l*a/2,y+w*b/2,z+h*t/2-slope*l*a/2))
 for a,b,c,d in [(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]:f.extend([(n+a,n+b,n+c),(n+a,n+c,n+d)])
for s in [-1,1]:block('edge',1.61,s*1.374,5.01,.82,.033,3.04)
block('edge',1.61,0,6.535,.82,2.78,.036)
# Flat offering slips in the same stone-local frame. Keep the two toes above the low middle.
colors.update(paper='ffe3b8',ink='b56642',ochre='e7a160',fold='fff1d1',shade='b6846c')
for k in ('paper','ink','ochre','fold','shade'):mesh[k]=([],[])
for i in range(-6,7):
 a=i*.05
 def patch(k,l,t,r,b,level):
  p,f=mesh[k];n=len(p)
  for u,v in [(l,t),(r,t),(r,b),(l,b)]:
   p.append(panel(560+i*16+u*cos(a)-v*sin(a),1184+u*sin(a)+v*cos(a),.001+(6-abs(i))*.001+level*.00017))
  f.extend([(n,n+2,n+1),(n,n+3,n+2)])
 h=22+int(abs(i)**1.55)+rng.randint(0,3)
 patch('shade',-14,-h-1,14,0,0)
 patch('paper',-13,-h,13,-1,1)
 patch('ochre',-12,-h+1,12,-h+6,2)
 patch('fold',-4,-h,1,-1,3)
 patch('ink',7,-h+2,9,-2,3)
 for j in range(3):patch('ochre',-10,-h+9+j*3,-5,-h+10+j*3,3)
