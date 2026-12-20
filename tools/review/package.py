from reportlab.pdfgen.canvas import Canvas
from pathlib import Path
import json,base64,zipfile
out=Path('/workspace/shared')
pdf=Canvas(str(out/'Campus.pdf'),pagesize=(1080,580))
pdf.setTitle('Sanwaliya Seth | Plans and elevations')
names=['Campus plan','Wider site','Left elevation','Right elevation','Entrance elevation','Rear elevation','Gate and roads','Temple plan']
data=[]
with zipfile.ZipFile(out/'Drawings.zip','w') as z:
 for i,n in enumerate(names):
  f=str(i)+'.png'
  data.append('data:image/png;base64,'+base64.b64encode(Path(f).read_bytes()).decode())
  z.write(f,str(i+1)+' '+n+'.png')
  pdf.bookmarkPage(n);pdf.addOutlineEntry(n,n)
  pdf.drawImage(f,0,46,1080,534)
  pdf.setFont('Helvetica',12);pdf.drawString(18,19,'MANDPHIYA   /   MODEL REFERENCE     +     Approximate scale, not a survey     +     Map data © OpenStreetMap contributors')
  pdf.drawRightString(1060,19,'A0'+str(i+1)+'   /   08')
  pdf.showPage()
pdf.save()
(out/'Drawing-desk.html').write_text(Path('sheet.tpl').read_text().replace('DATA',json.dumps(data),1))
