// Case 9 as plain numbers and names: places, doors, fights. Only data in here,
// so every other file can read it. CASE9.md explains the places.
const PI=Math.PI;
// New places, like the ones in plans.js.
export const plans9={
 // The hill by the crater: gate in the south-west, observatory in the north, crater in the east.
 krater:{
  bounds:[3.4,12.6,40.6,34.4],step:(x,z)=>Math.hypot(x-22,z-15)<4||z>31&&x<10?'stone':'earth',
  at:{exit:[6.5,33.6],dome_door:[22,13],dome_night:[22,13],krater_rim:[29.2,23.4]},
  reach:{exit:2.4,dome_door:2.4,dome_night:2.4,krater_rim:2.3},
  high:{exit:1.9,dome_door:1.9,dome_night:1.9,krater_rim:.8},
  face:{}
 },
 // The round room in the night of the new moon. Same walls as the observatory of case 4.
 kuppel:{
  bounds:[3.2,3.2,18.8,18.8],step:()=>'wood',
  at:{dome_down:[11,18.5],sternlicht:[11,11.2],starling:[11,8.6],halbgott:[11,8.6],sternspiegel9:[11,6.4]},
  reach:{dome_down:2.3,sternlicht:3.6,starling:3.6,halbgott:3.6,sternspiegel9:2.9},
  high:{dome_down:1.9,sternlicht:2.2,starling:1.9,halbgott:1.9,sternspiegel9:1.9},
  face:{}
 },
 // The cells behind the station: a corridor from west to east, four cells on its north side.
 zellen:{
  bounds:[3.3,6.3,20.7,8.9],step:()=>'stone',
  at:{cells_out:[3.5,7.6],zelle_felix:[5.4,3.86],zelle_mews:[9.8,3.86],zelle_wren:[14.2,3.86],zelle_vey:[18.6,4.2]},
  reach:{cells_out:1.9,zelle_felix:3.5,zelle_mews:3.5,zelle_wren:3.5,zelle_vey:3.6},
  high:{cells_out:1.9,zelle_felix:1.5,zelle_mews:1.5,zelle_wren:1.5,zelle_vey:1.8},
  face:{zelle_felix:'down',zelle_mews:'down',zelle_wren:'down',zelle_vey:'down'}
 },
 // The goods yard: tracks in the north, coal and sheds in the south.
 gueterbahnhof:{
  bounds:[3.4,8.8,34.6,19.2],step:(x,z)=>z<10.2?'stone':'earth',
  at:{exit:[5.2,18.6],kit_gleis:[15,12.6],marlowe_gleis:[15.4,12.8],zettel9:[15.2,13.6],steckbrief:[22,18.8],nachtzug:[15,9.3]},
  reach:{exit:2.3,zettel9:2.1,steckbrief:2.3,nachtzug:2.2},
  high:{exit:1.9,kit_gleis:1.55,zettel9:.9,steckbrief:1.6,nachtzug:1.9},
  face:{kit_gleis:'down',marlowe_gleis:'down'}
 }
};
// More people and things in places that exist already: {docks:{at:{},reach:{},high:{},face:{}}}.
export const extra9={
 sternwarte:{
  at:{dome_out:[11,18.5],lenses9:[14.2,5.0],letters9:[5.75,5.3],blotter9:[4.95,5.95],karte9:[4.35,8.6],ledger9:[5.95,16.35],scope9:[9.2,12.2]},
  reach:{dome_out:2.3,lenses9:2,letters9:1.95,blotter9:1.95,karte9:2.3,ledger9:2.4,scope9:2},
  high:{dome_out:1.9,lenses9:.95,letters9:1.15,blotter9:1.1,karte9:2,ledger9:1.5,scope9:1.5}
 },
 nordtor:{at:{bram:[45.2,8.4]},face:{bram:'down'},high:{},reach:{}}
};
// The same for the lane (moved), the station (inside), and where they look (facing).
export const moved9={},inside9={cells_door:[16.25,2.5]},facing9={};
// City map: where you arrive (x, z, direction), where the pin sits in percent.
export const arrivals9={krater:[7.6,31.4,2.55],gueterbahnhof:[8,17,2.2]},spots9={krater:[85.8,11.9],gueterbahnhof:[73.5,86]};
// Doors straight from one place into the next, and those that open before your eyes.
export const doors9={
 dome_door:{map:'sternwarte',at:[11,16.6,PI]},dome_out:{map:'krater',at:[22,15,0]},
 dome_night:{map:'kuppel',at:[11,16.8,PI]},dome_down:{map:'krater',at:[22,15,0]},
 cells_door:{map:'zellen',at:[4.6,7.6,PI/2]},cells_out:{map:'revier',at:[16.25,3.6,0]}
},opening9={};
// Fights: encounter and place, the opponent's moves, the ground, where the camera may stand.
const foot={map:'kuppel',at:[11,16.8,PI]};
export const rivals9={
 sternlicht:{encounter:'sternlicht',map:'kuppel',at:[11,14,PI],lost:foot,back:[11,16.8,PI]},
 starling:{encounter:'starling_fight',map:'kuppel',at:[11,12.4,PI],lost:foot,back:[11,14.4,PI],then:'halbgott'},
 // Losing is part of the story here: it goes on either way.
 halbgott:{encounter:'starling_stern',map:'kuppel',at:[11,11.6,PI],lost:{map:'kuppel',at:[11,12.6,PI]},back:[11,14.4,PI],story:true}
};
const ring={x:11,z:11.9,r:5.3};
export const arenas9={
 sternlicht:{arena:ring,start:[11,15.6,11,10]},
 starling:{arena:ring,start:[11,14.8,11,9]},
 halbgott:{arena:ring,start:[11,14.8,11,9]}
};
export const rooms9=Object.fromEntries(['sternlicht','starling','halbgott'].map(k=>[k,{x0:4.6,x1:17.4,z0:5.4,z1:17.9}]));
// First numbers. The bots in qa/fight9.test.mjs decide the final ones.
export const foes9={
 // Light that dripped from the eyepiece and stood up. It has many voices, none its own.
 sternlicht:{intro:true,hp:950,radius:.5,poise:245,speed:2,near:2.6,rest:[.45,1],howls:true,dazzle:.35,trail:[.75,.9,1],high:2.2,fall:3.2,moves:{
  sparks:{damage:9,hits:[[.8,.9],[1.15,1.25],[1.5,1.6],[1.85,1.96]],end:2.8,reach:2.6,arc:1,lunge:1,range:[0,4],weight:2.6},
  voice:{damage:18,hits:[[2.6,2.76]],end:3.5,reach:4.4,arc:4,lunge:0,range:[0,6.5],weight:2,song:{from:.6,radius:5.8,drain:24},cool:10},
  whip:{damage:24,hits:[[1.36,1.5]],end:2.25,reach:3.3,arc:.9,lunge:1.6,range:[0,6],weight:2.6},
  glare:{damage:35,hits:[[2,2.16]],end:3.1,reach:2.8,arc:1.1,lunge:4,range:[0,8],weight:2,lead:.4,heavy:true}
 }},
 // The professor with his burning glass.
 starling:{people:true,hp:1000,radius:.4,poise:180,speed:2.1,near:2.5,rest:[.5,1.1],howls:true,dazzle:.4,fork:true,guards:'skin',trail:[.7,.95,1],fall:4.2,moves:{
  lens:{damage:17,hits:[[.86,1],[1.4,1.56]],end:2.2,reach:2.5,arc:1,lunge:1.9,range:[0,4.4],weight:2.6,pose:'attack'},
  rain:{damage:8,hits:[[.7,.8],[1.02,1.12],[1.34,1.44],[1.66,1.76],[1.98,2.08]],end:2.9,reach:2.7,arc:1,lunge:.8,range:[0,4.2],weight:2.4,pose:'voices'},
  voice:{damage:18,hits:[[2.8,2.95]],end:3.7,reach:5,arc:4,lunge:0,range:[0,7],weight:2,pose:'song',song:{from:.6,radius:7,drain:24},cool:12},
  harvest:{damage:14,hits:[[1.5,1.64]],end:2.4,reach:3,arc:.9,lunge:1.2,range:[0,5],weight:2,pose:'harvest',heals:.07,cool:9},
  shadow:{damage:0,hits:[[1.1,1.2]],end:1.7,reach:0,arc:0,lunge:0,range:[0,9],weight:2.2,pose:'mask',skin:8,below:.85,cool:15},
  star:{damage:34,hits:[[2.1,2.24]],end:3.2,reach:2.8,arc:1.1,lunge:4,range:[0,9],weight:1.8,pose:'toll',lead:.4,heavy:true}
 }},
 // The same man without the glass. Two blows are enough, and every one of them can be parried.
 halbgott:{people:true,names:5,hp:920,radius:.4,poise:220,speed:2.5,near:2.5,rest:[.47,1.08],howls:true,dazzle:.3,trail:[.95,.95,.8],fall:4.6,moves:{
  hand:{damage:42,hits:[[.9,1.04],[1.5,1.64]],end:2.3,reach:2.5,arc:1,lunge:2.2,range:[0,5],weight:2.6,pose:'attack'},
  rain:{damage:30,hits:[[.7,.8],[1.05,1.15],[1.4,1.5],[1.75,1.85],[2.1,2.2]],end:3.1,reach:2.7,arc:1,lunge:.8,range:[0,4.4],weight:2.2,pose:'voices'},
  burn:{damage:38,hits:[[.8,.94],[1.36,1.5],[1.92,2.06]],end:2.8,reach:2.7,arc:1,lunge:1.4,range:[0,5],weight:2.4,pose:'burn'},
  star:{damage:62,hits:[[2.1,2.24]],end:3.2,reach:2.9,arc:1.1,lunge:4.4,range:[0,10],weight:2,pose:'toll',lead:.4,heavy:true}
 }}
};
// Opponents who stand there before the fight: place, half width, height. And things of this case in older places.
export const stands9={sternlicht:['kuppel',.5,2],starling:['kuppel',.35,1.8],halbgott:['kuppel',.35,1.8]};
export const things9={gueterbahnhof:[[14.82,12.85,15.6,13.6,.8,'ticket']]};
// Facts of side stories that belong to this case in the notebook.
export const side9={};
