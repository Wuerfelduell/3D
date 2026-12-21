"""Procedural armour geometry in the rest pose (arms hanging). Each part: P,F,W,C,mat."""
import numpy as np
from core import A,nz
class Geo:
    def __init__(s,rig): s.rig=rig; s.parts=[]; s.q=1.0
    def w(s,d):
        v=np.zeros(len(s.rig.B)); 
        for k,x in ({d:1} if isinstance(d,str) else d).items(): v[s.rig.ix[k]]=x
        return v
    def add(s,P,F,W,mat,col,crease=40,tag=''):
        P=np.array(P,float); F=np.array(F,int); s.parts.append(dict(P=P,F=F,W=np.array(W),mat=mat,C=np.tile(A(*col),(len(P),1)),crease=crease,tag=tag)); return s.parts[-1]
    def loft(s,rings,mat,col,n=12,crease=48,cap=(1,1),tag='',sub=None):
        """rings: (center, ru, rv, weights, [exponent]) with frames from path; u is side, v is front."""
        n=max(4,round(n*s.q)) if n>6 else n; L=sum(np.linalg.norm(np.array(rings[i+1][0],float)-np.array(rings[i][0],float)) for i in range(len(rings)-1))
        if sub is None: sub=1 if (len(rings)>=3 and n>=10 and L>.07) else 0
        for _ in range(sub):
            wd=lambda r:({r[3]:1.} if isinstance(r[3],str) else r[3]); val=lambda r:np.array([*r[0],r[1],r[2],r[4] if len(r)>4 else 2.],float); V=[val(r) for r in rings]; R=[]; m=len(rings)
            for i in range(m-1):
                a,b_=V[i],V[i+1]; p=V[i-1] if i else 2*a-b_; q=V[i+2] if i+2<m else 2*b_-a; h=(9*(a+b_)-p-q)/16; h[3:5]=np.maximum(h[3:5],np.minimum(a,b_)[3:5]); A0,B0=wd(rings[i]),wd(rings[i+1]); w={k:(A0.get(k,0)+B0.get(k,0))/2 for k in {*A0,*B0}}
                R+=[rings[i],(h[:3],h[3],h[4],w,h[5])]
            rings=R+[rings[-1]]
        c=np.array([r[0] for r in rings],float); P=[];W=[]; up=A(1,0,0)
        for i,r in enumerate(rings):
            t=nz(c[min(i+1,len(c)-1)]-c[max(i-1,0)]); u=up-t*(up@t)
            if np.linalg.norm(u)<.2: u=A(0,1,0)-t*t[1]
            u=nz(u); up=u; v=np.cross(u,t); v=v if (v[2]>0 or abs(v[2])<1e-6 and v[1]>0) else v
            e=2/(r[4] if len(r)>4 else 2); 
            for k in range(n):
                a=2*np.pi*(k+.5)/n; ca,sa=np.cos(a),np.sin(a); P.append(c[i]+u*r[1]*np.sign(ca)*abs(ca)**e+v*r[2]*np.sign(sa)*abs(sa)**e); W.append(s.w(r[3]))
        F=[]
        for i in range(len(rings)-1):
            for k in range(n): a=i*n+k;b=i*n+(k+1)%n; F+=[(a,b,b+n),(a,b+n,a+n)]
        for e,i in((0,0),(1,len(rings)-1)):
            if cap[e]:
                P.append(c[i]); W.append(s.w(rings[i][3])); m=len(P)-1
                for k in range(n): a=i*n+k;b=i*n+(k+1)%n; F.append((m,b,a) if e==0 else (m,a,b))
        P=np.array(P);F=np.array(F); 
        if (np.einsum('ij,ij->i',P[F[:,0]]-c.mean(0),np.cross(P[F[:,1]]-c.mean(0),P[F[:,2]]-c.mean(0)))).sum()<0: F=F[:,::-1]
        return s.add(P,F,W,mat,col,crease,tag)
    def sheet(s,fn,nu,nv,mat,col,thick=.008,wfn=None,crease=40,tag='',mask=None):
        """Two-sided sheet from fn(u,v)->point, v runs down."""
        P=np.array([[fn(i/nu,j/nv) for i in range(nu+1)] for j in range(nv+1)],float); g=np.gradient(P,axis=1); h=np.gradient(P,axis=0); N=np.cross(g,h); N/=np.maximum(np.linalg.norm(N,axis=2,keepdims=True),1e-9)
        Wt=np.array([[s.w(wfn(i/nu,j/nv)) for i in range(nu+1)] for j in range(nv+1)]); m=(nu+1)*(nv+1); one='cloth' in mat and thick<.01; Q=np.concatenate([(P+N*thick/2).reshape(-1,3),(P-N*thick/2).reshape(-1,3)]); W=np.concatenate([Wt.reshape(m,-1)]*2); F=[]; id=lambda i,j:j*(nu+1)+i
        ok=lambda i,j:0<=i<nu and 0<=j<nv and (mask is None or mask((i+.5)/nu,(j+.5)/nv))
        for j in range(nv):
            for i in range(nu):
                if not ok(i,j): continue
                a,b,c,d=id(i,j),id(i+1,j),id(i+1,j+1),id(i,j+1); F+=[(a,b,c),(a,c,d)]+([] if one else [(a+m,c+m,b+m),(a+m,d+m,c+m)])
                for (p,q),(x,y) in(((a,b),(i,j-1)),((b,c),(i+1,j)),((c,d),(i,j+1)),((d,a),(i-1,j))):
                    if not one and not ok(x,y): F+=[(q,p,p+m),(q,p+m,q+m)]
        return s.add(Q[:m],F,W[:m],mat,col,crease,tag) if one else s.add(Q,F,W,mat,col,crease,tag)

    def rivet(s,p,d,r,w,mat,col):
        p=A(*p);d=nz(A(*d)); s.loft([(p-d*r*.3,r,r,w),(p+d*r*.35,r*.85,r*.85,w),(p+d*r*.75,r*.3,r*.3,w)],mat,col,5,50)

