// The front of the cabinet of mirrors at the north gate: a fairground wagon that has
// not moved for years. Facing +z, its middle at 0, the ground before it stays free.
import {PI,TAU,tint} from './carve.js';
import {iron,brass,gild} from './iron.js';
import {drape,mask} from './lumen-craft.js';
const {sin,cos,abs,max,min}=Math,red=0x8a2a2e,cream=0xb9ab8a,green=0x2f5a58,W=3.4,D=3.1;
// A gilded column twisted like barley sugar.
const twist=(g,x,z,y0,y1,r)=>{g.box(x,y0-.09,z,r*3,.18,r*3,gild,.7);g.box(x,y1+.06,z,r*3.2,.12,r*3.2,gild,.7);g.sheet(9,26,(u,v)=>{const a=u*TAU,b=v*(y1-y0)*4.2,q=r*(.72+.3*cos(2*(a-b)));return [x+q*sin(a),y0+(y1-y0)*v,z+q*cos(a)]},gild,.75,{ao:(u,v)=>.62+.42*cos(2*(u*TAU-v*(y1-y0)*4.2))})};
// A mirror that bends whoever stands before it. s sets how its frame bulges.
const bent=(g,x,s)=>{const y0=.62,h=2.15,w=v=>.5+.13*sin(v*TAU+(s>0?0:PI)),z=(u,v)=>.1+.05*sin(v*TAU*1.5+s)*sin(PI*u);
 g.sheet(12,20,(u,v)=>[x+(u-.5)*2*w(v),y0+h*v,z(u,v)],(u,v)=>{const k=.5+.5*sin(v*17+3*sin(u*5+s)),q=Math.exp(-(((u-.5-.16*sin(v*9+s))/.13)**2));return tint(0x4a6d86,.45+.6*k).lerp(tint(0xf0b870,.95),q*.5*(.4+.6*sin(PI*v)))},1);
 for(const d of [-1,1]){let p=null;for(let i=0;i<=16;i++){const v=i/16,q=[x+d*w(v),y0+h*v,.11];if(p)g.rod(p,q,.05,brass,.85,6);p=q}}for(const v of [0,1])g.rod([x-w(v),y0+h*v,.11],[x+w(v),y0+h*v,.11],.05,brass,.85,6);
 for(let i=0;i<5;i++){const a=(i-2)*.42;g.ball(x+.2*sin(a),y0+h+.06+.14*cos(a),.12,.06,brass,.85,6,.09,.03)}for(let i=0;i<9;i++)for(const d of [-1,1])g.ball(x+d*w(i/8),y0+h*i/8,.165,.026,0xffd08a,1.6,5)};
