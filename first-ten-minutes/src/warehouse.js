import * as T from 'three';
import {PI,TAU,rnd,tint} from './carve.js';
import {Stone,COURSE,flames} from './crypt-craft.js';
import {eyeCircle} from './crypt.js';
import {iron,brass,crate,barrel} from './iron.js';
import {quietLife,sack,coil,bucket,rat} from './life.js';
import {gate,beam,boards,bolt,pulley,chain,hookAt,ladder,archWindow,timber,wet,rust,ashlar} from './docks-craft.js';
import {chest,rack,bottle,gown,banner,lattice,truss,armillary,chair,ropeRing,oak,linen} from './warehouse-craft.js';
import {inStages} from './stages.js';
const {sin,cos,sqrt,abs,max,min,floor}=Math;
// Warehouse 7, where the choir sings: brick and heavy timber, a wall of lattice
// windows full of moonlit fog in the north, and between the freight what Miriam Vey
// has made of it. warehouse-craft.js holds the pieces. The middle stays empty.
const X0=3,X1=27,Z0=2,Z1=20,MID=15,EAVES=6.1,RISE=3.7,HATCH=[13.6,2.6,16.4,4],TRUSSES=[4.35,8.2,12.05,15.9,19.7];
const roof=x=>EAVES+RISE*(1-abs(x-MID)/12);
export const buildWarehouse=inStages(function*(material){
 const root=new T.Group(),blocks=[],lamps=[],life=[],r=rnd(707);
 // shell: brick and roof, throws the shadow that leaves only the windows open.
 const shell=new Stone(3),frame=new Stone(5),north=new Stone(7),west=new Stone(9),east=new Stone(11),south=new Stone(13),glass=new Stone(15),wax=new Stone(17),shellBars=new Stone(19);
 const block=(...a)=>blocks.push(a),brick=0x927d6a;
 yield;
 // --- North wall: five windows, the highest in the middle ---
 const bays=[[5.4,1.75,3.0],[10.2,1.85,3.9],[15,1.95,4.9],[19.8,1.85,3.9],[24.6,1.75,3.0]],edges=[3,7.8,12.6,17.4,22.2,27],SILL=1.15;
 // Fog glows teal over the ground, further up the night is grey and full of clouds.
 const sky=(x,y)=>{const n=.5+.5*sin(x*.9+y*1.7+2*sin(x*.35-y*.8)),t=max(0,1-(y-1)/2.6);return tint(0x46606e,.5+.4*n+.12*y/6).lerp(tint(0x2f8f80,.8),t*.75)};
 bays.forEach(([x,w,s],i)=>{
  shell.at(0,0,Z0,0,()=>{shell.wall(edges[i],edges[i+1],x=>roof(x)+.45,brick,{hole:{x,w,y:s},seed:i*3});shell.sheet(8,2,(u,v)=>[x-w+2*w*u,SILL*v,0],brick,-1,{uv:(u,v,p)=>[(p[0]+i*4)*COURSE,p[1]*COURSE],ao:(u,v)=>.6+.35*v})});
  shellBars.at(0,0,Z0,0,()=>glass.at(0,0,Z0,0,()=>lattice(shellBars,glass,x,SILL,w,s,{sky,broken:(a,b)=>(a*7+b*13+i*5)%71===0})));
  north.at(0,0,Z0,0,()=>{
   north.arch(x,s,.02,w,w,.34,.24,17,ashlar,{key:.08});north.jambs(x,w,s,SILL,ashlar,.3,.07);for(let u=-w-.15;u<w;u+=.7)north.block(x+u+.35,SILL-.08,.1,.69,.18,.36,tint(ashlar,.7+north.r()*.4));
  });
 });
 yield;
 // --- Side walls and the south wall ---
 for(const s of [-1,1])shell.at(s<0?X0:X1,0,11,-s*PI/2,()=>{
  shell.wall(-9.05,9.05,()=>EAVES+.6,brick,{seed:s*5+20});
 });
 shell.at(MID,0,Z1,PI,()=>shell.wall(-12,12,x=>roof(x+MID)+.45,brick,{hole:{x:0,w:1.5,y:1.72},seed:31}));
 // Old plaster has come off in large patches.
 const patch=(g,x,y,w,h,k)=>{const n=13,c=tint(0x9c917c,.62+g.r()*.2),i=g.pos.length/3;g.vertex(x,y,.012,0,0,1,c,.03,x,y,1);for(let j=0;j<=n;j++){const a=j%n*TAU/n,q=.72+.34*abs(sin(j%n*4.7+k*3));g.vertex(x+w*q*cos(a),y+h*q*sin(a),.012,0,0,1,c,.03,0,0,.8);if(j)g.indices.push(i,i+j,i+j+1)}};
 yield;
 // --- Roof ---
 for(const s of [-1,1]){
  for(let i=0;i<30;i++){const a=i/30,b=(i+1)/30,y=u=>EAVES+.32+RISE*u,x=u=>MID+s*12*(1-u);shell.face([x(a),y(a),Z0-.2],[x(a),y(a),Z1+.2],[x(b)-s*.02,y(b)-.006,Z1+.2],[x(b)-s*.02,y(b)-.006,Z0-.2],tint(0x66563f,.6+shell.r()*.6),-2,{to:[-s*.3,-1,0],uv:[[0,0],[18,0],[18,.4],[0,.4]]});
   shell.face([x(a),y(a)+.05,Z0-.2],[x(a),y(a)+.05,Z1+.2],[x(b),y(b)+.05,Z1+.2],[x(b),y(b)+.05,Z0-.2],0x20262c,.05,{to:[s*.3,1,0]})}
  for(const u of [.02,.27,.52,.77]){const x=MID+s*12*(1-u),y=EAVES+.2+RISE*u;beam(frame,[x,y,Z0],[x,y,Z1],.18,.2,wet)}
 }
 beam(frame,[MID,EAVES+RISE+.12,Z0],[MID,EAVES+RISE+.12,Z1],.24,.28,wet);
 for(const z of TRUSSES)truss(frame,frame,X0,X1,z,EAVES,RISE);
 for(const s of [-1,1]){const x=s<0?X0+.17:X1-.17;beam(frame,[x,EAVES-.02,Z0],[x,EAVES-.02,Z1],.28,.3,timber);for(const z of TRUSSES)if(z<19)block(x-.2,z-.2,x+.2,z+.2,6);for(let i=1;i<TRUSSES.length;i++){const a=TRUSSES[i-1],b=TRUSSES[i];beam(frame,[x,3.55,a],[x,3.55,b],.14,.2,wet)}}
 yield;
 // --- The gate to the quay ---
 {const g=south;g.at(MID,0,Z1,PI,()=>{
  gate(g,0,1.5,1.72,{c:0x5d4430});g.jambs(0,1.5,1.72,0,ashlar,.4,.1);g.arch(0,1.72,.05,1.5,1.5,.42,.28,13,ashlar,{key:.09,rough:.03});
  g.box(0,1.62,-.18,2.7,.14,.12,tint(oak,.9),-2);for(const s of [-1,1])g.box(s*.9,1.62,-.13,.1,.3,.16,0x2b3338,.5);
  for(const s of [-1,1])patch(g,s*5.2,2.6,1.7,1.0,s+3);patch(g,-8.4,3.9,1.3,.8,7);patch(g,8.9,4.2,1.6,.7,9);
  // Tools, a tally board and oilskins left by those who used to work here.
  boards(g,3.0,5.6,1.62,1.84,.05,wet,{w:2.6,d:.05});for(const [x,l] of [[3.3,1.1],[3.75,1.25],[4.2,.95]]){g.rod([x,1.75,.1],[x+.02,1.75-l,.12],.018,oak,0,5);g.rotate(x+.02,1.75-l,.12,0,0,.0,()=>g.ring(0,-.07,0,.07,.014,iron,.6,8,.6,4.6))}
  ropeRing(g,4.95,1.62,.1);
  g.box(-4.3,1.75,.04,1.5,1.05,.05,0x20292a,.1);for(const [x,y,w,h] of [[-4.3,2.3,1.62,.08],[-4.3,1.2,1.62,.08],[-5.08,1.75,.08,1.18],[-3.52,1.75,.08,1.18]])g.box(x,y,.06,w,h,.07,oak,-2);
  for(let i=0;i<5;i++)for(let j=0;j<4+i%2*2;j++)g.rod([-4.88+j*.07+(j%5===4?-.2:0),2.12-i*.17,.07],[-4.86+j*.07+(j%5===4?.02:0),2.02-i*.17,.07],.006,0xa9ab9c,0,3);
  for(const x of [-9.6,-7,7,9.8]){archWindow(g,x,3.4,1.1,1.8,{light:0,room:3})}
 });}
 block(X0-1,Z1-.12,X1+1,Z1+1,6);
 yield;
 // --- The hatch behind the altar ---
 const [hx0,hz0,hx1,hz1]=HATCH,pit=-1.15;
 north.sheet(1,1,(u,v)=>[hx0-.2+(hx1-hx0+.4)*u,pit,hz1+.2-(hz1-hz0+.4)*v],0x050b0c,.9);
 for(const [a,b,to] of [[[hx0,hz1],[hx0,hz0],[1,0,0]],[[hx1,hz0],[hx1,hz1],[-1,0,0]],[[hx0,hz0],[hx1,hz0],[0,0,1]],[[hx1,hz1],[hx0,hz1],[0,0,-1]]])for(let i=0;i<5;i++){const y=-i*.25;north.face([a[0],y-.24,a[1]],[b[0],y-.24,b[1]],[b[0],y,b[1]],[a[0],y,a[1]],tint(i>2?0x26352c:wet,.75-.1*i+north.r()*.25),-2,{to})}
 for(const [x,z,w,d] of [[MID,hz0-.06,3.05,.14],[MID,hz1+.06,3.05,.14],[hx0-.06,3.3,.14,1.4],[hx1+.06,3.3,.14,1.4]])north.box(x,.07,z,w,.16,d,tint(timber,1.1),-2);
 for(const s of [-1,1])north.at(MID+s*1.56,.12,3.3,s*PI/2,()=>north.rotate(0,0,0,-.32,0,0,()=>{boards(north,-.68,.68,0,1.32,.0,0x4c4033,{w:.23});for(const y of [.25,1.05])north.box(0,y,-.05,1.3,.1,.04,wet,-2);north.ring(0,1.1,.05,.07,.012,iron,.6,10)}));
 north.at(MID,0,hz0+.06,0,()=>ladder(north,.75,0,pit,.55));
 block(hx0-.75,Z0,hx1+.75,hz1+.14,.35);
 for(const [x,z] of [[14.3,3.1],[15.6,3.5]])life.push([0,x,pit+.2,z,1.7,1.0,0x3a7c76]);
 yield;
 // --- Altar ---
 {const g=north;chest(g,14.15,0,5,1.62,.98,.92,.01);chest(g,15.85,0,5,1.62,.98,.92,-.015);g.box(MID,1.015,5,3.5,.07,1.06,tint(oak,1.05),-2);for(const z of [-.36,-.12,.12,.36])g.box(MID,1.05,5+z,3.46,.012,.22,tint(oak,.85+g.r()*.4),-2);
  // The cloth hangs over the front, with the eye and a frayed hem.
  g.at(MID,1.075,5.54,0,()=>banner(g,1.5,.86,{seed:2,scale:.92,air:.012}));g.sheet(6,2,(u,v)=>[MID-.75+1.5*u,1.068,5.56-1.02*v],tint(linen,.62),.04,{ao:()=>.95});
  for(const s of [-1,1])for(const [x,z,n,q,tall] of [[1.42,.12,7,.19,.36],[1.0,-.22,5,.14,.3],[.62,.18,3,.09,.2]]){wax.cluster(MID+s*x,1.07,5+z,n,q,{tall});for(let i=0;i<2;i++)wax.drip(MID+s*(x+i*.09-.05),1.05,5.54,.06+.12*wax.r())}
  for(const s of [-1,1]){const x=MID+s*.36;g.turn(x,1.06,4.8,[[0,.11],[.025,.11],[.05,.045],[.12,.022],[.2,.045],[.26,.02],[.46,.018],[.5,.05],[.52,.06],[.54,.03]],brass,.9,10,0,true);wax.candle(x,1.6,4.8,.2,.021)}
  // The hymnal lies open.
  g.rotate(MID,1.12,5.08,.5,0,0,()=>{g.box(0,0,-.01,.5,.02,.34,0x3a2418,.2);for(const s of [-1,1])g.sheet(6,1,(u,v)=>[s*(.012+.225*u),.016+.03*sin(PI*min(1,u*1.3))*(1-u),.15-.3*v],0xb9ae8c,.05,{flip:s<0,ao:(u,v)=>.7+.35*u});for(const s of [-1,1])for(let i=0;i<6;i++)g.box(s*.125,.045,-.11+i*.042,.17,.002,.006,0x3a3228)});
  block(13.3,4.45,16.7,5.55,1.05);lamps.push([13.75,1.6,5.15,2.6],[16.25,1.6,5.15,2.6]);}
 // Tall stands on both sides, and candles on the floor in front of the altar.
 for(const s of [-1,1]){const x=MID+s*2.25,z=5.0;north.turn(x,0,z,[[0,.2],[.03,.2],[.06,.08],[.5,.03],[.55,.05],[.6,.03],[1.35,.026],[1.4,.12],[1.42,.17],[1.44,.17],[1.45,0]],0x2b3338,.6,10,0,true);for(let i=0;i<3;i++){const a=i*TAU/3;north.rod([x+.05*sin(a),.12,z+.05*cos(a)],[x+.3*sin(a),0,z+.3*cos(a)],.017,0x2b3338,.6,5)}wax.cluster(x,1.45,z,6,.14,{tall:.26});block(x-.2,z-.2,x+.2,z+.2,1.5)}
 for(const [x,z,n,q] of [[13.0,5.9,5,.15],[17.05,5.95,4,.13],[14.0,5.85,3,.1],[15.9,5.8,3,.1]])wax.cluster(x,0,z,n,q,{tall:.22});
 // The great cloth above, tied to the first truss.
 const cloth=new Stone(23),veil=new T.Group();banner(cloth,2.5,2.75,{seed:5});for(let i=0;i<7;i++)cloth.line([[-1.2+i*.4,-.02,.02],[-1.2+i*.4,.12,.0]],.012,0x8a7450,0,4);cloth.rod([-1.4,.1,0],[1.4,.1,0],.035,timber,0,7);
 veil.position.set(MID,5.72,4.5);root.add(veil);for(const s of [-1,1])chain(north,MID+s*1.2,EAVES-.15,5.8,4.5,.06);
 yield;
 // --- West wall ---
 west.at(X0,0,11,PI/2,()=>{
  // Local x runs north: z = 11 - x.
  const g=west;for(const [x,y,w,h] of [[3.4,3.9,2.1,1.1],[-3.6,4.1,1.9,.9],[-7.2,2.7,1.0,1.4],[.2,2.6,1.2,1.2],[7.2,4.4,1.3,.8]])patch(g,x,y,w,h,x);
  // Robes in a row, a bench with shoes below.
  boards(g,1.4,4.9,1.98,2.18,.05,0x5b4634,{w:3.5,d:.06});for(let i=0;i<6;i++)if(i!==2)gown(g,1.7+i*.58,2.08,.12,i+1);else{g.rod([1.7+i*.58,2.14,.08],[1.7+i*.58,2.12,.2],.012,iron,.6,5)}
  g.box(3.15,.42,.5,3.3,.05,.3,oak,-2);for(const x of [1.7,3.15,4.6])g.box(x,.2,.5,.06,.4,.26,wet,-2);for(let i=0;i<5;i++)for(const s of [-1,1])g.ball(1.9+i*.6+s*.06,.05,.5,.045,0x1d1a1a,.3,6,.05,.12);
  g.at(6.9,0,.1,0,()=>rack(g,2.6,.95,2.7,2));g.at(-3.75,0,.1,0,()=>rack(g,3.6,1.0,2.9,5));
  for(const [x,z] of [[-7.4,.6],[-8.2,.62],[-7.8,1.0]])barrel(g,x,0,z,.38);sack(g,-6.8,.55,0,0x7c6c55);barrel(g,-7.85,.94,.62,.34);
  ropeRing(g,.55,2.5,.42);
 });
 block(X0,2.4,4.15,5.5,2.7);block(X0,6,3.75,9.7,2);block(X0,12.9,4.2,16.65,2.9);block(X0,17.4,4.45,19.7,1.8);
 yield;
 // --- East wall ---
 east.at(X1,0,11,-PI/2,()=>{
  // Local x runs south: z = 11 + x.
  const g=east;for(const [x,y,w,h] of [[-3.2,4.3,2.0,.9],[4.1,4.2,2.2,.8],[.1,2.7,1.2,1.1],[8,3.4,.9,1.5]])patch(g,x,y,w,h,x+4);
  g.at(3.85,0,.1,0,()=>rack(g,3.7,1.0,2.9,3));
  crate(g,-7.9,0,.72,1.05,.05);crate(g,-6.75,0,.66,.9,-.08);crate(g,-7.5,1.05,.68,.8,.2);barrel(g,-5.85,0,.6);sack(g,-5.9,1.02,0,0x8f7c5c);sack(g,-6.5,1.15,0,0x6e6350);
  // Miriam's table: armillary sphere, oil, bottles, a lamp.
  chest(g,-3.1,0,.72,2.2,.78,.86,0,0x5f4936);armillary(g,-3.75,.79,.62,1);for(const [x,z,s] of [[-2.35,.5,1.1],[-2.15,.66,.8],[-2.55,.7,.7]])bottle(g,x,.79,z,s);
  for(let i=0;i<4;i++)g.at(-3.05,.8+i*.045,.7,.1*sin(i*4),()=>g.box(0,.02,0,.36,.04,.27,[0x5d3a2c,0x3b4f4a,0x6e5f3e,0x4a3050][i],.05));
  g.sheet(10,5,(u,v)=>[-2.75+.8*u,.795-.5*(1-v)-.1*abs(sin(u*7))*(1-v),1.17+.02*sin(u*17)],linen,.04,{ao:(u,v)=>.7+.3*sin(u*17)});
  for(const [x,z] of [[7.9,.6],[8.5,1.05]])crate(g,x,0,z,.88,.04);crate(g,8.0,.88,.62,.7,-.15);g.at(6.95,0,.5,0,()=>{g.turn(0,0,0,[[0,.27],[.5,.3],[.52,.3],[.52,.27],[.1,.25]],0x4b5550,.55,12);for(const s of [-1,1])g.line([[s*.3,.44,0],[s*.36,.4,0],[s*.33,.3,0]],.014,iron,.6,4)});
  ropeRing(g,-1.2,2.4,.42);
 });
 wax.cluster(X1-.62,.79,7.65,4,.11,{tall:.2});lamps.push([X1-.7,1.35,7.75,1.7]);
 block(25.7,2.4,X1,5.7,1.9);block(25.8,6.7,X1,9.1,.8);block(25.8,13,X1,16.75,2.9);block(25.5,17.5,X1,19.7,1.6);
 // Chain hoist on a runner under the second and third truss.
 beam(frame,[24.6,EAVES-.32,7.9],[24.6,EAVES-.32,12.4],.12,.24,0x39434a);
 const hoist=new Stone(25),swing=new T.Group();pulley(hoist,0,-.1,0,.2);chain(hoist,-.09,-.2,-1.75,0,.085);chain(hoist,.09,-.2,-1.75,0,.085);pulley(hoist,0,-1.85,0,.15);hookAt(hoist,0,-2.0,0,1.15);chain(hoist,.26,-.1,-2.5,.05,.05);swing.position.set(24.6,EAVES-.45,8.6);root.add(swing);
 yield;
 // --- Freight Rook sits on, and what was knocked over ---
 chest(west,8.1,0,5.6,1.5,.46,.8,0,0x6b523a);chest(west,7.6,0,4.55,1.1,.62,.9,.08);crate(west,9.0,0,4.4,.8,-.12);sack(west,8.3,3.65,0,0x7c6c55);block(7.35,5.18,8.85,6.0,.46);block(7.0,4.0,9.45,5.18,.85);
 chest(east,22.3,0,4.5,1.6,.55,.9,-.06);chest(east,22.4,.55,4.5,1.1,.4,.75,.1);barrel(east,23.5,0,4.45);block(21.45,4.0,23.95,5.0,1);
 south.rotate(23.9,.21,18.65,0,.7,PI/2,()=>chair(south));block(23.4,18.3,24.5,19.1,.4);
 coil(south,6.2,19.1);bucket(south,20.9,19.35);
 for(let i=0;i<34;i++){const a=r()*TAU,q=.5+r()*1.5,x=5.3+q*sin(a)*.9,z=15.4+q*cos(a);if(x<4.3)continue;south.at(x,.006+i*.0007,z,r()*6,()=>south.face([-.1,0,.14],[.1,0,.14],[.1,0,-.14],[-.1,0,-.14],tint(0xa9a184,.55+r()*.5),.04,{to:[0,1,0]}))}
 yield;
 // --- Lanterns on brackets ---
 for(const [x,z,s] of [[X0+.33,8.2,1],[X0+.33,15.9,1],[X1-.33,12.05,-1],[X1-.33,15.9,-1]]){const g=s>0?west:east,u=x+s*.62;g.rod([x,3.25,z],[u+s*.08,3.3,z],.026,iron,.6,6);g.line([[x,2.75,z],[x+s*.28,2.95,z],[x+s*.5,3.26,z]],.018,iron,.6,5);g.lantern(u,3.28,z,1);lamps.push([u,2.96,z,3.2])}
 // The choir's sheets are read by candlelight, in front of the shelves.
 for(const [z,n] of [[16.05,5],[14.2,3]])wax.cluster(4.5,0,z,n,.13,{tall:.24});lamps.push([4.62,.62,16.0,2.6]);
 for(const x of [11.4,18.6]){south.rod([x,3.1,Z1-.05],[x,3.15,Z1-.62],.025,iron,.6,6);south.lantern(x,3.13,Z1-.58,.95);lamps.push([x,2.82,Z1-.62,2.6])}
 // What the windows give: cold light on everything that faces them.
 // near: the candles on the floor and the stands, too small for a lamp of their own.
 const near=[[13,.4,6.3,1.3],[17,.4,6.3,1.3],[15,.7,6.9,1.1],[12.75,1.7,5.2,1.2],[17.25,1.7,5.2,1.2]];
 const cold=bays.map(([x,,s])=>[x,s*.8,4.2,5.5,0x8fd8d8]);
 for(const g of [shell,frame,north,west,east,south,cloth,hoist])g.bathe([...lamps,...near,...cold],{gain:g===north?.62:1.25,cold:1.05,floor:1.15});
 // Fog creeps in below the windows.
 for(const x of [4.6,7.8,11.2,18.9,22.3,25.4])life.push([0,x,.02,2.9,1.9,.3,0x2c6a63]);
 life.push([1,20.6,5.7,17.9,.02],[1,6.4,5.7,8.2,.02]);
 yield;
 // --- Meshes ---
 const put=(g,shadow,name,plain=true,m=material,to=root)=>{const o=g.make(m,to,shadow);if(!o)return;o.name=name;if(!plain)o.layers.set(1);return o};
 put(shell,true,'Brick and roof');put(shellBars,true,'Window bars');put(frame,false,'Timber frame',false);put(north,true,'Altar and hatch');put(west,false,'West wall');put(east,false,'East wall');put(south,false,'South wall',false);
 put(cloth,false,'Cloth with the eye',true,material,veil);put(hoist,false,'Hoist',false,material,swing);
 put(glass,false,'Moonlit glass');
 // Wax glows only while it burns, so it has a material whose colour can go down.
 const burning=new T.MeshPhongMaterial({vertexColors:true,shininess:material.shininess,specular:material.specular});burning.onBeforeCompile=material.onBeforeCompile;burning.customProgramCacheKey=material.customProgramCacheKey;Object.assign(burning.userData,material.userData);
 put(wax,false,'Candles',true,burning);const flicker=flames(root,wax.flames),fire=root.children.at(-1);
 // Moonlight hangs in the dust below each window.
 const beams=new Stone(33);for(const [x,w,s] of bays)for(const [o,k] of [[-.45,.8],[.4,1]])beams.sheet(6,8,(u,v)=>[x+o+(u-.5)*w*1.15-1.15*v,(s+.9)*(1-v)+.02,Z0+.12+(s+.9)*1.18*v],(u,v)=>tint(0x7fc4c8,.085*k*sin(u*PI)**1.4*(1-v)**.7*min(1,v*6+.2)),0,{ao:()=>1});
 const shine=put(beams,false,'Moonlight',false,new T.MeshBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false}));shine.renderOrder=2;
 // The circle of the crypt once more, wider, drawn on the boards.
 const ring=new T.Group(),K=2.4/1.85;ring.position.set(MID-13*K,.004,11.4-7.3*K);ring.scale.set(K,1,K);root.add(ring);const eye=eyeCircle(material,ring);ring.remove(ring.getObjectByName('Bed of the eye'));eye(0);
 const alive=quietLife(root,life,material.userData.noise),scurry=rat(root,material,17.5,25,19.5);
 // Walls the hero and the camera feel, and the place of the bell.
 block(X0-1.2,Z0-1,X1+1.2,Z0+.1,7);block(X0-1.2,Z0,X0+.1,Z1,7);block(X1-.1,Z0,X1+1.2,Z1,7);block(18.7,4.4,20.1,5.4,1.5);
 const [w0,w1]=[X0-1,X1+1];
 return {root,room:true,blocks,lamps,span:[X0,Z0,X1,Z1],
  grounds:[['wood',[[w0,Z0-1,hx0,Z1+1],[hx1,Z0-1,w1,Z1+1],[hx0,Z0-1,hx1,hz0],[hx0,hz1,hx1,Z1+1]]]],
  mood:{fog:0x1f3c40,low:0x2b5a57,east:0x357068,density:.02,air:[.8,.13,.1,.35],sun:0xa9dde2,sunlight:3.2,hemi:[0x8fb4b8,0x6a5640,1.9],env:.42,lamps:2.1,up:0,lamp:1.2,exposure:1.24,from:[6,22,-26]},
  eye,candles(k){fire.visible=k>.02;burning.color.setScalar(.12+.88*k)},
  update(dt,t){material.userData.clock.value=t;flicker(t);alive(t);scurry(t);eye.pulse(t);veil.rotation.x=.012*sin(t*.6);veil.rotation.y=.014*sin(t*.41);swing.rotation.x=.025*sin(t*.7);swing.rotation.z=.02*sin(t*.53+1)}};
});
