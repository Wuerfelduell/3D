import db from '../data/case.json' with {type:'json'};
import translations from '../data/en.json' with {type:'json'};
export {db};
export function tr(lang,value){return lang==='en'?(translations[value]||value):value}
export const choose=(lang,de,en)=>lang==='en'?en:de;
export function newCase(){
 return {version:2,map:'revier',stage:'intro',location:[20.8,7.8],yaw:2.08,flags:['einstieg_fall'],clues:[],links:[],seen:{},hp:40,nerves:100,honor:15,items:{...db.start.items},seconds:0,finish:false};
}
export function flag(s,key){if(!s.flags.includes(key))s.flags.push(key)}
export const has=(s,key)=>s.clues.includes(key);
export function sources(s,id){return s.clues.filter(k=>db.clues[k]?.fact===id)}
export const facts=s=>[...new Set(s.clues.map(k=>db.clues[k].fact))];
export function evidence(s,id){
 if(!db.clues[id]||has(s,id))return false;
 s.clues.push(id);return true;
}
export function link(s,a,b){
 if(!sources(s,a).length||!sources(s,b).length||a===b)return null;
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
export function meets(s,v){
 if(!v)return true;
 return (!v.requires_flags||v.requires_flags.every(x=>s.flags.includes(x)))&&
 (!v.hide_if_flags||!v.hide_if_flags.some(x=>s.flags.includes(x)))&&
 (!v.requires_clues||v.requires_clues.every(x=>has(s,x)))&&
 (!v.hide_if_clues||!v.hide_if_clues.some(x=>has(s,x)))&&
 (!v.requires_honor||s.honor>=v.requires_honor);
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
 // Greta's side story about her stolen till is outside the opening.
 if(id!=='greta'||key!=='start'){
  let match=node.texte?.find(t=>meets(s,t)&&(t.frueher==null||past===t.frueher)&&(t.erneut==null||again===t.erneut));
  if(match)text=match.text;
 }
 previous.push(ref);s.seen[ref]=true;
 for(const f of node.sets_flags||[])flag(s,f);
 const found=(node.gives_clues||[]).filter(k=>evidence(s,k));
 for(const [item,n] of Object.entries(node.gives_items||{}))s.items[item]=(s.items[item]||0)+n;
 const choices=(node.choices||[]).filter(o=>meets(s,o));
 return {id,key,ref,node,choices,found,text};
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
  if(c?.version!==2||!['ashgrove','revier'].includes(c.map)||!Array.isArray(c.location)||c.location.length!==2||!c.location.every(Number.isFinite)||!Number.isFinite(c.yaw))return;
  if(!['intro','brief','free','training','after'].includes(c.stage)||!Array.isArray(c.flags)||!c.clues.every(x=>db.clues[x])||!c.links.every(x=>db.deductions.some(d=>d.id===x))||!Number.isFinite(c.seconds)||!c.items||!c.seen)return;
  return c;
 }catch{return}
}
export function nextStep(s,lang='de'){
 const t=(de,en)=>choose(lang,de,en),have=k=>has(s,k);
 if(s.finish)return {target:null,text:t('Erkunde Ashgrove Lane','Explore Ashgrove Lane'),hint:t('Die ersten Spuren sind gesichert.','The first leads are on file.')};
 if(!s.flags.includes('briefed_01'))return {target:'marlowe',text:t('Sprich mit Marlowe','Talk to Marlowe'),hint:t('Sie wartet im Büro hinten rechts.','Her desk is at the back on the right.')};
 if(s.map==='revier')return {target:'exit',text:t('Reise zur Ashgrove Lane','Travel to Ashgrove Lane'),hint:t('Verlass das Revier durch die große Doppeltür.','Leave the station through the double doors.')};
 if(!have('testimony_humming'))return {target:'greta',text:t('Befrage Greta','Question Greta'),hint:t('Die Blumenfrau steht links vor ihrem Laden.','The flower seller is outside her shop on the left.')};
 if(!have('frosted_lamp'))return {target:'lamp_bridge',text:t('Untersuche die erloschene Laterne','Inspect the unlit lamp'),hint:t('An der Brücke schimmert das Glas bläulich.','Look for blue glass at the corner of the bridge.')};
 if(!have('wax_seal'))return {target:'seal',text:t('Prüfe die Brücke mit Geistsicht','Use Spirit Sight at the bridge'),hint:t('Drück Q und sieh auf das Pflaster vor der Brücke.','Press Q and look at the paving just before the bridge.')};
 if(!s.links.includes('unnatural_cold'))return {target:'book',text:t('Verbinde zwei Fakten','Connect two facts'),hint:t('Öffne mit J das Notizbuch. Was geschah in der Nacht mit dem Licht und am Kanal?','Open the notebook with J. What happened to the light and at the canal that night?')};
 if(!have('chapel_choir')||!have('greta_grey_woman')||!have('greta_frost')){
  const what=!have('chapel_choir')?t('Zeig Greta das Siegel','Show the seal to Greta'):!have('greta_grey_woman')?t('Frag nach Elias’ Besuch','Ask about Elias’s visitor'):t('Befrage Greta zur Laterne','Ask Greta about the lamp');
  return {target:'greta',text:what,hint:t('Frag nach dem Zeichen, nach Besuchern und nach der Laterne.','Ask about the symbol, any visitors and the lamp.')};
 }
 if(!s.links.includes('vey_sigil'))return {target:'book',text:t('Ordne die Spur des Siegels ein','Follow the seal’s lead'),hint:t('Wessen Name fiel im Gespräch über das Siegel? Schau in dein Notizbuch.','Whose name came up when you showed the seal? Check the notebook.')};
 return {target:'finish',text:t('Die ersten Spuren','The first leads'),hint:''};
}
