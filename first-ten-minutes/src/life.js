import * as T from 'three';
import {rnd,TAU,PI,color,tint,Carve} from './carve.js';
import {iron,brass,gild} from './iron.js';
import {lamplight} from './lightfield.js';
// Quiet movement in one draw call. Each sprite is a quad that the vertex shader
// moves along its own path, and the lamps nearby colour it.
//  steam [0,x,y,z,size,rise,tone]  drip [1,x,y,z,ground]  moth [2,x,y,z]
//  flame [3,x,y,z,size,-,tone], from .5 upwards an open fire with embers
//  leaves [5,x0,y,z0,x1,z1,count] that every gust drives along the ground
export function quietLife(root,list,noise){
 const r=rnd(9917),at=[],data=[],corner=[],index=[],hue=[],u={time:{value:0},smoke:{value:noise},...lamplight.uniforms};
 const add=(kind,x,y,z,a,b,k,c)=>{
  const i=at.length/3,s=r(),t=color(c);
  for(const [p,q] of [[-1,-1],[1,-1],[1,1],[-1,1]]){at.push(x,y,z);corner.push(p,q);data.push(kind,a,b,k+s*.09);hue.push(t.r,t.g,t.b,s)}
  index.push(i,i+1,i+2,i,i+2,i+3);
 };
 for(const [kind,x,y,z,a=1,b=1,c] of list){
  if(kind===0)for(let k=0;k<6;k++)add(0,x,y,z,a,b,k/6,c??0x6f8291);
  if(kind===1){add(1,x,y,z,a,0,r(),0x9db8d6);add(4,x,a+.02,z,a,y,0,0x9db8d6);const n=data.length;for(let j=1;j<=4;j++){data[n-4*j+3]=data[n-16-4*j+3];data[n-4*j+2]=y}}
  if(kind===2)for(let k=0;k<3;k++)add(2,x,y,z,0,0,r(),0xffc88a);
  if(kind===3){
   if(a<.5)add(3,x,y,z,a,b,r(),c??0xff8a2c);
   else{add(5,x,y,z,a,b,.2,c??0xff8a2c);add(5,x,y,z+.02,a*.8,b,.7,c??0xff8a2c);for(let k=0;k<16;k++)add(6,x+(r()-.5)*.5*a,y+.1,z+(r()-.5)*.5*a,a,b,k/16,0xffa040)}
  }
  if(kind===5)for(let k=0;k<(c??20);k++)add(7,x,y,z+(b-z)*r(),x,a,r(),[0x8a4a26,0xa86a30,0x6b3a22,0x9d7a3c][k%4]);
 }
 const g=new T.BufferGeometry();
 for(const [n,a,k] of [['position',at,3],['corner',corner,2],['data',data,4],['hue',hue,4]])g.setAttribute(n,new T.Float32BufferAttribute(a,k));
 g.setIndex(index);
 const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:T.DoubleSide,
  blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
  vertexShader:`attribute vec2 corner;attribute vec4 data,hue;uniform float time;varying vec4 ink;varying vec3 spot,lit;varying float kind,life;${lamplight.code}
  void main(){
   kind=data.x;vec3 p=position,flat_=vec3(0.);vec2 size;float a=1.,s=hue.a*6.283,turn=0.;ink.rgb=hue.rgb;lit=vec3(0.);
   if(kind<.5){
    life=fract(time*.11+data.w);p.y+=life*data.z*2.2;p.x+=sin(s+time*.31+life*2.)*.2*life+life*life*.8;p.z+=cos(s+life*3.)*.17*life;
    size=vec2(.22+life*.95,.3+life*1.05)*data.y;turn=(hue.a-.5)*(1.2+life*2.6);a=smoothstep(0.,.14,life)*(1.-life)*(1.-life)*.5;lit=lamplight(p)*.17;
   }else if(kind<1.5||kind>3.5&&kind<4.5){
    // The drop hangs, falls, then leaves a ring where it lands.
    float drop=kind<1.5?position.y-data.y:data.z-data.y,fall=sqrt(drop/4.9),t=fract(time*.23+data.w)*4.35;life=t;
    if(kind<1.5){float f=max(0.,t-1.);p.y-=min(drop,4.9*f*f);size=vec2(.011,.012+min(.11,f*.16));a=step(f,fall)*smoothstep(0.,.8,t)*.75;}
    else{float f=t-1.-fall;life=clamp(f/.5,0.,1.);size=vec2(.03+.2*life);a=step(0.,f)*(1.-life)*.55;}
   }else if(kind<2.5){
    float w=time*(1.7+hue.a)+data.w*80.;life=1.;
    p+=vec3(cos(w)+.4*sin(w*2.7),.55*sin(w*1.73+s)+.2*sin(w*5.),sin(w*.91+s))*(.27+.2*hue.a);
    size=vec2(.017,.009+.012*abs(sin(time*31.+s)));turn=w;a=.9;
   }else if(kind<3.5){life=1.;size=vec2(1.,1.6)*data.y;p.y+=size.y*.62;}
   else if(kind<5.5){life=data.w;size=vec2(.6,.66)*data.y;p.y+=size.y*.8;}
   else if(kind<6.5){
    // Embers rise fast, stagger in the heat and go out on the way.
    life=fract(time*(.31+hue.a*.3)+data.w);float h=life*(1.1+hue.a*1.5)*data.y;p.y+=h*1.5;
    p.x+=(sin(time*3.1+s*3.+life*9.)*.11+life*life*(hue.a-.25)*1.5)*data.y;p.z+=cos(time*2.3+s*5.+life*7.)*.14*life*data.y;
    size=vec2(.0065+.006*hue.a);a=(1.-life)*smoothstep(0.,.06,life)*(.55+.45*sin(time*17.+s*9.));
   }else{
    // A gust runs down the street. Leaves in its way lift, tumble and settle again.
    float way=data.z-position.x,slow=time*(.16+.1*hue.a)+data.w*40.+s,run=slow+.62*sin(slow*1.9)+.31*sin(slow*3.7+s);
    life=fract(run/way*2.1+data.w);p.x+=life*way;
    float gust=pow(.5+.5*sin(time*.42-p.x*.16+s*.35),3.),hop=abs(sin(run*3.1+s));p.z+=sin(run*1.3+s*4.)*.45;p.y+=.02+gust*hop*(.12+.5*hue.a*hue.a);
    float roll=run*5.+s*3.,lie=clamp(gust*hop*3.,0.,1.);vec2 q=corner*vec2(.055,.034)*(.8+.6*hue.a);float c=cos(s+run*2.),e=sin(s+run*2.);
    flat_=vec3(q.x*c-q.y*e*cos(roll*lie),q.y*sin(roll*lie)+.012*corner.x*corner.x,q.x*e+q.y*c*cos(roll*lie));
    a=smoothstep(0.,.04,life)*(1.-smoothstep(.96,1.,life));lit=lamplight(p)*(.55+.45*cos(roll*lie))+vec3(.075,.105,.16);size=vec2(0.);
   }
   float c=cos(turn),e=sin(turn);vec4 mv;
   if(kind>6.5)mv=modelViewMatrix*vec4(p+flat_,1.);
   else if(kind>3.5&&kind<4.5)mv=modelViewMatrix*vec4(p+vec3(corner.x,0.,corner.y)*size.x,1.);
   else{mv=modelViewMatrix*vec4(p,1.);mv.xy+=mat2(c,e,-e,c)*(corner*size);if(kind>2.5&&kind<3.5)mv.z+=.02;}
   float far=-mv.z;a*=smoothstep(kind<.5?1.:.2,kind<.5?3.:.5,far)*(kind>2.5&&kind<3.5||kind>4.5&&kind<5.5?exp(-far*far*.0011):1.-smoothstep(16.,32.,far));
   gl_Position=projectionMatrix*mv;if(a<.004)gl_Position=vec4(2.,2.,2.,1.);
   ink.a=a;spot=vec3(corner,s);
  }`,
  fragmentShader:`uniform sampler2D smoke;uniform float time;varying vec4 ink;varying vec3 spot,lit;varying float kind,life;
  void main(){
   float d=length(spot.xy),a=1.-smoothstep(.3,1.,d);vec4 c;
   if(kind<.5){
    // Torn and curling, thick at first, then only threads.
    float q=texture2D(smoke,spot.xy*.012+spot.z+vec2(0.,-life*.02)).r;vec2 curl=vec2(-spot.y,spot.x)*(q-.5)*.02;
    float n=q*.52+texture2D(smoke,spot.xy*.0185+curl-vec2(spot.z*.7,spot.z*1.3+life*.03)).g*.48;
    a=ink.a*smoothstep(1.,.12,d+(.5-n)*1.3)*smoothstep(.24+.16*life,.72,n);c=vec4((ink.rgb*.62+lit)*a,a);
   }
   else if(kind<1.5)c=vec4(ink.rgb*a*ink.a,a*ink.a*.3);
   else if(kind<2.5){float w=1.-smoothstep(.25,1.,abs(abs(spot.x)-.45)*1.7+abs(spot.y)*.8);c=vec4(ink.rgb*1.5*ink.a*w,w*ink.a);}
   else if(kind<3.5){
    // One candle: a drop of light on a blue foot. Now and then a draught bends it.
    float t=time*5.3+spot.z*7.,draught=pow(.5+.5*sin(time*.8+spot.z),6.),live=.86+.09*sin(t)+.05*sin(t*2.7)-.2*draught*(.5+.5*sin(t*3.1));
    float y=(spot.y+.62)/(1.05*live),x=spot.x+(.05*sin(t*.9)+.3*draught*sin(t*.63))*max(0.,y)*max(0.,y);
    float k=step(0.,y)*step(y,1.),w=.27*sqrt(clamp(y,0.,1.))*(1.-clamp(y,0.,1.))*2.1+.01,e=abs(x)/w,body=k*(1.-smoothstep(.5,1.,e)),core=body*(1.-smoothstep(.1,.8,e))*smoothstep(.05,.42,y);
    float halo=max(0.,1.-length(vec2(spot.x,spot.y*1.25+.25)));halo*=halo*halo;
    c=vec4((mix(ink.rgb*vec3(1.,.55,.35),vec3(1.,.84,.5),core)*body*(1.3+2.4*core)+vec3(.05,.12,.35)*k*(1.-smoothstep(.0,.2,y))*(1.-smoothstep(.4,1.,e))+ink.rgb*halo*.3*live)*ink.a,0.);
   }
   else if(kind<4.5){float ring=smoothstep(.62,.84,d)*(1.-smoothstep(.86,1.,d));c=vec4(ink.rgb*ring*ink.a*.8,0.);}
   else if(kind<5.5){
    // Tongues of an open fire. The noise climbs faster the finer it is.
    float y=spot.y*.5+.5,n=texture2D(smoke,vec2(spot.x*.014+life,y*.011-time*.0098)).r*.6+texture2D(smoke,vec2(spot.x*.031-life,y*.023-time*.021)).g*.4;
    float x=spot.x+(n-.5)*.9*y+.1*sin(time*3.+life*9.+y*4.)*y,w=.8*pow(max(0.,1.-y),.6)*(.6+.4*smoothstep(0.,.2,y));
    float heat=1.-abs(x)/max(.02,w)-(1.-n)*2.*y+.12;heat*=smoothstep(0.,.05,y)*smoothstep(1.,.8,abs(spot.x));
    float f=smoothstep(.02,.34,heat),h=smoothstep(.25,.95,heat);
    vec3 k=mix(vec3(.95,.13,.015),mix(vec3(1.7,.55,.075),vec3(2.5,1.65,.62),smoothstep(.35,1.,h)),h);
    float halo=max(0.,1.-length(vec2(spot.x,spot.y*.9+.45)*vec2(.95,.8)));
    c=vec4(k*f*ink.a+ink.rgb*halo*halo*.13*(.9+.1*sin(time*9.+life*7.)),f*.5*ink.a);
   }
   else if(kind<6.5)c=vec4(mix(vec3(2.6,1.3,.4),vec3(1.5,.3,.05),life)*a*ink.a*1.6,0.);
   else{float leaf=1.-smoothstep(.75,.95,abs(spot.y)/(1.02-spot.x*spot.x)),rib=1.-.35*(1.-smoothstep(.0,.12,abs(spot.y)));a=leaf*ink.a;if(a<.02)discard;c=vec4(ink.rgb*lit*rib*a,a);}
   gl_FragColor=c;
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`}));
 m.name='Steam, drops, moths, flames and leaves';m.frustumCulled=false;m.renderOrder=3;root.add(m);
 return t=>{u.time.value=t};
}
// Small things people left standing around.
export function sack(g,x,z,y=0,c=0x6f5a3e,s=1,lean=0){
 const k=x*7.3+z*3.1;
 g.rotate(x,y,z,0,k,lean,()=>{
  g.turn(0,0,0,[[0,0],[0,.21*s,.17*s,.5],[.04*s,.29*s,.23*s,.62],[.13*s,.325*s,.255*s,.8],[.25*s,.3*s,.235*s,.95],[.35*s,.22*s,.17*s],[.42*s,.09*s,.07*s,.7],[.45*s,.06*s,.05*s,.5],[.52*s,.13*s,.1*s],[.545*s,.09*s,.06*s,.7],[.5*s,.01]],c,-2,14,0,true);
  g.post(0,.43*s,0,.075*s,.035*s,0x4c3a28,0,7);
 });
}
export function churn(g,x,z,h=1){
 g.turn(x,0,z,[[0,.19],[.5*h,.19],[.62*h,.11],[.72*h,.11],[.73*h,.15],[.77*h,.15],[.8*h,0]],0x77818a,.75,12);
 for(const y of [.05,.45])g.post(x,y*h,z,.2,.03,0x59626a,.8,12);
 for(const d of [-1,1])g.line([[x+d*.12,.68*h,z],[x+d*.22,.64*h,z],[x+d*.19,.48*h,z]],.012,0x59626a,.8,4);
}
export function bucket(g,x,z,y=0){
 g.turn(x,y,z,[[0,0],[0,.11],[.27,.155],[.27,.14],[.2,0]],0x6d6a63,.6,10);g.ring(x,y+.27,z,.15,.008,iron,.7,8,0,PI,.12);
}
export function broom(g,x,z,wall){
 g.rod([x,.28,z],[x+.12,1.62,wall],.017,0x7a5f43,0,5);g.turn(x-.02,0,z,[[0,.14,.07],[.22,.07,.045],[.32,.03]],0x8d7444,0,7);
}
export function shrub(g,x,z,seed){
 const r=rnd(seed);g.turn(x,0,z,[[0,.17],[.36,.22],[.4,.25],[.45,.25],[.45,0]],0x5b4a42,0,8);
 for(let i=0;i<70;i++){const a=r()*TAU,h=r(),q=.24*Math.sin(Math.min(1,h*1.3+.25)*PI*.8)+.05,s=.05+r()*.04;
  g.sway(()=>[.035+h*.05,seed],()=>g.rotate(x+q*Math.sin(a),.48+h*.72,z+q*Math.cos(a),-.6+r()*.5,a,r()*.8,()=>g.rect([-s,-s,0],[s,-s,0],[s*.5,s,0],[-s*.5,s,0],tint(0x3f6446,.55+r()*.8),.05)));}
}
export function coil(g,x,z,y=0){for(let i=0;i<4;i++)g.rotate(x,y+.035+i*.05,z,PI/2,i,0,()=>g.ring(0,0,0,.27-.03*(i%2),.03,0x8a7450,0,12))}
export function cloth(g,x,y,z,w,h,c,seed,turn=0){
 // A damp sheet over a rail, heavy at the hem. It billows as one piece.
 const n=9,m=5,at=(a,b)=>{const u=a/n,v=b/m;return [(u-.5)*w,-v*h*(1+.05*Math.sin(a*1.4+seed)),.03*Math.sin(a*1.35+seed)*(.35+v)+.012*Math.sin(a*2.9+seed*2)*v]};
 g.sway(drape(turn,(px,py)=>Math.max(0,y-py)*.14,(px,py)=>seed+px*3.1+(y-py)*1.6),()=>g.at(x,y,z,turn,()=>sheet(g,n,m,at,(a,b)=>tint(c,.74+.2*Math.sin(a*1.35+seed+.7)+.12*b/m),.05)));
}
// The wind of hanging cloth: it swings out of its own plane, 'turn' says which
// way that plane faces. reach in metres, phase makes the wave run along it.
export const drape=(turn,reach,phase)=>{const k=(Math.round(turn/(PI/8))%16+16)%16;return (x,y,z)=>[-reach(x,y,z)-1e-4,k*8+((phase(x,y,z)%TAU)+TAU)%TAU]};
// A sheet of n by m fields with soft shading, seen from both sides. at(i, j) is a
// corner, shade(i, j) its colour.
export function sheet(g,n,m,at,shade,finish=.05){
 const N=(i,j)=>{const a=at(Math.max(0,i-1),j),b=at(Math.min(n,i+1),j),c=at(i,Math.min(m,j+1)),d=at(i,Math.max(0,j-1)),u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[d[0]-c[0],d[1]-c[1],d[2]-c[2]];
  const q=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...q)||1;return q.map(k=>k/l)};
 for(const s of [1,-1]){
  const base=g.pos.length/3;
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const p=at(i,j),q=N(i,j);g.vertex(p[0],p[1],p[2]+s*.004,q[0]*s,q[1]*s,q[2]*s,color(shade(i,j)),finish,i/n,1-j/m,s>0?1:.72)}
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){const k=base+j*(n+1)+i,l=k+n+1;if(s>0)g.indices.push(l,l+1,k+1,l,k+1,k);else g.indices.push(l+1,l,k,l+1,k,k+1)}
 }
}
export function handLantern(g,lamps,x,y,z,lum=2.4){
 g.turn(x,y,z,[[0,0],[0,.085],[.035,.085],[.04,.06]],iron,.6,8);g.turn(x,y+.04,z,[[0,.055],[.08,.07],[.16,.05]],0xffbf6c,3.2,8);
 g.turn(x,y+.2,z,[[0,.075],[.03,.07],[.075,.03],[.1,.03],[.1,0]],iron,.6,8);g.ring(x,y+.31,z,.055,.007,iron,.6,8);
 for(let i=0;i<3;i++){const a=i*TAU/3;g.rod([x+.078*Math.sin(a),y+.03,z+.078*Math.cos(a)],[x+.07*Math.sin(a),y+.21,z+.07*Math.cos(a)],.006,iron,.6,4)}
 // Without a strength the glass only glows. A lamp in the list also gets a halo
 // several metres wide, which would swallow whatever the lantern hangs on.
 if(lum)lamps.push([x,y+.12,z,lum,0xffac50]);
}
// A rat that now and then runs along the foot of the houses.
export function rat(root,mat,x0,x1,z){
 const g=new Carve(),c=0x4a4038;
 g.ball(0,.055,0,.055,c,0,7,.05,.05);g.ball(.05,.05,0,.05,c,0,7,.04,.036);g.rod([.075,.05,0],[.14,.035,0],.026,c,0,6,.006);
 for(const d of [-1,1]){g.ball(.085,.082,d*.02,.014,0x7a5f55,0,4);for(const u of [-.03,.055])g.rod([u,.03,d*.03],[u+.02,0,d*.036],.009,c,0,4)}
 g.line([[-.05,.04,0],[-.13,.025,.01],[-.22,.018,-.012],[-.3,.015,.008]],.007,0x7a5f55,0,4);
 const m=g.make(mat,root,false);m.name='Rat';
 return t=>{
  const lap=t/17,n=Math.floor(lap),f=(lap-n)*17/3.4;m.visible=f<1;if(!m.visible)return;
  // Two short stops on the way.
  const go=Math.min(1,f*1.25-.09*Math.sin(f*PI*4)),k=n%2?1-go:go;
  m.position.set(x0+(x1-x0)*k,.012*Math.abs(Math.sin(t*26)),z+.05*Math.sin(k*9));m.rotation.y=n%2?PI:0;
 };
}
