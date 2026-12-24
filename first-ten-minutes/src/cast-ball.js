// The people of case 6: the ball at the Ashcombes', the studio and the cabinet of
// mirrors. Clothes, hats, hair and what they carry, after the original portraits.
import {PI,sin,cos,tau,abs,max,min,exp,shade,brass,gilt,bronze,iron,pewter,cloth,leather,tweed,bulb,mix,ramp,vec} from './cast-mesh.js';
import {strap,harness,button,strip,over,wrist,place,count,soil,grain,sleeve,shawl,belt,muffler,epaulettes} from './cast-outfit.js';
import {strand,whorl,plait} from './cast-heads.js';
import {ruffle,shirtcollar,bibapron,harbourWigs} from './cast-harbour.js';
import {neckcloth,nest} from './cast-north.js';
import {cape} from './cast-bells.js';

const nut=leather(0x5c361f),umber=leather(0x3a2519),ink=cloth(0x17161b),ash=leather(0x7a5130);
const arms=(c,p,b,hands=[])=>{for(const l of b.sides){sleeve(c,p,b,l);if(hands.includes(l.s))wrist(c,p,l)}};
// A pan for flash powder on its handle. It has a joint of its own, see `hold` in cast.js.
function flashpan(c,b){
 c.bind(b.pan);const x=.232,z=.015,tin=shade(0x8b9196,1,.35,.6,1);
 c.pipe([[x,.92,z,.0115],[x,.76,z,.0115],[x,.745,z,.007],[x,.68,z,.006]],.011,j=>j<2?umber:brass,8);
 c.block(x,.672,z,.2,.012,.062,tin);for(const s of [-1,1]){c.block(x,.66,z+s*.031,.2,.026,.004,tin);c.block(x+s*.1,.66,z,.004,.026,.062,tin)}
 c.block(x,.662,z,.186,.012,.052,shade(0xd9d6cc,1,.95));
}

