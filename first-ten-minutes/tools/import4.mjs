// What case 4 takes from the original. import.mjs reads one such list per case,
// so cases never edit the same lines. Nothing in the original is changed.
// Which fight or clue belongs to a side story that is not told here.
const without=['finn_steals','knox_steals','choir_scattered'];
// The original names people and their talks differently, here both share one id.
const same={maskenmacher:'pell',uhrmacherin:'hettie',turmwaechter:'ezra',gaswerker:'mott',astronom:'starling',lehrling:'finn'};
export default {
 file:'case_04',
 // Case 4 without the slaughterhouse, and without finds from other parts of the original.
 story(c){
  for(const k of without)delete c.facts[k];
  for(const [k,v] of Object.entries(c.clues))if(without.includes(v.fact)||['bell_tones','shard_vision','hymnal_list'].includes(k))delete c.clues[k];
  c.deductions=c.deductions.filter(d=>d.id!=='finn_scapegoat');return c;
 },
 dialogues:['nordtor','fundstuecke'],
 include:{marlowe:'brief_04 accuse4 unsure4 end_pell early4 early4_go showdown4 epilogue4 epilogue4_bad',fenwick:'throat',agnes:'felix',
  diva:'start night felix crabb healed',souffleur:'start night vey hum',maskenmacher:'start accused mask return done',uhrmacherin:'start gears pell guard stopped done',
  turmwaechter:'start tones cotton',gaswerker:'start plan valve',astronom:'start stolen glass return done',lehrling:'start mask calm',vials:'start perfect smash',phiole:'start ok'},
 people(npcs){npcs.vials={name:'Regal mit Phiolen',role:'Uhrturm am Nordtor'};npcs.phiole={name:'Stimmphiole',role:'Uhrturm am Nordtor'}},
 talks(raw){
  for(const [id,k] of Object.entries(same))raw[id]=raw[k];
  raw.phiole=raw.inspect_phiole;
  raw.maskenmacher.nodes.return.gives_items={tonikum:1};delete raw.astronom.nodes.return.gives_items;
  // Nothing croaks in the gas main here.
  raw.gaswerker.nodes.start.text='Ein alter Mann mit verbeultem Helm und einer Atemmaske um den Hals hockt neben einem Kanaldeckel. „Runter willst du? In die alten Gaskanäle? Da geht keiner mehr runter.“';
  // The guard's key is in his back, and Hettie says so before anyone meets him.
  for(const n of raw.marlowe.start)if(/^epilogue4/.test(n.node))n.hide_if_flags=['epilogue4_seen'];
 },
 quests:'case_04 clockwork starglass masked_thief',encounters:'felix_fight gasgeist uhrwerkwaechter maskenspieler',items:'stimmphiole sternsplitter pells_maske',
 spots:{nordtor:'exit theater_door tower_door manhole playbill clockface',theater:'theater_out mirror_table prompter trapdoor trapdoor_down rack masked',
  uhrturm:'tower_out cellar vial shards guard felix vials phiole',gaskanaele:'ladder to_theater to_tower wall gasgeist',sternwarte:'exit scope charts'},
 aside:{},
 // Herbs and silk have no use here, so a win leaves bandages behind instead.
 spoils(raw){
  raw.gasgeist.on_win.gives_items={verband:1};raw.uhrwerkwaechter.on_win.gives_items={verband:2};raw.maskenspieler.on_win.gives_items.verband=1;
 },
 place(id,m){
  const at=k=>m.interactables.find(o=>o.id===k);
  if(id==='theater')at('out').id='theater_out';
  if(id==='uhrturm'){
   at('out').id='tower_out';at('vials').talk=true;
   at('shards').visible_if.hide_if_flags=['shards_found'];
   m.interactables.push({id:'phiole',dialogue:'phiole',talk:true,kind:'dialogue',prompt:'Die Phiole ans Ohr halten',visible_if:{requires_clues:['tower_vial'],requires_quests_active:['case_04'],hide_if_clues:['vial_voice']}});
   Object.assign(at('vial').visible_if??={},{hide_if_clues:['tower_vial']});
  }
  if(id==='nordtor'){m.npcs=m.npcs.filter(n=>n.id!=='pip');Object.assign(m.npcs.find(n=>n.id==='lehrling').visible_if??={},{requires_quests_active:['masked_thief']})}
 },
 english:{
  'Ein alter Mann mit verbeultem Helm und einer Atemmaske um den Hals hockt neben einem Kanaldeckel. „Runter willst du? In die alten Gaskanäle? Da geht keiner mehr runter.“':'An old man with a dented helmet and a breathing mask around his neck squats beside a manhole. “You want to go down? Into the old gas mains? Nobody goes down there anymore.”',
  'Die Phiole ans Ohr halten':'Hold the phial to your ear','Regal mit Phiolen':'Shelf of phials'
 }
};
