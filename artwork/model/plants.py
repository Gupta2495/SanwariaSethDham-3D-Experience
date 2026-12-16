import json, math, random
from pathlib import Path

# Decorative ellipsoid foliage and flowers tucked into the existing planting beds.
rng = random.Random(2026)
shapes = []
def add(x,y,z,rx,ry,rz,color):
    shapes.append([round(x,3),round(y,3),round(z,3),round(rx,3),round(ry,3),round(rz,3),round(rng.uniform(0,math.tau),3),color])

greens = ['477447','58834A','6D9252','829A5A','3F6945','96A568']
flowers = ['E8B84B','D98772','D9C8A0','A77A9C']
for side in (-1,1):
    # Bed shrubs line the walks and rear gallery; add low varied foliage and restrained blooms.
    beds=[]
    beds += [(x,side*45.1,.64) for x in range(22,74,3)]
    beds += [(x,side*29.7,.66) for x in range(100,121,3)]
    beds += [(85,side*y,.54) for y in range(7,44,2)]
    beds += [(75,side*y,.42) for y in range(7,45,2) if y not in (15,17,19,21)]
    beds += [(x,side*14.72,.62) for x in range(22,54,3)]
    beds += [(21,side*y,.63) for y in range(21,45,3)]
    for x,y,r in beds:
        for i in range(5):
            a=rng.random()*math.tau; d=rng.uniform(.05,.72)*r; s=rng.uniform(.19,.34)
            add(x+d*math.cos(a),y+d*math.sin(a),rng.uniform(.42,.75),s,s*rng.uniform(.75,1.2),rng.uniform(.18,.34),rng.choice(greens))
        if rng.random()<.58:
            for i in range(rng.randint(2,4)):
                a=rng.random()*math.tau; d=rng.uniform(.15,.68)*r
                add(x+d*math.cos(a),y+d*math.sin(a),rng.uniform(.58,.83),.12,.12,.10,rng.choice(flowers))

for row in shapes:
 x,y=row[:2];a=math.radians(-4)
 row[:2]=[round(x*math.cos(a)-y*math.sin(a),3),round(x*math.sin(a)+y*math.cos(a),3)]
import re
for line in Path(__file__).with_name('landscape.sculta').read_text().splitlines():
 if not re.match('(canopy|juniper|leaf)',line):continue
 r=float(line.split('scale(')[1].split(',')[0])
 if r<1:continue
 x,y,z=map(float,line.split('move(')[1][:-1].split(','))
 for i in range(11):
  t=rng.random()*math.tau;u=rng.uniform(-.8,1);q=r*(1-u*u)**.5;s=r*rng.uniform(.2,.4)
  add(x+q*math.cos(t),y+q*.89*math.sin(t),z+r*u*.92,s,s*.87,s*.8,rng.choice(greens))
Path(__file__).with_name('plants.json').write_text(json.dumps(shapes,separators=(',',':')))
print(len(shapes))
