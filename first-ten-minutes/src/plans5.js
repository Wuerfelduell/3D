// Case 5 as plain numbers and names: places, doors, fights. Only data in here,
// so every other file can read it. CASE5.md explains the places.
const PI=Math.PI;
// New places, like the ones in plans.js.
export const plans5={
 // Brannock's bell foundry, one tall smoky hall. The gate is in the south, the casting pit in the middle.
 giesserei:{
  bounds:[2.7,2.9,31.3,19.5],step:()=>'stone',
  at:{exit:[15,19.4],brannock:[24.2,8.6],nachtwaechter:[22.6,17.3],mould:[17,11.2],ledger:[28.7,9.5],tin:[4.3,10.6],guard:[8.6,13.6],kammer:[24.2,14.9]},
  reach:{exit:2.4,mould:2.4,ledger:2.1,tin:2.2,guard:3.4,kammer:2.3},
  high:{exit:1.9,mould:1.7,ledger:1.25,tin:1.2,guard:1.95,kammer:.8},
  face:{brannock:'left',nachtwaechter:'up'}
 },
 // The Veys' house: the parlour under dust sheets in the west, the room of the dead child in the east.
 haus_vey:{
  bounds:[3.3,3.3,24.1,14.8],step:()=>'wood',
  at:{vey_out:[7.2,14.7],oda_vey:[4.9,8.7],diary:[8.3,6.4],choir_list:[4.7,4.1],lilian_echo:[19.56,4.92],toys:[15.5,4.1],eater:[18.6,10.1]},
  reach:{vey_out:2.1,diary:2,choir_list:2,lilian_echo:2.7,toys:2.1,eater:2.7},
  high:{vey_out:1.8,diary:1.15,choir_list:1.35,lilian_echo:1.35,toys:1.5,eater:1.5},
  face:{oda_vey:'right'}
 },
 // The round vault under the foundry. The stairs come down in the south, the bell hangs in the north.
 resonanzkammer:{
  bounds:[3.6,2,22.4,20.1],step:()=>'stone',
  at:{up:[13,19.7],angel:[13,12.4],miriam:[13,8],glocke5:[13,6.9]},
  reach:{up:2.2,angel:4,miriam:3.4,glocke5:2.6},
  high:{up:1.9,angel:2.6,miriam:1.9,glocke5:2.2}
 }
};
// More people and things in places that exist already: {docks:{at:{},reach:{},high:{},face:{}}}.
export const extra5={docks:{at:{kaminkehrer:[14.4,14.4],kind_streuner:[50.2,12.3]},face:{kaminkehrer:'right',kind_streuner:'left'}}};
// The same for the lane (moved), the station (inside), and where they look (facing).
export const moved5={vey_door:[33.42,6.5],waescherin:[36.6,29.2],kuenstler:[33.9,12.7]},inside5={},facing5={waescherin:'left',kuenstler:'down'};
// City map: where you arrive (x, z, direction), where the pin sits in percent.
export const arrivals5={giesserei:[15,17.2,PI]},spots5={giesserei:[26.67,79.26]};
// Doors straight from one place into the next, and those that open before your eyes.
export const doors5={
 vey_door:{map:'haus_vey',at:[7.2,13.1,PI]},vey_out:{map:'ashgrove',at:[33.5,8.3,.35]},
 kammer:{map:'resonanzkammer',at:[13,18.4,PI]},up:{map:'giesserei',at:[24.2,16.3,PI+.6]}
},opening5={};
// The vault: a ring of floor in front of the bell, and its middle.
export const vault={x:13,z:11,r:9.6},ring5={x:13,z:12.4,r:6.1};
// Fights: encounter and place, the opponent's moves, the ground, where the camera may stand.
const hatch={map:'giesserei',at:[24.2,16.3,-1.2]};
export const rivals5={
 guard:{encounter:'chorwaechter',map:'giesserei',at:[11.6,15.4,-2.2],back:[14.4,16.8,-1.9]},
 eater:{encounter:'stimmenfresser',map:'haus_vey',at:[16.2,10.6,1.7],back:[14.4,9.7,1.6]},
 angel:{encounter:'bronzeengel',map:'resonanzkammer',at:[13,15.6,PI],lost:hatch,back:[13,18.4,PI],line:p=>p.z<15.4},
 miriam:{encounter:'miriam',map:'resonanzkammer',at:[13,9.9,PI],lost:hatch,back:[13,14.4,PI]}
};
export const arenas5={
 guard:{arena:{x0:4.2,z0:11.7,x1:19.4,z1:18.5},start:[13.2,15.6,8.6,13.6]},
 eater:{arena:{x0:14.2,z0:6.6,x1:23.5,z1:14.3},start:[15,10.6,20.6,10]},
 angel:{arena:{...ring5},start:[13,17.4,13,12]},
 miriam:{arena:{...ring5},start:[13,16.4,13,8.8]}
};
export const rooms5={guard:{x0:3.2,x1:30,z0:10.9,z1:19.6},eater:{x0:13.7,x1:24,z0:3.6,z1:14.8},angel:{x0:5.2,x1:20.8,z0:3.6,z1:19.9},miriam:{x0:5.2,x1:20.8,z0:3.6,z1:19.9}};
export const foes5={
 // The warder of the choir: an old man with a bell on a stick. His long note wears you down.
 guard:{people:true,intro:true,hp:890,radius:.4,poise:260,speed:1.9,near:2.4,rest:[.3,.7],dazzle:.8,trail:[1.0,.86,.5],moves:{
  baton:{damage:22,hits:[[.8,.94],[1.3,1.46]],end:2.05,reach:2.4,arc:1,lunge:1.7,range:[0,4],weight:2.6,pose:'attack'},
  note:{damage:24,hits:[[2.5,2.66]],end:3.4,reach:4.4,arc:4,lunge:0,range:[0,5.5],weight:2.2,pose:'song',song:{from:.6,radius:5.6,drain:26},cool:9},
  forte:{damage:38,hits:[[1.8,1.96]],end:2.8,reach:2.5,arc:.75,lunge:2.6,range:[0,5.5],weight:2.4,pose:'delay',heavy:true}
 }},
 // The Voice Eater: a mouth without a face. In the silence you only have your eyes.
 eater:{intro:true,hp:900,radius:.6,poise:250,speed:2.4,near:2.7,rest:[.35,.8],dazzle:.7,trail:[.2,.75,.62],fall:3.6,moves:{
  whisper:{damage:12,hits:[[.8,.9],[1.2,1.3],[1.6,1.7]],end:2.5,reach:2.6,arc:1,lunge:1,range:[0,3.6],weight:2.4},
  swallow:{damage:39,hits:[[1.5,1.66]],end:2.6,reach:2.5,arc:.75,lunge:3.6,range:[0,6.5],weight:2.5,lead:.36,heavy:true},
  silence:{damage:36,hits:[[1.9,2.06]],end:2.8,reach:2.45,arc:.75,lunge:3.2,range:[0,9],weight:1.6,lead:.36,heavy:true,vanish:[.3,.95],cool:7}
 }},
 // The Bronze Angel: slow, hard, and everything it does goes on ringing.
 angel:{hp:860,radius:.65,poise:290,speed:1.7,near:2.9,rest:[.5,1.1],howls:true,guards:'skin',trail:[.95,.62,.25],high:2.6,fall:4.2,moves:{
  bell:{damage:27,hits:[[1.2,1.36]],end:2.1,reach:2.6,arc:1,lunge:2,range:[0,4.4],weight:3},
  echo:{damage:8,hits:[[.9,1],[1.6,1.7],[2.3,2.4]],end:3.4,reach:1.9,arc:4,lunge:0,range:[0,6],weight:2.4,ring:{speed:6,max:7}},
  skin:{damage:0,hits:[[1,1.1]],end:1.5,reach:0,arc:0,lunge:0,range:[0,9],weight:3,skin:9,cool:13},
  fall:{damage:43,hits:[[2.1,2.28]],end:3.3,reach:2.9,arc:1.2,lunge:4.2,range:[0,8],weight:2,lead:.42,heavy:true}
 }},
 // Miriam Vey. Halfway through she becomes one with the bell.
 miriam:{people:true,hp:970,radius:.42,poise:170,speed:2,near:2.6,rest:[.5,1.1],howls:true,dazzle:.45,fork:true,bell:[13,4.9],trail:[.35,.95,.85],fall:4.4,moves:{
  baton:{damage:15,hits:[[.8,.94],[1.3,1.46]],end:2.05,reach:2.4,arc:1,lunge:1.9,range:[0,4.2],weight:2.6,pose:'attack'},
  voices:{damage:9,hits:[[.7,.8],[1.1,1.2],[1.5,1.62]],end:2.4,reach:2.5,arc:1,lunge:1.1,range:[0,3.8],weight:2.5,pose:'voices'},
  lullaby:{damage:18,hits:[[2.9,3.05]],end:3.8,reach:5,arc:4,lunge:0,range:[0,7],weight:2,pose:'song',song:{from:.6,radius:7,drain:24},cool:12},
  toll:{damage:27,hits:[[2.2,2.3]],end:3.2,reach:0,arc:0,lunge:0,range:[0,12],weight:2,pose:'toll',heavy:true,ring:{speed:7.5,max:15,bell:true,again:.95},cool:8},
  mask:{damage:0,hits:[[1.7,1.8]],end:2.3,reach:0,arc:0,lunge:0,range:[2,12],weight:2.5,pose:'mask',heals:.06,below:.8,cool:20}
 }}
};
// Opponents who stand there before the fight: place, half width, height. And things of this case in older places.
export const stands5={guard:['giesserei',.35,1.7],eater:['haus_vey',.6,1.4],angel:['resonanzkammer',.65,2.3],miriam:['resonanzkammer',.35,1.7]};
export const things5={docks:[[50.22,12,50.9,12.6,.46,'nan_crate'],[14.8,13.4,15.7,14.2,.7,'brushes']],giesserei:[[2.7,9.3,3.6,11.7,.95]],resonanzkammer:[[17.7,15,19.5,16.8,1.1,'wreck']],ashgrove:[[35.3,28.9,36.9,29.9,.7,'washing'],[34.93,30.93,35.07,31.07,2,'washing'],[38.93,30.93,39.07,31.07,2,'washing'],[33.5,13.4,34.3,14,1.7,'easel']]};
// Facts of side stories that belong to this case in the notebook.
export const side5={};
