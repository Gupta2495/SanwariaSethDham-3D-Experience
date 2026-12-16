# East gate. Local Y runs across the facade, +X points outside.

def panel(x,y,z,pts,d,k='stone'):
 p=[(round(a,5),round(b1,5)) for a,b1 in pts]
 emit(k,x,y,z,f'extrude2d({p},0,{d}) | rotate(90,0,0)',90)
def bar(x,y1,z1,y2,z2,t,k='grille'):
 l=hypot(y2-y1,z2-z1)
 u=(z2-z1)/l*t/2;v=(y1-y2)/l*t/2
 panel(x,0,0,[(y1+u,z1+v),(y2+u,z2+v),(y2-u,z2-v),(y1-u,z1-v)],t,k)
def band(x,y,z,r,h,t,a=0,end=pi,k='grille'):
 def pt(q,i):
  ang=a+(end-a)*i/60
  return ((r+q)*cos(ang),(h+q)*sin(ang))
 panel(x,y,z,[pt(0,i) for i in range(61)]+[pt(t,i) for i in range(60,-1,-1)],t,k)
def scallop(x,y,z,w,h,top,d,count):
 p=[]
 for i in range(8*count+1):
  a=pi*(1-i/(8*count))
  sc=1-.045*abs(cos(count*a))
  p.append((w*.5*cos(a),h*sin(a)*sc))
 panel(x,y,z,p+[(w/2,top),(-w/2,top)],d)
def balcony(x,y,z,r):
 # Projecting bay with recessed cusp, carved bracket mass and hood
 b(x-.55*r,y,z,1.1*r,2*r,2.28*r)
 for s in [-1,1]:
  b(x+.31*r,y+s*.78*r,z+.54*r,.69*r,.4*r,1.61*r)
  c(x+.72*r,y+s*.85*r,z+.58*r,.12*r,.1*r,1.54*r,8)
 scallop(x,y,z+1.49*r,1.2*r,.55*r,.74*r,.68*r,5)
 for j in range(4):b(x+.13*r,y,z+(.1*j)*r,(.54+.24*j)*r,(.68+.39*j)*r,.11*r)
 b(x+.3*r,y,z+.4*r,1.16*r,1.92*r,.28*r)
 for i in range(-6,7):b(x+.89*r,y+.13*i*r,z+.42*r,.06*r,.045*r,.23*r)
 b(x+.3*r,y,z+.67*r,1.24*r,2*r,.08*r)
 b(x+.02*r,y,z+2.16*r,2.3*r,2.4*r,.13*r)
 c(x+.43*r,y,z+2.29*r,.58*r,.2*r,.24*r,16)
def turret(x,y,z,w,h):
 b(x,y,z,w,w,h)
 for side in [-1,1]:
  xx=x+w*.46;yy=y+side*w*.43
  turn(xx,yy,z,[(0,0),(.29,0),(.29,.35),(.19,.48),(.15,h-.45),(.32,h-.25),(.32,h),(0,h)],8)
 balcony(x+w*.5,y,z,.415*h)
 for i in range(3):b(x,y,z+h+i*.1,w+.26*i,w+.26*i,.11)
 c(x,y,z+h+.31,w*.49,w*.45,.19,24)
 c(x,y,z+h+.5,w*.45,w*.34,.19,24)
 c(x,y,z+h+.69,w*.34,.19,.21,24)
 urn(x,y,z+h+.9,.14)
# Common landing and three flights. Heights are model estimates.
b(188,0,0,11.5,20.4,1.75,'deck')
b(195.375,0,0,3.25,22,1.75,'deck')
b(200,0,-.1,10.6,64,.46,'apron')
for i in range(10):
 b(182.06-.38*i,0,0,.38,20.4,1.75-.144*i,'stair')
 for mid,width in [(0,10),(-8,6),(8,6)]:
  top=1.75-.139*i
  b(197.18+.36*i,mid,0,.36,width,top,'stair')
  b(197.36+.36*i,mid,top-.042,.055,width,.042,'edge')
for sign in (-1,1):
 # sloping rails at the flight boundaries
 for y in [sign*5,sign*10.94]:
  for i in range(4):
   b(197.34+1.08*i,y,1.71-.417*i,.071,.071,1.02,'rail')
  for h in (.51,.97):
   emit('rail',198.96,y,1.75+h-.6255,'box(3.59,.063,.063) | rotate(0,21.112,0)')
 # Both side approaches are provisional, with a level pause halfway.
 for a,d,z,w in [(11,19.34,1.75,1.055),(19.34,21.14,1.055,1.055),(21.14,29.48,1.055,.36)]:
  pts=[(sign*a,0),(sign*d,0),(sign*d,w),(sign*a,z)]
  panel(194.85,0,0,pts[::sign],2.15,'ramp')
  for x in (194.93,196.86):
   for h in (.12,.57,.96):bar(x,sign*a,z+h,sign*d,w+h,.064,'rail')
   n=ceil((d-a)/1.5)
   for j in range(n):
    b(x+.032,sign*(a+(d-a)*j/n),z+(w-z)*j/n-.02,.072,.072,1.02,'rail')
 for x in (194.962,196.892):b(x,sign*29.48,.34,.072,.072,1.02,'rail')
