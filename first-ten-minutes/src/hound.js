import * as T from 'three';
import {createFooting} from './footing.js';
import {buildHound} from './hound-body.js';
import {PI,tau,sin,cos,abs,max,min,clamp,mix,ramp,vec} from './cast-mesh.js';

// The fog hound from the original's bestiary: a starved hound the size of a
// calf, too many teeth, eyes the green of the choir's seal, a coat that turns
// to mist. Units are metres, the animal looks along +Z.
const rest={h:0,pitch:0,yaw:0,roll:0,z:0,arch:0,neck:0,head:0,jaw:.08,tail:0,fz:0,fy:0,hz:0,hy:0,splay:0};
// Each attack has one readable wind-up and one strike.
const poses={
 pounce:[{h:-.27,pitch:.1,z:-.24,arch:.2,neck:.32,head:-.3,jaw:.3,tail:.55,splay:.05,hz:.13},{h:.08,pitch:-.15,z:.25,arch:-.12,neck:.1,head:-.18,jaw:.86,tail:-.2,fz:.58,fy:.44,hz:-.46,hy:.22}],
 snap:[{h:.02,pitch:-.12,z:-.2,neck:-.5,head:.32,jaw:.76,tail:.4,arch:.1},{h:-.1,pitch:.12,z:.31,neck:.42,head:-.24,jaw:.05,tail:.1,fz:.12}],
 lurk:[{h:-.32,pitch:.04,z:-.12,neck:.44,head:-.36,jaw:.42,tail:.1,splay:.08},{h:.02,pitch:-.05,z:.42,neck:.1,head:-.2,jaw:.95,tail:-.2,fz:.4,fy:.25,hz:-.24}],
 howl:[{h:.03,pitch:-.16,neck:-.62,head:-.72,jaw:.75,tail:-.3,arch:-.1},{h:.03,pitch:-.17,neck:-.66,head:-.78,jaw:.9,tail:-.3}],
 blind:[{h:-.15,pitch:.1,z:-.32,neck:.18,head:.62,jaw:.5,yaw:.42,roll:.09,tail:.7,splay:.09},{h:-.15,pitch:.1,z:-.32,neck:.18,head:.62,jaw:.5,yaw:-.3,tail:.7}],
 stagger:[{h:-.3,pitch:.2,roll:.16,neck:.6,head:.25,jaw:.5,tail:.6,splay:.13},{h:-.3,pitch:.2}],
 down:[{h:-.6,pitch:.05,roll:1.18,neck:.35,head:.2,jaw:.55,tail:.3,fz:.22,hz:.12},{}]
};
export function createHound(){
 const {mesh,hips,spine,chest,neck,head,jaw,ears,tails,legs}=buildHound(),coat=mesh.material.userData.u;
 const group=new T.Group();group.name='Nebelhund';group.add(mesh);
 const muzzle=new T.Object3D(),crown=new T.Object3D();
 muzzle.position.set(0,1.19-1.25,1.36-.86);head.add(muzzle);crown.position.set(0,.04,.1);head.add(crown);
 // Glow around the eyes: brighter while it winds up.
 const cv=document.createElement('canvas');cv.width=cv.height=64;
 const g=cv.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);
 gr.addColorStop(0,'#fff');gr.addColorStop(.18,'#fffa');gr.addColorStop(.5,'#fff2');gr.addColorStop(1,'#fff0');g.fillStyle=gr;g.fillRect(0,0,64,64);
 const flare=new T.CanvasTexture(cv);
 const eyes=[-1,1].map(s=>{const m=new T.Sprite(new T.SpriteMaterial({map:flare,color:0x46ffd8,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:.6}));m.position.set(s*.076,.05,.2);head.add(m);return m});
 const cur={...rest},goal={...rest};
 const inv=new T.Matrix4(),t=vec();
 function solve(l,target){
  // Two-link leg in the parent's YZ plane, the foot keeps its own angle.
  const p=l.a.parent;p.updateWorldMatrix(true,false);
  inv.copy(p.matrixWorld).invert().multiply(mesh.matrixWorld);
  t.copy(target).applyMatrix4(inv);
  const dy=t.y-l.a.position.y,dz=t.z-l.a.position.z;
  const [r1,r2]=l.rest,L1=Math.hypot(...r1),L2=Math.hypot(...r2),D=clamp(Math.hypot(dy,dz),abs(L1-L2)+.01,L1+L2-.004);
  const base=Math.atan2(dz,dy),q=Math.acos(clamp((L1*L1+D*D-L2*L2)/(2*L1*D),-1,1));
  const a1=base+(l.front?q:-q);
  const ky=L1*cos(a1),kz=L1*sin(a1),n=D/Math.hypot(dy,dz);
  const a2=Math.atan2(dz*n-kz,dy*n-ky);
  const turn1=a1-Math.atan2(r1[1],r1[0]),turn2=a2-Math.atan2(r2[1],r2[0])-turn1;
  l.a.rotation.set(turn1,0,l.s*cur.splay*2);l.b.rotation.set(turn2,0,0);
  return turn1+turn2;
 }
 const target=vec();let veil=0,flash=0;
 // Everything that hangs, lags or absorbs a blow runs on springs.
 const springs={};
 const spring=(k,goal,stiff,damp,dt)=>{
  const s=springs[k]??={x:goal,v:0};
  if(!dt){s.x=goal;s.v=0;return goal}
  for(let n=Math.ceil(dt/.012),h=dt/n;n--;){s.v+=((goal-s.x)*stiff-s.v*damp)*h;s.x+=s.v*h}
  return s.x;
 };
 const way={known:false,x:0,y:0,z:0,yaw:0,ahead:0,side:0,turn:0,push:0,fall:0};
 function feel(dt){
  const r=group.position,yaw=group.rotation.y,dx=r.x-way.x,dy=r.y-way.y,dz=r.z-way.z,spun=Math.atan2(sin(yaw-way.yaw),cos(yaw-way.yaw));
  if(dt&&way.known&&Math.hypot(dx,dz)<1.5){
   const k=1-Math.exp(-dt*14),ahead=mix(way.ahead,(dx*sin(yaw)+dz*cos(yaw))/dt,k);
   way.push=clamp((ahead-way.ahead)/dt,-25,25);way.ahead=ahead;way.side=mix(way.side,(dx*cos(yaw)-dz*sin(yaw))/dt,k);
   way.turn=mix(way.turn,clamp(spun/dt,-7,7),1-Math.exp(-dt*10));
   const fall=dy/dt;if(way.fall<-.8&&fall>-.2)(springs.land??={x:0,v:0}).v+=clamp(way.fall*.75,-3,0);way.fall=fall;
  }else{way.ahead=way.side=way.turn=way.push=way.fall=0}
  way.known=true;way.x=r.x;way.y=r.y;way.z=r.z;way.yaw=yaw;
 }
 // One paw: flat on the ground for its share of the cycle, then folded forward.
 const paw={z:0,lift:0,bend:0};
 function gait(phase,share,A,height){
  const turns=phase/tau,u=turns-Math.floor(turns);
  if(u<share){const g=u/share;paw.z=A*(1-2*g);paw.lift=0;paw.bend=.55*ramp(.72,1,g)}
  else{
   const v=(u-share)/(1-share),m=-2*A/share*(1-share),v2=v*v,v3=v2*v;
   paw.z=-A*(2*v3-3*v2+1)+m*(v3-2*v2+v)+A*(3*v2-2*v3)+m*(v3-v2);
   paw.lift=height*sin(PI*v**.85);paw.bend=mix(.55+.75*sin(PI*min(1,v*1.4)),-.12,ramp(.25,1,v))*(1-ramp(.93,1,v)*.5);
  }
  return paw;
 }
 let struck=0,blows=0,pace=0,walking=0,strode=false,loose=0,placed=false;
 const footing=createFooting(4,{near:.13,far:.42,lift:.06,quick:.12,slow:.24,together:1}),homes=legs.map(()=>({x:0,z:0,yaw:0})),paws=legs.map(()=>({x:0,z:0,lift:0,bend:0}));
 function update(dt,o={}){
  const {kind='',wind=0,strike=0,speed=0,stride=0,time=0,look=0,hidden=0,rage=0,hurt=0}=o;
  dt=clamp(dt,0,.1);feel(dt);
  Object.assign(goal,rest);
  pace=mix(pace,speed,dt?1-Math.exp(-dt*12):1);
  const run=ramp(3,5.5,pace),walk=ramp(.1,1,pace),breath=sin(time*(3+2*rage));
  goal.neck=.12+.1*sin(time*1.4)*.3+.1*run+.1*walk*(1-run);goal.h=-.035-.05*rage+.012*breath;goal.jaw=.14+.05*sin(time*5.2)+.16*rage;goal.head=-.12-.08*walk*(1-run);goal.tail=.12+.1*sin(time*1.7);
  const p=poses[kind];
  if(p){
   for(const k in p[0])goal[k]=mix(goal[k],p[0][k],wind);
   for(const k in p[1])goal[k]=mix(goal[k],p[1][k],strike);
  }
  if(hurt>0){goal.neck-=.3*hurt;goal.head+=.35*hurt;goal.roll+=.16*hurt;goal.z-=.16*hurt;goal.h-=.11*hurt;goal.yaw+=.4*hurt*(blows%2?1:-1);goal.jaw+=.4*hurt}
  const k=dt?1-Math.exp(-dt*(strike>.1?34:kind==='down'?5:17)):1;
  for(const e in cur)cur[e]+=(goal[e]-cur[e])*k;
  // A blow runs through the whole animal, harder when it wasn't attacking.
  if(dt&&hurt>struck+.08){blows++;(springs.jolt??={x:0,v:0}).v+=4+11*hurt}struck=hurt;
  const down=kind==='down'?ramp(0,1,wind):0,jolt=spring('jolt',0,170,12,dt)*(1-down),away=blows%2?1:-1;
  const land=spring('land',0,190,17,dt),lean=spring('lean',clamp(-way.turn*way.ahead*.014-way.side*.012,-.17,.17)*(1-down),60,10,dt),brake=spring('brake',clamp(way.push*.008,-.13,.1)*(strike>.1||down?0:1),70,11,dt);
  const air=ramp(.03,.22,group.position.y),grounded=(1-air)*(1-down);
  const step=stride,trot=(1-run)*walk*grounded,dash=run*grounded;
  // Trot: two small bounces a stride. Gallop: the back coils and stretches.
  const coil=dash*sin(step+.5),prowl=trot*sin(step);
  hips.position.set(.018*prowl,.9+cur.h+.017*trot*cos(step*2)+.055*dash*sin(step-.5)-.05*walk*grounded+land*.9-.03*jolt,-.5+cur.z-.06*jolt-.03*coil);
  hips.rotation.set(cur.pitch+.13*dash*cos(step-.3)-brake*.6-.05*jolt,cur.yaw*.3+.07*prowl+.1*jolt*away,cur.roll+.045*prowl-lean+.1*jolt*away,'YXZ');
  spine.rotation.set(-cur.arch-.19*coil+.1*jolt+brake*.3,cur.yaw*.25-.06*prowl-way.turn*.02+.14*jolt*away,-.03*prowl+.012*breath);
  chest.rotation.set(cur.arch*.9+.13*dash*sin(step+1.1)-.3*land,cur.yaw*.25+look*.2-.05*prowl-way.turn*.03,-.035*prowl);
  // The skull stays on its prey while the shoulders work underneath.
  const nod=spring('nod',.3*jolt,110,9,dt);
  neck.rotation.set(cur.neck-cur.pitch*.6-.15*dash*cos(step-.1)+.03*trot*cos(step*2+.6)-.42*jolt+.5*land,look*.42+.05*prowl+way.turn*.035+.28*jolt*away,.03*sin(time*1.9)-lean*.4,'YXZ');
  head.rotation.set(cur.head+.02*sin(time*2.3)+.07*dash*cos(step-.1)-.03*trot*cos(step*2+.6)+.5*jolt-.55*nod-.4*land,look*.38+.04*prowl-.3*nod*away,-.05*sin(time*1.15)+.1*hurt+lean*.6+.3*jolt*away,'YXZ');
  jaw.rotation.x=cur.jaw*.85+.06*dash*(1+sin(step))+.22*max(0,jolt)-.35*min(0,land);
  // Ears lie flat for an attack or a blow and flick when it listens.
  const flick=max(0,sin(time*1.31+2*sin(time*.37)))**24,flat=clamp(.85*(p&&kind!=='howl'?max(wind,strike):0)+.45*dash+1.2*abs(jolt)+.25*rage);
  ears.forEach((e,i)=>{const s=i?1:-1;e.rotation.set(spring('ear'+i,-.95*flat-.03*breath,150,12,dt),s*(.12*flat+.45*flick*(i?1:.3)),-s*(.28*flat-.1*flick))});
  // The tail is dragged behind: each link follows the one before.
  let pull=spring('tail',clamp(-way.turn*.13-.12*prowl+.5*jolt*away,-.8,.8),38,6,dt),rise=spring('rise',cur.tail-.22*coil-way.fall*.05-.5*land,46,7,dt);
  tails.forEach((b,i)=>{
   b.rotation.set(-.12+rise*(i?-.12:-.4)+.05*run-.06*dash*sin(step-.7*i),.13*sin(time*2.2-i*.8)*(1-.5*walk)+pull*.45+cur.yaw*-.2,0);
   pull=spring('tail'+i,pull,52,7,dt);
  });
  mesh.updateWorldMatrix(true,false);
  const airborne=kind==='pounce'?strike:0,going=Math.hypot(way.ahead,way.side),sure=ramp(.1,.5,going),toZ=mix(1,clamp(way.ahead/max(going,.1),-1,1),sure),toX=clamp(way.side/max(going,.1),-1,1)*sure;
  // Standing, turning, snapping or shoved: paws stay put until they have to step.
  const r0=group.position,cy=cos(group.rotation.y),sy=sin(group.rotation.y),carried=air>.05||down>.1,moving=dt?going:speed,goes=!carried&&moving>(walking?.35:.6)&&!(hurt>.25&&moving<2.6)&&!(p&&kind!=='howl'&&moving<3);
  legs.forEach((l,i)=>{const h=homes[i],x=l.x+l.s*cur.splay,z=l.paw;h.x=r0.x+x*cy+z*sy;h.z=r0.z-x*sy+z*cy;h.yaw=group.rotation.y});
  const loosen=mix(loose,carried?1:0,dt?1-Math.exp(-dt*(carried?22:18)):1);
  if(!dt||!placed){placed=true;walking=goes?1:0;loose=carried?1:0;legs.forEach((l,i)=>footing.place(i,homes[i].x,homes[i].z,homes[i].yaw))}
  else{
   if(!goes&&strode||loose>.4&&loosen<=.4){walking=0;legs.forEach((l,i)=>{const q=paws[i];footing.place(i,r0.x+q.x*cy+q.z*sy,r0.z-q.x*sy+q.z*cy,group.rotation.y,q.lift)})}
   loose=loosen;walking=goes?min(1,walking+dt/.18):0;
   footing.update(dt,homes,way.side*cy+way.ahead*sy,-way.side*sy+way.ahead*cy);
  }
  strode=goes;const flow=ramp(0,1,walking);
  legs.forEach((l,i)=>{
   const ph=(l.s>0?PI:0)+(l.front?0:PI)+step,gallop=step+(l.front?0:2.7)+l.s*.33,q=paws[i],e=footing.feet[i],ex=e.x-r0.x,ez=e.z-r0.z;
   gait(ph,.36,.312,.13);const z1=paw.z*trot,y1=paw.lift*trot,b1=paw.bend*trot;
   gait(gallop,.25,.314,.24);const z2=(paw.z*1.12)*dash,y2=paw.lift*dash,b2=paw.bend*dash;
   const hx=l.x+l.s*cur.splay,fidget=(1-walk)*(1-down)*(p?0:1)*max(0,sin(time*.8+l.s*1.3+(l.front?0:2)))**30*.05;
   q.x=mix(mix(ex*cy-ez*sy,hx+(z1+z2)*toX*.9,flow),hx,loose);
   q.z=mix(mix(ex*sy+ez*cy,l.paw+(z1+z2)*toZ,flow),l.paw,loose);
   q.lift=mix(mix(e.lift*1.3,y1+y2,flow),0,loose);q.bend=mix(mix(e.pitch*1.5,b1+b2,flow),0,loose);
   const y=(l.front?cur.fy:cur.hy)+q.lift+fidget+cur.roll*l.s*.16,z=q.z+(l.front?cur.fz:cur.hz)+cur.z*(airborne||down?.7:.12);
   const foot=q.bend*(l.front?1:.8)+airborne*(l.front?-.7:.95);
   const [ay,az]=l.ankle,cs=cos(foot),sn=sin(foot);
   target.set(l.x+l.s*cur.splay+down*l.s*.02,max(.02,y)+ay*cs-az*sn*.4+cur.roll*.32*down,z+az+ay*sn);
   const angle=solve(l,target);
   l.a.rotation.z+=(q.x-hx-hips.position.x)/.75-hips.rotation.z*(1-down)*.6;
   l.d.rotation.x=foot-angle-hips.rotation.x-(l.front?spine.rotation.x+chest.rotation.x:0);
  });
  veil+=(hidden-veil)*(dt?1-Math.exp(-dt*9):1);flash=hurt>flash?hurt:max(0,flash-dt*6);
  coat.drift.value=time%200;coat.veil.value=veil;coat.flash.value=flash*.5;
  const blaze=(.5+.13*sin(time*7))*(kind==='down'?1-wind:1)+wind*(p&&strike<.4&&!['blind','stagger','down'].includes(kind)?1.1:0);
  for(const e of eyes){e.material.opacity=min(1,blaze);e.scale.setScalar(.12+.15*blaze)}
  mesh.castShadow=veil<.6;
 }
 update(0);
 return {root:group,update,weapon:crown,weaponTip:muzzle,muzzle,dispose(){mesh.skeleton.dispose();mesh.geometry.dispose();flare.dispose();for(const e of eyes)e.material.dispose()}};
}
// Puffs of canal fog that follow the animal and hang where it was.
export function createMist(parent,noise,count=72){
 const plane=new T.PlaneGeometry(1,1),geo=new T.InstancedBufferGeometry();geo.index=plane.index;geo.attributes=plane.attributes;geo.instanceCount=count;
 const place=new T.InstancedBufferAttribute(new Float32Array(count*4),4).setUsage(T.DynamicDrawUsage),look=new T.InstancedBufferAttribute(new Float32Array(count*2),2).setUsage(T.DynamicDrawUsage);
 geo.setAttribute('place',place);geo.setAttribute('look',look);
 const mesh=new T.Mesh(geo,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{grain:{value:noise}},
  vertexShader:`attribute vec4 place;attribute vec2 look;varying vec3 v;varying float a;
   void main(){v=vec3(uv,look.y);a=look.x;vec4 m=modelViewMatrix*vec4(place.xyz,1.);m.xy+=position.xy*place.w;a*=smoothstep(.5,2.2,-m.z);gl_Position=projectionMatrix*m;}`,
  fragmentShader:`varying vec3 v;varying float a;uniform sampler2D grain;
   void main(){float d=length(v.xy-.5);float n=texture2D(grain,v.xy*.021+v.z).r*.7+texture2D(grain,v.xy*.047-v.z).g*.45;
    gl_FragColor=vec4(.17,.225,.23,a*(1.-smoothstep(.08,.5,d))*smoothstep(.2,.95,n));}`}));
 mesh.frustumCulled=false;mesh.renderOrder=3;parent.add(mesh);
 const puffs=Array.from({length:count},()=>({t:9,life:1,p:vec(),v:vec(),r:1,a:0,k:Math.random()}));let next=0,due=0;
 function puff(p,spread,size,alpha,life,rise=.25){
  const q=puffs[next++%count];q.p.set(p.x+(Math.random()-.5)*spread,p.y+Math.random()*spread*.6,p.z+(Math.random()-.5)*spread);
  q.v.set((Math.random()-.5)*.7,rise*(.4+Math.random()),(Math.random()-.5)*.7);q.t=0;q.life=life*(.7+Math.random()*.6);q.r=size;q.a=alpha;
 }
 return {
  burst(p,n=22,size=1.5){for(let i=0;i<n;i++)puff(p,1.5,size,.4,1.3,.6)},
  update(dt,p,rate){
   due+=dt*rate;while(due>1){due--;puff({x:p.x,y:.16+Math.random()*.6,z:p.z},1.1,1.15,.26,1.5)}
   puffs.forEach((q,i)=>{
    q.t+=dt;const u=clamp(q.t/q.life);q.p.addScaledVector(q.v,dt);q.v.multiplyScalar(Math.exp(-dt*.9));
    place.setXYZW(i,q.p.x,q.p.y,q.p.z,q.r*(.7+u*1.3));look.setXY(i,u<1?q.a*sin(PI*Math.sqrt(u)):0,q.k);
   });place.needsUpdate=look.needsUpdate=true;
  },
  dispose(){mesh.removeFromParent();geo.dispose();mesh.material.dispose()}
 };
}
