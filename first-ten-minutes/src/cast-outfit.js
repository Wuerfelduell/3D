import {PI,sin,cos,tau,abs,max,min,sqrt,exp,clamp,shade,brass,gilt,bronze,iron,pewter,coal,cloth,leather,tweed,bulb,mix,ramp,vec} from './cast-mesh.js';

const boot=leather(0x2a2022),bootLight=leather(0x493533),lining=cloth(0x1f1a1c);
const ochre=leather(0x8c5636),nut=leather(0x5c361f),umber=leather(0x3a2519);
const silk=cloth(0xd9ceb2),cord=cloth(0xc39561),cordDark=cloth(0x7b5036),ink=cloth(0x17161b);
// cut: which pattern the tailor uses. Everything else is colour and build.
export const sets={
 player:{cut:'great',coat:0x4c3524,accent:0x3b281b,pants:0x25262e,hair:0x2a1c15,skin:0xd2a37f,hat:0x4f4e36,scarf:0x6a3a28,stature:1,cap:true,armed:true},
 holt:{cut:'vest',coat:0x27323f,accent:0x374554,pants:0x23252e,hair:0x8f9ca3,skin:0xdba682,scarf:0x15161c,sleeve:0xc3ae8a,stature:1.05,bulk:1.13,belly:.03,old:true,armed:true},
 marlowe:{cut:'jacket',coat:0x3a2c2c,accent:0x4b3833,pants:0x2b2427,vest:0x4d3027,hair:0x85929c,skin:0xe2b38c,scarf:0xd8d8d2,stature:.963,lady:true,uniform:true},
 greta:{cut:'dress',coat:0x5a3a30,accent:0x6e4736,pants:0x3c2a29,hair:0x5a3520,skin:0xdca680,hat:0xa98d62,scarf:0xd9ceb2,stature:.91,lady:true},
 rook:{cut:'tunic',coat:0x25303f,accent:0x333f52,pants:0x20242f,hair:0xa47c4d,skin:0xe3b088,hat:0x212a39,scarf:0x232938,stature:.976,uniform:true,helmet:true},
 pimm:{cut:'jacket',coat:0x4d4038,accent:0x65503f,pants:0x383030,vest:0x5a4630,hair:0x8c5228,skin:0xe0b28a,scarf:0x7a3d26,stature:.9,lady:true},
 barnaby:{cut:'jacket',coat:0x4f473a,accent:0x635240,pants:0x3d342d,vest:0x46382c,hair:0x98a1a3,skin:0xc99a78,scarf:0x49372b,stature:.933,bulk:.95,old:true},
 pip:{cut:'jacket',coat:0x5e4536,accent:0x755743,pants:0x41312f,vest:0x4a4a3c,hair:0x8a4b26,skin:0xe8b48c,hat:0x4d5b66,scarf:0x7d3a30,stature:.772,cap:true,kid:true},
 kit:{cut:'loose',coat:0x4a4030,accent:0x5b4e39,pants:0x3a3028,vest:0x5a4030,hair:0x4d3020,skin:0xe4b28a,hat:0x514f38,scarf:0xcfc3a6,stature:.765,bulk:1.06,cap:true,kid:true},
 price:{cut:'tunic',coat:0x222c3c,accent:0x2e3b4e,pants:0x1c212d,hair:0x6a4630,skin:0xd9a078,hat:0x1e2736,scarf:0x232938,stature:1.0,bulk:1.12,belly:.034,uniform:true,helmet:true},
 halloway:{cut:'vest',coat:0x4a3027,accent:0x5e3e30,pants:0x2b2828,hair:0x7a6a55,skin:0xdcae84,scarf:0x17151a,sleeve:0xd8ccb0,stature:.985,bulk:.9,old:true},
 elias:{cut:'jacket',coat:0x565344,accent:0x6b664e,pants:0x33302c,vest:0x4a4a42,hair:0x8b7f70,skin:0xc99c7c,hat:0x3d4448,scarf:0x4f5f60,stature:.985,cap:true,old:true}
};

const flesh=(p,k)=>{const q=shade(p.skin,k,.62,0,4);return {...q,g:q.g*.9,b:q.b*.78}};
const curve=rows=>{
 // Smooth through every row, so no tailoring line turns into a ridge.
 const n=rows.length,slope=(k,i)=>i<1||i>n-2?0:(rows[i+1][k]-rows[i-1][k])/(rows[i+1][0]-rows[i-1][0]);
 return (y,k)=>{let i=0;while(i<n-2&&rows[i+1][0]<y)i++;
  const [a,b]=[rows[i],rows[i+1]],h=b[0]-a[0],t=clamp((y-a[0])/h),u=t*t*(3-2*t),m=slope(k,i)*h,e=slope(k,i+1)*h;
  return a[k]+(b[k]-a[k])*u+m*t*(1-t)**2-e*t*t*(1-t)}};
//            height half-width front back
const man=curve([[.9,.176,.122,.128],[.97,.176,.124,.128],[1.05,.158,.117,.108],[1.14,.161,.122,.108],[1.24,.18,.135,.122],[1.33,.196,.141,.134],[1.41,.206,.133,.137],[1.455,.202,.113,.125],[1.488,.174,.087,.105],[1.512,.108,.069,.085],[1.535,.068,.06,.068],[1.56,.056,.055,.058]]);
const lady=curve([[.9,.19,.13,.14],[.97,.182,.126,.132],[1.055,.131,.1,.094],[1.13,.139,.108,.097],[1.22,.16,.136,.11],[1.3,.174,.15,.12],[1.38,.185,.137,.124],[1.44,.18,.109,.114],[1.478,.147,.082,.096],[1.506,.092,.064,.078],[1.53,.061,.054,.062],[1.555,.05,.049,.052]]);

// The torso as a surface: every lapel, strap, button and badge is laid on it.
function form(p){
 const f=p.lady?lady:man,loose=p.cut==='great'?.012:p.cut==='loose'?.02:p.cut==='tunic'?.005:0;
 const at=(a,y,o=0)=>{
  const s=sin(a),k=cos(a),l=loose*(1-ramp(1.4,1.5,y));
  const belly=(p.belly||0)*exp(-(((y-1.1)/.12)**2))*max(0,k)**.8;
  return [s*(f(y,1)+l+o+belly*.5),y,(k>0?f(y,2):f(y,3))*k+(l+o)*k+belly+(p.old&&!p.belly?-.006:0)*0];
 };
 const normal=a=>[sin(a),0,cos(a)];
 return {at,normal};
}
const wrap=a=>a>PI?a-tau:a;
// A strip of cloth or leather laid over the body. Path: angle, height, half width.
function strap(c,g,path,color,o=.006,thick=.004,n=18){
 const f=t=>{const u=t*(path.length-1),i=min(path.length-2,Math.floor(u)),r=u-i,w=r*r*(3-2*r)*.35+r*.65;return path[i].map((v,k)=>mix(v,path[i+1][k],w))};
 const rings=Array.from({length:n+1},(_,j)=>{
  const t=j/n,[a,y,w]=f(t),A=vec(...g.at(...f(min(1,t+.03)).slice(0,2))).sub(vec(...g.at(...f(max(0,t-.03)).slice(0,2)))).normalize();
  const N=vec(sin(a),.12,cos(a)).normalize(),X=vec().crossVectors(A,N).normalize(),q=vec(...g.at(a,y,o));
  return [[-1,-1.4],[-1,.6],[-.8,1],[.8,1],[1,.6],[1,-1.4]].map(([x,h])=>[...q.clone().addScaledVector(X,x*w).addScaledVector(N,h*thick).toArray(),abs(x)===1?.72:1]);
 });
 c.grid(n,5,(j,i)=>rings[j][i],color,false,false);
}
function button(c,g,a,y,r=.009,t=brass,o=.006){const q=g.at(a,y,o);c.ball(...q,r,r,r*.6,t,7,4)}

