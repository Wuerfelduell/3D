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
  out.gain.value=0;out.gain.setValueAtTime(.0001,t);out.gain.exponentialRampToValueAtTime(vol,t+Math.min(rise,length*.5));out.gain.setValueAtTime(vol,t+Math.max(Math.min(rise,length*.5),length*(1-fall)));out.gain.exponentialRampToValueAtTime(.0001,t+length);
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
  return {stop(sec=.05){const now=c.currentTime;if(now>stop)return;if(out.gain.cancelAndHoldAtTime)out.gain.cancelAndHoldAtTime(now);else out.gain.cancelScheduledValues(now);out.gain.setTargetAtTime(0,now,sec);for(const [o] of all)try{o.stop(now+sec*6)}catch{}}};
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
 // Case 4. All of these take the seconds until the blow, one number or a list.
 const list=t=>Array.isArray(t)?t:[t],one=t=>list(t)[0];
 // Felix the prompter: a small man whose mouth opens, and stolen women sing.
 const felix=()=>body(({fresh,sing,hit,cut})=>{
  const V=.085,her={crowd:2,size:1.16,breath:.08},him={crowd:1,size:1.04,breath:.16},glass=(delay,v=1)=>{for(const f of [2210,3320,4710])audio.tone(f,.018*v,.6,delay,'sine',.002,.997)};
  const throng=(notes,length,o)=>notes.forEach((n,i)=>sing(n,length,V*1.5/Math.sqrt(notes.length),{...her,pan:(i/(notes.length-1||1)-.5)*1.4,...o}));
  return {
   // Each time another voice, thrown like a stone.
   aria(times){fresh();let from=0;list(times).forEach((at,i)=>{sing(i?74:69,at-from,V*.8,{...her,delay:from,slide:3,rise:(at-from)*.7,fall:.06,pan:i?.3:-.3});sing(i?79:76,.34,V*1.4,{...her,delay:at-.05,slide:-5,rise:.02});hit('swing',-27,{delay:Math.max(0,at-.1),rate:1.3});from=at})},
   choir(times){fresh();list(times).forEach((at,i)=>throng([[57,65,69],[58,65,70],[60,67,72],[62,69,77]][i%4],.3,{delay:Math.max(0,at-.1),rise:.07,fall:.35,mouth:i%2?'ah':'eh'}))},
   // One woman climbs and holds. A breath of nothing, then the scream.
   high(at){at=one(at);fresh();sing(69,at*.4,V*.7,{...her,mouth:'oo',slide:5,rise:.3,fall:.1});sing(74,at*.6-.2,V,{...her,delay:at*.38,slide:3,rise:.2,fall:.02,wobble:2.2});throng([81,84,86],.5,{delay:at-.05,slide:-2,rise:.015,rough:.15});glass(at,1.6)},
   whisper(at){at=one(at);fresh();for(let i=0;i<4;i++)audio.brush([2600,3900,2100,4800][i],at*.2,.22,i*at*.2,1);hit('swing',-26,{delay:Math.max(0,at-.1),rate:1.15});sing(57,.2,V*1.3,{...him,mouth:'eh',delay:at-.05,slide:-3,rise:.015})},
   // The voices tangle: everyone sings something else and slips.
   open(){cut();[64,71,66,74,61].forEach((n,i)=>sing(n,1.7-.12*i,V*.62,{...her,crowd:1,delay:i*.09,slide:i%2?-6:4,wobble:4,rise:.06,fall:.6,pan:(i-2)*.4}));glass(.1)},
   hurt(heavy){cut();sing(heavy?60:62,heavy?.38:.24,V*1.4,{...him,mouth:'eh',slide:-6,rise:.015,rough:.35});if(heavy)glass(.02)},
   stagger(){cut();sing(59,.7,V*1.4,{...him,mouth:'oh',slide:-9,rise:.02,rough:.3});throng([72,77],.9,{delay:.1,slide:-8,rise:.05,fall:.7})},
   phase(){cut();throng([57,62,65,69,74,77],2.2,{rise:.9,fall:.3,slide:2,mouth:'ah'});glass(1.2,1.5)},
   beaten(){cut();throng([74,69,65],1.6,{slide:-5,rise:.05,fall:.8,mouth:'oo'});sing(57,1.5,V,{...him,mouth:'oo',delay:1.2,rise:.3,fall:.7,breath:.3,slide:-2})}
  };
 },null);
 // A ghost of gas: no throat, only pipes that breathe.
 const gasghost=()=>body(({fresh,sing,hit,cut})=>{
  const V=.12,pipe={mouth:'oo',size:.72,crowd:2,breath:.35,wobble:.4},puff=(at,l=.5,v=.4)=>{audio.brush(1900,l,v,Math.max(0,at),.9);audio.brush(700,l*1.2,v*.9,Math.max(0,at),.6)},draw=(from,at)=>{sing(38,at-from,V*.8,{...pipe,delay:from,slide:9,rise:(at-from)*.85,fall:.04})};
  return {
   breath(times){fresh();let from=0;for(const at of list(times)){draw(from,at);puff(at-.05,.6,.5);from=at+.1}},
   flicker(times){fresh();list(times).forEach((at,i)=>{sing(50+i*2,.16,V*.8,{...pipe,delay:Math.max(0,at-.16),rise:.1,fall:.1});puff(at-.04,.2,.42);audio.tone(1300+180*i,.02,.12,Math.max(0,at-.16),'triangle',.05,1.15,i%2?.4:-.4)})},
   // A kettle about to give way: the whistle climbs until it bursts.
   burst(at){at=one(at);fresh();draw(0,at);for(const m of [1,1.503])audio.tone(520*m,.05,at,0,'sine',at*.8,2.3);audio.brush(3600,at,.12,0,1.1);hit('hit_heavy',-22,{delay:at-.02,rate:.6,echo:1});puff(at,1.1,.7)},
   hurt(){cut();hit('bh_dampf_austritt',-25);sing(50,.3,V*.8,{...pipe,slide:-7,rise:.02})},
   stagger(){cut();hit('bh_dampf_austritt',-22,{rate:.75});sing(47,1.2,V,{...pipe,slide:-9,rise:.03,fall:.7});for(let i=0;i<4;i++)audio.brush(1500,.12,.3,.3+i*.19,.8)},
   phase(){cut();sing(33,2,V*1.2,{...pipe,slide:12,rise:1.2,fall:.2});sing(39,2,V,{...pipe,slide:12,rise:1.2,fall:.2});puff(1.7,1.2,.6)},
   beaten(){cut();audio.brush(2600,3.2,.3,0,1);audio.brush(800,2.6,.3,.1,.6);sing(45,2.6,V,{...pipe,slide:-14,rise:.05,fall:.85});for(const [i,d] of [.9,1.25,1.5,1.66].entries())audio.tone([890,1230,760,1010][i],.05,.5,d,'triangle',.001,.98)}
  };
 },null);
 // A watchman of brass. He counts before he strikes.
 const clockguard=()=>body(({fresh,hit,cut})=>{
  const tick=(d,odd,l=-24)=>audio.clockwork(l,Math.max(0,d),odd),ring=(n,d,v=.07)=>{audio.toll(n,v,1.6,Math.max(0,d));if(n<50)audio.toll(n+12,v*.8,1.3,Math.max(0,d))},arm=(at,l=-23)=>{hit('swing_heavy',l,{delay:Math.max(0,at-.14),rate:.72});ring(57,at,.04)};
  const winding=(from,to)=>{for(let d=from,i=0;d<to-.06;d+=.075-.02*i/40,i++)audio.brush(2300+i*45,.03,.35,d,1.2)};
  return {
   tick(at){at=one(at);fresh();tick(at-.66,false);tick(at-.33,true);arm(at)},
   quarter(times){fresh();list(times).forEach((at,i)=>{tick(at-.2,i%2);ring([64,60,62,55][i%4],at,.06);hit('swing',-24,{delay:Math.max(0,at-.1),rate:.75})})},
   // It winds up, strikes twelve, and the ring goes out.
   hour(at){at=one(at);fresh();winding(.05,at-.35);audio.tone(110,.09,at,0,'triangle',at*.8,1.5);ring(45,at,.13);hit('hit_heavy',-23,{delay:at,rate:.7,echo:1});arm(at,-22)},
   stuck(){cut();for(let i=0;i<7;i++){const d=i*.17+.04*Math.random();audio.clockwork(-26,d,i%3===0);audio.brush(1100,.1,.3,d+.05,.8)}audio.tone(240,.04,1.2,0,'sawtooth',.1,.8)},
   hurt(heavy){cut();hit('block',heavy?-19:-22,{rate:.8});ring(heavy?50:62,0,.035)},
   stagger(){cut();hit('guard_break',-22,{rate:.75});for(let i=0;i<9;i++)audio.tone(1500-90*i,.03,.12,i*.07,'triangle',.001,.96)},
   phase(){cut();winding(0,1.1);for(let i=0;i<3;i++)ring(45,1.15+i*.3,.1)},
   beaten(){cut();let d=0;for(let i=0;i<8;i++){tick(d,i%2,-23-i);d+=.16*1.28**i}ring(45,d+.1,.09);audio.brush(420,1.4,.2,0,.5)}
  };
 },null);
 // Lorenz Crabb plays the villain, and enjoys every word of it.
 const masked=()=>body(({fresh,sing,hit,cut})=>{
  const V=.13,o={crowd:1,size:.95,breath:.08},ha=(d,n=50,v=1)=>sing(n,.17,V*v,{...o,delay:Math.max(0,d),slide:-3,rise:.02,fall:.5}),blade=(at,l=-25)=>{hit('swing',l,{delay:Math.max(0,at-.1),rate:1.35});for(const f of [2900,4350])audio.tone(f,.014,.35,Math.max(0,at),'sine',.002,.995)};
  const me={
   thrust(at){at=one(at);fresh();sing(47,at-.1,V*.7,{...o,mouth:'oh',slide:5,rise:at*.6,fall:.06});ha(at-.05,57,1.2);blade(at)},
   // He laughs over the false thrust and is silent before the real one.
   feint(times){const [a,b]=list(times);fresh();ha(a-.3,52);ha(a-.1,55);blade(a,-28);if(b){sing(50,.35,V*.8,{...o,mouth:'oh',delay:b-.38,slide:7,rise:.2,fall:.05});ha(b-.03,59,1.3);blade(b)}},
   finale(at){at=one(at);fresh();[50,54,57].forEach((n,i)=>sing(n,at*.2,V*.8,{...o,delay:i*at*.2,rise:.06,fall:.2,wobble:1.6}));sing(62,at*.38,V*1.1,{...o,delay:at*.6,rise:.1,fall:.03,wobble:2});ha(at,57,1.5);blade(at,-22)},
   hurt(heavy){cut();sing(heavy?54:57,heavy?.42:.24,V*2,{...o,mouth:'eh',slide:-7,rise:.015,rough:.4})},
   stagger(){cut();sing(55,.8,V*1.1,{...o,mouth:'oh',slide:-11,rise:.02,rough:.3})},
   phase(){cut();for(let i=0;i<5;i++)ha(i*.19,52+[0,3,5,3,7][i],1+.08*i)},
   beaten(){cut();sing(57,.7,V,{...o,mouth:'oh',slide:-7,rise:.05,fall:.5});for(let i=0;i<3;i++)audio.brush(1300,.3,.45,.9+i*.55,.8)}
  };
  return me;
 },null);
 // Case 5. The old warder of the choir, who conducts with a bell on a stick.
 const warder=()=>body(({fresh,sing,hit,cut})=>{
  const V=.12,o={crowd:1,size:.97,breath:.1},ding=(d,n=76,v=.05)=>audio.toll(n,v,1.1,Math.max(0,d)),stick=(at,l=-24)=>hit('swing_heavy',l,{delay:Math.max(0,at-.12),rate:1.05});
  return {
   baton(times){fresh();list(times).forEach((at,i)=>{sing(i?55:52,.22,V*1.1,{...o,mouth:'eh',delay:Math.max(0,at-.14),slide:-3,rise:.03});stick(at);ding(at+.02,i?79:76)})},
   // One note, for as long as he has breath, and then the bell.
   note(length=2){length=one(length);hit('hit_heavy',-24,{delay:length,rate:.9,echo:1});ding(length,69,.09);fresh();sing(57,length,V*1.1,{...o,mouth:'ah',rise:.25,fall:.08,wobble:1.6});sing(64,length,V*.55,{...o,crowd:2,mouth:'oh',rise:.8,fall:.08})},
   forte(at){at=one(at);fresh();sing(45,at-.1,V*.8,{...o,mouth:'oo',slide:7,rise:at*.7,fall:.04});sing(57,.5,V*1.7,{...o,mouth:'ah',delay:at-.06,slide:-4,rise:.02});stick(at,-21);hit('hit_heavy',-24,{delay:at,rate:.8,echo:1});ding(at,64,.09)},
   hurt(heavy){cut();sing(heavy?50:53,heavy?.4:.24,V*1.3,{...o,mouth:'eh',slide:-6,rise:.015,rough:.4})},
   stagger(){cut();sing(52,.8,V*1.2,{...o,mouth:'oh',slide:-9,rise:.02,rough:.3});ding(.1,71)},
   phase(){cut();for(const n of [45,52,57])sing(n,2,V*.8,{...o,rise:.7,fall:.2,slide:2})},
   beaten(){cut();sing(52,1.6,V,{...o,mouth:'oo',slide:-7,rise:.05,fall:.8,breath:.3});hit('schritt_holz',-24,{delay:.7,rate:.7,echo:1});for(let i=0;i<4;i++)ding(.75+i*.22-.02*i*i,76,.05*.7**i)}
  };
 },null);
 // The voice eater speaks with what it swallowed: snatches of other people.
 const eater=()=>body(({fresh,sing,hit,cut})=>{
  const V=.1,stolen=(d,i,l=.2,v=1)=>{const [n,mouth,size,slide]=[[72,'eh',1.2,-4],[50,'oh',.92,3],[67,'ah',1.12,6],[57,'eh',1,-7]][i%4];sing(n,l,V*v,{crowd:1,size,mouth,slide,delay:Math.max(0,d),rise:.02,fall:.4,breath:.3,pan:i%2?.6:-.6})},gulp=(d,l=.45)=>{sing(40,l,V*1.3,{crowd:2,size:.7,mouth:'oh',slide:-12,delay:Math.max(0,d),rise:.03,rough:.5});audio.brush(520,l,.45,Math.max(0,d),.5)};
  return {
   whisper(times){fresh();list(times).forEach((at,i)=>{audio.brush([3100,4300,2500,5100][i%4],.16,.3,Math.max(0,at-.18),1.1);stolen(at-.12,i);hit('swing',-28,{delay:Math.max(0,at-.08),rate:1.4})})},
   // It breathes in, all voices run backwards into it, then the jaws close.
   swallow(at){at=one(at);fresh();for(const [i,n] of [60,67,71].entries())sing(n,at,V*.6,{crowd:1,size:1.1,mouth:'ah',slide:-12+i*3,rise:at*.9,fall:.03,breath:.4});audio.brush(1500,at,.18,0,1.3);gulp(at-.04);hit('hit_heavy',-23,{delay:at,rate:.7})},
   silence(at){at=one(at);cut();audio.silence(at);gulp(at-.05,.5);for(let i=0;i<4;i++)stolen(at-.03+i*.03,i,.35)},
   hurt(){cut();stolen(0,Math.floor(Math.random()*4),.28,1.7)},
   stagger(){cut();for(let i=0;i<4;i++)stolen(i*.12,i,.4);sing(43,.9,V,{crowd:2,size:.75,mouth:'oh',slide:-10,rise:.03,rough:.5})},
   phase(){cut();for(let i=0;i<7;i++)stolen(i*.16,i,.5);sing(38,1.7,V*1.3,{crowd:2,size:.7,mouth:'oo',slide:14,rise:.9,rough:.4})},
   // Everything it took leaves it, one after the other.
   beaten(){cut();for(const [i,n] of [57,64,69,72,76].entries())sing(n,1.5,V*.8,{crowd:1,size:1.1,mouth:'ah',delay:i*.32,slide:5,rise:.3,fall:.7,pan:(i-2)*.35});audio.brush(700,2.4,.25,0,.5)}
  };
 },null);
 // Bronze that stands up. No mouth, only metal, and a choir somewhere inside.
 const angel=()=>body(({fresh,sing,hit,cut})=>{
  const V=.09,grind=(d,l,v=.3)=>{audio.brush(260,l,v,Math.max(0,d),.5);audio.brush(1250,l,v*.35,Math.max(0,d),.7);audio.tone(92,v*.35,l,Math.max(0,d),'sawtooth',l*.5,1.25)},gong=(n,d,v=.1)=>{audio.toll(n,v,3,Math.max(0,d));audio.toll(n+12,v*.8,2.2,Math.max(0,d))},within=(from,l,v=1)=>{for(const n of [50,57,62])sing(n,l,V*v*.8,{crowd:2,mouth:'oo',size:.95,delay:from,rise:l*.8,fall:.06})};
  return {
   bell(times){fresh();for(const at of list(times)){grind(at-.6,.55);gong(47,at,.07);hit('hit_heavy',-22,{delay:at,rate:.65,echo:1})}},
   echo(times){fresh();for(const at of list(times)){within(Math.max(0,at-.7),.68);gong(52,at,.05)}},
   fall(at){at=one(at);fresh();grind(0,at*.5);within(at*.35,at*.62,1.3);audio.brush(420,.5,.4,at-.35,.6);gong(40,at,.12);hit('hit_heavy',-20,{delay:at,rate:.5,echo:1})},
   skin(){cut();grind(0,.8,.4);for(let i=0;i<6;i++)audio.tone(1900-140*i,.035,.4,i*.09,'triangle',.002,1.02);gong(59,.6,.05)},
   hurt(heavy){cut();hit('block',heavy?-19:-22,{rate:.65});gong(heavy?48:55,0,.04)},
   stagger(){cut();hit('guard_break',-21,{rate:.6,echo:1});gong(45,0,.08);grind(.2,.9)},
   phase(){cut();within(0,1.9,1.5);grind(0,1.7,.35);gong(40,1.9,.14)},
   beaten(){cut();gong(45,0,.12);grind(.3,1.8,.4);for(const [i,d] of [1,1.35,1.6,1.8,2.1].entries())hit(i%2?'block':'hit_heavy',-24,{delay:d,rate:.55+.07*i,echo:1});for(const [i,n] of [62,69,74].entries())sing(n,2.2,V,{crowd:2,size:1.12,delay:1.7+i*.2,slide:2,rise:.7,fall:.6})}
  };
 },null);
 // Miriam conducts. She sings herself, and seven others have to.
 const miriam=()=>body(({fresh,sing,hit,cut})=>{
  const V=.1,she={crowd:1,size:1.13,breath:.12},seven=[57,60,64,65,69,72,76],baton=at=>hit('swing',-26,{delay:Math.max(0,at-.1),rate:1.5}),beatOf=at=>audio.tone(1650,.04,.07,Math.max(0,at-.3),'triangle',.001,.98);
  return {
   baton(times){fresh();list(times).forEach((at,i)=>{beatOf(at);sing(i?67:64,.24,V*1.1,{...she,mouth:'eh',delay:Math.max(0,at-.1),slide:-3,rise:.02});baton(at)})},
   voices(times){fresh();list(times).forEach((at,i)=>{for(const n of [seven[i],seven[i+3]])sing(n,.26,V,{crowd:2,size:1.12,mouth:i%2?'ah':'oh',delay:Math.max(0,at-.08),rise:.04,pan:i%2?.5:-.5});baton(at)})},
   lullaby(length=4){length=one(length);fresh();let at=0;for(const n of [69,65,67,62,64,65,62]){const l=Math.min(.62,length-at);if(l<.2)break;sing(n,l+.08,V*1.1,{...she,mouth:'oo',delay:at,rise:.12,fall:.2,wobble:1.3});at+=.62}},
   // The first stroke. Everyone breathes in, and the bell answers.
   toll(at){at=one(at);fresh();seven.forEach((n,i)=>sing(n,at-.05*i,V*.55,{crowd:1,size:1.12,mouth:'ah',delay:.05*i,rise:at*.8,fall:.03,slide:1,pan:(i-3)*.28}));audio.toll(40,.09,6,at);audio.toll(52,.11,4.5,at);audio.toll(64,.05,3,at);hit('hit_heavy',-22,{delay:at,rate:.55,echo:1})},
   mask(){cut();audio.brush(2300,1.2,.22,0,.6);sing(76,1.5,V*.8,{...she,crowd:2,mouth:'oo',slide:-7,rise:.3,fall:.4});sing(69,1.6,V*.8,{...she,size:1.25,mouth:'oh',delay:.5,slide:4,rise:.4,fall:.4,wobble:2})},
   hurt(heavy){cut();sing(heavy?67:71,heavy?.4:.24,V*1.8,{...she,mouth:'eh',slide:-6,rise:.015,rough:.25})},
   stagger(){cut();sing(69,.9,V*1.2,{...she,mouth:'ah',slide:-9,rise:.02,rough:.2});for(const n of [57,60])sing(n,.8,V*.6,{crowd:1,size:1.1,delay:.1,slide:-4,rise:.05})},
   phase(){cut();seven.forEach((n,i)=>sing(n,2.6,V*.65,{crowd:1,size:1.12,mouth:'ah',delay:i*.12,rise:1.1,fall:.25,slide:2,pan:(i-3)*.28}));audio.toll(45,.14,5,1.6)},
   beaten(){cut();sing(69,1.1,V,{...she,mouth:'oh',slide:-4,rise:.06,fall:.6});sing(65,1.1,V*.8,{...she,mouth:'oo',delay:1.2,rise:.2,fall:.6});sing(62,2,V*.65,{...she,mouth:'oo',delay:2.2,rise:.3,fall:.8,breath:.35})}
  };
 },null);
 // Case 6. The shadow of an officer: breath, but no throat behind it.
 const abzug=()=>body(({fresh,sing,hit,cut})=>{
  const V=.075,cold=(d,l,n=48,v=1,o={})=>sing(n,l,V*v,{crowd:1,size:.88,mouth:'oh',breath:7,wobble:0,delay:Math.max(0,d),rise:l*.6,fall:.3,...o}),blade=(at,l=-24)=>{hit('swing',l,{delay:Math.max(0,at-.1),rate:1.15});for(const f of [2480,3720])audio.tone(f,.016,.4,Math.max(0,at),'sine',.002,.995)};
  return {
   grip(at){at=one(at);fresh();cold(0,at,45,1.2,{slide:7,fall:.05});blade(at,-23);audio.brush(2800,.7,.14,at,.7)},
   flicker(times){fresh();list(times).forEach((at,i)=>{cold(at-.3,.3,50+i*3,1,{mouth:'eh',rise:.2,fall:.1});blade(at)})},
   // It runs along the floor under your feet, then stands up.
   floor(at){at=one(at);fresh();cold(0,.6,55,1.2,{slide:-14});audio.brush(260,at-.5,.35,.4,.5);audio.brush(1200,at-.6,.08,.5,.7);cold(at-.32,.4,41,1.7,{slide:12,rise:.3,fall:.05});blade(at,-21);hit('hit_heavy',-26,{delay:at,rate:.8,echo:1})},
   hurt(heavy){cut();cold(0,heavy?.42:.28,heavy?48:53,1.9,{slide:-5,rise:.015});audio.brush(1700,.25,.3,0,.7)},
   stagger(){cut();cold(0,1,50,1,{slide:-10,rise:.03});audio.brush(600,.9,.3,.05,.5)},
   phase(){cut();for(const n of [38,45,51])cold(0,1.9,n,.5,{slide:5,rise:1.3})},
   beaten(){cut();cold(0,1.9,52,1,{slide:-12,rise:.05,fall:.85});audio.brush(2400,2.2,.2,.3,.6);audio.brush(380,1.6,.25,.2,.5)}
  };
 },null);
 // The negative of a person. Every sound of his begins with its end: it swells and breaks off.
 const negativ=()=>body(({fresh,sing,hit,cut})=>{
  const V=.105,back=(end,l,n,v=1,o={})=>{const d=Math.max(0,end-l);sing(n,end-d,V*v,{crowd:1,size:1.04,mouth:'eh',delay:d,rise:(end-d)*.5,fall:.02,slide:-4,wobble:2.5,breath:.35,...o})},suck=(end,l,f=2400,v=.05)=>{for(const m of [1,1.34,1.78])audio.tone(f*m*.7,v/m,l,Math.max(0,end-l),'sine',l*.93,1.5)};
  return {
   flash(at){at=one(at);fresh();back(at*.55,.6,62);back(at,.55,67,1.1,{slide:7});suck(at,at*.9);audio.play('flashpowder',at)},
   turnabout(times){fresh();list(times).forEach((at,i)=>{back(at,.42,i?60:65,1.2,{mouth:i?'oh':'eh',slide:i?5:-5});suck(at,.3,1900,.035);hit('swing',-24,{delay:Math.max(0,at-.1),rate:.9})})},
   over(at){at=one(at);fresh();for(const [i,n] of [57,58,64].entries())back(at,at*(1-.18*i),n,.9,{mouth:'ah',slide:5,crowd:2});suck(at,at,1500,.06);hit('hit_heavy',-22,{delay:at,rate:1.15,echo:1});audio.brush(3600,.5,.3,at,.9)},
   hurt(heavy){cut();back(.28,.28,heavy?57:62,1.7,{slide:6});if(heavy)suck(.3,.3)},
   stagger(){cut();back(.5,.5,64,1.4,{slide:9});back(1,.45,57,1.4,{slide:9,mouth:'oh'});suck(1,.9,1300)},
   phase(){cut();for(const [i,n] of [52,59,65,70].entries())back(1.8,1.8-.2*i,n,1,{crowd:2,mouth:'ah',slide:3});suck(1.8,1.7)},
   // Developed too far: it all runs back into one bright point.
   beaten(){cut();for(let i=0;i<4;i++)back(.5+i*.45,.44,[67,64,60,55][i],1.1,{slide:4,mouth:i%2?'oh':'eh'});suck(2.4,2.2,1700,.06);audio.play('shutter',2.42)}
  };
 },null);
 // Silver that has seen too many faces: wet glass, rubbed with a finger.
 const slime=()=>body(({fresh,sing,hit,cut})=>{
  const rub=(d,l,f=760,v=1,bend=1.12)=>{for(const [m,g] of [[1,1],[1.006,.8],[2.76,.22]])audio.tone(f*m,.055*g*v,l,Math.max(0,d),'sine',l*.45,bend)},blob=(d,v=1)=>{audio.tone(240,.13*v,.16,Math.max(0,d),'sine',.006,2.1);audio.brush(620,.22,.45*v,Math.max(0,d),.6);audio.brush(2700,.14,.2*v,Math.max(0,d)+.02,1)},chime=(d,n=4,v=1)=>{for(let i=0;i<n;i++)audio.tone(1480+830*Math.random()*i,.035*v,.35,Math.max(0,d)+i*.03,'sine',.001,1.03,Math.random()-.5)};
  return {
   splash(times){fresh();list(times).forEach((at,i)=>{rub(at-.24,.26,620+110*i,1.6);blob(at,1.5);chime(at,3,1.6);hit('swing',-28,{delay:Math.max(0,at-.09),rate:.8})})},
   acid(at){at=one(at);fresh();rub(0,at,520,1.2,1.7);blob(at,1.4);audio.brush(5200,1.2,.3,at,1.2);audio.brush(3100,.9,.22,at+.05,1)},
   wave(at){at=one(at);fresh();rub(0,at,330,1.5,2);rub(at*.3,at*.7,495,1.1,2);blob(at,1.6);hit('wasser_platsch',-23,{delay:at,rate:.75,echo:1});chime(at,8,1.2);audio.brush(900,1,.3,at,.6)},
   hurt(heavy){cut();blob(0,heavy?2.2:1.7);chime(0,heavy?6:3,2);rub(0,.3,heavy?560:700,2.4,.8)},
   stagger(){cut();blob(0,1.3);rub(0,1.1,840,1.5,.55);chime(.1,8,1.2)},
   phase(){cut();rub(0,1.9,300,1.6,2.4);rub(.2,1.7,452,1.4,2.4);chime(1.7,9,1.4)},
   // It lies down and shows the ceiling, nothing else.
   beaten(){cut();rub(0,2.4,880,1.6,.4);for(let i=0;i<5;i++)blob(.2+i*.34,1.1*.78**i);chime(1.9,6,.8);audio.tone(1760,.04,2,2.1,'sine',.4,1)}
  };
 },null);
 // Lucan Mews is young and polite. Twelve others say everything half a beat after him.
 const guest=()=>body(({fresh,sing,hit,cut})=>{
  const V=.115,me={crowd:1,size:1.02,breath:.12},say=(d,l,n,o={},v=1)=>{d=Math.max(0,d);sing(n,l,V*v,{...me,delay:d,...o});for(const [i,m] of [-12,-5,3].entries())sing(n+m,l*1.15,V*v*.33,{crowd:2,size:.92+.12*i,breath:1.6,wobble:.4,...o,delay:d+.13+.045*i,pan:(i-1)*.7})},cane=(at,l=-24)=>{hit('swing_heavy',l,{delay:Math.max(0,at-.12),rate:1.25});audio.tone(520,.05,.12,Math.max(0,at),'triangle',.002,.8)};
  return {
   twelve(times){fresh();list(times).forEach((at,i)=>{say(at-.12,.2,[57,60,62,65][i%4],{mouth:i%2?'ah':'eh',slide:-3,rise:.03});audio.brush(1100+250*i,.3,.35,Math.max(0,at-.05),.6);hit('swing',-28,{delay:Math.max(0,at-.08),rate:.85})})},
   cane(at){at=one(at);fresh();say(at-.18,.26,62,{mouth:'eh',slide:-4,rise:.03});cane(at)},
   powder(at){at=one(at);fresh();say(.1,at*.6,57,{mouth:'oh',slide:5,rise:.4,fall:.1});for(let i=0;i<6;i++)audio.brush(4600,.03,.12,at*.3+i*at*.1,1.4);audio.play('flashpowder',at)},
   // He pulls somebody else's outline round his shoulders.
   borrow(){cut();audio.brush(520,1.6,.3,0,.5);for(const [i,n] of [45,52,57,64].entries())sing(n,1.7,V*.6,{crowd:2,size:.9+.09*i,mouth:'oo',breath:1.8,delay:i*.1,rise:1.1,fall:.2,slide:-3,pan:(i-1.5)*.5});sing(62,.8,V*.9,{...me,mouth:'hum',delay:1.1,rise:.3})},
   // Into one mirror, along all of them, and out of the last.
   fall(at){at=one(at);fresh();say(0,.4,65,{mouth:'ah',slide:5,rise:.05});for(let i=0;i<7;i++)audio.tone([1175,1397,1568,1760,2093,2349,2794][i],.035,.6,.45+i*(at-.8)/7,'sine',.02,1.01,i%2?.7:-.7);say(at-.3,.4,50,{mouth:'oh',slide:9,rise:.25},1.1);cane(at,-21);hit('hit_heavy',-24,{delay:at,rate:.8,echo:1});for(let i=0;i<7;i++)audio.brush(3000+500*i,.1,.25,at+i*.05,1.3)},
   hurt(heavy){cut();say(0,heavy?.4:.24,heavy?57:62,{mouth:'eh',slide:-6,rise:.015},1.2)},
   stagger(){cut();say(0,.85,60,{mouth:'oh',slide:-9,rise:.02},1.2)},
   phase(){cut();for(let i=0;i<12;i++)sing([45,48,52,57][i%4]+(i>7?12:0),2-.09*i,V*.42,{crowd:1,size:.86+.035*i,mouth:['ah','oh','oo'][i%3],breath:1.2,delay:i*.09,rise:1,fall:.2,slide:2,pan:(i-5.5)*.15})},
   // The others leave him one by one. In the end there is only a young man out of breath.
   beaten(){cut();say(0,.7,60,{mouth:'oh',slide:-5,rise:.03});for(let i=0;i<6;i++)sing(52+i*3,.9,V*.42,{crowd:1,size:.9+.06*i,mouth:'oo',breath:1.5,delay:.7+i*.24,slide:6,rise:.2,fall:.7,pan:(i-2.5)*.3});for(let i=0;i<3;i++)audio.brush(1300,.35,.42,2.4+i*.55,.8)}
  };
 },null);
 // Case 7. A man full of water. He tries to speak through it.
 const drowned=()=>body(({fresh,sing,hit,cut})=>{
  const V=.12,bubbles=(from,l,n=8,v=1)=>{for(let i=0;i<n;i++){const d=Math.max(0,from)+l*(i+Math.random()*.7)/n,f=210+420*Math.random();audio.tone(f,.085*v,.075+.05*Math.random(),d,'sine',.006,1.9,Math.random()-.5)}},wet=(d,l,n=43,o={})=>sing(n,l,V,{crowd:2,size:.8,mouth:'oh',rough:.55,breath:.2,rise:.05,delay:Math.max(0,d),...o}),slosh=(d,v=.4)=>{audio.brush(520,.7,v,Math.max(0,d),.5);audio.brush(1500,.45,v*.5,Math.max(0,d)+.05,.7)};
  return {
   // It rises in him, then it comes out of his mouth.
   surge(at){at=one(at);fresh();wet(0,at,40,{slide:9,rise:at*.8,fall:.04});bubbles(at*.25,at*.7,10);slosh(at-.04,.45);hit('wasser_platsch',-23,{delay:at,rate:.8,echo:1})},
   gurgle(times){fresh();list(times).forEach((at,i)=>{wet(at-.22,.3,[45,48,42][i%3],{slide:i%2?4:-5});bubbles(at-.25,.4,5);hit('swing_heavy',-27,{delay:Math.max(0,at-.1),rate:.75})})},
   // Down into his own puddle, and up again beside you.
   drag(at){at=one(at);fresh();slosh(.15);wet(0,.8,47,{slide:-14});bubbles(.6,at-.7,12,.8);audio.brush(330,at-.7,.22,.6,.5);wet(at-.18,.5,38,{slide:10});slosh(at-.05,.65);hit('wasser_platsch',-20,{delay:at-.03,rate:.65,echo:1})},
   hurt(heavy){cut();wet(0,heavy?.42:.26,heavy?43:47,{slide:-5,rise:.015});bubbles(.05,.3,heavy?6:3);if(heavy)slosh(0,.35)},
   stagger(){cut();wet(0,.9,45,{slide:-9});slosh(.1,.5);bubbles(.2,1,9)},
   phase(){cut();wet(0,1.8,36,{slide:12,rise:1});bubbles(.2,1.6,16);slosh(1.7,.6)},
   // The water leaves him, then there is one clear breath.
   beaten(){cut();wet(0,1.3,43,{slide:-12,fall:.7});hit('wasser_platsch',-20,{delay:.5,rate:.6,echo:1});for(let i=0;i<4;i++)slosh(.6+i*.45,.4*.7**i);bubbles(.8,2,12,.7);sing(52,1.3,V*.6,{crowd:1,size:.95,mouth:'oh',breath:1.5,delay:2.3,rise:.5,fall:.6,slide:-2})}
  };
 },null);
 // Dream threads that breathe like a sleeping child.
 const weave=()=>body(({fresh,sing,hit,cut})=>{
  const V=.085,kid={crowd:1,size:1.3,breath:.5},sigh=(d,l,v=1)=>sing(65,l,V*.55*v,{...kid,mouth:'eh',breath:5,delay:Math.max(0,d),rise:l*.5,fall:.4,wobble:0}),strings=(d,n=5,v=1,up=1)=>{for(let i=0;i<n;i++)audio.tone([659,784,988,1175,1319,1568][i%6],.032*v,.5,Math.max(0,d)+i*.022,'triangle',.002,up?1.03:.9,(i%3-1)*.6)},whip=at=>{audio.brush(3300,.13,.4,Math.max(0,at-.05),1.3);hit('swing',-27,{delay:Math.max(0,at-.09),rate:1.5})};
  return {
   spin(times){fresh();list(times).forEach((at,i)=>{strings(at-.14,3+i);whip(at);sing([72,76,74,79][i%4],.16,V*.8,{...kid,mouth:'oh',delay:Math.max(0,at-.1),rise:.04})})},
   // The cradle song, sung by somebody who sleeps.
   lullaby(length=2.7){length=one(length);fresh();let at=0;for(const n of [69,65,67,62,64]){const l=Math.min(.58,length-at);if(l<.2)break;sing(n,l+.12,V*1.2,{...kid,mouth:'oo',delay:at,rise:.14,fall:.3,wobble:.6});sing(n-12,l+.12,V*.5,{crowd:2,size:1.1,mouth:'hum',delay:at,rise:.2});at+=.58}strings(length,6,1.3);whip(length)},
   tear(at){at=one(at);fresh();sigh(0,at*.8,1.4);for(let i=0;i<9;i++)audio.brush(1900+260*i,.04,.12+.03*i,at*.35+at*.6*i/9,1.2);audio.brush(2600,.35,.55,at-.03,.8);strings(at,6,1.3,0);hit('swing_heavy',-24,{delay:Math.max(0,at-.1),rate:1.1})},
   // A child draws in air for a scream, and the dream lets it out.
   nightmare(at){at=one(at);fresh();sigh(0,at*.55,1.7);for(const [i,n] of [50,51,57].entries())sing(n,at,V*.8,{crowd:2,size:.9,mouth:'oo',rise:at*.85,fall:.03,slide:3+i,rough:.2});sing(81,.6,V*1.3,{...kid,crowd:3,mouth:'ah',delay:at-.05,slide:-6,rise:.02,fall:.6});hit('hit_heavy',-22,{delay:at,rate:.6,echo:1});strings(at,6,1.4,0)},
   hurt(heavy){cut();strings(0,heavy?5:3,1.4,0);sing(76,.24,V*1.2,{...kid,mouth:'eh',slide:-5,rise:.015})},
   stagger(){cut();strings(0,6,1.6,0);sigh(.1,1.1,2);sing(72,.8,V,{...kid,mouth:'oh',slide:-8,rise:.05})},
   phase(){cut();sigh(0,.9,2);for(const [i,n] of [57,60,64,69].entries())sing(n,1.7,V*.9,{...kid,crowd:2,mouth:'ah',delay:.2+i*.12,rise:.9,slide:2,pan:(i-1.5)*.5});strings(1.6,6,1.5)},
   // It comes apart thread by thread. Behind it a child sleeps on.
   beaten(){cut();for(let i=0;i<10;i++)audio.tone([1568,1319,1175,988,784,659][i%6]*(i>5?.5:1),.045,.9,i*.17,'triangle',.002,.8,(i%3-1)*.6);sing(69,1.4,V,{...kid,mouth:'oo',slide:-4,rise:.1,fall:.7});sigh(1.6,.9,1.8);sigh(2.7,1.1,1.5)}
  };
 },null);
 // Miss Wren never raises her voice.
 const wren=()=>body(({fresh,sing,hit,cut})=>{
  const V=.09,she={crowd:1,size:1.12,breath:.18},snip=at=>{for(const [f,d] of [[3100,-.05],[4200,0]]){audio.tone(f,.04,.2,Math.max(0,at+d),'triangle',.001,.97);audio.brush(f*1.3,.05,.3,Math.max(0,at+d),1.2)}hit('swing',-26,{delay:Math.max(0,at-.1),rate:1.3})},lash=(at,i)=>{audio.brush(3600+300*i,.12,.4,Math.max(0,at-.04),1.3);audio.tone([988,1319,1175,1568][i%4],.05,.35,Math.max(0,at),'triangle',.001,.86,i%2?.5:-.5)};
  return {
   shears(times){fresh();list(times).forEach((at,i)=>{sing(i?64:67,.3,V,{...she,mouth:'hum',delay:Math.max(0,at-.35),rise:.08,slide:-1});snip(at)})},
   threads(times){fresh();sing(64,list(times)[0],V*.9,{...she,mouth:'hum',slide:3,rise:.2,fall:.1});list(times).forEach((at,i)=>{lash(at,i);hit('swing',-29,{delay:Math.max(0,at-.08),rate:1.6})})},
   lullaby(length=2.9){length=one(length);fresh();let at=0;for(const n of [69,65,67,62,64]){const l=Math.min(.6,length-at);if(l<.2)break;sing(n,l+.1,V*1.25,{...she,mouth:at?'hum':'oo',delay:at,rise:.15,fall:.25,wobble:1.1});at+=.6}lash(length,1);lash(length+.05,3)},
   // She lifts the whole canal, very slowly, and lets it go.
   canal(at){at=one(at);fresh();sing(57,at,V*1.1,{...she,crowd:2,mouth:'oo',slide:7,rise:at*.8,fall:.05});audio.brush(420,at,.14,0,.5);for(let i=0;i<9;i++)audio.tone(260+50*i,.04,.09,at*(.2+.08*i),'sine',.006,1.8,Math.random()-.5);hit('wasser_platsch',-22,{delay:at,rate:.6,echo:1});audio.brush(380,1.3,.4,at,.5);audio.brush(1300,1,.25,at+.08,.6)},
   shield(){cut();for(let i=0;i<8;i++)audio.tone(523*2**([0,3,7,10,12,15,19,22][i]/12),.075,1.1-.08*i,i*.07,'triangle',.004,1.01,(i%3-1)*.6);sing(74,.9,V*.8,{crowd:1,size:1.3,mouth:'oo',breath:.4,delay:.4,rise:.3,fall:.5})},
   hurt(heavy){cut();sing(heavy?64:67,heavy?.36:.22,V*3,{...she,mouth:'eh',slide:-4,rise:.015,breath:.4})},
   stagger(){cut();sing(66,.8,V*1.6,{...she,mouth:'oh',slide:-7,rise:.02,breath:.4});for(let i=0;i<5;i++)audio.tone(1319-150*i,.03,.4,i*.06,'triangle',.001,.85)},
   // The web opens behind her, and the children breathe in with her.
   phase(){cut();sing(57,2.2,V*1.3,{...she,crowd:3,mouth:'hum',slide:5,rise:1.4});for(const [i,n] of [69,72,76].entries())sing(n,2,V*.8,{crowd:2,size:1.3,mouth:'oo',breath:.5,delay:.2,rise:1.2,pan:(i-1)*.6});for(let i=0;i<10;i++)audio.tone(330*2**(i*3/12),.035,.9,.3+i*.13,'triangle',.003,1.02,(i%3-1)*.6)},
   beaten(){cut();sing(67,.8,V*1.4,{...she,mouth:'oh',slide:-3,rise:.05,fall:.6});for(let i=0;i<8;i++)audio.tone(1760-170*i,.04,.8,.3+i*.16,'triangle',.001,.8,(i%3-1)*.5);sing(65,.7,V,{...she,mouth:'hum',delay:1.4,rise:.15});sing(62,1.5,V*.8,{...she,mouth:'hum',delay:2.1,rise:.2,fall:.8,breath:.5})}
  };
 },null);
 // Case 9. Light that dripped out of a telescope, with the voice of a singer who died of it.
 const chip=(at,step,l=-27)=>audio.sample('starling_stern',l,{echo:.8,delay:Math.max(0,at),rate:2**(step/12)});
 const starlight=()=>body(({fresh,sing,hit,cut})=>{
  const V=.09,diva={crowd:2,size:1.17,breath:.12},torn=(d,l,n,o={},v=1)=>{const c=l*.45;sing(n,c,V*v,{...diva,mouth:'ah',delay:Math.max(0,d),rise:.05,fall:.05,...o});sing(n-1,l-c-.05,V*v*.8,{...diva,crowd:1,mouth:'eh',rough:.45,delay:Math.max(0,d)+c+.05,rise:.02,fall:.4,...o})},shine=(end,l,v=.045)=>{for(const m of [1,1.5,2.24])audio.tone(1180*m,v/m,l,Math.max(0,end-l),'sine',l*.93,1.25)};
  return {
   sparks(times){fresh();list(times).forEach((at,i)=>{shine(at,.22,.05);chip(at,[0,3,7,10][i%4],-24);hit('swing',-27,{delay:Math.max(0,at-.09),rate:1.45})})},
   // Her great aria, until it tears.
   voice(length=2.6){length=one(length);fresh();let d=0;for(const [n,l] of [[74,.5],[77,.35],[81,.95],[79,.4],[76,.4]]){const k=Math.min(l,length-d);if(k<.15)break;sing(n,k+.08,V*1.15,{...diva,mouth:'ah',delay:d,rise:.09,fall:.2,wobble:2});d+=l}chip(length,12,-22);torn(length-.04,.5,82,{slide:-9})},
   whip(at){at=one(at);fresh();shine(at,at*.8);torn(at-.55,.5,69,{slide:5});audio.brush(3500,.2,.5,Math.max(0,at-.06),1.1);hit('swing_heavy',-24,{delay:Math.max(0,at-.12),rate:1.3});chip(at,5,-24)},
   // It draws in all its light. Late, very late, it lets go.
   glare(at){at=one(at);fresh();shine(at,at,.08);for(const [i,n] of [57,62,69].entries())sing(n,at-.05,V*.75,{...diva,mouth:'oo',slide:4,rise:at*.85,fall:.03,pan:(i-1)*.5});hit('hit_heavy',-21,{delay:at,rate:.9,echo:1});audio.brush(4200,.8,.4,at,.8);for(let i=0;i<5;i++)chip(at+i*.05,12-i*3,-26)},
   hurt(heavy){cut();torn(0,heavy?.42:.26,heavy?72:77,{slide:-6,rise:.015},1.3);chip(0,heavy?0:7,-27)},
   stagger(){cut();torn(0,1,76,{slide:-9},1.4);for(let i=0;i<5;i++)chip(i*.09,12-i*3,-28)},
   phase(){cut();shine(1.7,1.7,.08);for(const [i,n] of [62,69,74,77].entries())sing(n,1.8,V*.9,{...diva,mouth:'ah',delay:i*.09,rise:1.2,fall:.12,slide:2,pan:(i-1.5)*.4});chip(1.75,12,-22)},
   // She finishes the phrase after all, softly, and is gone.
   beaten(){cut();for(let i=0;i<7;i++)chip(i*.11,14-i*2,-28);for(const [n,d,l] of [[77,.6,.55],[76,1.15,.55],[74,1.7,1.7]])sing(n,l,V*.9,{...diva,crowd:1,mouth:'oo',delay:d,rise:.12,fall:.6})}
  };
 },null);
 // Professor Starling: old, polite, and thoroughly amused.
 const starling=()=>body(({fresh,sing,hit,cut})=>{
  const V=.12,he={crowd:1,size:.97,breath:.22,wobble:1.5},chuckle=(d,n=3,v=.8)=>{for(let i=0;i<n;i++)sing(55-i*1.5,.11,V*v*(1-.12*i),{...he,mouth:i%2?'ah':'eh',delay:Math.max(0,d)+i*.15,slide:-2,rise:.015,fall:.5})},lens=(at,l=-25)=>{hit('swing',l,{delay:Math.max(0,at-.1),rate:1.1});for(const f of [1760,2637])audio.tone(f,.03,.4,Math.max(0,at-.02),'sine',.002,1.01)};
  return {
   lens(times){fresh();list(times).forEach((at,i)=>{sing(i?53:57,.24,V,{...he,mouth:i?'oh':'eh',delay:Math.max(0,at-.18),slide:-3,rise:.03});lens(at)})},
   rain(times){const all=list(times);fresh();chuckle(0,2,.6);all.forEach((at,i)=>{audio.tone(note(86-i*2),.035,.2,Math.max(0,at-.2),'sine',.16,.6);chip(at,[12,10,7,5,3][i%5],-24);hit('swing',-29,{delay:Math.max(0,at-.08),rate:1.5})})},
   // He opens a jar. A young man calls out of it.
   voice(length=2.8){length=one(length);fresh();audio.tone(620,.06,.12,0,'triangle',.002,1.6);for(const [i,[n,l]] of [[62,.55],[65,.75],[64,.5],[60,.7]].entries()){const d=.25+i*.62;if(d+l>length)break;sing(n,l,V*.95,{crowd:1,size:1.05,breath:.6,mouth:i%2?'ah':'oh',delay:d,rise:.12,fall:.3,wobble:1.5,slide:-1,pan:-.3})}for(const n of [45,52])sing(n,length,V*.4,{...he,crowd:2,mouth:'hum',rise:1.2,fall:.05});lens(length,-23)},
   // A thread of light, drawn out of you.
   harvest(at){at=one(at);fresh();sing(50,at,V*.8,{...he,mouth:'oo',slide:3,rise:at*.6,fall:.08});for(let i=0;i<9;i++)audio.tone(note(64+i*2),.032,.3,at*i/9,'sine',.05,1.02,(i%3-1)*.4);audio.brush(3200,at,.09,0,1);lens(at)},
   // Someone else's shadow, worn like a coat.
   shadow(){cut();audio.brush(520,1,.6,0,.5);audio.brush(1500,.8,.15,.1,.7);sing(57,1.1,V*1.1,{crowd:2,size:1.05,mouth:'oo',breath:2,rise:.7,fall:.2,slide:-3});chuckle(.95,2,.7)},
   star(at){at=one(at);fresh();sing(45,at-.1,V,{...he,mouth:'ah',slide:7,rise:at*.75,fall:.04});audio.tone(1760,.06,at,0,'sine',at*.9,.35);audio.brush(900,at,.16,0,.5);hit('hit_heavy',-20,{delay:at,rate:.65,echo:1});chip(at,0,-22);audio.brush(2600,.9,.35,at,.7)},
   hurt(heavy){cut();sing(heavy?52:56,heavy?.45:.3,V*2.6,{...he,mouth:'eh',slide:-5,rise:.015,rough:.35})},
   stagger(){cut();sing(55,.85,V*1.4,{...he,mouth:'oh',slide:-8,rise:.02,rough:.3});audio.tone(1760,.03,.5,.05,'sine',.002,.8)},
   phase(){cut();chuckle(0,6,1.2);for(let i=0;i<4;i++)chip(.9+i*.18,[0,3,7,12][i],-26)},
   // On one knee. He is still laughing, and that is the worst of it.
   beaten(){cut();sing(52,.9,V*1.1,{...he,mouth:'oh',slide:-5,rise:.04,fall:.6,breath:.6});audio.brush(1300,.4,.35,.95,.8);chuckle(1.6,4,.6);audio.tone(880,.03,1.8,2,'sine',1.5,1.02)}
  };
 },null);
 // The demigod no longer raises his voice, and he no longer breathes between the words.
 const halbgott=()=>body(({fresh,sing,hit,cut})=>{
  const V=.09,calm=(d,l,n,v=1,o={})=>{for(const [m,g,z] of [[0,1,.86],[7,.45,1],[12,.4,1.12]])sing(n+m,l,V*v*g,{crowd:2,size:z,mouth:'oh',breath:.03,wobble:.15,delay:Math.max(0,d),rise:.06,fall:.25,...o})},ring=(at,n,v=.05)=>{for(const m of [1,2.01,3.03])audio.tone(note(n)*m,v/m,.9,Math.max(0,at),'sine',.002,.999)},draw=(at,l,f=440,v=.045)=>{for(const m of [1,1.5,2])audio.tone(f*m,v/m,l,Math.max(0,at-l),'sine',l*.92,1.5)};
  return {
   hand(times){fresh();list(times).forEach((at,i)=>{draw(at,.34,i?590:440);calm(at-.3,.3,i?47:45);hit('swing_heavy',-22,{delay:Math.max(0,at-.12),rate:.9});ring(at,i?76:69)})},
   rain(times){fresh();calm(0,list(times)[0],50,.9,{rise:.3});list(times).forEach((at,i)=>{draw(at,.24,1180-90*i,.04);chip(at,[12,9,7,4,0][i%5],-24);ring(at,[81,78,76,73,69][i%5],.03);hit('swing',-28,{delay:Math.max(0,at-.08),rate:1.3})})},
   // Three beams out of the bare palm.
   burn(times){fresh();list(times).forEach((at,i)=>{draw(at,.42,330*2**(i*3/12),.06);calm(at-.35,.32,43+i*3,.9);audio.tone(1320*2**(i*3/12),.05,.35,at,'sawtooth',.004,.9);audio.brush(4600,.4,.35,at,1);hit('swing',-26,{delay:Math.max(0,at-.05),rate:.7})})},
   // He holds up his arms, and the sky has to come.
   star(at){at=one(at);fresh();calm(0,at*.5,45,.75,{rise:.5});for(const [i,n] of [57,64,69,72,76].entries())sing(n,at*.75,V*.35,{crowd:1,size:1.02+.06*i,mouth:'ah',delay:at*.22+i*.04,slide:2,rise:at*.5,fall:.03,pan:(i-2)*.4});audio.tone(2350,.045,at,0,'sine',at*.92,.25);audio.brush(700,at,.25,0,.5);hit('hit_heavy',-23,{delay:at,rate:.5,echo:1});ring(at,57,.06);for(let i=0;i<6;i++)chip(at+i*.05,12-i*3,-27);audio.brush(1500,1.5,.28,at,.5)},
   hurt(heavy){cut();ring(0,heavy?57:64,.06);calm(0,heavy?.34:.22,heavy?47:50,1.6,{slide:-2,rise:.015})},
   stagger(){cut();calm(0,.9,50,1.05,{slide:-7,rise:.02});draw(.9,.8,880,.04);for(let i=0;i<4;i++)chip(i*.1,10-i*3,-28)},
   phase(){cut();calm(0,2.1,40,1.2,{rise:1.3});for(const [i,n] of [57,64,69,72,76].entries())sing(n,2,V*.5,{crowd:1,size:1.02+.06*i,mouth:'ah',rise:1.5,fall:.08,pan:(i-2)*.4});draw(2.1,2,440,.08);ring(2.1,81,.06)},
   // What is left is an old man with an old man's breath.
   beaten(){cut();calm(0,1.2,50,1.2,{slide:-12,rise:.03,fall:.6});audio.sample('starling_ende',-25,{echo:1,delay:.3,rate:1});sing(53,.8,V,{crowd:1,size:.97,mouth:'oh',breath:.9,wobble:2,delay:1.7,slide:-3,rise:.15,fall:.6});for(let i=0;i<2;i++)audio.brush(1250,.45,.35,2.6+i*.6,.8)}
  };
 },null);
 return {zealot,rook,felix,gasghost,clockguard,masked,warder,eater,angel,miriam,abzug,negativ,slime,guest,drowned,weave,wren,starlight,starling,halbgott};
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
