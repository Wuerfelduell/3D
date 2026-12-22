import * as T from 'three';
import {PI,TAU,rnd,color,clamp,tint} from './carve.js';
// The clues of case 1, after the close-ups in the original's scenes. Metres,
// y up, resting on y = 0. Gloss values are explained in clue-craft.js.
const {sin,cos,abs,max,min,sign}=Math;
const ease=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k;
const blend=(a,b,k)=>color(a).clone().lerp(color(b),k);
const along=(rows,x)=>{let i=1;while(i<rows.length-1&&x>rows[i][0])i++;const [a,p]=rows[i-1],[b,q]=rows[i];return mix(p,q,ease(a,b,x))};
const brass=0xbd8a3c,bright=0xe6b458,tarnish=0x6d5228;

// Elias' pole: oak, a long engraved sleeve and the big brass hook, bent shut.
export function pole(g){
 const shaft=t=>[mix(-1.35,1.02,t),.034+.004*sin(t*7),.008*sin(t*5)];
 g.tube([0,.25,.5,.75,1].map(shaft),t=>mix(.031,.026,t),{steps:10,sides:10,cell:'wood',hue:(u,v)=>blend(0x8a5a34,0x54341f,.5+.5*sin(v*9)),finish:.55,uv:(u,v)=>[(v*2.6)%1.0001,u]});
 // Leather grip, wound and dark with water.
 g.tube([[-1.33,.034,0],[-1.1,.035,.003],[-.86,.036,.006]],(t,a)=>.036+.0035*abs(sin(t*30+a*.5)),{steps:30,sides:9,cell:'sleeve',hue:0x3a241a,finish:.62});
 const collar=(x,r,w,hue=brass)=>g.rotate(x,.036,0,0,0,-PI/2,()=>g.turn(0,-w/2,0,[[0,r*.8],[.004,r],[w-.004,r],[w,r*.8]],hue,2.72,12));
 for(const x of [-1.355,-.85,-.2,.44])collar(x,.041,.034);collar(-.17,.036,.016,bright);collar(.47,.036,.016,bright);
 g.tube([[.66,.036,0],[.85,.037,0],[1.06,.039,0],[1.2,.043,-.004]],t=>.037-.005*t,{steps:8,sides:12,cell:'brass',hue:0xc4923f,finish:2.7});
 for(const [x,r] of [[.66,.047],[.7,.042],[.98,.044],[1.05,.042],[1.19,.041]])collar(x,r,.026,x===.7?bright:brass);
 for(let i=0;i<11;i++)g.box(.75+i*.02,.0735,0,.005,.002,i%5?.018:.032,tarnish,2.3);
 for(const x of [.68,.68,1.02,1.12])for(const z of [-1,1])g.ball(x,.062,z*.026,.007,bright,2.85,6);
 const hook=[[1.2,.043,-.004],[1.32,.05,-.035],[1.45,.062,-.105],[1.575,.076,-.09],[1.635,.084,.02],[1.6,.08,.13],[1.49,.066,.175],[1.375,.052,.15],[1.325,.046,.085],[1.262,.044,.088],[1.215,.036,.13]];
 g.tube(hook,t=>.0245-.0065*ease(.72,1,t)+.003*ease(0,.1,.1-t),{steps:44,sides:10,cell:'brass',hue:(u,v)=>blend(0xd3a045,0x7a5826,.4*ease(.2,.45,v)*(1-ease(.45,.6,v))+.25*(.5+.5*cos(u*TAU))),finish:(u,v)=>2.74+.1*sin(v*30)});
 g.ball(...hook.at(-1),.021,brass,2.8,8);
 for(const i of [2,4,6,8]){const [x,y,z]=hook[i];g.ball(x,y+.021,z,.0065,0x3a2e1c,2.4,6)}
 // Water still hanging from the metal.
 for(const [x,y,z] of [[1.6,.052,.13],[1.52,.04,.18],[1.3,.02,.09]])g.ball(x,y,z,.006,0xaec4cf,.97,6,.012);
}
// Crumbs of stone and torn moss below the claw marks.
export function crumbs(g){
 const r=rnd(61);
 for(let i=0;i<26;i++){
  const s=i%2?1:-1,q=.004+r()*r()*.02,x=s*.23+(r()-.5)*.34,z=.2+r()*.2;
  if(i%5===4)g.ball(x,.004,z,q*1.5,tint(0x1f2c18,.7+r()*.6),0,7,.004,q);
  else g.rotate(x,q*.5,z,r()*3,r()*3,r()*3,()=>g.box(0,0,0,q*1.6,q,q*1.3,tint(0x5c5548,.55+r()*.5)));
 }
}
// A square case-gin bottle. Dust lies on everything that faces the sky.
export function bottle(g){
 const r=rnd(12),L=.36;
 const rows=[[0,.0],[.0005,.05],[.004,.0585],[.012,.062],[.2,.071],[.222,.07],[.246,.056],[.262,.034],[.275,.0245],[.312,.022],[.314,.0295],[.336,.0295],[.34,.024],[.342,.0165],[.3,.014],[.27,.013]];
 const section=(a,s)=>{const n=mix(2,7,s);return 1/Math.pow(Math.pow(abs(sin(a)),n)+Math.pow(abs(cos(a)),n),1/n)};
 const wear=Array.from({length:33*24},()=>r());
 // Axis along x, neck towards +x, label face up.
 const at=(u,v)=>{const k=v*(rows.length-1),[h,q]=rows[Math.round(k)],a=u*TAU+PI/4,s=section(a,1-ease(.2,.262,h));return [h-L/2,.0615+q*s*cos(a)*.94,-q*s*sin(a)]};
 g.grid(32,rows.length-1,at,{cell:'brass',
  hue:(u,v)=>{const i=Math.round(u*32)%32,j=Math.round(v*15),a=u*TAU+PI/4,up=cos(a),n=wear[j*33+i];return j>12?color(0x101a17):blend(blend(0x355f3c,0x16331f,.5+.5*sin(a*2)),0x90866f,clamp((up-.02)*.8+(n-.5)*.6,0,.8))},
  finish:(u,v)=>clamp(.95-max(0,cos(u*TAU+PI/4)+.15)*.95,.08,.95)});
 // The label is one sheet around the upper face, its corner has come loose.
 const face=(s,t)=>{const h=.03+.158*t,q=along([[0,.0585],[.012,.062],[.2,.071]],h),x=clamp(s,-1,1),lift=.0011+.016*max(0,(x-.55)*(t-.5))**1.2;return [h-L/2,.0615+q*.94+lift-max(0,abs(x)-.86)*.03,x*q*.92]};
 g.grid(10,8,(u,v)=>face(u*2-1,v),{cell:'label',uv:(u,v)=>[v,1-u],finish:.1,hue:0xe9e0cc});
 // Its cork, and a dead leaf that blew against the glass days ago.
 g.rotate(.245,.013,.075,PI/2,.6,0,()=>g.turn(0,-.016,0,[[0,0],[0,.011],[.032,.0135],[.032,0]],0xa27a4c,0,9));
 g.grid(6,2,(u,v)=>[-.09+u*.095,.004+.016*sin(u*PI)+.012*(v-.5)**2*4,.092+(v-.5)*.056*sin(PI*min(1,u*1.05))],{hue:(u,v)=>v===.5?0x5b2f18:0x9a5a2a,finish:.35});
}
// Nine pennies and a rag from a coat that is much too large.
export function coins(g){
 const r=rnd(98);
 for(let j=0;j<9;j++){
  const x=(j-4)*.23+r()*.14,z=sin(j*1.9)*.2,lean=j===3||j===7?.3:.03,q=.034;
  g.rotate(x,lean>.1?.0125:.0025,z,lean*sin(j),r()*TAU,lean*cos(j),()=>{
   const hue=[0xb8713c,0xa8602f,0xc98a4e,0x8d5a38][j%4];
   g.turn(0,0,0,[[0,q-.002],[.0012,q],[.0062,q],[.0074,q-.002]],hue,2.7,18);
   g.grid(18,1,(u,v)=>[(1-v)*(q-.002)*sin(u*TAU),.0074,(1-v)*(q-.002)*cos(u*TAU)],{cell:'coin',uv:(u,v)=>[.5+.49*(1-v)*sin(u*TAU),.5-.49*(1-v)*cos(u*TAU)],hue,finish:2.66});
  });
  if(j===4)g.rotate(x+.02,.011,z+.018,.07,1,.05,()=>g.turn(0,0,0,[[0,q-.002],[.001,q],[.006,q],[.0072,q-.002],[.0072,0]],0x9a6238,2.6,16));
 }
 const n=18,rough=Array.from({length:4*n+3},()=>r()),edge=rough.map((a,i)=>.5*a+.3*(rough[i+1]??a)+.2*(rough[i+2]??a));
 const rag=(u,v)=>{const i=Math.round(u*n),j=Math.round(v*12),x=(u-.5)*.27+(j===0||j===12?.0:.0)+(i===0?-edge[j]*.03:i===n?edge[n+j]*.035:0),z=(v-.5)*.19*(1-.25*u)+(j===0?-edge[2*n+i]*.03:j===12?edge[3*n+i]*.045:0);
  return [x,.007+.021*max(0,sin(u*7.5+v*2.4))*sin(v*PI)+.02*ease(.72,1,u)*ease(.4,1,v),z]};
 g.at(-.65,0,.27,.55,()=>{
  g.grid(n,12,(u,v)=>rag(u,1-v),{cell:'scrap',hue:(u,v)=>blend(0x7d5636,0x4d3423,.5+.5*sin(u*9+v*5)),finish:.18});
  for(let i=0;i<13;i++){const p=rag(i%2?1:(i+.5)/13,i%2?(i+.5)/13:0);g.rod(p,[p[0]+(i%2?.02+r()*.022:(r()-.5)*.02),.003,p[2]+(i%2?(r()-.5)*.02:-.016-r()*.026)],.0013,0xa27a50,.1,3)}
  // A horn button hangs on by its last thread.
  g.rotate(-.03,.036,.02,.14,0,.1,()=>{g.turn(0,0,0,[[0,.013],[.0045,.0165],[.007,.0145],[.0052,.0105],[.0052,0]],0x2c1d14,.8,14);for(const s of [-1,1])g.rod([s*.004,.0055,-.003],[s*.004,.0055,.003],.0014,0xcdb186,0,4)});
 });
}
// Elias' lamplighter's coat, hung up by its loop. Heavy with canal water: it
// drags downwards, the folds are deep and the hem is black.
export function coat(g){
 const wool=0x574c36,lit=0x685c42,soaked=0x171a1a,base=.5,neck=1.655;
 const W=[[0,.395],[.2,.35],[.5,.3],[.72,.285],[.84,.275],[.93,.17],[1,.085]],D=[[0,.165],[.3,.132],[.6,.125],[.84,.118],[.93,.09],[1,.066]];
 const wet=v=>1-ease(.06,.5,v);
 const body=(a,v,out=0)=>{
  const loose=Math.pow(1-v,.85),front=abs(sin(a/2))**.6;
  const fold=(sin(a*7+1.1*sin(a*2)+.5)*.046+sin(a*12+2.2+v*1.7)*.016)*loose*mix(.45,1,front)+.006*sin(a*5+v*17)*(1-loose);
  const w=along(W,v)+fold+out,d=along(D,v)+fold*.8+out;
  return [w*sin(a),mix(base,neck,v)+(.018*sin(a*3+.4)+.012*sin(a*7+1))*(1-v)-.02*max(0,cos(a))*(1-v),max(-.075,d*cos(a))];
 };
 const cloth=(k,lo=0)=>({hue:(u,v)=>{const w=wet(lo+(1-lo)*v);return blend(blend(wool,lit,.5+.5*sin(u*41+v*3)),soaked,.82*w+.1)},finish:(u,v)=>.3+.5*wet(lo+(1-lo)*v)});
 // One wrapped sheet: it starts under the front and closes over itself.
 const turn=u=>-.2+u*(TAU+.36);
 g.grid(54,14,(u,v)=>body(turn(u),v,.022*ease(.9,.97,u)-.006*ease(.1,0,u)),{cell:'cloth',...cloth(),shade:(u,v)=>{const a=turn(u);return .42+.58*clamp(.55+.8*(sin(a*7+1.1*sin(a*2)+.5)),0,1)*(1-v)+.58*v}});
 g.tube(Array.from({length:19},(_,i)=>{const v=i/18*.93;return body(turn(1),v,.024)}),.006,{steps:22,sides:5,hue:(u,v)=>blend(0x4a3f2b,soaked,.7*wet(v)),finish:.4});
 g.tube(Array.from({length:49},(_,i)=>body(turn(i/48),0,.004)),.007,{steps:40,sides:4,hue:soaked,finish:.85});
 // Sleeves, creased at the elbow, their turned cuffs hanging open.
 for(const s of [-1,1]){
  const arm=[[s*.2,1.49,.0],[s*.285,1.35,.012],[s*.345,1.14,.03],[s*.368,.95,.06],[s*.35,.785,.1]];
  g.tube(arm,(t,a)=>mix(.088,.058,ease(0,.9,t))*(1+.09*sin(t*34+cos(a)*1.4)*ease(.3,.55,t)*(1-ease(.72,.9,t))+.05*sin(a*3+t*5)),{steps:20,sides:12,cell:'sleeve',uv:(u,v)=>[u,1-v],hue:(u,v)=>blend(wool,soaked,.12+.62*ease(.5,1,v)),finish:(u,v)=>.32+.4*v});
  g.tube([arm[3],arm[4]].map(([x,y,z],i)=>i?[x-s*.001,y-.012,z+.002]:[x-s*.0125,y-.082,z+.021]),(t,a)=>.068+.004*t+.003*sin(a*2),{steps:3,sides:14,cell:'sleeve',uv:(u,v)=>[u,v*.3],hue:blend(0x6a5534,soaked,.45),finish:.62});
  g.ball(s*.351,.838,.16,.013,bright,2.86,9,.013,.007);
  // Pocket flap, buttoned.
  g.grid(7,3,(u,v)=>{const a=s*(.5+u*.62),p=body(a,.365-v*.075+.02*u,.016+.006*v);return p},{cell:'sleeve',uv:(u,v)=>[u,v*.2],hue:blend(wool,soaked,.42),finish:.5});
 }
 // The short cape of the lamplighters.
 const cape=(u,v)=>{
  const a=.17+u*(TAU-.34),k=1-v,w=along([[0,.462],[.42,.415],[.68,.325],[.88,.17],[1,.1]],v),d=along([[0,.215],[.45,.178],[.75,.14],[1,.084]],v),f=sin(a*8+.9*sin(a)+1)*.036*k+sin(a*13+v*3)*.011*k;
  return [(w+f)*sin(a),mix(1.13,1.672,v)-.05*k*(abs(sin(a))**2)+.012*sin(a*8+2)*k,max(-.085,(d+f)*cos(a))];
 };
 g.grid(48,8,cape,{cell:'cloth',uv:(u,v)=>[.03+.94*u,.03+v*.62],hue:(u,v)=>blend(blend(lit,wool,.5+.5*sin(u*50)),soaked,.12+.22*(1-v)),finish:(u,v)=>.36+.12*(1-v),shade:(u,v)=>{const a=.17+u*(TAU-.34);return .45+.55*clamp(.5+.8*sin(a*8+.9*sin(a)+1),0,1)*(1-v)+.55*v}});
 const trim={sides:4,hue:0x3f3524,finish:.42};
 g.tube(Array.from({length:57},(_,i)=>cape(i/56,0)),.0065,{steps:44,...trim});
 for(const u of [0,1])g.tube(Array.from({length:11},(_,i)=>cape(u,i/10)),.0065,{steps:12,...trim});
 // Turned-down collar with long points.
 const fall=(u,v)=>{
  const a=.3+u*(TAU-.6),near=ease(.55,1,cos(a)),q=[[.088,0],[.086,.05],[.098,.072],[.13,.054],[.158+.03*near,-.012-.05*near]][Math.round(v*4)];
  return [q[0]*1.12*sin(a),1.655+q[1]+.012*cos(a),q[0]*.92*cos(a)+.004];
 };
 g.grid(26,4,fall,{cell:'sleeve',uv:(u,v)=>[v*.6,u],hue:(u,v)=>v<.3?0x2b2a20:0x6b5f44,finish:.34});
 g.tube(Array.from({length:27},(_,i)=>fall(i/26,1)),.005,{steps:34,...trim});
 // Chain and lion-head clasps of the cape.
 for(const s of [-1,1])g.ball(s*.062,1.6,.115,.017,bright,2.86,10,.017,.009);
 g.tube([[-.06,1.597,.122],[0,1.572,.134],[.06,1.597,.122]],(t)=>.0042+.0022*sin(t*70),{steps:20,sides:5,hue:brass,finish:2.8});
 // Two rows of brass buttons, stamped with a lamp.
 for(let j=0;j<4;j++)for(const s of [-1,1]){
  const v=.13+j*.115,a=Math.asin(clamp((s*.07+.012)/along(W,v),-1,1)),[x,y,z]=body(a,v,.024);
  g.rotate(x,y,z+.002,PI/2,0,0,()=>{g.turn(0,0,0,[[0,.019],[.005,.021],[.009,.0185],[.0075,.0155],[.0105,.007],[.0108,0]],j===1&&s>0?tarnish:0xdba95a,2.88,14)});
 }
 // Loop over the spike of the railing.
 g.tube([[-.012,1.68,-.05],[-.014,1.8,-.02],[0,1.87,.0],[.014,1.8,-.02],[.012,1.68,-.05]],.006,{steps:12,sides:5,hue:0x3a3020,finish:.3});
 // Drops along the hem, about to fall.
 for(let i=0;i<15;i++){const [x,y,z]=body(i*.62-1.9,0,.002);if(z>-.02)g.ball(x,y-.012,z,.0048,0xb9cdd6,.98,6,.011)}
}
// Black wax with the eye pressed into it. Seen only with Spirit Sight.
export function seal(g){
 const R=.125,edge=a=>R*(1+.07*sin(a*3+.6)+.05*sin(a*5+2)+.03*sin(a*9));
 const eye=(x,z)=>{
  x/=R;z/=R;const d=Math.hypot(x,z),line=(q,w)=>max(0,1-abs(q)/w);
  const lid=.24*(1-(x/.52)**2);let h=.55*line(d-.66,.045)+.5*line(d-.58,.03);
  if(abs(x)<.54)h=max(h,line(abs(z)-lid,.05));
  h=max(h,line(d-.135,.045),d<.06?.9:0);
  if(d>.3&&d<.54){const a=Math.atan2(x,z)*16/TAU;h=max(h,abs(z)>lid+.07?.6*line(a-Math.round(a),.16):0)}
  return h;
 };
 const at=(u,v)=>{
  const a=u*TAU,k=1-v,q=k*edge(a)*(k>.8?1:mix(1,R/edge(a),1-k)),x=q*sin(a),z=q*cos(a),d=q/R;
  const lip=.02*ease(.72,.84,d)*(1-ease(.88,1.02,d))*(1+.3*sin(a*4)),floor=.011*(1-ease(.9,1.04,d));
  return [x,v===0?0:floor+lip+(d<.72?eye(x,z)*.0085:0),z];
 };
 g.grid(72,30,at,{hue:(u,v)=>{const [x,,z]=at(u,v),k=Math.hypot(x,z)/R<.72?eye(x,z):0;return blend(0x15121c,0x2f8f8c,k*.8)},finish:.86});
 for(const [x,z,r] of [[.155,-.05,.018],[.185,-.075,.007],[-.13,.115,.012],[-.02,.158,.009]])g.ball(x,.002,z,r,0x15121c,.88,9,r*.5);
}
