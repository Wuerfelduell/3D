// Pieces for the ballroom of the Ashcombes: gothic windows and the city behind them,
// gilded pilasters and mirrors, the red chairs, candelabra, the great chandelier and
// what a ball leaves behind. Written into Stone builders.
import * as T from 'three';
import {PI,TAU,Carve,tint} from './carve.js';
import {iron,brass,gild} from './iron.js';
const {sin,cos,sqrt,abs,max,min,round}=Math;
export const wine=0x7c2430,teal=0x35565a,ivory=0xb7b09c;
// Height of a pointed arch over x, measured from the spring line. w is half its width.
export const point=(x,w)=>sqrt(max(0,4*w*w-(abs(x)+w)**2));
// A wall facing +z with pointed windows [x, ...] in it, from y0 to y1.
export function gothicWall(g,x0,x1,y1,wins,{w,sill,spring},c,deep=.42){
 const plain=(a,b,low,top,n=max(2,round((b-a)*1.1)),m=8)=>g.sheet(n,m,(u,v)=>{const x=a+(b-a)*u,y=low(x);return [x,y+(top-y)*v,0]},c,.08,{ao:(u,v,p)=>.7+.3*min(1,p[1]*.6)});
 let a=x0;for(const x of wins){plain(a,x-w,()=>0,y1);plain(x-w,x+w,()=>0,sill,4,1);plain(x-w,x+w,X=>spring+point(X-x,w),y1,18,2);
  // Reveal: sill, cheeks and the pointed head.
  const edge=[[x+w,sill],[x+w,spring]];for(let i=1;i<18;i++){const X=w-2*w*i/18;edge.push([x+X,spring+point(X,w)])}edge.push([x-w,spring],[x-w,sill],[x+w,sill]);
  for(let i=1;i<edge.length;i++){const [p,q]=[edge[i-1],edge[i]],m=[x-(p[0]+q[0])/2,sill+2.4-(p[1]+q[1])/2,0];g.face([...p,0],[...q,0],[...q,-deep],[...p,-deep],tint(c,1.15),.08,{to:m,ao:[1,1,.7,.7]})}
  a=x+w}
 plain(a,x1,()=>0,y1);
}
// Stone and lead of such a window. Nothing fills it: the city stands behind.
export function tracery(g,x,{w,sill,spring},c=0x7f8a86){
 const z=-.3,lead=0x27343a,rim=(q,t,k)=>{let p=null;for(let i=0;i<=22;i++){const X=(w-q)*(1-2*i/22),b=[x+X,spring+max(0,point(X,w-q)),z];if(p)g.rod(p,b,t,k,.1,6);p=b}for(const s of [-1,1])g.box(x+s*(w-q),(sill+spring)/2,z,t*2,spring-sill,t*2,k,.1)};
 rim(.05,.075,c);
 const l=w*2/3;for(const s of [-1,1]){g.box(x+s*w/3,(sill+spring+1)/2,z,.09,spring-sill+1,.12,c,.1);}
 // Three small lancets, a rose above them.
 for(const s of [-1,0,1])for(const o of [-1,1]){let p=null;for(let i=0;i<=7;i++){const X=l/2*(1-i/7),b=[x+s*l+o*X,spring+.35+point(X,l/2)*.8,z];if(p)g.rod(p,b,.035,c,.1,5);p=b}}
 const y=spring+1.52;g.ring(x,y,z,.4,.045,c,.1,20);for(let i=0;i<4;i++){const a=i*PI/2+PI/4;g.ring(x+.19*sin(a),y+.19*cos(a),z,.17,.026,c,.1,12)}
 for(let i=1;i<12;i++){const X=x-w+i*w/6;if(i%4){const o=((X-x+w)%l)-l/2,h=spring+.35+point(o,l/2)*.8;g.box(X,(sill+h)/2,z,.022,h-sill,.03,lead,.3)}}for(let Y=sill+.62;Y<spring+.4;Y+=.62)g.box(x,Y,z,2*w,.026,.03,lead,.3);
 g.box(x,sill-.04,-.12,2*w+.3,.12,.6,c,.1);
}
// The city at night, standing north of the house: sky, moon, rows of roofs with lit windows.
export function nightCity(g,x0,x1,z,moon,dome=21.9){
 g.sheet(20,10,(u,v)=>[x0+(x1-x0)*u,-3+20*v,z],(u,v)=>{const h=-3+20*v,c=.5+.5*sin(u*15+2*sin(v*9+u*6))*sin(v*13+u*7);return tint(0x31547a,.55+.35*c).lerp(tint(0x7a93a0,.95),max(0,1-h/8)*.62)},1.2);
 g.at(moon[0],moon[1],z+.05,0,()=>{for(const [r,c,o] of [[1.75,0x54748f,0],[1.25,0x7292a6,.01]])g.sheet(26,1,(u,v)=>[r*v*cos(u*TAU)||1e-4*cos(u*TAU),r*v*sin(u*TAU)||1e-4*sin(u*TAU),o],c,1.15,{flip:true});g.sheet(26,1,(u,v)=>[(.01+.8*v)*cos(u*TAU),(.01+.8*v)*sin(u*TAU),.02],0xf2ecd2,1.9,{flip:true})});
 for(const [d,c,top,lit] of [[.7,0x2f4960,5.2,.1],[1.7,0x1f3247,4.0,.2],[2.9,0x131f2f,2.7,.34]]){let x=x0;const Z=z+d;while(x<x1){const w=1.1+g.r()*1.9,h=top*(.55+.6*g.r()),k=tint(c,.85+.3*g.r()),X=x+w/2;
   const at=(p,q,r,s,o=1.15)=>g.face(p,q,r,s,k,o,{to:[0,0,1]});at([x,-3,Z],[x+w,-3,Z],[x+w,h,Z],[x,h,Z]);const t=g.r();if(t<.62)at([x-.08,h,Z],[x+w+.08,h,Z],[X+.06,h+w*(.35+.4*g.r()),Z],[X-.06,h+w*(.35+.4*g.r()),Z]);else if(t<.8){at([X-.3,h,Z],[X+.3,h,Z],[X+.26,h+1.4,Z],[X-.26,h+1.4,Z]);at([X-.36,h+1.4,Z],[X+.36,h+1.4,Z],[X+.02,h+2.9,Z],[X-.02,h+2.9,Z])}
   at([x+w*.2,h,Z],[x+w*.2+.2,h,Z],[x+w*.2+.2,h+.75,Z],[x+w*.2,h+.75,Z]);
   for(let i=.28;i<w-.25;i+=.36)for(let j=h-.45;j>-.5;j-=.5)if(g.r()<lit)g.face([x+i,j-.22,Z+.02],[x+i+.12,j-.22,Z+.02],[x+i+.12,j,Z+.02],[x+i,j,Z+.02],tint(0xffb24e,(.35+.6*g.r())*(.5+d*.2)),1.6,{to:[0,0,1]});
   x+=w*(.86+.2*g.r())}}
 g.at(dome,3.7,z+1.2,0,()=>{const k=0x294258;g.sheet(16,1,(u,v)=>[1.55*cos(PI*u)*v||1e-4,2.0*sin(PI*u)*v||1e-4,0],k,1.15,{flip:true});g.box(0,-1.2,0,3.3,2.5,.02,k,1.15);g.box(0,2.3,0,.34,.8,.02,k,1.15);g.box(0,2.9,0,.05,.7,.02,k,1.15);for(let i=0;i<7;i++)g.box(-1.2+i*.4,-.35,.03,.12,.42,.01,0xffb24e,1.6)});
}
// A fluted pilaster on a wall that faces +z, gilded at head and foot.
export function pilaster(g,x,h,c=teal,w=.62){
 g.box(x,.22,.12,w+.16,.44,.3,tint(c,.8),.1);g.box(x,.48,.12,w+.1,.08,.28,gild,.75);g.box(x,h/2,.08,w,h-1,.18,c,.12);for(let i=0;i<4;i++)g.box(x+(i-1.5)*w*.23,h/2+.02,.18,w*.09,h-1.9,.03,tint(c,1.4),.2);
 for(const [y,d,q] of [[h-.92,.1,.06],[h-.3,.2,.1],[h-.18,.28,.06]])g.box(x,y,.12,w+d,q,.24+d,gild,.75);for(const s of [-1,1]){g.ring(x+s*w*.36,h-.5,.24,.12,.035,gild,.75,12);g.rod([x+s*.05,h-.86,.2],[x+s*w*.34,h-.6,.27],.045,gild,.75,5)}g.ball(x,h-.56,.25,.09,gild,.8,7,.17,.05);
}
// A tall mirror in a carved gilded frame. Its silver shows the hall as a few soft lights.
export function mirror(g,w,h,lights=[]){
 const top=u=>h-.5+.5*sin(PI*u);g.sheet(14,16,(u,v)=>[w*(u-.5),top(u)*v,.03],(u,v)=>{let c=tint(0x3a5f6a,.5+.55*v);for(const [x,y,r,k] of lights){const d=((u-x)**2+((v-y)*h/w)**2)/r;c.lerp(tint(k,1),.75*Math.exp(-d*6))}return c},.9);
 for(const [a,b] of [[-.3,.35],[-.05,.12]])g.face([w*a,h*.12,.036],[w*(a+b*.5),h*.12,.036],[w*(a+b*.5+.3),h*.86,.036],[w*(a+.3),h*.86,.036],0x5f8590,.9,{to:[0,0,1]});
 for(const [q,t] of [[.05,.085],[-.06,.03],[.16,.035]]){let p=null;for(let i=0;i<=14;i++){const u=i/14,b=[(w+2*q)*(u-.5),top(u)+q,.07];if(p)g.rod(p,b,t,gild,.78,6);p=b}for(const s of [-1,1])g.rod([s*(w/2+q),-q,.07],[s*(w/2+q),h-.5+q,.07],t,gild,.78,6);g.rod([-w/2-q,-q,.07],[w/2+q,-q,.07],t,gild,.78,6)}
 // Leaves along the frame, a shell on top.
 for(let i=0;i<11;i++){const y=.3+i*(h-1)/10;for(const s of [-1,1])g.rotate(s*(w/2+.12),y,.1,0,0,s*(.7+.3*(i%2)),()=>g.ball(0,.08,0,.05,gild,.75,5,.13,.03))}
 for(let i=0;i<9;i++){const a=(i-4)*.32;g.rod([.06*sin(a),h+.1,.12],[.42*sin(a),h+.14+.42*cos(a),.1],.05,gild,.8,5,.025);g.ball(.43*sin(a),h+.15+.43*cos(a),.1,.045,gild,.8,5)}g.ball(0,h+.13,.14,.12,gild,.85,8);
 for(const s of [-1,1]){g.ring(s*.62,h-.02,.1,.17,.04,gild,.78,14);g.ring(s*w*.42,-.16,.1,.13,.035,gild,.78,12)}
}
// A red chair of the ball, facing +z.
export function ballChair(g){
 const c=0x5b3524;for(const s of [-1,1]){g.rod([s*.19,0,.2],[s*.21,.43,.19],.017,c,.3,5,.03);g.rod([s*.19,0,-.27],[s*.2,.45,-.2],.02,c,.3,5,.026);g.rod([s*.2,.44,-.2],[s*.215,1.16,-.3],.024,c,.3,5);g.ball(s*.215,1.19,-.3,.035,gild,.75,6)}
 g.box(0,.41,0,.48,.07,.46,c,.25);g.sheet(6,5,(u,v)=>[(u-.5)*.47,.445+.055*(sin(PI*u)*sin(PI*v))**.4,.22-.43*v],wine,.12);
 const f=(u,v,q)=>{const y=.6+.52*v+.07*sin(PI*u)*v;return [(u-.5)*.37,y,-.215-.14*(y-.44)+q*(.012+.02*sin(PI*u)*sin(PI*v))]};g.sheet(4,4,(u,v)=>f(u,v,1),wine,.12);g.sheet(4,4,(u,v)=>f(u,v,-1),tint(wine,.9),.12,{flip:true});
 let p=null;for(let i=0;i<=8;i++){const u=i/8,b=[(u-.5)*.43,1.15+.11*sin(PI*u),-.305];if(p)g.rod(p,b,.026,i===4||i===5?gild:c,.4,5);p=b}g.rod([-.2,.58,-.235],[.2,.58,-.235],.02,c,.3,5);g.ball(0,1.29,-.3,.055,gild,.8,6,.05,.03);
}
// Arms with candles on a stem of height h, standing at y.
export function candelabrum(g,x,y,z,h,{arms=4,r=.24,s=1,tall=.2,turn=0,c=gild,lit=.92}={}){
 g.turn(x,y,z,[[0,.11*s],[.02*s,.115*s],[.05*s,.05*s],[.12*s,.03*s],[h*.3,.018*s],[h*.34,.045*s],[h*.4,.018*s],[h*.8,.016*s],[h*.86,.04*s],[h*.93,.02*s],[h,.045*s],[h+.012,.05*s],[h+.012,0]],c,.75,8,0,true);g.candle(x,y+h+.01,z,tall*1.15,.02,g.r()<lit);
 for(let i=0;i<arms;i++){const a=turn+i*TAU/arms,p=t=>{const q=r*sin(t*PI/2);return [x+q*sin(a),y+h*.86-.11*s*sin(t*PI)+.1*s*t*t,z+q*cos(a)]};g.line([0,.3,.55,.8,1].map(p),.011*s,c,.75,5);const e=p(1);g.turn(e[0],e[1],e[2],[[0,.012],[.02,.045*s],[.028,.05*s],[.028,0]],c,.75,7);g.candle(e[0],e[1]+.025,e[2],tall*(.6+.5*g.r()),.018,g.r()<lit)}
}
export function glassware(g,x,y,z,s=1,down=false){const c=0x93b0b2,rows=[[0,.032],[.004,.032],[.012,.006],[.09,.005],[.1,.016],[.125,.034],[.17,.036],[.2,.03]].map(([a,b])=>[a*s,b*s]);if(down)g.rotate(x,y+.034*s,z,PI/2,g.r()*6,0,()=>g.turn(0,0,0,rows,c,.95,7,0,true));else{g.turn(x,y,z,rows,c,.95,7,0,true);g.post(x,y+.128*s,z,.03*s,.012*s*(1+g.r()*2),0x5a1822,.8,6)}}
export function plate(g,x,y,z,r=.13){g.turn(x,y,z,[[0,r*.6],[.012,r],[.017,r*.98],[.008,r*.66],[.007,0]],ivory,.5,12)}
// The great chandelier. y is the height of its lower ring, top the ceiling.
export function chandelier(g,y,top){
 const c=gild;g.turn(0,y-.35,0,[[0,0],[.05,.07],[.16,.12],[.28,.06],[.42,.05],[.52,.2],[.62,.24],[.72,.09],[1.0,.05],[1.25,.16],[1.36,.17],[1.5,.05],[1.9,.04],[2.0,.1],[2.1,.03]],c,.8,12,0,true);
 for(const [r,Y,t] of [[1.55,y,.04],[1.5,y+.09,.022],[1.02,y+.78,.034],[.52,y+1.42,.028]])g.rotate(0,Y,0,PI/2,0,0,()=>g.ring(0,0,0,r,t,c,.8,r>1?36:24));
 for(const [r,Y,n,q] of [[1.55,y,12,.0],[1.02,y+.78,8,.2],[.52,y+1.42,5,.1]])for(let i=0;i<n;i++){const a=q+i*TAU/n,S=sin(a),C=cos(a),R=r+.16;g.line([[.09*S,Y+.12,.09*C],[r*.45*S,Y-.16,r*.45*C],[r*.8*S,Y-.13,r*.8*C],[r*S,Y+.0,r*C],[R*S,Y+.13,R*C]],.017,c,.8,5);g.turn(R*S,Y+.12,R*C,[[0,.02],[.03,.06],[.045,.075],[.045,0]],c,.8,8);g.candle(R*S,Y+.16,R*C,.17+.07*g.r(),.022,g.r()<.93);drop(g,R*S,Y+.1,R*C,1)}
 // Strings of glass from ring to ring, and drops below.
 for(const [r0,y0,r1,y1,n] of [[1.5,y+.05,1.0,y+.76,18],[1.0,y+.8,.5,y+1.4,12],[.5,y+1.44,.06,y+1.75,8]])for(let i=0;i<n;i++){const a=i*TAU/n;for(let j=1;j<6;j++){const t=j/6,r=r0+(r1-r0)*t,Y=y0+(y1-y0)*t-.24*sin(PI*t);bead(g,r*sin(a),Y,r*cos(a),.021)}}
 for(let i=0;i<24;i++){const a=(i+.5)*TAU/24;drop(g,1.55*sin(a),y-.05,1.55*cos(a),i%2?.8:1.25)}for(let i=0;i<12;i++){const a=i*TAU/12;drop(g,.24*sin(a),y+.12,.24*cos(a),1.3);drop(g,1.02*sin(a),y+.73,1.02*cos(a),.9)}drop(g,0,y-.33,0,2.2);
 g.chain(0,y+1.7,top,0,.075);g.turn(0,top-.14,0,[[0,.06],[.04,.2],[.12,.32],[.14,.34]],c,.8,14,0,true);
}
const bead=(g,x,y,z,r)=>g.turn(x,y-r,z,[[0,0],[r,r],[r*2,0]],0xa9c6cc,1,4);
const drop=(g,x,y,z,s)=>{g.turn(x,y-.13*s,z,[[0,0],[.045*s,.026*s],[.12*s,0]],0xa9c6cc,1,4);g.rod([x,y-.02*s,z],[x,y+.03,z],.003,brass,.7,3)};
// A paper streamer that curls along the way from a to b, or lies in loops.
export function streamer(g,a,b,c,{turns=5,r=.07,w=.022}={}){const at=(u,v)=>{const q=u*turns*TAU;return [a[0]+(b[0]-a[0])*u+r*sin(q),a[1]+(b[1]-a[1])*u+w*(v-.5)*2+r*.4*abs(cos(q)),a[2]+(b[2]-a[2])*u+r*cos(q)]};for(const flip of [false,true])g.sheet(turns*8,1,at,c,.1,{flip})}
export function cello(g){
 const c=0x7a3c1c;g.turn(0,.16,0,[[0,0,0],[.02,.14,.08],[.12,.225,.1],[.26,.2,.1],[.38,.14,.095],[.46,.145,.095],[.58,.175,.1],[.68,.15,.09],[.74,.05,.05],[.75,0,0]],c,.75,16,0,true);g.rod([0,0,0],[0,.18,0],.007,iron,.7,4);g.rod([0,.86,.05],[0,1.42,.0],.02,0x1d1614,.4,5);g.box(0,.62,.12,.05,.5,.012,0x1d1614,.4);g.box(0,.5,.13,.1,.05,.01,0xb99a66,.2);for(let i=0;i<4;i++)g.rod([-.018+i*.012,.3,.13],[-.01+i*.006,1.4,.03],.0016,0xc8c4b0,.8,3);g.ring(0,1.46,-.02,.03,.014,c,.6,9);for(const s of [-1,1])for(const y of [1.36,1.41])g.rod([0,y,0],[s*.06,y+.01,0],.007,0x1d1614,.4,4);for(const s of [-1,1])g.line([[s*.07,.42,.1],[s*.085,.5,.105],[s*.07,.58,.1]],.006,0x120c0a,0,3);
}
// Diamonds of wine red and ochre over the waxed boards. They only colour what is
// drawn below them, so the wood, its light and its mirror image stay. One draw call.
export function diamonds(root,x0,z0,x1,z1,w,d,y=.005){
 const g=new Carve(),nx=round((x1-x0)/w),nz=round((z1-z0)/d);w=(x1-x0)/nx;d=(z1-z0)/nz;
 const a=[.98,.33,.4],b=[1.25,1.02,.62],put=(p,c)=>{const i=g.pos.length/3;for(const [x,z] of p){g.pos.push(min(x1,max(x0,x)),y,min(z1,max(z0,z)));g.norm.push(0,1,0);g.colors.push(...c);g.uv.push(0,0);g.finish.push(0);g.swing.push(0,0)}for(let k=2;k<p.length;k++)g.indices.push(i,i+k-1,i+k)};
 const e=.965,cell=(x,z,c)=>{const k=.9+.2*abs(sin(x*7.1+z*3.7)*43.7%1),q=c.map(v=>v*k);put([[x-w/2*e,z],[x,z+d/2*e],[x+w/2*e,z],[x,z-d/2*e]],q)};
 for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++){cell(x0+i*w,z0+j*d,a);if(i<nx&&j<nz)cell(x0+(i+.5)*w,z0+(j+.5)*d,b)}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(g.pos,3));geo.setAttribute('normal',new T.Float32BufferAttribute(g.norm,3));geo.setAttribute('color',new T.Float32BufferAttribute(g.colors,3));geo.setIndex(g.indices);
 const m=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,fog:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,blending:T.CustomBlending,blendSrc:T.DstColorFactor,blendDst:T.SrcColorFactor}));m.name='Diamonds';m.renderOrder=1.5;m.layers.set(1);root.add(m);return m;
}
