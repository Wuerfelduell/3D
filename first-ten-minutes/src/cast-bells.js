// The people of case 5: the chapel, the foundry and the lanes round it. Clothes,
// hair and what they carry. Shapes follow the original portraits.
import {PI,sin,cos,tau,abs,max,min,exp,shade,brass,gilt,bronze,iron,pewter,cloth,leather,tweed,bulb,mix,ramp,vec} from './cast-mesh.js';
import {strap,button,strip,over,wrist,place,count,soil,grain,sleeve,hand,flesh,belt,shawl} from './cast-outfit.js';
import {strand,whorl} from './cast-heads.js';
import {ruffle,shirtcollar,bibapron,beard,moustache} from './cast-harbour.js';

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

export const bells={miriam_bell};
export function bellwear(c,p,b,f,g){
 if(p.dock==='miriam_bell')cracked(c,b,f,g);
}
export const bellWigs={
 // What is left of dark hair round a shaved crown, and a beard cut square.
 chorwaechter(o){
  const {c,g,base,rnd,tint,lock}=o;
  for(let r=0;r<3;r++)for(let i=0;i<15;i++){const a=mix(.75,tau-.75,(i+.5*(r%2))/14.5),k=a>PI?a-tau:a,y=1.772-.034*r-.02*(1-ramp(.7,1.5,abs(k))),e=y-.062-.014*rnd(),d=.2*(rnd()-.5);if(abs(k)<1.1&&r>0)continue;const low=max(e,abs(k)<1.75?1.69:1.6);lock([[k,y,.004],[k+d*.3,mix(y,low,.3),.014],[k+d,mix(y,low,.75),.013],[k+d*1.2,low,.006]],.0215,tint(),.007,5)}
  beard(o,p_beard(o.p),.045,.0115,3);moustache(o,p_beard(o.p),.03,.008);
 }
};
const p_beard=p=>p.beard||p.hair;
