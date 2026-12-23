// Music, ambience and short sounds of case 6, in the form audio.js explains (air: see sound5.js).
const db=v=>10**(v/20),near=(a,x,z,reach)=>Math.max(0,1-Math.hypot(a.at.x-x,a.at.z-z)/reach),hz=n=>440*2**((n-69)/12);
// One pipe or string: the note and two of its overtones, never quite in tune.
const pipe=(a,n,v,l,d,mode,pan=0)=>{const f=hz(n)*(1+.006*Math.sin(n*7.3));a.tone(f,v,l,d,mode,.03,.997,pan);a.tone(f*2.003,v*.4,l*.9,d,mode,.03,.997,pan);a.tone(f*3.99,v*.12,l*.6,d,mode,.02,.997,pan)};
// A waltz in bars of three: the bass note, its chord, and the melody as [note, beats].
const bass=[[50,57,65],[50,57,65],[55,58,62],[55,58,62],[57,61,64],[57,61,64],[50,57,65],[50,57,65]],tune=[[74,2],[77,1],[81,3],[79,2],[74,1],[70,3],[73,2],[76,1],[79,3],[77,1],[76,1],[74,1],[74,3]];
const starts=[];{let t=0;for(const [n,l] of tune){starts.push([t,n,l]);t+=l}}
const waltz=(a,bar,beat,v,mode,pan)=>{
 const b=bar%8,[root,x,y]=bass[b];pipe(a,root,v*.9,beat*.9,0,mode,pan);for(const k of [1,2])for(const n of [x,y])pipe(a,n,v*.4,beat*.45,k*beat,mode,pan);
 for(const [t,n,l] of starts)if(t>=b*3&&t<b*3+3)pipe(a,n,v,l*beat*.95,(t-b*3)*beat,mode,pan);
};
let danced=0,turned=0;
export const places6={
 // After the ball. Whenever the music rests, the last waltz goes on by itself, far away and too slow.
 ballsaal:{tune:'tune_ashcombe',quiet:-1,room:'crypt',bed:{bed_room:-40,bed_wind:-43},near:[['bed_stove',17,10.8,17,10.8,8,-43]],
  air:[(a,down)=>{if(a.playing)return 2;waltz(a,danced++,.68+.03*Math.sin(danced),.026*db(down),'triangle',a.side(17,2));return 2.04+.09*Math.sin(danced)}],
  far:[['dielen_knarren',20,-38],['vm_tau_spannt',34,-41],['hufe_vorbei',60,-42]]},
 // Rain on the glass roof, a drop in the dark room, a clock.
 atelier:{floor:'wood',tune:'tune_night',quiet:-5,room:'hall',bed:{bed_rain:-33,bed_wind:-44},clock:[1,-34,14.5,2.4,14],
  air:[a=>{const v=.02+.05*near(a,20.6,2.9,12),p=a.side(20.6,2.9),f=900+500*Math.random();a.tone(f,v,.08,0,'sine',.002,1.7,p);a.tone(f*2.1,v*.25,.05,.03,'sine',.002,1.4,p);return 1.7+1.3*Math.random()},
   a=>{for(let i=0;i<4;i++)a.brush(3800+2600*Math.random(),.035,.05+.05*Math.random(),i*.09*Math.random()+i*.05,1.4);return .5+.5*Math.random()}],
  far:[['tropfen_rinne',12,-39],['dielen_knarren',28,-40]]},
 // In front the barrel organ of the fair, behind the mirrors glass that rings by itself and twelve who whisper.
 spiegelkabinett:{tune:'tune_crypt',quiet:-5,room:'crypt',bed:{bed_wind:-41,bed_crypt:-41},
  air:[(a,down)=>{const v=near(a,15,26,16);if(v>.05)waltz(a,turned++,.36,.011*v*db(down),'square',a.side(15,26));return 1.08},
   (a,down)=>{const v=(.35+.65*near(a,15,5,17))*db(down),n=[86,89,93,82,98][Math.floor(Math.random()*5)],p=Math.random()*1.6-.8;a.tone(hz(n),.022*v,3.4,0,'sine',.5,1.002,p);a.tone(hz(n)*1.007,.018*v,3,0,'sine',.7,1,p);return 2.2+3*Math.random()},
   (a,down)=>{const v=near(a,15,6,14)*db(down);if(v>.05)for(let i=0;i<5;i++)a.singer.sing(60+i*2,.14,.03*v,{crowd:1,size:.95+.1*(i%4),mouth:['eh','oh','ah'][i%3],breath:6,wobble:0,delay:i*.17+.05*Math.random(),rise:.04,pan:(i-2)*.4,to:a.bedVeil});return 2.5+3*Math.random()}],
  far:[['vm_tau_spannt',26,-40],['ds_kalk_rieseln',33,-40]]}
};
const glass=(a,n,over,v=1)=>{for(let i=0;i<n;i++){const d=i<n/3?i*.02:.1+Math.random()*over,k=1-.6*d/(over+.1);a.brush(2700+3900*Math.random(),.1,.36*v*k,d,1.3);a.tone(1500+3600*Math.random(),.036*v*k,.35,d,'triangle',.001,.97,Math.random()*1.6-.8)}};
export const cues6={
 // The powder catches, thumps, and hangs in the air. at: seconds until then.
 flashpowder(a,at=0){a.brush(4200,.07,.6,at,1.4);a.brush(1500,.45,.6,at+.03,.8);a.brush(420,.6,.5,at+.03,.5);a.tone(150,.22,.4,at+.03,'triangle',.003,.5);a.tone(5200,.012,1.6,at+.08,'sine',.01,1);a.brush(3000,1.6,.09,at+.2,.8)},
 mirror_smash(a){a.sample('hit_heavy',-23,{echo:1,rate:1.25});glass(a,20,1.2);for(const [i,f] of [830,1245,1870].entries())a.tone(f,.05,1.8,.02+i*.01,'sine',.001,.96)},
 // Silver runs back over the glass: many small notes that climb and close.
 silver_pour(a){a.brush(2600,3.4,.12,0,1);a.brush(900,3.2,.14,.1,.7);for(let i=0;i<26;i++)a.tone(hz(62+[0,3,7,10][i%4]+12*Math.floor(i/6.5)),.03,.8,i*.125,'sine',.02,1.01,Math.sin(i)*.7);for(const n of [74,81,86])a.tone(hz(n),.045,2.6,3.2,'sine',.3,1)},
 // A shadow finds its owner.
 shadow_free(a){a.brush(700,1.1,.25,0,.5);a.singer.sing(57,1.2,.09,{crowd:2,mouth:'oo',breath:1.5,slide:7,rise:.6,fall:.3});a.singer.sing(69,1.7,.085,{crowd:2,size:1.08,mouth:'ah',breath:.4,delay:.9,slide:3,rise:.4,fall:.7})},
 shutter(a,at=0){a.sample('ui_foto_ausloeser',-24,{echo:.5,rate:1,delay:at})}
};
