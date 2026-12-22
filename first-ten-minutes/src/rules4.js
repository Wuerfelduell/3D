// The opponents of the fourth case and where they are fought. Names and rhythm
// of every attack come from the original encounters. Rules: fight-rules.js.
import {gasRing,stageRing,towerRing} from './plans4.js';
export const arenas4={
 gas:{arena:{...gasRing},start:[17,8.2,22,8.2]},
 clock:{arena:{...towerRing},start:[15,15.6,15,11.4]},
 mask:{arena:{...stageRing},start:[16.2,10.6,21.4,8.4]},
 felix:{arena:{...towerRing},start:[15,15.4,15,9]}
};
export const foes4={
 // The ghost of the leaking main. Mott's valve keeps it from filling up again.
 // Gas burns: a flash of the lantern while it gathers blows it apart, and
 // whoever stands too close with it.
 gas:{hp:960,radius:.55,poise:150,speed:1.9,near:2.7,rest:[.5,1.15],howls:true,reform:.72,fuel:105,moves:{
  breath:{damage:18,hits:[[.9,1.04],[1.3,1.44]],end:2.2,reach:3.1,arc:.62,lunge:1,range:[0,4.6],weight:3,fuel:true},
  flicker:{damage:11,hits:[[.6,.7],[.9,1],[1.2,1.3],[1.5,1.6]],end:2.4,reach:2.5,arc:.95,lunge:.9,range:[0,3.2],weight:2.5},
  burst:{damage:32,hits:[[2,2.16]],end:3.05,reach:3.45,arc:4,lunge:0,range:[0,4.6],weight:2,heavy:true,fuel:true}
 }},
 // The clockwork guard. It turns slowly and jams after every attack. Hettie
 // knows where the winding key sits: in its back.
 clock:{hp:1180,radius:.55,poise:190,speed:1.7,near:2.6,rest:[.6,1.2],howls:true,turn:1.9,jam:[1.75,.85],key:true,moves:{
  tick:{damage:21,hits:[[1,1.15]],end:1.55,reach:2.75,arc:.95,lunge:2,range:[0,4.8],weight:3,opens:true},
  quarter:{damage:13,hits:[[.6,.7],[.9,1],[1.2,1.3],[1.5,1.6]],end:2,reach:2.65,arc:1,lunge:1,range:[0,3.7],weight:2.6,opens:true},
  hour:{damage:32,hits:[[2.1,2.26]],end:2.7,reach:3.35,arc:4,lunge:0,range:[0,4.4],weight:2,heavy:true,opens:true}
 }},
 // The masked player fences like an actor: far lunges, big gestures.
 mask:{hp:900,radius:.4,poise:135,speed:2.6,near:2.8,rest:[.6,1.25],howls:true,dazzle:.7,moves:{
  thrust:{damage:18,hits:[[.8,.93]],end:1.5,reach:2.75,arc:.6,lunge:2.6,range:[0,5],weight:3,pose:'attack'},
  feint:{damage:15,hits:[[.65,.76],[1.4,1.54]],end:2.2,reach:2.65,arc:.72,lunge:1.5,range:[0,4.2],weight:3,pose:'attack'},
  finale:{damage:29,hits:[[1.8,1.95]],end:3.05,reach:2.85,arc:.5,lunge:5.2,range:[2.2,9],weight:2.4,pose:'finale',lead:.34,heavy:true}
 }},
 // Felix keeps his distance and sings. At every stroke of the clock the voices
 // tangle, if the hero knows how the phials work.
 felix:{hp:1120,radius:.4,poise:140,speed:1.8,near:3.3,rest:[.5,1.1],howls:true,dazzle:.8,stroke:9,jam:[1.9,0],moves:{
  aria:{damage:16,hits:[[.9,1.02],[1.5,1.62]],end:2.35,reach:4.5,arc:.5,lunge:0,range:[0,6],weight:3,pose:'aria'},
  choir:{damage:11,hits:[[.6,.7],[.85,.95],[1.1,1.2],[1.35,1.46]],end:2.3,reach:3,arc:4,lunge:0,range:[0,3.3],weight:3,pose:'choir'},
  high:{damage:32,hits:[[2.1,2.28]],end:3.15,reach:8,arc:.3,lunge:0,range:[2.2,10],weight:2,pose:'high',heavy:true},
  whisper:{damage:18,hits:[[.7,.84]],end:1.55,reach:2.4,arc:.9,lunge:2.4,range:[0,4],weight:2.2,pose:'whisper'}
 }}
};
