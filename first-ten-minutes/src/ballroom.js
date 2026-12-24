import * as T from 'three';
import {PI,TAU,rnd,tint} from './carve.js';
import {Stone,flames} from './crypt-craft.js';
import {gild} from './iron.js';
import {drape,swag,mask,roses,chaise} from './lumen-craft.js';
import {frame,stand,sheetMusic} from './house-craft.js';
import {wine,teal,ivory,gothicWall,tracery,nightCity,pilaster,mirror,ballChair,candelabrum,glassware,plate,chandelier,streamer,cello,diamonds} from './ball-craft.js';
import {inStages} from './stages.js';
const {sin,cos,abs,min}=Math;
// The ballroom of the Ashcombe villa, four days after the ball: the candles still
// burn, the table is still laid, and nobody has swept. ball-craft.js holds the pieces.
const X0=2,X1=32,Z0=2,Z1=19.4,H=8,WIN={w:1.55,sill:.72,spring:3.95},WX=[8.6,14.4,20.2],DOOR=17;
export const buildBallroom=inStages(function*(material){
 const root=new T.Group(),blocks=[],lamps=[],r=rnd(1313);
 const shell=new Stone(3),trim=new Stone(5),south=new Stone(7),out=new Stone(9),cloth=new Stone(11),table=new Stone(13),west=new Stone(15),east=new Stone(17),crown=new Stone(19),litter=new Stone(21),veil=new Stone(23);
 const block=(...a)=>blocks.push(a),wall=0x557f80,dark=0x3a5d60;
 yield;
 // --- Walls: north with the windows, then the plain ones, all in teal and gold ---
 shell.at(0,0,Z0,0,()=>gothicWall(shell,X0-.1,X1+.1,H,WX,WIN,wall));for(const x of WX)trim.at(0,0,Z0,0,()=>tracery(trim,x,WIN));
 const plain=(x,z,a,l)=>shell.at(x,0,z,a,()=>shell.sheet(Math.round(2*l*1.1),8,(u,v)=>[-l+2*l*u,H*v,0],wall,.08,{ao:(u,v)=>.72+.28*min(1,v*4)}));
 plain(X0,(Z0+Z1)/2,PI/2,8.8);plain(X1,(Z0+Z1)/2,-PI/2,8.8);plain(17,Z1,PI,15.1);
 shell.sheet(18,11,(u,v)=>[X0+30*u,H,Z0+17.4*v],0x86a09a,.06);shell.box(17,H+.15,10.7,30.8,.2,18.2,0x141a1a);
 // Every wall in its own frame: dado, mouldings, pilasters, cornice.
 const sides=[[trim,17,Z0,0,15,[-10.95,-5.5,.3,5.9,8.2,14.6,-14.6],WX.map(x=>[x-17-1.75,x-17+1.75])],[south,17,Z1,PI,15,[-14.6,-9.8,-5,-1.75,1.75,5,9.8,14.6],[[-1.15,1.15]]],[west,X0,10.7,PI/2,8.7,[-8.3,-4.6,-2.2,2.2,4.6,8.3],[]],[east,X1,10.7,-PI/2,8.7,[-8.3,-4.6,-2.2,2.2,4.6,8.3],[]]];
 for(const [g,x,z,a,l,cols,gaps] of sides)g.at(x,0,z,a,()=>{
  const run=(y,h,d,c,k,skip)=>{let p=-l;for(const [q,e] of [...(skip?gaps:[]),[l,l]]){if(q>p)g.box((p+q)/2,y,d/2,q-p,h,d,c,k);p=e}};
  run(.12,.24,.1,dark,.1,true);run(1.05,.07,.12,gild,.7,g===south);run(.34,.03,.07,gild,.7,true);run(H-.16,.32,.42,tint(wall,1.15),.1);run(H-.36,.09,.3,gild,.72);run(H-.62,.05,.12,gild,.72);
  for(let i=0;i<l*2/.62;i++)g.box(-l+.31+i*.62,H-.47,.16,.16,.13,.2,gild,.7);
  for(const c of cols)pilaster(g,c,H-.6,tint(teal,1.05));
  for(let i=1;i<cols.length;i++){const s=[...cols].sort((a,b)=>a-b),p=s[i-1]+.48,q=s[i]-.48;if(q-p<1.1||gaps.some(([u,v])=>u<q&&v>p))continue;for(const [y0,y1] of [[.44,.94],[1.25,H-1.05]]){for(const y of [y0,y1])g.box((p+q)/2,y,.03,q-p,.04,.05,gild,.65);for(const X of [p,q])g.box(X,(y0+y1)/2,.03,.04,y1-y0,.05,gild,.65);g.face([p+.1,y0+.1,.012],[q-.1,y0+.1,.012],[q-.1,y1-.1,.012],[p+.1,y1-.1,.012],tint(dark,1.2),.12,{to:[0,0,1],ao:[.75,.75,1.1,1.1]})}}});
 // Ceiling: beams, gold edges, a rose above the chandelier.
 for(const x of [7,12,22,27]){trim.box(x,H-.14,10.7,.34,.3,17.2,tint(wall,.9),.1);for(const s of [-1,1])trim.box(x+s*.19,H-.27,10.7,.05,.05,17.2,gild,.6)}for(const z of [6.2,15.4]){trim.box(17,H-.12,z,29.8,.25,.34,tint(wall,.9),.1);for(const s of [-1,1])trim.box(17,H-.23,z+s*.19,29.8,.05,.05,gild,.6)}
 trim.at(17,H-.04,10.8,0,()=>trim.rotate(0,0,0,PI/2,0,0,()=>{for(const [q,t] of [[2.3,.07],[2.05,.03],[1.1,.05]])trim.ring(0,0,0,q,t,gild,.65,40)}));for(let i=0;i<16;i++){const a=i*TAU/16;trim.rotate(17,H-.07,10.8,0,a,0,()=>{trim.ball(0,0,1.58,.12,gild,.6,6,.05,.36);trim.ball(.2,0,1.9,.05,gild,.6,5,.04,.12)})}
 yield;
 // --- What stands outside ---
 nightCity(out,-20,48,-9.5,[12.1,7.6]);
 yield;
 // --- Drapes: wine red, gold fringe, one long swag over each window ---
 cloth.at(0,0,Z0,0,()=>{for(const x of WX){for(const s of [-1,1])drape(cloth,s<0?x-2.45:x+1.3,s<0?x-1.3:x+2.45,.06,7.0,.32,{c:wine,folds:4,nu:26,nv:12,tie:2.3,lean:s,deep:.09,seed:x+s});swag(cloth,x-2.4,x,7.05,.36,.8,{c:wine});swag(cloth,x,x+2.4,7.05,.36,.8,{c:wine});cloth.rod([x-2.6,7.12,.4],[x+2.6,7.12,.4],.05,gild,.75,8);for(const s of [-1,1])cloth.ball(x+s*2.68,7.12,.4,.1,gild,.8,8);cloth.ball(x,7.18,.5,.17,gild,.8,8,.2,.07)}});
 // Two banners of the house on the right of the windows.
 for(const x of [23.95,30.75])cloth.at(x,0,Z0+.2,0,()=>{cloth.sheet(8,10,(u,v)=>[(u-.5)*1.0,3.3+2.9*v-(1-v)**9*.35*(1-abs(u*2-1)),.05+.04*sin(u*9+v*2)*(1-v)],wine,.1,{ao:(u,v)=>.8+.25*sin(u*9+v*2)});cloth.rod([-.62,6.22,.06],[.62,6.22,.06],.035,gild,.75,6);cloth.ring(0,5.1,.12,.3,.025,gild,.7,20);for(let i=0;i<8;i++){const a=i*TAU/8;cloth.rod([0,5.1,.12],[(i%2?.22:.38)*sin(a),5.1+(i%2?.22:.38)*cos(a),.12],.028,gild,.7,4,.004)}for(const s of [-1,1])cloth.rod([s*.5,3.32,.08],[s*.5,6.2,.08],.014,gild,.6,4)});
 yield;
 // --- The long table ---
 const g=table,A=7.4,B=21.4,M=(A+B)/2,T0=.79;
 g.box(M,.74,4.1,B-A-.1,.07,1.1,0x4a2e20,-2);for(const x of [A+.5,M-2.6,M+2.6,B-.5])g.box(x,.37,4.1,.16,.72,.8,0x3a2418,-2);
 g.sheet(56,2,(u,v)=>[A-.05+(B-A+.1)*u,T0+.003*sin(u*90),4.72-1.24*v],ivory,.08);
 for(const [z,s] of [[4.72,1],[3.48,-1]])g.sheet(112,3,(u,v)=>[A-.05+(B-A+.1)*u,T0-(.46+.06*sin(u*34)+.03*sin(u*71))*(1-v),z+s*(.03+.035*sin(u*150+2*sin(u*31)))*(1-v)],ivory,.06,{flip:s<0,ao:(u,v)=>.74+.24*sin(u*150+2*sin(u*31)+.5)*(1-v*.7)});for(const [x,s] of [[B+.05,1],[A-.05,-1]])g.sheet(12,3,(u,v)=>[x+s*(.03+.03*sin(u*16))*(1-v),T0-.48*(1-v),4.72-1.24*u],ivory,.06,{flip:s<0,ao:(u,v)=>.76+.22*sin(u*16)});
 // Wine red runner, silver, three candelabra, flowers that hang their heads.
 g.sheet(30,1,(u,v)=>[A+.3+(B-A-.6)*u,T0+.006,4.24-.28*v],tint(wine,.9),.1);
 for(const x of [9.9,14.4,18.9])candelabrum(g,x,T0,4.1,.62,{arms:4,r:.27,turn:PI/4,tall:.2});for(const x of [12.15,16.65]){g.turn(x,T0,4.1,[[0,.08],[.02,.09],[.05,.03],[.09,.03],[.14,.16],[.2,.2],[.21,.19]],gild,.75,12,0,true);roses(g,x,T0-.06,4.1,.85,0x6e2a2a,13)}for(const x of [8.5,20.3])for(let i=0;i<3;i++){const q=.12-.03*i;g.post(x,T0+i*.13,4.1,.02,.13,gild,.75,6);g.turn(x,T0+.05+i*.13,4.1,[[0,.02],[.015,q+.04],[.022,q+.04],[.018,0]],gild,.75,12);for(let k=0;k<6-2*i;k++){const a=k*TAU/(6-2*i)+i;g.ball(x+q*.7*sin(a),T0+.095+i*.13,4.1+q*.7*cos(a),.03,[0x6a2434,0x7a6a2c,0x4a5a34][(k+i)%3],.4,6)}}
 for(let i=0;i<13;i++){const x=A+.62+i*(B-A-1.24)/12;plate(g,x,T0+.003,4.5);if(i%3)g.box(x+.18,T0+.008,4.5,.014,.005,.2,0xb8b8b0,.9);g.box(x-.18,T0+.008,4.5,.014,.005,.19,0xb8b8b0,.9);glassware(g,x+.22,T0,4.32,1.15,i===4||i===10);if(i%2)glassware(g,x-.24,T0,4.36,1);if(i%4===1)g.sheet(4,3,(u,v)=>[x-.05+.16*u,T0+.02+.03*sin(u*6+v*4+i),4.56-.12*v],0xc4bda6,.05)}
 // Twelve chairs stand at the table, the thirteenth is Lady Ashcombe's.
 for(let i=0;i<13;i++){const x=A+.62+i*(B-A-1.24)/12;if(i===5)continue;const o=(r()-.5)*.16;g.at(x+o*.4,0,5.18+.1*r()+(i===9?.35:0),PI+o*1.6+(i===9?.5:0),()=>ballChair(g))}block(A-.1,3.4,B+.1,5.5,1);
 west.at(12.6,0,6.9,0,()=>ballChair(west));block(12.32,6.55,12.88,7.12,1);west.turn(13.6,0,6.7,[[0,.2],[.03,.2],[.05,.05],[.3,.035],[.36,.06],[.42,.03],[.68,.05],[.7,.31],[.725,.31],[.725,0]],0x54331f,.4,16);west.candle(13.55,.728,6.62,.2,.024);west.turn(13.55,.726,6.62,[[0,.07],[.012,.075],[.02,.03]],gild,.75,10);for(const [x,z,d] of [[13.75,6.78,0],[13.66,6.88,0],[13.42,6.84,1]])glassware(west,x,.727,z,1.1,!!d);block(13.3,6.4,13.9,7.0,.75);lamps.push([13.55,1.06,6.62,2.0]);
 yield;
 // --- The great chandelier ---
 crown.at(17,0,10.8,0,()=>chandelier(crown,4.6,H-.04));lamps.push([17,4.75,10.8,7.5]);
 for(const [i,c] of [0x8f3a40,0x9c8240,0x4d7476,0x8f3a40,0x9c8240].entries()){const a=i*1.3+.3;streamer(crown,[17+1.55*sin(a),4.6,10.8+1.55*cos(a)],[17+1.75*sin(a),3.1+.35*(i%3),10.8+1.75*cos(a)],c,{turns:6,r:.05})}
 yield;
 // --- Desk for the guest list, a portrait above it ---
 east.at(29.2,0,4.6,0,()=>{const m=east,c=0x5a3322;m.box(0,.92,0,1.6,.05,.8,tint(c,1.2),-2);m.box(0,.81,0,1.5,.16,.7,c,-2);for(let i=0;i<3;i++){m.box(-.5+i*.5,.81,.355,.44,.12,.02,tint(c,1.3),-2);m.ball(-.5+i*.5,.81,.375,.018,gild,.8,6)}for(const x of [-.7,.7])for(const z of [-.28,.28])m.turn(x,0,z,[[0,.02],[.05,.035],[.1,.02],[.45,.03],[.6,.045],[.74,.04]],c,.3,7,0,true);m.box(0,1.12,-.31,1.5,.36,.16,c,-2);for(let i=0;i<5;i++)m.box(-.58+i*.29,1.1,-.22,.25,.24,.02,tint(c,i%2?1.35:.6),-2);m.box(0,1.32,-.3,1.58,.04,.24,tint(c,1.3),-2);m.box(0,.945,.12,1.0,.006,.44,0x2f4a46,.1);candelabrum(m,.6,1.34,-.3,.3,{arms:2,r:.15,s:.8,tall:.15,turn:PI/2})});block(28.35,4.15,30.05,5.05,1.4);lamps.push([29.8,1.86,4.3,2.4]);
 trim.at(27.4+1.8,0,Z0+.14,0,()=>{for(const [q,t] of [[1,.07],[.9,.025]])trim.ring(0,4.2,.05,1.1*q,t,gild,.7,34,0,TAU,1.5*q);trim.sheet(26,2,(u,v)=>{const a=u*TAU;return [1.06*(.01+v)*cos(a),4.2+1.46*(.01+v)*sin(a),.012]},(u,v)=>tint(0x4c6a62,1.25-.7*v),.2,{flip:true});trim.ball(0,5.75,.08,.13,gild,.8,8,.15,.05);trim.sheet(16,3,(u,v)=>{const a=u*TAU;return [(.01+.3*v)*cos(a),4.78+(.01+.38*v)*sin(a),.03]},0xa88a6c,.2,{flip:true});trim.sheet(12,4,(u,v)=>[(u-.5)*(1.25-.75*v**3),3.2+1.24*v,.028],0x4a2a34,.2);trim.sheet(8,2,(u,v)=>{const a=PI*u;return [(.3+.08*v)*cos(a),4.82+(.36+.1*v)*sin(a),.034]},0x77705f,.2,{flip:true})});
 yield;
 // --- The players' corner: chairs, stands, a cello, and nobody ---
 for(const [x,z,a] of [[23.5,3.1,.3],[24.9,2.95,-.1],[26.2,3.25,-.4]])east.at(x,0,z,a,()=>ballChair(east));for(const a of [[23.65,4.05,PI+.3,0],[24.85,3.95,PI-.1,.04],[25.95,4.2,PI-.45,0]])stand(east,...a);east.rotate(26.95,0,2.62,-.16,-.3,.1,()=>cello(east));block(23.1,Z0,27.3,4.45,1.3);
 yield;
 // --- Mirrors in the west and east, consoles with masks and candles below ---
 for(const [m,x,a,L] of [[west,X0+.1,PI/2,[[.5,.72,.16,0xe8b060],[.2,.3,.05,0xc08a4a],[.8,.34,.05,0xc08a4a]]],[east,X1-.1,-PI/2,[[.46,.7,.16,0xe8b060],[.75,.42,.14,0x6f93b0]]]])m.at(x,0,10.7,a,()=>{m.at(0,1.5,.12,0,()=>mirror(m,2.5,4.3,L));
  m.box(0,1.0,.3,2.5,.07,.5,0x3d4a47,.45);m.box(0,.945,.3,2.42,.05,.44,0x2a2f2e,.2);for(const [x,z,w,a] of [[-.7,.2,.5,.2],[-.2,.42,.6,-.25],[.45,.22,.7,.15],[.85,.4,.4,-.3]])m.rotate(x,1.0362,z,0,a,0,()=>m.box(0,0,0,w,.001,.012,0x8d9a90,.4));for(const s of [-1,1]){m.line([[s*1.05,.96,.42],[s*1.12,.6,.5],[s*.95,.3,.36],[s*1.05,0,.44]],.045,gild,.7,6);m.ball(s*1.08,.75,.5,.07,gild,.75,7)}m.line([[-.95,.3,.36],[0,.42,.4],[.95,.3,.36]],.03,gild,.7,6);
  for(const s of [-1,1])candelabrum(m,s*1.0,1.035,.3,.5,{arms:3,r:.19,s:.9,tall:.17});mask(m,-.35,.1,.42,1.25,{tilt:.5});mask(m,.2,.09,.5,1.25,{half:true,c:0xb08a3a,tilt:-.8});mask(m,.12,1.14,.24,1.1,{c:0x9a3a3e,half:true})});
 block(X0,9.3,2.62,12.1,1);block(31.42,9.3,X1,12.1,1);lamps.push([2.55,1.95,9.7,1.05],[2.55,1.95,11.7,1.05],[31.45,1.95,9.7,1.05],[31.45,1.95,11.7,1.05]);
 // Tall candelabra on the floor beside the windows, and lights on the walls.
 for(const [x,z] of [[5.6,2.75],[22.35,2.75]]){candelabrum(west,x,0,z,1.62,{arms:5,r:.34,s:1.7,tall:.26});block(x-.2,z-.2,x+.2,z+.2,1.6);lamps.push([x,1.95,z,3.4])}
 const sconce=(m)=>{m.ball(0,0,.05,.1,gild,.75,7,.2,.05);for(const s of [-1,1]){m.line([[0,-.08,.1],[s*.14,-.12,.2],[s*.2,.02,.22]],.013,gild,.75,5);m.turn(s*.2,.02,.22,[[0,.015],[.025,.05],[.025,0]],gild,.75,7);m.candle(s*.2,.045,.22,.16,.018)}};
 for(const x of [7.2,12,22,26.8]){south.at(x,2.5,Z1-.18,PI,()=>sconce(south));lamps.push([x,2.75,Z1-.42,2.4])}for(const z of [6.1,15.3]){west.at(X0+.18,2.5,z,PI/2,()=>sconce(west));east.at(X1-.18,2.5,z,-PI/2,()=>sconce(east));lamps.push([X0+.42,2.75,z,2.2],[X1-.42,2.75,z,2.2])}
 yield;
 // --- South wall: the double door, portraits, a row of chairs ---
 south.at(DOOR,0,Z1,PI,()=>{const m=south,c=0x3b2a24;for(const s of [-1,1]){m.box(s*.47,1.45,.06,.92,2.86,.08,c,-2);for(const [y,h] of [[.62,.8],[1.95,1.5]]){m.box(s*.47,y,.11,.62,h,.02,tint(c,1.5),-2);for(const q of [-1,1]){m.box(s*.47+q*.31,y,.125,.03,h,.02,gild,.7);m.box(s*.47,y+q*h/2,.125,.65,.03,.02,gild,.7)}}m.rod([s*.09,1.0,.18],[s*.09,1.32,.18],.018,gild,.8,6);for(const y of [1.0,1.32])m.rod([s*.09,y,.1],[s*.09,y,.18],.014,gild,.8,5);m.box(s*1.06,1.55,.1,.2,3.1,.2,tint(teal,1.2),.12);m.box(s*1.06,2.96,.13,.26,.1,.26,gild,.7)}
  m.box(0,3.08,.12,2.5,.24,.26,tint(teal,1.2),.12);m.box(0,3.23,.14,2.7,.07,.34,gild,.7);for(const s of [-1,1])m.rotate(s*.62,3.55,.12,0,0,-s*.42,()=>m.box(0,0,0,1.42,.09,.24,gild,.7));m.ball(0,3.52,.16,.2,gild,.75,9,.16,.08);for(const s of [-1,1])m.ring(s*.36,3.46,.16,.12,.03,gild,.7,12)});
 for(const [x,w,h,o] of [[9.6,1.5,2.0,1],[24.4,1.5,2.0,1],[4.6,1.6,2.1,0],[29.4,1.6,2.1,0]])south.at(x,0,Z1-.03,PI,()=>frame(south,0,4.1,.05,w,h,{oval:!!o,ink:0x50645c}));
 for(const [x,t] of [[21.2,.05],[22.7,-.1],[25.3,.02],[28.2,.12],[30.2,-.04]]){south.at(x,0,18.98,PI+t,()=>ballChair(south));block(x-.28,18.7,x+.28,Z1,1)}
 west.at(4.1,0,17.9,PI*.86,()=>chaise(west));block(3.0,17.3,5.3,18.7,.7);west.at(3.0,0,15.4,PI/2+.3,()=>ballChair(west));block(2.65,15.1,3.35,15.75,1);
 for(const x of [14.9,19.1]){south.turn(x,0,18.85,[[0,.24],[.05,.26],[.12,.12],[.3,.12],[.42,.26],[.62,.32],[.66,.34],[.66,0]],0x8a8f86,.25,14,0,true);roses(south,x,.52,18.85,1.7,0x7a3236,18);block(x-.32,18.5,x+.32,Z1,1)}
 yield;
 // --- What nobody swept: confetti, streamers, dropped masks ---
 const colours=[0x8f3a40,0xa88a40,0x4d7476,0xaaa288,0x6a4a72],edge=()=>{for(;;){const x=2.4+r()*29.2,z=2.5+r()*16.5,free=x>19.4&&x<31&&z>7.8&&z<17.6;if(free&&r()<.93)continue;if(Math.hypot(x-17,z-10.8)<2.6||z>5.6&&z<17.4&&x>4&&x<19&&r()<.72)continue;return [x,z]}};
 for(let i=0;i<420;i++){const [x,z]=edge(),a=r()*TAU,s=.018+r()*.018,y=.011+.002*(i%5);litter.face([x+s*sin(a),y,z+s*cos(a)],[x+s*cos(a),y+.006,z-s*sin(a)],[x-s*sin(a),y+.003,z-s*cos(a)],[x-s*cos(a),y,z+s*sin(a)],colours[i%5],.15,{to:[0,1,0]})}
 for(let i=0;i<13;i++){const [x,z]=edge(),a=r()*TAU,l=.4+r()*.5;streamer(litter,[x,.03,z],[x+l*sin(a),.03,z+l*cos(a)],colours[i%5],{turns:4,r:.055,w:.016})}for(let i=0;i<5;i++)streamer(litter,[8.6+i*2.9,T0+.02,4.66],[8.7+i*2.9,.2+.12*(i%2),4.85],colours[(i+1)%5],{turns:4,r:.035,w:.014});
 for(const [x,z,c,h,a] of [[5.2,14.2,0xc9c4b2,false,1],[15.4,17.9,0xb08a3a,true,2],[22.6,6.7,0xc9c4b2,true,4],[9.2,8.2,0x9a3a3e,true,.6],[30.7,17.9,0xc9c4b2,false,3]])litter.rotate(x,.025,z,-PI/2,0,a,()=>mask(litter,0,0,0,1.25,{half:h,c}));
 for(const [x,z] of [[10.6,6.5],[19.4,6.2],[24.6,18.4]])litter.at(x,.02,z,r()*6,()=>glassware(litter,0,-.012,0,1.15,true));for(const [x,z] of [[24.4,4.75],[25.5,4.8],[23.2,4.9]])litter.rotate(x,.015,z,-PI/2,0,r()*6,()=>sheetMusic(litter,.8));
 yield;
 // --- Light: gold from the candles, blue from the windows ---
 const moon=WX.map(x=>[x,3.4,3.6,5.5,0xa8c8f0]),warm=[...lamps,...[[6,15],[28,15],[6,6],[28,7],[17,16.5],[11,16.5],[23,16.5]].map(([x,z])=>[x,5.4,z,3.4]),[17,6.6,8,4],[17,6.6,13.4,4],[11.5,6.4,5,3],[23.5,6.4,5,3],[9.9,1.7,4.1,2.2],[14.4,1.7,4.1,2.2],[18.9,1.7,4.1,2.2]];
 lamps.push([9.9,1.68,4.1,3],[14.4,1.68,4.1,3.2],[18.9,1.68,4.1,3]);
 for(const m of [shell,trim,south,west,east,cloth,table,crown])m.bathe([...warm,...moon],{gain:m===crown?.7:1.25,cold:.7,floor:1.1});litter.bathe([...warm,...moon],{gain:1.2,cold:.8,floor:1.5});
 for(const x of WX)for(const o of [-1,0,1])veil.sheet(6,9,(u,v)=>[x+o*.95+(u-.5)*.85-2.4*v,5.7*(1-v)+.02,Z0+.15+5.6*v],(u,v)=>tint(0x86a8dc,.055*sin(u*PI)**1.4*(1-v)**.7*min(1,v*6+.2)),0,{ao:()=>1});
 yield;
 // --- Meshes ---
 const put=(m,shadow,name,mirrored=false)=>{const o=m.make(material,root,shadow);o.name=name;if(!mirrored)o.layers.set(1);return o};
 put(shell,true,'Walls and ceiling');put(trim,false,'Gold and tracery');put(south,false,'South side');put(out,false,'Night city',true);put(cloth,false,'Drapes');put(table,true,'Long table');put(west,false,'West side');put(east,false,'East side');put(crown,false,'Chandelier',true);put(litter,false,'Confetti and masks');
 const shine=new T.Mesh(veil.make(material,null,false).geometry,new T.MeshBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false}));shine.name='Moonlight';shine.renderOrder=2;shine.layers.set(1);root.add(shine);
 diamonds(root,X0,Z0,X1,Z1,1.5,1.09);
 const flicker=flames(root,[...table.flames,...west.flames,...east.flames,...south.flames,...crown.flames]);
 block(X0-1.2,Z0-1,X1+1.2,Z0+.3,9);block(X0-1.2,Z1-.12,X1+1.2,Z1+1.2,9);block(X0-1.2,Z0,X0+.2,Z1,9);block(X1-.2,Z0,X1+1.2,Z1,9);
 return {root,room:true,blocks,lamps,span:[X0,Z0,X1,Z1],grounds:[['wood',[[X0-.3,Z0-.5,X1+.3,Z1+.3]]]],
  mood:{fog:0x2c3440,low:0x4c4a48,east:0x6a5648,density:.014,air:[.8,.13,.1,.35],sun:0xa9c4f4,sunlight:2.6,hemi:[0x93a4bc,0x7a5038,2.5],env:.5,lamps:2.2,up:0,lamp:1.2,exposure:1.2,from:[11,20,-17]},
  update(dt,t){material.userData.clock.value=t;flicker(t)}};
});
