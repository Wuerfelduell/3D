// Clothes and gear of the Ermittler. Metres, +Y up, facing +Z, left is +X. The pose is the
// knight's rest pose, so every shape sits on the knight's joints (characters/src/core.py).
// Boots, satchel and mantle follow the ones in Nebelakten 3D (src/cast-outfit.js).
import {PI,sin,cos,tau,abs,max,min,sqrt,pow,clamp,mix,ramp,shade,brass,gilt,bronze,iron,coal,cloth,leather,tweed,bulb} from './tailor.mjs';

const band=leather(0x5f3a24), boot=leather(0x3a2820), bootLight=leather(0x6a4a30), nut=leather(0x7a4727), umber=leather(0x4c3123), ochre=leather(0xa56a3e);
const cord=cloth(0xc39561), cordDark=cloth(0x7b5036), paper=cloth(0xe4d8b8), shirt=cloth(0xd8caa8);
const steel=shade(0xd3dade,1,.24,.82,1), edgeSteel=shade(0xf2f5f4,1.1,.2,.78,1);

const blend=(a,b,t)=>t<=0?{[a]:1}:t>=1?{[b]:1}:{[a]:1-t,[b]:t};
export const trunk=([,y])=>y<1.0?{hips:1}:y<1.13?blend('hips','spine',ramp(1,1.13,y)):blend('spine','chest',ramp(1.13,1.25,y));

/* ---------- coat ---------- */

const WAIST=1.045, HEM=.255;
const ring=(a,rx,rz,z=0)=>[sin(a)*rx,z+cos(a)*rz];
// Half of the long skirt, split in front and at the back. The back hangs on the three cape
// bones, so it swings and blows like the knight's cape; the front follows the thighs.
function skirt(c,p,s){
  const side=s>0?'l':'r', M=11, N=30;
  const at=(v,u,out=0)=>{
    const a0=.05+.3*v, a1=PI-.012-.10*ramp(.42,1,v), a=a0+(a1-a0)*u;
    const back=max(0,-cos(a)), y=WAIST-(WAIST-HEM+.03*back)*v;
    const fall=pow(v,.72);
    const hip=.016*sin(PI*ramp(0,.5,v)), rx=mix(.158,.318,fall)+hip, rz=mix(.127,.262,fall)+hip;
    // Broad folds that start small at the belt and open towards the hem.
    const f=sin(a*9.5+s*.5+.6*v)*.62+sin(a*17+s*1.1)*.38, open=.052*ramp(.05,1,v);
    const k=1+open*f+out;
    const [x,z]=ring(a,rx*k,rz*k,-.004-.03*v*back);
    const q=[s*x,y+.01*v*f,z,clamp(.93+f*(.10+.16*v),.6,1.2)*mix(.72,1,ramp(0,.18,v))];
    const swing=ramp(.02,.62,v), rear=ramp(-.25,.75,-cos(a)), t=ramp(.86,.52,y);
    const tail=.86*rear*swing, leg=(.9-.12*v)*(1-rear)*ramp(0,.3,v)+.08*rear*swing;
    q.w={hips:1-tail-leg,cape_2:tail*(1-t),cape_3:tail*t,['thigh_'+side]:leg};
    return q;
  };
  const flip=s<0;
  c.grid(M,N,(j,i,u)=>at(1-j/M,u),p.coat,false,flip);
  c.grid(M,14,(j,i,u)=>at(1-j/M,u,-.035),p.lining,false,!flip);
  // Leather band and two seams along the hem, leather facing on the front edge and the vent.
  const strip=(v0,v1,out,t)=>c.grid(1,N,(j,i,u)=>at(j?v0:v1,u,out),t,false,flip);
  strip(.945,1.002,.014,band);strip(.925,.934,.016,cord);strip(.90,.906,.016,cordDark);
  for(const [u0,u1] of [[-.004,.05],[.952,1.003]])
    c.grid(M,1,(j,i)=>at(1-j/M,i?u1:u0,.016),p.edge,false,flip);
  // Closes the gap between cloth and lining at the hem.
  c.grid(1,N,(j,i,u)=>at(1.002,u,j?.012:-.035),umber,false,flip);
}

