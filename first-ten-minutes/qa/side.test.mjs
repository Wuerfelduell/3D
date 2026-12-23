// The side jobs: every branch of every job, played with nothing but what the
// player is shown, and the two fights that belong to them.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {db,talk,link,facts,checkpoint,loadCase,flag,nextStep,evidence,meets,consequences,nodeId,newCase} from '../src/case.js';
import {places} from '../src/nav.js';
import {destinations,doors} from '../src/case2.js';
import {ninthCase} from '../src/case9.js';
import {rivals} from '../src/rivals.js';
import {jobs,listed,running,tracked,follow,sideStart,stage,news,earned} from '../src/side.js';
import {play,kits} from './bots.mjs';
import {Bout,arenas,foes} from '../src/fight-rules.js';
import {roomsSide,standsSide,rivalsSide} from '../src/plans-side.js';
import {styles,words} from '../src/fight-side.js';
const names=Object.keys(jobs),copy=s=>structuredClone(s),same=(a,b)=>JSON.stringify([a.flags,a.quests,a.clues,a.links,a.items,a.money])===JSON.stringify([b.flags,b.quests,b.clues,b.links,b.items,b.money]);
// Every state a talk can leave behind, whatever is answered.
function answers(s,who,key,seen=[]){
 s=copy(s);const c=talk(s,who,key);if(seen.includes(c.key))return c.choices.some(o=>!o.next)?[s]:[];
 if(c.node.combat){consequences(s,db.encounters[c.node.combat].on_win);return [s]}
 const next=c.choices.filter(o=>o.next);const out=c.choices.length>next.length||!next.length?[s]:[];
 for(const o of next)out.push(...answers(s,who,nodeId(s,o.next),[...seen,c.key]));
 return out;
}
// One step along the guidance. Several states if it leads to a talk.
function along(s,id){
 const next=nextStep(s),where=id+' at '+next.target+' in '+s.map;
 for(const lang of ['de','en']){const o=nextStep(s,lang);assert(o.text&&o.hint,where+' says nothing in '+lang)}
 assert.notEqual(nextStep(s,'de').text,nextStep(s,'en').text,where);
 if(next.target==='exit'){assert(destinations(s).includes(next.to),where+': no way to '+next.to);s=copy(s);s.map=next.to;return [s]}
 if(next.target==='book'){s=copy(s);const f=facts(s);for(const a of f)for(const b of f)if(a!==b)link(s,a,b);return [s]}
 const place=places(s.map).find(p=>p.id===next.target);assert(place,where+': nothing there');assert(meets(s,place.visible_if),where+': not to be seen');assert(meets(s,place.lock),where+': locked');
 if(doors[place.id]){s=copy(s);s.map=doors[place.id].map;return [s]}
 if(place.kind==='combat'){s=copy(s);consequences(s,db.encounters[rivals[place.id].encounter].on_win);return [s]}
 if(place.npc||place.talk)return answers(s,place.id).filter(o=>!same(o,s));
 s=copy(s);if(place.clue)evidence(s,place.clue);if(place.done_flag)flag(s,place.done_flag);consequences(s,place.effects||{});return [s];
}
const outcomes={lost_watch:[['watch_returned']],kg_nachtschicht:[['kg_nachtschicht_bank'],['kg_nachtschicht_farbe']],kg_schornstein:[['kg_schornstein_friedlich'],['kg_schornstein_gewalt']],kg_totenbild:[['kg_totenbild_original'],['kg_totenbild_retusche']],
 kg_letzte_fahrt:[['kg_letzte_fahrt_ankunft'],['kg_letzte_fahrt_wahrheit']],kg_landgang:[['kg_landgang_anzeige'],['kg_landgang_ausloesen']],kg_kodizill:[['kg_kodizill_offen'],['kg_kodizill_vergleich']]};
