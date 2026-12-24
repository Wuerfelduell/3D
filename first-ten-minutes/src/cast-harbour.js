// The people of case 3: the canal docks, warehouse 7 and the choir. Clothes,
// hats, hair and what they carry. Shapes follow the original portraits.
import {PI,sin,cos,tau,abs,max,min,sqrt,exp,clamp,shade,brass,gilt,bronze,iron,pewter,coal,cloth,leather,tweed,bulb,mix,ramp,vec} from './cast-mesh.js';
import {harness,strap,button,strip,over,wrist,place,count,soil,grain,sleeve,hand,flesh,longskirts,epaulettes,belt,trail} from './cast-outfit.js';
import {strand,whorl} from './cast-heads.js';
import {rapier,north,northwear,northWigs} from './cast-north.js';
import {bells,bellwear,bellWigs,bellstick,stole} from './cast-bells.js';
import {ball,ballwear,ballWigs,sabre} from './cast-ball.js';
import {brigid,brigidwear,brigidWigs} from './cast-brigid.js';
import {kontor,kontorwear,kontorWigs} from './cast-kontor.js';
import {star,starwear,starWigs,starGear} from './cast-star.js';
import {side,sideWigs} from './cast-side.js';
import {bounty,bountywear,bountyWigs} from './cast-bounty.js';

const silk=cloth(0xd9ceb2),nut=leather(0x5c361f),umber=leather(0x3a2519),ink=cloth(0x17161b),lining=cloth(0x1f1a1c);

// Twisted rope: the light runs along the lay, so two colours are enough.
function rope(c,path,r,t,n=5,lay=1){
 c.pipe(path.map(q=>[q[0],q[1],q[2],r,1,...q.slice(3)]),r,(j,i)=>shade(t,(i+j*lay)%n<2?.62:1.08),n,false);
}
// Two rows of gathered lace round the neck.
export function ruffle(c,b,color,rows=2,low=1.522){
 c.bind(b.chest);
 for(let k=0;k<rows;k++)for(const back of [false,true])c.grid(2,back?26:52,(j,i,u)=>{const a=u*tau,w=back?0:sin(a*13+k*2)*.0026*j;return [(.0485+[0,.0075,.0155][j]+w)*sin(a),low+.0135*k+[0,.012,.004][j]-.02*max(0,cos(a))-(back?.0015:0),(.049+[0,.0075,.0155][j]+w)*cos(a)+.004+.004*k,(back?.5:[.6,1,1.06][j])+w*50]},color,true,back);
 c.grid(2,24,(j,i,u)=>{const a=u*tau;return [(.0525-.002*j)*sin(a),low-.024+.016*j-.02*max(0,cos(a)),(.0535-.002*j)*cos(a)+.003,.7+.12*j]},color,true,true);
}

// ---- Miriam Vey -------------------------------------------------------------
function miriam(c,p,b,g){
 const [right,left]=b.sides,lace=cloth(p.scarf);
 longskirts(c,p,b,g,.66);
 sleeve(c,p,b,right);sleeveLace(c,right,lace);
 // The baton she conducts with: pear wood, ivory, a cork grip.
 c.bind(right.hand);const x=-.232,z=.015;
 if(!p.bare)c.body([[.795,.0045,.0045],[.806,.0095,.0095],[.85,.0105,.0105],[.885,.0075,.0075],[.893,.002,.002]].map(r=>[...r,z,x]),leather(0x7a4c2e),8);
 if(!p.bare)c.pipe([[x,.8,z,.0036],[x,.6,z,.0029],[x,.44,z,.0014]],.003,shade(0xe6d9b8,1,.4),5);
 sleeve(c,p,b,left);sleeveLace(c,left,lace);wrist(c,p,left);wrist(c,p,right);
 // The score lies against her, a few pages loose. In a fight she lets it go.
 if(!p.bare){c.bind(b.book);const from=count(c);
 for(const [t,s,o] of [[leather(0x3a3036),1,-.004],[cloth(0xd8c9a0),.95,.002],[cloth(0xcbb98d),.93,.006]]){const w=.17*s,h=.225*s;c.block(o*2,o*3,o,w,h,.003,t)}
 for(let k=0;k<6;k++)for(let l=0;l<3;l++)c.block(.012,.088-k*.029-l*.004+.018,.0082,.128,.0009,.0006,ink);
 for(let k=0;k<11;k++)c.block(-.044+(k*.618%1)*.112,.1-(k%6)*.029+.004*sin(k*3),.009,.0062,.0045,.0008,ink);
 place(c,from,[.197,.815,.05],[0,PI/2,PI/2+.1])}
 // High lace, a fall of silk, and the brooch with the eye.
 ruffle(c,b,lace,2,1.524);
 for(let k=0;k<5;k++){const s=(k-2)/2;strip(c,[[s*.012,1.5],[s*.03,1.462],[s*.036,1.42],[s*.024,1.378-.012*(1-abs(s))]].map(([X,y])=>vec(X,y,g.at(0,y,.014+.007*(1-abs(s)))[2])),.0145,shade(lace,.8+.11*(k%2)+.06*(1-abs(s))))}
 const Z=g.at(0,1.474,.031)[2];
 c.body([[-.004,.0205,.0225],[.0,.0215,.0235],[.003,.0165,.0185]].map(([d,rx,ry])=>[d,rx,ry]),gilt,16,(q)=>[q[0],1.474+q[2],Z+q[1],q[3]]);
 c.ball(0,1.474,Z+.002,.0155,.0165,.0045,shade(0x1b2b33,1,.2,.2),12,4);c.ball(0,1.474,Z+.0052,.0118,.0062,.0025,shade(0xcfe0dc,1,.25),10,4);c.ball(0,1.474,Z+.0072,.005,.0053,.0018,bulb(0x2fa39a,.7),9,3);c.ball(0,1.474,Z+.0085,.0021,.0024,.001,ink,6,3);
 // Cloth-covered buttons down the waistcoat and a dark sash.
 for(let k=0;k<6;k++){const q=g.at(0,1.33-k*.042,.009);c.ball(...q,.0058,.0058,.0035,gilt,6,3)}
}
// A narrow fall of lace out of the cuff.
function sleeveLace(c,l,t){
 const x=l.s*.232;c.bind(l.elbow);
 for(const back of [false,true])c.grid(2,back?14:26,(j,i,u)=>{const a=u*tau,w=back?0:.0022*j*sin(a*9),r=[.036,.039,.044][j]+w;return [x+r*sin(a),[.884,.872,.853][j]-(back?-.001:0),.003+r*1.02*cos(a),back?.5:[.7,1,1.05][j]+w*60]},t,true,!back);
}

