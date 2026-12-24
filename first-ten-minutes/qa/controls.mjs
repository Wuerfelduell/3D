// Real keys and mouse on the running page, plus the drawing cost of the scenes.
import {launch} from './browser.mjs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const b=await launch(['--autoplay-policy=no-user-gesture-required']),p=await b.newPage({viewport:{width:640,height:360}}),errors=[];
p.on('pageerror',e=>errors.push(e.message));p.on('console',e=>{if(e.type()==='error'||/Sound/.test(e.text()))errors.push(e.text())});
await p.goto(pathToFileURL(resolve(process.env.PAGE||'Nebelakten-3D.html')).href);await p.waitForFunction(()=>document.querySelector('#boot').hidden,null,{timeout:90000});
const cost=(name,fn)=>p.evaluate(([name,fn])=>{const g=nebelakten,r=g.view.renderer;(0,eval)('('+fn+')')();r.info.autoReset=false;let t=0,c=0;for(let i=0;i<4;i++){r.info.reset();g.clock+=.016;g.draw(.016);t+=r.info.render.triangles/4;c+=r.info.render.calls/4}r.info.autoReset=true;return name+': '+Math.round(t)+' triangles, '+Math.round(c)+' draw calls'},[name,fn.toString()]).then(console.log);
await p.evaluate(()=>{const g=nebelakten;g.quality='low';g.view.resize('low',false);g.stage.setup('revier');g.stage.cast(g.s)});
await cost('street',()=>{const g=nebelakten;g.s.map='ashgrove';g.stage.set('ashgrove',12,10.45,1.57);g.stage.cast(g.s);g.show('play')});
await cost('hound fight',()=>{const g=nebelakten;g.fight('hound');for(let i=0;i<150;i++)g.tick(1/60)});
await p.evaluate(()=>{const g=nebelakten;g.disposeFight();g.fight('holt')});
await cost('holt fight',()=>{});
const state=()=>p.evaluate(()=>({x:nebelakten.bout.bout.p.x,state:nebelakten.bout.bout.p.state,lesson:nebelakten.bout.bout.lesson,foe:nebelakten.bout.bout.f.hp}));
const until=async (label,test)=>{for(let i=0;i<60;i++){const s=await state();if(test(s)){console.log('ok',label,JSON.stringify(s));return}await p.waitForTimeout(60)}throw Error(label+' did nothing')};
const a=await state();
await p.keyboard.down('w');await until('W walks',s=>s.x>a.x+1);await p.keyboard.up('w');
await p.mouse.move(320,200);await p.mouse.down();await p.mouse.up();await until('left click strikes',s=>s.state==='light1');await until('and hits',s=>s.foe<420);await until('done',s=>s.state==='move');
await p.mouse.down({button:'right'});await until('right button blocks',s=>s.state==='block');await p.mouse.up({button:'right'});await until('release',s=>s.state==='move');
await p.locator('[data-fight="heavy"]').click();await until('button works',s=>s.state==='heavy');await until('done',s=>s.state==='move');
await p.keyboard.down('a');await p.keyboard.press('Space');await until('roll',s=>s.state==='roll');await p.keyboard.up('a');
await p.keyboard.press('Escape');assert(await p.evaluate(()=>nebelakten.paused));await p.keyboard.press('Escape');assert(!await p.evaluate(()=>nebelakten.paused));
// Losing to the hound costs nothing but the fight, and it can be tried again at once.
await p.evaluate(()=>{const g=nebelakten,s=g.s;g.disposeFight();g.show('play');s.stage='free';s.items.verband=2;s.quests.fog_hound='active';g.fight('hound');const o=g.bout.bout;o.items.verband=0;o.p.hp=1;for(let i=0;i<3000&&!g.busy;i++)g.tick(1/60)});
await p.waitForFunction(()=>nebelakten.mode==='lost'&&!nebelakten.busy&&performance.now()>nebelakten.quiet);assert.equal(await p.evaluate(()=>nebelakten.s.items.verband),2);
await p.keyboard.press('e');await p.waitForFunction(()=>nebelakten.mode==='fight'&&!nebelakten.busy&&nebelakten.bout.bout.p.hp===100);console.log('ok lost and tried again');
// A short click does what E does, dragging only looks around, and the click that closes a page opens nothing new.
const mode=()=>p.evaluate(()=>nebelakten.mode);
await p.evaluate(()=>{const g=nebelakten,s=g.s;g.disposeFight();s.stage='free';s.map='revier';const a=g.stage.view.worlds.revier.places.find(a=>a.id==='pimm');g.stage.set('revier',a.x,a.z+1.6,Math.PI);g.stage.cast(s);g.show('play')});
await p.waitForFunction(()=>nebelakten.stage.near&&performance.now()>nebelakten.quiet);await p.mouse.move(420,180);
await p.evaluate(()=>{nebelakten.entered=performance.now()+3000});await p.mouse.down();await p.mouse.up();assert.equal(await mode(),'play');await p.evaluate(()=>{nebelakten.entered=0});
await p.mouse.down();await p.mouse.move(470,190,{steps:4});await p.mouse.up();assert.equal(await mode(),'play');console.log('ok dragging looks around');
await p.waitForFunction(()=>nebelakten.stage.near);await p.mouse.down();await p.mouse.up();assert.equal(await mode(),'talk');console.log('ok a click speaks to whoever stands there');
console.log('sounds',await p.evaluate(()=>nebelakten.audio.ctx.state));
assert.deepEqual(errors,[]);console.log('PASS');await b.close();
