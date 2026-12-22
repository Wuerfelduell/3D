// Where people and things stand in the fourth case, in metres. x is east, z is
// south. Same fields as in plans.js.
export const plans4={
 // The square inside the north gate: theatre and clock tower in the north, the gate in the east.
 nordtor:{
  bounds:[2.2,6.35,55,25.6],step:()=>'stone',
  at:{exit:[2.7,12],theater_door:[15,6.2],tower_door:[34,6.2],manhole:[41,19.6],playbill:[9.4,8.4],clockface:[29.6,10.8],
   turmwaechter:[37.4,8.2],gaswerker:[42.7,18.7],lehrling:[47.2,9.4]},
  reach:{exit:2.6,theater_door:2.5,tower_door:2.4,manhole:2.2,playbill:2.1,clockface:2.2},
  high:{exit:2.2,theater_door:2.2,tower_door:2.1,manhole:.7,playbill:1.6,clockface:1.9},
  face:{turmwaechter:'down',gaswerker:'left',lehrling:'down'}
 },
 // On the stage of the Lumen: the dark house lies in the south, behind the footlights.
 theater:{
  bounds:[2.8,3.4,33,14.5],step:()=>'wood',
  at:{out:[3.3,12.4],diva:[29.7,9.3],souffleur:[20.8,12],maskenmacher:[6.3,6.6],mirror_table:[31.4,6.4],prompter:[18,14.1],trapdoor:[18,9.2],trapdoor_down:[18,9.2],
   rack:[9.6,4],masked:[22.8,7.2]},
  reach:{out:2.3,mirror_table:2.2,prompter:2.2,trapdoor:2.1,trapdoor_down:2.1,rack:2.1,masked:2.8},
  high:{out:1.9,mirror_table:1.6,prompter:.7,trapdoor:.4,trapdoor_down:.4,rack:1.7,masked:2.1,diva:1.6},
  face:{diva:'left',souffleur:'left',maskenmacher:'right'}
 },
 // The clock room: the lit dial in the north wall, Hettie's bench in the south-west.
 uhrturm:{
  bounds:[2.6,3,27.4,21.4],step:()=>'wood',
  at:{out:[15,21.2],cellar:[24.4,20.8],uhrmacherin:[6.4,18.7],vial:[9.3,4.5],shards:[3.3,7.6],guard:[15,11.6],felix:[15,9],vials:[20.6,4.4]},
  reach:{out:2.3,cellar:2.2,vial:2.2,shards:2.1,guard:3,felix:4.2,vials:2.3},
  high:{out:1.9,cellar:1.2,vial:1.5,shards:1.3,guard:2.4,felix:2,vials:1.7},
  face:{uhrmacherin:'right'}
 },
 // The old main, from the ladder in the west to the cellar of the tower in the east.
 gaskanaele:{
  bounds:[2.6,3.2,41.4,13.2],step:()=>'stone',
  at:{ladder:[3.1,7],to_theater:[9,5.2],to_tower:[41,7],wall:[31.2,5.9],gasgeist:[22,8.2]},
  reach:{ladder:2.2,to_theater:2.1,to_tower:2.3,wall:2.1,gasgeist:3.1},
  high:{ladder:1.9,to_theater:1.9,to_tower:1.9,wall:1.3,gasgeist:2.2},
  face:{}
 },
 // The round room under the dome.
 sternwarte:{
  bounds:[3.2,3.2,18.8,18.8],step:()=>'wood',
  at:{exit:[11,18.5],astronom:[14.7,9.6],scope:[9.2,12.2],charts:[5.6,6.2]},
  reach:{exit:2.3,scope:2,charts:2.1},
  high:{exit:1.9,scope:1.5,charts:1.3},
  face:{astronom:'left'}
 }
};
// The floors where the fights happen. They stay empty and flat.
export const stageRing={x0:11,z0:4.8,x1:25,z1:13.6};
export const towerRing={x0:6.2,z0:7,x1:23.8,z1:16.8};
export const gasRing={x0:15.2,z0:4,x1:29,z1:12.4};
