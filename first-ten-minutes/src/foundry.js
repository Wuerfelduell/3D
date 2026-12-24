// Brannock's bell foundry: one tall hall full of smoke, furnaces glowing in the
// north-west, the casting pit in the middle with the mould that cracked, and a
// hatch in the south-east that nobody was meant to find. foundry-craft.js holds
// the pieces. The south-west stays empty, that is where people fight.
import * as T from 'three';
import {PI,TAU,rnd,tint} from './carve.js';
import {Stone,COURSE,flames} from './crypt-craft.js';
import {iron,brass,crate,barrel} from './iron.js';
import {quietLife,sack,coil,bucket} from './life.js';
import {gate,beam,boards,bolt,pulley,chain,hookAt,ladder,timber,wet,rust,ashlar} from './docks-craft.js';
import {chest,lattice,truss,chair,ropeRing,oak} from './warehouse-craft.js';
import {bell,furnace,jib,ladle,bars,coalheap,template,flank,bronze,clay,tin,soot} from './foundry-craft.js';
import {inStages} from './stages.js';
const {sin,cos,sqrt,abs,max,min}=Math;
const X0=2,X1=32,Z0=2,Z1=20,MID=17,HALF=11,EAVES=6.3,RISE=3.3,PIT=[12.4,6.2,19.6,10.4],DEEP=-1.1,HATCH=[23.1,12.6,25.3,14.2],TRUSSES=[7,12,17,22,27];
const roof=z=>EAVES+RISE*(1-abs(z-HALF)/9);
export const buildFoundry=inStages(function*(material){
 const root=new T.Group(),blocks=[],lamps=[],life=[],r=rnd(515),fire=[];
 const shell=new Stone(3),frame=new Stone(5),north=new Stone(7),west=new Stone(9),east=new Stone(11),south=new Stone(13),glass=new Stone(15),bench=new Stone(17),glow=new Stone(19),barsOut=new Stone(21);
 const block=(...a)=>blocks.push(a),brick=0x7d6a5e;
 yield;
 // --- North wall: the furnaces to the left, two windows high over the bells ---
 const sky=(x,y)=>{const n=.5+.5*sin(x*.9+y*1.7+2*sin(x*.35-y*.8));return tint(0x3f5a78,.45+.45*n+.1*y/6)};
 const bays=[[16,1.3,4.6],[21.6,1.3,4.6],[27.4,1.3,4.6]],edges=[13,18.8,24.5,32],SILL=2.7;
 shell.at(0,0,Z0,0,()=>{
  shell.wall(X0,13,()=>EAVES+.5,brick,{seed:4});
  bays.forEach(([x,w,s],i)=>{shell.wall(edges[i],edges[i+1],()=>EAVES+.5,brick,{hole:{x,w,y:s},seed:i*3});shell.sheet(8,2,(u,v)=>[x-w+2*w*u,SILL*v,0],brick,-1,{uv:(u,v,p)=>[(p[0]+i*4)*COURSE,p[1]*COURSE],ao:(u,v)=>.6+.35*v})});
 });
 bays.forEach(([x,w,s],i)=>{
  barsOut.at(0,0,Z0,0,()=>glass.at(0,0,Z0,0,()=>lattice(barsOut,glass,x,SILL,w,s,{sky,broken:(a,b)=>(a*7+b*13+i*5)%61===0})));
  north.at(0,0,Z0,0,()=>{north.arch(x,s,.02,w,w,.3,.22,13,ashlar,{key:.08});north.jambs(x,w,s,SILL,ashlar,.26,.06);for(let u=-w-.1;u<w;u+=.7)north.block(x+u+.35,SILL-.08,.1,.69,.18,.34,tint(ashlar,.7+north.r()*.4))});
 });
 north.at(7,0,Z0,0,()=>glow.at(7,0,Z0,0,()=>furnace(north,glow,fire,8,3.3,2.75)));
 block(X0,Z0,11.1,5.5,3);
 // Soot has drawn a black tongue above every mouth.
 for(const x of [4.44,7,9.56])north.at(x,0,5.33,0,()=>north.sheet(6,4,(u,v)=>[(u-.5)*(1.1-.5*v),1.75+1.05*v,.012],(u,v)=>tint(0x211c1b,.8+.5*v),.02,{}));
 yield;
 // --- Gable walls and the south wall ---
 for(const s of [-1,1])shell.at(s<0?X0:X1,0,HALF,-s*PI/2,()=>shell.wall(-9.05,9.05,x=>roof(HALF+x)+.45,brick,{seed:s*5+20}));
 shell.at(MID,0,Z1,PI,()=>shell.wall(-15,15,()=>EAVES+.5,brick,{hole:{x:2,w:1.6,y:1.9},seed:31}));
 yield;
 // --- Roof on five trusses, with a louvred lantern where the smoke goes ---
 for(const s of [-1,1]){
  for(let i=0;i<22;i++){const a=i/22,b=(i+1)/22,y=u=>EAVES+.3+RISE*u,z=u=>HALF+s*9*(1-u);if(a>.86)continue;shell.face([X0-.2,y(a),z(a)],[X1+.2,y(a),z(a)],[X1+.2,y(b)-.006,z(b)-s*.02],[X0-.2,y(b)-.006,z(b)-s*.02],tint(0x4e4438,.55+shell.r()*.6),-2,{to:[0,-1,-s*.3],uv:[[0,0],[22,0],[22,.4],[0,.4]]});
   shell.face([X0-.2,y(a)+.05,z(a)],[X1+.2,y(a)+.05,z(a)],[X1+.2,y(b)+.05,z(b)],[X0-.2,y(b)+.05,z(b)],0x1a2027,.05,{to:[0,1,s*.3]})}
  for(const u of [.02,.3,.58,.85]){const z=HALF+s*9*(1-u),y=EAVES+.18+RISE*u;beam(frame,[X0,y,z],[X1,y,z],.18,.2,wet)}
  // The lantern: slats against the night.
  for(let i=0;i<5;i++)frame.rotate(MID,EAVES+RISE*.9+.28+i*.2,HALF+s*1.24,s*.6,0,0,()=>frame.box(0,0,0,X1-X0-6,.03,.2,tint(wet,.8),-2));
  for(let x=5;x<=29;x+=4)frame.box(x,EAVES+RISE*.9+.7,HALF+s*1.24,.12,1.2,.12,timber,-2);
 }
 shell.box(MID,EAVES+RISE*.9+1.35,HALF,X1-X0-5,.08,3,0x1c2126,.05);
 for(const x of TRUSSES)frame.at(x,0,HALF,PI/2,()=>truss(frame,frame,-9,9,0,EAVES,RISE));
 for(const s of [-1,1]){const z=HALF+s*8.83;beam(frame,[X0,EAVES-.02,z],[X1,EAVES-.02,z],.28,.3,timber);for(const x of TRUSSES){if(s<0&&x<12)continue;block(x-.2,z-.2,x+.2,z+.2,6)}}
 yield;
 // --- The casting pit ---
 const [px0,pz0,px1,pz1]=PIT;
 bench.sheet(10,6,(u,v)=>[px0+(px1-px0)*u,DEEP+.02*sin(u*31+v*17),pz1-(pz1-pz0)*v],(u,v)=>tint(0x5a4a3c,.6+.5*sin(u*23+v*9)**2),.03,{ao:(u,v)=>.45+.5*sin(PI*u)*sin(PI*v)});
 for(const [x,z,l,a] of [[(px0+px1)/2,pz0,px1-px0,0],[(px0+px1)/2,pz1,px1-px0,PI],[px0,(pz0+pz1)/2,pz1-pz0,PI/2],[px1,(pz0+pz1)/2,pz1-pz0,-PI/2]])bench.at(x,DEEP,z,a,()=>{bench.wall(-l/2,l/2,()=>-DEEP,0x6e6058,{seed:l+a});const n=Math.round(l/.62);for(let i=0;i<n;i++)bench.block(-l/2+(i+.5)*l/n,-DEEP-.02,-.13,l/n-.015,.14,.36,tint(ashlar,.62+bench.r()*.4))});
 // Sand rammed round the mould, and boards to walk over it.
 for(let i=0;i<30;i++){const a=r()*TAU,q=1.5+r()*1.3,x=17+q*sin(a),z=8.35+q*cos(a)*.6;if(x>px1-.25||x<px0+.2||z<pz0+.2||z>pz1-.2)continue;const s=.08+r()*.16;bench.rotate(x,DEEP+s*.25,z,r()*3,r()*3,0,()=>bench.box(0,0,0,s*1.4,s*.7,s,tint(clay,.55+r()*.6),.03))}
 bench.at(px0+.08,0,8.9,PI/2,()=>ladder(bench,0,.7,DEEP,.02));
 boards(bench,13.2,14.0,0,.055,0,oak,{w:.2});bench.rotate(13.7,.05,8.3,-PI/2,0,0,()=>boards(bench,-.42,.42,-2.3,2.3,0,tint(oak,.75),{w:.21,d:.05}));
 block(px0-.2,pz0-.2,px1+.2,pz1+.12,.3);
 // Trestles with a rope keep people from the edge on three sides.
 for(const [x,z] of [[12.1,6],[15.9,5.85],[19.9,5.95],[19.95,10.2]])bench.post(x,0,z,.045,.95,oak,-2,6,.04);bench.line([[12.1,.88,6],[14,.72,5.9],[15.9,.88,5.85],[18,.7,5.9],[19.9,.88,5.95],[20,.7,8.1],[19.95,.88,10.2]],.016,0x7d6a48,0,5);
 yield;
 // --- Crane with a ladle over the pit ---
 jib(east,21.6,4.6,-.86,4.6,5.1);block(21.15,4.15,22.05,5.05,5);
 const load=new Stone(25),swing=new T.Group(),reach=4.35,lx=21.6-reach*sin(.86),lz=4.6+reach*cos(.86);
 pulley(load,0,-.12,0,.18);for(const s of [-1,1])chain(load,s*.09,-.2,-1.5,0,.08);pulley(load,0,-1.6,0,.14);hookAt(load,0,-1.74,0,1);ladle(load,0,-3.08,0,1.02);swing.position.set(lx,4.95,lz);root.add(swing);
 chain(east,21.6,.95,4.9,4.95,.06);
 yield;
 // --- Finished bells along the north wall ---
 for(const [x,rr,h] of [[25.2,.62,1.1],[27.6,.78,1.36],[30,.52,.95]]){for(const s of [-1,1]){beam(east,[x+s*(rr+.22),0,3.3],[x+s*(rr+.22),h+.95,3.3],.18,.18,timber);beam(east,[x+s*(rr+.22),.0,2.7],[x+s*(rr+.22),h+.5,3.25],.1,.12,wet);beam(east,[x+s*(rr+.22),.0,3.95],[x+s*(rr+.22),h+.5,3.35],.1,.12,wet)}
  beam(east,[x-rr-.5,h+.98,3.3],[x+rr+.5,h+.98,3.3],.22,.24,timber);for(const s of [-1,1])east.box(x+s*.12*rr,h+.76,3.3,.03,.4,.16,iron,.6);bell(east,x,.62-.2,3.3,rr,h,{clapper:true,col:x===27.6?0x7d5630:bronze});block(x-rr-.35,2.6,x+rr+.35,4.05,2)}
 yield;
 // --- Workbench with the order book ---
 {const g=bench;g.box(28.8,.905,8.4,3.2,.09,1,tint(oak,1.05),-2);for(const s of [-1,1])for(const q of [-1,1])g.box(28.8+s*1.45,.43,8.4+q*.38,.13,.86,.13,timber,-2);g.box(28.8,.3,8.4,3,.05,.8,wet,-2);g.box(28.8,.79,8.86,3,.14,.05,wet,-2);
  crate(g,27.8,.32,8.35,.42,.1);bars(g,29.7,.33,8.35,3,tin,.2);
  // Tuning forks in a rack, a small bell, calipers, a lamp.
  g.box(29.75,1.0,8.12,.62,.1,.16,tint(oak,.7),-2);for(let i=0;i<6;i++){const x=29.5+i*.1,h=.2+i*.028;g.rod([x,1.04,8.12],[x,1.14,8.12],.007,0xa8b4bb,.8,5);for(const s of [-1,1])g.rod([x+s*.015,1.14,8.12],[x+s*.015,1.14+h,8.12],.006,0xa8b4bb,.8,4)}
  bell(g,27.55,.95,8.2,.15,.26,{sides:14});bell(g,27.9,.95,8.0,.1,.18,{sides:12,col:0x9a6a3a});g.ring(29.45,.97,8.62,.12,.009,0xa8b4bb,.7,12,.4,PI*1.3);g.rod([29.2,.965,8.75],[29.7,.965,8.6],.012,oak,0,5);
  g.turn(30.15,.95,8.45,[[0,.1],[.03,.1],[.06,.03],[.2,.022],[.22,.07],[.25,.075],[.26,.03]],brass,.85,10,0,true);g.turn(30.15,1.2,8.45,[[0,.045],[.1,.06],[.22,.03]],0xffc26a,2.6,9);lamps.push([30.15,1.5,8.5,2.6]);block(27.15,7.85,30.45,8.95,.95);
  g.at(28.9,0,7.35,.25,()=>chair(g));block(28.65,7.1,29.15,7.6,.5);}
 yield;
 // --- West wall: metal, barrels stand in front of it, drawings and templates above ---
 west.at(X0,0,HALF,PI/2,()=>{
  // Local x runs north: z = 11 - x.
  const g=west;boards(g,-7.9,-3.6,2.62,2.8,.05,wet,{w:4.3,d:.06});for(let i=0;i<5;i++)g.at(-7.6+i*.86,1.35-i%2*.06,.12,0,()=>template(g,1.25-i*.09,.95));
  // A drawing of a bell, as large as a man.
  g.box(2.7,2.5,.035,1.9,2.2,.02,0x9c9172,.03);g.box(2.7,3.62,.05,2.1,.07,.06,oak,-2);g.box(2.7,1.4,.05,2.1,.06,.05,oak,-2);for(const s of [-1,1]){let p;for(let i=0;i<=14;i++){const v=i/14,q=[2.7+s*.72*flank(v),1.62+1.55*v,.052];if(p)g.rod(p,q,.009,0x2a2622,0,3);p=q}}for(const v of [0,.13,.7])g.rod([2.7-.72*flank(v),1.62+1.55*v,.052],[2.7+.72*flank(v),1.62+1.55*v,.052],.006,0x2a2622,0,3);for(let i=0;i<7;i++)g.rod([1.95,1.7+i*.24,.05],[2.12,1.7+i*.24,.05],.005,0x5a2a22,0,3);
  bars(g,1.65,0,1.0,5,tin,0);bars(g,2.65,0,.8,4,tin,.15);bars(g,3.55,0,.72,3,0x8d6544,-.1);bars(g,-1.1,0,.75,4,0x8d6544,.05);
  g.at(-6.2,0,.05,0,()=>coalheap(g,2.9,1.7,1.25));
 });
 block(X0,6.8,3.9,10.2,.5);block(2.65,9.3,3.7,11.7,.95);block(X0,11.6,3.3,12.6,.4);block(X0,15.7,3.95,18.8,1.1);
 yield;
 // --- East wall: shelves with patterns, sand, the bell that failed ---
 east.at(X1,0,HALF,-PI/2,()=>{
  // Local x runs south: z = 11 + x.
  const g=east;for(const y of [1.05,1.95,2.85]){boards(g,-.4,4.6,y,y+.05,.34,wet,{w:5,d:.6});for(const x of [-.3,2.1,4.5])g.rod([x,y,.02],[x,y-.32,.05],.02,iron,.5,5)}
  for(let i=0;i<9;i++){const y=[1.1,2.0,2.9][i%3],x=.15+i*.52,q=.13+.05*(i*7%3);bell(g,x,y,.36,q,q*1.7,{sides:12,lines:false,inside:false,crown:i%2===0,col:i%4===1?0x6c7f74:i%3?bronze:clay,k:i%3?.7:.05})}
  g.box(2.1,.35,.55,3.6,.7,.9,0x3e3127,-2);g.sheet(12,3,(u,v)=>[.4+3.4*u,.66+.1*sin(u*9)*sin(v*PI),1.0-.9*v],0x6e5a44,.02,{ao:(u,v)=>.7+.3*v});for(const [x,a] of [[1.2,.35],[2.9,-.3]]){g.rod([x,.62,.5],[x+a,1.75,.12],.018,oak,0,5);g.rotate(x,.6,.52,.3,0,0,()=>g.box(0,-.08,0,.2,.28,.02,0x4a5358,.5))}
  crate(g,7.6,0,.66,1,.05);crate(g,6.5,0,.62,.86,-.1);crate(g,7.3,1,.62,.7,.25);sack(g,6.45,.6,.86,0x7c6c55);ropeRing(g,5.4,2.3,.42);
 });
 block(30.9,10.6,X1,15.7,1.1);block(30.8,16.9,X1,19.3,1.6);
 east.at(29.2,0,16.2,.5,()=>{const g=east;g.rotate(0,.0,0,0,0,.13,()=>bell(g,0,0,0,.66,1.15,{col:0x6b5a46,k:.4}));for(const s of [-1,1])g.box(s*.62,.05,0,.3,.12,1.2,wet,-2);
  // The crack runs up from the lip.
  let p=[0,.02,.665];for(let i=1;i<9;i++){const v=i/12,q=.67*flank(v)+.004,a=.12*sin(i*2.3),n=[q*sin(a)-.13*v*1.1,v*1.15,q*cos(a)];g.rod(p,n,.013,0x0c0a0a,0,4);p=n}});block(28.4,15.4,30,17,1.2);
 yield;
 // --- South wall: the gate, a stair of tools, the board of orders ---
 south.at(15,0,Z1,PI,()=>{const g=south;
  gate(g,0,1.6,1.9,{c:0x54402f});g.jambs(0,1.6,1.9,0,ashlar,.4,.1);g.arch(0,1.9,.05,1.6,1.6,.42,.28,13,ashlar,{key:.09,rough:.03});g.box(0,1.75,-.18,2.9,.14,.12,tint(oak,.9),-2);
  boards(g,2.7,6.2,1.62,1.84,.05,wet,{w:3.5,d:.05});for(const [x,l,k] of [[3.0,1.25,0],[3.5,1.35,1],[4.0,1.1,0],[4.5,1.3,2],[5.1,1.2,1],[5.7,1.0,0]]){g.rod([x,1.78,.1],[x+.02,1.78-l,.12],.018,k===1?iron:oak,k===1?.5:0,5);if(k===0)g.ring(x+.02,1.7-l,.12,.07,.014,iron,.6,8,.6,4.6);else if(k===2)g.box(x+.02,1.78-l,.12,.24,.3,.03,0x4a5358,.5);else g.box(x+.02,1.78-l,.12,.09,.16,.09,iron,.6)}
  // Leather aprons and gloves for the pour.
  for(const [x,c] of [[-3.1,0x4a3526],[-3.9,0x3c2d24]]){g.rod([x,1.98,.03],[x,1.98,.16],.014,iron,.6,5);g.sheet(6,5,(u,v)=>[x+(u-.5)*(.3+.36*(1-v)),.75+1.18*v,.11+.03*sin(u*9)*(1-v)],c,.1,{ao:(u,v)=>.7+.3*sin(u*9)})}
  bucket(g,-4.9,.55);bucket(g,-5.35,.6);coil(g,6.9,.7);
 });
 for(const x of [-3.2,3.4]){south.rod([15+x,3.3,Z1-.05],[15+x,3.36,Z1-.62],.025,iron,.6,6);south.lantern(15+x,3.34,Z1-.58,.95);lamps.push([15+x,3.0,Z1-.62,2.7])}
 block(X0-1,Z1-.12,X1+1,Z1+1,6);block(8.4,19.45,12.6,Z1,1.8);
 // Lanterns on posts of the crane side and between the shelves.
 for(const [x,z,s] of [[X1-.33,10.1,-1],[X0+.33,13.6,1]]){const g=s>0?west:east,u=x+s*.62;g.rod([x,3.25,z],[u+s*.08,3.3,z],.026,iron,.6,6);g.line([[x,2.75,z],[x+s*.28,2.95,z],[x+s*.5,3.26,z]],.018,iron,.6,5);g.lantern(u,3.28,z,1);lamps.push([u,2.96,z,3.1])}
 bench.post(20.6,0,11.6,.06,2.7,timber,-2,7,.05);bench.rod([20.6,2.6,11.6],[20.6,2.62,12.05],.022,iron,.6,5);bench.lantern(20.6,2.6,12,.95);lamps.push([20.6,2.28,12.02,2.8]);block(20.45,11.45,20.75,11.75,2.6);
 yield;
 // --- The hatch ---
 const [hx0,hz0,hx1,hz1]=HATCH,hx=(hx0+hx1)/2,hzm=(hz0+hz1)/2;
 for(const [x,z,w,d] of [[hx,hz0-.09,2.6,.2],[hx,hz1+.09,2.6,.2],[hx0-.09,hzm,.2,1.6],[hx1+.09,hzm,.2,1.6]])bench.box(x,.05,z,w,.12,d,tint(ashlar,.75),.05);
 for(const [a,b,to] of [[[hx0,hz1],[hx0,hz0],[1,0,0]],[[hx1,hz0],[hx1,hz1],[-1,0,0]],[[hx0,hz0],[hx1,hz0],[0,0,1]],[[hx1,hz1],[hx0,hz1],[0,0,-1]]])for(let i=0;i<6;i++){const y=-i*.4;bench.face([a[0],y-.4,a[1]],[b[0],y-.4,b[1]],[b[0],y,b[1]],[a[0],y,a[1]],tint(i>2?0x2a6a64:0x5c6a6c,.9-.1*i),-1,{to,ao:[.7,.7,1,1]})}
 bench.sheet(1,1,(u,v)=>[hx0+(hx1-hx0)*u,-2.4,hz1-(hz1-hz0)*v],0x0a2a28,.3);
 for(let i=0;i<7;i++)bench.box(hx1-.2-i*.3,-.18-i*.3,hzm,.32,.08,1.5,tint(ashlar,.75-.07*i),.05);
 const flaps=[-1,1].map(s=>{const g=new Stone(41+s),o=new T.Group();g.rotate(0,0,0,-PI/2,0,0,()=>{boards(g,s<0?0:-1.09,s<0?1.09:0,-.79,.79,0,0x59452f,{w:.22,d:.07});for(const y of [-.55,.55])g.box(-s*.54,y,.05,1.04,.09,.02,0x2f3538,.5)});g.ring(-s*.9,.07,0,.07,.013,iron,.6,10);g.bathe([[24.2-(s<0?hx0:hx1),2.4,-2,3]],{gain:1,cold:1,floor:1});const m=g.make(material,o,true);m.name='Hatch';m.layers.set(1);o.position.set(s<0?hx0:hx1,.115,hzm);root.add(o);return [o,s]});
 let open=0;const hatch=k=>{open=k;for(const [o,s] of flaps)o.rotation.z=-s*k*2.05};hatch(0);
 block(hx0-.18,hz0-.18,hx1+.18,hz1+.06,.3);
 // Light comes up through the open hatch.
 const well=new Stone(45);well.sheet(10,5,(u,v)=>{const a=u*4,i=min(3,Math.floor(a)),t=a-i,q=1+.35*v,c=[[-1.05,-.75],[1.05,-.75],[1.05,.75],[-1.05,.75],[-1.05,-.75]];return [hx+(c[i][0]+(c[i+1][0]-c[i][0])*t)*q,-.2+2*v,hzm+(c[i][1]+(c[i+1][1]-c[i][1])*t)*q]},(u,v)=>tint(0x36c8b4,.11*(1-v)**1.6),0,{ao:()=>1});
 yield;
 // --- Light baked into the walls ---
 const near=[[4.44,1.1,6,3.4,0xff8a3a],[7,1.2,6.1,4.2,0xff8a3a],[9.56,1.1,6,3.4,0xff8a3a],[7,3.6,6.8,2.6,0xff8a3a]],cold=bays.map(([x])=>[x,3.4,4.4,5.2,0x86b8e0]);
 lamps.push([5.2,1.35,6.6,3.6],[8.8,1.35,6.6,3.6]);
 for(const g of [shell,frame,north,west,east,south,bench,barsOut])g.bathe([...lamps,...near,...cold],{gain:g===north?.9:1.2,cold:1.05,floor:1.1});load.bathe([[-9,-3.5,1,5],[3,-2.5,3,3]],{gain:1.1,cold:1,floor:1});
 // Sparks and smoke.
 for(const x of [4.4,7,9.6])life.push([0,x,2.7,5.7,1.5,1.2,0x5a4a42]);for(const [x,z] of [[15,8],[18.6,9.4]])life.push([0,x,DEEP+.1,z,1.7,.5,0x4a5a68]);life.push([2,20.6,2.3,12]);
 const put=(g,shadow,name,plain=true,m=material,to=root)=>{const o=g.make(m,to,shadow);if(!o)return;o.name=name;if(!plain)o.layers.set(1);return o};
 put(shell,true,'Brick and roof');put(barsOut,true,'Window bars');put(frame,false,'Roof timber',false);put(north,true,'Furnaces and windows');put(west,false,'West wall');put(east,true,'Crane, bells and shelves');put(south,false,'South wall',false);put(bench,false,'Pit, bench and hatch');put(load,true,'Ladle',true,material,swing);
 const heat=new T.MeshPhongMaterial({vertexColors:true,shininess:material.shininess,specular:material.specular});heat.onBeforeCompile=material.onBeforeCompile;heat.customProgramCacheKey=material.customProgramCacheKey;Object.assign(heat.userData,material.userData);
 put(glow,false,'Embers',true,heat);put(glass,false,'Night outside');
 const flicker=flames(root,fire);
 // Moonlight below the windows, and the glow on the floor before the furnaces.
 const beams=new Stone(33);for(const [x,w,s] of bays)for(const [o,k] of [[-.4,.8],[.35,1]])beams.sheet(5,7,(u,v)=>[x+o+(u-.5)*w*1.1-1.05*v,(s+.8)*(1-v)+.02,Z0+.12+(s+.8)*.98*v],(u,v)=>tint(0x7fa8d8,.05*k*sin(u*PI)**1.4*(1-v)**.7*min(1,v*6+.2)),0,{ao:()=>1});
 for(const [x,w] of [[4.44,.62],[7,.8],[9.56,.62]])beams.sheet(8,5,(u,v)=>[x+(u-.5)*2*w*(1+1.5*v),.02,5.4+3.4*v],(u,v)=>tint(0xff7a2a,.3*sin(PI*u)*(1-v)**1.7),0,{flip:true,ao:()=>1});
 const additive=new T.MeshBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false});
 const shine=put(beams,false,'Light in the smoke',false,additive);shine.renderOrder=2;const rise=put(well,false,'Glow from below',false,additive);rise.renderOrder=2;rise.visible=false;
 const alive=quietLife(root,life,material.userData.noise);
 block(X0-1.2,Z0-1,X1+1.2,Z0+.1,7);block(X0-1.2,Z0,X0+.1,Z1,7);block(X1-.1,Z0,X1+1.2,Z1,7);
 return {root,room:true,blocks,lamps,span:[X0,Z0,X1,Z1],
  grounds:[['stone',[[X0-1,Z0-1,px0,Z1+1],[px1,Z0-1,hx0,Z1+1],[hx1,Z0-1,X1+1,Z1+1],[px0,Z0-1,px1,pz0],[px0,pz1,px1,Z1+1],[hx0,Z0-1,hx1,hz0],[hx0,hz1,hx1,Z1+1]]]],
  mood:{fog:0x2c3038,low:0x5a4436,east:0x6a5a48,density:.021,air:[.8,.13,.1,.35],sun:0x9fc0ea,sunlight:2.6,hemi:[0x88a0c2,0x84593a,2.35],env:.42,lamps:2.1,up:0,lamp:1.2,exposure:1.36,from:[8,24,-26]},
  hatch,get open(){return open},
  update(dt,t){material.userData.clock.value=t;flicker(t);alive(t);swing.rotation.x=.018*sin(t*.6);swing.rotation.z=.014*sin(t*.47+1);heat.color.setScalar(.9+.07*sin(t*2.3)+.05*sin(t*5.1));rise.visible=open>.05}};
});
