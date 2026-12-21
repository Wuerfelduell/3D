"""Sculpts the hooded sentinel in Blender. blender --background --factory-startup -t 4 --python statue_blender.py"""
import bpy, sys, os, numpy as np
H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H); sys.dont_write_bytecode=True
import geo; from geo import *
from mathutils import Vector; from mathutils.bvhtree import BVHTree
rng=np.random.default_rng(3)
for o in list(bpy.data.objects): bpy.data.objects.remove(o)      # the start-up scene's cube, light and camera
def obj(name):
    t=np.concatenate([p[1] for p in geo.PIECES]).reshape(-1,3); geo.PIECES.clear(); v,i=np.unique(np.round(t,5),axis=0,return_inverse=True); f=i.reshape(-1,3); f=f[(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,0]!=f[:,2])]
    m=bpy.data.meshes.new(name); m.from_pydata(v.tolist(),[],f.tolist()); o=bpy.data.objects.new(name,m); bpy.context.collection.objects.link(o); return o
def apply(o,kind,**k):
    bpy.context.view_layer.objects.active=o; m=o.modifiers.new('m',kind)
    for a,b in k.items(): setattr(m,a,b)
    bpy.ops.object.modifier_apply(modifier='m')
wrap=lambda a:(a+np.pi)%(2*np.pi)-np.pi
def fold(x): return 1-np.abs(np.sin(x))**.75*2          # sharp valleys, round ridges
def robe(a,y,r):
    k=np.clip(1-y/2.3,0,1)**.8; w=wrap(a); f=.085*fold(a*5.5+.6*np.sin(a*2+1)+y*.12)+.035*fold(a*11+1.3+np.sin(y*1.7)*.4)+.03*np.cos(a*3+.5)
    return r*(1+f*(.12+1.0*k)-.10*np.exp(-(w/.22)**2)*k)
n=160
def dense(p,m=70):
    p=np.array(p,float); s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))]; u=np.linspace(0,s[-1],m); q=np.stack([np.interp(u,s,p[:,i]) for i in range(p.shape[1])],-1)
    for _ in range(4): q[1:-1]=(q[:-2]+2*q[1:-1]+q[2:])/4
    return q
lathe('s',[(0,0)]+dense([(.80,0),(.75,.10),(.62,.55),(.50,1.15),(.40,1.72),(.385,1.95),(.43,2.3),(.42,2.52),(.30,2.70),(.15,2.80)]).tolist()+[(0,2.8)],n,rad=robe,sz=.74); obj('robe')
def mant(a,y,r): return r*(1+(.05*fold(a*4+.4)+.025*fold(a*9))*np.clip((2.75-y)/.5,0,1)+.10*np.abs(np.sin(a))**2)
lathe('s',[(0,2.02)]+dense([(.44,2.02),(.535,2.05),(.53,2.2),(.47,2.45),(.35,2.64),(.24,2.76),(.17,2.86)],40).tolist()+[(0,2.86)],n,rad=mant,sz=.76); obj('mantle')
for i,y in enumerate((1.78,1.84)): c=circ(1,60); sweep('s',np.stack([.415*c[:,0],y+.012*np.sin(np.arange(60)*.6+i),.31*c[:,1]],-1),circ(.03,8),up=(0,1,0),closed=True); obj('belt%d'%i)
for s in(-1,1):
    P=dense([(s*.36,2.46,-.02),(s*.52,2.24,.02),(s*.535,1.98,.10),(s*.47,1.80,.26),(s*.29,1.80,.45),(s*.15,1.85,.55)],40); u=np.linspace(0,1,40)
    ring=circ(.135,28); ring*= (1+.07*np.cos(np.arange(28)*2*np.pi/28*5))[:,None]; sweep('s',P,ring,scale=.95+.42*u**2.2,up=(0,.3,1)); obj('sleeve')
    sweep('s',dense([(s*.17,1.85,.53),(s*.05,1.89,.63)],8),circ(.06,14),up=(0,1,0)); obj('wrist')
    for q in range(4):                                        # fingers wrapped round the grip
        y=1.80+q*.042+(.02 if s>0 else 0); sweep('s',dense([(s*.075,y,.60),(s*.075,y,.70),(0,y-.005,.725),(-s*.045,y-.01,.69)],12),circ(.024,8),up=(0,1,0)); obj('finger')
    lathe('s',[(0,2.36)]+[(.20*np.cos(t),2.36+.17*np.sin(t)) for t in np.linspace(0,np.pi/2,14)],36); o=obj('pauldron'); o.location=(s*.40,0,0)