def details(g,k,ST,DK,TR,LE):
    b=k['bulk'];M=k['metal'];L=g.loft; ab=k['arm'];lg=k['leg']
    for a in np.linspace(-1.2,1.2,7): g.rivet((np.sin(a)*.153*b,1.165,.008+np.cos(a)*.12*b),(np.sin(a),0,np.cos(a)),.0065*b,'chest',M,TR)
    for a in np.linspace(0,2*np.pi,10,endpoint=False): g.rivet((np.sin(a)*.175*b,.94,np.cos(a)*.143*b),(np.sin(a),0,np.cos(a)),.008*b,'hips',M,ST)
    L([((0,.94,.142*b),.028*b,.028*b,'hips'),((0,.94,.158*b),.026*b,.026*b,'hips'),((0,.94,.166*b),.01*b,.01*b,'hips')],M,TR,8)
    # pouch and strap
    L([((.115*b,.935,.125*b),.03,.02,'hips',3),((.12*b,.9,.135*b),.036,.026,'hips',3),((.12*b,.855,.135*b),.032,.024,'hips',3)],k['cloth'],LE,8)
    pts=[(-.13,1.43,.09),(-.075,1.36,.147),(0,1.28,.163),(.075,1.2,.142),(.135,1.13,.075)]
    if not k.get('cracks'):
        for i in range(4): L([(A(*pts[i])*A(b,1,b)+A(0,0,.006),.017,.006,'chest',3),(A(*pts[i+1])*A(b,1,b)+A(0,0,.006),.017,.006,'chest',3)],k['cloth'],LE,6)
    for q,x in(('l',1),('r',-1)):
        X=.2*x
        for y,r,w in((1.32,.0635,'upperarm_'),(1.18,.057,'upperarm_'),(1.06,.057,'forearm_'),(.895,.053,'forearm_')):
            L([((X,y+.007,0),r*ab,r*1.05*ab,w+q),((X,y,0),(r+.005)*ab,(r*1.05+.005)*ab,w+q),((X,y-.007,0),r*ab,r*1.05*ab,w+q)],M,TR if y in(1.32,.895) else DK,12)
        L([((X+x*.05*ab,1.13,-.012),.03*ab,.035*ab,'forearm_'+q),((X+x*.075*ab,1.13,-.014),.036*ab,.042*ab,'forearm_'+q),((X+x*.088*ab,1.13,-.014),.008*ab,.01*ab,'forearm_'+q)],M,TR,8)
        L([((X,1.02,-.05*ab),.012*ab,.012*ab,'forearm_'+q),((X,1.03,-.085*ab),.007*ab,.007*ab,'forearm_'+q),((X,1.05,-.11*ab),.001,.001,'forearm_'+q)],M,TR,6) if k.get('cracks') else None
        for i in range(4):
            z=-.032*ab+.021*ab*i; ha='hand_'+q
            L([((X+.012*x,.795,z+.004),.012*ab,.0105*ab,ha),((X+.022*x,.768,z+.004),.0125*ab,.0105*ab,ha),((X-.004*x,.752,z+.004),.012*ab,.01*ab,ha),((X-.03*x,.768,z+.004),.0095*ab,.009*ab,ha)],M,DK,5)
        XX=.1*x
        for y,r,w in((.79,.0895,'thigh_'),(.44,.0635,'shin_'),(.14,.0535,'shin_')):
            L([((XX,y+.008,.002),r*lg,r*1.08*lg,w+q),((XX,y,.002),(r+.005)*lg,(r*1.08+.005)*lg,w+q),((XX,y-.008,.002),r*lg,r*1.08*lg,w+q)],M,TR if y==.14 else DK,12)
        L([((XX+x*.06*lg,.51,.012),.028*lg,.03*lg,'shin_'+q),((XX+x*.082*lg,.51,.008),.034*lg,.04*lg,'shin_'+q),((XX+x*.094*lg,.51,.008),.008*lg,.01*lg,'shin_'+q)],M,TR,8)
        g.sheet(lambda u,v:A(XX+(u-.5)*.03*lg*(1-.4*v),.44-.27*v,.002+(.079-.022*v)*lg),2,4,M,TR,.01,lambda u,v:'shin_'+q)
        for i in range(3): L([((XX,.078-.013*i,.04+.045*i),(.052-.003*i)*lg,.014,'foot_'+q,2.5),((XX,.07-.013*i,.065+.045*i),(.0535-.004*i)*lg,.018,'foot_'+q,2.5)],M,ST,10)

