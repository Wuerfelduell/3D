import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {createGasghost} from '../src/gasghost.js';
import {createClockwork} from '../src/clockwork.js';

const foes={gasghost:{make:createGasghost,kinds:[['breath',2],['flicker',4],['burst',1]],tall:[1.9,2.5]},
 clockguard:{make:createClockwork,kinds:[['tick',1],['quarter',4],['hour',1]],tall:[2,2.35]}};
for(const [name,{make,kinds,tall}] of Object.entries(foes))test(`${name}: small, whole and announced`,()=>{
 const foe=make();let triangles=0;foe.root.traverse(o=>{if(o.isMesh)triangles+=o.geometry.index.count/3});
 assert.ok(triangles<=16000,`${triangles} triangles`);
 const mesh=foe.root.children.find(o=>o.isSkinnedMesh);
 const sum=()=>{const p=new T.Vector3(),box=new T.Box3();foe.root.updateMatrixWorld(true);mesh.skeleton.update();for(let i=0;i<mesh.geometry.attributes.position.count;i+=3){mesh.getVertexPosition(i,p);assert.ok(Number.isFinite(p.x+p.y+p.z),'every point is a number');box.expandByPoint(p)}return box};
 foe.update(0,{time:1});const rest=sum();assert.ok(rest.max.y>tall[0]&&rest.max.y<tall[1],`${rest.max.y.toFixed(2)} m tall`);
 const hand=new T.Vector3();
 for(const [kind,beats] of kinds)for(let beat=0;beat<beats;beat++){
  foe.update(0,{time:1});
  for(let i=1;i<=40;i++)foe.update(1/60,{kind,beat,wind:i/40,strike:0,time:1+i/60});
  const wound=sum();foe.weaponTip.getWorldPosition(hand);assert.ok(Number.isFinite(hand.x));assert.ok(wound.min.distanceTo(rest.min)+wound.max.distanceTo(rest.max)>.12,`${kind} ${beat} can be seen coming`);
  for(let i=1;i<=9;i++)foe.update(1/60,{kind,beat,wind:1,strike:Math.min(1,i/7),time:2+i/60});sum();
  for(let i=1;i<=20;i++)foe.update(1/60,{kind,beat,wind:1-i/20,strike:Math.max(0,1-i/12),time:2.2+i/60});sum();
 }
 for(const kind of ['rise','stagger','down','stuck'])for(const wind of [0,.5,1])for(const ash of kind==='down'?[0,.5,1]:[0]){foe.update(1/60,{kind,wind,ash,time:3,hurt:wind/2,rage:1});sum()}
 foe.dispose();
});
