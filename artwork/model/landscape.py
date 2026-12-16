import random
rand=random.Random(2026)
def bush(x,y,size=.58):
 for k in range(3):
  r=size*rand.uniform(.74,1)
  emit(rand.choice(['leaf','juniper','olive']),x+rand.uniform(-.2,.2),y+rand.uniform(-.2,.2),.29+size*(.64+k*.42),f'sphere(1,5) | scale({r},{r},{r*1.09})',rand.randint(0,359))
def tree(x,y,r):
 c(x,y,.21,.4,.21,r*1.6,9,'bark')
 for i in range(28):
  a=rand.uniform(0,2*pi);off=r*rand.random()**.52
  h=r*(1.3+.7*(1-off/r)+rand.uniform(-.31,.31))
  u=rand.uniform(.33,.61)*r
  emit(rand.choice(['leaf','juniper','canopy']),x+off*cos(a),y+off*sin(a),h,f'sphere(1,5) | scale({u},{u*.89},{u*.92})',rand.randint(0,359))
for s in [-1,1]:
 # Pale perimeter paving and checkerboard transverse promenade
 pad(25,56,*sorted([s*8.2,s*13.9]),.275,'marble')
 pad(55,61,*sorted([s*6.9,s*14.1]),.285,'marble')
 pad(56,76,*sorted([s*16,s*20]),.28,'paving')
 for j in range(41):
  for k in range(8):
   if (j+k)%2==0:b(76.5+k,s*(6.1+j),.29,.98,.98,.02,'check')
 for x in range(22,74,3):bush(x,s*45.1,.64)
 for x in range(100,121,3):bush(x,s*29.7,.66)
 for y in range(7,44,2):
  bush(85,s*y,rand.uniform(.44,.68))
  if y<29:bush(119.8,s*y,.52)
  if y not in (15,17,19,21):bush(75,s*y,.42)
 for x in range(56,75,2):
  bush(x,s*14.1,.47);bush(x,s*21.35,.48)
 for y in range(21,45,3):bush(21,s*y,.63)
 for x in range(22,54,3):bush(x,s*14.72,.62)
 for x,y,r in [(3,21,5.45),(27,20,3.28),(48,20,4.56)]:tree(x,s*y,r)
 # Galerie frieze and shadowed grilles on the rear wall
 for x in range(22,72,6):
  b(x,53.62*s,1.62,2.76,.36,1.94,'wood')
  for j in range(9):b(x+(j-4)*.3,s*53.4,1.66,.052,.1,1.83,'trim')
  for z in [1.57,3.56]:b(x,53.46*s,z,3.22,.5,.12,'trim')
  for u in [-1,1]:
   b(x+u*1.48,s*53.47,1.65,.17,.36,1.95,'sand')
  for j in range(12):
   t=(j+.5)*pi/12
   b(x+1.42*cos(t),s*53.43,3.5+.61*sin(t),.38,.4,.21,'trim')
 for x in range(22,72,6):
  b(x,48.12*s,4.05,6,.53,.25,'sand')
  for z in (4.33,4.58,4.78):b(x,s*47.89,z,6,.24,.09,'trim')
  for j in range(9):c(x-2.7+.67*j,47.95*s,4.94,.179,.05,.29,8,'stone')
 # Lighting masts beside the two shrines
 x=65;y=24*s
 c(x,y,.18,.18,.091,12.3,12,'rail')
 for i in range(10):
  t=pi*i/5
  rect('rail',x+.75*cos(t),y+.75*sin(t),12.37,.6,.39,.28,i*36)
  rect('joint',x+.76*cos(t),y+.76*sin(t),12.35,.56,.38,.03,i*36)
 c(x,y,12.22,.64,.64,.15,16,'rail')
# White apron reaching central steps, low side annex
pad(60,66,-7,7,.295,'marble')
b(46,11.5,.28,10,6,3.44,'sand')
b(46,11.5,3.72,10.6,6.58,.36,'terrace')
for y in [9.6,11.5,13.4]:
 b(51.08,y,.29,.21,1.46,2.6,'wood')
 arch(51.21,y,1.62,.3,2.83,90)
# Shallow arched jali heads behind the front pier line
for s in (-1,1):
 for x in range(22,72,6):
  P=[(round(1.41*cos(i*pi/28),5),round(.66*sin(i*pi/28),5)) for i in range(29)]
  emit('wood',x,53.56*s,3.49,f'extrude2d({P},-.11,.11) | rotate(90,0,0)')
  for j in range(9):b(x+(j-4)*.3,s*53.39,3.46,.052,.105,.65*sqrt(1-((j-4)*.3/1.41)**2),'trim')
# Narrow planting along the front court edges and the broad side of the eastern gallery
for s in (-1,1):
 for x in range(87,119,3):bush(x,6.32*s,.36)
 for y in range(9,28,2):bush(120.05,s*y,.35)
