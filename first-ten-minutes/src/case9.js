// The last case of the chapter: how it starts, the guided order through it, and
// the goods yard after every ending. Case 7 holds the original's cases 7 and 8,
// so 9 follows 7. As before everything can be done earlier or skipped, except
// where the original asks for proof.
import {db,tr,choose,has,certain,meets} from './case.js';
import {partOf,partOfLink} from './case2.js';
import {way} from './case5.js';
import {seventhCase} from './case7.js';
// The evening after a well solved seventh case, for starting here directly.
export function ninthCase(){
 const s=seventhCase();
 return Object.assign(s,{honor:190,ending7:null,ending8:'c8_perfect',items:{...s.items,verband:5,tonikum:2,silberschere:1,traumspule:1},
  flags:[...new Set([...s.flags.filter(f=>!/^from_0/.test(f)),'briefed_07','travel_kontor_thorne','chapter_07','briefed_08','case_78_showdown','ertrunkener_defeated','traumfaden_defeated','wren_beaten','case_07_closed','case_08_closed','wren_arrested','benji_found','epilogue78_seen','epilogue7_seen','from_09'])],
  clues:Object.keys(db.clues).filter(k=>partOf(db.clues[k].fact)<9),links:db.deductions.filter(d=>partOfLink(d)<9&&(d.honor??2)>0).map(d=>d.id),
  quests:{...s.quests,case_07:'done',case_08:'done'}});
}
// The four in the cells, as far as they were ever arrested.
const cells=[['zelle_felix','felix9','felix_arrested'],['zelle_mews','mews9','mews_arrested'],['zelle_wren','wren9','wren_arrested'],['zelle_vey','vey9','vey_arrested']];
export function ninthStep(s,lang='de'){
 const t=(de,en)=>choose(lang,de,en),have=k=>has(s,k),done=k=>s.flags.includes(k),linked=k=>s.links.includes(k),go=(target,text,hint,to)=>({target,text,hint,to});
 const ways={revier:t('Kehr ins Revier zurück','Return to the station'),ashgrove:t('Reise zur Ashgrove Lane','Travel to Ashgrove Lane'),nordtor:t('Reise zum Nordtor','Travel to the North Gate'),atelier:t('Reise zum Atelier','Travel to the studio'),krater:t('Fahr zum Kraterhügel','Drive to Crater Hill'),gueterbahnhof:t('Geh zurück zum Güterbahnhof','Go back to the freight yard')};
 const exits={revier:t('Verlass das Revier durch die große Doppeltür.','Leave the station through the double doors.'),ashgrove:t('Die Stadtkarte öffnest du am Westende der Straße.','Open the city map at the west end of the street.'),
  nordtor:t('Die Stadtkarte öffnest du am Westende des Platzes.','Open the city map at the west end of the square.'),krater:t('Die Kutsche wartet am Tor im Südwesten des Hügels.','The coach waits at the gate in the south-west of the hill.'),atelier:t('Die Stadtkarte öffnest du an der Tür des Ateliers.','Open the city map at the door of the studio.')};
 const through={dome_door:[t('Betritt die Sternwarte','Enter the observatory'),t('Der Weg führt vom Tor den Hügel hinauf. Die Tür liegt im Süden des runden Baus.','The path leads up the hill from the gate. The door is on the south side of the round building.')],
  dome_out:[t('Verlass die Sternwarte','Leave the observatory'),t('Die Tür liegt im Süden zwischen zwei Laternen.','The door is in the south, between two lanterns.')],
  dome_night:[t('Betritt die Kuppel','Enter the dome'),t('Unter dem Stern steht die Tür offen.','Under the star the door stands open.')],
  dome_down:[t('Geh hinaus auf den Hügel','Go out onto the hill'),t('Die Tür liegt im Süden.','The door is in the south.')],
  cells_door:[t('Geh in den Zellengang','Go to the cells'),t('Die Doppeltür liegt in der Nordwand des Reviers, zwischen den Bannern.','The double door is in the north wall of the station, between the banners.')],
  cells_out:[t('Geh zurück ins Revier','Go back to the station'),t('Die Tür liegt am Westende des Gangs.','The door is at the west end of the corridor.')]};
 // A step in another place starts with the way there.
 const at=(map,target,text,hint)=>{
  if(s.map===map)return go(target,text,hint);
  const w=way(s,map);if(!w)return go('exit',ways[map]||tr(lang,db.maps[map].name),exits[s.map]||'',map);
  if(w.door){const [a,b]=through[w.door.id]||[tr(lang,w.door.prompt),t('Dort geht es weiter.','That is the way on.')];return go(w.door.id,a,b)}
  return go('exit',ways[w.to]||tr(lang,db.maps[w.to].name),exits[s.map]||t('Geh zum Ausgang. Dort öffnest du die Stadtkarte.','Go to the way out. Open the city map there.'),w.to);
 };
 const marlowe=(text,hint)=>at('revier','marlowe',text,hint||t('Sie wartet im Büro hinten rechts.','Her desk is at the back on the right.'));
 if(done('epilogue9_seen'))return go('finish','','');
 // Between two coal wagons, until the train comes.
 if(done('case_09_closed')){
  if(!done('gleis_talk'))return done('c9_wrong')?at('gueterbahnhof','zettel9',t('Lies, was an der Fahrkarte steckt','Read what is pinned to the ticket'),t('Sie liegt auf der Kiste zwischen den Kohlewaggons.','It lies on the crate between the coal wagons.')):
   done('star_fallen')?at('gueterbahnhof','marlowe_gleis',t('Sprich mit Marlowe','Talk to Marlowe'),t('Sie steht zwischen den Kohlewaggons.','She is standing between the coal wagons.')):at('gueterbahnhof','kit_gleis',t('Sprich mit Kit','Talk to Kit'),t('Er wartet zwischen den Kohlewaggons.','He is waiting between the coal wagons.'));
  if(!done('steckbrief_seen'))return at('gueterbahnhof','steckbrief',t('Sieh dir an, was am Zaun hängt','Look at what hangs on the fence'),t('Der Bretterzaun liegt im Süden.','The board fence is in the south.'));
  return at('gueterbahnhof','nachtzug',t('Warte auf den Nachtzug','Wait for the night train'),t('Er hält am vorderen Gleis im Norden.','It stops at the near track in the north.'));
 }
 // The night of the new moon.
 if(done('case_09_showdown')){
  if(!done('sternlicht_defeated'))return at('kuppel','sternlicht',t('Tritt dem Licht entgegen','Face the light'),t('Es ist aus dem Teleskop getropft und hat sich aufgerichtet.','It has dripped from the telescope and stood up.'));
  if(!done('starling_phase1'))return at('kuppel','starling',t('Stell Professor Starling','Confront Professor Starling'),t('Er steht vor dem Spiegel des Teleskops.','He stands before the mirror of the telescope.'));
  if(!done('starling_beaten'))return at('kuppel','halbgott',t('Stell dich dem Halbgott','Face the demigod'),t('Er hat aufgehört zu spielen.','He has stopped playing.'));
  return at('kuppel','sternspiegel9',t('Tritt vor den Spiegel','Step before the mirror'),t('In ihm hängt der Stern. Jetzt entscheidest du.','The star hangs in it. Now you decide.'));
 }
 const looked=['packed_lenses','letters9','blotter9','sternkarte9','scope9','ledger9'];
 if(s.map==='revier'&&!have('marlowe_letters')&&!looked.some(have))return go('marlowe',t('Frag Marlowe nach dem Brief','Ask Marlowe about the letter'),t('Jemand schreibt über dich.','Somebody is writing about you.'));
 // The observatory, as he left it.
 for(const [id,clue,de,en,hint,help] of [
  ['lenses9','packed_lenses','Sieh dir die Linsenkästen an','Look at the lens cases','Sie stehen offen auf dem Tisch im Nordosten.','They stand open on the table in the north-east.'],
  ['letters9','letters9','Lies die Entwürfe auf dem Schreibtisch','Read the drafts on the desk','Der Schreibtisch steht im Nordwesten.','The desk is in the north-west.'],
  ['blotter9','blotter9','Sieh dir das Löschpapier an','Look at the blotter','Es liegt auf demselben Schreibtisch.','It lies on the same desk.'],
  ['karte9','sternkarte9','Sieh dir die neueste Sternkarte an','Look at the newest star chart','Sie hängt an der Westwand.','It hangs on the west wall.'],
  ['scope9','scope9','Schau durch das Teleskop','Look through the telescope','Diesmal zeigt es nach oben.','This time it points upwards.'],
  ['ledger9','ledger9','Sieh dich mit Geistsicht um','Look around with Spirit Sight','Drück Q und sieh auf das Bücherregal im Südwesten.','Press Q and look at the bookshelf in the south-west.']])if(!have(clue))return at('sternwarte',id,t(de,en),t(hint,help));
 // Those who look up at night.
 if(!have('ezra_star')||!have('ezra_lights'))return at('nordtor','turmwaechter',t('Frag Ezra nach dem Himmel','Ask Ezra about the sky'),t('Der Glöckner steht vor dem Uhrturm. Frag nach dem Stern und nach den Lichtern.','The bell ringer stands before the clock tower. Ask about the star and the lights.'));
 if(!have('bram9'))return at('nordtor','bram',t('Frag nach den zwölf Fässern','Ask about the twelve barrels'),t('Auf der Sternkarte steht: zwölf Fass Blut. Bram Okes steht vor seinem Schlachthaus im Osten.','The star chart says: twelve barrels of blood. Bram Okes stands outside his slaughterhouse in the east.'));
 if(!linked('d9_stern'))return go('book',t('Wann fällt der Stern, und wo?','When will the star fall, and where?'),t('Verbinde im Notizbuch den Stern mit der Neumondnacht.','In the notebook, connect the star with the night of the new moon.'));
 if(!have('ada_plate'))return at('atelier','fotografin',t('Frag Ada nach Bildern vom Himmel','Ask Ada for pictures of the sky'),t('Sie belichtet ihre Platten nachts.','She exposes her plates at night.'));
 if(!linked('d9_ernte'))return go('book',t('Was haben deine Fälle gemeinsam?','What do your cases have in common?'),t('Verbinde im Notizbuch die Ernten mit den Lichtern am Himmel.','In the notebook, connect the harvests with the lights in the sky.'));
 if(!have('price_letters')||!have('price_kidnap'))return at('ashgrove','price',t('Frag Constable Price nach Starling','Ask Constable Price about Starling'),t('Er steht am Westende des Südufers. Auch er bekommt Briefe.','He is at the west end of the south bank. He gets letters, too.'));
 const cell=cells.find(([,clue,arrest])=>done(arrest)&&!have(clue));
 if(cell)return at('zellen',cell[0],t('Frag die, die du verhaftet hast','Ask the people you arrested'),t('Wer hat ihnen geholfen? Sie sitzen im Zellengang hinter der Nordwand des Reviers.','Who helped them? They are in the cells behind the north wall of the station.'));
 if(!have('marlowe_letters'))return marlowe(t('Frag Marlowe nach dem Brief','Ask Marlowe about the letter'),t('Jemand schreibt über dich.','Somebody is writing about you.'));
 if(!linked('d9_falle'))return go('book',t('Wer schreibt die Briefe über dich?','Who writes the letters about you?'),t('Verbinde im Notizbuch die Briefe mit den Ernten.','In the notebook, connect the letters with the harvests.'));
 return marlowe(t('Sag Marlowe, wer hinter allem steckt','Tell Marlowe who is behind it all'),t('Du hast für alles zwei Quellen. Danach gibt es kein Zurück mehr.','You have two sources for everything. After this there is no turning back.'));
}
// Before a fight: what the player should know, and what a win brings.
export const notes9={
 sternlicht:(s,t)=>({note:t('Es singt mit einer gestohlenen Stimme, bis ein schwerer Schlag sie zerreißt. Das Gleißen kommt spät.','It sings with a stolen voice until a heavy blow tears it. The glare comes late.')}),
 starling:(s,t)=>({note:meets(s,db.encounters.starling_fight.weak_if)?null:t('Er legt einen fremden Schatten um sich, den nur ein schwerer Schlag bricht. Woraus sein Licht besteht, kannst du noch nicht beweisen.','He lays somebody else’s shadow around himself, and only a heavy blow breaks it. You cannot yet prove what his light is made of.')}),
 halbgott:(s,t)=>({gain:t('Ansehen +15','Standing +15'),note:meets(s,db.encounters.starling_stern.weak_if)?null:t('Jeder seiner Schläge lässt sich parieren. Du darfst nur keinen verpassen.','Every one of his blows can be parried. You just must not miss one.')})
};
// Said once on the way in: [flag, place, German, English, icon, what must have happened].
export const arrivalNotes9=[
 ['crater_seen','krater','Der Stern steht genau über der Kuppel. Er summt.','The star stands right above the dome. It is humming.','eye'],
 ['gone_seen','sternwarte','Die Tür stand offen. Daneben stehen Starlings Pantoffeln, ordentlich nebeneinander.','The door was open. Starling’s slippers stand beside it, neatly side by side.','eye','briefed_09'],
 ['cells_seen','zellen','Vier Zellen, eine Lampe. Alle hier hast du selbst hergebracht.','Four cells, one lamp. You brought everyone here yourself.','eye'],
 ['dome_seen','kuppel','Zwölf leere Fässer stehen an der Wand. Der Kreis auf den Dielen ist noch feucht.','Twelve empty barrels stand by the wall. The circle on the boards is still wet.','eye']
];
const yard=['gueterbahnhof',[15.2,16.8,Math.PI]];
// Pictures of the endings that need another place: ending id -> {at: [map, x, z, yaw], back: [map, [x, z, yaw]], keep, show(stage)}.
export const scenes9={
 c9_perfect:{at:['krater',20.5,20,Math.PI],back:yard,show:(g,m)=>{g.stars('dawn');m.audio.play('starfade')}},
 c9_good:{at:['krater',18,24,2.6],back:yard,show:g=>g.stars('shards')},
 c9_early:{at:['kuppel',11,14.4,Math.PI],back:yard,show:g=>g.stars('empty')},
 c9_vey:{at:['zellen',16,7.7,Math.PI/2],back:yard,show:g=>g.stars('caught')}
};
// What happens at a line of a talk, 'person/node', or when something is read, 'read/id' -> function(game).
export const talks9={
 // Three hard fights lie ahead, so nobody goes up there with empty pockets.
 'marlowe/showdown9':g=>{const i=g.s.items;if((i.verband||0)<5){i.verband=5;g.popup(g.t('Marlowe gibt dir Verbände aus ihrer Schublade mit.','Marlowe hands you bandages from her drawer.'),'check',4200)}},
 'sternspiegel9/perfect':g=>{g.audio.play('mirror');g.stage.turning=true},
 'sternspiegel9/smash':g=>{g.audio.play('starbreak');g.stage.breaking=true},
 // Far off it whistles, and then it is here.
 'read/steckbrief':g=>g.audio.play('trainwhistle'),
 'read/nachtzug':g=>g.audio.play('trainin')
};
// The closing screen of the case: [what comes next, what could have gone better, headline if nothing follows].
export const results9=(s,t,again)=>({9:()=>{
 const e=s.ending9,good=e==='c9_perfect',won=s.flags.includes('starling_k1_sieg');
 return [
  (good?t('Jedes Licht ist wieder dort, wo es hingehört, und der Himmel über Kettlegate ist leer.','Every light is back where it belongs, and the sky over Kettlegate is empty.'):
  e==='c9_good'?t('Der Stern ist zerbrochen. Manche Lichter haben heimgefunden.','The star is broken. Some of the lights found their way home.'):
  t('Der Stern ist gefallen, und in Kettlegate träumt niemand mehr.','The star has fallen, and nobody dreams in Kettlegate any more.'))+(won?t(' Und du hast einen Halbgott geschlagen.',' And you have beaten a demigod.'):'')+'\n\n'+t('In deiner Tasche steckt eine Fahrkarte nach Wexmoor.','In your pocket is a ticket to Wexmoor.'),
  good?'':(e==='c9_good'?t('Wer beweisen kann, was Starling geerntet hat und wer die Briefe schrieb, kann die Lichter beim Namen rufen.','Whoever can prove what Starling harvested and who wrote the letters can call the lights by name.'):e==='c9_vey'?t('Miriam Vey hat für eine Glocke gesungen. Die Briefe schrieb jemand anders.','Miriam Vey sang for a bell. Somebody else wrote the letters.'):t('Zwei Quellen für die Ernte und für die Neumondnacht hätten den Weg in die Kuppel geöffnet.','Two sources for the harvest and for the night of the new moon would have opened the way to the dome.'))+again(9),
  good?t('Der Himmel ist wieder dunkel','The sky is dark again'):t('Lass ihn gewinnen','Let him win')];
}});
