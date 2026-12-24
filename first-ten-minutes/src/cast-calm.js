// How people stand about, listen, talk and sit: movements of real people, laid
// over the pose of each figure. The recordings come from data/takes.bin (kind
// `layer`, see tools/takes-list.mjs), what the numbers mean stands in cast-takes.js.
import {LAYER} from './cast-takes.js';
import {sample} from './takes.js';

// Each entry: [recording, strength, share for the head, share for the hands, speed]
const usual={stand:['stand_easy',.85,.8,.35,1],listen:['talk_listen',.7,.45,.2,1],talk:['talk_explain',1,.5,.3,1],sit:['sit_easy',.8,.6,0,1]};
const kinds={
 lady:{stand:['stand_lady',.7,.7,.3,1],talk:['talk_teach',.7,.5,.3,.9]},
 old:{stand:['stand_old',.9,.6,.3,.9]},
 broad:{stand:['stand_strong',.9,.7,.4,1]},
 restless:{stand:['stand_restless',.8,.7,.4,1],sit:['sit_restless',.7,.6,0,1]},
 still:{stand:['stand_still',.9,.5,.3,1]},
};
// Who is not `usual`. A name of `kinds`, or entries of one's own (what is missing is `usual`).
const people={
 player:{stand:['stand_strong',.75,.5,0,1],guard:['guard_sway',.8,.3,0,.9]},
 // The station: Holt stands like a post, Marlowe lectures, Halloway cannot find a place for his feet.
 holt:{...kinds.broad,talk:['talk_argue',.75,.4,.3,.85]},
 marlowe:{stand:['stand_still',1,.6,.3,1],listen:['talk_listen',.55,.4,.2,.8],talk:['talk_teach',.8,.45,.3,.85]},
 halloway:{stand:['stand_restless',.75,.8,.4,1.1],listen:['talk_listen',.9,.6,.3,1.15],talk:['talk_argue',.8,.5,.3,1.05],sit:['sit_restless',.8,.6,0,1.1]},
 price:{stand:['stand_strong',.8,.7,.3,.9],talk:['talk_explain',.7,.45,.3,.9]},
 price_lamp:{stand:['stand_strong',.8,.7,.3,.9],talk:['talk_explain',.7,.45,.3,.9]},
 greta:{stand:['stand_lady',.9,.8,.3,1.05],talk:['talk_explain',.9,.5,.3,1.05]},
 rook:{stand:['stand_easy',1,.8,.35,.85],talk:['talk_teach',.8,.5,.3,.85]},
 rook_bare:{stand:['stand_easy',1,.8,.35,.85],talk:['talk_teach',.8,.5,.3,.85]},
 // Children are never quite still, but with small bodies the ways are short.
 ...Object.fromEntries(['kit','pip','molly','kind_streuner','lehrling','finch'].map((id,i)=>[id,{stand:['stand_restless',.7,.8,.4,1.1+.05*(i%3)],listen:['talk_listen',.8,.6,.3,1.15],talk:['talk_explain',.95,.6,.35,1.15],sit:['sit_restless',.6,.6,0,1.15]}])),
 benji:{stand:['stand_easy',.6,.7,.3,1.1],listen:['talk_listen',.6,.6,.3,1],talk:['talk_explain',.6,.5,.3,1.05],sit:['sit_restless',.5,.6,0,1]},
 // Weight of years: slower, and less of it in the talk.
 ...Object.fromEntries(['anselm','agnes','nachtwaechter','wahrsagerin','turmwaechter'].map((id,i)=>[id,{stand:['stand_old',.85+.05*(i%3),.55,.3,.8+.05*(i%4)],listen:['talk_listen',.55,.45,.2,.8],talk:['talk_explain',.7,.45,.25,.8],sit:['sit_easy',.6,.5,0,.8]}])),
 uhrmacherin:{stand:['stand_old',.8,.7,.3,1.05],talk:['talk_teach',.8,.55,.3,1]},
 crabb:{stand:['stand_restless',.75,.7,.35,.9],talk:['talk_argue',.75,.5,.3,1]},
 // People who explain for a living.
 fenwick:{stand:['stand_easy',.8,.7,.3,.9],talk:['talk_teach',.95,.5,.3,.95]},
 astronom:{stand:['stand_old',.8,.7,.3,.95],talk:['talk_teach',1,.55,.35,1.05]},
 starling:{stand:['stand_still',.8,.6,.3,.9],talk:['talk_teach',.9,.5,.3,.95]},
 maskenmacher:{stand:['stand_easy',.8,.7,.3,.95],talk:['talk_teach',.9,.5,.35,1.05]},
 student:{stand:['stand_restless',.75,.7,.35,1],talk:['talk_teach',.9,.5,.3,1.1]},
 matrose:{stand:['stand_strong',1,.7,.35,.8]},
 // Heavy work, heavy stance.
 ...Object.fromEntries(['moll','gaswerker','brannock','kutscher','kaminkehrer','harker','orrin'].map((id,i)=>[id,{stand:['stand_strong',.85+.05*(i%3),.65,.4,.85+.05*(i%4)],talk:[i%2?'talk_explain':'talk_argue',.8,.45,.3,.9]}])),
 // Upright: rank, stage, good houses.
 offizier:{stand:['stand_still',1,.5,.2,.9],talk:['talk_explain',.6,.4,.25,.9]},
 diva:{stand:['stand_lady',.8,.7,.3,.85],talk:['talk_argue',.75,.5,.35,.9]},
 ashcombe:{stand:['stand_lady',.6,.6,.3,.85],talk:['talk_teach',.6,.5,.3,.85],sit:['sit_easy',.5,.7,0,.85]},
 sufragette:{stand:['stand_lady',.9,.8,.35,1.1],talk:['talk_argue',.9,.5,.35,1.05]},
 gouvernante:{stand:['stand_still',.8,.6,.2,.85],listen:['talk_listen',.4,.5,.2,.7],talk:['talk_teach',.6,.55,.3,.8]},
 gouvernante_cell:{stand:['stand_still',.8,.6,.2,.85],talk:['talk_teach',.6,.55,.3,.8]},
 oda_vey:{stand:['stand_lady',.55,.6,.2,.75],listen:['talk_listen',.5,.5,.2,.8],talk:['talk_explain',.65,.5,.3,.85]},
 // Somebody who is not all there moves as in deep water.
 ...Object.fromEntries(['hester','hester_awake','hester_bed','lilian_echo','ivy'].map((id,i)=>[id,{stand:['stand_still',.75,.7,.3,.65+.05*(i%2)],listen:['talk_listen',.4,.5,.2,.65],talk:['talk_listen',.7,.6,.3,.75],sit:['sit_easy',.5,.6,0,.7]}])),
 ...Object.fromEntries(['zealot_a','zealot_b','chorwaechter','miriam_bell','halbgott'].map((id,i)=>[id,{stand:['stand_still',.8,.5,.2,.75+.05*(i%3)],talk:['talk_teach',.6,.5,.25,.8]}])),
};
const slots=['stand','listen','talk','sit','guard'];
/** id: the person, mind: temper, body: the figure. The answer gives the numbers for
 *  this moment, or null. shares: how much of standing, listening, talking, sitting, and
 *  of waiting for a blow (only for those with a `guard` of their own). */
