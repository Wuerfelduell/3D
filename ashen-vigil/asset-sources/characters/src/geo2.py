"""Second design: coloured cloth, leather gear and brighter plate. Same bones as before."""
import numpy as np
from core import A,nz
from geo import Geo,sword
mw=lambda a,b,t:{a:1-t,b:t}
sst=lambda x:float(np.clip(x,0,1)**2*(3-2*np.clip(x,0,1)))
class Torso:
    def __init__(s,ys,rx,rz,cz): s.t=[np.array(v,float) for v in(ys,rx,rz,cz)]
    def __call__(s,a,y,off=0.):
        ys,rx,rz,cz=s.t; X,Z,C=(np.interp(y,ys,v) for v in(rx,rz,cz)); sa,ca=np.sin(a),np.cos(a); k=(abs(sa)**2.3+abs(ca)**2.3)**(-1/2.3); return A(sa*k*(X+off),y,C+ca*k*(Z+off))
    def rings(s,y0,y1,n,off,wf): 
        out=[]
        for y in np.linspace(y0,y1,n): X,Z,C=(np.interp(y,s.t[0],v) for v in s.t[1:]); out.append(((0,y,C),X+off,Z+off,wf(y),2.3))
        return out
def torsow(y): return {'hips':1} if y<1.0 else mw('hips','spine',sst((y-1.0)/.1)) if y<1.12 else mw('spine','chest',sst((y-1.12)/.1)) if y<1.24 else {'chest':1}
def band(g,T,fn,w,off,n,mat,col,wf=torsow,a0=0,a1=2*np.pi,th=.009): return g.sheet(lambda u,v:T(a0+(a1-a0)*v,fn(a0+(a1-a0)*v)+(.5-u)*w,off+.002*np.sin(np.pi*u)),2,n,mat,col,th,lambda u,v:wf(fn(a0+(a1-a0)*v)),crease=60)
def disc(g,p,d,r,h,w,mat,col,n=10,tip=.35):
    p,d=A(*p),nz(A(*d)); g.loft([(p-d*h*.3,r,r,w),(p+d*h*.5,r*.96,r*.96,w),(p+d*h,r*tip,r*tip,w)],mat,col,n,40,sub=0)
def skirt(g,k,T,CL,TR,M,Cm):
    y0,y1,fl,gap=k['skirt']; b=k['bulk']; hem=np.random.default_rng(4).random(64)
    for q,(a0,a1) in(('l',(gap,np.pi-.05)),('r',(np.pi+.05,2*np.pi-gap))):
        N=14
        def f(u,v):
            a=a0+(a1-a0)*u; r=1+fl*v**.8+.2*np.sin(np.pi*min(v*1.1,1))**.8*(.45+.55*abs(np.sin(a))); p=T(a,y0,.012); L=(y0-y1)*(1-k['rag']*hem[int(round(u*N))+(20 if q=='r' else 0)]); d=.017*b*v*np.sin(a*8.5)
            return A(p[0]*r+np.sin(a)*d,y0-L*v,p[2]*r+np.cos(a)*d-.03*v*v*(np.cos(a)<0))
        def w(u,v): t=.96*sst(v*1.9+.12); return {'hips':1-t,'thigh_'+q:t}
        g.sheet(f,N,7,Cm,CL,.007,w,crease=80,tag='skirt')
        out=lambda u:A(np.sin(a0+(a1-a0)*u),0,np.cos(a0+(a1-a0)*u))*.005
        for s in(1,-1): g.sheet(lambda u,v:f(u,.9+.055*v)+out(u)*s,N,1,Cm,TR,.007,lambda u,v:w(u,.93),crease=80,tag='skirt') if s==1 or k['trim2'] else None
