import {PI,TAU,rnd,tint} from './carve.js';
import {ease,blend,cloud,crumb,openBook,penholder} from './clue-models3.js';
import {candle} from './clue-models4.js';
import {inkpot} from './clue-models5.js';
import {page} from './clue-models6.js';
// The things of the side jobs. Metres, y up, resting on y = 0, front towards +z.
// What hangs on a wall has the wall at z = 0.
const {sin,cos,abs,max,min}=Math,mix=(a,b,k)=>a+(b-a)*k;
const brass=0xc08a3a,gold=0xe8b95c,walnut=0x6e4228,dark=0x3a241a,iron=0x343a40,soot=0x0f0d0d;
// --- The board at the station: seven notes, each a mesh part of its own ---------------
export const noteSize=[.232,.318];
export function pinned(g,i){
 const [W,H]=noteSize,r=rnd(830+i);g.rotate(0,0,0,0,0,(r()-.5)*.13,()=>{
  // Held at the top, the lower corners have curled away from the wood.
  const lift=.012+r()*.02,side=r()<.5?-1:1;g.grid(8,9,(u,v)=>[(u-.5)*W,(v-.5)*H,.004+lift*ease(.55,0,v)*(.35+.65*ease(0,1,side>0?u:1-u))+.002*sin(u*5+v*7+i)],{cell:'note'+i,hue:0xffffff,finish:.05});
  g.rotate(0,H/2-.022,.006,PI/2,0,0,()=>g.turn(0,0,0,[[0,.002],[.006,.0035],[.008,.0105],[.013,.0118],[.017,.008],[.018,0]],[0x9c2a22,0xb88a3a,0x2f5a6e][i%3],i%3===1?2.7:.9,10))});
}
// --- The open drawer of the sealed cabinet ----------------------------------------------
// Pulled out along +z from z = 0.
export const boxSize=[.8,.27,.36];
export function deposit(g){
 const [W,H,D]=boxSize,t=.016,r=rnd(831);
 g.wear('wood',1.4,()=>{g.beam(0,.01,D/2,W-.03,.012,D,0x6a4428,.2);for(const s of [-1,1])g.beam(s*(W/2-.024),H*.42,D/2,t,H*.8,D,0x7c5232,.25,{b:.003,edge:1.4});g.beam(0,H/2,D+.012,W,H,.026,0x54301c,.45,{b:.006,edge:1.6});g.beam(0,H/2,D+.027,W-.09,H-.09,.01,0x47281a,.45,{b:.004,edge:1.7})});
 g.wear('brass',5,()=>{g.beam(0,H*.62,D+.036,.15,.05,.006,brass,2.7,{b:.002});for(const s of [-1,1])g.beam(s*.055,H*.3,D+.036,.018,.026,.01,brass,2.7,{b:.002})});g.tube([[-.055,H*.3,D+.044],[-.04,H*.18,D+.056],[.04,H*.18,D+.056],[.055,H*.3,D+.044]],.0052,{steps:12,sides:6,cell:'brass',hue:gold,finish:2.8});g.beam(0,H*.62,D+.0395,.12,.03,.001,0xe4d8b4,.05,{b:.0002});
 // Folders, close together. One is pulled up, and the paper from it lies across the rest.
 for(let i=0;i<17;i++){const x=-W/2+.06+i*.0425,h=.19+r()*.03,hue=[0x8a7650,0x6d6248,0x9c8a60,0x5c5a4c,0x7c5a3c][i%5];if(i>5&&i<12)continue;g.rotate(x,.018,D*.5,0,0,(r()-.5)*.16,()=>g.wear('leather',4,()=>g.beam(0,h/2,0,.012,h,D-.06,hue,.15,{b:.002,edge:1.3})))}
 for(let i=0;i<5;i++)g.rotate(-.115+i*.05,.018,D*.5,0,0,1.02+i*.03,()=>g.wear('leather',4,()=>g.beam(0,.1,0,.009,.2,D-.06,[0x8a7650,0x6d6248,0x9c8a60,0x5c5a4c,0x7c5a3c][i],.15,{b:.002,edge:1.3})));
 g.rotate(.0,H+.012,D*.55,.42,.05,0,()=>{g.beam(0,-.003,0,.262,.003,.36,0x7a2f26,.2,{b:.001,edge:1.3});page(g,'will',0,0,0,0,.243,.342,.012);
  // Ribbon and seal of the station.
  g.tube([[.11,.004,.15],[.12,.008,.19],[.108,.004,.225],[.122,-.004,.255]],.0022,{steps:10,sides:4,hue:0x7e1c1c,finish:.4});g.ball(-.066,.004,.128,.02,0x7a1a18,.9,10,.0045,.019)});
}
// --- The chimney of the foundry ------------------------------------------------------------
export const doorSize=[.66,.84],doorAt=.92;
export function sootDoor(g){
 const [W,H]=doorSize,Y=doorAt,r=rnd(832);
 // A breast of old brick with a stone lintel, blackened from the inside out.
 g.wear('bricks',.9,()=>{for(const s of [-1,1])g.beam(s*(W/2+.17),1.25,.07,.3,2.5,.2,0x5a4a44,.12,{b:.012,edge:1.15});g.beam(0,2.1,.07,W+.06,.8,.18,0x4c403c,.12,{b:.01});g.beam(0,(Y-H/2-.06)/2,.07,W+.06,Y-H/2-.06,.18,0x4c403c,.12,{b:.01})});
 g.wear('grey',1,()=>{g.beam(0,Y+H/2+.12,.11,W+.36,.17,.22,0x6a6864,.3,{b:.014,edge:1.3});g.beam(0,2.52,.09,W+.78,.09,.28,0x5e5c58,.3,{b:.014,edge:1.3});g.beam(0,Y-H/2-.045,.13,W+.24,.07,.26,0x6a6864,.3,{b:.012,edge:1.4})});
 g.grid(1,1,(u,v)=>[(u-.5)*(W+.1),Y+(v-.5)*(H+.1),.012],{hue:0x030303,finish:0});
 g.wear('tin',1.2,()=>{for(const s of [-1,1]){g.beam(s*(W/2+.01),Y,.17,.06,H+.08,.05,iron,1.9,{b:.006,edge:1.6});g.beam(0,Y+s*(H/2+.01),.17,W+.08,.06,.05,iron,1.9,{b:.006,edge:1.6})}});
 // The door stands ajar, because it will not stay shut.
 g.rotate(-W/2+.02,Y,.2,0,-.62,0,()=>{g.wear('tin',1.3,()=>{g.beam(W/2-.02,0,0,W-.05,H-.05,.022,0x3c4248,2.0,{b:.004,edge:1.6});for(const s of [-1,1])g.beam(W/2-.02,s*(H/2-.12),.016,W-.09,.05,.012,0x4a5056,2.1,{b:.003,edge:1.6})});
  g.ring(W-.11,0,.03,.034,.007,0x6a5a40,2.4,12);g.wear('brass',4,()=>g.beam(W/2-.02,.09,.018,.21,.06,.006,0x9a7436,2.5,{b:.002,edge:1.4}));for(const x of [-.07,-.02,.03,.08])g.beam(W/2-.02+x,.09,.022,.026,.026,.002,0x2a1c10,.4,{b:.0005});
  // Fingers have been at the edge, from the inside.
  for(let k=0;k<4;k++)g.ball(W-.05,.12-k*.034,.013,.012,soot,0,6,.009,.004)});
 // Soot runs down the wall in tongues and lies in a heap on the floor.
 g.grid(20,10,(u,v)=>{const x=(u-.5)*1.2,y=v*.52*(.5+.5*crumb(u*9,3))+Y-H/2-.54;return [x*.62,max(.01,y),.176+.014*ease(0,1,v)]},{cell:'grey',hue:(u,v)=>blend(0x0b0a0a,0x2a2422,crumb(u*14,v*5)),finish:.1,skip:(u,v)=>v<.75&&crumb(u*11,v*2.4+7)>.42+.4*v});
 g.grid(22,12,(u,v)=>{const a=(u-.5)*PI*1.05,d=v,k=1+.2*(cloud(u*6,v*3)-.5);return [.62*d*k*sin(a),.17*(1-d)**1.4*(.7+.6*crumb(u*9,v*5))+.003,.16+.5*d*k*cos(a)]},{turned:true,cell:'grey',hue:(u,v)=>blend(0x090808,0x262120,crumb(u*20,v*12)),finish:.05});
 // Wage slips that would not burn to the end.
 for(let i=0;i<13;i++){const a=(r()-.5)*2.6,d=.18+r()*.42,x=d*1.15*sin(a),z=.2+d*.8*cos(a),h=.12*max(0,1-d/.6);g.rotate(x,h+.012,z,(r()-.5)*.6,r()*TAU,(r()-.5)*.6,()=>g.grid(5,3,(u,v)=>[(u-.5)*.1,.006*sin(u*5+i)*v,(.5-v)*.05],{cell:'plan',uv:(u,v)=>[u*.6+.1,.3+v*.4],hue:(u,v)=>blend(0xd8c89c,0x120e0c,ease(.35,.75,crumb(u*4+i,v*3)+.3*abs(u-.5))),finish:.1,skip:(u,v)=>crumb(u*5+i*3,v*4)>.78}))}
}
// What the shift leaves behind when it falls apart: soot, clinker and the last slips.
export function sootHeap(g){
 const r=rnd(836),rim=a=>.86+.13*sin(a*2+.7)+.1*sin(a*3-1.1)+.06*sin(a*7+2),rise=(a,d)=>{const k=max(0,1-d);return .2*k**1.25*(.72+.5*cloud(4+2.4*d*sin(a),7+2.4*d*cos(a)))+.018*k*crumb(9+11*d*sin(a),4+11*d*cos(a))+.002};
 g.grid(56,13,(u,v)=>{const a=u*TAU,d=v**.85,q=d*rim(a);return [q*sin(a),rise(a,d)-.012*ease(.93,1,v),q*cos(a)]},{turned:true,cell:'grey',hue:(u,v)=>blend(0x0d0b0a,0x4d433d,crumb(5+13*v*sin(u*TAU),8+13*v*cos(u*TAU))*(.6+.5*v)),finish:.05});
 // Clinker that has rolled out of it.
 for(let i=0;i<34;i++){const a=r()*TAU,d=.25+.85*r()**.7,s=.008+.022*r()*r(),q=d*rim(a);g.ball(q*sin(a),rise(a,min(1,d))+s*.3,q*cos(a),s,i%6?0x141110:0x3a2a22,.25,6,s*.7,s*(.7+.5*r()))}
 for(let i=0;i<17;i++){const a=r()*TAU,d=.2+.85*r()**.8,q=d*rim(a),x=q*sin(a),z=q*cos(a);g.rotate(x,rise(a,min(1,d))+.012,z,(r()-.5)*.5,r()*TAU,(r()-.5)*.5,()=>g.grid(5,3,(u,v)=>[(u-.5)*.1,.007*sin(u*5+i)*v,(.5-v)*.052],{cell:'plan',uv:(u,v)=>[u*.6+.1,.3+v*.4],hue:(u,v)=>blend(0xd8c89c,0x120e0c,ease(.35,.75,crumb(u*4+i,v*3)+.3*abs(u-.5))),finish:.1,skip:(u,v)=>crumb(u*5+i*3,v*4)>.8}))}
}
// Three candles for the end of a shift, burnt down a little.
export function vigil(g){for(const [x,z,h] of [[-.36,.42,.1],[.02,.56,.13],[.38,.4,.085]]){g.turn(x,.002,z,[[0,.05],[.004,.052],[.008,.03],[.009,0]],0xd8c8a0,.4,12);candle(g,x,.008,z,h,.019,true)}}
// --- Ben's crate, with his book ------------------------------------------------------------------
export const crateTop=.5;
export function crate(g){
 const r=rnd(833),W=.6,D=.56;g.wear('wood',1.5,()=>{for(let i=0;i<4;i++){const y=.065+i*.122;for(const s of [-1,1]){g.beam(0,y,s*(D/2-.012),W,.108,.022,tint(0x6a4a30,.8+r()*.4),.25,{b:.004,edge:1.4});g.beam(s*(W/2-.012),y,0,.022,.108,D-.05,tint(0x6a4a30,.8+r()*.4),.25,{b:.004,edge:1.4})}}for(const s of [-1,1])for(const q of [-1,1])g.beam(s*(W/2-.05),.25,q*(D/2+.006),.06,.5,.018,0x55391f,.25,{b:.004,edge:1.4});for(let i=0;i<4;i++)g.beam(0,crateTop-.012,(i-1.5)*.141,W+.02,.024,.132,tint(0x7a5638,.8+r()*.4),.25,{b:.004,edge:1.5})});
 g.at(-.07,crateTop,.03,.12,()=>openBook(g,.38,.262,'sweep',0x1a1816,.024));penholder(g,.12,crateTop+.012,.21,.5);
 // The round brush of the trade, its wires black, and the weight that pulls it down.
 g.rotate(.225,crateTop+.034,-.1,0,.8,0,()=>{for(let i=0;i<26;i++){const a=i*TAU/26,q=.074+.01*r();g.rod([0,0,(i%3-1)*.008],[q*cos(a),q*sin(a)*.45,(i%3-1)*.012],.0016,0x17181a,1.2,3)}g.wear('brass',5,()=>g.ball(0,0,0,.017,0x6a5a40,2.4,9,.017,.024));g.tube([[0,0,.02],[.01,-.02,.07],[.05,-.029,.12],[.0,-.03,.16],[-.06,-.029,.13]],.0042,{steps:22,sides:5,cell:'linen',hue:0x9a865c,finish:.15})});
}
export const bundleAt=[-.02,crateTop,-.19];
export function bundle(g){for(const [x,y] of [[-.026,.018],[.012,.018],[-.007,.05]])g.rotate(x,y,0,PI/2,0,0,()=>g.turn(0,-.09,0,[[0,0],[0,.017],[.172,.0165],[.18,.013],[.181,0]],0xe6d8b4,.45,12,0,true));for(const [x,y] of [[-.026,.018],[.012,.018],[-.007,.05]])g.rod([x,y,.09],[x+.003,y+.002,.104],.0012,0x14100c,0,4);
 for(const z of [-.03,.035])g.tube(Array.from({length:15},(_,i)=>{const a=i/14*TAU;return [-.007+.044*cos(a)*(1-.2*sin(a)),.032+.036*sin(a),z+.004*sin(a*2)]}),.0026,{steps:28,sides:5,cell:'linen',hue:0x8a7448,finish:.1})}