def body(g,k,ST,DK,TR,CL,LE):
    """k: proportions. Shared plate-armour body for both fighters."""
    b=k['bulk']; M,Cm=k['metal'],k['cloth']; L=g.loft
    mixw=lambda a,b_,t:{a:1-t,b_:t}
    # torso: cloth core, breastplate, faulds
    L([((0,.90,0),.135*b,.10*b,'hips'),((0,1.0,0),.135*b,.10*b,'hips'),((0,1.1,0),.13*b,.095*b,mixw('hips','spine',.8)),((0,1.2,0),.14*b,.1*b,mixw('spine','chest',.6)),((0,1.4,0),.15*b,.1*b,'chest'),((0,1.49,0),.06*b,.06*b,mixw('chest','neck',.6)),((0,1.58,.01),.055*b,.06*b,'head')],Cm,LE,12)
    L([((0,1.13,.005),.142*b,.108*b,mixw('spine','chest',.5),2.3),((0,1.16,.008),.15*b,.118*b,'chest',2.3),((0,1.26,.016),.172*b,.138*b,'chest',2.3),((0,1.35,.014),.186*b,.142*b,'chest',2.3),((0,1.42,.004),.17*b,.12*b,'chest',2.3),((0,1.465,-.002),.105*b,.088*b,'chest',2.1)],M,ST,16)
    L([((0,1.455,0),.108*b,.092*b,'chest'),((0,1.475,0),.112*b,.096*b,'chest'),((0,1.5,.002),.098*b,.086*b,'chest')],M,TR,14)
    if not k.get('cracks'): g.sheet(lambda u,v:A((u-.5)*.055*b*(1-.5*v),1.43-.27*v,.014+(.138+.012*np.sin(v*np.pi))*b),2,5,M,TR,.012,lambda u,v:'chest')
    for i,(y,r) in enumerate(((1.1,1.0),(1.045,1.06),(.99,1.12))):
        w={'hips':.35+.3*i,'spine':.65-.3*i} if i<2 else 'hips'
        L([((0,y+.045,0),.142*b*r,.11*b*r,w,2.3),((0,y-.02,0),.152*b*r,.12*b*r,w,2.3)],M,ST if i%2==0 else DK,16,cap=(1,1))
    L([((0,.965,0),.172*b,.14*b,'hips',2.3),((0,.94,0),.176*b,.144*b,'hips',2.3),((0,.915,0),.172*b,.14*b,'hips',2.3)],M,TR,16)
    L([((0,1.565,.006),.074,.082,'head'),((0,1.525,.004),.082,.088,mixw('head','neck',.7)),((0,1.485,0),.098*b,.09*b,mixw('neck','chest',.7)),((0,1.45,0),.12*b,.1*b,'chest')],M,DK,14)
    # tassets and cloth skirt
    for q,x in(('l',1),('r',-1)):
        for a0,a1,hw in((.3,1.8,.93),):
            def f(u,v,a0=a0,a1=a1): a=(a0+(a1-a0)*u); return A(x*np.sin(a)*(.183+.022*v)*b,.935-.19*v-.03*np.sin(u*np.pi)*v,np.cos(a)*(.15+.03*v)*b)
            g.sheet(f,6,4,M,ST,.012,lambda u,v,hw=hw:{'hips':1-hw*v,'thigh_'+q:hw*v})
    tab=k['tabard']
    hem=[1,.93,.98,.84,.95,.99,.88,1.02,.92,.97,.83,.96,.9]
    for z,sg in((.15,1),(-.15,-1)):
        g.sheet(lambda u,v:A((u-.5)*(.17+.05*v)*b*sg,.93-tab*v*hem[int(round(u*12))],(z+sg*.02*v)*b+.012*np.sin(u*9)*v),12,7,Cm,CL,.006,lambda u,v,sg=sg:{'hips':1-.62*v,'thigh_l':.62*v*(u if sg>0 else 1-u),'thigh_r':.62*v*((1-u) if sg>0 else u)})
    for q,x in(('l',1),('r',-1)):
        X=.2*x; up,fo,ha,pa='upperarm_'+q,'forearm_'+q,'hand_'+q,'pauldron_'+q; ab=k['arm']
        L([((X-.05*x,1.4,0),.06*ab,.065*ab,{'chest':.6,up:.4}),((X,1.36,0),.056*ab,.058*ab,up),((X,1.2,0),.048*ab,.05*ab,up),((X,1.13,0),.044*ab,.046*ab,mixw(up,fo,.5)),((X,1.06,0),.046*ab,.047*ab,fo),((X,.89,0),.034*ab,.034*ab,fo)],Cm,LE,10)
        L([((X,1.33,0),.062*ab,.064*ab,up),((X,1.25,0),.064*ab,.066*ab,up),((X,1.17,0),.055*ab,.058*ab,up)],M,ST,12)
        L([((X,1.17,-.002),.052*ab,.055*ab,up),((X,1.15,-.009),.06*ab,.066*ab,mixw(up,fo,.25)),((X,1.13,-.013),.063*ab,.07*ab,mixw(up,fo,.5)),((X,1.11,-.009),.06*ab,.066*ab,mixw(up,fo,.75)),((X,1.09,-.002),.052*ab,.055*ab,fo)],M,ST,12)
        L([((X,1.075,0),.056*ab,.06*ab,fo),((X,1.02,0),.058*ab,.062*ab,fo),((X,.93,0),.044*ab,.046*ab,fo),((X,.9,0),.05*ab,.053*ab,fo),((X,.885,0),.054*ab,.058*ab,fo)],M,ST,12)
        L([((X,.875,0),.034*ab,.036*ab,ha),((X,.84,.0),.038*ab,.046*ab,ha,2.6),((X,.8,.006),.037*ab,.046*ab,ha,2.8),((X,.765,.008),.03*ab,.04*ab,ha,2.8)],M,DK,10)
        L([((X+.0*x-.012*x,.83,.045*ab),.012*ab,.014*ab,ha),((X-.028*x,.8,.05*ab),.012*ab,.013*ab,ha),((X-.034*x,.775,.035*ab),.01*ab,.011*ab,ha)],M,DK,6)
        for i in range(k['lames']):
            t=i/(k['lames']-1); r=(1-.2*t)*k['paul']; o=.012*x+x*.012*i; y=1.47-.062*i*k['paul']; w=mixw(pa,up,.55*t)
            def f(u,v): a=(u-.5)*3.5; e=v*1.25+.08; return A(X+o+x*np.cos(a)*np.sin(e)*.112*r*(1 if np.cos(a)>0 else .55),y+.035*r*(np.cos(e)-1)*2.2+.0,np.sin(a)*np.sin(e)*.118*r)
            g.sheet(f if x>0 else (lambda u,v:f(1-u,v)),10,4,M,ST if i%2==0 else DK,.012,lambda u,v,w=w:w)
        th,sh,ft='thigh_'+q,'shin_'+q,'foot_'+q; X=.1*x; lg=k['leg']
        L([((X,.93,0),.085*lg,.09*lg,mixw('hips',th,.5)),((X,.8,0),.08*lg,.085*lg,th),((X,.6,0),.062*lg,.066*lg,th),((X,.5,0),.054*lg,.058*lg,mixw(th,sh,.5)),((X,.4,-.008),.056*lg,.06*lg,sh),((X,.2,-.004),.04*lg,.044*lg,sh),((X,.08,0),.036*lg,.04*lg,mixw(sh,ft,.5))],Cm,LE,10)
        L([((X,.8,.002),.088*lg,.094*lg,th),((X,.7,.004),.082*lg,.088*lg,th),((X,.57,.004),.066*lg,.072*lg,th)],M,ST,12)
        L([((X,.572,.004),.062*lg,.067*lg,th),((X,.545,.012),.069*lg,.076*lg,mixw(th,sh,.25)),((X,.51,.018),.072*lg,.081*lg,mixw(th,sh,.5)),((X,.475,.013),.068*lg,.075*lg,mixw(th,sh,.75)),((X,.445,.004),.061*lg,.066*lg,sh)],M,ST,14)
        L([((X,.45,0),.062*lg,.068*lg,sh),((X,.37,-.006),.066*lg,.072*lg,sh),((X,.2,-.002),.048*lg,.053*lg,sh),((X,.12,.002),.053*lg,.06*lg,sh)],M,ST,12)
        L([((X,.085,-.075),.032*lg,.045,ft,2.6),((X,.07,-.05),.046*lg,.068,ft,2.8),((X,.06,.03),.05*lg,.058,ft,2.8),((X,.045,.11),.052*lg,.043,ft,2.8),((X,.036,.16),.043*lg,.034,ft,2.5),((X,.031,.19),.03*lg,.026,ft,2.3),((X,.028,.207),.012*lg,.013,ft)],M,DK,12,60)
    # cape
    cw,cl=k['cape']; 
    rng=np.random.default_rng(3); cut=.86+.14*rng.random(21); cut[::4]-=.07
    def cf(u,v): a=(u-.5)*2; v=v*cut[int(round(u*20))]; return A(a*(.17+cw*v)*(1-.0*v),1.44-cl*v-.01*a*a,(-.115-.045*b+.05*a*a*(1-.6*v))-(b-1)*.05-(.03+.012*np.sin(u*9))*(.22+.85*v)*np.sin(u*2*np.pi*3.6+.5*np.sin(v*3)))
    def cwf(u,v):
        v=v*cut[int(round(u*20))]; y=cl*v/.37; i=int(min(y,2)); f=min(y-i,1); 
        if i==0: return {'chest':max(0,1-3*f),'cape_1':min(1,3*f)}
        f=np.clip(f*2,0,1); return {'cape_%d'%i:1-f,'cape_%d'%(i+1):f}
    g.sheet(cf,20,12,Cm,CL,.007,cwf,crease=80,tag='cape')

