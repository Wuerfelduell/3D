import * as T from 'three';
import {Bout,arenas,swings,clamp,wrap,heading,flat} from './fight-rules.js';
import {lights} from './fight-fx.js';
import {createHound,createMist} from './hound.js';
import {bank} from './samples.js';
import {fightHud} from './fight-hud.js';
import {Walk} from './nav.js';
const mix=(a,b,t)=>a+(b-a)*t,ramp=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
// Where the camera may stand: inside the walls, never behind the barrier.
const room={holt:{x0:-8.8,x1:8.8,z0:-7.6,z1:8.8},hound:{x0:58.4,x1:84.4,z0:6.6,z1:19}};
// Tall things in the yard that the camera must not look through: the two
// leather bags, the training dummies and the lamp posts.
const props=new Walk([[-8.2,.2,-6.6,1,3.1],[6.35,-2.95,7.95,-2.15,3.1],...[-1,1].flatMap(s=>[[s*5.75-1.65,-6.45,s*5.75+1.65,-5.35,2.3],[s*3.76-.15,-7.3,s*3.76+.15,-6.95,4],[s*8.22-.15,2.3,s*8.22+.15,2.65,4]])],true);
// The blow lands at 58% of the figure's swing. Stretch each half to the rules.
function swingPose([a,z],end,t,from=0){
 return t<a?.52*clamp((t-from)/(a-from),0,1):t<z?.52+.16*(t-a)/(z-a):.68+.32*clamp((t-z)/(end-z),0,1);
}
let shared;
export function createFight({kind,root,view,world,hero,holt,noise,lang,items,lore,audio,pressed,finish,lost}){
 const {scene,camera}=view,set=arenas[kind],shots=room[kind],calm=typeof matchMedia!=='undefined'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 const hound=kind==='hound'?createHound():null,foe=hound||holt;
 const kept=[hero.root,holt.root].map(n=>[n,n.position.clone(),n.quaternion.clone()]);
 const bank_=shared??=bank(audio);bank_.warm();
 if(hound){scene.add(hound.root);view.mood(1)}
 const fx=lights(scene,hero,foe),mist=hound?createMist(scene,noise):null;
 const bout=new Bout({kind,arena:set.arena,start:set.start,items,lore,event:onEvent});
 const hud=fightHud(root,bout,lang,cmd=>press(cmd));
 const p=bout.p,f=bout.f,eye=new T.Vector3(),aim=new T.Vector3(),goal=new T.Vector3(),look=new T.Vector3(),at=new T.Vector3();
 let yaw=heading(p,f),stop=0,shake=0,stride=0,foeStride=0,clock=0,ended=0,done=false,snap=true,near=5,flash=0,swing=0,wide=0;
 const say=(k,extra)=>hud.say(k,extra);
 function onEvent(id,v){
  const s=bank_;
  switch(id){
   case 'swing':s.play(v==='heavy'?'swing_heavy':'swing',Math.max(0,swings[v].hit[0]-.1));break;
   case 'roll':s.play('roll');fx.burst('dodge');break;
   case 'dodged':say('dodge');break;
   case 'tired':s.play('no_stamina');say('tired');break;
   case 'empty':say('empty');break;case 'healthy':say('healthy');break;case 'nerveless':say('nerveless');break;
   case 'heal':audio.play('clue');fx.burst('heal');break;
   case 'bandage':audio.play('paper');break;
   case 'lamp':audio.play('spirit');break;
   case 'glare':flash=.6;break;
   case 'blind':flash=1;say(lore?'blindlore':'blind');s.growl(.7,150,84,.34);mist?.burst(at.set(f.x,.7,f.z),12,1.2);break;
   case 'hit':
    fx.burst('impact',v.heavy?1.6:1);stop=v.heavy||v.crit?.11:.055;shake=Math.max(shake,v.heavy?.3:.14);
    s.play('hit_flesh');if(v.heavy)s.play('hit_heavy');if(v.crit)s.play('riposte');
    if(hound){mist.burst(at.set(f.x,.9,f.z),v.heavy?9:5,.95);if(Math.random()<.45)s.growl(.32,190,95,.2)}
    if(v.crit)say('crit');break;
   case 'wasted':say('wasted');break;
   case 'stagger':s.play('stagger');say('stagger');shake=Math.max(shake,.25);break;
   case 'parry':s.play('parry');fx.burst('parry',1.3);stop=.12;shake=.25;say('parry');break;
   case 'block':s.play('block');fx.burst('parry',.45);shake=.18;break;
   case 'broken':s.play('guard_break');fx.burst('hurt');shake=.45;say('broken');break;
   case 'hurt':s.play('hit_flesh');s.play('player_hurt');fx.burst('hurt',1.2);stop=.07;shake=v.heavy?.55:.34;hud.wound();break;
   case 'windup':
    if(hound)s.growl(v==='lurk'?1.5:.8,v==='pounce'?92:70,v==='pounce'?120:62,.34);else s.play('swing',bout.def.moves[v].hits[0][0]-.12);
    if(hound){const m=bout.def.moves[v];for(const [a] of m.hits)s.growl(.26,170,92,.28,Math.max(0,a/bout.pace-.1))}
    break;
   case 'vanish':mist.burst(at.set(f.x,.6,f.z),26,1.8);say('vanish');break;
   case 'return':mist.burst(at.set(f.x,.6,f.z),14,1.4);s.growl(.95,66,104,.42);break;
   case 'phase':s.howl(.3);s.music(true);say('phase');shake=.4;mist.burst(at.set(f.x,.7,f.z),30,2);break;
   case 'lesson':audio.play('link');hud.lesson(v);break;
   case 'won':s.music(false);s.play('victory',.5);stop=.16;if(hound){mist.burst(at.set(f.x,.6,f.z),40,2.1);s.growl(1.6,120,38,.35)}break;
   case 'lost':s.music(false);audio.play('bell');break;
  }
 }
 function press(cmd){if(bout.over){if(cmd==='light')ended=Math.max(ended,cmd&&ended>1?9:ended);return}bout.press(cmd)}
 function key(code){
  const cmd={KeyE:'light',Enter:'light',NumpadEnter:'light',KeyR:'heavy',Space:'dodge',KeyI:'heal',KeyQ:'lamp'}[code];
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
  else if(p.state==='dead'){action='down';progress=clamp(p.t/.9,0,1)}
  else if(bout.over==='won'){action='victory';progress=clamp((ended-.6)/2.6,0,1)}
  else if(p.run&&v>3.8)action='run';
  // Backing away and side steps must not moonwalk: the legs follow the motion.
  const along=(p.vx*Math.sin(p.yaw)+p.vz*Math.cos(p.yaw))>=-.2?1:-1;
  hero.root.position.set(p.x,.006,p.z);hero.root.rotation.y=p.yaw;
  hero.update(dt,{time,speed,stride:stride*along,talk:false,look:0,vision:0,action,progress,variant});
 }
 function poseFoe(dt,time){
  const v=f.speed;foeStride+=v*dt*(hound?(v>4?2.5:3.6):4.4);
  foe.root.position.set(f.x,.006+(hound?f.air:0),f.z);foe.root.rotation.y=f.yaw;
  const m=bout.move;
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
   return;
  }
  let action='ready',progress=0,variant=0;
  if(m){const i=Math.min(f.hit,m.hits.length-1);action=m.pose;variant=i;progress=swingPose(m.hits[i],m.hits[i+1]?.[0]??m.end,f.t,i?m.hits[i-1][1]:0)}
  else if(f.state==='stagger'){action='hurt';progress=.2+.1*Math.sin(f.t*9)*(1-f.t/2.2)+.75*ramp(1.6,2.2,f.t)}
  else if(f.state==='down'){action='down';progress=clamp(f.t/1,0,1)}
  else if(f.flinch>.05){action='hurt';progress=1-f.flinch}
  const along=(f.vx*Math.sin(f.yaw)+f.vz*Math.cos(f.yaw))>=-.2?1:-1;
  holt.update(dt,{time,speed:clamp(v/4.2,0,1),stride:foeStride*along,talk:false,look:0,vision:0,action,progress,variant});
 }
 function film(dt){
  const d=flat(p,f),over=bout.over,rate=f.state==='lurk'?6.5:mix(2.6,5,clamp((d-1.4)/1.2,0,1));
  // The view gathers speed and slows down again, so quick side steps never jerk it.
  if(snap){yaw=heading(p,f);swing=0}else{swing=mix(swing,wrap(heading(p,f)-yaw)*rate,1-Math.exp(-dt*16));yaw+=swing*dt}
  wide=mix(wide,!calm&&p.run?1.6:0,snap?1:1-Math.exp(-dt*6));
  near=mix(near,over==='won'?3.4:clamp(3.35+d*.13,3.55,4.6),snap?1:1-Math.exp(-dt*3));
  const s=Math.sin(yaw),c=Math.cos(yaw),side=mix(1.62,1.05,clamp((d-2)/6,0,1)),high=hound?2.42:2.34;
  at.set(p.x,1.5,p.z);
  goal.set(p.x-s*near-c*side,high,p.z-c*near+s*side);
  goal.x=clamp(goal.x,shots.x0,shots.x1);goal.z=clamp(goal.z,shots.z0,shots.z1);
  const q=look.copy(goal).sub(at),free=(hound?world.walk:props).ray(at.x,at.y,at.z,q.x,q.y,q.z,null,.2);
  goal.copy(at).addScaledVector(q,Math.max(.22,free));if(!hound)goal.y+=(1-free)*.9;
  const w=clamp(.5-d*.012,.34,.5);
  look.set(mix(p.x,f.x,w)-c*.3,(hound?.92:1.06)+f.air*.25,mix(p.z,f.z,w)+s*.3);
  const k=snap?1:1-Math.exp(-dt*10);eye.lerp(goal,k);aim.lerp(look,snap?1:1-Math.exp(-dt*9));
  shake*=Math.exp(-dt*9);const j=calm?0:shake*.13;
  camera.position.set(eye.x+Math.sin(clock*91)*j,eye.y+Math.cos(clock*77)*j,eye.z+Math.sin(clock*63)*j);
  camera.lookAt(aim);camera.fov=52+wide;camera.updateProjectionMatrix();camera.updateMatrixWorld();snap=false;
 }
 function update(dt,time){
  if(done)return;
  clock+=dt;let step=dt;
  if(stop>0){stop-=dt;step=dt*.06}
  // Small fixed steps keep hit windows the same on slow and fast computers.
  let left=step;while(left>1e-5){const h=Math.min(left,1/90);if(!bout.over||bout.over==='won'&&f.t<4||bout.over==='lost')bout.tick(h,bout.over?{x:0,z:0}:input());left-=h}
  posePlayer(step,time);poseFoe(step,time);film(dt);
  flash=Math.max(0,flash-dt*2.2);view.blaze=flash;
  const s=swings[p.state],m=bout.move;
  fx.update(step,!!s&&p.t>s.hit[0]-.12&&p.t<s.hit[1]+.06,!!m&&!f.hidden&&m.hits.some(([a,z])=>f.t>a-.12&&f.t<z+.06));
  mist?.update(step,at.set(f.x,0,f.z),f.state==='down'?(f.t<2.4?26:0):f.hidden?20:f.phase===2?17:8);
  hud.frame(dt,yaw);
  if(hound&&!bank_.on&&!bout.over&&bout.time>1.9&&!f.intro){bank_.on=true;bank_.music(true)}
  if(hound&&f.intro&&!bank_.cry){bank_.cry=true;bank_.play('hound_far');bank_.howl(.24)}
  if(bout.over){
   ended+=dt;
   if(bout.over==='won'&&ended>(hound?4:3)){done=true;finish(bout)}
   if(bout.over==='lost'&&ended>2.3){done=true;lost(bout)}
  }
 }
 function dispose(){
  bank_.music(false);bank_.on=bank_.cry=false;view.blaze=0;fx.dispose();mist?.dispose();hud.dispose();
  if(hound){hound.root.removeFromParent();hound.dispose();view.mood(0)}
  for(const [n,a,q] of kept){n.position.copy(a);n.quaternion.copy(q)}
 }
 bank_.on=bank_.cry=false;update(0,0);
 return {update,key,press,dispose,bout,focus:()=>at.set(mix(p.x,f.x,.4),0,mix(p.z,f.z,.4))};
}
