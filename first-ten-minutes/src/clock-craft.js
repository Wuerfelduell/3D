// Wheels, dials and bells of the tower clock, seen from inside the works and
// from the square. Written into Stone builders, like the docks.
import {PI,TAU,tint} from './carve.js';
import {iron,brass,gild} from './iron.js';
import {timber,wet,rust} from './docks-craft.js';
const {sin,cos,sqrt,abs,max,min,round}=Math;
export const bronze=0x9a7038,black=0x1a2126;
// A flat ring with thickness, in the xy plane: a square section, front and rim.
export function hoop(g,r0,r1,d,c,k=.6,n=32,{from=0,to=TAU,back=true}={}){
 const p=(a,r,z)=>[r*sin(a),r*cos(a),z];
 for(let i=0;i<n;i++){const a=from+(to-from)*i/n,b=from+(to-from)*(i+1)/n,q=tint(c,.88+.22*((i*7)%5)/5);
  g.face(p(a,r0,d/2),p(b,r0,d/2),p(b,r1,d/2),p(a,r1,d/2),q,k,{to:[0,0,1]});if(back)g.face(p(a,r0,-d/2),p(b,r0,-d/2),p(b,r1,-d/2),p(a,r1,-d/2),tint(q,.7),k,{to:[0,0,-1]});
  const m=(a+b)/2;g.face(p(a,r1,d/2),p(b,r1,d/2),p(b,r1,-d/2),p(a,r1,-d/2),tint(q,1.1),k,{to:[sin(m),cos(m),0]});g.face(p(a,r0,d/2),p(b,r0,d/2),p(b,r0,-d/2),p(a,r0,-d/2),tint(q,.6),k,{to:[-sin(m),-cos(m),0]})}
}
// A great spoked wheel with real teeth around its own origin, facing +z.
export function wheel(g,r,n,{c=bronze,d=.12,spokes=6,k=.65}={}){
 const t=TAU*r/n*.5,h=min(.16,t*1.1);hoop(g,r*.8,r-h,d,c,k,max(20,n));hoop(g,r*.86,r*.9,d*1.35,tint(c,.8),k,max(18,round(n*.7)),{back:false});
 for(let i=0;i<n;i++)g.rotate(0,0,0,0,0,i*TAU/n,()=>g.box(0,r-h/2,0,t*.9,h,d*.95,tint(c,1.05),k));
 for(let i=0;i<spokes;i++)g.rotate(0,0,0,0,0,(i+.5)*TAU/spokes,()=>{const w=r*.07;g.face([-w*1.5,r*.1,d*.3],[w*1.5,r*.1,d*.3],[w*.8,r*.83,d*.3],[-w*.8,r*.83,d*.3],c,k,{to:[0,0,1]});g.face([-w*1.5,r*.1,-d*.3],[w*1.5,r*.1,-d*.3],[w*.8,r*.83,-d*.3],[-w*.8,r*.83,-d*.3],tint(c,.7),k,{to:[0,0,-1]});for(const s of [-1,1])g.face([s*w*1.5,r*.1,d*.3],[s*w*.8,r*.83,d*.3],[s*w*.8,r*.83,-d*.3],[s*w*1.5,r*.1,-d*.3],tint(c,s>0?.8:.6),k,{to:[s,0,0]});g.box(0,r*.45,d*.33,w*.5,r*.6,d*.12,tint(c,1.25),k)});
 g.rotate(0,0,0,PI/2,0,0,()=>g.turn(0,-d*.9,0,[[0,0],[0,r*.17],[d*1.4,r*.17],[d*1.8,r*.12],[d*1.8,r*.06],[d*2.4,r*.055],[d*2.4,0]],brass,.8,14));
 for(let i=0;i<spokes;i++){const a=i*TAU/spokes;g.ball(r*.12*sin(a),r*.12*cos(a),d*.62,r*.018,iron,.6,5)}
}
// Big dial with its bars, around the origin, facing +z. The glass goes into its own builder.
export function dial(g,glass,r,{inside=false,hour=3+33/60,minute=33,hands=true,col=0xffce86,k=1.35}={}){
 const s=inside?-1:1,A=a=>s*a,p=(a,q,z)=>[q*sin(A(a)),q*cos(A(a)),z];
 // Milky glass: brighter where the lamps stand, darker at the edge and with old stains.
 const n=36,rings=[0,.14,.34,.56,.78,1];
 for(let j=1;j<rings.length;j++)for(let i=0;i<n;i++){const a=i*TAU/n,b=(i+1)*TAU/n,m=.94+.12*sin(i*5.3+j*2.1)*sin(i*1.7+j),e=glass.pos.length/3;
  for(const [t,q] of [[a,rings[j-1]],[b,rings[j-1]],[b,rings[j]],[a,rings[j]]]){const v=p(t,q*r,0);glass.vertex(...v,0,0,1,tint(col,m*(1.06-.42*q**2.4)*(1+.12*sin(t*3+1)*q)),k,v[0],v[1])}
  s>0?glass.indices.push(e,e+1,e+2,e,e+2,e+3):glass.indices.push(e,e+2,e+1,e,e+3,e+2)}
 hoop(g,r*.98,r*1.1,.22,iron,.6,48);hoop(g,r*1.03,r*1.07,.3,brass,.8,48,{back:false});hoop(g,r*.7,r*.72,.06,black,.4,40);hoop(g,r*.94,r*.955,.06,black,.4,48);hoop(g,r*.3,r*.325,.07,black,.4,24);
 const bar=(a,q0,q1,w,z=.03)=>g.rotate(0,0,0,0,0,-A(a),()=>g.box(0,(q0+q1)/2*r,z,w*r,(q1-q0)*r,.05,black,.35));
 for(let i=0;i<12;i++){const a=i*TAU/12;bar(a,.32,.72,.012);const v=i%3===0?3:i%2?1:2;for(let j=0;j<v;j++)bar(a+(j-(v-1)/2)*.07,.74,.925,.026,.04)}
 for(let i=0;i<60;i++)if(i%5)bar(i*TAU/60,.94,.98,.008);
 if(hands){const hand=(a,l,w,z)=>g.rotate(0,0,0,0,0,-A(a),()=>{const f=[[0,-.16],[-w,-.04],[-w*.55,l*.6],[-w*1.5,l*.68],[0,l],[w*1.5,l*.68],[w*.55,l*.6],[w,-.04]].map(([x,y])=>[x*r,y*r]);const i=g.pos.length/3;
   for(const q of [1,-1]){const e=g.pos.length/3;g.vertex(0,l*r*.4,z+q*.02,0,0,q,tint(black,1),.5,0,0);for(const [x,y] of f)g.vertex(x,y,z+q*.02,0,0,q,tint(black,1),.5,x,y);for(let j=0;j<8;j++){const b=e+1+j,c=e+1+(j+1)%8;q>0?g.indices.push(e,c,b):g.indices.push(e,b,c)}}});
  hand(hour/12*TAU,.52,.05,inside?.1:.16);hand(minute/60*TAU,.84,.034,inside?.14:.21);g.rotate(0,0,0,PI/2,0,0,()=>g.turn(0,0,0,[[0,.09*r],[.24,.09*r],[.28,.06*r],[.3,0]],brass,.8,14))}
}
export function bell(g,x,y,z,r,c=bronze){
 g.turn(x,y-r*1.55,z,[[0,.86],[0,1],[.07,1.02],[.16,.9],[.5,.68],[1.0,.55],[1.28,.48],[1.44,.3],[1.5,.1],[1.62,.09],[1.62,0]].map(([a,b])=>[a*r,b*r]),c,.7,16,0,true);g.turn(x,y-r*1.52,z,[[.02,.8],[.9,.5]].map(([a,b])=>[a*r,b*r]),0x15120c,.1,12);g.ball(x,y-r*1.5,z,r*.16,iron,.6,7);
 for(const v of [.3,1.05])g.turn(x,y-r*1.55,z,[[v-.03,.0],[v-.03,.79-.23*v+.03],[v+.03,.77-.23*v+.03],[v+.03,.0]].map(([a,b])=>[a*r,b*r]),tint(c,1.2),.8,16);
}
// Small clock for a shelf or a wall, facing +z.
export function mantel(g,x,y,z,s=1,kind=0,hour=3.55){
 g.at(x,y,z,0,()=>{const c=[0x5b3a24,0x3c4c48,0x6e5a34][kind%3];if(kind%2){g.rotate(0,.17*s,0,PI/2,0,0,()=>g.post(0,-.05*s,0,.15*s,.1*s,brass,.75,16))}else{g.box(0,.03*s,0,.36*s,.06*s,.18*s,c,-2);g.box(0,.18*s,0,.28*s,.26*s,.14*s,c,-2);g.box(0,.33*s,0,.34*s,.04*s,.17*s,tint(c,1.2),-2);g.turn(0,.35*s,0,[[0,.04*s],[.05*s,.02*s],[.08*s,0]],brass,.8,7)}
  g.rotate(0,(kind%2?.17:.19)*s,.05*s,PI/2,0,0,()=>g.post(0,0,0,.108*s,.03*s,0xb9ae90,.25,16));g.at(0,(kind%2?.17:.19)*s,.084*s,0,()=>{g.ring(0,0,0,.11*s,.012*s,brass,.8,14);for(const [a,l] of [[hour/12*TAU,.055],[hour%1*TAU,.085]])g.rod([0,0,0],[l*s*sin(a),l*s*cos(a),0],.005*s,black,.3,4);for(let i=0;i<12;i++){const a=i*TAU/12;g.box(.09*s*sin(a),.09*s*cos(a),-.003*s,.008*s,.012*s,.002*s,black)}})});
}
