"""Small mesh kit: primitives -> triangle soup, smoothing, ambient occlusion, GLB writer."""
import numpy as np, json, struct, os
THIN=[]     # per piece: None, or line data per corner (see band() in ruins.py)
PIECES=[]   # (mat, tris[N,3,3], uv[N,3,2], col[N,3], smooth_cos)
FRAME=[np.eye(4)]
class at:
    def __init__(s,M): s.M=M
    def __enter__(s): FRAME.append(FRAME[-1]@s.M)
    def __exit__(s,*a): FRAME.pop()
def T(x,y,z): M=np.eye(4); M[:3,3]=(x,y,z); return M
def R(ax,deg):
    a=np.radians(deg); c,s=np.cos(a),np.sin(a); M=np.eye(4); i,j={'x':(1,2),'y':(2,0),'z':(0,1)}[ax]
    M[i,i]=c;M[j,j]=c;M[i,j]=-s;M[j,i]=s; return M
def S(x,y=None,z=None): return np.diag([x,x if y is None else y,x if z is None else z,1.])
def polar(deg,r,y=0): a=np.radians(deg); return T(r*np.sin(a),y,-r*np.cos(a))@R('y',-deg)   # local +z points inward
def boxuv(t):
    n=np.abs(np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0])); k=n.argmax(1)[:,None,None]
    return np.where(k==2,np.stack([t[...,0],-t[...,1]],-1),np.where(k==0,np.stack([t[...,2],-t[...,1]],-1),t[...,[0,2]]))
def add(mat,t,uv=None,col=(1,1,1),smooth=50,closed=True,nrm=None,thin=None):
    t=np.asarray(t,float).reshape(-1,3,3)
    ar=np.linalg.norm(np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]),axis=1); k=ar>1e-7; t=t[k]
    nrm=None if nrm is None else np.asarray(nrm)[k]
    if not len(t): return
    uv=boxuv(t) if uv is None else np.asarray(uv,float).reshape(-1,3,2)[k]
    if closed:
        c=t.mean((0,1)); vol=np.einsum('ij,ij->i',t[:,0]-c,np.cross(t[:,1]-c,t[:,2]-c)).sum()
        if vol<0: t=t[:,::-1]; uv=uv[:,::-1]
    if callable(col): col=col(t.mean(1))
    M=FRAME[-1]; t=t@M[:3,:3].T+M[:3,3]
    if np.linalg.det(M[:3,:3])<0: t=t[:,::-1]; uv=uv[:,::-1]
    THIN.append(None if thin is None else thin[k])
    PIECES.append((mat,t,uv,np.broadcast_to(np.asarray(col,float),(len(t),3)),np.cos(np.radians(smooth)),None if nrm is None else (lambda q:q/np.linalg.norm(q,axis=-1,keepdims=True))(nrm@np.linalg.inv(M[:3,:3]))))
def grid(P,UV=None):
    a,b,c,d=P[:-1,:-1],P[1:,:-1],P[1:,1:],P[:-1,1:]; k=P.shape[-1]
    return np.concatenate([np.stack([a,b,c],-2).reshape(-1,3,k),np.stack([a,c,d],-2).reshape(-1,3,k)])
