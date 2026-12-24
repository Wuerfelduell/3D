import * as T from 'three';
import {PI,TAU,rnd,tint} from './carve.js';
import {Stone,COURSE,flames} from './crypt-craft.js';
import {brass,gild} from './iron.js';
import {quietLife} from './life.js';

import {lattice,chair} from './warehouse-craft.js';
import {drape,swag} from './lumen-craft.js';
import {paper,damask,stripes,panels,dustSheet,frame,stand,sheetMusic,hearth,longClock,jar,bed,rockingHorse,dollhouse,toy,linen,walnut,cream} from './house-craft.js';
import {inStages} from './stages.js';
const {sin,cos,abs,max,min,floor}=Math;
// The Veys' house at night: a parlour that sleeps under dust sheets, and behind a
// double door the room of the dead child, just as it was, in the moonlight.
// house-craft.js holds the pieces.
const X0=3,X1=24.4,Z0=3,Z1=15,H=3.7,M0=13,M1=13.3,GAP=[8.6,10.8],TALL=2.62;
const W=.78,SILL=.55,SPRING=2.25;
export const buildHouse=inStages(function*(material){
 const root=new T.Group(),blocks=[],lamps=[],life=[],r=rnd(1838);
 const shell=new Stone(3),skin=new Stone(5),skinEast=new Stone(7),west=new Stone(9),mid=new Stone(11),east=new Stone(13),glass=new Stone(15),cloth=new Stone(17),veil=new Stone(19);
 const block=(...a)=>blocks.push(a),brick=0x6e5a50;
 yield;
 // --- Walls. Each has an origin, a turn, its length and what opens in it ---
 const old=damask(0x3d5248,0x6c6c4c),child=stripes(0x93a3a6,0xb8969a),wood=0x3c4a46,white=0x8d8c84;
 const night=(x,y)=>tint(0x4a6690,.62+.3*sin(x*1.3+y*1.9)*sin(y*1.1)+.1*y).lerp(tint(0x8fb0c4,1),max(0,.5-abs(y-2.3))*.7);
 // [x, z, turn, half length, windows, doors, room]
 const walls=[
  [8,Z0,0,5,[],[],0],[X0,9,PI/2,6,[-.9],[],0],[8,Z1,PI,5,[-2.9,3.5],[[.8,.62,2.25]],0],[M0,9,-PI/2,6,[],[[.7,1.1,TALL]],0],
  [18.85,Z0,0,5.55,[],[],1],[M1,9,PI/2,6,[],[[-.7,1.1,TALL]],1],[18.85,Z1,PI,5.55,[-3.1,.0,3.1],[],1],[X1,9,-PI/2,6,[-2.2,.5,3.2],[],1]];
 for(const [i,[x,z,a,l,wins,doors,kid]] of walls.entries()){
  const g=kid?skinEast:skin,f=kid?east:x<8.5&&i!==0?west:mid,on=(m,fn)=>m.at(x,0,z,a,fn);
  on(shell,()=>{const cuts=[-l,...[...wins,...doors.map(d=>d[0])].sort((p,q)=>p-q),l],edges=[-l];for(let j=1;j<cuts.length-2;j++)edges.push((cuts[j]+cuts[j+1])/2);edges.push(l);
   if(cuts.length===2)return shell.wall(-l-.02,l+.02,()=>H+.1,brick,{seed:i*4});
   for(let j=0;j<edges.length-1;j++){const u=cuts[j+1],d=doors.find(d=>d[0]===u);if(d){for(const [p,q,b] of [[edges[j],u-d[1],0],[u+d[1],edges[j+1],0],[u-d[1],u+d[1],d[2]]])shell.sheet(4,3,(s,t)=>[p+(q-p)*s,b+(H+.1-b)*t,0],brick,-1,{uv:(s,t,v)=>[v[0]*COURSE,v[1]*COURSE],ao:()=>.8})}
    else{shell.wall(edges[j],edges[j+1],()=>H+.1,brick,{seed:i*4+j,hole:{x:u,w:W,y:SPRING}});shell.sheet(6,2,(s,t)=>[u-W+2*W*s,SILL*t,0],brick,-1)}}});
  on(g,()=>{paper(g,-l,l,.98,H,.014,kid?child:old,{seed:i*1.7+1,torn:kid?.93:.84,holes:[...wins.map(u=>[u,W,SPRING,SILL]),...doors.map(([u,w,h])=>[u,w,h,0,true])]});
   panels(g,-l,l,1,kid?white:wood,[...wins.map(u=>[u-W-.12,u+W+.12]),...doors.map(([u,w])=>[u-w-.1,u+w+.1])]);
   g.box(0,H-.08,.07,2*l,.16,.14,kid?cream:0x6b6a58,.1);g.box(0,H-.2,.04,2*l,.05,.07,kid?cream:0x6b6a58,.1);if(!kid)g.box(0,2.98,.03,2*l,.05,.05,0x5b4a34,-2);
   for(const [u,w,h] of doors){for(const s of [-1,1])g.box(u+s*(w+.08),h/2,.06,.18,h,.14,kid?cream:walnut,-2);g.box(u,h+.09,.07,2*w+.42,.2,.18,kid?cream:walnut,-2);g.box(u,h+.21,.09,2*w+.52,.05,.24,kid?cream:walnut,-2)}});
  for(const u of wins){on(f,()=>on(glass,()=>{lattice(f,glass,u,SILL,W,SPRING,{sky:night,cell:.39})}));
   on(f,()=>{let p=null;for(let j=0;j<=14;j++){const b=PI*j/14,v=[u+(W+.05)*cos(b),SPRING+(W+.05)*sin(b),.06];if(p)f.rod(p,v,.06,kid?cream:walnut,.1,6);p=v}for(const s of [-1,1])f.box(u+s*(W+.05),(SILL+SPRING)/2,.06,.12,SPRING-SILL,.12,kid?cream:walnut,-2);f.box(u,SILL-.04,.12,2*W+.4,.08,.34,kid?cream:walnut,-2);if(SILL>.5)f.box(u,SILL/2-.04,.03,2*W+.24,SILL-.08,.05,tint(kid?white:wood,.8),-2)});
   on(cloth,()=>{const c=kid?0x8e6f74:0x5f3f3c;for(const s of [-1,1])drape(cloth,s<0?u-W-.34:u+W-.2,s<0?u-W+.2:u+W+.34,.06,3.28,.24,{c,folds:3,nu:14,nv:8,tie:1.25,lean:s,deep:.05,seed:i+u,tear:kid?0:.12,hem:!kid});swag(cloth,u-W-.3,u+W+.3,3.36,.24,.42,{c,torn:kid?0:.3});cloth.rod([u-W-.45,3.38,.22],[u+W+.45,3.38,.22],.028,brass,.7,7);for(const s of [-1,1])cloth.ball(u+s*(W+.48),3.38,.22,.055,brass,.8,8)})}
 }
 yield;
 // --- Ceiling with a rose, and the chandelier in its bag ---
 for(const [a,b] of [[X0-.1,13.15],[13.15,X1+.1]])shell.sheet(16,16,(u,v)=>[a+(b-a)*u,H,Z0-.1+12.2*v],a<9?0x6a6a5c:0x8a8c88,.05);shell.box((X0+X1)/2,H+.12,9,X1-X0+.6,.1,12.6,0x1c1c1a);
 mid.at(8,H-.03,9,0,()=>{mid.rotate(0,0,0,PI/2,0,0,()=>{for(const [q,t] of [[.75,.04],[.5,.03],[.2,.05]])mid.ring(0,0,0,q,t,0x7a7868,.05,26)});for(let i=0;i<12;i++){const a=i*TAU/12;mid.ball(.62*sin(a),.01,.62*cos(a),.07,0x7a7868,.05,5,.03)}mid.rod([0,0,0],[0,-.45,0],.018,brass,.6,5)});
 cloth.turn(8,2.35,9,[[0,.0],[.02,.09],[.12,.32],[.4,.42],[.62,.3],[.84,.06],[.92,.09],[.98,.03]].map(([y,q],i)=>[y,q]),linen,.05,16,0,true);cloth.ring(8,3.19,9,.0001,.06,0x7a6a4a,0,4);
 yield;
 // --- Doors ---
 west.at(8,0,Z1,PI,()=>{const g=west;g.box(.8,1.12,.03,1.24,2.25,.05,0x2e4440,.12);for(const [x,y,w,h] of [[-.28,.55,.42,.7],[.28,.55,.42,.7],[-.28,1.5,.42,.95],[.28,1.5,.42,.95]]){g.box(.8+x,y,.06,w,h,.02,0x263a37,.15);g.box(.8+x,y,.072,w-.1,h-.1,.02,0x35504b,.15)}g.ball(1.28,1.05,.12,.035,brass,.85,8);g.box(1.28,1.05,.07,.07,.2,.02,brass,.7);for(const y of [.35,1.9])g.rod([.18,y,.07],[.18,y+.14,.07],.02,brass,.7,5);
  for(const x of [1.75,2.0,2.25])g.rod([x,1.72,.05],[x,1.75,.16],.014,brass,.7,5);g.rod([1.6,1.72,.05],[2.4,1.72,.05],.03,walnut,-2,4)});
 cloth.at(8,0,Z1,PI,()=>cloth.sheet(12,6,(u,v)=>[1.76+.36*u,.75+1.0*v,.12+.06*sin(u*13)*(1-v*.5)],0x2a2c30,.05,{ao:(u,v)=>.7+.3*sin(u*13)}));
 // Two white leaves, folded back into the child's room.
 for(const [z,s] of [[GAP[0],-1],[GAP[1],1]])east.at(M1+.12,0,z,PI/2,()=>{const g=east,x=-s*.55;g.box(x,TALL/2,0,1.08,TALL-.04,.05,cream,.08);for(const [y,h] of [[.6,.8],[1.75,1.15]])for(const f of [-1,1]){g.box(x,y,f*.03,.8,h,.015,tint(cream,.8),.08);g.box(x,y,f*.036,.68,h-.12,.015,tint(cream,1.05),.08)}g.ball(-s*1.0,1.1,.07,.03,brass,.8,7)});
 block(M0,Z0-1,M1,GAP[0],5);block(M0,GAP[1],M1,Z1+1,5);block(M1,GAP[0]-1.1,M1+.2,GAP[0],2.6);block(M1,GAP[1],M1+.2,GAP[1]+1.1,2.6);
 yield;
 // --- Parlour ---
 mid.at(10.7,0,Z0+.06,0,()=>{hearth(mid,1.95);const g=mid;jar(g,-.62,1.21,.22);g.cluster(.66,1.21,.22,3,.09,{tall:.2});for(let i=0;i<3;i++)g.box(.28,1.235+i*.045,.22,.26,.04,.18,[0x5d3a2c,0x35524a,0x5a4a3a][i],.1);frame(g,0,2.42,.03,1.15,1.1,{ink:0x243236})});
 cloth.at(10.7,0,Z0+.2,0,()=>cloth.sheet(18,8,(u,v)=>[-.72+1.5*u,3.05-(1.15+.35*sin(u*5+1)*u)*(1-v),.02+.03*sin(u*19+v*2)],linen,.05,{ao:(u,v)=>.74+.26*sin(u*19+v*2)}));
 lamps.push([10.7,.42,3.75,3.0,0xff8a3a],[11.36,1.62,3.35,2.0]);life.push([3,10.62,.27,3.24,.22,.14],[0,10.7,.4,3.35,.5,1.1,0x6a5a50]);block(9.6,Z0,11.85,3.72,1.3);
 mid.at(12.42,0,3.42,-.35,()=>longClock(mid));block(12.05,Z0,M0,3.8,2.5);
 // Desk, half uncovered, and the chair somebody pushed back.
 mid.at(8.3,0,5.6,0,()=>{const g=mid,c=0x54382a;g.box(0,.765,0,2.0,.05,.82,tint(c,1.15),-2);for(const s of [-1,1]){g.box(s*.7,.4,0,.5,.7,.74,c,-2);for(let i=0;i<3;i++)for(const f of [-1,1]){g.box(s*.7,.18+i*.22,f*.375,.44,.19,.02,tint(c,1.3),-2);g.ball(s*.7,.18+i*.22,f*.395,.018,brass,.8,6)}}g.box(0,.69,-.3,.9,.1,.1,c,-2);
  g.candle(-.72,.79,-.18,.2,.022);g.turn(-.72,.79,-.18,[[0,.09],[.012,.1],[.02,.03]],brass,.7,10);g.turn(.42,.79,-.22,[[0,.04],[.05,.045],[.07,.025],[.08,0]],0x26343a,.7,9);g.rod([.42,.85,-.22],[.52,1.08,-.16],.004,0xb9b4a4,.1,4)});
 cloth.at(8.3,0,5.6,0,()=>cloth.sheet(12,14,(u,v)=>{const t=v*1.5,x=.55+.5*u+.05*sin(v*7);return [x+(t>.8?.0:0),t<.82?.815+.02*sin(u*9+v*8):.815-(t-.82)*.98,.43-t<-.41?-.41-.05-.03*sin(u*12):.43-t]},linen,.05,{ao:(u,v)=>.8+.2*sin(u*12+v*4)}));
 mid.at(8.0,0,4.55,PI+.4,()=>chair(mid));lamps.push([7.58,1.13,5.42,2.0]);block(7.25,5.12,9.4,6.05,.85);block(7.7,4.25,8.3,4.85,.9);
 // Music cabinet: doors below, scores standing on top with a gap in the middle.
 west.at(4.7,0,Z0+.33,0,()=>{const g=west,c=0x4f3526;g.box(0,.5,0,2.0,.94,.58,c,-2);g.box(0,1.0,.01,2.12,.05,.66,tint(c,1.3),-2);for(let i=0;i<4;i++){g.box(-.75+i*.5,.5,.3,.44,.74,.02,tint(c,1.2),-2);g.box(-.75+i*.5,.5,.312,.3,.6,.01,0x1c2a2a,.8);g.ball(-.57+i*.5-(i%2?.36:0),.52,.33,.016,brass,.8,6)}for(const s of [-1,1])g.box(s*.97,1.24,-.06,.05,.44,.42,c,-2);g.box(0,1.48,-.06,2.02,.04,.46,tint(c,1.2),-2);
  for(const s of [-1,1])for(let i=0;i<13;i++){const x=s*(.3+i*.05),h=.33+.06*g.r();g.rotate(x,1.03,-.06,0,0,(g.r()-.5)*.06,()=>g.box(0,h/2,0,.03+.012*g.r(),h,.3,tint([0x9c9072,0x6d4a3c,0x46605a,0x857a5c][floor(g.r()*4)],.7+g.r()*.5),.05))}});block(3.65,Z0,5.75,3.68,1.5);
 // Seats under their sheets.
 cloth.at(6.6,0,10.2,0,()=>dustSheet(cloth,1.05,.5,(x,z)=>.46+.52*max(0,min(1,(-z-.12)/.16))+.2*max(0,min(1,(abs(x)-.78)/.1))*(z>-.2?1:.0),{seed:2,nu:84}));block(5.5,9.65,7.7,10.75,.9);
 cloth.at(9.6,0,10.6,-.45,()=>dustSheet(cloth,.5,.48,(x,z)=>.45+.6*max(0,min(1,(-z-.14)/.14))+.2*max(0,min(1,(abs(x)-.3)/.08))*(z>-.2?1:0),{seed:5,nu:60,folds:9}));block(9.0,10.0,10.2,11.2,1);
 for(const [x,z,q,h] of [[8.15,11.7,.34,.62]]){cloth.at(x,0,z,0,()=>dustSheet(cloth,q,q,()=>h,{seed:8,nu:44,folds:8}));block(x-q-.05,z-q-.05,x+q+.05,z+q+.05,.7)}
 // Piano with the sheet slipping off its keys.
 west.at(4.55,0,12.75,PI/2,()=>{const g=west,c=0x2a2220;g.box(0,.62,-.1,1.7,.26,1.1,c,.5);g.box(0,.72,.55,1.7,.05,.36,c,.5);g.box(0,.755,.56,1.42,.025,.22,0xb0a992,.4);for(let i=0;i<35;i++)if(i)g.box(-.71+i*.0406,.769,.56,.003,.002,.22,0x35302a);for(let i=0;i<34;i++)if([0,1,3,4,5].includes(i%7))g.box(-.67+i*.0406,.78,.51,.02,.025,.13,0x0d0d0e,.7);for(const s of [-1,1]){g.box(s*.8,.78,.55,.1,.12,.34,c,.5);g.turn(s*.74,0,.55,[[0,.04],[.04,.06],[.12,.04],[.4,.06],[.52,.07],[.62,.05]],c,.5,9,0,true);g.turn(s*.74,0,-.5,[[0,.04],[.04,.06],[.12,.04],[.4,.06],[.52,.05]],c,.5,9,0,true)}g.rotate(0,.98,.34,-.25,0,0,()=>{g.box(0,0,0,.62,.36,.02,c,.5);for(const s of [-1,1])g.box(s*.14,.0,.016,.24,.32,.006,0xb5aa88,.05)});g.cluster(-.7,.86,.3,3,.08,{tall:.17});
  g.at(0,0,1.15,0,()=>{g.turn(0,0,0,[[0,.18],[.04,.16],[.08,.04],[.42,.035]],c,.4,10);g.turn(0,.42,0,[[0,.17],[.06,.19],[.1,.17],[.12,0]],0x5f2f30,.15,14,0,true)})});
 cloth.at(4.55,0,12.75,PI/2,()=>dustSheet(cloth,.98,.6,(x,z)=>.8+.32*max(0,1-abs(x*1.1))*max(0,min(1,(.1-z)*1.6)),{seed:11,nu:80,hem:.1,open:a=>cos(a)>.3?.55+.1*sin(a*5):.0}));
 lamps.push([4.95,1.24,13.45,1.9]);block(3.4,11.75,5.35,13.8,1);block(5.35,12.45,6.0,13.05,.6);
 // The mirror nobody looks into.
 west.at(X0+.06,0,6.6,PI/2,()=>{const g=west;for(const [q,t] of [[1,.055],[.9,.02]])g.ring(0,1.75,.06,.55*q,t,gild,.7,30,0,TAU,.95*q);g.sheet(24,2,(u,v)=>{const a=u*TAU;return [.5*v*cos(a),1.75+.87*v*sin(a),.04]},0x35505a,.95);g.ball(0,2.76,.07,.09,gild,.75,8,.09,.05)});
 cloth.at(X0+.15,0,6.6,PI/2,()=>cloth.sheet(20,12,(u,v)=>{const x=-.74+1.48*u,top=2.86-.5*abs(u*2-1)**2.2,low=.85+.5*sin(u*2.6+.3);return [x*(.86+.14*(1-v)),low+(top-low)*v,.05+.05*sin(u*24+v*3)*(1-v*.6)]},linen,.05,{ao:(u,v)=>.72+.28*sin(u*24+v*3+.6)}));block(X0,6.0,3.32,7.2,2.8);
 for(const [z,y,w,h,o,t] of [[4.6,2.3,.62,.8,1,0],[8.35,2.35,.72,.5,0,.05],[8.5,1.62,.42,.34,0,-.03],[11.35,2.3,.5,.66,1,.04],[14.1,2.3,.7,.5,0,.09]])west.at(X0+.05,0,z,PI/2,()=>frame(west,0,y,0,w,h,{oval:!!o,tilt:t}));
 for(const [x,y,w,h,o] of [[6.5,2.35,.6,.78,1],[7.6,2.4,.8,.55,0],[8.75,2.2,.5,.64,1],[4.7,2.4,1.1,.7,0]])mid.at(x,0,Z0+.05,0,()=>frame(mid,0,y,0,w,h,{oval:!!o}));for(const [z,y,w,h] of [[5.2,2.2,.9,1.2],[7.1,2.3,.6,.8],[12.6,2.25,1.1,.8]])mid.at(M0-.05,0,z,-PI/2,()=>frame(mid,0,y,0,w,h,{ink:0x35423e}));
 // Music stands where the choir once practised, under the window.
 [[10.6,13.5,2.7,0],[11.4,12.9,2.3,.05],[12.1,12.0,1.9,0],[12.25,13.7,2.4,.12]].forEach(a=>{stand(mid,...a);block(a[0]-.2,a[1]-.2,a[0]+.2,a[1]+.2,1.2)});
 west.at(X0+.02,0,8.9,PI/2,()=>{const g=west;g.rod([0,2.2,0],[0,2.28,.34],.02,brass,.7,6);g.line([[0,1.85,.02],[0,1.98,.2],[0,2.26,.32]],.014,brass,.7,5);g.lantern(0,2.27,.36,.82)});lamps.push([X0+.4,2.0,8.9,3.6]);
 // Carpet with a border, worn through in the middle of the way.
 const rug=(g,x0,z0,x1,z1,a,b)=>{g.sheet(18,14,(u,v)=>[x0+(x1-x0)*u,.011,z1+(z0-z1)*v],(u,v)=>{const e=min(u*(x1-x0),(1-u)*(x1-x0),v*(z1-z0),(1-v)*(z1-z0)),k=sin(u*19)*sin(v*17);return e<.22?tint(b,.9):tint(a,.7+.25*k)},.05)};rug(mid,5.1,8.9,11.4,12.4,0x5a2f30,0x6a5a3a);rug(east,17.2,3.9,22.6,6.5,0x5f7078,0x8a6a70);
 for(let i=0;i<12;i++){const x=4+r()*8,z=5+r()*9;mid.at(x,.016+i*.0006,z,r()*6,()=>mid.sheet(3,2,(u,v)=>[(u-.5)*.22,.006+.02*sin(u*5+i)*v,(.5-v)*.3],tint(0xb3a884,.6+r()*.4),.05))}
 for(const [x,z] of [[6.0,14.55],[9.2,14.6]])mid.at(x,0,z,.2*(x-7),()=>{for(let i=0;i<4;i++)mid.box(.02*sin(i*3),.05+i*.09,0,.42,.085,.3,[0x5d3a2c,0x4a5a50,0x6a5a3a,0x3f3a4a][i],.08)});block(5.7,14.35,6.3,Z1,.4);block(8.9,14.35,9.5,Z1,.4);
 yield;
 // --- The child's room ---
 east.at(20.6,0,4.42,0,()=>bed(east));block(19.55,Z0,21.65,5.72,.6);
 east.at(15.5,0,Z0+.05,0,()=>{const g=east;for(const s of [-1,1])g.box(s*1.08,1.0,.23,.05,2.0,.44,cream,.08);for(const y of [.06,.58,1.07,1.6,2.0])g.box(0,y,.23,2.16,.045,.46,tint(cream,.95),.08);g.box(0,1,.0,2.1,2,.02,tint(cream,.55));for(let i=0;i<7;i++)g.sheet(6,1,(u,v)=>[-1.08+(i+u)*.3086,2.02+.09*v*sin(PI*u),.42],cream,.08);
  [['books',-.8,.6],['ball',-.15,.6],['blocks',.5,.6],['boat',-.82,1.09],['bear',.86,1.09],['bear',-.7,1.62],['books',-.1,1.62],['blocks',.45,1.62],['ball',.88,1.62],['blocks',-.7,.08],['boat',.1,.08],['books',.75,.08]].forEach(([k,x,y],i)=>toy(g,k,x,y,.25,.85+.25*(i%3)*.5))});block(14.35,Z0,16.65,3.55,2);
 east.at(17.9,0,4.7,-.5,()=>rockingHorse(east));block(17.2,4.2,18.6,5.2,1.1);
 east.at(23.1,0,3.62,-.25,()=>{const g=east;g.box(0,.22,0,1.1,.44,.6,0x7a7a74,.08);g.box(0,.46,0,1.18,.04,.66,cream,.08);for(const x of [-.27,.27])g.box(x,.22,.31,.46,.3,.02,tint(cream,.9),.08);g.at(0,.48,0,0,()=>dollhouse(g))});block(22.45,Z0,X1,4.1,1.7);
 east.at(M1+.36,0,5.4,PI/2,()=>{const g=east;g.box(0,1.08,0,1.4,2.1,.66,white,.08);g.box(0,2.16,.02,1.54,.09,.76,cream,.1);g.box(0,.07,.02,1.5,.14,.72,cream,.1);for(const s of [-1,1]){for(const [y,h] of [[.55,.7],[1.5,1.0]]){g.box(s*.35,y,.335,.54,h,.02,tint(white,.8),.08);g.box(s*.35,y,.345,.42,h-.12,.02,tint(cream,1.05),.08)}g.ball(s*.06,1.05,.37,.022,brass,.8,6);g.ball(s*.35,1.55,.36,.07,0x9a6a70,.1,7,.07,.012)}g.at(0,2.21,0,0,()=>{g.box(-.35,.12,0,.5,.24,.4,0x7a5f58,-2);toy(g,'bear',.3,0,.1,1.3)})});block(M1,4.65,M1+.78,6.15,2.2);
 // Window seat with cushions along the east.
 east.at(X1-.36,0,9.5,-PI/2,()=>{const g=east;g.box(0,.2,0,6.6,.4,.68,white,.08);for(let i=0;i<8;i++)g.box(-2.89+i*.826,.2,.35,.66,.26,.02,tint(cream,.95),.08);for(let i=0;i<4;i++)g.sheet(10,6,(u,v)=>[-3.25+i*1.64+1.58*u,.4+.12*(sin(PI*u)*sin(PI*v))**.3,.34-.62*v],[0x8a6a70,0x6f8488][i%2],.05,{ao:(u,v)=>.8+.2*sin(PI*v)});for(const [x,t] of [[-2.6,.3],[1.2,-.4],[2.8,.2]])g.rotate(x,.66,-.12,-.35,t,.1,()=>g.ball(0,0,0,.2,[0x9a8a68,0x8a6a70,0x7f8f94][abs(x*10|0)%3],.05,9,.19,.08));toy(g,'bear',-1.0,.5,.02,1.5)});block(X1-.76,6.15,X1,12.85,.5);
 // Her songs, framed, in the light of the double door.
 for(const [z,y,w] of [[7.0,2.0,.5],[12.4,2.05,.62],[13.3,2.0,.62],[14.2,1.95,.5]])east.at(M1+.05,0,z,PI/2,()=>{const g=east;for(const s of [-1,1]){g.box(s*w/2,y,.02,.05,.82,.04,cream,.1);g.box(0,y+s*.4,.02,w+.05,.05,.04,cream,.1)}g.box(0,y,.01,w,.78,.01,0xb4a986,.05);for(let k=0;k<5;k++){for(let i=0;i<3;i++)g.box(0,y+.26-k*.13+i*.018,.017,w-.12,.003,.002,0x3f382c);for(let i=0;i<6;i++)g.ball(-w/2+.11+i*(w-.2)/5.2,y+.27-k*.13+.02*sin(i*2.7+k),.018,.011,0x2a241c,0,5,.008,.002)}});
 frame(east,17.9,2.3,Z0+.05,.7,.9,{oval:true,c:cream,ink:0x5a6f74});for(const [x,y,s] of [[18.9,2.5,.1],[22.2,2.6,.12],[22.0,2.0,.08]])east.at(x,y,Z0+.04,0,()=>{for(let i=0;i<5;i++){const a=i*TAU/5;east.face([0,0,.02],[s*.5*sin(a-.6),s*.5*cos(a-.6),.0],[s*1.4*sin(a),s*1.4*cos(a),.0],[s*.5*sin(a+.6),s*.5*cos(a+.6),.0],0xa8945a,.3,{to:[0,0,1]})}});
 for(const [x,z,k] of [[15.2,14.7,'ball'],[22.8,14.65,'blocks'],[18.85,14.7,'boat']])toy(east,k,x,.0,z,1.3);
 // Moon and stars that turn slowly over the bed, and pages that will not come down.
 const mobile=new Stone(41),spin=new T.Group();mobile.rod([0,0,0],[0,.55,0],.006,brass,.6,4);for(const a of [0,PI/2])mobile.rod([-.42*cos(a),0,-.42*sin(a)],[.42*cos(a),0,.42*sin(a)],.009,cream,.1,5);[[1,0,.3,0],[-1,0,.22,1],[0,1,.36,1],[0,-1,.26,1]].forEach(([x,z,l,k])=>{mobile.rod([x*.42,0,z*.42],[x*.42,-l,z*.42],.003,0x8a8a80,0,3);if(k)for(const f of [-1,1])for(let i=0;i<5;i++){const a=i*TAU/5;mobile.face([x*.42,-l-.07,z*.42+f*.012],[x*.42+.035*sin(a-.6),-l-.07+.035*cos(a-.6),z*.42],[x*.42+.085*sin(a),-l-.07+.085*cos(a),z*.42],[x*.42+.035*sin(a+.6),-l-.07+.035*cos(a+.6),z*.42],0xb09a5a,.55,{to:[0,0,f]})}else for(let i=0;i<10;i++){const a=-1.9+i*.38;mobile.ball(x*.42+.1*sin(a),-l-.12+.1*cos(a),z*.42,.012+.03*sin(PI*(i+.5)/10),0xb8b49a,.4,6,undefined,.014)}});spin.position.set(20.6,3.05,4.3);root.add(spin);
 const leaves=[];[[15.0,2.75,13.9,.4],[17.2,2.95,14.3,-.5],[19.3,2.7,14.2,.2],[21.4,3.0,14.0,-.3],[23.2,2.7,13.6,.9],[11.3,2.6,13.2,2.4]].forEach(([x,y,z,a],i)=>{const g=new Stone(50+i),p=new T.Group();sheetMusic(g,.8);p.position.set(x,y,z);p.rotation.set(.4*sin(i*2),a+PI,.4*cos(i*3));root.add(p);leaves.push([p,y,i,g])});
 yield;
 // --- Light. The moon stands in the south-east, warm light stays by the fire ---
 const moon=[];for(const x of [15.75,18.85,21.95])moon.push([x,1.9,13.6,6.2,0xb4d0f4]);for(const z of [6.8,9.5,12.2])moon.push([23.1,1.9,z,6.2,0xb4d0f4]);moon.push([10.9,1.9,13.8,3,0xa8c8f0],[4.5,1.9,13.8,2.4,0xa8c8f0],[4.0,1.9,9.9,2.4,0xa8c8f0]);
 for(const g of [shell,skin,west,mid,east,skinEast,cloth])g.bathe([...lamps,...moon],g===east||g===skinEast?{gain:1.75,cold:.8,floor:1.35}:{gain:1,cold:.8,floor:1});
 for(const [x,w] of [[4.5,1],[10.9,1],[15.75,1],[18.85,1],[21.95,1]])for(const [o,k] of [[-.35,.8],[.35,1]])veil.sheet(6,8,(u,v)=>[x+o+(u-.5)*W*1.1-2.6*v,(SPRING+.5)*(1-v)+.02,Z1-.2-3.1*v],(u,v)=>tint(0x86a8dc,.06*k*sin(u*PI)**1.4*(1-v)**.7*min(1,v*6+.2)),0,{ao:()=>1});
 for(const z of [6.8,9.5,12.2])for(const [o,k] of [[-.35,.8],[.35,1]])veil.sheet(6,8,(u,v)=>[X1-.2-3.1*v,(SPRING+.5)*(1-v)+.02,z+o+(u-.5)*W*1.1-2.6*v],(u,v)=>tint(0x86a8dc,.06*k*sin(u*PI)**1.4*(1-v)**.7*min(1,v*6+.2)),0,{ao:()=>1});
 yield;
 // --- Meshes ---
 const put=(g,shadow,name,plain=true,to=root)=>{const o=g.make(material,to,shadow);if(!o)return;o.name=name;if(!plain)o.layers.set(1);return o};
 put(shell,true,'Walls and ceiling',false);put(skin,false,'Parlour paper',false);put(skinEast,false,'Nursery paper',false);put(west,true,'Parlour west',false);put(mid,true,'Parlour north and east',false);put(east,true,'Nursery things',false);put(cloth,true,'Sheets and curtains',false);put(glass,false,'Moonlit glass');put(mobile,true,'Moon and stars',false,spin);for(const [p,,i,g] of leaves)put(g,false,'Page '+i,false,p);
 const shine=new T.Mesh(veil.make(material,null,false).geometry,new T.MeshBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false}));shine.name='Moonlight';shine.renderOrder=2;shine.layers.set(1);root.add(shine);
 const flicker=flames(root,[...west.flames,...mid.flames]),alive=quietLife(root,life,material.userData.noise);
 block(X0-1.2,Z0-1,X1+1.2,Z0+.08,5);block(X0-1.2,Z1-.08,X1+1.2,Z1+1.2,5);block(X0-1.2,Z0,X0+.08,Z1,5);block(X1-.08,Z0,X1+1.2,Z1,5);
 return {root,room:true,blocks,lamps,span:[X0,Z0,X1,Z1],
  grounds:[['wood',[[X0-.5,Z0-.5,X1+.5,Z1+.5]]]],
  mood:{fog:0x26343f,low:0x3a5060,east:0x4a5666,density:.018,air:[.8,.13,.1,.35],sun:0xa9c4f4,sunlight:3.4,hemi:[0x8ba3c4,0x5f4c40,1.95],env:.5,lamps:2.0,up:0,lamp:1.2,exposure:1.22,from:[19,22.5,22]},
  update(dt,t){material.userData.clock.value=t;flicker(t);alive(t);spin.rotation.y=t*.12;for(const [p,y,i] of leaves){p.position.y=y+.07*sin(t*.5+i*1.7);p.rotation.z=.4*cos(i*3)+.12*sin(t*.37+i);p.rotation.x=.4*sin(i*2)+.1*sin(t*.43+i*2)}}};
});