// ---- Tobias Lowe ------------------------------------------------------------
export function shirtcollar(c,p,b,tone){
 c.bind(b.chest);
 for(const s of [-1,1])for(const under of [false,true])c.grid(2,7,(j,i,u)=>{const a=s*(.24+u*(PI-.24)),r=[.0585,.069,.09][j]-(under?.002:0);return [r*1.1*sin(a),[1.532,1.55,mix(1.488,1.528,ramp(0,.45,u))][j]-.016*max(0,cos(a)),r*cos(a)+.002,(under?.55:1)*[.65,1.1,.95][j]]},tone,false,s>0===!under);
}
function tobias(c,p,b,g){
 const [right,left]=b.sides,hemp=tweed(0xa98558),linen=cloth(p.linen);
 sleeve(c,p,b,left);
 sleeve(c,p,b,right);wrist(c,p,right);
 shirtcollar(c,p,b,linen);
 // The rope he has carried off every ship: over the right shoulder, down to the left hip.
 c.bind(b.chest);
 const run=[[-1.32,1.492,.018],[-.95,1.462,.02],[-.45,1.375,.024],[.15,1.255,.026],[.75,1.135,.028],[1.35,1.045,.03],[2,1.02,.028],[2.7,1.075,.026],[3.3,1.2,.026],[3.85,1.34,.026],[4.4,1.45,.022],[4.96,1.492,.018]];
 for(let k=0;k<5;k++){
  const n=run.length-1,N=46;
  rope(c,Array.from({length:N+1},(_,i)=>{const t=i/N*n,j=min(n-1,Math.floor(t)),r=t-j,q=run[j].map((v,e)=>mix(v,run[j+1][e],r)),sag=sin(i/N*tau+.7*k)*.006,low=exp(-(((q[1]-1.03)/.09)**2));
   const w=g.at(q[0],q[1]+(k-2)*.0215+sag-(k-2)*.004*low,q[2]+.008*(k%2)+.012*low*(k%3));return w}),.0125,shade(hemp,.86+.07*(k%3)),5,1);
 }
 // Whipping where the coil is tied off.
 const q=g.at(.2,1.25,.036);c.ball(...q,.028,.058,.014,shade(hemp,.62),8,6);
 for(let k=-2;k<3;k++){const y=1.25+k*.013;c.pipe([[-.16+.2,y+.012],[.2,y],[.36,y-.012]].map(([a,h])=>g.at(a,h,.052)),.0055,shade(hemp,k%2?.8:1),4,false)}
 // Patch and a missing button on an old coat.
 const patch=tweed(0x5a4636);c.grid(3,3,(j,i)=>{const r=g.at(-.72+i*.1,1.12+j*.034,.026);r.push(1);return r},patch,false,false);
}

// ---- Dr. Fenwick --------------------------------------------------------------
// A leather apron with a bib. The doctor's also has a pocket with his instruments.
export function bibapron(c,p,b,g,hide,{medical=true}={}){
 const edge=shade(hide,.62);
 c.bind(b.chest);
 // The bib of a waxed apron on two leather straps.
 const bib=(j,u)=>{const h=j/6,a=(u-.5)*2*mix(.92,.62,h),q=g.at(a,mix(1.03,1.335,h),.0245+.003*sin(u*9+h*4));q.push(j===0?.8:1);return q};
 c.grid(6,12,(j,i,u)=>bib(j,u),hide,false,false);
 c.pipe([...Array.from({length:7},(_,j)=>bib(j,0)),...Array.from({length:6},(_,i)=>bib(6,(i+1)/6)),...Array.from({length:6},(_,j)=>bib(5-j,1))].map(q=>q.slice(0,3)),.0032,edge,4,false);
 for(const s of [-1,1]){
harness(c,g,s,[.092,1.325],.118,[.05,1.055],nut,medical?.02:.0165,p.dock==='bram'?.021:.0145);
  const q=g.at(s*.5,1.335,.03);c.pipe([[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]].map(([X,Y])=>[q[0]+X*.014,q[1]+Y*.012,q[2]+.002]),.0026,brass,4,false);
 }
 // The lower half follows both thighs.
 c.bind(b.waist);const legs=b.sides.map(l=>l.thigh.index);
 const low=(j,u,o=0)=>{const w=j/7,a=(u-.5)*2*mix(.95,1.12,w),x=mix(.172,.262,w)*sin(a),fold=(sin(a*7+1)+.5*sin(a*12))*.006*w,push=.96*ramp(.05,.42,w),k=.5+.5*clamp(x/.09,-1,1);
  return [x,mix(1.06,.44,w)+.008*sin(a*5)*w,(mix(.155,.222,w)+fold+o)*cos(a)**.7+(p.belly||0)*(1-w)**2,1+fold*22-(j===0?.15:0),legs[1],push*k,legs[0],push*(1-k)]};
 c.grid(7,16,(j,i,u)=>low(j,u),hide,false,true);c.grid(4,8,(j,i,u)=>{const q=low(j*7/4,u,-.006);q[3]=.55;return q},hide,false,false);
 c.pipe([...Array.from({length:8},(_,j)=>low(j,0)),...Array.from({length:9},(_,i)=>low(7,(i+1)/9)),...Array.from({length:7},(_,j)=>low(6-j,1))].map(q=>[q[0],q[1],q[2],.0034,1,...q.slice(4)]),.0034,edge,4,false);
 c.grid(2,28,(j,i,u)=>{const q=g.at(u*tau,1.04+j*.013,[.021,.0265,.021][j]);q.push([.7,1,.75][j]);return q},nut);
 if(!medical)return;
 // Pocket with probes, scissors and a wooden stethoscope.
 const pocket=(j,u,o)=>{const q=low(1.3+j*.62,.6+.24*u,o);return q};
 c.grid(2,4,(j,i,u)=>pocket(j,u,.0085),shade(hide,.88),false,true);c.pipe(Array.from({length:5},(_,i)=>{const q=pocket(0,i/4,.009);return [q[0],q[1],q[2],.003,1,...q.slice(4)]}),.003,edge,4,false);
 for(const [u,h,r,t] of [[.2,.05,.0032,pewter],[.36,.062,.0028,pewter],[.52,.044,.0036,pewter],[.78,.058,.0085,leather(0x8a5a35)]]){const q=pocket(.4,u,.006),e=q.slice(4);c.pipe([[q[0],q[1]-.02,q[2],r,1,...e],[q[0],q[1]+h,q[2]+.004,r,1,...e]],r,t,6);if(r>.008)c.pipe([[q[0],q[1]+h,q[2]+.004,.008,1,...e],[q[0],q[1]+h+.012,q[2]+.005,.017,1,...e]],.01,t,8);if(h===.044)for(const s of [-1,1])c.pipe(Array.from({length:8},(_,i)=>{const a=i/7*tau;return [q[0]+s*.009+.0075*sin(a),q[1]+h+.008+.0095*cos(a),q[2]+.004,.0016,1,...e]}),.0016,pewter,4,false)}
}
function fenwick(c,p,b,g){
 for(const l of b.sides)sleeve(c,p,b,l);
 bibapron(c,p,b,g,leather(0x59603f));
 // Old stains that never quite came out.
 soil(c,0,(x,y,z)=>[z>.12&&abs(x)<.2&&y<1.2?.6*ramp(.66,.86,grain(x*1.6,y*.9,z)):0,cloth(0x3c1f1c)]);
 // Doctor's bag on a strap, behind the right hip.
 // A loop holds it to the belt.
 c.bind(b.waist);c.pipe([g.at(-1.45,1.05,.03),g.at(-1.5,1.0,.045),g.at(-1.55,.965,.04)],.007,umber,5);
 c.bind(b.pack);const X=-.226,Y=.905,Z=-.075,bag=leather(0x4a2a1e);
 c.body([[-.088,.045,.108],[-.08,.055,.12],[-.02,.057,.122],[.03,.045,.115],[.056,.018,.106],[.06,.004,.1]].map(([h,rx,rz])=>[Y+h,rx,rz,Z,X]),bag,14,q=>{q[0]=X+(q[0]-X);return q});
 c.pipe([[X,Y+.062,Z-.105],[X,Y+.066,Z],[X,Y+.062,Z+.105]],.0065,brass,6);c.block(X-.002,Y+.06,Z,.024,.016,.034,gilt);
 c.pipe(Array.from({length:9},(_,i)=>{const a=PI*i/8;return [X,Y+.064+.045*sin(a),Z+.05*cos(a)]}),.0065,umber,6);
}