def sword(g,k,ST,TR,LE,glow=None):
    x,y=-.2,.79; w='weapon'; M=k['metal']; b0,b1=k['blade']; bw=k['bw']; bt=k['bt']; h=k['hilt']; L=g.loft
    L([((x,y,-h),.014*k['hs'],.017*k['hs'],w),((x,y,b0-.03),.014*k['hs'],.017*k['hs'],w)],k['cloth'],LE,8)
    for z in np.linspace(-h+.03,b0-.06,5): L([((x,y,z-.006),.017*k['hs'],.02*k['hs'],w),((x,y,z+.006),.017*k['hs'],.02*k['hs'],w)],M,TR,8)
    L([((x,y,-h-.055*k['hs']),.012*k['hs'],.014*k['hs'],w),((x,y,-h-.028*k['hs']),.026*k['hs'],.03*k['hs'],w),((x,y,-h),.014*k['hs'],.018*k['hs'],w)],M,TR,10)
    G=k['guard']; L([((x,y-G,b0+.03*k['hs']),.008*k['hs'],.008*k['hs'],w),((x,y-G*.6,b0-.004),.012*k['hs'],.013*k['hs'],w),((x,y,b0-.012),.02*k['hs'],.022*k['hs'],w),((x,y+G*.6,b0-.004),.012*k['hs'],.013*k['hs'],w),((x,y+G,b0+.03*k['hs']),.008*k['hs'],.008*k['hs'],w)],M,TR,8)
    zs=[0,.05,.3,.6,.86,.95,1]; ws=k['bprof']; P=[];n=8
    for z,wd in zip(zs,ws):
        Z=b0+(b1-b0)*z; a=bw*wd; t=bt*(1-.45*z)*min(1,wd*1.5)
        P+=[(x,y+a,Z),(x+t*.75,y+a*.45,Z),(x+t*(.55 if z<.7 else 1),y,Z),(x+t*.75,y-a*.45,Z),(x,y-a,Z),(x-t*.75,y-a*.45,Z),(x-t*(.55 if z<.7 else 1),y,Z),(x-t*.75,y+a*.45,Z)]
    F=[]
    for i in range(len(zs)-1):
        for q in range(n): a=i*n+q;c=i*n+(q+1)%n; F+=[(a,c+n,c),(a,a+n,c+n)]
    F+=[(0,i,i+1) for i in range(1,7)]; g.add(P,F,[g.w(w)]*len(P),M,k['bcol'],20,'blade')
    if glow:
        for sx in(1,-1):
            for z in np.linspace(.08,.66,9): Z=b0+(b1-b0)*z; g.loft([((x+sx*bt*.62,y+.012,Z-.03),.004,.004,w),((x+sx*bt*.68,y-.004,Z),.006,.009,w),((x+sx*bt*.62,y+.008,Z+.03),.004,.004,w)],'boss_glow',glow,5,20)

