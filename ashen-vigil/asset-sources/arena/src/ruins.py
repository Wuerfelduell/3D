"""The ruined cathedral court."""
import numpy as np, os
from geo import *; import geo
H=os.path.dirname(os.path.abspath(__file__)); rng=np.random.default_rng(7)
C=.375  # stone course height, matches the wall texture (8 courses per 3 m)
IRON=(.16,.15,.15); BRONZE=(.55,.37,.14); GOLD=(.62,.43,.16); STEEL=(.42,.43,.46); RUST=(.25,.13,.08); BARK=(.10,.085,.075); WAX=(.62,.54,.40); RED=(.17,.030,.024); WOOD=(.12,.075,.045)
def course(y): return round(y/C)*C
def rough(x,seed): return .5*np.sin(x*2.3+seed*1.7)+.32*np.sin(x*5.1+seed*2.9)+.18*np.sin(x*9.7+seed*.7)
# ---------- architecture ----------
def pier(h,cap=True,broken=False):
    box('trim',2.1,.45,2.1,.10,base=True)
    with at(T(0,.45,0)): box('trim',1.8,.3,1.8,.08,base=True)
    def rad(a,y,r): return r*(.86+.24*np.abs(np.cos(a*2+np.pi/4))**.7-.035*np.exp(-(np.sin(a*4)/.16)**2))      # clustered shafts with a groove between them
    pr=[(.88,.75),(.95,.84),(.90,.95),(.76,1.02),(.80,1.1),(.70,1.2)]; ys=np.arange(2.4,h-1.2,1.2); pr+=[q for y in ys for q in((.70,y-.03),(.665,y),(.70,y+.03))]
    if broken:
        def rad2(a,y,r): return rad(a,y,r)
        k=[(.70,h-.5),(.66,h-.05),(.45,h+.15),(0,h+.05)]; tilt=rng.uniform(-.35,.35,2)
        def rad3(a,y,r): return rad(a,y,r)
        lathe('trim',pr+k,48,rad=rad3)
        with at(T(rng.uniform(-.1,.1),h-.25,.1)@R('y',rng.uniform(0,90))@R('x',12)): box('trim',.95,.55,.8,.07,jit=.1,rng=rng)
        return
    lathe('trim',pr+[(.70,h-.7),(.78,h-.6),(.72,h-.5),(.80,h-.3),(1.02,h-.05),(1.0,h)],48,rad=rad)
    with at(T(0,h,0)): box('trim',2.2,.35,2.2,.08,base=True)
MOLD=[(-.16,-.13),(.0,-.2),(.16,-.13),(.2,.05),(.1,.2),(-.1,.2),(-.2,.05)]
def archbay(w,spring,top,depth,seed,ruin=0.,mold=True):
    """Pointed arch between piers with wall above; ruin 0..1 lowers and breaks the top edge."""
    r=np.random.default_rng(seed); A=garch(w,spring,.95,11); x=A[:,0]; ap=A[:,1].max()
    xs=np.unique(np.round(np.concatenate([x,[-w/2-1.05,-w/2-.5,w/2+.5,w/2+1.05]]),4)); lo=np.interp(xs,x,A[:,1],left=spring,right=spring)
    ph=r.uniform(0,6); hi=np.array([max(top-(ruin*(1.6+1.6*np.sin(v*.9+ph)+.8*rough(v,seed)) if ruin else 0),l+.45) for v,l in zip(xs,lo)])
    wall('wall',xs,lambda i:[((lo[i],lo[i+1]),(hi[i],hi[i+1]))],depth,bev=.16 if ruin else 0,stones=.16,rng=r)
    if ruin:
        for q in range(3):
            v=r.uniform(-w/2-.8,w/2+.8)
            with at(T(v,np.interp(v,xs,hi)+.08,r.uniform(-.15,.15))@R('z',r.uniform(-20,20))@R('y',r.uniform(-25,25))): box('wall',r.uniform(.5,.9),.36,.75,.10,jit=.05,rng=r)
    if mold:
        for z in((depth/2,)): sweep('trim',np.stack([A[:,0],A[:,1]+.0,np.full(len(A),z)],-1),np.array(MOLD)*1.25,up=(0,0,1))
    if not ruin:
        with at(T(0,top,0)): box('trim',w+2.1,.3,depth+.45,.08,base=True)
    return ap
