// Stand-in until the goods yard arrives.
import * as T from 'three';
import {Stone} from './crypt-craft.js';
export function buildGoodsYard(material){
 const root=new T.Group(),g=new Stone(3);g.box(19,.3,8.0,32,.6,.8,0x5a6064,.1);g.box(8.7,1.2,12,7.4,2.2,2,0x3a2f28,-2);g.box(21.3,1.2,12,7.4,2.2,2,0x3a2f28,-2);g.box(19,1.1,19.5,32,2.2,.1,0x4a3a2c,-2);g.box(15.2,.4,13.2,.6,.8,.6,0x5a4632,-2);
 g.make(material,root,true).name='Stand-in';
 const mood={fog:0x4a5866,low:0x3c4c58,east:0x5a6270,density:.03,air:[.8,.1,.1,.35],sun:0xb8c8dc,sunlight:2,hemi:[0x9fb0c4,0x5c5a58,1.8],env:.5,lamps:2,up:0,lamp:1.2,exposure:1.2,from:[-10,24,-20]};
 return {root,blocks:[[3,7,35,8.4,.6],[5,11,12.4,13,2.2],[17.6,11,25,13,2.2],[14.9,12.9,15.5,13.5,.8],[3,19.4,35,20,2.4]],lamps:[[10,3,17,5]],span:[3,1,35,21],grounds:[['stone',[[-40,-20,80,50]]]],mood,train(){},steam(){},update(dt,t){material.userData.clock.value=t}};
}