// ---- Constable Rook in the police greatcoat -------------------------------------
function patrol(c,p,b,g){
 for(const l of b.sides)sleeve(c,p,b,l);
 const wool=p.outer,edge=p.edge;c.bind(b.chest);
 // Rain and harbour dirt up to the knees, worn pale over the shoulders.
 soil(c,0,(x,y,z)=>{const g=grain(x*.4,y*.3,z*.4),m=ramp(.62,.12,y)*(.35+.65*g);return m>.05?[.75*m,cloth(0x3b3226)]:[.3*ramp(1.36,1.47,y)*ramp(.4,.8,g),cloth(0x5c5a55)]});
 strap(c,g,[[-.1,1.4,.006],[-.17,1.32,.006],[-.17,1.18,.006],[-.1,1.0,.006]],shade(wool,.6),.001,.0035,10);
 for(let j=0;j<4;j++)for(const s of [-1,1])button(c,g,s*.4+.02,1.105+j*.068,.0105,brass,.006);
 // Wide lapels that have come open, the tunic and a white collar beneath.
 c.grid(6,8,(j,i,u)=>{const y=mix(1.3,1.508,j/6),q=g.at((2*u-1)*(.06+.62*(j/6)),y,.0035);q.push(1-.3*(2*u-1)**4);return q},shade(edge,.66),false,false);
 for(let j=0;j<3;j++)button(c,g,0,1.36+j*.045,.0062,gilt,.006);
 for(const s of [-1,1]){
  c.grid(8,5,(j,i)=>{const h=j/8,y=mix(1.29,1.505,h),t=i/5,w=.05+.5*ramp(0,.72,h)*(j===6?.8:1)-.12*ramp(.82,1,h),q=g.at(s*(.05+.24*h*h+t*w),y+t*.03*h,.006+.0155*sin(PI*min(1,t+.12)));q.push([.6,.95,1,1.04,1.1,1.25][i]);return q},edge,false,s<0);
  c.grid(3,8,(j,i,u)=>{const a=s*(.05+u*(PI-.05)),r=[.0,.004,.01,.017][j],k=ramp(.75,0,abs(a)),h=[1.51,1.548,1.55,mix(1.522,1.49,k)][j];return [(.058+r)*sin(a)+(j===3?s*.013*k:0),h-.012*max(0,cos(a)),(.057+r)*cos(a)-.002+(j===3?.004*k:0),[.6,.85,1.05,.95][j]]},silk,false,s>0);
 }
 c.ball(...g.at(0,1.487,.018),.0125,.012,.009,ink,8,5);strap(c,g,[[0,1.48,.012],[0,1.44,.012],[0,1.36,.007]],ink,.011,.004,6);c.ball(...g.at(0,1.462,.021),.0042,.0042,.0025,pewter,6,3);
 // Collar turned up at the back against the harbour wind.
 const col=(j,u)=>{const a=.62+u*(tau-1.24),k=1-cos(a),e=ramp(0,.16,min(u,1-u)),r=[.072,.09,.1,.106,.101,.084,.07][j],y=[1.492,1.512,1.545,1.572+.008*k,1.579+.008*k,1.548,1.5][j];return [r*1.03*sin(a),mix(1.505,y,.3+.7*e)-.012*max(0,cos(a)),r*cos(a)-.009,[.6,.9,1,1.1,1.15,.5,.35][j]]};
 c.grid(6,18,(j,i,u)=>col(j,u),j=>j>4?lining:edge,false,true);
 c.bind(b.chest);strap(c,g,[[PI,1.09,.0022],[PI,1.3,.0022],[PI,1.485,.0022]],shade(wool,.6),.0015,.0015,10);
 epaulettes(c,p,b,edge);belt(c,p,b,g);
 badge(c,b,1.3,g.at(0,1.3,.034)[2],[-1,1].map(s=>Array.from({length:8},(_,i)=>{const t=i/7,q=g.at(s*mix(.7,.03,t),mix(1.5,1.334,t),mix(.022,.034,t));return q})));
 constable(c,b,p);
 // Empty loop for the truncheon and a ring with the warehouse keys.
 c.bind(b.waist);const q=g.at(-1.1,1.02,.03);c.pipe(Array.from({length:11},(_,i)=>{const a=i/10*tau;return [q[0]+.004,q[1]-.03+.03*cos(a),q[2]+.02*sin(a)]}),.0042,umber,5,false);
 const k=g.at(1.0,1.0,.03);c.pipe(Array.from({length:11},(_,i)=>{const a=i/10*tau;return [k[0]+.018*sin(a),k[1]-.02+.018*cos(a),k[2]]}),.0018,iron,4,false);for(let i=0;i<3;i++){const X=k[0]+(i-1)*.011;c.pipe([[X,k[1]-.036,k[2]+.002*i],[X+(i-1)*.006,k[1]-.085,k[2]+.003*i]],.0025,iron,4);c.block(X+(i-1)*.006+.005,k[1]-.08,k[2]+.003*i,.01,.012,.003,iron)}
}

