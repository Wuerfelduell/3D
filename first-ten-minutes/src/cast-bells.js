// The people of case 5: the chapel, the foundry and the lanes round it. Clothes,
// hair and what they carry. Shapes follow the original portraits.
import {PI,sin,cos,tau,abs,max,min,exp,shade,brass,gilt,bronze,iron,pewter,cloth,leather,tweed,bulb,mix,ramp,vec} from './cast-mesh.js';
import {strap,button,strip,over,wrist,place,count,soil,grain,sleeve,hand,flesh,belt,shawl,muffler,basket,star,barefoot} from './cast-outfit.js';
import {strand,whorl} from './cast-heads.js';
import {ruffle,shirtcollar,bibapron,beard,moustache} from './cast-harbour.js';
import {neckcloth,nest} from './cast-north.js';

const nut=leather(0x5c361f),umber=leather(0x3a2519),ink=cloth(0x17161b),teal=k=>shade(0x1fc4b2,.3,.3,0,0,-k);
const arms=(c,p,b,hands=[])=>{for(const l of b.sides){sleeve(c,p,b,l);if(hands.includes(l.s))wrist(c,p,l)}};

// ---- Miriam in the bell -----------------------------------------------------------
// The skirt has turned to bronze. It stands on the floor by itself and swings
// under her, the cracks are lit from inside.
const wall=[[1.05,.118],[1.035,.14],[1.0,.168],[.94,.196],[.86,.214],[.72,.232],[.56,.258],[.4,.3],[.26,.352],[.16,.402],[.09,.446],[.05,.468],[.012,.474],[.004,.462]];
const round=y=>{let i=0;while(i<wall.length-2&&wall[i+1][0]>y)i++;const [a,b]=[wall[i],wall[i+1]];return mix(a[1],b[1],min(1,max(0,(a[0]-y)/(a[0]-b[0]))))};
function miriam_bell(c,p,b,g){
 const lace=cloth(p.scarf),metal=shade(0x6d5a35,1,.42,.75,1),worn=shade(0x4f5a48,1,.6,.5,1),on=(a,y,o=0)=>{const r=round(y)+o;return [r*sin(a),y,r*.98*cos(a)]};
 arms(c,p,b,[-1,1]);
 c.bind(b.bell);
 c.grid(wall.length-1,38,(j,i,u)=>{const [y,r]=wall[j],a=u*tau,f=sin(a*9+y*4)*.0045*ramp(.9,.3,y);return [(r+f)*sin(a),y,(r+f)*.98*cos(a),1+f*26-.12*ramp(.6,.1,y)*abs(sin(a*4.5+y*7))]},(j,i)=>(i*7+j*5)%13<3?worn:metal,true,true);
 c.grid(3,30,(j,i,u)=>{const a=u*tau,[y,r]=[[.004,.462],[.03,.425],[.14,.36],[.4,.26]][j];return [r*sin(a),y,r*.98*cos(a),.5-.12*j]},shade(metal,.5),true,true);
 for(const [y,r] of [[1.0,.009],[.83,.007],[.8,.011],[.3,.008],[.265,.012],[.1,.009],[.03,.014]])c.pipe(Array.from({length:29},(_,i)=>on(i/28*tau,y,.003)),r,y===.03||y===.8?bronze:gilt,4,false);
 // A frieze of letters nobody can read, and lights along the hem.
 for(let k=0;k<22;k++){const a=k*tau/22,h=.022+.012*(k*.618%1);c.pipe([on(a-.02,.55-h,.004),on(a+.012*(k%3-1),.55,.005),on(a+.02,.55+h,.004)],.0042,gilt,3);if(k%2)c.pipe([on(a-.03,.55+.008*(k%5-2),.004),on(a+.03,.55-.006*(k%4-1),.004)],.0036,gilt,3)}
 for(let k=0;k<16;k++){const a=(k+.5)*tau/16,q=(x,y)=>on(a+x,.185+y,.004);c.quad(q(-.055,0),q(0,-.034),q(.055,0),q(0,.034),teal(2.6));c.pipe([q(-.062,0),q(0,-.04),q(.062,0),q(0,.04),q(-.062,0)],.0042,bronze,4,false)}
 for(const [a,y,s,n] of [[.35,.78,1,8],[-.75,.5,-1,7],[2.4,.74,1,8],[-2.2,.62,-1,8],[1.5,.42,1,6]]){
  const P=Array.from({length:n},(_,i)=>[a+s*.055*i+.07*(i%2?1:-1)*(.6+.5*sin(i*3)),y-.062*i]).filter(q=>q[1]>.05);
  c.pipe(P.map(([A,Y],i)=>[...on(A,Y,.001),.0085*(1-.75*i/n)]),.006,teal(3),4);c.pipe(P.map(([A,Y],i)=>[...on(A+.022,Y-.004,-.001),.008*(1-.6*i/n)]),.006,ink,4);
  if(P[3])c.pipe([on(...P[3],.001),on(P[3][0]-s*.1,P[3][1]-.05,.001),on(P[3][0]-s*.13,P[3][1]-.11,.001)].map((q,i)=>[...q,.005*(1-.35*i)]),.005,teal(3),4)}
 // Where cloth becomes metal: a torn sash.
 c.bind(b.waist);const sash=cloth(0x2e2a2c);for(const h of [1.045,1.07])c.pipe(Array.from({length:25},(_,i)=>{const a=i/24*tau;return [...g.at(a,h+.006*sin(a*3+h*40),.016),.017,.85+.25*sin(a*7)]}),.017,sash,5,false);
 for(let k=0;k<13;k++){const a=k*tau/13+.2,l=.1+.09*(k*.618%1);strip(c,[0,1,2].map(i=>{const y=1.04-l*i/2,r=max(round(y)+.012,.15);return vec(r*sin(a+.05*i),y,r*cos(a+.05*i))}),.032,shade(p.outer,.75+.3*(k%2)),t=>1-.75*t)}
 // Lace at the throat, the eye on its brooch, her baton.
 ruffle(c,b,lace,2,1.524);c.bind(b.chest);
 for(let k=0;k<5;k++){const s=(k-2)/2;strip(c,[[s*.012,1.5],[s*.03,1.462],[s*.036,1.42],[s*.024,1.378]].map(([X,y])=>vec(X,y,g.at(0,y,.014+.007*(1-abs(s)))[2])),.0145,shade(lace,.8+.11*(k%2)))}
 const Z=g.at(0,1.474,.033)[2];c.ball(0,1.474,Z,.021,.022,.006,gilt,12,5);c.ball(0,1.474,Z+.004,.0145,.0085,.004,shade(0xcfe0dc,1,.25),9,4);c.ball(0,1.474,Z+.007,.006,.0065,.002,teal(2),7,3);
 c.bind(b.sides[0].hand);const x=-.232,z=.015;c.body([[.795,.0045,.0045],[.806,.0095,.0095],[.85,.0105,.0105],[.885,.0075,.0075],[.893,.002,.002]].map(r=>[...r,z,x]),leather(0x7a4c2e),8);c.pipe([[x,.8,z,.0036],[x,.6,z,.0029],[x,.44,z,.0014]],.003,shade(0xe6d9b8,1,.4),5);
}
// Bronze shows under the skin of one cheek.
function cracked(c,b,f,g){
 c.bind(b.head);const on=(x,y)=>[x,y+g.shift(y),g.front(abs(x),y)+.0012];
 for(const pts of [[[.066,1.7],[.055,1.68],[.058,1.662],[.043,1.65],[.045,1.632],[.032,1.618]],[[.058,1.662],[.068,1.652],[.066,1.636]],[[.043,1.65],[.032,1.652]],[[-.05,1.735],[-.04,1.722],[-.043,1.71]]])c.pipe(pts.map(([x,y],i)=>[...on(x,y),.0021*(1-.6*i/pts.length)]),.002,teal(2.4),4);
}

