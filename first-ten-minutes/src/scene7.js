// Case 7 in the picture: the counting house, St. Brigid, the cellar of dreams, and
// who is there when. scene5.js explains what each export is for.
import {Carve,tint} from './carve.js';
import {createActor} from './cast.js';
import {meets} from './case.js';
import {sign} from './iron.js';
import {plans7,moved7} from './plans7.js';
import {buildKontor} from './kontor.js';
import {buildBrigid} from './brigid.js';
import {buildDreamCellar} from './dreamcellar.js';
import {createDrowned} from './drowned.js';
import {createWeave} from './weave.js';
import {shot} from './evidence3.js';
import {views as clues,buildTraces} from './evidence7.js';
const PI=Math.PI,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),turn=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
export const builders={kontor_thorne:buildKontor,waisenhaus:buildBrigid,traumkeller:buildDreamCellar};
export const views={webstuhl8:shot([13.9,1.65,9.7],[12,1.75,4.7],50),...clues};
// The words cover the right half, so whoever matters stands left of where the camera looks.
export const endings={
 c7_heir:[[9.9,1.62,9.4],[6.05,1.25,10.5],44],c7_wren:[[15.0,1.75,9.6],[22.6,1.0,6.2],50],
 c8_perfect:[[18,1.35,11.9],[19.45,.72,14.53],42],c8_good:[[12.9,1.7,13.6],[12,1.9,4.8],52],
 c8_early:[[6.6,1.62,11.8],[10,1.3,9.7],44],c8_piper:[[31.9,1.62,26.9],[35.2,1.3,30],46]
};
export const gates={
 drowned:[[16.4,1.6,12.2],[21.3,1.2,11.3],46],drownedwon:[[17.2,1.6,12.4],[20.8,.7,9.2],48],drownedlost:[[9.6,1.6,12],[15.6,1.4,10.2],50],
 weave:[[13.6,1.6,14.4],[12.7,1.5,10],48],weavewon:[[12.8,1.7,13.4],[12,2.1,5],52],weavelost:[[8.4,1.6,12],[3.4,1.3,12.2],48],
 wren:[[13.4,1.55,10.9],[12.96,1.35,7.3],42],wrenwon:[[13.7,1.6,11.2],[11.6,1.1,6.4],48],wrenlost:[[8.4,1.6,12],[3.4,1.3,12.2],48]
};
export const poses={erbe:'sit',nan_brigid:'sit'};
const spent=[10.1,8.3,.9],sacks=[8.0,4.55,.5];
const still={speed:0,stride:0,vision:0,look:0,talk:false,action:'idle',progress:.5,variant:0};
const add=(stage,w,id,at,yaw,shade=true)=>{const a=createActor(id);if(shade)stage.shade(a.root);a.root.position.set(at[0],0,at[1]);a.root.rotation.y=yaw;w.root.add(a.root);a.update(0,{...still,time:0});return a};
const creature=(stage,w,make,[x,z],yaw)=>{const g=make();g.root.position.set(x,.006,z);g.root.rotation.y=yaw;w.root.add(g.root);g.update(0,{kind:'rise',wind:.4,time:0,speed:0,stride:0,look:0});return g};
// Extra figures of the last pictures: ending -> place, who, where, turn, pose.
const guests={
 c7_heir:['kontor_thorne',['edmund','erbe',[5.7,11.2],1.0,'stand'],['constable','price_lamp',[6.6,12.0],.9]],
 c8_early:['waisenhaus',['matron','gouvernante',[9.4,8.2],.0],['officer','price_lamp',[10.3,8.5],-.5]],
 c8_perfect:['waisenhaus',['benji','benji',[20.02,14.4],-1.75,'sit']],
 c8_piper:['ashgrove',['jasper','rattenfaenger',[35.2,28.6],-1.4],['watch','price_lamp',[35.9,27.85],-1.5]]
};
// Once per place, after its people stand: more figures, things of this case.
export function setup(stage,id,world){
 const at=k=>plans7[id].at[k];
 if(id==='kontor_thorne'){
  stage.drowned=creature(stage,world,createDrowned,at('drowned'),-PI/2);stage.rivals.drowned=[stage.drowned];
 }else if(id==='traumkeller'){
  stage.weaver=creature(stage,world,createWeave,at('weave'),0);stage.rivals.weave=[stage.weaver];
  stage.wren=add(stage,world,'gouvernante',at('wren'),PI);stage.rivals.wren=[stage.wren];
  stage.sleeper=add(stage,world,'benji',sacks,sacks[2],false);stage.sleeper.root.position.y=.34;
 }else if(id==='ashgrove'){
  // The house has no more than a board and a small lamp. It was there before the case.
  const [x]=moved7.brigid_door,g=new Carve();sign(world.root,'ST. BRIGID',x,2.78,31.86,1.3,.3,PI,'','#1d2a2c');
  g.rod([x+.86,2.62,31.98],[x+.86,2.7,31.62],.016,0x1d282c,.6,6);g.rod([x+.86,2.35,31.98],[x+.86,2.66,31.7],.012,0x1d282c,.6,5);g.turn(x+.86,2.26,31.6,[[0,.03],[.02,.06],[.26,.085],[.28,.1],[.36,.02],[.4,0]],0x26343a,.6,6);g.turn(x+.86,2.29,31.6,[[0,.045],[.21,.075]],0xffb65c,2.6,6);
  stage.porch=g.make(stage.view.material,world.root,false);stage.porch.name='Lamp of St. Brigid';
 }else if(id!=='waisenhaus')return;
 for(const [end,[map,...list]] of Object.entries(guests))if(map===id)for(const [name,who,p,yaw,pose] of list){const a=add(stage,world,who,p,yaw);a.root.visible=false;(stage.guests??=[]).push({end,name,a,pose,map})}
 stage.view.adopt(world.root);
}
export function traces(id,world,material){if(['kontor_thorne','waisenhaus','ashgrove','traumkeller'].includes(id))return buildTraces(world,material)}
const point=(w,id)=>w.places.find(p=>p.id===id);
const block=(w,id,on)=>w.walk.away[on?'delete':'add'](id);
const put=({root},x,z,yaw)=>{root.position.set(x,root.position.y,z);root.rotation.y=yaw};
// Who is where right now, after every change of the story. keep: whoever is talking.
export function cast(stage,s,keep){
 const w=stage.view.worlds,done=k=>s.flags.includes(k),stands=(world,id)=>meets(s,point(world,id).visible_if);
 if(stage.seventh&&!stage.telling){for(const g of stage.guests||[])g.a.root.visible=false;stage.seventh=null}
 stage.telling=false;
 // Nan has carried her crate further along the quay, and still sits on it.
 if(w.docks?.ready){const here=stands(w.docks,'nan_brigid');if(here){stage.seat.visible=true;block(w.docks,'nan_crate',true)}}
 if(w.kontor_thorne?.ready){
  const g=stage.drowned,here=stands(w.kontor_thorne,'drowned'),[x,z]=plans7.kontor_thorne.at.drowned;g.root.visible=here;block(w.kontor_thorne,'drowned',here);if(here){g.root.position.set(x,.006,z)}
 }
 if(w.waisenhaus?.ready){const v=w.waisenhaus;v.awake?.(done('benji_found')||done('wren_arrested')&&s.ending8==='c8_good'?1:0)}
 if(w.traumkeller?.ready){
  const v=w.traumkeller,g=stage.weaver,here=stands(v,'weave'),[x,z]=plans7.traumkeller.at.weave;g.root.visible=here;block(v,'weave',here);if(here){g.root.position.set(x,.006,z);g.root.rotation.y=0}
  const a=stage.wren,beaten=done('wren_beaten'),[u,q]=plans7.traumkeller.at.wren;a.root.visible=done('case_78_showdown')&&!done('case_08_closed');block(v,'wren',a.root.visible&&!beaten);beaten?put(a,...spent):put(a,u,q,PI);stage.beaten=beaten;
  stage.sleeper.root.visible=!done('case_08_closed');
  if(!stage.seventh){v.burn?.(s.ending8==='c8_good'?1:0);v.cut?.(s.ending8==='c8_perfect'?1:0);v.net?.(0)}
 }
}
const kinds={heir:'c7_heir',quiet:'c7_wren',awake:'c8_perfect',fire:'c8_good',arrest:'c8_early',gone:'c8_piper'};
// The last pictures. case7.js calls stage.brigid(kind) after everybody has taken their place.
export const extend=stage=>{stage.brigid=kind=>{
 const id=kinds[kind],w=stage.view.worlds,hide=(...ids)=>{for(const k of ids)if(stage.actors[k])stage.actors[k].root.visible=false};stage.seventh={id,t:0};stage.telling=false;
 for(const g of stage.guests||[])g.a.root.visible=g.end===id;
 if(kind==='heir')hide('erbe');if(kind==='gone')hide('rattenfaenger');if(kind==='arrest'||kind==='quiet'||kind==='awake')hide('gouvernante');
 if(kind==='awake'){const [x,z]=[20.3,13.35],a=stage.actors.molly;a.root.visible=true;a.root.position.set(x,0,z);a.root.rotation.y=-1.2}
 if(kind==='awake'||kind==='quiet')w.waisenhaus.awake?.(kind==='awake'?1:0);
 if(kind==='fire'){stage.sleeper.root.visible=true;stage.wren.root.visible=false}
 stage.cutting=stage.burning=false;
}};
// Every frame, before drawing.
export function frame(stage,dt,t,s,mode,focus,vision){
 if(!stage.brigid)extend(stage);
 const w=stage.active,step=stage.snap?0:dt,gate=mode==='hound',p=stage.at,done=k=>s.flags.includes(k),near=(a,k,q=3)=>a+(k-a)*(1-Math.exp(-step*q));
 const seen=(g,from,to)=>{const o=g.root.position,d=Math.hypot(p.x-o.x,p.z-o.z);return {k:clamp((from-d)/(from-to)),to:Math.atan2(p.x-o.x,p.z-o.z)}};
 const tale=stage.seventh;if(tale){tale.t+=step;if(mode!=='ending'&&mode!=='fade'){for(const g of stage.guests||[])g.a.root.visible=false;const m=stage.actors.molly;if(m){const [x,z]=plans7.waisenhaus.at.molly;m.root.position.set(x,0,z)}stage.seventh=null}}
 for(const g of stage.guests||[])if(g.a.root.visible&&g.map===w.id)g.a.update(step,{...still,time:t+g.a.root.position.x,pose:g.pose,look:g.name==='benji'?-.3+.1*Math.sin(t*.6):.05*Math.sin(t*.7)});
 if(w.id==='kontor_thorne'){
  const g=stage.drowned;if(g.root.visible){const {k,to}=seen(g,8,3);g.root.rotation.y+=turn(g.root.rotation.y,k>.1||gate?to:-PI/2)*(1-Math.exp(-step*1.6));g.update(step,{kind:'rise',wind:gate?1:.25+.6*k,time:t,speed:0,stride:0,look:0})}
 }
 if(w.id==='waisenhaus'){
  const open=done('case_78_showdown')?1:0;stage.cellar=stage.snap?open:near(stage.cellar??open,open);w.cellar?.(stage.cellar);
 }
 if(w.id==='traumkeller'){
  const g=stage.weaver,a=stage.wren,talk=mode==='talk'&&focus==='webstuhl8',over=done('case_08_closed');
  if(g.root.visible){const {k,to}=seen(g,6.5,3);g.root.rotation.y+=turn(g.root.rotation.y,k>.1||gate?to:0)*(1-Math.exp(-step*1.4));g.update(step,{kind:'rise',wind:gate?1:.3+.6*k,time:t,speed:0,stride:0,look:0})}
  if(a.root.visible){const ready=gate&&focus==='wren';if(ready)a.root.rotation.y+=turn(a.root.rotation.y,seen(a,9,2).to)*(1-Math.exp(-step*4));a.web?.(0);a.update(step,{...still,time:t,action:ready?'ready':'idle',pose:stage.beaten?'kneel':ready?undefined:'weave'})}
  if(stage.sleeper.root.visible)stage.sleeper.update(step,{...still,time:t,pose:'sleep'});
  const pulse=.5+.5*Math.sin(t*1.25);
  w.glow?.(over?s.ending8==='c8_good'?.05:.1:(done('wren_beaten')?.4:.72)+.22*pulse);w.weave?.(over||done('wren_beaten')?0:done('traumfaden_defeated')?1:.6);
  // The last choice: thread by thread, or all at once.
  if(!talk&&!tale)stage.cutting=stage.burning=false;
  if(talk){stage.severed=stage.cutting?Math.min(1,(stage.severed||0)+step*.12):0;stage.fire=stage.burning?Math.min(.55,(stage.fire||0)+step*.14):0;w.cut?.(stage.severed);w.burn?.(stage.fire)}
  else if(tale?.id==='c8_good')w.burn?.(clamp(.5+tale.t*.05));
 }
}
// What moves around a fight: nobody else stands in the way.
export function around(stage,kind,dt,t,s){
 const {away}=stage.active.walk;if(!stage.rivals[kind]||!['drowned','weave','wren'].includes(kind))return;away.add(kind);
 const w=stage.active;if(w.id!=='traumkeller')return;
 w.weave?.(1);w.glow?.(.8+.2*Math.sin(t*1.25));stage.sleeper.update(dt,{...still,time:t,pose:'sleep'});
 // While her threads fight for her, she sits at the loom and does not even turn round.
 if(kind==='weave')stage.wren.update(dt,{...still,time:t,pose:'weave'});
}