// ---- The choir ------------------------------------------------------------------
function habit(c,p,b,g){
 const wool=p.outer,dark=shade(wool,.42),broad=p.lady?1.12:1.08,from=count(c);
 c.bind(b.waist);
 const rows=[[1.095,.15,.118],[1.03,.176,.136],[.94,.196,.15],[.8,.216,.17],[.62,.244,.2],[.44,.272,.232],[.27,.3,.262],[.14,.322,.284],[.1,.326,.288]];
 const at=(j,a,o=0)=>{const [y,rx,rz]=rows[j],f=j/8,w=((1-2*abs(sin(a*5+.3*sin(j*.7)))**.7)*.9+.4*sin(a*13-j*.3))*f**.8,leg=b.sides[sin(a)<0?0:1],push=.92*ramp(0,.5,f)*ramp(-1.25,.1,cos(a))*abs(sin(a))**.22,shin=ramp(.62,.2,y);
  // The hem has dragged over quays and cellar floors for years.
  const torn=j<8?0:.085*abs(sin(a*6.5+1.7*sin(a*2+p.stature*40)))**7+.022*sin(a*11+2)-.012;
  return [(rx*broad*(1+.05*w)+o)*sin(a),y+.008*w*f+torn,(rz*(1+.07*w)+o)*cos(a)-.014*f,.96+.2*w-(j===8?.25:0),...(shin?[leg.knee.index,push*shin,leg.thigh.index,push*(1-shin)]:[b.tails[0].index,min(.55*f,1-push),leg.thigh.index,push])]};
 c.grid(8,46,(j,i,u)=>at(j,u*tau),wool,true,true);
 c.grid(2,46,(j,i,u)=>{const q=at(8-j,u*tau,-.026);q[3]=.4;return q},dark,true,false);
 // Mended with whatever was at hand.
 for(const [j,a0,wide,high,tone] of [[4,p.lady?-.75:.55,.42,.8,.72],[5,p.lady?1.15:-1.05,.3,.7,1.2]])c.grid(2,3,(m,i,u)=>{const a=a0+(u-.5)*wide+.03*(m-1),h=.1+high*m/2,q=at(j,a,.0045),n=at(j+1,a,.0045);return [...q.slice(0,4).map((v,k)=>mix(v,n[k],h)),...q.slice(4)]},tweed(p.lady?0x6d6252:0x3a332c,tone),false,true);
 // Knotted cord with two ends.
 const cord=tweed(0xb89f6c);c.bind(b.waist);
 for(const h of [1.052,1.074])rope(c,Array.from({length:33},(_,i)=>g.at(i/32*tau,h+.004*sin(i),.029)),.0088,cord,5,1);
 const k=g.at(.42,1.06,.038);c.ball(...k,.018,.02,.015,cord,8,5);
 for(const [dx,l] of [[-.014,.4],[.016,.52]]){rope(c,Array.from({length:12},(_,i)=>{const t=i/11;return [k[0]+dx*(.4+t)+.004*sin(t*7),k[1]-l*t,k[2]+.012+.055*t,b.tails[1].index,.7*t]}),.0072,cord,5,1);const e=[k[0]+dx*1.4,k[1]-l,k[2]+.067];c.bind(b.tails[1]);c.ball(e[0],e[1]+.02,e[2],.0125,.015,.0125,cord,7,5);c.body([[e[1]-.05,.013,.013,e[2],e[0]],[e[1]+.01,.007,.007,e[2],e[0]]],shade(cord,.9),7);c.bind(b.waist)}
 // Wide sleeves. The cuff hangs open and shows the lining.
 for(const l of b.sides){
  const s=l.s,x=s*.232,R=[[1.492,.001,.001],[1.487,.034,.036],[1.472,.054,.058],[1.446,.067,.074],[1.4,.074,.083],[1.33,.0755,.084],[1.25,.0745,.081],[1.18,.0755,.081],[1.12,.079,.085],[1.05,.085,.093],[.98,.093,.104],[.92,.101,.116],[.893,.104,.121]];
  const cloth_=(j,a,o=0)=>{const [y,rx,rz]=R[j],t=ramp(5,12,j),back=max(0,-cos(a)),w=(sin(a*5+j*.45)+.5*sin(a*9+s))*(j<3?0:.0035+.004*t);return [x-(j<5?s*(5-j)*.0078:0)+(rx+w+o)*sin(a),y-.075*t*back**1.5,(rz+w+o)*cos(a)-.022*t*back,1+w*26-(j===12?.2:0),l.elbow.index,j<6?0:1-ramp(1.085,1.2,y),b.chest.index,j<6?[.95,.85,.68,.48,.27,.1][j]:0]};
  c.bind(l.arm);c.grid(12,18,(j,i,u)=>cloth_(j,u*tau),wool,true,true);
  c.grid(3,14,(j,i,u)=>{const q=cloth_(12-j,u*tau,-.006);q[3]=[.8,.6,.45,.3][j];return q},dark,true,true);
  c.pipe(Array.from({length:19},(_,i)=>{const q=cloth_(12,i/18*tau,.001);return [q[0],q[1],q[2],.0042,1,...q.slice(4)]}),.0042,p.edge,4,false);
  c.bind(l.elbow);c.body([[.858,.03,.031,.008,x,.6],[.865,.0345,.036,.007,x],[.96,.041,.042,0,x],[1.03,.046,.047,0,x]],shade(p.edge,.55),12);wrist(c,p,l);hand(c,p,l,s,x);
 }
 // Cape over the shoulders with a scalloped, embroidered edge.
 c.bind(b.chest);
 const cape=(j,a,o=0)=>{const h=j/8,s=abs(sin(a)),k=cos(a),w=((1-2*abs(sin(a*6.5+.6))**.7)*.008+sin(a*15)*.002)*ramp(.25,1,h),q=over(p,h*(5.0+.7*max(0,-k)+.35*max(0,k)),a,.017+.02*h+w+o);return [...q,(1+w*22)*(j===0?.6:1),b.sides[sin(a)<0?0:1].arm.index,.5*ramp(.42,1,h)*s**3]};
 c.grid(8,46,(j,i,u)=>cape(j,u*tau),(j)=>j===8?p.edge:p.mantle?cloth(p.mantle):wool,true,true);
 c.grid(3,28,(j,i,u)=>{const q=cape(8-j,u*tau,-.009);q[3]*=.8;return q},dark,true,false);
 c.pipe(Array.from({length:47},(_,i)=>{const q=cape(7.35,i/46*tau,.003);return [q[0],q[1],q[2],.0024,1,q[4],q[5]]}),.0024,cord,3,false);
 const Y=p.lady?1.262:1.248;badge(c,b,Y,over(p,4.1,0,.052)[2],[-1,1].map(s=>Array.from({length:9},(_,i)=>{const t=i/8,q=over(p,mix(.5,4.85,t**1.1),s*mix(1.0,.03,t),.03+.022*t);return q.slice(0,3)})));
 if(!p.hood)fallenhood(c,p,b);
 // Mud creeps up from the hem, soot and old wax on the rest.
 const mud=cloth(0x17130f),soot=cloth(0x2a2621);
 soil(c,from,(x,y,z)=>{const g=grain(x*.31,y*.27,z*.31),m=ramp(.62,.1,y)*(.5+.5*g)+.25*ramp(.2,.1,y);return m>.12?[.92*m,mud]:[.42*ramp(.62,.9,grain(x*.21+3,y*.33,z*.24)),soot]});
}
// The badge of the choir on its chain: an open eye inside a ring.
function badge(c,b,Y,Z,chains){
 c.bind(b.chest);
 for(const path of chains)c.pipe(path,.0032,j=>j%2?brass:shade(bronze,.8),3,false);
 const disc=(r0,r1,d,t)=>c.grid(1,18,(j,i,u)=>{const a=u*tau,r=j?r0:r1;return [r*sin(a),Y+r*cos(a),Z+d,1]},t,true,true);
 c.pipe(Array.from({length:15},(_,i)=>{const a=i/14*tau;return [.034*sin(a),Y+.034*cos(a),Z]}),.0052,brass,5,false);disc(.0005,.034,0,shade(bronze,.6));
 for(let i=0;i<8;i++){const a=i*PI/4;c.pipe([[.015*sin(a),Y+.015*cos(a),Z+.003],[.032*sin(a),Y+.032*cos(a),Z+.002]],.0022,gilt,3,false)}
 c.ball(0,Y,Z+.003,.019,.0105,.005,gilt,10,4);c.ball(0,Y,Z+.0055,.0085,.0085,.0045,shade(0x2b8f8a,1.1,.2,.1,0,.35),8,4);c.ball(0,Y,Z+.0095,.0032,.004,.0016,ink,6,3);
}
// A constable's cap: soft crown, stiff peak, the star of the watch. It has its own joint.
function constable(c,b,p){
 c.bind(b.cap);
 const wool=cloth(p.hat),peakTone=leather(0x15141a),R=[[1.728,.0965,.6],[1.727,.1015,.9],[1.758,.1035,1],[1.764,.1,.6],[1.772,.108,.9],[1.79,.1215,1.02],[1.803,.1235,1.06],[1.815,.114,1.08],[1.822,.07,1.04],[1.824,.004,1]],tip=(x,y,z)=>[x*1.05,y-.006-.12*z,z*1.05-.008];
 c.grid(9,24,(j,i,u)=>{const a=u*tau,[y,r,l]=R[j],w=j>3&&j<8?.0025*sin(a*7+j):0;return [...tip((r+w)*sin(a),y-(j>3?.012*max(0,-cos(a)):0),(r+w)*1.12*cos(a)),l]},j=>j===2?shade(wool,.7):wool);
 c.grid(1,20,(j,i,u)=>{const a=u*tau,r=j?.0965:.0995;return [...tip(r*sin(a),j?1.8:1.728,r*1.12*cos(a)),.4]},lining,true,true);
 for(const f of [false,true])c.grid(3,14,(j,i,u)=>{const t=2*u-1,a=t*1.05,r=.1+.048*j/3*(1-.3*t*t);return [...tip(r*sin(a),1.733-.02*(j/3)**1.4-.012*j/3*abs(t)**2+(f?-.0022:.0022),r*1.12*cos(a)),f?.5:1]},peakTone,false,!f);
 c.pipe(Array.from({length:15},(_,i)=>{const t=i/7-1,a=t*1.05,r=.148-.0144*t*t;return tip(r*sin(a),1.713-.012*t*t,r*1.12*cos(a))}),.0026,shade(peakTone,1.4),4,false);
 c.pipe(Array.from({length:13},(_,i)=>{const a=(i/6-1)*1.12;return tip(.1045*sin(a),1.742,.1045*1.12*cos(a))}),.0028,umber,4,false);for(const s of [-1,1])c.ball(...tip(s*.0945,1.742,.05),.0055,.0055,.0055,gilt,7,4);
 const pt=(a,r,d)=>tip(r*sin(a),1.779+r*1.1*cos(a),.1255+d-.05*r*cos(a));
 for(let k=0;k<16;k++){const a=k*PI/8,r=k%2?.0145:.02,e=PI/16;c.face(pt(a,r,.004),pt(a-e,.008,.0065),[...pt(a,.003,.0085),.95],k%2?brass:gilt);c.face(pt(a+e,.008,.0065),pt(a,r,.004),[...pt(a,.003,.0085),1.12],k%2?brass:gilt)}
 c.ball(...pt(0,0,.008),.0068,.0074,.0028,shade(0x27406b,1.2,.25,.3,1),9,4);
}
// A hood thrown back lies in a deep fold over the shoulders.
function fallenhood(c,p,b){
 const wool=cloth(p.hat),dark=shade(wool,.36);c.bind(b.chest);
 const at=(j,u,o=0)=>{const a=.5+u*(tau-1),k=cos(a),s=sin(a),back=max(0,-k),t=j/8,e=ramp(0,.12,min(u,1-u)),h=PI*(1.18*t-.1),r=.078+.018*e,fat=(.026+.03*back)*(.45+.55*e),w=sin(a*6+t*5)*.0035*e;
  return [(r+fat*(1-cos(h))*.62+w+o)*1.16*s,1.5+.012*e+.05*back**1.5+fat*1.35*sin(h)-.03*max(0,k)-back*.075*t*t,(r+fat*(1-cos(h))*(.6+.4*back)+w+o)*k-.012-.03*back*t,(j===0?.45:1)+w*40]};
 c.grid(8,38,(j,i,u)=>at(j,u),j=>j<2?dark:wool,false,true);
 c.pipe(Array.from({length:39},(_,i)=>{const q=at(3,i/38,.001);return q.slice(0,3)}),.0045,shade(wool,1.12),4,false);
 // The empty tip hangs down the back.
 c.grid(5,10,(j,i,u)=>{const t=j/5,v=2*u-1,w=mix(.105,.008,t**1.25);return [v*w+.01*t,1.475-.2*t,-.176-.018*(1-v*v)*(1-t)-.012*sin(PI*t)+.006*sin(v*7+t*3),1+.12*sin(v*7+t*3)]},wool,false,true);
}
// The hood: heavy wool that stands round the face and falls to a point behind.
function cowl(c,p,b){
 const wool=cloth(p.hat),dark=shade(wool,.36),R=[[1.492,.8,.135,.128,.15],[1.525,.72,.118,.118,.142],[1.565,.64,.112,.118,.142],[1.61,.58,.1115,.124,.148],[1.66,.53,.1125,.131,.154],[1.71,.47,.112,.135,.16],[1.755,.36,.107,.137,.164],[1.792,.22,.096,.134,.166],[1.822,.07,.078,.123,.162],[1.842,.0,.053,.096,.148],[1.852,0,.026,.05,.122],[1.853,0,.003,.0,.1]],m=R.length-1;
 const at=(j,u,o=0)=>{const [y,open,rx,rf,rb]=R[j],a=open+u*(tau-2*open),k=cos(a),s=sin(a),back=max(0,-k),h=j/m,edge=1-ramp(0,.09,min(u,1-u));
  const w=(sin(a*3+h*7)*.5+sin(a*7-h*9)*.4+.5*sin(h*26+a*2)*back)*.0055*(1-ramp(.75,1,h))*(1-.6*edge);
  // The tip leans back and to one side; the brim rolls forward over the brow.
  const x=(rx*broad+w+o)*s+.018*back**2*ramp(.35,.9,h)*(1-ramp(.92,1,h)),z=(k>0?rf:rb)*k+(w+o)*k+.012*edge*ramp(.1,.5,h)-.02*ramp(.82,1,h);
  return [x,y+.007*edge*ramp(.6,.85,h)-.03*back**2*ramp(.45,.8,h)*(1-ramp(.9,1,h)),z,1+w*28-.18*(j===0),b.chest.index,1-ramp(1.5,1.6,y)]};
 const broad=p.lady?1.03:1;
 c.bind(b.head);c.grid(m,40,(j,i,u)=>at(j,u),wool,false,true);
 c.grid(m,24,(j,i,u)=>{const q=at(j,u,-.0095);q[3]=.45+.5*(1-ramp(0,.12,min(u,1-u)));return q},dark,false,false);
 for(const e of [0,1])c.pipe(Array.from({length:m},(_,j)=>{const q=at(j,e);return [q[0],q[1],q[2],.0068,1.05,q[4],q[5]]}),.0068,shade(wool,1.12),6,false);
 // Seam over the crown.
 c.pipe(Array.from({length:m-1},(_,j)=>{const q=at(j+1,.5,.001);return [q[0],q[1],q[2],.002,1,q[4],q[5]]}),.002,shade(wool,.6),3,false);
}

