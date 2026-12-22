// Pictures of a fight at chosen moments. node qa/fight-look.mjs hound|holt
import {launch} from './browser.mjs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const kind=process.argv[2]||'hound',b=await launch(['--autoplay-policy=no-user-gesture-required']),p=await b.newPage({viewport:{width:1280,height:720}});
p.on('pageerror',e=>console.error(String(e.stack).slice(0,800)));p.on('console',e=>{if(e.type()!=='log'&&!/ReadPixels/.test(e.text()))console.log(e.text().slice(0,900))});
await p.goto(pathToFileURL(resolve('Nebelakten-3D.html')).href);await p.waitForFunction(()=>document.querySelector('#boot').hidden,null,{timeout:90000});
await p.evaluate(kind=>{const g=nebelakten;g.loop=()=>{};g.audio.activate();g.quality='medium';g.view.resize('medium',false);g.stage.setup('revier');g.stage.setup('ashgrove');g.stage.cast(g.s);if(kind==='hound'){g.s.map='ashgrove';g.s.flags.push('hound_lore')}g.fight(kind);
 window.step=(sec,keys=[])=>{for(let t=0;t<sec;t+=1/60){g.pressed.clear();keys.forEach(k=>g.pressed.add(k));g.clock+=1/60;g.tick(1/60)}};
 window.look=()=>{g.view.force();for(let i=0;i<2;i++)g.draw(1/60)}},kind);
const scripts=kind==='hound'?{
 howl:()=>step(1),
 pounce:()=>{const o=nebelakten.bout.bout;step(1.5);o.go(o.f,'pounce');step(.75)},
 leap:()=>step(.17),
 snap:()=>{const o=nebelakten.bout.bout;step(1.6);o.p.x=o.f.x-2.4;o.p.z=o.f.z;o.p.hp=100;o.go(o.f,'snap');step(.68)},
 roll:()=>{const o=nebelakten.bout.bout;o.go(o.f,'stalk');o.f.wait=9;o.p.stamina=100;step(.5);nebelakten.bout.press('dodge');step(.26,['KeyA'])},
 strike:()=>{const o=nebelakten.bout.bout;step(.8);o.p.x=o.f.x-2;o.p.z=o.f.z;o.p.stamina=100;nebelakten.bout.press('heavy');step(.68)},
 lamp:()=>{const o=nebelakten.bout.bout;step(1);o.f.wait=9;o.p.nerve=100;nebelakten.bout.press('lamp');step(.4)},
 phase:()=>{const o=nebelakten.bout.bout;o.f.phase=2;o.go(o.f,'howl');step(.9)},
 lurk:()=>{const o=nebelakten.bout.bout;step(1.2);o.p.hp=100;o.go(o.f,'lurk');o.f.moved=false;step(1.35)},
 down:()=>{const o=nebelakten.bout.bout;o.f.hp=1;o.go(o.f,'stalk');o.f.hidden=false;o.p.x=o.f.x-2;o.p.stamina=100;o.p.state='move';nebelakten.bout.press('light');step(1.6)}
}:{
 start:()=>step(.4),strike:()=>{const o=nebelakten.bout.bout;o.p.x=o.f.x-1.7;o.p.z=o.f.z;nebelakten.bout.press('light');step(.42)},
 swing:()=>{const o=nebelakten.bout.bout;step(1);o.lesson=1;o.go(o.f,'swing');step(.95)},
 block:()=>{const o=nebelakten.bout.bout;step(.8);o.go(o.f,'charge');step(1.18,['KeyF'])},
 heal:()=>{const o=nebelakten.bout.bout;step(1.4);o.p.hp=50;o.p.state='move';o.f.wait=9;nebelakten.bout.press('heal');step(.7)}
};
for(const [name,fn] of Object.entries(scripts)){
 const info=await p.evaluate(s=>{(0,eval)('('+s+')')();look();const g=nebelakten,c=g.view.camera;return [g.view.renderer.info.render.triangles,c.position.toArray(),g.bout?.bout.f.state,g.stage.hero.root.position.toArray()].map(v=>JSON.stringify(v)).join(' ')},fn.toString());
 console.log(name,info);await p.screenshot({path:'qa/fight-'+kind+'-'+name+'.jpg',quality:90});
}
console.log('audio',await p.evaluate(()=>nebelakten.audio.ctx.state));
await b.close();
