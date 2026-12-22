// Case 4 in the picture: new places, things to see up close, and who appears when.
// builders: place id -> function(material) that returns a world.
// views: close-ups, endings: pictures of the endings, gates: before and after a fight,
// all as [[eye], [target], field of view]. poses: people who don't stand.
import {createActor} from './cast.js';
import {meets} from './case.js';
import {plans4,rivals4} from './plans4.js';
import {buildNordtor} from './nordtor.js';
import {buildTheater} from './theater.js';
import {buildClocktower} from './clocktower.js';
import {buildGasworks} from './gasworks.js';
import {buildObservatory} from './observatory.js';
import {createGasghost} from './gasghost.js';
import {createClockwork} from './clockwork.js';
import {views as clues,buildTraces} from './evidence4.js';
export const builders={nordtor:buildNordtor,theater:buildTheater,uhrturm:buildClocktower,gaskanaele:buildGasworks,sternwarte:buildObservatory};
export const views={
 clockface:[[31.2,1.9,15.4],[37,13.4,5.45],40],trapdoor_down:[[20.1,1.9,11.9],[18,.1,9.1],44],
 scope:[[8.2,1.72,13.1],[10.15,1.6,12],46],charts:[[6.6,1.8,7.3],[5.7,.8,5.05],44],
 phiole:clues.vial,vials:[[20.3,1.62,6.5],[20.6,1.35,3.7],44],
 ...clues
};
export const endings={
 c4_perfect:[[21,2.2,13],[22.3,2.9,3],56],c4_good:[[20.7,1.75,7.9],[21.75,0.62,3.9],46],
 c4_early:[[16.2,1.55,9.3],[17.2,1.1,13.4],44],c4_mask:[[10,1.55,6.7],[7,1.12,5.8],46]
};
export const gates={
 gasgeist:[[17.7,1.7,9.2],[22.4,1.45,9.6],46],gasgeistwon:[[17,1.75,9.4],[23.6,1.2,6.6],50],gasgeistlost:[[4.6,1.5,8.4],[12,1.4,7],50],
 clockguard:[[13.7,1.65,15],[10.5,1.25,11.7],44],clockguardwon:[[13.7,1.6,15],[10.5,1.15,11.7],44],clockguardlost:[[15.6,1.4,20],[13,2.2,10],50],
 masked:[[19.7,1.55,9.1],[23.5,1.3,8.1],42],maskedwon:[[20.3,1.35,8.9],[23.4,.75,7.9],42],maskedlost:[[5.2,1.5,12.8],[14,1.4,9],48],
 felix:[[15.6,1.55,12.4],[16.1,1.45,8.8],42],felixwon:[[13.9,1.35,7.7],[12.8,.78,4.85],42],felixlost:[[15.6,1.4,20],[14,2.6,8],50]
};
export const poses={diva:'sit'};
// Where Felix sinks down against the works, and where he is taken away.
const leans=[12.1,5.4,.55];
const add=(stage,w,id,at,yaw)=>{const a=createActor(id);stage.shade(a.root);a.root.position.set(at[0],0,at[1]);a.root.rotation.y=yaw;w.root.add(a.root);a.update(0,{time:0,action:'idle',speed:0,look:0,stride:0});return a};
// Once per place, after its people stand: more figures, things of this case.
export function setup(stage,id,world){
 const at=k=>plans4[id].at[k];
 if(id==='theater'){
  world.door=world.trap;stage.taken=k=>taken(stage,k);stage.crabb=add(stage,world,'crabb',at('masked'),-1.9);stage.rivals.masked=[stage.crabb];
 }else if(id==='uhrturm'){
  const g=stage.guard=createClockwork(),[x,z]=at('clockguard');g.root.position.set(x,.006,z);g.root.rotation.y=1.5;world.root.add(g.root);
  stage.singer=add(stage,world,'souffleur',at('felix'),0);stage.rivals.clockguard=[g];stage.rivals.felix=[stage.singer];world.freed=0;world.smashed=false;stage.release=k=>release(stage,k);
 }else if(id==='gaskanaele'){
  const g=stage.vapour=createGasghost(),[x,z]=at('gasgeist');g.root.position.set(x,.006,z);g.root.rotation.y=-Math.PI/2;world.root.add(g.root);stage.rivals.gasgeist=[g];stage.haze=1;
 }else return;
 stage.view.adopt(world.root);
}
// Returns (state, vision, time, dt, reading) => {} for a place, or nothing.
export function traces(id,world,material){if(plans4[id]&&id!=='sternwarte')return buildTraces(world,material)}
const point=(w,id)=>w.places.find(p=>p.id===id);
const block=(w,id,on)=>w.walk.away[on?'delete':'add'](id);
// Who is where right now, after every change of the story. keep: whoever is talking.
export function cast(stage,s,keep){
 const w=stage.view.worlds,done=k=>s.flags.includes(k),stands=(world,id)=>meets(s,point(world,id).visible_if);
 if(w.theater?.ready){
  const a=stage.crabb,here=stands(w.theater,'masked')||!!stage.caught,[x,z]=plans4.theater.at.masked;a.root.visible=here;a.root.position.set(x,0,z);a.root.rotation.y=-1.9;a.mask?.(1);block(w.theater,'masked',here);
  stage.price&&(stage.price.root.visible=false);const p=point(w.theater,'diva');p.pose='sit';
 }
 if(w.uhrturm?.ready){
  const g=stage.guard,[x,z]=plans4.uhrturm.at.clockguard;g.root.visible=true;
  g.root.position.set(x,.006,z);g.root.rotation.y=1.5;
  block(w.uhrturm,'clockguard',!done('clockwork_stopped')||stage.halted);
  const a=stage.singer,waits=stands(w.uhrturm,'felix'),beaten=done('felix_beaten')&&!done('case_04_closed'),[u,v]=plans4.uhrturm.at.felix;
  a.root.visible=waits||beaten;block(w.uhrturm,'felix',waits);
  if(beaten){a.root.position.set(leans[0],0,leans[1]);a.root.rotation.y=leans[2]}else{a.root.position.set(u,0,v);a.root.rotation.y=0}
  if(!done('case_04_closed')){w.uhrturm.freed=0;w.uhrturm.smashed=false}else if(stage.freeing==null){w.uhrturm.freed=done('voices_returned')?1:0;w.uhrturm.smashed=!done('voices_returned')}
 }
 if(w.gaskanaele?.ready){
  const g=stage.vapour,here=stands(w.gaskanaele,'gasgeist'),[x,z]=plans4.gaskanaele.at.gasgeist;g.root.visible=here;block(w.gaskanaele,'gasgeist',here);if(here)g.root.position.set(x,.006,z);
 }
}
// The voices leave the shelf: one after the other to the beat, or all at once in splinters.
function release(stage,perfect){const w=stage.view.worlds.uhrturm;w.freed=0;w.smashed=!perfect;stage.freeing=perfect?0:null;stage.singer.root.visible=true}
// Two pictures from the theatre: who is led away, and by whom.
function taken(stage,id){
 const w=stage.view.worlds.theater,a=point(w,id).actor;
 stage.price??=add(stage,w,'price',[0,0],0);stage.view.adopt(stage.price.root);
 const [x,z,yaw]=id==='souffleur'?[18.4,12.4,2.7]:[7.1,7.1,1.1];
 a.root.visible=stage.price.root.visible=true;a.root.position.set(x,0,z);a.root.rotation.y=yaw;point(w,id).home=yaw;stage.price.root.position.set(x-.72,0,z-.35);stage.price.root.rotation.y=yaw-.5;stage.led=[id,x,z];
}
const still={speed:0,stride:0,vision:0,look:0,talk:false,action:'idle',progress:.5,variant:0};
// Every frame, before drawing.
export function frame(stage,dt,t,s,mode,focus,vision){
 const w=stage.active,step=stage.snap?0:dt,done=k=>s.flags.includes(k),gate=mode==='hound',p=stage.at;
 if(w.id==='theater'){
  if(mode!=='open')w.trap(0);
  // Beaten he stays on his knees, the mask in his hand, until you leave the house.
  if(mode==='won'&&!stage.caught){stage.caught=true;cast(stage,s)}
  if(stage.crabb.root.visible)stage.crabb.update(step,{...still,time:t+2,action:stage.caught?'down':gate?'ready':'idle',progress:stage.caught?1:.5,look:stage.caught?0:.1*Math.sin(t*.6)});
  if(stage.price?.root.visible)stage.price.update(step,{...still,time:t});
  if(stage.led&&mode!=='ending'){const [id]=stage.led,q=point(w,id);q.actor.root.position.set(q.x,0,q.z);stage.led=null}
 }
 else stage.caught=false;
 if(w.id==='uhrturm'){
  const active=s.quests.clockwork==='active',halt=done('clockwork_stopped');
  if(stage.guard.root.visible)stage.guard.update(step,halt||!s.quests.clockwork?{kind:'down',wind:halt?1:.25,ash:halt?1:0,time:0,speed:0,stride:0,look:0,key:0}:{kind:'',time:t,speed:0,stride:0,look:active?.25*Math.sin(Math.floor(t)*1.7):0,key:1});
  const a=stage.singer;if(a.root.visible){const beaten=done('felix_beaten');a.glow?.(beaten?0:.45+.2*Math.sin(t*1.8));a.update(step,{...still,time:t,talk:!beaten&&mode!=='ending',action:beaten?'down':gate?'ready':'idle',progress:1,pose:beaten?undefined:'sing'})}
  // At every stroke another voice finds its way out.
  if(stage.freeing!=null&&mode==='ending'){stage.freeing=Math.min(1,stage.freeing+dt/14);w.freed=stage.freeing;const beat=(t*1.1)%1;w.dial?.(1+.7*(1-beat)**3)}
  else if(stage.freeing!=null){stage.freeing=null;w.freed=1;w.dial?.(1)}
 }
 if(w.id==='gaskanaele'){
  const gone=done('gasgeist_defeated');stage.haze=stage.snap?+!gone:stage.haze+(+!gone-stage.haze)*(1-Math.exp(-dt));w.gas?.(stage.haze);w.valve?.(gone&&done('mott_valve_tip')?1:0);
  const g=stage.vapour;if(g.root.visible){const [x,z]=plans4.gaskanaele.at.gasgeist,d=Math.hypot(p.x-x,p.z-z),near=Math.max(0,Math.min(1,(11-d)/6)),to=Math.atan2(p.x-x,p.z-z);g.root.rotation.y=to;g.update(step,{kind:'rise',wind:.35+.6*(gate?1:near)+.03*Math.sin(t*.9),time:t,speed:0,stride:0,look:0})}
 }
}
// What moves around a fight: nobody else stands in the way.
export function around(stage,kind,dt,t,s){
 const {away}=stage.active.walk;if(!rivals4[kind])return;away.add(kind);stage.active.traces?.(s,0,t,dt,null);
 for(const r of stage.rivals[kind])r.root.visible=true;
 // Against Felix the brass man stands at the wall. Felix himself waits elsewhere while it still walks.
 if(kind==='clockguard')stage.singer.root.visible=false;
 if(kind==='felix'){stage.guard.root.position.set(5.35,.006,12.2);away.add('clockguard')}
 if(kind==='felix')stage.guard.update(dt,{kind:'down',wind:1,ash:1,time:0,speed:0,stride:0,look:0,key:0});
 if(kind==='clockguard'||kind==='felix')stage.halted=true;
 // The prompter has slipped into his box. He would stand in the middle of it.
 if(kind==='masked'){stage.active.trap(0);const a=point(stage.active,'souffleur');a.actor.root.visible=false;away.add('souffleur')}
 for(const a of stage.active.npcs)if(a.actor.root.visible)a.actor.update(dt,{...still,time:t+a.x*.73,pose:a.pose});
}
