import * as T from 'three';
import {Cutter,PI,tau,sin,cos,abs,max,min,exp,clamp,mix,ramp,vec,shade} from './cast-mesh.js';
import {rnd} from './carve.js';

// The silver slime from Mews' bath: developing fluid that has looked into too
// many mirrors. A puddle that stands up as tall as a man, curls over like a wave,
// and carries a face that hangs upside down. Broken mirrors stick in its back.
// It looks along +Z. Same interface as createEater().
// The fourth number of a colour says how far the ripples move that part.
const MERCURY=shade(0x9b9da0,1,.2,1,10,1),DARK=shade(0x3a3d42,1,.24,1,10,1),PALE=shade(0xb9bbb4,1,.55,.12,11,.34),SOCKET=shade(0x0d0f12,1,.5,.4,11,.3),BEAD=shade(0xb9bbbc,1,.16,1,10.4,.25),CURL=shade(0x595c61,1,.2,1,10.4,1);
const GLASS=shade(0x9fb6c4,1,.08,1,12),BACKING=shade(0x4a3428,1,.7,.1,0),GILT=shade(0xc9913f,1,.34,.9,0),WORN=shade(0x74502a,1,.5,.7,0);
const blend=(a,b,k)=>({...a,r:mix(a.r,b.r,k),g:mix(a.g,b.g,k),b:mix(a.b,b.b,k),rough:mix(a.rough,b.rough,k),metal:mix(a.metal,b.metal,k)});
const spline=(rows,t)=>{const n=rows.length-1,i=min(n-1,Math.floor(t*n)),u=t*n-i,p=k=>rows[clamp(k,0,n)],[a,b,c,d]=[p(i-1),p(i),p(i+1),p(i+2)];return b.map((_,q)=>.5*(2*b[q]+(c[q]-a[q])*u+(2*a[q]-5*b[q]+4*c[q]-d[q])*u*u+(3*b[q]-a[q]-3*c[q]+d[q])*u*u*u))};

// The standing wave: height and depth of its middle line, half width, half thickness.
const WAVE=[[.015,-.02,.84,.74],[.07,-.02,.68,.58],[.22,-.02,.54,.45],[.5,-.03,.45,.36],[.82,-.06,.41,.3],[1.15,-.1,.42,.26],[1.48,-.11,.44,.225],[1.78,-.07,.41,.2],[2.01,.04,.33,.16],[2.13,.2,.24,.115],[2.11,.36,.16,.08],[2.01,.46,.085,.05],[1.87,.49,.034,.026],[1.8,.495,.005,.005]];
const RINGS=52,ROUND=56,SPINE=[0,.42,.86,1.3,1.72,2.06],ARM=[.26,.46,.66,.86,1.06,1.26],SHOULDER=1.28,DROPS=24;
// What sticks in its back: place, turn, size, the bone that carries it, and where it ends up lying.
const SHARDS=[{at:[-.27,1.8,-.2],roll:.3,w:.19,h:.42,on:4,lie:[-.52,-.38,.7]},{at:[.17,2.0,-.2],roll:-.2,w:.17,h:.46,on:4,lie:[.42,-.62,2.2]},{at:[.44,1.42,-.17],roll:-.72,w:.16,h:.36,on:3,lie:[.86,.2,-.6]},{at:[-.42,1.14,-.2],roll:.95,w:.15,h:.33,on:2,lie:[-.86,.4,1.5]}];
// Faces: the great one hangs upside down, two more come up at the sides and go under again.
const FACES=[{at:[0,1.4,.1],w:.245,h:.325,on:3,yaw:0,roll:PI,lie:[.02,.2,.4],m:[20,24]},{at:[.33,.8,.13],w:.15,h:.2,on:2,yaw:.85,roll:-.35,lie:[.62,-.12,-.8],m:[13,15]},{at:[-.33,1.0,.1],w:.155,h:.205,on:2,yaw:-.9,roll:1.9,lie:[-.55,.12,2.2],m:[13,15]}];

