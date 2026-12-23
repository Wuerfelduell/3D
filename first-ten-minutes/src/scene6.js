// Case 6 in the picture: new places, things to see up close, and who appears when.
// builders: place id -> function(material) that returns a world.
// views: close-ups, endings: pictures of the endings, gates: before and after a fight,
// all as [[eye], [target], field of view]. poses: people who don't stand.
import {createActor} from './cast.js';
import {meets} from './case.js';
import {plans6} from './plans6.js';
import {buildBallroom} from './ballroom.js';
import {buildStudio} from './studio.js';
import {buildMirrors} from './mirrors.js';
import {createSlime} from './slime.js';
import {asShadow,asNegative} from './shades.js';
import {Borrowed} from './borrowed.js';
import {views as clues,buildTraces} from './evidence6.js';
const PI=Math.PI,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),turn=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
export const builders={ballsaal:buildBallroom,atelier:buildStudio,spiegelkabinett:buildMirrors};
export const views={...clues};
export const endings={
 c6_perfect:[[16.6,2.5,10.2],[12.9,.75,5.1],50],c6_good:[[16.6,2.5,10.2],[12.9,.75,5.1],50],
 c6_early:[[10.5,1.42,12.3],[12.68,1.02,10.79],38],c6_seer:[[8,1.5,20.7],[5.8,1.3,19.01],38]
};
export const gates={
 abzug:[[22.7,1.65,15],[26.23,1.15,13.04],44],abzugwon:[[24.2,1.55,15.4],[22,.55,18.9],42],abzuglost:[[17.2,1.5,16.6],[20.8,1.2,14.2],48],
 negativ:[[18.9,1.6,10.6],[22.47,1.25,9.21],44],negativwon:[[19.9,1.55,8.2],[16.9,1.15,9.8],44],negativlost:[[19.9,1.5,11.4],[16.9,1.1,9.5],48],
 slime:[[17.9,1.7,21.6],[22.36,.75,19.93],44],slimewon:[[18.9,1.75,21.7],[22.68,.25,20.01],46],slimelost:[[19.6,1.5,22.4],[16.9,1.1,20.2],48],
 guest:[[13.3,1.6,10.6],[15.71,1.35,7.26],42],guestwon:[[15.4,1.5,10.3],[13.72,.95,6.16],44],guestlost:[[21.4,1.6,19.8],[24.3,1.6,23.6],50]
};
export const poses={mews:'sit',ashcombe:'sit'};
// Where Lucan sinks down between his mirrors.
const spent=[12.7,6.5,1.1];
// Beaten, the shadow of the officer lies below a chair at the south wall and waits for him.
const below=[22.7,17.9,.2];
const still={speed:0,stride:0,vision:0,look:0,talk:false,action:'idle',progress:.5,variant:0};
const add=(stage,w,a,at,yaw,shade=true)=>{if(shade)stage.shade(a.root);a.root.position.set(at[0],0,at[1]);a.root.rotation.y=yaw;w.root.add(a.root);a.update(0,{...still,time:0});return a};
// Once per place, after its people stand: more figures, things of this case.
export function setup(stage,id,world){
 const at=k=>plans6[id].at[k];
 if(id==='ballsaal'){
  stage.dark=add(stage,world,asShadow(createActor('offizier')),at('abzug'),-1.2,false);stage.rivals.abzug=[stage.dark];
 }else if(id==='atelier'){
  stage.white=add(stage,world,asNegative(createActor('fotografin')),at('negativ'),-1.4,false);stage.rivals.negativ=[stage.white];
 }else if(id==='spiegelkabinett'){
  const g=stage.slime=createSlime(),[x,z]=at('slime');g.root.position.set(x,.006,z);g.root.rotation.y=-PI/2;world.root.add(g.root);g.update(0,{kind:'rise',wind:0,time:0,speed:0,stride:0,look:0});stage.rivals.slime=[g];
  stage.lucan=add(stage,world,createActor('mews'),at('guest'),0);stage.rivals.guest=[stage.lucan];
  // Every mirror that breaks sets one of the twelve free. When all of them break, one shadow does not find its way: Lady Ashcombe's.
  const b=stage.borrowed=new Borrowed(world.root),{smash,wreck}=world;world.smash=i=>{smash(i);b.free(i)};world.wreck=k=>{wreck(k);if(k)for(let i=0;i<11;i++)b.free(i,.4+i*.8)};stage.cabinet=kind=>finish(stage,kind);
 }else return;
 stage.view.adopt(world.root);
}
// Returns (state, vision, time, dt, reading) => {} for a place, or nothing.
export function traces(id,world,material){if(plans6[id])return buildTraces(world,material)}
const point=(w,id)=>w.places.find(p=>p.id===id);
const block=(w,id,on)=>w.walk.away[on?'delete':'add'](id);
const put=({root},x,z,yaw)=>{root.position.set(x,root.position.y,z);root.rotation.y=yaw};
// Who is where right now, after every change of the story. keep: whoever is talking.
export function cast(stage,s,keep){
 const w=stage.view.worlds,done=k=>s.flags.includes(k),stands=(world,id)=>meets(s,point(world,id).visible_if),closed=done('case_06_closed');
 if(w.ballsaal?.ready){const here=stands(w.ballsaal,'abzug'),[x,z]=plans6.ballsaal.at.abzug,rests=stage.waits=done('schattenabzug_defeated')&&!closed;stage.dark.root.visible=here||rests;block(w.ballsaal,'abzug',here);if(here)put(stage.dark,x,z,stage.dark.root.rotation.y);if(rests)put(stage.dark,...below)}
 if(w.atelier?.ready){const here=stage.white.root.visible=stands(w.atelier,'negativ'),[x,z]=plans6.atelier.at.negativ;block(w.atelier,'negativ',here);if(here)put(stage.white,x,z,stage.white.root.rotation.y)}
 if(w.spiegelkabinett?.ready){
  const v=w.spiegelkabinett,g=stage.slime,here=stands(v,'slime'),[x,z]=plans6.spiegelkabinett.at.slime;stage.drained=done('silberbad_schleim_defeated');g.root.visible=here||stage.drained;block(v,'slime',here);if(here)g.root.position.set(x,.006,z);
  const a=stage.lucan,beaten=stage.kneels=done('mews_beaten'),[u,q]=plans6.spiegelkabinett.at.guest;a.root.visible=done('case_06_showdown')&&!closed;block(v,'guest',a.root.visible&&!beaten);
  beaten?put(a,...spent):put(a,u,q,0);
  stage.borrowed.set(a.root.visible?beaten?'down':'on':'gone');
  if(!stage.shown){stage.silver=closed&&s.ending6==='c6_perfect'?1:0;v.pour(stage.silver);v.wreck(closed&&s.ending6==='c6_good'?1:0)}
 }
}
// The last pictures: the silver runs back and lets the shadows go, the glass lies in pieces,
// he smiles while they take him along, or an old woman is taken who had nothing to do with it.
function finish(stage,kind){
 stage.shown={kind,t:0};stage.pouring=stage.smashing=false;const w=stage.view.worlds.spiegelkabinett;if(kind!=='perfect'&&kind!=='broken')return;
 stage.lucan.root.visible=true;put(stage.lucan,...spent);stage.kneels=true;stage.borrowed.set('down',true);w.wreck(kind==='broken'?1:0);w.pour(stage.silver=kind==='perfect'?.12:0);
}
// Every frame, before drawing.
export function frame(stage,dt,t,s,mode,focus,vision){
 const w=stage.active,step=stage.snap?0:dt,gate=mode==='hound',p=stage.at;
 const seen=(g,from,to)=>{const o=g.root.position,d=Math.hypot(p.x-o.x,p.z-o.z);return {d,k:clamp((from-d)/(from-to)),to:Math.atan2(p.x-o.x,p.z-o.z)}};
 const face=(g,to,rate)=>{g.root.rotation.y+=turn(g.root.rotation.y,to)*(1-Math.exp(-step*rate))};
 if(w.id==='ballsaal'&&stage.dark.root.visible){
  // It lies on the boards like any other shadow, until somebody comes near who has one himself.
  const a=stage.dark,{k,to}=stage.waits?{k:0}:seen(a,6.5,3.6),up=stage.waits?0:gate?1:k;stage.risen=stage.snap?up:stage.risen+(up-stage.risen)*(1-Math.exp(-step*(gate?5:2.4)));
  if(k>0)face(a,to,2.2);a.sink?.(1-stage.risen);a.update(step,{...still,time:t,action:gate?'ready':'idle'});
 }
 if(w.id==='atelier'&&stage.white.root.visible){
  // A picture that is not fixed yet: it comes and goes.
  const a=stage.white,{k,to}=seen(a,6,3),want=gate?1:.3+.5*k+.2*Math.sin(t*1.7)*Math.sin(t*.63);stage.plain=stage.snap?want:(stage.plain??want)+(want-(stage.plain??want))*(1-Math.exp(-step*5));
  if(k>0)face(a,to,2);a.fade?.(stage.plain);a.update(step,{...still,time:t+2.1,action:gate?'ready':'idle'});
 }
 if(w.id==='spiegelkabinett'){
  const g=stage.slime,a=stage.lucan,o=stage.shown;
  if(o&&mode!=='ending'){stage.shown=null;stage.cast(s)}
  if(g.root.visible){
   if(stage.drained)g.update(step,{kind:'down',wind:1,ash:1,time:t,speed:0,stride:0,look:0});
   else{const {k,to}=seen(g,6,3.2);if(k>0)face(g,to,1.4);const up=gate?1:.42*k;stage.swell=stage.snap?up:(stage.swell||0)+(up-(stage.swell||0))*(1-Math.exp(-step*2.2));g.update(step,{kind:'rise',wind:stage.swell,time:t,speed:0,stride:0,look:0})}
  }
  if(a.root.visible){const {to}=seen(a,9,4);if(!stage.kneels)face(a,gate||mode==='play'?to:0,2.4);a.update(step,{...still,time:t+.7,action:gate&&focus==='guest'?'ready':'idle',pose:stage.kneels?'kneel':undefined})}
  // The silver is on its way back, or the glass breaks, while you still stand there.
  if(mode==='talk'&&focus==='kabinett6'){
   if(stage.pouring){stage.silver=Math.min(1,(stage.silver||0)+step/9);w.pour(stage.silver)}
   if(stage.smashing)w.wreck(1);
  }else if(!o)stage.pouring=stage.smashing=false;
  if(o){o.t+=step;if(o.kind==='perfect'){stage.silver=clamp(.12+o.t/8);w.pour(stage.silver)}}
  const at=a.root.position;stage.borrowed.update(step,t,at.x,at.z,true,o?.kind==='perfect'?o.t/15:mode==='talk'&&stage.pouring?stage.silver*.5:0);
  const {d}=a.root.visible?seen(a,9,4):{d:9};w.glass(o?.kind==='perfect'?.9*(1-clamp(o.t/8)):stage.kneels?.12:a.root.visible?.45+.4*clamp((9-d)/5):.25+.1*Math.sin(t*.4)+.25*vision);
 }
}
// What moves around a fight: nobody else stands in the way.
export function around(stage,kind,dt,t,s){
 const {away}=stage.active.walk;if(!stage.rivals[kind]||!plans6[stage.active.id])return;away.add(kind);
 if(kind==='guest'&&stage.drained)stage.slime.update(dt,{kind:'down',wind:1,ash:1,time:t,speed:0,stride:0,look:0});
 if(kind==='guest'){const {root}=stage.lucan;stage.borrowed.set('on');stage.borrowed.update(dt,t,root.position.x,root.position.z,root.visible)}
 for(const a of stage.active.npcs)if(a.actor.root.visible)a.actor.update(dt,{...still,time:t+a.x*.73,pose:a.pose});
}
