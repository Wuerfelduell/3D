// How the opponents of case 5 look and sound in a fight. fight.js asks for
// styles[kind](fight), which returns any of: event(id, value, foes) before the
// common sounds (true: nothing more to do), pose(dt, time, foe, actor) instead of the common
// movement, update(dt, time), dispose(). words: lines for the fight display.
import {song,creature,times,speak,ramp} from './fight4.js';
const teal=[.16,.95,.85],deep=[.08,.55,.6],white=[.75,1.15,1.1],amber=[1.05,.72,.26],bronze=[1.15,.66,.25];
// A held note fills the room around its singer until it is cut off.
function chant(s,bout,f,k,color){
 const m=bout.def.moves[k],{from,radius}=m.song;let shut=0;
 s.air.field({reach:radius,color,at:()=>{const on=f.state===k&&f.t<m.hits.at(-1)[1];if(!on)shut+=.12;if(shut>1)return null;return [f.x,f.z,0,(.05+.11*ramp(0,from,f.t)+.025*Math.sin(f.t*9))*(1-shut)]}});
}
// Rings run over the floor exactly as fast as the rules say.
function rings(s,bout,color){
 const out=new Set();
 return r=>{if(out.has(r))return;out.add(r);for(const lag of [0,.35])s.air.follow({color,at:()=>{if(!bout.rings.includes(r)&&r.r>=r.max-.05)return null;const q=Math.max(.05,r.r-lag);return [r.x,r.z,0,(lag?.3:.85)*(1-ramp(r.max*.75,r.max,r.r))*(r.done?.55:1),q]}})};
}
const voiceOf=(ctx,name)=>{const all=ctx.voices.foes(ctx.audio),cry=all[name]();ctx.throats.push(cry);return cry};
export const styles={
 // The warder holds one note, and it eats at you until somebody cuts it off.
 guard(ctx){
  const {bout,audio,say,burst,fx}=ctx,cry=voiceOf(ctx,'warder'),s=song(ctx,{note:{color:teal,dur:.22,rows:2,power:.8},forte:{half:.42,dur:.26,color:amber,rows:2,field:.45}});
  let waves=0;
  return {
   event(id,v,list){
    switch(id){
     case 'windup':speak(cry,v,times(bout,v,list[0]));s.windup(v,list);if(v==='note'){waves=0;chant(s,bout,list[0],'note',teal);say('note_')}return true;
     case 'songbreak':cry.hush();audio.play('songbreak');fx.burst('parry',1.2);burst(.3);say('songbreak_');return true;
    }
   },
   update(dt){
    s.update(dt);const f=bout.f;
    if(f.state==='note'&&f.t<2.4){waves-=dt;if(waves<=0){waves=.5;s.air.wave({x:f.x,z:f.z,r0:.4,r1:5.4,dur:.9,fade:.2,color:teal,power:.2})}}
   },dispose:()=>s.dispose()};
 },
 // The Voice Eater. In its silence everything else is quiet too.
 eater(ctx){
  const {bout,audio,view,say,burst}=ctx,cry=voiceOf(ctx,'eater'),s=song(ctx,{whisper:{half:.55,dur:.16,color:teal,power:.5,rows:2},swallow:{half:.4,dur:.2,color:deep,field:.6},silence:{half:.42,dur:.2,color:white,field:.5}});
  let gone=0;
  const pose=creature(ctx,f=>({hide:gone}));
  return {
   event(id,v,list){
    switch(id){
     case 'windup':speak(cry,v,times(bout,v,list[0]));s.windup(v,list);if(v==='silence')say('silence_');return true;
     case 'vanish':for(let i=0;i<2;i++)s.air.wave({x:bout.f.x,z:bout.f.z,r0:1.8,r1:.2,dur:.3+i*.1,fade:.1,color:deep,look:'dust'});return true;
     case 'return':s.air.wave({x:bout.f.x,z:bout.f.z,r0:.2,r1:1.9,dur:.3,color:teal,power:.8,look:'dust'});burst(.12);return true;
    }
   },
   pose(dt,time,f,body,m){gone+=((f.hidden?1:0)-gone)*(1-Math.exp(-dt*16));f.stride=0;body.root.position.set(f.x,.006,f.z);body.root.rotation.y=f.yaw;return pose(dt,time,f,body,m)},
   update(dt){s.update(dt);view.dim=1-.45*gone},dispose(){s.dispose();view.dim=1}};
 },
 // Bronze. It hardens, cracks, and every stroke goes on ringing over the floor.
 angel(ctx){
  const {bout,audio,world,say,burst,halt,fx}=ctx,cry=voiceOf(ctx,'angel'),s=song(ctx,{bell:{half:.6,dur:.16,color:bronze,power:.6,look:'wind'},fall:{half:.65,dur:.2,color:amber,rows:2,field:.6,look:'dust'}}),run=rings(s,bout,bronze);
  let skin=0,told=0,glow=.5;
  const pose=creature(ctx,()=>({skin}));
  return {music:'angel',
   event(id,v,list){
    switch(id){
     case 'windup':if(v==='skin')cry.skin();else speak(cry,v,times(bout,v,list[0]));s.windup(v,list);if(v==='echo'&&told++<2)say('echo_');return true;
     case 'ring':run(v);audio.play('ringwave');glow=1;burst(.12);return true;
     case 'skin':{const {x,z}=v.foe;s.air.wave({x,z,r0:1.6,r1:.4,dur:.35,color:bronze,look:'light'});say('skin_');return true}
     case 'clang':audio.play('bronzeclang');fx.burst('parry',.8);burst(.16);say('clangskin');return true;
     case 'cracked':{const {x,z}=v.foe;audio.play('bronzeclang');ctx.bank.play('guard_break');halt(.1);burst(.4);for(let i=0;i<3;i++)s.air.wave({x,z,r0:.3,r1:1.8+i*.7,dur:.22+i*.08,fade:.3,color:amber,look:'dust'});say('skinbreak_');return true}
    }
   },
   pose(dt,time,f,body,m){skin+=((f.skin>0?1:0)-skin)*(1-Math.exp(-dt*(f.skin>0?5:16)));body.root.position.set(f.x,.006,f.z);body.root.rotation.y=f.yaw;return pose(dt,time,f,body,m)},
   update(dt){s.update(dt);glow=Math.max(.45,glow-dt*.6);world.eye?.(glow)},dispose:()=>s.dispose()};
 },
 // Miriam conducts seven stolen voices, and later the bell itself.
 miriam(ctx){
  const {bout,audio,world,say,burst,halt,fx,view}=ctx,cry=voiceOf(ctx,'miriam'),s=song(ctx,{voices:{half:.6,dur:.24,color:teal,rows:2,power:.8},lullaby:{color:teal,dur:.3,rows:2},baton:{half:.5,dur:.12,color:white,power:.3,look:'wind'}}),run=rings(s,bout,white);
  let sway=0,glow=.6,pulse=0,flash=0;
  return {music:'miriam',
   event(id,v,list){
    switch(id){
     case 'windup':
      if(v==='mask')cry.mask();else speak(cry,v,times(bout,v,list[0]));s.windup(v,list);
      if(v==='lullaby'){pulse=0;chant(s,bout,list[0],'lullaby',teal);say(bout.lore?'lullabyfork_':'lullaby_')}
      if(v==='toll')say('toll_');if(v==='mask')say('mask_');return true;
     case 'ring':run(v);audio.play('ringwave');sway=1;burst(.35);return true;
     case 'songbreak':cry.hush();audio.play('songbreak');burst(.3);if(!flash)say('songbreak_');return true;
     case 'fork':{const {x,z}=bout.p;flash=.5;audio.play('fork');for(let i=0;i<3;i++)s.air.wave({x,z,r0:.3,r1:3+i*2,dur:.35+i*.14,fade:.3,color:i?teal:white,look:i?'song':'light'});halt(.06);say('fork_');return true}
     case 'healed':{const {x,z}=v.foe;s.air.wave({x,z,r0:2.6,r1:.3,dur:.45,color:white});say('healed_');return true}
     case 'maskbreak':cry.hurt(true);fx.burst('impact',1.4);burst(.3);say('maskbreak_');return true;
     case 'phase':glow=1.2;sway=.7;return false;
    }
   },
   update(dt){
    s.update(dt);flash=Math.max(0,flash-dt);view.blaze=Math.max(view.blaze||0,flash*.7);
    const f=bout.f;if(f.state==='lullaby'&&f.t<2.8){pulse-=dt;if(pulse<=0){pulse=.75;s.air.wave({x:f.x,z:f.z,r0:.4,r1:6.8,dur:1.4,fade:.25,color:teal,power:.18})}}
    // The bell gathers before it strikes.
    const gather=f.state==='toll'?ramp(.4,2.2,f.t):0;sway=Math.max(gather,sway-dt*.28);glow+=((bout.over==='won'?.15:f.phase===2?1:.6)+.6*gather-glow)*(1-Math.exp(-dt*3));world.ring?.(sway);world.eye?.(glow);
   },
   dispose(){s.dispose();world.ring?.(0)}};
 }
};
export const words=t=>({
 note_:t('Der gehaltene Ton. Ein schwerer Schlag bricht ihn ab','The held note. A heavy blow cuts it off'),songbreak_:t('Der Ton bricht ab','The note breaks off'),guardphase:t('Er holt Luft, tiefer als zuvor','He draws a deeper breath'),
 silence_:t('Es wird ganz still','Everything goes silent'),eaterphase:t('Der Mund spricht mit vielen Stimmen','The mouth speaks with many voices'),
 echo_:t('Nachklang. Roll durch die Ringe','The echo. Roll through the rings'),skin_:t('Die Bronze wird hart. Nur ein schwerer Schlag dringt durch','The bronze hardens. Only a heavy blow gets through'),clangskin:t('Der Schlag prallt ab','The blow glances off'),skinbreak_:t('Die Bronzehaut springt auf','The bronze skin cracks open'),angelphase:t('Der Engel erinnert sich, wie man fliegt','The angel remembers how to fly'),
 lullaby_:t('Ihr Wiegenlied. Ein schwerer Schlag unterbricht sie','Her lullaby. A heavy blow stops her'),lullabyfork_:t('Ihr Wiegenlied. Q: Schlag Hetties Stimmgabel an','Her lullaby. Q: strike Hettie’s tuning fork'),fork_:t('Der falsche Ton fährt ins Metall','The false note runs into the metal'),
 toll_:t('Sie hebt den Stab zur Glocke. Roll durch die Welle','She raises her baton to the bell. Roll through the wave'),mask_:t('Ihr Gesicht verschwimmt. Triff sie, bevor sie heilt','Her face blurs. Hit her before she heals'),healed_:t('Sie trägt ein fremdes Gesicht und atmet auf','She wears a stranger’s face and breathes again'),maskbreak_:t('Das fremde Gesicht zerspringt','The stranger’s face shatters'),
 miriamphase:t('Miriam und die Glocke sind eins','Miriam and the bell are one')
});
