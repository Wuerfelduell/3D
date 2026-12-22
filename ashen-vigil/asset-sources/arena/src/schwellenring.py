"""Der Schwellenring bei Dunscar: a limestone court with an old turntable, signal masts, gas lamps and an engine shed."""
import numpy as np
from geo import *
import ruins
from ruins import band, curb, floor, ground, rubble, rough
rng=np.random.default_rng(12); FIRES=[]; FIRE_LIFT=0.; FIRE_NAME='LIGHT_gas'
IRON=(.075,.085,.095); RAIL=(.30,.30,.31); BRASS=(.50,.34,.13); RED=(.36,.045,.03); WHITE=(.62,.60,.54); WOOD=(.13,.085,.055); GREY=(.17,.155,.14); SLATE=(.13,.16,.20); BLACK=(.028,.030,.034); COAL=(.02,.021,.024)
GATES=(-9.9,-3.3,3.3,9.9); FRONT=-25.2; TABLE=5.2; GAUGE=1.5
def bar(a,b,w,mat='metal',col=IRON,d=None):
    """Straight square bar from a to b."""
    a,b=np.array(a,float),np.array(b,float); t=(b-a)/np.linalg.norm(b-a); up=(0,0,1) if abs(t[2])<.8 else (0,1,0); d=d or w
    sweep(mat,[a,b],[(-w/2,-d/2),(w/2,-d/2),(w/2,d/2),(-w/2,d/2)],col=col,up=up,smooth=20)
def rod(a,b,r,mat='metal',col=IRON,n=6):
    a,b=np.array(a,float),np.array(b,float); t=(b-a)/np.linalg.norm(b-a); sweep(mat,[a,b],circ(r,n),col=col,up=(0,0,1) if abs(t[2])<.8 else (0,1,0))
def stoneblock(w,h,d,seed,col=1.):
    r=np.random.default_rng(seed); box('trim',w,h,d,.05,base=True,jit=.02,rng=r,col=col)
# ---------- signal mast ----------
def arm(L=2.3,angle=0,broken=False):
    """Semaphore arm: red with a white band, notched end, lamp glasses beside the post."""
    with at(R('z',angle)):
        X=[(.22,RED),(.62*L,WHITE),(.80*L,RED),(L,None)] if not broken else [(.22,RED),(.5*L,None)]
        for (x0,c),(x1,_) in zip(X,X[1:]):
            with at(T((x0+x1)/2,0,.03)): box('plain',x1-x0,.34+.10*x1/L,.05,.01,col=c)
        for s in(-1,1): bar((.2,s*.17,.03),(X[-1][0],s*(.17+.05*X[-1][0]/L),.03),.035)
        with at(T(-.05,0,.0)@R('x',90)): lathe('metal',[(0,-.09),(.13,-.09),(.13,.09),(0,.09)],10,col=IRON)
        for x,c in((-.36,(.5,.06,.04)),(-.68,(.05,.30,.26))):
            with at(T(x,0,.03)@R('x',90)): lathe('metal',[(.15,-.03),(.18,-.03),(.18,.05),(.15,.05)],12,col=IRON); lathe('glass',[(0,.0),(.15,0),(.15,.03),(0,.03)],12,col=c)
        bar((-.9,0,.0),(.2,0,.0),.07)
def mast(h,seed,arms=1,broken=False):
    r=np.random.default_rng(seed)
    with at(R('y',r.uniform(-6,6))):
        box('trim',1.55,.35,1.55,.07,base=True,jit=.02,rng=r)
        with at(T(0,.35,0)): box('trim',1.28,.62,1.28,.08,base=True,jit=.02,rng=r)
        with at(T(0,.97,0)): box('trim',1.42,.16,1.42,.05,base=True)
        y0=1.13; H=h if not broken else h*.55; w=lambda y:.40-.24*(y-y0)/(h-y0); C=[(-1,-1),(1,-1),(1,1),(-1,1)]
        for a,b in C: bar((a*w(y0),y0,b*w(y0)),(a*w(H),H+(r.uniform(-.5,.3) if broken else 0),b*w(H)),.085)
        n=int(round((H-y0)/.95)); Y=np.linspace(y0+.05,H,n+1)
        for k in range(n):
            for q in range(4):
                a,b=C[q],C[(q+1)%4]; u,v=w(Y[k]),w(Y[k+1]); bar((a[0]*u,Y[k],a[1]*u),(b[0]*v,Y[k+1],b[1]*v),.032); bar((b[0]*u,Y[k],b[1]*u),(a[0]*v,Y[k+1],a[1]*v),.032); bar((a[0]*v,Y[k+1],a[1]*v),(b[0]*v,Y[k+1],b[1]*v),.045)
        for a,b in C:
            with at(T(a*w(y0),y0,b*w(y0))): box('metal',.22,.05,.22,.01,col=IRON)
        x=w(y0)+.13                                                 # ladder at the back
        for s in(-1,1): bar((s*.17,y0,-x),(s*.14,H-.3,-w(H)-.10),.028)
        for y in np.arange(y0+.2,H-.3,.34): z=np.interp(y,[y0,H],[-x,-w(H)-.10]); rod((-.17,y,z),(.17,y,z),.012,n=4)
        if broken:
            with at(T(.9,.05,1.0)@R('y',35)@R('x',90)): arm(2.2,8,True)
            return
        lathe('metal',[(.30,H),(.30,H+.09),(.16,H+.12),(.13,H+.42),(.20,H+.46),(.20,H+.52),(.05,H+.62),(.09,H+.74),(.0,H+1.02)],10,col=IRON)
        for k in range(arms):
            y=H-.75-1.5*k; an=[-38,0,32,-12][(seed+k)%4]
            with at(T(0,y,w(y)+.08)): arm(2.3-.35*k,an)
            rod((-.42,y-.05,w(y)+.05),(-.30,1.5,w(1.5)+.05),.013,n=4)
        with at(T(0,2.15,w(2.15)+.16)): box('metal',.34,.46,.24,.03,col=(.10,.12,.12))        # relay case
