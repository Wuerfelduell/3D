import {PI,tau,sin,cos,abs,max,min,clamp,mix,ramp,shade,brass,gilt,bronze,iron,leather,cloth,bulb} from './cast-mesh.js';
import {rolled} from './curl.js';

// The body of the gas ghost: gas that has crept into rags and found a hood. The rags are
// flames that never quite caught, each one runs out into a curl. Brass pipes and a gauge
// hang round its neck; where the face should be there is a black hole with two pilot
// lights in it. It hangs on the bones of gasghost.js, which moves it.
const GOLD=cloth(0xc98a1c),PALE=cloth(0xf7cd62),OCHRE=cloth(0x7d5514),DEEP=cloth(0x3d300f),MURK=cloth(0x1a160a);
// Inside the hood: it goes with the gas but never shines or tears (see gasMaterial).
const VOID={...shade(0x020202,1,1,0,0),emit:-.001},LINING={...cloth(0x2f260e),emit:-.001};
const FLAME=bulb(0x2f6bff,2.4),CORE=bulb(0xbfe6ff,3.2);
const loose=(c,k)=>({...c,emit:-clamp(k,.01,1)}),blend=(a,b,k)=>({...a,r:mix(a.r,b.r,k),g:mix(a.g,b.g,k),b:mix(a.b,b.b,k),emit:mix(a.emit,b.emit,k)});
// Height, half width, half depth: shoulders, a waist, and a tail that thins out.
const R=[[0,.06,.06],[.25,.12,.11],[.55,.165,.15],[.9,.195,.165],[1.2,.225,.17],[1.42,.225,.15],[1.56,.12,.11],[1.64,.085,.09]];
const prof=(y,k)=>{let i=0;while(i<R.length-2&&R[i+1][0]<y)i++;return mix(R[i][k],R[i+1][k],clamp((y-R[i][0])/(R[i+1][0]-R[i][0])))};

