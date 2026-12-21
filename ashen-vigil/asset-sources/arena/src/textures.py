"""Procedural tiling textures (numpy + pillow). Run: python textures.py [size]"""
import numpy as np, os, sys
from PIL import Image
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','tex')
def fnoise(n,beta=1.8,seed=0,lo=1,hi=1e9,aniso=(1,1)):
    """Tileable fractal noise by spectral filtering, zero mean, unit std."""
    r=np.random.default_rng(seed); f=np.fft.rfft2(r.standard_normal((n,n)).astype(np.float32))
    ky=np.fft.fftfreq(n)[:,None]*n*aniso[1]; kx=np.fft.rfftfreq(n)[None]*n*aniso[0]
    k=np.sqrt(kx*kx+ky*ky); a=np.where((k>=lo)&(k<=hi),np.maximum(k,1e-3)**(-beta),0)
    x=np.fft.irfft2(f*a,s=(n,n)).astype(np.float32); return (x-x.mean())/x.std()
def ss(a,b,x):
    t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def blocks(n,size,rows,wmin,wmax,seed,warp):
    """Running-bond stones. Returns edge distance in metres, stone id map and in-stone coords."""
    r=np.random.default_rng(seed); px=size/n
    yy,xx=np.mgrid[0:n,0:n].astype(np.float32)*px
    w1,w2=fnoise(n,1.6,seed+1,2,60),fnoise(n,1.6,seed+2,2,60)
    xx=(xx+w1*warp)%size; yy=(yy+w2*warp)%size
    rh=size/rows; row=np.minimum((yy/rh).astype(int),rows-1); fy=yy-row*rh
    D=np.zeros((n,n),np.float32); I=np.zeros((n,n),int); U=np.zeros((n,n),np.float32); base=0
    for j in range(rows):
        k=max(2,int(round(size/((wmin+wmax)/2)))); w=r.uniform(wmin,wmax,k); w*=size/w.sum()
        e=np.concatenate([[0],np.cumsum(w)]); off=r.uniform(0,size)
        m=row==j; x=(xx[m]+off)%size; i=np.clip(np.searchsorted(e,x,side='right')-1,0,k-1)
        dx=np.minimum(x-e[i],e[i+1]-x); D[m]=np.minimum(dx,np.minimum(fy[m],rh-fy[m]))
        I[m]=base+i; U[m]=(x-e[i])/(e[i+1]-e[i])-.5; base+=k
    return D,I,U,fy/rh-.5,base
def normal(h,size,strength=1):
    n=h.shape[0]; px=size/n
    dx=(np.roll(h,-1,1)-np.roll(h,1,1))/(2*px)*strength; dy=(np.roll(h,-1,0)-np.roll(h,1,0))/(2*px)*strength
    l=np.sqrt(dx*dx+dy*dy+1); return np.stack([-dx/l,dy/l,1/l],-1)*.5+.5
def save(name,a,q=91):
    a=np.clip(a*255+.5,0,255).astype(np.uint8); Image.fromarray(a).save(os.path.join(OUT,name),quality=q,subsampling=0)
def col(base,*layers):
    c=np.ones(layers[0][1].shape+(3,),np.float32)*np.array(base,np.float32)
    for rgb,w in layers: c+=(np.array(rgb,np.float32)-c)*w[...,None]
    return c
def cavity(h,n,k):
    f=np.fft.rfft2(h); ky=np.fft.fftfreq(n)[:,None]*n; kx=np.fft.rfftfreq(n)[None]*n
    return h-np.fft.irfft2(f*np.exp(-(kx*kx+ky*ky)/(2*k*k)),s=h.shape).astype(np.float32)

