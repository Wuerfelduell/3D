// Players of different skill for the fight rules, so balance is measured and not guessed.
import {Bout,arenas,heading,flat,wrap} from '../src/fight-rules.js';
import {rnd} from '../src/carve.js';
// react: how late they answer a blow. miss: how often they do nothing about it.
export const skills={
 masher:{miss:1,greed:1},
 beginner:{miss:.42,greed:.55,jitter:.17,lamp:.1},
 normal:{miss:.16,greed:.3,jitter:.08,lamp:.4},
 good:{miss:.04,greed:.12,jitter:.035,lamp:.7,parry:.5}
};
// What a careful investigator carries at that point of the story.
export const kits={hound:{verband:3},warden:{verband:3,bannsalz:3},zealots:{verband:5,tonikum:1},rook:{verband:3,tonikum:1},gasgeist:{verband:3},clockguard:{verband:3},masked:{verband:3},felix:{verband:4,tonikum:1},
 guard:{verband:4},eater:{verband:4},angel:{verband:4},miriam:{verband:3,tonikum:1},
 abzug:{verband:4},negativ:{verband:4},slime:{verband:4},guest:{verband:4,tonikum:1},
  drowned:{verband:4},weave:{verband:4},wren:{verband:3,tonikum:1},
 sternlicht:{verband:4},starling:{verband:4,tonikum:1},halbgott:{verband:2,tonikum:2},
 schlotgeist:{verband:4,bannsalz:3},kanalgeist:{verband:4},
 harker:{verband:3},vale:{verband:4},ashdown:{verband:4,tonikum:1}};
