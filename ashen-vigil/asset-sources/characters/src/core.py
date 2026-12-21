"""Skeleton, IK solver, cape simulation and GLB writer. Human units (1.8 m), glTF axes: +Y up, faces +Z, left is +X."""
import json, struct, numpy as np
A=lambda *v: np.array(v,float)
FPS=30
def cr(a,b): return A(a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0])
def nz(v): return v/max((v@v)**.5,1e-9)
def eul(d):
    x,y,z=np.radians(d); c,s=np.cos,np.sin
    X=A([1,0,0],[0,c(x),-s(x)],[0,s(x),c(x)]); Y=A([c(y),0,s(y)],[0,1,0],[-s(y),0,c(y)]); Z=A([c(z),-s(z),0],[s(z),c(z),0],[0,0,1])
    return Y@X@Z
def quat(R):
    t=R[0,0]+R[1,1]+R[2,2]
    if t>0: k=np.sqrt(t+1)*2; q=A((R[2,1]-R[1,2])/k,(R[0,2]-R[2,0])/k,(R[1,0]-R[0,1])/k,k/4)
    else:
        i=int(np.argmax(np.diag(R))); j=(i+1)%3; m=(i+2)%3; k=np.sqrt(max(1e-12,1+R[i,i]-R[j,j]-R[m,m]))*2; q=np.zeros(4); q[i]=k/4; q[j]=(R[j,i]+R[i,j])/k; q[m]=(R[m,i]+R[i,m])/k; q[3]=(R[m,j]-R[j,m])/k
    q=q/np.linalg.norm(q); return q if q[3]>=0 else -q
def mat(q):
    x,y,z,w=q; return A([1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)])
def mix(Ra,Rb,t):
    if t<=0: return Ra
    if t>=1: return Rb
    a,b=quat(Ra),quat(Rb); b=b if a@b>=0 else -b; return mat(nz(a*(1-t)+b*t))
def frameY(Y,Xhint):
    Y=nz(Y); X=nz(Xhint-Y*(Xhint@Y)); return np.stack([X,Y,cr(X,Y)],1)

def skeleton(blade):
    B=[('root',None,(0,0,0)),('hips','root',(0,.95,0)),('spine','hips',(0,1.06,0)),('chest','spine',(0,1.22,0)),('neck','chest',(0,1.48,0)),('head','neck',(0,1.56,.01))]
    for s,x in(('l',1),('r',-1)):
        B+=[('pauldron_'+s,'chest',(.2*x,1.42,0)),('upperarm_'+s,'chest',(.2*x,1.42,0)),('forearm_'+s,'upperarm_'+s,(.2*x,1.13,0)),('hand_'+s,'forearm_'+s,(.2*x,.87,0)),
            ('thigh_'+s,'hips',(.1*x,.92,0)),('shin_'+s,'thigh_'+s,(.1*x,.5,0)),('foot_'+s,'shin_'+s,(.1*x,.09,0))]
    B+=[('cape_1','chest',(0,1.43,-.15)),('cape_2','cape_1',(0,1.06,-.15)),('cape_3','cape_2',(0,.69,-.15)),
        ('weapon','hand_r',(-.2,.79,0)),('weapon_base','weapon',(-.2,.79,blade[0])),('weapon_tip','weapon',(-.2,.79,blade[1])),
        ('shield','hand_l',(.2,.79,0)),('flask','hand_l',(.2,.79,0))]
    return B

STATE=dict(hp=3,hr=3,sp=3,ch=3,hd=3,rh=3,rd=3,lh=3,ln=3,gr=1,lf=3,lr=2,rf=3,rr=2,tk=1,fl=1)
def pchip(T,V,t):
    T=np.array(T,float); V=np.array(V,float)
    if len(T)==1: return V[0]
    h=np.diff(T); d=np.diff(V,axis=0)/h[:,None]; m=np.zeros_like(V)
    for i in range(1,len(T)-1):
        a,b=d[i-1],d[i]; w1,w2=2*h[i]+h[i-1],h[i]+2*h[i-1]; ok=a*b>0
        m[i][ok]=(w1+w2)/(w1/a[ok]+w2/b[ok])
    i=int(np.clip(np.searchsorted(T,t,'right')-1,0,len(h)-1)); u=np.clip((t-T[i])/h[i],0,1); H=h[i]
    return (2*u**3-3*u*u+1)*V[i]+(u**3-2*u*u+u)*H*m[i]+(3*u*u-2*u**3)*V[i+1]+(u**3-u*u)*H*m[i+1]

