import * as T from 'three';
import {PI,TAU,rnd,tint,color} from './carve.js';
import {Stone} from './crypt-craft.js';
import {iron,brass,gild} from './iron.js';
import {SHOPS} from './relief.js';
import {boards,beam,timber,wet,rust,bolt} from './docks-craft.js';
const {sin,cos,sqrt,abs,max,min,floor}=Math;
// Rails, wagons, signals and the night train of the goods yard. Engines and carriages are
// built along x with the front at +x; y 0 is the top of the rails.
export const RAIL=.76;
const oil=0x14191c,livery=0x1d3336,maroon=0x3d1f22,steel=0x59636a;
// Something turned that lies along x: rows are [x, radius].
export const tube=(g,x,y,z,rows,c,k,n=16)=>g.rotate(x,y,z,0,0,-PI/2,()=>g.turn(0,0,0,rows,c,k,n));
// A disc wheel or a spoked wheel standing across z.
export function roller(g,x,y,z,r,{spokes=0,c=oil}={}){
 g.rotate(x,y,z,PI/2,0,0,()=>{if(!spokes){g.turn(0,-.07,0,[[0,r+.03],[.04,r+.03],[.04,r],[.14,r],[.14,r*.82],[.1,r*.78],[.1,r*.3],[.17,r*.25],[.18,0]],c,.55,16);return}
  g.turn(0,-.07,0,[[0,r*.84],[0,r+.03],[.04,r+.03],[.04,r],[.14,r],[.14,r*.84],[0,r*.84]],steel,.6,24);g.turn(0,-.08,0,[[0,0],[0,r*.2],[.2,r*.2],[.21,0]],c,.6,10);for(let i=0;i<spokes;i++){const a=i*TAU/spokes;g.rod([sin(a)*r*.18,0,cos(a)*r*.18],[sin(a)*r*.86,0,cos(a)*r*.86],r*.045,c,.45,4)}
  // Balance weight.
  g.sheet(6,1,(u,v)=>[sin((u-.5)*1.3)*r*(.55+.3*v),.075,cos((u-.5)*1.3)*r*(.55+.3*v)],c,.5)});
}
// Two rails on sleepers. sunk: the rails lie level with the ground, as in a yard.
export function track(g,x0,x1,z,y,{sunk=false,seed=1}={}){
 const r=rnd(seed);
 for(const s of [-1,1]){g.box((x0+x1)/2,y-.07,z+s*RAIL,x1-x0,.14,.07,rust,.3);g.box((x0+x1)/2,y-.004,z+s*RAIL,x1-x0,.012,.075,0xa9b4bc,.95);if(sunk){g.box((x0+x1)/2,y-.03,z+s*(RAIL-.1),x1-x0,.05,.03,rust,.35);g.box((x0+x1)/2,.006,z+s*(RAIL-.065),x1-x0,.004,.05,0x07090a,.1)}}
 if(!sunk)for(let x=max(x0,-28);x<min(x1,72);x+=.68){g.box(x,y-.17,z+(r()-.5)*.06,.26,.14,2.5,tint(0x3f342c,.7+r()*.6),-2);if(x>-2&&x<40)for(const s of [-1,1])g.box(x,y-.09,z+s*RAIL,.18,.05,.26,rust,.3)}
}
const buffers=(g,x,s,y=1.0)=>{for(const z of [-.85,.85]){tube(g,x,y,z,s>0?[[0,.09],[.3,.08],[.32,.2],[.36,.19],[.38,0]]:[[-.38,0],[-.36,.19],[-.32,.2],[-.3,.08],[0,.09]],oil,.6,10)}g.rod([x,y-.05,0],[x+s*.3,y-.18,0],.035,iron,.6,5)};
// Open wagon for coal, L metres long, its middle at 0.
export function wagon(g,L,{c=0x4a3b32,load=1,seed=1,mark=true}={}){
 const r=rnd(seed*19+3),w=1.1,X=L/2-.35;
 // From across the lines one plank per side is enough.
 const side=mark?boards:(g,a,b,y0,y1,z,c)=>g.box((a+b)/2,(y0+y1)/2,z,b-a,y1-y0,.05,c,-2);
 g.box(0,.98,0,L-.7,.2,2.0,0x2a2522,-2);for(const s of [-1,1]){side(g,-X,X,1.08,2.35,s*w,c,{w:.21,d:.05,uneven:.0});for(let i=0;i<=6;i++){const x=-X+i*X/3;g.box(x,1.7,s*(w+.05),.08,1.4,.05,iron,.5);if(mark)for(const y of [1.2,2.2])bolt(g,x,y,s*(w+.085),.02)}g.box(0,2.4,s*w,L-.66,.07,.12,iron,.45);g.at(s*X,0,0,PI/2,()=>side(g,-w,w,1.08,2.45,0,c,{w:.21,d:.06}))
  // Door in the middle with its hinges and a brake lever.
  g.box(0,1.68,s*(w+.06),1.4,1.1,.03,tint(c,.82),-2);for(const x of [-.5,.5])g.box(x,1.66,s*(w+.09),.09,1.15,.03,iron,.5);g.rod([.2,.62,s*(w+.06)],[2.0,.8,s*(w+.1)],.03,iron,.5,5);if(mark)g.box(-X*.62,1.95,s*(w+.031),1.2,.26,.012,0xa8a294,.05)}
 for(const x of [-L*.27,L*.27]){for(const z of [-RAIL,RAIL])roller(g,x,.46,z,.46);g.rod([x,.46,-1],[x,.46,1],.06,iron,.5,6);for(const s of [-1,1]){g.box(x,.55,s*.98,.3,.26,.14,oil,.4);g.box(x,.8,s*.98,.95,.06,.08,iron,.5)}}
 buffers(g,L/2-.35,1);buffers(g,-L/2+.35,-1);
 if(load){g.sheet(18,6,(u,v)=>{const x=(u*2-1)*(X-.04),z=(v*2-1)*(w-.04);return [x,2.15+.5*load*(1-(u*2-1)**4)*(1-(v*2-1)**2)+.09*sin(x*5+z*7+seed)*cos(z*6-x*3),-z]},0x0e1114,.3,{});for(let i=0;i<(mark?70:16);i++){const u=r()*2-1,v=r()*2-1,s=.06+r()*.1;g.rotate(u*(X-.2),2.2+.5*load*(1-u**4)*(1-v*v),v*(w-.15),r()*3,r()*3,0,()=>g.box(0,0,0,s*1.6,s*1.2,s*1.3,tint(0x20252b,.5+r()),.75))}}
}
// The engine, seen from both sides. Its driving wheels come from drivers(), since they turn.
export const DRIVE=[.7,2.65,4.6],RD=.8;
export function engine(g,fine){
 const lines=(x0,x1,y0,y1,z)=>{for(const y of [y0,y1])fine.box((x0+x1)/2,y,z,x1-x0,.02,.012,gild,.8);for(const x of [x0,x1])fine.box(x,(y0+y1)/2,z,.02,y1-y0,.012,gild,.8)};
 g.box(2.7,.98,0,10.2,.34,1.1,oil,.4);g.box(3.3,1.42,0,8.6,.06,2.5,oil,.45);for(const s of [-1,1]){g.box(3.3,1.34,s*1.24,8.6,.12,.03,maroon,.4);fine.box(3.3,1.4,s*1.262,8.6,.015,.01,gild,.8)}
 // Boiler, smokebox, firebox, bands of brass.
 tube(g,1.2,2.3,0,[[0,.84],[4.3,.8],[4.3,.88],[5.95,.88],[5.98,.8],[6.02,0]],livery,.7,26);tube(g,5.5,2.3,0,[[0,.885],[1.66,.885]],oil,.45,26);g.box(.6,2.1,0,1.5,1.5,1.7,livery,.65);g.sheet(12,1,(u,v)=>[-.15+1.5*(1-v),2.8+.32*sin(u*PI),.86*cos(u*PI)],livery,.65,{flip:true});
 for(const x of [1.3,2.4,3.5,4.6,5.5])tube(fine,x,2.3,0,[[0,.83],[0,.865],[.06,.865],[.06,.83]],brass,.85,26);
 tube(fine,7.2,2.3,0,[[0,.7],[.05,.68],[.09,.5],[.13,.2],[.14,0]],oil,.6,20);fine.at(7.36,2.3,0,PI/2,()=>{fine.ring(0,0,0,.69,.025,steel,.7,22);for(let i=0;i<2;i++)fine.rotate(0,0,-.03,0,0,.5+i*PI/2,()=>fine.box(0,0,0,.035,.46,.03,brass,.8));for(let i=0;i<10;i++){const a=i*TAU/10;fine.ball(.62*cos(a),.62*sin(a),-.02,.03,steel,.6,5)}});
 // Chimney with a copper lip, dome, valves, whistle.
 g.turn(6.45,3.05,0,[[0,.42],[.1,.3],[.2,.24],[.85,.27],[.9,.36],[1.0,.37],[1.04,.3],[.98,.22]],oil,.55,16);fine.turn(6.45,3.93,0,[[0,.29],[.03,.375],[.1,.38],[.13,.3]],0xa8683a,.85,16);
 fine.turn(3.7,3.02,0,[[0,.48],[.1,.36],[.4,.34],[.6,.27],[.72,.13],[.76,0]],brass,.9,18);fine.turn(1.9,3.05,0,[[0,.2],[.12,.14],[.5,.1],[.56,.14],[.6,0]],brass,.9,12);fine.turn(.7,3.1,.2,[[0,.05],[.2,.05],[.22,.09],[.36,.09],[.4,0]],brass,.9,8);
 // Cab: open at the back, a round-cornered window on each side, warm fire inside.
 for(const s of [-1,1]){const z=s*1.18;g.box(-1.25,1.85,z,1.9,.85,.05,livery,.65);g.box(-2.1,2.9,z,.2,1.3,.05,livery,.65);g.box(-.42,2.9,z,.24,1.3,.05,livery,.65);g.box(-1.25,3.48,z,1.9,.16,.05,livery,.65);lines(-2.12,-.36,1.5,2.2,z+s*.03);for(const y of [2.29,3.38])fine.box(-1.25,y,z,1.46,.04,.08,brass,.8);for(const x of [-1.98,-.54])fine.box(x,2.84,z,.04,1.1,.08,brass,.8);fine.rod([-2.25,1.3,z],[-2.25,2.6,z],.022,brass,.85,5);g.box(-2.1,.75,s*1.05,.4,.05,.3,iron,.5);g.box(-2.1,1.1,s*1.05,.05,.7,.3,iron,.5);
  // Hand rail, splashers, sand pipe.
  fine.rod([1.3,2.75,s*.82],[6.9,2.75,s*.84],.02,brass,.85,5);for(const x of [2.2,3.8,5.4])fine.rod([x,2.62,s*.76],[x,2.76,s*.84],.018,brass,.8,4);for(const x of DRIVE)g.sheet(10,1,(u,v)=>{const a=PI*u;return [x-.95*cos(a),1.42+.42*sin(a),s*(1.18-.24*v)]},livery,.6,{flip:s>0});for(const x of DRIVE)g.sheet(10,1,(u,v)=>{const a=PI*u;return [x-.95*cos(a)*v,1.42+.42*sin(a)*v,s*1.18]},livery,.6,{flip:s<0});
  // Cylinder and valve chest.
  tube(g,6.0,.88,s*1.12,[[0,0],[.02,.3],[1.0,.3],[1.02,0]],oil,.6,14);g.box(6.5,1.28,s*1.1,1.0,.3,.42,oil,.5);tube(fine,6.95,.88,s*1.12,[[0,.31],[.06,.31],[.1,.12],[.12,0]],steel,.8,12);fine.rod([6.0,.88,s*1.18],[5.0,.86,s*1.18],.035,steel,.9,6);
  roller(g,6.75,.45,s*RAIL,.45,{spokes:9});fine.box(7.62,1.02,s*.0,.02,.02,.02,oil)}
 g.sheet(10,1,(u,v)=>{const a=(u-.5)*1.6;return [-2.5+2.4*v,3.56+.42*(cos(a)-cos(.8))*1.4,1.36*sin(a)/sin(.8)]},oil,.35,{});g.sheet(10,1,(u,v)=>{const a=(u-.5)*1.6;return [-2.5+2.4*v,3.53+.42*(cos(a)-cos(.8))*1.4,1.36*sin(a)/sin(.8)]},0x3a2a1c,.1,{flip:true});
 g.box(-.3,2.5,0,.06,2.1,2.3,oil,.5);fine.box(-.36,1.95,0,.04,.42,.5,0xff7a24,2.2);fine.box(-.37,2.55,.4,.04,.16,.16,0xffc070,1.5);g.box(-1.25,1.45,0,2.2,.06,2.3,0x2a2119,-2);
 // The driver leans out, cap and all.
 g.at(-1.1,1.48,.72,0,()=>{g.turn(0,0,0,[[0,.17],[.8,.2],[1.2,.23],[1.35,.12],[1.38,0]],0x191d22,.05,10);g.ball(0,1.53,.05,.12,0x7a5a48,.1,9);g.turn(0,1.58,.05,[[0,.14],[.08,.135],[.1,0]],0x0f1216,.1,10);g.rod([0,1.2,.1],[.25,.95,.45],.06,0x191d22,.05,6)});
 // Buffer beam, lamp irons, the great lamp.
 g.box(7.78,1.05,0,.14,.42,2.5,maroon,.45);buffers(g,7.85,1,1.05);for(const s of [-1,1]){fine.box(7.9,1.2,s*1.0,.18,.24,.2,oil,.5);fine.at(8.0,1.2,s*1.0,PI/2,()=>fine.rotate(0,0,0,PI/2,0,0,()=>fine.turn(0,0,0,[[0,.075],[.02,.07],[.03,0]],0xffcf8a,2.6,10)));g.rod([7.75,1.4,s*1.0],[7.0,1.44,s*1.1],.03,iron,.5,4)}
 fine.box(7.3,3.28,0,.34,.36,.34,oil,.6);tube(fine,7.44,3.28,0,[[0,.2],[.1,.24],[.12,.2],[.13,0]],brass,.85,14);tube(fine,7.55,3.28,0,[[0,.19],[.03,.12],[.04,0]],0xffe2a8,3.4,14);
}
// One pair of driving wheels round 0, and the rod that couples all three.
export function drivers(g){for(const s of [-1,1])g.at(0,0,0,0,()=>{roller(g,0,0,s*RAIL,RD,{spokes:14,c:maroon});g.rod([0,-.32,s*(RAIL+.05)],[0,-.32,s*1.12],.06,steel,.9,7)});g.rod([0,0,-1],[0,0,1],.09,iron,.6,8)}
export function coupling(g){for(const s of [-1,1]){g.box((DRIVE[0]+DRIVE[2])/2,0,s*1.13,DRIVE[2]-DRIVE[0],.11,.05,steel,.9);for(const x of DRIVE)g.rotate(x,0,s*1.15,PI/2,0,0,()=>g.turn(0,-.04,0,[[0,.11],[.08,.11],[.09,0]],steel,.9,10));g.rod([DRIVE[1],0,s*1.2],[5.3,.12,s*1.2],.045,steel,.9,6)}}
export function tender(g,fine){
 g.box(0,1.05,0,4.6,.24,2.2,oil,.4);g.box(-.15,1.85,0,4.2,1.4,2.3,livery,.65);for(const s of [-1,1]){fine.box(-.15,2.62,s*1.13,4.2,.16,.05,oil,.5);for(const y of [1.35,2.35])fine.box(-.15,y,s*1.157,3.8,.022,.012,gild,.8);for(const x of [-2.05,1.75])fine.box(x,1.85,s*1.157,.022,1.0,.012,gild,.8);fine.at(-.15,1.86,s*1.165,s>0?0:PI,()=>{for(let i=0;i<8;i++)fine.rotate(0,0,0,0,0,i*PI/4,()=>fine.face([-.04,0,0],[.04,0,0],[0,i%2?.2:.38,0],[0,i%2?.2:.38,0],gild,.85,{to:[0,0,1]}))})}
 for(const x of [-1.4,0,1.4])for(const s of [-1,1]){roller(g,x,.5,s*RAIL,.5);g.box(x,.68,s*1.0,.34,.26,.12,oil,.4)}g.box(0,.86,-1.02,4.2,.14,.06,oil,.4);g.box(0,.86,1.02,4.2,.14,.06,oil,.4);
 g.sheet(12,5,(u,v)=>{const x=(u*2-1)*1.8,z=(v*2-1)*1.0;return [x,2.55+.55*(1-(u*2-1)**2)*(1-(v*2-1)**2)+.1*sin(x*6+z*5),-z]},0x0e1114,.3,{});for(let i=0;i<34;i++){const u=g.r()*2-1,v=g.r()*2-1;g.rotate(u*1.6,2.6+.55*(1-u*u)*(1-v*v),v*.8,g.r()*3,g.r()*3,0,()=>g.box(0,0,0,.2,.15,.17,tint(0x20252b,.5+g.r()),.75))}
}
// A carriage of the night train, L long, its middle at 0. The side towards +z is the good one.
export function carriage(g,fine,L=11.4){
 const X=L/2-.35,w=1.12,r=rnd(88);
 g.box(0,1.0,0,L-.7,.22,2.1,oil,.4);g.box(0,1.62,0,L-.7,1.06,2*w,maroon,.6);g.box(0,3.05,0,L-.7,.36,2*w,maroon,.6);g.box(0,2.5,0,L-.78,.75,2*w-.16,0x120d0c,.2);for(const s of [-1,1])g.box(s*(X-.02),2.5,0,.06,.8,2*w,maroon,.6);
 // Roof in two steps with a row of small lit panes between.
 const arc=(y,h,W,x,flip)=>g.sheet(10,1,(u,v)=>{const a=(u-.5)*2;return [-x+2*x*v,y+h*(1-a*a),W*a]},0x2b3236,.3,{flip});arc(3.22,.26,w+.1,X+.12,false);g.box(0,3.5,0,L-1.2,.24,1.1,maroon,.5);arc(3.62,.14,.68,X-.1,false);for(let i=0;i<14;i++)for(const s of [1])fine.box((i-6.5)*.72,3.52,s*.557,.5,.13,.012,0xffb860,1.5);for(const x of [-3.4,-1,1.4,3.8])fine.turn(x,3.74,0,[[0,.1],[.1,.09],[.14,.16],[.2,0]],oil,.4,8);
 const doors=[-X+.62,X-.62],wins=[];for(let i=0;i<7;i++)wins.push(-X+1.85+i*(2*X-3.7)/6);
 // Nobody ever sees the side towards the far line.
 for(const s of [1])g.at(0,0,0,s>0?0:PI,()=>fine.at(0,0,0,s>0?0:PI,()=>{
  for(const [i,x] of wins.entries()){fine.pane(x,2.5,w-.01,.98,.72,SHOPS+(i*5+(s>0?3:1))%24,tint(0xffd9a8,1.35+.3*r()));for(const o of [-.55,.55])fine.box(x+o,2.5,w,.12,.8,.05,maroon,.6);fine.box(x,2.12,w+.01,1.0,.03,.05,brass,.8);fine.box(x,2.72,w,.98,.025,.03,0x2a1a16,.4);
   // Curtains gathered at the sides.
   for(const o of [-1,1])fine.sheet(4,2,(u,v)=>[x+o*(.48-.17*u*(1-.55*sin(v*PI*.8))),2.15+.7*v,w+.004+.012*sin(u*14)],0x7a2f2c,.05,{flip:o>0})}
  for(const y of [1.2,2.05,3.0,3.16])fine.box(0,y,w+.006,2*X,.02,.014,gild,.8);for(const x of [...doors.flatMap(d=>[d-.45,d+.45]),...wins.map(x=>x+(2*X-3.7)/12)])fine.box(x,1.62,w+.006,.02,.82,.014,gild,.75);
  for(const d of doors){fine.box(d,2.0,w+.012,.78,1.9,.02,tint(maroon,1.25),.65);fine.pane(d,2.48,w+.03,.46,.66,SHOPS+7,tint(0xffd9a8,1.3));fine.box(d+.3,1.85,w+.05,.05,.16,.04,gild,.9);for(const o of [-.52,.52])fine.rod([d+o,1.5,w+.06],[d+o,2.7,w+.06],.018,brass,.85,5);fine.box(d,.82,w+.06,.8,.04,.28,timber,-2);fine.box(d,.5,w+.12,.8,.04,.26,timber,-2);for(const o of [-.36,.36])fine.box(d+o,.75,w+.04,.03,.55,.04,iron,.5)}}));
 for(const b of [-X+1.9,X-1.9]){g.box(b,.72,0,2.6,.16,1.8,oil,.4);for(const x of [b-.85,b+.85])for(const s of [-1,1]){roller(g,x,.47,s*RAIL,.47);g.box(x,.6,s*1.0,.3,.24,.1,oil,.4)}for(const s of [-1,1])g.box(b,.82,s*1.0,2.5,.12,.07,oil,.4)}
 for(const s of [-1,1])g.rod([-1.6,.75,s*.7],[1.6,.75,s*.7],.05,iron,.5,5);buffers(g,X,1);buffers(g,-X,-1);g.box(X+.28,2.2,0,.5,2.0,1.0,0x14110f,.1);
}
// Semaphore. The arm is a mesh of its own round its pivot, so it can fall.
export function mast(g,h){
 g.box(0,.25,0,.5,.5,.5,0x5f666b,.05);g.post(0,.4,0,.11,h-.4,0x9a9a92,.15,8,.075);g.turn(0,h,0,[[0,.12],[.06,.12],[.12,.05],[.24,.09],[.34,.03],[.5,0]],maroon,.5,8);for(let y=.8;y<h-1.2;y+=.32){g.rod([-.34,y,-.07],[-.02,y,-.07],.014,iron,.5,4)}g.rod([-.34,.5,-.07],[-.34,h-1.1,-.07],.018,iron,.5,4);g.box(-.1,h-1.15,-.1,.7,.05,.5,timber,-2);g.box(.15,h-.62,.12,.2,.3,.2,oil,.5);g.rod([.12,.6,.1],[.12,h-.75,.1],.012,iron,.5,4);
}
export function arm(g){g.box(-.62,0,.0,1.15,.24,.03,0xb03428,.35);g.box(-.98,0,.018,.1,.24,.004,0xd8d4c4,.1);g.box(-.62,0,-.018,1.15,.24,.004,0xd8d4c4,.1);g.box(.14,0,0,.34,.3,.03,oil,.5);g.ball(0,0,.02,.06,brass,.8,7)}
// Water crane for the engines: a column, a swinging arm, a leather hose.
export function waterCrane(g){
 g.turn(0,0,0,[[0,.34],[.1,.34],[.14,.24],[.5,.2],[.54,.26],[.62,.26],[.66,.17],[2.9,.14],[2.94,.22],[3.1,.24],[3.2,.16],[3.5,.1],[3.6,.14],[3.75,0]],0x3d4a4c,.55,12);g.line([[0,3.05,0],[0,3.12,-.8],[0,3.05,-1.9],[0,2.85,-2.2]],.11,0x3d4a4c,.55,9);g.rod([0,3.6,0],[0,3.15,-1.8],.02,iron,.6,4);
 g.sheet(8,5,(u,v)=>{const a=u*TAU,q=.12+.03*v+.012*sin(a*3);return [sin(a)*q,2.88-1.15*v,-2.2+cos(a)*q+.05*v]},0x4a3a2c,.15,{flip:true});g.ring(0,1.3,.24,.2,.02,0x8a2f24,.5,14);g.rod([0,1.3,0],[0,1.3,.24],.025,iron,.6,5);g.rod([0,2.95,-1.0],[.0,1.5,-1.0],.008,iron,.4,3);
}
export function pole(g,x,z,h,y=0){g.post(x,y,z,.13,h,0x3a3029,-2,7,.09);for(const [d,w] of [[.3,1.7],[.75,1.4]]){g.box(x,y+h-d,z,.1,.1,w,0x453a30,-2);for(const o of [-.45,-.25,.25,.45])g.turn(x,y+h-d+.05,z+o*w,[[0,.02],[.05,.02],[.07,.05],[.13,.045],[.17,0]],0x9ab8b4,.8,6)}}
export function wires(g,xs,z,h,y=0){for(let i=1;i<xs.length;i++)for(const [d,w] of [[.18,1.7],[.63,1.4]])for(const o of [-.45,-.25,.25,.45]){let p=null;for(let k=0;k<=6;k++){const t=k/6,q=[xs[i-1]+(xs[i]-xs[i-1])*t,y+h-d-.55*4*t*(1-t),z+o*w];if(p)g.rod(p,q,.009,0x0c0f12,.2,3);p=q}}}
// Clouds of steam in one draw call: [x, y, z, size, rise, blow x, blow z]. set(k) lets it out.
export function plume(root,list,noise){
 const r=rnd(5150),at=[],way=[],corner=[],index=[],u={k:{value:0},time:{value:0},smoke:{value:noise},wind:{value:0}};
 for(const [x,y,z,s,up,bx,bz] of list){const n=12;for(let i=0;i<n;i++){const j=at.length/3,q=r();for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){at.push(x,y,z);way.push(up,bx,bz,s);corner.push(a,b,i/n,q)}index.push(j,j+1,j+2,j,j+2,j+3)}}
 const g=new T.BufferGeometry();for(const [n,a,k] of [['position',at,3],['way',way,4],['corner',corner,4]])g.setAttribute(n,new T.Float32BufferAttribute(a,k));g.setIndex(index);
 const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
  vertexShader:`attribute vec4 way,corner;uniform float time,k,wind;varying vec2 p;varying float life,seed,low;
   void main(){p=corner.xy;seed=corner.w;life=fract(time*(.23+.05*way.w)+corner.z+seed*.05);float t=life;vec3 a=position;
    a.y+=way.x*(1.-pow(1.-t,1.7));a.x+=way.y*(1.-pow(1.-t,2.2))+wind*t*t*3.+sin(seed*40.+t*3.)*.3*t;a.z+=way.z*(1.-pow(1.-t,2.2))+cos(seed*50.+t*2.)*.3*t;
    low=a.y;vec4 v=modelViewMatrix*vec4(a,1.);float q=seed*6.+t*(seed-.5)*3.,c=cos(q),s=sin(q);v.xy+=mat2(c,s,-s,c)*corner.xy*way.w*(.25+t*1.35)*(.6+.4*k);gl_Position=projectionMatrix*v;}`,
  fragmentShader:`uniform sampler2D smoke;uniform float k,time;varying vec2 p;varying float life,seed,low;
   void main(){float n=texture2D(smoke,p*.011+seed*7.).r*.65+texture2D(smoke,p*.03+seed*3.+time*.002).g*.35,r=length(p);
    float a=smoothstep(1.,.15,r+(.5-n)*.9)*smoothstep(0.,.08,life)*pow(1.-life,1.4)*.62*k;
    // The lamps of the yard warm it from below, the sky cools it from above.
    vec3 c=mix(vec3(.5,.36,.25),vec3(.24,.29,.4),clamp(low*.22+p.y*.25,0.,1.))*(.65+.6*n);gl_FragColor=vec4(c*a,a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`}));m.name='Steam of the engine';m.frustumCulled=false;m.layers.set(1);root.add(m);
 return {set(k){u.k.value=k;m.visible=k>.002},update(t,wind){u.time.value=t%1000;u.wind.value=wind}};
}
