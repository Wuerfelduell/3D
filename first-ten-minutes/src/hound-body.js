import * as T from 'three';
import {Cutter,PI,tau,sin,cos,abs,max,min,exp,clamp,mix,ramp,vec,shade,leather,bulb,iron} from './cast-mesh.js';

// Shape and coat of the fog hound. hound.js moves the joints made in here. One
// closed skin runs from the rump to the nose, the coat stands on it as cards
// with strands cut out of them, and everything is one draw call.
const pelt=(c,m=1)=>shade(c,m,.85,0,5),HIDE=pelt(0x20262f),DARK=pelt(0x0d0f16),MOSS=pelt(0x574d2c),RUST=pelt(0x5a3324),TEAL=pelt(0x1c4b47),PALE=pelt(0x3c4b50),WISP=pelt(0x6f9695);
const TOOTH=shade(0xf0e6c6,1,.28,.02,0,.2),CLAW=shade(0xc9bfa2,1,.32,.03,0,.1),GUM=shade(0x5a2028,.9,.25,0,12),TONGUE=shade(0x6e2b34,1,.28,0,12),NOSE=shade(0x14141a,1,.22,.05,0),LID=shade(0x0b0d12,1,.5),EYE=bulb(0x35f0c2,2.6),SEAL=bulb(0x5fe892,.95);
const blend=(a,b,k)=>({...a,r:mix(a.r,b.r,k),g:mix(a.g,b.g,k),b:mix(a.b,b.b,k)});
// Negative light marks where the body comes apart into fog, 0 solid to -1 gone.
const fade=(c,k)=>k>.01?{...c,emit:-clamp(k)}:c;

