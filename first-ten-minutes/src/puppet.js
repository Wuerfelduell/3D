import * as T from 'three';
import {PI,tau,sin,cos,abs,max,min,atan2,clamp,mix,ramp,vec} from './cast-mesh.js';
import {swivel} from './motion.js';
import {createTread} from './tread.js';

// Moves a jointed figure that is no human from pose to pose: a body that leans,
// two arms that reach for a point, legs that step where he has them, and cloth or
// bells that swing behind.
// A pose is a list of numbers; `poser` writes one down by name. Points and
// directions are in the figure's own space, it looks along +Z, its left is +X.
const slot={y:0,x:1,z:2,pitch:3,yaw:4,roll:5,bend:6,twist:7,face:8,tilt:9,R:10,RD:13,L:16,LD:19,a:22,b:23,c:24},SIZE=25;
export function poser(rest){
 const fill=(p,o)=>{for(const k in o)Array.isArray(o[k])?o[k].forEach((n,i)=>p[slot[k]+i]=n):p[slot[k]]=o[k];return p},base=fill(new Array(SIZE).fill(0),rest);
 return o=>fill(base.slice(),o||{});
}
// Knocked silly: from one pose into the other and back, for as long as it lasts.
export const reeling=(a,b,quick=2.4,rate=9)=>({wind,age},set,add,idle)=>{const k=ramp(0,.9,wind);set(idle,a,k);add(b,k*(.5-.5*cos(age*quick)));return rate};
// The hips lead, trunk and hands follow, the head comes last.
const lead=Array.from({length:SIZE},(_,i)=>i<6?1.18:i<8?1:i<10?.78:1);
// The same pose with left and right exchanged.
export function mirrored(p){
 const q=p.slice();for(const k of [1,4,5,7,9])q[k]=-p[k];
 for(let i=0;i<6;i++){const s=i%3?1:-1;q[slot.R+i]=s*p[slot.L+i];q[slot.L+i]=s*p[slot.R+i]}return q;
}
// Rings around any axis: profile [[way along the axis, radius, tint], ...].
export function turned(c,o,axis,profile,tone,n=12,{inside=false,warp}={}){
 const d=vec(...axis).normalize(),u=abs(d.y)>.9?vec(0,0,1):vec(0,1,0);u.addScaledVector(d,-u.dot(d)).normalize();const v=vec().crossVectors(d,u);
 c.grid(profile.length-1,n,(j,i,k)=>{const [h,r,l=1]=profile[j],q=r*(warp?warp(k*tau,j,h):1),x=cos(k*tau)*q,y=sin(k*tau)*q;return [o[0]+d.x*h+u.x*x+v.x*y,o[1]+d.y*h+u.y*x+v.y*y,o[2]+d.z*h+u.z*x+v.z*y,l]},tone,true,inside,(j,i)=>[i/n*3,profile[j][0]*3.25]);
}
// A bell with a lip and a dark inside, its mouth towards `axis`.
export function bell(c,o,axis,len,r,tone,dark,n=9,warp){
 turned(c,o,axis,[[0,.02],[.03*len,.36*r],[.12*len,.47*r],[.42*len,.55*r],[.72*len,.69*r],[.9*len,.9*r,1.12],[len,r,1.25]],tone,n,{warp});
 turned(c,o,axis,[[.5*len,.03*r,.5],[.55*len,.5*r,.55],[.93*len,.84*r,.8],[len,r,1.1]],dark,n,{inside:true,warp});
}

