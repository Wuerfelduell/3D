// The side jobs in the picture: who stands where while a job runs, and the two
// opponents. scene5.js explains what each export is for.
import {createActor} from './cast.js';
import {createGasghost} from './gasghost.js';
import {extraSide,rivalsSide,crewSide,seatSide} from './plans-side.js';
import {createSoot} from './soot.js';
import {places,views as clues,readPoster,buildTraces} from './evidence-side.js';
const PI=Math.PI,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export const builders={},endings={},poses={schmuggler:'bound'};
export const views={...clues};
export const gates={
 schlotgeist:[[7.2,1.6,15.6],[3.1,1.3,13.7],44],schlotgeistwon:[[6.4,1.7,15.95],[3.85,.55,13.3],46],schlotgeistlost:[[7.4,1.5,18.4],[3,1.2,14.6],50],
 kanalgeist:[[26.4,1.65,7.5],[30.9,1.25,8.3],46],kanalgeistwon:[[32.3,1.6,7.9],[37.6,.95,6.3],46],kanalgeistlost:[[4.6,1.5,8.4],[12,1.4,7],50],
 harker:[[58.5,1.6,9.5],[60.7,1.3,6.9],44],harkerwon:[[59.1,1.4,10.1],[60.15,.95,7.4],42],harkerlost:[[53.2,1.5,12.4],[60,1.9,8],48],
 vale:[[12.6,1.6,11.4],[12.4,1.3,8.2],44],valewon:[[12.7,1.5,11.1],[12.5,.98,8.2],44],valelost:[[16.6,1.4,20.2],[13.4,1.3,8.4],46],
 ashdown:[[33.7,1.62,11.7],[32.55,1.5,15.4],46],ashdownwon:[[33.7,1.5,12],[32.6,1.15,15.4],46],ashdownlost:[[17.2,1.4,12],[31,1.5,17.6],46]
};
// Orrin has dragged himself behind the stack of pipes, the wall in his back.
const lies=[36.6,5.3,-.25];
// Enoch Bell has the wet cushion on the box of the cab to himself. The seat is
// higher than a chair, so he is lifted.
const waits=[21.27,13.21,-1.29],seat=.7;
// The three with a price on their heads: the place, the job, what each of them does
// until you come, where they stand, and how far away they notice you.
const outlaws={
 harker:{map:'ashgrove',job:'kopfgeld_laternendieb',won:'won_kopfgeld_laternendieb',pose:'work',at:[60.02,7.14,PI],held:[59.35,7.5,.35]},
 vale:{map:'nordtor',job:'kopfgeld_nachtkraemer',won:'won_kopfgeld_nachtkraemer',pose:'peddle',at:[...extraSide.nordtor.at.vale,.1],held:[...seatSide,.25]},
 ashdown:{map:'docks',job:'kopfgeld_koenigin',won:'won_schmugglerkoenigin',pose:'watch',at:[...extraSide.docks.at.ashdown,PI],held:[...extraSide.docks.at.ashdown,PI+.35]}
};
const still={speed:0,stride:0,vision:0,look:0,talk:false,action:'idle',progress:.5,variant:0};
const active=(s,k)=>s.quests[k]==='active',has=(s,k)=>s.flags.includes(k);
const add=(stage,w,id,[x,z,yaw],shade=true)=>{const a=createActor(id);if(shade)stage.shade(a.root);a.root.position.set(x,0,z);a.root.rotation.y=yaw;a.root.visible=false;w.root.add(a.root);a.update(0,{...still,time:0});return a};
// Once per place, after its people stand: more figures, things of this case.
export function setup(stage,id,world){
 if(id==='revier')stage.poster=readPoster;
 if(id==='giesserei'){
  const g=stage.shift=createGasghost('soot'),[x,z]=rivalsSide.schlotgeist.at;g.root.position.set(x-2,.006,z);g.root.rotation.y=PI/2;g.root.visible=false;world.root.add(g.root);g.update(0,{kind:'rise',wind:.4,time:0});stage.rivals.schlotgeist=[g];
  // What becomes of it: the heap is made with the things of the place.
  world.soot=createSoot(world.heap);world.root.add(world.soot.root);stage.sunk=1;
 }else if(id==='gaskanaele'){
  // The same creature as at the front of the main. It has only moved on.
  stage.rivals.kanalgeist=[stage.vapour];stage.orrin=add(stage,world,'orrin',lies);
 }else if(id==='nordtor'){
  stage.enoch=add(stage,world,'enoch',waits,false);stage.enoch.root.position.y=seat;stage.fare=0;
 }
 for(const [k,o] of Object.entries(outlaws))if(o.map===id)stage.rivals[k]=[add(stage,world,k,o.at)];
 // One of her people is always on the barge. The one tied up on the quay steps in
 // as the second when it comes to a fight: nobody looks for him then.
 if(id==='docks'){const [x,z,y]=crewSide[1];stage.hand=add(stage,world,'schmuggler_b',[x,z,PI]);stage.hand.root.position.y=y}
 if(!['giesserei','gaskanaele','nordtor','docks','ashgrove'].includes(id))return;
 stage.view.adopt(world.root);
}
export const traces=(id,world,material)=>buildTraces(world,material);
const block=(w,id,on)=>w.walk.away[on?'delete':'add'](id);
// Whoever stands where a piece of furniture appears takes a step aside.
function makeRoom(stage,w){
 const p=stage.at;if(stage.active!==w||w.walk.valid(p.x,p.z))return;
 for(let r=.1;r<2.5;r+=.1)for(let i=0;i<16;i++){const x=p.x+r*Math.sin(i*PI/8),z=p.z+r*Math.cos(i*PI/8);if(w.walk.valid(x,z)){p.x=x;p.z=z;return}}
}
// Who is where right now, after every change of the story.
export function cast(stage,s){
 const w=stage.view.worlds;
 if(w.giesserei?.ready){stage.shift.root.visible=false;block(w.giesserei,'bench',has(s,'kg_nachtschicht_bank'));makeRoom(stage,w.giesserei)}
 if(w.gaskanaele?.ready){
  const v=w.gaskanaele,here=active(s,'kg_landgang')&&!has(s,'kg_landgang_gerettet');block(v,'kanalgeist',here);
  if(here){const [x,z]=extraSide.gaskanaele.at.kanalgeist,g=stage.vapour;g.root.visible=true;g.root.position.set(x,.006,z)}
  stage.orrin.root.visible=active(s,'kg_landgang');
 }
 for(const [k,o] of Object.entries(outlaws)){
  const v=w[o.map];if(!v?.ready)continue;
  const here=active(s,o.job),held=here&&has(s,o.won),{root}=stage.rivals[k][0],[x,z,yaw]=held?o.held:o.at;
  root.visible=here;root.position.set(x,0,z);root.rotation.y=yaw;block(v,k,here);if(k==='vale')block(v,'stall',here);
  if(k==='ashdown'){stage.hand.root.visible=here;crew(stage,v,held)}
 }
}
// The second of the crew: on the quay in his ropes, or on the barge.
function crew(stage,w,aboard){
 const a=w.npcs.find(a=>a.id==='schmuggler'),[x,z,y=0]=aboard?crewSide[0]:extraSide.docks.at.schmuggler;if(a.aboard===aboard)return;
 a.aboard=aboard;a.x=x;a.z=z;a.pose=aboard?undefined:'bound';a.actor.root.position.set(x,y,z);a.actor.root.rotation.y=a.home=aboard?PI:0;if(aboard)a.actor.root.visible=true;
}
// Every frame, before drawing.
export function frame(stage,dt,t,s,mode,focus,vision){
 const w=stage.active,step=stage.snap?0:dt,p=stage.at;
 for(const [k,o] of Object.entries(outlaws))if(o.map===w.id&&stage.rivals[k][0].root.visible){
  // Each goes on with the work until you speak up, then turns round to you, whose
  // eyes the camera is.
  const a=stage.rivals[k][0],held=has(s,o.won),met=mode==='hound'&&focus===k,over=held&&mode==='won'&&focus===k,{x,z}=a.root.position,eye=gates[over?k+'won':k][0],to=met||over?Math.atan2(eye[0]-x,eye[2]-z):Math.atan2(p.x-x,p.z-z),base=(held?o.held:o.at)[2],turn=r=>Math.atan2(Math.sin(r),Math.cos(r));
  a.root.rotation.y+=turn((met?to:base)-a.root.rotation.y)*(stage.snap?1:1-Math.exp(-dt*3.4));
  const d=Math.hypot(p.x-x,p.z-z),off=turn(to-a.root.rotation.y);
  a.update(step,{...still,time:t+x,pose:met?undefined:over?'surrender':held?'caught':o.pose,action:met?'ready':'idle',look:over||d<5.5&&Math.abs(off)<1.7?clamp(off,-.8,.8):.03*Math.sin(t)});
 }
 if(w.id==='docks'){
  if(stage.hand.root.visible){crew(stage,w,has(s,outlaws.ashdown.won)||['hound','won'].includes(mode)&&focus==='ashdown');stage.hand.update(step,{...still,time:t+3,look:.3*Math.sin(t*.3)})}
 }
 if(w.id==='gaskanaele'){
  const a=stage.orrin;if(a.root.visible){const saved=has(s,'kg_landgang_gerettet');a.update(step,{...still,time:t,pose:saved?'sit':'kneel',look:saved?.2*Math.sin(t*.5):-.25+.12*Math.sin(t*2.3)})}
  // With the first ghost gone, the haze still hangs around the second. scene4.js
  // turns the creature towards the first place, so it is turned again here.
  if(active(s,'kg_landgang')&&!has(s,'kg_landgang_gerettet')){
   const g=stage.vapour,q=g.root.position,d=Math.hypot(p.x-q.x,p.z-q.z);w.gas?.(Math.max(stage.haze,.7));
   g.root.rotation.y=Math.atan2(p.x-q.x,p.z-q.z);g.update(0,{kind:'rise',wind:.35+.6*(focus==='kanalgeist'?1:clamp((11-d)/6))+.03*Math.sin(t*.9),time:t,speed:0,stride:0,look:0});
  }
 }
 if(w.id==='giesserei'){
  // The soot only gathers once somebody challenges it.
  const g=stage.shift,on=mode==='hound'&&focus==='schlotgeist';if(on){if(!g.root.visible)stage.dust=0;stage.dust=stage.snap?1:Math.min(1,stage.dust+dt*.4);g.root.position.set(places.door[0]+1.05,.006,places.door[2]+.05);g.root.rotation.y=1.2;g.update(step,{kind:'rise',wind:stage.dust,time:t,speed:0,stride:0,look:0})}
  // Beaten, it falls apart where it stood up. The heap and its stove pipe stay there.
  const won=mode==='won'&&focus==='schlotgeist',rest=has(s,'kg_schornstein_gewalt'),{soot}=w,[x,,z]=places.door;
  if(won&&!stage.beaten){stage.sunk=0;stage.settled=false}stage.beaten=won;
  if(mode!=='fight'){
   if(rest&&!on){
    if(!won)stage.sunk=1;else stage.sunk=Math.min(1,stage.sunk+dt/3.6);stage.drift=won?Math.min(1,(stage.drift||0)+dt*1.6):Math.max(0,(stage.drift||0)-dt*.5);
    const k=stage.sunk,ash=.3+.7*k*k*(3-2*k);soot.fall(x+1.05,z+.05,ash,stage.drift*(1-.62*clamp((k-.55)/.45)),stage.snap?0:dt);
    if(!stage.settled){g.root.position.set(x+1.05,.006,z+.05);g.root.rotation.y=1.2;for(let i=k===1||!k?14:1;i--;)g.update(i?.09:step,{kind:'down',wind:1,ash,time:t,speed:0,stride:0,look:0});stage.settled=k===1}
   }else{soot.hide();stage.settled=false}
   g.root.visible=on||rest;
  }
 }
 if(w.id==='nordtor'){
  // Seen by whoever looks for him, and a little by everybody who stands close.
  const a=stage.enoch,there=active(s,'kg_letzte_fahrt'),d=Math.hypot(p.x-waits[0],p.z-waits[1]),want=there?Math.max(vision,has(s,'kg_fahrschein_gelesen')?.34:.16,.5*clamp((5-d)/3)):0;
  stage.fare=stage.snap?want:stage.fare+(want-stage.fare)*(1-Math.exp(-dt*2.4));a.root.visible=stage.fare>.02;a.fade?.(stage.fare);
  if(a.root.visible)a.update(step,{...still,time:t,pose:'sit',look:.25*Math.sin(t*.4)});
 }
}
// What moves around a fight: nobody else stands in the way.
export function around(stage,kind,dt,t,s){
 if(!rivalsSide[kind])return;const {away}=stage.active.walk;away.add(kind);for(const r of stage.rivals[kind])r.root.visible=true;
 stage.active.traces?.(s,0,t,dt,null);
 if(kind==='kanalgeist')stage.orrin.update(dt,{...still,time:t,pose:'kneel',look:-.25+.12*Math.sin(t*2.3)});
 if(kind==='ashdown'){
  const w=stage.active,boys=[w.npcs.find(a=>a.id==='schmuggler').actor,stage.hand];crew(stage,w,true);
  // What each of them is doing with his crate, from 0 to 1. fight-side.js counts it.
  boys.forEach((a,i)=>{const q=w.toss?.[i]||0;a.root.visible=true;a.root.rotation.y=PI+(has(s,'kahn_los')&&!q?.9-.5*i:0);a.update(dt,{...still,time:t+i*1.7,action:q?'throw':'idle',progress:q||.5,look:.25*Math.sin(t*.5+i*2)})});return;
 }
 // Beyond the barrier nobody of the lane can be seen.
 if(kind==='harker')return;
 for(const a of stage.active.npcs)if(a.actor.root.visible)a.actor.update(dt,{...still,time:t+a.x*.73,pose:a.pose});
}
