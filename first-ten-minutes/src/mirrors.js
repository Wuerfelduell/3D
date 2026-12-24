// The cabinet of mirrors at the north gate. In front the show: sand, a striped canopy,
// bent mirrors, Madame Orsolya's corner. Behind the partition what Lucan Mews made of it:
// violet gloom, glass that has seen too much, and a camera as large as a wagon.
// Both floors stay empty where people fight.
import * as T from 'three';
import {PI,TAU,rnd,tint} from './carve.js';
import {Stone,flames} from './crypt-craft.js';
import {iron,brass,gild,wallLamp} from './iron.js';
import {quietLife} from './life.js';
import {beam,timber} from './docks-craft.js';
import {oak,bottle} from './warehouse-craft.js';
import {drape,swag,gold} from './lumen-craft.js';
import {Glass} from './looking-glass.js';
import {Traces,runner,strew} from './floor-craft.js';
import {inStages} from './stages.js';
const {sin,cos,sqrt,abs,max,min}=Math;
const X0=2,X1=28,Z0=2,Z1=24.4,MID=14.25,HIGH=6.6,night=0x24303f,teal=0x35525c,plum=0x4a3160,cream=0xb79c74,red=0x7c2c2a,shade=0x8f62ff;
// The twelve that break, in the order of the wall. x, z, direction, width, height.
const twelve=[[4.3,2.75,.32,1.5,3.5],[6.7,2.5,.12,1.75,4.2],[9.15,2.45,0,1.35,3.3],[20.85,2.45,0,1.35,3.4],[23.3,2.5,-.12,1.75,4.3],[25.7,2.75,-.32,1.5,3.5],
 [27.3,5.9,-PI/2-.12,1.6,3.7],[27.45,8.9,-PI/2,1.9,4.3],[27.3,11.9,-PI/2+.12,1.6,3.6],[2.7,12.3,PI/2+.12,1.5,3.5],[8.7,13.78,PI,1.6,3.6],[21.3,13.78,PI,1.6,3.6]];
