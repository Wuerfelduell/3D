import * as T from 'three';
import {Carve} from './carve.js';
// Placeholder for the crypt under St. Ebba.
export function buildCrypt(material){
 const root=new T.Group(),blocks=[],lamps=[[7,2.2,4.4,3],[19,2.2,4.4,3],[13,1.8,3.6,3.4],[6,2.4,16,2.6],[20,2.4,16,2.6]],g=new Carve();
 const wall=(a,b,c,d,h,col=0x4b575f)=>{blocks.push([a,b,c,d,h]);g.box((a+c)/2,h/2,(b+d)/2,c-a,h,d-b,col,.1)};
 wall(3,1.6,23,2.8,5);wall(3,19.5,11.8,20.4,5);wall(14.2,19.5,23,20.4,5);wall(3,1.6,4.2,20.4,5);wall(21.8,1.6,23,20.4,5);wall(12,3,14,3.9,1.05,0x737a80);
 for(const x of [6,20])for(const z of [7,11,15])wall(x-.4,z-.4,x+.4,z+.4,5);
 g.make(material,root);
 return {root,blocks,lamps,room:true,span:[4,2.5,22,19.5],grounds:[['stone',[[2,1,24,22]]]],
  mood:{fog:0x16262c,low:0x1d3a3c,east:0x2c4a4c,density:.03,air:[1,.1,0,.2],from:[5,26,8],sun:0x86c4c4,sunlight:.8,hemi:[0x5f8890,0x241c18,.7],env:.3,lamps:1.7,up:0,lamp:1.25,exposure:1.2},
  update(dt,t){material.userData.clock.value=t}};
}
