// One picture of each place, fight and two endings of case 6 in the real page, set up directly.
// PAGE=qa/preview.html node qa/case6-look.mjs <folder>     needs a build first
import {mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {launch} from './browser.mjs';
const [dir='qa/case6']=process.argv.slice(2);mkdirSync(dir,{recursive:true});
const PI=Math.PI,b=await launch(),p=await b.newPage({viewport:{width:1280,height:720}});p.setDefaultTimeout(60000);const errs=[];
p.on('pageerror',e=>errs.push(String(e.stack).slice(0,500)));p.on('console',e=>{if(e.type()==='error')errs.push(e.text().slice(0,500))});
await p.goto(pathToFileURL(resolve(process.env.PAGE||'Nebelakten-3D.html')).href);await p.waitForFunction(()=>document.querySelector('#boot').hidden);
await p.evaluate(()=>{const g=nebelakten;g.loop=()=>{};g.quality='medium';g.view.resize('medium',false);window.g=g;
 window.play=(sec,dt=g.mode==='fight'?1/60:1/12)=>{for(let t=0;t<sec;t+=dt){g.clock+=dt;g.tick(dt);if(g.mode!=='fight'&&!g.busy)g.stage.frame(dt,g.clock,g.s,g.mode,g.focus,g.vision,true)}};
 window.shoot=()=>{g.view.force();for(let i=0;i<2;i++){g.clock+=1/60;if(g.mode==='fight')g.tick(1/60);g.draw(1/60)}}});
const base=['briefed_06'],show=[...base,'case_06_showdown'];
const sc={ball:['ballsaal',[17,17.4,PI],base,''],abzug:['ballsaal',[21.6,13.6,1.9],base,"g.fight('abzug')"],studio:['atelier',[7.2,13.1,PI],base,''],negativ:['atelier',[18.6,9.6,1.7],base,"g.fight('negativ')"],cabinet:['spiegelkabinett',[15,22.1,PI],base,''],slime:['spiegelkabinett',[18.8,19.8,1.7],base,"g.fight('slime')"],guest:['spiegelkabinett',[15,9.6,PI],show,"g.stage.cast(g.s);g.fight('guest')"],
 perfect:['spiegelkabinett',[15,9.6,PI],[...show,'mews_beaten'],"g.ending('c6_perfect')"],good:['spiegelkabinett',[15,9.6,PI],[...show,'mews_beaten'],"g.ending('c6_good')"]};
for(const [n,[map,at,flags,run]] of Object.entries(sc)){
 const t=Date.now();try{const mode=await p.evaluate(async({map,at,flags,run})=>{const g=nebelakten;if(g.bout)g.disposeFight();g.back=null;g.vision=false;g.stage.fading=false;g.start(true,'sixth');while(g.busy)await new Promise(r=>setTimeout(r,20));g.show('play');
  g.s.flags.push(...flags);g.s.quests.case_06='active';g.s.stage='free';g.arrive(map,at);g.show('play');if(run)(0,eval)('{const g=nebelakten;'+run+'}');while(g.busy)await new Promise(r=>setTimeout(r,20));play(g.mode==='fight'?3:1);shoot();return g.mode},{map,at,flags,run});
 await p.screenshot({path:dir+'/'+n+'.jpg',quality:86,animations:'disabled'});console.log(n,mode,Date.now()-t,'ms',errs.splice(0).slice(0,2).join(' | '))}catch(e){console.log(n,'FAILED',String(e).slice(0,400),errs.splice(0).slice(0,2).join(' | '))}
}
await b.close();