function build(){
 const c=new Cutter(),root=c.bones[0],random=rnd(6613),fine=Array.from({length:RINGS+1},(_,j)=>spline(WAVE,(j/RINGS)**.92));
 const run=[0];for(let j=1;j<=RINGS;j++)run.push(run[j-1]+Math.hypot(fine[j][0]-fine[j-1][0],fine[j][1]-fine[j-1][1]));
 // Bones lie flat below the root, every one is put where it belongs.
 const at=SPINE.map((h,i)=>{let j=0;while(j<RINGS&&fine[j][0]<h)j++;return {j,s:run[j],y:i?fine[j][0]:0,z:fine[j][1]}}),spine=at.map((p,i)=>c.joint(root,0,p.y,p.z,'spine'+i)),pool=c.joint(root,0,0,0,'pool'),curls=c.joint(root,0,0,0,'curls');
 const arms=[1,-1].map(s=>({s,b:ARM.map((x,i)=>c.joint(root,s*x,SHOULDER,0,'arm'+i))}));
 const chain=(bones,marks,x)=>{let i=0;while(i<marks.length-2&&marks[i+1]<x)i++;const k=ramp(marks[i],marks[i+1],x);return [bones[i+1].index,k,0,0,0,0,bones[i].index]};

 // The body: a wave that wraps forward at its edges, with streams running down it.
 const marks=at.map(p=>p.s),shape=(j,i,u)=>{
  const [y,z,rx,rn]=fine[j],a=u*tau,p=fine[max(0,j-1)],q=fine[min(RINGS,j+1)],l=Math.hypot(q[0]-p[0],q[1]-p[1]),ty=(q[0]-p[0])/l,tz=(q[1]-p[1])/l,S=sin(a),C=cos(a),mid=ramp(.3,.9,y)*(1-ramp(RINGS*.8,RINGS*.95,j));
  // Streams: ropes of fluid that wind round it, deep between and round on top.
  const w=.5*sin(a*3+y*3.1+.9*sin(y*4))+.32*sin(a*7-y*5.5+1.3*sin(a*2+y*3))+.18*sin(a*12+y*9),front=ramp(.2,.9,C)*mid,f=(1-abs(w)*1.5)*.055*(1-.72*front)*(1-.8*ramp(.6,.95,j/RINGS));
  const n=rn*C*(C>0?1-.5*mid*C*C:1)+.13*S*S*mid+f*C;
  return [(rx+f)*S,y-tz*n,z+ty*n,.62+.9*clamp(.5+f*9)-.12*front,...chain(spine,marks,run[j])];
 };
 c.grid(RINGS,ROUND,shape,(j,i,u)=>blend(DARK,MERCURY,.25+.5*ramp(.1,.8,j/RINGS)+.25*sin(u*tau*3+j*.21)));
 // The puddle it stands in, with a rounded edge.
 c.bind(pool);const edge=a=>.98+.13*sin(a*3+1)+.09*sin(a*5+.4)+.06*sin(a*9+2);
 const BANK=[[1.05,.0],[1.06,.012],[1.03,.026],[.96,.032],[.84,.034],[.7,.05],[.56,.1],[.36,.1],[.0005,.1]];c.grid(8,60,(j,i,u)=>{const a=u*tau,[k,y]=BANK[j],r=k*mix(edge(a),1,ramp(.95,.5,k));return [r*sin(a),y,r*cos(a)*.94,j<3?.7:1]},blend(DARK,MERCURY,.55));
 // Curls that rise from it and sink back.
 c.bind(curls); for(let i=0;i<7;i++){const a=i/7*tau+.35+.3*random(),R=.62+.13*random(),H=.2+.22*random(),turn=i%2?1:-1,points=Array.from({length:10},(_,k)=>{const v=k/9,o=R+.22*sin(v*2.2)-.0*v,b=a+turn*.42*v*v;return [o*sin(b),H*sin(v*2.35),o*cos(b),mix(.075,.022,v**.8)*(1+.55*ramp(.72,1,v)*(1-ramp(.95,1,v))),.7+.4*v]});c.pipe(points,.05,CURL,7)}

 // Arms of fluid, each with three long fingers.
 for(const {s,b} of arms){
  const along=x=>chain(b,ARM,x);
  c.grid(18,11,(j,i,u,v)=>{const a=u*tau,x=mix(.2,1.3,v),r=(mix(.15,.058,v**.75)+.022*sin(v*15+s)*(1-v)+.03*ramp(.8,.97,v))*(1+.12*sin(a*3+v*11))*ramp(-.03,.12,v);return [s*x,SHOULDER+r*cos(a)-.02*ramp(.3,.8,v),r*sin(a),.75+.3*sin(a*3+v*11),...along(x)]},(j)=>blend(DARK,MERCURY,.3+.04*j),true,s<0);
  for(let k=0;k<3;k++){const o=(k-1)*.05;c.grid(7,7,(j,i,u,v)=>{const a=u*tau,x=mix(1.24,1.58+(k===1?.07:0),v),r=mix(.044,.008,v**1.3)+.013*sin(v*PI*1.6)*v;return [s*x,SHOULDER+.02-.1*v*v+r*cos(a)+(k===1?.01:0),o*(1+1.5*v)+r*sin(a),.9+.2*v,...along(x)]},MERCURY,true,s<0)}
 }

 // Faces as they come up in the bath: half developed, closed at the edges.
 const hill=(x,m,w)=>{const k=(x-m)/w;return exp(-k*k)},faces=FACES.map(F=>{
  const {at:[X,Y,Z],w,h,m:[n,m]}=F,bone=c.joint(root,X,Y,Z,'face'),jaw=c.joint(bone,X,Y-h*.1,Z-.02,'jaw');
  c.grid(m,n,(j,i,u,v)=>{
   // From the middle outwards the rows bend, so the outline is an oval.
   const q=2*u-1,p=2*v-1,x=q*Math.sqrt(1-.5*p*p)*(1-.13*ramp(0,-1,p)),y=p*Math.sqrt(1-.42*q*q),r=x*x*.95+y*y*.9,e=abs(x);
   let z=.62*Math.sqrt(max(0,1-r))-.22;
   z+=.27*hill(x,0,.1+.06*ramp(.2,-.2,y))*ramp(.4,-.12,y)*ramp(-.28,-.15,y)-.27*hill(e,.36,.18)*hill(y,.14,.13)+.11*hill(e,.3,.26)*hill(y,.38-.12*e,.085)+.09*hill(e,.5,.17)*hill(y,-.1,.15)-.09*hill(e,.42,.13)*hill(y,-.42,.2)
     +.055*hill(x,0,.24)*(hill(y,-.42,.045)+hill(y,-.55,.05))-.3*hill(x,0,.2)*hill(y,-.485,.06)+.09*hill(x,0,.2)*hill(y,-.8,.12);
   const hollow=max(hill(e,.36,.18)*hill(y,.14,.14),.95*hill(x,0,.24)*hill(y,-.49,.09)),k=ramp(-.3,-.62,y)*hill(x,0,.7);
   const point=[X+x*w,Y+y*h,Z+z*w*.9,1.08-.62*hollow-.2*ramp(.75,1,r),jaw.index,k,0,0,0,0,bone.index];point.hollow=hollow;point.r=r;return point;
  },(j,i,u,v)=>{const q=2*u-1,p=2*v-1,x=q*Math.sqrt(1-.5*p*p),y=p*Math.sqrt(1-.42*q*q),hollow=max(hill(abs(x),.36,.2)*hill(y,.14,.16),hill(x,0,.27)*hill(y,-.49,.12));return blend(blend(PALE,SOCKET,clamp(hollow*2.1-.35)),blend(DARK,MERCURY,.6),ramp(.2,.66,x*x+y*y))},false);
  return {...F,bone,jaw};
 });

 // Pieces of gilded mirrors.
 const shards=SHARDS.map((S,n)=>{
  const {at:[X,Y,Z],w,h}=S,bone=c.joint(root,X,Y,Z,'shard'),cut=[[-1,-.55],[-.35,-1],[.55,-.9],[1,-.3],[.85,.62],[.2,1],[-.8,.7]].map(([x,y],i)=>[x*w*(1+.18*sin(i*2.3+n*1.7)),y*h*(1+.12*sin(i*1.9+n*2.9))]);c.bind(bone);
  for(const q of [1,-1]){const base=c.v([X,Y,Z+q*.008,1],q>0?GLASS:BACKING),rim=cut.map(([x,y])=>c.v([X+x,Y+y,Z+q*.006,.9],q>0?GLASS:BACKING));rim.forEach((r,i)=>{const k=rim[(i+1)%rim.length];c.indices.push(base,q>0?r:k,q>0?k:r)})}
  // The old frame still holds on along one side.
  const keep=[...cut,cut[0],cut[1]].slice(n%3,n%3+5);c.pipe(keep.map(([x,y])=>[X+x*1.02,Y+y*1.02,Z,.022]),.022,(j,i)=>i%2?GILT:WORN,6);keep.slice(1,-1).forEach(([x,y])=>c.ball(X+x*1.02,Y+y*1.02,Z+.004,.031,.031,.026,GILT,7,4));
  return {...S,bone};
 });
 const drops=Array.from({length:DROPS},()=>{const b=c.joint(root,0,0,0,'drop');c.bind(b);c.ball(0,0,0,1,1,1,BEAD,8,5);return b});
 const mesh=c.finish();mesh.material=quicksilver();mesh.name='Silberschleim';
 return {mesh,at,spine,pool,curls,arms,faces,shards,drops};
}