function coat(c,p){
  c.bind(trunk);
  const fold=(q,s,h,j,i)=>{const f=sin(i*1.35+j*.7);q[0]*=1+.012*f;q[2]*=1+.022*f;q[3]*=1+.07*f;return q};
  c.body([[.985,.162,.13,-.002,0,.7],[1.03,.153,.121,0,0,.8],[1.08,.152,.119,0,0,.9],[1.14,.158,.123],[1.2,.17,.13,.002],[1.27,.185,.139,.004],[1.34,.197,.145,.005],[1.4,.203,.14,.004],[1.445,.19,.124,.001,0,.92],[1.475,.15,.105,-.002,0,.8],[1.505,.09,.085,0,0,.7]],p.coat,26,fold);
  for(const s of [-1,1])skirt(c,p,s);
  c.bind('chest');
  // Waistcoat, shirt and a wide lapel on both sides.
  c.bind(trunk);
  c.grid(6,6,(j,i,u)=>{const [y,w,z]=[[1.09,.012,.126],[1.16,.028,.134],[1.24,.048,.148],[1.32,.062,.156],[1.39,.07,.153],[1.45,.075,.133],[1.49,.07,.105]][j];return [w*(2*u-1),y,z-.008*(2*u-1)**2,1]},p.vest,false);
  for(let j=0;j<4;j++)c.ball(0,1.15+j*.058,[.139,.151,.161,.163][j],.0075,.0075,.005,brass,7,4);
  for(const s of [-1,1]){
    const lapel=[[s*.08,1.5,.096,.02],[s*.112,1.448,.13,.045],[s*.1,1.415,.15,.034],[s*.099,1.395,.153,.045],[s*.052,1.28,.16,.028],[s*.014,1.15,.137,.004]];
    c.braid(lapel,.045,p.edge);
    c.pipe(lapel.map(([x,y,z,w])=>[x-s*w*.8,y,z+.007]),.0025,shade(p.edge,1.5),5,false);
    for(let j=0;j<4;j++)c.ball(s*(.06+.013*j),1.105+.055*j,.123+.0085*j,.0115,.0115,.008,brass,8,4);
  }
  c.bind('chest');
  c.body([[1.44,.08,.085,.012],[1.48,.074,.078,.008],[1.5,.06,.062,.008]],shirt,16);
  // Neck. The scarf hides the shirt collar, a pale edge above it reads as a second mouth.
  c.bind(([,y])=>blend('chest','head',ramp(1.49,1.56,y)));
  c.body([[1.47,.06,.058,.006],[1.53,.056,.055,.004],[1.6,.055,.054,.002]],shade(p.skin,.7,.75),14);
}

// Belt with buckle in front and a buttoned half belt at the back, which marks the waist from behind.
function belt(c,p){
  c.bind('hips');
  const strap=(q,s,h)=>{q[1]+=.006*h;return q};
  c.body([[1.018,.164,.133,0,0,.8],[1.024,.169,.138],[1.062,.167,.135],[1.067,.162,.13]],j=>j===0||j===3?umber:nut,24,strap);
  c.block(0,1.047,.143,.078,.056,.011,brass);c.block(0,1.047,.149,.056,.036,.009,umber);c.block(.02,1.047,.154,.044,.006,.006,gilt);
  for(let j=0;j<4;j++)c.ball(-.075-.017*j,1.045,.128-.008*j,.003,.003,.002,gilt,5,3);
  for(const s of [-1,1])for(const y of [1.0,.955])c.ball(s*.036,y,-.142-(1.0-y)*.18,.0125,.0125,.007,brass,8,4);
}

/* ---------- shoulder mantle, collar and scarf ---------- */

