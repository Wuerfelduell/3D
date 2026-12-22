"""Light that never moves, worked out once: a map of the floor and a volume of firelight."""
import numpy as np
from PIL import Image, ImageFilter
from textures import fnoise
SPAN=54.; BOX=np.array([[-28.,0.,-28.],[28.,14.,28.]]); GRID=(96,24,96)      # floor map width, and the volume's corners and cells (x,y,z)
CELL=.25; LO=np.array([-29.,-.5,-29.]); DIM=np.array([232,66,232])
def solid(occ):
    ij=((occ-LO)/CELL).astype(int); ij=ij[((ij>=0)&(ij<DIM)).all(1)&(occ[:,1]>.3)]
    G=np.zeros(DIM,bool); G[tuple(ij.T)]=True; return G
def lit(G,p,f,steps=44):
    """Share of fire f that reaches the points p. Starts outside the brazier and stops short of the surface."""
    d=p-f; L=np.linalg.norm(d,axis=1); free=np.ones(len(p)); src=f+[0,.55,0]
    for u in (np.arange(steps)+.5)/steps:
        q=src+(p-src)*u; ok=(L*u>.85)&(L*(1-u)>.5); ij=((q-LO)/CELL).astype(int); ok&=((ij>=0)&(ij<DIM)).all(1); hit=np.zeros(len(p),bool); hit[ok]=G[tuple(ij[ok].T)]; free[hit]*=.45
    return np.where(free<.1,0,free)
def fall(L): return 1/(L**1.7+.6)*np.clip(1-(L/21)**4,0,1)**2
def fire_volume(path,occ,F):
    G=solid(occ); ax=[BOX[0][i]+(np.arange(GRID[i])+.5)/GRID[i]*(BOX[1]-BOX[0])[i] for i in range(3)]; Z,Y,X=np.meshgrid(ax[2],ax[1],ax[0],indexing='ij'); P=np.stack([X.ravel(),Y.ravel(),Z.ravel()],-1); V=np.zeros((len(P),4))
    for f in F:
        d=f+[0,.55,0]-P; L=np.linalg.norm(d,axis=1); e=fall(L)*lit(G,P,f); V[:,:3]+=d/L[:,None]*e[:,None]; V[:,3]+=e
    s=np.sign(V)*np.sqrt(np.abs(V)/1.2); s[:,:3]=s[:,:3]*.5+.5; np.clip(s*255+.5,0,255).astype(np.uint8).tofile(path)   # square root keeps faint light smooth
def blur(a,m): 
    r=m/SPAN*a.shape[0]; return np.asarray(Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)),np.float32)/255
def floor_map(path,sky,occ,F,n=1024):
    """Red: contact shadow and sky visibility. Green: firelight (square root). Blue: how wet the ground is."""
    up=lambda a:np.asarray(Image.fromarray(a.astype(np.float32)).resize((n,n),Image.BICUBIC))
    a=np.clip(up(sky/np.percentile(sky,97)),0,1); near=occ[(occ[:,1]>.03)&(occ[:,1]<.45)]; ij=((near[:,[0,2]]/SPAN+.5)*n).astype(int); ij=ij[((ij>=0)&(ij<n)).all(1)]
    T=np.zeros((n,n),np.float32); T[ij[:,1],ij[:,0]]=1; T=np.minimum(blur(T,.05)*2.2,1); touch=np.maximum(np.minimum(blur(T,.10)*1.5,1)*.85,np.maximum(np.minimum(blur(T,.32)*1.3,1)*.6,np.minimum(blur(T,.8)*1.2,1)*.38))
    m=512; g=(np.arange(m)+.5)/m*SPAN-SPAN/2; X,Z=np.meshgrid(g,g); P=np.stack([X.ravel(),np.full(m*m,.02),Z.ravel()],-1); G=solid(occ); e=np.zeros(m*m)
    for f in F: L=np.linalg.norm(f+[0,.55,0]-P,axis=1); e+=fall(L)*lit(G,P,f)*(f[1]+.53)/L
    fire=up(np.sqrt(np.clip(e/1.2,0,1)).reshape(m,m)); w=fnoise(n,1.75,510,3,14); w2=fnoise(n,1.5,511,14,90); wet=np.clip(.5+.17*w+.06*w2,0,1)
    out=np.stack([a*(1-touch),np.clip(fire,0,1),wet],-1); Image.fromarray((np.clip(out,0,1)*255+.5).astype(np.uint8)).save(path,quality=93,subsampling=0)