def body(g,k,c):
    b,ab,lg=k['bulk'],k['arm'],k['leg']; M,Cm=k['metal'],k['cloth']; L=g.loft; ST,DK,TR,CL,LE,PA=(c[x] for x in('st','dk','tr','cl','le','pants')); T=k['torso']; big=k['big']
    # padded coat, cuirass front and back, gorget, belts
    L(T.rings(.90,1.2,5,.0,torsow),Cm,CL,14); L([((0,1.42,0),.12*b,.09*b,'chest'),((0,1.5,0),.062*b,.062*b,mw('chest','neck',.6)),((0,1.58,.01),.052,.058,'head')],Cm,LE,10)
    ct=1.15; L([(( 0,ct-.004,.006),*(T.rings(ct,ct,1,.004,torsow)[0][1:3]),'chest',2.3)]+T.rings(ct,1.42,6,.016,lambda y:'chest')+[((0,1.462,-.002),.112*b,.09*b,'chest',2.2)],M,ST,18)
    band(g,T,lambda a:ct+.008+.018*np.cos(a)**2,.02,.022,20,M,TR,lambda y:'chest')
    L([((0,1.45,0),.115*b,.094*b,'chest'),((0,1.478,0),.118*b,.098*b,'chest'),((0,1.51,.002),.098*b,.086*b,'chest')],M,TR,14)
    g.sheet(lambda u,v:T(np.pi+(u-.5)*.22*(1-.4*v),1.43-.25*v,.024+.006*np.sin(np.pi*u)),2,6,M,TR,.01,lambda u,v:'chest')      # spine ridge
    for s in(1,-1): g.sheet(lambda u,v:T(np.pi+s*(.28+.75*v),1.41-.17*(1-(1-v)**2)+(u-.5)*.014,.022),1,7,M,TR,.008,lambda u,v:'chest')   # curved ribs on the backplate
    band(g,T,lambda a:.975,.048,.016,20,Cm,LE,lambda y:'hips'); disc(g,T(0,.975,.02),(0,0,1),.03*b,.014,'hips',M,TR,8,.55)
    for a in np.linspace(.5,2*np.pi-.5,9): g.rivet(T(a,.975,.023),(np.sin(a),0,np.cos(a)),.0065*b,'hips',M,TR)
    skirt(g,k,T,CL,c['trim'],M,Cm)
    for q,x in(('l',1),('r',-1)):
        X=.2*x; up,fo,ha,pa='upperarm_'+q,'forearm_'+q,'hand_'+q,'pauldron_'+q; SL=c['sleeve']
        L([((X-.05*x,1.4,0),.062*ab,.067*ab,{'chest':.6,up:.4}),((X,1.35,0),.061*ab,.064*ab,up),((X,1.3,0),.056*ab,.059*ab,up),((X,1.25,0),.06*ab,.063*ab,up),((X,1.2,0),.052*ab,.055*ab,up),((X,1.13,0),.047*ab,.05*ab,mw(up,fo,.5)),((X,1.06,0),.049*ab,.05*ab,fo),((X,.89,0),.034*ab,.034*ab,fo)],Cm,SL,11,60)
        L([((X,1.165,-.004),.052*ab,.056*ab,up),((X,1.13,-.015),.061*ab,.069*ab,mw(up,fo,.5)),((X,1.095,-.004),.052*ab,.056*ab,fo)],M,ST,12,60,sub=1); disc(g,(X+x*.058*ab,1.13,-.014),(x,0,0),.024*ab,.016,fo,M,TR,8)
        L([((X,1.07,0),.058*ab,.062*ab,fo),((X,1.02,0),.06*ab,.064*ab,fo),((X,.94,0),.047*ab,.05*ab,fo),((X,.89,0),.055*ab,.059*ab,fo)],M,ST,13)
        for y,r in((1.06,.061),(.897,.056)): L([((X,y+.009,0),r*ab,r*1.06*ab,fo),((X,y,0),(r+.005)*ab,(r*1.06+.005)*ab,fo),((X,y-.009,0),r*ab,r*1.06*ab,fo)],M,TR,12,sub=0)
        G=c['glove']; gm=M if big else Cm
        L([((X,.88,0),.036*ab,.038*ab,ha),((X,.84,.0),.038*ab,.046*ab,ha,2.6),((X,.8,.006),.037*ab,.046*ab,ha,2.8),((X,.765,.008),.03*ab,.04*ab,ha,2.8)],gm,G,10,sub=0)
        L([((X-.012*x,.83,.045*ab),.012*ab,.014*ab,ha),((X-.028*x,.8,.05*ab),.012*ab,.013*ab,ha),((X-.034*x,.775,.035*ab),.01*ab,.011*ab,ha)],gm,G,6)
        for i in range(4): z=-.032*ab+.021*ab*i; L([((X+.012*x,.795,z+.004),.012*ab,.0105*ab,ha),((X+.022*x,.768,z+.004),.0125*ab,.0105*ab,ha),((X-.004*x,.752,z+.004),.012*ab,.01*ab,ha),((X-.03*x,.768,z+.004),.0095*ab,.009*ab,ha)],gm,G,5)
        n=k['lames']
        for i in range(n):
            t=i/(n-1); r=(1-.17*t)*k['paul']; o=.012*x+x*.013*i; y=1.475-.058*i*k['paul']; w=mw(pa,up,.55*t)
            def f(u,v,off=0.): u=u if x>0 else 1-u; a=(u-.5)*3.5; e=v*1.25+.08; return A(X+o+x*np.cos(a)*np.sin(e)*(.112*r+off)*(1 if np.cos(a)>0 else .55),y+.035*r*(np.cos(e)-1)*2.2+off*.5,np.sin(a)*np.sin(e)*(.118*r+off))
            g.sheet(f,12,4,M,ST,.011,lambda u,v,w=w:w,crease=60); g.sheet(lambda u,v:f(u,.86+.14*v,.006),12,1,M,TR,.009,lambda u,v,w=w:w,crease=60)
        th,sh,ft='thigh_'+q,'shin_'+q,'foot_'+q; X=.1*x
        L([((X,.93,0),.086*lg,.092*lg,mw('hips',th,.5)),((X,.8,0),.083*lg,.088*lg,th),((X,.6,0),.066*lg,.07*lg,th),((X,.5,0),.057*lg,.061*lg,mw(th,sh,.5)),((X,.4,-.008),.058*lg,.063*lg,sh),((X,.2,-.004),.044*lg,.048*lg,sh)],Cm,PA,11)
        g.sheet(lambda u,v:A(X+x*np.sin((u-.5)*1.7)*(.09-.017*v)*lg,.84-.25*v,.003+np.cos((u-.5)*1.7)*(.096-.017*v)*lg),7,4,M,ST,.011,lambda u,v:th,crease=60)
        L([((X,.565,.006),.063*lg,.069*lg,mw(th,sh,.15)),((X,.51,.018),.071*lg,.08*lg,mw(th,sh,.5)),((X,.455,.006),.062*lg,.068*lg,mw(th,sh,.85))],M,ST,13,60,sub=1); disc(g,(X,.512,.092*lg),(0,0,1),.024*lg,.014,mw(th,sh,.5),M,TR,8)
        L([((X,.452,0),.064*lg,.07*lg,sh),((X,.37,-.006),.068*lg,.074*lg,sh),((X,.24,-.002),.053*lg,.058*lg,sh),((X,.17,.002),.054*lg,.06*lg,sh)],M,ST,13)
        for y,r in((.445,.066),(.178,.0555)): L([((X,y+.01,.001),r*lg,r*1.08*lg,sh),((X,y,.001),(r+.005)*lg,(r*1.08+.005)*lg,sh),((X,y-.01,.001),r*lg,r*1.08*lg,sh)],M,TR,12,sub=0)
        B=c['boot']; bm=M if big else Cm
        L([((X,.2,-.004),.05*lg,.056*lg,sh),((X,.14,-.004),.046*lg,.054*lg,sh),((X,.09,-.004),.045*lg,.056*lg,mw(sh,ft,.5))],Cm,LE if big else B,11)
        L([((X,.082,-.08),.034*lg,.042,ft,2.6),((X,.07,-.05),.047*lg,.066,ft,2.8),((X,.062,.03),.05*lg,.056,ft,2.8),((X,.047,.11),.053*lg,.041,ft,2.8),((X,.04,.165),.043*lg,.031,ft,2.5),((X,.036,.195),.022*lg,.018,ft,2.2)],bm,B,12,60)
        L([((X,.014,-.105),.036*lg,.014,ft,3),((X,.013,-.02),.05*lg,.014,ft,3),((X,.013,.1),.056*lg,.014,ft,3),((X,.015,.195),.032*lg,.013,ft,3)],Cm,(.02,.015,.012),10,sub=0)
        L([((X,.115,.0),.05*lg,.06*lg,mw(sh,ft,.4)),((X,.1,.004),.054*lg,.066*lg,mw(sh,ft,.5)),((X,.085,.008),.052*lg,.066*lg,mw(sh,ft,.7))],M if big else Cm,TR if big else LE,11,sub=0)
