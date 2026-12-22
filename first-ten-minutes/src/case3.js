// The third case: how it starts, and the guided order through it. As before
// everything can be done earlier or skipped, except where the original asks
// for proof.
import {db,choose,has,sources,certain,refuted} from './case.js';
import {partOf,partOfLink,secondCase} from './case2.js';
// The evening after a well solved second case, for starting here directly.
export function thirdCase(){
 const s=secondCase();
 return Object.assign(s,{honor:88,ending2:'c2_perfect',items:{...s.items,verband:3,bannsalz:1},
  flags:[...s.flags.filter(f=>f!=='from_02'),'reported_01','briefed_02','travel_ebba','chapter_02','crypt_known','crypt_open','crypt_seen','got_salt','box_destroyed','warden_defeated','hester_found','hester_saved','ritual_broken','medallion_returned','case_02_closed','from_03'],
  clues:Object.keys(db.clues).filter(k=>partOf(db.clues[k].fact)<3),links:db.deductions.filter(d=>partOfLink(d)<3).map(d=>d.id),
  quests:{...s.quests,report_01:'done',case_02:'done',medallion:'done'}});
}
export function thirdStep(s,lang='de'){
 const t=(de,en)=>choose(lang,de,en),have=k=>has(s,k),done=k=>s.flags.includes(k),linked=k=>s.links.includes(k),likely=k=>sources(s,k).length>=2,go=(target,text,hint,to)=>({target,text,hint,to});
 const ways={revier:t('Kehr ins Revier zurück','Return to the station'),ashgrove:t('Reise zur Ashgrove Lane','Travel to Ashgrove Lane'),ebba:t('Reise zur Ruine von St. Ebba','Travel to the ruins of St. Ebba'),docks:t('Reise zum Kanalhafen','Travel to the canal docks')};
 // A step in another place starts with the way there.
 const at=(map,target,text,hint)=>{
  if(s.map===map)return go(target,text,hint);
  if(s.map==='crypt')return go('stairs',t('Steig wieder hinauf','Climb back up'),t('Die Treppe liegt am Südende der Krypta.','The stairs are at the south end of the crypt.'));
  if(s.map==='warehouse')return go('out',t('Verlass das Lagerhaus','Leave the warehouse'),t('Das Tor zum Kai liegt im Süden.','The gate to the quay is in the south.'));
  if(map==='warehouse'){if(s.map==='docks')return go('door7',t('Betritt Lagerhaus 7','Enter warehouse 7'),t('Das Doppeltor mit der großen Sieben, nördlich vom Kai.','The double doors with the big seven, north of the quay.'));map='docks'}
  return go('exit',ways[map],{revier:t('Verlass das Revier durch die große Doppeltür.','Leave the station through the double doors.'),ashgrove:t('Die Stadtkarte öffnest du am Westende der Straße.','Open the city map at the west end of the street.'),
   ebba:t('Das Friedhofstor liegt im Süden. Dort öffnest du die Stadtkarte.','The graveyard gate is in the south. Open the city map there.'),docks:t('Die Stadtkarte öffnest du am Westende des Kais.','Open the city map at the west end of the quay.')}[s.map],map);
 };
 if(done('case_03_closed'))return done('epilogue3_seen')?at('revier','marlowe',t('Sprich mit Marlowe','Talk to Marlowe'),t('Sie hat eine neue Akte vor sich.','She has a new file in front of her.')):at('revier','marlowe',t('Berichte Marlowe','Report to Marlowe'),t('Sie wartet im Büro hinten rechts.','Her desk is at the back on the right.'));
 // The raid has begun.
 if(done('case_03_raid')){
  if(!done('zealots_defeated')){
   if(!done('price_bandage'))return at('docks','price_docks',t('Sprich mit Constable Price','Talk to Constable Price'),t('Er wartet mit der Laterne vor Lagerhaus 7 und hat Verbandszeug dabei.','He is waiting with his lantern outside warehouse 7, and he has bandages.'));
   if(!done('tobias_told')&&!s.quests.drowned)return at('docks','tobias',t('Frag den Mann am Wasser','Ask the man by the water'),t('Er steht am Kai zwischen Lagerhaus und Kran und starrt in den Kanal.','He is standing on the quay between warehouse and crane, staring into the canal.'));
   if(s.quests.drowned==='active')return done('ghost_spoken')?at('docks','tobias',t('Sag Tobias, was mit Nate geschah','Tell Tobias what happened to Nate'),t('Er steht noch immer am Wasser.','He is still standing by the water.')):
    at('docks','ghost',t('Prüf den Steg mit Geistsicht','Use Spirit Sight on the pier'),t('Geh auf den westlichen Steg bis ans Ende und drück Q.','Walk to the end of the western pier and press Q.'));
   return at('warehouse','zealots',t('Stell dich dem Chor','Face the choir'),t('Zwei in grauen Kutten versperren den Weg zum Altar.','Two in grey robes bar the way to the altar.'));
  }
  if(!done('rook_defeated'))return at('warehouse','rook_final',t('Stell Rook zur Rede','Confront Rook'),t('Er steht vor dem Altar.','He is standing before the altar.'));
  return at('warehouse','vey',t('Sprich mit Miriam Vey','Talk to Miriam Vey'),t('Sie ist hinter dem Altar hervorgetreten.','She has stepped out from behind the altar.'));
 }
 // At the station: what the crypt left behind.
 if(!have('fenwick_fibres'))return at('revier','fenwick',t('Sprich mit Dr. Fenwick','Talk to Dr. Fenwick'),t('Er ist im Krankenzimmer ganz rechts. Frag, was er in der Krypta gefunden hat.','He is in the infirmary on the far right. Ask what he found in the crypt.'));
 if(done('hester_awake')&&!have('hester_coat'))return at('revier','hester_awake',t('Frag Hester, woran sie sich erinnert','Ask Hester what she remembers'),t('Sie sitzt auf der Pritsche im Krankenzimmer.','She is sitting on the cot in the infirmary.'));
 if(!done('barnaby_free')&&(!s.quests.cell_knock||!s.quests.barnaby_case))return at('revier','barnaby',t('Sprich mit Barnaby','Talk to Barnaby'),t('Er sitzt in der Zelle. Frag nach dem Klopfen, und warum er einsitzt.','He is in the cell. Ask about the knocking, and why he is locked up.'));
 if(!have('cell_sigil'))return at('revier','cell_sigil',t('Prüf die Zellengitter mit Geistsicht','Use Spirit Sight on the cell bars'),t('Drück Q und sieh auf die Gitter vor Barnabys Zelle.','Press Q and look at the bars of Barnaby’s cell.'));
 if(!done('cell_reported'))return at('revier','marlowe',t('Melde Marlowe das Zeichen am Gitter','Report the mark on the bars to Marlowe'),t('Jemand aus dem Revier hat es geritzt.','Someone from the station scratched it.'));
 if(s.honor>=50&&!have('marlowe_bell'))return at('revier','marlowe',t('Frag Marlowe nach einer Glocke','Ask Marlowe about a bell'),t('Sie vertraut dir inzwischen genug, um davon zu erzählen.','By now she trusts you enough to talk about it.'));
 if(!have('ash_boots'))return at('revier','boots',t('Sieh dir das Stiefelregal an','Look at the boot rack'),t('Es steht an der Südwand, rechts von der großen Tür.','It stands by the south wall, to the right of the big doors.'));
 if(!have('duty_roster'))return at('revier','roster',t('Schlag das Dienstbuch auf','Open the duty roster'),t('Es liegt auf dem langen Tisch in der Mitte des Reviers.','It lies on the long table in the middle of the station.'));
 if(!have('rook_holt'))return at('revier','rook',t('Hör dir an, was Constable Rook sagt','Hear what Constable Rook has to say'),t('Er steht bei der Tür.','He is standing near the doors.'));
 if(!have('planted_note'))return at('revier','holt_desk',t('Sieh in Holts Schublade nach','Look in Holt’s drawer'),t('Sie gehört zum Tresen des Wachhabenden.','It is part of the duty sergeant’s counter.'));
 if(!have('pimm_ledger'))return at('revier','pimm',t('Prüf bei Miss Pimm, wo Holt nachts war','Ask Miss Pimm where Holt was at night'),t('Sie sitzt im Archiv hinten links.','She sits in the archive at the back on the left.'));
 if(!have('holt_rook')||!done('rook_lore'))return at('revier','holt',t('Sprich mit Sergeant Holt','Talk to Sergeant Holt'),t('Frag nach Rooks Herkunft, und sag ihm, dass du von den Nächten im Hospital weißt.','Ask where Rook comes from, and tell him you know about his nights at the hospital.'));
 if(!linked('rook_mole'))return go('book',t('Wer im Revier arbeitet für Vey?','Who at the station works for Vey?'),t('Verbinde im Notizbuch, wer Hester trug, mit dem, was du über Rook weißt.','In the notebook, connect who carried Hester with what you know about Rook.'));
 if(!have('rook_locker'))return at('revier','locker',t('Öffne Rooks Spind','Open Rook’s locker'),t('Die Spinde stehen an der Südwand.','The lockers stand by the south wall.'));
 // Ashgrove: who missed Rook, and what goes on at the docks.
 if(!have('price_rook'))return at('ashgrove','price',t('Frag Price nach Rooks Wachen','Ask Price about Rook’s watches'),t('Er steht am Westende des Südufers.','He is at the west end of the south bank.'));
 if(!have('halloway_oil')||s.quests.barnaby_case==='active'&&!have('halloway_candles'))return at('ashgrove','halloway',t('Frag Halloway nach Silber','Ask Halloway about silver'),t('Wer zahlt mit Chorsilber, und woher sind die Leuchter im Fenster?','Who pays in choir silver, and where did the candlesticks in his window come from?'));
 if(done('kit_informant')&&!have('kit_rook'))return at('ashgrove','kit_late',t('Frag Kit nach nächtlichen Polizisten','Ask Kit about constables at night'),t('Er treibt sich am Ostende der Straße herum.','He hangs around the east end of the street.'));
 if(!have('pip_docks'))return at('ashgrove','pip',t('Frag Pip, wo er sonst verkauft','Ask Pip where else he sells papers'),t('Der Zeitungsjunge kommt weit herum.','The newsboy gets around.'));
 if(!linked('choir_docks'))return go('book',t('Wohin geht Rook in seinen Nächten?','Where does Rook go at night?'),t('Verbinde im Notizbuch Rook mit dem Treffpunkt des Chors.','In the notebook, connect Rook with the place where the choir meets.'));
 // St. Ebba: the boy he was, and the bell.
 if(!have('anselm_rook')||s.quests.barnaby_case==='active'&&!have('anselm_candles'))return at('ebba','anselm',t('Befrage Küster Anselm','Question Anselm the sexton'),t('Er steht in der Kapelle. Frag nach Thomas Rook und nach den Silberleuchtern.','He is in the chapel. Ask about Thomas Rook and about the silver candlesticks.'));
 if(!have('bell_missing'))return at('ebba','bell',t('Untersuche den Glockenstuhl','Examine the bell frame'),t('Er steht verkohlt im Südosten der Kapelle.','It stands charred in the south-east of the chapel.'));
 if(!have('agnes_rook')||!have('agnes_bell'))return at('ebba','agnes',t('Sprich mit Agnes Crane','Talk to Agnes Crane'),t('Sie steht am Grab ihres Mannes, westlich vom Hauptweg. Frag nach Rook und nach Miriams Plan.','She is by her husband’s grave, west of the main path. Ask about Rook and about Miriam’s plan.'));
 if(!linked('vey_bell'))return go('book',t('Wo ist die Glocke von St. Ebba?','Where is the bell of St. Ebba?'),t('Verbinde im Notizbuch Veys Ritual mit dem Treffpunkt des Chors.','In the notebook, connect Vey’s ritual with the place where the choir meets.'));
 if(s.quests.barnaby_case==='active'&&likely('barnaby_innocent'))return at('revier','holt',t('Leg Holt die Beweise für Barnaby vor','Show Holt the proof for Barnaby'),t('Zwei Zeugen sagen, dass die Leuchter nie gestohlen wurden.','Two witnesses say the candlesticks were never stolen.'));
 return at('revier','marlowe',t('Nenn Marlowe den Maulwurf','Give Marlowe the mole’s name'),certain(s,'rook_mole')&&certain(s,'choir_docks')?t('Du hast für beides zwei Quellen: wer, und wo.','You have two sources for both: who, and where.'):t('Sie will für beides zwei Quellen: wer, und wo.','She wants two sources for both: who, and where.'));
}