function mantle(c,p){
  const rows=[[0,.292,.178,.004,.86],[.09,.29,.177,.004,1],[.3,.284,.171,.003,1.05],[.58,.264,.158,.001,1.05],[.8,.212,.14,0,.98],[1,.1,.102,0,.75]];
  const at=(j,u,s,out=0)=>{
    const [h,rx,rz,z,l]=rows[j], e=1-h, a=.5+.2*e+u*(PI-.49-.2*e), back=max(0,-cos(a)), n=sin(a);
    const f=sin(9*a+.5*s)*.6+sin(15*a+.65)*.4, k=1+.034*f*e;
    const y=1.515-.17*pow(e,1.15)-e*(.165*back*back-.012*n*n)-.018*e*e*cos(12*a);
    const q=[s*n*(rx+out)*k,y,z+(rz+out)*cos(a)*k-.012*e*back,l*(1+.12*f*e)];
    const m=.9*pow(max(0,n),1.6)*ramp(0,.55,e);
    q.w={chest:1-m,['pauldron_'+(s>0?'l':'r')]:m};
    return q;
  };
  c.bind('chest');
  for(const s of [-1,1]){
    const flip=s<0,N=24,L=rows.length-1;
    c.grid(L,N,(j,i,u)=>at(j,u,s),p.mantle,false,flip);
    c.grid(L,12,(j,i,u)=>at(j,u,s,-.008),p.lining,false,!flip);
    const strip=(y0,y1,out,t)=>c.grid(1,N,(j,i,u)=>{const q=at(0,u,s,out);q[1]+=j?y1:y0;return q},t,false,flip);
    strip(-.004,.013,.003,band);strip(.021,.0245,.0025,cord);strip(.031,.0335,.0025,cordDark);
    c.pipe(rows.map((_,j)=>at(j,0,s,.003).slice(0,3)),.0055,nut,6);
  }
  // Raised collar, open at the front.
  const collar=[[1.468,.128,.112,-.004],[1.5,.127,.112,-.01],[1.555,.121,.112,-.02],[1.575,.123,.116,-.024]];
  for(const [out,t,flip] of [[0,p.edge,false],[-.012,p.lining,true]])
    c.grid(3,22,(j,i,u)=>{const [y,rx,rz,z]=collar[j],a=.72+u*(tau-1.44);return [sin(a)*(rx+out),y-.028*max(0,cos(a))*(j/3)+.012*max(0,-cos(a))*(j/3),z+cos(a)*(rz+out),1]},t,false,flip);
  c.pipe(Array.from({length:23},(_,i)=>{const [y,rx,rz,z]=collar[3],a=.72+i/22*(tau-1.44);return [sin(a)*(rx-.005),y-.028*max(0,cos(a))+.012*max(0,-cos(a)),z+cos(a)*(rz-.005)]}),.0065,nut,6);
}

function scarf(c,p){
  const wool=p.scarf, light=shade(wool,1.35);
  c.bind(([,y])=>blend('chest','neck',.5*ramp(1.5,1.56,y)));
  c.body([[1.452,.088,.09,.036],[1.49,.108,.112,.034],[1.528,.11,.116,.018],[1.555,.1,.102,.014],[1.565,.083,.088,.01],[1.555,.06,.068,.006]],wool,20,(q,s,h,j)=>{q[1]+=.011*s*(j%2?1:-1)-.026*max(h,0);return q});
  for(let j=0;j<3;j++)c.band(0,1.495+.019*j,.021,.112,.114,.005,light,18,(q,s,h)=>{q[1]+=.015*s-.038*max(h,0);return q});
  c.bind('chest');
  // Two long ends over the back. They hang on the cape bones and flutter when he runs.
  for(const [x,len,w,phase] of [[.052,.5,.034,0],[.0,.36,.03,1.4]]){
    const at=(v,u,out=0)=>{
      const y=1.525-len*v, d=(1.43-y)/.37;
      const q=[x+(u-.5)*2*w*(1+.25*v)+.012*sin(5*v+phase),y+.004*sin(u*PI),-.128-.092*ramp(0,.32,v)-.006*sin(7*v+phase)-.006*sin(u*tau)-.012*sin(phase)-out,1+.12*sin(u*tau+1)];
      q.w=d<=0?{chest:1}:d<1?{chest:1-.75*d,cape_1:.75*d}:{chest:.25,cape_1:.75*(1-ramp(0,.5,d-1)),cape_2:.75*ramp(0,.5,d-1)};
      return q;
    };
    c.grid(9,4,(j,i,u)=>at(1-j/9,1-u),wool,false);
    c.grid(9,4,(j,i,u)=>at(1-j/9,u,-.007),shade(wool,.7),false);
    for(const v of [.86,.9])c.grid(1,4,(j,i,u)=>at(v+(j?0:.018),1-u,.0025),light,false);
    for(let k=0;k<6;k++){const e=at(1,k/5),t=[e[0]+.003*sin(k*9),e[1]-.042,e[2]+.003];t.w=e.w;c.bind(e.w);c.pipe([e.slice(0,3),t.slice(0,3)],.004,k%2?light:wool,4)}
  }
}

/* ---------- arms ---------- */

