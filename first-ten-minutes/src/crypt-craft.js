// Stonework, wax, bones and copper for the crypt under St. Ebba. Everything is
// written into the buffers of one builder, which can also bake lamplight into
// its colours: the vaults are lit from below, where the plan view of the
// lightfield does not reach.
import * as T from 'three';
import {Carve,PI,TAU,rnd,clamp,color,tint} from './carve.js';
import {painted} from './tongue.js';
const {sin,cos,sqrt,abs,min,max,hypot}=Math;
export const stone=0x64808a,deep=0x5a7678,pale=0x8aa1a6,mossy=0x5a653c,wax=0xe4cf9e,bone=0xb3a884,copper=0x8a6450,verdigris=0x4f7a70,oldwood=0x5b4130,iron=0x232c31,brass=0xb98646;
// Texture metres for one metre of wall. The courses of the shared map are 18 cm high.
export const COURSE=.95,ROW=1/(16*.345*COURSE);
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
// The corners of one stone of that map, so that every big stone has its own worn
// face. These are the stones that are whole and neither very blue nor very red.
const whole=[3,5,9,13,17,18,24,30,33,34,38,39,40,41,43,44,45,49,50,52,55,56,59,60,64,65,67,72,76,78,79,80,82,89,92,93,94],even=[17,18,50,79,80,76];
const place=n=>{const q=floor(n/6),c=n%6+q%2*.5;return [(c+.1)/6/.345,(c+.9)/6/.345,(q+.15)/16/.345,(q+.85)/16/.345]};
const cell=r=>{const [a,b,lo,hi]=place(whole[floor(r()*whole.length)]);return [[a,lo],[b,lo],[b,hi],[a,hi]]};
const unit=a=>{const l=hypot(...a)||1;return [a[0]/l,a[1]/l,a[2]/l]},along=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
export class Stone extends Carve{
 constructor(seed=1){super();this.r=rnd(seed);this.flames=[]}
 world(x,y,z){return new T.Vector3(x,y,z).applyMatrix4(this.m).toArray()}
 // Texture places of one whole stone, for sheets.
 stoneAt(){const [a,b,lo,hi]=place(whole[floor(this.r()*whole.length)]);return (u,v)=>[a+(b-a)*u,lo+(hi-lo)*v]}
 // One flat face. 'to' says which side is seen, 'uv' the corner of a course map in metres.
 face(a,b,c,d,col,k=.04,{to,uv,ao=[1,1,1,1]}={}){
  let n=unit(cross(sub(b,a),sub(d,a)));
  if(to&&dot(n,to)<0){[b,d]=[d,b];ao=[ao[0],ao[3],ao[2],ao[1]];if(uv)uv=[uv[0],uv[3],uv[2],uv[1]];n=n.map(v=>-v)}
  const w=hypot(...sub(b,a)),h=hypot(...sub(d,a)),i=this.pos.length/3,cc=color(col);uv||=[[0,0],[w,0],[w,h],[0,h]];
  [a,b,c,d].forEach((p,j)=>this.vertex(...p,...n,cc,k,uv[j][0],uv[j][1],ao[j]));
  this.indices.push(i,i+1,i+2,i,i+2,i+3);
 }
 // A curved sheet, at(u, v) in 0..1. Seen from the side that du x dv points to, or the other with flip.
 sheet(nu,nv,at,col,k=.04,{uv=(u,v,p)=>[p[0],p[1]],ao=()=>1,flip=false}={}){
  const base=this.pos.length/3,e=.004,shade=typeof col==='function'?col:null,cc=color(shade?0:col);
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
   const u=i/nu,v=j/nv,p=at(u,v),q=clamp(u,.012,.988),w=clamp(v,.012,.988);
   let n=unit(cross(sub(at(q+e,w),at(q-e,w)),sub(at(q,w+e),at(q,w-e))));if(flip)n=n.map(v=>-v);
   this.vertex(...p,...n,shade?color(shade(u,v,p)):cc,k,...uv(u,v,p),ao(u,v,p));
   if(i&&j){const c=base+j*(nu+1)+i,b=c-1,d=c-nu-1,a=d-1;flip?this.indices.push(a,c,d,a,b,c):this.indices.push(a,d,c,a,c,b)}
  }
 }
 // A wall facing +z from the floor to top(x), with a round-headed opening {x, w, y}.
 wall(x0,x1,top,col,{hole,seed=0,base=0,k=-1}={}){
  const uv=(u,v,p)=>[(p[0]+seed*1.37)*COURSE,p[1]*COURSE],ao=(u,v,p)=>.62+.38*min(1,p[1]*.8);
  const part=(a,b,low,n)=>this.sheet(n,4,(u,v)=>{const x=a+(b-a)*u,y=low(x);return [x,y+(max(y,top(x))-y)*v,0]},col,k,{uv,ao});
  if(!hole)return part(x0,x1,()=>base,max(4,Math.round((x1-x0)*2)));
  const {x,w,y}=hole;
  part(x0,x-w,()=>base,max(3,Math.round((x-w-x0)*2.2)));part(x+w,x1,()=>base,max(3,Math.round((x1-x-w)*2.2)));part(x-w,x+w,v=>y+sqrt(max(0,w*w-(v-x)**2)),14);
 }
 // The inside of a niche behind such an opening: cheeks, round head and back.
 recess(x,w,y,d,col,{base=0,seed=0,back=true,dark=.34}={}){
  const len=PI*w,all=2*(y-base)+len,at=(u,v)=>{const s=u*all,a=s-(y-base);
   if(a<0)return [x+w,base+s,-d*v];if(a>len)return [x-w,y-(a-len),-d*v];return [x+w*cos(a/w),y+w*sin(a/w),-d*v]};
  this.sheet(20,2,(u,v)=>at(u,v),col,-1,{uv:(u,v)=>[(v*d+seed)*COURSE,u*all*COURSE],ao:(u,v)=>.95-(1-dark-.05)*v,flip:false});
  if(back)this.face([x-w-.2,base-.1,-d-.01],[x+w+.2,base-.1,-d-.01],[x+w+.2,y+w+.2,-d-.01],[x-w-.2,y+w+.2,-d-.01],col,.04,{ao:[dark,dark,dark,dark]});
  if(back)this.sheet(12,3,(u,v)=>{const X=x-w+2*w*u;return [X,base+(y+sqrt(max(0,w*w-(X-x)**2))-base)*v,-d]},col,-1,{uv:(u,v,p)=>[(p[0]+seed)*COURSE,p[1]*COURSE],ao:()=>dark});
 }
 // Wedge stones of an arch in the xy plane, each a little out of line, so the light finds edges.
 arch(x,y,z,rx,ry,h,d,n,col,{from=0,to=PI,back=false,key=0,rough=.022,k=.05,soffit=true,outer=true,seed=0}={}){
  const r=rnd(Math.round(x*61+y*37+z*113+n+seed*977)+300);
  const p=(a,q,zz)=>{const nx=cos(a)/rx,ny=sin(a)/ry,l=hypot(nx,ny);return [x+rx*cos(a)+q*nx/l,y+ry*sin(a)+q*ny/l,zz]};
  for(let i=0;i<n;i++){
   const mid=key&&i===(n-1)/2,a=from+(to-from)*i/n,b=from+(to-from)*(i+1)/n,c=tint(col,.86+r()*.5),up=mid?key:0;
   const map=h>.2,lo=-r()*rough-up*.5,hi=h-r()*rough+up,f=z+d/2+r()*rough+up*.5,g=z-d/2-(back?r()*rough+up*.5:0),s=.985-.012*r();
   const A=a+(b-a)*(1-s),B=b-(b-a)*(1-s);
   this.face(p(A,lo,f),p(A,hi,f),p(B,hi,f),p(B,lo,f),c,map?-1:k,{ao:[.86,1,1,.86],uv:map&&cell(r)});
   if(back)this.face(p(B,lo,g),p(B,hi,g),p(A,hi,g),p(A,lo,g),c,map?-1:k,{ao:[.86,1,1,.86],uv:map&&cell(r)});
   if(soffit)this.face(p(A,lo,g),p(A,lo,f),p(B,lo,f),p(B,lo,g),c,map?-1:k,{ao:[.7,.95,.95,.7],uv:map&&cell(r)});
   if(outer)this.face(p(A,hi,f),p(A,hi,g),p(B,hi,g),p(B,hi,f),c,k,{ao:[1,.6,.6,1]});
   this.face(p(A,lo,g),p(A,hi,g),p(A,hi,f),p(A,lo,f),c,k,{ao:[.45,.45,.8,.8]});
   this.face(p(B,lo,f),p(B,hi,f),p(B,hi,g),p(B,lo,g),c,k,{ao:[.8,.8,.45,.45]});
  }
 }
 // Long and short stones down the sides of an opening.
 jambs(x,w,y,base,col,h=.3,proud=.045){
  const n=max(2,Math.round((y-base)/.31)),q=(y-base)/n;
  for(const s of [-1,1])for(let i=0;i<n;i++){const l=h+((i+(s>0?1:0))%2?.02:-.07)+this.r()*.03,out=proud+this.r()*.02;
   this.block(x+s*(w+l/2-.012-this.r()*.012),base+(i+.5)*q,out/2-.09,l,q-.014,out+.18,tint(col,.74+this.r()*.42))}
 }
 // A squared stone with a worn, bevelled face towards +z. The back is not drawn.
 block(x,y,z,w,h,d,col,k=.05,e=.014){
  const X=w/2,Y=h/2,Z=d/2,f=[[-X+e,-Y+e,Z],[X-e,-Y+e,Z],[X-e,Y-e,Z],[-X+e,Y-e,Z]],m=[[-X,-Y,Z-e],[X,-Y,Z-e],[X,Y,Z-e],[-X,Y,Z-e]],b=[[-X,-Y,-Z],[X,-Y,-Z],[X,Y,-Z],[-X,Y,-Z]];
  const put=a=>a.map(([p,q,r])=>[p+x,q+y,r+z]);const [F,M,B]=[put(f),put(m),put(b)];
  const map=k===.05&&h>.13;this.face(F[0],F[1],F[2],F[3],map?tint(col,1.12):col,map?-1:k,{ao:[.9,.9,1,1],uv:map?cell(this.r):undefined});
  for(let i=0;i<4;i++){const j=(i+1)%4;this.face(M[i],M[j],F[j],F[i],col,k,{ao:i===2?[1.08,1.08,1.05,1.05]:i?[.9,.9,.95,.95]:[.6,.6,.7,.7]});this.face(B[i],B[j],M[j],M[i],col,k,{ao:i===2?[.7,.7,1,1]:[.5,.5,.8,.8]})}
 }
 // A stone that has worked a little out of its course: only its face and edges.
 chip(x,y,z,w,h,d,col){
  const X=w/2,Y=h/2,j=()=>(this.r()-.5)*.02,f=[[x-X+j(),y-Y+j(),z+d+j()],[x+X+j(),y-Y+j(),z+d+j()],[x+X+j(),y+Y+j(),z+d+j()],[x-X+j(),y+Y+j(),z+d+j()]],b=f.map(([p,q])=>[p,q,z]);
  this.face(...f,col,-1,{uv:cell(this.r)});for(let i=0;i<4;i++){const j=(i+1)%4;this.face(b[i],b[j],f[j],f[i],col,.05,{ao:i===2?[.8,.8,1.1,1.1]:[.4,.4,.8,.8]})}
 }
 // Groin vault over a rectangle: two half-ellipse tunnels that cross.
 vault(cx,cz,a,b,y,rise,col,nu=14){
  const H=t=>y+rise*sqrt(max(0,1-t*t)),T_=u=>sin((u-.5)*PI);
  for(const s of [-1,1]){
   const ao=(u,v,p)=>.74+.26*min(1,(p[1]-y)/1.2);
   this.sheet(nu,3,(u,v)=>{const t=T_(u);return [cx+s*a*(abs(t)+(1-abs(t))*v),H(t),cz+b*t]},col,-1,{flip:s>0,ao,uv:(u,v,p)=>[p[0]*COURSE,u*PI*(rise+b)/2*COURSE]});
   this.sheet(nu+6,2,(u,v)=>{const t=T_(u);return [cx+a*t,H(t),cz+s*b*(abs(t)+(1-abs(t))*v)]},col,-1,{flip:s<0,ao,uv:(u,v,p)=>[p[2]*COURSE,u*PI*(rise+a)/2*COURSE]});
  }
 }
 // A rib with a blunt keel along a line of points, hollow side down.
 rib(pts,w,d,col){
  const n=pts.length,cuts=pts.map((p,i)=>{
   const t=unit(sub(pts[min(n-1,i+1)],pts[max(0,i-1)])),q=t[1],down=unit([q*t[0],q*q-1,q*t[2]]),side=cross(t,down);
   return [[-.5,-.02],[-.3,d],[.3,d],[.5,-.02]].map(([u,v])=>p.map((c,j)=>c+side[j]*u*w+down[j]*v)).concat([down,side]);
  });
  for(let i=1;i<n;i++){const A=cuts[i-1],B=cuts[i],c=tint(col,.95+this.r()*.35);
   for(let j=0;j<3;j++)this.face(A[j],A[j+1],B[j+1],B[j],c,-1,{to:j===1?A[4]:A[5].map(v=>v*(j-1)),uv:cell(this.r),ao:j===1?[1,1,1,1]:j?[1,.6,.6,1]:[.6,1,1,.6]})}
 }
 // Clustered pier: four shafts grown into one, moulded foot and a bell for the
 // leaves of the capital, which are written into t.
 pier(x,z,t=this,col=pale){
  // The outline is the outer edge of nine circles: a core, four stout shafts, four slim ones.
  const r=rnd(Math.round(x*91+z*17)+70),lobe=(f,d,q)=>{const s=d*sin(f);return abs(s)<q&&cos(f)>0?d*cos(f)+sqrt(q*q-s*s):0},near=(a,o)=>Math.atan2(sin(a-o),cos(a-o));
  const angles=[-30,-22,-12,0,12,22,30,36,45,54],edge=[];for(let i=0;i<4;i++)for(const a of angles){const t=(a+i*90)*PI/180;let q=.24;for(let j=0;j<4;j++)q=max(q,lobe(near(t,j*PI/2),.2,.142),lobe(near(t,j*PI/2+PI/4),.262,.062));edge.push([t,q])}edge.push([edge[0][0]+TAU,edge[0][1]]);
  this.at(x,0,z,0,()=>{
   const plinth=tint(col,.72);
   for(let i=0;i<4;i++)this.at(0,0,0,i*PI/2,()=>{this.face([-.48,0,.48],[.48,0,.48],[.48,.17,.48],[-.48,.17,.48],plinth,.06,{ao:[.55,.55,1,1]});this.face([-.48,.17,.48],[.48,.17,.48],[.4,.22,.4],[-.4,.22,.4],plinth,.08,{ao:[1.15,1.15,1,1]});
    this.face([-.42,2.25,.42],[.42,2.25,.42],[.49,2.31,.49],[-.49,2.31,.49],col,.08,{ao:[.5,.5,.75,.75]});this.face([-.49,2.31,.49],[.49,2.31,.49],[.49,2.41,.49],[-.49,2.41,.49],col,.1)});
   this.turn(0,.2,0,[[0,.44,.44,.7],[.05,.47],[.1,.45,.45,.95],[.14,.385,.385,.62],[.2,.4],[.26,.35,.35,.7]],tint(col,.92),.1,14,0,true);
   // Drums, each with its own shade and a dark joint.
   let y=.45;for(const h of [.5,.42,.58]){const c=tint(col,.92+r()*.4),[ua,ub,lo,hi]=place(even[floor(r()*even.length)]),base=this.pos.length/3,H=[0,.018,h],q=[.95,1,.995];
    H.forEach((v,j)=>edge.forEach(([t,e],i)=>{const [a,b]=[edge[(i+39)%40],edge[(i+1)%40]],P=o=>[o[1]*sin(o[0]),o[1]*cos(o[0])],[ax,az]=P(a),[bx,bz]=P(b),n=unit([az-bz,0,bx-ax]);
     this.vertex(e*q[j]*sin(t),y+v,e*q[j]*cos(t),...n,color(c),-1,ua+(ub-ua)*abs(i/10%2-1),lo+(hi-lo)*v/h,(j?1:.42)*(e<.27?.6:e<.3?.82:1.05));
     if(i&&j){const c=base+j*41+i,b=c-1,d=c-41,a=d-1;this.indices.push(a,d,c,a,c,b)}}));y+=h}
   this.turn(0,1.94,0,[[0,.35,.35,.7],[.03,.4],[.07,.36,.36,.6],[.24,.4,.4,.8],[.33,.46,.46,.7]],tint(col,.8),.08,14,0,true);
  });
  t.at(x,0,z,0,()=>{for(let j=0;j<8;j++)t.leaf(j*TAU/8+(j%2?.06:0),2.03,j%2?.2:.255,j%2?.36:.35,j%2?.1:.15,tint(col,j%2?.95:1.12))});
 }
 // A stiff leaf that curls away from the bell, with a keel down its middle.
 leaf(a,y,h,r,curl,col){
  const at=(u,v)=>{const k=abs(u-.5)*2,s=(u-.5)*.25*sin(PI*(.2+.8*v))**.8,q=r+curl*v**2.4+.05*(1-k)*(1-.5*v)-.012*sin(k*PI*2),b=a+s/q*1.3;return [q*sin(b),y+h*(v-.42*max(0,v-.7)*(1+v)),q*cos(b)]};
  this.sheet(4,3,at,col,.1,{ao:(u,v)=>.42+.55*v+.34*(1-abs(u-.5)*2)});
 }
 // Candle with long runs. While it burns the wax glows from the flame downwards.
 candle(x,y,z,h,r=.021,lit=true){
  const R=this.r,c=lit?tint(0xcf8f4a,.8+R()*.25):tint(wax,.72+R()*.3),k=lit?1.2:.3,low=lit?.24:.8,mid=lit?max(.36,.62-h):1;
  this.turn(x,y,z,[[0,r*1.9,r*1.7,low],[.013,r*1.15,r*1.2,low*1.2],[h*.62,r,r,mid],[h,r*.96],[h-.005,0]],c,k,6);
  this.rod([x,y+h-.006,z],[x+.003,y+h+.012,z],.0018,0x1a120c,0,3);
  for(let i=0,n=1+floor(R()*2.6);i<n;i++){const a=R()*TAU,l=h*(.3+R()*.65),q=r*1.02,w=.006+R()*.005;this.rod([x+(q+.003)*sin(a+.12),y+h-l,z+(q+.003)*cos(a+.12)],[x+q*sin(a),y+h-.004,z+q*cos(a)],w,tint(c,lit?.72:1),k,3,w*.7)}
  if(lit)this.flames.push([...this.world(x+.003,y+h+.01,z),.85+R()*.3]);
 }
 // Candles that have grown together on a cake of old wax.
 cluster(x,y,z,n,R,{tall=.24,lit=.86,flat=1}={}){
  const r=this.r;
  this.sheet(11,1,(u,v)=>{const a=u*TAU,q=R*(1.02+.2*sin(a*3+x*9)+.12*sin(a*7+z*5))*(1-v);return [x+q*sin(a),y+.012*sin(v*PI*.5)+.002,z+q*cos(a)*flat]},tint(wax,.62),.28,{ao:(u,v)=>.7+.3*v});
  const put=[];for(let i=0,t=0;i<n&&t<90;t++){const a=r()*TAU,q=sqrt(r())*R*.86,X=x+q*sin(a),Z=z+q*cos(a)*flat;if(put.some(([u,v])=>hypot(u-X,v-Z)<.05))continue;put.push([X,Z]);
   this.candle(X,y+.004,Z,tall*(.28+.72*(1-q/R)*(.5+.5*r())+.18*r()),.016+r()*.012,r()<lit);i++}
  // Runs over the edge of whatever they stand on.
 }
 drip(x,y,z,l,w=.012){this.turn(x,y-l,z,[[0,0],[.008,w*1.2],[l,w*.7]],tint(wax,.72),.28,4)}
 skull(x,y,z,turn=0,s=1,{nod=0,roll=0,jaw=true}={}){
  const c=tint(bone,.62+this.r()*.45),d=0x14130f;
  this.rotate(x,y,z,nod,turn,roll,()=>{
   this.ball(0,.098*s,-.012*s,.07*s,c,.12,7,.066*s,.088*s);this.ball(0,.062*s,.052*s,.05*s,tint(c,.92),.1,5,.045*s,.036*s);
   if(jaw)this.box(0,.018*s,.05*s,.066*s,.034*s,.046*s,tint(c,.8),.08);
   for(const q of [-1,1])this.face([q*.026*s-.016*s,.064*s,.0885*s],[q*.026*s+.016*s,.064*s,.0885*s],[q*.026*s+.014*s,.09*s,.0855*s],[q*.026*s-.014*s,.09*s,.0855*s],d,0,{to:[0,0,1]});
   this.face([-.009*s,.046*s,.0895*s],[.009*s,.046*s,.0895*s],[.001*s,.062*s,.09*s],[-.001*s,.062*s,.09*s],d,0,{to:[0,0,1]});
   this.face([-.028*s,.034*s,.086*s],[.028*s,.034*s,.086*s],[.028*s,.038*s,.0865*s],[-.028*s,.038*s,.0865*s],d,0,{to:[0,0,1]});
  });
 }
 bone(a,b,r=.013){
  const l=hypot(...sub(b,a)),c=tint(bone,.6+this.r()*.45),d=sub(b,a);
  this.transform(...a,new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(...unit(d))),()=>this.turn(0,0,0,[[0,0],[.004,r*1.7,r*1.2],[.03,r*1.5,r*1.1],[.06,r*.8],[l-.06,r*.8],[l-.03,r*1.5,r*1.1],[l-.004,r*1.7,r*1.2],[l,0]],c,.1,5));
 }
 // Wooden coffin, shoulders towards -x. lift opens the lid along its long side.
 coffin(x,y,z,turn=0,s=1,{lift=0,col=oldwood,cross:mark=true}={}){
  const plan=q=>[[-.92-q,-.2-q],[-.92-q,.2+q],[-.42,.32+q],[.94+q,.19+q],[.94+q,-.19-q],[-.42,-.32-q]].map(([a,b])=>[a*s,b*s]),c=tint(col,.75+this.r()*.4),h=.4*s;
  const skirt=(P,Q,y0,y1,c)=>P.forEach((p,i)=>{const j=(i+1)%6;this.face([p[0],y0,p[1]],[P[j][0],y0,P[j][1]],[Q[j][0],y1,Q[j][1]],[Q[i][0],y1,Q[i][1]],c,-2,{ao:[.6,.6,1,1]})});
  const lid=(P,y,c,k=-2)=>{for(const [a,b,d,e] of [[0,1,2,5],[5,2,3,4]])this.face([P[a][0],y,P[a][1]],[P[b][0],y,P[b][1]],[P[d][0],y,P[d][1]],[P[e][0],y,P[e][1]],c,k,{to:[0,1,0]})};
  this.at(x,y,z,turn,()=>{
   const B=plan(-.03),A=plan(0);skirt(B,A,0,h,c);skirt(plan(.015),plan(.015),0,.05*s,tint(c,.7));
   if(lift)lid(plan(-.03),h-.02,0x0b0c0c,0);
   for(const u of [-.55,.45])for(const v of [-1,1]){this.rod([(u-.06)*s,h*.52,v*(u<0?.315:.262)*s],[(u+.06)*s,h*.52,v*(u<0?.325:.255)*s],.009,0x5c5346,.7,4);}
   this.rotate(0,h,lift?-.3*s:0,-lift*.55,0,0,()=>this.at(0,0,lift?.3*s:0,lift*.12,()=>{
    skirt(plan(.03),plan(.03),0,.035*s,tint(c,.9));skirt(plan(.03),plan(-.05),.035*s,.075*s,tint(c,1.12));lid(plan(-.05),.075*s,tint(c,1.05));
    if(mark){this.box(-.2*s,.082*s,0,.9*s,.014,.06*s,0x6e5a35,.5);this.box(-.4*s,.083*s,0,.06*s,.014,.3*s,0x6e5a35,.5)}
   }));
  });
 }
 // Stone chest with a roof-shaped lid, as in the old picture of the crypt.
 tomb(x,y,z,l=1.6,w=.62,h=.5,{turn=0,shift=0,col=stone}={}){
  this.at(x,y,z,turn,()=>{
   const c=tint(col,.85+this.r()*.25);
   const ring=(a,b,y0,y1,c,k=.07,ao=[.7,.7,1,1])=>{const P=q=>[[-l/2-q,w/2+q],[l/2+q,w/2+q],[l/2+q,-w/2-q],[-l/2-q,-w/2-q]],A=P(a),B=P(b);for(let i=0;i<4;i++){const j=(i+1)%4;this.face([A[i][0],y0,A[i][1]],[A[j][0],y0,A[j][1]],[B[j][0],y1,B[j][1]],[B[i][0],y1,B[i][1]],c,k,{ao})}};
   ring(.03,.03,0,.07,tint(c,.9));ring(.03,0,.07,.1,c);ring(0,0,.1,h-.07,c,.05,[.62,.62,.95,.95]);ring(0,.035,h-.07,h-.03,c);ring(.035,.035,h-.03,h,tint(c,1.1));
   for(const s of [-1,1]){this.face([-l*.4,.15,s*(w/2+.002)],[l*.4,.15,s*(w/2+.002)],[l*.4,h-.11,s*(w/2+.002)],[-l*.4,h-.11,s*(w/2+.002)],tint(c,.62),.04,{to:[0,0,s]});for(const u of [-.13,.13])this.box(u*l,(h+.04)/2,s*(w/2+.006),.035,h-.24,.02,c,.06)}
   if(shift)this.face([-l/2+.05,h+.002,-w/2+.05],[-l/2+.05,h+.002,w/2-.05],[l/2-.05,h+.002,w/2-.05],[l/2-.05,h+.002,-w/2+.05],0x07090a,0,{to:[0,1,0]});
   this.at(shift*.4,h,shift,shift*.5,()=>{const e=.05,L=l/2+e,W=w/2+e,t=.17,q=L-.24,d=tint(c,1.12);ring(e,e,0,.05,d);
    this.face([-L,.05,W],[L,.05,W],[q,t,0],[-q,t,0],d,.07,{ao:[1,1,1.15,1.15]});this.face([L,.05,-W],[-L,.05,-W],[-q,t,0],[q,t,0],d,.07);this.face([L,.05,W],[L,.05,-W],[q,t,0],[q,t,0],d,.07);this.face([-L,.05,-W],[-L,.05,W],[-q,t,0],[-q,t,0],d,.07)});
  });
 }
 urn(x,y,z,s=1,col=0x6d6a5c,lid=true){
  this.turn(x,y,z,[[0,.09],[.04,.05,.05,.7],[.07,.055,.055,.8],[.15,.12],[.24,.135],[.31,.105],[.345,.07,.07,.7],[.38,.092]].map(([a,b,c,d])=>[a*s,b*s,(c??b)*s,d??1]),col,.2,10,0,true);
  if(lid){this.turn(x,y+.38*s,z,[[0,.095*s],[.045*s,.05*s],[.065*s,.02*s],[.1*s,0]],tint(col,1.1),.2,8)}else this.post(x,y+.375*s,z,.08*s,.004,0x0c0d0c,0,9);
  for(const q of [-1,1])this.line([[x+q*.12*s,y+.2*s,z],[x+q*.17*s,y+.23*s,z],[x+q*.165*s,y+.29*s,z],[x+q*.11*s,y+.3*s,z]],.008*s,tint(col,.85),.2,4);
 }
 // A grave in the wall: slab with a round head in a moulded frame. kind: closed, open or broken.
 loculus(x,y,w,h,kind='closed',col=stone){
  const W=w/2, R=w/2-.05,s=h-R-.1,n=7,rim=(q,z)=>{const a=[[R+q,.05-q,z]];for(let i=0;i<=n;i++){const t=i*PI/n;a.push([(R+q)*cos(t),s+(R+q)*sin(t),z])}a.push([-R-q,.05-q,z]);return a};
  this.at(x,y,0,0,()=>{
   const B=rim(0,.03),C=rim(0,-.06),D=rim(.045,.004),c=tint(col,.86+this.r()*.3);
   const strip=(P,Q,c,ao)=>{for(let i=1;i<P.length;i++)this.face(P[i-1],P[i],Q[i],Q[i-1],c,.07,{ao})};
   // Masonry between the round head and its square cell.
   const over=v=>s+sqrt(max(0,(R+.045)**2-v*v));this.sheet(7,1,(u,v)=>{const q=(u*2-1)*(R+.045);return [q,over(q)+(h-over(q))*v,0]},tint(col,.8),.05);
   for(const q of [-1,1])this.face([q*(R+.045),0,0],[q*W,0,0],[q*W,h,0],[q*(R+.045),h,0],tint(col,.8),.05,{to:[0,0,1]});
   strip(D,B,tint(c,1.12),[.7,.7,1.05,1.05]);strip(B,C,c,[.7,.7,.4,.4]);
   this.face([-R-.045,.005,.004],[R+.045,.005,.004],[R,.05,.03],[-R,.05,.03],c,.07);
   const inner=(z,c,k,ao=1)=>{const P=rim(0,z),i=this.pos.length/3,cc=color(c);this.vertex(0,h*.45,z,0,0,1,cc,k,0,h*.45,ao);for(const p of P)this.vertex(...p,0,0,1,cc,k,p[0],p[1],ao*.86);for(let j=1;j<P.length;j++)this.indices.push(i,i+j,i+j+1);this.indices.push(i,i+P.length,i+1)};
   if(kind==='closed'){inner(-.03,tint([0x665f4a,0x6e5a4c,0x566d6b,0x606a50][floor(this.r()*4)],.8+this.r()*.4),.05);for(const q of [-1,1])this.box(q*R*.62,.14,-.024,.028,.028,.016,0x6d5a38,.6)}
   else{inner(-.5,0x0a0f10,0,.6);this.face([-R,.05,-.06],[R,.05,-.06],[R,.05,-.5],[-R,.05,-.5],tint(col,.5),.04,{to:[0,1,0],ao:[1,1,.2,.2]});
    for(const q of [-1,1])this.face([q*R,.05,-.06],[q*R,.05,-.5],[q*R,s,-.5],[q*R,s,-.06],tint(col,.42),.04,{to:[-q,0,0],ao:[1,.2,.2,1]});
    if(kind==='broken'){const k=0x58665f;this.face([-R,.05,-.03],[R,.05,-.03],[R,.17,-.03],[-R,.3,-.03],k,.05);this.face([-R,.3,-.03],[-R*.3,.25,-.03],[-R*.55,s+R*.5,-.03],[-R,s,-.03],k,.05,{to:[0,0,1]});this.block(R*.4,-.03,.06,.2,.09,.12,tint(k,.8));this.skull(R*.1,.055,-.15,.4)}
    else{this.box(0,.17,-.24,R*1.5,.24,.3,oldwood,-2);this.box(0,.3,-.24,R*1.6,.03,.32,tint(oldwood,1.2),-2);this.ring(0,.18,-.08,.04,.007,brass,.7,8,PI,TAU)}}
  });
 }
 // Moss along an edge: matted where it is wet, long threads below that stir in the draught.
 moss(x0,x1,y,z,len=.4,col=mossy,height=()=>0){
  const r=this.r,p=r()*9,step=.042,m=floor((x1-x0)/step),wet=x=>max(0,.5*sin(x*3.1+p)+.35*sin(x*7.3+p*2)+.25*sin(x*17+p)+.2);
  for(let i=0,q=0;i<m*.6;i++){const x=x0+i*step/.6,X=x+step/.6,h=min(.16,len*wet(X)*(.22+.2*r())),Y=y+height(x)+.05,U=y+height(X)+.05;if(q>.01||h>.01)this.face([x,Y-.02-q,z+.035],[X,U-.02-h,z+.035],[X,U,z],[x,Y,z],tint(col,.55+r()*.35),.02,{ao:[.7,.7,1.1,1.1]});q=h}
  for(let i=0;i<m*1.7;i++){
   const x=x0+(i/1.7+r())*step,q=wet(x);if(q<.1)continue;
   const l=len*q*(.28+.95*r()**4+.1),w=.006+.012*r(),c=tint(col,.32+r()*.75),Y=y+height(x)+.03,Z=z+r()*.05,lean=(r()-.5)*.05,h=l*(.45+.25*r()),k=w*(.5+.7*r());
   this.sway((a,b)=>[max(0,Y-b)*.03,x*3],()=>{const e=[x-k+lean*.5,Y-h,Z+.015],f=[x+k+lean*.5,Y-h*.96,Z+.015],j=this.pos.length/3,h2=color(c);
    this.face(e,f,[x+w,Y,Z],[x-w,Y,Z],c,.02,{ao:[.8,.8,1.2,1.2]});for(const [v,o] of [[e,.8],[[x+lean,Y-l,Z],.55],[f,.8]])this.vertex(...v,0,0,1,h2,.02,v[0],v[1],o);this.indices.push(j+4,j+5,j+6)});
  }
 }
 // Roots feel their way down a wall, split and thin out. 'out' is how far they may reach from it.
 root(p,d,r,len,out=.3,depth=0,col=0x54473a){
  const R=this.r,n=3+floor(len*3.8);let a=p;
  for(let i=0;i<n;i++){
   const t=r*(1-i/n*.7),q=r*(1-(i+1)/n*.7);d=unit([d[0]*.9+(R()-.5)*.6,d[1]*.9-.22,d[2]*.8+(R()-.5)*.4+(a[2]>out?-.5:a[2]<.03?.25:0)]);const b=a.map((v,j)=>v+d[j]*len/n);
   if(b[1]<.03)break;this.rod(a,b.map((v,j)=>v+d[j]*q*.6),t,tint(col,.72+R()*.5),0,r>.016?5:3,q);
   if(depth<2&&i>0&&R()<(depth?.16:.34))this.root(b,[d[0]+(R()-.5)*1.7,d[1]-.1,d[2]],q*.62,len*.5,out,depth+1,col);a=b}
 }
 // Copper pipe with bent corners and bolted flanges.
 pipe(pts,r=.05,{col=copper,joints=1.6,k=.72,sides=r>.045?8:6}={}){
  const line=[pts[0]],bends=[];
  for(let i=1;i<pts.length-1;i++){const [a,b,c]=[pts[i-1],pts[i],pts[i+1]],q=min(r*2.6,hypot(...sub(a,b))*.45,hypot(...sub(b,c))*.45),p=along(b,a,q/hypot(...sub(a,b))),s=along(b,c,q/hypot(...sub(b,c)));
   for(let j=0;j<=3;j++){const t=j/3;line.push(along(along(p,b,t),along(b,s,t),t))}bends.push([p,unit(sub(b,a))],[s,unit(sub(c,b))])}
  line.push(pts.at(-1));
  for(let i=1;i<line.length;i++){const a=line[i-1],b=line[i],l=hypot(...sub(b,a)),old=this.r()<.16;this.rod(a,b,r,tint(old?verdigris:col,.75+this.r()*.4),old?.4:k,sides);
   if(l>joints)for(let j=1,n=Math.round(l/joints);j<n;j++)bends.push([along(a,b,j/n),unit(sub(b,a))])}
  for(const [p,d] of bends)this.flange(p,d,r);
 }
 flange(p,d,r,col=copper){
  this.transform(...p,new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(...d)),()=>this.turn(0,0,0,[[-.02,r],[-.02,r*1.45],[.02,r*1.45],[.02,r]],tint(col,.62),.7,8));
 }
 // Toothed wheel in the xy plane, spokes and hub like the one in the picture.
 cog(x,y,z,r,n=14,col=copper){
  this.at(x,y,z,0,()=>{
   this.ring(0,0,0,r*.86,r*.07,tint(col,.8),.7,16);
   for(let i=0;i<8;i++){const a=i*PI/4;this.rod([0,0,0],[r*.84*cos(a),r*.84*sin(a),0],r*.045,col,.7,5)}
   for(let i=0;i<n;i++)this.rotate(0,0,0,0,0,i*TAU/n,()=>this.box(0,r*.97,0,r*.17,r*.17,r*.13,tint(col,.85),.7));
   this.rotate(0,0,0,PI/2,0,0,()=>this.turn(0,-.06,0,[[0,r*.17],[.14,r*.17],[.16,r*.1],[.16,0]],brass,.8,10));
  });
 }
 gauge(x,y,z,r=.1,turn=0){
  this.at(x,y,z,turn,()=>{this.rotate(0,0,0,PI/2,0,0,()=>{this.turn(0,0,0,[[0,r],[.06,r*1.05],[.07,r*.9],[.055,r*.86]],brass,.85,12);this.post(0,.05,0,r*.87,.006,0x8a8168,1.12,12)});
   for(let i=0;i<7;i++){const a=-2.1+i*.7;this.rod([r*.62*sin(a),r*.62*cos(a),.06],[r*.8*sin(a),r*.8*cos(a),.06],.0025,0x15130f,0,3)}this.rod([0,0,.063],[r*.7*sin(1.1),r*.7*cos(1.1),.063],.005,0x5a1812,.2,4)});
 }
 valve(x,y,z,r=.1,turn=0,col=0x6b2a20){
  this.at(x,y,z,turn,()=>{this.rod([0,0,-.1],[0,0,.03],.015,brass,.8,6);this.ring(0,0,.03,r,.013,col,.4,10);for(let i=0;i<5;i++){const a=i*TAU/5;this.rod([0,0,.03],[r*cos(a),r*sin(a),.03],.009,col,.4,4)}this.ball(0,0,.035,.024,brass,.8,6)});
 }
 // Oil lamp in an iron cage. Hangs with its ring at y 0 below the given point.
 lantern(x,y,z,s=1){
  const rust=0x6a5648;
  this.at(x,y,z,.26,()=>{
   const Y=-.62*s,rows=a=>a.map(([q,b])=>[q*s,b*s]);
   this.ring(0,-.03*s,0,.028*s,.007*s,iron,.7,5);
   this.turn(0,Y,0,rows([[.385,0],[.385,.2],[.405,.215],[.47,.095],[.5,.085],[.53,.045],[.56,0]]),rust,.6,6);
   this.turn(0,Y,0,rows([[0,0],[.02,.055],[.07,.16],[.105,.165],[.115,.12]]),rust,.6,6);
   this.turn(0,Y,0,rows([[.115,.12],[.385,.16]]),0xffb65c,3.1,6);
   for(let i=0;i<6;i++){const a=i*TAU/6,S=sin(a),C=cos(a);this.rod([.128*S*s,Y+.1*s,.128*C*s],[.172*S*s,Y+.39*s,.172*C*s],.011*s,iron,.6,4)}
   this.turn(0,Y+.25*s,0,rows([[-.012,.147],[-.012,.16],[.012,.163],[.012,.15]]),iron,.6,6);
  });
 }
 chain(x,y0,y1,z,s=.045){
  const n=max(2,Math.round((y0-y1)/(s*1.5))),q=(y0-y1)/n;
  for(let i=0;i<n;i++)this.at(x,y1+(i+.5)*q,z,i%2*PI/2+.3,()=>{for(const d of [-1,1])this.rod([d*.012,-q*.62,0],[d*.012,q*.62,0],.0055,iron,.6,3)});
 }
 // Warm and cold light from the lamps, written into the colours once.
 bathe(lamps,{gain=1,cold=1,floor=1,tone=[.4,.95,1.15]}={}){
  const list=lamps.map(([x,y,z,e,c])=>{const h=color(c??0xffac50);return [x,y,z,e,h.b>h.r]}),P=this.pos,N=this.norm,C=this.colors;
  for(let i=0,j=0;i<P.length;i+=3,j++){
   if(this.finish[j]>1.1)continue;let w=0,k=0;
   for(const [x,y,z,e,ice] of list){const a=x-P[i],b=y-P[i+1],c=z-P[i+2],q=a*a+b*b+c*c;if(q>60)continue;
    const v=e*max(0,.18+.82*(a*N[i]+b*N[i+1]+c*N[i+2])/sqrt(q+.05))/(.55+q)*(1-q/60);ice?k+=v:w+=v}
   w=gain*w/(1+w*.3);k=cold*k/(1+k*.3);
   // Copper and wood are red already. Stone may turn orange beside a flame.
   const hot=C[i]>C[i+2]*1.35?0:1;
   C[i]*=floor+w*(1.2+.75*hot)+k*tone[0];C[i+1]*=floor+w*(.85+.12*hot)+k*tone[1];C[i+2]*=floor+w*(.45-.1*hot)+k*tone[2];
  }
 }
}
const floor=Math.floor;
// Candle flames: one small sheet each that always faces the eye, with its own
// flicker and a little light around it, so forty candles cost one draw call.
export function flames(root,list){
 const at=[],corner=[],seed=[],index=[],u={time:{value:0}},r=rnd(77);
 for(const [x,y,z,s=1] of list){const i=at.length/3,k=r();for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){at.push(x,y,z);corner.push(a,b);seed.push(k*40,s)}index.push(i,i+1,i+2,i,i+2,i+3)}
 const g=new T.BufferGeometry();for(const [n,a,k] of [['position',at,3],['corner',corner,2],['seed',seed,2]])g.setAttribute(n,new T.Float32BufferAttribute(a,k));g.setIndex(index);
 const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`attribute vec2 corner,seed;varying vec3 p;varying float far;uniform float time;
  void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vec2 q=corner*.2*seed.y;q.y+=.03;mv.xy+=q;mv.z+=.02;p=vec3(q/seed.y,seed.x);far=exp(-mv.z*mv.z*.0016);gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`varying vec3 p;varying float far;uniform float time;
  void main(){
   float t=time*5.3+p.z,live=.84+.1*sin(t)+.06*sin(t*2.7+1.),gust=sin(time*.7+p.z*.3)*.5+.5;
   vec2 q=p.xy;float h=.05*(live+.12*gust),y=clamp(q.y/h,0.,1.);
   q.x+=(.006*sin(t*.9)+.004*gust*sin(t*2.1))*y*y*1.6;
   float w=.0125*sqrt(y)*(1.-y)*2.1+.0005,d=abs(q.x)/w;
   float body=step(0.,q.y)*step(q.y,h)*(1.-smoothstep(.55,1.,d)),core=body*(1.-smoothstep(.1,.75,d))*smoothstep(.05,.4,y);
   float r=length(p.xy-vec2(0.,.024)),halo=max(0.,1.-r/.17);halo*=halo*halo*live;
   vec3 c=mix(vec3(1.,.42,.1),vec3(1.,.86,.52),core)*body*(1.5+2.2*core)+vec3(1.,.5,.17)*halo*.34;
   gl_FragColor=vec4(c*far,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`}));
 m.name='Candle flames';m.frustumCulled=false;m.renderOrder=2;root.add(m);return t=>{u.time.value=t};
}
// Everything drawn rather than carved, on one sheet of 1024: gravestones in the
// floor, name plates, ash, cracks, stains, cobwebs, music, the photograph.
export const cells={
 slab0:[0,0,244,512],slab1:[248,0,244,512],slab2:[496,0,244,512],slab3:[744,0,244,512],
 ash0:[0,516,250,250],ash1:[254,516,250,250],crack0:[508,516,250,250],crack1:[762,516,250,250],
 stain0:[0,770,120,250],stain1:[124,770,120,250],web:[248,770,150,150],score0:[402,770,120,164],score1:[526,770,120,164],photo:[650,770,120,156],lace:[774,770,246,90],
 plate0:[774,864,120,50],plate1:[898,864,120,50],plate2:[774,918,120,50],plate3:[898,918,120,50],plate4:[774,970,120,50],plate5:[898,970,120,50],motto:[402,938,240,84],note:[650,930,120,90]
};
export function drawings(){
 if(!globalThis.document)return null;
 return painted(1024,1024,c=>{
  const r=rnd(4207),pick=a=>a[floor(r()*a.length)],cell=(n,fn)=>{const [x,y,w,h]=cells[n];c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();fn(w,h);c.restore()};
  // Letters cut into stone: a dark edge above, light caught below.
  const cut=(t,x,y,h,w,k=1)=>{c.font='600 '+h+'px Georgia, serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='rgba(190,205,196,'+.3*k+')';c.fillText(t,x+.8,y+1.4,w);c.fillStyle='rgba(16,24,26,'+.85*k+')';c.fillText(t,x,y,w)};
  const groove=(k,fn)=>{for(const [d,s] of [[1.4,'rgba(185,205,198,.26)'],[0,'rgba(14,22,24,.8)']]){c.save();c.translate(d*.7,d);c.strokeStyle=s;c.lineWidth=k;c.beginPath();fn();c.stroke();c.restore()}};
  const speck=(w,h,n,dark=.5,light=.2)=>{for(let i=0;i<n;i++){c.fillStyle=r()<.6?`rgba(12,20,22,${r()*dark})`:`rgba(178,196,184,${r()*light})`;const s=1+r()*2.4;c.fillRect(r()*w,r()*h,s,s*(.5+r()))}};
  const blot=(x,y,R,k,a)=>{const g=c.createRadialGradient(x,y,0,x,y,R);g.addColorStop(0,k);g.addColorStop(1,k.replace(/[\d.]+\)$/,'0)'));c.globalAlpha=a;c.fillStyle=g;c.fillRect(x-R,y-R,2*R,2*R);c.globalAlpha=1};
  const eye=(x,y,R)=>{groove(3,()=>c.arc(x,y,R,0,TAU));groove(3,()=>{c.moveTo(x-R*.78,y);c.quadraticCurveTo(x,y-R*.75,x+R*.78,y);c.quadraticCurveTo(x,y+R*.75,x-R*.78,y)});groove(3,()=>c.arc(x,y,R*.24,0,TAU));for(let i=0;i<8;i++){const a=i*PI/4;groove(2.4,()=>{c.moveTo(x+cos(a)*R*1.08,y+sin(a)*R*1.08);c.lineTo(x+cos(a)*R*1.28,y+sin(a)*R*1.28)})}};
  const words=[['HIC IACET','EDMUNDUS','VEY','ORGANISTA','MDCCXCI','REQUIESCAT'],['SACRED TO','THE MEMORY','OF ALIS','THORNE','AGED 7 YRS','SLEEP ON'],['ORA','PRO NOBIS','SANCTA','EBBA','MDCLXIV',''],['HERE LYETH','WM. HARROW','SEXTON','OF THIS','PARISH','1742']];
  words.forEach((t,n)=>cell('slab'+n,(w,h)=>{
   c.fillStyle=['#6d6a63','#76716a','#69686a','#7a7468'][n];c.fillRect(0,0,w,h);
   for(let i=0;i<34;i++)blot(r()*w,r()*h,30+r()*70,pick(['rgba(34,36,38,1)','rgba(136,132,120,1)','rgba(74,76,50,1)','rgba(52,56,62,1)']),.1+r()*.16);
   groove(4,()=>c.rect(14,14,w-28,h-28));groove(1.6,()=>c.rect(22,22,w-44,h-44));
   if(n===2||n===0)eye(w/2,96,48);else if(n===1){groove(4,()=>{c.moveTo(w/2,46);c.lineTo(w/2,148);c.moveTo(w/2-34,80);c.lineTo(w/2+34,80)})}else{groove(3.4,()=>{c.arc(w/2,88,30,PI*.86,PI*2.14);c.lineTo(w/2+13,122);c.lineTo(w/2-13,122);c.closePath()});for(const d of [-1,1]){c.fillStyle='rgba(12,18,20,.85)';c.beginPath();c.arc(w/2+d*12,88,8,0,TAU);c.fill()}groove(4,()=>{c.moveTo(w/2-46,142);c.lineTo(w/2+46,160);c.moveTo(w/2+46,142);c.lineTo(w/2-46,160)})}
   t.forEach((s,i)=>cut(s,w/2,204+i*46,i===1||i===2?32:25,w-62,.95-.12*r()));
   // Worn where feet have passed for two hundred years.
   for(let i=0;i<7;i++)blot(w*(.3+.4*r()),h*(.35+.5*r()),40+r()*46,['rgba(122,118,110,1)','rgba(132,126,114,1)','rgba(118,117,116,1)','rgba(134,127,112,1)'][n],.55);
   speck(w,h,1700);
   c.strokeStyle='rgba(8,13,15,.85)';c.lineWidth=2.2;c.beginPath();let x=r()*w,y=0;c.moveTo(x,y);while(y<h){x+=(r()-.5)*44;y+=14+r()*22;c.lineTo(x,y)}if(n!==1)c.stroke();
   c.strokeStyle='rgba(6,10,12,.95)';c.lineWidth=5;c.strokeRect(0,0,w,h);
  }));
  for(const n of ['ash0','ash1'])cell(n,(w,h)=>{for(let i=0;i<150;i++){const a=r()*TAU,q=sqrt(r())*w*.3;blot(w/2+q*cos(a)*1.15,h/2+q*sin(a)*.8,8+r()*30,pick(['rgba(146,143,134,1)','rgba(118,116,110,1)','rgba(170,164,150,1)','rgba(88,88,86,1)']),.12+r()*.13)}for(let i=0;i<420;i++){const a=r()*TAU,q=r()*w*.47;c.fillStyle=pick(['rgba(178,176,164,.55)','rgba(60,62,60,.5)','rgba(140,140,132,.5)']);const s=.7+r()*1.1;c.fillRect(w/2+q*cos(a),h/2+q*sin(a)*.8,s,s)}});
  for(const n of ['crack0','crack1'])cell(n,(w,h)=>{
   const run=(x,y,a,l,k)=>{while(l>0){const X=x+cos(a)*9,Y=y+sin(a)*9;for(const [d,s] of [[1.2,'rgba(150,170,165,.3)'],[0,'rgba(5,9,11,.92)']]){c.strokeStyle=s;c.lineWidth=k;c.beginPath();c.moveTo(x+d,y+d);c.lineTo(X+d,Y+d);c.stroke()}x=X;y=Y;a+=(r()-.5)*.9;l-=9;k=max(.7,k*.965);if(r()<.13)run(x,y,a+(r()<.5?-1:1)*(.6+r()*.5),l*.55,k*.7)}};
   for(let i=0;i<4;i++)run(w/2+(r()-.5)*20,h/2+(r()-.5)*20,i*PI/2+r()*1.1,90+r()*40,3.2);
  });
  for(const n of ['stain0','stain1'])cell(n,(w,h)=>{for(let i=0;i<26;i++){const x=w*(.16+.68*r()),b=3+r()*13,l=h*(.3+.68*r()),g=c.createLinearGradient(0,0,0,l),k=pick(['20,34,30','58,74,36','16,26,28','86,110,92']);g.addColorStop(0,`rgba(${k},.0)`);g.addColorStop(.06,`rgba(${k},.42)`);g.addColorStop(1,`rgba(${k},0)`);c.fillStyle=g;c.fillRect(x-b/2,0,b,l)}});
  cell('web',(w,h)=>{c.strokeStyle='rgba(190,205,200,.5)';c.lineWidth=.9;const n=7;for(let i=0;i<=n;i++){const a=i*PI/2/n;c.beginPath();c.moveTo(0,0);c.lineTo(w*1.05*cos(a),h*1.05*sin(a));c.stroke()}for(let j=1;j<9;j++)for(let i=0;i<n;i++){if(r()<.13)continue;const a=i*PI/2/n,b=(i+1)*PI/2/n,q=j*w/9.4;c.beginPath();c.moveTo(q*cos(a),q*sin(a));c.quadraticCurveTo(q*.88*cos((a+b)/2),q*.88*sin((a+b)/2),q*cos(b),q*sin(b));c.stroke()}});
  for(const n of ['score0','score1'])cell(n,(w,h)=>{c.fillStyle='#a8976f';c.fillRect(0,0,w,h);for(let i=0;i<9;i++)blot(r()*w,r()*h,14+r()*30,'rgba(84,58,28,1)',.25);c.fillStyle='#2b2018';c.font='italic 600 13px Georgia, serif';c.textAlign='center';c.fillText(n==='score0'?'Wiegenlied':'für Ada',w/2,17);
   for(let k=0;k<6;k++){const y=30+k*22;c.fillStyle='rgba(43,32,24,.65)';for(let i=0;i<5;i++)c.fillRect(8,y+i*3,w-16,.8);c.fillStyle='#241a13';for(let x=16;x<w-14;x+=6+r()*8){const q=y+floor(r()*6)*2-1;c.beginPath();c.ellipse(x,q+2,2.1,1.6,-.4,0,TAU);c.fill();c.fillRect(x+1.6,q-6,.8,8)}}
   blot(w,h,40,'rgba(30,20,10,1)',.6)});
  cell('photo',(w,h)=>{c.fillStyle='#8f7a55';c.fillRect(0,0,w,h);const g=c.createRadialGradient(w/2,h*.45,8,w/2,h*.5,h*.62);g.addColorStop(0,'#c7b184');g.addColorStop(1,'#4a3a26');c.fillStyle=g;c.fillRect(6,6,w-12,h-12);
   // A girl of eight with a ribbon in her hair, sitting very still.
   c.fillStyle='#3a2b1d';c.beginPath();c.ellipse(w/2,h*.36,24,28,0,0,TAU);c.fill();c.beginPath();c.ellipse(w/2,h*.5,28,22,0,0,TAU);c.fill();
   c.fillStyle='#d9c69c';c.beginPath();c.moveTo(w*.2,h-6);c.quadraticCurveTo(w*.24,h*.6,w/2,h*.58);c.quadraticCurveTo(w*.76,h*.6,w*.8,h-6);c.fill();c.fillStyle='#b59f74';for(const x of [.38,.5,.62])c.fillRect(w*x,h*.66,2,h*.3);
   c.fillStyle='#dcc59a';c.beginPath();c.ellipse(w/2,h*.38,17,21,0,0,TAU);c.fill();c.fillRect(w/2-6,h*.5,12,12);c.fillStyle='#33251a';c.beginPath();c.ellipse(w/2,h*.26,19,9,0,0,TAU);c.fill();
   for(const d of [-1,1]){c.beginPath();c.ellipse(w/2+d*7,h*.375,2.3,1.6,0,0,TAU);c.fill();c.fillRect(w/2+d*7-3.4,h*.345,6.8,1)}c.fillStyle='#8f5a45';c.fillRect(w/2-4,h*.455,8,1.6);c.fillStyle='#e9dcb6';for(const d of [-1,1]){c.beginPath();c.moveTo(w/2+14,h*.21);c.lineTo(w/2+14+d*13,h*.21-7);c.lineTo(w/2+14+d*13,h*.21+7);c.fill()}
   c.strokeStyle='rgba(235,220,180,.5)';c.lineWidth=2;c.strokeRect(5,5,w-10,h-10)});
  // Border of the choir cloth: gold thread, half of it lost.
  cell('lace',(w,h)=>{c.strokeStyle='rgba(202,160,86,.9)';c.lineWidth=2.4;for(const y of [6,h-22]){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke()}for(let i=0;i<4;i++){const x=(i+.5)*w/4,y=h/2-8,R=20;c.lineWidth=2;c.beginPath();c.moveTo(x-R,y);c.quadraticCurveTo(x,y-R,x+R,y);c.quadraticCurveTo(x,y+R,x-R,y);c.stroke();c.beginPath();c.arc(x,y,6,0,TAU);c.stroke();for(let k=0;k<4;k++){const a=k*PI/2+PI/4;c.beginPath();c.moveTo(x+cos(a)*18,y+sin(a)*18);c.lineTo(x+cos(a)*27,y+sin(a)*27);c.stroke()}}c.lineWidth=1.6;for(let x=2;x<w;x+=5){c.globalAlpha=.4+.6*r();c.beginPath();c.moveTo(x,h-18);c.lineTo(x+(r()-.5)*3,h-2-r()*8);c.stroke()}c.globalAlpha=1;c.globalCompositeOperation='destination-out';for(let i=0;i<60;i++){c.fillStyle='rgba(0,0,0,'+r()*.8+')';c.fillRect(r()*w,r()*h,2+r()*9,1+r()*4)}c.globalCompositeOperation='source-over'});
  ['A. THORNE|1788','M. HARROW|MDCCIX','VEY|1791','S. ORR|1803','R. I. P.|1764','E. LINTON|1822'].forEach((t,i)=>cell('plate'+i,(w,h)=>{c.fillStyle=i%2?'#5d5136':'#59605a';c.fillRect(0,0,w,h);speck(w,h,150);c.strokeStyle='rgba(12,14,12,.8)';c.lineWidth=3;c.strokeRect(1,1,w-2,h-2);const [a,b]=t.split('|');cut(a,w/2,h*.36,17,w-16);cut(b,w/2,h*.72,14,w-20)}));
  cell('motto',(w,h)=>{c.fillStyle='#6f756f';c.fillRect(0,0,w,h);for(let i=0;i<16;i++)blot(r()*w,r()*h,20+r()*30,pick(['rgba(30,42,42,1)','rgba(130,140,130,1)','rgba(70,80,48,1)']),.2);groove(2,()=>c.rect(6,6,w-12,h-12));cut('QVOD ESTIS FVIMVS',w/2,h*.33,20,w-30);cut('QVOD SVMVS ERITIS',w/2,h*.68,20,w-30);speck(w,h,420)});
  cell('note',(w,h)=>{c.fillStyle='#9c8c66';c.fillRect(0,0,w,h);speck(w,h,90,.3,.2);c.strokeStyle='#33261a';c.lineWidth=1.3;for(let y=12;y<h-8;y+=8){c.beginPath();c.moveTo(9,y);for(let x=9;x<w-10-r()*30;x+=4)c.lineTo(x,y+(r()-.5)*3.4);c.stroke()}});
 });
}
