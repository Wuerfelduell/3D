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
// Who is not `usual`. A name of `kinds`, or entries of one's own.
const people={player:{stand:['stand_strong',.75,.5,0,1],guard:['guard_sway',.8,.3,0,.9]}};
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