class Rig:
    def __init__(s,blade,hold=.2,two=False):
        s.B=skeleton(blade); s.names=[b[0] for b in s.B]; s.ix={n:i for i,n in enumerate(s.names)}
        s.par=[-1 if b[1] is None else s.ix[b[1]] for b in s.B]; s.rest=A(*[b[2] for b in s.B]); s.hold=hold; s.two=two; s.over=0; s.blen=blade[1]; s.tipclear=.045
    def r(s,n): return s.rest[s.ix[n]]
    def limb(s,W,P,up,lo,end,T,pole,sign):
        S=P[up]; a=np.linalg.norm(s.r(up)-s.r(lo)); b=np.linalg.norm(s.r(lo)-s.r(end)); v=T-S; d0=np.linalg.norm(v); d=min(d0,(a+b)*.998); d=max(d,abs(a-b)+.02)
        s.over=max(s.over,d0-(a+b)); D=nz(v); X=nz(cr(D,pole)); perp=cr(X,D); perp*=np.sign(perp@pole) or 1
        c=(a*a+d*d-b*b)/(2*a*d); E=S+D*a*c+perp*a*np.sqrt(max(0,1-c*c)); H=S+D*d
        W[up]=frameY(S-E,X*sign); P[lo]=E; W[lo]=frameY(E-H,X*sign); P[end]=H
    def solve(s,p):
        W={'root':np.eye(3)}; P={'root':A(0,0,0)}; g=lambda k:p[k]; tk=float(np.clip(p['tk'][0],0,1))
        Rh=eul(g('hr')); Hp=s.r('hips')+g('hp')
        if tk>0: Hp=Hp*(1-tk)+(A(0,.52,0)-Rh@A(0,.17,.12))*tk
        W['hips']=Rh; P['hips']=Hp
        def child(n,pn,R): P[n]=P[pn]+W[pn]@(s.r(n)-s.r(pn)); W[n]=W[pn]@R
        child('spine','hips',eul(g('sp'))); child('chest','spine',eul(g('ch'))); child('neck','chest',eul(g('hd')*.4)); child('head','neck',eul(g('hd')*.6))
        loc=lambda v:Hp+Rh@A(*v)
        for q,x in(('l',1),('r',-1)):
            f=g(q+'f'); yaw,pit=g(q+'r'); Rf=eul(A(pit,yaw,0)); T=A(f[0],.09+f[1]+(.15*np.sin(np.radians(max(pit,0)))+.05*np.sin(np.radians(max(-pit,0))))*(pit<80),f[2])
            pole=eul(A(0,yaw,0))@A(.12*x,0,1); T=T*(1-tk)+loc((.12*x,-.22,.22))*tk; pole=pole*(1-tk)+(Rh@A(.2*x,.3,1))*tk
            hipn='thigh_'+q; P[hipn]=Hp+Rh@(s.r(hipn)-s.r('hips')); s.limb(W,P,hipn,'shin_'+q,'foot_'+q,T,pole,-1); W['foot_'+q]=mix(Rf,Rh@eul(A(30,0,0)),tk)
        rd=nz(g('rd')); rg=g('rh')*(1-tk)+loc((-.24,.2,.34))*tk; rd=nz(rd*(1-tk)+(Rh@A(-.25,.85,.3))*tk)
        rg[1]=max(rg[1],.1); ym=(s.tipclear-rg[1])/s.blen
        if rd[1]<ym: ym=min(ym,.95); hz=A(rd[0],0,rd[2]); hz=nz(hz if np.linalg.norm(hz)>.02 else A(0,0,1)); rd=hz*np.sqrt(1-ym*ym)+A(0,ym,0)
        gr=np.clip(p['gr'][0],0,1); lg=g('lh')*(1-gr)+(rg-rd*s.hold)*gr; lg=lg*(1-tk)+loc((.24,.22,.36))*tk; ln=nz(nz(g('ln'))*(1-tk)+(Rh@A(.6,0,.8))*tk)
        cy=W['chest']
        for q,x,G in(('r',-1,rg),('l',1,lg)):
            u='upperarm_'+q; child(u,'chest',np.eye(3)); wr=G+A(0,.06,-.03); pole=cy@A(.75*x,-.45,-.65)
            for _ in range(5):
                s.limb(W,P,u,'forearm_'+q,'hand_'+q,wr,pole,1); fd=-W['forearm_'+q][:,1]
                if q=='r' or gr>.5 or s.two:
                    d=rd if (q=='r' or gr>.5) else nz(W['forearm_'+q][:,2])
                    k=abs(fd@d); y=-(fd*(1-k*k)+ (W['forearm_'+q][:,2]*-.0+A(0,-1,0)*.35)*k*k); y=y-d*(y@d); y=nz(y); R=np.stack([cr(y,d),y,d],1)
                else:
                    y=A(0,1,0)-ln*ln[1]; y=nz(y); R=np.stack([ln,y,cr(ln,y)],1)
                W['hand_'+q]=R; wr=G-R@A(0,-.08,0)
            child('pauldron_'+q,'chest',np.eye(3)); W['pauldron_'+q]=mix(cy,W[u],.45)
        for n,pn in(('weapon','hand_r'),('weapon_base','weapon'),('weapon_tip','weapon'),('shield','hand_l'),('flask','hand_l')): child(n,pn,np.eye(3))
        child('cape_1','chest',np.eye(3)); return W,P
    def clip(s,fn,dur,loop,wind=(0,0,-.6),grav=15):
        """fn(t)->state. Returns quats [f,b,4], hips pos [f,3], flask scale, world matrices."""
        N=round(dur*FPS); ps=[fn(i/FPS) for i in range(N+1)]; fr=[s.solve(p) for p in ps]; fl=[float(p['fl'][0]) for p in ps]
        seq=(list(range(N))*3+list(range(N+1))) if loop else [0]*45+list(range(N+1)); L=.37; wind=A(*wind); pts=vel=None; out=[]
        for i in seq:
            W,P=fr[i]; o=P['cape_1']; C=W['chest']; Hh=W['hips']; hp=P['hips']
            if pts is None: pts=[o+A(0,-L*k,-.05*k) for k in(1,2)]+[o+A(0,-L*3+.1,-.2)]; vel=[A(0,0,0)]*3
            new=[]
            for sub in range(4):
                dt=1/FPS/4; prev=o; new=[]
                for k in range(3):
                    v=vel[k]*.972+(A(0,-grav,0)+wind*(k+1)*2)*dt; q=pts[k]+v*dt
                    for _ in range(2):
                        l=Hh.T@(q-hp); lim=-.2-.03*k
                        if l[2]>lim and abs(l[1])<1.0: l[2]=lim; q=hp+Hh@l
                        q[1]=max(q[1],.04); q=prev+nz(q-prev)*L
                        if C[1,1]>.6 and q[1]>prev[1]-.3*L: e=q-prev; e[1]=0; q=prev+nz(e)*L*.954-A(0,.3*L,0); q[1]=max(q[1],.04)
                    vel=vel[:k]+[(q-pts[k])/dt]+vel[k+1:]; new.append(q); prev=q
                pts=new
            out.append([p.copy() for p in pts])
        out=out[-(N+1):]
        if loop: out[-1]=out[0]
        Q=np.zeros((N+1,len(s.B),4)); WM=np.zeros((N+1,len(s.B),3,4))
        for i,(W,P) in enumerate(fr):
            prev=P['cape_1']; X=W['chest'][:,0]
            for k in range(3): n='cape_%d'%(k+1); P[n]=prev; W[n]=frameY(prev-out[i][k],X); prev=out[i][k]
            for j,n in enumerate(s.names):
                R=W[n] if s.par[j]<0 else W[s.names[s.par[j]]].T@W[n]; q=quat(R)
                if i and Q[i-1,j]@q<0: q=-q
                Q[i,j]=q; WM[i,j,:,:3]=W[n]; WM[i,j,:,3]=P[n]
        return dict(dur=N/FPS,loop=loop,Q=Q,H=np.array([P['hips'] for W,P in fr]),fl=np.clip(fl,.001,1),W=WM)

