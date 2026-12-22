"""Measures the recordings of qa/listen.mjs: loudness, peaks, gaps, balance of low and high tones.
python3 qa/listen.py <folder> [name ...]   needs numpy and scipy"""
import sys,glob,os,numpy as np
from scipy.io import wavfile
from scipy.signal import bilinear,lfilter,resample_poly
def weight(x,r):
 # K-weighting of ITU-R BS.1770 at 48 kHz.
 y=lfilter([1.53512485958697,-2.69169618940638,1.19839281085285],[1,-1.69065929318241,.73248077421585],x,axis=0)
 return lfilter([1,-2,1],[1,-1.99004745483398,.99007225036621],y,axis=0)
def blocks(x,r,sec,hop=.1):
 p=np.cumsum(np.vstack([np.zeros((1,x.shape[1])),weight(x,r)**2]),axis=0);n=int(sec*r);h=int(hop*r);i=np.arange(0,max(1,len(x)-n+1),h)
 return -.691+10*np.log10(((p[np.minimum(i+n,len(x))]-p[i])/n).sum(1)+1e-12)
def loud(x,r):
 m=blocks(x,r,.4);m=m[m>-70]
 if not len(m):return -99
 mean=lambda v:10*np.log10(np.mean(10**(v/10)));return mean(m[m>mean(m)-10])
if __name__=='__main__':
 d=sys.argv[1];names=sys.argv[2:] or [os.path.basename(f)[:-4] for f in sorted(glob.glob(d+'/*.wav'))]
 print('%-12s %6s %6s %6s %6s %6s %7s %6s %6s %6s %6s'%('','LUFS','quiet','loud','peak','over','silent','jumps','<120','>2k','width'))
 for n in names:
  r,x=wavfile.read(f'{d}/{n}.wav');x=x.astype(np.float64)
  s=blocks(x,r,1.);peak=20*np.log10(np.abs(resample_poly(x,4,1,axis=0)).max()+1e-9)
  m=x.mean(1);S=np.abs(np.fft.rfft(m))**2;f=np.fft.rfftfreq(len(m),1/r);tot=S.sum()+1e-20
  jump=np.abs(np.diff(m,2));clicks=int((jump>.25).sum());side=((x[:,0]-x[:,1])**2).sum()/((x**2).sum()+1e-20)
  print('%-12s %6.1f %6.1f %6.1f %6.1f %6d %6.0f%% %6d %5.0f%% %5.1f%% %6.2f'%(n,loud(x,r),np.percentile(s,10),s.max(),peak,(np.abs(x)>=1).sum(),(s<-55).mean()*100,clicks,S[f<120].sum()/tot*100,S[f>2000].sum()/tot*100,side))
 # Lists of single sounds: the loudest 0.4 s of each.
 for n in names:
  if os.path.exists(f'{d}/{n}.txt'):
   r,x=wavfile.read(f'{d}/{n}.wav');x=x.astype(np.float64);print()
   for i,k in enumerate(open(f'{d}/{n}.txt').read().split(',')):
    s=x[i*4*r:(i+1)*4*r]
    if len(s)>r:print('%-16s %6.1f peak %6.1f'%(k,blocks(s,r,.4).max(),20*np.log10(np.abs(s).max()+1e-9)),end='\n' if i%4==3 else '   ')