// ---- Lucan Mews ---------------------------------------------------------------------
function mews(c,p,b,g){
 arms(c,p,b);const dark=cloth(p.scarf),blue=cloth(0x47565c);
 // Garters hold the shirt sleeves up above the elbow.
 for(const l of b.sides){const x=l.s*.232;c.bind(l.arm);c.body([[1.243,.066,.07,0,x,.7],[1.247,.069,.0735,0,x],[1.263,.0695,.074,0,x],[1.267,.066,.07,0,x,.7]],umber,14)}
 // The only thing about him that is his own: big brass buttons.
 c.bind(b.chest);for(const s of [-1,1])for(let j=0;j<3;j++)button(c,g,s*(.92-.02*j),1.2+j*.062,.0125,gilt,.009);
 const hem=count(c);bibapron(c,p,b,g,blue,{medical:false});
 // Below the knees the apron belongs to the shins, so it falls when he sits.
 const [R,L]=b.sides;for(let i=hem;i<count(c);i++){const y=c.pos[i*3+1],k=1-ramp(.46,.6,y);if(k<=0||c.skin[i*4+1]!==L.thigh.index)continue;const [,l,,r]=[0,c.weights[i*4+1],0,c.weights[i*4+2]];c.skin.splice(i*4,4,L.thigh.index,R.thigh.index,L.knee.index,R.knee.index);const w=l/(l+r);c.weights.splice(i*4,4,(1-k)*w,(1-k)*(1-w),k*w,k*(1-w))}
 // Silver, bromine and developer: what his hands touched, the apron kept.
 for(const [t,k,q] of [[0x7a5236,3.1,.72],[0x1e2226,4.2,.76],[0x9aa4a6,5.3,.86]])soil(c,0,(x,y,z)=>[z>.13&&abs(x)<.2&&y<1.34&&y>.45?.75*ramp(q,q+.1,grain(x*k+q,y*k,z)):0,cloth(t)]);
 c.bind(b.chest);strap(c,g,[[0,1.487,.012],[0,1.44,.018],[.02,1.36,.03]],dark,.0105,.0035,8);const q=g.at(0,1.496,.014);c.body([[1.481,.0105,.009],[1.492,.0145,.0115],[1.514,.018,.013],[1.52,.012,.009]].map(([y,r,d])=>[y,r,d,q[2],0]),shade(dark,1.15),9);
 // One leg of the tripod, pulled out of its socket.
 c.bind(b.hold);const x=-.232,z=.015;
 for(const s of [-1,1])c.pipe([[x+s*.0115,1.0,z,.0085],[x+s*.0115,.7,z,.0085],[x+s*.009,.42,z,.0075]],.008,ash,5);
 c.body([[.2,.001,.001],[.23,.007,.007],[.27,.0095,.0095],[.275,.0135,.0135],[.45,.0145,.0145],[.462,.022,.017],[.48,.022,.017]].map(r=>[...r,z,x]),j=>j<2?iron:j>3?brass:ash,8);
 for(const y of [.72,.99])c.band(x,y,z,.0225,.0135,.026,brass,8);c.pipe([[x-.03,.72,z],[x+.03,.72,z]],.005,brass,6);c.ball(x,1.02,z,.021,.02,.014,bronze,8,5);
 flashpan(c,b);
}
// ---- Lady Cordelia Ashcombe ------------------------------------------------------------
function ashcombe(c,p,b,g){
 arms(c,p,b,[-1,1]);const lace=cloth(0xd9d8cc),silk=shade(p.coat,1,.5,.08,2),deep=shade(silk,.62);
 // Sleeves like lanterns, gathered at shoulder and elbow.
 for(const l of b.sides){const x=l.s*.232;c.bind(l.arm);
  c.grid(8,26,(j,i,u)=>{const a=u*tau,t=j/8,y=mix(1.235,1.492,t),r=.052+.05*sin(PI*min(1,t*.96+.02))**.7-(j===8?.03:0),w=sin(a*11+t*2)*.0045*sin(PI*t);return [x+l.s*.004*t+(r+w)*sin(a)*.96,y+.012*sin(PI*t),(r*1.08+w)*cos(a),1+w*34-(j===0?.25:0),b.chest.index,j>4?[.2,.45,.7,.9][j-5]:0]},silk,true,false);
  c.band(x,1.236,0,.0555,.0585,.014,deep,14);
  c.bind(l.elbow);for(const back of [false,true])c.grid(2,back?12:24,(j,i,u)=>{const a=u*tau,w=back?0:.003*j*sin(a*9),r=[.036,.043,.052][j]+w;return [x+r*sin(a),[.886,.87,.846][j]-(back?-.001:0),.003+r*cos(a),(back?.5:[.7,1,1.05][j])+w*50]},lace,true,!back)}
 // Bodice: a boned front with cords and little pearls.
 c.bind(b.chest);
 for(const s of [-1,1]){strap(c,g,[[s*.1,1.0,.004],[s*.24,1.2,.004],[s*.5,1.42,.006]],deep,.004,.0035,12);strap(c,g,[[s*.42,1.0,.003],[s*.56,1.2,.003],[s*.9,1.42,.004]],deep,.003,.003,10)}
 for(let k=0;k<8;k++){const q=g.at(0,1.06+k*.04,.007);c.ball(...q,.0055,.0055,.004,shade(0xe8e2d2,1.05,.25,.1),7,4)}
 // Lace: a high collar and a yoke that spreads over the chest.
 ruffle(c,b,lace,3,1.516);c.bind(b.chest);
 c.grid(5,44,(j,i,u)=>{const a=u*tau,t=j/5,w=sin(a*15)*.5+.5,y=mix(1.5,1.4+.02*abs(sin(a)),t),q=g.at(a,y,.007+.007*t+.002*w*t);if(y>1.47)q[1]-=.012*max(0,cos(a));q.push((.72+.3*t)*(1-.22*w*(j%2)));return q},lace,true,true);
 for(let k=0;k<22;k++){const a=k*tau/22,q=g.at(a,1.396+.02*abs(sin(a)),.016);c.ball(...q,.0085,.0085,.003,lace,6,3)}
 {const Z=g.at(0,1.47,.026)[2];c.ball(0,1.474,Z,.013,.015,.006,brass,10,5);c.ball(0,1.474,Z+.004,.009,.011,.004,shade(0x3c4f8a,1.4,.15,.3),9,4)}
 c.bind(b.waist);c.grid(2,28,(j,i,u)=>{const q=g.at(u*tau,[1.028,1.052,1.076][j]-.02*max(0,cos(u*tau))**4*(2-j),[.012,.016,.012][j]);q.push([.7,1,.8][j]);return q},deep);
 // The fan: black silk on dark sticks.
 c.bind(b.sides[0].hand);const x=-.232,y0=.815,z=.03,span=1.18,R=(a,r,o=0)=>[x+r*sin(a),y0-r*cos(a),z+o],black=shade(0x1a1c25,1,.55,.05,2),n=22;
 for(const back of [false,true])c.grid(4,n,(j,i,u)=>{const a=mix(-span,span,u),r=[.075,.12,.165,.2,.212][j]+(j===4?.006*abs(sin(i*PI/2)):0);return [...R(a,r,(i%2?.0045:-.0045)*(j?1:.4)+(back?-.0012:0)),(i%2?1.35:.75)*(j===4?1.4:1)]},(j)=>j===2||j===4?shade(black,1.9):black,false,back);
 for(let k=0;k<=8;k++){const a=mix(-span,span,k/8);c.pipe([[...R(a,.0),.004],[...R(a,.14,.004),.003],[...R(a,.205,.004),.0016]],.003,shade(0x2b1d1c,1,.35,.1),4)}
 for(let k=0;k<9;k++){const a=mix(-span*.86,span*.86,k/8);c.ball(...R(a,.158,.007),.0042,.0042,.0015,pewter,5,3)}
 c.ball(...R(0,0,.004),.007,.007,.007,gilt,7,4);
}
// ---- Ada Whitlock ---------------------------------------------------------------------------
function fotografin(c,p,b,g){
 arms(c,p,b,[-1,1]);const white=cloth(0xd9ceb2);
 c.bind(b.chest);for(let k=0;k<4;k++)c.ball(...g.at(0,1.235+k*.045,.012),.0052,.0052,.003,gilt,6,3);
 for(const s of [-1,1]){strand(c,[vec(0,1.49,g.at(0,1.485,.02)[2]),vec(s*.02,1.499,.105),vec(s*.036,1.488,.1),vec(s*.018,1.478,.106)],.0095,.005,ink,6,()=>vec(0,.2,1));strip(c,[[0,1.486],[s*.012,1.445],[s*.017,1.4]].map(([x,y])=>vec(x,y,g.at(0,y,.022)[2])),.0085,ink)}c.ball(0,1.488,g.at(0,1.485,.024)[2],.008,.0075,.006,ink,7,4);
 // Straps over both shoulders carry the camera on her chest.
 for(const s of [-1,1]){harness(c,g,s,[.06,1.19],.1,[.03,1.055],nut,.0125,.021);c.block(s*.079,1.36,g.at(s*.5,1.36,.026)[2],.03,.018,.005,brass)}
 // The jacket ends in a short skirt of its own over the gown.
 c.bind(b.waist);for(const back of [false,true])c.grid(3,34,(j,i,u)=>{const e=.03+.055*j,a=e+u*(tau-2*e),y=[1.085,1.045,.975,.925][j],q=g.at(a,y,[.008,.017,.024,.031][j]+.003*sin(a*9)*j/3-(back?.003:0));q[1]-=.02*(j/3)*(1+cos(a))*.5;q.push(back?.5:[.75,1,1,1.1][j]);return q},j=>j>1?p.edge:p.outer,false,back);c.bind(b.chest);
 const Y=1.15,Z=g.at(0,Y,.0)[2]+.052,box=leather(0x33231d),n=count(c);
 c.block(0,0,0,.142,.104,.066,box);for(const x of [-1,1])for(const y of [-1,1])c.block(x*.064,y*.045,.0325,.017,.017,.004,brass);
 for(let k=0;k<4;k++)c.body([[-.031+.0015*k,.001,.001],[-.03+.0015*k,.03,.03]].map(([y,r,d])=>[y,r,d]),umber,4,null,false);
 for(let k=0;k<4;k++){const w=.076-.006*k;c.block(0,0,.038+.009*k,w,w,.006,k%2?umber:shade(umber,.55))}
 c.block(0,0,.074,.058,.058,.006,ash);c.pipe([[0,0,.074,.0215],[0,0,.095,.0215]],.02,brass,14);c.pipe([[0,0,.09,.0235],[0,0,.0965,.0235]],.02,gilt,14);
 c.pipe([[0,0,.0962,.016],[0,0,.0975,.016]],.016,shade(0x121c26,1,.08,.4),14);c.ball(-.005,.006,.0985,.0035,.0035,.001,bulb(0xbfd6df,.9),6,3);
 c.block(0,.061,-.004,.036,.018,.03,brass);c.pipe([[.05,.052,0],[.05,.064,0]],.0085,brass,8);c.pipe([[-.05,.052,0],[-.05,.061,0]],.006,pewter,8);
 place(c,n,[0,Y,Z],[.06,0,0]);
 // Yellow thumb of old developer on the skirt, a cloth in the belt.
 c.bind(b.waist);const q=g.at(-.62,.985,.036);strip(c,[[q[0],q[1]+.05,q[2]],[q[0]-.012,q[1]-.05,q[2]+.035],[q[0]-.006,q[1]-.15,q[2]+.05]].map(v=>vec(...v)),.032,white,t=>.75+.3*sin(t*8));
 flashpan(c,b);
}
// ---- Owen Pike -------------------------------------------------------------------------------
function student(c,p,b,g){
 arms(c,p,b,[-1,1]);muffler(c,p,b,g);c.bind(b.chest);
 // Satchel on a broad strap, a rolled paper and a folding rule stick out of it.
 strap(c,g,[[1.3,1.49,.03],[.6,1.38,.032],[-.3,1.18,.02],[-1.25,1.02,.02]],nut,.0165,.0035,18);strap(c,g,[[1.3,1.49,.03],[2.3,1.4,.02],[3.4,1.2,.018],[4.9,1.03,.02]],nut,.0165,.0035,16);
 {const q=g.at(.42,1.345,.042);c.block(...q,.044,.036,.005,brass)}
 c.bind(b.pack);const n=count(c),hide=leather(0x6d4326);
 c.block(0,0,0,.2,.15,.075,hide);c.grid(4,8,(j,i,u)=>[mix(-.105,.105,u),[.079,.082,.03,-.03,-.045][j]+(j===4?.02*(1-abs(2*u-1)):0),[-.04,.03,.043,.045,.046][j],[.7,1.1,1,.95,.8][j]],shade(hide,.86),false,false);
 for(const s of [-1,1]){c.block(s*.055,-.012,.048,.016,.09,.004,umber);c.block(s*.055,-.03,.051,.022,.018,.004,brass)}
 c.pipe([[-.05,.05,.0,.016],[-.075,.17,.0,.016]],.016,cloth(0xd8c9a0),9);c.pipe([[.045,.05,0,.009],[.06,.15,0,.009]],.009,brass,7);
 place(c,n,[-.205,.94,.02],[0,-PI/2+.25,.06]);
 // Inkstains: what a coroner's clerk is made of.
 c.bind(b.chest);for(const [a,t] of [[.72,brass],[.8,umber]]){const q=g.at(a,1.27,.02),e=g.at(a+.02,1.345,.028);c.pipe([q,e],.0042,t,6)}
}
// ---- Abel Crouch, cabman ------------------------------------------------------------------------
function kutscher(c,p,b,g){
 arms(c,p,b,[-1]);c.bind(b.chest);
 strap(c,g,[[-.1,1.49,.006],[-.15,1.2,.006],[-.1,1.0,.006]],shade(p.outer,.65),.001,.0035,12);
 for(let j=0;j<4;j++)for(const s of [-1,1])button(c,g,s*.3,1.08+j*.075,.0125,brass,.008);
 // Two capes, one over the other, and a collar against the wind.
 cape(c,p,b,tweed(p.mantle),{low:4.9});cape(c,p,b,shade(tweed(p.mantle),1.18),{low:3.1,lift:.014,lined:false});c.bind(b.chest);
 const col=(j,u)=>{const a=.42+u*(tau-.84),e=ramp(0,.1,min(u,1-u)),r=[.076,.094,.112,.128,.122][j],y=[1.492,1.525,1.566,1.6,1.585][j];return [r*1.06*sin(a),mix(1.505,y,.4+.6*e)-.018*max(0,cos(a)),r*cos(a)-.012,[.6,.9,1.05,1.15,.8][j]]},wool=tweed(p.mantle);
 c.grid(4,26,(j,i,u)=>col(j,u),wool,false,true);c.grid(3,20,(j,i,u)=>{const q=col(j,u);q[0]*=.96;q[2]*=.96;q[3]*=.5;return q},wool,false,false);c.pipe(Array.from({length:27},(_,i)=>col(3,i/26).slice(0,3)),.0045,shade(wool,.7),4,false);
 neckcloth(c,p,b,g,tweed(p.scarf),{turns:3,r:.063,thick:.0155,ends:.17});belt(c,p,b,g);
 // The whip: a stock of holly bound with leather, the thong wound back along it.
 c.bind(b.sides[0].hand);const x=-.232,z=.015,holly=leather(0x5a3a24);
 c.pipe([[x,.93,z,.0125],[x,.75,z,.0115],[x,.45,z,.0075],[x+.004,.1,z+.004,.0045],[x+.012,-.16,z+.02,.003]],.01,j=>j<1?umber:holly,7);
 c.ball(x,.94,z,.0155,.017,.0155,brass,8,5);for(const y of [.77,.72,.5,.3])c.band(x,y,z,.0132-.008*(.77-y),.0132-.008*(.77-y),.009,brass,7);
 c.pipe(Array.from({length:30},(_,i)=>{const t=i/29,y=mix(-.16,.42,t),a=t*26,r=.0075+.006*t;return [x+.012*(1-t)**3+r*sin(a),y,z+.02*(1-t)**3+r*cos(a),.0032]}),.003,umber,4,false);
 c.pipe([[x+.012,-.16,z+.02],[x+.05,-.06,z+.06],[x+.06,.12,z+.07],[x+.02,.3,z+.03]].map((q,i)=>[...q,.0034-.0004*i]),.003,umber,4,false);
}
function bowler(c,p,b){
 c.bind(b.head);const felt=shade(p.hat,1,.68,0,3),tip=(x,y,z)=>[x,y-.09*(z+.01)+.004,z-.004];
 const R=[[1.735,.1],[1.76,.1015],[1.79,.1015],[1.82,.096],[1.845,.082],[1.862,.058],[1.871,.028],[1.873,.001]];
 c.grid(7,26,(j,i,u)=>{const a=u*tau,[y,r]=R[j];return [...tip(r*sin(a),y,r*1.14*cos(a)),1]},felt);
 const rim=(j,a,o=0)=>{const t=j/4,r=mix(.097,.145,t);return tip(r*sin(a),1.737-.012*t+.034*t*t*(.35+.65*sin(a)**2)+o,r*1.13*cos(a))};
 for(const o of [0,1])c.grid(4,o?20:30,(j,i,u)=>[...rim(j,u*tau,o?-.004:0),o?.5:1],o?shade(felt,.6):felt,true,!o);
 c.pipe(Array.from({length:31},(_,i)=>rim(4,i/30*tau)),.0055,shade(felt,.7),5,false);
 c.grid(2,24,(j,i,u)=>{const a=u*tau,r=[.1025,.104,.1035][j];return [...tip(r*sin(a),[1.74,1.755,1.771][j],r*1.14*cos(a)),[.7,1,.9][j]]},cloth(0x55372a));
}
// ---- Madame Orsolya -----------------------------------------------------------------------------
function wahrsagerin(c,p,b,g){
 arms(c,p,b,[-1,1]);const lies=shawl(c,p,b,g);c.bind(b.chest);
 // Coins on the shawl, in two rows that follow its edge.
 const coin=(q,n,r=.0125)=>{c.ball(q[0]+n[0]*.004,q[1],q[2]+n[1]*.004,r*(1-.6*abs(n[0])),r,r*(1-.6*abs(n[1]))*.45+.0025,gilt,8,4)};
 for(const [row,m,far] of [[7.1,11,1.15],[4.5,8,1]])for(const s of [-1,1])for(let k=0;k<m;k++){
  const a=s*mix(.1,far,(k+.5)/m),q=lies(row,a,.004+(s>0?.004:.009)*(abs(a)<.5?1:0)),from=c.pos.length/3;coin(q,[sin(a),cos(a)]);
  for(let i=from;i<c.pos.length/3;i++){c.skin[i*4+1]=q[4];c.weights[i*4]=1-q[5];c.weights[i*4+1]=q[5]}}
 // Chains at the throat.
 for(const [r,y,d,n] of [[.062,1.5,.03,17],[.074,1.49,.055,21]])for(let k=0;k<n;k++){const a=(k/(n-1)-.5)*4.4,f=max(0,cos(a));c.ball(r*sin(a),y-d*f,mix(r*cos(a),g.at(0,y-d,.03)[2],f**2),.0052,.0052,.0045,k%3?gilt:brass,6,4)}
 coin(g.at(0,1.42,.036),[0,1],.015);
 // Card in the belt, rings.
 c.bind(b.waist);c.grid(2,28,(j,i,u)=>{const q=g.at(u*tau,[.99,1.03,1.065][j],[.02,.024,.018][j]+.014*max(0,-cos(u*tau)));q.push([.7,1,.8][j]*(1+.12*sin(u*tau*9)));return q},cloth(0x6b2f36));
 for(let k=0;k<12;k++){const a=-1.4+k*.255,q=g.at(a,.98-.008*sin(k*2),.028-.011*abs(sin(a)));coin(q,[sin(a),cos(a)],.0095)}
 for(const l of b.sides){c.bind(l.elbow);for(const y of [.868,.88])c.band(l.s*.232,y,.004,.0262,.0285,.0055,y>.87?gilt:brass,10)}
}
// Scarf over hair and nape, gold along the brow, one eye that sees nothing here.
function headscarf(c,p,b,f,g){
 c.bind(b.head);const tone=cloth(p.hat),edge=a=>{const k=abs(a);return k<1.5?mix(1.762,1.7,ramp(.3,1.5,k)):mix(1.7,1.6,ramp(1.5,2.4,k))};
 const at=(a,j,o=0)=>{const y=mix(edge(a),1.808,(j/9)**.85),fold=sin(a*7+j*.8)*.0028+sin(a*12-j*.5)*.0018,q=g.at(a,min(y,1.8065),.024+o+fold*(j<9?1:0)-(j===0?.006:0));q[1]+=.02*ramp(3,9,j);q[2]-=.014*max(0,-cos(a))*sin(PI*j/9);q.push(j===0?.55:.92+fold*50);return q};
 c.grid(9,34,(j,i,u)=>at(u*tau-PI,j),tone);
 for(let k=0;k<15;k++){const a=(k/14-.5)*4.2,q=at(a,1.5,.006);c.ball(q[0],q[1],q[2],.0052+.006*abs(cos(a)),.0115,.0052+.006*abs(sin(a)),gilt,8,4);c.ball(q[0]*1.012,q[1],q[2]*1.03,.003,.0055,.003,brass,6,3)}
 c.pipe(Array.from({length:25},(_,i)=>at((i/24-.5)*4.9,.5,.004).slice(0,3)),.0026,brass,4,false);
 // The ends of the scarf fall down behind.
 for(const [dx,l] of [[-.03,.2],[.035,.16]])strand(c,[vec(dx*.4,1.63,-.112),vec(dx,1.57,-.135),vec(dx*1.5,1.63-l,-.14)],.034,.006,shade(tone,.9),6,()=>vec(0,.1,-1),t=>.45+.75*t);
 for(const s of [-1,1]){const X=g.wide(1.65)*s+s*.004;for(let k=0;k<3;k++)c.ball(X,1.634-.017*k,.004,.0058+.0012*k,.0075,.003,gilt,7,4)}
 // Milk over the left iris.
 c.bind(b.eyes);const EX=.0315*f.w;c.ball(EX,1.6815,g.front(EX,1.6815)+.0033,.0078,.0066,.0014,shade(0xb9cfd2,1.05,.15,0,0,.12),10,4);
}
// ---- The officer on the plate ------------------------------------------------------------------------
function offizier(c,p,b,g){
 arms(c,p,b);c.bind(b.chest);
 strap(c,g,[[-.1,1.5,.006],[-.15,1.2,.006],[-.1,1.0,.006]],shade(p.outer,.65),.001,.0035,12);
 for(let j=0;j<5;j++)for(const s of [-1,1])button(c,g,s*(.32+.03*j),1.09+j*.07,.0105,brass,.007);
 for(let j=0;j<4;j++)c.pipe(Array.from({length:9},(_,i)=>g.at(mix(-.34,.34,i/8),1.125+j*.07-.008*sin(PI*i/8),.012)),.004,gilt,4,false);
 c.grid(4,24,(j,i,u)=>{const a=.06+u*(tau-.12),r=[.07,.0705,.0705,.069,.06][j],y=[1.488,1.51,1.55,1.556,1.54][j];return [r*sin(a),y-.013*max(0,cos(a)),r*cos(a)-.003,[.7,1,1.05,1.1,.5][j]]},p.edge,false,true);
 // Boards with a heavy fringe: from far away they are what makes him an officer.
 epaulettes(c,p,b,p.edge);for(const l of b.sides){const s=l.s;c.bind(b.chest);c.ball(s*.226,1.476,.004,.036,.014,.05,gilt,12,5);for(let k=0;k<16;k++){const a=k*tau/16,X=s*.228+.036*sin(a),Z=.004+.05*cos(a);if(s*sin(a)<-.5)continue;c.pipe([[X,1.476,Z,.005],[X+s*.006*abs(sin(a)),1.45,Z*1.06,.0052],[X+s*.009*abs(sin(a)),1.428,Z*1.08,.004]],.005,brass,4,false)}}
 belt(c,p,b,g);c.bind(b.chest);strap(c,g,[[-1.2,1.49,.012],[-.4,1.32,.013],[.5,1.12,.013],[1.2,1.03,.014]],umber,.013,.0035,16);strap(c,g,[[-1.2,1.49,.012],[-2.4,1.36,.012],[-3.8,1.16,.013],[-5.1,1.03,.014]],umber,.013,.0035,16);
 for(let j=0;j<3;j++)c.ball(...g.at(.62+.13*j,1.33,.018),.0125,.0145,.004,j%2?gilt:pewter,8,4);
 // Scabbard at the left hip.
 c.bind(b.tails[1]);c.pipe([[.2,1.0,.03,.014],[.235,.8,-.03,.0145],[.25,.56,-.12,.013],[.25,.36,-.21,.0115]],.013,iron,8);for(const q of [[.215,.92,.008],[.243,.68,-.075]])c.ball(...q,.0175,.012,.0175,brass,8,4);
}
export function sabre(c,p,b){
 const x=-.232,z=.015,steel=shade(0xaeb6bb,1,.22,.95,1);c.bind(b.cane);
 const at=t=>[mix(.775,.03,t),.0165*(1-.45*t**2)*(t>.96?.4:1),.0042*(1-.4*t),z+.06*t*t];
 c.body(Array.from({length:9},(_,i)=>{const [y,d,w,Z]=at(1-i/8);return [y,w,d,Z,x]}),steel,6);
 c.body([[.775,.013,.02],[.785,.012,.014],[.85,.0125,.015],[.9,.0115,.0135],[.915,.016,.019],[.93,.01,.012]].map(r=>[...r,z,x]),j=>j<1||j>3?brass:umber,8);for(let k=0;k<5;k++)c.band(x,.8+k*.02,z,.0132,.0157,.0028,gilt,7);
 c.pipe([[x,.782,z-.035,.007],[x,.78,z+.03,.007],[x,.79,z+.062,.0065],[x,.83,z+.072,.006],[x,.88,z+.055,.0055],[x,.915,z+.016,.006]],.006,brass,6);
}
export function peakedcap(c,p,b,{band=0x5a2430}={}){
 c.bind(b.head);const wool=cloth(p.hat),tip=(x,y,z)=>[x,y-.1*(z+.01)+.004,z-.004];
 const R=[[1.722,.098],[1.725,.1],[1.765,.1005],[1.768,.106],[1.79,.127],[1.806,.133],[1.816,.126],[1.822,.07],[1.824,.001]];
 c.grid(8,28,(j,i,u)=>{const a=u*tau,[y,r]=R[j],k=ramp(2,5,j);return [...tip(r*sin(a),y+.022*k*max(0,cos(a))*(j<8?1:.5),r*1.1*cos(a)),1]},j=>j<2?cloth(band):wool);
 c.pipe(Array.from({length:29},(_,i)=>{const a=i/28*tau;return tip(.1335*sin(a),1.806+.022*max(0,cos(a)),.147*cos(a))}),.003,gilt,4,false);
 const peak=(j,u,o=0)=>{const t=2*u-1,a=t*1.02,r=.1+.056*j/3*(1-.4*t*t);return [...tip(r*sin(a),1.728-.017*j/3-.012*(j/3)**2+.004*(1-t*t)-o,r*1.12*cos(a))]};
 for(const o of [0,1])c.grid(3,14,(j,i,u)=>[...peak(j,u,o*.004),o?.5:1],shade(0x15151a,1,.2,.1),false,!o);
 c.ball(...tip(0,1.752,.113),.013,.015,.005,gilt,8,4);c.pipe(Array.from({length:11},(_,i)=>{const a=(i/10*2-1)*1.0;return tip(.103*sin(a),1.735,.114*cos(a))}),.0032,gilt,4,false);
}

