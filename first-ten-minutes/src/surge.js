// What runs over the ground when an opponent sings, spits, breathes out or strikes
// wide: water, dust, soot, sung air, light, threads, fire or the wind of a blow.
// A front of the real thing, torn at its upper edge, and what it leaves on the floor
// behind it. It never stands higher than a chest, so nobody is hidden. All of them
// are one shader, and the place on the ground is the one that counts in the fight.
import * as T from 'three';
// n: number in the shader. high: metres, lean: how far the top hangs over ahead,
// cover: how much of what lies behind it is hidden, trail: how much stays on the floor.
const looks={
 water:{n:0,high:.82,lean:.16,cover:.55,trail:1},
 dust:{n:1,high:.95,lean:-.1,cover:.62,trail:.8},
 soot:{n:2,high:1.05,lean:-.1,cover:.95,trail:.9},
 song:{n:3,high:1.25,lean:-.03,cover:0,trail:.8},
 light:{n:4,high:1.1,lean:0,cover:0,trail:.7},
 thread:{n:5,high:1.25,lean:-.05,cover:.15,trail:.7},
 fire:{n:6,high:.9,lean:-.08,cover:.1,trail:1},
 wind:{n:7,high:1.2,lean:0,cover:.12,trail:.6}
};
// where: direction, height or radius, and how it fades towards the sides of the sector.
// part: 0 the front, 1 the floor behind it, 2 a mark on the floor.
export function shape(half,field){
 const n=Math.max(8,Math.round(half*24)),pos=[],where=[],part=[],index=[];
 const strip=(points,kind)=>{
  const from=part.length,m=points.length;
  for(let i=0;i<=n;i++){
   const a=-half+2*half*i/n,s=half>3?1:Math.min(1,(1-Math.abs(a)/half)*2.4),x=Math.sin(a),z=Math.cos(a);
   for(const [r,v] of points){pos.push(x*r,kind?.03:v,z*r);where.push(a,v,s*s*(3-2*s));part.push(kind)}
  }
  for(let i=0;i<n;i++)for(let j=0;j<m-1;j++){const a=from+i*m+j;index.push(a,a+1,a+m,a+1,a+m+1,a+m)}
 };
 if(field)strip([.02,.35,.7,1].map(r=>[r,r]),2);
 else{strip([[.7,0],[.88,.62],[1,1]],1);strip([0,.34,.68,1].map(v=>[1,v]),0)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('where',new T.Float32BufferAttribute(where,3));g.setAttribute('part',new T.Float32BufferAttribute(part,1));g.setIndex(index);return g;
}
// The swings of a string (whole waves only, so that the ring closes) are worked out per
// corner, and every point asks for noise once or twice, never more: at the height of a
// song half the picture is made of this.
const vertexShader=`attribute vec3 where;attribute float part;uniform float high,lean,time;varying vec3 at;varying vec2 way;varying vec4 sway;varying float bit,last;
 float swing(float k){return .5*sin(where.x*(3.+k)+time*(3.+k)+k*2.4)+.3*sin(where.x*(7.+k)-time*5.+k)+.2*sin(where.x*(13.-k)+time*7.+k*4.);}
 void main(){
  at=where;bit=part;way=vec2(sin(where.x),cos(where.x));vec3 p=position;float v=where.y;sway=vec4(0.);last=0.;
  if(part<.5){sway=vec4(swing(0.),swing(1.),swing(2.),swing(3.));last=swing(4.);p.y=.03+v*high;vec4 w=modelMatrix*vec4(p,1.);w.xz+=normalize(mat3(modelMatrix)*vec3(way.x,0.,way.y)).xz*lean*v*v;gl_Position=projectionMatrix*viewMatrix*w;}
  else gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`;
// around(R,h,t): noise that goes round the ring without a seam, about 6 R cells on the
// way. h moves it by that many cells with the height, t lets it drift.
const fragmentShader=`uniform sampler2D grain;uniform vec3 tint;uniform float power,look,time,seed,cover,trail,gone;varying vec3 at;varying vec2 way;varying vec4 sway;varying float bit,last;
 vec4 soft(vec2 p){vec2 i=floor(p),f=fract(p);return textureLod(grain,(i+f*f*(3.-2.*f))*.00390625+seed,0.);}
 vec4 around(float R,float h,float t){return soft(way*(R+h)+vec2(.8,.6)*t);}
 float line(float x,float w){x=abs(x)/w;return max(0.,1.-x*x);}
 void main(){
  float v=at.y,s=0.,c=0.,a=0.;vec3 rgb=tint;if(power*at.z<.004)discard;
  if(bit>1.5){
   // The mark on the floor: how far it will reach. Its rim is a little uneven, the
   // middle shows what is coming, thin enough to see the stones through it.
   vec4 g=soft(way*v*9.+time*.36);float n=g.r,m=g.g,r=v+.03*(m-.5);
   s=line(r-.972,.015)*(.28+.6*n)+smoothstep(.86,.975,r)*smoothstep(.99,.97,r)*(.06+.5*n*n);
   float q=.4*n;
   if(look<.5){q=1.-abs(n-m);q*=q*q;q*=q*.75;}
   else if(look<2.5)q=smoothstep(.3,.8,n*.45+m*.55)*.8;
   else if(look<3.5){q=.5+.5*cos(v*34.-time*5.+3.*m);q*=q*q*.6;}
   else if(look<4.5){q=around(30.,0.,time*.8).r;q=q*q*q*(1.1-v)+step(.93,n)*.4;}
   else if(look<5.5){q=around(46.,0.,0.).r;q*=q*q;q=max(q*q,line(fract(v*7.+.5*m)-.5,.07))*.55;}
   else if(look<6.5){q=1.-abs(n+m-1.);q*=q*q;q*=q*.9;}
   gl_FragColor=vec4(tint*(s+q*(.12+.3*v*v)*smoothstep(1.,.95,v))*power,0.);return;
  }
  // The floor right behind the front.
  if(bit>.5){
   vec4 g=around(22.,v*15.,time*3.);float n=g.r,m=g.g;
   s=v*v*(.08+.5*smoothstep(.4,.9,n*.6+m*.4))+line(v-.95+.05*(g.b-.5),.045)*(.12+1.05*m*m+.3*n);
   s*=trail*smoothstep(1.,.985,v);c=s*cover*.5;
   if(look>1.5&&look<2.5){rgb=mix(tint*.22,vec3(1.5,.42,.07),line(v-.955,.05)*m*m);c=v*v*.95*smoothstep(.2,.7,n);s=max(s,c*.8);}
  }
  else if(look<.5){
   // Water: a clear wall with a crest of foam that breaks off in shreds.
   vec4 g=around(11.,0.,time*2.5),e=around(38.,v*13.,time*9.);float top=.36+.36*g.r+.24*g.g,f=e.r,k=e.g;if(v>top+.21)discard;
   a=smoothstep(top,top-.07,v);float crest=line(v-top+.08,.13)*(.3+.95*f)+smoothstep(top+.2,top,v)*smoothstep(.62,.8,f)*step(top,v)*.7;
   s=a*(.07+.34*k*k*v+.2*f*f*f*(1.-v))+crest*.72;c=crest*.55+a*.1;
  }
  else if(look<2.5){
   // Dust and soot roll: thick below, in lumps, fraying above.
   float m=around(14.,v*7.,time*5.).r,f=around(44.,v*20.,time*9.).r,d=m*.66+f*.34;
   a=smoothstep(v*.62+.1,v*.62+.5,d)*(1.-v)*smoothstep(-.03,.05,v);s=a*(.22+.62*smoothstep(.3,.8,m*.6+f*.4));c=a;
   if(look>1.5){float e=smoothstep(.86,.95,around(64.,v*34.,time*17.).r),q=1.-v;q*=q;rgb=tint*(.12+.3*m*m)+vec3(1.5,.42,.07)*(e*2.2+.35*q*q*q*m);a=min(1.,a*1.5);s=a*.7;c=a;}
  }
  else if(look<3.5){
   // Sung air: ripples that tremble, swell and break off, no drawn circles.
   float x=v*3.+.42*sway.y+.16*last,i=floor(x),l=sin(3.14159*(x-i)),h=around(2.4,i*2.7,time*1.6).r;l*=l;l*=l;l*=l*l;
   s=(l*smoothstep(.25,.75,h)*.9+.05*h)*(1.-v*.7)*smoothstep(1.,.8,v)*smoothstep(0.,.1,v);
  }
  else if(look<4.5){
   // Light: rays of uneven height, glitter between them.
   float ray=around(52.,0.,time*.9).r,b=.5+.5*sway.x,top=.15+.85*ray*ray*(.3+b);
   s=smoothstep(top,0.,v)*ray*ray*(.35+.75*b)+smoothstep(.93,.98,around(80.,v*50.,time*7.).g)*(1.-v)*1.2+line(v,.09)*.2;
  }
  else if(look<5.5){
   // Threads: five on their way at once, each at its own height, crossing.
   vec4 g=around(8.,0.,time*3.),y=vec4(.12,.29,.46,.63)+.13*sway,l=max(vec4(0.),1.-pow(abs(v-y)*58.,vec4(2.)));
   s=dot(l,.15+.85*g)+line(v-.8-.13*last,.017)*(.15+.85*g.g)+.03*(1.-v);c=s*.3;
  }
  else if(look<6.5){
   // Fire: tongues, hot and pale at the root.
   float n=around(20.,v*5.-time*8.,time).r,m=around(42.,v*11.-time*15.,time).r,d=n*.62+m*.38;
   a=smoothstep(v*.8+.06,v*.8+.4,d);s=a*(1.2-v)*(.4+.7*m);rgb=mix(tint*vec3(1.,.55,.35),tint*vec3(1.05,1.25,1.7),smoothstep(.5,0.,v)*d);c=a*.4;
  }
  else{
   // The wind of a wide blow: long streaks at the height of the weapon.
   float x=v*13.+.8*sway.z,i=floor(x),q=around(1.8,i*.7,time*2.).r,l=sin(3.14159*(x-i)),k=around(16.,v*7.,time*5.).r;
   s=l*l*l*smoothstep(.45,.95,q)*line(v-.68,.36)*.75+k*k*max(0.,.3-v)*1.1;c=s*.25;
  }
  // It thins out in shreds when it is over.
  float left=gone>0.?smoothstep(gone*1.15-.25,gone*1.15+.05,around(13.,v*6.,0.).r):1.,k=power*at.z*left;if(k*max(s,c)<.004)discard;
  gl_FragColor=vec4(rgb*s*k,min(.9,c*cover*k));
 }`;
export function material(grain){
 const u=(value)=>({value});
 return new T.ShaderMaterial({name:'surge',uniforms:{grain:u(grain),tint:u(new T.Vector3()),power:u(0),look:u(0),time:u(0),seed:u(0),cover:u(0),trail:u(1),gone:u(0),high:u(1),lean:u(0)},vertexShader,fragmentShader,
  transparent:true,side:T.DoubleSide,forceSinglePass:true,depthWrite:false,blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor});
}
export function dress(m,look,color){
 const o=looks[look]||looks.song,u=m.uniforms;u.look.value=o.n;u.high.value=o.high;u.lean.value=o.lean;u.cover.value=o.cover;u.trail.value=o.trail;u.tint.value.set(...color);u.seed.value=Math.random();u.power.value=u.gone.value=0;
}
