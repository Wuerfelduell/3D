// How the opponents of case 6 look and sound in a fight. fight.js asks for
// styles[kind](fight), which returns any of: event(id, value, foes) before the
// common sounds (true: nothing more to do), pose(dt, time, foe, actor) instead of the common
// movement, update(dt, time), dispose(). words: lines for the fight display.
import {song,creature,times,speak,ramp} from './fight4.js';
const cold=[.34,.42,.8],white=[1.35,1.35,1.2],silver=[.75,.95,1.1],acid=[.55,1.05,.75],violet=[.62,.36,1.15],pale=[.95,.9,1.25];
const mute=()=>{},silent=new Proxy({},{get:()=>mute});
const voiceOf=(ctx,name)=>{const cry=ctx.voices.foes(ctx.audio)[name]?.()||silent;ctx.throats.push(cry);return cry};
export const styles={
 // The shadow without its owner. It lies down, runs along the floor to your feet and
 // gets up behind you: whoever keeps looking at the floor knows from where.
 abzug(ctx){
  const {bout,audio,bodies,say,burst,fx}=ctx,cry=voiceOf(ctx,'abzug'),s=song(ctx,{grip:{half:.5,dur:.16,color:cold,power:.4},floor:{half:.45,dur:.2,color:cold,field:.6}},'dust');
  let sunk=0,from=null,feet=null,told=0;
  return {music:'abzug',
   event(id,v,list){
    switch(id){
     case 'windup':speak(cry,v,times(bout,v,list[0]));s.windup(v,list);if(v==='floor'&&told++<3)say('floor_');return true;
     case 'vanish':from={x:bout.f.x,z:bout.f.z};feet={x:bout.p.x,z:bout.p.z};s.air.wave({...from,r0:1.5,r1:.3,dur:.25,color:cold,power:.6});return true;
     case 'return':{const {x,z}=bout.f;s.air.wave({x,z,r0:.2,r1:1.7,dur:.3,color:cold});burst(.14);return true}
    }
   },
   pose(dt,time,f,actor){
    const m=bout.def.moves.floor,[g,b]=m.vanish,flat=f.state==='floor'?ramp(g-.3,g,f.t)*(1-ramp(b-.12,b+.3,f.t)):0;sunk+=(flat-sunk)*(1-Math.exp(-dt*26));
    if(f.hidden&&from){
     // First to where you stood, then on to where it rises.
     const mid=g+.3,u=f.t<mid?(f.t-g)/(mid-g):(f.t-mid)/(b-mid),A=f.t<mid?from:feet,B=f.t<mid?feet:f;actor.root.position.set(A.x+(B.x-A.x)*u,.006,A.z+(B.z-A.z)*u);actor.root.rotation.y=Math.atan2(B.x-A.x,B.z-A.z);
    }
    actor.sink?.(bout.over==='won'?ramp(.2,1.6,f.t):sunk);if(bout.over==='won')actor.fade?.(1-ramp(1.5,3.1,f.t));
   },
   update(dt){s.update(dt)},dispose(){s.dispose();bodies[0].sink?.(0);bodies[0].fade?.(1)}};
 },
 // The negative. Its flash is loud and bright, and it costs composure; covered eyes keep it.
 negativ(ctx){
  const {bout,audio,bodies,view,say,burst}=ctx,cry=voiceOf(ctx,'negativ'),s=song(ctx,{flash:{color:white,dur:.14,rows:2,field:.55},over:{half:.42,dur:.2,color:white,field:.5,look:'wind'}},'light');
  let light=0,due=0,gone=0,told=0;
  return {music:'negativ',
   event(id,v,list){
    switch(id){
     case 'windup':speak(cry,v,times(bout,v,list[0]));s.windup(v,list);if(v==='flash'){due=1;if(told++<3)say('flash_')}return true;
     case 'drained':say('drained_');return true;
    }
   },
   update(dt){
    s.update(dt);const f=bout.f;light=Math.max(0,light-dt*2.6);
    if(f.state!=='flash')due=0;else if(due&&f.t>=bout.def.moves.flash.hits[0][0]-.03){due=0;light=.75;burst(.2)}
    view.blaze=Math.max(view.blaze||0,light);
    // After the flash it is overexposed itself, and hard to make out for a moment.
    gone+=((bout.over==='won'?1:f.state==='flash'&&f.t>1.4&&f.t<2.1?.35:0)-gone)*(1-Math.exp(-dt*(bout.over==='won'?1.1:9)));bodies[0].fade?.(1-gone);
   },
   dispose(){s.dispose();bodies[0].fade?.(1)}};
 },
 // Silver that has seen too many faces.
 slime(ctx){
  const {bout,audio,say,burst}=ctx,cry=voiceOf(ctx,'slime'),s=song(ctx,{splash:{half:.55,dur:.16,color:silver,power:.6},acid:{half:.4,dur:.2,color:acid,rows:2,field:.55}},'water'),out=new Set();
  let told=0;const pose=creature(ctx);
  return {music:'slime',
   event(id,v,list){
    switch(id){
     case 'windup':speak(cry,v,times(bout,v,list[0]));s.windup(v,list);if(v==='wave'&&told++<2)say('wave_');return true;
     case 'ring':{const r=v,{max}=r;if(out.has(r))return true;out.add(r);for(const lag of [0,.35])s.air.follow({color:silver,at:()=>{if(!bout.rings.includes(r)&&r.r>=max-.05)return null;return [r.x,r.z,0,(lag?.3:.85)*(1-ramp(max*.75,max,r.r))*(r.done?.55:1),Math.max(.05,r.r-lag)]}});burst(.2);return true}
     case 'acid':say('acid_');return true;
    }
   },
   pose(dt,time,f,body,m){f.stride=0;return pose(dt,time,f,body,m)},
   update(dt){s.update(dt)},dispose:()=>s.dispose()};
 },
 // Lucan Mews. He goes in and out of the mirrors, and whoever knows why breaks them.
 guest(ctx){
  const {bout,audio,world,bodies,view,say,burst,halt,fx,lore}=ctx,cry=voiceOf(ctx,'guest'),s=song(ctx,{twelve:{half:.5,dur:.16,color:violet,power:.6},powder:{color:white,dur:.14,rows:2,field:.55,look:'light'},fall:{half:.45,dur:.2,color:violet,field:.55}},'dust');
  const glass=world.mirrors||[],whole=new Set(glass.keys());let stir=.35,light=0,due=0,drink=0;const told={};
  const once=(k,n=3)=>{if((told[k]=(told[k]||0)+1)<=n)say(k)};
  const nearest=o=>{let best=-1,q=1e9;for(const i of whole){const d=Math.hypot(glass[i].x-o.x,glass[i].z-o.z);if(d<q){q=d;best=i}}return best};
  return {music:'guest',
   event(id,v,list){
    const f=bout.f,{x,z}=f;
    switch(id){
     case 'windup':speak(cry,v,times(bout,v,list[0]));s.windup(v,list);
      if(v==='powder')due=1;if(v==='borrow'){drink=0;once(lore?'borrowq_':'borrow_',4)}if(v==='fall')once(lore?'fallq_':'fall_',4);return true;
     case 'vanish':for(let i=0;i<2;i++)s.air.wave({x,z,r0:1.6,r1:.15,dur:.28+i*.1,fade:.1,color:violet});return true;
     case 'return':s.air.wave({x,z,r0:.2,r1:1.9,dur:.3,color:pale,power:.8});burst(.14);return true;
     case 'glass':{
      const i=nearest(v.inside?f:bout.p);if(i>=0){whole.delete(i);world.smash?.(i);const g=glass[i];s.air.wave({x:g.x,z:g.z,r0:.2,r1:2.4,dur:.3,fade:.3,color:pale,look:'light'})}
      audio.play('mirror_smash');burst(v.inside?.45:.3);halt(v.inside?.1:.04);if(!v.inside)say('glass_');return true}
     case 'thrown':cry.hurt(true);fx.burst('impact',1.5);for(let i=0;i<3;i++)s.air.wave({x,z,r0:.3,r1:1.8+i*.7,dur:.24+i*.1,fade:.3,color:i?violet:pale});say('thrown_');return true;
     case 'drained':say('drained_');return true;
     case 'healed':s.air.wave({x,z,r0:2.6,r1:.3,dur:.45,color:violet});say('borrowed_');return true;
     case 'maskbreak':cry.hurt(true);fx.burst('impact',1.4);burst(.3);say('torn_');return true;
     case 'phase':stir=1;return false;
    }
   },
   pose(dt,time,f,actor){actor.root.visible=!f.hidden},
   update(dt){
    s.update(dt);const f=bout.f;light=Math.max(0,light-dt*2.6);
    if(f.state!=='powder')due=0;else if(due&&f.t>=1.27){due=0;light=.7;burst(.2)}
    view.blaze=Math.max(view.blaze||0,light);
    // He draws the shadows out of the mirrors: they run to him over the floor.
    if(f.state==='borrow'&&f.t<1.7){drink-=dt;if(drink<=0){drink=.36;s.air.wave({x:f.x,z:f.z,r0:3.4,r1:.3,dur:.5,fade:.12,color:violet,power:.5})}}
    const want=bout.over==='won'?.1:f.hidden||f.state==='borrow'?1:f.phase===2?.75:.4;stir+=(want-stir)*(1-Math.exp(-dt*4));world.glass?.(stir);
   },
   dispose(){s.dispose();bodies[0].root.visible=true}};
 }
};
export const words=t=>({
 floor_:t('Er legt sich auf den Boden. Achte auf den Schatten','It lies down on the floor. Watch the shadow'),abzugphase:'',
 flash_:t('Blitzlicht. Ausweichen oder Augen schützen (F)','Flash. Dodge it or cover your eyes (F)'),drained_:t('Das Licht frisst an deinen Nerven','The light eats at your composure'),
 wave_:t('Eine Silberwelle. Roll hindurch','A wave of silver. Roll through it'),acid_:t('Silberätze. Ein Verband stoppt das Brennen','Silver acid. A bandage stops the burning'),
 borrow_:t('Er leiht sich einen Körper. Triff ihn, bevor er heilt','He borrows a body. Hit him before he heals'),borrowq_:t('Er leiht sich einen Körper. Q: zerschlag den Spiegel','He borrows a body. Q: smash the mirror'),
 borrowed_:t('Ein fremder Schatten schließt seine Wunden','A stranger’s shadow closes his wounds'),torn_:t('Der geborgte Schatten reißt','The borrowed shadow tears'),
 fall_:t('Er geht in den Spiegel. Er kommt spät','He steps into the mirror. He will be late'),fallq_:t('Er geht in den Spiegel. Q: zerschlag ihn','He steps into the mirror. Q: smash it'),
 glass_:t('Der Spiegel zerspringt. Splitter blenden ihn','The mirror shatters. Splinters blind him'),thrown_:t('Aus dem Glas geworfen. Schlag zu','Thrown out of the glass. Strike now'),
 guestphase:t('Zwölf Schatten stehen hinter ihm auf','Twelve shadows rise behind him')
});
