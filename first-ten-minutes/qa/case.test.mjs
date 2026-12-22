import test from 'node:test';
import assert from 'node:assert/strict';
import {newCase,db,talk,link,facts,checkpoint,loadCase,sources,flag,nextStep,evidence,meets,certain,consequences,conclude,nodeId} from '../src/case.js';
import {Walk,places,solids} from '../src/nav.js';
import {secondCase,destinations,doors,arrivals} from '../src/case2.js';

test('The case comes before optional practice',()=>{
 const s=newCase();assert.equal(nextStep(s).target,'marlowe');
 const m=talk(s,'marlowe');assert.equal(m.key,'brief_01');assert.equal(nextStep(s).target,'exit');
 assert.equal(talk(s,'marlowe').key,'hub');
 const offer=talk(s,'holt','training_ausgang');assert.equal(offer.choices.length,2);
 talk(s,'holt',offer.choices[1].next);assert(s.flags.includes('training_abgelehnt'));
 assert(talk(s,'holt').choices.some(c=>c.next==='training_go_fall'));
 flag(s,'training_done');assert(!talk(s,'holt').choices.some(c=>c.next==='training_go_fall'));
});
// Follows nothing but the guidance shown to the player, up to the end of a case.
function guided(s,finale,part=1){
 const steps=[];
 for(let n=0;n<90;n++){
  const next=nextStep(s);steps.push(next.target);
  if(next.target==='finish'){if(part===2)s.finish=true;else flag(s,'chapter_02');return steps}
  if(next.target==='exit'){const to=next.to||(s.map==='revier'?'ashgrove':'revier');assert(destinations(s).includes(to),'no way to '+to);s.map=to;continue}
  if(next.target==='book'){
   const f=facts(s),before=s.links.length;
   for(const a of f)for(const b of f)if(s.links.length===before)link(s,a,b);
   assert(s.links.length>before,'the notebook step must be solvable');continue;
  }
  const place=places(s.map).find(p=>p.id===next.target);assert(place,'no place for '+next.target);assert(meets(s,place.visible_if),next.target+' is not there');
  if(doors[next.target]){s.map=doors[next.target].map;continue}
  if(place.kind==='combat'){consequences(s,db.encounters[next.target==='hound'?'fog_hound':'ash_warden'].on_win);continue}
  assert(meets(s,place.lock),next.target+' is locked');
  if(place.clue){assert(evidence(s,place.clue));continue}
  if(place.effects){flag(s,place.done_flag);consequences(s,place.effects);continue}
  if(next.target==='marlowe'&&part===2&&s.flags.includes('hester_found')&&!s.ending2){
   const accuse=talk(s,'marlowe','accuse'),o=accuse.choices[finale],end=talk(s,'marlowe',nodeId(s,o.next)).node.ending;assert(end,'no ending for '+o.text);conclude(s,end);continue;
  }
  if(next.target==='price'){
   talk(s,'price');const accuse=talk(s,'price','accuse'),node=nodeId(s,accuse.choices[finale].next);
   const end=talk(s,'price',node).node.ending;assert(end,node);conclude(s,end);continue;
  }
  let c=talk(s,next.target);const been=new Set([c.key]);
  for(;;){const o=c.choices.find(o=>{const k=nodeId(s,o.next);return k&&k!=='accuse'&&k!=='hub'&&k!=='smash_unsure'&&(!been.has(k)||k==='start')&&k!=='caught'&&(k!=='start'||c.key!=='start')});if(!o||been.size>14)break;c=talk(s,next.target,nodeId(s,o.next));been.add(c.key)}
 }
 throw Error('The guidance never ends: '+steps.join(' '));
}
test('The guidance leads through the whole case to every ending',()=>{
 for(const [finale,id] of [[0,'c1_drowned'],[1,'c1_half'],[2,'c1_good']]){
  const s=newCase(),steps=guided(s,finale);
  assert.equal(s.ending,id);assert.equal(s.quests.case_01,'done');assert.equal(s.quests.report_01,'done');assert.equal(s.quests.case_02,'active');
  assert.equal(s.flags.includes('elias_rescued'),id==='c1_good');assert(steps.length<60,steps.join(' '));
  for(const d of db.deductions)if(d.case==='case_01')assert(certain(s,d.id),d.id+' not certain');
  const loaded=loadCase(JSON.stringify(checkpoint(s)));assert.deepEqual(loaded,s);
 }
 assert.equal(loadCase('{'),undefined);assert.equal(loadCase('{"version":2}'),undefined);
});
test('The second case follows, from every ending of the first',()=>{
 const begin=k=>{const s=newCase();guided(s,k);return s};
 for(const from of [0,1,2,'button'])for(const [finale,id] of [[0,'c2_runaway'],[1,'c2_anselm'],[2,'c2_good'],[3,'c2_perfect']]){
  const s=from==='button'?secondCase():begin(from);
  if(from==='button'){talk(s,'marlowe');talk(s,'marlowe','brief_02');assert.equal(nextStep(s).target,'finish');flag(s,'chapter_02')}
  const steps=guided(s,finale,2);
  assert.equal(s.ending2,id,from+' '+id);assert.equal(s.quests.case_02,'done');assert.equal(s.flags.includes('hester_saved'),finale>1);
  assert(certain(s,'grave_for_vey')&&certain(s,'lured_by_vey'));assert(steps.length<60,steps.join(' '));
  assert.equal(s.ending,from==='button'?'c1_good':['c1_drowned','c1_half','c1_good'][from]);
  assert.deepEqual(loadCase(JSON.stringify(checkpoint(s))),s);
 }
});
test('An old save from the end of the first case goes on with the second',()=>{
 const s=newCase();guided(s,2);s.flags=s.flags.filter(f=>f!=='chapter_02');s.finish=true;delete s.ending2;
 const old=loadCase(JSON.stringify(s));assert.equal(old.finish,false);assert.equal(nextStep(old).target,'finish');flag(old,'chapter_02');assert.notEqual(nextStep(old).target,null);
});
test('Every place of the second case can be reached on foot',async()=>{
 const {default:THREE}=await import('three').then(m=>({default:m}));const material=new THREE.MeshPhongMaterial();material.userData.clock={value:0};
 for(const [id,file,name] of [['ebba','../src/ebba.js','buildEbba'],['crypt','../src/crypt.js','buildCrypt']]){
  const {[name]:make}=await import(file),{plans}=await import('../src/plans.js'),w=make(material),walk=new Walk(solids(id,w.blocks),!!w.room,plans[id].bounds);
  const starts=[id==='ebba'?arrivals.ebba:doors.crypt_door.at,...Object.values(doors).filter(d=>d.map===id).map(d=>d.at)];
  for(const [x,z] of starts){assert(walk.valid(x,z),id+' start');for(const a of places(id)){const r=walk.route({x,z},a);assert(r,a.id+' unreachable');for(const q of r)assert(walk.valid(q.x,q.z))}}
 }
});
test('The dialogues have no broken conversation links',()=>{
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
