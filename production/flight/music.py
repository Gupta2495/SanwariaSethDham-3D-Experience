import numpy as np
from scipy.signal import lfilter,butter,sosfilt
from scipy.io.wavfile import write
rate=48000
rng=np.random.default_rng(272)
a=np.zeros((rate*36,2))
def add(t,s,pan):
 i=int(t*rate);k=min(len(a)-i,len(s))
 if k>0:a[i:i+k]+=s[:k,None]*np.array([1-pan,1+pan])
for j in range(9):
 for k,(offset,hz,gain) in enumerate([(0,147,.7),(1.25,196,.73),(2.14,196.35,.68),(3.06,98,.92)]):
  N=round(rate/hz-.5);x=rng.normal(size=N);x-=x.mean();x=np.r_[x,np.zeros(rate*6-N)]
  x=lfilter([1],np.r_[1,np.zeros(N-1),-.498,-.498],x)
  x=sosfilt(butter(2,[80,1350],btype='bandpass',fs=rate,output='sos'),x)
  t=np.arange(len(x))/rate
  x=(x/(x.std()+.001)+1.2*np.sin(2*np.pi*t*hz)+.4*np.sin(2*np.pi*t*hz*2.002))*(1-np.exp(-t*13))*np.exp(-t*.9)
  add(j*4.25+offset,x*.10*gain,(k-1.5)*.1)
for at,level in [(.06,.11),(17.66,.08),(30.2,.108),(33.15,.048)]:
 t=np.arange(rate*6)/rate
 for i,(ratio,gain) in enumerate([(1,.7),(1.004,.27),(1.5,.24),(2.017,.35),(2.63,.14),(3.94,.11),(5.41,.065)]):
  phase=2*np.pi*392*ratio*t
  add(at,level*gain*np.sin(phase)*np.exp(-t*(.79+.22*i))*np.minimum(1,90*t),.06*(-1)**i)
for delay,level in [(.087,.13),(.137,.1),(.203,.07)]:
 n=int(rate*delay);a[n:]+=a[:-n,::-1]*level
a[-rate*2:]*=np.linspace(1,0,rate*2)[:,None]**1.3
write('music.wav',rate,(a*26000/np.max(abs(a))).astype('int16'))
