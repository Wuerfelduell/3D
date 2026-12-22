// The sixth case: how it starts, and the guided order through it. As before
// everything can be done earlier or skipped, except where the original asks
// for proof.
import {db,tr,choose,has,certain,meets} from './case.js';
import {partOf,partOfLink,destinations,doors,lastCase} from './case2.js';
import {fifthCase} from './case5.js';
// The evening after a well solved fifth case, for starting here directly.
export function sixthCase(){
 const s=fifthCase();
 return Object.assign(s,{honor:126,ending5:'c5_perfect',items:{...s.items,verband:5,tonikum:1},
  flags:[...new Set([...s.flags.filter(f=>!/^from_0/.test(f)),'briefed_05','travel_giesserei','chapter_05','vey_house_seen','chamber_seen','chorwaechter_defeated','stimmenfresser_defeated','lilian_promise','case_05_showdown','bronzeengel_defeated','vey_beaten','case_05_closed','vey_arrested','epilogue5_seen','from_06'])],
  clues:Object.keys(db.clues).filter(k=>partOf(db.clues[k].fact)<6),links:db.deductions.filter(d=>partOfLink(d)<6&&(d.honor??2)>0).map(d=>d.id),
  quests:{...s.quests,case_05:'done'}});
}
// The first thing to use on the way to another place: a door, or the way out to the city map.
function way(s,map){
 const from={[s.map]:null},queue=[s.map];
 while(queue.length){
  const m=queue.shift(),things=db.maps[m]?.interactables||[];if(m===map)return from[m];
  for(const o of things)if(doors[o.id]&&meets(s,o.visible_if)&&meets(s,o.lock)&&!(doors[o.id].map in from)){from[doors[o.id].map]=from[m]||{door:o};queue.push(doors[o.id].map)}
  if(things.some(o=>o.id==='exit'))for(const to of destinations(s))if(!(to in from)){from[to]=from[m]||{to};queue.push(to)}
 }
 return null;
}
export function sixthStep(s,lang='de'){
 const t=(de,en)=>choose(lang,de,en),have=k=>has(s,k),done=k=>s.flags.includes(k),linked=k=>s.links.includes(k),go=(target,text,hint,to)=>({target,text,hint,to});
 const ways={revier:t('Kehr ins Revier zurück','Return to the station'),ballsaal:t('Reise zur Villa Ashcombe','Travel to the Ashcombe villa'),atelier:t('Reise zum Atelier Whitlock','Travel to the Whitlock studio'),nordtor:t('Reise zum Nordtor','Travel to the North Gate')};
 const exits={revier:t('Verlass das Revier durch die große Doppeltür.','Leave the station through the double doors.'),ballsaal:t('Die Doppeltür liegt im Süden des Saals.','The double doors are at the south end of the hall.'),
  atelier:t('Die Haustür liegt im Süden des Ateliers.','The street door is at the south end of the studio.'),nordtor:t('Die Stadtkarte öffnest du am Westende des Platzes.','Open the city map at the west end of the square.')};
 const through={kabinett_door:[t('Betritt das Spiegelkabinett','Enter the cabinet of mirrors'),t('Die Bude mit den krummen Spiegeln steht an der Südseite des Platzes.','The booth with the bent mirrors stands on the south side of the square.')],
  cabinet_out:[t('Verlass das Spiegelkabinett','Leave the cabinet of mirrors'),t('Der Ausgang liegt im Süden.','The way out is in the south.')]};
 // A step in another place starts with the way there.
 const at=(map,target,text,hint)=>{
  if(s.map===map)return go(target,text,hint);
  const w=way(s,map);if(!w)return go('exit',ways[map]||tr(lang,db.maps[map].name),exits[s.map]||'',map);
  if(w.door){const [a,b]=through[w.door.id]||[tr(lang,w.door.prompt),t('Dort geht es weiter.','That is the way on.')];return go(w.door.id,a,b)}
  return go('exit',ways[w.to]||tr(lang,db.maps[w.to].name),exits[s.map]||t('Geh zum Ausgang. Dort öffnest du die Stadtkarte.','Go to the way out. Open the city map there.'),w.to);
 };
 if(done('case_06_closed'))return done('epilogue6_seen')?(lastCase===6?go('finish','',''):at('revier','marlowe',t('Sprich mit Marlowe','Talk to Marlowe'),t('Sie hat eine neue Akte vor sich.','She has a new file in front of her.'))):at('revier','marlowe',t('Berichte Marlowe','Report to Marlowe'),t('Sie wartet im Büro hinten rechts.','Her desk is at the back on the right.'));
 // He is where the mirrors are.
 if(done('case_06_showdown')){
  if(!done('mews_beaten'))return at('spiegelkabinett','guest',t('Stell den dreizehnten Gast','Confront the thirteenth guest'),t('Lucan Mews wartet hinter den Spiegeln, im Norden des Kabinetts. Verbände helfen.','Lucan Mews is waiting behind the mirrors, in the north of the cabinet. Bandages help.'));
  return at('spiegelkabinett','kabinett6',t('Tritt vor die Spiegel','Step up to the mirrors'),certain(s,'shadow_man')&&(s.items.silbernitrat>0||s.items.schattenrest>0)?t('Gieß die Schatten dorthin zurück, wo sie gefangen wurden.','Pour the shadows back to where they were caught.'):t('Du musst entscheiden, was mit den Schatten geschieht.','You have to decide what becomes of the shadows.'));
 }
 // The villa: a ball that never ended.
 if(!have('ashcombe_seer')||!have('ashcombe_shadow'))return at('ballsaal','ashcombe',t('Sprich mit Lady Ashcombe','Talk to Lady Ashcombe'),t('Sie sitzt zwischen den leeren Gläsern an der langen Tafel. Frag nach dem Ball und wie es ihr geht.','She is sitting among the empty glasses by the long table. Ask about the ball and how she is.'));
 if(!done('atelier_known'))return at('ballsaal','ashcombe',t('Frag nach der Gästeliste','Ask for the guest list'),t('Lady Ashcombe weiß, wer auf dem Ball fotografiert hat.','Lady Ashcombe knows who took the photographs at the ball.'));
 if(!have('list_seen'))return at('ballsaal','guests',t('Lies die Gästeliste','Read the guest list'),t('Sie liegt auf dem Sekretär im Nordosten des Saals.','It lies on the desk in the north-east of the hall.'));
 if(!have('no_shadows'))return at('ballsaal','lamp',t('Sieh mit Geistsicht unter den Kronleuchter','Use Spirit Sight below the chandelier'),t('Drück Q und sieh auf den Boden in der Mitte des Saals.','Press Q and look at the floor in the middle of the hall.'));
 if(!have('owen_shadow'))return at('ballsaal','student',t('Frag den Medizinstudenten','Ask the medical student'),t('Owen Pike steht im Westen des Saals. Er hat die Gäste untersucht.','Owen Pike is in the west of the hall. He has examined the guests.'));
 if(!have('abel_drive'))return at('ballsaal','kutscher',t('Frag den Kutscher, wen er fuhr','Ask the cabman whom he drove'),t('Abel Crouch wartet links von der Saaltür.','Abel Crouch is waiting to the left of the doors.'));
 // The studio: whose silver, and whose assistant.
 if(!have('ada_bath'))return at('atelier','fotografin',t('Frag Ada Whitlock nach den Platten','Ask Ada Whitlock about the plates'),t('Sie steht neben ihrer großen Kamera.','She is standing beside her big camera.'));
 if(!done('plate_given'))return at('atelier','fotografin',t('Lass dir eine Platte vom Ball zeigen','Ask to see a plate from the ball'),t('Ada Whitlock will sie nicht mehr im Haus haben.','Ada Whitlock doesn’t want them in the house any more.'));
 if(!have('plate_vision'))return at('atelier','inspect_platte',t('Halt die Platte gegen das Licht','Hold the plate up to the light'),t('Sie liegt auf dem Leuchttisch an der Nordwand.','It lies on the light table by the north wall.'));
 if(!have('silver_bath'))return at('atelier','bath',t('Untersuche die Entwicklerwannen','Examine the developing trays'),t('Sie stehen in der Dunkelkammer, hinter dem Vorhang im Osten.','They are in the dark room, behind the curtain in the east.'));
 if(!linked('thirteenth'))return go('book',t('Wer ist der dreizehnte Gast?','Who is the thirteenth guest?'),t('Verbinde im Notizbuch den Mann ohne Einladung mit den verlorenen Schatten.','In the notebook, connect the man without an invitation with the lost shadows.'));
 // The cabinet at the north gate.
 if(!have('orsolya_mews'))return at('spiegelkabinett','wahrsagerin',t('Frag die Wahrsagerin','Ask the fortune teller'),t('Madame Orsolya sitzt in ihrer Bude, links hinter dem Eingang.','Madame Orsolya is in her booth, on the left behind the entrance.'));
 if(!have('mirrors_scraped'))return at('spiegelkabinett','scraped',t('Untersuche die blinden Spiegel','Examine the blind mirrors'),t('Geh zwischen den Spiegeln hindurch nach Norden. Sie hängen an der Westwand.','Go north between the mirrors. They hang on the west wall.'));
 if(!linked('shadow_bath'))return go('book',t('Wie verschwinden die Schatten?','How do the shadows vanish?'),t('Verbinde im Notizbuch die falsch entwickelten Platten mit dem Silber der Spiegel.','In the notebook, connect the tampered plates with the silver of the mirrors.'));
 if(!linked('shadow_man'))return go('book',t('Wie bekommen die Gäste ihre Schatten zurück?','How do the guests get their shadows back?'),t('Verbinde im Notizbuch den Mann aus fremden Schatten mit dem Silberbad.','In the notebook, connect the man made of other people’s shadows with the silver bath.'));
 if(!have('owen_mews'))return at('ballsaal','student',t('Frag Owen Pike nach geborgten Schatten','Ask Owen Pike about borrowed shadows'),t('Er hat etwas darüber gelesen, in einem Buch, das er nicht lesen durfte.','He has read about it, in a book he was not supposed to read.'));
 return at('revier','marlowe',t('Nenn Marlowe den dreizehnten Gast','Name the thirteenth guest to Marlowe'),certain(s,'shadow_bath')&&certain(s,'thirteenth')?t('Du hast für beides zwei Quellen: wer, und wie.','You have two sources for both: who, and how.'):t('Sie will für beides zwei Quellen: wer, und wie.','She wants two sources for both: who, and how.'));
}
// Before a fight: what the player should know, and what a win brings.
export const notes6={
 abzug:(s,t)=>({gain:t('Verband +1','Bandage +1'),note:t('Ein Schatten braucht eine Wand oder einen Boden. Sinkt er ein, achte auf den dunklen Fleck.','A shadow needs a wall or a floor. When it sinks, watch for the dark patch.')}),
 negativ:(s,t)=>({place:t('Die Dunkelkammer','The dark room'),gain:t('Belichtungsmesser · Verband +1','Light meter · Bandage +1'),note:t('Ein Bild, das noch nicht fixiert ist, verträgt kein Licht. Deine Laterne schon.','A picture that has not been fixed cannot bear light. Your lantern can.')}),
 slime:(s,t)=>({gain:t('Schattenrest · Verband +1','Scrap of shadow · Bandage +1'),note:t('Wenn es sich hebt und niederfällt, läuft eine Welle über den Boden. Roll hindurch.','When it rises and drops, a wave runs over the floor. Roll through it.')}),
 guest:(s,t)=>({gain:t('Ansehen +4','Standing +4'),note:certain(s,'shadow_bath')?null:t('Er verschwindet in den Spiegeln und kommt aus ihnen zurück. Wer beweisen könnte, woher sein Silber stammt, wüsste, was zu tun ist.','He vanishes into the mirrors and comes back out of them. Whoever could prove where his silver comes from would know what to do.')})
};
// Said once on the way in: [flag, place, German, English, icon].
export const arrivalNotes6=[
 ['ball_seen','ballsaal','Der Ball ist seit vier Tagen vorbei. Niemand hat abgeräumt.','The ball ended four days ago. Nobody has cleared the table.'],
 ['studio_seen','atelier','Es riecht nach Äther und nassem Papier. Aus der Dunkelkammer fällt rotes Licht.','It smells of ether and wet paper. Red light falls from the dark room.'],
 ['cabinet_seen','spiegelkabinett','Dreißig Spiegel, und in jedem stehst du ein wenig anders da.','Thirty mirrors, and in each of them you stand a little differently.','eye']
];
const before=[15,9.4,Math.PI],out=['nordtor',[24,22.6,-2.2]];
// Pictures of the endings that need another place: ending id -> {at: [map, x, z, yaw], back: [map, [x, z, yaw]], keep, show(stage)}.
export const scenes6={
 c6_perfect:{at:['spiegelkabinett',...before],back:out,show:g=>g.cabinet('perfect')},
 c6_good:{at:['spiegelkabinett',...before],back:out,show:g=>g.cabinet('broken')},
 // He smiles while they take him away. The mirrors stay as they are.
 c6_early:{at:['atelier',9.6,11.6,1.2],keep:'mews',show:g=>g.cabinet('early')},
 c6_seer:{at:['spiegelkabinett',8.6,20.4,-1.8],keep:'wahrsagerin',show:g=>g.cabinet('seer')}
};
// What happens at a line of a talk: 'person/node' -> function(game).
export const talks6={
 // The hardest fight of this case lies ahead, so nobody goes there with empty pockets.
 'marlowe/showdown6':g=>{const i=g.s.items;if((i.verband||0)<4){i.verband=4;g.popup(g.t('Marlowe gibt dir Verbände aus ihrer Schublade mit.','Marlowe hands you bandages from her drawer.'),'check',4200)}},
 'fotografin/plate':g=>g.audio.play('clink'),
 'inspect_platte/vision':g=>g.audio.play('cold'),
 'kabinett6/perfect':g=>{g.audio.play('silver_pour');g.stage.pouring=true},
 'kabinett6/smash':g=>{g.audio.play('mirror_smash');g.stage.smashing=true}
};
// The closing screen of the case: [what comes next, what could have gone better, headline if nothing follows].
export const results6=(s,t,again)=>({6:()=>[
 lastCase>6?t('Ein Bankier ist ertrunken, in einem trockenen, verriegelten Zimmer.','A banker has drowned, in a dry room bolted from within.'):{
  c6_perfect:t('Zwölf Menschen werfen wieder Schatten. Sechs Fälle sind abgeschlossen.','Twelve people cast shadows again. Six cases are closed.'),
  c6_good:t('Die Spiegel sind zerbrochen, und Lucan Mews sitzt in der Zelle.','The mirrors are broken, and Lucan Mews is in a cell.'),
  c6_early:t('Lucan Mews sitzt in der Zelle, aber die Schatten blieben verschwunden.','Lucan Mews is in a cell, but the shadows were never found.'),
  c6_seer:t('Madame Orsolya war unschuldig.','Madame Orsolya was innocent.')}[s.ending6]||'',
 s.ending6==='c6_perfect'?'':({c6_good:t('Lady Ashcombe hat ihren Schatten nicht wieder. Wer weiß, was Lucan ist und woher das Silber kommt, kann ihn zurückgeben.','Lady Ashcombe did not get her shadow back. Whoever knows what Lucan is, and where the silver comes from, can return it.'),
  c6_early:t('Zwei Quellen für jeden Fakt hätten den Weg ins Kabinett geöffnet.','Two sources for each fact would have opened the way to the cabinet.'),
  c6_seer:t('Auf den Platten stand jemand, den niemand eingeladen hatte.','Someone stood on the plates whom nobody had invited.')}[s.ending6]||'')+again(6),
 s.ending6==='c6_perfect'?t('Jeder hat seinen Schatten','Everyone has their shadow'):t('Ein Gast zu viel','One guest too many')]});
