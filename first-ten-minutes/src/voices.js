// Voices, made from the pulse of a throat behind the filters of a mouth, and
// the things of the story that sing, break or grind. Nothing is loaded.
const note=n=>440*2**((n-69)/12);
// Centre frequency, sharpness and strength of what a mouth lets through.
const mouths={
 ah:[[740,7,1],[1150,9,.5],[2700,11,.2],[3500,12,.08]],oo:[[330,6,1],[740,10,.3],[2350,12,.07]],oh:[[480,7,1],[860,9,.5],[2500,12,.1]],eh:[[560,7,1],[1750,10,.42],[2550,11,.22]],
 // Lips closed: what is left is the nose.
 hum:[[250,3,1],[950,7,.3],[2200,11,.07]]
};
// The lullaby of the music box, and slow chords below it.
const lullaby=[69,65,67,62,null,64,65,62,69,65,67,62,60,64,62,null];
const under=[[50,57,62],[46,53,62],[50,57,65],[48,55,60]];
let pulse,pulseOf;
// A throat is softer than a saw wave: its high tones fall off faster.
function throat(c){
 if(pulseOf===c)return pulse;const n=40,re=new Float32Array(n),im=new Float32Array(n);
 for(let i=1;i<n;i++)im[i]=(i%2?1:.86)/i**1.35;pulseOf=c;return pulse=c.createPeriodicWave(re,im,{disableNormalization:true});
}
// How strongly a note comes through a mouth, as the ear weighs it. A low note
// in a bright mouth would otherwise be many times louder than a high one.
const known=new Map();
function strength(n,mouth,size){
 const key=n+mouth+size;if(known.has(key))return known.get(key);let e=0;const f0=note(n);
 for(let h=1;h<40;h++){
  const f=f0*h;let re=0,im=0;
  // The bands overlap and their waves add up, so they are summed with their phase.
  for(const [c,q,g] of mouths[mouth]){const x=q*(f/(c*size)-c*size/f),d=1+x*x;re+=g*4.2/d;im-=g*4.2*x/d}
  const ear=(f*f/(f*f+3600))*(1+.58*f*f/(f*f+2.2e6));
  e+=((h%2?1:.86)/h**1.35)**2/2*(re*re+im*im)*ear*ear;
 }
 const v=Math.sqrt(e);known.set(key,v);return v;
}
export function choir(audio){
 const ctx=()=>audio.enabled&&audio.ctx?.state==='running'?audio.ctx:null;
 // Several singers on one note, each a little off and each with their own vibrato.
 // size shifts the mouth: below 1 a big man, above 1 a woman or child.
 function sing(n,length,vol=.12,{delay=0,mouth='ah',slide=0,rise=.12,crowd=3,pan=0,size=1,breath=.05,wobble=1,fall=.38,to=null,rough=0}={}){
  // vol .12 is about -25 LUFS on every note.
  vol*=.5/strength(n+slide/2,mouth,size);
  const c=ctx();if(!c)return {stop(){}};const t=c.currentTime+delay,out=c.createGain(),mix=c.createGain(),end=c.createStereoPanner(),all=[],stop=t+length+.05;end.pan.value=pan;
  out.gain.setValueAtTime(.0001,t);out.gain.exponentialRampToValueAtTime(vol,t+Math.min(rise,length*.5));out.gain.setValueAtTime(vol,t+Math.max(Math.min(rise,length*.5),length*(1-fall)));out.gain.exponentialRampToValueAtTime(.0001,t+length);
  for(const [f,q,g] of mouths[mouth]){const b=c.createBiquadFilter(),a=c.createGain();b.type='bandpass';b.frequency.value=f*size;b.Q.value=q;a.gain.value=g*4.2;mix.connect(b);b.connect(a);a.connect(out)}
  for(let i=0;i<crowd;i++){
   const o=c.createOscillator(),v=c.createOscillator(),d=c.createGain(),g=c.createGain(),f=note(n)*(1+(i-(crowd-1)/2)*.006);
   o.setPeriodicWave(throat(c));o.frequency.setValueAtTime(f*.985,t);o.frequency.exponentialRampToValueAtTime(f,t+Math.min(.09,length*.3));if(slide)o.frequency.exponentialRampToValueAtTime(f*2**(slide/12),t+length);
   // The vibrato only comes once the note stands.
   v.frequency.value=4.6+i*.55;d.gain.setValueAtTime(0,t);d.gain.linearRampToValueAtTime(f*.009*wobble,t+Math.min(.7,length*.7));v.connect(d);d.connect(o.frequency);g.gain.value=1/Math.sqrt(crowd);o.connect(g);g.connect(mix);all.push([o,t+i*.012],[v,t]);
  }
  if(rough){const l=c.createOscillator(),a=c.createGain();l.type='square';l.frequency.value=31+8*Math.random();a.gain.value=rough;l.connect(a);a.connect(mix.gain);all.push([l,t])}
  if(breath){const b=c.createBufferSource(),g=c.createGain(),h=c.createBiquadFilter();b.buffer=audio.noise;b.loop=true;h.type='highpass';h.frequency.value=900;g.gain.value=breath;b.connect(h);h.connect(g);g.connect(mix);all.push([b,t])}
  for(const [o,s] of all){o.start(s);o.stop(stop)}
  out.connect(end);end.connect(to||audio.master);end.connect(audio.echoIn);
  return {stop(sec=.05){const now=c.currentTime;if(now>stop)return;out.gain.cancelScheduledValues(now);out.gain.setTargetAtTime(0,now,sec);for(const [o] of all)try{o.stop(now+sec*6)}catch{}}};
 }
 return {sing,
  chord(notes,length,vol,o){return notes.map((n,i)=>sing(n,length,vol/Math.sqrt(notes.length),{crowd:2,pan:notes.length>1?(i/(notes.length-1)-.5)*1.1:0,...o}))},
  // Dry ash that runs and falls.
  hiss(length=.6,vol=.12,delay=0){audio.brush(5200,length,vol,delay,1.2);audio.brush(1500,length*.8,vol*.7,delay+.03,.7)},
  // Stone and bone.
  thud(vol=.4,delay=0){audio.brush(130,.5,vol,delay,.6);audio.tone(62,vol*.5,.6,delay,'sine',.006,.5);audio.brush(900,.16,vol*.35,delay)}
 };
}
// People you fight. Every announcement ends at the blow, so it can be told by
// ear, and hush() cuts it off when the attack is broken.
export function foes(audio){
 const voice=choir(audio);
 function body(extra,own){
  let going=[];const keep=(...a)=>{going.push(...a.flat().filter(Boolean))},me={hush(){for(const h of going)h.stop(.04);going=[]}};
  const fresh=()=>{me.hush()},sing=(...a)=>keep(voice.sing(...a)),hit=(name,l,o)=>keep(audio.sample(name,l,{echo:.4,...o}));
  return Object.assign(me,extra({fresh,sing,hit,own,cut:me.hush}));
 }
 // Two singers of the choir. He is low and rough, she is high and clear.
 const singers={man:{n:45,size:.92,pan:-.3,rate:.84,chord:[50,57]},woman:{n:62,size:1.18,pan:.3,rate:1.08,chord:[65,69]}};
 const zealot=who=>body(({fresh,sing,hit,own:{n,size,pan,rate,chord},cut})=>{
  const V=who==='woman'?.105:.15,o={size,pan,crowd:1,breath:.09},brass=(l,delay=0)=>{for(const [f,v] of [[1240,.022],[1985,.015],[3120,.008]])audio.tone(f*rate,v*l,.7,delay,'sine',.002,.995,pan)};
  return {
   swing(at){fresh();sing(n+12,at,V*.8,{...o,slide:4,rise:at*.7,fall:.1});sing(n+16,.24,V*1.2,{...o,mouth:'eh',delay:at-.05,slide:-6,rise:.02});hit('swing_heavy',-25,{delay:Math.max(0,at-.14),rate,pan})},
   // Both sing at once: his notes and hers make one chord that climbs with every beat.
   chorus(beats){fresh();let from=0;beats.forEach((at,i)=>{sing(chord[0]+i*2,at-from,V*.7,{...o,crowd:2,mouth:i?'ah':'oh',rise:(at-from)*.6,fall:.12,delay:from});sing(chord[1]+i*2,at-from,V*.7,{...o,crowd:2,mouth:i?'ah':'oh',rise:(at-from)*.6,fall:.12,delay:from});hit('swing',-25,{delay:Math.max(0,at-.1),rate:rate*.9,pan});from=at})},
   // One long held note. It breaks off a moment before the blow, and that is the sign.
   delay(at){fresh();sing(n+12,at-.24,V,{...o,crowd:2,mouth:'oo',rise:.35,fall:.03,wobble:1.6});sing(n+19,.3,V*1.3,{...o,delay:at-.06,slide:-9,rise:.02});hit('swing_heavy',-23,{delay:Math.max(0,at-.12),rate:rate*.85,pan})},
   hurt(heavy){cut();sing(n+14,heavy?.42:.26,V*1.1,{...o,mouth:'eh',slide:-7,rise:.015,rough:.4});if(heavy)brass(1)},
   stagger(){cut();sing(n+12,.7,V*1.1,{...o,slide:-10,rise:.02,rough:.3});brass(1.4,.1)},
   down(){cut();sing(n+12,1.7,V,{...o,mouth:'oh',slide:-12,rise:.03,fall:.8});brass(2,.55);audio.sample('hit_heavy',-26,{delay:.6,rate:.8,pan,echo:.5})}
  };
 },singers[who]||singers.man);
 // Constable Rook, once the soloist. He hums the lullaby while he circles you.
 const rook=()=>{let step=0,due=0;return body(({fresh,sing,hit,cut})=>{
  const V=.15,o={size:1,crowd:1,breath:.07},grunt=(at,n=52,v=1)=>sing(n,.2,V*v,{...o,mouth:'eh',delay:Math.max(0,at-.06),slide:-5,rise:.015,rough:.25}),club=(at,l=-25)=>hit('swing',l,{delay:Math.max(0,at-.1),rate:.86}),clang=(l=1,delay=0)=>{hit('block',-21,{delay});for(const [f,v] of [[1720,.03],[2610,.02],[4030,.01]])audio.tone(f,v*l,.5,delay,'sine',.002,.99)};
  return {
   hum(on=true){const c=audio.ctx;if(!on||!audio.live||c.currentTime<due)return;if(c.currentTime-due>1.5)step=0;const n=lullaby[step++%16];due=c.currentTime+.56;if(n)sing(n-12,.66,V*.9,{...o,mouth:'hum',rise:.1,fall:.45,breath:.03})},
   service(at){fresh();sing(50,at,V*.55,{...o,mouth:'hum',slide:5,rise:at*.6,fall:.1});grunt(at);club(at)},
   triple(beats){fresh();beats.forEach((at,i)=>{sing([50,53,57][i],.3,V*.8,{...o,mouth:'oh',delay:Math.max(0,at-.36),rise:.08,fall:.2});grunt(at,52+i*2,1+.15*i);club(at)})},
   // The false swing has no voice. Only the real one does.
   feint(fake,at){fresh();club(fake,-28);sing(57,at-fake-.15,V*.7,{...o,mouth:'hum',delay:fake+.1,slide:-7,rise:.3,fall:.1});grunt(at,55,1.3);hit('swing_heavy',-24,{delay:Math.max(0,at-.12)})},
   double(beats){fresh();beats.forEach((at,i)=>{sing(i?57:53,.34,V*.8,{...o,mouth:'oh',delay:Math.max(0,at-.42),slide:i?3:-2,rise:.1,fall:.2});grunt(at,i?56:52);club(at)})},
   pant(){cut();for(let i=0;i<4;i++){audio.brush(1500,.26,.6-.08*i,.1+i*.46,.8);audio.brush(800,.2,.42-.06*i,.33+i*.46,.8)}},
   clang(){clang()},
   counter(at){fresh();grunt(at,57,1.2);hit('swing_heavy',-24,{delay:Math.max(0,at-.12)})},
   hurt(heavy){cut();sing(heavy?53:55,heavy?.4:.24,V*1.1,{...o,mouth:'eh',slide:-6,rise:.015,rough:.4})},
   stagger(){cut();sing(52,.75,V*1.1,{...o,mouth:'oh',slide:-9,rise:.02,rough:.3});clang(.7,.35)},
   // He stops humming and sings, alone, as he did in the cathedral.
   phase(){cut();sing(57,.9,V,{...o,mouth:'oo',rise:.3,fall:.15});sing(62,1.8,V*1.25,{...o,mouth:'ah',delay:.85,rise:.25,fall:.4,wobble:1.5});voice.chord([50,57],1.9,V*.5,{delay:.85,rise:.6})},
   beaten(){cut();let at=.5;for(const [n,l] of [[57,.8],[53,.8],[55,.9],[50,1.5]]){sing(n,l,V*.8*(1-at*.09),{...o,mouth:'hum',delay:at,rise:.15,fall:.5,breath:.12});at+=l*.94}}
  };
 },null)};
 return {zealot,rook};
}
// The music box and what becomes of it, the heavy slab, the singing in the hall.
export function extras(audio){
 let due=0,step=0,part=null,partOf=null,sung=0,verse=0;const voice=choir(audio);
 return {
  // Plays the lullaby for as long as it is called. near is 0 to 1.
  lullaby(near){
   const c=audio.ctx;if(!c||!audio.enabled||c.state!=='running'||near<=.02)return;
   if(c.currentTime<due)return;if(c.currentTime-due>3)step=0;
   const n=lullaby[step++%lullaby.length];due=c.currentTime+(step%16===0?2.6:.62);if(!n)return;
   const f=note(n+12),v=.05*near;audio.tone(f,v,1.9,0,'sine',.004,.999);audio.tone(f*2.76,v*.32,.7,0,'sine',.003);audio.tone(f*5.4,v*.12,.3,0,'sine',.002);audio.brush(6800,.03,v*.5);
  },
  // The choir of warehouse 7, for as long as it is called. Behind the door only
  // the low half of it comes through.
  hymn(near,muffled=false){
   const c=audio.ctx;if(!c||!audio.live)return;const t=c.currentTime;
   if(partOf!==c){part=[c.createGain(),c.createBiquadFilter()];part[1].type='lowpass';part[1].Q.value=.5;part[0].gain.value=0;part[0].connect(part[1]);part[1].connect(audio.world);partOf=c;sung=0}
   part[0].gain.cancelScheduledValues(t);part[0].gain.setTargetAtTime(near*(muffled?.6:.75),t,.25);part[0].gain.setTargetAtTime(0,t+.4,.35);part[1].frequency.setTargetAtTime(muffled?430:5200,t,.1);
   if(near<=.02||t<sung)return;if(t-sung>3)verse=0;
   const i=verse++%4,beat=1.24,to=part[0];sung=t+4*beat;
   for(const [k,n] of under[i].entries())voice.sing(n,4*beat+.5,.062,{to,crowd:3,mouth:k?'oh':'oo',rise:.7,fall:.25,pan:(k-1)*.5,size:.94});
   for(let k=0;k<4;k++){const n=lullaby[i*4+k];if(n)voice.sing(n,beat*(lullaby[i*4+k+1]===null?1.9:1.12),.085,{to,delay:k*beat,crowd:4,mouth:'ah',rise:.22,fall:.35,pan:.15,size:1.1})}
  },
  smash(){audio.brush(2100,.32,.5,0,1.1);audio.brush(520,.42,.42,.02,.8);for(const [i,f] of [1870,1410,2230,980,1630,760].entries())audio.tone(f,.07,.9-.08*i,.03+.07*i,'triangle',.003,.93,(i%3-1)*.4);audio.tone(110,.2,1.4,.02,'sine',.01,.5)},
  slab(length=2){audio.brush(190,length,.55,0,.5);audio.brush(640,length*.9,.24,.05,.45);audio.brush(95,.7,.6,length*.86,.6);audio.tone(48,.2,length,0,'triangle',.3,.8);audio.sample('ds_kalk_rieseln',-28,{delay:length*.4,echo:1});audio.sample('ds_kalk_rieseln',-26,{delay:length*.9,echo:1})},
  throw(){audio.brush(4300,.36,.2,.12,1.4);audio.brush(7600,.5,.12,.26,1.5);audio.tone(1240,.03,.9,.26,'sine',.02,1.3)}
 };
}