export const ball={mews,ashcombe,fotografin,student,kutscher,wahrsagerin,offizier};
export function ballwear(c,p,b,f,g){
 if(p.dock==='kutscher')bowler(c,p,b);
 if(p.dock==='wahrsagerin')headscarf(c,p,b,f,g);
 if(p.dock==='offizier')peakedcap(c,p,b);
 if(p.dock==='ashcombe'){
  // Pearls at the ears, a dark comb in the knot.
  c.bind(b.head);for(const s of [-1,1]){const X=g.wide(1.65)*s+s*.004;c.pipe([[X,1.647,-.002],[X,1.636,-.002]],.0012,gilt,4,false);c.ball(X,1.629,-.002,.0062,.0085,.0062,shade(0xe8e2d2,1.05,.22,.1),8,5)}
  const jet=shade(0x17171c,1.1,.2,.15);for(const s of [0])c.pipe(Array.from({length:13},(_,i)=>{const a=(i/12-.5)*2.5;return [.062*sin(a),1.798+.022*cos(a),-.052-.012*cos(a)]}),.006,jet,6);
  for(let k=0;k<9;k++){const a=(k/8-.5)*2.3;c.ball(.062*sin(a),1.81+.024*cos(a),-.052-.014*cos(a),.0062,.0075,.0055,k%2?shade(0x3c4f8a,1.4,.15,.3):jet,7,4)}
 }
}
// Cut short, combed to the side from a parting, or never combed at all.
const short=({c,g,base,rnd,tint,lock},{part=.4,wild=0,long=1}={})=>{
 whorl(c,g,base,16,.014,.014);
 for(let r=0;r<3;r++)for(let i=0;i<15;i++){const a=mix(1.0,tau-1.0,(i+.5*(r%2))/14.5),k=a>PI?a-tau:a,y=1.79-.044*r,e=max(abs(k)<1.72?1.688:1.598,y-.066*long),d=(.12+.3*wild)*(rnd()-.4),q=.014+.004*rnd()+.008*wild*rnd();lock([[k,y,.006],[k+d*.4,mix(y,e,.3),q],[k+d,mix(y,e,.72),q],[k+d*1.3,e,.006+.012*wild*rnd()]],.0185,tint(),.0075,5)}
 // The long top falls over the brow to one side.
 for(let r=0;r<2;r++)for(let i=0;i<14;i++){const h=i/13,z=wild*(rnd()-.5),a0=part+.06*(rnd()-.5),l=mix(.95,1.75,h);lock([[a0,mix(1.77,1.808,h),.006],[a0-.22*l+z*.2,mix(1.782,1.812,h),.026-.005*r],[a0-.55*l+z*.3,mix(1.767,1.806,h),.03-.005*r+.008*wild*rnd()],[a0-.85*l+z*.35,mix(1.742,1.785,h)-.012*long*(1-h),.024-.004*r],[a0-1.05*l+z*.4,mix(1.722,1.75,h)-.014*long*(1-h),.013+.01*wild*rnd()]],.0142+.003*rnd(),tint(),.008,7)}
 for(let i=0;i<9;i++){const h=i/8;lock([[part+.03,mix(1.77,1.808,h),.006],[part+.28,mix(1.775,1.81,h),.02],[mix(.95,1.3,h),mix(1.745,1.785,h),.021],[mix(1.12,1.75,h),mix(1.712,1.745,h),.013]],.0142,tint(),.007,6)}
 for(const s of [-1,1])for(let i=0;i<4;i++)lock([[s*(1.2-.03*i),1.71-.012*i,.004],[s*(1.16-.02*i),1.69-.012*i,.01],[s*(1.13-.03*i),1.672-.01*i,.003]],.0085,tint(),.0045,4);
};
export const ballWigs={
 mews(o){short(o,{part:.42,wild:.25,long:1.05})},
 student(o){short(o,{part:.3,wild:1,long:1.15});nest(o.c,o.base,o.rnd,o.tint,12,.022,.012)},
 ashcombe(o){harbourWigs('miriam')(o);for(const s of [-1,1])for(let i=0;i<3;i++)o.lock([[s*(1.0+.08*i),1.742-.012*i,.01],[s*(1.1+.08*i),1.72-.012*i,.022],[s*(1.02+.08*i),1.7-.012*i,.02],[s*(1.12+.08*i),1.684-.012*i,.012]],.0085,o.tint()*1.05,.006,7)},
 fotografin(o){
  harbourWigs('miriam')(o);const {rnd,tint,lock}=o;
  for(const s of [-1,1])for(let i=0;i<6;i++){const a=.72+.13*i+.05*rnd(),l=.05+.022*i+.03*rnd();lock([[s*(a-.12),1.762-.008*i,.008],[s*a,1.745-l*.25,.024],[s*(a+.09),1.735-l*.6,.016],[s*(a-.02),1.728-l,.022],[s*(a+.1),1.72-l*1.18,.014]],.0068,tint(),.0045,8)}
  for(let i=0;i<9;i++){const a=PI+(i-4)*.27,l=.05+.05*rnd();lock([[a,1.63,.008],[a+.09,1.605,.022],[a-.06,1.61-l*.6,.014],[a+.08,1.6-l,.022]],.0078,tint(),.0045,7)}
 },
 kutscher(o){
  const {rnd,tint,lock}=o;for(let i=0;i<16;i++){const a=mix(1.4,tau-1.4,(i+.5)/16),k=a>PI?a-tau:a,l=.05+.03*rnd()+(abs(k)>1.9?.04:0);lock([[k,1.725,.004],[k+.08*(rnd()-.5),1.725-l*.5,.013],[k+.2*(rnd()-.5),1.725-l,.01]],.0135,tint(),.006,4)}
  // Whiskers that broaden towards the jaw.
  for(const s of [-1,1])for(let i=0;i<13;i++){const t=i/12;lock([[s*(1.3-.22*t),1.71-.075*t,.003],[s*(1.22-.26*t),1.695-.08*t,.014],[s*(1.1-.25*t),1.677-.08*t,.011],[s*(1.03-.22*t),1.662-.078*t,.003]],.0105,tint()*1.05,.006,5)}
 },
 wahrsagerin(o){
  const {c,b,rnd,tint,lock,base}=o;
  for(const s of [-1,1])for(let i=0;i<7;i++){const h=i/6;lock([[s*(.04+.1*h),1.778,.012],[s*(.34+.2*h),1.768-.008*h,.018],[s*(.72+.16*h),1.732-.014*h,.016],[s*(1.0+.1*h),1.69-.02*h,.018]],.0105,tint(),.006,7)}
  // Two thin braids hang from the temples over the shawl.
  const from=count(c);
  for(const s of [-1,1]){plait(c,[[s*.082,1.7,.035],[s*.089,1.64,.045],[s*.088,1.56,.07],[s*.082,1.47,.125],[s*.078,1.37,.16]],.0115,n=>shade(base,.85+.3*(n%3)/2),17);c.ball(s*.078,1.365,.161,.0095,.0085,.0095,gilt,8,4);for(let i=0;i<4;i++)strand(c,[vec(s*.078,1.362,.161),vec(s*(.074+.004*i),1.34,.163+.002*i),vec(s*(.07+.007*i),1.315,.16)],.0055,.004,shade(base,tint()),4)}
  for(let i=from;i<count(c);i++){const w=1-ramp(1.5,1.62,c.pos[i*3+1]);c.skin.splice(i*4,4,b.head.index,b.chest.index,0,0);c.weights.splice(i*4,4,1-w,w,0,0)}
 },
 offizier(o){const {rnd,tint,lock}=o;for(let i=0;i<14;i++){const a=mix(1.4,tau-1.4,(i+.5)/14),k=a>PI?a-tau:a;lock([[k,1.722,.003],[k,1.7,.009],[k+.1*(rnd()-.5),1.672-(abs(k)>1.9?.05:0),.004]],.0135,tint(),.005,4)}}
};