function arm(c,p,s){
  const q=s>0?'l':'r',up='upperarm_'+q,fo='forearm_'+q,ha='hand_'+q,x=s*.2;
  const bend=([,y])=>y>1.4?{chest:.45*ramp(1.4,1.47,y),[up]:1-.45*ramp(1.4,1.47,y)}:blend(up,fo,ramp(1.175,1.085,y));
  c.bind(bend);
  const crease=(v,a,b,j,i)=>{const f=sin(i*1.05+j*2.1);v[0]=x+(v[0]-x)*(1+.03*f);v[2]*=1+.03*f;v[3]*=1+.07*f;return v};
  c.body([[.892,.05,.05,.002,x,.7],[.93,.054,.053,.002,x],[.98,.058,.057,0,x],[1.03,.064,.064,-.002,x],[1.075,.064,.067,-.004,x,.9],[1.1,.069,.072,-.006,x],[1.13,.066,.071,-.006,x,.88],[1.16,.071,.074,-.004,x],[1.2,.069,.071,-.002,x,.92],[1.25,.074,.076,0,x],[1.31,.076,.08,0,x],[1.38,.08,.086,0,x],[1.43,.074,.079,0,x-s*.004],[1.465,.05,.055,.002,x-s*.02],[1.48,.02,.026,.004,x-s*.03]],p.coat,14,crease);
  c.bind(fo);
  // Turned back cuff with buttons.
  c.body([[.876,.057,.057,.001,x,.8],[.884,.063,.063,.001,x],[.948,.068,.067,0,x],[.956,.064,.063,0,x]],p.edge,14);
  c.band(x,.883,.001,.0645,.0645,.007,ochre,14);c.band(x,.948,0,.069,.068,.0045,cord,14);
  for(let i=0;i<3;i++)c.ball(x+s*.066,.9+i*.019,0,.005,.0065,.0065,brass,7,4);
  c.body([[.862,.041,.042,.002,x],[.88,.044,.045,.002,x]],shirt,12);
  // Gloved fist round a handle along Z, which is how the knight holds the sword.
  c.bind(ha);
  const g=p.glove,gl=shade(g,1.25);
  c.body([[.752,.024,.036,.006,x],[.768,.032,.043,.006,x],[.8,.037,.046,.005,x],[.835,.038,.044,.001,x],[.862,.034,.037,0,x],[.885,.036,.038,0,x]],g,10);
  c.band(x,.866,.001,.0375,.04,.012,nut,10);
  for(let i=0;i<4;i++){const z=-.031+.0215*i;c.pipe([[x+s*.02,.802,z+.004,.0115],[x+s*.024,.773,z+.004,.0125],[x-s*.002,.754,z+.004,.0125],[x-s*.03,.768,z+.004,.0105],[x-s*.03,.784,z+.004,.008]],.011,i%2?gl:g,6)}
  c.pipe([[x-s*.012,.838,.034,.012],[x-s*.027,.812,.049,.0135],[x-s*.034,.785,.043,.011]],.012,gl,6);
}

/* ---------- legs ---------- */

function leg(c,p,s){
  const q=s>0?'l':'r',th='thigh_'+q,sh='shin_'+q,ft='foot_'+q,x=s*.1;
  c.bind(([,y])=>y>.86?blend(th,'hips',.6*ramp(.86,.97,y)):blend(sh,th,ramp(.44,.565,y)));
  c.body([[.27,.055,.058,-.004,x,.7],[.32,.06,.064,-.006,x],[.4,.064,.068,-.008,x],[.46,.061,.062,-.002,x,.85],[.5,.066,.072,.004,x],[.55,.066,.072,.003,x],[.6,.072,.075,0,x,.88],[.7,.079,.083,0,x],[.82,.084,.09,0,x],[.93,.084,.09,0,x*.92,.7]],p.trousers,12,(v,a,b,j,i)=>{v[3]*=1+.08*sin(i*1.4+j*1.9);return v});
  c.bind(([,y])=>blend(ft,sh,ramp(.075,.15,y)));
  c.body([[.08,.053,.06,.002,x,.85],[.12,.051,.061,0,x],[.16,.052,.06,-.002,x,.85],[.21,.058,.064,-.004,x],[.28,.064,.071,-.009,x],[.325,.069,.076,-.009,x],[.335,.066,.072,-.009,x]],boot,12);
  c.bind(sh);
  c.band(x,.324,-.009,.0705,.077,.014,bootLight,12);
  c.band(x,.245,-.006,.066,.073,.022,nut,12);c.block(x+s*.063,.245,-.006,.012,.03,.036,brass);
  for(let j=0;j<5;j++){const y=.135+.023*j,z=.063-.0035*abs(j-1);for(const k of [-1,1])c.pipe([[x-k*.022,y,z-.004],[x+k*.022,y+.014,z]],.0032,cord,4,false)}
  c.bind(ft);
  c.body([[0,.053,.046,-.034,x],[.03,.053,.05,-.032,x]],coal,10);
  const taper=(v,a,b)=>{v[0]=x+(v[0]-x)*(1+.1*b);return v};
  c.body([[.007,.06,.136,.05,x,.6],[.03,.065,.138,.05,x],[.042,.064,.135,.051,x]],j=>j>1?bootLight:coal,14,taper);
  c.body([[.04,.061,.132,.05,x,.7],[.066,.06,.13,.049,x],[.086,.057,.118,.04,x],[.108,.053,.09,.014,x],[.14,.049,.062,-.002,x]],boot,14,taper);
  c.pipe(Array.from({length:8},(_,j)=>{const a=j*PI/7-PI/2;return [x+.058*sin(a),.063+.027*cos(a),.122-.026*sin(a)**2]}),.0028,bootLight,4,false);
}

