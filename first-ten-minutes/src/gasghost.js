import {createWarden} from './warden.js';
const same={breath:'claw',flicker:'double',burst:'chorus'};
export function createGasghost(){const w=createWarden(),u=w.update;return {...w,update:(dt,o)=>u(dt,{...o,kind:same[o.kind]||o.kind,beat:(o.beat||0)%2})}}