# ---------- gas lamp ----------
def lamp():
    box('trim',.72,.22,.72,.05,base=True,jit=.01,rng=rng)
    lathe('metal',[(.24,.22),(.24,.34),(.17,.42),(.20,.60),(.13,.72),(.095,.95),(.10,1.0),(.07,1.06),(.055,2.35),(.09,2.40),(.09,2.46),(.05,2.52),(.05,2.66)],12,col=IRON)
    for s in(-1,1): rod((0,2.28,0),(s*.36,2.28,0),.018); lathe_at(s*.36,2.28,0)
    g=.15; G=.215; y0,y1=2.70,3.16
    with at(T(0,2.68,0)): box('metal',.34,.05,.34,.012,col=IRON)
    for a,b in((-1,-1),(1,-1),(1,1),(-1,1)): bar((a*g,y0,b*g),(a*G,y1,b*G),.028)
    for q in range(4):
        with at(R('y',90*q)):
            t=np.array([[(-g,y0,g),(g,y0,g),(G,y1,G)],[(-g,y0,g),(G,y1,G),(-G,y1,G)]])*np.array([.96,1,.96]); add('glass',t,col=(1.0,.60,.20),closed=False)
    lathe('metal',[(.34,y1),(.34,y1+.04),(.20,y1+.20),(.10,y1+.25),(.10,y1+.33),(.13,y1+.35),(.0,y1+.44)],4,col=IRON,phase=np.pi/4,smooth=20)
    FIRES.append((FRAME[-1]@[0,2.94,0,1])[:3])
def lathe_at(x,y,z):
    with at(T(x,y,z)): lathe('metal',[(0,-.03),(.032,0),(0,.03)],6,col=BRASS)
# ---------- floor: turntable and tracks ----------
def rails(p,q,seed,ties=True,bed=True):
    """Pair of rails let into the ground, flush, between two points (x,z), with worn timbers."""
    p,q=np.array(p,float),np.array(q,float); L=np.linalg.norm(q-p); d=(q-p)/L; n=np.array([-d[1],d[0]]); r=np.random.default_rng(seed); pts=lambda o:p+n*o+d*np.linspace(0,L,max(2,int(L/.6)))[:,None]
    if ties:
        for s in np.arange(.35,L,.72):
            if r.random()<.12: continue
            c=p+d*s; w=.13; h=1.18+r.uniform(-.08,.06); k=r.uniform(.45,1.1); Q=[c+n*a*h+d*b*w for a,b in((-1,-1),(1,-1),(1,1),(-1,1))]; t=np.array([[(v[0],.0035,v[1]) for v in Q]])[0]; f=np.array([t[[0,1,2]],t[[0,2,3]]])
            if np.cross(f[0,1]-f[0,0],f[0,2]-f[0,0])[1]<0: f=f[:,::-1]
            uv=np.array([(0,0),(2.3,0),(2.3,.26),(0,.26)]); add('plain',f,np.array([uv[[0,1,2]],uv[[0,2,3]]]) if np.cross(t[1]-t[0],t[2]-t[0])[1]>=0 else np.array([uv[[2,1,0]],uv[[3,2,0]]]),col=np.array(WOOD)*k*.8,closed=False)
    for s in(-1,1): band(pts(s*GAUGE/2),.085,seed*7+s,(.22,.21,.20),0.)
