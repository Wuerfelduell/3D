import {PI,TAU,rnd,tint} from './carve.js';
import {ease,blend,cloud,crumb,openBook,penholder} from './clue-models3.js';
import {inkpot} from './clue-models5.js';
import {page} from './clue-models6.js';
import {quill} from './clue-models7.js';
// The clues of case 9. Metres, y up, resting on y = 0, front towards +z.
const {sin,cos,abs,max,min,hypot,floor}=Math,mix=(a,b,k)=>a+(b-a)*k;
const brass=0xc08a3a,gold=0xe8b95c,walnut=0x6e4228,red=0x8a1c26,darkRed=0x3a0a12;
// --- Packed lenses ---------------------------------------------------------------------
// One open case: every bed a clean hollow with a brass ring, nothing in any of them.
function lensCase(g,W,D,beds){
 const H=.12,t=.014;
 g.wear('wood',2.4,()=>{g.beam(0,.007,0,W,.014,D,walnut,.6,{b:.003});for(const s of [-1,1]){g.beam(0,H/2,s*(D/2-t/2),W,H,t,walnut,.7,{b:.004,edge:1.5});g.beam(s*(W/2-t/2),H/2,0,t,H,D-t*2,walnut,.7,{b:.004,edge:1.5})}});
 for(const x of [-1,1])for(const z of [-1,1])g.wear('brass',6,()=>g.beam(x*(W/2-.016),H-.012,z*(D/2-.004),.04,.028,.012,gold,2.72,{b:.002}));g.wear('brass',6,()=>g.beam(0,H-.026,D/2+.002,.034,.04,.006,gold,2.74,{b:.0015}));
 // The bed is one cloth: it dips where the lenses lay.
 const dip=(x,z)=>{let y=0,rim=0;for(const [a,b,q] of beds){const d=hypot(x-a,z-b)/q;y=max(y,ease(1.04,.8,d));rim=max(rim,ease(.3,0,abs(d-1.02)))}return [y,rim]};
 g.grid(34,14,(u,v)=>{const x=(u-.5)*(W-t*2),z=(.5-v)*(D-t*2),[y]=dip(x,z);return [x,H-.022-.046*y,z]},{cell:'wool',uv:(u,v)=>[u*5,v*3],hue:(u,v)=>{const [y,k]=dip((u-.5)*(W-t*2),(.5-v)*(D-t*2));return blend(blend(red,darkRed,y*.85),0xb83a44,k*.5)},finish:.14});
 for(const [a,b,q] of beds){g.rotate(a,H-.0205,b,PI/2,0,0,()=>g.ring(0,0,0,q*1.03,.0036,gold,2.8,18));g.grid(1,1,(u,v)=>[a+(u-.5)*q*.7,H-.0195,b+q*1.17+(.5-v)*.011],{cell:'brass',hue:0xe0c080,finish:2.75})}
 // The lid stands open at the back, lined with the same velvet.
 g.rotate(0,H,-D/2+.004,-.3,0,0,()=>{g.wear('wood',2.4,()=>{g.beam(0,D/2,-.012,W,D,.014,walnut,.6,{b:.003});for(const s of [-1,1]){g.beam(s*(W/2-t/2),D/2,.014,t,D,.04,walnut,.7,{b:.003,edge:1.5});g.beam(0,D/2+s*(D/2-t/2),.014,W-t*2,t,.04,walnut,.7,{b:.003,edge:1.5})}});
  g.grid(18,6,(u,v)=>{const p=sin(u*PI*6)*sin(v*PI*3);return [(u-.5)*(W-t*2),t+v*(D-t*2),.002+.007*p*p]},{cell:'wool',uv:(u,v)=>[u*4,v*3],hue:(u,v)=>blend(darkRed,red,.35+.65*abs(sin(u*PI*6)*sin(v*PI*3))),finish:.18})});
 for(const s of [-1,1])g.rod([s*(W/2-.03),H-.01,-.0],[s*(W/2-.03),H+.105,-D/2-.016],.0022,brass,2.7,5);
}
export function lenses(g){
 g.at(-.36,0,-.02,.05,()=>lensCase(g,.66,.34,[[-.215,.05,.082],[.0,.045,.095],[.215,.05,.082],[-.12,-.095,.044],[.12,-.095,.044]]));
 g.at(.38,0,.0,-.12,()=>lensCase(g,.52,.32,[[-.145,.01,.09],[.07,.045,.062],[.19,-.06,.046],[.055,-.095,.04]]));
 // The polishing cloth, folded edge to edge. He was in no hurry.
 for(let i=0;i<3;i++)g.wear('linen',4,()=>g.beam(.035,.006+i*.009,.225,.13,.008,.085,[0xd8d2c0,0xe4dfd0,0xeeeadd][i],.05,{b:.003}));
}
// Slippers, side by side, their toes to the door (+z).
export function slippers(g){
 for(const s of [-1,1])g.at(s*.068,0,0,s*.02,()=>{const out=z=>(.036+.012*ease(-.1,.08,z))*Math.sqrt(max(.0004,1-Math.pow(abs(z+.002)/.142,5)));
  g.grid(18,1,(u,v)=>{const z=mix(-.14,.138,u);return [out(z)*(v*2-1)+s*.004*sin(z*14),.012,z]},{turned:true,cell:'leather',hue:0x2a1a12,finish:.3});
  for(const q of [-1,1])g.grid(18,2,(u,v)=>{const z=mix(-.14,.138,u);return [q*out(z)*(1+.03*v)+s*.004*sin(z*14),v*(.014+(z<-.06?.02*ease(-.06,-.13,z):0)),z]},{turned:q<0,cell:'leather',uv:(u,v)=>[u*2,v*.3],hue:0x4a2c1a,finish:.35});
  // The upper covers only the front, red plush with a worn seam and a small star.
  g.grid(12,9,(u,v)=>{const z=mix(-.022,.137,v),a=u*PI,w=out(z)*1.04,h=.02+.046*cos((v-.1)*1.35)*ease(1,.86,v)+.004*(1-v);return [w*cos(a)+s*.004*sin(z*14),.012+h*sin(a)**.8,z]},{turned:true,cell:'wool',uv:(u,v)=>[u*2,v*2],hue:(u,v)=>blend(0x7a3a20,0xb8683a,.35+.5*sin(u*PI)-.3*crumb(u*9,v*9)),finish:.16});
  g.tube(Array.from({length:11},(_,i)=>{const a=i*PI/10,w=out(-.022)*1.05;return [w*cos(a)+s*.004*sin(-.3),.014+.066*sin(a)**.8,-.022]}),.0042,{steps:14,sides:5,cell:'wool',hue:0xd8a060,finish:.2});
  for(let i=0;i<4;i++)g.rotate(s*.002,.079,.025,-.3,i*PI/4,0,()=>g.beam(0,0,0,i%2?.014:.026,.0012,.0024,gold,2.7,{b:.0003}));
  g.grid(8,5,(u,v)=>[(u-.5)*.06,.0135+.004*abs(u-.5),mix(-.128,-.02,v)],{turned:true,cell:'linen',hue:0x7a6448,finish:.05})});
}
// --- The desk ------------------------------------------------------------------------------
export function letters(g){
 const head=(i,x,y,z,a)=>g.rotate(x,y,z,0,a,0,()=>{page(g,i%2?'lines':'draft',0,0,0,0,.15,.2,.006);g.grid(4,1,(u,v)=>[(u-.5)*.085-.018,.0022+.0012*sin((u*.57+.1)*6),-.1+.007+(1-v)*.031],{cell:'heads',uv:(u,v)=>[u,1-(i+.96-v*.92)/4],hue:0xfff6e2,finish:.03})});
 // They lie on his writing case, clear of the maps that cover the desk.
 const T=.072;g.wear('leather',3,()=>g.beam(0,T/2,0,.5,T,.275,0x2c3a44,.5,{b:.006,edge:1.5}));for(const x of [-1,1])for(const z of [-1,1])g.wear('brass',6,()=>g.beam(x*.238,T-.004,z*.126,.034,.012,.034,gold,2.74,{b:.002}));
 head(0,-.15,T,.012,.24);head(1,-.05,T+.0024,-.015,.09);head(2,.05,T+.0048,-.03,-.1);head(3,.145,T+.0072,-.022,-.28);
 inkpot(g,-.31,.09);quill(g,.12,T+.007,.1,.35,.95);
 for(let i=0;i<3;i++){const x=[-.29,.29,.0][i],z=[.17,.13,.19][i],q=[.026,.021,.018][i];g.grid(9,7,(u,v)=>{const a=u*TAU,b=(v-.5)*PI,n=1+.35*(crumb(u*7+i*3,v*6)-.5);return [x+q*n*cos(b)*sin(a),q*.86+q*n*sin(b)*.86,z+q*n*cos(b)*cos(a)]},{cell:'lines',uv:(u,v)=>[u*.6,v*.5],hue:0xf6ecd6,finish:.03})}
}
export function blotter(g){
 g.wear('leather',3,()=>g.beam(0,.004,0,.36,.008,.25,0x24403c,.5,{b:.002,edge:1.4}));g.grid(6,4,(u,v)=>[(u-.5)*.325,.0088+.0008*sin(u*5+v*3),(.5-v)*.215],{cell:'blotter',hue:0xfff6e6,finish:.02});for(const x of [-1,1])for(const z of [-1,1])g.wear('brass',6,()=>g.beam(x*.163,.009,z*.108,.042,.006,.042,gold,2.72,{b:.0015}));
 // A shaving mirror leans on two books: in it the writing can be read.
 g.at(.02,0,-.2,0,()=>{g.wear('leather',4,()=>{g.beam(.0,.016,-.05,.23,.032,.15,0x5a2a24,.35,{b:.004});g.beam(.01,.046,-.055,.2,.027,.14,0x2a3e50,.35,{b:.004})});
  g.rotate(0,.008,.052,-.42,0,0,()=>{const R=.105;g.grid(36,3,(u,v)=>{const a=u*TAU;return [R*v*sin(a)*1.25,R+R*v*cos(a),0]},{turned:true,cell:'blotter',uv:(u,v)=>[.5-.46*v*sin(u*TAU),.5+.46*v*cos(u*TAU)],hue:0xdce8ea,finish:.9});
   g.tube(Array.from({length:41},(_,i)=>{const a=i*TAU/40;return [(R+.004)*sin(a)*1.24,R+(R+.004)*cos(a),.001]}),.0075,{steps:40,sides:7,cell:'brass',hue:brass,finish:2.76});g.rotate(0,-.004,0,PI/2,0,0,()=>g.turn(0,0,0,[[0,0]],brass,2.7,6));g.wear('wood',2,()=>g.beam(0,R,-.006,R*1.9,R*1.4,.006,walnut,.4))})});
}
// --- The newest chart --------------------------------------------------------------------------
export const chartSize=[.98,1.12];
export function chart(g){
 const [W,H]=chartSize;g.grid(14,18,(u,v)=>[(u-.5)*W,(v-.5)*H,.012*sin(u*5+1)*(1-v)+.03*ease(.16,0,v)*sin(v*30+.4)+.006*sin(v*8)],{cell:'chart',hue:0xffffff,finish:.12});g.grid(1,1,(u,v)=>[(.5-u)*W,(v-.5)*H,-.012],{cell:'linen',hue:0xc8b890,finish:.05});
 for(const s of [-1,1]){g.wear('wood',2,()=>g.rotate(0,s*H/2,0,0,0,PI/2,()=>g.turn(0,-W/2-.03,0,[[0,.017],[W+.06,.017]],walnut,.6,12)));for(const q of [-1,1])g.ball(q*(W/2+.045),s*H/2,0,.026,gold,2.78,10)}
 g.tube([[-W*.36,H/2+.014,0],[0,H/2+.2,-.03],[W*.36,H/2+.014,0]],.0045,{steps:2,sides:5,cell:'wool',hue:0x8a2a30,finish:.3});g.ball(0,H/2+.2,-.03,.014,gold,2.8,8);
 // A pair of compasses still sticks in it, the point in the crater.
 g.at(.24,-.3,.02,0,()=>{for(const s of [-1,1])g.rod([0,.17,.085],[s*.045+.0,0,-.004],.0036,gold,2.75,6);g.ball(0,.175,.087,.011,brass,2.8,8);g.rod([0,.18,.088],[0,.205,.096],.0048,brass,2.7,7)});
}
// --- The hidden ledger: open, upright, its middle at y = 0 ------------------------------------------
export function starLedger(g){
 const W=.56,H=.36,P=W/2,bow=t=>.05*ease(0,.24,t)-.012*ease(.4,1,t);for(const s of [-1,1])g.grid(16,6,(u,v)=>{const t=s<0?1-u:u;return [s*t*P,(v-.5)*H*(1+.03*t),bow(t)+.02*ease(.8,1,t)*ease(.3,0,v)]},{cell:'ledger',uv:(u,v)=>[(s>0?.5:0)+u*.5,v],hue:0xffffff,finish:0});
}
// --- Star glass at the rim of the crater -----------------------------------------------------------
export const shards=(()=>{const r=rnd(931),out=[];for(let i=0;i<13;i++){const a=r()*TAU,d=i?(.12+r()*.55):0;out.push({x:d*cos(a)*1.15,z:d*sin(a)*.8,h:i?.05+r()*r()*.16:.27,q:i?.012+r()*.02:.036,a:r()*TAU,k:(i?.25+r()*.95:.24),lie:i>7})}return out})();
export function shard(g,h,q,seed=1,glow=4.2){
 const r=rnd(seed*17+3),n=5,ring=(y,k)=>Array.from({length:n},(_,i)=>{const a=i*TAU/n+.3*(r()-.5);return [q*k*cos(a)*(.75+r()*.5),y,q*k*sin(a)*(.6+r()*.4)]}),A=ring(-h*.12,.7),B=ring(h*.38,1.05),top=[q*.4*(r()-.5),h,q*.3*(r()-.5)];
 for(let i=0;i<n;i++){const j=(i+1)%n,c=[0x3fc8c0,0xa8fff2,0x1f7a86,0xe8fffc,0x59d8d0][(i+seed)%5];g.facet([A[i],A[j],B[j],B[i]],[0,h*.2,0],tint(c,.8),glow-.05);g.facet([B[i],B[j],top],[0,h*.3,0],c,glow+.12)}
}
export function rim(g){
 const r=rnd(932);for(const [i,s] of shards.entries())g.rotate(s.x,s.lie?.012:.0,s.z,s.lie?1.45:s.k*cos(s.a),s.a,s.lie?0:s.k*sin(s.a),()=>shard(g,s.h,s.q,i+1,4.16));
 // Burnt earth thrown up around the largest one, and grass that leans away from it.
 for(let i=0;i<30;i++){const a=r()*TAU,d=.05+r()*.26,q=.012+r()**2*.03,x=d*cos(a),z=d*sin(a),e=r()*TAU,c=tint([0x3a342e,0x4a4438,0x34383a][i%3],.7+r()*.6),n=5,at=(k,y,s)=>{const w=e+k*TAU/n,m=q*s*(.75+.5*abs(sin(k*2.4+i)));return [x+m*cos(w),y,z+m*sin(w)*.8]},top=[x+q*.2,q*.75,z-q*.15];
  for(let k=0;k<n;k++){const o=[x,-q,z];g.facet([at(k,-.004,1.15),at((k+1)%n,-.004,1.15),at((k+1)%n,q*.5,.85),at(k,q*.5,.85)],o,tint(c,.8),0);g.facet([at(k,q*.5,.85),at((k+1)%n,q*.5,.85),top],o,c,0)}}
 for(let i=0;i<210;i++){const a=r()*TAU,d=.2+r()**.7*.85,x=d*cos(a)*1.15,z=d*sin(a)*.85,h=.07+r()*.15,k=.3+.5*r(),b=a+(r()-.5)*.8,w=.006+r()*.005,c=tint([0x7a8a5a,0x9a986a,0x5e7462,0xaaa072][i%4],.6+r()*.5),s=sin(b)*w,t=cos(b)*w,X=cos(b)*h*k,Z=sin(b)*h*k;
  g.facet([[x-s,-.01,z+t],[x+s,-.01,z-t],[x+s*.7+X*.35,h*.6,z-t*.7+Z*.35],[x-s*.7+X*.35,h*.6,z+t*.7+Z*.35]],[x-X,h*.3,z-Z],c,.08);g.facet([[x-s*.7+X*.35,h*.6,z+t*.7+Z*.35],[x+s*.7+X*.35,h*.6,z-t*.7+Z*.35],[x+X,h*.98,z+Z]],[x-X,h*.3,z-Z],tint(c,1.35),.08)}
}
// --- The goods yard ----------------------------------------------------------------------------------
// Three posters on the boards, front towards +z, the middle at y = 0.
export function posters(g){
 const one=(x,y,a,curl,k)=>g.rotate(x,y,.004+k*.003,0,0,a,()=>{const W=.42,H=.6;g.grid(12,14,(u,v)=>[(u-.5)*W,(v-.5)*H,.002+.0025*sin(u*9+x*7)*sin(v*8)+curl*ease(.74,1,u)*ease(.3,0,v)+.03*abs(curl)*ease(.3,0,u)*ease(.86,1,v)*4],{cell:'poster',hue:(u,v)=>blend(0xffffff,0xb8a888,.5*ease(.45,.8,cloud(u*4+k*3,v*4))),finish:.1});for(const [p,q] of [[-.17,.27],[.17,.27],[-.17,-.27]])g.ball(p,q,.006,.0055,0x5a5c60,2.55,6,.0055,.003)});
 one(-.49,.02,.03,.05,0);one(0,-.03,-.025,.012,1);one(.5,.04,.05,.075,2);
 // Remains of older bills under them, and paste that has run down.
 const r=rnd(933);for(let i=0;i<9;i++){const x=(r()-.5)*1.5,y=(r()-.5)*.75,w=.05+r()*.12,h=.04+r()*.12;g.facet(Array.from({length:6},(_,j)=>{const a=j*TAU/6;return [x+w*cos(a)*(.5+r()*.5),y+h*sin(a)*(.5+r()*.5),.0025]}),[x,y,-1],[0xb8a880,0x8a7e66,0xc8bc98][i%3],.05)}
}
// The crate it lies on is part of it: top at y = 0, .8 high.
export function ticket(g){
 g.wear('wood',1.6,()=>{for(let i=0;i<4;i++){g.beam(0,-.014,-.225+i*.15,.74,.028,.144,tint(0x7a5c3c,.85+i%3*.12),.15,{b:.004,edge:1.35});}for(const s of [-1,1])for(let i=0;i<5;i++){g.beam(0,-.1-i*.152,s*.285,.7,.146,.022,tint(0x6a4e34,.85+(i*2)%3*.1),.15,{b:.004,edge:1.35});g.beam(s*.345,-.1-i*.152,0,.022,.146,.55,tint(0x5e4630,.85+i%3*.1),.15,{b:.004,edge:1.35})}for(const x of [-1,1])for(const z of [-1,1])g.beam(x*.335,-.415,z*.302,.075,.77,.02,0x8a6a46,.15,{b:.004,edge:1.35})});
 page(g,'slip',.108,.0024,.03,-.24,.13,.09,.008);g.rotate(-.045,.0035,.045,0,.16,0,()=>{g.beam(0,0,0,.135,.0022,.071,0xc09a5c,.1,{b:.0004});g.grid(1,1,(u,v)=>[(u-.5)*.134,.0013,(.5-v)*.07],{cell:'ticket',hue:0xffffff,finish:.12})});
 g.tube([[.002,.006,.07],[.02,.009,.045],[.048,.006,.02],[.044,.005,.014],[.024,.0085,.038]],.0009,{steps:12,sides:4,cell:'tin',hue:0xd0d4d8,finish:2.85});
 // A lump of coal keeps the wind off.
 const r=rnd(934),n=6,B=Array.from({length:n},(_,k)=>{const a=k*TAU/n;return [-.135+.034*cos(a)*(.8+r()*.4),.004,.02+.028*sin(a)*(.8+r()*.4)]}),U=B.map(([x,,z])=>[mix(-.135,x,.7),.02+r()*.014,mix(.02,z,.7)]);for(let k=0;k<n;k++){const j=(k+1)%n;g.facet([B[k],B[j],U[j],U[k]],[-.135,.01,.02],[0x16171c,0x24262e][k%2],.7);g.facet([U[k],U[j],[-.132,.042,.018]],[-.135,.01,.02],[0x2a2c34,0x14151a][k%2],.8)}
}
// --- Only for the notebook ------------------------------------------------------------------------------
export function barrel(g,x,z,s=1){
 g.at(x,0,z,.3,()=>{const R=.05*s,H=.13*s,q=v=>R*(1+.2*sin(v*PI));g.grid(18,7,(u,v)=>{const a=u*TAU,k=q(v)*(1+.02*(floor(u*18)%2));return [k*sin(a),H*v,k*cos(a)]},{cell:'wood',uv:(u,v)=>[u*4,v],hue:(u,v)=>tint(0x7a4a2a,.8+.35*(floor(u*18+.01)%3)/2),finish:.4});for(const v of [.1,.28,.72,.9])g.turn(0,H*v-.003*s,0,[[0,q(v)+.001],[.007*s,q(v)+.0015]],0x8a8e94,2.6,18);g.turn(0,H*.95,0,[[0,R*.95],[.001,0]],0x5a3820,.3,18);g.turn(0,H*.52,0,[[0,0]],0x3a0a0a,1.2,5)});
}
export function silver(g){
 g.grid(16,12,(u,v)=>[(u-.5)*.5,.002+.01*abs(sin(u*8+v*5))*ease(.15,.45,hypot(u-.5,v-.5)),(.5-v)*.36],{cell:'wool',uv:(u,v)=>[u*3,v*2],hue:(u,v)=>blend(0x1a1c2c,0x3a3e58,abs(sin(u*8+v*5))),finish:.1});
 const edge=a=>.105+.014*sin(a*3+1)+.008*sin(a*7);g.rotate(0,.018,0,.04,.2,.03,()=>{g.grid(40,5,(u,v)=>{const a=u*TAU,q=edge(a)*v;return [q*sin(a)*1.15,.004*sin(q*70+a*2)*v-.007*ease(.86,1,v),q*cos(a)]},{turned:true,cell:'tin',uv:(u,v)=>[.5+v*.5*sin(u*TAU),.5+v*.5*cos(u*TAU)],hue:(u,v)=>{const a=u*TAU,q=edge(a)*v,x=q*sin(a)*1.15,z=q*cos(a),head=hypot(x-.012,(z+.047)*.9)<.018,body=abs(x-.012-.1*(z+.02)*.3)<.02+.13*(z+.03)*.35&&z>-.03&&z<.07;return head||body?0x08080e:0xd8e0e6},finish:(u,v)=>2.88});g.grid(40,1,(u,v)=>{const a=u*TAU,q=edge(a);return [q*sin(a)*1.15,-.007-.006*v,q*cos(a)]},{cell:'tin',hue:0xa8b2ba,finish:2.8})});
}
// The outline of a man, laid on the silver: the shadow has more edge than the plate has corners.
export function shadowIn(g){
 const p=(q)=>g.facet(q.map(([x,z])=>[x*cos(.2)+z*sin(.2),.0275,-x*sin(.2)+z*cos(.2)]),[0,-1,0],0x050509,.5);
 const o=(x,z,a,b,n=14)=>p(Array.from({length:n},(_,i)=>[x+a*cos(i*TAU/n),z+b*sin(i*TAU/n)]));o(.004,-.055,.014,.018);o(.004,-.064,.026,.0045);p([[-.011,-.082],[.019,-.082],[.021,-.064],[-.013,-.064]]);
 p([[-.004,-.044],[.012,-.044],[.033,-.03],[.036,-.022],[.022,.012],[-.014,.012],[-.028,-.022],[-.025,-.03]]);p([[-.014,.01],[.022,.01],[.034,.05],[-.026,.05]]);p([[-.014,.048],[.0,.048],[-.004,.086],[-.013,.086]]);p([[.008,.048],[.022,.048],[.021,.086],[.012,.086]]);
 p([[-.027,-.029],[-.018,-.02],[-.034,.026],[-.041,.022]]);p([[.035,-.029],[.026,-.02],[.042,.026],[.049,.022]]);
}
export function yarn(g){
 const r=rnd(941),R=.062;g.ball(0,R,0,R*.93,0x9aa6b8,2.5,14);for(let k=0;k<26;k++){const a=r()*PI,b=r()*TAU,q=R*(.97+r()*.05),ca=cos(a),sa=sin(a),cb=cos(b),sb=sin(b);g.tube(Array.from({length:17},(_,i)=>{const t=i*TAU/16,x=q*cos(t),y=q*sin(t);return [x*cb-y*ca*sb,R+y*sa,x*sb+y*ca*cb]}),.0026,{steps:18,sides:4,cell:'tin',hue:[0xe8eef8,0xc8d2e4,0xb8c0d8][k%3],finish:2.94})}
 g.tube([[.03,.01,.055],[.09,.003,.075],[.15,.003,.03],[.12,.003,-.03],[.17,.003,-.06],[.23,.003,-.02],[.21,.003,.06]],.0023,{steps:40,sides:5,cell:'tin',hue:0xf0f4ff,finish:4.1});for(const [x,z] of [[-.13,.05],[-.155,-.02]])g.rotate(x,.006,z,PI/2,.4+x*3,0,()=>g.turn(0,-.09,0,[[0,.0008],[.02,.0028],[.17,.003],[.175,.006],[.182,.004],[.184,0]],0xd8c8a0,.6,8));
}
export function bellMouth(g){
 // A small bell on its side, its mouth to the viewer. The star is cast into the inside.
 g.rotate(0,.128,-.02,PI/2-.12,0,0,()=>{const prof=[[.0,.125],[.012,.13],[.05,.1],[.12,.078],[.17,.066],[.19,.04],[.2,0]].map(([y,q])=>[-y+.1,q]);g.turn(0,0,0,prof.toReversed(),0x8a5a30,2.62,30);g.turn(0,0,0,[[.1,.125],[.101,.115],[.05,.092],[-.02,.07],[-.07,.055]],0x5a3820,2.4,30);
  g.turn(0,-.06,0,[[0,.056],[.001,0]],0x2a1a10,2.3,24);g.rotate(0,-.055,0,-PI/2,0,0,()=>{for(let i=0;i<8;i++)g.rotate(0,0,0,0,0,i*TAU/8,()=>{const l=i%2?.024:.05;g.facet([[-.0055,.004,.002],[.0055,.004,.002],[0,l,.001]],[0,0,-1],0xc8fff4,5.2)});});g.rod([0,-.05,0],[.012,.06,.02],.004,0x3a3c40,2.4,6);g.ball(.013,.07,.022,.016,0x4a4c50,2.6,10)});
 g.grid(18,12,(u,v)=>[(u-.5)*.6,.002+.02*abs(sin(u*7+v*6))*ease(.15,.42,hypot(u-.5,v-.5)),(.5-v)*.4],{cell:'wool',uv:(u,v)=>[u*3,v*2],hue:(u,v)=>blend(0x1c1424,0x4a3458,abs(sin(u*7+v*6))),finish:.1});
}
export function gift(g){
 g.grid(16,12,(u,v)=>[(u-.5)*.46,.002+.016*abs(sin(u*9+v*4))*ease(.12,.4,hypot(u-.5,v-.5)),(.5-v)*.34],{cell:'linen',uv:(u,v)=>[u*3,v*2],hue:(u,v)=>blend(0x4a3a4c,0x8a7a84,abs(sin(u*9+v*4))),finish:.06});
 g.rotate(-.075,.022,.01,.15,.5,PI/2+.05,()=>shard(g,.17,.026,3,4.3));g.rotate(.05,.012,.06,.1,-.7,PI/2,()=>shard(g,.07,.014,5,4.3));g.rotate(.09,.012,-.045,0,.9,PI/2,()=>shard(g,.055,.012,8,4.3));
}
