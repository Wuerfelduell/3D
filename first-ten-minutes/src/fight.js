import * as T from 'three';
import {Bout,arenas,foes,swings,clamp,wrap,heading,flat} from './fight-rules.js';
import {rooms4} from './plans4.js';
import {rooms5} from './plans5.js';
import {rooms6} from './plans6.js';
import {rooms7} from './plans7.js';
import {rooms9} from './plans9.js';
import {roomsSide} from './plans-side.js';
import {styles as styles4} from './fight4.js';
import {styles as styles5} from './fight5.js';
import {styles as styles6} from './fight6.js';
import {styles as styles7} from './fight7.js';
import {styles as styles9} from './fight9.js';
import {styles as stylesSide} from './fight-side.js';
import {lights} from './fight-fx.js';
import {createHound,createMist} from './hound.js';
import {bank} from './samples.js';
import * as voices from './voices.js';
import {fightHud} from './fight-hud.js';
import {Walk} from './nav.js';
const mix=(a,b,t)=>a+(b-a)*t,ramp=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
// Where the camera may stand: inside the walls, never behind the barrier.
const room={holt:{x0:-7.35,x1:7.35,z0:-7.6,z1:8.8,posts:[[-3.76,-7.11],[3.76,-7.11],[-8.22,2.48],[8.22,2.48]]},hound:{x0:58.4,x1:84.4,z0:6.6,z1:19},warden:{x0:4.8,x1:21.2,z0:3.6,z1:18.7,posts:[6.2,19.8].flatMap(x=>[6.75,11,15.25].map(z=>[x,z]))},zealots:{x0:4.5,x1:25.5,z0:4,z1:19},rook:{x0:4.5,x1:25.5,z0:4,z1:19},...rooms4,...rooms5,...rooms6,...rooms7,...rooms9,...roomsSide};
// Tall things in the yard that the camera must not look through: the two
// leather bags, the training dummies and the lamp posts.
const props=new Walk([[-8.2,.2,-6.6,1,3.1],[6.35,-2.95,7.95,-2.15,3.1],...[-1,1].flatMap(s=>[[s*5.75-1.65,-6.45,s*5.75+1.65,-5.35,2.3],[s*3.76-.15,-7.3,s*3.76+.15,-6.95,4],[s*8.22-.15,2.3,s*8.22+.15,2.65,4]])],true);
// The blow lands at 58% of the figure's swing. Stretch each half to the rules.
function swingPose([a,z],end,t,from=0){
 return t<a?.52*clamp((t-from)/(a-from),0,1):t<z?.52+.16*(t-a)/(z-a):.68+.32*clamp((t-z)/(end-z),0,1);
}
let shared;
export function createFight({kind,root,view,world,hero,holt,rivals=null,ash=null,around=null,noise,lang,items,lore,audio,pressed,finish,lost}){
 const {scene,camera}=view,set=arenas[kind],shots=room[kind],calm=typeof matchMedia!=='undefined'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 const hound=kind==='hound'?createHound():null,warden=kind==='warden'?rivals[0]:null,choir=kind==='zealots',pair=!!foes[kind].count,rook=kind==='rook',people=pair||rook||!!foes[kind].people,bodies=hound?[hound]:rivals||[holt],foe=bodies[0];
 const kept=[hero.root,holt.root,...(rivals||[]).map(a=>a.root)].map(n=>[n,n.position.clone(),n.rotation.clone()]);
 const bank_=shared??=bank(audio);bank_.warm();
 view.rivals=bodies;
 if(hound){scene.add(hound.root);view.mood(1)}
 const voice=voices.choir(audio),extra=voices.extras(audio),cast=people?voices.foes?.(audio):null,throats=choir?[cast?.zealot('man'),cast?.zealot('woman')]:rook?[cast?.rook()]:[];
 const fx=lights(scene,hero,bodies,foes[kind].trail||(warden?[.16,.62,.55]:pair?[1.1,.74,.34]:undefined),{noise,kind}),mist=hound?createMist(scene,noise):null;
 const bout=new Bout({kind,arena:set.arena,start:set.start,items,lore,event:onEvent});
 const hud=fightHud(root,bout,lang,cmd=>press(cmd));
 const p=bout.p,eye=new T.Vector3(),aim=new T.Vector3(),goal=new T.Vector3(),look=new T.Vector3(),at=new T.Vector3();
 // f is the opponent you face. It changes when there are two.
 let f=bout.f;let yaw=heading(p,f),beside=0,stop=0,shake=0,stride=0,foeStride=0,beat=-1,clock=0,ended=0,done=false,snap=true,near=5,flash=0,swing=0,wide=0,turn=1,lean=1,hid=0,ease=0,bend=0,veer=0,pick=0,think=0;
 const seen={x:f.x,z:f.z};
 const say=(k,extra)=>hud.say(k,extra);
 const on=(m,o)=>m.hits.map(([a])=>a/bout.paceOf(o));
 // Later opponents bring their look and voice along, see fight5.js.
 const style=(styles4[kind]||styles5[kind]||styles6[kind]||styles7[kind]||styles9[kind]||stylesSide[kind])?.({kind,bodies,bout,audio,view,world,voices,bank:bank_,fx,say,lore,throats,burst:n=>{shake=Math.max(shake,n)},halt:n=>{stop=n}});
 function onEvent(id,v,extra_=[bout.f]){
  if(style?.event?.(id,v,extra_))return;
  const s=bank_,who=v?.foe?bodies[v.foe.i]:foe,throat=v?.foe?throats[v.foe.i]:null;
  switch(id){
   case 'swing':s.play(v==='heavy'?'swing_heavy':'swing',Math.max(0,swings[v].hit[0]-.1));break;
   case 'roll':s.play('roll');fx.burst('dodge');break;
   case 'dodged':say('dodge');break;
   case 'tired':s.play('no_stamina');say('tired');break;
   case 'empty':say('empty');break;case 'healthy':say('healthy');break;case 'nerveless':say('nerveless');break;
   case 'heal':audio.play('clue');fx.burst('heal');break;
   case 'bandage':audio.play('paper');break;
   case 'lamp':audio.play('spirit');break;
   case 'glare':flash=.6;fx.burst('flare');break;
   case 'throw':extra.throw();fx.burst('throw');break;
   case 'nosalt':say('nosalt');break;
   case 'spilt':say('spilt');fx.burst('spilt');break;
   case 'salt':say('salt');fx.burst('salt');voice.sing(74,.9,.16,{slide:-9,crowd:4});voice.hiss(1,.2);ash?.burst(at.set(f.x,1.3,f.z),46,1.5);shake=Math.max(shake,.25);break;
   case 'blind':flash=1;fx.burst('flare');say(lore?'blindlore':'blind');s.growl(.7,150,84,.34);mist?.burst(at.set(f.x,.7,f.z),12,1.2);break;
   case 'hit':
    fx.burst('impact',v.heavy?1.6:1,who);throat?.hurt(v.heavy);stop=v.heavy||v.crit?.11:.055;shake=Math.max(shake,v.heavy?.3:.14);
    s.play('hit_flesh');if(v.heavy)s.play('hit_heavy');if(v.crit)s.play('riposte');
    if(hound){mist.burst(at.set(f.x,.9,f.z),v.heavy?9:5,.95);if(Math.random()<.45)s.growl(.32,190,95,.2)}
    if(warden){ash?.burst(at.set(f.x,1.3,f.z),v.heavy?26:15,.95);voice.hiss(.4,.1);if(Math.random()<.4)voice.sing(62,.4,.06,{slide:-4,crowd:2})}
    if(v.crit)say('crit');break;
   case 'wasted':say('wasted');break;
   case 'clang':throat?.clang?throat.clang():s.play('block');fx.burst('parry',.7,who);shake=Math.max(shake,.16);stop=.05;say('clang');break;
   case 'cracked':s.play('guard_break');say('cracked');break;
   case 'open':throat?.pant?.();say(lore?'openlore':'open');break;
   case 'dazzle':flash=1;fx.burst('flare');say('dazzle');break;
   case 'fell':throat?.down();s.play('stagger');say('fell');shake=.4;stop=.14;break;
   case 'turn':ease=1;audio.play('hover');break;
   case 'stagger':throat?.stagger();s.play('stagger');say('stagger');shake=Math.max(shake,.25);break;
   case 'parry':s.play('parry');fx.burst('parry',1.3);stop=.12;shake=.25;say('parry');break;
   case 'block':s.play('block');fx.burst('parry',.45);shake=.18;break;
   case 'broken':s.play('guard_break');fx.burst('hurt');shake=.45;say('broken');break;
   case 'hurt':s.play('hit_flesh');s.play('player_hurt');fx.burst('hurt',1.2);stop=.07;shake=v.heavy?.55:.34;hud.wound();break;
   case 'windup':
    // Each attack has its own sound, so it can be told by ear as well.
    if(people){
     const m=bout.def.moves[v],all=on(m,extra_[0]);
     for(const o of extra_){
      const t=throats[o.i];if(!t){for(const a of all)s.play('swing_heavy',Math.max(0,a-.1));break}
      if(v==='feint')t.feint(.73/bout.paceOf(o),all[0]);else t[v](m.hits.length>1?all:all[0]);
     }
     if(v==='chorus')say('chorus');break;
    }
    if(warden){
     const m=bout.def.moves[v],on=m.hits.map(([a])=>Math.max(0,a/bout.pace-.1));
     if(v==='chorus'){voice.chord([50,57,62,65],on[0]+.1,.11,{rise:.7});for(const [i,a] of on.entries())voice.chord([62,65,69,74].map(n=>n-i),.34,.2,{delay:a,rise:.03})}
     else if(v==='delay'){voice.sing(38,on[0],.17,{mouth:'oo',rise:.9});voice.sing(50,.42,.16,{delay:on[0]-.36,slide:7,rise:.2});voice.thud(.55,on[0]+.09)}
     else if(v==='double'){voice.sing(57,on[0],.12,{slide:3,rise:.4});voice.sing(64,on[1]-on[0],.12,{delay:on[0],slide:-3,rise:.12});for(const a of on)s.play('swing_heavy',a)}
     else{voice.sing(50,on[0],.13,{slide:5,rise:.5});s.play('swing_heavy',on[0])}
     break;
    }
    if(hound)s.growl(v==='lurk'?1.5:.8,v==='pounce'?92:70,v==='pounce'?120:62,.34);else s.play('swing',bout.def.moves[v].hits[0][0]-.12);
    if(hound){const m=bout.def.moves[v];for(const [a] of m.hits)s.growl(.26,170,92,.28,Math.max(0,a/bout.pace-.1))}
    break;
   case 'vanish':mist.burst(at.set(f.x,.6,f.z),26,1.8);say('vanish');break;
   case 'return':mist.burst(at.set(f.x,.6,f.z),14,1.4);s.growl(.95,66,104,.42);break;
   case 'phase':
    s.music(true,kind,true);say(warden?'rage':rook?'rookphase':hound?'phase':kind+'phase');shake=.4;
    if(warden){voice.chord([62,63,69,74],1.7,.24,{rise:.3});ash?.burst(at.set(f.x,1.2,f.z),60,1.8)}else if(rook)throats[0]?.phase();else if(hound){s.howl(.3);mist.burst(at.set(f.x,.7,f.z),30,2)}
    break;
   case 'reform':say('reform');shake=.45;voice.hiss(1.2,.24);voice.chord([50,57,62,69],1.5,.2,{delay:.6,rise:.8});ash?.burst(at.set(f.x,1,f.z),70,1.7);break;
   case 'lesson':audio.play('link');hud.lesson(v);break;
   case 'won':for(const t of throats)(t?.beaten||t?.down)?.();s.music(false);s.play('victory',.5);stop=.16;if(hound){mist.burst(at.set(f.x,.6,f.z),40,2.1);s.growl(1.6,120,38,.35)}if(warden){voice.chord([62,65,69],2.6,.2,{slide:-12,rise:.1});voice.hiss(2.4,.22,.4);ash?.burst(at.set(f.x,1.2,f.z),80,1.9)}break;
   case 'lost':s.music(false);audio.play('bell');break;
  }
 }
 function press(cmd){if(bout.over){if(cmd==='light')ended=Math.max(ended,cmd&&ended>1?9:ended);return}bout.press(cmd)}
 function key(code){
  const cmd={KeyE:'light',Enter:'light',NumpadEnter:'light',KeyR:'heavy',Space:'dodge',KeyI:'heal',KeyQ:'lamp',Tab:pair&&'target'}[code];
  if(cmd)press(cmd);
 }
 function input(){
  const k=c=>pressed.has(c)||hud.held.has(c),fw=+(k('KeyW')||k('ArrowUp'))-+(k('KeyS')||k('ArrowDown')),sd=+(k('KeyD')||k('ArrowRight'))-+(k('KeyA')||k('ArrowLeft'));
  const n=Math.hypot(fw,sd)||1,s=Math.sin(yaw),c=Math.cos(yaw);
  return {x:(fw*s-sd*c)/n,z:(fw*c+sd*s)/n,run:k('ShiftLeft')||k('ShiftRight'),block:k('KeyF')||k('Mouse1')};
 }
 function posePlayer(dt,time){
  const s=swings[p.state],v=p.speed;stride+=v*dt*(v>4?3.84:4.5);
  let action='ready',progress=0,variant=0,speed=clamp(v/4.2,0,1);
  if(s){action=p.state==='heavy'?'heavy':'attack';variant=p.state==='light2'?1:0;progress=swingPose(s.hit,s.end,p.t);speed*=.4}
  else if(p.state==='roll'){action='roll';progress=p.t/.7;speed=0}
  else if(p.state==='step'){action='dodge';progress=.2+.6*p.t/.46;speed=.2}
  else if(p.state==='block'){action='parry';progress=.28+.3*clamp(p.t/.12,0,1)}
  else if(p.state==='heal'){action='heal';progress=clamp(p.t/1.25,0,1)}
  else if(p.state==='lamp'){action='inspect';progress=clamp(p.t/.72,.02,.98)}
  else if(p.state==='hurt'){action='hurt';progress=clamp(p.t/p.lock,0,1)}
  else if(p.state==='dead'){action='down';progress=clamp(p.t/1.75,0,1)}
  else if(bout.over==='won'){action='victory';progress=clamp((ended-.6)/2.6,0,1)}
  else if(p.run&&v>3.8)action='run';
  // Backing away and side steps must not moonwalk: the legs follow the motion.
  const along=(p.vx*Math.sin(p.yaw)+p.vz*Math.cos(p.yaw))>=-.2?1:-1;
  hero.root.position.set(p.x,.006,p.z);hero.root.rotation.y=p.yaw;
  hero.update(dt,{time,speed,stride:stride*along,talk:false,look:0,vision:0,action,progress,variant});
 }
 // Holt, the two of the choir and Rook all move like people.
 function posePerson(dt,time,f,actor){
  const v=f.speed,m=bout.moveOf(f);f.stride=(f.stride||0)+v*dt*4.4;
  actor.root.position.set(f.x,.006,f.z);actor.root.rotation.y=f.yaw;
  let action='ready',progress=0,variant=0,pose,talk=false;
  if(style?.pose?.(dt,time,f,actor,m))return;
  // Who throws or whistles is done long before it lands: 'act' is when the arm does its work.
  if(m?.act){action=m.pose;progress=swingPose(m.act,m.end,f.t)}
  else if(m){const i=Math.min(f.hit,m.hits.length-1);action=m.pose;variant=i;progress=swingPose(m.hits[i],m.hits[i+1]?.[0]??m.end+(pair&&lore?.35:0),f.t,i?m.hits[i-1][1]:0);talk=m.pose==='chorus'||!!m.sung||!!m.song}
  else if(f.state==='open'){action='open';progress=clamp(f.t/bout.jam,0,1)}
  else if(f.state==='blind'){action='blind';progress=clamp(f.t/(f.blind||1),0,1)}
  else if(f.state==='howl'){talk=true;if(f.intro&&choir&&f.t<1.2){action='idle';pose='sing'}else if(pair){action='hurt';progress=.35+.5*ramp(.4,1.4,f.t)}}
  else if(f.state==='stagger'){action='reel';progress=clamp(f.t/2.2,0,1)}
  else if(f.state==='down'){action='down';progress=clamp(f.t/1,0,1)}
  else if(f.flinch>.05&&!(f.guard>.5)){action='hurt';progress=1-f.flinch}
  else if(f.guard>.04){action='guard';progress=f.guard}
  const along=(f.vx*Math.sin(f.yaw)+f.vz*Math.cos(f.yaw))>=-.2?1:-1;
  // Rook puts his cap on for this, as if he were on duty.
  if(rook)actor.cap?.(ramp(.25,.95,clock));
  actor.update(dt,{time:time+f.i*1.3,speed:clamp(v/4.2,0,1),stride:f.stride*along,talk,look:0,vision:0,action,progress,variant,pose,flash:f.flinch,flinch:m?f.flinch*.4:0});
 }
 function poseFoe(dt,time){
  if(!hound&&!warden){bout.foes.forEach((o,i)=>posePerson(dt,time,o,bodies[i]));return}
  const v=f.speed;foeStride+=v*dt*(hound?(v>4?2.5:3.6):4.4);
  foe.root.position.set(f.x,.006+(hound?f.air:0),f.z);foe.root.rotation.y=f.yaw;
  const m=bout.move;
  if(warden){poseWarden(dt,time,m);return}
  if(hound){
   let kindOf='',wind=0,strike=0;
   if(m){
    kindOf=f.state;const i=Math.min(f.hit,m.hits.length-1),[a,z]=m.hits[i],from=i?m.hits[i-1][1]:0,lead=m.lead||.09;
    wind=f.hit>=m.hits.length?1-ramp(m.hits.at(-1)[1],m.end-.15,f.t):ramp(from,Math.max(from+.12,a-lead-.1),f.t);
    strike=ramp(a-lead,a-lead+.12,f.t)*(1-ramp(z,z+.2,f.t));if(i&&f.t<from+.18)strike=Math.max(strike,1-ramp(from,from+.18,f.t));
   }else if(f.state==='howl'){kindOf='howl';wind=ramp(0,.4,f.t)*(1-ramp(1.6,1.95,f.t));strike=wind*(.5+.5*Math.sin(f.t*21))}
   else if(f.state==='blind'){kindOf='blind';wind=1;strike=.5+.5*Math.sin(f.t*13)}
   else if(f.state==='stagger'){kindOf='stagger';wind=ramp(0,.2,f.t)*(1-ramp(1.7,2.15,f.t))}
   else if(f.state==='down'){kindOf='down';wind=ramp(0,.7,f.t)}
   hound.update(dt,{kind:kindOf,wind,strike,speed:v,stride:foeStride,time,look:clamp(wrap(heading(f,p)-f.yaw),-.7,.7),hidden:f.state==='down'?ramp(.8,2.3,f.t)*1.25:f.hidden?1.25:f.phase===2?.1:0,rage:f.phase===2?1:0,hurt:f.flinch*(m?.25:.8)});
  }
 }
 // He gathers the whole announcement, then strikes in 0.12 s, exactly at the blow.
 function poseWarden(dt,time,m){
  let o={},rate=f.phase===2?16:8;
  if(m){
   const i=Math.min(f.hit,m.hits.length-1),[a,z]=m.hits[i],from=i?m.hits[i-1][1]:0,lead=.09;
   const wind=f.hit>=m.hits.length?1-ramp(m.hits.at(-1)[1],m.end-.15,f.t):i?ramp(from,Math.max(from+.12,a-lead-.05),f.t):Math.min(1,f.t/(a-lead));
   let strike=ramp(a-lead,a-lead+.12,f.t)*(1-ramp(z,z+.2,f.t));if(i&&f.t<from+.18)strike=Math.max(strike,1-ramp(from,from+.18,f.t));
   o={kind:f.state,wind,strike,beat:i};
   if(f.state==='chorus'&&f.t>a-lead&&f.t<z&&beat!==i){beat=i;ash?.wave(at.set(f.x,0,f.z),m.reach);shake=Math.max(shake,.1)}
   if(f.state==='delay'&&strike>.9&&beat!==9){beat=9;ash?.burst(at.set(f.x+Math.sin(f.yaw)*1.7,.2,f.z+Math.cos(f.yaw)*1.7),20,1.1);shake=Math.max(shake,.22)}
  }else beat=-1;
  if(f.state==='howl'){
   rate=24;
   if(f.intro)o={kind:'rise',wind:.8+.2*ramp(.1,1.6,f.t)};
   else if(lore)o={kind:'chorus',wind:ramp(0,.5,f.t)*(1-ramp(1.5,1.9,f.t))};
   else o=f.t<.7?{kind:'down',wind:ramp(0,.6,f.t),ash:.85*ramp(.05,.7,f.t)}:{kind:'rise',wind:ramp(.7,1.85,f.t)};
  }else if(f.state==='stagger')o={kind:'stagger',wind:ramp(0,.2,f.t)*(1-ramp(1.7,2.15,f.t))};
  else if(f.state==='blind')o={kind:'blind',wind:ramp(0,.15,f.t)*(1-ramp(f.blind-.4,f.blind,f.t))};
  else if(f.state==='down'){o={kind:'down',wind:ramp(0,1,f.t),ash:ramp(.8,3,f.t)};rate=f.t<3?22:0}
  warden.root.rotation.y=f.yaw;
  warden.update(dt,{hurt:f.flinch*(m?.3:.85),...o,speed:f.speed,stride:foeStride,time,look:clamp(wrap(heading(f,p)-f.yaw),-.8,.8),rage:f.phase===2?1:0});
  ash?.update(dt,at.set(f.x,0,f.z),rate);
 }
 function film(dt){
  // With two of them you look over the shoulder that leaves both in sight: the one
  // you face is never behind your own back, the other one further out on the same side.
  const mate=pair&&bout.foes.find(o=>o!==f&&o.state!=='down');beside=mix(beside,mate?1:0,snap?1:1-Math.exp(-dt*3));
  const facing=heading(p,f);
  if(mate){
   const h=facing,r=(mate.z-p.z)*Math.sin(h)-(mate.x-p.x)*Math.cos(h);
   seen.x=mate.x;seen.z=mate.z;
   // Only change shoulders when the other one is hidden by the hero or about to leave the picture.
   const m=r*turn,ahead=(mate.x-p.x)*Math.sin(h)+(mate.z-p.z)*Math.cos(h);
   hid=m<-.2&&(m>-1.75||1.9-m>.68*(4.6+ahead))?hid+dt:0;
   if(snap){if(r)turn=Math.sign(r)}else if(hid>.15){turn=-turn;hid=0}
  }else turn=1;
  lean=mix(lean,turn,snap?1:1-Math.exp(-dt*2.2));ease=mix(ease,0,1-Math.exp(-dt*1.6));
  const g=beside>.01?{x:mix(f.x,seen.x,.32*beside),z:mix(f.z,seen.z,.32*beside)}:f;
  const d=flat(p,f),over=bout.over,rate=(f.state==='lurk'?6.5:mix(2.6,5,clamp((d-1.4)/1.2,0,1)))*(1-.55*ease);
  // The view gathers speed and slows down again, so quick side steps never jerk it.
  if(snap){yaw=facing;swing=0}else{swing=mix(swing,wrap(facing-yaw)*rate,1-Math.exp(-dt*16));yaw+=swing*dt}
  wide=mix(wide,!calm&&p.run?1.6:0,snap?1:1-Math.exp(-dt*6));
  near=mix(near,over==='won'?3.4:clamp(3.35+d*.13,3.55,4.6)+.7*beside,snap?1:1-Math.exp(-dt*3));
  const side=lean*mix(warden?2.35:2+.6*beside,warden?1.7:1.2+.35*beside,clamp((d-2)/6,0,1)),high=foes[kind].high||(hound?2.42:warden?2.55:2.34);
  at.set(p.x,1.5,p.z);
  // Round the lamp posts and the heads of the pillars, which stand out as high as the camera flies.
  const around=v=>{for(const [x,z] of shots.posts||[]){const u=v.x-x,w=v.z-z,m=Math.hypot(u,w);if(m<.9&&m>.01){v.x=x+u/m*.9;v.z=z+w/m*.9}}};
  let s,c,free;
  const place=b=>{
   s=Math.sin(yaw+b);c=Math.cos(yaw+b);goal.set(p.x-s*near-c*side,high,p.z-c*near+s*side);
   goal.x=clamp(goal.x,shots.x0,shots.x1);goal.z=clamp(goal.z,shots.z0,shots.z1);
   around(goal);
   // The limits of each fight keep the camera out of walls and beams, so lens.js is not asked here.
   const q=look.copy(goal).sub(at);free=(kind!=='holt'?world.walk:props).ray(at.x,at.y,at.z,q.x,q.y,q.z,null,.2,[]);
   goal.copy(at).addScaledVector(q,Math.max(.22,free));return Math.hypot(goal.x-p.x,goal.z-p.z);
  };
  // With a wall at the hero's back the camera walks along it instead of into his coat.
  think-=dt;if(snap||think<0){
   think=.12;const enough=Math.min(near,2.7);
   if(mate||over)pick=0;else if(pick||place(0)<enough-.35){let best=9;for(const b of [0,.35,-.35,.7,-.7,1.05,-1.05,1.35,-1.35]){const cost=Math.max(0,enough-place(b))*1.5+Math.abs(b)*.5+Math.abs(b-pick)*.3;if(cost<best){best=cost;pick=b}}}
  }
  if(snap){bend=pick;veer=0}else{veer=mix(veer,(pick-bend)*2.8,1-Math.exp(-dt*9));bend+=veer*dt}
  const gap=place(bend);if(!hound)goal.y+=(1-free)*(warden?.35:.9);goal.y+=clamp((1.7-gap)*.55,0,.75);
  // The closer the camera has to stand, the more it looks at the hero, so he never drops out of the picture.
  const w=clamp(.5-d*.012,.34,.5)*clamp((gap-.2)/2.7,.3,1);
  look.set(mix(p.x,g.x,w)-c*.3*lean,(hound?.92:warden?1.12:1.06)+f.air*.25,mix(p.z,g.z,w)+s*.3*lean);
  const back=clamp((near-Math.hypot(eye.x-p.x,eye.z-p.z))*1.5,0,1),k=snap?1:1-Math.exp(-dt*(10+9*back));eye.lerp(goal,k);around(eye);aim.lerp(look,snap?1:1-Math.exp(-dt*(9+7*back)));
  shake*=Math.exp(-dt*9);const j=calm?0:shake*.13;
  camera.position.set(eye.x+Math.sin(clock*91)*j,eye.y+Math.cos(clock*77)*j,eye.z+Math.sin(clock*63)*j);
  camera.lookAt(aim);camera.fov=52+wide;camera.updateProjectionMatrix();camera.updateMatrixWorld();snap=false;
 }
 function update(dt,time){
  if(done)return;
  clock+=dt;let step=dt;
  if(stop>0){stop-=dt;step=dt*.06}
  // Small fixed steps keep hit windows the same on slow and fast computers.
  let left=step;while(left>1e-5){const h=Math.min(left,1/90);if(!bout.over||bout.over==='won'&&f.t<4.6||bout.over==='lost')bout.tick(h,bout.over?{x:0,z:0}:input());left-=h}
  f=bout.f;posePlayer(step,time);poseFoe(step,time);around?.(step,time);film(dt);
  flash=Math.max(0,flash-dt*2.2);view.blaze=flash;
  const s=swings[p.state];
  if(rook&&f.state==='stalk'&&!bout.over)throats[0]?.hum(true);
  style?.update?.(step,time);
  fx.update(step,!!s&&p.t>s.hit[0]-.12&&p.t<s.hit[1]+.06,bout.foes.map(o=>{const m=bout.moveOf(o);return !!m&&!o.hidden&&m.hits.some(([a,z])=>o.t>a-.12&&o.t<z+.06)}),dt);
  mist?.update(step,at.set(f.x,0,f.z),f.state==='down'?(f.t<2.4?26:0):f.hidden?20:f.phase===2?17:8);
  hud.frame(dt,yaw);
  if(kind!=='holt'&&!bank_.on&&!bout.over&&bout.time>1.9&&!f.intro){bank_.on=true;bank_.music(true,kind)}
  if(hound&&f.intro&&!bank_.cry){bank_.cry=true;bank_.play('hound_far');bank_.howl(.24)}
  if(warden&&f.intro&&!bank_.cry){bank_.cry=true;voice.chord([50,57,62],2.1,.2,{rise:1.2});voice.hiss(1.8,.2);ash?.burst(at.set(f.x,.4,f.z),40,1.4)}
  if(bout.over){
   ended+=dt;
   if(bout.over==='won'&&ended>(foes[kind].fall||(warden?4.6:hound?4:3))){done=true;finish(bout)}
   if(bout.over==='lost'&&ended>2.3){done=true;lost(bout)}
  }
 }
 function dispose(){
  for(const t of throats)t?.hush?.();style?.dispose?.();bank_.music(false);bank_.on=bank_.cry=false;view.blaze=0;fx.dispose();mist?.dispose();hud.dispose();
  view.rivals=null;
  if(hound){hound.root.removeFromParent();hound.dispose();view.mood(0)}
  for(const [n,a,q] of kept){n.position.copy(a);n.rotation.copy(q)}
 }
 bank_.on=bank_.cry=false;update(0,0);
 return {update,key,press,dispose,bout,focus:()=>at.set(mix(p.x,f.x,.4),0,mix(p.z,f.z,.4))};
}