export function play(kind,skill,{seed=1,lore=true,items={verband:3},limit=400,obey=false}={}){
 const r=rnd(seed),how=skills[skill],log=[];
 const b=new Bout({kind,...arenas[kind],items:{...items},lore,random:r,event:(k,v)=>log.push([k,v,b?.time])});
 const items_=b.items,human=['zealots','rook','masked','felix','guard','eater','angel','miriam','abzug','negativ','slime','guest','drowned','weave','wren','sternlicht','starling','halbgott','harker','vale','ashdown'].includes(kind);let plan=null,seen='',wait=0,block=0,fled='',away=false;
 while(!b.over&&b.time<limit){
  if(human){human_(b);continue}
  const {p,f}=b,d=flat(p,f),m=b.move,to=heading(p,f),dt=1/60;let x=0,z=0,run=false;wait-=dt;block-=dt;
  const id=m?f.state+f.hit+f.last:'';
  if(m&&f.hit<m.hits.length&&id!==seen){seen=id;plan=r()<how.miss?null:{at:m.hits[f.hit][0]-(how.parry&&r()<how.parry?.1:.17)+(r()-.5)*2*(how.jitter||0),parry:how.parry&&r()<how.parry}}
  if(!m){seen='';plan=null}
  if(plan&&f.t>=plan.at&&d<m.reach+m.lunge+1){
   const guard=obey&&b.lesson===2||plan.parry;if(guard)block=.4;else b.press('dodge');plan=null;
  }
  const threatened=m&&f.hit<m.hits.length,open=!m||f.hit>=m.hits.length||how.greed>r()*8;
  if(d>1.8+b.def.radius-.15){x=Math.sin(to);z=Math.cos(to);run=d>5}
  else if(wait<0&&(obey?b.lesson!==1&&b.lesson!==2&&b.lesson!==4:true)&&(open||skill==='masher')&&p.stamina>(skill==='masher'?0:30)){b.press(b.lesson===3||f.state==='stagger'||f.state==='blind'?'heavy':'light');wait=.25}
  if(p.hp<45&&b.items.verband>0&&!threatened&&d>2.5||obey&&b.lesson===4){b.press('heal')}
  if(p.hp<45&&b.items.verband>0&&!threatened&&d<4&&skill!=='masher'){x=-Math.sin(to);z=-Math.cos(to);run=true}
  if(kind==='hound'&&how.lamp&&p.nerve>40&&d<5&&!f.hidden&&!threatened&&r()<how.lamp*dt)b.press('lamp');
  // Gas burns while it gathers. The careful ones step back first.
  if(['gasgeist','kanalgeist'].includes(kind)&&how.lamp&&p.nerve>36&&threatened&&m.fuel&&d>(how.miss<.2?2.4:1)&&d<6&&m.hits[f.hit][0]-f.t>.35&&r()<how.lamp*dt*2)b.press('lamp');
  // Around the back of the clockwork guard while it jams.
  if(kind==='clockguard'&&(f.state==='open'||f.state==='stagger')&&how.miss<.2&&lore&&d<2.6&&Math.abs(wrap(heading(f,p)-f.yaw))<1.9){const s=wrap(heading(f,p)-f.yaw)<0?-1:1;x=Math.cos(to)*-s*.9+Math.sin(to)*.35;z=-Math.sin(to)*-s*.9+Math.cos(to)*.35;run=true}
  if(threatened&&f.t>m.hits[f.hit][0]-.5&&!how.greed){x=z=0}
  // The choir strikes all around: get out of its reach, unless you only mash.
  if(threatened&&m.arc>3&&how.miss<1&&(fled===seen?away:(fled=seen,away=r()>how.miss))){x=-Math.sin(to);z=-Math.cos(to);run=true}
  if(b.def.salt&&how.lamp&&items_.bannsalz>0&&d<4&&!threatened&&f.state!=='blind'&&f.state!=='stagger'&&r()<how.lamp*dt)b.press('lamp');
  b.tick(dt,{x,z,run,block:block>0});
  if(!Number.isFinite(p.x+f.x+p.hp+f.hp))throw Error('not finite');
 }
 // Against one or two people: watch who winds up, answer that blow, strike when it is over.
 function human_(b){
  const {p,f}=b,dt=1/60,g=b.threats[0]||f,m=b.moveOf(g),coming=m&&g.hit<m.hits.length,d=flat(p,f),to=heading(p,f),from=heading(p,g);let x=0,z=0,run=false;wait-=dt;block-=dt;
  const id=coming?g.i+g.state+g.hit:'',song=coming&&!!m.song;
  if(coming&&id!==seen){seen=id;plan=r()<how.miss?null:{at:m.hits[g.hit][0]-(how.parry&&r()<how.parry?.1:.17)+(r()-.5)*2*(how.jitter||0),parry:how.parry&&r()<how.parry}}
  if(!coming){seen='';plan=null}
  // A long note: whoever pays attention goes in and cuts it off with a heavy blow, or strikes the fork.
  if(song&&id!==b.heard){b.heard=id;b.cuts=r()>how.miss*1.1}
  if(song&&b.singing(g)&&b.cuts){if(b.def.fork&&b.lore&&p.nerve>22&&d<6&&how.lamp&&g.t>1){b.press('lamp');b.cuts=false}else if(d<2.05+b.def.radius-.4&&g.t<m.hits[0][0]-.75&&p.stamina>10){b.press('heavy')}}
  // He goes into a mirror, or drinks from one: whoever learned it breaks the glass.
  if(coming&&b.glass&&b.lore&&how.lamp&&(m.glass||m.heals)&&id!==b.saw&&g.t>.45){b.saw=id;if(p.nerve>22&&r()<how.lamp*1.3)b.press('lamp')}
  // He drinks: go and strike him.
  if(m?.heals&&coming&&d>1.65+b.def.radius&&r()>how.miss){x=Math.sin(to);z=Math.cos(to);run=true}
  // Rings on the floor: roll through at the right moment.
  for(const q of b.rings){
   const gap=(flat(p,q)-q.r)/q.speed;if(!q.seen){q.seen=true;q.plan=r()<how.miss?null:.14+(r()-.5)*2*(how.jitter||0)}
   if(!q.done&&q.plan!=null&&gap>0&&gap<=q.plan){b.press('dodge');q.plan=null;x=Math.sin(heading(p,q));z=Math.cos(heading(p,q))}
  }
  // Something comes flying: whoever saw it leaves the spot, or rolls at the last moment.
  for(const q of b.marks){
   const gone=flat(p,q),left=q.flight-q.t;q.plan??=r()<how.miss?'none':r()<.7?'walk':'roll';if(gone>q.radius+.15||q.plan==='none')continue;
   const way=gone>.2?heading(q,p):to+(q.n%2?1.4:-1.4);x=Math.sin(way);z=Math.cos(way);run=true;if(left<.2&&q.plan!=='done'){b.press('dodge');q.plan='done'}
  }
  if(b.choking&&skill!=='masher'&&!(x||z)&&(b.smoke??=r()>how.miss)){const c=b.clouds.find(c=>flat(p,c)<c.radius);if(c&&d>1.9+b.def.radius){const way=flat(p,c)>.1?heading(c,p):to;x=Math.sin(way)+.8*Math.sin(to);z=Math.cos(way)+.8*Math.cos(to);run=true}}else if(!b.choking)b.smoke=undefined;
  if(plan&&g.t>=plan.at&&m.damage&&!m.lob&&(!m.ring||m.reach&&d<m.reach)&&flat(p,g)<m.reach+m.lunge+1){if(plan.parry)block=.4;else b.press('dodge');plan=null}
  const weak=['stagger','open','blind'].includes(f.state),free=!coming||how.greed>r()*8&&(skill==='beginner'||m.hits[g.hit][0]-g.t>.62);
  // Whoever saw the ring keeps their hands free until it has passed.
  const ringing=skill!=='masher'&&(b.rings.some(q=>!q.done&&q.plan!=null&&(flat(p,q)-q.r)/q.speed>0&&(flat(p,q)-q.r)/q.speed<.95)||coming&&m.ring&&how.miss<.3&&g.t>m.hits[g.hit][0]-.7);
  if(x||z){/* rolling through a ring */}
  else if(d>1.65+b.def.radius){x=Math.sin(to);z=Math.cos(to);run=d>5||song&&b.cuts}
  else if(song&&b.cuts){/* the heavy blow is on its way */}
  else if(!ringing&&wait<0&&(free||skill==='masher')&&p.stamina>(skill==='masher'?0:30)){
   const guard=b.guarded(f);
   if(skill==='masher'){b.press(r()<.15?'heavy':'light');wait=.25}
   // On a raised guard only the heavy blow helps. Beginners forget that half of the time.
   else if(guard){if(r()<{beginner:.55,normal:.75,good:.85}[skill])b.press('heavy');else b.press('light');wait={beginner:.9,normal:.8,good:.7}[skill]}
   else{b.press(weak&&f.t<.6?'heavy':'light');wait=.25}
  }
  if(p.hp<45&&(b.items.verband||0)+(b.items.tonikum||0)>0){
   if((!coming||m.reach===0)&&d>2.6)b.press('heal');
   if(!coming&&d<4&&skill!=='masher'){x=-Math.sin(to);z=-Math.cos(to);run=true}
  }
  // Whoever knows the names calls them, best in the middle of his wind-up.
  if(b.def.names&&b.lore&&(b.named||0)<b.def.names&&how.lamp&&coming&&d<6&&p.nerve>24&&m.hits[g.hit][0]-g.t>.35&&r()<how.lamp*dt*2.5){b.press('lamp');plan=null}
  if(how.lamp&&p.nerve>(b.def.fork&&b.lore?50:40)&&d<4&&coming&&!plan&&r()<how.lamp*dt)b.press('lamp');
  if(coming&&g.t>m.hits[g.hit][0]-.5&&how.miss<.1&&!how.greed)x=z=0;
  b.tick(dt,{x,z,run,block:block>0});
  if(!Number.isFinite(p.x+f.x+p.hp+f.hp))throw Error('not finite');
 }
 return {won:b.over==='won',time:b.time,hp:b.p.hp,foe:b.foes.reduce((n,f)=>n+Math.max(0,f.hp)/f.max,0)/b.foes.length,log,bout:b};
}
// node qa/bots.mjs [hound|warden|zealots|rook] prints how often each of them wins.
if(process.argv[1]?.endsWith('bots.mjs'))for(const lore of [true,false])for(const k of Object.keys(skills)){
 const kind=process.argv[2]||'hound',n=300,a=Array.from({length:n},(_,i)=>play(kind,k,{seed:i+1,lore,items:kits[kind]})),w=a.filter(o=>o.won);
 const mean=(l,f)=>l.length?(l.reduce((s,o)=>s+f(o),0)/l.length).toFixed(1):'-';
 console.log(lore?'lore':'none',k.padEnd(9),'won',(w.length/n*100).toFixed(0)+'%','time',mean(w,o=>o.time),'hp',mean(w,o=>o.hp),'foe left on loss',mean(a.filter(o=>!o.won),o=>o.foe*100));
}
