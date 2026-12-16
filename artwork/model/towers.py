# Four stepped faces and four carved corner strips, measured by relative silhouette.
def peak(x,y,z,r,h):
 main=r>5
 N=15 if main else 10
 step=h/N
 def R(j):
  t=j/N
  return r*(1-.129*t-.332*t*t)
 for i in range(N):
  a=R(i);d=R(i+1);v=z+i*step
  c(x,y,v,a*.993,d*.993,step,8,'joint')
  c(x,y,v,a,d,step*.955,8,'sand')
  for j in range(8):
   angle=j*45;t=radians(angle)
   def part(k,ra,off,w,dep,base,height):
    emit(k,x+ra*cos(t)-off*sin(t),y+ra*sin(t)+off*cos(t),base+height/2,f'box({dep},{w},{height})',angle)
   def facet(k,scale,width):
    pts=[(round(m,5),round(n,5)) for m,n in [(a*.80,0),(a*scale,0),(d*scale,step*.951),(d*.80,step*.951)]]
    emit(k,x,y,v,f'extrude2d({pts},{-a*width/2},{a*width/2}) | rotate(90,0,0)',angle)
   if j%2==0:
    for k,s,w in [('rib',.968,.785),('sand',1.016,.68),('stone',1.056,.47),('sand',1.095,.32)]:facet(k,s,w)
    if main and i<9:
     for sign in [-1,1]:
      ra=a*1.03;off=sign*a*.285
      part('rib',ra,off,.91,.72,v,step*.962)
      part('stone',ra+.33,off,.62,.36,v,step*.92)
      part('trim',ra+.41,off,.64,.29,v+.10,.108)
      if i==8:
       X=x+(ra+.18)*cos(t)-off*sin(t);Y=y+(ra+.18)*sin(t)+off*cos(t)
       turn(X,Y,v+step,[(0,0),(.64,0),(.65,.18),(.48,.23),(.55,.46),(.42,.68),(.12,.94),(.02,1.26),(0,1.26)],12,'sand')
   else:
    facet('rib',.984,.41);facet('sand',1.018,.29);facet('stone',1.048,.185)
    if main:
     mid=(a+d)*.524
     for side in [-1,1]:
      part('trim',mid,side*a*.088,.067,.15,v,.953*step)
     for k in range(5):
      u=(k-2)*.032
      part('boss',mid+.022,u*a,a*.027,.16,v+.19,step*(.31-.067*abs(k-2)))
     part('trim',mid,0,.184*a,.22,v+.075,.107)
  if i in (0,N-1):c(x,y,v,a*1.105,a*1.096,step*.17,8,'rib')
 v=z+h
 for p,q,u,k in [(.57,.62,.026,'stone'),(.62,.59,.04,'rib'),(.59,.55,.021,'trim'),(.55,.43,.069,'gold'),(.43,.23,.043,'gold')]:
  c(x,y,v,r*p,r*q,r*u,8,k);v+=r*u
 turn(x,y,v,[(a*r,b*r) for a,b in [(0,0),(.19,0),(.19,.04),(.125,.065),(.16,.093),(.147,.16),(.088,.25),(.027,.36),(.009,.416),(0,.416)]],32,'gold')
 # Narrow maintenance rail at the crown
 for j in range(8):
  t=j*pi/4
  for u in [.078,.136]:
   emit('screen',x+r*.584*cos(t),y+r*.584*sin(t),z+h+r*u,f'box(.036,{r*.486},.033)',45*j)
  for o in [-.24,0]:
   c(x+r*(.584*cos(t)-o*sin(t)),y+r*(.584*sin(t)+o*cos(t)),z+h+.02,.023,.023,r*.143,6,'screen')
peak(0,0,12.25,7.85,21.65)
for sign in [-1,1]:peak(5.2,sign*12,12.25,2.90,9.4)
c(.2,-1.75,34.7,.083,.056,7.22,10,'brass')
b(.2,-1.75,41.88,.91,1.52,.14,'gold')
emit('flag',.2,-1.75,40.1,'extrude2d([(0,0),(1.3,-.35),(2.85,-.24),(2.36,-.74),(1.29,-.96),(.64,-.81),(.27,-1.94)],-.035,.035) | rotate(90,0,0)',-90)
# Repeated small stepped details on the mandap crowns
for x,r,h,count in [(15.5,8,5.2,8),(41,8,5.7,9),(32,4.35,3.15,6)]:
 for i in range(count-1):
  rr=r*(1-.87*(i+.43)/count)*.91
  m=max(1,int(rr*.97))
  for j in range(8):
   t=j*pi/4
   for k in range(m):
    off=rr*.765*((k+.5)/m-.5)
    xx=x+rr*cos(t)-off*sin(t);yy=rr*sin(t)+off*cos(t)
    emit('boss',xx,yy,11.19+(i+.44)*h/count,f'cone({.29 if x!=41 else .18},.085,{h/count*.85},8)',j*45)
