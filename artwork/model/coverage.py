import bpy,math
from mathutils.bvhtree import BVHTree
from mathutils import Vector
v=[];f=[]
for line in open('temple.obj'):
 if line.startswith('v '):v.append(tuple(map(float,line.split()[1:4])))
 if line.startswith('f '):f.append([int(k.split('/')[0])-1 for k in line.split()[1:]])
tree=BVHTree.FromPolygons(v,f)
a=math.radians(-4)
def test(x,y):
 p=Vector((x*math.cos(a)-y*math.sin(a),x*math.sin(a)+y*math.cos(a),3.7))
 hit=tree.ray_cast(p,Vector((0,0,1)),8)[0]
 assert hit is not None,(x,y)
points=[(i/4,j/4) for i in range(485,731) for j in range(-24,25)]
points.extend((126,j/4) for j in range(-136,137))
for p in points:test(*p)
print('Covered samples',len(points))
