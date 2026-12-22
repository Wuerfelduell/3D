// Records what the page really plays, without a sound card: the game runs on a
// rendered audio clock, so a minute of play takes a few seconds.
// node qa/listen.mjs <folder> [page.html] [scene,scene]   then: python3 qa/listen.py <folder>
import {launch} from './browser.mjs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {mkdirSync,writeFileSync} from 'node:fs';
const [out='qa/sound',page='Nebelakten-3D.html',only]=process.argv.slice(2);mkdirSync(out,{recursive:true});
const b=await launch(['--autoplay-policy=no-user-gesture-required']),p=await b.newPage({viewport:{width:640,height:360}});p.setDefaultTimeout(600000);
p.on('pageerror',e=>{console.error(String(e.stack).slice(0,900));process.exitCode=1});p.on('console',e=>{if(['error','warning'].includes(e.type())&&!/ReadPixels|GPU stall|swiftshader/i.test(e.text()))console.log(e.text().slice(0,400))});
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
const scenes={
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
 // Places of case 3 by their name alone, until they are built.
 docks:()=>{free('ebba',[21,24,0]);window.place='docks';return rec.run('docks',40,(dt,t)=>{if(t>6&&t<14&&Math.floor(t/.55)!==Math.floor((t-dt)/.55))nebelakten.audio.foot('plank',.55);beat(dt)}).then(()=>{window.place=null})},
 warehouse:()=>{free('crypt',[13,14,Math.PI]);window.place='warehouse';return rec.run('warehouse',40,(dt,t)=>{nebelakten.extra.hymn?.(t>8&&t<36?.9:0,t<20);nebelakten.audio.boxed=1;beat(dt)}).then(()=>{window.place=null})},
 // Every short sound by itself, four seconds each.
 single:()=>{free('revier',[20.8,7.8,2.08]);const k=['hover','click','paper','door','clue','link','spirit','off','deny','bell','song',...(nebelakten.audio.load?['map','gate','bandage','heart','whistle','crate','splash','burst','candles','cold','sootbell','knocks','chain','solved','dark']:[])];console.log('cues '+k.join());nebelakten.audio.tick=1e9;return rec.run('single',k.length*4,(dt,t)=>{const i=Math.floor(t/4),a=nebelakten.audio;a.tick=1e9;if(Math.floor((t-dt)/4)!==i||t<dt*1.5)a.play(k[i])})}
};
for(const [name,fn] of Object.entries(scenes))if(!only||only.split(',').includes(name)){const t=Date.now();await p.evaluate('('+fn+')()');console.log(name,((Date.now()-t)/1000).toFixed(1)+'s')}
await b.close();