// Quicksilver without a real mirror: the ray that leaves the surface looks into a
// room made of a few lines of code, with the lamp of the place where it stands.
function quicksilver(){
 const val=v=>({value:v}),u={flow:val(0),surge:val(.02),level:val(0),flash:val(0),anger:val(0),gulp:val(new T.Vector2(0,0))};
 const m=new T.MeshStandardMaterial({vertexColors:true,metalness:1,roughness:.2,envMapIntensity:.3});m.name='Quecksilber';m.userData.u=u;m.customProgramCacheKey=()=>'quicksilver';
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,u);
  s.vertexShader='attribute vec4 tailoring;uniform float flow,surge,level;uniform vec2 gulp;varying vec4 vTrim;varying vec3 vRest;\n'+s.vertexShader
   .replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
    vTrim=tailoring;vRest=position;float heave=0.;
    if(tailoring.w>0.){
     // Slow waves that run down the body, and their slope.
     vec3 k1=vec3(3.,8.,2.),k2=vec3(-7.,11.,5.),k3=vec3(12.,-5.,10.);
     float a=dot(position,k1)+flow*3.,b=dot(position,k2)+flow*4.3+sin(position.y*3.-flow),c=dot(position,k3)-flow*3.6,A=surge*tailoring.w;
     heave=A*(.55*sin(a)+.3*sin(b)+.16*sin(c));vec3 grad=A*(.55*cos(a)*k1+.3*cos(b)*k2+.16*cos(c)*k3);
     float g=gulp.y*exp(-pow((position.y-gulp.x)*4.5,2.))*step(tailoring.z,10.5);heave+=g;
     objectNormal=normalize(objectNormal-(grad-objectNormal*dot(grad,objectNormal)));
     // Flat on the floor every part of it is a part of the same surface.
     vec2 ring=position.xz;float far=length(ring)+1e-3;objectNormal=normalize(mix(objectNormal,vec3(ring/far*.13*cos(far*15.-flow*6.)*surge*30.+vec2(sin(a),cos(b))*surge*7.,1.).xzy,level*step(9.5,tailoring.z)*(tailoring.z>10.5?.25:tailoring.z>10.2?0.:1.)));
    }`)
   .replace('#include <begin_vertex>','#include <begin_vertex>\n transformed+=normal*heave;');
  s.fragmentShader=`uniform float flow,flash,anger;varying vec4 vTrim;varying vec3 vRest;
   vec3 hall(vec3 r){
    float up=r.y;vec3 e=mix(vec3(.052,.044,.038)*smoothstep(-1.,-.05,up),vec3(.075,.074,.088),smoothstep(-.12,.5,up));
    // Rows of tall mirrors all round, a pale line where the light meets the floor.
    float pane=smoothstep(.3,.74,sin(r.x*6.4+1.+up*.7)*sin(r.z*5.6+.6)*.5+.5),wall=smoothstep(-.14,.0,up)*smoothstep(.86,.45,up);
    e+=wall*pane*(.13+.3*up)*vec3(.95,.99,1.);
    e+=exp(-pow((up+.08)*8.,2.))*vec3(.6,.57,.52)*(.14+.4*pane);
    return e+smoothstep(.8,.98,up)*vec3(.62,.6,.62);
   }\n`+s.fragmentShader
   .replace('#include <color_fragment>','#include <color_fragment>\n float fluid=step(9.5,vTrim.z),skin=step(10.5,vTrim.z)*step(vTrim.z,11.5)*(1.-smoothstep(.35,.95,vTrim.y));')
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=vTrim.x;')
   .replace('#include <metalnessmap_fragment>','float metalnessFactor=vTrim.y;')
   .replace('#include <opaque_fragment>',`
    vec3 eye=normalize(vViewPosition),wn=normal*mat3(viewMatrix),we=eye*mat3(viewMatrix);float facing=clamp(dot(normal,eye),0.,1.),edge=1.-facing;
    vec3 ray=reflect(-we,wn);ray=normalize(ray+vec3(vRest.x,0.,vRest.z)*.55+fluid*(1.-skin)*.07*vec3(sin(vRest.y*31.+flow*5.),sin(vRest.x*27.-flow*4.),sin(vRest.y*23.+vRest.x*19.+flow*3.)));
    vec3 seen=hall(ray);
    #ifdef FIGURE
     vec3 lamp=normalize(vec3(lfAt.y,.6,lfAt.z));float hot=max(0.,dot(ray,lamp));seen+=lfHue*min(lfAt.r*fieldTone.x,2.5)*(pow(hot,70.)*5.+pow(hot,8.)*.42);
    #endif
    // A chemical bloom: teal, violet and rust where the film is thin.
    vec3 bloom=.5+.5*cos(6.283*(edge*1.25+vRest.y*.5+.12*sin(vRest.x*9.+flow*.7)+vec3(.0,.36,.7)));
    float mirror=metalnessFactor*(.72+.6*edge*edge);
    outgoingLight=outgoingLight*mix(1.,.55,fluid*(1.-skin))+diffuseColor.rgb*seen*mirror*mix(1.6,3.,fluid)*mix(vec3(1.),bloom*1.5+.2,.14*fluid*(1.-skin));
    // The faces keep a little of the light they were developed with.
    outgoingLight+=skin*diffuseColor.rgb*vec3(.62,.8,.86)*(.075+.05*anger+.1*edge*edge);
    outgoingLight+=vec3(.72,.9,1.)*flash*(.05+.8*edge*edge);
    #include <opaque_fragment>`);
 };
 return m;
}

