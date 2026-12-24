import * as T from 'three';
import {PI,TAU,rnd,tint} from './carve.js';
import {Stone,COURSE,flames} from './crypt-craft.js';
import {brass,iron} from './iron.js';
import {quietLife} from './life.js';
import {lattice} from './warehouse-craft.js';
import {beam,timber} from './docks-craft.js';
import {paper,panels,frame,hearth,longClock,toy,linen,walnut} from './house-craft.js';
import {TOP,oakwood,bedFrame,mattress,pillow,blanket,wool,lie,sleeper,sitter,boots,coat,cup,sampler,cross,spinningWheel,skein,wovenBasket,rocker,locker,washstand,towel,cellarLeaf,bolts,curtain,skyline,rug,archCasing} from './brigid-craft.js';
import {inStages} from './stages.js';
const {sin,cos,abs,max,min,exp}=Math;
// The orphanage St. Brigid at night: a common room in which nothing lies about,
// and behind an arch the dormitory, where eight children breathe as one.
// brigid-craft.js holds the pieces, CASE7.md the positions.
const X0=3,X1=27.4,Z0=3,Z1=16,H=4.6,M0=13.4,M1=13.8,ARCH=[9.5,1.3,2.25],CELLAR=[12.2,.62,2.12];
const W=.62,SILL=1.12,SPRING=3.05,BW=.86,BSILL=.86,BSPRING=2.85;
export const buildBrigid=inStages(function*(material){
 const root=new T.Group(),blocks=[],lamps=[],life=[],r=rnd(1839);
 const shell=new Stone(3),skin=new Stone(5),skinEast=new Stone(7),west=new Stone(9),east=new Stone(11),beds=new Stone(13),wear=new Stone(15),glass=new Stone(17),veil=new Stone(19),stairs=new Stone(21),bits=new Stone(23),soft=new Stone(25);
 const block=(...a)=>blocks.push(a),brick=0x66524e;
 yield;
 // --- Walls. Each has an origin, a turn, its length and what opens in it ---
 const plaster=(x,y)=>tint(0x787284,.92+.1*sin(x*.9+y*.7)+.06*sin(x*2.3-y*1.9)),lime=(x,y)=>tint(0x74767e,.95+.1*sin(x*1.1+y*.6)+.06*sin(x*2.1-y*1.7)),dado=0x3f5254,trim=0x54443c;
 const night=(x,y)=>tint(0x4d6c98,.6+.3*sin(x*1.3+y*1.9)*sin(y*1.1)+.1*y).lerp(tint(0x9ab8d4,1),max(0,.5-abs(y-2.6))*.6);
 // [x, z, turn, half length, windows [place, half width, sill, spring], doors [place, half width, height], round openings, room]
 const small=u=>[u,W,SILL,SPRING],big=u=>[u,BW,BSILL,BSPRING],mid=9.5;
 const walls=[
  [8.2,Z0,0,5.2,[small(.3),small(3.55)],[],[],0],[X0,mid,PI/2,6.5,[],[[mid-CELLAR[0],CELLAR[1],CELLAR[2]]],[],0],[8.2,Z1,PI,5.2,[small(-1.3)],[[1.7,.66,2.3]],[],0],[M0,mid,-PI/2,6.5,[],[],[[0,ARCH[1],ARCH[2]]],0],
  [20.6,Z0,0,6.8,[16.8,19.2,21.6,24].map(x=>small(x-20.6)),[],[],1],[M1,mid,PI/2,6.5,[],[],[[0,ARCH[1],ARCH[2]]],1],[20.6,Z1,PI,6.8,[],[],[],1],[X1,mid,-PI/2,6.5,[big(-3.5),big(0),big(3.4)],[],[],1]];
 for(const [i,[x,z,a,l,wins,doors,arches,kid]] of walls.entries()){
  const g=kid?skinEast:skin,f=kid?east:west,on=(m,fn)=>m.at(x,0,z,a,fn);
  on(shell,()=>{const all=[...wins.map(w=>[w[0],w,0]),...doors.map(d=>[d[0],d,1]),...arches.map(d=>[d[0],d,2])].sort((p,q)=>p[0]-q[0]);
   if(!all.length)return shell.wall(-l-.02,l+.02,()=>H+.1,brick,{seed:i*4});
   const edges=[-l,...all.slice(1).map((o,j)=>(all[j][0]+o[0])/2),l];
   all.forEach(([u,o,kind],j)=>{const p=edges[j],q=edges[j+1];
    if(kind===1){const [,w,h]=o;for(const [s,t,b] of [[p,u-w,0],[u+w,q,0],[u-w,u+w,h]])shell.sheet(4,3,(c,d)=>[s+(t-s)*c,b+(H+.1-b)*d,0],brick,-1,{uv:(c,d,v)=>[v[0]*COURSE,v[1]*COURSE],ao:()=>.8})}
    else{const [,w,b,y]=kind===2?[u,o[1],0,o[2]]:o;shell.wall(p,q,()=>H+.1,brick,{seed:i*4+j,hole:{x:u,w,y}});if(b)shell.sheet(6,2,(s,t)=>[u-w+2*w*s,b*t,0],brick,-1)}})});
  on(g,()=>{paper(g,-l,l,1.14,H,.014,kid?lime:plaster,{seed:i*1.7+2,torn:.93,cell:.17,holes:[...wins.map(([u,w,b,y])=>[u,w,y,b]),...doors.map(([u,w,h])=>[u,w,h,0,true]),...arches.map(([u,w,y])=>[u,w+.06,y,0])]});
   panels(g,-l,l,1.12,dado,[...wins.filter(w=>w[2]<1.1).map(([u,w])=>[u-w-.12,u+w+.12]),...doors.map(([u,w])=>[u-w-.1,u+w+.1]),...arches.map(([u,w])=>[u-w-.1,u+w+.1]),...(i===1?[[mid-8.4-.9,mid-8.4+.9]]:[])]);
   g.box(0,H-.1,.06,2*l,.2,.12,trim,-2);const rail=[-l,...[...wins,...arches].sort((p,q)=>p[0]-q[0]).flatMap(([u,w])=>[u-w-.08,u+w+.08]),l];for(let j=0;j<rail.length;j+=2)g.box((rail[j]+rail[j+1])/2,2.86,.022,rail[j+1]-rail[j],.05,.04,trim,-2)});
  on(f,()=>{for(const [u,w,h] of doors){for(const s of [-1,1])f.box(u+s*(w+.09),h/2,.06,.2,h,.16,oakwood,-2);f.box(u,h+.1,.07,2*w+.46,.22,.2,oakwood,-2);f.box(u,h+.23,.09,2*w+.58,.05,.26,tint(oakwood,1.3),-2)}
   for(const [u,w,y] of arches){for(const s of [-1,1]){f.box(u+s*(w+.1),y/2,.06,.24,y,.14,oakwood,-2);f.box(u+s*(w+.1),.16,.08,.3,.32,.18,tint(oakwood,.8),-2);f.box(u+s*(w+.1),y,.08,.32,.1,.2,tint(oakwood,1.3),-2)}
    archCasing(f,u,y,w-.05,w+.2,.15,oakwood);f.box(u,y+w+.14,.1,.24,.34,.2,tint(oakwood,1.25),-2)}
   for(const [u,w,b,y] of wins){on(glass,()=>{lattice(f,glass,u,b,w,y,{sky:night,cell:w>.7?.43:.41});skyline(glass,u,w-.02,b,u+i*2)});
    let p=null;for(let j=0;j<=12;j++){const c=PI*j/12,q=[u+(w+.04)*cos(c),y+(w+.04)*sin(c),.045];if(p)f.rod(p,q,.085,oakwood,-2,6);p=q}for(const s of [-1,1])f.box(u+s*(w+.06),(b+y)/2,.05,.14,y-b,.13,oakwood,-2);f.box(u,b-.04,.12,2*w+.42,.08,.34,oakwood,-2)}});
 }
 // Inside of the arch between the rooms.
 for(const s of [-1,1])shell.box((M0+M1)/2,ARCH[2]/2,ARCH[0]+s*(ARCH[1]+.02),M1-M0+.02,ARCH[2],.04,oakwood,-2);shell.sheet(3,12,(u,v)=>{const a=PI*v;return [M0-.01+(M1-M0+.02)*u,ARCH[2]+ARCH[1]*sin(a),ARCH[0]-ARCH[1]*cos(a)]},oakwood,-2,{flip:true});shell.sheet(3,12,(u,v)=>{const a=PI*v;return [M0-.01+(M1-M0+.02)*u,ARCH[2]+(ARCH[1]+.005)*sin(a),ARCH[0]-(ARCH[1]+.005)*cos(a)]},oakwood,-2);
 block(M0,Z0-1,M1,ARCH[0]-ARCH[1],5);block(M0,ARCH[0]+ARCH[1],M1,Z1+1,5);
 yield;
 // --- Ceiling, beams, posts with braces ---
 for(const [a,b] of [[X0-.1,M0+.2],[M0+.2,X1+.1]]){shell.sheet(14,14,(u,v)=>[a+(b-a)*u,H,Z0-.1+13.2*v],0x4a4148,-2,{uv:(u,v,p)=>[p[0],p[2]]})}shell.box((X0+X1)/2,H+.12,9.5,X1-X0+.6,.1,13.6,0x1c1c1a);
 for(const [g,xs] of [[west,[5.6,8.2,10.8]],[east,[14.4,18,22.8,26.8]]])for(const x of xs){beam(g,[x,H-.17,Z0],[x,H-.17,Z1],.24,.3,timber);
  if([5.6,8.2,14.4,26.8].includes(x))continue;for(const [z,s] of [[Z0,1],[Z1,-1]]){g.box(x,(H-.3)/2,z+s*.1,.22,H-.3,.2,timber,-2);g.box(x,.2,z+s*.12,.3,.4,.26,tint(timber,.8),-2);g.box(x,2.62,z+s*.12,.32,.1,.28,tint(timber,1.25),-2);let p=null;for(let i=0;i<=7;i++){const a=PI/2*i/7,q=[x,2.95+1.32*sin(a),z+s*(.2+1.3*(1-cos(a)))];if(p)beam(g,p,q,.16,.18,timber);p=q}}}
 for(const z of [6.2,12.8]){beam(west,[X0,H-.07,z],[M0,H-.07,z],.14,.14,tint(timber,.85));beam(east,[M1,H-.07,z],[X1,H-.07,z],.14,.14,tint(timber,.85))}
 yield;
 // --- Common room ---
 const wall=(g,x,z,a,fn)=>g.at(x,0,z,a,()=>fn(g));
 wall(west,X0+.02,8.4,PI/2,g=>{hearth(g,1.95);g.box(0,.46,.03,1.36,.92,.04,0x14100d);g.box(0,1.23,.24,2.1,.03,.5,0x6a5648,-2);for(const s of [-1,1]){g.turn(s*.82,1.245,.24,[[0,.05],[.01,.055],[.02,.018],[.09,.022],[.1,.034],[.115,.03]],brass,.75,9);g.candle(s*.82,1.36,.24,.13,.017)}
g.line([[-.5,2.36,.02],[0,2.62,.03],[.5,2.36,.02]],.004,0x6a5a44,0,3);
  // A fender keeps small feet away from the fire.
  for(const y of [.06,.5])g.line([[-1.0,y,.5],[-1.0,y,.98],[1.0,y,.98],[1.0,y,.5]],.014,brass,.7,5);for(let i=0;i<=22;i++)g.rod([-1+i*.0909,.06,.98],[-1+i*.0909,.5,.98],.0055,iron,.6,4);for(const s of [-1,1])g.ball(s,.53,.98,.026,brass,.8,6)});
 wall(bits,X0+.02,8.4,PI/2,g=>{for(let i=0;i<9;i++)g.turn(-.4+i*.1,1.245,.2,[[0,.018],[.03,.03],[.075,.028],[.075,.0]],0x8f98a0,.5,8);g.at(0,1.92,.02,0,()=>sampler(g,1.1,.86))});
 lamps.push([3.5,.44,8.4,3.1,0xff8a3a],[3.3,1.55,7.6,1.3]);life.push([3,X0+.24,.27,8.32,.22,.14],[0,X0+.4,.4,8.4,.5,1.1,0x6a5a50]);block(X0,7.35,X0+1.08,9.45,1.3);
 // The bolted door, and behind it steps that go down.
 const [cz,cw,ch]=CELLAR,leaf=new T.Group(),slide=new T.Group(),wood=new Stone(31),bar=new Stone(33),lw=2*cw-.02;cellarLeaf(wood,lw,ch-.03);bolts(bar,lw,[.62,1.62]);leaf.add(slide);leaf.position.set(X0-.07,.015,cz+cw-.01);leaf.rotation.y=PI/2;root.add(leaf);
 wall(west,X0,cz,PI/2,g=>{for(const y of [.62,1.62]){g.box(cw+.09,y+.015,.155,.12,.085,.05,0x59646b,.7);for(const s of [-1,1])g.ball(cw+.09,y+.015+s*.055,.15,.012,0x59646b,.6,5)}g.box(0,.008,-.05,2*cw,.02,.3,0x3a3f42,.1)});
 for(let i=0;i<11;i++){const x=X0-.24-i*.27,y=-.19*(i+1),c=tint(0x5c5a6c,1-.03*i).lerp(tint(0x8a5fd0,.9),min(1,i*.085));stairs.box(x-.135,y-.1,cz,.3,.2,2*cw+.3,c,.06);stairs.box(x+.0,y+.085,cz,.02,.19,2*cw+.3,tint(c,.7),.06)}
 for(const s of [-1,1])stairs.sheet(10,8,(u,v)=>[X0-.02-3.3*u,-2.6+5.0*v,cz+s*(cw+.02)],(u,v)=>tint(0x545264,.16).lerp(tint(0x9a6ae6,.8),max(0,min(1,u*1.25-.3-.62*v))**1.3),1.2,{flip:s>0});stairs.sheet(6,2,(u,v)=>[X0-.02-3.3*u,ch+.05-1.5*u,cz-cw-.1+(2*cw+.2)*v],(u,v)=>tint(0x4a4856,.12).lerp(tint(0x9a6ae6,.12),u),1.2);stairs.sheet(4,8,(u,v)=>[X0-3.2,-2.7+3.9*v,cz+cw+.1-(2*cw+.2)*u],(u,v)=>tint(0x9a6ae6,.95*(1-v)**1.7*(.3+.7*sin(PI*u))+.02),1.2);
 // Shelf along the north wall. The place of the tea tin stays free.
 wall(west,5.1,Z0+.02,0,g=>{const c=0x59422f;for(const s of [-1,1])g.box(s*1.29,1.1,.24,.05,2.2,.46,c,-2);for(const y of [.09,.5,.92,1.33,1.78,2.2])g.box(0,y,.24,2.56,.04,.48,tint(c,1.2),-2);g.box(0,1.1,.01,2.56,2.2,.02,tint(c,.6),-2);g.box(0,2.28,.25,2.7,.1,.54,tint(c,1.35),-2);});
 wall(bits,5.1,Z0+.02,0,g=>{for(let i=0;i<9;i++){g.turn(-1.12+i*.28,.94,.26,[[0,.05],[.012,.085],[.05,.1],[.052,.09],[.02,.05],[.02,0]],0xa9a79c,.5,12);g.turn(-1.12+i*.28,1.8,.24,[[0,.05],[.13,.05],[.14,.035],[.17,.036],[.175,0]],[0x5a7484,0x7a6a86,0x857052][i%3],.6,10);g.box(-1.12+i*.28,.52+.08+.02,.25,.2,.16,.3,[0x7f7c86,0x6f7f88][i%2],.05);g.box(-1.12+i*.28,.71,.25,.2,.02,.3,0xa3a096,.05)}
  for(const [x,n] of [[-1.05,6],[.55,9]])for(let i=0;i<n;i++)g.box(x+i*.056,1.35+.12+.01*(i%2),.2,.045,.24,.2,[0x5a3038,0x35505a,0x5c5232,0x4a3a58][i%4],.1);g.box(-.55,1.4,.24,.24,.1,.2,0x6a5038,-2);
  wovenBasket(g,-.7,.11,.26,.2,.24);for(let i=0;i<4;i++)skein(g,-.78+(i%2)*.15,.37,.2+(i>1?.12:0),[0x8f86b8,0xb0a8c4,0x6d5a86,0x9f9ac0][i],1.3);for(const x of [.2,.75])g.box(x,.25,.25,.42,.28,.34,0x59422f,-2)});block(3.75,Z0,6.45,3.56,2.3);
 wall(west,7.32,Z0+.24,0,longClock);block(7.0,Z0,7.64,3.5,2.5);
 // The long table: nine cups in a row, linen folded edge on edge.
 west.at(8.1,0,6.25,0,()=>{const g=west,c=0x6b4e38;for(let i=0;i<4;i++)g.box(0,.745,-.41+i*.275,5,.05,.265,tint(c,.95+.2*(i%2)),-2);for(const s of [-1,1]){for(const z of [-.42,.42])g.turn(s*2.28,0,z,[[0,.045],[.05,.055],[.1,.035],[.4,.055],[.62,.04],[.72,.055]],c,.12,8,0,true);g.box(s*2.28,.66,0,.07,.1,.9,c,-2)}for(const z of [-.42,.42])g.box(0,.67,z,4.6,.09,.035,c,-2);
});
 west.at(8.1,0,6.25,0,()=>{const g=west;for(let i=0;i<3;i++){const x=-.1+(i-1)*.13;g.turn(x,.77+(i===1?.06:0),-.26,[[0,.03],[.02,.016]],brass,.75,8);g.candle(x,.79+(i===1?.06:0),-.26,.15,.016)}g.box(-.1,.782,-.26,.36,.02,.1,brass,.7)});
 bits.at(8.1,0,6.25,0,()=>{const g=bits;for(let i=0;i<9;i++)cup(g,-1.7+i*.3,.77,.16,.5);for(let i=0;i<4;i++)for(let k=0;k<3;k++){g.box(1.5+k*.32,.785+i*.034,-.05,.27,.03,.4,tint([linen,0x9a9cae,linen][k],.95+.08*(i%2)),.05)}g.turn(-2.15,.77,-.1,[[0,.07],[.02,.1],[.09,.125],[.15,.1],[.185,.045],[.19,.05],[.205,.045],[.215,.015],[.235,.02],[.24,0]],0x5f7488,.7,14,0,true);g.line([[-2.04,.83,-.1],[-1.95,.88,-.1],[-1.93,.96,-.1]],.016,0x5f7488,.7,6);g.ring(-2.29,.87,-.1,.05,.01,0x5f7488,.7,10,PI/2,PI*1.5);});
 for(const [z,w] of [[5.42,.26],[7.08,.26]])west.at(8.1,0,z,0,()=>{west.box(0,.43,0,4.7,.045,w,0x6b4e38,-2);for(const x of [-2,0,2])west.box(x,.21,0,.06,.42,w-.04,0x5a4030,-2)});block(5.6,5.28,10.6,7.22,.86);lamps.push([8,1.0,6,2.3]);
 // Nine coats, nine pairs of boots.
 wall(west,M0-.02,5.62,-PI/2,g=>{const L=4.4;g.box(0,1.36,.03,L,.12,.04,oakwood,-2);g.box(0,1.68,.1,L,.035,.22,oakwood,-2);g.box(0,.2,.17,L,.035,.3,oakwood,-2);for(const x of [-L/2+.05,0,L/2-.05])g.box(x,.1,.17,.04,.2,.28,oakwood,-2);});
 wall(bits,M0-.02,5.62,-PI/2,g=>{for(let i=0;i<9;i++){const x=-2+i*.5;g.rod([x,1.36,.05],[x,1.33,.13],.009,iron,.7,5);g.rod([x,1.33,.13],[x,1.37,.15],.008,iron,.7,5);g.box(x,1.36,.055,.1,.05,.008,0xa39c86,.1);boots(g,x,.218,.15,1.05,[0x2c2623,0x33291f,0x241f22][i%3]);g.ball(x,1.76,.11,.08,[0x4a4a58,0x5a4a44,0x3f5058][i%3],.05,9,.05,.09)}});
 wall(wear,M0-.02,5.62,-PI/2,g=>{for(let i=0;i<9;i++)coat(g,-2+i*.5,1.33,.1,[0x4f5a70,0x5d4a5c,0x4a5f62][i%3],i)});block(M0-.4,3.38,M0,7.86,1.8);
 // Toys in a row, as if nobody ever played with them.
 wall(west,M0-.02,13.4,-PI/2,g=>{const c=0x59422f;for(const s of [-1,1])g.box(s*1.05,.5,.19,.045,1,.38,c,-2);for(const y of [.05,.5,.98])g.box(0,y,.19,2.14,.04,.4,tint(c,1.2),-2);g.box(0,.5,.01,2.1,1,.02,tint(c,.6),-2);});
 wall(bits,M0-.02,13.4,-PI/2,g=>{['bear','bear','boat','ball','blocks'].forEach((k,i)=>toy(g,k,-.8+i*.4,1.0,.2,1));['boat','books','ball','books','blocks'].forEach((k,i)=>toy(g,k,-.8+i*.4,.52,.2,.95));['blocks','books','ball','books','blocks'].forEach((k,i)=>toy(g,k,-.8+i*.4,.07,.2,.95));
  for(let i=0;i<9;i++){const x=-.84+i*.21;g.box(x,1.72,.012,.17,.23,.006,0xb0a892,.05);g.ball(x,1.74,.012,.035,[0x7a4a58,0x4a6480,0x5f7048][i%3],0,7,.045,.006);g.ball(x,1.8,.013,.02,0x8f7060,0,6,.02,.006)}g.box(0,1.86,.02,2.0,.03,.03,oakwood,-2)});block(M0-.42,12.3,M0,14.5,1.1);
 // Front door: narrow, with a pane, a mat and a stand.
 wall(west,6.5,Z1,PI,g=>{g.box(0,1.14,.03,1.3,2.28,.05,0x3a3038,.15);for(const [x,y,w,h] of [[-.3,.5,.46,.7],[.3,.5,.46,.7],[-.3,1.32,.46,.66],[.3,1.32,.46,.66]]){g.box(x,y,.058,w,h,.02,0x2f272e,.15);g.box(x,y,.068,w-.1,h-.1,.02,0x453a44,.15)}g.box(0,1.97,.05,1.1,.36,.02,0x5d7ea8,1.2);for(const x of [-.55,-.18,.18,.55])g.box(x,1.97,.065,.035,.4,.03,0x2f272e,.2);for(const y of [1.78,2.16])g.box(0,y,.065,1.14,.035,.03,0x2f272e,.2);g.ball(.5,1.03,.12,.034,brass,.85,8);g.box(.5,1.03,.065,.07,.2,.02,brass,.7);g.rod([-.62,1.55,.07],[.62,1.55,.07],.018,iron,.6,6);
  g.box(0,.012,.62,1.2,.022,.66,0x4a3c30,.05);g.box(0,.014,.62,1.08,.022,.54,0x6a5644,.05)});
 wall(west,4.7,Z1-.24,PI,g=>{g.turn(0,0,0,[[0,.15],[.03,.16],[.5,.15],[.52,.165],[.52,.14],[.04,.12],[.04,0]],0x4a5a62,.5,12);for(let i=0;i<4;i++)g.rod([.05*cos(i*1.6),.06,.05*sin(i*1.6)],[.12*cos(i*1.6+.2),.86+.05*i,.1*sin(i*1.6+.2)],.02,[0x2c2a30,0x3a3440][i%2],.1,6,.012)});block(4.45,15.5,4.95,Z1,.9);
 west.at(4.75,0,10.35,2.35,()=>rocker(west));block(4.35,9.95,5.15,10.75,1.1);west.at(4.05,0,6.35,1.15,()=>spinningWheel(west));block(3.6,5.95,4.5,6.75,1.0);wovenBasket(west,5.35,0,9.75,.17,.2);for(let i=0;i<4;i++)skein(west,5.35+.07*cos(i*1.6),.19,9.75+.07*sin(i*1.6),[0x8f86b8,0xb0a8c4,0x6d5a86,0x9f9ac0][i],1.15);block(5.17,9.57,5.53,9.93,.3);
 wall(west,X0+.03,5.0,PI/2,g=>cross(g,0,2.05,.03,1.15));wall(west,X0+.03,14.4,PI/2,g=>{frame(g,0,2.0,.02,.8,1.0,{oval:true,c:walnut,ink:0x3c4454})});
 for(const [x,w,h] of [[10.05,.6,.8]])frame(west,x,2.15,Z0+.05,w,h,{c:walnut,ink:0x3a4656});
 yield;
 // --- Dormitory: ten beds in two rows ---
 const north=[15.6,18,20.4,22.8,25.2],kids=[],MOLLY=20.4,BENJI=25.2;
 for(const row of [0,1])for(const [i,x] of north.entries()){const seed=i*3+row*2+1,z=row?Z1-.12:Z0+.12,a=row?PI:0,empty=row?x===MOLLY?'molly':0:x===BENJI?'benji':0;
  beds.at(x,0,z,a,()=>bedFrame(beds));beds.at(x,0,z,a,()=>mattress(beds));soft.at(x,0,z,a,()=>{const g=soft;
   if(empty==='benji'){pillow(g,0,.27,0,seed);blanket(g,.52,1.93,()=>0,wool(1),{seed,low:.22,nv:8,edge:.16})}
   else if(empty==='molly'){pillow(g,.02,.25,.07,seed);
    // Thrown off in a hurry: a ridge across the foot end, one corner on the floor.
    g.sheet(18,14,(u,v)=>{const X=-.52+1.35*u,Z=1.93-(.95+.25*sin(u*3))*v,over=max(0,X-.47),fold=.16*exp(-(((v-.82)/.12)**2))+.07*exp(-(((v-.45-.2*u)/.1)**2));return [X-over*.8,max(.03,TOP+.02+fold*(1-min(1,over*2))+.012*sin(u*14+v*9)-over*1.5),Z+over*.12]},(u,v,p)=>wool(2)(p[0]+p[1],p[2]),.05,{ao:(u,v)=>.72+.28*sin(v*9+u*3)})}
   else{const pose={off:(seed%3-1)*.05,bend:.07+.02*(seed%4),big:.94+.03*(seed%5),side:seed%2?1:-1};pillow(g,pose.off,.24,.03,seed);blanket(g,.93,1.93,lie(pose),wool(seed),{seed,low:.2});kids.push([x,z,a,seed,pose,row])}
  });if(empty!=='benji')bits.at(x,0,z,a,()=>boots(bits,.17*(seed%2?1:-1),0,1.62,1.05,[0x2c2623,0x33291f][seed%2]));
  block(x-.5,row?Z1-2.12:Z0,x+.5,row?Z1:Z0+2.12,1)}
 [16.8,19.2,21.6,24].forEach((x,i)=>{for(const row of [0,1]){east.at(x,0,row?Z1-.06:Z0+.06,row?PI:0,()=>locker(east,i*2+row));block(x-.24,row?Z1-.5:Z0,x+.24,row?Z1:Z0+.5,.7)}});
 // Trunks at the foot of a few beds, with a number each.
 for(const [x,z] of [[15.6,5.42],[20.4,5.42],[15.6,13.58],[25.2,13.58]]){east.at(x,0,z,0,()=>{const g=east;g.box(0,.17,0,.68,.32,.34,0x5c4430,-2);g.box(0,.35,0,.71,.05,.37,0x6c5038,-2);for(const s of [-1,1]){g.box(s*.24,.2,0,.045,.37,.385,0x363c40,.5);g.ball(s*.36,.2,0,.02,brass,.7,5)}g.box(0,.27,z<9?.18:-.18,.07,.08,.02,brass,.7)});block(x-.36,z-.19,x+.36,z+.19,.45)}
 wall(east,M1+.02,13.0,PI/2,g=>washstand(g,3));wall(wear,M1+.02,13.0,PI/2,g=>{for(let i=0;i<9;i++)towel(g,-.96+i*.24,1.72,.03,[linen,0x9a9cae][i%2],i)});wall(east,M1+.02,13.0,PI/2,g=>g.box(0,1.74,.02,2.3,.08,.03,oakwood,-2));block(M1,12.1,M1+.56,13.88,1);
 wall(east,M1+.02,6.3,PI/2,g=>{const c=0x4e3c30;g.box(0,1.05,.27,1.5,2.02,.5,c,-2);g.box(0,2.1,.28,1.62,.09,.58,tint(c,1.3),-2);g.box(0,.06,.28,1.56,.12,.55,tint(c,.8),-2);for(const s of [-1,1]){g.box(s*.36,1.08,.525,.66,1.8,.02,tint(c,1.15),-2);for(const [y,h] of [[.62,.74],[1.5,.78]])g.box(s*.36,y,.54,.5,h,.014,tint(c,.85),-2);g.ball(s*.06,1.06,.555,.02,brass,.75,6)}for(let i=0;i<3;i++)g.box(-.45+i*.42,2.25,.27,.36,.2,.36,[0x6a5a4a,0x4a4a58,0x5f5048][i],-2)});block(M1,5.5,M1+.56,7.1,2.2);
 // Chest of drawers under the last window, and the chair of whoever keeps watch.
 wall(east,X1-.02,12.5,-PI/2,g=>{const c=0x5a4232;g.box(0,.42,.23,1.05,.8,.42,c,-2);g.box(0,.84,.24,1.14,.04,.48,tint(c,1.3),-2);for(let i=0;i<3;i++){g.box(0,.18+i*.25,.445,.95,.21,.015,tint(c,1.15),-2);for(const s of [-1,1])g.ball(s*.28,.18+i*.25,.465,.016,brass,.75,6)}g.turn(-.3,.86,.22,[[0,.05],[.04,.075],[.14,.07],[.2,.035],[.23,.045]],0x4f6a7a,.7,12,0,true);for(let i=0;i<11;i++){const a=i*2.4,q=.05+.012*i;g.rod([-.3,1.05,.22],[-.3+q*cos(a),1.24+.02*(i%4),.22+q*.7*sin(a)],.004,0x4a5a48,.05,3);g.ball(-.3+q*cos(a),1.25+.02*(i%4),.22+q*.7*sin(a),.028,[0x9a8fb0,0xb0a6b8,0x7a6a94][i%3],.05,6,.022)}g.turn(.3,.86,.22,[[0,.07],[.01,.075],[.02,.02],[.06,.02],[.07,.03]],brass,.75,9);g.candle(.3,.93,.22,.13,.017)});block(X1-.52,11.9,X1,13.1,1.1);lamps.push([X1-.24,1.2,12.8,1.7]);
 east.at(26.75,0,7.75,-PI/2-.5,()=>rocker(east));block(26.35,7.35,27.15,8.15,1.1);
 // The basket with the nightgowns is a clue; here is only its place.
 block(26.1,9.2,26.9,10.0,.6);
 for(const [x,y,w,h,o] of [[16.8,2.2,.6,.75,1],[24,2.2,.6,.75,1],[19.2,2.25,.8,.6,0]])wall(east,x,Z1-.05,PI,g=>frame(g,0,y,0,w,h,{oval:!!o,c:walnut,ink:0x3a4354}));wall(east,21.6,Z1-.05,PI,g=>cross(g,0,2.3,.02,1.2));
 // Long curtains, only at the big windows.
 for(const u of [-3.5,0,3.4])wear.at(X1,0,mid+u,-PI/2,()=>{for(const s of [-1,1])curtain(wear,s<0?-BW-.42:BW-.06,s<0?-BW+.06:BW+.42,.5,3.86,.17,s,{seed:u+s});wear.rod([-BW-.55,3.92,.15],[BW+.55,3.92,.15],.024,brass,.7,6)});
 // Runner down the middle, rug before the fire. Worn where everybody walks.
 rug(east,14.6,8.7,25.8,10.1,0x5c3a3c,0x86584a,0xa08058);rug(west,4.35,7.4,7.7,9.45,0x5c3a3c,0x86584a,0xa08058);
 yield;
 // --- Lanterns on the walls ---
 for(const [g,x,z,a] of [[west,M0-.02,7.95,-PI/2],[west,M0-.02,11.35,-PI/2],[west,X0+.02,11.05,PI/2],[west,7.75,Z1-.02,PI],[east,M1+.02,7.75,PI/2],[east,M1+.02,11.35,PI/2],[east,18,Z1-.22,PI],[east,22.8,Z0+.22,0]])wall(g,x,z,a,()=>{g.box(0,2.5,.02,.12,.3,.04,iron,.6);g.rod([0,2.58,.02],[0,2.62,.3],.017,iron,.65,6);g.line([[0,2.38,.03],[0,2.44,.18],[0,2.6,.27]],.011,iron,.65,5);g.lantern(0,2.6,.31,.72);const q=g.world(0,2.3,.36);lamps.push([q[0],q[1],q[2],g===east?2.3:3.1])});
 yield;
 // --- The children: one breath for all of them, and the morning when they sit up ---
 const breath=new Stone(35),lungs=new T.Group();lungs.position.y=TOP;for(const [x,z,a,seed,pose] of kids)breath.at(x,0,z,a,()=>sleeper(breath,seed,pose));root.add(lungs);
 const risers=[[0,0],[0,1],[1,0],[1,1]].map(([row,k])=>{const g=new Stone(60+row*2+k),hinge=new T.Group();kids.filter(c=>c[5]===row).forEach(([x,,a,seed,pose],i)=>{if(i%2===k)g.at(x+(row?-1:1)*pose.off,0,0,a,()=>sitter(g,seed,(i+row)%4===1?1:(i+row)%4===2?2:0,(seed%3-1)*.35))});hinge.position.set(0,TOP+.06,row?Z1-.12-.92:Z0+.12+.92);root.add(hinge);return {g,hinge,row,late:.14*(row+2*k)}});
 yield;
 // --- Light. The moon stands in the north-east, warm light stays by the lamps ---
 const moon=[];for(const x of [16.4,18.8,21.2,23.6])moon.push([x-.6,1.5,5.4,5.2,0xb4d0f4]);for(const z of [6.6,10,13.2])moon.push([24.2,1.7,z,5.6,0xb4d0f4]);moon.push([8.0,1.9,4.9,3,0xa8c8f0],[11,1.9,4.9,2.6,0xa8c8f0],[9.5,1.9,14,2.4,0xa8c8f0],[20,2.6,10.5,3.2,0xa4b4f4]);
 for(const g of [shell,skin,west,bits,east,skinEast,wear,beds,soft,breath])g.bathe([...lamps,...moon],{gain:1,cold:.8,floor:g===east||g===skinEast||g===beds||g===soft?1.2:1.05});for(const {g,row} of risers){const P=g.pos;for(let i=1;i<P.length;i+=3){P[i]+=TOP;P[i+1]+=row?Z1-1.04:Z0+1.04}g.bathe([...lamps,...moon],{gain:1,cold:.8,floor:1.2});for(let i=1;i<P.length;i+=3){P[i]-=TOP;P[i+1]-=row?Z1-1.04:Z0+1.04}}
 const shaft=(x,z,a,w,top,k,reach)=>veil.at(x,0,z,a,()=>{for(const [o,q] of [[-.22,.8],[.22,1]])veil.sheet(5,8,(u,v)=>[o+(u-.5)*w*1.2-reach*.62*v,(top)*(1-v)+.02,.2+reach*v],(u,v)=>tint(0x8a9ce8,k*q*sin(u*PI)**1.4*(1-v)**.7*min(1,v*6+.2)),0,{ao:()=>1})});
 for(const x of [16.8,19.2,21.6,24])shaft(x,Z0,0,W,SPRING+.4,.1,3.6);for(const x of [8.5,11.75])shaft(x,Z0,0,W,SPRING+.4,.06,3.2);
 for(const z of [6,9.5,12.9])veil.at(X1,0,z,-PI/2,()=>{for(const [o,q] of [[-.3,.8],[.3,1]])veil.sheet(5,8,(u,v)=>[o+(u-.5)*BW*1.2+2.4*v,(BSPRING+.5)*(1-v)+.02,.2+3.7*v],(u,v)=>tint(0x8a9ce8,.1*q*sin(u*PI)**1.4*(1-v)**.7*min(1,v*6+.2)),0,{ao:()=>1})});
 // The moon itself, in the upper pane of the big window. Dust hangs in its light.
 glass.at(X1,0,mid,-PI/2,()=>glass.sheet(20,2,(u,v)=>{const a=-u*TAU;return [-.3+.25*v*cos(a),2.98+.25*v*sin(a),-.15]},(u,v)=>tint(0xe6ecff,1.5-.25*max(0,sin(u*TAU*2+1))*v),1.6));
 // Specks that never grow into flakes: a point keeps its size on the screen, and close by it fades.
 const specks=[],bright=[];for(let i=0;i<150;i++){const n=i%7,[x,z]=n<4?[16.8+n*2.4-r()*2,Z0+.6+r()*3.4]:[X1-.6-r()*3.4,6+(n-4)*3.4+r()*1.8];specks.push(x,.4+r()*2.4,z);bright.push(.3+.7*r())}
 const dust=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(specks,3)).setAttribute('bright',new T.Float32BufferAttribute(bright,1)),motes=new T.Points(dust,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:'attribute float bright;varying float k;void main(){vec4 p=modelViewMatrix*vec4(position,1.);k=bright*smoothstep(.7,2.4,-p.z);gl_PointSize=clamp(projectionMatrix[1][1]*4.2/-p.z,1.,4.5);gl_Position=projectionMatrix*p;}',
  fragmentShader:'varying float k;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(.40,.44,.62)*k*smoothstep(.5,.1,d),1.);}'}));motes.name='Dust in the moonlight';motes.renderOrder=2;motes.layers.set(1);root.add(motes);
 yield;
 // --- Meshes ---
 const put=(g,shadow,name,plain=true,to=root)=>{const o=g.make(material,to,shadow);if(!o)return;o.name=name;if(!plain)o.layers.set(1);return o};
 put(shell,true,'Walls and ceiling',false);put(skin,false,'Common room walls',false);put(skinEast,false,'Dormitory walls',false);put(west,true,'Common room',false);put(bits,false,'Cups, boots and toys',false);put(east,true,'Dormitory',false);put(beds,true,'Iron beds',false);put(soft,false,'Blankets and pillows',false);put(wear,true,'Coats, curtains and towels',false);put(glass,false,'Moonlit glass');put(stairs,false,'Cellar steps',false);
 put(wood,true,'Cellar door',false,leaf);put(bar,false,'Bolts',false,slide);const asleep=put(breath,false,'Sleeping children',false,lungs);for(const k of risers){k.mesh=put(k.g,false,'Children sitting up',false,k.hinge);k.mesh.visible=false}
 const ray=(g,name)=>{const m=new T.Mesh(g.make(material,null,false).geometry,new T.MeshBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false}));m.name=name;m.renderOrder=2;m.layers.set(1);root.add(m);return m};
 ray(veil,'Moonlight');const violet=new Stone(39);
 // Violet light that comes up the steps and falls into the room.
 violet.sheet(8,8,(u,v)=>[X0+.02+3.1*v,.02,cz+(u-.5)*(2*cw+1.5*v)],(u,v)=>tint(0x9a68f0,.42*sin(u*PI)**.8*(1-v)**1.5),0,{ao:()=>1});for(const y of [.4,1.0,1.6])violet.sheet(6,6,(u,v)=>[X0-1.6+3.4*v,y+.5*(v-.4),cz+(u-.5)*(2*cw+.5*v)],(u,v)=>tint(0xa070d8,.05*sin(u*PI)*sin(PI*v)),0,{ao:()=>1});for(const o of [-.3,.3])violet.sheet(6,6,(u,v)=>[X0-1.6+3.2*v,-.4+2.4*u,cz+o],(u,v)=>tint(0xa070d8,.06*sin(u*PI)*sin(PI*v)),0,{ao:()=>1});
 const below=ray(violet,'Light from below');below.material.opacity=0;
 const flicker=flames(root,[...west.flames,...east.flames]),alive=quietLife(root,life,material.userData.noise);
 block(X0-1.2,Z0-1,X1+1.2,Z0+.08,5);block(X0-1.2,Z1-.08,X1+1.2,Z1+1.2,5);block(X0-1.2,Z0,X0+.08,Z1,5);block(X1-.08,Z0,X1+1.2,Z1,5);
 let open=0,up=0;
 return {root,room:true,blocks,lamps,span:[X0,Z0,X1,Z1],
  grounds:[['wood',[[X0-.02,Z0-.5,X1+.5,Z1+.5]]]],
  mood:{fog:0x262c46,low:0x3a4468,east:0x4e4c5c,density:.017,air:[.7,.12,.15,.35],sun:0xa9bef4,sunlight:3.3,hemi:[0x8b9ac2,0x5f4c48,1.95],env:.48,lamps:2.2,up:0,lamp:1.2,exposure:1.2,from:[17,22,-21]},
  // 0 shut, 1 open. First the bolts, then the leaf swings over the steps.
  cellar(k){open=k;const b=min(1,k/.25),d=max(0,(k-.25)/.75),e=d*d*(3-2*d);slide.position.x=-.16*b;leaf.rotation.y=PI/2+1.62*e;below.material.opacity=e},
  // 0 asleep, 1 all eight sit up, one after the other.
  awake(k){up=k;asleep.visible=k<.02;for(const {mesh,hinge,row,late} of risers){const t=max(0,min(1,(k-late)/.58)),e=t*t*(3-2*t);mesh.visible=k>=.02;hinge.rotation.x=(row?1:-1)*(1.45-1.33*e)}},
  update(dt,t){material.userData.clock.value=t;flicker(t);alive(t);
   // Everybody in the same rhythm, four seconds a breath.
   const b=.5+.5*sin(t*TAU/4.2);lungs.scale.y=1+.1*b*b*(3-2*b);motes.position.set(.1*sin(t*.21),.12*sin(t*.17),.1*cos(t*.19));if(open)below.material.opacity=max(0,(open-.25)/.75)*(.86+.14*sin(t*1.5));
   if(up>=1)for(const {hinge,row,late} of risers)hinge.rotation.x=(row?1:-1)*(.12+.02*sin(t*1.1+late*20))}
 };
});
