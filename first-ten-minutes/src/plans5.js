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
  at:{vey_out:[7.2,14.7],oda_vey:[4.9,8.7],diary:[8.3,6.4],choir_list:[4.7,4.1],lilian_echo:[20.6,6],toys:[15.5,4.1],eater:[18.6,10.1]},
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
export const foes5={};
// Facts of side stories that belong to this case in the notebook.
export const side5={};
