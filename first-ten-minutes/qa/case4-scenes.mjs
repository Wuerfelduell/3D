// The scenes and fights of case 4 in the real page, set up directly.
// PAGE=qa/preview.html node qa/case4-scenes.mjs <folder> [scene ...]     needs a build first
import {mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {launch} from './browser.mjs';
const [dir='qa/case4',...only]=process.argv.slice(2);mkdirSync(dir,{recursive:true});
const base=['briefed_04','chapter_04','travel_nordtor','travel_sternwarte','read_playbill','theater_seen','main_seen','tower_seen'],PI=Math.PI;
const all="for(const k of ['police_mask','fenwick_throat','diva_singing','diva_felix','mirror_frost','prompter_box','trapdoor_marks','mott_plan','ezra_tones','hettie_gears','hettie_alibi','tower_vial','starling_glass','diva_crabb','rack_coat'])g.s.clues.push(k);g.s.links.push('felix_thief','tower_lair','vials_choir');",masks="g.s.quests.masked_thief='active';",clock="g.s.quests.clockwork='active';g.s.flags.push('hettie_key_tip');",use=k=>"g.stage.cast(g.s);g.use(g.stage.point('"+k+"'))",gate=(k,m)=>"g.rival='"+k+"';g.show('"+m+"','"+k+"')";
const over=[...base,'case_04_showdown'],beaten=[...over,'felix_beaten','clockwork_stopped'];
// map, position, flags, then what happens (runs in the page), seconds to wait
const scenes={
 square:['nordtor',[5,12.6,1.57],base,''],playbill:['nordtor',[10.2,10,-2.6],base,use('playbill')],clockface:['nordtor',[30,13,2.4],base,use('clockface')],ezra:['nordtor',[36.4,10,2.6],base,"g.begin('turmwaechter')"],mott:['nordtor',[41,17.4,.9],base,"g.begin('gaswerker')"],finn:['nordtor',[46.4,11,2.7],base,masks+"g.begin('lehrling')"],
 stage:['theater',[4.8,12.4,PI/2],base,''],diva:['theater',[28.2,10,1.9],base,"g.begin('diva')"],pell:['theater',[8,7.4,-2],base,"g.begin('maskenmacher')"],felix_talk:['theater',[19.4,11.4,.9],base,"g.begin('souffleur')"],
 mirror:['theater',[30.2,7.4,2.4],base,use('mirror_table')],prompter:['theater',[18,12.6,0],base,use('prompter')],marks:['theater',[19,10.6,-2.4],base,use('trapdoor')],trap:['theater',[19,10.6,-2.4],base,all+use('trapdoor_down'),1.7],rack:['theater',[10,5.8,3],base,masks+use('rack')],
 crabb:['theater',[20.6,9,2.2],base,all+masks],crabbgate:['theater',[20.6,9,2.2],base,all+masks+"g.stage.cast(g.s);"+gate('masked','hound')],crabbwon:['theater',[17,10.8,2],[...base,'crabb_caught'],masks+gate('masked','won')],
 tower:['uhrturm',[15,19.3,PI],base,''],hettie:['uhrturm',[8,18,-1.1],base,"g.begin('uhrmacherin')"],vial:['uhrturm',[9.4,6.2,PI],base,use('vial')],phiole:['uhrturm',[9.4,6.2,PI],base,"g.s.clues.push('tower_vial');g.begin('phiole')"],shards:['uhrturm',[4.8,7.8,-1.6],base,"g.s.quests.starglass='active';"+use('shards')],guard:['uhrturm',[12.6,14.6,-2.1],base,clock],guardgate:['uhrturm',[12.6,14.6,-2.1],base,clock+gate('clockguard','hound')],guardwon:['uhrturm',[14,14.6,-2.4],[...base,'clockwork_stopped'],clock+gate('clockguard','won')],
 felix:['uhrturm',[15,13.4,PI],over,all],felixgate:['uhrturm',[15,13.4,PI],over,all+gate('felix','hound')],felixwon:['uhrturm',[15.4,12.4,2.7],beaten,all+gate('felix','won')],vials:['uhrturm',[20.4,6.4,3.1],beaten,all+"g.begin('vials')"],
 perfect:['uhrturm',[20.4,6.4,3.1],beaten,all+"g.ending('c4_perfect')",5],smash:['uhrturm',[20.4,6.4,3.1],beaten,all+"g.ending('c4_good')",1.5],early:['revier',[27.3,6.4,PI],base,all+"g.ending('c4_early')",1],mask:['revier',[27.3,6.4,PI],base,all+"g.ending('c4_mask')",1],
 main:['gaskanaele',[4.9,7,PI/2],base,''],wall:['gaskanaele',[30.2,7,1.9],[...base,'gasgeist_defeated'],use('wall')],ghost:['gaskanaele',[17.4,8.2,PI/2],base,''],ghostgate:['gaskanaele',[17,8.2,PI/2],base,gate('gasgeist','hound')],ghostwon:['gaskanaele',[20.4,8,PI/2],[...base,'gasgeist_defeated','mott_valve_tip'],gate('gasgeist','won')],east:['gaskanaele',[28,7.4,PI/2],[...base,'gasgeist_defeated','mott_valve_tip'],''],
 dome:['sternwarte',[11,16.6,PI],base,''],starling:['sternwarte',[13.2,10.8,2.2],base,"g.begin('astronom')"],scope:['sternwarte',[8.4,13.4,2.6],base,use('scope')],charts:['sternwarte',[6.6,7.6,-2.4],base,use('charts')],
 map:['revier',[18.2,14.8,2.8],base,"g.show('travel')"],fenwick:['revier',[31.4,9,.4],base,"g.begin('fenwick','throat')"],
 ...Object.fromEntries([['gasgeist','gaskanaele',[17,8.2,PI/2],'mott_valve_tip'],['clockguard','uhrturm',[13,14.6,-2],'hettie_key_tip'],['masked','theater',[17,10.8,2],'x'],['felix','uhrturm',[15,13.4,PI],'case_04_showdown']].map(([k,m,at,f])=>['fight-'+k,[m,at,[...base,f],all+masks+"g.s.quests.clockwork='active';g.fight('"+k+"')",0]]))
};
const lines={gasgeist:[[18.2,8.6],[21.6,7.8],['breath@.6','breath@.95','flicker@.65','burst@1.6','burst@2.05','blind@.4','stagger@.6','down@1.6']],clockguard:[[15.4,14.6],[13,12.4],['tick@.7','tick@1.05','quarter@.62','hour@1.6','hour@2.15','open@.5','down@2']],masked:[[16.6,10.8],[19.2,9.4],['thrust@.6','thrust@.85','feint@.5','finale@.7','finale@1.4','finale@1.85','down@1.4']],felix:[[15,14.2],[15,11],['aria@.6','aria@.93','choir@.65','high@1.4','high@2.12','whisper@.6','open@.6','down@1.8']]};
const names=Object.keys(scenes).filter(n=>!only.length||only.some(o=>o===n||o.startsWith('fight-')&&n===o.split(':')[0])),b=await launch(),p=await b.newPage({viewport:{width:1280,height:720}});p.setDefaultTimeout(120000);
p.on('pageerror',e=>console.error(String(e.stack).slice(0,900)));p.on('console',e=>{if(e.type()==='error')console.error(e.text().slice(0,900))});
await p.goto(pathToFileURL(resolve(process.env.PAGE||'Nebelakten-3D.html')).href);await p.waitForFunction(()=>document.querySelector('#boot').hidden);
await p.evaluate(()=>{const g=nebelakten;g.loop=()=>{};g.quality='medium';g.view.resize('medium',false);window.g=g;
 window.play=(sec,dt=g.mode==='fight'?1/60:1/12)=>{for(let t=0;t<sec;t+=dt){g.clock+=dt;g.tick(dt);if(g.mode!=='fight'&&!g.busy)g.stage.frame(dt,g.clock,g.s,g.mode,g.focus,g.vision,true)}};
 window.shoot=()=>{g.view.force();for(let i=0;i<(g.mode==='fight'?2:1);i++){g.clock+=1/60;if(g.mode==='fight')g.tick(1/60);g.draw(1/60)}}});
for(const n of names){
 const [map,at,flags,run,sec=.6]=scenes[n];
 await p.evaluate(async({map,at,flags,run,sec})=>{
  const g=nebelakten;if(g.bout)g.disposeFight();g.back=null;g.vision=false;g.stage.fading=false;g.start(true,'fourth');while(g.busy)await new Promise(r=>setTimeout(r,20));
  g.s.flags.push(...flags);g.s.quests.case_04='active';g.s.stage='free';g.arrive(map,at);if(run)(0,eval)('{const g=nebelakten;'+run+'}');while(g.busy)await new Promise(r=>setTimeout(r,20));play(sec);
 },{map,at,flags,run,sec});
 const shot=async name=>{await p.evaluate(()=>shoot());await p.screenshot({path:dir+'/'+name+'.jpg',quality:88,animations:'disabled'})};
 if(!n.startsWith('fight-')){const a=Date.now();await shot(n);console.log(n,Date.now()-a);continue}
 // The fight by itself, with a hero who only keeps his distance: one picture per moment given as fight-rook:service@.5
 const moments=only.filter(o=>o.startsWith(n+':')).map(o=>o.split(':')[1]);
 await p.evaluate(()=>play(2.4));await shot(n+'-start');
 for(const m of moments.length?moments:lines[n.slice(6)][2]){
  const [k,t]=m.split('@');
  await p.evaluate(([k,t,[me,foe]])=>{const o=g.bout.bout,f=o.f;o.p.hp=100;Object.assign(o.p,{x:me[0],z:me[1],vx:0,vz:0});o.go(o.p,'move');Object.assign(f,{x:foe[0],z:foe[1],hp:Math.max(f.hp,300),intro:false,wait:99,vx:0,vz:0,blind:1.5});o.beat=99;o.go(f,'stalk');f.yaw=Math.atan2(o.p.x-f.x,o.p.z-f.z);
   play(.5);const w=o.wound;o.wound=()=>false;o.go(f,k);if(o.def.moves[k])o.event('windup',k,[f]);else if(k==='open')o.event('open',{foe:f});play(+t);o.wound=w},[k,t,lines[n.slice(6)]]);
  await shot(n+'-'+k+'-'+String(t).replace('.','_'));
 }
 console.log(n);await p.evaluate(()=>g.disposeFight());
}
await b.close();
