// Starts every case with the real buttons and lets the page run on its own
// clock, then goes on from the save each of them leaves. play.mjs steps the
// clock itself, so faults in the running loop only show here.
// node qa/starts.mjs
import {launch} from './browser.mjs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const b=await launch(),url=pathToFileURL(resolve(process.env.PAGE||'Nebelakten-3D.html')).href,starts=(process.env.STARTS||'new second third fourth fifth sixth seventh ninth side').split(' ');
const page=async(save)=>{
 const p=await b.newPage({viewport:{width:480,height:270}}),errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',e=>{if(e.type()==='error')errors.push(e.text())});
 await p.goto(url);if(save){await p.evaluate(save=>localStorage.setItem(save[0],save[1]),save);await p.reload()}
 await p.waitForFunction(()=>document.querySelector('#boot').hidden,null,{timeout:120000});return {p,errors};
};
const click=(p,a)=>p.evaluate(a=>document.querySelector('[data-act="'+a+'"]').click(),a);
const settled=(p,modes)=>p.waitForFunction(m=>!nebelakten.busy&&m.includes(nebelakten.mode),modes,{timeout:60000});
// Runs on until the page has prepared what comes next, or for a while.
const live=async(p,errors,label)=>{
 const from=await p.evaluate(()=>nebelakten.clock);
 for(let i=0;i<24;i++){await p.waitForTimeout(500);if(errors.length)break}
 const s=await p.evaluate(()=>({clock:nebelakten.clock,mode:nebelakten.mode,map:nebelakten.s.map,dead:!document.querySelector('#boot').hidden,ready:Object.entries(nebelakten.view.worlds).filter(([,w])=>w.warm).map(([k])=>k)}));
 assert.deepEqual(errors,[],label);assert(!s.dead&&s.clock>from+.3,label+' stands still');console.log('ok',label,s.mode,s.map,'prepared: '+s.ready.join(', '));return s;
};
const saves=[];
for(const act of starts){
 const {p,errors}=await page();
 if(!await p.locator('[data-act="'+act+'"]').count()){await p.close();continue}
 await click(p,act);if(await p.evaluate(()=>nebelakten.mode)==='confirm')await click(p,'start');await settled(p,['intro','talk','play']);
 await live(p,errors,act);
 saves.push(await p.evaluate(()=>{const g=nebelakten;g.save();const key=Object.keys(localStorage).find(k=>localStorage[k].includes('"clues"'));return [key,localStorage[key]]}));
 await p.close();
}
for(const [i,save] of saves.entries()){
 if(!save[0])continue;
 const {p,errors}=await page(save);await click(p,'continue');await settled(p,['intro','talk','play','travel']);await live(p,errors,'continue '+starts[i]);await p.close();
}
await b.close();console.log('PASS');
