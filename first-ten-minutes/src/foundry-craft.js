// What a bell founder works with: bells, clay moulds, the furnace, a crane and
// a ladle, metal in bars. Written into Stone builders, for the foundry and the
// vault below it.
import {PI,TAU,tint} from './carve.js';
import {COURSE} from './crypt-craft.js';
import {iron,brass} from './iron.js';
import {beam,bolt,pulley,chain,hookAt,timber,wet,rust} from './docks-craft.js';
import {oak} from './warehouse-craft.js';
const {sin,cos,sqrt,abs,max,min,floor,round,hypot}=Math;
export const bronze=0x8a5a32,clay=0x6e5844,burnt=0x3c2f28,tin=0x5c666c,soot=0x4a4442;
// The outline of a bell: height and radius, both as shares, from the lip upwards.
export const outline=[[0,.985],[.015,1],[.06,.985],[.11,.93],[.18,.85],[.3,.745],[.45,.665],[.6,.615],[.75,.585],[.86,.56],[.93,.5],[.975,.37],[1,.2]];
const at=v=>{let i=1;while(i<outline.length-1&&outline[i][0]<v)i++;const [a,b]=[outline[i-1],outline[i]],t=min(1,max(0,(v-a[0])/(b[0]-a[0])));return a[1]+(b[1]-a[1])*t};
export const flank=at;
// A bell with its mouth at y. r is the radius of the mouth, h the height without the crown.
export function bell(g,x,y,z,r,h,{col=bronze,k=.72,sides=20,crown=true,inside=true,lines=true,clapper=false}={}){
 g.turn(x,y,z,outline.map(([v,q])=>[v*h,q*r,q*r,v<.03?.7:.9+.25*sin(v*9)**2*.4]),col,k,sides,0,true);
 if(inside)g.turn(x,y,z,[[h*.8,.1*r],[h*.78,.5*r],[h*.4,.6*r],[h*.12,.82*r],[0,.985*r]].map(([a,b])=>[a,b,b,.3]),tint(col,.34),.2,sides,0,true);
 if(lines)for(const [v,t] of [[.13,.012],[.16,.007],[.68,.007],[.71,.012],[.84,.008]])g.turn(x,y+v*h,z,[[-t*h,at(v)*r],[0,at(v)*r+t*r*1.3],[t*h,at(v)*r]],tint(col,1.25),k,sides);
 if(crown){const Y=y+h;g.turn(x,Y-.01*h,z,[[0,.22*r],[.05*h,.2*r],[.06*h,0]],col,k,10);for(let i=0;i<4;i++)g.at(x,Y,z,i*PI/4,()=>g.ring(0,.05*h,0,.13*r,.036*r,tint(col,.9),k,8,0,PI,.17*h))}
 if(clapper){g.rod([x,y+h*.8,z],[x,y+h*.16,z],.025*r+.01,iron,.6,6);g.ball(x,y+h*.1,z,.1*r+.01,iron,.6,8)}
}
// One half of a clay mantle that was knocked off its bell: rough outside, inside
// still the negative of the bell. The open side looks along +z.
export function mantle(g,r,h,{col=clay,jag=1,from=-PI*.5,to=PI*.5}={}){
 const n=18,m=8,top=u=>h*(1-.16*jag*(.5+.5*sin(u*7.3))*sin(u*2.1)**2),A=u=>PI+from+(to-from)*u;
 const inner=(u,v)=>{const y=top(u)*v,a=A(u),q=r*at(min(1,y/h));return [q*sin(a),y,q*cos(a)]},outer=(u,v)=>{const y=top(u)*v,a=A(u),q=r*(1.2-.05*v)+.03*sin(a*9+y*4)+.02*sin(y*13+a*3);return [q*sin(a),y,q*cos(a)]};
 g.sheet(n,m,outer,(u,v,p)=>tint(col,.7+.22*sin(p[0]*7+p[1]*5)*sin(p[2]*6)),.02,{flip:false,ao:(u,v)=>.55+.45*v});
 g.sheet(n,m,inner,(u,v)=>tint(burnt,1.25+.35*sin(u*40)*sin(v*30)),.12,{flip:true,ao:(u,v)=>.5+.5*v});
 g.sheet(n,1,(u,v)=>{const a=inner(u,1),b=outer(u,1);return a.map((q,i)=>q+(b[i]-q)*v)},tint(col,1.25),.02,{flip:true});
 for(const u of [0,1])g.sheet(1,m,(s,v)=>{const a=inner(u,v),b=outer(u,v);return a.map((q,i)=>q+(b[i]-q)*s)},tint(col,1.15),.02,{flip:u<.5});
 // A band of letters runs round the inside, and the ribs that shape the lines.
 for(const v of [.14,.7])for(let i=0;i<n;i++){const u=(i+.5)/n,p=inner(u,v*h/top(u)),a=A(u);if(p[1]>top(u))continue;g.at(p[0]*.985,p[1],p[2]*.985,a+PI,()=>g.box(0,0,0,r*.13,.016,.02,tint(clay,1.3),.05))}
 for(let i=0;i<9;i++){const u=.1+i*.1,p=inner(u,.78*h/top(u)),a=A(u);if(p[1]<top(u))g.at(p[0]*.985,p[1],p[2]*.985,a+PI,()=>{g.box(-.02,0,0,.014,.1,.02,tint(clay,1.35),.05);if(i%2)g.box(.02,.02,0,.05,.014,.02,tint(clay,1.35),.05);else g.box(.02,0,0,.014,.1,.02,tint(clay,1.35),.05)})}
 // Iron hoops that held it together, one of them sprung.
 for(const v of [.22,.55])for(let i=0;i<n;i++){const a=A(i/n),b=A((i+1)/n),q=r*1.235;g.rod([q*sin(a),v*h,q*cos(a)],[q*sin(b),v*h,q*cos(b)],.022,rust,.4,4)}
}
// A brick furnace against a wall that faces +z. Three mouths glow, a hood carries the smoke away.
export function furnace(g,glow,flame,w,d,h){
 const brick=0x8a6450,mouths=[[-w*.32,.62],[0,.78],[w*.32,.62]],front=d;
 g.at(0,0,front,0,()=>glow.at(0,0,front,0,()=>{
  let x=-w/2;for(const [m,r] of mouths){const next=m===mouths.at(-1)[0]?w/2:(m+mouths[mouths.findIndex(q=>q[0]===m)+1][0])/2;g.wall(x,next,()=>h,brick,{hole:{x:m,w:r,y:.95},seed:m+9});x=next}
  for(const [m,r] of mouths){
   g.recess(m,r,.95,1.1,tint(brick,.7),{base:.42,dark:.5});g.arch(m,.95,.03,r,r,.26,.2,11,0x7c6a60,{key:.06});g.block(m,.36,.1,r*2+.5,.16,.4,0x59605f);
   // Embers, and the heat behind them.
   glow.sheet(8,2,(u,v)=>[m-r*.96+2*r*.96*u,.46+.08*sin(u*11)*v,-.1-.95*v],(u,v)=>tint(0xff6a1c,.75+.5*sin(u*17+v*9)**2),2.6);
   glow.sheet(8,3,(u,v)=>{const X=m-r+2*r*u;return [X,.45+(.95+sqrt(max(0,r*r-(X-m)**2))-.45)*v,-1.08]},(u,v)=>tint(0xff7a28,1.05-.75*v),2.4,{});
   for(let i=0;i<13;i++){const X=m+(g.r()-.5)*r*1.7,q=.05+g.r()*.07;(i%3?glow:g).ball(X,.5+g.r()*.05,-.12-g.r()*.6,q,i%3?tint(0xff7422,.6+g.r()*.8):0x1c1716,i%3?2.5:0,6)}
   for(let i=0;i<3;i++)flame.push([...g.world(m+(i-1)*r*.5,.52,-.45-.2*(i%2)),(i===1?5.4:4.2)*r/.7]);
   for(let i=0;i<5;i++)g.rod([m-r*.8+i*r*.4,.44,.02],[m-r*.8+i*r*.4,.8,.05],.018,iron,.4,5);g.rod([m-r,.8,.05],[m+r,.8,.05],.018,iron,.4,5);
   // Raised iron door on its chain.
   g.box(m,2.18,.1,r*1.7,.5,.05,0x2c3032,.35);for(const s of [-1,1]){chain(g,m+s*r*.6,h+.6,2.42,.12,.05);bolt(g,m+s*r*.7,2.32,.13,.025,rust);bolt(g,m+s*r*.7,2.04,.13,.025,rust)}
  }
  for(const y of [.2,h-.35])g.box(0,y,.03,w+.06,.12,.05,0x33383a,.4);for(const s of [-1,1])for(const u of [.17,.48])g.box(s*w*u,h/2,.04,.1,h,.06,0x33383a,.4);
  for(let i=0;i<w/.62;i++)g.block(-w/2+.31+i*.62,h+.06,-.02,.6,.16,.3,tint(0x7c6a60,.75+g.r()*.4));
 }));
 for(const s of [-1,1])g.at(s*w/2,0,d/2,s*PI/2,()=>g.wall(-d/2,d/2,()=>h,brick,{seed:s+3}));
 // Hood and chimney.
 const H=3.1,q=(u,v)=>{const k=v**.8,W=w/2-.25-(w/2-1.15)*k,D=(d-.35)*(1-k)+1.1*k,s=u*4,i=min(3,floor(s)),t=s-i,c=[[-W,0],[-W,D],[W,D],[W,0],[-W,0]];return [c[i][0]+(c[i+1][0]-c[i][0])*t,h+.1+H*v,c[i][1]+(c[i+1][1]-c[i][1])*t]};
 g.sheet(12,4,q,tint(brick,.72),-1,{flip:false,uv:(u,v)=>[u*18,v*H],ao:(u,v)=>.6+.3*(1-v)});
 g.box(0,h+H+2.2,.55,2.3,4.4,1.1,tint(brick,.55),-1);
}
// A swinging crane: post, arm, strut, and the block that runs along the arm.
export function jib(g,x,z,turn,l,y){
 g.turn(x,0,z,[[0,.42],[.16,.42],[.2,.3],[.24,.3]],0x59666c,.1,10);beam(g,[x,.2,z],[x,y+.7,z],.34,.34,timber);
 for(const Y of [.6,2.4,y-.5])g.box(x,Y,z,.4,.09,.4,0x2b3338,.5);
 g.at(x,0,z,turn,()=>{beam(g,[0,y,-.5],[0,y,l+.3],.24,.32,timber);beam(g,[0,y-1.9,.12],[0,y-.12,l*.62],.18,.22,wet);beam(g,[0,y+.65,.0],[0,y+.14,l*.8],.05,.05,iron);
  for(const s of [-1,1])for(const u of [.3,l*.62,l])bolt(g,s*.13,y,u,.035,rust);
  g.at(0,1.25,.3,0,()=>{for(const s of [-1,1])g.box(s*.24,0,0,.06,.6,.3,0x33383a,.4);g.rotate(0,0,0,0,0,PI/2,()=>g.post(0,-.22,0,.13,.44,0x4b4038,.2,10));g.cog(.36,0,0,.24,14,0x4b4a44);g.rod([.4,0,0],[.52,.0,0],.02,iron,.5,5);g.rod([.52,0,0],[.52,-.3,.1],.02,iron,.5,5);g.rod([.52,-.3,.1],[.68,-.3,.1],.024,oak,0,5)})});
}
export function ladle(g,x,y,z,s=1){
 g.turn(x,y,z,[[0,.3],[.04,.36],[.5,.46],[.56,.5],[.6,.5],[.6,.42],[.12,.3],[.1,0]].map(([a,b])=>[a*s,b*s]),0x3a3d3c,.35,14,0,true);
 for(const v of [.12,.42])g.turn(x,y+v*s,z,[[-.03*s,(.37+v*.18)*s],[0,(.4+v*.18)*s],[.03*s,(.37+v*.18)*s]],rust,.4,14);
 for(const d of [-1,1]){g.rod([x+d*.46*s,y+.34*s,z],[x+d*.6*s,y+.34*s,z],.035*s,iron,.5,6);g.rod([x+d*.57*s,y+.34*s,z],[x+d*.57*s,y+1.05*s,z],.026*s,iron,.5,5)}g.rod([x-.6*s,y+1.05*s,z],[x+.6*s,y+1.05*s,z],.034*s,iron,.5,6);
 g.rotate(x,y+.56*s,z+.46*s,.5,0,0,()=>g.box(0,0,0,.2*s,.05*s,.2*s,0x3a3d3c,.35));
}
// Bars of metal, crosswise.
export function bars(g,x,y,z,n,col=tin,turn=0){
 g.at(x,y,z,turn,()=>{for(let j=0;j<n;j++)for(let i=0;i<4;i++){const c=tint(col,.7+g.r()*.5),u=(i-1.5)*.16+(g.r()-.5)*.02;g.at(0,j*.085,0,j%2*PI/2,()=>{g.box(u,.04,0,.13,.075,.6,c,.55);g.box(u,.079,0,.07,.006,.2,tint(c,.6),.4)})}});
}
// Black heap of coal against a wall at z 0, wide along x.
export function coalheap(g,w,d,h){
 g.sheet(36,12,(u,v)=>{const X=(u-.5)*w,k=sin(PI*u)**.6;return [X,h*k*(1-v)**1.3*(1+.18*sin(u*23+v*11)),d*v*(.75+.3*k)]},(u,v)=>tint(0x1b1d22,.7+.6*sin(u*61+v*37)**2),.3,{flip:true,ao:(u,v)=>.6+.4*(1-v)});
 for(let i=0;i<46;i++){const u=g.r(),v=g.r(),k=sin(PI*u)**.6,s=.05+g.r()*.09;g.rotate((u-.5)*w,h*k*(1-v)**1.3+.02,d*v*(.75+.3*k),g.r()*3,g.r()*3,0,()=>g.box(0,0,0,s,s*.7,s*.8,tint(0x23262c,.6+g.r()*.9),.45))}
}
// Boards cut to the outline of a bell. Turned round a post they shape the clay.
export function template(g,h,r,c=oak){
 const n=9,z=.012,X=v=>.12+.32*(1-at(v))*1.6*r;let p=null;
 for(let i=0;i<=n;i++){const v=i/n,q=[X(v),v*h];if(p)for(const s of [1,-1])g.face([0,p[1],s*z],[p[0],p[1],s*z],[q[0],q[1],s*z],[0,q[1],s*z],tint(c,1),-2,{to:[0,0,s]});p=q}
 g.box(-.01,h/2,0,.05,h+.12,.05,tint(c,.7),-2);
}
