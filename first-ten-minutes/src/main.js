import * as T from 'three';
import './takes-page.js';
import {createView} from './view.js';
import {Stage} from './investigation.js';
import {createFight} from './fight.js';
import {Sound} from './audio.js';
import {paint,keys} from './menu.js';
import {choose,db,tr,talk,flag,evidence,facts,link,nextStep,newCase,conclude,consequences,meets,loadCase,checkpoint} from './case.js';
import {arrivals,chapter,destinations,doors,secondCase,lastCase,order,following} from './case2.js';
import {thirdCase} from './case3.js';
import {fourthCase} from './case4.js';
import {fifthCase} from './case5.js';
import {sixthCase} from './case6.js';
import {seventhCase} from './case7.js';
import {ninthCase} from './case9.js';
import {follow,isJob,listed,news,sideStart,talksSide,title,tracked} from './side.js';
import {rivals} from './rivals.js';
import {opening4} from './plans4.js';
import {opening5} from './plans5.js';
import {opening6} from './plans6.js';
import {opening7} from './plans7.js';
import {opening9} from './plans9.js';
import {arrivalNotes4,scenes4,talks4} from './case4.js';
import {arrivalNotes5,scenes5,talks5} from './case5.js';
import {arrivalNotes6,scenes6,talks6} from './case6.js';
import {arrivalNotes7,scenes7,talks7} from './case7.js';
import {arrivalNotes9,scenes9,talks9} from './case9.js';
import {extras,foes} from './voices.js';
import {reach} from './nav.js';
import {speak} from './tongue.js';
import {crest,icon} from './icons.js';
const $=q=>document.querySelector(q);
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const nextFrame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
const modes=['auto','high','medium','low'];
const slot='kettlegate.first-ten.1',prefs=slot+'.prefs';
const pos=new T.Vector3(),direction=new T.Vector3(),zero=new T.Vector3(0,0,0);
const trim=(x,a,b)=>Math.max(a,Math.min(x,b));
// Doors that open before your eyes the first time: the flag they set, seconds, sounds.
const opening={crypt_door:{flag:'crypt_open',time:2.9,run:g=>g.extra.slab(2.1)},door7:{flag:'raid_open',time:2.5,run:g=>{g.audio.play('whistle');setTimeout(()=>g.audio.play('burst'),700)}},...opening4,...opening5,...opening6,...opening7,...opening9};
// The title page can start every case directly.
const arrivalNotes=[...arrivalNotes4,...arrivalNotes5,...arrivalNotes6,...arrivalNotes7,...arrivalNotes9],scenes={...scenes4,...scenes5,...scenes6,...scenes7,...scenes9},talks={...talks4,...talks5,...talks6,...talks7,...talks9,...talksSide};
const starts={second:secondCase,third:thirdCase,fourth:fourthCase,fifth:fifthCase,sixth:sixthCase,seventh:seventhCase,ninth:ninthCase,side:sideStart};
// Where each case mostly takes place.
const homes=[,'ashgrove','ebba','docks','nordtor','giesserei',
 'ballsaal',
 'kontor_thorne',
 'krater','krater',
];
// Volume steps of the settings: full, half, quiet, off.
const louder=v=>({1:.5,.5:.25,.25:0})[v]??1;
function read(key){try{return localStorage.getItem(key)}catch{return null}}
function write(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}
function failure(e){
 const b=$('#boot');b.hidden=false;
 b.innerHTML='<h2>Nebelakten</h2><p style="margin:1rem">WebGL 2 · Kettlegate</p><p id="issue"></p><button class="primary" data-act="reload">Neu laden / Reload</button>';
 $('#issue').textContent=String(e?.message||e).slice(0,260);
 b.querySelector('button').onclick=()=>location.reload();
 console.error(e);
}
class Game{
 constructor(){
  let pref={};try{pref=JSON.parse(read(prefs))||{}}catch{}
  this.lang=pref.lang==='en'?'en':'de';speak(this.lang);this.quality=modes.includes(pref.quality)?pref.quality:'auto';
  this.audio=new Sound(pref.sound!==false,pref.level);this.extra=extras(this.audio);this.rook=foes(this.audio).rook();this.pressed=new Set();
  this.fightNode=$('#fight');this.ui=$('#ui');this.modal=$('#modal');this.hud=$('#hud');this.tools=$('#tools');
  this.clock=0;this.lastSave=0;this.now=0;this.s=newCase();this.paused=false;this.mode='boot';this.busy=false;this.vision=false;
  this.saved=loadCase(read(slot));this.storageOK=true;this.calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  this.lastWalk=0;this.bout=null;this.drag=null;this.quiet=this.stirred=this.built=0;
 }
 t(a,b){return choose(this.lang,a,b)}
 l(s){return tr(this.lang,s)}
 get objective(){return nextStep(this.s,this.lang)}
 async init(){
  $('#boot .big-eye').innerHTML=crest();$('#status').textContent=this.t('Kettlegate erwacht','Kettlegate wakes');
  await Promise.all([document.fonts.load('500 21px Cinzel'),document.fonts.load('400 24px Garamond'),nextFrame()]);
  await nextFrame();
  performance.mark('fonts');
  this.view=createView($('#world'));this.stage=new Stage(this.view,this.audio);
  performance.mark('renderer');
  $('#status').textContent=this.t('Ashgrove Lane im Morgengrauen','Dawn on Ashgrove Lane');
  await nextFrame();
  this.stage.setup('ashgrove');this.title();
  performance.mark('street');
  await nextFrame();await this.view.ready();this.bind();
  this.draw(.016);
  performance.mark('first-draw');
  this.now=performance.now();this.loop=this.loop.bind(this);requestAnimationFrame(this.loop);
  await nextFrame();$('#boot').hidden=true;performance.mark('ready');
 }
 render(){paint(this)}
 show(mode,focus=null){
  if(this.mode!==mode){$('#toast').classList.remove('show');this.entered=performance.now()}
  this.mode=mode;this.focus=focus;this.pressed.clear();this.drag=null;this.stage.route=null;
  this.render();
 }
 popup(text,badge='hint',life=3360){
  const node=$('#toast');clearTimeout(this.toastId);node.innerHTML=icon(badge)+'<span></span>';node.lastChild.textContent=text;
  node.classList.add('show');this.toastId=setTimeout(()=>node.classList.remove('show'),life);
 }
 area(){
  const label=document.createElement('div');label.id='area';label.textContent=this.l(db.maps[this.s.map].name);this.hud.append(label);
  setTimeout(()=>label.remove(),3680);
 }
 save(){
  if(['title','confirm','boot'].includes(this.mode)||!this.stage||this.suspended)return;
  if(!this.bout&&this.view.world?.id===this.s.map){
   this.s.location=[this.stage.at.x,this.stage.at.z];this.s.yaw=this.stage.yaw;
  }
  const copy=this.saved=checkpoint(this.s);
  this.storageOK=write(slot,copy);this.lastSave=this.clock;
 }
 preference(){write(prefs,{lang:this.lang,quality:this.quality,sound:this.audio.enabled,level:this.audio.level})}
 // Behind the veil. place: where it leads, built piece by piece, so the page never stands still.
 async fade(action,place){
  if(this.busy)return;this.busy=true;this.pressed.clear();this.drag=null;
  $('#toast').classList.remove('show');$('#veil').classList.add('active');
  try{
   await wait(this.calm?32:338);while(place&&!this.lay(place,24))await nextFrame();await nextFrame();action();await this.view.ready();
   this.stage.snap=true;this.view.force();this.draw(.016);await nextFrame();await nextFrame();
   this.now=performance.now();
  }catch(e){failure(e)}
  finally{$('#veil').classList.remove('active');this.busy=false}
 }
 title(){
  if(this.bout)this.disposeFight();
  this.paused=this.vision=false;this.s=newCase();this.view.resize(this.quality,true);
  this.stage.set('ashgrove',34.464,13.644,1.314);this.stage.cast(this.s);this.show('title');
 }
 start(fresh,wish=''){
  this.audio.play('bell');
  const s=starts[wish]?.()||(fresh?newCase():structuredClone(this.saved));
  this.fade(()=>{
   this.view.resize(this.quality,false);
   this.s=s;this.vision=false;
   this.stage.set(s.map,...s.location,s.yaw);
   if(s.stage==='intro'){this.page=0;this.show('intro');this.save()}
   else if(s.stage==='brief')this.begin('marlowe','brief_01');
   else if(s.stage==='report'){this.begin('marlowe');this.save()}
   else if(s.stage==='training')this.fight('holt');
   else if(s.stage==='after')this.begin('holt','training_nach_fall','travel');
   else this.free(true);
  });
 }
 advance(skip=false){
  if(this.mode==='intro'){
   if(!skip&&this.page<2){this.page++;this.render();this.audio.play('paper')}
   else{this.s.stage='brief';this.begin('marlowe','brief_01');this.save()}
  }else if(this.mode==='talk')this.reply(this.cursor);
  else if(this.mode==='travel')this.depart();
  else if(this.mode==='read'||this.mode==='link')this.close();
  else if(this.mode==='hound')this.action('fight');
  else if(this.mode==='open')this.opening=9;
  // Some fights go on at once, and one of them goes on even if you lose.
  else if(this.mode==='won'&&rivals[this.rival]?.then){this.rival=rivals[this.rival].then;this.audio.play('transform');this.stage.cast(this.s);this.show('hound',this.rival)}
  else if(this.mode==='lost'&&rivals[this.rival]?.story)this.free();
  else if(this.mode==='lost')this.action('retry');
  else if(this.mode==='ending'&&this.back){const [map,at]=this.back;this.back=null;this.audio.play('door');this.fade(()=>{this.arrive(map,at)},map)}
  else if(this.mode==='won'||this.mode==='ending')this.free();
  else if(this.mode==='result')this.free();
 }
 free(zone=false){
  this.s.stage='free';this.stage.snap=this.mode!=='journal';this.stage.cast(this.s);this.show('play');this.save();
  if(this.objective.target==='finish'){this.result();return}
  this.doorway();
  if(zone)this.area();
  // Who wants to know hears it once, on the way into the station or after a case.
  if(this.s.map==='revier'&&this.s.flags.includes('case_01_closed')){const word=news(this.s,this.lang);if(word)this.popup(word,'note',6200)}
 }
 // Doors stand as you left them. The raid ends with a seal on warehouse 7.
 doorway(){
  const f=this.s.flags;this.stage.active.door?.(f.includes(this.stage.active.id==='docks'?'raid_open':'crypt_open')&&!(this.stage.active.id==='docks'&&f.includes('case_03_closed'))?1:0);
 }
 begin(id,key,after=null){
  this.vision=false;this.after=after;this.history=[];
  // Whoever left in the middle of the report still gets the new case.
  if(id==='marlowe'&&!key&&this.s.flags.includes('reported_01')&&!this.s.flags.includes('briefed_02'))key='brief_02';
  this.node(id,key);
 }
 node(id,key){
  const whole=!this.s.flags.includes('box_destroyed');this.convo=talk(this.s,id,key,this.history);this.cursor=0;
  if(whole&&this.s.flags.includes('box_destroyed'))this.extra.smash();
  if(this.convo.found.length)this.audio.play('clue');
  if(this.convo.key==='lullaby')this.audio.play('song');
  if(id==='vey'&&['accuse','bell'].includes(this.convo.key)){this.stage.snuff();setTimeout(()=>this.audio.play('candles'),1400)}
  if(id==='ghost'){this.stage.fading=this.convo.key==='rest';if(this.convo.key==='start')this.audio.play('cold')}
  if(id==='barnaby'&&this.convo.key==='knock')this.audio.play('knocks');
  if(this.convo.key==='end_perfect')this.audio.play('sootbell');
  if(id==='rook_final'&&this.convo.key==='beaten')this.rook.beaten();
  talks[this.convo.ref]?.(this);
  this.stage.cast(this.s,id);this.stage.speak(id,this.l(this.convo.text));
  if(this.convo.node.combat==='holt_training'){this.s.stage='training';this.save()}
  this.show('talk',id);
 }
 reply(i){
  const c=this.convo,choice=c.choices[i];
  if(c.choices.length&&!choice)return;
  if(choice?.tracks){this.free();this.trail(choice.tracks);return}
  if(choice?.next){this.node(c.id,choice.next);return}
  if(c.node.ending){this.ending(c.node.ending);return}
  // A talk that ends in a fight, other than Holt's lesson.
  const foe=c.node.combat!=='holt_training'&&Object.keys(rivals).find(k=>rivals[k].encounter===c.node.combat);
  if(foe){this.rival=foe;this.show('hound',foe);return}
  if(c.node.combat){
   this.travelAfterFight=this.after==='travel';this.s.stage='training';this.save();
   this.fade(()=>this.fight('holt'));return;
  }
  if(this.after==='travel'){
   this.after=null;this.s.stage='free';this.audio.play('map');this.show('travel');this.save();return;
  }
  const brief=this.s.stage==='brief';
  this.free(brief);
  if(brief)this.popup(this.t('Mit WASD gehen, mit der Maus umsehen. G führt dich zur Tür.','Walk with WASD. Drag to look around. Press G to walk to the door.'),'walk',5600);
 }
 exit(){
  const s=this.s;
  if(s.map==='revier'&&!s.flags.includes('training_done')&&!s.flags.includes('training_abgelehnt')){
   this.begin('holt','training_ausgang','travel');return;
  }
  this.vision=false;this.audio.play('map');this.show('travel');
 }
 // Where the case leads from here, otherwise back to the station.
 get course(){const list=destinations(this.s),to=this.objective.to;return list.includes(to)?to:list.includes('revier')?'revier':list[0]}
 arrive(map,at,zone=true){
  this.s.map=map;this.stage.set(map,...at);this.free(zone);
 }
 through(a){
  const {map,at}=doors[a.id];this.fade(()=>{this.arrive(map,at);
   this.greet(map);
   if(map==='crypt'&&!this.s.flags.includes('crypt_seen')){flag(this.s,'crypt_seen');this.popup(this.t('Etwas aus Asche steht vor Hester. An der Wand entlang kommst du unbemerkt zum Altar.','Something made of ash stands before Hester. Keep to the wall to reach the altar unnoticed.'),'eye',7200)}
   if(map==='warehouse'&&!this.s.flags.includes('hall_seen')){flag(this.s,'hall_seen');this.popup(this.t('Zwei in grauen Kutten singen vor dem Altar. Noch haben sie dich nicht bemerkt.','Two in grey robes are singing before the altar. They have not noticed you yet.'),'eye',6200)}},map);
 }
 // What strikes you the first time you enter a place.
 greet(map){
  for(const [f,where,de,en,glyph='eye',need='briefed_04'] of arrivalNotes)if(where===map&&!this.s.flags.includes(f)&&this.s.flags.includes(need)){flag(this.s,f);this.popup(this.t(de,en),glyph,6800)}
 }
 depart(to=this.course){
  this.audio.play('door');
  this.fade(()=>{
   const s=this.s;this.arrive(to,arrivals[to]);this.greet(to);
   if(to==='ashgrove'&&!s.clues.length)this.popup(this.t('Finde Greta am Blumenstand.','Find Greta at the flower stall.'),'pin',4020);
  },to);
 }
 inspect(a){
  const s=this.s;this.reading={...a};
  if(a.lock&&!meets(s,a.lock)){
   this.reading={...a,clue:null,title:a.title||(a.npc?db.np[a.id].name:a.clue?db.clues[a.clue].name:null),text:a.lock.text,note:a.lock.footer};
   if(a.id==='locker')this.reading.title=this.t('Rooks Spind','Rook’s locker');
   if(a.id==='door7'&&s.flags.includes('rook_arrested'))this.reading.text=this.t('Ein Siegel der Polizei klebt über dem Schloss. Drinnen ist es still.','A police seal covers the lock. Inside, all is silent.');this.audio.play('deny');
  }else if(a.clue){
   if(evidence(s,a.clue)){consequences(s,a.effects||{});this.audio.play('clue')}else this.audio.play('paper');
   if(a.hidden)this.vision=true;
  }else{
   if(a.kind==='rest'){s.nerves=100;s.hp=40}
   const old=s.clues.length;
   if(a.done_flag&&!s.flags.includes(a.done_flag)){flag(s,a.done_flag);consequences(s,a.effects||{})}
   this.reading.found=s.clues.slice(old);this.audio.play(this.reading.found.length?'clue':'paper');
  }
  this.show('read',a.id);talks['read/'+a.id]?.(this);this.save();
 }
 interactNearby(){
  const a=this.stage.prompt(this.s,this.vision,this.objective.target);
  if(!a){this.guidance();return}
  this.use(a);
 }
 use(a){
  if(a.kind==='combat'){this.vision=false;this.audio.play('spirit');this.rival=a.id;this.show('hound',a.id)}
  else if(a.id==='exit')this.exit();
  else if(a.kind==='door'&&meets(this.s,a.lock))this.pass(a);
  else if((a.npc||a.talk)&&meets(this.s,a.lock))this.begin(a.id);
  else if(!a.hidden||this.vision||this.s.clues.includes(a.clue))this.inspect(a);
  else this.popup(this.t('Drück Q, um die Geistsicht einzuschalten.','Press Q to use Spirit Sight.'),'eye');
 }
 // The slab over the crypt slides aside once, before your eyes. So does the gate of warehouse 7.
 pass(a){
  const o=opening[a.id];if(!o||this.s.flags.includes(o.flag)){this.audio.play(a.id==='cells_door'?'cellgate':'door');this.through(a);return}
  flag(this.s,o.flag);this.vision=false;this.opening=0;this.door=a;o.run(this);this.show('open',a.id);
 }
 fight(kind){
  const v=this.view,stage=this.stage,s=this.s,rival=rivals[kind],foe=rival&&db.encounters[rival.encounter];
  // The save keeps the moment before the fight, bandages included.
  this.supplies={verband:s.items.verband||0,tonikum:s.items.tonikum||0,bannsalz:s.items.bannsalz||0};this.save();
  this.vision=false;stage.vision=0;this.show('fight');this.kind=kind;
  if(rival)s.map=rival.map;
  v.show(stage.setup(rival?.map||'yard'));if(rival)stage.cast(s);
  v.scene.add(stage.hero.root);stage.hero.root.visible=true;
  if(!rival)v.scene.add(stage.actors.holt.root);
  v.steady=true;this.bout=createFight({kind,root:this.fightNode,view:v,world:v.world,hero:stage.hero,holt:stage.actors.holt||stage.setup('revier')&&stage.actors.holt,rivals:{warden:[stage.warden],zealots:stage.pair,rook:[stage.actors.rook_final]}[kind]||stage.rivals[kind],ash:kind==='warden'?stage.choir:null,around:rival?.map==='warehouse'?(dt,t)=>stage.watch(kind,dt,t):rival?(dt,t)=>stage.around(kind,dt,t,s):null,noise:v.noise,lang:this.lang,items:s.items,lore:!!foe&&meets(s,foe.weak_if),audio:this.audio,pressed:this.pressed,
   finish:()=>{
    if(rival){
     consequences(s,foe.on_win);s.hp=40;
     this.fade(()=>{this.disposeFight();stage.set(rival.map,...rival.at);stage.cast(s);this.audio.play('clue');this.show('won',kind);this.save()});
     return;
    }
    flag(s,'training_done');s.stage='after';this.save();
    this.fade(()=>{this.disposeFight();v.show('revier');this.begin('holt','training_nach_fall',this.travelAfterFight!==false?'travel':null)});
   },
   lost:()=>{
    if(rival.story){consequences(s,foe.on_lose);s.hp=40}else{Object.assign(s.items,this.supplies);s.falls++}const back=rival.lost||rival;s.map=back.map;
    this.fade(()=>{this.disposeFight();stage.set(back.map,...back.at);this.doorway();stage.cast(s);this.show('lost',kind);this.save()});
   }});
 }
 // While you read, the places you are likely to enter next get ready, a piece
 // at a time. Nothing of it is needed: whoever is faster waits a little longer.
 // Builds on a place for about so many milliseconds. True once it stands.
 lay(id,ms){for(const end=performance.now()+ms;performance.now()<end;)if(this.stage.prepare(id))return true;return false}
 foresee(now){
  if(this.busy||this.paused||document.hidden||['play','fight','open','boot'].includes(this.mode)||now-this.stirred<450||now-this.built<90)return;
  const world=this.view.world,next=[];
  if(this.mode==='title'||this.mode==='confirm')next.push(this.saved?.map||this.s.map);
  else{
   next.push(this.course,...(world.places||[]).filter(a=>doors[a.id]&&meets(this.s,a.visible_if)).map(a=>doors[a.id].map));
   // The report on one case ends with the way to the next.
   if(this.s.stage==='report'){const n=chapter(this.s);next.unshift(homes[n+this.s.flags.includes('case_0'+n+'_closed')])}
   else if(this.s.map==='revier'&&!this.s.flags.includes('training_done'))next.unshift('yard');
  }
  const id=next.find(m=>m&&this.stage.knows(m)&&!this.view.worlds[m]?.warm);if(!id)return;
  if(this.lay(id,8)){const w=this.view.worlds[id];w.warm=true;this.view.ahead(w.root)}
  this.built=performance.now();
 }
 disposeFight(){
  this.view.steady=false;this.bout.dispose();this.bout=null;this.quiet=performance.now()+700;
  this.view.worlds.revier?.root.add(this.stage.actors.holt.root);
  this.stage.hero.root.scale.setScalar(1);this.stage.snap=true;this.view.force();
 }
 ending(id){
  const end=conclude(this.s,id);this.end=end;this.endId=id;
  this.audio.play(/_(good|perfect)$/.test(id)?'solved':'dark');
  if(end.case==='case_03'){
   // Sergeant Holt hands in his badge right here. Otherwise the constables take over the hall.
   const at=this.stage.at;this.back=id==='c3_holt'?[this.s.map,[at.x,at.z,this.stage.yaw]]:['docks',[31.2,8.9,.5]];
   this.fade(()=>{this.stage.cast(this.s,id==='c3_holt'?'holt':null);if(id!=='c3_holt')this.stage.arrest(id==='c3_perfect');this.show('ending',id);this.save()});
   return;
  }
  // Later cases say in endings4/5 where you hear it and what you see: {at:[map,x,z,yaw]}.
  const scene=scenes[id];
  if(scene){
   const at=this.stage.at;this.back=scene.back||[this.s.map,[at.x,at.z,this.stage.yaw]];
   this.fade(()=>{if(scene.at)this.stage.set(...scene.at);this.stage.cast(this.s,scene.keep??null);scene.show?.(this.stage,this);this.show('ending',id);this.save()},scene.at?.[0]);
   return;
  }
  if(end.case==='case_02'){
   // You hear it at the station, but you see what became of them at St. Ebba.
   const at=this.stage.at;this.back=[this.s.map,[at.x,at.z,this.stage.yaw]];
   this.fade(()=>{this.stage.set('ebba',32,30,Math.PI);this.stage.active.door?.(id==='c2_anselm'||id==='c2_runaway'?0:1);this.stage.cast(this.s,id==='c2_anselm'?null:'ivy');if(id==='c2_anselm')this.stage.hide('anselm');if(id==='c2_runaway')this.stage.lost(true);this.show('ending',id);this.save()},'ebba');
   return;
  }
  this.fade(()=>{this.stage.cast(this.s,'price');this.show('ending',id);this.save()});
 }
 spirit(){
  if(!this.vision&&this.s.nerves<10){this.popup(this.t('Lass deine Nerven kurz zur Ruhe kommen.','Let your nerves settle for a moment.'),'eye');return}
  this.vision=!this.vision;this.hud.classList.toggle('seer',this.vision);$('#toast').classList.remove('show');
  this.audio.play(this.vision?'spirit':'off');
  if(this.vision&&!this.s.flags.includes('spiritHint')){
   flag(this.s,'spiritHint');this.popup(this.t('Geistsicht kostet Nerven. Q beendet sie.','Spirit Sight drains composure. Press Q to release it.'),'eye',2880);
  }
 }
 // Follows a side job, or the case again. Without a name: the next one in the round.
 trail(id){
  const s=this.s;
  if(id===undefined){if(!follow(s)){this.popup(listed(s).length?this.t('Du hast keinen Nebenauftrag. Im Revier hängen Zettel und Steckbriefe.','You have no side job. There are notes and posters at the station.'):this.t('Gerade braucht niemand sonst deine Hilfe.','Nobody else needs your help right now.'),'note',4200);return}}
  else s.side=isJob(id)?id:null;
  const job=tracked(s);this.pin=null;this.cursor=0;this.audio.play('paper');this.stage.route=null;this.save();this.render();
  this.popup(job?this.t('Du folgst jetzt: ','Now following: ')+title(job,this.lang):this.t('Du folgst wieder dem Fall.','You are following the case again.'),'note',3400);
 }
 journal(){
  this.pin=null;this.cursor=0;this.audio.play('paper');this.show('journal');
 }
 fact(id){
  const list=facts(this.s),i=list.indexOf(id);if(i<0)return;
  this.cursor=i;
  if(!this.pin||this.pin===id){
   this.pin=this.pin===id?null:id;this.audio.play('paper');this.render();return;
  }
  let n=this.s.links.length;
  const d=link(this.s,this.pin,id);
  if(!d){
   this.audio.play('deny');
   this.popup(this.t('Die beiden Fakten ergeben noch keinen Schluss.','These two facts do not support a deduction.'),'link');
   this.render();return;
  }
  this.pin=null;this.gained=this.s.links.length>n;this.link=d;this.audio.play(this.gained?'link':'paper');this.save();this.show('link');
 }
 // Between the cases, and at the end.
 result(){
  const s=this.s;this.vision=false;this.closing=1;for(const n of order)if(n>1&&s.flags.includes('chapter_0'+n))this.closing=n;
  if(this.closing===lastCase)s.finish=true;else flag(s,'chapter_0'+following(this.closing));
  this.audio.play('bell');this.show('result');this.save();
 }
 close(){
  $('#toast').classList.remove('show');
  if(this.mode==='link'&&this.objective.target!=='finish'){
   this.show('journal');return;
  }
  if(this.mode==='read'){this.vision=false;this.stage.vision=0}
  if(this.mode==='journal')this.audio.play('paper');
  this.free();
 }
 guidance(){
  let text=this.objective.hint;
  if(this.mode==='journal'&&!tracked(this.s)){
   const f=facts(this.s);
   if(!this.s.links.includes('unnatural_cold')&&f.includes('lullaby')&&f.includes('lamp_frozen'))text=this.t('Verbinde das Wiegenlied mit dem Frost.','Connect the lullaby with the frost.');
   else if(!this.s.links.includes('vey_sigil')&&f.includes('vey_key')&&f.includes('seal_at_bridge'))text=this.t('Verbinde das Siegel mit der Frage nach dem Silberschlüssel.','Connect the seal with the inquiry about the silver key.');
  }
  this.popup(text||this.objective.text,'hint',4910);
 }
 go(){
  if(this.stage.route){this.stage.route=null;return}
  const key=this.objective.target;
  if(!key){this.guidance();return}
  if(key==='book'){this.journal();return}
  const a=this.stage.point(key);
  if(!a)return;
  if(reach(this.stage.at,a)<a.r-.05){
   if(a.hidden&&!this.vision){this.spirit();return}
   this.use(a);return;
  }
  if(!this.stage.assist(key))this.guidance();
 }
 pause(value){
  this.paused=value;this.pressed.clear();this.drag=null;this.stage.route=null;this.render();
  if(value)this.save();
  this.now=performance.now();
 }
 action(cmd){
  if(this.busy||!cmd)return;
  this.audio.activate();if(cmd!=='sound')this.audio.play('click');
  if(cmd==='full'){
   const p=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
   p.catch(()=>this.popup('F11'));return;
  }
  if(cmd==='lang'){this.lang=this.lang==='de'?'en':'de';speak(this.lang);this.preference();this.render();return}
  if(cmd==='music'||cmd==='world'){this.audio.mix(cmd,louder(this.audio.level[cmd]));this.preference();this.render();return}
  if(cmd==='sound'){this.audio.set(!this.audio.enabled);this.preference();this.render();return}
  if(cmd==='quality'){this.quality=modes[(modes.indexOf(this.quality)+1)%modes.length];this.preference();this.view.resize(this.quality,this.mode==='title');this.render();return}
  if(cmd==='resume'){this.pause(false);return}
  if(cmd==='title'){this.save();this.fade(()=>this.title());return}
  if(this.paused)return;
  if(cmd==='pause'||cmd==='help')this.pause(true);
  if(cmd==='continue')this.start(false);
  if(cmd==='start')this.start(true,this.wish);
  if(cmd==='new'){this.wish='';if(this.saved)this.show('confirm');else this.start(true)}
  if(cmd==='cancel')this.show('title');
  if(cmd==='advance'||cmd==='skip')this.advance(cmd==='skip');
  if(cmd==='close')this.close();
  if(cmd==='act')this.interactNearby();
  if(cmd==='vision')this.spirit();
  if(cmd==='hint')this.guidance();
  if(cmd==='journal')this.journal();
  if(cmd==='follow')this.trail();
  if(cmd.startsWith('follow-'))this.trail(cmd.slice(7));
  if(cmd==='depart')this.depart();
  if(cmd==='explore'){
   if(this.mode==='hound'&&this.rival==='warden')this.stage.set('crypt',this.stage.at.x,Math.max(this.stage.at.z,15.6),Math.PI);
   if(this.mode==='hound'&&this.rival==='zealots')this.stage.set('warehouse',this.stage.at.x,Math.max(this.stage.at.z,15.6),Math.PI);
   // Whoever turns back from other fights stands where rivals.js says: back.
   const back=this.mode==='hound'&&rivals[this.rival]?.back;if(back)this.stage.set(this.s.map,...back);
   this.free();
  }
  if(cmd==='fight'||cmd==='retry')this.fade(()=>this.fight(this.rival||'hound'),rivals[this.rival||'hound']?.map);
  if(Object.hasOwn(starts,cmd)){this.wish=cmd;if(this.saved)this.show('confirm');else this.start(true,cmd)}
  if(cmd.startsWith('to-'))this.depart(cmd.slice(3));
  if(cmd==='go')this.go();
  if(cmd==='walkhint')this.popup(this.t('WASD zum Gehen. Halte Umschalt zum Laufen.','Use WASD to walk. Hold Shift to run.'),'walk');
  if(cmd==='camerahint')this.popup(this.t('Zieh mit der Maus oder dreh dich mit den Pfeiltasten.','Drag with the mouse or use the arrow keys to turn.'),'eye');
  if(cmd.startsWith('reply-'))this.reply(+cmd.slice(6));
  if(cmd.startsWith('fact-'))this.fact(cmd.slice(5));
  if(cmd.startsWith('link-')){this.link=db.deductions.find(d=>d.id===cmd.slice(5));this.gained=false;this.show('link')}
 }
 key(code){
  if(performance.now()<this.quiet&&code!=='Escape')return;
  const enter=code==='KeyE'||code==='Enter'||code==='Space'||code==='NumpadEnter',escape=code==='Escape',digit=Number(code.slice(5));
  if(code==='F11')return;
  if(this.paused){if(escape||enter)this.action('resume');return}
  switch(this.mode){
   case 'title':if(enter)this.action(this.saved?'continue':'new');if(escape)this.pause(true);break;
   case 'confirm':if(enter)this.action('start');if(escape)this.action('cancel');break;
   case 'intro':if(enter||escape)this.advance(escape);break;
   case 'play':
    if(enter)this.interactNearby();if(code==='KeyQ')this.spirit();if(code==='KeyG')this.go();
    if(code==='KeyJ'||code==='Tab'||code==='KeyV')this.journal();
    if(code==='KeyH')this.guidance();
    if(code==='KeyN')this.trail();
    if(escape)this.pause(true);
    break;
   case 'talk':{
    const ch=this.convo.choices;
    if(escape){this.pause(true);break}
    if(enter){this.advance();break}
    if(/^Digit[1-9]$/.test(code)){this.reply(digit-1);break}
    const dir=code==='KeyW'||code==='ArrowUp'?-1:code==='KeyS'||code==='ArrowDown'?1:0;
    if(dir&&ch.length){
     this.cursor=(this.cursor+dir+ch.length)%ch.length;
     document.querySelectorAll('.choice').forEach((el,i)=>el.classList.toggle('selected',i===this.cursor));
     $('.choice.selected')?.scrollIntoView({block:'nearest'});this.audio.play('hover');
    }
    break;
   }
   case 'hound':case 'lost':
    if(enter)this.advance();else if(escape)this.action('explore');break;
   case 'open':if(enter||escape)this.advance();break;
   case 'won':case 'ending':
    if(enter||escape)this.advance();break;
   case 'travel':case 'read':case 'link':
    if(enter)this.advance();else if(escape||code==='KeyJ')this.close();break;
   case 'journal':{
    const list=facts(this.s);if(escape||code==='KeyJ'||code==='Tab'){this.close();break}
    if(code==='KeyH')this.guidance();
    if(code==='KeyN'){this.trail();break}
    if(!list.length)break;
    if(enter||code==='KeyV')this.fact(list[this.cursor]);
    else if(/^Digit[1-9]$/.test(code)){if(list[digit-1])this.fact(list[digit-1])}
    else if(['ArrowDown','ArrowUp','KeyW','KeyS'].includes(code)){
     this.cursor=(this.cursor+list.length+(['KeyW','ArrowUp'].includes(code)?-1:1))%list.length;this.render();this.audio.play('hover');
    }
    break;
   }
   case 'fight':if(escape)this.pause(true);else this.bout?.key(code);break;
   case 'result':if(enter)this.free();else if(escape)this.action('title');break;
  }
 }
 bind(){
  const canvas=$('#world');
  for(const e of ['keydown','pointerdown','pointermove'])document.addEventListener(e,()=>{this.stirred=performance.now()});
  document.addEventListener('keydown',e=>{
   if(e.altKey||e.ctrlKey||e.metaKey||e.code==='F11'||e.code==='F12'||e.code==='F5'||e.code==='F10')return;
   if(e.code==='Tab'&&!['play','journal','fight'].includes(this.mode))return;
   if(['Space','Enter'].includes(e.code)&&e.target instanceof HTMLButtonElement&&e.target.matches(':focus-visible')&&this.mode!=='fight'){
    if(e.repeat)e.preventDefault();return;
   }
   e.preventDefault();if(e.repeat||this.busy)return;
   this.audio.activate();this.pressed.add(e.code);this.key(e.code);
  });
  document.addEventListener('keyup',e=>this.pressed.delete(e.code));
  // Browsers only allow sound after the first click or key, wherever it lands.
  document.addEventListener('pointerdown',()=>this.audio.activate(),{once:true});
  document.addEventListener('click',e=>{
   const button=e.target.closest('button[data-act]');if(!button||button.disabled)return;
   button.blur();this.action(button.dataset.act);
  });
  document.addEventListener('pointerover',e=>{
   const button=e.target.closest('button[data-act]');if(!button||button.contains(e.relatedTarget)||this.busy||this.mode==='play')return;
   if(button.classList.contains('choice')){
    this.cursor=+button.dataset.act.slice(6);
    this.ui.querySelectorAll('.choice').forEach(el=>el.classList.toggle('selected',el===button));
   }
   if(e.pointerType==='mouse')this.audio.play('hover');
  });
  canvas.addEventListener('contextmenu',e=>e.preventDefault());
  canvas.addEventListener('pointerdown',e=>{
   if(this.mode==='fight'&&!this.paused&&!this.busy){
    this.audio.activate();if(e.button===0)this.bout?.press('light');if(e.button===2)this.pressed.add('Mouse1');return;
   }
   if(this.mode!=='play'||this.paused||this.busy)return;
   this.audio.activate();this.drag={x:e.clientX,y:e.clientY,id:e.pointerId,far:e.button?99:0,since:performance.now()};
   canvas.setPointerCapture(e.pointerId);canvas.classList.add('dragging');
  });
  window.addEventListener('pointerup',e=>{if(e.button===2)this.pressed.delete('Mouse1')});
  canvas.addEventListener('pointermove',e=>{
   if(this.drag?.id!==e.pointerId||this.mode!=='play'||this.paused||this.busy)return;
   this.drag.far+=Math.abs(e.clientX-this.drag.x)+Math.abs(e.clientY-this.drag.y);
   this.stage.rotate(e.clientX-this.drag.x,e.clientY-this.drag.y);this.drag.x=e.clientX;this.drag.y=e.clientY;
  });
  // A short click without dragging answers to whatever E would do here. Not right after a page
  // was closed: whoever clicks through a talk would start it all over again.
  canvas.addEventListener('pointerup',e=>{
   const d=this.drag,now=performance.now();if(d?.id!==e.pointerId||this.mode!=='play'||this.paused||this.busy)return;
   if(d.far<6&&now-d.since<300&&now-this.entered>900&&now>this.quiet&&this.stage.near)this.interactNearby();
  });
  canvas.addEventListener('lostpointercapture',()=>{this.drag=null;canvas.classList.remove('dragging')});
  canvas.addEventListener('wheel',e=>{
   if(this.mode!=='play'||this.paused)return;
   this.stage.zoom=trim(this.stage.zoom+e.deltaY*.00082,.658,1.42);
  },{passive:true});
  window.addEventListener('resize',()=>{this.view.resize();this.stage.snap=true;this.view.force()});
  document.addEventListener('fullscreenchange',()=>this.render());
  window.addEventListener('pagehide',e=>{
   this.save();
   if(!e.persisted){
    this.suspended=true;
    this.audio.ctx?.close().catch(()=>{});
    this.view.renderer.dispose();
    this.view.renderer.forceContextLoss();
   }
  });
  window.addEventListener('blur',()=>{this.pressed.clear();this.drag=null;this.stage.route=null;if(!this.busy&&!this.paused&&this.mode==='fight')this.pause(true)});
  document.addEventListener('visibilitychange',()=>{
   if(document.hidden)this.save();
   this.now=performance.now();this.audio.visibility(!document.hidden);
  });
  canvas.addEventListener('webglcontextlost',e=>{
   e.preventDefault();this.save();this.suspended=true;
   this.popup(this.t('Grafik wird wiederhergestellt …','Restoring graphics…'),'eye',24000);
  });
  canvas.addEventListener('webglcontextrestored',()=>{
   this.suspended=false;this.view.resize();this.view.force();this.stage.snap=true;this.now=performance.now();$('#toast').classList.remove('show');
  });
 }
 hudStep(){
  const s=this.s,stage=this.stage,obj=this.objective,target=stage.point(obj.target);
  const a=stage.prompt(s,this.vision,obj.target);
  this.meter.style.width=s.nerves+'%';
  this.hud.classList.toggle('seer',this.vision);
  this.hud.dataset.vision=this.vision?'on':'off';
  let name=a?.id||'';
  if(name!==this.lastName){
   this.lastName=name;this.hud.dataset.near=name;
   this.interact.hidden=!a;
   if(a){
    const text=a.npc?this.l(db.np[a.id].name):this.l(a.prompt);
    this.interact.innerHTML=keys('E',text);
   }
  }
  const visible=!!target&&a?.id!==obj.target;
  this.mark.hidden=!visible;
  if(!visible)return;
  const cam=this.view.camera;
  pos.set(target.x,target.h,target.z);
  direction.copy(pos).sub(cam.position);cam.getWorldDirection(zero);
  const facing=zero.dot(direction)>0;
  pos.project(cam);
  const d=reach(stage.at,target);
  const edge=!facing||Math.abs(pos.x)>.905||Math.abs(pos.y)>.671;
  let x=pos.x,y=pos.y;
  if(!facing){
   x=Math.sign(-Math.cos(stage.yaw)*(target.x-stage.at.x)+Math.sin(stage.yaw)*(target.z-stage.at.z))||1;y=-.088;
  }
  // On the left the arrow stays below the lines that say what to do next.
  const xx=trim(x,-.899,.899),yy=trim(y,-.612,edge&&x<-.45?.42:.57);
  this.mark.style.left=(50+xx*50)+'%';this.mark.style.top=(50-yy*50)+'%';
  this.mark.classList.toggle('turn',edge);
  const angle=Math.atan2(-y,x);this.mark.style.setProperty('--dir',angle+'rad');
  const label=target.hidden&&!this.vision&&!s.clues.includes(target.clue)?'Q  ·  '+this.t('Geistsicht','Spirit Sight'):Math.max(1,Math.round(d))+' m';
  if(this.mark.firstChild.textContent!==label)this.mark.firstChild.textContent=label;
 }
 tick(dt){
  const s=this.s,stage=this.stage;
  if(!['title','confirm','boot','result'].includes(this.mode)&&!s.finish)s.seconds+=dt;
  if(this.mode==='play'){
   const arrival=stage.step(dt,this.pressed);
   s.nerves=trim(s.nerves+dt*(this.vision?-6:6),0,100);
   if(this.vision&&s.nerves<=0){this.vision=false;this.audio.play('off');this.popup(this.t('Deine Nerven brauchen eine Pause.','Let your nerves settle.'),'eye')}
   if(arrival){
    if(reach(stage.at,arrival)<=arrival.r){
     if(arrival.hidden&&!this.vision&&!s.clues.includes(arrival.clue))this.popup(this.t('Drück Q für die Geistsicht.','Press Q for Spirit Sight.'),'eye');
     else this.audio.play('hover');
    }
   }
   if(this.clock-this.lastSave>4)this.save();
   this.warned();
  }else if(this.mode==='open'){
   this.opening+=dt;stage.active.door?.(trim((this.opening-.35)/1.9,0,1)**1.4);
   if(this.door&&this.opening>opening[this.door.id].time){const a=this.door;this.door=null;this.through(a)}
  }else if(this.mode==='fight'&&this.bout){this.bout.update(dt,this.clock);this.audio.tread(this.bout?.bout,dt)}
  this.tune(stage);
 }
 // Whoever walks straight at the warden has to face him, and nobody passes the two of the choir.
 warned(){
  if(this.s.map==='warehouse'&&this.stage.at.z<13.7&&!this.s.flags.includes('zealots_defeated')){this.use(this.stage.point('zealots'));return}
  // The same for later fights: rivals.js names a line on the floor nobody crosses.
  for(const [k,r] of Object.entries(rivals))if(r.line&&r.map===this.s.map&&r.line(this.stage.at)){const a=this.stage.point(k);if(a&&meets(this.s,a.visible_if)&&meets(this.s,a.lock)){this.use(a);return}}
  const stage=this.stage,a=this.s.map==='crypt'&&!stage.route&&stage.speed>.05&&stage.point('warden');
  if(!a||!meets(this.s,a.visible_if)||reach(stage.at,a)>2.95)return;
  const {x,z}=stage.pace,d=reach(stage.at,a);
  if((x*(a.x-stage.at.x)+z*(a.z-stage.at.z))/(d*(Math.hypot(x,z)||1))>.55)this.use(a);
 }
 // The music box can be heard in the crypt, and faintly up in the ruin.
 tune(stage){
  const s=this.s,map=stage.active?.id,silent=s.flags.includes('box_destroyed')||s.flags.includes('case_02_closed');
  const near=silent||this.mode==='fight'?0:map==='crypt'?trim(1.25-reach(stage.at,{x:13,z:3.6})/16,.3,1):map==='ebba'?trim(1-reach(stage.at,{x:32,z:8})/17,0,1)*.4:0;
  // The choir of warehouse 7, muffled on the quay, until its two guards fall silent.
  const sung=!s.flags.includes('zealots_defeated')&&!s.flags.includes('case_03_closed')&&this.mode!=='fight'?map==='warehouse'?1:map==='docks'?trim(1.05-reach(stage.at,{x:33,z:6})/26,.12,1):0:0;
  this.audio.boxed=Math.max(near,sung);this.extra.lullaby(near);if(sung)this.extra.hymn?.(sung,map==='docks');
 }
 draw(dt){
  if(this.mode==='fight'){
   if(this.bout)this.view.draw(dt,this.clock,this.bout.focus(),0,this.stage.hero);return;
  }
  this.stage.frame(dt,this.clock,this.s,this.mode,this.focus,this.vision,this.calm);
  if(this.mode==='play')this.hudStep();
 }
 loop(now){
  try{
   const elapsed=(now-this.now)/1000;
   const limit=this.paused?10:this.mode==='title'?29:this.mode==='journal'||this.mode==='travel'?20:90;
   if(!document.hidden&&!this.suspended&&elapsed>=1/limit-.001){
    this.now=now;let dt=trim(elapsed,.001,.084);
    if(!this.paused&&!this.busy){
     this.clock+=dt;this.tick(dt);
    }
    this.audio.hear(this.mode,this.stage);this.audio.step(dt,this.view.world.id,this.vision,this.paused);
    if(!this.busy)this.draw(this.paused?0:dt);
    // Only a head start: if it fails, the game goes on and loads as it arrives.
    if(!this.blind)try{this.foresee(now)}catch(e){this.blind=true;console.error(e)}
   }
   requestAnimationFrame(this.loop);
  }catch(e){failure(e)}
 }
}
const game=globalThis.nebelakten=new Game();game.init().catch(failure);
