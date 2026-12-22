// The fourth case: how it starts, and the guided order through it.
import {thirdCase} from './case3.js';
export function fourthCase(){return thirdCase()}
export function fourthStep(s,lang='de'){return s.flags.includes('epilogue4_seen')?s.map==='revier'?{target:'marlowe',text:'',hint:''}:{target:'exit',text:'',hint:'',to:'revier'}:{target:'finish',text:'',hint:''}}
// Before a fight: what the player should know, and what a win brings.
export const notes4={};
// Said once on the way in: [flag, place, German, English, icon].
export const arrivalNotes4=[];
// Pictures of the endings that need another place: ending id -> {at: [map, x, z, yaw], back: [map, [x, z, yaw]], keep, show(stage)}.
export const scenes4={};
// What happens at a line of a talk: 'person/node' -> function(game).
export const talks4={};
// The closing screen of the case: [what comes next, what could have gone better].
export const results4=(s,t,again)=>({4:()=>['',s.ending4==='c4_perfect'?'':again(4)]});