function torso(c,p,b,g){
 const vest=p.vest?cloth(p.vest):p.outer,m=16,n=p.hero?30:34;
 const open={vest:1.27,jacket:1.2,loose:1.12}[p.cut],edge=y=>open?.62*ramp(open-.02,1.5,y)**.8+.02:-1;
 const angle=i=>{const t=2*i/n-1;return PI*(.62*t+.38*t**3)};
 c.bind(b.chest);
 // Creases gather at the waist and run from the arms to the buttons.
 const crease=(a,y)=>.0022*sin(a*7+y*31)*exp(-(((y-1.07)/.07)**2))+.0024*sin(abs(a)*5-y*46)*exp(-(((y-1.31)/.1)**2))*ramp(.5,1,abs(a));
 const front=p.cut==='jacket'||p.cut==='loose';
 c.grid(m,n,(j,i)=>{
  const a=angle(i),y=mix(.985,open||p.id==='greta'?1.509:1.55,j/m),q=g.at(a,y,crease(a,y));
  const under=.2*exp(-((abs(abs(a)-PI/2)/.35)**2))*exp(-(((y-1.36)/.1)**2));
  q.push(1-under+crease(a,y)*55-.25*ramp(1.05,.985,y));
  // The lower edge belongs to the hips.
  q.push(b.waist.index,1-ramp(1.0,1.1,y));return q;
 },p.outer);
 // Shirt and waistcoat are laid into the opening.
 if(open){
  const panel=(low,top,k,o,t)=>c.grid(9,10,(j,i,u)=>{const y=mix(low,1.5085,j/9),q=g.at((2*u-1)*k(y),y,o+.0012*sin(y*90+u*5));q.push(1-.22*(2*u-1)**4);return q},t,false,false);
  panel(open-.015,1.5,y=>edge(y)+.03,.0026,p.vest?vest:silk);
  if(p.vest){const e=y=>.02+.5*ramp(1.27,1.49,y)**.8;panel(1.275,1.5,e,.0062,silk);for(const s of [-1,1])c.pipe(Array.from({length:8},(_,i)=>{const y=mix(1.275,1.49,i/7);return g.at(s*e(y),y,.006)}),.0032,shade(vest,.8),5,false)}
 }
 // Neck: tendons, collar pit, and a dark shade under the jaw.
 c.weld=false;
 const neck=p.lady||p.kid?.86:p.belly?1.16:p.old?.95:1;
 c.grid(7,20,(j,i,u)=>{const a=u*tau,t=j/7,y=mix(1.465,1.6,t),k=cos(a);
  const rx=neck*mix(.0565,.0505,ramp(0,.6,t)),rz=neck*mix(.055,.052,t),tendon=.0035*exp(-(((abs(wrap(a))-.55)/.22)**2))*(1-t);
  const apple=p.lady||p.kid?0:.004*exp(-((wrap(a)/.18)**2+((t-.52)/.13)**2));
  return [(rx+tendon)*sin(a),y,(rz+tendon+apple)*k-.006+.008*t,mix(.92,.52,ramp(.45,.9,t)*(k>-.2?1:.6)),b.head.index,ramp(.3,1,t)*.9]},flesh(p,.84));
 if(open){
  // Lapels roll out of the opening; the collar runs on behind the neck.
  const lap=p.cut==='vest'?.016:p.cut==='loose'?.062:.05,low=open-.01;
  for(const s of [-1,1]){
   const wide=y=>{const t=(y-low)/(1.5-low);return lap*(p.cut==='vest'?.9:t<.7?.16+1.15*t:.965-.75*(t-.7)/.3*.4)};
   c.grid(12,5,(j,i)=>{const y=mix(low,1.497,j/12),e=edge(y),w=wide(y)*(j===8&&p.cut!=='vest'?.72:1),t=i/5,r=.15;
    const q=g.at(s*(e+t*w/r),y+(p.cut==='vest'?0:t*w*.22),.0035+.0095*sin(PI*min(1,t*1.1+.12))*(p.cut==='vest'?.5:1));q.push(i===0?.7:i===5?1.12:1);return q},p.edge,false,s<0);
  }
  if(p.cut!=='vest')c.grid(4,26,(j,i,u)=>{const a=.62+u*(tau-1.24),h=[1.5,1.532,1.541,1.53,1.496][j],r=[.004,.012,.016,.024,.026][j];
   const q=g.at(a,1.505,r);q[1]=h-.012*max(0,cos(a));q.push([.6,.75,1.15,1,.85][j]);return q},p.edge,false,true);
  if(front)for(let j=0;j<4;j++)button(c,g,.02,1.06+j*.052,.0065,brass,.004);
 }
 // Shirt collar with two points.
 if(['vest','jacket'].includes(p.cut)&&p.id!=='marlowe')for(const s of [-1,1])c.grid(3,12,(j,i,u)=>{
  const a=s*(.045+u*(PI-.045)),r=[.0,.004,.009,.0185][j],k=ramp(.75,0,abs(a)),h=[1.51,1.546,1.548,mix(1.52,1.487,k)][j],w=neck;
  return [(.058*w+r)*sin(a)+(j===3?s*.013*k:0),h-.012*max(0,cos(a)),(.057*w+r)*cos(a)-.004+(j===3?.004*k:0),[.6,.85,1.05,.95][j]]},silk,false,s>0);
}

function neckwear(c,p,b,g){
 c.bind(b.chest);
 const tie=cloth(p.scarf);
 if(p.id==='halloway'){
  const z=g.at(0,1.487,.016)[2];
  for(const s of [-1,1])c.body([[-.018,.004,.006],[-.012,.016,.007],[.0,.021,.008],[.012,.016,.007],[.018,.004,.006]].map(([y,r,d])=>[1.486+y,r,d,z,s*.026]),shade(tie,1.3),8);
  c.ball(0,1.486,z+.006,.0095,.0105,.008,tie,8,5);
 }else if(p.id==='marlowe'){
  // Cravat: soft folds held by a green stone.
  for(let k=0;k<3;k++)c.pipe(Array.from({length:15},(_,i)=>{const a=tau*i/14;return [(.057+.004*k)*sin(a),1.512+.014*k-.02*max(0,cos(a)),(.057+.004*k)*cos(a)-.002,.0125]}),.0125,shade(tie,.86+.07*k),6,false);
  for(let k=0;k<5;k++){const s=(k-2)/2;strip(c,[[s*.012,1.505],[s*.03,1.468],[s*.034,1.425],[s*.02,1.385-.01*abs(s)]].map(([x,y])=>vec(x,y,g.at(0,y,.012+.006*(1-abs(s)))[2])),.0135,shade(tie,.8+.1*(k%2)+.06*(1-abs(s))))}
  c.ball(0,1.483,g.at(0,1.483,.026)[2],.0105,.0125,.006,brass,10,6);c.ball(0,1.483,g.at(0,1.483,.03)[2],.0075,.0095,.005,shade(0x2b6f72,1.32,.19,.22),8,5);
 }else if(p.cut==='loose'){
  // Kit's neckerchief, knotted loosely.
  for(let k=0;k<2;k++)c.pipe(Array.from({length:15},(_,i)=>{const a=tau*i/14;return [(.061+.006*k)*sin(a),1.512+.016*k-.026*max(0,cos(a)),(.06+.006*k)*cos(a)-.002,.0115]}),.0115,shade(tie,.8+.1*k),6,false);
  const z=g.at(0,1.47,.014)[2];c.ball(0,1.478,z,.014,.013,.011,tie,8,6);
  for(const s of [-1,1])strip(c,[vec(0,1.476,z),vec(s*.018,1.446,z+.004),vec(s*.03,1.405,z+.008)],.016,shade(tie,.9),t=>.5+.7*t-1.1*max(0,t-.8));
 }else if(['vest','jacket'].includes(p.cut)){
  strap(c,g,[[0,1.487,.011],[0,1.44,.017],[0,1.36,.022],[0,1.24,.024]],tie,.009,.003,10);
  const q=g.at(0,1.496,.013);c.body([[1.481,.0105,.009],[1.492,.0145,.0115],[1.514,.018,.013],[1.52,.012,.009]].map(([y,r,d])=>[y,r,d,q[2],0]),shade(tie,1.12),10);
 }
}
// A free-hanging flat piece of cloth.
function strip(c,path,w,color,profile=()=>1){
 const n=6,rings=[];
 for(let j=0;j<=n;j++){const u=j/n*(path.length-1),i=min(path.length-2,Math.floor(u)),q=path[i].clone().lerp(path[i+1],u-i),A=path[i+1].clone().sub(path[i]).normalize(),X=vec().crossVectors(A,vec(0,.1,1)).normalize(),k=w*profile(j/n);
  rings.push([[-1,-.25],[-.4,.22],[.35,.05],[1,-.25]].map(([x,h])=>[...q.clone().addScaledVector(X,x*k).add(vec(0,0,h*k)).toArray(),abs(x)===1?.72:1.05]))}
 c.grid(n,3,(j,i)=>rings[j][i],color,false,false);c.grid(n,3,(j,i)=>{const q=[...rings[j][i]];q[2]-=.002;q[3]=.5;return q},color,false,true);
}

