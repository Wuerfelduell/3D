// The crypt under St. Ebba. One wide vault on six piers, side aisles with the
// dead in the walls, and in the north what Vey has built around the altar:
// organ pipes, copper lines and a carved eye that listens.
import * as T from 'three';
import {PI,TAU,rnd,tint} from './carve.js';
import {Stone,flames,drawings,cells,stone,deep,pale,mossy,wax,copper,verdigris,oldwood,iron,brass,ROW,COURSE} from './crypt-craft.js';
import {quietLife,rat} from './life.js';
import {inStages} from './stages.js';
const {sin,cos,sqrt,abs,max,min,floor}=Math;
// The hall in metres: piers stand on both lines, B is half a bay, the vaults spring at Y.
const WEST=4.2,EAST=21.8,NORTH=2.5,SOUTH=19.5,MID=13,PIER=6.8,A=6.5,B=2.125,Y=2.4,RISE=3.1,R=1.775,BAYS=[4.625,8.875,13.125,17.375],PIERS=[6.75,11,15.25];
const round=t=>sqrt(max(0,1-t*t)),nave=x=>Y+RISE*round(x/A),aisle=x=>Y+R*round(x/B),teal=0x5fe0d0,moon=0xbfe0ff;
export const buildCrypt=inStages(function*(material){
 const root=new T.Group(),blocks=[],lamps=[],life=[];
 // shell and solid are mirrored in the wet floor, trim is not. Only solid throws shadows, or the vault would swallow them.
 const shell=new Stone(11),solid=new Stone(17),apse=new Stone(21),north=new Stone(23),middle=new Stone(27),south=new Stone(29),art=new Stone(31),trim=z=>z<4?apse:z<11?north:z<18?middle:south;
 const block=(a,b,c,d,h)=>blocks.push([a,b,c,d,h]),light=(g,x,y,z,e,c)=>{const p=g.world(x,y,z);lamps.push(c?[...p,e,c]:[...p,e])};
 const draw=(n,u,v,w,h,z,tone=1)=>{const [x,y,W,H]=cells[n],a=x/1024,b=(x+W)/1024,c=1-(y+H)/1024,d=1-y/1024;art.face([u-w/2,v-h/2,z],[u+w/2,v-h/2,z],[u+w/2,v+h/2,z],[u-w/2,v+h/2,z],tint(0xffffff,tone),.1,{uv:[[a,c],[b,c],[b,d],[a,d]]})};
 const lay=(n,x,z,w,l,turn=0,y=.013,tone=1)=>art.rotate(x,y,z,-PI/2,turn,0,()=>draw(n,0,0,w,l,0,tone));
 // Runs the same drawing in several builders that share a frame.
 const all=[shell,solid,apse,north,middle,south,art],frame=(x,y,z,turn,fn)=>{let k=0;const go=()=>k<all.length?all[k++].at(x,y,z,turn,go):fn();go()};

 yield;
 // --- Vaults, ribs and arcades ---
 for(const z of BAYS){
  const t=trim(z);shell.vault(MID,z,A,B,Y,RISE,deep,16);
  const line=(cx,a,rise,s,n)=>Array.from({length:n+1},(_,i)=>{const q=sin((i/n-.5)*PI);return [cx+a*q,Y+rise*round(q)+.02,z+s*B*q]});
  for(const s of [-1,1])t.rib(line(MID,A,RISE,s,24),.2,.15,stone);
  t.rotate(MID,Y+RISE-.02,z,PI,0,0,()=>{t.turn(0,0,0,[[0,.34],[.1,.36],[.15,.33],[.17,.25,.25,.7],[.2,.24]],stone,.1,14);t.turn(0,.2,0,[[0,.2],[.05,.17],[.07,.06],[.07,0]],pale,.12,10);for(let i=0;i<8;i++)t.leaf(i*PI/4,.06,.12,.2,.08,pale)});
  for(const s of [-1,1]){
   shell.vault(MID+s*7.95,z,.85,B,Y,R,deep,10);for(const q of [-1,1])t.rib(line(MID+s*7.95,.85,R,q,12),.12,.09,stone);
   frame(MID+s*PIER,0,z,-s*PI/2,()=>{
    t.arch(0,Y,0,R,R,.34,.66,15,pale,{back:true,key:.05});
    for(const f of [1,-1])shell.sheet(16,3,(u,v)=>{const x=B*sin((u-.5)*PI),lo=Y+sqrt(max(0,R*R-x*x)),hi=f>0?nave(A*x/B):aisle(x);return [x,lo+(max(lo,hi)-lo)*v,f*.3]},stone,-1,{flip:f<0,uv:(u,v,p)=>[(p[0]+z)*COURSE,p[1]*COURSE]});
    if(z>5)t.moss(-1.3,1.2,Y,.35,.62,mossy,x=>sqrt(max(0,R*R-x*x))+.05);
   });
  }
 }
 for(const z of [NORTH+.12,...PIERS,SOUTH-.12]){
  const t=trim(z);t.arch(MID,Y,z,A-.04,RISE-.32,.42,.52,27,pale,{back:true,key:.06,outer:false});
  for(const s of [-1,1])t.arch(MID+s*7.95,Y,z,.83,R-.2,.26,.34,9,stone,{back:true,outer:false});
 }
 for(const s of [-1,1]){
  for(const z of [NORTH,...PIERS,SOUTH]){const x=MID+s*PIER;(z===NORTH||z===SOUTH?trim(z):solid).pier(x,z,trim(z));block(x-.48,max(z-.48,NORTH),x+.48,min(z+.48,SOUTH),5)}
  // Flat piers on the aisle walls carry the other end of the ribs.
  for(const z of PIERS)frame(s<0?WEST:EAST,0,z,-s*PI/2,()=>{const t=trim(z);for(let i=0;i<7;i++)t.chip(0,.17+i*.3,0,i%2?.52:.44,.29,.1,tint(stone,.95+t.r()*.4));t.block(0,2.2,.02,.56,.1,.26,pale);t.block(0,2.31,.05,.64,.12,.32,pale)});
 }

 yield;
 // --- Things that repeat along the walls ---
 // Single stones that have worked loose from the courses.
 const loose=(t,x0,x1,y0,y1,n,ok=()=>true)=>{for(let i=0;i<n;i++){const two=t.r()<.3?2:1,w=(.26+t.r()*.3)*(two>1?1.3:1),x=x0+w/2+(x1-x0-w)*t.r(),y=(Math.round((y0+(y1-y0)*t.r())/ROW)+two/2)*ROW;if(ok(x,y))t.chip(x,y,0,w,ROW*two-.02,.015+t.r()*.035,tint(stone,.72+t.r()*.42))}};
 // An arched recess with a sill, wedge stones and, if asked for, a shelf.
 const niche=(t,x,w,y,d,{base=.3,shelf=0,seed=0,n=13,dark=.34}={})=>{
  shell.recess(x,w,y,d,deep,{base,seed,dark});shell.block(x,base/2,.04-d/2,w*2+.02,base,d+.1,tint(stone,.92),.05,.025);
  t.jambs(x,w,y,0,stone);t.arch(x,y,.02,w,w,.3,.16,n,pale,{key:.045});
  if(shelf)shell.block(x,shelf,.03-d/2,w*2,.1,d-.02,tint(pale,.9));
 };
 // Graves in rows, with ledges and thin shafts between them. Returns the names' places.
 const graves=(t,x,y,cols,rows,w,h,kinds='')=>{
  for(let j=0;j<rows;j++){for(let i=0;i<cols;i++){const k=kinds[j*cols+i],u=x+(i+.5)*w,v=y+j*(h+.07)+.07;
    t.loculus(u,v,w,h,k==='o'?'open':k==='b'?'broken':'closed');if(k!=='o'&&k!=='b')draw('plate'+(j*5+i*2+cols)%6,u,v+h*.5,w*.34,w*.142,-.022,.75+art.r()*.4)}
   t.block(x+cols*w/2,y+j*(h+.07)+.035,.03,cols*w+.06,.07,.14,tint(pale,.85+t.r()*.2))}
  const top=y+rows*(h+.07);t.block(x+cols*w/2,top+.05,.04,cols*w+.1,.1,.18,pale);
  for(let i=0;i<=cols;i++)t.turn(x+i*w,y+.07,.03,[[0,.05],[.05,.034],[top-y-.12,.034],[top-y-.07,.055]],tint(pale,.9),.1,7);
  return top+.1;
 };
 const candles=(t,x,y,z,n,q,e,o)=>{t.cluster(x,y,z,n,q,o);light(t,x,y+.3,z+(o?.out??0),e)};
 const pedestal=(x,z,h,n,e)=>{
  for(const [y,w,d,c] of [[.06,.44,.12,.8],[.15,.38,.06,1],[h/2+.05,.31,h-.24,.86],[h-.12,.37,.05,.9],[h-.05,.44,.1,1]])solid.box(x,y,z,w,d,w,tint(pale,c),.08);
  const t=trim(z);candles(t,x,h,z,n,.17,e,{tall:.27});for(let i=0;i<4;i++)t.at(x,0,z,i*PI/2,()=>t.face([-.1,.24,.158],[.1,.24,.158],[.1,h-.2,.158],[-.1,h-.2,.158],tint(stone,.55),.05));for(let i=0;i<5;i++){const a=t.r()*TAU;t.drip(x+.216*Math.sign(sin(a)),h-.002,z+(t.r()-.5)*.36,.05+t.r()*.16)}
  block(x-.22,z-.22,x+.22,z+.22,h);
 };

 yield;
 // --- Aisle walls, bay by bay ---
 const bays=[
  // Two chests above each other, candles at their feet.
  (t,f)=>{niche(t,0,1.3,1.6,.9,{shelf:1.14,seed:f});t.tomb(.12*f,.3,-.42,1.7,.6,.5);t.coffin(-.1*f,1.19,-.44,f>0?0:PI,.98);candles(t,-1.02*f,.3,-.14,4,.13,1.1,{tall:.24,out:.25});candles(t,1.0*f,1.19,-.2,3,.1,.9,{tall:.2,out:.25});for(let i=0;i<4;i++)t.drip(-1.1*f+i*.05,.3,.095,.06+t.r()*.12)},
  // The bone house: long bones below, a row of faces above.
  t=>{niche(t,0,1.3,1.6,.9,{shelf:1.1,seed:3});
   // Ends of thigh bones, packed like firewood, then skulls in a heap that has slipped now and then.
   for(let j=0;j<4;j++)for(let i=0;i<15;i++){const x=-1.14+i*.162+(j%2)*.08+(t.r()-.5)*.03,y=.345+j*.092+(t.r()-.5)*.02,k=1+t.r()*.4;for(const q of [-1,1])t.ball(x+q*.021*k,y+(t.r()-.5)*.01,-.1-t.r()*.05,.027*k,tint(0xb3a884,.42+t.r()*.5),.1,4,.025*k,.03)}
   const heap=(n,x0,x1,y,z,q)=>{for(let i=0;i<n;i++)if(t.r()<q)t.skull(x0+(x1-x0)*(i+.5+(t.r()-.5)*.5)/n,y+t.r()*.012,z-t.r()*.09,(t.r()-.5)*1.5,.9+t.r()*.2,{roll:(t.r()-.5)*.5,nod:(t.r()-.5)*.4,jaw:t.r()<.4})};
   heap(11,-1.18,1.2,.7,-.13,.93);heap(8,-.95,1.05,.83,-.24,.7);heap(5,-.5,.75,1.15,-.2,1);heap(3,-.28,.5,1.27,-.27,1);t.skull(.12,1.385,-.3,.25,1);t.bone([-.95,1.17,-.42],[-.5,1.18,-.3]);t.bone([-.9,1.19,-.5],[-.52,1.2,-.55]);t.urn(.98,1.15,-.5,1.05);candles(t,-1.0,1.15,-.1,3,.09,1,{tall:.17,out:.3})},
  // Fallen in: the arch has lost its head, roots and earth push through.
  t=>{niche(t,0,1.3,1.6,.9,{seed:5,dark:.26});
   t.sheet(12,5,(u,v)=>{const x=-1.28+2.56*u,q=sin(PI*u);return [x,.28+q*(1-v)*1.25*(.8+.2*sin(u*17))+.05*sin(u*31+v*9),-.86+v*1.02*(.6+.4*q)]},0x2e2a22,.02,{ao:(u,v)=>.5+.6*v});
   for(let i=0;i<20;i++){const x=(t.r()-.5)*2.3,v=t.r(),h=.12+t.r()*.2;t.rotate(x,.3+max(0,(1-v)*1.1*(1-abs(x)/1.5)),-.75+v*.9,t.r()-.5,t.r()*3,t.r()-.5,()=>t.block(0,0,0,h*1.5,h,h*1.2,tint(stone,.65+t.r()*.5),.05,.03))}
   for(let i=0;i<7;i++)t.root([(t.r()-.5)*2.1,2.3+t.r()*.4,-.5+t.r()*.3],[(t.r()-.5)*.6,-.7,.6],.02+t.r()*.018,1.2+t.r()*.9,.12);t.coffin(.5,.62,-.12,.35,.8,{lift:.8,cross:false});t.skull(.02,.4,.0,.6,1,{roll:.5})},
  // Nine names, one stone broken, one grave open.
  t=>{const top=graves(t,-1.32,.3,3,3,.88,.74,'cccbccoc');shell.block(0,.15,.03,2.7,.3,.16,tint(stone,.9));return top},
  // A chest whose lid was pushed aside, urns above.
  t=>{niche(t,0,1.3,1.6,.9,{shelf:1.2,seed:8});t.tomb(0,.3,-.42,1.8,.62,.52,{shift:.13});t.bone([.5,.86,-.2],[.72,.83,-.02]);t.skull(-.72,.3,-.02,.5,1);for(const [x,s] of [[-.95,1],[-.55,1.2],[-.1,.9],[.5,1.15],[.92,.95]])t.urn(x,1.25,-.42+t.r()*.12,s,s>1.1?0x52625c:0x75695a,s!==.9);candles(t,.98,.3,-.1,4,.12,1,{tall:.22,out:.25})},
  // An iron gate. Behind it a passage goes on into the dark.
  t=>{niche(t,0,1.05,1.85,2.6,{base:.02,seed:12,n:13,dark:.05});
   for(let i=0;i<13;i++){const x=(i-6)*.163,h=1.85+sqrt(max(0,1.05*1.05-x*x))-.05;t.rod([x,.02,-.2],[x,h,-.2],.014,iron,.6,5);if(i%2===0)t.turn(x,1.42,-.2,[[0,.014],[.03,.03],[.07,.02],[.12,0]],iron,.6,5)}
   for(const y of [.14,1.02,1.86])t.box(0,y,-.2,2.08,.05,.035,iron,.6);for(const s of [-1,1])t.ring(s*.42,1.44,-.2,.3,.013,iron,.6,8,0,PI);t.ring(0,2.2,-.2,.3,.015,iron,.6,14);t.ring(0,2.2,-.2,.2,.012,iron,.6,10,0,TAU,.1);
   t.box(.08,1.02,-.16,.17,.24,.07,0x3a3028,.5);t.box(.08,1,-.12,.03,.05,.012,0x0b0b0b,0);for(let i=0;i<6;i++)t.at(.08,.9-i*.05,-.13,i%2*PI/2,()=>t.ring(0,0,0,.022,.006,iron,.7,6));
   t.coffin(-.35,.02,-1.5,1.3,1);t.skull(.5,.02,-.55,-.3,1);t.bone([.2,.04,-.5],[.62,.03,-.75])}
 ];
 const order=[[3,0,1,2],[0,5,3,4]];
 for(const s of [-1,1])BAYS.forEach((z,i)=>frame(s<0?WEST:EAST,0,z,-s*PI/2,()=>{
  const t=trim(z),k=order[s<0?0:1][i],flat=k===3,gate=k===5;
  if(flat){shell.wall(-B,-1.32,aisle,stone,{seed:z});shell.wall(1.32,B,aisle,stone,{seed:z});shell.wall(-1.32,1.32,aisle,stone,{seed:z,base:2.7})}
  else shell.wall(-B,B,aisle,stone,{hole:{x:0,w:gate?1.05:1.3,y:gate?1.85:1.6},seed:z+s});
  bays[k](t,-s);loose(t,-B+.25,B-.25,.3,3.9,17,(x,y)=>y+.16<aisle(x)-.1&&(flat?abs(x)>1.55||y>2.95:abs(x)>1.8||y>3.4));
  if(!flat)t.moss(-1.2,1.1,1.6,.11,.45,mossy,x=>sqrt(max(0,(gate?1.1:1.69)-x*x))+.06);else t.moss(-1.3,1.3,2.68,.14,.4);
  draw('stain'+i%2,1.7,1.5,.5,1.7,.012);draw('stain'+(i+1)%2,-1.75,1.3,.5,1.9,.012);
 }));

 yield;
 // --- North wall, apse and altar ---
 frame(MID,0,NORTH,0,()=>{
  const t=apse;
  shell.wall(-A,-6.2,nave,stone,{seed:1});shell.wall(-6.2,-3,nave,stone,{seed:1,base:2.72});shell.wall(-3,3.8,nave,stone,{seed:1,hole:{x:0,w:2.5,y:2.3}});shell.wall(3.8,6.2,nave,stone,{seed:1,base:2.72});shell.wall(6.2,A,nave,stone,{seed:1});
  graves(t,-6.2,.3,4,3,.8,.74,'cocccccbcccc');graves(t,3.8,.3,3,3,.8,.74,'ccoccccbc');for(const [x,w] of [[-4.6,3.24],[5,2.44]])shell.block(x,.15,.04,w,.3,.18,tint(stone,.9));
  loose(t,-5.4,5.4,2.9,4.9,30,(x,y)=>y+.2<nave(abs(x)+.3)&&Math.hypot(x,y-2.3)>3.2);
  // The apse: round wall, half dome, ribs that meet above the eye.
  const at=u=>{const a=u*PI;return [2.5*cos(a),-2.5*sin(a)]};
  shell.sheet(18,3,(u,v)=>{const [x,z]=at(u);return [x,2.3*v,z]},deep,-1,{flip:true,uv:(u,v)=>[u*7.85*COURSE,v*2.3*COURSE],ao:(u,v)=>.8-.3*sin(u*PI)});
  shell.sheet(18,6,(u,v)=>{const [x,z]=at(u),q=cos(v*PI/2);return [x*q,2.3+2.5*sin(v*PI/2),z*q]},deep,-1,{flip:true,uv:(u,v)=>[u*7.85*COURSE,(2.3+v*3.9)*COURSE],ao:(u,v)=>.8-.3*sin(u*PI)});
  for(let i=1;i<6;i++){const a=i*PI/6;t.rib(Array.from({length:11},(_,j)=>{const b=j/10*PI/2*.96;return [2.5*cos(b)*cos(a),2.3+2.5*sin(b),-2.5*cos(b)*sin(a)]}),.13,.1,stone);t.turn(2.44*cos(a),.16,-2.44*sin(a),[[0,.1],[.12,.09],[.14,.07],[1.98,.07],[2.15,.13]],stone,.1,7)}
  shell.block(0,.08,-1.18,4.98,.16,2.6,tint(pale,.8));
  t.arch(0,2.3,.06,2.5,2.5,.46,.6,19,pale,{key:.1,back:true,rough:.035});t.arch(0,2.3,.0,2.94,2.94,.13,.24,25,stone,{rough:.01});
  for(const s of [-1,1]){for(let i=0;i<7;i++)shell.block(s*(2.74+(i%2)*.03),.16+i*.3,.06,i%2?.5:.56,.292,.62,tint(pale,.72+shell.r()*.4),.05,.02);shell.block(s*2.72,2.12,.1,.62,.08,.66,pale);shell.block(s*2.74,2.23,.12,.72,.14,.72,pale)}
  t.moss(-2.3,-.5,2.3,.4,.75,mossy,x=>sqrt(max(0,8.4-x*x)));t.moss(1.1,2.5,2.3,.4,.65,mossy,x=>sqrt(max(0,8.4-x*x)));
  organ(t);machinery(t);
 });
 // The eye in the wall behind the altar, framed by the pipes of an organ that never stood in a church.
 function organ(t){
  const z=-1.5;
  shell.block(0,1.5,z,1.5,3,.3,tint(pale,.86),.06,.03);for(let j=0;j<2;j++){t.arch(0,1.62,z+.16,.5-j*.12,.5-j*.12,.07,.06,9,pale,{rough:.004});for(const s of [-1,1])t.block(s*(.535-j*.12),.9,z+.16,.07,1.45,.06,pale)}
  t.at(0,3.12,z+.08,0,()=>{
   t.rotate(0,0,0,PI/2,0,0,()=>t.turn(0,0,0,[[-.24,.92],[.06,.92],[.12,.88],[.13,.82,.82,.8],[.09,.78,.78,.6],[.09,.7],[.13,.68],[.13,.64,.64,.8],[.07,.6,.6,.55],[.07,0]],pale,.1,24));
   for(const s of [-1,1])t.sheet(14,3,(u,v)=>{const q=sin(PI*u),x=(u-.5)*1.1;return [x,s*(.05+q*.24+v*.075),.09+.055*sin(PI*v)*(.3+.7*q)]},pale,.12,{flip:s<0});
   t.ball(0,0,.06,.2,tint(stone,1.2),.2,12,.2,.085);t.rotate(0,0,.12,PI/2,0,0,()=>t.turn(0,0,0,[[0,.125],[.028,.12],[.028,.095],[.018,.09],[.018,0]],0x2f8277,.75,16));t.ball(0,0,.135,.036,0x0c1514,.9,8);
   for(let i=0;i<16;i++)t.rotate(0,0,0,0,0,i*TAU/16,()=>t.face([-.022,.42,.075],[.022,.42,.075],[.006,i%2?.53:.575,.075],[-.006,i%2?.53:.575,.075],i%4?tint(pale,1.2):brass,i%4?.1:.7,{to:[0,0,1]}));
  });
  for(const s of [-1,1]){
   solid.box(s*1.5,.48,z+.12,1.4,.62,.5,tint(oldwood,.8),-2);solid.box(s*1.5,.81,z+.12,1.46,.05,.56,copper,.7);solid.box(s*1.5,.2,z+.12,1.46,.06,.56,0x3a2c22,-2);
   for(let i=0;i<8;i++){const x=s*(.92+i*.168),r=.078-i*.0035+(i%2)*.004,back=i%2?.02:.2,h=1.35+.17*i+(i%2?0:.5),c=tint(i===3||i===6?verdigris:copper,.8+solid.r()*.45);
    t.turn(x,.83,z+back,[[0,.02],[.26,r],[.27,r]],tint(c,.8),.7,9);t.turn(x,1.1,z+back,[[0,r],[h,r],[h,r*1.12],[h+.03,r*1.12],[h+.03,r*.84],[h-.05,r*.8,r*.8,.2]],c,.75,9);
    t.face([x-r*.6,1.17,z+back+r*1.01],[x+r*.6,1.17,z+back+r*1.01],[x+r*.6,1.22,z+back+r*1.01],[x-r*.6,1.22,z+back+r*1.01],0x0a0b0b,.1);t.face([x-r*.66,1.22,z+back+r*1.06],[x+r*.66,1.22,z+back+r*1.06],[x,1.36,z+back+r*1.03],[x,1.36,z+back+r*1.03],tint(c,1.3),.8)}
   t.box(s*1.5,1.86,z+.3,1.42,.05,.03,oldwood,-2);
   // Wind reaches the altar from both chests.
   t.pipe([[s*1.35,.5,z+.36],[s*1.35,.5,.0],[s*1.35,.24,.0],[s*1.35,.24,.42],[s*1.05,.24,.42],[s*1.05,.24,.62]],.055);t.gauge(s*1.9,.55,z+.38,.09);t.valve(s*1.35,.66,-.55,.09,0);
   candles(t,s*.55,.16,z+.55,4,.13,1.1,{tall:.42,out:.35});
  }
 }
 // What Vey bolted to the wall: a gear, a riveted riser and two lamps on elbows.
 function machinery(t){
  t.cog(-4.75,3.5,.12,.44,16);t.rod([-4.75,3.5,0],[-4.75,3.5,.2],.05,iron,.6,7);t.cog(-4.17,3.86,.1,.23,10,verdigris);t.rod([-4.17,3.86,0],[-4.17,3.86,.17],.03,iron,.6,6);
  t.pipe([[-6.15,2.95,.12],[-5.4,2.95,.12],[-5.4,3.28,.12],[-5.75,3.28,.12]],.05);t.pipe([[-6.15,2.86,.14],[-3.3,2.86,.14],[-3.3,4.1,.14],[-3.05,4.45,.14],[-2.4,5.0,.14]],.06);
  t.pipe([[-3.3,3.45,.14],[-3.3,3.45,.52],[-3.3,3.25,.52]],.04);t.lantern(-3.3,3.24,.52,1.02);light(t,-3.3,2.9,.55,2.7);t.valve(-3.3,3.8,.2,.1);
  const x=3.42,h=4.55;solid.turn(x,0,.2,[[0,.27],[.3,.27],[.34,.23],[.36,.17]],pale,.1,8,PI/8);solid.turn(x,.36,.2,[[0,.155],[h-.36,.155]],copper,.62,12);
  for(let i=0;i<6;i++){const y=.45+i*.78;t.turn(x,y,.2,[[-.05,.155],[-.05,.18],[.05,.18],[.05,.155]],tint(copper,i===3?.9:.68),.7,11);for(let j=0;j<8;j++){const a=j*PI/4+.2;t.box(x+.183*sin(a),y,.2+.183*cos(a),.022,.022,.022,brass,.6)}}
  for(let i=0;i<13;i++)t.box(x-.05,.6+i*.29,.2+.148,.02,.02,.016,brass,.6);
  t.pipe([[x,3.5,.3],[x,3.5,.68],[x,3.27,.68]],.04);t.lantern(x,3.26,.68,1.02);light(t,x,2.92,.71,2.7);
  t.pipe([[x,3.0,.2],[5.9,3.0,.14],[5.9,2.0,.14]],.055);t.gauge(4.4,3.22,.1,.13);t.rod([4.4,3.0,.14],[4.4,3.14,.12],.018,brass,.8,5);t.valve(x,1.55,.42,.13,0);
 }
 // The altar. The middle stays free for the music box.
 frame(MID,0,3.5,0,()=>{
  const t=apse,c=tint(pale,.92);
  solid.box(0,.06,0,2.8,.12,1,tint(pale,.75),.07);solid.box(0,.5,-.02,2.6,.78,.88,stone,.05);solid.block(0,.17,0,2.72,.1,.94,pale);
  solid.box(0,.9,0,2.7,.05,.94,tint(pale,.8),.07);solid.box(0,.97,0,2.8,.1,1,c,.12);block(11.6,3,14.4,4,1.02);
  for(let i=0;i<7;i++){const x=(i-3)*.36;t.arch(x,.62,.43,.115,.17,.035,.06,6,pale,{rough:.003});for(const s of [-1,1])t.turn(x+s*.15,.22,.43,[[0,.024],[.36,.02],[.4,.032]],pale,.1,5);t.face([x-.115,.23,.425],[x+.115,.23,.425],[x+.115,.7,.425],[x-.115,.7,.425],tint(deep,.55),.04)}
  // Choir cloth over the front, with folds, a lost corner and a border of gold thread.
  const fold=(u,v)=>{const x=-.86+1.72*u,w=v**.7;return [x*(1+.03*w),1.031-(.6+.05*sin(u*9)+(u>.86?-.16*(u-.86)/.14:0))*v,.517+w*.038*(1+sin(u*27+1.2*sin(u*5)))+.012*sin(u*61)*v]},wine=0x7d4038;
  t.sheet(40,5,(u,v)=>fold(u,1-v),wine,.1,{ao:(u,v)=>1.3+.75*sin(u*27+1.2*sin(u*5))*(1-v)**.5});
  t.sheet(8,3,(u,v)=>[-.86+1.72*u,1.025+.004*sin(u*14+v*5),.515-.86*v],wine,.1,{ao:(u,v)=>.92+.08*sin(u*19+v*7)});
  {const [x,y,W,H]=cells.lace,p=(u,v)=>{const q=fold(u,.66+.34*v);return [q[0],q[1],q[2]+.006]};for(let i=0;i<16;i++){const a=i/16,b=(i+1)/16,U=u=>(x+W*((u*2)%1||(u?1:0)))/1024,V=v=>1-(y+H*v)/1024;let ua=U(a),ub=U(b);if(ub<ua)ua=x/1024;art.face(p(a,1),p(b,1),p(b,0),p(a,0),0xffffff,.4,{uv:[[ua,V(1)],[ub,V(1)],[ub,V(0)],[ua,V(0)]]})}}
  candles(t,-1.08,1.02,.02,8,.2,2.2,{tall:.34});candles(t,1.1,1.02,-.02,7,.19,2.1,{tall:.32});
  for(const [x,z,n] of [[-1.2,.5,5],[1.16,.5,4]])for(let i=0;i<n;i++)t.drip(x+(i-n/2)*.055,1.02,z+.004,.05+t.r()*.2,.013);
  // Two brass sticks that once belonged to the church above.
  for(const [x,z] of [[-.68,-.3],[.72,-.32]]){t.turn(x,1.025,z,[[0,.075],[.02,.075],[.035,.04],[.06,.018],[.12,.03],[.15,.016],[.24,.014],[.26,.04],[.275,.045],[.28,.02]],tint(brass,.55),.9,10,0,true);t.candle(x,1.3,z,.17,.017)}
  // The photograph of Ada, a page of her song, flowers that have dried, her doll and ribbon.
  t.rotate(-.47,1.158,-.12,-.22,.3,0,()=>{t.box(0,0,-.008,.2,.262,.016,0x3b2618,.3);for(const s of [-1,1]){t.box(s*.096,0,.002,.018,.27,.022,brass,.8);t.box(0,s*.127,.002,.2,.018,.022,brass,.8)}art.rotate(-.47,1.158,-.12,-.22,.3,0,()=>draw('photo',0,0,.176,.238,.003,1.3));t.rod([0,.06,-.01],[0,-.12,-.11],.006,0x3b2618,.2,4)});
  for(const [n,x,z,a,y] of [['score0',-.6,.22,.3,1.034],['score1',-.5,.31,-.12,1.036],['note',.66,.3,-.35,1.034]])art.rotate(x,y,z,-PI/2,a,0,()=>draw(n,0,0,n==='note'?.17:.17,n==='note'?.125:.235,0,1.15));
  t.at(.52,1.04,.24,.9,()=>{for(let i=0;i<9;i++){const a=(i-4)*.07,l=.2+t.r()*.07,b=[sin(a)*l,.012+t.r()*.03,-cos(a)*l];t.rod([0,.01,.03],b,.0028,0x5b5a34,0,3);t.ball(...b,.014+t.r()*.007,[0x7a4a48,0x8a7650,0x6d5668][i%3],0,5);if(i%2)t.face([b[0]*.5,.02,b[2]*.5],[b[0]*.5+.03,.03,b[2]*.5-.02],[b[0]*.5+.02,.03,b[2]*.5-.05],[b[0]*.5,.024,b[2]*.5-.03],0x55582f,0,{to:[0,1,0]})}t.ring(0,.012,0,.014,.004,0x7f98a0,.2,8)});
  t.rotate(.5,1.03,-.2,-.12,-.42,.06,()=>{
   t.turn(0,0,0,[[0,.078,.066,.7],[.02,.08,.07,.8],[.1,.044,.036],[.135,.03,.026],[.15,.018,.018,.7]],0x73868a,.05,10,0,true);t.ball(0,.185,0,.04,0xc5b08a,.1,9,.044,.038);t.ball(0,.198,-.012,.044,0x5a3a22,.05,8,.042,.038);
   for(const s of [-1,1]){t.rod([s*.03,.128,0],[s*.07,.06,.035],.011,0x73868a,0,5,.009);t.rod([s*.03,.02,.06],[s*.04,.008,.125],.012,0xc5b08a,0,5);t.ball(s*.04,.012,.13,.014,0x2a2220,.3,5);t.rod([s*.04,.19,0],[s*.052,.12,.012],.011,0x5a3a22,0,5,.006);t.ball(s*.015,.187,.037,.0045,0x14100c,.8,4)}
  });
  t.sheet(18,1,(u,v)=>[.3+.2*u+.018*sin(u*9),1.036+.009*sin(u*13),.36-.24*u+.05*sin(u*7)+.024*v],0x9cc0cc,.3,{flip:true,ao:(u,v)=>.8+.25*sin(u*13)});
 });
 lamps.push([MID,1.15,5.9,1.3,teal]);
 pedestal(10.25,4.5,.78,5,1.5);pedestal(9.72,4.28,.46,4,0.01);pedestal(15.75,4.5,.78,5,1.5);pedestal(16.28,4.3,.5,4,0.01);
 pedestal(6.2,7.52,.72,5,1.3);pedestal(19.8,7.52,.62,4,1.3);pedestal(6.2,14.45,.62,4,1.2);pedestal(19.8,11.78,.74,5,1.2);

 yield;
 // --- Ends of the aisles ---
 for(const s of [-1,1]){
  // North: a veiled saint in the west, an empty stand and urns in the east.
  frame(MID+s*7.95,0,NORTH,0,()=>{
   const t=apse;shell.wall(-.85,.85,x=>Y+R*round(x/.85),stone,{seed:s*4,hole:{x:0,w:.52,y:1.75}});niche(t,0,.52,1.75,.62,{base:.42,n:9,seed:s});
   t.moss(-.5,.5,1.75,.1,.4,mossy,x=>sqrt(max(0,.55-x*x)));
   if(s<0)saint(t);else{t.block(0,.62,-.28,.44,.4,.4,pale);t.urn(0,.82,-.28,1.5,0x52625c);t.skull(-.32,.42,-.04,.4);t.skull(.33,.42,-.08,-.5)}
   candles(t,s*-.28,.42,.0,4,.1,1.3,{tall:.2,out:.3});
  });
  frame(MID+s*7.95,0,SOUTH,PI,()=>{const t=south;shell.wall(-.85,.85,x=>Y+R*round(x/.85),stone,{seed:s*7,hole:{x:0,w:.5,y:1.5}});niche(t,0,.5,1.5,.5,{base:.7,n:9,seed:s*2});for(const [x,q] of [[-.22,1.1],[.2,.85]])t.urn(x,.7,-.22,q,q>1?0x75695a:0x52625c);if(s>0)t.skull(.02,.7,-.02,.2);draw('stain0',0,1.0,.9,1.9,.09)});
 }
 function saint(t){
  t.at(0,.42,-.3,0,()=>{
   t.turn(0,0,0,[[0,.21],[.08,.21],[.1,.18],[.12,.17]],pale,.1,8,PI/8);const g=tint(pale,1.05);
   t.sheet(26,9,(u,v)=>{const a=u*TAU,h=v*1.02,w=.17-.05*v+.03*sin(v*PI)-.07*max(0,v-.72)/.28,q=w*(1+.09*sin(a*9+v*2)*(1-v*.8));return [q*sin(a),.12+h,q*.82*cos(a)]},g,.08,{ao:(u,v)=>.68+.32*sin(u*TAU*9+v*2+1)*(1-v)+.2*v});
   t.sheet(16,8,(u,v)=>{const a=u*TAU,p=v*PI*.56,q=.1*(cos(p)+.35*(1-v)),f=max(0,cos(a));return [q*1.02*sin(a),1.1+.2*sin(p)+.04*v,q*cos(a)+.03*f*(1-v)]},g,.08,{ao:(u,v)=>.6+.5*v});
   t.ball(0,1.21,.045,.07,tint(pale,.85),.1,9,.085,.055);for(const s of [-1,1])t.rod([s*.13,.94,.02],[s*.03,.84,.16],.045,g,.08,7,.032);t.ball(0,.86,.17,.045,pale,.1,7,.055,.035);t.ring(0,1.25,-.07,.19,.012,brass,.6,18);
  });
 }

 yield;
 // --- South wall and the stairs ---
 frame(MID,0,SOUTH,PI,()=>{
  const t=south;
  shell.wall(-A,-5.9,nave,stone,{seed:2});shell.wall(-5.9,-3.26,nave,stone,{seed:2,base:2.72});shell.wall(-3.26,A,nave,stone,{seed:2,hole:{x:0,w:1.2,y:1.8}});
  graves(t,-5.9,.3,3,3,.88,.74,'ccbccccoc');shell.block(-4.58,.15,.04,2.7,.3,.18,tint(stone,.9));
  t.jambs(0,1.2,1.8,0,pale,.4,.08);t.arch(0,1.8,.05,1.2,1.2,.36,.3,13,pale,{key:.09,rough:.03});for(const s of [-1,1])t.block(s*1.44,1.76,.09,.56,.12,.36,pale);
  t.moss(-1.2,1.2,1.8,.24,.45,mossy,x=>sqrt(max(0,2.3-x*x)));loose(t,-5.2,5.4,.3,4.8,40,(x,y)=>y+.2<nave(abs(x)+.35)&&(abs(x)>2||y>3.6)&&(x>-3||y>3)&&!(x>2.6&&x<5&&y<2.9));
  t.block(0,4.02,.05,1.9,.78,.12,pale,.06);draw('motto',0,4.02,1.72,.6,.113,1.05);t.block(0,4.46,.08,2.1,.1,.24,pale);for(const s of [-1,1]){t.skull(s*1.18,3.78,.1,s*.2,1.5,{jaw:false});t.block(s*1.18,3.7,.08,.34,.13,.26,pale)}
  // A wall tomb with an epitaph, and a chest in front of it.
  t.block(3.8,1.72,.03,1.7,1.5,.1,tint(pale,.8));t.block(3.8,2.53,.06,1.9,.12,.2,pale);t.block(3.8,.94,.06,1.9,.1,.2,pale);t.arch(3.8,2.59,.03,.75,.42,.12,.12,11,pale);draw('slab0',3.8,1.72,1.0,1.36,.09,.95);
  for(const s of [-1,1]){t.turn(3.8+s*.72,1,.1,[[0,.08],[.06,.06],[1.35,.055],[1.42,.085]],pale,.1,8)}
  // Roots have found the south-west corner.
  for(let i=0;i<8;i++)t.root([1.9+t.r()*2.6,4.5-t.r()*.5,.05],[(t.r()-.5)*.9,-.7,.1],.018+t.r()*.022,1.4+t.r()*1.2,.14);
 });
 south.at(8.9,0,19.02,.04,()=>{south.tomb(0,0,0,1.75,.62,.56,{shift:.1});candles(south,-.55,.735,.08,4,.12,1.1,{tall:.18})});block(7.95,18.66,9.85,19.4,.75);
 // Twenty steps up into the night, worn hollow in the middle.
 const STEP=.18,TREAD=.27,Z0=19.52,slope=STEP/TREAD;
 for(let i=0;i<19;i++)shell.at(MID,0,Z0+i*TREAD,PI,()=>{const y=(i+1)*STEP,c=tint(pale,.74+shell.r()*.3);
  shell.sheet(8,1,(u,v)=>{const x=(u-.5)*2.46;return [x,y-STEP*(1-v)-(.022+.012*sin(i*3))*(1-(x/1.23)**2)*v,0]},c,.08,{ao:(u,v)=>.34+.4*v});
  shell.sheet(8,1,(u,v)=>{const x=(u-.5)*2.46;return [x,y-(.022+.012*sin(i*3))*(1-(x/1.23)**2)*(1-v*.5),-TREAD*1.02*v]},c,.14,{ao:(u,v)=>1.4-.7*v})});
 const END=Z0+19*TREAD,open=21.9;
 for(const s of [-1,1])shell.sheet(10,5,(u,v)=>[MID+s*1.21,v*(2.6+u*4.8),SOUTH+u*(END+.6-SOUTH)],stone,-1,{flip:s<0,uv:(u,v,p)=>[p[2]*COURSE,p[1]*COURSE],ao:(u,v,p)=>.9});
 shell.sheet(12,3,(u,v)=>{const a=u*PI;return [MID+1.2*cos(a),1.8+1.2*sin(a)+v*(open-SOUTH)*slope,SOUTH+v*(open-SOUTH)]},stone,-1,{uv:(u,v)=>[v*2.4*COURSE,u*3.8*COURSE],ao:(u,v)=>.6+.3*v});
 // The night above: pale sky and the black edge of the ruin.
 shell.face([14.4,3.1,END+.6],[11.6,3.1,END+.6],[11.6,7.4,END+.6],[14.4,7.4,END+.6],0x5d8a9a,1.25,{to:[0,0,-1]});shell.face([11.6,7.4,open-.2],[14.4,7.4,open-.2],[14.4,7.4,END+.7],[11.6,7.4,END+.7],0x7fa9b6,1.5,{to:[0,-1,0]});
 shell.sheet(26,1,(u,v)=>{const x=14.4-2.8*u,q=abs(u*2-1),h=.25+1.9*q**1.7+.16*sin(floor(u*13)*4.1)*(1-q*.4);return [x,3.2+h*v,END+.35]},0x0e161a,0);
 lamps.push([MID,4.1,22.4,3.4,moon],[MID,2.3,19.9,2.2,moon]);
 for(const [x,i,n] of [[12.02,1,3],[13.96,2,3],[12.05,4,2],[13.98,6,2]])candles(south,x,(i+1)*STEP,Z0+(i+.42)*TREAD,n,.07,i===2||i===1?.9:.35,{tall:.2});
 candles(south,11.35,0,19.2,4,.13,1.1,{tall:.2});candles(south,14.7,0,19.22,3,.11,.9,{tall:.16});

 yield;
 // --- Hanging lamps ---
 const hang=(x,z)=>{const t=trim(z);t.chain(x,Y+R,3.3,z);t.lantern(x,3.3,z);lamps.push([x,2.95,z,3])};
 hang(19.8,8.875);hang(6.2,13.125);hang(19.8,17.375);hang(6.2,17.375);hang(19.8,13.125);
 // One of them swings, as if somebody had just passed.
 const swing=new Stone(41);swing.chain(0,0,-.88,0);swing.lantern(0,-.88,0);lamps.push([6.2,2.95,8.875,3]);

 yield;
 // --- Along the floor ---
 const r=rnd(612);
 for(const [n,x,z,a] of [[0,13,16.6,.02],[1,11.5,14.5,-.03],[2,13.05,12.3,-.015],[3,14.7,14.1,.04],[1,9.2,11.3,.03],[0,16.6,10.6,-.05],[3,9.5,16.3,-.02],[2,17.3,16.4,.03],[3,11.2,10.2,.02]]){
  south.rotate(x,.006,z,0,a,0,()=>south.box(0,0,0,.98,.016,1.98,0x55585a,.3));lay('slab'+n,x,z,.96,1.96,a,.0155,1.15+r()*.25)}
 for(let i=0;i<26;i++){const x=6.9+r()*12.2,z=5+r()*13.6,s=1.1+r()*1.6;lay('ash'+i%2,x,z,s*1.3,s,r()*TAU,.0165,.5+r()*.22)}
 for(const [x,z] of [[16.4,18.8],[10.7,18.7],[13,18.3],[20.9,18.2],[4.9,16.2],[5,9.6],[21,12.6],[4.95,12.3],[21.1,14.2],[7.4,3.3],[16.4,3.2]])lay('ash'+(r()<.5?0:1),x,z,2.2,1.4,r()*.6,.0165,.8);
 for(const [x,z] of [[8.2,9.8],[15.4,12.4],[18.4,13.6],[12.2,17.6],[8.4,14.2],[16.2,8.6]])lay('crack'+(r()<.5?0:1),x,z,1.5+r()*.8,1.5+r()*.8,r()*TAU,.017,.8);
 // Small rubble where nobody walks.
 const rubble=(x,z,n,s,q=.4)=>{const t=trim(z);for(let i=0;i<n;i++){const a=t.r()*TAU,u=sqrt(t.r())*q,h=s*(.35+t.r()*.65);t.rotate(x+u*sin(a),h*.3,z+u*cos(a),t.r()*.6-.3,t.r()*3,t.r()*.6-.3,()=>t.block(0,0,0,h*1.5,h,h*1.2,tint(stone,.6+t.r()*.5),.05,h*.14))}};
 rubble(4.62,17.2,9,.22,.32);rubble(4.5,18.6,7,.2,.3);rubble(21.4,5.9,5,.12,.25);rubble(20.9,19.15,8,.2,.3);rubble(8.7,2.85,5,.12,.3);block(4.2,16.8,4.72,17.7,.4);
 // Two feeders run along the foot of the west wall to the altar, one in the east.
 north.pipe([[4.32,.12,10.9],[4.32,.12,2.78],[6.9,.12,2.78]],.05,{joints:2.1});north.pipe([[4.32,.25,9],[4.32,.25,2.7],[7,.25,2.7]],.035,{joints:2.4,col:verdigris});
 south.pipe([[21.68,.12,19.3],[21.68,.12,11]],.05,{joints:2.1});north.pipe([[21.68,.12,11],[21.68,.12,7]],.05,{joints:2.1});
 // Vey's workbench: a crate of pipe ends, a wrench, oil.
 apse.at(17.7,0,3.05,-.06,()=>{const t=apse;t.box(0,.27,0,.9,.5,.5,oldwood,-2);for(const x of [-.36,.36])t.box(x,.27,.255,.08,.54,.03,tint(oldwood,1.3),-2);t.box(0,.53,0,.98,.04,.58,tint(oldwood,1.15),-2);
  for(const [x,z,a,l] of [[-.2,.05,.3,.5],[-.12,-.1,.1,.42],[-.25,-.05,-.2,.36]])t.at(x,.6,z,a,()=>{t.rod([-l/2,0,0],[l/2,0,0],.042,copper,.75,8);t.flange([l/2,0,0],[1,0,0],.04);t.flange([-l/2,0,0],[1,0,0],.04)});
  t.turn(.32,.55,.05,[[0,.055],[.09,.055],[.13,.02],[.2,.012]],0x5a6a60,.7,8);t.rod([.1,.565,.2],[.3,.565,.16],.014,iron,.7,5);t.ring(.33,.565,.155,.03,.012,iron,.7,8,.6,5.4)});block(17.2,2.78,18.2,3.35,.6);

 yield;
 // --- Walls the hero and the camera feel ---
 block(2,-1,3.2,24.6,6);block(3.2,-1,WEST,24.6,6);block(EAST,-1,23,24.6,6);block(3.2,-1,10.5,NORTH,6);block(15.5,-1,23,NORTH,6);block(10.5,-1,15.5,1.3,6);
 block(3.2,SOUTH,11.8,24.6,6);block(14.2,SOUTH,23,24.6,6);block(11.8,19.62,14.2,20.4,.5);block(11.8,20.4,14.2,21.5,1.2);block(11.8,21.5,14.2,24.6,6);

 yield;
 // --- Baked light, meshes, movement ---
 for(const g of [shell,solid,apse,north,middle,south])g.bathe(lamps,{gain:1.15,cold:.9,floor:.95});
 const lit=[apse,north,middle,south].flatMap(g=>g.flames);
 const put=(g,shadow,plain,name)=>{const m=g.make(material,root,shadow);m.name=name;if(!plain)m.layers.set(1);return m};
 put(shell,false,true,'Walls and vaults');const body=put(solid,true,true,'Piers and altar');put(apse,false,false,'Carving, altar');put(north,false,false,'Carving, north');put(middle,false,false,'Carving, middle');put(south,false,false,'Carving, south');
 const lamp=new T.Group();lamp.position.set(6.2,Y+R,8.875);root.add(lamp);swing.make(material,lamp,false).name='Swinging lamp';
 const sheet=drawings(),drawn=new T.MeshPhongMaterial({map:sheet,vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,specular:0x2a3032,shininess:30});if(sheet)sheet.colorSpace=T.SRGBColorSpace,sheet.anisotropy=8;
 // Moonlight in the damp air of the stairs.
 const beam=new Stone(3);for(const [o,k] of [[0,1],[.35,.8],[.75,.6]])beam.sheet(8,8,(u,v)=>[MID+(u-.5)*(2.1+.5*v),5.3-5.25*v,23.5-o-(5.4+o*.4)*v],(u,v)=>new T.Color(0x9fd0e6).multiplyScalar(.16*k*sin(u*PI)**1.5*(1-v)**.8*min(1,v*5)),0,{ao:()=>1});
 const shine=beam.make(new T.MeshBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false}),root,false);shine.name='Moonlight on the stairs';shine.layers.set(1);
 const flat=art.make(drawn,root,false);flat.name='Inscriptions and stains';flat.renderOrder=-1;flat.layers.set(1);
 for(const [x,y,z,g=0] of [[9.4,4.7,6.75,0],[16.9,4.7,11,0],[4.9,4.05,8.9,0],[20.9,4.1,15.2,0],[11.2,5.1,15.25,0],[14.6,5.0,4.7,0]])life.push([1,x,y,z,g]);
 const ring=eyeCircle(material,root);const flicker=flames(root,lit),alive=quietLife(root,life,material.userData.noise),scurry=rat(root,material,15.1,18.9,19.24);
 let glow=0;const spot=lamps.findIndex(l=>l[4]===teal);
 const world={root,blocks,lamps,room:true,weather:'ash',span:[4,.5,22,19.5],grounds:[['stone',[[2,-.2,24,19.6]]]],
  mood:{fog:0x1c3039,low:0x24434c,east:0x2c4a4c,density:.03,air:[1,.1,0,.2],from:[4,24,12],sun:0x9fd0d0,sunlight:.8,hemi:[0x8ab4c0,0x567676,1.3],env:.3,lamps:2.2,up:0,lamp:1.2,exposure:1.38},
  eye(k){glow=k;ring(k)},
  update(dt,t){
   material.userData.clock.value=t;flicker(t);alive(t);scurry(t);ring.pulse(t);
   // The nearest lamps also shine for real. The one over the eye goes out with it.
   if(world.flares)world.flares[spot].lum=1.3*glow;
   lamp.rotation.set(.045*sin(t*1.63),0,.07*sin(t*1.47+.4));
   // Only lamps with glass carry a wide halo. Candles have their own, and moonlight has none.
   if(world.flares&&!world.dressed){world.dressed=true;for(const f of world.flares)f.glowball.visible=f.lum>2.4&&f.col!==moon;
    // In one room only the piers hide anything, so nothing else needs to write its depth first.
    world.depths=world.depths?.filter(d=>d.parent===body||d.removeFromParent()&&false)}
  }};
 return world;
});
// The eye before the altar: a round of dark flagstones, grooves, and an inlay of its own that can go out.
export function eyeCircle(material,root){
 const x=MID,z=7.3,bed=new Stone(5),ink=new Stone(6);
 const band=(g,r0,r1,y,col,k,n=64,a=0,b=TAU)=>g.sheet(n,1,(u,v)=>{const t=a+(b-a)*u,q=r1+(r0-r1)*v;return [x+q*sin(t),y,z+q*cos(t)]},col,k);
 const stroke=(pts,w,both=true)=>{for(const [g,y,q,c,k] of both?[[bed,.0125,w*1.9,0x0a1213,.3],[ink,.015,w,0xffffff,.4]]:[[ink,.015,w,0xffffff,.4]])for(let i=1;i<pts.length;i++){const [a,b]=pts[i-1],[c2,d]=pts[i],l=Math.hypot(c2-a,d-b)||1,u=-(d-b)/l*q/2,v=(c2-a)/l*q/2;g.face([x+a+u,y,z+b+v],[x+c2+u,y,z+d+v],[x+c2-u,y,z+d-v],[x+a-u,y,z+b-v],c,k,{to:[0,1,0]})}};
 const arc=(r,a,b,n)=>Array.from({length:n+1},(_,i)=>{const t=a+(b-a)*i/n;return [r*sin(t),r*cos(t)]});
 band(bed,0,1.87,.007,0x1a2426,.2,36);
 for(const [r0,r1,n] of [[1.275,1.85,18],[.5,1.255,10],[.02,.485,5]])for(let i=0;i<n;i++){const a=(i+.02)*TAU/n,b=(i+.98)*TAU/n;bed.sheet(4,1,(u,v)=>{const t=a+(b-a)*u,q=r1+(r0-r1)*v;return [x+q*sin(t),.0095,z+q*cos(t)]},tint(0x9a9f9d,.62+bed.r()*.45),-1,{uv:bed.stoneAt()})}
 for(const [q,w] of [[1.5,.036],[1.32,.018]])stroke(arc(q,0,TAU,64),w);
 const lid=s=>Array.from({length:25},(_,i)=>{const u=i/24*2-1;return [u*1.02,s*.47*(1-Math.abs(u)**1.9)]});stroke(lid(1),.032);stroke(lid(-1),.032);
 stroke(arc(.36,0,TAU,32),.026);stroke(arc(.27,0,TAU,28),.012);band(ink,.0,.13,.015,0xffffff,.4,20);
 for(let i=0;i<16;i++){const a=i*TAU/16,big=i%4===0,p=(q,o=0)=>[q*sin(a)+o*cos(a),q*cos(a)-o*sin(a)];
  stroke([p(big?1.22:i%2?1.44:1.38),p(big?1.78:i%2?1.56:1.62)],big?.026:.018);if(big){stroke([p(1.7,-.07),p(1.7,.07)],.02);stroke([p(1.14),p(1.2,.045),p(1.26)],.014,false);stroke([p(1.14),p(1.2,-.045),p(1.26)],.014,false)}}
 // Letters nobody has read for three hundred years.
 for(let i=0;i<32;i++){const a=(i+.5)*TAU/32,p=(u,v)=>[(1.41+v)*sin(a)+u*cos(a),(1.41+v)*cos(a)-u*sin(a)],m=[[[-.02,-.03],[.0,.035],[.02,-.03]],[[0,-.035],[0,.035],[.022,.01]],[[-.02,.03],[.02,.03],[-.02,-.03],[.02,-.03]],[[.018,.03],[-.018,0],[.018,-.03]]][(i*7)%4];stroke(m.map(q=>p(...q)),.009,false)}
 for(let i=0;i<14;i++){const u=(i-6.5)/7.2,y=.47*(1-Math.abs(u)**1.9);stroke([[u*1.02,-y-.05],[u*1.12,-y-.05-.09*(1-Math.abs(u)*.5)]],.013,false)}
 const floor=bed.make(material,root,false);floor.name='Bed of the eye';floor.layers.set(1);
 const m=new T.MeshPhongMaterial({color:0x2b6a63,specular:0x5b8f88,shininess:60,emissive:0x35d8c4,emissiveIntensity:0});
 const inlay=ink.make(m,root,false);inlay.name='Teal inlay';let k=0;
 const set=v=>{k=v};set.pulse=t=>{m.emissiveIntensity=k*(1.5+.22*sin(t*1.1)+.08*sin(t*3.7))};return set;
}
