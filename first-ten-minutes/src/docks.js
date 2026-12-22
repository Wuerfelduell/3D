import * as T from 'three';
import {Carve} from './carve.js';
// The canal docks at night. Stand-in until the place is built, see CASE3.md.
export function buildDocks(material){
 const root=new T.Group(),g=new Carve();
 g.box(30,4,4,64,8,3,0x4a4440);g.box(21,-.05,22.8,4,.1,8.6,0x4a3828);g.box(47,-.05,21.8,4,.1,6.6,0x4a3828);g.make(material,root);
 return {root,blocks:[[-2,0,62,5.9,8],[-2,18.7,19,30,.2],[23,18.7,45,30,.2],[49,18.7,62,30,.2],[19,27.2,23,30,.2],[45,25.2,49,30,.2]],
  lamps:[[8,3.2,6.6,4],[31,3,6.5,4],[48,3.2,6.6,4]],grounds:[['stone',[[-10,-2,70,18.7]]],['water',[[-30,18.7,95,70,-1.15]]]],span:[0,6,60,40],
  mood:{fog:0x1b2a44,low:0x243d58,east:0x6b5540,density:.02,air:[.45,.13,.4,.5],sun:0x9dbcf0,sunlight:1.5,hemi:[0x7898d0,0x2c2a34,1.05],env:.46,lamps:2.9,up:3.1,lamp:1.25,exposure:1.27,axis:[0,0,1],moon:[.2,.42,.88],from:[8,24,26]},
  update(){}};
}
