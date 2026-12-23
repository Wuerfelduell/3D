// One-way extraction of the opening from the owner's checkout. Running the game
// and rebuilding the HTML use only the files in this project.
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL,fileURLToPath} from 'node:url';
import four from './import4.mjs';
import five from './import5.mjs';
import six from './import6.mjs';
import seven from './import7.mjs';
import side from './import-side.mjs';
const root=path.resolve(process.argv[2]||'../../nebelakten');
process.chdir(fileURLToPath(new URL('..',import.meta.url)));
const load=p=>fs.readFileSync(path.join(root,p),'utf8').replace(/^\uFEFF/,'');
const read=p=>JSON.parse(load('src/data/'+p+'.json'));
const pick=(all,names)=>Object.fromEntries(names.split(' ').filter(Boolean).map(k=>{
  if(!all[k])throw Error('Missing opening record '+k);
  return [k,structuredClone(all[k])];
}));
const {start,ranks,npcs}=read('campaign');
delete start.intro;
const opening=read('case_01');
// The whole first case, without the story of file 47. The scratched cell comes
// with case 3, where it matters.
delete opening.clues.file_47;delete opening.facts.akte_47;
// Case 2 follows complete. Agnes' lines about later cases stay out.
const second=read('case_02');
// So does case 3, with the side stories of its places: Barnaby and Nate Lowe.
const third=read('case_03');
// Every later case has a file of its own: import4.mjs and so on. See import5.mjs for what it may hold.
const later=[four,five,six,seven,side].filter(x=>x.file);
// The side jobs come from a pack of their own, beside the big files.
for(const x of later)x.load?.(read);
const every=k=>Object.assign(read(k),...later.map(x=>x.more?.[k]));
const files=[opening,second,third,...later.flatMap(x=>[x.file].flat().map(f=>x.story(read(f))))];
const all=k=>Object.assign({},...files.map(f=>f[k]));
const story={clues:all('clues'),facts:all('facts'),deductions:files.flatMap(f=>f.deductions),endings:all('endings')};
const include={
 marlowe:'brief_01 about_honor hub standing advice report_good report_bad brief_02 secret accuse unsure end_runaway end_anselm end_good end_perfect brief_03a brief_03b brief_03_more cell bell barnaby accuse3 unsure3 end_holt raid epilogue3 epilogue3_bad hub_end',
 pimm:'start rules ledger',
 holt:'start honor tip training_pfade training_go_fall training_ausgang training_ausgang_nein training_nach_fall training_nach_fall2 rook rook3 holt_clear barnaby',
 rook:'start case2 anselm case3 case3_holt case3_nights',barnaby:'start proud moll moll_refuse knock why saw',barnaby_free:'start saw',
 greta:'start night lullaby frost grey key sober symbol theft thanks after hound hound_done erzaehlt',
 pip:'start docks',
 kit:'start heard saw bluff caught arrest mercy hound rook',kit_late:'start rook',
 halloway:'start elias ledger_rank prints lie confess oil candles',
 price:'start facts korrektur logbook accuse unsure end_drowned end_half end_good after rook',
 elias:'start memory memory_early',
 ivy:'start night diary med returned after_good after_bad',
 anselm:'start grave box song who crypt accused salt rook candles',
 moll:'start blame confess',
 agnes:'start choir late rook bell',
 hester:'start nowake again',
 kit_ebba:'start done',
 musicbox:'start smash smash_unsure broken',
 hester_awake:'start memory knew',fenwick:'start fibres heal tonic',
 price_docks:'start many bandage',tobias:'start nate seven told done',ghost:'start who rest',
 rook_final:'start confront nate fight beaten',vey:'start accuse bell end_good end_perfect'
};
for(const x of later)for(const [id,names] of Object.entries(x.include))include[id]=include[id]?include[id]+' '+names:names;
// Kit waits at St. Ebba too, and the music box answers like a person.
npcs.kit_ebba=npcs.kit_late=npcs.kit;npcs.musicbox={name:'Spieldose',role:'Krypta unter St. Ebba'};
// The same people in other places have their own lines there.
npcs.barnaby_free=npcs.barnaby;npcs.price_docks=npcs.price;npcs.rook_final=npcs.rook;npcs.vey=npcs.miriam;
npcs.hester_awake={...npcs.hester,role:'Patientin'};npcs.ghost={name:'Nate Lowe',role:'Kalte Stelle am Steg'};
for(const x of later)x.people(npcs);
const np=pick(npcs,Object.keys(include).join(' '));
const raw=Object.assign({},...['revier','ashgrove','ebba','hafen',...later.flatMap(x=>x.dialogues)].map(f=>read('dialogues/'+f)));
raw.kit_late=structuredClone(raw.kit);
// The next case opens with her words. In 3D they also close the second one.
for(const k of ['brief_03a','brief_03b'])raw.marlowe.nodes[k].sets_flags.push('closed_02_talk');
raw.marlowe.nodes.brief_03a.sets_flags.push('hester_awake');
// Her last words on case 3 are said once, then she has the next file.
for(const n of raw.marlowe.start)if(/^epilogue3/.test(n.node))n.hide_if_flags=['epilogue3_seen'];
// The cell only starts to matter once a policeman is under suspicion.
for(const n of [raw.barnaby.nodes.start,raw.barnaby.nodes.proud])for(const c of n.choices)if(['knock','why'].includes(c.next))c.requires_flags=['briefed_03'];
for(const x of later)x.talks(raw);
const dialogues={};
for(const [id,names] of Object.entries(include)){
 const d=raw[id],nodes=pick(d.nodes,names);
 const filter=n=>Array.isArray(n)?n.filter(a=>nodes[a.node]):n;
 for(const [key,n] of Object.entries(nodes)){
  if(n.choices) n.choices=n.choices.filter(c=>{
   if(c.next==null)return true;
   if(!Array.isArray(c.next))return !!nodes[c.next];
   c.next=filter(c.next);return c.next.length>0;
  });
 }
 dialogues[id]={start:filter(d.start),nodes};
}
const quests=pick(every('quests'),('arrival case_01 fog_hound pickpocket report_01 case_02 medallion case_03 barnaby_case cell_knock drowned '+later.map(x=>x.quests).join(' ')).trim());
// Evidence from later cases stays out of these dialogues.
for(const d of Object.values(dialogues))for(const n of Object.values(d.nodes))
 if(n.gives_clues&&!(n.gives_clues=n.gives_clues.filter(k=>story.clues[k])).length)delete n.gives_clues;
