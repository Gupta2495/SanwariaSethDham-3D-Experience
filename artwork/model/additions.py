# All positions in local metres, X along the arrival axis.
def rect(k,x,y,z,w,d,h,a=0):
 emit(k,x,y,z+h/2,f'box({w},{d},{h})',a)
def ring(k,x,y,z,r,t,h):
 turn(x,y,z,[(r-t,0),(r,0),(r,h),(r-t,h),(r-t,0)],48,k)
def petal(k,x,y,z,r,n,scale=1):
 for i in range(n):
  t=i*2*pi/n
  emit(k,x+r*cos(t),y+r*sin(t),z,f'sphere(1,6) | scale({min(.42*r,.47)},{min(.19*r,min(2*r/n,.17))},{scale*.04})',degrees(t))
def bead(k,x,y,z,w,d,h,t=0):
 emit(k,x,y,z,f'sphere(1,8) | scale({w},{d},{h}) | rotate({t},0,0)')
def bloom(x,y,z,r,k='gold'):
 for i in range(8):
  t=i*pi/4
  bead(k,x,y+r*.6*cos(t),z+r*.6*sin(t),.027,.43*r,.17*r,45*i)
 bead('brass',x+.02,y,z,.05,.27*r,.27*r)
def frame(x,y,z,w,h,t,k):
 for s in [-1,1]:
  b(x,y+s*w/2,z,t,t,h,k);b(x,y,z+h/2+s*h/2-t/2,t,w,t,k)
def fence(x,y,z,length,along=True):
 for a in [.38,.68,.98]:
  b(x,y,z+a,length if along else .048,.048 if along else length,.046,'rail')
 for i in range(1+ceil(length/2)):
  v=length*(i/ceil(length/2)-.5)
  b(x+v*along,y+v*(not along),z,.071,.071,1.07,'rail')
# Diamond lawn, stone edges and planted borders
for a,d in [(65.9,121)]:
 for i in range(ceil((d-a)/.6)):
  for j in range(-7,8):
   if (i+j)%2==0 and a+.6+i*.6<d-.5:rect('tile',a+.6+i*.6,.60*j,.255,.68,.68,.039,45)
 for s in [-1,1]:
  for l,u in [(66,76),(84,121)]:b((l+u)/2,s*5,.18,u-l,.78,.43,'plinth')
  for l,u in [(66,76),(84,121)]:fence((l+u)/2,s*5.32,.61,u-l)
  for j in range(int((d-a)/2)):
   x=a+1+2*j;y=s*4.91
   if 76<x<84:continue
   c(x,y,.61,.15,.24,.35,10,'pot')
   c(x,y,.93,.26,.26,.07,12,'pot')
   bead('leaf',x,y,1.24,.29,.3,.42)
for s in (-1,1):
 # Garden shrines with rear cell and separate porch
 y=18*s
 b(59,y,.31,10,6.6,.74,'marble')
 for i in range(5): b(64.2+.36*i,y,.24,.36,4.6,.81-.16*i,'marble')
 b(56.3,y,1.05,4.6,5,4.05)
 for i in range(6):b(56.3,y,1.05+i*.67,4.84,5.28,.12)
 roof(56.3,y,5.1,3.1,3.56,8)
 for x in (59.05,62.75):
  for j in [-1,1]:column(x,y+j*2.04,1.05,3.9,True)
 b(61,y,4.95,5.4,5.87,.42)
 roof(61,y,5.37,2.92,1.96,6)
 petal('ivory',61,y,4.92,.97,12)
 b(58.67,y,1.05,.14,1.92,2.74,'wood')
 frame(58.76,y,1.05,2.1,2.95,.2,'ivory')
 b(58.76,y,1.05,.055,.04,2.74,'brass')
 for j in range(-4,5):b(58.78,y+j*.11,2.86,.06,.035,.56-.018*j*j,'rail')
 for x in range(0,127,4):
  b(x,s*48.04,.3,4,.19,.41,'stone')
  b(x,s*48,.71,4,.31,.16,'ivory')
 for i in range(4):
  b(80,s*(44-.18-.35*i),.28,.35+5.6,.35,.59-.147*i,'plinth')
  b(121-.18-.35*i,s*2.5,.25,.35,5,.62-.15*i,'plinth')
# Main doorway
for s in [-1,1]:
 for j in range(4):b(9.04+j*.1,s*(2.06+j*.13),1.78,.14,.14,5.7,'silver' if j%2 else 'ivory')
