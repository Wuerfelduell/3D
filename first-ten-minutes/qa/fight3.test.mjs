// The two fights of the third case: two opponents at once, and one who parries.
import test from 'node:test';
import assert from 'node:assert/strict';
import {play,kits} from './bots.mjs';
import {Bout,arenas,foes,flat,heading,wrap} from '../src/fight-rules.js';
const rate=(kind,skill,o={})=>{let n=0;for(let i=1;i<=100;i++)n+=play(kind,skill,{seed:i,items:kits[kind],...o}).won;return n/100};
const bout=(kind,o={})=>{const log=[],b=new Bout({kind,...arenas[kind],items:{verband:3},random:()=>.5,event:(k,v)=>log.push([k,v,b?.time]),...o});return [b,log]};
// Past the entrance, and nobody attacks by himself.
const calm=b=>{for(const f of b.foes){f.intro=false;f.wait=99;b.go(f,'stalk')}};
test('The two of the choir are honest: mashing loses, paying attention wins',()=>{
 assert(rate('zealots','masher')<.28);
 const beginner=rate('zealots','beginner');assert(beginner>.5&&beginner<.82,'beginner '+beginner);
 assert(rate('zealots','normal')>.88);assert(rate('zealots','good')>.92);
});
test('Holt’s lesson pays off against the choir',()=>assert(rate('zealots','beginner')>rate('zealots','beginner',{lore:false})+.1));
test('Rook is honest: mashing loses, paying attention wins',()=>{
 assert(rate('rook','masher')<.25);
 const beginner=rate('rook','beginner');assert(beginner>.5&&beginner<.82,'beginner '+beginner);
 assert(rate('rook','normal')>.87);assert(rate('rook','good')>.95);
});
test('What Holt says about Rook makes him easier, and without it he is hard but never hopeless',()=>{
 assert(rate('rook','beginner')>rate('rook','beginner',{lore:false})+.15);
 assert(rate('rook','normal',{lore:false})>.45);assert(rate('rook','good',{lore:false})>.9);
});
test('Nothing hits without a visible wind-up, and the two only strike together in the chorus',()=>{
 for(const kind of ['zealots','rook'])for(let seed=1;seed<12;seed++){
  const seen=[],r=(n=>()=>(n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)(seed);
  const b=new Bout({kind,...arenas[kind],random:r,items:{},event:(k,v)=>{if(k==='windup')seen.push([v,b.time]);if(k==='hurt')assert(b.time-seen.at(-1)[1]>.55,kind+' blow after '+(b.time-seen.at(-1)[1]))}});
  while(!b.over&&b.time<90){b.tick(1/60);const busy=b.foes.filter(f=>b.moveOf(f));if(busy.length>1)assert(busy.every(f=>f.state==='chorus'),busy.map(f=>f.state).join())}
  assert.equal(b.over,'lost');
 }
});
test('The two never get behind your back',()=>{
 let far=0,n=0;const [b]=bout('zealots');calm(b);b.p.x=15;b.p.z=12.9;
 for(let i=0;i<900;i++){b.tick(1/60);if(i>240){n++;far+=Math.abs(wrap(heading(b.p,b.foes[0])-heading(b.p,b.foes[1])))>2}}
 assert(far/n<.05,'behind '+far/n);
});
test('One parry answers both voices of the chorus',()=>{
 const [b,log]=bout('zealots');calm(b);Object.assign(b.foes[0],{x:14.2,z:11.4});Object.assign(b.foes[1],{x:15.8,z:11.4});Object.assign(b.p,{x:15,z:13});
 for(const f of b.foes){f.yaw=heading(f,b.p);b.go(f,'chorus')}
 while(b.foes[0].state==='chorus'&&b.foes[0].t<.95){const t=b.foes[0].t;b.tick(1/60,{x:0,z:0,block:t>.58&&t<.9})}
 assert.equal(log.filter(l=>l[0]==='parry').length,1);assert.equal(b.p.hp,100);for(const f of b.foes)assert(f.poise>70,'poise '+f.poise);
});
test('When one falls the other sings alone and faster, and the fight goes on',()=>{
 const [b,log]=bout('zealots');calm(b);assert.equal(b.harm(9999,b.foes[0]),false);assert.equal(b.over,'');
 assert.equal(b.foes[1].phase,2);b.tick(1/60);assert.equal(b.f,b.foes[1]);b.harm(9999,b.foes[1]);assert.equal(b.over,'won');assert.deepEqual(log.map(l=>l[0]).filter(k=>k==='fell'||k==='won'),['fell','won']);
});
test('Rook’s guard stops light blows, a heavy one beats it down',()=>{
 for(const [cmd,event] of [['light','clang'],['heavy','cracked']]){
  const [b,log]=bout('rook');calm(b);Object.assign(b.p,{x:13.2,z:10.7});b.f.yaw=heading(b.f,b.p);const hp=b.f.hp;b.press(cmd);
  for(let i=0;i<60&&!log.some(l=>l[0]===event);i++)b.tick(1/60);
  assert(log.some(l=>l[0]===event),event);assert.equal(b.f.hp<hp,cmd==='heavy');if(cmd==='heavy')assert(!b.guarded());
 }
});
test('After three blows Rook has to breathe, longer if you know it',()=>{
 for(const lore of [true,false]){
  const [b]=bout('rook',{lore});calm(b);b.go(b.f,'triple');let open=0;b.p.x=8;b.p.z=17;
  for(let i=0;i<360;i++){b.tick(1/60);if(b.f.state==='open'){open+=1/60;assert(!b.guarded())}}
  assert(Math.abs(open-(lore?2.3:1.1))<.1,'open for '+open);
 }
});
test('The lantern dazzles people for a moment, and the tonic comes after the bandages',()=>{
 const [b,log]=bout('zealots',{items:{verband:1,tonikum:1}});calm(b);b.p.z=13.4;b.press('lamp');for(let i=0;i<20;i++)b.tick(1/60);
 assert(log.some(l=>l[0]==='dazzle'));assert(b.foes.some(f=>f.state==='blind'));
 b.p.hp=5;for(const n of [50,90]){calm(b);b.p.hp=5;b.go(b.p,'move');b.press('heal');for(let i=0;i<60;i++)b.tick(1/60);assert.equal(Math.round(b.p.hp),n)}
 assert.deepEqual(b.items,{verband:0,tonikum:0});
});