def turntable():
    a=np.linspace(0,2*np.pi,97); ring=lambda q:np.stack([q*np.sin(a),-q*np.cos(a)],-1)
    band(ring(TABLE),.12,1,(.26,.20,.15),.0); band(ring(TABLE-.22),.05,2,RAIL,.0); band(ring(TABLE+.75),.03,3,(.06,.055,.05),.0); band(ring(1.0),.07,4,BRASS,.0)
    for i in range(24):
        t=i*np.pi/12; p=np.array([np.sin(t),-np.cos(t)]); band([p*(TABLE+.06),p*(TABLE+.75)],.03,60+i,(.06,.055,.05),.0)
    an=np.radians(26); d=np.array([np.sin(an),-np.cos(an)]); rails(-d*(TABLE-.3),d*(TABLE-.3),5)
    n=np.array([-d[1],d[0]])                                        # walkway plates on both sides of the bridge
    for s in(-1,1):
        band([n*s*1.45-d*(TABLE-.75),n*s*1.45+d*(TABLE-.75)],.05,8+s,(.20,.17,.14),.0)
    for i in range(12):
        t=i*np.pi/6; p=np.array([np.sin(t),-np.cos(t)])*(TABLE-.22); 
        with at(T(p[0],-.095,p[1])): lathe('metal',[(.09,0),(.09,.105),(0,.108)],8,col=(.22,.17,.13))
def tracks():
    for i,x in enumerate(GATES):
        e=np.array([x,FRONT+.4]); s=np.array([x*.10,-(TABLE+.95)]); d=(e-s)/np.linalg.norm(e-s); rails(s+d*.05,e,11+i)
    rails((-2.6,TABLE+.6),(-9.5,19.5),21); rails((3.4,4.9),(13.2,14.2),22)
