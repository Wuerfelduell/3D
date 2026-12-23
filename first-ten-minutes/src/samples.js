// Sounds of the fights: loudness in LUFS, share of echo.
const list={swing:[-27,.2],swing_heavy:[-25,.3],hit_flesh:[-20,.3],hit_heavy:[-20,.5],kf_stumpf:[-20,.3],block:[-21,.6],parry:[-20,.8],roll:[-26,.2],backstep:[-28,.2],player_hurt:[-22,.3],kf_spieler_schwer:[-19,.4],
 stagger:[-21,.6],riposte:[-20,.6],no_stamina:[-29,.1],guard_break:[-20,.6],victory:[-23,.6],hound_far:[-26,1.2],nerven:[-28,0]};
const other={hound_far:'hund_fern'},tunes={fight:'tune_fight',rook:'tune_rook',angel:'tune_angel',guest:'tune_guest',
 // The opponents of cases 4 to 9. Whoever is missing here gets 'fight'.
 clock:'tune_angel',stage:'tune_rook',felix:'tune_rook',miriam:'tune_angel',weave:'tune_rook',wren:'tune_angel',negativ:'tune_rook',halbgott:'tune_star'};
export function bank(audio){
 const ctx=()=>audio.live?audio.ctx:null;
 return {
  warm(){for(const k of ['tune_fight'])if(audio.ctx)audio.load(k)},
  play(name,delay=0){const [l,echo]=list[name]||[-24,.4];return audio.sample(other[name]||name,l,{delay,echo})},
  // One piece at a time: 'fight', 'rook' or 'angel'.
  music(on,name='fight'){audio.fightTune(on?tunes[name]||tunes.fight:null)},
  // Throat of the hound: a rasping low saw with fluttering air over it.
  growl(length=.8,from=74,to=58,vol=.3,delay=0){
   const c=ctx();if(!c)return;const t=c.currentTime+delay,g=c.createGain(),f=c.createBiquadFilter(),o=c.createOscillator(),o2=c.createOscillator(),am=c.createGain(),lfo=c.createOscillator(),depth=c.createGain();
   o.type=o2.type='sawtooth';o.frequency.setValueAtTime(from,t);o.frequency.exponentialRampToValueAtTime(to,t+length);o2.frequency.setValueAtTime(from*1.51,t);o2.frequency.exponentialRampToValueAtTime(to*1.47,t+length);
   lfo.frequency.value=27;depth.gain.value=.48;am.gain.value=.52;lfo.connect(depth);depth.connect(am.gain);f.type='lowpass';f.frequency.setValueAtTime(420,t);f.frequency.linearRampToValueAtTime(780,t+length*.6);f.Q.value=3;
   g.gain.value=0;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+Math.min(.14,length*.3));g.gain.exponentialRampToValueAtTime(.0001,t+length);
   o.connect(am);o2.connect(am);am.connect(f);f.connect(g);g.connect(audio.master);g.connect(audio.echoIn);
   for(const x of [o,o2,lfo]){x.start(t);x.stop(t+length+.02)}
   audio.brush(900,length*.8,vol*.3,delay,.6);
  },
  howl(vol=.3){
   vol*=.42;
   const c=ctx();if(!c)return;const t=c.currentTime;
   for(const [m,v] of [[1,vol],[1.007,vol*.6],[2.01,vol*.22],[.5,vol*.3]]){
    const o=c.createOscillator(),g=c.createGain(),vib=c.createOscillator(),d=c.createGain();o.type=m===.5?'sawtooth':'triangle';
    o.frequency.setValueAtTime(205*m,t);o.frequency.exponentialRampToValueAtTime(455*m,t+.55);o.frequency.setValueAtTime(455*m,t+1.05);o.frequency.exponentialRampToValueAtTime(290*m,t+2);
    vib.frequency.value=5.7;d.gain.value=7*m;vib.connect(d);d.connect(o.frequency);
    g.gain.value=0;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.32);g.gain.setValueAtTime(v,t+1.2);g.gain.exponentialRampToValueAtTime(.0001,t+2.1);
    o.connect(g);g.connect(audio.master);g.connect(audio.echoIn);o.start(t);vib.start(t);o.stop(t+2.15);vib.stop(t+2.15);
   }
  }
 };
}