// r combed hair along v, g strands for the cards (root at v 0), b clouds, a grain.
function peltTexture(){
 const N=256;let seed=90211;const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const dots=Float32Array.from({length:4096},random),out=new Uint8Array(N*N*4),cut=new Float32Array(N*N);
 const noise=(x,y,p,q,o)=>{const a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b,s=u*u*(3-2*u),t=v*v*(3-2*v),d=(i,j)=>dots[((i%p+p)%p*37+(j%q+q)%q*101+o)&4095];return mix(mix(d(a,b),d(a+1,b),s),mix(d(a,b+1),d(a+1,b+1),s),t)};
 // Four locks side by side, each of a dozen strands that lean and thin out.
 for(let lock=0;lock<4;lock++)for(let k=0;k<13;k++){
  const x0=(lock+.12+.76*(k+.5)/13)*64,lean=(random()-.5)*20-(k-6)*1.1,curl=(random()-.5)*9,long=(.55+.45*random())*(1-.25*abs(k-6)/6),w0=2.7+1.9*random();
  const from=Math.floor(26*random());for(let y=from;y<N;y++){
   const t=y/N/long;if(t>1)break;const x=x0+lean*t*t+curl*sin(t*4+k),w=max(.8,w0*(1-t**1.7)*min(1,.25+(y-from)/30));
   for(let i=Math.floor(x-w*2);i<=x+w*2;i++){if(i<lock*64||i>=lock*64+64)continue;const q=clamp(1-abs(i-x)/(w*2));if(q>cut[y*N+i])cut[y*N+i]=q}
  }
 }
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const u=x/N,v=y/N,i=(y*N+x)*4;let hair=0,cloud=0;
  for(let o=0;o<3;o++){hair+=noise(u*(32<<o)+1.6*sin(tau*v),v*(3<<o),32<<o,3<<o,o*577)*[.42,.36,.22][o]}
  for(let o=0;o<4;o++)cloud+=noise(u*(5<<o),v*(5<<o),5<<o,5<<o,o*911+7)*[.44,.28,.18,.1][o];
  out[i]=255*clamp((hair-.5)*2.4+.5);out[i+1]=255*cut[y*N+x];out[i+2]=255*clamp((cloud-.5)*1.9+.5);out[i+3]=255*random();
 }
 const t=new T.DataTexture(out,N,N);t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true;return t;
}
let coat;
// veil: gone into the fog, flash: a fresh blow, charge: light in the throat
// before an attack, rage: the second half of the fight, blow: how the hair is
// thrown about, lung: how far the ribs are blown up.
export function coatMaterial(){
 if(coat)return coat;
 const val=v=>({value:v}),u={pelt:val(peltTexture()),veil:val(0),flash:val(0),drift:val(0),charge:val(0),rage:val(0),lung:val(0),blow:val(vec())};
 coat=new T.MeshStandardMaterial({vertexColors:true,metalness:0,roughness:.8,envMapIntensity:.55});coat.name='Nebelhund';coat.userData.u=u;
 coat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,u);
  s.vertexShader='attribute vec4 tailoring;varying vec4 vTrim;varying vec2 vWeave;varying vec3 vRest;uniform float drift,lung;uniform vec3 blow;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vTrim=tailoring;vWeave=uv;vRest=position;
   transformed+=normal*lung*.016*smoothstep(-.2,.12,position.z)*smoothstep(.56,.3,position.z)*step(4.5,tailoring.z);
   if(tailoring.z>9.5&&tailoring.z<11.){
    // Hair hangs back behind every movement and never lies quite still.
    float loose=uv.y*uv.y*tailoring.y;
    transformed+=(blow+vec3(.13,.07,.1)*sin(vec3(2.3,3.1,1.9)*drift+position.zxz*vec3(9.,17.,6.)))*loose;
   }`);
  s.fragmentShader='uniform sampler2D pelt;uniform float veil,flash,drift,charge,rage;varying vec4 vTrim;varying vec2 vWeave;varying vec3 vRest;\n'+s.fragmentShader
   .replace('#include <color_fragment>',`#include <color_fragment>
    float kind=vTrim.z;bool card=kind>9.5&&kind<11.,fur=kind>4.5&&kind<9.;
    vec4 comb=texture2D(pelt,vWeave);float strand=0.;
    if(card){
     if(comb.g<.3)discard;
     strand=texture2D(pelt,vWeave*vec2(2.7,.4)+vRest.zz*.7).r;
     diffuseColor.rgb*=(.4+.6*smoothstep(0.,.8,vWeave.y))*(.2+1.35*strand);
    }else if(fur){
     strand=comb.r;float broad=texture2D(pelt,vWeave*.17).b;
     diffuseColor.rgb*=(.2+1.15*strand)*(.5+.8*broad);
    }
    totalEmissiveRadiance+=diffuseColor.rgb*max(0.,vTrim.w);`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=card?.9-.3*strand*strand:fur?.9-.4*strand*strand:vTrim.x;')
   .replace('#include <metalnessmap_fragment>','float metalnessFactor=card||fur?0.:vTrim.y;')
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    if(fur){vec3 px=dFdx(vViewPosition),py=dFdy(vViewPosition),ex=cross(py,normal),ey=cross(normal,px);float area=dot(px,ex);
     normal=normalize(abs(area)*normal-sign(area)*.0042*(dFdx(strand)*ex+dFdy(strand)*ey));}`)
   // Cards are lit with the normal of the skin, so many are seen edge-on: without this they would shine like slate.
   .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\n if(card||fur)material.specularF90=card?.12:.45;')
   .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n if(card)reflectedLight.indirectSpecular*=.05+.4*vWeave.y*strand;')
   .replace('#include <opaque_fragment>',`
    float edge=(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.))*(card?.1+.6*vWeave.y*vWeave.y:1.);vec3 upward=normal*mat3(viewMatrix);
    vec3 teal=vec3(.1,.62,.5);
    // Wet hair takes the light of the sky along every edge.
    if(card||fur)outgoingLight+=vec3(.085,.155,.17)*(edge*edge*(.5+.5*upward.y)*(.2+1.3*strand)+.03*max(0.,upward.y)*strand*strand);
    // Between the ribs it is hollow, and what is in there glows.
    if(fur){float gap=clamp((kind-5.)*2.3,0.,1.);outgoingLight+=teal*gap*gap*(.035+(rage*.85+charge*.3)*(.7+.3*sin(drift*5.+vRest.z*9.)))*(.4+.6*strand);}
    // Deep in the throat it is brightest, the teeth stand dark and white in front of it.
    if(kind>11.)outgoingLight+=teal*(charge*.75+rage*.2)*smoothstep(1.2,.94,vRest.z)*(.4+.6*texture2D(pelt,vRest.xz*2.+vec2(0.,-.5)*drift).b);
    if(vTrim.w<0.){
     float curl=texture2D(pelt,vWeave*.31+vec2(.02,-.07)*drift).b*.6+texture2D(pelt,vRest.zy*.9+vec2(.1,-.13)*drift).b*.4;
     float grit=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))-.5;
     float left=(curl-.45)*2.3+.96+vTrim.w*1.7+grit*.11;
     if(left<0.)discard;
     // The torn edge glows like fog in front of a lamp.
     outgoingLight=mix(outgoingLight,vec3(.06,.135,.14),(1.-smoothstep(0.,.34,left))*.6)-vTrim.w*vec3(.004,.018,.019);
    }
    if(vTrim.w<.5&&veil>.01){
     float smoke=texture2D(pelt,vRest.zy*.55+vRest.x*.4).b*.7+comb.r*.3,gone=smoke*1.5-.3-veil*1.3+.14;
     if(gone<0.)discard;outgoingLight+=vec3(.2,.42,.4)*(1.-smoothstep(0.,.16,gone));
    }
    outgoingLight+=vec3(1.15,.72,.38)*flash*(.04+1.3*edge*edge*edge+.3*strand*edge);
    #include <opaque_fragment>`);
 };
 coat.customProgramCacheKey=()=>'nebelhund';
 return coat;
}

