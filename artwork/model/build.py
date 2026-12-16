from math import *
A=[]
def emit(k,x,y,z,p,a=0):
 t=radians(-4)
 A.append(f'{k}{len(A)} = {p} | rotate(0,0,{a-4}) | move({x*cos(t)-y*sin(t):.4f},{x*sin(t)+y*cos(t):.4f},{z:.4f})')
def b(x,y,z,w,d,h,k='stone'):emit(k,x,y,z+h/2,f'box({w},{d},{h})')
def c(x,y,z,r,s,h,n=12,k='stone'):emit(k,x,y,z+h/2,f'cone({r},{s},{h},{n})',180/n)
def cap(x,y,z,r):
 for u,v,h in [(1,.88,.25),(.88,.6,.42),(.6,.2,.33),(.24,.03,.45)]:
  c(x,y,z,u*r,v*r,h*r);z+=h*r
def roof(x,y,z,r,h,N=6):
 for i in range(N):
  q=r*(1-.87*i/N);c(x,y,z,q,q-.1,h*.24/N,8);c(x,y,z+h*.24/N,q*.94,q*.94-r*.84/N,h*.76/N,8);z+=h/N
 cap(x,y,z,r*.11)
def pavilion(x,y,z,r):
 b(x,y,z,r*2,r*2,.45)
 for i in [-1,1]:
  for j in [-1,1]:b(x+i*.75*r,y+j*.75*r,z+.45,.22*r,.22*r,1.25*r)
 c(x,y,z+.45+1.25*r,1.23*r,1.23*r,.32,8);roof(x,y,z+.77+1.25*r,1.22*r,1.06*r,6)
def turn(x,y,z,profile,n=12,k='stone'):
 emit(k,x,y,z,f'revolve({[(round(r,4),round(t,4)) for r,t in profile]},segs={n})')
def urn(x,y,z,r):
 turn(x,y,z,[(r*a,r*h) for a,h in [(0,0),(1,0),(1,.15),(.7,.24),(.5,.38),(.85,.6),(.94,1),(.92,1.28),(.45,1.5),(.35,1.8),(.1,2.5),(0,2.6)]],16)
# Local east axis in metres. Plan inferred from the supplied overhead views.
def pad(x1,x2,y1,y2,z=.18,k='paving'):
 b((x1+x2)/2,(y1+y2)/2,-.48,x2-x1,y2-y1,z+.48,k)
def strip(x1,x2,y1,y2):
 b((x1+x2)/2,(y1+y2)/2,.18,x2-x1,y2-y1,.08,'garden')
pad(-20,132,-55,55,.18,'court')
# Central lawn and transverse pavement measured from the three close views
strip(66,121,-4.6,4.6)

for v in (-1,1):pad(76,84,*sorted([v*4.6,v*48]),.29)
pad(61,66,-6.6,6.6,.27)
for s in (-1,1):
 def lawn(l,r,p,q):b((l+r)/2,s*(p+q)/2,.18,r-l,q-p,.08,'dry' if s==1 and (l>=84 or q<=15) else 'garden')
 lawn(20,49,17,46)
 lawn(20,49,14,17)
 lawn(49,55,10,46)
 lawn(55,76,5.6,15)
 lawn(55,76,21,46)
 lawn(84,121,5.6,31)
 lawn(84,99,31,39)
 lawn(84,96,39,46)
 lawn(-13,3,23,47 if s==1 else 32)
 pad(55,76,*sorted([s*15,s*21]),.24)
 
 pad(56,64,*sorted([s*14.5,s*21.5]),.30)
 pad(65,121,*sorted([s*4.6,s*5.6]),.24)
 if s<0:pad(84,101,-34,-30,.29)
for i in range(9):b(57.5+i*.43,0,.18,.44,14,1.6-i*.17)
b(-4,0,1.78,10,19,10.5)
for sign in [-1,1]:
 b(5,sign*6.4,1.78,8,6.2,10.5)
 b(8.7,sign*2.65,1.78,.6,1.3,6)
