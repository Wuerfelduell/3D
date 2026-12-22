// Buildings and furniture of the square at the north gate: the front of the
// Lumen, the clock tower, the old gate and what stands on the cobbles.
import {PI,TAU,tint} from './carve.js';
import {iron,brass,gild,granite} from './iron.js';
import {COURSE} from './crypt-craft.js';
import {beam,boards,bolt,gate,archWindow,hookAt,slack,timber,wet,rust,slate,ashlar} from './docks-craft.js';
import {dial,hoop,wheel} from './clock-craft.js';
const {sin,cos,sqrt,abs,max,min,floor,round,hypot}=Math;
const STROKES={L:[[0,1],[0,0],[.62,0]],U:[[0,1],[0,.22],[.12,.04],[.35,0],[.58,.04],[.7,.22],[.7,1]],M:[[0,0],[0,1],[.42,.36],[.84,1],[.84,0]],E:[[.62,1],[0,1],[0,.52],[.5,.52],[0,.52],[0,0],[.62,0]],N:[[0,0],[0,1],[.7,0],[.7,1]]};
// Letters of small gas globes on iron strokes. Faces +z, x is the left edge.
export function letters(g,text,x,y,z,h,{step=.95,down=false,bulbs=.16}={}){
 let u=x,v=y;for(const c of text){const p=STROKES[c],w=max(...p.map(q=>q[0]));const X=down?x-w*h/2:u;
  for(let i=1;i<p.length;i++){const [a,b]=p[i-1],[c2,d]=p[i],A=[X+a*h,v+b*h,z],B=[X+c2*h,v+d*h,z],l=hypot(B[0]-A[0],B[1]-A[1]),n=max(1,round(l/(h*bulbs)));g.rod(A,B,h*.07,gild,.8,5);for(let k=0;k<n;k++)g.ball(A[0]+(B[0]-A[0])*k/n,A[1]+(B[1]-A[1])*k/n,z+h*.08,h*.05,0xffc277,3.0,5)}
  if(down)v-=h*1.32;else u+=(w+.3)*h}
}
// Engaged column with fluting, facing +z.
export function pillar(g,x,z,y,h,r,c){
 g.box(x,y+.16,z,r*2.7,.32,r*2.7,tint(c,.85));g.turn(x,y+.32,z,[[0,r*1.25,r*1.25,.7],[.07,r*1.28],[.12,r*1.1],[.2,r*1.16],[.26,r]],c,.1,14,0,true);
 const n=14,i0=h-.95;for(let i=0;i<n;i++){const a=i*TAU/n,b=(i+1)*TAU/n,m=(a+b)/2,q=r*.94;g.face([x+r*sin(a),y+.58,z+r*cos(a)],[x+r*sin(b),y+.58,z+r*cos(b)],[x+r*.88*sin(b),y+i0,z+r*.88*cos(b)],[x+r*.88*sin(a),y+i0,z+r*.88*cos(a)],tint(c,i%2?.72:1.05),.1,{to:[sin(m),0,cos(m)],ao:[.75,.75,1,1]})}
 g.turn(x,y+i0,z,[[0,r*.9],[.04,r],[.08,r*.92],[.34,r*1.3],[.42,r*1.45]],tint(c,1.08),.12,14,0,true);for(let i=0;i<8;i++)g.at(x,0,z,i*PI/4,()=>g.leaf(0,y+i0+.24,r*.98,.3,.1,tint(c,1.15)));g.box(x,y+h-.09,z,r*2.9,.18,r*2.9,c);
}
// Front of the theatre, 14 m wide, facing +z. m is mirrored in the wet ground, t is not.
export function lumen(m,t,lamps,place){
 const c=0x8d7f70,red=0x6a3a36,W=7,H=10.6;
 m.wall(-W,W,()=>H,0x7c5a50,{hole:{x:0,w:1.35,y:1.75},seed:4});for(const s of [-1,1])m.face([s*W,0,0],[s*W,0,-11],[s*W,H,-11],[s*W,H,0],0x5b4844,-1,{to:[s,0,0],uv:[[0,0],[10,0],[10,10],[0,10]]});
 m.face([-W,H,.2],[W,H,.2],[W,H+1.5,-6],[-W,H+1.5,-6],slate,.1,{to:[0,1,.3]});
 // Dressed ground floor: blocks between the columns, then an architrave.
 for(let j=0;j<8;j++)for(let i=0;i<14;i++){const x=-W+.5+i+(j%2?.0:0);if(abs(x)<1.9)continue;t.block(x,.3+j*.52,.05,.98,.5,.2,tint(c,.55+t.r()*.32))}
 for(const x of [-6.4,-4.3,-2.15,2.15,4.3,6.4])pillar(m,x,.38,0,4.35,.27,c);
 m.box(0,4.5,.35,2*W+.3,.34,.9,c,.08);t.box(0,4.72,.42,2*W+.5,.1,1.1,tint(c,1.15),.1);for(let i=0;i<46;i++)t.box(-W+.1+i*.306,4.33,.72,.14,.12,.18,tint(c,.9));
 // Doors under the canopy: one to go in, two that stay shut, with panes of warm light.
 gate(t,0,1.35,1.75,{c:0x6b2f2a});t.arch(0,1.75,.12,1.35,1.35,.3,.3,13,c,{key:.1});
 for(const s of [-1,1]){t.box(s*.62,1.62,-.24,.62,1.1,.03,0xffb45c,1.5);for(const u of [-.31,0,.31])t.box(s*.62+u,1.62,-.215,.035,1.1,.03,brass,.7);for(const v of [1.07,1.62,2.17])t.box(s*.62,v,-.215,.66,.035,.03,brass,.7);t.rod([s*.16,.95,-.18],[s*.16,1.5,-.18],.022,brass,.9,6);
  t.box(s*3.22,1.45,.1,1.25,2.6,.1,0x2a1a18,.1);t.box(s*3.22,1.5,.16,1.02,2.2,.03,s>0?0xa79468:0x9c7a5a,.05);t.box(s*3.22,1.7,.18,.62,1.0,.01,s>0?0x3c5c5a:0x6e2f2a,.05);t.ball(s*3.22,1.95,.185,.17,0xc9a982,0,9,.22,.004);t.ball(s*3.22,1.55,.183,.26,s>0?0x7a2c2a:0x2f3f46,0,9,.26,.004);for(const v of [.72,.86,2.42])t.box(s*3.22,v,.18,.8,.07,.01,0x2a1a18);for(const [u,v,w,h] of [[0,2.68,1.2,.08],[0,.3,1.2,.08],[-.57,1.5,.08,2.4],[.57,1.5,.08,2.4]])t.box(s*3.22+u,v,.19,w,h,.05,gild,.6);
  t.box(s*5.35,1.45,.1,1.2,2.6,.1,0x2a1a18,.1);t.box(s*5.35,1.5,.16,1.0,2.3,.04,0xffa650,.95);for(const u of [-.5,-.17,.17,.5])t.box(s*5.35+u,1.5,.19,.05,2.3,.04,0x3a2a1c,.3);for(const v of [.4,1.1,1.8,2.6])t.box(s*5.35,v,.19,1.04,.05,.04,0x3a2a1c,.3)}
 // Canopy of iron and glass on brackets, gas globes along its edge.
 const y=3.35,X=3.7,D=2.55;m.box(0,y+.13,D/2,2*X,.07,D,0x2f4a4a,.35);for(let i=0;i<=8;i++)t.box(-X+i*X/4,y+.18,D/2,.05,.07,D,iron,.6);m.box(0,y+.12,D,2*X+.1,.36,.1,0x5b2422,.3);for(const s of [-1,1])m.box(s*X,y+.12,D/2,.1,.36,D,0x5b2422,.3);
 for(const v of [-.05,.3]){t.box(0,y+v,D+.04,2*X+.16,.05,.06,gild,.8);for(const s of [-1,1])t.box(s*(X+.04),y+v,D/2,.06,.05,D,gild,.8)}
 for(let i=0;i<17;i++)m.ball(-X+.12+i*(2*X-.24)/16,y-.13,D+.02,.07,0xffc070,3.1,6);for(const s of [-1,1])for(let i=0;i<5;i++)m.ball(s*(X+.02),y-.13,.35+i*.5,.07,0xffc070,3.1,6);for(let i=0;i<5;i++)for(let j=0;j<2;j++)t.ball(-2.6+i*1.3,y+.05,.8+j*1.0,.06,0xffc070,2.6,6);
 for(const s of [-1,1]){t.rod([s*3.4,y+.2,D-.1],[s*3.4,5.6,.1],.03,iron,.6,6);t.line([[s*3.4,y-1.1,.45],[s*3.4,y-.45,.75],[s*3.4,y,1.5]],.035,iron,.6,6)}
 letters(m,'LUMEN',-2.0,y+.52,D-.02,.78);
 lamps.push(place(-2.3,y-.35,1.8,4.5),place(2.3,y-.35,1.8,4.5),place(0,y+.9,D+.5,3));
 // First floor: tall lit windows between flat pillars, then cornice and gable with a sun.
 for(let i=0;i<5;i++){const x=(i-2)*2.55;archWindow(t,x,5.35,1.45,2.75,{light:i%2?1.15:.85,room:3+i*2,c});t.box(x,5.12,.25,1.8,.1,.5,c);for(let k=0;k<6;k++)t.turn(x-.7+k*.28,4.78,.4,[[0,.05],[.06,.035],[.16,.065],[.3,.04],[.36,.05]],c,.06,6)}
 for(const x of [-6.4,-3.83,-1.28,1.28,3.83,6.4]){t.box(x,6.7,.1,.42,3.7,.2,tint(c,.85));t.box(x,8.5,.14,.56,.24,.3,c);t.box(x,4.98,.14,.52,.2,.3,c)}
 m.box(0,8.85,.2,2*W+.2,.36,.6,c,.06);t.box(0,9.1,.3,2*W+.6,.14,.85,tint(c,1.15),.08);for(let i=0;i<34;i++)t.box(-W+.2+i*.412,8.98,.55,.2,.16,.25,tint(c,.9));
 for(const s of [-1,1]){m.face([-4.4,9.16,.45],[4.4,9.16,.45],[0,11.5,.45],[0,11.5,.45],tint(red,.8),.05,{to:[0,0,1]});t.rotate(s*2.2,10.36,.45,0,0,-s*Math.atan2(2.34,4.4),()=>{t.box(0,.08,0,5.0,.2,.6,c,.06);t.box(0,.2,.05,5.1,.07,.72,tint(c,1.15),.08)});for(let i=0;i<5;i++)t.turn(s*(4.8+i*.45),9.16,.35,[[0,.07],[.08,.05],[.24,.09],[.5,.05],[.6,.07]],c,.06,6);t.box(s*5.7,9.82,.35,2.6,.12,.3,c);t.turn(s*6.8,9.16,.35,[[0,.25],[.5,.22],[.6,.12],[.8,.26],[1.1,.2],[1.3,.05],[1.55,.03]],c,.08,9,0,true)}
 t.at(0,10.1,.5,0,()=>{for(let i=0;i<18;i++){const a=i*TAU/18,l=i%2?.48:.66;t.face([.26*sin(a-.12),.26*cos(a-.12),.06],[l*sin(a),l*cos(a),.02],[l*sin(a),l*cos(a),.02],[.26*sin(a+.12),.26*cos(a+.12),.06],gild,.7,{to:[0,0,1]})}t.ball(0,0,.04,.29,gild,.75,12,.29,.1)});
 t.turn(0,11.55,.3,[[0,.4],[.2,.4],[.3,.2],[.9,.28],[1.3,.2],[1.45,.09],[1.6,.15],[1.75,.12],[1.86,0]],c,.1,10,0,true);for(const s of [-1,1])t.line([[s*.22,12.7,.3],[s*.55,12.95,.45],[s*.5,13.5,.5]],.06,c,.1,5);
 // Lettering that hangs out over the pavement, to be read from the end of the square.
 for(const s of [-1,1])t.at(-W+.35,0,1.25,s*PI/2,()=>{t.box(0,7.1,.05,1.05,4.6,.09,0x3a1c1c,.25);for(const u of [-.52,.52])t.box(u,7.1,.08,.07,4.66,.12,gild,.75);for(const v of [4.8,9.4])t.box(0,v,.08,1.1,.09,.12,gild,.75);letters(t,'LUMEN',0,8.42,.13,.6,{down:true,bulbs:.24})});for(const v of [5.2,9.0])t.rod([-W+.35,v,0],[-W+.35,v,1.9],.045,iron,.6,6);
 lamps.push(place(-W+.35,6.6,1.9,2.6));
}
// The clock tower, facing +z, foot 9 m wide, door in the middle.
export function tower(m,t){
 const c=0x6d7486,lite=0x8a90a0,box=(w,d,y0,y1,z=0)=>{for(const [x0,z0,x1,z1,to] of [[-w,z,w,z,[0,0,1]],[w,z,w,z-d,[1,0,0]],[-w,z-d,-w,z,[-1,0,0]]]){const l=hypot(x1-x0,z1-z0);m.face([x0,y0,z0],[x1,y0,z1],[x1,y1,z1],[x0,y1,z0],c,-1,{to,uv:[[0,y0*.62],[l*.62,y0*.62],[l*.62,y1*.62],[0,y1*.62]],ao:[y0?1:.7,y0?1:.7,1,1]})}};
 // Porch with a gable over the door, buttresses that step back as they rise.
 m.wall(-4.5,4.5,()=>5.4,c,{hole:{x:0,w:1.15,y:1.65},seed:6});for(const s of [-1,1])m.face([s*4.5,0,0],[s*4.5,0,-8],[s*4.5,5.4,-8],[s*4.5,5.4,0],c,-1,{to:[s,0,0],uv:[[0,0],[5,0],[5,3.4],[0,3.4]]});
 gate(t,0,1.15,1.65,{c:0x3d3a30});for(const [q,z,d] of [[0,.05,.3],[.3,.13,.34],[.58,.2,.3]])t.arch(0,1.65,z,1.15+q,1.15+q,.3,d,13,tint(lite,1-q*.3),{key:q>.5?.12:0,rough:.03});t.jambs(0,1.15,1.65,0,lite,.36,.12);
 for(const s of [-1,1]){t.post(s*1.72,0,.3,.13,1.65,lite,.06,9);t.box(s*1.72,1.7,.3,.36,.12,.36,lite)}
 for(const s of [-1,1]){m.face([-2.6,3.7,.32],[2.6,3.7,.32],[0,6.3,.32],[0,6.3,.32],tint(c,.9),-1,{to:[0,0,1]});t.rotate(s*1.3,5.0,.3,0,0,-s*PI/4,()=>{t.box(0,.05,0,3.75,.2,.55,lite,.06);for(let i=0;i<6;i++)t.ball(-1.5+i*.6,.22,.05,.11,lite,.06,5,.14,.1)})}
 t.at(0,4.55,.34,0,()=>{hoop(t,.42,.6,.14,lite,.06,20,{back:false});hoop(t,.01,.42,.02,0x2c4d78,1.12,14,{back:false});for(let i=0;i<6;i++)t.rotate(0,0,0,0,0,i*PI/3,()=>t.box(0,.21,.04,.05,.42,.06,lite))});t.box(0,5.46,-.1,9.2,.2,.7,lite,.06);
 const S=3.1,Z=-.7;box(S,6.2,5.4,20.2,Z);
 for(const s of [-1,1]){for(const [x,z] of [[s*4.25,.2],[s*(S+.1),Z+.15]]){const low=abs(x)>4;let y=0;for(const [h,w,d] of low?[[2.4,.95,1.1],[2.0,.8,.85],[1.6,.66,.6]]:[[11.2,.85,.7],[4.6,.7,.55],[4.4,.6,.45]]){m.box(x,y+h/2+(low?0:0),z,w,h,d,tint(c,1.05),-1);t.rotate(x,y+h+.08,z+d/2-.05,.7,0,0,()=>t.box(0,0,0,w+.08,.14,.35,lite,.06));y+=h}
   t.turn(x,y,z,[[0,.42],[.2,.45],[.3,.3],[1.9,.05],[2.0,.1],[2.1,0]],lite,.08,4,PI/4);for(let k=1;k<5;k++)for(let q=0;q<4;q++)t.ball(x+(.3-.05*k)*sin(q*PI/2),y+.2+k*.33,z+(.3-.05*k)*cos(q*PI/2),.07,lite,.05,4)}}
 // Two faces of the clock: to the square, and to the west where one comes in.
 for(const [x,z,a] of [[0,Z,0],[-S,Z-S,-PI/2]])t.at(x,0,z,a,()=>{
  for(const u of [-1.05,1.05]){t.box(u,8.3,.0,.62,3.2,.06,0x0d131c);for(const v of [-.34,.34])t.box(u+v,8.3,.08,.12,3.3,.18,lite);t.arch(u,9.85,.05,.34,.55,.16,.2,7,lite);t.box(u,8.3,.06,.05,3.2,.06,lite);t.box(u,6.6,.12,1.0,.16,.3,lite);if(u>0)t.box(u,8.2,.035,.5,2.6,.01,0xc27a30,1.3)}
  for(let i=0;i<7;i++){const u=-2.4+i*.8;t.arch(u,11.6,.08,.3,.42,.12,.2,7,lite);t.box(u-.4,11.25,.1,.1,.9,.2,lite)}t.box(0,12.2,.1,2*S+.5,.22,.5,lite,.06);t.box(0,10.75,.1,2*S+.3,.14,.4,lite,.06);
  t.box(0,14.85,.06,4.9,4.9,.14,tint(c,.8));for(const s of [-1,1]){t.box(s*2.45,14.85,.12,.26,5.0,.3,0x8a6a3c,.4);t.box(0,14.85+s*2.45,.12,5.0,.26,.3,0x8a6a3c,.4);for(const v of [-1,1])t.at(s*2.03,14.85+v*2.03,.18,0,()=>hoop(t,.12,.26,.08,brass,.5,10,{back:false}))}
  t.at(0,14.85,.3,0,()=>dial(t,t,1.98,{k:1.75}));
  t.box(0,17.6,.12,2*S+.6,.26,.6,lite,.06);for(let i=0;i<9;i++){const u=-2.55+i*.64;t.box(u,18.6,.06,.4,1.5,.04,i%3===1?0x1d2a3c:0x0b1018);t.arch(u,19.35,.08,.2,.3,.1,.16,5,lite);t.box(u-.32,18.6,.1,.12,1.8,.2,lite)}t.box(0,20.1,.15,2*S+.8,.3,.8,lite,.06);for(let i=0;i<10;i++)t.box(-3.1+i*.69,20.5,.25,.36,.6,.2,lite,.05)});
 m.turn(0,20.2,Z-S,[[0,4.5],[.5,4.4],[1.2,3.9],[4.5,2.3],[4.6,2.4],[5.6,2.2],[11.5,.1]],0x35404e,.15,4,PI/4);for(let k=0;k<4;k++)t.at(0,20.2,Z-S,k*PI/2,()=>{t.rod([3.05,1.0,3.05],[.1,11.4,.1],.09,0x56616e,.2,4);t.box(0,2.6,2.6,.9,1.5,.6,c);t.box(0,2.6,2.92,.5,1.1,.02,0x0b1018);t.face([-.6,3.35,2.95],[.6,3.35,2.95],[0,4.4,2.5],[0,4.4,2.5],0x35404e,.1,{to:[0,.4,1]})});
 t.ball(0,31.9,Z-S,.24,gild,.8,8);t.rod([0,31.7,Z-S],[0,33.6,Z-S],.05,iron,.6,5);t.face([0,33.0,Z-S],[1.0,32.9,Z-S],[1.0,33.4,Z-S],[0,33.3,Z-S],gild,.6,{to:[0,0,1]});
}
// The old gate, facing +z. Opening of half width w round x 0, towers left and right.
export function oldGate(m,t,w=2.1){
 const c=0x7a7468,lite=0x8f897c,H=7.4;
 const wall=(x0,x1,z,h)=>m.sheet(max(2,round((x1-x0)*1.5)),5,(u,v)=>[x0+(x1-x0)*u,h*v,z],c,-1,{uv:(u,v,p)=>[p[0]*.62,p[1]*.62],ao:(u,v)=>.6+.4*min(1,v*2.4)});
 m.at(0,0,0,0,()=>m.wall(-w-.6,w+.6,()=>H-1,c,{hole:{x:0,w,y:2.4},seed:3}));
 t.arch(0,2.4,.08,w,w,.55,.4,15,lite,{key:.12,rough:.04});t.jambs(0,w,2.4,0,lite,.5,.14);t.sheet(18,2,(u,v)=>{const all=4.8+PI*w,s=u*all,a=s-2.4;if(a<0)return [w,s,-1.8*v];if(a>PI*w)return [-w,2.4-(a-PI*w),-1.8*v];return [w*cos(a/w),2.4+w*sin(a/w),-1.8*v]},c,-1,{uv:(u,v)=>[v*1.2,u*8],ao:(u,v)=>.85-.55*v});
 // Portcullis half drawn up.
 for(let i=0;i<9;i++){const x=-w+.25+i*(2*w-.5)/8,top=2.4+sqrt(max(0,w*w-x*x));t.box(x,(2.3+top)/2,-.7,.085,top-2.3,.085,0x2b3338,.5);t.turn(x,2.05,-.7,[[0,0],[.25,.06]],0x39434a,.6,4)}for(const y of [2.55,3.05,3.55,4.05]){const l=y>2.4?sqrt(max(0,w*w-(y-2.4)**2)):w;t.box(0,y,-.7,2*l,.08,.1,0x2b3338,.5)}
 for(const s of [-1,1]){const a=w+.45,b=a+2.5,x=s*(a+b)/2;for(const [x0,x1,z0,z1,to] of [[-1.25,1.25,.75,.75,[0,0,1]],[1.25,1.25,.75,-2,[1,0,0]],[-1.25,-1.25,-2,.75,[-1,0,0]]]){const l=hypot(x1-x0,z1-z0);m.face([x+x0,0,z0],[x+x1,0,z1],[x+x1,H+1.6,z1],[x+x0,H+1.6,z0],c,-1,{to,uv:[[0,0],[l*.62,0],[l*.62,5.6],[0,5.6]],ao:[.65,.65,1,1]})}
  for(let i=0;i<14;i++)for(const e of [-1,1])t.block(x+e*(1.25-(i%2?.2:.3)),.3+i*.62,.72,i%2?.42:.62,.58,.2,tint(lite,.7+t.r()*.4));
  for(let j=0;j<16;j++)t.chip(x+(t.r()-.5)*1.7,.8+t.r()*7.4,.74,.4,.24,.05,tint(lite,.7+t.r()*.5));
  t.box(x,H+1.55,-.5,2.9,.24,2.9,lite,.05);for(let i=0;i<6;i++)t.block(x-1.15+i*.46,H+1.34,.86,.24,.3,.3,lite);for(let i=0;i<4;i++)m.box(x-1.2+i*.8,H+2.05,.75,.5,.8,.34,tint(c,1.1),-1);for(const e of [-1,1])for(let i=0;i<3;i++)m.box(x+e*1.28,H+2.05,.0-i*.85,.34,.8,.5,tint(c,1.1),-1);
  archWindow(t,x,6.0,.62,1.3,{light:1.1,room:4,c:lite,bars:2})
 }
 for(let i=0;i<5;i++)m.box(-1.9+i*.95,H-.65,-.1,.55,.75,.4,tint(c,1.1),-1);t.box(0,H-1.02,-.05,2*w+1.2,.2,.7,lite,.05);t.at(0,5.55,.06,0,()=>{t.turn(0,-.55,.02,[[0,0],[.3,.3,.06],[.7,.42,.07],[.95,.4,.06],[1,0]],lite,.08,10);t.box(0,.05,.1,.5,.09,.02,0x5b2a28);t.box(0,.05,.1,.09,.7,.02,0x5b2a28)});
}
// A closed carriage without its horse, along x. The shafts rest on the stones.
export function cab(g,t){
 const dark=0x35434b,trim=0x7d332f;
 for(const [x,r] of [[-.95,.42],[.95,.56]])for(const s of [-1,1])g.at(x,r,s*.78,0,()=>{g.ring(0,0,0,r-.05,.045,0x5b4030,.1,20);g.ring(0,0,0,r,.022,iron,.7,20);for(let i=0;i<10;i++){const a=i*TAU/10;t.rod([0,0,0],[(r-.05)*cos(a),(r-.05)*sin(a),0],.018,0x7a5a40,.1,4)}t.ball(0,0,s*.05,.08,brass,.8,7)});
 for(const [x,r] of [[-.95,.42],[.95,.56]])g.rod([x,r,-.8],[x,r,.8],.04,iron,.6,6);
 g.box(.25,.72,0,2.1,.12,1.0,dark,.3);g.box(.4,1.35,0,1.45,1.2,1.2,dark,.45);g.sheet(8,3,(u,v)=>[-.42+1.64*u,1.96+.13*sin(PI*u)**.6*1,.66-1.32*v],0x2b353a,.5);for(const s of [-1,1]){g.sheet(8,1,(u,v)=>[-.42+1.64*u,1.93+(.03+.13*sin(PI*u)**.6)*v,s*.66],dark,.5,{flip:s<0});t.box(.4,1.05,s*.61,1.2,.46,.03,trim,.4);t.box(.4,1.55,s*.61,.62,.5,.03,0x131b22,.9);for(const [u,v,w,h] of [[.4,1.3,1.44,.04],[.4,1.82,.7,.04],[.07,1.3,.03,1.1],[.73,1.3,.03,1.1]])t.box(u,v,s*.63,w,h,.03,gild,.6);t.ball(.66,1.24,s*.65,.03,brass,.9,6);
  t.at(-.42,1.5,s*.7,0,()=>{t.turn(0,-.12,0,[[0,.03],[.04,.07],[.26,.09],[.3,.1],[.38,.03]],brass,.7,6);t.turn(0,-.06,0,[[0,.075],[.18,.092]],0xffb65c,1.3,6)});t.box(.4,.42,s*.66,.42,.03,.2,iron,.6)}
 g.box(-.72,1.12,0,.5,.12,1.0,0x4a2a26,.2);g.box(-.52,1.36,0,.1,.42,1.0,0x4a2a26,.2);g.rotate(-1.12,.86,0,0,0,-.5,()=>g.box(0,0,0,.5,.05,.9,dark,.3));
 for(const s of [-1,1])g.line([[-1.1,.6,s*.32],[-2.2,.42,s*.34],[-3.2,.08,s*.3]],.035,0x6b4a34,.1,6);g.rod([-2.9,.17,-.34],[-2.9,.17,.34],.03,0x6b4a34,.1,5);
}
export function stove(g){
 for(let i=0;i<3;i++){const a=i*TAU/3;g.rod([.2*sin(a),.32,.2*cos(a)],[.36*sin(a),0,.36*cos(a)],.025,iron,.6,5)}
 g.turn(0,.3,0,[[0,.2],[.05,.3],[.5,.34],[.54,.37],[.58,.37],[.58,0]],0x2b3338,.5,14,0,true);g.post(0,.86,0,.3,.03,0xff7a24,2.1,12);for(let i=0;i<9;i++){const a=i*.7;g.box(.342*sin(a),.6,.342*cos(a),.06,.05,.06,0xff8a2c,2.6)}
 for(let i=0;i<30;i++){const a=i*2.4,q=.26*sqrt(i/30);g.ball(q*sin(a),.91+.02*sin(i*3),q*cos(a),.036,tint(0x5a2c18,.7+g.r()*.8),.4,5,.028)}g.line([[.28,.6,-.2],[.32,1.4,-.24],[.32,1.9,-.24]],.045,0x2b3338,.5,7);
 g.box(.75,.5,.1,.5,.04,.4,timber,-2);for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]])g.rod([.75+a*.2,.5,.1+b*.15],[.75+a*.24,0,.1+b*.18],.02,timber,0,4);for(let i=0;i<4;i++)g.turn(.6+i%2*.26,.52,.0+floor(i/2)*.2,[[0,0],[.16,.07],[.17,.06]],0xb5a57c,.05,6);
}
// Round poster pillar with a small roof. The posters come from elsewhere.
export function posters(g){
 g.turn(0,0,0,[[0,.68,.68,.6],[.22,.66],[.3,.55],[.34,.52]],0x3c4a50,.2,16);g.post(0,.34,0,.5,2.0,0x8a8068,.05,20);
 for(let i=0;i<9;i++){const a=i*2.1+1.2,y=.95+.62*(i%3),w=.3+.08*(i%2),c=[0x9c8a62,0x7a4a3c,0x6a7f7a,0xa79a78][i%4];g.sheet(5,1,(u,v)=>{const b=a+(u-.5)*w*2.2;return [.507*sin(b),y+(v-.5)*.58,.507*cos(b)]},c,.05);for(let k=0;k<4;k++)g.sheet(4,1,(u,v)=>{const b=a+(u-.5)*w*1.6;return [.511*sin(b),y+.2-k*.11+v*.045,.511*cos(b)]},0x2c241c,.05)}
 g.turn(0,2.34,0,[[0,.52],[.05,.62],[.16,.62],[.2,.68],[.24,.6],[.42,.42],[.62,.18],[.7,.1],[.78,.13],[.86,.09],[1.0,0]],0x35505a,.4,16,0,true);for(let i=0;i<8;i++){const a=i*PI/4;g.ball(.62*sin(a),2.44,.62*cos(a),.05,gild,.7,5)}
}
export function trestle(g,l){for(const s of [-1,1]){for(const d of [-1,1])g.rod([s*l*.42,0,d*.28],[s*l*.42,.92,d*.03],.03,timber,0,5);g.rod([s*l*.42,.35,-.18],[s*l*.42,.35,.18],.02,timber,0,4)}for(const y of [.55,.92])for(let i=0;i<6;i++)g.box(-l/2+(i+.5)*l/6,y,.04*(y<.9?4:0),l/6,.17,.035,i%2?0xa9a08c:0x8a3228,.1)}