def lancet_wall(w,top,seed,ruin,nwin=2):
    r=np.random.default_rng(seed); ww=1.5; cs=[(k-(nwin-1)/2)*w/nwin for k in range(nwin)]; A=garch(ww,4.6,1.2,4)
    xs=np.unique(np.round(np.concatenate([[-w/2,w/2]]+[A[:,0]+c for c in cs]+[np.linspace(-w/2,w/2,9)]),4)); keep=[xs[0]]
    for v in xs[1:]:
        if v-keep[-1]>.09: keep.append(v)
    xs=np.array(keep); ph=r.uniform(0,6)
    def f(i):
        a,b=xs[i],xs[i+1]; m=(a+b)/2; hh=[max(1.1,top-ruin*(2+2.2*np.sin(v*.7+ph)+.9*rough(v,seed)),(2.9 if 2.2<top-ruin*(2+2.2*np.sin(v*.7+ph)+.9*rough(v,seed))<2.9 else 0)) for v in(a,b)]; hi=min(hh)
        for c in cs:
            if abs(m-c)<ww/2:
                l0=np.interp(a-c,A[:,0],A[:,1]);l1=np.interp(b-c,A[:,0],A[:,1]); L=[((0,0),(2.25,2.25) if hi>=2.25 else tuple(hh))]
                if hi>max(l0,l1)+.2: L.append(((l0,l1),tuple(hh)))
                return L
        return [((0,0),tuple(hh))]
    LL=[f(i) for i in range(len(xs)-1)]; wall('wall',xs,lambda i:LL[i],.8,back=False,bev=.15,stones=.17,rng=r)
    for c in cs:
        if any(L[0][1][0]<2.24 for i,L in enumerate(LL) if abs((xs[i]+xs[i+1])/2-c)<ww/2+.15): continue
        with at(T(c,2.25,.0)): box('trim',ww+.35,.18,1.1,.05,base=True)
def facade():
    """Cathedral front behind the boss: portal, rose window, twin towers."""
    W=8.2; por=garch(5.0,4.4,1.0,9); Rr=2.7; cy=12.9
    c=np.linspace(-Rr,Rr,17); xs=np.unique(np.round(np.concatenate([por[:,0],Rr*np.sin(np.linspace(-np.pi/2,np.pi/2,15)),[-W,-7,-5.6,-4.4,-3.4,3.4,4.4,5.6,7,W]]),4)); k=[xs[0]]
    for v in xs[1:]:
        if v-k[-1]>.07: k.append(v)
    xs=np.array(k); r=np.random.default_rng(5)
    def gable(m): return 23.6-1.3*m-1.5*max(0,m-1.2)-(.35+.7*rough(m,3))*min(1,m)
    def f(i):
        a,b=xs[i],xs[i+1]; m=(a+b)/2; hg=(gable(a),gable(b)) if m>.0 else (23.6+1.3*min(a,0),23.6+1.3*min(b,0)); lo=[np.interp(v,por[:,0],por[:,1]) if abs(m)<2.5 else 0 for v in(a,b)]
        if abs(m)<Rr:
            s=[np.sqrt(max(0,Rr*Rr-v*v)) for v in(a,b)]; return [(tuple(lo),(cy-s[0],cy-s[1])),((cy+s[0],cy+s[1]),hg)]
        return [(tuple(lo),hg)]
    wall('wall',xs,f,1.6,back=False,bev=.2,stones=.1,rng=r)
    sweep('trim',np.array([(-W-.3,23.6-1.3*(W+.3),0),(-4,23.6-5.2,0),(.25,23.75,0)]),[(-.18,-1.0),(.22,-1.0),(.22,1.0),(-.18,1.0)],up=(0,0,1),smooth=20)
    for k_ in range(6):
        with at(T(-W+.6+k_*1.35,23.6-1.3*(W-.6-k_*1.35)+.1,.55)): rock('trim',.34,rng,0,1.3)
    for i in(3,4,5,6,8,9,10,11):                                # remaining stained glass
        t=np.linspace(i*np.pi/6+.03,(i+1)*np.pi/6-.03,4); o=np.stack([2.62*np.cos(t),cy+2.62*np.sin(t),np.zeros(4)],-1); n_=np.stack([.7*np.cos(t),cy+.7*np.sin(t),np.zeros(4)],-1)
        add('glass',grid(np.stack([n_,o])),closed=False)
    for j,(dw,z) in enumerate(((0,.85),(.55,1.15),(1.1,1.45))):     # stepped portal mouldings
        A=garch(5.0+dw,4.4,1.0,10); P=np.vstack([[[-2.5-dw/2,0]],A,[[2.5+dw/2,0]]]); sweep('trim',np.column_stack([P,np.full(len(P),z-.15)]),np.array(MOLD)*1.5,up=(0,0,1))
    a=np.linspace(0,2*np.pi,33)[:-1]; ring=lambda R_,z,s:sweep('trim',np.stack([R_*np.cos(a),cy+R_*np.sin(a),np.full(32,z)],-1),np.array(MOLD)*s,up=(0,0,1),closed=True)
    ring(Rr+.05,.75,1.7); ring(.62,.1,.8)
    for i in range(12):                                          # tracery, partly broken
        t=i*np.pi/6
        if i in(1,2): continue
        d=np.array([np.cos(t),np.sin(t)]); q=.65+(Rr-.65)*np.linspace(0,1,4); sweep('trim',np.stack([q*d[0],cy+q*d[1],np.full(4,.1)],-1),np.array(MOLD)[::2]*.6,up=(0,0,1))
        t2=t+np.pi/12; h=np.linspace(-np.pi/2,np.pi/2,7); o=np.array([np.cos(t2),np.sin(t2)])*1.95; n=np.array([-np.sin(t2),np.cos(t2)]); e=o/1.95
        if i not in(0,1,2,7): sweep('trim',np.stack([o[0]+.5*(n[0]*np.sin(h)+e[0]*np.cos(h)),cy+o[1]+.5*(n[1]*np.sin(h)+e[1]*np.cos(h)),np.full(7,.1)],-1),np.array(MOLD)[::2]*.46,up=(0,0,1))
    a2=np.linspace(0,2*np.pi,49); sweep('metal',np.stack([3.18*np.cos(a2[:-1]),cy+3.18*np.sin(a2[:-1]),np.full(48,.86)],-1),circ(.055,5),up=(0,0,1),closed=True,col=GOLD)
    for i in range(16):
        t=i*np.pi/8; q=np.array([[3.3,0],[3.55,0],[4.1 if i%2 else 3.8,0]]); sweep('metal',np.stack([q[:,0]*np.cos(t),cy+q[:,0]*np.sin(t),np.full(3,.84)],-1),circ(.07,4),scale=[.7,1,.08],up=(0,0,1),col=GOLD,cap=False)
    for y,w in((8.4,8.3),): 
        with at(T(0,y,.95)): box('trim',2*w,.35,.6,.1)
    for s in(-1,1):
        with at(T(s*9.6,0,0)):
            hh=24 if s<0 else 15.75
            for y0,y1,w in((0,9,4.2),(9,17,3.7),(17,hh,3.2)):
                if y1<=y0: continue
                y1=min(y1,hh)
                win=garch(1.1,(y0+y1)/2+.6,1.2,2)
                for q in(0,1,3):
                    with at(R('y',90*q)@T(0,0,w/2-.3)):
                        wall('wall',np.array([-w/2,-.55,0,.55,w/2]),lambda i:[((y0,y0),(y1,y1))] if i in(0,3) else [((y0,y0),((y0+y1)/2-1.4,)*2),((win[2 if i==1 else 2][1]-(.95 if i==1 else 0),win[2][1]-(0 if i==1 else .95)),(y1,y1))],.6,dy=2.5,back=False)
                with at(T(0,y1-.1,0)): box('trim',w+.5,.4,w+.5,.12)
                for q in(0,1,3):
                    with at(R('y',90*q)@T(w/2,y0,w/2)): box('trim',.75,(y1-y0),.75,.1,base=True)
            if s<0:
                with at(T(0,hh,0)): spire(1.75,8)
                for q in range(4):
                    with at(R('y',90*q)@T(1.6,hh,1.6)): spire(.42,3)
            else:
                for q in range(12):
                    with at(T(rng.uniform(-1.5,1.5),15.9+rng.uniform(0,.4),rng.uniform(-1.5,1.5))@R('y',rng.uniform(0,90))): box('wall',.9,.6,.7,.06,jit=.08,rng=rng)
    with at(T(0,0,-.5)): box('plain',5.6,9.0,.12,.01,col=(.03,.02,.014),base=True)   # backing, so no light leaks between planks
    for s in(-1,1):                                              # doors, one ajar
        with at(T(s*2.45,0,-.15)@R('y',0)):
            D=garch(5.0,4.4,1.0,6)
            for b in range(5):
                xa,xb=s*2.45-s*(b+.04)*.49,s*2.45-s*(b+.98)*.49; h0,h1=[np.interp(v,D[:,0],D[:,1])-.05 for v in(xa,xb)]
                e=np.array([-s*(b+.04)*.49,-s*(b+.98)*.49]); wall('plain',np.sort(e),lambda i:[((.05,.05),((h0,h1) if s<0 else (h1,h0)))],.16,col=WOOD,dy=1.5)
            for y in(1.1,3.0,4.9):
                with at(T(-s*1.15,y,.1)): box('metal',2.1,.16,.06,.02,col=IRON)
            with at(T(-s*2.1,2.1,.13)): sweep('metal',np.column_stack([circ(.2,10),np.zeros(10)]),circ(.03,5),up=(0,0,1),closed=True,col=BRONZE)