def stone(prefix,n,size,rows,wmin,wmax,seed,gap,floor):
    r=np.random.default_rng(seed+50)
    D,I,U,V,k=blocks(n,size,rows,wmin,wmax,seed,.007 if floor else .008)
    big=fnoise(n,1.7,seed+3,1,12); mid=fnoise(n,1.5,seed+4,6,200); fine=fnoise(n,.7,seed+5,60)
    crack=np.abs(fnoise(n,1.75,seed+6,3,250)); has=(r.random(k)<.3)[I]
    cr=(1-ss(0,.035,crack))*has
    tone=r.normal(0,1,k)[I]; lift=r.uniform(-1,1,k)[I]; tx=r.normal(0,1,k)[I]; ty=r.normal(0,1,k)[I]
    edge=ss(gap*.4,gap*.4+(.03 if floor else .035)*(1+.35*np.clip(mid,-1,1.5)),D)
    chips=ss(1.1,1.9,mid)*(1-ss(.02,.12,D))
    h=edge*.018+edge*(lift*.004+(U*tx+V*ty)*(.006 if floor else .008)+mid*.0011+fine*.00022)-chips*.008-cr*.006+(1-edge)*(fine*.0008+mid*.0012)
    cav=np.clip(cavity(h,n,40)/.008,-1,1)
    if floor:
        wet=ss(-.1,.9,big*.75+(-lift)*.35-cav*.5)
        c=col((.235,.232,.236),((.33,.315,.29),ss(-.5,2,tone)),((.15,.155,.17),ss(.2,2,-tone)),((.1,.1,.095),(1-edge)*.85),((.16,.17,.10),(1-edge)*ss(.2,1.5,mid)*.6),((.07,.07,.07),cr*.8))
        c*=(1+.10*mid+.06*fine+.18*cav)[...,None]; c*=(1-.42*wet)[...,None]
        ro=np.clip(.66+.05*mid+.05*fine-.1*cav,.4,.95); ro=ro*(1-wet)+(.10+.025*np.abs(fine)+.12*(1-edge))*wet
    else:
        streak=fnoise(n,1.3,seed+7,2,120,(1,.12)) if False else fnoise(n,1.3,seed+7,2,120,(.25,3))
        c=col((.45,.425,.385),((.57,.53,.455),ss(-.4,2,tone)),((.34,.33,.32),ss(.1,2,-tone)),((.15,.145,.135),(1-edge)*.8),((.2,.215,.13),ss(.5,2,big+.4*mid)*.5),((.17,.165,.16),ss(.3,2,streak)*.55),((.1,.1,.1),cr*.8))
        c*=(1+.11*mid+.07*fine+.22*cav)[...,None]
        ro=np.clip(.82+.05*mid+.04*fine-.25*ss(.5,2,streak)*.8,.38,1)
    save(prefix+'_color.jpg',np.clip(c,0,1)**.76); save(prefix+'_normal.jpg',normal(h,size,1.0 if floor else 1.05),93)
    save(prefix+'_orm.jpg',np.stack([np.ones_like(ro),ro,np.zeros_like(ro)],-1),88)

def trim(n=1024,size=2.5,seed=400):
    big=fnoise(n,1.8,seed,1,10); mid=fnoise(n,1.4,seed+1,6,150); fine=fnoise(n,.6,seed+2,60)
    streak=fnoise(n,1.2,seed+3,2,150,(.25,3)); pits=ss(1.2,2.2,fnoise(n,.9,seed+4,25,120))
    crack=np.abs(fnoise(n,1.8,seed+5,2,250)); cr=(1-ss(0,.03,crack))*ss(.0,.8,big)
    h=mid*.0014+fine*.00022-pits*.0028-cr*.005; cav=np.clip(cavity(h,n,40)/.004,-1,1)
    c=col((.47,.445,.40),((.60,.555,.475),ss(-.3,2,big)),((.23,.23,.235),ss(-.2,2,streak)*.7),((.2,.22,.13),ss(.7,2.2,mid*.6-big)*.55),((.13,.13,.13),np.maximum(pits*.6,cr*.8)))
    c*=(1+.08*mid+.07*fine+.18*cav)[...,None]
    ro=np.clip(.78+.06*mid+.04*fine-.28*ss(.4,2,streak),.35,1)
    save('trim_color.jpg',np.clip(c,0,1)**.8); save('trim_normal.jpg',normal(h,size,1.0),93); save('trim_orm.jpg',np.stack([np.ones_like(ro),ro,ro*0],-1),88)

