// Case 9 in the picture: the star over the city, the dome at night, the cells, the
// crater hill and the goods yard. scene5.js explains what each export is for.
import * as T from 'three';
import {createActor} from './cast.js';
import {meets} from './case.js';
import {plans9} from './plans9.js';
import {buildDome,stolen,lightsHome} from './dome.js';
import {buildCells,cellAt} from './cells.js';
import {buildCrater} from './crater.js';
import {buildGoodsYard} from './goodsyard.js';
import {createStar,createStarlight} from './starlight.js';
import {shot} from './evidence3.js';
import {views as clues,buildTraces} from './evidence9.js';
const PI=Math.PI,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),turn=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a)),near=(a,b,q,dt)=>a+(b-a)*(1-Math.exp(-dt*q));
export const builders={kuppel:buildDome,zellen:buildCells,krater:buildCrater,gueterbahnhof:buildGoodsYard};
export const views={sternspiegel9:shot([12.7,1.62,9.1],[11,1.85,5.2],50),nachtzug:shot([12.2,1.7,11.6],[15.6,1.8,6.4],52),...clues};
// The words cover the right half, so whatever matters stands left of where the camera looks.
export const endings={
 c9_perfect:[[13.2,1.7,27.4],[25.2,7.7,9],56],c9_good:[[13.2,1.7,27.4],[25.6,7.6,9],56],
 c9_early:[[12.3,1.65,15.8],[13.0,1.35,6],52],c9_vey:[[16.2,1.6,8.8],[18.6,1.2,5.3],46]
};
export const gates={
 sternlicht:[[12.9,1.6,15.6],[11.9,1.45,10.6],46],sternlichtwon:[[12.6,1.65,14.8],[12.3,1.9,5.6],52],sternlichtlost:[[14.0,1.5,17.4],[12.4,2.4,6.5],54],
 starling:[[12.5,1.58,12.2],[11.75,1.4,8.2],40],starlingwon:[[12.4,1.5,12],[11.8,1.25,8.2],42],starlinglost:[[14.0,1.5,17.4],[12.4,2.4,6.5],54],
 halbgott:[[12.4,1.2,12.4],[11.9,1.55,8.4],44],halbgottwon:[[12.8,1.6,12.8],[12.1,1.5,6],50],halbgottlost:[[10.6,.42,12.8],[11.7,2.1,7.6],58]
};
export const poses={zelle_felix:'cell',zelle_mews:'cell',zelle_wren:'cell',zelle_vey:'cell'};
const still={speed:0,stride:0,vision:0,look:0,talk:false,action:'idle',progress:.5,variant:0};
const add=(stage,w,id,at,yaw)=>{const a=createActor(id);stage.shade(a.root);a.root.position.set(at[0],0,at[1]);a.root.rotation.y=yaw;w.root.add(a.root);a.update(0,{...still,time:0});return a};
// The star as it stands over places that were there before: position, size. Low in the east,
// where the street, the gate and the water leave the sky open for whoever arrives. It comes
// closer with every clue that has to do with it.
const skies={ashgrove:[[218,49,50],25],nordtor:[[225,51,16],26],docks:[[218,51,69],27]},signs=['sternkarte9','bram9','ada_plate','price_letters','marlowe_letters'];
const guests={c9_vey:['zellen',['price','price_lamp',[16.8,7.05],.45]]};
// Once per place, after its people stand: more figures, things of this case.
export function setup(stage,id,world){
 const at=k=>plans9[id].at[k];
 if(id==='kuppel'){
  const g=stage.starlight=createStarlight(),[x,z]=at('sternlicht');g.root.position.set(x,.006,z);world.root.add(g.root);g.update(0,{kind:'rise',wind:.4,time:0,speed:0,stride:0,look:0});stage.rivals.sternlicht=[g];
  stage.professor=add(stage,world,'starling',at('starling'),PI);stage.rivals.starling=[stage.professor];
  stage.demigod=add(stage,world,'halbgott',at('halbgott'),0);stage.rivals.halbgott=[stage.demigod];
 }else if(id==='zellen'){for(const a of world.npcs)a.actor.root.traverse(o=>{o.castShadow=false})
 }else if(id==='krater'){stage.homeward=lightsHome();world.root.add(stage.homeward.root)}
 else if(skies[id]){const [p,size]=skies[id],star=createStar({size,glow:1});star.root.position.set(...p);star.root.visible=false;world.root.add(star.root);(stage.noon??={})[id]=star}
 for(const [end,[map,...list]] of Object.entries(guests))if(map===id)for(const [name,who,p,yaw,pose] of list){const a=add(stage,world,who,p,yaw);a.root.visible=false;(stage.strangers??=[]).push({end,name,a,pose,map})}
 if(plans9[id]||skies[id])stage.view.adopt(world.root);
}
export function traces(id,world,material){if(['sternwarte','krater','gueterbahnhof'].includes(id))return buildTraces(world,material)}
const point=(w,id)=>w.places.find(p=>p.id===id);
const block=(w,id,on)=>w.walk.away[on?'delete':'add'](id);
// Who is where right now, after every change of the story. keep: whoever is talking.
export function cast(stage,s,keep){
 const w=stage.view.worlds,done=k=>s.flags.includes(k),begun=done('briefed_09'),over=done('case_09_closed'),stands=(world,id)=>meets(s,point(world,id).visible_if);
 if(stage.ninth&&!stage.pictured){for(const g of stage.strangers||[])g.a.root.visible=false;stage.ninth=null}
 stage.pictured=false;
 for(const [id,star] of Object.entries(stage.noon||{})){const near=signs.filter(k=>s.clues.includes(k)).length/signs.length;star.set({size:skies[id][1]*(.75+.55*near),close:.4*near});star.root.visible=begun&&!over}
 if(w.sternwarte?.ready){w.sternwarte.after?.(begun?1:0);block(w.sternwarte,'later',begun)}
 if(w.kuppel?.ready){
  const v=w.kuppel;for(const [k,g] of [['sternlicht',stage.starlight],['starling',stage.professor],['halbgott',stage.demigod]]){
   const here=stands(v,k),[x,z]=plans9.kuppel.at[k];g.root.visible=here;block(v,k,here);if(here)g.root.position.set(x,k==='sternlicht'?.006:0,z);
  }
  if(!stage.ninth){v.empty(0);v.shatter(0);v.mirror(0);v.star(done('starling_phase1')?.95:.7);v.pool(done('sternlicht_defeated')?0:1);v.lights(done('starling_phase1')?0:5)}
 }
 if(w.krater?.ready&&!stage.ninth){const v=w.krater;v.daybreak(0);v.burst(0);v.night(done('case_09_showdown')?1:0);
  // Whoever comes through the gate looks up at the star first.
  if(stage.active===v&&stage.snap&&stage.at.z>28)stage.pitch=done('case_09_showdown')?-.2:-.05;
  stage.homeward.set(0);tone(stage,v)}
 // Whatever was said can change the story in the middle of a talk. The bars stay open then.
 if(w.zellen?.ready&&!(stage.barred>=0))w.zellen.open(-1);
 if(w.gueterbahnhof?.ready)block(w.gueterbahnhof,'ticket',done('c9_wrong'));
}
// The hill changes its light with the hour. The view has to be told when it is on show.
const tone=(stage,w)=>{if(stage.active===w)stage.view.mood(0)};
const kinds={dawn:'c9_perfect',shards:'c9_good',empty:'c9_early',caught:'c9_vey'};
// The last pictures. case9.js calls stage.stars(kind) after everybody has taken their place.
const extend=stage=>{stage.stars=kind=>{
 const id=kinds[kind],w=stage.view.worlds;stage.ninth={id,t:0};stage.turning=stage.breaking=false;
 for(const g of stage.strangers||[])g.a.root.visible=g.end===id;
 if(kind==='empty'){const v=w.kuppel;v.empty(1);for(const g of [stage.starlight,stage.professor,stage.demigod])g.root.visible=false}
 if(kind==='dawn'){w.krater.night(1);w.krater.daybreak(0);tone(stage,w.krater)}
 if(kind==='shards'){w.krater.night(1);w.krater.burst(.05);tone(stage,w.krater)}
}};
// Every frame, before drawing.
export function frame(stage,dt,t,s,mode,focus,vision){
 if(!stage.stars)extend(stage);
 const w=stage.active,step=stage.snap?0:dt,gate=mode==='hound',p=stage.at,done=k=>s.flags.includes(k);
 const seen=(g,from,to)=>{const o=g.root.position,d=Math.hypot(p.x-o.x,p.z-o.z);return {k:clamp((from-d)/(from-to)),to:Math.atan2(p.x-o.x,p.z-o.z)}};
 const tale=stage.ninth;if(tale){tale.t+=step;if(mode!=='ending'&&mode!=='fade'){for(const g of stage.strangers||[])g.a.root.visible=false;stage.ninth=null;cast(stage,s)}}
 for(const g of stage.strangers||[])if(g.a.root.visible&&g.map===w.id)g.a.update(step,{...still,time:t+g.a.root.position.x,pose:g.pose,look:.05*Math.sin(t*.7)});
 const star=stage.noon?.[w.id];if(star?.root.visible)star.update(t);
 if(w.id==='kuppel'){
  const g=stage.starlight,a=stage.professor,b=stage.demigod,talk=mode==='talk'&&focus==='sternspiegel9';
  // On the pages before and after a fight the camera is your own eyes, wherever you came from.
  const eye=(k,o,...pages)=>{const v=focus===k&&pages.includes(mode)&&gates[mode==='hound'?k:k+mode][0];return v?Math.atan2(v[0]-o.root.position.x,v[2]-o.root.position.z):null};
  if(g.root.visible){const {k,to}=seen(g,7,3);g.root.rotation.y+=turn(g.root.rotation.y,eye('sternlicht',g,'hound')??(k>.1?to:0))*(1-Math.exp(-step*1.6));g.update(step,{kind:'rise',wind:gate?1:.3+.6*k,time:t,speed:0,stride:0,look:0})}
  // He looks into the mirror until somebody comes close enough to be greeted.
  if(a.root.visible){const {k,to}=seen(a,4.6,3),ready=gate&&focus==='starling';a.root.rotation.y+=turn(a.root.rotation.y,eye('starling',a,'hound','won')??(k>.2?to:PI))*(1-Math.exp(-step*2.4));a.update(step,{...still,time:t,action:ready?'ready':'idle'})}
  if(b.root.visible){const {to}=seen(b,9,2);b.root.rotation.y+=turn(b.root.rotation.y,eye('halbgott',b,'hound','won','lost')??to)*(1-Math.exp(-step*3));b.lights?.(5);b.update(step,{...still,time:t,action:gate?'ready':'idle'})}
  // The last choice: turn it, or break it.
  if(talk){stage.swung=stage.turning?Math.min(1,(stage.swung||0)+step*.3):0;w.mirror(stage.swung);if(stage.breaking){stage.broken=Math.min(1,(stage.broken||0)+step*.55);w.shatter(stage.broken)}else if(stage.broken){stage.broken=0;w.shatter(0)}}
  else if(!tale)stage.turning=stage.breaking=false;
 }
 if(w.id==='zellen'){
  // Nobody can look far into a cell from the side: only whoever is near is drawn, and none of them throws a shadow.
  const x=stage.camera.position.x;for(const a of w.npcs)if(meets(s,a.visible_if))a.actor.root.visible=stage.snap||Math.abs(a.x-x)<5;
  const i=mode==='talk'?['zelle_felix','zelle_mews','zelle_wren','zelle_vey'].indexOf(focus):tale?.id==='c9_vey'?3:-1;if(i!==stage.barred){stage.barred=i;w.open(i)}}
 if(w.id==='krater'&&tale){
  if(tale.id==='c9_perfect'){w.daybreak(clamp((tale.t-1.2)*.1));stage.homeward.set(clamp((tale.t-.5)*.075));tone(stage,w)}
  if(tale.id==='c9_good'){w.burst(clamp(.05+tale.t*.09));tone(stage,w)}
 }
 if(w.id==='krater')stage.homeward.update(t);
 // The night train comes when everything has been said.
 if(w.id==='gueterbahnhof'){const due=done('epilogue9_seen')?1:0;stage.arriving=stage.snap?due:clamp((stage.arriving||0)+(due-(stage.arriving||0)>0?step*.13:-step));w.train?.(stage.arriving);w.steam?.(.35+.65*Math.sin(PI*clamp(stage.arriving)))}
}
// What moves around a fight: nobody else stands in the way.
export function around(stage,kind,dt,t,s){
 if(!['sternlicht','starling','halbgott'].includes(kind))return;const {away}=stage.active.walk;for(const k of ['sternlicht','starling','halbgott'])away.add(k);
 for(const [k,g] of [['sternlicht',stage.starlight],['starling',stage.professor],['halbgott',stage.demigod]])if(k!==kind)g.root.visible=false;
}
