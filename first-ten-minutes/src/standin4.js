// Bare rooms for the places of case 4 that are not built yet. Goes away with the last of them.
import * as T from 'three';
import {Stone} from './crypt-craft.js';
export function bare(material,[x0,z0,x1,z1],room=true){
 const root=new T.Group(),g=new Stone(3),H=room?4.4:5;
 g.sheet(20,20,(u,v)=>[x0+(x1-x0)*u,0,z1+(z0-z1)*v],0x6a6258,0,{});
 g.at((x0+x1)/2,0,z0,0,()=>g.wall(-(x1-x0)/2,(x1-x0)/2,()=>H,0x7c6a60,{seed:2}));
 g.at(x0,0,(z0+z1)/2,Math.PI/2,()=>g.wall(-(z1-z0)/2,(z1-z0)/2,()=>H,0x7c6a60,{seed:3}));g.at(x1,0,(z0+z1)/2,-Math.PI/2,()=>g.wall(-(z1-z0)/2,(z1-z0)/2,()=>H,0x7c6a60,{seed:4}));
 const lamps=[[x0+3,2.4,z0+2,5],[(x0+x1)/2,2.6,z0+2,5],[x1-3,2.4,z0+2,5]];g.bathe(lamps,{gain:1.2,cold:1,floor:1});g.make(material,root,false);
 return {root,room,blocks:[[x0-1,z0-1,x1+1,z0+.1,8],[x0-1,z0,x0+.1,z1,8],[x1-.1,z0,x1+1,z1,8],[x0-1,z1,x1+1,z1+1,8]],lamps,span:[x0,z0,x1,z1],grounds:[['wood',[[x0,z0,x1,z1]]]],gas(){},valve(){},
  mood:{fog:0x27354a,low:0x3a4c62,east:0x5a5a5a,density:.017,air:[.8,.13,.1,.35],sun:0xffcf8a,sunlight:3,hemi:[0x93a6c4,0x7a5c40,2.1],env:.42,lamps:1.9,up:0,lamp:1.2,exposure:1.2,from:[0,17,28]},update(dt,t){material.userData.clock.value=t}};
}
