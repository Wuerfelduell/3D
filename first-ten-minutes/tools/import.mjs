// One-way extraction of the opening from the owner's checkout. Running the game
// and rebuilding the HTML use only the files in this project.
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL,fileURLToPath} from 'node:url';
const root=path.resolve(process.argv[2]||'../../nebelakten');
process.chdir(fileURLToPath(new URL('..',import.meta.url)));
const load=p=>fs.readFileSync(path.join(root,p),'utf8').replace(/^\uFEFF/,'');
const read=p=>JSON.parse(load('src/data/'+p+'.json'));
const pick=(all,names)=>Object.fromEntries(names.split(' ').map(k=>{
  if(!all[k])throw Error('Missing opening record '+k);
  return [k,structuredClone(all[k])];
}));
const {start,ranks,npcs}=read('campaign');
delete start.intro;
const opening=read('case_01');
// The whole first case, without the station's side stories (file 47, the cell).
delete opening.clues.file_47;delete opening.clues.cell_sigil;
delete opening.facts.akte_47;delete opening.facts.cell_eye;
// Case 2 follows complete. Agnes' lines about later cases stay out.
const second=read('case_02');
const story={clues:{...opening.clues,...second.clues},facts:{...opening.facts,...second.facts},deductions:[...opening.deductions,...second.deductions],endings:{...opening.endings,...second.endings}};
const include={
 marlowe:'brief_01 about_honor hub standing advice report_good report_bad brief_02 secret accuse unsure end_runaway end_anselm end_good end_perfect brief_03a brief_03b',
 pimm:'start rules',
 holt:'start honor tip training_pfade training_go_fall training_ausgang training_ausgang_nein training_nach_fall training_nach_fall2',
 rook:'start case2 anselm',barnaby:'start proud moll moll_refuse',
 greta:'start night lullaby frost grey key sober symbol theft thanks after hound hound_done erzaehlt',
 pip:'start',
 kit:'start heard saw bluff caught arrest mercy hound',
 halloway:'start elias ledger_rank prints lie confess',
 price:'start facts korrektur logbook accuse unsure end_drowned end_half end_good after',
 elias:'start memory memory_early',
 ivy:'start night diary med returned after_good after_bad',
 anselm:'start grave box song who crypt accused salt',
 moll:'start blame confess',
 agnes:'start choir',
 hester:'start nowake again',
 kit_ebba:'start done',
 musicbox:'start smash smash_unsure broken'
};
// Kit waits at St. Ebba too, and the music box answers like a person.
npcs.kit_ebba=npcs.kit;npcs.musicbox={name:'Spieldose',role:'Krypta unter St. Ebba'};
const np=pick(npcs,Object.keys(include).join(' '));
const raw={...read('dialogues/revier'),...read('dialogues/ashgrove'),...read('dialogues/ebba')};
// The next case opens with her words. In 3D they close the second one.
for(const k of ['brief_03a','brief_03b']){const n=raw.marlowe.nodes[k];n.choices=n.choices.map(c=>({...c,next:null}));n.start_quests=[];n.sets_flags=['closed_02_talk'];n.finale=true}
for(const n of raw.marlowe.start)if(/^brief_03/.test(n.node))n.hide_if_flags=['closed_02_talk'];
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
const quests=pick(read('quests'),'arrival case_01 fog_hound pickpocket report_01 case_02 medallion case_03');
// Evidence from later cases stays out of these dialogues.
for(const d of Object.values(dialogues))for(const n of Object.values(d.nodes))
 if(n.gives_clues&&!(n.gives_clues=n.gives_clues.filter(k=>story.clues[k])).length)delete n.gives_clues;
const encounters=pick(read('encounters'),'holt_training fog_hound ash_warden');
const items=pick(read('items'),'spazierstock verband tonikum bannsalz');
const maps={};
const spots={revier:'exit rules medkit cot archive_a archive_b',ashgrove:'exit lamp_bridge seal pole scratches bottle prints coat coins hound',
 ebba:'exit grave shovel jacket hymn draft book medallion crypt_door',crypt:'stairs box warden'};
for(const [id,keys] of Object.entries(spots)){
 const m=read('maps/'+id);
 for(const n of m.npcs)if(n.dialogue==='kit_ebba'){n.id='kit_ebba';n.figure='kit';delete n.dialogue}
 for(const o of m.interactables)if(o.dialogue==='musicbox')o.talk=true;
 m.npcs=m.npcs.filter(n=>np[n.id]&&!n.dialogue);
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
en['Jetzt ernst']='For real this time';
const missing=[...strings].filter(s=>!en[s]&&s.includes(' ')&&s.length>4);
fs.copyFileSync(path.join(root,'public/sprites/ui/D_09_stadtkarte_gross.png'),'data/Kettlegate.png');
console.log('Extracted',Object.keys(db.clues).length,'clues,',Object.values(dialogues).reduce((a,d)=>a+Object.keys(d.nodes).length,0),'dialogue nodes,',Object.keys(en).length,'translations. Missing:',missing.length);
fs.writeFileSync('data/case.json',JSON.stringify(db,null,2)+'\n');
fs.writeFileSync('data/en.json',JSON.stringify(en,null,2)+'\n');
fs.writeFileSync('qa/language-gaps.json',JSON.stringify(missing,null,2)+'\n');
