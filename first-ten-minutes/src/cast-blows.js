import {Quaternion} from 'three';
import {clamp,ramp} from './cast-mesh.js';
import {LAYER,whole} from './cast-takes.js';
import {about,sample} from './takes.js';

// Where an opponent moves as a real person did, from the recordings in data/TAKES.md.
// The rules know nothing of this: how long a stagger lasts and where he can be hit
// stays as it is. Only the body is borrowed; weapons keep to our own hands.
//
// Stagger, 2.2 seconds. take: which recording, from: its second at the first moment,
// quick: how fast it runs, legs, back, right and left arm: how much of it,
// till: when he begins to find back into his stance, 0 to 1.
const LONG=2.2;
const reel={
 holt:{take:'reel_hands',from:.1,quick:.95,legs:1,back:.9,right:0,left:1,till:.72},
 souffleur:{take:'reel_hands',from:.1,quick:.95,legs:1,back:.9,right:1,left:1,till:.72},
 zealot_a:{take:'hit_front',from:0,quick:.85,legs:1,back:.9,right:0,left:0,till:.7},
 chorwaechter:{take:'hit_front',from:0,quick:.8,legs:1,back:.9,right:0,left:0,till:.72},
 zealot_b:{take:'hit_right',from:0,quick:.7,legs:1,back:.9,right:0,left:0,till:.6},
 rook_bare:{take:'hit_right',from:0,quick:.7,legs:1,back:.9,right:0,left:1,till:.6},
 mews:{take:'hit_right',from:0,quick:.7,legs:1,back:.9,right:0,left:1,till:.6},
 // Thrown back: real steps, but the arms fly as each of them does it.
 crabb:{take:'reel_back',from:0,quick:1,way:.7,legs:1,back:.5,right:0,left:0,till:.26},
 offizier:{take:'reel_back',from:0,quick:1,way:.7,legs:1,back:.5,right:0,left:0,till:.26},
 starling:{take:'reel_back',from:0,quick:1,way:.7,legs:1,back:.5,right:0,left:0,till:.26},
 ashdown:{take:'reel_back',from:0,quick:1,way:.7,legs:1,back:.5,right:0,left:0,till:.26}
};
const now={name:'',time:0,legs:0,back:0,arms:0,left:0,way:0,treads:true};
export function borrowed(id,action,F){
 const r=action==='reel'?reel[id]:null;if(!r)return null;
 const k=ramp(0,.06,F)*(1-ramp(r.till,Math.min(1,r.till+.24),F));if(k<.002)return null;
 now.name=r.take;now.time=r.from+LONG*F*r.quick;now.legs=r.legs*k;now.back=r.back*k;now.arms=r.right*k;now.left=r.left*k;now.way=r.way||0;
 return now;
}

// Ready to fight: how a real person shifts the weight, over the own ways of everyone
// (cast-bearing.js). How much, how quick, and the share of the head, which else
// would look past the opponent. Who stands like a post on purpose is not in the list.
const sways={holt:[.9,1,.35],crabb:[.7,1.25,.3],zealot_a:[.9,.7,.4],zealot_b:[.8,.6,.4],chorwaechter:[.7,.8,.3],rook_bare:[.3,.5,.2],souffleur:[.8,1.3,.6],offizier:[.8,.55,.4],mews:[.5,.75,.3],starling:[.8,1.1,.5],harker:[.8,1.45,.5],vale:[.8,1.1,.4],ashdown:[.8,.75,.35],schmuggler:[.8,1,.4],schmuggler_b:[.8,1.15,.4]};
export const swayed=id=>Object.hasOwn(sways,id);
const swung=Object.assign(new Float32Array(LAYER),{share:0,stepped:[false,false]});
/** The numbers of `guard_sway` for this moment, k: how ready he is. */
export function swaying(id,time,k){
 const s=sways[id],v=s&&k>.004?sample('guard_sway',time*s[1]):null;if(!v)return null;
 for(let c=0;c<LAYER;c++)swung[c]=k*s[0]*v[c]*(c>8&&c<12?s[2]:1);
 return swung;
}

// A blow is over in a moment, but the body needs longer to get over it. After the
// first recoil it goes on for most of a second as in the recordings: ducked to
// one side or the other, or bent over. Only what changes there since its first
// picture is laid over the stance, so everyone stays who he is.
const pains=['hit_right','hit_left','hit_front'],first={};
export function createAche(){
 const now={k:0,pelvis:new Quaternion(),chest:new Quaternion(),head:new Quaternion()},one=new Quaternion();let t=9,name=pains[0],free=0;
 return {
  hit(n){t=0;name=pains[n%5===4?2:n%2]},
  // able: 1 while nothing else needs the body.
  update(dt,able){
   t+=dt;free+=(able-free)*(1-Math.exp(-dt*(able?30:22)));
   const k=now.k=free*ramp(.04,.2,t)*(1-ramp(.42,.95,t));if(k<.004||!about(name))return null;
   const start=first[name]??=(({pelvis,chest,head})=>[pelvis,chest,head].map(q=>q.clone().invert()))(whole(sample(name,0)));
   const v=whole(sample(name,clamp(t*1.35,0,1.2)));
   ['pelvis','chest','head'].forEach((part,i)=>{const q=now[part].copy(v[part]).multiply(start[i]);if(q.w<0)q.set(-q.x,-q.y,-q.z,-q.w);q.slerp(one,1-k*(i?.75:.5))});
   return now;
  }
 };
}
