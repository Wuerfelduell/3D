import * as T from 'three';
import {PI,TAU,rnd,tint} from './carve.js';
import {Stone,COURSE} from './crypt-craft.js';
import {iron,brass,crate,barrel} from './iron.js';
import {quietLife,sack,coil,bucket,rat} from './life.js';
import {bolt,timber,rust} from './docks-craft.js';
import {inStages} from './stages.js';
const {sin,cos,sqrt,abs,max,min,floor,round,hypot}=Math;
const oak=0x6b523a;
// The old gas main under the north gate: two vaulted tunnels with a channel of
// green water and a chamber between them, full of riveted pipes. The middle of the
// chamber stays empty, its channel runs under an iron grating.
const X0=2,X1=42,A=14.4,B=29.8,HOLE=[5.6,8.6],WX=30.4,WD=.6,EDGE=9.2,FAR=11.6,WATER=-.42;
const small={c:8,w:4.4,h:1.7,r:2.7},big={c:8.2,w:5.2,h:2.1,r:2.7};
// Height of the vault over a point across the tunnel.
const over=(p,z)=>p.h+p.r*sqrt(max(0,1-((z-p.c)/p.w)**2));
export const buildGasworks=inStages(function*(material){
 const root=new T.Group(),blocks=[],lamps=[],life=[],r=rnd(410);
 const west=new Stone(3),hall=new Stone(5),east=new Stone(7),pipes=new Stone(9),pipesEast=new Stone(11),things=new Stone(13),grid=new Stone(15),glow=new Stone(17);
 const block=(...a)=>blocks.push(a),brick=0x7f7a62,trim=0x838a7c,part=x=>x<A?west:x<B?hall:east;
 yield;
 // --- Vaults: up one wall, over, and down the other ---
 const tube=(g,x0,x1,p)=>{const arc=PI*(p.w+p.r)/2,all=2*p.h+arc,at=t=>{const s=t*all;if(s<p.h)return [p.c-p.w,s];if(s>p.h+arc)return [p.c+p.w,all-s];const a=(s-p.h)/arc*PI;return [p.c-p.w*cos(a),p.h+p.r*sin(a)]};
  g.sheet(max(2,round((x1-x0)/1.6)),24,(u,v)=>{const [z,y]=at(v);return [x0+(x1-x0)*u,y-.0,z]},brick,-1,{flip:false,uv:(u,v)=>[(x0+(x1-x0)*u)*COURSE*.8,v*all*COURSE*.8],ao:(u,v,q)=>.5+.5*min(1,q[1]*.55)})};
 tube(west,X0,A,small);tube(hall,A,B,big);tube(east,B,X1,small);
 // The wall where a tunnel meets the wider chamber, and the ends of the main.
 const cap=(g,x,turn,lo,p,k=1)=>g.at(x,0,p.c,turn,()=>g.sheet(24,3,(u,v)=>{const z=(u*2-1)*p.w,s=turn<0?1:-1,a=lo(p.c+s*z),b=over(p,p.c+z);return [z,a+(b-a)*v,0]},tint(brick,k),-1,{uv:(u,v,q)=>[q[0]*.76,q[1]*.76],ao:(u,v,q)=>.55+.4*min(1,q[1]*.5)}));
 const inner=z=>abs(z-small.c)<small.w?over(small,z):0;
 cap(hall,A,PI/2,inner,big);cap(hall,B,-PI/2,inner,big);cap(west,X0,PI/2,()=>-.6,small);cap(east,X1,-PI/2,()=>-.6,small);
 // Ribs of dressed stone.
 const rib=(g,x,p,w,d)=>{const n=17;for(let i=0;i<n;i++){const a=PI*(i+.5)/n;g.rotate(x,p.h+p.r*sin(a),p.c-p.w*cos(a),-Math.atan2(p.r*cos(a),p.w*sin(a)),0,0,()=>g.box(0,-d*.4,0,w,d,PI*(p.w+p.r)/2/n-.02,tint(trim,.75+g.r()*.45),.06))}for(const s of [-1,1])for(let y=.0;y<p.h-.1;y+=.42)g.box(x,y+.21,p.c+s*(p.w-d*.36),w,.4,d,tint(trim,.7+g.r()*.45),.06)};
 for(const x of [2.35,8.4])rib(west,x,small,.5,.34);for(const x of [A+.3,19.6,24.6,B-.3])rib(hall,x,big,.6,.4);for(const x of [36,41.6])rib(east,x,small,.5,.34);rib(west,A-.12,small,.5,.4);rib(east,B+.12,small,.5,.4);
 yield;
 // --- Channel: walls, a low edge in the tunnels, a grating in the chamber ---
 for(const [g,x0,x1] of [[west,X0,A],[hall,A,B],[east,B,X1]]){g.face([x0,-.9,EDGE],[x1,-.9,EDGE],[x1,.0,EDGE],[x0,.0,EDGE],0x5b6250,-1,{to:[0,0,1],uv:[[0,0],[x1-x0,0],[x1-x0,.9],[0,.9]]});g.face([x0,-.9,FAR],[x1,-.9,FAR],[x1,.0,FAR],[x0,.0,FAR],0x5b6250,-1,{to:[0,0,-1],uv:[[0,0],[x1-x0,0],[x1-x0,.9],[0,.9]]});
  for(const z of [EDGE-.16,FAR+.16])for(let x=x0;x<x1-.05;x+=.92){const q=min(.92,x1-x),h=g===hall?.012:.2;g.box(x+q/2,h/2,z,q-.015,h,.34,tint(trim,.7+g.r()*.4),.1)}}
 {const g=grid,c=0x3a4446;for(let x=A+.1;x<B;x+=.135)g.box(x,-.03,(EDGE+FAR)/2,.03,.05,FAR-EDGE,tint(c,.8+g.r()*.4),.6);for(let i=0;i<=5;i++)g.box((A+B)/2,-.02,EDGE+.04+i*(FAR-EDGE-.08)/5,B-A,.05,.05,c,.6);for(let x=A;x<=B;x+=2.57)g.box(x,-.02,(EDGE+FAR)/2,.12,.055,FAR-EDGE,tint(c,1.2),.6)}
 block(X0,EDGE-.35,A+.1,13.4,.5);block(B-.1,EDGE-.35,X1,13.4,.5);
 yield;
 // --- The bricked-up wall, opened from the other side ---
 {const top=z=>{const u=(z-7.1)/1.5;return abs(u)>1?0:2.28-.55*u*u*abs(u)+.09*(round(z*4)%2)-.12*(round(z*4)%3===0)},row=z=>floor(z/.22)*.22+.11;
  for(const [x,a,s] of [[WX,-PI/2,1],[WX+WD,PI/2,-1]])east.at(x,0,small.c,a,()=>{for(let i=0;i<40;i++){const u=-small.w+i*.22,v=u+.22,m=small.c+s*(u+.11),lo=abs(m-7.1)<1.5?top(row(m)):-.6,hi=min(over(small,small.c+s*u),over(small,small.c+s*v));if(hi>lo)east.face([u,lo,0],[v,lo,0],[v,over(small,small.c+s*v),0],[u,over(small,small.c+s*u),0],0xa98468,-1,{to:[0,0,1],uv:[[u,lo],[v,lo],[v,over(small,small.c+s*v)],[u,over(small,small.c+s*u)]],ao:[.75,.75,1,1]})}});
  for(let i=0;i<14;i++){const z=5.6+i*.2143,h=top(row(z+.1));east.box(WX+WD/2,h+.04,z+.107,WD+.06,.1,.235,tint(0x8a6a55,.6+east.r()*.5),.05);if(i<13&&east.r()<.6)east.box(WX+WD/2+(east.r()-.5)*.1,h-.06,z+.12,WD*.8,.1,.19,tint(0x9a7058,.6+east.r()*.5),.05)}
  for(const [z,s] of [[HOLE[0],1],[HOLE[1],-1]])for(let y=0;y<1.8;y+=.115){const o=east.r()*.16;east.box(WX+WD/2,y+.055,z+s*(o/2-.06),WD+.05,.1,.14+o,tint(0x8a6a55,.6+east.r()*.55),.05)}
  // The bricks that came out, stacked with care.
  for(let j=0;j<8;j++)for(let i=0;i<4;i++)for(const k of [0,1])if(j<7||i<2)things.at(31.42+(j%2?(i-1.5)*.13:(k-.5)*.25),.055+j*.105,5.0+(j%2?(k-.5)*.25:(i-1.5)*.13),(j%2?0:PI/2)+(things.r()-.5)*.05,()=>things.box(0,0,0,.115,.095,.235,tint(0x9a6a54,.6+things.r()*.55),.05));
  for(let i=0;i<16;i++)things.rotate(31.3+things.r()*1.4,.04,6+things.r()*2.6,things.r(),things.r()*6,0,()=>things.box(0,0,0,.09+.1*things.r(),.07,.07,tint(0x8a6a55,.5+things.r()*.5),.05))}
 block(WX-.05,2.8,WX+WD+.05,HOLE[0],5);block(WX-.05,HOLE[1],WX+WD+.05,13.6,5);block(31.1,4.6,31.75,5.4,.9);
 yield;
 // --- Ways out ---
 {const g=west;g.at(X0+.2,0,7,PI/2,()=>{for(const s of [-1,1])g.rod([s*.26,0,.12],[s*.26,4.35,.12],.03,rust,.5,6);for(let y=.3;y<4.3;y+=.3)g.rod([-.26,y,.12],[.26,y,.12],.022,rust,.5,5);for(const y of [1.2,2.8])for(const s of [-1,1])g.rod([s*.26,y,.12],[s*.26,y,-.1],.02,rust,.5,5)});
  // Round shaft over it, with the grey of the square far above.
  g.turn(X0+.6,3.72,7,[[0,.62],[.02,.52],[.9,.5]],trim,.06,14);g.rotate(X0+.6,4.3,7,PI,0,0,()=>g.post(0,0,0,.5,.01,0x4a6488,1.3,14));
  // Ladder to the trapdoor, in an alcove of the north wall.
  g.at(9,0,small.c-small.w+.03,0,()=>{g.box(0,1.25,.0,1.5,2.5,.06,0x0d1110);g.arch(0,1.7,.06,.75,.75,.3,.24,11,trim,{key:.06});g.jambs(0,.75,1.7,0,trim,.28,.1);for(const s of [-1,1])g.rod([s*.27,0,.42],[s*.27,2.7,.12],.035,timber,-2,6);for(let y=.3;y<2.6;y+=.29)g.rod([-.27,y,.42-.11*y],[.27,y,.42-.11*y],.026,timber,-2,5);g.face([-.6,2.36,.05],[.6,2.36,.05],[.6,1.9,.05],[-.6,1.9,.05],0xd99a38,1.2,{to:[0,0,1],ao:[1.2,1.2,.1,.1]})});
  g.at(10.3,1.75,small.c-small.w+.12,0,()=>{g.rotate(0,0,0,0,0,.04,()=>{g.box(0,0,0,.9,.3,.04,oak,-2);for(let i=0;i<12;i++)g.box(-.34+i*.062,.02*sin(i*5),.025,.03,.1+.03*(i%3),.005,0xc7bb95)})})}
 east.at(X1-.03,0,7,-PI/2,()=>{const g=east;g.box(0,1.15,0,1.5,2.4,.12,0x10151a);for(let i=0;i<5;i++)g.box(-.5+i*.25,1.12,.09,.235,2.15,.05,tint(0x46525a,.8+g.r()*.3),.5);for(const y of [.35,1.15,1.95]){g.box(0,y,.13,1.24,.11,.04,0x5a4a40,.5);for(let i=0;i<6;i++)bolt(g,-.52+i*.21,y,.15,.025,rust)}g.ring(.42,1.2,.2,.09,.018,brass,.8,12);g.arch(0,1.75,.06,.85,.85,.34,.3,11,trim,{key:.08});g.jambs(0,.8,1.75,0,trim,.3,.14)});
 yield;
 // --- Pipes. A thick one along the north, a thinner one above, others in the south ---
 const fat=(g,pts,q,c=0x7a5a44)=>{g.pipe(pts,q,{col:c,joints:1.9,k:.62,sides:12});for(let i=1;i<pts.length;i++){const [a,b]=[pts[i-1],pts[i]],l=hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);if(l<2||abs(a[1]-b[1])>.1||abs(a[2]-b[2])>.1)continue;for(let k=1;k<l/1.9;k++){const x=a[0]+(b[0]-a[0])*k/round(l/1.9);if(k>=round(l/1.9))break;for(let j=0;j<8;j++){const t=j*PI/4;g.ball(x+.035,a[1]+q*1.32*sin(t),a[2]+q*1.32*cos(t),.022,iron,.6,4)}}}};
 const nz=small.c-small.w+.42,hz=big.c-big.w+.36;
 fat(pipes,[[X0,2.35,nz],[7.6,2.35,nz],[7.6,2.95,nz+.12],[10.6,2.95,nz+.12],[10.6,2.35,nz],[A+.3,2.35,nz],[A+.3,2.6,hz],[20.4,2.6,hz],[20.4,.6,hz],[23.6,.6,hz],[23.6,2.6,hz],[B-.3,2.6,hz]],.21);
 fat(pipesEast,[[B-.3,2.6,hz],[B-.3,2.35,nz],[X1,2.35,nz]],.21);
 for(const [g,a,b,c] of [[pipes,X0,A,small],[pipes,A,B,big],[pipesEast,B,X1,small]])g.pipe([[a,c===big?3.35:2.95,c.c-c.w+(c===big?.62:.75)],[b,c===big?3.35:2.95,c.c-c.w+(c===big?.62:.75)]],.08,{col:0x6a6a50,sides:8});
 for(const [g,a,b,c] of [[pipes,X0,A,small],[pipes,A,B,big],[pipesEast,B,X1,small]]){fat(g,[[a,1.35,c.c+c.w-.36],[b,1.35,c.c+c.w-.36]],.25,0x5f6a58);g.pipe([[a,2.3,c.c+c.w-.5],[b,2.3,c.c+c.w-.5]],.09,{col:0x8a6a44,sides:8})}
 for(const x of [17.2,26.6])fat(pipes,[[x,0,big.c+big.w-.75],[x,1.0,big.c+big.w-.75],[x,1.35,big.c+big.w-.4]],.17,0x7a5a44);for(const x of [16.6,27.4]){fat(pipes,[[x,0,hz+.1],[x,2.6,hz+.05]],.15,0x6a6a50);pipes.valve(x,1.25,hz+.36,.19)}
 for(const [x,y,z] of [[21.2,1.7,3.12],[22.8,1.7,3.12],[18.4,1.8,3.12],[25.7,1.8,3.12]]){pipes.gauge(x,y,z,.17);pipes.rod([x,y-.15,z],[x,y-.6,z],.02,brass,.8,6)}for(const x of [5.4,12.4]){pipes.gauge(x,1.75,3.68,.15);pipes.valve(x+.5,1.7,3.8,.14)}for(const x of [34.2,38.9]){pipesEast.gauge(x,1.75,3.68,.15);pipesEast.valve(x+.5,1.7,3.8,.14)}
 // Where it leaks: a split seam beside the great valve.
 pipes.rotate(22,.6,hz,0,0,PI/2,()=>{pipes.turn(0,-.34,0,[[0,.22],[0,.36],[.07,.36],[.07,.27],[.61,.27],[.61,.36],[.68,.36],[.68,.22]],0x6a5a4a,.6,14)});pipes.rod([22,.7,hz],[22,1.3,hz+.12],.07,brass,.8,9);pipes.rod([22,1.3,hz-.1],[22,1.3,hz+.3],.045,brass,.8,8);pipes.box(23.05,.79,hz+.09,.26,.02,.03,0x0a0806,0);
 block(20.1,2.8,23.9,3.95,1.2);block(16.35,2.8,16.9,3.95,2);block(27.15,2.8,27.7,3.95,2);block(16.9,12.42,17.5,13.5,1.4);block(26.3,12.42,26.9,13.5,1.4);
 const hand=new Stone(31),turn=new T.Group();hand.ring(0,0,0,.4,.035,0x9a3426,.45,22);for(let i=0;i<6;i++){const a=i*TAU/6;hand.rod([0,0,0],[.4*cos(a),.4*sin(a),0],.024,0x8a2f24,.45,6)}hand.ball(0,0,.02,.08,brass,.85,9);turn.position.set(22,1.3,hz+.3);root.add(turn);
 yield;
 // --- Gas lamps, moss and what lives on the damp ---
 const gas=(x,y,z,s,e=4)=>{const g=part(x),d=s*.42;g.rod([x,y+.2,z],[x,y+.24,z+d],.024,iron,.6,6);g.line([[x,y-.35,z],[x,y-.1,z+d*.6],[x,y+.2,z+d]],.017,iron,.6,5);g.lantern(x,y+.24,z+d,.9);lamps.push([x,y-.05,z+d,e,0xffc24a])};
 for(const x of [5.6,12.0,34.6,39.6])gas(x,2.1,small.c-small.w+.75-.3,1.6,4.2);for(const x of [18.4,25.7])gas(x,2.2,big.c-big.w+.06,1.7,4.4);for(const x of [15.7,22,28.4])gas(x,2.0,big.c+big.w-.06,-1.6,4);
 for(const [g,x0,x1,p] of [[west,X0,A,small],[hall,A,B,big],[east,B+1.4,X1,small]]){for(const s of [-1,1])g.at(0,0,p.c+s*(p.w-.02),s<0?0:PI,()=>{for(let x=x0+.6;x<x1-1.4;x+=2.6){const a=x+g.r()*.8,b=a+1.3+g.r()*.6;g.moss(s<0?a:-b,s<0?b:-a,1.0+g.r()*1.3,.0,.5,0x7a8a3a)}});
  for(let i=0;i<(x1-x0)*7;i++){const x=x0+g.r()*(x1-x0),s=g.r()<.5?-1:1,low=g.r()<.55,z=low?(s<0?EDGE+.02:FAR-.02):p.c+s*(p.w-.03),y=low?-.02-g.r()*.3:.05+.5*g.r()**2;const k=g.r();glow.ball(x,y,z,.018+.03*k*k,k<.6?0x6fc27a:0x9ad860,.75+.75*g.r()+.5,4,.014+.012*k)}}
 for(const x of [4,7,10.6,13,33,36.6,40])life.push([0,x,-.35,10.4,1.7,.5,0x4a6a4c]);for(const x of [16.5,20,24,28])life.push([0,x,-.3,10.4,1.5,.4,0x5a6a40]);
 for(const [x,y,z,g=0] of [[6.8,4.2,7.6],[12.6,4.3,6.6],[21.4,4.6,9.0],[26.4,4.5,6.4],[34,4.2,8.4],[38.4,4.3,10.2,WATER],[10.4,4.0,10.6,WATER]])life.push([1,x,y,z,g+.02]);
 yield;
 // --- Things left by the gas men ---
 {const g=things;crate(g,12.9,0,4.2,.8,.1);crate(g,13.6,0,4.1,.62,-.2);barrel(g,11.8,0,4.15,.34);block(11.4,3.4,14.1,4.65,.9);barrel(g,33.3,0,4.15,.36);barrel(g,34.05,0,4.1,.34);sack(g,33.6,4.75,0,0x6e6350);block(32.9,3.5,34.5,5.0,1);coil(g,5.0,4.4);bucket(g,4.2,4.5);crate(g,39.6,0,4.2,.75,.2);block(39.1,3.5,40.1,4.7,.8);
  for(let i=0;i<4;i++)g.rotate(37.2,.11+(i===3?.2:0),4.15+(i%3)*.23+(i===3?.12:0),0,0,PI/2,()=>g.turn(0,-1.1,0,[[0,.08],[0,.11],[.08,.11],[.08,.09],[2.1,.09],[2.1,.11],[2.2,.11],[2.2,.08]],[0x8a6450,0x5a4a40][i%2],.6,9));block(35.9,3.5,38.4,4.9,.45);
  // A plank over the channel, and an old boat hook.
  for(const z of [0,.26])g.box(12.9+z,.235,(EDGE+FAR)/2,.24,.05,3.0,tint(0x6b5a44,.8+g.r()*.4),-2);g.rod([3.0,.2,9.6],[7.2,.24,9.3],.022,timber,0,5)}
 for(const g of [west,hall,east,pipes,pipesEast,things])g.bathe([...lamps,[X0+.9,3.4,7,3,0x8fb8e8],[9,2.3,4.4,1.4]],{gain:1.05,cold:1,floor:.8});
 yield;
 // --- Meshes ---
 const put=(g,shadow,name,plain=true,to=root,m=material)=>{const o=g.make(m,to,shadow);if(!o)return;o.name=name;if(!plain)o.layers.set(1);return o};
 put(west,false,'West tunnel');put(hall,false,'Chamber');put(east,false,'East tunnel');put(pipes,true,'Pipes west');put(pipesEast,true,'Pipes east');put(things,true,'Gas men’s things',false);put(grid,false,'Grating',false);put(glow,false,'Glowing moss',false);put(hand,true,'Valve wheel',true,turn);
 // Yellow haze that hangs in the chamber while the seam leaks.
 const veil=new Stone(33);for(let i=0;i<7;i++){const x=15.4+i*2.1,q=(i%2?1:-1)*.5;veil.sheet(8,6,(u,v)=>[x+q*(u-.5)*4+(u-.5)*3,.05+2.1*v,4+8.2*u],(u,v)=>tint(0xb8a83a,.065*sin(PI*u)*(1-v)**1.1*(.7+.3*sin(u*9+i*2))),0)}
 const haze=new T.Mesh(veil.make(material,null,false).geometry,new T.MeshBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false}));haze.name='Haze';haze.renderOrder=2;haze.layers.set(1);root.add(haze);
 const leak=[];for(let i=0;i<4;i++)leak.push([0,23.05,.82+i*.05,hz+.2+i*.16,.55+.35*i,1.0+.3*i,0xb0a040]);for(const [x,z] of [[18,6],[21,8.6],[25,6.4],[27,9.6],[23,11],[17,10.4]])leak.push([0,x,.1,z,2.3,.8,0x8f8432]);
 const breathe=quietLife(root,leak,material.userData.noise),cloud=root.children.at(-1),count=cloud.geometry.index.count;
 let k0=1;const leakTo=k=>{k0=k;haze.visible=cloud.visible=k>.02;haze.material.opacity=k;cloud.geometry.setDrawRange(0,floor(count/6*min(1,k))*6)};leakTo(1);
 const alive=quietLife(root,life,material.userData.noise),scurry=rat(root,material,4,10,12.0);
 block(X0-1.2,2,X0+.3,14,5);block(X1-.15,2,X1+1.2,14,5);block(X0,2,A,small.c-small.w+.12,5);block(A,2,B,big.c-big.w+.1,5);block(B,2,X1,small.c-small.w+.12,5);block(A,big.c+big.w-.7,B,15,5);
 return {root,room:true,blocks,lamps,span:[X0,3,X1,13.4],gas:leakTo,valve(k){turn.rotation.z=-k*PI*3},
  shades:blocks.filter(b=>!(b[1]===EDGE-.35)),
  grounds:[['stone',[[X0-.5,2,X1+.5,EDGE],[X0-.5,FAR,X1+.5,14]]],['water',[[X0-.5,EDGE,X1+.5,FAR,WATER]]]],
  mood:{fog:0x2c3a2c,low:0x4a5a34,east:0x5a6238,density:.033,air:[.8,.13,.1,.35],sun:0xcfe0c0,sunlight:.9,hemi:[0x9ab49a,0x746840,1.8],env:.4,lamps:2.3,up:0,lamp:1.2,exposure:1.24,from:[5,24,9]},
  update(dt,t){material.userData.clock.value=t;alive(t);breathe(t);scurry(t);if(k0>.02)haze.material.opacity=k0*(.85+.15*sin(t*.7))}};
});