b(5,0,7.58,8,7,4.71)
b(6,0,11.19,12,28,1.1)
b(6,0,12.29,12.6,29,.3)
def column(x,y,z,h,upper):
 r=.46 if upper else .63
 b(x,y,z,2*r,2*r,h*.15)
 turn(x,y,z,[(r*a,h*t) for a,t in [(0,.14),(1,.14),(1,.18),(.86,.21),(.7,.23),(.84,.28),(.75,.32),(.58,.34),(.55,.56),(.72,.58),(.72,.63),(.58,.65),(.62,.7),(.88,.74),(.88,.79),(.63,.82),(.87,.87),(1,.91),(0,.91)]],12)
 for i in range(3):b(x,y,z+h*(.89+i*.036),r*(2+i*.52),r*(2+i*.52),h*.037)
def arch(x,y,w,z,h,angle):
 # paired cusped arch profiles span each bay
 r=w/2; q=min(.46*h,.8*r)
 P=[(-r,0)]
 for i in range(1,49):
  a=i/24-1
  P.append((round(a*r,4),round(q*(1-abs(a)**1.15-.16*abs(sin(4*pi*a))),4)))
 P.extend([(r,q+.18),(-r,q+.18)])
 emit('arch',x,y,z+h-q-.18,f'extrude2d({P},-.32,.32) | rotate(90,0,0)',angle)
def block(x1,x2,y1,y2,n,m):
 x=(x1+x2)/2;y=(y1+y2)/2
 w=x2-x1;d=y2-y1
 cols_id=0 if x1<0 else 1 if x2==48 else 2 if x2==56 else 3 if x1==22 else 4
 def slab(z,out,h):
  if x2 in (22,48) and 6<z<10:
   mid=15.5 if x2==22 else 41
   for l,r,L,R in [(x1-out,mid-5.6,y1-out,y2+out),(mid+5.6,x2+out,y1-out,y2+out),(mid-5.6,mid+5.6,y1-out,-5.6),(mid-5.6,mid+5.6,5.6,y2+out)]:
    if x2==22 and l==x1-out:
     for a1,a2 in [(L,-3.3),(3.3,R)]:b((l+r)/2,(a1+a2)/2,z,r-l,a2-a1,h)
     continue
    b((l+r)/2,(L+R)/2,z,r-l,R-L,h)
  else:b(x,y,z,w+out*2,d+out*2,h+(.006*(1+cols_id) if z>1.5 else 0))
 for z,o,h in [(.18,.85,.42),(.6,.65,.65),(1.25,.93,.23),(1.48,.76,.30)]:slab(z,o,h)
 for upper,z,h in [(False,1.78,4.95),(True,7.93,2.46)]:
  for i in range(n+1):
   for j in range(m+1):
    X=x1+i*w/n;Y=y1+j*d/m
    if i in [0,n] or j in [0,m]:
     key=round(X,2),round(Y,2),z
     if key not in cols:column(X,Y,z,h,upper);cols.add(key)
    if i<n and j in [0,m]:arch(X+w/n/2,Y,w/n,z,h,0)
    if j<m and i in [0,n]:arch(X,Y+d/m/2,d/m,z,h,90)
  for dz,o,a in [(0,.92,.15),(.15,1.02,.18),(.33,.75,.2),(.53,.56,.15),(.68,.71,.12)]:slab(z+h+dz,o,a)
 slab(7.53,.35,.3);slab(7.83,.55,.1)
cols=set()
block(-9,22,-12.6,12.6,6,5)
block(22,48,-7,7,5,3)
block(48,56,-2.35,2.35,2,1)
for s in [-1,1]:
 block(22,31,10*s-2.5,10*s+2.5,1,1)
 roof(27,10*s,11.19,4,2.7,5)
 roof(16,9*s,11.19,4.5,3.6,6)
 block(48,50,s*4.675-2.325,s*4.675+2.325,1,1)
 roof(49.5,4.675*s,11.19,3.25,1.9,5)
roof(15.5,0,11.19,8,5.2,8)
roof(32,0,11.19,4.35,3.15,6)
roof(41,0,11.19,8,5.7,9)
for i in range(6):b(52,0,11.19+.44*i,9-i*.55,6.2-i*.76,.44)
urn(53,0,13.83,.48)
# Raised edge of upper balcony, projecting eaves and front gable
for s in [-1,1]:
 for x,y,w in [(35,7,26),(15,12.6,14),(25,12.5,6)]:
  b(x,s*y,7.93,w,.47,.43)
  b(x,s*y,8.36,w,.65,.14)
  b(x,s*y,8.5,w,.44,.09)
 for x,y,w in [(50,4.675,4.65),(31,10,5)]:
  b(x,y*s,7.93,.52,w,.41)
  b(x,y*s,8.34,.74,w,.15)
 b(53,2.35*s,7.93,6,.42,.42)
 b(53,2.35*s,8.35,6,.68,.15)
