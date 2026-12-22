// Where people and things stand in the second case, in metres. x is east, z is
// south. The original's tile maps are stretched so that walking feels right.
// at: [x, z], reach: how close to use it, high: where the marker floats.
export const plans={
 // Graveyard and burnt chapel. The gate is in the south, the altar in the north.
 ebba:{
  bounds:[3,4.6,61,39.4],
  // What is under the shoes: flagstones in the chapel and on the main path, grass elsewhere.
  step:(x,z)=>x>24.2&&x<39.8&&z<20||x>29.2&&x<34.8?'stone':'grass',
  at:{exit:[32,39.3],ivy:[34.8,33.2],kit_ebba:[8.2,31.6],agnes:[15.2,30.2],anselm:[27.6,14.4],moll:[53.4,26.4],
   grave:[11.5,24.4],shovel:[57.2,25.2],jacket:[48.6,25.3],hymn:[30.7,6.4],draft:[33.6,9.2],book:[37.9,7],medallion:[31.1,15.9],crypt_door:[32,8.9]},
  reach:{exit:2.6,grave:2.5,crypt_door:2.3,hymn:2.3,draft:2.1,medallion:1.8,moll:2.4},
  high:{exit:2.2,grave:.5,shovel:.9,jacket:1.5,hymn:1.25,draft:.5,book:.95,medallion:.2,crypt_door:.7},
  face:{agnes:'up',ivy:'left',kit_ebba:'right',anselm:'down',moll:'down'}
 },
 // One vaulted hall. The stairs come down in the south, the altar is in the north.
 crypt:{
  bounds:[4.4,3,21.6,19.3],step:()=>'stone',
  at:{hester:[13,7.3],musicbox:[13,4.1],warden:[13,11.4],stairs:[13,19]},
  reach:{musicbox:2.3,hester:2.1,warden:3.1,stairs:2.2},
  high:{musicbox:1.35,warden:2.3,stairs:1.9,hester:1.55},
  face:{hester:'down'}
 }
};
// The floor in front of Hester where the warden is fought.
export const cryptRing={x0:6.7,z0:9,x1:19.3,z1:17.9};