def knight(rig):
    g=Geo(rig); g.q=1.0; ST,DK,TR,CL,LE=(.36,.365,.375),(.2,.2,.215),(.43,.3,.13),(.1,.017,.015),(.05,.035,.025)
    k=dict(bulk=1,arm=1,leg=1,metal='knight_steel',cloth='knight_cloth',tabard=.5,lames=3,paul=1,cape=(.17,.98),blade=(.1,.98),bw=.03,bt=.009,hilt=.09,hs=1,guard=.12,bprof=[1,.98,.92,.84,.72,.46,.02],bcol=(.75,.77,.8))
    body(g,k,ST,DK,TR,CL,LE); details(g,k,ST,DK,TR,LE); sword(g,k,ST,TR,LE); h='head'; L=g.loft
    hm=np.random.default_rng(11).random(21); hm[-1]=hm[0]
    def mf(u,v): a=u*2*np.pi; e=v*(1+.32*hm[int(round(u*20))]*(v>.9)); r=.088+.135*min(e,1)**.75; return A(np.sin(a)*r*1.0,1.505-.012*v-.1*e*e-.012*np.sin(a*5)*v,np.cos(a)*r*(.86 if np.cos(a)>0 else .95)-.006)
    g.sheet(mf,20,4,'knight_cloth',CL,.007,lambda u,v:{'chest':1},crease=80,tag='')
    L([((0,1.545,.012),.088,.1,h),((0,1.6,.012),.098,.118,h),((0,1.68,.008),.103,.12,h),((0,1.74,0),.092,.11,h),((0,1.785,-.008),.06,.075,h),((0,1.805,-.012),.018,.026,h)],'knight_steel',ST,16)
    g.sheet(lambda u,v:A((u-.5)*2*(.1-.02*v),1.695-.16*v,.02+(.128+.035*np.sin(min(v*1.5,1)*np.pi*.6)*(1-v*.4))*np.sqrt(max(0,1-((u-.5)*1.72)**2))),16,8,'knight_steel',DK,.01,lambda u,v:h,crease=60)
    for x in(1,-1): g.sheet(lambda u,v:A(x*(.012+.066*(u if x>0 else 1-u)),1.688-.013*v,.157-.034*(u if x>0 else 1-u)**2*1.3),4,1,'knight_cloth',(.004,.004,.005),.012,lambda u,v:h)
    g.sheet(lambda u,v:A((u-.5)*.018,1.7+.0*v+.11*np.sin(v*np.pi*.9)+.0,.13-.27*v),1,8,'knight_steel',TR,.014,lambda u,v:h)
    for i in range(7):
        a=(i-3)*.02; e=abs(i-3)*.012; L([((a*.3,1.785,-.055),.012,.014,h),((a*.8,1.86-e,-.10),.02,.026,h),((a*1.2,1.875-e,-.19),.024,.028,h),((a*1.6,1.79-e,-.265),.023,.024,{h:.85,'chest':.15}),((a*1.9,1.66+e,-.295),.017,.016,{h:.6,'chest':.4}),((a*2.1,1.545+e*2,-.29),.003,.003,{h:.3,'chest':.7})],'knight_cloth',(.12,.02,.018),6,80,sub=1)
    def sf(u,v): a=(u-.5)*2; wd=.19*(1-max(0,(v-.35)/.65)**2.1)+.003; return A(.2+.075-.05*a*a-.03*(v-.4)**2, .79+.3-.68*v-.03*a*a*(v<.1), -a*wd)
    ins=lambda u,v:abs(u-.5)<.42 and .06<v<.9
    g.sheet(sf,10,12,'knight_steel',TR,.018,lambda u,v:'shield')
    p=g.sheet(lambda u,v:sf(.5+(u-.5)*.84,.05+.83*v)+A(.008,0,0),10,9,'knight_steel',(.15,.15,.165),.014,lambda u,v:'shield')
    for a in np.linspace(0,2*np.pi,12,endpoint=False):
        ln=.30 if abs(a-np.pi)<.01 else .17 if round(a/(np.pi/6))%2==0 else .11; c=lambda t:(.5+np.sin(a)*t*1.15,.28-np.cos(a)*t); q=[sf(np.clip(.5+(u-.5)*1,.1,.9),np.clip(v,.07,.85))+A(.02,0,0) for u,v in (c(.05),c(ln*.55),c(ln))]; L([(q[0],.007,.005,'shield'),(q[1],.0055,.005,'shield'),(q[2],.001,.002,'shield')],'knight_steel',TR,5,30)
    L([((.262,.90,0),.05,.05,'shield'),((.285,.90,0),.042,.042,'shield'),((.305,.90,0),.012,.012,'shield')],'knight_steel',ST,12)
    y0=.8; L([((.2,y0-.06,.04),.03,.03,'flask'),((.2,y0-.03,.04),.042,.042,'flask'),((.2,y0+.01,.04),.036,.036,'flask'),((.2,y0+.04,.04),.014,.014,'flask'),((.2,y0+.08,.04),.016,.016,'flask')],'knight_glow',(1,.55,.12),12)
    mats=[dict(name='knight_steel',pbrMetallicRoughness=dict(metallicFactor=1,roughnessFactor=.36)),dict(name='knight_cloth',pbrMetallicRoughness=dict(metallicFactor=0,roughnessFactor=.85),doubleSided=True),dict(name='knight_glow',pbrMetallicRoughness=dict(metallicFactor=0,roughnessFactor=.3),emissiveFactor=[1,.42,.06])]
    return g.parts,mats
