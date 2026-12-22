import {PI,TAU,rnd,tint} from './carve.js';
import {ease,blend,cloud,crumb,openBook,penholder} from './clue-models3.js';
import {inkpot} from './clue-models5.js';
import {page} from './clue-models6.js';
// The clues of case 7. Metres, y up, resting on y = 0, front towards +z.
const {sin,cos,abs,max,min,hypot,floor}=Math,mix=(a,b,k)=>a+(b-a)*k;
const brass=0xc08a3a,gold=0xe8b95c,walnut=0x6e4228,dark=0x3a241a,weed=[0x6a9a3a,0x88b84c,0x4a7a30];
// A goose quill lying down, its nib towards -x.
export function quill(g,x,y,z,a,s=1,tilt=0){
 g.rotate(x,y,z,0,a,tilt,()=>{g.tube([[-.13*s,.001,0],[-.06*s,.004,0],[.05*s,.008,.004],[.14*s,.012,.016]],t=>.0022*(1-.6*t),{steps:9,sides:5,cell:'plain',hue:0xe4d8b8,finish:.7});g.tube([[-.13*s,.001,0],[-.122*s,.0012,0]],t=>.0004+.0016*t,{steps:2,sides:4,cell:'plain',hue:0x14141a,finish:.8});
  for(const q of [-1,1])g.grid(14,2,(u,v)=>{const X=mix(-.045,.15,u)*s,w=(q>0?.02:.013)*s*ease(0,.2,u)*(1-.55*u)*(1-.35*(crumb(u*34,q+3)>.72?1:0));return [X+v*w*.7,.0035+.009*u+.004*v*(1-v)*4+.001*sin(u*40),.004*ease(.4,1,u)+.012*u*u+q*v*w]},{turned:q>0,cell:'linen',uv:(u,v)=>[v*.5,u*3],hue:(u,v)=>blend(0xf4f0e2,0xb8b0a0,crumb(u*50,v*2+q)*.7),finish:.12})});
}
// --- The banker's desk. The glass itself is glassware, see evidence7.js ---------------
export const glassSize=[.038,.118],water=.086;
export function desk(g){
 g.at(-.5,0,.04,.03,()=>{openBook(g,.46,.32,'account',0x2c1c1a,.028);quill(g,.15,.032,.055,2.5);});
 inkpot(g,-.14,-.14);g.wear('leather',4,()=>g.beam(-.14,.004,-.14,.12,.008,.1,0x2a1816,.5,{b:.002}));
 // A rocker blotter, bone dry, and the ring that the glass has left.
 g.at(-.12,.0,.11,.35,()=>{g.grid(12,1,(u,v)=>{const a=(u-.5)*1.5;return [.07*sin(a),.07-.07*cos(a)+.0005,(v-.5)*.06]},{turned:true,cell:'blotter',uv:(u,v)=>[u,v*.4],hue:0xf0d8d0,finish:.05});g.wear('wood',5,()=>g.beam(0,.03,0,.115,.012,.062,walnut,.6,{b:.003,edge:1.4}));g.turn(0,.034,0,[[0,.012],[.012,.007],[.026,.013],[.034,.011],[.038,0]],gold,2.72,10)});
 // Threads of duckweed hang in the glass, a few leaves float on top.
 const r=rnd(711);for(let i=0;i<9;i++){const a=r()*TAU,d=r()*.022,X=d*cos(a),Z=d*sin(a),l=.03+r()*.045;g.tube([[X,water,Z],[X+.006*sin(i*2),water-l*.4,Z+.005*cos(i)],[X-.005*cos(i*3),water-l*.75,Z+.004*sin(i)],[X+.004,water-l,Z]],t=>.0011*(1-.6*t),{steps:7,sides:4,cell:'plain',hue:weed[i%3],finish:4.12});for(let k=0;k<3;k++)g.ball(X+.007*cos(k*2.1),water+.0006,Z+.006*sin(k*2.1),.0042,weed[(i+k)%3],4.1,6,.0009,.0032)}
 g.turn(0,.0002,0,[[0,.044],[.0008,.044],[.0008,0]],0x1a120e,1.05,18);
}
export function tumbler(g){
 const [q,h]=glassSize;g.turn(0,0,0,[[0,0],[0,q*.82],[.004,q*.86],[h,q],[h+.0015,q*.98],[h,q*.955],[.012,q*.81],[.012,0]],0x9cc4c4,.5,22);
 g.turn(0,.013,0,[[0,q*.8],[water-.013,q*.925]],0x7ec090,.5,22);g.turn(0,water,0,[[0,q*.925],[.0004,0]],0xa8d8a0,.5,22);
}
// --- The letter on the standing desk ----------------------------------------------------
export function letter(g){
 page(g,'letter',0,.001,0,.04,.235,.305,.014);
 // The torn envelope with its broken seal, a paper knife.
 g.rotate(-.235,.001,-.03,0,.35,0,()=>{g.beam(0,.0014,0,.2,.0024,.115,0xdccfae,.05,{b:.0004});g.facet([[-.1,.003,-.057],[.1,.003,-.057],[.012,.0055,.012],[-.012,.0055,.012]],[0,-1,0],0xcabb96,.05);g.ball(-.004,.005,.008,.014,0x7a1a18,.9,9,.004,.013);g.ball(.022,.004,.026,.008,0x7a1a18,.9,7,.003,.006)});
 g.rotate(.2,.004,.02,0,1.35,0,()=>{g.facet([[-.1,0,0],[-.085,.0012,-.008],[.04,.0016,-.009],[.04,.0016,.009],[-.085,.0012,.008]],[0,-1,0],0xc4ccd0,2.88);g.wear('brass',6,()=>g.beam(.078,.002,0,.08,.009,.016,gold,2.72,{b:.002}));g.ball(.122,.002,0,.009,gold,2.75,8,.006)});
 for(let i=0;i<2;i++)g.rotate(.02+i*.012,-.0005,-.012+i*.008,0,-.1+i*.05,0,()=>g.beam(0,.0008,0,.235,.0012,.3,tint(0xd6c8a6,.9-i*.1),.05,{b:.0002}));
}
// --- The marble in the coal ----------------------------------------------------------------
export const marbleR=.017;
export function marble(g){
 g.grid(26,18,(u,v)=>{const a=u*TAU,b=(v-.5)*PI;return [marbleR*cos(b)*sin(a),marbleR+marbleR*sin(b),marbleR*cos(b)*cos(a)]},{cell:'plain',hue:(u,v)=>{const k=.5+.5*sin(u*TAU*2+v*7);return blend(blend(0x0e3a22,0x2e9a54,ease(.2,.9,v)),0xa8f0b0,ease(.8,1,k)*.7)},finish:1.4});
 // The B, scratched with a needle, on top and towards whoever bends down.
 const on=(x,y)=>{const a=x/marbleR,b=.72+y/marbleR,q=marbleR*1.012;return [q*cos(b)*sin(a),marbleR+q*sin(b),q*cos(b)*cos(a)]},line=p=>g.tube(p.map(([x,y])=>on(x*.0062,y*.0074)),.00042,{steps:p.length*3,sides:4,cell:'plain',hue:0xf2fff2,finish:4.5});
 line([[-.4,-.75],[-.42,0],[-.38,.75]]);line([[-.4,.74],[.3,.66],[.42,.34],[.1,.05],[-.38,.02]]);line([[-.38,.02],[.4,-.05],[.56,-.42],[.22,-.74],[-.4,-.74]]);
}
export function coal(g){
 const r=rnd(712);for(let i=0;i<44;i++){const a=r()*TAU,d=.04+r()**.6*.36,q=.008+r()*r()*.045,x=d*cos(a),z=d*sin(a)*.8;if(z>.02&&abs(x)<.07&&d<.12)continue;const n=5,p=Array.from({length:n},(_,k)=>{const b=k*TAU/n+r()*.6;return [x+q*cos(b)*(.7+r()*.5),r()*q*.3,z+q*sin(b)*(.7+r()*.5)]}),t=[x+(r()-.5)*q*.7,q*(.9+r()*.5),z+(r()-.5)*q*.7];
  const up=p.map(([X,Y,Z],k)=>[mix(x,X,.55+r()*.3),q*(.55+r()*.5),mix(z,Z,.55+r()*.3)]);for(let k=0;k<n;k++){const j=(k+1)%n;g.facet([p[k],p[j],up[k]],[x,0,z],[0x16171c,0x23252c,0x101116][k%3],.5+.5*r());g.facet([p[j],up[j],up[k]],[x,0,z],[0x1c1e24,0x0e0f13][k%2],.4+.6*r());g.facet([up[k],up[j],t],[x,0,z],[0x2a2c34,0x15161b][k%2],.6+.5*r())}}
}
// --- St. Brigid --------------------------------------------------------------------------------
export function teaTin(g){
 const W=.15,D=.1,H=.13;
 g.beam(0,H/2,0,W,H,D,0x1e3c36,.75,{b:.006,edge:1.4});g.grid(1,1,(u,v)=>[(u-.5)*(W-.008),.004+v*(H-.008),D/2+.0008],{cell:'tea',hue:0xffffff,finish:.7});for(const s of [-1,1])g.grid(1,1,(u,v)=>[s*(W/2+.0008),.004+v*(H-.008),s*(.5-u)*(D-.008)],{cell:'lid',uv:(u,v)=>[u,.1+v*.86],hue:0xd8e0d8,finish:.7});
 // Open: a black mouth, petals heaped in it, and hair-thin silver that hangs over the rim.
 for(const s of [-1,1]){g.beam(0,H+.004,s*(D/2-.004),W-.006,.01,.004,gold,2.6,{b:.001});g.beam(s*(W/2-.004),H+.004,0,.004,.01,D-.008,gold,2.6,{b:.001})}g.grid(1,1,(u,v)=>[(u-.5)*(W-.012),H+.0005,(.5-v)*(D-.012)],{cell:'plain',hue:0x0c0a0c,finish:0});
 const r=rnd(713),petal=(x,y,z,q,a,k,hue)=>g.rotate(x,y,z,k,a,0,()=>g.grid(5,4,(u,v)=>{const p=(u-.5)*2,w=q*Math.sqrt(max(0,1-(2*v-1)**2*.92))*(1+.08*sin(u*17));return [p*w,q*.35*(p*p+(v-.3)**2)+.0012*sin(u*19),(v-.5)*q*1.7]},{turned:true,cell:'linen',uv:(u,v)=>[u*.4,v*.4],hue:(u,v)=>blend(tint(hue,.5),hue,ease(0,.5,v)),finish:.25}));
 for(let i=0;i<22;i++)petal((r()-.5)*(W-.05),H+.003+r()*.014,(r()-.5)*(D-.04),.012+r()*.011,r()*TAU,(r()-.5)*.8,[0xb02a22,0x8a1c1c,0xc8402c,0x6e1620][i%4]);for(const [x,z,a] of [[.115,.045,.4],[.15,.005,1.7],[-.11,.06,2.6]])petal(x,.003,z,.015,a,.1,0xa02420);
 for(let i=0;i<16;i++){const x=(r()-.5)*.11,z=(r()-.5)*.05,s=i<6;g.tube(s?[[x,H+.012,z],[x+.01,H+.026+r()*.012,z+.02],[x+.008*sin(i),H+.01,D/2+.004],[x+.01*sin(i),H-.012-r()*.02,D/2+.005]]:[[x,H+.01,z],[x+.02*cos(i),H+.03,z+.01],[x+.045*cos(i),H+.02,z+.015],[x+.03*cos(i*2),H+.013,z-.01]],.00042,{steps:12,sides:3,cell:'plain',hue:0xcfd8ec,finish:4.25})}
 // A poppy head stands in it, another lies beside it, the lid leans at the back.
 const head=(x,y,z,k,a)=>g.rotate(x,y,z,k,a,.2,()=>{g.rod([0,-.05,0],[0,0,0],.0016,0x8a7a48,.1,5);g.turn(0,0,0,[[0,.003],[.006,.011],[.018,.0145],[.028,.011],[.031,.005],[.033,.0145],[.0355,.013],[.036,0]],0xa89a64,.25,12)});head(.045,H+.022,-.012,-.2,.3);head(-.13,.013,.03,1.5,.8);
 g.rotate(.115,.0,-.045,-.22,-.2,0,()=>{g.beam(0,.056,-.004,W+.006,D+.012,.012,0x1e3c36,.75,{b:.004,edge:1.4});g.grid(1,1,(u,v)=>[(u-.5)*W*.96,.004+v*D*1.04,.0026],{cell:'lid',hue:0xffffff,finish:.7})});
}
// One small nightgown, flat, collar at y = 0 and hem at y = -h, front towards +z.
function gown(g,w,h,seed){
 const wave=(u,v)=>.02*sin(u*13+seed)*v+.008*sin(u*29+seed*2)*v;
 g.grid(16,14,(u,v)=>{const k=1-v,s=mix(.36,1,ease(0,.35,k))*mix(.8,1,k),x=(u-.5)*w*s;return [x,-h*k-.012*abs(sin(u*11+seed))*k,.018*cos((u-.5)*PI)+wave(u,k)]},{cell:'gown',uv:(u,v)=>[u,v],hue:0xfffcf2,finish:(u,v)=>v<.4?.75:.08});
 for(const s of [-1,1])g.tube([[s*w*.17,-.035,.008],[s*w*.4,-.1,.022],[s*w*.5,-.22,.016+.02*s*sin(seed)]],t=>.034+.01*sin(t*PI)-.008*t,{steps:8,sides:9,cell:'linen',hue:0xeeeade,finish:.08});g.ring(0,-.006,.0,w*.13,.006,0xf4f0e4,.1,14);for(let i=0;i<3;i++)g.ball(0,-.05-i*.045,.034,.0045,0xf6f2e8,.6,6,.0045,.002);
}
export function basket(g){
 const A=.43,B=.27,H=.4,r=rnd(714),q=y=>1+.16*(y/H);
 g.grid(28,6,(u,v)=>{const t=u*TAU,k=q(v*H);return [A*k*sin(t),v*H,B*k*cos(t)]},{cell:'wicker',uv:(u,v)=>[u*7,v*2],hue:0xf0d8b0,finish:.25});g.grid(24,1,(u,v)=>{const t=u*TAU,y=mix(H-.14,H,v),k=q(y)-.03;return [A*k*sin(t),y,B*k*cos(t)]},{turned:true,cell:'wicker',uv:(u,v)=>[u*6,v*.6],hue:0x9a7a50,finish:.2});
 for(const [y,s] of [[.015,.018],[H,.021]])g.tube(Array.from({length:33},(_,i)=>{const t=i*TAU/32,k=q(y)+.02+.008*(i%2);return [A*k*sin(t),y+.006*(i%2),B*k*cos(t)]}),s,{steps:32,sides:6,cell:'wicker',uv:(u,v)=>[v*8,u*.3],hue:0xd8b480,finish:.3});
 for(const s of [-1,1])g.tube(Array.from({length:7},(_,i)=>{const a=i*PI/6;return [s*(A*1.17+.045*sin(a)),H-.02+.055*sin(a)*1.2,.09*cos(a)]}),.014,{steps:10,sides:6,cell:'wicker',uv:(u,v)=>[v*2,u*.3],hue:0xc8a470,finish:.3});
 // The heap: white above, dark and heavy where the water sits.
 g.grid(22,14,(u,v)=>{const a=(u-.5)*2,b=(v-.5)*2,d=hypot(a,b);return [a*A*1.06*(1-.12*b*b),H-.07+.15*max(0,1-d*d*.8)+.045*(cloud(u*6,v*6)-.5)+.02*abs(sin(u*15+v*9)),-b*B*1.06*(1-.12*a*a)]},{cell:'linen',uv:(u,v)=>[u*4,v*3],hue:(u,v)=>blend(0xf4f0e4,0x7c9468,ease(.5,.75,cloud(u*5+3,v*5+1))),finish:.35});
 // One hangs over the front to the floor, two over the sides.
 g.rotate(-.1,H+.06,B*1.2,.12,.08,0,()=>gown(g,.42,.44,1));g.rotate(A*.86,H+.05,.17,.1,.75,-.05,()=>gown(g,.36,.36,4));g.rotate(-A*.98,H+.04,.05,.1,-.95,.04,()=>gown(g,.36,.34,7));
 g.rotate(-.1,H+.058,B*1.2,-1.25,.08,0,()=>g.grid(8,5,(u,v)=>[(u-.5)*.2,.0+v*.2,.01*sin(u*9+v*5)],{cell:'linen',hue:0xf0ece0,finish:.1}));
 for(let i=0;i<30;i++){const a=r()*TAU,d=.05+r()*.32;g.ball(-.05+d*1.4*cos(a),.004,B+.16+d*.5*sin(a),.005+r()*.006,weed[i%3],.8,5,.0014)}
}
export function puddle(g){g.grid(26,3,(u,v)=>{const a=u*TAU,q=v*(.8+.3*cloud(sin(a)*2+4,cos(a)*2+4));return [-.03+.52*q*sin(a),.004+.003*(1-v),.46+.24*q*cos(a)]},{cell:'plain',hue:0x141a17,finish:1.25})}
// --- The lane --------------------------------------------------------------------------------
export function protest(g){
 // Leans against the wall behind it, written side towards +z.
 g.rotate(0,0,.0,-.2,0,.05,()=>{g.wear('wood',1.5,()=>g.beam(0,.75,-.022,.05,1.5,.028,0x8a6846,.2,{b:.004,edge:1.4}));g.wear('wood',1.5,()=>g.beam(0,1.16,.0,.94,.42,.022,0xc8b490,.15,{b:.004,edge:1.3}));g.grid(1,1,(u,v)=>[(u-.5)*.93,.955+v*.41,.0118],{cell:'sign',hue:0xfffaf0,finish:.12});for(const [x,y] of [[-.02,1.06],[.02,1.27]])g.ball(x,y,.013,.007,0x55575c,2.5,6,.007,.003)});
 g.rotate(.62,.012,.24,0,.4,0,()=>{for(let i=0;i<7;i++)g.rotate(.004*sin(i*3),i*.0022,.004*cos(i*2),0,i*.045,0,()=>g.beam(0,0,0,.15,.0018,.21,tint(0xe0d4b2,.86+i%3*.07),.05,{b:.0004}));g.rotate(0,.0155,0,0,.27,0,()=>g.grid(1,1,(u,v)=>[(u-.5)*.148,.0006,(.5-v)*.206],{cell:'leaflet',hue:0xffffff,finish:.05}));g.ball(.02,.024,.01,.036,0x77746e,.1,8,.02,.03)});
}
function rat(g,x,z,a,s,up=0){
 const fur=0x4c423a;g.at(x,.014,z,a,()=>{g.ball(0,.03*s,0,.036*s,fur,.12,10,.03*s,.06*s);g.ball(0,(.036+up)*s,.062*s,.021*s,fur,.12,9,.02*s,.032*s);g.ball(0,(.031+up)*s,.094*s,.006*s,0xb88078,.5,6);for(const q of [-1,1]){g.ball(q*.016*s,(.056+up)*s,.05*s,.011*s,0x9a7468,.2,7,.012*s,.004*s);g.ball(q*.0125*s,(.042+up)*s,.079*s,.0035*s,0x0a0a0c,1.4,5);g.ball(q*.02*s,.005*s,.036*s,.006*s,0xb88a80,.2,5,.005*s,.011*s)}g.tube([[0,.022*s,-.055*s],[.02*s,.008*s,-.1*s],[.0,.005*s,-.14*s],[-.04*s,.005*s,-.16*s]],t=>.0055*s*(1-.75*t),{steps:9,sides:5,cell:'plain',hue:0xa87a6c,finish:.3})});
}
export function ratCage(g){
 const W=.46,D=.3,H=.27;g.wear('wood',3,()=>{g.beam(0,.012,0,W,.024,D,0x6a4a30,.25,{b:.003,edge:1.4});g.beam(0,H,0,W,.02,D,0x6a4a30,.25,{b:.003,edge:1.4});for(const x of [-1,1])for(const z of [-1,1])g.beam(x*(W/2-.012),H/2,z*(D/2-.012),.024,H,.024,0x5a3e28,.25,{b:.003,edge:1.4})});
 const bar=(x,z)=>g.rod([x,.02,z],[x,H-.006,z],.0026,0x6c7074,2.5,4);for(let i=1;i<13;i++){const x=-W/2+.012+i*(W-.024)/13;bar(x,D/2-.012);bar(x,-D/2+.012)}for(let i=1;i<8;i++){const z=-D/2+.012+i*(D-.024)/8;bar(-W/2+.012,z);bar(W/2-.012,z)}
 rat(g,-.08,.03,.6,1);rat(g,.1,-.04,-1.9,.92,.004);rat(g,.03,.07,2.5,.85);const r=rnd(715);for(let i=0;i<26;i++)g.rotate((r()-.5)*.38,.027,(r()-.5)*.22,0,r()*PI,0,()=>g.beam(0,0,0,.05,.002,.003,0xc8a860,.1,{b:.0003}));
 g.tube([[-.06,H+.008,0],[-.055,H+.06,0],[0,H+.075,0],[.055,H+.06,0],[.06,H+.008,0]],.007,{steps:12,sides:6,cell:'leather',hue:0x3a2418,finish:.4});g.wear('brass',5,()=>g.beam(.06,H*.55,D/2-.004,.03,.03,.012,0x8a7a50,2.5,{b:.002}));
}
// --- Only for the notebook ---------------------------------------------------------------------
export function deadPen(g){
 inkpot(g,-.13,-.06);quill(g,.03,.0045,.035,-.35,1.15);g.at(.13,0,-.05,.4,()=>{g.grid(14,1,(u,v)=>{const a=(u-.5)*1.5;return [.07*sin(a),.07-.07*cos(a)+.0005,(v-.5)*.06]},{turned:true,cell:'blotter',uv:(u,v)=>[u,v*.4],hue:0xf0d8d0,finish:.05});g.wear('wood',5,()=>g.beam(0,.03,0,.115,.012,.062,walnut,.6,{b:.003,edge:1.4}));g.turn(0,.034,0,[[0,.012],[.012,.007],[.026,.013],[.034,.011],[.038,0]],gold,2.72,10)});
 g.rotate(-.01,-.0015,.0,0,.04,0,()=>g.grid(1,1,(u,v)=>[(u-.5)*.43,.001,(.5-v)*.29],{cell:'account',hue:0xffffff,finish:.03}));
}
export function flute(g){
 g.grid(16,10,(u,v)=>[(u-.5)*.6,.002+.012*abs(sin(u*9+v*5))*ease(.1,.4,abs(v-.5)),(.5-v)*.32],{cell:'wool',uv:(u,v)=>[u*2,v*2],hue:(u,v)=>blend(0x3a3a32,0x5c5a48,abs(sin(u*9+v*5))),finish:.05});
 g.rotate(0,.024,0,0,.24,-PI/2,()=>{const w=0x9a6434;g.wear('wood',3,()=>g.turn(0,-.2,0,[[0,.0095],[.012,.0125],[.03,.0105],[.29,.0125],[.3,.016],[.312,.016],[.32,.0135],[.385,.0125],[.4,.008],[.4,0]],w,.65,16));for(let i=0;i<6;i++)g.ball(-.0108,-.13+i*.036,0,.0042,0x120c08,.1,8,.0042,.0042);g.beam(-.0115,.13,0,.004,.012,.009,0x120c08,.1,{b:.0005});for(const y of [-.176,.108])g.turn(0,y,0,[[0,.0135],[.002,.0145],[.008,.0145],[.01,.0135]],brass,2.7,14)});
 g.tube([[-.16,.03,.045],[-.2,.012,.08],[-.13,.01,.11],[-.05,.012,.09],[-.02,.012,.12]],.0024,{steps:18,sides:4,cell:'leather',hue:0x6a2a24,finish:.3});
}
export function leaflets(g){for(let i=0;i<3;i++)page(g,'leaflet',[.13,-.12,0][i],.001+i*.002,[-.03,-.025,.01][i],[-.3,.32,-.05][i],.17,.236,.012)}
// Two iron beds from the foot, for the picture of the threads.
export function cots(g){
 for(const x of [-.62,.62])g.at(x,0,0,0,()=>{g.beam(0,.42,0,.86,.13,1.8,0xe8e4d8,.05,{b:.03});g.grid(12,16,(u,v)=>{const a=(u-.5)*2;return [a*.47,.5-.14*ease(.8,1,abs(a))+.075*(1-a*a)+.008*sin(v*17+u*7),mix(.92,-.42,v)]},{cell:'wool',uv:(u,v)=>[u*2,v*3],hue:(u,v)=>v>.9?0xf0ece0:blend(0x44506a,0x5c6a86,cloud(u*5,v*9)),finish:.08});g.ball(0,.54,-.66,.3,0xf4f0e6,.08,14,.075,.17);g.ball(0,.6,-.62,.085,[0x5a3420,0x8a3a1e][+(x>0)],.2,12,.07,.09);
  for(const z of [-.94,.94]){const h=z<0?1.05:.8;for(const s of [-1,1]){g.rod([s*.45,0,z],[s*.45,h,z],.017,0x2c323a,2.4,8);g.ball(s*.45,h+.02,z,.026,brass,2.7,9)}g.tube([[-.45,h-.08,z],[-.25,h+.05,z],[0,h+.09,z],[.25,h+.05,z],[.45,h-.08,z]],.013,{steps:14,sides:6,cell:'tin',hue:0x2c323a,finish:2.4});for(let i=-3;i<4;i++)g.rod([i*.11,.38,z],[i*.11,h+.02-abs(i)*.018,z],.0075,0x2c323a,2.4,5)}});
}
