// The side jobs in the picture: who stands where while a job runs, and the two
// opponents. scene5.js explains what each export is for.
import {createActor} from './cast.js';
import {createGasghost} from './gasghost.js';
import {extraSide,rivalsSide} from './plans-side.js';
import {places,views as clues,buildTraces} from './evidence-side.js';
const PI=Math.PI,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export const builders={},endings={},poses={wren_zelle:'sit'},booths={wren_zelle:[8.9,1.34,15.05]};
export const views={...clues};
export const gates={
 schlotgeist:[[7.2,1.6,15.6],[3.1,1.3,13.7],44],schlotgeistwon:[[6.4,1.5,16.6],[2.6,.9,14.3],46],schlotgeistlost:[[7.4,1.5,18.4],[3,1.2,14.6],50],
 kanalgeist:[[26.4,1.65,7.5],[30.9,1.25,8.3],46],kanalgeistwon:[[32.3,1.6,7.9],[37.6,.95,6.3],46],kanalgeistlost:[[4.6,1.5,8.4],[12,1.4,7],50]
};
// Orrin has dragged himself behind the stack of pipes, the wall in his back.
const lies=[36.6,5.3,-.25];
// Enoch Bell has the wet cushion on the box of the cab to himself. The seat is
// higher than a chair, so he is lifted.
const waits=[21.27,13.21,-1.29],seat=.7;
const still={speed:0,stride:0,vision:0,look:0,talk:false,action:'idle',progress:.5,variant:0};
const active=(s,k)=>s.quests[k]==='active',has=(s,k)=>s.flags.includes(k);
const add=(stage,w,id,[x,z,yaw],shade=true)=>{const a=createActor(id);if(shade)stage.shade(a.root);a.root.position.set(x,0,z);a.root.rotation.y=yaw;a.root.visible=false;w.root.add(a.root);a.update(0,{...still,time:0});return a};
// Once per place, after its people stand: more figures, things of this case.
export function setup(stage,id,world){
 if(id==='giesserei'){
  const g=stage.shift=createGasghost('soot'),[x,z]=rivalsSide.schlotgeist.at;g.root.position.set(x-2,.006,z);g.root.rotation.y=PI/2;g.root.visible=false;world.root.add(g.root);g.update(0,{kind:'rise',wind:.4,time:0});stage.rivals.schlotgeist=[g];
 }else if(id==='gaskanaele'){
  // The same creature as at the front of the main. It has only moved on.
  stage.rivals.kanalgeist=[stage.vapour];stage.orrin=add(stage,world,'orrin',lies);
 }else if(id==='nordtor'){
  stage.enoch=add(stage,world,'enoch',waits,false);stage.enoch.root.position.y=seat;stage.fare=0;
 }else return;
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
}
// Every frame, before drawing.
export function frame(stage,dt,t,s,mode,focus,vision){
 const w=stage.active,step=stage.snap?0:dt,p=stage.at;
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
  const g=stage.shift,on=mode==='hound'&&focus==='schlotgeist';if(on){if(!g.root.visible)stage.dust=0;stage.dust=stage.snap?1:Math.min(1,stage.dust+dt*.4);const [x,,z]=places.door;g.root.position.set(x+1.05,.006,z+.05);g.root.rotation.y=1.2;g.update(step,{kind:'rise',wind:stage.dust,time:t,speed:0,stride:0,look:0})}
  if(mode!=='fight')g.root.visible=on;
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
 for(const a of stage.active.npcs)if(a.actor.root.visible)a.actor.update(dt,{...still,time:t+a.x*.73,pose:a.pose});
}
