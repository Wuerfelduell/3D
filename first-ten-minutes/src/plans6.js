// Case 6 as plain numbers and names: places, doors, fights. Only data in here,
// so every other file can read it. CASE6.md explains the places.
const PI=Math.PI;
export const plans6={
 // The ballroom of the Ashcombes, four days after the ball. The doors are in the south, the long table in the north.
 ballsaal:{
  bounds:[2.4,2.4,31.6,19],step:(x,z)=>'tile',
  at:{exit:[17,18.9],ashcombe:[12.6,6.9],student:[7.2,12.4],kutscher:[12.6,16.4],guests:[29.2,5.6],lamp:[17,10.8],abzug:[26,12.2]},
  reach:{exit:2.4,guests:2.2,lamp:2.8,abzug:3},
  high:{exit:2,ashcombe:1.5,guests:1.35,lamp:.5,abzug:1.95},
  face:{ashcombe:'down',student:'right',kutscher:'up'}
 },
 // Ada Whitlock's studio: the glass-roofed studio in the west, the dark room behind the curtain in the east.
 atelier:{
  bounds:[2.4,2.4,26.8,14.7],step:()=>'wood',
  at:{exit:[7.2,14.6],fotografin:[7.4,6.4],mews:[12.4,10.4],plates:[3.6,4.3],bath:[20.6,4.3],inspect_platte:[11.8,4.3],negativ:[22.4,8.4]},
  reach:{exit:2.2,plates:2.1,bath:2.2,inspect_platte:2.1,negativ:2.8},
  high:{exit:1.9,mews:1.45,plates:1.2,bath:1.15,inspect_platte:1.3,negativ:1.9},
  face:{fotografin:'down',mews:'left'}
 },
 // The cabinet of mirrors: the show for paying guests in the south, and behind the mirrors, in the north, where he lives.
 spiegelkabinett:{
  bounds:[2.4,2.6,27.6,23.7],step:(x,z)=>z>14.2?'gravel':'stone',
  at:{cabinet_out:[15,23.6],wahrsagerin:[5.6,19.6],scraped:[3.6,9.2],slime:[22.2,19.2],guest:[15,6.8],kabinett6:[15,5.2]},
  reach:{cabinet_out:2.3,scraped:2.3,slime:3,guest:3.2,kabinett6:2.6},
  high:{cabinet_out:1.9,wahrsagerin:1.6,scraped:1.5,slime:.7,guest:1.9,kabinett6:1.7},
  face:{wahrsagerin:'right'}
 }
};
// The way into the cabinet, on the south side of the square at the north gate.
export const extra6={nordtor:{at:{kabinett_door:[24,24.6]},reach:{kabinett_door:2.4},high:{kabinett_door:2.1}}},moved6={},inside6={},facing6={};
// City map: where you arrive (x, z, direction), where the pin sits in percent.
export const arrivals6={ballsaal:[17,17.4,PI],atelier:[7.2,13.1,PI]},spots6={ballsaal:[18.4,26],atelier:[49.2,63.6]};
export const doors6={kabinett_door:{map:'spiegelkabinett',at:[15,22.1,PI]},cabinet_out:{map:'nordtor',at:[24,23,PI]}},opening6={};
// Fights: encounter and place, the ground, where you stand afterwards, where the camera may stand.
export const rivals6={
 abzug:{encounter:'schattenabzug',map:'ballsaal',at:[21.6,13.6,1.9],back:[20.4,14.4,1.9]},
 negativ:{encounter:'negativ_geist',map:'atelier',at:[18.6,9.6,1.7],back:[17.2,9.6,1.6]},
 slime:{encounter:'silberbad_schleim',map:'spiegelkabinett',at:[18.8,19.8,1.7],back:[17.2,20.4,1.7]},
 guest:{encounter:'dreizehnter_gast',map:'spiegelkabinett',at:[15,9.6,PI],lost:{map:'nordtor',at:[24,22.6,PI]},back:[15,8.6,PI]}
};
export const arenas6={
 abzug:{arena:{x0:19.4,z0:7.8,x1:31,z1:17.6},start:[21.4,13.6,26.4,12]},
 negativ:{arena:{x0:16.4,z0:5.4,x1:26.2,z1:13.9},start:[17.8,9.8,23,9.4]},
 slime:{arena:{x0:16.2,z0:15.4,x1:27.2,z1:23},start:[17.8,19.6,22.8,19]},
 guest:{arena:{x0:6.4,z0:5,x1:23.6,z1:13.4},start:[15,12,15,7]}
};
export const rooms6={abzug:{x0:15,x1:31.4,z0:5.2,z1:18.8},negativ:{x0:15.8,x1:26.7,z0:3.6,z1:14.5},slime:{x0:11.6,x1:27.5,z0:14.9,z1:23.6},guest:{x0:3,x1:27,z0:3.8,z1:13.7}};
export const foes6={
 // The shadow of an officer who is not there. It is thin, but its sabre is not.
 abzug:{people:true,intro:true,hp:900,radius:.4,poise:230,speed:2.2,near:2.5,rest:[.4,.9],dazzle:1.1,trail:[.14,.16,.3],moves:{
  grip:{damage:21,hits:[[.95,1.1]],end:1.75,reach:2.5,arc:.95,lunge:2.6,range:[0,4.6],weight:3,pose:'attack'},
  flicker:{damage:12,hits:[[.72,.84],[1.12,1.24],[1.52,1.66]],end:2.4,reach:2.4,arc:1,lunge:1.1,range:[0,3.8],weight:3,pose:'attack'},
  // It lies down on the floor, runs under your feet and rises behind you.
  floor:{damage:30,hits:[[1.9,2.06]],end:2.85,reach:2.45,arc:.8,lunge:3,range:[0,9],weight:1.7,lead:.36,heavy:true,vanish:[.4,1.05],cool:6,pose:'delay'}
 }},
 // A person the wrong way round: white where he should be black. His flash takes your composure.
 negativ:{people:true,intro:true,hp:940,radius:.4,poise:240,speed:2,near:2.6,rest:[.4,.9],dazzle:1.4,trail:[1.3,1.3,1.15],moves:{
  flash:{damage:16,hits:[[1.35,1.45]],end:2.4,reach:4.6,arc:4,lunge:0,range:[0,6],weight:2.4,nerves:24,cool:5,pose:'flash'},
  turnabout:{damage:15,hits:[[.8,.93],[1.35,1.49]],end:2.15,reach:2.45,arc:1,lunge:1.7,range:[0,4.2],weight:3,pose:'attack'},
  over:{damage:37,hits:[[2,2.17]],end:3,reach:2.6,arc:.75,lunge:3.4,range:[0,6.5],weight:2,lead:.38,heavy:true,pose:'delay'}
 }},
 // A puddle of silver that stands up and shows you your own face, the wrong way round.
 slime:{intro:true,hp:980,radius:.75,poise:260,speed:1.7,near:2.9,rest:[.5,1.1],dazzle:.6,trail:[.8,.95,1.05],fall:3.4,moves:{
  splash:{damage:9,hits:[[.75,.85],[1.1,1.2],[1.45,1.55],[1.8,1.92]],end:2.75,reach:2.7,arc:1,lunge:.8,range:[0,3.9],weight:3},
  acid:{damage:22,hits:[[1.3,1.44]],end:2.2,reach:2.8,arc:.7,lunge:2.6,range:[0,5.4],weight:2.6,bleed:9},
  wave:{damage:18,hits:[[1.7,1.8]],end:2.7,reach:1.5,arc:4,lunge:0,range:[0,7],weight:2,cool:7,ring:{speed:5.2,max:6.4}}
 }},
 // Lucan Mews and twelve shadows that are not his.
 guest:{people:true,hp:1040,radius:.4,poise:180,speed:2.1,near:2.6,rest:[.45,1],howls:true,dazzle:.45,mirrors:true,trail:[.3,.24,.62],fall:4.2,moves:{
  twelve:{damage:9,hits:[[.72,.82],[1.08,1.18],[1.44,1.54],[1.82,1.94]],end:2.7,reach:2.5,arc:1,lunge:1,range:[0,3.9],weight:3,pose:'voices'},
  cane:{damage:18,hits:[[.85,.98]],end:1.6,reach:2.5,arc:.9,lunge:2.4,range:[0,4.6],weight:2.6,pose:'attack'},
  powder:{damage:19,hits:[[1.3,1.4]],end:2.35,reach:4.4,arc:4,lunge:0,range:[0,6],weight:2,nerves:20,cool:6,pose:'flash'},
  borrow:{damage:0,hits:[[1.7,1.8]],end:2.3,reach:0,arc:0,lunge:0,range:[2,12],weight:2.5,heals:.07,below:.8,cool:17,pose:'mask'},
  fall:{damage:36,hits:[[2.15,2.32]],end:3.1,reach:2.5,arc:.8,lunge:3.6,range:[0,12],weight:2,lead:.38,heavy:true,vanish:[.5,1.2],glass:true,cool:7,pose:'delay'}
 }}
};
// Opponents who stand there before the fight: place, half width, height. And things of this case in older places.
export const stands6={abzug:['ballsaal',.35,1.7],negativ:['atelier',.35,1.7],slime:['spiegelkabinett',.7,.6],guest:['spiegelkabinett',.35,1.7]};
export const things6={};
export const side6={};
