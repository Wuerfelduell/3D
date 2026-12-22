// Combat sounds from Ashen Vigil and the distant dog of the original game.
import swing_1 from '../sound/swing_1.ogg';import swing_2 from '../sound/swing_2.ogg';import swing_3 from '../sound/swing_3.ogg';
import swing_heavy_1 from '../sound/swing_heavy_1.ogg';
import hit_flesh_1 from '../sound/hit_flesh_1.ogg';import hit_flesh_2 from '../sound/hit_flesh_2.ogg';import hit_flesh_3 from '../sound/hit_flesh_3.ogg';
import hit_heavy_1 from '../sound/hit_heavy_1.ogg';import block_1 from '../sound/block_1.ogg';import block_2 from '../sound/block_2.ogg';
import parry_1 from '../sound/parry_1.ogg';import roll_1 from '../sound/roll_1.ogg';import roll_2 from '../sound/roll_2.ogg';
import player_hurt_1 from '../sound/player_hurt_1.ogg';import player_hurt_2 from '../sound/player_hurt_2.ogg';
import stagger_1 from '../sound/stagger.ogg';import riposte_1 from '../sound/riposte.ogg';import no_stamina_1 from '../sound/no_stamina.ogg';
import guard_break_1 from '../sound/guard_break.ogg';import victory_1 from '../sound/victory.ogg';import music_1 from '../sound/fight.ogg';
import hound_far_1 from '../sound/hund_fern_1.ogg';import hound_far_2 from '../sound/hund_fern_2.ogg';
const files={swing_1,swing_2,swing_3,swing_heavy_1,hit_flesh_1,hit_flesh_2,hit_flesh_3,hit_heavy_1,block_1,block_2,parry_1,roll_1,roll_2,player_hurt_1,player_hurt_2,stagger_1,riposte_1,no_stamina_1,guard_break_1,victory_1,music_1,hound_far_1,hound_far_2};
const groups={};for(const k in files)(groups[k.replace(/_\d+$/,'')]??=[]).push(k);
const volume={swing:.5,swing_heavy:.65,hit_flesh:.95,hit_heavy:.8,block:.65,parry:.95,roll:.55,player_hurt:.62,stagger:.8,riposte:.8,no_stamina:.5,guard_break:.8,victory:.7,music:.42,hound_far:1.2};
const buffers={};
function bytes(url){const s=atob(url.slice(url.indexOf(',')+1)),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return a.buffer}
export function bank(audio){
 const ctx=()=>audio.enabled&&audio.ctx?.state==='running'?audio.ctx:null;
 let music;
 async function load(k){const c=audio.ctx;if(!c)return;return buffers[k]??=c.decodeAudioData(bytes(files[k])).catch(e=>{console.warn('Sound '+k,e.message);return null})}
 function start(k,name,delay,loop,rate=1){
  const c=ctx();if(!c)return;
  const due=c.currentTime+delay,gain=c.createGain(),src=c.createBufferSource();gain.gain.value=volume[name]??.7;
  src.loop=loop;src.playbackRate.value=rate;src.connect(gain);gain.connect(audio.master);
  load(k).then(b=>{if(!b||src.done)return;src.buffer=b;if(loop||c.currentTime-due<.25)src.start(Math.max(due,c.currentTime))});
  return {gain,stop(){src.done=true;const t=c.currentTime;gain.gain.setTargetAtTime(0,t,.5);try{src.stop(t+2.4)}catch{}}};
 }
 return {
  warm(){for(const k in files)load(k)},
  play(name,delay=0){const g=groups[name];if(g)start(g[Math.floor(Math.random()*g.length)],name,delay,false,.95+Math.random()*.1)},
  music(on){if(on&&!music)music=start('music_1','music',0,true);if(!on){music?.stop();music=null}},
  // Throat of the hound: a rasping low saw with fluttering air over it.
  growl(length=.8,from=74,to=58,vol=.3,delay=0){
   const c=ctx();if(!c)return;const t=c.currentTime+delay,g=c.createGain(),f=c.createBiquadFilter(),o=c.createOscillator(),o2=c.createOscillator(),am=c.createGain(),lfo=c.createOscillator(),depth=c.createGain();
   o.type=o2.type='sawtooth';o.frequency.setValueAtTime(from,t);o.frequency.exponentialRampToValueAtTime(to,t+length);o2.frequency.setValueAtTime(from*1.51,t);o2.frequency.exponentialRampToValueAtTime(to*1.47,t+length);
   lfo.frequency.value=27;depth.gain.value=.48;am.gain.value=.52;lfo.connect(depth);depth.connect(am.gain);f.type='lowpass';f.frequency.setValueAtTime(420,t);f.frequency.linearRampToValueAtTime(780,t+length*.6);f.Q.value=3;
   g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+Math.min(.14,length*.3));g.gain.exponentialRampToValueAtTime(.0001,t+length);
   o.connect(am);o2.connect(am);am.connect(f);f.connect(g);g.connect(audio.master);g.connect(audio.room);
   for(const x of [o,o2,lfo]){x.start(t);x.stop(t+length+.02)}
   audio.brush(900,length*.8,vol*.3,delay,.6);
  },
  howl(vol=.3){
   const c=ctx();if(!c)return;const t=c.currentTime;
   for(const [m,v] of [[1,vol],[1.007,vol*.6],[2.01,vol*.22],[.5,vol*.3]]){
    const o=c.createOscillator(),g=c.createGain(),vib=c.createOscillator(),d=c.createGain();o.type=m===.5?'sawtooth':'triangle';
    o.frequency.setValueAtTime(205*m,t);o.frequency.exponentialRampToValueAtTime(455*m,t+.55);o.frequency.setValueAtTime(455*m,t+1.05);o.frequency.exponentialRampToValueAtTime(290*m,t+2);
    vib.frequency.value=5.7;d.gain.value=7*m;vib.connect(d);d.connect(o.frequency);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.32);g.gain.setValueAtTime(v,t+1.2);g.gain.exponentialRampToValueAtTime(.0001,t+2.1);
    o.connect(g);g.connect(audio.master);g.connect(audio.room);o.start(t);vib.start(t);o.stop(t+2.15);vib.stop(t+2.15);
   }
  }
 };
}
