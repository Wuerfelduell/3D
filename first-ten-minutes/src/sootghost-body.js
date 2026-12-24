import {PI,tau,sin,cos,abs,max,min,exp,clamp,mix,ramp,shade,cloth,bulb} from './cast-mesh.js';

// The body of the soot ghost: the old shift out of the chimney. A shaggy cloud of soot
// with a furnace behind its teeth, the leather of a stoker over its shoulders, the iron
// door of the flue on its back, and two more faces that press out of the soot. It hangs
// on the bones of gasghost.js, which moves it.
const ASH=cloth(0x8d8482),GREY=cloth(0x514b4d),SOOT=cloth(0x2d292b),BLACK=cloth(0x131113),RUST=cloth(0x86492f),RUSTY=cloth(0x4a281d),SLAG=shade(0x1c1a1f,1,.5,.1,1),BONE=shade(0x9a9184,1,.6,0,0);
const PLATE=shade(0x565a64,1,.5,.55,1),EDGE=shade(0x7f8590,1,.38,.65,1),BROWN=shade(0x6a3d28,1,.75,.25,1),BLACKED=shade(0x24252a,1,.6,.4,1);
const EMBER=bulb(0xff6a1e,2.6),HOT=bulb(0xffb45a,3.6),DULL=bulb(0xb52a0a,1.1);
// Negative light marks soot that frays and blows away, see gasMaterial.
const loose=(c,k)=>({...c,emit:-clamp(k,.01,1)}),firm=c=>({...c,emit:-.001});
const blend=(a,b,k)=>({...a,r:mix(a.r,b.r,k),g:mix(a.g,b.g,k),b:mix(a.b,b.b,k),emit:mix(a.emit,b.emit,k),rough:mix(a.rough,b.rough,k)});
const norm=([x,y,z])=>{const l=Math.hypot(x,y,z)||1;return [x/l,y/l,z/l]};
// Height, half width, half depth, middle: narrow below the chest, wide and torn at the floor.
const R=[[0,.3,.27,-.05],[.3,.27,.24,-.04],[.62,.225,.2,-.02],[.95,.2,.17,.0],[1.2,.235,.18,.01],[1.4,.265,.18,-.01],[1.52,.19,.16,.0],[1.62,.12,.12,.05]];
const prof=(y,k)=>{let i=0;while(i<R.length-2&&R[i+1][0]<y)i++;return mix(R[i][k],R[i+1][k],clamp((y-R[i][0])/(R[i+1][0]-R[i][0])))};
const around=(a,y,k=1)=>[prof(y,1)*k*sin(a),y,prof(y,3)+prof(y,2)*k*cos(a)];