def sky(w=2048,seed=900):
    hh=w//2; yy,xx=np.mgrid[0:hh,0:w].astype(np.float32); u=(xx+.5)/w; v=1-(yy+.5)/hh
    ph=(u-.5)*2*np.pi; th=(v-.5)*np.pi; d=np.stack([np.cos(th)*np.cos(ph),np.sin(th),np.cos(th)*np.sin(ph)],-1)
    m=np.array([-12,18,-14.]); m/=np.linalg.norm(m); cosm=d@m; ang=np.arccos(np.clip(cosm,-1,1))
    N=fnoise(1024,1.75,seed,2,400); N2=fnoise(1024,1.6,seed+1,2,400)
    def samp(T,x,y):
        x=(x%1)*1024; y=(y%1)*1024; x0=x.astype(int)%1024; y0=y.astype(int)%1024; fx=x-np.floor(x); fy=y-np.floor(y); x1=(x0+1)%1024; y1=(y0+1)%1024
        return (T[y0,x0]*(1-fx)+T[y0,x1]*fx)*(1-fy)+(T[y1,x0]*(1-fx)+T[y1,x1]*fx)*fy
    q=np.abs(d[...,1])+.22; X=d[...,0]/q*.16; Z=d[...,2]/q*.16
    n1=samp(N,X+.1,Z+.3); n2=samp(N2,X*2.3,Z*2.3); cl=ss(-.55,1.3,n1+.4*n2)
    up=np.clip(d[...,1],0,1)[...,None]
    c=np.array([.055,.075,.105])*(1-up)**2+np.array([.010,.016,.032])*(1-(1-up)**2)
    r=np.random.default_rng(3); st=(r.random((hh,w))>.9990)*r.random((hh,w))**9*.45*(d[...,1]>.05); c=c+st[...,None]*(1-cl)[...,None]*.8
    lit=.05+.55*np.exp(-ang*3.2)+.9*np.exp(-ang*11); edge=np.clip(1-np.abs(cl-.45)*2,0,1)
    cc=np.array([.30,.36,.45])*(lit*(.35+.65*edge))[...,None]; c=c*(1-cl[...,None]*.9)+cc*cl[...,None]
    c+=np.array([.35,.42,.52])*(np.exp(-ang*9)*.35)[...,None]
    # golden glow low behind the cathedral, with thin luminous streamers
    az=np.arctan2(d[...,0],-d[...,2]); el=np.maximum(d[...,1],0); st_=.6+.4*ss(-1,1.6,samp(N2,az*.55,el*.05+.2)); gl=np.exp(-(az/.85)**2)*(np.exp(-el*4.8)*.60+np.exp(-el*2.6)*.09*st_)*(1-.6*cl)
    c+=np.array([1,.60,.20])*gl[...,None]*.62
    disc=1-ss(.036,.039,ang); tex=.86+.1*samp(N2,d[...,0]*1.5,d[...,1]*1.5)
    c=c*(1-disc[...,None])+np.array([1,.97,.9])*(disc*tex*(1-.35*cl))[...,None]
    c=np.where(d[...,1:2]<0,c*np.exp(d[...,1:2]*4),c)
    Image.fromarray(np.clip(np.clip(c,0,1)**(1/2.2)*255+r.random((hh,w,1)),0,255).astype(np.uint8)).save(os.path.join(OUT,'..','sky.jpg'),quality=93,subsampling=0)
if __name__=='__main__':
    job=sys.argv[1]
    if job=='floor': stone('floor',2048,4.0,8,.45,1.1,100,.012,True)
    if job=='wall': stone('wall',1024,3.0,8,.5,1.0,200,.010,False)
    if job=='trim': trim()
    if job=='sky': sky()
