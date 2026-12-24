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
 for(const [name,e] of Object.entries(list)){assert.ok(known(name),name);assert.ok(notes.includes(`| ${name} | ${e.take[0]}`),name+' has no source');assert.equal(about(name).n,e.kind==='layer'?LAYER:e.travel?53:51,name)}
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
