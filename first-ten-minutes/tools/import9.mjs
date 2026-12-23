// What case 9 takes from the original, the last case of its first chapter. There
// is no case 8 of its own here, case 7 holds both. See import5.mjs for what this
// may hold. The places that are new in 3D come from `maps`.
import fs from 'node:fs';
const during={requires_flags:['briefed_09']};
const story=c=>{
 // The last page of the chapter waits at the goods yard, not under the ending.
 for(const e of Object.values(c.endings)){delete e.chapter;delete e.gives_money;e.sets_flags.push('travel_gueterbahnhof')}
 return c;
};
// What the original tells after every ending. Here people say it at the goods yard.
const pack=root=>{
 const list=JSON.parse(fs.readFileSync(root+'/src/data/packs/k1_finale/epiloge.json','utf8')),find=(ending,title,jail)=>list.find(e=>e.ending===ending&&e.title.includes(title)&&(jail==null||!!e.requires_flags.includes('kit_arrested')===jail)).text;
 return {hours:find('c9_perfect','Drei Stunden'),wood:find('c9_good','Kraterwald'),poster:find('c9_perfect','Steckbrief'),
  yard:find('c9_perfect','Güterbahnhof',false),jail:find('c9_perfect','Güterbahnhof',true),yard2:find('c9_good','Güterbahnhof',false),jail2:find('c9_good','Güterbahnhof',true),
  marlowe:find('c9_early','Güterbahnhof'),slip:find('c9_vey','Güterbahnhof')};
};
const T=pack(process.argv[2]||'../../nebelakten');
const words={
 train:'Der Nachtzug fährt in ein paar Stunden. Kettlegate liegt schon im Abendnebel, die Schornsteine, der Uhrturm, die Ruine von St. Ebba. An jeder Laterne hängt schon ein Steckbrief mit deinem Gesicht.\n\nIn deiner Manteltasche steckt eine Fahrkarte nach Wexmoor, ausgestellt auf einen Namen, der nicht deiner ist.',
 rim:'Zwischen den Halmen liegen Splitter aus dem Krater, klein wie Fingernägel. Sie zittern, alle in dieselbe Richtung.\n\nNach oben.',
 kit:'„Geh nicht so nah ans Licht“, sagt Kit. „Der Zug kommt erst, wenn es ganz dunkel ist.“',
 boss:'Marlowe zieht den Kragen hoch. „Geh jetzt. Bevor ich es mir anders überlege.“',
 felix:'Felix summt weiter. Es ist das Lied, das Madame Varenne nicht mehr singen konnte.',
 mews:'Lucan Mews hält eine Hand ins Licht und zählt seine Finger. Er sieht nicht auf.',
 wren:'„Du siehst müde aus“, sagt Miss Wren freundlich. „Du solltest schlafen.“',
 vey:'Miriam Vey hat das Gesicht wieder zur Wand gedreht. „Geh“, sagt sie. „Er wartet nicht gern.“',
 gone:'Die Linse zerspringt. Starling taumelt gegen das Teleskop, und für einen Atemzug glaubst du, es sei vorbei.\n\nDann richtet er sich auf, ganz gerade, und klopft sich den Staub vom Ärmel. „Gut. Wirklich gut.“ Er legt die Scherben auf den Tisch. „Dann hören wir jetzt auf zu spielen.“',
 bye:'Marlowe sieht von ihren Akten auf und erschrickt nicht einmal. „Du dürftest gar nicht hier sein. Price hängt dein Gesicht an jede Laterne.“\n\nSie schiebt dir eine Tasse Tee hin. „Trink aus und geh durch den Hof. Und schreib mir aus Wexmoor. Ohne Absender.“'
};
const cell=(id,arrest,text,clue)=>({start:[{node:'start',hide_if_clues:[clue]},{node:'again'}],nodes:{start:{text,gives_clues:[clue],choices:[{text:'Zurück in den Gang.'}]},again:{text:words[id],choices:[{text:'Zurück in den Gang.'}]}}});
const prisoners={zelle_felix:['souffleur','felix_arrested'],zelle_mews:['mews','mews_arrested'],zelle_wren:['gouvernante_cell','wren_arrested'],zelle_vey:['miriam_cell','vey_arrested']};
// Everyone in this case says aloud what the notebook keeps.
const spoken=[];
const aloud=(node,clues)=>{const all=node.gives_clues.map(k=>clues[k].text),whole=[node.text,...all].join('\n\n');spoken.push([whole,[node.text,...all]]);node.text=whole};
let clues;
export default {
 file:'case_09',story:c=>{clues=c.clues;return story(c)},
 dialogues:['fall9'],
 include:{
  marlowe:'brief_09 letters9 letters9b accuse9 unsure9 early9 early9_go vey9 showdown9 farewell9',price:'star9',turmwaechter:'star9 lights9',fotografin:'sky9',bram:'start done blood9',
  zelle_felix:'start again',zelle_mews:'start again',zelle_wren:'start again',zelle_vey:'start again',sternspiegel9:'start perfect smash briefe warum',kit_gleis:'hours wood yard jail yard2 jail2 wait',marlowe_gleis:'cart wait'
 },
 people(npcs){
  npcs.bram=npcs.schlachtermeister;
  npcs.zelle_felix={name:'Felix Dunmore',role:'Zellengang'};npcs.zelle_mews={name:'Lucan Mews',role:'Zellengang'};npcs.zelle_wren={name:'Miss Imogen Wren',role:'Zellengang'};npcs.zelle_vey={name:'Miriam Vey',role:'Zellengang'};
  npcs.sternspiegel9={name:'Der Spiegel des Teleskops',role:'Sternwarte am Krater'};
  npcs.kit_gleis={...npcs.kit,role:'Güterbahnhof'};npcs.marlowe_gleis={...npcs.marlowe,role:'Güterbahnhof'};
 },
 talks(raw){
  const m=raw.marlowe,z=raw.zellen9.nodes;
  // After every ending of case 7 she has the next file, once her last word on it is said.
  m.start=m.start.filter(n=>!['brief_09','farewell9'].includes(n.node));
  m.start.splice(m.start.findIndex(n=>n.node==='hub'),0,{node:'farewell9',requires_flags:['case_09_closed'],hide_if_flags:['farewell9_seen']},{node:'brief_09',requires_flags:['case_07_closed','case_08_closed','epilogue7_seen'],hide_if_flags:['briefed_09']});
  m.nodes.brief_09.sets_flags=['briefed_09','travel_krater','travel_nordtor','travel_atelier'];m.nodes.farewell9.text=words.bye;
  for(const [id,k] of [['zelle_felix','felix'],['zelle_mews','mews'],['zelle_wren','wren'],['zelle_vey','vey']])raw[id]=cell(k,prisoners[id][1],z[k].text,z[k].gives_clues[0]);
  const next=(text,o,more={})=>({text,choices:[{text:'…',...o}],...more}),over={sets_flags:['gleis_talk']};
  raw.kit_gleis={start:[{node:'wait',requires_flags:['gleis_talk']},{node:'hours',requires_flags:['star_gone']},{node:'wood'}],nodes:{
   hours:next(T.hours,{next:[{node:'jail',requires_flags:['kit_arrested']},{node:'yard'}]}),wood:next(T.wood,{next:[{node:'jail2',requires_flags:['kit_arrested']},{node:'yard2'}]}),
   yard:next(T.yard,{},over),jail:next(T.jail,{},over),yard2:next(T.yard2,{},over),jail2:next(T.jail2,{},over),wait:next(words.kit,{})}};
  raw.marlowe_gleis={start:[{node:'wait',requires_flags:['gleis_talk']},{node:'cart'}],nodes:{cart:next(T.marlowe,{},over),wait:next(words.boss,{})}};
  for(const n of [m.nodes.letters9,raw.price.nodes.star9,raw.turmwaechter.nodes.star9,raw.turmwaechter.nodes.lights9,raw.fotografin.nodes.sky9,raw.bram.nodes.blood9,...Object.keys(prisoners).map(k=>raw[k].nodes.start)])aloud(n,clues);
 },
 quests:'case_09',encounters:'sternlicht starling_fight starling_stern',items:'fahrkarte_wexmoor empfehlungsschreiben',
 spoils(raw){
  const a=raw.starling_fight,b=raw.starling_stern;a.on_win={sets_flags:['starling_phase1']};a.win_text=words.gone;
  b.on_win={sets_flags:['starling_beaten','starling_k1_sieg'],honor:15};
 },
 spots:{revier:'cells_door',sternwarte:'dome_out lenses9 letters9 blotter9 karte9 ledger9 scope9',krater:'exit dome_door dome_night krater_rim',kuppel:'dome_down sternlicht starling halbgott sternspiegel9',zellen:'cells_out',gueterbahnhof:'exit steckbrief zettel9 nachtzug'},
 // Places the original has only as a picture or not at all.
 maps:{
  krater:{id:'krater',name:'Kraterhügel',npcs:[],interactables:[
   {id:'exit',kind:'travel',prompt:'Stadtkarte öffnen'},
   {id:'dome_door',kind:'door',prompt:'Die Sternwarte betreten',visible_if:{hide_if_flags:['case_09_showdown']}},
   {id:'dome_night',kind:'door',prompt:'Die Kuppel betreten',visible_if:{requires_flags:['case_09_showdown'],hide_if_flags:['case_09_closed']}},
   {id:'krater_rim',kind:'read',prompt:'Den Kraterrand ansehen',title:'Der Krater',text:words.rim}]},
  kuppel:{id:'kuppel',name:'Sternwarte bei Neumond',npcs:[],interactables:[
   {id:'dome_down',kind:'door',prompt:'Hinaus auf den Hügel'},
   {id:'sternlicht',kind:'combat',encounter:'sternlicht',prompt:'Dem Licht entgegengehen',visible_if:{hide_if_flags:['sternlicht_defeated']}},
   {id:'starling',kind:'combat',encounter:'starling_fight',prompt:'Professor Starling stellen',visible_if:{requires_flags:['sternlicht_defeated'],hide_if_flags:['starling_phase1']}},
   {id:'halbgott',kind:'combat',encounter:'starling_stern',prompt:'Professor Starling stellen',visible_if:{requires_flags:['starling_phase1'],hide_if_flags:['starling_beaten']}},
   {id:'sternspiegel9',kind:'dialogue',dialogue:'sternspiegel9',talk:true,prompt:'Vor den Spiegel treten',visible_if:{requires_flags:['starling_beaten'],hide_if_flags:['case_09_closed']}}]},
  zellen:{id:'zellen',name:'Zellengang',npcs:Object.entries(prisoners).map(([id,[figure,arrest]])=>({id,figure,facing:'down',visible_if:{requires_flags:[arrest]}})),interactables:[{id:'cells_out',kind:'door',prompt:'Zurück ins Revier'}]},
  gueterbahnhof:{id:'gueterbahnhof',name:'Güterbahnhof',npcs:[
   {id:'kit_gleis',figure:'kit',facing:'down',visible_if:{hide_if_flags:['star_fallen','epilogue9_seen']}},{id:'marlowe_gleis',figure:'marlowe',facing:'down',visible_if:{requires_flags:['star_fallen'],hide_if_flags:['c9_wrong','epilogue9_seen']}}],interactables:[
   {id:'exit',kind:'travel',prompt:'Stadtkarte öffnen'},
   {id:'zettel9',kind:'read',prompt:'Den Zettel lesen',title:'Eine Fahrkarte',text:T.slip,done_flag:'gleis_talk',visible_if:{requires_flags:['c9_wrong']}},
   {id:'steckbrief',kind:'read',prompt:'Den Steckbrief lesen',title:'Der Steckbrief',text:T.poster,done_flag:'steckbrief_seen'},
   {id:'nachtzug',kind:'read',prompt:'Auf den Nachtzug warten',title:'Ende von Kapitel 1: Kettlegate',text:words.train,done_flag:'epilogue9_seen',visible_if:{requires_flags:['gleis_talk']}}]}
 },
 aside:{},
 place(id,map){
  if(id==='revier')map.interactables.push({id:'cells_door',kind:'door',prompt:'In den Zellengang gehen',visible_if:during});
  if(id==='nordtor')map.npcs.push({id:'bram',tile:[0,0],facing:'down',visible_if:during});
  if(id==='sternwarte'){
   for(const o of map.interactables){
    if(['exit','scope','charts'].includes(o.id))(o.visible_if??={}).hide_if_flags=['briefed_09'];
    if(/9$/.test(o.id)&&o.clue)o.visible_if=during;
   }
   map.interactables.push({id:'dome_out',kind:'door',prompt:'Hinaus auf den Hügel',visible_if:during});
  }
 },
 english:{
  [words.rim]:'Among the blades of grass lie splinters from the crater, small as fingernails. They are trembling, all in the same direction.\n\nUpwards.',
  [words.kit]:'“Don’t go so close to the light,” says Kit. “The train won’t come till it’s properly dark.”',
  [words.boss]:'Marlowe turns up her collar. “Go now. Before I change my mind.”',
  [words.felix]:'Felix goes on humming. It is the song that Madame Varenne could no longer sing.',
  [words.mews]:'Lucan Mews holds one hand in the light and counts his fingers. He doesn’t look up.',
  [words.wren]:'“You look tired,” says Miss Wren kindly. “You ought to sleep.”',
  [words.vey]:'Miriam Vey has turned her face to the wall again. “Go,” she says. “He doesn’t like to wait.”',
  'Kraterhügel':'Crater Hill','Sternwarte bei Neumond':'Observatory at New Moon','Zellengang':'The Cells','Güterbahnhof':'Freight Yard',
  'Die Sternwarte betreten':'Enter the observatory','Die Kuppel betreten':'Enter the dome','Den Kraterrand ansehen':'Look at the crater’s edge','Der Krater':'The Crater','Der Steckbrief':'The Wanted Poster','Lucius Starling, Sequenz 4':'Lucius Starling, Sequence 4','Hinaus auf den Hügel':'Out onto the hill',
  'In den Zellengang gehen':'Go to the cells','Zurück ins Revier':'Back to the station','Den Zettel lesen':'Read the slip of paper','Eine Fahrkarte':'A ticket','Den Steckbrief lesen':'Read the wanted poster','Auf den Nachtzug warten':'Wait for the night train'
 },
 // Texts that are put together from the original's are translated the same way.
 translate(en,dict){
  const night='The night train to Wexmoor doesn’t leave until after dark. Until then Kit hides you in the coal yard, and the ticket in your pocket grows heavier by the hour.',
   envelope='Kit pulls a thick envelope from his jacket. “From the inspector.” Inside: copies of Starling’s four letters, in Marlowe’s handwriting.',
   own={
    'Der Nachtzug nach Wexmoor geht erst':night,'Kit zieht einen dicken Umschlag':envelope,
    'Am Gleis drückt sie dir':'At the track she presses the ticket into your hand. “I’ve read Starling’s letters. Every sentence twice. The bad thing isn’t that they lie. The bad thing is how well they do it.” With it she gives you an envelope with copies of all four letters. The night train doesn’t leave until after dark. Until then you’re on your own.',
    'An der Fahrkarte steckt':'Pinned to the ticket is a second note, in tiny writing: “Wexmoor. Ask about the light.” The night train is still hours away.',
    'In deiner Manteltasche steckt ein Umschlag':'In your coat pocket is an envelope you didn’t put there: copies of Starling’s four letters, in Marlowe’s handwriting. So she hasn’t given up on you altogether.'
   },one=p=>dict[p]||own[Object.keys(own).find(k=>p.startsWith(k))];
  for(const k of ['yard','jail','yard2','jail2','marlowe','slip'])en[T[k]]=T[k].split('\n\n').map(p=>one(p)||'?'+p).join('\n\n');
  for(const [whole,parts] of spoken)en[whole]=parts.map(p=>dict[p]||'?'+p).join('\n\n');
  // Shortened: the original's first two paragraphs, or its text without the numbers of its own fight.
  const start=(de,like)=>{const k=Object.keys(dict).filter(k=>k.startsWith(like)&&k.includes(de.slice(-60))||k.startsWith(de)).sort((a,b)=>b.length-a.length)[0];return dict[k]};
  en[words.train]=start(words.train,'Der Nachtzug fährt').split('\n\n').slice(0,2).join('\n\n');
  en[words.bye]=start(words.bye,'Marlowe sieht von ihren Akten').split('\n\n').slice(0,2).join('\n\n');
  en[words.gone]=start(words.gone,'Die Linse zerspringt').replace(/ You draw breath[^\n]*/,'');
 }
};
