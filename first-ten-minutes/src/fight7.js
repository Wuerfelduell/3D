// How the opponents of case 7 look and sound in a fight. fight.js asks for
// styles[kind](fight), see fight5.js. words: lines for the fight display.
import {song,creature,times,speak,ramp} from './fight4.js';
import {createShades} from './weave.js';
const water=[.14,.62,.5],foam=[.6,1.0,.86],deep=[.05,.36,.32],violet=[.72,.42,1.15],pale=[.95,.85,1.25],dream=[.3,.95,.92];
// The voices come from the sound of case 7. Until they are there, relatives lend theirs.
const voiceOf=(ctx,name,other)=>{const all=ctx.voices.foes(ctx.audio),cry=(all[name]||all[other])();ctx.throats.push(cry);return cry};
// A song fills the room around its singer until it is cut off.
function chant(s,bout,f,k,color){
 const m=bout.def.moves[k],{from,radius}=m.song;let shut=0;
 s.air.field({reach:radius,color,look:'song',at:()=>{const on=f.state===k&&f.t<m.hits.at(-1)[1];if(!on)shut+=.12;if(shut>1)return null;return [f.x,f.z,0,(.05+.11*ramp(0,from,f.t)+.025*Math.sin(f.t*9))*(1-shut)]}});
}
// Water runs over the floor exactly as fast as the rules say.
function rings(s,bout,color,edge){
 const out=new Set();
 return r=>{if(out.has(r))return;out.add(r);[[0,.85,edge],[.3,.4,color],[.7,.22,color]].forEach(([lag,k,tone])=>s.air.follow({color:tone,look:'water',at:()=>{if(!bout.rings.includes(r))return null;return [r.x,r.z,0,k*(1-ramp(r.max*.75,r.max,r.r))*(r.done?.55:1),Math.max(.05,r.r-lag)]}}))};
}
// Soft waves around a singer, once every `every` seconds.
const breath=(s,{every,color,reach,power=.2})=>{let wait=0;return (dt,f,on)=>{if(!on){wait=0;return}wait-=dt;if(wait<=0){wait=every;s.air.wave({x:f.x,z:f.z,r0:.4,r1:reach,dur:every*1.9,fade:.2,color,power,look:'song'})}}};
export const styles={
 // The drowned man brings the canal with him. In his puddle nobody can reach him.
 drowned(ctx){
  const {bout,audio,view,say,burst,fx}=ctx,cry=voiceOf(ctx,'drowned','eater'),s=song(ctx,{surge:{half:.55,dur:.2,color:foam,rows:2,power:.6},gurgle:{half:.55,dur:.15,color:water,power:.7,rows:2},drag:{half:.42,dur:.2,color:foam,field:.55}},'water'),run=rings(s,bout,water,foam);
  let gone=0,told=0;
  const pose=creature(ctx,()=>({hide:gone}));
  return {
   event(id,v,list){
    switch(id){
     case 'windup':speak(cry,v,times(bout,v,list[0]));s.windup(v,list);if(v==='surge'&&told++<3)say('surge_');if(v==='drag')say('drag_');return true;
     case 'ring':run(v);audio.play('splash');audio.play('ringwave');burst(.2);return true;
     case 'vanish':{const {x,z}=bout.f;audio.play('splash');for(let i=0;i<3;i++)s.air.wave({x,z,r0:2-.3*i,r1:.3,dur:.35+i*.12,fade:.15,color:i?water:deep,power:.8});return true}
     case 'return':{const {x,z}=bout.f;audio.play('splash');for(let i=0;i<2;i++)s.air.wave({x,z,r0:.2,r1:1.7+i*.6,dur:.3+i*.12,fade:.25,color:i?water:foam,power:.8});burst(.14);return true}
     case 'stagger':cry.hurt?.(true);fx.burst('impact',1.1);return false;
    }
   },
   pose(dt,time,f,body,m){gone+=((f.hidden?1:0)-gone)*(1-Math.exp(-dt*13));body.root.position.set(f.x,.006,f.z);body.root.rotation.y=f.yaw;return pose(dt,time,f,body,m)},
   update(dt){s.update(dt);view.dim=1-.3*gone},dispose(){s.dispose();view.dim=1}};
 },
 // Dream threads that have pulled themselves into a shape and breathe like a child.
 weave(ctx){
  const {bout,audio,world,say,burst,fx}=ctx,cry=voiceOf(ctx,'weave','eater'),s=song(ctx,{spin:{half:.55,dur:.13,color:violet,power:.7,rows:2},tear:{half:.6,dur:.16,color:pale,power:.7,rows:2},nightmare:{half:.62,dur:.22,color:violet,rows:2,field:.6}},'thread'),hum=breath(s,{every:.62,color:dream,reach:5.4});
  const pose=creature(ctx);let glow=.6,told=0;
  return {music:'miriam',
   event(id,v,list){
    switch(id){
     case 'windup':speak(cry,v,times(bout,v,list[0]));s.windup(v,list);if(v==='lullaby'){chant(s,bout,list[0],v,violet);say('cradle_')}if(v==='nightmare'&&told++<2)say('nightmare_');return true;
     case 'songbreak':cry.hush?.();audio.play('songbreak');audio.play('threadcut');fx.burst('parry',1.2);burst(.3);say('threadbreak_');return true;
     case 'phase':glow=1.3;return false;
    }
   },
   pose(dt,time,f,body,m){body.root.position.set(f.x,.006,f.z);body.root.rotation.y=f.yaw;return pose(dt,time,f,body,m)},
   update(dt){
    s.update(dt);const f=bout.f;hum(dt,f,f.state==='lullaby'&&f.t<2.6);
    glow+=((bout.over==='won'?.25:f.state==='nightmare'||f.state==='lullaby'?1:f.phase===2?.8:.6)-glow)*(1-Math.exp(-dt*2.5));world.glow?.(glow);
   },dispose:()=>s.dispose()};
 },
 // Miss Wren. She was never strong, but everything here hangs on her threads.
 wren(ctx){
  const {bout,bodies,audio,world,say,burst,halt,fx,view}=ctx,cry=voiceOf(ctx,'wren','miriam'),s=song(ctx,{shears:{half:.5,dur:.12,color:pale,power:.35,look:'wind'},threads:{half:.6,dur:.15,color:violet,rows:2,power:.75}},'thread'),run=rings(s,bout,water,foam),hum=breath(s,{every:.6,color:violet,reach:6.8,power:.18});
  const shades=createShades();view.scene.add(shades.root);let shield=0,net=0,glow=.6,flash=0,weaving=.5,burst_=0;
  return {music:'miriam',
   event(id,v,list){
    switch(id){
     case 'windup':
      if(v==='shield')(cry.shield||cry.mask)?.call(cry);else speak(cry,v,times(bout,v,list[0]));s.windup(v,list);
      if(v==='lullaby'){chant(s,bout,list[0],v,violet);say(bout.lore?'sleepsonglight_':'sleepsong_')}
      if(v==='canal')say('canal_');return true;
     case 'ring':run(v);audio.play('splash');audio.play('ringwave');burst(.35);return true;
     case 'skin':{const {x,z}=v.foe;for(let i=0;i<2;i++)s.air.wave({x,z,r0:2.2,r1:.7,dur:.4+i*.15,color:violet,power:.7});say('shade_');return true}
     case 'clang':audio.play('threadcut');fx.burst('parry',.5);burst(.1);say('clangshade');return true;
     case 'cracked':{const {x,z}=v.foe;burst_=1;audio.play('threadcut');ctx.bank.play('guard_break');halt(.1);burst(.4);for(let i=0;i<3;i++)s.air.wave({x,z,r0:.3,r1:1.8+i*.7,dur:.22+i*.08,fade:.3,color:pale});say('shadebreak_');return true}
     case 'songbreak':cry.hush?.();audio.play('songbreak');burst(.3);if(!flash)say('songcut_');return true;
     case 'fork':{const {x,z}=bout.p;flash=.5;audio.play('threadcut');for(let i=0;i<3;i++)s.air.wave({x,z,r0:.3,r1:3+i*2,dur:.35+i*.14,fade:.3,color:i?violet:[1.4,1.05,.6],look:i?'thread':'light'});halt(.06);say('threadlight_');return true}
     case 'phase':glow=1.5;return false;
    }
   },
   update(dt,time){
    s.update(dt);flash=Math.max(0,flash-dt);view.blaze=Math.max(view.blaze||0,flash*.7);
    const f=bout.f,won=bout.over==='won',to=(a,b,k)=>a+(b-a)*(1-Math.exp(-dt*k)),sings=f.state==='lullaby'&&f.t<2.8;hum(dt,f,sings);
    // The sleeping shadows stand in front of her as long as light blows are lost on them.
    shield=to(shield,f.skin>0?1:0,f.skin>0?5:12);burst_=Math.max(0,burst_-dt*2.2);shades.update(dt,{x:f.x,z:f.z,yaw:f.yaw,k:shield,torn:burst_,time});
    // From the half on the great web hangs behind her, and it takes her weight.
    net=to(net,won?0:f.phase===2?1:0,won?1.2:1.6);bodies[0].web?.(net);world.net?.(net);
    glow=to(glow,won?.3:(f.phase===2?.85:.6)+(sings||f.state==='canal'?.3:0)+flash,3);world.glow?.(Math.min(1.2,glow));
    weaving=to(weaving,won?0:f.phase===2?1:.45,1.5);world.weave?.(weaving);
   },
   dispose(){s.dispose();shades.dispose();bodies[0].web?.(0);world.net?.(0)}};
 }
};
export const words=t=>({
 surge_:t('Eine Welle läuft über den Boden. Roll hindurch','A wave runs over the floor. Roll through it'),drag_:t('Er versinkt in seiner Pfütze. Achte auf das Wasser','He sinks into his own puddle. Watch the water'),
 cradle_:t('Ein Kinderlied, ganz nah am Ohr. Ein schwerer Schlag zerreißt es','A nursery song, close to your ear. A heavy blow tears it'),threadbreak_:t('Die Fäden reißen','The threads tear'),nightmare_:t('Ein Albtraum. Er kommt spät','A nightmare. It comes late'),weavephase:t('Das Gewebe atmet schneller','The weave breathes faster'),
 sleepsong_:t('Ihr Schlaflied. Ein schwerer Schlag unterbricht sie','Her lullaby. A heavy blow stops her'),sleepsonglight_:t('Ihr Schlaflied. Q: Halt die Laterne an ihre Fäden','Her lullaby. Q: hold the lantern to her threads'),songcut_:t('Das Lied bricht ab','The song breaks off'),threadlight_:t('Das Licht läuft die Fäden hinauf. Sie verliert den Takt','The light runs up the threads. She loses the beat'),
 canal_:t('Sie hebt den Kanal aus dem Boden. Roll durch die Welle','She lifts the canal out of the floor. Roll through the wave'),shade_:t('Schlafende Schatten stellen sich vor sie. Nur ein schwerer Schlag dringt durch','Sleeping shadows step in front of her. Only a heavy blow gets through'),clangshade:t('Die Schatten fangen den Schlag auf','The shadows catch the blow'),shadebreak_:t('Die Schatten zerfallen zu Fäden','The shadows fall apart into threads'),
 wrenphase:t('Sie hängt sich in das große Netz','She gives herself to the great web')
});