def spire(r,h):
    lathe('trim',[(r*1.25,0),(r*1.25,r*.18),(r,r*.3),(r*.62,h*.4),(r*.28,h*.75),(r*.1,h*.95),(r*.24,h*.97),(r*.16,h),(0,h*1.05)],10)
def stairs():
    for i in range(6):
        w=13-i*.55; z=-18.9-i*.55
        with at(T(0,i*.2,(z-24.6)/2)): box('trim',w,.2,abs(z+24.6),.07,base=True)
def gate():
    A=garch(4.6,3.6,.95,8)
    for i in range(7):
        x=(i-3)*.64; h=np.interp(x,A[:,0],A[:,1])-.05
        with at(T(x,.25,0)): box('metal',.15,h-.25,.15,.02,col=IRON,base=True)
        with at(T(x,.0,0)): lathe('metal',[(0,0),(.12,.27)],4,col=IRON)
    for y in np.arange(.9,5.6,1.1):
        w=4.5 if y<3.6 else 2*np.interp(y,A[:9,1],-A[:9,0])-.1
        if w>.4:
            with at(T(0,y,.03)): box('metal',w,.16,.11,.02,col=IRON)
# ---------- props ----------
ST=np.load(os.path.join(H,'statue.npz'))
def statue(sword=True,seed=0,size='small'):
    t=ST[size+'_t']; add('trim',t,uv=boxuv(t),nrm=ST[size+'_n'],closed=False,col=lambda c:1-.80*np.exp(-(c[:,:1]/.15)**4-((c[:,1:2]-3.09)/.21)**4-((c[:,2:]-.10)/.14)**4))
    if sword:
        with at(T(0,0,.665)):
            P=np.array([(0,.02,0),(0,.3,0),(0,1.5,0)]); sweep('trim',P,[(-.13,0),(0,.04),(.13,0),(0,-.04)],scale=[.35,.9,1],up=(0,0,1),smooth=20)
            with at(T(0,1.54,0)): box('trim',.62,.09,.11,.03)
            lathe('trim',[(.035,1.55),(.035,1.95),(.075,1.98),(.075,2.05),(0,2.1)],8)