def box(mat,w,h,d,bev=.03,col=(1,1,1),jit=0,rng=None,base=False):
    """Chamfered box standing on y=0 (base) or centred."""
    s=np.array([w,h,d])/2; b=min(bev,*(s*.45)); P={}
    if bev<=.02:                                   # small parts: plain 12-triangle box
        c=np.array([(x,y,z) for x in(-1,1) for y in(-1,1) for z in(-1,1)])*s+[0,h/2 if base else 0,0]
        f=[(0,1,3),(0,3,2),(4,6,7),(4,7,5),(0,4,5),(0,5,1),(2,3,7),(2,7,6),(0,2,6),(0,6,4),(1,5,7),(1,7,3)]; return add(mat,c[np.array(f)],col=col,smooth=20)
    for sx in(-1,1):
        for sy in(-1,1):
            for sz in(-1,1):
                q=np.array([sx,sy,sz]); o=q*s; j=rng.uniform(-jit,jit,3) if jit else 0
                for ax in range(3): v=o-q*b; v[ax]=o[ax]; P[sx,sy,sz,ax]=v+j
    t=[]
    def quad(a,b_,c,d): t.extend([(a,b_,c),(a,c,d)])
    def orient(tri,n): 
        a,b_,c=tri; return tri if np.dot(np.cross(b_-a,c-a),n)>0 else (a,c,b_)
    for ax in range(3):
        u,v=(ax+1)%3,(ax+2)%3
        for sg in(-1,1):
            def p(a,b_,k=ax):
                q=[0,0,0]; q[ax]=sg;q[u]=a;q[v]=b_; return P[(*q,k)]
            n=np.zeros(3); n[ax]=sg; m=len(t); quad(p(-1,-1),p(1,-1),p(1,1),p(-1,1)); t[m:]=[orient(x,n) for x in t[m:]]
            for sv in(-1,1):   # edge strips ax/u
                q=lambda e,k:(lambda z:P[(*z,k)])([sg if i==ax else sv if i==u else e for i in range(3)])
                n=np.zeros(3); n[ax]=sg;n[u]=sv; m=len(t); quad(q(-1,ax),q(1,ax),q(1,u),q(-1,u)); t[m:]=[orient(x,n) for x in t[m:]]
    for sx in(-1,1):
        for sy in(-1,1):
            for sz in(-1,1): t.append(orient(tuple(P[sx,sy,sz,k] for k in range(3)),np.array([sx,sy,sz])))
    t=np.array(t,float)
    if base: t[...,1]+=h/2
    add(mat,t,col=col,smooth=50,closed=False)
def lathe(mat,prof,n=16,col=(1,1,1),smooth=58,rad=None,sz=1,uvs=1,phase=0):
    """prof: [(r,y)...]; rad(theta,y,r)->r for shaping."""
    p=np.array(prof,float); th=np.linspace(0,2*np.pi,n+1)+phase; r=np.repeat(p[:,:1],n+1,1); y=np.repeat(p[:,1:],n+1,1); A=np.repeat(th[None],len(p),0)
    if rad: r=rad(A,y,r); r[:,-1]=r[:,0]
    P=np.stack([r*np.sin(A),y,r*np.cos(A)*sz],-1); P[:,-1]=P[:,0]
    L=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))]); rm=max(p[:,0].max()*.8,.05)
    UV=np.stack([(A-phase)*rm*uvs,-np.repeat(L[:,None],n+1,1)*uvs],-1); add(mat,grid(P),grid(UV),col,smooth)
def sweep(mat,path,prof,col=(1,1,1),scale=None,up=(0,0,1),closed=False,smooth=58,cap=True):
    """prof [(a,b)] closed loop; a along side (tangent x up), b along up."""
    p=np.array(path,float); q=np.array(prof,float); m=len(p)
    t=(np.roll(p,-1,0)-np.roll(p,1,0)) if closed else np.gradient(p,axis=0); t/=np.linalg.norm(t,axis=1)[:,None]
    u=np.broadcast_to(np.asarray(up,float),p.shape); s=np.cross(t,u); s/=np.linalg.norm(s,axis=1)[:,None]+1e-9; u=np.cross(s,t)
    sc=np.ones(m) if scale is None else np.asarray(scale,float); q2=np.vstack([q,q[:1]])
    P=p[:,None]+sc[:,None,None]*(q2[None,:,:1]*s[:,None]+q2[None,:,1:]*u[:,None])
    L=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))]); W=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(q2,axis=0),axis=1))])
    UV=np.stack(np.broadcast_arrays(W[None],-L[:,None]),-1)
    if closed: P=np.concatenate([P,P[:1]]); UV=np.concatenate([UV,UV[:1]+[0,-np.linalg.norm(p[0]-p[-1])]*np.ones((1,1,2))]); UV[-1,:,1]=-L[-1]-np.linalg.norm(p[0]-p[-1])
    g,gu=grid(P),grid(UV)
    if cap and not closed:
        k=len(q)
        for e,fl in((0,0),(m-1,1)):
            c=P[e,:-1].mean(0); f=np.array([[c,P[e,i],P[e,i+1]] for i in range(k)]); f=f if fl else f[:,::-1]
            g=np.concatenate([g,f]); gu=np.concatenate([gu,np.repeat(f[:,:,[0,1]],1,0)])
    add(mat,g,gu,col,smooth)