// Coat skirts swing from the waist and are pushed forward by the thighs.
function skirt(c,p,b,g){
 const o={great:{hem:.41,flare:.31,gap:.1},loose:{hem:.56,flare:.285,gap:.24},tunic:{hem:.79,flare:.238,gap:.03},jacket:{hem:.82,flare:.23,gap:.3},vest:{hem:.955,flare:.196,gap:.1}}[p.cut],m=o.hem<.7?8:4,n=o.hem<.7?20:13;
 c.bind(b.waist);
 for(const s of [-1,1]){
  const tail=b.tails[s<0?0:1],leg=b.sides[s<0?0:1].thigh;
  const at=(j,u,d=0)=>{
   const w=j/m,y=mix(1.075,o.hem,w),gap=.008+o.gap*w**.8,a=gap+u*(PI-gap+.03*(1-w));
   const base=g.at(a,max(.97,y),.006+d),k=mix(w,ramp(0,1,w),.5)**.8;
   const pleat=(sin(a*8+s*.7)+.55*sin(a*13+1.3+s))*w,rx=mix(abs(base[0]),(o.flare+(p.belly||0)*.4+d)*sin(a),k),rz=mix(base[2],(o.flare*.8+d)*cos(a)*(1+.1*w)+(p.belly||0)*.5*max(0,cos(a)),k);
   const f=1+.035*pleat*(o.hem<.7?1:.35),forward=max(0,cos(a)+.45)/1.45,hw=w**.8;
   // Over the thigh the cloth has to keep up with the leg, at the hem it lags.
   const push=o.hem<.7?ramp(.08,.42,w)*(.97-.2*ramp(.6,1,w))*min(1,forward*1.35):.52*hw*forward;
   return [s*rx*f,y+.012*pleat*w*w*.4+.018*w*(1-cos(a))*.3,rz*f-.012*w,1+.11*pleat-.16*(1-w)*.4,tail.index,min(1-push,.62*hw*(1-forward*.55)),leg.index,push];
  };
  c.grid(m,n,(j,i,u)=>at(j,u),p.outer,false,s>0);
  c.grid(m,8,(j,i,u)=>{const q=at(j,u,-.007);q[3]*=.8;return q},lining,false,s<0);
  // Turned hem and front edge, so the cloth has thickness.
  c.pipe(Array.from({length:n+1},(_,i)=>{const q=at(m,i/n);return q}).map(q=>[q[0],q[1],q[2],.0042,1,...q.slice(4)]),.0042,shade(p.outer,.8),p.hero?3:4,false);
  c.pipe(Array.from({length:m+1},(_,j)=>{const q=at(j,0);return [q[0],q[1],q[2],.0042,1,...q.slice(4)]}),.0042,shade(p.outer,.85),p.hero?3:4,false);
 }
}
function gown(c,p,b){
 c.bind(b.waist);
 const hem=[[.1,.3,.26,.55],[.112,.302,.262,1],[.15,.3,.258,.95],[.3,.283,.238],[.48,.262,.212],[.66,.24,.186],[.82,.217,.162],[.93,.195,.14],[1.0,.166,.12],[1.06,.137,.104,.8]];
 c.grid(9,44,(j,i,u)=>{const [y,rx,rz,l=1]=hem[j],a=u*tau,f=1-j/9,w=(sin(a*11+.3*j)+.5*sin(a*17-j*.2))*f**.7;
  return [rx*sin(a)*(1+.032*w),y+.006*w*f,(rz*(1+.05*w))*cos(a)-.014*f-.004,l*(.95+.17*w),b.tails[0].index,.9*f]},j=>j===2?p.edge:p.breeches);
 // Apron or walking braid.
 if(p.id==='greta'){
  const apron=cloth(0x9b9079);
  c.grid(6,12,(j,i,u)=>{const h=j/6,a=(u-.5)*mix(1.75,1.25,h),y=mix(.27,1.05,h),r=mix(.293,.14,h**1.15),q=mix(.262,.108,h**1.1),w=sin(a*13+1)*(1-h);
   return [r*sin(a)*(1+.02*w),y+.01*sin(a*9)*(1-h),(q+.012+.012*w)*cos(a)-.012*(1-h),(j?1:.75)*(.94+.16*w),b.tails[0].index,.8*(1-h)]},apron,false,false);
  c.quad([.05,.62,.222],[.1,.61,.2],[.096,.68,.193],[.048,.69,.21],cloth(0x6d6a45));
 }
}

function trousers(c,p,b){
 c.bind(b.waist);
 c.grid(6,16,(j,i,u)=>{const a=u*tau,y=[.83,.85,.89,.94,.99,1.03,1.075][j],r=[.07,.13,.166,.173,.166,.158,.15][j],d=[.06,.1,.115,.12,.117,.11,.104][j];return [r*sin(a),y,d*cos(a)*(cos(a)<0?1.08:1),[.4,.5,.7,.9,1,1,1][j]]},p.breeches);
 for(const l of b.sides){
  const x=l.s*.096,wide=p.cut==='great'||p.cut==='loose'?.88:p.belly?1.06:1;
  c.bind(l.thigh);
  // One leg, bent at the knee. Folds sit behind the knee and over the boot.
  const rows=[[.955,.086,.092,-.004],[.9,.09,.095],[.82,.086,.091],[.72,.079,.084],[.62,.072,.078],[.56,.069,.075],[.51,.068,.074,.004],[.46,.065,.071],[.4,.065,.072,-.006],[.34,.064,.07,-.008],[.3,.066,.071,-.008],[.27,.068,.073,-.006],[.262,.06,.065,-.006]];
  c.grid(rows.length-1,12,(j,i,u)=>{const [y,rx,rz,z=0]=rows[j],a=u*tau,k=cos(a);
   const f=(.0035*sin(a*2+y*62)+.0028*sin(a*3-y*85))*(exp(-(((y-.5)/.07)**2))+1.3*exp(-(((y-.31)/.05)**2))+.25);
   return [x+(rx*wide+f)*sin(a)-(j===0?l.s*.006:0),y,(rz*wide+f)*k+z,(j>11?.5:1)*(1+f*38)-.22*exp(-(((y-.9)/.06)**2)),l.knee.index,1-ramp(.455,.565,y),b.waist.index,j<2?.45*(1-j*.6):0].map((v,q)=>q===5&&j<2?0:v)},p.breeches,true,true);
 }
}

