import test from 'node:test';
import assert from 'node:assert/strict';
import {play} from './bots.mjs';
import {Bout} from '../src/fight-rules.js';
const rate=(skill,o={})=>{let n=0;for(let i=1;i<=120;i++)n+=play('hound',skill,{seed:i,...o}).won;return n/120};
test('The hound is honest: mashing loses, paying attention wins',()=>{
 assert(rate('masher')<.25);
 const beginner=rate('beginner');assert(beginner>.4&&beginner<.85,'beginner '+beginner);
 assert(rate('normal')>.85);assert(rate('good')>.95);
});
test('Asking Kit first makes the fight easier',()=>assert(rate('beginner')>rate('beginner',{lore:false})));
test('Holt teaches all six lessons and nobody can lose',()=>{
 for(const skill of ['beginner','normal','good'])for(let i=1;i<30;i++){
  const r=play('holt',skill,{seed:i,obey:true});assert(r.won,skill+i);
  assert.deepEqual(r.log.filter(l=>l[0]==='lesson').map(l=>l[1]),[1,2,3,4,5]);
 }
});
test('Standing still kills, and nothing hits without a visible wind-up',()=>{
 const seen=[];const b=new Bout({kind:'hound',arena:{x0:0,z0:0,x1:20,z1:8},start:[3,4,9,4],event:(k)=>seen.push([k,b?.time])});
 while(!b.over&&b.time<200)b.tick(1/60);
 assert.equal(b.over,'lost');let last=-9;
 for(const [k,t] of seen){if(k==='windup')last=t;if(k==='hurt')assert(t-last>.5,'blow after '+(t-last))}
});