def circ(r,n,ph=0): a=np.arange(n)*2*np.pi/n+ph; return np.stack([r*np.cos(a),r*np.sin(a)],-1)
def rock(mat,r,rng,sub=1,squash=.7,col=(1,1,1),rough=.22):
    f=(1+5**.5)/2; v=np.array([(-1,f,0),(1,f,0),(-1,-f,0),(1,-f,0),(0,-1,f),(0,1,f),(0,-1,-f),(0,1,-f),(f,0,-1),(f,0,1),(-f,0,-1),(-f,0,1)],float)
    F=np.array([(0,11,5),(0,5,1),(0,1,7),(0,7,10),(0,10,11),(1,5,9),(5,11,4),(11,10,2),(10,7,6),(7,1,8),(3,9,4),(3,4,2),(3,2,6),(3,6,8),(3,8,9),(4,9,5),(2,4,11),(6,2,10),(8,6,7),(9,8,1)])
    t=v[F]
    for _ in range(sub):
        a,b,c=t[:,0],t[:,1],t[:,2]; ab,bc,ca=(a+b)/2,(b+c)/2,(c+a)/2
        t=np.concatenate([np.stack(x,1) for x in((a,ab,ca),(ab,b,bc),(ca,bc,c),(ab,bc,ca))])
    d=t/np.linalg.norm(t,axis=-1,keepdims=True); W=rng.standard_normal((9,3)); W/=np.linalg.norm(W,axis=1)[:,None]
    h=np.min(rng.uniform(1-rough*1.6,1,9)/np.maximum(d@W.T,.05),axis=-1); h=np.minimum(h,1.15)     # cut by random planes: angular boulder
    p=d*h[...,None]*r*np.array([1,squash,rng.uniform(.75,1.1)]); add(mat,p,col=col,smooth=52)
def wall(mat,x,layers,depth,col=(1,1,1),dy=1.5,back=True,bev=0,stones=0,rng=None):
    """x: slice edges. layers(i)-> list of ((lo0,lo1),(hi0,hi1)). Slab centred on z=0."""
    t=[];h=depth/2; N=len(x)-1; LS=[layers(i) for i in range(N)]
    def q(a,b,c,d,n):
        a,b,c,d=map(np.array,(a,b,c,d)); m=np.cross(b-a,c-a)+np.cross(c-a,d-a)
        t.extend([(a,b,c),(a,c,d)] if m@np.array(n)>0 else [(a,c,b),(a,d,c)])
    for i in range(N):
        x0,x1=x[i],x[i+1]
        for (l0,l1),(h0,h1) in LS[i]:
            B=bev if (h0,h1)==tuple(LS[i][-1][1]) and min(h0-l0,h1-l1)>bev*1.5 else 0; H0,H1=h0,h1; h0-=B; h1-=B; w=h-B*.8
            if max(h0-l0,h1-l1)<1e-4: continue
            ys=[k*dy for k in range(int(np.floor(min(l0,l1)/dy))+1,int(np.ceil(max(h0,h1)/dy)))]
            cuts=[None]+ys+[None]
            e0=[l0]+[min(max(y,l0),h0) for y in ys]+[h0]; e1=[l1]+[min(max(y,l1),h1) for y in ys]+[h1]
            for z in((h,-h) if back else (h,)):
                for k in range(len(e0)-1): q((x0,e0[k],z),(x1,e1[k],z),(x1,e1[k+1],z),(x0,e0[k+1],z),(0,0,z))
            if B:
                for z in((1,-1) if back else (1,)): q((x0,h0,h*z),(x1,h1,h*z),(x1,H1,w*z),(x0,H0,w*z),(0,.5,z))
            q((x0,H0,w),(x1,H1,w),(x1,H1,-w if back else -h),(x0,H0,-w if back else -h),(0,1,0))
            if min(l0,l1)>.01: q((x0,l0,h),(x1,l1,h),(x1,l1,-h),(x0,l0,-h),(0,-1,0))
            for xe,lo,hi,j,s,sd in((x0,l0,h0,i-1,1,-1),(x1,l1,h1,i+1,0,1)):
                seg=[(lo,hi)]
                if 0<=j<N:
                    for L in LS[j]:
                        a,b=L[0][s],L[1][s]; seg=[z for p,r in seg for z in((p,min(r,a)),(max(p,b),r)) if z[1]-z[0]>1e-3]
                for p,r in seg:
                    m=max(1,int(round((r-p)/dy)))
                    for k in range(m): y0=p+(r-p)*k/m;y1=p+(r-p)*(k+1)/m; q((xe,y0,h),(xe,y0,-h),(xe,y1,-h),(xe,y1,h),(sd,0,0))
    add(mat,np.array(t,float),col=col,smooth=55,closed=False)
    if stones: raised(x,LS,h,stones,rng)