export function manner(id,mind={},body={}){
 const own=people[id]??people[body.id]??((mind.stoop||0)>1.9?'old':mind.nerves>.45?'restless':body.lady?'lady':body.belly?'broad':null),mine={...usual,...typeof own==='string'?kinds[own]:own};
 const out=Object.assign(new Float32Array(LAYER),{share:0,stepped:[0,0]}),feet=new Float32Array(6);let seen=false;
 // Two who stand side by side never move alike.
 let start=0;for(const c of id)start=(start*31+c.charCodeAt(0))%9973;
 return (t,shares,dt)=>{
  out.fill(0);out.share=0;
  for(let n=0;n<5;n++){
   const w=shares[n];if(!(w>.004)||!mine[slots[n]])continue;
   const [name,strength,head,hands,speed]=mine[slots[n]],v=sample(name,start+t*speed);if(!v)continue;
   const k=w*strength;out.share+=w;
   for(let c=0;c<9;c++)out[c]+=k*v[c];
   for(let c=9;c<12;c++)out[c]+=k*head*v[c];
   for(let c=12;c<18;c++)out[c]+=k*v[c];
   if(hands)for(let c=18;c<24;c++)out[c]+=k*hands*v[c];
  }
  if(!out.share){seen=false;return null}
  // A place that jumps is a step in the recording.
  for(let i=0;i<2;i++){const c=3*i,far=Math.hypot(out[12+c]-feet[c],out[13+c]-feet[c+1])+.25*Math.abs(out[14+c]-feet[c+2]);out.stepped[i]=seen&&dt&&far>.25*dt+.001}
  for(let c=0;c<6;c++)feet[c]=out[12+c];seen=true;return out;
 };
}