# ---------- engine shed ----------
def shed():
    """Front with four gates, slate roof, chimneys. Local z=0 is the front face, +z looks at the court."""
    W=14.2; top=7.4; w=4.5; A=garch(w,3.7,.5,10); r=np.random.default_rng(4)
    xs=np.unique(np.round(np.concatenate([[-W,W]]+[A[:,0]+g for g in GATES]+[np.linspace(-W,W,30)]),3)); k=[xs[0]]
    for v in xs[1:]:
        if v-k[-1]>.08: k.append(v)
    for g in GATES:                                                 # keep the edges of the gates exact
        for e in(-w/2,w/2): i=int(np.argmin(np.abs(np.array(k)-(g+e)))); k[i]=g+e
    xs=np.array(k)
    def f(i):
        a,b=xs[i],xs[i+1]; m=(a+b)/2
        for g in GATES:
            if abs(m-g)<w/2: return [((np.interp(a-g,A[:,0],A[:,1]),np.interp(b-g,A[:,0],A[:,1])),(top,top))]
        return [((0,0),(top,top))]
    wall('wall',xs,f,.9,stones=.22,rng=r,dy=1.)
    for g in GATES:                                                 # voussoirs, one by one
        for j in range(15):
            t=np.pi*(j+.5)/15
            with at(T(g-(w/2+.24)*np.cos(t),3.7+(w/2+.24)*np.sin(t),.12)@R('z',90-np.degrees(t))): box('trim',.47 if j!=7 else .55,.50 if j!=7 else .72,1.0,.035,jit=.012,rng=r,col=r.uniform(.8,1.15))
        for s in(-1,1):
            for q in range(10):
                with at(T(g+s*(w/2+.20),q*.37,.12)): box('trim',.46 if q%2 else .62,.355,1.0,.03,base=True,jit=.012,rng=r,col=r.uniform(.8,1.15))
        # fanlight with bars, warm light behind it
        F=np.array([(g-(w/2-.05)*np.cos(t),3.75+(w/2-.05)*np.sin(t),-.25) for t in np.linspace(0,np.pi,13)]); c=np.array([g,3.75,-.25]); add('glass',np.array([(c,F[i+1],F[i]) for i in range(12)]),col=(.62,.33,.10),closed=False)
        for t in np.linspace(0,np.pi,7): bar((g,3.75,-.2),(g-(w/2)*np.cos(t),3.75+(w/2)*np.sin(t),-.2),.07)
        P=np.array([(g-1.25*np.cos(t),3.75+1.25*np.sin(t),-.2) for t in np.linspace(0,np.pi,11)]); sweep('metal',P,circ(.035,5),up=(0,0,1),col=IRON)
        with at(T(g,3.72,-.1)): box('plain',w,.26,.34,.03,col=WOOD)
    for i,g in enumerate(GATES):                                    # plank doors, folded open
        for s in(-1,1):
            an=[78,105,96,66][i]*(1 if s<0 else .92)
            with at(T(g+s*(w/2-.04),0,.45)@R('y',s*(an-0))):
                for b in range(5):
                    with at(T(-s*(b+.5)*.42,.06,0)): box('plain',.40,3.55,.08,.012,base=True,col=np.array(WOOD)*r.uniform(.7,1.3))
                for y in(.5,1.85,3.2):
                    for z in(-.07,.07):
                        with at(T(-s*1.05,y,z)): box('metal',2.05,.13,.05,.012,col=IRON)
                bar((-s*.1,.55,.07),(-s*2.0,3.1,.07),.10,'plain',np.array(WOOD)*.8,.05)
    for i in range(int(4*W)):                                       # lamplight on the back wall, one pool behind each gate
        for q in range(14):
            x0=-W+i*.5; y=q*.5; c=max(np.exp(-((x0+.25-g)/1.3)**2) for g in GATES)*np.exp(-((y-1.3)/1.7)**2); add('glass',np.array([[(x0,y,-7.4),(x0+.5,y,-7.4),(x0+.5,y+.5,-7.4)],[(x0,y,-7.4),(x0+.5,y+.5,-7.4),(x0,y+.5,-7.4)]]),col=np.array([.085,.036,.010])*c+.0015,closed=False)
    with at(T(0,.02,-4.1)): box('plain',2*W-1,.04,6.8,.01,col=(.05,.048,.045))
    for x in(-W+.4,W-.4,-6.6,0,6.6):                                # piers between the gates
        with at(T(x,0,.62)): box('trim',1.0,5.7,.55,.06,base=True,jit=.015,rng=r)
        with at(T(x,5.7,.55)): box('trim',1.15,.28,.75,.08,base=True)
        with at(T(x,0,.72)): box('trim',1.25,.5,.8,.07,base=True)
    with at(T(0,top,.08)): box('trim',2*W+.6,.34,1.5,.09,base=True)
    for i in range(38):                                             # corbels under the eaves
        with at(T(-W+.4+i*(2*W-.8)/37,top-.34,.60)): box('trim',.24,.32,.36,.03,base=True)
    # roof in courses of slate
    z0,y0,z1,y1=.95,top+.34,-5.4,top+4.1
    for k in range(15):
        u0,u1=k/15,(k+1)/15+.02; n=36
        for i in range(n):
            if r.random()<.02: continue
            a=-W-.4+(i+(k%2)*.5)*(2*W+.8)/n; b=a+(2*W+.8)/n-.02; b=min(b,W+.4); j=r.uniform(-.012,.02); p=lambda x,u,e:(x,y0+(y1-y0)*u+e,z0+(z1-z0)*u)
            q=[p(a,u0,.07+j),p(b,u0,.07+j),p(b,u1,.01),p(a,u1,.01)]; o=[p(a,u0,0),p(b,u0,0)]; add('plain',np.array([(q[0],q[1],q[2]),(q[0],q[2],q[3]),(o[0],o[1],q[1]),(o[0],q[1],q[0])]),col=np.array(SLATE)*r.uniform(.6,1.25),closed=False,smooth=10)
    bar((-W-.5,y1+.05,z1),(W+.5,y1+.05,z1),.22,'metal',IRON)
    for x in GATES:                                                 # skylights
        sl=np.degrees(np.arctan2(y1-y0,z0-z1))
        with at(T(x,y0+(y1-y0)*.52+.16,z0+(z1-z0)*.52)@R('x',sl)):
            box('metal',2.5,.16,2.0,.03,col=IRON); t=np.array([(-1.1,.09,.85),(1.1,.09,.85),(1.1,.09,-.85),(-1.1,.09,-.85)]); add('glass',t[[[0,1,2],[0,2,3]]],col=(.30,.17,.06),closed=False)
            for q in(-.55,0,.55): bar((q,.11,-.85),(q,.11,.85),.045)
    for x in(-11.8,-6.6,0,6.6,11.8):
        with at(T(x,y0+2.0,-3.2)):
            box('wall',1.0,3.0,.9,.04,base=True)
            with at(T(0,3.0,0)): box('trim',1.25,.26,1.15,.06,base=True)
            for s in(-1,1):
                with at(T(s*.24,3.26,0)): lathe('trim',[(.17,0),(.14,.5),(.17,.52),(.17,.58),(0,.58)],10,col=(.55,.40,.32))
    # gable walls
    for s in(-1,1):
        with at(T(s*(W+.1),0,-3.4)@R('y',90)): wall('wall',np.linspace(-4.3,4.3,7),lambda i:[((0,0),tuple(top+.3+3.8*np.clip((v+4.3)/8.6 if s>0 else (4.3-v)/8.6,0,1)*.0+.0 for v in(0,0)))],.7,stones=.1,rng=r)
        with at(T(s*(W+.05),0,0)): add('wall',np.array([[(0,top+.2,.9),(0,top+.2,-5.4),(0,y1,-5.4)],[(0,top+.2,.9),(0,y1,-5.4),(0,top+.2,-5.4)]]),closed=False)
