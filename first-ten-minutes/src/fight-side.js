// How the two opponents of the side jobs look and sound in a fight. fight.js asks
// for styles[kind](fight), see fight4.js. words: lines for the fight display.
import {song,creature,times,speak,ramp} from './fight4.js';
const coal=[.5,.3,.2],ember=[1.5,.5,.1],amber=[1.05,.72,.26],fire=[1.6,.7,.16],white=[1.1,1.15,1.2];
export const styles={
 // The shift that never got its wages. Every word it says is a breath of soot.
 schlotgeist(ctx){
  const {bout,view,audio,fx,say,throats,burst,halt,voices}=ctx,cry=voices.foes(audio).gasghost();throats.push(cry);
  const s=song(ctx,{soot:{half:1,dur:.16,color:coal,power:.8,rows:2},ember:{color:ember,dur:.2,power:.7,rows:2,field:.4}});
  let heat=.3,told=0,named=0;
  return {music:'gas',
   event(id,v,list){
    switch(id){
     case 'windup':{const at=times(bout,v,list[0]);speak(cry,{choke:'breath',soot:'flicker',ember:'burst'}[v],at);s.windup(v,list);if(v==='ember')say('ember_');else if(v==='soot'&&told++<2)say('soot_');else if(v==='choke'&&named++%3===0)say('names_');return true}
     case 'salt':{const {x,z}=bout.f;say('sootsalt_');fx.burst('salt');cry.hurt();audio.play('candles');burst(.35);halt(.06);for(let i=0;i<3;i++)s.air.wave({x,z,r0:.3,r1:1.6+i*.7,dur:.24+i*.1,fade:.3,color:i?ember:white,power:.8});return true}
     case 'drained':say('coughing_');return true;
     case 'phase':heat=1.2;cry.phase();return false;
    }
   },
   pose:creature(ctx),
   update(dt){
    s.update(dt);const f=bout.f;heat+=((bout.over==='won'?0:f.state==='ember'?1:f.phase===2?.65:.35)-heat)*(1-Math.exp(-dt*3));
    if(f.state==='ember')view.blaze=Math.max(view.blaze||0,.22*heat);
   },
   dispose:()=>s.dispose()};
 },
 // The gas at the back valve. It stands between you and the man behind the pipes.
 kanalgeist(ctx){
  const {bout,world,view,audio,fx,say,throats,burst,halt,voices}=ctx,cry=voices.foes(audio).gasghost();throats.push(cry);
  const s=song(ctx,{burst:{color:amber,dur:.2,power:.5,field:.3}});let flash=0;
  return {music:'gas',
   event(id,v,list){
    switch(id){
     case 'windup':speak(cry,v,times(bout,v,list[0]));s.windup(v,list);if(bout.def.moves[v].fuel)say('fuel');return true;
     case 'ignite':{const {x,z}=bout.f;flash=1;audio.play('burst');fx.burst('impact',2.2);burst(.5);halt(.1);say('ignite_');cry.hurt(true);for(let i=0;i<3;i++)s.air.wave({x,z,r0:.3,r1:2.6+i*.8,dur:.24+i*.1,fade:.3,color:fire,power:.8});return true}
     case 'singed':say('singed_');fx.burst('hurt',1);return true;
     case 'nogas':say('nogas');return true;
     case 'phase':cry.phase();return false;
    }
   },
   pose:creature(ctx),
   update(dt){s.update(dt);flash=Math.max(0,flash-dt*2.4);if(flash)view.blaze=Math.max(view.blaze||0,flash);world.gas?.(bout.over==='won'?.7*(1-ramp(.4,3,bout.f.t)):.7)},
   dispose:()=>s.dispose()};
 }
};
export const words=t=>({
 names_:t('Er ruft Namen auf. Deiner ist der nächste','It calls the roll. Your name is next'),soot_:t('Drei Stöße Ruß. Halt den Atem an und weich aus','Three bursts of soot. Hold your breath and dodge'),coughing_:t('Der Ruß nimmt dir die Luft und die Nerven','The soot takes your breath and your nerve'),
 ember_:t('In ihm glimmt es auf. Raus aus dem Kreis','Embers wake inside it. Get out of the circle'),sootsalt_:t('Das Salz reißt den Ruß auf. Schlag zu','The salt tears the soot open. Strike now'),
 schlotgeistphase:t('Die ganze Schicht ruft durcheinander','The whole shift is shouting at once'),kanalgeistphase:t('Hinter ihm hustet jemand. Er wird unruhig','Somebody is coughing behind it. It grows restless')
});
