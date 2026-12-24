import * as T from 'three';
import {Cutter,PI,tau,sin,cos,abs,max,min,exp,clamp,mix,ramp,vec,shade} from './cast-mesh.js';
import {rnd} from './carve.js';
import {reeling,puppet,poser,mirrored,hanging,tie} from './puppet.js';

// Case 9: the star that comes closer every day, and the light that dripped from it.

// --- The star -----------------------------------------------------------------
// One flat shape that always faces the camera, one draw call, no texture. It
// lies behind everything else, however near it seems: roofs and trees cover it,
// and the far end of the view never cuts it off.
// const star=createStar({size:9});star.root.position.set(22,34,-30);world.root.add(star.root);
// set({size,glow,close,burst}): size is the length of the long ray in metres,
// glow its strength (1 is a clear night), close 0..1 how near it is: the core
// grows, boils and gets a wreath of fine rays. burst 0..1: it cracks, flies apart
// and goes out. update(time) lets it shimmer; without it, it stands still.
const starVertex=`uniform float size;varying vec2 p;
 void main(){
  p=position.xy;vec4 at=modelViewMatrix*vec4(0.,0.,0.,1.);
  float s=size*length(modelMatrix[1].xyz);at.xy+=p*s;gl_Position=projectionMatrix*at;
  // In front of the sky, behind the world.
  if(at.z<0.)gl_Position.z=gl_Position.w*.99999;
 }`;
const starFragment=`uniform float glow,close,burst,time;varying vec2 p;
 float hash(float n){return fract(sin(n*127.1)*43758.5453);}
 float wave(float x,float s){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(hash(i+s),hash(i+1.+s),f);}
 // A ray along x: a hard bright edge inside a soft one, never thinner than a pixel.
 float ray(vec2 q,float len,float wide,float px){
  float k=clamp(1.-abs(q.x)/len,0.,1.),w=wide*pow(k,1.35)+.0006,W=max(w,px*.75),s=abs(q.y)/W;
  return k*(w/W)*(1.9*exp(-s*s*1.4)+.34*exp(-s*.62)*k);
 }
 void main(){
  float r=length(p),a=atan(p.y,p.x),px=fwidth(p.x)+1e-5,part=smoothstep(.12,1.,burst),crack=smoothstep(0.,.3,burst);
  float R=mix(.062,.105,close)*(1.+.25*crack-.2*part);
  // Air in front of it: the rays breathe, each on its own.
  float t=time,up=1.+.035*sin(t*2.3)+.02*sin(t*7.1),side=.8+.03*sin(t*2.9+1.)+.02*sin(t*8.3);
  float cross=ray(p.yx,.985*up*(1.-.7*part),mix(.017,.026,close),px)+ray(p,side*(1.-.7*part),mix(.016,.024,close),px);
  vec2 d=vec2(p.x+p.y,p.y-p.x)*.70711;
  float slant=ray(d,.33+.02*sin(t*3.7),.014,px)+ray(d.yx,.33+.02*sin(t*3.1+2.),.014,px);
  // The wreath: many fine rays of uneven length that wander slowly.
  float turns=a*7.0028,spike=wave(turns+t*.11,3.)*.55+wave(turns*2.-t*.17,9.)*.45,reach=R*(1.5+2.6*spike*spike);
  spike=pow(.5+.5*cos(a*42.+3.*wave(turns*.5+t*.07,5.)),3.);
  float wreath=spike*smoothstep(reach,R*.9,r)*mix(.35,1.,close);
  float whole=1.-smoothstep(.26,.5,burst);
  // Rings of brightness instead of one white blot, and slow cells inside it when it is near.
  float cells=wave(p.x/R*2.6+t*.21+2.*wave(p.y/R*2.2-t*.17,1.),2.)*wave(p.y/R*2.9-t*.13+2.*wave(p.x/R*2.1,4.),6.);
  float disc=smoothstep(R+px,R-px-.004,r)*whole,inner=smoothstep(R*.74,R*.6,r),heart=exp(-r*r/(R*R)*3.2);
  float halo=exp(-max(0.,r-R*.7)*mix(12.,9.,close))*.42+exp(-r*4.6)*.11;
  // Nothing may be left of the glow where the shape ends.
  float rim=smoothstep(.56,.3,r);halo*=rim;
  vec3 cream=vec3(1.,.93,.74),gold=vec3(1.,.8,.5),cold=vec3(.42,.58,.8);
  vec3 body=mix(gold*.8,cream*1.05,inner)+cream*1.25*heart;body*=mix(1.,.5+1.35*cells,close*.85);
  // Black cracks run through it, then the pieces drift apart.
  if(crack>0.){float vein=abs(.5*wave(p.x/R*2.1+2.3*wave(p.y/R*1.9,8.),12.)+.5*wave(p.y/R*2.3+2.1*wave(p.x/R*2.2,15.),17.)-.5);body*=1.-.93*smoothstep(.12*crack,.03*crack,vein)*crack;}
  // Splinters fly outwards, thin and pointed, some fast and some slow.
  float bits=0.;
  if(part>0.)for(int i=0;i<2;i++){
   float n=i==0?17.:26.,k=floor(a*n*.159155+.5),h=hash(k+float(i)*40.),A=(k+.5*(h-.5))/(n*.159155),run=part*(.16+.5*hash(k+7.+float(i)*9.)),l=.012+.075*(1.-part)*h;
   vec2 q=vec2(cos(A)*p.x+sin(A)*p.y-run,cos(A)*p.y-sin(A)*p.x);float w=(.0035+.004*h)*(1.-abs(q.x)/l);
   bits+=step(abs(q.x),l)*smoothstep(w+px,w-px*.5,abs(q.y))*(.5+.5*h);
  }
  bits*=2.4*smoothstep(0.,.1,part)*(1.-smoothstep(.5,1.,burst));
  float shock=part*(1.-part)*2.6*(exp(-pow((r-.52*part)/(.006+.02*part),2.))+.25*exp(-pow((r-.47*part)/(.02+.07*part),2.)))*rim;
  vec3 col=body*disc+cream*bits+mix(cold,cream,.45)*shock;
  col+=mix(cold,cream,clamp(cross*.9+.25,0.,1.))*cross*(1.-disc)*mix(1.,1.35,crack)*(1.-part)*whole+mix(cold,cream,.55)*slant*.8*(1.-disc)*whole+cold*wreath*.85*(1.-disc)*whole;
  col+=mix(cold*.75,cream,exp(-r*9.))*halo*(1.-.75*disc)*(1.-smoothstep(.4,1.,burst))*(1.+.7*crack);
  float cover=clamp(disc+.55*whole*min(1.,cross+slant),0.,1.);
  gl_FragColor=vec4(col*glow,cover*min(1.,glow*1.5));
 }`;
