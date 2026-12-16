import json,math
def pt(p):return ((p[0]-74.4016374)*101200,(p[1]-24.6611832)*110780)
roads=json.load(open('roads.geojson'))['features']
P=list(map(pt,json.load(open('controls.geojson'))['features'][-1]['geometry']['coordinates'][0]))
def draw(file,x0,y0,w,h):
 s=[f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x0} {y0} {w} {h}" font-family="DejaVu Sans,sans-serif"><rect x="{x0}" y="{y0}" width="{w}" height="{h}" fill="#f6f2e7"/>']
 a=s.append
 def label(x,y,t,n=19):
  a(f'<text x="{x}" y="{y}" font-size="{n}" font-weight="bold" paint-order="stroke" stroke="#f6f2e7" stroke-width="{n*.27}" fill="#153c42">{t}</text>')
 def points(p):return ' '.join(f'{x:.1f},{-y:.1f}' for x,y in p)
 def dot(x,y,t,color='#b74622',r=14):
  a(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{color}" stroke="white" stroke-width="{r/8}"/><text x="{x}" y="{y+r*.36}" text-anchor="middle" font-weight="bold" font-size="{r*1.1}" fill="white">{t}</text>')
 for f in roads:
  pts=points(map(pt,f['geometry']['coordinates']))
  a(f'<polyline points="{pts}" stroke="#aab6b5" stroke-width="7" fill="none" stroke-linejoin="round"/>')
 a(f'<polygon points="{points(P)}" fill="#69b6af" stroke="#17646a" stroke-width="2"/>')
 a('<g transform="rotate(4)"><rect x="-20" y="-55" width="152" height="110" fill="#c0d1ae" stroke="#49685e" stroke-width="3"/><path d="M60 18 H80 M60 -18 H80 M80 -52 V52 M120 0 H218" stroke="#faf5de" stroke-width="6"/><rect x="139" y="8" width="43" height="42" fill="#d4a26c"/><rect x="181" y="-29" width="14" height="58" fill="#ca8859"/><path d="M179 0H197" stroke="#faf5de" stroke-width="9"/><rect x="-9" y="-12" width="67" height="24" fill="#ab693a"/><path d="M-17 -51H115V-34H126V34H115V51H-17Z M10 -51V51" fill="none" stroke="#85957b" stroke-width="4"/><path d="M132 -13 A13 13 0 0 1 132 13" stroke="#ba8d5d" stroke-width="6" fill="none"/><path d="M207 -5 A105 147 0 0 0 102 -152 H77" stroke="#c5ad8d" stroke-width="8" fill="none"/><path fill-rule="evenodd" d="M-16 -97V-153H31V-137H75V-97Z M-7 -107H22V-143H-7Z M40 -108H66V-127H40Z" fill="#947a60"/></g>')
 if file=='arrival':
  a('<path d="M40 -271L0 0M40 -271L188 13" stroke="#006870" stroke-width="2" stroke-dasharray="5 5" fill="none"/>')
  dot(40,-271,'P','#126269',18);dot(-278,-149,'C','#126269',17);dot(0,0,'T');dot(188,13,'G')
  label(-311,-186,'Meera Bai Circle');label(-305,-344,'↖ Bagund road');label(-286,-253,'Parking →');label(-171,-64,'274 m');label(164,-189,'320 m');label(-130,9,'Temple');label(130,94,'East gate');label(215,-340,'N ↑')
  a('<path d="M-310 74h100" stroke="#153c42" stroke-width="5"/>');label(-310,101,'100 m',17)
 else:
  for x,y,t in [(0,0,'T'),(57,4,'S'),(126,9,'A'),(188,13,'G')]:dot(x,y,t,r=7)
  label(-12,-62,'Temple',9);label(78,-64,'North gallery',9);label(212,-65,'N ↑',9)
  label(15,35,'Hall',9);label(82,33,'Lawn',9);label(169,-31,'Gate',9);label(140,48,'VIP lot',8)
  label(57,76,'South gallery',9)
  a('<path d="M-11 67h25" stroke="#153c42" stroke-width="2"/>');label(-11,80,'25 m',7)
 a('</svg>');open(file+'.svg','w').write(''.join(s))
draw('arrival',-332,-380,615,500)
draw('entry',-23,-83,269,174)
