// The loom of dreams and what belongs to it: threads of light, a web, the cloth,
// a mill wheel with its gears, fire that eats all of it, and the small things a
// weaver keeps in a cellar. Threads, web, cloth and their light are one mesh.
import * as T from 'three';
import {PI,TAU,rnd,color,tint} from './carve.js';
import {iron,brass,gild} from './iron.js';
import {beam,bolt,wet,rope} from './docks-craft.js';
import {bottle} from './warehouse-craft.js';
import {hoop,wheel} from './clock-craft.js';
const {sin,cos,sqrt,abs,max,min,floor,round,hypot}=Math;
export const plum=0x5b3a34,linen=0xb9ab96,lilac=0xb58cff,mint=0x4fe6cf;
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
// Everything that shines. A ribbon that always turns to the eye, a glow in the
// air, a stain of light on stone or the pattern in the cloth: 'kind' tells which.
//  dir: direction of the thread, or the place on a sheet
//  info: side, way from the middle of the web, order in which it is cut, kind
//  look: hue (0 teal, 1 violet), width, strength, how far the fire has to go
const THREAD=0,WARP=.25,WEB=1,HALO=2,STAIN=3,CLOTH=4;
export class Threads{
 constructor(heart,reach=10){this.heart=heart;this.reach=reach;this.r=rnd(4711);this.at=[];this.dir=[];this.info=[];this.look=[];this.index=[]}
 far(p){return min(1,hypot(p[0]-this.heart[0],p[1]-this.heart[1],p[2]-this.heart[2])/this.reach)}
 put(p,d,info,look){this.at.push(...p);this.dir.push(...d);this.info.push(...info);this.look.push(...look)}
 line(pts,{hue=0,w=.0035,power=1,kind=THREAD,rank=this.r(),way}={}){
  const n=pts.length-1,i=this.at.length/3;
  pts.forEach((p,j)=>{const a=pts[max(0,j-1)],b=pts[min(n,j+1)],d=b.map((v,k)=>v-a[k]),l=hypot(...d)||1,u=d.map(v=>v/l);
   for(const s of [-1,1])this.put(p,u,[s,way?way[j]:j/n,rank,kind],[hue,w,power,this.far(p)]);
   if(j){const e=i+j*2;this.index.push(e-2,e-1,e+1,e-2,e+1,e)}});
 }
 // A thread that hangs between two points.
 hang(a,b,sag,n=12,o={}){this.line(Array.from({length:n+1},(_,i)=>{const t=i/n,p=mix(a,b,t);p[1]-=sag*4*t*(1-t);return p}),o)}
 quad(P,uv,info,look){const i=this.at.length/3;P.forEach((p,j)=>this.put(p,[...uv[j],0],[0,...info],[...look,this.far(p)]));this.index.push(i,i+1,i+2,i,i+2,i+3)}
 // source: 0 the threads, 1 the web, 2 the fire
 halo(p,size,hue,power,source=0){this.quad([p,p,p,p],[[-1,-1],[1,-1],[1,1],[-1,1]],[0,source,HALO],[hue,size,power])}
 stain(P,hue,power,source=0){this.quad(P,[[-1,-1],[1,-1],[1,1],[-1,1]],[0,source,STAIN],[hue,1,power])}
 cloth(nu,nv,at,power=1){
  const i=this.at.length/3;for(let j=0;j<=nv;j++)for(let k=0;k<=nu;k++){const [x,y,z,u,v,shade=1]=at(k/nu,j/nv);this.put([x,y,z],[u,v,0],[0,j/nv,0,CLOTH],[1,1,power*shade,this.far([x,y,z])]);
   if(k&&j){const c=i+j*(nu+1)+k;this.index.push(c-nu-2,c-nu-1,c,c-nu-2,c,c-1)}}
 }
 make(root){
  const g=new T.BufferGeometry(),u={time:{value:0},flow:{value:0},shed:{value:0},glow:{value:.6},cut:{value:0},burn:{value:0},net:{value:0}};
  for(const [n,a,k] of [['position',this.at,3],['dir',this.dir,3],['info',this.info,4],['look',this.look,4]])g.setAttribute(n,new T.Float32BufferAttribute(a,k));g.setIndex(this.index);
  const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,vertexShader,fragmentShader}));
  m.name='Threads of light';m.frustumCulled=false;m.renderOrder=2;root.add(m);return u;
 }
}
const vertexShader=`attribute vec3 dir;attribute vec4 info,look;uniform float time,flow,shed,glow,cut,burn,net;varying vec3 ink;varying vec4 q;
 void main(){
  vec3 p=position;float kind=info.w,s=info.y,rank=info.z,seed=fract(rank*91.7+look.x*3.1);
  // All of it breathes together, slowly.
  float breath=.8+.2*sin(time*1.15),fire=smoothstep(look.w-.03,look.w+.09,burn*1.2-.05),ember=fire*(1.-fire)*4.,a=1.;
  vec3 hue=mix(vec3(.10,.86,.72),vec3(.52,.30,1.),look.x);q=vec4(dir,kind);
  vec4 mv;
  if(kind<1.5){
   float loose=clamp(cut*1.35-rank,0.,.35)/.35,sink=clamp(loose*1.6-(1.-s)*.6,0.,1.);
   p.x+=.018*sin(time*.8+seed*40.+p.y*2.)*(kind<.1?1.:.15);
   if(kind>.1&&kind<.5)p.z+=shed*(seed>.5?1.:-1.)*.075*smoothstep(0.,.45,s)*smoothstep(1.,.55,s);
   // Cut, a thread lets go below, curls and comes to rest on the floor.
   p.x+=sin(s*11.+seed*50.)*.26*sink;p.z+=cos(s*8.+seed*31.)*.26*sink+sink*.3*(seed-.3);
   p.y=max(.02+.05*seed*seed,p.y-sink*sink*6.2)-min(p.y*.5,fire*.4);
   a*=1.-.8*smoothstep(.7,1.,loose);
   if(kind<.5){
    // Beads of light run towards the loom while it works.
    float bead=pow(.5+.5*sin(look.w*70.+flow+seed*6.28),10.);
    a*=(.05+.95*glow)*breath*(.8+1.9*bead*glow);hue=mix(hue,vec3(.85,.9,1.),bead*.5);
   }else{
    // The web grows from its middle, brightest where it is just being spun.
    float grown=net*1.16-.05,edge=smoothstep(s-.015,s+.05,grown);
    a*=edge*breath*(.9+2.2*exp(-s*6.))+2.2*edge*(1.-smoothstep(s+.05,s+.2,grown))*step(net,.985);hue=mix(hue,vec3(.92,.82,1.),exp(-s*4.)*.85);
   }
   a=a*(1.-fire)*look.z;
   mv=modelViewMatrix*vec4(p,1.);vec3 t=(modelViewMatrix*vec4(dir,0.)).xyz,o=cross(t,mv.xyz);
   // Never thinner than a pixel: far threads grow paler instead.
   float w=max(look.y,-mv.z*.00105);a*=look.y/w;mv.xyz+=o/max(1e-4,length(o))*info.x*w;q.x=info.x;
   hue=hue*a+vec3(2.4,.75,.12)*ember*look.z*min(1.,look.y/w*1.6);
   if(kind>.5&&net<.004)mv=vec4(0.,0.,9.,1.);
  }else{
   // rank tells whose light this is: that of the threads, of the web or of the fire.
   float k=glow*breath*(1.-burn)*(1.-.75*cut);
   if(rank>1.5){k=sin(min(1.,burn*1.04)*2.75)*(.85+.1*sin(time*9.)+.07*sin(time*23.));hue=vec3(1.,.38,.08);}
   else if(rank>.5){k=net*net*breath*(1.-burn)*(1.-cut);hue=mix(hue,vec3(.8,.62,1.),.5);}
   if(kind>3.5){k=(.03+.97*glow)*breath*(1.-fire)*(1.-.6*cut);q.z=ember;}
   mv=modelViewMatrix*vec4(p,1.);if(kind<2.5)mv.xy+=dir.xy*look.y;
   hue*=k*look.z;
  }
  ink=hue*exp(-mv.z*mv.z*.0009);gl_Position=projectionMatrix*mv;
 }`;
