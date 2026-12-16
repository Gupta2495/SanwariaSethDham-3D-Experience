import xml.etree.ElementTree as E,json,sys,math
from pathlib import Path
osm=E.parse(sys.argv[1])
nodes={n.get('id'):[float(n.get(k)) for k in ('lon','lat')] for n in osm.findall('node')}
roads=[]
for w in osm.findall('way'):
 t={x.get('k'):x.get('v') for x in w.findall('tag')}
 if 'highway' not in t:continue
 pts=[nodes[n.get('ref')] for n in w.findall('nd')]
 roads.append(dict(type='Feature',properties=dict(osm_id=w.get('id'),highway=t['highway']),geometry=dict(type='LineString',coordinates=pts)))
 print(w.get('id'),len(pts),[(round((x-74.4016374)*101200),round((y-24.6611832)*110780)) for x,y in pts if abs(x-74.4016374)<.00265 and abs(y-24.6611832)<.0011][:12])
Path('../reference/context/wider.geojson').write_text(json.dumps(dict(type='FeatureCollection',features=roads,attribution='© OpenStreetMap contributors, ODbL 1.0')))
