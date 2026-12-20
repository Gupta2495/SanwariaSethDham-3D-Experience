# Manual pixel landmarks at the viewing sizes described in README.
from statistics import mean
from pathlib import Path
import csv
rows=[]
for name,photo,study in [
 ('Front',[539,130,199,333,319,90,470],[289,67,113,169,175,57,271]),
 ('Northeast',[306,89,136,241,192,68,231],[299,91,153,230,197,56,252]),
 ('Southeast',[486,96,162,283,285,84,195],[297,69,116,191,185,58,126])]:
 scores=[]
 for i,(a,b) in enumerate(zip(photo[1:],study[1:])):
  key=['Balcony','Upper eave','Hall roof crest','Far flanking spire','Crown width','Facade width' if name=='Front' else 'Porch to tower offset'][i]
  x,y=a/photo[0],b/study[0]
  scores.append(min(x,y)/max(x,y))
  rows.append([name,key,a,b,photo[0],study[0],round(100*x,1),round(100*y,1),round(100*scores[-1],1)])
 print(name,round(100*mean(scores),1))
print('Average',mean(r[-1] for r in rows))
with Path(__file__).with_name('proportions.csv').open('w') as f:
 w=csv.writer(f);w.writerow(['View','Feature','Photo px','Model px','Photo height','Model height','Photo %','Model %','Similarity %']);w.writerows(rows)
