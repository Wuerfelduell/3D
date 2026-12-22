// Music, ambience and short sounds of case 5, in the form audio.js explains.
// air: what a place sings by itself. Each entry plays a piece and says after how many seconds it goes on.
const db=v=>10**(v/20),pick=a=>a[Math.floor(Math.random()*a.length)],seven=[57,60,64,65,69,72,76];
const far=(a,x,z,reach)=>Math.max(0,1-Math.hypot(a.at.x-x,a.at.z-z)/reach);
const lullaby=[69,65,67,62,64,65,62,0,69,65,67,72,70,69,67,0];
// A hum that stands under the floor, slow and never quite the same.
const hum=(n,level)=>(a,down)=>{const v=db(level+down+10);for(const [m,g] of [[1,1],[1.5,.45],[2,.7],[3,.3]])a.tone(440*2**((n-69)/12)*m*(1+.004*Math.random()),v*g,8.5,0,'sine',3.6,1,(Math.random()-.5)*.8);return 1.55};
let at=0,voice=0;
export const places5={
 giesserei:{tune:'tune_foundry',room:'hall',bed:{bed_hull:-36},near:[['bed_stove',3,2,11,5.6,20,-27],['bed_hiss',24,2.5,30,4,9,-39]],air:[hum(38,-40)],
  far:[['tropfen_rinne',9,-38],['bh_dampf_austritt',27,-40],['vm_wrack_knarren',31,-40],['ds_kalk_rieseln',36,-40],['@cooling',13,-37]]},
 // Nobody speaks loudly here. The lullaby comes from the child's room, a little out of tune.
 haus_vey:{floor:'wood',room:'hall',bed:{bed_room:-37,bed_wind:-41},near:[['bed_stove',10.7,3,10.7,3,5,-36]],clock:[1,-27,12.4,3.5,14],
  air:[(a,down)=>{const n=lullaby[at++%16],v=(.35+.65*far(a,20.6,6,16))*db(down);if(n){const f=440*2**((n+12-69)/12)*(1+.012*Math.sin(at*1.7));a.tone(f,.075*v,2.1,0,'sine',.004,.996,a.side(20.6,6));a.tone(f*2.76,.02*v,.7,0,'sine',.003,.99,a.side(20.6,6))}return at%32===0?14:n?.72+.05*Math.sin(at):1.3}],
  far:[['dielen_knarren',16,-37],['fensterladen',38,-41],['eule',60,-43]]},
 // Seven voices that may not stop, and a bell that hums although nobody has struck it.
 resonanzkammer:{room:'crypt',bed:{bed_crypt:-36},
  air:[(a,down)=>{const i=voice++%7;a.singer.sing(seven[(i*3)%7],7,.042*db(down)*(.6+.6*far(a,13,4.9,18)),{crowd:1,size:1.12,mouth:pick(['oo','oh','ah']),rise:2.2,fall:.4,wobble:.7,to:a.bedVeil,pan:(i-3)*.28});return 1.25},hum(40,-38)],
  far:[['tropfen_rinne',14,-40],['ds_kalk_rieseln',33,-40],['@cooling',24,-39]]}
};
const ring=(a,n,v,l,d=0)=>{a.toll(n,v,l,d);a.toll(n+12,v*.8,l*.75,d)};
export const cues5={
 // One held note. It ends by itself or with songbreak.
 songhold(a,sec=2){a.held?.stop(.05);a.held=a.singer.sing(64,sec,.12,{crowd:3,mouth:'ah',size:1.05,rise:.3,fall:.1,wobble:1.5})},
 songbreak(a){a.held?.stop(.03);a.held=null;a.sample('guard_break',-24,{rate:1.2});a.singer.sing(64,.7,.12,{crowd:2,mouth:'eh',size:1.05,slide:-10,rise:.01,fall:.6,rough:.4});for(let i=0;i<5;i++)a.tone(2600-330*i,.03,.35,i*.05,'triangle',.001,.97)},
 // The stroke first, then its edge running away over the floor.
 ringwave(a){ring(a,50,.07,3);a.brush(700,1.2,.3,.05,.6);a.brush(2300,.9,.12,.25,.8);a.tone(196,.07,1.3,.03,'triangle',.05,.6)},
 bronzeclang(a){a.sample('block',-21,{rate:.7,echo:1});for(const [f,v] of [[523,.06],[1290,.05],[2140,.035],[3380,.02]])a.tone(f,v,.9,0,'sine',.001,.995)},
 whisper(a){for(let i=0;i<4;i++){a.brush([3100,4300,2500,5100][i],.15,.32,i*.14,1.1);a.singer.sing([69,57,65,60][i],.13,.07,{crowd:1,mouth:'eh',size:1.1,delay:i*.14,slide:i%2?5:-5,rise:.02,breath:.5,pan:i%2?.6:-.6})}},
 swallow(a){a.brush(1500,.5,.25,0,1.4);a.singer.sing(45,.7,.13,{crowd:2,mouth:'oh',size:.72,slide:-12,delay:.4,rise:.03,rough:.5});a.brush(480,.5,.45,.42,.5)},
 // Whoever listens hears only their own ears.
 silence(a,sec=1.6){a.brush(900,.22,.2,0,1.6);a.silence(sec);a.tone(3950,.006,sec,.2,'sine',.4,1)},
 // Hettie's fork beats against the bell, off by a hair.
 fork(a){a.tone(5200,.03,.12,0,'triangle',.001,.98);for(const [f,v] of [[880,.075],[884.5,.07],[1760,.012]])a.tone(f,v,4.5,0,'sine',.004,1)},
 lullaby(a){for(const [i,n] of [69,65,67,62,0,64,65,62].entries())if(n)a.singer.sing(n,.68,.085,{crowd:1,mouth:'oo',size:1.13,delay:i*.6,rise:.12,fall:.25,wobble:1.2})},
 mask(a){a.brush(2300,1.1,.22,0,.6);a.singer.sing(76,1.4,.08,{crowd:2,mouth:'oo',size:1.2,slide:-7,rise:.3,fall:.45});a.singer.sing(69,1.4,.08,{crowd:1,mouth:'oh',size:1.25,delay:.45,slide:4,rise:.35,fall:.45,wobble:2})},
 bellcrack(a){ring(a,45,.12,1.4);a.sample('hit_heavy',-20,{rate:.55,echo:1});for(let i=0;i<7;i++){const d=.12+i*.09+.05*Math.random();a.brush(1700+500*i,.1,.4,d,1.2);a.tone(330+170*i,.05,.3,d,'sawtooth',.001,.8)}a.tone(233,.09,2.4,.1,'sawtooth',.01,.93);a.sample('ds_kalk_rieseln',-27,{delay:.9,echo:1})},
 // One after the other they let go and rise.
 sevenfree(a){for(const [i,n] of seven.entries()){a.singer.sing(n,1.6,.055,{crowd:1,size:1.12,mouth:'oo',delay:i*.45,rise:.4,fall:.2,pan:(i-3)*.28});a.singer.sing(n+(i%2?7:5),3,.055,{crowd:2,size:1.14,mouth:'ah',delay:i*.45+1.4,slide:3,rise:.6,fall:.75,pan:(i-3)*.4})}ring(a,57,.05,5,3.4)}
};
