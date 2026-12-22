import {createWarden} from './warden.js';
const same={whisper:'double',swallow:'claw',silence:'claw'};
export function createEater(){const w=createWarden(),u=w.update;return {...w,update:(dt,o)=>{w.root.visible=!(o.hide>.5);u(dt,{...o,kind:same[o.kind]||o.kind,beat:(o.beat||0)%2})}}}