// Poses by name. stretch: how tall, lean: metres forward at the top, side, twist,
// curl of the crest, spread of the puddle, flat: 1 is a puddle, out: how far the
// great face comes up, gape, belly. Then both hands (l is at +X) and where the
// fingers point.
const slot=['stretch','lean','side','twist','curl','spread','flat','out','gape','belly'],SIZE=slot.length+12;
const REST={stretch:1,lean:.04,side:0,twist:0,curl:.1,spread:1,flat:0,out:.55,gape:.08,belly:0,l:[.66,.98,.42,-.2,.15,1],r:[-.62,.86,.46,.25,-.1,1]};
const pose=(o={})=>{const p={...REST,...o};return [...slot.map(k=>p[k]),...p.l,...p.r]};
const mirrored=p=>{const q=p.slice(),n=slot.length;q[2]=-p[2];q[3]=-p[3];for(let i=0;i<6;i++){const s=i%3?1:-1;q[n+i]=s*p[n+6+i];q[n+6+i]=s*p[n+i]}return q};
const IDLE=pose(),PUDDLE=pose({flat:1,spread:1.15,out:.62,gape:.02,l:[.55,.1,.3,0,.2,1],r:[-.55,.1,.3,0,.2,1]});
const LASH={wind:pose({stretch:1.05,lean:-.14,side:-.1,twist:-.7,curl:-.1,l:[.6,1.1,.5,-.5,.3,.8],r:[-1.0,1.62,-.42,-.6,.75,-.25]}),strike:pose({stretch:.94,lean:.42,side:.12,twist:.6,curl:.35,gape:.3,l:[.8,.9,-.1,.6,-.2,.5],r:[.18,1.02,1.72,.5,-.2,.9]}),arc:[0,0,0,-.35,.25,.35]};
const HAIL={wind:pose({stretch:1.14,lean:-.24,curl:-.3,out:.8,gape:.45,l:[.5,2.2,-.15,-.1,.95,-.2],r:[-.5,2.2,-.15,.1,.95,-.2]}),strike:pose({stretch:.84,lean:.6,curl:.5,out:.8,gape:.7,l:[.26,.55,1.7,-.1,-.5,.9],r:[-.26,.55,1.7,.1,-.5,.9]}),arc:[0,.3,.35,0,.3,.35]};
const SPIT={wind:pose({stretch:1.16,lean:-.46,curl:-.55,out:.7,gape:.12,belly:1,l:[.78,.95,-.35,.5,-.2,-.7],r:[-.78,.95,-.35,-.5,-.2,-.7]}),strike:pose({stretch:.92,lean:1.12,curl:.25,out:1.25,gape:1.15,belly:0,l:[.85,.8,-.25,.6,.1,-.8],r:[-.85,.8,-.25,-.6,.1,-.8]})};
const TIDE={ready:.86,wind:pose({stretch:1.36,lean:-.16,curl:.35,spread:.72,out:1,gape:.8,l:[.34,2.72,.12,-.3,.9,.2],r:[-.34,2.72,.12,.3,.9,.2]}),strike:pose({stretch:1,flat:1,spread:1.75,lean:0,curl:0,out:.7,gape:.3,l:[1.0,.1,.7,.6,.1,1],r:[-1.0,.1,.7,-.6,.1,1]})};
const LIMP=pose({stretch:.66,lean:.16,side:.14,twist:.2,curl:-.12,spread:1.22,out:1.05,gape:.75,l:[.72,.3,.45,.3,-.9,.4],r:[-.62,.28,.5,-.2,-.9,.4]}),SCREAM=pose({stretch:1.3,lean:-.22,twist:.25,curl:-.5,spread:.8,out:1.3,gape:1.3,l:[.62,2.1,.1,.5,.8,.1],r:[-.7,1.9,.2,-.6,.7,.2]});
const moves={splash:[LASH,{wind:mirrored(LASH.wind),strike:mirrored(LASH.strike),arc:[.35,.25,.35,0,0,0]},LASH,HAIL],acid:[SPIT],wave:[TIDE]};

