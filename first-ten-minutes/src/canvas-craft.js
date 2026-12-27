// Painted pictures for the frames on the walls: sitters, hills, ships, the city, flowers.
// Every picture is a handful of flat, coloured shapes laid over each other, each a hair in
// front of the last, so that it needs no texture. Written into Stone builders, facing +z.
import {TAU,PI,color,rnd,tint} from './carve.js';
const {sin,cos,abs,max,min,exp}=Math;
const step=.0011,REST=.16;

// Paint on a canvas w x h, or on an oval one: whatever leaves the edge is cut off there.
class Canvas{
 constructor(g,w,h,oval,z){this.g=g;this.w=w/2;this.h=h/2;this.oval=oval;this.z=z;this.n=0}
 // Places run from -1 to 1 both ways.
 hold(x,y){if(this.oval){const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}}else{x=max(-1,min(1,x));y=max(-1,min(1,y))}return [x*this.w,y*this.h]}
 // The ground of the picture: c(x, y) gives its colour.
 ground(c,nu=6,nv=8){
  const g=this.g,b=g.pos.length/3;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){let x=i/nu*2-1,y=j/nv*2-1;if(this.oval){const k=max(abs(x),abs(y)),l=Math.hypot(x,y)||1;x*=k/l;y*=k/l}g.vertex(x*this.w,y*this.h,this.z,0,0,1,color(c(x,y)),REST,x,y,1);if(i&&j){const p=b+j*(nu+1)+i;g.indices.push(p-nu-2,p-nu-1,p,p-nu-2,p,p-1)}}
  this.n=1;
 }
 // One closed shape round its first point. shade(x, y) makes it lighter or darker.
 shape(points,c,shade=()=>1){const g=this.g,b=g.pos.length/3,z=this.z+step*this.n++,q=color(c);let turn=0;const p=points.map(([x,y])=>this.hold(x,y));p.forEach(([x,y],i)=>{const [X,Y]=p[(i+1)%p.length];turn+=x*Y-X*y});if(turn<0){p.reverse();points=[...points].reverse()}
  p.forEach(([x,y],i)=>g.vertex(x,y,z,0,0,1,q,REST,x,y,shade(...points[i])));for(let i=2;i<p.length;i++)g.indices.push(b,b+i-1,b+i)}
 // Round shapes keep their form whatever the canvas measures: a and b in half widths.
 spot(x,y,a,b,c,{n=12,shade,from=0,to=TAU,lean=0}={}){const k=this.w/this.h,l=[];if(to-from<TAU-.01)l.push([x,y]);for(let i=0;i<(to-from<TAU-.01?n+1:n);i++){const t=from+(to-from)*i/n,u=a*sin(t),v=b*cos(t);l.push([x+u*cos(lean)-v*sin(lean),y+(u*sin(lean)+v*cos(lean))*k])}this.shape(l,c,shade)}
 // Everything below a line of hills or roofs.
 below(line,c,shade,n=14,to=-1){const top=[];for(let i=0;i<=n;i++){const x=i/n*2-1;top.push([x,line(x)])}for(let i=0;i<n;i++)this.strip(top[i],top[i+1],to,c,shade,i>0);this.n++}
 strip(a,b,to,c,shade=()=>1){const g=this.g,e=g.pos.length/3,z=this.z+step*this.n,q=color(c),low=(x,y)=>this.oval?max(to,-Math.sqrt(max(0,1-x*x))):to;for(const [x,y] of [[a[0],low(...a)],[b[0],low(...b)],b,a]){const [X,Y]=this.hold(x,y);g.vertex(X,Y,z,0,0,1,q,REST,X,Y,shade(x,y))}g.indices.push(e,e+1,e+2,e,e+2,e+3)}
}
const skies=[[0x5c7386,0xc69a63],[0x3a4a5e,0x8f8a78],[0x6b5f5a,0xd0935a],[0x44626a,0xb9b08a]];
const sky=(q,[a,b],line=-.1)=>q.ground((x,y)=>tint(a,.8+.16*sin(x*3+y*5+2*sin(x*2.3))).lerp(tint(b,1),max(0,min(1,1.05-abs(y-line)*1.1))),7,8);
function tree(q,x,y,s,c,r){for(let i=0;i<4;i++)q.spot(x+s*(r()-.5)*.8,y+s*(.8+.5*i*.5+r()*.3),s*(.62-.09*i),s*(.5-.06*i),tint(c,.75+.16*i),{n:8});q.shape([[x-s*.07,y-s*.1],[x+s*.07,y-s*.1],[x+s*.05,y+s],[x-s*.05,y+s]],tint(c,.45))}
function hills(q,r,pick){
 const s=skies[pick%4],a=r()*6;sky(q,s,-.05);q.spot(.45-r()*.9,.32,.13,.13,tint(s[1],1.35),{n:12});
 q.below(x=>.02+.12*sin(x*2.6+a)+.05*sin(x*6+a),tint(s[0],1.02),(x,y)=>.8+.3*y);q.below(x=>-.16+.1*sin(x*2.1+a*2)+.03*sin(x*9),0x55694f,(x,y)=>.85+.4*(y+.4));
 // A river that comes towards us, and the last light on it.
 q.shape([[.1,-.24],[.17,-.24],[.3,-.5],[.02,-.72],[.35,-1],[-.5,-1],[-.32,-.7],[.06,-.47]],tint(s[1],.95),(x,y)=>1.15+.5*y);
 q.below(x=>-.62+.24*x*x*(x>0?1.2:.7)+.03*sin(x*11),0x36442f,(x,y)=>.75+.5*(y+1));tree(q,-.68,-.5,.42,0x4d5c34,r);tree(q,.74,-.42,.3,0x5d6338,r);
 if(pick%2){q.shape([[.3,-.3],[.52,-.3],[.52,-.14],[.3,-.14]],0x8a7a66);q.shape([[.27,-.14],[.55,-.14],[.41,.0]],0x5a3a30);q.shape([[.38,-.27],[.43,-.27],[.43,-.2],[.38,-.2]],0xf0b45c)}
}
function ship(q,r,pick){
 const s=skies[(pick+1)%4];sky(q,s,-.2);q.spot(-.5,.5,.15,.15,0xd8d2b4,{n:12});for(let i=0;i<4;i++)q.spot(-.7+i*.5,.55-.16*(i%2),.34,.05,tint(s[1],.75),{n:9});
 q.below(x=>-.3,0x35525c,(x,y)=>1.15+.55*y);const x=.08,y=-.3;
 for(const [m,h,w] of [[-.28,.72,.2],[.0,.95,.25],[.27,.66,.18]]){q.shape([[x+m-.012,y],[x+m+.012,y],[x+m+.008,y+h+.1],[x+m-.008,y+h+.1]],0x2a201a);for(let i=0;i<3;i++){const a=y+h*(.26+.27*i),b=a+h*.23,k=w*(1-.2*i);q.shape([[x+m-k,a],[x+m+k,a],[x+m+k*.85,b],[x+m-k*.85,b]],0xc7b48c,(X)=>1.05-.45*max(0,(X-x-m)/k))}}
 q.shape([[x-.52,y+.13],[x-.42,y-.14],[x+.36,y-.14],[x+.52,y+.17],[x+.4,y+.08],[x-.4,y+.06]],0x3f2a20);q.shape([[x-.45,y+.02],[x+.43,y+.03],[x+.44,y+.06],[x-.46,y+.05]],0xb08a4c);
 for(let i=0;i<9;i++){const Y=-.46-.055*i,X=(r()-.5)*1.4;q.shape([[X-.2,Y],[X+.2,Y],[X+.1,Y+.022]],i%3?0x5c7f86:0xb9b79a)}
}
// The city with the great dome, as it stands behind every street here.
function skylinePicture(q,r,pick){
 const s=skies[(pick+2)%4];sky(q,s,-.2);const row=(base,c,n,lit)=>{for(let i=0;i<n;i++){const x=-1+2*i/n,w=2/n,h=base+.2*r();q.shape([[x,-1],[x+w,-1],[x+w,h],[x,h]],c);if(r()<.55)q.shape([[x-.01,h],[x+w+.01,h],[x+w/2,h+.1+.1*r()]],tint(c,.85));if(r()<.4)q.shape([[x+w*.6,h],[x+w*.75,h],[x+w*.75,h+.22],[x+w*.6,h+.22]],c);if(r()<lit)q.shape([[x+w*.3,h-.18],[x+w*.55,h-.18],[x+w*.55,h-.08],[x+w*.3,h-.08]],0xf2b45e)}};
 row(-.2,tint(s[0],.75),9,0);const c=tint(s[0],.6);q.shape([[-.3,-.3],[.22,-.3],[.22,.05],[-.3,.05]],c);q.spot(-.04,.05,.23,.27,c,{from:-PI/2,to:PI/2,n:10});q.shape([[-.07,.38],[-.01,.38],[-.04,.68]],c);row(-.5,0x2b3a46,8,.6);row(-.78,0x1c262e,6,.5);
}
function flowers(q,r,pick){
 const back=[0x3d3128,0x2f3c3a,0x40323a][pick%3];q.ground((x,y)=>tint(back,1.1-.35*Math.hypot(x+.4,y-.4)),5,6);q.below(()=>-.52,0x6a4a34,(x,y)=>1.05+.4*y,4);q.shape([[.2,-.52],[.9,-.52],[.7,-.86],[.1,-.9]],0xb9ad92,(x,y)=>1-.25*x);
 q.spot(.1,-.36,.2,.28,[0x4f7480,0x8a5a48,0x6d7a5a][pick%3],{shade:x=>1.2-1.6*max(0,x-.05)});q.shape([[.02,-.05],[.18,-.05],[.22,.03],[-.02,.03]],[0x5f8894,0x9a6a54,0x7f8c6a][pick%3]);
 for(let i=0;i<9;i++){const a=i*2.4,l=.17+.13*(i%3);q.spot(.1+l*1.2*sin(a),.36+l*cos(a),.1,.035,0x3f5638,{n:6,lean:a})}for(let i=0;i<11;i++){const a=i*2.4,l=.05+.034*i,x=.1+l*1.25*sin(a),y=.36+l*cos(a),c=[0xb8493e,0xd8c09a,0xc98a4a,0x8a5a78][(i+pick)%4],s=.13-.004*i;q.spot(x,y,s,s,tint(c,.7),{n:8});q.spot(x-.02,y+.02,s*.66,s*.66,c,{n:7});q.spot(x-.025,y+.03,s*.26,s*.26,tint(c,1.35),{n:5})}
 for(const [x,y,c] of [[-.42,-.52,0xb8683a],[-.6,-.58,0x8f9a4a],[-.5,-.66,0xb04a38]]){q.spot(x,y,.11,.11,tint(c,.75),{n:10});q.spot(x-.02,y+.02,.075,.075,c,{n:8});q.spot(x-.045,y+.05,.022,.022,0xe8dcb8,{n:5})}
}
// A sitter: light from the left, half of the face in shadow. pick changes age, hair and dress.
function sitter(q,r,pick){
 const back=[0x4a3a2c,0x33433f,0x3f3440,0x4b3330][pick%4],lady=pick%2===1,hair=[0x3a2a20,0x8a8478,0x6a4326,0x1f1c1e,0xa58a5c][pick%5],skin=[0xc79a78,0xd1a987,0xb98b6c][pick%3],coat=[0x2a3340,0x6e3238,0x33402f,0x5a4a68,0x3a2c26][pick%5],o=q.oval?.82:1,k=q.w/q.h,Y=y=>y*o;
 q.ground((x,y)=>tint(back,1.25-.5*Math.hypot(x+.45,y-.35)),6,7);const s=.95,ny=-.1;
 if(lady)q.spot(0,Y(.12),.4*s,.52*s,tint(hair,.72),{n:14});
 // Shoulders, then the dress or the coat with its collar.
 q.shape([[0,Y(ny-.1)],[-.24,Y(ny-.18)],[-.62,Y(-.42)],[-.8,Y(-.8)],[-.86,-1],[.86,-1],[.8,Y(-.8)],[.62,Y(-.42)],[.24,Y(ny-.18)]],coat,x=>1.25-.7*max(0,x+.1));
 if(lady){q.shape([[-.34,Y(-.36)],[0,Y(-.66)],[.34,Y(-.36)],[.16,Y(ny-.1)],[-.16,Y(ny-.1)]],skin,x=>1-.6*max(0,x));for(let i=0;i<7;i++){const u=i/6*2-1;q.spot(u*.21,Y(-.32-.1*(1-u*u)),.028,.028,0xd8ccb0,{n:6})}for(const e of [-1,1])q.shape([[e*.34,Y(-.36)],[0,Y(-.66)],[0,Y(-.74)],[e*.42,Y(-.38)]],0xc9bfa4,x=>1-.4*max(0,x))}
 else{q.shape([[-.2,Y(ny-.14)],[.2,Y(ny-.14)],[.1,-.92],[-.1,-.92]],0xcfc8b4,x=>1-.8*max(0,x));q.shape([[-.05,Y(-.36)],[.05,Y(-.36)],[.07,-.9],[-.07,-.9]],tint(coat,.6));for(const e of [-1,1])q.shape([[e*.2,Y(ny-.12)],[e*.34,Y(-.36)],[e*.1,-.95],[e*.05,-.9]],tint(coat,e<0?1.45:.75))}
 q.shape([[-.13,Y(ny-.26)],[.13,Y(ny-.26)],[.13,Y(.05)],[-.13,Y(.05)]],tint(skin,.72),x=>1-.9*max(0,x));
 const fy=Y(.2),a=.25*s,b=.33*s,f=(x,y)=>[x*a,fy+y*b*k];
 q.spot(0,fy,a,b,skin,{n:18});q.shape([f(.12,1),f(.55,.84),f(.92,.4),f(1,-.05),f(.8,-.6),f(.4,-.94),f(.1,-1),f(.3,-.5),f(.2,-.05),f(.38,.4)],tint(skin,.66));
 for(const e of [-1,1]){q.shape([f(e*.18-.0,.24),f(e*.62,.2),f(e*.58,.3),f(e*.22,.33)],tint(hair,.8));q.spot(e*.38*a,fy+.08*b*k,.043*s,.021*s,e<0?0xcfc4b0:0x9a8c7c,{n:8});q.spot(e*.38*a,fy+.08*b*k,.019*s,.021*s,0x1c1512,{n:6})}
 q.shape([f(-.05,.12),f(.1,.12),f(.16,-.24),f(-.13,-.26)],tint(skin,.84));q.shape([f(-.13,-.26),f(.16,-.24),f(.05,-.32)],tint(skin,.5));q.shape([f(-.28,-.5),f(0,-.45),f(.28,-.5),f(0,-.6)],lady?0x9a4a40:0x7a4538);q.spot(-.5*a,fy-.18*b*k,.05*s,.04*s,tint(skin,1.12),{n:7});
 if(!lady&&pick%3){q.shape([f(-.36,-.4),f(0,-.3),f(.36,-.4),f(.24,-.48),f(0,-.42),f(-.24,-.48)],hair);if(pick%4===2)q.shape([f(-.9,-.2),f(-.6,-.55),f(0,-.64),f(.6,-.55),f(.9,-.2),f(.72,-.95),f(0,-1.35),f(-.72,-.95)],hair,x=>1.15-.9*max(0,x))}
 // Hair over the forehead, parted, with a little light on it.
 q.shape([f(-.1,.72),f(-.75,.42),f(-1.0,.1),f(-1.14,.5),f(-.9,1),f(-.3,1.28),f(.35,1.27),f(.95,.98),f(1.15,.45),f(1.0,.1),f(.72,.5)],hair,(x)=>1.25-.9*max(0,x+.05));if(lady)q.spot(.02,fy+1.3*b*k,.12,.1,hair,{n:10});q.shape([f(-.72,.9),f(-.3,1.16),f(-.1,1.12),f(-.55,.8)],tint(hair,1.6));
}
const kinds={sitter,hills,ship,city:skylinePicture,flowers},plain=['hills','sitter','ship','city','flowers','sitter'];
// A finished picture w x h in the middle of the present place. Without a kind the seed chooses.
export function picture(g,w,h,{kind,seed=1,oval=false,z=.012}={}){
 const s=abs(Math.round(seed)),r=rnd(s*131+17),k=kinds[kind]?kind:oval||h>w*1.25?'sitter':plain[s%plain.length],q=new Canvas(g,w,h,oval,z);kinds[k](q,r,s);
}
