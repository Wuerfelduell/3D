import * as T from 'three';
import {rnd,TAU,PI,color,tint,Carve} from './carve.js';
import {iron,brass,gild} from './iron.js';
// Quiet movement in one draw call: steam, drops, moths and small flames. Each
// sprite is a quad that the vertex shader moves along its own path.
//  steam [0,x,y,z,size,rise,tone]  drip [1,x,y,z,ground]  moth [2,x,y,z]  flame [3,x,y,z,size]
export function quietLife(root,list,noise){
 const r=rnd(9917),at=[],data=[],corner=[],index=[],hue=[],u={time:{value:0},smoke:{value:noise}};
 const add=(kind,x,y,z,a,b,k,c)=>{
  const i=at.length/3,s=r(),t=color(c);
  for(const [p,q] of [[-1,-1],[1,-1],[1,1],[-1,1]]){at.push(x,y,z);corner.push(p,q);data.push(kind,a,b,k+s*.09);hue.push(t.r,t.g,t.b,s)}
  index.push(i,i+1,i+2,i,i+2,i+3);
 };
 for(const [kind,x,y,z,a=1,b=1,c] of list){
  if(kind===0)for(let k=0;k<6;k++)add(0,x,y,z,a,b,k/6,c??0x6f8291);
  if(kind===1){add(1,x,y,z,a,0,r(),0x9db8d6);add(4,x,a+.02,z,a,y,0,0x9db8d6);const n=data.length;for(let j=1;j<=4;j++){data[n-4*j+3]=data[n-16-4*j+3];data[n-4*j+2]=y}}
  if(kind===2)for(let k=0;k<3;k++)add(2,x,y,z,0,0,r(),0xffc88a);
  if(kind===3)for(let k=0;k<8;k++)add(3,x+(r()-.5)*.3*a,y,z+(r()-.5)*.3*a,a*(.55+r()*.3),b,k/8,c??0xff8a2c);
 }
 const g=new T.BufferGeometry();
 for(const [n,a,k] of [['position',at,3],['corner',corner,2],['data',data,4],['hue',hue,4]])g.setAttribute(n,new T.Float32BufferAttribute(a,k));
 g.setIndex(index);
 const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:T.DoubleSide,
  blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
  vertexShader:`attribute vec2 corner;attribute vec4 data,hue;uniform float time;varying vec4 ink;varying vec3 spot;varying float kind,life;
  void main(){
   kind=data.x;vec3 p=position;vec2 size;float a=1.,s=hue.a*6.283;ink.rgb=hue.rgb;
   if(kind<.5){
    life=fract(time*.11+data.w);p.y+=life*data.z*2.2;p.x+=sin(s+time*.31+life*2.)*.2*life+life*life*.8;p.z+=cos(s+life*3.)*.17*life;
    size=vec2(.24+life*.95)*data.y;a=smoothstep(0.,.14,life)*(1.-life)*(1.-life)*.42;
   }else if(kind<1.5||kind>3.5){
    // The drop hangs, falls, then leaves a ring where it lands.
    float drop=kind<1.5?position.y-data.y:data.z-data.y,fall=sqrt(drop/4.9),t=fract(time*.23+data.w)*4.35;life=t;
    if(kind<1.5){float f=max(0.,t-1.);p.y-=min(drop,4.9*f*f);size=vec2(.011,.012+min(.11,f*.16));a=step(f,fall)*smoothstep(0.,.8,t)*.75;}
    else{float f=t-1.-fall;life=clamp(f/.5,0.,1.);size=vec2(.03+.2*life);a=step(0.,f)*(1.-life)*.55;}
   }else if(kind<2.5){
    float w=time*(1.7+hue.a)+data.w*80.;life=1.;
    p+=vec3(cos(w)+.4*sin(w*2.7),.55*sin(w*1.73+s)+.2*sin(w*5.),sin(w*.91+s))*(.27+.2*hue.a);
    size=vec2(.014,.009+.008*abs(sin(time*31.+s)));a=.85;
   }else{
    life=fract(time*(1.15+hue.a*.5)+data.w);p.y+=life*data.y*1.5;p.x+=sin(time*5.+s+life*4.)*.06*data.y;
    size=vec2(.3,.5)*data.y*(1.-life*.65);a=smoothstep(0.,.12,life)*(1.-life);
   }
   vec4 mv=modelViewMatrix*vec4(p,1.);
   if(kind>3.5)mv=modelViewMatrix*vec4(p+vec3(corner.x,0.,corner.y)*size.x,1.);
   else mv.xy+=corner*size;
   a*=smoothstep(kind<.5?1.:.2,kind<.5?3.:.5,-mv.z)*(1.-smoothstep(16.,32.,-mv.z));
   gl_Position=projectionMatrix*mv;if(a<.004)gl_Position=vec4(2.,2.,2.,1.);
   ink.a=a;spot=vec3(corner,s);
  }`,
  fragmentShader:`uniform sampler2D smoke;uniform float time;varying vec4 ink;varying vec3 spot;varying float kind,life;
  void main(){
   float d=length(spot.xy),a=1.-smoothstep(.3,1.,d);vec4 c;
   if(kind<.5){float n=texture2D(smoke,spot.xy*.011+spot.z+vec2(0.,-life*.012)).r*.65+texture2D(smoke,spot.xy*.024+spot.zx*.7).g*.35;a*=ink.a*smoothstep(.22,.74,n);c=vec4(ink.rgb*a*.6,a);}
   else if(kind<1.5)c=vec4(ink.rgb*a*ink.a,a*ink.a*.3);
   else if(kind<2.5)c=vec4(ink.rgb*1.3*ink.a*a,a*ink.a);
   else if(kind<3.5){vec3 f=mix(vec3(1.,.72,.3),ink.rgb*vec3(1.,.6,.4),life);c=vec4(f*a*ink.a*1.7,0.);}
   else{float ring=smoothstep(.62,.84,d)*(1.-smoothstep(.86,1.,d));c=vec4(ink.rgb*ring*ink.a*.8,0.);}
   gl_FragColor=c;
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`}));
 m.name='Steam, drops, moths and flames';m.frustumCulled=false;m.renderOrder=3;root.add(m);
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
 // A damp sheet over a rail. Lower rows swing further.
 const n=6,m=3;
 g.sway((px,py)=>[Math.max(0,y-py)*.16,seed+px*1.1],()=>g.at(x,y,z,turn,()=>{
  for(const side of [0,1])for(let j=0;j<m;j++)for(let i=0;i<n;i++){
   const p=(a,b)=>[(a/n-.5)*w*(side?-1:1),-b/m*h*(1+.06*Math.sin(a*2+seed)),.035*Math.sin(a*2.1+seed)+(side?-.012:.012)];
   g.rect(p(i,j+1),p(i+1,j+1),p(i+1,j),p(i,j),tint(c,.8+.2*Math.sin(i*2.1+seed)),.05);
  }
 }));
}
export function handLantern(g,lamps,x,y,z,lum=2.4){
 g.turn(x,y,z,[[0,0],[0,.085],[.035,.085],[.04,.06]],iron,.6,8);g.turn(x,y+.04,z,[[0,.055],[.08,.07],[.16,.05]],0xffbf6c,3.2,8);
 g.turn(x,y+.2,z,[[0,.075],[.03,.07],[.075,.03],[.1,.03],[.1,0]],iron,.6,8);g.ring(x,y+.31,z,.055,.007,iron,.6,8);
 for(let i=0;i<3;i++){const a=i*TAU/3;g.rod([x+.078*Math.sin(a),y+.03,z+.078*Math.cos(a)],[x+.07*Math.sin(a),y+.21,z+.07*Math.cos(a)],.006,iron,.6,4)}
 // Without a strength the glass only glows. A lamp in the list also gets a halo
 // several metres wide, which would swallow whatever the lantern hangs on.
 if(lum)lamps.push([x,y+.12,z,lum,0xffac50]);
}
export function cat(g,x,y,z,turn,c=0x9a6a3c){
 const dark=tint(c,.62),pale=0xc9b796;
 g.at(x,y,z,turn,()=>{
  g.turn(0,0,-.03,[[0,0],[0,.105,.15],[.07,.125,.165],[.18,.095,.12],[.29,.066,.075],[.33,.05,.05]],c,0,10);
  g.ball(0,.375,.055,.072,c,0,9,.064,.07);g.ball(0,.352,.115,.034,pale,0,6,.026,.026);g.ball(0,.2,.075,.055,pale,0,7,.1,.035);
  for(const d of [-1,1]){
   g.rod([d*.04,.415,.05],[d*.053,.487,.045],.026,dark,0,4,.003);g.rod([d*.042,.19,.08],[d*.04,.015,.115],.022,c,0,6,.02);g.ball(d*.04,.015,.13,.026,pale,0,5,.017,.034);
   g.ball(d*.029,.386,.116,.0095,0xb8d070,1.6,5);g.ball(d*.095,.05,.03,.05,c,0,6,.055,.09);
  }
  for(const h of [.13,.19,.25])g.ring(0,h,-.012,.1-(h-.13)*.2,.007,dark,0,10,PI,TAU,.02);
 });
 // The tail hangs over the edge and flicks.
 const s=Math.sin(turn),k=Math.cos(turn),w=(u,v,h)=>[x+u*k+v*s,y+h,z-u*s+v*k];
 g.sway((a,b)=>[Math.max(0,y+.06-b)*.9,5],()=>g.line([w(.08,-.12,.04),w(.17,-.05,.025),w(.2,.05,-.03),w(.2,.09,-.16),w(.21,.12,-.24)],.02,dark,0,5));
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
