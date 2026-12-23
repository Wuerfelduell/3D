// The fifth case: how it starts, and the guided order through it. As before
// everything can be done earlier or skipped, except where the original asks
// for proof.
import {db,tr,choose,has,sources,certain,refuted,meets} from './case.js';
import {partOf,partOfLink,destinations,doors,lastCase} from './case2.js';
import {fourthCase} from './case4.js';
// The evening after a well solved fourth case, for starting here directly.
export function fifthCase(){
 const s=fourthCase();
 return Object.assign(s,{honor:118,ending3:s.ending3||'c3_perfect',ending4:'c4_perfect',items:{...s.items,verband:5,tonikum:1,bannsalz:1},
  flags:[...new Set([...s.flags.filter(f=>!/^from_0/.test(f)),'briefed_03','travel_docks','chapter_03','cell_reported','barnaby_free','case_03_raid','raid_open','hall_seen','zealots_defeated','rook_defeated','tobias_told','case_03_closed','rook_arrested','briefed_04','travel_nordtor','travel_sternwarte','chapter_04','case_04_showdown','case_04_closed','felix_arrested','voices_returned','epilogue3_seen','epilogue4_seen','from_05'])],
  clues:Object.keys(db.clues).filter(k=>partOf(db.clues[k].fact)<5),links:db.deductions.filter(d=>partOfLink(d)<5&&(d.honor??2)>0).map(d=>d.id),
  quests:{...s.quests,case_03:'done',case_04:'done'}});
}
// The first thing to use on the way to another place: a door, or the way out to the city map.
export function way(s,map){
 const from={[s.map]:null},queue=[s.map];
 while(queue.length){
  const m=queue.shift(),things=db.maps[m]?.interactables||[];if(m===map)return from[m];
  for(const o of things)if(doors[o.id]&&meets(s,o.visible_if)&&meets(s,o.lock)&&!(doors[o.id].map in from)){from[doors[o.id].map]=from[m]||{door:o};queue.push(doors[o.id].map)}
  if(things.some(o=>o.id==='exit'&&meets(s,o.visible_if)))for(const to of destinations(s))if(!(to in from)){from[to]=from[m]||{to};queue.push(to)}
 }
 return null;
}
export function fifthStep(s,lang='de'){
 const t=(de,en)=>choose(lang,de,en),have=k=>has(s,k),done=k=>s.flags.includes(k),linked=k=>s.links.includes(k),go=(target,text,hint,to)=>({target,text,hint,to});
 const ways={revier:t('Kehr ins Revier zurück','Return to the station'),ashgrove:t('Reise zur Ashgrove Lane','Travel to Ashgrove Lane'),ebba:t('Reise zur Ruine von St. Ebba','Travel to the ruins of St. Ebba'),docks:t('Reise zum Kanalhafen','Travel to the canal docks'),
  giesserei:t('Reise zur Glockengießerei Brannock','Travel to Brannock’s bell foundry'),nordtor:t('Reise zum Nordtor','Travel to the North Gate'),sternwarte:t('Reise zur Sternwarte','Travel to the observatory')};
 const exits={revier:t('Verlass das Revier durch die große Doppeltür.','Leave the station through the double doors.'),ashgrove:t('Die Stadtkarte öffnest du am Westende der Straße.','Open the city map at the west end of the street.'),
  ebba:t('Das Friedhofstor liegt im Süden. Dort öffnest du die Stadtkarte.','The graveyard gate is in the south. Open the city map there.'),docks:t('Die Stadtkarte öffnest du am Westende des Kais.','Open the city map at the west end of the quay.'),
  giesserei:t('Das Tor der Gießerei liegt im Süden.','The foundry gate is in the south.')};
 const through={vey_door:[t('Betritt das Haus Vey','Enter the Vey house'),t('Die Tür mit dem Schild VEY liegt am Nordufer, gegenüber der Brücke.','The door with the sign VEY is on the north bank, across from the bridge.')],vey_out:[t('Verlass das Haus Vey','Leave the Vey house'),t('Die Haustür liegt im Süden des Salons.','The front door is in the south of the parlour.')],
  kammer:[t('Steig in die Resonanzkammer hinab','Go down into the resonance chamber'),t('Brannock hat die Luke im Osten der Gießerei geöffnet.','Brannock has opened the hatch in the east of the foundry.')],up:[t('Steig wieder in die Gießerei hinauf','Climb back up to the foundry'),t('Die Treppe liegt im Süden der Kammer.','The stairs are in the south of the chamber.')],
  out:[t('Verlass das Lagerhaus','Leave the warehouse'),t('Das Tor zum Kai liegt im Süden.','The gate to the quay is in the south.')],stairs:[t('Steig wieder hinauf','Climb back up'),t('Die Treppe liegt am Südende der Krypta.','The stairs are at the south end of the crypt.')]};
 // A step in another place starts with the way there.
 const at=(map,target,text,hint)=>{
  if(s.map===map)return go(target,text,hint);
  const w=way(s,map);if(!w)return go('exit',ways[map]||tr(lang,db.maps[map].name),exits[s.map]||'',map);
  if(w.door){const [a,b]=through[w.door.id]||[tr(lang,w.door.prompt),t('Dort geht es weiter.','That is the way on.')];return go(w.door.id,a,b)}
  return go('exit',ways[w.to]||tr(lang,db.maps[w.to].name),exits[s.map]||t('Geh zum Ausgang. Dort öffnest du die Stadtkarte.','Go to the way out. Open the city map there.'),w.to);
 };
 if(done('case_05_closed'))return done('epilogue5_seen')?(lastCase===5?go('finish','',''):at('revier','marlowe',t('Sprich mit Marlowe','Talk to Marlowe'),t('Sie hat eine neue Akte vor sich.','She has a new file in front of her.'))):at('revier','marlowe',t('Berichte Marlowe','Report to Marlowe'),t('Sie wartet im Büro hinten rechts.','Her desk is at the back on the right.'));
 // The night of the new moon.
 if(done('case_05_showdown')){
  if(!done('bronzeengel_defeated'))return at('resonanzkammer','angel',t('Stell den bronzenen Engel','Face the bronze angel'),t('Er steht mitten in der Kammer. Verbände helfen, und schwere Schläge brechen die Bronze auf.','It stands in the middle of the chamber. Bandages help, and heavy blows crack the bronze.'));
  if(!done('vey_beaten'))return at('resonanzkammer','miriam',t('Stell Miriam Vey','Confront Miriam Vey'),t('Sie steht vor der Glocke.','She is standing before the bell.'));
  if(linked('for_lilian')&&done('lilian_promise')&&!done('lilian_told'))return at('resonanzkammer','glocke5',t('Sag Miriam, was Lilian will','Tell Miriam what Lilian wants'),t('Du hast es dem Mädchen versprochen.','You promised the girl.'));
  return at('resonanzkammer','glocke5',t('Tritt vor die Glocke','Step up to the bell'),certain(s,'break_bell')&&s.items.stimmgabel_silber?t('Halt Hetties Stimmgabel an den Rand.','Hold Hettie’s tuning fork to the rim.'):t('Sie darf nicht schlagen.','It must not ring.'));
 }
 // The foundry, first round.
 if(!have('giessform_seen'))return at('giesserei','mould',t('Untersuche die Gussform','Examine the mould'),t('Sie steht zerschlagen in der Grube in der Mitte der Halle.','It stands broken in the pit in the middle of the hall.'));
 if(!have('tam_night'))return at('giesserei','nachtwaechter',t('Frag den Nachtwächter','Ask the night watchman'),t('Tam Pruett steht rechts vom Tor.','Tam Pruett is standing to the right of the gate.'));
 if(!have('ledger_mv'))return at('giesserei','ledger',t('Lies Brannocks Auftragsbuch','Read Brannock’s order book'),t('Es liegt auf der Werkbank im Osten der Halle.','It lies on the workbench in the east of the hall.'));
 if(!have('brannock_lady')||!have('brannock_hour'))return at('giesserei','brannock',t('Stell Meister Brannock zur Rede','Confront Master Brannock'),t('Er steht bei der Werkbank. Halt ihm vor, was in seinem Buch steht, und frag, wo die Glocke hängt.','He is by the workbench. Show him what his book says, and ask where the bell hangs.'));
 // The docks: what came out of the chimney, and who saw the lady.
 if(!have('ben_slag'))return at('docks','kaminkehrer',t('Frag den Kaminkehrer','Ask the chimney sweep'),t('Ben Sotheby steht vorne am Kai. Er war auf dem Dach der Gießerei.','Ben Sotheby is on the near side of the quay. He has been on the foundry roof.'));
 if(!have('nan_face'))return at('docks','kind_streuner',t('Frag Nan nach der Schleierfrau','Ask Nan about the veiled lady'),t('Sie sitzt weiter hinten am Kai auf einer Kiste, unter der Laterne.','She is sitting on a crate further along the quay, under the lamp.'));
 // Ashgrove: seven women in white, and a house where nobody sings any more.
 if(!have('emil_fog'))return at('ashgrove','kuenstler',t('Frag den Maler, was er sieht','Ask the painter what he sees'),t('Emil Szabo steht mit seiner Staffelei am Kanal, kurz vor der Brücke.','Emil Szabo stands at his easel by the canal, just before the bridge.'));
 if(!have('oda_face'))return at('haus_vey','oda_vey',t('Sprich mit Oda Vey','Talk to Oda Vey'),t('Miriams Schwester steht im Salon. Frag, ob sie Miriam gesehen hat.','Miriam’s sister is in the parlour. Ask whether she has seen Miriam.'));
 if(!have('chorliste_seen'))return at('haus_vey','choir_list',t('Such zwischen den Noten','Search among the sheet music'),t('Der Notenschrank steht an der Nordwand des Salons.','The music cabinet stands by the north wall of the parlour.'));
 if(!have('diary_lilian'))return at('haus_vey','diary',t('Lies Miriams Tagebuch','Read Miriam’s diary'),t('Es liegt auf dem Schreibtisch.','It is lying on the desk.'));
 if(!have('echo_lilian')||!done('lilian_promise'))return at('haus_vey','lilian_echo',t('Sieh dich mit Geistsicht in Lilians Zimmer um','Use Spirit Sight in Lilian’s room'),t('Drück Q und sieh zum Bett. Dann versprich ihr, was sie sich wünscht.','Press Q and look at the bed. Then promise her what she asks for.'));
 if(!have('martha_robes'))return at('ashgrove','waescherin',t('Frag die Wäscherin nach den sieben Frauen','Ask the laundress about the seven women'),t('Martha Doyle wäscht am Südufer, gleich hinter der Brücke.','Martha Doyle does her washing on the south bank, just past the bridge.'));
 if(!linked('voice_bell'))return go('book',t('Was wurde in der Gießerei gegossen?','What was cast in the foundry?'),t('Verbinde im Notizbuch die neue Glocke mit den sieben Stimmen.','In the notebook, connect the new bell with the seven voices.'));
 if(!linked('veiled_vey'))return go('book',t('Wer steckt unter dem Schleier?','Who is under the veil?'),t('Verbinde im Notizbuch die Mieterin der Gießerei mit dem geliehenen Gesicht.','In the notebook, connect the woman who rented the foundry with the borrowed face.'));
 if(!linked('for_lilian'))return go('book',t('Wozu braucht Vey sieben Stimmen?','What does Vey need seven voices for?'),t('Verbinde im Notizbuch die Stimmen mit Lilian.','In the notebook, connect the voices with Lilian.'));
 // How to break it: three people at the North Gate know about bells.
 if(!have('ezra_hum'))return at(home('turmwaechter'),'turmwaechter',t('Frag Ezra nach der Glocke','Ask Ezra about the bell'),t('Der Turmwächter am Nordtor hört Dinge, die sonst keiner hört.','The tower keeper at the North Gate hears things nobody else does.'));
 if(!have('hettie_flaw'))return at(home('uhrmacherin'),'uhrmacherin',t('Frag Hettie, wie man eine Glocke bricht','Ask Hettie how to break a bell'),t('Die Uhrmacherin arbeitet im Uhrturm.','The clockmaker works in the clock tower.'));
 if(!have('starling_flaw'))return at(home('astronom'),'astronom',t('Frag Professor Starling nach Resonanz','Ask Professor Starling about resonance'),t('Er steht am Teleskop der Sternwarte.','He is by the telescope of the observatory.'));
 if(!linked('break_bell'))return go('book',t('Wie hält man die Glocke auf?','How can the bell be stopped?'),t('Verbinde im Notizbuch die Stunde des ersten Schlags mit dem falschen Ton.','In the notebook, connect the hour of the first stroke with the false note.'));
 return at('revier','marlowe',t('Sag Marlowe, wo die Glocke hängt','Tell Marlowe where the bell hangs'),t('Du hast für alles zwei Quellen. Pack vorher Verbände ein.','You have two sources for everything. Pack some bandages first.'));
}
// Where somebody with these lines stands, whatever name the place gives them.
function home(who){return Object.keys(db.maps).find(m=>[...db.maps[m].npcs,...db.maps[m].interactables].some(n=>n.id===who))}
// Before a fight: what the player should know, and what a win brings.
export const notes5={
 guard:(s,t)=>({note:t('Solange er den Ton hält, zehrt er an deinen Nerven. Ein schwerer Schlag bricht ihn ab.','While he holds the note it wears down your composure. A heavy blow cuts it off.')}),
 eater:(s,t)=>({place:t('Lilians Zimmer','Lilian’s room'),note:t('Wenn es ganz still wird, ist er nicht fort. Achte auf den Mund.','When everything goes silent, it has not left. Watch for the mouth.')}),
 angel:(s,t)=>({note:t('Seine Bronze wird hart, bis ein schwerer Schlag sie aufbricht. Durch die Klangringe am Boden rollst du hindurch.','Its bronze hardens until a heavy blow cracks it. Roll through the rings of sound on the floor.')}),
 miriam:(s,t)=>({gain:t('Ansehen +5','Standing +5'),note:meets(s,db.encounters.miriam.weak_if)?null:t('Ihr Wiegenlied schläfert dich ein. Wer den falschen Ton kennt, könnte es brechen. Aber für den Beweis fehlt dir eine Quelle.','Her lullaby puts you to sleep. Whoever knows the false note could break it. But you are one source short.')})
};
// Said once on the way in: [flag, place, German, English, icon].
export const arrivalNotes5=[
 ['vey_house_seen','haus_vey','Alles hier liegt unter Tüchern. Nur eine Tür steht offen.','Everything here lies under dust sheets. Only one door stands open.','eye'],
 ['chamber_seen','resonanzkammer','Der Boden summt. Mitten im Raum steht ein Engel aus frischer Bronze.','The floor is humming. In the middle of the room stands an angel of fresh bronze.','eye']
];
const chamber=[13,12.4,Math.PI],up=['giesserei',[24.2,16.3,-1.2]];
// Pictures of the endings that need another place: ending id -> {at: [map, x, z, yaw], back: [map, [x, z, yaw]], keep, show(stage)}.
export const scenes5={
 c5_perfect:{at:['resonanzkammer',...chamber],back:up,show:g=>g.vault('perfect')},
 c5_good:{at:['resonanzkammer',...chamber],back:up,show:g=>g.vault('broken')},
 // Nobody was there when it rang. That is the picture.
 c5_early:{at:['resonanzkammer',...chamber],show:g=>g.vault('rung')},
 c5_rust:{at:['resonanzkammer',...chamber],show:g=>g.vault('rung')}
};
// What happens at a line of a talk: 'person/node' -> function(game).
export const talks5={
 // Two hard fights lie ahead, so nobody goes down there with empty pockets.
 'marlowe/showdown5':g=>{const i=g.s.items;if((i.verband||0)<4){i.verband=4;g.popup(g.t('Marlowe gibt dir Verbände aus ihrer Schublade mit.','Marlowe hands you bandages from her drawer.'),'check',4200)}},
 'kaminkehrer/slag':g=>g.audio.play('clink'),
 'lilian_echo/start':g=>g.audio.play('cold'),
 'lilian_echo/promise':g=>{g.audio.play('song');g.stage.leaving=true},
 'glocke5/lilian':g=>g.audio.play('song'),
 'glocke5/perfect':g=>{g.audio.play('fork');g.stage.cracking=true},
 'glocke5/smash':g=>g.audio.play('burst')
};
// The closing screen of the case: [what comes next, what could have gone better, headline if nothing follows].
export const results5=(s,t,again)=>({5:()=>[
 lastCase>5?t('Auf einer Fotoplatte steht ein Gast, den niemand eingeladen hat. Die Spur führt in die Villa Ashcombe.','On a photographic plate stands a guest nobody invited. The trail leads to the Ashcombe villa.'):{c5_perfect:t('Sieben Frauen singen wieder in Ashgrove, und unter der Stadt ist es still. Fünf Fälle sind abgeschlossen, und Kettlegate schläft ruhiger.','Seven women are singing again in Ashgrove, and beneath the city all is quiet. Five cases are closed, and Kettlegate sleeps easier.'),
  c5_good:t('Die Glocke ist zerbrochen, aber Miriam Vey ist fort.','The bell is broken, but Miriam Vey is gone.'),
  c5_early:t('Die Glocke hat geschlagen, und niemand war dort.','The bell rang, and nobody was there.'),
  c5_rust:t('Die Glocke hat geschlagen, während Price die Falschen verhaftete.','The bell rang while Price arrested the wrong men.')}[s.ending5]||'',
 s.ending5==='c5_perfect'?'':(s.ending5==='c5_good'?t('Ein falscher Ton hätte die Stimmen befreit. Hettie im Uhrturm und Professor Starling kennen ihn.','A false note would have freed the voices. Hettie in the clock tower and Professor Starling know it.'):t('Zwei Quellen für jeden Fakt hätten den Weg in die Kammer geöffnet.','Two sources for each fact would have opened the way to the chamber.'))+again(5),
 {c5_perfect:t('Der Chor schweigt','The choir is silent')}[s.ending5]||t('Der Chor ist nicht verstummt','The choir has not fallen silent')]});
