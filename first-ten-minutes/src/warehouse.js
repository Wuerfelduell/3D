import * as T from 'three';
import {Carve} from './carve.js';
// Warehouse 7. Stand-in until the place is built, see CASE3.md.
export function buildWarehouse(material){
 const root=new T.Group(),g=new Carve();
 g.box(15,3,2.4,25,6,.6,0x4a3828);g.box(15,3,20,25,6,.6,0x4a3828);g.box(2.8,3,11,.6,6,18,0x4a3828);g.box(27.2,3,11,.6,6,18,0x4a3828);g.box(15,.5,5,3.4,1,1,0x6a4a30);g.make(material,root);
 return {root,room:true,blocks:[[2,1.8,28,2.9,6],[2,19.7,28,20.6,6],[2,2,3.2,20,6],[26.8,2,28,20,6],[13.3,4.5,16.7,5.5,1.05]],
  lamps:[[14,1.6,5,2.4],[16,1.6,5,2.4],[5,2.6,8,3],[25,2.6,14,3]],grounds:[['wood',[[2,1,28,21]]]],span:[3,2,27,20],
  mood:{fog:0x1b3a3c,low:0x24504e,east:0x35686a,density:.03,air:[1,.1,0,.1],sun:0x8fd0d8,sunlight:1.4,hemi:[0x7fa6b0,0x4a3626,.8],env:.36,lamps:1.6,up:0,lamp:1.2,exposure:1.2,from:[6,22,-26]},
  update(){},eye(){},candles(){}};
}