// ---- The warder of the choir --------------------------------------------------------
// Stole over the robe: brown and gold, with bells sewn on.
export function stole(c,p,b,g){
 c.bind(b.waist);const silk=cloth(0x6e4a2c);
 for(const s of [-1,1]){const at=(j,u)=>{const t=j/8,y=mix(1.2,.46,t),x=s*(.085+.02*t)+(u-.5)*.075;return [x,y,mix(.162,.262,t**.9)+.01-.12*x*x*4+.004*sin(t*9+u*3),1-.25*(abs(u-.5)>.4)+.08*sin(t*14),b.sides[s<0?0:1].thigh.index,.5*ramp(.15,.6,t)]};
  c.grid(8,4,(j,i,u)=>at(j,u),silk,false,true);for(const e of [0,1])c.pipe(Array.from({length:9},(_,j)=>{const q=at(j,e);return [q[0],q[1],q[2],.0036,1,q[4],q[5]]}),.0036,gilt,4,false);
  for(const j of [3,6]){const q=at(j,.5);c.body([[q[1]-.03,.02,.012],[q[1]-.02,.015,.01],[q[1]+.005,.011,.009],[q[1]+.014,.004,.004]].map(r=>[...r,q[2]+.008,q[0]]),brass,8)}}
}
// A hand bell on a long staff. The bell hangs from a hook on its own joint.
export function bellstick(c,p,b){
 const x=-.232,z=.015,wood=leather(0x4c2c1a);c.bind(b.cane);
 c.body([[.2,.0105,.0105],[.5,.0135,.0135],[.76,.0155,.0155],[.98,.0165,.0165],[1.0,.021,.021],[1.02,.014,.014]].map(r=>[...r,z,x]),j=>j>3?brass:wood,9);
 for(const y of [.24,.7,.96])c.band(x,y,z,.0185,.0185,.018,brass,9);for(let k=0;k<4;k++)c.band(x,.79+k*.026,z,.0178,.0178,.006,umber,7);
 c.pipe([[x,.21,z,.0105],[x,.15,z+.004,.01],[x,.1,z+.05,.0095],[x,.082,z+.11,.009],[x,.09,z+.16,.008],[x,.12,z+.175,.007],[x,.135,z+.155,.005]],.009,brass,7);
 c.bind(b.clapper);const X=x,Y=.118,Z=z+.152;
 c.pipe(Array.from({length:11},(_,i)=>{const a=i/10*tau;return [X+.016*sin(a),Y-.02+.018*cos(a),Z]}),.0045,gilt,5,false);
 c.body([[-.2,.094,.094],[-.197,.1,.1],[-.186,.098,.098],[-.165,.078,.078],[-.12,.062,.062],[-.075,.055,.055],[-.052,.044,.044],[-.042,.026,.026],[-.036,.01,.01]].map(([y,r,q])=>[Y+y,r,q,Z,X]),j=>j===1||j===4?gilt:brass,16,null,false);
 c.body([[-.2,.092,.092],[-.16,.07,.07],[-.08,.045,.045]].reverse().map(([y,r,q])=>[Y+y,r,q,Z,X]),shade(bronze,.4),12,null,false);c.ball(X,Y-.195,Z,.02,.022,.02,iron,8,5);c.pipe([[X,Y-.05,Z],[X,Y-.18,Z]],.005,iron,5);
}

