// How the opponents of case 9 look and sound in a fight. fight.js asks for
// styles[kind](fight), see fight5.js. words: lines for the fight display.
import {song,creature,times,speak,ramp} from './fight4.js';
const white=[1.15,1.2,1.35],teal=[.3,1.05,.95],gold=[1.35,1.05,.55],violet=[.62,.5,1.1],shade=[.2,.24,.42];
const voiceOf=(ctx,name,other)=>{const all=ctx.voices.foes(ctx.audio),cry=(all[name]||all[other])();ctx.throats.push(cry);return cry};
// A stolen voice fills the room around whoever uses it until it is cut off.
function chant(s,bout,f,k,color){
 const m=bout.def.moves[k],{from,radius}=m.song;let shut=0;
 s.air.field({reach:radius,color,look:'song',at:()=>{const on=f.state===k&&f.t<m.hits.at(-1)[1];if(!on)shut+=.12;if(shut>1)return null;return [f.x,f.z,0,(.05+.11*ramp(0,from,f.t)+.025*Math.sin(f.t*9))*(1-shut)]}});
}
const breath=(s,{every,color,reach,power=.2})=>{let wait=0;return (dt,f,on)=>{if(!on){wait=0;return}wait-=dt;if(wait<=0){wait=every;s.air.wave({x:f.x,z:f.z,r0:.4,r1:reach,dur:every*1.9,fade:.2,color,power,look:'song'})}}};
const toward=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-dt*k));
// The star over the dome: it brightens with every blow that gathers.
function sky(world){let k=.6;return {flare(n){k=Math.max(k,n)},step(dt,to){k=toward(k,to,2.4,dt);world.star?.(k)}}}
export const styles={
 // What dripped from the eyepiece. Its light is borrowed, and so is every voice.
 sternlicht(ctx){
  const {bout,audio,world,say,burst,fx}=ctx,cry=voiceOf(ctx,'starlight','gasghost'),s=song(ctx,{sparks:{half:.55,dur:.13,color:white,power:.6,rows:2},whip:{half:.42,dur:.15,color:teal,power:.8,rows:2},glare:{half:.62,dur:.24,color:white,rows:2,field:.6}},'light'),hum=breath(s,{every:.62,color:teal,reach:5.4}),over=sky(world);
  // Half beaten it draws itself together and throws its light out on all sides. That hurts nobody.
  const pose=creature(ctx,f=>f.state==='howl'&&!f.intro?{kind:'unrest',wind:ramp(0,.6,f.t)*(1-ramp(1.3,1.85,f.t)),strike:ramp(.66,.76,f.t)*(1-ramp(1.05,1.6,f.t)),beat:0}:null);let told=0,flash=0,late=0;
  return {
   event(id,v,list){
    switch(id){
     case 'windup':speak(cry,v,times(bout,v,list[0]));s.windup(v,list);if(v==='voice'){chant(s,bout,list[0],v,teal);say('varenne_')}if(v==='glare'){over.flare(1);if(told++<2)say('glare_')}return true;
     case 'songbreak':cry.hush?.();audio.play('songbreak');fx.burst('parry',1.2);burst(.3);say('voicebreak_');return true;
     case 'phase':over.flare(1.2);return false;
    }
   },
   pose(dt,time,f,body,m){body.root.position.set(f.x,.006,f.z);body.root.rotation.y=f.yaw;return pose(dt,time,f,body,m)},
   update(dt){
    s.update(dt);const f=bout.f,k=f.state,passed=at=>f.t>=at&&late<at;if(f.t<late)late=0;
    if(k==='glare'&&passed(bout.def.moves.glare.hits[0][0]))flash=.8;
    if(k==='howl'&&!f.intro&&passed(.68)){flash=.6;burst(.35);for(let i=0;i<3;i++)s.air.wave({x:f.x,z:f.z,r0:.4,r1:2.4+i*1.3,dur:.4+i*.16,fade:.35,color:i%2?teal:white,power:.45})}
    late=f.t;flash=Math.max(0,flash-dt*1.6);ctx.view.blaze=Math.max(ctx.view.blaze||0,flash*.7);
    hum(dt,f,k==='voice'&&f.t<2.5);over.step(dt,bout.over==='won'?.5:k==='glare'?1:.65);
   },
   dispose:()=>s.dispose()};
 },
 // Professor Starling with his burning glass. He is an old man, and he enjoys this.
 starling(ctx){
  const {bout,bodies,audio,world,say,burst,halt,fx,view}=ctx,cry=voiceOf(ctx,'starling','miriam'),s=song(ctx,{lens:{half:.42,dur:.12,color:gold,power:.7},rain:{half:.55,dur:.13,color:white,rows:2,power:.65},harvest:{half:.4,dur:.3,color:teal,field:.5},star:{half:.62,dur:.24,color:white,rows:2,field:.6}},'light'),hum=breath(s,{every:.6,color:violet,reach:6.8,power:.18}),over=sky(world);
  let flash=0,told=0;
  return {music:'miriam',
   event(id,v,list){
    switch(id){
     case 'windup':
      if(v==='shadow')cry.shadow?.();else speak(cry,v,times(bout,v,list[0]));s.windup(v,list);
      if(v==='voice'){chant(s,bout,list[0],v,violet);say(bout.lore?'eliasname_':'elias_')}
      if(v==='harvest')say('harvest_');if(v==='star'){over.flare(1.1);if(told++<2)say('star_')}return true;
     case 'healed':{const {x,z}=v.foe;for(let i=0;i<3;i++)s.air.wave({x,z,r0:2.6-.5*i,r1:.3,dur:.4+i*.12,fade:.15,color:teal,power:.7});return true}
     case 'skin':{const {x,z}=v.foe;for(let i=0;i<2;i++)s.air.wave({x,z,r0:2.2,r1:.6,dur:.4+i*.15,color:shade,power:.9,look:'dust'});say('cloak_');return true}
     case 'clang':fx.burst('parry',.4);audio.play('songbreak');burst(.1);say('clangcloak');return true;
     case 'cracked':{const {x,z}=v.foe;ctx.bank.play('guard_break');halt(.1);burst(.4);for(let i=0;i<3;i++)s.air.wave({x,z,r0:.3,r1:1.8+i*.7,dur:.22+i*.08,fade:.3,color:i?shade:white,look:i?'dust':'light'});say('cloakbreak_');return true}
     case 'songbreak':cry.hush?.();audio.play('songbreak');burst(.3);if(!flash)say('voicebreak_');return true;
     case 'fork':{const {x,z}=bout.f;flash=.5;audio.play('starname');for(let i=0;i<3;i++)s.air.wave({x,z,r0:.3,r1:3+i*2,dur:.35+i*.14,fade:.3,color:i?teal:white});halt(.06);say('named_');return true}
     case 'phase':over.flare(1.3);return false;
    }
   },
   update(dt){
    s.update(dt);flash=Math.max(0,flash-dt);view.blaze=Math.max(view.blaze||0,flash*.7);const f=bout.f;hum(dt,f,f.state==='voice'&&f.t<2.7);
    bodies[0].cloak?.(f.skin>0?1:0,dt);over.step(dt,bout.over==='won'?.4:f.state==='star'||f.state==='harvest'?1:.7);
   },
   dispose(){s.dispose();bodies[0].cloak?.(0,9)}};
 },
 // Sequence 4. Every blow can be parried. Five names can be called.
 halbgott(ctx){
  const {bout,bodies,audio,world,say,burst,halt,fx,view}=ctx,cry=voiceOf(ctx,'halbgott','miriam'),s=song(ctx,{hand:{half:.5,dur:.12,color:gold,power:.9,rows:2},rain:{half:.55,dur:.13,color:white,rows:2,power:.8},burn:{half:.32,dur:.14,color:gold,rows:2,power:.9,look:'fire'},star:{half:.66,dur:.26,color:white,rows:2,field:.75}},'light'),over=sky(world);
  const names=['elias2_','varenne2_','ashcombe_','molly_','benji_'];let flash=0,told=0;bodies[0].lights?.(5);world.lights?.(0);
  return {music:'halbgott',
   event(id,v,list){
    switch(id){
     case 'windup':speak(cry,v,times(bout,v,list[0]));s.windup(v,list);if(v==='star'){over.flare(1.3);say('fall_')}else if(!told++)say(bout.lore?'call_':'parryall_');return true;
     case 'name':{const {x,z}=bout.f;flash=.7;audio.play('starname');bodies[0].lights?.(5-v);world.free?.([x,1.7,z]);for(let i=0;i<4;i++)s.air.wave({x,z,r0:.3,r1:3+i*2,dur:.35+i*.14,fade:.3,color:i%2?teal:white});halt(.12);burst(.35);say(names[v-1]);return true}
     case 'phase':over.flare(1.5);burst(.5);return false;
     case 'won':audio.play('starfade');return false;
    }
   },
   update(dt){
    s.update(dt);flash=Math.max(0,flash-dt);view.blaze=Math.max(view.blaze||0,flash*.8);const f=bout.f;
    over.step(dt,bout.over==='won'?.35:f.state==='star'?1.3:f.phase===2?1:.85);
   },
   dispose(){s.dispose();bodies[0].lights?.(5)}};
 }
};
export const words=t=>({
 varenne_:t('Es singt mit Madame Varennes Stimme. Ein schwerer Schlag zerreißt sie','It sings with Madame Varenne’s voice. A heavy blow tears it'),voicebreak_:t('Die gestohlene Stimme bricht ab','The stolen voice breaks off'),glare_:t('Es sammelt sein Licht. Der Schlag kommt spät','It gathers its light. The blow comes late'),sternlichtphase:t('Das Licht wird unruhig','The light grows restless'),
 elias_:t('„Hilf mir“, sagt er mit Elias’ Stimme. Ein schwerer Schlag unterbricht ihn','“Help me,” he says in Elias’s voice. A heavy blow stops him'),eliasname_:t('Er spricht mit Elias’ Stimme. Q: Ruf Elias beim Namen','He speaks in Elias’s voice. Q: call Elias by name'),named_:t('Die Stimme gehört ihm nicht. Er stockt','The voice is not his. He falters'),
 harvest_:t('Er erntet. Triff ihn, bevor er trinkt','He is harvesting. Hit him before he drinks'),star_:t('Ein Stern fällt. Er kommt spät','A star falls. It comes late'),cloak_:t('Ein fremder Schatten legt sich um ihn. Nur ein schwerer Schlag dringt durch','Somebody else’s shadow wraps round him. Only a heavy blow gets through'),
 clangcloak:t('Der Schatten fängt den Schlag auf','The shadow catches the blow'),cloakbreak_:t('Der Schatten reißt sich los','The shadow tears itself free'),starlingphase:t('Er lacht. Der Stern sinkt','He laughs. The star sinks lower'),
 parryall_:t('Pariere mit F. Einmal daneben, und es ist fast vorbei','Parry with F. Miss one, and it is nearly over'),call_:t('Q: Ruf die Lichter beim Namen. Fünfmal','Q: call the lights by name. Five times'),fall_:t('Er holt den Stern herunter. Warte. Warte','He pulls down the star. Wait. Wait'),
 elias2_:t('„Elias.“ Ein Licht löst sich von ihm','“Elias.” A light breaks away from him'),varenne2_:t('„Odile Varenne.“ Das zweite Licht löst sich','“Odile Varenne.” The second light breaks away'),ashcombe_:t('„Lady Ashcombe.“ Das dritte Licht löst sich','“Lady Ashcombe.” The third light breaks away'),molly_:t('„Molly.“ Das vierte Licht löst sich','“Molly.” The fourth light breaks away'),benji_:t('„Benji.“ Das letzte Licht löst sich. Vor dir steht ein alter Mann','“Benji.” The last light breaks away. An old man stands before you'),
 halbgottphase:t('Er lächelt nicht mehr','He is no longer smiling')
});