export const buildMirrors=inStages(function*(material){
 const root=new T.Group(),blocks=[],lamps=[],life=[],r=rnd(1306),glass=new Glass();
 const back=new Stone(31),front=new Stone(33),tent=new Stone(35),great=new Stone(37),booth=new Stone(39),film=new Stone(41),wax=new Stone(43);
 const block=(...a)=>blocks.push(a),flat=(g,a,b,c,d,col,o)=>g.face(a,b,c,d,col,.05,o);
 // A gilded frame with an arched top, a base with lozenges, and the pane. Faces `turn`.
 function mirror(g,x,z,turn,w,h,kind,seed,i=-1,{base=.62,gay=false,y=0}={}){
  const f=gay?0x9c6c2c:0x6e5330,k=.72,R=w/2,q=.09;
  g.at(x,y,z,turn,()=>{
   g.box(0,base/2,-.02,w+.3,base,.2,gay?0x5b2a22:0x34242e,.15);g.box(0,.05,.02,w+.42,.1,.28,f,k);g.box(0,base,.02,w+.36,.08,.26,f,k);
   const n=max(3,Math.round(w/.3));for(let j=0;j<n;j++){const a=-w/2+(j+.5)*w/n,b=w/n*.46,m=base*.52,v=base*.3;g.face([a,m-v,.086],[a+b,m,.086],[a,m+v,.086],[a-b,m,.086],j%2?(gay?cream:0x6a5478):(gay?red:0x3e2a4a),.12,{to:[0,0,1]})}
   const S=base+h-R;for(const s of [-1,1]){g.turn(s*(R+q*.6),base,.03,[[0,.1],[.08,.1],[.12,.07],[S-base-.1,.065],[S-base-.04,.1],[S-base+.05,.1],[S-base+.07,0]],f,k,7,0,true);g.ball(s*(R+q*.6),S+.13,.03,.075,f,k,7)}
   const arc=Array.from({length:13},(_,j)=>{const a=PI*j/12;return [(R+q*.55)*cos(a),S+(R+q*.55)*sin(a),.03]});g.line(arc,.07,f,k,5);g.line(arc.map(([a,b])=>[a*.93,S+(b-S)*.93,.07]),.024,gild,.85,3);
   // The crest: two scrolls, a shell between them.
   const top=S+R+.1;for(const s of [-1,1]){const c=[];for(let j=0;j<=7;j++){const a=j/7*TAU*.86,b=.2*(1-j/10);c.push([s*(.26+b*cos(a)*1.05),top+.08+b*sin(a),.04])}g.line(c,.034,f,k,4);g.rod([s*.36,top-.02,.04],[s*R*.78,S+R*.72,.05],.035,f,k,5,.02)}
   for(let j=0;j<5;j++){const a=(j-2)*.36;g.rod([.05*sin(a),top+.04,.05],[.21*sin(a),top+.1+.24*cos(a),.05],.034,j%2?f:gild,k,5,.014)}g.ball(0,top+.05,.08,.06,gild,.85,7);
   g.box(0,base+(h-.3)/2,-.05,w+.02,h-.3,.05,0x17131a,.05);
  });
  const [s,c]=[sin(turn),cos(turn)];glass.panel(x+s*.045,y+base+.03,z+c*.045,turn,w,h-.03,kind,seed,i);
  if(i>=0)glass.splinters(x+s*.1,y,z+c*.1,turn,w,h+base,i,r);
 }
 yield;
 // --- North: behind the show ---
 // Walls that are nothing but arches behind arches, with iron piers in front of them.
 glass.panel(15,0,Z0+.02,0,X1-X0,HIGH,2,1.3,-1,false);glass.panel(X0+.02,0,(Z0+MID)/2,PI/2,MID-Z0,HIGH,2,4.1,-1,false);glass.panel(X1-.02,0,(Z0+MID)/2,-PI/2,MID-Z0,HIGH,2,7.7,-1,false);
 const pier=(x,z,turn,s=1)=>back.at(x,0,z,turn,()=>{back.turn(0,0,0,[[0,.24],[.3,.24],[.36,.17],[.9,.15],[.96,.19],[1.04,.19],[1.1,.115],[4.5,.1],[4.6,.18],[4.72,.2],[4.8,.12],[HIGH,.12]],iron,.62,8,0,true);
  // Brackets that carry the roof.
  for(const q of [-1,1]){const c=[];for(let j=0;j<=6;j++){const a=PI/2*j/6;c.push([q*(1.5-1.5*cos(a)),4.75+1.75*sin(a)*.95,0])}back.line(c,.055,iron,.6,5);back.ring(q*.55,5.75,0,.3,.03,iron,.6,12)}});
 for(const x of [2.35,5.55,11.4,18.6,24.45,27.65])pier(x,2.28,0);for(const x of [2.3,27.7])for(const z of [7.35,10.45])pier(x,z,PI/2);
 // The roof over it: dark cloth between iron ribs.
 back.sheet(18,10,(u,v)=>[X0+(X1-X0)*u,HIGH+.7*sin(PI*v)-.12*abs(sin(u*9*PI)),Z0+(MID-Z0)*v],0x7a68b8,.04,{ao:(u,v)=>.4+.5*abs(sin(u*9*PI))});
 for(let i=0;i<=6;i++){const x=X0+(X1-X0)*i/6;back.line(Array.from({length:8},(_,j)=>[x,HIGH+.62*sin(PI*j/7)-.05,Z0+(MID-Z0)*j/7]),.06,iron,.6,5)}
 twelve.forEach(([x,z,a,w,h],i)=>{mirror(back,x,z,a,w,h,1,i*1.37+.6,i);const s=abs(sin(a))>.7;s?block(x-.35,z-w/2-.25,x+.35,z+w/2+.25,4):block(x-w/2-.25,z-.35,x+w/2+.25,z+.35,4)});
 block(1,Z0-1,X1+1,Z0+.75,7);block(X0-1,1,X0+.32,Z1+1,7);block(X1-.32,1,X1+1,Z1+1,7);
 // The one the clue thread hangs at the west wall stands at z 9.2.
 block(1.9,8.3,2.75,10.1,4);
 yield;
 // --- The great camera: a frame of brass, an iris that never quite closes, bellows as long as a wagon ---
 great.at(15,0,0,0,()=>{
  const g=great,y0=1.12,y1=4.12,W=1.62,z=4.05,wood=0x4a3026;
  for(const s of [-1,1]){beam(g,[s*1.5,.2,2.3],[s*1.5,.2,4.35],.28,.32,timber);for(const q of [2.55,4.05]){g.box(s*1.5,.6,q,.26,.95,.26,wood,-2);g.box(s*1.5,.36,q,.34,.1,.34,brass,.7)}
   g.line([[s*1.5,.42,2.7],[s*1.5,.8,3.3],[s*1.5,.42,3.9]],.06,wood,0,5);g.box(s*1.05,y0-.03,3.2,.16,.1,2.3,brass,.75)}
  g.box(0,.98,3.2,3.7,.16,2.5,wood,-2);g.box(0,.98,4.47,3.76,.2,.06,brass,.7);for(let i=-4;i<=4;i++)g.ball(i*.42,.98,4.51,.03,gild,.8,6);
  // Front standard with its four brass corners.
  for(const s of [-1,1]){g.box(s*(W-.14),(y0+y1)/2,z,.34,y1-y0,.3,oak,-2);g.box(0,s>0?y1-.15:y0+.15,z,W*2-.1,.34,.3,oak,-2);for(const q of [y0+.17,y1-.17]){g.box(s*(W-.16),q,z+.1,.46,.46,.2,brass,.75);for(const [a,b] of [[-.14,-.14],[.14,-.14],[-.14,.14],[.14,.14]])g.ball(s*(W-.16)+a,q+b,z+.21,.032,gild,.85,6)}
   for(let i=1;i<6;i++){g.ball(s*(W-.14),y0+.25+(y1-y0-.5)*i/6,z+.16,.028,brass,.8,6)}}
  g.ring(0,(y0+y1)/2,z+.14,1.12,.1,brass,.8,30);g.ring(0,(y0+y1)/2,z+.2,1.02,.045,gild,.85,30);
  for(const [a,b,c,d] of [[-W,y0,W,y0+.7],[-W,y1-.7,W,y1],[-W,y0,-W+.7,y1],[W-.7,y0,W,y1]])g.face([a,b,z+.02],[c,b,z+.02],[c,d,z+.02],[a,d,z+.02],0x2c2029,.2,{to:[0,0,1]});
  // Bellows: folds that get wider towards the back.
  const n=9;for(let i=0;i<n;i++){const a=i/n,b=(i+.5)/n,c=(i+1)/n,Z=t=>z-.15-1.75*t,q=(t,out)=>1.22+.42*t+out,cy=(y0+y1)/2+.05;for(const [t0,o0,t1,o1,k] of [[a,0,b,.13,1],[b,.13,c,0,.55]]){const A=q(t0,o0),B=q(t1,o1),up=0x3d2c4c;
    for(const s of [-1,1])g.face([s*A,cy-A,Z(t0)],[s*A,cy+A,Z(t0)],[s*B,cy+B,Z(t1)],[s*B,cy-B,Z(t1)],tint(up,k),.25,{to:[s,0,0]});g.face([-A,cy+A,Z(t0)],[A,cy+A,Z(t0)],[B,cy+B,Z(t1)],[-B,cy+B,Z(t1)],tint(up,k*1.15),.25,{to:[0,1,0]})}}
  for(const [q,h] of [[2.35,.28],[2.1,.36]]){const B=1.86;g.box(0,(y0+y1)/2+B-.05,q,B*2+.1,h,.16,wood,-2);for(const s of [-1,1])g.box(s*B,(y0+y1)/2,q,.18,B*2,.16,wood,-2)}
  // Rails, a hand wheel, a rack with cogs.
  for(const s of [-1,1]){g.rod([s*1.86,1.1,4.1],[s*1.86,3.0,4.1],.055,brass,.8,8);g.ball(s*1.86,3.08,4.1,.09,gild,.85,8);g.rod([s*1.4,2.62,4.1],[s*1.86,2.62,4.1],.05,brass,.8,6)}
  g.at(1.98,1.72,4.12,0,()=>{g.ring(0,0,.1,.36,.045,brass,.8,18);for(let i=0;i<6;i++){const a=i*PI/3;g.rod([0,0,.1],[.35*cos(a),.35*sin(a),.1],.024,brass,.8,5)}g.ball(0,0,.13,.08,gild,.85,8);g.rod([.3,.12,.1],[.3,.12,.26],.03,oak,.2,6)});
  g.cog(-1.98,1.72,4.14,.26,14,brass);g.cog(-1.98,2.16,4.12,.17,10,0x8a6450);
 });
 glass.panel(15,1.6,4.2,0,2.04,2.04,4,0,-1,false);
 block(13,1.5,17,4.6,3.4,'kabinett6');
 yield;
 // --- Boards with the twelve cut out of black paper ---
 const cut=(g,x,y,z,s,k)=>{const c=0x140d1c;g.ball(x,y+.2*s,z,.07*s,c,0,8,.085*s,.006);g.sheet(6,4,(u,v)=>{const w=(.17-.1*v+.05*sin(v*PI))*s;return [x+(u*2-1)*w,y-.2*s+.36*s*v,z+.004]},c,0);if(k%2){g.face([x-.13*s,y+.25*s,z+.006],[x+.13*s,y+.25*s,z+.006],[x+.13*s,y+.27*s,z+.006],[x-.13*s,y+.27*s,z+.006],c,0,{to:[0,0,1]});g.face([x-.07*s,y+.26*s,z+.006],[x+.07*s,y+.26*s,z+.006],[x+.065*s,y+.4*s,z+.006],[x-.065*s,y+.4*s,z+.006],c,0,{to:[0,0,1]})}else for(const q of [-1,1])g.ball(x+q*.07*s,y+.17*s,z,.05*s,c,0,6,.07*s,.006)};
 for(const s of [-1,1])back.at(15+s*3.05,0,3.05,-s*.16,()=>{
  for(let i=0;i<5;i++)back.box((i-2)*.31,2.0,0,.3,1.95,.05,tint(0x4c3527,.8+back.r()*.4),-2);for(const q of [1.2,2.8])back.box(0,q,.035,1.6,.1,.05,0x3a281f,-2);for(const q of [-1,1])back.box(q*.7,.55,0,.1,1.1,.1,0x3a281f,-2);
  [[-.42,2.45,.05],[.3,2.36,-.06],[-.24,1.68,-.04],[.46,1.6,.07]].forEach(([x,y,a],i)=>back.rotate(x,y,.04,0,0,a,()=>{back.face([-.27,-.36,0],[.27,-.36,0],[.27,.36,0],[-.27,.36,0],0x9c8b66,.04,{to:[0,0,1],ao:[.75,.85,1,.9]});cut(back,0,-.03,.006,.95,i+(s>0?1:0));back.ball(0,.32,.012,.018,brass,.8,6)}))});
 block(11.1,2.4,12.9,3.4,3);block(17.1,2.4,18.9,3.4,3);
 // Two small tables with what he needs: bottles, candles, a violet cloth.
 for(const s of [-1,1]){const x=15+s*3.1,z=4.05;great.box(x,.72,z,1.15,.05,.55,oak,-2);for(const a of [-1,1])for(const b of [-1,1])great.box(x+a*.5,.36,z+b*.2,.055,.72,.055,oak,-2);
  great.sheet(12,3,(u,v)=>[x-.6+1.2*u,.75-.36*(1-v)*(1+.25*sin(u*19)),z+.29+.025*sin(u*24)*(1-v)],0x5a2f6a,.08,{ao:(u,v)=>.6+.4*sin(u*24)});great.face([x-.6,.75,z-.28],[x+.6,.75,z-.28],[x+.6,.75,z+.29],[x-.6,.75,z+.29],0x5a2f6a,.08,{to:[0,1,0]});
  for(let i=0;i<4;i++)bottle(great,x-.42+i*.2,.755,z-.1+.12*(i%2),.62+.2*great.r(),[0x3f8078,0x7a5a8c,0x8a6a3c,0x54707c][(i+(s>0?2:0))%4]);wax.cluster(x+.34*s,.755,z+.06,4,.11,{tall:.24});lamps.push([x+.3*s,1.12,z+.3,1.7]);block(x-.6,z-.3,x+.6,z+.32,.9)}
 yield;
 // --- Strips of film, wound over the roof and down to the floor ---
 const strip=(pts,w=.34)=>{const c=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),n=Math.round(c.getLength()*5),at=(u,v)=>{const p=c.getPointAt(min(1,max(0,u))),t=c.getTangentAt(min(1,max(0,u)));const a=2.2*sin(u*7+pts[0][0]),q=(v-.5)*w,l=Math.hypot(t.x,t.z)||1;return [p.x+(cos(a)*-t.z/l)*q,p.y+sin(a)*q*.9,p.z+(cos(a)*t.x/l)*q]};
  const ink=(u,v)=>{const f=u*n/2%1;return v<.14||v>.86?0x0c0a10:f<.12?0x0c0a10:[0x4c3a66,0x39304e,0x5a4a70][Math.floor(u*n/2)%3]};
  for(const flip of [false,true])film.sheet(n*2,4,at,ink,.55,{flip,ao:(u,v)=>.6+.5*abs(sin(u*9))})};
 strip([[12.6,6.6,3.4],[12.4,5.2,3.9],[13.2,4.6,4.3],[12.1,3.6,4.2],[11.2,4.4,3.6],[10.4,6.6,3.2]]);strip([[17.2,6.6,3.3],[17.6,5.3,3.9],[16.9,4.5,4.4],[18.1,3.4,4.3],[18.9,2.0,4.4],[19.7,.35,4.3],[20.6,.05,4.6],[21.3,.24,4.2]]);
 strip([[13.6,6.7,2.8],[14.2,5.4,3.3],[15.2,5.0,3.6],[16.0,5.6,3.2],[16.6,6.8,2.6]]);strip([[7.6,6.8,3.0],[8.0,5.7,3.6],[8.9,5.9,3.4],[9.4,6.8,2.8]]);strip([[21.4,6.8,3.1],[22,5.9,3.7],[22.9,5.6,3.5],[23.2,6.8,2.8]]);
 yield;
 // --- The partition: two short walls of boards, lamps at their ends, an arch over the way through ---
 for(const s of [-1,1]){const a=s<0?X0:18.4,b=s<0?11.6:X1,m=(a+b)/2;
  front.box(m,2.3,MID,b-a,4.6,.24,s<0?0x2f4650:0x2f4650,.06);front.box(m,4.62,MID,b-a+.1,.16,.4,gold,.6);
  front.box(m,.5,MID+.14,b-a,1,.06,0x5b2a22,.12);front.box(m,1.03,MID+.16,b-a,.08,.1,gold,.6);const n=Math.round((b-a)/.62);for(let i=0;i<n;i++){const x=a+(i+.5)*(b-a)/n;front.face([x-.27,.5,MID+.18],[x,.12,MID+.18],[x+.27,.5,MID+.18],[x,.9,MID+.18],i%2?cream:0x8a3a30,.12,{to:[0,0,1]})}
  back.box(m,.55,MID-.15,b-a,1.1,.06,0x352a45,.1);for(let i=0;i<=8;i++)back.box(a+(b-a)*i/8,2.3,MID-.15,.1,4.6,.08,0x2a2038,.2);
  const x=s<0?11.6:18.4;for(const g of [front])g.turn(x,0,MID,[[0,.3],[.14,.3],[.2,.22],[.7,.2],[.78,.27],[.9,.27],[.98,.16],[2.7,.14],[2.78,.21],[2.92,.21],[3.0,.14],[4.7,.13],[4.8,.24],[4.94,.26],[5,.1],[5.12,.16],[5.3,.08],[5.42,0]],0x33465a,.6,12,0,true);
  wallLamp(front,lamps,x+s*-.0,3.35,MID+.12,0);wallLamp(back,lamps,x,3.35,MID-.12,PI);block(a-.1,MID-.32,b+.1,MID+.36,4.7);block(x-.32,MID-.34,x+.32,MID+.34,5)}
 front.line(Array.from({length:19},(_,j)=>{const a=PI*j/18;return [15+3.4*cos(a),4.7+1.5*sin(a),MID]}),.12,0x33465a,.6,7);front.line(Array.from({length:19},(_,j)=>{const a=PI*j/18;return [15+3.15*cos(a),4.7+1.3*sin(a),MID+.05]}),.05,gild,.8,5);front.rod([11.6,4.7,MID],[18.4,4.7,MID],.09,0x33465a,.6,7);
 // An eye of brass looks back at the visitors.
 front.at(15,5.35,MID+.06,0,()=>{for(const s of [-1,1])front.line(Array.from({length:13},(_,j)=>{const u=j/12*2-1;return [u*1.05,s*.42*(1-abs(u)**1.8),0]}),.05,gild,.8,5);front.ball(0,0,0,.27,brass,.75,12,.27,.1);front.ball(0,0,.08,.12,0x10151c,.9,10,.12,.06);for(let i=0;i<9;i++){const a=(i-4)*.26;front.rod([.95*sin(a)*.8,.42*cos(a)+.05,0],[1.25*sin(a)*.95,.42*cos(a)+.05+.2*cos(a),0],.026,gild,.8,4,.01)}});
 yield;
 // --- South: the show ---
 glass.panel(X0+.02,0,(MID+Z1)/2,PI/2,Z1-MID,5.2,0,2.1,-1,false);glass.panel(X1-.02,0,(MID+Z1)/2,-PI/2,Z1-MID,5.2,0,5.3,-1,false);glass.panel(15,0,Z1-.02,PI,X1-X0,5.2,0,3.7,-1,false);
 for(const [x,z,a,w,h,k] of [[5.9,Z1-.42,PI,1.7,3.1,1],[9.1,Z1-.42,PI,1.5,2.8,2],[20.4,Z1-.42,PI,1.5,2.8,3],[23.4,Z1-.42,PI,1.8,3.2,4],[26.2,Z1-.6,PI+.3,1.35,2.7,5],[X1-.5,16.4,-PI/2,1.6,2.9,6],[X1-.5,19,-PI/2,1.9,3.3,7],[X1-.5,21.6,-PI/2,1.6,2.9,8],[20.6,MID+.52,0,1.6,2.9,9],[23.4,MID+.52,0,1.8,3.2,10],[26.2,MID+.52,0,1.5,2.8,11],[9.6,MID+.52,0,1.6,2.9,12],[6.9,MID+.52,0,1.5,2.8,13]]){
  mirror(front,x,z,a,w,h,0,k*.83,-1,{gay:true,base:.8});abs(sin(a))>.7?block(x-.4,z-w/2-.3,x+.4,z+w/2+.3,4):block(x-w/2-.3,z-.4,x+w/2+.3,z+.4,4)}
 block(1,Z1-.3,X1+1,Z1+2,7);
 // The canopy: gores of red and cream from the ridge down to the walls, with a scalloped edge.
 const top=[15,7.3,19.2],N=40,edge=i=>{const a=i/N*TAU,s=sin(a),c=cos(a),k=1/max(abs(s)/13,abs(c)/5.15);return [15+s*k,4.85,19.3+c*k]};
 for(let i=0;i<N;i++){const A=edge(i),B=edge(i+1);tent.sheet(3,6,(u,v)=>{const p=[A[0]+(B[0]-A[0])*u,0,A[2]+(B[2]-A[2])*u],q=v**1.0;return [p[0]+(top[0]-p[0])*q,4.85+(top[1]-4.85)*v**1.55-.12*sin(PI*u)*(1-v),p[2]+(top[2]-p[2])*q]},i%2?red:cream,.05,{flip:true,ao:(u,v)=>.62+.38*sin(PI*u)});
  // Its hem hangs inwards along the walls.
  const y=4.9,n=[top[0]-A[0],top[2]-A[2]],l=Math.hypot(...n),o=.35;tent.sheet(4,2,(u,v)=>[A[0]+(B[0]-A[0])*u+n[0]/l*o,y-.55*(1-v)*(.55+.45*sin(PI*u)),A[2]+(B[2]-A[2])*u+n[1]/l*o],i%2?tint(red,1.1):tint(cream,1.05),.06,{ao:(u,v)=>.6+.4*v});
  tent.sheet(4,1,(u,v)=>[A[0]+(B[0]-A[0])*u+n[0]/l*(o+.01),y-.55*(.55+.45*sin(PI*u))-.12*(1-v),A[2]+(B[2]-A[2])*u+n[1]/l*(o+.01)],gold,.5,{ao:(u,v)=>.6+.4*v})}
 // Two masts and strings of small lamps between them.
 for(const x of [9.6,20.4]){front.turn(x,0,19.4,[[0,.02],[.01,.02]],iron,0,4);}
 const bulbs=(a,b,sag,n)=>{let p=null;for(let i=0;i<=n;i++){const u=i/n,q=[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u-sag*4*u*(1-u),a[2]+(b[2]-a[2])*u];if(p)front.rod(p,q,.01,0x2a2018,0,3);if(i&&i<n){front.post(q[0],q[1]-.09,q[2],.018,.06,brass,.7,5);front.ball(q[0],q[1]-.13,q[2],.04,[0xffc471,0xff9b52,0xffd9a0][i%3],3.4,6,.05)}p=q}};
 bulbs([11.6,4.6,MID+.2],[2.6,4.4,21],.6,12);bulbs([18.4,4.6,MID+.2],[27.4,4.4,21],.6,12);bulbs([11.6,4.9,MID+.3],[13.6,4.3,24],.55,11);bulbs([18.4,4.9,MID+.3],[16.4,4.3,24],.55,11);
 for(const [x,z] of [[7.2,17.5],[22.8,17.5],[12.7,19.5],[17.3,19.5]])lamps.push([x,3.7,z,2.1]);
 for(const x of [7.5,11.9,18.1,21.9])wallLamp(front,lamps,x,3.1,Z1-.42,PI);for(const z of [17.7,20.3])wallLamp(front,lamps,X1-.42,3.1,z,-PI/2);
 // The way out: a blue curtain in a gilded frame.
 front.at(15,0,Z1-.3,PI,()=>{for(const s of [-1,1]){front.turn(s*1.0,0,.05,[[0,.16],[.2,.16],[.26,.1],[2.5,.09],[2.6,.17],[2.75,.17]],gold,.65,9,0,true);drape(front,s<0?-.9:.16,s<0?-.16:.9,.03,2.55,.02,{c:0x2b4a78,folds:3,tie:1.1,lean:s,seed:4+s})}front.box(0,2.7,.02,2.3,.3,.2,0x5b2a22,.2);front.box(0,2.88,.04,2.44,.07,.28,gild,.8);front.box(0,2.52,.04,2.4,.06,.26,gild,.8);front.face([-.82,0,-.1],[.82,0,-.1],[.82,2.5,-.1],[-.82,2.5,-.1],0x0b1220,.1,{to:[0,0,1]});
  for(let i=0;i<7;i++)front.ball((i-3)*.3,2.7,.13,.05,0xffc471,3,6)});
 // Ticket booth, closed for the night.
 booth.at(12.1,0,Z1-.95,PI,()=>{const g=booth;g.box(0,.55,0,1.25,1.1,.95,0x6b2c26,.12);g.box(0,1.12,0,1.4,.07,1.1,gild,.7);for(const s of [-1,1])for(const q of [-1,1])g.turn(s*.58,1.15,q*.42,[[0,.05],[1.15,.04],[1.2,.07]],gold,.65,7);g.box(0,2.38,0,1.45,.12,1.15,0x6b2c26,.12);g.turn(0,2.44,0,[[0,.78],[.12,.7],[.38,.3],[.6,.08],[.72,.1],[.8,0]],cream,.1,12);for(let i=0;i<5;i++){const x=(i-2)*.24;g.face([x-.1,.2,.482],[x,.05,.482],[x+.1,.2,.482],[x,.98,.482],i%2?cream:gold,.2,{to:[0,0,1]})}
  drape(g,-.56,.56,1.18,2.32,.36,{c:0x2b4a78,folds:5,seed:9});g.box(.38,1.2,.4,.2,.1,.14,0x9c8b66,.05);g.turn(-.36,1.155,.44,[[0,.07],[.02,.075],[.03,.03],[.09,.06],[.1,0]],brass,.8,9,0,true)});block(11.3,Z1-1.55,12.95,Z1,2.6);
 yield;
 // --- Madame Orsolya's corner: violet cloth, strings of beads, a table with cards ---
 const bead=(x,z0,z1,n)=>{for(let i=0;i<n;i++){const z=z0+(z1-z0)*(i+.5)/n,l=2.75-.5*sin(PI*(i+.5)/n)*(i%2?.8:1)-.2*booth.r(),m=11;for(let j=0;j<m;j++){const y=3.02-l*j/m;booth.ball(x+.012*sin(j+i),y,z,.026,[0xb98646,0x8a3d78,0x3f8a86,0xc9b37a][(i*3+j)%4],.75,5,.034)}}};
 booth.at(X0+.55,0,19.6,PI/2,()=>{drape(booth,-2.05,2.05,.03,3.1,0,{c:0x54307a,folds:11,deep:.13,seed:3});swag(booth,-2.05,0,3.15,.18,.5,{c:0x6d3a8c});swag(booth,0,2.05,3.15,.18,.5,{c:0x6d3a8c})});
 for(const [z,s] of [[17.55,1],[21.65,-1]]){booth.box(3.75,3.1,z,2.5,.09,.09,gold,.65);booth.turn(4.98,0,z,[[0,.11],[.1,.11],[.15,.055],[3.05,.05],[3.12,.1],[3.22,.07],[3.32,0]],gold,.65,8,0,true);booth.at(3.75,0,z,0,()=>{for(let i=0;i<13;i++){const x=-1.15+2.3*i/12,l=1.5+1.1*abs(i/12*2-1)**1.4,m=Math.round(l/.24);for(let j=0;j<m;j++)booth.ball(x,3.02-l*j/m,.01*sin(j*2+i),.026,[0xb98646,0x8a3d78,0x3f8a86,0xc9b37a][(i*3+j)%4],.75,5,.036)}});block(4.85,z-.12,5.1,z+.12,3.2);block(X0,z-.12,4.9,z+.12,3.2)}
 booth.rod([4.98,3.12,17.55],[4.98,3.12,21.65],.045,gold,.65,7);
 booth.at(4.1,0,18.55,.1,()=>{const g=booth;g.sheet(24,4,(u,v)=>{const a=u*TAU,q=.56+(1-v)*.1+.035*sin(a*9)*(1-v);return [q*cos(a),.76*v,q*sin(a)]},0x6b2f58,.1,{flip:true,ao:(u,v)=>.6+.3*sin(u*TAU*9)+.1*v});g.turn(0,.74,0,[[0,0],[.0,.57],[.02,.57],[.03,0]].map(([a,b])=>[a,b]),0x7a3a66,.12,20,0,true);
  for(let i=0;i<5;i++)g.rotate(-.24+i*.12,.785,.26+.04*sin(i*2),-PI/2,0,(i-2)*-.16,()=>{g.box(0,0,0,.085,.14,.004,i===2?0x2a3b52:0xc9b992,.1);g.box(0,0,.004,.05,.1,.002,[0x8a3d2a,0x3f6a66,0xb9c4c8,0x6d3a8c,0xb98646][i],.3)});
  g.turn(0,.775,-.06,[[0,.11],[.03,.12],[.05,.07],[.08,.08]],brass,.8,12,0,true);g.ball(0,.97,-.06,.13,0x8fa8c8,1.6,16)});
 wax.cluster(3.55,.775,18.72,3,.08,{tall:.2});wax.cluster(3.0,0,20.9,6,.22,{tall:.34});wax.cluster(3.1,0,18.1,4,.16,{tall:.28});lamps.push([3.6,1.2,18.75,2],[3.15,.6,20.85,2.2]);block(3.5,17.95,4.7,19.15,.85);
 // Straw bales and a bucket keep the corners from looking swept.
 for(const [x,z,a] of [[26.6,22.9,.2]])front.at(x,0,z,a,()=>{});
 // The way in: a runner from the door to the passage. Beside it the sand shows where
 // the visitors went, and what they dropped.
 runner(tent,15,14.7,23.4,2.3,{field:0x8a2420,dark:0x3a141c,edge:0xc09a4a,mark:0xd9c090});
 const sand=new Traces(37),tone=0x2a160c;
 for(const [pts,k] of [[[[15.4,22.4],[18.6,21.4],[21.6,20.2],[24.8,19.2],[25.8,17.2]],.34],[[[14.6,22],[11,20.6],[8,19.6],[6.2,19.4]],.36],[[[14.2,17.6],[11,16.6],[8.4,15.9],[6.4,15.8]],.3],[[[15.8,17.2],[19.4,16.4],[23.2,15.9],[25.8,16]],.3]])sand.way(pts,.6,k,tone);
 const step=(x,z,a,s)=>{const c=cos(a),q=sin(a);sand.stain(x+s*.1*c,z-s*.1*q,.05,.13,a,.5,tone);sand.stain(x+s*.1*c-.17*q,z-s*.1*q-.17*c,.036,.045,a,.5,tone)};
 for(const [x0,z0,x1,z1] of [[15.9,22.6,24.6,18.6],[13.8,21.4,6.8,18.9],[17,16.2,22.6,16.7],[12.9,17.2,7.4,17.9],[24.8,21.8,18.4,22.6]]){const l=Math.hypot(x1-x0,z1-z0),a=Math.atan2(x1-x0,z1-z0),n=Math.round(l/.62);for(let i=0;i<n;i++)step(x0+(x1-x0)*i/n+.1*sin(i*3),z0+(z1-z0)*i/n,a+.12*sin(i*5),i%2?1:-1)}
 const aside=r=>{const x=3.4+r()*23.4,z=14.8+r()*8.2;return abs(x-15)<1.25||r()>.35+.65*min(1,abs(z-18.6)/3.6)?null:[x,z]};
 strew(tent,420,aside,{w:.045,l:.045,colours:[red,cream,gold,0x3f8a86,0x6d3a8c],seed:3});strew(tent,260,r=>[3+r()*24,r()<.5?14.6+r()*1.6:21.6+r()*1.9],{w:.016,l:.2,colours:[0xc0a05a,0xa88848,0xd2b876],seed:6});strew(tent,30,aside,{w:.09,l:.16,colours:[0xc9b992,0xb5584a],seed:9});
 // Shadows without owners lie on the violet side.
 for(const [x,z] of [[7,4],[23,4],[4,8],[26,10],[15,12.6]])life.push([0,x,.02,z,1.9,.26,0x3a2c66]);life.push([1,10.5,4.2,20.5,.03],[1,20,4.2,19,.03]);
 for(const [x,y,z,e] of [[4.6,1.5,4.4,3.2],[9.2,1.6,4.2,2.6],[20.8,1.6,4.2,2.6],[25.4,1.5,4.4,3.2],[26,1.6,8.9,3],[4.2,1.6,11.4,2.6],[4,1.6,6.2,2.4],[15,2.6,5.6,3.6]])lamps.push([x,y,z,e,shade]);
 yield;
 // --- Light, meshes ---
 const violetish={tone:[.62,.42,1.2]},warm=lamps.filter(l=>l[2]>MID-.5),cool=lamps.filter(l=>l[2]<MID+.2);
 for(const g of [back,great,film])g.bathe([...cool,[15,4.5,9,5,shade],[6,4.5,8,3,shade],[24,4.5,8,3,shade]],{gain:1.15,cold:1,floor:1.05,...violetish});
 for(const g of [front,tent,booth])g.bathe([...warm,[15,3,19,6],[7,2.6,19,3],[23,2.6,19,3]],{gain:1.15,cold:.7,floor:1,...violetish});
 const put=(g,shadow,name,plain=true)=>{const o=g.make(material,root,shadow);if(!o)return;o.name=name;if(!plain)o.layers.set(1);return o};
 put(back,false,'Behind the show');put(front,false,'The show');put(tent,false,'Canopy',false);sand.make(root,'Footprints');put(great,true,'The great camera');put(booth,true,'Orsolya and tickets',false);put(film,false,'Film',false);put(wax,false,'Candles',false);
 const {u}=glass.make(root,twelve.length),flicker=flames(root,wax.flames),alive=quietLife(root,life,material.userData.noise),goal=new Float32Array(twelve.length);let all=0;
 return {root,room:true,blocks,lamps,span:[X0,Z0,X1,Z1],grounds:[['stone',[[X0-1,Z0-1,X1+1,MID]]],['sand',[[X0-1,MID,X1+1,Z1+1.6]]]],
  mood:{fog:0x2a2145,low:0x3b2d5e,east:0x4a3a66,density:.017,air:[.5,.2,.2,.3],sun:0xb7a2e8,sunlight:1.5,hemi:[0x9a90c8,0x5a4638,2.1],env:.4,lamps:2.1,up:0,lamp:1.15,exposure:1.36,from:[11,26,27]},
  mirrors:twelve.map(([x,z,a])=>({x:x+sin(a)*.9,z:z+cos(a)*.9})),
  // glass: how near the shadows come. smash: one of the twelve breaks. wreck: all of them. pour: the silver runs back.
  glass(k){u.stir.value=k;u.iris.value=.2+.75*k},smash(i){goal[i]=1},pour(k){u.pour.value=k},wreck(k){all=k;if(!k)goal.fill(0),u.broken.value.fill(0),u.all.value=0},
  update(dt,t){material.userData.clock.value=t;flicker(t);alive(t);u.time.value=t;const b=u.broken.value;for(let i=0;i<b.length;i++)b[i]+=(max(goal[i],all)-b[i])*(1-Math.exp(-dt*7));u.all.value+=(all-u.all.value)*(1-Math.exp(-dt*5))}};
});
