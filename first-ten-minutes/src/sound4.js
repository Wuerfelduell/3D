// Music, ambience and short sounds of case 4, in the form audio.js explains.
const pick=a=>a[Math.floor(Math.random()*a.length)];
// clock: [seconds between ticks, loudness, x, z, how far it carries]. record: [x, z, how far]
// is where the diva sings. floor: what fighters walk on. Names with @ are methods of Sound.
export const places4={
 nordtor:{tune:'tune_night',quiet:-3,room:'street',bed:{bed_rain:-34,bed_wind:-41},near:[['bed_stove',26,17,26,17,6,-34],['bed_hiss',41,19.6,41,19.6,6,-37]],
  far:[['hufe_vorbei',70,-38],['tropfen_rinne',7,-41],['fensterladen',40,-41],['hund_fern',70,-41],['glocke_fern',110,-39]]},
 theater:{floor:'wood',tune:'tune_theater',room:'hall',bed:{bed_room:-41,bed_wind:-46},near:[['bed_record',31,8,31,8,15,-34]],record:[31,8,15],far:[['dielen_knarren',14,-37],['vm_tau_spannt',24,-38],['vm_wrack_knarren',37,-41],['ratte',70,-43]]},
 uhrturm:{floor:'wood',tune:'tune_night',quiet:-6,room:'hall',bed:{bed_wind:-38},clock:[1.5,-26,15,3,40],far:[['@coo',17,-39],['@coo',29,-37],['vm_wrack_knarren',33,-41],['@ratchet',21,-39]]},
 gaskanaele:{tune:'tune_crypt',quiet:-4,slow:.84,room:'crypt',bed:{bed_hull:-38},near:[['bed_canal',2,9.2,42,11.6,9,-33],['bed_hiss',22,3.2,22,3.2,13,-29]],clock:[1.5,-36,42,7,42],far:[['tropfen_rinne',5,-38],['ratte',40,-42],['bh_dampf_austritt',26,-41]]},
 sternwarte:{floor:'wood',tune:'tune_crypt',quiet:-4,room:'hall',bed:{bed_wind:-36,bed_room:-43},clock:[.75,-44,11,10.4,14],far:[['@ratchet',13,-38],['eule',50,-43],['dielen_knarren',35,-42]]}
};
export const cues4={
 // Case 4: a lid in the boards, a wheel on the pipe, glass that held a voice.
 trapdoor(a){a.sample('vm_wrack_knarren',-28,{echo:1,rate:1.25});a.sample('tuer_auf',-26,{echo:1,delay:.35,rate:.75});a.sample('hit_heavy',-25,{echo:1,delay:1.15,rate:.7});a.brush(480,.3,.25,1.15,.7)},
 valve(a){a.sample('bh_ventil_drehen',-25,{echo:1,rate:.9});a.brush(3400,2.6,.09,.2,1);a.sample('bh_dampf_austritt',-28,{echo:1,delay:1.9});a.sample('hit_heavy',-29,{echo:1,delay:2.2,rate:1.5})},
 phial_open(a){{const n=pick([65,69,72,74]),s=a.singer;a.tone(2350,.05,.5,0,'sine',.002,.99);a.tone(3710,.03,.35,.01,'sine',.002,.99);s.sing(n,1.1,.085,{crowd:1,mouth:'oo',size:1.15,rise:.35,fall:.3,slide:2,breath:.12});s.sing(n+2,2.4,.08,{crowd:2,mouth:'ah',size:1.15,delay:.75,rise:.4,fall:.75,slide:5,breath:.1,pan:Math.random()-.5});}},
 phials_smashed(a){for(let i=0;i<16;i++){const d=i<5?i*.03:.15+Math.random()*1.1;a.brush(3000+3500*Math.random(),.12,.3*(1-d*.6),d,1.3);a.tone(1700+3300*Math.random(),.035*(1-d*.6),.4,d,'triangle',.001,.97,Math.random()*1.6-.8)}a.sample('hit_heavy',-25,{echo:.6,rate:1.2});for(const [i,n] of [74,69,65,62].entries())a.singer.sing(n,1.3-.1*i,.075,{crowd:1,mouth:'ah',size:1.15,delay:.15+i*.13,slide:-9,rise:.03,fall:.8,pan:(i-1.5)*.4})},
 // 3:33, the first notes of the lullaby, and one stroke of the same clock.
 three(a){for(const [i,n] of [69,65,67].entries())a.toll(n,.085,4.5,i*1.1)},
 stroke(a){a.toll(45,.09,5);a.toll(57,.08,3.5);a.brush(240,.4,.35,0,.7)}
};
