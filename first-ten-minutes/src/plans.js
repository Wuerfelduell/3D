// Where people and things stand in the second case, in metres. x is east, z is
// south. The original's tile maps are stretched so that walking feels right.
// at: [x, z], reach: how close to use it, high: where the marker floats.
import {plans4,extra4} from './plans4.js';
import {plans5,extra5} from './plans5.js';
import {plans6,extra6} from './plans6.js';
import {plans7,extra7} from './plans7.js';
import {plans9,extra9} from './plans9.js';
import {extraSide} from './plans-side.js';
export const plans={
 // Graveyard and burnt chapel. The gate is in the south, the altar in the north.
 ebba:{
  bounds:[3,4.6,61,39.4],
  // What is under the shoes: flagstones in the chapel and on the main path, grass elsewhere.
  step:(x,z)=>x>24.2&&x<39.8&&z<20||x>29.2&&x<34.8?'stone':'grass',
  at:{exit:[32,39.3],ivy:[34.8,33.2],kit_ebba:[8.2,31.6],agnes:[15.2,30.2],anselm:[27.6,14.4],moll:[53.4,26.4],
   grave:[11.5,24.4],shovel:[57.2,25.2],jacket:[48.6,25.3],hymn:[30.7,6.4],draft:[33.6,9.2],book:[37.9,7],medallion:[31.1,15.9],crypt_door:[32,8.9],bell:[37.2,16.6]},
  reach:{exit:2.6,grave:2.5,crypt_door:2.3,hymn:2.3,draft:2.1,medallion:1.8,moll:2.4,bell:2.4},
  high:{exit:2.2,grave:.5,shovel:.9,jacket:1.5,hymn:1.25,draft:.5,book:.95,medallion:.2,crypt_door:.7,bell:1.7},
  face:{agnes:'up',ivy:'left',kit_ebba:'right',anselm:'down',moll:'down'}
 },
 // One vaulted hall. The stairs come down in the south, the altar is in the north.
 crypt:{
  bounds:[4.4,3,21.6,19.3],step:()=>'stone',
  at:{hester:[13,7.3],musicbox:[13,4.1],warden:[13,11.4],stairs:[13,19]},
  reach:{musicbox:2.3,hester:2.1,warden:3.1,stairs:2.2},
  high:{musicbox:1.35,warden:2.3,stairs:1.9,hester:1.55},
  face:{hester:'down'}
 },
 // The canal docks: warehouses in the north, the quay, two piers into the water in the south.
 docks:{
  bounds:[2.2,6.35,57,26.9],step:(x,z)=>z>18.5?'plank':'stone',
  at:{exit:[2.7,11.6],door7:[33,6.2],price_docks:[28.2,10.2],tobias:[41.8,16.2],ghost:[21,25.9],crane_note:[46.3,17]},
  reach:{exit:2.5,door7:2.5,ghost:2.3,crane_note:2.1},
  high:{exit:2.2,door7:2.1,ghost:.5,crane_note:1.1},
  face:{price_docks:'left',tobias:'down'}
 },
 // Warehouse 7, one big timber hall. The gate is in the south, the altar in the north.
 warehouse:{
  bounds:[3.6,3.2,26.4,19.4],step:()=>'wood',
  at:{out:[15,19.3],zealots:[15,11.4],hymns:[5.3,15.4],rook_final:[12.6,7.1],vey:[16.7,6.7]},
  reach:{out:2.3,zealots:4.2,hymns:2.1},
  high:{out:1.9,zealots:2.1,hymns:1.2},
  face:{rook_final:'down',vey:'down'}
 },
 ...plans4,...plans5,...plans6,...plans7,...plans9
};
for(const more of [extra4,extra5,extra6,extra7,extra9,extraSide])for(const [id,p] of Object.entries(more))for(const k of ['at','reach','high','face'])Object.assign(plans[id][k]??={},p[k]);
// Where the two zealots stand, where they kneel afterwards, and where Rook ends up.
export const choirStands=[[13.5,11.4],[16.5,11.4]],choirKneels=[[4.9,11.2],[25.1,11.2]],rookSits=[8.1,6.1];
// The floor of the warehouse where both fights happen.
export const hallRing={x0:6.2,z0:8,x1:23.8,z1:17.8};
// The floor in front of Hester where the warden is fought.
export const cryptRing={x0:6.7,z0:9,x1:19.3,z1:17.9};
