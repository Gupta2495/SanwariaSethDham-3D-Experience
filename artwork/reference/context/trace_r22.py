"""Trace the owner's annotated Google Maps screenshot (not committed: imagery is not licensed for the
public repo) into model-frame geometry for town.py R22. Usage: python3 trace_r22.py plain.png annotated.png out.json
Model frame = town.json frame: metres, x east, y north, origin near the temple (see geo fit below)."""
import sys,json,numpy as np,cv2
from skimage.morphology import skeletonize
plain,annot,out=sys.argv[1:4]
# Similarity fitted by matching the OSM road layer to the map's road overlay (mean error about 2 px = 2.6 m).
TH,S,TX,TY=np.radians(0.25),1.28,685.23,389.02
c,s=np.cos(TH),np.sin(TH)
def M(px,py):
 a=(np.asarray(px,float)-TX)*S;b=(np.asarray(py,float)-TY)*S
 return np.round(c*a+s*b,2),np.round(s*a-c*b,2)
def pts(P):X,Y=M([p[0] for p in P],[p[1] for p in P]);return [[float(x),float(y)] for x,y in zip(X,Y)]
A=cv2.imread(plain)[:,:,::-1].astype(int);B=cv2.imread(annot)[:,:,::-1].astype(int)
r,g,b=A[...,0],A[...,1],A[...,2]
road=((abs(r-g)<10)&(abs(g-b)<12)&(r>105)&(r<150)).astype(np.uint8)
road=cv2.morphologyEx(road,cv2.MORPH_OPEN,np.ones((2,2),np.uint8))
n,lab,st,_=cv2.connectedComponentsWithStats(road,8)
keep=np.zeros_like(road)
for i in range(1,n):
 if st[i,4]>=60:keep[lab==i]=1
dt=cv2.distanceTransform(keep,cv2.DIST_L2,3)
sk=skeletonize(keep>0).astype(np.uint8)*255
lines=cv2.HoughLinesP(sk,1,np.pi/180,6,minLineLength=5,maxLineGap=2)
roads=[]
for x1,y1,x2,y2 in lines.reshape(-1,4):
 w=float(np.median([dt[int(y),int(x)] for x,y in zip(np.linspace(x1,x2,5),np.linspace(y1,y2,5))]))*2*S
 roads.append(dict(a=pts([(x1,y1)])[0],b=pts([(x2,y2)])[0],w=round(min(max(w,3.5),12),1)))
# Built-up land: not road, not vegetation, not water. Sampled on a 5 px grid.
hsv=cv2.cvtColor(A.astype(np.uint8),cv2.COLOR_RGB2HSV).astype(int)
green=(g>r+4)&(g>b)|((hsv[...,1]>70)&(g>=r))
bright=(r+g+b)/3
built=(~green)&(keep==0)&(bright>120)
built=cv2.blur(built.astype(np.float32),(5,5))
grid=[]
for y in range(2,A.shape[0]-2,5):
 for x in range(2,A.shape[1]-2,5):
  if built[y,x]>.7 and dt[y,x]==0:
   X,Y=M(x,y);grid.append([float(X),float(Y),round(float(built[y,x]),2),round(float(cv2.distanceTransform(1-keep,cv2.DIST_L2,3)[y,x]) if False else 0,1)])
# Annotations: black = walls, red = gates.
diff=np.abs(A-B).max(2)>40;R,G,Bc=B[...,0],B[...,1],B[...,2]
black=(diff&(R<70)&(G<70)&(Bc<70)).astype(np.uint8)
skb=skeletonize(cv2.dilate(black,np.ones((2,2),np.uint8))>0).astype(np.uint8)*255
wl=cv2.HoughLinesP(skb,1,np.pi/180,5,minLineLength=4,maxLineGap=3)
walls=[dict(a=pts([(x1,y1)])[0],b=pts([(x2,y2)])[0]) for x1,y1,x2,y2 in wl.reshape(-1,4)]
# White corrugated sheds (parking roofs, Meera Rangmanch, campus shed): bright low-saturation blobs.
white=((r>185)&(g>185)&(b>185)&(hsv[...,1]<40)).astype(np.uint8)
white=cv2.morphologyEx(white,cv2.MORPH_CLOSE,np.ones((3,3),np.uint8))
n,lab,st,_=cv2.connectedComponentsWithStats(white,8);sheds=[]
for i in range(1,n):
 if st[i,4]<120:continue
 (cx,cy),(w,h),ang=cv2.minAreaRect(np.c_[np.nonzero(lab==i)[::-1]].astype(np.float32))
 if min(w,h)<4:continue
 if w<h:w,h=h,w;ang+=90
 X,Y=M(cx,cy);sheds.append(dict(c=[float(X),float(Y)],w=round(w*S,1),d=round(h*S,1),t=round(float(np.radians(-ang)-TH),4),px=[round(cx),round(cy)]))
gates={'parking':[(437,63),(559,78),(682,93),(775,152),(532,195),(751,240)],'campus_existing':[(775,269)],'campus_new':[(865,495)],'dharmshala_new':[(712,582)]}
regions={  # owner's outlines, tidied from the black lines
 'parking_lot':[(441,64),(502,69),(600,93),(722,100),(780,122),(748,238),(533,191),(429,172)],
 'shops_north':[(536,184),(756,232),(752,247),(533,197)],
 'parking_west':[(447,220),(554,231),(549,268),(470,259),(445,252)],
 'shops_south':[(568,226),(672,253),(664,298),(558,272)],
 'yashoda':[(683,253),(714,262),(755,287),(742,317),(703,307),(678,300),(678,279)],
 'new_dharmshala_compound':[(605,550),(712,580),(700,701),(677,694),(593,625)],
 'toran':[(480,262),(480,282)],'colonnade':[(482,272),(637,304)]}
json.dump(dict(fit=dict(theta_deg=.25,S=S,tx=TX,ty=TY),roads=roads,built=grid,walls=walls,sheds=sheds,
 gates={k:pts(v) for k,v in gates.items()},regions={k:pts(v) for k,v in regions.items()},
 footprint=pts([(0,0),(A.shape[1],0),(A.shape[1],A.shape[0]),(0,A.shape[0])])),open(out,'w'))
print(len(roads),'road segments',len(grid),'built cells',len(walls),'wall segments',len(sheds),'sheds',[x['px'] for x in sheds])
