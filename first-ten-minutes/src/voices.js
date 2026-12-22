// The voices of the dead choir, made from a few saw waves behind the filters of
// a mouth. Everything goes through the audio of the page, nothing is loaded.
const note=n=>440*2**((n-69)/12);
// Centre frequencies of a sung "ah" and a dark "oo".
const mouths={ah:[[740,9,1],[1150,10,.55],[2700,12,.2]],oo:[[330,8,1],[740,10,.32],[2350,12,.07]]};
export function choir(audio){
 const ctx=()=>audio.enabled&&audio.ctx?.state==='running'?audio.ctx:null;
 // Several singers on one note, each a little off and each with their own vibrato.
 function sing(n,length,vol=.12,{delay=0,mouth='ah',slide=0,rise=.12,crowd=3}={}){
  const c=ctx();if(!c)return;const t=c.currentTime+delay,out=c.createGain(),mix=c.createGain();
  out.gain.setValueAtTime(.0001,t);out.gain.exponentialRampToValueAtTime(vol,t+Math.min(rise,length*.5));out.gain.setValueAtTime(vol,t+length*.62);out.gain.exponentialRampToValueAtTime(.0001,t+length);
  for(const [f,q,g] of mouths[mouth]){const b=c.createBiquadFilter(),a=c.createGain();b.type='bandpass';b.frequency.value=f;b.Q.value=q;a.gain.value=g*3.4;mix.connect(b);b.connect(a);a.connect(out)}
  for(let i=0;i<crowd;i++){
   const o=c.createOscillator(),v=c.createOscillator(),d=c.createGain(),f=note(n)*(1+(i-(crowd-1)/2)*.006);
   o.type='sawtooth';o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(f*2**(slide/12),t+length);
   v.frequency.value=4.6+i*.55;d.gain.value=f*.008;v.connect(d);d.connect(o.frequency);o.connect(mix);o.start(t+i*.012);v.start(t);o.stop(t+length+.05);v.stop(t+length+.05);
  }
  out.connect(audio.master);out.connect(audio.room);
 }
 return {sing,
  chord(notes,length,vol,o){for(const n of notes)sing(n,length,vol/Math.sqrt(notes.length),{crowd:2,...o})},
  // Dry ash that runs and falls.
  hiss(length=.6,vol=.12,delay=0){audio.brush(5200,length,vol,delay,1.2);audio.brush(1500,length*.8,vol*.7,delay+.03,.7)},
  // Stone and bone.
  thud(vol=.4,delay=0){audio.brush(130,.5,vol,delay,.6);audio.tone(62,vol*.5,.6,delay,'sine',.006,.5);audio.brush(900,.16,vol*.35,delay)}
 };
}
// The music box and what becomes of it, the heavy slab, footsteps on grass.
export function extras(audio){
 const tune=[69,65,67,62,null,64,65,62,69,65,67,62,60,64,62,null];let due=0,step=0;
 return {
  // Plays the lullaby for as long as it is called. near is 0 to 1.
  lullaby(near){
   const c=audio.ctx;if(!c||!audio.enabled||c.state!=='running'||near<=.02)return;
   if(c.currentTime<due)return;if(c.currentTime-due>3)step=0;
   const n=tune[step++%tune.length];due=c.currentTime+(step%16===0?2.6:.62);if(!n)return;
   const f=note(n+12),v=.05*near;audio.tone(f,v,1.9,0,'sine',.004,.999);audio.tone(f*2.76,v*.32,.7,0,'sine',.003);audio.tone(f*5.4,v*.12,.3,0,'sine',.002);audio.brush(6800,.03,v*.5);
  },
  smash(){audio.brush(2100,.32,.5,0,1.1);audio.brush(520,.42,.42,.02,.8);for(const [i,f] of [1870,1410,2230,980,1630,760].entries())audio.tone(f,.07,.9-.08*i,.03+.07*i,'triangle',.003,.93);audio.tone(110,.2,1.4,.02,'sine',.01,.5)},
  slab(length=2){audio.brush(190,length,.55,0,.5);audio.brush(640,length*.9,.24,.05,.45);audio.brush(95,.7,.6,length*.86,.6);audio.tone(48,.2,length,0,'triangle',.3,.8)},
  throw(){audio.brush(4300,.36,.2,.12,1.4);audio.brush(7600,.5,.12,.26,1.5);audio.tone(1240,.03,.9,.26,'sine',.02,1.3)}
 };
}