# hood: shell with a carved opening, and a sunken face
hp=dense([(.16,2.70),(.235,2.80),(.262,2.95),(.275,3.10),(.262,3.26),(.205,3.41),(.10,3.52),(.0,3.57)],60)
def hoodr(a,y,r): w=wrap(a); return r*(1+.16*np.exp(-(w/.75)**2)+.10*np.exp(-((np.abs(w)-np.pi)/.7)**2)*(y>2.95)+.012*np.cos(a*9+y*9))
lathe('s',[(0,2.70)]+hp.tolist(),96,rad=hoodr,sz=1.16); hood=obj('hood')
lathe('s',[(.165*np.cos(t),3.085+.235*np.sin(t)) for t in np.linspace(-np.pi/2,np.pi/2,30)],48,sz=1.6); cut=obj('cut'); cut.location=(0,0,.17); bpy.context.view_layer.update()
apply(hood,'BOOLEAN',operation='DIFFERENCE',object=cut,solver='EXACT'); bpy.data.objects.remove(cut)
def face(a,y,r): w=wrap(a); return r*(1+.22*np.exp(-(w/.22)**2)*np.exp(-((y-3.03)/.05)**2)-.20*np.exp(-((np.abs(w)-.5)/.24)**2)*np.exp(-((y-3.10)/.035)**2)+.06*np.exp(-((y-3.16)/.03)**2)*(np.abs(w)<1))
lathe('s',[(.125*np.cos(t),3.05+.185*np.sin(t)) for t in np.linspace(-np.pi/2,np.pi/2,40)],64,rad=face); o=obj('face'); o.location=(0,0,.045)
bpy.ops.object.select_all(action='SELECT'); bpy.context.view_layer.objects.active=hood; bpy.ops.object.transform_apply(location=True,rotation=False,scale=False); bpy.ops.object.join(); hi=bpy.context.object
apply(hi,'REMESH',mode='VOXEL',voxel_size=.0125,adaptivity=0); apply(hi,'SMOOTH',factor=.5,iterations=4)
hi.data.calc_loop_triangles(); V=np.array([v.co for v in hi.data.vertices]); VN=np.array([v.normal for v in hi.data.vertices]); print('sculpt tris',len(hi.data.loop_triangles))
F=[tuple(t.vertices) for t in hi.data.loop_triangles]; bvh=BVHTree.FromPolygons([Vector(v) for v in V],F)
out={}
for name,target in(('big',2700),('small',1200)):
    lo=hi.copy(); lo.data=hi.data.copy(); bpy.context.collection.objects.link(lo); apply(lo,'DECIMATE',ratio=target/len(F)); lo.data.calc_loop_triangles()
    v=np.array([x.co for x in lo.data.vertices]); t=np.array([x.vertices for x in lo.data.loop_triangles]); fn=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]); fn/=np.linalg.norm(fn,axis=1)[:,None]+1e-12
    k=v[t].reshape(-1,3).min(1)>-9; tri=v[t]; nr=np.zeros_like(tri)
    for i in range(len(tri)):
        c=tri[i].mean(0)
        for j in range(3):
            p=tri[i,j]*.97+c*.03; _,_,fi,_=bvh.find_nearest(Vector(p)); q=VN[list(F[fi])].mean(0); q=q if q@fn[i]>.1 else fn[i]; nr[i,j]=q/np.linalg.norm(q)
    keep=tri[...,1].max(1)>.012; out[name+'_t']=tri[keep]; out[name+'_n']=nr[keep]; print(name,keep.sum())
np.savez_compressed(os.path.join(H,'statue.npz'),**out)
