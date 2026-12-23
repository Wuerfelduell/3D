"""Builds sound/ and src/sounds.js: cuts loops, encodes everything small and
measures how loud each sound is, so the game can ask for a loudness instead of
guessing a volume. Sources are only read.

python3 tools/sound.py <Nebelakten> <ashen-vigil> <scores>
Needs numpy, scipy and ffmpeg. <scores> holds score pieces of the original as
<id>.f32, made with its own tools/audio/sfx/render_klaenge.mjs."""
import os,sys,subprocess,numpy as np
from concurrent.futures import ThreadPoolExecutor
here=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,here+'/../qa')
from scipy.signal import lfilter
from listen import loud,blocks
R=48000;NEBEL,VIGIL,SCORE=[os.path.abspath(p) for p in sys.argv[1:4]];OUT=here+'/../sound'
def read(path,ch):
 raw=['-f','f32le','-ar','44100','-ac','1'] if path.endswith('.f32') else []
 b=subprocess.run(['ffmpeg','-v','error',*raw,'-i',path,'-ac',str(ch),'-ar',str(R),'-f','f32le','-'],capture_output=True,check=True).stdout
 return np.frombuffer(b,np.float32).reshape(-1,ch).astype(np.float64)
def write(name,x,rate):
 # Some scores are written very quietly, so lift those too.
 peak=np.abs(x).max();x=x*(.89/peak if peak>.89 or peak<.1 else 1)
 subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(R),'-ac',str(x.shape[1]),'-i','-','-c:a','libopus','-b:a',f'{rate}k','-vbr','on','-compression_level','10','-application','audio','-map_metadata','-1','-fflags','+bitexact',f'{OUT}/{name}.ogg'],input=x.astype(np.float32).tobytes(),check=True)
 return x
PAD=.25
def loop(name,path,start,length,rate,ch=2,lead=False,cross=1.2):
 """One turn of a piece that runs into itself. lead keeps what comes before."""
 x=read(path,ch);s,n=int(start*R),int(length*R);w=int(1.5*R);m=x.mean(1)
 # Shift the end by up to 60 ms until both ends swing together.
 a=m[s:s+w];best=max(range(-2880,2881,4),key=lambda d:np.dot(a[::4],m[s+n+d:s+n+d+w][::4]) if s+n+d+w<=len(m) else -1e9);n+=best
 c=min(int(cross*R),s);t=np.linspace(0,1,c)[:,None];body=x[s:s+n].copy()
 r=np.corrcoef(m[s-c:s],m[s+n-c:s+n])[0,1];g=1/np.sqrt((t**2+(1-t)**2)+2*t*(1-t)*max(0,r))
 body[-c:]=(body[-c:]*(1-t)+x[s-c:s]*t)*g
 p=int(PAD*R);head=x[:s] if lead else body[-p:]
 y=write(name,np.vstack([head,body,body[:p]]),rate);h=len(head)/R
 return name,loud(y,R),len(y)/R,[round(h,5),round(h+n/R,5)]
def bed(name,path,rate=20):
 # Ambience is already seamless: only wrap a little of it round both ends.
 x=read(path,1);p=int(PAD*R);y=write(name,np.vstack([x[-p:],x,x[:p]]),rate);return name,loud(y,R),len(y)/R,[PAD,round(PAD+len(x)/R,5)]
# These live almost wholly below 200 Hz, where a laptop has no voice.
DEEP='hit_flesh hit_heavy player_hurt kf_stumpf kf_spieler_schwer block stagger riposte guard_break tuer_auf tuer_zu'.split()
def lift(x,f=260,db=-11):
 a=10**(db/40);w=2*np.pi*f/R;c=np.cos(w);s=np.sin(w)/2*2**.5;q=2*a**.5*s
 b=[a*(a+1-(a-1)*c+q),2*a*(a-1-(a+1)*c),a*(a+1-(a-1)*c-q)];d=[a+1+(a-1)*c+q,-2*(a-1+(a+1)*c),a+1+(a-1)*c-q]
 return lfilter(np.array(b)/d[0],np.array(d)/d[0],x,axis=0)