def normals(P,F,crease=40):
    fn=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]); ar=np.linalg.norm(fn,axis=1); F=F[ar>1e-10]; fn=fn[ar>1e-10]; un=fn/np.linalg.norm(fn,axis=1)[:,None]
    key=np.unique(np.round(P,5),axis=0,return_inverse=True)[1].ravel(); inc={}
    for i,f in enumerate(F):
        for v in f: inc.setdefault(key[v],[]).append(i)
    cc=np.cos(np.radians(crease)); C=np.zeros((len(F),3,3))
    for i,f in enumerate(F):
        for c,v in enumerate(f):
            a=np.array(inc[key[v]]); a=a[un[a]@un[i]>=cc]; C[i,c]=nz(fn[a].sum(0))
    return F,C
def write_glb(path,rig,scale,parts,mats,clips):
    buf=bytearray(); views=[]; acc=[]
    def add(a,typ,tgt=None,mm=False,norm=False):
        a=np.ascontiguousarray(a); 
        while len(buf)%4: buf.append(0)
        ct={'f4':5126,'u2':5123,'u4':5125,'u1':5121}[a.dtype.str[1:]]; v=dict(buffer=0,byteOffset=len(buf),byteLength=a.nbytes); 
        if tgt: v['target']=tgt
        buf.extend(a.tobytes()); views.append(v); c=dict(bufferView=len(views)-1,componentType=ct,count=len(a),type=typ)
        if mm: c['min']=np.atleast_1d(a.min(0)).tolist(); c['max']=np.atleast_1d(a.max(0)).tolist()
        if norm: c['normalized']=True
        acc.append(c); return len(acc)-1
    prims=[]; tris=0; skinP=[]; 
    for mi,m in enumerate(mats):
        rows=[]; idx=[]; n=0
        for p in parts:
            if p['mat']!=m['name']: continue
            F,C=normals(p['P'],p['F'],p.get('crease',40)); vi=F.ravel(); W=p['W'][vi]; o=np.argsort(-W,1)[:,:4]; w=np.take_along_axis(W,o,1); w/=w.sum(1,keepdims=True); o=np.where(w>0,o,0)
            r=np.concatenate([p['P'][vi]*scale,C.reshape(-1,3),p['C'][vi],o,w,p['UV'].reshape(-1,2) if 'UV' in p else np.zeros((len(vi),2))],1); r,inv=np.unique(np.round(r,5),axis=0,return_inverse=True); rows.append(r); idx.append(inv.ravel()+n); n+=len(r)
        if not rows: continue
        r=np.concatenate(rows); ix=np.concatenate(idx); tris+=len(ix)//3; w=r[:,13:17]; w=w/w.sum(1,keepdims=True); skinP.append((r[:,:3],r[:,9:13].astype(int),w))
        col=np.concatenate([np.clip(r[:,6:9],0,1),np.ones((len(r),1))],1)
        prims.append(dict(material=mi,indices=add(ix.astype('u2' if n<65535 else 'u4'),'SCALAR',34963),attributes=dict(POSITION=add(r[:,:3].astype('f4'),'VEC3',34962,True),NORMAL=add(r[:,3:6].astype('f4'),'VEC3',34962),
            **({'TEXCOORD_0':add(np.stack([r[:,17],1-r[:,18]],1).astype('f4'),'VEC2',34962)} if 'img' in m else {'COLOR_0':add((col*255).round().astype('u1'),'VEC4',34962,norm=True)}),JOINTS_0=add(r[:,9:13].astype('u1'),'VEC4',34962),WEIGHTS_0=add(w.astype('f4'),'VEC4',34962))))
    images=[]; textures=[]; mats=[dict(m) for m in mats]
    for m in mats:
        for slot,f in m.pop('img',{}).items():
            data=open(f,'rb').read()
            while len(buf)%4: buf.append(0)
            views.append(dict(buffer=0,byteOffset=len(buf),byteLength=len(data))); buf.extend(data); images.append(dict(mimeType='image/jpeg',bufferView=len(views)-1)); textures.append(dict(source=len(images)-1,sampler=0)); ti=dict(index=len(textures)-1)
            if slot=='base': m['pbrMetallicRoughness']=dict(baseColorTexture=ti,metallicFactor=1,roughnessFactor=1)
            elif slot=='orm': m['pbrMetallicRoughness']['metallicRoughnessTexture']=ti; m['occlusionTexture']=ti
            else: m['normalTexture']=ti
    nodes=[]; nb=len(rig.B)
    for j,(n,pn,h) in enumerate(rig.B):
        d=dict(name=n,translation=((rig.rest[j]-(rig.rest[rig.par[j]] if pn else 0))*scale).tolist()); ch=[k for k in range(nb) if rig.par[k]==j]
        if ch: d['children']=ch
        if n=='flask': d['scale']=[.001]*3
        nodes.append(d)
    ibm=np.zeros((nb,16),'f4')
    for j in range(nb): M=np.eye(4); M[:3,3]=-rig.rest[j]*scale; ibm[j]=M.T.ravel()
    name=path.replace('\\','/').split('/')[-1].split('.')[0]; nodes.append(dict(name=name+'_mesh',mesh=0,skin=0)); nodes.append(dict(name=name,children=[0,nb]))
    an=[]
    for cn,c in clips.items():
        t=add((np.arange(len(c['Q']))/FPS).astype('f4'),'SCALAR',mm=True); S=[]; Ch=[]
        def tr(j,pathn,a,typ): S.append(dict(input=t,output=add(a.astype('f4'),typ),interpolation='LINEAR')); Ch.append(dict(sampler=len(S)-1,target=dict(node=j,path=pathn)))
        for j in range(nb):
            if np.abs(np.abs(c['Q'][:,j,3])-1).max()>1e-6: tr(j,'rotation',c['Q'][:,j],'VEC4')
        tr(rig.ix['hips'],'translation',c['H']*scale,'VEC3')
        if c['fl'].max()>.01: tr(rig.ix['flask'],'scale',np.repeat(c['fl'][:,None],3,1),'VEC3')
        an.append(dict(name=cn,samplers=S,channels=Ch))
    g=dict(asset=dict(version='2.0',generator='soulslike characters'),scene=0,scenes=[dict(nodes=[nb+1])],nodes=nodes,meshes=[dict(name=name,primitives=prims)],
        skins=[dict(joints=list(range(nb)),skeleton=0,inverseBindMatrices=add(ibm,'MAT4'))],materials=mats,animations=an,accessors=acc,bufferViews=views)
    if images: g.update(images=images,textures=textures,samplers=[dict(magFilter=9729,minFilter=9987)])
    while len(buf)%4: buf.append(0)
    g['buffers']=[dict(byteLength=len(buf))]; js=json.dumps(g,separators=(',',':')).encode(); js+=b' '*(-len(js)%4)
    import os; tmp=path+'.tmp'
    with open(tmp,'wb') as f: f.write(struct.pack('<4sII',b'glTF',2,28+len(js)+len(buf))+struct.pack('<I4s',len(js),b'JSON')+js+struct.pack('<I4s',len(buf),b'BIN\0')+bytes(buf))
    os.replace(tmp,path)
    # skinned ground check
    P=np.concatenate([a for a,_,_ in skinP]); J=np.concatenate([a for _,a,_ in skinP]); Wt=np.concatenate([a for *_,a in skinP]); low={}
    for cn,c in clips.items():
        lo=[]
        for M in c['W'][::3]:
            y=0
            for k in range(4): R=M[J[:,k]]; loc=P/scale-rig.rest[J[:,k]]; y=y+Wt[:,k]*((R[:,1,:3]*loc).sum(1)+R[:,1,3])
            lo.append(y.min()*scale)
        low[cn]=(round(min(lo),2),round(max(lo),2))
    return tris,low
