// Every sound the code asks for has a recording, and every recording is used.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync,statSync,readdirSync} from 'node:fs';
import {scores,grid} from '../src/score.js';
import {rivals} from '../src/rivals.js';
const read=f=>readFileSync(new URL('../src/'+f,import.meta.url),'utf8'),made=[...read('sounds.js').matchAll(/^ (\w+):\[\w+,(-?[\d.]+),([\d.]+)(?:,\[([\d.]+),([\d.]+)\])?\]/gm)].map(([,name,loud,sec,a,b])=>({name,loud:+loud,sec:+sec,a:+a,b:+b}));
const names=new Set(made.flatMap(({name})=>/_\d$/.test(name)?[name,name.slice(0,-2)]:[name])),code=read('audio.js')+read('sound4.js')+read('sound5.js')+read('sound6.js')+read('sound7.js')+read('sound9.js')+read('score.js')+read('samples.js')+read('voices.js');
const asked=new Set([...code.matchAll(/(?:sample|hit|loop|interlude)\('(\w+)'|\['([a-z]\w*)',-?\d|(tune_\w+|bed_\w+)/g)].map(m=>m[1]||m[2]||m[3]));
for(const m of read('samples.js').match(/const list=\{[^;]*\}/)[0].matchAll(/(\w+):\[/g))if(m[1]!=='hound_far')asked.add(m[1]);
test('every sound that is asked for exists',()=>{for(const n of asked)assert.ok(names.has(n),n)});
test('no recording lies about unused',()=>{for(const {name} of made)assert.ok(asked.has(name)||asked.has(name.replace(/_\d$/,''))||name.startsWith('hund_fern'),name);assert.equal(readdirSync(new URL('../sound',import.meta.url)).length,made.length)});
test('loops lie inside their file and everything stays small',()=>{
 let sum=0;for(const {name,loud,sec,a,b} of made){const f=new URL('../sound/'+name+'.ogg',import.meta.url);assert.ok(existsSync(f));sum+=statSync(f).size;assert.ok(loud<0&&loud>-45,name);if(a)assert.ok(a>=.1&&b>a+3&&b<=sec+.01,name)}
 assert.ok(sum<3.8e6,String(sum));
});
test('every opponent has its own version of the fight music, in time with its recording',()=>{
 for(const kind in rivals)if(kind!=='holt')assert.ok(scores[kind],kind);
 const looks=Object.entries(scores).map(([k,s])=>[k,s.tune,s.semis||0,!!s.back].slice(1).join());assert.equal(new Set(looks).size,looks.length);
 for(const [kind,s] of Object.entries(scores)){const m=made.find(x=>x.name===s.tune),bars=(m.b-m.a)/(4*grid[s.tune][0]);assert.ok(Math.abs(bars-Math.round(bars))<.01,kind);assert.ok(Math.abs(s.semis||0)<=5,kind)}
});