// Centre line and half measures of the skin: where along the body, height of
// the centre, tilt of the ring, half width, up, down.
const LINE=[[-.81,.9,0,.03,.03,.035],[-.77,.915,0,.082,.066,.085],[-.68,.945,.03,.134,.108,.15],[-.54,.962,.02,.158,.124,.182],[-.4,.972,0,.142,.12,.165],[-.26,.984,0,.112,.112,.13],[-.13,.988,0,.106,.115,.118],[0,.984,0,.134,.136,.158],[.13,.975,0,.166,.165,.228],[.26,.968,0,.186,.194,.285],[.38,.976,.06,.182,.212,.292],[.49,1.0,.22,.158,.197,.252],[.58,1.047,.46,.128,.166,.2],[.67,1.108,.62,.106,.138,.163],[.76,1.172,.64,.094,.117,.134],[.84,1.232,.5,.0895,.098,.112],[.91,1.281,.22,.1,.084,.1],[.97,1.297,.03,.108,.074,.086],[1.03,1.29,-.12,.093,.061,.074],[1.085,1.27,-.17,.068,.05,.062],[1.15,1.25,-.12,.053,.041,.05],[1.24,1.236,-.08,.0475,.036,.0435],[1.31,1.227,-.05,.0445,.034,.038],[1.355,1.221,0,.034,.027,.03],[1.378,1.216,0,.009,.008,.009]];
function line(z,k){
 let i=0;while(i<LINE.length-2&&LINE[i+1][0]<z)i++;const a=LINE[i],b=LINE[i+1],h=b[0]-a[0],u=clamp((z-a[0])/h),m=i?(b[k]-LINE[i-1][k])/(b[0]-LINE[i-1][0]):0,q=i<LINE.length-2?(LINE[i+2][k]-a[k])/(LINE[i+2][0]-a[0]):0;
 return a[k]+(b[k]-a[k])*u*u*(3-2*u)+m*h*u*(1-u)**2-q*h*u*u*(1-u);
}
const bump=(x,m,w)=>exp(-(((x-m)/w)**2)),RIB=z=>ramp(-.16,-.04,z)*(1-ramp(.36,.5,z));
// How deep the skin has sunk between two ribs, 0 to 1. The ribs slant backwards.
const between=(z,s,k)=>RIB(z)*ramp(.38,.72,abs(s))*(1-ramp(.45,.75,k))*(1-.5*ramp(-.55,-.9,k))*(.5-.5*sin((z+.05*k)*74));
// A point of the skin. a runs round the body, 0 on the back.
function skin(z,a){
 const s=sin(a),k=cos(a),[y,tilt,rx,up,low]=[1,2,3,4,5].map(i=>line(z,i)),S=abs(s);let x=rx*s,h=k>0?up*k:low*k,out=0;
 // Backbone, ribs, shoulder blades, hip bones.
 if(k>.72&&z<.86)h+=.013*(k-.72)*3.6*(.55+.45*sin(z*62));
 out-=.0145*between(z,s,k);
 out+=.02*bump(z,.36,.085)*bump(k,.55,.32)*ramp(.2,.6,S)+.018*bump(z,-.6,.07)*bump(k,.62,.22)*ramp(.3,.6,S);
 out-=.016*bump(z,-.22,.1)*bump(k,0,.5)*S;
 // Sinews of the neck.
 out+=.007*bump(z,.7,.13)*sin(a*7+z*9)*S;
 // Skull: heavy brow, sunken eyes, cheekbones, a muzzle creased by snarling.
 out+=.017*bump(z,1.012,.03)*bump(k,.6,.24)*ramp(.4,.8,S)-.02*bump(z,1.052,.026)*bump(k,.3,.26)*S+.012*bump(z,.985,.045)*bump(k,-.12,.3)*S;
 out+=.0055*bump(z,1.285,.03)*bump(k,-.4,.4)*S+.0042*ramp(1.07,1.1,z)*(1-ramp(1.2,1.26,z))*sin(z*230)*ramp(-.1,.6,k);
 h-=.006*bump(z,.98,.05)*bump(k,1,.1);
 const low_=z>.99&&k<-.5?-low*.6-.004:null;if(low_!==null)h=mix(h,max(h,low_),ramp(.99,1.03,z));
 x+=out*s;h+=out*k*.8;
 return [x,y+h*cos(tilt),z-h*sin(tilt)];
}
const e=.004;
function normalAt(z,a){const p=vec(...skin(z,a)),q=vec(...skin(z+e,a)).sub(p),r=vec(...skin(z,a+.02)).sub(p),n=q.cross(r).normalize();n.negate();const c=vec(p.x,p.y-line(z,1),0);return n.dot(c)<0?n.negate():n}

