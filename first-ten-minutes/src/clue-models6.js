import {PI,TAU,rnd,tint} from './carve.js';
import {ease,blend,cloud,crumb,penholder} from './clue-models3.js';
import {candle} from './clue-models4.js';
import {inkpot} from './clue-models5.js';
// The clues of case 6. Metres, y up, resting on y = 0, front towards +z.
const {sin,cos,abs,max,min,hypot,floor}=Math,mix=(a,b,k)=>a+(b-a)*k;
const brass=0xc08a3a,gold=0xe8b95c,walnut=0x6e4228,dark=0x3a241a;
export const page=(g,cell,x,y,z,a,W,H,curl=.01,hue=0xfff6e2)=>g.rotate(x,y,z,0,a,0,()=>g.grid(7,8,(u,v)=>[(u-.5)*W,.0012+curl*ease(.6,1,u)*ease(.35,0,v)+.0012*sin(u*6+v*4),(.5-v)*H],{cell,hue,finish:.03}));
// --- The guest list, and thirteen glasses for twelve guests ---------------------------
export const trayAt=[.4,-.02],glasses=[];
{const r=rnd(613);for(let i=0;i<13;i++){const row=i<4?0:i<9?1:2,n=[4,5,4][row],k=i-[0,4,9][row];glasses.push({x:trayAt[0]+(k-(n-1)/2)*.094+(r()-.5)*.014,z:trayAt[1]+(row-1)*.088+(r()-.5)*.012,wine:i===12?0:r(),lying:false})}}
export function guests(g){
 // A leather blotter, the list on it, pen and violet ink.
 g.wear('leather',2.4,()=>g.beam(-.24,.005,0,.5,.01,.42,0x4a2024,.4,{b:.003,edge:1.4}));for(const [x,z] of [[-.47,-.19],[-.01,-.19],[-.47,.19],[-.01,.19]])g.wear('brass',6,()=>g.beam(x,.0085,z,.045,.007,.045,gold,2.75,{b:.002}));
 page(g,'list',-.25,.0102,.005,.06,.29,.383,.018);penholder(g,-.045,.0165,.06,.35);inkpot(g,-.44,-.245);
 // The silver tray with its raised rim and two handles.
 const [X,Z]=trayAt,a=.285,b=.17,rim=[[0,.0],[.86,.0],[.93,.004],[1,.016],[1.05,.018],[1.06,.012],[1,.004],[.9,0]];
 g.grid(36,7,(u,v)=>{const t=u*TAU,[q,y]=rim[Math.round(v*7)];return [X+a*q*sin(t),.004+y,Z+b*q*cos(t)]},{turned:true,cell:'tin',uv:(u,v)=>[u*5,v],hue:(u,v)=>v<.3?0x59626a:0x8d979c,finish:2.55});
 for(const s of [-1,1])g.tube([[X+s*a*1.02,.02,Z-.05],[X+s*(a+.05),.034,Z-.03],[X+s*(a+.05),.034,Z+.03],[X+s*a*1.02,.02,Z+.05]],.006,{steps:9,sides:6,cell:'tin',hue:0x9aa4a8,finish:2.7});
 // What is left in the glasses: a red sip, a stain, once nothing at all.
 for(const o of glasses)if(o.wine>.25)g.turn(o.x,.071,o.z,[[0,.004],[.006,.016],[.004+.02*o.wine,.022+.012*o.wine],[.004+.02*o.wine,0]],0x5a0f1c,1.2,9);
}
export function goblets(g){for(const o of glasses)g.turn(o.x,.0045,o.z,[[0,.026],[.003,.027],[.006,.008],[.03,.0035],[.062,.0045],[.068,.016],[.085,.031],[.115,.036],[.14,.033],[.141,.0318],[.115,.0345],[.086,.0295]],0x9fc0c4,.5,10,0,true)}
// --- Glass plates in their boxes ------------------------------------------------------
export function plates(g){
 const r=rnd(64),glass=0x5a6c74;
 const crate=(x,a,n,gap,lid)=>g.at(x,0,-.02,a,()=>{
  const W=.34,D=.24,H=.17;g.wear('wood',3,()=>{g.beam(0,.008,0,W,.016,D,walnut,.4,{b:.003,edge:1.4});for(const s of [-1,1]){g.beam(0,H/2+.008,s*(D/2-.007),W,H,.014,s>0?0x7e4e30:walnut,.45,{b:.003,edge:1.5});g.beam(s*(W/2-.007),H/2+.008,0,.014,H,D-.028,walnut,.4,{b:.003,edge:1.4})}
   if(lid)g.rotate(0,H+.012,-D/2,-1.9,0,0,()=>g.beam(0,.008,D/2,W,.014,D,0x7e4e30,.45,{b:.003,edge:1.5}))});
  for(const s of [-1,1])g.wear('brass',5,()=>g.beam(s*(W/2-.02),H*.5,D/2+.001,.032,.05,.004,gold,2.7,{b:.001}));g.grid(1,1,(u,v)=>[(u-.5)*.13,.052+v*.085,D/2+.0012],{cell:'label',hue:0xfff2d8,finish:.05});
  // Plates stand upright in their grooves, some a little higher.
  for(let i=0;i<n;i++){if(i===gap)continue;const X=-W/2+.032+i*(W-.064)/(n-1);g.rotate(X,.016+.105+r()*.02,0,0,0,(r()-.5)*.1,()=>g.beam(0,0,0,.0034,.19,D-.05,tint(glass,.6+r()*.7),1.32,{b:.0008,edge:2.4}))}
 });
 crate(-.46,.05,11,4);crate(-.05,-.03,9,6,true);
 // Two are pulled out and lean where the light of the street falls through them.
 for(const [cell,x,z,a,k] of [['dog',.27,.0,-.12,-.26],['wedding',.52,-.01,-.3,-.3]])g.rotate(x,.0,z,k,a,0,()=>{g.beam(0,.086,-.0015,.246,.172,.0034,0x2c3a42,1.3,{b:.001,edge:2.6});g.grid(1,1,(u,v)=>[(u-.5)*.24,.003+v*.166,.0008],{cell,hue:0xf2fbf6,finish:4.32})});
 g.wear('wood',4,()=>{g.beam(.4,.03,-.1,.5,.06,.03,dark,.3,{b:.004})});for(let i=0;i<3;i++)g.rotate(.34+i*.01,.004+i*.0042,.11,0,.5+i*.16,0,()=>g.beam(0,0,0,.15,.0034,.1,tint(glass,.8+i*.2),1.34,{b:.0008,edge:2.4}));
}
// --- The plate from the ball, on the light table -----------------------------------------
export const plateTilt=-.2;
export function ballPlate(g){
 // A black tin frame with worn corners, propped up on a wedge, lit from below.
 g.rotate(0,.018,.06,.24,.03,0,()=>{const W=.5,D=.34;
  g.wear('tin',3,()=>{for(const s of [-1,1]){g.beam(0,.006,s*(D/2+.006),W+.05,.018,.026,0x1a1c22,2.35,{b:.004,edge:2.6});g.beam(s*(W/2+.012),.006,0,.026,.018,D-.014,0x1a1c22,2.35,{b:.004,edge:2.6})}});
  for(const x of [-1,1])for(const z of [-1,1]){g.wear('brass',6,()=>g.beam(x*(W/2+.012),.012,z*(D/2+.006),.05,.012,.05,brass,2.65,{b:.003}));g.ball(x*(W/2+.012),.0185,z*(D/2+.006),.005,gold,2.8,6,.002)}
  g.grid(1,1,(u,v)=>[(u-.5)*W,.009,(.5-v)*D],{cell:'ball',hue:0xeaf6f2,finish:4.42})});
 g.wear('wood',4,()=>g.beam(0,.036,-.115,.32,.07,.03,dark,.3,{b:.004}));
 // A loupe, tweezers and a retouching brush: somebody has looked closely.
 g.turn(.39,0,.1,[[0,.036],[.004,.04],[.03,.034],[.052,.036],[.056,.031],[.05,.029]],brass,2.72,16,0,true);g.turn(.39,.046,.1,[[0,.03],[.006,.02],[.008,0]],0xa8c4c8,1.4,14,0,true);
 for(const s of [-1,1])g.tube([[-.36,.004,-.07],[-.37+s*.008,.007,.0],[-.38+s*.007,.007,.05],[-.39+s*.0008,.004,.1]],t=>.0032-.0018*t,{steps:7,sides:4,cell:'tin',hue:0xb8c0c4,finish:2.86});
 g.rotate(-.44,.006,.03,PI/2,.25,0,()=>{g.turn(0,-.1,0,[[0,.002],[.05,.0036],[.15,.0044]],0x7a2620,.8,6);g.turn(0,-.1,0,[[.15,.0046],[.172,.0036]],gold,2.7,6);g.turn(0,-.1,0,[[.172,.0036],[.185,.0042],[.2,.0004]],0x2a2018,.3,6)});
}
// --- The silver bath ---------------------------------------------------------------------
export const bathSize=[.56,.4],bathLevel=.046;
export function bath(g){
 const [W,D]=bathSize,ring=[[.0,-.03,.004],[.0,-.012,.004],[.07,.006,.0],[.075,.012,.0],[.068,.016,.0],[.012,-.02,.0]];
 // Enamelled tray with a rolled rim and a lip to pour from, chipped at the corners.
 const at=(u,k,y)=>{const t=u*TAU,c=cos(t),s=sin(t),n=(abs(c)**5+abs(s)**5)**-.2;return [(W/2+k)*n*s,y,(D/2+k)*n*c]};
 const prof=[[-.03,0],[-.02,0],[.0,.058],[.012,.064],[.016,.06],[.012,.054]],inner=[[.002,.062],[-.012,.03],[-.024,.006]];
 g.grid(44,5,(u,v)=>{const [k,y]=prof[Math.round(v*5)];return at(u,k,y)},{cell:'grey',uv:(u,v)=>[u*4,v],hue:(u,v)=>crumb(u*40,v*3)>.86?0x2a2c30:0xc8cec8,finish:.95});
 g.grid(44,2,(u,v)=>{const [k,y]=inner[Math.round(v*2)];return at(u,k,y)},{turned:true,cell:'grey',uv:(u,v)=>[u*4,v],hue:(u,v)=>crumb(u*37+3,v*2)>.88?0x30282a:0x9aa4a6,finish:1.05});
 g.grid(44,6,(u,v)=>{const [x,,z]=at(u,-.007,0);return [x*v,bathLevel+.0012*sin(x*v*34+z*v*16)+.001*sin(z*v*50),z*v]},{turned:true,cell:'bath',uv:(u,v)=>{const [x,,z]=at(u,-.007,0);return [.5+x*v/W,.5-z*v/D]},hue:0x9eacb6,finish:2.9});
 // Two glass rods in the bath, a stained cloth, the bottle it came out of.
 g.rod([-.2,.04,.05],[-.33,.085,.16],.0042,0xb8d0d4,1.35,6);g.tube([[.12,.045,-.12],[.2,.07,-.19],[.3,.075,-.25]],.0036,{steps:6,sides:6,cell:'tin',hue:0xb0b8bc,finish:2.85});
 g.grid(14,10,(u,v)=>[.39+(u-.5)*.17+.012*sin(v*9),.006+.016*abs(sin(u*7+v*5))*(1-.6*abs(v-.5)),.08+(v-.5)*.2+.012*sin(u*8)],{turned:true,cell:'linen',uv:(u,v)=>[u*2,v*3],hue:(u,v)=>blend(0xb0a894,0x2c2a30,ease(.45,.7,cloud(u*5+2,v*5))),finish:.2});
 g.turn(.41,0,-.13,[[0,.036],[.006,.04],[.11,.04],[.135,.03],[.15,.014],[.18,.013],[.182,.019],[.192,.019],[.194,.012]],0x2e1a10,1.32,12,0,true);g.turn(.41,.186,-.13,[[0,.012],[.012,.011],[.016,.017],[.034,.013],[.038,0]],0x9ab4b8,1.3,8);
}
// Dark flakes, each with its own middle, so that they can turn on the water.
export function flakes(count=30){
 const r=rnd(88),[W,D]=bathSize,pos=[],mid=[],index=[];
 for(let i=0;i<count;i++){const x=(r()-.5)*(W-.12),z=(r()-.5)*(D-.12),q=.006+r()*.013,n=5+floor(r()*3),base=pos.length/3,a0=r()*TAU,s=r();pos.push(0,.0022,0);mid.push(x,z,s);for(let j=0;j<n;j++){const a=a0+j*TAU/n,k=q*(.45+r()*.75);pos.push(k*cos(a)*1.5,.0004+r()*.001,k*sin(a));mid.push(x,z,s)}for(let j=0;j<n;j++)index.push(base,base+1+(j+1)%n,base+1+j)}
 return {pos,mid,index};
}
// --- The scraped mirror --------------------------------------------------------------------
// 1.5 wide, 2.62 high, its middle at 1.35 above the floor. An arch, gilded.
export const mirrorSize=[1.5,2.62];
export function mirror(g){
 const w=.55,y0=.42,y1=1.86,top=.55;
 const edge=t=>{const L=y1-y0,A=PI*top,B=2*w,all=2*L+A+B;let s=t*all;if(s<L)return [w,y0+s,1,0];s-=L;if(s<A){const a=s/top;return [w*cos(a),y1+top*sin(a),cos(a),sin(a)]}s-=A;if(s<L)return [-w,y1-s,-1,0];s-=L;return [-w+s,y0,0,-1]};
 const n=60,band=(k0,k1,prof,hue,finish,cell='gilt')=>{for(const [m,b] of [[n,prof]])g.grid(m,b.length-1,(u,v)=>{const [x,y,a,c]=edge(u*.99999),[k,z]=b[Math.round(v*(b.length-1))],q=k;const corner=y<=y0+.0001&&abs(x)>=w-.0001;return [x+(corner?Math.sign(x):a)*q,y+(corner?-1:c)*q,z]},{cell,uv:(u,v)=>[u*14,v],hue,finish})};
 band(0,0,[[-.012,.012],[.0,.03],[.02,.036],[.035,.028],[.05,.034],[.085,.062],[.12,.062],[.145,.04],[.165,.03],[.17,-.02]],(u,v)=>blend(0x8a5e22,gold,.35+.65*cloud(u*30,v*4)),2.72);
 // Beads on the inside, leaves on the outside, a sun with the moon in it on top.
 for(let i=0;i<54;i++){const [x,y,a,c]=edge((i+.5)/54);g.ball(x+a*.026,y+c*.026,.038,.0095,gold,2.8,5)}
 for(let i=0;i<30;i++){const [x,y,a,c]=edge((i+.5)/30),t=Math.atan2(a,c);g.rotate(x+a*.103,y+c*.103,.064,0,0,-t,()=>{for(const s of [-1,1])g.tube([[0,-.018,0],[s*.026,.0,.01],[s*.032,.026,.004],[s*.014,.034,0]],q=>.0085-.006*q,{steps:5,sides:4,cell:'gilt',hue:gold,finish:2.78});g.ball(0,.004,.004,.012,gold,2.82,6,.016,.008)})}
 g.at(0,y1+top+.13,.03,0,()=>{for(let i=0;i<13;i++){const a=-1.9+i*3.8/12;g.rotate(0,0,0,0,0,-a,()=>g.facet([[-.014,.07,.0],[0,.07,.022],[0,i%2?.15:.2,.004]],[0,.1,-.1],gold,2.78));g.rotate(0,0,0,0,0,-a,()=>g.facet([[.014,.07,.0],[0,.07,.022],[0,i%2?.15:.2,.004]],[0,.1,-.1],brass,2.7))}g.ball(0,.0,.004,.085,brass,2.74,14,.085,.03);g.tube(Array.from({length:9},(_,i)=>{const a=.7+i*.6;return [.045*cos(a)-.01,.045*sin(a),.034]}),t=>.004+.012*sin(PI*t),{steps:14,sides:5,cell:'gilt',hue:0xf4d890,finish:2.9})});
 for(const s of [-1,1])g.tube([[s*.1,y1+top+.1,.03],[s*.26,y1+top+.13,.034],[s*.42,y1+.5,.034],[s*.5,y1+.36,.03],[s*.42,y1+.32,.04],[s*.4,y1+.4,.04]],t=>.024-.014*t,{steps:16,sides:6,cell:'gilt',hue:gold,finish:2.76});
 // The panel below, and feet.
 g.wear('gilt',1.4,()=>{g.beam(0,.15,.0,1.44,.2,.1,0x6e2230,.5,{b:.008,edge:1.4});g.beam(0,.262,.012,1.5,.035,.13,gold,2.74,{b:.008});g.beam(0,.035,.014,1.5,.07,.15,brass,2.68,{b:.01})});for(let i=0;i<7;i++){const x=-.6+i*.2;g.facet([[x-.075,.09,.052],[x+.075,.09,.052],[x,.22,.052]],[x,.12,-.2],0xc8a05a,2.6)}
 // The glass. What is scraped off shows only the dark behind it.
 g.grid(1,1,(u,v)=>[(u-.5)*2*w,mix(y0,y1,v),.008],{cell:'mirror',uv:(u,v)=>[u,v*.72],hue:0xe6f0f2,finish:2.86});g.grid(20,1,(u,v)=>{const x=(u-.5)*2;return [x*w,y1+v*top*Math.sqrt(max(0,1-x*x)),.008]},{cell:'mirror',uv:(u,v)=>[u,.72+.28*v*Math.sqrt(max(0,1-(2*u-1)**2))],hue:0xe6f0f2,finish:2.86});
 g.wear('wood',1,()=>g.beam(0,1.14,-.014,1.12,1.5,.02,dark,.2));
}
// What lies below it: curls of silver, the thin blade, a jar that is half full.
export function shavings(g){
 const r=rnd(71);for(let i=0;i<46;i++){const x=(r()-.5)*1.3,z=.16+r()*r()*.6,l=.02+r()*.05,a=r()*TAU,k=.004+r()*.009;g.at(x,.002,z,a,()=>g.grid(5,1,(u,v)=>[(u-.5)*l,k*(1-cos(u*(2+r()*.01)*PI))*.6,(v-.5)*.011],{cell:'tin',hue:i%3?0xd4dee2:0x6a7480,finish:2.92}))}
 g.at(.34,.006,.5,.6,()=>{g.grid(1,1,(u,v)=>[(u-.5)*.11,.002+.001*v,(v-.5)*.034],{cell:'tin',hue:0xe0e6e8,finish:2.95});g.wear('wood',5,()=>g.beam(-.115,.006,0,.13,.015,.022,0x5a2c1a,.7,{b:.004}))});
 g.turn(-.42,0,.42,[[0,.045],[.004,.048],[.07,.048],[.07,0]],0xb8c4cc,2.9,12);
}
export function jar(g){g.turn(-.42,0,.42,[[0,.05],[.004,.054],[.1,.054],[.118,.045],[.13,.046],[.134,.05],[.14,.05],[.14,.044]],0xa8c8cc,.5,14,0,true)}
// --- Only for the notebook ---------------------------------------------------------------------
export function candleTable(g){
 g.turn(0,0,0,[[0,.2],[.012,.21],[.022,.205],[.026,.19],[.026,0]],walnut,.6,26);g.turn(-.03,.026,.0,[[0,.058],[.006,.062],[.012,.05],[.016,.018],[.05,.012],[.06,.022],[.07,.024],[.074,.014]],gold,2.75,14,0,true);candle(g,-.03,.098,0,.15,.014);g.tube([[.02,.036,0],[.06,.05,0],[.066,.036,0],[.03,.032,0]],.004,{steps:8,sides:5,cell:'brass',hue:gold,finish:2.75});
 g.grid(9,6,(u,v)=>[(u-.5)*1.5,-.35+v*1.15,-.34],{cell:'damask',uv:(u,v)=>[u*9,v*6],hue:0x6a4a4c,finish:.08});
}
export function cardTable(g){
 g.grid(16,12,(u,v)=>[(u-.5)*.62,-.003+.003*sin(u*9+v*4)+.012*ease(.7,1,u)*sin(v*8),(.5-v)*.44],{cell:'linen',uv:(u,v)=>[u*3,v*2],hue:(u,v)=>blend(0x3a1a44,0x5a2a5e,cloud(u*6,v*5)),finish:.12});
 const card=(x,y,z,a,face,k=0)=>g.rotate(x,y,z,k,a,0,()=>{g.beam(0,0,0,.122,.0016,.204,0xe2d3a8,.2,{b:.0004});if(face)g.grid(1,1,(u,v)=>[(u-.5)*.119,.0011,(.5-v)*.2],{cell:'card',hue:0xfff4dc,finish:.3});else g.grid(1,2,(u,v)=>[(u-.5)*.113,.0011,(.5-v)*.194],{cell:'damask',uv:(u,v)=>[u,v*2],hue:0x6a2a3a,finish:.3})});
 card(-.155,.004,-.03,.34,false);card(-.13,.0062,-.02,.2,false);card(.165,.004,-.03,-.32,false);card(.01,.0085,.01,-.05,true);
 for(let i=0;i<5;i++)g.rotate([.13,.16,.145,-.17,.2][i],.0062+(i===2?.0035:0),[.13,.125,.14,.14,.11][i],i===2?.1:0,i,0,()=>g.turn(0,0,0,[[0,.013],[.0004,.014],[.002,.014],[.0024,.012],[.0024,0]],gold,2.85,14));
}
