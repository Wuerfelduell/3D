// What the places and fights of case 4 draw, people, shadows and reflections
// included, next to the street of case 1. The worst of many views counts.
// PAGE=qa/preview.html node qa/case4-load.mjs [place or fight ...]     needs a build first
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {launch} from './browser.mjs';
const b=await launch(),p=await b.newPage({viewport:{width:320,height:180}});p.setDefaultTimeout(170000);p.on('pageerror',e=>console.error(String(e.stack).slice(0,600)));
await p.goto(pathToFileURL(resolve(process.env.PAGE||'Nebelakten-3D.html')).href);await p.waitForFunction(()=>document.querySelector('#boot').hidden);
await p.evaluate(()=>{const g=nebelakten;g.loop=()=>{};g.quality='medium';g.view.resize('medium',false);
 // Counting needs no picture: a tiny one is enough.
 g.view.renderer.info.autoReset=false;
 window.count=()=>{const i=g.view.renderer.info;let t=0,c=0;for(let k=0;k<2;k++){i.reset();g.clock+=1/60;g.view.force();g.draw(1/60);if(i.render.triangles>t){t=i.render.triangles;c=i.render.calls}}return [t,c]};
 window.idle=async()=>{while(g.busy)await new Promise(r=>setTimeout(r,20))};window.g=g});
const only=process.argv.slice(2),wanted=k=>!only.length||only.includes(k);
const places=[['ashgrove',[[8,12],[26,18],[44,12]]],['nordtor',[[5,12.6],[24,14],[44,15]]],['theater',[[4.8,12.4],[18,11],[28,9]]],['uhrturm',[[15,19],[15,12],[22,17]]],['gaskanaele',[[5,7],[17,8],[33,7]]],['sternwarte',[[11,16],[10,9]]]];
for(const [map,at] of places){if(!wanted(map))continue;const o=await p.evaluate(async([map,at])=>{g.back=null;g.start(true,'fourth');await idle();g.s.flags.push('briefed_04','travel_nordtor','travel_sternwarte','mott_valve_tip','case_04_showdown');g.s.quests.case_04='active';g.s.stage='free';let worst=[0,0];
  for(const [x,z] of at){g.arrive(map,[x,z,0]);await idle();for(let y=0;y<6;y++){g.stage.yaw=y*Math.PI/3;g.stage.snap=true;for(let t=0;t<3;t++)g.tick(1/60);const c=count();if(c[0]>worst[0])worst=c}}return worst},[map,at]);console.log(map.padEnd(12),String(o[0]).padStart(8),'triangles',String(o[1]).padStart(4),'calls')}
for(const [kind,map,at] of [['masked','theater',[17,10.8,2]],['gasgeist','gaskanaele',[17,8.2,1.57]],['clockguard','uhrturm',[13,14.6,-2]],['felix','uhrturm',[15,13.4,Math.PI]]]){if(!wanted(kind))continue;const o=await p.evaluate(async([kind,map,at])=>{g.start(true,'fourth');await idle();g.s.flags.push('briefed_04','mott_valve_tip','hettie_key_tip','case_04_showdown');g.s.quests.case_04='active';g.s.quests.clockwork='active';g.s.stage='free';g.arrive(map,at);await idle();g.fight(kind);await idle();let worst=[0,0];
  for(let i=0;i<8;i++){const o=g.bout.bout;o.p.hp=100;for(let t=0;t<.8;t+=1/60){g.clock+=1/60;g.tick(1/60)}const c=count();if(c[0]>worst[0])worst=c}g.disposeFight();return worst},[kind,map,at]);console.log(('fight '+kind).padEnd(16),String(o[0]).padStart(8),'triangles',String(o[1]).padStart(4),'calls')}
await b.close();
