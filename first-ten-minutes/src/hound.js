import * as T from 'three';
import {Cutter,PI,tau,sin,cos,abs,max,min,clamp,mix,ramp,vec,shade,cloth,leather,bulb,brass,gilt,coal,iron} from './cast-mesh.js';

// The fog hound from the original's bestiary: a starved hound the size of a
// calf, too many teeth, eyes the green of the choir's seal, a coat that turns
// to mist. Units are metres, the animal looks along +Z.
const HIDE=shade(0x3a4551,.8,.72,0,2),DARK=shade(0x1b232c,.9,.6,0,1),PALE=shade(0x70818a,.86,.82,0,2),WISP=shade(0x8fa6ab,.9,.95,0,2,.1);
const TOOTH=shade(0xe9e0c4,1,.35,.02,1,.06),GUM=shade(0x4a1f27,.9,.42),EYE=bulb(0x86ff8c,3.4),SEAL=bulb(0x73ffa0,1.5);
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
let hide;
function hideMaterial(base){
 if(hide)return hide;
 hide=base.clone();hide.name='Nebelhund';
 hide.userData.veil={value:0};hide.userData.flash={value:0};
 hide.onBeforeCompile=s=>{
  base.onBeforeCompile(s);
  s.uniforms.veil=hide.userData.veil;s.uniforms.flash=hide.userData.flash;
  s.fragmentShader='uniform float veil,flash;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   float smoke=texture2D(castFibre,vWeave*.21).r*.62+texture2D(castFibre,vWeave*.63).r*.38;
   float gone=smoke*1.5-.32-veil*1.3+.16;
   if(vTrim.w<.5&&veil>.01&&gone<0.)discard;
   if(vTrim.w<.5&&veil>.01)outgoingLight+=vec3(.27,.46,.45)*(1.-smoothstep(0.,.14,gone));
   outgoingLight+=vec3(1.2,.75,.4)*flash*.55;
   #include <opaque_fragment>`);
 };
 hide.customProgramCacheKey=()=>'nebelhund';
 return hide;
}
export function createHound(){
 const c=new Cutter(),j=(p,...a)=>c.joint(p,...a);
 const root=c.bones[0];
 const hips=j(root,0,.9,-.5,'hips'),spine=j(hips,0,.94,-.05,'spine'),chest=j(spine,0,.93,.34,'chest');
 const neck=j(chest,0,1.04,.58,'neck'),head=j(neck,0,1.25,.86,'head'),jaw=j(head,0,1.2,.9,'jaw');
 const tails=[];let last=hips;
 for(let i=0;i<4;i++){last=j(last,0,.93-.05*i,-.68-.18*i,'tail');tails.push(last)}
 const legs=[];
 for(const front of [true,false])for(const s of [-1,1]){
  const x=s*(front?.18:.165);
  const a=front?j(chest,x,.86,.37,'shoulder'):j(hips,x,.86,-.47,'thigh');
  const b=front?j(a,x,.5,.29,'elbow'):j(a,x*1.05,.54,-.31,'knee');
  const d=front?j(b,x,.17,.39,'wrist'):j(b,x*1.05,.29,-.66,'hock');
  legs.push({s,front,a,b,d,x,paw:front?.43:-.55,ankle:front?[.17,-.04]:[.29,-.11],
   rest:[front?[-.36,-.08]:[-.32,.16],front?[-.33,.1]:[-.25,-.35]]});
 }
 // Lofts run along +Z. Row: z, centre height, half width, half height, shade.
 const loft=(rows,t,n=16,warp=null)=>{
  c.grid(rows.length-1,n,(jj,i,u)=>{
   const [z,y,rx,ry,l=1]=rows[jj],s=sin(tau*u),k=cos(tau*u);
   const p=[rx*s,y-ry*k,z,l];return warp?warp(p,s,-k,jj,i):p;
  },t);
  for(const e of [0,rows.length-1]){
   const [z,y,rx,ry,l=1]=rows[e],col=typeof t==='function'?t(e,0):t,o=c.v([0,y,z,l],col);
   const ring=Array.from({length:n},(_,i)=>{const p=[rx*sin(tau*i/n),y-ry*cos(tau*i/n),z,l];return c.v(warp?warp(p,sin(tau*i/n),-cos(tau*i/n),e,i):p,col)});
   for(let i=0;i<n;i++)c.indices.push(o,e?ring[i]:ring[(i+1)%n],e?ring[(i+1)%n]:ring[i]);
  }
 };
 const blend=(p,bone,w)=>{p[4]=bone.index;p[5]=clamp(w);return p};
 // Torso: high ragged withers, deep ribcage, starved waist.
 c.bind(spine);
 loft([[-.79,.9,.07,.085,.7],[-.7,.93,.15,.15],[-.54,.94,.178,.19],[-.36,.95,.15,.165],[-.18,.955,.118,.137,.86],[-.02,.94,.14,.165],[.12,.91,.183,.222],[.27,.9,.212,.262],[.42,.92,.206,.26],[.55,.96,.17,.21],[.66,1,.12,.15,.8]],
  (k,i)=>shade(k%2?HIDE:DARK,k%2?1:1.35),22,(p,s,up,k,i)=>{
   const z=p[2];
   if(up>.55)p[1]+=.035*(up-.55)*(1+.8*sin(i*4+k*2.7));
   // Ribs press through the hide.
   if(z>-.12&&z<.48&&abs(s)>.45&&up<.6)p[0]*=1+.045*sin(z*63);
   if(z<-.1)return blend(p,hips,clamp((-.1-z)/.32));
   if(z>.12)return blend(p,chest,clamp((z-.12)/.24));
   return p;
  });
 // Neck and collar.
 c.bind(neck);
 loft([[.44,.985,.17,.215,.8],[.56,1.03,.15,.19],[.68,1.1,.122,.158],[.79,1.18,.105,.135],[.89,1.25,.09,.112]],HIDE,18,(p,s,up,k,i)=>{
  if(up<0)p[1]-=.022*(1+sin(i*3.1+k));
  return k<2?blend(p,chest,.9-.45*k):k>3?blend(p,head,.7):p;
 });
 for(let i=0;i<15;i++){
  const a=tau*i/14,b=tau*(i+1)/14;
  const p=q=>[.131*sin(q),1.095+.153*cos(q),.665-.07*cos(q)];
  if(i<14)c.pipe([p(a),p(b)],.021,leather(0x4b3024),6,false);
 }
 c.ball(0,.927,.753,.047,.047,.015,iron,12,5);
 c.pipe(Array.from({length:13},(_,i)=>[.031*sin(tau*i/12),.927+.031*cos(tau*i/12),.77]),.0042,SEAL,5,false);
 c.ball(0,.927,.771,.012,.012,.006,SEAL,8,4);
 // Skull: heavy brow, long broken muzzle.
 c.bind(head);
 loft([[.77,1.25,.075,.085,.7],[.84,1.275,.106,.107],[.93,1.283,.112,.1],[1,1.272,.094,.082],[1.06,1.252,.066,.058,.85],[1.15,1.24,.057,.046],[1.26,1.226,.05,.04],[1.33,1.217,.041,.034],[1.36,1.214,.022,.02,.6]],(k)=>k>6?DARK:k>3?PALE:HIDE,18,(p,s,up,k)=>{
  if(up<-.2&&k>3)p[1]+=.018;
  if(k===3)p[1]+=.018*max(0,up)*abs(s)*2;return p;
 });
 c.ball(0,1.228,1.362,.027,.02,.019,coal,10,6);
 for(const s of [-1,1]){
  // Brow ridge, sunken socket and the burning eye.
  c.pipe([[s*.03,1.323,1.075,.012],[s*.069,1.338,1.028,.021],[s*.104,1.312,.965,.014]],.018,HIDE,7);
  c.ball(s*.07,1.297,1.032,.03,.026,.025,coal,10,6);
  c.ball(s*.073,1.3,1.047,.0185,.0135,.0145,EYE,10,6);
  // Torn ears laid back.
  const ear=[[s*.068,1.35,.9,.034],[s*.11,1.43,.83,.037],[s*.135,1.475,.73,.022],[s*.15,1.455,.655,.002]];
  c.pipe(ear,.03,DARK,7);
  c.pipe([[s*.1,1.395,.86,.02],[s*.14,1.405,.77,.013],[s*.152,1.39,.71,.001]],.02,HIDE,6);
  // Scars of bare gum along the muzzle and two uneven rows of upper teeth.
  c.pipe([[s*.066,1.203,1.02],[s*.058,1.194,1.15],[s*.048,1.187,1.27],[s*.026,1.185,1.342]],.012,GUM,6);
  for(let i=0;i<12;i++){
   const u=i/11,z=1.03+u*.305,x=s*mix(.066,.03,u*u),l=(i===9||i===2?.085:.036+.019*abs(sin(i*2.3)));
   c.pipe([[x,1.195,z,.0098],[x*1.04,1.195-l*.6,z+.005,.007],[x*.96,1.195-l,z-.007,.0008]],.009,TOOTH,5);
   if(i%2)c.pipe([[x*.76,1.196,z-.01,.007],[x*.74,1.17,z-.012,.0008]],.006,TOOTH,4);
  }
 }
 c.bind(jaw);
 loft([[.86,1.185,.071,.036,.7],[.95,1.168,.075,.033],[1.06,1.155,.055,.027],[1.18,1.15,.045,.023],[1.28,1.152,.034,.019],[1.315,1.158,.015,.01,.7]],(k)=>k>2?DARK:HIDE,14);
 c.ball(0,1.173,1.12,.034,.011,.15,GUM,10,5);
 for(const s of [-1,1])for(let i=0;i<11;i++){
  const u=i/10,z=1+u*.29,x=s*mix(.053,.023,u*u),l=i===9?.075:.03+.02*abs(sin(i*1.7+1));
  c.pipe([[x,1.17,z,.009],[x*1.06,1.17+l*.6,z+.004,.0064],[x,1.17+l,z-.004,.0008]],.008,TOOTH,5);
 }
 // Legs.
 for(const l of legs){
  const {x,s,front}=l;
  c.bind(l.a);
  if(front){
   c.ball(x*.98,.85,.36,.082,.16,.12,HIDE,12,8);
   c.pipe([[x,.86,.38,.085],[x*1.04,.72,.35,.076],[x*1.03,.58,.31,.054],[x,.49,.29,.047]],.07,HIDE,10);
   c.bind(l.b);
   c.ball(x,.5,.285,.047,.05,.052,DARK,8,6);
   c.pipe([[x,.51,.29,.047],[x,.4,.32,.045],[x,.28,.357,.034],[x,.16,.39,.035]],.04,HIDE,9);
   for(let i=0;i<3;i++)c.pipe([[x,.47-.07*i,.27+.02*i,.017],[x,.42-.07*i,.2+.02*i,.009],[x+s*.01,.36-.07*i,.16+.03*i,.001]],.014,PALE,5);
  }else{
   c.ball(x*.92,.85,-.47,.1,.17,.17,HIDE,12,8);
   c.pipe([[x,.86,-.47,.115],[x*1.04,.72,-.42,.095],[x*1.05,.6,-.34,.064],[x*1.05,.53,-.31,.052]],.09,HIDE,10);
   c.bind(l.b);
   c.ball(x*1.05,.545,-.305,.052,.055,.052,DARK,8,6);
   c.pipe([[x*1.05,.54,-.31,.051],[x*1.05,.45,-.44,.049],[x*1.05,.36,-.57,.032],[x*1.05,.28,-.665,.034]],.045,HIDE,9);
   c.pipe([[x*1.05,.37,-.6,.018],[x*1.07,.36,-.71,.012],[x*1.05,.31,-.79,.001]],.014,PALE,5);
  }
  c.bind(l.d);
  const px=front?x:x*1.05,z0=front?.39:-.66,y0=front?.17:.29,z1=l.paw;
  c.pipe([[px,y0+.01,z0,.034],[px,mix(y0,.05,.55),mix(z0,z1,.6),.028],[px,.06,z1,.036]],.03,HIDE,8);
  c.ball(px,.045,z1+.045,.058,.043,.085,DARK,11,6);
  for(let i=0;i<4;i++){
   const u=(i-1.5)*.029;
   c.ball(px+u,.035,z1+.115-.009*abs(i-1.5),.018,.026,.034,DARK,7,5);
   c.pipe([[px+u,.04,z1+.135,.0095],[px+u*1.1,.036,z1+.175,.007],[px+u*1.15,.004,z1+.198,.0009]],.008,TOOTH,5);
  }
 }
 // Tail and the torn, smoking mane.
 for(let i=0;i<4;i++){
  c.bind(tails[i]);const z=-.68-.18*i,y=.93-.05*i,r=[.052,.045,.034,.022][i];
  c.pipe([[0,y,z+.03,r],[0,y-.03,z-.1,r*.95],[0,y-.055,z-.21,i===3?.002:r*.78]],r,i%2?DARK:HIDE,8);
  for(let k=0;k<4;k++){const a=k*1.6+i,q=.05+.03*sin(a*3);c.pipe([[.02*sin(a),y-.01+.02*cos(a),z-.03*k,.014],[.05*sin(a),y-.03-q*.4,z-.09-.03*k,.009],[.045*sin(a),y-.05-q,z-.17-.03*k,.0008]],.012,k%2?PALE:DARK,4)}
 }
 let n=0;const random=()=>{n=(n*16807+11)%2147483647;return n/2147483647};n=4211;
 for(let i=0;i<74;i++){
  const u=i/73,z=mix(.8,-.74,u),bone=z>.52?neck:z>.1?chest:z>-.25?spine:hips;
  const side=(random()-.5)*2,y=(z>.52?mix(1.21,1.36,(z-.52)/.3):1.12+.045*sin((z+.5)*3.2))-.09*side*side;
  const len=(z>-.1?.15:.09)+random()*.13,x=side*.1;
  c.bind(bone);
  c.pipe([[x,y-.03,z,.028],[x*1.25,y+len*.38,z-len*.5,.019],[x*1.4+.02*sin(i),y+len*.62,z-len*1.05,.009],[x*1.4,y+len*.64,z-len*1.5,.0008]],.02,i%3===0?WISP:i%2?DARK:HIDE,5);
 }
 for(let i=0;i<26;i++){
  const z=-.6+random()*1.1,s=i%2?1:-1;c.bind(z>.12?chest:z>-.2?spine:hips);
  const w=z>.05?.19:.135,y=.76+random()*.12;
  c.pipe([[s*w,y,z,.02],[s*(w+.02),y-.09,z-.05,.013],[s*(w-.01),y-.19-random()*.08,z-.12,.0008]],.016,i%3?DARK:PALE,5);
 }
 const mesh=c.finish();mesh.material=hideMaterial(mesh.material);
 mesh.boundingSphere=new T.Sphere(vec(0,.8,0),2.3);
 const group=new T.Group();group.name='Nebelhund';group.add(mesh);
 const muzzle=new T.Object3D(),crown=new T.Object3D();
 muzzle.position.set(0,1.19-1.25,1.36-.86);head.add(muzzle);crown.position.set(0,.04,.1);head.add(crown);
 // Glow around the eyes: brighter while it winds up.
 const cv=document.createElement('canvas');cv.width=cv.height=64;
 const g=cv.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);
 gr.addColorStop(0,'#fff');gr.addColorStop(.18,'#fffa');gr.addColorStop(.5,'#fff2');gr.addColorStop(1,'#fff0');g.fillStyle=gr;g.fillRect(0,0,64,64);
 const flare=new T.CanvasTexture(cv);
 const eyes=[-1,1].map(s=>{const m=new T.Sprite(new T.SpriteMaterial({map:flare,color:0x5dff7d,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:.6}));m.position.set(s*.076,.05,.2);head.add(m);return m});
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
 function update(dt,o={}){
  const {kind='',wind=0,strike=0,speed=0,stride=0,time=0,look=0,hidden=0,rage=0,hurt=0}=o;
  Object.assign(goal,rest);
  const run=ramp(3,5.5,speed),walk=ramp(.1,1,speed);
  goal.neck=.12+.1*sin(time*1.4)*.3+.1*run;goal.h=-.035-.05*rage+.012*sin(time*3.1);goal.jaw=.14+.05*sin(time*5.2)+.16*rage;goal.head=-.12;goal.tail=.12+.1*sin(time*1.7);
  const p=poses[kind];
  if(p){
   for(const k in p[0])goal[k]=mix(goal[k],p[0][k],wind);
   for(const k in p[1])goal[k]=mix(goal[k],p[1][k],strike);
  }
  if(hurt>0){goal.neck-=.3*hurt;goal.head+=.35*hurt;goal.roll+=.09*hurt;goal.z-=.12*hurt;goal.jaw+=.4*hurt}
  const k=dt?1-Math.exp(-dt*(strike>.1?34:kind==='down'?5:17)):1;
  for(const e in cur)cur[e]+=(goal[e]-cur[e])*k;
  const step=stride,trot=(1-run)*walk;
  const bob=.02*trot*cos(step*2)+.07*run*sin(step);
  hips.position.set(0,.9+cur.h+bob,-.5+cur.z);
  hips.rotation.set(cur.pitch+.11*run*cos(step),cur.yaw*.3,cur.roll+.02*trot*sin(step),'YXZ');
  spine.rotation.set(-cur.arch-.13*run*sin(step),cur.yaw*.25,-.02*trot*sin(step));
  chest.rotation.set(cur.arch*.9+.05*run*sin(step+.6),cur.yaw*.25+look*.2,0);
  neck.rotation.set(cur.neck-cur.pitch*.6-.09*run*cos(step),look*.42,.03*sin(time*1.9),'YXZ');
  head.rotation.set(cur.head+.02*sin(time*2.3),look*.38,-.05*sin(time*1.15)+.1*hurt,'YXZ');
  jaw.rotation.x=cur.jaw*.85;
  tails.forEach((b,i)=>b.rotation.set(-.12+cur.tail*(i?-.12:-.4)+.05*run,.13*sin(time*2.2-i*.8)+cur.yaw*-.2,0));
  mesh.updateWorldMatrix(true,false);
  const airborne=kind==='pounce'?strike:0;
  for(const l of legs){
   const lead=l.front?0:PI,ph=step+(l.s>0?PI:0)+lead,gallop=step+(l.front?0:2.7)+l.s*.33;
   const reach=.2*trot*cos(ph)+.36*run*cos(gallop),lift=.1*trot*max(0,-sin(ph))+.2*run*max(0,-sin(gallop));
   const sway=kind==='down'?ramp(0,1,wind):0;
   const y=(l.front?cur.fy:cur.hy)+lift+cur.roll*l.s*.16,z=l.paw+reach+(l.front?cur.fz:cur.hz)+cur.z*(airborne||sway?.7:.12);
   const foot=lift*2.4+airborne*(l.front?-.7:.95);
   const [ay,az]=l.ankle,cs=cos(foot),sn=sin(foot);
   target.set(l.x+l.s*cur.splay+sway*l.s*.02,max(.02,y)+ay*cs-az*sn*.4+cur.roll*.32*sway,z+az+ay*sn);
   const angle=solve(l,target);
   l.d.rotation.x=foot-angle-hips.rotation.x*(l.front?1:1)-(l.front?spine.rotation.x+chest.rotation.x:0);
  }
  veil+=(hidden-veil)*(dt?1-Math.exp(-dt*9):1);flash=hurt>flash?hurt:max(0,flash-dt*6);
  hide.userData.veil.value=veil;hide.userData.flash.value=flash*.32;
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
