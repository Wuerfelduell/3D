// The scenes and fights of case 6 in the real page, set up directly.
// PAGE=qa/preview.html node qa/case6-scenes.mjs <folder> [scene ...]     needs a build first
import {mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {launch} from './browser.mjs';
const [dir='qa/case6',...only]=process.argv.slice(2);mkdirSync(dir,{recursive:true});
const PI=Math.PI,base=['briefed_06','ball_seen','studio_seen','cabinet_seen'],known=[...base,'atelier_known','plate_given'],show=[...known,'case_06_showdown'],beaten=[...show,'mews_beaten','silberbad_schleim_defeated'];
const all="for(const k of ['ashcombe_seer','ashcombe_shadow','list_seen','no_shadows','owen_shadow','abel_drive','ada_bath','plate_vision','silver_bath','plates_wrong','orsolya_mews','mirrors_scraped','owen_mews'])g.s.clues.push(k);g.s.links.push('shadow_bath','thirteenth','shadow_man');g.s.items.silbernitrat=1;";
const cast="g.stage.cast(g.s);",use=k=>cast+"g.use(g.stage.point('"+k+"'))",gate=(k,m)=>cast+"g.rival='"+k+"';g.show('"+m+"','"+k+"')",talk=k=>cast+"g.begin('"+k+"')";
// map, position, flags, then what happens (runs in the page), seconds to wait
const scenes={
 hall:['ballsaal',[17,17.4,PI],base,''],shadow:['ballsaal',[23,13.8,2],base,'',1.6],ashcombe:['ballsaal',[12.7,8.6,PI],base,talk('ashcombe')],student:['ballsaal',[9,12.4,-PI/2],base,talk('student')],kutscher:['ballsaal',[12.6,14.6,0],base,talk('kutscher')],
 guests:['ballsaal',[29.2,7.2,PI],base,use('guests')],lamp:['ballsaal',[17,12.6,PI],base,"g.vision=true;"+use('lamp')],
 abzuggate:['ballsaal',[21.6,13.6,1.9],base,gate('abzug','hound')],abzugwon:['ballsaal',[20.4,14.4,1.9],[...base,'schattenabzug_defeated'],gate('abzug','won')],abzuglost:['ballsaal',[17,17.4,PI],base,gate('abzug','lost')],
 studio:['atelier',[7.2,13.1,PI],base,''],ada:['atelier',[7.4,8.2,PI],base,talk('fotografin')],lucan:['atelier',[10.6,10.9,1.8],base,talk('mews')],plates:['atelier',[3.6,6,PI],base,use('plates')],plate:['atelier',[11.8,6,PI],known,use('inspect_platte')],bath:['atelier',[20.6,6,PI],known,use('bath')],
 darkroom:['atelier',[18,11,2.4],base,'',1.6],negativgate:['atelier',[18.6,9.6,1.7],base,gate('negativ','hound')],negativwon:['atelier',[17.2,9.6,1.6],[...base,'negativ_geist_defeated'],gate('negativ','won')],negativlost:['atelier',[7.2,13.1,PI],base,gate('negativ','lost')],
 front:['nordtor',[24,21,0],known,''],cabinet:['spiegelkabinett',[15,22.1,PI],known,''],orsolya:['spiegelkabinett',[7.3,19.6,-PI/2],known,talk('wahrsagerin')],maze:['spiegelkabinett',[15,17.6,PI],known,''],scraped:['spiegelkabinett',[5.3,9.2,-PI/2],known,use('scraped')],
 slimegate:['spiegelkabinett',[18.8,19.8,1.7],known,gate('slime','hound')],slimewon:['spiegelkabinett',[17.2,20.4,1.7],[...known,'silberbad_schleim_defeated'],gate('slime','won')],slimelost:['spiegelkabinett',[15,22.1,PI],known,gate('slime','lost')],
 marlowe:['revier',[27.3,6.4,PI],known,all+talk('marlowe')],accuse:['revier',[27.3,6.4,PI],known,all+"g.begin('marlowe','accuse6')"],
 waiting:['spiegelkabinett',[15,11.6,PI],show,all],guestgate:['spiegelkabinett',[15,9.6,PI],show,all+gate('guest','hound')],guestwon:['spiegelkabinett',[15,8.6,PI],beaten,all+gate('guest','won')],guestlost:['nordtor',[24,22.6,PI],show,all+gate('guest','lost')],
 kneeling:['spiegelkabinett',[15,8.6,PI],beaten,all+talk('kabinett6')],pour:['spiegelkabinett',[15,8.6,PI],beaten,all+cast+"g.begin('kabinett6','perfect')",5],smash:['spiegelkabinett',[15,8.6,PI],beaten,all+cast+"g.begin('kabinett6','smash')",1],
 perfect:['spiegelkabinett',[15,8.6,PI],beaten,all+"g.ending('c6_perfect')",4],good:['spiegelkabinett',[15,8.6,PI],beaten,all+"g.ending('c6_good')",1.5],early:['revier',[27.3,6.4,PI],known,"g.ending('c6_early')",1.4],seer:['revier',[27.3,6.4,PI],known,"g.ending('c6_seer')",1],
 map:['revier',[18.2,14.8,2.8],known,"g.show('travel')"],title:['revier',[18.2,14.8,2.8],known,"g.show('title')"],
 ...Object.fromEntries([['abzug','ballsaal',[21.6,13.6,1.9],base],['negativ','atelier',[18.6,9.6,1.7],base],['slime','spiegelkabinett',[18.8,19.8,1.7],known],['guest','spiegelkabinett',[15,9.6,PI],show]].map(([k,m,at,f])=>['fight-'+k,[m,at,f,all+cast+"g.s.items.verband=4;g.fight('"+k+"')"]]))
};
const lines={abzug:[[22.2,13.4],[25.2,12.4],['grip@.8','grip@1.02','flicker@.78','flicker@1.58','floor@.7','floor@1.6','floor@1.98','stagger@.6','down@1.8']],negativ:[[18.8,9.7],[21.8,9.4],['flash@1.1','flash@1.4','turnabout@.86','turnabout@1.42','over@1.6','over@2.08','stagger@.6','down@1.8']],
 slime:[[18.8,19.5],[22,19.1],['splash@.7','splash@.86','acid@1.36','wave@1.3','wave@2.1','stagger@.6','down@2.4']],guest:[[15,11.4],[15,8.4],['twelve@.76','twelve@1.88','cane@.9','powder@1.1','powder@1.35','borrow@1.2','fall@.8','fall@1.7','fall@2.22','stagger@.6','down@1.8']]}
const names=Object.keys(scenes).filter(n=>!only.length||only.some(o=>o===n||o.startsWith('fight-')&&n===o.split(':')[0])),b=await launch(),p=await b.newPage({viewport:{width:1280,height:720}});p.setDefaultTimeout(120000);
p.on('pageerror',e=>console.error(String(e.stack).slice(0,900)));p.on('console',e=>{if(e.type()==='error')console.error(e.text().slice(0,900))});
await p.goto(pathToFileURL(resolve(process.env.PAGE||'Nebelakten-3D.html')).href);await p.waitForFunction(()=>document.querySelector('#boot').hidden);
await p.evaluate(()=>{const g=nebelakten;g.loop=()=>{};g.quality='medium';g.view.resize('medium',false);window.g=g;
 window.play=(sec,dt=g.mode==='fight'?1/60:1/12)=>{for(let t=0;t<sec;t+=dt){g.clock+=dt;g.tick(dt);if(g.mode!=='fight'&&!g.busy)g.stage.frame(dt,g.clock,g.s,g.mode,g.focus,g.vision,true)}};
 window.shoot=()=>{g.view.force();for(let i=0;i<(g.mode==='fight'?2:1);i++){g.clock+=1/60;if(g.mode==='fight')g.tick(1/60);g.draw(1/60)}}});
for(const n of names){
 const [map,at,flags,run,sec=.6]=scenes[n];
 await p.evaluate(async({map,at,flags,run,sec})=>{
  const g=nebelakten;if(g.bout)g.disposeFight();g.back=null;g.vision=false;g.stage.fading=false;g.start(true,'sixth');while(g.busy)await new Promise(r=>setTimeout(r,20));
  g.s.flags.push(...flags);g.s.quests.case_06='active';g.s.stage='free';g.arrive(map,at);g.show('play');if(run)(0,eval)('{const g=nebelakten;'+run+'}');while(g.busy)await new Promise(r=>setTimeout(r,20));play(sec);
 },{map,at,flags,run,sec});
 const shot=async name=>{await p.evaluate(()=>shoot());await p.screenshot({path:dir+'/'+name+'.jpg',quality:88,animations:'disabled'})};
 if(!n.startsWith('fight-')){const a=Date.now();await shot(n);console.log(n,Date.now()-a);continue}
 // The fight by itself, with a hero who only keeps his distance: one picture per moment given as fight-guest:sabre@.5
 const moments=only.filter(o=>o.startsWith(n+':')).map(o=>o.split(':')[1]);
 await p.evaluate(()=>play(2.4));await shot(n+'-start');
 for(const m of moments.length?moments:lines[n.slice(6)][2]){
  const [k,t]=m.split('@');
  await p.evaluate(([k,t,[me,foe]])=>{const o=g.bout.bout,f=o.f;o.p.hp=100;Object.assign(o.p,{x:me[0],z:me[1],vx:0,vz:0});o.go(o.p,'move');Object.assign(f,{x:foe[0],z:foe[1],hp:Math.max(f.hp,300),intro:false,hidden:false,skin:0,wait:99,vx:0,vz:0,blind:1.5});o.beat=99;o.go(f,'stalk');f.yaw=Math.atan2(o.p.x-f.x,o.p.z-f.z);
   play(.5);const w=o.wound;o.wound=()=>false;o.go(f,k);if(o.def.moves[k])o.event('windup',k,[f]);else if(k==='open')o.event('open',{foe:f});play(+t);o.wound=w},[k,t,lines[n.slice(6)]]);
  await shot(n+'-'+k+'-'+String(t).replace('.','_'));
 }
 console.log(n);await p.evaluate(()=>g.disposeFight());
}
await b.close();