function sleeve(c,p,b,l){
 const s=l.s,x=s*.232,t=p.sleeve?cloth(p.sleeve):p.outer,roll=p.id==='holt';
 const w=p.cut==='great'?1.1:p.cut==='loose'?1.17:p.sleeve?(p.belly?1.12:1.08):p.lady?.8:p.belly?1.08:.98;
 const rows=[[1.49,.001,.001],[1.485,.032,.032],[1.471,.05,.05],[1.446,.06,.064],[1.41,.065,.0735],[1.365,.068,.0775],[1.31,.0655,.0725],[1.25,.064,.069],[1.2,.0615,.066],[1.165,.0605,.064],[1.13,.06,.063],[1.095,.059,.062],[1.05,.0575,.061],[1,.0555,.058],[.95,.053,.055],[.915,.0525,.054],[.89,.0535,.055],[.884,.045,.046],[.899,.001,.001]];
 c.bind(l.arm);const last=roll?13:rows.length-1;
 c.grid(last,p.hero?12:14,(j,i,u)=>{
  const [y,rx,rz]=rows[j],a=u*tau,near=exp(-(((y-1.145)/.075)**2)),cuff=exp(-(((y-.95)/.045)**2)),top=exp(-(((y-1.4)/.05)**2));
  const f=(.0042*sin(a*2+y*70)+.003*sin(a*3-y*97))*(near+cuff*.8+.3)+.0025*sin(a*4+y*40)*top;
  const puff=p.sleeve&&!roll?.009*exp(-(((y-1)/.07)**2)):0,k=j<2?.4:w;
  return [x-(j<5?s*(5-j)*.0078:0)+(rx*(j<4?mix(1,w,j/4):w)+(j>1?f+puff:0))*sin(a),y,(rz*(j<4?mix(1,w,j/4):w)+(j>1?f+puff:0))*cos(a),(1+f*34)*(j>16?.4:1)-.16*max(0,-s*sin(a))*top,l.elbow.index,1-ramp(1.085,1.2,y),b.chest.index,j<6?[.95,.85,.68,.48,.27,.1][j]:0].map((v,q)=>q===5&&j<6?0:v);
 },t,true,true);
 c.bind(l.elbow);
 const skin=flesh(p,.84);
 if(roll){
  c.body([[.868,.029,.027,.003,x],[.92,.035,.034,.003,x],[.97,.044,.044,.002,x],[1.02,.05,.05,0,x]],skin,12);
  for(let k=0;k<3;k++)c.body([[.985+k*.014,.06,.062,0,x,.6],[.99+k*.014,.066,.067,0,x],[1.001+k*.014,.066,.068,0,x],[1.006+k*.014,.061,.063,0,x,.8]],shade(t,.94+.05*k),14);
  c.bind(l.arm);for(let k=0;k<3;k++)if(s<0||true)for(const q of [-1,1])c.braid([0,.5,1].map(e=>{const a=s*PI/2+q*e*.62;return [x+.086*w*.94*sin(a),1.345-k*.022+e*.022,.093*w*.9*cos(a)]}),.0055,cloth(0x2f4b66),[s,0,0]);
 }else{
  if(p.cut==='great'||p.cut==='loose'){
   // Wide turned cuff with two buttons.
   const r=w*.0535;c.grid(4,16,(j,i,u)=>{const a=u*tau,[y,o,l]=[[.888,.004,.55],[.884,.012,.9],[.93,.0155,1.05],[.955,.0165,1.08],[.956,.006,.6]][j];return [x+(r+o)*sin(a),y+.004*sin(a*2),(r+o)*cos(a),l]},p.edge);
   for(const k of [0,1])c.ball(x+s*(r+.0165),.906+k*.028,-.012,.0045,.0068,.0068,brass,7,5);
  }else if(p.uniform){
   c.body([[.892,.05*w,.051*w,0,x,.6],[.894,.057*w,.058*w,0,x],[.943,.0585*w,.06*w,0,x],[.946,.054*w,.055*w,0,x,.7]],p.edge,14);
   c.band(x,.94,0,.0595*w,.061*w,.005,p.lady?bronze:gilt,14);for(let k=0;k<2;k++)c.ball(x+s*.059*w,.906+k*.017,0,.004,.0055,.0055,brass,6,4);
  }else if(p.sleeve){
   c.body([[.878,.036,.036,0,x,.6],[.88,.043,.043,0,x],[.908,.044,.044,0,x],[.912,.041,.041,0,x,.7]],shade(t,1.05),12);
   c.bind(l.arm);c.body([[1.232,.066*w,.0705*w,0,x,.7],[1.236,.0695*w,.074*w,0,x],[1.25,.07*w,.0745*w,0,x],[1.254,.0665*w,.071*w,0,x,.7]],umber,14);
  }else c.body([[.874,.034,.034,0,x,.6],[.877,.044*min(1,w),.045*min(1,w),0,x],[.892,.045*min(1,w),.046*min(1,w),0,x]],silk,12);
 }
 hand(c,p,l,s,x);
}
// Hands with four fingers and a thumb, either relaxed or closed round a grip.
function hand(c,p,l,s,x){
 c.bind(l.hand);
 const glove=p.hero?leather(0x3b2417):p.uniform&&!p.lady?leather(0x1d1b20):flesh(p,.88),z=.015,k=p.lady?.86:p.kid?.96:p.belly?1.1:1;
 const hold=p.armed&&(s<0||p.hero)||s>0&&['marlowe','pimm','pip','greta'].includes(p.id);
 const P=(a,h,d,r=0)=>[x+a*k*s,.839+h*k,z+d*k,r*k];
 c.body([[.888,.0245*k,.023*k,z-.012,x],[.872,.0225*k,.026*k,z-.008,x]].reverse(),glove,10,null,false);
 if(hold){
  c.body([[-.038,.011,.027,-.004,.021],[-.026,.016,.035,-.003,.022],[.0,.0175,.0375,-.003,.021],[.024,.018,.034,-.004,.017],[.042,.02,.026,-.007,.006]].map(([h,r,d,e,o])=>[.839+h*k,r*k,d*k,z+e*k,x+s*o*k]),glove,10);
  for(let i=0;i<4;i++){const h=.026-i*.0185,r=.0098-(i===3?.0014:0);
   c.pipe([[.024,h,.026,r],[.012,h+.001,.036,r*1.06],[-.008,h,.0355,r],[-.0245,h-.001,.022,r*.97],[-.026,h-.001,.004,r*.86],[-.016,h-.001,-.006,r*.6]].map(q=>P(...q)),.01,shade(glove,i%2?1:.93),p.hero?5:6)}
  c.pipe([[.004,.036,.012,.0125],[-.013,.03,.024,.0118],[-.0245,.014,.034,.0102],[-.021,.0,.043,.0065]].map(q=>P(...q)),.01,shade(glove,1.06),6);
 }else{
  c.body([[-.04,.0115,.031,.002,-.004],[-.022,.0155,.0355,.002,-.001],[.002,.0165,.0355,.0,0],[.024,.0165,.0285,-.004,0],[.04,.019,.0235,-.009,0]].map(([h,r,d,e,o])=>[.839+h*k,r*k,d*k,z+e*k,x+s*o*k]),glove,10);
  for(let i=0;i<4;i++){const d=.0265-i*.0172,L=[.068,.076,.071,.056][i],r=[.0088,.0092,.0088,.0076][i];
   c.pipe([[-.002,-.03,d,r],[-.005,-.036-L*.35,d*1.05,r],[-.0125,-.036-L*.7,d,r*.92],[-.022,-.036-L*.97,d*.93,r*.6]].map(q=>P(...q)),.009,shade(glove,i%2?1:.94),6)}
  c.pipe([[-.002,.022,.024,.012],[-.008,.0,.042,.0112],[-.014,-.02,.0485,.0095],[-.019,-.036,.049,.0055]].map(q=>P(...q)),.01,shade(glove,1.05),6);
 }
 if(p.hero)c.body([[.868,.027,.029,z-.008,x],[.872,.031,.033,z-.008,x],[.888,.032,.033,z-.01,x]],nut,10);
}

