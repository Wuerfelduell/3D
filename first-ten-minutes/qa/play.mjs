// Plays the game through the real page: guidance, talks, clues, fights and an
// ending. The page clock is stepped, so it also works without a GPU.
// node qa/play.mjs [en] [half|drowned] [quick]           case 1
// node qa/play.mjs both [half|drowned] [quick]           case 1 and on into case 2
// node qa/play.mjs second [runaway|anselm|good] [quick]  case 2 from the title
// node qa/play.mjs third [holt|bell] [quick]             case 3 from the title, 'bell' loses the bell
// node qa/play.mjs fourth [mask|early|smash] [quick]     case 4 from the title
// node qa/play.mjs fifth [rust|veil|shatter] [quick]     case 5 from the title
// node qa/play.mjs sixth [seer|early|smash] [quick]     case 6 from the title
// node qa/play.mjs seventh [heir|piper|early|burn] [quick]   case 7 from the title
// node qa/play.mjs ninth [good|early|vey] [quick]        case 9 from the title
// node qa/play.mjs fifth to7 [quick]                     from case 5 on through to the end of case 7
// node qa/play.mjs saga [quick]                          all cases
// PAGE=qa/preview.html plays another page than the built one.
// Pictures go to qa/.
import {launch} from './browser.mjs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const args=process.argv.slice(2),seventh=args.includes('seventh'),ninth=args.includes('ninth'),fallen=args.includes('good')&&args.includes('ninth')?2:args.includes('early')?1:args.includes('vey')?0:3,to=+(args.find(a=>/^to\d$/.test(a))||'').slice(2),sixth=args.includes('sixth'),guest=args.includes('seer')?0:args.includes('early')?1:args.includes('smash')?2:3,night=['heir','piper','early','burn'].find(k=>args.includes(k))||'cut',en=args.includes('en'),quick=args.includes('quick'),finale=args.includes('drowned')?0:args.includes('half')?1:2,second=args.includes('second'),third=args.includes('third'),fourth=args.includes('fourth'),fifth=args.includes('fifth'),saga=args.includes('saga'),both=args.includes('both')||saga,until=to||(ninth||saga?9:seventh?7:sixth?6:fifth?5:fourth?4:third?3:both||second?2:1),judged=args.includes('holt')?0:args.includes('bell')?1:2,toll=args.includes('rust')?0:args.includes('veil')?1:args.includes('shatter')?2:3,sentence=args.includes('mask')?0:args.includes('early')?1:args.includes('smash')?2:3,verdict=args.includes('runaway')?0:args.includes('anselm')?1:args.includes('good')?2:3;
const b=await launch(),p=await b.newPage({viewport:{width:1280,height:720}}),errors=[],began=Date.now(),log=(...a)=>console.log(Math.round((Date.now()-began)/1000)+'s',...a);
p.setDefaultTimeout(120000);
p.on('pageerror',e=>{errors.push(e.message);console.error(String(e.stack||e).slice(0,900))});
p.on('console',e=>{if(e.type()==='error'){errors.push(e.text());console.error(e.text().slice(0,900))}});
await p.goto(pathToFileURL(resolve(process.env.PAGE||'Nebelakten-3D.html')).href);
await p.waitForFunction(()=>document.querySelector('#boot').hidden);
const install=()=>p.evaluate(()=>{
 const g=nebelakten;g.loop=()=>{};g.quality='low';g.view.resize('low');
 const send=(code,up=true)=>{document.dispatchEvent(new KeyboardEvent('keydown',{code,bubbles:true}));if(up)document.dispatchEvent(new KeyboardEvent('keyup',{code,bubbles:true}))};
 const T=window.tour={send,
  run(sec,dt=1/60){for(let t=0;t<sec;t+=dt){if(g.busy)return;g.clock+=dt;g.tick(dt)}if(g.mode==='play')g.hudStep();g.foresee(1e12)},
  draw(n=3){for(let i=0;i<n;i++){g.clock+=1/60;g.draw(1/60)}},
  settle(){g.stage.snap=true;g.view.force();T.draw(3)},
  // Walks where the guidance points, exactly like the G key.
  walk(id){
   const target=id||g.objective.target;if(!g.stage.assist(target))throw Error('no way to '+target);
   for(let i=0;i<60*90&&g.stage.route;i++)T.run(1/60);
   if(g.stage.route)throw Error('stuck on the way to '+target);
   T.run(.3);return g.hud.dataset.near;
  },
  // One second of a fight with human timing.
  fight(sec){
   const f=g.bout;if(!f)return 'gone';
   for(let t=0;t<sec&&g.bout&&!g.busy;t+=1/60){
    const o=f.bout,P=o.p,F=o.threats[0]||o.f,d=Math.hypot(P.x-o.f.x,P.z-o.f.z),m=o.moveOf(F),sung=m&&m.song&&F.t<m.hits[0][0]-.55,on=m&&F.hit<m.hits.length&&!sung,id=on?F.state+F.hit+o.time.toFixed(0):'',tag=F.i+F.state+F.hit;
    g.pressed.clear();
    if(on&&F.t>m.hits[F.hit][0]-.13&&T.last!==tag){T.last=tag;if(o.lesson===2)T.guard=.5;else send('Space')}
    if(!m)T.last='';T.guard-=1/60;if(T.guard>0)g.pressed.add('KeyF');
    for(const r of o.rings||[])if(!r.done&&T.ring!==r){const q=Math.hypot(P.x-r.x,P.z-r.z)-r.r;if(q>0&&q<r.speed*.2){T.ring=r;send('Space')}}
    if(on&&m.glass&&o.lore&&o.mirrors>0&&F.t>.3&&P.state==='move')send('KeyQ');
    else if(sung&&d<2.5&&F.t>.35){if(P.state==='move')send(o.def.fork&&o.lore?'KeyQ':'KeyR')}
    else if(on&&m.arc>3){if(F.t>.25)g.pressed.add('KeyS')}
    else if(o.kind==='warden'&&!on&&o.items.bannsalz>0&&d<4&&F.state==='stalk'&&P.state==='move'&&o.time>4+6*(3-o.items.bannsalz))send('KeyQ');
    else if(d>2.45-(o.kind==='holt'?.45:o.kind==='warden'?.3:0))g.pressed.add('KeyW');
    else if(!on&&P.stamina>30&&o.lesson!==1&&o.lesson!==2&&Math.floor(o.time*4)!==T.beat){T.beat=Math.floor(o.time*4);send(o.lesson===3||o.guarded()&&Math.random()<.8?'KeyR':o.lesson===4?'KeyI':'KeyE')}
    if(P.hp<40&&(o.items.verband>0||o.items.tonikum>0)&&!on)send('KeyI');
    g.clock+=1/60;g.tick(1/60);
   }
   return g.bout?f.bout.over||f.bout.lesson:'gone';
  }
 };
});
await install();
const st=()=>p.evaluate(()=>({mode:nebelakten.mode,ref:document.body.dataset.dialogue,goal:nebelakten.objective.target,busy:nebelakten.busy,clues:nebelakten.s.clues.length,links:nebelakten.s.links.length,near:nebelakten.hud.dataset.near}));
const calm=()=>p.waitForFunction(()=>!nebelakten.busy&&performance.now()>nebelakten.quiet);
const key=async c=>{await calm();await p.evaluate(c=>tour.send(c),c);await calm()};
const click=async a=>{await calm();await p.locator('[data-act="'+a+'"]:visible').first().click();await calm()};
let shots=0;
const snap=async name=>{if(quick)return;await calm();await p.evaluate(()=>{if(nebelakten.mode!=='fight')tour.settle();else tour.draw(2)});await p.waitForTimeout(450);await p.screenshot({path:'qa/play-'+(en?'en-':'')+String(++shots).padStart(2,'0')+'-'+name+'.jpg',quality:88,animations:'disabled'})};
const fight=async name=>{
 for(let i=0;i<260;i++){
  const r=await p.evaluate(()=>tour.fight(.5));
  // The figure has to face the way the rules say.
  if(!i)assert(await p.evaluate(()=>{const e=nebelakten.stage.hero.root.matrixWorld.elements,a=nebelakten.bout?.bout.p.yaw;return a===undefined||e[8]*Math.sin(a)+e[10]*Math.cos(a)>.5}),'the hero looks the wrong way');
  if([2,5,9,14,19,25].includes(i))await snap(name+'-'+i);
  if(r==='won'||r==='lost'||r==='gone'){log(name,r,'after',i/2,'s');if(r==='won'){await p.evaluate(()=>tour.fight(1.2));await snap(name+'-won')}for(let k=0;k<12;k++)if(await p.evaluate(()=>tour.fight(.5))==='gone'||await p.evaluate(()=>nebelakten.busy))break;await p.waitForFunction(()=>nebelakten.mode!=='fight'&&!nebelakten.busy);return r}
 }
 throw Error(name+' never ended');
};
try{
 await calm();await snap('title');if(en){await click('lang')}
 if(ninth){await click('ninth');if(!fallen)await p.evaluate(()=>{const s=nebelakten.s;s.flags=s.flags.filter(f=>f!=='vey_arrested')})}else if(seventh)await click('seventh');else if(sixth)await click('sixth');else if(second||third||fourth||fifth)await click(fifth?'fifth':fourth?'fourth':third?'third':'second');else{await click('new');await snap('intro');await key('Escape')}
 const been=new Set();let finished=false,asked='',last='',same=0;
 for(let n=0;n<(saga?2100:260*Math.max(1,Math.min(7,until)-3));n++){
  const s=await st(),sig=JSON.stringify(s);same=sig===last?same+1:0;last=sig;if(same>4)throw Error('stuck: '+sig);
  if(s.mode==='talk'){
   if(!been.has('shot'+s.ref)&&(s.ref.endsWith('start')||/brief|erz|training_ausgang|report|accuse|caught|epilogue|end_|fight/.test(s.ref))){been.add('shot'+s.ref);await snap('talk-'+s.ref.replace('/','-'))}
   been.add(s.ref);
   const list=await p.evaluate(()=>nebelakten.convo.choices.map(c=>typeof c.next==='string'?c.next:c.next?'special':null));
   const who=s.ref.split('/')[0],goal=await p.evaluate(()=>nebelakten.objective.text),shut=await p.evaluate(()=>nebelakten.s.flags.includes('case_07_closed'));
   if(s.ref==='price/accuse'){await key('Digit'+(finale+1));continue}
   if(s.ref==='marlowe/accuse'){await key('Digit'+(verdict+1));continue}
   if(s.ref==='marlowe/accuse3'){await key('Digit'+(judged?2:1));continue}
   if(s.ref==='marlowe/accuse4'){await key('Digit'+[1,3,2,2][sentence]);continue}
   if(s.ref==='marlowe/early4'){await key('Digit1');continue}
   if(s.ref==='marlowe/accuse6'){await key('Digit'+[1,3,2,2][guest]);continue}
   if(s.ref==='marlowe/early6'){await key('Digit1');continue}
   if(s.ref==='kabinett6/start'){await key('Digit'+(list.indexOf(guest===2?'smash':'perfect')+1));continue}
   if(s.ref==='marlowe/accuse7'){await key('Digit'+(night==='heir'?1:2));continue}
   if(s.ref==='marlowe/wren7'){await key('Digit'+list.length);continue}
   if(s.ref==='marlowe/accuse78'){await key('Digit'+(night==='piper'?1:night==='early'?3:2));continue}
   if(s.ref==='marlowe/early78'){await key('Digit1');continue}
   if(s.ref==='webstuhl8/start'){await key('Digit'+(list.indexOf(night==='burn'?'burn':'perfect')+1));continue}
   if(s.ref==='marlowe/accuse9'){await key('Digit'+((fallen>1?list.indexOf('special'):list.indexOf(fallen?'early9':'vey9'))+1));continue}
   if(s.ref==='marlowe/early9'){await key('Digit1');continue}
   if(s.ref==='sternspiegel9/start'){await key('Digit'+((list.includes('briefe')?list.indexOf('briefe'):list.includes('warum')?list.indexOf('warum'):list.indexOf(fallen===2?'smash':'perfect'))+1));continue}
   if(s.ref==='marlowe/accuse5'){await key('Digit'+[1,3,2,2][toll]);continue}
   if(s.ref==='marlowe/early5'){await key('Digit1');continue}
   if(s.ref==='glocke5/start'){await key('Digit'+((list.includes('lilian')?list.indexOf('lilian'):list.indexOf(toll===2?'smash':'perfect'))+1));continue}
   if(s.ref==='vials/start'){await key('Digit'+(sentence===3?1:list.indexOf('smash')+1));continue}
   if(s.ref==='vey/start'){await key('Digit'+judged);continue}
   if(s.ref==='holt/training_ausgang'){await key('Digit'+(list.indexOf('training_go_fall')+1));continue}
   // Side jobs are for play-side.mjs.
   let i=list.findIndex(k=>k&&!/^kg_|^laden$/.test(k)&&k!=='caught'&&k!=='smash_unsure'&&!(who==='price'&&k!=='accuse'&&k!=='rook'&&k!=='star9')&&k!=='training_go_fall'&&(k!=='accuse3'||/Maulwurf|mole/.test(goal))&&(k!=='accuse4'||/Stimmendieb|voice thief/.test(goal))&&(k!=='accuse7'||/ertrunken|drowned/.test(goal)||night==='heir'&&/geschieht|happening/.test(goal)&&!shut)&&(k!=='accuse78'||/geschieht|happening/.test(goal))&&(k!=='accuse6'||/dreizehnten Gast|thirteenth guest/.test(goal))&&(k!=='accuse9'||/dahinter|hinter allem|behind it all/.test(goal))&&(k!=='accuse5'||/Glocke hängt|bell hangs/.test(goal))&&(!been.has(who+'/'+k)||k==='start'&&!s.ref.endsWith('/start')));
   if(i<0)i=Math.max(0,list.indexOf(null));
   await key('Digit'+(i+1));if((await st()).ref===s.ref&&(await st()).mode==='talk')await key('KeyE');
  }else if(s.mode==='open'){await p.evaluate(()=>tour.run(1.5));await snap('opening');await p.evaluate(()=>tour.run(2));await calm();await snap('arrive-'+await p.evaluate(()=>nebelakten.s.map))}
  else if(s.mode==='travel'){await snap('map');await key('KeyE');await snap('arrive-'+await p.evaluate(()=>nebelakten.s.map))}
  else if(s.mode==='fight')assert.notEqual(await fight(await p.evaluate(()=>nebelakten.kind)),'x');
  else if(['read','link','hound','lost','won','ending'].includes(s.mode)){await snap(s.mode+(s.mode==='read'?'-'+await p.evaluate(()=>nebelakten.reading.id):['hound','lost','won'].includes(s.mode)?'-'+await p.evaluate(()=>nebelakten.rival||'hound'):''));await key('KeyE')}
  else if(s.mode==='journal'){
   if(s.goal!=='book'){await key('KeyJ');continue}
   const done=await p.evaluate(()=>{
    const g=nebelakten,q=(a,b)=>{g.fact(a);g.fact(b)},f=[...document.querySelectorAll('[data-fact]')].map(e=>e.dataset.fact),n=g.s.links.length;
    for(const a of f)for(const b of f)if(a!==b&&g.s.links.length===n){g.show('journal');g.pin=null;q(a,b)}
    return g.s.links.length>n;
   });assert(done,'nothing to connect');
  }
  else if(s.mode==='result'&&await p.evaluate(()=>nebelakten.closing)<until){await snap('chapter');been.clear();await key('KeyE')}
  else if(s.mode==='result'){
   await snap('result');log('finished',JSON.stringify(await p.evaluate(()=>({ending:nebelakten.s.ending,clues:nebelakten.s.clues.length,links:nebelakten.s.links.length,honor:nebelakten.s.honor,seconds:Math.round(nebelakten.s.seconds),falls:nebelakten.s.falls}))));
   if(!second&&!third&&!fourth&&!fifth&&!sixth&&!seventh&&!ninth)assert.equal(await p.evaluate(()=>nebelakten.s.ending),['c1_drowned','c1_half','c1_good'][finale]);
   if(both||second)assert.equal(await p.evaluate(()=>nebelakten.s.ending2),['c2_runaway','c2_anselm','c2_good','c2_perfect'][verdict]);
   if(third||saga)assert.equal(await p.evaluate(()=>nebelakten.s.ending3),['c3_holt','c3_good','c3_perfect'][judged]);
   if(fourth||saga)assert.equal(await p.evaluate(()=>nebelakten.s.ending4),['c4_mask','c4_early','c4_good','c4_perfect'][sentence]);
   if(fifth||saga)assert.equal(await p.evaluate(()=>nebelakten.s.ending5),['c5_rust','c5_early','c5_good','c5_perfect'][toll]);
   if((sixth||fifth||saga)&&until>5&&!ninth)assert.equal(await p.evaluate(()=>nebelakten.s.ending6),['c6_seer','c6_early','c6_good','c6_perfect'][guest]);
   if(until>6&&!ninth)assert.deepEqual(await p.evaluate(()=>[nebelakten.s.ending7,nebelakten.s.ending8]),{heir:['c7_heir','c8_perfect'],piper:['c7_wren','c8_piper'],early:[null,'c8_early'],burn:[null,'c8_good'],cut:[null,'c8_perfect']}[night]);
   if(until>8)assert.equal(await p.evaluate(()=>nebelakten.s.ending9),['c9_vey','c9_early','c9_good','c9_perfect'][fallen]);
   await key('KeyE');assert.equal((await st()).mode,'play');
   await p.evaluate(()=>nebelakten.save());await p.reload();await p.waitForFunction(()=>document.querySelector('#boot').hidden);await install();
   await click('continue');assert.equal((await st()).clues,s.clues);log('saved and loaded');finished=true;break;
  }
  else if(s.mode==='play'){
   if(s.goal==='book'){if(!been.has('j'+s.links)){been.add('j'+s.links);await key('KeyJ');await snap('journal-'+s.links)}else await key('KeyJ');continue}
   const near=await p.evaluate(()=>tour.walk());
   if(!been.has('go'+s.goal)){been.add('go'+s.goal);await snap('at-'+s.goal)}
   const hidden=await p.evaluate(()=>!!nebelakten.stage.point(nebelakten.objective.target).hidden);
   if(hidden){await key('KeyQ');await p.evaluate(()=>tour.run(.2));if(!quick)await p.evaluate(()=>{nebelakten.stage.vision=1});await snap('sight-'+s.goal)}
   if(!quick||!been.has('log'+s.goal)){been.add('log'+s.goal);log(s.goal,await p.evaluate(()=>nebelakten.hud.dataset.near))}
   await key('KeyE');
  }else throw Error('unexpected '+sig);
 }
 assert(finished,'never came to the end');assert.deepEqual(errors,[]);log('PASS');
}catch(e){console.error('ERROR',e.stack.slice(0,900),JSON.stringify(await st().catch(()=>0)));await p.screenshot({path:'qa/play-error.jpg'}).catch(()=>{});process.exitCode=1}
finally{await b.close()}