// ---- Master Hugh Brannock, bell founder ---------------------------------------------
function brannock(c,p,b,g){
 arms(c,p,b);shirtcollar(c,p,b,cloth(0x9c8862));bibapron(c,p,b,g,leather(0x58351f),{medical:false});
 // Tongs and a chasing hammer through the belt, a rag over the shoulder strap.
 c.bind(b.waist);let q=g.at(-.95,1.0,.05);
 c.pipe([[q[0],q[1]+.1,q[2]],[q[0]-.01,q[1]-.17,q[2]+.012]],.0115,nut,7);c.block(q[0],q[1]+.115,q[2],.04,.042,.1,iron);c.block(q[0],q[1]+.115,q[2]+.056,.032,.034,.02,pewter);
 q=g.at(1.0,1.0,.045);for(const s of [-1,1])c.pipe([[q[0]+s*.008,q[1]+.09,q[2]-s*.012],[q[0],q[1]+.02,q[2]],[q[0]-s*.016,q[1]-.06,q[2]+s*.014],[q[0]-s*.02,q[1]-.26,q[2]+s*.02]],.0062,iron,5);
 c.bind(b.chest);const rag=cloth(0x8d8064);strip(c,[g.at(-2.4,1.38,.04),[-.115,1.515,-.03],[-.12,1.505,.05],g.at(-.62,1.4,.055),g.at(-.66,1.27,.05)].map(v=>vec(...v)),.034,rag,t=>.8+.3*sin(t*9));
 // Soot, and sparks that burned small holes.
 soil(c,0,(x,y,z)=>[.6*ramp(.56,.82,grain(x*1.4,y*1.2,z*1.2)),cloth(0x2a211b)]);
 for(let k=0;k<12;k++){const a=-.75+(k*.618%1)*1.5,v=g.at(a,1.06+(k*.377%1)*.25,.0285);c.ball(...v,.0055,.0045,.001,ink,5,2)}
}
// ---- Oda Vey ---------------------------------------------------------------------------
function oda_vey(c,p,b,g){
 arms(c,p,b,[-1,1]);shawl(c,p,b,g);c.bind(b.chest);
 // A high dark collar closed with jet, no white anywhere but the handkerchief.
 c.grid(4,20,(j,i,u)=>{const a=u*tau,r=[.066,.06,.0555,.0575,.053][j],y=[1.488,1.512,1.54,1.556,1.55][j];return [r*sin(a),y-.017*max(0,cos(a)),r*cos(a)+.002,[.8,1,1.05,1.15,.5][j]]},p.edge,true,true);
 for(let k=0;k<3;k++)c.ball(0,1.5+k*.016,.064-.002*k,.0045,.0045,.003,shade(0x15161c,1,.15,.2),6,3);
 c.bind(b.sides[1].hand);const linen=cloth(0xd9d2bf),x=.232;
 c.grid(4,18,(j,i,u)=>{const a=u*tau,r=[.012,.022,.036,.05,.062][j]*(1+.28*sin(a*5)*j/4),y=.862-.03*j-.018*(j/4)**2*(1+cos(a*2));return [x-.016+r*sin(a),y,.036+r*.8*cos(a),1+.22*sin(a*5)]},linen,true,false);c.grid(3,14,(j,i,u)=>{const a=u*tau,r=[.01,.03,.046][min(j,2)]*(1+.28*sin(a*5)*j/4);return [x-.016+r*sin(a),.862-.034*j,.036+r*.8*cos(a),.6]},linen,true,true);
 c.ball(x-.012,.856,.03,.026,.02,.024,linen,8,5);
}
// ---- The echo of Lilian -------------------------------------------------------------------
function lilian_echo(c,p,b,g){
 arms(c,p,b,[-1,1]);const linen=cloth(p.coat),lace=cloth(0xd6e0dd),band=cloth(0x4e7076);
 // One smock from the throat to the shins, gathered under a round yoke.
 const rows=[[.17,.27,.235],[.182,.271,.236],[.3,.262,.225],[.46,.248,.208],[.62,.232,.19],[.78,.215,.172],[.92,.197,.156],[1.04,.18,.145],[1.13,.17,.142]],m=rows.length+5;
 c.bind(b.waist);c.grid(m,44,(j,i,u)=>{const a=u*tau,s=sin(a),k=cos(a);
  if(j<rows.length){const [y,rx,rz]=rows[j],f=1-j/rows.length,w=(sin(a*13+.25*j)+.6*sin(a*21-j*.35))*.5,q=.018+.06*f;return [rx*(1+q*w)*s,y+.006*w*f,rz*(1+q*1.2*w)*k-.012*f,1+(.16+.14*f)*w-(j===0?.3:0),b.tails[0].index,.95*f*ramp(1.1,1,y)]}
  const t=(j-rows.length+1)/6,y=mix(1.13,1.508,t),w=sin(a*22)*(1-ramp(.45,.75,t)),q=g.at(a,y,.012+.014*(1-t)+.003*w);return [...q,1+.13*w-(j===rows.length+2?.12:0),b.chest.index,ramp(1.0,1.18,y)]},linen,true,false);
 c.pipe(Array.from({length:33},(_,i)=>{const a=i/32*tau,w=(sin(a*13)+.6*sin(a*21))*.5;return [.27*(1+.078*w)*sin(a),.176,.235*(1+.094*w)*cos(a)-.012,.005,1,b.tails[0].index,.95]}),.005,shade(linen,.8),4,false);
 // Round white collar in two lobes, tied with a ribbon.
 c.bind(b.chest);
 for(const s of [-1,1])for(const under of [false,true])c.grid(3,9,(j,i,u)=>{const a=s*(.06+u*(PI-.06)),r=[.052,.06,.09,.112][j]-(under?.002:0),e=sin(PI*min(1,.12+u*1.1))**.4,t=[1.525,1.538,1.522,1.492][j];return [r*1.12*sin(a),t-.024*max(0,cos(a))-(j>1?.012*(j-1)*(1-e):0),(r*(.95+.1*max(0,cos(a))))*cos(a)+.004,(under?.5:1)*[.6,1,1.05,1.12][j]]},lace,false,s>0===!under);
 for(const s of [-1,1]){strand(c,[vec(0,1.484,.112),vec(s*.026,1.498,.119),vec(s*.046,1.486,.113),vec(s*.024,1.474,.116)],.011,.004,band,6,()=>vec(0,.2,1));strip(c,[[0,1.482,.112],[s*.018,1.44,.128],[s*.026,1.39,.137]].map(v=>vec(...v)),.0085,band)}
 c.ball(0,1.484,.114,.0085,.008,.006,band,7,4);
 // The music box. It lies in her left hand, the lid open, a tiny dancer on it.
 c.bind(b.sides[1].hand);const from=count(c),wood=leather(0x5b3a28);
 c.block(0,0,0,.115,.05,.085,wood);for(const y of [-.024,.024])c.block(0,y,0,.12,.006,.09,brass);
 c.block(0,.028,0,.1,.003,.07,shade(0x7fb9b2,1,.3,.3));const n=count(c);c.block(0,.038,0,.115,.012,.085,wood);c.block(0,.0315,0,.1,.002,.07,shade(0xcfe0dc,1,.15,.6));place(c,n,[0,.03,-.05],[-1.25,0,0]);
 c.pipe([[.0,.03,.01],[.0,.045,.01]],.012,gilt,8);c.body([[.046,.017,.017],[.055,.012,.012],[.064,.004,.004],[.076,.0055,.0055],[.08,.002,.002]].map(r=>[...r,.01,0]),teal(1.6),8);c.ball(0,.085,.01,.005,.0055,.005,teal(1.6),6,4);
 c.pipe([[-.058,0,.012],[-.082,0,.012],[-.084,.026,.012]],.0035,brass,5);c.ball(-.09,.027,.012,.008,.006,.006,wood,6,4);
 place(c,from,[.185,.79,.05],[PI/2-.35,.0,PI/2+.05]);
}
// Short cape over both shoulders, open in front. low: how far down it reaches.
export function cape(c,p,b,wool,{low=4.9,lift=0,lined=true}={}){
 const dark=shade(wool,.45);c.bind(b.chest);
 const at=(j,u,o=0)=>{const h=j/8,a=.5-.12*h+u*(tau-1+.24*h),s=abs(sin(a)),w=(sin(a*10+1)+.6*sin(a*16))*.006*ramp(.3,1,h),q=over(p,.6+h*(low+.5*max(0,-cos(a))),a,.012+lift+.012*h+w+o);return [...q,(.94+w*28)*(j===0?.6:1),b.sides[sin(a)<0?0:1].arm.index,.5*ramp(.4,1,h)*s**3]};
 const n=p.spare?26:34;c.grid(p.spare?6:8,n,(j,i,u)=>at(p.spare?j*4/3:j,u),(j)=>j===(p.spare?6:8)?shade(wool,.75):wool,false,true);if(lined)c.grid(4,20,(j,i,u)=>{const q=at(j*2,u,-.01);q[3]*=.6;return q},dark,false,false);
 c.pipe(Array.from({length:n+1},(_,i)=>{const q=at(8,i/n);return [q[0],q[1],q[2],.0048,1,q[4],q[5]]}),.0048,shade(wool,.6),p.spare?3:4,false);
 for(const e of [0,1])c.pipe(Array.from({length:9},(_,j)=>{const q=at(j,e);return [q[0],q[1],q[2],.0048,1,q[4],q[5]]}),.0048,shade(wool,.7),4,false);
}
// ---- Tam Pruett, night watchman -------------------------------------------------------------
function nachtwaechter(c,p,b,g){
 arms(c,p,b,[-1]);const wool=tweed(p.mantle);
 c.bind(b.chest);for(let j=0;j<4;j++)for(const s of [-1,1])button(c,g,s*(.26+.02*j),1.1+j*.065,.0098,brass,.012);
 belt(c,p,b,g);
 cape(c,p,b,wool);
 muffler(c,p,b,g);
 // Brass number plates of the watch, whistle on its chain, rattle in the belt.
 for(const [t,a] of [[2.5,-.8],[3.3,-.78]]){const q=over(p,t,a,.04);const n=count(c);c.block(0,0,0,.062,.026,.006,brass);for(let k=0;k<3;k++)c.block(-.018+k*.018,0,.004,.009,.013,.002,umber);place(c,n,q,[-.35,a*.7,0])}
 c.pipe(Array.from({length:12},(_,i)=>{const t=i/11;return g.at(mix(.12,.62,t),1.26-.07*sin(PI*t),.03)}),.0026,brass,4,false);
 c.bind(b.waist);const q=g.at(-.95,.99,.05);c.pipe([[q[0],q[1]+.07,q[2]],[q[0]-.006,q[1]-.1,q[2]+.008]],.0105,nut,7);c.block(q[0]+.002,q[1]+.09,q[2]+.03,.03,.045,.11,leather(0x6a4428));
}
// ---- Martha Doyle, laundress -------------------------------------------------------------------
function waescherin(c,p,b,g){
 const bare=count(c);arms(c,p,b);const brown=cloth(p.apron),edge=shade(brown,.62),[R,L]=b.sides;
 // Hands and forearms red from lye and cold water.
 soil(c,bare,(x,y,z)=>[.5*(1-ramp(.84,.98,y)),cloth(0xb04a3c)]);
 shirtcollar(c,p,b,cloth(0xdccfae));c.bind(b.chest);
 c.grid(6,7,(j,i,u)=>{const y=mix(1.36,1.508,j/6),q=g.at((2*u-1)*(.03+.36*ramp(0,1,j/6)),y,.0035);q.push(1-.25*(2*u-1)**4);return q},flesh(p,.86),false,false);
 const bib=(j,u)=>{const h=j/5,q=g.at((u-.5)*2*mix(.98,.7,h),mix(1.03,1.345,h),.016+.003*sin(u*11+h*4));q.push(.94+.1*sin(u*11+h*4));return q};
 c.grid(5,11,(j,i,u)=>bib(j,u),brown,false,false);c.pipe([...Array.from({length:6},(_,j)=>bib(j,0)),...Array.from({length:6},(_,i)=>bib(5,(i+1)/6)),...Array.from({length:5},(_,j)=>bib(4-j,1))].map(q=>q.slice(0,3)),.003,edge,4,false);
 for(const s of [-1,1]){strap(c,g,[[s*.62,1.335,.02],[s*.66,1.44,.022],[s*1.15,1.497,.02]],brown,.019,.004,9);strap(c,g,[[s*1.15,1.497,.02],[s*2.2,1.44,.016],[s*2.7,1.25,.013],[s*3.4,1.05,.014]],brown,.019,.004,10);button(c,g,s*.63,1.33,.0085,gilt,.028)}
 c.bind(b.waist);c.grid(2,28,(j,i,u)=>{const q=g.at(u*tau,[.972,1.02,1.055][j],[.02,.023,.016][j]);q.push([.7,1,.8][j]);return q},edge);
 for(const s of [-1,1]){strand(c,[vec(0,1.04,-.125),vec(s*.04,1.065,-.148),vec(s*.075,1.045,-.14),vec(s*.035,1.025,-.138)],.016,.005,edge,6,()=>vec(0,.2,-1));strip(c,[[0,1.04,-.13],[s*.02,.95,-.165],[s*.035,.84,-.19]].map(v=>vec(...v)),.017,edge)}
 // Wet washing, wrung and piled.
 basket(c,b,(x,z)=>{const tones=[0xd9d2bf,0xb9c2c2,0xcfc09c,0xe2dccb,0x9fb0ba];for(let i=0;i<9;i++){const a=i*2.4,r=.07*Math.sqrt(i/9),X=x+r*sin(a),Z=z+r*.74*cos(a),t=cloth(tones[i%5]);strand(c,[vec(X-.06*cos(a),.7,Z+.04*sin(a)),vec(X-.03*cos(a+.6),.752+.02*(1-r/.07),Z+.022),vec(X+.03*cos(a),.757+.012*sin(i*3),Z-.02),vec(X+.065*cos(a+.4),.712,Z-.04*sin(a))],.032,.018,shade(t,.85+.05*(i%4)),7,()=>vec(.1,1,.1),k=>.7+.35*sin(PI*k)+.12*sin(k*22+i))}
  strip(c,[[x+.1,.742,z+.03],[x+.146,.735,z+.045],[x+.162,.66,z+.05],[x+.158,.6,z+.048]].map(v=>vec(...v)),.034,cloth(0xe2dccb),t=>.8+.3*sin(t*7))});
}
// ---- Ben Sotheby, sweep ------------------------------------------------------------------------------
function kaminkehrer(c,p,b,g){
 arms(c,p,b,[-1,1]);muffler(c,p,b,g);belt(c,p,b,g);const black=shade(0x1d1c1e,1,.75,.3);
 // His rods over the right shoulder, two wire stars at their ends.
 c.bind(b.chest);const rod=leather(0x4a3222);
 for(const [x0,x1,X,Y,Z,R] of [[.13,-.13,-.25,1.63,-.17,.125],[.09,-.1,-.17,1.8,-.2,.1]]){
  c.pipe([[x0,.93,-.165],[mix(x0,X,.6),1.36,-.19],[X,Y,Z]],.0095,rod,6);
  c.ball(X,Y,Z,.02,.02,.02,iron,8,5);
  for(let k=0;k<44;k++){const h=1-2*(k+.5)/44,a=k*2.4,r=Math.sqrt(1-h*h),l=R*(.88+.12*sin(k*5));c.pipe([[X+.012*r*sin(a),Y+.012*r*cos(a),Z+.012*h,.003],[X+l*r*sin(a),Y+l*r*cos(a),Z+l*.42*h,.0012]],.002,black,3)}}
 strap(c,g,[[-1.2,1.497,.016],[-.55,1.38,.02],[.2,1.2,.02],[.95,1.04,.02]],umber,.013,.004,12);strap(c,g,[[-1.2,1.497,.016],[-2.3,1.36,.016],[-3.2,1.18,.018],[-4.4,1.03,.018],[-5.33,1.04,.02]],umber,.013,.004,12);
 for(const [a,y,t] of [[.78,1.18,0x5b4c34],[-.9,1.12,0x4a3a2c]])c.grid(3,3,(j,i)=>{const r=g.at(a+i*.11,y+j*.03,.012);r.push(1);return r},tweed(t),false,false);
 soil(c,0,(x,y,z)=>[.62*ramp(.45,.8,grain(x*1.3,y*1.1,z*1.2)),cloth(0x131214)]);
}
export function tophat(c,p,b){
 c.bind(b.head);const felt=shade(p.hat,1,.62,0,3),band=cloth(0x6a3a2a),tip=(x,y,z)=>[x+.02*(y-1.74),y+.002-.1*(z+.01)-.05*x,z-.05*(y-1.74)-.004];
 const R=[[1.733,.099],[1.77,.0965],[1.82,.098],[1.87,.1025],[1.9,.106],[1.904,.102],[1.899,.06],[1.898,.001]];
 c.grid(7,24,(j,i,u)=>{const a=u*tau,[y,r]=R[j],d=j>1&&j<5?.012*exp(-(((abs(Math.atan2(sin(a-1),cos(a-1))))/.35)**2+((y-1.84)/.035)**2)):0;return [...tip((r-d)*sin(a),y+.003*sin(a*2),(r-d)*1.12*cos(a)),1-d*20]},felt);
 for(const o of [0,1])c.grid(4,o?20:28,(j,i,u)=>{const a=u*tau,t=j/4,r=mix(.094,.158,t),q=tip(r*sin(a),1.735+.02*abs(sin(a))**2*t*t-.008*t*abs(cos(a))-(o?.004:0),r*1.12*cos(a));return [...q,o?.5:1]},o?shade(felt,.6):felt,true,!o);
 c.pipe(Array.from({length:29},(_,i)=>{const a=i/28*tau;return tip(.158*sin(a),1.733+.02*sin(a)**2-.008*abs(cos(a)),.158*1.12*cos(a))}),.0042,shade(felt,.75),4,false);
 c.grid(2,22,(j,i,u)=>{const a=u*tau;return [...tip([.1,.1015,.0985][j]*sin(a),[1.738,1.752,1.772][j],[.1,.1015,.0985][j]*1.12*cos(a)),[.7,1,.9][j]]},band);
 {const n=count(c);c.block(0,0,0,.03,.03,.005,brass);c.block(0,0,.003,.018,.018,.003,band);place(c,n,tip(-.05,1.755,.105),[0,-.42,0])}
}
// ---- Nan Kettle ---------------------------------------------------------------------------------------
function kind_streuner(c,p,b,g){
 arms(c,p,b,[-1,1]);const wool=p.outer,edge=p.edge;
 // A man's coat: the collar stands up round her jaw.
 c.bind(b.chest);const col=(j,u,o=0)=>{const a=.5+u*(tau-1),e=ramp(0,.12,min(u,1-u)),r=[.07,.088,.112,.13,.135][j]+o,y=[1.49,1.522,1.565,1.592,1.575][j];return [r*1.08*sin(a),mix(1.5,y,.45+.55*e)-.02*max(0,cos(a)),r*cos(a)-.012,[.6,.9,1.05,1.15,.9][j]]};
 c.grid(4,22,(j,i,u)=>col(j,u),edge,false,true);c.grid(3,18,(j,i,u)=>{const q=col(j,u,-.004);q[3]*=.5;return q},wool,false,false);c.pipe(Array.from({length:23},(_,i)=>col(3,i/22).slice(0,3)),.005,shade(edge,.8),4,false);
 for(const s of [-1,1])c.grid(6,4,(j,i)=>{const h=j/6,t=i/4,q=g.at(s*(.2+.42*h+t*(.34+.2*h)),mix(1.24,1.5,h),.012+.016*sin(PI*min(1,t+.15)));q.push([.7,1,1.05,1.1,1.2][i]);return q},edge,false,s<0);
 neckcloth(c,p,b,g,cloth(p.scarf),{turns:2,r:.057,thick:.0125,ends:.1});
 // Cord for a belt, a tin star, patches with coarse stitches.
 c.bind(b.waist);for(const k of [0,1])c.pipe(Array.from({length:25},(_,i)=>g.at(i/24*tau,1.05+.011*k+.004*sin(i),.014)),.0062,shade(tweed(0x8a6c46),.8+.3*k),4,false);
 c.bind(b.chest);star(c,g,.8,1.27,.018,.02);
 for(const [a,y,t] of [[-.75,1.15,0x6b5238],[2.6,1.25,0x5b4a5c],[.5,1.11,0x6b5238]]){c.grid(3,3,(j,i)=>{const r=g.at(a+i*.12,y+j*.032,.016);r.push(1);return r},tweed(t),false,false);for(let k=0;k<4;k++)c.pipe([g.at(a+k*.12,y-.006,.018),g.at(a+k*.12+.02,y+.01,.018)],.0016,cloth(0xc9b48c),3)}
 // The slingshot: a forked branch with red rubber.
 c.bind(b.sides[1].hand);const x=.232,z=.015,ash=leather(0x7a5130);
 c.pipe([[x,.9,z,.0115],[x,.82,z,.0115],[x,.765,z,.012]],.0115,ash,7);
 for(const s of [-1,1]){c.pipe([[x,.775,z,.011],[x+s*.02,.735,z,.0095],[x+s*.036,.69,z,.0085],[x+s*.035,.65,z,.008]],.009,ash,6);c.band(x+s*.035,.662,z,.0105,.0105,.01,cloth(0xb7a274),6);c.pipe([[x+s*.035,.662,z+.01],[x+s*.03,.7,z+.035],[x+s*.012,.755,z+.045]],.0035,cloth(0x8a3428),4)}
 c.block(x,.763,z+.045,.028,.02,.006,umber);for(let k=0;k<3;k++)c.band(x,.79-k*.009,z,.0135,.0135,.004,cloth(0xb7a274),6);
 soil(c,0,(X,y,Z)=>[.45*ramp(.6,.85,grain(X*1.5,y*1.3,Z*1.3)),cloth(0x2f2a22)]);
}
// ---- Emil Szabo, painter -----------------------------------------------------------------------------------
function kuenstler(c,p,b,g){
 arms(c,p,b,[-1,1]);neckcloth(c,p,b,g,cloth(p.scarf),{turns:3,r:.062,thick:.0155,ends:.2});
 // Every colour he ever used is still on this jacket.
 for(const [t,k,q] of [[0x2f6390,5.2,.82],[0xa8402f,6.1,.84],[0x4c6a45,4.7,.84]])soil(c,0,(x,y,z)=>[y>.55&&y<1.46&&z>-.05?.75*ramp(q,q+.03,grain(x*k+q*9,y*k,z*k)):0,cloth(t)]);
 c.bind(b.chest);for(let k=0;k<20;k++){const s=k%2?1:-1,a=s*(.62+(k*.618%1)*.75),y=1.03+(k*.377%1)*.4,r=.007+.012*(k*.73%1),q=g.at(a,y,.011),n=count(c);c.ball(0,0,0,r,r*(.7+.8*(k*.41%1)),.0035,cloth([0x2f6390,0xa8402f,0xd2a13c,0x4c6a45,0xd9d2bf][k%5]),7,3);place(c,n,q,[0,a,k])}
 // Board and sheets against his chest.
 c.bind(b.sides[1].hand);const from=count(c),page=cloth(0xdccfa8);
 c.block(0,0,0,.2,.27,.008,leather(0x5c3b24));for(let k=0;k<2;k++)c.block(.003*k,.004*k,.006+.002*k,.185,.25,.002,shade(page,.85+.15*k));
 for(const [x,y,l,a] of [[-.02,.05,.1,.3],[.02,.02,.07,-.4],[0,-.03,.12,.1],[-.03,-.07,.06,.5]])c.pipe([[x-l/2,y-a*.04,.0098],[x,y+.012,.0098],[x+l/2,y+a*.04,.0098]],.0013,ink,3,false);c.block(0,.128,.012,.05,.018,.012,brass);
 place(c,from,[.2,.8,.055],[0,PI/2,PI/2+.1]);
 // A brush still wet with blue, two more in the pocket.
 c.bind(b.sides[0].hand);const X=-.232,z=.015;c.pipe([[X,.93,z,.0022],[X,.84,z,.0042],[X,.72,z,.0034]],.004,leather(0x9b6a3c),6);c.pipe([[X,.725,z],[X,.695,z]],.0045,pewter,6);c.pipe([[X,.697,z,.0042],[X,.68,z,.0058],[X,.655,z,.0008]],.005,cloth(0x2f6390),6);
 c.bind(b.chest);for(const [a,t] of [[.66,0xa8402f],[.74,0xd2a13c]]){const q=g.at(a,1.27,.02),e=g.at(a+.03,1.37,.03);c.pipe([q,e],.0034,leather(0x9b6a3c),5);c.ball(e[0],e[1]+.012,e[2],.0052,.013,.0052,cloth(t),6,4)}
 c.grid(2,4,(j,i,u)=>{const q=g.at(.56+.28*u,1.22+.035*j,.017);q.push(j===2?1.15:1);return q},p.edge,false,false);
}
function beret(c,p,b){
 c.bind(b.head);const wool=tweed(p.hat),dark=shade(wool,.55),tip=(x,y,z)=>[x,y-.11*(z+.01)+.1*x*ramp(1.735,1.79,y),z-.006];
 const R=[[1.722,.0935],[1.722,.0985],[1.736,.1],[1.739,.112],[1.744,.128],[1.758,.1385],[1.778,.138],[1.799,.121],[1.814,.088],[1.822,.045],[1.824,.001]];
 c.grid(10,34,(j,i,u)=>{const a=u*tau,[y,r]=R[j],f=ramp(2,5,j)*(1-ramp(7,10,j)),w=1+f*(.045*sin(a*3+.8)+.02*sin(a*8)),slump=f*.02*max(0,sin(a+.5));return [...tip(-.018*f+r*w*sin(a),y-slump+.005*sin(a*2)*f,r*w*1.06*cos(a)-.012*f),(j<3?.8:.95)+.12*sin(a*8+j)*f]},j=>j<2?dark:wool);
 c.ball(...tip(-.018,1.84,-.012),.02,.019,.02,shade(wool,1.15),9,7);for(let k=0;k<26;k++){const h=1-2*(k+.5)/26,a=k*2.4,r=Math.sqrt(1-h*h),q=tip(-.018,1.84,-.012);c.ball(q[0]+.018*r*sin(a),q[1]+.017*h,q[2]+.018*r*cos(a),.0065,.0065,.0065,shade(wool,.9+.4*(k%3)/2),4,3)}
}

