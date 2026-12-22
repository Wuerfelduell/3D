// What stands and hangs in the Lumen theatre: velvet, gilding, seats, boxes,
// footlights and the diva's things. Written into Stone builders, like the docks.
import * as T from 'three';
import {PI,TAU,tint} from './carve.js';
import {iron,brass,gild} from './iron.js';
import {timber,wet,rope} from './docks-craft.js';
const {sin,cos,sqrt,abs,max,min,round,hypot}=Math;
export const velvet=0x8c2a26,gold=0xb9853c,plush=0x7a2c2a,plaster=0x4d6a69;
// Heavy cloth facing +z. tie is the height where a cord gathers it, tear the raggedness of its hem.
export function drape(g,x0,x1,y0,y1,z,{c=velvet,folds=7,deep=.11,tie=0,lean=0,tear=0,seed=1,nu=0,nv=8,hem=true}={}){
 const w=x1-x0,at=(u,v)=>{const y=y0+(y1-y0)*v,q=tie?Math.exp(-(((y-tie)/.75)**2))*.55:0,m=lean?(lean>0?x1:x0):(x0+x1)/2,X=x0+w*u,rag=tear*(abs(sin(u*17+seed))+.8*abs(sin(u*41+seed*3)))*(1-v)**6;
  return [X+(m-X)*q,y+rag,z+deep*(1-.45*q)*(sin(u*folds*TAU+seed+.5*sin(v*3+seed))+.35*sin(u*folds*2.3*TAU+seed*2))]};
 const shade=u=>.62+.42*sin(u*folds*TAU+seed)+.1*sin(u*folds*2.3*TAU+seed*2);
 g.sheet(nu||folds*5,nv,at,(u,v)=>tint(c,1),.1,{ao:(u,v)=>max(.16,shade(u))*(.72+.28*v)});
 if(hem)g.sheet(nu||folds*5,1,(u,v)=>{const p=at(u,.012+.03*v);p[2]+=.012;return p},gold,.5,{ao:u=>max(.25,shade(u))});
 if(tie){const m=lean?(lean>0?x1:x0):(x0+x1)/2,r=w*.24;let p=null;for(let i=0;i<=8;i++){const a=PI*i/8,q=[m-(lean||0)*w*.22+r*cos(a),tie-.08*sin(a),z+.03+.2*sin(a)];if(p)g.rod(p,q,.035,gold,.7,5);p=q}g.turn(m-(lean||0)*w*.22,tie-.62,z+.26,[[0,.07],[.3,.05],[.34,.075],[.42,.06],[.5,.02]],gold,.6,8,0,true)}
}
// A swag between two points, with its fringe.
export function swag(g,x0,x1,y,z,drop,{c=velvet,torn=0}={}){
 const f=(u,v)=>{const s=sin(PI*u),t=torn*max(0,sin(u*23+x0))*(1-v)**3;return [x0+(x1-x0)*u,y-drop*s*(1-v*.86)-.12*(1-v)+t,z+.1*sin(v*13)*s+.16*s*(1-v)]};
 g.sheet(14,8,f,c,.1,{ao:(u,v)=>.62+.42*sin(v*13+.7)*sin(PI*u)});
 g.sheet(14,1,(u,v)=>{const p=f(u,0);return [p[0],p[1]-.17*(1-v),p[2]+.02]},gold,.55,{ao:(u,v)=>.55+.45*v});
 for(const x of [x0,x1])g.turn(x,y-.55,z+.12,[[0,.07],[.28,.05],[.32,.08],[.42,.05],[.5,.02]],gold,.6,7,0,true);
}
// A seat for one, facing -z, so that the stage sees its front. Cheap: there are two hundred.
export function seat(g,x,y,z,c){
 const n=6,top=u=>.98+.1*sqrt(max(0,1-(u*2-1)**2));
 for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n,X=u=>x+.25-.5*u;g.face([X(a),y+.42,z],[X(b),y+.42,z],[X(b),y+top(b),z+.08],[X(a),y+top(a),z+.08],c,.1,{to:[0,.1,-1],ao:[.55,.55,1.1,1.1]});
  g.face([X(a),y+top(a),z+.08],[X(b),y+top(b),z+.08],[X(b),y+top(b)+.045,z+.12],[X(a),y+top(a)+.045,z+.12],gold,.5,{to:[0,.5,-1],ao:[.6,.6,.8,.8]})}
 g.face([x-.25,y+.46,z],[x+.25,y+.46,z],[x+.25,y+.43,z-.4],[x-.25,y+.43,z-.4],tint(c,1.1),.1,{to:[0,1,0]});g.face([x-.25,y+.43,z-.4],[x+.25,y+.43,z-.4],[x+.25,y+.28,z-.38],[x-.25,y+.28,z-.38],tint(c,.7),.1,{to:[0,0,-1]});
 g.face([x+.29,y+.0,z-.36],[x+.29,y+.62,z-.36],[x+.24,y+.62,z-.36],[x+.24,y,z-.36],0x3b2a1e,.2,{to:[0,0,-1]});g.face([x+.29,y+.62,z-.36],[x+.24,y+.62,z-.36],[x+.24,y+.62,z],[x+.29,y+.62,z],0x5a4230,.3,{to:[0,1,0]});
}
// Footlight: a scallop of tin with a gas flame before it, open towards -z.
export function shell(g,x,y,z){
 g.sheet(10,4,(u,v)=>{const a=PI*(.06+.88*u),q=.06+.2*v;return [x+q*cos(a)*1.1,y+.06+q*sin(a)*1.05*(1+.05*cos(u*10*PI)),z+.1-.1*v*v]},(u,v)=>tint(0xffa84a,1.2-.75*v+.18*cos(u*10*PI)),1.5,{flip:true});
 g.sheet(10,3,(u,v)=>{const a=PI*(.06+.88*u),q=.06+.2*v;return [x+q*cos(a)*1.1,y+.06+q*sin(a)*1.05,z+.115-.1*v*v]},0x6b5130,.5);
 g.box(x,y+.03,z+.02,.3,.06,.2,iron,.6);g.post(x,y+.06,z-.02,.018,.05,brass,.8,6);g.flames.push([x,y+.11,z-.02,1.7]);
}
// One box of the house: a bulging front with gilding, dark inside. Faces +z.
export function loge(g,x,y,w,h,{light=0}={}){
 const R=w/2,q=.62,b=(u,v)=>{const a=PI*u;return [x-R*cos(a)*(.96+.05*sin(v*PI)),y-.42+.95*v,q*sin(a)*(1+.16*sin(v*PI))+.02]};
 g.face([x-R,y-.1,.01],[x+R,y-.1,.01],[x+R,y+h,.01],[x-R,y+h,.01],light?0x3a1d0c:0x0b1416,light?1.15:.0,{to:[0,0,1]});
 g.sheet(14,5,b,(u,v)=>v>.85||v<.15?gold:0x39514f,.25,{ao:(u,v)=>.6+.4*v});
 for(const [v,t] of [[1,.05],[.82,.02],[.16,.03]]){let p=null;for(let i=0;i<=12;i++){const r=b(i/12,v);if(p)g.rod(p,r,t,gold,.7,5);p=r}}
 for(let i=1;i<7;i++){const p=b(i/7,.5);g.ball(p[0],p[1],p[2],.07,gold,.6,6,.13,.05)}
 g.sheet(8,3,(u,v)=>{const a=PI*u,k=v*v;return [x-R*cos(a)*k,y-.42-.55*(1-v),q*sin(a)*k+.01]},gold,.4,{ao:(u,v)=>.35+.5*v});
 for(const s of [-1,1]){drape(g,s<0?x-R:x+R-.55,s<0?x-R+.55:x+R,y+.45,y+h,.1,{folds:2,nv:5,nu:8,tie:y+1.1,lean:s,hem:false,c:0x6e2522});g.post(x+s*(R+.1),y-.4,.1,.09,h+.5,tint(gold,.85),.5,8);g.turn(x+s*(R+.1),y+h,.1,[[0,.1],[.1,.17],[.2,.18]],gold,.6,8)}
 swag(g,x-R,x+R,y+h+.06,.14,.42,{c:0x6e2522});
}
export function throne(g){
 for(const s of [-1,1]){g.turn(s*.38,0,.32,[[0,.06],[.06,.075],[.16,.03],[.3,.05],[.42,.04],[.75,.035],[.8,.06]],gild,.8,8,0,true);g.turn(s*.4,0,-.3,[[0,.06],[.4,.045],[1.5,.05],[1.56,.08],[1.64,.05],[1.72,.07],[1.84,0]],gild,.8,8,0,true);g.rod([s*.38,.78,.36],[s*.4,.8,-.3],.045,gild,.8,7);g.ball(s*.38,.8,.38,.065,gild,.85,8)}
 g.box(0,.42,0,.84,.12,.74,gold,.6);g.sheet(6,4,(u,v)=>[-.38+.76*u,.49+.09*sin(PI*u)*sin(PI*v),.34-.64*v],velvet,.15);
 g.sheet(8,8,(u,v)=>[-.33+.66*u,.62+.95*v+.16*sin(PI*u)*v,-.24-.05*v+.04*sin(PI*u)*sin(PI*v)],velvet,.15,{ao:(u,v)=>.7+.3*abs(sin(u*12)*sin(v*12))});
 let p=null;for(let i=0;i<=10;i++){const u=i/10,q=[-.4+.8*u,1.6+.26*sin(PI*u),-.3];if(p)g.rod(p,q,.05,gild,.85,7);p=q}
 for(let i=0;i<7;i++){const a=(i-3)*.3;g.rod([.1*sin(a),1.86+.03*cos(a),-.3],[.3*sin(a),1.88+.26*cos(a),-.3],.022,gild,.85,5,.008)}g.ball(0,1.9,-.28,.075,velvet,.8,9);
}
// White half mask or a whole plaster face, facing +z.
export function mask(g,x,y,z,s=1,{half=false,c=0xc9c4b2,tilt=0}={}){
 g.rotate(x,y,z,0,0,tilt,()=>{const f=(u,v)=>{const a=(u-.5)*2,b=(v-.5)*2,w=.078*s*sqrt(max(0,1-.75*b*b*(b<0?1.15:.85)));return [a*w,b*.115*s,s*(.055*sqrt(max(0,1-a*a*.95))*(1-.25*b*b)+.03*Math.exp(-(a*a*30+(b+.05)**2*14)))]};
  g.sheet(10,10,(u,v)=>f(half?u*.56:u,v),c,.35,{ao:(u,v)=>.7+.3*v});
  for(const q of half?[-1]:[-1,1])g.ball(q*.032*s,.022*s,.044*s,.017*s,0x0c1112,0,7,.009*s,.012*s);if(!half)g.ball(0,-.06*s,.047*s,.024*s,0x5c2a26,.1,7,.007*s,.01*s)});
}
export function screen(g,h=1.9,c=0x2f5450){
 for(let i=0;i<4;i++)g.at(-1.05+i*.68,0,i%2?.12:-.12,(i%2?1:-1)*.34,()=>{const f=(a,b,y0,y1)=>g.box(a,(y0+y1)/2,0,b,y1-y0,.035,0x5b3a24,-2);f(-.33,.045,0,h);f(.33,.045,0,h);f(0,.66,h-.05,h);f(0,.66,.1,.16);f(0,.66,.62,.66);
  for(const s of [-1,1]){g.face([-.31,.16,s*.008],[.31,.16,s*.008],[.31,h-.05,s*.008],[-.31,h-.05,s*.008],c,.2,{to:[0,0,s],ao:[.6,.6,1,1]});for(let j=0;j<5;j++){const y=.8+j*.2,x=.13*sin(j*2.1+i);g.rod([x*.4,y-.12,s*.012],[x,y,s*.012],.006,0x8c7a3e,.3,3);for(let k=0;k<5;k++){const a=k*TAU/5+j;g.ball(x+.035*cos(a),y+.035*sin(a),s*.012,.024,[0xb06a5a,0xc2a06a][j%2],.15,5,.024,.006)}}}
  g.ball(-.33,h+.03,0,.035,gold,.7,7)});
}
export function chaise(g){
 for(const [x,z] of [[-.85,.26],[.85,.26],[-.85,-.26],[.85,-.26]])g.turn(x,0,z,[[0,.025],[.05,.04],[.12,.025],[.2,.045]],gild,.7,7,0,true);
 g.box(0,.25,0,1.96,.1,.68,0x5b3a24,-2);g.sheet(12,6,(u,v)=>[-.98+1.96*u,.3+.17*sin(PI*min(1,max(0,v)))**.4,.35-.7*v],plush,.15,{ao:(u,v)=>.7+.3*abs(sin(u*22))});
 g.sheet(8,10,(u,v)=>{const a=v*PI*1.25;return [-.95-.2*sin(a*.8)+.1*v,.42+.5*v+.05*sin(u*PI),.34-.68*u]},tint(plush,1.15),.15,{flip:false});g.sheet(8,10,(u,v)=>{const a=v*PI*1.25;return [-.98-.2*sin(a*.8)+.06*v,.42+.5*v,.34-.68*u]},tint(plush,.6),.15,{flip:true});
 g.rotate(-1.03,.94,0,PI/2,0,0,()=>g.post(0,-.36,0,.075,.72,plush,.2,9));for(const s of [-1,1])g.ball(-1.03,.94,s*.36,.075,gild,.7,8,.075,.02);
 g.rotate(-.7,.6,.02,.2,0,.75,()=>g.ball(0,0,0,.2,0x3f6660,.1,10,.08,.24));
}
export function gramophone(g){
 g.box(0,.12,0,.44,.24,.44,0x5b3a24,-2);g.box(0,.25,0,.48,.03,.48,0x6b472c,-2);g.box(0,.02,0,.5,.04,.5,0x6b472c,-2);g.post(0,.265,0,.19,.02,iron,.6,18);g.post(0,.286,0,.18,.006,0x0d0f12,.9,20);g.post(0,.292,0,.05,.003,velvet,.2,10);
 g.line([[.24,.14,0],[.34,.14,0],[.34,.04,0]],.012,iron,.6,5);
 g.line([[-.05,.31,.05],[-.16,.34,-.1],[-.17,.42,-.2],[-.12,.56,-.2],[-.02,.66,-.14]],.022,brass,.85,7);
 g.transform(-.02,.66,-.14,ROT,()=>{for(const f of [0,1])g.sheet(16,6,(u,v)=>{const a=u*TAU,q=.025+.31*v**2.1*(1+.05*cos(a*8)*v);return [q*sin(a),.46*v,q*cos(a)]},f?0x7d5a2c:brass,.75,{flip:!!f,ao:(u,v)=>(.75+.25*cos(u*TAU*8))*(f?.4+.6*v:1)})});
}
const ROT=new T.Quaternion().setFromEuler(new T.Euler(.95,0,-.25));
export function roses(g,x,y,z,s=1,c=0xa8262c,n=9){
 g.turn(x,y,z,[[0,.07],[.02,.075],[.1,.09],[.2,.05],[.26,.065]].map(a=>a.map(v=>v*s)),0x3f6670,.7,10,0,true);
 for(let i=0;i<n;i++){const a=i*2.4,q=(.03+.14*sqrt(i/n))*s,X=x+q*sin(a),Z=z+q*cos(a),Y=y+(.46+.08*sin(i*3)-.4*q)*s;g.rod([x,y+.22*s,z],[X,Y,Z],.005*s,0x35502f,0,3);g.ball(X,Y,Z,.042*s,tint(c,.7+g.r()*.6),.1,6,.036*s);g.ball(X,Y+.015*s,Z,.022*s,tint(c,1.4),.1,5);if(i%2)g.ball(X*.6+x*.4,y+.33*s,Z*.6+z*.4,.05*s,0x35502f,.05,5,.012*s,.03*s)}
}
// A costume on a hanger, facing +z. kind: gown, coat or cloak.
export function costume(g,x,y,z,c,seed,turn=PI/2,long=1.25){
 g.at(x,y,z,turn,()=>{g.line([[0,.1,0],[0,.02,0]],.007,iron,.7,4);for(const s of [-1,1])g.rod([0,.02,0],[s*.2,-.05,0],.011,timber,.1,5);
  for(const f of [1,-1])g.sheet(12,5,(u,v)=>{const a=(u-.5)*PI,h=1-v,w=.2+.1*h+.02*sin(a*7+seed)*h;return [f*w*sin(a),-.05-long*h-.05*(1-h)*abs(sin(a))*2+.04*sin(a*5+seed)*h,f*(.02+(.07+.09*h)*cos(a)*(1+.3*h*sin(a*9+seed)))]},c,.1,{ao:(u,v)=>(.6+.4*sin((u-.5)*28+seed)*(1-v)+.2*v)});
  for(const s of [-1,1])g.sheet(5,4,(u,v)=>{const a=u*TAU,h=1-v;return [s*(.2+.07*h)+.05*sin(a),-.08-.55*h,.06*cos(a)]},tint(c,.85),.1);
  if(seed%2)g.line([[-.03,-.1,.11],[-.02,-.5,.15],[-.02,-.9,.17]],.01,gold,.7,4)});
}
export function sandbag(g,x,y,z,top){g.rod([x,y+.42,z],[x,top,z],.012,rope,0,4);g.turn(x,y,z,[[0,0],[.02,.1],[.12,.14],[.27,.12],[.36,.05],[.42,.06]],0x8a7a5c,.05,8,0,true)}
export function web(g,x,y,z,s,turn,flip=1){
 g.at(x,y,z,turn,()=>{const n=6,p=(i,q)=>{const a=-i*PI/2/n;return [flip*q*s*cos(a),q*s*sin(a),.0]};for(let i=0;i<=n;i++)g.rod([0,0,0],p(i,1),.0035,0x8fa19f,0,3);for(let j=1;j<7;j++)for(let i=0;i<n;i++)if((i*7+j*3)%8)g.rod(p(i,j/6.6),p(i+1,j/6.6),.0025,0x8fa19f,0,3)});
}
