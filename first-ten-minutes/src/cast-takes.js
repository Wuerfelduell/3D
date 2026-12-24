// How the numbers of a recorded movement (src/takes.js) lie on our bones.
import {Quaternion} from 'three';

// `whole`: five turns, then places. tools/takes.mjs writes them in this order.
// at      place of the pelvis above the ground, metres of our own height
// pelvis, chest, head   turns, each against the bone below
// hands   right, left: place seen from shoulder and chest, turn, elbow direction
// feet    right, left: place of the ankle, pitch, yaw, direction of the knee
const all={at:new Float32Array(3),pelvis:new Quaternion(),chest:new Quaternion(),head:new Quaternion(),
 hands:[0,1].map(()=>({q:new Quaternion(),p:new Float32Array(3),elbow:new Float32Array(3)})),
 feet:[0,1].map(()=>({p:new Float32Array(3),pitch:0,yaw:0,knee:new Float32Array(3)}))};
const three=(to,v,i)=>{to[0]=v[i];to[1]=v[i+1];to[2]=v[i+2]};
export function whole(v,way=0){
 if(!v)return null;
 all.pelvis.fromArray(v,0);all.chest.fromArray(v,4);all.head.fromArray(v,8);all.hands[0].q.fromArray(v,12);all.hands[1].q.fromArray(v,16);three(all.at,v,20);
 for(let i=0;i<2;i++){
  three(all.hands[i].p,v,23+6*i);three(all.hands[i].elbow,v,26+6*i);
  const f=all.feet[i],k=35+8*i;three(f.p,v,k);f.pitch=v[k+3];f.yaw=v[k+4];three(f.knee,v,k+5);
 }
 // Who really goes the way of the recording keeps his soles where they are.
 if(way&&v.length>52){const x=way*v[51],z=way*v[52];all.at[0]+=x;all.at[2]+=z;for(const f of all.feet){f.p[0]+=x;f.p[2]+=z}}
 return all;
}

// `layer`: what a quiet recording adds to a pose, every number around zero.
//  0 shift of the hips   3 turn of the hips   6 of the chest   9 of the head, x y z each
// 12 right foot, 15 left foot: how far from its usual place it stands, x z yaw
// 18 right hand, 21 left hand, seen from the chest
export const LAYER=24;
