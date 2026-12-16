stone='sandstone_blocks_04'
grass='grass_ground'
marble='marble_01'
def spec(k):
 if k in ('stone','rib','boss','trim','sand','arch','plinth','terrace','link'):return stone,2.3,.82,.48
 if k in ('garden','dry','olive'):return grass,5.5,.96,.68
 if k in ('marble','tile','check','court'):return marble,3.6,(.68 if k=='marble' else .98),.36
def tint(k,rgb):
 if spec(k)[0]==grass:return (.52,.95,.38) if k!='dry' else (.97,.81,.50)
 if spec(k)[0]==marble:return (.99,.54,.47) if k in ('tile','check') else (.99,.99,1)
 return tuple(min(1,a*b) for a,b in zip(rgb,(1.42,1.54,1.69)))