function belt(c,p,b,g){
 c.bind(b.waist);
 const y=p.belly?1.03:1.048;
 c.grid(3,26,(j,i,u)=>{const q=g.at(u*tau,y+[-.019,-.018,.018,.019][j],[.006,.013,.013,.006][j]);q.push([.6,1,1,.7][j]);return q},nut);
 const z=g.at(0,y,.016)[2];
 c.pipe([[-.024,-.022],[.024,-.022],[.024,.022],[-.024,.022],[-.024,-.022]].map(([u,v])=>[u,y+v,z]),.0036,brass,6,false);c.pipe([[-.022,y,z+.002],[.014,y,z+.004]],.0026,gilt,5);
}
function epaulettes(c,p,b,plain){
 c.bind(b.chest);
 for(const s of [-1,1]){
  const at=(u,v)=>{const x=mix(.088,.206,u),y=mix(1.522,1.483,u**1.5)+.004-.01*abs(v);return [s*x,y,v*.027+.004]};
  c.grid(5,4,(j,i)=>at(j/5,i/2-1),plain,false,s>0);
  c.pipe([[0,-1],[.5,-1],[1,-1],[1.06,0],[1,1],[.5,1],[0,1]].map(([u,v])=>at(u,v)),.0028,gilt,3,true);
  const q=at(.12,0);c.ball(q[0],q[1]+.003,q[2],.0075,.004,.0075,gilt,8,5);
 }
}

function great(c,p,b,g){
 c.bind(b.chest);
 // Double-breasted front with an overlap and two rows of buttons.
 strap(c,g,[[-.1,1.49,.006],[-.17,1.4,.006],[-.17,1.2,.006],[-.1,1.0,.006]],shade(p.outer,.72),.001,.0035,12);
 for(let j=0;j<4;j++)for(const s of [-1,1])button(c,g,s*.42+.02,1.11+j*.075,.0105,brass,.005);
 // Broad lapels folded back below the scarf.
 for(const s of [-1,1])c.grid(8,5,(j,i)=>{const h=j/8,y=mix(1.3,1.5,h),t=i/5,w=.03+.42*ramp(0,.75,h)-.1*ramp(.8,1,h);
  const q=g.at(s*(.05+.05*h+t*w),y+t*.018*h,.004+.013*sin(PI*min(1,t+.12)));q.push([.65,.95,1,1.02,1.08,1.2][i]);return q},p.edge,false,s<0);
 // Storm collar, turned up against the rain.
 const col=(j,u)=>{const a=.5+u*(tau-1.0),k=1-cos(a),e=ramp(0,.14,min(u,1-u)),r=[.071,.089,.099,.109,.104,.085,.07][j],y=[1.492,1.512,1.55,1.585+.009*k,1.592+.009*k,1.555,1.5][j];
  return [r*1.02*sin(a)*(1+.02*sin(a*5)),mix(1.5,y,.35+.65*e)-.012*max(0,cos(a)),r*1.0*cos(a)-.01+.004*sin(a*3),[.6,.9,1,1.1,1.15,.5,.35][j]]};
 c.grid(6,26,(j,i,u)=>col(j,u),j=>j>4?umber:p.edge,false,true);
 // Half belt at the back with two buttons, and the seam above it.
 c.bind(b.waist);strap(c,g,[[PI-.62,1.055,.021],[PI,1.05,.022],[PI+.62,1.055,.021]],p.edge,.013,.0045,12);
 for(const s of [-1,1])button(c,g,PI+s*.42,1.053,.0105,brass,.02);
 c.bind(b.chest);strap(c,g,[[PI,1.09,.0022],[PI,1.3,.0022],[PI,1.485,.0022]],shade(p.outer,.6),.0015,.0015,10);
 // The case strap runs over the right shoulder, front and back.
 strap(c,g,[[1.35,1.492,.015],[.7,1.44,.0165],[.1,1.31,.0175],[-.55,1.19,.0175],[-1.25,1.06,.017]],nut,.017,.0032,22);
 strap(c,g,[[1.35,1.492,.015],[2.1,1.44,.0165],[2.8,1.3,.0175],[3.6,1.13,.0175],[4.1,1.03,.017]],nut,.012,.0032,22);
 const q=g.at(.42,1.375,.024);c.block(...q,.036,.036,.004,brass);c.block(q[0],q[1],q[2]+.002,.024,.024,.004,nut);
 // Scarf: two rough turns and a tail tucked into the coat.
 const scarf=cloth(p.scarf);
 for(let k=0;k<3;k++)c.pipe(Array.from({length:17},(_,i)=>{const a=tau*i/16+k,r=.0685+.007*sin(k*2)+.003*sin(a*3+k);return [r*sin(a),1.505+.021*k-.02*max(0,cos(a))+.006*sin(a+k*2),(r+.004)*cos(a)-.002,.0165+.003*sin(a*4+k*2),.85+.2*sin(a*5+k)]}),.017,shade(scarf,.84+.11*k),6,false);
 strap(c,g,[[-.06,1.5,.018],[-.1,1.45,.026],[-.03,1.38,.03],[.05,1.3,.027]],scarf,.02,.006,10);
 strap(c,g,[[.16,1.5,.014],[.12,1.45,.021],[.13,1.39,.023],[.1,1.35,.02]],shade(scarf,.8),.017,.005,8);
}