export function sootBody({c,spine,arms,pipes,needle,jaw,sheet,tie,body,chain,random,ARM,SHOULDER}){
 const head=spine[4],from=()=>c.pos.length/3,hang=(start,how)=>{for(let i=start;i<from();i++)tie(i,how(c.pos[i*3],c.pos[i*3+1],c.pos[i*3+2]))};
 // One lock of soot: it leaves the body along `out` and is drawn upwards or down by `pull`.
 const lock=(p,out,pull,long,wide,tone,thin,how,n=4,rings=5)=>{
  const start=from(),d=norm(out),w=random()*tau;
  c.pipe(Array.from({length:rings+1},(_,j)=>{const v=j/rings,s=.022*long/.2*sin(v*5+w)*v;return [p[0]+d[0]*long*v+pull[0]*v*v+s,p[1]+d[1]*long*v+pull[1]*v*v,p[2]+d[2]*long*v+pull[2]*v*v+s*.7,wide*(1-v)**.95*(1+.5*v)*(1+.2*sin(v*9+w))+.0012,.62+.5*v]}),wide,(j,i)=>loose(blend(tone,i%2?ASH:SOOT,i%2?.3*j/rings:.35),mix(.03,thin,(j/rings)**1.5)),n,false);
  hang(start,how);
 };

 // The core: a chimney of soot with a dull fire in it.
 sheet(16,26,(v,u)=>{const a=u*tau+v*1.1,y=mix(1.6,.03,v),f=.5*sin(a*5+y*7)+.5*sin(a*9-y*5+2),k=.93+.1*f;return [...around(a,y,k),.62+.42*f,mix(.02,.6,ramp(.55,1,v))]},(v,u)=>blend(SOOT,BLACK,.35+.3*sin(u*31+v*9)),body,{closed:true,flip:true});
 // Torn strips over it, broad at the bottom.
 for(let i=0;i<21;i++){const a0=(i+.6*random())/21*tau,top=(i%3?1.12:1.3)-.45*random(),end=-.02+.24*random(),w=.075+.05*random(),out=.05+.13*random(),lean=(random()-.5)*.7,tone=[SOOT,GREY,BLACK,SOOT,GREY][i%5];
  sheet(7,2,(v,u)=>{const y=mix(top,end,v),e=2*u-1,h=w*(1-.8*v**2.2)*(1+.25*sin(v*10+i))/max(.12,prof(y,1)),a=a0+lean*v*v+e*h,q=around(a,y,1.05+.05*sin(v*8+i)-.06*e*e);return [q[0]+out*v*v*sin(a0),q[1]+.07*ramp(.75,1,v)*(i%3),q[2]+out*v*v*cos(a0)-.04*v*v,1.15-.4*abs(e),mix(.03,.85,v**1.6)]},(v,u)=>blend(tone,ASH,.16*(1-abs(2*u-1))+.12*v),body,{flip:true})}
 // Glowing cracks where the fire eats through.
 const crack=(at,how)=>{const start=from();c.pipe(at,.004,(j)=>j<2||j>at.length-3?DULL:EMBER,3,false);hang(start,how)};
 for(let i=0;i<9;i++){let a=mix(-1.25,1.25,i/8)+.2*(random()-.5),y=.7+.5*random();const n=6+i%3;crack(Array.from({length:n},(_,j)=>{const q=around(a,y,1.05);a+=(random()-.5)*.3;y-=.02+.035*random();return [...q,(.0015+.0035*sin(PI*(j+.3)/n))*(.6+.8*random())]}),body)}
 // Clumps that slide down it.
 for(let i=0;i<46;i++){const a=i*2.39996,y=mix(1.24,.3,(i+.5)/46),q=around(a,y,.98);lock(q,[sin(a)*.8,-.55,cos(a)*.8],[0,-.09-.05*random(),0],.12+.1*random(),.03+.016*random(),[GREY,SOOT,GREY,BLACK,SOOT][i%5],.6,body,4,4)}

 // Slips from the pay desk, singed at the corners.
 for(let i=0;i<14;i++){const a0=random()*tau,y0=.4+.72*random(),h=.08+.035*random(),w=.032+.014*random(),k=1.18+.1*random(),tip=(random()-.5)*.8;
  sheet(3,2,(v,u)=>{const e=2*u-1,y=y0-h*v+.2*tip*e*w,q=around(a0+e*w/max(.12,prof(y,1))+tip*v*.12,y,k*(1+.1*v*v));return [q[0],q[1],q[2]+.01*sin(v*3+i),1,.02+.3*ramp(.6,1,v)*abs(e)]},v=>blend(cloth(0xd6c598),cloth(0x2a1c12),ramp(.55,1,v)*.8+.12*random()),body,{flip:true})}

 // A stoker's leather over the shoulders, burnt along the hem.
 const shoulders=(x,y)=>{const w=ramp(.17,.34,abs(x))*.75;return [...body(x,y).map(([b,k])=>[b,k*(1-w)]),[arms[x>0?0:1].b[0],w]]};
 sheet(7,40,(v,u)=>{const a=u*tau,s=abs(sin(a)),torn=.1*abs(sin(a*3.5+.4))**1.4+.045*sin(a*9+1),f=.6*cos(a*7+v*2.5)+.4*sin(a*12),y=1.565-mix(.42,.2,s)*v**1.5-torn*v**2.2;
  return [mix(.12,.345,v**.62)*sin(a)*(1+.07*f*v),y,.0+mix(.12,.235,v**.7)*cos(a)*(1+.09*f*v),.78+.42*f*v-.2*v*v,.001]},(v,u)=>firm(blend(blend(RUST,RUSTY,clamp(.25+.35*sin(u*47+v*6)*v)),BLACK,ramp(.88,1,v)*.7)),shoulders,{closed:true,flip:true});
 for(const t of [0,.5])sheet(1,40,(v,u)=>{const a=u*tau,s=abs(sin(a)),w=.86,torn=.1*abs(sin(a*3.5+.4))**1.4+.045*sin(a*9+1),f=.6*cos(a*7+w*2.5)+.4*sin(a*12),y=1.565-mix(.42,.2,s)*w**1.5-torn*w**2.2;return [(mix(.12,.345,w**.62)*(1+.07*f*w)+.004)*sin(a),y+t*.05-.006*v,(mix(.12,.235,w**.7)*(1+.09*f*w)+.004)*cos(a),1,.001]},firm(blend(RUST,ASH,.25)),shoulders,{closed:true,flip:true});

 // Head: a cloud with a mouth in it. Finer in front, where the face is.
 const C=[0,1.69,.12],grin=x=>1.594+2.1*x*x,jawed=(x,y,z)=>{const k=ramp(.05,.16,z)*ramp(grin(x)+.012,grin(x)-.018,y)*ramp(.16,.1,abs(x));return [[jaw,k],[head,(1-k)*ramp(1.5,1.6,y)],[spine[3],(1-k)*(1-ramp(1.5,1.6,y))]]};
 const face=(u,v)=>{const t=u*tau,a=t-.62*sin(t),b=PI*(v-.5)+.16*sin(tau*v),r=cos(b),front=ramp(.1,.7,cos(a)),f=.5*sin(a*6+b*5)+.5*sin(a*9-b*8+1),x=.158*r*sin(a)*(1+.07*f),y=C[1]+.182*sin(b)*(1+.03*f);let z=C[2]+.168*r*cos(a)*(1+.05*f);
  const gap=front*exp(-((x/.098)**4))*exp(-(((y-grin(x)+.004)/.03)**2)),eye=front*exp(-(((abs(x)-.062)/.03)**2)-(((y-1.712)/.024)**2)),brow=front*exp(-(((abs(x)-.058)/.05)**2)-(((y-1.752+.22*abs(x))/.02)**2)),cheek=front*exp(-(((abs(x)-.085)/.035)**2)-(((y-1.652)/.03)**2));
  z+=-.085*gap-.03*eye+.028*brow+.02*cheek;return {q:[x,y,z,.85+.2*f+.35*cheek+.3*brow-.55*eye,0],gap,eye}};
 {const start=from();c.grid(26,38,(j,i,u,v)=>face(u,v).q,(j,i,u,v)=>{const {gap,eye}=face(u,v);if(gap>.3)return gap>.75?HOT:gap>.5?EMBER:DULL;return loose(blend(blend(SOOT,GREY,.5+.4*sin(i*1.7+j)),BLACK,clamp(eye*1.3)),.02)},true,false);hang(start,jawed)}
 // Teeth of slag, none like the other, and the fire stands behind them.
 for(const [n,s] of [[8,-1],[7,1]])for(let i=0;i<n;i++){const x=mix(-.088,.088,(i+.5+.25*(random()-.5))/n),y=grin(x)+(s<0?.03:-.036),long=(s<0?.042:.036)*(.65+.6*random()),z=C[2]+.168*Math.sqrt(max(.05,1-(x/.158)**2-((y-C[1])/.182)**2))-.004,start=from();
  c.pipe([[x,y,z-.006,.0125],[x+.002,y+s*long*.45,z+.004,.0095],[x+.004*(random()-.5),y+s*long,z+.002,.0012]],.01,(j)=>firm(j?blend(SLAG,BONE,.35*j):SLAG),4,false);hang(start,()=>[[s<0?head:jaw,1]])}
 // Three men look out of it. The one in the middle has eyes that still burn well.
 for(const s of [-1,1]){const start=from();c.ball(s*.063,1.709,C[2]+.144,.025,.0135,.013,(j)=>j>2&&j<5?HOT:EMBER,9,6,p=>{const x=p[0]-s*.062;return [p[0],p[1]+s*x*.42,p[2],p[3]]});hang(start,()=>[[head,1]])}
 // Brows, beard and mane.
 const headed=(x,y)=>[[head,ramp(1.48,1.62,y)],[spine[3],1-ramp(1.48,1.62,y)]];
 for(let i=0;i<9;i++){const x=mix(-.125,.125,i/8);lock([x,1.757+.1*abs(x),C[2]+.15-1.3*x*x],[x*2,.35,.55],[x*.5,.03,-.03],.075+.03*random(),.021,i%2?GREY:SOOT,.25,headed,4,3)}
 for(let i=0;i<8;i++){const x=mix(-.1,.1,i/7),start=from();lock([x,1.535+.6*x*x,C[2]+.115-2.2*x*x],[x*2.5,-1,.35],[0,-.02,.03],.08+.06*random(),.022,i%2?SOOT:GREY,.4,()=>[[jaw,.85],[head,.15]],4,3)}
 for(let i=0;i<58;i++){const k=(i+.5)/58,a=i*2.39996,b=mix(1.35,-.55,k),r=cos(b),x=.15*r*sin(a),y=C[1]+.17*sin(b),z=C[2]+.155*r*cos(a);if(cos(a)>.35&&b<.55)continue;
  lock([x,y,z],[r*sin(a),.55+sin(b)*.7,r*cos(a)-.45],[0,.07+.09*random(),-.09],.13+.15*random()*(b>0?1:.8),.034+.018*random(),[SOOT,GREY,SOOT,BLACK,GREY][i%5],.55+.3*random(),headed)}
 // More of it on the shoulders, over the leather.
 for(let i=0;i<34;i++){const a=(i+.5)/34*tau,s=sin(a),x=.2*s,y=1.5+.03*random(),z=-.0+.14*cos(a),out=cos(a)>0?.5:1;lock([x,y,z],[s*1.3,.12+.3*random(),cos(a)*.8],[s*.03,-.07-.05*random(),0],(.11+.08*random())*(.6+.4*out),.032+.012*random(),i%3?SOOT:GREY,.5,shoulders)}

 // The other two press out of it: brow, sockets, a mouth that calls, and embers in it.
 const mask=(X,Y,Z,yaw,tilt,size,how)=>{const start=from(),place=(x,y,z)=>{const q=x*cos(tilt)-y*sin(tilt),h=x*sin(tilt)+y*cos(tilt);return [X+size*(q*cos(yaw)+z*sin(yaw)),Y+size*h,Z+size*(z*cos(yaw)-q*sin(yaw))]},dent=(d,w)=>exp(-d*d/(w*w));
  const at=(u,v)=>{const x=(u-.5)*2,y=(v-.5)*2,r=min(1,Math.hypot(x,y)),X_=x*.72,Y_=y;const eye=dent(abs(X_)-.3,.17)*dent(Y_-.2,.15),mouth=dent(X_,.24)*dent(Y_+.48,.26),nose=dent(X_,.1+.06*(1-v))*ramp(-.2,-.1,Y_)*ramp(.35,.1,Y_),brow=dent(Y_-.42,.12)*dent(abs(X_)-.28,.3);return {p:[X_,Y_,.62*Math.sqrt(max(0,1-r*r*.96))-.24*eye-.3*mouth+.16*nose+.08*brow],eye,mouth,r}};
  c.grid(14,14,(j,i,u,v)=>{const {p,eye,mouth,r}=at(u,v);return [...place(...p),1.05-.5*eye-.5*mouth+.15*p[2],0]},(j,i,u,v)=>{const {eye,mouth,r}=at(u,v);return mouth>.86?DULL:loose(blend(blend(ASH,GREY,.2+.6*r*r),BLACK,clamp(1.1*eye+1.7*mouth)),mix(.02,.45,ramp(.75,1,r)))},false,false);
  for(const s of [-1,1]){const e=place(s*.3,.2,.5);c.ball(...e,.09*size,.055*size,.05*size,EMBER,6,4)}
  // His cap, pulled down, with a short peak.
  c.grid(4,10,(j,i,u,v)=>{const a=u*tau,h=v*PI/2,r=.74*cos(h)**.6;return [...place(r*sin(a),.52+.3*sin(h)+.05*cos(a),.04+r*.95*max(-.2,cos(a))),.75+.35*v]},firm(blend(RUSTY,BLACK,.45)),true,false);
  c.grid(2,8,(j,i,u,v)=>{const a=(u-.5)*2,r=mix(.7,.98,v);return [...place(r*sin(a)*.9,.55-.07*v,r*cos(a)*.95),.8+.3*v]},firm(blend(RUSTY,BLACK,.55)),false,false);
  hang(start,how)};
 mask(-.13,.86,.15,-.55,.2,.125,body);mask(.15,.5,.17,.5,-.22,.118,body);

 // Arms: soot that has caked on bones, long hands, a burnt claw on every finger.
 for(const {s,b} of arms){
  const tied=x=>chain(b,ARM,abs(x));
  sheet(12,10,(v,u)=>{const a=u*tau,x=mix(.12,.93,v),r=mix(.092,.036,ramp(0,.75,v))*(1+.16*sin(v*23+a*3+s))+.014*exp(-((v-.55)**2)*90)+.012*ramp(.9,1,v);return [s*x,SHOULDER+r*cos(a)-.012*sin(v*7),r*sin(a),.72+.4*sin(a*4+v*17),.02]},(v,u)=>blend(SOOT,u<.3||u>.7?GREY:BLACK,.35+.3*sin(v*31+u*20)),tied,{closed:true,flip:s<0});
  for(let k=0;k<13;k++){const x=mix(.16,.66,k/12)+.03*random(),a=k*2.4;lock([s*x,SHOULDER+.05*cos(a),.05*sin(a)],[s*.8,cos(a)*.7,sin(a)],[s*.03,-.09-.05*random(),0],.1+.09*random()*(1-x),.021,k%3?SOOT:GREY,.6,tied,4,4)}
  crack(Array.from({length:8},(_,j)=>[s*(.48+.055*j),SHOULDER+.04-.002*j,.03*(random()-.5),.0035*sin(PI*(j+.4)/8)*(.6+.8*random())+.001]),tied);
  {const start=from();c.ball(s*.95,SHOULDER-.004,0,.062,.032,.052,(j,i)=>loose(i%3?SOOT:GREY,.02),9,6);
   for(let k=0;k<5;k++){const thumb=k===4,o=thumb?1.35:(k-1.5)*.42,l=thumb?.17:[.27,.32,.31,.25][k],y=SHOULDER-.004,p=(t,down)=>[s*(.955+l*t*cos(o*.62)),y+.05*sin(PI*min(1,t*1.15))-down,(thumb?.03:.026*(k-1.5))+l*t*sin(o*.62)];
    c.pipe([[...p(.05,0),.017],[...p(.32,.0),.0155,1.2],[...p(.4,.002),.0185,1.35],[...p(.68,.03),.0125,1.1],[...p(.75,.045),.0155,1.35]],.015,(j)=>loose(blend(SOOT,GREY,j%2?.2:.7),.02),5,false);
    c.pipe([[...p(.75,.045),.0135,.9],[...p(.92,.085),.0105,1],[...p(1.06,.15),.001,1.3]],.012,(j)=>firm(blend(SLAG,BONE,.3*j)),4,false)}
   hang(start,tied)}
 }

 // The door of the flue. It has carried it since it was swept out behind it.
 const soft=c.indices.length;c.bind(pipes);
 {const Z=-.3,X=.385,Y0=.62,Y1=1.86,t=.028,rust=(x,y)=>clamp(.5*sin(x*17+y*9)*sin(y*13-x*7)+.35*ramp(1.1,.6,y)+.1);
  // Plate, front and back, with the corners cut.
  const rim=(k)=>[[-X+.06,Y0],[X-.06,Y0],[X,Y0+.06],[X,Y1-.12],[X-.12,Y1],[-X+.12,Y1],[-X,Y1-.12],[-X,Y0+.06]].map(([x,y])=>[x*(1-k/X),mix(y,(Y0+Y1)/2,k/((Y1-Y0)/2)),0]);
  for(const s of [1,-1])c.grid(5,8,(j,i,u,v)=>{const x=mix(-X,X,u),y=mix(Y0,Y1,v),cut=max(0,abs(x)-(X-.1))*ramp(Y1-.12,Y1,y);return [x-Math.sign(x)*cut,y,Z+s*t*.5,.8+.25*sin(x*9+y*5)]},(j,i,u,v)=>blend(PLATE,BROWN,rust(mix(-X,X,u),mix(Y0,Y1,v))),false,s<0);
  // Its frame, raised on both sides.
  const line=rim(.02);for(const s of [1,-1])c.pipe([...line,line[0],line[1]].map(([x,y])=>[x,y,Z+s*t*.55,.021]),.021,(j)=>blend(EDGE,BROWN,.25+.25*sin(j*2.3)),4,false);
  // Rivets, two hinges that stand out, three draught holes with fire in them.
  for(const [x0,y0] of [[-.31,.72],[.31,.72],[-.31,1.0],[.31,1.0],[-.31,1.28],[.31,1.28],[-.31,1.56],[.31,1.56],[-.12,1.79],[.12,1.79],[0,.68]])for(const s of [1,-1])c.ball(x0,y0,Z+s*(t*.5+.004),.017,.017,.011,EDGE,6,4);
  for(const y of [.95,1.52]){c.pipe([[-X-.045,y-.07,Z],[-X-.045,y+.07,Z]],.027,EDGE,8);for(const e of [-.05,.05])c.pipe([[-X-.045,y+e-.006,Z],[-X-.045,y+e+.006,Z]],.034,BROWN,8);c.pipe([[-X-.03,y,Z-t*.7,.02],[-.1,y,Z-t*.7,.017],[-.04,y,Z-t*.7,.004]],.02,blend(PLATE,BROWN,.3),4)}
  for(const e of [-1,0,1]){c.pipe([[e*.09,1.1,Z-t*.55,.03],[e*.09,1.24,Z-t*.55,.03]],.03,BLACKED,6);c.pipe([[e*.09,1.115,Z-t*.85,.02],[e*.09,1.225,Z-t*.85,.02]],.02,(j)=>j?EMBER:HOT,6)}
  // The latch: it rattles when the fire draws.
  c.bind(needle);c.pipe([[.27,1.38,Z-t*.9,.017],[.17,1.4,Z-.05,.013],[.1,1.33,Z-.055,.016]],.015,EDGE,6);c.ball(.27,1.38,Z-t,.03,.03,.02,BROWN,8,5);
  // It hangs on two chains, which go with the soot.
  c.bind(pipes);for(const s of [-1,1])for(let k=0;k<7;k++){const v=k/6,a=v*2.2,x=s*mix(.2,.235,sin(v*PI)),y=1.62+.02*sin(v*PI)-.2*ramp(.5,1,v),z=mix(-.28,.17,v);c.pipe(Array.from({length:7},(_,i)=>{const q=i/6*tau,l=.034*cos(q),w=.017*sin(q),flat=k%2;return [x+(flat?w:0),y+(flat?0:w)+l*(v>.6?-.5:0),z+l*(v>.6?.8:1)]}),.0065,firm(EDGE),4,false)}
 }
 return {soft};
}
