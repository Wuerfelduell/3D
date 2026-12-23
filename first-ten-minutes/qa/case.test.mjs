import test from 'node:test';
import assert from 'node:assert/strict';
import {newCase,db,talk,link,facts,checkpoint,loadCase,sources,flag,nextStep,evidence,meets,certain,consequences,conclude,nodeId} from '../src/case.js';
import {Walk,places,solids} from '../src/nav.js';
import {secondCase,destinations,doors,arrivals,lastCase,following,partOf} from '../src/case2.js';
import {thirdCase} from '../src/case3.js';
import {fifthCase} from '../src/case5.js';
import {sixthCase} from '../src/case6.js';
import {seventhCase} from '../src/case7.js';
import {ninthCase} from '../src/case9.js';
import {fourthCase} from '../src/case4.js';
import {rivals} from '../src/rivals.js';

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
  if(next.target==='finish'){if(part===lastCase)s.finish=true;else flag(s,'chapter_0'+following(part));return steps}
  if(next.target==='exit'){const to=next.to||(s.map==='revier'?'ashgrove':'revier');assert(destinations(s).includes(to),'no way to '+to);s.map=to;continue}
  if(next.target==='book'){
   const f=facts(s),before=s.links.length;
   for(const a of f)for(const b of f)if(s.links.length===before)link(s,a,b);
   assert(s.links.length>before,'the notebook step must be solvable');continue;
  }
  const place=places(s.map).find(p=>p.id===next.target);assert(place,'no place for '+next.target);assert(meets(s,place.visible_if),next.target+' is not there');
  if(doors[next.target]){assert(meets(s,place.lock),next.target+' is locked');s.map=doors[next.target].map;continue}
  if(place.kind==='combat'){consequences(s,db.encounters[rivals[next.target].encounter].on_win);continue}
  assert(meets(s,place.lock),next.target+' is locked');
  if(place.clue){assert(evidence(s,place.clue));consequences(s,place.effects||{});continue}
  if(place.done_flag&&!place.talk){flag(s,place.done_flag);consequences(s,place.effects||{});continue}
  if(next.target==='marlowe'&&part===2&&s.flags.includes('hester_found')&&!s.ending2){
   const accuse=talk(s,'marlowe','accuse'),o=accuse.choices[finale],end=talk(s,'marlowe',nodeId(s,o.next)).node.ending;assert(end,'no ending for '+o.text);conclude(s,end);continue;
  }
  // The accusation at Marlowe's desk, and what it leads to.
  if(next.target==='marlowe'&&part===3&&/Maulwurf/.test(next.text)){
   const o=talk(s,'marlowe','accuse3').choices[finale?1:0],c=talk(s,'marlowe',nodeId(s,o.next));if(c.node.ending)conclude(s,c.node.ending);else assert(s.flags.includes('case_03_raid'),c.key);continue;
  }
  if(next.target==='marlowe'&&part===5&&/Glocke hängt/.test(next.text)){
   const c=talk(s,'marlowe','accuse5');let n=talk(s,'marlowe',nodeId(s,c.choices[finale>1?1:finale?2:0].next));
   if(n.key==='early5')n=talk(s,'marlowe',n.choices[0].next);
   if(n.node.ending)conclude(s,n.node.ending);else assert(s.flags.includes('case_05_showdown'),n.key);continue;
  }
  if(next.target==='glocke5'){
   if(!s.flags.includes('lilian_told')){talk(s,'glocke5','lilian');continue}
   const o=talk(s,'glocke5').choices.find(o=>o.next===(finale>2?'perfect':'smash'));assert(o,'the bell cannot be broken');conclude(s,talk(s,'glocke5',o.next).node.ending);continue;
  }
  if(next.target==='marlowe'&&part===6&&/dreizehnten Gast/.test(next.text)){
   const c=talk(s,'marlowe','accuse6');let n=talk(s,'marlowe',nodeId(s,c.choices[[0,2,1,1][finale]].next));
   if(n.key==='early6')n=talk(s,'marlowe',n.choices[0].next);
   if(n.node.ending)conclude(s,n.node.ending);else assert(s.flags.includes('case_06_showdown'),n.key);continue;
  }
  if(next.target==='kabinett6'){const o=talk(s,'kabinett6').choices.find(o=>o.next===(finale>2?'perfect':'smash'));assert(o,'the shadows cannot be returned');conclude(s,talk(s,'kabinett6',o.next).node.ending);continue}
  // Two files, one evening: the nephew, the rat catcher, Miss Wren too early, the fire, or every thread by itself.
  if(next.target==='marlowe'&&part===7&&/geschieht|ertrunken/.test(next.text)){
   const seven=s.flags.includes('case_07_closed'),say=(at,k)=>talk(s,'marlowe',nodeId(s,talk(s,'marlowe',at).choices[k].next));
   let n=/ertrunken/.test(next.text)?say('accuse7',1):!finale&&!seven?say('accuse7',0):say('accuse78',finale<2?0:finale===2?2:1);
   if(n.key==='wren7')n=talk(s,'marlowe',n.choices.at(-1).next);if(n.key==='early78')n=talk(s,'marlowe',n.choices[0].next);
   if(n.node.ending)conclude(s,n.node.ending);else assert(s.flags.includes('case_78_showdown'),n.key);continue;
  }
  if(next.target==='webstuhl8'){const o=talk(s,'webstuhl8').choices.find(o=>o.next===(finale>3?'perfect':'burn'));assert(o,'the threads cannot be cut');conclude(s,talk(s,'webstuhl8',o.next).node.ending);continue}
  // The collector himself, the raid that comes too soon, or the wrong name.
  if(next.target==='marlowe'&&part===9&&/hinter allem/.test(next.text)){
   const c=talk(s,'marlowe','accuse9');let n=talk(s,'marlowe',nodeId(s,c.choices.find(o=>['vey9','early9'][finale]===o.next||finale>1&&Array.isArray(o.next)).next));
   if(n.key==='early9')n=talk(s,'marlowe',n.choices[0].next);
   if(n.node.ending)conclude(s,n.node.ending);else assert(s.flags.includes('case_09_showdown'),n.key);continue;
  }
  if(next.target==='sternspiegel9'){const o=talk(s,'sternspiegel9').choices.find(o=>o.next===(finale>2?'perfect':'smash'));assert(o,'the mirror cannot be turned');conclude(s,talk(s,'sternspiegel9',o.next).node.ending);continue}
  if(next.target==='marlowe'&&part===4&&/Stimmendieb/.test(next.text)){
   const o=talk(s,'marlowe','accuse4').choices[[0,2,1,1][finale]],c=talk(s,'marlowe',nodeId(s,o.next)),end=c.node.ending;
   if(finale===1)conclude(s,talk(s,'marlowe',c.choices[0].next).node.ending);else if(end)conclude(s,end);else assert(s.flags.includes('case_04_showdown'),c.key);continue;
  }
  if(next.target==='vials'){const c=talk(s,'vials'),o=c.choices.find(o=>o.next===(finale===3?'perfect':'smash'));assert(o,'the voices cannot be freed');conclude(s,talk(s,'vials',o.next).node.ending);continue}
  if(next.target==='rook_final'){assert.equal(talk(s,'rook_final','fight').node.combat,'rook_fight');consequences(s,db.encounters.rook_fight.on_win);continue}
  if(next.target==='vey'){const c=talk(s,'vey'),o=c.choices[finale-1];assert(o,'the bell cannot be saved');const end=talk(s,'vey',talk(s,'vey',o.next).choices[0].next);conclude(s,end.node.ending);continue}
  if(next.target==='price'&&part===1){
   talk(s,'price');const accuse=talk(s,'price','accuse'),node=nodeId(s,accuse.choices[finale].next);
   const end=talk(s,'price',node).node.ending;assert(end,node);conclude(s,end);continue;
  }
  let c=talk(s,next.target);const been=new Set([c.key]);
  if(c.key==='hub'){for(const o of c.choices)if(['cell','bell','barnaby','letters9'].includes(o.next))talk(s,'marlowe',o.next);continue}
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
test('The third case follows, from every ending of the second',()=>{
 const begin=k=>{const s=newCase();guided(s,k?2:0);guided(s,k,2);return s};
 for(const from of [0,1,2,3,'button'])for(const [finale,id] of [[0,'c3_holt'],[1,'c3_good'],[2,'c3_perfect']]){
  const s=from==='button'?thirdCase():begin(from);
  if(from==='button'){const c=talk(s,'marlowe');assert.equal(c.key,'brief_03a');talk(s,'marlowe',c.choices[0].next);assert.equal(nextStep(s).target,'finish');flag(s,'chapter_03')}
  assert(!nextStep(s).to);assert.equal(facts(s).length,0);const steps=guided(s,finale,3);
  assert.equal(s.ending3,id,from+' '+id);assert.equal(s.quests.case_03,'done');assert.equal(s.quests.barnaby_case,'done');assert.equal(s.quests.cell_knock,'done');
  for(const k of ['rook_mole','choir_docks','vey_bell'])assert(certain(s,k),k+' not certain');assert(!s.links.includes('holt_guilty'));
  assert.equal(s.items.glocke||0,+(id==='c3_perfect'));assert.equal(s.flags.includes('tobias_told'),finale>0);assert(steps.length<70,steps.length+' '+steps.join(' '));
  assert.equal(s.quests.case_04,'active');assert(s.flags.includes('chapter_04'));
  assert.deepEqual(loadCase(JSON.stringify(checkpoint(s))),s);
 }
});
test('The fifth case leads to all four endings, and the guidance finds two sources for everything',()=>{
 for(const [finale,id] of [[0,'c5_rust'],[1,'c5_early'],[2,'c5_good'],[3,'c5_perfect']]){
  const s=fifthCase();assert.equal(nextStep(s).target,'marlowe');const c=talk(s,'marlowe');assert.equal(c.key,'brief_05');assert.equal(nextStep(s).target,'finish');flag(s,'chapter_05');
  const steps=guided(s,finale,5);
  assert.equal(s.ending5,id);assert.equal(s.quests.case_05,'done');assert(s.flags.includes('epilogue5_seen'));assert(steps.length<70,steps.length+' '+steps.join(' '));
  for(const k of ['voice_bell','veiled_vey','for_lilian','break_bell'])assert(certain(s,k),k+' not certain');assert(!s.links.includes('rust_guilty'));
  assert.equal(s.flags.includes('vey_arrested'),finale===3);assert.equal(talk(s,'marlowe').key,'hub');
  assert.deepEqual(loadCase(JSON.stringify(checkpoint(s))),s);
 }
});
test('The fifth case follows from every ending of the fourth',()=>{
 for(const from of [0,1,2,3])for(const finale of [0,3]){
  const s=fourthCase();talk(s,'marlowe');flag(s,'chapter_04');guided(s,from,4);
  const steps=guided(s,finale,5);assert.equal(s.ending5,finale?'c5_perfect':'c5_rust');assert(steps.length<75,steps.join(' '));
 }
});
test('The sixth case leads to all four endings, and the guidance finds two sources for everything',()=>{
 for(const [finale,id] of [[0,'c6_seer'],[1,'c6_early'],[2,'c6_good'],[3,'c6_perfect']]){
  const s=sixthCase();assert.equal(nextStep(s).target,'marlowe');const c=talk(s,'marlowe');assert.equal(c.key,'brief_06');assert.equal(nextStep(s).target,'finish');flag(s,'chapter_06');
  const steps=guided(s,finale,6);
  assert.equal(s.ending6,id);assert.equal(s.quests.case_06,'done');assert(s.flags.includes('epilogue6_seen'));assert(steps.length<70,steps.length+' '+steps.join(' '));
  for(const k of ['shadow_bath','thirteenth','shadow_man'])assert(certain(s,k),k+' not certain');assert(!s.links.includes('seer_guilty'));
  assert.equal(s.flags.includes('mews_arrested'),finale>0);
  assert.deepEqual(loadCase(JSON.stringify(checkpoint(s))),s);
 }
});
test('The sixth case follows from every ending of the fifth',()=>{
 for(const from of [0,1,2,3])for(const finale of [0,3]){
  const s=fifthCase();talk(s,'marlowe');flag(s,'chapter_05');guided(s,from,5);
  const steps=guided(s,finale,6);assert.equal(s.ending6,finale?'c6_perfect':'c6_seer');assert(steps.length<75,steps.join(' '));
 }
});
test('The fortune teller falls out of suspicion once the plates prove tampered, and Marlowe wants two sources for the thirteenth guest',()=>{
 const s=sixthCase();talk(s,'marlowe');evidence(s,'ashcombe_shadow');assert.equal(link(structuredClone(s),'seer_curse','shadows_lost').id,'seer_guilty');
 for(const k of ['silver_bath','ada_bath'])evidence(s,k);assert.equal(link(s,'seer_curse','shadows_lost'),null);
 for(const k of ['mirrors_scraped','list_seen'])evidence(s,k);assert.equal(link(s,'plates_tampered','mirror_source').id,'shadow_bath');assert.equal(link(s,'mews_absent','shadows_lost').id,'thirteenth');
 assert.equal(nodeId(s,talk(s,'marlowe','accuse6').choices[1].next),'unsure6');
 for(const k of ['abel_drive','orsolya_mews','owen_shadow'])evidence(s,k);assert.equal(nodeId(s,talk(s,'marlowe','accuse6').choices[1].next),'showdown6');
});
test('The seventh case leads to all its endings, and the guidance finds two sources for everything',()=>{
 for(const [finale,seven,eight] of [[0,'c7_heir','c8_piper'],[1,'c7_wren','c8_piper'],[2,null,'c8_early'],[3,null,'c8_good'],[4,null,'c8_perfect']]){
  const s=seventhCase();assert.equal(nextStep(s).target,'marlowe');const c=talk(s,'marlowe');assert.equal(c.key,'brief_07');assert.equal(nextStep(s).target,'finish');flag(s,'chapter_07');
  assert.equal(facts(s).length,2);const steps=guided(s,finale,7);
  assert.equal(s.ending7,seven);assert.equal(s.ending8,eight);assert.equal(s.quests.case_07,'done');assert.equal(s.quests.case_08,'done');assert(steps.length<75,steps.length+' '+steps.join(' '));
  for(const k of ['d7_child','d8_thread','link_motive'])assert(certain(s,k),k+' not certain');
  assert.equal(s.flags.includes('wren_arrested'),finale>0);assert.equal(s.flags.includes('benji_found'),finale===4);assert.equal(talk(s,'marlowe').key,'hub');
  assert.deepEqual(loadCase(JSON.stringify(checkpoint(s))),s);
 }
});
test('The seventh case follows from every ending of the sixth',()=>{
 for(const from of [0,1,2,3])for(const finale of [0,4]){
  const s=sixthCase();talk(s,'marlowe');flag(s,'chapter_06');guided(s,from,6);
  const steps=guided(s,finale,7);assert.equal(s.ending8,finale?'c8_perfect':'c8_piper');assert(steps.length<80,steps.join(' '));
 }
});
test('The Rust Brothers fall out of suspicion once Brannock’s book is read, and Marlowe wants two sources for the bell',()=>{
 const s=fifthCase();talk(s,'marlowe');evidence(s,'giessform_seen');assert.equal(link(structuredClone(s),'rost_bell','bell_cast').id,'rust_guilty');
 evidence(s,'ledger_mv');assert.equal(link(s,'rost_bell','bell_cast'),null);
 for(const k of ['martha_robes','oda_face','brannock_hour'])evidence(s,k);assert.equal(link(s,'bell_cast','seven_voices').id,'voice_bell');assert.equal(link(s,'foundry_buyer','vey_face').id,'veiled_vey');
 assert.equal(nodeId(s,talk(s,'marlowe','accuse5').choices[1].next),'unsure5');
 for(const k of ['tam_night','emil_fog','brannock_lady','nan_face'])evidence(s,k);assert.equal(nodeId(s,talk(s,'marlowe','accuse5').choices[1].next),'showdown5');
});
test('The ninth case leads to all four endings, and the guidance finds two sources for everything',()=>{
 for(const [finale,id] of ['c9_vey','c9_early','c9_good','c9_perfect'].entries()){
  // Whoever let Miriam Vey go can still accuse her.
  const s=ninthCase();if(!finale)s.flags=s.flags.filter(f=>f!=='vey_arrested');
  assert.equal(nextStep(s).target,'marlowe');const c=talk(s,'marlowe');assert.equal(c.key,'brief_09');assert.equal(nextStep(s).target,'finish');flag(s,'chapter_09');
  const steps=guided(s,finale,9);assert.equal(s.ending9,id);assert.equal(s.quests.case_09,'done');assert(steps.length<75,steps.length+' '+steps.join(' '));
  for(const k of ['d9_stern','d9_ernte'])assert(certain(s,k),k+' not certain');
  assert(s.flags.includes('epilogue9_seen'));assert.equal(talk(s,'marlowe').key,'farewell9');
  assert.deepEqual(loadCase(JSON.stringify(checkpoint(s))),s);
 }
});
test('The ninth case follows from every ending of the seventh',()=>{
 for(const from of [0,1,2,3,4])for(const finale of [1,3]){
  const s=seventhCase();talk(s,'marlowe');flag(s,'chapter_07');guided(s,from,7);
  const steps=guided(s,finale,9);assert.equal(s.ending9,finale>1?'c9_perfect':'c9_early');assert(steps.length<80,steps.join(' '));
 }
});
test('Marlowe wants two sources for the harvest and for the night of the new moon',()=>{
 const s=ninthCase(),name=()=>nodeId(s,talk(s,'marlowe','accuse9').choices.find(o=>Array.isArray(o.next)).next);talk(s,'marlowe');
 for(const k of ['ledger9','ezra_lights','ezra_star','bram9'])evidence(s,k);assert.equal(link(s,'harvest','sky_lights').id,'d9_ernte');assert.equal(link(s,'star_near','star_night').id,'d9_stern');assert.equal(name(),'unsure9');
 for(const k of ['felix9','ada_plate','sternkarte9','police_star'])evidence(s,k);assert.equal(name(),'showdown9');
});
test('The fourth case follows, from every ending of the third',()=>{
 const begin=k=>{const s=newCase();guided(s,2);guided(s,3,2);guided(s,k,3);return s};
 for(const from of [0,1,2,'button'])for(const [finale,id] of [[0,'c4_mask'],[1,'c4_early'],[2,'c4_good'],[3,'c4_perfect']]){
  const s=from==='button'?fourthCase():begin(from);
  if(from==='button'){const c=talk(s,'marlowe');assert.equal(c.key,'brief_04');assert.equal(nextStep(s).target,'finish');flag(s,'chapter_04')}
  assert.equal(facts(s).length,1);const steps=guided(s,finale,4);
  assert.equal(s.ending4,id,from+' '+id);for(const k of ['case_04','clockwork','masked_thief'])assert.equal(s.quests[k],'done',k);
  for(const k of ['felix_thief','tower_lair','vials_choir'])assert(certain(s,k),k+' not certain');assert(!s.links.includes('pell_guilty'));
  assert.equal(s.quests.starglass,finale>1?'done':'active');assert(!s.items.pells_maske&&!s.items.sternsplitter);
  assert(steps.length<75,steps.length+' '+steps.join(' '));assert(s.flags.includes('gasgeist_defeated')&&s.flags.includes('mask_returned'));
  assert.deepEqual(loadCase(JSON.stringify(checkpoint(s))),s);
 }
});
test('A refuted fact proves nothing, and Marlowe wants two sources',()=>{
 const s=thirdCase();talk(s,'marlowe');evidence(s,'fenwick_fibres');evidence(s,'rook_holt');
 assert.equal(link(structuredClone(s),'mole','holt_mole').id,'holt_guilty');
 evidence(s,'pimm_ledger');assert.equal(link(s,'mole','holt_mole'),null);
 evidence(s,'duty_roster');assert.equal(link(s,'mole','rook_nights').id,'rook_mole');
 assert.equal(nodeId(s,talk(s,'marlowe','accuse3').choices[1].next),'unsure3');
});
test('An old save from the end of the first case goes on with the second',()=>{
 const s=newCase();guided(s,2);s.flags=s.flags.filter(f=>f!=='chapter_02');s.finish=true;delete s.ending2;
 const old=loadCase(JSON.stringify(s));assert.equal(old.finish,false);assert.equal(nextStep(old).target,'finish');flag(old,'chapter_02');assert.notEqual(nextStep(old).target,null);
});
test('An old save from the end of the second case goes on with the third',()=>{
 // As the version with two cases left it: finished, and no third case begun.
 const s=newCase();guided(s,2);guided(s,3,2);s.flags=s.flags.filter(f=>!['briefed_03','chapter_03','hester_awake'].includes(f));delete s.quests.case_03;delete s.ending3;s.finish=true;
 const old=loadCase(JSON.stringify(s));assert.equal(old.finish,false);assert.equal(nextStep(old).target,'marlowe');
 const c=talk(old,'marlowe');assert.equal(c.key,'brief_03a');assert.equal(nextStep(old).target,'finish');flag(old,'chapter_03');assert.equal(nextStep(old).target,'fenwick');
});
test('An old save from the end of the third case goes on with the fourth',()=>{
 // As the version with three cases left it: finished, and no fourth case begun.
 const s=thirdCase();s.flags.push('briefed_03','chapter_03','case_03_raid','case_03_closed','rook_arrested','epilogue3_seen');s.quests.case_03='done';s.ending3='c3_good';s.finish=true;for(const k of ['ending4','ending5'])delete s[k];
 const old=loadCase(JSON.stringify(s));assert.equal(old.finish,false);assert.equal(nextStep(old).target,'marlowe');assert.equal(old['ending'+lastCase],null);
 assert.equal(talk(old,'marlowe').key,'brief_04');assert.equal(nextStep(old).target,'finish');
});
test('An old save from the end of the seventh case goes on with the ninth',()=>{
 for(const from of [0,4]){
  const s=seventhCase();talk(s,'marlowe');flag(s,'chapter_07');guided(s,from,7);
  // As the version with seven cases left it: finished, and no ninth case begun.
  s.flags=s.flags.filter(f=>!/_09$|krater/.test(f));s.clues=s.clues.filter(k=>partOf(db.clues[k].fact)<9);s.finish=true;delete s.ending9;delete s.quests.case_09;
  const old=loadCase(JSON.stringify(s));assert.equal(old.finish,false);assert.equal(old.ending9,null);assert.equal(nextStep(old).target,'marlowe');
  assert.equal(talk(old,'marlowe').key,'brief_09');assert.equal(nextStep(old).target,'finish');
 }
});
test('Every place of the second to the ninth case can be reached on foot',async()=>{
 const {default:THREE}=await import('three').then(m=>({default:m}));const material=new THREE.MeshPhongMaterial();material.userData.clock={value:0};
 // Signs are painted on a canvas, which only a browser has.
 globalThis.document??={createElement:()=>({getContext:()=>new Proxy({},{get:(o,k)=>k in o?o[k]:()=>({addColorStop(){},data:[],width:9}),set:(o,k,v)=>(o[k]=v,true)})})};
 for(const [id,file,name] of [['ebba','../src/ebba.js','buildEbba'],['crypt','../src/crypt.js','buildCrypt'],['docks','../src/docks.js','buildDocks'],['warehouse','../src/warehouse.js','buildWarehouse'],
  ['nordtor','../src/nordtor.js','buildNordtor'],['theater','../src/theater.js','buildTheater'],['uhrturm','../src/clocktower.js','buildClocktower'],['gaskanaele','../src/gasworks.js','buildGasworks'],['sternwarte','../src/observatory.js','buildObservatory'],
  ['giesserei','../src/foundry.js','buildFoundry'],['haus_vey','../src/house-vey.js','buildHouse'],['resonanzkammer','../src/vault.js','buildVault'],
  ['ballsaal','../src/ballroom.js','buildBallroom'],['atelier','../src/studio.js','buildStudio'],['spiegelkabinett','../src/mirrors.js','buildMirrors'],
  ['krater','../src/crater.js','buildCrater'],['kuppel','../src/dome.js','buildDome'],['zellen','../src/cells.js','buildCells'],['gueterbahnhof','../src/goodsyard.js','buildGoodsYard']]){
  const {[name]:make}=await import(file),{plans}=await import('../src/plans.js'),w=make(material),walk=new Walk(solids(id,w.blocks),!!w.room,plans[id].bounds);
  const starts=[...(arrivals[id]?[arrivals[id]]:[]),...Object.values(doors).filter(d=>d.map===id).map(d=>d.at)];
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

test('From every place you can stray to, the guidance leads back to the case',()=>{
 for(const begin of [newCase,secondCase,thirdCase,fourthCase,fifthCase,sixthCase,seventhCase,ninthCase]){
  const s=begin(),home=s.map,seen=new Set([home]),queue=[home];if(begin===newCase)talk(s,'marlowe');
  while(queue.length){
   const m=queue.shift(),on=[],things=db.maps[s.map=m].interactables;
   for(const o of things)if(doors[o.id]&&meets(s,o.visible_if)&&meets(s,o.lock))on.push(doors[o.id].map);
   if(things.some(o=>o.id==='exit'))on.push(...destinations(s));
   for(const k of on)if(!seen.has(k)){seen.add(k);queue.push(k)}
  }
  for(const m of seen){
   let at=m,n=0;
   for(;n<12;n++){s.map=at;const g=nextStep(s);assert(g.text&&g.hint,`${begin.name}: no words for the way in ${at}`);const to=g.target==='exit'?g.to:doors[g.target]?.map;if(!to)break;at=to}
   assert(n<12,`${begin.name}: the guidance runs in circles from ${m}`);
  }
 }
});