// ---- Nate Lowe, drowned -----------------------------------------------------------
function nate(c,p,b,g){
 for(const l of b.sides){sleeve(c,p,b,l);wrist(c,p,l)}
 shirtcollar(c,p,b,cloth(p.linen));
 // Weed and silt from under the pier.
 const weed=cloth(0x2e4a3a);c.bind(b.chest);
 for(const [a,y,l] of [[-1.1,1.49,.2],[-.8,1.475,.13],[1.25,1.49,.26],[2.6,1.47,.2],[3.6,1.46,.28]])strap(c,g,[[a,y,.012],[a+.05,y-l*.5,.022],[a-.04,y-l,.024]],weed,.008,.003,8);
}
// Cold light runs through all of him and thins out towards the water.
function drown(c,k){
 const n=count(c);
 for(let i=0;i<n;i++){const r=c.colors[i*3],g=c.colors[i*3+1],b=c.colors[i*3+2],l=max(k,.3*r+.59*g+.11*b);c.colors[i*3]=mix(r,l*.55,.75);c.colors[i*3+1]=mix(g,l*1.12,.75);c.colors[i*3+2]=mix(b,l*1.28,.75);c.trim[i*4]=min(c.trim[i*4],.38);c.trim[i*4+3]+=.34*(1-.7*clamp(l*1.6))}
}

// Sitting bends the cloth over both thighs and lets it fall from the knees.
export function seat(c,b){
 const [R,L]=b.sides;
 for(let i=0;i<count(c);i++){
  const at=c.skin[i*4];if(![b.waist.index,...b.tails.map(t=>t.index),b.chest.index].includes(at))continue;
  const x=c.pos[i*3],y=c.pos[i*3+1],k=1-ramp(.84,1.0,y),n=1-ramp(.43,.59,y),l=.5+.5*clamp(x/.11,-1,1);if(k<=0)continue;
  if(n>0)c.skin.splice(i*4,4,L.thigh.index,R.thigh.index,L.knee.index,R.knee.index),c.weights.splice(i*4,4,(1-n)*l,(1-n)*(1-l),n*l,n*(1-l));
  else c.skin.splice(i*4,4,b.waist.index,L.thigh.index,R.thigh.index,0),c.weights.splice(i*4,4,1-k,k*l,k*(1-l),0);
 }
}

const wear={miriam,tobias,fenwick,patrol,habit,nate};
export function harbour(c,p,b,g){(wear[p.dock]||north[p.dock]||bells[p.dock]||ball[p.dock]||kontor[p.dock]||brigid[p.dock]||star[p.dock]||side[p.dock]||bounty[p.dock])(c,p,b,g);if(b.rays)starGear(c,p,b,g);if(p.stole)stole(c,p,b,g);trail(c,p)}
export function finishing(c,p,b){if(p.ghost)drown(c,p.young?.075:0);if(p.seated&&!p.slouch)seat(c,b);if(p.slouch)sitOn(c,b)}
// Coat tails in an armchair: he sits on the back, the front falls to both sides of the thighs.
function sitOn(c,b){
 const tails=b.tails.map(t=>t.index);
 for(let i=0;i<count(c);i++){if(!tails.includes(c.skin[i*4]))continue;const y=c.pos[i*3+1],k=1-ramp(-.03,.09,c.pos[i*3+2]);c.pos[i*3+1]=mix(y,.9-(.9-y)*.16,k*(1-ramp(.88,.92,y)))}
}

