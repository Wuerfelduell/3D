// Stand-in until the real one arrives.
import {song} from './fight4.js';
const basic=ctx=>{const s=song(ctx,{});return {event:(id)=>['vanish','return','windup','ring','songbreak','healed','skinbreak'].includes(id),update:dt=>s.update(dt),dispose:()=>s.dispose()}};
export const styles={drowned:basic,weave:basic,wren:basic};
export const words=t=>({});
