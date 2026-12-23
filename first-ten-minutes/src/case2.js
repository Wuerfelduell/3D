// The second case: how it starts, and the guided order through it. Everything
// can be done earlier or skipped, except where the original asks for proof.
import {db,choose,has,sources,certain,newCase} from './case.js';
import {arrivals4,doors4,side4} from './plans4.js';
import {arrivals5,doors5,side5} from './plans5.js';
import {arrivals6,doors6,side6} from './plans6.js';
import {arrivals7,doors7,side7} from './plans7.js';
import {arrivals9,doors9,side9} from './plans9.js';
import {sideFacts} from './plans-side.js';
// Counts up by itself as soon as Marlowe has the next file.
export const lastCase=[9,7,6,5,4].find(n=>db.dialogues.marlowe.nodes['brief_0'+n]);
// Case 7 holds the original's cases 7 and 8, so 9 comes next.
export const order=[1,2,3,4,5,6,7,9].filter(n=>n<=lastCase),following=n=>n===7?9:n+1;
export const chapter=s=>order.findLast(n=>n>1&&s.flags.includes('briefed_0'+n))||1;
// Cases are numbered from 1. The first ending is s.ending, the second s.ending2, and so on.
export const caseNumber=id=>+(/^case_0(\d)$/.exec(id)?.[1]||0);
export const endingSlot=id=>caseNumber(id)>1?'ending'+caseNumber(id):'ending';
// Which case a fact belongs to in the notebook.
const late={barnaby_thief:3,barnaby_innocent:3,cell_eye:3,...side4,...side5,...side6,...side7,...side9,...sideFacts};
export const partOf=fact=>caseNumber(db.facts[fact].case)||late[fact]||1;
export const partOfLink=d=>caseNumber(d.case)||late[d.id]||1;
// Where the city map can take you, and where you arrive: x, z, direction.
export const arrivals={revier:[18.2,14.8,Math.PI-.361],ashgrove:[2,10,Math.PI*.5],ebba:[32,35.4,Math.PI],docks:[5,12.4,Math.PI*.5],...arrivals4,...arrivals5,...arrivals6,...arrivals7,...arrivals9};
export const destinations=s=>Object.keys(arrivals).filter(k=>k!==s.map&&(['revier','ashgrove'].includes(k)||s.flags.includes('travel_'+k))&&!(k==='sternwarte'&&s.flags.includes('travel_krater')));
// Doors that lead straight from one place into the next.
export const doors={crypt_door:{map:'crypt',at:[13,15.4,Math.PI]},stairs:{map:'ebba',at:[32,11.7,0]},door7:{map:'warehouse',at:[15,16.7,Math.PI]},out:{map:'docks',at:[33,9.6,0]},...doors4,...doors5,...doors6,...doors7,...doors9};
// The evening after a well solved first case, for starting here directly.
export function secondCase(){
 const s=newCase();
 return Object.assign(s,{stage:'report',location:[27.3,6.4],yaw:Math.PI,honor:51,ending:'c1_good',items:{...s.items,verband:3,bannsalz:1},
  flags:[...s.flags,'briefed_01','training_done','kit_resolved','kit_informant','hound_lore','hound_defeated','case_01_closed','elias_rescued','spiritHint','from_02'],
  clues:Object.keys(db.clues).filter(k=>partOf(db.clues[k].fact)===1),links:db.deductions.filter(d=>d.case==='case_01').map(d=>d.id),
  quests:{arrival:'done',case_01:'done',fog_hound:'done',pickpocket:'done',report_01:'active'}});
}
export function secondStep(s,lang='de'){
 const t=(de,en)=>choose(lang,de,en),have=k=>has(s,k),done=k=>s.flags.includes(k),linked=k=>s.links.includes(k),go=(target,text,hint,to)=>({target,text,hint,to});
 // A step in another place starts with the way there.
 const at=(map,target,text,hint)=>{
  if(s.map===map)return go(target,text,hint);
  if(s.map==='crypt')return go('stairs',t('Steig wieder hinauf','Climb back up'),t('Die Treppe liegt am Südende der Krypta.','The stairs are at the south end of the crypt.'));
  if(map==='crypt'){if(s.map==='ebba')return go('crypt_door',t('Steig in die Krypta hinab','Go down into the crypt'),t('Die Steinplatte vor dem Altar liegt über der Treppe.','The slab before the altar covers the stairs.'));map='ebba'}
  const hint_=s.map==='revier'?t('Verlass das Revier durch die große Doppeltür.','Leave the station through the double doors.'):s.map==='ebba'?t('Das Friedhofstor liegt im Süden. Dort öffnest du die Stadtkarte.','The graveyard gate is in the south. Open the city map there.'):t('Die Stadtkarte öffnest du am Westende der Straße.','Open the city map at the west end of the street.');
  return map==='ebba'?go('exit',t('Reise zur Ruine von St. Ebba','Travel to the ruins of St. Ebba'),hint_,'ebba'):go('exit',t('Kehr ins Revier zurück','Return to the station'),hint_,'revier');
 };
 if(done('case_02_closed'))return at('revier','marlowe',t('Sprich mit Marlowe','Talk to Marlowe'),t('Sie hat eine neue Akte vor sich.','She has a new file in front of her.'));
 const been=['hester_diary','ivy_saw_moll','open_grave','anselm_grave','anselm_song','hymn_sheet'].some(have);
 // Still at the station: what can be learned here before you leave.
 if(s.map==='revier'&&!been){
  if(done('elias_rescued')&&!have('song_memory'))return go('elias',t('Frag Elias nach dem Lied','Ask Elias about the song'),t('Er ruht sich in der Mitte des Reviers aus.','He is resting in the middle of the station.'));
  if(s.honor>=35&&!have('fire_report'))return go('archive_a',t('Lies die Akte über St. Ebba','Read the file on St. Ebba'),t('Der Aktenschrank steht hinter Miss Pimm.','The filing cabinet is behind Miss Pimm.'));
 }
 if(!have('ivy_saw_moll')||!have('hester_diary')||!s.quests.medallion)return at('ebba','ivy',t('Sprich mit Hesters Schwester Ivy','Talk to Hester’s sister Ivy'),t('Frag nach der Nacht, nach Hesters Sachen und ob ihr etwas fehlt.','Ask about that night, about Hester’s things, and whether anything is missing.'));
 if(!have('open_grave'))return at('ebba','grave',t('Untersuche das geöffnete Grab','Examine the opened grave'),t('Die Kindergräber liegen im Westen, neben dem gelben Lehmhaufen.','The children’s graves are in the west, beside the heap of yellow clay.'));
 if(done('kit_informant')&&!have('kit_moll_night'))return at('ebba','kit_ebba',t('Hör dir an, was Kit gesehen hat','Hear what Kit has seen'),t('Er wartet am Westende des Friedhofs.','He is waiting at the west end of the graveyard.'));
 if(!have('anselm_grave')||!have('anselm_song')||!have('anselm_silver'))return at('ebba','anselm',t('Befrage Küster Anselm','Question Anselm the sexton'),t('Er steht in der Kapelle. Frag nach dem Grab, nach der Nacht und nach einem Verdacht.','He is in the chapel. Ask about the grave, about the night, and whom he suspects.'));
 if(s.quests.medallion==='active'&&!have('medallion'))return at('ebba','medallion',t('Such Hesters Medaillon','Look for Hester’s locket'),t('Etwas glänzt im Staub der Kapelle.','Something glints in the dust of the chapel.'));
 if(!have('hymn_sheet'))return at('ebba','hymn',t('Sieh dir den Altar an','Look at the altar'),t('Dort liegt ein Notenblatt.','A sheet of music is lying there.'));
 if(!linked('lured_by_vey'))return go('book',t('Warum kam Hester hierher?','Why did Hester come here?'),t('Verbinde im Notizbuch, was sie rief und wessen Lied es ist.','In the notebook, connect what called her and whose song it is.'));
 if(!have('cold_draft')&&!have('moll_confession'))return at('ebba','draft',t('Prüf den Altarraum mit Geistsicht','Use Spirit Sight before the altar'),t('Drück Q und sieh auf die Steinplatte vor dem Altar.','Press Q and look at the slab before the altar.'));
 if(!have('moll_shovel'))return at('ebba','shovel',t('Finde den Spaten mit der Kerbe','Find the spade with the notch'),t('Der Schuppen des Totengräbers steht im Osten.','The gravedigger’s shed is in the east.'));
 if(!have('vey_payment'))return at('ebba','jacket',t('Durchsuch die Jacke am Schuppen','Search the jacket by the shed'),t('Sie hängt links vom Schuppen an einem Pfosten.','It hangs from a post to the left of the shed.'));
 if(!linked('grave_for_vey'))return go('book',t('Wer öffnete das Grab, und für wen?','Who opened the grave, and for whom?'),t('Verbinde im Notizbuch den Gräber mit seinem Lohn.','In the notebook, connect the digger with his pay.'));
 if(!have('moll_confession'))return at('ebba','moll',t('Stell Moll zur Rede','Confront Moll'),t('Sag ihm, wer ihn bezahlt hat.','Tell him who paid him.'));
 if(!done('got_salt')&&!done('warden_defeated'))return at('ebba','anselm',t('Bitte Anselm um Schutz','Ask Anselm for protection'),t('Er hat etwas gegen Unheiliges.','He has something against the unholy.'));
 if(!have('box_engraving'))return at('crypt','musicbox',t('Untersuche die Spieldose auf dem Altar','Examine the music box on the altar'),t('Geh an der Wand entlang um den Wächter herum. Komm ihm nicht zu nah.','Keep to the wall and walk round the warden. Don’t get too close.'));
 if(!linked('vey_motive'))return go('book',t('Was will Vey wirklich?','What does Vey really want?'),t('Verbinde im Notizbuch das Wiegenlied mit Lilian.','In the notebook, connect the lullaby with Lilian.'));
 if(!done('box_destroyed'))return at('crypt','musicbox',t('Zerschlag die Spieldose','Smash the music box'),t('Ohne ihre Melodie wird der Wächter schwächer.','Without its melody the warden grows weaker.'));
 if(!done('warden_defeated'))return at('crypt','warden',t('Besieg den Aschewächter','Defeat the Ashen Warden'),t('Er steht zwischen dir und Hester. Bannsalz und Verbände helfen.','He stands between you and Hester. Warding salt and bandages help.'));
 if(!done('hester_found'))return at('crypt','hester',t('Geh zu Hester','Go to Hester'),t('Sie steht im Kreis vor dem Altar.','She stands in the circle before the altar.'));
 if(s.map!=='revier'&&have('medallion')&&!done('medallion_returned'))return at('ebba','ivy',t('Bring Ivy das Medaillon','Bring Ivy the locket'),t('Sie wartet am Friedhofstor.','She is waiting at the graveyard gate.'));
 // A second source for what Vey wants, if your standing opens the file.
 if(!certain(s,'vey_motive')&&!have('fire_report')&&s.honor>=35)return at('revier','archive_a',t('Such im Archiv nach dem Brand','Look up the fire in the archive'),t('Für Veys Absicht fehlt dir noch eine zweite Quelle. Der Aktenschrank steht hinter Miss Pimm.','You still need a second source for what Vey wants. The filing cabinet is behind Miss Pimm.'));
 return at('revier','marlowe',t('Sag Marlowe, was mit Hester geschah','Tell Marlowe what happened to Hester'),t('Nenn ihr alles, was du sicher weißt.','Tell her everything you know for certain.'));
}