export function createSlime(){
 const {mesh,at,spine,pool,curls,arms,faces,shards,drops}=build(),u=mesh.material.userData.u,group=new T.Group();group.name='Silberschleim';group.add(mesh);mesh.boundingSphere=new T.Sphere(vec(0,1.1,.4),3.4);
 const weapon=new T.Object3D(),weaponTip=new T.Object3D(),eye=new T.Object3D();group.add(weapon,weaponTip);faces[0].bone.add(eye);eye.position.set(0,0,.1);
 const cur=PUDDLE.slice(),goal=IDLE.slice(),act={kind:'',beat:0,from:null,last:0,hit:false,spent:false,done:false},way={known:false,x:0,z:0,yaw:0,ahead:0,side:0,turn:0};
 const still=()=>({x:0,v:0}),lag=SPINE.map(()=>[still(),still()]),hands=arms.map(()=>[still(),still(),still()]),elbows=arms.map(()=>[still(),still(),still()]),wobble=still(),jolt=still(),height=still(),width=still();height.x=1;width.x=1;
 const spring=(s,goal,stiff,damp,dt)=>{if(!dt){s.x=goal;s.v=0;return goal}for(let n=Math.ceil(dt/.012),h=dt/n;n--;){s.v+=((goal-s.x)*stiff-s.v*damp)*h;s.x+=s.v*h}return s.x};
 const P=SPINE.map(()=>vec()),Q=SPINE.map(()=>new T.Quaternion()),D0=[],A=vec(),B=vec(),C=vec(),D=vec(),E=vec(),up=vec(0,1,0),e=new T.Euler(),q=new T.Quaternion(),q1=new T.Quaternion(),one=new T.Quaternion();
 {const r=at.map(p=>vec(0,p.y,p.z));r.forEach((_,i)=>D0.push(vec().subVectors(r[min(5,i+1)],r[max(0,i-1)]).normalize()))}
 const random=rnd(2207),r=()=>random()-.5,beads=drops.map(b=>({b,t:9,rest:random()*1.4,p:vec(),v:vec(),size:.03}));let turn=0,blows=0,struck=0,flash=0,wild=0,anger=0,spat=0,nextBead=0;
 const throwBead=(p,v,size)=>{const o=beads[nextBead++%DROPS];o.p.copy(p);o.v.copy(v);o.size=size;o.t=0;o.rest=.25+.8*random()};
 const N=slot.length,set=(a,b,k)=>{for(let i=0;i<SIZE;i++)goal[i]=mix(a[i],b[i],k)},add=(b,k)=>set(goal,b,k);

 function feel(dt){const g=group.position,yaw=group.rotation.y,dx=g.x-way.x,dz=g.z-way.z,spun=Math.atan2(sin(yaw-way.yaw),cos(yaw-way.yaw));
  if(dt&&way.known&&Math.hypot(dx,dz)<1.5){const k=1-exp(-dt*6);way.ahead=mix(way.ahead,(dx*sin(yaw)+dz*cos(yaw))/dt,k);way.side=mix(way.side,(dx*cos(yaw)-dz*sin(yaw))/dt,k);way.turn=mix(way.turn,clamp(spun/dt,-5,5),k)}else way.ahead=way.side=way.turn=0;
  Object.assign(way,{known:true,x:g.x,z:g.z,yaw})}
 // Gathering, landing, spent: where the present blow stands.
 function drive(dt,{kind='',wind=0,strike=0,beat=0,ash=0}){
  const list=moves[kind];
  if(kind!==act.kind||beat!==act.beat){const was=list&&act.kind===kind&&beat>act.beat?list[act.beat%list.length].strike:null;Object.assign(act,{from:was,last:act.kind===kind?strike:0,kind,beat,hit:false,spent:false,done:false})}
  if(strike>act.last+.002&&strike>.02){act.hit=true;act.spent=false}else if(act.hit&&strike<act.last-.002)act.spent=true;act.last=strike;
  let rate=6;
  if(list){const p=list[beat%list.length];
   if(act.spent){const flat=kind==='wave';set(IDLE,p.strike,max(strike,ramp(flat?.12:0,flat?.95:.8,wind)));rate=strike>.3?20:flat?6:8}
   else{set(act.from||IDLE,p.wind,ramp(0,p.ready??.8,wind));const coil=ramp(.8,1,wind)*(1-strike);goal[0]+=.05*coil;goal[1]-=.07*coil;rate=act.from?15:kind==='wave'?7:9;
    if(act.hit){add(p.strike,strike);const w=4*strike*(1-strike);if(p.arc)for(let i=0;i<3;i++){goal[N+i]+=p.arc[i]*w;goal[N+6+i]+=p.arc[i+3]*w}rate=kind==='wave'?34:55}}
  }
  else if(kind==='rise'){set(PUDDLE,IDLE,ramp(.5,.96,wind));goal[7]=mix(goal[7],.75,ramp(.05,.5,wind)*(1-ramp(.6,1,wind)));const reach=ramp(.55,.75,wind)*(1-ramp(.8,1,wind));for(const o of [N,N+6])goal[o+1]+=1.1*reach;goal[0]+=.22*reach;goal[8]+=.6*reach;rate=wind<.02?1e3:7}
  else if(kind==='stagger'){set(IDLE,LIMP,ramp(0,.9,wind));rate=8}
  else if(kind==='down'){set(IDLE,SCREAM,ramp(0,.4,wind));add(PUDDLE,ramp(.56,.97,wind));goal[5]=mix(goal[5],1.42,ramp(.6,1,wind));goal[5]=mix(goal[5],.92,ramp(0,1,ash));goal[7]=mix(goal[7],mix(.75,-.5,ramp(.25,.85,ash)),ramp(.7,1,wind));goal[8]=mix(goal[8],.5*(1-ash),ramp(.7,1,wind));rate=wind<.56?14:12}
  else for(let i=0;i<SIZE;i++)goal[i]=IDLE[i];
  const k=dt?1-exp(-dt*rate):1;for(let i=0;i<SIZE;i++)cur[i]+=(goal[i]-cur[i])*k;
 }
 function update(dt,o={}){
  const {kind='',wind=0,strike=0,beat=0,time=0,look=0,hurt=0,rage=0,ash=0,stride=0}=o,pace=clamp((o.speed||0)/1.7),list=moves[kind],down=kind==='down',limp=kind==='stagger';dt=clamp(dt,0,.1);feel(dt);drive(dt,o);
  if(dt&&hurt>struck+.08){blows++;jolt.v+=5+10*hurt;wobble.v+=(blows%2?1:-1)*(4+5*hurt);for(let i=0;i<5;i++){A.set(.7*r(),.7+.9*random(),.25);B.set(1.6*r(),1+1.6*random(),.6+1.6*random());throwBead(A,B,.022+.03*random())}}
  struck=hurt;flash=hurt>flash?hurt:max(0,flash-dt*6);
  const J=spring(jolt,0,95,6.5,dt)*(down?.4:1),W=spring(wobble,0,70,4.2,dt)*(down?.4:1),calm=list||down?.35:limp?.6:1;
  const [,lean,side,twist,curl,,,out,gape,belly]=cur,hard=act.hit&&!act.spent,flat=clamp(cur[6],0,1);
  // Its height rings like a bell of jelly after every change.
  const creep=sin(stride*.55)*pace,tall=spring(height,cur[0]*(1+.028*sin(time*1.5)*calm+.07*creep)-.05*J,hard?700:130,hard?40:9,dt),broad=spring(width,cur[5]*(1-.05*creep)+.05*abs(J),hard?500:90,hard?34:9,dt);
  turn=mix(turn,clamp(look,-1,1)*(limp||down?.2:1),dt?1-exp(-dt*6):1);anger=mix(anger,down?0:rage,dt?1-exp(-dt*3):1);
  wild=mix(wild,list?.35+.65*wind+.5*strike:limp?.7:down?1.1*(1-ash):kind==='rise'?.25+1*ramp(.2,.6,wind)*(1-ramp(.8,1,wind)):.22+.35*pace+.3*rage,dt?1-exp(-dt*5):1);
  u.flow.value=(u.flow.value+dt*(.55+1.3*wild+.35*anger))%628.3;u.surge.value=(.011+.017*wild+.012*min(1,abs(J)+abs(W)))*(1-.55*flat)*(1-.8*ash);u.level.value=flat;u.flash.value=flash*.45;u.anger.value=anger;
  // What it is about to spit climbs up inside it.
  u.gulp.value.set(kind==='acid'&&!hard?mix(.35,1.5,ramp(.25,1,wind)):1.5,.15*max(0,belly)*(hard?1-strike:1));

  // The column: every point lower down comes later.
  const ahead=clamp(way.ahead*.13,-.25,.3),bank=clamp(way.side*.1+way.turn*.05,-.25,.25),lying=ramp(.0,1,flat);
  at.forEach((rest,i)=>{
   const t=rest.y/2.06,b=t**1.45,low=1-t,lz=spring(lag[i][0],ahead*b-ahead*.5*low-J*.3*t*t,hard?400:72-20*t,hard?26:7.5,dt),lx=spring(lag[i][1],-bank*b+W*.2*b,hard?400:66-18*t,hard?26:6.5,dt),full=rest.y*tall;
   P[i].set((side*b+lx+.035*sin(time*1.3-t*2.6)*b*calm*(1-flat))*(1-.7*flat),(full-.13*lean*lean*b)*(1-lying)+(-.055+.004*i)*lying,rest.z+lean*b*(1-.6*flat)+lz*(1-flat)+.03*sin(time*1.05-t*2.2+1)*b*calm);
  });
  const thin=1/Math.sqrt(clamp(tall,.55,1.7)),wide=mix(thin,.86*broad,flat),high=max(.03,tall*(1-lying));
  for(let i=0;i<5;i++){
   D.subVectors(P[i+1],P[max(0,i-1)]).normalize();q.setFromUnitVectors(D0[i],D).slerp(one,flat);q1.setFromAxisAngle(up,(twist+turn*.85)*[.03,.16,.45,.8,1][i]*(1-.5*flat));Q[i].copy(q).multiply(q1);
   const foot=i<2?mix(mix(1,broad,i?.35:.8),1,flat):1;spine[i].position.copy(P[i]);spine[i].quaternion.copy(Q[i]);spine[i].scale.set(wide*foot,high,wide*foot);
  }
  // The crest rolls forward and back over the face.
  {const a=(curl+.09*sin(time*1.15)*calm+.5*J*.4)*(1-flat);q.setFromEuler(e.set(a,0,W*.12));Q[5].copy(Q[4]).multiply(q);A.set(0,(at[5].y-at[4].y)*high,(at[5].z-at[4].z)*wide).applyQuaternion(q1.copy(Q[4]).slerp(Q[5],.4));P[5].copy(P[4]).add(A);spine[5].position.copy(P[5]);spine[5].quaternion.copy(Q[5]);spine[5].scale.set(wide,mix(high,wide,1-lying),wide)}
  pool.position.set(-way.side*.05,.002,-way.ahead*.07);pool.scale.set(broad*(1+.05*sin(time*.9)*calm),mix(1,.6,ash)*(1+.8*pace*max(0,creep))*(1-.45*flat),broad*(1+.09*creep+.04*sin(time*1.1+2)*calm));
  curls.position.copy(pool.position).setY(-.03-.12*flat);curls.scale.set(broad,max(.02,(1-ramp(.3,1,flat))*(1+.25*sin(time*1.25)*calm+.4*wild)),broad);

  // Whatever swims on it lies on the puddle once it is flat.
  const ride=(bone,o,f,sink,lift,tilt)=>{const base=at[o.on];A.set(o.at[0]*wide,(o.at[1]-base.y)*tall,(o.at[2]-base.z)*wide+sink).applyQuaternion(Q[o.on]).add(B.set(P[o.on].x,mix(P[o.on].y,base.y*tall,f),P[o.on].z));q.copy(Q[o.on]).multiply(q1.setFromEuler(e.set(0,o.yaw||0,o.roll,'YXZ')));
   if(f>0){B.set(o.lie[0]*mix(.9,broad,.7),lift,o.lie[1]*mix(.9,broad,.7));A.y*=1-f;A.lerp(B,f);q.slerp(q1.setFromEuler(e.set(-PI/2+tilt,0,o.lie[2],'YXZ')),f)}
   bone.position.copy(A);bone.quaternion.copy(q)};
  const swell=y=>u.gulp.value.y*exp(-(((y-u.gulp.value.x)*4.5)**2));
  faces.forEach((F,i)=>{
   const come=i?clamp(.42+.62*sin(time*.62+i*2.6)+.4*hurt+.3*anger-.8*(ash>.2?ramp(.2,.6,ash):0)):out+.1*sin(time*.8)*calm+.25*max(0,J),deep=i?mix(-.13,.085,come):mix(-.2,-.005,come)+swell(1.4);
   ride(F.bone,F,lying,deep,mix(-.13,.075,come)*(i?.75:1),.05*sin(time*.7+i));
   if(!i){q.setFromEuler(e.set(.06*sin(time*.9)-.12*J,.09*sin(time*.53)*calm,.1*sin(time*.41)*calm+W*.16));F.bone.quaternion.multiply(q)}
   const wideOpen=i?.25+.25*sin(time*1.7+i):gape+.05*sin(time*2.6)*calm;F.jaw.position.y=-F.h*(.1+.2*wideOpen);F.jaw.rotation.x=.34*wideOpen;F.bone.scale.setScalar(i?mix(.8,1,clamp(come)):1+.12*max(0,out-.6));
  });
  shards.forEach((S,i)=>{const f=down?ramp(.55+.05*i,.8+.06*i,wind):lying;ride(S.bone,S,f,.02*sin(time*1.1+i*2)*calm,.062+.012*i+.012*sin(time*1.4+i*1.7)*(1-ash),.13+.05*i);q.setFromEuler(e.set(-.25*J*(1-f),0,(W*.3+.03*sin(time*1.2+i))*(1-f)));S.bone.quaternion.multiply(q)});

  // Arms: the hand goes where it is meant to, the middle lags and whips after it.
  arms.forEach((arm,n)=>{
   const {s,b}=arm,o_=N+n*6,h=hands[n],m=elbows[n],shown=1-ramp(.45,.95,flat),wave=(k)=>.05*calm*sin(time*(1.1+.23*k)+n*2.1+k*1.4);
   A.set(s*.23*wide,0,.03).applyQuaternion(Q[3]).add(P[3]);B.set(cur[o_]+wave(0),(cur[o_+1]+wave(1)*1.6)*mix(1,tall,.3),cur[o_+2]+wave(2));D.set(cur[o_+3],cur[o_+4]+.25*sin(time*1.7+n)*calm,cur[o_+5]).normalize();
   if(!hard){B.x-=way.side*.09;B.z-=way.ahead*.1+.2*J;B.y+=.14*J}
   const sunk=ramp(.08,.85,flat);B.set(spring(h[0],B.x,hard?1100:150,hard?60:15,dt),spring(h[1],max(.04,B.y),hard?1100:150,hard?60:15,dt),spring(h[2],B.z,hard?1100:150,hard?60:15,dt));
   C.copy(A).lerp(B,.52);const far=A.distanceTo(B),slack=max(.05,.34-.2*far);C.x+=s*slack;C.y+=slack*(B.y>A.y?.3:-.75)+.04;C.z-=slack*.3;
   C.set(spring(m[0],C.x,hard?420:95,hard?27:10,dt),spring(m[1],C.y,hard?420:95,hard?27:10,dt),spring(m[2],C.z,hard?420:95,hard?27:10,dt));
   // A curve through shoulder, middle and hand, that leaves in the direction of the fingers.
   B.lerp(E.set(s*.62,.0,.25),sunk);C.lerp(E.set(s*.4,.0,.1),sunk);A.y*=1-sunk;
   const point=(k,out)=>{const a=1-k;E.copy(B).addScaledVector(D,-.28*min(1,far));return out.set(0,0,0).addScaledVector(A,a*a*a).addScaledVector(C,3*a*a*k).addScaledVector(E,3*a*k*k).addScaledVector(B,k*k*k)};
   const dots=arm.dots??=ARM.map(()=>vec());dots.forEach((v,i)=>point(i/5,v));
   b.forEach((bone,i)=>{
    if(i<5)E.subVectors(dots[i+1],dots[i]);else E.copy(D).multiplyScalar(.2*(1+.45*(hard?strike:0)));const len=max(.02,E.length()),ratio=clamp(len/.2,.25,2.6);E.divideScalar(len);
    bone.quaternion.setFromUnitVectors(A.set(s,0,0),E);bone.position.copy(dots[i]);const fat=clamp(1/Math.sqrt(ratio),.68,1.35)*mix(1,.0,1-shown);bone.scale.set(ratio*max(.02,shown),max(.02,fat),max(.02,fat));
   });
   (arm.hand??=vec()).copy(B);(arm.tip??=vec()).copy(B).addScaledVector(D,.4);
  });
  splash(dt,{kind,strike,beat,hard,wind,ash,flat,time});
  mesh.castShadow=flat<.75;
  if(kind==='acid'){faces[0].bone.updateMatrixWorld(true);A.set(0,0,.1).applyQuaternion(faces[0].bone.quaternion).add(faces[0].bone.position);weapon.position.copy(A);weaponTip.position.copy(A);weaponTip.position.z+=.5+1.3*strike}
  else if(kind==='wave'){weapon.position.copy(P[4]);weaponTip.position.copy(P[4]);weaponTip.position.z+=.5}
  else{const a=arms[kind==='splash'&&beat===1?0:1];weapon.position.copy(a.hand);weaponTip.position.copy(a.tip)}
  mesh.updateMatrixWorld(true);weapon.updateMatrixWorld(true);weaponTip.updateMatrixWorld(true);
 }
 // Beads of silver. They come out of it, fall, and run back into the puddle.
 function splash(dt,{kind,strike,beat,hard,flat,ash,time}){
  if(dt&&hard&&!act.done&&strike>.3){act.done=true;
   if(kind==='splash')for(const n of beat===3?[0,1]:[beat===1?0:1])for(let i=0;i<7;i++){const {hand,tip}=arms[n],k=random();A.copy(hand).lerp(tip,k);B.set((beat===3?0:n?1:-1)*(1.6+1.2*random())+1.2*r(),.6+1.5*random()-(beat===3?1:0),3.2+2.6*random());throwBead(A,B,.02+.035*random())}
   if(kind==='wave')for(let i=0;i<DROPS;i++){const a=(i+random())/DROPS*tau;A.set(.7*sin(a),.12,.7*cos(a));B.set(sin(a)*(2.6+1.6*random()),1.4+1.5*random(),cos(a)*(2.6+1.6*random()));throwBead(A,B,.03+.035*random())}
  }
  // What it spits is a stream, not a burst.
  if(dt&&kind==='acid'&&hard&&strike>.2){spat+=dt*95;while(spat>1){spat--;A.set(.08*r(),.05*r(),.1).applyQuaternion(faces[0].bone.quaternion).add(faces[0].bone.position);B.set(.9*r(),-.9+1.1*random(),7+3*random());throwBead(A,B,.026+.036*random())}}
  for(const o of beads){
   const {b,p,v}=o;o.t+=dt;
   if(p.y>-.2&&o.t<3){v.y-=dt*6.5;v.multiplyScalar(exp(-dt*.5));p.addScaledVector(v,dt);if(p.y<.02){p.y=-1;o.t=9}}
   else{o.rest-=dt;p.y=-1;
    if(o.rest<0&&dt&&ash<.05&&kind!=='down'){const a=random()*tau;o.rest=.5+1.6*random();if(flat<.4){const k=1+3.4*random();A.lerpVectors(P[Math.floor(k)],P[Math.floor(k)+1],k%1);A.x+=.38*sin(a);A.z+=.26*cos(a);B.set(.55*sin(a),.5+.9*random(),.55*cos(a))}else{A.set(.5*sin(a),.03,.5*cos(a));B.set(.1*r(),1.1+.5*random(),.1*r())}o.p.copy(A);o.v.copy(B);o.size=.016+.024*random();o.t=0}}
   const live=p.y>-.2,s=live?o.size*ramp(0,.07,o.t+.01):.0001,fast=v.length(),pull=live?1+min(1.5,fast*.13):1;b.position.set(p.x,live?p.y:-.5,p.z);b.scale.set(s/Math.sqrt(pull),s*pull,s/Math.sqrt(pull));if(live&&fast>.01)b.quaternion.setFromUnitVectors(up,D.copy(v).divideScalar(fast));
  }
 }
 update(0,{kind:'rise',wind:0});
 return {root:group,weapon,weaponTip,eye,update,act,dispose(){group.removeFromParent();mesh.geometry.dispose();mesh.material.dispose();mesh.skeleton.dispose()}};
}
