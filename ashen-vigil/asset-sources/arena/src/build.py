"""Builds one arena: python build.py ruins|schwellenring [--draft]. Writes arena.glb, arena.json, floor-map.jpg and fire-light.bin to ../<name>/."""
import numpy as np, json, os, sys, time, importlib
t0=time.time(); H=os.path.dirname(os.path.abspath(__file__)); NAME=next(a for a in sys.argv[1:] if a[0]!='-'); OUT=os.path.join(H,'..',NAME); os.makedirs(OUT,exist_ok=True)
from geo import *
import light
S_=importlib.import_module(NAME)
S_.scene(); FIRES=S_.FIRES
M,TR,UV,COL,N=finish(); print('tris',len(TR),{str(m):int((M==m).sum()) for m in np.unique(M)},'%.1fs'%(time.time()-t0))
import geo; E=np.concatenate([np.zeros((len(p[1]),3,6)) if e is None else e for p,e in zip(geo.PIECES,geo.THIN)])
near=np.linalg.norm(TR[...,[0,2]].mean(1),axis=1)<45; occ=surf_points(TR[near],.125,np.random.default_rng(1)); print('samples',len(occ))
# drop faces no camera inside the ring can see; keep those that cast moon shadows inside it
cam=np.array([(q*np.sin(a),y,q*np.cos(a)) for q in(0,8,14,18,21) for a in np.linspace(0,2*np.pi,25)[:-1] for y in(-10,-2,1,4,10)]); fn=np.cross(TR[:,1]-TR[:,0],TR[:,2]-TR[:,0]); ce=TR.mean(1)
seen=(fn@cam.T).max(1)-(fn*ce).sum(1)>0; md=np.array([-12,18,-14.]); caster=(fn@md<0)&(np.linalg.norm(ce[:,[0,2]],axis=1)<22.6)&(M!='ember')&~((M=='metal')&(ce[:,1]<3))&~((ce[:,1]<1.6)&(np.linalg.norm(ce[:,[0,2]],axis=1)>20.5))
keep=seen|caster|np.isin(M,['plain','glass','floor']); print('hidden faces removed',int((~keep).sum())); M,TR,UV,COL,N=M[keep],TR[keep],UV[keep],COL[keep],N[keep]; E=E[keep]; near=near[keep]; print('tris',len(TR))
rad_=np.linalg.norm(TR[...,[0,2]],axis=-1); bad=(rad_.min(1)<18)&(TR[...,1].max(1)>.02)&(M!='floor'); print('inside fight circle:',int(bad.sum()),'lowest y there %.2f'%(TR[bad][...,1].max(1).min() if bad.any() else 0),'nearest r %.2f'%(rad_[bad].min() if bad.any() else 18))
assert len(TR)<=190000,'over budget'
# ---------- occlusion ----------
D=64 if '--draft' in sys.argv else 128
V=TR.reshape(-1,3); VN=N.reshape(-1,3); vk,vi=np.unique(np.round(np.concatenate([V,VN*2],1),2),axis=0,return_inverse=True); vi=vi.ravel()
Q=384; g=(np.arange(Q)+.5)/Q*54-27; X,Z=np.meshgrid(g,g); fp=np.stack([X.ravel(),np.zeros(Q*Q),Z.ravel()],-1)
A=ao(occ,np.concatenate([vk[:,:3],fp]),np.concatenate([vk[:,3:]/np.linalg.norm(vk[:,3:],axis=1)[:,None],np.tile([0,1.,0],(Q*Q,1))]),D); va=A[:len(vk)][vi].reshape(-1,3); va[~near]=1; print('ao %.1fs'%(time.time()-t0))
LIFT=getattr(S_,'FIRE_LIFT',.55)
light.floor_map(os.path.join(OUT,'floor-map.jpg'),A[len(vk):].reshape(Q,Q),occ,np.array(FIRES)+[0,LIFT,0]); light.fire_volume(os.path.join(OUT,'fire-light.bin'),occ,np.array(FIRES)+[0,LIFT,0]); print('light %.1fs'%(time.time()-t0))
TINT=dict(wall=(.245,.226,.192),trim=(.262,.242,.205)); c=np.repeat((COL*np.array([TINT.get(m,(1,1,1)) for m in M]))[:,None],3,1); stone=np.isin(M,['wall','trim'])
grime=np.clip(1-TR[...,1]/1.4,0,1); c*=np.where(stone[:,None,None],1-.4*grime[...,None],1)
moss=np.clip(N[...,1],0,1)**2*stone[:,None]*np.clip(1-TR[...,1]/16,0,1)*near[:,None]; c*=1-moss[...,None]*np.array([.30,.16,.46])*(.35+.65*(TR[...,1]>.4))[...,None]; shade=np.clip(va/.85,0,1)**1.15
# ---------- export ----------
# look = tile layer, gloss, metal, glow. The game draws everything except the floor with one material that reads these.
LOOK=dict(wall=(0,40,0,0),trim=(1,56,0,0),floor=(2,0,0,0),metal=(3,190,255,0),plain=(3,20,0,0),ember=(3,0,0,255),glass=(3,120,0,150)); SIZE=dict(wall=3.0,trim=2.5)
c[M=='ember']=(1,.42,.10); 
if NAME=='ruins': c[M=='glass']=(.50,.23,.045)
look=np.array([LOOK[m] for m in M],float); UV/=np.array([SIZE.get(m,1.) for m in M])[:,None,None]
G=GLB(); G.j['materials']=[dict(name=n,pbrMetallicRoughness=dict(metallicFactor=0,roughnessFactor=.8)) for n in('floor','arena')]
ctr=TR.mean(1); ang=(np.degrees(np.arctan2(ctr[:,0],-ctr[:,2]))+360)%360; sector=(((ang+22.5)%360)//45).astype(int); far_=np.linalg.norm(ctr[:,[0,2]],axis=1)>30; nm=['N','NE','E','SE','S','SW','W','NW']; nv=0;cnt=0
def put(name,m,k,thin=None):
    global nv,cnt
    if k.sum(): nv+=G.mesh(name,m,TR[k],N[k],UV[k],c[k],shade[k],look[k],thin); cnt+=1
fl=M=='floor'; put('Floor',0,fl); put('Background',1,far_&~fl)
low=(ctr[:,1]<.02)&~fl&~far_; put('Inlay',1,low,E[low])
for q in range(8): put('Arena_'+nm[q],1,(sector==q)&~far_&~fl&~low)
for i,p in enumerate(FIRES): G.node(name=f"{getattr(S_,'FIRE_NAME','LIGHT_fire')}_{i+1:02d}",translation=[float(round(v,3)) for v in p])
G.write(os.path.join(OUT,'arena.glb'))
info=dict(units='m',fight_radius=18.0,floor_radius=27.0,player_collision=dict(type='circle_inside',radius=17.9),triangles=int(len(TR)),meshes=cnt,
 camera_collision=dict(note='vertical cylinders (x,z,radius,height)',cylinders=[[round(float(20.6*np.sin(np.radians(11.25+22.5*i))),2),round(float(-20.6*np.cos(np.radians(11.25+22.5*i))),2),1.05,h] for i,h in enumerate(S_.COLUMNS)],outer_wall_radius=25.6),
 fires=[[round(float(v),3) for v in p] for p in FIRES],sky='sky.jpg',**S_.INFO)
json.dump(info,open(os.path.join(OUT,'arena.json'),'w'),indent=1)
print('meshes',cnt,'verts',nv,'glb MB %.1f'%(os.path.getsize(os.path.join(OUT,'arena.glb'))/1e6),'fires',len(FIRES),'%.1fs'%(time.time()-t0))
