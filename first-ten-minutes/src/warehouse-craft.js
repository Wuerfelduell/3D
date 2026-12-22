// What stands and hangs in warehouse 7: racks, freight, the choir's robes and
// cloths, lattice windows, roof timbers. Written into Stone builders, like the docks.
import {PI,TAU,tint} from './carve.js';
import {iron,brass,crate,barrel} from './iron.js';
import {sack,coil,drape} from './life.js';
import {beam,bolt,timber,wet,rope,rust} from './docks-craft.js';
const {sin,cos,sqrt,abs,max,min,floor,round,hypot}=Math;
export const oak=0x6b523a,linen=0x8d8f78,robe=0x74827e;
// A long flat freight box with battens, for sitting, stacking and altars.
export function chest(g,x,y,z,w,h,d,turn=0,c=oak){
 g.at(x,y,z,turn,()=>{
  g.box(0,h/2,0,w-.05,h-.04,d-.05,0x1c1612);const n=max(2,round(h/.2)),m=max(2,round(d/.21));
  for(const s of [-1,1]){for(let i=0;i<n;i++){g.box(0,(i+.5)*h/n,s*(d/2-.02),w-.02,h/n-.012,.03,tint(c,.68+g.r()*.5),-2);g.box(s*(w/2-.02),(i+.5)*h/n,0,.03,h/n-.012,d-.04,tint(c,.66+g.r()*.5),-2)}
   for(const u of w>1.5?[-1,0,1]:[-1,1])g.box(u*(w/2-.09),h/2,s*(d/2+.006),.1,h,.03,tint(c,.95+g.r()*.3),-2)}
  for(let i=0;i<m;i++)g.box(0,h-.012,-d/2+(i+.5)*d/m,w,.03,d/m-.012,tint(c,.8+g.r()*.5),-2);
  for(const s of [-1,1])for(const u of [-1,1])bolt(g,u*(w/2-.09),h-.07,s*(d/2+.02),.012,0x15181a);
 });
}
// Open rack against a wall that faces +z. Three boards, l wide, d deep.
export function rack(g,l,d,h,seed){
 const n=max(1,round(l/1.9));
 for(let i=0;i<=n;i++)for(const z of [.08,d-.08])g.box(-l/2+i*l/n,h/2,z,.1,h,.1,tint(timber,.8+g.r()*.3),-2);
 const levels=[.22,1.3,2.3].filter(y=>y<h-.3);
 for(const y of levels)for(let i=0;i<4;i++)g.box(0,y,(i+.5)*d/4,l+.08,.05,d/4-.012,tint(wet,.8+g.r()*.6),-2);
 for(let i=0;i<n;i++)g.rotate(-l/2+(i+.5)*l/n,h/2,.06,0,0,(i%2?1:-1)*Math.atan2(l/n,h),()=>g.box(0,0,0,.07,hypot(l/n,h)*.96,.03,wet,-2));
 const put=[(x,y)=>{const s=.62+g.r()*.2;crate(g,x,y,d/2,min(s,d-.12),(g.r()-.5)*.14);return s},(x,y)=>{barrel(g,x,y,d/2,.3);return .66},(x,y)=>{sack(g,x,d/2+.04,y,0x6f6350,.86,g.r()*.2);return .6},(x,y)=>{chest(g,x,y,d/2,1.1,.36,d*.72,(g.r()-.5)*.08);if(g.r()<.6)chest(g,x+.05,y+.36,d/2,.8,.3,d*.6,(g.r()-.5)*.2);return 1.14},
  (x,y)=>{for(let i=0;i<3;i++)bottle(g,x-.2+i*.18,y,d*.4+g.r()*.25,.7+g.r()*.5);return .6},(x,y)=>{for(let i=0;i<5;i++)g.box(x+(g.r()-.5)*.04,y+.035+i*.06,d*.5,.34,.05,.26,tint([0x5d3a2c,0x3b4f4a,0x6e5f3e][i%3],.8+g.r()*.4),.05);return .5},(x,y)=>{coil(g,x,d/2,y);return .66}];
 let k=seed;for(const [j,y] of levels.entries())for(let x=-l/2+.4;x<l/2-.35;){const w=put[j===2?[2,4,5,6,3][k%5]:[0,1,3,2,0,1][k%6]](x+.02,y+.025);x+=w*(.98+g.r()*.12)+.08;k+=1+floor(g.r()*3)}
}
export function bottle(g,x,y,z,s=1,c=0x3f8078){g.turn(x,y,z,[[0,0],[0,.075],[.02,.085],[.12,.08],[.19,.03],[.26,.025],[.27,.036],[.29,.034],[.29,0]].map(([a,b])=>[a*s,b*s]),tint(c,.7+g.r()*.7),.85,9,0,true)}
// A choir robe on a hook: hood, cape and deep folds. Faces +z.
export function gown(g,x,y,z,seed,c=robe){
 const p=seed*2.3,L=1.52+.12*sin(seed*3.1);
 g.sway((a,b)=>[max(0,y-.4-b)*.02,seed],()=>g.at(x,y,z,.12*sin(seed*5),()=>{
  g.sheet(26,9,(u,v)=>{const a=(u-.5)*PI*1.12,h=1-v,w=.15+.15*h**.5+.07*h,f=1+(.05+.2*h)*sin(a*8+p)+.08*h*sin(a*13+p*2);return [w*sin(a)*f*1.06,-.24-L*h-.03*sin(a*5+p)*h,.05+w*.62*cos(a)*f]},c,.05,{ao:(u,v)=>{const a=(u-.5)*PI*1.12;return (.6+.5*sin(a*8+p+.4)*(1-v)**.4+.3*v)*(.7+.3*v)}});
  // Cape over the shoulders with its border, then the hood with a dark mouth.
  g.sheet(20,4,(u,v)=>{const a=(u-.5)*PI*1.15,h=1-v,w=.1+.2*h**.7;return [w*1.12*sin(a),-.14-.34*h-.02*sin(a*6+p),.07+w*.66*cos(a)*(1+.06*sin(a*7+p))]},tint(c,1.14),.05,{ao:(u,v)=>.62+.45*v+.16*sin(u*22+p)});
  let q=null;for(let i=0;i<=14;i++){const a=(i/14-.5)*PI*1.12,b=[.342*sin(a),-.484-.02*sin(a*6+p),.075+.205*cos(a)*(1+.06*sin(a*7+p))];if(q)g.rod(q,b,.009,0xa99a63,.4,3);q=b}
  g.sheet(14,8,(u,v)=>{const a=PI+(u-.5)*PI*1.42,t=v*PI*.5,w=.135*cos(t*.9)+.02;return [w*sin(a),-.22+.29*sin(t),.075+w*(.95*cos(a)+.3)]},tint(c,1.05),.05,{ao:(u,v)=>.6+.4*abs(u*2-1)+.2*v});
  g.ball(0,-.1,.13,.088,0x0a0f10,0,9,.1,.035);let r=null;for(let i=0;i<=12;i++){const a=i/12*TAU,b=[.08*sin(a),-.1+.108*cos(a),.172-.012*abs(sin(a))];if(r)g.rod(r,b,.013,tint(c,1.2),.05,4);r=b}
  g.turn(0,-.6,.292,[[-.03,0],[-.02,.03],[.02,.03],[.03,0]],brass,.8,8);
  g.line([[0,-.3,.24],[0,-.58,.29]],.005,brass,.7,3);
 }));
 g.rod([x,y+.06,z-.03],[x,y+.03,z+.09],.012,iron,.6,5);g.rod([x,y+.03,z+.09],[x,y+.08,z+.12],.011,iron,.6,5);
}
// Hanging cloth with the choir's eye, torn along its lower edge. Faces +z.
export function banner(g,w,h,{c=linen,ink=0x24403f,seed=1,scale=1,air=.08}={}){
 // The draught lifts it from below; its rail is this height.
 const rail=g.m.elements[13];g.sway(drape(0,(x,y)=>air*(Math.max(0,rail-y)/h)**1.4,(x,y)=>x*2.1+(rail-y)*1.7),()=>{
 const fold=(x,y)=>.045*sin(x*5.2+seed)*(1+.8*(-y/h))+.02*sin(x*11+y*2),tear=x=>.12*abs(sin(x*7.3+seed))+.16*abs(sin(x*3.1+seed*2))**3;
 g.sheet(26,12,(u,v)=>{const x=(u-.5)*w,y=-(h-tear(x))*(1-v);return [x,y,fold(x,y)]},c,.04,{ao:(u,v)=>{const x=(u-.5)*w;return .72+.3*cos(x*5.2+seed)*.6+.12*v-.25*max(0,.16-v)*3}});
 g.sheet(26,1,(u,v)=>{const x=(u-.5)*w,y=-(h-tear(x))*(1-v);return [-x,y,fold(-x,y)-.004]},tint(c,.55),.04);
 const R=min(w,h)*.33*scale,cy=-h*.46,pt=(x,y)=>[x,cy+y,fold(x,cy+y)+.008];
 const stroke=(pts,t)=>{for(let i=1;i<pts.length;i++){const [a,b]=pts[i-1],[c2,d]=pts[i],l=hypot(c2-a,d-b)||1,u=-(d-b)/l*t/2,v=(c2-a)/l*t/2;g.face(pt(a+u,b+v),pt(c2+u,d+v),pt(c2-u,d-v),pt(a-u,b-v),ink,.04,{to:[0,0,1]})}};
 const arc=(r,a,b,n)=>Array.from({length:n+1},(_,i)=>{const t=a+(b-a)*i/n;return [r*sin(t),r*cos(t)]});
 stroke(arc(R,0,TAU,40),R*.055);stroke(arc(R*.86,0,TAU,40),R*.02);
 for(const s of [-1,1])stroke(Array.from({length:19},(_,i)=>{const u=i/9-1;return [u*R*.74,s*R*.36*(1-abs(u)**1.9)]}),R*.05);
 stroke(arc(R*.26,0,TAU,22),R*.05);for(let i=0;i<9;i++)stroke([[-R*.13+i*R*.0325,-R*.1*sqrt(max(0,1-((i-4)/4.4)**2))],[-R*.13+i*R*.0325,R*.1*sqrt(max(0,1-((i-4)/4.4)**2))]],R*.034);
 for(let i=0;i<16;i++){const a=i*TAU/16,q=i%4?1.16:1.34;stroke([[R*1.05*sin(a),R*1.05*cos(a)],[R*q*sin(a),R*q*cos(a)]],R*(i%4?.03:.06))}
 });
}
// Tall round-headed lattice window in a wall that faces +z. The glass goes into
// its own builder, because moonlight has to pass it.
export function lattice(g,glass,x,y,w,spring,{sky=(X,Y)=>1,cell=.4,broken=()=>false}={}){
 const top=X=>spring+sqrt(max(0,w*w-(X-x)**2)),n=round(2*w/cell),q=2*w/n,m=floor((spring+w-y)/.5)+1;
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){
  const a=x-w+i*q,b=a+q,lo=y+j*.5,cut=X=>min(lo+.5,top(X));if(cut((a+b)/2)<=lo+.02||broken(i,j))continue;
  const k=.86+glass.r()*.3,c=sky((a+b)/2,lo+.25);// Corner panes may shrink to a triangle, so the normal is given, not computed.
  const e=glass.pos.length/3,h=tint(c,k);[[a,min(lo,top(a)),.94],[b,min(lo,top(b)),1],[b,cut(b),1.06],[a,cut(a),1]].forEach(([X,Y,o])=>glass.vertex(X,Y,-.16,0,0,1,h,1.2,X,Y,o));glass.indices.push(e,e+1,e+2,e,e+2,e+3);
 }
 for(let i=1;i<n;i++){const X=x-w+i*q,heavy=n%2===0?i===n/2:false,h=top(X);g.box(X,(y+h)/2,-.13,heavy?.09:.034,h-y,.06,0x1d2829,.3)}
 for(let Y=y+.5,j=1;Y<spring+w-.05;Y+=.5,j++){const l=Y>spring?sqrt(max(0,w*w-(Y-spring)**2)):w;g.box(x,Y,-.13,l*2,j%4===0?.075:.034,.055,0x1d2829,.3)}
 let p=null;for(let i=0;i<=18;i++){const a=PI*i/18,b=[x+(w-.03)*cos(a),spring+(w-.03)*sin(a),-.12];if(p)g.rod(p,b,.045,0x1d2829,.3,5);p=b}
 for(const s of [-1,1])g.box(x+s*(w-.03),(y+spring)/2,-.12,.08,spring-y,.09,0x1d2829,.3);
}
// One roof truss across the hall: tie beam, king post, rafters, struts, braces.
export function truss(g,t,x0,x1,z,y,rise,{post=true}={}){
 const m=(x0+x1)/2,b=(g,p,q,w,h,c)=>beam(g,[p[0],p[1],z],[q[0],q[1],z],w,h,c);
 b(g,[x0-.1,y],[x1+.1,y],.26,.34,timber);b(g,[m,y+.1],[m,y+rise-.1],.24,.24,timber);
 for(const s of [-1,1]){const e=s<0?x0:x1,L=(e-m);
  b(g,[e+s*.15,y+.1],[m,y+rise],.22,.3,wet);b(t,[m+s*.1,y+.35],[m+L*.5,y+rise*.5-.1],.18,.2,timber);b(t,[m+L*.5,y+.1],[m+L*.5,y+rise*.5],.16,.18,timber);b(t,[m+L*.52,y+.25],[m+L*.76,y+rise*.25],.14,.16,timber);
  if(post){g.box(e-s*.17,y/2,z,.3,y,.3,tint(timber,.9+g.r()*.2),-2);g.box(e-s*.17,.14,z,.38,.28,.38,0x59666c,.1);b(t,[e-s*.24,y-1.55],[e-s*1.7,y-.12],.18,.22,timber);
   for(const [u,v] of [[.17,y-.4],[.17,y-1.5]])for(const d of [-1,1])bolt(t,e-s*u,v,z+d*.155,.03,rust)}
  t.box(m+s*.0,y+.0,z+s*.18,.5,.24,.02,0x2b3338,.5);for(const u of [-.17,.17])bolt(t,m+u,y,z+s*.19,.025,rust);
 }
 t.box(m,y-.2,z,.34,.1,.34,0x2b3338,.5);
}
export function armillary(g,x,y,z,s=1){
 g.turn(x,y,z,[[0,.13],[.03,.13],[.05,.06],[.12,.025],[.2,.045],[.26,.02],[.34,.02]].map(([a,b])=>[a*s,b*s]),brass,.85,10,0,true);
 for(const [a,b] of [[0,0],[PI/2,0],[1.1,.5],[.5,1.2]])g.rotate(x,y+.56*s,z,a,b,0,()=>g.ring(0,0,0,.22*s,.009*s,brass,.85,20));
 g.rotate(x,y+.56*s,z,.4,0,.4,()=>g.rod([0,-.27*s,0],[0,.27*s,0],.008*s,brass,.85,4));g.ball(x,y+.56*s,z,.05*s,0x3f8078,.7,8);
}
export function chair(g){
 for(const s of [-1,1]){g.rod([s*.18,0,.18],[s*.17,.45,.17],.02,oak,0,5);g.rod([s*.18,0,-.2],[s*.19,.98,-.24],.021,oak,0,5)}
 g.box(0,.46,0,.42,.035,.42,tint(oak,1.1),-2);for(const y of [.62,.78,.93])g.box(0,y,-.215-(y-.45)*.05,.36,.07,.02,oak,-2);for(const y of [.18,.3])g.rod([-.18,y,.18],[.18,y,.18],.012,oak,0,4);
}
export function ropeRing(g,x,y,z){for(let i=0;i<4;i++)g.rotate(x,y,z+i*.012,0,0,i,()=>g.ring(0,-.02*i,0,.2+.012*i,.02,tint(rope,.8+.15*i),0,16));for(const s of [-1,1])g.rod([x+s*.05,y-.18,z+.03],[x+s*.08,y-.62,z+.03],.02,rope,0,5);g.rod([x,y+.19,z-.06],[x,y+.22,z+.08],.018,iron,.6,5)}