def loco():
    """Front of an old engine looking out of the shed. Local +z is forward."""
    with at(T(0,2.05,0)@R('x',90)): lathe('metal',[(0,.30),(.18,.30),(.22,.24),(.70,.18),(.86,.10),(.92,.02),(.92,-.06),(.88,-.10),(.88,-3.2)],28,col=BLACK)
    for i in range(16):
        t=i*np.pi/8
        with at(T(.80*np.cos(t),2.05+.80*np.sin(t),.14)@R('x',90)): lathe('metal',[(.03,0),(.03,.05),(0,.06)],5,col=IRON)
    bar((-.72,2.05,.26),(.72,2.05,.26),.07); rod((0,2.05,.3),(.26,2.28,.36),.022,col=BRASS); rod((0,2.05,.3),(0,2.05,.42),.05,col=BRASS)
    with at(T(0,2.85,-.55)): lathe('metal',[(.34,0),(.24,.16),(.21,.8),(.30,.95),(.33,1.02),(.33,1.08),(.22,1.08),(.2,.9)],16,col=BLACK)
    with at(T(0,2.88,-2.0)): lathe('metal',[(.36,0),(.33,.3),(.2,.52),(0,.6)],14,col=BRASS)
    with at(T(0,1.02,.35)): box('plain',2.5,.42,.16,.03,col=RED)
    for s in(-1,1):
        with at(T(s*.88,1.02,.43)@R('x',90)): lathe('metal',[(.12,0),(.10,.35),(.24,.37),(.24,.43),(0,.46)],14,col=IRON)
        with at(T(s*.78,1.52,.42)): lathe('metal',[(.13,-.16),(.15,-.14),(.15,.14),(.06,.2),(.06,.27),(0,.28)],10,col=IRON)
        with at(T(s*.78,1.52,.55)@R('x',90)): lathe('glass',[(.0,.03),(.10,.02),(.11,0)],12,col=(1,.62,.24) if s<0 else (.05,.04,.03))
        for z in(-.6,-1.7,-2.8):
            with at(T(s*.76,.52,z)@R('z',90)): lathe('metal',[(.10,-.06),(.44,-.05),(.52,-.05),(.52,.05),(.44,.05),(.10,.06)],20,col=IRON)
        with at(T(s*1.02,.95,-.7)@R('x',90)): lathe('metal',[(0,-.5),(.26,-.5),(.26,.4),(0,.4)],14,col=BLACK)
        with at(T(s*1.0,1.42,-1.6)): box('metal',.55,.05,3.3,.012,col=IRON)
    for i in range(3): bar((-.45+.45*i,.2,.4),(-.45+.45*i,.86,.36),.05)
# ---------- things around the ring ----------
def fence(a0,a1,r=22.4):
    n=max(1,int(round((a1-a0)*np.pi/180*r/1.5))); A=np.linspace(a0,a1,n+1); q=np.random.default_rng(int(a0*10)); P=lambda a,y:np.array([r*np.sin(np.radians(a)),y,-r*np.cos(np.radians(a))])
    for i,a in enumerate(A):
        with at(polar(a,r)@R('z',q.uniform(-4,4))): box('metal',.075,1.15,.075,.01,col=IRON,base=True); lathe('metal',[(.06,1.15),(.075,1.2),(0,1.34)],6,col=IRON)
        if i<n and q.random()>.10:
            for y in(.35,1.0): bar(P(a,y),P(A[i+1],y+q.uniform(-.02,.02)),.04)
            for u in np.linspace(0,1,7)[1:-1]:
                b=a+(A[i+1]-a)*u; rod(P(b,.12),P(b,1.12),.013,n=4)
def cliff(a0,a1,r0,h,seed):
    """Quarry face: benches of big sawn and broken limestone blocks."""
    r=np.random.default_rng(seed); y=-.3; lev=0
    while y<h:
        H=r.uniform(1.0,1.7); q=r0+lev*.55+(1.3 if lev%3==2 else 0); a=a0+r.uniform(0,3)
        while a<a1:
            w=r.uniform(1.0,3.0); da=np.degrees(w/q); edge=min(a-a0,a1-a-da)
            if y<h-1.6*(1+rough(a*.15,seed))-max(0,5-edge)*.35 or lev==0:
                with at(polar(a+da/2,q+r.uniform(-.35,.6),y)@R('y',r.uniform(-11,11))@R('z',r.uniform(-1.5,1.5))): box('trim',w-.04,H,2.6,r.uniform(.06,.16),base=True,jit=.09,rng=r,col=np.array([.95,1.,1.02])*r.uniform(.62,1.05))
            a+=da
        y+=H-.03; lev+=1
    for i in range(int((a1-a0)*.9)):                                # broken stone along the foot
        with at(polar(r.uniform(a0+1,a1-1),r0-1.5-abs(r.normal(0,.7)),.05)): rock('trim',r.uniform(.2,.75),r,0,.75,col=r.uniform(.6,1.1),rough=.3)
