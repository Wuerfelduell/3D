// Pieces for Ada Whitlock's studio and its dark room: the great bellows camera,
// the painted backdrop, prints on their lines, trays and an enlarger.
import * as T from 'three';
import {PI,TAU,tint,color} from './carve.js';
import {iron,brass} from './iron.js';
const {sin,cos,sqrt,abs,max,min}=Math;
export const mahogany=0x6e3a22;
const sepia=0xb3a688;
// One photograph, facing +z, its middle at 0. kind picks the motif, red dims it for the dark room.
export function print(g,w,h,kind=0,red=0){
 const a=red?0x9a5a52:sepia,b=red?0x3a1a1c:0x33474c,c=red?0x1c0c0e:0x141d20,F=(p,k,z)=>g.face(...p.map(([x,y])=>[x*w,y*h,z]),k,.25,{to:[0,0,1]});
 for(const s of [1,-1])g.face([-w/2,-h/2,0],[w/2,-h/2,0],[w/2,h/2,0],[-w/2,h/2,0],s>0?a:tint(a,.6),.3,{to:[0,0,s]});
 g.face([-w*.43,-h*.43,.002],[w*.43,-h*.43,.002],[w*.43,h*.43,.002],[-w*.43,h*.43,.002],b,.35,{to:[0,0,1],ao:[.8,.8,1.7,1.7]});
 const head=(x,y,r,k=a)=>g.sheet(8,1,(u,v)=>{const t=u*TAU,q=r*(.02+v);return [x*w+q*w*sin(t),y*h+q*w*1.2*cos(t),.005]},tint(k,.95),.25);
 if(kind%5===0){F([[-.26,-.43],[.26,-.43],[.13,.02],[-.13,.02]],c,.004);head(0,.13,.115);F([[-.16,.2],[.16,.2],[.16,.23],[-.16,.23]],c,.006);F([[-.1,.22],[.1,.22],[.1,.38],[-.1,.38]],c,.006)}
 else if(kind%5===1){for(const s of [-1,1]){F([[s*.18-.14,-.43],[s*.18+.14,-.43],[s*.18+.07,.0],[s*.18-.07,.0]],s<0?c:tint(a,.85),.004);head(s*.18,.09,.08)}}
 else if(kind%5===2){for(const [x,y,q] of [[-.3,.05,.12],[-.08,.2,.09],[.14,-.02,.13],[.33,.12,.08]])F([[x-q,-.43],[x+q,-.43],[x+q*.7,y],[x-q*.4,y+.06]],c,.004);F([[-.09,.2],[-.07,.2],[-.075,.36],[-.085,.36]],c,.004)}
 else if(kind%5===3){F([[-.43,-.43],[.43,-.43],[.43,-.2],[-.43,-.2]],c,.004);for(const x of [-.2,.2])F([[x-.012,-.2],[x+.012,-.2],[x+.012,.22],[x-.012,.22]],c,.005);head(.2,.26,.05);F([[-.06,-.3],[.06,-.3],[.03,.0],[-.03,.0]],c,.005);head(0,.04,.035)}
 else{for(let i=0;i<5;i++){const x=-.32+i*.16,y=-.05+.05*(i%2);F([[x-.07,-.43],[x+.07,-.43],[x+.05,y],[x-.05,y]],i%2?c:tint(c,2),.004+.0005*i);head(x,y+.06,.045)}}
}
// A line from a to b that sags, with prints clipped to it.
export function prints(g,a,b,sag,n,red=0,s=1){
 const at=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-sag*4*t*(1-t),a[2]+(b[2]-a[2])*t],turn=Math.atan2(-(b[2]-a[2]),b[0]-a[0]);let p=null;for(let i=0;i<=10;i++){const q=at(i/10);if(p)g.rod(p,q,.005,0x6a5a44,0,3);p=q}
 for(let i=0;i<n;i++){const q=at((i+.6+.25*g.r())/(n+.2)),w=(.2+.08*g.r())*s,h=w*(g.r()<.4?.74:1.3);g.rotate(q[0],q[1],q[2],(g.r()-.5)*.14,turn+(g.r()-.5)*.2,(g.r()-.5)*.1,()=>{g.at(0,-h/2-.012,.004,0,()=>print(g,w,h,Math.floor(g.r()*5),red));g.box(0,-.008,.004,.014,.055,.016,0x9a7a50)})}
}
// The great camera on its tripod. It looks along +z from a height of 1.5.
export function bellows(g){
 const c=mahogany;for(let i=0;i<3;i++){const a=i*TAU/3+PI,S=sin(a),C=cos(a);for(const s of [-1,1])g.rod([.09*S+s*.045*C,1.17,.09*C-s*.045*S],[.36*S+s*.02*C,.52,.36*C-s*.02*S],.017,0x8a5a32,.3,5);g.rod([.33*S,.6,.33*C],[.56*S,.0,.56*C],.02,0x8a5a32,.3,5,.011);g.ball(.36*S,.53,.36*C,.032,brass,.8,6)}
 g.post(0,1.14,0,.13,.05,brass,.8,14);g.box(0,1.215,.03,.34,.04,.98,c,-2);for(const s of [-1,1]){g.box(s*.15,1.245,.03,.02,.02,.96,brass,.8);g.rod([s*.18,1.2,.25],[s*.23,1.2,.25],.022,brass,.8,8)}
 // Back with the plate holder, bellows, front board, lens.
 g.box(0,1.56,-.33,.62,.64,.16,c,-2);g.box(0,1.56,-.42,.54,.56,.03,tint(c,.6),-2);for(const x of [-.29,.29])for(const y of [1.27,1.85])g.box(x,y,-.33,.06,.06,.175,brass,.8);
 g.rotate(0,1.56,-.25,PI/2,0,0,()=>{const rows=[];for(let i=0;i<=22;i++){const t=i/22,q=.385-.15*t;rows.push([.58*t,q*(i%2?1:.86),q*(i%2?1:.86),i%2?1:.45])}g.turn(0,0,0,rows,0x4e1f1f,.15,4,PI/4)});
 g.box(0,1.56,.36,.42,.46,.05,c,-2);for(const s of [-1,1])g.rod([s*.225,1.22,.36],[s*.225,1.84,.36],.014,brass,.8,6);
 g.rotate(0,1.58,.38,PI/2,0,0,()=>g.turn(0,0,0,[[0,.13],[.02,.13],[.03,.095],[.16,.095],[.165,.108],[.2,.108],[.205,.088],[.3,.088],[.305,.105],[.34,.112],[.345,.09],[.33,.085],[.3,.0]],brass,.9,18));g.rotate(0,1.58,.712,PI/2,0,0,()=>g.turn(0,0,0,[[0,.082],[.012,.05],[.018,0]],0x2f5a70,1,16));g.rod([.09,1.6,.46],[.16,1.6,.46],.012,brass,.8,5);
 // The dark cloth hangs over the back.
 for(const flip of [false,true])g.sheet(16,14,(u,v)=>{const t=v*2-1,a=t*1.9,l=abs(t),x=l<.42?t/.42*.335:Math.sign(t)*(.345+.05*sin(u*8+l*3)*(l-.42)),y=l<.42?1.895+.015*cos(a*2):1.895-(l-.42)*(1.05+.12*sin(u*11));return [x,y,-.1-.62*u-.05*(l>.42?l:0)]},0x30353e,.05,{flip,ao:(u,v)=>.75+.4*abs(sin(u*8+v*9))});
 g.sheet(12,8,(u,v)=>[(u-.5)*.72,1.9-1.0*v,-.7-.05*sin(v*3)-.03*sin(u*19)],0x30353e,.05,{ao:(u)=>.8+.4*sin(u*19)});
}
// Canvas with a painted garden: sky, a balustrade, a column. It rolls out over the floor.
export function backdrop(g,w,h){
 const sky=color(0x7f98a0),far=color(0x4c6a68),near=color(0x7a7460),q=sky.clone();
 g.sheet(28,24,(u,v)=>{const y=v<.12?.012:(v-.12)/.88*h,z=v<.12?(.12-v)*8:.02*sin(u*7);return [(u-.5)*w,y,z]},(u,v)=>{const y=(v-.12)/.88,c=.5+.5*sin(u*7+2.2*sin(v*8+u*3))*sin(v*11+u*4);q.copy(near);if(y>.3)q.copy(far).lerp(sky,min(1,max(0,(y-.42-.09*sin(u*9)-.05*sin(u*21))*9)));if(y>.55)q.lerp(color(0xc0b89c),c*.45);return q.clone().multiplyScalar(.6+.22*c)},.06);
 for(let i=0;i<11;i++){const x=(i/10-.5)*w*.94;g.sheet(4,6,(u,v)=>{const r=.05+.035*sin(v*PI*2.2);return [x+(u-.5)*2*r,.34+.42*v,.03]},0x9a937c,.06,{ao:u=>.6+.5*sin(PI*u)})}for(const y of [.3,.8])g.box(0,y,.03,w*.98,.07,.012,0xa79f86,.06);
 for(const [x,s] of [[-.36,1]]){g.sheet(8,6,(u,v)=>[x*w+(u-.5)*.36*(1-.12*v),.84+1.75*v,.035],0xb0a88e,.06,{ao:u=>.55+.55*abs(sin(u*4*PI))**.4});g.box(x*w,.86,.035,.48,.12,.012,0xb0a88e);g.box(x*w,2.62,.035,.46,.12,.012,0xb0a88e)}
 g.rod([-w/2-.15,h+.02,0],[w/2+.15,h+.02,0],.045,0x7a5a3a,.1,8);for(const s of [-1,1]){g.rod([s*(w/2+.1),0,-.06],[s*(w/2+.1),h+.05,-.06],.028,iron,.5,6);g.box(s*(w/2+.1),.03,-.02,.1,.05,.4,iron,.4)}
}
export function fern(g,x,y,z,s=1){
 g.turn(x,y,z,[[0,.11],[.04,.13],[.2,.17],[.23,.19],[.25,.18],[.23,0]].map(([a,b])=>[a*s,b*s]),0x8a5a44,.15,10);
 for(let i=0;i<19;i++){const a=i*2.4,l=(.42+.3*g.r())*s,up=(.3+.4*g.r())*s,at=t=>[x+l*t*sin(a),y+.24*s+up*sin(t*2.3)*1.1,z+l*t*cos(a)];
  for(let j=1;j<9;j++){const t=j/9,p=at(t),q=at(t+.12),k=.12*s*sin(PI*min(1,t*.86+.12));for(const d of [-1,1])for(const f of [-1,1])g.face(p,q,[p[0]+d*k*cos(a)+(q[0]-p[0])*1.3,p[1]-.02*s,p[2]-d*k*sin(a)+(q[2]-p[2])*1.3],[p[0]+d*k*.9*cos(a)+(q[0]-p[0])*.9,p[1]-.022*s,p[2]-d*k*.9*sin(a)+(q[2]-p[2])*.9],tint(0x47683e,.6+.5*g.r()),.15,{to:[0,f,0]})}}
}
// A developing tray with something in it.
export function tray(g,x,y,z,w,d,c,wet){g.box(x,y+.012,z,w,.02,d,c,.35);for(const s of [-1,1]){g.box(x+s*w/2,y+.045,z,.022,.09,d+.02,c,.35);g.box(x,y+.045,z+s*d/2,w+.02,.09,.022,c,.35)}g.box(x,y+.05,z,w-.02,.004,d-.02,wet,1)}
export function enlarger(g,x,y,z){
 g.box(x,y+.03,z,.56,.05,.5,mahogany,-2);g.rod([x,y+.05,z-.18],[x,y+1.15,z-.18],.022,brass,.8,7);g.box(x,y+.82,z-.09,.1,.09,.2,iron,.6);g.turn(x,y+.62,z+.04,[[0,.05],[.06,.06],[.08,.11],[.3,.15],[.32,.17],[.5,.17],[.62,.1],[.68,.045],[.76,.04]],0x2b3338,.6,14);g.turn(x,y+.53,z+.04,[[0,.045],[.09,.05]],brass,.85,12);g.box(x,y+.058,z+.02,.3,.006,.36,0xa89a86,.1);
}
// The red lamp of a dark room on its arm. It hangs at x, y and the wall is behind it.
export function safelight(g,x,y,z){
 g.line([[x,y+.5,z-.45],[x,y+.55,z-.2],[x,y+.45,z],[x,y+.22,z]],.018,iron,.6,6);g.turn(x,y-.02,z,[[0,.19],[.02,.2],[.12,.13],[.2,.05],[.26,.04],[.27,0]],0x3a2422,.5,16);g.turn(x,y-.03,z,[[0,.0],[.0,.17],[.06,.12]],0xff2a1c,1.9,14);g.ball(x,y-.02,z,.085,0xff5a3c,1.9,10);for(let i=0;i<4;i++){const a=i*TAU/4;g.line([[x+.18*sin(a),y,z+.18*cos(a)],[x+.13*sin(a),y-.1,z+.13*cos(a)],[x,y-.14,z]],.006,iron,.6,4)}
}
// Red light from the lamps, written into the colours: everything else goes under in it.
export function redden(g,lamps,dim=.62){
 const P=g.pos,N=g.norm,C=g.colors;for(let i=0,j=0;i<P.length;i+=3,j++){if(g.finish[j]>1.1)continue;let w=0;for(const [x,y,z,e] of lamps){const a=x-P[i],b=y-P[i+1],c=z-P[i+2],q=a*a+b*b+c*c;w+=e*max(0,.22+.78*(a*N[i]+b*N[i+1]+c*N[i+2])/sqrt(q+.05))/(1.1+q*.6)}
  w=w/(1+w*.22);const l=C[i]*.4+C[i+1]*.4+C[i+2]*.2;C[i]=C[i]*dim+l*w*1.9+C[i]*w*.5;C[i+1]=C[i+1]*dim+l*w*.1;C[i+2]=C[i+2]*dim*1.05+l*w*.09}
}
// The same red on the boards: a sheet that only colours the floor below it.
export function redFloor(root,x0,z0,x1,z1,x,z){
 const geo=new T.PlaneGeometry(x1-x0,z1-z0,18,18).rotateX(-PI/2).translate((x0+x1)/2,.006,(z0+z1)/2),p=geo.attributes.position,c=[];
 for(let i=0;i<p.count;i++){const w=1/(1+.045*((p.getX(i)-x)**2+(p.getZ(i)-z)**2));c.push(.55+2.6*w,.16+.5*w,.15+.42*w)}geo.setAttribute('color',new T.Float32BufferAttribute(c,3));geo.deleteAttribute('uv');
 const m=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,fog:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,blending:T.CustomBlending,blendSrc:T.DstColorFactor,blendDst:T.SrcColorFactor}));m.name='Red floor';m.renderOrder=1.5;m.layers.set(1);root.add(m);
}
