// Rooms and furniture of the Veys' house: wallpaper that lets go of the wall,
// panelling, dust sheets over everything, and a child's things. Written into Stone builders.
import {PI,TAU,tint,color} from './carve.js';
import {iron,brass,gild} from './iron.js';
import {timber} from './docks-craft.js';
const {sin,cos,sqrt,abs,max,min,floor,round}=Math;
export const linen=0xb4ae9c,walnut=0x4a3222,cream=0xa8a08c;
const noise=(x,y)=>.5+.25*sin(x*1.9+2*sin(y*1.3+x*.4))+.25*sin(y*2.7-x*1.1+sin(x*3.1));
// Paper in small squares, so that a pattern can fade and pieces can be missing.
// Faces +z. holes: [x, half width, spring, sill] with a round head, or without one when flat is set.
export function paper(g,x0,x1,y0,y1,z,ink,{holes=[],torn=.86,seed=0,cell=.125}={}){
 const n=round((x1-x0)/cell),m=round((y1-y0)/.18),q=(x1-x0)/n,h=(y1-y0)/m;
 const gone=(x,y)=>holes.some(([X,w,s,b=0,flat])=>abs(x-X)<w+.03&&y>b-.05&&y<(flat?s:s+sqrt(max(0,w*w-(x-X)**2))+.02));
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){const x=x0+(i+.5)*q,y=y0+(j+.5)*h;if(gone(x,y))continue;const u=noise(x+seed*3.7,y*1.2+seed);if(u>torn+.1*(1-(y-y0)/(y1-y0)))continue;
  const e=g.pos.length/3,near=u>torn-.07,at=(a,b)=>{const c=ink(a,b),k=(.62+.38*noise(a*.8+seed,b*.7))*(.78+.22*min(1,(y1-b)*2.2));return [c,k]};
  for(const [a,b] of [[x-q/2,y-h/2],[x+q/2,y-h/2],[x+q/2,y+h/2],[x-q/2,y+h/2]]){const [c,k]=at(a,b);g.vertex(a,b,z+(near?.012*sin(a*40+b*31):0),0,0,1,c,.05,a,b,k)}g.indices.push(e,e+1,e+2,e,e+2,e+3)}
}
// Two patterns: heavy damask for the parlour, faded stripes with stars for the child.
export const damask=(a,b)=>{const p=color(a),q=color(b),c=p.clone();return (x,y)=>c.copy(p).lerp(q,max(0,min(1,.45+.5*(cos(x*TAU/.75)*cos(y*TAU/1.08)))))};
export const stripes=(a,b)=>{const p=color(a),q=color(b),c=p.clone();return (x,y)=>c.copy(p).lerp(q,sin(x*TAU/.5)>0?.85:.1)};
// Panelling up to h. gaps: [from, to] stay free.
export function panels(g,x0,x1,h,c,gaps=[]){
 const runs=[];let a=x0;for(const [p,q] of [...gaps].sort((u,v)=>u[0]-v[0])){if(p>a)runs.push([a,p]);a=q}if(a<x1)runs.push([a,x1]);
 for(const [p,q] of runs){const w=q-p,n=max(1,round(w/.72)),s=w/n;g.box((p+q)/2,h/2,.02,w,h,.04,tint(c,.72),-2);g.box((p+q)/2,.1,.05,w,.2,.07,c,-2);g.box((p+q)/2,h-.03,.055,w,.07,.1,tint(c,1.25),-2);
  for(let i=0;i<=n;i++)g.box(p+i*s,h/2+.05,.045,.09,h-.22,.03,c,-2);for(let i=0;i<n;i++){const x=p+(i+.5)*s;g.face([x-s/2+.1,.28,.048],[x+s/2-.1,.28,.048],[x+s/2-.1,h-.16,.048],[x-s/2+.1,h-.16,.048],tint(c,.95+g.r()*.2),-2,{to:[0,0,1],ao:[.8,.8,1.05,1.05]})}}
}
// A dust sheet over whatever stands there: half sizes w, d, top(x, z) is the height under it.
export function dustSheet(g,w,d,top,{c=linen,seed=1,nu=76,folds=13,hem=.05,open=null}={}){
 const at=(u,v)=>{const a=-u*TAU,s=sin(a),k=cos(a),q=1/(abs(s/w)**6+abs(k/d)**6)**(1/6),f=sin(a*folds+seed+1.2*sin(a*3+seed))+.4*sin(a*folds*2.1+seed*2);
   if(v<.55){const t=v/.55,x=q*s*t,z=q*k*t;return [x,top(x,z)+.012*sin(x*9+seed)*sin(z*8)+.02,z]}
   const t=(v-.55)/.45,x=q*s,z=q*k,h=top(x,z),o=1+(.05+.05*f)*t/ max(.4,min(w,d)),low=hem+.05*abs(sin(a*4+seed))+(open?open(a):0);
   return [x*o+s*.05*t,h-(h-min(h,low))*t**.92+.02*(1-t),z*o+k*.05*t]};
 g.sheet(nu,11,(u,v)=>{const p=at(u,v);return p},c,.05,{flip:false,ao:(u,v)=>v<.55?.92+.08*sin(u*40):(.72+.26*sin(-u*TAU*folds+seed+1.2*sin(-u*TAU*3+seed)+.6))*(.72+.28*(1-(v-.55)/.45))});
}
export function frame(g,x,y,z,w,h,{oval=false,c=gild,ink=0x2c3a3c,tilt=0}={}){
 g.rotate(x,y,z,-.03,0,tilt,()=>{if(oval){for(const [q,r] of [[1,.035],[.88,.014]])g.ring(0,0,.02,w/2*q,r,c,.65,26,0,TAU,h/2*q);g.sheet(18,2,(u,v)=>{const a=u*TAU;return [w*.44*(.01+v)*cos(a),h*.44*(.01+v)*sin(a),.008]},ink,.2,{flip:true});g.ball(0,h*.06,.016,w*.13,tint(ink,.35),0,9,h*.12,.003);g.ball(0,-h*.2,.014,w*.27,tint(ink,.35),0,9,h*.17,.003)}
  else{for(const s of [-1,1]){g.box(s*w/2,0,.02,.09,h+.09,.05,c,.55);g.box(0,s*h/2,.02,w+.09,.09,.05,c,.55);g.box(s*(w/2-.06),0,.025,.018,h-.1,.04,tint(c,1.2),.7)}g.face([-w/2,-h/2,.012],[w/2,-h/2,.012],[w/2,h/2,.012],[-w/2,h/2,.012],ink,.25,{to:[0,0,1],ao:[.6,.6,1.3,1.3]});for(let i=0;i<5;i++){const u=-w*.36+i*w*.17,q=h*(.1+.12*abs(sin(i*2.3+w*9)));g.face([u-w*.07,-h*.3,.016],[u+w*.07,-h*.3,.016],[u,-h*.3+q*2,.016],[u,-h*.3+q*2,.016],tint(ink,.45),0,{to:[0,0,1]})}}});
}
export function stand(g,x,z,turn,lean=0){
 g.at(x,0,z,turn,()=>{for(let i=0;i<3;i++){const a=i*TAU/3;g.line([[0,.28,0],[.16*sin(a),.12,.16*cos(a)],[.27*sin(a),0,.27*cos(a)]],.014,iron,.6,5)}g.rod([0,.2,0],[lean,1.12,0],.016,iron,.6,6);g.rotate(lean,1.22,0,-.35,0,-lean,()=>{for(const [y,w] of [[-.16,.5],[.16,.5]])g.box(0,y,0,w,.022,.015,iron,.6);for(let i=0;i<6;i++)g.box(-.24+i*.096,0,0,.012,.32,.012,iron,.6);g.box(0,-.17,.04,.5,.02,.07,iron,.6);for(const s of [-1,1])g.sheet(3,2,(u,v)=>[s*.11+(u-.5)*.2,-.14+.28*v,.02+.012*sin(u*PI)],0xb8ad8c,.05,{});for(const s of [-1,1])for(let i=0;i<4;i++)g.box(s*.11,-.09+i*.062,.034,.16,.012,.002,0x4a4234)})});
}
export function sheetMusic(g,s=1){g.sheet(5,4,(u,v)=>[(u-.5)*.3*s,(v-.5)*.4*s,.03*s*sin(u*PI)+.02*sin(v*4)],0xc4b892,.05);g.sheet(5,4,(u,v)=>[(.5-u)*.3*s,(v-.5)*.4*s,.03*s*sin(u*PI)+.02*sin(v*4)-.003],0xa89c7a,.05);for(let i=0;i<5;i++)g.sheet(4,1,(u,v)=>[(u-.5)*.24*s,(-.14+i*.07+v*.02)*s,.03*s*sin((u*.8+.1)*PI)+.02*sin((.15+i*.175)*4)+.004],0x4a4234,0)}
export function hearth(g,w=1.9){
 const c=0x7c7a78;for(const s of [-1,1]){g.box(s*(w/2-.17),.55,.16,.34,1.1,.34,c,.12);g.box(s*(w/2-.17),.08,.2,.42,.16,.44,tint(c,.9),.12);g.box(s*(w/2-.17),.62,.335,.2,.7,.02,tint(c,1.2),.12);g.box(s*(w/2-.17),1.05,.2,.4,.12,.42,tint(c,1.1),.12)}
 g.box(0,1.0,.16,w-.3,.22,.32,c,.12);g.box(0,1.17,.22,w+.24,.08,.52,tint(c,1.15),.15);for(let i=0;i<7;i++)g.ball(-.45+i*.15,1.0,.325,.045,tint(c,1.25),.1,6,.05,.02);
 g.sheet(8,2,(u,v)=>{const a=PI*u;return [(w/2-.34)*(.86*cos(a)),.86-.0*v,.0+.32*v]},0x15120f,0);g.box(0,.45,-.02,w-.6,.95,.04,0x14100d);for(const s of [-1,1])g.box(s*(w/2-.36),.45,.12,.03,.9,.3,0x211a16);g.box(0,.02,.45,w+.2,.05,.75,tint(c,.8),.15);
 g.box(0,.2,.17,.74,.03,.26,iron,.6);for(let i=0;i<9;i++)g.rod([-.34+i*.085,.12,.31],[-.34+i*.085,.38,.31],.01,iron,.6,4);for(const s of [-1,1])g.rod([s*.38,0,.31],[s*.38,.5,.31],.018,brass,.7,6);
 for(let i=0;i<26;i++){const x=(g.r()-.5)*.62,z=.08+g.r()*.2;g.ball(x,.24+g.r()*.07,z,.03+g.r()*.03,g.r()<.45?0xff6a1c:0x2a201c,g.r()<.45?1.6+g.r():.05,5)}for(const [a,b] of [[-.26,.2],[.24,-.12]])g.rod([a,.27,.1],[b,.34,.24],.04,0x2a1d16,0,6);
}
export function longClock(g){
 const c=0x4a2e20;g.box(0,.2,0,.58,.4,.38,c,-2);g.box(0,.42,0,.62,.05,.42,tint(c,1.3),-2);g.box(0,1.05,0,.4,1.24,.28,c,-2);g.box(0,1.05,.145,.24,.95,.01,0x10181c,.9);g.rod([0,1.5,.12],[.03,.8,.155],.008,brass,.8,5);g.rotate(.03,.76,.16,PI/2,0,0,()=>g.post(0,0,0,.065,.015,brass,.9,14));g.box(0,1.7,0,.56,.05,.38,tint(c,1.3),-2);g.box(0,1.98,0,.5,.54,.34,c,-2);g.box(0,2.27,0,.6,.05,.42,tint(c,1.3),-2);for(const s of [-1,1]){g.sheet(6,1,(u,v)=>[s*(.28-.22*u),2.3+.2*sin(u*PI/2)*v,.15],c,.1,{flip:s>0});g.ball(s*.26,2.36,.12,.035,brass,.8,7)}g.ball(0,2.5,.1,.05,brass,.8,8);
 g.rotate(0,1.98,.17,PI/2,0,0,()=>g.post(0,0,0,.19,.02,0xb8ae92,.2,22));g.ring(0,1.98,.195,.195,.016,brass,.85,22);for(let i=0;i<12;i++){const a=i*TAU/12;g.box(.155*sin(a),1.98+.155*cos(a),.193,.012,.026,.003,0x1a1c1c)}for(const [a,l] of [[3.55/12*TAU,.09],[.55*TAU,.14]])g.rod([0,1.98,.2],[l*sin(a),1.98+l*cos(a),.2],.006,0x1a1c1c,.3,4);
}
export function jar(g,x,y,z){g.turn(x,y,z,[[0,.13],[.03,.13],[.04,.11],[.04,0]],walnut,.3,14);let q=null;for(const b of [0,PI/3,2*PI/3]){q=null;for(let i=0;i<=10;i++){const a=PI*i/10,v=[x+.1*cos(a)*cos(b),y+.04+.12*min(1,sin(a)*2)+.13*sin(a),z+.1*cos(a)*sin(b)];if(q)g.rod(q,v,.0035,0x9fc4c4,.95,3);q=v}}for(const s of [-1,1])g.face([x,y+.12,z],[x+s*.06,y+.18,z+.01],[x+s*.065,y+.11,z+.02],[x+s*.01,y+.1,z],0x8a9a8c,.3,{to:[0,0,1]});g.rod([x,y+.09,z],[x,y+.16,z],.006,0x3a322a,0,4)}
// ---- the child's things ----
export function bed(g,c=0xa39c8c){
 for(const [z,h] of [[-1.25,1.35],[1.2,.8]]){for(const s of [-1,1]){g.turn(s*.95,0,z,[[0,.05],[.1,.05],[.14,.035],[h-.1,.035],[h-.05,.06],[h+.02,.055],[h+.07,.02],[h+.1,0]],c,.2,9,0,true)}g.box(0,.42,z,1.86,.16,.05,c,.1);g.sheet(12,1,(u,v)=>[-.92+1.84*u,.5+(h-.55+.16*sin(PI*u))*v,z+.0],c,.1);g.sheet(12,1,(u,v)=>[.92-1.84*u,.5+(h-.55+.16*sin(PI*u))*v,z-.01],c,.1);let q=null;for(let i=0;i<=12;i++){const u=i/12,p=[-.93+1.86*u,h-.05+.16*sin(PI*u),z];if(q)g.rod(q,p,.032,tint(c,1.15),.2,7);q=p}for(let i=0;i<5;i++)g.ball(-.36+i*.18,h*.72,z+.012,.035,[0xa86a70,0xb0955a][i%2],.1,6,.035,.01)}
 for(const s of [-1,1])g.box(s*.95,.34,0,.05,.16,2.4,c,.1);g.box(0,.36,0,1.84,.18,2.4,0x9a9484,.05);
 g.sheet(20,18,(u,v)=>{const a=(u-.5)*2,x=1.03*a,e=max(0,abs(a)-.86)/.14;return [x,.49+.04*cos(a*1.4)-.3*e*e+.012*sin(v*21+u*9),1.17-1.72*v]},(u,v)=>{const i=floor(u*6),j=floor(v*6);return tint([0x9a6a70,0x6f8a88,0xa89a78,0x7a6a86,0x8a9aa0][(i*2+j*3)%5],.8)},.05,{ao:(u,v)=>.8+.2*abs(sin(u*6*PI)*sin(v*6*PI))**.3});
 g.sheet(12,3,(u,v)=>[-.95+1.9*u,.52+.03*sin(v*PI)+.01*sin(u*19),-.42-.3*v],0xb4ae9c,.05);g.sheet(14,8,(u,v)=>[-.5+1.0*u,.48+.17*(sin(PI*u)*sin(PI*v))**.4,-.72-.44*v],0xb9b3a2,.05,{ao:(u,v)=>.75+.25*sin(PI*v)});
}
export function rockingHorse(g){
 const c=0x9a9486,m=0x6a4636;for(const s of [-1,1]){let q=null;for(let i=0;i<=12;i++){const a=-.62+1.24*i/12,p=[1.05*sin(a),.06+1.05*(1-cos(a))*.9,s*.19];if(q)g.rod(q,p,.028,0x8a3f3a,.2,6);q=p}for(const x of [-.34,.34])g.rod([x*1.15,.12,s*.18],[x*.72,.6,s*.1],.032,c,.1,7,.05)}for(const x of [-.4,.4])g.box(x,.14,0,.07,.03,.42,0x8a3f3a,.2);
 g.rotate(0,.7,0,0,0,PI/2,()=>g.turn(0,-.42,0,[[0,0],[.03,.11],[.14,.16],[.42,.14],[.66,.17],[.8,.12],[.86,0]],c,.12,12,0,true));g.rotate(.36,.82,0,0,0,-.6,()=>g.turn(0,0,0,[[-.06,.12],[.14,.1],[.36,.075],[.42,.0]],c,.12,10,0,true));g.rotate(.62,1.13,0,0,0,-1.95,()=>g.turn(0,-.1,0,[[0,0],[.02,.07],[.12,.085],[.28,.05],[.33,.045],[.34,0]],c,.12,10,0,true));
 for(const s of [-1,1]){g.turn(.55,1.2,s*.045,[[0,.022],[.09,0]],c,.1,5);g.ball(.67,1.14,s*.07,.012,0x101214,.9,5);g.rod([.76,1.06,s*.05],[.18,.92,s*.13],.008,0x7a332c,.2,4)}for(let i=0;i<8;i++)g.rod([.3+i*.038,.92+i*.042,0],[.2+i*.04,.84+i*.045,.05*(i%2?1:-1)],.022,m,0,4,.008);for(let i=0;i<5;i++)g.line([[-.42,.76,0],[-.55,.68,.03*(i-2)],[-.6,.42,.035*(i-2)]],.014,m,0,4);
 g.sheet(8,4,(u,v)=>{const a=(u-.5)*2.4;return [-.13+.28*v,.7+.17*cos(a),.17*sin(a)]},0x8a3f3a,.2,{flip:true});
}
export function dollhouse(g){
 const c=0xa08a84,r=0x5a3a40;g.box(0,.42,-.19,.9,.84,.02,tint(c,.7));for(const x of [-.45,0,.45])g.box(x,.42,0,.022,.84,.4,c,.08);for(const y of [.01,.42,.84])g.box(0,y,0,.94,.024,.42,tint(c,1.1),.08);for(const s of [-1,1]){g.face([s*.52,.8,.24],[0,1.24,.24],[0,1.24,-.24],[s*.52,.8,-.24],r,.1,{to:[s,1,0]});g.face([s*.52,.8,.24],[0,1.24,.24],[0,1.24,-.24],[s*.52,.8,-.24],tint(r,.5),.1,{to:[-s,-1,0]})}g.face([-.5,.84,-.2],[.5,.84,-.2],[0,1.22,-.2],[0,1.22,-.2],tint(c,.7),.05,{to:[0,0,1]});g.box(.2,1.14,-.05,.08,.26,.08,tint(r,1.3));
 [[-.225,.02,0x5a6f74],[.225,.02,0x74605a],[-.225,.43,0x7a6470],[.225,.43,0x5f6e58]].forEach(([x,y,k],i)=>{g.box(x,y+.2,-.175,.42,.38,.004,k);g.box(x-.1,y+.05,-.06,.14,.09,.1,[0x8a5a44,0x6a7f7a][i%2],.1);g.box(x+.09,y+.08,-.08,.08,.15,.06,0x5b4230,.1);g.box(x,y+.24,-.17,.08,.1,.006,0x7fa0c8,1.2)});
}
export function toy(g,k,x,y,z,s=1){
 if(k==='ball'){g.ball(x,y+.09*s,z,.09*s,0x8f4a48,.3,12);g.rotate(x,y+.09*s,z,.5,0,.3,()=>g.ring(0,0,0,.09*s,.008*s,0xb0a070,.2,16))}
 if(k==='blocks')for(let i=0;i<6;i++)g.at(x+(i%3-1)*.09*s+(i>2?.04:0),y+.04*s+(i>2?.08*s:0),z+.02*sin(i*4),i*.7,()=>g.box(0,0,0,.075*s,.075*s,.075*s,[0x8f5a50,0x5f8080,0xa08c5a][i%3],.1));
 if(k==='bear'){const c=0x7a5c42;g.ball(x,y+.1*s,z,.08*s,c,0,8,.1*s,.07*s);g.ball(x,y+.23*s,z+.01,.062*s,c,0,8);g.ball(x,y+.215*s,z+.06*s,.026*s,tint(c,1.3),0,6);for(const q of [-1,1]){g.ball(x+q*.045*s,y+.285*s,z,.022*s,c,0,6);g.ball(x+q*.09*s,y+.13*s,z+.03*s,.028*s,c,0,6,.06*s);g.ball(x+q*.05*s,y+.03*s,z+.08*s,.032*s,c,0,6,.03*s,.06*s);g.ball(x+q*.022*s,y+.24*s,z+.062*s,.007*s,0x0c0c0c,.9,4)}}
 if(k==='books')for(let i=0;i<5;i++)g.box(x-.12+i*.055,y+.1+.02*(i%2),z,.045,.2+.04*(i%2),.15,[0x7a4a50,0x4a6a70,0x8a7a4a][i%3],.1);
 if(k==='boat'){g.sheet(8,2,(u,v)=>{const a=u*TAU;return [x+.15*s*cos(a)*(.7+.3*v),y+.02+.06*s*v,z+.045*s*sin(a)*(.6+.4*v)]},0x5f7a80,.1,{flip:true});g.rod([x,y+.04,z],[x,y+.34*s,z],.005,timber,0,4);for(const f of [0,1])g.face([x+.01,y+.1,z],[x+.13*s,y+.1,z],[x+.01,y+.32*s,z],[x+.01,y+.32*s,z],0xb0a890,.05,{to:[0,0,f?1:-1]})}
}
