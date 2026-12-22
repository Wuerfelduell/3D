// The fourth case: how it starts, and the guided order through it. As before
// everything can be done earlier or skipped, except where the original asks
// for proof.
import {db,choose,has,sources,certain} from './case.js';
import {partOf,partOfLink,lastCase} from './case2.js';
import {thirdCase} from './case3.js';
// The evening after a well solved third case, for starting here directly.
export function fourthCase(){
 const s=thirdCase();
 return Object.assign(s,{honor:112,ending3:'c3_perfect',items:{...s.items,verband:4,tonikum:1,glocke:1},
  flags:[...s.flags.filter(f=>f!=='from_03'),'briefed_03','chapter_03','travel_docks','hester_awake','closed_02_talk','cell_reported','rook_lore','barnaby_free','case_03_raid','raid_open','hall_seen','price_bandage','tobias_told','ghost_spoken','zealots_defeated','rook_defeated','case_03_closed','rook_arrested','bell_secured','epilogue3_seen','from_04'],
  clues:Object.keys(db.clues).filter(k=>partOf(db.clues[k].fact)<4),links:db.deductions.filter(d=>partOfLink(d)<4&&d.id!=='holt_guilty').map(d=>d.id),
  quests:{...s.quests,case_03:'done',barnaby_case:'done',cell_knock:'done',drowned:'done'}});
}
export function fourthStep(s,lang='de'){
 const t=(de,en)=>choose(lang,de,en),have=k=>has(s,k),done=k=>s.flags.includes(k),linked=k=>s.links.includes(k),active=k=>s.quests[k]==='active',go=(target,text,hint,to)=>({target,text,hint,to});
 const under=have('trapdoor_marks'),doors={
  theater_door:[t('Betritt das Lumen-Theater','Enter the Lumen Theatre'),t('Die Doppeltür unter dem beleuchteten Vordach, im Norden des Platzes.','The double doors under the lit canopy, on the north side of the square.')],
  tower_door:[t('Betritt den Uhrturm','Enter the clock tower'),t('Die Bogentür am Fuß des Turms, östlich vom Theater.','The arched door at the foot of the tower, east of the theatre.')],
  manhole:[t('Steig in die alten Gaskanäle','Climb down into the old gas mains'),t('Der offene Kanaldeckel liegt im Südosten des Platzes, bei Mott.','The open manhole is in the south-east of the square, beside Mott.')],
  theater_out:[t('Verlass das Theater','Leave the theatre'),t('Die Bühnentür liegt ganz im Westen.','The stage door is at the far west end.')],
  trapdoor_down:[t('Steig durch die Falltür','Go down through the trapdoor'),t('Sie liegt in der Mitte der Bühne.','It is in the middle of the stage.')],
  tower_out:[t('Verlass den Uhrturm','Leave the clock tower'),t('Die Treppe liegt im Süden der Uhrkammer.','The stairs are at the south end of the clock room.')],
  cellar:[t('Steig in den Keller hinab','Go down into the cellar'),t('Die Kellertür liegt in der Südostecke der Uhrkammer.','The cellar door is in the south-east corner of the clock room.')],
  ladder:[t('Steig wieder hinauf','Climb back up'),t('Die Leiter ist am Westende des Kanals.','The ladder is at the west end of the main.')],
  to_theater:[t('Steig hinauf zur Bühne','Climb up to the stage'),t('Unter der Falltür, im Westen des Kanals.','Below the trapdoor, in the west of the main.')],
  to_tower:[t('Folge dem Gang zum Uhrturm','Follow the passage to the clock tower'),t('Die Eisentür liegt am Ostende des Kanals.','The iron door is at the east end of the main.')]};
 const ways={revier:t('Kehr ins Revier zurück','Return to the station'),nordtor:t('Reise zum Nordtor','Travel to the North Gate'),sternwarte:t('Reise zur Sternwarte','Travel to the observatory')};
 // Which door leads on, from the place you are in to the place you need.
 const hop={nordtor:{theater:'theater_door',uhrturm:'tower_door',gaskanaele:'manhole'},theater:{gaskanaele:under?'trapdoor_down':'theater_out',else:'theater_out'},
  uhrturm:{gaskanaele:under||have('mott_plan')?'cellar':'tower_out',else:'tower_out'},gaskanaele:{theater:'to_theater',uhrturm:'to_tower',else:'ladder'}};
 // A step in another place starts with the way there.
 const at=(map,target,text,hint)=>{
  if(s.map===map)return go(target,text,hint);
  const way=hop[s.map],door=way&&(way[map]||way.else);if(door)return go(door,...doors[door]);
  if(s.map==='crypt')return go('stairs',t('Steig wieder hinauf','Climb back up'),t('Die Treppe liegt am Südende der Krypta.','The stairs are at the south end of the crypt.'));
  const to=['theater','uhrturm','gaskanaele'].includes(map)?'nordtor':map;
  return go('exit',ways[to],{revier:t('Verlass das Revier durch die große Doppeltür.','Leave the station through the double doors.'),ebba:t('Das Friedhofstor liegt im Süden. Dort öffnest du die Stadtkarte.','The graveyard gate is in the south. Open the city map there.'),
   nordtor:t('Die Stadtkarte öffnest du am Westende des Platzes.','Open the city map at the west end of the square.'),docks:t('Die Stadtkarte öffnest du am Westende des Kais.','Open the city map at the west end of the quay.'),
   sternwarte:t('Die Tür der Sternwarte liegt im Süden.','The door of the observatory is in the south.')}[s.map]||t('Die Stadtkarte öffnest du am Westende der Straße.','Open the city map at the west end of the street.'),to);
 };
 const starling=()=>at('sternwarte','astronom',t('Bring Starling seine Splitter','Bring Starling his shards'),t('Er wartet unter der Kuppel neben dem Teleskop.','He is waiting under the dome beside the telescope.'));
 if(done('case_04_closed')){
  if(done('epilogue4_seen')&&lastCase===4)return go('finish','','');
  if(s.items.sternsplitter>0&&active('starglass')&&!done('epilogue4_seen'))return starling();
  return done('epilogue4_seen')?at('revier','marlowe',t('Sprich mit Marlowe','Talk to Marlowe'),t('Sie hat eine neue Akte vor sich.','She has a new file in front of her.')):at('revier','marlowe',t('Berichte Marlowe','Report to Marlowe'),t('Sie wartet im Büro hinten rechts.','Her desk is at the back on the right.'));
 }
 // 3:33 is near.
 if(done('case_04_showdown')){
  if(!done('felix_beaten'))return at('uhrturm','felix',t('Stell Felix Dunmore im Uhrturm','Confront Felix Dunmore in the clock tower'),t('Er steht oben vor dem Zifferblatt, zwischen den Zahnrädern.','He is standing before the dial, among the gears.'));
  if(active('starglass')&&!done('shards_found'))return at('uhrturm','shards',t('Such Starlings Splitter','Look for Starling’s shards'),t('Im Werkzeugregal an der Westwand glitzert etwas.','Something glitters on the tool shelf by the west wall.'));
  return at('uhrturm','vials',t('Kümmere dich um die Phiolen','See to the phials'),certain(s,'vials_choir')?t('Du weißt, wie das Glas die Stimmen hält. Öffne sie im Takt der Uhr.','You know how the glass holds the voices. Open them in time with the clock.'):t('Das Regal steht rechts vom Zifferblatt.','The shelf stands to the right of the dial.'));
 }
 if(!have('fenwick_throat')&&s.map==='revier')return at('revier','fenwick',t('Frag Dr. Fenwick nach der Diva','Ask Dr. Fenwick about the diva'),t('Er hat Madame Varenne untersucht. Du findest ihn im Krankenzimmer ganz rechts.','He examined Madame Varenne. He is in the infirmary on the far right.'));
 if(!done('read_playbill')&&!have('diva_singing'))return at('nordtor','playbill',t('Lies das Theaterplakat','Read the playbill'),t('Die Plakatsäule steht links vor dem Lumen-Theater.','The poster column stands to the left of the Lumen Theatre.'));
 // The stage of the Lumen.
 if(!have('diva_singing')||!have('diva_felix'))return at('theater','diva',t('Befrage Madame Varenne','Question Madame Varenne'),t('Sie sitzt in ihrer Garderobe, ganz rechts neben der Bühne. Frag nach jener Nacht und nach ihrem Souffleur.','She is in her dressing room, on the far right of the stage. Ask about that night and about her prompter.'));
 if(!have('mirror_frost'))return at('theater','mirror_table',t('Untersuche den Schminkspiegel','Examine the dressing mirror'),t('Er steht an der Ostwand der Garderobe.','It stands by the east wall of the dressing room.'));
 if(!have('prompter_box'))return at('theater','prompter',t('Sieh in den Souffleurkasten','Look into the prompter’s box'),t('Die kleine Haube vorn in der Mitte der Bühne.','The small hood at the front of the stage, in the middle.'));
 if(!s.quests.masked_thief||!s.seen['maskenmacher/accused']&&!done('mask_returned'))return at('theater','maskenmacher',t('Sprich mit dem Maskenmacher Pell','Talk to Pell the mask maker'),t('Er arbeitet links hinter der Bühne. Die Polizei hält ihn für den Täter.','He works on the left behind the stage. The police think he did it.'));
 // Who wears the stolen mask.
 if(active('masked_thief')){
  if(!done('crabb_caught')){
   if(!have('diva_crabb'))return at('theater','diva',t('Frag die Diva nach Feinden','Ask the diva about enemies'),t('Wer am Theater hat einen Grund, sich zu verkleiden?','Who at the theatre has a reason to wear a disguise?'));
   if(!have('rack_coat'))return at('theater','rack',t('Durchsuch den Kostümständer','Search the costume rack'),t('Er steht hinten links, nahe bei Pells Werkbank.','It stands at the back on the left, near Pell’s bench.'));
   return at('theater','masked',t('Stell den Maskenspieler','Confront the masked player'),t('Er steht im Bühnenlicht, als hätte er auf dich gewartet.','He is standing in the stage light, as if he had been waiting for you.'));
  }
  if(!done('mask_returned'))return at('theater','maskenmacher',t('Gib Pell seine Maske zurück','Give Pell his mask back'),t('Er steht an seiner Werkbank links hinter der Bühne.','He is at his bench on the left behind the stage.'));
 }
 if(!have('trapdoor_marks'))return at('theater','trapdoor',t('Untersuche den Bühnenboden','Examine the stage floor'),t('In der Mitte der Bühne ist etwas über die Bretter geschleift worden.','In the middle of the stage something has been dragged across the boards.'));
 if(!linked('felix_thief'))return go('book',t('Wer stiehlt die Stimmen?','Who is stealing the voices?'),t('Verbinde im Notizbuch, was der Diva geschah, mit dem Jungen aus Veys Chor.','In the notebook, connect what happened to the diva with the boy from Vey’s choir.'));
 // What lies between theatre and tower.
 if(!have('mott_plan')||!done('mott_valve_tip')&&!done('gasgeist_defeated'))return at('nordtor','gaswerker',t('Frag Mott nach den Gaskanälen','Ask Mott about the gas mains'),t('Er hockt am offenen Kanaldeckel im Südosten. Frag nach einem Weg zum Theater und nach dem Gesang.','He is squatting by the open manhole in the south-east. Ask about a way to the theatre, and about the singing.'));
 if(!have('ezra_tones'))return at('nordtor','turmwaechter',t('Frag Ezra nach der Turmuhr','Ask Ezra about the tower clock'),t('Der Glöckner steht vor dem Turm, mit Watte in den Ohren.','The bell ringer stands outside the tower, with cotton wool in his ears.'));
 if(!done('gasgeist_defeated'))return at('gaskanaele','gasgeist',t('Folge dem Gang unter dem Platz','Follow the passage below the square'),t('In der Mitte singt etwas im Gas. Motts Ventil hilft.','In the middle, something is singing in the gas. Mott’s valve will help.'));
 // The clock room.
 if(!have('hettie_gears')||!have('hettie_alibi')&&sources(s,'mask_maker').length===1||!s.quests.clockwork)return at('uhrturm','uhrmacherin',t('Sprich mit der Uhrmacherin Hettie','Talk to Hettie the clockmaker'),t('Ihre Werkbank steht in der Südwestecke. Frag nach dem Schlagwerk, nach Pell und nach dem Lärm in der Nacht.','Her bench is in the south-west corner. Ask about the chimes, about Pell, and about the noise at night.'));
 if(!have('tower_vial'))return at('uhrturm','vial',t('Sieh zwischen den Zahnrädern nach','Look between the gears'),t('Links vom Zifferblatt glimmt etwas im Räderwerk.','To the left of the dial, something glimmers in the works.'));
 if(active('clockwork')){
  if(!done('clockwork_stopped'))return at('uhrturm','clockguard',t('Halt den Uhrwerkwächter an','Stop the clockwork guard'),t('Der Aufzugschlüssel sitzt im Rücken. Nach jedem Schlag stockt das Werk.','The winding key is in his back. After every blow the works jam.'));
  return at('uhrturm','uhrmacherin',t('Sag Hettie, dass der Wächter stillsteht','Tell Hettie the guard has stopped'),t('Sie wartet an ihrer Werkbank.','She is waiting at her bench.'));
 }
 if(!linked('tower_lair'))return go('book',t('Wohin gehen die Stimmen?','Where do the voices go?'),t('Verbinde im Notizbuch den Weg unter dem Theater mit dem Schlagwerk.','In the notebook, connect the way below the theatre with the chimes.'));
 // What the glass can do.
 if(!have('starling_glass')||!s.quests.starglass)return at('sternwarte','astronom',t('Frag Professor Starling nach dem Glas','Ask Professor Starling about the glass'),t('Er steht unter der Kuppel neben dem Teleskop. Frag, was Sternglas kann und was ihm fehlt.','He is under the dome beside the telescope. Ask what star glass can do, and what he is missing.'));
 if(!linked('vials_choir'))return go('book',t('Wie hält man eine Stimme fest?','How do you hold on to a voice?'),t('Verbinde im Notizbuch die Phiolen mit den drei Tönen der Uhr.','In the notebook, connect the phials with the three notes of the clock.'));
 if(sources(s,'voice_stolen').length<2)return at('revier','fenwick',t('Frag Dr. Fenwick nach der Diva','Ask Dr. Fenwick about the diva'),t('Er hat Madame Varenne untersucht.','He examined Madame Varenne.'));
 return at('revier','marlowe',t('Nenn Marlowe den Stimmendieb','Name the voice thief to Marlowe'),certain(s,'felix_thief')&&certain(s,'tower_lair')?t('Du hast für beides zwei Quellen: wer, und wo.','You have two sources for both: who, and where.'):t('Sie will für beides zwei Quellen: wer, und wo.','She wants two sources for both: who, and where.'));
}
// Before a fight: what the player should know, and what a win brings.
export const notes4={
 gasgeist:(s,t)=>({gain:t('Verband +1','Bandage +1'),note:s.flags.includes('mott_valve_tip')?null:t('Aus dem Rohr strömt immer neues Gas. Mott oben am Kanaldeckel kennt das Ventil.','More and more gas streams from the pipe. Mott, up by the manhole, knows the valve.')}),
 clockguard:(s,t)=>({gain:t('Verbände +2','Bandages +2')}),
 masked:(s,t)=>({gain:t('Ansehen +2 · Pells Maske · Verband +1','Standing +2 · Pell’s mask · Bandage +1'),note:t('Er liebt große Gesten. Wer sich davon nicht ablenken lässt, sieht jeden Stoß kommen.','He loves big gestures. Whoever keeps a cool head sees every thrust coming.')}),
 felix:(s,t)=>({note:certain(s,'vials_choir')?null:t('Fremde Stimmen umgeben ihn. Wer wüsste, wie die Phiolen und das Schlagwerk zusammenhängen, könnte sie durcheinanderbringen.','Stolen voices surround him. Whoever knew how the phials and the chimes belong together could throw them into disorder.')})
};
// Said once on the way in: [flag, place, German, English, icon].
export const arrivalNotes4=[
 ['theater_seen','theater','Auf der Bühne brennt noch Licht. Im Saal sitzt niemand. Fast sieht es aus, als hörte trotzdem jemand zu.','The stage lights are still burning. The house is empty. It almost looks as if someone were listening all the same.'],
 ['main_seen','gaskanaele','Gelber Dunst hängt im Gang. Weiter vorn singt etwas drei Töne.','Yellow haze hangs in the passage. Further on, something is singing three notes.'],
 ['tower_seen','uhrturm','Das Zifferblatt leuchtet von innen. Die Zeiger stehen auf 3:33, und doch tickt es.','The dial is lit from within. Its hands stand at 3:33, and still it ticks.']
];
// Pictures of the endings that need another place: ending id -> {at: [map, x, z, yaw], back: [map, [x, z, yaw]], keep, show(stage)}.
export const scenes4={
 c4_perfect:{at:['uhrturm',15,12.4,Math.PI],show:stage=>stage.release(true)},
 c4_good:{at:['uhrturm',15,12.4,Math.PI],show:stage=>stage.release(false)},
 c4_early:{at:['theater',14,11.6,1.2],show:stage=>stage.taken('souffleur')},
 c4_mask:{at:['theater',9.6,8.4,-1.9],show:stage=>stage.taken('maskenmacher')}
};
// What happens at a line of a talk: 'person/node' -> function(game).
export const talks4={
 'marlowe/showdown4':g=>g.audio.play('bell'),
 'vials/perfect':g=>g.audio.play('phial_open'),
 'vials/smash':g=>g.audio.play('phials_smashed'),
 'phiole/ok':g=>g.audio.play('cold')
};
// The closing screen of the case: [what comes next, what could have gone better].
export const results4=(s,t,again)=>({4:()=>[t('Die Spur führt in die Glockengießerei Brannock.','The trail leads to the Brannock bell foundry.'),s.ending4==='c4_perfect'?'':
 ({c4_good:t('Manche Stimme kam nur als Krächzen zurück. Wer Glas und Uhr versteht, kann sie heil befreien.','Some voices came back only as a croak. Whoever understands glass and clock can free them whole.'),
  c4_early:t('Die gestohlenen Stimmen blieben verschwunden.','The stolen voices were never found.'),c4_mask:t('Jonas Pell war unschuldig.','Jonas Pell was innocent.')}[s.ending4]||'')+again(4),s.flags.includes('voices_returned')?t('Die Stimmen sind frei','The voices are free'):t('Fortsetzung folgt','To be continued')]});
