// Things of the orphanage St. Brigid: iron beds, children under their blankets,
// coats and boots in a row, a sampler, a spinning wheel. Written into Stone builders.
import {PI,TAU,tint,color} from './carve.js';
import {iron,brass,gild} from './iron.js';
import {timber,rust} from './docks-craft.js';
import {linen,walnut,cream} from './house-craft.js';
const {sin,cos,sqrt,abs,max,min,floor,exp}=Math;
export const oakwood=0x5a4030,bedIron=0x3a464e,TOP=.48;
const smooth=(a,b,x)=>{const t=max(0,min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
// Blankets of the house: plum, blue and grey wool with a woven check.
const wools=[[0x7a5c64,0x564e5a],[0x5a6a70,0x6e5a6a],[0x826466,0x50605f],[0x6a6470,0x86645f]];
export const wool=(seed,k=1)=>{const [a,b]=wools[seed%4].map(c=>color(c));const c=a.clone();return (x,z)=>{const p=abs(((x*3.2+9)%1)-.5)<.14?1:0,q=abs(((z*3.2+9)%1)-.5)<.14?1:0;return c.copy(a).lerp(b,(p+q)*.5).multiplyScalar(k*(1+.28*p*q))}};
// Frame of an iron bed. Its head stands at z 0, its foot at z 2, the mattress ends at TOP.
export function bedFrame(g,c=bedIron){
 for(const [z,h,n] of [[.03,1.16,7],[1.97,.84,7]]){
  for(const s of [-1,1]){g.rod([s*.46,0,z],[s*.46,h-.14,z],.021,c,.5,6);g.ball(s*.46,h-.11,z,.034,brass,.75,7);g.ball(s*.46,.03,z,.026,c,.5,5)}
  let p=null;for(let i=0;i<=9;i++){const a=PI*i/9,q=[-.46*cos(a)*(1-.02*sin(a)),h-.16+.17*sin(a)**.75,z];if(p)g.rod(p,q,.017,c,.5,4);p=q}
  g.rod([-.46,.36,z],[.46,.36,z],.015,c,.5,5);g.rod([-.46,h-.3,z],[.46,h-.3,z],.012,c,.5,5);
  for(let i=1;i<n;i++){const x=-.46+.92*i/n;g.rod([x,.36,z],[x,h-.16+.17*sqrt(max(0,1-(x/.46)**2)),z],.0085,c,.5,4)}
  g.ball(0,h-.3,z,.024,brass,.75,6);
 }
 for(const s of [-1,1])g.box(s*.46,.33,1,.03,.05,1.92,c,.5);
}
export function pillow(g,x=0,z=.24,dent=0,seed=1){
 g.sheet(12,8,(u,v)=>{const a=(u-.5)*2,b=(v-.5)*2,k=(max(0,1-a**4)*max(0,1-b**4))**.45;return [x+.35*a*(1-.06*b*b),TOP+.01+(.125+.012*sin(u*17+seed))*k-dent*exp(-((a*.35)**2+(b*.19)**2)/.012),z-.2*b*(1-.06*a*a)]},0xb6b2a8,.05,{ao:(u,v)=>.7+.3*sin(PI*u)*sin(PI*v)});
}
export function mattress(g){g.box(0,TOP-.075,1,.92,.15,1.86,0x8f8c86,.05);g.sheet(6,5,(u,v)=>[-.465+.93*u,TOP+.004+.006*sin(u*21+v*8),1.1-1.05*v],0xa8a59c,.05)}
// Wool from z0 to z1 over 'rise', which gives the height of what lies below, and down both sides.
export function blanket(g,z0,z1,rise,ink,{nu=22,nv=10,low=.2,seed=1,lift=0,edge=0}={}){
 const at=(u,v)=>{const a=(u-.5)*2,s=a<0?-1:1,z=z1-(z1-z0)*v,q=abs(a);
  if(q<.7){const x=.5*a/.7;return [x,TOP+.018+lift+rise(x,z),z]}
  const t=(q-.7)/.3,w=sin(z*13+seed+s)*.02+sin(z*29+seed)*.008;return [s*(.5+.012+(w+.02)*t),(TOP+.018+lift+rise(.5*s,z))*(1-t)+(low+.03*sin(z*5+seed*2+s))*t,z]};
 g.sheet(nu,nv,at,(u,v,p)=>ink(p[0]+(p[1]<TOP?.3*(p[1]-TOP):0),p[2]),.05,{ao:(u,v,p)=>.62+.38*smooth(low-.05,TOP+.1,p[1])+.6*(p[1]-TOP-.1)*(p[1]>TOP+.1?1:0)});
 // The sheet is folded back over the wool.
 if(edge)g.sheet(nu,2,(u,v)=>{const p=at(u,.9999-edge*(1-v)/(z1-z0));return [p[0]*1.006,p[1]+.012,p[2]]},0xb0ada2,.05,{ao:(u,v,p)=>.66+.34*smooth(low,TOP+.05,p[1])});
}
// A child asleep on its side: off and bend move it, big is its length.
export const lie=({off=0,bend=.1,big=1,side=1}={})=>{
 const line=[[.3,.0],[.42,.17],[.62,.15],[.86,.19],[1.06,.165],[1.3,.12],[1.48,.09],[1.6,0]],high=z=>{for(let i=1;i<line.length;i++)if(z<line[i][0]){const [a,p]=line[i-1],[b,q]=line[i];return p+(q-p)*smooth(a,b,z)}return 0};
 return (x,z)=>{const s=(z-.2)/big+.2,c=off+side*bend*sin(max(0,min(1,(s-.4)/1.1))*PI),w=.13+.05*smooth(.7,1.05,s);return high(s)*exp(-(((x-c)/w)**2))};
};
const skins=[0xb98d76,0xa87c64,0xc09a84,0x8e6750],hairs=[0x5a3a24,0x8a5a2e,0x2e2420,0xa8824a,0x6e3a24,0x43301f];
// What breathes: the upper half of the blanket, a head turned to the side, one hand. y is counted from the mattress.
export function sleeper(g,seed,pose){
 const rise=lie(pose),skin=skins[seed%4],hair=hairs[seed*5%6],{off=0,side=1}=pose;
 g.at(0,-TOP,0,0,()=>{
  blanket(g,.37,1.03,rise,wool(seed),{nv:7,seed,lift:.036,edge:.085,low:.24});
  const x=off,y=TOP+.185,z=.23;
  g.ball(x,y,z,.098,skin,.12,11,.1,.112);g.ball(x-side*.022,y+.016,z-.022,.108,hair,.22,11,.104,.112);
  g.ball(x+side*.094,y-.012,z+.03,.017,tint(skin,1.05),.12,5);for(const q of [.0,.045])g.rod([x+side*.083,y+.018-q*.2,z+.05-q],[x+side*.094,y+.012-q*.2,z+.022-q],.0045,0x2a1c18,0,3);
  // Hair falls over the pillow in locks.
  for(let i=0;i<9;i++){const a=i*.7+seed,q=.085+.03*g.r();g.rod([x-side*.03+.07*cos(a),y+.05+.05*sin(a*1.7),z-.05+.05*sin(a)],[x-side*.05+q*1.5*cos(a+.3),y+.0+.04*sin(a*2.1),z-.09+q*1.2*sin(a+.2)],.026,tint(hair,.8+.5*g.r()),.22,5,.004)}
  const hx=x+side*.15,hz=.4;g.ball(hx,TOP+.075,hz,.034,skin,.12,7,.02,.042);for(let i=0;i<4;i++)g.rod([hx-.022+i*.015,TOP+.077,hz-.03],[hx-.026+i*.017,TOP+.062,hz-.075+.006*abs(i-1.5)],.0085,skin,.12,4,.006);g.rod([hx,TOP+.075,hz+.02],[hx-side*.03,TOP+.09,hz+.1],.028,0xb4b0a4,.05,6);
 });
}
// The same child sitting up in a nightgown. Its hips are at 0, it looks to +z. arms: 0 in the lap, 1 rubs its eyes, 2 stretches.
export function sitter(g,seed,arms=0,look=0){
 const skin=skins[seed%4],hair=hairs[seed*5%6],gown=[0xb3aea0,0xa4a8a6,0xb0a598][seed%3];
 g.turn(0,-.06,0,[[0,.17,.14,.6],[.1,.165,.13,.8],[.26,.135,.1],[.38,.125,.085],[.43,.085,.07],[.46,.045,.045]],gown,.05,12,0,true);
 for(let i=0;i<3;i++)g.ball(0,.28-i*.07,.105+i*.012,.008,0x6a5f50,.3,4);
 g.rotate(0,.395,0,PI/2,0,0,()=>g.ring(0,0,0,.055,.016,tint(gown,1.15),.05,10));g.rod([0,.38,0],[0,.45,.005],.034,skin,.12,7);
 g.at(0,.54,.012,look,()=>{
  g.ball(0,0,0,.098,skin,.12,12,.112,.1);g.ball(0,.028,-.018,.108,hair,.22,12,.108,.106);
  for(const s of [-1,1]){g.ball(s*.097,-.01,0,.018,skin,.12,5,.024);g.ball(s*.036,.0,.089,.0125,0x17120f,.85,6,.0145,.008);g.ball(s*.039,.004,.0965,.003,0xffffff,.9,3);g.rod([s*.02,.03,.094],[s*.055,.031,.085],.0035,tint(hair,.7),0,3)}
  g.ball(0,-.022,.1,.012,tint(skin,1.06),.12,5);g.rod([-.016,-.051,.091],[.016,-.051,.091],.0035,0x7a4038,.1,3);
  for(let i=0;i<11;i++){const a=(i/10-.5)*3.6,l=.05+.03*g.r();g.rod([.07*sin(a),.085,.05*cos(a)],[.103*sin(a),.085-l,.1*cos(a)],.024,tint(hair,.85+.4*g.r()),.22,5,.006)}
  for(let i=0;i<3;i++)g.rod([.0,.118,-.03],[(i-1)*.06+.02*sin(seed),.135-.02*abs(i-1),-.1+.03*g.r()],.022,tint(hair,1.05),.22,4,.004);
  if(seed%2)for(const s of [-1,1]){let p=[s*.09,-.02,-.03];for(let i=0;i<4;i++){const q=[s*(.105+.012*i),-.08-.055*i,-.01+.018*i];g.rod(p,q,.022-.003*i,hair,.22,5);p=q}g.ball(p[0],p[1],p[2],.014,0x7a4a58,.1,5)}
 });
 for(const s of [-1,1]){const sh=[s*.115,.31,0],[el,ha]=arms===2&&s>0?[[.27,.42,.02],[.25,.66,.0]]:arms===2?[[-.25,.36,.05],[-.12,.5,.13]]:arms===1&&s>0?[[.21,.2,.1],[.055,.5,.13]]:[[s*.19,.13,.07],[s*.08,.03,.2]];
  g.rod(sh,el,.043,gown,.05,7,.045);g.rod(el,ha,.045,gown,.05,7,.036);g.ball(...el,.045,gown,.05,6);g.ball(ha[0],ha[1],ha[2],.03,skin,.12,6)}
}
// Two small boots side by side, toes to +z.
export function boots(g,x,y,z,s=1,c=0x2c2623){
 for(const q of [-1,1])g.at(x+q*.05*s,y,z,q*.05,()=>{g.ball(0,.034*s,.045*s,.034*s,c,.45,7,.034*s,.07*s);g.turn(0,.02*s,-.025*s,[[0,.034,.042],[.07,.032,.036],[.13,.036,.038],[.135,.026,.028],[.1,.02]].map(([a,b,d=b])=>[a*s,b*s,d*s]),c,.4,8);g.box(0,.007*s,.02*s,.06*s,.014*s,.17*s,0x15110f,.2);for(let i=0;i<3;i++)g.rod([-.016*s,(.07+i*.022)*s,(.022-i*.005)*s],[.016*s,(.07+i*.022)*s,(.022-i*.005)*s],.003*s,0x6a5a44,0,3)});
}
// A child's coat on its hook, facing +z, buttoned to the top.
export function coat(g,x,y,z,c,seed,l=.68){
 g.at(x,y,z,.05*sin(seed*7),()=>{g.sheet(14,5,(u,v)=>{const a=(u-.5)*PI*1.1,h=1-v,w=.095+.055*h;return [w*1.18*sin(a),-.05-l*h,.02+(.055+.05*h)*cos(a)*(1+.12*h*sin(a*7+seed))]},c,.05,{ao:(u,v)=>(.66+.34*sin((u-.5)*20+seed)*(1-v)+.16*v)});
  g.turn(0,-.075,.03,[[-.02,.075,.045],[.02,.05,.035],[.045,.045,.03]],tint(c,1.2),.05,8,0,true);for(const s of [-1,1])g.sheet(5,3,(u,v)=>{const a=u*TAU,h=1-v;return [s*(.12+.045*h)+.034*cos(a),-.1-.4*h,.03+.036*sin(a)]},tint(c,.9),.05);
  for(let i=0;i<4;i++)g.ball(.012,-.17-i*.1,.105+.012*i,.0095,brass,.7,5);g.rod([0,-.03,.02],[0,.015,-.01],.004,0x2a2420,0,3)});
}
// Cup on its saucer. Nothing in it any more.
export function cup(g,x,y,z,a=0){
 const c=0xb9b6a8;g.turn(x,y,z,[[0,.03],[.004,.045],[.012,.068],[.014,.064],[.006,.03],[.006,0]],c,.6,12);
 g.turn(x,y+.008,z,[[0,.022],[.006,.024],[.03,.036],[.062,.041],[.062,.038],[.03,.032],[.01,.012],[.01,0]],c,.6,12);
 g.at(x,y+.04,z,a,()=>g.ring(.05,0,0,.017,.0045,c,.6,8));g.turn(x,y+.055,z,[[0,.0405],[.004,.0413]],0x5f7a94,.5,12);
}
// Stitched picture: a house, two trees, and nine children hand in hand. Faces +z.
export function sampler(g,w,h){
 for(const s of [-1,1]){g.box(s*w/2,0,.02,.05,h+.05,.04,walnut,-2);g.box(0,s*h/2,.02,w+.05,.05,.04,walnut,-2)}g.box(0,0,.008,w,h,.012,0xb3a98c,.05);
 const q=w/34,dot=(i,j,c)=>g.face([i*q-q*.42,j*q-q*.42,.016],[i*q+q*.42,j*q-q*.42,.016],[i*q+q*.42,j*q+q*.42,.016],[i*q-q*.42,j*q+q*.42,.016],c,.05,{to:[0,0,1]}),red=0x8a3f44,blue=0x3f5f7a,green=0x4a6a4a,dark=0x3a3038,m=floor(h/q/2)-1;
 for(let i=-15;i<=15;i++)for(const j of [-m+1,m-1])if(i%2)dot(i,j,j>0?red:green);for(let j=-m+2;j<m-1;j++)if(j%2)for(const i of [-15,15])dot(i,j,blue);
 for(let k=0;k<9;k++){const x=-12+k*3,y=-m+4;dot(x,y+3,dark);dot(x,y+2,k%2?blue:red);dot(x,y+1,k%2?blue:red);dot(x-1,y,k%2?blue:red);dot(x,y,k%2?blue:red);dot(x+1,y,k%2?blue:red);if(k<8)dot(x+1.5,y+2,0xa07a62)}
 for(let i=-4;i<=4;i++)for(let j=0;j<5;j++)if(!(abs(i)<1&&j<3)&&!(abs(i)===3&&j===2))dot(i,m-10+j,red);for(let j=0;j<4;j++)for(let i=-4+j;i<=4-j;i++)dot(i,m-5+j,dark);
 for(const s of [-1,1]){for(let j=0;j<3;j++)dot(s*10,m-10+j,dark);for(let j=0;j<5;j++)for(let i=-2+floor(j/2);i<=2-floor(j/2);i++)dot(s*10+i,m-7+j,green)}
}
export function cross(g,x,y,z,s=1){g.box(x,y,z,.075*s,.72*s,.04,walnut,-2);g.box(x,y+.13*s,z,.42*s,.075*s,.04,walnut,-2);g.box(x,y+.13*s,z+.025,.09*s,.09*s,.02,brass,.7)}
export function spinningWheel(g){
 const c=0x6a4a30;g.rotate(0,.36,0,0,0,.16,()=>g.box(0,0,0,.78,.05,.17,c,-2));for(const [x,z,X] of [[.28,-.13,.36],[.28,.13,.36],[-.3,0,-.42]])g.rod([x*.9,.34,z*.4],[X,0,z],.018,c,.1,6);
 for(const z of [-.06,.06])g.rod([.2,.38,z],[.24,.86,z],.015,c,.1,6);g.ring(.24,.84,0,.27,.021,c,.15,24);g.ring(.24,.84,0,.045,.022,c,.15,8);for(let i=0;i<9;i++){const a=i*TAU/9;g.rod([.24+.05*cos(a),.84+.05*sin(a),0],[.24+.26*cos(a),.84+.26*sin(a),0],.009,c,.1,5,.007)}
 g.rod([-.26,.32,0],[-.26,.72,0],.015,c,.1,6);g.rod([-.26,.66,-.11],[-.26,.66,.11],.012,c,.1,6);g.turn(-.26,.66,0,[[-.03,.03],[.03,.03]],0x8f86b8,.1,8);g.rod([-.4,.34,.05],[-.4,1.15,.05],.012,c,.1,6);g.ball(-.4,1.12,.05,.06,0xb0a8c4,.05,8,.13);
 g.rod([.24,1.108,.0],[-.26,.69,.0],.0025,0xb8a8e0,.3,3);g.rod([.24,.572,.0],[-.26,.63,.0],.0025,0xb8a8e0,.3,3);g.rod([-.4,1.05,.05],[-.26,.68,.02],.0025,0xc8b8ee,.3,3);g.box(-.02,.06,.02,.32,.02,.13,c,-2);
}
export function skein(g,x,y,z,c,s=1){g.ball(x,y,z,.055*s,c,.05,9);for(let i=0;i<2;i++)g.rotate(x,y,z,.5+i*.9,i*1.3,0,()=>g.ring(0,0,0,.055*s,.006*s,tint(c,1.25),.05,8))}
export function wovenBasket(g,x,y,z,r,h,c=0x7a6040){g.turn(x,y,z,[[0,0],[0,r*.8,r*.8,.5],[h*.5,r*.95],[h,r],[h,r*.9],[.04,r*.7,r*.7,.4],[.04,0]],c,-2,14);for(const k of [.25,.5,.75,1])g.rotate(x,y+h*k,z,PI/2,0,0,()=>g.ring(0,0,0,r*(.86+.15*k),.011,tint(c,.8+.4*k),0,14))}
export function rocker(g){
 const c=oakwood;for(const s of [-1,1]){let p=null;for(let i=0;i<=8;i++){const a=-.6+1.2*i/8,q=[s*.23,.03+.72*(1-cos(a)),.72*sin(a)];if(p)g.rod(p,q,.017,c,.1,5);p=q}g.rod([s*.22,.05,.2],[s*.23,.62,.22],.019,c,.1,6);g.rod([s*.22,.05,-.2],[s*.21,1.16,-.36],.02,c,.1,6);g.rod([s*.23,.62,.25],[s*.22,.66,-.27],.021,c,.15,6);g.ball(s*.21,1.18,-.365,.026,c,.15,6)}
 g.box(0,.4,.0,.46,.035,.46,tint(c,1.15),-2);for(let i=0;i<5;i++)g.rod([-.15+i*.075,.42,-.24],[-.15+i*.075,1.06,-.34],.0105,c,.1,5);g.box(0,1.09,-.35,.44,.11,.025,c,-2);
 g.sheet(8,4,(u,v)=>[(u-.5)*.42,.425+.035*(sin(PI*u)*sin(PI*v))**.4,.2-.4*v],0x6a4a6e,.05,{ao:(u,v)=>.75+.25*sin(PI*v)});g.sheet(10,6,(u,v)=>[(u-.5)*.46,1.16-.52*(1-v)+.015*sin(u*19),-.29-.035*v+.01*sin(u*17)+.05*(1-v)],0x7f7a92,.05,{ao:(u,v)=>.8+.2*sin(u*17)});
}
// Bedside cupboard: a door, a knob, and what a child may keep on top of it.
export function locker(g,k){
 const c=0x556462;g.box(0,.27,.2,.42,.5,.36,c,.1);g.box(0,.535,.2,.47,.03,.41,tint(c,1.25),.15);g.box(0,.27,.385,.34,.4,.015,tint(c,1.12),.1);g.box(0,.27,.392,.25,.31,.012,tint(c,.85),.1);g.ball(.13,.3,.405,.014,brass,.7,6);
 if(k%2===0){g.turn(-.1,.55,.2,[[0,.04],[.07,.036],[.07,.03],[.01,.028],[.01,0]],0x8796a0,.6,10);g.ring(-.055,.585,.2,.02,.005,0x8796a0,.6,8)}else{g.box(-.08,.57,.2,.13,.035,.17,0x5a3038,.1);g.box(-.08,.589,.2,.016,.004,.09,gild,.6);g.box(-.08,.589,.18,.05,.004,.014,gild,.6)}
 if(k%3===0){g.ball(.11,.6,.16,.036,0x9a7a5a,.05,7,.05,.03);g.ball(.11,.675,.16,.03,0xb09070,.05,7);g.turn(.11,.555,.16,[[0,.055],[.07,.025]],0x6a4a6e,.05,8)}if(k%3===1){g.turn(.11,.55,.2,[[0,.05],[.008,.055],[.012,.02],[.03,.018]],brass,.7,9);g.candle(.11,.565,.2,.07,.013,false)}
}
// Towels on hooks, basins below: everything counted, everything in its place.
export function washstand(g,n=3){
 const w=n*.56;g.box(0,.72,.26,w+.1,.05,.5,oakwood,-2);for(const x of [-w/2,w/2])for(const z of [.06,.46])g.box(x,.36,z,.055,.7,.055,oakwood,-2);g.box(0,.2,.26,w,.03,.42,oakwood,-2);g.box(0,.84,.03,w+.1,.2,.03,oakwood,-2);
 for(let i=0;i<n;i++){const x=-w/2+.28+i*.56;g.turn(x,.745,.27,[[0,.07],[.02,.09],[.08,.17],[.095,.185],[.095,.165],[.03,.08],[.03,0]],0xa9b0b0,.6,14);g.turn(x,.79,.27,[[0,.12],[.001,0]],0x35505f,.9,12)}
 g.turn(-w/2+.05,.215,.26,[[0,.08],[.06,.12],[.2,.13],[.3,.07],[.36,.06],[.4,.085]],0xa9b0b0,.6,12,0,true);g.ring(-w/2+.18,.44,.26,.06,.011,0xa9b0b0,.6,8);for(const x of [.05,.3])g.turn(x,.215,.26,[[0,0],[0,.13],[.26,.155],[.26,.14],[.05,.11],[.05,0]],0x5f6a6e,.6,12);
}
export function towel(g,x,y,z,c=linen,seed=0){g.rod([x,y+.02,z],[x,y+.03,z+.06],.008,iron,.7,5);g.sheet(6,4,(u,v)=>[x+(u-.5)*(.1+.1*(1-v)),y+.03-.5*(1-v)*(1+.03*sin(u*9+seed)),z+.055+.018*sin(u*13+seed)],c,.05,{ao:(u,v)=>.74+.26*sin(u*13+seed)})}
// Leaf of the cellar door, hinge at x 0, seen from +z: planks, iron bands, two bolts apart from it.
export function cellarLeaf(g,w,h){
 const n=5,q=w/n;for(let i=0;i<n;i++)g.box((i+.5)*q,h/2,0,q-.012,h-.02,.075,tint(0x4a3426,.8+.35*g.r()),-2);
 for(const y of [.32,h*.52,h-.3]){for(const f of [-1,1])g.box(w*.47,y,f*.045,w*.9,.085,.014,0x2c3339,.55);for(let i=0;i<5;i++)g.ball(.1+i*(w-.2)/4.4,y,.055,.016,rust,.5,5);g.turn(.0,y-.07,.03,[[0,.026],[.14,.026]],iron,.6,7)}
 g.box(w/2,h/2,-.02,w-.01,h-.03,.02,0x120d0b);for(let i=0;i<14;i++)g.ball(.12+(i%4)*(w-.24)/3,.55+floor(i/4)*.32+(i>7?.2:0),.043,.011,0x20262a,.5,5);g.rotate(w-.2,1.0,.07,0,0,0,()=>{g.ring(0,-.06,.012,.06,.012,iron,.7,12);g.box(0,0,0,.05,.09,.025,iron,.6)});
}
export function bolts(g,w,ys){for(const y of ys){g.rod([w-.36,y,.075],[w+.1,y,.075],.021,0x59646b,.75,8);g.rod([w-.24,y,.08],[w-.24,y-.02,.15],.012,0x59646b,.75,6);g.ball(w-.24,y-.022,.155,.021,0x6a757c,.8,6)}}
// A curtain gathered by a cord at 'tie', on the side 'lean' of its window. Faces +z.
export function curtain(g,x0,x1,y0,y1,z,lean,{c=0x5e4450,tie=1.5,seed=1}={}){
 const w=x1-x0,m=lean>0?x1:x0,at=(u,v)=>{const y=y0+(y1-y0)*v,q=.58*exp(-(((y-tie)/.6)**2)),X=x0+w*u;return [X+(m-X)*q,y,z+.045*(1-.4*q)*(sin(u*3*TAU+seed)+.35*sin(u*7*TAU+seed*2))]};
 g.sheet(14,9,at,c,.05,{ao:(u,v)=>(.68+.36*sin(u*3*TAU+seed))*(.75+.25*v)});let p=null;for(let i=0;i<=6;i++){const a=PI*i/6,q=[m-lean*w*.2+w*.23*cos(a),tie-.03*sin(a),z+.02+.1*sin(a)];if(p)g.rod(p,q,.013,0x7a6248,.1,5);p=q}
}
// Roofs and chimneys of Ashgrove behind a window, dark against the sky.
export function skyline(g,x,w,y,seed){
 let u=x-w;for(let i=0;u<x+w-.02;i++){const k=abs(sin(seed*3.1+i*2.3)),l=min(x+w-u,.16+.3*k),h=.42+.5*abs(sin(seed*1.7+i*1.9)),c=tint(0x1d2c44,.8+.5*k),z=-.153+.002*(i%2),r=i%3===0?.16:0;
  g.face([u,y,z],[u+l,y,z],[u+l,y+h,z],[u,y+h,z],c,1.2,{to:[0,0,1]});if(r)g.face([u-.01,y+h,z],[u+l+.01,y+h,z],[u+l/2,y+h+r,z],[u+l/2,y+h+r,z],c,1.2,{to:[0,0,1]});else g.face([u+l*.6,y+h,z],[u+l*.6+.06,y+h,z],[u+l*.6+.06,y+h+.14,z],[u+l*.6,y+h+.14,z],c,1.2,{to:[0,0,1]});
  if(k>.62)g.face([u+l*.35,y+h*.55,z+.004],[u+l*.35+.035,y+h*.55,z+.004],[u+l*.35+.035,y+h*.55+.06,z+.004],[u+l*.35,y+h*.55+.06,z+.004],0xffb060,1.4,{to:[0,0,1]});u+=l}
}
// Woven rug with a crisp border and a row of diamonds down its middle.
export function rug(g,x0,z0,x1,z1,a,b,c){
 const w=x1-x0,d=z1-z0,flat=(x,z,X,Z,y,k)=>g.face([x,y,Z],[X,y,Z],[X,y,z],[x,y,z],k,.05,{to:[0,1,0]});g.sheet(Math.round(w*2.2),6,(u,v)=>[x0+w*u,.01,z1-d*v],(u,v)=>tint(a,.95+.16*sin(u*w*3.1)*sin(v*5)+.12*sin(u*w*1.3+2)),.05);
 for(const [o,t,k] of [[.04,.05,c],[.14,.1,b]]){flat(x0+o,z0+o,x1-o,z0+o+t,.014,k);flat(x0+o,z1-o-t,x1-o,z1-o,.014,k);flat(x0+o,z0+o+t,x0+o+t,z1-o-t,.014,k);flat(x1-o-t,z0+o+t,x1-o,z1-o-t,.014,k)}
 const n=Math.round((w-.7)/.85),q=(w-.7)/n,m=(z0+z1)/2;for(let i=0;i<n;i++){const x=x0+.35+(i+.5)*q;for(const [r,k,y] of [[1,b,.014],[.66,a,.017],[.34,c,.02]])g.face([x-q*.42*r,y,m],[x,y,m+d*.24*r],[x+q*.42*r,y,m],[x,y,m-d*.24*r],k,.05,{to:[0,1,0]})}
 for(const x of [x0,x1])for(let i=0;i<d/.09;i++){const z=z0+.04+i*.09,o=x===x0?-1:1;flat(min(x,x+o*.07),z,max(x,x+o*.07),z+.035,.009,c)}
}
// Wooden arch around an opening: front, inner and outer edge as smooth bands. Faces +z.
export function archCasing(g,x,y,r0,r1,d,c){
 const at=(r,z)=>a=>[x+r*cos(a),y+r*sin(a),z],band=(p,q,k,shade=1)=>g.sheet(22,1,(u,v)=>{const a=PI*u,A=p(a),B=q(a);return A.map((n,i)=>n+(B[i]-n)*v)},tint(c,shade),-2,{flip:k,uv:(u,v)=>[v*(r1-r0)+x,u*PI*r1]}),m=(r0+r1)/2;
 band(at(r1-.05,d),at(r0+.05,d),false);band(at(r1,d-.05),at(r1-.05,d),false,1.2);band(at(r0+.05,d),at(r0,d-.05),false,.9);band(at(r1,-.01),at(r1,d-.05),false,.8);band(at(r0,d-.05),at(r0,-.03),false,.75);band(at(m+.02,d+.012),at(m-.02,d+.012),false,1.35);
}
