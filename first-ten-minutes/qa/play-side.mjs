// Plays the side jobs through the real page, one after the other in one evening:
// from the note on the board along the guidance to the pay. See qa/play.mjs.
// node qa/play-side.mjs [two] [en] [quick] [<job>]   'two' takes the second answer
// PAGE=qa/preview.html plays another page than the built one. Pictures go to qa/.
import {launch} from './browser.mjs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const args=process.argv.slice(2),en=args.includes('en'),quick=args.includes('quick'),second=args.includes('two'),only=args.find(a=>/^(kg_|lost_|kopfgeld_)/.test(a)),bounty=k=>k.startsWith('kopfgeld_');
const b=await launch(),p=await b.newPage({viewport:{width:1280,height:720}}),errors=[],began=Date.now(),log=(...a)=>console.log(Math.round((Date.now()-began)/1000)+'s',...a);
p.setDefaultTimeout(120000);
p.on('pageerror',e=>{errors.push(e.message);console.error(String(e.stack||e).slice(0,900))});
p.on('console',e=>{if(e.type()==='error'){errors.push(e.text());console.error(e.text().slice(0,900))}});
await p.goto(pathToFileURL(resolve(process.env.PAGE||'Nebelakten-3D.html')).href);
await p.waitForFunction(()=>document.querySelector('#boot').hidden);
const install=()=>p.evaluate(()=>{
 const g=nebelakten;g.loop=()=>{};g.quality='low';g.view.resize('low');
 const send=code=>{for(const k of ['keydown','keyup'])document.dispatchEvent(new KeyboardEvent(k,{code,bubbles:true}))};
 const T=window.tour={send,
  run(sec,dt=1/60){for(let t=0;t<sec;t+=dt){if(g.busy)return;g.clock+=dt;g.tick(dt)}if(g.mode==='play')g.hudStep();g.foresee(1e12)},
  settle(){g.stage.snap=true;g.view.force();for(let i=0;i<3;i++){g.clock+=1/60;g.draw(1/60)}},
  walk(id=g.objective.target){
   if(!g.stage.assist(id))throw Error('no way to '+id+' in '+g.s.map);
   for(let i=0;i<60*90&&g.stage.route;i++)T.run(1/60);if(g.stage.route)throw Error('stuck on the way to '+id+' at '+JSON.stringify([g.stage.at.x,g.stage.at.z,g.stage.route.pts]));T.run(.3);
  },
  // Rolls when a blow comes, strikes in the gaps, and shines the lantern into the cloud.
  fight(sec){
   const f=g.bout;if(!f)return 'gone';
   for(let t=0;t<sec&&g.bout&&!g.busy;t+=1/60){
    const o=f.bout,P=o.p,F=o.f,m=o.moveOf(F),d=Math.hypot(P.x-F.x,P.z-F.z),on=m&&F.hit<m.hits.length,tag=F.state+F.hit+Math.floor(o.time/4);g.pressed.clear();
    if(on&&F.t>m.hits[F.hit][0]-.13&&T.last!==tag){T.last=tag;send('Space')}
    if(on&&m.arc>3){if(F.state==='breath'&&F.t>.35&&d<6)send('KeyQ');if(F.t>.25)g.pressed.add('KeyS')}
    else if(d>2.3)g.pressed.add('KeyW');else if(!on&&P.stamina>30&&Math.floor(o.time*4)!==T.beat){T.beat=Math.floor(o.time*4);send('KeyE')}
    if(P.hp<40&&(o.items.verband>0||o.items.tonikum>0)&&!on)send('KeyI');
    g.clock+=1/60;g.tick(1/60);
   }
   return g.bout?f.bout.over:'gone';
  }
 };
});
await install();
const st=()=>p.evaluate(()=>{const g=nebelakten;return {mode:g.mode,ref:g.mode==='talk'?g.convo.ref:'',goal:g.objective.target,text:g.objective.text,map:g.s.map,side:g.s.side,quests:g.s.quests,money:g.s.money,honor:g.s.honor,focus:g.reading?.id}});
const calm=()=>p.waitForFunction(()=>!nebelakten.busy&&performance.now()>nebelakten.quiet);
const key=async c=>{await calm();await p.evaluate(c=>tour.send(c),c);await calm()};
let shots=0;const taken=new Set();
const snap=async name=>{if(quick||taken.has(name))return;taken.add(name);await calm();await p.evaluate(()=>{if(nebelakten.mode!=='fight')tour.settle();else{nebelakten.clock+=1/60;nebelakten.draw(1/60)}});await p.waitForTimeout(450);await p.screenshot({path:'qa/play-side-'+(en?'en-':'')+(second?'two-':'')+String(++shots).padStart(2,'0')+'-'+name+'.jpg',quality:88,animations:'disabled'})};
try{
 await calm();await snap('title');if(en){await p.locator('[data-act="lang"]:visible').first().click();await calm()}
 await p.locator('[data-act="side"]:visible').first().click();await calm();assert.equal((await st()).mode,'play');
 const all=await p.evaluate(()=>{const g=nebelakten;g.use(g.stage.point('aushang'));const o=g.convo.choices.map(c=>String(c.next||'').replace('zettel_','')).filter(k=>/^(kg_|lost_)/.test(k));g.free();g.use(g.stage.point('kopfgeldbrett'));o.push(...g.convo.choices.map(c=>String(c.next||'')).filter(k=>/^kopfgeld_/.test(k)));g.free();return o}),jobs=only?[only]:all;
 log(jobs.join(' '));assert(jobs.length>(only?0:6));
 for(const job of jobs){
  const before=await st(),said=new Set();let last='',same=0;
  // The note first: walk to the board, read it, keep it.
  for(let n=0;;n++){
   if(n>90)throw Error(job+' never ended');
   const s=await st(),sig=JSON.stringify([s.mode,s.ref,s.goal,s.map,s.quests,s.focus]);same=sig===last?same+1:0;last=sig;if(same>5)throw Error('stuck: '+sig);
   if(s.quests[job]==='done'&&s.mode==='play'){log(job,'done, money',s.money-before.money,'standing',s.honor-before.honor);break}
   if(s.mode==='play'){
    said.clear();
    // With every case closed, the guidance itself leads back to the board.
    if(s.side!==job){if(s.goal==='aushang')await snap('board');const wanted=bounty(job)&&s.map==='revier';await p.evaluate(k=>tour.walk(k),wanted?'kopfgeldbrett':undefined);if(wanted)await snap('posters');await key('KeyE');continue}
    if(s.goal==='book'){await key('KeyJ');await snap('journal-'+job);continue}
    assert(!s.quests[job]||s.quests[job]==='active');await p.evaluate(()=>tour.walk());await snap('at-'+s.goal+'-'+s.map);await key('KeyE');
   }else if(s.mode==='talk'){
    await snap('talk-'+s.ref.replace('/','-'));said.add(s.ref);
    const list=await p.evaluate(()=>nebelakten.convo.choices.map(c=>c.tracks?'tracks:'+c.tracks:c.next&&typeof c.next==='string'?c.next:c.next?'special':null)),who=s.ref.split('/')[0],others=all.filter(k=>k!==job),own={test:k=>bounty(job)?k.startsWith(job)||k==='route':(job==='lost_watch'?/^watch|^tracks|^zettel_/:/^kg_|^tracks|^zettel_/).test(k)&&!others.some(o=>k.includes(o))};
    const fits=list.map((k,i)=>[k,i]).filter(([k])=>k&&own.test(k)&&!said.has(who+'/'+k)),pick=fits[Math.min(second?1:0,fits.length-1)]?.[1]??list.findIndex(k=>!k);
    await key('Digit'+((pick<0?0:pick)+1));if((await st()).ref===s.ref&&(await st()).mode==='talk')await key('KeyE');
   }else if(s.mode==='journal'){
    if(s.goal!=='book'){await key('KeyJ');continue}
    assert(await p.evaluate(()=>{const g=nebelakten,f=[...document.querySelectorAll('[data-fact]')].map(e=>e.dataset.fact),n=g.s.links.length;for(const a of f)for(const b of f)if(a!==b&&g.s.links.length===n){g.show('journal');g.pin=null;g.fact(a);g.fact(b)}return g.s.links.length>n}),'nothing to connect');
   }else if(s.mode==='fight'){
    let r;for(let i=0;i<260;i++){r=await p.evaluate(()=>tour.fight(.5));if([2,6,11,17].includes(i))await snap('fight-'+job+'-'+i);if(r==='gone'||await p.evaluate(()=>nebelakten.busy))break}
    await p.waitForFunction(()=>nebelakten.mode!=='fight'&&!nebelakten.busy);log('  fight:',(await st()).mode);
   }else if(['read','link','hound','lost','won','travel','open'].includes(s.mode)){if(s.mode==='open')await p.evaluate(()=>tour.run(3.5));await snap(s.mode+'-'+(s.mode==='read'?s.focus:job));if(s.mode==='read'&&!quick)log('  read',s.focus);await key('KeyE')}
   else throw Error('unexpected '+sig);
  }
 }
 // What is done stays done.
 const s=await st();await p.evaluate(()=>nebelakten.save());await p.reload();await p.waitForFunction(()=>document.querySelector('#boot').hidden);await install();await p.locator('[data-act="continue"]:visible').first().click();await calm();
 const again=await st();assert.deepEqual([again.quests,again.money,again.map],[s.quests,s.money,s.map]);assert.deepEqual(errors,[]);log('PASS',JSON.stringify(await p.evaluate(()=>nebelakten.s.flags.filter(f=>/^kg_|^watch/.test(f)))));
}catch(e){console.error('ERROR',e.stack.slice(0,900),JSON.stringify(await st().catch(()=>0)));await p.screenshot({path:'qa/play-side-error.jpg'}).catch(()=>{});process.exitCode=1}
finally{await b.close()}
