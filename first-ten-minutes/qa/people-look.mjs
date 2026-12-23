// The people of cases 6 and 7 in the real page: each in a talk, where they stand, in a fight, and some endings.
// PAGE=qa/preview.html node qa/people-look.mjs <folder> [name ...]     needs a build first
import {mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {launch} from './browser.mjs';
const [dir='qa/people',...only]=process.argv.slice(2);mkdirSync(dir,{recursive:true});
const PI=Math.PI,b=await launch(),p=await b.newPage({viewport:{width:1280,height:720}});p.setDefaultTimeout(90000);const errs=[];
p.on('pageerror',e=>errs.push(String(e.stack).slice(0,500)));p.on('console',e=>{if(e.type()==='error')errs.push(e.text().slice(0,500))});
await p.goto(pathToFileURL(resolve(process.env.PAGE||'Nebelakten-3D.html')).href);await p.waitForFunction(()=>document.querySelector('#boot').hidden);
await p.evaluate(()=>{const g=nebelakten;g.loop=()=>{};g.quality='medium';g.view.resize('medium',false);window.g=g;
 window.play=(sec,dt=g.mode==='fight'?1/60:1/20)=>{for(let t=0;t<sec;t+=dt){g.clock+=dt;g.tick(dt);if(g.mode!=='fight'&&!g.busy)g.stage.frame(dt,g.clock,g.s,g.mode,g.focus,g.vision,true)}};
 window.shoot=()=>{g.view.force();for(let i=0;i<2;i++){g.clock+=1/60;if(g.mode==='fight')g.tick(1/60);g.draw(1/60)}}});
const six=['briefed_06'],seven=['briefed_07'],late=[...seven,'case_78_showdown','traumfaden_defeated'];
// name: case, place, where you stand, flags, what happens, seconds before each picture.
const talk=(chapter,map,id,at,flags=chapter===6?six:seven)=>[chapter,map,at,flags,`g.begin('${id}')`,[.6,1.5,1.7]];
const sc={
 ashcombe:talk(6,'ballsaal','ashcombe',[12.6,9,PI]),student:talk(6,'ballsaal','student',[7.2,14.6,PI]),kutscher:talk(6,'ballsaal','kutscher',[12.6,14.2,0]),fotografin:talk(6,'atelier','fotografin',[7.4,8.6,PI]),mews:talk(6,'atelier','mews',[10.4,10.4,1.6]),wahrsagerin:talk(6,'spiegelkabinett','wahrsagerin',[7.8,19.6,-1.6]),
 guest:[6,'spiegelkabinett',[15,9.6,PI],[...six,'case_06_showdown'],"g.stage.cast(g.s);g.fight('guest')",[2.6,.5,.5,.5,.5,.5]],
 gouvernante:talk(7,'waisenhaus','gouvernante',[9.6,11,PI]),molly:talk(7,'waisenhaus','molly',[19.6,12.4,1.6]),
 house:[7,'waisenhaus',[9.6,12.2,PI],seven,'',[1.2]],
 loom:[7,'traumkeller',[12,11.4,PI],late,'g.stage.cast(g.s)',[1.2]],sacks:[7,'traumkeller',[8.6,7.2,PI],late,'g.stage.cast(g.s)',[1.2]],
 wren:[7,'traumkeller',[12,13.4,PI],late,"g.stage.cast(g.s);g.fight('wren')",[2.6,.5,.5,.5,.5,.5]],
 half:[7,'traumkeller',[12,13.4,PI],late,"g.stage.cast(g.s);g.fight('wren');for(const f of g.bout.bout.foes)f.hp*=.45",[4,.6,.6,.6,.6,.6]],
 awake:[7,'waisenhaus',[12,12,PI],[...late,'wren_beaten'],"g.ending('c8_perfect')",[2]],early:[7,'waisenhaus',[12,12,PI],seven,"g.ending('c8_early')",[2]],heir:[7,'kontor_thorne',[9,11,PI],seven,"g.ending('c7_heir')",[2]],gone:[7,'waisenhaus',[12,12,PI],seven,"g.ending('c8_piper')",[2]],
 gate:[7,'traumkeller',[12,11.4,PI],late,"g.stage.cast(g.s);g.rival='wren';g.show('hound','wren')",[1.5]],
 won:[7,'traumkeller',[12,11.4,PI],[...late,'wren_beaten'],"g.stage.cast(g.s);g.rival='wren';g.show('won','wren')",[1.5]],
 quiet:[7,'waisenhaus',[12,12,PI],seven,"g.ending('c7_wren')",[2]]
};
for(const [n,[chapter,map,at,flags,run,times]] of Object.entries(sc)){
 if(only.length&&!only.includes(n))continue;
 const t=Date.now();try{const mode=await p.evaluate(async({chapter,map,at,flags,run})=>{const g=nebelakten;if(g.bout)g.disposeFight();g.back=null;g.vision=false;g.stage.fading=false;g.start(true,chapter===6?'sixth':'seventh');while(g.busy)await new Promise(r=>setTimeout(r,20));g.show('play');
  g.s.flags.push(...flags);g.s.stage='free';g.arrive(map,at);g.show('play');if(run)(0,eval)('{const g=nebelakten;'+run+'}');while(g.busy)await new Promise(r=>setTimeout(r,20));return g.mode},{chapter,map,at,flags,run});
 for(const [i,s] of times.entries()){await p.evaluate(s=>{play(s);shoot()},s);await p.screenshot({path:dir+'/'+n+(times.length>1?i+1:'')+'.jpg',quality:86,animations:'disabled'})}
 if(process.env.WHERE)console.log(await p.evaluate(()=>{const g=nebelakten,c=g.view.camera,r=v=>+v.toFixed(2);return JSON.stringify({focus:g.focus,cam:c.position.toArray().map(r),dir:c.getWorldDirection(c.position.clone()).toArray().map(r),fov:r(c.fov),people:[...Object.entries(g.stage.actors),...(g.stage.guests||[]).map(o=>[o.name,o.a])].filter(o=>o[1].root.visible&&o[1].root.parent===g.view.world.root).map(([k,a])=>[k,...a.root.position.toArray().map(r)])})}));
 console.log(n,mode,Date.now()-t,'ms',errs.splice(0).slice(0,2).join(' | '))}catch(e){console.log(n,'FAILED',String(e).slice(0,400),errs.splice(0).slice(0,2).join(' | '))}
}
await b.close();
