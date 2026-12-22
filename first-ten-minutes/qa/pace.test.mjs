import test from 'node:test';
import assert from 'node:assert/strict';
import {Pace,steps} from '../src/pace.js';
// A chip that needs `cost` ms for each step, behind a 60 Hz screen.
const play=(p,cost,sec,steady)=>{let changes=0;for(let t=0;t<sec;){const need=cost(p.at),r=need/(1000/60),dt=(r<=1?1:Math.random()<r%1?Math.ceil(r):Math.max(1,Math.floor(r)))/60;t+=dt;if(p.frame(dt,steady))changes++}return changes};
test('the picture gets simpler until it runs at 60',()=>{
 const p=new Pace();play(p,i=>26-i*1.6,40);assert(26-p.at*1.6<=20.5,'still slow at '+p.at);
});
test('a fast chip gets the full picture and keeps it',()=>{
 const p=new Pace();play(p,()=>6,60);assert.equal(p.at,0);assert.equal(play(p,()=>6,120),0);
});
test('it does not swing to and fro',()=>{
 const p=new Pace(),cost=i=>i>=5?15:24;play(p,cost,60);assert(play(p,cost,240)<=4);
});
test('it recovers in a lighter place, but not in a fight',()=>{
 const p=new Pace();play(p,()=>40,20);assert.equal(p.at,steps.length-1);p.enter('station');
 assert.equal(play(p,()=>8,30,true),0);play(p,()=>8,120);assert.equal(p.at,0);
});
test('a place remembers its step',()=>{
 const p=new Pace();p.enter('street');play(p,i=>i>=5?15:24,60);const at=p.at;p.enter('station');play(p,()=>8,60);assert(p.at<at);p.enter('street');assert.equal(p.at,at);
});