function star(c,g,a,y,r=.02,o=.012){
 const q=g.at(a,y,o),N=vec(sin(a),0,cos(a)),X=vec(cos(a),0,-sin(a)),pt=(e,k,h)=>[q[0]+X.x*sin(e)*k+N.x*h,q[1]+cos(e)*k*1.08,q[2]+X.z*sin(e)*k+N.z*h];
 for(let i=0;i<12;i++){const e=i*PI/6,k=i%2?r*.8:r*1.3;c.face(pt(e,k,0),pt(e-PI/12,r*.55,.002),[...pt(e,r*.1,.006),.9],i%2?brass:gilt);c.face(pt(e+PI/12,r*.55,.002),pt(e,k,0),[...pt(e,r*.1,.006),1.15],i%2?brass:gilt)}
 c.ball(...pt(0,0,.004),r*.4,r*.42,r*.22,bronze,8,5);
}
function tunic(c,p,b,g){
 // Closed to the throat: stand collar, white edge, two rows of buttons.
 c.bind(b.chest);
 strap(c,g,[[-.07,1.5,.004],[-.13,1.3,.004],[-.1,1.0,.004]],shade(p.outer,.65),.001,.003,12);
 for(let j=0;j<5;j++)for(const s of [-1,1])button(c,g,s*(.3+.03*j),1.1+j*.07,.0095,brass,.005);
 const w=p.belly?1.14:1;
 c.grid(4,24,(j,i,u)=>{const a=.06+u*(tau-.12),r=[.066,.0665,.0665,.065,.058][j]*w,y=[1.49,1.51,1.543,1.546,1.53][j];return [r*sin(a),y-.013*max(0,cos(a)),r*cos(a)-.003,[.7,1,1.05,1.1,.5][j]]},p.edge,false,true);
 c.pipe(Array.from({length:19},(_,i)=>{const a=.07+i/18*(tau-.14);return [.063*w*sin(a),1.5485-.013*max(0,cos(a)),.063*w*cos(a)-.003]}),.0028,silk,4,false);
 for(const s of [-1,1])c.ball(s*.028,1.514,.0605*w,.006,.006,.003,gilt,6,4);
 star(c,g,.62,1.375,.017);
}
function holtGear(c,p,b,g){
 c.bind(b.chest);
 for(let j=0;j<4;j++)button(c,g,.0,1.045+j*.056,.0095,brass,.008);
 star(c,g,.62,1.36,.022,.01);
 for(const s of [-1,1]){strap(c,g,[[s*.32,1.17,.013],[s*.95,1.17,.013]],p.edge,.004,.003,6)}
 // Whistle chain
 c.pipe([[.05,1.2],[.25,1.155],[.45,1.16],[.62,1.18]].map(([a,y])=>g.at(a,y,.012)),.0024,gilt,5);
}
function shawl(c,p,b,g){
 // Knitted shawl over both shoulders, crossed and pinned.
 const wool=tweed(0x6b4638),dark=shade(wool,.7);
 c.bind(b.chest);
 const at=(j,a,o=0)=>{const h=j/8,k=cos(a),s=abs(sin(a)),hem=mix(mix(1.17,1.2,s),1.24,max(0,k))-.09*max(0,-k)**3,top=1.512-.075*max(0,k)**2,y=mix(top,hem,h**1.75);
  const arm=b.sides[sin(a)<0?0:1].arm.index,drape=(sin(a*9+h)+.6*sin(a*14-h*2))*.0045*h;
  const rx=mix(.066,.258,ramp(0,.42,h))+.012*h,f=g.at(a,min(y,1.5),.018)[2],z=mix(k*.066,f+k*(.026+.02*s),ramp(0,.4,h));
  return [sin(a)*(rx+drape+o),y-.062*ramp(.12,.55,h)*s**2*0+.022*(1-h)*s,z+k*(drape*2+o),(.92+drape*42)*(j===0?.7:1),arm,.62*ramp(.35,.95,h)*s**3]};
 c.grid(8,38,(j,i,u)=>at(j,u*tau),(j,i)=>j===7?dark:wool,true,true);
 // Fringe, a stitched green patch and the overlap in front.
 for(let i=0;i<44;i++){const a=i/44*tau,q=at(8,a),r=at(8,a+.05);c.face(q,r,[(q[0]+r[0])/2,q[1]-.032,(q[2]+r[2])/2,.8,q[4],q[5]],dark,true);c.face(q,r,[(q[0]+r[0])/2,q[1]-.032,(q[2]+r[2])/2,.8,q[4],q[5]],dark)}
 const patch=cloth(0x5f6844);c.grid(3,3,(j,i)=>{const q=at(3.4+j*.75,-.98+i*.12,.004);return q},patch,false,true);
 c.grid(7,3,(j,i)=>{const h=j/7,a=mix(.36,-.42,h)+ (i/3-.5)*.22,q=at(mix(0,8,h),a,.006+.006*sin(PI*i/3));return q},shade(wool,1.08),false,true);
 const q=g.at(.06,1.35,.045);c.ball(...q,.011,.011,.005,brass,9,5);c.ball(q[0],q[1],q[2]+.004,.006,.006,.004,shade(0x8e2d29,1.2,.3),7,4);
 // White collar
 c.grid(3,22,(j,i,u)=>{const a=u*tau,r=[.05,.0535,.063,.077][j],y=[1.5,1.54,1.541,1.514][j];return [r*sin(a),y-.02*max(0,cos(a)),r*cos(a),[.6,.95,1.05,.9][j]]},silk,true,true);
}

function basket(c,b){
 c.bind(b.sides[1].hand);
 const x=.232,z=.05,cane=leather(0x8a6238),dark=leather(0x5b3c22);
 c.grid(6,24,(j,i,u)=>{const a=u*tau,h=j/6,r=mix(.098,.142,h**.7)+(i%2^j%2?.0035:-.0015);return [x+r*sin(a),.6+.118*h,z+r*.74*cos(a),(i%2^j%2?1.12:.66)*(j?1:.6)]},cane);
 c.grid(1,14,(j,i,u)=>[x+.13*j*sin(u*tau),.697,z+.096*j*cos(u*tau),.4],dark,true,true);
 for(const e of [0,1])c.pipe(Array.from({length:19},(_,i)=>{const a=i/18*tau;return [x+.145*sin(a),.718+.006*sin(a*12+e*PI),z+.108*cos(a)+.004*cos(a*12+e*PI)]}),.0062,e?cane:dark,4,false);
 c.pipe(Array.from({length:15},(_,i)=>{const a=PI*i/14;return [x+.138*cos(a),.715+.135*sin(a),z-.03*sin(a)]}),.0075,cane,6);
 const leaf=cloth(0x3f5636),leaf2=cloth(0x5a6c42),tones=[0xb8434a,0x8a2a3e,0xe9d9a8,0xa8659f,0xe6a58c,0xc94f4b,0xd9b04a,0xb8434a,0xe9d9a8,0x8f5fa0,0xc94f4b];
 for(let i=0;i<14;i++){const a=i*2.4,r=.045+.085*sqrt(i/14),X=x+r*sin(a),Z=z+r*.76*cos(a),y=.725+.02*sin(i*3);
  c.quad([x+r*.4*sin(a),.71,z+r*.3*cos(a)],[X+.02*cos(a),y,Z-.02*sin(a)],[x+(r+.055)*sin(a),y+.012,z+(r+.05)*.76*cos(a),1.2],[X-.02*cos(a),y,Z+.02*sin(a)],i%2?leaf:leaf2);
  c.quad([x+r*.4*sin(a),.71,z+r*.3*cos(a)],[X-.02*cos(a),y,Z+.02*sin(a)],[x+(r+.055)*sin(a),y+.012,z+(r+.05)*.76*cos(a),1.2],[X+.02*cos(a),y,Z-.02*sin(a)],shade(leaf,.6))}
 tones.forEach((t,i)=>{const a=i*2.4+.8,r=i?.03+.075*sqrt(i/11):0,X=x+r*sin(a),Z=z+r*.74*cos(a),y=.752+.028*(1-r/.11)+.008*sin(i*5),flower=cloth(t);
  // Three rings of petals, opening towards the outside.
  for(let k=0;k<2;k++)for(let n=0;n<5;n++){const e=n*tau/5+k*.6+i,R=k?.012:.021,q=[X+R*sin(e),y+(k?.012:0),Z+R*cos(e)];c.ball(...q,.0125,.0065,.0125,shade(flower,k?1.12:.78),4,2)}
  c.ball(X,y+.016,Z,.0065,.006,.0065,i%3===2?cloth(0xd9a63a):shade(flower,.6),5,2)});
}

