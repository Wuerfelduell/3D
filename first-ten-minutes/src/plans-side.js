// Where the side jobs happen, in metres, x east, z south. They have no places of
// their own: every spot sits in a gap that the main cases left. The rules of the
// jobs are in side.js, SIDE.md explains why which job plays where.
import {gasRing} from './plans4.js';
const PI=Math.PI;
export const extraSide={
 giesserei:{at:{kg_kehrbuch:[2.75,13.05],kg_schlot:[2.3,14.45],kg_pausennische:[24.5,19.6]},reach:{kg_kehrbuch:1.9,kg_schlot:2.15,kg_pausennische:2.4},high:{kg_kehrbuch:.75,kg_schlot:1.35,kg_pausennische:1.7}},
 atelier:{at:{kg_abzug:[11.25,3.95]},reach:{kg_abzug:2},high:{kg_abzug:1.2}},
 ballsaal:{at:{kg_retuschauftrag:[31.35,10.15]},reach:{kg_retuschauftrag:2.2},high:{kg_retuschauftrag:1.2}},
 nordtor:{at:{kutscher_tor:[21.4,14.75],kg_fahrschein:[16.35,21.3],vale:[11.9,8.35]},reach:{kg_fahrschein:2.1,vale:2.8},high:{kg_fahrschein:.75,vale:2.2},face:{kutscher_tor:'down'}},
 docks:{at:{schmuggler:[53.5,6.95],kg_ruderboot:[48.7,20.9],ashdown:[33.4,15.3]},reach:{schmuggler:2.4,kg_ruderboot:1.9,ashdown:3.2},high:{schmuggler:1.25,kg_ruderboot:.55,ashdown:2.25},face:{schmuggler:'down'}},
 ebba:{at:{kg_bell_register:[29.4,39.1]},reach:{kg_bell_register:2.1},high:{kg_bell_register:1.75}},
 gaskanaele:{at:{kg_orrin_auftrag:[13.3,4.75],kanalgeist:[30.7,7.1]},reach:{kg_orrin_auftrag:2.1,kanalgeist:3.2},high:{kg_orrin_auftrag:1.15,kanalgeist:2.2}},
 kontor_thorne:{at:{kg_kodizill_original:[4.6,9.75]},reach:{kg_kodizill_original:1.9},high:{kg_kodizill_original:.9}},
 waisenhaus:{at:{kg_kodizill_kopie:[11.9,4.35]},reach:{kg_kodizill_kopie:2},high:{kg_kodizill_kopie:1.4}}
};
// The station is measured in its old tiles, see nav.js.
export const insideSide={aushang:[11.7,2.75],kopfgeldbrett:[20.8,2.75],kg_tern_wunsch:[14.3,3.1]},facingSide={};
// In the lane, which has no plan of its own either. Harker works beyond the barrier.
export const movedSide={harker:[56.9,8.1]};
export const heightsSide={aushang:1.75,kopfgeldbrett:1.75,kg_tern_wunsch:1.5,harker:1.7},reachSide={aushang:2.3,kopfgeldbrett:2.3,kg_tern_wunsch:1.9,harker:2.6};
// Things that stand in the way: kind -> [place, half width, height], and blocks by place.
export const standsSide={kanalgeist:['gaskanaele',.7,.05],vale:['nordtor',.4,1.8],ashdown:['docks',.4,1.8]};
// Vale's crate beside his table. Once he is beaten he sits on it.
export const seatSide=[11.98,7.93];
export const thingsSide={nordtor:[[10.55,7.67,12.26,8.45,.9,'stall']],giesserei:[[2.1,12.75,2.75,13.4,.5,'crate'],[23.5,19.2,25.5,19.75,.5,'bench']],kontor_thorne:[[4.05,9.2,4.65,9.8,.7,'table']],waisenhaus:[[11.55,3.5,12.25,4.05,1.2,'lectern']]};
// Which job a fact belongs to in the notebook, and the deductions made of them.
export const sideFacts={kg_augen_retusche:'kg_totenbild',kg_tern_wille:'kg_totenbild',kg_totenbild_schluss:'kg_totenbild',kg_fonds_haus:'kg_kodizill',kg_wren_auslegung:'kg_kodizill',kg_kodizill_schluss:'kg_kodizill'};
export const rivalsSide={
 schlotgeist:{encounter:'kg_schlotgeist',map:'giesserei',at:[5.3,14.4,-PI/2],lost:{map:'giesserei',at:[4.9,16.6,-.6]},back:[5.3,14.4,-PI/2]},
 kanalgeist:{encounter:'kg_kanalrettung',map:'gaskanaele',at:[28.2,7.1,PI/2],lost:{map:'gaskanaele',at:[4.9,7,PI/2]},back:[26.9,7.3,PI/2]},
 harker:{encounter:'kopfgeld_laternendieb',map:'ashgrove',at:[55.6,9.4,PI/2],lost:{map:'ashgrove',at:[53.6,11.6,PI/2]},back:[55.6,9.4,PI/2]},
 vale:{encounter:'kopfgeld_nachtkraemer',map:'nordtor',at:[12.4,11.1,PI],lost:{map:'nordtor',at:[16.2,19.6,PI]},back:[12.4,11.1,PI]},
 ashdown:{encounter:'schmugglerkoenigin',map:'docks',at:[32.6,12.4,.25],lost:{map:'docks',at:[17.6,12.6,PI/2]},back:[32.6,12.4,.25]}
};
// Her people on the barge, and where their crates come from.
// One stands at the bow, the other has climbed on the roof of the cabin: x, z, y.
export const crewSide=[[29.6,21.5,-.25],[38.1,21.6,1.13]];
// Where the camera may stand in a fight.
export const roomsSide={schlotgeist:{x0:3.2,x1:30,z0:9.2,z1:19.6},kanalgeist:{x0:14.8,x1:29.4,z0:4.1,z1:12.4},
 harker:{x0:58.4,x1:84.4,z0:6.6,z1:19},vale:{x0:2.6,x1:19.4,z0:6.9,z1:18.6},ashdown:{x0:22.6,x1:43.4,z0:6.6,z1:18.4}};