def cloak(g,k,CL,TR,x0,w0,w1,ln,folds,z0=-.155,rag=.12,nu=20):
    cut=1-rag*np.random.default_rng(3).random(nu+1); cut[::4]-=rag*.45; Cm=k['cloth']
    def f(u,v): a=(u-.5)*2; v=v*cut[int(round(u*nu))]; return A(x0+a*(w0+(w1-w0)*v)+.0*v,1.455-ln*v-.018*a*a*(1-v),z0-.02*v+.05*a*a*(1-v)-(.012+.034*v)*np.sin(u*2*np.pi*folds+.6*np.sin(v*3)))
    def w(u,v):
        y=ln*v*cut[int(round(u*nu))]/.37; i=int(min(y,2)); t=min(y-i,1)
        if i==0: return {'chest':max(0,1-2.2*t),'cape_1':min(1,2.2*t)}
        t=np.clip(t*2,0,1); return {'cape_%d'%i:1-t,'cape_%d'%(i+1):t}
    g.sheet(f,nu,12,Cm,CL,.007,w,crease=80,tag='cape')
    for s in(1,-1): g.sheet(lambda u,v:f(u,.905+.045*v)+A(0,0,-.006*s),nu,1,Cm,TR,.007,lambda u,v:w(u,.92),crease=80,tag='cape')
    g.sheet(lambda u,v:f(u*.05,v*.9)+A(0,0,-.006),1,10,Cm,TR,.007,lambda u,v:w(0.,v*.9),crease=80,tag='cape')