def boss(rig):
    g=Geo(rig); g.q=1.35; ST,DK,TR,CL,LE=(.19,.185,.19),(.1,.098,.105),(.36,.245,.1),(.05,.036,.038),(.045,.036,.032); gl=(1,.6,.3)
    k=dict(cracks=1,bulk=1.22,arm=1.32,leg=1.22,metal='boss_armour',cloth='boss_cloth',tabard=.66,lames=4,paul=1.5,cape=(.24,1.12),blade=(.17,1.4),bw=.078,bt=.02,hilt=.26,hs=1.5,guard=.2,bprof=[.8,1,.9,.88,.95,.6,.02],bcol=(.32,.32,.36))
    body(g,k,ST,DK,TR,CL,LE); details(g,k,ST,DK,TR,LE); sword(g,k,ST,TR,LE,gl); h='head'; L=g.loft
    L([((0,1.52,.02),.085,.1,h),((0,1.58,.024),.105,.128,h),((0,1.68,.01),.112,.13,h),((0,1.75,0),.1,.118,h),((0,1.8,-.01),.06,.075,h),((0,1.82,-.012),.015,.02,h)],'boss_armour',ST,16)
    g.sheet(lambda u,v:A((u-.5)*2*(.112-.045*v),1.715-.22*v,.025+(.14+.045*np.sin(min(v*1.4,1)*np.pi*.65))*np.sqrt(max(0,1-((u-.5)*1.72)**2))),16,8,'boss_armour',DK,.012,lambda u,v:h,crease=60)
    for x in(1,-1):
        L([((x*.02,1.672,.196),.004,.004,h),((x*.045,1.68,.187),.011,.009,h),((x*.078,1.695,.157),.004,.004,h)],'boss_glow',gl,6)
        L([((x*.08,1.74,0),.036,.036,h),((x*.16,1.79,-.02),.032,.032,h),((x*.235,1.87,-.01),.025,.025,h),((x*.25,1.98,.04),.016,.016,h),((x*.215,2.07,.1),.003,.003,h)],'boss_armour',(.3,.25,.2),10,70,sub=2)
        for i in range(3): 
            a=.5+i*.62; X=.2*x; L([((X+x*.07*np.sin(a+.5),1.5,.1*np.cos(a+.2)),.026,.026,'pauldron_'+('l' if x>0 else 'r')),((X+x*.13*np.sin(a+.4),1.57+.02*i,.15*np.cos(a+.2)),.014,.014,'pauldron_'+('l' if x>0 else 'r')),((X+x*.16*np.sin(a+.4),1.66+.02*i,.17*np.cos(a+.2)),.002,.002,'pauldron_'+('l' if x>0 else 'r'))],'boss_armour',TR,7)
    for i in range(7):
        a=(i-3)*.42; o=A(np.sin(a)*.107,0,np.cos(a)*.122+.008); ht=.09+.05*(i==3)+.02*(i%2); L([(o+A(0,1.735,0),.02,.012,h),(o*1.1+A(0,1.78,0),.015,.009,h),(o*1.16+A(0,1.76+ht,0),.002,.002,h)],'boss_armour',TR,6,25)
    ys=[1.13,1.16,1.26,1.35,1.42,1.465]; bz=[.108,.118,.138,.142,.12,.088]; bx=[.142,.15,.172,.186,.17,.105]; cz=[.005,.008,.016,.014,.004,-.002]
    fz=lambda x,y:np.interp(y,ys,cz)+np.interp(y,ys,bz)*1.22*max(0,1-(abs(x)/(np.interp(y,ys,bx)*1.22))**2.3)**(1/2.3)+.003
    for pts in ([(.03,1.43),(.012,1.395),(.03,1.365),(-.002,1.33),(.018,1.295),(-.012,1.255),(.006,1.215),(-.006,1.165)],[(-.002,1.33),(-.045,1.345),(-.07,1.325),(-.11,1.345),(-.14,1.33)],[(.018,1.295),(.055,1.31),(.085,1.285),(.125,1.3)],[(-.012,1.255),(-.05,1.235),(-.075,1.205)],[(.006,1.215),(.045,1.2),(.07,1.17)],[(.03,1.365),(.07,1.385),(.095,1.375)]):
        m=len(pts)-1; L([(A(x,y,fz(x,y)),(.0085 if 0<i<m else .0015)*(1-.45*i/m),.004,'chest') for i,(x,y) in enumerate(pts)],'boss_glow',gl,5,30)
    rg=np.random.default_rng(5)
    for a in np.linspace(.9,2*np.pi-.9,46):
        for lay in (0,1):
            j=rg.normal(0,.05,3); o=A(np.sin(a+j[0])*(.15+.03*lay)*1.22,1.475-.035*lay,np.cos(a+j[0])*(.115+.03*lay)*1.22-.01); d=A(np.sin(a+j[0])*.075,-.055-.05*lay+j[1]*.4,np.cos(a+j[0])*.075); L([(o,.02,.013,'chest'),(o+d*.6+A(0,.022,0),.015,.009,'chest'),(o+d*1.35,.001,.001,'chest')],'boss_cloth',(.05,.042,.036),5,60)
    for i in range(9):
        t=i/8; aa=-1.05+2.1*t; c=A(np.sin(aa)*.181*1.22,.925-.07*np.sin(t*np.pi),np.cos(aa)*.148*1.22+.012*np.sin(t*np.pi)); e=.02; L([(c+(A(e,0,0) if 1 else 0)*-1,.007,.013 if i%2 else .006,'hips'),(c+A(e,0,0),.007,.013 if i%2 else .006,'hips')],'boss_armour',DK,6)
    mats=[dict(name='boss_armour',pbrMetallicRoughness=dict(metallicFactor=1,roughnessFactor=.42)),dict(name='boss_cloth',pbrMetallicRoughness=dict(metallicFactor=0,roughnessFactor=.9),doubleSided=True),dict(name='boss_glow',pbrMetallicRoughness=dict(baseColorFactor=[.1,.05,.03,1],metallicFactor=0,roughnessFactor=.6),emissiveFactor=[1,.3,.06])]
    return g.parts,mats