for j in range(4):b(9.22,0,7.12+j*.13,.61,5.18+j*.15,.12,'silver' if j%2 else 'gold')
# Two double-height mandaps
for X in (15.5,41):
 main=X<20
 k='gold' if main else 'stone'
 b(X,0,1.81,12.4,12.5,.04,'marble')
 for i in range(12):
  t=(i+.5)*pi/6
  x=X+5.65*cos(t);y=5.65*sin(t)
  turn(x,y,1.85,[(0,0),(.49,0),(.49,.4),(.39,.47),(.42,.62),(.33,.8),(.31,2.46),(.4,2.67),(.38,2.85),(.5,3),(.43,3.3),(.64,3.62),(0,3.62)],12,'ivory')
  for j in (1,1.31,2.53,2.75,3.03,3.32):
   c(x,y,1.85+j,.44,.42,.13,12,k)
  c(x,y,4.97,.52,.63,.51,12,k)
  c(x,y,7.17,.27,.26,2.01,12,'ivory')
  t=i*pi/6
  x=X+5.46*cos(t);y=5.46*sin(t)
  for Z,H,K in [(4.5,1.6,k),(8.3,1.37,'ivory')]:
   pts=[(j*.075,(1-(j/20)**2)**.5*.94-.115*abs(sin(j*pi/5))) for j in range(-20,21)]
   pts += [(1.5,H),(-1.5,H)]
   pts=[(round(a,5),round(v,5)) for a,v in pts]
   emit(K,x,y,Z,f'extrude2d({pts},-.31,.31) | rotate(90,0,0)',i*30+90)
  for z,h,w,K in [(6.1,.21,.86,k),(6.31,.16,.96,'brass' if main else 'ivory'),(6.47,.87,.62,'ivory'),(7.34,.16,.75,'ivory'),(9.66,.45,1.26,'ivory')]:
   rect(K,x,y,z,w,3.02,h,i*30)
  for j in range(-3,4):
   rect('ivory',x-.33*cos(t)-.39*j*sin(t),y-.33*sin(t)+.39*j*cos(t),6.49,.14,.105,.84,i*30)
  if not main:
   for j in range(-4,5):
    for d in [-1,1]:
     emit('ivory',x-.12*cos(t)-j*.253*sin(t),y-.12*sin(t)+j*.253*cos(t),7.99,f'box(.055,.053,1.4) | rotate({d*39},0,0)',i*30)
 for i in range(14):
  r=5.53-i*.379;z=8.92+.108*i
  ring('ivory',X,0,z,r,.41,10.49-z)
  ring(k if i%4==0 else 'ivory',X,0,z-.052,r,.092,.067)
  if i in (2,6,10):petal('ivory',X,0,z-.078,r-.21,48,2)
 c(X,0,9.59,.16,.56,.85,32,k)
 for j in range(3):
  ring('inlay',X,0,1.851,1.18+j*.61,.05,.012)
  petal('rose' if j%2 else 'inlay',X,0,1.867,.55+j*.51,12+j*6,.27)
 for j in [-1,1]:
  for a in (2.58,2.78,4.65):
   b(X+a*j,0,1.852,.056,2*a,.013,'inlay');b(X,j*a,1.852,2*a,.056,.013,'inlay')
  if main:
   for z in (2,2.54,2.91):b(X,j*1.85,z,9.22,.062,.062,'brass')
   for u in range(-22,23):b(X+u*.2,j*1.85,1.85,.04,.04,1.11,'brass')
   for u in range(-10,11):emit('brass',X+u*.4,j*1.85,2.26,'box(.28,.055,.28) | rotate(0,45,0)')
   b(18.2,j*2.76,1.85,1.28,.62,.71,'pot')
   b(18.2,j*2.76,2.56,1.35,.69,.06,'brass')
  else:b(X,j*5.97,1.85,7.4,.59,.46)
# Enclosed sanctum, empty niche, no figurative decoration
for s in [-1,1]:
 for j in range(12):bloom(9.56,2.38*s,2.04+.414*j,.168,"silver")
for j in range(-5,6):bloom(9.57,j*.412,7.38,.17)
altarStart=len(A)
b(5,0,1.79,8,6.6,.06,'marble')
b(1.06,0,1.85,.12,6.6,5.73,'brass')
for sign in [-1,1]:
 b(5,sign*3.28,1.85,8,.04,5.73,'ivory')
 b(1.42,sign*2.97,1.85,.63,.59,5.39,'gold')
 for i in range(9):b(1.42,sign*2.97,2+i*.58,.72,.67,.1,'brass')
 b(1.78,sign*2.38,1.85,1.44,1.76,1.02,'gold')
 frame(2.51,sign*2.36,1.93,1.38,.84,.05,'brass')
 for i in range(9):bloom(1.22,sign*2.38,3.12+.43*i,.184)
