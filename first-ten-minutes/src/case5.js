// The fifth case: how it starts, and the guided order through it.
import {fourthCase} from './case4.js';
export function fifthCase(){return fourthCase()}
export function fifthStep(s,lang='de'){return {target:'finish',text:'',hint:''}}
// Before a fight: what the player should know, and what a win brings.
export const notes5={};
// Said once on the way in: [flag, place, German, English, icon].
export const arrivalNotes5=[];
// Pictures of the endings that need another place: ending id -> {at: [map, x, z, yaw], back: [map, [x, z, yaw]], keep, show(stage)}.
export const scenes5={};
// What happens at a line of a talk: 'person/node' -> function(game).
export const talks5={};
// The closing screen of the case: [what comes next, what could have gone better, headline if nothing follows].
export const results5=(s,t,again)=>({5:()=>['',s.ending5==='c5_perfect'?'':again(5),'']});
