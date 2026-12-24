import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import './takes.mjs';
import {about,known,sample} from '../src/takes.js';
import {LAYER,whole} from '../src/cast-takes.js';
import {manner} from '../src/cast-calm.js';
import {list} from '../tools/takes-list.mjs';

test('the file holds what the list and the credits name, and stays small',()=>{
 const notes=fs.readFileSync(new URL('../data/TAKES.md',import.meta.url),'utf8');
 for(const [name,e] of Object.entries(list)){assert.ok(known(name),name);assert.ok(notes.includes(`| ${name} | ${(e.cycles||e.take)[0]}`),name+' has no source');assert.equal(about(name).n,{layer:LAYER,body:11,foot:3,roll:52}[e.kind]??(e.travel?53:51),name)}
 assert.match(notes,/mocap\.cs\.cmu\.edu/);assert.ok(fs.statSync(new URL('../data/takes.bin',import.meta.url)).size<1.1e6);
});
test('a recording flows, and one that goes round has no seam',()=>{
 for(const [name,e] of Object.entries(list)){
  const T=about(name),n=T.n;let last=null;
  for(let t=0;t<T.seconds+(e.loop?1:0);t+=1/60){
   const v=[...sample(name,t)];assert.ok(v.every(Number.isFinite),name);
   if(e.kind==='whole')for(let q=0;q<20;q+=4)assert.ok(Math.abs(Math.hypot(v[q],v[q+1],v[q+2],v[q+3])-1)<1e-4,name);
   // Turns of the body in a sixtieth of a second. Feet may jump: that is a step.
   if(last&&e.kind==='layer')for(let c=0;c<12;c++)assert.ok(Math.abs(v[c]-last[c])<.13,`${name} ${c} at ${t.toFixed(2)}`);
   last=v;
  }
 }
 assert.equal(sample('nothing of the kind',1),null);assert.equal(whole(null),null);
});
test('two who stand side by side do not move alike, and nobody moves without a share',()=>{
 const a=manner('kit'),b=manner('price'),one=[...a(3,[1,0,0,0],1/60)],two=[...b(3,[1,0,0,0],1/60)];
 assert.ok(one.some((v,i)=>Math.abs(v-two[i])>.02));assert.equal(a(3,[0,0,0,0],1/60),null);
});
test('a double step closes, and the foot that stands goes back evenly',()=>{
 for(const name of ['walk_foot','run_foot']){
  for(let g=0;g<=1;g+=.1)assert.ok(Math.abs(sample(name,g*.4999)[0]-(1-2*g))<.06,name+' slides at '+g);
  assert.ok(Math.max(...Array.from({length:20},(_,i)=>sample(name,.5+i/40)[1]))>.05,name+' never leaves the ground');
 }
 for(const name of ['walk_body','run_body']){const a=[...sample(name,0)],b=[...sample(name,.5)];assert.ok(Math.abs(a[3]+b[3])<.01&&Math.abs(a[0]-b[0])<.01,name+' limps')}
});
test('the roll goes once round and ends upright',()=>{
 const T=about('roll'),end=[...sample('roll',T.seconds)];assert.ok(Math.abs(sample('roll',0)[51])<.01&&Math.abs(end[51]-2*Math.PI)<.01);
 let last=-1;for(let t=0;t<=T.seconds;t+=.02){const v=sample('roll',t)[51];assert.ok(v>last-.12,'it turns back at '+t);last=v}
});
