// Real-time combat with the rules of Ashen Vigil: every blow is announced, the
// enemy commits before it lands, and dodging, blocking and parrying are honest.
// No rendering in here, so the tests can play whole fights.
import {cryptRing,hallRing,choirStands} from './plans.js';
import {foes4,arenas4} from './plans4.js';
import {foes5,arenas5} from './plans5.js';
import {foes6,arenas6} from './plans6.js';
import {foes7,arenas7} from './plans7.js';
import {foes9,arenas9} from './plans9.js';
import {foesSide,arenasSide} from './plans-side.js';
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const turn=(from,to,max)=>from+clamp(wrap(to-from),-max,max);
export const heading=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z);
export const flat=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const MAX=100;
export const swings={
 light1:{damage:46,stamina:19,poise:22,hit:[.34,.5],end:.94,push:1.1,next:'light2'},
 light2:{damage:52,stamina:19,poise:24,hit:[.32,.5],end:.94,push:1.1,next:'light1'},
 heavy:{damage:108,stamina:34,poise:60,hit:[.6,.8],end:1.34,push:1.8,next:'light1'}
};
// The mat in the yard, and the quay beyond the barrier at the east end.
export const arenas={
 holt:{arena:{x:0,z:0,r:5.4},start:[-1.9,.2,1.9,-.2]},
 hound:{arena:{x0:61.7,z0:7.4,x1:82.2,z1:15.1},start:[63.2,11.2,71,10.8]},
 warden:{arena:{...cryptRing},start:[13,16.6,13,11.4]},
 zealots:{arena:{...hallRing},start:[15,16.6,...choirStands.flat()]},
 rook:{arena:{...hallRing},start:[14.2,13.4,13.2,9]},
 ...arenas4,...arenas5,...arenas6,...arenas7,...arenas9,...arenasSide
};
export const foes={
 // Sergeant Holt teaches. He holds back and never knocks anyone out.
 holt:{hp:420,radius:.4,poise:120,speed:1.7,near:2,rest:[1,1.9],gentle:true,moves:{
  swing:{damage:15,hits:[[.88,1.05]],end:1.6,reach:2.35,arc:1.05,lunge:1.8,range:[0,4],weight:3,pose:'attack'},
  double:{damage:12,hits:[[.72,.88],[1.36,1.52]],end:2.05,reach:2.3,arc:1.05,lunge:1.2,range:[0,3],weight:2,pose:'attack'},
  charge:{damage:20,hits:[[1.12,1.3]],end:1.95,reach:2.35,arc:.6,lunge:4.2,range:[2.6,7],weight:2,pose:'lunge',heavy:true}
 }},
 // Names and rhythm of the three attacks come from the original encounter.
 hound:{hp:740,radius:.85,poise:135,speed:2.6,near:3.3,rest:[.75,1.6],howls:true,moves:{
  pounce:{damage:24,hits:[[1,1.2]],end:1.95,reach:2.2,arc:.75,lunge:7,range:[2.8,9],weight:3,lead:.4,heavy:true},
  snap:{damage:12,hits:[[.65,.76],[.98,1.09],[1.32,1.45]],end:2.15,reach:2.55,arc:.85,lunge:1.1,range:[0,3.6],weight:3},
  lurk:{damage:29,hits:[[1.86,2.04]],end:2.8,reach:2.45,arc:.7,lunge:4.6,range:[0,9],weight:1.5,lead:.36,heavy:true,vanish:[.25,.86]}
 }},
 // The Ashen Warden, again with the attacks of the original. While the music
 // box plays he forms anew once. Salt breaks him open for a moment.
 warden:{hp:1180,radius:.55,poise:150,speed:2,near:2.7,rest:[.5,1.15],howls:true,reform:.72,salt:95,moves:{
  claw:{damage:22,hits:[[1,1.16]],end:1.9,reach:2.45,arc:.95,lunge:2,range:[0,4.4],weight:3},
  chorus:{damage:12,hits:[[.9,1],[1.2,1.3],[1.5,1.6],[1.8,1.9]],end:2.7,reach:3.2,arc:4,lunge:0,range:[0,3.3],weight:2},
  delay:{damage:33,hits:[[2,2.18]],end:3.1,reach:2.5,arc:.72,lunge:3.6,range:[0,6.5],weight:2,lead:.4,heavy:true},
  double:{damage:16,hits:[[.9,1.05],[1.6,1.76]],end:2.45,reach:2.4,arc:.95,lunge:1.5,range:[0,3.8],weight:2.5}
 }},
 // Two of the choir at once. They take turns, and only the chorus comes from
 // both together. Whoever learned from Holt sees how open they stand afterwards.
 zealots:{hp:600,count:2,radius:.4,poise:220,speed:1.9,near:2.5,rest:[.3,.7],dazzle:.85,moves:{
  swing:{damage:20,hits:[[.95,1.1]],end:1.7,reach:2.35,arc:1,lunge:1.9,range:[0,4],weight:3,pose:'attack'},
  chorus:{damage:14,hits:[[.7,.82],[1,1.12],[1.45,1.6]],end:2.3,reach:2.55,arc:1,lunge:1.1,range:[0,4.3],weight:3,pose:'chorus',both:true},
  delay:{damage:29,hits:[[1.7,1.86]],end:2.65,reach:2.45,arc:.75,lunge:2.4,range:[0,5.5],weight:2,pose:'delay',heavy:true}
 }},
 // Constable Rook fences by the book and keeps his guard up. After his three
 // blows he has to breathe, and Holt knows it.
 rook:{hp:1000,radius:.4,poise:150,speed:2.3,near:2.4,rest:[.7,1.4],howls:true,guards:true,dazzle:.6,moves:{
  service:{damage:17,hits:[[.85,1]],end:1.55,reach:2.35,arc:1,lunge:2.2,range:[0,4.2],weight:2.5,pose:'attack'},
  triple:{damage:13,hits:[[.7,.82],[1.05,1.17],[1.4,1.54]],end:1.75,reach:2.35,arc:1,lunge:.9,range:[0,3.6],weight:3,pose:'attack',opens:true},
  feint:{damage:27,hits:[[1.9,2.02]],end:2.8,reach:2.4,arc:.75,lunge:2.6,range:[0,5],weight:2,pose:'feint',lead:.36,heavy:true},
  double:{damage:15,hits:[[.8,.94],[1.5,1.64]],end:2.2,reach:2.35,arc:1,lunge:1.5,range:[0,3.8],weight:2,pose:'attack'}
 }},
 ...foes4,...foes5,...foes6,...foes7,...foes9,...foesSide
};
// What later foes can do on top, given with a move:
// song {from, radius, drain}: until the blow, everyone near loses composure. A heavy blow cuts it off.
// ring {speed, max, bell?, again?}: the blow runs on over the floor and hits once, when it passes you.
// skin: seconds in which light blows glance off (guards: 'skin'). heals: share of health, unless hit.
// nerves: the blow also costs composure, unless you cover your eyes. bleed: health that runs out over
// three seconds afterwards; a bandage stops it, and it never kills. glass: he goes through a mirror.
// lob {flight, radius, cloud?, from?}: something is thrown to where you stand at that moment and lands with
// the blow. cloud {time, radius, drain}: it leaves smoke behind that costs composure, then health.
// leap: comes from above. known: true, only against those who know (lore), false, only against others.
// cool: seconds until the move comes again. below: only when health is under this share. phase: only then.
export class Bout{
 // arena: {x,z,r} for a ring or {x0,z0,x1,z1} for a stretch of quay.
 constructor({kind,arena,start,items={},lore=false,event=()=>{},random=Math.random}){
  Object.assign(this,{kind,arena,items,lore,event,random,def:foes[kind],time:0,over:'',fallen:0,lesson:kind==='holt'?0:-1,tries:0,count:0});
  this.p={x:start[0],z:start[1],vx:0,vz:0,yaw:0,hp:MAX,stamina:MAX,nerve:MAX,state:'move',t:0,rest:0,speed:0,buffer:'',age:9,lamp:0};
  this.foes=Array.from({length:this.def.count||1},(_,i)=>({i,x:start[2+i*2],z:start[3+i*2],vx:0,vz:0,yaw:0,hp:this.def.hp,max:this.def.hp,poise:0,state:'stalk',t:0,wait:1.3+i,side:i?-1:1,phase:1,hit:0,struck:false,last:'',flinch:0,speed:0,air:0,hidden:false,guard:0,low:0,r0:this.def.radius}));
  // f is the one you face.
  this.f=this.foes[0];this.calm=0;this.lure=0;this.glass=this.def.mirrors||0;this.rings=[];this.marks=[];this.clouds=[];this.shared={at:-9,parry:false};
  this.p.yaw=heading(this.p,this.f);
  for(const f of this.foes){f.yaw=heading(f,this.p);if(this.def.howls||this.def.count||this.def.intro){f.state='howl';f.intro=true}}
 }
 get move(){return this.moveOf(this.f)}
 get pace(){return this.paceOf(this.f)}
 moveOf(f){return this.def.moves[f.state]}
 paceOf(f){return f.phase===2?1.14:1}
 // Whoever is about to strike. Two at once only in the chorus.
 get threats(){return this.foes.filter(f=>this.moveOf(f)?.damage&&f.hit<this.moveOf(f).hits.length)}
 get alive(){return this.foes.filter(f=>f.state!=='down')}
 go(who,state){who.state=state;who.t=0;if(who!==this.p){who.hit=0;who.struck=false}else{who.landed=false;who.clean=false}}
 press(cmd){if(!this.over){this.p.buffer=cmd;this.p.age=0}}
 take(cmd){const p=this.p;if(p.buffer!==cmd||p.age>.32)return false;p.buffer='';return true}
 spend(n){
  const p=this.p;if(p.stamina<=0){this.event('tired');return false}
  p.stamina=Math.max(p.stamina-n,-12);p.rest=.55;return true;
 }
 act(chain='light1'){
  const p=this.p;
  if(this.take('dodge')&&this.spend(22)){p.dir=p.wish?Math.atan2(p.wx,p.wz):p.yaw+Math.PI;p.back=!p.wish;this.go(p,p.back?'step':'roll');this.event('roll');return true}
  for(const [cmd,name] of [['heavy','heavy'],['light',chain]])if(this.take(cmd)&&this.spend(swings[name].stamina)){this.go(p,name);this.event('swing',name);return true}
  if(this.take('heal')){
   if((this.items.verband||0)+(this.items.tonikum||0)<1){this.event('empty');return false}
   if(p.hp>=MAX&&this.lesson!==4){this.event('healthy');return false}
   this.go(p,'heal');this.event('bandage');return true;
  }
  if(this.def.salt&&this.take('lamp')){
   if((this.items.bannsalz||0)<1){this.event('nosalt');return false}
   this.items.bannsalz--;this.go(p,'lamp');this.event('throw');return true;
  }
  if(this.take('lamp')){
   const cost=(this.def.fork||this.def.names||this.glass)&&this.lore?22:34;if(p.nerve<cost){this.event('nerveless');return false}
   p.nerve-=cost;this.go(p,'lamp');this.event('lamp');return true;
  }
  return false;
 }
 get safe(){const p=this.p;return p.state==='roll'&&p.t>.04&&p.t<.46||p.state==='step'&&p.t>.02&&p.t<.3||p.state==='dead'}
 // input: {x,z,run,block} in world space, length 0 to 1.
 tick(dt,input={x:0,z:0}){
  this.time+=dt;const p=this.p,f=this.f;p.age+=dt;
  p.wx=input.x;p.wz=input.z;p.wish=Math.hypot(p.wx,p.wz)>.1;
  if(this.def.count)this.face(dt);
  if(this.def.stroke)this.chime(dt);
  this.player(dt,input);for(const f of this.foes)this.foe(dt,f);this.echo(dt);this.apart();
  p.speed=Math.hypot(p.vx,p.vz);for(const f of this.foes)f.speed=Math.hypot(f.vx,f.vz);
 }
 // The tower clock. Whoever knows the phials holds its beat against the song.
 chime(dt){
  const f=this.f;this.beat=(this.beat??this.def.stroke-2)-dt;if(this.beat>0||f.state==='howl'&&f.intro)return;
  this.beat=this.def.stroke;this.event('stroke');
  if(this.lore&&this.p.state!=='dead'&&!['howl','stagger','open','down'].includes(f.state)){this.go(f,'open');this.event('open',{foe:f})}
 }
 // Which of two opponents you turn to: the near one, but never in the middle
 // of a blow, and not back and forth. Tab changes it by hand.
 face(dt){
  const p=this.p,f=this.f,other=this.alive.find(o=>o!==f);this.held=Math.max(0,(this.held||0)-dt);
  if(!other){this.take('target');return}
  if(f.state==='down'){this.f=other;return}
  if(swings[p.state]||p.state==='roll')return;
  const gain=flat(p,f)-flat(p,other);this.lure=gain>1.3&&!this.held?this.lure+dt:0;
  if(this.take('target')||this.lure>.35){if(this.lure<=.35)this.held=5;this.lure=0;this.f=other;this.event('turn')}
 }
 player(dt,input){
  const p=this.p,f=this.f,threats=this.def.count&&p.state==='block'?this.threats:[];p.t+=dt;p.rest-=dt;p.lamp=Math.max(0,p.lamp-dt);
  if(p.state!=='dead'){
   if(p.rest<=0)p.stamina=Math.min(MAX,p.stamina+dt*(p.state==='block'?16:44));
   p.nerve=Math.min(MAX,p.nerve+dt*3.4);
   if(p.bleed>0){p.bleed-=dt;p.hp=Math.max(1,p.hp-p.loss*dt)}
  }
  let tx=0,tz=0;const s=swings[p.state];
  // The guard goes up against the blow that comes, even from the other one.
  const to=threats.length?Math.atan2(...['x','z'].map(k=>threats.reduce((n,o)=>n+(o[k]-p[k])/(flat(p,o)||1),0))):heading(p,f);
  const ahead=v=>{tx=Math.sin(p.yaw)*v;tz=Math.cos(p.yaw)*v};
  if(p.state==='move'||p.state==='block'){
   if(!this.act()){
    const want=input.block&&p.stamina>0;
    if(want&&p.state==='move')this.go(p,'block');else if(!want&&p.state==='block')this.go(p,'move');
    if(p.stamina<=0)p.drained=true;else if(p.stamina>25)p.drained=false;
    const run=input.run&&p.wish&&!p.drained&&p.state==='move';
    if(run){p.stamina=Math.max(0,p.stamina-11*dt);p.rest=Math.max(p.rest,.25)}
    const v=p.state==='block'?1.7:run?6:3.1;tx=p.wx*v;tz=p.wz*v;
    p.yaw=turn(p.yaw,run?Math.atan2(p.wx,p.wz):to,11*dt);p.run=run;
   }
  }else if(p.state==='roll'||p.state==='step'){
   const roll=p.state==='roll',u=p.t/(roll?.7:.46),v=roll?(u<.8?8.2*(1-u*.62):2):7*(1-u);
   tx=Math.sin(p.dir)*v;tz=Math.cos(p.dir)*v;p.vx=tx;p.vz=tz;
   p.yaw=roll?turn(p.yaw,p.dir,26*dt):turn(p.yaw,to,8*dt);
   if(u>.78&&this.act()){/* chained */}else if(u>=1)this.go(p,'move');
  }else if(s){
   const [a,z]=s.hit;
   if(p.t<a){p.yaw=turn(p.yaw,to,9*dt);if(p.t>a-.22&&flat(p,f)>f.r0+.95)ahead(s.push*3.4)}
   if(!p.landed&&p.t>=a&&p.t<=z&&this.reaches(f)){
    p.landed=true;this.strike(s,f);
    // A heavy blow sweeps through both.
    if(s===swings.heavy)for(const o of this.foes)if(o!==f&&!this.over&&this.reaches(o))this.strike(s,o);
   }
   if(p.t>z&&p.buffer==='dodge'&&this.act()){/* escaped */}else if(p.t>z+.1&&this.act(s.next)){/* chained */}else if(p.t>=s.end)this.go(p,'move');
  }else if(p.state==='heal'){
   tx=p.wx*1.1;tz=p.wz*1.1;
   if(!p.landed&&p.t>.75){p.landed=true;p.bleed=0;const strong=(this.items.verband||0)<1;this.items[strong?'tonikum':'verband']--;p.hp=Math.min(MAX,p.hp+(strong?85:45));this.event('heal');if(this.lesson===4)this.advance()}
   if(p.t>=1.25)this.go(p,'move');
  }else if(p.state==='lamp'){
   p.yaw=turn(p.yaw,to,9*dt);
   if(!p.landed&&p.t>.24){
    p.landed=true;p.lamp=this.def.salt?0:.7;
    const sees=o=>flat(p,o)<7&&Math.abs(wrap(heading(p,o)-p.yaw))<.8&&!o.hidden,inView=sees(f);
    if(this.def.salt){
     if(inView&&!['howl','down'].includes(f.state)){this.event('salt');this.harm(this.def.salt);if(!this.over&&f.state!=='howl'){this.go(f,'blind');f.blind=1.6}}else this.event('spilt');
    }else if(this.def.fuel){
     // Only gathered gas burns, and it burns whoever stands in it.
     const m=this.move;
     if(inView&&m?.fuel&&f.hit<m.hits.length){
      const near=flat(p,f)<2.35;this.event('ignite');this.harm(this.def.fuel);if(!this.over&&f.state!=='howl'){this.go(f,'blind');f.blind=1.5}
      if(near&&!this.over){p.hp=Math.max(1,p.hp-14);this.event('singed')}
     }else this.event('nogas');
    }else if(this.kind==='hound'&&inView&&!['howl','stagger','down'].includes(f.state)){this.go(f,'blind');f.blind=this.lore?1.7:.75;this.event('blind')}
    // He is made of what he has stolen. Every light answers to its name once.
    else if(this.def.names&&this.lore&&(this.named||0)<this.def.names){
     if(sees(f)&&!['howl','stagger','open','down'].includes(f.state)){this.named=(this.named||0)+1;this.event('name',this.named);f.poise=0;this.go(f,'stagger')}else this.event('glare');
    }
    // Hettie's fork: off by a hair, and no song holds against it.
    else if(this.def.fork&&this.lore){
     this.event('fork');
     if(sees(f)&&this.singing(f))this.hush(f);else if(sees(f)&&!['howl','stagger','open','down'].includes(f.state)){this.go(f,'blind');f.blind=.75}
    }
    // A mirror breaks. Whoever is in it, or drinks from it, is thrown out.
    else if(this.glass&&this.lore){
     const m=this.move,inside=(m?.glass||m?.heals)&&f.hit<m.hits.length;this.glass--;this.event('glass',{foe:f,inside:!!inside});
     if(inside){f.hidden=false;f.poise=0;this.go(f,'stagger');this.event('thrown',{foe:f})}
     else if(sees(f)&&!['howl','stagger','open','down'].includes(f.state)){this.go(f,'blind');f.blind=.7}
    }
    else if(this.def.dazzle){
     const caught=this.foes.filter(o=>sees(o)&&!['howl','stagger','open','down'].includes(o.state));
     for(const o of caught){this.go(o,'blind');o.blind=this.def.dazzle}this.event(caught.length?'dazzle':'glare');
    }else this.event('glare');
   }
   if(p.t>=.72)this.go(p,'move');
  }else if(p.state==='hurt'){
   if(p.t>p.lock*.7&&p.buffer==='dodge'&&this.act()){/* escaped */}else if(p.t>=p.lock)this.go(p,'move');
  }else if(p.state==='dead')this.fallen+=dt;
  const k=1-Math.exp(-(p.state==='hurt'?5:13)*dt);
  p.vx+=(tx-p.vx)*k;p.vz+=(tz-p.vz)*k;p.x+=p.vx*dt;p.z+=p.vz*dt;
 }
 // He parries what comes from the front as long as he stands ready.
 guarded(f=this.f){
  if(this.def.guards==='skin')return f.skin>0&&this.p.state!=='dead'&&!['stagger','blind','open','howl','down'].includes(f.state);
  return !!this.def.guards&&f.state==='stalk'&&f.low<=0&&this.p.state!=='dead'&&Math.abs(wrap(heading(f,this.p)-f.yaw))<1.1;
 }
 singing(f=this.f){const m=this.moveOf(f);return !!m?.song&&f.t>m.song.from&&f.hit<1}
 // The song breaks off, and whoever sang it stands open.
 hush(f){this.event('songbreak',{foe:f});f.poise=0;this.go(f,'stagger')}
 // Rings of sound run outwards. Only the moment they pass you counts.
 echo(dt){
  for(const r of this.rings){
   const was=r.r,d=flat(this.p,r);r.r+=r.speed*dt;
   if(!r.done&&was<=d&&r.r>d&&this.p.state!=='dead'){r.done=true;this.wound(r.move,r.foe,r)}
  }
  this.rings=this.rings.filter(r=>r.r<r.max);
  // What is in the air comes down, whatever has happened to the thrower meanwhile.
  for(const q of this.marks)if((q.t+=dt)>=q.flight)this.land(q);
  this.marks=this.marks.filter(q=>q.t<q.flight);
  const p=this.p;let inside=false;
  for(const c of this.clouds){c.t+=dt;if(c.t<c.time&&flat(p,c)<c.radius)inside=true}
  this.clouds=this.clouds.filter(c=>c.t<c.time);this.choking=inside&&p.state!=='dead'&&!this.over;
  if(this.choking){
   p.nerve=Math.max(0,p.nerve-this.def.smoke*dt);
   if(p.nerve<=0){p.hp-=7*dt;if(p.hp<=0){p.hp=0;this.go(p,'dead');this.over='lost';this.event('lost')}}
  }
 }
 // What is thrown flies to where you are now. Whoever keeps moving is not there when it lands.
 lob(f,m,n){
  const {x,z}=this.inside(this.p,.36),q={x,z,n,foe:f,move:m,radius:m.lob.radius,flight:m.lob.flight/this.paceOf(f),t:0};
  this.marks.push(q);this.event('lob',q);
 }
 land(q){
  const {move:m,foe:f}=q,by=m.lob.from?.[q.n];if(m.lob.cloud)this.clouds.push({x:q.x,z:q.z,t:0,...m.lob.cloud});this.event('land',q);
  if(!this.over&&flat(this.p,q)<q.radius)this.wound(m,f,by?{x:by[0],z:by[1]}:f);
 }
 toll(f,m,done=false,late=0){
  const at=m.ring.bell?this.def.bell:[f.x,f.z],r={x:at[0],z:at[1],r:m.reach-late*m.ring.speed,speed:m.ring.speed,max:m.ring.max,move:m,foe:f,done};
  this.rings.push(r);this.event('ring',r);
 }
 reaches(f=this.f){const p=this.p;return f.state!=='down'&&!f.hidden&&!(f.air>.6)&&flat(p,f)<1.8+this.def.radius&&Math.abs(wrap(heading(p,f)-p.yaw))<1.15}
 strike(s,f=this.f){
  const m=this.moveOf(f),open=['stagger','blind','open'].includes(f.state),heavy=s===swings.heavy;
  if(f.state==='howl'){this.event('wasted');return}
  if(this.guarded(f)){
   // Light blows glance off and invite his answer. A heavy one beats the guard down.
   if(!heavy){this.p.stamina-=8;this.p.buffer='';this.p.rest=.8;f.wait=Math.min(f.wait,.1);f.flinch=.4;this.event('clang',{foe:f});return}
   f.low=1.5;f.skin=0;f.wait=Math.max(f.wait,.9);this.event('cracked',{foe:f});
  }
  if(m?.heals&&f.hit<1){this.event('maskbreak',{foe:f});this.go(f,'blind');f.blind=.9}
  const cut=heavy&&this.singing(f);
  // Out of breath after the third blow, or spent after a wild one.
  const spent=this.lore&&(f.state==='open'||!!this.def.count&&!!m&&f.hit>=m.hits.length);
  const back=!!this.def.key&&Math.abs(wrap(heading(f,this.p)-f.yaw))>1.75,crit=f.state==='stagger'||spent||back&&this.lore,damage=Math.round(s.damage*(spent&&this.def.count?1.35:spent&&back?1.75:crit?this.def.key?1.4:1.6:back?1.2:1)*(this.def.reform&&this.lore?1.12:1)*(.94+this.random()*.12));
  this.event('hit',{damage,heavy,crit,open,back,foe:f});
  if(!this.harm(damage,f))return;
  if(this.lesson===0&&++this.count>=3)this.advance();else if(this.lesson===3&&heavy)this.advance();
  if(cut)this.hush(f);else this.stagger(s.poise,f);
 }
 // Takes health and says whether the foe simply fights on.
 harm(damage,f=this.f){
  // Holt stays on his feet until every lesson is done.
  f.hp=Math.max(this.lesson>=0&&this.lesson<5?this.def.hp*.55:0,f.hp-damage);f.flinch=1;
  if(f.hp<=0){
   f.hidden=false;this.go(f,'down');const left=this.alive;
   if(!left.length){this.over='won';this.event('won');return false}
   // The other voice breaks for a moment. Then it sings alone, and faster.
   this.event('fell',{foe:f});for(const o of left){o.phase=2;o.poise=0;this.go(o,'howl')}
   return false;
  }
  if(this.def.howls&&f.phase===1&&f.hp<f.max*.5){
   f.phase=2;f.poise=0;f.air=0;this.go(f,'howl');
   if(this.def.reform&&!this.lore){f.hp=f.max*this.def.reform;this.event('reform')}else this.event('phase');
   return false;
  }
  return true;
 }
 stagger(n,f=this.f){
  if(['stagger','howl','down','open'].includes(f.state))return;
  f.poise+=n;if(f.poise>=this.def.poise){f.poise=0;f.hidden=false;f.air=0;this.go(f,'stagger');this.event('stagger',{foe:f})}
 }
 advance(){
  this.lesson++;this.tries=0;this.count=0;this.f.wait=Math.max(this.f.wait,1.1);
  if(this.lesson===4){this.p.hp=Math.min(this.p.hp,70);if((this.items.verband||0)<1)this.items.verband=1}
  if(this.lesson===5)this.f.hp=this.def.hp*.75;
  this.event('lesson',this.lesson);
 }
 wound(m,f=this.f,from=f){
  // Both voices of the chorus fall as one blow.
  if(this.def.count&&this.time-this.shared.at<.2){if(this.shared.parry)this.stagger(85,f);return true}
  const p=this.p,damage=m.damage*(f.phase===2?1.1:1);
  if(this.safe){if(p.state!=='dead'&&!p.clean){p.clean=true;this.event('dodged');if(this.lesson===1)this.advance()}return false}
  this.shared={at:this.time,parry:false};
  const dx=p.x-from.x,dz=p.z-from.z,l=Math.hypot(dx,dz)||1,push=v=>{p.vx=dx/l*v;p.vz=dz/l*v};
  if(p.state==='block'&&Math.abs(wrap(heading(p,from)-p.yaw))<1.2){
   if(p.t<.22){
    p.stamina=Math.min(MAX,p.stamina+14);p.nerve=Math.min(MAX,p.nerve+12);this.shared.parry=true;this.event('parry');if(from===f)this.stagger(85,f);
    if(this.lesson===2)this.advance();return true;
   }
   p.stamina-=damage*(m.heavy?1.25:.9);p.rest=.8;p.hp-=damage*.18;push(m.heavy?7:4);
   if(p.stamina<=0){p.stamina=0;p.lock=1;this.go(p,'hurt');this.event('broken')}else this.event('block');
   if(this.lesson===2&&++this.tries>=3)this.advance();
  }else{
   p.hp-=damage;push(m.heavy?9:5);p.lock=m.heavy?.75:.45;this.go(p,'hurt');this.event('hurt',{heavy:!!m.heavy});
   if(m.nerves){p.nerve=Math.max(0,p.nerve-m.nerves);this.event('drained')}
   if(m.bleed){p.bleed=3;p.loss=m.bleed/3;this.event('acid')}
  }
  if(p.hp<=0){
   if(this.def.gentle)p.hp=8;
   else{p.hp=0;this.go(p,'dead');this.over='lost';this.event('lost')}
  }
  return true;
 }
 choose(d,angle,f=this.f){
  let total=0;
  const list=Object.entries(this.def.moves).filter(([k,m])=>d>=m.range[0]&&d<=m.range[1]&&!(this.lesson>=0&&this.lesson<5&&k!=='swing')&&!(m.both&&!this.foes.every(o=>o===f||o.state==='stalk'&&flat(o,this.p)<5))&&!(m.cool&&this.time<(f.ready?.[k]||0))&&!(m.below&&f.hp>f.max*m.below)&&!(m.skin&&f.skin>0)&&!(m.phase&&m.phase!==f.phase)&&(m.known===undefined||m.known===!!this.lore)).map(([k,m])=>{
   let w=m.weight*(k===f.last?.3:1)*(f.phase===2&&k!=='snap'?1.5:1);if(Math.abs(angle)>.9&&m.arc<1)w*=.3;total+=w;return [k,w];
  });
  let r=this.random()*total;for(const [k,w] of list)if((r-=w)<=0)return k;return list[0]?.[0];
 }
 foe(dt,f=this.f){
  const p=this.p,def=this.def,d=flat(f,p),to=heading(f,p),angle=wrap(to-f.yaw),m=this.moveOf(f),mate=def.count?this.alive.find(o=>o!==f):null,busy=!!mate&&(!!this.moveOf(mate)||this.calm>0);
  if(f===this.foes[0])this.calm=Math.max(0,this.calm-dt);f.low=Math.max(0,f.low-dt);f.skin=Math.max(0,(f.skin||0)-dt);f.guard+=((this.guarded(f)&&d<4.6?1:0)-f.guard)*(1-Math.exp(-9*dt));
  f.t+=dt*(m?this.paceOf(f):1);f.poise=Math.max(0,f.poise-2.2*dt);f.flinch=Math.max(0,f.flinch-dt*5);f.air=0;f.r0=def.radius;
  let tx=0,tz=0,snap=false;const along=(a,v)=>{tx+=Math.sin(a)*v;tz+=Math.cos(a)*v};
  if(f.state==='down'){/* done */}
  else if(['howl','stagger','blind','open'].includes(f.state)){
   const end=f.state==='howl'?(f.intro?2.1:def.count?1.4:1.9):f.state==='stagger'?2.2:f.state==='open'?this.jam:f.blind;
   if(f.state==='blind'&&f.t<.3)along(f.yaw,-3);
   if(f.t>=end){f.intro=false;f.wait=.35;this.go(f,'stalk')}
  }else if(m){
   const i=Math.min(f.hit,m.hits.length-1),[a,z]=m.hits[i];
   if(m.vanish){
    const [g,b]=m.vanish;
    if(!f.moved&&f.t>g+.3){
     // Comes back at the flank, never closer than a fair reaction needs.
     f.moved=true;const base=heading(p,f),side=this.random()<.5?-1:1;let best;
     for(const o of [1.9,1.3,2.5,.7,0])for(const s of [side,-side]){const q=this.inside({x:p.x+Math.sin(base+o*s)*4.6,z:p.z+Math.cos(base+o*s)*4.6},.9);const gap=flat(q,p);if(!best||gap>best.gap+.6)best={...q,gap}}
     f.x=best.x;f.z=best.z;f.vx=f.vz=0;f.yaw=heading(f,p);
    }
    const hidden=f.t>g&&f.t<b;if(f.hidden&&!hidden)this.event('return');if(!f.hidden&&hidden)this.event('vanish');f.hidden=hidden;
   }
   // Close to the singer your composure runs out. Nothing left of it, and it takes your strength.
   if(m.song&&this.singing(f)&&d<m.song.radius&&p.state!=='dead'&&!this.over){
    p.nerve=Math.max(0,p.nerve-m.song.drain*(this.lore?.6:1)*dt);p.rest=Math.max(p.rest,.12);
    if(p.nerve<=0){p.hp-=9*dt;if(p.hp<=0){p.hp=0;this.go(p,'dead');this.over='lost';this.event('lost')}}
   }
   // It tracks while winding up, then commits, so a late dodge works.
   if(f.t<a-.2&&f.hit<m.hits.length)f.yaw=turn(f.yaw,to,(f.hit?1.7:m.vanish?4:def.turn||2.7)*dt);
   const lead=m.lead||.3,near=def.radius+.95;
   if(f.t>a-lead&&f.t<a&&d>near&&f.hit<m.hits.length){along(f.yaw,Math.min(m.lunge,d-near+.2)/lead*this.paceOf(f));snap=true}
   if(m.lob&&f.hit<m.hits.length&&f.t>=a-m.lob.flight&&f.thrown!==f.hit){f.thrown=f.hit;this.lob(f,m,f.hit)}
   if((f.state==='pounce'||m.leap)&&f.t>a-lead&&f.t<z)f.air=Math.sin((f.t-a+lead)/(z-a+lead)*Math.PI)*.85;
   if(f.hit<m.hits.length&&f.t>=a){
    if(!m.lob&&!f.struck&&d<m.reach&&Math.abs(angle)<m.arc&&p.state!=='dead'&&!f.hidden&&this.wound(m,f))f.struck=true;
    if(m.ring&&f.rung!==f.hit){f.rung=f.hit;this.toll(f,m,f.struck);if(m.ring.again&&f.phase===2)this.toll(f,m,false,m.ring.again)}
    if(f.t>z){
     if(m.skin){f.skin=m.skin;this.event('skin',{foe:f})}
     if(m.heals){f.hp=Math.min(f.max,f.hp+f.max*m.heals);this.event('healed',{foe:f})}
     f.hit++;f.struck=false;
    }
   }
   if(this.moveOf(f)&&f.t>=m.end+(def.count&&this.lore?.35:0)){
    if(m.opens){this.go(f,'open');this.event('open',{foe:f});return this.settle(dt,f,0,0)}
    const [r0,r1]=def.rest;this.calm=.2+this.calmness();f.wait=(r0+this.random()*(r1-r0))*(f.phase===2?.65:1);if(this.random()<.5)f.side*=-1;f.moved=false;this.go(f,'stalk');
   }
  }else{
   f.wait-=dt;f.yaw=turn(f.yaw,to,(def.turn||3.3)*dt);
   const passive=this.lesson===0||this.lesson===3||this.lesson===4||p.state==='dead';
   if(!passive&&!busy&&f.wait<=0&&Math.abs(angle)<.9){
    const k=this.choose(d,angle,f);
    if(k){
     const all=def.moves[k].both?this.alive:[f];
     for(const o of all){o.last=k;o.moved=false;o.rung=o.thrown=-1;this.go(o,k);if(def.moves[k].cool)(o.ready??={})[k]=this.time+def.moves[k].cool}
     this.event('windup',k,all);
    }
   }
   if(f.state==='stalk'&&p.state!=='dead'){
    // Two keep to both sides of you, but never behind your back.
    if(mate){const gap=wrap(heading(p,f)-heading(p,mate)),s=Math.sign(gap)||(f.i?1:-1);f.side=Math.abs(gap)<.75?s:Math.abs(gap)>1.5?-s:f.side}
    const near=def.near+(busy?.9:0);
    if(d>near+.8)along(f.yaw,def.speed*(d>6?1.45:1));
    else if(!passive||def.howls){along(f.yaw-(mate?f.side:-f.side)*Math.PI/2,def.speed*.55);if(d<near-.7)along(f.yaw,-def.speed*.5)}
   }
  }
  this.settle(dt,f,tx,tz,snap);
 }
 // How long somebody stands open after his own mistake.
 get jam(){const [known,not]=this.def.jam||[2.3,1.1];return this.lore?known:not}
 calmness(){return this.def.count?this.random()*.5:0}
 settle(dt,f,tx,tz,snap=false){
  const def=this.def;
  if(snap){f.vx=tx;f.vz=tz}else{const k=1-Math.exp(-9*dt);f.vx+=(tx-f.vx)*k;f.vz+=(tz-f.vz)*k}
  f.x+=f.vx*dt;f.z+=f.vz*dt;
  const q=this.inside(f,def.radius);if(flat(q,f)>.02&&f.state==='stalk')f.side*=this.random()<.06?-1:1;f.x=q.x;f.z=q.z;
 }
 inside(o,r){
  const a=this.arena;let {x,z}=o;
  if(a.r){const l=Math.hypot(x-a.x,z-a.z),m=a.r-r;if(l>m){x=a.x+(x-a.x)*m/l;z=a.z+(z-a.z)*m/l}}
  else{x=clamp(x,a.x0+r,a.x1-r);z=clamp(z,a.z0+r,a.z1-r)}
  return {x,z};
 }
 apart(){
  const p=this.p,min=.36+this.def.radius,[a,b]=this.foes;
  if(b){const d=flat(a,b)||.01,k=(1.25-d)/2/d;if(k>0){const x=(a.x-b.x)*k,z=(a.z-b.z)*k,low=o=>o.state==='down'?0:1;a.x+=x*low(a);a.z+=z*low(a);b.x-=x*low(b);b.z-=z*low(b);for(const o of this.foes)Object.assign(o,this.inside(o,this.def.radius))}}
  for(const f of this.foes){
   const d=flat(p,f);
   if(f.state!=='down'&&!f.hidden&&f.air<.5&&d<min){const x=d>.001?(p.x-f.x)/d:1,z=d>.001?(p.z-f.z)/d:0;p.x=f.x+x*min;p.z=f.z+z*min}
  }
  Object.assign(p,this.inside(p,.36));
 }
}
