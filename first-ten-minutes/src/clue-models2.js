import * as T from 'three';
import {PI,TAU,rnd,color,clamp,tint} from './carve.js';
import {noise,mark} from './clue-craft2.js';
// The clues of case 2, after the graveyard and lullaby scenes of the original.
// Metres, y up, resting on y = 0, front towards +z. Gloss values are explained
// in clue-craft2.js.
const {sin,cos,abs,max,min,sqrt,hypot,round}=Math;
const ease=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k;
const blend=(a,b,k)=>color(a).clone().lerp(color(b),clamp(k,0,1));
const along=(rows,x)=>{let i=1;while(i<rows.length-1&&x>rows[i][0])i++;const [a,p]=rows[i-1],[b,q]=rows[i];return mix(p,q,ease(a,b,x))};
// Lines of a grid that lie closer together where an edge has to be sharp.
const lines=(from,to,n,...edges)=>[...Array.from({length:n+1},(_,i)=>mix(from,to,i/n)),...edges.flatMap(([e,w])=>[e-w,e+w])].sort((a,b)=>a-b);
const pick=(list,k)=>list[round(k*(list.length-1))];
const brass=0xc08c3a,gold=0xe8b95c,tarnish=0x6d5228,clay=0x9a8350,wet=0x64512e,iron=0x2b2a2a,red=0x6e2f20,dark=0x35170f;
const rust=noise(5),cloud=noise(8),fine=noise(13);

