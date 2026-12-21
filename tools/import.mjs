// One-way extraction of the opening from the owner's checkout. Running the game
// and rebuilding the HTML use only the files in this project.
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
const root=path.resolve(process.argv[2]||'../PU-main');
const load=p=>fs.readFileSync(path.join(root,p),'utf8').replace(/^\uFEFF/,'');
const read=p=>JSON.parse(load('src/data/'+p+'.json'));
const pick=(all,names)=>Object.fromEntries(names.split(' ').map(k=>{
  if(!all[k])throw Error('Missing opening record '+k);
  return [k,structuredClone(all[k])];
}));
const {start,ranks,npcs}=read('campaign');
delete start.intro;
const opening=read('case_01');
const story={
 clues:pick(opening.clues,'frosted_lamp greta_frost testimony_humming wax_seal chapel_choir greta_grey_woman'),
 facts:pick(opening.facts,'lamp_frozen lullaby seal_at_bridge vey_key'),
 deductions:opening.deductions.filter(d=>d.id==='unnatural_cold'||d.id==='vey_sigil')
};
const include={
 marlowe:'brief_01 about_honor hub standing advice',
 pimm:'start rules',
 holt:'start honor tip training_pfade training_go_fall training_ausgang training_ausgang_nein training_nach_fall training_nach_fall2',
 rook:'start',barnaby:'start',
 greta:'start night lullaby frost grey key symbol erzaehlt',
 pip:'start'
};
const np=pick(npcs,Object.keys(include).join(' '));
const raw={...read('dialogues/revier'),...read('dialogues/ashgrove')};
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
const quests=pick(read('quests'),'arrival case_01');
const encounters=pick(read('encounters'),'holt_training');
const items=pick(read('items'),'spazierstock verband');
const maps={};
const spots={revier:'exit rules medkit cot',ashgrove:'exit lamp_bridge seal'};
for(const [id,keys] of Object.entries(spots)){
 const m=read('maps/'+id);
 m.npcs=m.npcs.filter(n=>np[n.id]&&!n.dialogue);
 m.interactables=m.interactables.filter(o=>keys.split(' ').includes(o.id));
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
en['Jetzt ernst']='For real this time';
const missing=[...strings].filter(s=>!en[s]&&s.includes(' ')&&s.length>4);
fs.copyFileSync(path.join(root,'public/sprites/ui/D_09_stadtkarte_gross.png'),'data/Kettlegate.png');
console.log('Extracted',Object.keys(db.clues).length,'clues,',Object.values(dialogues).reduce((a,d)=>a+Object.keys(d.nodes).length,0),'dialogue nodes,',Object.keys(en).length,'translations. Missing:',missing.length);
fs.writeFileSync('data/case.json',JSON.stringify(db,null,2)+'\n');
fs.writeFileSync('data/en.json',JSON.stringify(en,null,2)+'\n');
fs.writeFileSync('qa/language-gaps.json',JSON.stringify(missing,null,2)+'\n');
