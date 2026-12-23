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
  at:{theater_out:[3.3,12.4],diva:[29.7,9.3],souffleur:[20.8,12],maskenmacher:[6.3,6.6],mirror_table:[31.4,6.4],prompter:[18,14.1],trapdoor:[18,9.2],trapdoor_down:[18,9.2],
   rack:[9.6,4],masked:[22.8,7.2]},
  reach:{theater_out:2.3,mirror_table:2.2,prompter:2.2,trapdoor:2.1,trapdoor_down:2.1,rack:2.1,masked:2.8},
  high:{theater_out:1.9,mirror_table:1.6,prompter:.7,trapdoor:.4,trapdoor_down:.4,rack:1.7,masked:2.1,diva:1.6},
  face:{diva:'left',souffleur:'left',maskenmacher:'right'}
 },
 // The clock room: the lit dial in the north wall, Hettie's bench in the south-west.
 uhrturm:{
  bounds:[2.6,3,27.4,21.4],step:()=>'wood',
  at:{tower_out:[15,21.2],cellar:[24.4,20.8],uhrmacherin:[6.4,18.7],vial:[9.3,4.5],shards:[3.3,7.6],clockguard:[9.8,13],felix:[15,9],vials:[20.6,4.4],phiole:[9.3,4.5]},
  reach:{tower_out:2.3,cellar:2.2,vial:2.2,shards:2.1,clockguard:3,felix:4.2,vials:2.3},
  high:{tower_out:1.9,cellar:1.2,vial:1.5,shards:1.3,clockguard:2.4,felix:2,vials:1.7},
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
// Opponents who stand in the way before the fight: half their width, and how high they are for the camera.
export const stands4={clockguard:['uhrturm',.5,2],felix:['uhrturm',.35,1.7],masked:['theater',.35,1.7],gasgeist:['gaskanaele',1.1,.05]};
// The floors where the fights happen. They stay empty and flat.
export const stageRing={x0:11,z0:4.8,x1:25,z1:13.6};
export const towerRing={x0:6.2,z0:7,x1:23.8,z1:16.8};
export const gasRing={x0:15.6,z0:4.5,x1:28.8,z1:11.9};
const PI=Math.PI;
// More people and things in places that exist already.
export const extra4={},moved4={},inside4={},facing4={};
// City map: where you arrive, and where the pin sits in percent.
export const arrivals4={nordtor:[5,12.6,PI/2],sternwarte:[11,16.6,PI]},spots4={nordtor:[44.4,17.8],sternwarte:[85.8,11.9]};
export const doors4={theater_door:{map:'theater',at:[5.8,12.4,PI/2]},theater_out:{map:'nordtor',at:[15,9.3,0]},tower_door:{map:'uhrturm',at:[15,19.3,PI]},tower_out:{map:'nordtor',at:[34,9.3,0]},
 manhole:{map:'gaskanaele',at:[4.9,7,PI/2]},ladder:{map:'nordtor',at:[40.2,17.7,-1.5]},trapdoor_down:{map:'gaskanaele',at:[9.6,6.9,PI/2]},to_theater:{map:'theater',at:[18,11.2,.35]},
 to_tower:{map:'uhrturm',at:[22.8,19.1,-2.3]},cellar:{map:'gaskanaele',at:[39.3,7,-PI/2]}};
// The trapdoor under the stage opens before your eyes the first time.
export const opening4={trapdoor_down:{flag:'trap_open',time:2.3,run:g=>g.audio.play('trapdoor')}};
export const rivals4={
 gasgeist:{encounter:'gasgeist',map:'gaskanaele',at:[20.4,8,PI/2],lost:{map:'gaskanaele',at:[4.9,7,PI/2]},back:[17,8,PI/2],line:p=>p.x>19.1&&p.x<24.9},
 clockguard:{encounter:'uhrwerkwaechter',map:'uhrturm',at:[14,14.6,-2.4],lost:{map:'uhrturm',at:[15,19.3,PI]},back:[13.6,16.4,-2.4]},
 masked:{encounter:'maskenspieler',map:'theater',at:[17,10.8,2],lost:{map:'theater',at:[5.8,12.4,PI/2]},back:[16.6,10.6,2]},
 felix:{encounter:'felix_fight',map:'uhrturm',at:[15.4,12.4,2.7],lost:{map:'uhrturm',at:[15,19.3,PI]},back:[15,16.6,PI]}
};
// Where the camera may stand in a fight.
export const rooms4={gasgeist:{x0:14.8,x1:29.4,z0:4.1,z1:12.4},clockguard:{x0:4.6,x1:25.4,z0:4.7,z1:19},masked:{x0:9.6,x1:26.4,z0:4.1,z1:17.4},felix:{x0:4.6,x1:25.4,z0:4.7,z1:19}};
// Facts of the side story that belong to this case in the notebook.
export const side4={finn_masks:4,crabb_masks:4};
// The opponents and where they are fought. Names and rhythm of every attack
// come from the original encounters. Rules: fight-rules.js.
export const arenas4={
 gasgeist:{arena:{...gasRing},start:[17,8.2,22,8.2]},
 clockguard:{arena:{...towerRing},start:[15,15.6,13.4,11.6]},
 masked:{arena:{...stageRing},start:[16.2,10.6,21.4,8.4]},
 felix:{arena:{...towerRing},start:[15,15.4,15,9]}
};
export const foes4={
 // The ghost of the leaking main. Mott's valve keeps it from filling up again.
 // Gas burns: a flash of the lantern while it gathers blows it apart, and
 // whoever stands too close with it.
 gasgeist:{trail:[.5,.42,.12],hp:830,radius:.55,poise:160,speed:1.9,near:2.7,rest:[.6,1.4],howls:true,reform:.92,fuel:105,moves:{
  breath:{damage:20,hits:[[.9,1.04],[1.3,1.44]],end:2.2,reach:3.1,arc:.62,lunge:1,range:[0,4.6],weight:3,fuel:true},
  flicker:{damage:8,hits:[[.62,.72],[1.02,1.12],[1.42,1.52],[1.82,1.92]],end:2.78,reach:2.25,arc:.95,lunge:.28,range:[0,3.2],weight:2.5},
  burst:{damage:42,hits:[[2,2.16]],end:3.05,reach:3.45,arc:4,lunge:0,range:[0,4.6],weight:2,heavy:true,fuel:true}
 }},
 // The clockwork guard. It turns slowly and jams after every attack. Hettie
 // knows where the winding key sits: in its back.
 clockguard:{trail:[.8,.58,.26],hp:1220,radius:.55,poise:220,speed:1.7,near:2.6,rest:[.74,1.27],howls:true,turn:1.9,jam:[1.64,1.22],key:true,moves:{
  tick:{damage:22,hits:[[1,1.15]],end:1.55,reach:2.75,arc:.95,lunge:2,range:[0,4.8],weight:3,opens:true},
  quarter:{damage:10,hits:[[.62,.72],[1.02,1.12],[1.42,1.52],[1.82,1.92]],end:2.38,reach:2.35,arc:1,lunge:.55,range:[0,3.7],weight:2.6,opens:true},
  hour:{damage:44,hits:[[2.1,2.26]],end:2.7,reach:3.35,arc:4,lunge:0,range:[0,4.4],weight:2,heavy:true,opens:true}
 }},
 // The masked player fences like an actor: far lunges, big gestures.
 masked:{people:true,hp:900,radius:.4,poise:135,speed:2.6,near:2.8,rest:[.6,1.25],howls:true,dazzle:.7,moves:{
  thrust:{damage:18,hits:[[.8,.93]],end:1.5,reach:2.75,arc:.6,lunge:2.6,range:[0,5],weight:3,pose:'attack'},
  feint:{damage:15,hits:[[.65,.76],[1.4,1.54]],end:2.2,reach:2.65,arc:.72,lunge:1.5,range:[0,4.2],weight:3,pose:'attack'},
  finale:{damage:29,hits:[[1.8,1.95]],end:3.05,reach:2.85,arc:.5,lunge:5.2,range:[2.2,9],weight:2.4,pose:'finale',lead:.34,heavy:true}
 }},
 // Felix keeps his distance and sings. At every stroke of the clock the voices
 // tangle, if the hero knows how the phials work.
 felix:{people:true,trail:[.2,.85,.75],hp:1170,radius:.4,poise:195,speed:1.8,near:3.3,rest:[.5,1.1],howls:true,dazzle:.8,stroke:9,jam:[2.15,0],moves:{
  aria:{damage:20,hits:[[.9,1.02],[1.5,1.62]],end:2.35,reach:4.5,arc:.5,lunge:0,range:[0,6],weight:3,pose:'aria'},
  choir:{damage:14,hits:[[.6,.7],[.85,.95],[1.1,1.2],[1.35,1.46]],end:2.3,reach:3,arc:4,lunge:0,range:[0,3.3],weight:3,pose:'choir'},
  high:{damage:40,hits:[[2.1,2.28]],end:3.15,reach:8,arc:.3,lunge:0,range:[2.2,10],weight:2,pose:'high',heavy:true},
  whisper:{damage:22,hits:[[.7,.84]],end:1.55,reach:2.4,arc:.9,lunge:2.4,range:[0,4],weight:2.2,pose:'whisper'}
 }}
};