b(56,0,7.93,.52,4.7,.41)
b(56,0,8.34,.74,4.7,.15)
for z,w in [(7.16,1.3),(10.75,1.12)]:
 for i in range(4):
  b(56+w*.5-i*.13,0,z+i*.108,w-i*.2,6.8-i*.24,.11)
for i in range(5):
 b(56.2,0,11.26+i*.45,1,5.5-.94*i,.46)
b(56.85,0,11.32,.39,1.05,1.38)
urn(56.3,0,13.55,.38)
# Side hall behind the open front

for s in [-1,1]:b(16,8*s,1.78,10,.4,9.4)
def gallery(x,y):
 b(x,y,4.3,6.05,6.05,.5)
 turn(x,y,4.8,[(0,0),(2.45,0),(2.45,.18),(2.28,.26),(2.18,.82),(1.89,1.25),(1.51,1.62),(.93,1.92),(.41,2),(.4,2.13),(.14,2.19),(.05,2.46),(0,2.46)],24)
 for d in [-1,1]:
  if x==-17:pier(x+2.5*d,y)
  else:pier(x,y+2.5*d)
# Rectangular roof pieces. Record contact envelopes independently for audit.
import json
rects=[]
def span(name,x1,x2,y1,y2,s=1,top=4.91):
 a,bv=sorted((s*y1,s*y2))
 rects.append([name,x1,x2,a,bv,4.26,top])
 b((x1+x2)/2,(a+bv)/2,.18,x2-x1,bv-a,.69,"plinth")
 b((x1+x2)/2,(a+bv)/2,4.26,x2-x1,bv-a,top-4.26,'link')
def pier(x,y):
 turn(x,y,.87,[(0,0),(.48,0),(.48,.23),(.39,.31),(.37,.7),(.42,.78),(.32,.92),(.3,2.46),(.39,2.52),(.36,2.78),(.54,3.02),(.61,3.39),(0,3.39)],8)
for s in (-1,1):
 tag='N' if s==1 else 'S'
 span(tag+'Long',-20,107,48,54,s)
 b(43.5,54*s,.18,127,.5,4.16)
 for x in range(-17,107,6):
  if not (3<x<19 or 73<x<88):gallery(x,51*s)
 span(tag+'Back',-20,-14,10,51,s,4.95)
 for y in (14,20,26,32,38,44):gallery(-17,s*y)
 # Stepped shoulder pavilion and narrow link joining outer gallery to hall
 span(tag+'Shoulder',3,19,40,54,s,5.18)
 span(tag+'Neck',5,17,34,41,s,5.08)
 span(tag+'Arm',8,13,12.2,35,s,4.82)
 span(tag+'Porch',-10,10,13.3,20,s,4.87)
 for x in (8.5,12.5):
  for y in (15,21,27,33):pier(x,s*y)
 for x in (5,10,16):cap(x,s*51,5.18,1.8)
 for x in (75,86):cap(x,s*52,5.12,1.52)
 for x in (4,18,10):
  for y in (41,53):pier(x,y*s)
 for x in (-9,-3,3,9):pier(x,19*s)
 for x in (6,16):pier(x,s*35)
 span(tag+'Cross',73,88,44,55,s,5.12)
 for x in (74,87):
  for y in (45,53):pier(x,y*s)
 span(tag+'Turn',98,129,31,54,s,5.04)
 span(tag+'Return',96,104,31,39,s,5.32)
 b(113,43*s,.18,20,12,4.12)
 for x in (99,127):
  for y in (32,39,46,53):pier(x,y*s)
 for x in (102,108,114,120,126):cap(x,51*s,5.04,1.95)
 for y in (14,20,26,32):
  for x in (122,130):pier(x,y*s)
 for y in (20,26,32):cap(129,s*y,4.92,1.85)
 b(-12,s*8,.18,6,4,1.6)
 b(9.5,s*2.3,1.78,1,.6,5.8)
# Continuous east roof with clear floor beneath its centre
span('East',121,131,-35,35)
span('EastLip',129,134,-9,9,1,5.06)
for y in (-10,10,-6,6):
 for x in (122,130):pier(x,y)
