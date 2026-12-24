// How the two opponents of the side jobs look and sound in a fight. fight.js asks
// for styles[kind](fight), see fight4.js. words: lines for the fight display.
import {song,creature,times,speak,ramp} from './fight4.js';
import {crewSide} from './plans-side.js';
const coal=[.5,.3,.2],ember=[1.5,.5,.1],amber=[1.05,.72,.26],fire=[1.6,.7,.16],white=[1.1,1.15,1.2],venom=[.42,1.1,.3],brine=[.5,.8,1];
// Three people of the street, each with a throat of their own. n: how high, size: how wide.
function throat(ctx,{n,size=1,rough=.3,laugh=[4,2,3,0]}){
 const {voices,audio}=ctx,voice=voices.choir(audio),V=.15;let going=[];
 const keep=h=>{going.push(...[h].flat().filter(Boolean))},hush=()=>{for(const h of going)h.stop?.(.04);going=[]};
 const sing=(k,length,v,o={})=>keep(voice.sing(n+k,length,V*v,{size,crowd:1,breath:.12,...o})),hit=(name,l,o)=>keep(audio.sample(name,l,{echo:.4,...o}));
 const list=t=>Array.isArray(t)?t:[t];
 const me={hush,
  grunt(at,k=2,v=1){sing(k,.2,v,{mouth:'eh',delay:Math.max(0,at-.06),slide:-5,rise:.015,rough})},
  // Every blow: a breath drawn for as long as the wind-up lasts, then the voice.
  blow(t,{rate=1,heavy=false,rise=3}={}){hush();let from=0;list(t).forEach((at,i)=>{audio.brush(1100+200*i,Math.max(.12,(at-from)*.7),.16,from+.04,.7);me.grunt(at,rise+i*2,heavy?1.3:1);hit(heavy?'swing_heavy':'swing',heavy?-23:-25,{delay:Math.max(0,at-.12),rate});from=at})},
  chuckle(delay=0){laugh.forEach((k,i)=>sing(k+5,.13,.7,{mouth:'ah',delay:delay+i*.16,slide:-2,rise:.012,rough:.15}))},
  hurt(heavy){hush();sing(heavy?1:4,heavy?.4:.24,1.1,{mouth:'eh',slide:-6,rise:.015,rough:.45})},
  stagger(){hush();sing(0,.75,1.1,{mouth:'oh',slide:-9,rise:.02,rough:.35})},
  pant(){hush();for(let i=0;i<4;i++){audio.brush(1500,.26,.5-.08*i,.1+i*.42,.8);audio.brush(800,.2,.36-.06*i,.31+i*.42,.8)}},
  phase(){hush();sing(7,.5,1.2,{mouth:'ah',slide:-3,rise:.03,rough:.4});me.chuckle(.6)},
  down(){hush();sing(0,1.3,1,{mouth:'oh',slide:-10,rise:.03,fall:.7,rough:.3});audio.sample('hit_heavy',-28,{delay:.7,rate:.85,echo:.5})}
 };
 ctx.throats.push(me);return me;
}
const glass=(audio,l=1,delay=0)=>{for(let i=0;i<9;i++){const d=delay+(i<3?i*.02:.05+Math.random()*.4);audio.brush(3200+3400*Math.random(),.1,.26*l*(1-(d-delay)*1.4),d,1.3);audio.tone(1900+3000*Math.random(),.026*l,.3,d,'triangle',.001,.97)}};
const gulp=(audio,at)=>{for(let i=0;i<3;i++){audio.tone(190-20*i,.09,.13,Math.max(0,at-.55+i*.2),'sine',.02,.6);audio.brush(420,.1,.14,Math.max(0,at-.5+i*.2),.7)}};
const wood=(audio,delay=0)=>{audio.sample('schloss_brecheisen',-23,{delay,echo:.6});audio.sample('hit_heavy',-22,{delay,rate:.8,echo:.6});audio.brush(520,.3,.3,delay,.7)};
// Things in the air: they turn, a mark on the ground shows where they will land.
function flight(ctx,s,{from,high,color,dust=color,land}){
 const {bout,world}=ctx,all=world.thrown||[],up=new Map();
 return {
  start(q){
   const mesh=all.find(m=>!m.visible),[x,y,z]=from(q);if(mesh){mesh.visible=true;up.set(q,{mesh,x,y,z})}
   s.air.field({reach:q.radius,color,at:()=>q.t<q.flight&&!bout.over?[q.x,q.z,0,.34+.6*q.t/q.flight]:null});
  },
  stop(q){const o=up.get(q);if(o){o.mesh.visible=false;up.delete(q)}for(let i=0;i<3;i++)s.air.wave({x:q.x,z:q.z,r0:.2,r1:q.radius*(1+.22*i),dur:.16+i*.08,fade:.25,color:dust,power:.8-i*.2,look:'dust'});land(q)},
  update(){for(const [q,{mesh,x,y,z}] of up){const u=Math.min(1,q.t/q.flight);mesh.position.set(x+(q.x-x)*u,y+(.15-y)*u+high*4*u*(1-u),z+(q.z-z)*u);mesh.rotation.set(u*9,q.n*1.7+u*2,u*5)}},
  dispose(){for(const {mesh} of up.values())mesh.visible=false;up.clear()}
 };
}
// The two who throw from the barge. scene-side.js reads how far each one is with it.
const swings=(world,bout)=>{const f=bout.f,m=bout.moveOf(f);world.toss=crewSide.map((_,i)=>{if(!m?.lob||f.state!=='whistle')return 0;const go=m.hits[i][0]-m.lob.flight;return Math.max(0,Math.min(1,(f.t-go+.55)/1.05))})};