def watercrane():
    box('trim',1.2,.4,1.2,.07,base=True); lathe('metal',[(.30,.4),(.30,.55),(.20,.65),(.17,3.3),(.24,3.36),(.24,3.55),(.12,3.65),(.10,3.95),(0,4.05)],14,col=(.09,.11,.11))
    rod((0,3.42,0),(0,3.42,2.6),.11,n=10,col=(.09,.11,.11)); P=np.array([(0,3.42,2.55),(0,3.36,2.8),(0,3.1,2.9),(0,2.2,2.9)]); sweep('plain',P,circ(.10,9),scale=[1,1,1.05,1.2],up=(1,0,0),col=(.07,.06,.05)); rod((0,3.95,0),(0,3.5,2.2),.02)
    with at(T(.0,1.5,.24)@R('x',90)): lathe('metal',[(.24,-.02),(.28,0),(.24,.02)],14,col=RED)
def tub(load=True):
    """Mine tub full of lime."""
    P=lambda s,y:(s*(.42+.16*y),.45+.75*y); 
    for s in(-1,1):
        t=[(s*.42,.45,-.7),(s*.42,.45,.7),(s*.60,1.2,.75),(s*.60,1.2,-.75)]; g=np.array(t)[[[0,1,2],[0,2,3]]]; add('metal',np.concatenate([g,g[:,::-1]]),col=(.20,.10,.06),closed=False)
        t=[(-.42,.45,s*.7),(.42,.45,s*.7),(.60,1.2,s*.75),(-.60,1.2,s*.75)]; g=np.array(t)[[[0,1,2],[0,2,3]]]; add('metal',np.concatenate([g,g[:,::-1]]),col=(.20,.10,.06),closed=False)
        bar((s*.60,1.2,-.77),(s*.60,1.2,.77),.06,col=IRON); bar((-.6,1.2,s*.75),(.6,1.2,s*.75),.06,col=IRON); bar((-.55,.40,s*.4),(.55,.40,s*.4),.09,col=IRON)
        for z in(-.42,.42):
            with at(T(s*.46,.24,z)@R('z',90)): lathe('metal',[(.05,-.05),(.20,-.03),(.24,-.03),(.24,.03),(.20,.03),(.05,.05)],14,col=IRON)
    if load:
        for i in range(16):
            with at(T(rng.uniform(-.42,.42),1.05+rng.uniform(0,.28),rng.uniform(-.55,.55))): rock('trim',rng.uniform(.13,.24),rng,0,.8,col=rng.uniform(.9,1.3))
def sleepers(n,seed):
    r=np.random.default_rng(seed)
    for k in range(n):
        for j in range(4):
            with at(T(0,k*.17,0)@R('y',90*(k%2)+r.uniform(-3,3))@T(0,0,(j-1.5)*.42)): box('plain',2.2,.16,.26,.02,base=True,col=np.array(WOOD)*r.uniform(.6,1.3))
def wheelset():
    for s in(-1,1):
        with at(T(s*.72,.5,0)@R('z',90)): 
            lathe('metal',[(.07,-.05),(.12,-.05),(.12,.05),(.07,.05)],12,col=IRON); lathe('metal',[(.42,-.05),(.50,-.05),(.50,.04),(.42,.05),(.42,-.05)],24,col=(.20,.12,.08),smooth=30)
            for q in range(8): t=q*np.pi/4; bar((.1*np.cos(t),0,.1*np.sin(t)),(.44*np.cos(t),0,.44*np.sin(t)),.045,col=IRON)
    rod((-.75,.5,0),(.75,.5,0),.06)
def crate(s,seed):
    r=np.random.default_rng(seed); box('plain',s,s*.8,s*.9,.02,base=True,col=np.array(WOOD)*.7)
    for y in(.08,.40,.72):
        for z in(-1,1):
            with at(T(0,s*y,z*s*.45)): box('plain',s*1.03,s*.16,.05,.015,col=np.array(WOOD)*r.uniform(1,1.6))
    for x in(-1,1):
        for z in(-1,1):
            with at(T(x*s*.48,0,z*s*.45)): box('plain',.09,s*.8,.09,.015,base=True,col=np.array(WOOD)*1.2)