span('RearLintel',-20,-14,-10.3,10.3,1,4.99)
for y in (-9,9,-5,5):
 for x in (-19,-15):pier(x,y)
# Side structure in southwest recess
b(1,-26,.18,8,10,3.9);b(1,-26,4.08,9,11,.45)
json.dump(rects,open('spans.json','w'))
# Backing below the stepped roofs
b(35,0,11.15,26,13,.24)
b(13,0,11.15,18,22,.26)
# Eastern court and floor under the covered approach.
pad(131,201,-55,55,.12)
pad(120,215,-7.7,7.7,.31,'threshold')
# VIP parking apron south of axis, no stalls or occupancy asserted
pad(139,182,-50,-8,.215,'vip')
pad(134,139,-45,-17,.225,'paving')
pad(132,161,8,54,.22,'garden')
pad(158,162,7.7,66,.30,'walk')
pad(116,162,65,69,.32,'walk')
# Continuous covered entrance, extending through the round junction
start=len(A)
b(156.5,0,4.57,52.7,16.4,.76,'cover')
for sign in (-1,1):
 b(163.7,sign*7.48,4.22,38,.58,.43,'cover')
 for x in [146,150,154,158,162,166,170,174,178,181]:
  y=sign*7.48
  b(x,y,.12,.7,.7,4.13)
  b(x,y,3.92,1.1,1.1,.33)
 for a in (45,65,85):
  x=132+14.6*cos(radians(a));y=sign*14.6*sin(radians(a))
  b(x,y,.12,.8,.8,4.5)
def crescent(r,R,z,h):
 pts=[(round(130+rad*cos(pi*i/64),5),round(rad*sin(pi*i/64),5)) for rad,ids in [(R,range(-32,33)),(r,range(32,-33,-1))] if rad for i in ids]
 emit('roundroof',0,0,z,f'extrude2d({pts},0,{h})')
crescent(0,17,4.51,.87)
crescent(10,16,5.38,3.25)
for i in range(15):
 w=3.05*sqrt(1-(i/15)**2)
 crescent(13-w,13+w,8.63+i*.166,.166)
for sign in (-1,1):
 b(130,13*sign,5.35,1.35,8,6.05)
 b(130,13*sign,11.4,1.65,8.4,.32)
for i in range(-6,7):
 t=i*pi/13
 x=130+15.93*cos(t);y=15.93*sin(t)
 emit('stone',x,y,7.26,'box(.83,1.45,3.8)',degrees(t))
 c(x,y,9.16,.91,.62,.64,12)
 c(x,y,9.8,.62,.08,.55,12)
exec(open('gate.py').read())
# Bhojanshala, across the north lane, two connected open yards
def wing(x1,x2,y1,y2,h):
 x=(x1+x2)/2;y=(y1+y2)/2
 b(x,y,-5,x2-x1,y2-y1,h+5,'context')
 b(x,y,h,x2-x1+.42,y2-y1+.42,.45,'roof')
for l,r,lo,hi,h in [(-16,31,97,153,7),(31,75,98,137,6)]:
 wing(l,r,lo,lo+10,h);wing(l,r,hi-10,hi,h)
 wing(l,l+9,lo+10,hi-10,h);wing(r-9,r,lo+10,hi-10,h)
wing(44,71,137,151,5)
# Curved parallel bands on the northeast approach. Use surface envelopes only.
for k in [-1,1]:
 pts=[(round(102+(105+k*6+side)*cos(t),4),round(5+(147+k*6+side)*sin(t),4)) for side,indices in [(4,range(33)),(-4,range(32,-1,-1))] for t in [pi*i/64 for i in indices]]
 emit('paving',0,0,0,f'extrude2d({pts},-2,.33)')
 pad(207+k*6-4,207+k*6+4,-59,5,.33)
 pad(77,102,152+k*6-4,152+k*6+4,.33)
pad(205.3,218,-7,7,.36)
b(9.5,0,7.58,1,5.2,.6)
baseEnd=len(A);exec(open('additions.py').read())
for name,parts in [('temple',A[:baseEnd]),('courtyard',A[baseEnd:altarStart])]:open(name+'.sculta','w').write(chr(10).join(parts)+chr(10))

for file in ['towers','landscape']:
 start=len(A);exec(open(file+'.py').read())
 open(file+'.sculta','w').write(chr(10).join(A[start:])+chr(10))