export const styles={
 // The shift that never got its wages. Every word it says is a breath of soot.
 schlotgeist(ctx){
  const {bout,world,view,audio,fx,say,throats,burst,halt,voices}=ctx,cry=voices.foes(audio).gasghost();throats.push(cry);world.soot?.hide();
  const s=song(ctx,{soot:{half:1,dur:.16,color:coal,power:.8,rows:2},ember:{color:ember,dur:.2,power:.7,rows:2,field:.4,look:'fire'}},'soot');
  let heat=.3,told=0,named=0;
  return {music:'gas',
   event(id,v,list){
    switch(id){
     case 'windup':{const at=times(bout,v,list[0]);speak(cry,{choke:'breath',soot:'flicker',ember:'burst'}[v],at);s.windup(v,list);if(v==='ember')say('ember_');else if(v==='soot'&&told++<2)say('soot_');else if(v==='choke'&&named++%3===0)say('names_');return true}
     case 'salt':{const {x,z}=bout.f;say('sootsalt_');fx.burst('salt');cry.hurt();audio.play('candles');burst(.35);halt(.06);for(let i=0;i<3;i++)s.air.wave({x,z,r0:.3,r1:1.6+i*.7,dur:.24+i*.1,fade:.3,color:i?coal:[.62,.66,.7],power:.9,look:i?'soot':'dust'});return true}
     case 'drained':say('coughing_');return true;
     case 'phase':heat=1.2;cry.phase();return false;
    }
   },
   pose:creature(ctx),
   update(dt){
    s.update(dt);const f=bout.f;heat+=((bout.over==='won'?0:f.state==='ember'?1:f.phase===2?.65:.35)-heat)*(1-Math.exp(-dt*3));
    if(f.state==='ember')view.blaze=Math.max(view.blaze||0,.22*heat);
    // It falls apart: flakes, dying embers, and a heap where it stood.
    if(bout.over==='won')world.soot?.fall(f.x,f.z,ramp(.5,3.1,f.t),ramp(.2,.8,f.t)*(1-.7*ramp(2.6,4.5,f.t)),dt);
   },
   dispose(){s.dispose();world.soot?.hide()}};
 },
 // The gas at the back valve. It stands between you and the man behind the pipes.
 kanalgeist(ctx){
  const {bout,world,view,audio,fx,say,throats,burst,halt,voices}=ctx,cry=voices.foes(audio).gasghost();throats.push(cry);
  const s=song(ctx,{burst:{color:amber,dur:.2,power:.7,field:.3}},'dust');let flash=0;
  return {music:'gas',
   event(id,v,list){
    switch(id){
     case 'windup':speak(cry,v,times(bout,v,list[0]));s.windup(v,list);if(bout.def.moves[v].fuel)say('fuel');return true;
     case 'ignite':{const {x,z}=bout.f;flash=1;audio.play('burst');fx.burst('impact',2.2);burst(.5);halt(.1);say('ignite_');cry.hurt(true);for(let i=0;i<3;i++)s.air.wave({x,z,r0:.3,r1:2.6+i*.8,dur:.24+i*.1,fade:.3,color:fire,power:.8,look:'fire'});return true}
     case 'singed':say('singed_');fx.burst('hurt',1);return true;
     case 'nogas':say('nogas');return true;
     case 'phase':cry.phase();return false;
    }
   },
   pose:creature(ctx),
   update(dt){s.update(dt);flash=Math.max(0,flash-dt*2.4);if(flash)view.blaze=Math.max(view.blaze||0,flash);world.gas?.(bout.over==='won'?.7*(1-ramp(.4,3,bout.f.t)):.7)},
   dispose:()=>s.dispose()};
 },
 // Moe Harker. Hook, tripwire, a leap from above, and a light that goes off in your face.
 harker(ctx){
  const {bout,bodies,audio,view,say,burst,halt,fx}=ctx,cry=throat(ctx,{n:52,size:.94,laugh:[3,3,0,3,0]}),s=song(ctx,{glare:{color:amber,dur:.12,rows:2,power:1,field:.6}},'light'),body=bodies[0];let flash=0,lit=1,told=0;
  return {music:'stage',
   event(id,v,list){
    switch(id){
     case 'windup':{const at=times(bout,v,list[0]);s.windup(v,list);if(v==='glare'){cry.hush();for(let i=0;i<7;i++)audio.tone(1300+190*i,.018,.24,i*at[0]/8,'triangle',.05);cry.grunt(at[0],4,1.2);if(told++<2)say('glare_')}else{cry.blow(at,{rate:v==='trip'?1.25:.9,heavy:v==='mast'});if(v==='mast')say('mast_')}return true}
     case 'drained':say('dazzled_');return true;
     case 'open':say('dark_');cry.pant();return true;
     case 'phase':cry.phase();return false;
    }
   },
   update(dt){
    s.update(dt);const f=bout.f,m=bout.move,at=bout.def.moves.glare.hits[0][0];
    if(f.state==='glare'&&f.t>=at&&lit){lit=0;flash=1;burst(.4);halt(.05);glass(audio,1);audio.sample('hit_heavy',-24,{rate:1.4,echo:.6});fx.burst('flare')}
    if(f.state!=='glare'&&f.state!=='open')lit=Math.min(1,lit+dt*1.2);
    body.mantle?.(f.state==='down'?.35:f.state==='glare'&&f.t<at?1+.8*ramp(.2,at,f.t):lit);
    flash=Math.max(0,flash-dt*1.9);view.blaze=Math.max(view.blaze||0,flash);if(!m&&f.state==='down')s.air.update(0);
   },
   dispose(){s.dispose();body.mantle?.(1)}};
 },
 // Dr. Quincy Vale and his bottles. Where one breaks, the air is bad for a while.
 vale(ctx){
  const {bout,bodies,audio,say,burst,halt,fx}=ctx,cry=throat(ctx,{n:57,size:1.02,rough:.18,laugh:[7,5,7,4,2]}),s=song(ctx,{powder:{half:.6,dur:.16,color:venom,power:.6,rows:2},crate:{color:venom,dur:.2,power:.9,rows:2,field:.5}},'dust'),body=bodies[0];
  const haze=[.2,.34,.11],air=flight(ctx,s,{high:1.5,color:venom,from:({foe:f})=>[f.x+.5*Math.sin(f.yaw)-.25*Math.cos(f.yaw),1.65,f.z+.5*Math.cos(f.yaw)+.25*Math.sin(f.yaw)],land:q=>{glass(audio,1.1);fx.smoke(q.x,q.z,q.radius,haze,16,.34)}});let told=0,due=0,late=0;
  return {music:'gas',
   event(id,v,list){
    switch(id){
     case 'windup':{const at=times(bout,v,list[0]);s.windup(v,list);if(v==='brew'){cry.hush();gulp(audio,at[0]);say('brew_')}else{cry.blow(at,{rate:1.15,heavy:v==='crate'});if(v==='crate'){for(let i=0;i<5;i++)audio.tone(2300+260*i,.012,.2,.2+i*.3,'triangle',.002);say('crate_')}else if(v==='bottle'&&told++<2)say('bottle_')}return true}
     case 'lob':air.start(v);return true;
     case 'land':air.stop(v);return true;
     case 'maskbreak':glass(audio,.8);fx.burst('impact',1.3);halt(.06);say('spilled_');return true;
     case 'healed':for(let i=0;i<3;i++)s.air.wave({x:v.foe.x,z:v.foe.z,r0:1.8-.4*i,r1:.3,dur:.4+i*.12,fade:.15,color:venom,power:.6});cry.chuckle(.1);return true;
     case 'drained':say('powder_');return true;
     case 'phase':cry.phase();return false;
    }
   },
   update(dt){
    s.update(dt);air.update();const f=bout.f,hit=bout.def.moves.crate.hits[0][0];
    if(f.state==='crate'&&f.t>=hit&&late<hit){burst(.35);glass(audio,1.5);wood(audio);fx.smoke(f.x+Math.sin(f.yaw)*1.2,f.z+Math.cos(f.yaw)*1.2,1.7,haze,20,.34)}late=f.state==='crate'?f.t:0;
    for(const k of ['powder'])if(f.state===k)for(const [a,z] of bout.def.moves[k].hits)if(f.t>=a&&f.t<z)fx.smoke(f.x+Math.sin(f.yaw)*1.5,f.z+Math.cos(f.yaw)*1.5,.8,haze,1,.26);
    due-=dt;if(due<0){due=.09;for(const c of bout.clouds)fx.smoke(c.x,c.z,c.radius,haze,c.t<c.time-.7?2:1,.27);if(bout.choking&&told<9){told=9;say('fumes_')}}
    body.bottle?.(['bottle','brew'].includes(f.state)&&!bout.marks.length&&f.hit<1);
   },
   dispose(){air.dispose();s.dispose();body.bottle?.(false)}};
 },
 // Mag Ashdown. She fights like somebody who has done this on a moving deck.
 ashdown(ctx){
  const {bout,bodies,world,audio,say,burst,halt,fx}=ctx,cry=throat(ctx,{n:60,size:1.04,rough:.22,laugh:[2,2,0,-2]}),s=song(ctx,{broadside:{half:.7,dur:.2,color:white,power:.7,rows:2,field:.4}},'wind'),body=bodies[0];
  const air=flight(ctx,s,{high:2.2,color:brine,dust:[.42,.4,.38],from:q=>[crewSide[q.n][0],crewSide[q.n][2]+1.6,crewSide[q.n][1]-.4],land:q=>{wood(audio);burst(.22);fx.smoke(q.x,q.z,.7,[.2,.17,.13],7,.3)}});
  const pipe=at=>{for(const [d,f,b] of [[at-.42,1750,1.35],[at-.16,2350,.86]]){audio.tone(f,.075,.24,Math.max(0,d),'sine',.02,b);audio.tone(f*2,.014,.22,Math.max(0,d),'sine',.02,b)}};
  return {music:'rook',
   event(id,v,list){
    switch(id){
     case 'windup':{
      const at=times(bout,v,list[0]);s.windup(v,list);
      if(v==='whistle'){cry.hush();pipe(at[0]-.95);say('whistle_')}else if(v==='unheard'){cry.hush();pipe(at[0]);say('unheard_')}else if(v==='flask'){cry.hush();gulp(audio,at[0]);say('flask_')}
      else{cry.blow(at,{rate:v==='kicks'?1.2:1,heavy:v==='broadside',rise:v==='kicks'?1:3});if(v==='broadside')say('broadside_')}return true}
     case 'lob':air.start(v);return true;
     case 'land':air.stop(v);return true;
     case 'maskbreak':audio.play('songbreak');fx.burst('impact',1.2);halt(.06);say('spilled2_');return true;
     case 'healed':cry.chuckle(.05);return true;
     case 'open':say('alone_');return true;
     case 'phase':cry.phase();return false;
    }
   },
   update(dt){s.update(dt);air.update();swings(world,bout);body.flask?.(bout.f.state==='flask'&&bout.f.hit<1)},
   dispose(){air.dispose();s.dispose();world.toss=null;body.flask?.(false)}};
 }
};
export const words=t=>({
 names_:t('Er ruft Namen auf. Deiner ist der nächste','It calls the roll. Your name is next'),soot_:t('Drei Stöße Ruß. Halt den Atem an und weich aus','Three bursts of soot. Hold your breath and dodge'),coughing_:t('Der Ruß nimmt dir die Luft und die Nerven','The soot takes your breath and your nerve'),
 ember_:t('In ihm glimmt es auf. Raus aus dem Kreis','Embers wake inside it. Get out of the circle'),sootsalt_:t('Das Salz reißt den Ruß auf. Schlag zu','The salt tears the soot open. Strike now'),
 glare_:t('Er greift nach dem Glühstrumpf. Raus aus dem Licht','He reaches for the mantle. Get out of the light'),mast_:t('Er kommt von oben. Weich spät aus','He comes from above. Dodge late'),dazzled_:t('Das Licht brennt dir in den Augen','The light burns in your eyes'),dark_:t('Er tastet nach dem nächsten Glühstrumpf. Jetzt','He gropes for the next mantle. Now'),
 bottle_:t('Eine Flasche fliegt. Verlass den Kreis am Boden','A bottle is in the air. Leave the circle on the ground'),brew_:t('Er trinkt seine eigene Medizin. Schlag sie ihm aus der Hand','He is drinking his own medicine. Knock it out of his hand'),spilled_:t('Die Flasche zerspringt','The bottle shatters'),crate_:t('Er hebt den ganzen Koffer. Geh auf Abstand','He lifts the whole case. Keep your distance'),fumes_:t('Der Rauch frisst deine Nerven. Geh hinaus','The smoke eats your nerve. Get out of it'),
 powder_:t('Das Pulver brennt dir in den Augen','The powder burns in your eyes'),whistle_:t('Sie pfeift. Vom Kahn fliegen Kisten','She whistles. Crates come flying from the barge'),unheard_:t('Sie pfeift nach ihren Leuten','She whistles for her people'),alone_:t('Niemand antwortet. Schlag zu','Nobody answers. Strike now'),flask_:t('Sie greift zum Flachmann. Lass sie nicht trinken','She reaches for her flask. Do not let her drink'),spilled2_:t('Der Flachmann fällt aufs Pflaster','The flask drops to the stones'),broadside_:t('Sie holt weit aus. Der Hieb kommt spät','She draws far back. The blow comes late'),
 harkerphase:t('„Na gut. Dann eben im Dunkeln“','“Right. In the dark, then”'),valephase:t('Das Lächeln bleibt, der Rest von ihm wird schneller','The smile stays. The rest of him gets faster'),ashdownphase:t('„Marlowe hat dich nicht nur zum Reden geschickt“','“So Marlowe did not just send you to talk”'),
 schlotgeistphase:t('Die ganze Schicht ruft durcheinander','The whole shift is shouting at once'),kanalgeistphase:t('Hinter ihm hustet jemand. Er wird unruhig','Somebody is coughing behind it. It grows restless')
});