// ---- Weapons ------------------------------------------------------------------------
export const tools={
 rapier,bellstick,sabre,
 // A constable's truncheon: turned, blackened, with the crown on its band and a wrist strap.
 truncheon(c,p,b){
  const x=-.232,z=.015,wood=leather(0x5a3220),grip=leather(0x2b1912);c.bind(b.cane);
  c.body([[.2,.006,.006],[.204,.0175,.0175],[.228,.0225,.0225],[.32,.024,.024],[.5,.0225,.0225],[.64,.0195,.0195],[.71,.0175,.0175],[.732,.0235,.0235],[.746,.0235,.0235],[.756,.0165,.0165],[.8,.0175,.0175],[.86,.0182,.0182],[.905,.0165,.0165],[.918,.024,.024],[.94,.0225,.0225],[.95,.008,.008]].map(r=>[...r,z,x]),(j)=>j>9&&j<14?grip:wood,9);
  for(let j=0;j<5;j++)c.band(x,.774+.027*j,z,.0195,.0195,.005,shade(grip,1.5),8);
  for(const y of [.675])c.band(x,y,z,.0205,.0205,.006,brass,10);c.block(x,.61,z+.02,.013,.03,.004,gilt);
  c.pipe(Array.from({length:12},(_,i)=>{const t=i/11,a=t*tau;return [x-.03*sin(a)*(1+.3*t),.93+.02*cos(a)-.05*sin(PI*t),z+.034*sin(PI*t)+.012*sin(a*2)]}),.0036,umber,4,false);
 },
 // Altar brass, held low on the stem. The burning end is the end that strikes.
 candlestick(c,p,b){
  const x=-.232,z=.015,wax=shade(0xe3d0a0,1.02,.5,0,0,.25),Y=y=>y>.76?y:.76-(.76-y)*1.36;c.bind(b.cane);
  c.body([[.985,.008,.008],[.98,.052,.052],[.966,.056,.056],[.957,.046,.046],[.945,.024,.024],[.925,.0155,.0155],[.9,.014,.014],[.8,.0135,.0135],[.772,.0145,.0145],[.76,.0245,.0245],[.745,.0275,.0275],[.73,.0235,.0235],[.715,.0135,.0135],[.64,.0125,.0125],[.56,.0135,.0135],[.545,.021,.021],[.53,.023,.023],[.516,.0165,.0165],[.5,.0165,.0165]].reverse().map(([y,...r])=>[Y(y),...r,z,x]),(j)=>j===1||j===2||j===8||j===9?gilt:brass,13);
  for(let i=0;i<3;i++){const a=i*tau/3+.5;c.ball(x+.05*sin(a),.985,z+.05*cos(a),.0135,.013,.0135,bronze,7,4)}
  wicks[p.candles].forEach(([dx,tip],n)=>{
   const X=x+dx,pan=tip+.165;
   if(dx)c.pipe([[x,Y(.53),z,.0095],[x+dx*.45,Y(.545)+.012,z,.0085],[X-dx*.06,Y(.53)-.02,z,.008],[X,pan+.02,z,.0085]],.008,brass,7);else c.pipe([[x,Y(.5),z],[x,pan+.012,z]],.0125,brass,9);
   if(dx)c.ball(x+dx*.5,Y(.545)+.014,z,.013,.013,.013,gilt,7,4);
   c.body([[pan-.004,.049,.049],[pan-.002,.053,.053],[pan+.004,.05,.05],[pan+.018,.02,.02],[pan+.03,.0125,.0125]].map(r=>[...r,z,X]),(j)=>j<2?gilt:brass,13);
   c.body([[tip+.007,.004,.004,z,X,1.9],[tip+.005,.016,.016,z,X,1.7],[tip+.021,.0184,.0184,z,X,1.25],[tip+.07,.019,.019,z,X,.95],[pan,.02,.02,z,X,.8]],wax,10,null,false);
   for(const [a,l] of [[.4,.05],[1.9,.075],[3.3,.04],[4.6,.066]])c.pipe([[X+.0178*sin(a+n),tip+.011,z+.0178*cos(a+n),.003],[X+.02*sin(a+n),tip+.011+l*.6,z+.02*cos(a+n),.003],[X+.02*sin(a+n),tip+.011+l,z+.02*cos(a+n),.0048]],.003,shade(wax,1.05),4);
   c.pipe([[X,tip+.01,z],[X,tip-.008,z]],.0016,ink,3);
   // Each flame has its own joint and always stands upright.
   c.bind(b.flames[n]);c.body([[-.012,.003,.003],[-.004,.0105,.0105],[.009,.0138,.0138],[.027,.0104,.0104],[.047,.0054,.0054],[.068,.0009,.0009]].map(([h,...r])=>[tip+h,...r,z,X]),j=>j<1?bulb(0x5a78c8,1.4):j<3?bulb(0xffc766,7):bulb(0xff8a2c,5),8);c.bind(b.cane);
  });
 }
};
// Where the wicks sit: sideways from the stem, and height in the cut.
export const wicks={three:[[0,.2],[-.112,.262],[.112,.262]],one:[[0,.185]]};

// ---- Hats ----------------------------------------------------------------------------
function knitted(c,p){
 const wool=tweed(p.hat),dark=shade(wool,.55),n=44;
 const lean=(x,y,z)=>[x,y-.13*(z+.01)+.001,z];
 // Ribbed brim, turned up once.
 const brim=[[1.722,.0915],[1.719,.0985],[1.728,.1045],[1.75,.1065],[1.768,.1045],[1.772,.099],[1.766,.095]];
 c.grid(6,n,(j,i,u)=>{const a=u*tau,[y,r]=brim[j],w=i%2?.0022:-.0012;return [...lean((r+w)*sin(a),y+.003*sin(a*2+1),(r+w)*1.14*cos(a)-.006),(i%2?1.12:.74)*(j===0||j===6?.5:1)]},wool);
 const rows=[[1.762,.0975],[1.785,.103],[1.808,.0995],[1.828,.086],[1.843,.064],[1.852,.036],[1.854,.012],[1.853,.001]];
 c.grid(7,n,(j,i,u)=>{const a=u*tau,[y,r]=rows[j],h=j/7,back=max(0,-cos(a)),w=(i%2?.0016:-.001)*(1-h),q=lean((r+w)*sin(a)*(1+.03*sin(a*3)*h),y+.006*sin(a*2+.8)*sin(PI*h),(r+w)*1.12*cos(a)-.01);q[2]-=.03*h*(1-h*.35)+.012*back*sin(PI*h);q[1]-=.022*back*sin(PI*h)+.02*h*(1-h);return [...q,(i%2?1.08:.8)*(1-.1*h)]},(j)=>j===2||j===3?shade(wool,.86):wool);
 c.pipe(Array.from({length:23},(_,i)=>{const a=i/22*tau;return lean(.0985*sin(a),1.77,.0985*1.13*cos(a)-.006)}),.003,dark,4,false);
}
export function headwear(c,p,b,f,g){
 c.bind(b.head);
 if(p.knit)knitted(c,p);
 if(p.hood)cowl(c,p,b);
 if(north[p.dock])northwear(c,p,b,f,g);
 if(bells[p.dock])bellwear(c,p,b,f,g);
 if(ball[p.dock])ballwear(c,p,b,f,g);
 if(kontor[p.dock])kontorwear(c,p,b,f,g);
 if(brigid[p.dock])brigidwear(c,p,b,f,g);
 if(star[p.dock])starwear(c,p,b,f,g);
 if(bounty[p.dock])bountywear(c,p,b,f,g);
}

