// How the opponents of case 4 look and sound in a fight. fight.js asks for
// styles[kind](fight), which returns any of: event(id, value, foes) before the
// common sounds (true: nothing more to do), pose(dt, time, foe, actor) instead of the common
// movement, update(dt, time), dispose(). words: lines for the fight display.
import * as T from 'three';
import {clamp,wrap,heading} from './fight-rules.js';
export const ramp=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const teal=[.16,.95,.85],amber=[1.05,.72,.26],fire=[1.6,.7,.16];
// Song, gas and bell strokes have to be seen as well as heard. A wave is a sector
// of a ring that runs outwards and arrives with the blow: a line on the floor, a
// low veil and thin rings above it, so that nobody is hidden. A field on the floor
// shows how far a heavy one will reach. One pool for all fights, made once.
let pool;
function sheets(half,field){
 const n=Math.max(8,Math.round(half*18)),pos=[],col=[],index=[];
 const strip=(points,alpha)=>{
  const from=pos.length/3,m=points.length;
  for(let i=0;i<=n;i++){const a=-half+2*half*i/n,side=half>3?1:Math.min(1,(1-Math.abs(a)/half)*2.4),edge=side*side*(3-2*side);for(let j=0;j<m;j++){const [r,y]=points[j];pos.push(Math.sin(a)*r,y,Math.cos(a)*r);col.push(1,1,1,alpha[j]*edge)}}
  for(let i=0;i<n;i++)for(let j=0;j<m-1;j++){const a=from+i*m+j;index.push(a,a+1,a+m,a+1,a+m+1,a+m)}
 };
 if(field)strip([[.06,.03],[.55,.03],[.93,.03],[.985,.03],[1,.03]],[.1,.2,.42,1,0]);
 else{strip([[.74,.03],[.94,.03],[.975,.03],[1,.03]],[0,.16,.75,0]);strip([[1,.04],[1,.25],[1,.8]],[.3,.12,0]);for(const [r,y,k] of [[.985,.62,.42],[.955,1.08,.62],[.91,1.5,.34]])strip([[r,y-.05],[r,y-.012],[r,y+.012],[r,y+.05]],[0,k,k,0])}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,4));g.setIndex(index);return g;
}
export function waves(scene){
 // All of them hang in the scene from the start, unseen, so nothing has to be built during the fight.
 pool??={shapes:{},group:new T.Group(),free:Array.from({length:14},()=>{const m=new T.Mesh(sheets(1,false),new T.MeshBasicMaterial({vertexColors:true,transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending}));m.material.forceSinglePass=true;m.frustumCulled=false;m.renderOrder=4;m.visible=false;return m})};if(!pool.group.children.length)pool.group.add(...pool.free);scene.add(pool.group);
 const live=[],shape=(half,field)=>pool.shapes[half+(field?'f':'w')]??=sheets(half,field);
 const take=(half,field)=>{const mesh=pool.free.pop();if(!mesh)return null;mesh.geometry=shape(half,field);mesh.visible=true;mesh.material.opacity=0;return mesh};
 const drop=o=>{o.mesh.visible=false;pool.free.push(o.mesh);live.splice(live.indexOf(o),1)};
 return {
  // From r0 to r1 in dur seconds, then it fades.
  wave({x,z,yaw=0,half=4,r0=.4,r1=3,dur=.3,fade=.16,color=teal,power=1}){const mesh=take(Math.min(half,Math.PI),false);if(!mesh)return;mesh.position.set(x,0,z);mesh.rotation.y=yaw;mesh.material.color.setRGB(...color);live.push({mesh,t:0,r0,r1,dur,fade,power})},
  // The field follows its owner until he lets go. at() gives x, z, yaw, strength 0..1, or nothing when it is over.
  field({half=4,reach,color=teal,at}){const mesh=take(Math.min(half,Math.PI),true);if(!mesh)return;mesh.scale.set(reach,1,reach);mesh.material.color.setRGB(...color);live.push({mesh,at,t:0})},
  // A wave whose place and size somebody else knows: at() gives x, z, yaw, strength and radius.
  follow({half=4,color=teal,at}){const mesh=take(Math.min(half,Math.PI),false);if(!mesh)return;mesh.material.color.setRGB(...color);live.push({mesh,at,t:0})},
  update(dt){
   for(const o of live.slice()){
    o.t+=dt;const {mesh}=o;
    if(o.at){const q=o.at();if(!q){drop(o);continue}mesh.position.set(q[0],0,q[1]);mesh.rotation.y=q[2];mesh.material.opacity=q[3];if(q[4])mesh.scale.set(q[4],1,q[4]);continue}
    const u=o.t/o.dur;if(o.t>o.dur+o.fade){drop(o);continue}
    const r=o.r0+(o.r1-o.r0)*Math.min(u,1.06);mesh.scale.set(r,.75+.25*Math.min(u,1),r);mesh.material.opacity=o.power*ramp(0,.25,u)*(1-ramp(o.dur*.92,o.dur+o.fade,o.t));
   }
  },
  dispose(){for(const o of live.slice())drop(o);pool.group.removeFromParent()}
 };
}
// Sends every hit of a move on its way so that it arrives exactly when it counts.
// table: move -> {half, reach, dur, color, from}, field: a floor mark while it is announced.
export function song(ctx,table){
 const {bout,view}=ctx,air=waves(view.scene),sent=new Map();
 return {air,
  windup(k,list){
   const o=table[k];for(const f of list)sent.set(f,-1);if(!o?.field)return;
   for(const f of list){const m=bout.def.moves[k],[a,z]=m.hits.at(-1);air.field({half:o.half,reach:m.reach,color:o.color,at:()=>f.state===k&&f.t<z+.12?[f.x,f.z,f.yaw,o.field*(.25+.75*ramp(0,a,f.t))*(f.t>a?1.7:1)]:null})}
  },
  update(dt){
   for(const f of bout.foes){
    const m=bout.moveOf(f),o=m&&table[f.state];if(!o)continue;
    const n=sent.get(f)??-1,next=n+1,hit=m.hits[next],dur=o.dur??.3;
    if(hit&&f.t>=hit[0]-dur){
     sent.set(f,next);const real=(hit[0]-f.t)/bout.paceOf(f);
     for(let i=0;i<(o.rows||1);i++)air.wave({x:f.x,z:f.z,yaw:f.yaw,half:o.half,r0:o.from??.5,r1:m.reach*(1-i*.16),dur:Math.max(.06,real+i*.05),color:o.color,power:(o.power??1)*(1-i*.25)});
     o.shoot?.(f,next);
    }
   }
   air.update(dt);
  },
  dispose:()=>air.dispose()};
}
export const times=(bout,k,f)=>bout.def.moves[k].hits.map(([a])=>a/bout.paceOf(f));
export const speak=(throat,k,on)=>throat?.[k]?.(on.length>1?on:on[0]);
// The two creatures gather for the whole announcement and strike in 0.12 s, exactly at the blow.
export function creature(ctx,more){
 const {bout,lore}=ctx;
 return (dt,time,f,body,m)=>{
  let o={};
  if(m){
   const i=Math.min(f.hit,m.hits.length-1),[a,z]=m.hits[i],from=i?m.hits[i-1][1]:0,lead=.09;
   const wind=f.hit>=m.hits.length?1-ramp(m.hits.at(-1)[1],m.end-.1,f.t):i?ramp(from,Math.max(from+.12,a-lead-.05),f.t):Math.min(1,f.t/(a-lead));
   let strike=ramp(a-lead,a-lead+.12,f.t)*(1-ramp(z,z+.2,f.t));if(i&&f.t<from+.18)strike=Math.max(strike,1-ramp(from,from+.18,f.t));
   o={kind:f.state,wind,strike,beat:i};
  }else if(f.state==='howl')o=f.intro?{kind:'rise',wind:.55+.45*ramp(.1,1.7,f.t)}:bout.def.reform&&!lore?f.t<.7?{kind:'down',wind:ramp(0,.6,f.t),ash:.85*ramp(.05,.7,f.t)}:{kind:'rise',wind:ramp(.7,1.85,f.t)}:{kind:'stagger',wind:ramp(0,.3,f.t)*(1-ramp(1.4,1.9,f.t))};
  else if(f.state==='open')o={kind:'stuck',wind:ramp(0,.12,f.t)*(1-ramp(bout.jam-.2,bout.jam,f.t))};
  else if(f.state==='stagger')o={kind:'stagger',wind:ramp(0,.2,f.t)*(1-ramp(1.7,2.15,f.t))};
  else if(f.state==='blind')o={kind:'stagger',wind:ramp(0,.15,f.t)*(1-ramp(f.blind-.4,f.blind,f.t)),hurt:.5+.5*Math.sin(f.t*19)};
  else if(f.state==='down')o={kind:'down',wind:ramp(0,1,f.t),ash:ramp(.8,3,f.t)};
  f.walked=(f.walked||0)+f.speed*dt*4.4;
  body.update(dt,{hurt:f.flinch*(m?.3:.85),...o,...more?.(f),speed:f.speed,stride:f.walked,time,look:clamp(wrap(heading(f,bout.p)-f.yaw),-.8,.8),rage:f.phase===2?1:0});
  return true;
 };
}
export const styles={
 // The ghost of the leaking main. With Mott's valve the haze thins out before your eyes.
 gasgeist(ctx){
  const {bout,world,view,audio,fx,say,lore,throats,burst,halt,voices}=ctx,cry=voices.foes(audio).gasghost();throats.push(cry);
  const s=song(ctx,{burst:{color:amber,dur:.2,power:.5,field:.3}});
  let flash=0,shut=0,haze=1;if(lore)audio.play('valve');
  return {music:'gas',
   event(id,v,list){
    switch(id){
     case 'windup':speak(cry,v,times(bout,v,list[0]));s.windup(v,list);if(bout.def.moves[v].fuel)say('fuel');return true;
     case 'ignite':flash=1;audio.play('burst');fx.burst('impact',2.2);burst(.5);halt(.1);say('ignite_');cry.hurt(true);{const {x,z}=bout.f;for(let i=0;i<3;i++)s.air.wave({x,z,r0:.3,r1:2.6+i*.8,dur:.24+i*.1,fade:.3,color:fire,power:.8})}return true;
     case 'singed':say('singed_');fx.burst('hurt',1);return true;
     case 'nogas':say('nogas');return true;
     case 'reform':say('refill_');burst(.45);cry.phase();return true;
    }
   },
   pose:creature(ctx),
   update(dt){
    s.update(dt);flash=Math.max(0,flash-dt*2.4);if(flash)view.blaze=Math.max(view.blaze||0,flash);
    // The wheel turns while the ghost still rises.
    if(lore){shut=Math.min(1,shut+dt/1.9);world.valve?.(shut);haze=1-.62*ramp(.2,1,shut);if(shut===1)audio.still?.('bed_hiss')}
    world.gas?.(bout.over==='won'?haze*(1-ramp(.4,3,bout.f.t)):haze);
   },
   dispose:()=>s.dispose()};
 },
 // The clockwork guard. Its key turns between the blows and stands still while it jams.
 clockguard(ctx){
  const {bout,audio,fx,say,lore,throats,burst,voices}=ctx,cry=voices.foes(audio).clockguard();throats.push(cry);
  const s=song(ctx,{hour:{color:teal,dur:.2,rows:2,power:.7}});
  let told=0,tell='';
  return {music:'clock',
   event(id,v,list){
    switch(id){
     case 'windup':speak(cry,v,times(bout,v,list[0]));s.windup(v,list);return true;
     case 'open':cry.stuck();say(lore&&told++<2?'key_':'stuck');return true;
     case 'hit':if(v.back){tell=v.crit?'keyhit':'behind';fx.burst('parry',1);burst(.3)}return false;
    }
   },
   pose:creature(ctx,f=>({key:f.state==='open'||f.state==='stagger'?0:1})),
   update(dt){s.update(dt);if(tell){say(tell);tell=''}},dispose:()=>s.dispose()};
 },
 // Lionel Crabb fences for an audience that is not there.
 masked(ctx){
  const {bout,audio,bodies,throats,say,voices}=ctx,cry=voices.foes(audio).masked();throats.push(cry);
  let off=1;
  return {music:'stage',
   event(id,v,list){if(id==='windup'){speak(cry,v,times(bout,v,list[0]));if(v==='finale')say('finale');return true}},
   update(dt){if(bout.over==='won')off=Math.max(0,off-dt*1.6);bodies[0].mask?.(bout.over==='won'?ramp(0,1,off):1)}};
 },
 // Felix sings with stolen voices. Rings of sound arrive with each note, and the
 // great clock strikes into it.
 felix(ctx){
  const {bout,world,audio,bodies,view,say,lore,throats,burst,voices}=ctx,cry=voices.foes(audio).felix();throats.push(cry);
  const s=song(ctx,{aria:{half:.5,dur:.36,color:teal,rows:3,power:.9},choir:{color:teal,dur:.26,rows:2,power:.8},high:{half:.3,dur:.2,color:[.6,1.25,1.2],rows:4,field:.4},whisper:{half:.9,dur:.14,color:teal,power:.4}});
  let struck=0,glow=.35;
  return {music:'felix',
   event(id,v,list){
    switch(id){
     case 'windup':speak(cry,v,times(bout,v,list[0]));s.windup(v,list);if(v==='high')say('high');return true;
     case 'stroke':struck=1;audio.play('stroke');burst(.12);for(let i=0;i<2;i++)s.air.wave({x:15,z:3,half:1.45,r0:1,r1:15-i*2,dur:.9+i*.12,fade:.3,color:amber,power:.55});return true;
     case 'open':cry.open();say('tangle_');return true;
    }
   },
   update(dt){
    s.update(dt);struck=Math.max(0,struck-dt*1.1);world.dial?.(1+struck*struck);
    const f=bout.f,m=bout.move,want=f.state==='down'?0:m?1:f.state==='open'||f.state==='stagger'?.15:f.phase===2?.7:.45;glow+=(want-glow)*(1-Math.exp(-dt*7));bodies[0].glow?.(glow);
   },
   dispose(){s.dispose();world.dial?.(1)}};
 }
};
export const words=t=>({
 fuel:t('Er saugt Gas an','It draws in gas'),ignite_:t('Das Gas fängt Feuer. Schlag zu','The gas catches fire. Strike now'),singed_:t('Zu nah an der Flamme','Too close to the flame'),nogas:t('Die Laterne zündet nur, wenn er Gas ansaugt','The lantern only lights the gas while it draws in'),
 refill_:t('Das Rohr zischt. Er füllt sich wieder auf','The pipe hisses. It fills up again'),gasgeistphase:t('Motts Ventil hält. Er wird dünn','Mott’s valve holds. It is wearing thin'),
 stuck:t('Das Werk klemmt','The works jam'),key_:t('Das Werk klemmt. Der Schlüssel sitzt im Rücken','The works jam. The key is in his back'),behind:t('Von hinten getroffen','Hit from behind'),keyhit:t('Der Aufzugschlüssel','The winding key'),clockguardphase:t('Das Uhrwerk läuft schneller','The clockwork runs faster'),
 finale:t('Der große Auftritt','The grand finale'),maskedphase:t('„Zweiter Akt!“','“Second act!”'),
 high:t('Der hohe Ton. Weg aus der Linie','The high note. Out of the line'),tangle_:t('Die Uhr schlägt. Er kommt aus dem Takt','The clock strikes. He loses the beat'),felixphase:t('Alle Stimmen zugleich','All the voices at once')
});