export function createStar({size=6,glow=1,close=0}={}){
 // A disc for core and halo with four long points for the rays: what is empty is not drawn.
 const pos=[0,0,0],index=[],P=(x,y)=>pos.push(x,y,0);
 for(let k=0;k<4;k++){const a=k*Math.PI/2,s=Math.sin(a),c=Math.cos(a);for(const [x,y] of [[.075,1.06],[.075,.56]])P(c*x+s*y,-s*x+c*y);for(const b of [.4,.785,1.17])P(c*Math.sin(b)*.6+s*Math.cos(b)*.6,-s*Math.sin(b)*.6+c*Math.cos(b)*.6);const n=k+1,S=Math.sin(n*Math.PI/2),C=Math.cos(n*Math.PI/2);for(const [x,y] of [[-.075,.56],[-.075,1.06]])P(C*x+S*y,-S*x+C*y)}
 const n=pos.length/3-1;for(let i=0;i<n;i++)index.push(0,1+(i+1)%n,1+i);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(index);
 const u={size:{value:size},glow:{value:glow},close:{value:close},burst:{value:0},time:{value:0}};
 const root=new T.Mesh(g,new T.ShaderMaterial({uniforms:u,vertexShader:starVertex,fragmentShader:starFragment,transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor}));
 root.name='The star';root.frustumCulled=false;root.renderOrder=-3;
 return {root,
  set(o){for(const k of ['size','glow','close','burst'])if(o[k]!==undefined)u[k].value=o[k];root.visible=u.glow.value>.002&&u.burst.value<1;return this},
  update(time){u.time.value=time%1000},
  dispose(){root.removeFromParent();g.dispose();root.material.dispose()}};
}

