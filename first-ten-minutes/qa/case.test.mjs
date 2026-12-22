import test from 'node:test';
import assert from 'node:assert/strict';
import {newCase,db,talk,link,facts,checkpoint,loadCase,sources,flag,nextStep,evidence,meets,certain,consequences,conclude,nodeId} from '../src/case.js';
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
// Follows nothing but the guidance shown to the player.
function guided(s,finale){
 const steps=[],pick={marlowe:null,greta:['symbol','grey','key','frost','sober','theft','hound','thanks'],kit:['heard','saw','hound','bluff'],halloway:['elias','prints','lie','confess']};
 for(let n=0;n<90;n++){
  const next=nextStep(s);steps.push(next.target);
  if(next.target==='finish'){s.finish=true;return steps}
  if(next.target==='exit'){s.map=s.map==='revier'?'ashgrove':'revier';continue}
  if(next.target==='book'){
   const f=facts(s),before=s.links.length;
   for(const a of f)for(const b of f)if(s.links.length===before)link(s,a,b);
   assert(s.links.length>before,'the notebook step must be solvable');continue;
  }
  const place=places(s.map).find(p=>p.id===next.target);assert(place,'no place for '+next.target);assert(meets(s,place.visible_if),next.target+' is not there');
  if(next.target==='hound'){consequences(s,db.encounters.fog_hound.on_win);continue}
  if(place.clue){assert(evidence(s,place.clue));continue}
  if(next.target==='price'){
   talk(s,'price');const accuse=talk(s,'price','accuse'),node=nodeId(s,accuse.choices[finale].next);
   const end=talk(s,'price',node).node.ending;assert(end,node);conclude(s,end);continue;
  }
  let c=talk(s,next.target);const been=new Set([c.key]);
  for(;;){const o=c.choices.find(o=>{const k=nodeId(s,o.next);return k&&(!been.has(k)||k==='start')&&k!=='caught'&&(k!=='start'||c.key!=='start')});if(!o||been.size>14)break;c=talk(s,next.target,nodeId(s,o.next));been.add(c.key)}
 }
 throw Error('The guidance never ends: '+steps.join(' '));
}
test('The guidance leads through the whole case to every ending',()=>{
 for(const [finale,id] of [[0,'c1_drowned'],[1,'c1_half'],[2,'c1_good']]){
  const s=newCase(),steps=guided(s,finale);
  assert.equal(s.ending,id);assert.equal(s.quests.case_01,'done');assert.equal(s.quests.report_01,'done');assert.equal(s.quests.case_02,'active');
  assert.equal(s.flags.includes('elias_rescued'),id==='c1_good');assert(steps.length<60,steps.join(' '));
  for(const d of db.deductions)assert(certain(s,d.id),d.id+' not certain');
  const loaded=loadCase(JSON.stringify(checkpoint(s)));assert.deepEqual(loaded,s);
 }
 assert.equal(loadCase('{'),undefined);assert.equal(loadCase('{"version":2}'),undefined);
});
test('The opening has no broken conversation links',()=>{
 for(const [id,d] of Object.entries(db.dialogues)){
  for(const node of Object.values(d.nodes)){
   assert(node.ending?db.endings[node.ending]:node.choices.length>0,id+' missing reply');
   for(const c of node.choices||[])for(const n of [c.next].flat())if(n)assert(d.nodes[n.node||n],id+' links to '+(n.node||n));
  }
 }
});
test('Assisted movement remains on dry land',()=>{
 const w=new Walk(solids('ashgrove',[[35,15.7,35.8,24.3,1.4],[42.2,15.7,43,24.3,1.4]]),false);
 const p={x:2,z:10};for(let id of ['greta','bottle','lamp_bridge','seal','kit','hound','scratches','pole','prints','coat','halloway','price','coins','exit']){
  const target=places('ashgrove').find(a=>a.id===id);
  const pts=w.route(p,target);assert.ok(pts,id+' unreachable');
  for(let dest of pts){
   assert.equal(w.clear(p.x,p.z,dest.x,dest.z,.295),true);
   Object.assign(p,dest);
  }
 }
 assert(!w.valid(33,21));assert(w.valid(39,20));
});
