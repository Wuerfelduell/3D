// Everything you hear. Recordings lie in sound/, src/sounds.js says how loud each
// of them is, and here every sound is asked for by the loudness it should have
// in the game (LUFS). So a new recording never needs a new volume.
import {sounds} from './sounds.js';
<<<<<<< HEAD
import {places4,cues4} from './sound4.js';
import {places5,cues5} from './sound5.js';
=======
import {choir} from './voices.js';
>>>>>>> 03fbc62
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),amp=db=>10**(db/20),pick=a=>a[Math.floor(Math.random()*a.length)];
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
// Variants of one sound end in _1, _2, ...
const groups={};for(const k in sounds)(groups[k]??=[]).push(k),/_\d$/.test(k)&&(groups[k.slice(0,-2)]??=[]).push(k);
// Packing leaves a tiny step where a loop closes. In front of both ends lies the
// same music, so the last tenth of a second slides over into the other one.
function heal(b,loop){
 if(loop)for(let k=0;k<b.numberOfChannels;k++){const d=b.getChannelData(k),r=b.sampleRate,from=Math.round(loop[0]*r),to=Math.round(loop[1]*r),n=Math.round(.1*r);for(let i=1;i<=n;i++){const u=1-i/n;d[to-i]=d[to-i]*(1-u)+d[from-i]*u}}
 return b;
}
// What each place sounds like. bed: what never stops. near: [bed, x0, z0, x1, z1,
// how far it carries, loudness close by]. far: [sound, seconds between, loudness].
const places={
 ashgrove:{tune:'tune_ashgrove',room:'street',bed:{bed_night:-35,bed_wind:-40},near:[['bed_canal',-30,16.6,120,23,11,-32]],
  far:[['glocke_fern',80,-37],['hund_fern',50,-40],['eule',62,-41],['fensterladen',38,-41],['tropfen_rinne',9,-42],['hufe_vorbei',110,-38],['turmuhr_schlag',210,-39],['ratte',75,-44]]},
 yard:{tune:'tune_revier',room:'street',bed:{bed_night:-37,bed_wind:-41},far:[['fensterladen',30,-41],['hund_fern',45,-41]]},
 revier:{tune:'tune_revier',room:'hall',bed:{bed_room:-38},near:[['bed_stove',21.75,18.02,21.75,18.02,8,-33]],far:[['dielen_knarren',26,-41],['ui_schreiben',19,-43],['ui_seite',31,-43],['hufe_vorbei',120,-45]]},
 ebba:{tune:'tune_ebba',room:'yard',bed:{bed_wind:-33},far:[['eule',28,-38],['kraehe',47,-41],['glocke_fern',95,-41],['ds_kalk_rieseln',40,-43]]},
 crypt:{tune:'tune_crypt',room:'crypt',bed:{bed_crypt:-33},far:[['tropfen_rinne',7,-38],['ds_kalk_rieseln',24,-39],['ratte',50,-43]]},
 docks:{tune:'tune_docks',room:'yard',bed:{bed_harbour:-36,bed_wind:-41},near:[['bed_canal',-20,19,80,30,13,-31]],
  far:[['vm_tau_spannt',21,-39],['vm_wrack_knarren',27,-39],['vm_faehre_horn',95,-37],['wasser_platsch',33,-40],['glocke_fern',120,-41],['ratte',60,-43]]},
 warehouse:{tune:'tune_docks',quiet:-6,room:'hall',bed:{bed_hull:-37,bed_wind:-43},near:[['bed_canal',13.6,2.6,16.4,4,9,-34]],far:[['dielen_knarren',22,-39],['vm_tau_spannt',31,-41],['tropfen_rinne',16,-41]]},
<<<<<<< HEAD
 ...places4,...places5
=======
 // Case 4. clock: [seconds between ticks, loudness, x, z, how far it carries]; names with @ are made below.
 nordtor:{tune:'tune_night',quiet:-3,room:'street',bed:{bed_rain:-34,bed_wind:-41},near:[['bed_stove',26,17,26,17,6,-34],['bed_hiss',41,19.6,41,19.6,6,-37]],
  far:[['hufe_vorbei',70,-38],['tropfen_rinne',7,-41],['fensterladen',40,-41],['hund_fern',70,-41],['glocke_fern',110,-39]]},
 theater:{tune:'tune_theater',room:'hall',bed:{bed_room:-41,bed_wind:-46},near:[['bed_record',31,8,31,8,15,-34]],record:[31,8,15],far:[['dielen_knarren',14,-37],['vm_tau_spannt',24,-38],['vm_wrack_knarren',37,-41],['ratte',70,-43]]},
 uhrturm:{tune:'tune_night',quiet:-6,room:'hall',bed:{bed_wind:-38},clock:[1.5,-26,15,3,40],far:[['@coo',17,-39],['@coo',29,-37],['vm_wrack_knarren',33,-41],['@ratchet',21,-39]]},
 gaskanaele:{tune:'tune_crypt',quiet:-4,slow:.84,room:'crypt',bed:{bed_hull:-38},near:[['bed_canal',2,9.2,42,11.6,9,-33],['bed_hiss',22,3.2,22,3.2,13,-29]],clock:[1.5,-36,42,7,42],far:[['tropfen_rinne',5,-38],['ratte',40,-42],['bh_dampf_austritt',26,-41]]},
 sternwarte:{tune:'tune_crypt',quiet:-4,room:'hall',bed:{bed_wind:-36,bed_room:-43},clock:[.75,-44,11,10.4,14],far:[['@ratchet',13,-38],['eule',50,-43],['dielen_knarren',35,-42]]}
>>>>>>> 03fbc62
};
// Echo: length in seconds, how fast the high tones die, share of the sound.
const rooms={street:[.9,.5,.16],yard:[1.3,.62,.12],hall:[1.5,.5,.2],crypt:[3.4,.42,.36]};
const steps={stone:['schritt_pflaster',0,'schritt_nass',-7],wet:['schritt_nass',1],tile:['schritt_fliese',0],wood:['schritt_holz',0],plank:['vm_schritt_steg',1],grass:['schritt_gras',0],gravel:['schritt_kies',0]};
// Short sounds of the page and the story: [sound, loudness, share of echo, delay].
const cues={
 hover:[['ui_hover',-37,0]],click:[['ui_klick',-33,0]],paper:[['ui_seite',-30,.3]],map:[['ui_karte',-28,.3]],
 door:[['tuer_auf',-27,1],['tuer_zu',-26,1,.75]],gate:[['tuer_metall',-29,1],['tuer_zu',-29,1,.95]],
 clue:[['ui_hinweis_neu',-27,.4],['ui_schreiben',-32,.2,.42]],link:[['ui_spur_klick',-26,.3],['ui_schlussfolgerung',-26,.7,.45]],
 spirit:[['geistsicht_an',-26,1]],off:[['geistsicht_aus',-28,1]],deny:[['ui_tuer_gesperrt',-29,.4]],
 bell:[['ui_kapitel',-27,1],['turmuhr_schlag',-29,1,.15]],bandage:[['verband',-27,.2]],heart:[['nerven',-31,0]],
 whistle:[['polizei_pfeife',-24,1],['polizei_pfeife',-26,1,1]],crate:[['truhe_auf',-27,1]],splash:[['wasser_platsch',-25,1]],
 ...cues4,...cues5
};
const calm=['talk','read','journal','link','travel','intro','open','hound','lost','won'];
export class Sound{
 constructor(enabled=true,level={}){this.enabled=enabled;this.level={music:1,world:1,...level};this.buffers=new Map();this.boxed=0;this.muted=new Set();this.scene='title';this.at={x:0,z:0};this.yaw=0;this.reset()}
 // Forgets what is playing. The next activate() starts afresh.
 reset(){this.beds=new Map();this.playing=null;this.place='';this.due=[];this.tick=0;this.tune=null;this.hush=this.tuneFrom=0;this.last={};this.kept={}}
 activate(){
  try{
   if(!this.ctx){
    this.reset();
    const c=this.ctx=new AudioContext({latencyHint:'interactive'}),out=this.out=c.createGain(),limit=c.createDynamicsCompressor(),after=c.createGain();
    out.gain.value=this.enabled?1:0;
    // Only the loudest moments of a fight reach the limiter. It adds 3.4 dB by itself, which 'after' takes back.
    limit.threshold.value=-6;limit.knee.value=2;limit.ratio.value=20;limit.attack.value=.002;limit.release.value=.16;after.gain.value=amp(-3.4);
    out.connect(limit);limit.connect(after);after.connect(c.destination);
    const bus=(to,v=1)=>{const g=c.createGain();g.gain.value=v;g.connect(to);return g};
    this.world=bus(out,this.level.world);this.score=bus(out,this.level.music);
    // Spirit sight and menus put a veil over music and surroundings.
    const veil=to=>{const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=18000;f.Q.value=.3;f.connect(to);return f};
    const bass=c.createBiquadFilter();bass.type='lowshelf';bass.frequency.value=130;bass.gain.value=-4;bass.connect(this.score);this.scoreVeil=veil(bass);this.bedVeil=veil(this.world);
    this.master=bus(this.world);this.echoes={};this.echoIn=this.room=c.createGain();
    this.noise=c.createBuffer(1,c.sampleRate*3,c.sampleRate);
    const data=this.noise.getChannelData(0);for(let j=0;j<data.length;j++)data[j]=Math.random()*2-1;
    this.echo('street');this.warm();
   }
   if(this.ctx.state==='suspended'&&this.enabled)this.ctx.resume().catch(()=>{});
  }catch(e){console.warn('Sound',e.message);this.enabled=false}
 }
 set(enabled){
  this.enabled=enabled;this.activate();if(this.out)this.out.gain.setTargetAtTime(this.enabled?1:0,this.ctx.currentTime,.042);
 }
 // music or world, 0 to 1.
 mix(which,v){this.level[which]=v;const g=which==='music'?this.score:this.world;if(this.ctx)g.gain.setTargetAtTime(v,this.ctx.currentTime,.05)}
 visibility(on){if(!this.ctx)return;if(on&&this.enabled)this.ctx.resume().catch(()=>{});else this.ctx.suspend().catch(()=>{})}
 get live(){return this.enabled&&this.ctx?.state==='running'}
 // Every room answers differently: the echo is noise that loses its high tones.
 echo(name){
  if(this.echoName===name&&this.echoes[name])return;const c=this.ctx,t=c.currentTime;this.echoName=name;
  if(!this.echoes[name]){
   const [sec,dull,wet]=rooms[name],n=Math.floor(sec*c.sampleRate),ir=c.createBuffer(2,n,c.sampleRate);
   for(let k=0;k<2;k++){const a=ir.getChannelData(k);let y=0,z=0;for(let i=0;i<n;i++){const u=i/n,cut=.75*(1-u)**2*(1-dull)+.03;y+=((Math.random()*2-1)-y)*cut;z+=(y-z)*.02;a[i]=(y-z)*Math.exp(-6.2*u)/Math.sqrt(cut)}}
   const conv=c.createConvolver(),g=c.createGain();conv.buffer=ir;this.echoIn.connect(g);g.connect(conv);conv.connect(this.world);this.echoes[name]=[g,wet];g.gain.value=0;
  }
  for(const k in this.echoes)this.echoes[k][0].gain.setTargetAtTime(k===name?this.echoes[k][1]*3:0,t,.12);
 }
 // Recordings are unpacked once. Long ones only when they are needed.
 load(k){
  if(!sounds[k])return Promise.resolve(null);
  if(!this.buffers.has(k)){
   const s=sounds[k][0],text=atob(s.slice(s.indexOf(',')+1)),a=new Uint8Array(text.length);for(let i=0;i<text.length;i++)a[i]=text.charCodeAt(i);
   this.buffers.set(k,this.ctx.decodeAudioData(a.buffer).then(b=>heal(b,sounds[k][3])).catch(e=>{console.warn('Sound '+k,e.message);return null}));
  }
  return this.buffers.get(k);
 }
 async warm(){for(const k in sounds)if(!/^(tune|bed|end)_/.test(k))await this.load(k)}
 // Plays one recording at the loudness given. Returns something with stop().
 sample(name,loudness,{delay=0,rate=0,pan=0,echo=0,dull=0,to=this.master,late=.25}={}){
  if(!this.live)return;const list=groups[name];if(!list)return;
  let k=pick(list);if(list.length>1&&k===this.last[name])k=list[(list.indexOf(k)+1)%list.length];this.last[name]=k;
  const c=this.ctx,due=c.currentTime+delay,g=c.createGain(),src=c.createBufferSource();g.gain.value=amp(loudness-sounds[k][1]);
  src.playbackRate.value=rate||.96+Math.random()*.08;let end=src;
  if(dull){const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=dull;end.connect(f);end=f}
  end.connect(g);end=g;if(pan){const p=c.createStereoPanner();p.pan.value=clamp(pan,-1,1);g.connect(p);end=p}
  end.connect(to);if(echo){const e=c.createGain();e.gain.value=echo;end.connect(e);e.connect(this.echoIn)}
  let gone=false;
  this.load(k).then(b=>{if(!b||gone||c!==this.ctx||c.currentTime-due>late)return;src.buffer=b;src.start(Math.max(due,c.currentTime))});
  return {stop(sec=.05){if(gone)return;gone=true;g.gain.setTargetAtTime(0,c.currentTime,sec);try{src.stop(c.currentTime+sec*6)}catch{}}};
 }
 // A recording that runs into itself. twin plays it a second time, slower and
 // on the other side, so it is wide and its repeats don't line up.
 loop(name,to,{twin=false,offset=0,rate=1}={}){
  const c=this.ctx,g=c.createGain(),src=[],[,,,[a,b]]=sounds[name];let gone=false,began=0;g.gain.value=0;g.connect(to);
  this.load(name).then(buf=>{
   if(!buf||gone||c!==this.ctx)return;began=c.currentTime;
   for(let i=0;i<(twin?2:1);i++){
    const s=c.createBufferSource();s.buffer=buf;s.loop=true;s.loopStart=a;s.loopEnd=b;let end=s;
    if(twin){s.playbackRate.value=rate*(i?.93:1);const p=c.createStereoPanner();p.pan.value=i?.65:-.65;s.connect(p);end=p}else s.playbackRate.value=rate;
    end.connect(g);s.start(c.currentTime,offset||(twin?a+(b-a)*Math.random():0));src.push(s);
   }
  });
  return {gain:g.gain,name,spot(){const t=(began?c.currentTime-began:0)+offset;return t<b?t:a+(t-a)%(b-a)},get since(){return began?c.currentTime-began:0},
   stop(sec){gone=true;g.gain.setTargetAtTime(0,c.currentTime,sec/3);for(const s of src)s.stop(c.currentTime+sec*2)}};
 }
 // One of the places named above, on the left or right of where you look.
 side(x,z){const dx=x-this.at.x,dz=z-this.at.z,d=Math.hypot(dx,dz);return d<.3?0:(-dx*Math.cos(this.yaw)+dz*Math.sin(this.yaw))/d*Math.min(1,d/3)*.8}
 tone(f,vol,length,delay=0,mode='sine',rise=.012,bend=1,pan=0){
  if(!this.ctx||!this.enabled)return;
  const c=this.ctx,t=c.currentTime+delay,g=c.createGain(),o=c.createOscillator();
  o.type=mode;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*bend,t+length);
  g.gain.setValueAtTime(.00001,t);g.gain.exponentialRampToValueAtTime(vol,t+rise);
  g.gain.exponentialRampToValueAtTime(.00001,t+length);
  o.connect(g);let end=g;if(pan){end=c.createStereoPanner();end.pan.value=pan;g.connect(end)}
  end.connect(this.master);end.connect(this.echoIn);o.start(t);o.stop(t+length+.01);
 }
 brush(freq,duration,vol,delay=0,rate=1){
  if(!this.ctx||!this.enabled)return;
  const c=this.ctx,t=c.currentTime+delay,o=c.createBufferSource(),b=c.createBiquadFilter(),a=c.createGain();
  o.buffer=this.noise;o.loop=true;o.playbackRate.value=rate;b.type='bandpass';b.frequency.value=freq;b.Q.value=.76;
  a.gain.setValueAtTime(.00001,t);a.gain.linearRampToValueAtTime(vol,t+Math.min(.016,duration*.3));a.gain.exponentialRampToValueAtTime(.00001,t+duration);
  o.connect(b);b.connect(a);a.connect(this.master);const e=c.createGain();e.gain.value=.4;a.connect(e);e.connect(this.echoIn);o.start(t,Math.random());o.stop(t+duration);
 }
 // Stops or gives back one of the lasting sounds, for example bed_hiss once the gas is shut off.
 still(name,on=true){this.muted[on?'add':'delete'](name)}
 get singer(){return this.singers??=choir(this)}
 // A struck bell: the hum below, the note, and tones that don't quite fit it.
 toll(n,vol=.1,length=4,delay=0,pan=0){const f=440*2**((n-69)/12);for(const [m,v,l] of [[.5,.5,1.2],[1,1,1],[1.19,.55,.8],[1.5,.3,.6],[2,.6,.55],[2.67,.2,.35],[4.1,.1,.18]])this.tone(f*m,vol*v,length*l,delay,'sine',.004,.998,pan)}
 // The works of a clock: tick and tock, a drop of iron and what it shakes loose.
 clockwork(l,delay,odd,pan=0){const v=amp(l+16),f=odd?.8:1;this.brush(1900*f,.05,v*1.5,delay,1);this.brush(520*f,.09,v*1.7,delay+.004,.8);this.tone(310*f,v*.5,.11,delay,'triangle',.002,.8,pan);this.tone(1480*f,v*.12,.18,delay,'sine',.001,1,pan)}
 coo(l,pan){const v=amp(l+6);for(const [d,s,f] of [[0,.3,330],[.38,.62,372],[1.05,.36,335]])for(let i=0;i<s/.055;i++)this.tone(f*(1+.04*Math.sin(i/2)),v*.5,.075,d+i*.055,'sine',.02,.98,pan)}
 ratchet(l,pan){const v=amp(l+12),n=5+Math.floor(Math.random()*6);for(let i=0;i<n;i++){const d=i*(.09+.004*i);this.brush(2600,.03,v*1.4,d,1.2);this.tone(930+40*i,v*.16,.06,d,'triangle',.001,.97,pan)}}
 // One step. ground: stone, wet, tile, wood, plank, grass or gravel. speed 0 to 1.
 foot(ground,speed=.6,{loudness=0,pan=0,rate=0}={}){
  if(!this.live)return;const [a,x,b,y]=steps[ground==='stone'&&this.place==='crypt'?'tile':ground]||steps.stone;
  const l=-37+7*clamp(speed)+loudness-Math.random()*1.5,o={pan:pan||(this.left=!this.left)?pan-.07:pan+.07,echo:.7,rate:rate?rate*(.97+.06*Math.random()):0};
  this.sample(a,l+x,o);if(b)this.sample(b,l+y,o);
 }
 // Steps of everyone in a fight, and your own heart when it gets close.
 tread(bout,dt){
<<<<<<< HEAD
  if(!bout||!this.live)return;const p=bout.p,all=bout.foes||[bout.f],ground=bout.kind==='holt'||this.place==='warehouse'?'wood':places[this.place]?.floor||'stone';
=======
  if(!bout||!this.live)return;const p=bout.p,all=bout.foes||[bout.f],ground=bout.kind==='holt'?'wood':['warehouse','theater','uhrturm','sternwarte'].includes(this.place)?'wood':'stone';
>>>>>>> 03fbc62
  this.at=p;this.yaw=Math.atan2(bout.f.x-p.x,bout.f.z-p.z);if(this.walked?.of!==bout)this.walked={of:bout,p:0,f:all.map(()=>0),heart:0};const w=this.walked;
  if(p.state==='move'||p.state==='block'){w.p+=p.speed*dt/(p.speed>4?1.15:.74);if(w.p>1){w.p%=1;this.foot(ground,p.speed/6,{loudness:2})}}
  all.forEach((f,i)=>{
   if(bout.kind==='warden'||f.hidden||f.state==='down')return;const hound=bout.kind==='hound';
   w.f[i]+=f.speed*dt/(hound?f.speed>4?.95:.5:.76);if(w.f[i]<1)return;w.f[i]%=1;const pan=this.side(f.x,f.z);
   if(hound)this.sample('kf_stumpf',-35,{rate:1.5,pan,echo:.6});else this.foot(ground,f.speed/5,{loudness:1,pan,rate:.88});
  });
  w.heart-=dt;if(p.hp>0&&p.hp<30&&!bout.over&&w.heart<0){w.heart=1.15-.25*(1-p.hp/30);this.play('heart')}
 }
 play(key){
  if(!this.live)return;
  for(const [name,l,echo,delay=0] of cues[key]||[])this.sample(name,l,{echo,delay,late:.6});
  switch(key){
   case 'song':for(const [i,n] of [69,65,67,62,null,64,65,62].entries())if(n){const f=440*2**((n-69)/12);this.tone(f,.05,2.5,i*.51,'triangle',.1);this.tone(f*2,.012,1.6,i*.51,'sine',.06)}break;
   case 'heart':for(const [d,v] of [[0,1],[.26,.7]]){this.tone(165,.13*v,.13,d,'triangle',.004,.5);this.tone(330,.05*v,.08,d,'triangle',.003,.6);this.brush(520,.09,.55*v,d,.7)}break;
   // The double door of warehouse 7 gives way.
   case 'burst':this.sample('schloss_brecheisen',-22,{echo:1});this.sample('hit_heavy',-22,{delay:.5,rate:.62,echo:1});this.sample('tuer_auf',-22,{delay:.55,rate:.8,echo:1});this.brush(420,.5,.3,.5,.6);this.tone(58,.3,.9,.5,'sine',.006,.6);break;
   // All candles go out at once, then something slips into the canal.
   case 'candles':this.sample('s4la_laterne_aus',-25,{echo:1,rate:.8});this.sample('s4la_laterne_aus',-28,{echo:1,delay:.07,rate:1.1,pan:-.5});this.sample('s4la_laterne_aus',-28,{echo:1,delay:.12,rate:.95,pan:.5});this.brush(700,1.1,.16,.02,.7);this.tone(70,.12,1.6,.1,'sine',.2,.6);this.play('surge');break;
   case 'surge':this.sample('wasser_platsch',-24,{echo:1,delay:1.2,rate:.7});for(let i=0;i<4;i++)this.brush(300+60*i,1.1,.14*.72**i,1.65+i*.95,.5);this.sample('vm_wrack_knarren',-30,{echo:1,delay:2.1});break;
   case 'cold':for(let i=0;i<3;i++){this.brush(2400-500*i,1.9,.13,i*.5,.5);this.tone(620-90*i,.035,2.6,i*.45,'sine',.9,.94)}break;
   // A small bell that hums in your arms: five partials, each beating softly.
   case 'sootbell':for(const [m,v] of [[.5,.05],[1,.075],[1.19,.04],[1.5,.022],[2,.03],[2.74,.008]]){this.tone(392*m,v,6.5-m,0,'sine',.25,1);this.tone(392*m*1.0035,v*.7,6.2-m,.05,'sine',.4,1)}break;
   case 'knocks':for(let i=0;i<3;i++){this.sample('schritt_holz',-26,{delay:i*1.05,rate:.62,echo:1});this.tone(236,.07,.12,i*1.05,'triangle',.002,.75);this.brush(950,.07,.6,i*1.05)}break;
   case 'chain':for(let i=0;i<9;i++){const d=i*.085+Math.random()*.03;for(const f of [2130,3170,4480])this.tone(f*(.9+.2*Math.random()),.05,.09,d,'triangle',.002,.98)}this.brush(3800,.8,.11);break;
   // Case 4: a lid in the boards, a wheel on the pipe, glass that held a voice.
   case 'trapdoor':this.sample('vm_wrack_knarren',-28,{echo:1,rate:1.25});this.sample('tuer_auf',-26,{echo:1,delay:.35,rate:.75});this.sample('hit_heavy',-25,{echo:1,delay:1.15,rate:.7});this.brush(480,.3,.25,1.15,.7);break;
   case 'valve':this.sample('bh_ventil_drehen',-25,{echo:1,rate:.9});this.brush(3400,2.6,.09,.2,1);this.sample('bh_dampf_austritt',-28,{echo:1,delay:1.9});this.sample('hit_heavy',-29,{echo:1,delay:2.2,rate:1.5});break;
   case 'phial_open':{const n=pick([65,69,72,74]),s=this.singer;this.tone(2350,.05,.5,0,'sine',.002,.99);this.tone(3710,.03,.35,.01,'sine',.002,.99);s.sing(n,1.1,.085,{crowd:1,mouth:'oo',size:1.15,rise:.35,fall:.3,slide:2,breath:.12});s.sing(n+2,2.4,.08,{crowd:2,mouth:'ah',size:1.15,delay:.75,rise:.4,fall:.75,slide:5,breath:.1,pan:Math.random()-.5});break}
   case 'phials_smashed':for(let i=0;i<16;i++){const d=i<5?i*.03:.15+Math.random()*1.1;this.brush(3000+3500*Math.random(),.12,.3*(1-d*.6),d,1.3);this.tone(1700+3300*Math.random(),.035*(1-d*.6),.4,d,'triangle',.001,.97,Math.random()*1.6-.8)}this.sample('hit_heavy',-25,{echo:.6,rate:1.2});for(const [i,n] of [74,69,65,62].entries())this.singer.sing(n,1.3-.1*i,.075,{crowd:1,mouth:'ah',size:1.15,delay:.15+i*.13,slide:-9,rise:.03,fall:.8,pan:(i-1.5)*.4});break;
   // 3:33, the first notes of the lullaby, and one stroke of the same clock.
   case 'three':for(const [i,n] of [69,65,67].entries())this.toll(n,.085,4.5,i*1.1);break;
   case 'stroke':this.toll(45,.09,5);this.toll(57,.08,3.5);this.brush(240,.4,.35,0,.7);break;
   // The case is closed, well or badly: a piece of the original's score.
   case 'solved':this.interlude('end_bright',-22,27);break;
   case 'dark':this.interlude('end_dark',-23,22);break;
  }
 }
 interlude(name,loudness,seconds){this.end?.stop(.4);this.end=this.sample(name,loudness,{to:this.score,rate:1,late:2});this.hush=this.ctx.currentTime+seconds}
 // Fights choose their own music. null gives it back to the place, after a moment of quiet.
 fightTune(name){const had=this.tune;this.tune=name;if(had&&!name&&this.ctx)this.hush=Math.max(this.hush,this.ctx.currentTime+9)}
 // Where you are and what is going on, once per frame.
 hear(scene,stage){
  if(this.end&&!['ending','result'].includes(scene)&&scene!==this.scene)this.leave();this.scene=scene;
  if(stage){this.at=stage.at;this.yaw=stage.yaw}
 }
 leave(){if(this.end){this.end.stop(1.2);this.end=null;this.hush=Math.min(this.hush,this.ctx.currentTime+2)}}
 step(dt,location,vision,paused){
  if(!this.live)return;const c=this.ctx,t=c.currentTime;if(t<this.tick)return;this.tick=t+.2;
  const home=this.scene==='title'||this.scene==='confirm',fight=this.scene==='fight',here=places[location]||places.ashgrove,soft=calm.includes(this.scene);
  if(location!==this.place){
   this.place=location;this.ticks=t+.4;this.song=0;this.echo(here.room);this.due=(here.far||[]).map(([,every])=>t+every*(.15+.7*Math.random()));
   if(!this.kept[here.tune])this.tuneFrom=t+1.2;
  }
  // Surroundings.
  const want=new Map(home?[]:Object.entries(here.bed));if(home){want.set('bed_night',-39);want.set('bed_wind',-42)}
  if(vision)want.set('bed_spirit',-30);
  const down=(paused?-9:0)+(fight?-5:0),near=new Map();
  if(!home)for(const [k,x0,z0,x1,z1,far,l] of here.near||[]){const d=Math.hypot(this.at.x-clamp(this.at.x,x0,x1),this.at.z-clamp(this.at.z,z0,z1)),v=clamp(1-d/far);if(v>.01&&!this.muted.has(k)){want.set(k,l+20*Math.log10(v));near.set(k,1)}}
  for(const [k,l] of want){let b=this.beds.get(k);if(!b)this.beds.set(k,b=this.loop(k,k==='bed_spirit'?this.world:this.bedVeil,{twin:true}));b.gain.setTargetAtTime(amp(l+down-3-sounds[k][1]),t,near.has(k)?.25:.8)}
  for(const [k,b] of this.beds)if(!want.has(k)){b.stop(2.4);this.beds.delete(k)}
  this.bedVeil.frequency.setTargetAtTime(vision?520:paused?900:18000,t,.2);
  this.scoreVeil.frequency.setTargetAtTime(vision?620:paused?1100:18000,t,.2);
  if(!home&&!paused&&!fight)for(const [i,[k,every,l]] of (here.far||[]).entries())if(t>this.due[i]){this.due[i]=t+every*(.55+.9*Math.random());if(k[0]==='@')this[k.slice(1)](l,(Math.random()*2-1)*.8);else this.sample(k,l,{pan:(Math.random()*2-1)*.8,echo:1.3,dull:2600+2500*Math.random(),to:this.bedVeil})}
  if(here.clock&&!home&&!paused){
   const [every,l,x,z,far]=here.clock,v=clamp(1-Math.hypot(this.at.x-x,this.at.z-z)/far);if(this.ticks<t-.5)this.ticks=t;
   while(this.ticks<t+.3){if(v>.02)this.clockwork(l+down+20*Math.log10(v),Math.max(0,this.ticks-t),this.odd=!this.odd,this.side(x,z));this.ticks+=every}
  }
  if(here.record&&!home&&!paused&&!fight&&!this.muted.has('bed_record'))this.aria(t,...here.record);
  // Music. A place plays its piece for about two minutes, then lets the night be heard.
  let name=this.tune||(home?'tune_title':here.tune),level=this.tune?(this.tune==='tune_rook'?-25:-22.5):home?-22:-27+(here.quiet||0);
  if(!this.tune&&(t<this.hush||!home&&t<this.tuneFrom))name=null;
  if(fight&&!this.tune)level-=location==='yard'?-1:9;
  if(paused)level-=5;else if(soft)level-=2.5;level-=11*clamp(this.boxed*2);
  if(this.playing&&this.playing.name!==name){if(!this.tune||!this.playing.name.startsWith('tune_fight'))this.kept[this.playing.name]=this.playing.spot();this.playing.stop(this.tune?1.2:2.6);this.playing=null}
  if(name&&!this.playing){this.playing=this.loop(name,this.scoreVeil,{offset:this.tune||home?0:this.kept[name]||0,rate:!this.tune&&!home&&here.slow||1});this.fresh=true}
  if(this.playing){this.playing.gain.setTargetAtTime(amp(level-sounds[name][1]),t,this.fresh?this.tune?.12:1.1:.5);if(this.playing.since>2)this.fresh=false;
   if(!this.tune&&!home&&this.playing.since>125){this.tuneFrom=t+28+20*Math.random()}}
 }
 // The voice of the diva, still there on her old record.
 aria(t,x,z,far){
  const v=clamp(1-Math.hypot(this.at.x-x,this.at.z-z)/far);if(v<.03||t<this.song)return;
  if(this.hornOf!==this.ctx){const c=this.hornOf=this.ctx,h=this.horn=c.createBiquadFilter();h.type='bandpass';h.frequency.value=1250;h.Q.value=.9;h.connect(this.world)}
  const [n,l]=[[74,2],[77,1],[76,1],[72,2],[69,2],[70,1],[72,1],[74,3],[0,1],[69,1],[72,1],[77,2],[81,3],[79,1],[77,1],[76,2],[74,3],[0,3]][this.line=((this.line??-1)+1)%18];
  this.song=t+l*.62;if(n)this.singer.sing(n,l*.62+.12,.055*v,{to:this.horn,crowd:1,mouth:'ah',size:1.15,rise:.12,fall:.25,wobble:1.7,pan:this.side(x,z)});
 }
}
