// What case 6 takes from the original, see import5.mjs for what may stand here.
const end=/\n\n\(Ende von Fall 6\.[^)]*\)$/;
// The side story of Dr. Pratt belongs to the night market, which is not built.
const pratt=['tonic_poison','tonic_laudanum','husband_fish'];
export default {
 file:'case_06',
 story(c){
  for(const k of pratt)delete c.facts[k];
  for(const [k,v] of Object.entries(c.clues))if(pratt.includes(v.fact))delete c.clues[k];
  c.deductions=c.deductions.filter(d=>d.id!=='quack_fraud');return c;
 },
 dialogues:['fall6'],
 include:{
  marlowe:'brief_06 accuse6 showdown6 unsure6 early6 early6_go end_seer epilogue6 epilogue6_bad',
  ashcombe:'start seer shadow list',fotografin:'start bath plate lucan camera',mews:'start list work',wahrsagerin:'start mews hand',
  student:'start shadow mews',kutscher:'start drive',inspect_platte:'start vision',kabinett6:'start perfect smash'
 },
 people(npcs){
  npcs.kabinett6={name:'Die Spiegel',role:'Spiegelkabinett am Nordtor'};
  npcs.inspect_platte={name:'Fotoplatte vom Ball',role:'Atelier Whitlock am Altmarkt'};
 },
 talks(raw){
  for(const n of Object.values(raw.marlowe.nodes))if(end.test(n.text))n.text=n.text.replace(end,'');
  // The studio opens straight from the city map here.
  raw.ashcombe.nodes.list.sets_flags.push('travel_atelier');
  // He stands at the door here, dressed as the figure is.
  raw.kutscher.nodes.start.text=raw.kutscher.nodes.start.text.replace('Ein Kutscher mit Zylinder und Pferdedecke über den Knien tippt an die Krempe.','Ein Kutscher mit Melone und Umhang, die Peitsche in der Hand, tippt an die Krempe.');
 },
 quests:'case_06',encounters:'schattenabzug negativ_geist silberbad_schleim dreizehnter_gast',items:'silbernitrat schattenrest fotoplatte gaesteliste belichtungsmesser kamera_alt',
 spots:{ballsaal:'exit guests lamp abzug',atelier:'exit bath plates negativ plate',spiegelkabinett:'cabinet_out scraped slime guest shadows',nordtor:'kabinett_door'},
 aside:{},
 // Herbs and silk have no use here, so a win leaves bandages behind as well.
 spoils(raw){
  raw.schattenabzug.on_win.gives_items={verband:1};raw.negativ_geist.on_win.gives_items.verband=1;raw.silberbad_schleim.on_win.gives_items.verband=1;
 },
 place(id,m){
  const at=k=>m.interactables.find(o=>o.id===k),active={requires_quests_active:['case_06']};
  if(id==='atelier'){
   Object.assign(at('out'),{id:'exit',kind:'travel',prompt:'Atelier verlassen (Stadtkarte)'});for(const k of ['to','spawn'])delete at('exit')[k];
   // The plate Ada gives you, on the light table beside her camera.
   m.interactables.push({id:'plate',dialogue:'inspect_platte',talk:true,kind:'dialogue',tile:[0,0],prompt:'Die Platte vom Ball gegen das Licht halten',visible_if:{requires_flags:['plate_given'],requires_quests_active:['case_06'],hide_if_clues:['plate_vision']}});
  }
  if(id==='spiegelkabinett'){at('out').id='cabinet_out';at('shadows').talk=true}
  if(id==='nordtor')at('kabinett_door').title='Spiegelkabinett';
 },
 english:{
  'Atelier verlassen (Stadtkarte)':'Leave the studio (city map)',
  'Ein Kutscher mit Melone und Umhang, die Peitsche in der Hand, tippt an die Krempe. „Abel Crouch. Wohin soll\'s gehen?“':'A cab driver in a bowler hat and a cape, whip in hand, touches the brim. “Abel Crouch. Where to?”',
  'Die Platte vom Ball gegen das Licht halten':'Hold the plate from the ball up to the light',
  'Lucan Mews hat in der Zelle keinen Schatten, nicht einmal seinen eigenen. Fenwick meint, er hatte nie einen. Er sei so geboren worden und habe sich nur genommen, was ihm fehlte.\n\nDas macht es nicht besser. Aber es erklärt etwas.':
   'Lucan Mews has no shadow in his cell, not even his own. Fenwick thinks he never had one. That he was born that way, and only took what he was missing.\n\nThat doesn’t make it better. But it explains something.',
  'Madame Orsolya sitzt in der Zelle und legt sich selbst die Karten. Gestern hat sie zu Price gesagt: „Morgen gehört dein Schatten einem anderen.“ Price lacht nicht mehr.\n\nUnd auf jeder neuen Fotoplatte in der Stadt steht ein Gast zu viel.':
   'Madame Orsolya sits in her cell and reads her own cards. Yesterday she said to Price: “Tomorrow your shadow will belong to someone else.” Price isn’t laughing any more.\n\nAnd on every new photographic plate in the city there is one guest too many.'
 }
};
