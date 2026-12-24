import * as T from 'three';
import {PI,TAU,color,rnd,tint} from './carve.js';
import {Stone,COURSE,flames} from './crypt-craft.js';
import {iron,brass,barrel,crate} from './iron.js';
import {quietLife,bucket,sack} from './life.js';
import {timber,wet,rust,bolt,ladder} from './docks-craft.js';
import {lattice} from './warehouse-craft.js';
import {drape} from './lumen-craft.js';
import {coalheap} from './foundry-craft.js';
import {panels,frame,longClock,walnut} from './house-craft.js';
import {Traces,duckboards,strew} from './floor-craft.js';
const {sin,cos,sqrt,abs,max,min,floor,hypot,round,exp}=Math;
// Thorne's counting house on a grey morning: the office where he drowned in a dry
// chair, and behind the arch the coal cellar, where the canal comes up to the floor.
const X0=3,X1=14,C0=14.4,C1=28,Z0=3,Z1=14,H=3.9,W=.92,SILL=.98,SPRING=2.35,ARCH=[10.8,1.0,2.0];
const BAYS=3,A=(C1-C0)/BAYS/2,B=(Z1-Z0)/2,FOOT=1.9,RISE=2.55,POOL=[25.3,8.2,27.2,10.6,-.32];
// Wide dull stripes with a gold thread between them and a small lozenge in every second row.
function stripes(g,x0,x1,y0,y1,z,holes,seed){
 const n=round((x1-x0)/.31),q=(x1-x0)/n,m=round((y1-y0)/.29),h=(y1-y0)/m,gone=(x,y,d)=>holes.some(([X,w,s,b=0,flat])=>abs(x-X)<w+d&&y>b-.08&&y<(flat?s:s+sqrt(max(0,(w+d)**2-(x-X)**2))));
 const put=(p,c,a)=>{const e=g.pos.length/3;for(const [x,y] of p)g.vertex(x,y,a,0,0,1,color(c),.05,x,y,(.86+.14*sin(x*.9+seed)*cos(y*.8+seed))*(.8+.2*min(1,(y1-y)*2.2)));g.indices.push(e,e+1,e+2,e,e+2,e+3)};
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){
  const x=x0+i*q,y=y0+j*h,k=[[x+.04,.22,STRIPE[i%2]],[x-.0,.04,0x7a6038]];
  for(const [a,w,c] of k){const W=a===x+.04?q-.04:w;if(gone(a+W/2,y+h/2,W/2+.01))for(let t=0;t<3;t++){const A=a+W*t/3;if(!gone(A+W/6,y+h/2,.03))put([[A,y],[A+W/3,y],[A+W/3,y+h],[A,y+h]],c,z)}else put([[a,y],[a+W,y],[a+W,y+h],[a,y+h]],c,z)}
  const X=x+.04+(q-.04)/2,Y=y+h/2;if((j+i)%2===0&&!gone(X,Y,.1)){put([[X-.05,Y],[X,Y-.085],[X+.05,Y],[X,Y+.085]],0x86693f,z+.004);put([[X-.022,Y],[X,Y-.04],[X+.022,Y],[X,Y+.04]],STRIPE[i%2],z+.007)}
 }
}
const STRIPE=[0x54503e,0x4a4838];
// A red carpet with a dark border, two gold lines and a field of lozenges.
function carpet(g,x0,z0,x1,z1){
 const w=x1-x0,d=z1-z0,wear=(x,z)=>.85+.3*exp(-((x-8.3)**2+(z-11.3)**2)/1.1)+.22*exp(-((x-8.2)**2+(z-7.6)**2)/.9),red=0x74201d,dark=0x3a1a1e,gold=0x8f6c3a;
 g.sheet(20,16,(u,v)=>[x0+w*u,.011,z1-d*v],(u,v)=>tint(red,wear(x0+w*u,z1-d*v)),.05);
 const strip=(a,b,A,B,y,c)=>{const n=max(1,round((A-a)/.7)),m=max(1,round((B-b)/.7));g.sheet(n,m,(u,v)=>[a+(A-a)*u,y,B-(B-b)*v],(u,v)=>tint(c,wear(a+(A-a)*u,B-(B-b)*v)),.05)},ring=(o,t,y,c)=>{strip(x0+o,z0+o,x1-o,z0+o+t,y,c);strip(x0+o,z1-o-t,x1-o,z1-o,y,c);strip(x0+o,z0+o+t,x0+o+t,z1-o-t,y,c);strip(x1-o-t,z0+o+t,x1-o,z1-o-t,y,c)};
 ring(.05,.05,.015,gold);ring(.14,.34,.015,dark);ring(.52,.035,.015,gold);
 const rhomb=(x,z,a,b,y,c)=>g.face([x-a,y,z],[x,y,z+b],[x+a,y,z],[x,y,z-b],tint(c,wear(x,z)),.05,{to:[0,1,0]});
 // Leaves in the border, then the field: big lozenges with a small one inside, stars between them.
 for(const [len,fix,flip] of [[w,z0+.31,0],[w,z1-.31,0],[d,x0+.31,1],[d,x1-.31,1]]){const n=round((len-.7)/.36),q=(len-.7)/n;for(let i=0;i<=n;i++){const t=.35+i*q,c=i%2?0x7f3a2c:gold,a=i%2?.07:.11,b=i%2?.07:.1;flip?rhomb(fix,z0+t,b,a,.019,c):rhomb(x0+t,fix,a,b,.019,c)}}
 const N=7,M=6,q=(w-1.3)/N,h=(d-1.3)/M;for(let i=0;i<N;i++)for(let j=0;j<M;j++){const x=x0+.65+(i+.5)*q,z=z0+.65+(j+.5)*h,odd=(i+j)%2;rhomb(x,z,q*.47,h*.47,.015,0x561c1c);rhomb(x,z,q*.425,h*.425,.018,odd?0x6c1f1d:0x7a2521);rhomb(x,z,q*.1,h*.1,.021,odd?0x561c1c:0x86643a);if(i&&j){const X=x-q/2,Z=z-h/2;rhomb(X,Z,.045,.045,.017,0x86643a)}}
 for(const z of [z0,z1])for(let i=0;i<w/.07;i++){const x=x0+.03+i*.07,o=z===z0?-1:1;g.face([x,.009,z],[x,.009,z+o*.08],[x+.03,.009,z+o*.08],[x+.03,.009,z],0xa08a5c,.05,{to:[0,1,0]})}
}
export function buildKontor(material){
 const root=new T.Group(),blocks=[],lamps=[],life=[],r=rnd(1847);
 const shell=new Stone(3),skin=new Stone(5),west=new Stone(7),east=new Stone(9),glass=new Stone(11),cloth=new Stone(13),vault=new Stone(15),cellar=new Stone(17),coal=new Stone(19),veil=new Stone(21);
 const block=(...a)=>blocks.push(a),brick=0x6b564c,wood=0x6e4a32,trim=0x6e7678,wall=0x8f7a68;
 // --- The office. Each wall has an origin, a turn, its length and what opens in it ---
 const sky=(x,y)=>{const roof=1.55+.35*abs(sin(x*2.3+1))+.5*max(0,sin(x*5.1))**6;return y<roof?tint(0x55656e,.75):tint(0x9fb2b8,.95+.12*sin(x*1.7+y*2.3))};
 const walls=[[8.5,Z0,0,5.5,[-.3],[]],[X0,8.5,PI/2,5.5,[3.3,-2.9],[]],[8.5,Z1,PI,5.5,[-2.9],[[2.5,.62,2.25]]],[X1,8.5,-PI/2,5.5,[],[]]];
 for(const [i,[x,z,a,l,wins,doors]] of walls.entries()){
  const on=(m,fn)=>m.at(x,0,z,a,fn),f=i===3?east:west,side=i===3;
  on(shell,()=>{
   if(side)return shell.wall(-l-.02,l+.02,()=>H+.1,brick,{seed:i*4,hole:{x:ARCH[0]-8.5,w:ARCH[1],y:ARCH[2]}});
   const cuts=[-l,...[...wins,...doors.map(d=>d[0])].sort((p,q)=>p-q),l],edges=[-l];for(let j=1;j<cuts.length-2;j++)edges.push((cuts[j]+cuts[j+1])/2);edges.push(l);
   for(let j=0;j<edges.length-1;j++){const u=cuts[j+1],d=doors.find(d=>d[0]===u);if(d){for(const [p,q,b] of [[edges[j],u-d[1],0],[u+d[1],edges[j+1],0],[u-d[1],u+d[1],d[2]]])shell.sheet(4,3,(s,t)=>[p+(q-p)*s,b+(H+.1-b)*t,0],brick,-1,{uv:(s,t,v)=>[v[0]*COURSE,v[1]*COURSE],ao:()=>.8})}
    else{shell.wall(edges[j],edges[j+1],()=>H+.1,brick,{seed:i*4+j,hole:{x:u,w:W,y:SPRING}});shell.sheet(6,2,(s,t)=>[u-W+2*W*s,SILL*t,0],brick,-1)}}});
  const holes=[...wins.map(u=>[u,W,SPRING,SILL]),...doors.map(([u,w,h])=>[u,w,h,0,true]),...(side?[[ARCH[0]-8.5,ARCH[1],ARCH[2],0]]:[])];
  on(skin,()=>{stripes(skin,-l,l,1.22,H,.014,holes,i*1.7+2);
   panels(skin,-l,l,1.24,wood,[...doors.map(([u,w])=>[u-w-.1,u+w+.1]),...(side?[[ARCH[0]-8.5-ARCH[1]-.3,ARCH[0]-8.5+ARCH[1]+.3]]:[])]);
   skin.box(0,H-.08,.07,2*l,.16,.14,0x54402f,-2);skin.box(0,H-.2,.04,2*l,.05,.07,0x54402f,-2);skin.box(0,3.05,.03,2*l,.05,.05,0x4a3727,-2);
   for(const [u,w,h] of doors){for(const s of [-1,1])skin.box(u+s*(w+.08),h/2,.06,.18,h,.14,walnut,-2);skin.box(u,h+.09,.07,2*w+.42,.2,.18,walnut,-2);skin.box(u,h+.21,.09,2*w+.52,.05,.24,walnut,-2)}});
  for(const u of wins){on(f,()=>{on(glass,()=>lattice(f,glass,u,SILL,W,SPRING,{sky,cell:.31}));
    let p=null;for(let j=0;j<=14;j++){const b=PI*j/14,v=[u+(W+.05)*cos(b),SPRING+(W+.05)*sin(b),.06];if(p)f.rod(p,v,.06,walnut,.1,6);p=v}for(const s of [-1,1])f.box(u+s*(W+.05),(SILL+SPRING)/2,.06,.12,SPRING-SILL,.12,walnut,-2);f.box(u,SILL-.04,.12,2*W+.4,.08,.34,walnut,-2);
    // Bars outside the glass would do. Thorne has them inside as well.
    for(let j=-3;j<=3;j++){const X=u+j*.24,t=SPRING+sqrt(max(0,W*W-(X-u)**2));f.rod([X,SILL,.0],[X,t-.03,.0],.016,iron,.5,6)}for(const y of [1.5,2.25])f.box(u,y,.0,2*W,.045,.02,iron,.5)});
   on(cloth,()=>{for(const s of [-1,1])drape(cloth,s<0?u-W-.36:u+W-.14,s<0?u-W+.14:u+W+.36,.06,3.42,.22,{c:0x5b2620,folds:3,nu:14,nv:8,tie:1.35,lean:s,deep:.05,seed:i+u,hem:true});cloth.rod([u-W-.5,3.46,.22],[u+W+.5,3.46,.22],.028,brass,.7,7);for(const s of [-1,1])cloth.ball(u+s*(W+.53),3.46,.22,.055,brass,.8,8)})}
 }
 shell.sheet(14,14,(u,v)=>[X0-.1+(X1-X0+.2)*u,H,Z0-.1+(Z1-Z0+.2)*v],0x7a7364,.05,{uv:(u,v)=>[11*u,11*v]});shell.box(8.5,H+.12,8.5,11.6,.1,11.6,0x1c1c1a);for(const z of [5.2,8.5,11.8])west.box(8.5,H-.1,z,11,.22,.24,walnut,-2);
 // House door. Constables have broken it open: the bolt hangs from splinters.
 west.at(8.5,0,Z1,PI,()=>{const g=west,u=2.5;g.box(u,1.12,.03,1.24,2.25,.05,0x3a281c,-2);for(const [x,y,w,h] of [[-.28,.55,.42,.7],[.28,.55,.42,.7],[-.28,1.5,.42,.95],[.28,1.5,.42,.95]]){g.box(u+x,y,.06,w,h,.02,0x2f2118,-2);g.box(u+x,y,.072,w-.1,h-.1,.02,0x4a3424,-2)}g.ball(u-.48,1.05,.12,.035,brass,.85,8);g.box(u-.48,1.05,.07,.07,.24,.02,brass,.7);for(const y of [.35,1.9])g.rod([u+.62,y,.07],[u+.62,y+.14,.07],.02,brass,.7,5);
  g.rotate(u-.42,1.5,.1,0,0,-.5,()=>{g.box(0,0,0,.26,.05,.03,iron,.6);g.rod([-.16,0,.02],[.12,0,.02],.014,iron,.7,6)});for(let i=0;i<9;i++)g.rotate(u-.62+(r()-.5)*.16,1.5+(r()-.5)*.2,.1+r()*.05,r()*2,r()*2,r()*3,()=>g.box(0,0,0,.012,.11*r()+.04,.012,0x9a7a54,-2));
  // A row of hooks: coat, hat, umbrella.
  g.box(.2,1.78,.03,1.5,.12,.05,walnut,-2);for(let i=0;i<5;i++){const x=-.4+i*.3;g.line([[x,1.8,.05],[x,1.74,.13],[x,1.8,.16]],.012,brass,.7,5)}g.at(-.4,1.86,.15,0,()=>g.turn(0,0,0,[[0,.15],[.012,.15],[.02,.09],[.17,.085],[.18,0]],0x15171b,.3,14,0,true));g.rod([.8,.02,.16],[.78,1.7,.14],.028,0x17191d,.1,7,.012);});
 cloth.at(8.5,0,Z1,PI,()=>cloth.sheet(16,7,(u,v)=>{const w=.3*(1-.35*v);return [.2+w*(2*u-1),.5+1.24*v,.13+.07*sin(u*17)*(1-v*.6)]},0x25282c,.05,{ao:(u,v)=>.65+.35*sin(u*17)}));
 // --- His desk. He sat with his back to the window ---
 west.at(8.2,0,5.7,0,()=>{const g=west,c=0x4e3020;g.box(0,.765,0,2.6,.06,1.0,tint(c,1.2),-2);g.box(0,.797,-.02,2.2,.008,.74,0x263a30,.12);for(const s of [-1,1]){g.box(s*.95,.39,0,.62,.7,.9,c,-2);g.box(s*.95,.05,0,.68,.1,.96,tint(c,.8),-2);for(let i=0;i<3;i++)for(const f of [-1,1]){g.box(s*.95,.2+i*.21,f*.455,.54,.18,.02,tint(c,1.35),-2);g.ball(s*.95,.2+i*.21,f*.475,.02,brass,.8,6)}}g.box(0,.42,.36,1.3,.62,.04,c,-2);
  // Lamp, ink, ledgers, blotter, a pen that fell.
  g.turn(-.92,.8,-.12,[[0,.11],[.02,.12],[.05,.05],[.12,.035],[.17,.1],[.25,.115],[.3,.06],[.33,.05]],brass,.8,14,0,true);g.turn(-.92,1.13,-.12,[[0,.05],[.05,.075],[.14,.07],[.25,.035],[.3,.035]],0xffc070,1.7,10,0,true);
  for(let i=0;i<4;i++)g.box(-.42+.02*sin(i*4),.822+i*.05,-.3,.36,.045,.24,[0x5a2a22,0x2f4a44,0x5d4a2c,0x4a2f38][i],.12);g.box(.05,.803,.05,.62,.008,.42,0x9a8f74,.05);for(let i=0;i<2;i++)g.box(-.08+i*.27,.812,.05,.26,.012,.36,0xbdb290,.05);for(let i=0;i<9;i++)g.box(-.08,.82,-.08+i*.032,.19,.002,.004,0x3a3022,0);
  g.turn(.42,.8,-.26,[[0,.045],[.05,.05],[.07,.025],[.085,.025],[.085,0]],0x1b2430,.7,9);g.rod([.42,.86,-.26],[.55,1.13,-.2],.004,0xb9b4a4,.1,4);g.sheet(5,2,(u,v)=>[.47+.09*u+.03*(v-.5),.95+.18*u,-.235+.03*u+.05*(v-.5)*sin(PI*u)],0xb4ae9c,.05);
  for(let i=0;i<3;i++)g.rotate(1.06,.803+i*.004,-.3,0,i*.4,0,()=>g.box(0,0,0,.2,.003,.28,0xb3a884,.05))});
 lamps.push([7.28,1.35,5.5,2.6,0xffb45a]);block(6.85,5.15,9.55,6.25,.86);
 // Red leather with brass nails, buttoned deep. Two of them: his, and the one his nephew took.
 const leather=(g,s=1)=>{const c=0x6e221c,d=0x4a2a1c;for(const x of [-1,1])for(const z of [-1,1])g.turn(x*.29,0,z*.26,[[0,.03],[.06,.045],[.12,.028],[.3,.04]],d,.2,8,0,true);g.box(0,.32,0,.68,.09,.62,d,-2);g.sheet(12,8,(u,v)=>[-.31+.62*u,.36+.11*(sin(PI*u)*sin(PI*v))**.35,.3-.58*v],c,.3,{ao:(u,v)=>.75+.25*sin(PI*u)*sin(PI*v)});
  g.sheet(16,12,(u,v)=>{const x=-.34+.68*u,y=.4+.78*v;return [x*(1-.1*(1-v)),y+.07*sin(PI*u)*(v>.98?1:0),-.25-.12*v+.05*(1-(2*u-1)**6)*(1-(2*v-1)**8)-.022*(cos(u*PI*8)*cos(v*PI*8)>.6?1:0)]},c,.3,{ao:(u,v)=>.72+.28*abs(sin(u*PI*4)*sin(v*PI*4))**.4});g.box(0,.79,-.37,.7,.82,.04,d,-2);g.box(0,1.21,-.36,.76,.08,.1,d,-2);
  for(const x of [-1,1]){g.ball(x*.36,1.27,-.36,.045,brass,.8,8);g.rod([x*.36,.62,-.26],[x*.36,.62,.24],.035,d,-2,7);g.box(x*.36,.65,-.02,.075,.05,.4,c,.3);g.rod([x*.35,.34,.24],[x*.36,.62,.24],.025,d,-2,6);g.ball(x*.36,.63,.26,.042,d,.2,7);for(let i=0;i<9;i++)g.ball(x*.33,.46+i*.085,-.27-.1*i/9,.011,brass,.85,5)}};
 west.at(8.15,0,4.32,.24,()=>leather(west));block(7.75,3.95,8.6,4.7,1.1);west.at(4.62,0,8.2,PI/2,()=>leather(west));block(4.2,7.8,4.95,8.6,1.1);
 // --- Along the walls: ledgers, his clock, his safe, the map of what he owned ---
 west.at(11.35,0,Z0+.02,0,()=>{const g=west;g.box(0,1.35,.02,1.7,2.7,.04,tint(walnut,.7),-2);for(const s of [-1,1])g.box(s*.85,1.35,.2,.06,2.7,.42,walnut,-2);for(const y of [.05,.55,1.05,1.55,2.05,2.66])g.box(0,y,.2,1.72,.05,.42,tint(walnut,1.2),-2);
  for(const [j,y] of [.08,.58,1.08,1.58,2.08].entries())for(let x=-.79;x<.74;){const k=g.r(),w=.05+.045*g.r(),h=.3+.1*g.r();if(k<.08){x+=.12;continue}if(k<.16){for(let i=0;i<4;i++)g.box(x+.15,y+.03+i*.045,.22,.28,.04,.2,[0x5a2a22,0x2f4a44,0x5d4a2c][i%3],.1);x+=.33;continue}if(j===4&&k<.6){g.rotate(x+.05,y+.05,.22,PI/2,0,0,()=>g.turn(0,-.16,0,[[0,0],[0,.045],[.32,.045],[.32,0]],0xaaa084,.05,8));x+=.105;continue}
   g.rotate(x+w/2,y,.22,0,0,(k-.5)*.08,()=>{g.box(0,h/2,0,w-.006,h,.26,tint([0x6a2c24,0x34524a,0x6d5a34,0x4a3040,0x3a3f4a][floor(k*97)%5],.75+.5*g.r()),.12);for(const q of [.2,.75])g.box(0,h*q,.131,w-.006,.012,.003,brass,.6)});x+=w+.004}});block(10.45,Z0,12.25,3.5,2.6);
 west.at(5.35,0,3.42,.0,()=>longClock(west));block(5.0,Z0,5.72,3.72,2.4);
 west.at(3.62,0,3.7,.0,()=>{const g=west;g.box(0,.5,0,.8,1.0,.8,0x5a4632,-2);g.box(0,1.03,0,.9,.06,.88,tint(0x5a4632,1.25),-2);
  // Globe, a stuffed raven under glass is a little too much, so just the globe.
  g.turn(0,1.06,0,[[0,.13],[.02,.12],[.05,.03],[.13,.02]],walnut,.3,12,0,true);g.ball(0,1.38,0,.19,0x6d6a4c,.35,18);g.rotate(0,1.38,0,0,0,.4,()=>{g.ring(0,0,0,.225,.012,brass,.8,26);g.rod([0,-.25,0],[0,.25,0],.008,brass,.8,5)})});block(3.1,3.1,4.1,4.2,1.7);
 east.at(13.45,0,3.62,-PI/4,()=>{const g=east,c=0x2a3130;g.box(0,.66,0,.92,1.24,.72,c,.45);g.box(0,.03,0,.98,.06,.78,tint(c,.7),.4);g.box(0,1.3,0,.98,.06,.78,tint(c,1.3),.5);g.box(0,.66,.365,.78,1.06,.03,tint(c,1.2),.5);for(const [x,y,w,h] of [[0,1.13,.7,.02],[0,.19,.7,.02],[-.34,.66,.02,.95],[.34,.66,.02,.95]])g.box(x,y,.384,w,h,.006,brass,.75);g.at(-.12,.72,.39,0,()=>{g.ring(0,0,.05,.1,.014,brass,.85,16);for(let i=0;i<3;i++){const a=i*TAU/3;g.rod([0,0,.05],[.1*cos(a),.1*sin(a),.05],.01,brass,.85,5)}g.rod([0,0,0],[0,0,.07],.02,brass,.85,8)});g.box(.18,.72,.39,.05,.09,.01,brass,.8);for(const y of [.3,1.02])g.rod([.44,y-.07,.38],[.44,y+.07,.38],.022,brass,.7,7)});block(12.75,Z0,X1,4.35,1.35);
 // A plan of Ashgrove with his houses in red. St. Brigid has a ring around it.
 const plan=(g,x,y,w,h)=>g.at(x,y,.03,0,()=>{for(const s of [-1,1]){g.box(s*w/2,0,.02,.06,h+.06,.05,walnut,-2);g.box(0,s*h/2,.02,w+.06,.06,.05,walnut,-2)}g.box(0,0,.008,w,h,.01,0xa99b74,.08);
  g.sheet(20,1,(u,v)=>[-w/2+.04+(w-.08)*u,-h*.1+.07*sin(u*5)+.09*(v-.5),.018],0x6b8488,.1);for(let j=0;j<5;j++)for(let i=0;i<11;i++){const u=(i+.5)/11,X=-w/2+.08+(w-.16)*u,Y=h*.42-j*h*.2-(j>2?.02:0);if(abs(Y+h*.1-.07*sin(u*5))<.08)continue;const own=(i*7+j*5)%4===0;g.box(X,Y,.019,(w-.2)/11*.8,h*.1,.006,own?0x8f2a20:0x6d624a,.08)}g.ring(w*.12,-h*.38,.028,.075,.007,0x9a2418,.1,18)});
 east.at(X1,0,5.9,-PI/2,()=>plan(east,0,2.25,1.5,1.05));
 west.at(8.5,0,Z1,PI,()=>{frame(west,-1.0,2.6,.02,.7,.9,{ink:0x2a2c2a});frame(west,4.55,2.1,.02,.8,1.0,{oval:true,ink:0x2c3230})});west.at(X0+.02,0,8.3,PI/2,()=>{frame(west,.0,2.35,.02,1.05,1.3,{ink:0x2b2f2c});frame(west,-4.6,2.2,.02,.6,.8,{oval:true})});
 // Finch's standing desk under the pigeonholes.
 east.at(13.05,0,8.1,-PI/2,()=>{const g=east,c=0x5a3c26;g.box(0,1.15,0,1.62,.06,.9,tint(c,1.2),-2);g.box(0,1.0,0,1.5,.24,.78,c,-2);for(const x of [-.35,.35]){g.box(x,1.0,.395,.6,.17,.02,tint(c,1.35),-2);g.ball(x,1.0,.415,.018,brass,.8,6)}for(const x of [-1,1])for(const z of [-1,1])g.turn(x*.7,0,z*.34,[[0,.03],[.1,.04],[.16,.025],[.5,.04],[.8,.03],[.88,.05]],c,.15,8,0,true);g.rod([-.7,.2,.34],[.7,.2,.34],.022,brass,.7,7);
  g.box(0,1.85,-.42,1.7,1.3,.03,tint(c,.6),-2);for(let i=0;i<=5;i++)g.box(-.83+i*.332,1.85,-.29,.03,1.3,.28,c,-2);for(let j=0;j<=4;j++)g.box(0,1.22+j*.32,-.29,1.7,.03,.28,tint(c,1.15),-2);for(let j=0;j<4;j++)for(let i=0;i<5;i++){const n=floor(g.r()*4);for(let k=0;k<n;k++)g.rotate(-.664+i*.332,1.27+j*.32+k*.045,-.26,0,(g.r()-.5)*.2,0,()=>g.box(0,0,0,.24,.03,.2,tint(0xa99d7a,.6+g.r()*.5),.05))}
  g.turn(.62,1.18,-.05,[[0,.07],[.012,.075],[.02,.02],[.07,.018],[.08,.035]],brass,.8,10,0,true);g.candle(.62,1.26,-.05,.16,.02);g.turn(-.6,1.18,.0,[[0,.045],[.05,.05],[.07,.025],[.085,.025],[.085,0]],0x1b2430,.7,9);g.box(-.42,1.2,.18,.34,.03,.42,0x4a2a22,.1);g.box(-.42,1.22,.18,.3,.02,.38,0xb5aa88,.05)});
 lamps.push([13.2,1.95,8.85,1.9,0xffb45a]);block(12.6,7.25,X1,8.95,1.25);
 // Stacked rent books by the door, a bin of torn notices.
 for(const [x,z,n] of [[10.3,13.5,7],[10.75,13.45,4],[12.9,13.4,6]])west.at(x,0,z,.2*(x-11),()=>{for(let i=0;i<n;i++)west.box(.02*sin(i*3),.05+i*.085,0,.42,.08,.3,[0x5a2a22,0x2f4a44,0x5d4a2c,0x3f3a4a][i%4],.1)});block(10.0,13.2,11.05,Z1,.6);block(12.6,13.1,13.2,Z1,.6);
 west.turn(9.95,0,6.6,[[0,.12],[.02,.13],[.32,.17],[.32,.155],[.05,.12]],0x4a3a28,.1,12);for(let i=0;i<7;i++)west.rotate(9.95+(r()-.5)*.2,.3+r()*.06,6.6+(r()-.5)*.2,r()*3,r()*3,0,()=>west.ball(0,0,0,.05,0xb3a884,.05,5,.035,.045));block(9.76,6.41,10.14,6.79,.4);
 // Carpet, worn where people had to stand and wait.
 carpet(west,5.3,7.1,11.4,12.1);
 // --- The arch between them ---
 for(const [x,a,g] of [[X1,-PI/2,east],[C0,PI/2,cellar]])g.at(x,0,ARCH[0],a,()=>{g.arch(0,ARCH[2],.03,ARCH[1],ARCH[1],.32,.24,13,trim,{key:.06});g.jambs(0,ARCH[1],ARCH[2],0,trim,.3,.1)});
 cellar.at(C0,0,ARCH[0],PI/2,()=>cellar.recess(0,ARCH[1],ARCH[2],C0-X1,trim,{back:false}));cellar.box((X1+C0)/2,.012,ARCH[0],.62,.03,2*ARCH[1],trim,.1);
 block(X1,Z0-1,C0,ARCH[0]-ARCH[1],5);block(X1,ARCH[0]+ARCH[1],C0,Z1+1,5);
 // --- The cellar: three bays of brick, spanned from wall to wall ---
 const cx=i=>C0+A*(2*i+1);for(let i=0;i<BAYS;i++)vault.vault(cx(i),(Z0+Z1)/2,A,B,FOOT,RISE,wall,12);
 const bay=(x)=>{const u=((x-C0)%(2*A)+2*A)%(2*A)/A-1;return FOOT+RISE*sqrt(max(0,1-u*u))},side=z=>FOOT+RISE*sqrt(max(0,1-((z-(Z0+Z1)/2)/B)**2));
 for(let i=0;i<BAYS;i++){vault.at(cx(i),0,Z0,0,()=>vault.wall(-A,A,x=>FOOT+RISE*sqrt(max(0,1-(x/A)**2)),wall,{seed:i}));vault.at(cx(i),0,Z1,PI,()=>vault.wall(-A,A,x=>FOOT+RISE*sqrt(max(0,1-(x/A)**2)),wall,{seed:i+5}))}
 vault.at(C0,0,8.5,PI/2,()=>vault.wall(-B,B,u=>side(8.5-u),wall,{seed:9,hole:{x:8.5-ARCH[0],w:ARCH[1],y:ARCH[2]}}));vault.at(C1,0,8.5,-PI/2,()=>vault.wall(-B,B,u=>side(8.5+u),wall,{seed:12}));
 // Ribs of dressed stone across the room, and what they stand on.
 for(let i=0;i<=BAYS;i++){const x=C0+2*A*i+(i===0?.16:i===BAYS?-.16:0),n=27;for(let k=0;k<n;k++){const a=PI*(k+.5)/n,l=PI*hypot(B*sin(a),RISE*cos(a))/n;cellar.rotate(x,FOOT+RISE*sin(a),8.5-B*cos(a),-Math.atan2(RISE*cos(a),B*sin(a)),0,0,()=>cellar.box(0,-.1,0,.46,.3,l+.05,tint(trim,.75+cellar.r()*.45),.06))}
  for(const s of [-1,1]){const z=8.5+s*(B-.16);for(let y=0;y<FOOT-.05;y+=.38)cellar.box(x,y+.19,z,.52,.365,.34,tint(trim,.7+cellar.r()*.45),.06);cellar.box(x,FOOT,z,.64,.12,.44,tint(trim,1.15),.08);cellar.box(x,.1,z,.66,.2,.46,tint(trim,.8),.06);block(x-.3,s<0?Z0:z-.24,x+.3,s<0?z+.24:Z1,FOOT)}}
 // Coal, and the hatch it comes through.
 cellar.at(20.4,0,Z0+.02,0,()=>{const g=cellar,y=1.62;g.box(0,y,.02,1.12,.92,.05,0x040506,0);for(const s of [-1,1]){g.box(s*.6,y,.08,.12,1.12,.16,0x353d40,.5);g.box(0,y+s*.5,.08,1.3,.12,.16,0x353d40,.5);for(let i=0;i<4;i++){bolt(g,s*.6,y-.4+i*.27,.165,.022,rust);bolt(g,-.42+i*.28,y+s*.5,.165,.022,rust)}}
  // Grey light falls down the shaft from the yard.
  g.face([-.5,y-.05,.055],[.5,y-.05,.055],[.5,y+.44,.055],[-.5,y+.44,.055],0x9fb6bd,1.15,{to:[0,0,1],ao:[.12,.12,1,1]});
  // The flap is up, held by a hook. It is not heavy enough to keep a child out.
  g.rotate(0,y+.52,.16,-1.05,0,0,()=>{g.box(0,-.44,0,1.06,.88,.03,0x39464a,.5);for(const x of [-.35,0,.35])g.box(x,-.44,.02,.05,.84,.02,0x2c3639,.5);g.ring(0,-.78,.03,.07,.012,iron,.6,12)});for(const s of [-1,1])g.rod([s*.5,y+.62,.95],[s*.52,y+.95,.06],.012,iron,.6,5);
  // Iron slide.
  g.sheet(1,8,(u,v)=>[-.42+.84*u,y-.42-1.05*v**1.1,.08+1.15*v],0x2f3638,.45,{flip:true});for(const s of [-1,1])g.line([[s*.43,y-.36,.08],[s*.43,y-.85,.62],[s*.43,y-1.38,1.2]],.028,rust,.4,5)});
 for(const [x,z,w,d,h] of [[16.9,Z0+.05,3.4,2.7,1.35],[20.4,Z0+.05,2.5,1.7,.6],[24.2,Z0+.05,3.6,2.9,1.6]])coal.at(x,0,z,0,()=>{coalheap(coal,w,d,h);coalheap(coal,w*.8,d*.8,h*.9)});coal.at(27.95,0,12.6,-PI/2,()=>coalheap(coal,2.6,1.7,.85));
 block(15.1,Z0,18.6,5.4,.8);block(19.3,Z0,21.5,4.6,.5);block(22.4,Z0,26,5.7,.8);block(26.4,11.4,C1,Z1,.7);
 for(let i=0;i<34;i++){const x=15.2+r()*10,z=5.4+r()**2*1.6,s=.025+r()*.04;coal.rotate(x,s*.5,z,r()*3,r()*3,0,()=>coal.box(0,0,0,s*1.6,s,s*1.3,tint(0x23262c,.6+r()*.9),.45))}
 // The pool under the floor: stone kerb, trapdoor thrown open, a ladder that goes down into black water.
 {const g=cellar,[a,b,c,d,w]=POOL;for(const [p,q,s] of [[[a,-1,b],[c,-1,b],[0,0,1]],[[a,-1,d],[c,-1,d],[0,0,-1]]])g.face(p,q,[q[0],0,q[2]],[p[0],0,p[2]],0x4a5048,-1,{to:s,ao:[.4,.4,1,1]});for(const [x,s] of [[a,1],[c,-1]])g.face([x,-1,b],[x,-1,d],[x,0,d],[x,0,b],0x4a5048,-1,{to:[s,0,0],ao:[.4,.4,1,1]});
  for(let x=a-.17;x<c+.2;x+=.42)for(const z of [b-.14,d+.14])g.box(x+.17,.045,z,.4,.11,.3,tint(trim,.7+g.r()*.4),.1);for(let z=b;z<d-.1;z+=.4)for(const x of [a-.14,c+.14])g.box(x,.045,z+.2,.3,.11,.38,tint(trim,.7+g.r()*.4),.1);
  g.rotate(c+.2,.08,(b+d)/2,0,0,-.32,()=>{for(let i=0;i<6;i++)g.box(0,.98,-1.0+i*.4,.07,1.9,.385,tint(wet,.8+g.r()*.5),-2);for(const y of [.3,1.0,1.7]){g.box(-.05,y,0,.05,.14,2.4,tint(timber,.9),-2);for(let i=0;i<6;i++)g.at(-.08,y,-1.0+i*.4,-PI/2,()=>bolt(g,0,0,0,.02,rust))}g.at(-.08,1.5,0,-PI/2,()=>g.ring(0,-.06,.03,.08,.014,iron,.6,12))});
  g.at(a,0,9.4,PI/2,()=>ladder(g,0,.1,-.95,.0));for(const s of [-1,1])g.line([[a-.16,.1,9.4+s*.24],[a-.16,.62,9.4+s*.24],[a+.02,.78,9.4+s*.24],[a+.13,.62,9.4+s*.24],[a+.13,-.6,9.4+s*.24]],.024,brass,.75,7)}
 block(POOL[0]-.32,POOL[1]-.3,C1,POOL[3]+.3,.4);
 // Coats, a shovel, a barrel, pipes with a wheel. Damp down every wall.
 cellar.at(C0+.02,0,6.6,PI/2,()=>{const g=cellar;g.box(0,1.72,.03,1.5,.1,.05,timber,-2);for(let i=0;i<5;i++)g.line([[-.6+i*.3,1.74,.05],[-.6+i*.3,1.68,.13],[-.6+i*.3,1.74,.16]],.012,iron,.6,5);g.rod([.95,0,.3],[.93,1.15,.07],.02,timber,-2,6);g.rotate(.95,.17,.31,-.2,0,0,()=>g.box(0,0,0,.28,.36,.02,0x4a5357,.6));g.rod([.2,2.35,0],[.2,2.42,.36],.02,iron,.6,6);g.line([[.2,2.0,.02],[.2,2.15,.2],[.2,2.4,.34]],.014,iron,.6,5);g.lantern(.2,2.41,.38,.95)});lamps.push([C0+.45,2.1,6.4,4.2,0xffa94a]);
 cloth.at(C0+.02,0,6.6,PI/2,()=>{for(const [x,c,k] of [[-.3,0x39464c,0],[.3,0x4a4438,2]])cloth.sheet(12,6,(u,v)=>{const w=.24*(1-.4*v);return [x+w*(2*u-1),.5+1.16*v,.14+.06*sin(u*15+k)*(1-v*.6)]},c,.05,{ao:(u,v)=>.65+.35*sin(u*15+k)})});
 barrel(cellar,14.95,0,4.1,.36);barrel(cellar,14.95,0,13.35,.36);crate(cellar,15.75,0,13.45,.7,.1);bucket(cellar,23.0,13.55);sack(cellar,24.4,13.5,0,0x4a4238);sack(cellar,25.1,13.55,0,0x4a4238,.9,.3);block(C0,3.7,15.4,4.6,.9);block(C0,12.9,16.15,Z1,.8);block(22.8,13.3,25.6,Z1,.5);
 cellar.pipe([[14.6,3.3,3.3],[14.6,3.3,13.7]],.09,{col:0x5a5a4a,sides:8});cellar.pipe([[27.65,0,6.6],[27.65,2.5,6.6],[27.65,2.5,12.2],[27.65,0,12.2]],.11,{col:0x7a5a44,sides:9});cellar.at(27.65,1.2,6.6,-PI/2,()=>cellar.valve(0,0,.2,.17));cellar.at(27.6,1.7,12.2,-PI/2,()=>cellar.gauge(0,0,.1,.13));block(27.3,6.3,C1,6.9,2.4);
 // A grating high in the east wall. Behind it is the canal.
 cellar.at(C1-.02,0,9.4,-PI/2,()=>{const g=cellar;g.box(0,3.0,.0,1.5,.8,.04,0x0a0d0f,0);g.face([-.68,2.66,.03],[.68,2.66,.03],[.68,3.34,.03],[-.68,3.34,.03],0x8fa9b2,1.2,{to:[0,0,1],ao:[.6,.6,1,1]});for(let i=0;i<9;i++)g.rod([-.64+i*.16,2.62,.07],[-.64+i*.16,3.38,.07],.018,iron,.5,6);for(const y of [2.58,3.42])g.box(0,y,.05,1.66,.12,.16,trim,.08);for(const s of [-1,1])g.box(s*.78,3.0,.05,.14,.96,.16,trim,.08)});
 for(const [x,z,a,l,n] of [[21.2,Z0,0,6.6,8],[21.2,Z1,PI,6.6,9],[C1,8.5,-PI/2,5.2,6]])cellar.at(x,0,z,a,()=>{for(let i=0;i<n;i++){const u=-l+2*l*(i+cellar.r()*.6)/n;cellar.moss(u,u+.8+cellar.r(),1.3+cellar.r()*.9,.0,.45,0x5a6a44)}});
 for(const [x,z,q] of [[22.8,10.6,1.1],[24.1,8.8,.8],[18.2,11.2,.7],[20.2,7.6,.5]])life.push([1,x,4.2,z,.02]);
 life.push([0,26.2,-.2,9.4,1.6,.45,0x6a8088],[0,24.4,.1,9.6,1.7,.3,0x5a6c74],[2,13.1,1.4,8.72,.1,.1]);life.pop();
 // --- The cellar floor: boards from the arch to the water, black where coal is carried ---
 duckboards(cellar,14.75,18.9,8.5,.95,0x6e573c,3);duckboards(cellar,19.05,24.7,8.95,.95,0x64503a,8);
 const traces=new Traces(53);
 for(const [x,z,w,d,k] of [[16.9,5.7,2.1,1.1,.8],[20.4,5.2,1.6,1.0,.75],[24.2,5.9,2.2,1.2,.8],[26.3,12.3,1.4,1.5,.75],[15.4,12.8,.9,.7,.5],[21.8,11.6,.7,.5,.35]])traces.stain(x,z,w,d,0,k);
 traces.way([[20.4,5],[19.9,6.4],[18.2,7.4],[16.2,8.1],[14.4,8.5]],.6,.6);traces.way([[24,6],[23.4,8],[22.6,10.6],[24.2,12.2],[26.2,12.4]],.5,.5);
 // The wheels of the barrow, two thin tracks from the slide to the heap in the corner.
 for(const o of [-.27,.27])traces.chalk(Array.from({length:22},(_,i)=>{const t=i/21;return [20.2+5.6*t+o*.3,5.4+6.9*t**1.3+o+.12*sin(i)]}),.06,.75,0x08090a);
 strew(coal,190,r=>{const [x,z]=[[16.9,6],[20.4,5.6],[24.2,6.2],[26,11.6]][floor(r()*4)];return [x+(r()-.5)*3,z+r()*1.5]},{w:.05,l:.06,colours:[0x23262c,0x14161a,0x2f333a],seed:4});strew(cellar,24,r=>[15.6+r()*9,10.4+r()*2.8],{w:.05,l:.32,colours:[0x6e573c,0x54422e],seed:7});
 // --- Light. Grey morning from the west, a little warmth where people work ---
 const day=[[8.2,2.2,4.2,5,0xc4d8e2],[4.3,2.2,5.2,5,0xc4d8e2],[4.3,2.2,11.4,5,0xc4d8e2],[11.4,2.2,12.8,4,0xc4d8e2],[20.4,1.7,4.2,4.4,0xb4ccd8],[20.4,2.6,6.2,2.6,0xb4ccd8],[26.7,2.9,9.4,4.6,0xaac6d2],[24.6,2.8,9.4,2.4,0xaac6d2]];
 for(const g of [shell,skin,west,east,cloth])g.bathe([...lamps,...day],{gain:1.05,cold:1.25,floor:1.45});for(const g of [vault,cellar,coal])g.bathe([...lamps,...day,[20.4,2.6,10,2.2,0x8fb0bc]],{gain:1.2,cold:1.2,floor:1.1});
 const beam=(p,q,w,k=1)=>veil.sheet(6,8,(u,v)=>[p[0]+(q[0]-p[0])*v+(u-.5)*w[0],p[1]+(q[1]-p[1])*v,p[2]+(q[2]-p[2])*v+(u-.5)*w[1]],(u,v)=>tint(0x9fb8c4,.06*k*sin(u*PI)**1.4*(1-v)**.7*min(1,v*6+.2)),0);
 for(const z of [5.2,11.4])for(const o of [-.35,.35])beam([X0+.2,2.9,z+o],[X0+3.4,.02,z+o+.5],[0,1.7]);for(const o of [-.3,.3])beam([8.2+o,2.9,Z0+.2],[8.5+o,.8,Z0+2.6],[1.7,0],.8);for(const o of [-.2,.2]){beam([20.4+o,1.95,Z0+.1],[20.4+o*1.6,.02,Z0+3.4],[1.0,0],1.5);beam([C1-.1,3.2,9.4+o],[C1-4.2,.02,9.4+o*2],[0,1.4],1.2)}
 // --- Meshes ---
 const put=(g,shadow,name,plain=true)=>{const o=g.make(material,root,shadow);if(!o)return;o.name=name;if(!plain)o.layers.set(1);return o};
 put(shell,true,'Office walls',false);put(skin,false,'Office paper',false);put(west,true,'Office',false);put(east,true,'Standing desk and safe',false);put(cloth,true,'Curtains and coats',false);put(glass,false,'Grey morning');put(vault,true,'Cellar vaults',false);put(cellar,true,'Cellar',false);put(coal,false,'Coal',false);traces.make(root);
 const shine=new T.Mesh(veil.make(material,null,false).geometry,new T.MeshBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false}));shine.name='Daylight';shine.renderOrder=2;shine.layers.set(1);root.add(shine);
 const flicker=flames(root,east.flames),alive=quietLife(root,life,material.userData.noise);
 block(X0-1.2,Z0-1,C1+1.2,Z0+.08,5);block(X0-1.2,Z1-.08,C1+1.2,Z1+1.2,5);block(X0-1.2,Z0,X0+.08,Z1,5);block(C1-.08,Z0,C1+1.2,Z1,5);
 const [a,b,c,d,w]=POOL;
 return {root,room:true,blocks,lamps,span:[X0,Z0,C1,Z1],
  grounds:[['wood',[[X0-.5,Z0-.5,14.2,Z1+.5]]],['stone',[[14.2,Z0-.5,a,Z1+.5],[c,Z0-.5,C1+.5,Z1+.5],[a,Z0-.5,c,b],[a,d,c,Z1+.5]]],['water',[[a,b,c,d,w]]]],
  mood:{fog:0x2f3a40,low:0x3c4a52,east:0x46565e,density:.02,air:[.8,.13,.1,.35],sun:0xd0dde2,sunlight:2.6,hemi:[0xaec2cc,0x7a6a5c,2.5],env:.5,lamps:2.1,up:0,lamp:1.2,exposure:1.32,from:[-8,22,3]},
  update(dt,t){material.userData.clock.value=t;flicker(t);alive(t)}};
}
