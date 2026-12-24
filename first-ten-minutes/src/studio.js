import * as T from 'three';
import {PI,TAU,rnd,tint} from './carve.js';
import {Stone,COURSE} from './crypt-craft.js';
import {iron,brass} from './iron.js';
import {quietLife} from './life.js';
import {bottle,gown} from './warehouse-craft.js';
import {drape,screen,chaise} from './lumen-craft.js';
import {ballChair,nightCity} from './ball-craft.js';
import {mahogany,print,prints,bellows,backdrop,fern,tray,enlarger,safelight,redden,redFloor} from './photo-craft.js';
import {inStages} from './stages.js';
const {sin,cos,max,min,abs}=Math;
// Ada Whitlock's studio at night: a slanted wall of glass towards the city, the great
// camera before a painted garden, and behind a curtain the dark room with its one red
// lamp. photo-craft.js holds the pieces.
const X0=2,X1=27,Z0=2,Z1=15,M0=15.6,M1=15.9,H=4.2,GAP=[8.3,10.9],TALL=2.7,KNEE=.85,EAVE=2.65,RIDGE=5.1;
export const buildStudio=inStages(function*(material){
 const root=new T.Group(),blocks=[],lamps=[],life=[],r=rnd(1861);
 const shell=new Stone(3),dark=new Stone(5),glaze=new Stone(7),out=new Stone(9),west=new Stone(11),mid=new Stone(13),south=new Stone(15),wet=new Stone(17),racks=new Stone(19),veil=new Stone(21),red=new Stone(23);
 const block=(...a)=>blocks.push(a),paint=0x66756c,brick=0x76564c;
 yield;
 // --- Walls: painted brick in the studio, bare brick in the dark room ---
 const top=x=>x<RIDGE?EAVE+(H-EAVE)*(x-X0)/(RIDGE-X0):H+.05;
 shell.at(0,0,Z0,0,()=>{shell.wall(X0,RIDGE,top,paint);shell.wall(RIDGE,M0+.1,()=>H+.05,paint)});shell.at(0,0,Z1,PI,()=>{shell.wall(-RIDGE,-X0,x=>top(-x),paint,{seed:3});shell.wall(-M0-.1,-RIDGE,()=>H+.05,paint,{seed:3})});
 dark.at(0,0,Z0,0,()=>dark.wall(M1-.1,X1,()=>H+.05,brick,{seed:5}));dark.at(0,0,Z1,PI,()=>dark.wall(-X1,-M1+.1,()=>H+.05,brick,{seed:7}));dark.at(X1,0,8.5,-PI/2,()=>dark.wall(-6.5,6.5,()=>H+.05,brick,{seed:9}));
 for(const [g,x,a,c,s] of [[shell,M0,-PI/2,paint,1],[dark,M1,PI/2,brick,-1]])g.at(x,0,8.5,a,()=>{const lo=min(s*(GAP[0]-8.5),s*(GAP[1]-8.5)),hi=max(s*(GAP[0]-8.5),s*(GAP[1]-8.5));for(const [p,q,b] of [[-6.5,lo,0],[hi,6.5,0],[lo,hi,TALL]])g.sheet(Math.round((q-p)*2),5,(u,v)=>[p+(q-p)*u,b+(H+.05-b)*v,0],c,-1,{uv:(u,v,p)=>[p[0]*COURSE,p[1]*COURSE],ao:(u,v)=>.7+.3*min(1,v*3+b)})});
 shell.at(X0,0,8.5,PI/2,()=>shell.sheet(26,2,(u,v)=>[-6.5+13*u,KNEE*v,0],paint,-1,{uv:(u,v,p)=>[p[0]*COURSE,p[1]*COURSE]}));
 // Ceilings. The one of the dark room is lower in colour than in height.
 shell.sheet(14,14,(u,v)=>[RIDGE+(M0+.15-RIDGE)*u,H,Z0+13*v],0x77796c,.05);dark.sheet(12,14,(u,v)=>[M1-.15+(X1-M1+.15)*u,H,Z0+13*v],0x5a4a46,.05);shell.box((RIDGE+X1)/2,H+.12,8.5,X1-RIDGE+.4,.1,13.6,0x15181a);for(const z of [3.6,6.9,10.2,13.5])mid.box((RIDGE+M0)/2,H-.12,z,M0-RIDGE,.24,.2,0x4a3a2c,-2);for(const x of [18.6,22.4,25.6])wet.box(x,H-.12,8.5,.2,.24,13,0x3f302a,-2);
 yield;
 // --- The glass wall: iron bars, the slope above, the city behind ---
 const bars=0x2f3b40;for(let i=0;i<=16;i++){const z=Z0+i*13/16,w=i%4?.045:.1;glaze.box(X0,(KNEE+EAVE)/2,z,w,EAVE-KNEE,w,bars,.35);const L=Math.hypot(RIDGE-X0,H-EAVE);glaze.rotate((X0+RIDGE)/2,(EAVE+H)/2,z,0,0,Math.atan2(H-EAVE,RIDGE-X0),()=>glaze.box(0,0,0,L,w*1.3,w,bars,.35))}
 for(const y of [KNEE+.03,1.75,EAVE])glaze.box(X0,y,8.5,y===1.75?.05:.14,y===1.75?.04:.12,13,bars,.35);for(const t of [.33,.66])glaze.box(X0+(RIDGE-X0)*t,EAVE+(H-EAVE)*t,8.5,.05,.04,13,bars,.35);glaze.box(RIDGE,H-.04,8.5,.16,.2,13,bars,.3);glaze.box(X0+.16,KNEE-.02,8.5,.4,.05,13,0x6a5a48,-2);
 // A faint sheen on the panes, so there is glass and not a hole.
 for(let i=0;i<16;i++)for(const [y0,y1] of [[KNEE,1.75],[1.75,EAVE]]){const z=Z0+(i+.5)*13/16,k=.05+.07*r();veil.face([X0+.02,y0,z+.38],[X0+.02,y0,z-.38],[X0+.02,y1,z-.38],[X0+.02,y1,z+.38],tint(0x7fa6c8,k),0,{to:[1,0,0],ao:[.4,1,1.5,.6]})}
 out.at(-8,0,0,PI/2,()=>nightCity(out,-34,42,0,[-3.6,7.4],-10.8));
 yield;
 // --- North-west: shelf with plate boxes, the painted garden, what sitters pose with ---
 west.at(3.5,0,Z0,0,()=>{const g=west,c=0x5e4430;g.box(0,.98,.82,2.2,.045,1.4,tint(c,1.2),-2);for(const s of [-1,1])for(const z of [.2,1.44])g.box(s*1.04,.48,z,.08,.96,.08,c,-2);g.box(0,.3,.82,2.1,.04,1.36,c,-2);for(const y of [1.5,2.02])g.box(-.02,y,.22,2.1,.04,.34,tint(c,1.1),-2);for(const s of [-1,1])g.box(s*1.04,1.5,.2,.05,1.05,.32,c,-2);
  const box=(x,y,z,w,h,d,t)=>g.at(x,y,z,t,()=>{const k=[0x6d5a44,0x4a5a56,0x7a4a3a,0x857a5e][Math.floor(r()*4)];g.box(0,h/2,0,w,h,d,k,.08);g.box(0,h*.86,0,w+.012,h*.26,d+.012,tint(k,1.3),.08);g.box(0,h*.42,d/2+.004,w*.5,h*.3,.004,0xb8ab8a,.05)});
  for(const [y,z] of [[1.52,.22],[2.04,.22]])for(let x=-.88;x<.85;){const w=.16+.14*r();if(r()<.86)box(x+w/2,y,z,w-.02,.2+.14*r(),.26,0);x+=w}for(let i=0;i<4;i++)box(-.8+i*.52,.32,.8,.42,.3+.12*r(),.5,(r()-.5)*.2);box(-.78,1.0,.62,.42,.26,.34,.1);box(-.8,1.26,.6,.38,.12,.32,-.08);box(.86,1.0,.6,.36,.22,.3,-.12)});block(2.3,Z0,4.65,3.5,2.2);
 west.at(6.7,0,2.55,0,()=>backdrop(west,2.9,2.75));west.at(6.5,0,3.75,.25,()=>ballChair(west));west.at(5.55,0,3.45,0,()=>{west.turn(0,0,0,[[0,.2],[.08,.21],[.12,.13],[.18,.11],[.8,.095],[.86,.14],[.94,.19],[.98,.19],[.98,0]],0x9a9686,.15,14);fern(west,0,.98,0,.95)});
 west.at(6.42,0,3.3,.25,()=>{west.turn(0,0,0,[[0,.17],[.04,.17],[.07,.03]],iron,.6,10);west.rod([0,.05,0],[0,1.5,0],.013,iron,.6,5);west.line([[-.05,1.5,.09],[-.05,1.5,0],[.05,1.5,0],[.05,1.5,.09]],.009,brass,.7,4)});block(5.1,2.3,8.25,4.15,2);
 yield;
 // --- The camera, and light that can be moved ---
 mid.at(8.6,0,7.0,PI+.5,()=>bellows(mid));block(8.2,6.55,9.05,7.45,1.7);
 mid.at(9.7,0,3.2,-.5,()=>{const g=mid;for(let i=0;i<3;i++){const a=i*TAU/3;g.rod([0,.5,0],[.36*sin(a),0,.36*cos(a)],.013,iron,.6,5)}g.rod([0,.4,0],[0,2.1,0],.014,iron,.6,5);g.rotate(0,2.12,.05,1.05,0,0,()=>{for(const f of [false,true])g.sheet(8,4,(u,v)=>{const a=u*TAU,q=.02+.52*v;return [q*sin(a),.2-.2*v*v*1.3,q*cos(a)]},f?0xb7b09a:0x4a4438,.08,{flip:f,ao:u=>.8+.2*abs(sin(u*4*TAU/2))});g.rod([0,-.35,0],[0,.24,0],.01,brass,.7,4)})});block(9.45,2.95,9.95,3.45,2);
 yield;
 // --- Light table for glass plates ---
 mid.at(11.8,0,3.3,0,()=>{const g=mid,c=0x5e4430;for(const x of [-.86,.86])for(const z of [-.42,.42])g.box(x,.42,z,.09,.84,.09,c,-2);g.box(0,.84,0,1.9,.2,1.0,c,-2);g.box(0,.944,0,1.3,.008,.72,0xffe9bd,1.35);for(const s of [-1,1]){g.box(s*.7,.953,0,.07,.016,.8,brass,.7);g.box(0,.953,s*.39,1.42,.016,.06,brass,.7)}g.box(0,.3,0,1.76,.04,.9,c,-2);for(let i=0;i<5;i++)bottle(g,-.7+i*.17,.32,.1*sin(i*3),.8,[0x4a6a58,0x7a5a34][i%2]);g.box(.45,.44,0,.6,.24,.5,0x4a5a56,.08);g.ring(.78,.97,.2,.05,.008,brass,.8,14);g.rod([.8,.96,.25],[.84,.96,.36],.01,0x2a1c14,.3,5);g.box(-.8,.965,.1,.16,.02,.22,0x26343a,1)});block(10.85,2.8,12.75,3.8,1);lamps.push([11.8,1.2,3.3,2.7,0xffdca0]);
 for(const [x,y,w,h,k] of [[10.9,2.1,.44,.58,0],[11.5,2.25,.5,.38,2],[12.15,2.05,.46,.6,1],[12.8,2.2,.5,.4,4],[11.5,1.75,.4,.3,3],[13.4,2.1,.42,.56,0]])mid.rotate(x,y,Z0+.05,0,0,(r()-.5)*.1,()=>{print(mid,w,h,k);mid.ball(0,h*.46,.012,.014,brass,.8,5)});
 yield;
 // --- Lucan's place: stool, a small table with lenses, a lamp above it ---
 mid.at(12.4,0,10.4,0,()=>{const g=mid;g.turn(0,.4,0,[[0,.17],[.02,.19],[.05,.19],[.06,.17],[.06,0]],0x6a4a30,-2,14);for(let i=0;i<4;i++){const a=i*TAU/4+.4;g.rod([.11*sin(a),.41,.11*cos(a)],[.2*sin(a),0,.2*cos(a)],.018,0x5a3d28,0,5)}g.rotate(0,.17,0,PI/2,0,0,()=>g.ring(0,0,0,.165,.01,brass,.6,14))});block(12.2,10.2,12.6,10.6,.5);
 mid.at(11.5,0,10.4,0,()=>{const g=mid;g.turn(0,0,0,[[0,.2],[.03,.2],[.05,.05],[.3,.035],[.66,.04],[.7,.12],[.71,.38],[.738,.38],[.738,0]],mahogany,.35,18);for(const [x,z,q,h] of [[-.16,.1,.055,.1],[-.02,.2,.042,.07],[.1,.16,.036,.13],[-.2,-.1,.04,.06]]){g.turn(x,.74,z,[[0,q],[h*.3,q],[h*.32,q*.82],[h*.8,q*.82],[h*.82,q*1.05],[h,q*1.05],[h,q*.8]],brass,.9,12);g.turn(x,.74+h-.012,z,[[0,q*.8],[.01,0]],0x3a6a80,1,10)}g.box(.16,.742,-.08,.24,.006,.2,0xa09880,.05);g.rotate(.14,.752,-.06,PI/2,0,0,()=>g.ring(0,0,0,.05,.008,brass,.85,12));g.rod([.02,.75,-.2],[.2,.75,-.24],.005,brass,.8,4)});block(11.12,10.02,11.88,10.78,.8);
 mid.at(11.7,0,10.4,0,()=>{const g=mid;g.rod([0,2.75,0],[0,H,0],.012,brass,.7,5);g.turn(0,2.5,0,[[0,.3],[.02,.31],[.16,.2],[.24,.06],[.3,.03]],0x2f5a4c,.6,18);g.turn(0,2.5,0,[[.0,.0],[.0,.29]].reverse(),0xffcf86,1.5,18);g.ball(0,2.47,0,.07,0xffdf9e,1.9,8)});lamps.push([11.7,2.35,10.4,4.6]);
 yield;
 // --- East side of the studio: cupboard, curtain, screen, costumes for sitters ---
 mid.at(M0-.32,0,5.6,-PI/2,()=>{const g=mid,c=0x4e3828;g.box(0,.5,0,2.2,1.0,.56,c,-2);g.box(0,1.02,0,2.3,.05,.64,tint(c,1.3),-2);for(let i=0;i<4;i++)for(let j=0;j<3;j++){g.box(-.82+i*.547,.2+j*.3,.29,.5,.26,.02,tint(c,1.15+.15*((i+j)%2)),-2);g.ball(-.82+i*.547,.2+j*.3,.312,.018,brass,.8,6)}g.box(0,2.0,-.12,2.2,.04,.32,c,-2);g.box(0,1.55,-.12,2.2,.04,.32,c,-2);for(const s of [-1,1])g.box(s*1.08,1.52,-.12,.05,1.0,.32,c,-2);for(let i=0;i<9;i++)bottle(g,-.92+i*.23,1.57,-.1,.95+.4*r(),[0x3f6a5c,0x7a5228,0x5a6a78,0x6a3a34][i%4]);for(let i=0;i<10;i++)g.box(-.9+i*.1,2.13,-.12,.07,.2+.06*r(),.22,[0x6a4a3a,0x3f5450,0x7a6a48][i%3],.08);bottle(g,.4,2.02,-.1,1.3,0x7a5228);
  g.rotate(-.6,1.05,.02,-.2,.2,0,()=>g.at(0,.2,0,0,()=>print(g,.3,.4,1)));g.at(.55,1.045,0,.2,()=>{g.box(0,.12,0,.26,.24,.22,mahogany,-2);g.rotate(0,.12,.11,PI/2,0,0,()=>g.turn(0,0,0,[[0,.07],[.08,.07],[.09,.085],[.12,.085],[.11,0]],brass,.9,12))})});block(14.9,4.45,M0,6.75,2);
 for(const [g,x,a,d] of [[mid,M0-.03,-PI/2,1],[wet,M1+.03,PI/2,-1]])g.at(x,0,9.6,a,()=>{for(const s of [-1,1])g.box(s*1.38,TALL/2,.02,.16,TALL,.12,0x4a3a2c,-2);g.box(0,TALL+.08,.02,2.92,.18,.14,0x4a3a2c,-2);if(d>0){g.rod([-1.6,TALL+.02,.2],[1.6,TALL+.02,.2],.028,brass,.7,7);for(let i=0;i<7;i++)g.at(.72+i*.12,TALL+.02,.2,PI/2,()=>g.ring(0,0,0,.045,.008,brass,.8,10));drape(g,.62,1.62,.03,TALL-.02,.2,{c:0x3a4252,folds:5,nu:30,tie:1.15,lean:1,seed:3})}});
 mid.at(14.6,0,12.6,-1.0,()=>screen(mid,1.9,0x5a4a3a));block(13.8,12.0,15.4,13.2,2);
 yield;
 // --- South: the street door, a rail of costumes, framed work, a couch ---
 south.at(7.2,0,Z1,PI,()=>{const g=south;g.box(0,1.12,.03,1.24,2.25,.05,0x35423e,.12);for(const s of [-1,1])g.box(s*.28,.55,.06,.44,.7,.02,0x465650,.12);g.box(0,1.6,.06,1.0,1.0,.02,0x7a98a8,.9);for(const x of [-.17,.17])g.box(x,1.6,.075,.03,1.0,.03,0x35423e,.12);g.box(0,1.6,.075,1.0,.03,.03,0x35423e,.12);g.ball(.52,1.02,.12,.035,brass,.85,8);for(const s of [-1,1])g.box(s*.72,1.2,.05,.18,2.4,.14,0x4a3a2c,-2);g.box(0,2.44,.06,1.8,.2,.18,0x4a3a2c,-2);g.line([[.3,2.2,.08],[.3,2.28,.2],[.3,2.16,.24]],.008,brass,.7,4);g.turn(.3,2.06,.24,[[0,.055],[.03,.05],[.08,.03],[.1,0]],brass,.9,10)});
 south.at(9.95,0,14.6,PI,()=>{const g=south;for(const s of [-1,1]){g.rod([s*.95,0,0],[s*.95,1.85,0],.02,iron,.6,6);g.rod([s*.95,.03,-.25],[s*.95,.03,.25],.02,iron,.6,5)}g.rod([-1.0,1.85,0],[1.0,1.85,0],.018,brass,.7,6)});for(let i=0;i<5;i++)gown(south,9.2+i*.37,1.83,14.6,i+2,[0x5a3f4a,0x38524f,0x6a5a3c,0x3a4258,0x6a3230][i]);block(8.9,14.2,11.0,Z1,1.9);
 south.at(13.0,0,14.35,PI-.12,()=>chaise(south));block(11.9,13.85,14.1,Z1,.8);south.at(3.4,0,14.2,PI-.5,()=>{const g=south;for(const s of [-1,1])for(const z of [-.3,.3])g.box(s*.5,.3,z,.06,.6,.06,0x4a3626,-2);g.box(0,.62,0,1.15,.04,.76,0x5e4430,-2);for(let i=0;i<4;i++)g.at(-.2+.05*i,.645+i*.035,.03*i,i*.2,()=>g.box(0,.015,0,.42,.03,.32,[0x5a3a34,0x3f5450,0x6a5a3a,0x3a3a4a][i],.08));g.rotate(.36,.65,.05,-.25,.3,0,()=>g.at(0,.17,0,0,()=>print(g,.24,.32,0)))});block(2.75,13.7,4.05,Z1,.9);
 for(const [x,y,w,h,k] of [[5.4,2.05,.62,.82,0],[8.75,2.75,.8,.6,4],[9.8,2.7,.56,.76,1],[10.75,2.75,.7,.52,2],[11.9,2.3,.7,.92,0],[12.85,2.45,.76,.58,1],[13.75,2.3,.56,.76,3],[14.7,2.5,.6,.46,2]])south.at(x,y,Z1-.04,PI,()=>{for(const s of [-1,1]){south.box(s*w/2,0,.02,.06,h+.06,.05,0x4e3526,.35);south.box(0,s*h/2,.02,w+.06,.06,.05,0x4e3526,.35)}south.at(0,0,.012,0,()=>print(south,w,h,k))});
 for(const [z,y,w,h,k] of [[3.0,2.2,.7,.9,1],[3.9,2.35,.6,.46,2],[11.9,2.3,.6,.8,0],[12.8,2.45,.8,.6,4],[13.8,2.25,.6,.8,1]])mid.at(M0-.04,y,z,-PI/2,()=>{for(const s of [-1,1]){mid.box(s*w/2,0,.02,.06,h+.06,.05,0x4e3526,.35);mid.box(0,s*h/2,.02,w+.06,.06,.05,0x4e3526,.35)}mid.at(0,0,.012,0,()=>print(mid,w,h,k))});
 lamps.push([8.55,2.15,14.6,2.8]);south.at(8.3,2.05,Z1-.02,PI,()=>{const g=south;g.rod([0,0,0],[0,.05,.3],.016,brass,.7,6);g.ball(0,0,.02,.06,brass,.7,7,.09,.03);g.turn(0,.08,.32,[[0,.05],[.02,.075],[.16,.1],[.24,.05]],0xffd28c,1.5,12)});
 // Prints on lines high across the studio, the floor below them stays free.
 prints(mid,[5.3,3.35,5.4],[M0-.05,3.3,5.0],.3,15);prints(mid,[5.3,3.3,8.9],[10.9,3.5,12.9],.28,9);prints(south,[RIDGE,3.2,13.9],[M0-.05,3.35,13.5],.3,13);
 // Dust sheets of paper, a rug where people pose.
 west.sheet(16,10,(u,v)=>[5.4+2.5*u,.011,6.0-1.7*v],(u,v)=>{const e=min(u,1-u,v,1-v);return e<.1?tint(0x7a6a44,1):tint(0x5f3432,.75+.3*sin(u*21)*sin(v*15))},.05);for(let i=0;i<9;i++)mid.rotate(5.6+r()*8.5,.014+i*.0008,5.2+r()*7,-PI/2,0,r()*6,()=>print(mid,.16,.21,i%5));
 yield;
 // --- The dark room ---
 const S=[21,2.9,2.5];safelight(wet,S[0],S[1],S[2]);
 wet.at(20.6,0,2.95,0,()=>{const g=wet,c=0x5a4236;g.box(0,.89,0,4.0,.06,1.1,c,-2);for(const x of [-1.9,0,1.9])for(const z of [-.45,.45])g.box(x,.43,z,.1,.86,.1,c,-2);g.box(0,.3,0,3.9,.04,1.0,c,-2);tray(g,-1.62,.92,0,.62,.46,0x9a8f86,0x5a3432);tray(g,-.81,.92,0,.62,.46,0x9a8f86,0x6a4038);for(let i=0;i<4;i++)bottle(g,.55+i*.17,.92,-.36,1.2+.3*(i%2),[0x6a4a2c,0x4a5a54][i%2]);enlarger(g,1.5,.92,.02);g.box(-1.3,.5,0,.7,.36,.6,0x4a3a34,-2);g.box(.1,.46,.1,.5,.28,.5,0x5a4a3a,-2);for(let i=0;i<6;i++)bottle(g,.7+i*.2,.32,.1*sin(i*2),1.1,[0x6a4a2c,0x4a5a54,0x5a3a34][i%3]);g.rod([-1.2,1.0,.18],[-1.0,.98,-.1],.007,0xa89a86,.2,4);g.box(.5,1.15,-.5,.32,.4,.03,0xb0a490,.1)});block(18.5,Z0,22.7,3.55,1);
 for(const y of [1.72,2.2]){wet.box(18.3,y,Z0+.16,1.7,.045,.3,0x5a4236,-2);wet.box(23.5,y,Z0+.16,1.5,.045,.3,0x5a4236,-2);for(let i=0;i<8;i++){bottle(wet,17.6+i*.2,y+.02,Z0+.16,.9+.5*r(),[0x6a4a2c,0x4a5a54,0x5a3a34,0x6a6a70][i%4]);if(i<7)bottle(wet,22.9+i*.2,y+.02,Z0+.16,.9+.5*r(),[0x4a5a54,0x6a4a2c,0x6a6a70][i%3])}}
 // Sink with a tap that drips.
 wet.at(25.4,0,2.5,0,()=>{const g=wet,c=0x8a8680;for(const s of [-1,1]){g.box(s*.62,.78,.05,.07,.3,.9,c,.4);g.box(0,.78,.05+s*.42,1.3,.3,.07,c,.4);g.box(s*.5,.3,.05,.12,.62,.7,0x5a4a42,-1)}g.box(0,.65,.05,1.2,.04,.8,c,.4);g.box(0,.76,.05,1.18,.005,.78,0x2a2426,1);g.pipe([[.0,1.5,-.42],[.0,1.35,-.3],[.0,1.35,-.05],[.0,1.24,-.02]],.022);g.pipe([[0,3.6,-.44],[0,1.5,-.44]],.03);g.valve(0,1.52,-.36,.06)});block(24.7,Z0,26.1,3.0,1);life.push([1,25.4,1.22,2.48,.78]);
 // Shelves on the east wall, stores in the south, everything outside the free ground.
 racks.at(X1-.17,0,9.4,-PI/2,()=>{const g=racks,c=0x54403a;for(const y of [.35,.9,1.45,2.0]){g.box(0,y,0,8.6,.045,.32,c,-2);for(let i=0;i<30;i++){const x=-4.1+i*.283;if(r()<.16)continue;if(r()<.62)bottle(g,x,y+.02,.0,.9+.6*r(),[0x6a4a2c,0x4a5a54,0x5a3a34,0x6a6a70][i%4]);else g.box(x,y+.13,0,.2,.2+.1*r(),.24,[0x5f4c3c,0x44504e,0x6a4438][i%3],.08)}}for(const x of [-4.3,-1.45,1.45,4.3])g.box(x,1.1,0,.06,2.2,.32,c,-2)});block(X1-.36,5.0,X1,13.8,2.2);
 racks.at(21.3,0,Z1-.32,PI,()=>{const g=racks,c=0x54403a;g.box(0,.46,0,5.6,.92,.58,c,-2);g.box(0,.94,0,5.7,.05,.64,tint(c,1.3),-2);for(let i=0;i<7;i++){g.box(-2.4+i*.8,.46,.3,.72,.76,.02,tint(c,1.15+.1*(i%2)),-2);g.ball(-2.12+i*.8,.5,.32,.02,brass,.7,6)}for(let i=0;i<4;i++)g.at(-2.3+i*.34,.965,0,.1*i,()=>g.box(0,.14,0,.28,.28,.4,[0x5f4c3c,0x44504e][i%2],.08));for(let i=0;i<9;i++)g.rotate(.1+i*.05,.97,0,0,0,.12,()=>g.box(0,.13,0,.008,.26,.34,0x4a5a60,.9));g.box(.3,.98,0,.7,.03,.4,c,-2);for(let i=0;i<5;i++)bottle(g,1.4+i*.24,.965,-.02,1.3+.4*r(),[0x6a4a2c,0x4a5a54][i%2])});block(18.4,14.35,24.2,Z1,1);
 racks.at(25.4,0,14.5,PI+.2,()=>{for(let i=0;i<3;i++)racks.box(0,.16+i*.32,0,.8-.08*i,.3,.6,[0x5f4c3c,0x54403a,0x6a5040][i],-2)});block(24.9,14.05,25.95,Z1,1);
 for(const [z,s] of [[6.2,2],[7.1,5]])gown(wet,M1+.24,1.95,z,s,[0x5a4a44,0x6a5a52][s%2]);wet.rod([M1,2.02,5.7],[M1,2.02,7.6],.02,0x54403a,0,5);
 prints(racks,[M1+.12,2.75,3.0],[M1+.12,2.8,8.0],.14,9,1,1.15);prints(racks,[M1+.12,2.75,11.2],[M1+.12,2.8,14.7],.14,7,1,1.15);prints(racks,[16.2,2.85,Z1-.12],[26.6,2.8,Z1-.12],.2,17,1,1.2);prints(racks,[16.3,3.1,4.75],[26.7,3.05,4.6],.26,15,1,1.1);
 yield;
 // --- Light ---
 const moon=[3,5.5,8,10.5,13].map(z=>[2.9,2.6,z,4.6,0x9cc0f0]),warm=[...lamps,[8,2.9,6.5,2.2],[13.5,2.6,7.5,1.8]];
 for(const g of [shell,west,mid,south,glaze])g.bathe([...warm,...moon],{gain:1.15,cold:.95,floor:1.15});
 const glow=[[S[0],S[1]-.1,S[2]+.35,11],[21,2.4,8.5,8],[25,2.2,11.5,5],[17.6,2.2,11.5,5]];for(const g of [dark,wet,racks])redden(g,glow);
 lamps.push([S[0],S[1]-.12,S[2]+.05,5.5,0xff2a18]);
 for(let i=0;i<5;i++)veil.sheet(6,9,(u,v)=>[2.3+5.2*v,3.0*(1-v)+.02,3.6+i*2.35+(u-.5)*1.3+1.2*v],(u,v)=>tint(0x7fa4e0,.06*sin(u*PI)**1.4*(1-v)**.7*min(1,v*6+.2)),0,{ao:()=>1});
 red.turn(S[0],.05,S[2]+.1,[[0,2.9],[2.75,.14]],0x3a0604,0,20,0,true);for(let j=0;j<red.pos.length/3;j++){const k=max(0,(red.pos[j*3+1]-.05)/2.75);red.colors[j*3]*=k;red.colors[j*3+1]*=k;red.colors[j*3+2]*=k}
 yield;
 // --- Meshes ---
 const put=(g,shadow,name,mirrored=false)=>{const o=g.make(material,root,shadow);o.name=name;if(!mirrored)o.layers.set(1);return o};
 put(shell,true,'Studio walls');put(dark,true,'Dark room walls');put(glaze,true,'Glass wall',true);put(out,false,'Night city',true);put(west,true,'Painted garden');put(mid,true,'Studio things');put(south,false,'South side');put(wet,false,'Dark room table',true);put(racks,false,'Shelves and prints');
 const beam=(g,name)=>{const shine=new T.Mesh(g.make(material,null,false).geometry,beam.m||=new T.MeshBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false}));shine.name=name;shine.renderOrder=2;shine.layers.set(1);root.add(shine)};beam.m=null;beam(veil,'Moonlight');beam(red,'Red light');
 redFloor(root,(M0+M1)/2,Z0,X1,Z1,S[0],S[2]+1.4);
 const alive=quietLife(root,life,material.userData.noise);
 block(X0-1.2,Z0-1,X1+1.2,Z0+.1,5);block(X0-1.2,Z1-.1,X1+1.2,Z1+1.2,5);block(X0-1.2,Z0,X0+.36,Z1,5);block(X1-.1,Z0,X1+1.2,Z1,5);block(M0,Z0-1,M1,GAP[0],5);block(M0,GAP[1],M1,Z1+1,5);
 return {root,room:true,blocks,lamps,span:[X0,Z0,X1,Z1],grounds:[['wood',[[X0-.3,Z0-.3,X1+.3,Z1+.3]]]],
  mood:{fog:0x2a343c,low:0x3f4a50,east:0x5a4a44,density:.018,air:[.8,.13,.1,.35],sun:0xa3bff0,sunlight:3.0,hemi:[0x8a9fba,0x6a4a38,2.3],env:.48,lamps:2.0,up:0,lamp:1.2,exposure:1.22,from:[-14,18,14]},
  update(dt,t){material.userData.clock.value=t;alive(t)}};
});