export function outfit(c,p,b){
 p.outer=p.hero||p.cap?tweed(p.coat):cloth(p.coat);p.edge=cloth(p.accent);p.breeches=cloth(p.pants);p.warden=p.id==='holt';
 const g=form(p);
 torso(c,p,b,g);
 for(const l of b.sides){boots(c,p,l,l.s,l.s*.096);sleeve(c,p,b,l)}
 if(p.lady)gown(c,p,b);else{trousers(c,p,b);skirt(c,p,b,g)}
 neckwear(c,p,b,g);
 if(p.cut==='great'){great(c,p,b,g);satchel(c,b)}
 if(p.cut==='tunic'){tunic(c,p,b,g);epaulettes(c,p,b,p.edge);belt(c,p,b,g)}
 if(p.id==='price'){
  c.bind(b.chest);
  strap(c,g,[[1.3,1.49,.015],[.7,1.42,.016],[0,1.28,.017],[-.7,1.14,.017],[-1.3,1.04,.016]],umber,.012,.003,20);strap(c,g,[[1.3,1.49,.015],[2.2,1.41,.016],[3.2,1.25,.017],[4.1,1.12,.017],[5,1.04,.016]],umber,.01,.003,20);
  // Bull's-eye lamp on the belt.
  c.bind(b.waist);const q=g.at(.75,1.0,.045);c.body([[.945,.03,.03],[.95,.034,.034],[1.012,.034,.034],[1.02,.024,.024],[1.034,.016,.016],[1.04,.006,.006]].map(r=>[...r,q[2],q[0]]),leather(0x26221f),12);
  c.ball(q[0]+.012,.982,q[2]+.03,.018,.018,.009,bulb(0xffb45a,1.6),10,6);c.pipe(Array.from({length:13},(_,i)=>[q[0]+.012+.02*sin(i*PI/6),.982+.02*cos(i*PI/6),q[2]+.031]),.0028,brass,5,false);
 }
 if(p.warden){holtGear(c,p,b,g);belt(c,p,b,g)}
 if(p.id==='halloway'){
  c.bind(b.chest);for(let j=0;j<5;j++)button(c,g,0,1.03+j*.052,.0068,brass,.006);
  c.pipe([[.02,1.16],[.2,1.115],[.42,1.108],[.62,1.135]].map(([a,y])=>g.at(a,y,.011)),.002,gilt,5);
  for(const s of [-1,1])strap(c,g,[[s*.4,1.135,.01],[s*.9,1.14,.01]],p.edge,.004,.003,6);
 }
 if(p.id==='marlowe'){c.bind(b.chest);star(c,g,.95,1.33,.013,.02)}
 if(p.id==='elias')blanket(c,p,b,g);
 if(p.id==='greta')shawl(c,p,b,g);
 if(p.id==='pip'||p.id==='pimm'){c.bind(b.chest);strap(c,g,[[1.3,1.48,.014],[.5,1.38,.015],[-.4,1.18,.015],[-1.3,1.03,.015]],nut,.02,.003,16);c.block(-.19,.94,.06,.07,.15,.17,nut);c.block(-.224,.965,.06,.012,.1,.176,ochre)}
 if(!p.armed)accessories(c,p,b);
}
function blanket(c,p,b,g){
 // The blanket the constables threw over his shoulders.
 const wool=tweed(0x7a6548);c.bind(b.chest);
 c.grid(7,34,(j,i,u)=>{const a=.35+u*(tau-.7),h=j/7,s=abs(sin(a)),w=(sin(a*8)+.5*sin(a*13))*.006*h;return [sin(a)*(mix(.075,.285,ramp(0,.5,h))+w),mix(1.525,1.05,h)+.02*(1-h)*s,mix(.07,.17+.02*h,ramp(0,.5,h))*cos(a)-.012+w,.9+w*30,b.sides[sin(a)<0?0:1].arm.index,.5*ramp(.4,1,h)*s**3]},j=>j===6?shade(wool,.6):wool,false,false);
}

function accessories(c,p,b){
 const page=cloth(0xc9b48c),left=b.sides[1];
 if(p.id==='marlowe'||p.id==='pimm'){
  // The inspector's file, or the archivist's ledger.
  c.bind(left.hand);
  const m=p.id==='marlowe',x=.232,y=.91,z=-.041,cover=m?leather(0x6a3a26):leather(0x4c2420),w=m?.178:.159;
  c.block(x,y,z,w,.229,.028,page);
  for(let j=0;j<2;j++)c.block(x,y,z+(2*j-1)*.018,w+.009,.24,.007,cover);
  c.pipe([[x-w*.5,y-.119,z],[x-w*.5,y+.119,z]],.021,cover,8);
  for(const e of [-1,1])for(const q of [-1,1])c.block(x+e*w*.46,y+q*.11,z+.022,.02,.022,.004,brass);
  c.block(x+.004,y+.045,z+.0225,.085,.05,.002,page);for(let j=-1;j<2;j++)c.block(x+.004,y+.045+j*.012,z+.0242,.06-.012*abs(j),.002,.001,ink);
  c.pipe([[x+w*.52,y,z-.022],[x+w*.53,y,z],[x+w*.5,y,z+.024],[x,y-.02,z+.024],[x-w*.5,y,z+.02]],.0024,cloth(0x8e2d29),4);
 }else if(p.id==='greta')basket(c,b);
 else if(p.id==='pip'){
  c.bind(left.hand);const x=.227,z=.049;c.pipe([[x,.691,z],[x,.998,z]],.03,page,12);c.pipe([[x,.8,z],[x,.822,z]],.0312,cordDark,12);for(let j=0;j<4;j++)c.pipe([[x,.914+j*.013,z],[x,.918+j*.013,z]],.0306,ink,10,false);
 }
}

function embroidery(c,x,y,z,r,front=true){
 const s=front?1:-1,n=[0,0,s];
 const pt=(a,f=1,d=0)=>[x+r*sin(a)*f,y+r*cos(a)*f,z+s*d];
 c.pipe(Array.from({length:19},(_,i)=>pt(i*tau/18)),r*.056,brass,4,false);
 for(let i=0;i<8;i++){
   let a=tau*i/8;c.face(pt(a-.074,1.03),pt(a,1.32),pt(a+.074,1.03),gilt,front);
 }
 for(let side of [-1,1]) c.braid(Array.from({length:7},(_,i)=>[x+(i-3)*r*.273,y+side*r*.406*sin(PI*i/6),z+s*r*.039]),r*.05,gilt,n);
 c.ball(x,y,z+s*.003,.22*r,.22*r,.11*r,gilt,8,4);
 c.ball(x,y,z+s*.006,.10*r,.12*r,.051*r,coal,6,3);
}

function boots(c,p,l,s,x){
 const thin=p.lady?.91:1, black=p.uniform?leather(0x1b1a20):p.hero?leather(0x3a2518):p.kid?leather(0x3d2c22):boot;
 c.bind(l.knee);
 c.body([[.1,.059,.061,0,x],[.157,.056,.067,0,x],[.19,.06,.062,0,x,.7],[.217,.063,.071,0,x],[.296,.07,.08,-.012,x],[.319,.072,.078,-.01,x]],black,10);
 c.band(x,.318,-.01,.073,.079,.014,bootLight,10);
 c.band(x,.303,-.01,.072,.081,.006,umber,10);
 if(p.hero){
   c.band(x,.236,-.003,.068,.074,.025,nut,10);
   c.block(x+.065*s,.236,-.008,.01,.031,.042,brass);
   c.block(x+.071*s,.236,-.008,.004,.018,.028,boot);
   for(let j=0;j<5;j++){
     let y=.174+.024*j;
     c.pipe([[x-.025,y,.061],[x+.024,y+.014,.064]],.0033,cordDark,3,false);
     c.pipe([[x+.025,y,.061],[x-.024,y+.014,.064]],.0033,cordDark,3,false);
   }
 }
 c.bind(l.foot);
 c.body([[0,.057*thin,.048,-.028,x],[.029,.058*thin,.051,-.028,x],[.041,.059*thin,.058,-.025,x]],coal,10);
 const bend=(v,a,b,j)=>{v[0]=x+(v[0]-x)*thin*(1+.1*b);return v};
 c.body([[.009,.068,.143,.062,x,.51],[.033,.073,.145,.062,x],[.043,.074,.143,.062,x],[.047,.072,.137,.063,x]],(j)=>j>1?bootLight:coal,p.hero?11:12,bend);
 c.body([[.045,.07,.14,.062,x,.63],[.071,.069,.138,.061,x],[.091,.066,.127,.053,x],[.112,.061,.099,.025,x],[.148,.056,.068,.002,x],[.17,.055,.063,.001,x]],black,12,bend);
 if(p.hero)c.pipe(Array.from({length:8},(_,j)=>{
   const a=j*PI/7-PI/2;return [x+.069*sin(a),.068+.029*cos(a),.14-.028*sin(a)**2];
 }),.0028,bootLight,4,false);
}

