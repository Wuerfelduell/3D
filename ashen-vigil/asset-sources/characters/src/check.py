"""Checks a finished .glb against ASSET-CONTRACT.md. python check.py path knight|boss"""
import sys,json,struct,io,numpy as np
from PIL import Image
f,n=sys.argv[1:]; b=open(f,'rb').read(); assert struct.unpack('<4sII',b[:12])==(b'glTF',2,len(b)); L=struct.unpack('<I',b[12:16])[0]; g=json.loads(b[20:20+L]); B=b[28+L:]; bad=[]
def ok(c,m): print(('ok   ' if c else 'FAIL ')+m); c or bad.append(m)
def acc(i):
    a=g['accessors'][i]; v=g['bufferViews'][a['bufferView']]; k={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']]; return np.frombuffer(B,{5126:'f4',5123:'u2',5125:'u4',5121:'u1'}[a['componentType']],a['count']*k,v['byteOffset']).reshape(-1,k)
P=[p for m in g['meshes'] for p in m['primitives']]; tri=sum(g['accessors'][p['indices']]['count'] for p in P)//3; ok(tri<={'knight':15000,'boss':25000}[n],f'triangles {tri}')
ok(len(g['materials'])<=3,'materials '+','.join(m['name'] for m in g['materials'])); J=g['skins'][0]['joints']; ok(len(J)<=60,f'bones {len(J)}'); names=[x.get('name') for x in g['nodes']]; ok({'weapon_base','weapon_tip','hand_r'}<=set(names),'weapon markers'); ok(not g.get('cameras') and 'extensionsUsed' not in g,'no cameras, lights or extensions')
sz=[Image.open(io.BytesIO(B[g['bufferViews'][i['bufferView']]['byteOffset']:][:g['bufferViews'][i['bufferView']]['byteLength']])).size for i in g.get('images',[])]; ok(len(sz)==6 and all(s==(1024,1024) for s in sz),f'textures {sz}')
for p in P:
    a={k:acc(v) for k,v in p['attributes'].items()}; ix=acc(p['indices']); ok(ix.max()<len(a['POSITION']) and all(np.isfinite(v).all() for v in a.values()) and np.abs(a['WEIGHTS_0'].sum(1)-1).max()<1e-3 and a['JOINTS_0'].max()<len(J) and np.abs(np.linalg.norm(a['NORMAL'],axis=1)-1).max()<.01,'mesh data '+g['materials'][p['material']]['name'])
C={'knight':dict(idle=0,walk=0,run=0,strafe_left=0,strafe_right=0,walk_back=0,block=0,roll=.7,attack_1=.8,attack_2=.8,attack_heavy=1.3,drink=1.4,hit=.5,death=2),'boss':dict(idle=0,walk=0,strafe=0,intro=3,attack_slash=1.8,attack_combo=3,attack_thrust=1.8,attack_slam=2.4,attack_leap=2.6,stagger=2.5,phase2=3,death=4)}[n]
D={a['name']:max(g['accessors'][s['input']]['max'][0] for s in a['samplers']) for a in g['animations']}; ok(set(D)==set(C) and all(abs(D[k]-v)<.02 for k,v in C.items() if v),'clips and lengths '+str({k:round(v,2) for k,v in D.items()}))
# blade speed must peak inside the damage window, and the pose must loop
par={c:i for i,x in enumerate(g['nodes']) for c in x.get('children',[])}; hits=json.load(open(__file__.replace('check.py','../hits.json')))[n]
def R(q): x,y,z,w=q; return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
for a in g['animations']:
    T={(c['target']['node'],c['target']['path']):acc(a['samplers'][c['sampler']]['output']) for c in a['channels']}; N=round(D[a['name']]*30)+1; tip=[]
    for k in range(N):
        p=np.zeros(3); i=names.index('weapon_tip')
        while i is not None: q=T.get((i,'rotation')); p=(R(q[k]) if q is not None else np.eye(3))@p+(T[(i,'translation')][k] if (i,'translation') in T else np.array(g['nodes'][i].get('translation',[0,0,0]))); i=par.get(i)
        tip.append(p)
    tip=np.array(tip); sp=np.linalg.norm(np.diff(tip,axis=0),axis=1)*30
    if a['name'] in hits:
        for w in hits[a['name']]: i0,i1=int(w[0]*30),int(np.ceil(w[1]*30)); s=sp[i0:i1]; reach=np.linalg.norm(tip[i0:i1+1][:,[0,2]],axis=1).max(); ok(s.max()>=.6*sp.max() ,f"{a['name']} {w}: blade {s.max():.0f} m/s in window (clip peak {sp.max():.0f}), reach {reach:.1f} m, clip peak at {sp.argmax()/30:.2f} s")
    if not C[a['name']]: ok(np.linalg.norm(tip[0]-tip[-1])<.005,'loop closes '+a['name'])
print('RESULT','FAIL '+str(bad) if bad else 'all passed'); sys.exit(bool(bad))