def plinth(w,h):
    box('trim',w*1.2,h*.2,w*1.2,.09,base=True)
    with at(T(0,h*.2,0)): box('trim',w,h*.62,w,.05,base=True)
    with at(T(0,h*.82,0)): box('trim',w*1.15,h*.18,w*1.15,.09,base=True)
FIRES=[]
def brazier():
    lathe('trim',[(.46,0),(.46,.14),(.34,.2),(.30,.34),(.0,.36)],8,smooth=20)
    for q in range(3):
        a=q*2*np.pi/3; P=np.array([(.30,.3),(.16,.75),(.13,1.0),(.34,1.38)]); sweep('metal',np.column_stack([P[:,0]*np.sin(a),P[:,1],P[:,0]*np.cos(a)]),circ(.035,5),up=(np.cos(a),0,-np.sin(a)),col=IRON)
    with at(T(0,.92,0)): sweep('metal',np.column_stack([circ(.15,10)[:,0],np.zeros(10),circ(.15,10)[:,1]]),circ(.03,5),up=(0,1,0),closed=True,col=IRON)
    lathe('metal',[(0,1.18),(.18,1.2),(.36,1.32),(.44,1.5),(.47,1.52),(.47,1.57),(.42,1.57),(.36,1.42),(0,1.40)],11,col=BRONZE)
    for i in range(4):
        with at(T(rng.uniform(-.24,.24),1.47,rng.uniform(-.24,.24))): rock('ember',.1,rng,0,.7)
    FIRES.append((FRAME[-1]@[0,1.55,0,1])[:3])
def candles(n,R_=.4):
    for i in range(n):
        a=rng.uniform(0,6.3); q=R_*np.sqrt(rng.random()); h=rng.uniform(.08,.38); r=rng.uniform(.025,.045)
        with at(T(q*np.cos(a),0,q*np.sin(a))):
            lathe('plain',[(r*1.35,0),(r,h),(0,h)],5,col=WAX); lathe('ember',[(0,h),(.014,h+.03),(.010,h+.055),(0,h+.095)],3)
def sword(col=STEEL,L=1.15):
    sweep('metal',np.array([(0,-.1,0),(0,L,0)]),[(-.05,0),(0,.013),(.05,0),(0,-.013)],up=(0,0,1),col=col,smooth=15)
    with at(T(0,L,0)): box('metal',.30,.045,.05,.012,col=IRON)
    lathe('metal',[(.017,L),(.017,L+.2),(.035,L+.22),(.03,L+.27),(0,L+.28)],6,col=RUST)
def chain(a,b,sag,link=.33):
    a,b=np.array(a,float),np.array(b,float); n=int(np.linalg.norm(b-a)*1.08/link); u=np.linspace(0,1,n+1); P=a+(b-a)*u[:,None]; P[:,1]-=sag*4*u*(1-u)
    for i in range(n):
        d=P[i+1]-P[i]; m=(P[i]+P[i+1])/2; L=np.linalg.norm(d); d/=L; s=np.cross(d,(0,1,0) if abs(d[1])<.9 else (1,0,0)); s/=np.linalg.norm(s); e=s if i%2 else np.cross(d,s); f=np.cross(d,e)
        c=circ(1,5); sweep('metal',m+c[:,:1]*d*L*.62+c[:,1:]*e*.075,circ(.03,3),up=f,closed=True,col=IRON)
def cage():
    for y,r in((0,.42),(.6,.45),(1.2,.42)): c=circ(r,10); sweep('metal',np.column_stack([c[:,0],np.full(10,y),c[:,1]]),circ(.022,4),up=(0,1,0),closed=True,col=RUST)
    for i in range(8):
        a=i*np.pi/4; q=np.array([(.42,0),(.45,.6),(.42,1.2),(.2,1.55),(0,1.7)]); sweep('metal',np.column_stack([q[:,0]*np.cos(a),q[:,1],q[:,0]*np.sin(a)]),circ(.016,3),up=(-np.sin(a),0,np.cos(a)),col=RUST,cap=False)