const encounters=pick(every('encounters'),('holt_training fog_hound ash_warden choir_zealots rook_fight '+later.map(x=>x.encounters).join(' ')).trim());
// Holt's lesson is the sparring here.
encounters.choir_zealots.weak_if={requires_flags:['training_done']};
for(const x of later)x.spoils?.(encounters);
const items=pick(every('items'),('spazierstock verband tonikum bannsalz glocke '+later.map(x=>x.items).join(' ')).trim());
const maps={};
const spots={revier:'exit rules medkit cot archive_a archive_b cell_sigil boots roster holt_desk locker',ashgrove:'exit lamp_bridge seal pole scratches bottle prints coat coins hound',
 ebba:'exit grave shovel jacket hymn draft book medallion crypt_door bell',crypt:'stairs box warden',
 docks:'exit door7 coldspot crane_note',warehouse:'out zealots hymns'};
for(const x of later)for(const [id,keys] of Object.entries(x.spots))spots[id]=spots[id]?spots[id]+' '+keys:keys;
// Who appears under another name because they say something else there, and as which figure.
const aside={kit_ebba:'kit',barnaby_free:'barnaby',hester_awake:'hester_bed',price_docks:'price_lamp',rook_final:'rook_bare',vey:'miriam',...Object.assign({},...later.map(x=>x.aside))};
for(const [id,keys] of Object.entries(spots)){
 const m=read('maps/'+id);
 m.npcs??=[];for(const n of m.npcs)if(n.id==='miriam')n.dialogue='vey';
 for(const n of m.npcs)if(aside[n.dialogue]){n.id=n.dialogue;n.figure=aside[n.dialogue];delete n.dialogue}
 for(const o of m.interactables)if(['musicbox','ghost'].includes(o.dialogue))o.talk=true;
 if(id==='ashgrove')m.npcs.push({...m.npcs.find(n=>n.id==='kit'),id:'kit_late',figure:'kit',visible_if:{requires_flags:['briefed_03','kit_informant']}});
 // While Hester lies in the infirmary the cot is hers.
 for(const o of m.interactables)if(o.id==='cot')o.visible_if={hide_if_flags:['hester_awake']};
  // The scratched eye belongs to the third case here, and a locked door needs a name.
  else if(o.id==='cell_sigil')o.visible_if={requires_flags:['briefed_03']};else if(o.id==='door7')o.title='Lagerhaus 7';
 for(const x of later)x.place(id,m);
 m.npcs=(m.npcs||[]).filter(n=>np[n.id]&&!n.dialogue);
 m.interactables=m.interactables.filter(o=>keys.split(' ').includes(o.id));
 for(const o of m.interactables)if(o.talk)o.id=o.dialogue;
 maps[id]=m;
}
const core=p=>import(pathToFileURL(path.join(root,'src/core/'+p+'.js')));
const {GRAD_WERTE:levels,GRAD_NAMEN:levelNames}=await core('Schwierigkeit');
const {LEHR_SCHRITTE}=await core('Lehrstunde');
const lessons=LEHR_SCHRITTE.map(({id,title,text})=>({id,title,text}));
const db={start,ranks:ranks.slice(0,4),...story,quests,encounters,items,maps,np,dialogues,levels,levelNames,lessons};
const strings=new Set();
function traverse(o){
 if(typeof o==='string' && (o.includes(' ')||/[A-ZÄÖÜ]/.test(o[0])))strings.add(o);
 if(o&&typeof o==='object')Object.values(o).forEach(traverse);
}
traverse(db);
const en={};
const lang=path.join(root,'src/i18n/en');
for(const f of fs.readdirSync(lang).filter(f=>/\.json$/i.test(f))){
 const contents=load('src/i18n/en/'+f);
 if(![...strings].some(s=>s.length>=5&&contents.includes(JSON.stringify(s))))continue;
 for(const [k,v] of Object.entries(JSON.parse(contents))){
  if(strings.has(k)&&typeof v==='string'&&v) en[k]=v;
 }
}
en[start.intro_fall]="You're new in town, a private investigator hired by the Kettlegate police when the constables run out of answers. Lately, that's been happening a lot.\n\nNo one here trusts you yet. Your standing with the police determines which files you can read and who will talk to you. Inspector Marlowe asked for you on a former colleague's recommendation. The rest of the station thinks you're a fraud.\n\nInspector Marlowe is waiting in her office at the back on the right. A lamplighter disappeared last night.";
en['Die Laternen brennen wieder. Fast. Und Elias lebt. Er liegt im Hinterzimmer vom Revier und schimpft über das Bett.\n\nGreta drückt dir die Hand, fester, als du gedacht hättest. „Danke. Für meinen Bruder.“']="The lamps are burning again. Almost. And Elias is alive. He's in the station's back room, complaining about the bed.\n\nGreta squeezes your hand, harder than you expected. “Thank you. For my brother.”";
for(const x of later)Object.assign(en,x.english);
en['Jetzt ernst']='For real this time';en['Nate Lowe']='Nate Lowe';
const missing=[...strings].filter(s=>!en[s]&&s.includes(' ')&&s.length>4);
fs.copyFileSync(path.join(root,'public/sprites/ui/D_09_stadtkarte_gross.png'),'data/Kettlegate.png');
console.log('Extracted',Object.keys(db.clues).length,'clues,',Object.values(dialogues).reduce((a,d)=>a+Object.keys(d.nodes).length,0),'dialogue nodes,',Object.keys(en).length,'translations. Missing:',missing.length);
fs.writeFileSync('data/case.json',JSON.stringify(db,null,2)+'\n');
fs.writeFileSync('data/en.json',JSON.stringify(en,null,2)+'\n');
fs.writeFileSync('qa/language-gaps.json',JSON.stringify(missing,null,2)+'\n');
