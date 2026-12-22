// The scenes and fights of case 3 in the real page, set up directly.
// node qa/case3-scenes.mjs <folder> [scene ...]     needs a build first
import {mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {launch} from './browser.mjs';
const [dir='qa/case3',...only]=process.argv.slice(2);mkdirSync(dir,{recursive:true});
const raid=['case_03_raid','travel_docks','raid_open','briefed_03','chapter_03','hall_seen','training_done','rook_lore','closed_02_talk','hester_awake'],inside=[...raid,'zealots_defeated'],beaten=[...inside,'rook_defeated'];
// map, position, flags, then what happens (runs in the page), seconds to wait
const scenes={
 hester:['revier',[33,9.4,1.4],raid.slice(2),"g.begin('hester_awake')"],fenwick:['revier',[31.4,9,.4],raid.slice(2),"g.begin('fenwick')"],infirmary:['revier',[29.6,11,2.6],raid.slice(2),''],
 locker:['revier',[25.4,16.2,0],[...raid.slice(2)],"g.s.links.push('rook_mole');g.use(g.stage.point('locker'))"],boots:['revier',[30.4,16.2,0],raid.slice(2),"g.use(g.stage.point('boots'))"],
 sigil:['revier',[10.6,14.6,-1.6],raid.slice(2),"g.vision=true;g.use(g.stage.point('cell_sigil'))"],
 holt:['revier',[27,9,0],['briefed_03','case_03_closed','holt_suspended'],"g.ending('c3_holt')",1.4],
 arrival:['docks',[5,12.4,1.57],raid,''],price:['docks',[26.6,11.4,2],raid,"g.begin('price_docks')"],tobias:['docks',[40.6,15,.8],raid,"g.begin('tobias')"],
 pier:['docks',[21,22.6,0],raid,"g.s.quests.drowned='active';g.vision=true",1],nate:['docks',[21,24.4,0],raid,"g.s.quests.drowned='active';g.begin('ghost')",2.2],door:['docks',[33,9.4,3.14],raid.filter(f=>f!=='raid_open'),"g.use(g.stage.point('door7'))",1.6],
 hall:['warehouse',[15,17.6,3.14],raid,''],zealots:['warehouse',[15,15.4,3.14],raid,"g.rival='zealots';g.show('hound','zealots')"],zealotswon:['warehouse',[15,15,3.14],inside,"g.rival='zealots';g.show('won','zealots')"],
 zealotslost:['docks',[30.4,10.8,-1.9],raid,"g.rival='zealots';g.show('lost','zealots')"],kneel:['warehouse',[8,12.6,-1.8],inside,''],
 rook:['warehouse',[13.6,9.2,-2.6],inside,"g.begin('rook_final')"],rookgate:['warehouse',[13.6,9.2,-2.6],inside,"g.rival='rook';g.show('hound','rook')"],rookwon:['warehouse',[11.2,9.4,-2.6],beaten,"g.rival='rook';g.show('won','rook')"],
 beaten:['warehouse',[8.8,8.2,-2.8],beaten,"g.begin('rook_final')"],vey:['warehouse',[15.8,9,2.8],beaten,"g.begin('vey')"],snuffed:['warehouse',[15.8,9,2.8],beaten,"g.begin('vey');g.node('vey','accuse')",1.9],vanished:['warehouse',[15.8,9,2.8],beaten,"g.begin('vey');g.node('vey','accuse')",3.4],
 perfect:['warehouse',[15.8,9,2.8],beaten,"g.s.items.glocke=1;g.ending('c3_perfect')",1.4],good:['warehouse',[15.8,9,2.8],beaten,"g.ending('c3_good')",1.4],
 ...Object.fromEntries(['zealots','rook'].map(k=>['fight-'+k,['warehouse',[15,15,3.14],k==='rook'?inside:raid,"g.fight('"+k+"')",0]]))
};
const names=Object.keys(scenes).filter(n=>!only.length||only.some(o=>o===n||o.startsWith('fight-')&&n===o.split(':')[0])),b=await launch(),p=await b.newPage({viewport:{width:1280,height:720}});p.setDefaultTimeout(120000);
p.on('pageerror',e=>console.error(String(e.stack).slice(0,900)));p.on('console',e=>{if(e.type()==='error')console.error(e.text().slice(0,900))});
await p.goto(pathToFileURL(resolve('Nebelakten-3D.html')).href);await p.waitForFunction(()=>document.querySelector('#boot').hidden);
await p.evaluate(()=>{const g=nebelakten;g.loop=()=>{};g.quality='medium';g.view.resize('medium',false);window.g=g;
 window.play=(sec,dt=g.mode==='fight'?1/60:1/12)=>{for(let t=0;t<sec;t+=dt){g.clock+=dt;g.tick(dt);if(g.mode!=='fight'&&!g.busy)g.stage.frame(dt,g.clock,g.s,g.mode,g.focus,g.vision,true)}};
 window.shoot=()=>{g.view.force();for(let i=0;i<(g.mode==='fight'?2:1);i++){g.clock+=1/60;if(g.mode==='fight')g.tick(1/60);g.draw(1/60)}}});
for(const n of names){
 const [map,at,flags,run,sec=.6]=scenes[n];
 await p.evaluate(async({map,at,flags,run,sec})=>{
  const {thirdCase}=window;const g=nebelakten;if(g.bout)g.disposeFight();g.back=null;g.vision=false;g.stage.fading=false;g.start(true,'third');while(g.busy)await new Promise(r=>setTimeout(r,20));
  g.s.flags.push(...flags);g.s.quests.case_03='active';g.arrive(map,at);if(run)(0,eval)('{const g=nebelakten;'+run+'}');while(g.busy)await new Promise(r=>setTimeout(r,20));play(sec);
 },{map,at,flags,run,sec});
 const shot=async name=>{await p.evaluate(()=>shoot());await p.screenshot({path:dir+'/'+name+'.jpg',quality:88,animations:'disabled'})};
 if(!n.startsWith('fight-')){const a=Date.now();await shot(n);console.log(n,Date.now()-a);continue}
 // The fight by itself, with a hero who only keeps his distance: one picture per moment given as fight-rook:service@.5
 const moments=only.filter(o=>o.startsWith(n+':')).map(o=>o.split(':')[1]);
 await p.evaluate(()=>play(2.4));await shot(n+'-start');
 for(const m of moments.length?moments:n==='fight-rook'?['service@.6','service@.95','triple@1.2','open@.4','feint@.7','feint@1.6','guard@0','down@1.2']:['swing@.7','swing@1.05','chorus@.5','chorus@1.1','chorus@1.5','delay@1.2','delay@1.8','stagger@.6']){
  const [k,t]=m.split('@');
  await p.evaluate(([k,t])=>{const o=g.bout.bout;if(k.startsWith('2')){k=k.slice(1);o.f=o.foes[1]}o.p.hp=100;Object.assign(o.p,{x:15,z:14.2,vx:0,vz:0});o.go(o.p,'move');o.foes.forEach((f,i)=>{Object.assign(f,o.foes.length>1?{x:15+(i?1.35:-1.35),z:11.9}:{x:15,z:11.8});f.hp=Math.max(f.hp,300);f.intro=false;f.wait=99;f.vx=f.vz=0;o.go(f,'stalk');f.yaw=Math.atan2(o.p.x-f.x,o.p.z-f.z)});
   play(.5);const w=o.wound;o.wound=()=>false;if(k!=='guard')for(const f of k==='chorus'?o.foes:[o.f])o.go(f,k);play(+t);o.wound=w},[k,t]);
  await shot(n+'-'+k+'-'+String(t).replace('.','_'));
 }
 console.log(n);await p.evaluate(()=>g.disposeFight());
}
await b.close();
