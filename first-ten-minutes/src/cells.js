// Case 9: the cells behind the north wall of the station. One corridor, four
// arches with bars, one lamp. Whoever sits here was brought in by the player.
import * as T from 'three';
import {PI,TAU,rnd,tint} from './carve.js';
import {Stone,COURSE} from './crypt-craft.js';
import {iron,brass} from './iron.js';
import {quietLife,bucket,broom} from './life.js';
import {boards,bolt,timber,rust} from './docks-craft.js';
import {chair} from './warehouse-craft.js';
import {stove} from './north-craft.js';
import {inStages} from './stages.js';
const {sin,cos,sqrt,abs,max,min,round}=Math;
// Corridor from west to east, cells in the north. The bars stand in the front wall.
const X0=3,X1=21,Z0=6,Z1=9.2,BACK=3.1,H=3.15,W=1.62,SPRING=1.32,BARS=5.8,HALF=2.0;
export const cellAt=[5.4,9.8,14.2,18.6],lampAt=[9.8,2.62,6.7];
const brick=0x7a6a60,plaster=0x7f8078,trim=0x6e757a,cool=0x9fb4e0;
// A bunk on chains against the back wall, straw mattress, grey blanket, flat pillow.
function bunk(g,x,seed,tidy){
 const r=rnd(seed),z=BACK+.44;g.at(x,0,z,0,()=>{
  for(let i=0;i<4;i++)g.box(0,.36,-.3+i*.2,1.94,.05,.185,tint(timber,.75+r()*.5),-2);g.box(0,.33,.41,2.0,.09,.05,iron,.5);
  for(const s of [-1,1]){g.rod([s*.92,.38,.4],[s*.92,1.28,-.4],.013,iron,.55,5);g.ring(s*.92,1.3,-.4,.04,.01,iron,.5,8);g.box(s*.9,.18,.36,.06,.36,.06,iron,.5)}
  g.sheet(14,6,(u,v)=>{const a=(v-.5)*2,e=max(0,abs(a)-.8)/.2,b=max(0,abs(u*2-1)-.94)/.06;return [(u-.5)*1.9,.5-.09*e*e-.07*b+.012*sin(u*23+v*5),.4-.8*v]},0x8a8468,.05,{ao:(u,v)=>.7+.3*sin(PI*v)});
  // The blanket: folded square on the tidy one, thrown back on the others.
  if(tidy){for(let i=0;i<3;i++)g.box(.62,.535+i*.045,-.02,.5,.042,.58,tint(0x5f6a70,.85+i*.12),.05)}
  else g.sheet(16,10,(u,v)=>{const q=.12+1.0*u,h=.52+.03*sin(u*17+v*7)+.05*sin(PI*min(1,u*1.3))*abs(sin(v*6+seed));return [q-.2,v>.82?h-(v-.82)*1.5:h,-.36+.8*min(v,.86)+.05*sin(u*9+seed)]},(u,v)=>tint(0x59646b,.75+.35*sin(u*21+v*9)**2),.05,{flip:true});
  g.sheet(8,6,(u,v)=>[-.82+.42*u,.5+.1*(sin(PI*u)*sin(PI*v))**.5,.3-.6*v],0xa39d88,.05,{ao:(u,v)=>.7+.3*sin(PI*v)});
 });
}
// Marks in the plaster: tallies, and what each of them left there.
const scratch=(g,pts,w=.009,c=0xb9b6a8)=>{for(let i=1;i<pts.length;i++){const [a,b]=pts[i-1],[p,q]=pts[i],l=Math.hypot(p-a,q-b)||1,nx=-(q-b)/l*w,ny=(p-a)/l*w;g.face([a-nx,b-ny,.012],[p-nx,q-ny,.012],[p+nx,q+ny,.012],[a+nx,b+ny,.012],tint(c,.7+g.r()*.6),.05,{to:[0,0,1]})}};
const tally=(g,x,y,n)=>{for(let i=0;i<n;i++){const u=x+floor(i/5)*.24;if(i%5<4)scratch(g,[[u+i%5*.04,y],[u+i%5*.04+.01,y+.14]],.006);else scratch(g,[[u-.03,y+.02],[u+.16,y+.12]],.006)}},floor=Math.floor;
const marks=[
 // Felix: five lines and a tune on them.
 g=>{for(let j=0;j<5;j++)scratch(g,[[-1.0,1.5+j*.055],[-.3,1.51+j*.055],[.55,1.49+j*.055]],.004);[[-.85,1.53],[-.68,1.6],[-.52,1.66],[-.33,1.6],[-.12,1.71],[.08,1.62],[.28,1.54]].forEach(([x,y],i)=>{g.at(x,y,.014,0,()=>g.face([-.028,0,0],[0,-.02,0],[.028,0,0],[0,.02,0],0xc9c6b8,.05,{to:[0,0,1]}));scratch(g,[[x+.024,y],[x+.03,y+.17]],.004);if(i%3===1)scratch(g,[[x+.03,y+.17],[x+.09,y+.11]],.007)});tally(g,-1.0,1.16,14)},
 // Lucan: the pale square where the mirror hung, four empty screws.
 g=>{g.face([-.32,1.35,.008],[.3,1.35,.008],[.3,2.0,.008],[-.32,2.0,.008],0x9a9c94,.05,{to:[0,0,1]});for(const x of [-.29,.27])for(const y of [1.38,1.97])g.ball(x,y,.012,.012,iron,.7,5);tally(g,.55,1.3,9)},
 // Miss Wren: everything in rows, and stitches where others count days.
 g=>{for(let j=0;j<3;j++)for(let i=0;i<14;i++){const x=-.95+i*.13,y=1.45+j*.14;scratch(g,[[x,y+.06],[x+.045,y],[x+.09,y+.06]],.006)}},
 // Miriam: a great bell in chalk, drawn over and over, and its cracks.
 g=>{for(let k=0;k<4;k++){const o=k*.012;scratch(g,Array.from({length:19},(_,i)=>{const t=i/18*2-1,a=abs(t);return [-.35+(t<0?-1:1)*(.12+.5*a**.45*(.55+.45*a))*(1+o),2.12-1.0*a**1.5+o]}),.007,0xc6c4b8)}scratch(g,[[-.98,1.12],[-.35,1.06],[.28,1.12]],.008);scratch(g,[[-.35,1.12],[-.34,.94]],.02);scratch(g,[[-.12,1.9],[-.2,1.66],[-.1,1.5],[-.16,1.3]],.006,0x40423e)}
];
export const buildCells=inStages(function*(material){
 const root=new T.Group(),blocks=[],lamps=[],life=[],r=rnd(1851),block=(...a)=>blocks.push(a);
 const shell=new Stone(3),rooms=new Stone(5),things=new Stone(7),night=new Stone(9),bars=cellAt.map((_,i)=>new Stone(20+i));
 yield;
 // --- Front wall with four arches, plinth, iron beams under a ceiling of flat brick vaults ---
 shell.at(0,0,Z0,0,()=>{
  const ends=[X0-.05,7.6,12,16.4,X1+.05];for(let i=0;i<4;i++){const x=cellAt[i];
   shell.wall(ends[i],ends[i+1],()=>H+.12,brick,{seed:i*3,hole:{x,w:W,y:SPRING}});shell.recess(x,W,SPRING,.42,brick,{back:false,seed:i});
   shell.arch(x,SPRING,.03,W,W,.3,.12,17,trim,{key:.07,soffit:true});shell.jambs(x,W,SPRING,0,trim,.3,.05);
   // Number plate over each cell.
   shell.box(x,2.86,.12,.3,.2,.03,0x2a3338,.5);const n=[[[0,1]],[[-1,1],[1,1]],[[-2,1],[0,1],[2,1]],[[-2,1],[.4,0],[2,0]]][i];for(const [u,s] of n)if(s)shell.box(x+u*.03,2.86,.138,.014,.12,.01,brass,.7);if(i===3){shell.rotate(x+.02,2.86,.138,0,0,.22,()=>shell.box(0,0,0,.013,.12,.01,brass,.7));shell.rotate(x+.055,2.86,.138,0,0,-.22,()=>shell.box(0,0,0,.013,.12,.01,brass,.7))}}
  for(const x of [7.6,12,16.4]){shell.box(x,1.6,.08,.36,3.2,.18,tint(trim,.86),-1);shell.box(x,.2,.12,.5,.4,.26,tint(trim,.7),.06);shell.box(x,2.82,.13,.5,.16,.3,trim,.07)}
 });
 shell.at(0,0,Z1,PI,()=>shell.wall(-X1-.05,-X0+.05,()=>H+.12,brick,{seed:11}));
 for(const [x,a,s] of [[X0,PI/2,1],[X1,-PI/2,4]])shell.at(x,0,(Z0+Z1)/2,a,()=>shell.wall(-1.75,1.75,()=>H+.3,brick,{seed:s}));
 // Oil paint up to the shoulder: dull green, a dark line above it.
 const paint=(g,x0,x1,y=1.28)=>{const n=max(1,round((x1-x0)/.5));g.sheet(n,3,(u,v)=>[x0+(x1-x0)*u,.02+(y-.02)*v,.016],(u,v)=>tint(0x3f564c,.62+.4*v+.12*sin(u*31+v*7)),.32);g.box((x0+x1)/2,y+.02,.02,x1-x0,.035,.02,0x20302b,.3)};
 shell.at(0,0,Z1,PI,()=>paint(shell,-X1,-X0));for(const [x,a,l] of [[X0,PI/2,[[-1.6,-.68],[.68,1.6]]],[X1,-PI/2,[[-1.6,1.6]]]])shell.at(x,0,(Z0+Z1)/2,a,()=>{for(const [p,q] of l)paint(shell,p,q)});
 for(let i=0;i<9;i++){const x=X0+i*2.25;if(i<8)shell.sheet(6,2,(u,v)=>[x+2.25*u,H-.02+.24*sin(PI*u),Z0-.05+(Z1-Z0+.1)*v],0x6a5a50,-1,{uv:(u,v,p)=>[p[2],p[0]],ao:(u)=>.55+.3*sin(PI*u)});for(const [y,w] of [[H-.1,.2],[H+.0,.05]])things.box(x,y,(Z0+Z1)/2,w===.2?.2:.05,w===.2?.025:.16,Z1-Z0,0x2c3236,.4)}
 yield;
 // --- The four cells ---
 cellAt.forEach((x,i)=>{
  const g=rooms,dark=[.75,1.05,.72,.7][i];
  g.at(0,0,BACK,0,()=>{g.sheet(10,8,(u,v)=>{const X=x-HALF+2*HALF*u,top=2.0+.85*sqrt(max(0,1-((X-x)/HALF)**2));return [X,top*v,0]},plaster,-1,{uv:(u,v,p)=>[(p[0]+i)*COURSE,p[1]*COURSE],ao:(u,v)=>dark*(.6+.4*min(1,v*3))});});
  for(const s of [-1,1])g.sheet(6,5,(u,v)=>[x+s*HALF,2.05*v,s>0?BACK+(Z0-.4-BACK)*u:Z0-.4-(Z0-.4-BACK)*u],plaster,-1,{flip:false,uv:(u,v,p)=>[p[2]*COURSE+i,p[1]*COURSE],ao:(u,v)=>dark*(.55+.45*min(1,v*3))});
  g.sheet(12,3,(u,v)=>{const a=PI*u;return [x-HALF*cos(a),2.0+.85*sin(a),BACK+(Z0-.4-BACK)*v]},tint(plaster,.8),-1,{flip:false,uv:(u,v,p)=>[p[2],u*4],ao:()=>dark*.62});
  g.at(0,0,Z0-.4,PI,()=>{for(const [a,b] of [[-x-HALF,-x-W],[-x+W,-x+HALF]])g.sheet(2,4,(u,v)=>[a+(b-a)*u,2.0*v,.0],plaster,-1,{ao:()=>dark*.5})});
  // A small barred window high up; behind it the last blue of the evening.
  g.at(x+.75,0,BACK,0,()=>{night.at(x+.75,0,BACK,0,()=>night.face([-.24,1.92,.02],[.24,1.92,.02],[.24,2.36,.02],[-.24,2.36,.02],0x8fa8dc,1.35,{to:[0,0,1],ao:[.5,.6,1,.85]}));for(let k=0;k<4;k++)g.rod([-.18+k*.12,1.9,.05],[-.18+k*.12,2.38,.05],.014,iron,.5,5);g.box(0,1.88,.05,.62,.08,.16,trim,.07);g.box(0,2.41,.05,.62,.08,.14,trim,.07);for(const s of [-1,1])g.box(s*.29,2.14,.05,.08,.46,.14,trim,.07)});
  g.at(x,0,BACK,0,()=>marks[i](g));if(i<3)bunk(g,x-(i===1?.0:.05),31+i*7,i===2);else bunk(g,x-.62,77,false);
  bucket(g,x+1.62,BACK+.4);for(let k=0;k<16;k++)g.rotate(x-1.6+r()*3.2,.012,BACK+.9+r()*1.5,0,r()*3,0,()=>g.box(0,0,0,.14+r()*.12,.008,.012,tint(0x9a8a55,.6+r()*.6),.05));
  // What was left to them.
  if(i===2){g.box(x-1.35,.42,BACK+.95,.42,.03,.32,timber,-2);for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]])g.rod([x-1.35+a*.17,0,BACK+.95+b*.12],[x-1.35+a*.15,.42,BACK+.95+b*.1],.018,timber,-2,5);g.turn(x-1.35,.435,BACK+.95,[[0,0],[0,.07],[.012,.085],[.014,.0]],0xb9b7a8,.5,12);g.turn(x-1.35,.45,BACK+.95,[[0,.025],[.02,.04],[.07,.048],[.07,.042],[.03,.0]],0xb9b7a8,.5,10)}
  if(i===0){g.at(x+1.2,.008,BACK+1.5,.5,()=>g.sheet(3,2,(u,v)=>[(u-.5)*.3,.01+.02*sin(u*5),(.5-v)*.21],0xa9a283,.05))}
  if(i===3){g.turn(x+1.3,0,BACK+.5,[[0,.05],[.02,.05],[.2,.055],[.21,.03],[.0,.0]],0x5a6a6a,.6,9)}
  // --- Bars: a fixed part on the left, the door on the right with its lock ---
  const b=bars[i],y=u=>SPRING+sqrt(max(0,W*W-u*u))-.02;for(let k=0;k<=24;k++){const u=-W+.05+(2*W-.1)*k/24;b.rod([x+u,.0,BARS],[x+u,y(u),BARS],.0135,0x2f3a40,.55,6);if(k%2)b.turn(x+u,1.02,BARS,[[-.03,.014],[-.012,.026],[.012,.026],[.03,.014]],0x3c484e,.6,6)}
  for(const h of [.07,1.02,1.09,1.9]){const w=h>SPRING?sqrt(W*W-(h-SPRING)**2):W;b.box(x,h,BARS,2*w,.045,.032,0x323e44,.55)}
  for(const u of [.12,1.2])b.box(x+u,.98,BARS,.055,1.96,.05,0x35424a,.55);b.box(x+.66,1.95,BARS,1.13,.055,.05,0x35424a,.55);b.box(x+.24,1.05,BARS+.02,.24,.3,.09,0x3c484e,.6);b.post(x+.24,1.05,BARS+.07,.0,.0,brass,.7,4);b.rotate(x+.24,1.07,BARS+.07,PI/2,0,0,()=>b.turn(0,0,0,[[0,.045],[.012,.045],[.014,.0]],brass,.8,12));b.box(x+.24,1.045,BARS+.086,.012,.05,.004,0x0a0d0f,0);for(const h of [.3,1.7])b.turn(x+1.2,h,BARS,[[-.07,.0],[-.07,.035],[.07,.035],[.07,0]],0x3c484e,.6,8);
  b.box(x-.8,1.13,BARS+.09,.42,.022,.17,0x3a464c,.55);
 });
 yield;
 // --- The lamp in front of number two, on a hook in the beam ---
 {const [x,y,z]=lampAt;things.chain(x,H-.08,y+.02,z,.05);things.lantern(x,y,z,1.05);lamps.push([x,y-.36,z,6.2,0xffb45e])}
 yield;
 // --- The stove at the warm end. It warms nobody here ---
 things.at(20.2,0,8.35,-.6,()=>stove(things));things.line([[20.6,1.85,8.33],[20.6,2.58,8.35],[20.6,2.62,9.2]],.045,0x2b3338,.5,7);lamps.push([20.2,.95,8.35,3.4,0xff8a3a]);block(19.6,7.9,21,9.2,1.2);
 yield;
 // --- South wall: bench, table with the book of arrivals, keys, a notice, broom and bucket ---
 things.at(14.2,0,Z1-.22,PI,()=>{const g=things;g.box(0,.44,0,2.3,.055,.36,0x5b4230,-2);for(const s of [-1,0,1]){g.box(s*1.0,.22,0,.07,.44,.3,0x4a3527,-2)}g.box(0,.2,.0,2.05,.05,.05,0x4a3527,-2)});block(12.95,8.75,15.45,Z1,.5);
 things.at(7.6,0,Z1-.3,PI,()=>{const g=things;g.box(0,.75,0,1.1,.045,.5,0x5f4631,-2);for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]])g.box(a*.48,.37,b*.19,.055,.74,.055,0x4d3827,-2);g.box(0,.66,0,.98,.12,.4,0x4d3827,-2);
  g.rotate(-.12,.79,.04,.12,.1,0,()=>{for(const s of [-1,1])g.sheet(5,1,(u,v)=>[s*(.01+.17*u),.012+.02*sin(PI*u),(.5-v)*.25],0xb9b196,.05,{flip:s<0});g.box(0,0,0,.37,.012,.27,0x4a2c22,.1)});g.turn(.3,.772,-.08,[[0,.035],[.05,.035],[.06,.015],[.07,0]],0x1c2628,.7,8);g.rod([.3,.84,-.08],[.36,1.02,-.03],.004,0xc9c4b2,.1,4);g.turn(.42,.772,.1,[[0,.04],[.09,.042],[.09,.036],[.02,.0]],0x6a6d68,.6,9)});block(6.95,8.6,8.25,Z1,.8);
 things.at(9.6,0,Z1-.02,PI,()=>{const g=things;g.box(0,1.66,.03,.62,.42,.035,0x3d2c20,-2);for(let i=0;i<4;i++){const x=-.225+i*.15;g.rod([x,1.78,.04],[x,1.76,.09],.008,brass,.7,5);if(i===1)continue;g.ring(x,1.71,.085,.04,.007,iron,.7,12);g.rod([x,1.67,.085],[x+.01,1.52,.08],.008,0x59646a,.7,5);g.box(x+.028,1.535,.08,.04,.035,.008,0x59646a,.7)}});
 things.at(11.4,0,Z1-.02,PI,()=>{const g=things;g.sheet(4,4,(u,v)=>[(u-.5)*.46,1.32+.62*v,.018+.02*(1-v)**3],0xaaa283,.05);for(let k=0;k<9;k++)g.box((k%3-1)*.02,1.84-k*.052,.03,.3-.05*(k%3),.014,.004,0x332b22,.05);for(const s of [-1,1])g.ball(s*.2,1.92,.03,.011,brass,.8,5)});
 broom(things,16.3,Z1-.32,Z1-.06);bucket(things,16.75,Z1-.28);block(16.1,8.75,17,Z1,.4);
 things.pipe?.([[X0,2.55,Z1-.12],[X1,2.55,Z1-.12]],.05,{col:rust,sides:7});
 yield;
 // --- The door back into the station, the chill window at the other end ---
 things.at(X0,0,7.6,PI/2,()=>{const g=things;g.box(0,1.1,.02,1.32,2.24,.06,0x120e0b,0);boards(g,-.56,.56,.03,2.05,.07,0x4e3626,{w:.19});for(const y of [.35,1.05,1.75]){g.box(0,y,.11,1.1,.1,.03,iron,.5);for(const x of [-.45,-.15,.15,.45])bolt(g,x,y,.125)}g.box(.4,1.15,.13,.12,.2,.03,0x3c484e,.6);g.ring(.4,1.1,.17,.06,.011,brass,.75,12);g.box(-.02,1.52,.115,.3,.16,.02,0x20282c,.5);for(let k=0;k<4;k++)g.rod([-.12+k*.07,1.45,.13],[-.12+k*.07,1.59,.13],.008,iron,.6,4);for(const s of [-1,1])g.box(s*.66,1.1,.07,.16,2.24,.16,trim,.07);g.box(0,2.24,.07,1.5,.2,.2,trim,.07);g.face([-.55,.004,.1],[.55,.004,.1],[.62,.004,.5],[-.62,.004,.5],0xffb566,1.3,{to:[0,1,0],ao:[.55,.55,0,0]})});
 things.at(X1,0,7.4,-PI/2,()=>{const g=things;night.at(X1,0,7.4,-PI/2,()=>night.face([-.42,1.55,.02],[.42,1.55,.02],[.42,2.5,.02],[-.42,2.5,.02],0x86a2dc,1.4,{to:[0,0,1],ao:[.45,.5,1,.9]}));for(let k=0;k<6;k++)g.rod([-.36+k*.144,1.52,.06],[-.36+k*.144,2.52,.06],.016,iron,.5,6);g.box(0,2.03,.06,.86,.04,.03,iron,.5);g.box(0,1.48,.08,1.1,.12,.26,trim,.07);g.box(0,2.58,.06,1.1,.14,.2,trim,.07);for(const s of [-1,1])g.box(s*.49,2.03,.06,.13,1.0,.2,trim,.07)});
 for(const [x,l] of [[5.6,1.4],[13.4,1.1],[18.2,1.5]])things.at(0,0,Z1,PI,()=>things.moss(-x-l,-x,.5,.02,.4,0x4c5a40));
 yield;
 // --- Light: lamp and stove, evening through the small windows ---
 const cold=[...cellAt.map(x=>[x+.7,1.9,BACK+.75,3.6,cool]),[X1-.7,1.9,7.4,4.6,cool],[X1-2.6,.8,7.4,2,cool]];
 const all=[...lamps,...cold,[9.8,1.5,5.1,2.6,0xffb45e],[3.4,.4,7.6,1.4,0xffb45e]];for(const g of [shell,things,...bars])g.bathe(all,{gain:1.15,cold:1.15,floor:.9});rooms.bathe(all,{gain:1.2,cold:1.6,floor:1.15});
 const veil=new Stone(41);for(const x of cellAt)for(const o of [-.1,.12])veil.sheet(5,7,(u,v)=>[x+.75+o+(u-.5)*.46-.5*v,2.3-2.28*v,BACK+.08+1.9*v],(u,v)=>tint(0x8fa8e8,.1*sin(u*PI)**1.4*(1-v)**.8*min(1,v*6+.2)),0,{ao:()=>1});
 for(const o of [-.18,.16])veil.sheet(6,8,(u,v)=>[X1-.1-3.6*v,2.4-2.38*v,7.4+o+(u-.5)*.8],(u,v)=>tint(0x8fa8e8,.11*sin(u*PI)**1.4*(1-v)**.7*min(1,v*6+.2)),0,{ao:()=>1});
 {const [x,y,z]=lampAt;for(const b of [0,PI/3,2*PI/3])veil.sheet(8,6,(u,v)=>{const q=(u-.5)*(.3+2.5*v);return [x+q*cos(b),y-.4-(y-.42)*v,z+q*sin(b)]},(u,v)=>tint(0xffb66a,.055*sin(u*PI)**1.6*(1-v)**1.1),0,{ao:()=>1})}
 yield;
 // --- Meshes ---
 const put=(g,shadow,name,plain=true)=>{const o=g.make(material,root,shadow);if(!o)return;o.name=name;if(!plain)o.layers.set(1);return o};
 put(shell,true,'Corridor');put(rooms,true,'Four cells',false);put(things,true,'Lamp, stove, bench');put(night,false,'Evening in the windows',false);
 const grids=bars.map((g,i)=>put(g,true,'Bars '+(i+1)));
 const shine=new T.Mesh(veil.make(material,null,false).geometry,new T.MeshBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false}));shine.name='Evening light';shine.renderOrder=2;shine.layers.set(1);root.add(shine);
 life.push([0,20.2,1.9,8.35,.7,.9],[1,12.6,3.0,8.2,.02]);const alive=quietLife(root,life,material.userData.noise);
 block(X0-1.2,Z0-1,X1+1.2,Z0+.12,5);block(X0-1.2,Z1-.06,X1+1.2,Z1+1,5);block(X0-1.2,Z0-1,X0+.1,Z1+1,5);block(X1-.1,Z0-1,X1+1.2,Z1+1,5);
 return {root,room:true,blocks,lamps,span:[X0,BACK,X1,Z1],shades:[[X0-1,Z1-.3,X1+1,Z1+1],[X0-1,2,X1+1,BACK+.8],[7.4,BACK,7.8,Z0+.1],[11.8,BACK,12.2,Z0+.1],[16.2,BACK,16.6,Z0+.1],[19.7,7.9,20.8,9],[6.95,8.6,8.25,Z1],[12.95,8.75,15.45,Z1]],
  grounds:[['stone',[[X0-.3,BACK-.3,X1+.3,Z1+.3]]]],
  mood:{fog:0x20262c,low:0x2c3844,east:0x343e4c,density:.022,air:[.7,.1,.1,.35],sun:0x9fb4e0,sunlight:1.5,hemi:[0x7f93b4,0x5c4a3c,1.5],env:.4,lamps:2.0,up:0,lamp:1.25,exposure:1.28,from:[6,24,-9]},
  // The bars of one cell step aside for the picture while its prisoner talks. -1: all of them stand.
  open(i){grids.forEach((g,k)=>{g.visible=k!==i})},
  update(dt,t){material.userData.clock.value=t;alive(t)}};
});
