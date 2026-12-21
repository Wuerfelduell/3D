import test from 'node:test';
import assert from 'node:assert/strict';
import {newCase,db,talk,link,facts,checkpoint,loadCase,sources,flag,nextStep,evidence,meets,certain} from '../src/case.js';
import {Walk,places,solids} from '../src/nav.js';

test('The case comes before optional practice',()=>{
 const s=newCase();assert.equal(nextStep(s).target,'marlowe');
 const m=talk(s,'marlowe');assert.equal(m.key,'brief_01');assert.equal(nextStep(s).target,'exit');
 assert.equal(talk(s,'marlowe').key,'hub');
 const offer=talk(s,'holt','training_ausgang');assert.equal(offer.choices.length,2);
 talk(s,'holt',offer.choices[1].next);assert(s.flags.includes('training_abgelehnt'));
 assert(talk(s,'holt').choices.some(c=>c.next==='training_go_fall'));
 flag(s,'training_done');assert(!talk(s,'holt').choices.some(c=>c.next==='training_go_fall'));
});
test('Both clue orders lead to the same provisional deductions',()=>{
 for(const startAtBridge of [true,false]){
  const s=newCase();talk(s,'marlowe');s.map='ashgrove';
  if(startAtBridge){evidence(s,'frosted_lamp');evidence(s,'wax_seal')}
  const greet=talk(s,'greta');assert.equal(greet.key,'erzaehlt');
  assert.equal(talk(s,'greta').key,'start');
  talk(s,'greta','grey');
  assert(!talk(s,'greta').choices.some(c=>c.next==='grey'));
  if(!startAtBridge){
   assert(!talk(s,'greta').choices.some(c=>c.next==='symbol'||c.next==='frost'));
   evidence(s,'wax_seal');evidence(s,'frosted_lamp');
  }
  assert(!evidence(s,'wax_seal'));
  assert(talk(s,'greta').choices.some(c=>c.next==='symbol'));
  assert.equal(link(s,'lullaby','vey_key'),null);
  for(const n of ['symbol','frost'])talk(s,'greta',n);
  assert.equal(s.clues.length,6);assert.equal(facts(s).length,4);
  assert.equal(sources(s,'seal_at_bridge').length,2);
  assert.equal(link(s,'lamp_frozen','lullaby').id,'unnatural_cold');
  assert.equal(link(s,'lullaby','lamp_frozen').id,'unnatural_cold');
  assert.equal(s.honor,17);assert(!certain(s,'unnatural_cold'));
  assert.equal(link(s,'vey_key','seal_at_bridge').id,'vey_sigil');
  assert.equal(s.honor,19);assert.equal(nextStep(s).target,'finish');assert(!certain(s,'vey_sigil'));
  const loaded=loadCase(JSON.stringify(checkpoint(s)));assert.deepEqual(loaded,s);
  assert.equal(loadCase('{'),undefined);assert.equal(loadCase('{"version":1}'),undefined);
 }
});
test('The opening has no broken conversation links',()=>{
 for(const [id,d] of Object.entries(db.dialogues)){
  for(const node of Object.values(d.nodes)){
   assert(node.choices.length>0,id+' missing reply');
   for(const c of node.choices)if(c.next)assert(d.nodes[c.next],id+' links to '+c.next);
  }
 }
});
test('Assisted movement remains on dry land',()=>{
 const w=new Walk(solids('ashgrove',[[35,15.7,35.8,24.3,1.4],[42.2,15.7,43,24.3,1.4]]),false);
 const p={x:2,z:10};for(let id of ['greta','lamp_bridge','seal','exit']){
  const target=places('ashgrove').find(a=>a.id===id);
  const pts=w.route(p,target);assert.ok(pts);
  for(let dest of pts){
   assert.equal(w.clear(p.x,p.z,dest.x,dest.z,.295),true);
   Object.assign(p,dest);
  }
 }
 assert(!w.valid(33,21));assert(w.valid(39,20));
});
