import * as T from 'three';
import {Carve,PI,TAU,rnd,tint,color} from './carve.js';
import {Stone} from './crypt-craft.js';
import {iron,brass,lamp,wallLamp,crate,barrel,sign,hangSigns} from './iron.js';
import {quietLife,sack,coil,bucket,broom} from './life.js';
import {cat} from './cat.js';
import {smooth,blend,waves,vapour} from './ebba-craft.js';
import {front,boards,beam,coalHeap,planks,timber,wet,slate,ashlar} from './docks-craft.js';
import {heath,blade,city,additive,plain,small} from './hill-craft.js';
import {track,wagon,engine,drivers,coupling,tender,carriage,mast,arm,waterCrane,pole,wires,plume,DRIVE,RD} from './train-craft.js';
import {inStages} from './stages.js';
const {sin,cos,abs,max,min,floor}=Math;
// The goods yard of case 9, at dusk in the rain: two lines behind a low platform, a siding with
// coal wagons in the cobbles, and the night train that comes in from the east. train-craft.js
// holds everything on rails.
const EDGE=8.4,LOW=-.62,TOP=-.3,NEAR=6.6,FAR=3.4,SIDING=12,DOOR=15;
const soft=waves(505),rough=waves(33);
// Where the cobbles lie open: along the platform, round the siding and on the way to the gate.
const open=(x,z)=>max(smooth(10.9,10.1,z),.72*smooth(1.7,1.1,abs(z-SIDING)),.75*smooth(1.6,.7,abs(z-16.2+1.2*sin(x*.3))),.8*smooth(2.2,.8,Math.hypot(x-5.2,(z-18)*.8)));
function cinders(g){
 const nx=66,nz=22,b=g.pos.length/3;for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=1.5+35*i/nx,z=9.9+10.4*j/nz,m=rough(x*.7,z*.7),n=soft(x*.2,z*.2),edge=smooth(.4,2.2,20-z);g.vertex(x,.012+.03*m*(1-open(x,z)),z,0,1,0,blend(0x5d6340,0x77683f,n).multiplyScalar(.6+.5*m),-min(.98,open(x,z)+.1*m),max(0,.62*smooth(.5,.8,n)+.5*(1-edge)-.25*m),.55*smooth(.4,.75,soft(x*.31+9,z*.31)))}
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=b+j*(nx+1)+i;g.indices.push(a,a+nx+1,a+nx+2,a,a+nx+2,a+1)}
 // The bed of the lines, ballast heaped under the sleepers.
 const c=g.pos.length/3,ZS=[EDGE,8.0,7.7,7.3,5.9,5.5,5,4.6,4.1,2.7,2.2,1.6,.4,-1.2,-3.4],mx=90;for(const z of ZS)for(let i=0;i<=mx;i++){const x=-40+150*i/mx,d=min(abs(z-NEAR),abs(z-FAR)),m=rough(x*.9,z*.9);g.vertex(x,LOW+.2*smooth(1.7,1.0,d)+.05*m,z,0,1,0,color(0x8a8578).clone().multiplyScalar(.7+.5*m),2,0,.2*(z<1.6))}
 for(let j=1;j<ZS.length;j++)for(let i=0;i<mx;i++){const a=c+(j-1)*(mx+1)+i;g.indices.push(a,a+1,a+mx+2,a,a+mx+2,a+mx+1)}
}
export const buildGoodsYard=inStages(function*(material){
 const root=new T.Group(),blocks=[],lamps=[],life=[],smoke=[],blots=[],r=rnd(711),earth=yield*heath(material),block=(...a)=>blocks.push(a);
 const soil=new Carve(),lines=new Stone(3),walls=new Stone(5),trim=new Stone(7),south=new Stone(9),coal=new Stone(11),posts=new Stone(13),wood=new Stone(15),things=new Stone(17),far=new Stone(19),town=new Stone(21);
 cinders(soil);
 yield;
 // --- Platform edge, lines, siding -------------------------------------------
 for(let i=0;i<58;i++){const x=-22+i*1.4;trim.block(x,-.1,EDGE+.2,1.38,.24,.62,tint(ashlar,.7+trim.r()*.35),.09)}trim.at(0,0,EDGE,PI,()=>{});walls.sheet(1,1,(u,v)=>[70-100*u,LOW+(-LOW-.1)*v,EDGE-.05],0x5c5a58,-1,{uv:(u,v)=>[u*95,v*.5]});for(let x=-20;x<58;x+=.7)trim.box(x,.022,EDGE+.42,.34,.008,.1,0xa8a596,.05);
 track(lines,-40,100,NEAR,TOP,{seed:2});track(lines,-40,100,FAR,TOP,{seed:5});track(lines,3.6,34,SIDING,.012,{sunk:true});
 // Buffer stop of the siding.
 for(const s of [-1,1]){beam(coal,[33.6,0,SIDING+s*.76],[33.6,1.35,SIDING+s*.76],.24,.24,wet);beam(coal,[34.9,0,SIDING+s*.76],[33.6,1.1,SIDING+s*.76],.18,.18,wet)}coal.box(33.45,1.1,SIDING,.26,.38,2.5,0x6d2a24,.2);block(33.2,10.7,35.2,13.3,1.5);
 for(const [x,k,c] of [[8.7,1,0x4e3d33],[21.3,.8,0x3f4a4c]]){coal.at(x,0,SIDING,0,()=>wagon(coal,7.4,{seed:x|0,load:k,c}));walls.box(x,1.6,SIDING,6.6,1.25,2.12,tint(c,.8),-2);block(x-3.75,10.75,x+3.75,13.25,2.8);blots.push([x-2,12,1.9],[x+2,12,1.9])}
 for(const [x,c] of [[-6,0x4e3d33],[1.9,0x3a3f44],[24.6,0x54412f],[32.5,0x3f4a4c]])far.at(x,TOP,FAR,0,()=>wagon(far,7.4,{seed:x+20|0,load:.9,c,mark:false}));
 yield;
 // --- Behind the lines: sheds, poles, a pit head, chimneys ----------------------
 for(const [x,w,h,p,o] of [[2,12,5.4,2.6,{rows:[1.6],cols:[-3.6,0,3.6],lit:.4,brick:0x6a5a56}],[16,13,6.6,2.9,{rows:[1.4,4],cols:[-4.4,-1.5,1.5,4.4],lit:.35,brick:0x5e5659}],[30,12.5,5.2,2.7,{rows:[1.4],cols:[-4,-1.3,1.3,4],lit:.5,brick:0x6d5b52}],[43.5,12,7,3,{rows:[1.5,4.2],cols:[-3.6,0,3.6],lit:.35,brick:0x58545c}],[-12,13,7,3,{rows:[1.5,4.2],cols:[-4,0,4],lit:.35,brick:0x58545c}]])walls.at(x,LOW,-3.4-(x*7%3),0,()=>trim.at(x,LOW,-3.4-(x*7%3),0,()=>front(walls,trim,w,h,p,{plain:true,depth:9,seed:x+40,...o})));
 // A loading roof on iron posts along the sheds.
 for(let x=-4;x<37;x+=4.1){trim.rod([x,LOW,-.4],[x,3.1,-.4],.07,iron,.5,7);beam(trim,[x,3.4,-3.6],[x,3.1,-.2],.1,.12)}for(let i=0;i<41;i++)walls.rotate(-3.5+i,3.42,-1.9,.09,0,0,()=>walls.box(0,(i%2)*.015,0,.99,.04,3.6,tint(0x3c434a,.7+walls.r()*.6),.2));for(const x of [4.2,16.5,28.8]){trim.rod([x,3.2,-.5],[x,2.9,-.5],.02,iron,.5,4);trim.turn(x,2.6,-.5,[[0,.08],[.2,.12]],0xffb65c,3.2,7);trim.turn(x,2.8,-.5,[[0,.34],[.14,.1],[.2,0]],0x2a3438,.5,10);lamps.push([x,2.55,-.5,3.2])}
 const xs=[-24,-10,4,18,32,46,60];for(const x of xs)pole(trim,x,1.0,7.4,LOW);wires(trim,xs,1.0,7.4,LOW);
 for(const [x,z,h] of [[10,-15,19],[23.4,-17,23],[37,-15,17],[-6,-19,21],[52,-14,20]]){town.turn(x,LOW,z,[[0,1.3],[h*.9,.85],[h*.9,1.0],[h,.98],[h,.6]],0x26324a,1.12,10);smoke.push([0,x,h-.6,z,2.3,11,.6,7])}
 town.at(29.4,0,-27,.3,()=>{const c=0x24304a,b=(a,e,w=.35)=>town.rod(a,e,w,c,1.12,4);for(const s of [-1,1]){b([-2.4,0,s*1.6],[-1,17,s*1]);b([2.4,0,s*1.6],[1,17,s*1]);b([7,0,s*1.6],[.6,15,s*1])}for(const y of [4,8,12])b([-2,y,1.6],[2,y,1.6],.2);town.ring(0,18.4,0,2.3,.2,c,1.12,18);for(let i=0;i<4;i++)b([2.3*cos(i*PI/4),18.4+2.3*sin(i*PI/4),0],[-2.3*cos(i*PI/4),18.4-2.3*sin(i*PI/4),0],.1);town.box(9,3,0,10,6,6,c,1.12);for(let i=0;i<4;i++)town.box(6+i*2,3.4,3.05,.6,1,.05,0xc47a34,1.5)});
 city(town,{mid:[18,30],from:-1.05,to:1.05,base:-3,smoke,hue:0x3c4666,sights:false});
 yield;
 // --- Fence in the south, gate, houses behind ----------------------------------------
 {const g=wood;g.at(0,0,19.62,PI,()=>{const pale=(a,b)=>{for(let x=a;x<b-.02;x+=.235){const h=2.12+(g.r()-.5)*.09,q=min(.225,b-x),plainly=-x>20.7&&-x<23.3;g.box(x+q/2,h/2,(plainly?0:(g.r()-.5)*.02),q,h,.035,tint(0x5c4a3a,plainly?.95+g.r()*.15:.62+g.r()*.55),-2)}for(const y of [.4,1.75])g.box((a+b)/2,y,-.06,b-a,.12,.07,tint(timber,.7),-2)};pale(-36,-6.5);pale(-3.9,-1.6);for(let x=-36;x<-6;x+=2.3)g.box(x,1.1,-.12,.14,2.3,.14,tint(timber,.8),-2);
   for(const x of [-6.5,-3.9]){g.box(x,1.35,0,.24,2.7,.24,wet,-2);g.box(x,2.74,0,.34,.08,.34,iron,.3)}g.box(-5.2,2.55,0,2.9,.2,.16,wet,-2);
   // One leaf of the gate stands open to the street.
   for(const [x,s,a] of [[-6.38,1,-.06],[-4.02,-1,.9]])g.at(x,0,-.02,a,()=>{for(let i=0;i<5;i++)g.box(s*(.12+i*.225),1.12,0,.215,2.0,.035,tint(0x4d4a40,.75+g.r()*.45),-2);for(const y of [.4,1.8])g.box(s*.57,y,.03,1.1,.12,.03,iron,.4);g.rotate(s*.57,1.1,.03,0,0,s*.88,()=>g.box(0,0,0,.1,1.7,.03,tint(timber,.7),-2))})});
  block(-2,19.35,4.0,21,2.2);block(6.4,19.35,38,21,2.2);block(3.9,19.55,6.5,21,2.2);
  for(const x of [1.7,36.1]){g.at(x,0,0,x<9?PI/2:-PI/2,()=>{const d=x<9?-1:1;for(let i=0;i<40;i++){const z=d*(10.4+i*.235),h=2.1+(g.r()-.5)*.12;if(i%17===9)continue;g.box(z,h/2,0,.22,h,.035,tint(0x54453a,.6+g.r()*.55),-2)}g.box(d*15,1.7,-.05,9.4,.12,.07,tint(timber,.7),-2);g.box(d*15,.4,-.05,9.4,.12,.07,tint(timber,.7),-2)})}block(0,10.2,1.95,20,2);block(35.8,10.2,38,20,2);}
 for(const [x,w,h,c] of [[-4,9,6.6,0x5f5560],[5.6,9,7.6,0x66585a],[15,9,6.4,0x57555f],[24.6,9.4,7.8,0x6a5a58],[34.4,9,6.8,0x5b5560],[43.6,9,7.6,0x57555f]])walls.at(x,0,26.5,PI,()=>south.at(x,0,26.5,PI,()=>{front(walls,south,w,h,2.8,{plain:true,rows:[1.2,4.2],cols:[-3,-1,1,3],lit:.42,brick:c,depth:6,seed:x+70|0});for(const u of [-w*.3,w*.26]){south.box(u,h+1.8,-3,.9,2.4,.9,tint(c,.9),-1);for(const q of [-.2,.2])south.post(u+q,h+3,-3,.12,.6,0x6a4a3c,0,6)}}));
 yield;
 // --- The shed with its lamp ----------------------------------------------------------
 walls.at(31.4,0,15.0,PI,()=>trim.at(31.4,0,15.0,PI,()=>{const g=trim;boards(g,-2.3,2.3,0,2.7,0,0x54463c,{w:.24,d:.05});for(const s of [-1,1])g.at(s*2.3,0,-1.9,s*PI/2,()=>boards(g,-1.9,1.9,0,2.7,0,0x4c4038,{w:.24,d:.05}));for(const s of [-1,1])walls.face([s*2.6,2.62,.45],[0,3.75,.45],[0,3.75,-4.1],[s*2.6,2.62,-4.1],slate,.2,{to:[s*.4,1,0]});g.face([-2.3,2.7,.02],[2.3,2.7,.02],[0,3.7,.02],[0,3.7,.02],0x4c4038,-2,{to:[0,0,1]});for(const s of [-1,1])g.rotate(s*1.3,3.2,.46,0,0,-s*.41,()=>g.box(0,0,0,2.85,.16,.05,0x3a4648,-2));
  g.box(1.1,1.05,.05,1.0,2.1,.05,0x35494a,-2);g.ball(.75,1.05,.1,.04,brass,.8,6);g.box(-.9,1.6,.03,1.3,1.0,.06,0x241d18,-2);g.pane(-.9,1.6,.07,1.16,.86,9,tint(0xffd9a8,1.3));for(const u of [-.9])g.box(u,1.6,.08,.04,.86,.02,0x241d18);g.box(-.9,1.6,.08,1.16,.04,.02,0x241d18);g.box(-.9,1.07,.12,1.5,.07,.2,timber,-2);g.post(-1.6,3.0,-2.6,.1,1.7,0x2b3236,.4,8);g.turn(-1.6,4.65,-2.6,[[0,.16],[.12,.03]],0x2b3236,.4,8)}));
 wallLamp(trim,lamps,31.4,2.55,14.97,PI);sign(root,'GÜTERBAHNHOF  ·  WEIGH HOUSE',31.4,3.0,14.93,2.4,.3,PI,'','#22302f');smoke.push([0,33,4.7,17.6,.7,6,.6,3]);block(28.9,14.85,36,19.4,3);
 yield;
 // --- Lamps, signals, water crane ------------------------------------------------------
 for(const [x,z] of [[10.9,9.35],[20.4,9.35],[30.2,9.35],[12.4,18.4],[20.3,17.1]]){lamp(posts,lamps,x,z);block(x-.26,z-.26,x+.26,z+.26,3.9);blots.push([x,z,.97],[x,z,.536])}
 const MAST=[7.6,8.85],high=5.6;things.at(MAST[0],0,MAST[1],PI,()=>mast(things,high));block(MAST[0]-.3,MAST[1]-.3,MAST[0]+.4,MAST[1]+.3,4);far.at(39,LOW,5,PI,()=>mast(far,7));far.at(39,LOW+6.4,5,PI,()=>arm(far));far.ball(39,LOW+6.38,5.2,.1,0xff4a30,3,7);
 things.at(26.2,0,9.1,0,()=>waterCrane(things));block(25.85,8.75,26.55,9.45,3.6);blots.push([26.2,9.1,.8]);life.push([1,26.2,1.7,6.95,LOW]);
 yield;
 // --- Coal, crates, forgotten things -------------------------------------------------------
 coalHeap(coal,26.2,16.9,2.0,1.6,1.35,110,3);block(24.5,15.5,27.9,18.3,1.2);coalHeap(coal,18.4,18.3,1.5,.85,.8,60,5);block(17.2,17.6,19.6,19.3,.7);coalHeap(coal,9.6,14.2,1.1,.6,.35,34,8);for(let i=0;i<90;i++){const x=4+r()*30,z=14+r()*5;coal.rotate(x,.02,z,r()*3,r()*3,0,()=>coal.box(0,0,0,.06+r()*.05,.05,.06,0x171b20,.7))}
 // A shovel in the heap and a barrow beside it.
 things.rotate(24.7,.55,16.0,.3,0,.35,()=>{things.rod([0,-.2,0],[0,1.0,0],.02,timber,.1,5);things.box(0,-.4,0,.26,.42,.02,iron,.6);things.box(0,1.0,0,.16,.03,.03,timber)});things.at(23.2,0,17.4,.7,()=>{things.box(0,.5,0,.95,.08,.62,wet,-2);for(const s of [-1,1]){things.rotate(0,.66,s*.33,s*.25,0,0,()=>things.box(0,0,0,.95,.3,.035,timber,-2));things.rod([-1.1,.52,s*.28],[.75,.36,s*.1],.025,timber,.1,5);things.rod([-.35,.46,s*.26],[-.4,0,s*.28],.025,timber,.1,5)}things.rotate(.82,.24,0,0,0,0,()=>things.ring(0,0,0,.22,.03,iron,.6,14))});block(22.4,16.9,24.0,17.9,.7);
 // The crate with the ticket, at (15.2, 13.2), comes with the clue.
 for(const [k,x,z,y=0,s] of [['c',28.2,10.6,0,.9],['c',29.1,10.5,0,.8],['c',28.5,10.6,.9,.7],['b',3.0,11.6],['b',3.1,12.5],['c',3.0,13.6,0,.9],['s',3.3,14.5],['c',12.9,18.9,0,.8],['c',28.2,18.8,0,.8],['b',27.4,18.9]])k==='c'?crate(things,x,y,z,s,((x*7|0)%5-2)*.05):k==='b'?barrel(things,x,y,z):sack(things,x,z,y,0x7c6c55);block(27.7,10.0,29.6,11.1,1.6);block(2,11.1,3.6,15,1);block(12.5,18.5,13.4,19.4,.8);block(27,18.4,28.7,19.4,.9);
 // Luggage barrow and trunks for the night train.
 things.at(18.0,0,9.25,.0,()=>{things.box(0,.42,0,1.9,.07,.8,timber,-2);for(const s of [-1,1]){for(const x of [-.6,.6])things.rotate(x,.2,s*.36,0,0,0,()=>things.ring(0,0,0,.19,.03,iron,.6,12));things.rod([.95,.44,s*.3],[1.25,1.05,s*.3],.022,iron,.6,5)}things.rod([1.25,1.05,-.3],[1.25,1.05,.3],.022,iron,.6,5);for(const [x,y,w,h,d,c] of [[-.45,.46,.8,.42,.55,0x5a3a26],[.4,.46,.62,.3,.5,0x3d4a44],[.38,.76,.5,.2,.42,0x6a5236]]){things.box(x,y+h/2,0,w,h,d,c,.15);for(const o of [-.32,.32]){things.box(x+o*w,y+h/2,0,.05,h+.02,d+.02,0x2a1c14,.2)}things.box(x,y+h*.6,d/2+.01,.08,.06,.02,brass,.8)}});block(17.0,8.9,19.3,9.65,1);blots.push([18,9.25,1.1,.6]);
 planks(things,33,10.0,.02,3,2.6);block(31.6,9.5,34.4,10.5,.5);coil(things,29.0,12.0);bucket(things,26.9,9.7);
 for(const [x,z] of [[7.4,16.9],[17,15.1],[24.4,10.2]]){things.box(x,.012,z,.8,.018,.34,0x13181a);for(let j=0;j<9;j++)things.box(x+(j-4)*.086,.022,z,.034,.02,.32,iron,.7)}
 // Weeds along the fence, the siding and between the sleepers.
 {const c=[0x6d7040,0x8a7a44,0x4f5c3a,0x77683f],tuft=(x,y,z,h,n)=>{for(let i=0;i<n;i++)blade(soil,x+(r()-.5)*.18,y,z+(r()-.5)*.18,h*(.5+r()*.7),r,tint(c[floor(r()*4)],.4+r()*.6),.7)};for(let i=0;i<420;i++){const x=2.1+r()*33.6;if(x>4&&x<6.4)continue;tuft(x,0,19.45-r()*r()*.8,.16+.3*r(),5)}for(let i=0;i<300;i++){const x=2.2+r()*33,z=10.4+r()*8.8;if(open(x,z)>.35)continue;tuft(x,.01,z,.1+.2*r(),5)}for(let i=0;i<240;i++)tuft(-8+r()*52,LOW+.12,[5,1.9,8.1][i%3]+(r()-.5)*.6,.14+.24*r(),4)}
 yield;
 // --- The night train ---------------------------------------------------------------------------
 const train=new T.Group();train.position.set(DOOR,TOP,NEAR);root.add(train);
 const put=(g,mat,parent,shadow,name,mirrored)=>{const m=g.make(mat,parent,shadow);if(m){m.name=name;if(!mirrored)m.layers.set(1)}return m};
 // Everything is placed along the rails from the first door: engine to the west of it.
 const LEN=11.4,first=LEN/2-.97,nose=new Stone(31),shiny=new Stone(33),coach=new Stone(35),rich=new Stone(37),wheel=new Stone(39),rod=new Stone(41),EX=-1.55-4.9-2.6;
 nose.at(EX,0,0,PI,()=>shiny.at(EX,0,0,PI,()=>engine(nose,shiny)));nose.at(-1.5-2.35,0,0,PI,()=>shiny.at(-1.5-2.35,0,0,PI,()=>tender(nose,shiny)));carriage(coach,rich,LEN);drivers(wheel);coupling(rod);
 put(small(nose),material,train,false,'Engine and tender',true);put(small(shiny),material,train,false,'Brass of the engine');
 const body=put(small(coach),material,train,false,'Carriage 1',false),fine=put(small(rich),material,train,false,'Carriage 1, windows and gold',true);body.position.x=fine.position.x=first;
 for(let i=1;i<4;i++)for(const m of [body,fine]){const c=new T.Mesh(m.geometry,m.material);c.name=m.name.replace('1',i+1);c.layers.mask=m.layers.mask;c.receiveShadow=true;c.position.x=first+i*(LEN+.02);if(i>1)c.layers.set(1);train.add(c)}
 const wheels=[],w0=put(small(wheel),material,train,false,'Driving wheels'),rods=put(rod,material,train,false,'Coupling rod');for(const [i,x] of DRIVE.entries()){const m=i?new T.Mesh(w0.geometry,w0.material):w0;if(i){m.name='Driving wheels '+(i+1);m.layers.set(1);m.receiveShadow=true;train.add(m)}m.position.set(EX-x,RD,0);wheels.push(m)}rods.position.set(EX,0,0);rods.rotation.y=PI;
 // Light from the windows on the wet stones, and the beam of the great lamp.
 {const pos=[],col=[],idx=[],quad=(p,c)=>{const b=pos.length/3;p.forEach((v,i)=>{pos.push(...v);col.push(c[i].r,c[i].g,c[i].b)});idx.push(b,b+1,b+2,b,b+2,b+3)},warm=color(0xff9a48),y=-TOP+.02;
  for(let k=0;k<4;k++)for(let i=0;i<7;i++){const X=LEN/2-.35,x=first+k*(LEN+.02)-X+1.85+i*(2*X-3.7)/6;for(let a=0;a<4;a++)for(let j=0;j<5;j++){const U=q=>(q/4-.5)*2,V=q=>q/5,c=(u,v)=>warm.clone().multiplyScalar(.34*(1-U(u)**2)*(1-V(v))**1.3*min(1,V(v)*6+.25)),P=(u,v)=>[x+U(u)*(.55+.75*V(v)),y,EDGE-NEAR+.02+3.4*V(v)];quad([P(a,j),P(a,j+1),P(a+1,j+1),P(a+1,j)],[c(a,j),c(a,j+1),c(a+1,j+1),c(a+1,j)])}}
  const from=[EX-7.6,3.28,0];for(let q=0;q<3;q++)for(let i=0;i<10;i++)for(let j=0;j<8;j++){const a=q*PI/3,P=(t,v)=>{const l=26*(t/10)**1.5,w=(.14+l*.13)*(v/4-1);return [from[0]-l,from[1]-l*.05+w*sin(a),from[2]+w*cos(a)]},c=(t,v)=>color(0xffdca8).clone().multiplyScalar(.17*(1-(v/4-1)**2)**2*(1-t/10)**1.3);quad([P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1)],[c(i,j),c(i+1,j),c(i+1,j+1),c(i,j+1)])}
  train.add(additive(pos,col,idx,'Light of the train'))}
 const puff=plume(train,[[EX-6.45,4.1,0,1.5,3.8,.4,0],[EX-6.45,4.1,.1,1.9,5.2,1.4,.2],[EX-6.6,.55,1.3,1.0,.9,-.4,2.2],[EX-6.2,.5,-1.3,.9,.9,.2,-1.8],[EX-.7,3.5,0,.7,2.2,.3,.2],[EX+3.2,.35,1.1,.7,.6,.4,1.2]],material.userData.noise);
 yield;
 // --- Meshes --------------------------------------------------------------------------------------
 put(soil,earth,root,false,'Ground and ballast');put(small(lines),material,root,false,'Lines');put(walls,material,root,true,'Sheds and houses',true);put(small(trim),material,root,false,'Trim, poles and shed');put(small(south),material,root,false,'Houses behind the fence');put(small(coal),material,root,false,'Coal wagons');put(small(posts),material,root,true,'Lamps',true);put(wood,material,root,true,'Fences');put(small(things),material,root,false,'Freight and signal');put(small(far),material,root,false,'Far line');plain(town,root,'The city');
 const semaphore=new Stone(43),pivot=new T.Group();arm(semaphore);pivot.position.set(MAST[0]-.15,high-.62,MAST[1]-.2);pivot.rotation.y=PI;root.add(pivot);const blade_=put(semaphore,material,pivot,false,'Signal arm');
 // Its light: one white shape that takes the colour of the signal.
 const eye=(()=>{const pos=[],col=[],idx=[],c=[MAST[0]-.15,high-.62,MAST[1]+.0];for(const [R,k,d] of [[.09,2.4,.28],[.62,.34,.3]])for(const s of [-1,1])for(let i=0;i<14;i++){const b=pos.length/3,a=i*TAU/14,e=(i+1)*TAU/14;for(const [x,y,v] of [[0,0,k],[R*cos(a),R*sin(a),R>.2?0:k*.7],[R*cos(e),R*sin(e),R>.2?0:k*.7]]){pos.push(c[0]+x,c[1]+y,c[2]+s*d);col.push(v,v,v)}idx.push(b,b+1,b+2)}return additive(pos,col,idx,'Signal light')})();root.add(eye);
 hangSigns(root);for(const [x,y,z,e] of lamps)if(y>2.2&&e>4)life.push([2,x,y,z]);life.push([0,9.4,.0,8.9,1.1,.4],[1,31.4,2.6,14.5,.02],[1,29.6,2.6,14.6,.02]);
 const alive=quietLife(root,life,material.userData.noise),drift=vapour(root,smoke,material.userData.noise),puss=cat(root,material,28.5,1.62,10.6,2.4,0x3a3330,{bib:0x8a8478,tabby:.6}),red=color(0xff3a22),green=color(0x3affa0);
 for(const m of root.children)if(m.name==='Cat'){m.layers.set(1);m.castShadow=false}
 let k=0,s=0,blow=0;
 const place=()=>{
  // It slows down evenly, so the last metres take the longest.
  const left=128*(1-k)**2,turn=left/RD;train.position.x=DOOR+left;train.visible=k>.001;for(const w of wheels)w.rotation.z=-turn;rods.position.set(EX+.32*sin(-turn)*1,RD-.32*cos(turn),0);
  pivot.rotation.z=.82*smooth(.0,.05,k)*(1-smooth(.93,1,k));eye.material.color.copy(k>.03&&k<.97?green:red);blow=k<1?2.4*(1-k):0;puff.set(k>.001?s:0);
 };place();train.visible=true;
 return {root,blocks,lamps,blots,span:[3,8.6,35,19.4],grounds:[['stone',[[-30,EDGE,66,26.5]]]],
  fumes:(i,q)=>i%3?[-6+q()*50,-.5+q()*.6,-1+q()*8]:[q()*36,-.3+q()*.6,13+q()*7],
  mood:{fog:0x2c3552,low:0x3c4668,east:0xa8604a,density:.0125,air:[.4,.12,.5,.5],axis:[-.96,0,-.28],sun:0xa9b6ec,sunlight:1.6,hemi:[0x8a97d2,0x3a3138,1.42],env:.5,lamps:3,up:3.2,lamp:1.25,exposure:1.34,moon:[.42,.36,-.83],from:[-13,23,17],ember:[.72,.3,.17]},
  // train 0: not there, signal at red. To 1 it rolls in from the east and stops with the first
  // door of the first carriage at (15, 7.6).
  train(v){k=v;place()},steam(v){s=v;place()},
  update(dt,t){material.userData.clock.value=t;alive(t);drift(t);puss(dt,t,this.visitor);puff.update(t,blow)}};
});
