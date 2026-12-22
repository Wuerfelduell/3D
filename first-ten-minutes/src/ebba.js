import * as T from 'three';
import {Carve} from './carve.js';
// Placeholder for the graveyard and the burnt chapel of St. Ebba.
export function buildEbba(material){
 const root=new T.Group(),blocks=[],lamps=[[28.6,1.4,14.2,2.4],[32,3.2,37.6,4],[52,2.3,24.6,3]],g=new Carve();
 const wall=(a,b,c,d,h,col=0x59636c)=>{blocks.push([a,b,c,d,h]);g.box((a+c)/2,h/2,(b+d)/2,c-a,h,d-b,col,.1)};
 wall(23.6,3.6,24.5,19.8,4);wall(39.5,3.6,40.4,19.8,4);wall(23.6,3.4,40.4,4.3,8);wall(23.6,19.2,29.8,20.1,4);wall(34.2,19.2,40.4,20.1,4);
 wall(30.2,5,33.8,6.2,1.05,0x737a80);wall(31.2,7.8,32.8,10,.26,0x686f76);
 wall(49.5,19,57,23.2,2.8,0x4a3a2c);wall(10.6,22.4,12.4,24,.3,0x8a7034);
 g.make(material,root);
 return {root,blocks,lamps,weather:'ash',span:[0,2,64,42],grounds:[['stone',[[24,4,40,20],[29,20,35,42],[-30,27.6,94,31]]]],
  fumes:(i,r)=>[r()*64,.5+r()*.6,6+r()*34],
  mood:{fog:0x31414c,low:0x3d5358,east:0x8d8a68,axis:[0,0,-1],moon:[-.34,.42,-.84],from:[-14,17,-34],ember:[.36,.34,.22],density:.024,air:[.45,.13,.4,.5],sun:0xa8c2e8,sunlight:1.5,hemi:[0x7f97bc,0x2c3034,1.1],env:.42,lamps:2.9,up:3.1,lamp:1.25,exposure:1.25},
  update(dt,t){material.userData.clock.value=t}};
}
