// The three fights of the seventh case: a wave over the floor and a puddle to
// vanish in, threads that sing you to sleep, and a matron behind sleeping shadows.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {play,kits} from './bots.mjs';
import {Bout,arenas,foes,heading} from '../src/fight-rules.js';
import {rooms7,stands7,rivals7} from '../src/plans7.js';
import {styles,words} from '../src/fight7.js';
import {createDrowned} from '../src/drowned.js';
import {createWeave,createShades} from '../src/weave.js';
const kinds=['drowned','weave','wren'];
const rate=(kind,skill,o={})=>{let n=0;for(let i=1;i<=100;i++)n+=play(kind,skill,{seed:i,items:kits[kind],...o}).won;return n/100};
const bout=(kind,o={})=>{const log=[],b=new Bout({kind,...arenas[kind],items:{verband:3},random:()=>.5,event:(k,v)=>log.push([k,v,b?.time]),...o});return [b,log]};
const calm=b=>{for(const f of b.foes){f.intro=false;f.wait=99;b.go(f,'stalk')}};
const said=(log,k)=>log.filter(l=>l[0]===k).length,run=(b,sec)=>{for(let i=0;i<sec*60;i++)b.tick(1/60)};
// Face to face at a distance, both ready.
const face=(b,d)=>{calm(b);Object.assign(b.p,{x:b.f.x,z:b.f.z+d});b.p.yaw=heading(b.p,b.f);b.f.yaw=heading(b.f,b.p)};
for(const kind of kinds)test(kind+' is honest: mashing loses, paying attention wins',()=>{
 const masher=rate(kind,'masher'),beginner=rate(kind,'beginner'),normal=rate(kind,'normal'),good=rate(kind,'good');
 assert(masher<.4,'masher '+masher);assert(beginner>.5&&beginner<.88,'beginner '+beginner);assert(normal>.8,'normal '+normal);assert(good>.9,'good '+good);assert(beginner>masher+.2);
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
  const {arena:{x0,x1,z0,z1},start:[a,b,c,d]}=arenas[kind],room=rooms7[kind];
  for(const [p,q] of [[a,b],[c,d]])assert(p>x0&&p<x1&&q>z0&&q<z1&&p>room.x0&&p<room.x1&&q>room.z0&&q<room.z1,kind);
  assert(stands7[kind]&&(rivals7[kind].lost||rivals7[kind]).at&&foes[kind]&&styles[kind]);
 }
});
test('Every line of the fights is there in both languages',()=>{
 const de=words(a=>a),en=words((a,b)=>b),keys=Object.keys(de);
 for(const k of keys)assert(de[k]&&en[k]&&de[k]!==en[k],k);
 for(const kind of kinds)if(foes[kind].howls)assert(de[kind+'phase'],kind);
 const used=new Set([...Object.values(styles).map(String).join().matchAll(/say\((?:[^'()]*\?)?'(\w+)'(?::'(\w+)')?\)/g)].flatMap(m=>[m[1],m[2]]).filter(Boolean));
 assert(used.size>8);for(const k of used)assert(de[k],k+' has no words');
});
test('A lullaby wears you down until a heavy blow cuts it off',()=>{
 for(const kind of ['weave','wren']){
  const [b]=bout(kind);face(b,4);b.go(b.f,'lullaby');const full=b.p.nerve;run(b,1.8);assert(b.p.nerve<full-15,kind+' '+b.p.nerve);
  for(const key of ['light','heavy']){const [b,log]=bout(kind);face(b,1.6);b.go(b.f,'lullaby');run(b,.7);b.press(key);run(b,1.1);assert.equal(said(log,'songbreak')>0,key==='heavy',kind+' '+key)}
 }
});
test('Nobody can hit him in his puddle, and he comes up in time to be seen',()=>{
 const [b,log]=bout('drowned');face(b,2);b.go(b.f,'drag');run(b,.5);assert(b.f.hidden);const hp=b.f.hp;b.press('light');run(b,.35);assert.equal(b.f.hp,hp);
 while(!said(log,'return'))b.tick(1/60);const back=b.time;while(!said(log,'hurt')&&!said(log,'whiff')&&b.time<back+3)b.tick(1/60);assert(b.time-back>.6,'only '+(b.time-back));
});
test('The sleeping shadows catch light blows and break under a heavy one',()=>{
 for(const key of ['light','heavy']){
  const [b,log]=bout('wren');face(b,1.7);b.f.skin=8;const hp=b.f.hp;b.press(key);run(b,1);
  assert.equal(said(log,'clang')>0,key==='light');assert.equal(said(log,'cracked')>0,key==='heavy');assert.equal(b.f.hp<hp-20,key==='heavy',key+' '+(hp-b.f.hp));
 }
 // She only calls them when she needs them.
 const [b]=bout('wren');face(b,5);for(let i=0;i<200;i++){b.random=()=>i/200;assert.notEqual(b.choose(5,0),'shield')}b.f.hp=b.f.max*.5;let n=0;for(let i=0;i<200;i++){b.random=()=>i/200;n+=b.choose(5,0)==='shield'}assert(n>10);
});
test('A wave hurts where it passes, and a roll through it does not',()=>{
 for(const [kind,k] of [['drowned','surge'],['wren','canal']])for(const roll of [false,true]){
  const [b,log]=bout(kind);face(b,1);b.p.x=b.f.x-4.6;b.p.z=b.f.z;b.p.yaw=heading(b.p,b.f);b.f.yaw=heading(b.f,b.p);b.go(b.f,k);let done=0;
  for(let i=0;i<3.4*60;i++){b.f.wait=99;let to=0;for(const r of b.rings){const q=Math.hypot(b.p.x-r.x,b.p.z-r.z)-r.r;if(roll&&!r.seen&&q>0&&q<1.1){r.seen=true;done++;to=done%2?-1:1;b.press('dodge')}}b.tick(1/60,{x:0,z:to})}
  assert.equal(said(log,'hurt')>0,!roll,kind+' '+(roll?'rolled '+done:'stood')+', hurt '+said(log,'hurt'));
 }
});
test('The lantern breaks her song only if you know what she hangs on',()=>{
 for(const lore of [true,false]){const [b,log]=bout('wren',{lore});face(b,4);b.go(b.f,'lullaby');run(b,.8);b.press('lamp');run(b,.6);assert.equal(said(log,'fork'),lore?1:0);if(lore)assert.equal(b.f.state,'stagger')}
});
// The two who are no people: small enough for the laptop, never torn apart, and every blow can be seen coming.
const survey=(root,floor)=>{let mesh;root.traverse(o=>{if(o.isMesh)mesh=o});const p=new T.Vector3(),box=new T.Box3();root.updateMatrixWorld(true);mesh.skeleton.update();for(let i=0;i<mesh.geometry.attributes.position.count;i+=5){mesh.getVertexPosition(i,p);p.applyMatrix4(mesh.matrixWorld);assert(Number.isFinite(p.x+p.y+p.z),'every point is a number');box.expandByPoint(p)}assert(box.min.y>floor,'sinks to '+box.min.y);return box};
const size=root=>{let n=0,calls=0;root.traverse(o=>{if(o.isMesh){n+=o.geometry.index.count/3;calls++}});assert(n<=16000,n+' triangles');assert.equal(calls,1)};
for(const [name,{make,kinds,tall}] of Object.entries({drowned:{make:createDrowned,kinds:[['surge',1],['gurgle',3],['drag',1]],tall:[1.6,2.1]},weave:{make:createWeave,kinds:[['spin',4],['lullaby',1],['tear',1],['nightmare',1]],tall:[1.9,2.6]}}))test(name+': small, whole and announced',()=>{
 const foe=make();size(foe.root);const measure=(floor=-.6)=>survey(foe.root,floor);
 foe.update(0,{time:1});const rest=measure();assert(rest.max.y>tall[0]&&rest.max.y<tall[1],rest.max.y.toFixed(2)+' m tall');
 const tip=new T.Vector3();
 for(const [kind,beats] of kinds)for(let beat=0;beat<beats;beat++){
  foe.update(0,{time:1});for(let i=1;i<=40;i++)foe.update(1/60,{kind,beat,wind:i/40,strike:0,time:1+i/60});
  const wound=measure();foe.weaponTip.getWorldPosition(tip);assert(Number.isFinite(tip.x));assert(wound.min.distanceTo(rest.min)+wound.max.distanceTo(rest.max)>.12,kind+' '+beat+' can be seen coming');
  for(let i=1;i<=9;i++)foe.update(1/60,{kind,beat,wind:1,strike:Math.min(1,i/7),time:2+i/60});measure();for(let i=1;i<=20;i++)foe.update(1/60,{kind,beat,wind:1-i/20,strike:Math.max(0,1-i/12),time:2.2+i/60});measure();
 }
 for(const kind of ['stagger','rise','down'])for(const wind of [0,.5,1])for(const ash of kind==='down'?[0,.5,1]:[0]){for(let i=0;i<9;i++)foe.update(1/60,{kind,wind,ash,time:3+i/60,hurt:wind/2,rage:1});measure(-4.5)}
 foe.dispose();
});
test('The drowned man is gone from sight while he is under, and only his puddle stays',()=>{
 const foe=createDrowned();foe.update(0,{time:1});for(let i=0;i<30;i++)foe.update(1/60,{kind:'drag',wind:.4,hide:1,time:1+i/60});
 assert(survey(foe.root,-4.5).max.y<.1);foe.dispose();
});
test('The shadows are there when she calls and gone when they are broken',()=>{
 const s=createShades();size(s.root);const at={x:2,z:3,yaw:1};for(let i=0;i<9;i++)s.update(1/60,{...at,k:0,time:i/60});assert(!s.root.visible);
 s.update(1/60,{...at,k:1,time:1});assert(s.root.visible);const box=survey(s.root,-.05);assert(box.max.y>.9&&box.max.y<1.35,'children, '+box.max.y.toFixed(2)+' m tall');s.dispose();
});
