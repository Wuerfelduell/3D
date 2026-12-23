// The seventh case and, inside it, Nan's: how they start, and the guided order
// through both. As before everything can be done earlier or skipped, except
// where the original asks for proof.
import {db,tr,choose,has,certain,meets} from './case.js';
import {partOf,partOfLink,lastCase} from './case2.js';
import {way} from './case5.js';
import {sixthCase} from './case6.js';
// The evening after a well solved sixth case, for starting here directly.
export function seventhCase(){
 const s=sixthCase();
 return Object.assign(s,{honor:150,ending6:'c6_perfect',items:{...s.items,verband:5,tonikum:1,bannsalz:1},
  flags:[...new Set([...s.flags.filter(f=>!/^from_0/.test(f)),'briefed_06','travel_ballsaal','chapter_06','travel_atelier','atelier_known','plate_given','case_06_showdown','mews_beaten','case_06_closed','mews_arrested','epilogue6_seen','from_07'])],
  clues:Object.keys(db.clues).filter(k=>partOf(db.clues[k].fact)<7),links:db.deductions.filter(d=>partOfLink(d)<7&&(d.honor??2)>0).map(d=>d.id),
  quests:{...s.quests,case_06:'done'}});
}
// Both files are shut, and Marlowe has said what became of it.
const over=s=>{const f=k=>s.flags.includes(k);return f('case_07_closed')&&f('case_08_closed')&&(f('wren_arrested')?f('epilogue78_seen'):f('epilogue7_seen')&&f('epilogue8_seen'))};
export function seventhStep(s,lang='de'){
 const t=(de,en)=>choose(lang,de,en),have=k=>has(s,k),done=k=>s.flags.includes(k),linked=k=>s.links.includes(k),go=(target,text,hint,to)=>({target,text,hint,to});
 const ways={revier:t('Kehr ins Revier zurück','Return to the station'),ashgrove:t('Reise zur Ashgrove Lane','Travel to Ashgrove Lane'),docks:t('Reise zum Kanalhafen','Travel to the canal docks'),kontor_thorne:t('Reise zum Kontor Thorne','Travel to Thorne’s counting house')};
 const exits={revier:t('Verlass das Revier durch die große Doppeltür.','Leave the station through the double doors.'),ashgrove:t('Die Stadtkarte öffnest du am Westende der Straße.','Open the city map at the west end of the street.'),
  docks:t('Die Stadtkarte öffnest du am Westende des Kais.','Open the city map at the west end of the quay.'),kontor_thorne:t('Die Haustür liegt im Süden des Kontors.','The front door is in the south of the office.')};
 const through={brigid_door:[t('Betritt das Waisenhaus St. Brigid','Enter St. Brigid’s Orphanage'),t('Die Tür liegt am Südufer, ein Stück westlich der Brücke. Eine kleine Lampe brennt darüber.','The door is on the south bank, a little west of the bridge. A small lamp burns above it.')],
  brigid_out:[t('Verlass das Waisenhaus','Leave the orphanage'),t('Die Haustür liegt im Süden der Stube.','The front door is in the south of the common room.')],
  cellar_door:[t('Steig in den Keller hinab','Go down into the cellar'),t('Die schwere Tür liegt an der Westwand der Stube.','The heavy door is in the west wall of the common room.')],
  loom_up:[t('Steig wieder ins Waisenhaus hinauf','Climb back up to the orphanage'),t('Die Treppe liegt im Südwesten des Kellers.','The stairs are in the south-west of the cellar.')]};
 // A step in another place starts with the way there.
 const at=(map,target,text,hint)=>{
  if(s.map===map)return go(target,text,hint);
  const w=way(s,map);if(!w)return go('exit',ways[map]||tr(lang,db.maps[map].name),exits[s.map]||'',map);
  if(w.door){const [a,b]=through[w.door.id]||[tr(lang,w.door.prompt),t('Dort geht es weiter.','That is the way on.')];return go(w.door.id,a,b)}
  return go('exit',ways[w.to]||tr(lang,db.maps[w.to].name),exits[s.map]||t('Geh zum Ausgang. Dort öffnest du die Stadtkarte.','Go to the way out. Open the city map there.'),w.to);
 };
 const marlowe=(text,hint)=>at('revier','marlowe',text,hint||t('Sie wartet im Büro hinten rechts.','Her desk is at the back on the right.'));
 if(over(s))return lastCase===7?go('finish','',''):marlowe(t('Sprich mit Marlowe','Talk to Marlowe'),t('Sie steht am Fenster und sieht nach oben.','She stands at the window, looking up.'));
 const seven=done('case_07_closed'),eight=done('case_08_closed');
 if(seven&&eight||done('c7_wrong')&&!done('epilogue7_seen')||done('c8_wrong')&&!done('epilogue8_seen'))return marlowe(t('Berichte Marlowe','Report to Marlowe'));
 // The night in the cellar.
 if(done('case_78_showdown')){
  if(!done('traumfaden_defeated'))return at('traumkeller','weave',t('Geh durch die Fäden','Go through the threads'),t('Sie ziehen sich vor dem Webstuhl zu einer Gestalt zusammen. Verbände helfen.','They draw together into a shape before the loom. Bandages help.'));
  if(!done('wren_beaten'))return at('traumkeller','wren',t('Stell Miss Wren','Confront Miss Wren'),t('Sie sitzt am Webstuhl.','She is sitting at the loom.'));
  return at('traumkeller','webstuhl8',t('Entscheide, was aus den Fäden wird','Decide what becomes of the threads'),t('An jedem Faden hängt ein Kind.','A child hangs on every thread.'));
 }
 // The locked room, first round.
 if(!have('finch_found')||!have('finch_coal'))return at('kontor_thorne','finch',t('Frag den Kontoristen Finch','Ask Finch, the clerk'),t('Er hat Thorne gefunden. Frag auch, wie jemand hereinkam.','He found Thorne. Ask how anyone got in, too.'));
 if(!have('water_glass'))return at('kontor_thorne','thorne_desk',t('Untersuche Thornes Schreibtisch','Examine Thorne’s desk'),t('Er steht an der Nordseite des Kontors. Sieh dir das Glas an.','It is on the north side of the office. Look at the glass.'));
 if(!have('pfaendung_letter'))return at('kontor_thorne','thorne_letter',t('Lies die Briefe auf dem Pult','Read the letters on the standing desk'),t('Das Pult steht an der Wand zum Kohlenkeller.','The standing desk is by the wall to the coal cellar.'));
 if(!seven&&!have('edmund_inherit'))return at('kontor_thorne','erbe',t('Befrag den Neffen','Question the nephew'),t('Edmund Thorne sitzt im Sessel an der Westwand.','Edmund Thorne sits in the armchair by the west wall.'));
 if(!have('chute_prints'))return at('kontor_thorne','chute',t('Sieh dir den Kohlenschacht an','Look at the coal chute'),t('Er mündet hinter dem Bogen in den Kohlenkeller.','It opens into the coal cellar, beyond the arch.'));
 if(!done('ertrunkener_defeated')&&!seven)return at('kontor_thorne','drowned',t('Folge der nassen Gestalt','Follow the wet figure'),t('Sie steht mitten im Kohlenkeller und hat Thornes Gesicht.','It stands in the middle of the coal cellar and has Thorne’s face.'));
 if(!linked('d7_child')&&!seven)return go('book',t('Wie kam jemand in das verschlossene Zimmer?','How did anyone get into the locked room?'),t('Verbinde im Notizbuch die Spuren am Schacht mit dem Toten.','In the notebook, connect the prints by the chute with the dead man.'));
 // The docks: where the water comes from, and Nan.
 if(!have('hale_weed')||!seven&&!have('hale_alibi'))return at('docks','matrose',t('Zeig Hale das Wasser aus dem Glas','Show Hale the water from the glass'),t('Der Matrose flickt sein Netz vorne am Kai. Frag ihn auch nach Edmund.','The sailor is mending his net on the near side of the quay. Ask him about Edmund, too.'));
 if(!done('briefed_08'))return at('docks','nan_brigid',t('Hör dir an, was Nan bedrückt','Hear what is troubling Nan'),t('Sie sitzt weiter hinten am Kai auf ihrer Kiste.','She is sitting on her crate further along the quay.'));
 if(!linked('d7_canal')&&!seven)return go('book',t('Woher kam das Wasser?','Where did the water come from?'),t('Verbinde im Notizbuch das Kanalwasser mit dem Toten.','In the notebook, connect the canal water with the dead man.'));
 // St. Brigid.
 if(!have('clara_protest'))return at('ashgrove','sufragette',t('Frag Clara Benning nach dem Waisenhaus','Ask Clara Benning about the orphanage'),t('Sie steht mit ihren Flugblättern am Südufer, neben der Tür von St. Brigid.','She stands with her leaflets on the south bank, beside the door of St. Brigid’s.'));
 if(!eight&&!have('wren_piper'))return at('waisenhaus','gouvernante',t('Sprich mit Miss Wren','Talk to Miss Wren'),t('Die Leiterin faltet Wäsche in der Stube. Frag nach den Kindern.','The matron is folding laundry in the common room. Ask about the children.'));
 if(!have('tea_tin'))return at('waisenhaus','tea_tin',t('Sieh dir die Teedose an','Look at the tea tin'),t('Sie steht im Regal an der Nordwand der Stube.','It is on the shelf by the north wall of the common room.'));
 if(['molly_walk','molly_tea','molly_benji'].some(k=>!have(k)))return at('waisenhaus','molly',t('Hör Molly zu','Listen to Molly'),t('Sie steht wach im Schlafsaal. Frag nach ihrem Traum, nach dem Tee und nach Benji.','She is awake in the dormitory. Ask about her dream, the tea and Benji.'));
 if(!have('benji_bed'))return at('waisenhaus','benji_bed',t('Sieh dir Benjis Bett an','Look at Benji’s bed'),t('Das letzte in der Reihe an der Nordwand.','The last one in the row by the north wall.'));
 if(!have('muddy_gowns'))return at('waisenhaus','gowns',t('Sieh in den Wäschekorb','Look into the laundry basket'),t('Er steht am Ostende des Schlafsaals.','It stands at the east end of the dormitory.'));
 if(!have('thread_vision'))return at('waisenhaus','dream_threads',t('Sieh dich mit Geistsicht im Schlafsaal um','Use Spirit Sight in the dormitory'),t('Drück Q und sieh über die Betten.','Press Q and look above the beds.'));
 if(!done('piper_arrested')&&['piper_home','piper_canal','piper_thread'].some(k=>!have(k)))return at('ashgrove','rattenfaenger',t('Stell den Rattenfänger zur Rede','Confront the rat catcher'),t('Jasper Reed steht am Südufer bei der Brücke. Frag, was die Kinder am Kanal tun und wohin sie gehören.','Jasper Reed is on the south bank by the bridge. Ask what the children do at the canal and what leads them.'));
 if(!linked('d8_tea'))return go('book',t('Was lässt die Kinder wandeln?','What makes the children walk?'),t('Verbinde im Notizbuch den Abendtee mit den Schlafwandlern.','In the notebook, connect the evening tea with the sleepwalkers.'));
 if(!linked('d8_thread'))return go('book',t('Wer führt die Kinder?','Who leads the children?'),t('Verbinde im Notizbuch die Fäden mit den Schlafwandlern.','In the notebook, connect the threads with the sleepwalkers.'));
 if(!linked('link_benji'))return go('book',t('Wer kam durch den Kohlenschacht?','Who came through the coal chute?'),t('Verbinde im Notizbuch die Spuren im Kontor mit Benji.','In the notebook, connect the prints in the office with Benji.'));
 if(!linked('link_motive'))return go('book',t('Welchen Grund hatte Miss Wren?','What reason did Miss Wren have?'),t('Verbinde im Notizbuch die Räumung mit dem Abendtee.','In the notebook, connect the eviction with the evening tea.'));
 if(eight)return marlowe(t('Sag Marlowe, wie Thorne ertrunken ist','Tell Marlowe how Thorne drowned'),t('Diesmal hast du für alles zwei Quellen.','This time you have two sources for everything.'));
 return marlowe(t('Sag Marlowe, was in St. Brigid geschieht','Tell Marlowe what is happening at St. Brigid’s'),t('Du hast für alles zwei Quellen. Pack vorher Verbände ein.','You have two sources for everything. Pack some bandages first.'));
}
// Before a fight: what the player should know, and what a win brings.
export const notes7={
 drowned:(s,t)=>({place:t('Der Kohlenkeller','The coal cellar'),note:t('Seine Wellen laufen über den Boden. Roll hindurch. Wenn er versinkt, taucht er neben dir wieder auf.','His waves run over the floor. Roll through them. When he sinks away, he comes up again beside you.')}),
 weave:(s,t)=>({note:t('Das Lied zehrt an deinen Nerven, bis ein schwerer Schlag es zerreißt. Der Albtraum kommt spät.','The song wears down your composure until a heavy blow tears it. The nightmare comes late.')}),
 wren:(s,t)=>({gain:t('Ansehen +4 · Silberschere','Standing +4 · Silver shears'),note:meets(s,db.encounters.miss_wren.weak_if)?null:t('Ihr Schlaflied macht dich müde. Sie hängt an ihren Fäden, aber für den Beweis fehlt dir eine Quelle.','Her lullaby makes you drowsy. She hangs on her threads, but you are one source short.')})
};
// Said once on the way in: [flag, place, German, English, icon].
export const arrivalNotes7=[
 ['brigid_seen','waisenhaus','Neun Tassen stehen in einer Reihe. Nebenan atmen die Kinder, alle im selben Takt.','Nine cups stand in a row. Next door the children are breathing, all in the same rhythm.','eye'],
 ['loom_seen','traumkeller','Der Webstuhl arbeitet von allein. An jedem Faden hängt ein Atemzug.','The loom is working by itself. A breath hangs on every thread.','eye']
];
const stair=['waisenhaus',[4.9,12.2,Math.PI/2]];
// Pictures of the endings that need another place: ending id -> {at: [map, x, z, yaw], back: [map, [x, z, yaw]], keep, show(stage)}.
export const scenes7={
 c7_heir:{at:['kontor_thorne',9.4,11.6,Math.PI],show:g=>g.brigid('heir')},
 c7_wren:{at:['waisenhaus',19,9.4,Math.PI/2],show:g=>g.brigid('quiet')},
 c8_perfect:{at:['waisenhaus',19,9.4,Math.PI/2],back:stair,show:g=>g.brigid('awake')},
 c8_good:{at:['traumkeller',12,12,Math.PI],back:stair,show:g=>g.brigid('fire')},
 c8_early:{at:['waisenhaus',8,11,Math.PI],show:g=>g.brigid('arrest')},
 c8_piper:{at:['ashgrove',34,27.6,Math.PI/2],show:g=>g.brigid('gone')}
};
// What happens at a line of a talk: 'person/node' -> function(game).
export const talks7={
 // Two hard fights lie ahead, so nobody goes down there with empty pockets.
 'marlowe/showdown78':g=>{const i=g.s.items;if((i.verband||0)<4){i.verband=4;g.popup(g.t('Marlowe gibt dir Verbände aus ihrer Schublade mit.','Marlowe hands you bandages from her drawer.'),'check',4200)}},
 'rattenfaenger/thread':g=>g.audio.play('flute'),
 'matrose/weed':g=>g.audio.play('splash'),
 'webstuhl8/perfect':g=>{g.audio.play('threadcut');g.stage.cutting=true},
 'webstuhl8/burn':g=>{g.audio.play('loomfire');g.stage.burning=true}
};
// The closing screen of the case: [what comes next, what could have gone better, headline if nothing follows].
export const results7=(s,t,again)=>({7:()=>{
 const e=s.ending8,good=e==='c8_perfect',wren=s.flags.includes('wren_arrested');
 return [lastCase>7?t('Am hellen Mittag steht ein Stern über der Stadt.','In broad daylight a star stands over the city.'):
  good?t('Die Kinder von St. Brigid schlafen durch, und Benji hat keine Angst mehr im Dunkeln. Zwei Akten sind geschlossen.','The children of St. Brigid’s sleep through the night, and Benji is no longer afraid of the dark. Two files are closed.'):
  e==='c8_good'?t('Der Webstuhl ist verbrannt, und die Kinder wandern nicht mehr. Benji schweigt.','The loom has burned, and the children no longer walk. Benji does not speak.'):
  wren?t('Miss Wren sitzt in ihrer Zelle. Benji hat niemand gefunden.','Miss Wren sits in her cell. Nobody has found Benji.'):t('In Ashgrove geht ein Kind barfuß zum Kanal, und niemand sieht es.','In Ashgrove a child walks barefoot to the canal, and nobody sees it.'),
  good?'':(e==='c8_good'?t('Wer weiß, dass Benji im Kontor war, kann die Fäden einzeln durchschneiden.','Whoever knows that Benji was in the office can cut the threads one by one.'):t('Zwei Quellen für die Fäden und für Miss Wrens Grund hätten den Weg in den Keller geöffnet.','Two sources for the threads and for Miss Wren’s reason would have opened the way to the cellar.'))+again(7),
  good?t('Alle sind aufgewacht','Everyone has woken up'):t('Nicht alle sind aufgewacht','Not everyone has woken up')];
}});
