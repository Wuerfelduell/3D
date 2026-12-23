// Where the side jobs happen, in metres, x east, z south. They have no places of
// their own: every spot sits in a gap that the main cases left. The rules of the
// jobs are in side.js, SIDE.md explains why which job plays where.
import {gasRing} from './plans4.js';
const PI=Math.PI;
export const extraSide={
 giesserei:{at:{kg_kehrbuch:[2.75,13.05],kg_schlot:[2.3,14.45],kg_pausennische:[24.5,19.6]},reach:{kg_kehrbuch:1.9,kg_schlot:2.15,kg_pausennische:2.4},high:{kg_kehrbuch:.75,kg_schlot:1.35,kg_pausennische:1.7}},
 atelier:{at:{kg_abzug:[11.25,3.95]},reach:{kg_abzug:2},high:{kg_abzug:1.2}},
 ballsaal:{at:{kg_retuschauftrag:[31.35,10.15]},reach:{kg_retuschauftrag:2.2},high:{kg_retuschauftrag:1.2}},
 nordtor:{at:{kutscher_tor:[21.4,14.75],kg_fahrschein:[16.35,21.3]},reach:{kg_fahrschein:2.1},high:{kg_fahrschein:.75},face:{kutscher_tor:'down'}},
 ebba:{at:{kg_bell_register:[29.4,39.1]},reach:{kg_bell_register:2.1},high:{kg_bell_register:1.75}},
 gaskanaele:{at:{kg_orrin_auftrag:[13.3,4.75],kanalgeist:[30.7,7.1]},reach:{kg_orrin_auftrag:2.1,kanalgeist:3.2},high:{kg_orrin_auftrag:1.15,kanalgeist:2.2}},
 kontor_thorne:{at:{kg_kodizill_original:[4.6,9.75]},reach:{kg_kodizill_original:1.9},high:{kg_kodizill_original:.9}},
 waisenhaus:{at:{kg_kodizill_kopie:[11.9,4.35]},reach:{kg_kodizill_kopie:2},high:{kg_kodizill_kopie:1.4}}
};
// The station is measured in its old tiles, see nav.js.
export const insideSide={aushang:[11.7,2.75],kg_tern_wunsch:[14.3,3.1],wren_zelle:[6.95,14.3]},facingSide={wren_zelle:'right'};
export const heightsSide={aushang:1.75,kg_tern_wunsch:1.5},reachSide={aushang:2.3,kg_tern_wunsch:1.9,wren_zelle:3.6};
// Things that stand in the way: kind -> [place, half width, height], and blocks by place.
export const standsSide={kanalgeist:['gaskanaele',.7,.05]};
export const thingsSide={giesserei:[[2.1,12.75,2.75,13.4,.5,'crate'],[23.5,19.2,25.5,19.75,.5,'bench']],kontor_thorne:[[4.05,9.2,4.65,9.8,.7,'table']],waisenhaus:[[11.55,3.5,12.25,4.05,1.2,'lectern']]};
// Which job a fact belongs to in the notebook, and the deductions made of them.
export const sideFacts={kg_augen_retusche:'kg_totenbild',kg_tern_wille:'kg_totenbild',kg_totenbild_schluss:'kg_totenbild',kg_fonds_haus:'kg_kodizill',kg_wren_auslegung:'kg_kodizill',kg_kodizill_schluss:'kg_kodizill'};
export const rivalsSide={
 schlotgeist:{encounter:'kg_schlotgeist',map:'giesserei',at:[5.3,14.4,-PI/2],lost:{map:'giesserei',at:[4.9,16.6,-.6]},back:[5.3,14.4,-PI/2]},
 kanalgeist:{encounter:'kg_kanalrettung',map:'gaskanaele',at:[28.2,7.1,PI/2],lost:{map:'gaskanaele',at:[4.9,7,PI/2]},back:[26.9,7.3,PI/2]}
};
// Where the camera may stand in a fight.
export const roomsSide={schlotgeist:{x0:3.2,x1:30,z0:10.9,z1:19.6},kanalgeist:{x0:14.8,x1:29.4,z0:3.6,z1:13}};
export const arenasSide={
 schlotgeist:{arena:{x0:4.2,z0:11.7,x1:19.4,z1:18.5},start:[11.2,14.8,6.4,14.4]},
 kanalgeist:{arena:{...gasRing},start:[21.4,8.2,26.6,7.8]}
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
 }}
};