def once(name,path,rate=40,end=None,fade=.02,ch=1):
 x=read(path,ch)
 if name.rstrip('_123') in DEEP:x=lift(x);x*=.89/np.abs(x).max()
 e=np.abs(x).max(1);last=np.where(e>e.max()*.002)[0][-1]+240
 n=min(len(x),last,int((end or 99)*R));x=x[:n].copy();f=min(n,int(fade*R));x[n-f:]*=np.linspace(1,0,f)[:,None]**1.5
 y=write(name,x,rate);return name,blocks(np.vstack([y,np.zeros((R//2,ch))]),R,.4).max(),len(y)/R,None
music=lambda f:f'{NEBEL}/public/audio/musik/{f}.mp3'
sfx=lambda f:f'{NEBEL}/public/audio/sfx/{f}.ogg'
vigil=lambda f:f'{VIGIL}/assets/audio-ui/audio/{f}.ogg'
score=lambda f:f'{SCORE}/{f}.f32'
jobs=[
 # The original's own recordings, at the places where the original plays them.
 (loop,'tune_title',music('foggy_midnight'),73.12,58.76,27),(loop,'tune_ashgrove',music('ort_ashgrove'),54.04,60.84,27),
 (loop,'tune_revier',music('the_typewriters_rhythm'),78.48,57.88,27),(loop,'tune_ebba',music('ort_ebba'),48.56,50.0,27),
 (loop,'tune_docks',music('ort_kanalhafen'),125.40,61.36,27),
 (loop,'tune_theater',music('ort_theater'),138.20,34.36,24),(loop,'tune_night',score('kettlegate_nacht'),8.0,20.0,18,1),
 (loop,'tune_foundry',music('ort_giesserei'),111.68,32.56,22),(loop,'tune_stars',music('ort_sternwarte'),185.12,25.32,20),(loop,'tune_thorne',music('ort_thorne'),20.48,21.80,20),(loop,'tune_brigid',music('ort_waisenhaus'),134.88,24.80,20),
 (loop,'tune_ashcombe',music('ort_ashcombe'),32.48,24.84,20),(loop,'tune_guest',score('s4r_waechter'),3.20,22.48,20,1),
 (loop,'tune_star',score('vm_boss_leuchtfeuer'),8.0,48.0,20,1),(once,'starling_stern',sfx('starling_stern_1')),
 (loop,'tune_angel',score('hg_engelswaechter'),10.96,41.52,18,1),
 # Score pieces of the original and the fight music of Ashen Vigil.
 (loop,'tune_crypt',score('geistsicht'),12.60,24.0,20,1),(loop,'tune_fight',vigil('music/boss_phase1'),16.08,41.72,30,2,True),
 (loop,'tune_rook',vigil('music/boss_phase2'),6.40,36.52,30),
 (once,'end_bright',score('fall_geloest'),18,None,.5),(once,'end_dark',score('ende_dunkel'),18,24,6),
]
jobs+=[(bed,'bed_'+a,sfx(b)) for a,b in dict(night='kg_gassen_nacht',wind='atmo_wind_nebel',crypt='atmo_kirche',room='innen_ruhe',harbour='atmo_hafen',canal='atmo_kanal',spirit='geistsicht_schleife',hull='vm_amb_kielraum',stove='atmo_feuer',rain='atmo_regen',hiss='atmo_rohrpost',record='ds_phonograph').items()]
short='''glocke_fern turmuhr_schlag hund_fern_1 hund_fern_2 eule_1 eule_2 kraehe_1 kraehe_2 ratte tropfen_rinne_1 tropfen_rinne_2 tropfen_rinne_3
fensterladen_1 fensterladen_2 dielen_knarren_1 dielen_knarren_2 hufe_vorbei vm_tau_spannt vm_wrack_knarren vm_faehre_horn wasser_platsch ds_kalk_rieseln_1 ds_kalk_rieseln_2
truhe_auf tuer_auf tuer_zu tuer_metall polizei_pfeife schloss_brecheisen s4la_laterne_aus ui_klick ui_hover ui_seite_1 ui_seite_2 ui_seite_3 ui_hinweis_neu ui_schlussfolgerung ui_spur_klick
ui_karte ui_tuer_gesperrt ui_schreiben ui_kapitel geistsicht_an geistsicht_aus verband nerven kf_stumpf_1 kf_stumpf_2 kf_stumpf_3 kf_spieler_schwer
schritt_pflaster_1 schritt_pflaster_2 schritt_pflaster_3 schritt_nass_1 schritt_nass_2 schritt_nass_3 schritt_holz_1 schritt_holz_2 schritt_holz_3 schritt_gras_1 schritt_gras_2 schritt_gras_3
schritt_kies_1 schritt_kies_2 schritt_kies_3 schritt_fliese_1 schritt_fliese_2 schritt_fliese_3 vm_schritt_steg_1 vm_schritt_steg_2 vm_schritt_steg_3 vm_schritt_steg_4
bh_ventil_drehen bh_dampf_austritt_1 bh_dampf_austritt_2 ui_foto_ausloeser
starling_verwandlung starling_ende ds_zug_einfahrt ds_zug_bremse zug_pfeife ds_zug_pfiff_fern ds_zug_fern'''.split()
jobs+=[(once,n,sfx(n)) for n in short]
jobs+=[(once,n,vigil('sfx/'+n)) for n in 'swing_1 swing_2 swing_3 swing_heavy_1 swing_heavy_2 hit_flesh_1 hit_flesh_2 hit_flesh_3 hit_heavy_1 hit_heavy_2 block_1 block_2 block_3 parry_1 parry_2 roll_1 roll_2 player_hurt_1 player_hurt_2 player_hurt_3 no_stamina backstep_1'.split()]
jobs+=[(once,n,vigil('sfx/'+n),32) for n in 'stagger riposte guard_break'.split()]+[(once,'victory',vigil('sfx/victory'),28,9,3)]
def run(j):
 try:return j[0](*j[1:])
 except Exception as e:print('missing',j[1],repr(e)[:200]);return None
if __name__=='__main__':
 only=sys.argv[4:]
 done=[r for r in ThreadPoolExecutor(4).map(run,[j for j in jobs if not only or j[1] in only]) if r]
 if only:print(done);sys.exit()
 names={r[0] for r in done}
 for f in os.listdir(OUT):
  if f[:-4] not in names:os.remove(f'{OUT}/{f}')
 js='// Made by tools/sound.py, don\'t edit. [file, its loudness in LUFS, seconds, loop from and to]\n'
 js+=''.join(f"import {n} from '../sound/{n}.ogg';\n" for n,*_ in done)+'export const sounds={\n'
 js+=',\n'.join(f" {n}:[{n},{l:.1f},{d:.2f}{',['+','.join(map(str,p))+']' if p else ''}]" for n,l,d,p in done)+'\n};\n'
 open(here+'/../src/sounds.js','w').write(js);print(len(done),'sounds',sum(os.path.getsize(f'{OUT}/{n}.ogg') for n in names)//1024,'KiB')
