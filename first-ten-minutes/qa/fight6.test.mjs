// The four fights of the sixth case: a shadow that lies down on the floor, a flash that
// eats your nerves, silver that burns, and a man who walks in and out of twelve mirrors.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {play,kits} from './bots.mjs';
import {Bout,arenas,foes,heading} from '../src/fight-rules.js';
import {rooms6,stands6,rivals6} from '../src/plans6.js';
import {createSlime} from '../src/slime.js';
const kinds=['abzug','negativ','slime','guest'];
const rate=(kind,skill,o={})=>{let n=0;for(let i=1;i<=100;i++)n+=play(kind,skill,{seed:i,items:kits[kind],...o}).won;return n/100};
const bout=(kind,o={})=>{const log=[],b=new Bout({kind,...arenas[kind],items:{verband:3},random:()=>.5,event:(k,v)=>log.push([k,v,b?.time]),...o});return [b,log]};
const calm=b=>{for(const f of b.foes){f.intro=false;f.wait=99;b.go(f,'stalk')}};
const said=(log,k)=>log.filter(l=>l[0]===k).length,run=(b,sec,input)=>{for(let i=0;i<sec*60;i++)b.tick(1/60,input)};
// Face to face at a distance, both ready.
const face=(b,d)=>{calm(b);Object.assign(b.p,{x:b.f.x,z:b.f.z+d});b.p.yaw=heading(b.p,b.f);b.f.yaw=heading(b.f,b.p)};
for(const kind of kinds)test(kind+' is honest: mashing loses, paying attention wins',()=>{
 const masher=rate(kind,'masher'),beginner=rate(kind,'beginner'),normal=rate(kind,'normal'),good=rate(kind,'good');
 assert(masher<.4,'masher '+masher);assert(beginner>.5&&beginner<.93,'beginner '+beginner);assert(normal>.8,'normal '+normal);assert(good>.9,'good '+good);assert(beginner>masher+.2);
});
test('Nothing hits without a visible wind-up',()=>{
 for(const kind of kinds)for(let seed=1;seed<10;seed++){
  const seen=[],r=(n=>()=>(n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)(seed);
  const b=new Bout({kind,...arenas[kind],random:r,items:{},event:(k,v)=>{if(k==='windup')seen.push(b.time);if(k==='hurt')assert(b.time-seen.at(-1)>.5,kind+' blow after '+(b.time-seen.at(-1)))}});
  while(!b.over&&b.time<120)b.tick(1/60);assert.equal(b.over,'lost',kind);
 }
});
test('The camera, the opponents who wait and every way back fit the place',()=>{
 for(const kind of kinds){
  const {arena:{x0,x1,z0,z1},start:[a,b,c,d]}=arenas[kind],room=rooms6[kind];
  for(const [p,q] of [[a,b],[c,d]]){assert(p>room.x0&&p<room.x1&&q>room.z0&&q<room.z1,kind);assert(p>x0&&p<x1&&q>z0&&q<z1,kind)}
  assert(stands6[kind]&&(rivals6[kind].lost||rivals6[kind]).at&&foes[kind]);
 }
});
test('Whoever goes out of sight is back in time to be seen',()=>{
 for(const [kind,k] of [['abzug','floor'],['guest','fall']]){
  const [b,log]=bout(kind);face(b,3);b.go(b.f,k);while(!b.f.hidden)b.tick(1/60);const hp=b.f.hp;b.press('light');run(b,.35);assert.equal(b.f.hp,hp,'nobody is there to be hit');
  while(!said(log,'return'))b.tick(1/60);const back=b.time;while(!said(log,'hurt')&&!said(log,'whiff')&&b.time<back+3)b.tick(1/60);assert(b.time-back>.6,kind+' only '+(b.time-back));
 }
});
test('The flash eats composure, unless you cover your eyes',()=>{
 for(const [kind,k] of [['negativ','flash'],['guest','powder']])for(const block of [false,true]){
  const [b,log]=bout(kind);face(b,2);b.p.nerve=60;b.go(b.f,k);run(b,1.7,{x:0,z:0,block});
  assert.equal(said(log,'drained'),block?0:1,kind+(block?' covered':' open'));assert(block?b.p.nerve>55:b.p.nerve<50,kind+' '+b.p.nerve);
 }
});
test('Silver burns until it is bandaged, and never kills by itself',()=>{
 const burn=(heal,hp=100)=>{const [b,log]=bout('slime');face(b,2);b.p.hp=hp;b.go(b.f,'acid');while(!said(log,'acid')&&b.time<9)b.tick(1/60);assert.equal(said(log,'acid'),1);const at=b.p.hp,rest=sec=>{for(let i=0;i<sec*60;i++){b.f.wait=99;b.tick(1/60)}};if(heal){while(b.p.state!=='move')rest(1/60);b.press('item');rest(1.2)}const from=b.p.hp;rest(3.2);return {b,at,from}};
 const open=burn(false);assert(Math.abs(open.at-open.b.p.hp-foes.slime.moves.acid.bleed)<.5,'burnt '+(open.at-open.b.p.hp));
 const bound=burn(true);assert(bound.b.p.hp>=bound.from-.01,'a bandage stops it');
 const weak=burn(false,foes.slime.moves.acid.damage+3);assert(weak.b.p.hp>=1&&weak.b.over!=='lost','it does not kill');
});
test('The silver wave hurts where it passes, and a roll through it does not',()=>{
 for(const roll of [false,true]){
  const [b,log]=bout('slime');face(b,4.2);b.go(b.f,'wave');let done=0,to=0;
  for(let i=0;i<4*60;i++){to=0;for(const r of b.rings){const q=Math.hypot(b.p.x-r.x,b.p.z-r.z)-r.r;if(roll&&!r.seen&&q>0&&q<1.3){r.seen=true;done++;to=1;b.press('dodge')}}b.tick(1/60,{x:to,z:0})}
  assert.equal(said(log,'hurt')>0,!roll,(roll?'rolled '+done:'stood')+', hurt '+said(log,'hurt'));
 }
});
test('A broken mirror throws him out, but only if you know where his silver comes from',()=>{
 for(const k of ['fall','borrow'])for(const lore of [true,false]){
  const [b,log]=bout('guest',{lore});face(b,4);b.go(b.f,k);run(b,.7);b.press('lamp');run(b,.5);
  assert.equal(said(log,'thrown'),lore?1:0,k);assert.equal(b.glass,lore?11:12);if(lore){assert.equal(b.f.state,'stagger');assert.equal(b.f.hidden,false)}
 }
 // There are only twelve, and every one costs composure.
 const [b,log]=bout('guest',{lore:true});face(b,4);for(let i=0;i<20;i++){b.p.nerve=100;b.press('lamp');run(b,1.2);calm(b)}assert.equal(said(log,'glass'),12);assert.equal(b.glass,0);
 const [c,told]=bout('guest',{lore:true});face(c,4);c.p.nerve=15;c.press('lamp');run(c,.6);assert.equal(said(told,'glass'),0);assert.equal(said(told,'nerveless'),1);
});
test('He heals from a mirror unless somebody hits him first',()=>{
 for(const hit of [true,false]){
  const [b,log]=bout('guest');face(b,hit?1.6:5);b.f.hp=b.f.max*.6;b.go(b.f,'borrow');run(b,.5);if(hit)b.press('light');run(b,1.6);
  assert.equal(said(log,'healed'),hit?0:1);assert.equal(said(log,'maskbreak'),hit?1:0);
 }
});
test('The silver: small enough, whole, and every blow announced',()=>{
 const foe=createSlime();let triangles=0,mesh;foe.root.traverse(o=>{if(o.isMesh){triangles+=o.geometry.index.count/3;mesh??=o}});assert(triangles<=16000,triangles+' triangles');
 for(const [kind,beats] of [['splash',2],['acid',1],['wave',1]])for(let beat=0;beat<beats;beat++)for(let i=0;i<=60;i++)foe.update(1/60,{kind,beat,wind:Math.min(1,i/40),strike:i>40?(i-40)/20:0,time:1+i/60,speed:0,stride:0,look:0});
 for(const kind of ['rise','stagger','down'])for(const wind of [0,.5,1])foe.update(1/60,{kind,wind,ash:kind==='down'?wind:0,time:3,speed:0,stride:0,look:0});
 const box=new T.Box3().setFromObject(foe.root);assert(Number.isFinite(box.min.x+box.max.y));foe.dispose?.();
});