// The jobs can wait: until Marlowe has sent you to the crater, or until the last case is over.
const brief=s=>{for(const f of db.dialogues.marlowe.nodes.brief_09.sets_flags)flag(s,f);return s};
const later=()=>Object.assign(brief(sideStart()),{map:'krater'});
const last=()=>{const s=brief(ninthCase());for(const f of ['chapter_09','case_09_showdown','sternlicht_defeated','starling_phase1','starling_beaten','case_09_closed','travel_gueterbahnhof','gleis_talk','steckbrief_seen','epilogue9_seen'])flag(s,f);return Object.assign(s,{stage:'free',map:'gueterbahnhof',finish:true,quests:{...s.quests,case_09:'done'}})};
for(const id of names)for(const [when,begin] of [['after case 7',sideStart],['during case 9',later],['after case 9',last]])test(id+', '+when+': the guidance leads from the note on the board to every ending',()=>{
 const start=begin();assert(listed(start).includes(id),'is not on the board');start.side=id;
 let front=[start],done=[],seen=new Set(),steps=0;
 while(front.length){
  assert(++steps<60,'goes round in circles: '+nextStep(front[0]).text);const next=[];
  for(const s of front)for(const o of along(s,id)){
   if(o.quests[id]==='done'){done.push(o);continue}
   // Whoever said no still has the note in the pocket and is sent back to the same person.
   const sig=JSON.stringify([o.map,o.flags,o.quests,o.clues,o.links,o.items]);if(seen.has(sig))continue;seen.add(sig);assert.equal(tracked(o),id);next.push(o);
  }
  front=next;
 }
 for(const flags of outcomes[id])assert(done.some(s=>flags.every(f=>s.flags.includes(f))),'never ends with '+flags);
 for(const s of done){
  assert(s.money>=0&&s.honor>=start.honor-5,'money '+s.money+', standing '+s.honor);assert.equal(tracked(s),null);assert(!listed(s).includes(id),'is still on the board');assert.equal(stage(s,id),-1);
  const again=loadCase(JSON.stringify(checkpoint(s)));assert(same(again,s),'the save keeps it');assert(nextStep(again).text);
 }
});
test('The board comes first for those who chose the jobs, then the next file',()=>{
 const s=sideStart();assert.equal(nextStep(s).target,'aushang');for(const id of names)s.quests[id]='done';assert.equal(nextStep(s).target,'marlowe');
 const t=last();assert.equal(nextStep(t).to,'revier');t.map='revier';assert.equal(nextStep(t).target,'aushang');assert.notEqual(nextStep(later()).target,'aushang');
});
test('What the prisoners know about the star waits for case 9',()=>{
 for(const id of ['zelle_felix','zelle_mews','zelle_wren','zelle_vey']){const s=sideStart();for(const f of ['felix','mews','wren','vey'])flag(s,f+'_arrested');assert(!talk(s,id).node.gives_clues,id);assert(talk(brief(s),id).node.gives_clues,id)}
});
test('Without Elias, Greta keeps the watch',()=>{
 const s=sideStart();s.flags=s.flags.filter(f=>f!=='elias_rescued');s.side='lost_watch';let front=[s];
 for(let n=0;n<20&&front.length&&front[0].quests.lost_watch!=='done';n++)front=along(front[0],'lost_watch').sort((a,b)=>(b.quests.lost_watch==='done')-(a.quests.lost_watch==='done')||b.flags.length-a.flags.length);
 assert.equal(front[0]?.quests.lost_watch,'done');assert(!front[0].items.taschenuhr);
});
test('All jobs run side by side, and the player chooses what to follow',()=>{
 let s=sideStart();assert.deepEqual(listed(s),names);assert.equal(news(s),names.length);assert.equal(news(s),0,'said only once');
 for(const id of names){s.side=id;for(let n=0;n<12&&s.quests[id]!=='active';n++)s=along(s,id).find(o=>o.quests[id]==='active')||along(s,id)[0]}
 assert.deepEqual(running(s),names);const round=new Set();for(let n=0;n<=names.length;n++){follow(s);round.add(tracked(s))}assert.equal(round.size,names.length+1,'every job and the case');
 s.side=null;assert.equal(tracked(s),null);assert(nextStep(s).text);
});
test('The jobs wait for their time and never get in the way of a case',()=>{
 const s=newCase();assert.deepEqual(listed(s),[]);assert.equal(tracked(s),null);
 flag(s,'case_01_closed');assert.deepEqual(listed(s),['lost_watch']);
 flag(s,'case_05_closed');assert(listed(s).includes('kg_schornstein')&&!listed(s).includes('kg_landgang'));
 // A save from before there were jobs.
 const old=checkpoint(sideStart());delete old.side;delete old.money;const again=loadCase(JSON.stringify(old));assert(again.money>=0);assert.equal(tracked(again),null);assert(nextStep(again).text);
});
test('Everything the jobs say is there in English',()=>{
 const gaps=JSON.parse(readFileSync(new URL('./language-gaps.json',import.meta.url)));assert.deepEqual(Array.isArray(gaps)?gaps:Object.values(gaps).flat(),[]);
 for(const [o,de,en] of [[{job:1,honor:3,money:1},'Auftrag erledigt · Ansehen +3 · +1 Schilling','Job done · Standing +3 · +1 shilling'],[{job:1,honor:-2,money:12},'Auftrag erledigt · Ansehen −2 · +12 Schilling','Job done · Standing −2 · +12 shillings']]){assert.equal(earned(o,'de'),de);assert.equal(earned(o,'en'),en)}
});
// --- The fights ------------------------------------------------------------------------------
const kinds=['schlotgeist','kanalgeist'],rate=(kind,skill,o={})=>{let n=0;for(let i=1;i<=100;i++)n+=play(kind,skill,{seed:i,items:kits[kind],...o}).won;return n/100};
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
test('The camera and every way back fit the place, and the words are there twice',()=>{
 const de=words(a=>a),en=words((a,b)=>b);for(const k of Object.keys(de))assert(de[k]&&en[k]&&de[k]!==en[k],k);
 for(const kind of kinds){
  const {arena:{x0,x1,z0,z1},start:[a,b,c,d]}=arenas[kind],room=roomsSide[kind];
  for(const [p,q] of [[a,b],[c,d]])assert(p>x0&&p<x1&&q>z0&&q<z1&&p>room.x0&&p<room.x1&&q>room.z0&&q<room.z1,kind);
  assert((rivalsSide[kind].lost||rivalsSide[kind]).at&&foes[kind]&&styles[kind]);
 }
 assert(standsSide.kanalgeist);
});
