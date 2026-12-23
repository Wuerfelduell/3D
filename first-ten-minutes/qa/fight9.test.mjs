// The three fights of the ninth case: light that sings with stolen voices, the
// professor with his burning glass, and what he turns into when it is taken away.
import test from 'node:test';
import assert from 'node:assert/strict';
import {play,kits} from './bots.mjs';
import {Bout,arenas,foes,heading} from '../src/fight-rules.js';
import {rooms9,stands9,rivals9} from '../src/plans9.js';
import {styles,words} from '../src/fight9.js';
const kinds=['sternlicht','starling','halbgott'];
const rate=(kind,skill,o={})=>{let n=0;for(let i=1;i<=100;i++)n+=play(kind,skill,{seed:i,items:kits[kind],...o}).won;return n/100};
const bout=(kind,o={})=>{const log=[],b=new Bout({kind,...arenas[kind],items:{verband:3},random:()=>.5,event:(k,v)=>log.push([k,v,b?.time]),...o});return [b,log]};
const calm=b=>{for(const f of b.foes){f.intro=false;f.wait=99;b.go(f,'stalk')}};
const said=(log,k)=>log.filter(l=>l[0]===k).length,run=(b,sec)=>{for(let i=0;i<sec*60;i++)b.tick(1/60)};
// Face to face at a distance, both ready.
const face=(b,d)=>{calm(b);Object.assign(b.p,{x:b.f.x,z:b.f.z+d});b.p.yaw=heading(b.p,b.f);b.f.yaw=heading(b.f,b.p)};
for(const kind of ['sternlicht','starling'])test(kind+' is honest: mashing loses, paying attention wins',()=>{
 const masher=rate(kind,'masher'),beginner=rate(kind,'beginner'),normal=rate(kind,'normal'),good=rate(kind,'good');
 assert(masher<.4,'masher '+masher);assert(beginner>.5&&beginner<.88,'beginner '+beginner);assert(normal>.8,'normal '+normal);assert(good>.9,'good '+good);assert(beginner>masher+.2);
});
test('Hardly anybody beats the demigod, but the best can, and the names help',()=>{
 const lore=o=>['masher','beginner','normal','good'].map(k=>rate('halbgott',k,{lore:o})),[m,b,n,g]=lore(true),[,,plain,able]=lore(false);
 assert(m<.05,'masher '+m);assert(b<.2,'beginner '+b);assert(n<.5,'normal '+n);assert(g>.35,'good '+g);assert(able>.08&&able<g,'good without the names '+able);assert(plain<=n);
});
test('Nothing hits without a visible wind-up',()=>{
 for(const kind of kinds)for(let seed=1;seed<10;seed++){
  const seen=[],r=(n=>()=>(n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)(seed);
  const b=new Bout({kind,...arenas[kind],random:r,items:{},event:(k,v)=>{if(k==='windup')seen.push(b.time);if(k==='hurt')assert(b.time-seen.at(-1)>.5,kind+' blow after '+(b.time-seen.at(-1)))}});
  while(!b.over&&b.time<120)b.tick(1/60);assert.equal(b.over,'lost',kind);
 }
});
test('The camera, the opponents who wait and every way back fit the dome',()=>{
 for(const kind of kinds){
  const {arena:{x,z,r},start:[a,b,c,d]}=arenas[kind],room=rooms9[kind];
  for(const [p,q] of [[a,b],[c,d]])assert(Math.hypot(p-x,q-z)<r&&p>room.x0&&p<room.x1&&q>room.z0&&q<room.z1,kind);
  assert(x-r>room.x0&&x+r<room.x1&&z-r>room.z0&&z+r<room.z1,kind+' ring');
  assert(stands9[kind]&&rivals9[kind].lost.at&&foes[kind]&&styles[kind]);
 }
 assert.equal(rivals9.starling.then,'halbgott');assert(rivals9.halbgott.story);
});
test('Every line of the fights is there in both languages',()=>{
 const de=words(a=>a),en=words((a,b)=>b),keys=Object.keys(de);
 for(const k of keys)assert(de[k]&&en[k]&&de[k]!==en[k],k);
 for(const kind of kinds)if(foes[kind].howls)assert(de[kind+'phase'],kind);
 const used=new Set([...Object.values(styles).map(String).join().matchAll(/say\((?:[^'()]*\?)?'(\w+)'(?::'(\w+)')?\)/g)].flatMap(m=>[m[1],m[2]]).filter(Boolean));
 assert(used.size>8);for(const k of used)assert(de[k],k+' has no words');
});
test('A stolen voice wears you down until a heavy blow cuts it off',()=>{
 for(const kind of ['sternlicht','starling']){
  const [b]=bout(kind);face(b,3.6);b.go(b.f,'voice');const full=b.p.nerve;run(b,2.2);assert(b.p.nerve<full-15,kind+' '+b.p.nerve);
  for(const key of ['light','heavy']){const [b,log]=bout(kind);face(b,1.6);b.go(b.f,'voice');run(b,.7);b.press(key);run(b,1.1);assert.equal(said(log,'songbreak')>0,key==='heavy',kind+' '+key)}
 }
});
test('The stolen shadow catches light blows and tears under a heavy one',()=>{
 for(const key of ['light','heavy']){
  const [b,log]=bout('starling');face(b,1.7);b.f.skin=8;const hp=b.f.hp;b.press(key);run(b,1);
  assert.equal(said(log,'clang')>0,key==='light');assert.equal(said(log,'cracked')>0,key==='heavy');assert.equal(b.f.hp<hp-20,key==='heavy',key+' '+(hp-b.f.hp));
 }
});
test('Elias’s name breaks the voice only if you can prove whose it is',()=>{
 for(const lore of [true,false]){const [b,log]=bout('starling',{lore});face(b,4);b.go(b.f,'voice');run(b,.9);b.press('lamp');run(b,.6);assert.equal(said(log,'fork'),lore?1:0);if(lore)assert.equal(b.f.state,'stagger')}
});
test('He drinks what he harvests, unless a blow finds him first',()=>{
 for(const hit of [true,false]){const [b,log]=bout('starling');face(b,hit?1.7:7);b.f.hp=b.f.max*.5;const hp=b.f.hp;b.go(b.f,'harvest');run(b,.6);if(hit)b.press('light');run(b,1.4);assert.equal(b.f.hp>hp,!hit,'hit '+hit);assert.equal(said(log,'healed')>0,!hit)}
});
test('Five names can be called, each of them once, and each makes him stagger',()=>{
 const [b,log]=bout('halbgott',{lore:true});
 for(let i=1;i<8;i++){face(b,4);b.p.stamina=b.p.nerve=100;b.press('lamp');run(b,.5);assert.equal(said(log,'name'),Math.min(i,5));assert.equal(b.f.state==='stagger',i<6,'name '+i);run(b,.7)}
 const [c,quiet]=bout('halbgott',{lore:false});face(c,4);c.press('lamp');run(c,1);assert.equal(said(quiet,'name'),0);
});