// --- The room behind the wall ---------------------------------------------------------------------
export const archSize=[2.1,2.35];
export function niche(g){
 const [W,H]=archSize,q=W/2,s=H-q*.62,r=rnd(834),top=x=>s+.62*Math.sqrt(max(0,q*q-x*x));
 // Pale bricks fill the arch, set back a hand's breadth and a little out of true.
 g.grid(24,18,(u,v)=>{const x=(u-.5)*W*.985;return [x,v*top(x),.006+.012*(cloud(u*6,v*7)-.5)+.02*ease(.1,0,v)*sin(u*9)]},{cell:'bricks',uv:(u,v)=>[u*1.9,v*2.35*.8],hue:(u,v)=>blend(0xf6ece0,0x8c8078,.25*crumb(u*8,v*8)+.5*ease(.25,0,v)+.25*ease(.8,1,v)),finish:.08});
 // The old arch around it, brick on end, with the stones it springs from.
 const n=17;g.wear('bricks',2.2,()=>{for(let i=0;i<n;i++){const a=PI*(i+.5)/n,x=q*cos(a),y=s+q*.62*sin(a),t=Math.atan2(sin(a)*q,cos(a)*q*.62);g.rotate(x*1.06,y+.07*sin(a),.045,0,0,t,()=>g.beam(0,0,0,.24,.115,.15,tint(0x70483c,.75+r()*.45),.15,{b:.009,edge:1.3}))}
  for(const e of [-1,1])for(let j=0;j<9;j++)g.beam(e*(q+.05+.02*(j%2)),.075+j*s/9,.045,.2+.05*(j%2),s/9-.016,.15,tint(0x70483c,.75+r()*.45),.15,{b:.009,edge:1.3})});
 for(const e of [-1,1])g.wear('grey',2,()=>g.beam(e*(q+.06),s,.06,.32,.12,.19,0x7a7872,.3,{b:.014,edge:1.3}));
 // Two dark bands where a bench has rubbed against the older stones for years.
 for(const e of [-1,1])g.grid(9,4,(u,v)=>[e*(.5+.16*(u-.5)),.36+.26*v,.028+.004*sin(u*7)],{turned:e<0,cell:'grey',hue:0x3a2a24,finish:.5,skip:(u,v)=>crumb(u*7+e,v*5)>.62});
 g.grid(16,3,(u,v)=>[(u-.5)*1.5,.4+.09*v+.012*sin(u*7),.029],{cell:'wood',uv:(u,v)=>[u*.8,v*.3],hue:0x5a3e30,finish:.4,skip:(u,v)=>crumb(u*16,v*3+4)>.6});
 // One brick is loose. Behind it somebody has pushed the old shift plan, and a tin spoon hangs there.
 g.wear('bricks',3,()=>g.rotate(-.36,1.1,.05,.05,.28,.04,()=>g.beam(0,0,0,.21,.085,.1,0xc08a6c,.15,{b:.008,edge:1.2})));g.grid(1,1,(u,v)=>[-.36+(u-.5)*.25,1.14+(v-.5)*.13,.03],{hue:0x060505,finish:0});
 g.rotate(-.3,1.2,.05,-.16,.1,.09,()=>g.grid(9,8,(u,v)=>[(u-.5)*.25,(v-.5)*.21-.06,.012*sin(u*4+1)+.03*ease(.5,0,v)*ease(.3,1,u)],{cell:'plan',hue:0xffffff,finish:.05}));
 g.rotate(.4,1.29,.05,0,0,.12,()=>{g.turn(0,0,0,[[0,.004],[.012,.006],[.016,0]],0x3a3a3c,2.2,7);g.tube([[0,.0,.012],[.001,-.05,.016],[0,-.12,.014]],t=>.0034-.0008*sin(t*PI),{steps:8,sides:6,cell:'tin',hue:0xb8bcbe,finish:2.6});g.ball(0,-.145,.015,.018,0xb8bcbe,2.65,10,.03,.006)});
}
// What came of it: a bench with three cups, or a window that is only paint.
export function bench(g){
 g.wear('wood',1.1,()=>{for(const z of [-.1,.06])g.beam(0,.455,z,1.7,.045,.145,z<0?0x7a5232:0x86603c,.35,{b:.007,edge:1.5});for(const x of [-.68,.68]){g.beam(x,.22,-.02,.07,.44,.26,0x5c3c24,.3,{b:.008,edge:1.5})}g.beam(0,.26,-.02,1.3,.07,.035,0x5c3c24,.3,{b:.005,edge:1.5})});
 for(const [x,z,a,c] of [[-.42,-.03,.4,0x9cb0b8],[-.02,.0,2,0xc8c0aa],[.36,-.04,4,0x8a5a4a]]){g.turn(x,.479,z,[[0,.026],[.004,.034],[.07,.038],[.074,.04],[.072,.035],[.012,.031]],c,1.1,14,0,true);g.turn(x,.479,z,[[.058,.0335],[.0585,0]],0x2e1a0c,1.6,14);g.tube([[.036,.06,0],[.062,.056,0],[.062,.026,0],[.034,.02,0]].map(([p,y])=>[x+p*cos(a),.479+y,z+p*sin(a)]),.0048,{steps:9,sides:5,hue:c,finish:1.1})}
 g.rotate(.06,.482,.03,0,.9,0,()=>{g.beam(.03,.002,0,.1,.003,.007,0xb8bcbe,2.65,{b:.0008});g.ball(-.03,.004,0,.018,0xb8bcbe,2.65,9,.004,.012)});
}
export function painted(g){
 const lit=(x,y,w,h,c,k)=>g.beam(x,y,.034,w,h,.004,c,k,{b:.001,edge:1.05});
 g.wear('grey',1.1,()=>{lit(.12,1.3,.86,.98,0x7a4e34,.2);lit(.12,1.3,.74,.86,0xe8d6a0,.3)});g.wear('grey',1.4,()=>{for(const x of [-.07,.31])for(const y of [1.09,1.51])g.beam(x,y,.0375,.33,.38,.002,[0xf0b85a,0xe8a848,0xf4c878,0xe0983c][(x>0?1:0)+(y>1.3?2:0)],.35,{b:.0006,edge:1})});
 // Still wet: it has run at the foot, and the bucket stands below it.
 const r=rnd(835);for(let i=0;i<9;i++){const x=-.24+i*.09+r()*.03,l=.05+r()*.16;g.tube([[x,.83,.037],[x+.002,.83-l*.6,.038],[x,.83-l,.037]],t=>.004*(1-.4*t),{steps:5,sides:4,hue:0xe0bc74,finish:.9})}
 g.wear('tin',2,()=>g.turn(.86,0,.32,[[0,.1],[.01,.105],[.23,.13],[.238,.134],[.238,.126],[.04,.1]],0x7c8488,2.2,16,0,true));g.turn(.86,.17,.32,[[0,.119],[.001,0]],0xe8b45a,1.4,16);g.tube(Array.from({length:11},(_,i)=>{const a=i/10*PI;return [.86+.13*cos(a),.225+.08*sin(a),.32+.05*sin(a)]}),.0035,{steps:14,sides:5,cell:'tin',hue:0x6a7074,finish:2.3});
 g.rotate(.95,.236,.36,.1,.6,1.36,()=>{g.turn(0,-.16,0,[[0,.009],[.16,.008],[.18,.013],[.2,.013]],0x8a5a34,.5,8);g.turn(0,.04,0,[[0,.013],[.05,.018],[.075,.006]],0xe8b45a,.6,8)});
}
// --- Ada's light table ----------------------------------------------------------------------------------
export function keepsake(g){
 // The mounted print, the envelope with its receipt, and a glass on a brass foot over the eyes.
 g.rotate(0,.002,0,0,.1,0,()=>{g.beam(0,.0014,0,.2,.0028,.287,0x3a2c22,.4,{b:.0006,edge:1.4});g.grid(4,4,(u,v)=>[(u-.5)*.195,.0032,(.5-v)*.28],{cell:'portrait',hue:0xffffff,finish:.95})});
 g.rotate(-.23,.001,.05,0,-.32,0,()=>{g.beam(0,.0014,0,.19,.0024,.13,0xb8a880,.05,{b:.0005});g.facet([[-.095,.003,-.065],[.095,.003,-.065],[.0,.0055,.012]],[0,-1,0],0xa8966c,.05);g.rotate(.03,.0045,.045,0,.18,0,()=>g.grid(6,4,(u,v)=>[(u-.5)*.15,.0035*sin(u*3+1),(.5-v)*.09],{cell:'bill',uv:(u,v)=>[.04+.92*u,.6+.38*v],hue:0xf4ecd8,finish:.05}))});
 g.rotate(.004,.0,-.0,0,.1,0,()=>{for(let i=0;i<3;i++){const a=i*TAU/3+.52;g.tube([[.052*cos(a),.062,.052*sin(a)],[.057*cos(a),.03,.057*sin(a)],[.066*cos(a),.004,.066*sin(a)]],.0034,{steps:7,sides:6,cell:'brass',hue:gold,finish:2.8});g.ball(.066*cos(a),.004,.066*sin(a),.0055,gold,2.75,7,.004)}
  g.rotate(0,.064,0,PI/2,0,0,()=>{g.ring(0,0,0,.05,.0052,gold,2.8,30);g.ring(0,0,.006,.05,.0034,brass,2.75,30)})});
 // The needle that did it lies in a dish, with curls of varnish.
 g.turn(.215,0,.075,[[0,.03],[.003,.044],[.012,.05],[.014,.048],[.006,.04],[.004,0]],0xd8dcd8,1.4,16);const r=rnd(836);for(let i=0;i<7;i++)g.tube([[.2+r()*.03,.007,.06+r()*.03],[.206+r()*.03,.013,.066+r()*.03],[.2+r()*.04,.007,.07+r()*.03]],.0008,{steps:6,sides:3,hue:0xc89a5a,finish:1.3});g.rotate(.215,.018,.07,0,.7,PI/2,()=>{g.turn(0,-.07,0,[[0,.004],[.08,.0046],[.09,.003]],0x2a1a14,.8,7);g.turn(0,-.07,0,[[.09,.002],[.13,.0009],[.145,0]],0xc8ccd0,2.9,5)});
}
export const lens=g=>g.rotate(.004,.066,0,0,0,0,()=>g.turn(0,0,0,[[-.003,0],[-.002,.03],[0,.048],[.003,.03],[.0055,0]],0xb8d4d8,.5,22));
// --- The bill at Villa Ashcombe -----------------------------------------------------------------------------
export function estate(g){
 g.wear('leather',3,()=>g.beam(-.02,.003,0,.52,.006,.42,0x0c0b10,.2,{b:.002,edge:1.6}));page(g,'bill',-.07,.0065,.0,.07,.243,.331,.014,0x9c9486);
 // A black-edged envelope, a purse that has been turned out, and the coins it held.
 g.rotate(.15,.007,-.075,0,-.25,0,()=>{g.beam(0,.0014,0,.16,.0024,.11,0x17151a,.1,{b:.0004});g.beam(0,.0016,0,.142,.0026,.092,0x948e82,.05,{b:.0004})});
 g.wear('leather',6,()=>g.grid(14,8,(u,v)=>{const a=u*TAU,q=.045*(1-.3*v)*(1+.12*sin(a*5+v*3));return [.17+q*cos(a),.008+.045*sin(v*PI)*(.8+.2*sin(a*3)),.09+q*sin(a)*.8]},{turned:true,cell:'leather',hue:0x4a2a2c,finish:.5}));g.ring(.17,.024,.09,.03,.0026,brass,2.7,16);
 for(const [x,z,k] of [[.1,.14,0],[.118,.166,0],[.122,.158,.003],[.21,.158,0]])g.turn(x,.0066+k,z,[[0,0],[0,.0112],[.0018,.0115],[.0022,.0105],[.0022,0]],0xb4bcc2,2.8,16);
 inkpot(g,-.25,-.13);penholder(g,-.235,.008,.05,1.9);
}
// --- The ticket on the bench --------------------------------------------------------------------------------
export function fare(g){
 g.rotate(0,.001,0,0,.28,0,()=>g.grid(12,7,(u,v)=>[(u-.5)*.23,.003+.009*ease(.7,1,u)*ease(.5,1,v)+.004*max(0,sin(u*7+v*3))*crumb(u*4,v*4),(.5-v)*.13],{cell:'ticket',hue:(u,v)=>blend(0xffffff,0x8a9aa0,.4*crumb(u*5,v*5)),finish:.55}));
 // A stoker's glove, stiff with coal, holds it down.
 g.rotate(.17,.0,-.03,0,-.5,0,()=>{g.wear('leather',6,()=>{g.ball(0,.018,0,.048,0x2a221c,.5,12,.02,.055);for(let i=0;i<4;i++)g.tube([[-.03+i*.02,.018,.045],[-.034+i*.023,.02,.08],[-.036+i*.025,.012,.108-.012*abs(i-1.4)]],.0105,{steps:7,sides:7,cell:'leather',hue:0x2e251e,finish:.5});g.tube([[.04,.018,.01],[.066,.017,.035],[.07,.011,.06]],.011,{steps:6,sides:7,cell:'leather',hue:0x2e251e,finish:.5});g.turn(0,0,-.06,[[0,.05,.03],[.03,.052,.034],[.034,.046,.028]],0x241c16,.5,12)})});
 const r=rnd(837);for(let i=0;i<26;i++){const a=r()*TAU,d=.06+r()*.16;g.ball(d*cos(a)*1.4,.001,d*sin(a)*.7,.003+r()*.006,0x8aa0a8,1.9,7,.0014+r()*.001)}
}
// --- The register at the gate of St. Ebba -------------------------------------------------------------------
export const caseSize=[.62,.5];
export function registerCase(g){
 const [W,H]=caseSize;g.wear('wood',1.6,()=>{g.beam(0,0,.03,W,H,.05,0x3e2c20,.35,{b:.006,edge:1.4});for(const s of [-1,1]){g.beam(s*(W/2-.02),0,.085,.045,H+.02,.08,0x54382a,.4,{b:.007,edge:1.6});g.beam(0,s*(H/2-.012),.085,W,.045,.08,0x54382a,.4,{b:.007,edge:1.6})}});
 g.grid(6,6,(u,v)=>[(u-.5)*(W-.1),(v-.5)*(H-.09),.0625+.004*sin(u*5+v*4)],{cell:'register',hue:0xf4ecd4,finish:.1});
 // A little lead roof, a lantern hook, and moss on whatever faces up.
 for(const s of [-1,1])g.wear('grey',2,()=>g.rotate(0,H/2+.09,.1,0,0,s*-.42,()=>g.beam(s*(W/4+.02),0,0,W/2+.1,.018,.24,0x5a6468,1.1,{b:.004,edge:1.4})));for(let i=0;i<14;i++){const x=(i-6.5)*.05;g.ball(x,H/2+.112-.44*abs(x),.2,.018+.01*crumb(i,2),0x4a5a2c,.1,6,.007)}
 g.ring(0,-H/2-.045,.09,.02,.004,0x6a5a40,2.3,10);for(const s of [-1,1])g.wear('brass',5,()=>g.beam(s*(W/2-.02),.12,.128,.02,.05,.006,brass,2.6,{b:.0015}));
}
export const pane=g=>g.beam(0,0,.108,caseSize[0]-.075,caseSize[1]-.06,.003,0x9cb8c0,.5,{b:.0005});
// --- Orrin's slip in the gas main ------------------------------------------------------------------------------
export function orrin(g){
 page(g,'slip',0,.002,0,.12,.235,.165,.016);
 // His cap, his clasp knife stuck through the corner, and an empty lamp.
 g.rotate(-.27,.0,-.03,0,.4,0,()=>{g.wear('linen',5,()=>{g.turn(0,0,0,[[0,.088],[.016,.095],[.045,.098],[.075,.078],[.092,.04],[.096,0]],0x24304a,.1,20,0,true);g.turn(0,.004,0,[[0,.096],[.012,.102],[.03,.102],[.036,.097]],0x1a2338,.1,20,0,true)});g.ball(0,.1,0,.016,0x7a2a22,.1,9,.014)});
 g.rotate(-.1,.006,.07,.5,.9,.12,()=>{g.facet([[-.004,0,0],[.004,0,0],[.006,.055,0],[-.006,.055,0]],[0,0,-1],0xb8bec2,2.85);g.facet([[-.004,0,0],[.004,0,0],[.006,.055,0],[-.006,.055,0]],[0,0,1],0xb8bec2,2.85);g.wear('wood',6,()=>g.beam(0,.105,0,.019,.1,.013,0x4a2c1a,.5,{b:.003,edge:1.5}))});
 g.at(.26,0,-.05,.3,()=>{g.wear('tin',3,()=>{g.turn(0,0,0,[[0,.05],[.03,.054],[.034,.03],[.04,.028]],0x5c5648,2.2,12);g.turn(0,.17,0,[[0,.034],[.02,.045],[.03,.02],[.05,.012],[.054,0]],0x5c5648,2.2,12)});g.turn(0,.04,0,[[0,.028],[.04,.04],[.1,.036],[.13,.03]],0x1c1e1c,1.4,12,0,true);for(let i=0;i<3;i++){const a=i*TAU/3;g.rod([.048*cos(a),.03,.048*sin(a)],[.042*cos(a),.18,.042*sin(a)],.0028,0x5c5648,2.2,5)}});
}
// --- Edmund's envelope --------------------------------------------------------------------------------------------
export const tableTop=.68;
export function sideTable(g){
 g.wear('wood',1.8,()=>{g.turn(0,tableTop-.028,0,[[0,.2],[.008,.27],[.02,.285],[.028,.28],[.028,0]],walnut,.75,26,0,true);g.turn(0,0,0,[[.12,.05],[.16,.055],[.22,.03],[.4,.024],[.52,.036],[.6,.045],[.655,.1]],0x5e3622,.7,14,0,true);for(let i=0;i<3;i++){const a=i*TAU/3+.3;g.tube([[.03*cos(a),.2,.03*sin(a)],[.13*cos(a),.15,.13*sin(a)],[.2*cos(a),.05,.2*sin(a)],[.25*cos(a),.018,.25*sin(a)]],t=>.022-.006*t,{steps:9,sides:7,cell:'wood',hue:0x5e3622,finish:.7})}});
}
export function addendum(g){
 // The blue envelope is torn open. Half of what it holds has been pushed back in.
 g.rotate(-.1,.001,.06,0,.5,0,()=>{g.beam(0,.0018,0,.25,.0032,.15,0x2f4a7a,.1,{b:.0006});g.grid(3,3,(u,v)=>[(u-.5)*.248,.0038,(.5-v)*.148],{cell:'blue',hue:0xffffff,finish:.15});g.ball(.0,.004,.012,.019,0x5a2c86,.9,10,.0045,.018)});
 page(g,'addendum',.07,.005,-.04,-.14,.2,.272,.016);g.rotate(.075,.0085,.105,0,.22,0,()=>{page(g,'claim',0,0,0,0,.125,.166,.012);g.ring(-.035,.002,-.078,.006,.0011,0xb8bec2,2.8,10)});
 // A night light for a debtor. Nobody has filled it yet.
 g.turn(-.13,0,-.13,[[0,.036],[.006,.04],[.016,.024],[.022,.02]],brass,2.6,12,0,true);g.turn(-.13,.02,-.13,[[0,.022],[.02,.034],[.06,.03],[.085,.02]],0x5c7c86,.9,14,0,true);
}
export const nightlight=g=>g.turn(-.13,.03,-.13,[[0,.001],[.01,.008],[.024,.0085],[.042,.004],[.055,0]],0xffb85a,6.2,9,0,true);
// --- The house book of St. Brigid ---------------------------------------------------------------------------------
export function lectern(g){
 g.wear('wood',1.3,()=>{g.beam(0,.03,.0,.52,.06,.42,0x4a3020,.4,{b:.012,edge:1.5});g.beam(0,.5,-.02,.12,.9,.12,0x5c3c26,.45,{b:.014,edge:1.5});for(const s of [-1,1])g.rotate(s*.1,.88,-.02,0,0,s*-.7,()=>g.beam(0,0,0,.05,.26,.07,0x5c3c26,.45,{b:.008,edge:1.5}));
  g.rotate(0,1.03,0,.36,0,0,()=>{g.beam(0,0,0,.64,.034,.48,0x6a4830,.5,{b:.008,edge:1.6});g.beam(0,.028,.226,.64,.04,.026,0x54362a,.5,{b:.006,edge:1.6})})});
 g.rotate(0,1.055,.0,.36,0,0,()=>{openBook(g,.52,.36,'house',0x2a3a34,.034);g.tube([[-.01,.04,-.17],[.012,.036,.0],[.004,.034,.17],[.02,.02,.21],[.012,-.03,.25]],.0036,{steps:16,sides:4,cell:'linen',hue:0x7e2a26,finish:.3});penholder(g,.12,.006,.205,-.03)});
}