def tuft(n,sx,sz,h=.42):
    t=[]
    for i in range(n):
        x,z=rng.normal(0,sx/2),rng.normal(0,sz/2); a=rng.uniform(0,6.3); H=rng.uniform(.35,1)*h; l=rng.uniform(-.2,.2,2); c,s=np.cos(a)*.014,np.sin(a)*.014; t.append([(x-c,0,z-s),(x+c,0,z+s),(x+l[0],H,z+l[1])])
    t=np.array(t); add('plain',np.concatenate([t,t[:,::-1]]),col=np.array([.17,.19,.085])*rng.uniform(.7,1.2),closed=False)
# ---------- far away ----------
FAR=(.10,.125,.15)
def headframe():
    for x in(-3,3):
        for z in(-3,3): bar((x*1.5,0,z*1.3),(x*.45,20,z*.4),.55,col=FAR)
    for y in(5,10,15,20):
        k=1.5-1.05*y/20; 
        for s in(-1,1): bar((-3*k,y,s*3*k),(3*k,y,s*3*k),.4,col=FAR); bar((s*3*k,y,-3*k),(s*3*k,y,3*k),.4,col=FAR); k2=1.5-1.05*(y-5)/20; bar((-3*k2,y-5,s*3*k2),(3*k,y,s*3*k),.3,col=FAR); bar((3*k2,y-5,s*3*k2),(-3*k,y,s*3*k),.3,col=FAR)
    for x in(-1.6,1.6):
        a=np.linspace(0,2*np.pi,21)[:-1]; P=np.stack([x+2.3*np.cos(a),22+2.3*np.sin(a),np.zeros(20)],-1); sweep('metal',P,circ(.2,4),up=(0,0,1),closed=True,col=FAR)
        for t in a[::4]: bar((x,22,0),(x+2.2*np.cos(t),22+2.2*np.sin(t),0),.14,col=FAR)
    bar((0,20,0),(16,0,0),.6,col=FAR); bar((0,21,1.5),(16,0,1.5),.6,col=FAR)
    with at(T(12,0,0)): box('trim',12,8,9,.2,base=True,col=(.42,.5,.58))
def chimney(h):
    lathe('trim',[(1.7,0),(1.25,h-1.2),(1.5,h-1),(1.5,h-.3),(1.1,h),(.8,h)],14,col=(.38,.46,.54))
def station():
    """Hall with a great lit arch window between two clock towers."""
    c=(.40,.48,.56); R0=10.; t=np.linspace(0,np.pi,25); A=np.stack([-R0*np.cos(t),6+R0*.92*np.sin(t)],-1)
    xs=np.concatenate([[-12.5],A[:,0],[12.5]]); lo=np.interp(xs,A[:,0],A[:,1],left=0,right=0); 
    wall('trim',xs,lambda i:[((lo[i],lo[i+1]) if 0<i<len(xs)-2 else (0,0),(17.4,17.4))],2,back=False,col=c,dy=6)
    F=np.column_stack([A,np.full(25,-.5)]); add('glass',np.array([(np.array([0,6,-.5]),F[i+1],F[i]) for i in range(24)]),col=(.95,.52,.17),closed=False)
    with at(T(0,3,-.5)): add('glass',np.array([[(-R0,-3,0),(R0,-3,0),(R0,3,0)],[(-R0,-3,0),(R0,3,0),(-R0,3,0)]],float),col=(.75,.40,.13),closed=False)
    for x in np.linspace(-R0,R0,11)[1:-1]: bar((x,0,-.1),(x,6+.92*np.sqrt(R0*R0-x*x),-.1),.28,col=FAR)
    for y in(3,6,9,12): w=R0 if y<=6 else np.sqrt(max(0,R0*R0-((y-6)/.92)**2)); bar((-w,y,-.1),(w,y,-.1),.28,col=FAR)
    a=np.linspace(0,np.pi,21); sweep('trim',np.stack([-12.4*np.cos(a),15.8+4.6*np.sin(a),np.zeros(21)],-1),[(-.5,-1),(.5,-1),(.5,1),(-.5,1)],up=(0,0,1),col=c)
    for s in(-1,1):
        with at(T(s*15,0,0)):
            box('trim',5,23,5,.2,base=True,col=c)
            with at(T(0,23,0)): box('trim',5.8,.8,5.8,.2,base=True,col=c); lathe('trim',[(3.6,.8),(1.6,4.5),(1.6,6.2),(1.9,6.3),(.2,10),(0,11)],8,col=c)
            with at(T(0,19.5,2.55)@R('x',90)): lathe('glass',[(0,.05),(1.5,.05),(1.5,0)],18,col=(.9,.62,.30))
        with at(T(s*26,0,0)): box('trim',17,9,6,.2,base=True,col=c)
        for q in range(5):
            with at(T(s*(19.5+q*3.2),5,3.02)): add('glass',np.array([[(-.6,-1.6,0),(.6,-1.6,0),(.6,1.6,0)],[(-.6,-1.6,0),(.6,1.6,0),(-.6,1.6,0)]],float),col=(.8,.45,.15),closed=False)
