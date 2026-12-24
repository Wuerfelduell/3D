// How opponents stagger, go down and come to rest: no joint may jump between two
// pictures, nobody hovers, and the creatures keep a foot on the ground while they walk.
import test from 'node:test';import assert from 'node:assert/strict';
import * as T from 'three';
import './takes.mjs';
import {createActor} from '../src/cast.js';
import {createEater} from '../src/eater.js';
import {createDrowned} from '../src/drowned.js';
import {createClockwork} from '../src/clockwork.js';
import {createAngel} from '../src/angel.js';
import {createWeave} from '../src/weave.js';
import {createStarlight} from '../src/starlight.js';
const step=1/60,ramp=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
// Sparks, streams and threads may fly; only the body is measured.
const loose=/^(drop|star|thread|ray|sheet|afloat|jet|wave|lash|nova|spark|bit|pool|ring|strand|hem|cloth|tail|lock|torn)/;
const joints=root=>{const list=[];root.traverse(o=>{if(o.isBone&&!loose.test(o.name))list.push(o)});return list};
// The largest change of pace of any joint from one picture to the next, in metres.
function watch(body){
 const bones=joints(body.root),q=new T.Vector3(),seen=[];
 return {
  look(when){
   body.root.updateMatrixWorld(true);
   seen.push([when,bones.map(b=>{q.setFromMatrixPosition(b.matrixWorld);assert(Number.isFinite(q.x+q.y+q.z),b.name+' at '+when);return q.toArray()})]);
  },
  worst(){
   let top=0,at='';
   for(let i=2;i<seen.length;i++)seen[i][1].forEach((c,j)=>{const b=seen[i-1][1][j],a=seen[i-2][1][j],d=Math.hypot(...c.map((v,k)=>v-2*b[k]+a[k]));if(d>top){top=d;at=bones[j].name+' at '+seen[i][0]}});
   return [top,at];
  }};
}
const people=['holt','zealot_a','zealot_b','rook_bare','crabb','chorwaechter','souffleur','miriam_bell','offizier','fotografin','mews','gouvernante','starling','halbgott','harker','vale','ashdown','schmuggler','schmuggler_b'];
for(const id of people)test('Staggers and goes down without a jolt · '+id,()=>{
 const actor=createActor(id);actor.glow?.(1);let time=2;
 const eye=watch(actor),play=(action,seconds,length)=>{for(let t=0;t<seconds;t+=step){time+=step;actor.update(step,{time,action,progress:length?Math.min(1,t/length):0,look:0,speed:0,stride:0});eye.look(action+' '+t.toFixed(2))}};
 actor.update(0,{time,action:'ready',progress:0});
 play('ready',.6);play('reel',2.2,2.2);play('ready',.8);play('down',2.6,1);
 const [jolt,at]=eye.worst();assert(jolt<.1,`${(jolt*100).toFixed(1)} cm, ${at}`);
 // Whoever has lost is low and rests on the ground, neither above it nor in it.
 const mesh=actor.root.children.find(o=>o.isSkinnedMesh),p=new T.Vector3();let low=9;mesh.skeleton.update();
 for(let i=0;i<mesh.geometry.attributes.position.count;i+=3){mesh.getVertexPosition(i,p);low=Math.min(low,p.applyMatrix4(mesh.matrixWorld).y)}
 assert(low<.05,`hovers ${(low*100).toFixed(1)} cm above the ground`);
 actor.dispose();
});
const creatures={eater:[createEater,.08],drowned:[createDrowned,.08],clockwork:[createClockwork,.08],angel:[createAngel,.08],weave:[createWeave,.08],starlight:[createStarlight,.08]};
for(const [name,[make,limit]] of Object.entries(creatures))test('Staggers without a jolt · '+name,()=>{
 const body=make(),eye=watch(body);let time=2;body.update(0,{time});
 const play=(seconds,state)=>{for(let t=0;t<seconds;t+=step){time+=step;const o=state(t);body.update(step,{time,speed:0,stride:0,look:0,hurt:0,rage:0,...o});eye.look((o.kind||'stand')+' '+t.toFixed(2))}};
 play(.8,()=>({}));play(2.2,t=>({kind:'stagger',wind:ramp(0,.2,t)*(1-ramp(1.7,2.15,t))}));play(.8,()=>({}));
 const [jolt,at]=eye.worst();assert(jolt<limit,`${(jolt*100).toFixed(1)} cm, ${at}`);body.dispose();
});
// One foot always stands still on the floor while the other one swings.
for(const [name,pace] of [['eater',1.3],['drowned',1.1],['clockwork',1]])test('Walks on its feet and does not slide · '+name,()=>{
 const body=creatures[name][0](),q=new T.Vector3(),feet=[];body.root.traverse(o=>{if(o.isBone&&o.name==='foot')feet.push(o)});assert.equal(feet.length,2);
 let time=2,before=null,slip=0,steps=0,lead=0;body.update(0,{time});
 for(let t=0;t<4;t+=step){
  time+=step;body.root.position.z+=pace*step;body.update(step,{time,speed:pace,stride:time*pace*4.4,look:0,hurt:0,rage:0});body.root.updateMatrixWorld(true);
  const now=feet.map(b=>{q.setFromMatrixPosition(b.matrixWorld);return [q.x,q.z]}),front=now[0][1]>now[1][1]?1:-1;
  if(before&&t>.6){slip=Math.max(slip,Math.min(...now.map((a,i)=>Math.hypot(a[0]-before[i][0],a[1]-before[i][1])))/step);if(front!==lead)steps++}
  before=now;lead=front;
 }
 assert(slip<pace*.2,`the standing foot slides at ${slip.toFixed(2)} m/s`);assert(steps>=4,steps+' steps');body.dispose();
});
