import * as T from 'three';
import {Cutter,PI,tau,sin,cos,abs,max,min,sqrt,clamp,mix,ramp,vec} from './cast-mesh.js';
import {sets,outfit,props} from './cast-outfit.js';
import {visage} from './cast-heads.js';
import {trim} from './cast-trim.js';
import {createFooting} from './footing.js';

// The world owns heading and translation. Inside the mesh, distances and all
// inverse-kinematic targets are in the same model space, independent of scale.
function makeBones(c,p){
 const j=(...a)=>c.joint(...a);
 const base=c.bones[0];
 const waist=j(base,0,.952,0,'pelvis');
 const chest=j(waist,0,1.077,0,'spine');
 const head=j(chest,0,1.537,0,'neck');
 const jaw=j(head,0,1.636,-.015,'jaw');
 const eyes=j(head,0,1.6815,.085,'lids');
 const gaze=j(eyes,0,1.6815,.085,'gaze');
 const smile=j(head,0,1.619,.09,'mouth corners');
 const brows=[-1,1].map(s=>j(head,s*.032,1.7,.088,'brow'));
 const pack=j(waist,-.136,1.013,-.156,'case');
 const sides=[-1,1].map(s=>{
   const arm=j(chest,s*.232,1.441,0,'upper arm');
   const elbow=j(arm,s*.232,1.143,0,'forearm');
   const hand=j(elbow,s*.232,.839,.015,'fist');
   const thigh=j(waist,s*.096,.933,0,'thigh');
   const knee=j(thigh,s*.096,.509,0,'shin');
   const foot=j(knee,s*.096,.104,0,'ankle');
   return {s,arm,elbow,hand,thigh,knee,foot};
 });
 const tails=[-1,1].map(s=>j(waist,s*.073,1.053,0,'tail'));
 const cane=j(sides[0].hand,-.232,.839,.015,'oak cane');
 const lamp=j(sides[1].hand,.232,.839,.015,'gas lamp');
 return {waist,chest,head,pack,jaw,eyes,gaze,smile,brows,sides,cane,lamp,tails};
}
const down=vec(0,-1,0),E=new T.Euler();
const scratch=Array.from({length:10},()=>vec());
const [o,,u,d,h,k,f,g,q,dest]=scratch;
const Q=()=>new T.Quaternion(),aq=Q(),bq=Q(),cq=Q(),wq=Q(),rq=Q(),armQ=Q();
const rel=(bone,parent,world)=>{bone.quaternion.copy(parent).invert().multiply(world)};
const spin=(t,x,y,z)=>t.setFromEuler(E.set(x,y,z,'YXZ'));
function limbs(parentQ,upper,lower,end,target,pole,endQ){
 // Solve the elbow or knee from two sphere radii. Keep a little flex even
 // when the target is beyond full extension so the hinge cannot flip.
 const a=-lower.position.y,b=-end.position.y;
 d.subVectors(target,o);
 const dist=clamp(d.length(),abs(a-b)+.006,a+b-.001);
 d.normalize();u.copy(pole).addScaledVector(d,-pole.dot(d)).normalize();
 const t=(a*a+dist*dist-b*b)/(2*dist);
 h.copy(d).multiplyScalar(t).addScaledVector(u,sqrt(max(0,a*a-t*t))).normalize();
 k.copy(d).multiplyScalar(dist).addScaledVector(h,-a).normalize();
 aq.setFromUnitVectors(down,h);
 // The lower half swings on from the upper one, so it never spins on its axis.
 bq.setFromUnitVectors(h,k).multiply(aq);
 rel(upper,parentQ,aq);rel(lower,aq,bq);rel(end,bq,endQ);
}
const rest=[-.321,.908,.158,-.085,-1,.149];
const guard=[-.362,1.065,.361,-.211,.686,.733];
const attacks=[
 [[-.445,1.682,.047,-.729,.625,-.214],[-.194,1.396,.57,.193,-.224,.968],[.159,1.087,.413,.823,-.336,.099]],
 [[-.653,1.316,-.111,-.865,.082,-.46],[-.225,1.283,.579,.29,.037,.963],[.188,1.361,.359,.935,-.046,-.192]],
 [[-.19,1.911,.07,-.091,.684,-.641],[-.153,1.478,.56,.154,-.245,.976],[-.09,1.043,.472,.121,-.849,.41]],
 [[-.317,1.143,-.205,-.05,.118,1],[-.161,1.249,.778,.131,.052,.99],[-.16,1.219,.714,.088,.047,.992]]
];
const block=[-.34,1.351,.381,.937,.43,.13];
const inspect=[-.377,1.064,.395,-.031,-.946,.362];
const fallen=[-.47,.481,.062,-.35,-.52,.826];
const hurt=[-.48,1.108,.158,-.74,.19,.61];
const heal=[-.181,1.351,.25,-.46,-.19,.847];
// How each face rests. slant: inner brows up (worry) or down (stern).
const temper={player:{slant:-.2},holt:{slant:-.5,smile:.25},marlowe:{slant:-.45,smile:-.1},greta:{slant:1,up:.25,smile:-.45,stoop:.6},kit:{slant:.1,up:.5,smile:.7},price:{slant:-.8,smile:-.5},
 ivy:{slant:.6,up:.15,smile:-.15},anselm:{slant:.65,smile:-.35,stoop:2.6},moll:{slant:-.3,smile:-.5,stoop:1.5,nerves:.5},agnes:{slant:.9,up:-.1,smile:-.1,stoop:6.4},hester:{slant:.3,up:.3},hester_awake:{slant:.95,up:.3,smile:-.2,stoop:1.2},
 halloway:{slant:.75,up:.2,smile:-.5,nerves:1,stoop:1.6},elias:{slant:.8,smile:-.4,stoop:1.6},rook:{up:.2,smile:.2},pimm:{up:.4,smile:.4},barnaby:{slant:.4,stoop:1},pip:{up:.4,smile:.6}};
