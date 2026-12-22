import {createWarden} from './warden.js';
const same={bell:'claw',echo:'chorus',skin:'rise',fall:'delay'};
export function createAngel(){const w=createWarden(),u=w.update;return {...w,update:(dt,o)=>u(dt,{...o,kind:same[o.kind]||o.kind,beat:(o.beat||0)%2})}}
