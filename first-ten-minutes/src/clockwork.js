import {createWarden} from './warden.js';
const same={tick:'claw',quarter:'double',hour:'chorus',stuck:'stagger'};
export function createClockwork(){const w=createWarden(),u=w.update;return {...w,update:(dt,o)=>u(dt,{...o,kind:same[o.kind]||o.kind,beat:(o.beat||0)%2})}}
