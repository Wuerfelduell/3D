// The four fights of the fourth case: gas that burns, clockwork that jams, an
// actor with a rapier, and a singer who falls out of time with the great clock.
import test from 'node:test';
import assert from 'node:assert/strict';
import {play,kits} from './bots.mjs';
import {Bout,arenas,foes,heading} from '../src/fight-rules.js';
import {rooms4,stands4,rivals4} from '../src/plans4.js';
const kinds=['gasgeist','clockguard','masked','felix'];
const rate=(kind,skill,o={})=>{let n=0;for(let i=1;i<=100;i++)n+=play(kind,skill,{seed:i,items:kits[kind],...o}).won;return n/100};
const bout=(kind,o={})=>{const log=[],b=new Bout({kind,...arenas[kind],items:{verband:3},random:()=>.5,event:(k,v)=>log.push([k,v,b?.time]),...o});return [b,log]};
const calm=b=>{for(const f of b.foes){f.intro=false;f.wait=99;b.go(f,'stalk')}};
const said=(log,k)=>log.filter(l=>l[0]===k).length;
for(const kind of kinds)test(kind+' is honest: mashing loses, paying attention wins',()=>{
 const masher=rate(kind,'masher'),beginner=rate(kind,'beginner'),normal=rate(kind,'normal'),good=rate(kind,'good');
 assert(masher<.36,'masher '+masher);assert(beginner>.5&&beginner<.86,'beginner '+beginner);assert(normal>.8,'normal '+normal);assert(good>.9,'good '+good);
});
test('What people tell you makes three of the fights easier, and without it they are hard but never hopeless',()=>{
 for(const kind of ['gasgeist','clockguard','felix']){
  const known=rate(kind,'beginner'),not=rate(kind,'beginner',{lore:false});assert(known>not+.08,kind+' '+known+' and '+not);
  assert(rate(kind,'normal',{lore:false})>.45,kind);assert(rate(kind,'good',{lore:false})>.85,kind);
 }
});
test('Nothing hits without a visible wind-up',()=>{
 for(const kind of kinds)for(let seed=1;seed<10;seed++){
  const seen=[],r=(n=>()=>(n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)(seed);
  const b=new Bout({kind,...arenas[kind],random:r,items:{},event:(k,v)=>{if(k==='windup')seen.push(b.time);if(k==='hurt')assert(b.time-seen.at(-1)>.5,kind+' blow after '+(b.time-seen.at(-1)))}});
  while(!b.over&&b.time<90)b.tick(1/60);assert.equal(b.over,'lost');
 }
});
test('The camera, the opponents who wait and every way back fit the place',()=>{
 for(const kind of kinds){
  const {arena:{x0,x1,z0,z1,x,z,r},start:[a,b,c,d]}=arenas[kind],room=rooms4[kind];
  for(const [p,q] of [[a,b],[c,d]]){assert(p>room.x0&&p<room.x1&&q>room.z0&&q<room.z1,kind);if(r)assert(Math.hypot(p-x,q-z)<r,kind);else if(x0!=null)assert(p>x0&&p<x1&&q>z0&&q<z1,kind)}
  assert(stands4[kind]&&rivals4[kind].lost&&foes[kind]);
 }
});
test('The lantern lights the gas only while the ghost draws it in, and burns whoever stands too close',()=>{
 for(const [far,t,event] of [[3.2,.5,'ignite'],[2,.5,'singed'],[3.2,0,'nogas']]){
  const [b,log]=bout('gasgeist',{lore:true});calm(b);Object.assign(b.f,{x:22,z:8.2});Object.assign(b.p,{x:22-far,z:8.2});b.p.yaw=heading(b.p,b.f);b.f.yaw=heading(b.f,b.p);
  if(t){b.go(b.f,'burst');for(let i=0;i<t*60;i++)b.tick(1/60)}
  const hp=b.f.hp;b.press('lamp');for(let i=0;i<30&&!said(log,event);i++)b.tick(1/60);
  assert.equal(said(log,event),1,event);if(event==='nogas')assert.equal(b.f.hp,hp);else{assert(b.f.hp<hp-60);assert.equal(b.f.state,'blind')}
  assert.equal(b.p.hp<100,event==='singed');
 }
});
test('Without Mott’s valve the ghost fills up again once',()=>{
 for(const lore of [true,false]){const [b,log]=bout('gasgeist',{lore});calm(b);b.harm(b.f.hp*.6);b.tick(1/60);for(let i=0;i<200;i++)b.tick(1/60);assert.equal(said(log,'reform'),lore?0:1);assert.equal(b.f.hp>b.f.max*.6,!lore)}
});
test('The clockwork jams after every attack, longer if you know the key, and the key is in its back',()=>{
 for(const lore of [true,false]){
  const [b]=bout('clockguard',{lore});calm(b);b.go(b.f,'tick');let open=0;b.p.x=22;b.p.z=17;for(let i=0;i<300;i++){b.tick(1/60);if(b.f.state==='open')open+=1/60}
  assert(Math.abs(open-foes.clockguard.jam[lore?0:1])<.1,'open for '+open);
 }
 const blow=behind=>{const [b]=bout('clockguard',{lore:true});calm(b);Object.assign(b.f,{x:15,z:11});Object.assign(b.p,{x:15,z:12.7});b.p.yaw=heading(b.p,b.f);b.f.yaw=heading(b.f,b.p)+(behind?Math.PI:0);b.go(b.f,'open');const hp=b.f.hp;b.press('light');for(let i=0;i<40;i++)b.tick(1/60);return hp-b.f.hp};
 assert(blow(true)>blow(false)*1.25,blow(true)+' and '+blow(false));
});
test('At every stroke of the clock Felix loses the beat, if you know how the phials work',()=>{
 for(const lore of [true,false]){
  const [b,log]=bout('felix',{lore});calm(b);b.p.x=22;b.p.z=16;let open=0;for(let i=0;i<20*60;i++){b.p.hp=100;b.f.wait=99;b.tick(1/60);if(b.f.state==='open')open+=1/60}
  assert(said(log,'stroke')>=2);assert.equal(open>1.5,lore,'open for '+open);
 }
});
