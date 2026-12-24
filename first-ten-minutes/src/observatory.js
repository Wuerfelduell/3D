import * as T from 'three';
import {PI,TAU,rnd,tint} from './carve.js';
import {Stone,COURSE,flames} from './crypt-craft.js';
import {iron,brass,gild,crate} from './iron.js';
import {quietLife} from './life.js';
import {boards,bolt,beam,timber,wet,ashlar} from './docks-craft.js';
import {chest,chair,lattice,armillary,bottle,oak} from './warehouse-craft.js';
import {wheel,hoop,mantel,bronze} from './clock-craft.js';
import {inStages} from './stages.js';
const {sin,cos,sqrt,abs,max,min,floor,round,hypot}=Math;
// Professor Starling's observatory: a round room under a dome whose slit stands
// open to the north. The telescope looks down through it, at the city. In case 9
// he has turned it to the sky (after), and dome.js builds the same room at night.
const CX=11,CZ=11,R=8.2,H=3.5,RISE=4.1,GAP=.235,PANE=.235+(TAU-.47)*2/16;
const up=new T.Vector3(0,1,0);
// Pier with its fork, z where it stands, and the tube on it: wide in front,
// stepped down behind, bound with rings. dir is where it looks, tail its length behind.
export function telescope(g,z,dir,{lift=0,tail=3.1}={}){
 g.turn(CX,0,z,[[0,.78,.78,.6],[.12,.78],[.16,.62],[.3,.56],[.34,.44],[1.5+lift,.3],[1.56+lift,.42],[1.66+lift,.42],[1.7+lift,.3]],0x4c5050,.5,8,PI/8);for(let i=0;i<8;i++){const a=i*PI/4;g.post(CX+.7*sin(a),.12,z+.7*cos(a),.035,.04,brass,.7,6)}
 g.turn(CX,1.7+lift,z,[[0,.26],[.25,.22],[.3,.3],[.4,.3],[.45,.2]],brass,.75,14,0,true);const y=2.95+lift;
 for(const s of [-1,1]){g.box(CX+s*.52,2.6+lift,z,.12,1.2,.42,0x4c5050,.5);g.at(CX+s*.6,y,z,s*PI/2,()=>g.rotate(0,0,0,PI/2,0,0,()=>g.turn(0,-.04,0,[[0,.2],[.08,.2],[.12,.12],[.16,.0]],brass,.8,14)))}g.box(CX,2.05+lift,z,1.16,.14,.5,0x4c5050,.5);
 g.transform(CX,y,z,new T.Quaternion().setFromUnitVectors(up,new T.Vector3(...dir).normalize()),()=>{const rows=[[-tail,.0],[-tail,.13],[.6-tail,.13],[.6-tail,.2],[-1.4,.2],[-1.35,.29],[.9,.31],[.95,.36],[3.5,.42],[3.55,.5],[4.0,.52],[4.02,.44],[3.7,.42],[3.7,0]];g.turn(0,0,0,rows,0x9a7038,.72,22);for(const [y,q] of [[.6-tail,.215],[-1.35,.31],[-.6,.32],[.0,.335],[.55,.335],[.95,.385],[2.0,.41],[3.0,.43],[3.55,.52]])g.turn(0,y-.035,0,[[0,q-.03],[.01,q],[.06,q],[.07,q-.03]],gild,.85,22);g.post(0,3.71,0,.42,.01,0x4a86a0,.95,20);
  // Finder on top, and a counterweight.
  g.turn(0,-1.2,-.48,[[0,0],[0,.05],[.3,.05],[.32,.07],[1.6,.075],[1.62,.0]],brass,.8,10);for(const y of [-.8,.1])g.rod([0,y,-.48],[0,y,-.3],.025,iron,.6,6)});
 // Big wheel to swing it, with its worm.
 g.at(CX+.95,1.35,z+.35,PI/2-.2,()=>wheel(g,.42,20,{c:bronze,d:.05,spokes:6}));g.rod([CX+.3,1.35,z+.15],[CX+1.0,1.35,z+.35],.035,iron,.6,7);g.ring(CX,.9,z,.0001,.04,iron,.4,4);
}
// dome: the night of case 9. Then the telescope, the moonlight and whatever stood
// in the way are left out, and dress() puts its own things into the same builders.
export const buildObservatory=inStages(function*(material,{dome=false,dress}={}){
 const root=new T.Group(),blocks=[],lamps=[],life=[],r=rnd(1846);
 const shell=new Stone(3),trim=new Stone(5),glass=new Stone(7),scope=new Stone(9),later=new Stone(19),west=new Stone(11),east=new Stone(13),night=new Stone(15),floorThings=new Stone(17);
 const block=(...a)=>blocks.push(a),wall=0x7a7f8c,copper=0x4a665f;
 const end=g=>g.transform(9.6,1.45,11.7,new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(0,.55,.8).normalize()),()=>g.turn(0,-.1,0,[[0,0],[0,.045],[.03,.075],[.05,.055],[.2,.06],[.22,.085],[.3,.085]],0x2a2f33,.7,12));
 // A place on the wall, looking to the middle. Angle 0 is north, PI/2 east.
 const on=(g,a,fn,q=R)=>g.at(CX+q*sin(a),0,CZ-q*cos(a),-a,fn),p=(a,y,q=R)=>[CX+q*sin(a),y,CZ-q*cos(a)];
 yield;
 // --- Round wall and dome, both open in the north ---
 shell.sheet(56,5,(u,v)=>p(GAP+(TAU-2*GAP)*u,H*v),wall,-1,{uv:(u,v)=>[(TAU-2*GAP)*u*R*.95,H*v*.95],ao:(u,v)=>.55+.45*min(1,v*1.6)});
 const D=(a,v,q=1)=>{const t=v*PI/2;return p(a,H+RISE*sin(t)*q,R*cos(t)*q)};
 shell.sheet(48,10,(u,v)=>D(PANE+(TAU-2*PANE)*u,v*.985),copper,.22,{ao:(u,v)=>(.6+.35*(1-v))*(floor(u*48)%2?1:.88)});
 for(let i=0;i<=16;i++){const a=GAP+(TAU-2*GAP)*i/16;let q=null;for(let j=0;j<=10;j++){const b=D(a,j/10*.98,.985);if(q)trim.rod(q,b,i%16?.055:.11,i%16?0x6a5638:0x8a6a3c,.6,6);q=b}}
 for(const v of [.3,.6,.85]){let q=null;for(let i=0;i<=40;i++){const b=D(GAP+(TAU-2*GAP)*i/40,v,.985);if(q)trim.rod(q,b,.04,0x6a5638,.6,5);q=b}}
 // The rail the dome turns on, with teeth, and a cornice under it.
 {let q=null;for(let i=0;i<=60;i++){const a=GAP+(TAU-2*GAP)*i/60,b=p(a,H,R-.08);if(q)trim.rod(q,b,.1,0x8a6a3c,.65,7);q=b}for(let i=0;i<110;i++)on(trim,GAP+.02+(TAU-2*GAP-.04)*i/109,()=>trim.box(0,H-.17,.12,.2,.12,.1,bronze,.6),R);for(let i=0;i<44;i++)on(trim,GAP+(TAU-2*GAP)*(i+.5)/44,()=>trim.box(0,H-.42,.08,1.04,.16,.28,tint(ashlar,.8+trim.r()*.3),.08))}
 for(let i=0;i<44;i++)on(trim,GAP+(TAU-2*GAP)*(i+.5)/44,()=>{if(abs(i-21.5)<1.2)return;trim.box(0,.16,.06,1.04,.32,.16,tint(0x5b4330,.8+trim.r()*.4),-2)});
 for(const s of [-1,1])for(let i=0;i<8;i++)on(trim,s*(GAP+.02),()=>trim.box(0,.22+i*.42,-.02,.4+(i%2)*.14,.4,.5,tint(ashlar,.75+trim.r()*.4),.06));
 yield;
 // --- What lies outside: stars, a violet cloud, the city in teal fog ---
 night.sheet(26,16,(u,v)=>{const a=(u-.5)*3.7,e=-.22+1.68*v;return [CX+24*sin(a)*cos(e),1+24*sin(e),CZ-24*cos(a)*cos(e)]},(u,v)=>{const m=Math.exp(-(((u-.5)*4-(v-.6)*2.2)**2)*3)*(.6+.4*sin(u*37+v*21));return tint(0x1c2650,.55+.5*(1-v)).lerp(tint(0x7a4f96,1),.55*m).lerp(tint(0x3d8f8a,1),max(0,.34-v)*1.9)},1.12,{flip:false,ao:()=>1});
 for(let i=0;i<260;i++){const a=(r()-.5)*2.8,e=.12+1.25*r(),s=.018+.055*r()**5;night.at(CX+23*sin(a)*cos(e),1+23*sin(e),CZ-23*cos(a)*cos(e),-a,()=>night.face([-s*1.2,0,0],[0,-s*1.2,0],[s*1.2,0,0],[0,s*1.2,0],r()<.2?0xffe0b0:0xd5e4ff,2.6,{to:[0,0,1]}))}
 for(let k=0;k<2;k++)for(let x=-19;x<19;){const w=.35+r()*.7,h=1.2-k*.75+r()*.9,z=CZ-20+k*2.5,c=k?0x101c2c:0x24485a;night.box(CX+x+w/2,h-3,z,w,6,.3,c,1.12);if(r()<.4)night.face([CX+x-.03,h,z+.16],[CX+x+w+.03,h,z+.16],[CX+x+w/2,h+.4,z+.16],[CX+x+w/2,h+.4,z+.16],c,1.12,{to:[0,0,1]});if(r()<.22)night.box(CX+x+w*.3,h+.2,z,.07,1.3,.07,c,1.12);for(let i=0;i<3;i++)if(r()<.5)night.box(CX+x+.08+r()*(w-.16),h-.2-r()*1.1,z+.16,.05,.08,.02,0xffb04c,2.2);x+=w}
 night.turn(CX+1.4,1.9,CZ-19.8,[[0,.9],[.5,.8],[.9,.45],[1.1,.1],[1.6,.02]],0x24485a,1.12,12);
 // A low sill of stone and a balcony rail in the opening.
 trim.box(CX,.35,CZ-R+.05,3.9,.7,.5,tint(ashlar,.8),-1);trim.box(CX,.75,CZ-R+.05,4.0,.12,.7,ashlar,.08);
 yield;
 // --- Tall windows in the wall, night behind them ---
 for(const [g,a] of [[west,-.72],[west,-1.98],[east,.72],[east,1.98],[east,1.32]])on(g,a,()=>on(glass,a,()=>g.at(0,0,.26,0,()=>glass.at(0,0,.26,0,()=>{lattice(g,glass,0,.95,.7,2.15,{cell:.35,sky:(x,y)=>tint(0x33467e,.55+.25*sin(x*3+y*2)+.1*y).lerp(tint(0x3d8f8a,.8),max(0,.5-(y-.9)*.35))});g.at(0,0,-.13,0,()=>{g.arch(0,2.15,.06,.7,.7,.24,.26,9,ashlar,{key:.05});g.jambs(0,.7,2.15,.95,ashlar,.22,.12);g.block(0,.86,.14,1.9,.18,.4,ashlar)})}))));
 yield;
 // --- Telescope on its pier ---
 if(!dome){const g=scope;telescope(g,10.4,[0,-.1,-1]);
  // Eyepiece: an elbow that brings the picture down to where one can stand.
  g.line([[CX,3.26,13.45],[CX,3.26,13.8],[CX-.2,3.2,13.95],[CX-.95,2.9,13.8],[CX-1.2,2.7,13.6],[9.62,1.7,12.1],[9.6,1.55,11.9]],.075,brass,.8,10);for(const q of [[CX-.2,3.2,13.95],[CX-1.2,2.7,13.6],[CX,3.26,13.5]])g.ball(...q,.105,gild,.85,10);end(g);g.rod([CX-.5,1.5,10.6],[9.65,1.6,11.9],.025,brass,.7,6);
  // After Starling: it looks at the sky, the end of the tube hangs over the floor,
  // and on the long table in the north-east wait two open lens cases (evidence9.js).
  {const g=later,q=[0,.77,-.64];telescope(g,10.4,q);g.line([[CX,.68,12.3],[CX,.56,12.5],[CX-.25,.5,12.66],[CX-.85,.62,12.6],[9.66,1.1,12.2],[9.6,1.55,11.9]],.075,brass,.8,10);for(const p of [[CX,.56,12.5],[CX-.85,.62,12.6]])g.ball(...p,.105,gild,.85,10);end(g);g.rod([CX-.5,1.5,10.6],[9.65,1.6,11.9],.025,brass,.7,6);
   g.at(14.2,0,4.6,0,()=>{g.box(0,.755,0,1.62,.05,.7,0x6b4a34,-2);g.box(0,.66,0,1.44,.14,.54,0x573b2a,-2);for(const x of [-.36,.36]){g.box(x,.66,.275,.6,.1,.02,0x6b4a34,-2);g.ball(x,.66,.3,.018,brass,.8,7)}for(const x of [-.7,.7])for(const z of [-.24,.24])g.turn(x,0,z,[[0,.03],[.06,.045],[.12,.03],[.5,.045],[.6,.05],[.6,0]],0x573b2a,.2,9)})}
 }
 if(!dome){block(10.15,9.55,11.85,11.25,3);block(11.8,10.2,12.15,11.3,1.8);
 // Two steps to stand on at the eyepiece.
 floorThings.box(9.35,.09,13.1,.9,.18,.5,0x5b4330,-2);block(8.85,12.85,9.85,13.4,.2);block(10.7,11.2,11.3,12.75,1.3,'later');block(13.35,4.2,15.05,5.0,.8,'later')}
 yield;
 // --- Desk with star maps, in the north-west ---
 west.at(5.2,0,5.6,.82,()=>{const g=west;chest(g,0,0,0,2.3,.82,1.05,0,0x5f4230);g.box(0,.835,0,2.42,.04,1.15,0x6b4a34,-2);
  const map=(x,z,w,d,a,c)=>g.at(x,.862+.003*abs(x*5%3),z,a,()=>{g.sheet(8,2,(u,v)=>[(u-.5)*w,.004+.05*max(0,abs(u*2-1)-.8)*5,(.5-v)*d],c,.05);g.at(0,.008,0,0,()=>g.rotate(0,0,0,-PI/2,0,0,()=>{for(const q of [.18,.28])g.ring(0,0,0,q*d,.003,0xc9b98a,.1,22);for(let i=0;i<14;i++){const b=g.r()*TAU,q=g.r()*.4*d;g.ball(q*cos(b)*1.3,q*sin(b),.002,.007,0xf0e2b8,.3,4)}for(let i=0;i<4;i++){const b=i*PI/4;g.rod([-.3*d*cos(b),-.3*d*sin(b),0],[.3*d*cos(b),.3*d*sin(b),0],.0018,0xc9b98a,0,3)}}))});
  map(-.25,.1,1.1,.72,.08,0x2a4560);map(.55,-.12,.8,.6,-.25,0xa9986e);map(.2,.28,.5,.36,.5,0x34506a);armillary(g,-.95,.86,-.25,1.05);g.cluster(.98,.86,.3,4,.1,{tall:.24});g.turn(.75,.86,-.36,[[0,.05],[.07,.055],[.09,.03],[.1,0]],0x2b3a3f,.7,9);g.rod([.75,.93,-.36],[.86,1.2,-.3],.005,0xc9c4b2,.1,4);
  for(let i=0;i<4;i++)g.box(-.5+i*.02,.88+i*.05,-.4,.34,.045,.24,[0x5d3a2c,0x3b4f4a,0x4a3050,0x6e5f3e][i],.05);g.at(.1,.0,.95,PI,()=>chair(g))});
 lamps.push([6.05,1.3,5.1,3.4]);block(4.0,4.4,6.3,6.3,.9);block(5.5,6.0,6.2,6.9,.6);
 yield;
 // --- The great star wheel on the wall, as in the old picture ---
 on(west,-1.36,()=>{const g=west;g.at(0,2.05,.22,0,()=>{g.rotate(0,0,-.06,PI/2,0,0,()=>g.post(0,0,0,1.22,.05,0x12262e,.35,36));hoop(g,1.18,1.34,.12,0x8a6a3c,.65,40);hoop(g,.88,.9,.03,bronze,.6,40,{back:false});hoop(g,.5,.515,.03,bronze,.6,30,{back:false});for(let i=0;i<24;i++){const a=i*TAU/24;g.rod([.9*sin(a),.9*cos(a),.02],[1.16*sin(a),1.16*cos(a),.02],i%2?.005:.012,bronze,.6,4)}
   const stars=[[-.5,.55],[-.2,.3],[.05,.55],[.42,.4],[.62,-.05],[.25,-.12],[-.05,-.35],[-.5,-.2],[-.62,.15],[.3,-.6],[-.3,-.7]];for(const [i,j] of [[0,1],[1,2],[2,3],[3,4],[4,5],[5,1],[5,6],[6,7],[7,8],[8,0],[6,9],[6,10]])g.rod([...stars[i],.03],[...stars[j],.03],.007,0x3fc8b0,1.6,4);for(const [x,y] of stars){g.ball(x,y,.035,.035,0xa8ffe8,2.6,6);for(const b of [0,PI/2])g.rotate(x,y,.035,0,0,b,()=>g.box(0,0,0,.18,.012,.01,0x7ff0d8,2.2))}})});
 lamps.push([CX+(R-.9)*sin(-1.36),2.0,CZ-(R-.9)*cos(-1.36),1.5,0x76e0d0]);
 yield;
 // --- Shelves with books, jars and lens cases ---
 const shelf=(g,a,l,k)=>{on(g,a,()=>{for(const s of [-1,0,1])g.box(s*l/2,1.25,.36,.07,2.5,.5,0x4f3828,-2);g.box(0,1.25,.1,l,2.5,.04,0x3a2a1f,-2);for(const [j,y] of [.12,.68,1.24,1.8,2.42].entries()){g.box(0,y,.36,l+.05,.05,.52,0x5b4230,-2);if(j===4)continue;
   for(let x=-l/2+.09;x<l/2-.09;){const n=(floor(x*9+j*4+k)%7+7)%7;if(abs(x)<.06){x+=.12;continue}if(n<5){const w=.035+g.r()*.045,h=.28+g.r()*.17;g.box(x+w/2,y+.025+h/2,.36,w-.004,h,.26,tint([0x6d3a2c,0x35524a,0x7a6538,0x443354,0x2f4458][floor(g.r()*5)],.65+g.r()*.6),.12);x+=w}else{const s=.75+g.r()*.4;if(n===5)bottle(g,x+.1,y+.025,.38,s*1.1,[0x3f8078,0x7a5a3a,0x4a5a8a][j%3]);else g.at(x+.11,y+.16,.42,0,()=>{g.ring(0,0,0,.1,.016,brass,.85,14);g.rotate(0,0,0,PI/2,0,0,()=>g.post(0,-.006,0,.095,.012,0x8fc4c8,.95,14));g.rod([0,-.1,0],[0,-.135,0],.02,brass,.8,6)});x+=.24}}}})};
 shelf(west,-2.45,2.6,1);shelf(east,2.45,2.6,4);shelf(east,1.02,1.5,2);
 for(const [a,w] of [[-2.45,1.45],[2.45,1.45],[1.02,.9]]){const [x,,z]=p(a,0,R-.35);for(const s of [-1,0,1]){const u=x+s*w*.66*cos(a),v=z+s*w*.66*sin(a);block(u-.5,v-.5,u+.5,v+.5,2.5)}}
 yield;
 // --- Orrery on a round table in the north-east ---
 east.at(15.6,0,6.3,0,()=>{const g=east;g.turn(0,0,0,[[0,.4],[.05,.4],[.1,.1],[.7,.08],[.76,.62],[.82,.64],[.82,0]],0x5b4230,.25,18,0,true);g.turn(0,.82,0,[[0,.16],[.04,.16],[.07,.05],[.6,.03]],brass,.85,12,0,true);g.ball(0,1.46,0,.12,0xffc25a,1.9,12);[[.24,.03,0x9a8a6a,.5],[.36,.045,0x6a9a94,2.1],[.5,.05,0x4a7ab0,3.9],[.64,.04,0xb0573a,5.2],[.82,.08,0xc09a60,1.1]].forEach(([q,s,c,a],i)=>{g.rotate(0,1.42-i*.03,0,PI/2,0,0,()=>g.ring(0,0,0,q,.006,brass,.8,28));const x=q*sin(a),z=q*cos(a);g.rod([0,1.3-i*.06,0],[x,1.3-i*.06,z],.007,brass,.8,4);g.rod([x,1.3-i*.06,z],[x,1.46,z],.006,brass,.8,4);g.ball(x,1.46,z,s,c,.6,10);if(i===4)g.rotate(x,1.46,z,PI/2-.4,0,0,()=>g.ring(0,0,0,.14,.008,gild,.8,18))})});lamps.push([15.6,1.5,6.3,1.8]);block(14.95,5.65,16.25,6.95,1.6);
 yield;
 // --- The crystal under glass, on a pillar in the east ---
 east.at(17.4,0,12.6,-.3,()=>{const g=east;g.turn(0,0,0,[[0,.32],[.08,.32],[.12,.22],[.9,.17],[.96,.3],[1.02,.3],[1.02,0]],0x5a6470,.2,10,0,true);for(const [x,z,h,t] of [[0,0,.36,0],[.08,.03,.24,.35],[-.07,.04,.2,-.4],[.02,-.08,.22,.2]])g.rotate(x,1.02,z,z*4,x*9,-t,()=>g.turn(0,0,0,[[0,.045],[h*.75,.05],[h,0]],0x4fe0c8,2.0,5));let q=null;for(const b of [0,PI/3,2*PI/3])for(let i=0;i<=12;i++){const a=PI*i/12,v=[.24*cos(a)*cos(b),1.04+.52*sin(a),.24*cos(a)*sin(b)];if(i)g.rod(q,v,.005,0x9ad0cc,.95,4);q=v}g.rotate(0,1.045,0,PI/2,0,0,()=>g.ring(0,0,0,.245,.014,brass,.85,20))});lamps.push([17.4,1.35,12.6,2.6,0x76e8d8]);block(17.05,12.25,17.8,12.95,1.6);
 yield;
 // --- Door in the south between two lanterns ---
 on(trim,PI,()=>{const g=trim;g.box(0,1.15,.05,1.5,2.4,.12,0x14100c);boards(g,-.62,.62,.03,2.15,.15,0x5b3a2a,{w:.21});for(const y of [.4,1.7])g.box(0,y,.19,1.1,.09,.03,iron,.5);g.ball(.48,1.05,.22,.04,brass,.8,8);g.arch(0,1.7,.12,.78,.78,.32,.34,11,ashlar,{key:.08});g.jambs(0,.75,1.7,0,ashlar,.3,.2);g.face([-.6,1.7,.13],[.6,1.7,.13],[.42,2.2,.13],[-.42,2.2,.13],0x14100c,0,{to:[0,0,1]})});
 for(const [g,a] of [[west,PI+.24],[east,PI-.24],[east,1.66],[west,-1.02]]){on(g,a,()=>{g.rod([0,2.75,.05],[0,2.85,.5],.024,brass,.7,6);g.line([[0,2.3,.05],[0,2.5,.3],[0,2.83,.45]],.017,brass,.7,5);g.lantern(0,2.84,.5,.9)});const [x,,z]=p(a,0,R-.5);lamps.push([x,2.55,z,3.2])}
 yield;
 // --- Around: rail before the opening, papers, cases, a ladder on wheels, a clock ---
 if(!dome){for(const s of [-1,1])floorThings.box(CX+s*1.35,.5,4.15,.12,1,.12,0x5b4330,-2);for(const y of [.55,.98])floorThings.rod([CX-1.35,y,4.15],[CX+1.35,y,4.15],.028,brass,.75,7);for(let i=0;i<7;i++)floorThings.turn(CX-1.05+i*.35,.06,4.15,[[0,.03],[.3,.045],[.5,.02],[.92,.03]],brass,.6,6);block(9.4,3.0,12.6,4.35,1)}
 for(let i=0;i<26;i++){const a=r()*TAU,q=2+r()*4.6,x=CX+q*sin(a),z=CZ+q*cos(a);floorThings.at(x,.008+i*.0006,z,r()*6,()=>floorThings.sheet(3,2,(u,v)=>[(u-.5)*.3,.02*sin(u*5+i)*sin(v*3)+.005,(.5-v)*.21],tint(0xb3a884,.6+r()*.45),.05))}
 if(!dome){chest(west,3.9,0,11.6,1.3,.5,.7,PI/2,0x4f3a2c);bottle(west,3.9,.5,11.3,.9);chest(west,3.95,.5,11.9,.5,.24,.4,PI/2+.2,0x6b4a34);block(3.4,10.8,4.4,12.4,.8);crate(east,16.6,0,15.0,.75,.5);crate(east,16.0,0,15.7,.6,.2);block(15.6,14.5,17.2,16.1,.8);
 west.at(5.9,0,15.9,2.5,()=>{const g=west;for(const s of [-1,1]){g.rod([s*.27,.06,.0],[s*.24,2.4,-.5],.03,0x6b4a34,-2,6);g.rod([s*.27,.06,-1.0],[s*.24,2.4,-.55],.025,0x6b4a34,-2,6)}for(let i=1;i<8;i++)g.box(0,i*.29,-.0-i*.06,.52,.035,.13,0x7a583e,-2)});block(5.3,15.2,6.7,16.7,2.2)}
 const own=dress?.({root,shell,trim,scope,west,east,floorThings,block,lamps,on,p,r})||{};
 for(const g of [shell,trim,scope,later,west,east,floorThings])g.bathe([...lamps,[CX,3,4,6,0x9fb0f0],[CX,5.5,7,5,0x9fa0f0]],{gain:dome?1.1:1.3,cold:dome?1:1.15,floor:dome?.95:1.3});
 yield;
 // --- Meshes ---
 const put=(g,shadow,name,plain=true)=>{const o=g.make(material,root,shadow);if(!o)return;o.name=name;if(!plain)o.layers.set(1);return o};
 put(shell,true,'Wall and dome');put(trim,false,'Ribs and rail',false);put(glass,false,'Windows',false);const old=put(scope,true,'Telescope'),turned=put(later,true,'Telescope turned to the sky');if(turned)turned.visible=false;put(west,!dome,'West half',false);put(east,!dome,'East half',false);const sky=put(night,false,'Night outside',false);put(floorThings,true,'Rail and papers',false);
 if(!dome){const beams=new Stone(33);for(const [o,w,k] of [[-.4,1.2,.8],[.5,1.6,1]])beams.sheet(6,8,(u,v)=>[CX+o+(u-.5)*w*1.4,6.2*(1-v)+.02,4.2+9*v],(u,v)=>tint(0x8f9be8,.07*k*sin(u*PI)**1.4*(1-v)**.7*min(1,v*5+.1)),0,{ao:()=>1});
 const shine=new T.Mesh(beams.make(material,null,false).geometry,new T.MeshBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false}));shine.name='Moonlight';shine.renderOrder=2;shine.layers.set(1);root.add(shine)}
 const flicker=flames(root,west.flames),alive=quietLife(root,[[0,CX,.9,3.6,1.6,.6,0x3a6a70]],material.userData.noise);
 for(let i=0;i<44;i++){const a=i*TAU/44,[x,,z]=p(a,0,R+.55);block(x-.62,z-.62,x+.62,z+.62,4)}
 return {root,room:true,blocks,lamps,span:[3,3,19,19],
  grounds:[['wood',[[2.2,2.6,19.8,19.8]]]],
  mood:{fog:0x272b46,low:0x3c4666,east:0x5a4a72,density:.014,air:[.8,.13,.1,.35],sun:0xaab4ff,sunlight:3.0,hemi:[0x9aa6d2,0x86654c,2.3],env:.52,lamps:2.5,up:0,lamp:1.2,exposure:1.32,from:[0,21,-24]},
  // Case 9: he has gone and left the telescope pointing at his star.
  after(k){if(turned){old.visible=!k;turned.visible=!!k}},parts:{old,sky,...own},
  update(dt,t){material.userData.clock.value=t;flicker(t);alive(t)}};
});
