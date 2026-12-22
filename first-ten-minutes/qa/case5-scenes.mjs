// The scenes and fights of case 5 in the real page, set up directly.
// PAGE=qa/preview.html node qa/case5-scenes.mjs <folder> [scene ...]     needs a build first
import {mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {launch} from './browser.mjs';
const [dir='qa/case5',...only]=process.argv.slice(2);mkdirSync(dir,{recursive:true});
const PI=Math.PI,base=['briefed_05','chapter_05','travel_giesserei','vey_house_seen','chamber_seen'],night=[...base,'case_05_showdown','case_05_ready','lilian_promise'],free=[...night,'bronzeengel_defeated'],beaten=[...free,'vey_beaten'];
const all="for(const k of ['giessform_seen','tam_night','ledger_mv','brannock_lady','brannock_hour','ben_slag','nan_face','emil_fog','oda_face','chorliste_seen','diary_lilian','echo_lilian','martha_robes','ezra_hum','hettie_flaw','starling_flaw'])g.s.clues.push(k);g.s.links.push('voice_bell','veiled_vey','for_lilian','break_bell');g.s.items.stimmgabel_silber=1;";
const cast="g.stage.cast(g.s);",use=k=>cast+"g.use(g.stage.point('"+k+"'))",gate=(k,m)=>cast+"g.rival='"+k+"';g.show('"+m+"','"+k+"')",talk=k=>cast+"g.begin('"+k+"')";
// map, position, flags, then what happens (runs in the page), seconds to wait
const scenes={
 foundry:['giesserei',[15,17.4,PI],base,''],brannock:['giesserei',[23,9.4,1.2],base,talk('brannock')],tam:['giesserei',[22.6,15.8,0],base,talk('nachtwaechter')],mould:['giesserei',[17,11.4,PI],base,use('mould')],ledger:['giesserei',[28.7,9.7,PI],base,use('ledger')],tin:['giesserei',[4.6,10.8,-PI/2],base,use('tin')],
 warder:['giesserei',[11.4,15.6,-2.2],base,''],guardgate:['giesserei',[11.6,15.4,-2.2],base,gate('guard','hound')],guardwon:['giesserei',[11.6,15.4,-2.2],[...base,'chorwaechter_defeated'],gate('guard','won')],hatch:['giesserei',[24.2,16.6,PI],night,''],
 ben:['docks',[13,14.2,1.5],base,talk('kaminkehrer')],nan:['docks',[48.6,12.6,1.5],base,talk('kind_streuner')],emil:['ashgrove',[33.9,11.4,0],base,talk('kuenstler')],martha:['ashgrove',[35.4,28.2,.8],base,talk('waescherin')],lane:['ashgrove',[31.4,9.6,-2.6],base,''],
 parlour:['haus_vey',[7.2,13.3,PI],base,''],oda:['haus_vey',[6.3,9,-1.6],base,talk('oda_vey')],diary:['haus_vey',[8.3,6.6,PI],base,use('diary')],choirlist:['haus_vey',[4.7,4.6,PI],base,use('choir_list')],toys:['haus_vey',[15.5,4.6,PI],base,use('toys')],child:['haus_vey',[15.6,10.2,1.9],base,''],
 lilian:['haus_vey',[18.4,6.3,2.4],base,cast+"g.begin('lilian_echo')"],eatergate:['haus_vey',[16.2,10.6,1.7],base,gate('eater','hound')],eaterwon:['haus_vey',[16.2,10.6,1.7],[...base,'stimmenfresser_defeated'],gate('eater','won')],
 chamber:['resonanzkammer',[13,18.4,PI],night,''],angelgate:['resonanzkammer',[13,15.6,PI],night,gate('angel','hound')],angelwon:['resonanzkammer',[13,15.6,PI],free,gate('angel','won')],angellost:['giesserei',[24.2,16.3,-1.2],night,gate('angel','lost')],
 miriamgate:['resonanzkammer',[13,9.9,PI],free,all+gate('miriam','hound')],miriamwon:['resonanzkammer',[13,9.9,PI],beaten,all+gate('miriam','won')],bell:['resonanzkammer',[13,8.6,PI],beaten,all+talk('glocke5')],
 perfect:['resonanzkammer',[13,8.6,PI],beaten,all+"g.ending('c5_perfect')",4],good:['resonanzkammer',[13,8.6,PI],beaten,all+"g.ending('c5_good')",1.5],early:['revier',[27.3,6.4,PI],base,"g.ending('c5_early')",1.4],rust:['revier',[27.3,6.4,PI],base,"g.ending('c5_rust')",1],
 map:['revier',[18.2,14.8,2.8],base,"g.show('travel')"],title:['revier',[18.2,14.8,2.8],base,"g.show('title')"],
 ...Object.fromEntries([['guard','giesserei',[11.6,15.4,-2.2],base],['eater','haus_vey',[16.2,10.6,1.7],base],['angel','resonanzkammer',[13,15.6,PI],night],['miriam','resonanzkammer',[13,9.9,PI],free]].map(([k,m,at,f])=>['fight-'+k,[m,at,f,all+cast+"g.s.items.verband=4;g.fight('"+k+"')"]]))
};
const lines={guard:[[13,15.6],[10.6,13.9],['baton@.72','baton@.9','note@1.6','note@2.52','forte@1.5','forte@1.86','stagger@.6','down@1.8']],eater:[[17,10.6],[20,10.2],['whisper@.7','whisper@.86','swallow@1.2','swallow@1.56','silence@.7','silence@1.96','stagger@.6','down@1.8']],
 angel:[[13,16.6],[13,13.4],['bell@.9','bell@1.26','echo@1.3','echo@2.2','skin@1.3','fall@1.7','fall@2.16','stagger@.6','down@2.4']],miriam:[[13,14.6],[13,11.2],['baton@.86','voices@.76','voices@1.15','lullaby@1.7','toll@1.8','toll@2.7','mask@1.2','stagger@.6','down@1.8']]};
const names=Object.keys(scenes).filter(n=>!only.length||only.some(o=>o===n||o.startsWith('fight-')&&n===o.split(':')[0])),b=await launch(),p=await b.newPage({viewport:{width:1280,height:720}});p.setDefaultTimeout(120000);
p.on('pageerror',e=>console.error(String(e.stack).slice(0,900)));p.on('console',e=>{if(e.type()==='error')console.error(e.text().slice(0,900))});
await p.goto(pathToFileURL(resolve(process.env.PAGE||'Nebelakten-3D.html')).href);await p.waitForFunction(()=>document.querySelector('#boot').hidden);
await p.evaluate(()=>{const g=nebelakten;g.loop=()=>{};g.quality='medium';g.view.resize('medium',false);window.g=g;
 window.play=(sec,dt=g.mode==='fight'?1/60:1/12)=>{for(let t=0;t<sec;t+=dt){g.clock+=dt;g.tick(dt);if(g.mode!=='fight'&&!g.busy)g.stage.frame(dt,g.clock,g.s,g.mode,g.focus,g.vision,true)}};
 window.shoot=()=>{g.view.force();for(let i=0;i<(g.mode==='fight'?2:1);i++){g.clock+=1/60;if(g.mode==='fight')g.tick(1/60);g.draw(1/60)}}});
for(const n of names){
 const [map,at,flags,run,sec=.6]=scenes[n];
 await p.evaluate(async({map,at,flags,run,sec})=>{
  const g=nebelakten;if(g.bout)g.disposeFight();g.back=null;g.vision=false;g.stage.fading=false;g.start(true,'fifth');while(g.busy)await new Promise(r=>setTimeout(r,20));
  g.s.flags.push(...flags);g.s.quests.case_05='active';g.s.stage='free';g.arrive(map,at);if(run)(0,eval)('{const g=nebelakten;'+run+'}');while(g.busy)await new Promise(r=>setTimeout(r,20));play(sec);
 },{map,at,flags,run,sec});
 const shot=async name=>{await p.evaluate(()=>shoot());await p.screenshot({path:dir+'/'+name+'.jpg',quality:88,animations:'disabled'})};
 if(!n.startsWith('fight-')){const a=Date.now();await shot(n);console.log(n,Date.now()-a);continue}
 // The fight by itself, with a hero who only keeps his distance: one picture per moment given as fight-rook:service@.5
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
