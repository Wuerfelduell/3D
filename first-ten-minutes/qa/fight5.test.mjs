// The four fights of the fifth case: a note that has to be cut off, a mouth you
// cannot see, bronze that goes on ringing, and a conductor with seven voices.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {play,kits} from './bots.mjs';
import {Bout,arenas,foes,heading} from '../src/fight-rules.js';
import {rooms5,stands5,rivals5} from '../src/plans5.js';
import {createAngel} from '../src/angel.js';
import {createEater} from '../src/eater.js';
const kinds=['guard','eater','angel','miriam'];
const rate=(kind,skill,o={})=>{let n=0;for(let i=1;i<=100;i++)n+=play(kind,skill,{seed:i,items:kits[kind],...o}).won;return n/100};
const bout=(kind,o={})=>{const log=[],b=new Bout({kind,...arenas[kind],items:{verband:3},random:()=>.5,event:(k,v)=>log.push([k,v,b?.time]),...o});return [b,log]};
const calm=b=>{for(const f of b.foes){f.intro=false;f.wait=99;b.go(f,'stalk')}};
const said=(log,k)=>log.filter(l=>l[0]===k).length,run=(b,sec)=>{for(let i=0;i<sec*60;i++)b.tick(1/60)};
// Face to face at a distance, both ready.
const face=(b,d)=>{calm(b);Object.assign(b.p,{x:b.f.x,z:b.f.z+d});b.p.yaw=heading(b.p,b.f);b.f.yaw=heading(b.f,b.p)};
for(const kind of kinds)test(kind+' is honest: mashing loses, paying attention wins',()=>{
 const masher=rate(kind,'masher'),beginner=rate(kind,'beginner'),normal=rate(kind,'normal'),good=rate(kind,'good');
 assert(masher<.4,'masher '+masher);assert(beginner>.5&&beginner<.86,'beginner '+beginner);assert(normal>.8,'normal '+normal);assert(good>.9,'good '+good);assert(beginner>masher+.2);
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
  const {arena:{x0,x1,z0,z1,x,z,r},start:[a,b,c,d]}=arenas[kind],room=rooms5[kind];
  for(const [p,q] of [[a,b],[c,d]]){assert(p>room.x0&&p<room.x1&&q>room.z0&&q<room.z1,kind);if(r)assert(Math.hypot(p-x,q-z)<r,kind);else if(x0!=null)assert(p>x0&&p<x1&&q>z0&&q<z1,kind)}
  assert(stands5[kind]&&(rivals5[kind].lost||rivals5[kind]).at&&foes[kind]);
 }
});
test('A held note wears you down until a heavy blow cuts it off',()=>{
 for(const [kind,k] of [['guard','note'],['miriam','lullaby']]){
  const [b]=bout(kind);face(b,4);b.go(b.f,k);const full=b.p.nerve;run(b,1.8);assert(b.p.nerve<full-15,kind+' '+b.p.nerve);
  for(const key of ['light','heavy']){const [b,log]=bout(kind);face(b,1.6);b.go(b.f,k);run(b,.7);b.press(key);run(b,1.1);assert.equal(said(log,'songbreak')>0,key==='heavy',kind+' '+key)}
 }
});
test('In the silence nobody can hit him, and he comes back in time to be seen',()=>{
 const [b,log]=bout('eater');face(b,2);b.go(b.f,'silence');run(b,.5);assert(b.f.hidden);const hp=b.f.hp;b.press('light');run(b,.35);assert.equal(b.f.hp,hp);
 while(!said(log,'return'))b.tick(1/60);const back=b.time;while(!said(log,'hurt')&&!said(log,'whiff')&&b.time<back+3)b.tick(1/60);assert(b.time-back>.6,'only '+(b.time-back));
});
test('Hard bronze turns light blows away and breaks under a heavy one',()=>{
 for(const key of ['light','heavy']){
  const [b,log]=bout('angel');face(b,1.7);b.f.skin=9;const hp=b.f.hp;b.press(key);run(b,1);
  assert.equal(said(log,'clang')>0,key==='light');assert.equal(said(log,'cracked')>0,key==='heavy');assert.equal(b.f.hp<hp-20,key==='heavy',key+' '+(hp-b.f.hp));
 }
});
test('A ring hurts where it passes, and a roll through it does not',()=>{
 for(const roll of [false,true]){
  const [b,log]=bout('angel');face(b,4.5);b.go(b.f,'echo');let done=0,to=0;
  for(let i=0;i<4*60;i++){to=0;for(const r of b.rings){const q=Math.hypot(b.p.x-r.x,b.p.z-r.z)-r.r;if(roll&&!r.seen&&q>0&&q<1.3){r.seen=true;done++;to=done%2?-1:1;b.press('dodge')}}b.tick(1/60,{x:to,z:0})}
  assert.equal(said(log,'hurt')>0,!roll,(roll?'rolled '+done:'stood')+', hurt '+said(log,'hurt'));
 }
});
test('Hettie’s fork breaks the lullaby only if you know what it is for',()=>{
 for(const lore of [true,false]){const [b,log]=bout('miriam',{lore});face(b,4);b.go(b.f,'lullaby');run(b,.8);b.press('lamp');run(b,.6);assert.equal(said(log,'fork'),lore?1:0);if(lore)assert.equal(b.f.state,'stagger')}
});
test('A stranger’s face heals her unless somebody hits it first',()=>{
 for(const hit of [true,false]){
  const [b,log]=bout('miriam');face(b,hit?1.6:5);b.f.hp=b.f.max*.6;b.go(b.f,'mask');run(b,.5);if(hit)b.press('light');run(b,1.5);
  assert.equal(said(log,'healed'),hit?0:1);assert.equal(said(log,'maskbreak'),hit?1:0);
 }
});
// The two who are no people: small enough for the laptop, never torn apart, and every blow can be seen coming.
for(const [name,{make,kinds,tall}] of Object.entries({angel:{make:createAngel,kinds:[['bell',1],['echo',3],['skin',1],['fall',1]],tall:[2.4,2.85]},eater:{make:createEater,kinds:[['whisper',3],['swallow',1],['silence',1]],tall:[1.9,2.6]}}))test(name+': small, whole and announced',()=>{
 const foe=make();let triangles=0,mesh;foe.root.traverse(o=>{if(o.isMesh){triangles+=o.geometry.index.count/3;mesh=o}});assert(triangles<=16000,triangles+' triangles');
 const measure=()=>{const p=new T.Vector3(),box=new T.Box3();foe.root.updateMatrixWorld(true);mesh.skeleton.update();for(let i=0;i<mesh.geometry.attributes.position.count;i+=5){mesh.getVertexPosition(i,p);p.applyMatrix4(mesh.matrixWorld);assert(Number.isFinite(p.x+p.y+p.z),'every point is a number');box.expandByPoint(p)}assert(box.min.y>-.6,name+' sinks to '+box.min.y);return box};
 foe.update(0,{time:1});const rest=measure();assert(rest.max.y>tall[0]&&rest.max.y<tall[1],rest.max.y.toFixed(2)+' m tall');
 const tip=new T.Vector3();
 for(const [kind,beats] of kinds)for(let beat=0;beat<beats;beat++){
  foe.update(0,{time:1});for(let i=1;i<=40;i++)foe.update(1/60,{kind,beat,wind:i/40,strike:0,time:1+i/60});
  const wound=measure();foe.weaponTip.getWorldPosition(tip);assert(Number.isFinite(tip.x));assert(wound.min.distanceTo(rest.min)+wound.max.distanceTo(rest.max)>.12,kind+' '+beat+' can be seen coming');
  for(let i=1;i<=9;i++)foe.update(1/60,{kind,beat,wind:1,strike:Math.min(1,i/7),time:2+i/60});measure();for(let i=1;i<=20;i++)foe.update(1/60,{kind,beat,wind:1-i/20,strike:Math.max(0,1-i/12),time:2.2+i/60});measure();
 }
 for(const kind of ['rise','stagger','down'])for(const wind of [0,.5,1])for(const ash of kind==='down'?[0,.5,1]:[0]){for(let i=0;i<9;i++)foe.update(1/60,{kind,wind,ash,time:3+i/60,hurt:wind/2,rage:1});measure()}
 for(const more of [{skin:1},{hide:1},{hide:.5}]){foe.update(1/60,{time:5,...more});measure()}
 foe.dispose();
});
