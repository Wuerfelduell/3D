import sys,json,os,time,numpy as np
from core import *; import geo2 as geo,clips
OUT=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
CFG={'knight':(1.0,(.1,.98),.15,False,geo.knight,clips.KN,(0,0,-.7)),'boss':(1.68,(.17,1.4),.24,True,geo.boss,clips.BO,(0,0,-.5))}
WK=os.path.join(OUT,'src','work'); DST=WK+"/t" if "rough" in sys.argv else OUT if 'publish' in sys.argv else WK; os.makedirs(WK,exist_ok=True); KEY={'metal':0,'cloth':1}
def lift(im,name,k,s):
    if s!='base' or (name,k) not in LIFT: return im
    from PIL import Image
    x=np.asarray(im)/255.; l=np.where(x<=.04045,x/12.92,((x+.055)/1.055)**2.4); l=1-(1-l)**LIFT[name,k]; y=np.where(l<=.0031308,l*12.92,1.055*l**(1/2.4)-.055); return Image.fromarray((y*255+.5).astype('u1'))
LIFT={}  # e.g. {('boss','metal'):1.5}: brighter without a rebake
def stage(name,rig,gf):
    parts,mats=gf(rig); groups={}
    for p in parts:
        fn=np.cross(p['P'][p['F'][:,1]]-p['P'][p['F'][:,0]],p['P'][p['F'][:,2]]-p['P'][p['F'][:,0]]); p['F']=p['F'][np.linalg.norm(fn,axis=1)>1e-10]
        p['F'],p['N']=normals(p['P'],p['F'],p['crease'])
    for k,i in KEY.items(): groups[k]=[p for p in parts if p['mat']==mats[i]['name']]
    if 'export' in sys.argv:
        ix=rig.ix; arm=[[ix[n+q] for n in('pauldron_','upperarm_','forearm_','hand_')] for q in('l','r')]; far={'cape_1':(0,0,-.6),'cape_2':(0,0,-.6),'weapon':(-.9,0,0),'shield':(.9,0,0)}
        for p in parts:
            m=p['W'].mean(0); off=np.zeros(3)
            if p['tag']=='cape': off=A(0,0,-.6)
            elif p['tag']=='skirt': off=A(0,-1.2,0)
            elif m[ix['weapon']]>.5: off=A(-.9,0,0)
            elif m[ix['shield']]>.5: off=A(.9,0,0)
            elif m[arm[0]].sum()>.4: off=A(.22,0,0)
            elif m[arm[1]].sum()>.4: off=A(-.22,0,0)
            p['X']=p['P']+off
        d={}
        for k,g in groups.items():
            o=np.cumsum([0]+[len(p['P']) for p in g]); d.update({k+'_P':np.concatenate([p['X'] for p in g]),k+'_C':np.concatenate([p['C'] for p in g]),k+'_N':np.concatenate([p['N'] for p in g]),k+'_F':np.concatenate([p['F']+q for p,q in zip(g,o)])})
        np.savez(f'{WK}/{name}_parts.npz',**d); print(name,'triangles',sum(len(p['F']) for p in parts)); sys.exit()
    if 'final' in sys.argv:
        from PIL import Image
        for k,g in groups.items():
            uv=np.load(f'{WK}/{name}_{k}_uv.npy'); o=0; assert len(uv)==sum(len(p['F']) for p in g),'geometry changed since the bake'
            for p in g: p['UV']=uv[o:o+len(p['F'])]; o+=len(p['F'])
            im={}
            for s in('base','orm','normal'): f=f'{WK}/{name}_{k}_{s}.jpg'; lift(Image.open(f[:-3]+'png').convert('RGB'),name,k,s).save(f,quality=90,subsampling=0 if s!='base' else 2); im[s]=f
            mats[KEY[k]]['img']=im
    return parts,mats
def make(name):
    s,bl,hold,two,gf,CL,wind=CFG[name]; t0=time.time(); rig=Rig(bl,hold,two); parts,mats=stage(name,rig,gf); out={}
    for n,(fn,d,lp) in CL.items():
        import hashlib,pickle,inspect
        if 'ck' not in locals(): ck=hashlib.md5((open('clips.py').read()+open('core.py').read().split('def normals(')[0]+str(CFG[name][:4])+str(wind)).encode()).hexdigest()[:10]
        cf=f'{WK}/clip_{name}_{n}.pkl'
        if os.path.exists(cf):
            h,o=pickle.load(open(cf,'rb'))
            if h==ck: out[n]=o; continue
        rig.over=0; run=n=='run'; w=(0,0,-5) if run else (0,0,2) if n=='walk_back' else (0,0,-1.8) if n=='walk' else wind
        out[n]=rig.clip(fn,d,bool(lp),w); q=out[n]['Q']; 
        pickle.dump((ck,out[n]),open(cf,'wb'))
        if rig.over>.06: print(f'  reach {n}: {rig.over:.2f}')
        if lp: e=np.abs(q[0]-q[-1]).max(); assert e<1e-6 or np.abs(np.abs(q[0])-np.abs(q[-1])).max()<1e-6,(n,e)
    tris,low=write_glb(f'{DST}/{name}.glb',rig,s,parts,mats,out); print(name,'tris',tris,'bones',len(rig.B),'KB',os.path.getsize(f'{DST}/{name}.glb')//1024,f'{time.time()-t0:.0f}s'); print('  lowest point range',{k:v for k,v in low.items() if v[0]<-.04 or v[1]>.08})
if __name__=='__main__':
    make(sys.argv[1])
    if sys.argv[1]=='knight':
        json.dump({'boss':clips.BH,'knight':clips.KH,'ground_speed_mps':{c:{k:round(v*CFG[c][0],2) for k,v in d.items()} for c,d in clips.SPEED.items()}},open(OUT+'/hits.json','w'),indent=1)
