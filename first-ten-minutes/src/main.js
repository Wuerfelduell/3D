import * as T from 'three';
import {createView} from './view.js';
import {Stage} from './investigation.js';
import {createFight} from './fight.js';
import {Sound} from './audio.js';
import {paint,keys} from './menu.js';
import {choose,db,tr,talk,flag,evidence,facts,link,nextStep,newCase,conclude,consequences,meets,loadCase,checkpoint} from './case.js';
import {reach} from './nav.js';
import {crest,icon} from './icons.js';
const $=q=>document.querySelector(q);
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const nextFrame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
const modes=['auto','high','medium','low'];
const slot='kettlegate.first-ten.1',prefs=slot+'.prefs';
const pos=new T.Vector3(),direction=new T.Vector3(),zero=new T.Vector3(0,0,0);
const trim=(x,a,b)=>Math.max(a,Math.min(x,b));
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
  this.lang=pref.lang==='en'?'en':'de';this.quality=modes.includes(pref.quality)?pref.quality:'auto';
  this.audio=new Sound(pref.sound!==false);this.pressed=new Set();
  this.fightNode=$('#fight');this.ui=$('#ui');this.modal=$('#modal');this.hud=$('#hud');this.tools=$('#tools');
  this.clock=0;this.lastSave=0;this.now=0;this.s=newCase();this.paused=false;this.mode='boot';this.busy=false;this.vision=false;
  this.saved=loadCase(read(slot));this.storageOK=true;this.calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  this.lastWalk=0;this.bout=null;this.drag=null;this.quiet=0;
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
  this.bind();
  await nextFrame();
  this.draw(.016);
  performance.mark('first-draw');
  this.now=performance.now();this.loop=this.loop.bind(this);requestAnimationFrame(this.loop);
  await nextFrame();$('#boot').hidden=true;performance.mark('ready');
 }
 render(){paint(this)}
 show(mode,focus=null){
  if(this.mode!==mode)$('#toast').classList.remove('show');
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
 preference(){write(prefs,{lang:this.lang,quality:this.quality,sound:this.audio.enabled})}
 async fade(action){
  if(this.busy)return;this.busy=true;this.pressed.clear();this.drag=null;
  $('#toast').classList.remove('show');$('#veil').classList.add('active');
  try{
   await wait(this.calm?32:338);await nextFrame();action();
   this.stage.snap=true;this.view.force();this.draw(.016);await nextFrame();await nextFrame();
   this.now=performance.now();
  }catch(e){failure(e)}
  finally{$('#veil').classList.remove('active');this.busy=false}
 }
 title(){
  if(this.bout)this.disposeFight();
  this.paused=this.vision=false;this.s=newCase();this.view.resize(this.quality,true);
  this.stage.set('ashgrove',34.464,13.644,1.314);this.show('title');
 }
 start(fresh){
  this.audio.play('bell');
  this.fade(()=>{
   this.view.resize(this.quality,false);
   this.s=fresh?newCase():structuredClone(this.saved);
   const s=this.s;this.vision=false;
   this.stage.set(s.map,...s.location,s.yaw);
   if(s.stage==='intro'){this.page=0;this.show('intro');this.save()}
   else if(s.stage==='brief')this.begin('marlowe','brief_01');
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
  else if(this.mode==='lost')this.action('retry');
  else if(this.mode==='won'||this.mode==='ending')this.free();
  else if(this.mode==='result')this.free();
 }
 free(zone=false){
  this.s.stage='free';this.stage.snap=this.mode!=='journal';this.stage.cast(this.s);this.show('play');this.save();
  if(this.objective.target==='finish'){this.result();return}
  if(zone)this.area();
 }
 begin(id,key,after=null){
  this.vision=false;this.after=after;this.history=[];
  this.node(id,key);
 }
 node(id,key){
  this.convo=talk(this.s,id,key,this.history);this.cursor=0;
  if(this.convo.found.length)this.audio.play('clue');
  if(this.convo.key==='lullaby')this.audio.play('song');
  this.stage.cast(this.s,id);
  if(this.convo.node.combat){this.s.stage='training';this.save()}
  this.show('talk',id);
 }
 reply(i){
  const c=this.convo,choice=c.choices[i];
  if(c.choices.length&&!choice)return;
  if(choice?.next){this.node(c.id,choice.next);return}
  if(c.node.ending){this.ending(c.node.ending);return}
  if(c.node.combat){
   this.travelAfterFight=this.after==='travel';this.s.stage='training';this.save();
   this.fade(()=>this.fight('holt'));return;
  }
  if(this.after==='travel'){
   this.after=null;this.s.stage='free';this.show('travel');this.save();return;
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
  this.vision=false;this.show('travel');
 }
 depart(){
  this.audio.play('door');
  this.fade(()=>{
   const s=this.s;s.map=s.map==='revier'?'ashgrove':'revier';
   const room=s.map==='revier';
   this.stage.set(s.map,...(room?[18.2,16.9,Math.PI-.361]:[2,10,Math.PI*.5]));
   this.free(true);
   if(!room&&!s.clues.length)this.popup(this.t('Finde Greta am Blumenstand.','Find Greta at the flower stall.'),'pin',4020);
  });
 }
 inspect(a){
  const s=this.s;this.reading={...a};
  if(a.clue){
   if(evidence(s,a.clue))this.audio.play('clue');else this.audio.play('paper');
   if(a.hidden)this.vision=true;
  }else{
   if(a.kind==='rest'){s.nerves=100;s.hp=40}
   if(a.id==='medkit'){
    if(s.flags.includes(a.done_flag))this.reading.text=a.lock.text;
    else{flag(s,a.done_flag);s.items.verband+=2}
   }
   this.audio.play('paper');
  }
  this.show('read',a.id);this.save();
 }
 interactNearby(){
  const a=this.stage.prompt(this.s,this.vision,this.objective.target);
  if(!a){this.guidance();return}
  this.use(a);
 }
 use(a){
  if(a.kind==='combat'){this.vision=false;this.audio.play('spirit');this.show('hound',a.id)}
  else if(a.id==='exit')this.exit();
  else if(a.npc)this.begin(a.id);
  else if(!a.hidden||this.vision||this.s.clues.includes(a.clue))this.inspect(a);
  else this.popup(this.t('Drück Q, um die Geistsicht einzuschalten.','Press Q to use Spirit Sight.'),'eye');
 }
 fight(kind){
  const v=this.view,stage=this.stage,s=this.s,hound=kind==='hound';
  // The save keeps the moment before the fight, bandages included.
  this.supplies=s.items.verband||0;this.save();
  this.vision=false;stage.vision=0;this.show('fight');this.kind=kind;
  v.show(stage.setup(hound?'ashgrove':'yard'));
  v.scene.add(stage.hero.root);stage.hero.root.visible=true;
  if(!hound)v.scene.add(stage.actors.holt.root);
  this.bout=createFight({kind,root:this.fightNode,view:v,world:v.world,hero:stage.hero,holt:stage.actors.holt,noise:v.noise,lang:this.lang,items:s.items,lore:meets(s,db.encounters.fog_hound.weak_if),audio:this.audio,pressed:this.pressed,
   finish:()=>{
    if(hound){
     consequences(s,db.encounters.fog_hound.on_win);s.hp=40;
     this.fade(()=>{this.disposeFight();stage.set('ashgrove',55.6,11.2,Math.PI*.5);stage.cast(s);this.audio.play('clue');this.show('won');this.save()});
     return;
    }
    flag(s,'training_done');s.stage='after';this.save();
    this.fade(()=>{this.disposeFight();v.show('revier');this.begin('holt','training_nach_fall',this.travelAfterFight!==false?'travel':null)});
   },
   lost:()=>{
    s.items.verband=this.supplies;s.falls++;
    this.fade(()=>{this.disposeFight();stage.set('ashgrove',55.6,11.2,Math.PI*.5);this.show('lost');this.save()});
   }});
 }
 disposeFight(){
  this.bout.dispose();this.bout=null;this.quiet=performance.now()+700;
  this.view.worlds.revier?.root.add(this.stage.actors.holt.root);
  this.stage.hero.root.scale.setScalar(1);this.stage.snap=true;this.view.force();
 }
 ending(id){
  const end=conclude(this.s,id);this.end=end;this.endId=id;
  this.audio.play(id==='c1_good'?'link':'bell');
  this.fade(()=>{this.stage.cast(this.s,'price');this.show('ending',id);this.save()});
 }
 spirit(){
  if(!this.vision&&this.s.nerves<10){this.popup(this.t('Lass deine Nerven kurz zur Ruhe kommen.','Let your nerves settle for a moment.'),'eye');return}
  this.vision=!this.vision;this.hud.classList.toggle('seer',this.vision);
  this.audio.play(this.vision?'spirit':'off');
  if(this.vision&&!this.s.flags.includes('spiritHint')){
   flag(this.s,'spiritHint');this.popup(this.t('Geistsicht kostet Nerven. Q beendet sie.','Spirit Sight drains composure. Press Q to release it.'),'eye',2880);
  }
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
 result(){
  this.s.finish=true;this.vision=false;this.audio.play('bell');this.show('result');this.save();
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
  if(this.mode==='journal'){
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
  if(cmd==='lang'){this.lang=this.lang==='de'?'en':'de';this.preference();this.render();return}
  if(cmd==='sound'){this.audio.set(!this.audio.enabled);this.preference();this.render();return}
  if(cmd==='quality'){this.quality=modes[(modes.indexOf(this.quality)+1)%modes.length];this.preference();this.view.resize(this.quality,this.mode==='title');this.render();return}
  if(cmd==='resume'){this.pause(false);return}
  if(cmd==='title'){this.save();this.fade(()=>this.title());return}
  if(this.paused)return;
  if(cmd==='pause'||cmd==='help')this.pause(true);
  if(cmd==='continue')this.start(false);
  if(cmd==='start')this.start(true);
  if(cmd==='new'){if(this.saved)this.show('confirm');else this.start(true)}
  if(cmd==='cancel')this.show('title');
  if(cmd==='advance'||cmd==='skip')this.advance(cmd==='skip');
  if(cmd==='close')this.close();
  if(cmd==='act')this.interactNearby();
  if(cmd==='vision')this.spirit();
  if(cmd==='hint')this.guidance();
  if(cmd==='journal')this.journal();
  if(cmd==='depart')this.depart();
  if(cmd==='explore')this.free();
  if(cmd==='fight'||cmd==='retry')this.fade(()=>this.fight('hound'));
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
    if(enter)this.advance();else if(escape)this.free();break;
   case 'won':case 'ending':
    if(enter||escape)this.advance();break;
   case 'travel':case 'read':case 'link':
    if(enter)this.advance();else if(escape||code==='KeyJ')this.close();break;
   case 'journal':{
    const list=facts(this.s);if(escape||code==='KeyJ'||code==='Tab'){this.close();break}
    if(code==='KeyH')this.guidance();
    if(!list.length)break;
    if(enter||code==='KeyV')this.fact(list[this.cursor]);
    else if(/^Digit[1-4]$/.test(code))this.fact(list[digit-1]);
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
  document.addEventListener('keydown',e=>{
   if(e.altKey||e.ctrlKey||e.metaKey||e.code==='F11'||e.code==='F12'||e.code==='F5'||e.code==='F10')return;
   if(e.code==='Tab'&&this.mode!=='play'&&this.mode!=='journal')return;
   if(['Space','Enter'].includes(e.code)&&e.target instanceof HTMLButtonElement&&e.target.matches(':focus-visible')&&this.mode!=='fight'){
    if(e.repeat)e.preventDefault();return;
   }
   e.preventDefault();if(e.repeat||this.busy)return;
   this.audio.activate();this.pressed.add(e.code);this.key(e.code);
  });
  document.addEventListener('keyup',e=>this.pressed.delete(e.code));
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
   this.audio.activate();this.drag={x:e.clientX,y:e.clientY,id:e.pointerId};
   canvas.setPointerCapture(e.pointerId);canvas.classList.add('dragging');
  });
  window.addEventListener('pointerup',e=>{if(e.button===2)this.pressed.delete('Mouse1')});
  canvas.addEventListener('pointermove',e=>{
   if(this.drag?.id!==e.pointerId||this.mode!=='play'||this.paused||this.busy)return;
   this.stage.rotate(e.clientX-this.drag.x,e.clientY-this.drag.y);this.drag.x=e.clientX;this.drag.y=e.clientY;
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
  const xx=trim(x,-.899,.899),yy=trim(y,-.612,.57);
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
  }else if(this.mode==='fight'&&this.bout)this.bout.update(dt,this.clock);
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
    this.audio.step(dt,this.view.world.id,this.vision,this.paused);
    if(!this.busy)this.draw(this.paused?0:dt);
   }
   requestAnimationFrame(this.loop);
  }catch(e){failure(e)}
 }
}
const game=globalThis.nebelakten=new Game();game.init().catch(failure);
