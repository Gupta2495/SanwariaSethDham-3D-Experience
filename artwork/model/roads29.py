# Included by town28.py. Continuous carriageways: smoothed centre lines, mitred segments, main roads first, no overlaps.
# Writes web/roads.json: p = x,y; s = metres along; t = metres across; h = half width; f = triangles; e = outer edges; g = dusty verge; l = centre lines.
from shapely.ops import triangulate
from shapely import constrained_delaunay_triangles as cdt
def smooth(P,cut=11):
 o=[P[0]]
 for a,b,c in zip(P,P[1:],P[2:]):
  u,v=math.dist(a,b),math.dist(b,c)
  if min(u,v)<.8:o.append(b);continue
  k=min(cut,u*.45,v*.45);A=[b[i]+(a[i]-b[i])*k/u for i in(0,1)];B=[b[i]+(c[i]-b[i])*k/v for i in(0,1)]
  turn=abs((math.degrees(math.atan2(c[1]-b[1],c[0]-b[0])-math.atan2(b[1]-a[1],b[0]-a[0]))+180)%360-180);n=max(1,min(8,int(turn/7)))
  o+=[tuple(A[i]*(1-t)**2+2*b[i]*t*(1-t)+B[i]*t*t for i in(0,1)) for t in [j/n for j in range(n+1)]]
 return o+[P[-1]]
def off(P,d):return list(LineString(P).parallel_offset(abs(d),'left' if d>0 else 'right',join_style=1).coords)
up=(_u[0],_u[1]);nrm=(-up[1],up[0]);pk=lambda k:(PK[0][0]+up[0]*k+nrm[0]*7,PK[0][1]+up[1]*k+nrm[1]*7)
LN=[(19,[pk(-8),pk(_n+17)])]
appmap=[tuple(p) for p in APP.coords];_a,_b=appmap[-2:];_l=math.dist(_a,_b);appmap[-1]=(_b[0]+(_b[0]-_a[0])/_l*9,_b[1]+(_b[1]-_a[1])/_l*9)
for d in(-7.8,7.8):LN.append((8.6,off(appmap,d)))
for d in(-6,6):LN.append((11.8,off([(-242,139),(-56,109.8),(-18,99)],d)))
LN+=[(H['roads'][k],[tuple(p) for p in H[k]]) for k in('R_nd','R_sg','R_back','R_sw')]+[(6.6,BACK)]
LN.append((7,[(30,-247),(28.5,-262),(24,-296)]))
LN.insert(1,(11,[(91,92),(99,118),(106,146),(113,176),(118,196)]))   # east of Yashoda Vihar, from the plaza to the parking road
cover=unary_union([Polygon([(80,90),(96,86),(130,192),(104,200)]),LineString(PK).buffer(24,cap_style=2),APP.buffer(24),LineString([(-233,140),(-25,103)]).buffer(14)])
order={'tertiary':0,'unclassified':1}
for cls,pts in sorted(D['roads'],key=lambda r:order.get(r[0],2)):
 g=LineString(pts)
 if g.length<3:continue
 g=g.difference(cover)
 for q in getattr(g,'geoms',[g]):
  if q.length>4:LN.append(({'tertiary':9,'unclassified':7.2,'service':5}.get(cls,5.2),list(q.coords)))
block=unary_union([loc([(-21.6,-57),(-21.6,57),(133,57),(133,18),(199,18),(199,-18),(133,-18),(133,-57)]),yash.buffer(.3),Polygon(H['plaza'])]+([PARK] if PARK else []))
done=Polygon();V={k:[] for k in'psthf'};area=[];count_=0
def tri(poly,o,u,s0,h):
 global count_
 for g in getattr(poly,'geoms',[poly]):
  if g.geom_type!='Polygon' or g.area<.02:continue
  for t in cdt(g).geoms:
   if not g.contains(t.representative_point()):continue
   if g.intersection(t).area<.995*t.area:
    t=g.intersection(t)
    if t.geom_type!='Polygon':continue
    if len(t.exterior.coords)>4:
     c=t.convex_hull
     pts=list(c.exterior.coords)[:-1];ts=[(pts[0],pts[i],pts[i+1]) for i in range(1,len(pts)-1)]
    else:ts=[list(t.exterior.coords)[:3]]
   else:ts=[list(t.exterior.coords)[:3]]
   for q in ts:
    if (q[1][0]-q[0][0])*(q[2][1]-q[0][1])-(q[1][1]-q[0][1])*(q[2][0]-q[0][0])<0:q=q[::-1]
    for x,y in q:
     V['p']+=[round(x+SHIFT[0],2),round(y+SHIFT[1],2)];V['s'].append(round(s0+(x-o[0])*u[0]+(y-o[1])*u[1],2));V['t'].append(round(-(x-o[0])*u[1]+(y-o[1])*u[0],2));V['h'].append(h)
