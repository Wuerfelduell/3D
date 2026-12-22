// What case 5 takes from the original. import.mjs reads one such list per case,
// so cases never edit the same lines. Nothing in the original is changed.
const active={requires_quests_active:['case_05']};
// The end of the last case doesn't send you to a next one.
const end=/\n\n\(Ende von Fall 5\.[^)]*\)$/;
export default {
 // src/data/<file>.json: clues, facts, deductions, endings. story() may leave parts out.
 file:'case_05',story:c=>c,
 // src/data/dialogues/<name>.json
 dialogues:['fall5','nordtor'],
 // Person -> the nodes that are used. More nodes for someone who is there already are fine.
 include:{
  marlowe:'brief_05 accuse5 showdown5 unsure5 early5 early5_go end_rust epilogue5 epilogue5_early epilogue5_fled epilogue5_bad',
  brannock:'start rost lady hour trade',oda_vey:'start face lilian',lilian_echo:'start promise',nachtwaechter:'start night calm',waescherin:'start robes work',
  kaminkehrer:'start slag luck',kind_streuner:'start face home',kuenstler:'start fog sell',glocke5:'start lilian perfect smash',
  // The three at the North Gate and the observatory who know about bells. They stand where case 4 puts them.
  hettie:'start flaw',ezra:'start hum',starling:'start flaw'
 },
 // Names and roles, before the people above are picked: more or renamed people.
 people(npcs){
  npcs.glocke5={name:'Die Glocke',role:'Resonanzkammer unter der Gießerei'};
  for(const [who,id] of [['hettie','uhrmacherin'],['ezra','turmwaechter'],['starling','astronom']])npcs[who]??=npcs[id];
 },
 // Changes to the talks, before nodes are picked.
 talks(raw){
  // There is no money here, so Nan tells it for nothing.
  for(const n of Object.values(raw.kind_streuner.nodes)){delete n.takes_money;for(const c of n.choices||[])delete c.requires_money}
  for(const n of Object.values(raw.marlowe.nodes))if(end.test(n.text))n.text=n.text.replace(end,'');
 },
 quests:'case_05',encounters:'chorwaechter stimmenfresser bronzeengel miriam',items:'stimmgabel_silber giessform veys_tagebuch chorliste lilians_spieluhr glockenzunge',
 // Map -> the things on it that are used. A new map needs positions in plans5.js, or in moved5 for the lane.
 spots:{ashgrove:'vey_door',giesserei:'exit mould ledger tin guard kammer',haus_vey:'vey_out diary choir_list echo toys eater',resonanzkammer:'up angel miriam bell'},
 // Person with other lines in this place -> the figure that is shown.
 aside:{},
 // Changes to one map, before people and things are picked.
 place(id,map){
  const named={haus_vey:{out:'vey_out',list:'choir_list',box:'toys'},resonanzkammer:{vey:'miriam'}}[id]||{};
  for(const o of map.interactables){o.id=named[o.id]||o.id;if(['lilian_echo','glocke5'].includes(o.dialogue))o.talk=true}
  // The painter and the street child have their own squares in the original. Here they stand on the way.
  if(id==='ashgrove')map.npcs.push({id:'kuenstler',tile:[0,0],facing:'down',visible_if:active});
  if(id==='docks')map.npcs.push({id:'kind_streuner',tile:[0,0],facing:'left',visible_if:active});
 },
 // Translations that the original does not have.
 english:{
  'Miriam Vey sitzt in der tiefsten Zelle, die wir haben, und Fenwick hat Kreide auf jede Wand gezeichnet. Sie spricht kein Wort. Nur nachts summt sie ein Wiegenlied.\n\nDie sieben Frauen sind zu Hause. Sie singen wieder, sagt man in Ashgrove. Gute Arbeit, Ermittler.':
   'Miriam Vey sits in the deepest cell we have, and Fenwick has drawn chalk on every wall. She doesn’t say a word. Only at night does she hum a lullaby.\n\nThe seven women are home. They sing again, they say in Ashgrove. Good work, investigator.',
  'Price hat Haus um Haus durchsucht. Schleier, Silber, Noten, aber keine Vey. Und in der Neumondnacht hat die Glocke unter der Stadt geschlagen. Die sieben Frauen sind nicht zurückgekommen.\n\nIrgendwann sehen wir Vey wieder. Ich hoffe, wir erkennen sie dann.':
   'Price searched house after house. Veils, silver, sheet music, but no Vey. And on the night of the new moon the bell rang beneath the city. The seven women have not come back.\n\nSomeday we’ll see Vey again. I hope we’ll recognise her then.',
  'Die Glocke ist zerbrochen. Fünf der Frauen sind wieder da, aber stumm, zwei fehlen noch. Und Vey ist durch den Kanal entkommen, mit einem neuen Gesicht, nehme ich an.\n\nIrgendwann sehen wir sie wieder. Ich hoffe, wir erkennen sie dann.':
   'The bell is broken. Five of the women are back, but mute; two are still missing. And Vey escaped through the canal, with a new face, I assume.\n\nSomeday we’ll see her again. I hope we’ll recognise her then.',
  'Price hat acht Rostbrüder eingesperrt. Und in der Neumondnacht hat die Glocke unter der Stadt geschlagen. Jeder in Ashgrove hat sie gehört.\n\nSeitdem stehen in den Fenstern Kinder, die keiner kennt. Sie winken.':
   'Price locked up eight Rust Brothers. And on the night of the new moon the bell beneath the city struck. Everyone in Ashgrove heard it.\n\nSince then children nobody knows stand in the windows. They wave.'
 }
};