for(const m of Object.values(temper))m.stoop??=0;
// Gestures while talking. A hand: side (0 both), place, finger direction, turn.
const open=[.3,1.13,.33],talks={
 anyone:[{hands:[[-1,open,[.25,.12,1],1.2]],up:.6,s:-1},{hands:[[0,[.27,1.1,.3],[.35,.1,1],1.1]],up:.5,tilt:.05}],
 marlowe:[{hands:[[-1,[.02,1.17,.4],[-.5,-.35,.8],0]],slant:-.4,s:-1},{hands:[[-1,[.29,1.2,.34],[.2,.25,1],1.2]],up:.7,s:-1},{hands:[[-1,[.2,1.33,.36],[-.15,.75,.65],0]],slant:-.6,s:-1}],
 greta:[{hands:[[-1,[.05,1.33,.275],[-.85,.42,-.05],0]],slant:.6,tilt:.08,s:-1},{hands:[[-1,[.42,1.25,.3],[.75,.1,.65],.6]],up:.5,s:-1},{hands:[[-1,[.24,1.12,.33],[.15,.05,1],1.3]],slant:.4,s:-1}],
 kit:[{hands:[[1,[.3,1.2,.34],[.2,.2,1],1.3]],up:1,smile:.4,s:1},{hands:[[1,[.46,1.36,.26],[.85,.25,.45],0]],up:.6,s:1},{hands:[[1,[.285,1.63,.1],[-.8,.5,-.12],0]],tilt:-.12,smile:.3,s:1}],
 price:[{hands:[[-1,[.2,1.3,.38],[-.1,.35,1],0]],slant:-.6,s:-1},{hands:[[1,[.34,1.16,.31],[.35,.1,1],1.3]],up:.6,s:1},{hands:[[-1,[.1,1.5,.23],[-.6,.72,-.2],0]],slant:-.2,tilt:.05,s:-1}],
 halloway:[{hands:[[0,[.25,1.2,.3],[.35,.35,1],1.3]],up:1,slant:.5},{hands:[[-1,[.115,1.56,.2],[-.35,.85,-.25],0]],slant:.2,s:-1},{hands:[[-1,[.06,1.33,.225],[-.85,.35,.0],0]],slant:.8,tilt:.07,s:-1}],
 // Case 2. Some hands hold something and only follow in part, see settle() in cast-outfit.js.
 ivy:[{hands:[[-1,[-.012,1.285,.3],[-.75,.5,-.1],1.5]],slant:.5,tilt:.05,s:-1},{hands:[[-1,[.29,1.13,.34],[.2,.15,1],1.25]],up:.7,s:-1},{hands:[[-1,[.1,1.35,.25],[-.5,.7,.1],1.3]],slant:.3,tilt:-.07,s:-1}],
 anselm:[{hands:[[-1,[-.06,1.31,.4],[-.3,.9,.05],0]],slant:.3,tilt:.05,s:-1},{hands:[[-1,[.27,1.12,.32],[.2,.1,1],1.25]],up:.4,s:-1},{hands:[[-1,[.03,1.33,.23],[-.7,.6,0],1.5]],slant:.5,tilt:-.06,s:-1}],
 moll:[{hands:[[1,[.3,1.09,.33],[.3,.05,1],1.2],[-1,[.27,1.15,.3],[.1,-1,.25],0]],up:.5,s:1},{hands:[[-1,[.3,1.28,.34],[.1,-1,.4],0],[1,[.19,1.02,.22],[-.8,-.3,.2],0]],slant:-.4,s:-1},{hands:[[1,[.115,1.455,.2],[-.6,.72,-.12],0]],slant:.7,tilt:-.08,s:1}],
 agnes:[{hands:[[-1,[.24,1.16,.3],[.1,-1,.1],0]],slant:.4,tilt:.07,s:-1},{hands:[[1,[.3,1.24,.4],[.1,-1,.2],0]],up:.5,s:1},{hands:[[0,[.24,1.2,.3],[.05,-1,.1],0]],slant:.5,tilt:-.08,s:-1}],
 hester:[{hands:[[0,[.4,1.24,.36],[.25,-.8,.5],.4]],tilt:.12},{hands:[[0,[.33,.95,.3],[.1,-1,.35],0]],tilt:-.13,up:.4},{hands:[[1,[.42,1.3,.3],[.3,-.75,.5],.3]],tilt:.08,s:1}],
 hester_awake:[{hands:[[0,[.24,1.16,.36],[0,-1,.1],0]],slant:.3,tilt:.08},{hands:[[-1,[.24,1.2,.36],[0,-1,.1],0]],up:.6,s:-1},{hands:[[0,[.3,1.02,.24],[0,-1,.1],0]],up:.3,tilt:-.07}],
 holt:[{hands:[[1,[.3,1.16,.33],[.25,.12,1],1.3]],up:.6,smile:.4,s:1},{hands:[[1,[.19,1.32,.36],[-.1,.5,1],0]],slant:-.4,s:1},{hands:[[1,[.17,1.05,.24],[-.85,-.1,.3],0]],smile:.3,s:1}]
};
const sample=(values,other,t)=>{for(let i=0;i<6;i++)values[i]=mix(values[i],other[i],t)};
function rig(c,p,b,mesh){
 const phase=(Object.keys(sets).indexOf(p.id)+1)*1.972;
 const xform=new T.Group();
 xform.name='Kettlegate · '+p.id;
 xform.add(mesh);
 const shoulder=(p.bulk??1)*(p.lady?.815:p.kid?.797:.896);
 mesh.scale.set(shoulder*p.stature,p.stature,p.stature);
 const factor=p.warden?1.014:p.kid?1.148:p.lady?1.057:1.074;
 b.head.position.y+=p.lady?-.006:p.kid?-.012:p.belly?-.008:.0;
 b.head.scale.set(factor/shoulder,factor,factor);
 const lantern=p.hero?new T.Object3D():null;
 if(lantern){lantern.position.set(0,-.243,0);b.lamp.add(lantern)}
 const weapon=p.armed?b.cane:null;
 const weaponTip=p.armed?new T.Object3D():null;
 if(weaponTip){weaponTip.position.y=p.hero?-.863:-.726;weapon.add(weaponTip)}
 // Shoulders sit closer than the pattern pieces were cut.
 for(const l of b.sides)l.arm.position.x-=l.s*(p.lady?.048:p.kid?.03:.02);

 const values=[...rest],mind=temper[p.id]||{};
 let walk=0,speech=0,look=0,stance=0;
 // Springs carry everything that hangs, lags or recovers.
 const springs={};
 const spring=(k,target,stiff,damp,dt)=>{
  const s=springs[k]??={x:target,v:0};
  if(!dt){s.x=target;s.v=0;return target}
  for(let n=Math.ceil(dt/.012),h=dt/n;n--;){s.v+=((target-s.x)*stiff-s.v*damp)*h;s.x+=s.v*h}
  return s.x;
 };
 // The figure reads its own way through the world: speed, turning, braking.
 const way={known:false,real:false,x:0,z:0,yaw:0,given:0,phase:0,v:0,side:0,ahead:0,pushX:0,pushZ:0,turn:0,dirX:0,dirZ:1,sign:1,share:.5,A:.36,falls:0};
 // Length of a full cycle of two steps in metres, and how far a foot reaches.
 const paces=[[0,1.02],[1.5,1.46],[2.8,2.02],[4,2.55],[6,3.2]],tall=p.stature;
 function pace(v){
  let i=0;while(i<paces.length-2&&paces[i+1][0]<v)i++;
  const [a,b]=[paces[i],paces[i+1]],sideways=v>.2?max(abs(way.side)/v,way.sign<0?.8:0):0;
  const cycle=mix(a[1],b[1],clamp((v-a[0])/(b[0]-a[0])))*mix(1,.68,clamp(sideways))*tall;
  way.A=mix(.345,.385,ramp(1,4,v))*mix(1,.78,clamp(sideways));
  way.share=min(.6,2*way.A*tall/cycle);return cycle;
 }
 function feel(dt,given,wish){
  const r=xform.position,yaw=xform.rotation.y;
  const dx=r.x-way.x,dz=r.z-way.z,spun=Math.atan2(sin(yaw-way.yaw),cos(yaw-way.yaw)),far=Math.hypot(dx,dz),jump=!way.known||far>1.5||abs(spun)>1.6;
  const beat=given-way.given,moved=dt&&!jump&&far>1e-4;
  if(!dt||jump)way.real=false;else if(moved)way.real=true;
  if(dt&&!jump){
   const vx=(dx*cos(yaw)-dz*sin(yaw))/dt,vz=(dx*sin(yaw)+dz*cos(yaw))/dt,k=1-Math.exp(-dt*16),side=mix(way.side,vx,k),ahead=mix(way.ahead,vz,k);
   way.pushX=clamp((side-way.side)/dt,-22,22);way.pushZ=clamp((ahead-way.ahead)/dt,-22,22);way.side=side;way.ahead=ahead;
   way.turn=mix(way.turn,clamp(spun/dt,-9,9),1-Math.exp(-dt*12));
   const v=way.v=Math.hypot(side,ahead);
   if(way.real){
    if(ahead<-.25*v)way.sign=-1;else if(ahead>-.1*v)way.sign=1;
    const cycle=pace(v);way.phase+=way.sign*far/cycle*tau;
   }else way.phase+=beat;
   if(v>.25){const q=1-Math.exp(-dt*13);way.dirX=mix(way.dirX,side/v*way.sign,q);way.dirZ=mix(way.dirZ,ahead/v*way.sign,q)}
  }else{
   way.side=way.ahead=way.pushX=way.pushZ=way.turn=way.v=0;
   if(!dt){way.dirX=0;way.dirZ=way.sign=1;way.phase=given}
  }
  if(!way.real)pace(wish*4.1);
  way.known=true;way.x=r.x;way.z=r.z;way.yaw=yaw;way.given=given;return jump;
 }
 // One foot over a full cycle. On the ground it moves back exactly as fast as
 // the body moves on, then swings through with the heel first.
 const foot={z:0,lift:0,pitch:0};
 function gait(theta,run){
  const d=way.share,A=way.A,turns=theta/tau+d/2,u=turns-Math.floor(turns);
  if(u<d){
   const g=u/d;foot.z=A*(1-2*g);foot.lift=0;
   foot.pitch=-.27*(1-run*.6)*(1-ramp(0,.2,g))+(.52+.2*run)*ramp(.58,1,g);
  }else{
   const v=(u-d)/(1-d),m=-2*A/d*(1-d)*mix(1,.55,run),v2=v*v,v3=v2*v;
   foot.z=-A*(2*v3-3*v2+1)+m*(v3-2*v2+v)+A*(3*v2-2*v3)+m*(v3-v2);
   foot.lift=sin(PI*v**.8)*mix(.062,.24,run);
   foot.pitch=mix(.52+.2*run+.45*run*sin(PI*min(1,v*1.6)),-.27*(1-run*.6),ramp(0,.8,v));
  }
  return foot;
 }
 const footing=createFooting(2),homes=[{x:0,z:0,yaw:0},{x:0,z:0,yaw:0}],soles=b.sides.map(()=>({x:0,y:0,z:0,pitch:0,yaw:0,lift:0}));
 const [SX,SZ]=[mesh.scale.x,mesh.scale.z];
 let walking=0,strode=false,loose=0,lastFall=0;
 // A change of action starts from the pose on screen and lets go of it quickly.
 const legs=new Set(b.sides.flatMap(l=>[l.thigh,l.knee,l.foot])),joints=[b.waist,b.chest,...c.bones.filter(o=>o!==c.bones[0]&&o!==b.waist&&o!==b.chest)],shown=joints.map(b=>({q:b.quaternion.clone(),p:b.position.clone()})),drift=joints.map(()=>({q:Q(),p:vec()}));
 const still=Q(),turnQ=Q();
 let lastKey='',lastProgress=0,age=9,span=.2,flipShown=0,flipDrift=0,hits=0,talkAge=0;
 const hash=n=>{const v=sin(n*127.1+phase*31.7)*43758.5453;return v-Math.floor(v)};
 function update(dt=1/60,state={}){
   const {action='idle',progress=0,variant=0,speed=0,look:turn=0,time=0,stride:given=0,talk=false,flinch=0}=state;
   const hit=action==='attack'||action==='heavy'||action==='lunge';
   const ready=hit||['ready','hurt','heal','parry','dodge','roll','down','victory'].includes(action);
   const vMove=action==='walk'||action==='run';
   const delta=clamp(dt,0,.1);
   const follow=k=>delta?1-Math.exp(-delta*k):1,ease=follow(15);
   const wish=clamp(speed||(vMove?(action==='run'?1:.45):0)),jumped=feel(delta,given,wish),stride=way.phase;
   const free=['idle','walk','run','talk'].includes(action),key=free?'free':hit?action+variant:action;
   const fresh=key!==lastKey||!free&&progress<lastProgress-.3;
   // Hand over from the last pose. A blow is free of it well before it lands.
   const renewed=delta&&fresh&&lastKey;
   if(!delta)age=9;else if(renewed){age=0;span=hit?.14:action==='hurt'?.08:action==='roll'||action==='dodge'?.09:action==='parry'?.1:lastKey==='roll'?.16:.24}
   const fade=age<span?1-ramp(0,span,age):0;age+=delta;
   const settle=(i,o)=>{
    if(renewed){drift[i].q.copy(shown[i].q).multiply(turnQ.copy(o.quaternion).invert());drift[i].p.copy(shown[i].p).sub(o.position)}
    if(fade){turnQ.copy(still).slerp(drift[i].q,fade);o.quaternion.premultiply(turnQ);o.position.addScaledVector(drift[i].p,fade)}
    shown[i].q.copy(o.quaternion);shown[i].p.copy(o.position);
   };
   // A forward roll turns the whole tucked figure about its middle.
   let flip=action==='roll'?tau*ramp(.06,.84,clamp(progress)):0;const middle=.52*p.stature;
   walk=mix(walk,wish,follow(wish<walk?10:15));
   const requestedStance=ready&&action!=='victory'?1:0;
   stance=hit||action==='parry'||action==='dodge'?mix(stance,1,follow(26)):mix(stance,requestedStance,follow(9));
   const talking=talk||action==='talk';
   speech=mix(speech,talking?1:0,follow(8));talkAge=talking||speech>.02&&delta?talkAge+delta:0;
   look=mix(look,clamp(turn,-.91,.91),follow(8));
   const t=time+phase,F=clamp(progress);
   const walkMix=ramp(0,.29,walk),run=ramp(.43,.92,walk);
   const step=sin(stride)*walkMix,late=sin(stride-.32)*walkMix;
   const breath=sin(t*2.15)*(1+.8*stance),sway=sin(t*1.163)*.75+.25*sin(t*.47);
   // Walking lifts the body over the standing leg, running throws it between steps.
   const bounce=mix(.014,-.042,run)*cos(2*stride)*walkMix;
   const arc=sin(F*PI);
   const hurtW=action==='hurt'?ramp(0,.16,F)*(1-ramp(.21,1,F)):0;
   const parry=action==='parry'?ramp(0,.28,F)*(1-ramp(.65,1,F)):0;
   const dodge=action==='dodge'?ramp(0,.37,F)*(1-ramp(.59,1,F)):0;
   const knock=action==='down'?ramp(0,.73,F):0;
   const healing=action==='heal'?arc:0;
   const examining=action==='inspect'?(progress?arc:1):0;
   const cheer=action==='victory'?arc:0;
   const side=variant%2===0?-1:1;
   const prep=hit?ramp(0,.35,F):0;
   const snap=hit?ramp(.33,.8,F):0;
   const attackLean=hit?ramp(.23,.575,F)*(1-ramp(.7,1,F)):0;
   const lunge=action==='lunge'?attackLean:0;
   const twist=hit?(-.64*prep+1.47*snap)*(1-ramp(.791,1,F)):0;
   const phaseLean=hit?arc:0;
   // The hips load on the back leg and lead the blow.
   const load=hit?prep*(1-ramp(.36,.52,F)):0,drive=hit?ramp(.3,.52,F)*(1-ramp(.74,1,F)):0;
   const tuck=action==='roll'?ramp(0,.17,F)*(1-ramp(.77,1,F)):0;
   const low=p.id==='barnaby'?.06:0;
   // Blows and shoves run through the body and settle again.
   if(delta&&(fresh&&action==='hurt')){hits++;(springs.jolt??={x:0,v:0}).v+=8.5}
   const jolt=spring('jolt',flinch*.55,150,13,delta),hitSide=hits%2?1:-1;
   const leanZ=spring('leanZ',clamp(way.pushZ*.011,-.15,.17)*(tuck?0:1),70,11,delta),leanX=spring('leanX',clamp(way.pushX*.009-way.turn*way.ahead*.011,-.14,.14)*(tuck?0:1),70,11,delta);

   // Nobody stands like a post: weight goes from leg to leg, eyes wander.
   const calm=(1-walkMix)*(1-speech*.6)*(1-stance)*(examining?0:1),restless=mind.nerves?1.7:1;
   const turnAt=Math.floor(t*restless/5.7),leg=spring('leg',(hash(turnAt+11)>.5?1:-1)*(.6+.4*hash(turnAt+12)),9,5,delta)*calm*(p.lady?.8:1);
   const glanceAt=Math.floor(t*restless/3.9),wander=spring('wander',hash(glanceAt+31)>.5?(hash(glanceAt+32)-.5)*1.25:0,26,9.5,delta)*calm*(1-speech);
   // Now and then the detective lifts the lantern and looks into the dark.
   const seek=p.hero?spring('seek',hash(glanceAt+61)>.72?1:0,16,8,delta)*calm:0;
   // In a fight the knees stay springy.
   const spry=stance*(1-walkMix)*(hit||knock||tuck||hurtW?0:1),pulse=spring('spry',spry,60,14,delta)*sin(t*4.4);

   // What is said: phrases with pauses, a gesture for most of them.
   const verse=talkAge/3.3,line=Math.floor(verse),r=verse-line,busy=line<3?.72:.42;
   const voice=speech*ramp(0,.05,r)*(1-ramp(busy,busy+.07,r))*(talkAge?1:0);
   const syllable=abs(sin(t*8.3+1.3*sin(t*2.7)))**.8*(.6+.4*sin(t*3.9+2));
   const acts=talks[p.id]||talks.anyone,act=talkAge&&line%4!==3?acts[(line+Math.floor(phase))%acts.length]:null;
   const show=act?speech*ramp(.03,.27,r)*(1-ramp(.62,.95,r)):0;
   const stress=voice*sin(t*4.1)*(.6+.4*sin(t*1.7));

   let height=.942+bounce-.034*walkMix-.024*run-.069*stance-.205*dodge-.052*hurtW-.109*examining-.41*knock-.4*tuck-low-.035*load-.03*drive-.03*jolt-.013*pulse-.012*abs(leg);
   const lift=cos(stride)*walkMix;

   // Feet first. Three ways to move them: walking, standing and stepping where
   // needed, or carried by the body in a roll, a leap back or a fall.
   const carried=action==='roll'||action==='dodge'||action==='down'&&F>.12,r0=xform.position,cy=cos(xform.rotation.y),sy=sin(xform.rotation.y);
   const v=way.real?way.v:wish*4.1,braking=way.real&&v<1.9&&way.pushX*way.side+way.pushZ*way.ahead<-5*v;
   const goes=!hit&&!hurtW&&!carried&&action!=='hurt'&&!braking&&v>(walking?.3:.55)&&(v>2.1||abs(way.turn)<5);
   const wide=stance*(1-.75*walkMix),toe=b.sides.map(l=>.102*l.s*(1-.5*walkMix)+.173*l.s*wide+.139*l.s*knock);
   const strideIn=hit?ramp(.24,.5,F)*(1-ramp(.76,.98,F)):0;
   b.sides.forEach((l,i)=>{
    const s=l.s,h=homes[i],x=s*((p.lady?.108:.134)+.07*wide),z=s*.05+wide*(-s*.202)+(s<0?(.09+.06*lunge)*strideIn-.03*load:0);
    h.x=r0.x+x*SX*cy+z*SZ*sy;h.z=r0.z-x*SX*sy+z*SZ*cy;h.yaw=xform.rotation.y+toe[i];
   });
   const hop=action==='dodge'?sin(PI*clamp((F-.2)/.5)):0,sink=height-.3;
   const loosen=mix(loose,carried?1:0,follow(carried?24:16));
   if(!delta||jumped){
    walking=goes?1:0;strode=goes;loose=carried?1:0;b.sides.forEach((l,i)=>footing.place(i,homes[i].x,homes[i].z,homes[i].yaw));
   }else{
    if(goes&&!strode&&way.real){
     // Set off with the foot that is behind, over the one that stands.
     const along=soles.map(q=>q.x*way.side+q.z*way.ahead),right=along[1]<along[0];
     way.phase=right?-PI:0;
    }
    if(!goes&&strode||loose>.5&&loosen<=.5)b.sides.forEach((l,i)=>{const q=soles[i];footing.place(i,r0.x+q.x*SX*cy+q.z*SZ*sy,r0.z-q.x*SX*sy+q.z*SZ*cy,xform.rotation.y+q.yaw,q.lift);walking=0});
    strode=goes;loose=loosen;walking=goes?min(1,walking+delta/.2):0;
    if(hit&&F>=.2&&lastProgress<.2){const rate=(F-lastProgress)/delta;footing.step(0,clamp(.3/max(rate,.2),.12,.34))}
    footing.update(delta,homes,way.side*cy+way.ahead*sy,-way.side*sy+way.ahead*cy);
   }
   const pull=ramp(0,1,walking),beatNow=Math.floor((way.phase+PI*way.share*way.sign)/PI);
   if(delta&&beatNow!==lastFall&&walking)way.falls++;lastFall=beatNow;
   let midX=0,midZ=0,reachable=9;
   b.sides.forEach((l,i)=>{
    const s=l.s,q=soles[i],e=footing.feet[i],ex=e.x-r0.x,ez=e.z-r0.z;gait(stride+(s>0?0:PI),run);
    const go=foot.z*walkMix,w=foot.pitch*walkMix;
    let x=(ex*cy-ez*sy)/SX,z=(ex*sy+ez*cy)/SZ,yaw=Math.atan2(sin(e.yaw-xform.rotation.y),cos(e.yaw-xform.rotation.y)),lift=e.lift,pitch=e.pitch+clamp((-z-.3)*1.7,0,.6)*(e.t>=1?1:0);
    midX+=(x-s*((p.lady?.108:.134)+.07*wide))*.5*(1-pull);midZ+=(z-s*.05+wide*s*.202)*.5*(1-pull);
    if(pull){
     x=mix(x,s*((p.lady?.108:.134)+.085*abs(way.dirX)*walkMix-.05*walkMix*(1-stance*.5)+.07*wide)+go*way.dirX,pull);
     z=mix(z,s*.05*(1-walkMix)+go*way.dirZ+wide*(-s*.202),pull);
     yaw=mix(yaw,toe[i]+.4*way.dirX*walkMix*max(0,way.dirZ),pull);lift=mix(lift,foot.lift*walkMix,pull);pitch=mix(pitch,w*way.dirZ,pull);
    }
    if(loose>.002){
     const kick=hop*(s*side>0?1:.7);
     x=mix(x,mix(s*(.134+.07*stance+.049*knock),s*.13,tuck),loose);yaw=mix(yaw,toe[i],loose);
     z=mix(z,mix(-s*.152+s*.05+knock*(.57+.041*s)-way.ahead*.035*hop,.26,tuck),loose);
     lift=mix(lift,.13*kick,loose);pitch=mix(pitch,.35*kick-.62*knock,loose);
    }
    q.x=x;q.z=z;q.yaw=yaw;q.lift=lift;q.pitch=pitch;
    q.y=mix(.104+.115*sin(max(0,pitch))+.06*sin(max(0,-pitch))+lift,sink,tuck*loose);
    if(!tuck)reachable=min(reachable,q.y+3*lift+sqrt(max(.1,.822**2-(x-s*.096)**2-z*z))+.019);
   });
   midX=clamp(midX*.55,-.1,.1);midZ=clamp(midZ*.55,-.14,.14);
   if(!knock&&!tuck)height=min(height,reachable);
   b.waist.position.set((p.armed?.007:.019)*sway*(1-walkMix)+.017*lift*(1-.5*run)+.117*dodge*side+.018*load+.03*leg+midX,height+.05*hop,.011+.022*walkMix+.014*pulse+midZ+.09*lunge-.222*knock-.05*load+.07*drive-.045*jolt);
   b.waist.rotation.set(.008+.07*run-.15*hurtW-.165*knock+.45*leanZ-.05*jolt,.113*step+.19*stance+.33*twist+.16*drive-.1*load,.035*lift*(1-.4*run)-.45*leanX+.068*side*dodge+(p.armed?0:.012*sway*(1-walkMix))-.055*leg,'YXZ');
   settle(0,b.waist);wq.copy(b.waist.quaternion);
   b.chest.rotation.set(.013+.012*breath+.121*run+.21*examining+.19*attackLean-.08*load+.33*dodge-.272*hurtW-.219*knock+1.02*tuck+low*1.6+.035*stress+.75*leanZ-.26*jolt+.035*(mind.stoop||0),
     -.235*late+.021*sway+.17*look+.2*wander-.386*stance+.87*twist+.34*parry-.37*dodge*side+.141*knock+.3*jolt*hitSide+.05*show*(act?.s||1),
     -.013*sway-.045*lift-.32*dodge*side+.091*hurtW+.044*attackLean+.02*speech*sin(t*1.3)-.75*leanX+.1*jolt*hitSide+.05*leg,'YXZ');
   settle(1,b.chest);cq.copy(wq).multiply(b.chest.quaternion);
   // The head stays level and arrives a little after the shoulders.
   const nod=voice*(.045*sin(t*5.1)+.03*sin(t*2.3))+speech*(1-voice)*.05*max(0,sin(t*1.9))**6;
   const whip=spring('whip',jolt,95,9,delta),turnHead=spring('head',clamp(way.turn*.09,-.35,.35)*(1-stance*.6),60,12,delta);
   b.head.rotation.set(.018*cos(t*2.152)+nod-.15*run+.19*examining-.146*hurtW-.126*dodge+.42*knock+.62*tuck+.052*stance+.032*(p.warden?1:0)-.55*leanZ+.2*jolt-.42*whip-bounce*.9-.1*attackLean,
     look*.798+wander*.75+.122*late-.65*twist+.127*stance+.05*sin(t*.718)*(1-.6*speech)+.05*speech*sin(t*1.45)*sin(t*.61)+turnHead-.3*whip*hitSide,.018*sway-.02*lift+.187*dodge*side+.045*speech*sin(1.31*t+line)+.5*leanX+(act?.tilt||0)*show,'YXZ');

   // Faces: brows, eyes and the corners of the mouth.
   const bother=mind.nerves||0,think=sin(t*.83)*sin(t*.37+1);
   const pain=clamp(hurtW+jolt*1.2),effort=max(drive,load*.6,parry);
   const up=spring('up',(mind.up||0)+.35*think+.9*max(0,stress)+(act?.up||0)*show-.7*effort+.3*pain,80,15,delta);
   const slant=spring('slant',(mind.slant||0)-1.1*effort+.9*pain-.35*stance+(act?.slant||0)*show,70,14,delta);
   b.brows.forEach((o,i)=>{const s=i?1:-1;o.position.y=browY+.0026*up+(i?.0009:-.0009)*think;o.rotation.z=-s*(.13*slant)});
   const smile=spring('smile',(mind.smile||0)*(1-.5*stance)+(act?.smile||0)*show-.9*pain-.4*effort,60,14,delta);
   b.smile.position.y=smileY+.0024*smile;b.smile.scale.x=1+.05*smile+voice*(.09*sin(t*6.7)-.05);
   b.jaw.rotation.x=(.014+.118*syllable)*voice+.13*hurtW+.1*clamp(jolt)+.055*phaseLean*(action==='heavy'||action==='lunge'?1.6:1)+.02*run*(1+breath);
   // Blinks come irregularly, sometimes twice, and often with a turn of the head.
   const rhythm=mind.nerves?1.9:3.3,beat=Math.floor(t/rhythm),since=t-(beat+.15+.7*hash(beat))*rhythm,double=hash(beat+50)>.74?1-ramp(0,.075,abs(since-.24)):0;
   const blink=max(1-ramp(.015,.085,abs(since)),double);
   b.eyes.scale.y=max(.034,(1-.17*effort-.3*pain+.05*up-.05*smile)*(1-blink)-.932*knock);
   const glance=Math.floor(t*(.55+bother*.7)),dart=(hash(glance+7)-.5)*(speech?1.1+bother*1.6:1.5)*(hash(glance+90)>(speech?.62-bother*.35:.4)?1:.12);
   b.gaze.position.x=spring('gaze',.0021*clamp(dart+turnHead*2.5,-1,1),420,34,delta);b.gaze.position.y=.0006*sin(glance*2.3)-.0008*examining;
   b.pack.rotation.set(.043+spring('packX',.05*abs(step)+.033*sway+.15*run*(1+.5*cos(2*stride))+way.pushZ*.02,85,7,delta),.022*step,spring('packZ',.06*step-way.turn*.05+way.pushX*.012,85,7,delta));

   for(let j=0;j<6;j++)values[j]=mix(rest[j],guard[j],stance);
   if(hit){
     // The swing itself keeps its timing: chamber, blow at 58%, back to guard.
     const gesture=attacks[action==='heavy'?2:action==='lunge'?3:abs(variant)%2];
     sample(values,gesture[0],prep);
     sample(values,gesture[1],ramp(.342,.58,F));
     sample(values,gesture[2],ramp(.58,.8,F));
     sample(values,guard,ramp(.79,1,F));
   }
   if(examining)sample(values,inspect,examining);
   if(parry)sample(values,block,parry);
   if(knock)sample(values,fallen,knock);
   if(hurtW)sample(values,hurt,hurtW);
   if(healing)sample(values,heal,healing);
   if(dodge)sample(values,[-.43,1.06,.47,-.909,.21,.328],dodge);
   if(!hit){values[1]-=.05*jolt;values[2]-=.07*jolt}
   for(const l of b.sides){
     const s=l.s,footPhase=-s*step;
     const sole=soles[s<0?0:1];gait(stride+(s>0?0:PI),run);
     o.copy(l.thigh.position).applyQuaternion(wq).add(b.waist.position);
     dest.set(sole.x,sole.y,sole.z);spin(rq,sole.pitch,sole.yaw,0);
     limbs(wq,l.thigh,l.knee,l.foot,dest,f.set(.23*s*(1-.5*walkMix)+sin(sole.yaw)*.4,0,1),rq);
     const n=s<0?0:1,tail=b.tails[n];
     if(p.lady)tail.rotation.set(.01*sin(t*1.7)+.3*leanZ,.018*sin(t*1.9)+spring('gown',-way.turn*.06,30,6,delta)*.5,.006*sin(t*1.42)+.3*leanX);
     else tail.rotation.set(
       spring('tx'+n,.033+.075*walkMix+.17*run+.09*max(0,foot.z*2)*walkMix+.02*sin(t*2.7+.61*s)+.107*phaseLean+.18*dodge+.19*knock+clamp(way.pushZ*.016,-.12,.3)+.12*jolt,75,8.5,delta),
       spring('ty'+n,.045*s+.089*step+.079*twist-way.turn*.05,60,7,delta),
       spring('tz'+n,.031*s+.049*s*abs(footPhase)+.072*dodge*side+.104*s*phaseLean+way.pushX*.01+.02*s*abs(way.turn),60,7,delta));
     o.copy(b.chest.position).applyQuaternion(wq).add(b.waist.position);
     o.add(g.copy(l.arm.position).applyQuaternion(cq));
     const armPhase=s*late;
     const reach=walkMix*(.157+.143*run);
     const armIdle=.027*sin(1.7*t+s)+.015*breath;
     const activeHand=p.armed&&s<0;
     if(activeHand){
       dest.set(values[0]+s*.017*sway-.016*walkMix,values[1]+bounce+.043*walkMix+.077*run+.009*breath,values[2]+armPhase*reach+.013*sway+.08*leanZ);
       if(tuck){dest.x=mix(dest.x,-.27,tuck);dest.y=mix(dest.y,.47,tuck);dest.z=mix(dest.z,.36,tuck)}
       q.set(values[3]-.087*walkMix,values[4]+.026*armPhase,values[5]+.41*armPhase+.26*run).normalize();
       armQ.setFromUnitVectors(down,q);
       // Slight angle toward the thumb.
       armQ.multiply(spin(rq,0,.07,0));
     }else{
       const carrying=p.hero&&s>0;
       const forward=carrying?.236:.071;
       const spread=carrying?.396:.307;
       const holdingBoth=!p.hero&&(p.id==='greta'||p.id==='pimm'||p.id==='marlowe');
       let X=s*spread+.014*sway;
       let Y=(carrying?1.089:.87)+.026*walkMix+.093*run+bounce;
       let Z=forward+armPhase*reach+armIdle;
       const book=p.id==='marlowe'||p.id==='pimm';
       const flowers=p.id==='greta';
       const news=p.id==='pip'&&s>0;
       if((holdingBoth||news)&&!vMove){
         X*=flowers?.246:book?(s<0?.21:.366):.65;
         Y+=(s<0?.119:.143)+(news?.126:0)+(holdingBoth?.035:0);
         Z+=s>0?.236:.189;
       }
       if(!carrying){
         Y+=.011*breath;
         if(s<0&&holdingBoth){Y-=.047;Z-=.021}
         if(p.id==='barnaby'){Z+=.094;Y-=.056}
       }else{
         Y+=.012*breath+.116*examining+.17*cheer+.2*seek;X+=.05*seek;
         Z+=.174*examining+.12*seek;
       }
       X+=s*.054*run;
       if(stance){
         X=mix(X,carrying?.465+.069*dodge:.152,stance)+.064*phaseLean;
         Y=mix(Y,carrying?1.215:1.291,stance)-.18*dodge-.111*phaseLean+.051*parry-.068*hurtW-.777*knock+.06*jolt;
         Z=mix(Z,carrying?.213:.402,stance)-.272*phaseLean-.056*parry-.156*knock-.05*jolt;
       }
       if(tuck){X=mix(X,.27,tuck);Y=mix(Y,.5,tuck);Z=mix(Z,.35,tuck)}
       dest.set(X,Y,Z);
       if(book&&s>0)spin(armQ,-.19+.037*speech, -.173,.132+.02*sin(t*2.7));
       else if(flowers&&s>0)spin(armQ,.174+.083*sin(t*2.18),.314,-.189);
       else if(news)spin(armQ,-.26,.19,.54);
       else spin(armQ,carrying?.043:-(holdingBoth?.43:0)-.588*stance,carrying?.171:-s*.218,-s*.104+.039*armPhase);
     }
     // Holt keeps his free hand up as a guard, palm to the opponent.
     if(!activeHand&&!p.hero&&p.armed&&stance){
       dest.x+=.07*stance;dest.z+=.05*stance;
       aq.setFromUnitVectors(down,f.set(-s*.3,.8,.5).normalize());armQ.slerp(aq,stance*(1-knock));
     }
     // Everyone rests in their own way: Price with his thumbs in the belt,
     // Halloway wringing his hands, Kit with one fist in the coat.
     const own=!vMove&&!p.armed;
     if(own){
       const rub=.012*sin(t*2.6+s)*(1+.5*sin(t*.9));
       if(p.id==='price'){dest.set(s*.212,1.0,.158);spin(armQ,-1.0,-s*.95,s*.35)}
       else if(p.id==='halloway'){dest.set(s*.036,1.075+.05*(s<0?1:0)+rub,.262+.5*rub+(s<0?.02:0));spin(armQ,-1.25,-s*.75,-s*.35)}
       else if(p.id==='kit'&&s<0){dest.set(-.19,.93,.09);spin(armQ,-.45,.5,.1)}
     }
     // Hands follow the words, then return to where they rest.
     const mine=!act||activeHand||vMove||stance>.3?null:act.hands.find(h=>!h[0]||h[0]===s);
     if(mine&&show){
       const [,to,fingers,roll=0]=mine,small=.018*voice,k=show;
       f.set(s*to[0]+s*small*sin(t*4.3),to[1]+small*1.3*cos(t*5.2),to[2]+small*sin(t*3.7));
       dest.lerp(f,k);dest.z+=.07*sin(k*PI);dest.x+=s*.05*sin(k*PI);
       aq.setFromUnitVectors(down,f.set(s*fingers[0],fingers[1],fingers[2]).normalize());
       bq.setFromAxisAngle(down,s*(roll+.12*small*sin(t*4)));aq.multiply(bq);armQ.slerp(aq,k);
     }
     const bent=p.id==='price'&&own?1-.75*(mine?show:0):0;
     // Overhead the elbow points outward, so the arm never snaps over.
     const over=ramp(1.4,1.72,dest.y);
     limbs(cq,l.arm,l.elbow,l.hand,dest,f.set(s*mix(mix(.289,.95,bent),1.25,over),mix(-.73,-.3,over),mix(mix(-1,-.45,bent),.15,over)),armQ);
     if(activeHand){
        b.cane.rotation.set(0,0,0);
     }else if(p.hero){
        // The lantern is a pendulum: it hangs back, overtakes and settles.
        const swingX=spring('lampX',-.3*armPhase+.22*run*cos(stride)-.29*phaseLean-.156*dodge+clamp(way.pushZ*.05,-.5,.6)+.5*jolt,42,3.6,delta);
        const swingZ=spring('lampZ',.12*step-.249*dodge*side-clamp(way.pushX*.045,-.45,.45)+way.turn*.05,42,3.6,delta);
        spin(rq,clamp(swingX,-.95,.95)+.03*cos(t*1.97),.223*sway+.331*phaseLean,clamp(swingZ,-.8,.8)+.04*cos(t*1.32));
        rel(b.lamp,armQ,rq);
     }
   }
   joints.forEach((o,i)=>{if(i>1&&!legs.has(o))settle(i,o)});
   if(renewed)flipDrift=Math.atan2(sin(flipShown-flip),cos(flipShown-flip));
   flip+=flipDrift*fade;
   flipShown=flip;lastKey=key;lastProgress=progress;
   mesh.rotation.x=flip;mesh.position.set(0,middle*(1-cos(flip)),-middle*sin(flip));
 }
 const browY=b.brows[0].position.y,smileY=b.smile.position.y;
 update(0);
 return {root:xform,update,get step(){return (way.falls+footing.landed+.5)*PI},lantern,weapon,weaponTip,dispose(){mesh.skeleton.dispose();mesh.geometry.dispose()}};
}
export function createActor(id='player',whole=false){
 if(!Object.hasOwn(sets,id))throw new Error('Unsupported actor: '+id);
 const p={...sets[id],id,hero:id==='player'};
 const c=new Cutter(),b=makeBones(c,p);
 outfit(c,p,b);
 visage(c,p,b);
 props(c,p,b);
 const mesh=c.finish();if(!whole)trim(id,mesh.geometry);
 return rig(c,p,b,mesh);
}