for s in [-1,1]:
 y=s*4.55
 b(188,y,1.75,11.5,2.7,9.16)
 b(193.82,y,1.75,.88,2.36,9.16)
 for j in range(6):
  b(194.24,y,1.75+j*.15,.55-.05*j,2.43-.06*j,.15)
 for d in [-1,1]:
  xx=194.44;yy=y+.89*d
  turn(xx,yy,2.65,[(0,0),(.22,0),(.22,.22),(.14,.3),(.13,2.39),(.21,2.53),(.21,2.83),(0,2.83)],8)
  for i in range(5):b(194.36,yy,2.87+i*.52,.4,.4,.09)
 b(194.22,y,5.48,.54,2.12,.95)
 for i in range(13):
  w=.16+.08*(i%3)+.16*(i in (1,5,10,12))
  b(194.23,y,6.43+i*.302,w*2,2.22+w,.302)
 b(193.5,y,10.35,3.1,2.92,.22)
 b(193.5,y,10.57,3.37,3.16,.17)
 b(193.5,y,10.74,2.51,2.51,.6)
 turret(193.01,y,11.34,2.24,2.44)
 # Lower side portal and wing, repeated across the axis provisionally
 b(188,s*18.95,.12,10,17.5,5.55)
 b(188,s*23,.12,13,12,5.4)
 b(188,s*23,5.52,13.45,12.4,.48)
 b(188,s*8.04,5.08,11.5,4.42,1.11)
 for j in range(3):b(188,s*14.5,5.66+.24*j,11.8+.25*j,17.6,.24)
 for xx in [183,193.45]:
  for yy in (6.25,9.78):
   c(xx,yy*s,.36,.33,.25,4.43,8);b(xx,yy*s,4.79,.83,.83,.3)
 # Pointed side openings from the supplied low-angle view
 for face in (193.34,182.51):
  pts=[(i*.09,1.28*(1-abs(i)/20)-.09*abs(sin(pi*i/4))) for i in range(-20,21)]
  panel(face,s*8.015,3.68,pts+[(1.8,1.46),(-1.8,1.46)],.46)
 turret(191.9,10.6*s,6.38,2.6,2.65)
 turret(190,20.1*s,6.38,2.6,2.65)
 for yy in (12.9,16.1):
  b(193.06,s*yy,1,.17,1.63,2.98,'screen')
  for j in range(9):b(193.17,s*yy+.17*(j-4),1,.08,.05,3)
  for j in range(15):b(193.17,s*yy,1+j*.2,.1,1.7,.049)
  b(193.15,s*yy,4,.42,1.98,.26)
# Scalloped portal tunnel and broad cornice
scallop(182.25,0,6.85,6.4,3.1,4.06,11.5,17)
band(193.76,0,6.85,3.2,3.12,.13,k='stone')
for i in range(4):b(188,0,10.87+i*.205,12.15+.2*i,11.9+.13*i,.205)
for s in [-1,1]:
 turret(190.4,1.79*s,11.69,1.64,2.27)
turret(192.55,0,11.69,2.7,2.95)
# Closed grille, radial fan and blank transverse rail
X=193.48
b(X,0,1.75,.13,6.4,1.21,'grille')
for i in range(-16,17):b(X,i*.195,2.95,.055,.044,3.52,'grille')
for y in (-3.13,-1.93,0,1.93,3.13):b(X+.05,y,1.75,.13,.11,4.71,'grille')
for z,h in [(1.75,.14),(2.9,.15),(4.66,.07),(6.46,.39)]:b(X+.07,0,z,.17,6.4,h,'grille')
band(X+.1,0,4.58,1.9,1.79,.085)
for r in (.85,2.66,2.81):band(X+.04,0,6.85,r,r*.976,.039)
for i in range(33):
 t=pi*i/32
 bar(X,0,6.85,3.17*cos(t),6.85+2.98*sin(t),.034)
bar(X+.09,0,6.83,0,9.82,.115)
open('entrance.sculta','w').write('\n'.join(A[start:])+'\n')
