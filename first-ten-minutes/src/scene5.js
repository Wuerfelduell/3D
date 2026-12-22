// Case 5 in the picture: new places, things to see up close, and who appears when.
// builders: place id -> function(material) that returns a world.
// views: close-ups, endings: pictures of the endings, gates: before and after a fight,
// all as [[eye], [target], field of view]. poses: people who don't stand.
import {Carve} from './carve.js';
import {createActor} from './cast.js';
import {meets} from './case.js';
import {crate} from './iron.js';
import {plans5} from './plans5.js';
import {buildFoundry} from './foundry.js';
import {buildVault} from './vault.js';
import {buildHouse} from './house-vey.js';
import {createAngel} from './angel.js';
import {createEater} from './eater.js';
import {shot} from './evidence3.js';
import {views as clues,buildTraces} from './evidence5.js';
const PI=Math.PI,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),turn=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
export const builders={giesserei:buildFoundry,haus_vey:buildHouse,resonanzkammer:buildVault};
export const views={lilian_echo:shot([17.8,1.34,7.3],[19.66,.72,4.95],38),...clues};
export const endings={
 c5_perfect:[[15.4,1.7,11],[14.32,1.7,4.79],50],c5_good:[[15.2,1.65,10.4],[14.52,1.3,4.31],50],
 c5_early:[[13.4,1.7,16.8],[16.3,2.3,4.89],50],c5_rust:[[9.3,1.6,13.2],[15.45,2.2,6.03],50]
};
const wakes=[[26.3,1.65,17.7],[23.4,.9,13],50];
export const gates={
 guard:[[10.9,1.65,15.8],[9.05,1.35,13.25],42],guardwon:[[11,1.55,15.2],[7.9,.85,12.9],44],guardlost:[[13.4,1.5,17.4],[9.2,1.4,11],50],
 eater:[[15.4,1.6,11.9],[19.16,1.3,10.8],44],eaterwon:[[17.2,1.5,9.9],[21.58,1,6.85],44],eaterlost:[[15.2,1.5,12.4],[19.6,1.2,6.6],50],
 angel:[[14.8,1.6,16.6],[13.96,1.65,11.77],48],angelwon:[[14.6,1.95,18.1],[19.04,.45,16.6],46],angellost:wakes,
 miriam:[[14.2,1.6,10.9],[13.5,1.42,7.62],40],miriamwon:[[13.9,1.5,11],[12.8,1,7.24],46],miriamlost:wakes
};
export const poses={kind_streuner:'sit'};
// Where the warder sinks down, and Miriam in front of her bell.
const wreck=[[18.6,.006,15.9],-1.035],kneels=[7.7,12.9,1.1],spent=[11.4,7.7,1.5];
const still={speed:0,stride:0,vision:0,look:0,talk:false,action:'idle',progress:.5,variant:0};
const add=(stage,w,id,at,yaw,shade=true)=>{const a=createActor(id);if(shade)stage.shade(a.root);a.root.position.set(at[0],0,at[1]);a.root.rotation.y=yaw;w.root.add(a.root);a.update(0,{...still,time:0});return a};
const creature=(stage,w,make,[x,z],yaw)=>{const g=make();g.root.position.set(x,.006,z);g.root.rotation.y=yaw;w.root.add(g.root);g.update(0,{kind:'rise',wind:.4,time:0,speed:0,stride:0,look:0});return g};
// Once per place, after its people stand: more figures, things of this case.
export function setup(stage,id,world){
 const at=k=>plans5[id].at[k];
 if(id==='giesserei'){
  stage.warder=add(stage,world,'chorwaechter',at('guard'),.6);stage.rivals.guard=[stage.warder];
 }else if(id==='haus_vey'){
  stage.eater=creature(stage,world,createEater,at('eater'),-PI/2);stage.rivals.eater=[stage.eater];
  const [x,z]=at('lilian_echo');stage.lilian=add(stage,world,'lilian_echo',[x,z],-1.05,false);stage.lilian.fade?.(0);stage.shimmer=0;
 }else if(id==='resonanzkammer'){
  stage.angel=creature(stage,world,createAngel,at('angel'),0);stage.rivals.angel=[stage.angel];
  stage.vey=add(stage,world,'miriam_bell',at('miriam'),0);stage.rivals.miriam=[stage.vey];stage.vault=kind=>finish(stage,kind);
 }else if(id==='docks'){
  // What Nan sits on. It is only there while she is.
  const g=new Carve();crate(g,50.56,0,12.3,.46,.12);stage.seat=g.make(stage.view.material,world.root);stage.seat.name='Nan’s crate';
 }else return;
 stage.view.adopt(world.root);
}
// Returns (state, vision, time, dt, reading) => {} for a place, or nothing.
export function traces(id,world,material){if(['giesserei','haus_vey','ashgrove','docks'].includes(id))return buildTraces(world,material)}
const point=(w,id)=>w.places.find(p=>p.id===id);
const block=(w,id,on)=>w.walk.away[on?'delete':'add'](id);
const put=({root},x,z,yaw)=>{root.position.set(x,root.position.y,z);root.rotation.y=yaw};
// Who is where right now, after every change of the story. keep: whoever is talking.
export function cast(stage,s,keep){
 const w=stage.view.worlds,done=k=>s.flags.includes(k),stands=(world,id)=>meets(s,point(world,id).visible_if),active=s.quests.case_05==='active',closed=done('case_05_closed');
 if(w.ashgrove?.ready){const on=done('briefed_05')&&!closed;block(w.ashgrove,'washing',on);block(w.ashgrove,'easel',on)}
 if(w.docks?.ready){stage.seat.visible=active;for(const id of ['nan_crate','brushes'])block(w.docks,id,active)}
 if(w.giesserei?.ready){
  const a=stage.warder,here=stands(w.giesserei,'guard'),beaten=done('chorwaechter_defeated')&&active;a.root.visible=here||beaten;block(w.giesserei,'guard',here);
  const [x,z]=plans5.giesserei.at.guard;beaten?put(a,...kneels):put(a,x,z,.6);
 }
 if(w.haus_vey?.ready){
  const g=stage.eater,here=stands(w.haus_vey,'eater'),[x,z]=plans5.haus_vey.at.eater;g.root.visible=here;block(w.haus_vey,'eater',here);if(here)g.root.position.set(x,.006,z);
 }
 if(w.resonanzkammer?.ready){
  const v=w.resonanzkammer,g=stage.angel,here=stands(v,'angel'),[x,z]=plans5.resonanzkammer.at.angel;g.root.visible=here;block(v,'angel',here);if(here){g.root.position.set(x,.006,z);g.root.rotation.y=0}
  // Beaten, she stays where she was dragged: in two halves beside the ring.
  const lies=stage.wreck=done('bronzeengel_defeated');block(v,'wreck',lies);if(lies){g.root.visible=true;g.root.position.set(...wreck[0]);g.root.rotation.y=wreck[1]}
  const a=stage.vey,beaten=done('vey_beaten'),[u,q]=plans5.resonanzkammer.at.miriam;a.root.visible=done('case_05_showdown')&&(!closed||s.ending5==='c5_perfect');block(v,'miriam',a.root.visible&&!beaten);
  beaten?put(a,...spent):put(a,u,q,0);stage.kneeling=beaten;
  if(!stage.told){v.crack?.(closed&&done('case_05_showdown')?1:0);v.fall?.(closed&&s.ending5==='c5_good'?1:0);v.free?.(closed&&s.ending5==='c5_perfect'?1:0)}
 }
}
// The last pictures: the bell bursts and lets the voices go, it lies in pieces, or it rings and nobody was there.
function finish(stage,kind){
 const w=stage.view.worlds.resonanzkammer;stage.told={kind,t:0};stage.cracking=false;stage.angel.root.visible=!!stage.wreck;
 const a=stage.vey;a.root.visible=kind==='perfect';put(a,...spent);stage.kneeling=true;
 w.crack(kind==='rung'?0:1);w.fall?.(kind==='broken'?1:0);w.free?.(0);w.eye(kind==='rung'?1:.15);
}
// Every frame, before drawing.
export function frame(stage,dt,t,s,mode,focus,vision){
 const w=stage.active,step=stage.snap?0:dt,done=k=>s.flags.includes(k),gate=mode==='hound',p=stage.at,near=(a,k)=>a+(k-a)*(1-Math.exp(-step*3));
 const seen=(g,from,to)=>{const o=g.root.position,d=Math.hypot(p.x-o.x,p.z-o.z);return {d,k:clamp((from-d)/(from-to)),to:Math.atan2(p.x-o.x,p.z-o.z)}};
 if(w.id==='giesserei'){
  const open=done('case_05_showdown')?1:0;stage.hatch=stage.snap?open:near(stage.hatch??open,open);w.hatch?.(stage.hatch);
  const a=stage.warder;if(a.root.visible){const beaten=done('chorwaechter_defeated');a.update(step,{...still,time:t+1.3,action:gate?'ready':'idle',pose:beaten?'kneel':gate?undefined:'sing',talk:false})}
 }
 if(w.id==='haus_vey'){
  const g=stage.eater;if(g.root.visible){
   const {k,to}=seen(g,7,2.6);g.root.rotation.y+=turn(g.root.rotation.y,to)*(1-Math.exp(-step*2.4));
   g.update(step,{kind:'rise',wind:.3+.6*(gate?1:k)+.03*Math.sin(t*.9),time:t,speed:0,stride:0,look:0,hide:0});
  }
  // Lilian is only there for those who can see her, and for as long as she wants.
  const a=stage.lilian,talking=mode==='talk'&&focus==='lilian_echo',gone=stage.leaving||done('lilian_promise')&&!talking;if(!talking&&stage.leaving)stage.leaving=false;
  const want=gone||!s.quests.case_05||gate||mode==='won'?0:talking?1:stage.vision;stage.shimmer=stage.snap?want:stage.shimmer+(want-stage.shimmer)*(1-Math.exp(-step*(gone?1.1:4)));
  a.root.visible=stage.shimmer>.02;a.fade?.(stage.shimmer);if(a.root.visible)a.update(step,{...still,time:t,pose:'sit',look:.12*Math.sin(t*.5)});
 }
 if(w.id==='resonanzkammer'){
  const g=stage.angel,o=stage.told;
  if(o&&mode!=='ending'){stage.told=null;w.ring(0);w.eye(.3)}
  if(stage.wreck)g.update(step,{kind:'down',wind:1,ash:1,time:t,speed:0,stride:0,look:0});
  else if(g.root.visible){const {k,to}=seen(g,6,3.2);g.root.rotation.y+=turn(g.root.rotation.y,gate||k>.4?to:0)*(1-Math.exp(-step*1.4));g.update(step,{kind:'rise',wind:gate?1:.35+.5*k,time:t,speed:0,stride:0,look:0})}
  const a=stage.vey;if(a.root.visible)a.update(step,{...still,time:t,action:gate&&focus==='miriam'?'ready':'idle',pose:stage.kneeling?'kneel':gate&&focus==='miriam'?undefined:'sing'});
  if(mode==='talk'&&focus==='glocke5'){stage.burst=stage.cracking?(stage.burst||0)+step:0;if(stage.cracking){w.crack(1);w.ring(Math.max(0,.35-stage.burst*.1))}}
  else if(o){
   o.t+=step;
   if(o.kind==='perfect'){w.free(clamp(o.t/9));w.ring(.25*Math.exp(-o.t*.3));w.eye(.9*(1-clamp(o.t/8)))}
   else if(o.kind==='rung'){w.ring(1);w.eye(.7+.3*Math.sin(t*2.6))}
  }else{const down=done('vey_beaten')?.25:done('bronzeengel_defeated')?.8:.5;w.eye(down+.12*Math.sin(t*1.4));w.ring(0)}
 }
}
// What moves around a fight: nobody else stands in the way.
export function around(stage,kind,dt,t,s){
 const {away}=stage.active.walk;if(!stage.rivals[kind])return;away.add(kind);
 if(kind==='eater')stage.lilian.root.visible=false;
 // Miriam conducts her angel.
 if(kind==='angel')stage.vey.update(dt,{...still,time:t,pose:'sing'});
 for(const a of stage.active.npcs)if(a.actor.root.visible)a.actor.update(dt,{...still,time:t+a.x*.73,pose:a.pose});
}