def raised(x,LS,h,share,rng,C=.375):
    """Single stones that stand out of the front of a wall, on its courses. They give the flat face an outline and shadows."""
    t=[];tone=[]
    for k in range(int(max(L[1][j] for S_ in LS for L in S_ for j in(0,1))/C)):
        y0,y1=k*C+.012,(k+1)*C-.012; a=x[0]+rng.uniform(0,.5)
        while a<x[-1]-.35:
            b=a+rng.uniform(.45,.95)
            solid=b<x[-1] and all(any(max(L[0])<y0 and min(L[1])>y1+.05 for L in LS[i]) for i in range(len(LS)) if x[i+1]>a and x[i]<b)
            if solid and rng.random()<share:
                p=rng.uniform(.03,.085); e=rng.uniform(.018,.04); j=lambda:rng.uniform(-.012,.012); xa,xb=a+.012,b-.012
                o=[(xa,y0,h-.01),(xb,y0,h-.01),(xb,y1,h-.01),(xa,y1,h-.01)]; f=[(xa+e,y0+e,h+p+j()),(xb-e,y0+e,h+p+j()),(xb-e,y1-e,h+p+j()),(xa+e,y1-e,h+p+j())]; n=len(t)
                t+=[(f[0],f[1],f[2]),(f[0],f[2],f[3])]
                for q in range(4): r=(q+1)%4; t+=[(o[q],o[r],f[r]),(o[q],f[r],f[q])]
                tone+=[rng.uniform(.72,1.2)]*(len(t)-n)
            a=b
    if t: add('trim',np.array(t,float),col=np.array(tone)[:,None]*np.ones(3),smooth=25,closed=False)
def garch(w,spring,k=1.0,n=8):
    """Pointed arch intrados points from left to right. k: radius/width (1 = equilateral)."""
    R_=w*k; c=w/2-R_; a=np.arccos((R_-w/2)/R_); th=np.linspace(0,a,n+1); r=np.stack([-(c+R_*np.cos(th)),spring+R_*np.sin(th)],-1)
    l=r[:-1]*[-1,1]; return np.vstack([r,l[::-1]])
