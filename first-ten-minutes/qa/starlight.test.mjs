// Fallen Starlight and the star of case 9: small enough for the laptop, never torn
// apart, and every blow can be seen coming.
import test from 'node:test';import assert from 'node:assert/strict';
import * as T from 'three';
import {createStarlight,createStar} from '../src/starlight.js';
const meshes=root=>{const list=[];root.traverse(o=>{if(o.isMesh)list.push(o)});return list};
const survey=(root,floor=-.6)=>{const [mesh]=meshes(root),p=new T.Vector3(),box=new T.Box3();root.updateMatrixWorld(true);mesh.skeleton.update();for(let i=0;i<mesh.geometry.attributes.position.count;i+=5){mesh.getVertexPosition(i,p);p.applyMatrix4(mesh.matrixWorld);assert(Number.isFinite(p.x+p.y+p.z),'every point is a number');box.expandByPoint(p)}assert(box.min.y>floor,'sinks to '+box.min.y);return box};
test('Fallen Starlight: small, whole and announced',()=>{
 const foe=createStarlight(),[mesh,...more]=meshes(foe.root);assert.equal(more.length,0);assert(mesh.geometry.index.count/3<=16000,mesh.geometry.index.count/3+' triangles');
 foe.update(0,{time:1});const rest=survey(foe.root),tip=new T.Vector3();assert(rest.max.y>2&&rest.max.y<2.6,rest.max.y.toFixed(2)+' m tall');
 for(const [kind,beats] of [['sparks',4],['voice',1],['whip',1],['glare',1],['unrest',1]])for(let beat=0;beat<beats;beat++){
  foe.update(0,{time:1});for(let i=1;i<=40;i++)foe.update(1/60,{kind,beat,wind:i/40,strike:0,time:1+i/60});
  const wound=survey(foe.root);foe.weaponTip.getWorldPosition(tip);assert(Number.isFinite(tip.x));assert(wound.min.distanceTo(rest.min)+wound.max.distanceTo(rest.max)>.12,kind+' '+beat+' can be seen coming');
  for(let i=1;i<=9;i++)foe.update(1/60,{kind,beat,wind:1,strike:Math.min(1,i/7),time:2+i/60});survey(foe.root);for(let i=1;i<=20;i++)foe.update(1/60,{kind,beat,wind:1-i/20,strike:Math.max(0,1-i/12),time:2.2+i/60});survey(foe.root);
 }
 for(const wind of [0,.5,1]){for(let i=0;i<9;i++)foe.update(1/60,{kind:'stagger',wind,time:3+i/60,hurt:wind/2,rage:1});survey(foe.root)}
 foe.dispose();
});
test('It climbs out of its puddle and goes back down into it; the puddle stays on the floor',()=>{
 const foe=createStarlight(),run=(o,n=40)=>{for(let i=0;i<n;i++)foe.update(1/60,{...o,time:1+i/60})},pool=foe.root.getObjectByName('pool'),at=new T.Vector3();
 const level=()=>assert(Math.abs(pool.getWorldPosition(at).y)<.02,'puddle at '+at.y.toFixed(2));
 foe.update(0,{kind:'rise',wind:.5,time:1});run({kind:'rise',wind:.5});assert(survey(foe.root,-4.5).max.y<1.3);level();
 run({kind:'rise',wind:1});assert(survey(foe.root).max.y>2);level();
 run({kind:'down',wind:1});assert(survey(foe.root,-4.5).max.y<1.3);level();run({kind:'down',wind:1,ash:.5});level();
 run({kind:'down',wind:1,ash:1});const end=survey(foe.root,-4.5);assert(end.max.y<2.8);level();
 // And it is whole again when the fight starts anew.
 foe.update(0,{time:1});run({});const again=survey(foe.root);assert(again.max.y>2&&again.min.y>-.1);foe.dispose();
});
test('The star is one flat shape and goes out when it has burst',()=>{
 const star=createStar({size:6}),[mesh,...more]=meshes(star.root);assert.equal(more.length,0);assert(mesh.geometry.index.count/3<100);
 star.set({size:9,close:1,burst:.5});star.update(2);assert(star.root.visible);star.set({burst:1});assert(!star.root.visible);star.set({burst:0,glow:0});assert(!star.root.visible);star.set({glow:1});assert(star.root.visible);star.dispose();
});