export function gasBody({c,spine,arms,pipes,needle,sheet,tie,body,chain,random,ARM,SHOULDER}){
 const head=spine[4],from=()=>c.pos.length/3,hang=(start,how)=>{for(let i=start;i<from();i++)tie(i,how(c.pos[i*3],c.pos[i*3+1],c.pos[i*3+2]))};
 // A tongue of gas along `path(v)`: bright on its ridge, dark where it turns away, and
 // rolled up at the end. `side(v)` is the way across it, `up(v)` the way it bulges.
 const tongue=(path,side,up,wide,how,{m=12,tone=GOLD,thin=.6,cut=.62,roll=.1,turn=4.6,way=1}={})=>{
  const start=from(),at=rolled(path,up(cut).map(x=>x*way),{cut,roll,turn});
  c.grid(m,4,(j,i,u,v)=>{const p=at(v),e=2*u-1,s=side(min(v,cut)),n=up(min(v,cut)),w=wide*ramp(-.12,.2,v)*(1-v**2.4)**.8*(1+.16*sin(v*13+wide*90))+.002,h=.55*w*(1-e*e);return [p[0]+s[0]*w*e+n[0]*h,p[1]+s[1]*w*e+n[1]*h,p[2]+s[2]*w*e+n[2]*h,1.3-.85*abs(e)**1.5-.12*v]},
   (j,i,u,v)=>{const e=abs(2*u-1);return loose(blend(blend(PALE,tone,ramp(.1,.65,e+.35*v)),DEEP,ramp(.6,1,e)*.75+.2*v),mix(.02,thin,v**1.7)+.12*e*e)},false,true);
  hang(start,how)};
 const round=(a,lean)=>v=>[cos(a+lean*v),0,-sin(a+lean*v)],outward=(a,lean)=>v=>[sin(a+lean*v),.12,cos(a+lean*v)];

 // Heart of the body: a dark twist of gas that runs out into a tail.
 sheet(12,20,(v,u)=>{const a=u*tau+v*2.6,y=mix(1.54,.02,v),f=.5*sin(a*5+y*4)+.5*sin(a*8-y*6+1);return [prof(y,1)*.84*(1+.14*f)*sin(a),y,prof(y,2)*.84*(1+.14*f)*cos(a),.62+.45*f,mix(.03,.9,v**1.8)]},(v,u)=>blend(blend(DEEP,OCHRE,.3+.3*sin(u*tau*5+v*13)),MURK,.55*(1-v)),body,{closed:true,flip:true});
 // Two layers of tongues that wind down it. The lower ones first.
 for(let i=0;i<15;i++){const a=(i+.5*random())/15*tau,top=1.2-.35*random(),end=.03+.2*random(),lean=.55+.35*random(),out=.1+.12*random();
  tongue(v=>{const y=mix(top,end,v),q=a+lean*v,k=1.06;return [prof(y,1)*k*sin(q)+out*v*v*sin(q),y,prof(y,2)*k*cos(q)+out*v*v*cos(q)-.06*v*v]},round(a,lean),outward(a,lean),.06+.03*random(),body,{tone:i%3?GOLD:OCHRE,thin:.7,cut:.56+.1*random(),roll:.09+.07*random(),turn:4+1.6*random()})}
 for(let i=0;i<13;i++){const a=(i+.4*random())/13*tau+.24,top=1.53,end=.42+.34*random()+.12*(i%2),lean=.35+.3*random(),out=.06+.1*random();
  tongue(v=>{const y=mix(top,end,v),q=a+lean*v,k=1.12+.03*sin(v*9+i);return [prof(y,1)*k*sin(q)+out*v*v*sin(q),y,prof(y,2)*k*cos(q)+out*v*v*cos(q)-.03*v*v]},round(a,lean),outward(a,lean),.066+.024*random(),body,{m:12,tone:GOLD,thin:.5,cut:.6+.08*random(),roll:.075+.05*random(),turn:4+1.2*random()})}
 // Lappets on the shoulders.
 const shoulders=(x,y)=>{const w=ramp(.17,.33,abs(x))*.75;return [...body(x,y).map(([b,k])=>[b,k*(1-w)]),[arms[x>0?0:1].b[0],w]]};
 for(let i=0;i<15;i++){const a=(i+.5)/15*tau,s=abs(sin(a)),far=mix(.13,.225,s),drop=mix(.36,.2,s)+.08*(i%2);
  tongue(v=>[(.085+far*v**.7)*sin(a),1.585-drop*v**1.5,(.09+far*.62*v**.7)*cos(a)],()=>[cos(a),0,-sin(a)],()=>[sin(a)*.6,.7,cos(a)*.6],.062,shoulders,{m:8,tone:i%2?GOLD:OCHRE,thin:.35,cut:.78,roll:.04,turn:3.4})}

 // Hood: it stands round a hole.
 const H=[[1.49,.115,.115,.135,1.05],[1.545,.104,.108,.138,1.0],[1.6,.13,.128,.158,.9],[1.68,.15,.152,.182,.8],[1.77,.156,.166,.194,.74],[1.86,.146,.162,.192,.64],[1.94,.12,.135,.178,.44],[1.995,.09,.09,.152,.16],[2.04,.06,.035,.125,0],[2.07,.034,-.03,.1,0]],hm=H.length-1;
 const hood=(j,u,o=0)=>{const [y,rx,zf,zb,open]=H[j],a=open+u*(tau-2*open),k=cos(a),back=max(0,-k),e=ramp(.1,0,min(u,1-u)),f=(.55*sin(a*6+j*1.1)+.45*sin(a*11-j*.8));return [(rx+.007*f+o+.016*e)*sin(a),y-.035*back**2*ramp(1,4,j)*(1-ramp(5,7,j)),(k>0?zf:-zb)*abs(k)+(.007*f+o)*k+.024*e,.95+.3*f+.3*e]};
 const hooded=(x,y)=>[[head,ramp(1.54,1.66,y)],[spine[3],1-ramp(1.54,1.66,y)]];
 sheet(hm,34,(v,u)=>[...hood(Math.round(v*hm),u),.02],(v,u)=>blend(blend(PALE,GOLD,.35+.3*sin(u*tau*6+v*9)),DEEP,.55*ramp(.25,.5,min(u,1-u))*(.6+.4*sin(u*tau*11))),hooded,{flip:true});
 c.bind(head);c.grid(6,18,(j,i,u)=>{const q=hood(j,u,-.014-.02*ramp(1,4,j));q[3]=.5*(1-ramp(0,.2,min(u,1-u)))+.05;return q.slice(0,4)},LINING,false,true);
 {const start=from(),n=7;c.pipe(Array.from({length:25},(_,i)=>{const t=i/24,j=t<.5?t*2*n:(1-t)*2*n,k=min(n-1,Math.floor(j)),A=hood(k,t<.5?0:1),B=hood(k+1,t<.5?0:1),q=[0,1,2].map(x=>mix(A[x],B[x],j-k));return [q[0],q[1],q[2]+.004,.0135+.0035*sin(i*2.3),1.15]}),.013,loose(PALE,.02),5,false);hang(start,hooded)}
 // It runs out into a flame that leans back and rolls up, and smaller ones beside it.
 for(const [x,y,z,long,w,lean,roll] of [[0,2.0,-.02,.42,.075,-.55,.075],[.05,1.97,-.09,.27,.05,-.85,.05],[-.055,1.96,-.08,.24,.05,-.8,.045],[.0,1.86,-.17,.25,.055,-1.2,.05],[.1,1.78,-.14,.2,.042,-1.1,.04],[-.1,1.76,-.15,.2,.042,-1.1,.04]])
  for(const turn of w>.07?[0,PI/2]:[0])tongue(v=>[x*(1+.6*v)+.02*sin(v*7+x*40),y+long*v*cos(lean*(.35+.65*v)),z+long*v*sin(lean*(.35+.65*v))],()=>[cos(turn),0,sin(turn)*.8],()=>turn?[.5,.3,0]:[0,.35,-.93],w,()=>[[head,1]],{m:11,tone:GOLD,thin:.75,cut:.66,roll,turn:4.4,way:turn?0:1});
 // The hole. Nothing in it answers the light but the two pilot lights.
 c.ball(0,1.725,-.02,.12,.145,.115,VOID,14,9);
 for(const s of [-1,1])for(const [w,t,z] of [[1,FLAME,0],[.5,CORE,.012]]){const start=from();c.pipe([[-.03,-.004,.001],[-.018,-.003,.0085],[-.002,0,.0125],[.014,.007,.0095],[.028,.018,.0045],[.038,.03,.0008]].map(([a,b,r])=>[s*(.048+a*w),1.722+b*w,.1+z-.25*max(0,a),r*w]),.01,t,6,false);hang(start,()=>[[head,1]])}

 // Sleeves that thin out into long, hooked fingers of gas.
 for(const {s,b} of arms){
  const tied=x=>chain(b,ARM,abs(x));
  sheet(12,14,(v,u)=>{const a=u*tau,x=mix(.12,.97,v),low=max(0,-cos(a)),r=mix(.086,.034,ramp(.05,.95,v))*(1+.13*sin(v*19+s+a*2)),slack=.05*ramp(.2,.6,v)*low;return [s*x,SHOULDER+r*cos(a)-slack,r*.95*sin(a),.78+.5*sin(a*4+v*13)*.6+.25*cos(a),.02+.1*ramp(.85,1,v)]},(v,u)=>blend(blend(PALE,GOLD,.45+.3*sin(u*tau*4+v*14)),DEEP,.5*ramp(.2,.5,min(u,1-u))+.15*sin(v*30)),tied,{closed:true,flip:s<0});
  // What hangs from the sleeve.
  for(let k=0;k<6;k++){const x=.4+.09*k+.03*random(),long=.17+.13*ramp(0,3,k)*random()+.06,o=(k%2-.5)*.05;tongue(v=>[s*(x+.1*v*v),SHOULDER-.03-long*v,o*(1+v)-.02*v*v],()=>[1,0,.25*(k%2?1:-1)],()=>[.1*s,0,k%2?1:-1],.045+.012*random(),tied,{m:8,tone:k%2?GOLD:OCHRE,thin:.6,cut:.68,roll:.04,turn:4})}
  for(let k=0;k<4;k++){const o=(k-1.5)*.032,l=[.36,.44,.41,.32][k],start=from();c.pipe(Array.from({length:12},(_,i)=>{const v=i/11,hook=ramp(.35,1,v),a=hook*2.7;return [s*(.9+l*(v-.42*hook*hook)+.05*sin(a)),SHOULDER-.004+.035*sin(v*4)-.17*l/.4*hook**1.4+.03*hook*hook*k*.4,o*(1+1.5*v),.021*(1-v)**.6*(1+.22*sin(v*16+k))+.0015,1.15-.6*v]}),.02,(i,j)=>loose(blend(PALE,j%3?GOLD:OCHRE,.3+.05*i),mix(.02,.5,(i/11)**2)),6,false);hang(start,tied)}
 }

 // Brass round the neck: a bent main, a second thin pipe, valves and the gauge.
 const soft=c.indices.length;c.bind(pipes);
 const loop=(r,y,dz,n=26,a0=.5,a1=tau-.35)=>Array.from({length:n},(_,i)=>{const a=mix(a0,a1,i/(n-1));return [r*sin(a),y+.03*max(0,-cos(a))-.055*max(0,cos(a)),(r*.86)*cos(a)+dz]});
 c.pipe([...loop(.21,1.535,.005),[-.075,1.43,.215],[-.07,1.3,.235],[-.03,1.24,.24]].map(q=>[...q,.0235]),.0235,brass,8);
 c.pipe([...loop(.235,1.49,.0,20,1.1,tau-1.2),[-.235,1.4,.12]].map(q=>[...q,.0135]),.0135,bronze,6);
 for(const [x,y,z] of [[.205,1.53,.09],[-.15,1.5,.155],[-.19,1.57,-.07],[.19,1.57,-.07],[-.073,1.37,.225]]){const from=c.pos.length/3;c.ball(0,0,0,.034,.034,.034,bronze,9,6);for(const e of [-1,1])c.body([[e*.026-.006,.031,.031],[e*.026+.006,.031,.031]],gilt,8);
  for(let i=from;i<c.pos.length/3;i++){c.pos[i*3]+=x;c.pos[i*3+1]+=y;c.pos[i*3+2]+=z}}
 // A hand wheel on the main.
 c.pipe(Array.from({length:15},(_,i)=>{const a=i/14*tau;return [-.03+.043*sin(a),1.245+.043*cos(a),.275]}),.0065,shade(0x8e2f25,1,.45,.4,1),5,false);for(let k=0;k<3;k++){const a=k*PI/3;c.pipe([[-.03+.043*sin(a),1.245+.043*cos(a),.275],[-.03-.043*sin(a),1.245-.043*cos(a),.275]],.0045,iron,4,false)}c.pipe([[-.03,1.24,.235],[-.03,1.245,.285]],.009,brass,6);
 // Pressure gauge: brass case, pale dial, red sector.
 {const X=.17,Y=1.33,Z=.205,ring=(r0,z0,r1,z1,t,n=20)=>c.grid(1,n,(j,i,u)=>{const a=u*tau,r=j?r1:r0;return [X+r*sin(a),Y+r*cos(a),Z+(j?z1:z0)]},t,true,true);
  ring(.001,-.02,.06,-.02,bronze);c.grid(4,20,(j,i,u)=>{const a=u*tau,[r,z]=[[.06,-.02],[.068,-.01],[.068,.022],[.062,.03],[.052,.026]][j];return [X+r*sin(a),Y+r*cos(a),Z+z]},j=>j>2?gilt:brass,true,false);
  c.grid(1,20,(j,i,u)=>{const a=u*tau,r=j?.053:.001;return [X+r*sin(a),Y+r*cos(a),Z+.02]},shade(0xe9dfbd,1,.4,0,0,.22),true,false);
  for(let k=0;k<9;k++){const a=-2.2+k*.55,r=.046;c.quad(...[[-.0018,.8],[.0018,.8],[.0018,1],[-.0018,1]].map(([w,h])=>[X+r*h*sin(a)+w*cos(a),Y+r*h*cos(a)-w*sin(a),Z+.0215]),k>6?shade(0xa52f22):cloth(0x211d18),true)}
  c.pipe([[X,Y+.066,Z+.004],[X+.004,1.47,.17]],.012,brass,6);
  c.bind(needle);c.face([X-.005,Y-.01,Z+.024],[X+.005,Y-.01,Z+.024],[X,Y+.043,Z+.024],shade(0x7d1c14));c.ball(X,Y,Z+.024,.007,.007,.004,gilt,7,4)}
 // A small tank on the back feeds it all.
 c.bind(pipes);c.body([[1.14,.05,.05],[1.155,.072,.072],[1.4,.072,.072],[1.43,.05,.05],[1.445,.02,.02]].map(r=>[...r,-.245,.03]),(j)=>j%2?bronze:shade(0x6f5a33,1,.45,.5,1),12);for(const y of [1.2,1.36])c.band(.03,y,-.245,.075,.075,.016,gilt,12);c.pipe([[.03,1.44,-.245],[.03,1.52,-.24],[.02,1.56,-.17]],.015,brass,6);
 for(const s of [-1,1])c.pipe([[s*.1,1.58,-.16],[s*.17,1.6,-.03],[s*.19,1.53,.1]],.014,leather(0x3a2519),5);
 // A coil on the tank, as wide as a hat.
 c.pipe(Array.from({length:40},(_,i)=>{const v=i/39,a=v*tau*2.6;return [-.16+.05*(v-.5)-.03*cos(a),1.6+.115*sin(a),-.24+.115*cos(a),.0125]}),.0125,bronze,5);
 c.pipe([[-.17,1.5,-.24],[-.1,1.44,-.25],[-.03,1.42,-.25]],.0125,bronze,5);
 return {soft};
}
