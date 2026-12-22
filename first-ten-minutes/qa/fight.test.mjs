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
const warden=(skill,o={})=>{let n=0;for(let i=1;i<=120;i++)n+=play('warden',skill,{seed:i,items:{verband:3,bannsalz:3},...o}).won;return n/120};
test('The warden is honest: mashing loses, paying attention wins',()=>{
 assert(warden('masher')<.3);
 const beginner=warden('beginner');assert(beginner>.45&&beginner<.85,'beginner '+beginner);
 assert(warden('normal')>.88);assert(warden('good')>.94);
 // Without the salt and with the box still playing he is hard, but never hopeless.
 const bare={lore:false,items:{verband:2,bannsalz:0}};assert(warden('normal',bare)>.25);assert(warden('good',bare)>.8);
});
test('Smashing the music box first makes the warden easier',()=>{
 assert(warden('beginner')>warden('beginner',{lore:false})+.08);
 const heard=o=>play('warden','good',{seed:3,items:{verband:3,bannsalz:3},...o}).log.map(l=>l[0]);
 assert(heard({lore:false}).includes('reform'));assert(!heard({lore:true}).includes('reform'));
});
test('One step back is enough against the choir',()=>{
 const b=new Bout({kind:'warden',arena:{x0:0,z0:0,x1:20,z1:20},start:[10,12.2,10,10],lore:true,items:{}});b.f.intro=false;b.go(b.f,'chorus');
 while(b.f.state==='chorus'){if(b.f.t>.6&&!b.done){b.done=true;b.press('dodge')}b.tick(1/60,{x:0,z:0})}
 assert.equal(b.p.hp,100);
});
