// Every close-up of a clue and every ending on one run. node qa/closeups.mjs
import {launch} from './browser.mjs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const b=await launch(),p=await b.newPage({viewport:{width:960,height:540}});
p.on('pageerror',e=>console.error(String(e.stack).slice(0,800)));
await p.goto(pathToFileURL(resolve('Nebelakten-3D.html')).href);await p.waitForFunction(()=>document.querySelector('#boot').hidden,null,{timeout:90000});
for(const id of ['pole','scratches','bottle','coins','prints','coat','c1_good','c1_half','c1_drowned']){
 await p.evaluate(id=>{const g=nebelakten;g.loop=()=>{};g.view.resize('medium',false);g.s.map='ashgrove';g.s.quests.pickpocket='active';const a=(g.stage.setup('ashgrove'),g.stage.set('ashgrove',40,28,0),g.stage.point(id));g.stage.cast(g.s);
  if(a){g.stage.set('ashgrove',a.x,a.z-1,0);g.inspect(a);g.stage.vision=a.hidden?1:0}else{g.end={title:id,text:id,honor:1};g.show('ending',id)}
  g.stage.snap=true;for(let i=0;i<3;i++){g.clock+=.016;g.draw(.016)}},id);
 await p.screenshot({path:'qa/close-'+id+'.jpg',quality:90,animations:'disabled'});
}
await b.close();