const fragmentShader=`varying vec3 ink;varying vec4 q;
 float leaf(vec2 p,float a,float l,float w){float c=cos(a),s=sin(a);p=vec2(c*p.x+s*p.y,c*p.y-s*p.x)/l;return smoothstep(.02,-.06,abs(p.y)*l/w-(1.-(p.x-.5)*(p.x-.5)*4.))*step(0.,p.x)*step(p.x,1.);}
 void main(){
  vec3 c;
  if(q.w<1.5)c=ink*(1.-q.x*q.x);
  else if(q.w<2.5){float h=max(0.,1.-length(q.xy));c=ink*h*h*h;}
  else if(q.w<3.5){float h=max(0.,1.-length(q.xy));c=ink*h*h*(3.-2.*h);}
  else{
   // Leaves on a stem, mirrored, with a star between them.
   vec2 g=vec2(q.x/.7,-q.y/.62);float row=floor(g.y);g.x+=mod(row,2.)*.5;vec2 m=fract(g)-.5;m.x=abs(m.x);m*=vec2(.7,.62);
   float f=smoothstep(.012,.004,abs(m.x-.01*sin(m.y*20.)))*step(-.27,m.y)*step(m.y,.2);
   f=max(f,leaf(m-vec2(0.,-.2),.55,.24,.05));f=max(f,leaf(m-vec2(0.,-.08),.8,.2,.045));f=max(f,leaf(m-vec2(0.,.05),1.1,.17,.035));f=max(f,leaf(m-vec2(0.,.12),1.57,.15,.03));
   float curl=abs(length(m-vec2(.185,-.02))-.085);f=max(f,smoothstep(.012,.005,curl)*step(m.y,.05+m.x*.2));curl=abs(length(m-vec2(.255,.13))-.05);f=max(f,smoothstep(.01,.004,curl)*step(-.04,m.y-m.x*.4));
   vec2 o=vec2(.35-m.x,abs(m.y+.02));f=max(f,smoothstep(.0022,.0006,o.x*o.y)*smoothstep(.1,.05,o.x+o.y));
   float rim=smoothstep(1.5,1.52,abs(q.x))*(1.-smoothstep(1.56,1.58,abs(q.x)))+smoothstep(1.62,1.63,abs(q.x));
   c=ink*mix(vec3(1.1,1.55,.62),vec3(.62,.32,.95),clamp(f+rim*.7,0.,1.))+vec3(2.2,.6,.08)*q.z;
  }
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`;
// --- The web ---
// Spokes from one middle to 'ends', and rounds between them that sag a little.
export function web(t,mid,ends,{rounds=16,hue=1}={}){
 const n=ends.length,at=(i,f)=>{const e=ends[(i+n)%n],p=mix(mid,e,f),l=hypot(e[0]-mid[0],e[1]-mid[1],e[2]-mid[2]);p[1]-=l*.09*f*(1-f);return p};
 for(let i=0;i<n;i++){const N=9,way=Array.from({length:N+1},(_,j)=>j/N);t.line(way.map(f=>at(i,f)),{kind:WEB,hue,w:.0085,power:1.2,way})}
 for(let k=1;k<=rounds;k++)for(let i=0;i<n;i++){
  const f=(k/rounds)**1.4*.94,f1=min(.97,f+(t.r()-.5)*.03),f2=min(.97,f+(t.r()-.5)*.03);if(k>6&&t.r()<.06)continue;
  const a=at(i,f1),b=at(i+1,f2),l=hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),M=l>.5?5:l>.15?3:1;if(l>3)continue;
  // Each round is pulled towards the middle and sags a little.
  t.line(Array.from({length:M+1},(_,j)=>{const u=j/M,p=mix(a,b,u),s=4*u*(1-u)*l,d=mid.map((v,q)=>v-p[q]),e=hypot(...d)||1;return [p[0]+d[0]/e*s*.09,p[1]+d[1]/e*s*.09-s*.06,p[2]+d[2]/e*s*.09]}),{kind:WEB,hue:hue-.2*t.r(),w:.006,power:.95,way:Array.from({length:M+1},()=>f)});
  if(k>4&&t.r()<.14)t.line([a,[a[0]+.02,a[1]-.12-.45*t.r(),a[2]]],{kind:WEB,hue:hue-.3,w:.0045,power:.8,way:[f,min(1,f+.1)]});
 }
}
// --- The loom, around its own middle, front towards +z ---
const plate=(g,x,y,z,w,h,s=1)=>{g.box(x,y,z,w,h,.03,brass,.78);g.box(x,y,z+.012*s,w*.72,h*.72,.03,tint(brass,.7),.7);for(const u of [-1,1])for(const v of [-1,1])g.ball(x+u*w*.38,y+v*h*.38,z+.018*s,.018,gild,.85,5)};
// A curved strut in the corner between post and beam.
const knee=(g,x,y,z,r,sx)=>{let q=null;for(let i=0;i<=7;i++){const a=i/7*PI/2,p=[x+sx*r*(1-cos(a)),y-r*(1-sin(a)),z];if(q)beam(g,q,p,.13,.12,tint(plum,1.05));q=p}};
export const W=2.7,F=.88,B=-.58,FELL=[1.5,.22],ROLL=[.8,.98,.2];
export function loom(g,signs){
 for(const s of [-1,1]){
  for(const [z,h] of [[F,3.62],[B,3.5]]){
   g.box(s*W,h/2,z,.32,h,.32,tint(plum,.9+.2*g.r()),-2);for(const u of [-1,1])for(const v of [-1,1])g.box(s*W+u*.15,h/2,z+v*.15,.05,h-.5,.05,tint(plum,1.25),-2);
   g.box(s*W,.1,z,.46,.2,.46,tint(plum,.7),-2);g.box(s*W,.24,z,.4,.09,.4,brass,.75);g.box(s*W,h-.42,z,.38,.05,.38,brass,.78);g.box(s*W,h-.3,z,.36,.03,.36,brass,.78);
   g.turn(s*W,h,z,[[0,.2],[.05,.22],[.09,.14],[.13,.1],[.2,.15],[.28,.15],[.35,.07],[.4,.02],[.42,0]],brass,.78,10,0,true);
  }
  plate(g,s*W,3.02,F+.18,.3,.34);plate(g,s*W,1.1,F+.18,.3,.3);plate(g,s*W,.62,F+.18,.24,.2);
  // Sides: rails, a crossed brace, the ratchet of the cloth roll.
  for(const [y,h] of [[3.02,.24],[1.1,.24],[.36,.2]])beam(g,[s*W,y,B],[s*W,y,F],.22,h,tint(plum,.85));beam(g,[s*W,.45,B],[s*W,1.0,F],.12,.1,wet);beam(g,[s*W,1.25,F],[s*W,2.9,B],.13,.11,wet);
  knee(g,s*(W-.14),2.92,F-.02,.62,-s);
  g.at(s*(W-.2),ROLL[0],ROLL[1],PI/2,()=>{hoop(g,.08,.27,.09,brass,.78,18);for(let i=0;i<16;i++)g.rotate(0,0,0,0,0,i*TAU/16,()=>g.box(0,.28,0,.035,.06,.08,brass,.75))});g.box(s*(W-.02),ROLL[0]-.02,ROLL[1]-.02,.2,.3,.34,tint(plum,.9),-2);plate(g,s*(W-.02),ROLL[0],ROLL[1]+.16,.2,.24);
 }
 // Beams across: the crown in front, the warp roll behind, rests for hand and knee.
 beam(g,[-W-.3,3.22,F],[W+.3,3.22,F],.28,.32,plum);beam(g,[-W-.3,3.41,F],[W+.3,3.41,F],.36,.07,tint(plum,1.2));for(const s of [-1,1])plate(g,s*(W+.16),3.22,F+.16,.24,.26);
 g.box(0,3.22,F+.145,4.3,.05,.03,brass,.78);g.box(0,3.12,F+.145,4.3,.02,.03,brass,.78);
 beam(g,[-W,3.3,B],[W,3.3,B],.22,.24,tint(plum,.8));beam(g,[-W,.42,F],[W,.42,F],.2,.2,tint(plum,.8));beam(g,[-W,1.1,B],[W,1.1,B],.2,.22,tint(plum,.75));
 g.rotate(0,3.0,B+.16,0,0,PI/2,()=>{g.post(0,-2.4,0,.13,4.8,tint(plum,1.1),-2,12);for(const s of [-1,1])g.post(0,s*2.32-.05,0,.24,.1,brass,.78,14)});
 g.rotate(0,FELL[0]-.03,FELL[1]+.06,0,0,PI/2,()=>g.post(0,-W,0,.07,W*2,tint(plum,1.2),-2,9));
 // The roll with its bright ends.
 g.rotate(0,ROLL[0],ROLL[1],0,0,PI/2,()=>{g.post(0,-2.3,0,ROLL[2]-.012,4.6,tint(plum,1.1),-2,14);for(const s of [-1,1]){g.turn(0,s*2.02-.06,0,[[0,0],[0,.27],[.03,.29],[.09,.29],[.12,.27],[.12,0]],brass,.8,18);g.turn(0,s*2.2-.03,0,[[0,0],[0,.23],[.06,.23],[.06,0]],tint(brass,.85),.8,16)}});
 // Treadles.
 for(let i=0;i<5;i++)g.rotate(-.5+i*.25,.13+.025*(i%2),.3,-.1,0,0,()=>g.box(0,0,0,.13,.045,1.1,tint(plum,1.15+.2*g.r()),-2));beam(g,[-.8,.1,-.2],[.8,.1,-.2],.12,.12,wet);
 // Crown: a half round of brass with two moons, and the star in its ring.
 const y=3.45,z=F+.02,arc=(rx,ry,w,c)=>{let q=null;for(let i=0;i<=30;i++){const a=i/30*PI,p=[-rx*cos(a),y+ry*sin(a),z];if(q)g.rod(q,p,w,c,.8,6);q=p}};
 arc(1.78,.66,.045,brass);arc(1.64,.57,.016,gild);g.box(0,y+.01,z,3.7,.06,.14,brass,.78);
 g.sheet(28,1,(u,v)=>{const a=u*PI;return [-1.72*cos(a),y+.62*sin(a)*v,z-.05]},0x1b1430,.3);g.sheet(28,1,(u,v)=>{const a=u*PI;return [1.72*cos(a),y+.62*sin(a)*v,z-.06]},0x1b1430,.3);
 for(const s of [-1,1]){for(const a of [.5,.95])g.rod([s*1.7*cos(a),y+.63*sin(a),z],[s*(.5+.62*cos(a)),y+.04,z],.018,gild,.8,5);
  // A sickle of light on either side.
  const X=s*.93,Y=y+.27;const horn=(t,v)=>{const a=(t-.5)*4.4,q=.17-.1*sin(PI*t)*(1-v);return [X-s*(q*cos(a)-.02),Y+q*sin(a),z+.03]};for(let i=0;i<14;i++){const a=i/14,b=(i+1)/14;signs.face(horn(a,0),horn(b,0),horn(b,1),horn(a,1),0xd2b6ff,2.5,{to:[0,0,1]})}}
 const Y=y+.5;hoop(g,.36,.45,.12,brass,.8,30);g.at(0,Y,z,0,()=>{hoop(g,.37,.47,.14,brass,.8,32);hoop(g,.31,.33,.1,gild,.8,28);for(let i=0;i<12;i++)g.rotate(0,0,0,0,0,(i+.5)*TAU/12,()=>g.rod([0,.46,0],[0,.55,0],.022,brass,.8,5,.006));g.rotate(0,0,-.03,PI/2,0,0,()=>g.post(0,-.02,0,.38,.03,0x1b1430,.3,28))});
 for(let i=0;i<8;i++){const a=i*TAU/8,l=i%2?.12:.28,b=.045,p=(q,o)=>[q*sin(a)+o*cos(a),Y+q*cos(a)-o*sin(a),z+.045];signs.face(p(0,-b*.8),p(0,b*.8),p(l,.0),p(l*.98,-.001),i%2?0xbfa2ff:0xefe2ff,2.6,{to:[0,0,1]})}
 signs.ball(0,Y,z+.05,.05,0xffffff,3,8,.05,.02);
}
// Heald frame: hundreds of fine eyes in a wooden frame. Moves up and down.
export function heald(g){
 for(const y of [.42,-.42])g.box(0,y,0,4.3,.08,.05,tint(plum,1.35),-2);for(const s of [-1,1]){g.box(s*2.12,0,0,.07,.9,.05,tint(plum,1.2),-2);g.rod([s*1.3,.44,0],[s*1.3,.95,0],.01,rope,.1,4)}
 for(let i=0;i<58;i++){const x=(i-28.5)*.07;g.face([x-.004,-.4,.0],[x+.004,-.4,.0],[x+.004,.4,.0],[x-.004,.4,.0],0x9b8d9f,.6,{to:[0,0,1]});if(i%2)g.box(x,.0,0,.012,.03,.012,brass,.8)}
}
// The batten that beats each thread home. Hangs from its axle at y 0.
export function batten(g,l=1.62){
 for(const s of [-1,1]){g.box(s*2.2,-l/2,0,.1,l,.09,tint(plum,1.15),-2);g.ball(s*2.2,0,0,.085,brass,.8,8)}
 g.box(0,-l,.0,4.6,.17,.15,tint(0x7a3f3a,1.1),-2);g.box(0,-l+.42,0,4.6,.09,.1,tint(0x7a3f3a,1),-2);for(const s of [-1,1]){g.box(s*2.36,-l,0,.14,.21,.19,brass,.78);g.box(s*2.36,-l+.42,0,.12,.13,.14,brass,.78)}
 for(let i=0;i<66;i++){const x=(i-32.5)*.063;g.face([x-.005,-l+.08,.0],[x+.005,-l+.08,.0],[x+.005,-l+.38,.0],[x-.005,-l+.38,.0],0xc0a878,.7,{to:[0,0,1]})}
}
export function shuttle(g,signs){
 const hull=(c,s,y,k,b)=>b.sheet(10,5,(u,v)=>{const x=(u-.5)*2,w=sqrt(max(0,1-x*x*x*x)),a=(v-.5)*PI;return [x*.21,y+s*.035*w*(cos(a)-.2),s*.05*w*sin(a)]},c,k);hull(tint(plum,1.7),1,0,-2,g);g.sheet(10,5,(u,v)=>{const x=(u-.5)*2,w=sqrt(max(0,1-x*x*x*x)),a=(v-.5)*PI;return [x*.21,-.03*w*cos(a),-.05*w*sin(a)]},tint(plum,1.3),-2);
 for(const s of [-1,1])g.rotate(s*.2,0,0,0,0,-s*PI/2,()=>g.post(0,-.02,0,.02,.07,brass,.85,6,.004));signs.rotate(0,.03,0,0,0,PI/2,()=>signs.post(0,-.08,0,.022,.16,0xcff6ff,3,7));
}
// --- Mill wheel and gears, around their own axle, facing +z ---
export function mill(g,r=1.62,w=.86){
 const c=0x7b5236,n=20;
 for(const s of [-1,1])g.at(0,0,s*w/2,0,()=>{hoop(g,r-.3,r,.09,tint(c,s>0?1:.7),.08,n*2,{back:true});if(s>0){hoop(g,r-.07,r+.012,.12,iron,.6,n*2,{back:false});hoop(g,r-.32,r-.27,.12,iron,.6,n*2,{back:false})}
  for(let i=0;i<8;i++)g.rotate(0,0,0,0,0,(i+.5)*TAU/8,()=>{g.box(0,(r-.2)/2,0,.14,r-.3,.08,tint(c,.85+.3*g.r()),-2);if(s>0)for(const y of [r-.42,.36])g.ball(0,y,.045,.028,iron,.6,5)});
  g.rotate(0,0,0,PI/2,0,0,()=>g.post(0,-.09,0,.27,.18,tint(c,.8),-2,12));g.rotate(0,0,0,PI/2,0,0,()=>g.turn(0,s>0?.06:-.1,0,[[0,.28],[.05,.28],[.05,.2],[.1,.14],[.1,0]],iron,.6,12));});
 // Buckets between the rims, wet and dark at their mouths.
 for(let i=0;i<n;i++)g.rotate(0,0,0,0,0,i*TAU/n,()=>{g.rotate(0,r-.17,0,0,0,.42,()=>g.box(0,0,0,.045,.36,w-.1,tint(c,.8+.4*g.r()),-2));g.face([-.23,r-.29,w/2],[.23,r-.29,w/2],[.23,r-.29,-w/2],[-.23,r-.29,-w/2],tint(wet,.8),-2,{to:[0,-1,0]});g.box(0,r-.02,0,.09,.05,w+.1,tint(c,1.15),-2)});
}
export const gear=(g,r,n,c=brass)=>wheel(g,r,n,{c,d:.11,spokes:r>.4?6:4,k:.72});
// --- Fire ---
// Tongues that climb once 'burn' has reached their place, with sparks, and sink
// to a few low flames when everything is black.  list: [x,y,z,size,order]
export function blaze(root,list,noise){
 const r=rnd(88),at=[],data=[],corner=[],index=[],u={time:{value:0},burn:{value:0},smoke:{value:noise}};
 const add=(x,y,z,s,o,k)=>{const i=at.length/3,q=r();for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){at.push(x,y,z);corner.push(a,b);data.push(s,o,q,k)}index.push(i,i+1,i+2,i,i+2,i+3)};
 for(const [x,y,z,s,o] of list){add(x,y,z,s,o,0);for(let i=0;i<7;i++)add(x+(r()-.5)*s*.7,y+.1,z+(r()-.5)*.4,s,o,1)}
 const g=new T.BufferGeometry();for(const [n,a,k] of [['position',at,3],['corner',corner,2],['data',data,4]])g.setAttribute(n,new T.Float32BufferAttribute(a,k));g.setIndex(index);
 const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
  vertexShader:`attribute vec2 corner;attribute vec4 data;uniform float time,burn;varying vec4 q;varying float live;
  void main(){
   vec3 p=position;float s=data.x,seed=data.z,up=smoothstep(data.y,data.y+.22,burn)*(1.-.82*smoothstep(.78,1.,burn));live=up;vec2 size;
   if(data.w<.5){size=vec2(.62,.8)*s*(.35+.65*up)*(.94+.06*sin(time*7.+seed*40.));p.y+=size.y*.82;}
   else{float life=fract(time*(.35+seed*.4)+seed*17.),h=life*(1.4+seed*2.2);p.y+=h;p.x+=(sin(time*3.+seed*50.+life*9.)*.13+life*life*(seed-.5)*1.6);p.z+=cos(time*2.3+seed*70.+life*7.)*.15*life;size=vec2(.008+.008*seed);live*=(1.-life)*(.6+.4*sin(time*19.+seed*90.));}
   vec4 mv=modelViewMatrix*vec4(p,1.);mv.xy+=corner*size;gl_Position=projectionMatrix*mv;if(up<.01)gl_Position=vec4(2.,2.,2.,1.);q=vec4(corner,seed,data.w);
  }`,
  fragmentShader:`uniform sampler2D smoke;uniform float time;varying vec4 q;varying float live;
  void main(){
   vec4 c;
   if(q.w>.5){float a=1.-smoothstep(.2,1.,length(q.xy));c=vec4(vec3(2.8,1.1,.25)*a*live*1.5,0.);}
   else{
    float y=q.y*.5+.5,life=q.z*7.,n=texture2D(smoke,vec2(q.x*.016+life,y*.013-time*.0105)).r*.6+texture2D(smoke,vec2(q.x*.034-life,y*.027-time*.023)).g*.4;
    float x=q.x+(n-.5)*1.1*y+.12*sin(time*3.1+life*9.+y*4.)*y,w=.82*pow(max(0.,1.-y),.6)*(.55+.45*smoothstep(0.,.2,y));
    float heat=1.-abs(x)/max(.02,w)-(1.-n)*2.1*y+.1;heat*=smoothstep(0.,.06,y)*smoothstep(1.,.8,abs(q.x));
    float f=smoothstep(.02,.34,heat)*live,h=smoothstep(.25,.95,heat);vec3 k=mix(vec3(.95,.13,.015),mix(vec3(1.7,.52,.07),vec3(2.4,1.5,.55),smoothstep(.35,1.,h)),h);
    c=vec4(k*f,f*.42);
   }
   gl_FragColor=c;
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`}));
 m.name='The loom on fire';m.frustumCulled=false;m.renderOrder=3;root.add(m);return u;
}
// Cracks of embers along a charred beam.
export function cracks(g,a,b,r,n){for(let i=0;i<n;i++){const t=g.r()*.94,q=g.r()*TAU,l=.04+g.r()*.14,d=mix(a,b,t),e=mix(a,b,min(1,t+l)),o=[r*cos(q),r*sin(q)],v=abs(b[1]-a[1])>abs(b[0]-a[0])?[o[0],0,o[1]]:[0,o[0],o[1]];g.rod(d.map((x,j)=>x+v[j]),e.map((x,j)=>x+v[j]*(1+.1*(g.r()-.5))),.006+.008*g.r(),g.r()<.4?0xffa03c:0xff5a1c,3.4,3)}}
// --- Small things ---
// Herbs, tied together and hung head down.
export function herbs(g,x,y,z,s=1,c=0x55684a){
 const r=g.r;g.sway((a,b)=>[max(0,y-b)*.02,x*5+z],()=>{g.rod([x,y+.16*s,z],[x,y-.04*s,z],.006,rope,.1,3);g.turn(x,y-.1*s,z,[[0,.03*s],[.05*s,.035*s],[.1*s,.02*s]],0x7a5a3a,.1,6);
  for(let i=0;i<8;i++){const a=r()*TAU,l=(.3+r()*.22)*s,q=(.05+r()*.1)*s,e=[x+q*cos(a),y-.08*s-l,z+q*sin(a)],k=tint(c,.6+r()*.8);g.rod([x,y-.05*s,z],e,.004,tint(c,.7),.05,3);
   for(let j=0;j<4;j++){const t=.42+j*.17,p=mix([x,y-.05*s,z],e,t),b=a+j*2.3,w=.035*s,h=.075*s,u=[cos(b)*w,sin(b)*w];g.face([p[0]-u[0]*.2,p[1],p[2]-u[1]*.2],[p[0]+u[0],p[1]-h*.5,p[2]+u[1]],[p[0]+u[0]*.7,p[1]-h*1.3,p[2]+u[1]*.7],[p[0]-u[0]*.6,p[1]-h*.7,p[2]-u[1]*.6],k,.05);g.face([p[0]-u[0]*.6,p[1]-h*.7,p[2]-u[1]*.6],[p[0]+u[0]*.7,p[1]-h*1.3,p[2]+u[1]*.7],[p[0]+u[0],p[1]-h*.5,p[2]+u[1]],[p[0]-u[0]*.2,p[1],p[2]-u[1]*.2],tint(k,.7),.05)}}});
}
// A bottle with something asleep in it.
export function dream(g,signs,x,y,z,s,k){
 const c=k%2?0x8a5cff:0x35d6bf;g.turn(x,y,z,[[0,.0],[0,.08],[.02,.084]].map(([a,b])=>[a*s,b*s]),brass,.7,9);signs.turn(x,y+.02*s,z,[[0,.078],[.1,.076],[.16,.045],[.19,.0]].map(([a,b])=>[a*s,b*s]),tint(c,.8),1.9,9,0,true);
 g.turn(x,y+.15*s,z,[[0,.055],[.04,.03],[.1,.028],[.105,.038],[.13,.036]].map(([a,b])=>[a*s,b*s]),0x5d6f7a,.85,9,0,true);g.turn(x,y+.27*s,z,[[0,.026],[.04,.03],[.045,0]].map(([a,b])=>[a*s,b*s]),0x6a4a30,.05,7);
}
// Ball of yarn, a few turns of thread visible on it.
export function yarn(g,x,y,z,r,c){g.ball(x,y+r,z,r,c,.05,9);for(let i=0;i<4;i++)g.rotate(x,y+r,z,i*.8+.3,i*1.7,0,()=>g.ring(0,0,0,r*1.0,r*.07,tint(c,1.35),.05,12))}
export function bobbin(g,signs,x,y,z,k,s=1){for(const v of [0,.2])g.turn(x,y+v*s,z,[[0,0],[0,.05*s],[.02*s,.05*s],[.02*s,0]],0x7a5236,.1,8);signs.turn(x,y+.02*s,z,[[0,.03],[.05,.042],[.13,.042],[.18,.03]].map(([a,b])=>[a*s,b*s]),tint(k%2?0x8a62ff:0x3fd8c2,.62),1.7,8)}
// A cloth thrown over a table, w wide, d deep, its hem in folds. y: table top.
export function thrown(g,w,d,y,fall,c,seed=1){
 const f=(t,k)=>.03*sin(t*17+seed+k)+.02*sin(t*31+seed*3);
 g.sheet(26,2,(u,v)=>[(u-.5)*w,y+.012,(.5-v)*d],c,.05);
 g.sheet(34,4,(u,v)=>{const h=1-v;return [(u-.5)*(w+.05*h),y+.012-fall*h*(.86+.14*sin(u*9+seed)),d/2+.012+(.03+f(u,0))*h**.7]},c,.05,{ao:(u,v)=>.68+.32*v+.22*sin(u*17+seed)*(1-v)});
 for(const s of [-1,1])g.sheet(14,4,(u,v)=>{const h=1-v,q=(u-.5)*d*s*-1;return [s*(w/2+.012+(.03+f(u,s*2))*h**.7),y+.012-fall*h*(.84+.16*sin(u*7+seed+s)),q]},c,.05,{ao:(u,v)=>.62+.34*v+.2*sin(u*17+seed)*(1-v)});
}
export function stool(g,x,z,h=.5){g.turn(x,h-.05,z,[[0,0],[0,.17],[.05,.18],[.055,0]],tint(plum,1.5),.1,14);for(let i=0;i<3;i++){const a=i*TAU/3+.4;g.rod([x+.19*sin(a),0,z+.19*cos(a)],[x+.11*sin(a),h-.04,z+.11*cos(a)],.02,tint(plum,1.2),.1,6)}}
export function shelf(g,signs,l,ys,d,seed){
 for(const y of ys){g.box(0,y,d/2,l,.04,d,tint(plum,1.1),-2);let x=-l/2+.12,k=seed;while(x<l/2-.1){k++;const s=.8+g.r()*.7;k%3?dream(g,signs,x,y+.02,d*.5+(g.r()-.5)*.06,s,k):bottle(g,x,y+.02,d*.5,s*.8,[0x51607a,0x5a4a78,0x476a68][k%3]);x+=.17*s+.05+g.r()*.05}}
}
