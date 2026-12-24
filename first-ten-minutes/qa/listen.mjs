// Records what the page really plays, without a sound card: the game runs on a
// rendered audio clock, so a minute of play takes a few seconds.
// node qa/listen.mjs <folder> [page.html] [scene,scene] [music|world]   then: python3 qa/listen.py <folder>
import {launch} from './browser.mjs';
import {build} from 'esbuild';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {mkdirSync,writeFileSync} from 'node:fs';
// music or world records only that half of the sound.
const [out='qa/sound',page='Nebelakten-3D.html',only,part]=process.argv.slice(2);mkdirSync(out,{recursive:true});
const b=await launch(['--autoplay-policy=no-user-gesture-required']),p=await b.newPage({viewport:{width:640,height:360}});p.setDefaultTimeout(600000);
p.on('pageerror',e=>{console.error(String(e.stack).slice(0,900));process.exitCode=1});p.on('console',e=>{if(e.text().startsWith('names ')){writeFileSync(out+'/'+(e.text().startsWith('names growl')||e.text().match(/felix|ghost|guard|crabb|warder|eater|angel_|miriam|drowned|weave|wren|abzug|negativ|slime|guest|starl|halbgott/)?'voices':'single')+'.txt',e.text().slice(6));return}if(['error','warning'].includes(e.type())&&!/ReadPixels|GPU stall|swiftshader/i.test(e.text()))console.log(e.text().slice(0,400))});
await p.exposeFunction('keep',(name,s)=>{
 const d=Buffer.from(s,'base64'),h=Buffer.alloc(44);h.write('RIFF');h.writeUInt32LE(36+d.length,4);h.write('WAVEfmt ',8);h.writeUInt32LE(16,16);h.writeUInt16LE(3,20);h.writeUInt16LE(2,22);h.writeUInt32LE(48000,24);h.writeUInt32LE(384000,28);h.writeUInt16LE(8,32);h.writeUInt16LE(32,34);h.write('data',36);h.writeUInt32LE(d.length,40);
 writeFileSync(out+'/'+name+'.wav',Buffer.concat([h,d]));
});
await p.addInitScript(()=>{
 let seed=7;Math.random=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 const Off=OfflineAudioContext,rec=window.rec={pending:0};
 window.AudioContext=function(){return rec.ctx};
 rec.start=sec=>{
  const c=rec.ctx=new Off(2,Math.round(sec*48000),48000),go=c.resume.bind(c),hold=c.suspend.bind(c),decode=c.decodeAudioData.bind(c);
  Object.defineProperty(c,'state',{get:()=>'running'});c.resume=c.close=async()=>{};c.suspend=async()=>{};
  c.decodeAudioData=(...a)=>{rec.pending++;return decode(...a).finally(()=>rec.pending--)};
  return {c,go,hold};
 };
 const breath=()=>new Promise(r=>{const m=new MessageChannel();m.port1.onmessage=r;m.port2.postMessage(0)});
 // frame(dt,time) is called 60 times per recorded second.
 rec.run=async(name,sec,frame)=>{
  const a=nebelakten.audio,{c,go,hold}=rec.start(sec);
  a.ctx=null;a.next=a.idx=a.soundTick=0;a.reset?.();a.activate();
  await breath();while(rec.pending)await breath();
  let i=0;const n=Math.floor(sec*60)-1,next=()=>{const at=++i;if(at<n)hold(at/60).then(async()=>{try{frame(1/60,at/60)}catch(e){console.error(name+' '+e.stack);i=n}await breath();while(rec.pending)await breath();next();go()})};
  next();const buf=await c.startRendering(),l=buf.getChannelData(0),r=buf.getChannelData(1),f=new Float32Array(l.length*2);
  for(let j=0;j<l.length;j++){f[2*j]=l[j];f[2*j+1]=r[j]}
  const u=new Uint8Array(f.buffer);let s='';for(let j=0;j<u.length;j+=32766)s+=btoa(String.fromCharCode(...u.subarray(j,j+32766)));await keep(name,s);
 };
});
await p.goto(pathToFileURL(resolve(page)).href);await p.waitForFunction(()=>document.querySelector('#boot').hidden);
if(part)await p.evaluate(k=>{nebelakten.audio.level={music:+(k==='music'),world:+(k==='world')}},part);
await p.evaluate(()=>{
 const g=nebelakten;g.loop=()=>{};g.quality='low';g.view.resize('low');g.view.draw=()=>{};g.view.force=()=>{};
 g.save=()=>{};g.fade=async f=>f();
 // One frame of the page, sound included. Nothing is drawn.
 window.beat=dt=>{g.clock+=dt;g.tick(dt);g.audio.hear?.(window.scene||g.mode,g.stage);g.audio.step(dt,window.place||g.view.world.id,g.vision,g.paused);g.draw(dt);
 };
 window.free=(map,at)=>{if(g.bout)g.disposeFight();g.s.stage='free';g.s.map=map;g.stage.set(map,...at);g.stage.cast(g.s);g.paused=false;g.vision=false;g.pressed.clear();g.free()};
 window.keys=(...k)=>{g.pressed.clear();k.forEach(x=>g.pressed.add(x))};
 // Fights like a careful player: strikes in the gaps and dodges most blows.
 window.duel=t=>{const o=g.bout?.bout;if(!o||o.over){keys();return}
  const {p,f}=o,m=o.move,d=Math.hypot(p.x-f.x,p.z-f.z);keys();o.p.hp=Math.max(o.p.hp,30);
  if(m&&f.hit<m.hits.length){const at=m.hits[f.hit][0];if(f.t>at-.17&&f.t<at-.13){const r=Math.random();if(r<.6)g.bout.press('dodge')}if(f.t>at-.4&&(f.hit+Math.floor(t))%3===0)g.pressed.add('KeyF')}
  else if(d>2.2)g.pressed.add('KeyW');else if(Math.floor(t*60)%44===0)g.bout.press(Math.random()<.25?'heavy':'light');
  if(Math.floor(t*60)%900===500)g.bout.press('lamp')};
});
// The voices by themselves, four seconds each, straight from the sources.
const kit=await build({stdin:{contents:"export {Sound} from './src/audio.js';export {choir,foes,extras} from './src/voices.js';export {bank} from './src/samples.js';export {scores} from './src/score.js'",resolveDir:process.cwd()},bundle:true,format:'iife',globalName:'kit',write:false,loader:{'.ogg':'dataurl'}});
await p.evaluate(kit.outputFiles[0].text+';window.kit=kit');
const voices=async()=>{
 const g=nebelakten,old=g.audio,a=g.audio=new kit.Sound(),b=kit.bank(a),v=kit.choir(a),f=kit.foes(a),m=f.zealot('man'),w=f.zealot('woman'),r=f.rook(),x=f.felix(),h=f.gasghost(),c=f.clockguard(),q=f.masked(),wd=f.warder(),u=f.eater(),n5=f.angel(),m5=f.miriam(),ab=f.abzug(),ng=f.negativ(),sl=f.slime(),gu=f.guest(),lt=f.starlight(),st=f.starling(),hg=f.halbgott(),dr=f.drowned(),wv=f.weave(),wr=f.wren(),e=kit.extras(a);
 const t={growl:()=>b.growl(.8,92,120,.34),howl:()=>b.howl(.3),claw:()=>v.sing(50,.9,.13,{slide:5,rise:.5}),bell_chord:()=>v.chord([50,57,62,65],1,.11,{rise:.7}),rage:()=>v.chord([62,63,69,74],1.7,.24,{rise:.3}),salt:()=>{v.sing(74,.9,.16,{slide:-9,crowd:4});v.hiss(1,.2)},hiss:()=>v.hiss(1.2,.24),thud:()=>v.thud(.55),smash:()=>e.smash(),slab:()=>e.slab(2.1),throw:()=>e.throw(),
  man_swing:()=>m.swing(.95),woman_swing:()=>w.swing(.95),both_chorus:()=>{m.chorus([.7,1,1.45]);w.chorus([.7,1,1.45])},man_delay:()=>m.delay(1.7),woman_delay:()=>w.delay(1.7),man_hurt:()=>m.hurt(),woman_hurt:()=>w.hurt(true),man_stagger:()=>m.stagger(),woman_down:()=>w.down(),
  rook_hum:null,rook_service:()=>r.service(.85),rook_triple:()=>r.triple([.7,1.05,1.4]),rook_feint:()=>r.feint(.7,1.9),rook_double:()=>r.double([.8,1.5]),rook_pant:()=>r.pant(),rook_clang:()=>r.clang(),rook_counter:()=>r.counter(.5),rook_hurt:()=>r.hurt(),rook_stagger:()=>r.stagger(),rook_phase:()=>r.phase(),rook_beaten:()=>r.beaten(),
  felix_aria:()=>x.aria([.9,1.5]),felix_choir:()=>x.choir([.6,.85,1.1,1.35]),felix_high:()=>x.high(2.1),felix_whisper:()=>x.whisper(.7),felix_open:()=>x.open(),felix_hurt:()=>x.hurt(),felix_stagger:()=>x.stagger(),felix_phase:()=>x.phase(),felix_beaten:()=>x.beaten(),
  abzug_grip:()=>ab.grip(.95),abzug_flicker:()=>ab.flicker([.72,1.12,1.52]),abzug_floor:()=>ab.floor(1.9),abzug_hurt:()=>ab.hurt(),abzug_stagger:()=>ab.stagger(),abzug_phase:()=>ab.phase(),abzug_beaten:()=>ab.beaten(),
  negativ_flash:()=>ng.flash(1.35),negativ_turnabout:()=>ng.turnabout([.8,1.35]),negativ_over:()=>ng.over(2),negativ_hurt:()=>ng.hurt(),negativ_stagger:()=>ng.stagger(),negativ_phase:()=>ng.phase(),negativ_beaten:()=>ng.beaten(),
  slime_splash:()=>sl.splash([.75,1.1,1.45,1.8]),slime_acid:()=>sl.acid(1.3),slime_wave:()=>sl.wave(1.7),slime_hurt:()=>sl.hurt(),slime_stagger:()=>sl.stagger(),slime_phase:()=>sl.phase(),slime_beaten:()=>sl.beaten(),
  guest_twelve:()=>gu.twelve([.72,1.08,1.44,1.82]),guest_cane:()=>gu.cane(.85),guest_powder:()=>gu.powder(1.3),guest_borrow:()=>gu.borrow(),guest_fall:()=>gu.fall(2.15),guest_hurt:()=>gu.hurt(),guest_stagger:()=>gu.stagger(),guest_phase:()=>gu.phase(),guest_beaten:()=>gu.beaten(),
  starlight_sparks:()=>lt.sparks([.8,1.15,1.5,1.85]),starlight_voice:()=>lt.voice(2.6),starlight_whip:()=>lt.whip(1.36),starlight_glare:()=>lt.glare(2),starlight_hurt:()=>lt.hurt(),starlight_stagger:()=>lt.stagger(),starlight_phase:()=>lt.phase(),starlight_beaten:()=>lt.beaten(),
  starling_lens:()=>st.lens([.86,1.4]),starling_rain:()=>st.rain([.7,1.02,1.34,1.66,1.98]),starling_voice:()=>st.voice(2.8),starling_harvest:()=>st.harvest(1.5),starling_shadow:()=>st.shadow(),starling_star:()=>st.star(2.1),starling_hurt:()=>st.hurt(),starling_stagger:()=>st.stagger(),starling_phase:()=>st.phase(),starling_beaten:()=>st.beaten(),
  halbgott_hand:()=>hg.hand([.9,1.5]),halbgott_rain:()=>hg.rain([.7,1.05,1.4,1.75,2.1]),halbgott_burn:()=>hg.burn([.8,1.36,1.92]),halbgott_star:()=>hg.star(2.1),halbgott_hurt:()=>hg.hurt(),halbgott_stagger:()=>hg.stagger(),halbgott_phase:()=>hg.phase(),halbgott_beaten:()=>hg.beaten(),
  drowned_surge:()=>dr.surge(1.1),drowned_gurgle:()=>dr.gurgle([.8,1.2,1.6]),drowned_drag:()=>dr.drag(1.9),drowned_hurt:()=>dr.hurt(),drowned_stagger:()=>dr.stagger(),drowned_phase:()=>dr.phase(),drowned_beaten:()=>dr.beaten(),
  weave_spin:()=>wv.spin([.8,1.15,1.5,1.85]),weave_lullaby:()=>wv.lullaby(2.7),weave_tear:()=>wv.tear(1.3),weave_nightmare:()=>wv.nightmare(2),weave_hurt:()=>wv.hurt(),weave_stagger:()=>wv.stagger(),weave_phase:()=>wv.phase(),weave_beaten:()=>wv.beaten(),
  wren_shears:()=>wr.shears([.8,1.3]),wren_threads:()=>wr.threads([.7,1.05,1.4,1.75]),wren_lullaby:()=>wr.lullaby(2.9),wren_canal:()=>wr.canal(2.1),wren_shield:()=>wr.shield(),wren_hurt:()=>wr.hurt(),wren_stagger:()=>wr.stagger(),wren_phase:()=>wr.phase(),wren_beaten:()=>wr.beaten(),
  warder_baton:()=>wd.baton([.6,1.3]),warder_note:()=>wd.note(2.5),warder_forte:()=>wd.forte(1.5),warder_hurt:()=>wd.hurt(),warder_stagger:()=>wd.stagger(),warder_phase:()=>wd.phase(),warder_beaten:()=>wd.beaten(),
  eater_whisper:()=>u.whisper([.5,.75,1,1.25]),eater_swallow:()=>u.swallow(1.1),eater_silence:()=>u.silence(1.6),eater_hurt:()=>u.hurt(),eater_stagger:()=>u.stagger(),eater_phase:()=>u.phase(),eater_beaten:()=>u.beaten(),
  angel_bell:()=>n5.bell([.9]),angel_echo:()=>n5.echo([.9,1.8]),angel_fall:()=>n5.fall(2),angel_skin:()=>n5.skin(),angel_hurt:()=>n5.hurt(),angel_stagger:()=>n5.stagger(),angel_phase:()=>n5.phase(),angel_beaten:()=>n5.beaten(),
  miriam_baton:()=>m5.baton([.6,1.2]),miriam_voices:()=>m5.voices([.5,.85,1.2,1.55]),miriam_lullaby:()=>m5.lullaby(3.8),miriam_toll:()=>m5.toll(2),miriam_mask:()=>m5.mask(),miriam_hurt:()=>m5.hurt(),miriam_stagger:()=>m5.stagger(),miriam_phase:()=>m5.phase(),miriam_beaten:()=>m5.beaten(),
  ghost_breath:()=>h.breath([1,1.7]),ghost_flicker:()=>h.flicker([.6,.85,1.1,1.35]),ghost_burst:()=>h.burst(1.8),ghost_hurt:()=>h.hurt(),ghost_stagger:()=>h.stagger(),ghost_phase:()=>h.phase(),ghost_beaten:()=>h.beaten(),
  guard_tick:()=>c.tick(.95),guard_quarter:()=>c.quarter([.7,1.1,1.5,1.9]),guard_hour:()=>c.hour(2),guard_stuck:()=>c.stuck(),guard_hurt:()=>c.hurt(),guard_stagger:()=>c.stagger(),guard_phase:()=>c.phase(),guard_beaten:()=>c.beaten(),
  crabb_thrust:()=>q.thrust(.8),crabb_feint:()=>q.feint([.65,1.4]),crabb_finale:()=>q.finale(1.8),crabb_hurt:()=>q.hurt(),crabb_stagger:()=>q.stagger(),crabb_phase:()=>q.phase(),crabb_beaten:()=>q.beaten(),
  ...Object.fromEntries(['swing','swing_heavy','hit_flesh','hit_heavy','kf_stumpf','block','parry','roll','player_hurt','kf_spieler_schwer','stagger','riposte','no_stamina','guard_break','victory','hound_far'].map(k=>['s_'+k,()=>b.play(k)]))};
 const k=Object.keys(t).filter(n=>!window.only||window.only.test(n));console.log('names '+k.join());
 await rec.run('voices',k.length*4,(dt,s)=>{const i=Math.floor(s/4);a.tick=1e9;if(!t[k[i]])r.hum();else if(Math.floor((s-dt)/4)!==i||s<dt*1.5)t[k[i]]()});g.audio=old;
};
// Walks through a place in a straight line, also before the place is built.
await p.evaluate(()=>{window.pass=(id,a,b)=>{free('revier',[20.8,7.8,2.08]);const g=nebelakten,at={x:0,z:0};window.place=id;return rec.run(id,40,(dt,t)=>{const k=Math.max(0,Math.min(1,(t-6)/26));at.x=a[0]+(b[0]-a[0])*k;at.z=a[1]+(b[1]-a[1])*k;g.clock+=dt;g.audio.hear('play',{at,yaw:Math.PI/2});g.audio.boxed=0;g.audio.step(dt,id,false,false)}).then(()=>{window.place=null})}});
await p.evaluate(()=>{window.clash=k=>{free('revier',[20.8,7.8,2.08]);const g=nebelakten;Object.assign(g.s.items,{bannsalz:3,verband:3});g.fight(k);return rec.run(k,60,(dt,t)=>{duel(t);beat(dt)})}});
if(process.env.ONLY)await p.evaluate(x=>{window.only=new RegExp(x)},process.env.ONLY);
const scenes={
 voices,
 title:()=>rec.run('title',40,beat),
 station:()=>{free('revier',[20.8,7.8,2.08]);return rec.run('station',40,(dt,t)=>{keys(...(t>12&&t<26?[Math.floor(t/3)%2?'KeyW':'KeyS']:[]));beat(dt)})},
 talk:()=>{const g=nebelakten;free('revier',[20.8,7.8,2.08]);g.begin('marlowe','brief_01');return rec.run('talk',40,(dt,t)=>{if(Math.floor(t*60)%360===359&&g.mode==='talk')g.key('KeyE');beat(dt)})},
 street:()=>{free('ashgrove',[2,10,Math.PI*.5]);return rec.run('street',60,(dt,t)=>{keys(...(t>8&&t<20?['KeyW']:t>=20&&t<30?['KeyW','ShiftLeft']:[]));if(t>=40&&t<40+dt||t>=50&&t<50+dt)nebelakten.spirit();beat(dt)})},
 churchyard:()=>{free('ebba',[32,35.4,Math.PI]);return rec.run('churchyard',60,(dt,t)=>{keys(...(t>8&&t<24?['KeyW']:[]));beat(dt)})},
 grass:()=>{free('ebba',[12,33,Math.PI*.5]);return rec.run('grass',16,(dt,t)=>{keys(...(t>2?['KeyW']:[]));beat(dt)})},
 crypt:()=>{free('crypt',[13,18,Math.PI]);return rec.run('crypt',50,(dt,t)=>{keys(...(t>8&&t<9?['KeyW']:[]));beat(dt)})},
 holt:()=>{free('revier',[20.8,7.8,2.08]);nebelakten.fight('holt');return rec.run('holt',50,(dt,t)=>{duel(t);beat(dt)})},
 hound:()=>{free('ashgrove',[55.6,11.2,1.57]);nebelakten.fight('hound');return rec.run('hound',70,(dt,t)=>{duel(t);beat(dt)})},
 warden:()=>{const g=nebelakten;free('crypt',[13,16.4,Math.PI]);g.s.items.bannsalz=3;g.s.items.verband=3;g.fight('warden');return rec.run('warden',80,(dt,t)=>{duel(t);beat(dt)})},
 // Three minutes in one place: the music rests and comes back.
 long:()=>{free('ashgrove',[24,12,1.57]);return rec.run('long',190,(dt,t)=>beat(dt))},
 // From place to place, a menu, a won case and out again.
 journey:()=>{const g=nebelakten;free('revier',[20.8,7.8,2.08]);const at={8:()=>g.pause(true),13:()=>g.pause(false),16:()=>free('ashgrove',[24,12,1.57]),30:()=>free('revier',[20.8,7.8,2.08]),44:()=>g.ending('c1_good'),76:()=>g.free(),90:()=>g.title()};return rec.run('journey',100,(dt,t)=>{for(const k in at)if(t>=k&&t-dt<k)at[k]();beat(dt)})},
 // Case 3. In the warehouse the choir is heard as the game plays it.
 docks:()=>{free('docks',[5,12.4,1.57]);return rec.run('docks',50,(dt,t)=>{keys(...(t>6&&t<18?['KeyW']:[]));beat(dt)})},
 planks:()=>{free('docks',[21,18,0]);return rec.run('planks',14,(dt,t)=>{keys(...(t>3?['KeyW']:[]));beat(dt)})},
 door7:()=>{free('docks',[33,8.6,Math.PI]);return rec.run('door7',20,(dt,t)=>beat(dt))},
 warehouse:()=>{free('warehouse',[15,17.6,Math.PI]);return rec.run('warehouse',30,(dt,t)=>beat(dt))},
 zealots:()=>{free('warehouse',[15,15,Math.PI]);nebelakten.fight('zealots');return rec.run('zealots',60,(dt,t)=>{duel(t);beat(dt)})},
 rook:()=>{const g=nebelakten;free('warehouse',[11.2,9.4,-2.6]);g.s.flags.push('zealots_defeated');g.fight('rook');return rec.run('rook',70,(dt,t)=>{duel(t);beat(dt)})},
 // Cases 4 and 5 by the names of their places: where you stand, for how long.
 nordtor:()=>pass('nordtor',[5,12.6],[41,18]),
 theater:()=>pass('theater',[5,12],[29,9]),
 uhrturm:()=>pass('uhrturm',[15,20],[15,8]),
 gaskanaele:()=>pass('gaskanaele',[4,7],[38,7]),
 sternwarte:()=>pass('sternwarte',[11,16],[11,12]),
 giesserei:()=>pass('giesserei',[27,16],[7,8]),
 haus_vey:()=>pass('haus_vey',[7.2,13],[19,9]),
 resonanzkammer:()=>pass('resonanzkammer',[13,18.4],[13,8]),
 krater:()=>pass('krater',[7.6,31.4],[24,16]),
 kuppel:()=>pass('kuppel',[11,16.8],[11,8]),
 zellen:()=>pass('zellen',[4.6,7.6],[18.6,7.6]),
 gueterbahnhof:()=>pass('gueterbahnhof',[8,17],[22,10]),
 schlotgeist:()=>clash('schlotgeist'),
 kanalgeist:()=>clash('kanalgeist'),
 harker:()=>clash('harker'),
 vale:()=>clash('vale'),
 ashdown:()=>clash('ashdown'),
 sternlicht:()=>clash('sternlicht'),
 starling:()=>clash('starling'),
 halbgott:()=>clash('halbgott'),
 ballsaal:()=>pass('ballsaal',[17,17.4],[13,8]),
 atelier:()=>pass('atelier',[7.2,13],[20,5]),
 spiegelkabinett:()=>pass('spiegelkabinett',[15,22],[15,6]),
 abzug:()=>clash('abzug'),
 negativ:()=>clash('negativ'),
 slime:()=>clash('slime'),
 guest:()=>clash('guest'),
 kontor_thorne:()=>pass('kontor_thorne',[6,12],[20,9]),
 waisenhaus:()=>pass('waisenhaus',[6.5,14],[20,9.4]),
 traumkeller:()=>pass('traumkeller',[5.6,15],[12,8]),
 drowned:()=>clash('drowned'),
 weave:()=>clash('weave'),
 wren:()=>clash('wren'),
 // The fights of cases 4 and 5, and above of 6 and 7, by their names in rivals.
 gasgeist:()=>clash('gasgeist'),
 clockguard:()=>clash('clockguard'),
 masked:()=>clash('masked'),
 felix:()=>clash('felix'),
 guard:()=>clash('guard'),
 eater:()=>clash('eater'),
 angel:()=>clash('angel'),
 miriam:()=>clash('miriam'),
 // Every short sound by itself, four seconds each.
 // The music of every fight by itself, 16 seconds each, the second half of the fight from the ninth on.
 scores:()=>{free('revier',[20.8,7.8,2.08]);const a=nebelakten.audio,all=window.kit?.scores||{},k=Object.keys(all);console.log('names '+k.join());return rec.run('scores',k.length*16,(dt,t)=>{const i=Math.floor(t/16);a.hear('fight');a.boxed=0;if(Math.floor((t-dt)/16)!==i||t<dt*1.5)a.fightTune(all[k[i]]);a.hot=t%16>8;a.step(dt,'crypt',false,false)})},
 single:()=>{free('revier',[20.8,7.8,2.08]);const k=['hover','click','paper','door','clue','link','spirit','off','deny','bell','song',...(nebelakten.audio.load?['map','gate','bandage','heart','whistle','crate','splash','burst','candles','cold','sootbell','knocks','chain','trapdoor','valve','phial_open','phials_smashed','three','stroke','songhold','songbreak','ringwave','bronzeclang','whisper','swallow','silence','fork','lullaby','mask','bellcrack','sevenfree','starname','mirror','starbreak','starfade','transform','trainwhistle','trainin','cellgate','flashpowder','mirror_smash','silver_pour','shadow_free','shutter','flute','threadcut','loomfire','marble','wake','solved','dark']:[])];console.log('names '+k.join());nebelakten.audio.tick=1e9;return rec.run('single',k.length*4,(dt,t)=>{const i=Math.floor(t/4),a=nebelakten.audio;a.tick=1e9;if(Math.floor((t-dt)/4)!==i||t<dt*1.5)a.play(k[i])})}
};
for(const [name,fn] of Object.entries(scenes))if(!only||only.split(',').includes(name)){const t=Date.now();await p.evaluate('('+fn+')()');console.log(name,((Date.now()-t)/1000).toFixed(1)+'s')}
await b.close();
