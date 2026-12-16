import math,json
boxes=[]
def box(x,y,z,w,d,h,color):
 t=math.radians(-4);a,b=math.cos(t),math.sin(t)
 boxes.append([round(x*a-y*b,3),round(x*b+y*a,3),z,w,d,h,t,color])
for s in [-1,1]:
 for x in [69,76,86,95,104,113,121]:
  y=s*6.8
  box(x,y,.66,.13,.13,1.06,'453e34')
  box(x,y,1.24,.23,.23,.26,'fff2c6')
  box(x,y,1.4,.31,.31,.06,'624f39')
 for x in [71,92,111]:
  for u in [-.74,.74]:box(x+u,s*8,.29,.13,.54,.48,'a28b74')
  for v in [-.18,0,.18]:box(x,s*(8+v),.56,2,.155,.075,'8f5332')
  for u in [-.74,.74]:box(x+u,s*8.22,.79,.09,.07,.5,'504639')
  for z in [.78,.96]:box(x,s*8.22,z,2,.08,.13,'945934')
 for x in [9,17]:
  box(x,s*2.65,2.24,.68,1.08,.78,'ab5228')
  box(x,s*2.65,2.66,.73,1.13,.07,'d39c4c')
  box(x,s*2.65,2.699,.055,.49,.012,'35251d')
json.dump(boxes,open('details.json','w'))
