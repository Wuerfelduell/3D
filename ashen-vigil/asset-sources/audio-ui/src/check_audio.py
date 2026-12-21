"""Decode every file and flag silence, clipping, DC, bad loop seams; draw spectrograms."""
import glob, json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image, ImageDraw
from dsp import SR, ROOT
def load(p):
    b = subprocess.run(['ffmpeg','-v','error','-i',p,'-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True,check=True).stdout
    return p, np.frombuffer(b,'<f4').reshape(-1,2)
fs = sorted(glob.glob(ROOT+'/audio/*/*.ogg'))
with ThreadPoolExecutor(6) as ex: data = list(ex.map(load, fs))
W,H,C = 230,90,7; im = Image.new('RGB',(W*C,(H+14)*(-(-len(data)//C)))); dr = ImageDraw.Draw(im); bad = 0
for i,(p,x) in enumerate(data):
    m = x.mean(1); n = os.path.basename(p)[:-4]; pk = np.abs(x).max(); rms = np.sqrt((m**2).mean()); f = []
    if pk > 1: f.append('CLIP')
    if rms < .005: f.append('QUIET')
    if abs(m.mean()) > .01: f.append('DC')
    if any(k in p for k in ('loop','music')):
        st = np.abs(np.diff(m)); seam = abs(m[0]-m[-1]); e = 2400
        f.append(f'seam {seam:.4f} (p99.9 step {np.quantile(st,.999):.4f}) edge rms {np.sqrt((m[:e]**2).mean()):.3f}/{np.sqrt((m[-e:]**2).mean()):.3f}')
    S = np.abs(np.fft.rfft(m)); fr = np.fft.rfftfreq(len(m),1/SR); cen = (S**2*fr).sum()/(S**2).sum()
    print(f'{n:18} {len(m)/SR:7.3f}s peak {pk:.2f} rms {rms:.3f} centre {cen:5.0f} Hz', *f)
    N = 2048; at = np.linspace(0,max(1,len(m)-N),W-6).astype(int); mp = np.pad(m,(0,N))
    Z = np.abs(np.fft.rfft(mp[at[:,None]+np.arange(N)]*np.hanning(N),axis=1)); k = np.geomspace(1,700,H).astype(int)
    D = np.clip((20*np.log10(Z[:,k]+1e-6)-20*np.log10(Z.max()+1e-6)+75)/75,0,1).T[::-1]
    im.paste(Image.fromarray((np.stack([D**.8,D**1.8,.3*D],-1)*255).astype('uint8')),(i%C*W,i//C*(H+14)+13)); dr.text((i%C*W+2,i//C*(H+14)),n,fill='white')
im.save(sys.argv[1])
