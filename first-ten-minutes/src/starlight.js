import * as T from 'three';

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
