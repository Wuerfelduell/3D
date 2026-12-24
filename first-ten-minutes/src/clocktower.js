import * as T from 'three';
import {PI,TAU,rnd,tint} from './carve.js';
import {Stone,COURSE,flames} from './crypt-craft.js';
import {iron,brass,crate,barrel,rail} from './iron.js';
import {quietLife,sack,coil,bucket} from './life.js';
import {beam,boards,bolt,gate,chain,timber,wet,rope,rust,ashlar} from './docks-craft.js';
import {chest,chair,lattice,ropeRing,bottle,oak,linen} from './warehouse-craft.js';
import {wheel,dial as face,bell,mantel,hoop,bronze} from './clock-craft.js';
import {Traces,lostcog,ragrug,runner,strew} from './floor-craft.js';
import {inStages} from './stages.js';
const {sin,cos,sqrt,abs,max,min,floor,hypot}=Math;
// The clock room under the bells: the great dial lit from outside is the lamp of
// this room, and its light falls through wheels and pendulum onto the boards.
// clock-craft.js holds the wheels. The middle stays empty.
const X0=2,X1=28,Z0=2,Z1=22,H=8,CX=15,CY=5.1,R=2.8;
export const buildClocktower=inStages(function*(material){
 const root=new T.Group(),blocks=[],lamps=[],life=[],turning=[],r=rnd(333);
 const shell=new Stone(3),bars=new Stone(5),glass=new Stone(7),disc=new Stone(9),works=new Stone(11),frame=new Stone(13),west=new Stone(15),east=new Stone(17),south=new Stone(19);
 const block=(...a)=>blocks.push(a),wall=0x6f7480,trim=0x7d8590;
 const uv=(k)=>(u,v,p)=>[(p[0]+k)*COURSE*.62,p[1]*COURSE*.62],dim=(u,v,p)=>.6+.4*min(1,p[1]*.7);
 yield;
 // --- North wall with the round opening of the dial ---
 shell.at(0,0,Z0,0,()=>{const q=R*1.06;
  for(const [a,b] of [[X0,CX-q],[CX+q,X1]])shell.sheet(16,6,(u,v)=>[a+(b-a)*u,(H+.6)*v,0],wall,-1,{uv:uv(0),ao:dim});
  for(const s of [-1,1])shell.sheet(28,3,(u,v)=>{const x=CX-q+2*q*u,y=CY+s*sqrt(max(0,q*q-(x-CX)**2)),e=s>0?H+.6:0;return s>0?[x,y+(e-y)*v,0]:[x,e+(y-e)*v,0]},wall,-1,{uv:uv(0),ao:dim})});
 // Stones round the dial, long and short.
 works.at(CX,CY,Z0,0,()=>{for(let i=0;i<30;i++)works.rotate(0,0,0,0,0,i*TAU/30,()=>works.block(0,R*1.12+.2,.04,.62,i%2?.42:.52,.26,tint(trim,.75+works.r()*.45)))});
 bars.at(CX,CY,Z0+.02,0,()=>disc.at(CX,CY,Z0+.02,0,()=>face(bars,disc,R)));
 yield;
 // --- Side walls with tall lattice windows full of night ---
 const night=(x,y)=>tint(0x35588a,.62+.35*sin(x*1.7+y*2.3)*sin(y*.9)+.09*y).lerp(tint(0x6f93b0,1),max(0,.4-y*.09));
 for(const s of [-1,1]){const x=s<0?X0:X1,g=s<0?west:east,put=(m,fn)=>m.at(x,0,12,-s*PI/2,fn),cuts=[-10.1,-5.2,-.6,4,10.1],mid=[-7.6,-2.9,1.7,6.4],w=.95,sill=2.5,spring=4.9;
  put(shell,()=>{for(let i=0;i<4;i++){const open=i===1||i===2;shell.wall(cuts[i],cuts[i+1],()=>H+.6,wall,{seed:i*3+s,...open?{hole:{x:mid[i],w,y:spring}}:{}});if(open)shell.sheet(6,2,(u,v)=>[mid[i]-w+2*w*u,sill*v,0],wall,-1,{uv:uv(i*4),ao:dim})}});
  for(const i of [1,2])put(g,()=>put(glass,()=>lattice(g,glass,mid[i],sill,w,spring,{sky:night,cell:.32})));
  put(g,()=>{for(const i of [1,2]){g.arch(mid[i],spring,.02,w,w,.34,.24,11,trim,{key:.08});g.jambs(mid[i],w,spring,sill,trim,.3,.07);g.block(mid[i],sill-.1,.12,2*w+.7,.2,.4,trim)}});
 }
 yield;
 // --- South wall: arch to the stairs, iron door to the cellar stairs ---
 shell.at(CX,0,Z1,PI,()=>{shell.wall(-13.05,-4,()=>H+.6,wall,{seed:4,hole:{x:-9.4,w:.95,y:1.5}});shell.wall(-4,13.05,()=>H+.6,wall,{seed:8,hole:{x:0,w:1.35,y:1.75}})});
 south.at(CX,0,Z1,PI,()=>{const g=south;
  g.arch(0,1.75,.03,1.35,1.35,.42,.28,13,trim,{key:.1});g.jambs(0,1.35,1.75,0,trim,.38,.1);gate(g,0,1.35,1.75,{leaves:false});
  gate(g,-9.4,.95,1.5,{c:0x3f342a});g.arch(-9.4,1.5,.03,.95,.95,.36,.26,11,trim,{key:.08});g.jambs(-9.4,.95,1.5,0,trim,.34,.1);g.box(-9.4,1.1,-.17,1.9,.12,.09,0x2b3338,.5);
  // Steps that sink away behind the arch, with light from further down.
  for(let i=0;i<9;i++)g.box(0,-.1-i*.21,-.55-i*.3,2.7,.2,.34,tint(0x6d727b,.95-.05*i),.05);for(const s of [-1,1])g.sheet(5,5,(u,v)=>[s*1.35,-2+5.4*v,-.3-3.2*u],wall,-1,{flip:s>0,uv:(u,v)=>[u*2,v*3],ao:(u,v)=>.55-.2*u});
  g.face([-1.4,-2,-3.4],[1.4,-2,-3.4],[1.4,3.4,-3.4],[-1.4,3.4,-3.4],0x6a3c18,1.12,{to:[0,0,1],ao:[.5,.5,.03,.03]});g.face([-1.4,3.3,-.3],[1.4,3.3,-.3],[1.4,3.3,-3.4],[-1.4,3.3,-3.4],0x191713,0,{to:[0,-1,0]});
  for(const s of [-1,1])g.line([[s*1.15,1.0,.25],[s*1.2,.95,-.4],[s*1.2,-.9,-3]],.03,brass,.6,6);
  ropeRing(g,2.4,1.9,.1);ropeRing(g,-5.4,2.1,.1);
  // Notches somebody cut into the plaster for every night, and an old bell-ringers' board.
  g.box(6.3,2.2,.05,1.5,1.7,.06,oak,-2);g.box(6.3,2.2,.085,1.3,1.5,.02,0x26302f,.1);for(let i=0;i<9;i++)g.box(6.3+.06*sin(i*4),2.8-i*.15,.1,.95-.2*abs(sin(i*3)),.05,.004,0xa39768);
 });
 block(X0,Z1-.12,CX-1.4,Z1+1,8);block(CX+1.4,Z1-.12,X1,Z1+1,8);block(CX-1.4,Z1+.05,CX+1.4,Z1+1,8);
 yield;
 // --- Ceiling: boards on heavy beams, posts along the walls ---
 for(let i=0;i<20;i++){const x=X0+(i+.5)*1.3;shell.box(x,H+.45,12,1.28,.08,20.4,tint(0x5b4a38,.6+r()*.6),-2)}
 shell.box(CX,H+.62,12,27,.1,21.4,0x2a241e);
 for(const z of [4.2,8.4,12.6,16.8,20.4]){beam(frame,[X0,H+.18,z],[X1,H+.18,z],.32,.42,timber);for(const s of [-1,1]){const x=s<0?X0+.2:X1-.2;frame.box(x,H/2,z,.32,H,.32,tint(timber,.85),-2);frame.box(x,.16,z,.42,.32,.42,0x59666c,.1);beam(frame,[x,H-1.5,z],[x-s*1.4,H,z],.2,.24,wet);block(x-.22,z-.22,x+.22,z+.22,8)}}
 for(const x of [8.5,21.5]){beam(frame,[x,H-.1,Z0],[x,H-.1,Z1],.26,.3,wet)}
 yield;
 // --- The works. Wheels with their own axle turn, the rest stands ---
 // [x, y, z, radius, teeth, speed, colour]
 const list=[[6.7,2.75,3.05,1.95,44,.11,bronze],[9.55,4.5,2.85,1.22,28,-.176,0x7c8286],[8.75,.62,2.7,.62,15,-.33,bronze],[10.6,2.35,2.6,.74,18,.3,0x8a6a3c],[4.7,5.3,2.75,1.0,24,-.2,0x7c8286],
  [18.35,3.0,2.95,1.12,26,.19,bronze],[20.7,4.35,2.75,1.5,34,-.145,0x7c8286],[23.75,2.5,2.95,1.8,40,.12,bronze],[25.9,4.75,2.75,.95,22,-.23,0x8a6a3c],[18.6,5.5,2.6,.6,15,-.33,brass]];
 for(const [i,[x,y,z,q,n,v,c]] of list.entries()){const g=new Stone(40+i),p=new T.Group();wheel(g,q,n,{c,spokes:q>1.4?8:q>.9?6:5,d:q>1.4?.16:.12});p.position.set(x,y,z);root.add(p);turning.push([p,v,g,i]);works.rod([x,y,Z0],[x,y,z+.3],q*.05+.02,iron,.7,8)}
 for(const [a,b] of [[4.0,11.6],[17.4,26.8]]){for(const y of [1.35,3.6,6.0])works.box((a+b)/2,y,2.32,b-a,.16,.12,0x2b353a,.5);for(let x=a+.2;x<b;x+=2.42){works.box(x,3.3,2.3,.18,6.6,.14,0x2b353a,.5);for(const y of [1.35,3.6,6.0])bolt(works,x,y,2.4,.04,rust);works.box(x,.1,2.5,.4,.2,.6,0x2b353a,.5)}}
 // Shaft with bevel wheels up to the hands, drums with rope.
 works.rod([11.6,6.0,2.55],[18.2,6.0,2.55],.0001,iron,.6,4);
 for(const [x,y,l] of [[5.0,1.0,1.3],[25.4,1.1,1.5]])works.rotate(x,y,2.95,0,0,PI/2,()=>{works.turn(0,-l/2,0,[[0,.0],[0,.42],[.06,.42],[.08,.3],[l-.08,.3],[l-.06,.42],[l,.42],[l,0]],0x6b5a44,-2,14);for(let i=0;i<11;i++)works.turn(0,-l/2+.12+i*(l-.24)/11,0,[[0,.3],[(l-.24)/22,.335],[(l-.24)/11,.3]],rope,0,11)});
 works.rod([5.0,1.3,2.95],[5.0,H,2.95],.02,rope,0,5);works.rod([25.4,1.4,2.95],[25.4,H,2.95],.02,rope,0,5);
 for(const [x,y] of [[4.2,4.6],[26.6,3.4]]){works.turn(x,y-.9,3.4,[[0,0],[0,.2],[.7,.2],[.76,.12],[.8,0]],0x3a444a,.5,12);works.rod([x,y-.1,3.4],[x,H,3.4],.016,rope,0,4)}
 // Chime: five bells on a beam in the upper right, each with its hammer.
 beam(frame,[19.6,7.35,3.7],[27.6,7.35,3.7],.24,.3,timber);for(let i=0;i<5;i++){const q=.5-.06*i,x=20.6+i*1.42;bell(works,x,7.2,3.7,q,i%2?bronze:0x8a7a4c);works.line([[x+q*1.25,7.2,3.7],[x+q*1.3,6.75-q*.6,3.7]],.022,iron,.6,5);works.ball(x+q*1.24,6.68-q*.7,3.7,.075,iron,.7,7);works.rod([x+q*1.3,6.9,3.7],[x+q*1.1,5.6,2.5],.008,iron,.5,3)}
 // Fence before the works, open at the crack between the wheels and at the shelf.
 for(const [x,l] of [[4.5,3.7],[11.0,7.6],[22.6,3.4]]){rail(works,x,4.28,l,0,true);block(x-.05,3.95,x+l+.05,4.5,1.15)}
 block(X0,Z0,8.6,4.0,6);block(8.6,Z0,10.4,3.5,6);block(10.4,Z0,19.2,4.0,6);block(19.2,Z0,22,4.1,2.4);block(22,Z0,X1,4.0,6);
 yield;
 // --- Pendulum ---
 const bob=new Stone(60),swing=new T.Group();bob.rod([0,0,0],[0,-5.85,0],.045,0x8a6a3c,.6,8);bob.box(0,-.3,0,.3,.5,.1,iron,.6);bob.ball(0,-6.2,0,.42,bronze,.75,20,.42,.3);bob.at(0,-6.2,0,0,()=>{bob.rotate(0,0,0,PI/2,0,0,()=>bob.ring(0,0,0,.415,.025,brass,.9,24));bob.turn(0,-.62,0,[[0,0],[.04,.05],[.12,.03],[.2,.09],[.24,.06]],brass,.8,10);bob.turn(0,.36,0,[[0,.1],[.05,.12],[.12,.06],[.3,.05]],brass,.8,10)});
 swing.position.set(CX,7.9,3.35);root.add(swing);
 yield;
 // --- Hettie's workshop in the south-west ---
 {const g=west;chest(g,4.1,0,18.7,2.2,.9,2.2,0,0x6b4e36);
  g.at(X0,0,18.7,PI/2,()=>{boards(g,-1.6,1.6,1.3,2.5,.04,0x54402e,{w:.4});for(let i=0;i<9;i++){const x=-1.35+i*.33;g.rod([x,2.4,.08],[x+.01,2.4-.25-.2*abs(sin(i*2)),.09],.012,i%2?oak:iron,.4,5);g.box(x,2.12-.2*abs(sin(i*2)),.1,.05+.04*(i%3),.07,.025,iron,.6)}for(const y of [2.75,3.4])g.box(0,y,.2,3.3,.05,.34,oak,-2);
   for(let i=0;i<7;i++)mantel(g,-1.35+i*.45,2.78,.2,.95+.25*(i%3)*.5,i,3.55+(i%4===2?1.7:0));for(let i=0;i<6;i++)mantel(g,-1.2+i*.48,3.43,.2,.9+.2*(i%2),i+1,3.55)});
  for(let i=0;i<9;i++)g.rotate(3.35+(i%3)*.55+.1*sin(i*7),.93+.004*i,17.95+floor(i/3)*.62,-PI/2,0,i,()=>wheel(g,.09+.05*(i%3),10+i%3*2,{c:[bronze,brass,0x7c8286][i%3],d:.025,spokes:4}));
  mantel(g,3.6,.92,19.5,1.7,0,3.55);g.at(4.75,.92,18.1,.9,()=>mantel(g,0,0,0,1.3,1));
  // Desk lamp under a green shade.
  g.turn(4.55,.92,19.3,[[0,.1],[.03,.1],[.05,.03],[.36,.018],[.38,.03]],brass,.8,10,0,true);g.turn(4.55,1.26,19.3,[[0,.19],[.1,.07],[.13,0]],0x2f6a55,.8,14);g.ball(4.55,1.27,19.3,.05,0xffd08a,3,7);lamps.push([4.55,1.34,19.3,4]);
  g.at(5.55,0,19.6,-1.9,()=>chair(g));bucket(g,3.0,20.6);crate(g,3.0,0,16.9,.62,.1);
  g.at(3.0,0,21.35,0,()=>{for(const [x,q,n] of [[0,.62,20],[.75,.45,16]])g.rotate(x,q*.96,0,-.18,0,.2,()=>wheel(g,q,n,{c:rust}))});}
 block(X0,17.55,5.25,19.85,1);block(5.25,19.25,5.9,20,.95);block(X0,20.8,4.4,Z1,1.3);block(X0,16.5,3.4,17.3,.65);
 yield;
 // --- Tool shelf on the west wall ---
 west.at(X0,0,7.6,PI/2,()=>{const g=west;for(const s of [-1,1])g.box(s*.95,1.1,.3,.07,2.2,.5,timber,-2);for(const y of [.25,.7,1.06,1.62,2.1])g.box(0,y,.3,1.9,.045,.52,tint(oak,.9),-2);for(let i=0;i<5;i++){g.turn(-.75+i*.36,.72,.3,[[0,0],[0,.08],[.16,.08],[.2,.04],[.22,.045],[.22,0]],[0x5c4a36,0x3f7a70,0x6a5648][i%3],.4,9);if(i!==2)g.box(-.76+i*.38,1.72,.3,.28,.16,.3,tint(0x5b4634,.8+.1*i),-2)}for(let i=0;i<4;i++)g.rotate(-.6+i*.42,1.83,.1,0,0,0,()=>wheel(g,.14+.02*i,12,{c:bronze,d:.03,spokes:4}));for(let i=0;i<3;i++)chest(g,-.6+i*.6,.27,.3,.5,.26,.4,.05*i)});
 block(X0,6.55,2.62,8.65,2.2);
 yield;
 // --- Where Felix hides: cot, candle, a book of parts ---
 {const g=west;for(const [x,z] of [[2.4,4.4],[3.3,4.4],[2.4,6.2],[3.3,6.2]])g.box(x,.2,z,.07,.4,.07,timber,-2);g.box(2.85,.36,5.3,.98,.08,1.95,timber,-2);g.sheet(6,10,(u,v)=>[2.38+.94*u,.42+.1*sin(PI*u)**.4+.02*sin(v*9+u*4),6.25-1.9*v],0x8a8a74,.04,{ao:(u,v)=>.7+.3*sin(v*14+u*3)*.5});g.sheet(8,7,(u,v)=>[2.34+1.02*u,.45+.13*sin(PI*u)**.35+.025*sin(v*15+u*7),6.3-1.15*v],0x4a5a62,.05,{ao:(u,v)=>.7+.3*sin(v*15+u*7)});g.ball(2.85,.56,4.62,.3,0xa09c86,.05,9,.09,.17);
  chest(g,3.75,0,4.75,.5,.46,.5,.1);g.cluster(3.75,.46,4.7,3,.08,{tall:.2});lamps.push([3.75,.9,4.75,2.2]);g.at(3.9,.47,4.93,.4,()=>g.box(0,.03,0,.2,.05,.15,0x5e2422,.1));
  g.rod([2.35,1.9,6.7],[2.35,1.9,4.2],.012,rope,0,4);g.sway((x,y)=>[max(0,1.9-y)*.02,y],()=>g.sheet(3,8,(u,v)=>[2.42+.03*sin(v*20),1.9-.95*(1-u),6.0-1.0*v],0x5c3a34,.05,{ao:(u,v)=>.65+.35*sin(v*20)}));}
 block(X0,4.2,3.4,6.35,.6);block(3.45,4.45,4.05,5.05,.5);
 yield;
 // --- Old pictures of the choir, on a partition of boards ---
 east.at(26.1,0,5.6,-PI/2,()=>{const g=east;boards(g,-1.7,1.7,.05,3.0,0,0x5b4a38,{w:.24});boards(g,-1.7,1.7,.05,3.0,-.08,0x4a3c30,{w:.24});for(const x of [-1.72,1.72])g.box(x,1.55,-.04,.12,3.1,.2,timber,-2);
  const pic=(x,y,w,h,n,tilt)=>g.rotate(x,y,.05,0,0,tilt,()=>{g.box(0,0,0,w+.09,h+.09,.035,[0x3b2a1e,gold,0x2a2622][n%3],n%3===1?.6:.2);g.box(0,0,.02,w,h,.008,0xa8956c,.05);g.face([-w/2,-h/2,.0255],[w/2,-h/2,.0255],[w/2,-h*.08,.0255],[-w/2,-h*.08,.0255],0x5e5138,.05,{to:[0,0,1]});
   // Rows of children in white, their faces scratched out.
   const m=max(3,floor(w/.075));for(let j=0;j<2;j++)for(let i=0;i<m-j;i++){const X=-w/2+(i+.5+j*.5)*w/m,Y=-h*.18+j*h*.2;g.face([X-.026,Y-.09,.027+.001*(1-j)],[X+.026,Y-.09,.027+.001*(1-j)],[X+.012,Y+.015,.027+.001*(1-j)],[X-.012,Y+.015,.027+.001*(1-j)],0xd2c49c,.05,{to:[0,0,1]});g.ball(X,Y+.03,.029,.015,0x3f3020,0,6,.018,.001);if((i*3+n+j)%4===0)for(const s of [-1,1])g.rod([X-.018,Y+.03-s*.018,.032],[X+.018,Y+.03+s*.018,.032],.0025,0xd8cfae,0,3)}});
  const gold=0x9a7038;[[-1.1,2.25,.8,.55],[-.1,2.35,.7,.5],[.95,2.25,.95,.62],[-1.15,1.45,.7,.5],[-.25,1.55,.85,.6],[.75,1.42,.6,.45],[1.35,1.5,.4,.5],[-.7,.85,.6,.42],[.5,.82,.7,.45]].forEach(([x,y,w,h],i)=>pic(x,y,w,h,i,(g.r()-.5)*.14))});
 block(25.95,3.7,26.35,7.4,3.1);
 yield;
 // --- What else lies about ---
 crate(east,26.8,0,18.6,.95,.1);crate(east,26.75,0,17.6,.8,-.1);crate(east,26.8,.95,18.5,.7,.25);barrel(east,26.9,0,19.7);sack(east,25.9,19.4,0,0x7c6c55);sack(east,27.0,16.7,0,0x6e6350);coil(east,25.9,17.9);block(25.5,16.3,X1,20.2,1.6);
 east.at(27.2,0,11.6,-PI/2,()=>{for(const [x,q,n,c] of [[-.7,.85,26,rust],[.8,.62,18,bronze]])east.rotate(x,q*.98,.2,-.2,0,.1,()=>wheel(east,q,n,{c}));});block(26.7,9.7,X1,12.8,1.7);
 chest(south,20.4,0,21.4,1.5,.5,.8);south.cluster(20.1,.5,21.4,4,.12,{tall:.24});lamps.push([20.1,.98,21.3,2.2]);block(19.6,20.95,21.2,Z1,.6);barrel(south,10.2,0,21.3);barrel(south,10.95,0,21.45,.33);sack(south,9.4,21.3,0,0x7c6c55);block(9,20.9,11.4,Z1,1);
 for(const [x,z,s,g] of [[X0+.4,12.4,1,west],[X1-.4,8.1,-1,east]]){g.rod([x-s*.4,3.0,z],[x+s*.35,3.1,z],.026,iron,.6,6);g.line([[x-s*.4,2.5,z],[x,2.75,z],[x+s*.25,3.06,z]],.018,iron,.6,5);g.lantern(x+s*.3,3.08,z,1);lamps.push([x+s*.3,2.76,z,3.4])}
 // Bell ropes come down through the ceiling and are tied to the wall.
 for(let i=0;i<4;i++)south.line([[17.4+i*.42,H,20.4],[17.45+i*.42,2.4+.2*sin(i*2),20.5],[17.6+i*.38,1.5,Z1-.1]],.022,i%2?0x9a4a3c:rope,0,5);
 yield;
 // --- On the floor: Hettie works out her wheels in chalk, where there is room for them ---
 const traces=new Traces(71);
 traces.cog(21.2,15.6,2.15,30,6,.5);traces.cog(18.35,17.75,1.12,16,5,.5);traces.cog(23.9,12.75,1.25,18,5,.42);traces.chalk([[21.2,15.6],[19.8,16.7],[18.35,17.75]],.014,.4);traces.sums(23.7,16.3,.25,6);traces.sums(16.2,18.9,-.3,4);
 traces.cog(7.4,13.2,1.5,22,6,.4);traces.sums(5.2,15.2,.5,4,.4);
 traces.way([[15,21.6],[14.2,20],[12,19.1],[9.4,18.8],[6.6,18.6]],.55,.42);traces.way([[14.6,20.4],[13.2,17],[11.4,12],[9.8,7.6],[9.5,5.1]],.5,.36);traces.way([[15.6,20.4],[18.4,20],[21.6,20],[24.2,20.4]],.45,.34);
 for(const [x,z,w,d,k] of [[7.4,5.0,.9,.5,.62],[20.2,5.2,1.1,.45,.6],[24.6,5.1,.7,.5,.6],[12.6,5.3,.5,.35,.5],[5.9,17.0,.5,.4,.5],[16.9,7.1,.35,.3,.5]])traces.stain(x,z,w,d,x,k);
 ragrug(west,6.75,18.6,1.05,[0x7a3a2c,0x9a7f4e,0x3f5a5e,0x8a4a34,0x54506a,0x9a7f4e,0x5e2c26],4);runner(south,15,16.6,21.3,1.5,{field:0x27405a,dark:0x16222f,edge:0x9a7a42,mark:0xa89a72});
 strew(west,150,r=>[5.4+r()*3.2,16.4+r()*4.2],{w:.02,l:.09,colours:[0xb08d56,0xc7a86c,0x8f6f42],seed:5});strew(south,26,r=>[17+r()*8,12.6+r()*7],{w:.2,l:.28,colours:[0xb3a784,0xa39a78,0xc2b794],seed:8});
 // Wheels that did not fit, laid out beside the drawing.
 for(const [x,z,q,n,c] of [[19.3,13.9,.3,16,bronze],[22.9,17.9,.22,13,0x7c8286],[17.3,16.35,.16,11,brass],[24.95,14.4,.26,14,0x8a6a3c],[9.3,12.1,.24,13,bronze],[8.2,15,.15,10,0x7c8286],[13.1,6.4,.2,12,rust]])lostcog(south,x,z,q,n,c,x*3);
 yield;
 // --- Light: the dial warms whatever faces it ---
 const glow=[[CX,CY,3.2,16],[CX-1.8,4,4,7],[CX+1.8,4,4,7]],cold=[[X0+1,4.6,14.9,4,0x8fb8e8],[X0+1,4.6,10.3,4,0x8fb8e8],[X1-1,4.6,9.1,4,0x8fb8e8],[X1-1,4.6,13.7,4,0x8fb8e8],[CX,6,18,4,0x8fb8e8]];
 for(const g of [shell,frame,works,west,east,south,bars])g.bathe([...lamps,...glow,...cold],{gain:1.25,cold:1.1,floor:1.15});
 // Light in the dust, from the dial down to the boards.
 const beams=new Stone(33);for(const [o,w,k] of [[-1.5,1.5,.7],[-.2,2.2,1],[1.2,1.6,.8]])beams.sheet(6,8,(u,v)=>[CX+o+(u-.5)*w*1.6,(CY+1.6)*(1-v)+.02,Z0+.5+9.6*v],(u,v)=>tint(0xffc878,.075*k*sin(u*PI)**1.4*(1-v)**.8*min(1,v*5+.1)),0,{ao:()=>1});
 yield;
 // --- Meshes ---
 const put=(g,shadow,name,plain=true,m=material,to=root)=>{const o=g.make(m,to,shadow);if(!o)return;o.name=name;if(!plain)o.layers.set(1);return o};
 put(shell,true,'Tower walls');put(bars,true,'Bars and hands');put(works,true,'Works');put(frame,false,'Beams and posts',false);put(west,false,'West side',false);put(east,false,'East side',false);put(south,false,'South side',false);put(glass,false,'Night behind the windows',false);traces.make(root);
 for(const [p,,g,i] of turning)put(g,true,'Wheel '+i,i<2||i===5||i===6||i===7,material,p);put(bob,true,'Pendulum',true,material,swing);
 // The dial can flare up, so its glass has a material of its own with the same program.
 const milk=new T.MeshPhongMaterial({vertexColors:true,shininess:material.shininess,specular:material.specular});milk.onBeforeCompile=material.onBeforeCompile;milk.customProgramCacheKey=material.customProgramCacheKey;milk.userData.clock=material.userData.clock;
 put(disc,false,'Glass of the dial',true,milk);
 const shine=put(beams,false,'Light in the dust',false,new T.MeshBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false,opacity:1}));shine.renderOrder=2;
 let lit=1;const dial=k=>{lit=k;milk.color.setScalar(k);shine.material.opacity=k*k*.9};dial(1);
 const flicker=flames(root,[...west.flames,...south.flames]);
 for(const [x,z] of [[7,3.4],[24,3.4]])life.push([0,x,.1,z,1.6,.6,0x6a5c44]);
 const alive=quietLife(root,life,material.userData.noise);
 block(X0-1.2,Z0-1,X0+.1,Z1+1,8);block(X1-.1,Z0-1,X1+1.2,Z1+1,8);
 return {root,room:true,blocks,lamps,span:[X0,Z0,X1,Z1],dial,
  grounds:[['wood',[[X0-1,Z0-1,X1+1,Z1]]]],
  mood:{fog:0x27354a,low:0x3a4c62,east:0x5a5a5a,density:.017,air:[.8,.13,.1,.35],sun:0xffcf8a,sunlight:4.6,hemi:[0x93a6c4,0x7a5c40,2.1],env:.42,lamps:1.9,up:0,lamp:1.2,exposure:1.2,from:[0,17,-28.5]},
  update(dt,t){material.userData.clock.value=t;flicker(t);alive(t);
   // The wheels move in small steps, like a clock.
   const s=floor(t)+min(1,(t%1)*5);for(const [p,v] of turning)p.rotation.z=-s*v;swing.rotation.z=.2*sin(t*PI/2)}};
});