function satchel(c,b){
 c.bind(b.pack);
 const x=-.136,z=-.198;
 c.block(x,.867,z,.262,.197,.086,umber);
 c.body([[.763,.128,.045,z,x,.55],[.777,.145,.056,z,x,.88],[.936,.143,.054,z,x,.82],[.979,.137,.045,z,x]],nut,10);
 c.block(x,.871,z-.052,.273,.185,.021,ochre);
 for(let i=0;i<2;i++){
   let s=i?1:-1;
   let off=s*.135;
   c.block(x+off,.86,z-.064,.011,.158,.014,umber);
   c.block(x+off,.928,z-.028,.019,.052,.082,nut);
   c.pipe([[x+off,.942,z-.046],[x+off,.965,z-.007],[x+off,.954,z+.025]],.006,brass,5);
   c.block(x+s*.092,.864,z-.063,.021,.185,.014,umber);
   c.block(x+s*.092,.859,z-.074,.029,.029,.008,brass);
   c.block(x+s*.092,.859,z-.079,.019,.019,.003,nut);
   c.ball(x+s*.092,.836,z-.08,.0036,.0036,.0017,gilt,5,3);
 }
 const flap=[[-.13,.97],[-.13,.902],[-.091,.874],[-.035,.868],[0,.85],[.035,.868],[.091,.874],[.13,.902],[.13,.97]];
 const path=flap.map(([xx,y])=>[x+xx,y,z-.076]);
 for(let i=0;i<path.length-1;i++)c.face([x,.966,z-.081],path[i+1],path[i],nut);
 c.pipe(path,.004,ochre,4,false);
 c.pipe([[x-.129,.967,z-.068],[x+.129,.967,z-.068]],.013,umber,8);
 c.block(x,.854,z-.075,.041,.045,.013,bronze);
 c.block(x,.85,z-.082,.032,.029,.007,brass);
 c.ball(x,.852,z-.086,.0045,.006,.003,coal,6,4);
 for(let i=0;i<3;i++){
   c.pipe([[x-.051+i*.012,.907,z-.083],[x-.02+i*.012,.935,z-.083]],.0016,cordDark,3,false);
 }
 // Rolled evidence papers tucked into the side loop.
 c.pipe([[x-.147,.83,z-.025],[x-.16,1.009,z-.022]],.023,silk,9);
 c.pipe([[x-.149,.853,z-.025],[x-.15,.896,z-.025]],.024,nut,9);
 c.pipe([[x-.154,.967,z-.022],[x-.155,.977,z-.022]],.024,cordDark,9);
}

// Missing-lantern motif carried on the detective's own traveling lamp.
export function props(c,p,b){
 if(!p.armed)return;
 const x=-.232,z=.015;
 c.bind(b.cane);
 const wood=leather(p.hero?0x4d2b1d:0x42281b);
 const end=p.hero?-.024:.113;
 c.body([[end,.009,.009,z,x],[end+.004,.014,.014,z,x],[end+.107,.015,.015,z,x],[.635,.021,.021,z,x],[.722,.022,.022,z,x],[.748,.019,.019,z,x],[.903,.019,.019,z,x]],(j)=>j<2?brass:j===2?bronze:j===3?wood:j===4?brass:umber,10);
 for(let j=0;j<6;j++)c.band(x,.753+.024*j,z,.021,.021,.005,ochre,7);
 if(p.hero){
   c.body([[.887,.023,.023,z,x],[.906,.029,.029,z,x],[.912,.029,.029,z,x],[.927,.022,.022,z,x],[.945,.035,.036,z+.005,x],[.962,.022,.022,z+.005,x]],j=>j%2?brass:bronze,12);
   c.pipe([[x,.954,z,.026],[x,.961,z+.036,.025],[x,.958,z+.067,.022],[x,.944,z+.088,.012]],.019,brass,8);
   c.ball(x,.955,z,.016,.016,.016,gilt,7,4);
   for(let k=0;k<2;k++){
      const q=Array.from({length:13},(_,i)=>[x+.022*cos(i*.5+k*PI/2),.53+i*.016,z+.022*sin(i*.5+k*PI/2)]);
      c.pipe(q,.0019,bronze,3,false);
   }
 }else{
   c.body([[end,.025,.025,z,x],[end+.019,.038,.038,z,x],[end+.051,.043,.043,z,x],[.466,.033,.033,z,x],[.586,.025,.025,z,x],[.633,.023,.023,z,x]],wood,10);
   for(let j=0;j<3;j++)c.band(x,end+.044+.019*j,z,.045,.045,.007,bronze,10);
   c.ball(x,.904,z,.028,.031,.03,brass,8,4);
   return;
 }
 c.bind(b.lamp);
 const X=.232;
 const cage=leather(0x3b2920);
 const arc=Array.from({length:10},(_,i)=>[X+.075*cos(PI*i/9),.752+.096*sin(PI*i/9),z]);
 c.pipe(arc,.005,brass,6);
 for(let s of [-1,1])c.ball(X+.075*s,.746,z,.009,.015,.015,bronze,6,4);
 c.body([[.454,.059,.059,z,X],[.46,.079,.079,z,X],[.468,.089,.089,z,X],[.486,.082,.082,z,X],[.494,.069,.069,z,X],[.51,.075,.075,z,X]],j=>j%2?brass:cage,8);
 c.body([[.504,.061,.061,z,X],[.522,.071,.071,z,X],[.681,.071,.071,z,X],[.69,.062,.062,z,X]],j=>j===2?bulb(0xff991f,3.8):bulb(0xffbc53,6.6),8);
 for(let j=0;j<8;j++){
    const a=j*PI/4;
    let u=sin(a)*.075,w=cos(a)*.075;
    c.pipe([[X+u,.491,z+w,.008],[X+u,.511,z+w,.006],[X+u,.67,z+w,.005],[X+u,.694,z+w,.008]],.006,cage,4);
    c.ball(X+u,.685,z+w,.008,.01,.008,gilt,5,3);
    const v=a+PI/4;
    c.pipe([[X+u,.528,z+w],[X+.075*sin(v),.658,z+.075*cos(v)]],.0025,bronze,3,false);
 }
 c.body([[.678,.073,.073,z,X],[.695,.091,.091,z,X],[.702,.092,.092,z,X],[.719,.071,.071,z,X],[.742,.044,.044,z,X],[.754,.043,.043,z,X],[.765,.023,.023,z,X],[.783,.011,.011,z,X]],j=>[0,2,5,7].includes(j)?brass:cage,8);
 for(let j=0;j<8;j++){
   const a=j*PI/4;
   c.ball(X+.048*sin(a),.735,z+.048*cos(a),.009,.006,.009,bulb(0xffa126,1.9),4,3);
 }
 c.ball(X,.78,z,.014,.014,.014,gilt,6,4);
}