export const bells={miriam_bell,brannock,oda_vey,lilian_echo,nachtwaechter,waescherin,kaminkehrer,kind_streuner,kuenstler};
export function bellwear(c,p,b,f,g){
 if(p.dock==='miriam_bell')cracked(c,b,f,g);
 if(p.dock==='kaminkehrer')tophat(c,p,b);
 if(p.dock==='kuenstler')beret(c,p,b);
}
// Hair that pushes out from under a hat, all the way round.
const fringe=({lock,rnd,tint},{from=.8,n=22,long=.05,y=1.726,front=true}={})=>{
 for(let r=0;r<2;r++)for(let i=0;i<n;i++){const a=mix(from,tau-from,(i+.5*r)/(n-.5)),k=a>PI?a-tau:a,l=long*(.7+.6*rnd())+(abs(k)>1.8?.045:0),d=(rnd()-.4)*.3;lock([[k,y,.006],[k+d*.5,y-l*.4,.017+.006*rnd()],[k+d,y-l*.8,.018],[k+d*1.4,y-l,.012+.014*rnd()]],.0125,tint(),.006,5)}
 if(front)for(let i=0;i<8;i++){const a=-.8+i*.22;lock([[a,1.745,.007],[a+.12,1.732,.018],[a+.24*(rnd()-.2),1.717-.012*rnd()-.016*abs(a),.014],[a+.12,1.706-.02*abs(a),.005]],.0095,tint()*1.05,.0055,6)}
};
export const bellWigs={
 brannock(o){
  const {rnd,tint,lock}=o;for(let r=0;r<2;r++)for(let i=0;i<13;i++){const a=mix(1.62,tau-1.62,(i+.5*r)/12.5),k=a>PI?a-tau:a,y=1.735-.045*r-.03*(1-ramp(1.6,2.1,abs(k))),d=.2*(rnd()-.5);lock([[k,y,.002],[k+d*.5,y-.02,.013],[k+d,y-.045,.013+.006*rnd()],[k+d*1.3,y-.062,.006+.012*rnd()]],.0165,tint(),.007,5)}
  // The beard grows from ear to ear and lies on his chest.
  beard(o,o.p.beard,.075,.0135,4);beard(o,shade2(o.p.beard,1.12),.115,.0145,2);moustache(o,shade2(o.p.beard,1.15),.036,.012);moustache(o,o.p.beard,.031,.016);
 },
 nachtwaechter(o){fringe(o,{from:1.25,n:15,long:.03,front:false});for(const s of [-1,1])for(let i=0;i<6;i++)o.lock([[s*(1.24-.04*i),1.7-.012*i,.003],[s*(1.18-.05*i),1.682-.012*i,.012],[s*(1.12-.05*i),1.664-.012*i,.008]],.0105,o.tint()*1.05,.006,4);moustache(o,0xd9d5c8,.04,.014);moustache(o,0xe8e4d8,.035,.007);moustache(o,0xcfcabb,.03,.012)},
 kaminkehrer(o){fringe(o,{long:.045})},
 kuenstler(o){fringe(o,{long:.062,front:false});for(const [a,e] of [[.35,.8],[.55,1.0],[-.6,-.95]])o.lock([[a,1.745,.006],[mix(a,e,.5),1.738,.022],[e,1.712,.017],[e+.05,1.695,.02]],.009,o.tint(),.005,6);beard(o,o.p.beard,.03,.0098,3);moustache(o,o.p.beard,.03,.006)},
 // Cut with a knife by herself. It stands up in tufts and falls over one eye.
 kind_streuner(o){
  const {c,g,base,rnd,tint,lock}=o,blue=()=>rnd()<.25?1.7:tint();whorl(c,g,base,14,.006,.014);
  for(let r=0;r<3;r++)for(let i=0;i<14;i++){const a=mix(.95,tau-.95,(i+.5*(r%2))/13.5),k=a>PI?a-tau:a,y=1.795-.045*r,l=.06+.03*rnd(),d=.35*(rnd()-.5),e=max(abs(k)<1.75?1.665:1.58,y-l),q=.02+.014*rnd();lock([[k,y,.006],[k+d*.4,mix(y,e,.3),q],[k+d,mix(y,e,.75),q+.008],[k+d*1.6,e,q+.018*rnd()]],.019,blue(),.0085,4)}
  for(let i=0;i<13;i++){const a=mix(-1,.95,i/12),d=.2+.25*rnd(),l=.05+.03*rnd();lock([[a-.25,1.798,.008],[a-.05,1.79,.026],[a+d*.5,1.765,.03],[a+d,1.79-l*1.05,.02],[a+d*1.15,1.778-l*1.25,.013]],.0165,blue(),.008,6)}
  nest(c,base,rnd,tint,15,.045,.03);
 },
 // What is left of dark hair round a shaved crown, and a beard cut square.
 chorwaechter(o){
  const {c,g,base,rnd,tint,lock}=o;
  for(let r=0;r<3;r++)for(let i=0;i<14;i++){const a=mix(.75,tau-.75,(i+.5*(r%2))/13.5),k=a>PI?a-tau:a,y=1.772-.034*r-.02*(1-ramp(.7,1.5,abs(k))),e=y-.062-.014*rnd(),d=.2*(rnd()-.5);if(abs(k)<1.1&&r>0)continue;const low=max(e,abs(k)<1.75?1.69:1.6);lock([[k,y,.004],[k+d*.3,mix(y,low,.3),.014],[k+d,mix(y,low,.75),.013],[k+d*1.2,low,.006]],.0215,tint(),.007,5)}
  beard(o,p_beard(o.p),.045,.0115,3);moustache(o,p_beard(o.p),.03,.008);
 }
};
const p_beard=p=>p.beard||p.hair,shade2=(t,k)=>[16,8,0].reduce((s,n)=>s|min(255,Math.round((t>>n&255)*k))<<n,0);