const spring=(s,goal,stiff,damp,dt)=>{if(!dt){s.x=goal;s.v=0;return goal}for(let n=Math.ceil(dt/.012),h=dt/n;n--;){s.v+=((goal-s.x)*stiff-s.v*damp)*h;s.x+=s.v*h}return s.x};
export function puppet({name,mesh,size=1,parts,arms,chains=[],legs=null,gait,waves=[],idle,moves,states,high=1.2,wide=2.9}){
 const {hips,spine,chest,neck,head}=parts,root=new T.Group(),figure=new T.Group();root.name=name;figure.scale.setScalar(size);root.add(figure);figure.add(mesh);
 mesh.boundingSphere=new T.Sphere(vec(0,high,0),wide);
 const weapon=new T.Object3D(),weaponTip=new T.Object3D(),eye=new T.Object3D();root.add(weapon,weaponTip);head.add(eye);
 const rest=[hips,spine].map(b=>b.position.clone()),cur=idle.slice(),now=idle.slice(),goal=idle.slice(),pace=new Array(SIZE).fill(0),tread=legs?createTread(legs,{size,...gait}):null,act={kind:'',beat:0,last:0,hit:false,spent:false,from:null,t:0,age:0,calm:1};
 const restless=waves.map(([k,much,quick,when=0])=>[slot[k.replace(/\d/,'')]+(+k.match(/\d/)?.[0]||0),much,quick,when]);
 const m4=new T.Matrix4(),home=new T.Matrix4(),q0=new T.Quaternion(),q1=new T.Quaternion(),q2=new T.Quaternion(),S=vec(),D=vec(),Q=vec(),E=vec(),ex=vec(),ey=vec(),ez=vec();
 const jolt={x:0,v:0},way={known:false,x:0,z:0,yaw:0,ahead:0,side:0,turn:0};let struck=0,blows=0;
 for(const l of chains){l.len=l.to.length();l.dir=l.to.clone().normalize();l.p=vec();l.v=vec()}
 const set=(a,b,k)=>{for(let i=0;i<SIZE;i++)goal[i]=mix(a[i],b[i],k)},add=(b,k)=>set(goal,b,k);
 // How fast it moves over the floor, as it feels it.
 function feel(dt){
  const r=root.position,yaw=root.rotation.y,dx=r.x-way.x,dz=r.z-way.z,spun=atan2(sin(yaw-way.yaw),cos(yaw-way.yaw));
  if(dt&&way.known&&Math.hypot(dx,dz)<1.5){const k=1-Math.exp(-dt*6);way.ahead=mix(way.ahead,(dx*sin(yaw)+dz*cos(yaw))/dt,k);way.side=mix(way.side,(dx*cos(yaw)-dz*sin(yaw))/dt,k);way.turn=mix(way.turn,clamp(spun/dt,-5,5),k)}
  else way.ahead=way.side=way.turn=0;
  Object.assign(way,{known:true,x:r.x,z:r.z,yaw});
 }
 // Where the present blow stands: gathering, landing, or already spent.
 function drive(dt,{kind='',wind=0,strike=0,beat=0,ash=0,time=0}){
  const list=moves[kind];act.age=kind===act.kind?act.age+dt:0;
  if(kind!==act.kind||beat!==act.beat){const was=list&&act.kind===kind&&beat>act.beat?list[act.beat%list.length]:null;Object.assign(act,{from:was?was.after||was.strike:null,last:act.kind===kind?strike:0,kind,beat,hit:false,spent:false,t:0})}
  if(strike>act.last+.002&&strike>.02){act.hit=true;act.spent=false}else if(act.hit&&strike<act.last-.002)act.spent=true;act.last=strike;
  let rate=6;
  if(list){
   const p=list[beat%list.length];
   if(act.spent){set(idle,p.after||p.strike,max(strike,ramp(0,.8,wind)));rate=strike>.3?20:8}
   else{
    // The last fifth draws back a little further: now it comes.
    set(act.from||idle,p.wind,ramp(0,p.ready??.8,wind));const coil=ramp(.8,1,wind)*(1-strike);goal[2]-=.06*coil;goal[6]-=.07*coil;rate=act.from?14:9;
    if(act.hit){act.t+=dt;add(p.strike,strike);if(p.after)add(p.after,.7*ramp(.1,.3,act.t)*strike);const w=4*strike*(1-strike);if(p.arc)for(let i=0;i<3;i++){goal[slot.R+i]+=p.arc[i]*w;goal[slot.L+i]+=p.arc[i+3]*w}rate=55}
   }
  }else rate=states({kind,wind,ash,age:act.age},set,add,idle)??6;
  // Mass: every part has to gather speed before it moves and loses it before it rests.
  // A blow is so quick that this is hardly there, and it lands when it should.
  if(!dt)for(let i=0;i<SIZE;i++){cur[i]=goal[i];pace[i]=0}
  else for(let i=0;i<SIZE;i++){const w=rate>30?rate*2.8:rate*2.05*lead[i],e=Math.exp(-w*dt),d=cur[i]-goal[i],n=(pace[i]+w*d)*dt;cur[i]=goal[i]+(d+n)*e;pace[i]=(pace[i]-w*n)*e}
  // Nobody waits like a photograph. Whoever strikes has no time for it.
  act.calm=mix(act.calm,!kind?1:kind==='down'?0:.25,dt?1-Math.exp(-dt*5):1);
  for(let i=0;i<SIZE;i++)now[i]=cur[i];for(const [i,much,quick,when] of restless)now[i]+=much*act.calm*sin(time*quick+when);
 }
 // Axes for a bone that points along d with its underside towards p.
 function frame(s,d,p,out){ex.copy(d).multiplyScalar(s);ey.copy(p).addScaledVector(d,-p.dot(d));if(ey.lengthSq()<1e-5)ey.set(0,-.2,-1).addScaledVector(d,-ey.dot(d));ey.normalize().negate();ez.crossVectors(ex,ey);return out.setFromRotationMatrix(m4.makeBasis(ex,ey,ez))}
 function reach(a,at,dt){
  const {s,upper,fore,hand,L1,L2}=a,g=i=>now[at+i];
  m4.multiplyMatrices(home,upper.parent.matrixWorld);S.copy(upper.position).applyMatrix4(m4);q2.copy(q0.setFromRotationMatrix(m4));q0.invert();
  D.set(g(0),g(1),g(2)).sub(S);const far=D.length(),R=clamp(far,.12,L1+L2-.004);D.divideScalar(far||1);
  Q.set(s*(a.out??.55),-1,-.45).addScaledVector(D,-(Q.dot(D)));const sure=Q.length();if(sure<1e-3)Q.set(0,-1,0).addScaledVector(D,D.y);Q.normalize();
  // The elbow goes round the arm to its new side, it never snaps over.
  swivel(a.elbow??=vec(),q2,D,Q,clamp(sure*1.2),dt);
  const ca=clamp((L1*L1+R*R-L2*L2)/(2*L1*R),-1,1);E.copy(D).multiplyScalar(ca).addScaledVector(Q,Math.sqrt(1-ca*ca));
  const fx=(D.x*R-E.x*L1)/L2,fy=(D.y*R-E.y*L1)/L2,fz=(D.z*R-E.z*L1)/L2;
  frame(s,E,Q,q1);upper.quaternion.copy(q0.multiply(q1));E.set(fx,fy,fz).normalize();frame(s,E,Q,q2);fore.quaternion.copy(q1.invert().multiply(q2));
  D.set(g(3),g(4),g(5)).normalize();
  // A grip holds something along +Z across the fist, a plain hand points itself.
  if(a.grip){ez.copy(D);ex.copy(E).multiplyScalar(s);ex.addScaledVector(ez,-ex.dot(ez));if(ex.lengthSq()<.004)ex.set(s*.4,.2,-1).addScaledVector(ez,-ex.dot(ez));ex.normalize();ey.crossVectors(ez,ex);q1.setFromRotationMatrix(m4.makeBasis(ex,ey,ez))}else frame(s,D,Q,q1);
  hand.quaternion.copy(q2.invert().multiply(q1));
 }
 // Cloth hangs in the world, not on the body: it stays behind and swings after.
 function sway(dt,time){
  for(const l of chains){
   const b=l.bone,len=l.len*size;b.parent.updateWorldMatrix(false,false);m4.copy(b.parent.matrixWorld);S.copy(b.position).applyMatrix4(m4);b.parent.getWorldQuaternion(q0);
   D.copy(l.dir).applyQuaternion(q0).multiplyScalar(l.own??1);D.y-=l.fall*(1+.3*l.i);D.x+=(l.air??.07)*sin(time*1.3+l.phase+l.i*.9);D.z+=(l.air??.07)*sin(time*1.05+l.phase*1.7+l.i*.8);
   Q.copy(S).addScaledVector(D.normalize(),len);
   if(!dt||l.p.distanceToSquared(Q)>1.4){l.p.copy(Q);l.v.set(0,0,0)}
   else for(let n=Math.ceil(dt/.012),h=dt/n;n--;){E.subVectors(Q,l.p).multiplyScalar(l.stiff).addScaledVector(l.v,-l.damp);l.v.addScaledVector(E,h);l.p.addScaledVector(l.v,h);D.subVectors(l.p,S);const d=D.length()||1;D.divideScalar(d);l.p.copy(S).addScaledVector(D,len);l.v.addScaledVector(D,-l.v.dot(D))}
   D.subVectors(l.p,S);if(l.floor!==false&&l.p.y<.03&&S.y>.03){D.y=.03-S.y;const flat=Math.hypot(D.x,D.z)||1e-3,out=Math.sqrt(max(1e-4,len*len-D.y*D.y));D.x*=out/flat;D.z*=out/flat;l.p.copy(S).add(D)}
   b.quaternion.setFromUnitVectors(l.dir,D.normalize().applyQuaternion(q0.invert()));b.updateMatrixWorld(false);
  }
 }
 // One picture: `more` may change the body before the arms reach.
 function update(dt,o,{bob=0,lean=.05,shake=0,limp=1,loose=true}={},more){
  dt=clamp(dt,0,.1);feel(dt);drive(dt,o);const {hurt=0,look=0,time=0}=o;
  if(dt&&hurt>struck+.08){blows++;jolt.v+=7+13*hurt}struck=hurt;
  const J=spring(jolt,0,150,11,dt),side=blows%2?1:-1,[y,x,z,pitch,yaw,roll,bend,twist,face,tilt]=now,ahead=clamp(way.ahead*lean,-.2,.24),bank=clamp(way.side*.05+way.turn*.03,-.16,.16),jitter=shake*sin(time*53);
  // Shoulders swing against the legs.
  const split=(tread?.split||0)*clamp(Math.hypot(way.ahead,way.side)*1.4);
  hips.position.set(rest[0].x+x-.04*J*side+jitter*.1,rest[0].y+y+bob,rest[0].z+z-.16*J);hips.rotation.set(pitch+ahead-.06*J,yaw+.09*split,roll-bank,'YXZ');
  spine.position.copy(rest[1]);spine.rotation.set(bend*.5-.12*J,twist*.5+.1*J*side-.12*split,-bank*.3,'YXZ');chest.rotation.set(bend*.5-.18*J+.014*sin(time*1.5),twist*.5+.1*J*side-.12*split,jitter,'YXZ');
  const up=face-(pitch+bend+ahead)*.85+.55*J,turn=clamp((look*.95-yaw-twist)*limp,-1.1,1.1);
  neck.rotation.set(up*.45,turn*.45,tilt*.4,'YXZ');head.rotation.set(up*.55,turn*.55,tilt*.6+.13*J*side+jitter,'YXZ');
  const ground=more?.(now,J);tread?.update(dt,root,hips,way,ground);root.updateWorldMatrix(true,true);home.copy(figure.matrixWorld).invert();
  reach(arms[0],slot.R,dt);reach(arms[1],slot.L,dt);root.updateWorldMatrix(false,true);if(loose)sway(dt,time);
 }
 // Where the weapon is, for its trail of light.
 const mark=(node,bone,x,y,z)=>{node.position.set(x,y,z).applyMatrix4(bone.matrixWorld);root.worldToLocal(node.position);node.updateMatrixWorld()};
 return {root,figure,weapon,weaponTip,eye,act,way,cur:now,tread,update,mark,dispose(){root.removeFromParent();mesh.geometry.dispose();mesh.material.dispose();mesh.skeleton.dispose()}};
}
// A row of links that swing behind each other. Give every link's joint and the end.
export function hanging(c,parent,points,o,chains){let last=parent;return points.slice(0,-1).map((p,i)=>{last=c.joint(last,...p,'swing');chains.push({bone:last,to:vec(...points[i+1]).sub(vec(...p)),phase:0,i,...o});return last})}
// Ties the vertices made since `from` to up to four bones.
export function tie(c,from,bones){
 for(let i=from;i<c.pos.length/3;i++){const list=bones(c.pos[i*3],c.pos[i*3+1],c.pos[i*3+2]).filter(l=>l[1]>.004).sort((a,b)=>b[1]-a[1]).slice(0,4),sum=list.reduce((n,l)=>n+l[1],0);for(let k=0;k<4;k++){c.skin[i*4+k]=list[k]?.[0].index??0;c.weights[i*4+k]=(list[k]?.[1]??0)/sum}}
}
