// Stand-in until the real one arrives.
import * as T from 'three';
import {Stone} from './crypt-craft.js';
export function buildDreamCellar(material){
 const root=new T.Group(),g=new Stone(3),X0=3,X1=21,Z0=3,Z1=17,x=(X0+X1)/2,z=(Z0+Z1)/2,a=(X1-X0)/2,b=(Z1-Z0)/2,lamps=[[x,2.4,z,5,0xffb45a],[X0+3,2.4,z,4,0xffb45a]];
 g.at(x,0,Z0,0,()=>g.wall(-a,a,()=>4.5,0x6b564c));g.at(x,0,Z1,Math.PI,()=>g.wall(-a,a,()=>4.5,0x6b564c));g.at(X0,0,z,Math.PI/2,()=>g.wall(-b,b,()=>4.5,0x6b564c));g.at(X1,0,z,-Math.PI/2,()=>g.wall(-b,b,()=>4.5,0x6b564c));g.bathe(lamps);
 g.make(material,root,true).layers.set(1);
 return {root,room:true,blocks:[[X0-1,Z0-1,X1+1,Z0+.1,5],[X0-1,Z1-.1,X1+1,Z1+1,5],[X0-1,Z0,X0+.1,Z1,5],[X1-.1,Z0,X1+1,Z1,5]],lamps,span:[X0,Z0,X1,Z1],grounds:[['wood',[[X0-.5,Z0-.5,X1+.5,Z1+.5]]]],
  mood:{fog:0x26343f,low:0x3a5060,east:0x4a5666,density:.018,air:[.8,.13,.1,.35],sun:0xa9c4f4,sunlight:3.4,hemi:[0x8ba3c4,0x5f4c40,1.95],env:.5,lamps:2.0,up:0,lamp:1.2,exposure:1.22,from:[19,22.5,22]},update(dt,t){material.userData.clock.value=t}};
}
