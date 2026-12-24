import * as T from 'three';
import {PI,TAU,rnd,tint} from './carve.js';
import {Stone,COURSE,flames} from './crypt-craft.js';
import {iron,brass,crate,barrel} from './iron.js';
import {quietLife,coil,bucket,broom} from './life.js';
import {beam,boards,timber,wet,rope,ladder} from './docks-craft.js';
import {chest,chair,bottle,ropeRing,oak} from './warehouse-craft.js';
import {drape,swag,seat,shell,loge,throne,mask,screen,chaise,gramophone,roses,costume,sandbag,web,velvet,gold,plush,plaster} from './lumen-craft.js';
import {inStages} from './stages.js';
const {sin,cos,sqrt,abs,max,min,floor,hypot}=Math;
// The Lumen theatre, seen from its stage: boards and footlights, the painted night
// of the last scene behind you, and in front the dark house with its worn red
// seats. lumen-craft.js holds the pieces. The middle of the stage stays empty.
const X0=2.3,X1=33.7,Z0=2.5,LIP=15,MID=18,OPEN=8.7,TOP=9.2,TRAP=[17.3,8.5,18.7,9.9];
const head=x=>5.5+1.9*sqrt(max(0,1-((x-MID)/OPEN)**2));
export const buildTheater=inStages(function*(material){
 const root=new T.Group(),blocks=[],lamps=[],life=[],r=rnd(1791);
 const shellW=new Stone(3),stage=new Stone(5),wing=new Stone(7),east=new Stone(9),fly=new Stone(11),house=new Stone(13),seats=new Stone(15),paint=new Stone(17),front=new Stone(19);
 const block=(...a)=>blocks.push(a),brick=0x7c6a60;
 yield;
 // --- Brick shell of the stage ---
 shellW.at(0,0,Z0,0,()=>shellW.wall(X0,X1,()=>TOP,brick,{seed:2}));
 shellW.at(X0,0,8.75,PI/2,()=>shellW.wall(-6.3,6.3,()=>TOP,brick,{seed:5}));shellW.at(X1,0,8.75,-PI/2,()=>shellW.wall(-6.3,6.3,()=>TOP,brick,{seed:9}));
 // The wall with the great opening, from behind and with its gilded frame.
 shellW.at(MID,0,LIP-.25,PI,()=>{for(const s of [-1,1])shellW.sheet(8,5,(u,v)=>{const x=s*(OPEN+(15.7-OPEN)*(s>0?u:1-u));return [x,TOP*v,0]},brick,-1,{uv:(u,v,p)=>[p[0]*COURSE,p[1]*COURSE]});
  shellW.sheet(30,3,(u,v)=>{const x=-OPEN+2*OPEN*u,y=head(x+MID);return [x,y+(TOP-y)*v,0]},brick,-1,{uv:(u,v,p)=>[p[0]*COURSE,p[1]*COURSE],ao:()=>.8})});
 {const g=front,at=(t,q,z)=>{const n=40,a=t<1?[MID-OPEN,5.5*t]:t>2?[MID+OPEN,5.5*(3-t)]:[MID-OPEN*cos((t-1)*PI),head(MID-OPEN*cos((t-1)*PI))],s=t<1?[-1,0]:t>2?[1,0]:[-cos((t-1)*PI),sin((t-1)*PI)];return [a[0]+s[0]*q,a[1]+s[1]*q,LIP-.25+z]};
  // A stepped moulding round the opening: q outwards, z towards the stage.
  const prof=[[-.02,.5],[-.02,-.12],[.08,-.2],[.16,-.12],[.3,-.16],[.42,-.1],[.5,-.24],[.6,-.2],[.62,0]];
  for(let j=1;j<prof.length;j++)g.sheet(54,1,(u,v)=>{const a=prof[j-1],b=prof[j];return at(3*u,a[0]+(b[0]-a[0])*v,a[1]+(b[1]-a[1])*v)},[0,0x6d4a24,gold,0x7a5428,0x5b3a24,gold,gold,0x7a5428,0x4a3524][j]||gold,.5,{flip:false,ao:()=>[.5,.9,1,.7,.85,.7,1.1,.9,.6][j]});
  for(let i=0;i<48;i++){const p=at((i+.5)/16,.36,-.17);g.ball(p[0],p[1],p[2],.075,gold,.65,6,.075,.05)}
  // Crest over the middle: a sun with a face, for LUMEN.
  g.at(MID,7.95,LIP-.42,PI,()=>{for(let i=0;i<20;i++){const a=i*TAU/20,l=i%2?.62:.8;g.face([.36*sin(a-.12),.36*cos(a-.12),.05],[l*sin(a),l*cos(a),.0],[l*sin(a),l*cos(a),.0],[.36*sin(a+.12),.36*cos(a+.12),.05],gold,.6,{to:[0,0,1]})}g.ball(0,0,.02,.4,gold,.6,14,.4,.12);mask(g,0,0,.1,2.4,{c:0xc79a4c})})}
 yield;
 // --- Red curtain, gathered at both sides, and the torn valance ---
 front.at(MID,0,LIP-.62,PI,()=>{for(const s of [-1,1]){drape(front,s<0?-OPEN-1.5:OPEN+.12,s<0?-OPEN-.12:OPEN+1.5,.05,6.6,0,{folds:6,tie:2.3,lean:s,deep:.13,seed:3+s,tear:.12,nv:12});drape(front,s<0?-OPEN-2.3:OPEN+1.0,s<0?-OPEN-1.0:OPEN+2.3,.05,6.4,.16,{folds:4,c:0x6c2422,deep:.12,seed:8+s,tear:.2})}
  for(let i=0;i<8;i++){const a=-OPEN+i*2*OPEN/8,b=a+2*OPEN/8,y=head(MID+(a+b)/2)-.02;swag(front,a,b,y+.12,.06,.62+.12*(i%2),{torn:i===2||i===6?.5:.1})}});
 for(const [a,b] of [[7.3,9.3],[26.7,28.7]])block(a,14.05,b,LIP+.2,6);
 block(X0-1,LIP-.35,9.3,LIP+1,6);block(26.7,LIP-.35,X1+1,LIP+1,6);
 yield;
 // --- Edge of the stage with shells, prompter's box in the middle ---
 for(const x of [11.4,13.1,14.8,16.3,19.7,21.2,22.9,24.6]){shell(stage,x,0,14.72);lamps.push([x,.34,14.5,1.5])}
 stage.box(MID,.03,14.9,2*OPEN,.06,.2,0x6b4a2c,-2);stage.face([MID-12,-1.2,LIP],[MID+12,-1.2,LIP],[MID+12,.05,LIP],[MID-12,.05,LIP],0x3b2a20,-2,{to:[0,0,1]});
 stage.at(MID,0,14.55,PI,()=>{
  // The hood is a quarter of a drum, its mouth turned to the players.
  for(const f of [0,1])stage.sheet(14,5,(u,v)=>{const a=PI*u,b=v*PI/2,q=.68-f*.04;return [q*cos(a),(.62-f*.04)*sin(a)*cos(b)*1.0,-.5*sin(b)*sin(a)*(1-f*.05)]},f?0x1b1410:0x5b3a28,f?.05:.2,{flip:!f});
  let p=null;for(let i=0;i<=14;i++){const a=PI*i/14,q=[.68*cos(a),.62*sin(a),.01];if(p)stage.rod(p,q,.035,gold,.7,6);p=q}
  stage.box(0,.05,-.2,1.5,.1,.7,0x4a3022,-2);stage.box(0,.11,-.1,1.1,.02,.4,0x15100c,0)});
 block(17.25,14.35,18.75,LIP+.6,.62);block(9.3,14.62,26.7,LIP+1,.35);
 yield;
 // --- The painted night behind the scene ---
 {const g=paint,z=Z0+.42,A=10.2,B=25.8,H=6.9,moon=[20.6,5.1];
  g.sheet(40,18,(u,v)=>[A+(B-A)*u,.1+H*v,z],(u,v)=>{const x=A+(B-A)*u,y=.1+H*v,d=hypot(x-moon[0],y-moon[1]),n=.5+.5*sin(x*.9+2.2*sin(y*1.7)+y*2.1),m=.5+.5*sin(x*2.3-y*3.1+sin(x));return tint(0x2a4650,.3+.25*v+.4*n*m).lerp(tint(0x7fa09a,1),.6*Math.exp(-d*d*.5)).lerp(tint(0x4f8a84,.8),max(0,.5-v)*.7)},1.12);
  // The moon itself stays out of the polished boards, its glow is enough there.
  fly.at(moon[0],moon[1],z+.012,0,()=>{fly.rotate(0,0,0,PI/2,0,0,()=>fly.post(0,-.004,0,.52,.008,0xe4e6c8,1.35,24));for(const [x,y,q] of [[-.15,.1,.13],[.16,-.12,.09],[.05,.24,.07]])fly.ball(x,y,.004,q,0xb9c4ac,1.2,8,q*.8,.002)});
  const flat=(x0,x1,y0,y1,k,c,m=1.12)=>g.face([x0,y0,z+k],[x1,y0,z+k],[x1,y1,z+k],[x0,y1,z+k],c,m,{to:[0,0,1]});
  const row=(k,c,h0,h1,lit)=>{for(let x=A;x<B;){const w=.5+r()*.8,h=h0+r()*(h1-h0),b=min(B,x+w);flat(x,b,.1,h,k,c);if(r()<.6)g.face([x-.04,h,z+k],[b+.02,h,z+k],[(x+b)/2,h+.35+r()*.3,z+k],[(x+b)/2,h+.35,z+k],c,1.12,{to:[0,0,1]});if(r()<.5)flat(x+w*.2,x+w*.2+.12,h,h+.55,k,c);for(let i=0;i<4;i++)if(r()<lit){const u=x+.1+r()*(w-.25),v=.9+r()*(h-1.2);flat(u,u+.09,v,v+.15,k+.004,0xffb04c,1.7)}x+=w}};
  row(.02,0x27424c,2.4,3.5,.2);
  // The dome again, as everywhere in this city.
  {const x=22.6,k=.03,c=0x1d343d;flat(x-.95,x+.95,2,3.5,k,c);g.sheet(14,3,(u,v)=>{const a=PI*u;return [x+.9*cos(a)*(1-v),3.5+(1.25*sin(a))*(1-v),z+k]},c,1.12);flat(x-.1,x+.1,4.7,5.1,k,c);g.rod([x,5.1,z+k],[x,5.5,z+k],.02,c,1.12,4)}
  row(.04,0x182b34,1.5,2.5,.45);row(.06,0x0f1f27,.8,1.5,.3);
  // Tears where the canvas gave way, and its battens.
  for(const [x,y,l] of [[14.4,6.6,1.1],[24.2,3.4,.8],[11.6,4.4,.7]])g.face([x-.09,y,z+.08],[x+.02,y-l,z+.08],[x+.05,y-l*.6,z+.08],[x+.12,y,z+.08],0x090f12,0,{to:[0,0,1]});
  for(const y of [.05,H+.12])wing.rod([A-.2,y,z],[B+.2,y,z],.05,timber,0,7);for(let x=A;x<=B;x+=2.6)fly.rod([x,H+.1,z],[x,TOP,z],.012,rope,0,4)}
 block(X0-1,Z0-1,X1+1,Z0+.75,8);
 // Flats: two house fronts of canvas and laths, painted by the same hand.
 for(const [x,s,c] of [[11.3,1,0x3c5a5a],[24.5,-1,0x5a4a44]])wing.at(x,0,3.72,s*.12,()=>{const g=wing,h=3.5;g.box(0,h/2,0,1.7,h,.05,c,.08);g.face([-.85,h,.026],[.85,h,.026],[0,h+.8,.026],[0,h+.8,.026],tint(c,.7),.05,{to:[0,0,1]});for(const [u,v,l] of [[-.42,2.5,1],[.42,2.5,0],[.42,1.15,1]]){g.box(u,v,.03,.42,.66,.02,0x14212a);g.box(u,v,.036,.34,.58,.02,l?0xc9782c:0x25404a,l?1.35:.1);g.box(u,v,.05,.03,.58,.01,0x14212a);g.box(u,v,.05,.34,.03,.01,0x14212a);g.box(u,v-.36,.05,.52,.06,.05,tint(c,1.4))}
  g.box(-.42,.75,.03,.6,1.5,.02,0x3b2418,.05);g.ball(-.24,.72,.05,.025,brass,.7,6);for(let y=.2;y<h;y+=.28)g.box(0,y,.027,1.7,.012,.004,tint(c,.6));g.rod([0,1.9,-.03],[0,.02,-.5],.03,timber,0,5)});
 block(10.3,Z0,12.3,4.05,4);block(23.5,Z0,25.6,4.05,4);
 wing.at(13.35,.0,4.05,.12,()=>{wing.box(0,.06,0,1.5,.12,1.15,0x5b2422,.1);wing.at(0,.12,0,0,()=>throne(wing))});block(12.5,Z0,14.2,4.7,1.5);
 yield;
 // --- Legs of dark cloth between stage and wings ---
 for(const [a,b,s] of [[7.5,9.2,1],[26.8,28.5,2]]){stage.at(0,0,7.95,0,()=>{drape(stage,a,b,.08,6.8,0,{folds:5,c:0x274a4c,seed:s,tear:.1})});stage.at(0,0,7.85,PI,()=>drape(stage,-b,-a,.08,6.8,0,{folds:5,c:0x274a4c,seed:s,tear:.1}));fly.rod([a-.2,6.85,7.9],[b+.2,6.85,7.9],.045,timber,0,6);block(a,7.72,b,8.1,5)}
 yield;
 // --- Fly loft: battens, ropes, sandbags, a gangway ---
 for(const z of [5.2,7.9,10.6,13.2]){beam(fly,[X0,7.6,z],[X1,7.6,z],.16,.24,wet);for(const x of [7.2,14.4,21.6,28.8])fly.rod([x,7.6,z],[x,TOP,z],.014,rope,0,4)}
 for(const [z,y] of [[6.5,5.6],[9.3,6.1],[12,5.7]]){fly.rod([9.6,y,z],[26.4,y,z],.04,0x39434a,.5,6);for(const x of [10,15.3,20.7,26])fly.rod([x,y,z],[x,TOP,z],.012,rope,0,4);
  for(let i=0;i<5;i++){const x=11+i*3.4;fly.rotate(x,y-.2,z,.5,0,0,()=>{fly.turn(0,-.16,0,[[0,.13],[.05,.14],[.26,.08],[.3,.03]],iron,.6,9);fly.post(0,-.165,0,.12,.01,i%2?0xffc070:0x5a4a34,i%2?1.5:.4,10)})}}
 for(const [x,y,z] of [[10.4,4.6,5.2],[11.2,5.3,7.9],[25.7,4.5,5.2],[24.8,5.2,10.6],[8.6,4.7,10.6],[27.4,4.9,10.6],[16.2,5.9,4.6]])sandbag(fly,x,y,z,7.6);
 for(const s of [-1,1]){const x=s<0?X0+.7:X1-.7;fly.box(x,5.2,8.7,1.3,.07,12.2,tint(wet,.9),-2);for(let z=3.2;z<14.6;z+=1.9){fly.rod([x-s*.62,5.2,z],[x-s*.62,6.15,z],.028,timber,0,5);fly.rod([x+s*.6,4.5,z],[x-s*.6,5.16,z],.04,wet,0,5)}for(const y of [5.7,6.12])fly.rod([x-s*.62,y,2.6],[x-s*.62,y,14.6],.025,timber,0,5)}
 fly.sheet(4,4,(u,v)=>[X0+(X1-X0)*u,TOP,Z0+(LIP-Z0)*v],0x11191b,0,{flip:false});
 // Pin rail with coiled lines on the west wall.
 {const g=wing;for(const y of [1.05,1.5])g.box(X0+.14,y,9.1,.14,.1,2.5,timber,-2);for(let i=0;i<9;i++){const z=8.05+i*.27;g.rod([X0+.14,.9,z],[X0+.14,1.7,z],.016,brass,.4,5);g.rod([X0+.2,1.5,z],[X0+.3+.03*(i%3),5.1,z+.02],.012,rope,0,4);g.ring(X0+.23,1.12,z,.0001,.05,rope,0,4);g.at(X0+.24,1.12,z,PI/2,()=>g.ring(0,-.12,0,.075,.02,tint(rope,.7+g.r()*.5),0,9,0,TAU,.2))}block(X0,7.8,X0+.5,10.4,1.7)}
 yield;
 // --- Stage door in the west ---
 wing.at(X0,0,12.4,PI/2,()=>{const g=wing;g.box(0,1.12,.0,1.5,2.24,.1,0x11100e);boards(g,-.62,.62,.03,2.1,.07,0x3c5a4c,{w:.21});for(const y of [.4,1.65]){g.box(0,y,.11,1.1,.09,.03,iron,.5)}g.ball(.48,1.05,.14,.04,brass,.8,8);for(const s of [-1,1])g.box(s*.71,1.1,.08,.15,2.2,.18,0x54402e,-2);g.box(0,2.24,.08,1.6,.16,.2,0x54402e,-2);
  g.box(0,2.72,.1,.9,.24,.05,0x2a1a10,.1);g.box(0,2.72,.13,.8,.16,.02,0xd9832c,1.35);for(const x of [-.27,-.09,.09,.27])g.box(x,2.72,.145,.09,.1,.01,0x2a1408);
  g.box(1.35,1.5,.05,.8,1.0,.05,oak,-2);for(let i=0;i<8;i++)g.rotate(1.12+(i%3)*.23,1.8-floor(i/3)*.3,.085,0,0,(g.r()-.5)*.3,()=>g.box(0,0,0,.18,.24,.005,tint(0xb9ad8c,.7+g.r()*.4)))});
 wing.rod([X0,2.9,11.3],[X0+.6,3.0,11.3],.025,iron,.6,5);wing.lantern(X0+.6,2.98,11.3,.95);lamps.push([X0+.62,2.65,11.3,3.6]);
 yield;
 // --- Pell's corner: bench, plaster faces, half masks, slate ---
 {const g=wing;chest(g,4.8,0,6.6,2.4,.84,1.3,PI/2,0x6b4e36);for(let i=0;i<7;i++)g.rotate(4.35+(i%3)*.36,.87,5.65+floor(i/3)*.42,-PI/2+.5,.9,0,()=>mask(g,0,0,0,1.15,{half:i%3===1}));
  g.turn(5.15,.84,7.4,[[0,.12],[.1,.15],[.12,.15],[.13,.13],[.05,.1]],0xa9a493,.2,12);bottle(g,4.4,.84,7.55,.8,0x6b5a3a);g.rod([4.95,.88,6.95],[5.3,.9,7.05],.012,oak,0,4);wing.cluster(4.25,.84,7.2,3,.09,{tall:.22});lamps.push([4.3,1.3,7.15,2.4]);
  g.at(X0+.02,0,6.6,PI/2,()=>{boards(g,-1.6,1.6,1.35,2.75,.03,0x54402e,{w:.36});for(let j=0;j<3;j++)for(let i=0;i<8;i++)if((i*5+j*3)%7)mask(g,-1.35+i*.38,2.5-j*.42,.07,1.05,{half:(i+j)%3!==0,tilt:(g.r()-.5)*.2,c:tint(0xc9c4b2,.75+g.r()*.35)})});
  // Slate on an easel, with what he wanted to say.
  g.at(3.5,0,4.3,.7,()=>{for(const s of [-1,1])g.rod([s*.38,0,.12],[s*.1,1.7,-.05],.022,timber,0,5);g.rod([0,0,-.5],[0,1.6,-.05],.02,timber,0,5);g.rotate(0,1.1,.06,-.1,0,0,()=>{g.box(0,0,0,.86,.66,.03,oak,-2);g.box(0,0,.018,.76,.56,.01,0x1c2627,.2);for(let i=0;i<4;i++)for(let x=-.31;x<.2+.1*sin(i*3);x+=.05)g.rod([x,.18-i*.12+.02*sin(x*90),.026],[x+.045,.18-i*.12+.02*sin(x*90+4),.026],.005,0xb9c0b8,0,3)})});
  g.box(5.4,.24,8.3,.4,.05,.4,oak,-2);for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]])g.rod([5.4+a*.15,.24,8.3+b*.15],[5.4+a*.19,0,8.3+b*.19],.018,oak,0,5);}
 block(4.05,5.35,5.55,7.85,.95);block(X0,3.2,4.1,4.75,1.7);
 yield;
 // --- Costumes on their rails ---
 {const g=wing,rail=(x0,x1,z)=>{for(const x of [x0,x1]){g.rod([x,.06,z],[x,1.75,z],.022,iron,.6,6);g.rod([x,.06,z-.28],[x,.06,z+.28],.022,iron,.6,5)}g.rod([x0-.1,1.75,z],[x1+.1,1.75,z],.02,iron,.6,6)},cs=[0x7a2c2a,0x35545c,0x6e5a34,0x4a3148,0x39503a,0x8a7a62];
  rail(6.1,8.9,3.75);for(let i=0;i<9;i++)costume(g,6.25+i*.25,1.65,3.75,cs[i*5%6],i,PI/2+(g.r()-.5)*.4,1.1+.25*g.r());
  costume(g,9.6,1.72,3.62,0x3a3f42,1,.2,1.2);g.rod([9.6,1.78,3.3],[9.6,1.85,3.62],.016,iron,.6,5);
  for(let i=0;i<4;i++){g.turn(6.3+i*.55,1.98+(i%2)*.0,3.3,[[0,.2],[.02,.19],[.03,.1],[.14,.095],[.15,0]],cs[(i+2)%6],.1,10,0,true)}g.box(7.2,1.92,3.3,2.4,.04,.4,oak,-2);
  chest(g,7.1,0,4.55,1.2,.42,.5,.05);}
 block(5.8,Z0,10.0,4.0,2);block(6.4,4.0,7.8,4.85,.5);
 crate(wing,4.0,0,13.95,.8,.1);crate(wing,5.0,0,14.05,.7,-.15);coil(wing,6.0,14.0);barrel(wing,6.75,0,14.15,.33);block(3.5,13.4,7.2,LIP,.9);
 // A stage moon, a wooden wave and a spear or two, put away.
 wing.at(X0+.3,0,13.9,PI/2-.0,()=>{wing.rotate(.1,1.75,.1,PI/2-.12,0,0,()=>wing.post(0,0,0,.55,.04,0xb9b48c,.3,22))});
 yield;
 // --- The diva's room, half open, in the east ---
 {const g=east;g.at(29.0,0,5.0,.25,()=>screen(g));block(27.7,4.6,30.4,5.45,1.9);
  g.sheet(1,1,(u,v)=>[28.1+4.6*u,.012,12.2-4.6*v],0x5a2624,.05);for(const q of [.12,.3])for(const [a,b] of [[[28.1+q,12.2-q],[32.7-q,12.2-q]],[[28.1+q,7.6+q],[32.7-q,7.6+q]],[[28.1+q,7.6+q],[28.1+q,12.2-q]],[[32.7-q,7.6+q],[32.7-q,12.2-q]]])g.box((a[0]+b[0])/2,.014,(a[1]+b[1])/2,abs(b[0]-a[0])+.05,.004,abs(b[1]-a[1])+.05,q<.2?gold:0x3f6660,.1);
  for(let i=0;i<9;i++)g.at(30.4+1.35*sin(i*TAU/9),.014,9.9+1.35*cos(i*TAU/9),i,()=>g.post(0,0,0,.1,.004,i%2?gold:0x7d3a34,.05,6));
  g.at(31.0,0,12.9,PI,()=>chaise(g));block(29.8,12.45,32.3,13.4,.7);
  g.at(32.9,0,10.4,-.6,()=>{g.turn(0,0,0,[[0,.24],[.04,.24],[.08,.06],[.6,.045],[.66,.3],[.7,.31],[.7,0]],0x5b3a24,.25,14,0,true);g.at(0,.7,0,-.5,()=>gramophone(g))});block(32.55,10.05,X1,10.8,1.5);
  // Stool with a round red cushion.
  for(let i=0;i<3;i++){const a=i*TAU/3;g.rod([29.7+.1*sin(a),.4,9.3+.1*cos(a)],[29.7+.2*sin(a),0,9.3+.2*cos(a)],.022,gold,.6,6)}g.turn(29.7,.38,9.3,[[0,.19],[.05,.22],[.1,.21],[.12,.15],[.12,0]],velvet,.15,14,0,true);
  for(const [x,z,s,c] of [[32.9,8.2,1.5,0xa8262c],[32.6,4.3,1.7,0xb8a890],[28.5,13.0,1.4,0xa8262c],[31.6,4.1,1.3,0xa8262c]])roses(g,x,0,z,s,c,11);block(32.6,7.95,X1,8.5,.8);block(31.2,Z0,X1,4.65,.9);
  // Fan mail in a basket and on the floor.
  g.turn(32.1,0,9.2,[[0,.2],[.3,.27],[.31,.24],[.1,.2],[.1,0]],0x8a6f48,.05,12);for(let i=0;i<34;i++){const a=g.r()*TAU,q=i<14?g.r()*.2:.35+g.r()*.6;g.rotate(32.1+q*sin(a),i<14?.26+g.r()*.12:.016+i*.0006,9.2+q*cos(a),i<14?g.r()-.5:0,g.r()*6,i<14?g.r()-.5:0,()=>{g.box(0,0,0,.17,.006,.11,tint([0xc9bd9c,0xc79c94,0xaebcb8][i%3],.7+g.r()*.4),.05);if(i%2)g.ball(0,.004,0,.012,velvet,.4,5,.005)})}block(31.8,8.9,32.4,9.5,.4);
  // Her gowns, and playbills of better years on the brick.
  g.rod([28.4,1.95,3.4],[31.0,1.95,3.4],.022,brass,.6,6);for(const x of [28.4,31.0])g.rod([x,1.95,3.4],[x,2.1,Z0],.02,brass,.6,5);for(let i=0;i<7;i++)costume(g,28.65+i*.35,1.85,3.4,[0x8c2a36,0x3f6660,0xa08a54,0x5a3a5c][i%4],i,PI/2+(g.r()-.5)*.5,1.5);block(28.2,Z0,31.2,3.8,2);
  g.at(X1-.02,0,8.75,-PI/2,()=>{for(const [x,y,w,h,c] of [[-4.9,2.2,.7,1.0,0xb09a6c],[2.2,2.1,.75,1.1,0x9c5a44],[3.2,2.35,.6,.85,0x8fa39a],[4.3,2.0,.7,1.0,0xb09a6c]]){g.box(x,y,.02,w+.08,h+.08,.03,gold,.4);g.box(x,y,.04,w,h,.01,c);g.ball(x,y+.05,.045,w*.24,tint(c,.4),0,10,h*.24,.003);g.ball(x,y+.2*h,.047,w*.12,tint(c,1.25),0,8,h*.1,.003);for(const v of [-.33,-.4,.4])g.box(x,y+v*h,.047,w*.7,h*.05,.004,tint(c,.3))}});
  g.rod([X1,2.9,9.6],[X1-.6,3.0,9.6],.025,brass,.6,5);g.lantern(X1-.6,2.98,9.6,.95);lamps.push([X1-.62,2.65,9.6,3.8]);
  g.turn(32.95,0,11.6,[[0,.2],[.04,.2],[.07,.05],[1.45,.03],[1.5,.05]],brass,.7,10,0,true);g.turn(32.95,1.38,11.6,[[0,.3],[.32,.13],[.34,0]],0xd98a4c,1.5,14);for(let i=0;i<14;i++){const a=i*TAU/14;g.rod([32.95+.3*sin(a),1.38,11.6+.3*cos(a)],[32.95+.3*sin(a),1.29,11.6+.3*cos(a)],.008,gold,.5,3)}lamps.push([32.95,1.35,11.6,2.8]);block(32.75,11.4,X1,11.8,1.6);
 }
 block(31.5,5.4,X1,7.4,1.1);
 yield;
 // --- Trapdoor with steps that go down into the yellow light ---
 const lid=new Stone(23),flap=new T.Group(),pit=new Stone(25);const [tx0,tz0,tx1,tz1]=TRAP;
 boards(lid,-.7,.7,-1.4,0,0,0x6b4426,{w:.2,d:.05,gap:.008});lid.box(-.45,-.25,.0,.1,.1,.06,iron,.6);lid.box(.45,-.25,.0,.1,.1,.06,iron,.6);lid.ring(0,-1.2,.03,.06,.011,iron,.7,12);for(const y of [-.3,-1.1])lid.box(0,y,-.05,1.3,.12,.05,wet,-2);
 // Lid built upright, laid down by its turn: y runs towards the footlights.
 flap.position.set(MID,-.026,tz0);root.add(flap);
 for(const [a,b,to] of [[[tx0,tz1],[tx0,tz0],[1,0,0]],[[tx1,tz0],[tx1,tz1],[-1,0,0]],[[tx0,tz0],[tx1,tz0],[0,0,1]],[[tx1,tz1],[tx0,tz1],[0,0,-1]]])pit.face([a[0],-2.6,a[1]],[b[0],-2.6,b[1]],[b[0],0,b[1]],[a[0],0,a[1]],0x6a5030,-2,{to,ao:[1.6,1.6,.7,.7]});
 for(let i=0;i<7;i++)pit.box(MID,-.3-i*.33,tz1-.12-i*.17,1.36,.06,.26,0x7a5a34,-2);pit.face([tx0,-2.6,tz1],[tx1,-2.6,tz1],[tx1,-2.6,tz0],[tx0,-2.6,tz0],0xd9a23c,1.5,{to:[0,1,0]});
 const shine=new Stone(27);for(const s of [-1,1])for(const q of [0,1])shine.sheet(4,6,(u,v)=>q?[MID+s*(.1+.0*v),-1.6+3*v,tz0+1.4*u]:[tx0+1.4*u,-1.6+3*v,tz0+.7+s*.12],(u,v)=>tint(0xffb23c,.2*sin(PI*u)*(1-v)**1.4),0);
 for(const [a,b,c,d] of [[tx0-.03,tz0-.03,tx1+.03,tz0],[tx0-.03,tz1,tx1+.03,tz1+.03],[tx0-.03,tz0,tx0,tz1],[tx1,tz0,tx1+.03,tz1]])stage.box((a+c)/2,.003,(b+d)/2,c-a,.008,d-b,0x1a120c);
 yield;
 // --- The house ---
 {const g=house,W=[7.2,28.8],back=29.2,fl=z=>-1.15+max(0,z-17.5)*.085;
  g.sheet(6,8,(u,v)=>[W[0]-.5+(W[1]-W[0]+1)*u,fl(back-(back-LIP)*v),back-(back-LIP)*v],0x2c2220,.05,{});
  g.sheet(1,8,(u,v)=>[MID-.6+1.2*u,fl(back-(back-LIP)*v)+.012,back-(back-LIP)*v],0x5e2422,.05,{});
  for(const s of [-1,1]){const x=s<0?W[0]:W[1];g.at(x,0,22.1,s<0?PI/2:-PI/2,()=>{g.sheet(10,6,(u,v)=>[-7.2+14.4*u,-1.3+10.6*v,0],plaster,.05,{ao:(u,v)=>.55+.3*v});
    for(const [y,h] of [[1.15,2.1],[4.35,2.1]])for(let i=0;i<4;i++){const u=-5.1+i*2.95;loge(g,s<0?-u:u,y,2.4,h,{light:(i+(y>2?1:0))%4===1?1:0})}
    for(const y of [-.1,3.7,6.95])g.box(0,y,.06,14.4,.16,.2,gold,.5);
    for(const y of [1.6,4.8]){const u=(s<0?1:-1)*6.75;g.box(u,y,.1,.1,.4,.1,brass,.7);g.turn(u,y+.1,.26,[[0,.05],[.2,.12],[.22,.04]],0xffb65c,1.9,8)}})}
  // Back wall with a gallery that bends towards the stage.
  g.at(MID,0,back,PI,()=>{g.sheet(10,6,(u,v)=>[-10.8+21.6*u,-1.3+10.6*v,0],plaster,.05,{ao:(u,v)=>.5+.3*v});for(const y of [1.5,4.6]){const b=(u,v)=>{const x=-10.8+21.6*u;return [x,y-.5+1.0*v,1.0+1.5*(x/10.8)**2+.12*sin(PI*v)]};g.sheet(26,4,b,(u,v)=>v>.8||v<.2?gold:0x39514f,.25,{ao:(u,v)=>.55+.4*v});g.sheet(20,1,(u,v)=>{const p=b(u,0);return [p[0],p[1],p[2]*v]},0x1b2626,.05,{flip:true});for(let i=0;i<30;i++){const p=b((i+.5)/30,.5);g.ball(p[0],p[1],p[2]+.02,.1,gold,.5,5,.16,.05)}for(let i=0;i<17;i++)g.face([-9.6+i*1.2-.25,y+.4,.5],[-9.6+i*1.2+.25,y+.4,.5],[-9.6+i*1.2+.2,y+1.05,.6],[-9.6+i*1.2-.2,y+1.05,.6],plush,.1,{to:[0,0,1]})}
   for(const s of [-1,1]){g.box(s*4,.0,.05,1.7,2.4,.08,0x3a2418,-2);g.box(s*4,.35,.1,1.3,1.6,.02,0x120c0a)}});
  for(let j=0;j<10;j++){const z=16.6+j*1.12;for(let i=0;i<9;i++)for(const s of [-1,1]){if((i*13+j*7+(s>0?5:0))%31===3)continue;const x=MID+s*(.98+i*.6),bend=.05*(i*.6)**2*.25;seat(seats,x,fl(z),z-bend+.4,tint(plush,.7+seats.r()*.6))}}
  // Ceiling, and the chandelier nobody lights any more.
  g.sheet(10,8,(u,v)=>{const x=W[0]+(W[1]-W[0])*u,z=LIP+(back-LIP)*v,d=hypot(x-MID,(z-22)*1.3);return [x,9.0+1.2*max(0,1-(d/7)**2),z]},(u,v)=>{const x=W[0]+(W[1]-W[0])*u-MID,z=(LIP+(back-LIP)*v-22)*1.3,d=hypot(x,z);return d<7&&d>6.0?tint(gold,.7):tint(0x35504f,.8)},.1,{});
  g.at(MID,7.3,22,0,()=>{g.rod([0,.4,0],[0,2.9,0],.03,brass,.5,5);g.turn(0,-.5,0,[[0,0],[.06,.1],[.2,.16],[.4,.06],[.7,.09],[.95,.03]],brass,.6,10,0,true);for(const [q,y,n] of [[1.25,0,12],[.75,.5,8]]){g.rotate(0,y,0,PI/2,0,0,()=>g.ring(0,0,0,q,.035,brass,.7,24));for(let i=0;i<n;i++){const a=i*TAU/n,p=[q*sin(a),y,q*cos(a)];g.rod([0,y-.2,0],p,.018,brass,.6,4);g.post(...p,.035,.2,0x9a9074,.1,5);g.ball(p[0],y-.14,p[2],.03,0x7fa8a4,.95,5,.06);g.rod([p[0]*.95,y,p[2]*.95],[p[0]*.1,1.6,p[2]*.1],.008,brass,.5,3)}}});
 }
 web(stage,9.4,5.3,14.3,1.3,0,1);web(stage,26.6,5.3,14.3,1.5,0,-1);web(wing,X0+.08,5.0,2.62,1.2,0,1);web(house,7.35,7.0,15.4,1.6,PI/2+PI,-1);web(east,X1-.08,5.0,2.62,1.3,0,-1);
 yield;
 // --- Light ---
 const over=[[14,5.4,8,3],[22,5.4,8,3],[MID,5.2,11.5,3]],dusk=[[MID,3.5,20,7,0x7fd0c8],[MID,5,26,8,0x7fd0c8],[11,3,23,4,0x7fd0c8],[25,3,23,4,0x7fd0c8]],glim=[[MID,.8,15.8,3],[13,.8,15.8,3],[23,.8,15.8,3]];
 for(const g of [shellW,stage,wing,east,fly,front,lid])g.bathe([...lamps,...over],{gain:g===east||g===wing?.8:g===front?2.2:1.1,cold:1,floor:.95});
 for(const g of [house,seats])g.bathe([...glim,...dusk],{gain:1.7,cold:1.5,floor:1});
 yield;
 // --- Meshes ---
 const put=(g,shadow,name,plain=true,to=root)=>{const o=g.make(material,to,shadow);if(!o)return;o.name=name;if(!plain)o.layers.set(1);return o};
 put(shellW,false,'Stage walls');put(stage,true,'Edge of the stage');put(wing,true,'West wing',false);put(east,true,'East wing',false);put(fly,false,'Fly loft',false);put(front,false,'Curtain and frame');put(paint,false,'Painted night');put(house,false,'House',false);put(seats,false,'Seats',false);
 const lidMesh=put(lid,true,'Trapdoor',true,flap),pitMesh=put(pit,false,'Under the stage',false);
 const ray=new T.Mesh(shine.make(material,null,false).geometry,new T.MeshBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false,opacity:0}));ray.name='Light from below';ray.renderOrder=2;ray.layers.set(1);root.add(ray);
 lidMesh.rotation.x=0;
 const trap=k=>{flap.rotation.x=-PI/2-k*1.75;pitMesh.visible=ray.visible=k>.01;ray.material.opacity=min(1,k*1.4)};trap(0);
 const flicker=flames(root,[...stage.flames,...wing.flames]);
 for(const x of [12,16,20,24])life.push([0,x,-1,16.2,2.2,.6,0x2c5a58]);
 const alive=quietLife(root,life,material.userData.noise);
 block(X0-1.2,Z0-1,X0+.12,LIP+1,7);block(X1-.12,Z0-1,X1+1.2,LIP+1,7);
 return {root,room:true,blocks,lamps,span:[X0,Z0,X1,LIP+5],trap,
  grounds:[['wood',[[X0-.6,Z0-1,tx0,LIP],[tx1,Z0-1,X1+.6,LIP],[tx0,Z0-1,tx1,tz0],[tx0,tz1,tx1,LIP]]]],
  mood:{fog:0x1d3f42,low:0x2f6462,east:0x3f7a74,density:.026,air:[.8,.13,.1,.35],sun:0xffdcae,sunlight:1.5,hemi:[0x7fa3a6,0x6a4a34,1.35],env:.4,lamps:1.9,up:0,lamp:1.2,exposure:1.2,from:[7,24,15]},
  update(dt,t){material.userData.clock.value=t;flicker(t);alive(t);if(ray.visible)ray.material.opacity*=.985+.015*sin(t*9)}};
});