# ---------- finishing ----------
def finish():
    mats=[];Tr=[];UV=[];C=[];N=[]
    for i,(m,t,uv,c,cs,nr) in enumerate(PIECES):
        if nr is not None: mats+=[m]*len(t); Tr.append(t);UV.append(uv);C.append(c);N.append(nr); continue
        fn=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]); L=np.linalg.norm(fn,axis=1); un=fn/L[:,None]; k=len(t)
        key=np.round(t.reshape(-1,3)*2000).astype(np.int64); _,g=np.unique(key,axis=0,return_inverse=True); g=g.ravel()
        o=np.argsort(g,kind='stable'); gs=g[o]; f=o//3; acc=np.zeros((3*k,3)); fw=fn[f]; fu=un[f]; acc[o]+=fw
        cnt=np.bincount(g).max()
        for s in range(1,cnt):
            same=gs[s:]==gs[:-s]; dot=(fu[s:]*fu[:-s]).sum(1)>cs; w=(same&dot)[:,None]
            np.add.at(acc,o[s:],fw[:-s]*w); np.add.at(acc,o[:-s],fw[s:]*w)
        n=acc/np.linalg.norm(acc,axis=1)[:,None]; mats+= [m]*k; Tr.append(t);UV.append(uv);C.append(c);N.append(n.reshape(-1,3,3))
    return np.array(mats),np.concatenate(Tr),np.concatenate(UV),np.concatenate(C),np.concatenate(N)
def surf_points(t,step,rng):
    ar=np.linalg.norm(np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]),axis=1)/2; n=np.maximum(1,np.ceil(ar/step**2*1.6)).astype(int)
    idx=np.repeat(np.arange(len(t)),n); a=rng.random((len(idx),2)); f=a.sum(1)>1; a[f]=1-a[f]; q=t[idx]
    return (q[:,0]+(q[:,1]-q[:,0])*a[:,:1]+(q[:,2]-q[:,0])*a[:,1:]).astype(np.float32)
def ao(occ,pts,nrm,dirs=128,jobs=4):
    """Split the directions over a few worker processes."""
    import subprocess,sys,tempfile
    with tempfile.TemporaryDirectory() as d:
        f=os.path.join(d,'in.npz'); np.savez(f,o=occ,p=pts.astype(np.float32),n=nrm.astype(np.float32))
        ps=[subprocess.Popen([sys.executable,os.path.abspath(__file__),f,str(k),str(jobs),str(dirs),os.path.join(d,f'{k}.npy')]) for k in range(jobs)]
        assert all(p.wait()==0 for p in ps); R_=sum(np.load(os.path.join(d,f'{k}.npy')) for k in range(jobs)); return R_[0]/R_[1]
def ao_part(occ,pts,nrm,part,jobs,dirs,cell=.16,bias=.26):
    """Sky visibility from depth maps of splatted surface samples."""
    i=np.arange(dirs)+.5; y=1-1.25*i/dirs; ph=i*2.399963; s=np.sqrt(1-y*y); D=np.stack([s*np.cos(ph),y,s*np.sin(ph)],-1)
    A=np.zeros(len(pts),np.float32);W=np.zeros(len(pts),np.float32)+1e-6; p=(pts+nrm*.1).astype(np.float32)
    for d in D[part::jobs]:
        a=np.cross(d,(0,0,1) if abs(d[2])<.8 else (1,0,0)); a/=np.linalg.norm(a); b=np.cross(d,a); B=np.stack([a,b]).T.astype(np.float32)
        o2=occ@B; lo=o2.min(0)-1; ij=((o2-lo)/cell).astype(np.int32); w=ij.max(0)+3; key=ij[:,0]*w[1]+ij[:,1]
        Z=np.full(w[0]*w[1],-1e9,np.float32); np.maximum.at(Z,key,(occ@d.astype(np.float32)))
        c=nrm@d; k=c>.02; q=((p[k]@B-lo)/cell).astype(np.int32); q=np.clip(q,0,w-1)
        vis=(p[k]@d.astype(np.float32))+bias>=Z[q[:,0]*w[1]+q[:,1]]; wt=c[k]*(1 if d[1]>0 else .5); A[k]+=vis*wt; W[k]+=wt
    return np.stack([A,W])