def viaduct(a0,a1,r,h):
    n=int((a1-a0)*np.pi/180*r/7)
    for i in range(n):
        with at(polar(a0+(a1-a0)*(i+.5)/n,r,-6)):
            A=garch(5.6,h-3.6,.5,7); xs=np.concatenate([[-3.6],A[:,0],[3.6]]); lo=np.interp(xs,A[:,0],A[:,1]); wall('trim',xs,lambda j:[((lo[j],lo[j+1]) if 0<j<len(xs)-2 else (0,0),(h,h))],2,back=False,col=(.40,.48,.55),dy=20)
def scene():
    floor(); turntable(); tracks(); curb(gap=12,tone=1.05); ground()
    with at(T(0,0,FRONT)): shed()
    with at(T(GATES[2],0,FRONT+1.7)): loco()
    st={3:'broken',10:'broken'}
    for i in range(16):
        with at(polar(11.25+22.5*i,20.6)): mast([8.2,8.8,7.6,8.4][i%4],i,1+(i%3==0),st.get(i)=='broken')
    for a in(24,-24,67.5,-67.5,101,-124,146,-157):
        with at(polar(a,19.0)): lamp()
    for a,b in((35,56),(56.5,76),(94,123),(124,152),(157,171),(189,214),(220,247),(262,285),(298,325)): fence(a,b)
    cliff(40,98,26.6,6.0,1); cliff(98,150,27.4,8.2,2); cliff(212,262,27.4,8.0,3); cliff(262,300,26.8,5.0,4)
    for i,(a,r,s) in enumerate(((52,20.8,1.0),(80,21.2,1.3),(119,21.3,.9),(171,21.2,.9),(228,21.4,1.2),(277,21.0,1.4),(300,21.5,1.0),(137,21.6,1.1))):           # blocks beside the ring
        for k in range(3):
            with at(polar(a+rng.uniform(-3.5,3.5),r+rng.uniform(-.2,1.2),-.05)@R('y',rng.uniform(0,90))): box('trim',s*rng.uniform(.8,1.4),s*rng.uniform(.5,.95),s*rng.uniform(.7,1.),.10,base=True,jit=.07,rng=rng,col=rng.uniform(.85,1.15))
        with at(polar(a,r)): rubble(9,2.6,1.8,.42)
    with at(polar(-36,20.9)@R('y',-50)): watercrane()
    with at(polar(41,21.0)@R('y',62)): tub()
    with at(polar(-51.5,21.4)@R('y',30)): sleepers(5,1)
    with at(polar(110,21.2)@R('y',10)): sleepers(4,2)
    with at(polar(-79,20.9)@R('y',70)): wheelset()
    with at(polar(206,21.0)@R('y',20)): tub()
    with at(polar(33.5,20.0)@R('y',15)): crate(.8,1)
    with at(polar(30.8,21.0)@R('y',48)): crate(.95,2)
    with at(polar(157,20.9)@R('y',30)): crate(.85,3)
    with at(polar(154.3,20.5)@R('y',10)): crate(.6,4)
    for i in range(46):
        with at(polar(rng.choice([rng.uniform(33,150),rng.uniform(150,328)]),rng.uniform(18.7,25.8))): tuft(34,.9,.7)
    with at(polar(-37,74,-8)@R('y',20)): headframe()
    for a,r,h in((-60,86,30),(-64,92,34),(-68,88,26),(58,90,24)):
        with at(polar(a,r,-8)): chimney(h)
    with at(polar(172,72,-6)): station()
    viaduct(196,262,84,13); viaduct(92,150,86,13)
    for i in range(9):                                              # small houses on the slope, a few lit windows
        a=rng.uniform(-95,-45) if i<5 else rng.uniform(40,100); 
        with at(polar(a,rng.uniform(60,80),-6)@R('y',rng.uniform(-20,20))):
            w,h=rng.uniform(5,9),rng.uniform(6,9); box('trim',w,h,6,.15,base=True,col=(.38,.45,.52)); add('trim',np.array([[(-w/2,h,3),(w/2,h,3),(w/2,h+3,0)],[(-w/2,h,3),(w/2,h+3,0),(-w/2,h+3,0)]]),col=(.25,.31,.38),closed=False)
            for q in(-1,1): add('glass',np.array([[(-.4,-.6,0),(.4,-.6,0),(.4,.6,0)],[(-.4,-.6,0),(.4,.6,0),(-.4,.6,0)]],float)+[q*w*.25,h*.6,3.05],col=(.8,.46,.16),closed=False)
COLUMNS=[8.5]*16; COLUMNS[3]=COLUMNS[10]=4.6
INFO=dict(moon_direction=[-12,4.6,-14])