export function buildHound(){
 const c=new Cutter(),j=(p,...a)=>c.joint(p,...a),root=c.bones[0];
 const hips=j(root,0,.9,-.5,'hips'),spine=j(hips,0,.94,-.05,'spine'),chest=j(spine,0,.93,.34,'chest');
 const neck=j(chest,0,1.04,.58,'neck'),head=j(neck,0,1.25,.86,'head'),jaw=j(head,0,1.2,.9,'jaw');
 const ears=[-1,1].map(s=>j(head,s*.062,1.345,.9,'ear'));
 const tails=[];let last=hips;
 for(let i=0;i<4;i++){last=j(last,0,.93-.05*i,-.68-.18*i,'tail');tails.push(last)}
 const legs=[];
 for(const front of [true,false])for(const s of [-1,1]){
  const x=s*(front?.18:.165),a=front?j(chest,x,.86,.37,'shoulder'):j(hips,x,.86,-.47,'thigh'),b=front?j(a,x,.5,.29,'elbow'):j(a,x*1.05,.54,-.31,'knee'),d=front?j(b,x,.17,.39,'wrist'):j(b,x*1.05,.29,-.66,'hock');
  legs.push({s,front,a,b,d,x,paw:front?.43:-.55,ankle:front?[.17,-.04]:[.29,-.11],rest:[front?[-.36,-.08]:[-.32,.16],front?[-.33,.1]:[-.25,-.35]]});
 }
 // Which two joints hold a place along the body, and how much the second one has.
 const holds=z=>z<-.1?[spine,hips,clamp((-.1-z)/.32)]:z<.4?[spine,chest,clamp((z-.12)/.24)]:z<.74?[chest,neck,ramp(.44,.68,z)]:[neck,head,ramp(.78,.92,z)];
 const tied=(p,z,l=1)=>{const [a,b,w]=holds(z);c.bind(a);return [p[0],p[1],p[2],l,b.index,w]};
 let n=4211;const random=()=>{n=(n*16807+11)%2147483647;return n/2147483647};

 // ---- Skin
 const zs=[];for(let z=-.81;z<1.378;)zs.push(z),z+=z<-.77?.02:z<-.14?.05:z<.46?.0212:z<.86?.036:z<1.0?.024:z<1.09?.0165:.0225;zs.push(1.378);
 const N=22,tone=(z,a)=>{
  const s=abs(sin(a)),k=cos(a),gap=between(z,sin(a),k),ridge=RIB(z)*ramp(.4,.75,s)*(1-gap)*ramp(-.75,.0,k);
  if(z>1.0&&k<-.72)return GUM;
  let q=blend(HIDE,DARK,clamp(.75*ramp(.2,.85,k)+.5*ramp(-.2,-.8,k)));
  // Moss and rust run along the ribs and up the brow, cold green over the haunch.
  q=blend(q,MOSS,.8*ridge*(.6+.4*sin(z*31+a*3)));q=blend(q,RUST,.65*ridge*ramp(.2,.5,k)+.35*bump(z,.36,.09)*bump(k,.7,.2));
  q=blend(q,TEAL,.42*ramp(-.2,-.6,z)*(1-.6*ramp(.4,.9,k)));q=blend(q,DARK,.8*gap);
  if(z>.95){q=blend(q,MOSS,.6*bump(z,1.02,.05)*bump(k,.75,.25));q=blend(q,DARK,.75*ramp(1.12,1.3,z)+.7*bump(z,1.05,.03)*bump(k,.3,.25)*s)}
  q={...q,surface:5+.45*gap};return fade(q,ramp(-.26,-.8,z)*(.66+.16*k));
 };
 c.grid(zs.length-1,N,(m,i)=>{
  const z=zs[m],a=i/N*tau,k=cos(a),gap=between(z,sin(a),k),dark=1-.45*gap-.3*ramp(-.3,-1,k)-.35*bump(z,1.05,.028)*bump(k,.3,.25);
  return tied(skin(z,a),z,dark);
 },(m,i)=>tone(zs[m],i/N*tau),true,true,(m,i)=>[(i<=N/2?i:N-i)/N*2.7*(zs[m]>.95?.55:1),-zs[m]*2.3]);

 // ---- Limbs. Rows: sideways share, height, along, half width, half depth in front and behind, weights of the lower joints.
 const FRONT=[[.5,1.1,.33,.02,.035,.035,0,0],[.74,1.02,.345,.055,.095,.09,0,0],[.9,.92,.36,.073,.118,.118,0,0],[.99,.82,.362,.069,.1,.118,0,0],[1.03,.72,.34,.055,.074,.1,0,0],[1.03,.63,.315,.044,.056,.076,.1,0],[1.01,.55,.292,.039,.044,.066,.42,0],[1,.49,.296,.036,.043,.05,.8,0],[.99,.41,.32,.031,.038,.034,1,0],[.98,.32,.348,.0255,.029,.027,1,0],[.98,.24,.371,.024,.026,.026,.96,.04],[.99,.18,.387,.0295,.032,.03,.6,.4],[1,.135,.4,.027,.031,.027,.12,.88],[1,.085,.414,.027,.031,.028,0,1],[1,.045,.43,.036,.034,.04,0,1]];
 const HIND=[[.4,1.08,-.5,.025,.045,.045,0,0],[.76,1.0,-.505,.08,.122,.125,0,0],[.96,.9,-.49,.094,.146,.155,0,0],[1.04,.79,-.452,.085,.132,.142,0,0],[1.08,.69,-.4,.067,.1,.112,0,0],[1.08,.61,-.352,.051,.066,.083,.08,0],[1.06,.548,-.322,.045,.05,.07,.42,0],[1.05,.5,-.362,.041,.047,.052,.8,0],[1.05,.44,-.445,.035,.041,.041,1,0],[1.05,.375,-.54,.0265,.031,.03,1,0],[1.05,.32,-.622,.022,.024,.032,.95,.05],[1.05,.285,-.664,.0265,.027,.04,.6,.4],[1.05,.235,-.65,.024,.027,.026,.12,.88],[1.05,.15,-.61,.0215,.025,.022,0,1],[1.05,.085,-.575,.026,.031,.028,0,1],[1.05,.045,-.55,.036,.036,.04,0,1]];
 const limb=(l,at,ang,out=0)=>{
  const R=l.front?FRONT:HIND,q=clamp(at,0,R.length-1.0001),i=Math.floor(q),f=q-i,P=k=>R[clamp(k,0,R.length-1)],g=k=>{const [a,b,d,h]=[P(i-1)[k],P(i)[k],P(i+1)[k],P(i+2)[k]];return b+.5*f*(d-a+f*(2*a-5*b+4*d-h+f*(3*(b-d)+h-a)))};
  const [w,y,z,rx,fr,bk]=[0,1,2,3,4,5].map(g),dy=P(i+1)[1]-P(i)[1],dz=P(i+1)[2]-P(i)[2],len=Math.hypot(dy,dz),s=sin(ang),k=cos(ang),r=(k>0?fr:bk)*k+out*k;
  return [l.x*w+(rx+out)*s,y+r*dz/len,z-r*dy/len,mix(.62,1,ramp(-.2,.5,s*l.s))*(1-.2*max(0,-k)),l.b.index,mix(P(i)[6],P(i+1)[6],f),l.d.index,mix(P(i)[7],P(i+1)[7],f)];
 };
 for(const l of legs){
  const R=l.front?FRONT:HIND,m=(R.length-1)*2-3,n=11,at=q=>q<1?0:q>m-1?R.length-1:(q-1)/(m-2)*(R.length-1);
  const color=(q,i)=>{const h=at(q)/(R.length-1),k=cos(i/n*tau);let t=blend(HIDE,DARK,clamp(.25+1.1*h-.2*k));if(l.front)return blend(t,RUST,.5*bump(h,.22,.12)*ramp(0,.8,k));t=blend(t,TEAL,.35*(1-h));return fade(t,h<.45?.5-.35*h:.36*(1-ramp(.45,.8,h)))};
  c.bind(l.a);c.grid(m,n,(q,i)=>{const p=limb(l,at(q),i/n*tau);return p},color,true,true,(q,i)=>[(i<=n/2?i:n-i)/n*.9,at(q)*.17]);
  // Paws: four knuckled toes, and claws that click on the stones.
  c.bind(l.d);const px=l.front?l.x:l.x*1.05,z1=l.paw;
  c.ball(px,.042,z1+.035,.05,.036,.07,DARK,10,5);
  for(let i=0;i<4;i++){
   const u=(i-1.5)*.027,far=z1+.108-.012*abs(i-1.5);
   c.pipe([[px+u*.8,.05,z1+.045,.016],[px+u,.052,far-.008,.0185],[px+u*1.1,.03,far+.03,.0165],[px+u*1.12,.02,far+.042,.008]],.016,DARK,6);
   c.pipe([[px+u*1.1,.034,far+.03,.0085],[px+u*1.16,.029,far+.062,.006],[px+u*1.18,.004,far+.083,.0007]],.008,CLAW,5);
  }
 }

 // ---- Head
 c.bind(head);
 for(const s of [-1,1]){
  // Almond eyes under a hard lid.
  c.ball(s*.0705,1.294,1.047,.024,.022,.022,LID,9,5);
  c.ball(s*.0765,1.296,1.056,.0165,.0092,.0165,EYE,10,5,p=>{p[1]+=.22*(p[2]-1.056)*-1+(p[0]*s-.0765)*.35;return p});
  c.pipe([[s*.034,1.306,1.092,.009],[s*.066,1.318,1.069,.0125],[s*.095,1.316,1.03,.012],[s*.106,1.302,.992,.007]],.012,blend(DARK,MOSS,.3),6);
  c.pipe([[s*.05,1.277,1.09,.006],[s*.08,1.28,1.058,.0075],[s*.097,1.284,1.02,.006]],.007,DARK,5);
  // Nostrils and wet nose.
  c.ball(s*.0125,1.224,1.374,.0155,.0165,.014,NOSE,8,5);
  // Tall torn ears, open to the front.
  const E=ears[s<0?0:1];c.bind(E);
  const ear=(u,v,o=0)=>{const w=.056*(1-u**1.9)*(1-.22*max(0,sin(u*11+s))),x=s*(.066+.05*u+.012*u*u)+v*w*(1-.2*u),y=1.328+.185*u-.012*abs(v)*(1-u),z=.915-.07*u-.045*u*u-.034*(1-v*v)*(1-.7*u)-o;return [x,y,z,(o?1:.55)+.45*abs(v)]};
  c.grid(6,6,(m,i)=>ear(m/6,i/3-1),(m,i)=>blend(blend(DARK,GUM,.3),MOSS,.15*abs(i/3-1)),false,false,(m,i)=>[i/9,m/5]);
  c.grid(6,6,(m,i)=>ear(m/6,i/3-1,.008+.006*(1-m/6)),blend(HIDE,DARK,.4),false,true,(m,i)=>[i/9,m/5]);
  c.bind(head);
  // Black lips drawn back over the gums, and more teeth than there should be.
  c.pipe([[s*.071,1.214,1.0,.008],[s*.062,1.208,1.06,.0085],[s*.052,1.203,1.14,.0078],[s*.047,1.198,1.22,.007],[s*.043,1.196,1.29,.0075],[s*.027,1.198,1.342,.007],[0,1.2,1.358,.006]],.008,shade(DARK,.7,.3),5);
  c.pipe([[s*.058,1.202,1.03],[s*.049,1.197,1.14],[s*.043,1.192,1.24],[s*.036,1.191,1.305],[s*.012,1.193,1.342]],.0075,GUM,5);
  const tooth=(x,y,z,l,r,up,lean=0)=>c.pipe([[x,y,z,r],[x*1.03,y+up*l*.5,z+.006+lean*.5,r*.72],[x*.98,y+up*l,z+lean-.004,r*.08]],r,TOOTH,5);
  [[1.045,.03,.0088],[1.078,.034,.0092],[1.112,.029,.008],[1.143,.026,.0072],[1.172,.03,.007],[1.2,.024,.0065],[1.232,.034,.007],[1.29,.076,.0112],[1.322,.03,.0062]].forEach(([z,l,r],i)=>tooth(s*mix(.056,.036,ramp(1.03,1.31,z)),1.199,z,l*(.92+.16*random()),r,-1,i===7?-.012:0));
  tooth(s*.0085,1.199,1.343,.021,.0055,-1);
  c.bind(jaw);
  [[1.06,.03,.0085],[1.093,.034,.0085],[1.127,.027,.0075],[1.158,.024,.007],[1.186,.027,.007],[1.216,.02,.006],[1.262,.066,.0105],[1.292,.022,.0055]].forEach(([z,l,r],i)=>tooth(s*mix(.05,.027,ramp(1.03,1.3,z)),1.17,z,l*(.92+.16*random()),r,1,i===6?-.01:0));
  c.pipe([[s*.066,1.178,.97,.008],[s*.057,1.176,1.05,.008],[s*.046,1.172,1.15,.007],[s*.036,1.171,1.25,.0065],[s*.018,1.173,1.308,.006],[0,1.174,1.318,.0055]],.007,shade(DARK,.7,.3),5);
  c.bind(head);
 }
 c.ball(0,1.232,1.372,.018,.012,.014,NOSE,8,4);
 // Lower jaw, tongue and the hollow of the throat.
 c.bind(jaw);
 const JAW=[[.84,1.2,.06,.045],[.9,1.183,.078,.05],[.97,1.166,.073,.038],[1.05,1.156,.058,.029],[1.14,1.15,.046,.025],[1.23,1.149,.037,.0225],[1.29,1.153,.027,.019],[1.322,1.16,.01,.009]];
 c.grid(7,14,(m,i,u)=>{const [z,y,rx,ry]=JAW[m],a=u*tau,k=cos(a);return [rx*sin(a),y+ry*(k>0?.72:1)*k,z,k<-.3?.6:1]},(m,i,u)=>cos(u*tau)>.45&&m>0?GUM:blend(HIDE,DARK,.5+.06*m),true,true,(m,i)=>[(i<=7?i:14-i)/14,-JAW[m][0]*2.3]);
 c.grid(5,4,(m,i,u,v)=>{const e=2*u-1,w=mix(.036,.021,v)*(1-.6*ramp(.8,1,v));return [w*e,1.176+.014*sin(v*PI)-.007*(1-e*e)+.004*v,.96+.31*v,.7+.4*v]},TONGUE,false,true);
 c.ball(0,1.2,.945,.05,.022,.045,shade(GUM,.45),8,4);

 // ---- Collar with the seal of the choir
 c.bind(neck);
 const col=(a,o=0)=>{const p=skin(.655,a),q=normalAt(.655,a);return [p[0]+q.x*o,p[1]+q.y*o,p[2]+q.z*o]};
 c.grid(16,3,(m,i)=>{const a=m/16*tau,w=(i/3-.5)*.046,p=col(a,[.004,.013,.013,.004][i]);return [p[0],p[1]+w*.62,p[2]+w*.8,i%3?1:.6]},leather(0x54301f),false,false);
 for(let i=0;i<10;i++){const p=col((i+.5)/10*tau,.014);c.ball(p[0],p[1],p[2],.0085,.0085,.0085,shade(0x8f8a78,1,.3,.6,0),6,3)}
 const m0=col(PI,.055);c.pipe([[0,m0[1],m0[2]],[0,m0[1]-.03,m0[2]+.006]],.005,iron,4);
 const my=m0[1]-.062,mz=m0[2]+.012;c.ball(0,my,mz,.04,.04,.01,shade(0x4b4a48,1,.35,.6,0),14,4);
 c.pipe(Array.from({length:13},(_,i)=>[.028*sin(i/12*tau),my+.028*cos(i/12*tau),mz+.0085]),.0035,SEAL,4,false);c.ball(0,my,mz+.009,.0165,.0085,.004,SEAL,8,4);c.ball(0,my,mz+.0125,.005,.0065,.003,LID,6,3);

 // ---- Tail: a rope of fog that never quite takes shape
 for(let i=0;i<4;i++){
  c.bind(tails[i]);const z=-.68-.18*i,y=.93-.05*i,q=[.052,.045,.036,.024][i],e=[.045,.036,.024,.004][i];
  c.pipe([[0,y+.005,z+.04,q],[0,y-.022,z-.08,(q+e)/2],[0,y-.05,z-.19,e]],q,m=>fade(TEAL,.4+.13*i+.05*m),8);
 }

 // ---- Coat. Every tuft is a bent card with strands on it.
 const solid=c.indices.length,hairs=[];
 const tuft=(p,N,D,len,wide,{lift=.3,sag=.15,color=HIDE,gone=0,skin:[a,b,w]=[c.bones[c.active],null,0],turn=0}={})=>{
  const n0=N.clone().normalize(),d=D.clone().addScaledVector(n0,-D.dot(n0)*.9).normalize(),side=vec().crossVectors(d,n0).normalize();
  if(turn)side.applyAxisAngle(d,turn);
  const lock=Math.floor(random()*4)/4,flip=random()>.5,rows=[];c.bind(a);
  for(let k=0;k<3;k++){
   const t=k/2,q=vec(...p).addScaledVector(d,len*t-.02).addScaledVector(n0,-.006+lift*len*t*(1.35-.6*t));q.y-=sag*len*t*t;
   const half=wide*.5*(1-.22*t),nn=n0.clone().addScaledVector(d,.35*t).add(vec(0,.25*t,0)).normalize(),row=[];
   for(const e of [-1,1]){
    row.push(c.v([q.x+side.x*half*e,q.y+side.y*half*e,q.z+side.z*half*e,1,b?.index||0,b?w:0],{...color,rough:.7,metal:len*4,surface:10,emit:-clamp(gone+.12*t*(gone>0?1:0))},[lock+.004+.242*((e>0)!==flip?1:0),.985*t+.006]));hairs.push(nn.x,nn.y,nn.z);
   }
   rows.push(row);
  }
  for(let k=0;k<2;k++){const [i,o]=[rows[k],rows[k+1]];c.indices.push(i[0],i[1],o[1],i[0],o[1],o[0],i[1],i[0],o[1],o[1],i[0],o[0])}
 };
 // On the body: at a place along it and round it, combed backwards and down.
 const back=vec(0,0,-1),onBody=(z,a,len,wide,o={})=>{const s=sin(a);tuft(skin(z,a),normalAt(z,a),(o.dir||vec(s*.25,-.35*abs(s),-1)),len,wide,{skin:holds(z),color:tone(z,a),gone:ramp(-.2,-.78,z)*.62,...o})};
 const pick=(list)=>list[Math.floor(random()*list.length)];
 const first=c.pos.length/3;
 // Mane: high and thick over the neck and withers, thinner towards the rump.
 for(let i=0;i<90;i++){const u=i/89,z=mix(.93,-.7,u**1.12),r=random()*2-1,high=ramp(.05,.5,z)*(1-ramp(.8,.95,z));onBody(z,r*mix(.34,.62,high),mix(.1,.2,high)*(.75+.6*random()),mix(.07,.105,high),{dir:vec(r*.35,.35*high,-1),lift:mix(.35,.85,high)*(1-.35*abs(r)),sag:.3*high,color:blend(pick([DARK,DARK,HIDE,DARK,TEAL,HIDE]),PALE,.2*random()),turn:(random()-.5)*.8})}
 // Sides of the neck and the cheeks.
 for(let i=0;i<54;i++){const s=i%2?1:-1,u=random(),z=mix(.44,.95,u);onBody(z,s*mix(.7,2.3,random()),.1+.09*random(),.075,{lift:.28,sag:.45,dir:vec(s*.2,-.5,-.9),color:blend(pick([DARK,HIDE,HIDE]),MOSS,.25*random()),turn:(random()-.5)*.5})}
 // Throat and chest hang down in wet points.
 for(let i=0;i<52;i++){const r=random()*2-1,z=mix(.32,.84,random());if(abs(r)<.35&&z>.58&&z<.82)continue;onBody(z,PI+r*.85,.12+.13*random(),.075,{dir:vec(r*.15,-1,-.45),lift:.35,sag:.8,color:pick([DARK,HIDE,DARK,PALE]),turn:(random()-.5)*1.4})}
 // Shoulder and haunch.
 for(const l of legs)for(let i=0;i<24;i++){
  const at=l.front?mix(1,4.6,random()):mix(1,5,random()),g=l.s*mix(.25,2.7,random()),p=limb(l,at,g),q=limb(l,at,g,.02),h=at/5;
  tuft(p.slice(0,3),vec(q[0]-p[0],q[1]-p[1],q[2]-p[2]),vec(0,-.85,l.front?-.5:-.7),.07+.07*random(),.06,{lift:.22,sag:.1,skin:[l.a,l.b,p[5]],color:l.front?blend(pick([DARK,HIDE]),RUST,.3*random()):blend(pick([DARK,HIDE]),TEAL,.6*random()),gone:l.front?0:.46-.12*h,turn:(random()-.5)*.4});
 }
 // Feathers behind elbows and hocks.
 for(const l of legs)for(let i=0;i<8;i++){const at=(l.front?5:5.6)+i*.62,p=limb(l,at,PI+(random()-.5)*.9),k=p[5];tuft(p.slice(0,3),vec((random()-.5)*.8,0,-1),vec(0,-1,-.35),.075+.05*random(),.05,{lift:.45,sag:.1,skin:k>.5?[l.b,l.a,1-k]:[l.a,l.b,k],color:pick([DARK,HIDE]),gone:l.front?0:.3})}
 // Belly.
 for(let i=0;i<26;i++){const z=mix(-.6,.34,random()),r=random()*2-1;onBody(z,PI+r*.7,.07+.09*random(),.06,{dir:vec(0,-1,-.5),lift:.4,sag:.8,color:pick([DARK,HIDE,PALE]),turn:(random()-.5)*1.2})}
 // Jaw and the back of the ears.
 for(const s of [-1,1]){for(let i=0;i<8;i++){c.bind(jaw);const z=.87+.028*i;tuft([s*mix(.07,.045,i/8),1.165-.002*i,z],vec(s,-.5,0),vec(0,-.7,-.8),.06+.05*random(),.05,{lift:.3,sag:.3,color:pick([DARK,HIDE])})}
  for(let i=0;i<4;i++)tuft([s*(.055+.012*i),1.34+.012*i,.885-.006*i],vec(s*.2,.4,-1),vec(s*.3,.6,-.8),.07,.05,{lift:.3,sag:0,skin:[ears[s<0?0:1],null,0],color:DARK})}
 // Tail plume.
 for(let i=0;i<38;i++){const u=i/37,k=min(3,Math.floor(u*4)),f=u*4-k,z=-.66-.18*(k+f*.98),y=.94-.05*(k+f),a=random()*tau,w=1-.4*u;tuft([.035*w*sin(a),y+.035*w*cos(a),z],vec(sin(a),cos(a),0),vec(0,-.25,-1),(.17+.13*random())*w,.1,{lift:.3,sag:.35,skin:[tails[min(3,k)],null,0],color:blend(TEAL,WISP,.55*random()),gone:.34+.3*u,turn:random()})}

 // A broad muzzle: seen from the front it has to hold all those teeth.
 for(let i=0;i<c.pos.length;i+=3)if(c.pos[i+1]>1.08)c.pos[i]*=1+.24*ramp(1.0,1.12,c.pos[i+2])+.07*ramp(.8,.98,c.pos[i+2]);
 const mesh=c.finish();mesh.material=coatMaterial();
 // Hair is lit like the skin it grows from.
 const normal=mesh.geometry.attributes.normal;for(let i=0;i<hairs.length;i+=3)normal.setXYZ(first+i/3,hairs[i],hairs[i+1],hairs[i+2]);
 mesh.boundingSphere=new T.Sphere(vec(0,.8,0),2.3);
 // Strands are too fine for the shadow map.
 const all=mesh.geometry.index.count;mesh.onBeforeShadow=(r,o,cam,s,geo)=>geo.setDrawRange(0,solid);mesh.onAfterShadow=(r,o,cam,s,geo)=>geo.setDrawRange(0,all);
 return {mesh,hips,spine,chest,neck,head,jaw,ears,tails,legs,triangles:[solid/3,all/3]};
}

