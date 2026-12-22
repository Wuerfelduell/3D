// The glass of the cabinet of mirrors: every pane in one mesh and one shader. Nothing
// is really mirrored, that would cost a second picture. Behind each pane lies a painted
// room at a depth, so it moves against its frame like a reflection. What it never shows
// is you, and in this case that is as it should be.
// Kinds: 0 bent mirror of the show, 1 violet mirror, 2 wall of arches, 3 scraped
// mirror, 4 the shutter of the great camera, 5 splinters on the floor.
import * as T from 'three';
const {sin,cos,PI,min,max}=Math;
export class Glass{
 constructor(){this.pos=[];this.nor=[];this.pane=[];this.info=[];this.from=[];this.index=[]}
 vertex(p,n,pane,info,from=p){this.pos.push(...p);this.nor.push(...n);this.pane.push(...pane);this.info.push(...info);this.from.push(...from);return this.pos.length/3-1}
 // A pane with its foot at (x, y, z), looking along `turn` (0 is +z). round: arched top.
 panel(x,y,z,turn,w,h,kind,seed=0,i=-1,round=true){
  const n=[sin(turn),0,cos(turn)],t=[cos(turn),0,-sin(turn)],at=(a,b)=>this.vertex([x+t[0]*a,y+b,z+t[2]*a],n,[a,b,w,h],[kind,seed,i]),r=round?w/2:0,m=at(0,h*.45),rim=[at(-w/2,0),at(w/2,0)];
  if(round)for(let k=0;k<=14;k++){const a=PI*k/14;rim.push(at(r*cos(a),h-r+r*sin(a)))}else rim.push(at(w/2,h),at(-w/2,h));
  for(let k=0;k<rim.length;k++)this.index.push(m,rim[k],rim[(k+1)%rim.length]);
 }
 // What lies below a mirror once it is broken. Each splinter starts where it was in the frame.
 splinters(x,y,z,turn,w,h,i,r,n=22){
  const N=[sin(turn),0,cos(turn)],t=[cos(turn),0,-sin(turn)];
  for(let k=0;k<n;k++){
   const a=(r()-.5)*w,b=.2+r()*(h-.4),out=.15+r()*r()*1.7,side=a*1.25+(r()-.5)*.5,s=.05+r()*.13,q=r()*6.3,c=[x+t[0]*side+N[0]*out,.012+r()*.01,z+t[2]*side+N[2]*out],f=[x+t[0]*a+N[0]*.03,y+b,z+t[2]*a+N[2]*.03],id=[];
   for(let j=0;j<3;j++){const e=q+j*2.1+r()*.5,l=s*(.7+r()*.6);id.push(this.vertex([c[0]+l*cos(e),c[1],c[2]+l*sin(e)],[0,1,0],[a,b,w,h],[5,r()*9,i],[f[0]+t[0]*l*cos(e),f[1]+l*sin(e),f[2]+t[2]*l*cos(e)]))}
   this.index.push(...id,id[0],id[2],id[1]);
  }
 }
 make(root,count){
  const g=new T.BufferGeometry();for(const [n,a,k] of [['position',this.pos,3],['normal',this.nor,3],['pane',this.pane,4],['info',this.info,3],['from',this.from,3]])g.setAttribute(n,new T.Float32BufferAttribute(a,k));g.setIndex(this.index);
  const u={time:{value:0},stir:{value:.3},pour:{value:0},all:{value:0},iris:{value:.35},broken:{value:new Float32Array(count)}};
  const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:u,vertexShader:`
   attribute vec4 pane;attribute vec3 info,from;varying vec4 vPane;flat varying vec3 vInfo;varying vec3 wp,wn;flat varying float br;uniform float broken[${count}],all;
   void main(){
    vPane=pane;vInfo=info;wn=normal;br=info.z<-.5?0.:broken[int(info.z+.5)];if(info.x>.5&&info.x<1.5)br=max(br,all*step(fract(info.y*.37),.93));
    vec3 p=position;
    if(info.x>4.5){float k=clamp(br*1.15,0.,1.);p=mix(from,position,vec3(k,k*k,k));if(br<.02)p=vec3(0.,-99.,0.);}
    vec4 w=modelMatrix*vec4(p,1.);wp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;
   }`,fragmentShader:`
   varying vec4 vPane;flat varying vec3 vInfo;varying vec3 wp,wn;flat varying float br;uniform float time,stir,pour,all,iris;
   float h1(float n){return fract(sin(n*12.9898)*43758.5453);}
   float h2(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
   float soft(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
   // How far inside a pointed arch of half width w and height h.
   float gothic(vec2 p,float w,float h){float s=h-w*1.35,x=abs(p.x);return p.y<s?min(w-x,p.y+4.):w*1.62-length(vec2(x+w*.62,p.y-s));}
   // One of the twelve: hat or hair, shoulders, a long coat.
   float guest(vec2 p,float k){
    float tall=1.5+.3*h1(k),x=p.x,y=p.y/tall,w=y<.8?mix(.27,.15,smoothstep(0.,.62,y))+.07*smoothstep(.62,.74,y)*(1.-smoothstep(.76,.83,y)):0.;
    float body=smoothstep(.02,-.02,abs(x)-w)*step(y,.84),head=smoothstep(.02,-.02,length(vec2(x,(p.y-tall*.92)*.82))-.105);
    float hat=h1(k+3.)>.5?smoothstep(.02,-.02,max(abs(x)-.095,abs(p.y-tall*1.06)-.12))+smoothstep(.02,-.02,max(abs(x)-.19,abs(p.y-tall*.99)-.018)):0.;
    return clamp(max(body,head)+hat,0.,1.);
   }
   // Lines that run out from where it was struck. z names the piece.
   vec3 web(vec2 p,float k){
    vec2 c=vec2((h1(k)-.5)*.5*vPane.z,vPane.w*(.35+.4*h1(k+1.))),v=p-c;float r=length(v),n=9.,a=atan(v.y,v.x)/6.2832*n+.22*soft(p*3.1+k)+h1(k+5.),s=floor(a),q=r*2.1+h1(mod(s,n)+k)*1.4,line=abs(fract(a)-.5);
    line=(.5-line)/n*6.2832*r;float cross_=(.5-abs(fract(q)-.5))/2.1;
    return vec3(line,cross_,h2(vec2(mod(s,n),floor(q)+k)));
   }
   vec3 violet(vec2 pane,vec3 d,float seed,float calm,float tall){
    vec3 c=mix(vec3(.02,.012,.045),vec3(.13,.135,.2),smoothstep(.2,6.,pane.y+d.y/d.z*6.));
    for(int i=0;i<4;i++){
     float n=float(i),D=9.4-2.3*n,near=n/3.;vec2 q=pane+d.xy/d.z*D;q.x+=seed*1.7+n*.63;q.y=(q.y+.2)/(1.05+.1*n);
     float s=1.9-.18*n,id=floor(q.x/s),x=q.x-(id+.5)*s,a=gothic(vec2(x,q.y),.62-.03*n,tall*(3.1+.9*h1(id+n*7.))),px=.012+.004*D;
     vec3 wall=mix(vec3(.085,.07,.15),vec3(.022,.012,.05),near)*(.55+.6*smoothstep(0.,4.5,q.y))*(.75+.5*soft(q*vec2(2.6,1.1)+n*9.));
     c=mix(c,wall,(1.-smoothstep(-px,px,a))*.86);
     c+=mix(vec3(.08,.07,.14),vec3(.15,.1,.22),near)*(1.-smoothstep(.03,.03+px*2.,abs(a-.02)))*(.3+.3*near);
     c+=vec3(.05,.055,.075)*smoothstep(0.,.5,a)*(.35+.65*smoothstep(1.,4.,q.y))*.5;
    }
    // They stand between the arches, and when he calls them they come to the glass.
    for(int i=0;i<2;i++){
     float n=float(i),D=mix(4.8-1.7*n,2.3-1.2*n,calm<.5?stir:0.);vec2 q=pane+d.xy/d.z*D;q.x+=seed*2.3+n*.7;q.y+=.35;float s=.98,id=floor(q.x/s),k=id*3.1+seed*7.+n*19.;
     float x=q.x-(id+.5)*s+.09*sin(time*(.5+.3*h1(k))+k)*(.5+stir);float g=guest(vec2(x+.03*sin(q.y*5.+time*.9+k)*stir,q.y),k)*step(.3,h1(k+9.));
     c=mix(c,vec3(.006,.003,.016),g*(.45+.5*stir)*(1.-calm));
    }
    return c;
   }
   vec3 show(vec2 pane,vec3 d,float seed){
    vec2 q=pane+d.xy/d.z*3.6;float bend=.34*sin(q.y*2.3+seed*3.)+.14*sin(q.y*4.7+seed+time*.12);q.x+=bend;
    vec3 c=mix(vec3(.028,.06,.075),vec3(.06,.105,.125),smoothstep(0.,3.4,q.y));
    float band=sin(q.x*3.3+seed*5.+sin(q.y*1.7+seed)*1.5);c+=vec3(.05,.085,.095)*smoothstep(.2,.95,band)-vec3(.02,.035,.04)*smoothstep(.3,.9,-band);
    float s=1.55,id=floor(q.x/s);vec2 l=vec2(q.x-(id+.5)*s,(q.y-2.2-.25*h1(id+seed))*.8);float r=dot(l,l);c+=vec3(1.5,.72,.2)*(.75*exp(-r*70.)+.11*exp(-r*5.));
    float top=smoothstep(3.1,3.3,q.y+.25*abs(sin(q.x*2.4)));c=mix(c,(sin(q.x*7.)>0.?vec3(.17,.035,.03):vec3(.25,.17,.1))*.8,top*.9);
    c=mix(c,vec3(.17,.105,.05)*(.75+.5*soft(q*vec2(3.,14.))),1.-smoothstep(-.35,.1,q.y));
    return c;
   }
   void main(){
    vec3 V=normalize(wp-cameraPosition),n=normalize(wn);if(vInfo.x>4.5){vec3 r=reflect(V,vec3(0.,1.,0.));float k=pow(clamp(.5+.5*sin(r.x*9.+r.z*7.+vInfo.y*4.),0.,1.),3.);gl_FragColor=vec4(mix(vec3(.05,.045,.09),vec3(.42,.4,.62),k),1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
     return;}
    vec3 t=vec3(n.z,0.,-n.x),d=vec3(dot(V,t),V.y,max(.16,-dot(V,n)));vec2 p=vPane.xy;float seed=vInfo.y,kind=vInfo.x;
    vec2 edge=vec2(vPane.z*.5-abs(p.x),min(p.y,vPane.w-p.y));vec3 c;
    float glint=smoothstep(.9,1.,sin((p.x*1.2-p.y*.8+d.x*1.6)*2.2+seed*4.))*.5+smoothstep(.97,1.,sin((p.x*1.2-p.y*.8+d.x*1.6)*2.2+seed*4.+.8));
    if(kind<.5){c=show(p,d,seed)*(vPane.w>5.?.34:.6)+vec3(.05,.08,.09)*glint;}
    else if(kind>3.5){
     // Eight blades that close to a black hole. The hole looks at you.
     float r=length(p-vec2(0.,vPane.w*.5)),a=atan(p.y-vPane.w*.5,p.x)+r*1.7*(1.-iris*.5)+time*.03,R=vPane.z*.5,hole=R*(.18+.5*iris),b=a/6.2832*8.;float f=fract(b);
     float in_=r-hole*(.94+.08*cos((f-.5)*.785));c=mix(vec3(.05,.035,.085),vec3(.2,.14,.32),f*f)*(.5+.7*r/R)+vec3(.3,.22,.4)*smoothstep(.05,0.,f)*.35;
     c=mix(vec3(.002,.001,.004)+vec3(.24,.1,.5)*stir*pow(clamp(r/hole,0.,1.),3.)*.35,c,smoothstep(-.01,.012,in_));c+=vec3(.55,.42,.7)*exp(-abs(in_)*46.)*.45;c*=smoothstep(R*1.02,R*.9,r)*.9+.1;c+=vec3(.4,.38,.5)*pow(max(0.,1.-length(p-vec2(-R*.4,vPane.w*.5+R*.45))/(R*.42)),3.)*.5;
    }
    else{
     // The silver runs back down over the glass, with drops ahead of it.
     float front=mix(vPane.w+.4,-.5,pour)-.35*soft(vec2(p.x*5.+seed*9.,1.))*step(.001,pour),full=kind<1.5||kind>2.5?smoothstep(.03,-.03,front-p.y)*step(.001,pour):pour*.6;
     c=violet(p,d,seed,full,kind>1.5&&kind<2.5?1.36:1.);
     if(kind>1.5&&kind<2.5)c*=.46;
     else{
      c=c*1.25+vec3(.055,.045,.085)*glint;vec3 w=web(p,seed*13.);float old=step(.45,h1(seed+2.))*(1.-full),k=max(old,smoothstep(0.,.1,br));
      float px=length(fwidth(p))*.8,wide=max(.006,px),crack=max(smoothstep(wide,0.,w.x),smoothstep(wide,0.,w.y)*step(.35,w.z)*.8)*min(1.,.012/wide);
      float gone=step(w.z,br*.82-.02);
      if(kind>2.5){
       // Scraped off in long clean strips, from top to bottom.
       float x=p.x*8.+seed,s=floor(x),run=smoothstep(.02,.06,.5-abs(fract(x)-.5))*step(h1(s+4.),.78)*smoothstep(.25,.3,p.y+.3*h1(s))*smoothstep(vPane.w-.15,vPane.w-.25,p.y+.5*h1(s+8.));gone=max(gone,run*(1.-full));k=0.;
      }
      vec3 back=vec3(.03,.021,.026)*(.6+.8*soft(vec2(p.x*46.,p.y*2.4)))+vec3(.035,.03,.05)*smoothstep(.985,1.,soft(vec2(p.x*90.,p.y*3.)))*2.;
      c=mix(c,back,gone);c+=vec3(.42,.36,.58)*crack*k*(1.-.6*gone);
      c=mix(c,c*vec3(1.1,1.5,1.6)+vec3(.05,.075,.09)*(.7+.6*sin(p.x*3.+p.y*1.4+d.x*4.)),full);c+=vec3(.8,.9,1.1)*exp(-abs(front-p.y)*24.)*step(.001,pour)*step(pour,.999);
     }
    }
    if(kind<3.5)c*=.5+.5*smoothstep(0.,.09,min(edge.x,edge.y));
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`}));
  m.name='Looking glass';root.add(m);return {mesh:m,u};
 }
}