def banner(w,h,seed):
    r=np.random.default_rng(seed); nx,ny=8,6; X=np.linspace(-w/2,w/2,nx+1); P=np.zeros((ny+1,nx+1,3)); cut=1-.05-.30*r.random(nx+1)**1.5; cut[[0,-1]]*=.8
    for i in range(nx+1):
        y=np.linspace(0,1,ny+1); P[:,i]=np.stack([np.full(ny+1,X[i])*(1-.12*y),-y*h*cut[i],.10*np.sin(i*1.5+y*2.5)*(.3+y)+.12*y],-1)
    g=grid(P); g=np.concatenate([g,g[:,::-1]]); add('plain',g,col=np.where(np.tile(((np.arange(ny*nx)//nx==0)|(np.arange(ny*nx)%nx==0)|(np.arange(ny*nx)%nx==nx-1)),4)[:,None],np.array([.36,.24,.08]),np.array(RED)),closed=False,smooth=80)
    with at(T(0,.03,0)@R('z',90)): lathe('metal',[(.035,-w/2-.2),(.035,w/2+.2)],6,col=IRON)
    e=np.array([(0,0,.0)]); m=[(0,-.33),(.17,-.62),(.05,-.62),(.05,-1.5),(-.05,-1.5),(-.05,-.62),(-.17,-.62)]
def tree(h,seed):
    r=np.random.default_rng(seed)
    def br(p,d,L,rad,dep):
        n=[6,4,3,2][dep]; P=[p]
        for i in range(n): d=d+r.normal(0,.20,3)+[0,.05,0]; d/=np.linalg.norm(d); P.append(P[-1]+d*L/n)
        P=np.array(P); end=.12 if dep==3 else .5; sweep('plain',P,circ(rad,[7,5,4,3][dep]),scale=np.linspace(1,end,n+1),up=(.3,.1,1),col=BARK,smooth=70,cap=False)
        if dep<3:
            for k in range([4,3,2][dep]):
                j=r.integers(n//2,n+1); e=d+r.normal(0,.75,3)+[0,.15,0]; e/=np.linalg.norm(e); br(P[j],e,L*r.uniform(.45,.7),rad*(.55),dep+1)
    br(np.array([0,-.2,0.]),np.array([.1,1,.05]),h*.55,h*.045,0)
def rubble(n,sx,sz,big=.55,mat=('wall','trim')):
    for i in range(int(n*.72)):
        x,z=rng.normal(0,sx/2),rng.normal(0,sz/2); s=big*rng.uniform(.3,1)**1.3
        wp=FRAME[-1]@[x,0,z,1]
        if np.hypot(wp[0],wp[2])<18.2+s*1.3: continue
        with at(T(x,s*.28,z)@R('y',rng.uniform(0,360))@R('x',rng.uniform(-25,25))@R('z',rng.uniform(-20,20))):
            if rng.random()<.6: box(mat[rng.integers(2)],s*1.5,s*.8,s,.13*s,jit=.09*s,rng=rng)
            else: rock('trim',s*.6,rng,0)
def drum(r,L): 
    lathe('trim',[(0,-L/2),(r*.95,-L/2),(r,-L/2+.05),(r,L/2-.05),(r*.95,L/2),(0,L/2)],16,rad=lambda a,y,q:q*(1+.05*np.cos(a*10)),smooth=30)
def tomb(seed):
    r=np.random.default_rng(seed); w,h=r.uniform(.55,.8),r.uniform(.9,1.5); A=garch(w,h*.72,.8,4)
    wall('trim',A[:,0],lambda i:[((0,0),(A[i,1],A[i+1,1]))],.17)
    with at(T(0,0,0)): box('trim',w*1.3,.16,.4,.04,base=True)
# ---------- floor + ground ----------
def floor():
    TH=96; t=[];uv=[];col=[]
    edges=[(0,.8),(.8,2),(2,4),(4,6),(6,8),(8,10),(10,12),(12,14),(14,16),(16,18),(18,18.6),(18.6,20.6),(20.6,22.6),(22.6,24.6),(24.6,27)]
    for b,(r0,r1) in enumerate(edges):
        ring=b in(10,); th=np.linspace(0,2*np.pi,TH+1); rr=np.array([r0,r1],float); P=np.stack([rr[:,None]*np.sin(th),np.zeros((2,TH+1)),-rr[:,None]*np.cos(th)],-1)
        if b==0: U=np.stack([P[...,0]/7+.86,P[...,2]/7*.3+.4375],-1)
        else:
            k=max(1,round(np.pi*(r0+r1)/4)); off=.37*b; U=np.stack([np.repeat((th/(2*np.pi)*k+off)[None],2,0),np.repeat(np.array([[(b%2)*.5],[(b%2)*.5+(.125 if ring else .25 if b==1 else .5)]]),TH+1,1)],-1)
        g=grid(P); gu=grid(U); f=np.cross(g[:,1]-g[:,0],g[:,2]-g[:,0])[:,1]<0; g[f]=g[f][:,::-1]; gu[f]=gu[f][:,::-1]
        add('floor',g,gu,(1,1,1),closed=False)
def band(P,w,seed,col=(.42,.29,.12),gaps=.07):
    """Metal strip along a line on the floor: dark groove, bevelled edge, worn and missing pieces.
    Each corner also stores its line for arena-look.js: offset from the middle (x,z), half the full width, average colour."""
    r=np.random.default_rng(seed); P=np.array(P,float); d=np.gradient(P,axis=0); d/=np.linalg.norm(d,axis=1)[:,None]; n=np.stack([-d[:,1],d[:,0]],-1); off=np.array([-.5*w-.035,-.5*w,-.3*w,.3*w,.5*w,.5*w+.035]); Y=[.002,.003,.007,.007,.003,.002]
    G=np.stack([np.column_stack([P[:,0]+o*n[:,0],np.full(len(P),y),P[:,1]+o*n[:,1]]) for o,y in zip(off,Y)]); wear=np.interp(np.arange(len(P)-1),np.arange(0,len(P)+3,3),r.uniform(.25,1,len(np.arange(0,len(P)+3,3))))
    H=.5*w+.035; g_=np.array([.040,.038,.036]); S_=np.stack([np.column_stack([o*n,np.full(len(P),H)]) for o in off])
    for i in range(len(P)-1):
        if r.random()<gaps: continue
        for j in range(5):
            q=G[[j,j+1,j+1,j],[i,i,i+1,i+1]]; t=np.array([q[[0,1,2]],q[[0,2,3]]]); mean=(g_*.07+np.array(col)*wear[i]*.84*w)/(2*H); e=np.column_stack([S_[[j,j+1,j+1,j],[i,i,i+1,i+1]],np.tile(mean,(4,1))]); e=np.array([e[[0,1,2]],e[[0,2,3]]])
            if np.cross(t[0,1]-t[0,0],t[0,2]-t[0,0])[1]<0: t=t[:,::-1]; e=e[:,::-1]
            if j in(0,4): add('plain',t,col=g_,closed=False,thin=e)
            else: add('metal',t,col=np.array(col)*wear[i]*(.6 if j!=2 else 1),closed=False,smooth=5,thin=e)
def inlay():
    for q,(r0,w) in enumerate(((4.0,.10),(4.26,.06),(2.0,.06),(12.0,.09))):
        a=np.linspace(0,2*np.pi,int(30+r0*8)+1); band(np.stack([r0*np.sin(a),-r0*np.cos(a)],-1),w,q)
    pt=lambda i,q:np.array((q*np.sin(i*np.pi/4),-q*np.cos(i*np.pi/4))); line=lambda p,q:p+(q-p)*np.linspace(0,1,max(2,int(np.linalg.norm(q-p)/.35)))[:,None]
    for i in range(8): band(line(pt(i,3.9),pt(i+3,3.9)),.07,20+i); band(line(pt(i,4.3),pt(i,4.9 if i%2 else 11.9)),.065,40+i)
def curb(gap=24,tone=1.):
    """Edge of the open circle: single worn kerb stones, and heaved slabs behind them."""
    r=np.random.default_rng(31); n=118
    for i in range(n):
        a=i*360/n
        if r.random()<.10 or min(a,360-a)<gap: continue
        with at(polar(a,18.36,-.05)@R('y',r.uniform(-1.5,1.5))@R('x',r.uniform(-2.5,2.5))): box('trim',2*np.pi*18.36/n-.03,r.uniform(.11,.17),.42,.03,col=tone*r.uniform(.6,1.0),jit=.012,rng=r,base=True)
    for i in range(150):
        a=r.uniform(28,332)
        with at(polar(a,r.uniform(19.2,25.2),r.uniform(-.07,-.01))@R('y',r.uniform(0,360))@R('x',r.uniform(-7,7))@R('z',r.uniform(-7,7))): box('trim',r.uniform(.5,1.1),.13,r.uniform(.4,.8),.03,col=r.uniform(.45,.85),jit=.03,rng=r)
    for i in range(900):                                          # gravel, thick where walls have come down
        a=r.choice([76,247,303,312,67,20,135,270])+r.normal(0,13); q=18.7+abs(r.normal(0,2.6)); s_=.035+.11*r.random()**3
        if q>25.4 or min(a%360,360-a%360)<17: continue
        with at(polar(a,q,s_*.25)): rock('trim',s_,r,0,.7,col=r.uniform(.5,1.0))
def grass(n,sx,sz):
    t=[]
    for i in range(n):
        x,z=rng.normal(0,sx/2),rng.normal(0,sz/2); a=rng.uniform(0,6.3); w=.012; h=rng.uniform(.15,.48); l=rng.uniform(-.2,.2,2); c,s_=np.cos(a)*w,np.sin(a)*w
        t.append([(x-c,0,z-s_),(x+c,0,z+s_),(x+l[0],h,z+l[1])])
    t=np.array(t); add('plain',np.concatenate([t,t[:,::-1]]),col=(.30,.235,.085),closed=False)
def ground():
    th=np.linspace(0,2*np.pi,49); R_=np.array([26.9,30,34,40,50,65,90,130]); Y=np.array([-.02,-.1,-.6,-2.5,-6,-9,-11,-13]); r=np.random.default_rng(11); n=r.normal(0,1,(8,49)); n[:,-1]=n[:,0]; n[0]=0
    P=np.stack([R_[:,None]*np.sin(th),Y[:,None]+n*np.array([0,.18,.4,.8,1.2,1.5,2,2])[:,None],-R_[:,None]*np.cos(th)],-1); g=grid(P); f=np.cross(g[:,1]-g[:,0],g[:,2]-g[:,0])[:,1]<0; g[f]=g[f][:,::-1]
    add('trim',g,g[...,[0,2]]*.6,(.55,.55,.52),closed=False,smooth=80)
def skyline():
    r=np.random.default_rng(21)
    for i in range(15):
        a=i*24+r.uniform(-8,8); d=r.uniform(58,95)
        with at(polar(a,d,-10)):
            for k in range(r.integers(1,3)):
                w=r.uniform(2.2,4.5); h=r.uniform(14,34)*(1.25 if abs((a+180)%360-180)<70 else .85)
                with at(T(r.uniform(-8,8),0,r.uniform(-5,5))@R('y',r.uniform(0,45))):
                    c=(.4,.42,.46); lathe('trim',[(w,h*.2),(w*.95,h*.6),(w*1.1,h*.61),(w*.8,h*.63),(w*.78,h*.8),(w*.95,h*.81),(w*.6,h*.85),(w*.15,h*1.2),(0,h*1.35)],9,col=c)
                    for q in range(2):
                        with at(R('y',q*180)@T(w*.95,h*.6,0)): lathe('trim',[(w*.2,0),(w*.2,h*.08),(0,h*.24)],5,col=c)
def scene():
    floor(); inlay(); curb(); ground(); skyline(); stairs()
    with at(T(0,1.2,-26)): facade()
    with at(T(0,0,-25.9)): box('trim',24,1.2,3.6,.05,base=True)
    # pier state by index i (angle 11.25+22.5i): height, broken
    st={0:(8,0),1:(8,0),2:(8,0),3:(4.4,1),4:(8,0),5:(8,0),6:(8,0),7:(8,0),8:(8,0),9:(8,0),10:(5.2,1),11:(8,0),12:(8,0),13:(8,0),14:(8,0),15:(8,0)}
    for i,(h,b) in st.items():
        with at(polar(11.25+22.5*i,20.6)): pier(h,broken=bool(b))
        if h==8:
            with at(polar(11.25+22.5*i,20.6,8.35)):   # upper shaft and pinnacle
                nb=[st[(i-1)%16][0]==8,st[(i+1)%16][0]==8]
                box('trim',1.25,3.0 if all(nb) else 1.5,1.25,.07,base=True)
                if all(nb) and i not in(15,14):
                    with at(T(0,3.0+1.4,0)): spire(.5,2.6)
                    with at(T(0,3.0,0)): box('trim',1.0,1.4,1.0,.08,base=True)
    bay=2*20.6*np.sin(np.radians(11.25)); ruin={0:None,1:0,2:.9,3:None,4:None,5:.8,6:0,7:0,8:0,9:.7,10:None,11:None,12:.9,13:None,14:1.1,15:1.0}
    # bay b lies between pier b-1 and b, centred on angle 22.5*b
    rr=20.6*np.cos(np.radians(11.25))
    for b in range(16):
        if ruin[b] is None: continue
        with at(polar(22.5*b,rr)): archbay(bay-1.5,8.35-1.2 if False else 8.35,14.25,1.0,b,ruin[b])
    # fallen half-arches where the ring is broken
    for b,s in((3,-1),(13,-1),(13,1)):
        with at(polar(22.5*b,rr)):
            A=garch(bay-1.5,8.35,.95,9); L=A[:5] if s<0 else A[-5:]
            if st[(b-1)%16 if s<0 else b][0]==8:
                x=L[:,0]; e_=np.linspace(1.3,.3,5) if s<0 else np.linspace(.3,1.3,5); wall('wall',x,lambda i:[((L[i,1],L[i+1,1]),(L[i,1]+e_[i],L[i+1,1]+e_[i+1]))],1.0,bev=.12); sweep('trim',np.column_stack([L,np.full(5,.5)]),np.array(MOLD)*1.25,up=(0,0,1))
    # outer wall
    ro=26.2; w=2*ro*np.tan(np.radians(11.25)); hs={2:(10,.5),3:(7,1),4:(9,.8),5:(10.5,.3),6:(10.5,.3),7:(10.5,0.2),9:(10.5,.2),10:(8.5,.9),11:(6,1),12:(9,.8),13:(4.2,.8),14:(5,1)}
    for b,(h,ru) in hs.items():
        with at(polar(22.5*b,ro)): lancet_wall(w,h,b+40,ru)
        with at(polar(22.5*b+11.25,ro+.1)):
            hb=min(h,hs.get(b+1,(6,0))[0])*.8; box('trim',1.5,hb,1.7,.22,base=True)
            with at(T(0,hb,0)): box('trim',1.1,.9,1.2,.36,base=True)
    # flying ribs between ring and outer wall
    for i in(1,4,5,6,8,9,11):
        with at(polar(11.25+22.5*i,20.6)):
            u=np.linspace(0,1,8); sweep('trim',np.column_stack([np.zeros(8),9.0-4.0*u**2,-.6-4.6*u]),[(-.3,-.35),(.3,-.35),(.3,.35),(-.3,.35)],up=(1,0,0),smooth=20)
    # south gatehouse
    with at(polar(180,24.2)):
        A=garch(4.6,3.6,.95,8); xs=np.concatenate([[-6.5,-5,-3.6],A[:,0],[3.6,5,6.5]]); lo=np.interp(xs,A[:,0],A[:,1])
        wall('wall',xs,lambda i:[((lo[i],lo[i+1]) if abs(xs[i]+xs[i+1])<4.6 else (0,0),(9.0+(.75 if i%2 else 0),)*2)],1.8,stones=.14,rng=np.random.default_rng(77))
        P=np.vstack([[[-2.3,0]],A,[[2.3,0]]]); sweep('trim',np.column_stack([P,np.full(len(P),.9)]),np.array(MOLD)*1.7,up=(0,0,1)); gate()
        for s in(-1,1):
            with at(T(s*7.2,0,0)): lathe('wall',[(2.0,0),(1.9,.6),(1.75,.8),(1.75,5.5),(1.75,10.9),(1.9,11.3),(2.1,11.5),(2.1,12.35),(2.0,12.45),(1.6,12.45),(1.6,11.9)],22)
    # statues: colossi at the stairs, sentinels in the ring
    for s in(-1,1):
        with at(T(s*8.9,0,-19.9)@R('y',-s*14)): 
            plinth(2.4,1.5)
            with at(T(0,1.5,0)@S(1.75)): statue(size='big')
            with at(T(0,1.5,1.05)): candles(9,.25)
    for a,sd in((45,5),(112.5,7),(135,8),(202.5,9),(247.5,10),(292.5,11),(157.5,12)):
        with at(polar(a,20.9)@R('y',rng.uniform(-6,6))):
            plinth(1.5,1.1)
            if sd!=11:
                with at(T(0,1.1,0)): statue(seed=sd)
            else:
                with at(T(0,1.0,0)): rubble(4,.6,.6,.4)
        with at(polar(a,19.75)@T(rng.uniform(-.7,.7),0,0)): candles(7,.35)
    for a in(24,-24,67.5,-67.5,101,-124,146,-157): 
        with at(polar(a,19.0)): brazier()
    # debris
    for a,r,n,sx,sz,b in((76,21.5,34,3.5,2.6,.75),(247,22.5,20,4,2.5,.7),(303.5,20.8,26,3.6,2.4,.8),(312,24.5,18,5,2,.8),(67,24,16,3,2,.7),(20,23.6,12,2,2,.6),(188,21.8,8,2.4,1,.35),(135,23.8,10,3,1.5,.5),(338,22.8,14,2,1.6,.6),(270,23.8,12,3,1.5,.55)):
        with at(polar(a,r)): rubble(n,sx,sz,b)
    for a,r,y,rx,L in((84,19.6,.62,90,2.4),(294,19.9,.62,90,1.9),(311,19.8,.62,90,1.5),(236,20.4,.62,90,2.2)):
        with at(polar(a,r,y)@R('y',rng.uniform(-50,50))@R('x',rx)): drum(.66,L)
    for i in range(20):
        a=rng.choice([rng.uniform(36,84),rng.uniform(92,170),rng.uniform(190,262),rng.uniform(275,322)]); 
        with at(polar(a,rng.uniform(18.6,19.6),-.05)@R('y',rng.uniform(0,360))@R('x',rng.uniform(-16,16))@R('z',rng.uniform(-14,14))): sword(L=rng.uniform(.8,1.1))
    for i in range(20):
        with at(polar(rng.uniform(35,325),rng.uniform(20.2,25.5))): grass(26,1.0,.8)
    for i in range(7):
        with at(T(rng.choice([-1,1])*rng.uniform(3.4,5.6),.2*(1+i%4),-19.2-.55*(i%4))): candles(5,.2)
    for i in range(16):
        a=rng.uniform(95,265); 
        if abs(a-180)<16: continue
        with at(polar(a,rng.uniform(22.4,24.6))@R('y',rng.uniform(-25,25))@R('x',rng.uniform(-9,9))): tomb(i)
    for a,h,s in((90,8.0,2),(309,8.6,4),(238,7.0,6),(56,9,8)):
        with at(polar(a,23.6)): tree(h,s)
    for i in(1,5,6,8,9,12):
        with at(polar(11.25+22.5*i,19.45,7.1)): banner(1.15,3.9,i)
    for s in(-1,1):
        with at(T(s*5.6,8.8,-24.75)): banner(1.9,5.6,30+s)
    p=lambda i,y:(polar(11.25+22.5*i,20.0,y)@[0,0,0,1])[:3]
    chain(p(5,8.2),p(6,8.2),1.6); chain(p(1,8.2),p(2,8.2),1.5)
    for a,y in((135,5.0),(202.5,5.6)):
        with at(polar(a,20.2,y)): cage()
        q=(polar(a,20.2,y+1.7)@[0,0,0,1])[:3]; chain(q,(q[0],13.75,q[2]),0)
COLUMNS=[8,8,8,4.4,8,8,8,8,8,8,5.2,8,8,8,8,8]; INFO=dict(moon_direction=[-12,18,-14])