def knight(rig):
    g=Geo(rig); g.q=.93
    T=Torso([.90,1.0,1.08,1.16,1.26,1.35,1.42,1.465],[.146,.136,.13,.137,.156,.170,.156,.1],[.118,.104,.099,.105,.124,.128,.108,.082],[0,0,0,.003,.012,.012,.003,-.002])
    c=dict(st=(.62,.63,.65),dk=(.3,.3,.32),tr=(.72,.47,.15),cl=(.045,.13,.31),le=(.2,.085,.032),pants=(.085,.07,.06),sleeve=(.05,.145,.34),glove=(.17,.07,.028),boot=(.15,.062,.025),trim=(.62,.4,.13))
    k=dict(bulk=1.,arm=1.,leg=1.,metal='knight_steel',cloth='knight_cloth',torso=T,big=False,lames=3,paul=1.,skirt=(.965,.5,.62,.5),rag=.04,trim2=False,blade=(.1,.98),bw=.03,bt=.009,hilt=.09,hs=1,guard=.12,bprof=[1,.98,.92,.84,.72,.46,.02],bcol=(.82,.84,.87))
    body(g,k,c); sword(g,k,c['st'],c['tr'],c['le']); L=g.loft; h='head'; M,Cm=k['metal'],k['cloth']; ST,TR,LE=c['st'],c['tr'],c['le']; CL=c['cl']
    # half cloak on the left shoulder, red scarf
    cloak(g,k,(.04,.115,.285),c['trim'],.115,.095,.17,.92,2.4,nu=14); disc(g,(.105,1.44,.108),(.2,.35,1),.026,.016,'chest',M,TR,10); 
    g.sheet(lambda u,v:A(.105+(u-.5)*.17,1.44+.055*np.sin(np.pi*v)-.0*u,.105-.255*v),4,6,Cm,CL,.007,lambda u,v:'chest',crease=80)
    RD=(.36,.035,.025)
    L([((0,1.46,.004),.108,.098,'chest'),((0,1.485,.01),.12,.112,'chest'),((0,1.515,.012),.108,.104,mw('chest','neck',.4)),((0,1.54,.012),.082,.084,'neck')],Cm,RD,14,60)
    g.sheet(lambda u,v:A(-.05+(u-.5)*(.05+.02*v)-.03*v,1.485-.2*v,-.115-.03*np.sin(v*2.6)-.008*np.sin(u*6)),3,5,Cm,RD,.006,lambda u,v:'chest',crease=80)
    # cross strap round the whole torso with buckles, front and back
    sy=lambda a:1.285+.145*np.sin(a); band(g,T,sy,.036,.028,26,Cm,LE,lambda y:'chest')
    for a in(np.pi+.35,-.35):
        p=T(a,sy(a),.036); d=A(np.sin(a),0,np.cos(a)); disc(g,p,d,.026,.01,'chest',M,TR,4,.7)
    disc(g,T(np.pi-.38,sy(np.pi-.38),.035),A(np.sin(np.pi-.38),0,-1),.022,.012,'chest',M,TR,10)
    # satchel, bedroll, vial, scabbard
    p=A(-.085,.905,-.165); L([(p+A(0,.055,0),.058,.03,'hips',5),(p,.064,.036,'hips',5),(p-A(0,.058,0),.058,.032,'hips',5)],Cm,(.27,.12,.045),12,30,sub=0)
    g.sheet(lambda u,v:p+A((u-.5)*.128,.06-.065*v,-.012-.03*min(1,v*3)),3,4,Cm,(.2,.08,.03),.012,lambda u,v:'hips'); disc(g,p+A(0,.0,-.042),(0,0,-1),.012,.01,'hips',M,TR,6)
    for sx in(-.035,.035): g.sheet(lambda u,v:p+A(sx+(u-.5)*.014,.05-.1*v,-.043),1,2,Cm,(.12,.05,.02),.008,lambda u,v:'hips')
    q=A(-.175,.93,.03); L([(q-A(0,.045,0),.02,.02,'hips'),(q-A(0,.02,0),.026,.026,'hips'),(q+A(0,.012,0),.02,.02,'hips'),(q+A(0,.03,0),.009,.009,'hips')],'knight_glow',(1,.55,.12),9); L([(q+A(0,.026,0),.013,.013,'hips'),(q+A(0,.045,0),.012,.012,'hips')],M,TR,8)
    a,b=A(.175,1.0,.05),A(.27,.62,-.5); L([(a,.022,.032,'hips'),(a*.5+b*.5,.02,.029,'hips'),(b,.013,.018,'hips')],Cm,(.13,.05,.02),9); L([(a+(a-b)*.03,.026,.036,'hips'),(a+(b-a)*.09,.025,.035,'hips')],M,TR,9); L([(a+(b-a)*.86,.017,.024,'hips'),(b,.016,.021,'hips'),(b+(b-a)*.035,.004,.005,'hips')],M,TR,9)
    # open helm with raised visor and a face
    SK=(.50,.27,.17); L([((0,1.545,.03),.034,.04,h),((0,1.575,.03),.058,.066,h),((0,1.63,.02),.072,.084,h),((0,1.69,.012),.076,.088,h),((0,1.735,0),.066,.08,h)],Cm,SK,14,70)
    L([((0,1.678,.1),.008,.006,h),((0,1.645,.112),.012,.013,h),((0,1.628,.106),.014,.01,h)],Cm,(.54,.29,.18),7,70); L([((-.022,1.598,.094),.002,.003,h),((0,1.599,.1),.01,.005,h),((.022,1.598,.094),.002,.003,h)],Cm,(.27,.09,.07),6,70)
    for x in(1,-1):
        L([((x*.015,1.664,.0965),.002,.003,h),((x*.029,1.666,.0955),.0075,.004,h),((x*.044,1.664,.087),.002,.003,h)],Cm,(.6,.58,.52),6,70); disc(g,(x*.029,1.6655,.0985),(x*.15,0,1),.0052,.0025,h,Cm,(.02,.03,.045),6,.8)
        L([((x*.011,1.68,.1),.004,.005,h),((x*.03,1.6865,.0985),.005,.006,h),((x*.052,1.679,.086),.002,.003,h)],Cm,(.05,.028,.016),6,70)
    ho=.82
    def hf(u,v,off=0.): a=ho+(2*np.pi-2*ho)*u; y=1.545+.165*v; r=.094+.012*np.sin(np.pi*(.15+.7*v))+off; return A(np.sin(a)*r,y-.03*(1-v)*sst((1.2-min(a,2*np.pi-a))/.5),.0+np.cos(a)*(r+.016))
    g.sheet(hf,18,5,M,ST,.012,lambda u,v:h,crease=60); L([((0,1.705,0),.106,.122,h),((0,1.735,-.002),.1,.116,h),((0,1.775,-.008),.076,.092,h),((0,1.805,-.012),.034,.044,h),((0,1.812,-.013),.006,.008,h)],M,ST,18,60)
    for e in(0,1): g.sheet(lambda u,v:hf(e+(1-2*e)*.03*u,v,.005),1,5,M,TR,.012,lambda u,v:h)
    g.sheet(lambda u,v:hf(u,.09*v,.007),18,1,M,TR,.01,lambda u,v:h,crease=60)
    g.sheet(lambda u,v:A(np.sin((u-.5)*2.3)*(.113+.006*v),1.703+.022*v+.006*np.cos((u-.5)*3),np.cos((u-.5)*2.3)*(.13+.014*v)),14,1,M,TR,.014,lambda u,v:h,crease=60)
    g.sheet(lambda u,v:A(np.sin((u-.5)*2.0)*(.112-.03*v),1.728+.075*v,np.cos((u-.5)*2.0)*(.142-.045*v**1.6)),12,4,M,ST,.012,lambda u,v:h,crease=60)
    for i in range(3): g.sheet(lambda u,v:A((i-1)*.04+(u-.5)*.022,1.752+.007*v,.139-.012*abs(i-1)-.01*v),1,1,Cm,(.01,.01,.012),.012,lambda u,v:h)
    for i in range(7):
        a=(i-3)*.02; e=abs(i-3)*.012; L([((a*.3,1.785,-.055),.012,.014,h),((a*.8,1.855-e,-.10),.02,.026,h),((a*1.2,1.865-e,-.19),.024,.028,h),((a*1.6,1.78-e,-.255),.023,.024,{h:.85,'chest':.15}),((a*1.9,1.66+e,-.28),.017,.016,{h:.6,'chest':.4}),((a*2.1,1.57+e*2,-.275),.003,.003,{h:.3,'chest':.7})],Cm,RD,6,80)
    # shield: blue enamel field, gold rim and radiant relief
    def sf(u,v): a=(u-.5)*2; wd=.19*(1-max(0,(v-.35)/.65)**2.1)+.003; return A(.275-.05*a*a-.03*(v-.4)**2,1.09-.68*v-.03*a*a*(v<.1),-a*wd)
    g.sheet(sf,10,12,M,TR,.018,lambda u,v:'shield'); g.sheet(lambda u,v:sf(.5+(u-.5)*.84,.05+.83*v)+A(.008,0,0),10,9,Cm,(.05,.14,.33),.014,lambda u,v:'shield')
    g.sheet(lambda u,v:sf(.5+(u-.5)*.9,.05+.86*v)-A(.012,0,0),4,6,Cm,(.16,.075,.03),.008,lambda u,v:'shield')
    for a in np.linspace(0,2*np.pi,12,endpoint=False):
        ln=.30 if abs(a-np.pi)<.01 else .17 if round(a/(np.pi/6))%2==0 else .11; cc=lambda t:(.5+np.sin(a)*t*1.15,.28-np.cos(a)*t); Q=[sf(np.clip(u,.1,.9),np.clip(v,.07,.85))+A(.02,0,0) for u,v in(cc(.05),cc(ln*.55),cc(ln))]; L([(Q[0],.009,.005,'shield'),(Q[1],.0075,.005,'shield'),(Q[2],.001,.002,'shield')],M,TR,5,30)
    disc(g,(.268,.90,0),(1,0,0),.046,.034,'shield',M,ST,12,.3)
    y0=.8; L([((.2,y0-.06,.04),.03,.03,'flask'),((.2,y0-.03,.04),.042,.042,'flask'),((.2,y0+.01,.04),.036,.036,'flask'),((.2,y0+.04,.04),.014,.014,'flask'),((.2,y0+.08,.04),.016,.016,'flask')],'knight_glow',(1,.55,.12),12)
    return g.parts,[dict(name='knight_steel',pbrMetallicRoughness=dict(metallicFactor=.75,roughnessFactor=.38)),dict(name='knight_cloth',pbrMetallicRoughness=dict(metallicFactor=0,roughnessFactor=.85),doubleSided=True),dict(name='knight_glow',pbrMetallicRoughness=dict(metallicFactor=0,roughnessFactor=.3),emissiveFactor=[1,.42,.06])]