// Lilian's stone: a small arched slab, sunk in and leaning.
export function headstone(g){
 const W=.27,D=.062,crown=x=>{const a=abs(x);return a>.21?.6-.02*ease(.21,.27,a):mix(.6,.6+sqrt(max(0,.0441-a*a)),ease(.212,.198,a))};
 const xs=lines(-W+.012,W-.012,20,[-.205,.004],[.205,.004]);
 const mossy=(x,y,n=cloud(x*14+3,y*14))=>max(ease(.3,-.04,y)*(.35+n*.9),ease(.52,.62,y)*ease(.2,.26,abs(x))*n);
 const hue=(x,y)=>blend(blend(0x7f8b93,0x5c6870,cloud(x*7,y*7+4)),0x45523a,mossy(x,y)*.95);
 for(const s of [1,-1])g.grid(xs.length-1,9,(u,v)=>{const x=pick(xs,u)*s;return [x,mix(-.12,crown(x)-.012,v),s*(D+.0025*(cloud(x*9,v*7)-.5))]},{
  cell:s>0?'stone':'grey',uv:(u,v)=>{const x=pick(xs,u),y=mix(-.12,crown(x)-.012,v);return s>0?[x/.54+.5,clamp((y-.09)/.725,0,1)]:[x+.5,y*3]},hue:(u,v)=>{const x=pick(xs,u);return hue(x,mix(-.12,crown(x),v))},finish:.12});
 // The rim runs once round the outline: chamfer, side, chamfer. Weather has bitten into it.
 const path=[[-W,-.12],[-W,.1],[-W,.3],[-W,.46],[-W,.56],[-.262,.578],[-.24,.587],[-.216,.594],...Array.from({length:19},(_,i)=>{const a=PI-i*PI/18;return [.21*cos(a),.6+.21*sin(a)]}),[.216,.594],[.24,.587],[.262,.578],[W,.56],[W,.46],[W,.3],[W,.1],[W,-.12]];
 const n=path.length-1,bite=path.map((_,i)=>(i*7%11===3?.009:0)+.003*cloud(i*1.7,2));
 g.grid(n,5,(u,v)=>{
  const i=round(u*n),[a,b]=path[max(0,i-1)],[c,d]=path[min(n,i+1)],l=hypot(c-a,d-b)||1,nx=-(d-b)/l,ny=(c-a)/l,j=round(v*5),[q,z]=[[.013,D],[.004+bite[i],D-.003],[bite[i]*.5,D-.013],[bite[(i+5)%n]*.5,.013-D],[.004,.003-D],[.013,-D]][j];
  return [path[i][0]-nx*q,path[i][1]-ny*q,z];
 },{cell:'grey',uv:(u,v)=>[u*2.4,v*.8],hue:(u,v)=>{const [x,y]=path[round(u*n)],k=round(v*5);return blend(hue(x,y),k===1||k===2?0xa3adb0:0x5a656c,k===1||k===2?.35:.2)},finish:.14});
}
// A small dry wreath: three twigs wound round each other, leaves, a ribbon.
export function wreath(g){
 const r=rnd(31),R=.15,ring=a=>[R*sin(a),R*cos(a)*.97,0];
 for(let k=0;k<3;k++)g.tube(Array.from({length:25},(_,i)=>{const a=i*TAU/24,[x,y]=ring(a),t=a*7+k*TAU/3;return [x*(1+.075*cos(t)),y*(1+.075*cos(t)),.011*sin(t)]}),.0048,{steps:26,sides:4,cell:'bark',uv:(u,v)=>[u,v*6],hue:[0x6b5238,0x574330,0x7a6044][k],finish:.1});
 for(let i=0;i<96;i++){
  const a=i*TAU/96+r()*.1,[x,y]=ring(a),out=(r()-.35)*1.7,l=.042+r()*.036,w=l*.36,c=[0x6e5a34,0x54502e,0x8a6a3c,0x4a3a26][i%4];
  g.rotate(x*(1+(r()-.5)*.16),y*(1+(r()-.5)*.16),.004+r()*.012,(r()-.5)*1.3,(r()-.2)*.9,-a-PI/2+out,()=>{
   // Folded along the middle rib and curled at the tip.
   const p=[[0,0,0],[w,l*.45,.006],[0,l*.5,0],[-w,l*.45,.006],[0,l,.008+r()*.012]],h=tint(c,.7+r()*.7);
   for(const t of [[p[0],p[1],p[2]],[p[0],p[2],p[3]],[p[2],p[1],p[4]],[p[2],p[4],p[3]]])g.facet(t,[0,l*.4,-1],h,.12,()=>[.5,.5]);
  });
 }
 // Paper roses, grey with rain.
 for(const [a,q] of [[2.6,.021],[3.15,.026],[3.7,.02]]){const [x,y]=ring(a);for(let j=0;j<7;j++){const b=j*2.4,k=j/7;g.rotate(x+q*k*.55*sin(b),y+q*k*.55*cos(b),.022-.008*k,.5*k*cos(b),-.5*k*sin(b),b,()=>g.grid(4,2,(u,v)=>[(u-.5)*q*(.7+k*.7)*(1-.35*v),v*q*(.5+.5*k),q*.3*sin(u*PI)*v],{hue:tint(0x9a8f86,.62+.5*k),finish:.1}))}}
 for(const s of [-1,1])g.grid(3,7,(u,v)=>[s*(.012+v*.05)+(u-.5)*.022+.008*sin(v*7),-.128-v*.105,.024+.008*sin(v*9+s)],{cell:'cloth',uv:(u,v)=>[u*.2,v],hue:(u,v)=>blend(0x4a5a72,0x2c3444,v),finish:.14});
}
// A lump of clay, cut by the spade on one side.
const lump=(g,x,y,z,r,seed,hue=clay)=>{
 const n=noise(seed);g.grid(8,6,(u,v)=>{const a=u*TAU,b=(v-.5)*PI,q=r*(.72+.5*n(3+cos(a)*1.3+v*2,3+sin(a)*1.3+v));return [x+q*sin(a)*cos(b),y+max(-r*.3,q*.72*sin(b)),z+q*cos(a)*cos(b)]},{cell:'clay',uv:(u,v)=>[u*.6+seed*.13,v*.4],hue:(u,v)=>blend(tint(hue,.62),tint(hue,1.18),v),finish:.3});
};
// The child's coffin, forced open. Head towards -z. Cloth still lines it, and
// something with four corners has lain on it for twelve years.
export const coffinSize=[1.34,.5,.27];
export function coffin(g){
 const [L,W,H]=coffinSize,half=z=>mix(W/2,W/2-.035,(z+L/2)/L),r=rnd(44);
 const board=(x,y,z,w,h,d,c=0x6b4a34)=>g.beam(x,y,z,w,h,d,tint(c,.8+r()*.35),.2,{b:.0035,edge:1.25,rough:.0016});
 g.wear('bark',1.1,()=>{
  g.beam(0,.012,0,W-.03,.024,L-.02,0x4a3526,.15);
  for(const s of [-1,1])g.at(s*(half(0)-.011),0,0,-s*.026,()=>{
   board(0,.08,0,.022,.108,L);board(0,.194,.004,.022,.116,L-.004);g.beam(s*.005,H-.008,0,.04,.017,L+.02,0x8a6040,.3,{b:.005,edge:1.35});
   for(const z of [-.58,-.2,.2,.58])g.beam(s*.013,.14,z,.008,.24,.036,0x5a3f2c,.2,{b:.002});
  });
  for(const s of [-1,1]){const w=half(s*L/2)*2;board(0,.08,s*(L/2-.011),w-.02,.108,.022);board(0,.194,s*(L/2-.011),w-.02,.116,.022);g.beam(0,H-.008,s*(L/2-.009),w+.01,.017,.04,0x8a6040,.3,{b:.005,edge:1.35})}
 });
 for(const s of [-1,1])for(const z of [-.6,-.36,-.05,.08,.31,.57])g.rod([s*(half(z)-.004),H-.002,z],[s*(half(z)-.002+r()*.014),H+.012+r()*.022,z+(r()-.5)*.02],.0026,0x5a4436,2.3,4);
 // The lining is one sheet from rim to rim. Lines run close along the print.
 const Z=L/2-.03,zc=mix(-Z,Z,mark.x),zl=mark.w*Z,cross=.7,xl=mark.h*cross/2;
 const zs=lines(-Z,Z,22,[zc-zl,.0045],[zc+zl,.0045]),us=lines(-.5,.5,18,[-xl/cross,.006],[xl/cross,.006]);
 const at=(U,z)=>{
  const w=half(z)-.026,s=U*cross,a=abs(s),d=a-w,edge=ease(Z,Z-.05,abs(z));
  const inside=ease(.0045,-.0045,abs(z-zc)-zl)*ease(.0045,-.0045,a-xl);
  let y=.036+.02*cloud(z*9+4,s*9+4)+.012*abs(sin(z*21+s*9+3*cloud(z*4,s*4)))*(1-inside);
  y=mix(y+.014*ease(.09,0,max(abs(z-zc)-zl,a-xl)),.03,inside);
  if(d<0)return [s,y+.19*(1-edge)*(1-edge)+.02*ease(-.05,0,d),z];
  // Up the side, over the rim, and down in rags.
  return [Math.sign(s)*(w-.004+.01*fine(z*24,d*30)+.03*ease(.17,.24,d)),min(y+.02+d,H-.05+.012*fine(z*30,1)),z];
 };
 g.grid(us.length-1,zs.length-1,(u,v)=>at(pick(us,u),-pick(zs,v)),{cell:'linen',uv:(u,v)=>[1-(pick(zs,v)/Z+1)/2,pick(us,u)+.5],
  hue:(u,v)=>{const s=pick(us,u)*cross,z=-pick(zs,v),inside=abs(z-zc)<zl&&abs(s)<xl;return inside?0xb59a78:blend(0xe6cf9c,0x7c6238,.2+.8*max(ease(.16,.3,abs(s)),ease(.36,.55,abs(z)))*(.5+.6*cloud(z*11,s*11)))},finish:.06,shade:(u,v)=>{const s=abs(pick(us,u)*cross),z=pick(zs,v);return .55+.45*ease(.3,.16,s)*ease(.56,.44,abs(z))}});
 for(const [x,z,q,s] of [[-.1,.5,.03,3],[.12,.55,.02,4],[.13,-.43,.022,5],[-.13,.38,.015,6]])lump(g,x,.052,z,q,s);
}
// The head of the pit, where the spade went in cleanly: a row of scooped bites,
// each with the same thin ridge standing where the notch in the blade left it.
// Turf and dark soil on top, yellow clay below. Runs along x, faces +z.
export function bites(g){
 const w=.188,n=8,ridge=.66,xs=[];for(let i=0;i<n;i++)for(const k of [.0,.1,.32,.52,ridge-.05,ridge,ridge+.05,.86])xs.push((i-n/2+k)*w);xs.push(n/2*w);
 const face=x=>{const t=x/w+n/2+1e-6,i=clamp(Math.floor(t),0,n-1);return [i,clamp(t-i,0,1)]},stand=k=>max(0,1-abs(k-ridge)/.052);
 g.grid(xs.length-1,9,(u,v)=>{
  const x=pick(xs,u),[i,k]=face(x),y=mix(-.68-.07*cloud(x*5,3),.02+.014*sin(i*4.1)*sin(k*PI)+.014*cloud(x*19,2),v);
  return [x,y,.075-.022*sin(k*PI)*(1+.4*sin(i*2.7))+.02*stand(k)*ease(0,.4,v)+.02*(cloud(x*7,y*8)-.5)+.006*fine(x*40,y*36)+.05*(1-v)**3-.09*ease(.86,1,v)];
 },{cell:'clay',uv:(u,v)=>[u*4,v],hue:(u,v)=>{const x=pick(xs,u),[,k]=face(x);return blend(blend(blend(0x8f7644,0x6d5730,cloud(x*8,v*7)),0x40352a,ease(.6,.82,v+.2*(cloud(x*6,v*3)-.5))),0xb39c62,.5*stand(k)*ease(.9,.5,v))},
  finish:.06,shade:(u,v)=>{const [,k]=face(pick(xs,u));return (.62+.38*ease(0,.5,v))*(1-.38*max(0,1-abs(k-ridge+.09)/.07)-.38*max(0,1-abs(k-ridge-.09)/.07)-.3*max(0,1-k/.12)-.2*max(0,1-(1-k)/.14))}});
}
// A flat pat of clay at the edge where the spade was knocked clean: the whole
// blade is printed into it, notch and all. Blade tip towards -z.
const notchAt=.034,nick=.024;
const bladeEdge=x=>.012*(1-(x/.095)**2)-.042*max(0,1-abs(x-notchAt)/nick);
export function stamp(g){
 const R=[.38,.36],xs=lines(-R[0],R[0],13,[-.095,.003],[.095,.003],[notchAt-nick,.001],[notchAt,.005],[notchAt+nick,.001]),zs=lines(-R[1],R[1],13,[-.15,.004],[-.135,.004],[-.118,.004],[.15,.003]);
 const deep=(x,z)=>{const tip=-.147-bladeEdge(x),a=ease(.0035,-.0035,abs(x)-.095),b=ease(-.0035,.0035,z-tip)*ease(.16,.145,z);return max(a*b,.8*ease(.026,.02,abs(x))*ease(.13,.15,z)*ease(.28,.2,z))};
 const at=(x,z)=>{const d=hypot(x/R[0],z/R[1])+.4*(cloud(x*7+5,z*7+5)-.5)+.12*(fine(x*30,z*30)-.5),lip=max(0,1-abs(hypot(max(0,abs(x)-.095),max(0,abs(z)-.147))-.013)/.02)*(1-deep(x,z));
  return [x*1.18,-.035+.085*ease(1,.45,d)*(.8+.35*cloud(x*11,z*11))+.012*lip*ease(1,.6,d)-.036*deep(x,z)+.005*fine(x*60,z*60),z*1.18]};
 g.grid(xs.length-1,zs.length-1,(u,v)=>at(pick(xs,u),-pick(zs,v)),{cell:'clay',uv:(u,v)=>[pick(xs,u)*1.3+.5,pick(zs,v)*1.3+.5],
  hue:(u,v)=>{const x=pick(xs,u),z=-pick(zs,v),k=deep(x,z);return blend(blend(clay,wet,cloud(x*12,z*12)),k>.5?0x33291a:0xd2bb80,k>.5?.92:.3+.6*(abs(x)<.095&&z<-.05&&z>-.17))},finish:(u,v)=>.1+.3*deep(pick(xs,u),-pick(zs,v))});
 for(const [x,z,q,s] of [[.25,.1,.03,8],[-.27,-.06,.024,9],[-.2,.24,.034,10],[.2,-.2,.02,11]])lump(g,x,.012,z,q,s);
}
// Moll's spade, set against his barrel with the blade up. The grip stands on y = 0,
// the blade ends at 1.12.
export function spade(g){
 const S=.8,L=.31,front=lines(-.095,.095,18,[notchAt-nick,.0008],[notchAt,.004],[notchAt+nick,.0008]);
 const edge=x=>L-.012+bladeEdge(x),crust=(x,y)=>clamp((.62*cloud(x*26+9,y*22)+.5*fine(x*60,y*60)-.45-.34*ease(.09,.27,y)-.5*ease(.23,.275,y)+.3*ease(.085,.02,y)+.12*ease(.03,.09,abs(x)))*2.4,0,1);
 for(const s of [1,-1]){
  const xs=s>0?front:lines(-.095,.095,8,[notchAt-nick,.0008],[notchAt,.004],[notchAt+nick,.0008]);
  g.grid(xs.length-1,s>0?16:9,(u,v)=>{
   const x=pick(xs,u),y=v*edge(x),dish=.012*(1-(x/.095)**2)*(1-.5*v),rib=.007*max(0,1-abs(x)/.02)*ease(.2,.02,y);
   return [x*(1-.06*v),S+y,s*(.0016+rib)-dish];
  },{cell:'steel',uv:(u,v)=>[pick(xs,u)/.2+.5,v],
   hue:(u,v)=>{const x=pick(xs,u),y=v*edge(x);return blend(blend(0x4d5054,0x5e4230,rust(x*22,y*22)*.9-.1),0xdfe2e2,.95*ease(.04,.004,edge(x)-y)+.4*ease(.5,.9,v)*fine(x*9,y*30))},finish:(u,v)=>2.5+.3*ease(.8,1,v)});
 }
 // Clay from the grave. It stands off the steel wherever the noise is high enough.
 g.grid(22,28,(u,v)=>{const x=mix(-.0965,.0965,u),y=mix(-.004,L-.026,v),k=crust(x,y);return [x*(1-.06*v),S+y,.0016-.012*(1-(x/.095)**2)*(1-.5*v)-.004+.0045*ease(.03,.2,k)+ease(.1,.8,k)*(.006+.013*cloud(x*50,y*50))]},{cell:'clay',uv:(u,v)=>[u*.8,v],
  skip:(u,v)=>crust(mix(-.0965,.0965,u),mix(-.004,L-.026,v))<.02,hue:(u,v)=>{const x=u*.19,y=v*.3;return blend(wet,0xb8a264,.15+cloud(x*50,y*50)*.55+.3*fine(x*70,y*70))},finish:.05});
 // Rolled treads for the boot, then the socket with its rivets.
 for(const s of [-1,1])g.tube([[s*.018,S+.004,-.004],[s*.06,S+.002,-.006],[s*.098,S+.004,-.006]],.0065,{steps:5,sides:7,cell:'steel',uv:(u,v)=>[v*.5,u*.1],hue:0x8a8780,finish:2.55});
 g.tube([[0,S+.13,.002],[0,S+.05,.004],[0,S-.03,.004],[0,S-.17,.004]],t=>.011+.0095*ease(0,.55,t),{steps:10,sides:10,cell:'steel',hue:(u,v)=>blend(0x68635e,0x5c3c28,rust(u*5,v*7)),finish:2.5});
 for(const y of [S-.06,S-.13])for(const s of [-1,1])g.ball(0,y,.004+s*.021,.006,0x9a958c,2.7,7,.006,.004);
 // Ash wood, polished by two hands, dark where the sweat went in.
 const shaft=t=>[.004*sin(t*4),mix(S-.15,.17,t),.004+.012*sin(t*PI)];
 g.tube([0,.25,.5,.75,1].map(shaft),t=>.0175+.0015*sin(t*9),{steps:14,sides:10,cell:'wood',uv:(u,v)=>[v*1.7,u*.5],hue:(u,v)=>blend(blend(0x9a6c42,0x5c3c24,cloud(v*9,u*3)),0xc99a62,.75*ease(.25,.45,v)*ease(.85,.6,v)),finish:(u,v)=>.35+.35*ease(.2,.5,v)});
 g.tube([shaft(.04),shaft(.1),shaft(.17)],(t,a)=>.0205+.0022*abs(sin(t*28+a*.5)),{steps:16,sides:8,cell:'cloth',hue:0x5e4a32,finish:.2});
 // Split handle with a turned grip.
 for(const s of [-1,1])g.tube([[0,.2,.006],[s*.022,.14,.006],[s*.054,.085,.006],[s*.058,.02,.006]],t=>.0125-.0025*t,{steps:9,sides:7,cell:'wood',uv:(u,v)=>[v*.5,u*.4],hue:(u,v)=>blend(0x7a5232,0xa87a4c,v),finish:.55});
 g.tube([[-.066,.022,.006],[0,.022,.006],[.066,.022,.006]],t=>.0145+.002*sin(t*PI),{steps:8,sides:9,cell:'wood',uv:(u,v)=>[v*.4,u*.4],hue:(u,v)=>blend(0x7a5232,0xc2925c,sin(v*PI)),finish:.68});
}
// Moll's jacket: heavy moleskin with leather on the shoulders, hung up by its
// loop at y = 0, so everything runs down from there. Clay on hem and cuffs.
const cut=[[-.78,.262,.098],[-.55,.248,.1],[-.35,.236,.098],[-.24,.226,.09],[-.13,.172,.072],[-.05,.09,.052],[-.015,.066,.046]];
export function jacket(g){
 const wool=0x5d574a,lit=0x7a725e,low=.78;
 const W=cut.map(c=>[c[0],c[1]]),D=cut.map(c=>[c[0],c[2]]),Y=v=>mix(-low,-.015,v);
 const gap=v=>.1+.62*ease(.62,1,v)+.2*ease(.3,0,v);
 const body=(a,v,out=0)=>{
  const y=Y(v),loose=1-ease(.45,.95,v),f=(.02*sin(a*6+1.3*sin(a*2)+.6)+.009*sin(a*11+v*5))*loose+.006*sin(a*9+v*26)*ease(.4,.7,v)*(1-ease(.85,1,v)),drag=.02*sin(a*3+v*9)*ease(.95,.7,v)*.4;
  const w=along(W,y)+f+out,d=along(D,y)+f*.8+out;
  return [w*sin(a),y+drag*.5+.012*sin(a*4)*(1-v),max(-.055,d*cos(a))];
 };
 const soil=(a,v)=>ease(.2,.02,v)*(.25+cloud(a*5,v*20));
 const hue=(a,v)=>blend(blend(blend(wool,lit,.5+.5*sin(a*6+1.3*sin(a*2)+.6)),0x4a3f30,.45*cloud(a*3+7,v*8)),0x97804c,.75*soil(a,v));
 // One sheet from the left front edge round the back to the right one.
 const turn=(u,v)=>gap(v)+u*(TAU-2*gap(v));
 g.grid(42,14,(u,v)=>body(turn(u,v),v),{cell:'cloth',uv:(u,v)=>[u*4.6,v*2.3],hue:(u,v)=>hue(turn(u,v),v),finish:.14,shade:(u,v)=>{const a=turn(u,v);return .5+.5*clamp(.6+.7*sin(a*6+1.3*sin(a*2)+.6),0,1)*(1-v)+.5*v}});
 // Dark lining behind the open front, and the turned edges.
 g.grid(16,10,(u,v)=>{const a=-1.25+u*2.5,[x,y,z]=body(a,mix(.12,.97,v));return [x*.86,y,min(z-.03,.04)]},{cell:'cloth',uv:(u,v)=>[u*2,v*2],hue:0x3a2c22,finish:.1,shade:()=>.55});
 for(const s of [0,1]){
  const edge=Array.from({length:13},(_,i)=>body(turn(s,i/12),i/12,.002));
  g.tube(edge,.0055,{steps:18,sides:5,cell:'cloth',hue:0x5a4a34,finish:.14});
  // A stitched band beside the edge.
  g.grid(2,14,(u,v)=>body(turn(s,v)+(s?-1:1)*(.03+u*.13),v*.9+.02,.0035),{cell:'cloth',uv:(u,v)=>[u*.4,v*2.4],hue:(u,v)=>blend(0x6a5a40,hue(3,v),.3),finish:.16});
 }
 g.tube(Array.from({length:41},(_,i)=>body(turn(i/40,0),0,.001)),.0065,{steps:32,sides:4,cell:'cloth',hue:(u,v)=>blend(0x5a4a34,0x97804c,.7*cloud(v*20,3)),finish:.16});
 for(let j=0;j<4;j++){const v=.2+j*.16,a=TAU-gap(v)-.09,[x,y,z]=body(a,v,.006);g.rotate(x,y,z,PI/2-.1,0,0,()=>{g.turn(0,0,0,[[0,.0125],[.004,.0135],[.0062,.0115],[.0045,.0085],[.0045,0]],0x3c2a1c,.62,9);for(const s of [-1,1])g.rod([s*.0035,.005,-.003],[s*.0035,.005,.003],.0012,0xb79f74,0,4)})}
 // Sleeves hang straight, creased at the elbow, cuffs stiff with clay.
 for(const s of [-1,1]){
  const arm=[[s*.1,-.075,-.002],[s*.176,-.15,.004],[s*.226,-.26,.012],[s*.262,-.41,.02],[s*.276,-.57,.044],[s*.262,-.7,.07]];
  g.tube(arm,(t,a)=>mix(.076,.05,ease(.1,.85,t))*mix(.5,1,ease(0,.17,t))*(1+.1*sin(t*38+cos(a)*1.6)*ease(.3,.5,t)*ease(.85,.65,t)+.07*sin(a*3+t*5)),{steps:16,sides:12,cell:'cloth',uv:(u,v)=>[u*1.4,v*4.6],hue:(u,v)=>blend(blend(wool,lit,.5+.5*sin(u*TAU*2+v*9)),0x97804c,.8*ease(.72,1,v)*cloud(u*9,v*14)),finish:.14,shade:(u,v)=>.72+.28*sin(u*PI)});
  g.tube([[s*.267,-.655,.061],[s*.2615,-.705,.071]],(t,a)=>.0545+.003*sin(a*2),{steps:3,sides:14,cell:'cloth',uv:(u,v)=>[u*1.7,v*.3],hue:(u,v)=>blend(0x6a5a40,0x97804c,.6*cloud(u*8,v*3)),finish:.18});
 }
 // Collar, folded over.
 const fall=(u,v)=>{const a=.75+u*(TAU-1.5),q=[[.066,-.02],[.066,.018],[.078,.03],[.1,.008],[.118,-.034-.03*ease(.4,1,cos(a))]][round(v*4)];return [q[0]*1.08*sin(a),q[1]+.006*cos(a),q[0]*.8*cos(a)]};
 g.grid(22,4,fall,{cell:'cloth',uv:(u,v)=>[u*2,v*.5],hue:(u,v)=>v<.3?0x3a2c22:0x8a7856,finish:.16});
 g.tube(Array.from({length:23},(_,i)=>fall(i/22,1)),.004,{steps:26,sides:4,cell:'cloth',hue:0x5a4a34,finish:.14});
 g.tube([[-.022,.01,-.046],[-.014,.05,-.03],[0,.066,-.026],[.014,.05,-.03],[.022,.01,-.046]],.0045,{steps:10,sides:5,hue:0x2e261c,finish:.2});
 // The pocket on the right gapes: a bag of cloth with thick stitches.
 for(const s of [1,-1]){
  const c=s*.6,open=s>0?1:.12,bag=(u,v)=>{
   const a=c+(u-.5)*.86,V=mix(.235,.5,v),[x,y,z]=body(a,V),rim=ease(.55,1,v)*sin(u*PI),q=.007+.02*sin(u*PI)*sin(min(1,v*1.2)*PI*.55)+.04*open*rim*rim;
   return [x+q*sin(c)*.45,y-.012*open*rim,z+q*1.05];
  };
  g.grid(10,8,bag,{cell:'cloth',uv:(u,v)=>[u*1.1,v*1.1],hue:(u,v)=>blend(blend(wool,lit,.35+.4*sin(u*7+v*4)),0x5a4a34,(u<.09||u>.91||v>.9?.5:0)),finish:.15,shade:(u,v)=>.68+.32*v});
  if(s>0)g.tube(Array.from({length:13},(_,i)=>bag(i/12,1)),.0048,{steps:14,sides:5,cell:'cloth',hue:0x5a4a34,finish:.16});
  for(let i=0;i<8;i++)for(const u of [.05,.95]){const [x,y,z]=bag(u,i/9+.03);g.rod([x,y-.006,z+.002],[x+.003*s,y+.006,z+.003],.0012,0xcdb487,.1,3)}
  if(s<0){
   // The other pocket keeps its flap shut.
   g.grid(8,3,(u,v)=>{const [x,y,z]=body(c+(u-.5)*.92,mix(.415,.515,v)-.014*sin(u*PI)*(1-v),.004+.034*ease(1,.55,v));return [x,y,z]},{cell:'cloth',uv:(u,v)=>[u*1.2,v*.5],hue:(u,v)=>v<.1||u<.08||u>.92?0x4e4636:0x6b6350,finish:.16});
   const [x,y,z]=body(c,.44,.04);g.ball(x,y,z,.011,0x3c2a1c,.62,9,.011,.005);
  }else{
   // Rook's money: new coins in a paper, and the paper bears the eye.
   const [px,py,pz]=bag(.5,1),[bx,by,bz]=body(c,.5);
   g.at((px+bx)/2,py+.007,(pz+bz)/2+.007,.3,()=>loot(g));
  }
 }
}
// Coins stick out of a folded paper. Local: the pocket's mouth is at y = 0, facing +z.
function loot(g){
 const crease=(u,v)=>.004*sin(u*9+v*5)+.003*sin(u*21-v*9);
 g.grid(8,6,(u,v)=>[(u-.5)*(.115+.02*v),-.03+v*.095+.008*sin(u*8),-.013-.012*v+crease(u,v)],{cell:'note',uv:(u,v)=>[u,v*.5+.5],hue:0xd8caa4,finish:.12});
 const r=rnd(6);
 for(const [x,y,z,t,q] of [[-.036,.016,-.002,.3,.0205],[.036,.012,-.004,-.28,.0205],[-.015,.03,-.007,.12,.021],[.016,.026,.0,-.1,.021],[-.002,.009,.008,.05,.021]])
  g.rotate(x,y,z,PI/2-.32+t*.3,0,t,()=>shilling(g,q,r()*TAU));
 // The front half of the paper is folded down over the rim.
 g.grid(8,9,(u,v)=>{const a=v*2.5;return v<.35?[(u-.5)*.1,-.012+.024*sin(v/.35*PI/2),.016+.012*v/.35+crease(u,v)]:[(u-.5)*(.1+.012*v)+.004*sin(v*7),.012-(v-.35)*.115,.03+.016*sin((v-.35)*2.4)+crease(u,v)]},{cell:'note',uv:(u,v)=>[u,clamp(1.3-v*1.15,0,1)],hue:0xf0e4c4,finish:.12});
}
function shilling(g,q,turn){
 const hue=0xeef2f4;g.at(0,0,0,turn,()=>{
  g.turn(0,-.001,0,[[0,q-.0008],[.0012,q],[.0024,q-.0008]],hue,.8,16);
  g.grid(16,1,(u,v)=>[(1-v)*(q-.0008)*sin(u*TAU),.0014,(1-v)*(q-.0008)*cos(u*TAU)],{cell:'coin',uv:(u,v)=>[.5+.49*(1-v)*sin(u*TAU),.5-.49*(1-v)*cos(u*TAU)],hue,finish:.72});
 });
}
// A burnt-down candle with its spilt wax.
export function stump(g,x,z,r,h,seed,{pool=1.9,lean=0}={}){
 const n=noise(seed),wax=0xc9b893;
 g.rotate(x,0,z,lean,0,lean*.6,()=>{
  g.grid(14,8,(u,v)=>{
   const a=u*TAU,k=v*8,run=max(0,n(u*9%9,seed)-.5)*.42;let q,y;
   if(k<1){q=r*(pool+.5*sin(a*3+seed));y=0}else if(k<2){q=r*mix(pool*.9,1.1,.35)*(1+.12*sin(a*3+seed));y=.0035}else if(k<6){const t=(k-2)/3.99;q=r*(1.06+run*(1-t*.6)+.05*(1-t));y=mix(.006,h*(1-.12*sin(a+seed)),t)}else if(k<7){q=r*.8;y=h*(.97-.12*sin(a+seed))}else{q=r*(k<8?.45:0);y=h*.86}
   return [q*sin(a),y,q*cos(a)];
  },{hue:(u,v)=>blend(blend(wax,0x94794c,.5*(1-v)),0xe4d3ac,.5*ease(.6,.75,v)),finish:.46,shade:(u,v)=>v>.95?.7:v<.1?.8:1});
  g.tube([[0,h*.85,0],[.0008,h*.95+.004,0],[.004,h*.95+.012,.001]],.0013,{steps:4,sides:4,hue:0x15110d,finish:.05});
 });
}
// The lullaby. The sheet lies with its head to -z, a stump keeps the corner down.
export const hymnSize=[.315,.42];
export function hymn(g){
 const [W,H]=hymnSize,r=rnd(83);
 const at=(u,v,up=0)=>{
  let x=(u-.5)*W,z=(.5-v)*H;const a=x-W/2,b=z-H/2,d=hypot(a,b),R=.064+.006*sin(Math.atan2(b,a)*9)+.004*sin(Math.atan2(b,a)*23);
  // The burnt corner is really gone.
  if(d<R){const k=R/max(d,.001);x=d<.001?W/2-R*.7:W/2+a*k;z=d<.001?H/2-R*.7:H/2+b*k;if(x>W/2)x=W/2;if(z>H/2)z=H/2}
  const curl=.034*ease(.62,1,u)*ease(.55,1,v)+.02*ease(.35,0,u)*ease(.35,0,v)+.012*ease(.12,.0,d-R);
  return [x-.018*ease(.8,1,u)*ease(.7,1,v),.0038+curl+.0035*(1+sin(x*24+z*13))*ease(0,.2,v)*ease(1,.8,v)+up,z];
 };
 g.grid(18,22,at,{cell:'hymn',skip:(u,v)=>hypot((u-1)*W,v*H)<.0625,hue:(u,v)=>hypot((u-1)*W,v*H)<.078?0x0b0806:blend(0xe8dcbe,0xbfa97e,.6*cloud(u*4,v*4)),finish:0});
 stump(g,-W/2+.032,-H/2+.03,.021,.052,21);
 // A second stump has tipped over. Matches, soot, a splinter of the burnt roof.
 g.rotate(.245,.016,-.12,PI/2,.9,0,()=>stump(g,0,0,.016,.06,33,{pool:1.1}));
 g.wear('bark',4,()=>{g.rotate(-.3,.012,.1,0,1.2,.03,()=>g.beam(0,0,0,.2,.022,.026,0x0f0d0c,.1,{b:.005,rough:.006,edge:1.5}));g.rotate(-.27,.007,-.02,0,.7,-.04,()=>g.beam(0,0,0,.11,.012,.016,0x0b0a09,.1,{b:.003,rough:.004,edge:1.6}))});
 for(const [x,z,a] of [[.2,.12,.5],[.225,.09,1.9]])g.at(x,.003,z,a,()=>{g.beam(0,0,0,.044,.0026,.0026,0xb08a5a,.1,{b:.0004});g.ball(.0235,0,0,.0026,0x120e0c,.1,6)});
 for(let i=0;i<34;i++){const a=r()*TAU,d=.02+r()*r()*.13,q=.0012+r()*.0035;g.rotate(W/2-.02+d*sin(a),q*.5,H/2-.01+d*cos(a)*.7,r(),r()*3,r(),()=>g.box(0,0,0,q*2.2,q*.3,q*1.4,i%3?0x100d0b:0x2c211a))}
}
// Anselm's cash book, open at the last week. It lies on the chest of the chapel.
export function cashbook(g){
 const r=rnd(29),P=.215,H=.3;
 g.wear('grey',2,()=>{g.beam(0,.004,0,.46,.007,.322,0x4a2a1c,.4,{b:.002,edge:1.5})});
 // Each half is a stack of leaves that swells away from the spine.
 const lift=(t,s)=>.007+(s<0?.02:.026)*(ease(0,.24,t)*.95)-(s<0?.006:.01)*ease(.3,1,t);
 for(const s of [-1,1]){
  g.grid(12,6,(u,v)=>{const t=s<0?1-u:u,c=s>0?ease(.8,1,u)*ease(.2,0,v)*.7:0;return [s*t*P*(1-.06*c),lift(t,s)+.03*c*c,(.5-v)*H]},{cell:'book',uv:(u,v)=>[(s>0?.5:0)+u*.5,v],hue:0xf4e6c8,finish:0});
  for(const e of [-1,1])g.grid(12,2,(u,v)=>{const t=u;return [s*t*P,mix(.0078,lift(t,s)-.0006,v),e*(H/2-.0006)]},{cell:'leaf',uv:(u,v)=>[u,v*.5],hue:0xd8c49a,finish:.1});
  g.grid(8,2,(u,v)=>[s*(P-.0008),mix(.0078,lift(1,s)-.0006,v),(u-.5)*H],{cell:'leaf',uv:(u,v)=>[u,v*.5],hue:0xc9b388,finish:.1});
 }
 g.grid(2,14,(u,v)=>[.004+(u-.5)*.008+.006*sin(v*5),.012+.026*ease(0,.1,v)*ease(1,.8,v)*.3+.004-.012*ease(.85,1,v)-.003,mix(-.15,.19,v)],{cell:'cloth',uv:(u,v)=>[u*.1,v],hue:0x8e2c22,finish:.3});
 // The pencil lies where he stopped.
 g.rotate(.115,.0335,.085,0,.5,.03,()=>g.rotate(0,0,0,0,0,PI/2,()=>{g.turn(0,-.075,0,[[0,0],[0,.0042],[.122,.0042]],0x9c3a24,.55,6);g.turn(0,-.075,0,[[.122,.0042],[.138,.0014]],0xd2a878,.2,8);g.turn(0,-.075,0,[[.138,.0014],[.1435,0]],0x1c1a1c,.5,6)}));
}
const penny=(g,x,y,z,a,k,top=true)=>g.at(x,y,z,a,()=>{const q=.0165,hue=[0xb8713c,0xa8602f,0xc98a4e,0x8d5a38][k%4];g.turn(0,0,0,[[0,q-.0008],[.0009,q],[.0032,q-.0008]],hue,2.7,14);if(top)g.grid(14,1,(u,v)=>[(1-v)*(q-.001)*sin(u*TAU),.0032,(1-v)*(q-.001)*cos(u*TAU)],{cell:'coin',uv:(u,v)=>[.5+.49*(1-v)*sin(u*TAU),.5-.49*(1-v)*cos(u*TAU)],hue,finish:2.66})});
// What stands around the book on the lid of the chest: counted pennies, candle
// ends. The middle of the lid is zero.
export function takings(g){
 const r=rnd(12);let k=0;
 for(const [x,z,n] of [[-.34,.02,7],[-.303,.055,5],[-.352,.095,3],[-.385,.045,4]])for(let i=0;i<n;i++)penny(g,x+(r()-.5)*.003,i*.0032,z+(r()-.5)*.003,r()*6,k++,i===n-1);
 for(const [x,z] of [[-.31,.13],[-.27,.1],[-.36,.16],[-.29,.19]])penny(g,x,0,z,r()*6,k++);
 // Candle ends in a tin dish, sorted for melting down.
 g.turn(.38,0,-.06,[[0,0],[0,.07],[.004,.075],[.02,.088],[.022,.088],[.0215,.085],[.006,.072],[.005,0]],0x8d9294,2.5,22);
 for(const [x,z,q,h,s] of [[.36,-.085,.014,.035,3],[.402,-.075,.016,.022,4],[.38,-.035,.013,.05,5],[.348,-.045,.012,.018,6]])g.rotate(0,.005,0,0,0,0,()=>stump(g,x,z,q,h,s,{pool:1.2,lean:.06}));

}
// Hester's medallion, a brass daisy on a broken chain, half under the ash.
export function medallion(g){
 const R=.055,r=rnd(70);
 g.rotate(0,.0075,0,.13,0,-.07,()=>{
  g.turn(0,-.006,0,[[0,0],[0,R*.9],[.002,R*.985],[.0045,R],[.0085,R],[.0108,R*.975],[.0112,R*.94],[.0098,R*.9]],brass,2.78,36);
  for(let i=0;i<30;i++)g.at(0,0,0,i*TAU/30,()=>g.box(0,.0005,R*1.002,.003,.0055,.0016,tarnish,2.4));
  // Dark enamel, a ring of beads, a gold line.
  g.turn(0,-.006,0,[[.0098,R*.9],[.0086,R*.87],[.0086,R*.74]],0x5a3a20,2.45,40);g.turn(0,-.006,0,[[.0086,R*.74],[.0104,R*.72],[.0104,R*.69],[.008,R*.67]],gold,2.86,40);g.turn(0,-.006,0,[[.008,R*.67],[.0072,R*.3],[.0072,0]],0x3a2114,.72,40);
  for(let i=0;i<28;i++){const a=i*TAU/28;g.turn(R*.805*sin(a),.0026,R*.805*cos(a),[[0,.0027],[.0017,.002],[.0025,0]],gold,2.86,5)}
  for(const [l,w,y,hue,o] of [[.6,.1,.0022,0x9a6c2c,PI/8],[.67,.135,.0034,gold,0]])for(let i=0;i<8;i++)g.at(0,y,0,i*TAU/8+o,()=>{
   // A petal is a keel with two flanks, so every one catches light on one side.
   const keel=[[0,.0024,.12],[0,.0026,.4],[0,.0006,l]],rim=[[w*.5,.0008,.2],[w,.0002,.4],[w*.86,0,.54],[w*.4,.0002,l*.95]].map(([x,h,z])=>[x*R,h,z*R]);for(const k of keel)k[2]*=R;
   for(const s of [-1,1]){const e=rim.map(([x,h,z])=>[x*s,h,z]);for(const f of [[keel[0],e[0],keel[1]],[e[0],e[1],keel[1]],[e[1],e[2],keel[1]],[e[2],e[3],keel[1]],[e[3],keel[2],keel[1]]])g.facet(f,[0,-1,R*l*.5],hue,2.84)}
  });
  g.turn(0,.003,0,[[0,R*.17],[.003,R*.17],[.0045,R*.13],[.003,R*.09],[.0042,0]],gold,2.88,16);
  // The hinge ring at the rim.
  g.rotate(R*1.12,.001,0,PI/2,0,0,()=>g.tube(Array.from({length:13},(_,i)=>[.0075*cos(i*PI/6),.0075*sin(i*PI/6),0]),.0017,{steps:14,sides:6,hue:brass,finish:2.8}));
 });
 // Forty links, every second one on its edge. The last one is bent open.
 const run=new T.CatmullRomCurve3([[.067,.005,.0],[.088,.004,-.012],[.118,.0035,.004],[.15,.0035,.022],[.188,.0035,.012],[.205,.0035,-.03],[.186,.0035,-.066],[.15,.0035,-.076],[.128,.0035,-.055],[.146,.0035,-.03],[.172,.0035,-.036]].map(p=>new T.Vector3(...p))),n=36;
 for(let i=0;i<n;i++){
  const p=run.getPointAt((i+.5)/n),d=run.getTangentAt((i+.5)/n),open=i===n-1;
  g.rotate(p.x,p.y+(i%2?.0006:0),p.z,0,Math.atan2(-d.z,d.x)+(r()-.5)*.24,0,()=>g.rotate(0,0,0,i%2?1.25:.25,0,0,()=>{
   const s=open?11:12;g.tube(Array.from({length:s+1},(_,j)=>{const a=j*TAU/12+(open?.5:0);return [.0072*cos(a)+(open&&j>8?.003:0),0,.0037*sin(a)-(open&&j>8?.002:0)]}),.00105,{steps:8,sides:3,hue:i%5?brass:gold,finish:2.8});
  }));
 }
}
// Ash that has drifted over one side of it.
// It thins out to nothing at the edge, in tongues, the way a draught lays it.
export function drift(g){
 const r=rnd(90),thick=(x,z)=>1-hypot((x+.075)/.14,(z-.055)/.115)-.6*(cloud(x*19+9,z*23+9)-.5)-.16*(fine(x*42,z*56)-.5);
 const at=(u,v)=>{const x=mix(-.26,.09,u),z=mix(.21,-.12,v),k=thick(x,z);return [x,k>0?k*(.017+.017*k)+.0016*sin(x*70+z*52+cloud(x*12,z*12)*7)*min(1,k*3):k*.03,z]};
 g.grid(26,20,at,{cell:'grey',uv:(u,v)=>[u*1.7,v*2.6],hue:(u,v)=>{const y=at(u,v)[1];return blend(0x43484a,blend(0x54585a,0x7b7c7a,cloud(u*7,v*7)),ease(-.002,.007,y))},finish:0});
 // Flakes, some of them on the metal.
 for(let i=0;i<18;i++){const a=r()*TAU,d=.02+r()*.23,q=.001+r()*r()*.004,x=d*cos(a)*1.2-.03,z=d*sin(a)*.8+.01,on=hypot(x,z)<.05;g.rotate(x,on?.0125:q*.2,z,r()*.3,r()*3,r()*.3,()=>g.box(0,0,0,q*2,q*.4,q*1.3,tint(i%4?0x4c5052:0x141318,.6+r()*.6)))}
}
// --- The music box ---------------------------------------------------------
// Front to +z, hinge at the back. Its outline is the print in the coffin.
export const boxSize=[.34,.112,.21];
// Height of the cylinder's axis above the altar.
export const works=.133;
function comb(g,bend=0){
 // Forty teeth of blue steel, longer towards the low notes.
 const r=rnd(55);g.beam(0,.004,.0165,.2,.008,.017,0x8d979e,2.7,{b:.0012,edge:1.3});g.beam(0,.0095,.018,.2,.004,.012,brass,2.7,{b:.001});for(const x of [-.08,0,.08])g.turn(x,.0115,.018,[[0,.004],[.002,.004],[.0032,.0025],[.0032,0]],0xb9c2c6,2.8,10);
 for(let i=0;i<40;i++){const x=(i-19.5)*.0049,l=mix(.036,.024,i/39),q=bend?(r()<.45?(r()-.35)*1.5:(r()-.5)*.25):0;
  if(bend&&i%9===4)continue;
  g.rotate(x,.006,.009,q,bend?(r()-.5)*.35:0,0,()=>g.box(0,0,-l/2,.0034,.0022,l,blend(0xb4c8d4,0x7f98a8,(i%7)/7),2.82))}
}
export function musicbox(g){
 const [W,H,D]=boxSize,t=.014,r=rnd(63);
 g.wear('wood',3,()=>{
  g.beam(0,.012,0,W+.012,.012,D+.012,dark,.6,{b:.004,edge:1.9});
  g.beam(0,.022,0,W+.002,.012,D+.002,red,.62,{b:.004,edge:1.6});
  for(const s of [-1,1]){g.beam(s*(W/2-t/2),H/2+.012,0,t,H-.028,D-.002,red,.62,{b:.002,edge:1.5});g.beam(0,H/2+.012,s*(D/2-t/2),W-.002,H-.028,t,red,.62,{b:.002,edge:1.5});
   // The rim, a bright line of worn lacquer.
   g.beam(0,H-.005,s*(D/2-t/2),W+.004,.011,t+.004,0x86402a,.66,{b:.003,edge:1.6});g.beam(s*(W/2-t/2),H-.005,0,t+.004,.011,D+.004,0x86402a,.66,{b:.003,edge:1.6})}
 });
 g.beam(0,.03,0,W-.03,.006,D-.03,0x2a140e,.3);
 // Inlaid front between brass corners.
 g.grid(1,1,(u,v)=>[(u-.5)*(W-.044),.029+v*(H-.045),D/2+.0009],{cell:'front',hue:0xffffff,finish:.6});
 for(const s of [-1,1]){
  for(const e of [-1,1]){g.beam(s*(W/2+.0005),H/2+.004,e*(D/2-.0085),.004,H-.02,.02,brass,2.72,{b:.001});g.beam(s*(W/2-.0085),H/2+.004,e*(D/2+.0005),.02,H-.02,.004,brass,2.72,{b:.001});
   for(const y of [.028,.06,.094])g.ball(s*(W/2-.0085),y,e*(D/2+.0025),.0032,gold,2.86,7,.0032,.002);g.turn(s*(W/2-.012),-.0,e*(D/2-.012),[[0,.007],[.003,.0105],[.008,.0085]],brass,2.7,10)}
 }
 // The lock wears the sign of the Veys.
 const lock=[[-.024,.1],[.024,.1],[.025,.072],[.016,.05],[0,.036],[-.016,.05],[-.025,.072]];
 g.facet(lock.map(([x,y])=>[x,y,D/2+.005]),[0,.07,0],0xd9a34a,2.76);for(let i=0;i<7;i++){const [a,b]=lock[i],[c,d]=lock[(i+1)%7];g.facet([[a,b,D/2+.005],[c,d,D/2+.005],[c,d,D/2],[a,b,D/2]],[0,.07,D/2+.002],gold,2.8)}
 g.rotate(0,.074,D/2+.005,PI/2,0,0,()=>{g.turn(0,0,0,[[0,.0195],[.0022,.019],[.003,.0175],[.0022,.0165]],gold,2.86,22);g.grid(22,1,(u,v)=>[(1-v)*.017*sin(u*TAU),.0018+.0014*v,(1-v)*.017*cos(u*TAU)],{cell:'eye',uv:(u,v)=>[.5+.47*(1-v)*sin(u*TAU),.5-.47*(1-v)*cos(u*TAU)],hue:0xf0c878,finish:.5})});
 // The works: brass bed, comb, bearings, governor.
 g.wear('brass',3,()=>g.beam(0,.09,.004,W-.036,.005,D-.036,0xb0813a,2.68,{b:.001}));
 g.beam(-.004,.099,.0685,.2,.018,.012,brass,2.7,{b:.001});g.at(-.004,.108,.0525,0,()=>comb(g));
 for(const x of [-.122,.116]){g.beam(x,.112,-.012,.008,.044,.034,brass,2.75,{b:.0015});g.rotate(x,works,-.012,0,0,PI/2,()=>g.turn(0,-.005,0,[[0,0],[0,.017],[.01,.017],[.01,0]],0xd09a44,2.8,18))}
 g.rotate(-.143,works-.006,-.012,0,0,PI/2,()=>{g.turn(0,-.004,0,[[0,0],[0,.037],[.002,.04],[.006,.04],[.008,.037],[.008,.028],[.005,.026],[.005,.013],[.009,.011],[.009,0]],gold,2.8,28)});
 for(const [x,z] of [[-.146,.07],[.146,.07],[-.146,-.07],[.146,-.07]])g.turn(x,.092,z,[[0,.006],[.003,.006],[.0045,.004],[.0045,0]],0xa7adb0,2.75,8);
 // Butterfly key in the right side.
 g.rod([W/2-.004,.062,.03],[W/2+.04,.062,.03],.0042,brass,2.78,8);g.rotate(W/2+.002,.062,.03,0,0,-PI/2,()=>g.turn(0,0,0,[[0,.011],[.003,.011],[.005,.007]],gold,2.8,14));
 for(const s of [-1,1])g.rotate(W/2+.042,0.062+s*.0165,.03,0,PI/2-.35,0,()=>g.tube(Array.from({length:17},(_,i)=>[.0155*cos(i*TAU/16),.0155*sin(i*TAU/16),0]),t=>.0042+.0008*cos(t*TAU),{steps:16,sides:6,hue:gold,finish:2.82}));
 // The lid stands open on two hinges and a brace.
 for(const x of [-.1,.1])g.rotate(x,H+.002,-D/2-.003,0,0,PI/2,()=>g.turn(0,-.018,0,[[0,0],[0,.005],[.036,.005],[.036,0]],brass,2.75,10));
 g.rotate(0,H+.004,-D/2,-1.92,0,0,()=>lid(g));
 g.tube([[W/2-.022,H-.004,.0],[W/2-.02,H+.05,-.045],[W/2-.022,H+.108,-.128]],.0019,{steps:8,sides:5,hue:gold,finish:2.8});
}
// Closed it would lie in y 0..-.03 over the box, hinge along z = 0. Engraving below.
function lid(g){
 const [W,,D]=boxSize,h=.026;
 g.wear('wood',3,()=>{
  g.beam(0,h-.004,D/2,W+.004,.008,D+.004,red,.62,{b:.0025,edge:1.6});
  for(const s of [-1,1]){g.beam(s*(W/2-.007),h/2-.002,D/2,.016,h,D+.004,0x74351f,.64,{b:.0025,edge:1.6});g.beam(0,h/2-.002,D/2+s*(D/2-.007),W+.004,h,.016,0x74351f,.64,{b:.0025,edge:1.6})}
 });
 g.grid(1,1,(u,v)=>[(u-.5)*(W-.03),h-.0125,.014+(1-v)*(D-.028)],{cell:'lid',uv:(u,v)=>[u,1-v],hue:0xffffff,finish:.58});
 for(const s of [-1,1])for(const e of [0,1])g.beam(s*(W/2-.008),h/2-.002,e?D-.006:.006,.022,h+.003,.022,brass,2.74,{b:.002});
}
// The cylinder is its own mesh, because it turns. Axis along x through zero.
export function cylinder(g){
 const R=.0335,L=.222,r=rnd(1846);
 g.rotate(0,0,0,0,0,-PI/2,()=>{
  g.wear('brass',7,()=>g.turn(0,-L/2,0,[[0,0],[0,R*.93],[.003,R*1.07],[.009,R*1.07],[.012,R],[L-.012,R],[L-.009,R*1.07],[L-.003,R*1.07],[L,R*.93],[L,0]],0xc8923e,2.74,32));
  // Rings are engraved where the teeth run.
  for(let i=1;i<9;i++)g.turn(0,-L/2+i*L/9,0,[[-.0006,R*1.004],[.0006,R*1.004]],0x5c3f18,2.4,32);
  // Fine lines where the comb would tick, and a toothed wheel at the end.
  for(let i=0;i<30;i++){const a=i*TAU/30;g.at(0,0,0,a,()=>g.box(0,L/2-.006,R*1.13,.0045,.007,.005,gold,2.8))}
  g.turn(0,-L/2,0,[[L,R*.7],[L+.004,R*.68],[L+.004,R*.3],[L+.007,R*.24],[L+.007,0]],gold,2.86,20);
 });
 // Pins in three verses. Each track is a tooth, each step a beat.
 const tune=[12,8,8,15,12,10,8,5,8,12,8,8,15,19,22,15,10,12];
 for(let s=0;s<54;s++){
  const n=tune[s%18],a=s*TAU/54,at=[n+(s%3?0:4),...(s%3===0?[n-6,n+12]:s%2?[n+7]:[])];
  for(const k of at){const x=(k-15)*.0062+(r()-.5)*.002;if(abs(x)>L/2-.016)continue;
   const y=cos(a),z=sin(a),q=.0021,h=.0052;
   // Three-sided spikes: enough for a pin of two millimetres.
   const p=[0,1,2].map(j=>{const b=j*TAU/3;return [x+q*cos(b),y*R+q*sin(b)*-z,z*R+q*sin(b)*y]}),tip=[x,y*(R+h),z*(R+h)];
   for(let j=0;j<3;j++)g.facet([p[j],p[(j+1)%3],tip],[x,y*R,z*R],[0x3a260e,0xffe09a,0x7a5626][j],2.8);
  }
 }
}
// After the blow: the box burst outwards, the lid in two, the comb bent.
export function wreck(g){
 const [W,H,D]=boxSize,r=rnd(404),t=.013;
 const jag=(x0,x1,z,n,d)=>Array.from({length:n},(_,i)=>[mix(x0,x1,(i+.5)/n),z+(i%2?1:-1)*d*(.4+r()*.6)]);
 g.wear('wood',3,()=>{g.beam(0,.008,0,W+.012,.016,D+.012,dark,.6,{b:.004,edge:1.9});g.beam(-.02,.02,0,W-.06,.008,D-.03,0x2a140e,.3)});
 const raw=0xd09a6a,skin=(a,b,w,h)=>({cell:'wood',uv:(x,z)=>[clamp((x-a)/w,0,1),clamp((z-b)/h,0,1)]});
 // Left side still stands, the front lies face up before the box, the back has snapped.
 g.rotate(-W/2+.007,.016,0,0,0,PI/2+.12,()=>g.shard([[0,-D/2],[H-.03,-D/2],...jag(-D/2,D/2,0,6,.014).map(([z,x])=>[H-.045+x,z]),[H-.05,D/2],[0,D/2]],t,red,raw,.6,skin(0,-.1,.4,.2)));
 g.rotate(-.05,.0145,D/2+.075,.05,.24,-.03,()=>g.shard([[-.14,-.045],[.06,-.05],[.075,-.02],[.05,-.005],[.09,.02],[.068,.05],[-.135,.052]],t,0xffffff,raw,.6,{cell:'front',uv:(x,z)=>[clamp((x+.15)/.3,0,1),clamp(.5-z/.1,0,1)]}));
 g.rotate(.17,.0145,D/2+.02,-.04,-.62,.05,()=>g.shard([[-.05,-.04],[-.02,-.052],[.08,-.05],[.082,.045],[-.03,.05],[-.012,.02],[-.045,.008]],t,0xffffff,raw,.6,{cell:'front',uv:(x,z)=>[clamp((x+.2)/.3,0,1),clamp(.5-z/.1,0,1)]}));
 g.rotate(.02,.05,-D/2-.01,-1.15,.05,.06,()=>g.shard([[-.15,-.05],[.13,-.05],[.15,.0],[.1,.03],[.06,.01],[.03,.05],[-.02,.018],[-.06,.045],[-.12,.02]],t,red,raw,.6,skin(-.17,-.07,.4,.2)));
 // The lid broke through the name.
 const crack=[[.012,-.1],[.03,-.06],[-.004,-.035],[.022,-.004],[-.012,.03],[.016,.06],[0,.1]],face={cell:'lid',uv:(x,z)=>[clamp(x/(W-.03)+.5,0,1),clamp(.5-z/(D-.03),0,1)]};
 g.rotate(-.23,.052,.035,.32,.35,.18,()=>{g.shard([[-.165,-.1],...crack,[-.165,.1]],t,0xffffff,raw,.58,face);g.beam(-.16,-.004,0,.014,.024,.2,0x74351f,.6,{b:.002,edge:1.6})});
 g.rotate(.165,.05,-.07,.2,-.32,-.17,()=>{g.shard([[.165,-.1],...crack.map(([x,z])=>[x+.004,z]),[.165,.1]],t,0xffffff,raw,.58,face);g.beam(.16,-.004,0,.014,.024,.2,0x74351f,.6,{b:.002,edge:1.6});g.beam(.158,-.002,.095,.024,.028,.024,brass,2.72,{b:.002})});
 // The bed plate has sprung up, with the comb still screwed to it.
 g.rotate(.0,.04,.0,-.12,.12,.16,()=>{g.wear('brass',3,()=>g.beam(0,0,0,W-.07,.005,D-.06,0xb0813a,2.66,{b:.001}));g.at(-.01,.004,.045,0,()=>comb(g,1));g.beam(-.11,.02,-.02,.008,.04,.032,brass,2.72,{b:.0015})});
 // The mainspring has shot out of its drum.
 g.tube(Array.from({length:60},(_,i)=>{const a=i*.42,q=.014+i*.00062;return [.03+q*cos(a)+i*.0012,.052+q*sin(a)*.55+.016*sin(i*.05),-.045+i*.0008]}),.0014,{steps:84,sides:3,hue:0x9fb0ba,finish:2.8});
 // Splinters, screws, the key.
 for(let i=0;i<30;i++){const a=r()*TAU,d=.17+r()*.2,l=.012+r()*r()*.06,x=d*cos(a)*1.35,z=clamp(d*sin(a),-.3,.31);g.rotate(x,.003+r()*.003,z,0,r()*3,(r()-.5)*.15,()=>g.shard([[-l/2,0],[-l*.2,-l*.09-.001],[l/2,.0006],[l*.1,l*.08+.001]],.002+r()*.003,i%3?red:raw,raw,.4))}
 for(let i=0;i<7;i++){const a=r()*TAU,d=.2+r()*.1;g.turn(d*cos(a)*1.3,0,d*sin(a)*.8,[[0,.004],[.002,.004],[.003,.0025],[.003,0]],gold,2.8,8)}
 g.at(.29,.0045,.2,.7,()=>{g.rod([-.04,0,0],[.004,0,0],.004,brass,2.78,8);for(const s of [-1,1])g.rotate(.006,0,s*.0165,PI/2,0,0,()=>g.tube(Array.from({length:17},(_,i)=>[.0155*cos(i*TAU/16),.0155*sin(i*TAU/16),0]),.0042,{steps:18,sides:7,hue:gold,finish:2.82}))});
}