// --- Fallen Starlight ----------------------------------------------------------
// Light that ran out of the eyepiece and stood up: a robe that keeps dripping into
// a bright puddle, a crown of rays, no face, and mouths in the folds that sing with
// voices it has stolen. Sparks run back up in it. Looks along +Z. What glows on
// demand has negative light: face, hands and crown (surface 21) by `castGlow`, the
// robe (surface 20) by its own strength, so that it can go dark while a blow gathers.
const CORE=shade(0x141c26,1,.8,0,20),SLATE=shade(0x4a6172,1,.5,0,20),STREAM=shade(0xb4c2c4,1,.4,0,20),MILK=shade(0xf0e2bd,.95,.35,0,20);
const FACE=shade(0xffe9c0,1,.5,0,21,-1.5),CREAM=shade(0xf3d9a6,1,.5,0,21,-1.05),AMBER=shade(0xd9a05c,1,.5,0,21,-.8),HAZE=shade(0x6f8fa3,1,.5,0,21,-.42),DUSK=shade(0x16242f,1,.2,0,21,-.5),PIT=shade(0x0a0f16,1,.7,0,0),PUDDLE=shade(0x2c3c48,1,.12,0,22,-1),SPARK=shade(0xffedc4,1,.3,0,0,2.4),BLAZE=shade(0xfff3d6,1,.3,0,0,3.2);
const blend=(a,b,k)=>({...a,r:mix(a.r,b.r,k),g:mix(a.g,b.g,k),b:mix(a.b,b.b,k),emit:mix(a.emit,b.emit,k)});
const LINKS=9,LINK=.34,STARS=9;
// A star with four points, long ones and short ones, around the origin.
function points(c,long,wide,w,tone,deep=.4){
 for(const [x,y,z] of [[0,long,0],[wide,0,0],[0,0,wide*deep]])c.pipe([[-x,-y,-z,.0006],[-x*.3,-y*.3,-z*.3,w*.42],[0,0,0,w],[x*.3,y*.3,z*.3,w*.42],[x,y,z,.0006]],w,tone,4,false);
}
function drip(){
 const c=new Cutter(),random=rnd(9109),j=(p,...a)=>c.joint(p,...a),root=c.bones[0],chains=[];
 const hips=j(root,0,.78,-.1,'hips'),spine=j(hips,0,1.02,-.09,'spine'),chest=j(spine,0,1.3,-.03,'chest'),neck=j(chest,0,1.54,.05,'neck'),head=j(neck,0,1.66,.13,'head'),pool=j(root,0,0,0,'pool');
 const crown=j(head,0,1.79,.05,'crown'),halves=[-1,1].map(()=>j(crown,0,1.79,.05,'half')),rays=[0,1].map(()=>j(crown,0,1.79,.05,'rays'));
 const arms=[-1,1].map(s=>{const upper=j(chest,s*.16,1.42,.0,'upper'),fore=j(upper,s*.52,1.42,.0,'fore'),hand=j(fore,s*.88,1.42,.0,'hand');return {s,upper,fore,hand,L1:.36,L2:.36,grip:false,out:.8}});
 const nova=j(root,0,0,0,'nova'),stars=Array.from({length:STARS},()=>j(root,0,0,0,'star')),lash=Array.from({length:LINKS},(_,i)=>j(root,0,0,i*LINK,'lash'));
 let from;const mark=()=>from=c.pos.length/3,weigh=fn=>tie(c,from,fn);

 // The robe: narrow shoulders, a bent back, and below the hip everything runs apart.
 const rows=[[1.62,.06,.07,.09],[1.53,.13,.11,.05],[1.44,.185,.14,.02],[1.3,.2,.165,-.025],[1.12,.19,.17,-.065],[.94,.205,.19,-.085],[.7,.26,.25,-.1],[.45,.345,.36,-.12],[.22,.455,.49,-.13],[.07,.6,.64,-.13],[.02,.76,.82,-.12]];
 const at=y=>{let i=0;while(i<rows.length-2&&y<rows[i+1][0])i++;const [y0,...p]=rows[i],[y1,...q]=rows[i+1],f=clamp((y0-y)/(y0-y1));return p.map((v,k)=>mix(v,q[k],f))};
 // How high a stream stands out at this angle: ropes of light with deep dark lines between them.
 const ridge=(a,y)=>{const t=1.7-y,w=.5*sin(a*8+t*1.5+.8*sin(t*2.6+a))+.33*sin(a*13-t*2.1+1.1*sin(a*3+t))+.17*sin(a*21+t*3.4);return clamp(.5+.85*w)};
 const skin=(a,y,out=0)=>{const [x,z,o]=at(y);return [(x+out)*sin(a),y,o+(z+out)*cos(a)*(cos(a)<0?1+.22*ramp(.7,.05,y):1)]};
 const K=9,skirt=Array.from({length:K},(_,i)=>{const a=(i+.5)/K*tau;return hanging(c,hips,[.84,.55,.26,.04].map(y=>skin(a,y)),{stiff:135,damp:9,fall:.62,phase:i*1.7,air:.06},chains)});
 const hold=(x,y,z)=>{
  if(y>1.58)return [[neck,.6],[head,.4]];
  if(y>.88)return [[neck,ramp(1.46,1.58,y)],[chest,ramp(1.08,1.3,y)*(1-ramp(1.46,1.58,y))],[spine,ramp(.88,1.04,y)*(1-ramp(1.08,1.3,y))],[hips,1-ramp(.88,1.04,y)]];
  const [,,o]=at(y),a=Math.atan2(x,z-o),t=((a/tau+1)%1)*K-.5,i=(Math.floor(t)+K)%K,n=(i+1)%K,f=t-Math.floor(t),fall=1-ramp(.7,.88,y),low=ramp(.6,.42,y),end=ramp(.32,.14,y),level=[fall*(1-low),fall*low*(1-end),fall*low*end];
  return [[hips,1-fall],...level.flatMap((w,q)=>[[skirt[i][q],w*(1-f)],[skirt[n][q],w*f]])].filter(([,w])=>w>0);
 };
 mark();const RINGS=34,ROUND=66;
 c.grid(RINGS,ROUND,(q,p,u,v)=>{const a=u*tau,y=mix(1.62,.012,v**.94),h=ridge(a,y),deep=mix(.012,.06,ramp(1.5,.2,y)),k=skin(a,y,(h-.6)*deep);k[1]=max(.012,k[1]+.02*(h-.5)*ramp(.12,.04,y));return [...k,.5+.55*h]},
  (q,p,u,v)=>{const h=ridge(u*tau,mix(1.62,.012,v**.94));return h<.3?blend(CORE,SLATE,h/.3*.5):h<.62?blend(SLATE,STREAM,ramp(.3,.62,h)):blend(STREAM,MILK,ramp(.62,.98,h))},true,true,(q,p)=>[p/ROUND*4,q/RINGS*2]);
 weigh(hold);
 // Thick drops that hang on the robe and are still on their way down.
 for(let i=0;i<20;i++){const a=i*2.39996+.3,y=1.25-1.0*random(),l=.1+.13*random(),w=.013+.012*random();mark();c.pipe(Array.from({length:6},(_,k)=>{const v=k/5,q=skin(a+.05*sin(v*5+i),y-l*v,.016+.012*v);return [...q,w*[.12,.4,.6,.85,1.1,.2][k],.8+.2*v]}),w,blend(STREAM,MILK,random()),5);weigh(hold)}

 // Mouths: dark, with lips of light. They open when it sings.
 const mouths=[[.36,1.12,.062],[-.4,.85,.08],[.24,.56,.092],[-.85,.42,.085],[1.1,.78,.075],[2.7,1.0,.075]].map(([a,y,r],i)=>{
  const o=skin(a,y,.03),[,,oz]=at(y),n=vec(sin(a),.12,cos(a)).normalize(),x=vec(cos(a),0,-sin(a)),up=vec().crossVectors(n,x),b=j(y>.88?spine:skirt[Math.floor((((a/tau)+1)%1)*K)%K][y>.55?0:1],...o,'mouth'),P=(s,t,d)=>[o[0]+x.x*s+up.x*t+n.x*d,o[1]+x.y*s+up.y*t+n.y*d,o[2]+x.z*s+up.z*t+n.z*d];
  c.bind(b);const N=14,lip=(k,e)=>{const t=k/N*tau,q=1+.12*sin(t*3+i*2);return P(r*.72*e*q*sin(t),r*e*q*cos(t),0)};
  c.grid(3,N,(q,p)=>{const e=[1.25,1,.62,.02][q],k=lip(p,e),d=[-.012,.012,-.004,-.03][q];return [k[0]+n.x*d,k[1]+n.y*d,k[2]+n.z*d,1]},q=>[SLATE,CREAM,AMBER,PIT][q],true,true);
  c.pipe(Array.from({length:N+1},(_,k)=>[...lip(k,1),.0075+.003*sin(k*2.2)]),.008,(q)=>q%4?FACE:CREAM,4,false);
  // A stream runs from each corner, as from a mouth that is too full.
  c.pipe([[...P(.0,-r*.95,.008),.009],[...P(.006,-r*1.5,.012),.006],[...P(-.004,-r*2.1,.016),.0085],[...P(0,-r*2.3,.016),.001]],.008,CREAM,4,false);return b;
 });

 // The head: smooth light where a face should be, bent low, and it drips from the chin.
 mark();const hx=0,hy=1.7,hz=.17;
 c.ball(hx,hy,hz,.093,.128,.105,(q,i)=>q<2?CREAM:FACE,16,11,p=>{const d=(p[1]-hy)/.128;return [p[0]*(1-.24*ramp(.1,-1,d)),p[1],p[2]+.018*ramp(.2,-1,d),1]});
 weigh(()=>[[head,1]]);
 for(let i=0;i<7;i++){const x=(i-3)*.0195,l=.09+.1*[.3,.9,.5,1.4,.7,1.1,.4][i];mark();c.pipe([[x,1.64,.24-abs(x)*.6,.008],[x*1.05,1.585,.262-abs(x)*.7,.01],[x*1.02,1.585-l*.6,.264-abs(x)*.7,.0065],[x,1.585-l*.92,.262-abs(x)*.7,.01],[x,1.585-l,.26-abs(x)*.7,.001]],.01,i%2?FACE:CREAM,5,false);weigh(()=>[[head,1]])}
 // Hair, or a veil: streams that start under the crown and blow back in long tongues.
 const flags=[[-.045,1.78,.1],[.05,1.76,.1],[0,1.68,.06],[-.15,1.5,-.06],[.15,1.5,-.06],[-.17,1.22,-.16],[.17,1.2,-.16],[0,1.38,-.17]].map(([x,y,z],i)=>hanging(c,y>1.6?head:y>1.3?chest:spine,[0,1,2,3].map(k=>[x*(1+.42*k),y-.05*k*k*.7-.02*k,z-.25*k]),{stiff:17,damp:4.6,fall:y>1.6?.4:.12,phase:i*2.3,air:.26,floor:false,own:.95},chains));
 flags.forEach((links,n)=>{
  const [x,y,z]=c.origins[links[0].index],base=c.bones.indexOf(links[0].parent);
  for(let i=0;i<3;i++){const w=.055+.02*random(),far=.62+.36*random(),dx=.07*(random()-.5),dy=.09*(random()-.5),up=.22*(random()-.35),roll=.5*(random()-.5)+(i-1)*.5,N=6;mark();
   // Flat tongues: broad where they start, split and curled at the end.
   c.grid(10,N,(q,k,u)=>{const v=q/10*far,t=v*3,curl=ramp(.62,1,q/10),half=w*(.12+1.02*ramp(-.05,.42,q/10))*(1-.96*ramp(.38,1,q/10)),e=u*tau,A=half*sin(e),B=half*.3*cos(e);
    return [x*(1+.42*t)+dx*(1+2.4*v)+.035*sin(v*8+i+n)+A*cos(roll)-B*sin(roll),y-.035*t*t-.02*t+dy+up*v*v+.035*sin(v*9+i*2)+.1*curl*(i%2?1:-.6)+A*sin(roll)+B*cos(roll),z-.25*t+.12*curl*curl,.8+.2*cos(e*2)]},(q,k)=>blend(k%3?STREAM:MILK,SLATE,ramp(3,10,q)*.75),true,false,(q,k)=>[k/N*.3,q*.1]);
   weigh((px,py,pz)=>{const t=clamp((z-pz)/.25+.3,0,2.99),q=Math.floor(t),f=t-q,b=[c.bones[base],...links];return [[b[q],1-f],[b[q+1],f]]})}
 });

 // The crown stands behind the head like the rim of a clock, with uneven rays.
 const O=[0,1.79,.05],R=.215,ring=(a,r,z=0)=>[O[0]+r*sin(a),O[1]+r*cos(a),O[2]+z];
 halves.forEach((b,h)=>{c.bind(b);c.pipe(Array.from({length:15},(_,k)=>{const a=(k/14+h)*PI+.35;return [...ring(a,R),.0135*(1+.18*sin(k*2.1+h)),1]}),.013,q=>q%5===2?AMBER:FACE,5);c.pipe(Array.from({length:12},(_,k)=>{const a=(k/11*.86+h+.07)*PI+.35;return [...ring(a,R-.034,-.006),.0045,1]}),.005,AMBER,3)});
 for(let i=0;i<14;i++){const a=i/14*tau+.35+.05*sin(i*5),long=i%2?.075+.03*sin(i*3):.165+.05*sin(i*2.3);mark();c.pipe([[...ring(a,R-.01),.0125],[...ring(a,R+long*.35),.0095],[...ring(a,R+long,-.02),.0008]],.01,q=>q?FACE:CREAM,4,false);weigh((x,y)=>{const k=ramp(R,R+long,Math.hypot(x-O[0],y-O[1]));return [[crown,1-k],[rays[i%2],k]]})}

 // Thin arms of light in sleeves that run away under them.
 for(const {s,upper,fore,hand} of arms){
  const part=x=>{const q=abs(x);return [[chest,1-ramp(.1,.21,q)],[upper,ramp(.1,.21,q)*(1-ramp(.46,.58,q))],[fore,ramp(.46,.58,q)*(1-ramp(.83,.93,q))],[hand,ramp(.83,.93,q)]]};
  mark();c.pipe(Array.from({length:12},(_,k)=>{const v=k/11,x=mix(.07,.9,v);return [s*x,1.42,0,mix(.05,.02,v**.7)*(1+.06*sin(v*17)),.9]}),.03,q=>q>6?CREAM:STREAM,7);weigh(part);
  // The sleeve is open below, and what runs out of it always hangs straight down.
  const hem=[.3,.54,.76].map((x,i)=>hanging(c,i?fore:upper,[[s*x,1.37,0],[s*x,1.22,0],[s*x,1.04,0]],{stiff:60,damp:6,fall:2.6,phase:i+s,air:.05,own:.3,floor:false},chains)),slack=(x,y)=>{const q=abs(x),d=ramp(1.38,1.28,y),i=q<.42?0:q<.65?1:2,low=ramp(1.24,1.1,y),near=ramp([.42,.65,9][i]-.09,[.42,.65,9][i]+.09,q);return [...part(x).map(([o,k])=>[o,k*(1-d)]),[hem[i][0],d*(1-low)*(1-near*.5)],[hem[i][1],d*low],[hem[min(2,i+1)][0],d*(1-low)*near*.5]]};
  mark();c.grid(12,12,(q,p,u,v)=>{const x=mix(.05,.8,v),a=u*tau,r=mix(.1,.06,ramp(0,.5,v))+.025*ramp(.6,1,v),fall=ramp(.2,.9,v)*ramp(.1,-1,cos(a))*(.11+.05*sin(v*13));return [s*x,1.42+r*cos(a)-fall,r*.9*sin(a)*(1-.6*ramp(.03,.14,fall))*s,.6+.4*(.5+.5*sin(a*3+v*6))]},(q,p,u)=>{const h=.5+.5*sin(u*tau*3+q*.7);return h<.25?blend(CORE,SLATE,h*3):blend(blend(SLATE,STREAM,h),MILK,q/12*.5)},true,s<0,(q,p)=>[p/12*.4,q*.1]);weigh(slack);
  for(let i=0;i<8;i++){const x=.26+.073*i,l=.15+.2*[.4,.9,.5,1,.7,.35,.85,.6][i],y=1.33-.035*ramp(.2,.7,x),w=[.011,.015,.01,.016][i%4];mark();c.pipe([[s*x,y+.06,0,w*.8],[s*x,y,0,w],[s*(x+.004),y-l*.55,0,w*.45],[s*x,y-l*.86,0,w*.95],[s*x,y-l,0,.001]],.012,i%2?blend(STREAM,MILK,.6):CREAM,5,false);weigh(slack)}
  // Long fingers, lit to the tips.
  for(let i=0;i<5;i++){const z=(i-2)*.019,l=[.13,.2,.23,.2,.14][i];mark();c.pipe(Array.from({length:6},(_,k)=>{const v=k/5;return [s*(.87+l*v),1.42-.05*v*v,z*(1+1.7*v),.0125*(1-.86*v),1]}),.01,q=>q>2?FACE:CREAM,5);weigh(part)}
 }

 // The puddle it stands in, brightest in the middle, with tongues that feel their way.
 const edge=a=>.68+.1*sin(a*3+.8)+.07*sin(a*5+2.1)+.04*sin(a*9+.4);c.bind(pool);
 c.grid(5,44,(q,p,u)=>{const a=u*tau,k=[.001,.42,.72,.93,.985,1][q],r=k*edge(a)*(q>2?1+.03*sin(a*17):1);return [r*1.12*sin(a),[.02,.019,.017,.02,.015,.003][q],-.06+r*1.05*cos(a),1]},PUDDLE,true,true,(q,p)=>[p/44,[0,.42,.72,.93,.985,1][q]]);
 for(let i=0;i<9;i++){const a=i*2.4+.5,r=edge(a)+.09+.05*sin(i*3);c.ball(r*1.1*sin(a),.008,-.06+r*cos(a),.03+.016*sin(i*2),.009,.024,i%3?HAZE:CREAM,7,3)}

 // What it throws, and what runs back up: stars with four points.
 for(const b of stars){c.bind(b);points(c,.13,.085,.016,SPARK)}
 // The light it gathers for the last blow.
 c.bind(nova);c.ball(0,0,0,.1,.1,.1,BLAZE,12,8);points(c,.86,.68,.06,BLAZE,.8);for(const s of [-1,1])for(const [w,l] of [[1,.36],[.5,.22]]){const x=l*(w<1?1.5:1),y=l*(w<1?.75:1);c.pipe([[-x,-s*y,0,.0008],[0,0,0,.034],[x,s*y,0,.0008]],.02,SPARK,4,false)}
 // The whip: a cord of light with stars on it.
 mark();c.pipe(Array.from({length:LINKS*3+1},(_,k)=>{const v=k/(LINKS*3),z=v*(LINKS-.35)*LINK;return [.012*sin(k*1.9),.012*cos(k*1.4),z,mix(.03,.009,v)*(1+.25*sin(k*1.3)),1]}),.02,q=>q%3?BLAZE:SPARK,5);
 weigh((x,y,z)=>{const t=clamp(z/LINK-.0,0,LINKS-1.001),i=Math.floor(t),f=t-i;return [[lash[i],1-f],[lash[i+1],f]]});
 for(const i of [3,5,7]){const n=c.pos.length/3;c.bind(lash[i]);points(c,.085+.012*i,.06+.008*i,.013,SPARK);for(let k=n;k<c.pos.length/3;k++)c.pos[k*3+2]+=i*LINK}
 {const n=c.pos.length/3;c.bind(lash[LINKS-1]);points(c,.3,.21,.034,BLAZE);for(let k=n;k<c.pos.length/3;k++)c.pos[k*3+2]+=(LINKS-1)*LINK}

 const mesh=c.finish(false,true);mesh.name='Fallen Starlight';
 return {mesh,arms,chains,pool,crown,halves,rays,mouths,nova,stars,lash,parts:{hips,spine,chest,neck,head}};
}
// The robe runs: streaks of light glide down in it, single sparks climb up again.
function running(m){
 const u={flow:{value:0},climb:{value:0},robe:{value:.5},hush:{value:0},gone:{value:0},ring:{value:new T.Vector2()},face:{value:0}},before=m.onBeforeCompile;
 m.name='Fallen Starlight';m.userData.u=u;m.customProgramCacheKey=()=>'starlight';
 m.onBeforeCompile=(s,r)=>{
  before(s,r);Object.assign(s.uniforms,{runFlow:u.flow,runClimb:u.climb,runRobe:u.robe,runHush:u.hush,runGone:u.gone,runRing:u.ring,runFace:u.face});
  s.vertexShader='varying vec3 vRest;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vRest=position;');
  s.fragmentShader='varying vec3 vRest;uniform float runFlow,runClimb,runRobe,runHush,runGone;uniform vec2 runRing;uniform float runFace;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float left_=1.;if(runGone>.001&&vTrim.z<21.5&&vTrim.z>0.){left_=texture2D(castCrease,vRest.xy*vec2(1.3,.8)+vRest.zz*.7).a-runGone*1.05+.02;if(left_<0.)discard;}`).replace('float kind=vTrim.z;','float kind=vTrim.z>20.5?.4:vTrim.z;').replace('#include <opaque_fragment>',`
   if(vTrim.z>19.5&&vTrim.z<20.5){
    float round_=atan(vRest.x,vRest.z+.1)*.1591549,along_=vRest.y,lit_=dot(diffuseColor.rgb,vec3(.33)),out_=length(vRest.xz+vec2(0.,.1));
    // Down the robe, out along the arms, back along the hair.
    if(vRest.y>.95){if(vRest.z<-.27||vRest.y>1.635){round_=atan(vRest.x,vRest.y-1.36)*.318;along_=vRest.z;}else if(abs(vRest.x)>.22){round_=atan(vRest.z,vRest.y-1.3)*.1591549;along_=-abs(vRest.x);}}
    float one_=texture2D(castCrease,vec2(round_*3.,along_*.23+runFlow*.1)).b,two_=texture2D(castCrease,vec2(round_*5.+.3,along_*.34+runFlow*.17)).b;
    float run_=smoothstep(.16,.8,one_*1.1+two_*.75),edge_=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
    // It is made of light: little of the lamps, much of its own, warm where you look into it, cold at the rim.
    float in_=1.-edge_;outgoingLight*=.32;
    outgoingLight+=diffuseColor.rgb*mix(vec3(.55,.76,1.),vec3(1.5,1.12,.7),run_*in_)*runRobe*(.35+2.3*run_*run_)*(.35+.9*in_*in_);
    outgoingLight+=vec3(.2,.36,.55)*edge_*(.08+.5*runRobe)*(.3+lit_);
    float col_=floor(round_*46.),h_=fract(sin(col_*91.7)*4375.85),y_=(fract(vRest.y*.8-runClimb*(.3+.35*h_)+h_*7.)-.5)*1.25,x_=(fract(round_*46.)-.5)*.137*max(.12,out_);
    outgoingLight+=vec3(1.,.86,.6)*smoothstep(.013,.002,length(vec2(x_,y_*.42)))*step(.56,h_)*(1.4+2.6*runRobe)*(1.-runHush);
   }
   if(vTrim.z>21.5){
    // Bright where the robe runs into it, then dark water with a bright skin at the edge.
    float far_=vWeave.y;vec2 on_=vRest.xz*.62,off_=vec2(texture2D(castCrease,on_*.7+runFlow*.009).b-.5,texture2D(castCrease,on_.yx*.7-runFlow*.011).b-.5);
    float web_=texture2D(castCrease,on_*1.5+off_*.35+vec2(0.,runFlow*.014)).b*.6+texture2D(castCrease,on_.yx*2.3-off_*.5+vec2(runFlow*.02,0.)).b*.6;
    float well_=exp(-far_*far_*7.),skin_=smoothstep(.86,.965,far_)*(1.-smoothstep(.985,1.,far_)*.5),ring_=pow(.5+.5*sin(far_*17.+off_.x*3.-runRing.x),9.)*abs(runRing.y)*(1.-far_*.75)*(.35+.6*web_);
    float light_=well_*(.35+web_)+smoothstep(.55,1.05,web_)*.55*(1.-.5*far_)+skin_*(.35+.6*web_)+ring_;
    outgoingLight=outgoingLight*.5+mix(vec3(.13,.23,.33),vec3(1.25,1.02,.7),clamp(light_*.9,0.,1.))*light_*light_*castGlow*1.15+vec3(.012,.024,.036)*castGlow;
   }else if(vTrim.z>20.5){
    float into_=clamp(dot(normal,normalize(vViewPosition)),0.,1.);
    // No face. Only while it sings somebody else's looks out through the light.
    float hollow_=0.,tear_=0.;
    if(runFace>.01&&vRest.z>.17&&vRest.y>1.58){
     float beside_=abs(vRest.x)-.034-.004*sin(runFlow*2.+vRest.y*30.),down_=vRest.y-1.722,low_=vRest.y-1.648;
     hollow_=max(exp(-beside_*beside_*2300.-down_*down_*(down_>0.?2300.:700.)),1.15*exp(-vRest.x*vRest.x*3600.-low_*low_*900.));
     hollow_=smoothstep(1.02-.92*runFace,1.35-.6*runFace,hollow_);
     tear_=runFace*exp(-pow((beside_+.004*sin(vRest.y*90.))/.0065,2.))*smoothstep(.02,-.03,down_)*(1.-hollow_);
    }
    outgoingLight*=.4*(1.-.95*hollow_);outgoingLight+=diffuseColor.rgb*mix(vec3(1.),vec3(.045,.016,.006),hollow_)*mix(vec3(1.),vec3(.5,.26,.11),tear_)*(-vTrim.w)*castGlow*mix(vec3(.5,.3,.16),vec3(1.12,1.,.86),into_*into_)*(.25+.95*into_*into_)+vec3(.1,.17,.27)*(1.-into_)*castGlow*(.12+dot(diffuseColor.rgb,vec3(.3)));
   }
   // Where it is going, its edge flares up once more.
   outgoingLight+=vec3(1.,.8,.5)*(1.-smoothstep(0.,.07,left_))*step(.001,runGone)*1.5;
   #include <opaque_fragment>`);
 };
}

