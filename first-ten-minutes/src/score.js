// The music of every fight. Several opponents share a recording, so each one
// gets its own version: another tempo and key (semis moves both, like a record
// that runs slower), another colour, or backwards, and a part of its own that
// is played live and in time with the recording.
const hz=n=>440*2**((n-69)/12);
// Seconds of one beat, and where in the file a bar of four begins.
export const grid={tune_fight:[.65258,.009],tune_rook:[.65216,1.704],tune_angel:[.57689,.869],tune_guest:[.46875,1.764],tune_star:[.66646,.24]};
// tune, semis, gain and live (level of its own part) in dB, low and high: filters in Hz, back: played backwards.
// part(b,k,hot) is called for every beat k. hot: the second half of the fight.
// Notes are written in the key of the recording: D minor, tune_angel E minor.
export const scores={
 hound:{tune:'tune_fight'},rook:{tune:'tune_rook'},angel:{tune:'tune_angel'},guest:{tune:'tune_guest'},halbgott:{tune:'tune_star'},
 // Case 2 and 3. A death knell over a low hum; a drum that keeps the choir together.
 warden:{tune:'tune_fight',semis:-2,part(b,k,hot){if(k%(hot?4:8)===0)b.bell(62,.075,0);if(k%8===0){b.hum(50,7.4,.04);b.hum(57,7.4,.03)}}},
 zealots:{tune:'tune_fight',semis:1,part(b,k,hot){if(k%2===0)b.drum(.2);if(k%4===3){b.drum(.12,.5);if(hot)b.drum(.14,.75)}if(k%8<4)b.hum([50,50,53,48][k%4],.8,.05,0,'oh')}},
 // Case 4. Gas that swells and goes out, a workshop, bottles and a pulse, a clock, a stage, a violin.
 gasgeist:{tune:'tune_fight',semis:-3,live:3,part(b,k,hot){if(k%4===2)b.air(2600,1.9,.09,0,1);if(k%4===0)b.pluck([81,77,76,74][k/4%4],.03,2.6);if(hot&&k%4===2)b.pluck(86,.022,1.6,.5)}},
 schlotgeist:{tune:'tune_fight',semis:-5,low:1900,gain:1.5,live:6,part(b,k,hot){const n=k%4;if(n===0||n===2)b.anvil(.1,n?.5:0,n?74:69);if(hot&&n===3)b.anvil(.06,.5,77);if(n===1)b.air(700,1.1,.12,0,.2)}},
 kanalgeist:{tune:'tune_angel',semis:1,live:6,part(b,k,hot){if(k%8===0)b.air(520,4,.12,0,.5);for(const [i,d] of [[k*5%7,0],[k*3%5,.62]])if((k*7+i)%3||hot)b.drip([83,79,88,76,86,81,91][i],.04,d)}},
 vale:{tune:'tune_guest',semis:-3,live:3,part(b,k,hot){if(k%4===0){b.drum(.17);b.drum(.11,.55)}if(k%2===0||hot)b.glass([74,81,77,86,74,82,79,81][(hot?k:k/2)%8],.035,k%2?.5:0)}},
 clockguard:{tune:'tune_angel',semis:3,live:8,part(b,k,hot){b.tick(k%2?940:1240,.075);if(hot)b.tick(1650,.03,.5);if(k%16===0)b.bell(64,.06)}},
 masked:{tune:'tune_rook',semis:3,live:6,part(b,k,hot){const n=k%4;b.tick(1850,.05,.5);if(n===1||n===3)for(const d of [0,.17,.34])b.tick(2150,.055,d);if(hot&&n===0)b.pluck([74,77,81,82][k/4%4],.05,.5,0,'triangle')}},
 harker:{tune:'tune_fight',semis:4,high:170,part(b,k,hot){const n=k%8;for(const [i,m,d] of [[0,50,0],[1,53,.5],[3,57,0],[4,56,0],[5,55,.5],[7,53,0]])if(i===n)b.pluck(m,.15,.55,d,'triangle');if(k%2)b.tick(1500,.05);if(hot)b.tick(1900,.035,.5)}},
 felix:{tune:'tune_rook',semis:-2,live:8,part(b,k,hot){if(k%4===0)b.bow([69,74,72,65][k/4%4],hot?2:3.7,.045);if(hot&&k%4===2)b.bow([77,76,69,70][(k-2)/4%4],1.8,.05)}},
 // A shanty on the deck: heave, and heave, and the ship's bell.
 ashdown:{tune:'tune_rook',semis:-4,part(b,k,hot){const n=k%4;if(n===0)b.drum(.24);if(n===1)b.drum(.15,.5);if(n===2)b.drum(.2);if(hot&&n===3)b.drum(.13,.5);if(k%16===0){b.bell(74,.06);b.bell(74,.045,.35)}b.pluck([50,57,53,57,48,55,52,55][k%8],.1,.5,.5,'triangle')}},
 // Case 5. A march under one held note, two brass horns, seven stolen voices.
 guard:{tune:'tune_fight',semis:3,live:2,part(b,k,hot){const n=k%4;b.snare(n?.1:.17);if(n===2||hot)b.snare(.08,.5);if(n===3){b.snare(.08,.5);b.snare(.08,.75)}if(k%8===0)b.hum(69,5.5,.045,0,'oo')}},
 eater:{tune:'tune_rook',semis:-5,low:2200,gain:-.5,live:2,part(b,k,hot){if(k%4===0){b.horn(50,2.6,.09);b.horn(57,2.6,.06)}if(k%8===6)b.horn(56,1.4,.09);if(hot&&k%4===2)b.horn(62,1.2,.06)}},
 miriam:{tune:'tune_angel',semis:-2,live:2,part(b,k,hot){if(k%4===0)for(const n of [[52,59,67],[52,60,69],[54,59,66],[52,59,64]][k/4%4])b.hum(n,3.8,.032,0,'oh');if(hot&&k%2===0)b.pluck([88,83,79,83][k/2%4],.03,1.2)}},
 // Case 6. The print has a shutter in it, the negative runs backwards, silver bubbles.
 abzug:{tune:'tune_fight',semis:-4,live:6,part(b,k,hot){if(k%4===0){b.drum(.18);b.drum(.12,.4)}if(k%4===2||hot&&k%4===3){b.tick(2600,.07);b.tick(1300,.06,.12)}}},
 negativ:{tune:'tune_rook',back:true,semis:1,live:-1,part(b,k,hot){if(k%4===0)b.swell([81,77,74,76][k/4%4],3.8,.05);if(hot&&k%2)b.swell(86,.9,.04)}},
 slime:{tune:'tune_guest',semis:5,part(b,k,hot){for(let i=0;i<(hot?3:2);i++)b.drip([50,57,53,62,55,65,58][(k*3+i*2)%7],.075,i*.33+.12);if(k%8===0)b.air(420,3,.12,0,.4)}},
 // Case 7. Water and a buoy, a loom, a flute that has learned only one song.
 drowned:{tune:'tune_star',semis:-4,low:2600,gain:-1.5,live:2,part(b,k,hot){if(k%4===0)b.air(480,3.8,.17,0,.55);if(k%8===3)b.bell(57,.07,.2);if(hot&&k%8===6)b.bell(62,.05,.6)}},
 weave:{tune:'tune_angel',semis:-4,live:4,part(b,k,hot){b.tick(k%2?430:560,.13);b.tick(720,.06,.5);if(hot)b.tick(860,.05,.75);if(k%4===0)b.pluck([64,71,67,72][k/4%4],.07,1.6,0,'triangle')}},
 wren:{tune:'tune_guest',semis:-4,live:5,part(b,k,hot){const n=[81,0,77,76,74,0,76,77,69,0,74,0,72,74,0,0][k%16];if(n)b.flute(n,[1.8,1,1,1,1.9,1,1,1][k%8],hot?.06:.045)}},
 // Case 9. Light the wrong way round, and a musical box that turns in threes against the bar.
 sternlicht:{tune:'tune_angel',back:true,semis:5,part(b,k,hot){b.glass([88,83,79,76,86,83,78,74][k%8],.03);if(hot)b.glass([91,95][k%2],.022,.5);if(k%8===4)b.swell(76,3.8,.045)}},
 starling:{tune:'tune_guest',semis:2,live:4,part(b,k,hot){const n=k%3;b.glass(n?[77,81][n-1]:[74,72,70,69][Math.floor(k/3)%4],n?.028:.05);if(hot&&!n)b.glass(93,.025,.5)}}
};
// The instruments. d is the delay in beats; everything follows tempo and key.
export function band(audio,out,semis,beat){
 const c=audio.ctx,up=2**(semis/12),soft=(v,t,rise,end)=>{const g=c.createGain();g.gain.value=0;g.gain.setValueAtTime(.00001,t);g.gain.linearRampToValueAtTime(v,t+rise);g.gain.exponentialRampToValueAtTime(.00001,end);g.connect(out);return g};
 let from=0;const when=d=>Math.max(c.currentTime,from+d*beat);
 const osc=(f,v,len,d,type,rise=.004,bend=1)=>{const t=when(d),g=soft(v,t,Math.min(rise,len*.9),t+len),o=c.createOscillator();o.type=type;o.frequency.setValueAtTime(f*up,t);if(bend!==1)o.frequency.exponentialRampToValueAtTime(f*up*bend,t+len);o.connect(g);o.start(t);o.stop(t+len+.02);return o};
 const noise=(f,v,len,d,rise=.003,q=.8)=>{const t=when(d),g=soft(v,t,Math.min(rise,len*.9),t+len),s=c.createBufferSource(),b=c.createBiquadFilter();s.buffer=audio.noise;s.loop=true;b.type='bandpass';b.frequency.value=f;b.Q.value=q;s.connect(b);b.connect(g);s.start(t,Math.random());s.stop(t+len+.02)};
 return {
  at(t){from=t},
  // Lengths of long notes are in beats, those of struck ones in seconds.
  pluck(n,v,len,d=0,type='sine'){osc(hz(n),v,len,d,type);osc(hz(n)*2,v*.3,len*.6,d,'sine')},
  glass(n,v,d=0){osc(hz(n),v,1.1,d,'sine',.002);osc(hz(n)*2.76,v*.35,.35,d,'sine',.002)},
  drip(n,v,d=0){osc(hz(n),v,.2,d,'sine',.006,1.5)},
  bell(n,v,d=0){for(const [m,g,l] of [[.5,.5,3.6],[1,1,3],[1.19,.55,2.4],[1.5,.3,1.8],[2,.45,1.6],[2.74,.15,.9]])osc(hz(n)*m,v*g,l,d,'sine',.003)},
  anvil(v,d=0,n=69){for(const m of [1,2.41,3.87])osc(hz(n)*m,v*.5/m,.5,d,'triangle',.002);noise(2300,v*1.4,.05,d)},
  tick(f,v,d=0){osc(f,v,.045,d,'triangle',.001,.8);noise(f*2.2,v*1.5,.025,d,.001,1.6)},
  drum(v,d=0){osc(165,v,.24,d,'triangle',.003,.5);noise(420,v*1.2,.12,d)},
  snare(v,d=0){noise(1900,v*1.2,.11,d,.002,.5);osc(230,v*.5,.08,d,'triangle',.002,.8)},
  air(f,len,v,d=0,late=.5){noise(f,v,len*beat,d,len*beat*Math.min(.92,late),.6)},
  swell(n,len,v,d=0){for(const [m,g] of [[1,1],[2,.3],[3,.12]])osc(hz(n)*m,v*g,len*beat,d,'sine',len*beat*.88)},
  flute(n,len,v,d=0){const l=len*beat;for(const [m,g] of [[1,1],[2,.22],[3,.08]])osc(hz(n)*m,v*g,l*1.15,d,'sine',.07);noise(hz(n)*up*2,v*.5,l*.7,d,.05,3)},
  bow(n,len,v,d=0){const t=when(d),lfo=c.createOscillator(),deep=c.createGain();lfo.frequency.value=5.3;deep.gain.value=hz(n)*up*.007;lfo.connect(deep);for(const [m,g,w] of [[1,1,'triangle'],[1.003,.35,'sawtooth'],[2,.3,'triangle']]){const o=osc(hz(n)*m,v*g,len*beat*1.1,d,w,.16);deep.connect(o.frequency)}lfo.start(t);lfo.stop(t+len*beat*1.1)},
  horn(n,len,v,d=0){v*=.9;for(const [m,g,w] of [[1,.25,'sawtooth'],[.997,.8,'triangle'],[2,.5,'triangle'],[3,.3,'sine'],[4,.12,'sine']])osc(hz(n)*m,v*g,len*beat,d,w,.22)},
  hum(n,len,v,d=0,mouth='hum'){audio.singer.sing(n+semis,len*beat,v,{to:out,crowd:2,mouth,size:n<60?.92:1.12,rise:Math.min(.4,len*beat*.25),fall:.3,delay:when(d)-c.currentTime,pan:n%2?.3:-.3})}
 };
}
