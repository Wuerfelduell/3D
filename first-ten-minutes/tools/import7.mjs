// What case 7 takes from the original, together with case 8: neither can be
// solved without the other. import.mjs reads one such list per case, see
// import5.mjs for what it may hold. Nothing in the original is changed.
const end=/\n\n\(Ende von Fall 7 und 8\.[^)]*\)$/;
// In 3D there are no two files side by side: whatever was open for a running
// case stays open once its first talk is over.
const loose=o=>{
 for(const v of [o,o?.visible_if])if(v&&typeof v==='object')for(const k of ['requires_quests_active','requires_any_quests_active','requires_quests_done'])if(v[k]?.some(q=>/^case_0[78]$/.test(q))){
  const all=v[k];delete v[k];v.requires_flags=[...new Set([...(v.requires_flags||[]),k==='requires_quests_done'?all[0]+'_closed':all.includes('case_07')?'briefed_07':'briefed_08'])];
 }
};
const eighth=c=>{
 // One notebook for both. Only the endings keep their number, so that one case can end before the other.
 for(const f of [...Object.values(c.facts),...c.deductions])f.case='case_07';return c;
};
const nan='Marlowe wirft dir eine Akte zu. „Josiah Thorne, Bankier, Kontor am Altmarkt. Heute Morgen tot aufgefunden. Ertrunken.“\n\nSie wartet, bis du aufsiehst. „Im Sessel. In einem verriegelten Raum. Mit trockenen Kleidern. Price will den Neffen hängen sehen, der erbt alles.\n\nAch, und die kleine Kettle vom Hafen hat zweimal nach dir gefragt. Irgendwas mit Waisenkindern. Ich habe ihr gesagt, du hast zu tun.“';
const reminder='Marlowe sieht nicht von der Akte auf. „Thorne ist abgeheftet. Und du stehst hier herum.\n\nDie kleine Kettle vom Hafen hat heute wieder nach dir gefragt. Zum dritten Mal. Waisenkinder, die nachts herumlaufen, ein Junge, der fehlt. Ich habe keinen Constable dafür übrig, und Price lacht sie aus.\n\nGeh zum Hafen und hör dir an, was sie zu sagen hat. Von mir bekommst du den nächsten Fall erst, wenn das erledigt ist.“';
const marble='Zwischen den Kohlen liegt eine Murmel aus grünem Glas, wie Kinder sie in der Tasche tragen. Jemand hat mit einer Nadel ein B hineingeritzt.';
export default {
 file:['case_07','case_08'],story:eighth,
 dialogues:['fall78'],
 include:{
  marlowe:'brief_07 accuse7 unsure7 wren7 wren7_go end_heir accuse78 unsure78 early78 early78_go end_piper showdown78 epilogue78 epilogue7_bad epilogue8_bad nan_reminder',
  finch:'start found coal enemies',erbe:'start inherit plans vetter vetter_tot',matrose:'start alibi weed',sufragette:'start protest leaflet',
  gouvernante:'start piper tea thorne',molly:'start walk tea pip',rattenfaenger:'start home canal thread',nan_brigid:'start brief8 brief8b brigid home',webstuhl8:'start perfect burn'
 },
 people(npcs){
  // Nan waits at the docks again, on the crate where you met her in case 5.
  npcs.nan_brigid=npcs.kind_streuner;npcs.webstuhl8={name:'Der Webstuhl',role:'Keller unter St. Brigid'};
 },
 talks(raw){
  raw.nan_brigid=structuredClone(raw.kind_streuner);
  for(const id of ['finch','erbe','matrose','sufragette','gouvernante','molly','rattenfaenger','nan_brigid'])for(const n of Object.values(raw[id].nodes))for(const c of n.choices||[])loose(c);
  const m=raw.marlowe.nodes;for(const c of m.wren7.choices)loose(c);
  for(const n of Object.values(m)){if(n.text)n.text=n.text.replace(end,'');for(const t of n.texte||[])t.text=t.text.replace(end,'')}
  m.brief_07.text=nan;m.brief_07.sets_flags.push('travel_kontor_thorne');m.nan_reminder.text=reminder;
  // Her dress here is the one from her portrait.
  const wren=raw.gouvernante.nodes.start;for(const t of [wren,...wren.texte||[]])if(t.text)t.text=t.text.replace('Eine Frau in Grau,','Eine Frau in dunklem Violett,');
  // One last word from her closes the chapter.
  for(const k of ['epilogue78','epilogue8_bad'])m[k].sets_flags.push('epilogue7_seen');
  // Whoever has looked at the glass has it along for Hale.
  const weed=raw.matrose.nodes.start.choices.find(c=>c.next==='weed');delete weed.requires_items;weed.requires_clues=['water_glass'];
  // Edmund is asked about his cousin once.
  for(const k of ['vetter','vetter_tot']){raw.erbe.nodes[k].sets_flags=['edmund_cousin'];const c=raw.erbe.nodes.start.choices.find(c=>c.next===k);delete c.hide_if_gesehen;c.hide_if_flags=['edmund_cousin']}
 },
 quests:'case_07 case_08',encounters:'ertrunkener traumfaden miss_wren',items:'kinder_murmel traumspule silberschere',
 spots:{ashgrove:'brigid_door',kontor_thorne:'exit thorne_desk thorne_letter chute marble drowned',waisenhaus:'brigid_out tea_tin gowns benji_bed dream_threads cellar_door',traumkeller:'loom_up weave wren loom'},
 aside:{},
 place(id,map){
  const named={kontor_thorne:{out:'exit',desk:'thorne_desk',letter:'thorne_letter'},waisenhaus:{out:'brigid_out',tea:'tea_tin',benjibed:'benji_bed',threads:'dream_threads',keller:'cellar_door'},traumkeller:{up:'loom_up',threads:'weave'}}[id];
  if(named)for(const o of map.interactables){
   o.id=named[o.id]||o.id;if(o.clue){delete o.visible_if;delete o.effects}
   if(o.id==='exit'){o.kind='travel';o.prompt='Stadtkarte öffnen';delete o.to}
   if(o.id==='marble'){o.text=marble;loose(o)}
   if(o.id==='drowned')loose(o);
   if(o.dialogue==='webstuhl8')o.talk=true;
  }
  if(id==='waisenhaus'){map.npcs.find(n=>n.id==='molly').visible_if={requires_flags:['briefed_08']};map.npcs.find(n=>n.id==='gouvernante').visible_if.hide_if_flags=['case_78_showdown','wren_arrested']}
  // Clara stands where the children live, not at the old market, which has no place here.
  if(id==='ashgrove')map.npcs.push({id:'sufragette',tile:[0,0],facing:'left',visible_if:{requires_flags:['briefed_07'],hide_if_flags:['case_08_closed']}});
  if(id==='ashgrove')Object.assign(map.npcs.find(n=>n.id==='rattenfaenger').visible_if,{hide_if_flags:['piper_arrested']});
  if(id==='docks')map.npcs.push({id:'nan_brigid',figure:'kind_streuner',tile:[0,0],facing:'left',visible_if:{requires_flags:['briefed_07'],hide_if_flags:['case_08_closed']}});
 },
 english:{
  [nan]:'Marlowe tosses you a file. “Josiah Thorne, banker, counting house at the Old Market. Found dead this morning. Drowned.”\n\nShe waits until you look up. “In his armchair. In a bolted room. With dry clothes. Price wants to see the nephew hang, he inherits everything.\n\nOh, and little Kettle from the docks asked for you twice. Something about orphans. I told her you’re busy.”',
  [reminder]:'Marlowe doesn’t look up from the file. “Thorne is filed away. And you’re standing around here.\n\nLittle Kettle from the docks asked for you again today. For the third time. Orphans walking about at night, a boy who’s missing. I have no constable to spare for it, and Price laughs at her.\n\nGo to the docks and hear what she has to say. You’ll only get the next case from me once that’s done.”',
  [marble]:'Among the coals lies a marble of green glass, the kind children carry in their pockets. Someone has scratched a B into it with a needle.',
  'Eine Frau in dunklem Violett, das Haar straff gescheitelt, faltet Wäsche mit scharfen Kanten. Ihre Stimme ist leise und angenehm. „Imogen Wren. Ich leite St. Brigid. Die Kinder schlafen, bitte sprich leise.“':
   'A woman in dark violet, hair tightly parted, folds laundry with sharp creases. Her voice is soft and pleasant. “Imogen Wren. I run St. Brigid. The children are asleep, please speak quietly.”',
  'Zwei Akten, ein Deckel. So etwas hatte ich in zwanzig Jahren nicht. Price hat gefragt, wie du darauf gekommen bist. Ich habe gesagt: Er liest die Akten, die nicht zusammengehören.\n\nMiss Wren summt in ihrer Zelle. Fenwick lässt keine Tasse Tee in ihre Nähe.':
   'Two files, one cover. I haven’t had anything like that in twenty years. Price asked how you came up with it. I said: he reads the files that don’t belong together.\n\nMiss Wren hums in her cell. Fenwick won’t let a cup of tea near her.',
  'Miss Wren summt in ihrer Zelle. Fenwick lässt keine Tasse Tee in ihre Nähe.\n\nEdmund Thorne habe ich heute Morgen freigelassen, mit einer Entschuldigung des Reviers. Er hat sie nicht angenommen, und ich kann es ihm nicht verdenken. Seine drei Zeugen aus dem Ankerhof hatten recht.':
   'Miss Wren hums in her cell. Fenwick won’t let a cup of tea near her.\n\nI released Edmund Thorne this morning, with the station’s apology. He didn’t accept it, and I can’t blame him. His three witnesses from Anchor Yard were right.'
 }
};
