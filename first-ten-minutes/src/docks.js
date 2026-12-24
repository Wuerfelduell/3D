import * as T from 'three';
import {PI,TAU,rnd,tint} from './carve.js';
import {Stone,COURSE} from './crypt-craft.js';
import {lamp,wallLamp,iron,brass,sign,hangSigns,crate,barrel} from './iron.js';
import {quietLife,sack,coil,bucket,broom,handLantern,rat} from './life.js';
import {cat} from './cat.js';
import {vapour} from './ebba-craft.js';
import {front,leaf,canopy,crane,tackle,barge,jetty,ladder,bollard,slack,stall,net,anchor,planks,coalHeap,winch,basket,trough,rowboat,ivy,spark,beam,boards,timber,wet,rope,rust,quay,slate,ashlar} from './docks-craft.js';
import {inStages} from './stages.js';
const {sin,cos,sqrt,abs,max,min,floor,hypot}=Math;
// The canal docks at night, after the picture of the harbour in the original:
// brick warehouses and a wet quay in the north, black water, a lit bridge and the
// city's outline under the moon in the south. docks-craft.js holds the pieces.
const FRONT=5.85,EDGE=18.92,WATER=-1.15,GATE=[33,1.5,1.72];
export const buildDocks=inStages(function*(material){
 const root=new T.Group(),lamps=[],life=[],smoke=[],blocks=[],blots=[];
 // Walls throw the shadows. The rest is cut into stretches that can leave the view.
 const walls=new Stone(3),west=new Stone(5),mid=new Stone(7),east=new Stone(11),edge=new Stone(13),low=new Stone(17),loose=new Stone(37),looseEast=new Stone(43),curb=new Stone(41),pierA=new Stone(19),pierB=new Stone(23),town=new Stone(29),lights=new Stone(31);
 const part=x=>x<25?west:x<41?mid:east,block=(x0,z0,x1,z1,h)=>blocks.push([x0,z0,x1,z1,h]);
 yield;
 // --- Warehouses along the north ---
 const row=[
  [-20,20,8.6,3.4,{plain:true,rows:[4.6],cols:[-6,-2,2,6],lit:.2,brick:0x5d5560}],
  [-1,20,8.8,3.6,{seed:2,brick:0x7a6a66,rows:[5.0],cols:[1.6,4.4,7.4],lit:.3,low:[],door:{x:7,w:1.25,y:1.5},wood:0x33474a}],
  [17,16,11.6,2.6,{seed:3,brick:0x86685c,rows:[5.0,8.3],cols:[-6,-3.2,3.2,6],lit:.34,low:[-6.1,6.1],load:{x:0,rows:[4.9,7.9],top:10.9,hook:3.4,open:1}}],
  [33,16,10.6,3.8,{seed:4,brick:0x8b6353,rows:[5.0,7.75],cols:[-5.9,-3.1,3.1,5.9],lit:.6,low:[-5.1],door:{x:0,w:GATE[1],y:GATE[2]},leaves:false,load:{x:0,rows:[5.0],top:8.3,hook:1.5,out:1.7}}],
  [47,12,8.4,3.2,{seed:5,brick:0x747079,rows:[5.0],cols:[-4.1,-1.4,1.4,4.1],lit:.3,low:[4],door:{x:-2.6,w:1.3,y:1.5},wood:0x51302a}],
  [61,16,12.4,2.4,{seed:6,brick:0x84655a,rows:[5.0,8.4],cols:[-6,-3.4,3.4,6],lit:.3,low:[-5.6]}],
  [80,22,9.4,3.6,{plain:true,rows:[4.6],cols:[-7,-3,1,5],lit:.2,brick:0x5d5560}]
 ];
 for(const [x,w,h,p,o] of row)walls.at(x,0,FRONT,0,()=>part(x).at(x,0,FRONT,0,()=>front(walls,part(x),w,h,p,{...o,leaf:o.wood})));
 block(-12,0,72,FRONT+.12,10);
 // Warehouse 7: its number, ivy, a lean-to over the goods.
 mid.at(33,0,FRONT,0,()=>{canopy(mid,2.7,7.4,4.0,2.25)});
 for(const [x,h,w,k,n] of [[26,7.6,2.5,4,560],[9.2,6.2,1.9,9,420]])loose.at(x,0,FRONT,0,()=>ivy(loose,0,h,w,k,n));
 sign(root,'7',33,4.3,FRONT+.3,1.5,1.02,0,'','#1b2c33');
 sign(root,'WAREHOUSE  7',28.1,4.35,FRONT+.27,3.6,.62,0,'','#1b2c33');
 sign(root,'KETTLEGATE CANAL COMPANY',17,4.4,FRONT+.27,6.6,.7,0,'WHARFAGE   ·   TOLLS   ·   LIGHTERS','#1b2c33');
 sign(root,'PIKE & DAUGHTER',6,4.35,FRONT+.27,4.4,.62,0,'','#33261f');
 sign(root,'SALT  ·  TALLOW  ·  OIL',47.6,4.35,FRONT+.27,5.2,.62,0,'','#2a2a22');
 for(const [t,s,x,y] of [['NIGHT|TIDE','Lock gates shut|from ten o’clock|until the bell',29.9,1.62],['WANTED','Strong hands|for barge work|Ask for Tobias',41.35,1.6],['NOTICE','No open flame|near the oil store',52.2,1.6]])sign(root,t,x,y,FRONT+.2,.5,.68,0,s,'paper');
 yield;
 // --- The double door ---
 const leaves=[-1,1].map(s=>{const g=new Stone(40+s),p=new T.Group();leaf(g,s,GATE[1],GATE[2],0x5d4430);for(const y of [.3,1.6])g.rod([0,y-.12,.0],[0,y+.12,.0],.05,iron,.5,7);
  if(s>0)g.box(-.42,1.36,.07,.2,.26,.05,0x2b3338,.6);
  p.position.set(GATE[0]+s*GATE[1],0,FRONT-.3);root.add(p);const m=g.make(material,p);m.name='Leaf of the gate';return [p,s]});
 // What you see through it: the hall by candlelight, painted with light alone.
 const room=new Stone(50);{const [x,w,y]=GATE,z=FRONT-.36,d=5;
  const glow=(a,b,c,e,q)=>room.face(a,b,c,e,q,1.2,{});
  const col=(u,v)=>{const k=max(0,1-hypot((u-.5)*1.5,(v-.32)*1.3)*1.5);return tint(0x2a1408,1).lerp(tint(0xff9a3c,1),k**1.6)};
  room.sheet(10,8,(u,v)=>[x-w*1.5+3*w*u,(y+w+.6)*v,z-d],(u,v)=>col(u,v),1.5);
  room.sheet(6,6,(u,v)=>[x-w*1.5+3*w*u,.004,z-d*v],(u,v)=>tint(0xc06a2c,.16+.5*v*(1-abs(u-.5))),1.2);
  for(const s of [-1,1])room.sheet(4,4,(u,v)=>[x+s*w*1.5,(y+w+.6)*v,z-d*u],(u,v)=>tint(0x8a4a20,.1+.5*u*(1-v)),1.2,{flip:s>0});
  room.sheet(4,4,(u,v)=>[x-w*1.5+3*w*u,y+w+.55,z-d*v],()=>tint(0x3a1f10,.5),1.2,{flip:true});
  for(const [u,h,k] of [[-1.7,3.5,.5],[1.7,3.5,.5]])room.box(x+u,h/2,z-3.4,.26,h,.26,0x120a06,0);
  room.box(x,.5,z-4.3,1.7,1,.4,0x1c0e08,0);for(let i=0;i<9;i++){const u=(i-4)*.19,h=.12+.2*abs(sin(i*2.7));room.post(x+u,1,z-4.3,.022,h,0xffd08a,2.4,5);life.push([3,x+u,1.02+h,z-4.28,.09,.3])}
 }
 const roomMesh=room.make(material,root,false);roomMesh.name='Behind the gate';roomMesh.visible=false;
 // The light that falls out over the cobbles.
 const fan=new Stone(51);fan.sheet(12,12,(u,v)=>[GATE[0]+(u-.5)*(2.9+v*5.4),.021,FRONT+.05+v*7.4],(u,v)=>tint(0xff9d45,.62*(1-v)**1.5*sin(PI*u)**.8*min(1,.35+v*6)),0,{flip:true});
 const spill=new T.Mesh(fan.make(new T.MeshBasicMaterial({vertexColors:true}),null,false).geometry,new T.MeshBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false,side:T.DoubleSide,opacity:0}));spill.name='Light from the gate';spill.visible=false;spill.renderOrder=2;spill.layers.set(1);root.add(spill);

 yield;
 // --- The way in, west ---
 const gx=1.75;
 walls.at(gx,0,12.4,PI/2,()=>{
  // Local x runs north. The opening is at z 11.6.
  const top=()=>4.5,o={x:.8,w:1.7,y:1.9};walls.wall(-6.6,6.55,top,0x7a6a66,{seed:3,hole:o});
  west.at(gx,0,12.4,PI/2,()=>{west.arch(o.x,o.y,.0,o.w,o.w,.42,.62,13,ashlar,{key:.1,back:true});west.jambs(o.x,o.w,o.y,0,ashlar,.44,.14);
   west.sheet(16,2,(u,v)=>{const all=2*o.y+PI*o.w,s=u*all,a=s-o.y;if(a<0)return [o.x+o.w,s,-.5*v];if(a>PI*o.w)return [o.x-o.w,o.y-(a-PI*o.w),-.5*v];return [o.x+o.w*cos(a/o.w),o.y+o.w*sin(a/o.w),-.5*v]},ashlar,-1,{uv:(u,v)=>[v*.5,u*9],ao:(u,v)=>.9-.4*v});
   for(let x=-6.6;x<6.5;x+=.94)west.block(x+.47,4.6,-.2,.93,.24,.72,tint(ashlar,.8+west.r()*.35));
   for(const x of [-6.2,-1.55,3.15])for(let i=0;i<10;i++)west.block(x,.22+i*.44,.06,i%2?.5:.66,.42,.2,tint(ashlar,.75+west.r()*.4));
   for(const x of [-1.55,3.15]){west.block(x,4.86,-.2,.76,.3,.76,ashlar);west.ball(x,5.2,-.2,.24,ashlar,.1,10)}
   // Iron gate, both wings pushed back into the street.
   for(const s of [-1,1])west.at(o.x+s*o.w,0,-.5,s*1.9,()=>{for(let i=0;i<9;i++)west.rod([-s*i*.2,.08,0],[-s*i*.2,2.7+.2*sin(i*.35),0],.016,iron,.5,5);for(const y of [.14,1.2,2.6])west.box(-s*.8,y,0,1.66,.05,.03,iron,.5)});
  });
 });
 for(const z of [9.35,13.85])wallLamp(west,lamps,gx+.06,3.25,z,PI/2);
 // The lane beyond it, seen for a moment through the arch.
 walls.at(-9,0,11.6,PI/2,()=>west.at(-9,0,11.6,PI/2,()=>front(walls,west,11,9,3,{plain:true,rows:[1.6,4.8],cols:[-3,0,3],lit:.5,brick:0x5d5560,depth:4})));
 block(1,4,gx+.2,9.9,4.7);block(1,13.3,gx+.2,19.2,4.7);block(-1,9.8,1.4,13.4,3);
 yield;
 // --- East: a closed yard wall with stacked freight ---
 walls.at(58,0,12.4,-PI/2,()=>east.at(58,0,12.4,-PI/2,()=>front(walls,east,13,6.4,2.6,{seed:9,brick:0x6f6468,rows:[4.4],cols:[-4,4],lit:.4,door:{x:0,w:1.5,y:1.6},wood:0x37413c,depth:10})));
 block(57.6,4,60,19.2,8);
 yield;
 // --- Quay edge ---
 for(let j=0;j<84;j++){const x=-12+j*.98;if(x>62)break;curb.block(x+.49,.0,EDGE-.3,.965,.11,.66,tint(quay,.78+curb.r()*.38),.12);curb.face([x,.053,EDGE-.62],[x+.965,.053,EDGE-.62],[x+.965,.053,EDGE+.02],[x,.053,EDGE+.02],tint(quay,.85+curb.r()*.4),.16,{to:[0,1,0]});
  if(x<19||x>23)curb.block(x+.49,-.26,EDGE+.0,.96,.42,.18,tint(quay,.6+curb.r()*.35))}
 low.at(25,0,EDGE,0,()=>{low.wall(-75,65,()=>-.45,0x545d68,{base:-2.2,seed:3});for(const x of [-19.5,-10.6,3.6,18.5,28])low.moss(x-1.4,x+1.6,-.42,.05,.5)});
 for(const x of [9.4,30.4,43.6])ladder(low,x,EDGE+.14,-1.9,.12);
 for(const x of [6,15.6,25.6,38,52])low.at(x,-.55,EDGE+.12,0,()=>{low.ring(0,-.1,.03,.12,.02,rust,.5,12);low.box(0,.03,0,.12,.12,.06,rust,.4)});
 // Cart rails from the crane along the quay, with a spur into warehouse 7.
 const rails=0x3a444c;for(const z of [12.35,13.25])curb.box(27,.008,z,49.4,.016,.055,rails,.8);
 for(const s of [-1,1]){const pts=[];for(let i=0;i<=10;i++){const a=i/10*PI/2;pts.push([33+s*.45+ (3.4-s*.45)*(1-cos(a)),.008,FRONT+.4+3.1+(3.4-s*.45)*sin(a)])}for(let i=1;i<pts.length;i++){const [a,b]=[pts[i-1],pts[i]];curb.rotate((a[0]+b[0])/2,.008,(a[2]+b[2])/2,0,Math.atan2(b[0]-a[0],b[2]-a[2]),0,()=>curb.box(0,0,0,.055,.017,hypot(b[0]-a[0],b[2]-a[2])+.02,rails,.8))}curb.box(33+s*.45,.008,FRONT+1.9,.055,.017,3.2,rails,.8)}
 for(const [x,z] of [[10.4,9.6],[24.2,11.2],[43.4,10.3],[52.4,10.8]]){curb.box(x,.009,z,.9,.018,.34,0x13181a);for(let j=0;j<10;j++)curb.box(x+(j-4.5)*.088,.021,z,.036,.028,.32,iron,.7);life.push([0,x,.04,z,1,1])}
 yield;
 // --- Bollards, ropes ---
 for(const [x,z] of [[7.4,17.7],[13.6,17.7],[26.6,17.7],[34.2,17.7],[40.2,17.75],[46.3,17],[56,17.7]]){bollard(edge,x,z);block(x-.3,z-.3,x+.3,z+.3,.75);blots.push([x,z,.7])}
 slack(edge,[7.55,.5,17.75],[13.45,.5,17.75],.4,{r:.026,n:14});// Mooring lines run over the edge of the quay and down to the deck.
 for(const [x,u,v,y,z] of [[26.6,27.3,28.6,.12,20.9],[40.2,40.4,40.7,.02,20.5],[34.2,34.0,33.5,-.2,20.02]]){slack(edge,[x+.05,.4,17.95],[u,.1,EDGE+.02],.05,{r:.028,n:5});slack(edge,[u,.1,EDGE+.02],[v,y,z],.12,{r:.028,n:6})}
 yield;
 // --- Goods. Every heap keeps at least 1.6 m to the next ---
 const pile=(g,list)=>{for(const [k,x,z,y=0,s,a] of list)k==='c'?crate(g,x,y,z,s||.86,a??((x*7%5)-2)*.03):k==='b'?barrel(g,x,y,z,s||.38):sack(g,x,z,y,s||0x7c6c55,1,a||0)};
 pile(loose,[['c',3.0,7.0,0,1],['c',3.1,7.95,0,.8],['c',3.05,7.0,1,.75,.2],['b',4.1,6.8],['b',4.55,7.5],['s',3.9,7.75],['c',11.3,6.8,0,.95],['c',11.35,6.8,.95,.7,.15],['b',12.25,6.75],
  ['c',22.6,6.85,0,1],['c',23.65,6.85,0,.86],['c',23.1,6.8,1,.8,-.1],['b',24.6,6.75],['s',22.3,7.7],['s',22.85,7.75,0,0x6e6350]]);
 block(2.4,5.9,5,8.4,1.7);block(10.8,5.9,12.7,7.3,1.5);block(22,5.9,25.1,8.0,1.7);
 pile(mid,[['c',36.4,6.9,0,1.05],['c',36.4,6.85,1.05,.85,.12],['b',37.45,6.75],['b',38.25,6.75],['b',37.85,7.45],['c',39.3,6.8,0,.9],['s',38.6,7.5],['s',39.25,7.6,0,0x8f7c5c],['s',38.95,7.5,.42,0x7c6c55,.5],['c',40.2,7.3,0,.7,.3],
  ['b',30.6,6.75],['c',29.8,6.75,0,.72,.1],['b',26.0,6.8],['c',26.9,6.75,0,.6]]);
 block(35.8,5.9,40.7,8.0,1.8);block(29.3,5.9,31.0,7.2,1);block(25.6,5.9,27.3,7.2,1);
 pile(looseEast,[['b',49.6,6.8],['b',50.4,6.75],['b',50.0,7.5],['b',50.0,6.85,.94],['s',51.1,6.8],['s',51.6,7.0,0,0x9a9484],['s',51.3,6.85,.44,0x9a9484,.7],['c',56.6,7.2,0,1.1],['c',56.6,8.3,0,.95],['c',56.6,7.3,1.1,.9,.2],['b',56.7,9.3]]);
 block(49.1,5.9,52,8,1.4);block(56,5.9,57.8,9.8,2);
 // Fishwife's stall, shut for the night, with nets behind it.
 walls.at(16.6,0,7.5,0,()=>west.at(16.6,0,7.5,0,()=>stall(walls,west)));block(14.9,5.9,18.3,8.6,2.3);
 west.at(14.4,0,8.4,.3,()=>{basket(west,0,0,0,.27,.3,12);basket(west,.1,.0,-.7,.25,.28,0)});block(14.0,7.3,14.9,8.75,.4);
 net(loose,19.3,21.4,2.05,6.7,1.75,2);block(19,5.9,21.7,7.3,2);basket(west,18.95,0,8.0,.24,.26,7);
 coalHeap(looseEast,44.6,7.0,1.5,.95,.85,90,4);east.rod([45.7,.1,7.7],[45.2,1.45,6.6],.02,timber,0,6);east.rotate(45.72,.12,7.74,.5,.4,0,()=>east.box(0,0,0,.26,.3,.02,iron,.6));block(43,5.9,46.3,8.05,.9);
 // Loose freight on the water's side.
 planks(edge,10.3,16.2,.05,4,2.9);block(8.75,15.6,11.85,16.8,.45);coil(loose,8.0,16.4);
 pile(edge,[['c',29.6,16.6,0,.95],['c',30.65,16.75,0,.8,.2],['b',29.5,17.5],['c',29.9,16.6,.95,.65,.4]]);block(29,16.05,31.2,17.95,1.4);
 edge.at(36.9,0,16.6,.4,()=>winch(edge));block(36.1,15.9,37.7,17.3,1);coil(looseEast,38.2,17.5);
 pile(edge,[['b',16.6,16.7],['b',17.4,16.9],['c',16.7,17.7,0,.78]]);block(16.1,16.2,17.9,18.15,.95);trough(loose,17.45,.0,17.65,1.5,10);
 looseEast.rotate(48.0,.05,6.45,-.24,.1,.1,()=>anchor(looseEast,1.05));block(47.3,5.9,48.7,6.75,1.6);
 bucket(looseEast,44.2,17.6);coil(looseEast,55.0,16.3);broom(loose,13.3,6.4,6.1);

 yield;
 // --- Crane ---
 walls.at(52.5,0,15.2,-.62,()=>east.at(52.5,0,15.2,-.62,()=>crane(walls,east)));block(50.6,13.4,54.4,17.0,4);
 const load=new T.Group(),hook=new Stone(60);tackle(hook,5.0);load.position.set(52.5+6.4*sin(-.62),9.15,15.2+6.4*cos(-.62));root.add(load);hook.make(material,load,false).name='Hook of the crane';
 yield;
 // --- Lamps on the quay ---
 for(const [g,x,z] of [[west,11.9,17.75],[mid,24.7,16.4],[mid,38.9,10.2],[east,48.6,11.2]].filter(([,x])=>x!==38.9)){lamp(g,lamps,x,z);block(x-.26,z-.26,x+.26,z+.26,3.9);blots.push([x,z,.97],[x,z,.536])}
 wallLamp(mid,lamps,30.95,3.35,FRONT+.12,0);wallLamp(west,lamps,20.4,3.3,FRONT+.1,0);wallLamp(east,lamps,54.6,3.3,FRONT+.1,0);wallLamp(west,lamps,7.9,3.3,FRONT+.1,0);
 {const x=40.2,z=8.0;mid.rod([x,3.2,z],[x,3.0,z],.012,iron,.5,4);mid.lantern(x,3.02,z,.95);lamps.push([x,2.72,z,3.4])}
 yield;
 // --- Piers ---
 const slats=[walls,pierA,pierB];walls.at(21,0,EDGE-.1,0,()=>pierA.at(21,0,EDGE-.1,0,()=>jetty(walls,pierA,4,8.7,WATER)));walls.at(47,0,EDGE-.1,0,()=>pierB.at(47,0,EDGE-.1,0,()=>jetty(walls,pierB,4,6.3,WATER)));
 for(const [x0,x1,z1] of [[19,23,27.4],[45,49,25]]){block(x0-.45,EDGE-.15,x0,z1+.3,.4);block(x1,EDGE-.15,x1+.45,z1+.3,.4);block(x0,z1-.05,x1,z1+.4,.4)}
 const shades=blocks.slice();
 for(const [a,b] of [[-2,18.6],[23.4,44.6],[49.4,62]])block(a,EDGE-.2,b,30,.1);
 // A lantern on a pole at each end.
 for(const [g,x,z,e] of [[pierA,22.75,20.2,1.5],[pierB,45.3,24.6,2]]){g.rod([x,-.1,z],[x,2.5,z],.05,timber,0,7);g.rod([x,2.4,z],[x-(x>30?-.42:.42),2.46,z],.022,iron,.6,5);const u=x-(x>30?-.4:.4);g.lantern(u,2.44,z,.85);lamps.push([u,2.15,z,e]);block(x-.1,z-.1,x+.1,z+.1,2.2)}
 pile(pierB,[['b',48.4,24.3],['c',48.35,23.3,0,.8]]);block(47.9,22.8,49,24.8,1);coil(pierB,45.7,20.1);pierB.at(48.5,0,21.2,.2,()=>basket(pierB,0,0,0,.26,.3,9));
 yield;
 // --- Boats, each rocks on its own ---
 const afloat=(x,z,turn,fn)=>{const a=new Stone(70+floor(x)),b=new Stone(71),p=new T.Group();fn(a,b);p.position.set(x,WATER,z);p.rotation.y=turn;root.add(p);a.make(material,p).name='Hull';const m=b.make(material,p,false);if(m)m.name='On deck';return p};
 const lighter=afloat(34.6,21.7,0,(a,b)=>{barge(a,b,14.4,3.5);b.rod([-5.6,1.2,0],[-5.6,2.6,0],.035,timber,0,6);b.lantern(-5.6,2.7,0,.8)});
 lamps.push([29,1.25,21.7,2.2],[38.7,.55,23.1,1.6]);life.push([0,39.9,1.75,21.9,1.3,1.6]);
 const dinghy=afloat(16.7,21.4,1.35,a=>rowboat(a)),second=afloat(51.2,21.8,1.8,a=>rowboat(a,4,1.4));
 slack(pierA,[18.95,.2,21],[17.0,-.6,19.4],.2,{n:6});
 // Old piles in the water, further out.
 for(let i=0;i<9;i++)low.turn(3+i*1.5,-2.4,24.6+sin(i*2.1)*.12,[[0,.17],[2.9+.4*abs(sin(i*5)),.14],[2.93+.4*abs(sin(i*5)),0]],wet,-2,8);beam(low,[3,-.5,24.5],[15,-.45,24.5],.12,.2,wet);
 skyline(town,lights,smoke);
 yield;
 // --- Meshes ---
 for(const [g,shadow,name] of [[walls,true,'Walls, crane, piers'],[west,false,'Docks west'],[mid,false,'Docks middle'],[east,false,'Docks east'],[edge,true,'Quay'],[low,false,'Quay wall'],[loose,false,'Loose things west'],[looseEast,false,'Loose things east'],[curb,false,'Coping and rails'],[pierA,false,'Pier A'],[pierB,false,'Pier B'],[town,false,'City']]){const m=g.make(material,root,shadow);m.name=name;if(g===loose||g===looseEast||g===curb||g===low)m.layers.set(1)}
 const far=lights.make(new T.MeshBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false,side:T.DoubleSide}),root,false);far.name='Lights of the city';far.renderOrder=2;
 hangSigns(root);
 const scurry=rat(root,material,23,30,6.15),puss=cat(root,material,29.9,1.6,16.6,2.5,0x6b6d74,{bib:0xb9bab8,tabby:.6});
 for(const [x,y,z] of [[36.6,3.2,8.1],[37.8,3.2,8.1],[39.1,3.2,8.1],[31.6,4.0,6.3],[8.3,2.9,6.3],[50.9,-.2,20.1],[24.9,2.9,6.3]])life.push([1,x,y,z,.02]);
 for(const [x,y,z,e] of lamps)if(y>2.5&&e>4)life.push([2,x,y,z]);
 const alive=quietLife(root,life,material.userData.noise),drift=vapour(root,smoke,material.userData.noise);
 let open=0;const door=k=>{open=k;for(const [p,s] of leaves)p.rotation.y=s*k*1.75;roomMesh.visible=spill.visible=k>.01};door(0);
 return {root,blocks,shades,lamps,blots,door,
  grounds:[['stone',[[-26,-2,96,EDGE-.55]]],['water',[[-70,EDGE,130,112,WATER]]]],span:[0,6,62,42],
  fumes:(i,r)=>[r()*84-12,-.55+r()*.9,i%4?21+r()*30:7+r()*11],
  mood:{fog:0x1f2b4b,low:0x2b4566,east:0x6b5a58,density:.0135,air:[.42,.13,.34,.5],sun:0x9db8f4,sunlight:1.7,hemi:[0x7690d6,0x2e2c3c,1.12],env:.46,lamps:2.9,up:3.1,lamp:1.25,exposure:1.3,axis:[0,0,1],moon:[.2,.42,.88],from:[8,24,26],ember:[.3,.2,.17]},
  update(dt,t){
   material.userData.clock.value=t;alive(t);drift(t);scurry(t);puss(dt,t,this.visitor);
   lighter.position.y=WATER+sin(t*.8)*.03;lighter.rotation.x=sin(t*.63)*.008;for(const [b,k] of [[dinghy,1.3],[second,1.1]]){b.position.y=WATER+.02+sin(t*k)*.045;b.rotation.x=sin(t*k*.8+1)*.03}
   load.rotation.z=sin(t*.55)*.022;load.rotation.x=sin(t*.43+1)*.017;if(open)spill.material.opacity=open*(.93+.05*sin(t*7.3)+.04*sin(t*11.9));
  }};
});
// Across the water: a low bridge on arches with its lamps, and the old town with
// dome, spires and chimneys against the sky.
function skyline(g,lights,smoke){
 const r=rnd(1207),c=0x2f3a52;
 const Z=58,Y0=WATER,deck=3.4;
 for(let i=-3;i<10;i++){
  const x=-6+i*11;
  g.at(x,0,Z,PI,()=>{g.sheet(12,2,(u,v)=>{const X=-4.6+9.2*u,y=Y0+3.2*sqrt(max(0,1-(X/4.6)**2));return [X,y+(deck-y)*v,0]},0x6d7a98,-1,{uv:(u,v,p)=>[p[0]*.6,p[1]*.6]});for(const s of [-1,1])g.box(s*5.05,Y0+2.2,.1,.95,4.6,.5,0x7784a4,.05);g.box(0,deck,.06,11,.34,.4,0x8290b2,.05);for(let j=0;j<16;j++)g.box(-5.1+j*.68,deck+.62,.0,.08,.9,.1,0x67749a);g.box(0,deck+1.1,.0,11,.14,.22,0x8290b2);
   g.sheet(10,1,(u,v)=>{const a=PI*u;return [4.6*cos(a),Y0+3.2*sin(a),-4*v]},0x1c2436,.05)});
  if(i%2===0){g.post(x+5.05,deck+1.1,Z-.1,.09,2.3,0x232c3c,.2,6);g.turn(x+5.05,deck+3.35,Z-.1,[[0,.12],[.45,.24],[.55,.3],[.75,0]],0xffb860,3,6);spark(lights,x+5.05,deck+3.65,Z-.6,2.6,0xb8702c)}
 }
 const window=(x,y,z,w,h)=>{g.face([x-w,y-h,z],[x+w,y-h,z],[x+w,y+h,z],[x-w,y+h,z],0xd07a30,1.5,{to:[0,0,-1]});if(r()<.3)spark(lights,x,y,z-.3,1.5,0x5a3214)};
 const house=(x,z,w,h,p,col)=>{
  g.box(x,h/2-1,z,w,h+2,7,col);g.face([x-w/2-.2,h,z-3.6],[x+w/2+.2,h,z-3.6],[x+w/2-.6,h+p,z],[x-w/2+.6,h+p,z],tint(col,.72),.1,{to:[0,.7,-1]});
  for(let k=0;k<1+(w>8);k++){const u=x+(r()-.5)*w*.7;g.box(u,h+p*.7,z-.6,1.1,p*1.2+1.2,1,tint(col,.9));for(const q of [-.3,.3])g.post(u+q,h+p*1.3+.5,z-.6,.14,.7,tint(col,.7),0,5)}
  if(r()<.5){const u=x+(r()-.5)*w*.5;g.box(u,h+.7,z-3,1.7,1.7,2,tint(col,.95));g.face([u-1,h+1.5,z-4.05],[u+1,h+1.5,z-4.05],[u,h+2.8,z-4.05],[u,h+2.8,z-4.05],tint(col,.8),.1,{to:[0,0,-1]})}
  for(let i=0;i<w/2;i++)for(let y=1.5;y<h-1;y+=2.7)if(r()<.17)window(x-w/2+1+i*2,y,z-3.56,.34,.55);
 };
 for(let x=-66;x<130;){const w=6+r()*6;house(x+w/2,72+r()*3,w,6+r()*4.5,2+r()*2.4,tint(c,1.5));x+=w+r()*1.4}
 for(let x=-70;x<136;){const w=7+r()*8;house(x+w/2,86+r()*5,w,10+r()*7,2.4+r()*3,tint(c,1.5));x+=w+r()*2}
 // Haze over the basin sets the bridge off from the town, and the town from the sky.
 for(const [z,h,k] of [[63,11,1],[80,19,.7]])lights.sheet(16,6,(u,v)=>[-100+260*u,WATER+h*v,z],(u,v)=>tint(0x3a5f8c,.42*k*(1-v)**1.4*(1-abs(u*2-1)**3)),0);
 // The dome, a little to the left of the moon.
 {const x=45,z=100,k=tint(c,1.5);g.box(x,9,z,22,20,16,k);for(const s of [-1,1]){g.box(x+s*9,20,z-4,3.4,6,3.4,k);g.turn(x+s*9,23,z-4,[[0,2],[1.6,1.5],[2.6,.4],[5,.02]],k,.1,8)}
  g.post(x,19,z,7.2,6.2,tint(k,1.1),.05,22);for(let i=0;i<18;i++)g.post(x+7.3*sin(i*TAU/18),19,z+7.3*cos(i*TAU/18),.36,6,tint(k,1.35),0,5);for(let i=-3;i<4;i++)window(x+i*1.9,21.6,z-7.6+abs(i)*.35,.3,.95);
  g.turn(x,25.2,z,[[0,7.8],[.6,7.8],[.8,7.1],[3.2,6.5],[5.4,5],[7,2.9],[7.6,1.5],[7.8,1.3],[10.6,1.2],[10.9,1.6],[12.4,.5],[15.4,.04]],tint(k,1.05),.2,22);for(let i=0;i<14;i++){const a=i*TAU/14;let p=null;for(const [y,q] of [[26,7.15],[28.4,6.55],[30.6,5.05],[32.2,2.95]]){const b=[x+q*sin(a),y,z+q*cos(a)];if(p)g.rod(p,b,.13,tint(k,1.4),.1,4);p=b}}}
 for(const [x,z,h] of [[14,84,25],[72,86,29],[-22,88,24]]){g.box(x,h/2-2,z,4.4,h,4.4,tint(c,.95));g.turn(x,h-2,z,[[0,3.3],[.5,3.3],[.6,2.6],[8,.05]],tint(c,.8),.1,4,PI/4);for(const s of [-1,1])for(const q of [-1,1])g.turn(x+s*1.9,h-2,z+q*1.9,[[0,.5],[2.6,.03]],tint(c,.9),0,5)}
 for(const [x,z,h] of [[-34,78,27],[-28,79,23],[26,89,31],[30.4,90,28],[82,78,30],[88,80,26],[108,84,30],[2,90,28]]){g.post(x,0,z,1.35,h,tint(c,.85),0,10,.95);g.post(x,h-.8,z,1.25,.8,tint(c,.7),0,10);smoke.push([0,x,h,z,2.3,12+r()*5,.5,7])}
 // Masts of lighters lying along the far quay.
 g.box(30,-.7,63,220,1.3,1,tint(c,.8));for(let i=0;i<5;i++){const x=-8+i*17+r()*7,z=54-r()*4,h=5+r()*3,k=0x1c2434;g.rod([x,-1,z],[x,h,z],.09,k,0,5);g.rod([x,h*.8,z],[x+2.4,1.0,z],.05,k,0,4);for(const s of [-1,1])g.sheet(8,2,(u,v)=>{const a=u*2-1;return [x+.6+a*3.4,WATER-.1+(1+.35*a*a)*v,z+s*(1-a*a)**.5*(.7+.3*v)]},k,.1,{flip:s<0});g.box(x+1.9,.15,z,1.5,.9,1,k)}
}
