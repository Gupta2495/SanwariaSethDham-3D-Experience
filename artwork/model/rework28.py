"""R28: take the plain box versions of the dharamshalas out of town.json.

web/buildings.js now draws Yashoda Vihar, Nand Niketan and the New Dharamshala (cottage) from photographs, and
web/surfaces.js paints windows, plaster and concrete, so the old dark window bands go as well.
Run after town.py. Running it twice changes nothing."""
import json,math
from pathlib import Path
here=Path(__file__).parent;path=here/'town.json';rows=json.loads(path.read_text())
def local(b,cx,cy,deg):
 t=math.radians(deg);x,y=b[0]-cx,b[1]-cy
 return x*math.cos(t)+y*math.sin(t),-x*math.sin(t)+y*math.cos(t)
def drop(b):
 col=b[7]
 if col=='5f6770':return True                                   # window bands
 u,v=local(b,36,140,-9.5)
 if col in('e8cfc2','eee3cf','b9ae9c') and -56<u<56 and -44<v<26:return True   # Yashoda Vihar block
 if col in('e9c3b8','efcdb9','8a6a3a') and math.dist(b[:2],(91.6,141.4))<5.5:return True  # its free-standing gate
 u,v=local(b,-200,95.5,-8.9)
 if col in('D8BA95','EDD7BB') and abs(u)<40 and abs(v)<26:return True          # Nand Niketan
 u,v=local(b,-52.9,-281.9,-16.3)
 if col in('ddd3c2','d6cab5','eee5d6','c9a86a','9c9a8a') and abs(u)<64 and abs(v)<37:return True   # New Dharamshala ring
 return col in('e4d8c4','c9b89e')                                # its cottage wings
kept=[b for b in rows if not drop(b)]
text=json.dumps(kept,separators=(',',':'))
path.write_text(text);(here.parent.parent/'web/town.json').write_text(text)
print(len(rows),'->',len(kept))