for i,w in enumerate((5.54,5.32,4.15,3.97)):
 frame(1.21,0,2.68,w,4.21-i*.09,.104,'gold')
for j in range(-5,6):bloom(1.24,j*.34,6.29,.15)
for s in [-1,1]:
 for j in range(48):
  a=j*pi/12
  bead('gold',1.19,s*(1.72+.131*sin(a)),3.14+j*.062,.06,.056,.09,20*sin(a))
 for j in range(6):bloom(1.21,1.49*s,3.43+j*.39,.135)
# Fabric inset behind the scalloped frame
panel(1.24,0,0,[(-1.14,2.9),(1.14,2.9)]+[(1.14*cos(pi*i/48),4.27+1.08*sin(pi*i/48)) for i in range(49)],.055,'fabric')
for s in [-1,1]:
 for i in range(3):b(1.38,s*(1.16+.103*i),3,.27,.092,1.31,'gold' if i!=1 else 'brass')
 for z in (3.04,3.29,4.15,4.25):b(1.45,s*1.25,z,.34,.43,.088,'gold')
 for i in range(6):b(1.4,s*1.61,4.78+.055*i,.39,.81-i*.07,.054,'gold')
 bead('gold',1.41,s*1.61,5.29,.26,.26,.27)
 c(1.41,s*1.61,5.49,.13,.017,.32,12,'brass')
for j in range(4):
 r=1.15+.087*j
 band(1.36+j*.035,0,4.25,r,r*.93,.087,k='brass' if j==1 else 'gold')
for i in range(17):
 t=(i+.5)*pi/17
 bead('gold',1.443,1.145*cos(t),4.25+1.08*sin(t),.093,.113,.11)
for j in range(-7,8):
 bead('gold',1.42,.137*j,5.68-.004*j*j,.26,.175,.29-.002*j*j)
for j in [-1,0,1]:
 c(1.42,j*.23,5.93,.081,.013,.31,16,'gold')
for j in range(3):
 c(1.72,0,5.08+j*.106,.16+.041*j,.07,.107,20,'gold')
c(1.72,0,5.37,.022,.022,.27,12,'brass')
# Twin metal reliefs on the stepped pedestal
b(2.07,0,1.85,1.94,3.24,1.04,'silver')
for i in range(3):
 b(2.07-.145*i,0,2.85+i*.21,2.09-.29*i,3.47-.24*i,.09,'silver')
 b(1.97-.145*i,0,2.94+i*.21,1.81-.29*i,3.13-.24*i,.13,'silver')
for s in [-1,1]:
 frame(3.064,s*.786,1.94,1.46,.818,.08,'silver')
 y=s*.786
 bead('silver',3.065,y,2.33,.084,.35,.174)
 bead('silver',3.08,y-.34*s,2.47,.071,.111,.123)
 for d in [-1,1]:
  bar(3.071,y+d*.215,2.26,y+d*.26,2.067,.049,'silver')
  bar(3.08,y-s*.34,2.526,y-s*.34+d*.082,2.66,.026,'silver')
 bar(3.08,y+s*.276,2.4,y+s*.48,2.22,.036,'silver')
# Recessed silver chhat, stepped fascias and floral medallion
b(5,0,7.48,8,6.6,.11,'silver')
for i in range(5):
 for s in [-1,1]:
  b(5,s*(3.16-i*.148),6.81+i*.126,8,.23,.145,'silver')
  b(5+s*(3.87-i*.148),0,6.81+i*.126,.23,6.6,.145,'silver')
for j in range(-6,7):bloom(1.39,.42*j,7.077,.174,'silver')
for r in [.65,1.34,1.47,2.19]:ring('silver',5,0,7.34,r,.085,.15)
petal('silver',5,0,7.34,1.18,16,3)
for j in range(20):
 t=pi*j/10
 emit("silver",5+1.85*cos(t),1.85*sin(t),7.395,"sphere(1,6) | scale(.28,.14,.104)",18*j)
for sign in [-1,1]:
 for j in range(19):bloom(1.29,sign*2.64,3.03+.197*j,.086)
open('sanctum.sculta','w').write('\n'.join(A[altarStart:])+'\n')
