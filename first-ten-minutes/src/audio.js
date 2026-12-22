// Short, locally synthesized effects and a sparse chamber score. Nothing is streamed.
export class Sound{
 constructor(enabled=true){this.enabled=enabled;this.idx=0;this.next=0;this.spatial={}}
 activate(){
  try{
   if(!this.ctx){
    const c=this.ctx=new AudioContext(),out=this.master=c.createGain();
    out.gain.value=this.enabled?.59:0;
    const limiter=c.createDynamicsCompressor();limiter.threshold.value=-16;limiter.ratio.value=4;
    out.connect(limiter);limiter.connect(c.destination);
    this.noise=c.createBuffer(1,c.sampleRate*3,c.sampleRate);
    const data=this.noise.getChannelData(0);for(let j=0;j<data.length;j++)data[j]=Math.random()*2-1;
    this.room=c.createConvolver();const ir=c.createBuffer(2,Math.floor(c.sampleRate*2.7),c.sampleRate);
    for(let n=0;n<2;n++){const a=ir.getChannelData(n);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*Math.pow(1-i/a.length,3.98)}
    this.room.buffer=ir;let wet=c.createGain();wet.gain.value=.185;this.room.connect(wet);wet.connect(out);
    this.wind=this.rumble(272);this.tide=this.rumble(1176);this.ticks=this.rumble(6590);
   }
   if(this.ctx.state==='suspended'&&this.enabled)this.ctx.resume().catch(()=>{});
  }catch{this.enabled=false}
 }
 set(enabled){
  this.enabled=enabled;this.activate();if(this.master)this.master.gain.setTargetAtTime(this.enabled?.59:0,this.ctx.currentTime,.042);
 }
 visibility(on){if(!this.ctx)return;if(on&&this.enabled)this.ctx.resume().catch(()=>{});else this.ctx.suspend().catch(()=>{})}
 rumble(freq){
  const c=this.ctx,src=c.createBufferSource(),filter=c.createBiquadFilter(),amp=c.createGain();
  src.buffer=this.noise;src.loop=true;src.playbackRate.value=.42+Math.random()*.56;
  filter.type='bandpass';filter.frequency.value=freq;filter.Q.value=.8;amp.gain.value=0;
  src.connect(filter);filter.connect(amp);amp.connect(this.master);src.start();return amp;
 }
 tone(f,vol,length,delay=0,mode='sine',rise=.012,bend=1){
  if(!this.ctx||!this.enabled)return;
  const c=this.ctx,t=c.currentTime+delay,amp=c.createGain(),o=c.createOscillator();
  o.type=mode;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*bend,t+length);
  amp.gain.setValueAtTime(.00001,t);amp.gain.exponentialRampToValueAtTime(vol,t+rise);
  amp.gain.exponentialRampToValueAtTime(.00001,t+length);
  o.connect(amp);amp.connect(this.master);amp.connect(this.room);o.start(t);o.stop(t+length+.01);
 }
 brush(freq,duration,vol,delay=0,rate=1){
  if(!this.ctx||!this.enabled)return;
  const c=this.ctx,t=c.currentTime+delay,o=c.createBufferSource(),b=c.createBiquadFilter(),a=c.createGain();
  o.buffer=this.noise;o.playbackRate.value=rate;b.type='bandpass';b.frequency.value=freq;b.Q.value=.76;
  a.gain.setValueAtTime(.00001,t);a.gain.linearRampToValueAtTime(vol,t+.016);a.gain.exponentialRampToValueAtTime(.00001,t+duration);
  o.connect(b);b.connect(a);a.connect(this.master);o.start(t,Math.random());o.stop(t+duration);
 }
 foot(ground,speed){
  if(ground==='grass'){const f=.9+.2*Math.random();this.brush(420*f,.2,.2*speed,0,.8);this.brush(2600*f,.24,.05*speed,.03,.8);this.tone(74*f,.08*speed,.15,0,'sine',.012,.5);return}
  const station=ground==='wood';
  const f=.925+.13*Math.random();
  this.brush((station?314:603)*f,.192,.295*speed);this.brush(station?1420:3157,.132,.066*speed,.026);
  this.tone((station?118:89)*f,.109*speed,.162,0,'sine',.009,.42);
  if(!station)this.brush(4260,.096,.033,.059);
 }
 play(key){
  if(!this.enabled||!this.ctx)return;
  switch(key){
   case 'hover': this.tone(681,.013,.105);break;
   case 'click': this.brush(1172,.104,.116);this.tone(422,.078,.197,0,'sine',.004,.86);break;
   case 'paper':this.brush(2482,.41,.097,.012,.72);this.brush(1233,.17,.138,.101);break;
   case 'door':this.brush(166,.57,.34);this.tone(218,.046,.64,.027,'triangle',.11,.48);this.tone(75,.19,.74,.437,'sine',.008,.55);break;
   case 'clue':this.brush(5105,.512,.045);[440,659.26,880,1318.51].forEach((f,i)=>this.tone(f,.081/(1+i*.36),2.82,.082*i));break;
   case 'link': [146.83,220,293.66,349.23,440,523.25,659.26].forEach((f,i)=>this.tone(f,.099,3.94,i*.067,'sine',.084));break;
   case 'spirit':this.brush(2337,.982,.075,.076);this.tone(73,.134,1.87,0,'sine',.051,2.01);this.tone(440,.055,2.19,0,'sine',.23,1.5);break;
   case 'off':this.tone(195,.095,.64,.015,'sine',.03,.49);break;
   case 'deny':this.tone(123,.114,.315,0,'triangle',.015,.716);break;
   case 'bell':for(let [f,v] of [[146.83,.158],[293.66,.102],[441,.078],[697,.022],[1073,.011]])this.tone(f,v,6.1,0,'sine',.024,.994);break;
   case 'song':for(let [i,n] of [69,65,67,62,null,64,65,62].entries())if(n)this.tone(440*2**((n-69)/12),.087,2.53,i*.51,'triangle',.117);break;
  }
 }
 step(dt,location,vision,paused){
  if(!this.enabled||!this.ctx||this.ctx.state!=='running')return;
  const c=this.ctx,t=c.currentTime,ext=location!=='revier'&&location!=='crypt';
  if(t>(this.soundTick||0)){
   this.soundTick=t+.245;
   this.wind.gain.setTargetAtTime(paused?.026:vision?.127:ext?.12:.057,t,.291);
   this.tide.gain.setTargetAtTime(paused?.002:ext?.021:.008,t,.296);
   this.ticks.gain.setTargetAtTime(ext?.006:.001,t,.057);
  }
  if(t<this.next||paused)return;
  const k=this.idx++,base=[38,38,34,36,38,31,34,33][(k>>2)%8];
  const note=n=>440*2**((n-69)/12);
  if(k%4===0){
   const b=note(base);
   this.tone(b,.113,9.52,0,'sine',1.076);this.tone(b*1.005,.051,10.66,0,'triangle',1.497,.997);
   this.tone(b*3,.033,6.75,.259,'sine',1.043);
  }
  const high=[69,65,67,62,null,null,60,62,69,72,76,null,70,69,67,null];
  // Where the music box plays, the score leaves the melody to it.
  if(high[k%16]&&location!=='yard'&&!(this.boxed>.3)){
   const f=note(high[k%16]+(vision?12:0));
   this.tone(f,.034,3.91,.083,'sine',.097);this.tone(f*2.013,.008,1.89,.084);
  }
  if(location==='revier'){this.brush(1800,.058,.052);this.tone(1323,.011,.094)}
  if(location==='crypt'&&Math.random()<.3){const f=900+700*Math.random();this.tone(f,.02,.16,0,'sine',.003,1.5);this.tone(f*1.02,.009,.14,.23,'sine',.003,1.5)}
  this.next=t+(location==='yard'?.67:1.168);
 }
}