ends=[]
for w,P in LN:ends+=[P[0],P[-1]]
centre=[]
for i,(w,P) in enumerate(LN):
 P=smooth([tuple(p[:2]) for p in P]);h=w/2;s=i*137.
 P=[p for k,p in enumerate(P) if k==0 or math.dist(p,P[k-1])>.05]
 centre.append([w,[round(c,2) for p in P for c in(p[0]+SHIFT[0],p[1]+SHIFT[1])]])
 mine=[]
 dirs=[((b[0]-a[0])/math.dist(a,b),(b[1]-a[1])/math.dist(a,b)) for a,b in zip(P,P[1:])]
 def mitre(k):   # left offset vector at vertex k
  if k==0 or k==len(P)-1:u=dirs[0 if k==0 else -1];return(-u[1]*h,u[0]*h)
  a,b=dirs[k-1],dirs[k];n=(-a[1]-b[1],a[0]+b[0]);l=math.hypot(*n)
  if l<.6:return(-b[1]*h,b[0]*h)
  c=min(1.6,2/l);return(n[0]/l*h*c,n[1]/l*h*c)
 for k,(a,b) in enumerate(zip(P,P[1:])):
  m,n=mitre(k),mitre(k+1);q=Polygon([(a[0]+m[0],a[1]+m[1]),(b[0]+n[0],b[1]+n[1]),(b[0]-n[0],b[1]-n[1]),(a[0]-m[0],a[1]-m[1])])
  if not q.is_valid:q=q.buffer(0)
  if k in(0,len(dirs)-1) and i>6:
   e=a if k==0 else b
   q=unary_union([q,Point(e).buffer(h,8)]) if any(0<math.dist(e,z)<h+3 or (z==e and ends.count(z)>1) for z in ends) else q
  q=q.difference(done).difference(block)
  for z in mine[-3:]:q=q.difference(z)
  if not q.is_empty:tri(q,a,dirs[k],s,round(h,2));mine.append(q.buffer(.001))
  s+=math.dist(a,b)
 done=unary_union([done]+mine)
surface=done.buffer(.03).buffer(-.03)
edges=[]
for g in getattr(surface,'geoms',[surface]):
 for r in [g.exterior,*g.interiors]:edges.append([round(c,2) for x,y in r.simplify(.05).coords for c in(x+SHIFT[0],y+SHIFT[1])])
verge=surface.buffer(1.3).difference(surface.buffer(-.4)).difference(block).simplify(.12);VG=[]
from shapely import constrained_delaunay_triangles as cdt
for g in getattr(verge,'geoms',[verge]):
 for t in cdt(g).geoms:
  q=list(t.exterior.coords)[:3]
  if (q[1][0]-q[0][0])*(q[2][1]-q[0][1])-(q[1][1]-q[0][1])*(q[2][0]-q[0][0])<0:q=q[::-1]
  VG+=[round(c,2) for x,y in q for c in(x+SHIFT[0],y+SHIFT[1])]
del V['f']
(web/'roads.json').write_text(json.dumps({**V,'e':edges,'g':VG,'l':centre},separators=(',',':')))
print('roads',len(LN),'triangles',len(V['h'])//3,'verge',len(VG)//6,'area',round(surface.area),'tri area',round(sum(abs((V['p'][i+2]-V['p'][i])*(V['p'][i+5]-V['p'][i+1])-(V['p'][i+3]-V['p'][i+1])*(V['p'][i+4]-V['p'][i]))/2 for i in range(0,len(V['p']),6))))