// ---- Hair -----------------------------------------------------------------------------
// Beard of short strands along the jaw. from, to: how far round it grows.
export function beard({c,p,b,f,g,rnd},color,len,thick=.0085,rows=4){
 const base=shade(color,.8,.74,0,5),y0=a=>mix(1.592,1.655,ramp(.35,1.25,abs(a)));
 c.bind(b.jaw);
 for(let r=0;r<rows;r++)for(let i=0;i<21;i++){const a=mix(-1.3,1.3,(i+.5*(r%2))/20.5),y=y0(a)-r*.009+.002*rnd(),l=len*(.7+.6*rnd())*(1-.45*ramp(.5,1.25,abs(a))),d=.1*(rnd()-.5);
  strand(c,[[a,y,.0005],[a+d*.5,y-l*.45,.0065],[a+d,y-l,.004+.004*rnd()]].map(q=>vec(...g.at(...q))),thick*(.8+.4*rnd()),.0042,shade(base,.8+.4*rnd()),4)}
 c.bind(b.head);
}
export function moustache({c,f,g,rnd},color,wide=.03,drop=.006){
 const base=shade(color,.8,.74,0,5);
 for(const s of [-1,1])for(let i=0;i<6;i++){const h=i/5,y=1.6345-h*.007;strand(c,[[.002,y,.004],[.012,y-.0005-.003*h,.0062],[.022,y-.004-.004*h,.0055],[wide+.004*rnd(),y-.009-drop,.002]].map(([x,yy,o])=>vec(s*x,yy+g.shift(yy),g.front(s*x,max(yy,1.612))+o-(x<.01?.0105*f.nose:0))),.0046,.003,shade(base,.85+.35*rnd()),5,q=>vec(q.x*.5,-.15,1))}
}
const under={
 // Fair curls, flattened where the helmet sat.
 rook_bare({c,g,base,rnd,tint,lock}){
  whorl(c,g,base,18,.003,.012);
  for(let r=0;r<3;r++)for(let i=0;i<13;i++){const a=mix(1.05,tau-1.05,(i+.5*(r%2))/12.5),k=a>PI?a-tau:a,y=1.785-.05*r-.006*rnd(),e=max(abs(k)<1.75?1.68:1.598,y-.062),d=(rnd()-.5)*.3;
   lock([[k,y,.007],[k+d*.6,mix(y,e,.35),.014+.003*rnd()],[k+d*1.2,mix(y,e,.72),.015],[k+d*.7,e,.011],[k-d*.2,e-.006,.016]],.0165,tint(),.0072,5)}
  // The fringe falls to one side in loose curls.
  for(let r=0;r<2;r++)for(let i=0;i<11;i++){const a=mix(-1.0,1.05,i/10),d=.16+.14*rnd(),y=1.783-.012*r;
   lock([[a-.12,y,.005],[a,y-.012,.017-.004*r],[a+d*.6,1.752-.012*rnd(),.021-.004*r],[a+d,1.73-.008*rnd()-.012*abs(a),.02],[a+d*.8,1.716-.012*abs(a),.01]],.0128,tint()*1.05,.007,6)}
  for(let i=0;i<11;i++){const a=i*tau/11+.1*rnd(),q=.013+.006*rnd();lock([[a+.5,1.806,.004],[a+.3,1.804,q],[a+.12,1.793,q+.005],[a,1.768,q+.002]],.021,tint()*1.05,.007,5)}
  // Some curls never lie flat.
  for(let i=0;i<8;i++){const a=-1.1+i*.31,s=i%2?1:-1,y=1.775+.02*rnd();lock([[a,y,.012],[a+s*.1,y+.004,.026],[a+s*.26,y-.012,.029],[a+s*.3,y-.03,.02],[a+s*.18,y-.034,.022]],.009,tint()*1.12,.005,6)}
  for(const s of [-1,1])for(let i=0;i<4;i++)lock([[s*(1.22-.035*i),1.705-.014*i,.004],[s*(1.17+.03*i),1.685-.012*i,.011],[s*(1.2-.04*i),1.667-.012*i,.005]],.008,tint(),.0045,5);
 },
 tobias({rnd,tint,lock,crop,...o}){
  crop(3,.05,.013,.007);
  for(let i=0;i<26;i++){const a=mix(.85,tau-.85,i/25),k=a>PI?a-tau:a,l=.022+.024*rnd()+(abs(k)>1.8?.018:0),y=1.722+.008*rnd(),d=(rnd()-.5)*.3;
   lock([[k,y,.008],[k+d,y-l*.45,.021+.008*rnd()],[k+d*1.3,y-l*.95,.021],[k+d*.5,y-l*1.3,.008],[k-d*.5,y-l*1.05,.018]],.0112,tint(),.006,7)}
  for(let i=0;i<7;i++){const a=-.75+i*.17;lock([[a,1.75,.007],[a+.12,1.737,.018],[a+.24*(rnd()-.2),1.721-.008*rnd()-.02*abs(a),.015],[a+.1,1.713-.02*abs(a),.006]],.0092,tint(),.0055,6)}
 },
 // Drawn up from the face into a high roll, with loops of a thick plait behind.
 miriam({c,p,b,g,base,rnd,tint,lock}){
  const P=(a,y,o,h=0)=>{const q=g.at(a,min(y,1.8075),o);return vec(q[0],q[1]+h,q[2])},line=a=>{const k=abs(a);return k<.9?1.762-.006*k:mix(1.757,1.7,ramp(.9,1.35,k))};
  // Grey is never one colour: dark strands run through the silver.
  const tone=()=>rnd()<.3?.42+.22*rnd():tint()*1.02;
  whorl(c,g,shade(base,.75));
  for(let r=0;r<2;r++)for(let i=0;i<19;i++){const u=(i+.5*r)/18.5,a=mix(-1.3,1.3,u),s=Math.sign(a)||1,k=abs(a),part=a+.2*(1-ramp(0,.8,k)),d=.03*(rnd()-.5),v=.008*r;
   strand(c,[P(a+d,line(a),.002),P(part*1.05+d,mix(1.782,1.735,ramp(.7,1.3,k)),.026-v,.004),P(part*1.18,mix(1.803,1.766,ramp(.6,1.3,k)),.031-v,mix(.019,.004,ramp(.5,1.3,k))),P(s*mix(1.35,1.75,k/1.3),mix(1.806,1.783,k/1.3),.027-v,mix(.026,.01,k/1.3)),P(s*mix(2.3,2.5,k/1.3),mix(1.8,1.78,k/1.3),.03-v,.018),P(s*2.95,1.778,.022,.01)],.0148+.003*rnd(),.0085,shade(base,tone()),8)}
  for(const s of [-1,1])for(let i=0;i<8;i++){const h=i/7;strand(c,[P(s*mix(1.22,1.05,h),mix(1.705,1.765,h),.004),P(s*1.55,mix(1.715,1.79,h),.027),P(s*2.05,mix(1.735,1.803,h),.031,.004*h),P(s*2.6,mix(1.76,1.806,h),.028,.01*h),P(s*3.0,1.785,.02,.008)],.0165,.008,shade(base,tone()),8)}
  // From ears and nape up into the knot.
  for(let r=0;r<2;r++)for(let i=0;i<17;i++){const a=mix(1.38,tau-1.38,(i+.5*r)/16.5),k=a>PI?a-tau:a,y=abs(k)<1.9?1.69:1.625;
   lock([[k,y,.003],[mix(k,PI*Math.sign(k),.12),y+.032,.018+.004*r],[mix(k,PI*Math.sign(k),.35),1.725,.024+.004*r],[mix(k,PI*Math.sign(k),.62),1.765,.026]],.0158,tone()*.96,.0075,6)}
  // The knot: two rings of heavy loops round a hollow.
  const A=vec(0,.62,-.78).normalize(),X=vec(1,0,0),Y=vec().crossVectors(A,X),C=vec(0,1.788,-.098),on=(a,r,h)=>C.clone().addScaledVector(X,cos(a)*r).addScaledVector(Y,sin(a)*r).addScaledVector(A,h);
  for(const [n,R,h,w] of [[9,.052,.004,.019],[7,.03,.026,.0165]])for(let i=0;i<n;i++){const a=i*tau/n+h*20;
   for(let e=0;e<2;e++)strand(c,[on(a-.5,R*.72,h-.014),on(a-.18,R*1.02,h+.012+.004*e),on(a+.3,R*(1.12+.08*e),h+.014),on(a+.82,R*1.0,h+.002),on(a+1.15,R*.7,h-.016)],w*(e?.6:1),.0105,shade(base,tone()),7,q=>q.clone().sub(C).addScaledVector(A,.03),t=>.45+.65*sin(PI*min(1,t*1.05)))}
  c.ball(...C.clone().addScaledVector(A,.012).toArray(),.03,.026,.026,shade(base,.42),9,6);
  // Pins with dark stones, and what has come loose.
  for(const [a,r] of [[.5,.06],[2.5,.062]]){const q=on(a,r,.018),e=on(a+.1,r*.5,.03);c.pipe([q.toArray(),e.toArray()],.0018,pewter,4);c.ball(...q.toArray(),.0062,.0062,.0062,shade(0x1d3a42,1.2,.2,.3),7,4)}
  for(const s of [-1,1])for(const [a,y,l,o] of [[1.14,1.715,.075,.016],[1.24,1.7,.1,.012]])lock([[s*a,y,.006],[s*(a+.07),y-l*.3,o+.006],[s*(a-.03),y-l*.65,o-.002],[s*(a+.08),y-l,o+.008]],.0052,1.08,.0035,7);
  for(let i=0;i<6;i++){const a=2.4+i*.3;lock([[a,1.628,.006],[a+.06,1.6,.014],[a-.05,1.575-.014*rnd(),.012]],.006,tone(),.004,4)}
 },
 // A grey thatch he only remembers when it falls into his eyes.
 fenwick(o){
  const {c,p,g,base,rnd,lock}=o,tint=()=>rnd()<.25?.58+.2*rnd():.85+.33*rnd();
  whorl(c,g,base);
  for(let r=0;r<2;r++)for(let i=0;i<18;i++){const a=mix(1.12,tau-1.12,(i+.5*r)/17.5),k=a>PI?a-tau:a,y=1.775-.045*r+.01*rnd(),d=.28*(rnd()-.35),e=max(abs(k)<1.7?1.69:1.6,y-.075);
   lock([[k,y,.008],[k+d*.5,y-.018,.026+.008*rnd()],[k+d,mix(y,e,.6),.03+.01*rnd()],[k+d*1.5,e,.02+.012*rnd()],[k+d*1.1,e-.012,.008+.02*rnd()]],.017,tint(),.008,5)}
  for(let i=0;i<17;i++){const a=mix(-1.15,1.15,i/16),q=.022+.016*rnd(),d=.4*(rnd()-.2);
   lock([[a,1.752-.02*max(0,abs(a)-.6)+.006*rnd(),.001],[a*1.02+d*.4,1.775,q],[a*1.1+d,1.797,q+.008],[a*1.5+d*1.4,1.804,q+.006],[a*2.2+d,1.795,q+.01*rnd()]],.0158,tint()*1.05,.009,6)}
  for(let i=0;i<10;i++){const a=rnd()*tau,l=.03+.02*rnd();lock([[a,1.792,.008],[a+.25,1.806,l],[a+.6,1.802,l+.012],[a+.95,1.79,l+.004]],.014,tint()*1.05,.007,5)}
  // Three locks over the brow.
  for(const [a,e] of [[-.3,.35],[.02,.45],[.42,.4]])lock([[a,1.768,.008],[a+e*.35,1.768,.021],[a+e*.85,1.752,.02],[a+e*1.25,1.735,.014],[a+e*1.4,1.722,.016]],.0062,tint()*1.1,.004,8);
  for(const s of [-1,1])for(let i=0;i<5;i++)lock([[s*(1.24-.03*i),1.7-.012*i,.004],[s*(1.2-.05*i),1.675-.012*i,.011],[s*(1.14-.05*i),1.655-.012*i,.004]],.0095,tint(),.005,4);
  beard(o,p.beard,.026,.0104,3);moustache(o,p.beard,.03,.007);
 },
 zealot_a(o){
  const {rnd,tint,lock}=o;for(let i=0;i<10;i++){const a=mix(-1.05,1.05,i/9);lock([[a,1.765,.006],[a+.08,1.742,.016],[a+.16*(rnd()-.2),1.716-.012*abs(a)-.01*rnd(),.011],[a+.05,1.702-.02*abs(a),.004]],.0095,tint(),.005,6)}
  for(const s of [-1,1])for(let i=0;i<5;i++)lock([[s*(1.0+.08*i),1.735,.008],[s*(1.04+.08*i),1.69,.014],[s*(.99+.08*i),1.645-.012*i,.008]],.0095,tint(),.005,5);
 },
 zealot_b(o){
  const {rnd,tint,lock}=o;
  // Pale hair, parted in the middle, cut straight at the jaw.
  whorl(o.c,o.g,o.base);
  for(const s of [-1,1])for(let r=0;r<2;r++)for(let i=0;i<17;i++){const h=i/16,a=mix(.72,3.0,h),e=1.592-.012*rnd()-.006*r,v=.004*r;
   lock([[s*(.03+.5*h),mix(1.772,1.806,ramp(0,.35,h)),.005],[s*mix(.42,2.2,h),mix(1.772,1.8,h),.02-v],[s*mix(.84,2.8,h),mix(1.735,1.76,h),.026-v],[s*mix(1.04,2.95,h),1.68,.026-v],[s*mix(1.08,3.0,h),1.63,.025-v],[s*mix(1.02,3.02,h),e,.016-v]],.0132,tint()*(r?.86:1.05),.007,9)}
 },
 // Wet hair, every strand with a drop at its end.
 nate({c,rnd,tint,lock}){
  for(let r=0;r<2;r++)for(let i=0;i<24;i++){const a=mix(.9,tau-.9,(i+.5*r)/23.5),k=a>PI?a-tau:a,l=.1+.09*rnd()**1.5+(abs(k)>1.8?.05:0),d=.22*(rnd()-.5),y=1.79-.03*r;
   lock([[k*.96,y,.006],[k+d*.3,y-l*.3,.019],[k+d,y-l*.65,.017+.006*rnd()],[k+d*1.4,y-l*.92,.012],[k+d*1.1,y-l,.015]],.0105,tint(),.006,8)}
  // Parted by the water: long locks beside the eyes, one across the brow.
  for(const [a,e,l] of [[-.5,-.72,.1],[-.35,-.6,.075],[-.62,-.85,.13],[.25,.52,.06],[.4,.7,.095],[.55,.85,.125],[.1,.36,.045],[-.2,-.42,.05],[.02,-.16,.062]])lock([[a*.7,1.79,.006],[mix(a,e,.35),1.772,.022],[mix(a,e,.75),1.772-l*.5,.019],[e,1.772-l*.9,.01],[e+.03,1.772-l,.011]],.0088,tint()*1.1,.005,9);
  for(let i=0;i<10;i++){const a=rnd()*tau;lock([[a,1.795,.006],[a+.2,1.806,.022],[a+.5,1.797,.026]],.015,tint(),.007,5)}
 }
};
export const harbourWigs=id=>under[id]||northWigs[id]||bellWigs[id]||ballWigs[id]||kontorWigs[id]||brigidWigs[id]||starWigs[id]||sideWigs[id]||bountyWigs[id];