def boss(rig):
    g=Geo(rig); g.q=1.4; gl=(1,.6,.3)
    T=Torso([.90,1.0,1.08,1.16,1.26,1.35,1.42,1.465],[.176,.158,.15,.166,.21,.245,.232,.135],[.142,.124,.118,.13,.166,.18,.152,.105],[0,0,0,.006,.02,.02,.004,-.004])
    c=dict(st=(.44,.43,.42),dk=(.2,.195,.2),tr=(.74,.45,.13),cl=(.27,.022,.018),le=(.13,.055,.025),pants=(.06,.05,.05),sleeve=(.2,.018,.016),glove=(.36,.35,.35),boot=(.36,.35,.35),trim=(.62,.37,.1))
    k=dict(bulk=1.24,arm=1.36,leg=1.24,metal='boss_armour',cloth='boss_cloth',torso=T,big=True,lames=4,paul=1.62,skirt=(.965,.42,.6,.62),rag=.14,trim2=False,blade=(.17,1.4),bw=.078,bt=.02,hilt=.26,hs=1.5,guard=.2,bprof=[.8,1,.9,.88,.95,.6,.02],bcol=(.55,.55,.58))
    body(g,k,c); sword(g,k,c['st'],c['tr'],c['le'],gl); L=g.loft; h='head'; M,Cm=k['metal'],k['cloth']; ST,DK,TR=c['st'],c['dk'],c['tr']
    cloak(g,k,(.24,.02,.018),c['trim'],0,.2,.36,1.12,4.2,z0=-.215,rag=.2,nu=24)
    # layered chest: pectoral plate with gold edge, abdominal lames, centre medallion
    A1=1.32; bot=lambda a:1.315-.075*(1-abs(a)/A1)**1.3
    g.sheet(lambda u,v:T((u-.5)*2*A1,1.445+(bot((u-.5)*2*A1)-1.445)*v,.03+.012*np.sin(np.pi*v)),20,5,M,ST,.014,lambda u,v:'chest',crease=60)
    g.sheet(lambda u,v:T((u-.5)*2*A1,bot((u-.5)*2*A1)+.012-.024*v,.038),20,1,M,TR,.014,lambda u,v:'chest',crease=60)
    for s in(1,-1): g.sheet(lambda u,v:T(s*(.1+1.0*v),1.44-.02*v-.03*np.sin(v*3)+(u-.5)*.016,.046),1,8,M,TR,.01,lambda u,v:'chest')
    for i,y in enumerate((1.12,1.065)): L(T.rings(y+.035,y-.022,2,.012+.006*i,lambda y_:mw('spine','hips',.3+.35*i)),M,DK if i%2 else ST,18); L(T.rings(y-.012,y-.024,2,.018+.006*i,lambda y_:mw('spine','hips',.3+.35*i)),M,TR,18)
    # cracks glow below the pectoral plate and across it
    def crack(pts,off):
        m=len(pts)-1; L([(T(x/.235,y,off),(.0075 if 0<i<m else .0015)*(1-.45*i/m),.004,'chest') for i,(x,y) in enumerate(pts)],'boss_glow',gl,5,30)
    O=.044; crack([(.03,1.42),(.012,1.39),(.03,1.36),(0,1.33),(.012,1.3),(-.006,1.27)],O); crack([(0,1.33),(-.045,1.345),(-.075,1.325),(-.12,1.345)],O); crack([(.03,1.36),(.07,1.375),(.1,1.36),(.14,1.372)],O); crack([(.0,1.235),(.012,1.215),(-.006,1.19),(.004,1.17)],.022)
    # front tabard with gold border
    tf=lambda u,v:A((u-.5)*(.2+.05*v),.95-.52*v*(1-.12*abs(np.sin(u*13)))*(1-.18*abs(u-.5)),.17+.02*v+.012*np.sin(u*9)*v); tw=lambda u,v:{'hips':1-.55*v,'thigh_l':.55*v*u,'thigh_r':.55*v*(1-u)}
    g.sheet(tf,12,7,Cm,(.3,.025,.02),.007,tw,crease=80)
    for u0 in(.03,.9): g.sheet(lambda u,v:tf(u0+.07*u,v*.93)+A(0,0,.005),1,7,Cm,c['trim'],.007,lambda u,v:tw(u0,v*.93),crease=80)
    for i in range(5): t=.2+.14*i; L([(tf(.5,t-.05)+A(0,0,.006),.004,.003,tw(.5,t)),(tf(.5,t)+A(0,0,.008),.016-.0015*i,.003,tw(.5,t)),(tf(.5,t+.05)+A(0,0,.006),.004,.003,tw(.5,t))],Cm,c['trim'],6,60,sub=0)
    # helm, mask, horns, crown
    L([((0,1.52,.02),.085,.1,h),((0,1.58,.024),.105,.128,h),((0,1.68,.01),.112,.13,h),((0,1.75,0),.1,.118,h),((0,1.8,-.01),.06,.075,h),((0,1.82,-.012),.015,.02,h)],M,ST,18,60)
    mk=lambda u,v,o=0.:A((u-.5)*2*(.112-.045*v+o),1.715-.22*v,.025+o+(.14+.045*np.sin(min(v*1.4,1)*np.pi*.65))*np.sqrt(max(0,1-((u-.5)*1.72)**2)))
    g.sheet(mk,18,8,M,DK,.012,lambda u,v:h,crease=60); g.sheet(lambda u,v:mk(u,.11*v,.007),18,1,M,TR,.014,lambda u,v:h,crease=60); g.sheet(lambda u,v:mk(.465+.07*u*(1+.0*v),.1+.85*v,.007),1,8,M,TR,.012,lambda u,v:h)
    for e in(0,1): g.sheet(lambda u,v:mk(e+(1-2*e)*.05*u,v,.006),1,8,M,TR,.012,lambda u,v:h)
    for x in(1,-1):
        L([((x*.02,1.662,.2),.004,.004,h),((x*.047,1.671,.19),.012,.009,h),((x*.08,1.688,.16),.004,.004,h)],'boss_glow',gl,6)
        L([((x*.08,1.74,0),.036,.036,h),((x*.16,1.79,-.02),.032,.032,h),((x*.235,1.87,-.01),.025,.025,h),((x*.25,1.98,.04),.016,.016,h),((x*.215,2.07,.1),.003,.003,h)],M,(.62,.52,.38),10,70,sub=2)
        for zz in(.09,.15): L([((x*zz,1.745+(zz-.08)*.62-.004,-.002),.039-(zz-.09)*.05,.039-(zz-.09)*.05,h),((x*(zz+.014),1.752+(zz-.08)*.62,-.005),.038-(zz-.09)*.05,.038-(zz-.09)*.05,h)],M,TR,10)
        s='pauldron_'+('l' if x>0 else 'r')
        for i in range(3): a=.5+i*.62; X=.2*x; L([((X+x*.07*np.sin(a+.5),1.51,.1*np.cos(a+.2)),.028,.028,s),((X+x*.13*np.sin(a+.4),1.585+.02*i,.15*np.cos(a+.2)),.015,.015,s),((X+x*.16*np.sin(a+.4),1.68+.02*i,.17*np.cos(a+.2)),.002,.002,s)],M,TR,7,60)
        X=.2*x; L([((X,1.02,-.05*1.36),.018,.018,'forearm_'+('l' if x>0 else 'r')),((X,1.03,-.115),.01,.01,'forearm_'+('l' if x>0 else 'r')),((X,1.05,-.15),.001,.001,'forearm_'+('l' if x>0 else 'r'))],M,TR,6)
    for i in range(7): a=(i-3)*.42; o=A(np.sin(a)*.107,0,np.cos(a)*.122+.008); ht=.09+.05*(i==3)+.02*(i%2); L([(o+A(0,1.735,0),.02,.012,h),(o*1.1+A(0,1.78,0),.015,.009,h),(o*1.16+A(0,1.76+ht,0),.002,.002,h)],M,TR,6,25)
    rg=np.random.default_rng(5)
    for a in np.linspace(.85,2*np.pi-.85,48):
        for lay in(0,1): j=rg.normal(0,.05,3); o=A(np.sin(a+j[0])*(.15+.035*lay)*1.24,1.482-.035*lay,np.cos(a+j[0])*(.115+.035*lay)*1.24-.012); d=A(np.sin(a+j[0])*.085,-.06-.055*lay+j[1]*.4,np.cos(a+j[0])*.085); s=1+.35*j[2]*4; L([(o,.022,.014,'chest'),(o+d*.6+A(0,.022,0),.017,.01,'chest'),(o+d*1.35,.001,.001,'chest')],Cm,(.34*s,.25*s,.16*s),5,60)
    return g.parts,[dict(name='boss_armour',pbrMetallicRoughness=dict(metallicFactor=.75,roughnessFactor=.42)),dict(name='boss_cloth',pbrMetallicRoughness=dict(metallicFactor=0,roughnessFactor=.85),doubleSided=True),dict(name='boss_glow',pbrMetallicRoughness=dict(baseColorFactor=[.1,.05,.03,1],metallicFactor=0,roughnessFactor=.6),emissiveFactor=[1,.3,.06])]
