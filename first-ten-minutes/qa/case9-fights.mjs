// The professor's and the demigod's blows in the real dome: one picture just before and one in each blow.
// PAGE=qa/preview.html node qa/case9-fights.mjs <folder> [starling|halbgott ...]     needs a build first
import {mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {launch} from './browser.mjs';
const [dir='qa/case9',...only]=process.argv.slice(2);mkdirSync(dir,{recursive:true});
const b=await launch(),p=await b.newPage({viewport:{width:960,height:540}});p.setDefaultTimeout(240000);
p.on('pageerror',e=>console.error(String(e.stack).slice(0,900)));p.on('console',e=>{if(e.type()==='error')console.error(e.text().slice(0,900))});
await p.goto(pathToFileURL(resolve(process.env.PAGE||'qa/preview.html')).href);await p.waitForFunction(()=>document.querySelector('#boot').hidden);
for(const k of only.length?only:['starling','halbgott']){
 const moves=await p.evaluate(async k=>{
  const g=nebelakten,wait=async()=>{while(g.busy)await new Promise(r=>setTimeout(r,20))};g.loop=()=>{};g.view.resize('medium',false);if(g.bout)g.disposeFight();
  g.start(true,'ninth');await wait();g.s.quests.case_09='active';g.s.stage='free';g.s.flags.push('briefed_09','sternlicht_defeated',...(k==='halbgott'?['starling_phase1']:[]));g.arrive('kuppel',[11,14.4,Math.PI]);await wait();g.stage.cast(g.s);g.s.items.verband=4;g.fight(k);await wait();
  window.play=sec=>{for(let t=0;t<sec;t+=1/60){g.clock+=1/60;g.tick(1/60)}};play(2.4);
  return Object.entries(g.bout.bout.def.moves).map(([n,m])=>[n,m.hits.flatMap(([a,z],i)=>i?[(a+z)/2]:[a-.25,(a+z)/2])]);
 },k);
 for(const [m,times] of [...moves,['stagger',[.6]],['down',[2]]])for(const t of times){
  await p.evaluate(([m,t])=>{const g=nebelakten,o=g.bout.bout,f=o.f;o.p.hp=100;Object.assign(o.p,{x:11,z:12.6,vx:0,vz:0});o.go(o.p,'move');Object.assign(f,{x:11,z:9.7,hp:Math.max(f.hp,300),intro:false,hidden:false,skin:0,wait:99,vx:0,vz:0,blind:1.5});o.beat=99;o.go(f,'stalk');f.yaw=0;
   play(.5);const w=o.wound;o.wound=()=>false;o.go(f,m);if(o.def.moves[m])o.event('windup',m,[f]);play(t);o.wound=w;g.view.force();g.clock+=1/60;g.tick(1/60);g.draw(1/60)},[m,t]);
  await p.screenshot({path:`${dir}/${k}-${m}-${t.toFixed(2).replace('.','_')}.jpg`,quality:88,animations:'disabled'});
 }
 console.log(k,moves.map(m=>m[0]).join(' '));
}
await b.close();