// a: size of the light it gathers, b: how far in front, c: how high.
const pose=poser({pitch:.1,bend:.3,face:.1,R:[-.24,1.13,.55],RD:[.05,-.35,.95],L:[.3,.95,.3],LD:[-.35,-.6,.7],a:0,b:.6,c:1.15});
const IDLE=pose(),LYING=pose({pitch:.14,bend:.5,face:.5,R:[-.5,1.3,.42],RD:[-.2,-.3,.95],L:[.5,1.28,.32],LD:[.35,-.3,.9]});
const THROW={wind:pose({y:.03,z:-.07,twist:-.5,pitch:-.03,bend:.12,face:.3,R:[-.58,1.76,-.02],RD:[-.25,.9,.1],L:[.24,1.12,.46],LD:[-.3,.1,.95]}),strike:pose({z:.13,twist:.42,pitch:.2,bend:.32,face:.35,R:[-.02,1.2,.86],RD:[.1,-.2,1],L:[.42,.9,.12],LD:[.1,-.7,.5]}),arc:[-.08,.22,.1,0,0,0]};
const BACK={wind:mirrored(THROW.wind),strike:mirrored(THROW.strike),arc:[0,0,0,.08,.22,.1]};
const SHOWER={wind:pose({y:.12,z:-.12,pitch:-.18,bend:-.12,face:.05,R:[-.4,1.98,.08],RD:[-.1,.95,.15],L:[.4,1.98,.08],LD:[.1,.95,.15]}),strike:pose({y:-.06,z:.2,pitch:.28,bend:.5,face:.25,R:[-.24,.95,.86],RD:[.05,-.4,.95],L:[.24,.95,.86],LD:[-.05,-.4,.95]}),arc:[0,.2,.3,0,.2,.3]};
const SING={ready:.24,wind:pose({y:.06,z:-.04,pitch:-.05,bend:.02,face:-.12,R:[-.44,1.24,.42],RD:[-.45,.35,.8],L:[.44,1.24,.42],LD:[.45,.35,.8]}),strike:pose({y:.16,pitch:-.2,bend:-.22,face:-.5,R:[-.78,1.6,.3],RD:[-.75,.55,.3],L:[.78,1.6,.3],LD:[.75,.55,.3]}),after:pose({y:.02,pitch:.05,bend:.2,face:.3})};
const LASHING={ready:.72,wind:pose({y:.06,z:-.14,twist:-.72,yaw:-.12,pitch:-.1,bend:.04,face:.15,R:[-.7,1.72,-.24],RD:[-.45,.7,-.5],L:[.12,1.2,.5],LD:[-.35,.15,.9]}),strike:pose({y:-.04,z:.2,twist:.62,pitch:.22,bend:.3,face:.25,R:[.18,1.08,.82],RD:[.35,-.15,.9],L:[.5,.9,.0],LD:[.4,-.6,.1]}),arc:[-.3,.12,.4,0,0,0]};
const GLARE={ready:.7,wind:pose({y:-.12,z:-.16,pitch:.16,bend:.52,face:.35,R:[-.17,1.12,.46],RD:[.55,.1,.8],L:[.17,1.12,.46],LD:[-.55,.1,.8],a:.5,b:.56,c:1.13}),strike:pose({y:.06,z:.42,pitch:.1,bend:.02,face:-.1,R:[-.56,1.42,.74],RD:[-.5,.35,.8],L:[.56,1.42,.74],LD:[.5,.35,.8],a:1.75,b:1.05,c:1.3}),after:pose({y:-.1,z:.3,pitch:.26,bend:.5,face:.6,R:[-.36,.8,.5],RD:[-.1,-.8,.5],L:[.36,.8,.5],LD:[.1,-.8,.5],a:0,b:1.12,c:1.2})};
const UNREST={ready:.75,wind:pose({y:-.2,z:-.04,pitch:.2,bend:.72,face:.75,R:[-.12,1.36,.4],RD:[.45,.75,.35],L:[.12,1.36,.4],LD:[-.45,.75,.35]}),strike:pose({y:.2,pitch:-.12,bend:-.3,face:-.5,R:[-.74,1.72,.12],RD:[-.8,.5,.1],L:[.74,1.72,.12],LD:[.8,.5,.1]}),after:pose({y:.04,pitch:.05,bend:.2,face:.2})};
const SLACK=pose({y:-.1,z:-.06,roll:.12,twist:.2,pitch:.04,bend:.34,tilt:.4,face:.85,R:[-.52,.84,.2],RD:[-.4,-.8,.2],L:[.4,.72,.34],LD:[.1,-.95,.2]}),SPILT=pose({y:-.06,z:.02,pitch:.04,bend:-.08,tilt:.16,face:-.55,R:[-.3,1.98,.34],RD:[-.1,.9,.35],L:[.42,1.72,.42],LD:[.25,.75,.6]});
const moves={sparks:[THROW,BACK,THROW,SHOWER],voice:[SING],whip:[LASHING],glare:[GLARE],unrest:[UNREST]};
// It gathers up the light that runs out of it, and it runs through its fingers.
const SCOOP=pose({y:-.16,z:.1,roll:-.1,twist:-.16,pitch:.26,bend:.56,tilt:-.28,face:.7,R:[-.2,.62,.62],RD:[.4,-.35,.8],L:[.2,.66,.6],LD:[-.4,-.35,.8]}),dizzy=reeling(SLACK,SCOOP,2.3,8);
// How it waits: which number of the pose moves, how much, how quick, from when.
const WAVES=[['roll',.05,.75],['twist',.08,.75,1.1],['tilt',.1,.55,.4],['face',.06,1.1],['R1',.06,1.3],['R0',.04,.9,1],['L1',.05,1.3,2.2],['L3',.2,.9]];
function states(o,set,add,idle){const {kind,wind}=o;
 if(kind==='rise'){set(LYING,idle,ramp(.68,1,wind));return 5}
 if(kind==='stagger')return dizzy(o,set,add,idle);
 if(kind==='down'){set(idle,SLACK,ramp(0,.3,wind));add(SPILT,ramp(.2,.75,wind));return 7}
 set(idle,idle,0);return 6;
}
const TALL=1.06,NONE=.0008;
export function createStarlight(){
 const {mesh,arms,chains,pool,crown,halves,rays,mouths,nova,stars,lash,parts}=drip();running(mesh.material);
 const p=puppet({name:'Fallen Starlight',mesh,size:TALL,parts,arms,chains,waves:WAVES,idle:IDLE,moves,states,high:1.15,wide:3.6}),m=mesh.material,{flow,climb,robe,hush,gone:lost,ring,face}=m.userData.u,glow=m.userData.glow;
 p.eye.position.set(0,.03,.12);
 const tip=vec(),dir=vec(),last=vec(),drag=vec(),fwd=vec(0,0,1),quat=new T.Quaternion(),airs=chains.map(l=>l.air),falls=chains.map(l=>l.fall);
 let shine=.6,cloth=.5,flash=0,spin=0,flare=0,open=0,cord=0,wild=0,thrown=9;const shots=stars.map((b,i)=>({b,t:9,from:vec(),to:vec(),k:i/STARS}));
 // A point on the hand, in the space of the figure.
 const palm=(a,x,out)=>p.figure.worldToLocal(out.set(a.s*x,-.02,0).applyMatrix4(a.hand.matrixWorld));
 return {...p,update(dt,o={}){
  const {kind='',wind=0,strike=0,beat=0,hurt=0,rage=0,ash=0,time=0}=o,list=moves[kind],down=kind==='down',limp=kind==='stagger',ease=(a,b,k)=>mix(a,b,dt?1-exp(-dt*k):1),breath=sin(time*1.7);
  const was=p.act.hit,wasBeat=p.act.beat;
  wild=ease(wild,down?-.5:limp?-.3:kind==='glare'?(p.act.spent?.1:strike>.02?.9:-.55*wind):list?.35+.4*wind:.3*rage,5);
  chains.forEach((l,i)=>{l.air=airs[i]*(1+1.2*max(0,wild)+.5*min(0,wild));l.fall=falls[i]-(l.floor===false?.45*wild:0)});
  p.update(dt,o,{bob:.018*breath*(down?0:1),lean:.09,limp:down||limp?.25:.9,shake:(kind==='glare'||kind==='unrest')&&strike<.1?.035*ramp(.55,1,wind):0,loose:!down||ash<.35},cur=>{
   if(kind==='voice'&&strike<.05){const k=ramp(.1,.4,wind);parts.chest.rotation.z+=.07*k*sin(time*2.4);parts.head.rotation.z+=.1*k*sin(time*2.4-.7)}
   // Left alone it listens to one of its voices, then to another.
   else if(!list&&!down&&!limp){const w=sin(time*.7)+sin(time*1.13+2);parts.head.rotation.z+=.09*w;parts.head.rotation.x+=.05*sin(time*.9+1);parts.chest.rotation.z+=.03*sin(time*.7-.6)}
   // The gathered light swells in beats, so that you can count along.
   const size=max(NONE,cur[22]*(down?1-wind:1));nova.scale.setScalar(size*(1+.1*sin(time*17)*(size<1?1:0)));nova.position.set(cur[1],cur[24]+cur[0]*.5,cur[23]+cur[2]);nova.rotation.set(0,0,kind==='glare'&&!p.act.hit?(1-wind)*1.6:.0);
  });
  const hit=p.act.hit&&!p.act.spent;
  // Crown: turns slowly, draws its rays in before the great blow and throws them out with it.
  spin+=dt*(.16+.5*rage*.3+(kind==='voice'?.7:0));flare=ease(flare,down?-.4*wind:limp?-.35:kind==='glare'?(hit?1.5:-.45*wind):kind==='unrest'?(hit?1.7:-.6*wind):list?.55*wind+.7*strike:.08*breath,hit?30:6);
  crown.rotation.z=down?spin+.5*wind:spin;crown.rotation.x=-.12+.05*breath-(down?.25*wind:0);const apart=down?ramp(.0,.4,ash):0;
  halves.forEach((b,i)=>{b.position.set((i?-1:1)*.11*apart,-.03*apart*i,0);b.rotation.z=(i?1:-1)*.5*apart});rays.forEach((b,i)=>{const k=max(NONE,1+flare*(i?.55:.32)+.03*sin(time*3.1+i*2));b.scale.set(k,k,1);b.rotation.z=apart*(i?.25:-.2)});
  // Its mouths open one after the other and sing.
  open=ease(open,kind==='voice'?(hit?1.5:ramp(.05,.35,wind)):limp?.7:down?.2:.12,9);
  face.value=ease(face.value,kind==='voice'?ramp(.12,.5,wind)*(.86+.14*sin(time*7.3)):0,kind==='voice'?7:4);
  mouths.forEach((b,i)=>{const k=max(.25,.62+.95*open*(.6+.4*sin(time*7.3+i*1.9))+.05*sin(time*2+i));b.scale.set(.7+.35*k,k,1)});

  // Whip: the cord grows out of the hand, lies behind it, and the blow runs along it to the tip.
  const whip=kind==='whip';cord=whip?(p.act.spent?ease(cord,0,7):max(cord,ramp(.12,.6,wind))):ease(cord,0,16);
  palm(arms[0],.16,tip);const sweep=clamp(strike*1.45),long=cord*(hit?1:.86);
  for(let i=0;i<LINKS;i++){
   const v=i/(LINKS-1),k=p.act.spent?1:ramp(0,1,clamp(sweep*1.9-.75*v)),yaw=mix(-2.5-.75*v,.18+.3*v*(1-sweep),k)+.12*sin(time*7-v*5)*(1-k),rise=mix(.62-1.15*v,-.14-.12*v*sweep+.35*sin(PI*k)*v,k)+.1*sin(time*5-v*6)*(1-k);
   dir.set(sin(yaw)*cos(rise),sin(rise),cos(yaw)*cos(rise));if(i)tip.addScaledVector(last,LINK*long);tip.y=max(.05,tip.y);last.copy(dir);
   const b=lash[i];b.position.copy(tip);b.quaternion.setFromUnitVectors(fwd,dir);const s=cord<.02?NONE:min(1,.25+cord);b.scale.set(s,s,max(NONE,long));
  }

  // Sparks: one grows at the fingertips, then a handful of them flies.
  const all=kind==='unrest',cast=kind==='sparks',both=beat===3,a=arms[beat%2];
  if(cast&&p.act.hit&&(!was||wasBeat!==beat))thrown=-1;
  if(all&&p.act.hit&&!was)shots.forEach((s,i)=>{const u=(i+.5)/STARS*tau;s.from.set(.2*sin(u),1.25,.2*cos(u));s.to.set(2.7*sin(u),.5+.5*((i*5)%4)/4,2.7*cos(u));s.t=0});
  shots.forEach((s,i)=>{
   if(cast&&!p.act.hit&&(both?i<2:i===0)){palm(both?arms[i]:a,.24,s.b.position);const k=max(NONE,1.5*ramp(.1,.9,wind));s.b.scale.setScalar(k);s.b.rotation.set(0,0,time*5);s.t=9;return}
   if(cast&&thrown===-1&&i<(both?STARS:6)){const h=both?arms[i%2]:a,u=both?(i/(STARS-1)-.5)*1.5:((i/5)-.5)*1.05;palm(h,.24,s.from);s.to.set(sin(u)*2.75,.3+.35*((i*7)%5)/5,cos(u)*2.75);s.t=0}
   s.t+=dt/.24;
   if(s.t<1.25){const k=clamp(s.t);s.b.position.lerpVectors(s.from,s.to,k);s.b.position.y+=.35*k*(1-k)*4*.5;s.b.scale.setScalar(max(NONE,1.25*(1-ramp(.85,1.25,s.t))));s.b.rotation.set(0,s.k*2,s.t*7+i);return}
   // Otherwise they climb around it, out of the puddle, up to the crown.
   const k=(s.k+time*.13)%1,turn=s.k*tau*3+k*3.6,r=mix(.72,.24,ramp(0,.8,k))+.05*sin(time+i);s.b.position.set(r*sin(turn),.05+k*1.95*(1+cur0()),-.06+r*cos(turn));s.b.scale.setScalar(max(NONE,(down?1-wind:limp?.2:1)*.34*sin(PI*k)*(kind==='glare'&&!hit?1-wind:1)));s.b.rotation.set(0,turn,0);
  });
  if(thrown===-1)thrown=0;
  function cur0(){return p.cur[0]*.5}

  // It comes up out of its puddle, crown first, and pulls itself up at the edge.
  // It dies by running out: it goes down in its own puddle with its hands up, the crown
  // last, and out of the light that closes over it one star climbs up and is gone.
  const sunk=down?1.22*ramp(.22,1,wind)+1.2*ramp(0,.5,ash):kind==='rise'?1.32*(1-ramp(.56,.9,wind)):0,under=sunk/TALL;p.figure.position.y=-sunk;lost.value=down?ramp(.26,.56,ash):0;
  const ahead=clamp(p.way.ahead*.2,-.42,.42),aside=clamp(p.way.side*.2,-.42,.42),wide=(down?1+.34*ramp(.2,1,wind)-ramp(.42,1,ash)*1.3:kind==='rise'?1.4-.4*ramp(.4,1,wind):1+.03*breath+.12*rage)*(hit&&(kind==='glare'||kind==='unrest')?1.18:1);
  drag.x=ease(drag.x,-aside,6);drag.z=ease(drag.z,-ahead,6);pool.scale.set(max(.02,wide+.5*abs(drag.x)),1,max(.02,wide+.7*abs(drag.z)));pool.position.set(drag.x,under,drag.z);pool.rotation.y=.05*sin(time*.4);
  // Rings run out from it when it sinks, and in to it when it draws the light together.
  ring.value.y=ease(ring.value.y,down?1-ramp(.5,1,ash):kind==='rise'?.8*(1-ramp(.8,1,wind)):(kind==='glare'||kind==='unrest')&&!hit?-wind:hit?.8:.12,8);ring.value.x+=dt*(ring.value.y<0?-9:7);
  if(down){const k=ramp(.34,1,ash),b=stars[0];b.position.set(.05*sin(time*2.1),under+.1+2.5*k*k,.05*cos(time*1.7));b.scale.setScalar(max(NONE,1.7*ramp(.28,.5,ash)*(1-ramp(.82,1,ash))));b.rotation.set(0,time*1.5,0)}
  flash=hurt>flash?hurt:max(0,flash-dt*6);
  // The robe goes dark while the light gathers in its hands.
  const spent=p.act.spent?.35:1,want=down?.8*(1-ramp(.45,1,ash)*.75):limp?.3+.4*(sin(time*23)+sin(time*13.7)>.4?1:0):.62+.1*breath+.18*rage+(list?.45*wind*spent+.5*strike:0),dress=down?.6*(1-.7*ash):limp?.2+.2*(sin(time*19)>.3?1:0):kind==='glare'||kind==='unrest'?(hit?1.7:mix(.58,.07,ramp(.1,.85,wind))*(p.act.spent?1.4:1)):.58+.1*breath+.16*rage+(kind==='voice'?.3*ramp(.1,.5,wind)*(1+.3*sin(time*7.3)):list?-.12*wind*spent:0);
  shine=ease(shine,want,9);cloth=ease(cloth,dress,hit?26:8);glow.value=shine;robe.value=cloth;hush.value=ease(hush.value,kind==='glare'&&!hit?wind:down?wind:0,8);
  flow.value=(flow.value+dt*(1+1.6*(limp||down?1:0)+.6*rage+(kind==='voice'?.8:0)))%1000;climb.value=(climb.value+dt*(limp||down?.2:1+.7*rage+(list?1.4*wind:0)))%1000;
  m.emissive.setRGB(.16*flash,.13*flash,.09*flash);
  if(whip){p.mark(p.weapon,arms[0].hand,-.16,0,0);p.weaponTip.position.copy(lash[LINKS-1].position).multiplyScalar(TALL);p.weaponTip.updateMatrixWorld()}
  else{const h=cast?a:arms[0];p.mark(p.weapon,h.fore,h.s*.2,0,0);p.mark(p.weaponTip,h.hand,h.s*.24,-.03,0)}
 }};
}
