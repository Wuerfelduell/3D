import * as T from 'three';
import {Carve,PI,TAU,rnd,tint,color} from './carve.js';
import {Stone} from './crypt-craft.js';
import {iron,brass,gild,lamp,wallLamp} from './iron.js';
import {quietLife} from './life.js';
import {mix,smooth,blend,waves,bare,vapour} from './ebba-craft.js';
import {front,archWindow,leaf,boards,ivy,timber,ashlar} from './docks-craft.js';
import {armillary} from './warehouse-craft.js';
import {createStar} from './starlight.js';
import {heath,blade,rock,flag,pine,crystals,city,starfield,additive,plain,small as fine,splinters} from './hill-craft.js';
import {inStages} from './stages.js';
const {sin,cos,sqrt,abs,max,min,floor,hypot}=Math;
// The crater hill of case 9: Starling's observatory on its height above the city, the hole the
// first piece of star tore into the hill, dead pines, and the star above. hill-craft.js holds
// heath, trees, crystals, city and sky.
const CX=22,CZ=7,R=6,WALL=4.7,DOME=5.15,RISE=5.75,SLIT=.85,PIT=[36.6,23,6.4,7.4];
const soft=waves(610),rough=waves(77);
const WAY=[[6.3,40],[6.4,35],[7.3,31.6],[9.6,27.8],[13.2,24.8],[17.4,21.9],[20.6,18.6],[22,15.6],[22,14]],TRAIL=[[17,22.2],[22.4,23.6],[26,23.8],[29.4,23.4]],ANNEX=[[15.4,20.2],[12.6,15],[13,10]];
const along=(p,x,z)=>{let d=99;for(let i=1;i<p.length;i++){const [a,b]=p[i-1],[c,e]=p[i],l=(c-a)**2+(e-b)**2,t=min(1,max(0,((x-a)*(c-a)+(z-b)*(e-b))/l));d=min(d,hypot(x-a-(c-a)*t,z-b-(e-b)*t))}return d};
const pit=(x,z)=>{const a=(x-PIT[0])/PIT[2],b=(z-PIT[1])/PIT[3],w=Math.atan2(b,a);return [hypot(a,b)*(1+.05*sin(w*5+1)+.03*sin(w*11)),w]};
// Height of the hill. Where people walk it is flat; around that it breaks, rolls and falls away.
export function hill(x,z){
 const w=max(0,2.4-x),n=max(0,-1.5-z),s=max(0,z-(x>13?35.7:mix(47,35.7,smooth(10.5,13,x)))),e=max(0,x-43.6),out=max(w,n,s,e);
 let y=(1.7*smooth(1,12,w)-20*smooth(15,46,w))+(.8*smooth(1,8,n)-19*smooth(12,44,n))-23*smooth(0,13,s)-23*smooth(.5,17,e)+(soft(x*.09+4,z*.09)-.5)*2.6*smooth(1,12,out);
 y=max(y,-24);
 const [d,a]=pit(x,z);if(d<1.7){const west=max(0,-cos(a))**3,h=mix(1.25+.75*soft(a*2.1+9,3,2),.3,west);y+=h*Math.exp(-(((d-1.02)/mix(.2,.1,west))**2));if(d<1)y-=3.5*(1-d*d)**.8*(1+.25*(soft(x*.5,z*.5)-.5))}
 return y+(rough(x*.8,z*.8)-.5)*.05*(1-smooth(1.1,.4,along(WAY,x,z)));
}
const worn=(x,z)=>max(smooth(1.75,.8,along(WAY,x,z)+(soft(x*.6,z*.6)-.5)*1.1),.8*smooth(1.1,.35,along(TRAIL,x,z)+(soft(x*.6,z*.6)-.5)*.9),.7*smooth(1.2,.4,along(ANNEX,x,z)+(soft(x*.6,z*.6)-.5)*.9),smooth(6.4,3.6,hypot((x-22)*.8,z-15.8))*.85);
// Hummocks for the light only: feet, stones and grass stay on the even ground.
const swells=(x,z)=>soft(x*.42+80,z*.42+31)*(1-.8*worn(x,z));
function ground(g){
 const lines=(a,b,lo,hi)=>{const o=[];for(let v=a;v<lo;){o.push(v);v+=max(1,(lo-v)*.24)}for(let v=lo;v<hi;v+=1.0)o.push(v);for(let v=hi,q=1;v<b;q*=1.24){o.push(v);v+=q}o.push(b);return o},xs=lines(-64,112,-1,45),zs=lines(-62,96,-3,39),nx=xs.length,base=g.pos.length/3;
 for(const z of zs)for(const x of xs){
  const y=hill(x,z),b=.25,nx_=(hill(x-b,z)-hill(x+b,z))/(2*b)+(swells(x-.6,z)-swells(x+.6,z))*.62,nz=(hill(x,z-b)-hill(x,z+b))/(2*b)+(swells(x,z-.6)-swells(x,z+.6))*.62,l=hypot(nx_,1,nz),steep=1-1/hypot(1,(hill(x-b,z)-hill(x+b,z))/(2*b),(hill(x,z-b)-hill(x,z+b))/(2*b)),n=soft(x*.2,z*.2),m=rough(x*.7,z*.7),[d]=pit(x,z);
  let ao=.55+.45*smooth(0,1.4,hypot(x-CX,z-CZ)-R-.6);ao*=.72+.28*smooth(-3.4,.2,y+(d<1?0:4));
  // Dry straw, moss in the hollows and islands of faded heather, so the meadow never lies there in one colour.
  const h1=soft(x*.31+50,z*.31+9),h2=soft(x*.13+17,z*.13+3),c=blend(0x5f6238,0xa58a50,smooth(.38,.64,n)).lerp(color(0x33452f),smooth(.4,.7,m)*.7).lerp(color(0x674c4e),.8*smooth(.54,.72,h1+.22*(m-.5))*smooth(.35,.6,h2)).multiplyScalar(ao*(.62+.8*m)),burnt=max(smooth(1.32,1.02,d+(m-.5)*.3),0),grass=1.04-1.1*worn(x,z)-.9*smooth(.18,.5,steep)-.24*smooth(.5,.8,m);
  g.vertex(x,y,z,nx_/l,1/l,nz/l,c,0,max(0,min(1,grass)),burnt);
 }
 for(let j=0;j<zs.length-1;j++)for(let i=0;i<nx-1;i++){const x=(xs[i]+xs[i+1])/2,z=(zs[j]+zs[j+1])/2;if(hypot(x-CX,z-CZ)<R-1)continue;const a=base+j*nx+i;g.indices.push(a,a+nx,a+nx+1,a,a+nx+1,a+1)}
}
export const buildCrater=inStages(function*(material){
 const root=new T.Group(),blocks=[],lamps=[],life=[],smoke=[],blots=[],r=rnd(909),earth=yield*heath(material);
 const block=(...a)=>blocks.push(a);
 const soil=new Carve(),grass=[0,1,2,3,4,5].map(()=>new Carve()),stones=new Carve(),walls=new Stone(3),trim=new Stone(5),wood=new Stone(7),north=new Stone(9),far=new Stone(11),glass=new Stone(13),town=new Stone(15),dome=new Stone(17),copperShell=new Stone(21),behind=new Stone(23),twigs=new Stone(25),things=new Stone(19);
 yield;
 // --- The observatory -------------------------------------------------------
 const on=(g,a,fn,q=R)=>g.at(CX+q*sin(a),0,CZ+q*cos(a),a,fn),p=(a,y,q=R)=>[CX+q*sin(a),y,CZ+q*cos(a)],stone=0x8d9493;
 const hole=.2;walls.sheet(64,6,(u,v)=>p(hole+(TAU-2*hole)*u,WALL*v),0x84837c,-1,{uv:(u,v)=>[TAU*u*R*.95,WALL*v*.95],ao:(u,v)=>.55+.45*min(1,v*1.8)});walls.sheet(4,1,(u,v)=>p(hole*(2*u-1),mix(3.3,WALL,v)),0x84837c,-1,{uv:(u,v)=>[u*2.4,v*1.3]});
 // Foot, courses and cornice are single stones round the wall.
 for(let i=0;i<46;i++){const a=(i+.5)*TAU/46;if(cos(a)<-.5)continue;if(abs(sin(a/2))>.13){on(trim,a,()=>trim.block(0,.3,.16,.84,.6,.34,tint(stone,.7+trim.r()*.4)));on(trim,a,()=>trim.box(0,.66,.1,.84,.1,.26,tint(stone,1.1),.07))}on(trim,a,()=>trim.box(0,WALL-.62,.07,.84,.14,.18,tint(stone,.95+trim.r()*.2),.07));on(trim,a,()=>{trim.box(0,WALL+.02,.14,.86,.2,.44,tint(stone,.9+trim.r()*.25),.07);trim.box(0,WALL+.2,.22,.88,.16,.6,tint(stone,1.0+trim.r()*.2),.07);trim.box(0,WALL-.2,.1,.2,.22,.26,tint(stone,.9),.07)})}
 walls.sheet(48,1,(u,v)=>p(TAU*u,WALL+.28,mix(R+.52,R-.4,v)),stone,.05,{});
 const windows=[.66,1.22,1.86,-.66,-1.22];for(const [i,a] of windows.entries())on(trim,a,()=>archWindow(trim,0,1.35,1.12,2.15,{light:[1.25,1.1,.9,.55,1.3,1.15,.6][i],room:i*3+1,c:stone,bars:3}),R+.02);
 for(const a of [.38,.94,1.54,-.38,-.94,-1.54])on(trim,a,()=>{for(let i=0;i<9;i++)trim.block(0,.9+i*.36,.06,.46+(i%2)*.12,.345,.26,tint(stone,.76+trim.r()*.36))});
 on(trim,1.02,()=>ivy(trim,0,3.9,1.5,4,300),R+.02);on(trim,-.98,()=>ivy(trim,0,4.4,1.9,9,420),R+.02);on(trim,.42,()=>ivy(trim,.1,3.0,.9,2,150),R+.06);
 // Porch with a gable, the double door with its brass star chart, light behind the open leaf.
 walls.at(CX,.3,CZ+R+.34,0,()=>{const w=1.75,top=x=>3.35+1.0*(1-abs(x)/w);walls.wall(-w,w,top,0x8a8880,{hole:{x:0,w:.95,y:1.75}});for(const s of [-1,1]){walls.face([s*w,0,0],[s*w,0,-.9],[s*w,3.4,-.9],[s*w,3.4,0],0x77766f,-1,{to:[s,0,0]});walls.face([s*(w+.2),3.3,.2],[0,4.55,.2],[0,4.55,-.9],[s*(w+.2),3.3,-.9],0x4a665f,.25,{to:[s*.5,1,0]})}});
 trim.at(CX,.3,CZ+R+.34,0,()=>{const g=trim,w=1.75;for(const s of [-1,1]){g.rotate(s*.95,3.88,.06,0,0,-s*.58,()=>g.box(0,0,0,2.3,.17,.36,stone,.07));g.box(s*1.42,1.55,.1,.36,3.1,.24,tint(stone,.95),.06);g.box(s*1.42,3.16,.12,.5,.16,.34,stone,.07);g.box(s*1.42,.1,.12,.5,.2,.34,stone,.07);g.ball(s*1.85,3.5,.02,.15,stone,.1,8)}
  g.arch(0,1.75,.06,.95,.95,.3,.24,11,stone,{key:.09});g.jambs(0,.95,1.75,0,stone,.28,.09);g.turn(0,4.52,.05,[[0,.12],[.1,.07],[.2,.12],[.32,.0]],gild,.8,8);
  // Star over the door.
  for(let i=0;i<8;i++){const a=i*PI/4;g.rotate(0,3.42,.07,0,0,a,()=>g.face([-.035,0,.02],[.035,0,.02],[0,i%2?.17:.34,.0],[0,i%2?.17:.34,.0],gild,.85,{to:[0,0,1]}))}
  const chart=s=>{const X=-s*.48,Y=1.5;g.at(X,Y,.05,0,()=>{for(const [q,d] of [[.36,.02],[.24,.01],[.12,.01]])g.ring(0,0,0,q,d,gild,.85,24);for(let i=0;i<12;i++){const a=i*TAU/12;g.rod([.24*cos(a),.24*sin(a),0],[.36*cos(a),.36*sin(a),0],.008,brass,.8,4)}for(let i=0;i<9;i++){const a=i*2.4,q=.05+.03*i;g.ball(q*cos(a),q*sin(a),.012,.016+(i%3)*.008,gild,.95,5)}g.rod([-.3,-.18,.005],[.3,.18,.005],.007,brass,.8,4)});g.ring(-s*.84,1.05,.09,.06,.013,gild,.9,10)};
  g.at(.95,0,-.24,0,()=>{leaf(g,1,.95,1.75,0x33494a);chart(1)});g.at(-.95,0,-.24,.72,()=>{leaf(g,-1,.95,1.75,0x33494a);chart(-1)});});
 glass.at(CX,.3,CZ+R-.5,0,()=>{glass.sheet(6,6,(u,v)=>[(u-.5)*2.2,3*v,0],(u,v)=>tint(0xff9a42,(.35+.9*sin(PI*u))*(.4+.6*sin(PI*min(1,v*1.2)))),1.25,{ao:()=>1});for(const [y,h] of [[.5,1],[1.9,.9]])glass.box(-.75,y,.05,.55,h,.05,0x1a0d06,1.12);glass.rod([.15,0,.06],[.15,1.0,.06],.05,0x1a0d06,1.12,5);glass.ring(.15,1.3,.06,.3,.02,0x3a1f0c,1.12,14)});
 // Three broad flat steps.
 for(let i=0;i<3;i++){const w=2.9-i*.36,z=CZ+R+.34,d=1.2-i*.38;for(let j=0;j<5;j++)trim.block(CX+(j-2)*w*2/5,.05+i*.1,z+d/2-.02,w*2/5-.012,.1,d,tint(stone,.75+trim.r()*.35),.06)}
 for(const s of [-1,1])wallLamp(trim,lamps,CX+s*2.12,2.75,CZ+R-.12,0);block(CX-3.0,12.6,CX+3.0,14.2,.32);block(CX-1.9,12,CX+1.9,13.4,5);
 // A narrow terrace with a balustrade on both sides.
 for(const s of [-1,1]){const a0=.5,a1=2.0,q=R+1.5;walls.sheet(26,1,(u,v)=>p(s*mix(a0,a1,u),.28,mix(q+.2,R,v)),0x6f7472,.05,{flip:s<0});walls.sheet(26,1,(u,v)=>p(s*mix(a0,a1,u),.29*v,q+.2),0x77776f,-1,{flip:s<0});
  const n=32;for(let i=0;i<=n;i++){const a=s*mix(a0,a1,i/n),b=p(a,0,q);if(i%8===0){on(trim,a,()=>{trim.box(0,.72,0,.34,.9,.34,tint(stone,.95),.06);trim.box(0,1.2,0,.46,.1,.46,stone,.07);trim.turn(0,1.25,0,[[0,.09],[.06,.07],[.12,.15],[.26,.17],[.38,.1],[.42,0]],stone,.08,8)},q)}else trim.turn(b[0],.28,b[2],[[0,.08],[.08,.06],[.3,.095],[.5,.045],[.76,.08]],tint(stone,.8+trim.r()*.3),.06,5);if(i<n)on(trim,s*mix(a0,a1,(i+.5)/n),()=>{trim.box(0,1.08,0,q*(a1-a0)/n+.02,.12,.26,tint(stone,1.02),.07)},q)}}
 for(const [x0,z0,x1,z1] of [[14.3,-1,29.7,10.6],[15.2,10.6,28.8,12.4],[17.0,12.4,27,13.5],[18.2,13.5,25.8,13.85]])block(x0,z0,x1,z1,x0<17?7:1.4);
 // Living quarters lean against the west side.
 walls.at(12.8,0,9.6,0,()=>trim.at(12.8,0,9.6,0,()=>{front(walls,trim,4.6,4.4,2.1,{seed:31,brick:0x7f7a72,trim:stone,rows:[3.0],cols:[-1.2,1.2],low:[1.2],door:{x:-1.1,w:.5,y:1.45},lit:1,depth:6.4,leaf:0x33494a,eye:false});for(const [x,z,h] of [[-1.7,-2.2,6.6],[1.6,-4.4,7.2]]){walls.box(x,h/2+1,z,.95,h-1.4,.7,0x7a6a60,-1);trim.box(x,h+.36,z,1.15,.18,.9,stone,.07);for(const o of [-.28,0,.28])trim.post(x+o,h+.44,z,.11,.55,0x7a4a38,.05,7)}}));smoke.push([0,11.1,7.7,7.4,1.1,8,.5,3]);block(10.4,2.6,15.2,9.75,8);
 yield;
 // --- The dome turns, with its slit and the telescope --------------------
 {const g=dome,copper=0x5b7a70,gap=e=>Math.asin(min(1,SLIT/(R*cos(e)))),E=Math.acos(SLIT/R),D=(a,e,q=1)=>[R*q*cos(e)*sin(a),RISE*q*sin(e),R*q*cos(e)*cos(a)];
  const shell=(g,q,col,k,flip,ao)=>g.sheet(flip?28:44,flip?6:11,(u,v)=>{const e=v*E,o=gap(e);return D(mix(o,TAU-o,u),e,q)},col,k,{flip,ao,uv:(u,v)=>[u*36,v*8]});
  shell(copperShell,1,(u,v,P)=>blend(copper,0x7a5c40,.75*smooth(.48,.75,soft(P[0]*.5+P[1],P[2]*.5+7,3))).multiplyScalar(.75+.35*rough(u*50,v*3)),.3,false,(u,v)=>.62+.38*min(1,.2+v*2));shell(g,.965,(u,v)=>tint(0xb8641e,.5*(1-v)**1.5+.05),1.12,true,()=>1);
  g.sheet(10,3,(u,v)=>{const a=PI/2+PI*u,q=SLIT*(1-v);return [q*sin(a),RISE*sqrt(1-(q/R)**2),q*cos(a)]},copper,.3,{});
  for(let i=0;i<=20;i++){const n=20,a0=i*TAU/n;let q=null;for(let j=0;j<=12;j++){const e=j/12*E,o=gap(e),a=Math.max(o,Math.min(TAU-o,a0)),b=D(a,e,1.006);if(q&&a===a0||i===0&&q||i===n&&q)g.rod(q,b,i%n?.045:.12,i%n?0x6c8a7e:0x8a6a3c,.5,5);q=b}}
  for(const e of [.32,.66,.98]){const o=gap(e);let q=null;for(let i=0;i<=48;i++){const b=D(mix(o,TAU-o,i/48),e,1.004);if(q)g.rod(q,b,.03,0x6c8a7e,.5,4);q=b}}
  // Shutters pushed aside on their rails.
  for(const s of [-1,1]){const S=(u,v,q)=>{const x=SLIT+.1+1.35*u,e=.1+1.32*v,k=sqrt(max(0,1-(x/R)**2));return [s*x,RISE*q*k*sin(e),R*q*k*cos(e)]};g.sheet(5,14,(u,v)=>S(u,v,1.055),(u,v)=>blend(0x4c6d64,0x7d5f42,.6*rough(u*3+s,v*9)),.35,{flip:s<0});for(const u of [0,1])g.sheet(1,14,(a,v)=>S(u,v,1+.055*a),0x3a4a48,.3,{flip:(s<0)===(u===1)});for(const v of [0,1])g.sheet(5,1,(u,a)=>S(u,v,1+.055*a),0x3a4a48,.3,{flip:(s<0)!==(v===1)});for(const v of [.18,.5,.82]){const a=S(0,v,1.075),b=S(1,v,1.075);g.rod(a,b,.05,brass,.7,5)}}
  let q=null;for(let i=0;i<=40;i++){const a=i*TAU/40,b=[(R+.08)*sin(a),.02,(R+.08)*cos(a)];if(q)g.rod(q,b,.12,0x8a6a3c,.6,6);q=b}
  // The tube: brass, in steps, bound with rings, its glass looking at the sky.
  g.transform(0,1.2,0,new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(0,.62,.78).normalize()),()=>{const rows=[[-1.5,0],[-1.5,.2],[.2,.24],[.22,.36],[3.2,.4],[3.24,.46],[6.6,.52],[6.62,.6],[7.6,.64],[7.62,.54],[7.3,.5],[7.28,0]];g.turn(0,0,0,rows,0xa8763a,.75,18);for(const [y,c] of [[3.2,.48],[4.4,.52],[5.6,.55],[6.6,.63],[7.4,.67]])g.turn(0,y-.05,0,[[0,c-.05],[.02,c],[.1,c],[.12,c-.05]],gild,.85,20);g.post(0,7.36,0,.5,.02,0x9fe4d8,1.35,18);g.turn(.1,3.4,-.62,[[0,0],[0,.06],[2.6,.07],[2.62,0]],brass,.8,8);for(const y of [3.8,5.6])g.rod([.1,y,-.62],[.05,y,-.4],.03,iron,.6,5)});}
 yield;
 // --- Gate, lamp, road where the coach stops ------------------------------
 {const g=trim;for(const x of [4.2,8.7]){for(let i=0;i<6;i++)g.block(x,.22+i*.42,35.2,.78-(i%2)*.05,.41,.78-(i%2)*.05,tint(stone,.7+g.r()*.35));walls.box(x,1.25,35.2,.7,2.5,.7,0x7a7a74,.05);g.box(x,2.62,35.2,.98,.16,.98,stone,.07);g.turn(x,2.7,35.2,[[0,.2],[.08,.13],[.16,.3],[.4,.36],[.62,.24],[.72,0]],stone,.08,12);block(x-.45,34.75,x+.45,35.65,4)}
  // Leaves of iron, both open and one off its hinge.
  const wing=(x,a,s,drop)=>things.rotate(x,.12-drop,35.0,0,a,drop*1.6,()=>{const w=1.75;for(const y of [.1,.32,1.55])things.box(s*w/2,y,0,w,.05,.05,iron,.6);for(let i=0;i<=11;i++){const u=s*w*i/11,h=1.75+.5*sin(PI*i/22+(s>0?0:0));things.rod([u,.05,0],[u,h,0],i%11?.014:.032,iron,.6,5);things.turn(u,h,0,[[0,.012],[.03,.03],[.12,0]],i%11?iron:brass,.7,5)}things.ring(s*w/2,.95,0,.3,.018,iron,.6,18);for(let i=0;i<8;i++){const b=i*PI/4;things.rod([s*w/2,.95,0],[s*w/2+.3*cos(b),.95+.3*sin(b),0],.01,brass,.7,4)}});wing(4.6,-1.25,1,0);wing(8.3,1.05,-1,.07);
  lamp(things,lamps,9.75,33.5);block(9.5,33.25,10.0,33.75,3.9);blots.push([9.75,33.5,.97]);
  // Signpost: a painted board with a star.
  things.post(11.5,0,32.4,.06,2.2,timber,-2,6);things.rotate(11.55,1.85,32.46,.0,-1.15,.05,()=>{things.box(.2,0,0,1.3,.34,.05,0x54483a,-2);things.box(.2,0,.03,1.2,.26,.01,0x9d9478,.05);for(let i=0;i<4;i++)things.rotate(-.2,0,.04,0,0,i*PI/4,()=>things.box(0,0,0,.015,i%2?.12:.2,.004,0x2a3432,.05));for(const [y,w] of [[.05,.6],[-.05,.42]])things.box(.32,y,.04,w,.035,.004,0x2a3432)});block(11.35,32.25,11.65,32.55,2)}
 yield;
 // --- Fence along the cliff, leaning, with gaps where rails have rotted ---
 {const g=wood,post=(x,z,y=hill(x,z))=>g.rotate(x,y-.1,z,(g.r()-.5)*.16,g.r()*.5,(g.r()-.5)*.2,()=>{g.box(0,.65,0,.13,1.3,.13,tint(timber,.8+g.r()*.4),-2);g.box(0,1.32,0,.16,.04,.16,0x4a4038,-2)});
  let last=null;for(let i=0;i<=17;i++){const x=9.6+i*2.05,z=35.05+.25*sin(i*1.7),q=[x,z];post(x,z);if(last)for(const y of [.55,1.05]){if(g.r()<.12)continue;const down=g.r()<.13?.45:0,A=[last[0]-.1,y+(g.r()-.5)*.06,last[1]+.02],B=[x+.1,y-down+(g.r()-.5)*.06,z+.02];g.rotate((A[0]+B[0])/2,(A[1]+B[1])/2,(A[2]+B[2])/2,0,-Math.atan2(B[2]-A[2],B[0]-A[0]),Math.atan2(B[1]-A[1],B[0]-A[0]),()=>g.box(0,0,.09,hypot(B[0]-A[0],B[1]-A[1]),.1,.045,tint(timber,.75+g.r()*.45),-2))}last=q}
  block(9.4,34.75,45,37,1.3);block(-1,34.9,4,37,2);}
 yield;
 // --- The crater: broken rim, crystals, a burnt tree -----------------------
 for(let i=0;i<104;i++){const a=r()*TAU,west=max(0,-cos(a)),d=1.0+.2*(r()-.4)*(1-west*.7),x=PIT[0]+PIT[2]*d*cos(a),z=PIT[1]+PIT[3]*d*sin(a);if(x<30.1&&i%4)continue;const s=(.16+.62*r()**2.2)*(1-.5*west);if(x<30.2&&s>.22)continue;rock(stones,x,hill(x,z)+s*.12,z,s,r,i%3?0x4a5557:0x5d6360,{moss:.25})}
 for(let i=0;i<26;i++){const a=r()*TAU,d=.2+.65*r(),x=PIT[0]+PIT[2]*d*cos(a),z=PIT[1]+PIT[3]*d*sin(a);rock(stones,x,hill(x,z)+.03,z,.12+.4*r()**2,r,0x2d3a3e,{moss:0})}
 const gems=[[36.8,24.2,2.5,8,[-.1,.05]],[33.9,20.3,1.35,6,[.2,.2]],[38.9,20.0,1.9,7,[-.3,.1]],[34.5,26.9,1.2,6,[.15,-.3]],[39.6,26.4,1.6,6,[-.35,-.1]],[31.7,24.9,.62,5,[.2,-.1]],[31.9,21.2,.5,5,[.3,.1]],[36.2,17.2,1.1,6,[0,.4]],[41.9,22.6,1.5,6,[-.5,0]],[37.0,29.6,.95,5,[0,-.4]]];
 gems.forEach(([x,z,s,n,lean],i)=>crystals(glass,x,hill(x,z),z,s,n,i+1,{lean}));for(let i=0;i<34;i++){const a=r()*TAU,d=.15+1.0*r(),x=PIT[0]+PIT[2]*d*cos(a),z=PIT[1]+PIT[3]*d*sin(a);if(x<30.3)continue;crystals(glass,x,hill(x,z),z,.14+.3*r()*r(),2+i%3,40+i,{lit:.95})}
 for(const [i,e] of [[0,2.6],[1,1.2],[3,1.1],[2,1.7]]){const [x,z,s]=gems[i];lamps.push([x,hill(x,z)+s*.55,z,e,0x4fe8d8])}
 bare(wood,31.4,16.1,{h:6.4,r:.33,seed:23,levels:4,lean:[.12,.1],c:0x141414,y:hill(31.4,16.1)-.1,wild:.42});
 for(let z=14.6;z<31.6;z+=1.1){const b=(z+.55-PIT[1])/(PIT[3]*1.1);if(abs(b)<1)block(PIT[0]-PIT[2]*1.05*sqrt(1-b*b)-.02,z,46,z+1.1,1)}block(31,15.6,31.9,16.6,6);
 yield;
 // --- Trees ------------------------------------------------------------------
 const near=[[4.4,24.6,9.5],[5.0,17.6,11.5],[8.6,20.4,8.2],[8.2,12.4,12.5],[4.8,8.6,10.5],[8.8,5.6,11.8],[29.8,2.6,11],[33.0,6.4,9.2],[35.8,2.2,12],[37.2,10.2,10.2],[40.0,6.6,11.4],[39.8,14.2,8.6]],rain=[];
 for(const [i,[x,z,h]] of near.entries()){pine(z>15||x<10?wood:north,x,hill(x,z),z,h,i+1,{twigs});block(x-.32,z-.32,x+.32,z+.32,8);blots.push([x,z,.9])}
 for(let i=0;i<20;i++){const w=i%2,x=w?-1-r()*9:4+r()*40,z=w?r()*32:-2.5-r()*8;pine(w?far:behind,x,hill(x,z),z,8+r()*6,i+30,{fine:i<11?.5:0,bald:.5});rain.push([x,hill(x,z)+3*r(),z])}
 for(let i=0;i<48;i++){const w=i%2,x=w?-10-r()*26:-8+r()*62,z=w?-8+r()*50:-11-r()*24;pine(far,x,hill(x,z)-.3,z,7+r()*8,i+90,{fine:0});rain.push([x,hill(x,z)+2*r(),z])}
 yield;
 // --- Path, boulders, grass --------------------------------------------------
 {let k=0;for(let i=1;i<WAY.length;i++){const [a,b]=WAY[i-1],[c,d]=WAY[i],l=hypot(c-a,d-b),n=Math.round(l/.56);for(let j=0;j<n;j++,k++){const t=j/n,nx=-(d-b)/l,nz=(c-a)/l;for(const o of [-.62,0,.62]){if(r()<.16)continue;const q=o+(r()-.5)*.2+.3*sin(k*.21),x=a+(c-a)*t+nx*q+(r()-.5)*.12,z=b+(d-b)*t+nz*q+(r()-.5)*.12;if(z<14.55)continue;flag(stones,x,z,.27+r()*.11,r,[0x6f7776,0x7d7c70,0x646d70][floor(r()*3)])}}}
  for(let i=0;i<20;i++){const t=i/19,x=mix(18.6,28.2,t),z=22.4+1.2*sin(t*2.6)+(r()-.5)*.5;flag(stones,x,z,.2+r()*.1,r,0x666c69)}
  for(let i=0;i<34;i++){const a=r()*TAU,q=sqrt(r())*2.9,x=22+q*sin(a)*1.2,z=16.4+q*cos(a)*.75;if(z>14.7)flag(stones,x,z,.3+r()*.14,r,0x747a78)}}
 for(const [x,z,s] of [[12.6,28.6,.62],[13.6,29.3,.36],[6.4,27.6,.5],[16.6,25.9,.42],[25.4,29.6,.85],[26.6,30.4,.45],[24.6,30.7,.3],[34.4,33.3,.8],[35.6,33.7,.45],[29.4,12.0,.7],[30.3,11.4,.4],[4.4,12.8,.75],[14.6,33.2,.5],[19.6,31.8,.3]]){rock(stones,x,s*.2,z,s,r,0x767b74);block(x-s*.8,z-s*.8,x+s*.8,z+s*.8,s);blots.push([x,z,s*1.25])}
 for(let i=0;i<46;i++){const x=8+r()*38,z=36.6+r()*6;if(x<14)continue;rock(stones,x,hill(x,z)+.1,z,.4+r()*1.1,r,0x59625f)}for(let i=0;i<110;i++){const x=3+r()*38,z=1+r()*33;if(hypot(x-CX,z-CZ)<7.8||pit(x,z)[0]<1.1)continue;rock(stones,x,.01,z,.04+.1*r()*r(),r,0x6a7070,{moss:0})}
 const hay=[0x9a8448,0x7d7a46,0xa8925a,0x66704a,0x8a6a3a,0x59664c],inside=(x,z)=>hypot(x-CX,z-CZ)<7.75||x>18.6&&x<25.4&&z<14.6&&z>7||x>10.2&&x<15.4&&z>3&&z<10,tuft=(x,z,h,n)=>{const g=grass[(x>28?2:x>15?1:0)+(z>17?3:0)],y=hill(x,z),k=.45+.75*r();for(let i=0;i<n;i++)blade(g,x+(r()-.5)*.2,y,z+(r()-.5)*.2,h*(.5+r()*.7),r,tint(hay[floor(r()*6)],k*(.7+.5*r())),.7)};
 for(let i=0;i<3500;i++){const x=1.5+r()*42,z=.5+r()*36,m=rough(x*.55,z*.55),[d]=pit(x,z);if(inside(x,z)||d<1.16||r()>(1-1.15*worn(x,z))*(.12+1.2*smooth(.36,.66,m)))continue;tuft(x,z,.13+.3*m*r()+.1*soft(x*.2,z*.2),4+i%2)}
 for(const b of blocks){const w=b[2]-b[0],d=b[3]-b[1];if(w>9||b[1]>34||b[0]>29&&b[2]>45)continue;for(let i=0;i<(w+d)*7;i++){const s=r()*2*(w+d),[x,z]=s<w?[b[0]+s,b[3]+.05]:s<w+d?[b[2]+.05,b[1]+s-w]:s<2*w+d?[b[0]+s-w-d,b[1]-.05]:[b[0]-.05,b[1]+s-2*w-d];if(!inside(x,z))tuft(x,z,.16+r()*.26,5)}}
 // Tussocks of tall dry grass and heather stand together in groups.
 for(let i=0;i<1100;i++){const x=2+r()*41,z=2+r()*33,h1=soft(x*.31+50,z*.31+9),[d]=pit(x,z);if(inside(x,z)||d<1.2||worn(x,z)>.12||h1<.5&&r()<.6)continue;
  const g=grass[(x>28?2:x>15?1:0)+(z>17?3:0)],s=.16+.2*r(),bush=h1>.55&&r()<.7;for(let k=0;k<15;k++){const a=r()*TAU,q=s*sqrt(r())*.7;blade(g,x+q*sin(a),hill(x,z)-.01,z+q*cos(a),(bush?.2:.32)*(.6+r()*.7),r,tint(bush?[0x7c5664,0x6e5a50,0x8c6670][k%3]:hay[k%6],.8+.8*r()),1.05,1.8)}}
 for(let i=0;i<300;i++){const x=9.6+r()*34,z=34.9+r()*.9;tuft(x,z,.2+.35*r(),6)}
 yield;
 // --- Things people left -------------------------------------------------------
 things.turn(12.4,0,20.6,[[0,.46],[.12,.46],[.16,.36],[.26,.33],[.32,.22],[.86,.17],[.92,.26],[1.02,.3],[1.06,0]],stone,.06,10);armillary(things,12.4,1.04,20.6,1.5);block(12.05,20.25,12.75,20.95,1.6);blots.push([12.4,20.6,.7]);
 things.at(26.0,0,20.6,.9,()=>{for(let i=0;i<3;i++){const a=i*TAU/3+.3;things.rod([sin(a)*.5,0,cos(a)*.5],[0,1.25,0],.024,0x6a4a30,.2,5)}things.ball(0,1.28,0,.06,brass,.8,7);things.rotate(0,1.36,0,PI/2-.16,0,0,()=>{things.turn(0,-.5,0,[[0,0],[0,.035],[.16,.04],[.17,.055],[.9,.075],[1.02,.09],[1.04,0]],0xa8763a,.75,12);for(const y of [-.33,.0,.44])things.turn(0,y,0,[[0,.07],[.01,.085],[.04,.085],[.05,.07]],gild,.85,12)})});block(25.65,20.25,26.35,20.95,1.5);blots.push([26,20.6,.6]);
 things.at(27.5,0,28.4,-2.1,()=>{for(const s of [-1,1]){things.box(s*.7,.22,0,.09,.44,.4,timber,-2);things.box(s*.7,.72,-.2,.07,.7,.07,timber,-2)}for(let i=0;i<3;i++)things.box(0,.46,-.12+i*.14,1.75,.045,.12,tint(timber,1.1),-2);for(let i=0;i<2;i++)things.box(0,.78+i*.2,-.23,1.75,.13,.04,timber,-2);things.at(.45,.49,0,.3,()=>{things.box(0,.015,0,.3,.03,.22,0x3a2f3f,.05);things.box(0,.034,0,.28,.012,.2,0xb8ab86,.05)})});block(26.75,27.6,28.3,29.2,1);blots.push([27.5,28.4,1.1,.8]);
 yield;
 // --- Far away ------------------------------------------------------------------
 city(town,{smoke});town.sheet(64,9,(u,v)=>{const a=TAU*u,q=mix(38,152,v**1.4);return [22+q*sin(a),mix(-22,-15.5,smooth(0,.55,v))+2.2*(soft(sin(a)*q*.045+20,cos(a)*q*.045+20)-.5),20-q*cos(a)]},(u,v,P)=>blend(0x24424a,0x4f7a82,.3*v+.6*smooth(.4,.7,soft(P[0]*.06+30,P[2]*.06+30))),1.12,{flip:false,ao:()=>1});
 yield;
 // --- Meshes ---------------------------------------------------------------------
 ground(soil);
 const put=(g,mat,parent,shadow,name)=>{const m=g.make(mat,parent,shadow);if(m){m.name=name;m.layers.set(1)}return m};
 put(soil,earth,root,false,'Hill');grass.forEach((g,i)=>put(g,earth,root,false,'Grass '+i));put(stones,earth,root,false,'Rocks and path');
 put(walls,material,root,true,'Walls');put(fine(trim),material,root,false,'Stonework and ivy');put(fine(twigs),material,root,false,'Twigs');put(wood,material,root,true,'Trees and fence');put(north,material,root,true,'Trees behind the house');put(fine(behind),material,root,false,'Trees at the slope');put(fine(far),material,root,false,'Distant trees');put(fine(glass),material,root,false,'Star glass and light');put(fine(things),material,root,true,'Gate and things');plain(town,root,'The city');
 const turning=new T.Group();turning.position.set(CX,DOME,CZ);root.add(turning);put(copperShell,material,turning,true,'Dome');put(fine(dome),material,turning,false,'Telescope and shutters');
 yield;
 // --- Star, stars, beam, splinters --------------------------------------------------
 const small=new T.Vector3(60,46,-80),huge=new T.Vector3(48,52,-62),star=createStar({size:8});root.add(star.root);const stars=starfield(root,{lane:[1.05,.6],tilt:.72});
 let beam;{const pos=[],col=[],idx=[],from=new T.Vector3(CX,DOME+3.4,CZ-1),dir=huge.clone().sub(from).normalize(),side=new T.Vector3(1,0,0).addScaledVector(dir,-dir.x).normalize(),up=dir.clone().cross(side);for(let q=0;q<4;q++){const s=side.clone().multiplyScalar(cos(q*PI/4)).addScaledVector(up,sin(q*PI/4)),b=pos.length/3,n=14,m=8;for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const t=i/n,v=j/m*2-1,w=.75+3.4*t,l=98*t**1.6,c=blend(0x9fd8e0,0xfff0cc,t).multiplyScalar(.13*(1-v*v)**1.5*(1-t*.55)*min(1,t*6+.4)*min(1,(1-t)*5));for(const k of 'xyz')pos.push(from[k]+dir[k]*l+s[k]*v*w);col.push(c.r,c.g,c.b);if(i&&j){const p=b+i*(m+1)+j;idx.push(p-m-2,p-1,p,p-m-2,p,p-m-1)}}}beam=additive(pos,col,idx,'Light of the star');root.add(beam)}
 let first;{const pos=[],col=[],idx=[],n=30,m=8;for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const a=.5+(i/n-.5)*2.6,e=-.11+.62*j/m,q=149,k=cos((i/n-.5)*PI)**2,c=blend(0xffa060,0xc06a90,smooth(.05,.5,j/m)).lerp(color(0x4a70a0),smooth(.35,1,j/m)).multiplyScalar(k*.95*smooth(1.02,.12,j/m)*smooth(-.01,.12,j/m));pos.push(22+q*cos(e)*sin(a),q*sin(e),20-q*cos(e)*cos(a));col.push(c.r,c.g,c.b);if(i&&j){const p=i*(m+1)+j;idx.push(p-m-2,p-1,p,p-m-2,p,p-m-1)}}first=additive(pos,col,idx,'First light');first.renderOrder=-4;root.add(first)}
 const shards=splinters(root,huge.toArray(),[...rain.slice(0,70),...Array.from({length:26},()=>[8+r()*36,.2,-2+r()*8]),[31.8,1.2,18],[33.5,-1,22],[12,.2,17],[27.6,.2,16.6]]);
 for(let i=0;i<7;i++)life.push([0,32.6+r()*8,-2.6,18.6+r()*9,2.6,.5,0x3f9a98]);life.push([5,5,.03,12,40,33,46]);for(const [x,y,z,e] of lamps)if(y>2.2&&e>3)life.push([2,x,y,z]);
 const alive=quietLife(root,life,material.userData.noise),drift=vapour(root,smoke,material.userData.noise);
 yield;
 // --- The light of the hour ------------------------------------------------------------
 const hues=['fog','low','east','sun'],sums=['density','env','lamps','up','lamp','exposure','sunlight','fill','rim'],lists=['air','from','ember','axis'];
 const hours=[
  {fog:0x34505b,low:0x3f666f,east:0x4a7a7c,density:.0098,air:[.36,.1,.3,.5],sun:0xb4cbe2,sunlight:1.5,hemi:[0x93b0cc,0x2f3634,1.3],env:.5,lamps:3,up:3.3,lamp:1.25,exposure:1.36,fill:1,rim:.8,from:[-21,25,17],ember:[.13,.24,.24],axis:[.93,0,.36]},
  {fog:0x1c3340,low:0x2c5059,east:0x2f6468,density:.0098,air:[.36,.1,.3,.5],sun:0xd6e6f0,sunlight:3.1,hemi:[0x6c93b4,0x1d2830,.92],env:.42,lamps:3,up:3.3,lamp:1.3,exposure:1.32,fill:1,rim:1.1,from:[12,24,-33],ember:[.06,.17,.18],axis:[.93,0,.36]},
  {fog:0x5d6474,low:0x8a7478,east:0xd08a5c,density:.0105,air:[.4,.1,.6,.5],sun:0xffd2ac,sunlight:1.7,hemi:[0xa6b4d2,0x3d3834,1.35],env:.55,lamps:2.2,up:3.3,lamp:1.1,exposure:1.34,fill:1,rim:.9,from:[21,15,-25],ember:[.95,.42,.2],axis:[.48,0,-.88]}
 ].map(m=>({...m,...Object.fromEntries(hues.map(k=>[k,color(m[k]).clone()])),hemi:[color(m.hemi[0]).clone(),color(m.hemi[1]).clone(),m.hemi[2]]}));
 const mood={hemi:[new T.Color(),new T.Color(),1],moon:[.02,-1,.02]};for(const k of hues)mood[k]=new T.Color();for(const k of lists)mood[k]=[...hours[0][k]];
 let n=0,d=0,b=0;
 const settle=()=>{
  const w=[(1-n)*(1-d),n*(1-d),d],sum=f=>w[0]*f(hours[0])+w[1]*f(hours[1])+w[2]*f(hours[2]),shade=(c,f)=>c.setRGB(sum(m=>f(m).r),sum(m=>f(m).g),sum(m=>f(m).b),T.LinearSRGBColorSpace);
  for(const k of hues)shade(mood[k],m=>m[k]);for(const k of sums)mood[k]=sum(m=>m[k]);for(const k of lists)for(let i=0;i<mood[k].length;i++)mood[k][i]=sum(m=>m[k][i]);for(const i of [0,1])shade(mood.hemi[i],m=>m.hemi[i]);mood.hemi[2]=sum(m=>m.hemi[2]);
  star.root.position.lerpVectors(small,huge,smooth(0,1,n));star.set({size:mix(8,62,n*n),glow:(1-smooth(.03,.4,d))*mix(.95,1.1,n),close:n,burst:b});
  beam.material.color.setScalar(smooth(.35,1,n)*(1-smooth(0,.3,b))*(1-d));beam.visible=beam.material.color.r>.002;stars.material.color.setScalar(mix(.42,1,n)*(1-smooth(0,.8,d)));stars.visible=stars.material.color.r>.002;first.material.color.setScalar(d);first.visible=d>.002;
  turning.rotation.y=mix(1.18,PI-.36,smooth(0,1,n));shards.set(b);
 };settle();
 return {root,blocks,lamps,blots,weather:'ash',span:[3,1,42,36],grounds:[],mood,
  // Banks of mist: in the crater, among the pines and over the edge.
  fumes:(i,r)=>i<7?[31.5+r()*9,-1.9+r()*.7,17.5+r()*11]:i<16?[14+r()*36,-3.5-r()*7,40+r()*9]:i<24?[46+r()*8,-3-r()*6,6+r()*30]:[-4+r()*44,.1+r()*.6,i%2?-4-r()*8:3+r()*8],
  // night 0 is the grey evening, 1 the night of the new moon. After any of these three the
  // colours in mood have changed: view.mood(0) takes them over.
  night(k){n=k;settle()},daybreak(k){d=k;settle()},burst(k){b=k;settle()},
  update(dt,t){material.userData.clock.value=t;alive(t);drift(t);star.update(t);shards.update(t)}};
});
