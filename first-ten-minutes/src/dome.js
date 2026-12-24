// Case 9: the dome in the night of the new moon. The round room of
// observatory.js, with the telescope turned up through the open slit at the
// star, a mirror as large as a cart wheel under its eyepiece, a circle of dried
// blood on the boards, twelve barrels and five stolen lights in glass bells.
import * as T from 'three';
import {PI,TAU,rnd,tint} from './carve.js';
import {Stone} from './crypt-craft.js';
import {iron,brass,gild,barrel} from './iron.js';
import {hoop,bronze} from './clock-craft.js';
import {buildObservatory,telescope} from './observatory.js';
import {createStar} from './starlight.js';
import {inStages} from './stages.js';
const {sin,cos,abs,max,min,exp,hypot,round}=Math;
const clamp=(v,a=0,b=1)=>max(a,min(b,v)),ease=k=>k*k*(3-2*k);
// The middle of the fight, the mirror, and where the star stands seen from there.
const MID=[11,11.9],GLASS=[11,1.7,5.6],STAR=[11,27.5,-46],MOUTH=[11,2.35,5.42];
// Five lights: what was taken in the cases 1 to 7, each with its own colour.
export const stolen=[[-2.15,0xffd27a],[-1.08,0xff9fb4],[0,0xf2c37a],[1.08,0xb79cff],[2.15,0x8ff0de]].map(([a,c])=>({at:[MID[0]+3.7*sin(a),3.05,MID[1]-3.7*cos(a)],c}));
const add=(name,g,{opacity=1,order=2,layer=true}={})=>{
 const o=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false}));
 o.name=name;o.renderOrder=order;if(layer)o.layers.set(1);return o;
};
// A small star of crossed blades that is bright from every side, black at its tips.
function spark(g,x,y,z,s,c,core=.16){
 const mid=tint(c,1),end=tint(c,0),n=[0,0,1];
 const tri=(a,b,d,ca,cb,cd)=>{const e=g.pos.length/3;for(const [p,q] of [[a,ca],[b,cb],[d,cd]])g.vertex(x+p[0]*s,y+p[1]*s,z+p[2]*s,...n,q,0);g.indices.push(e,e+1,e+2)};
 for(const [u,v,l] of [[[0,1,0],[1,0,0],1],[[0,1,0],[0,0,1],1],[[1,0,0],[0,1,0],.8],[[0,0,1],[0,1,0],.8],[[1,0,0],[0,0,1],.8],[[0,0,1],[1,0,0],.8]])for(const q of [-1,1]){const w=.055,tip=u.map(t=>t*l*q);tri(tip,v.map(t=>t*w),v.map(t=>-t*w),end,mid,mid)}
 for(const [u,v] of [[[1,0,0],[0,1,0]],[[0,0,1],[0,1,0]],[[1,0,0],[0,0,1]]])for(let i=0;i<8;i++){const p=a=>u.map((t,j)=>(t*cos(a)+v[j]*sin(a))*core*2.4);tri([0,0,0],p(i*TAU/8),p((i+1)*TAU/8),tint(c,.62),end,end)}
}
// Marks on the boards, painted with a broad brush: a line that runs dry.
const blood=0x4a1210;
function stroke(g,pts,w,{y=.007,dry=0,c=blood}={}){
 for(let i=1;i<pts.length;i++){const [a,b]=pts[i-1],[p,q]=pts[i],l=hypot(p-a,q-b)||1,nx=-(q-b)/l,nz=(p-a)/l,u=w*(.75+.5*g.r()),v=w*(.75+.5*g.r());if(g.r()<dry)continue;
  g.face([a-nx*u,y,b-nz*u],[p-nx*v,y,q-nz*v],[p+nx*v,y,q+nz*v],[a+nx*u,y,b+nz*u],tint(c,.6+g.r()*.8),.42,{to:[0,1,0]})}
}
const arcs=(x,z,r,a,b,n)=>Array.from({length:n+1},(_,i)=>{const t=a+(b-a)*i/n;return [x+r*sin(t),z-r*cos(t)]});
// Twelve signs of his own zodiac: lines between small stars.
const signs=[[[0,.9],[.3,.2],[.9,.1],[.4,-.3],[.5,-.9],[0,-.5],[-.5,-.9],[-.4,-.3],[-.9,.1],[-.3,.2],[0,.9]],[[-.7,.7],[0,-.1],[.7,.7],[0,-.1],[0,-.9]],[[-.8,-.5],[-.3,.5],[.3,-.5],[.8,.5]],[[-.6,-.8],[-.6,.6],[.6,.6],[.6,-.8]],[[-.8,0],[0,.8],[.8,0],[0,-.8],[-.8,0]],[[0,-.9],[0,.9],[-.5,.4]],[[-.7,-.7],[.7,.7],[.1,.7],[.7,.7],[.7,.1]],[[-.8,.3],[-.3,-.3],[.1,.4],[.8,-.4]]];
function circle(g){
 const [x,z]=MID;stroke(g,arcs(x,z,4.35,0,TAU,110),.055,{dry:.05});stroke(g,arcs(x,z,4.2,0,TAU,110),.016,{dry:.12});stroke(g,arcs(x,z,3.25,0,TAU,84),.035,{dry:.06});stroke(g,arcs(x,z,1.15,0,TAU,40),.045,{dry:.05});
 for(let i=0;i<12;i++){const a=(i+.5)*TAU/12,q=3.76,s=.27,X=x+q*sin(a),Z=z-q*cos(a),put=([u,v])=>[X+s*(u*cos(a)+v*sin(a)),Z+s*(u*sin(a)-v*cos(a))],p=signs[(i*5+i%3)%signs.length].map(put);stroke(g,p,.024);for(const [u,v] of p)g.at(u,.009,v,g.r()*3,()=>g.face([-.045,0,0],[0,0,.045],[.045,0,0],[0,0,-.045],tint(blood,1.2),.42,{to:[0,1,0]}));
  const b=i*TAU/12;stroke(g,[[x+3.27*sin(b),z-3.27*cos(b)],[x+3.75*sin(b),z-3.75*cos(b)],[x+4.2*sin(b),z-4.2*cos(b)]],.02,{dry:.1})}
 // The great star itself: four long rays and four short ones.
 for(let i=0;i<8;i++){const a=i*TAU/8,l=i%2?1.95:3.22,w=i%2?.11:.17,t=[x+l*sin(a),z-l*cos(a)];for(const s of [-1,1])stroke(g,[[x+1.15*sin(a+s*w*1.8),z-1.15*cos(a+s*w*1.8)],[(x+1.15*sin(a+s*w*1.8)+t[0])/2,(z-1.15*cos(a+s*w*1.8)+t[1])/2],t],.028,{dry:.04})}
 for(let i=0;i<70;i++){const a=g.r()*TAU,q=1+g.r()*4.2,s=.012+.05*g.r()**3;g.at(x+q*sin(a),.006+i*2e-5,z-q*cos(a),a,()=>g.face([-s,0,0],[0,0,s*1.3],[s,0,0],[0,0,-s*1.3],tint(blood,.7+g.r()*.6),.42,{to:[0,1,0]}))}
}
// Barrels around the wall, some still full to the brim. All of them outside the ring.
const barrels=[[16.35,15.35,1],[17.2,14.35,0],[15.5,16.35,0],[5.75,15.5,0],[4.85,14.5,1],[6.55,16.4,0],[3.95,11.5,1],[4.05,10.45,0],[17.95,10.5,0],[17.95,11.45,1],[8.35,3.95,0]];
function dress({trim,scope,west,east,floorThings,block,lamps,r}){
 // --- The telescope, tall on its pier, with the tail right over the mirror ---
 telescope(scope,4.05,[0,.8,-.6],{lift:1.05,tail:2.1});
 // --- The mirror's stand: two brass columns on lion's feet, a yoke between them ---
 {const g=trim,[x,y,z]=GLASS;for(const s of [-1,1]){g.turn(x+s*1.46,0,z,[[0,.24],[.05,.26],[.1,.15],[.16,.09],[.7,.065],[.76,.1],[.84,.1],[.9,.065],[1.5,.055],[1.58,.12],[1.82,.12],[1.88,.05],[2.0,.09],[2.12,.0]],bronze,.75,12,0,true);for(const f of [-1,1]){g.line([[x+s*1.46,.14,z],[x+s*1.46,.2,z+f*.2],[x+s*1.46,.05,z+f*.42]],.04,brass,.7,6);g.ball(x+s*1.46,.05,z+f*.44,.055,gild,.8,7)}g.rod([x+s*1.46,y,z],[x+s*1.2,y,z],.045,gild,.8,8)}
  g.rod([x-1.46,.33,z],[x+1.46,.33,z],.035,brass,.7,7);g.ball(x,.33,z,.08,gild,.8,9)}
 block(9.35,2.9,12.65,4.95,3);block(9.3,4.95,12.7,6.0,2.9,'mirror');
 // --- Barrels, one of them tipped over and empty ---
 for(const [x,z,full] of barrels){const g=x<11?west:east;barrel(g,x,0,z,.4);if(full){g.post(x,.93,z,.31,.025,0x4a0d0c,.92,16);for(let i=0;i<3;i++){const a=i*2.3+x;g.rod([x+.34*sin(a),.93,z+.34*cos(a)],[x+.4*sin(a),.93-.2-.3*r(),z+.4*cos(a)],.012,0x3a0d0c,.6,4)}}block(x-.36,z-.36,x+.36,z+.36,1)}
 east.rotate(13.9,.4,4.1,PI/2,.7,0,()=>barrel(east,0,-.46,0,.4));block(13.35,3.6,14.5,4.6,.85);
 {const g=floorThings,s=(x,z,q,n)=>{const e=g.pos.length/3;g.vertex(x,.005,z,0,1,0,tint(blood,.8),.85);for(let i=0;i<=n;i++){const a=i*TAU/n,w=q*(.75+.3*sin(a*3+x)+.15*sin(a*7));g.vertex(x+w*sin(a),.005,z+w*cos(a),0,1,0,tint(blood,.45),.85);if(i)g.indices.push(e,e+i,e+i+1)}};s(14.45,4.75,.62,20);s(15.5,15.75,.3,14);s(5.2,15.1,.35,14);circle(g)}
 // --- Chains with five glass bells in a half circle over the ring ---
 for(const {at:[x,y,z]} of stolen){const g=trim,d=hypot(x-11,z-11)/8.2,top=3.5+4.1*Math.sqrt(1-d*d)-.1;for(let q=y+.36,i=0;q<top;q+=.115,i++)g.rod([x-(i%2?.018:0),q,z-(i%2?0:.018)],[x+(i%2?.018:0),q+.1,z+(i%2?0:.018)],.011,0x4a4236,.6,4);
  g.turn(x,y-.27,z,[[0,.0],[0,.13],[.035,.15],[.06,.13],[.06,.0]],brass,.8,12);g.turn(x,y+.2,z,[[0,.1],[.03,.11],[.07,.05],[.15,.03],[.17,.0]],brass,.8,10);for(let i=0;i<4;i++){const a=(i+.5)*PI/2;g.line([[x+.13*sin(a),y-.22,z+.13*cos(a)],[x+.185*sin(a),y-.05,z+.185*cos(a)],[x+.16*sin(a),y+.13,z+.16*cos(a)],[x+.09*sin(a),y+.22,z+.09*cos(a)]],.007,gild,.8,4)}}
 // Small candles round the mirror, burnt low, and the light of the star itself.
 for(const [x,z,n] of [[9.0,5.75,5],[13.0,5.75,5],[8.7,6.1,3],[13.35,6.05,3]])west.cluster(x,.0,z,n,.13,{tall:.2});
 lamps.push([9.0,.45,5.8,1.3],[13.0,.45,5.8,1.3],[11,3.3,6.6,3.4,0xcfe0ff]);
}
// The five on their way home over the roofs, for the picture of the best ending:
// each leaves the slit of the dome on the hill and comes down in another part of the city.
export function lightsHome(from=[22,7.6,8]){
 const root=new T.Group(),heads=stolen.map(({c})=>{const g=new Stone(5);spark(g,0,0,0,.9,c,.13);const m=add('A light goes home',g.make(new T.MeshBasicMaterial(),null,false).geometry,{order:3});root.add(m);return m});
 const dots=new Stone(6),N=26;for(let i=0;i<5*N;i++)spark(dots,0,0,0,1,0xffffff,.3);
 const g=dots.make(new T.MeshBasicMaterial(),null,false).geometry,base=g.attributes.position.array.slice(),per=base.length/(5*N),trail=add('Trails of the lights',g,{order:3});trail.frustumCulled=false;root.add(trail);
 {const c=g.attributes.color;for(let i=0;i<5*N;i++){const q=tint(stolen[i/N|0].c,.8);for(let j=0;j<per/3;j++){const n=i*per/3+j;c.setXYZ(n,c.getX(n)*q.r,c.getY(n)*q.g,c.getZ(n)*q.b)}}}
 const ends=[[-30,16,-34],[4,34,-70],[-16,13,10],[-22,30,-60],[3,9,34]],tops=[3,2.4,2.2,3.4,1.6],at=(i,k)=>{const [x,y,z]=ends[i],e=k**1.25;return [from[0]+(x-from[0])*e,from[1]+(y-from[1])*e+4*tops[i]*k*(1-k),from[2]+(z-from[2])*e]};let k=0;
 const place=t=>{const p=g.attributes.position;for(let i=0;i<5;i++){const a=clamp(k*1.5-i*.125),v=at(i,a);heads[i].visible=a>.002&&a<1;heads[i].position.set(...v);heads[i].scale.setScalar(1+.12*sin(t*4+i));for(let j=0;j<N;j++){const b=a-j*.012-.01,o=at(i,max(0,b)),s=b>0&&a<1?.2*(1-j/N)*(.7+.3*sin(t*5+j*1.7+i)):0,n=(i*N+j)*per;for(let q=0;q<per;q+=3){p.array[n+q]=o[0]+base[n+q]*s;p.array[n+q+1]=o[1]+base[n+q+1]*s;p.array[n+q+2]=o[2]+base[n+q+2]*s}}}p.needsUpdate=true};
 root.visible=false;
 return {root,set(v){k=v;root.visible=v>.001;if(root.visible)place(0)},update(t){if(root.visible)place(t)}};
}
export const buildDome=inStages(function*(material){
 const w=buildObservatory(material,{dome:true,dress}),{root,lamps,parts}=w,r=rnd(1889),basic=o=>{o.layers.set(1);return o};
 // The sky lies behind the star, so it may not write its depth.
 {const old=parts.sky;old.material=new T.MeshBasicMaterial({vertexColors:true,depthWrite:false,fog:false});old.renderOrder=-5;const c=old.geometry.attributes.color;if(c)for(let i=0;i<c.count;i++)c.setXYZ(i,c.getX(i)*.85,c.getY(i)*.8,c.getZ(i)*.85)}
 const star=createStar({size:26,glow:1.1,close:.6});star.root.position.set(...STAR);root.add(star.root);
 yield;
 // --- The mirror: disc and ring turn together about the yoke ---
 const swing=new T.Group();swing.position.set(...GLASS);root.add(swing);swing.name='Mirror';
 const ring=new Stone(61),face=new Stone(63),image=new Stone(65);
 hoop(ring,1.0,1.17,.11,0xa37a3c,.75,48);hoop(ring,1.03,1.07,.15,gild,.85,48,{back:false});for(let i=0;i<24;i++){const a=i*TAU/24;ring.ball(1.115*sin(a),1.115*cos(a),.06,i%2?.018:.03,gild,.85,7)}
 ring.sheet(28,2,(u,v)=>{const a=-u*TAU,q=1.01*(1-v);return [q*sin(a),q*cos(a),-.05]},0x3b2f22,.4,{ao:()=>.8,flip:true});for(const b of [0,PI/3,2*PI/3])ring.rotate(0,0,-.07,0,0,b,()=>ring.box(0,0,0,2,.07,.05,bronze,.6));
 // Glass that has gone a little blind at the rim. It bulges, so that it finds light from everywhere.
 face.sheet(40,8,(u,v)=>{const a=u*TAU,q=1.01*(1-v)+.0001;return [q*sin(a),q*cos(a),.07*(1-q*q)+.012]},(u,v)=>tint(0x7f98b4,.5+.75*v),.97,{ao:()=>1,flip:true});
 for(const [g,name,shadow] of [[ring,'Ring of the mirror',true],[face,'Glass of the mirror',false]]){const o=g.make(material,swing,shadow);o.name=name}
 spark(image,0,0,.1,.86,0xfff2cc,.1);const inside=add('Star in the mirror',image.make(material,null,false).geometry,{order:3});inside.scale.z=.05;inside.position.z=.1;swing.add(inside);
 yield;
 // --- Splinters: the same disc in seventy pieces, each with a way to fly ---
 const pieces=[],pos=[],col=[];for(let j=0;j<4;j++)for(let i=0;i<9+j*3;i++){const n=9+j*3,q0=j/4,q1=(j+1)/4,a=(i+r()*.5)*TAU/n,b=(i+1+r()*.3)*TAU/n,P=(t,q)=>[q*sin(t),q*cos(t),.03],tri=[P(a,q0),P(b,q0+.08),P((a+b)/2,q1)],m=[0,1].map(k=>(tri[0][k]+tri[1][k]+tri[2][k])/3);pieces.push({tri,m,v:[m[0]*(1.2+r()*2.4)+(r()-.5),1.2+r()*3.2+m[1]*1.4,1.6+r()*4.6],s:[(r()-.5)*13,(r()-.5)*13]});for(let k=0;k<3;k++){pos.push(0,0,0);const c=tint([0x9fc4ff,0xdfeaff,0x5f86c8][(k+i)%3],k===j%3?1:.12+.3*r());col.push(c.r,c.g,c.b)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.boundingSphere=new T.Sphere(new T.Vector3(...GLASS),12);
 const bits=add('Splinters',g,{order:3});root.add(bits);
 const fling=k=>{const p=g.attributes.position,t=k*1.5;pieces.forEach(({tri,m,v,s},i)=>{const cs=cos(s[0]*t),sn=sin(s[0]*t),cc=cos(s[1]*t),ss=sin(s[1]*t);tri.forEach(([x,y],j)=>{let X=x-m[0],Y=y-m[1],Z=0;[X,Y]=[X*cs-Y*sn,X*sn+Y*cs];[X,Z]=[X*cc,X*ss];const fall=GLASS[1]+m[1]+v[1]*t-4.9*t*t;p.setXYZ(i*3+j,GLASS[0]+m[0]+v[0]*t+X,max(.012+.01*(i%5),fall)+(fall>.03?Y:Y*.05),GLASS[2]+v[2]*min(t,1.1)+Z)})});p.needsUpdate=true};fling(0);
 yield;
 // --- Light: the shaft through the slit, what drips from the eyepiece, its pool on the floor ---
 const beams=new Stone(33),A=[STAR[0]-11,STAR[1]-3,STAR[2]-MID[1]].map(v=>v/hypot(STAR[0]-11,STAR[1]-3,STAR[2]-MID[1]));
 for(const [o,wide,k,far] of [[0,1.5,.9,0],[-.95,.5,.55,1.2],[1.05,.6,.6,.7],[.15,2.7,.42,-.6]])beams.sheet(8,10,(u,v)=>{const z=MID[1]+far+1.2-(MID[1]+far+1.2-2.4)*v,l=(MID[1]+far+1.2-z)/-A[2];return [11+o*(1+.3*(1-v))+(u-.5)*wide*(1.5-.5*v),.02+A[1]*l,z]},(u,v)=>tint(0xb9ccf2,.085*k*sin(u*PI)**1.6*(.35+.65*v)*min(1,v*7+.05)*min(1,(1-v)*5)),0,{ao:()=>1});
 for(let i=0;i<190;i++){const v=r(),z=MID[1]+1-9.5*v,y=.3+(MID[1]+1.2-z)/-A[2]*A[1]*(.55+.6*r()),s=.004+.006*r()**2;if(y>6)continue;const x=11+(r()-.5)*2.4;beams.box(x,y,z,s,s,s,tint(0xc4d6ff,.4+.5*r()),0)}
 const shine=add('Light of the star',beams.make(material,null,false).geometry);root.add(shine);
 const drip=new Stone(35);{const [x,y,z]=MOUTH;for(const b of [0,PI/3,2*PI/3])drip.sheet(4,14,(u,v)=>{const q=(u-.5)*(.07+.05*sin(v*9)+.12*v*v);return [x+q*cos(b),y-v*(y-.03)*1,z+.05+.95*v**1.6+q*sin(b)]},(u,v)=>tint(0xeaf3ff,.75*sin(u*PI)**1.3*(.55+.45*sin(v*17+1))),0,{ao:()=>1});
  // The pool: rings of light on the boards with torn edges.
  for(let i=0;i<30;i++){const e=drip.pos.length/3,a=i*TAU/30,b=(i+1)*TAU/30,q=t=>.75+.13*sin(t*3+1)+.09*sin(t*5),p=(t,k)=>[x+k*q(t)*sin(t),.014,z+1.05+k*q(t)*cos(t)*.8];drip.vertex(x,.014,z+1.05,0,1,0,tint(0xdce9ff,.85),0);for(const [t,k,l] of [[a,.55,.5],[b,.55,.5],[a,1,.0],[b,1,.0]])drip.vertex(...p(t,k),0,1,0,tint(0xbdd4ff,l),0);drip.indices.push(e,e+1,e+2,e+1,e+3,e+4,e+1,e+4,e+2)}}
 const pool=add('Dripping light',drip.make(material,null,false).geometry);root.add(pool);
 yield;
 // --- Five lights. Each has the same number of corners, so n of them are the first n pieces ---
 const five=new Stone(37);for(const {at,c} of stolen)spark(five,...at,.36,c,.13);
 const bells=add('Five lights',five.make(material,null,false).geometry,{order:3}),one=bells.geometry.index.count/5;root.add(bells);
 const flying=new Stone(39);spark(flying,0,0,0,.6,0xffffff,.14);for(let i=1;i<14;i++)spark(flying,0,-i*.13,0,.16*(1-i/14),0xffffff,.2);
 const homeward=add('A light on its way home',flying.make(material,null,false).geometry,{order:3});homeward.visible=false;homeward.frustumCulled=false;root.add(homeward);
 const flights=[],up=new T.Vector3(0,1,0),dir=new T.Vector3(),way=(f,k,o)=>{const [x,y,z]=f.at,e=ease(k);return o.set(x+(11-x)*e+f.side*sin(k*PI)*1.1,y+(7.6-y)*e+.7*sin(k*PI),z+(-6-z)*k**2.1)},here=new T.Vector3(),then=new T.Vector3();
 let lit=5,k={star:.6,mirror:0,shatter:0,empty:0};
 const own=lamps.length;
 Object.assign(w,{
  mood:{fog:0x232c44,low:0x35486a,east:0x4a4a78,density:.013,air:[.85,.12,.1,.4],sun:0xdbe6ff,sunlight:4.4,hemi:[0x8494c8,0x51424a,1.25],env:.42,lamps:1.65,up:0,lamp:1.1,exposure:1.2,from:[-2.5,20,-25]},
  // How near the star is, 0 to 1. The shaft of light and the pool grow with it.
  star(v){k.star=v;star.set({size:15+25*v,close:v,glow:k.empty?0:.95+.25*v});shine.material.opacity=k.empty?0:.45+.75*v},
  pool(v){k.pool=v;pool.visible=v>.01;pool.material.opacity=v},
  // How many of the five stolen lights still burn in their bells. gone: they leave through the slit.
  lights(n,gone=false){n=clamp(round(n),0,5);if(gone)for(let i=lit-1;i>=n;i--)this.free(stolen[i].at,stolen[i].c);lit=n;bells.geometry.setDrawRange(0,n*one);bells.visible=n>0},
  // One light rises from a place and goes home.
  free(at,c=0xfff0c8){flights.push({at:[...at],c,t:0,side:(flights.length%2?1:-1)*(.4+.6*r())})},
  // 0: the mirror looks at whoever stands in the circle. 1: at the star.
  mirror(v){k.mirror=v;swing.rotation.x=-2.42*ease(clamp(v))},
  shatter(v){k.shatter=v;swing.children[1].visible=inside.visible=v<=0;bits.visible=v>0;if(v>0){fling(v);bits.material.opacity=1-.55*clamp(v*1.4-.4)}star.set({burst:v});shine.material.opacity=k.empty?0:(.45+.75*k.star)*(1-v)},
  // By day, when he has gone: no telescope, no mirror, no star.
  empty(v){k.empty=v?1:0;parts.old.visible=swing.visible=!v;this.star(k.star);if(v){this.pool(0);this.lights(0);star.set({glow:0})}}
 });
 basic(bells);w.star(.6);w.pool(1);w.lights(5);w.mirror(0);w.shatter(0);
 const before=w.update;
 w.update=(dt,t)=>{
  before(dt,t);star.update(t);
  shine.position.x=.03*sin(t*.31);inside.scale.setScalar(.92+.08*sin(t*2.1));inside.scale.z=.05;inside.material.opacity=(.5+.5*k.star)*(.85+.15*sin(t*3.3));
  if(pool.visible)pool.material.opacity=(k.pool??1)*(.82+.12*sin(t*2.7)+.06*sin(t*7.1));bells.material.opacity=.86+.14*sin(t*3.9);
  const f=flights[0];homeward.visible=!!f;
  if(f){f.t+=dt/1.5;const q=clamp(f.t);way(f,q,here);way(f,min(1,q+.03),then);dir.subVectors(then,here);if(dir.lengthSq()>1e-8)homeward.quaternion.setFromUnitVectors(up,dir.normalize());homeward.position.copy(here);homeward.material.color.set(f.c);homeward.material.opacity=min(1,q*9)*(1-.6*q);homeward.scale.setScalar(1.15-.5*q);if(f.t>=1)flights.shift()}
 };
 return w;
});