class GLB:
    def __init__(s): s.b=bytearray(); s.j=dict(asset=dict(version='2.0',generator='arena builder'),scene=0,scenes=[dict(nodes=[])],nodes=[],meshes=[],materials=[],accessors=[],bufferViews=[])
    def view(s,data,target=None):
        while len(s.b)%4: s.b.append(0)
        v=dict(buffer=0,byteOffset=len(s.b),byteLength=len(data)); 
        if target: v['target']=target
        s.b+=data; s.j['bufferViews'].append(v); return len(s.j['bufferViews'])-1
    def acc(s,a,ct,ty,target,norm=False,mm=False):
        d=dict(bufferView=s.view(a.tobytes(),target),componentType=ct,count=len(a),type=ty)
        if norm: d['normalized']=True
        if mm: d['min']=a.min(0).tolist(); d['max']=a.max(0).tolist()
        s.j['accessors'].append(d); return len(s.j['accessors'])-1
    def node(s,**k): s.j['nodes'].append(k); s.j['scenes'][0]['nodes'].append(len(s.j['nodes'])-1)
    def mesh(s,name,mat,t,n,uv,col,ao=None,look=None,thin=None):
        """col: rgb per corner, ao: sky visibility per corner (stored as colour alpha), look: layer, gloss, metal, glow per triangle."""
        k=len(t)*3; ao=np.ones(k) if ao is None else ao.reshape(-1); look=np.zeros((len(t),4)) if look is None else look
        V=np.concatenate([np.round(t.reshape(-1,3),4),np.round(n.reshape(-1,3),2),np.round(uv.reshape(-1,2),4),np.round(np.clip(col.reshape(-1,3),0,1)**.5*255),np.round(np.clip(ao,0,1)*255)[:,None],np.repeat(look,3,0)]+([] if thin is None else [np.round(thin.reshape(-1,6),4)]),1).astype(np.float32)
        u,idx=np.unique(V,axis=0,return_inverse=True); idx=idx.ravel().astype(np.uint32); u=u.astype(np.float32)
        nn=u[:,3:6]/np.linalg.norm(u[:,3:6],axis=1)[:,None]
        a=dict(POSITION=s.acc(u[:,:3],5126,'VEC3',34962,mm=True),NORMAL=s.acc(nn.astype(np.float32),5126,'VEC3',34962),TEXCOORD_0=s.acc(u[:,6:8].copy(),5126,'VEC2',34962))
        a['COLOR_0']=s.acc(u[:,8:12].astype(np.uint8),5121,'VEC4',34962,norm=True); a['_LOOK']=s.acc(u[:,12:16].astype(np.uint8),5121,'VEC4',34962,norm=True)
        if thin is not None: a['_SIDE']=s.acc(u[:,16:19].copy(),5126,'VEC3',34962); a['_MEAN']=s.acc(u[:,19:22].copy(),5126,'VEC3',34962)
        ix=idx.astype(np.uint16) if len(u)<65535 else idx
        s.j['meshes'].append(dict(name=name,primitives=[dict(attributes=a,indices=s.acc(ix,5123 if ix.dtype==np.uint16 else 5125,'SCALAR',34963),material=mat)])); s.node(name=name,mesh=len(s.j['meshes'])-1); return len(u)
    def write(s,path):
        while len(s.b)%4: s.b.append(0)
        s.j['buffers']=[dict(byteLength=len(s.b))]; j=json.dumps(s.j,separators=(',',':')).encode(); j+=b' '*(-len(j)%4)
        with open(path+'.tmp','wb') as f: f.write(struct.pack('<III',0x46546C67,2,28+len(j)+len(s.b))+struct.pack('<II',len(j),0x4E4F534A)+j+struct.pack('<II',len(s.b),0x004E4942)+bytes(s.b))
        os.replace(path+'.tmp',path)

if __name__=='__main__':
    import sys; a=sys.argv; z=np.load(a[1]); np.save(a[5],ao_part(z['o'],z['p'],z['n'],int(a[2]),int(a[3]),int(a[4])))
