import db from '../data/case.json' with {type:'json'};
import translations from '../data/en.json' with {type:'json'};
import {chapter,partOf,lastCase,endingSlot,secondStep} from './case2.js';
import {thirdStep} from './case3.js';
import {fourthStep} from './case4.js';
import {fifthStep} from './case5.js';
import {sixthStep} from './case6.js';
import {seventhStep} from './case7.js';
import {ninthStep} from './case9.js';
import {idleStep,isJob,leisure,sideStep,tracked} from './side.js';
export {db};
export function tr(lang,value){return lang==='en'?(translations[value]||value):value}
export const choose=(lang,de,en)=>lang==='en'?en:de;
// The seventh case closes two files, so the endings are numbered like the original's cases.
export function newCase(){
 return {version:3,map:'revier',stage:'intro',location:[20.8,7.8],yaw:2.08,flags:['einstieg_fall'],clues:[],links:[],quests:Object.fromEntries(db.start.quests.map(q=>[q,'active'])),ending:null,...Object.fromEntries(Array.from({length:lastCase},(_,i)=>['ending'+(i+2),null])),falls:0,seen:{},hp:40,nerves:100,honor:15,money:0,items:{...db.start.items},side:null,seconds:0,finish:false};
}
export function flag(s,key){if(!s.flags.includes(key))s.flags.push(key)}
export const has=(s,key)=>s.clues.includes(key);
export function sources(s,id){return s.clues.filter(k=>db.clues[k]?.fact===id)}
// The notebook only shows the case you are working on, or the side job you follow.
export const page=s=>tracked(s)||chapter(s);
export const facts=s=>[...new Set(s.clues.map(k=>db.clues[k].fact))].filter(f=>partOf(f)===page(s)).sort((a,b)=>refuted(s,a)-refuted(s,b));
export function refuted(s,id){const f=db.facts[id];return !!f.refuted_by?.some(k=>has(s,k))||!!f.refuted_if_likely?.some(k=>sources(s,k).length>=2)}
export function evidence(s,id){
 if(!db.clues[id]||has(s,id))return false;
 s.clues.push(id);return true;
}
export function link(s,a,b){
 if(!sources(s,a).length||!sources(s,b).length||a===b||refuted(s,a)||refuted(s,b))return null;
 const chosen=db.deductions.find(d=>d.pairs.some(pair=>pair.includes(a)&&pair.includes(b)));
 if(chosen&&!s.links.includes(chosen.id)){
  s.links.push(chosen.id);
  s.honor+=chosen.honor??2;
 }
 return chosen||null;
}
export function certain(s,id){
 return s.links.includes(id)&&db.deductions.find(d=>d.id===id).pairs.some(pair=>pair.every(f=>sources(s,f).length>=2));
}
const linked=(s,id)=>s.links.includes(id);
export function meets(s,v){
 if(!v)return true;
 const all=(list,fn)=>!list||list.every(fn),none=(list,fn)=>!list||!list.some(fn),flagged=x=>s.flags.includes(x);
 return all(v.requires_flags,flagged)&&none(v.hide_if_flags,flagged)&&
 all(v.requires_clues,x=>has(s,x))&&all(v.requires_facts,x=>sources(s,x).length>0)&&none(v.hide_if_conclusions,x=>linked(s,x))&&none(v.hide_if_clues,x=>has(s,x))&&
 (!v.requires_any_clues||v.requires_any_clues.some(x=>has(s,x)))&&
 all(v.requires_likely,x=>sources(s,x).length>=2)&&all(v.requires_suspected,x=>sources(s,x).length===1)&&
 all(v.requires_conclusions,x=>linked(s,x))&&all(v.requires_certain,x=>certain(s,x))&&
 all(v.requires_quests_active,x=>s.quests[x]==='active')&&none(v.hide_if_quests,x=>!!s.quests[x])&&
 all(v.requires_items,x=>s.items[x]>0)&&
 (!v.any||v.any.some(o=>meets(s,o)))&&(!v.requires_money||(s.money||0)>=v.requires_money)&&Object.entries(v.below||{}).every(([k,n])=>(s.items[k]||0)<n)&&
 (!v.requires_honor||s.honor>=v.requires_honor);
}
// Shared by dialogue nodes, fights and the endings of the case.
export function consequences(s,o){
 for(const k of o.gives_clues||[])evidence(s,k);
 for(const f of o.sets_flags||[])flag(s,f);
 for(const q of o.start_quests||[]){if(!s.quests[q]&&isJob(q))s.side=q;s.quests[q]??='active'}
 for(const q of o.complete_quests||[])if(s.quests[q]!=='done'){
  s.quests[q]='done';
  const reward=db.quests[q]?.reward;
  if(reward){s.honor+=reward.honor||0;for(const [k,n] of Object.entries(reward.gives_items||{}))s.items[k]=(s.items[k]||0)+n}
 }
 for(const [k,n] of Object.entries(o.gives_items||{}))s.items[k]=(s.items[k]||0)+n;
 for(const [k,n] of Object.entries(o.takes_items||{}))s.items[k]=Math.max(0,(s.items[k]||0)-n);
 s.money=(s.money||0)+(o.gives_money||0)-(o.takes_money||0);
 if(o.heal==='full'){s.hp=40;s.nerves=100}
 s.honor=Math.max(0,s.honor+(o.honor||0));
}
export function conclude(s,id){
 const end=db.endings[id],slot=endingSlot(end.case);
 if(!s[slot]){s[slot]=id;consequences(s,end)}
 return end;
}
export function nodeId(s,key){
 if(Array.isArray(key))return key.find(n=>meets(s,n))?.node;
 return key;
}
export function talk(s,id,requested,previous=[]){
 const d=db.dialogues[id],key=nodeId(s,requested||d.start),node=d.nodes[key];
 if(!node)throw Error('Missing dialogue '+id+'/'+key);
 const ref=id+'/'+key,again=previous.includes(ref),past=!!s.seen[ref]&&!again;
 let text=again&&node.text_erneut||past&&node.text_wieder||node.text;
 {
  const match=node.texte?.find(t=>meets(s,t)&&(t.frueher==null||past===t.frueher)&&(t.erneut==null||again===t.erneut));
  if(match)text=match.text;
 }
 previous.push(ref);
 // Rewards of a conversation are paid once, even if it can be repeated. Goods are paid for every time.
 const found=(node.gives_clues||[]).filter(k=>evidence(s,k)),{honor}=s,job=(node.complete_quests||[]).find(q=>isJob(q)&&s.quests[q]!=='done'),paid=s.seen[ref]&&!node.each?{...node,honor:0,gives_items:null,gives_money:0,takes_money:0}:node;
 consequences(s,paid);s.seen[ref]=true;
 const choices=(node.choices||[]).filter(o=>meets(s,o)),gain=job||paid.gives_money?{job,honor:s.honor-honor,money:paid.gives_money||0,items:{...paid.gives_items}}:null;
 return {id,key,ref,node,choices,found,text,gain};
}
export function checkpoint(s){
 // A new conversation starts at a safe beat, never mid-swing or mid-choice.
 const copy=structuredClone(s);
 copy.nerves=Math.max(16,copy.nerves);
 return copy;
}
export function loadCase(json){
 try{
  const c=JSON.parse(json);
  if(c?.version!==3||!Object.hasOwn(db.maps,c.map)||!Array.isArray(c.location)||c.location.length!==2||!c.location.every(Number.isFinite)||!Number.isFinite(c.yaw))return;
  if(!['intro','brief','free','training','after','report'].includes(c.stage)||!Array.isArray(c.flags)||!c.clues.every(x=>db.clues[x])||!c.links.every(x=>db.deductions.some(d=>d.id===x))||!Number.isFinite(c.seconds)||!c.items||!c.seen||!c.quests)return;
  for(let n=1;n<=lastCase+1;n++){const k=n>1?'ending'+n:'ending';if(c[k]&&!db.endings[c[k]])return;if(n>1)c[k]??=null}
  // Older saves were finished earlier. They go on with the next case: Marlowe opens the new file once more.
  if(!c.flags.includes('briefed_03'))c.flags=c.flags.filter(f=>f!=='closed_02_talk');
  if(c.finish&&!c.flags.includes('epilogue'+lastCase+'_seen'))c.finish=false;
  c.money=Number.isFinite(c.money)?c.money:0;c.side=isJob(c.side)?c.side:null;
  return c;
 }catch{return}
}
// What to do now: the side job that is followed, otherwise the case. Nothing comes before the end of a case.
export function nextStep(s,lang='de'){
 const main=mainStep(s,lang);if(main.target==='finish')return main;
 return sideStep(s,lang)||(s.finish||leisure(s))&&idleStep(s,lang)||main;
}
// The guided order. Every step can be done earlier or skipped, except where the
// original case asks for proof.
export function mainStep(s,lang='de'){
 const t=(de,en)=>choose(lang,de,en),have=k=>has(s,k),done=k=>s.flags.includes(k),go=(target,text,hint)=>({target,text,hint});
 if(s.finish)return go(null,t('Erkunde Kettlegate','Explore Kettlegate'),t('Alle Fälle sind abgeschlossen.','All cases are closed.'));
 if(!done('briefed_01'))return go('marlowe',t('Sprich mit Marlowe','Talk to Marlowe'),t('Sie wartet im Büro hinten rechts.','Her desk is at the back on the right.'));
 for(const [n,step] of [[9,ninthStep],[7,seventhStep],[6,sixthStep],[5,fifthStep],[4,fourthStep],[3,thirdStep]])if(done('briefed_0'+n))return done('chapter_0'+n)?step(s,lang):go('finish','','');
 if(done('case_01_closed')){
  if(done('briefed_02'))return done('chapter_02')?secondStep(s,lang):go('finish','','');
  if(s.map==='ashgrove')return go('exit',t('Kehr ins Revier zurück','Return to the station'),t('Inspektorin Marlowe erwartet deinen Bericht. Die Stadtkarte öffnest du am Westende der Straße.','Inspector Marlowe expects your report. Open the city map at the west end of the street.'));
  return go('marlowe',t('Berichte Marlowe','Report to Marlowe'),t('Sie wartet im Büro hinten rechts.','Her desk is at the back on the right.'));
 }
 if(s.map==='revier')return go('exit',t('Reise zur Ashgrove Lane','Travel to Ashgrove Lane'),t('Verlass das Revier durch die große Doppeltür.','Leave the station through the double doors.'));
 if(!have('testimony_humming'))return go('greta',t('Befrage Greta','Question Greta'),t('Die Blumenfrau steht links vor ihrem Laden.','The flower seller is outside her shop on the left.'));
 if(!have('frosted_lamp'))return go('lamp_bridge',t('Untersuche die erloschene Laterne','Inspect the unlit lamp'),t('An der Brücke schimmert das Glas bläulich.','Look for blue glass at the corner of the bridge.'));
 if(!have('wax_seal'))return go('seal',t('Prüfe die Brücke mit Geistsicht','Use Spirit Sight at the bridge'),t('Drück Q und sieh auf das Pflaster vor der Brücke.','Press Q and look at the paving just before the bridge.'));
 if(!linked(s,'unnatural_cold'))return go('book',t('Verbinde zwei Fakten','Connect two facts'),t('Öffne mit J das Notizbuch. Was geschah in der Nacht mit dem Licht und am Kanal?','Open the notebook with J. What happened to the light and at the canal that night?'));
 const greta=!have('chapel_choir')?t('Zeig Greta das Siegel','Show Greta the seal'):!have('greta_grey_woman')?t('Frag nach Elias’ Besuch','Ask about Elias’s visitor'):!have('greta_frost')?t('Befrage Greta zur Laterne','Ask Greta about the lamp'):
  !s.quests.pickpocket?t('Frag Greta, was sie bedrückt','Ask Greta what is troubling her'):!s.quests.fog_hound?t('Frag Greta nach dem Heulen am Kanal','Ask Greta about the howling'):null;
 if(greta)return go('greta',greta,t('Frag nach dem Zeichen, nach Besuchern, nach der Laterne und nach dem Heulen.','Ask about the symbol, any visitors, the lamp and the howling.'));
 if(!linked(s,'vey_sigil'))return go('book',t('Ordne die Spur des Siegels ein','Follow the seal’s lead'),t('Wessen Name fiel im Gespräch über das Siegel? Schau in dein Notizbuch.','Whose name came up when you showed the seal? Check the notebook.'));
 if(!done('kit_resolved')&&(!have('kit_heard')||!have('kit_saw')||!done('hound_lore')&&!done('hound_defeated')))return go('kit',t('Finde den Jungen im großen Mantel','Find the boy in the big coat'),t('Kit treibt sich am Ostende herum. Frag, was er gehört und gesehen hat und was er über das Ding am Kanal weiß.','Kit hangs around the east end. Ask what he heard and saw, and what he knows about the thing at the canal.'));
 if(!done('hound_defeated'))return go('hound',t('Stell dich dem Nebelhund','Face the fog hound'),t('Er lauert am Ostende der Straße, hinter der Absperrung.','It lurks at the east end of the street, beyond the barrier.'));
 for(const [id,clue,de,en,hint,help] of [
  ['scratches','wall_scratches','Such am Südufer nach Spuren','Search the south bank','Geh über die Brücke. Am Geländer rechts ist etwas zu sehen.','Cross the bridge. Look at the railing on the right.'],
  ['pole','dropped_pole','Untersuche die Anzünderstange','Examine the lighter’s pole','Sie liegt am Südufer, links von der Brücke.','It lies on the south bank, left of the bridge.'],
  ['prints','footprints','Folge der Spur mit Geistsicht','Follow the trail with Spirit Sight','Drück Q am Südende der Brücke.','Press Q at the south end of the bridge.'],
  ['coat','wet_coat','Untersuche den Mantel am Pfandhaus','Examine the coat at the pawnshop','Er hängt neben der Tür des Pfandhauses.','It hangs beside the pawnshop door.']])if(!have(clue)&&!linked(s,'elias_alive'))return go(id,t(de,en),t(hint,help));
 if(!linked(s,'elias_alive'))return go('book',t('Was wurde aus Elias?','What became of Elias?'),t('Verbinde im Notizbuch, wie Elias aus dem Kanal kam und wohin er ging.','In the notebook, connect how Elias left the canal and where he went.'));
 if(!have('pawn_ledger')||!have('elias_hidden'))return go('halloway',t('Stell Halloway zur Rede','Confront Halloway'),t('Der Pfandleiher steht vor seiner Tür. Halt ihm die Spuren vor.','The pawnbroker stands at his door. Tell him about the trail.'));
 return go('price',t('Nenne Constable Price deine Lösung','Give Constable Price your solution'),t('Er steht am Westende des Südufers. Du hast genug Beweise.','He is at the west end of the south bank. You have enough evidence.'));
}
