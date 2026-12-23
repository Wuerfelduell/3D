// Music, ambience and short sounds of case 9, in the form audio.js explains (air: see sound5.js).
const db=v=>10**(v/20),hz=n=>440*2**((n-69)/12),near=(a,x,z,reach)=>Math.max(0,1-Math.hypot(a.at.x-x,a.at.z-z)/reach);
// The star rings like a bell the wrong way round: it swells for a long time and then breaks off.
const star=(a,n,v,l,pan=0)=>{for(const [m,g] of [[1,1],[1.19,.5],[2,.6],[2.67,.25],[4.1,.12]])a.tone(hz(n)*m,v*g,l,0,'sine',l*.86,1.004,pan)};
const theirs=[62,69,64,72,57],hummed=[69,65,67,62,64,65,62,0,69,67,65,64,62,0,0];
let lit=0,sung=0,note=0;
export const places9={
 // Dead pines in the wind, dogs far below, and over everything the star.
 krater:{tune:'tune_stars',quiet:-2,room:'yard',bed:{bed_wind:-33},
  air:[(a,down)=>{star(a,[50,57,53,48][lit++%4],.05*db(down)*(.4+.6*near(a,22,7,34)),5.5,a.side(22,7));return 6.5+2*Math.random()},
   (a,down)=>{const v=near(a,34,23,15)*db(down);if(v>.05)for(let i=0;i<3;i++)a.tone(hz(86+[0,3,7,10][Math.floor(Math.random()*4)]),.02*v,1.6,i*.3*Math.random(),'sine',.02,1.002,a.side(34,23));return 1.6+2*Math.random()}],
  far:[['hund_fern',26,-37],['eule',45,-40],['kraehe',38,-39],['vm_wrack_knarren',24,-39],['glocke_fern',90,-40]]},
 // The star stands in the slit. Five voices are in it that belong to other people.
 kuppel:{floor:'wood',room:'crypt',bed:{bed_wind:-34,bed_hull:-37},clock:[1,-37,11,3.6,16],
  air:[(a,down)=>{star(a,[45,52,50,43][lit++%4],.075*db(down),4.2,a.side(11,4));return 3.1},
   (a,down)=>{const i=sung++%5;a.singer.sing(theirs[i]+(sung%10>4?-2:0),3.4,.04*db(down),{crowd:1,size:[1,1.16,1.1,1.3,.96][i],mouth:['oh','ah','oo','eh','oo'][i],rise:2.3,fall:.12,wobble:1.4,breath:.3,pan:(i-2)*.4,to:a.bedVeil});return 2.3}],
  far:[['@ratchet',12,-38],['@cooling',19,-39],['dielen_knarren',30,-40]]},
 // Felix hums. Water runs down the wall, and the stove helps nobody.
 zellen:{room:'crypt',bed:{bed_room:-36,bed_crypt:-39},near:[['bed_stove',18.6,5.8,18.6,5.8,9,-30]],
  air:[a=>{const n=hummed[note++%hummed.length];if(n)a.singer.sing(n-12,.72,.03+.07*near(a,5.4,4.5,13),{crowd:1,size:1.02,mouth:'hum',rise:.14,fall:.3,wobble:.8,to:a.bedVeil,pan:a.side(5.4,4.5)});return n?.66:1.5}],
  far:[['tropfen_rinne',6,-37],['ratte',38,-42],['ui_schreiben',45,-43]]},
 // Rain on tin, wagons that bump into each other somewhere, a whistle beyond the houses.
 gueterbahnhof:{tune:'tune_night',quiet:-5,room:'yard',bed:{bed_rain:-33,bed_wind:-40},near:[['bed_hiss',24,3,30,7,12,-38]],
  air:[a=>{for(let i=0;i<5;i++){const d=Math.random()*.5;a.brush(2100+1900*Math.random(),.05,.05+.06*Math.random(),d,1.3);if(i<2)a.tone(700+500*Math.random(),.008,.12,d,'triangle',.001,.96,Math.random()-.5)}return .45},
   a=>{const p=Math.random()*1.4-.7,n=3+Math.floor(Math.random()*4);for(let i=0;i<n;i++){const d=i*(.19+.03*i);a.brush(620,.16,.13*.86**i,d,.7);a.tone(215-6*i,.028*.86**i,.4,d,'triangle',.002,.93,p);a.tone(870-20*i,.01*.86**i,.3,d,'triangle',.001,.97,p)}return 16+16*Math.random()}],
  far:[['ds_zug_pfiff_fern',42,-36],['ds_zug_fern',55,-37],['hund_fern',60,-41],['tropfen_rinne',11,-40]]}
};
const glass=(a,n,over)=>{for(let i=0;i<n;i++){const d=i<n/3?i*.02:.1+Math.random()*over,k=1-.7*d/(over+.1);a.brush(2700+3900*Math.random(),.1,.34*k,d,1.3);a.tone(1500+3600*Math.random(),.036*k,.4,d,'triangle',.001,.97,Math.random()*1.6-.8)}};
export const cues9={
 // A light goes home: a small bell, and one breath that isn't his.
 starname(a){for(const [m,v] of [[1,.08],[2.01,.04],[3.02,.018],[5.4,.008]])a.tone(hz(81)*m,v,2.4/m**.4,0,'sine',.002,.999);a.singer.sing(69,1.3,.075,{crowd:1,size:1.14,mouth:'ah',breath:1.2,delay:.12,slide:3,rise:.4,fall:.65})},
 // A mirror as large as a cart wheel turns in its ring.
 mirror(a){a.sample('vm_wrack_knarren',-28,{echo:1,rate:.8});a.brush(360,2.3,.3,0,.5);a.brush(1250,2.2,.09,.1,.8);for(let i=0;i<9;i++){a.tone(415+9*i,.045,.16,.15+i*.23,'triangle',.002,.95);a.brush(2300,.03,.22,.15+i*.23,1.2)}a.sample('hit_heavy',-25,{echo:1,delay:2.35,rate:.65});star(a,57,.05,2.4)},
 starbreak(a){a.silence(1.2);a.sample('hit_heavy',-23,{echo:1,rate:.6});a.sample('starling_ende',-25,{echo:1,delay:.1,rate:1});glass(a,20,2.4);for(const [i,n] of [81,76,72,69,64,57].entries())a.tone(hz(n),.05,1.8,.05+i*.12,'sine',.002,.93,(i-2.5)*.3);a.brush(300,2.4,.4,.05,.5)},
 // The five leave, then the sky is only sky.
 starfade(a){for(const [i,n] of theirs.entries()){a.singer.sing(n+(i%2?5:7),2.6,.055,{crowd:1,size:[1,1.16,1.1,1.3,1.3][i],mouth:'ah',delay:i*.42,slide:4,rise:.5,fall:.75,breath:.35,pan:(i-2)*.4});a.tone(hz(n+24),.035,1.8,i*.42,'sine',.003,1.002,(i-2)*.4)}a.tone(hz(45),.09,4.5,0,'sine',.4,.86);a.tone(hz(57),.06,4,0,'sine',.4,.86)},
 // The old man stands up straight.
 transform(a){a.sample('starling_verwandlung',-24,{echo:1,rate:1});for(const [i,n] of [45,52,57,64,69].entries())a.singer.sing(n,3,.042,{crowd:2,size:.9+.08*i,mouth:'ah',delay:i*.18,slide:2,rise:1.9,fall:.1,pan:(i-2)*.35});a.brush(2600,3,.1,0,.8);for(let i=0;i<8;i++)a.sample('starling_stern',-31+i*.5,{echo:1,delay:1.4+i*.16,rate:2**([0,2,3,5,7,8,10,12][i]/12)})},
 trainwhistle(a){a.sample('zug_pfeife',-24,{echo:1,rate:1})},
 // The night train comes in, brakes, and breathes out.
 trainin(a){a.sample('ds_zug_einfahrt',-23,{echo:.6,rate:1});a.sample('ds_zug_bremse',-26,{echo:.6,delay:4.6});a.sample('bh_dampf_austritt',-25,{echo:.7,delay:6.2,rate:.8});a.sample('bh_dampf_austritt',-28,{echo:.7,delay:7.3,rate:.7});a.sample('hit_heavy',-28,{echo:1,delay:6,rate:.7})},
 cellgate(a){a.sample('tuer_metall',-25,{echo:1,rate:.85});for(let i=0;i<4;i++)a.tone(1240+310*i,.03,.14,.05+i*.07,'triangle',.001,.97);a.sample('tuer_zu',-25,{echo:1,delay:.95,rate:1.1});a.tone(330,.05,.9,.97,'triangle',.002,.98)}
};