export function cabinetFront(g,lamps,place){
 // The wagon: floor beam, wheels, painted walls, a round roof under striped canvas.
 for(const s of [-1,1]){g.box(s*(.68+W)/2,1.72,-.1,W-.68,3.0,.16,green,.15);g.box(s*W,1.75,-D/2,.12,3.1,D,tint(green,.7),.1)}g.box(0,2.9,-.1,1.4,.7,.16,green,.15);g.box(0,3.24,-.08,2*W+.2,.12,.4,gild,.7);
 for(const s of [-1,1])g.box(s*(.72+W)/2,.12,-.04,W-.72,.24,.3,tint(red,.6),.1);g.box(0,1.75,-D,2*W,3.1,.1,tint(green,.5));
 for(const s of [-1,1])g.at(s*2.98,.66,.0,0,()=>{g.ring(0,0,.06,.6,.055,red,.3,28);g.ring(0,0,.06,.52,.022,gild,.7,24);for(let i=0;i<10;i++){const a=i*TAU/10;g.rod([.09*sin(a),.09*cos(a),.06],[.54*sin(a),.54*cos(a),.06],.026,i%2?gild:red,.4,5)}g.ball(0,0,.08,.13,gild,.75,10,.13,.07)});
 // Frames and painted fields between the columns.
 for(const s of [-1,1]){for(const [x0,x1] of [[.86,2.42],[2.6,3.3]])for(const [y0,y1] of x0>1?[[1.45,3.05]]:[[.34,3.08]]){for(const y of [y0,y1])g.box(s*(x0+x1)/2,y,.0,x1-x0,.05,.06,gild,.7);for(const x of [x0,x1])g.box(s*x,(y0+y1)/2,.0,.05,y1-y0,.06,gild,.7)}
  g.at(s*2.95,2.3,-.01,0,()=>{for(let i=0;i<8;i++){const a=i*TAU/8,b=TAU/16;g.face([0,0,.02],[.12*sin(a-b),.12*cos(a-b),.02],[.3*sin(a),.3*cos(a)*1.5,.02],[.12*sin(a+b),.12*cos(a+b),.02],i%2?red:gild,.5,{to:[0,0,1]})}g.ball(0,0,.03,.07,cream,.4,8,.07,.03)});bent(g,s*1.64,s)}
 for(const x of [-3.42,-2.51,-.78,.78,2.51,3.42])twist(g,x,.12,.42,3.06,.075);
 // The way in: a dark recess, a velvet curtain drawn to both sides, a sill of brass.
 g.face([-.7,0,-.75],[.7,0,-.75],[.7,2.6,-.75],[-.7,2.6,-.75],0x140c1c,0,{to:[0,0,1]});for(const s of [-1,1])g.face([s*.69,0,-.18],[s*.69,0,-.75],[s*.69,2.6,-.75],[s*.69,2.6,-.18],0x3a2030,.1,{to:[-s,0,0],ao:[1,.3,.3,1]});g.face([-.7,.012,-.02],[.7,.012,-.02],[.7,.012,-.75],[-.7,.012,-.75],0x4a3a30,.1,{to:[0,1,0],ao:[1,1,.3,.3]});g.box(0,.02,.02,1.4,.04,.12,brass,.7);
 for(let i=0;i<7;i++)g.box(-.3+i*.1,1.1+.5*sin(i*2.1),-.74,.012,.3+.2*abs(sin(i*3)),.004,0x7a5aa8,1.3);for(const s of [-1,1])drape(g,s<0?-.72:.1,s<0?-.1:.72,.05,2.52,-.3,{c:0x6a2434,folds:3,nu:20,nv:9,tie:1.2,lean:s,deep:.06,seed:3+s});
 for(let i=0;i<=16;i++){const a=PI*i/16;g.ball(.72*cos(a),2.3+.36*sin(a),.04,.032,0xffcf86,1.8,5)}
 // Striped canopy with a scalloped hem, held by two rods.
 const n=17,w=2*W+.3;for(let i=0;i<n;i++){const x0=-w/2+i*w/n,x1=x0+w/n,c=i%2?cream:red,at=(u,v)=>[x0+(x1-x0)*u,3.2-.42*v-.07*sin(PI*v),.05+1.05*v];g.sheet(1,4,(u,v)=>at(u,1-v),c,.08);g.sheet(1,4,(u,v)=>at(u,1-v),tint(c,.6),.05,{flip:true});
  for(const flip of [false,true])g.sheet(5,2,(u,v)=>[x0+(x1-x0)*u,2.78-(.12+.12*sin(PI*u))*(1-v),1.1+.02*sin(i*2+v)],c,.08,{flip});g.rod([x0,2.79,1.1],[x1,2.79,1.1],.018,gild,.6,5)}
 for(const s of [-1,1])g.rod([s*W,2.2,.05],[s*W,2.77,1.08],.02,iron,.6,5);
 // The board over it carries the name. Above, a crest with a great golden face.
 g.box(0,3.72,.0,5.9,.86,.12,tint(red,.8),.15);for(const s of [-1,1]){g.box(0,3.72+s*.44,.05,6.0,.07,.14,gild,.75);g.box(s*2.97,3.72,.05,.09,.92,.14,gild,.75);g.ring(s*3.12,3.44,.05,.2,.05,gild,.75,14);g.ring(s*3.06,4.02,.05,.14,.04,gild,.75,12)}
 g.sheet(20,1,(u,v)=>{const x=-2.3+4.6*u;return [x,4.16+v*(.16+.72*max(0,cos(x/2.3*PI/2))**.8),.02]},green,.15);let p=null;for(let i=0;i<=20;i++){const x=-2.3+i*.23,q=[x,4.32+.72*max(0,cos(x/2.3*PI/2))**.8,.05];if(p)g.rod(p,q,.045,gild,.75,6);p=q}
 for(let i=0;i<17;i++){const a=(i-8)*.2;g.rod([.34*sin(a),4.56+.34*cos(a),.05],[(i%2?.6:.78)*sin(a),4.56+(i%2?.6:.78)*cos(a),.03],.045,gild,.75,5,.008)}mask(g,0,4.6,.0,3.1,{c:gild});for(const s of [-1,1]){g.sheet(16,1,(u,v)=>{const a=u*TAU;return [s*1.35+.23*(.02+v)*cos(a),4.4+.23*(.02+v)*sin(a),.045]},0x6d90a2,1,{flip:true});g.ring(s*1.35,4.4,.05,.24,.03,brass,.85,20)}
 // Gas globes on their brackets.
 for(const x of [-3.15,-1.6,1.6,3.15]){const y=abs(x)>2?3.02:3.36,z=abs(x)>2?1.32:.62;if(abs(x)<2)continue;g.line([[x,3.3,.05],[x,3.5,.5],[x,3.42,z],[x,y+.2,z]],.016,brass,.7,5);g.turn(x,y+.13,z,[[0,.06],[.05,.04],[.07,.015]],brass,.8,9);g.ball(x,y,z,.15,0xffd79a,1.9,11);lamps.push(place(x,y,z,3.4))}
 for(let i=0;i<9;i++){const x=-2.6+i*.65;g.post(x,4.19,.13,.035,.03,brass,.8,7);g.ball(x,4.27,.13,.062,0xffd79a,1.9,7)}lamps.push(place(0,2.35,.75,2.6),place(0,4.3,.6,2.6));
 // Canvas roof in stripes, a ball and a pennant on top.
 for(let i=0;i<14;i++)for(const s of [-1,1]){const a=i/14,b=(i+1)/14,X=u=>-W-.1+(2*W+.2)*u,c=i%2?tint(cream,.75):tint(red,.8);g.face([X(a),3.3,s>0?-.1:-D-.1],[X(b),3.3,s>0?-.1:-D-.1],[X(b)*.45,4.55,-D/2],[X(a)*.45,4.55,-D/2],c,.08,{to:[0,1,s]})}for(const s of [-1,1])g.face([s*(W+.1),3.3,-.1],[s*(W+.1),3.3,-D-.1],[s*(W+.1)*.45,4.55,-D/2],[s*(W+.1)*.45,4.55,-D/2],tint(red,.7),.08,{to:[s,1,0]});
}
