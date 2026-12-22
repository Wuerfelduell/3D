// Real-time combat with the rules of Ashen Vigil: every blow is announced, the
// enemy commits before it lands, and dodging, blocking and parrying are honest.
// No rendering in here, so the tests can play whole fights.
import {cryptRing} from './plans.js';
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
 warden:{arena:{...cryptRing},start:[13,16.6,13,11.4]}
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
 }}
};
export class Bout{
 // arena: {x,z,r} for a ring or {x0,z0,x1,z1} for a stretch of quay.
 constructor({kind,arena,start,items={},lore=false,event=()=>{},random=Math.random}){
  Object.assign(this,{kind,arena,items,lore,event,random,def:foes[kind],time:0,over:'',fallen:0,lesson:kind==='holt'?0:-1,tries:0,count:0});
  this.p={x:start[0],z:start[1],vx:0,vz:0,yaw:0,hp:MAX,stamina:MAX,nerve:MAX,state:'move',t:0,rest:0,speed:0,buffer:'',age:9,lamp:0};
  this.f={x:start[2],z:start[3],vx:0,vz:0,yaw:0,hp:this.def.hp,max:this.def.hp,poise:0,state:'stalk',t:0,wait:1.3,side:1,phase:1,hit:0,struck:false,last:'',flinch:0,speed:0,air:0,hidden:false,r0:this.def.radius};
  this.p.yaw=heading(this.p,this.f);this.f.yaw=heading(this.f,this.p);
  if(this.def.howls){this.f.state='howl';this.f.intro=true}
 }
 get move(){return this.def.moves[this.f.state]}
 get pace(){return this.f.phase===2?1.14:1}
 go(who,state){who.state=state;who.t=0;if(who===this.f){who.hit=0;who.struck=false}else{who.landed=false;who.clean=false}}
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
   if((this.items.verband||0)<1){this.event('empty');return false}
   if(p.hp>=MAX&&this.lesson!==4){this.event('healthy');return false}
   this.go(p,'heal');this.event('bandage');return true;
  }
  if(this.def.salt&&this.take('lamp')){
   if((this.items.bannsalz||0)<1){this.event('nosalt');return false}
   this.items.bannsalz--;this.go(p,'lamp');this.event('throw');return true;
  }
  if(this.take('lamp')){
   if(p.nerve<34){this.event('nerveless');return false}
   p.nerve-=34;this.go(p,'lamp');this.event('lamp');return true;
  }
  return false;
 }
 get safe(){const p=this.p;return p.state==='roll'&&p.t>.04&&p.t<.46||p.state==='step'&&p.t>.02&&p.t<.3||p.state==='dead'}
 // input: {x,z,run,block} in world space, length 0 to 1.
 tick(dt,input={x:0,z:0}){
  this.time+=dt;const p=this.p,f=this.f;p.age+=dt;
  p.wx=input.x;p.wz=input.z;p.wish=Math.hypot(p.wx,p.wz)>.1;
  this.player(dt,input);this.foe(dt);this.apart();
  p.speed=Math.hypot(p.vx,p.vz);f.speed=Math.hypot(f.vx,f.vz);
 }
 player(dt,input){
  const p=this.p,f=this.f;p.t+=dt;p.rest-=dt;p.lamp=Math.max(0,p.lamp-dt);
  if(p.state!=='dead'){
   if(p.rest<=0)p.stamina=Math.min(MAX,p.stamina+dt*(p.state==='block'?16:44));
   p.nerve=Math.min(MAX,p.nerve+dt*3.4);
  }
  let tx=0,tz=0;const s=swings[p.state],to=heading(p,f);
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
   if(!p.landed&&p.t>=a&&p.t<=z&&this.reaches()){p.landed=true;this.strike(s)}
   if(p.t>z&&p.buffer==='dodge'&&this.act()){/* escaped */}else if(p.t>z+.1&&this.act(s.next)){/* chained */}else if(p.t>=s.end)this.go(p,'move');
  }else if(p.state==='heal'){
   tx=p.wx*1.1;tz=p.wz*1.1;
   if(!p.landed&&p.t>.75){p.landed=true;this.items.verband--;p.hp=Math.min(MAX,p.hp+45);this.event('heal');if(this.lesson===4)this.advance()}
   if(p.t>=1.25)this.go(p,'move');
  }else if(p.state==='lamp'){
   p.yaw=turn(p.yaw,to,9*dt);
   if(!p.landed&&p.t>.24){
    p.landed=true;p.lamp=this.def.salt?0:.7;
    const inView=flat(p,f)<7&&Math.abs(wrap(to-p.yaw))<.8&&!f.hidden;
    if(this.def.salt){
     if(inView&&!['howl','down'].includes(f.state)){this.event('salt');this.harm(this.def.salt);if(!this.over&&f.state!=='howl'){this.go(f,'blind');f.blind=1.6}}else this.event('spilt');
    }else if(this.kind==='hound'&&inView&&!['howl','stagger','down'].includes(f.state)){this.go(f,'blind');f.blind=this.lore?1.7:.75;this.event('blind')}else this.event('glare');
   }
   if(p.t>=.72)this.go(p,'move');
  }else if(p.state==='hurt'){
   if(p.t>p.lock*.7&&p.buffer==='dodge'&&this.act()){/* escaped */}else if(p.t>=p.lock)this.go(p,'move');
  }else if(p.state==='dead')this.fallen+=dt;
  const k=1-Math.exp(-(p.state==='hurt'?5:13)*dt);
  p.vx+=(tx-p.vx)*k;p.vz+=(tz-p.vz)*k;p.x+=p.vx*dt;p.z+=p.vz*dt;
 }
 reaches(){const p=this.p,f=this.f;return f.state!=='down'&&!f.hidden&&!(f.air>.6)&&flat(p,f)<1.8+this.def.radius&&Math.abs(wrap(heading(p,f)-p.yaw))<1.15}
 strike(s){
  const f=this.f,open=f.state==='stagger'||f.state==='blind';
  if(f.state==='howl'){this.event('wasted');return}
  const crit=f.state==='stagger',damage=Math.round(s.damage*(crit?1.6:1)*(this.def.reform&&this.lore?1.12:1)*(.94+this.random()*.12));
  this.event('hit',{damage,heavy:s===swings.heavy,crit,open});
  if(!this.harm(damage))return;
  if(this.lesson===0&&++this.count>=3)this.advance();else if(this.lesson===3&&s===swings.heavy)this.advance();
  this.stagger(s.poise);
 }
 // Takes health and says whether the foe simply fights on.
 harm(damage){
  const f=this.f;
  // Holt stays on his feet until every lesson is done.
  f.hp=Math.max(this.lesson>=0&&this.lesson<5?this.def.hp*.55:0,f.hp-damage);f.flinch=1;
  if(f.hp<=0){f.hidden=false;this.go(f,'down');this.over='won';this.event('won');return false}
  if(this.def.howls&&f.phase===1&&f.hp<f.max*.5){
   f.phase=2;f.poise=0;f.air=0;this.go(f,'howl');
   if(this.def.reform&&!this.lore){f.hp=f.max*this.def.reform;this.event('reform')}else this.event('phase');
   return false;
  }
  return true;
 }
 stagger(n){
  const f=this.f;if(['stagger','howl','down'].includes(f.state))return;
  f.poise+=n;if(f.poise>=this.def.poise){f.poise=0;f.hidden=false;f.air=0;this.go(f,'stagger');this.event('stagger')}
 }
 advance(){
  this.lesson++;this.tries=0;this.count=0;this.f.wait=Math.max(this.f.wait,1.1);
  if(this.lesson===4){this.p.hp=Math.min(this.p.hp,70);if((this.items.verband||0)<1)this.items.verband=1}
  if(this.lesson===5)this.f.hp=this.def.hp*.75;
  this.event('lesson',this.lesson);
 }
 wound(m){
  const p=this.p,f=this.f,damage=m.damage*(f.phase===2?1.1:1);
  if(this.safe){if(p.state!=='dead'&&!p.clean){p.clean=true;this.event('dodged');if(this.lesson===1)this.advance()}return false}
  const dx=p.x-f.x,dz=p.z-f.z,l=Math.hypot(dx,dz)||1,push=v=>{p.vx=dx/l*v;p.vz=dz/l*v};
  if(p.state==='block'&&Math.abs(wrap(heading(p,f)-p.yaw))<1.2){
   if(p.t<.22){
    p.stamina=Math.min(MAX,p.stamina+14);p.nerve=Math.min(MAX,p.nerve+12);this.event('parry');this.stagger(85);
    if(this.lesson===2)this.advance();return true;
   }
   p.stamina-=damage*(m.heavy?1.25:.9);p.rest=.8;p.hp-=damage*.18;push(m.heavy?7:4);
   if(p.stamina<=0){p.stamina=0;p.lock=1;this.go(p,'hurt');this.event('broken')}else this.event('block');
   if(this.lesson===2&&++this.tries>=3)this.advance();
  }else{
   p.hp-=damage;push(m.heavy?9:5);p.lock=m.heavy?.75:.45;this.go(p,'hurt');this.event('hurt',{heavy:!!m.heavy});
  }
  if(p.hp<=0){
   if(this.def.gentle)p.hp=8;
   else{p.hp=0;this.go(p,'dead');this.over='lost';this.event('lost')}
  }
  return true;
 }
 choose(d,angle){
  let total=0;
  const list=Object.entries(this.def.moves).filter(([k,m])=>d>=m.range[0]&&d<=m.range[1]&&!(this.lesson>=0&&this.lesson<5&&k!=='swing')).map(([k,m])=>{
   let w=m.weight*(k===this.f.last?.3:1)*(this.f.phase===2&&k!=='snap'?1.5:1);if(Math.abs(angle)>.9&&m.arc<1)w*=.3;total+=w;return [k,w];
  });
  let r=this.random()*total;for(const [k,w] of list)if((r-=w)<=0)return k;return list[0]?.[0];
 }
 foe(dt){
  const f=this.f,p=this.p,def=this.def,d=flat(f,p),to=heading(f,p),angle=wrap(to-f.yaw),m=this.move;
  f.t+=dt*(m?this.pace:1);f.poise=Math.max(0,f.poise-2.2*dt);f.flinch=Math.max(0,f.flinch-dt*5);f.air=0;f.r0=def.radius;
  let tx=0,tz=0,snap=false;const along=(a,v)=>{tx+=Math.sin(a)*v;tz+=Math.cos(a)*v};
  if(f.state==='down'){/* done */}
  else if(['howl','stagger','blind'].includes(f.state)){
   const end=f.state==='howl'?(f.intro?2.1:1.9):f.state==='stagger'?2.2:f.blind;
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
   // It tracks while winding up, then commits, so a late dodge works.
   if(f.t<a-.2&&f.hit<m.hits.length)f.yaw=turn(f.yaw,to,(f.hit?1.7:m.vanish?4:2.7)*dt);
   const lead=m.lead||.3,near=def.radius+.95;
   if(f.t>a-lead&&f.t<a&&d>near&&f.hit<m.hits.length){along(f.yaw,Math.min(m.lunge,d-near+.2)/lead*this.pace);snap=true}
   if(f.state==='pounce'&&f.t>a-lead&&f.t<z)f.air=Math.sin((f.t-a+lead)/(z-a+lead)*Math.PI)*.85;
   if(f.hit<m.hits.length&&f.t>=a){
    if(!f.struck&&d<m.reach&&Math.abs(angle)<m.arc&&p.state!=='dead'&&!f.hidden&&this.wound(m))f.struck=true;
    if(f.t>z){f.hit++;f.struck=false}
   }
   if(this.move&&f.t>=m.end){
    const [r0,r1]=def.rest;f.wait=(r0+this.random()*(r1-r0))*(f.phase===2?.65:1);if(this.random()<.5)f.side*=-1;f.moved=false;this.go(f,'stalk');
   }
  }else{
   f.wait-=dt;f.yaw=turn(f.yaw,to,3.3*dt);
   const passive=this.lesson===0||this.lesson===3||this.lesson===4||p.state==='dead';
   if(!passive&&f.wait<=0&&Math.abs(angle)<.9){
    const k=this.choose(d,angle);
    if(k){f.last=k;f.moved=false;this.go(f,k);this.event('windup',k)}
   }
   if(f.state==='stalk'&&p.state!=='dead'){
    if(d>def.near+.8)along(f.yaw,def.speed*(d>6?1.45:1));
    else if(!passive||def.howls){along(f.yaw+f.side*Math.PI/2,def.speed*.55);if(d<def.near-.7)along(f.yaw,-def.speed*.5)}
   }
  }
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
  const p=this.p,f=this.f,min=.36+this.def.radius,d=flat(p,f);
  if(f.state!=='down'&&!f.hidden&&f.air<.5&&d<min){const x=d>.001?(p.x-f.x)/d:1,z=d>.001?(p.z-f.z)/d:0;p.x=f.x+x*min;p.z=f.z+z*min}
  Object.assign(p,this.inside(p,.36));
 }
}