export const arenasSide={
 schlotgeist:{arena:{x0:4.2,z0:11.7,x1:19.4,z1:18.5},start:[11.2,14.8,6.4,14.4]},
 kanalgeist:{arena:{...gasRing},start:[21.4,8.2,26.6,7.8]},
 harker:{arena:{x0:61.7,z0:7.4,x1:80.4,z1:15.1},start:[63.2,11.4,69.2,10.4]},
 vale:{arena:{x0:4.2,z0:8.9,x1:17.9,z1:15.9},start:[12.6,14.2,11.2,9.8]},
 ashdown:{arena:{x0:26.4,z0:8.6,x1:40.8,z1:15.7},start:[31,10.2,34.4,14.4]}
};
// Names and rhythm of the attacks come from the original encounters.
export const foesSide={
 // The old shift in the soot. Every cloud it coughs out costs composure, and its
 // embers are gathered in plain sight. Fire does not frighten it: salt does.
 schlotgeist:{trail:[.5,.16,.05],hp:1080,radius:.55,poise:175,speed:2,near:2.7,rest:[.5,1.15],howls:true,salt:90,moves:{
  choke:{damage:23,hits:[[1,1.14]],end:1.85,reach:2.6,arc:.8,lunge:2.3,range:[0,4.8],weight:3},
  soot:{damage:10,hits:[[.6,.72],[.9,1.02],[1.2,1.34]],end:2.15,reach:2.9,arc:1,lunge:.4,range:[0,3.9],weight:2.8,nerves:7},
  ember:{damage:40,hits:[[2,2.16]],end:3,reach:3.35,arc:4,lunge:0,range:[0,4.6],weight:2,heavy:true}
 }},
 // The same gas as below the square, further back at the leaking valve. Nobody
 // told you of a wheel this time, but it is thinner: it does not fill up again.
 kanalgeist:{trail:[.5,.42,.12],hp:840,radius:.55,poise:180,speed:2,near:2.7,rest:[.65,1.4],howls:true,fuel:105,moves:{
  breath:{damage:18,hits:[[.9,1.04],[1.3,1.44]],end:2.2,reach:3.1,arc:.62,lunge:1.2,range:[0,4.8],weight:3,fuel:true},
  flicker:{damage:8,hits:[[.5,.62],[.8,.92],[1.1,1.22],[1.4,1.52]],end:2.35,reach:2.35,arc:.95,lunge:.35,range:[0,3.3],weight:2.6},
  burst:{damage:37,hits:[[2,2.16]],end:3.05,reach:3.45,arc:4,lunge:0,range:[0,4.6],weight:2,heavy:true,fuel:true}
 }},
 // The lamp thief. His pole reaches far, his tricks go for the legs. When he smashes
 // the mantle he stands without light himself for a moment.
 harker:{people:true,trail:[1.1,.78,.36],hp:1080,radius:.4,poise:150,speed:2.4,near:3,rest:[.6,1.35],howls:true,dazzle:.5,jam:[1.5,1.5],fall:3.4,moves:{
  hook:{damage:26,hits:[[.95,1.1]],end:1.75,reach:3.05,arc:1.1,lunge:1.6,range:[0,4.8],weight:3,pose:'hook'},
  trip:{damage:15,hits:[[.74,.86],[1.18,1.3]],end:1.95,reach:2.9,arc:1,lunge:1,range:[0,3.9],weight:2.6,pose:'trip'},
  mast:{damage:32,hits:[[1.35,1.5]],end:2.2,reach:2.3,arc:.8,lunge:5.6,range:[3,9],weight:2.4,pose:'mast',lead:.42,heavy:true,leap:true},
  glare:{damage:36,hits:[[1.9,2.04]],end:2.7,reach:3.5,arc:4,lunge:0,range:[0,4.6],weight:1.8,pose:'glare',heavy:true,nerves:24,opens:true,cool:7}
 }},
 // The quack. He keeps away and throws; what bursts leaves a cloud that eats your
 // composure. His own medicine mends him, unless you knock it out of his hand.
 vale:{people:true,trail:[.42,1.1,.4],hp:980,radius:.4,poise:140,speed:2.3,near:4.1,rest:[.55,1.2],howls:true,dazzle:.5,smoke:26,fall:3.4,moves:{
  powder:{damage:17,hits:[[.86,.98],[1.4,1.52]],end:2.15,reach:2.9,arc:.9,lunge:1.3,range:[0,4],weight:2.8,pose:'powder',nerves:9},
  bottle:{damage:25,hits:[[1.5,1.6]],end:2.15,reach:0,arc:0,lunge:0,range:[2.4,14],weight:3.2,pose:'bottle',act:[.68,.82],lob:{flight:.8,radius:1.55,cloud:{time:4.2,radius:1.7}}},
  brew:{damage:0,hits:[[1.7,1.8]],end:2.3,reach:0,arc:0,lunge:0,range:[2.6,14],weight:2,pose:'brew',heals:.09,below:.8,cool:11},
  crate:{damage:44,hits:[[1.95,2.1]],end:3,reach:3.3,arc:4,lunge:2.2,range:[0,5.4],weight:1.8,pose:'crate',heavy:true,cool:5}
 }},
 // The queen of the smugglers. Her whistle brings crates flying from the barge. Whoever
 // has cast off her boat hears the whistle go unanswered, and so does she.
 ashdown:{people:true,trail:[1,.62,.26],hp:1040,radius:.42,poise:185,speed:2.4,near:2.5,rest:[.45,1],howls:true,dazzle:.4,jam:[2.1,1.1],fall:4,moves:{
  cutlass:{damage:17,hits:[[.86,.99],[1.42,1.56]],end:2.15,reach:2.5,arc:1,lunge:2,range:[0,4.4],weight:3,pose:'cutlass'},
  kicks:{damage:9,hits:[[.66,.76],[1.04,1.14],[1.42,1.52],[1.82,1.94]],end:2.6,reach:2.25,arc:.95,lunge:.6,range:[0,3.4],weight:2,pose:'kicks'},
  broadside:{damage:33,hits:[[2.05,2.2]],end:3.1,reach:2.75,arc:1.1,lunge:4,range:[0,8],weight:2,pose:'broadside',lead:.4,heavy:true},
  whistle:{damage:20,hits:[[1.7,1.8],[2.35,2.45]],end:2.8,reach:0,arc:0,lunge:0,range:[0,12],weight:2.2,pose:'whistle',act:[.5,1.1],known:false,heavy:true,cool:9,lob:{flight:.95,radius:1.6,from:crewSide}},
  unheard:{damage:0,hits:[[1.2,1.3]],end:1.6,reach:0,arc:0,lunge:0,range:[0,12],weight:1.5,pose:'whistle',known:true,opens:true,cool:12},
  flask:{damage:0,hits:[[1.45,1.55]],end:2,reach:0,arc:0,lunge:0,range:[2.4,12],weight:1.6,pose:'flask',heals:.05,below:.75,cool:13}
 }}
};
