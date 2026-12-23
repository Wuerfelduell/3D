// Music, ambience and short sounds of case 7, in the form audio.js explains (air: see sound5.js).
const db=v=>10**(v/20),near=(a,x,z,reach)=>Math.max(0,1-Math.hypot(a.at.x-x,a.at.z-z)/reach);
// A breath: almost no voice in it, only air shaped by a mouth.
const breath=(a,v,length,out,pan)=>a.singer.sing(out?62:67,length,v,{crowd:1,size:1.3,mouth:out?'oh':'eh',breath:5,rise:length*.45,fall:.5,wobble:0,pan,to:a.bedVeil});
let inhale=true,beat=0,line=0;
const hummed=[[69,2],[65,1],[67,2],[62,1],[64,2],[65,1],[62,3],[0,4]];
export const places7={
 // Drops that nobody finds, a clock, and coal that settles behind the wall.
 kontor_thorne:{tune:'tune_thorne',room:'hall',bed:{bed_room:-39,bed_wind:-47},clock:[1,-33,4.2,3.4,15],
  air:[a=>{const n=1+Math.floor(Math.random()*3),p=a.side(9,5.7);for(let i=0;i<n;i++){const d=i*(.5+.2*Math.random());a.tone(1150+500*Math.random(),.05,.07,d,'sine',.002,1.7,p);a.tone(2300,.012,.05,d+.03,'sine',.002,1.4,p)}return 3.5+5*Math.random()}],
  far:[['ds_kalk_rieseln',15,-36],['dielen_knarren',24,-39],['hufe_vorbei',60,-41]]},
 // Nine children, one breath.
 waisenhaus:{floor:'wood',tune:'tune_brigid',quiet:-2,room:'hall',bed:{bed_wind:-38,bed_room:-43},near:[['bed_stove',3,8.4,3,8.4,7,-35]],
  air:[a=>{const v=.034*(.25+.75*near(a,20.5,9.5,15));inhale=!inhale;for(let i=0;i<3;i++)breath(a,v,inhale?1.5:2,!inhale,(i-1)*.7);return inhale?1.6:2.7}],
  far:[['dielen_knarren',19,-38],['fensterladen',35,-41],['eule',55,-43]]},
 // The loom beats like a slow heart, and somebody hums over it.
 traumkeller:{room:'crypt',bed:{bed_crypt:-37,bed_hull:-40},
  air:[(a,down)=>{const v=(.45+.55*near(a,12,4.7,15))*db(down),p=a.side(12,4.7),two=beat++%2;a.brush(two?240:320,.2,.3*v,0,.6);a.tone(two?147:174,.09*v,.3,0,'triangle',.004,.7,p);a.brush(1700,.07,.13*v,.03,1);if(!two)a.ratchet(-42+20*Math.log10(v),p);return two?1.55:.5},
   (a,down)=>{const [n,l]=hummed[line++%8];if(n)a.singer.sing(n,l*.8+.15,.055*db(down)*(.5+.5*near(a,12,4.7,16)),{crowd:1,mouth:'hum',size:1.12,rise:.25,fall:.35,wobble:1.1,to:a.bedVeil,pan:a.side(12,4.7)});return l*.8}],
  far:[['tropfen_rinne',18,-40],['vm_tau_spannt',20,-39]]}
};
export const cues7={
 // Jasper's three notes.
 flute(a){for(const [i,n] of [74,79,76].entries()){const f=440*2**((n-69)/12),l=i===2?1.5:.5,d=i*.52;a.tone(f,.1,l,d,'sine',.05,.998);a.tone(f*2,.014,l*.8,d,'sine',.05,.998);a.tone(f*3,.005,l*.6,d,'sine',.04,1);a.brush(f*2.4,l*.5,.05,d,1)}},
 threadcut(a){a.brush(5200,.06,.6,0,1.4);a.brush(4100,.05,.3,.07,1.2);for(const [i,f] of [1318,1976,2637].entries())a.tone(f,.075/(i+1),1.4,.08+i*.02,'triangle',.001,.82,(i-1)*.5);a.brush(2600,.9,.07,.12,.7)},
 loomfire(a){a.brush(900,1.5,.35,0,.6);a.brush(320,1.9,.4,.1,.5);for(let i=0;i<14;i++)a.brush(1500+2500*Math.random(),.05,.35*Math.random()+.1,.3+Math.random()*2.6,1.2);a.sample('vm_wrack_knarren',-27,{echo:1,delay:.8});for(let i=0;i<5;i++)a.tone(1760-190*i,.025,.8,.4+i*.3,'triangle',.002,.7);a.sample('hit_heavy',-24,{echo:1,delay:2.4,rate:.6})},
 marble(a){let d=0;for(let i=0;i<7;i++){a.tone(2850+90*(i%3),.17*.72**i,.09,d,'sine',.001,.99);a.tone(5100,.05*.72**i,.05,d,'sine',.001,1);d+=.3*.72**i}a.brush(2200,.9,.05,d,1.3)},
 // Eight children take one deep breath, each at its own moment, and find their voices.
 wake(a){for(let i=0;i<8;i++){const d=i*.16+.1*Math.random(),pan=(i-3.5)*.25;a.singer.sing(67,.7,.05,{crowd:1,size:1.3,mouth:'eh',breath:4,rise:.45,fall:.2,delay:d,pan});if(i%2===0)a.singer.sing([72,76,74,79][i/2],.5,.06,{crowd:1,size:1.32,mouth:i%4?'oh':'ah',delay:d+.8,slide:i%4?3:-2,rise:.08,fall:.5,breath:.3,pan})}a.sample('schritt_holz',-31,{echo:1,delay:1.5})}
};