/* ---------- gear ---------- */

function satchel(c){
  c.bind('hips');
  c.moved(()=>{
    const x=0,z=0;
    c.body([[-.1,.118,.034,z,x,.6],[-.086,.132,.046,z,x,.88],[.07,.13,.045,z,x],[.1,.124,.036,z,x]],nut,12);
    const lid=[[-.13,.1],[-.13,.03],[-.09,.004],[-.034,-.002],[0,-.018],[.034,-.002],[.09,.004],[.13,.03],[.13,.1]].map(([a,y])=>[a,y,-.058]);
    for(let i=0;i<lid.length-1;i++)c.face([0,.098,-.062],lid[i+1],lid[i],ochre);
    c.pipe(lid,.004,cord,4,false);c.pipe([[-.129,.1,-.044],[.129,.1,-.044]],.016,umber,8);
    c.block(0,-.012,-.06,.04,.044,.012,bronze);c.block(0,-.016,-.067,.03,.028,.007,brass);
    for(const s of [-1,1]){c.block(s*.088,-.004,-.052,.019,.18,.014,umber);c.block(s*.088,-.012,-.062,.027,.027,.008,brass);c.block(s*.088,-.012,-.067,.017,.017,.003,umber)}
    c.pipe([[-.145,-.05,.005],[-.15,.14,.005]],.021,paper,9);c.pipe([[-.147,.02,.005],[-.148,.055,.005]],.0225,umber,9);
  },(x,y,z)=>{ // on the right hip, turned outwards
    const a=.62,X=x*.86,Z=z;return [-.158+X*cos(a)+Z*sin(a),.905+y*.9+.12*X,-.158-X*sin(a)*-1+Z*cos(a)];
  });
}

// Strap from the left shoulder across back and chest to the satchel.
function baldric(c){
  c.bind(trunk);
  const back=[[.13,1.505,-.09],[.108,1.45,-.165],[.066,1.36,-.196],[.012,1.265,-.213],[-.045,1.17,-.196],[-.09,1.09,-.168],[-.135,1.0,-.165]];
  const front=[[.128,1.5,.06],[.108,1.44,.135],[.06,1.34,.172],[0,1.235,.166],[-.07,1.13,.142],[-.13,1.06,.098],[-.17,1.0,.02]];
  c.braid(back,.023,nut,[0,0,-1]);c.braid(front,.021,nut,[0,0,1]);
  for(const s of [-1,1]){c.braid(back.map(([x,y,z])=>[x+.017*s,y-.01*s,z-.005]),.0016,cord,[0,0,-1]);c.braid(front.map(([x,y,z])=>[x+.0155*s,y-.009*s,z+.005]),.0016,cord,[0,0,1])}
  c.pipe([[.128,1.5,.06],[.135,1.522,-.015],[.13,1.505,-.09]],.012,nut,6);
  const [x,y,z]=[-.048,1.165,-.2],B=[[-1,-1],[-1,1],[1,1],[1,-1],[-1,-1]].map(([u,v])=>[x+.027*u+.013*v,y+.025*v-.014*u,z]);
  c.pipe(B,.0045,brass,6,false);c.pipe([[x-.027,y+.014,z-.002],[x+.026,y-.013,z-.002]],.004,gilt,5,false);
}