// Light of the eyes: a narrow glow over each one, and the streak they leave in
// the fog when he moves fast. One draw call, all of it placed in the world.
export function eyeLight(){
 const M=13,index=[],count=8+2*M*2,at=new T.BufferAttribute(new Float32Array(count*3),3).setUsage(T.DynamicDrawUsage),way=new T.BufferAttribute(new Float32Array(count*3),3).setUsage(T.DynamicDrawUsage),info=new Float32Array(count*3);
 for(let i=0;i<2;i++){[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([x,y],k)=>info.set([x,y,0],(i*4+k)*3));const o=i*4;index.push(o,o+1,o+3,o,o+3,o+2);
  for(let k=0;k<M;k++){const q=8+i*M*2+k*2;info.set([k/(M-1),-1,1],q*3);info.set([k/(M-1),1,1],q*3+3);if(k<M-1)index.push(q,q+1,q+3,q,q+3,q+2)}}
 const g=new T.BufferGeometry();g.setAttribute('position',at);g.setAttribute('way',way);g.setAttribute('info',new T.BufferAttribute(info,3));g.setIndex(index);
 const u={blaze:{value:.5},front:{value:vec(0,0,1)}};
 const mesh=new T.Mesh(g,new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
  vertexShader:`attribute vec3 way,info;varying vec3 v;varying float face;uniform vec3 front;uniform float blaze;void main(){v=info;vec4 p=viewMatrix*vec4(position,1.);
   face=smoothstep(-.25,.35,dot(front,normalize(cameraPosition-position)));
   if(info.z<.5){p.xy+=info.xy*(.085+.06*blaze);p.xyz*=.968;}
   else{vec3 t=mat3(viewMatrix)*way,s=cross(t,p.xyz);float l=length(s);p.xyz+=(l>1e-5?s/l:vec3(0.))*info.y*.016*(1.-info.x);p.xyz*=.975;face=1.;}
   gl_Position=projectionMatrix*p;}`,
  fragmentShader:`varying vec3 v;varying float face;uniform float blaze;void main(){vec3 c=vec3(.16,1.,.78);float s;
   if(v.z<.5){float d=max(0.,1.-length(v.xy*vec2(1.,1.25)));s=d*d*d*1.35;}
   else s=(1.-v.x)*(1.-v.x)*(1.-abs(v.y))*.8;
   gl_FragColor=vec4(c*s*blaze*face*.5+vec3(.5,.6,.55)*s*s*blaze*face*.18,1.);}`}));
 mesh.frustumCulled=false;mesh.renderOrder=4;
 const trail=[[],[]];
 return {mesh,u,update(dt,spots,front,blaze,speed){
  u.blaze.value=blaze;u.front.value.copy(front);
  spots.forEach((p,i)=>{
   for(let k=0;k<4;k++)at.setXYZ(i*4+k,p.x,p.y,p.z);
   const T_=trail[i];if(!T_.length||T_[0].distanceToSquared(p)>2.2){T_.length=0;for(let k=0;k<M;k++)T_.push(p.clone())}
   // The tail end hurries after the head: long when he leaps, gone when he stands.
   T_[0].copy(p);const k=dt?1-Math.exp(-dt*62):1;for(let n=1;n<M;n++)T_[n].lerp(T_[n-1],k);
   for(let n=0;n<M;n++){const q=T_[n],a=T_[max(0,n-1)],b=T_[min(M-1,n+1)],o=8+i*M*2+n*2;at.setXYZ(o,q.x,q.y,q.z);at.setXYZ(o+1,q.x,q.y,q.z);way.setXYZ(o,a.x-b.x,a.y-b.y,a.z-b.z);way.setXYZ(o+1,a.x-b.x,a.y-b.y,a.z-b.z)}
  });at.needsUpdate=way.needsUpdate=true;
 },dispose(){g.dispose();mesh.material.dispose()}};
}
