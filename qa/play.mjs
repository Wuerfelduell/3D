import {chromium} from 'playwright';
import fs from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const args=process.argv.slice(2);
const lesson=args.includes('duel'),en=args.includes('en'),small=args.includes('small'),quick=args.includes('quick');
const b=await chromium.launch({channel:'chrome',headless:true,chromiumSandbox:true});
const p=await b.newPage({viewport:small?{width:1024,height:640}:{width:1440,height:840}});
const errors=[],s=Date.now(),log=(...a)=>console.log(Math.round((Date.now()-s)/100)/10,...a);
p.setDefaultTimeout(60000);
p.on('pageerror',e=>{errors.push(e.message);console.error(String(e).slice(-850))});
p.on('console',e=>{if(e.type()==='error'||/Context Lost/i.test(e.text())){errors.push(e.text());console.error(e.text().slice(-800))}});
const mode=async(m,ref=null)=>{
 await p.waitForFunction(([m,ref])=>document.body.dataset.mode===m&&(!ref||document.body.dataset.dialogue===ref)&&!document.querySelector('#veil').classList.contains('active'),[m,ref],{timeout:m==='title'?150000:75000});
 log(m,ref||'');
};
const key=async k=>{await p.keyboard.press(k);await p.waitForTimeout(68)};
const click=async cmd=>p.locator('[data-act="'+cmd+'"]:visible').first().click();
const say=async next=>p.locator('[data-next="'+next+'"]').first().click();
const snap=async (name,delay=407)=>{
 if(quick)return;
 await p.waitForTimeout(delay);await p.screenshot({path:'qa/'+(en?'en-':'')+name+'.jpg',quality:94});
};
const arrive=async (id,shot)=>{
 await mode('play');if(await p.locator('#hud').getAttribute('data-near')!==id){
  await key('g');
  const start=Date.now();await p.waitForFunction(id=>document.querySelector('#hud')?.dataset.near===id,id);
  await p.waitForTimeout(735);log('arrived',id,Date.now()-start);
 }
 if(shot)await snap(shot);
};
const runLesson=async()=>{
 await mode('duel');
 await snap('practice');
 await p.evaluate(()=>{
  let last=0;
  window.duelTour=setInterval(()=>{
   const root=document.querySelector('#duel'),{phase,window:hit,lesson}=root.dataset;
   if(document.body.dataset.mode!=='duel'||!phase){clearInterval(window.duelTour);return}
   const send=code=>{document.dispatchEvent(new KeyboardEvent('keydown',{code,bubbles:true}));document.dispatchEvent(new KeyboardEvent('keyup',{code,bubbles:true}))};
   if((phase==='ready'||phase==='warn')&&performance.now()-last>280){send('KeyE');last=performance.now()}
   if(phase==='aim'&&['gold','core'].includes(hit))send('KeyE');
   if(phase==='guard'&&['gold','core','dodge','parry'].includes(hit))send(lesson==='3'?'KeyF':'Space');
  },24);
 });
 await p.waitForFunction(()=>+document.querySelector('#duel').dataset.lesson>=2);
 await snap('defense',120);
 await mode('talk','holt/training_nach_fall');
 await key('e');await mode('talk','holt/training_pfade');await key('e');await mode('talk','holt/training_nach_fall2');await key('e');
};
try{
 await p.goto(pathToFileURL(resolve('Nebelakten.html')).href,{timeout:150000});
 await mode('title');await p.locator('#boot').waitFor({state:'hidden'});log('loaded');
 if(en)await click('lang');await snap('Title',854);
 if(args.includes('title'))process.exitCode=0;
 else{
  await click('new');await mode('intro');await snap('Intro');if(en)await key('Escape');else for(let i=0;i<3;i++)await key('e');
  await mode('talk','marlowe/brief_01');await snap('Marlowe');
  await say('end');await mode('play');await snap('Station',1225);
  await key('Escape');await p.locator('#modal').waitFor({state:'visible'});await snap('Settings');await key('Escape');
  await arrive('exit','Exit');await key('e');await mode('talk','holt/training_ausgang');await snap('Holt');
  if(lesson){await say('training_go_fall');await key('e');await runLesson()}
  else{await say('training_ausgang_nein');await key('e')}
  await mode('travel');await snap('Travel');await click('depart');await mode('play');await snap('Ashgrove',961);
  await arrive('greta','Flowers');await key('e');await mode('talk','greta/erzaehlt');await snap('Greta');
  await say('lullaby');await mode('talk','greta/lullaby');await key('e');await mode('talk','greta/start');
  await say('grey');await key('e');await mode('talk','greta/key');await key('e');await say('end');
  await arrive('lamp_bridge','Bridge');await key('e');await mode('read');await snap('Frost');await key('e');await mode('play');
  await key('q');await arrive('seal','Spirit');await key('e');await mode('read');await snap('Seal');await key('e');
  await mode('play');await key('j');await mode('journal');await snap('Journal');
  await click('fact-lullaby');await click('fact-lamp_frozen');await mode('link');await snap('Link');await key('e');await mode('journal');await key('j');
  await arrive('greta');await key('e');await mode('talk','greta/start');await say('frost');await key('e');await say('symbol');await key('e');await say('end');await mode('play');
  await key('j');await mode('journal');await click('fact-vey_key');await snap('Notebook');
  await click('fact-seal_at_bridge');await mode('link');await key('e');await mode('result');await snap('Results');
  assert.equal(await p.locator('body').getAttribute('data-clues'),'6');assert.equal(await p.locator('body').getAttribute('data-links'),'2');
  await click('explore');await mode('play');await p.reload({timeout:150000});await mode('title');await p.locator('#boot').waitFor({state:'hidden',timeout:150000});await click('continue');await mode('play');
  assert.equal(await p.locator('body').getAttribute('data-clues'),'6');
  assert.equal(await p.locator('body').getAttribute('data-links'),'2');
  log('saved and reloaded',await p.evaluate(()=>performance.getEntriesByType('mark').map(a=>[a.name,Math.round(a.startTime)])));
  await p.keyboard.down('Shift');await p.keyboard.down('w');await p.waitForTimeout(750);await p.keyboard.up('w');await p.keyboard.up('Shift');
  await p.mouse.move(489,268);await p.mouse.down();await p.mouse.move(278,254,{steps:5});await p.mouse.up();
  await p.mouse.wheel(0,200);await key('Escape');await p.locator('#modal').waitFor({state:'visible'});
  await click('quality');await click('sound');await click('sound');await click('resume');
  await key('j');await mode('journal');await key('j');await mode('play');log('manual control path passed');
 }
 assert.deepEqual(errors,[]);log('PASS');
} catch(e){
 console.error('ERROR',String(e).slice(-780));
 console.log(await p.evaluate(()=>[document.body.dataset,document.querySelector('#duel')?.dataset,document.querySelector('#hud')?.dataset,document.body.innerText.slice(-450)]).catch(()=>[]));
 await p.screenshot({path:'qa/error.jpg',quality:92,timeout:12000}).catch(()=>{});process.exitCode=1;
}finally{await b.close()}