// Small lantern on the left side of the belt.
function lantern(c){
  c.bind('hips');
  c.moved(()=>{
    c.pipe(Array.from({length:9},(_,i)=>[.03*cos(PI*i/8),.068+.03*sin(PI*i/8),0]),.0035,brass,5);
    c.body([[-.062,.03,.03],[-.058,.04,.04],[-.046,.04,.04],[-.042,.034,.034]],j=>j===1?bronze:umber,8);
    c.body([[-.043,.029,.029],[-.036,.032,.032],[.028,.032,.032],[.035,.028,.028]],j=>j===2||j===1?bulb(0xffb14a,5):bulb(0xff8f1f,3),8);
    for(let j=0;j<8;j+=2){const a=j*PI/4+.4;c.pipe([[sin(a)*.036,-.045,cos(a)*.036],[sin(a)*.036,.036,cos(a)*.036]],.0038,umber,5)}
    c.body([[.032,.04,.04],[.04,.043,.043],[.052,.03,.03],[.066,.012,.012],[.074,.008,.008]],j=>j===1||j===4?brass:umber,8);
    c.block(-.026,.1,0,.03,.05,.03,nut);
  },(x,y,z)=>[.214+x,.935+y,.055+z]);
}

// Sword cane: the blade is the knight's in length, the wooden half hangs at the belt.
function cane(c){
  const x=-.2,y=.79;
  c.bind('weapon');
  const along=(rows,t,n=10)=>c.moved(()=>c.body(rows.map(([h,r,l=1])=>[h,r,r,0,0,l]),t,n),(X,Y,Z)=>[x+X,y+Z*-1,Y]);
  const wood=leather(0x5a3320);
  along([[-.115,.0145],[-.06,.0165],[0,.0165],[.05,.0175],[.072,.0165]],wood);
  for(let j=0;j<6;j++)along([[-.09+.025*j,.0165],[-.084+.025*j,.0195],[-.078+.025*j,.0165]],j%2?bronze:ochre);
  along([[-.196,.006],[-.19,.02],[-.174,.031],[-.156,.034],[-.139,.029],[-.127,.019],[-.12,.024],[-.112,.024],[-.107,.016]],j=>j<6?brass:gilt,14); // brass knob
  along([[.066,.017],[.071,.026],[.079,.028],[.087,.026],[.092,.016],[.112,.0125]],j=>j===0||j===4?bronze:brass,12);
  // Slender blade with a raised middle, four faces.
  const rows=[[.1,.0165,.0062],[.3,.0165,.006],[.6,.0155,.0052],[.82,.0135,.0044],[.92,.0095,.0036],[.98,.0006,.0006]];
  for(const s of [-1,1])for(const h of [-1,1])
    c.grid(rows.length-1,1,(j,i)=>{const [z,w,t]=rows[j];return [x+(i?s*t:0),y+(i?0:h*w),z,i?.86:1.12]},h>0?steel:edgeSteel,false,s*h>0);
  // Wooden half, worn at an angle on the left hip.
  c.bind('hips');
  const a=[.178,1.0,.085],b=[.335,.56,-.52],m=t=>a.map((v,i)=>mix(v,b[i],t));
  c.pipe([m(0),m(.5),m(.95)].map((q,i)=>[...q,[.0185,.0175,.0155][i]]),.018,wood,10);
  for(const [t0,t1,r,t] of [[-.02,.045,.022,brass],[.3,.33,.0205,bronze],[.62,.65,.0195,bronze],[.93,1.0,.0185,brass]])c.pipe([m(t0),m(t1)],r,t,10);
  c.pipe([m(1.0),m(1.03)],.011,iron,8);
  c.pipe([[.166,1.045,.05],m(.1),[.176,1.04,.0]],.007,nut,5);
}

function flask(c){
  c.bind('flask');
  const z=.04;
  c.body([[.722,.02,.02,z,.2],[.728,.03,.03,z,.2],[.765,.034,.034,z,.2],[.795,.03,.03,z,.2],[.815,.013,.013,z,.2],[.84,.012,.012,z,.2]],j=>j>3?shade(0x6b8f86,1,.2,.1,0,.3):bulb(0xff9a2e,2.6),12);
  c.body([[.836,.014,.014,z,.2],[.858,.0125,.0125,z,.2]],cordDark,8);
  c.band(.2,.77,z,.0355,.0355,.02,nut,12);
}

export function outfit(c,p){
  coat(c,p);belt(c,p);
  for(const s of [-1,1]){leg(c,p,s);arm(c,p,s)}
  mantle(c,p);scarf(c,p);baldric(c);satchel(c);lantern(c);cane(c);flask(c);
}
