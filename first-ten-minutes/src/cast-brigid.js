// The people of case 7 in St. Brigid's orphanage: Miss Wren and two of her
// children. Clothes, hair and what they carry, after the original portraits.
import {PI,sin,cos,tau,abs,max,min,exp,shade,brass,gilt,iron,pewter,cloth,leather,mix,ramp,vec} from './cast-mesh.js';
import {strap,strip,wrist,place,count,sleeve,flesh} from './cast-outfit.js';
import {harbourWigs} from './cast-harbour.js';

const umber=leather(0x3a2519),ink=cloth(0x17161b),steel=shade(0xc3cbd0,1,.24,.9,1),thread=shade(0xcbb8f0,1,.45,0,0,.75);
const arms=(c,p,b,hands=[])=>{for(const l of b.sides){sleeve(c,p,b,l);if(hands.includes(l.s))wrist(c,p,l)}};
// The outside of a gown at a height, see gown() in cast-outfit.js.
const cone=[[.1,.3,.26],[.3,.283,.238],[.48,.262,.212],[.66,.24,.186],[.82,.217,.162],[.93,.195,.14],[1.0,.166,.12],[1.06,.137,.104]];
const round=(a,y,o=0)=>{let i=0;while(i<cone.length-2&&cone[i+1][0]<y)i++;const [p,q]=[cone[i],cone[i+1]],t=min(1,max(0,(y-p[0])/(q[0]-p[0])));return [(mix(p[1],q[1],t)*1.03+o)*sin(a),y,(mix(p[2],q[2],t)*1.05+o)*cos(a)-.014*(1-y)]};

// ---- Miss Imogen Wren ---------------------------------------------------------------
function gouvernante(c,p,b,g){
 arms(c,p,b,[-1,1]);const lace=cloth(p.scarf),plum=cloth(p.coat),deep=shade(plum,.55);
 // Sleeves of ten years ago: full to the elbow, tight below, small buttons at the wrist.
 for(const l of b.sides){const x=l.s*.232;c.bind(l.arm);
  c.grid(9,18,(j,i,u)=>{const a=u*tau,t=min(1,j/8),y=mix(1.17,1.497,t),r=j===9?.001:j===8?.036:mix(.046,.106,sin(PI*min(1,.08+.9*t**1.25))**.8),w=(sin(a*8+t*3)+.5*sin(a*13-t*2))*.0045*sin(PI*min(1,t*1.05));return [x+l.s*.004*t+(r+w)*sin(a)*.94,y+.012*sin(PI*t),(r*1.06+w)*cos(a),1+w*32-(j===0?.3:0),b.chest.index,j>5?[.35,.7,.9,.95][j-6]:0,l.elbow.index,j<3?[.45,.22,.06][j]:0]},plum,true,false);
  c.bind(l.elbow);c.body([[.868,.03,.031,.003,x],[.872,.037,.038,.003,x],[.897,.039,.04,.002,x],[.9,.034,.035,.002,x]],lace,12);
  for(let k=0;k<4;k++)c.ball(x+l.s*.0445,.915+k*.021,-.006,.0038,.0045,.0045,pewter,4,2)}
 // The bodice: two bands from the shoulders to the waist and a row of dark buttons.
 c.bind(b.chest);
 for(const s of [-1,1])strap(c,g,[[s*.98,1.49,.017],[s*.62,1.4,.02],[s*.36,1.24,.014],[s*.2,1.05,.009]],deep,.004,.005,14);
 for(let k=0;k<8;k++)c.ball(...g.at(0,1.08+k*.037,.007),.0064,.0064,.004,shade(0x241c28,1.2,.25,.2),6,2);
 // A stiff white collar up to the jaw and a fall of linen under it.
 c.grid(3,24,(j,i,u)=>{const a=u*tau,r=[.071,.064,.0605,.056][j],y=[1.522,1.54,1.58,1.581][j];return [r*sin(a),y-.017*max(0,cos(a)),r*cos(a)-.002+.004*j/3,[.7,.95,1.05,.7][j]]},lace);
 c.pipe(Array.from({length:25},(_,i)=>{const a=i/24*tau;return [.0575*sin(a),1.581-.017*max(0,cos(a))+(i%2?.003:0),.0575*cos(a)+.002]}),.0032,lace,4,false);
 for(let k=0;k<5;k++){const s=(k-2)/2;strip(c,[[s*.01,1.502],[s*.026,1.465],[s*.032,1.425],[s*.018,1.388-.012*(1-abs(s))]].map(([X,y])=>vec(X,y,g.at(0,y,.013+.007*(1-abs(s)))[2])),.0135,shade(lace,.8+.11*(k%2)+.06*(1-abs(s))))}
 {const z=g.at(0,1.492,.026)[2];c.ball(0,1.492,z,.0105,.0125,.005,pewter,9,4);c.ball(0,1.492,z+.003,.007,.0085,.004,shade(0x7a5fa8,1.3,.15,.3),8,4)}
 // Belt, and the keys to every door in the house. A reel of thread hangs with them.
 c.bind(b.waist);c.grid(2,26,(j,i,u)=>{const q=g.at(u*tau,[1.036,1.054,1.072][j],[.011,.014,.011][j]);q.push([.7,1,.8][j]);return q},umber);
 {const q=g.at(0,1.054,.016);c.block(...q,.036,.03,.006,pewter);c.block(q[0],q[1],q[2]+.003,.022,.017,.004,umber)}
 c.bind(b.tails[1]);const A=.86,on=(da,y,o)=>round(A+da,y,o),R=on(0,.93,.024);
 c.pipe([g.at(A,1.045,.018),on(0,.985,.02),[R[0],R[1]+.028,R[2]]],.004,umber,5);
 c.pipe(Array.from({length:15},(_,i)=>{const e=i/14*tau;return [R[0]+.026*sin(e)*cos(A),R[1]+.026*cos(e),R[2]-.026*sin(e)*sin(A)]}),.0032,iron,5,false);
 for(let k=0;k<4;k++){const d=(k-1.5)*.065,l=.085+.03*(k*.618%1),q=on(d,.905,.024),e=on(d*1.5,.905-l,.026),m=k%2?brass:iron;c.pipe([q,e],.0036,m,5);c.ball(...q,.0095,.0115,.004,m,6,2);c.pipe([[e[0],e[1]+.004,e[2]],[e[0]+.017*cos(A),e[1]+.003,e[2]-.017*sin(A)]],.0055,m,4);c.pipe([[e[0],e[1]+.02,e[2]],[e[0]+.012*cos(A),e[1]+.02,e[2]-.012*sin(A)]],.0045,m,4)}
 {const q=on(-.24,.94,.026),e=on(-.26,.855,.03);c.pipe([q,e],.0016,thread,3);for(const [y,r,t] of [[.0,.013,umber],[-.022,.0105,shade(0x9a86c4,1,.5)],[-.044,.013,umber]])c.ball(e[0],e[1]+y,e[2],r,.011,r,t,6,3)}
 // The small black book from the portrait, carried against her.
 c.bind(b.book);const from=count(c);c.block(0,0,0,.112,.158,.026,cloth(0xcdbf9d));for(const s of [-1,1])c.block(0,0,s*.015,.12,.168,.005,shade(0x1d1a1f,1,.5,.05,1));c.pipe([[-.058,-.084,0],[-.058,.084,0]],.0175,shade(0x1d1a1f,1,.5,.05,1),7);c.pipe([[.01,-.084,.004],[.012,-.115,.006]],.004,cloth(0x7a5fa8),4);
 place(c,from,[.205,.8,.045],[0,PI/2,PI/2+.1]);
 shears(c,b);web(c,b);
}
// Long silver tailor's shears. Both halves turn about the rivet, see `snips` in cast.js.
function shears(c,b){
 const x=-.232,z=.015,Y=.7;
 for(const s of [-1,1]){c.bind(b.snips[s<0?0:1]);const o=s*.0032;
  c.pipe(Array.from({length:13},(_,i)=>{const a=i/12*tau;return [x+s*.0235+.0215*sin(a),.845+.032*cos(a),z+o]}),.0062,steel,5,false);
  c.pipe([[x+s*.021,.815,z+o,.0062],[x+s*.011,.765,z+o,.0068],[x,Y,z+o,.0085],[x-s*.004,.675,z+o,.009]],.007,steel,6);
  c.body([[.3,.0008,.0008,z+o,x-s*.001],[.34,.0065,.002,z+o,x-s*.006],[.45,.0135,.0032,z+o,x-s*.0115],[.58,.0175,.0038,z+o,x-s*.0135],[.67,.0165,.0042,z+o,x-s*.0095],[.7,.0125,.0046,z+o,x-s*.002]],steel,6)}
 c.ball(x,Y,z,.0085,.0085,.0095,gilt,8,4);
}
// Threads behind her, round her skirt and out of her hands. All of it has joints
// of its own and is not there until it is wanted: `web`, `lash` in cast.js.
function web(c,b){
 b.webs.forEach((o,n)=>{
  const s=n%2?1:-1,low=n>1;c.bind(o);const y0=low?1.2:1.36,rays=low?[-.75,-.42,-.1,.2]:[.42,.75,1.08,1.42];
  const at=(k,t)=>{const a=rays[0]+(rays[3]-rays[0])*k/3,l=(low?.78:.95)*(1-.12*abs(k-1.5))*t,bend=(low?-.3:.35)*sin(PI*t)*.5;return [s*(.035+l*cos(a+bend)),y0+l*sin(a+bend)-.2*t**3*(low?.6:1),-.115-.3*sin(PI*t*.62)+.12*t*t]};
  for(let k=0;k<4;k++)c.pipe(Array.from({length:7},(_,i)=>{const t=i/6,q=at(k,t);return [...q,.0062*(1-.72*t)]}),.005,thread,3,false);
  for(let k=0;k<3;k++)for(const t of [.44,.76])c.pipe([0,.5,1].map(e=>{const q=at(k+e,t-.06*sin(PI*e));return [...q,.0026]}),.0026,thread,3,false);
 });
 c.bind(b.wound);
 for(const [turns,d] of [[2.6,0],[-2.1,2]])c.pipe(Array.from({length:32},(_,i)=>{const t=i/31;return [...round(d+t*turns*tau,mix(.16,1.0,t)+.012*sin(t*19),.02),.0046]}),.0046,thread,3,false);
 b.lash.forEach((chain,n)=>{const x=(n?1:-1)*.232;
  for(let k=0;k<2;k++)c.bind(chain[0]).pipe(Array.from({length:13},(_,i)=>{const t=i/12,j=min(3.99,t*4),m=Math.floor(j),e=k*PI+t*9,r=.004+.02*t;return [x+r*sin(e),.8-1.15*t,.015+r*cos(e),.0052*(1-.65*t),1,chain[m].index,m?.5+.5*ramp(0,.5,j-m):1,chain[max(0,m-1)].index,m?.5-.5*ramp(0,.5,j-m):0]}),.004,thread,3,false);
 });
}

export const brigid={gouvernante};
export function brigidwear(c,p,b,f,g){
 if(p.dock==='gouvernante'){c.bind(b.head);c.ball(0,1.61,-.034,.04,.024,.024,flesh(p,.5),10,6)}
}
export const brigidWigs={
 gouvernante(o){
  harbourWigs('miriam')(o);const {rnd,tint,lock}=o;
  for(const s of [-1,1])for(let i=0;i<2;i++){const a=1.02+.13*i,l=.045+.02*i;lock([[s*a,1.742-.01*i,.008],[s*(a+.08),1.728-l*.4,.02],[s*(a-.02),1.722-l,.013],[s*(a+.06),1.716-l*1.3,.017]],.0062,tint(),.004,7)}
 }
};

// ---- How she fights --------------------------------------------------------------------
// Key poses as in cast.js: right hand, left hand (place, fingers, turn), then how
// she stands higher, bends, turns, tips her head, moves ahead and rises on her toes.
const stab=[[-.12,1.26,.8,.06,-.02,1,.4],[.36,1.16,-.06,.3,-.4,.7,.8],[-.07,.22,.46,-.1,.15,0]],drop=[[-.05,1.02,.72,.12,-.62,.78,.4],[.42,1.2,.0,.5,-.1,.6,.8],[-.1,.34,.3,-.14,.14,0]];
const lift=s=>{const near=[s*.46,1.66,-.04,s*.25,.85,-.45,.4],far=[-s*.2,1.16,.42,-s*.05,.35,.95,.7];return s<0?[near,far,[.0,-.07,-.42,-.06,-.05,.012]]:[far,near,[.0,-.07,.42,-.06,-.05,.012]]};
const crack=(s,low)=>{const near=[s*.06,low?1.04:1.27,.8,-s*.08,low?-.3:.08,1,.2],far=[-s*.42,1.2,-.02,-s*.4,-.2,.7,.7];return s<0?[near,far,[-.05,low?.3:.18,.46,-.1,.12,0]]:[far,near,[-.05,low?.3:.18,-.46,-.1,.12,0]]};
const cradle=[[.08,1.0,.33,.85,.12,.4,1.1],[.0,1.12,.31,-.88,.22,.25,1.5],[-.02,.12,0,.3,0,0]],water=[[-.24,1.98,.16,-.05,1,.12,1.0],[.24,1.98,.16,.05,1,.12,1.0],[.03,-.18,0,-.38,-.02,.055]],fallen=[[-.3,.96,.5,-.08,-.7,.7,.7],[.3,.96,.5,.08,-.7,.7,.7],[-.14,.44,0,.28,.07,0]];
export const shearing={
 ready:[[[0,[-.25,1.16,.35,.08,.32,.95,.4],[.27,1.2,.33,-.08,.6,.75,.7],[-.02,.05,-.1,.03,0,0]]]],
 hurt:[[[0,[-.36,1.08,.24,-.3,.1,.9,.4],[.08,1.4,.3,-.5,.8,.2,1.2],[-.03,-.07,-.2,.1,-.05,0]]]],
 attack:[[[0],[.33,[-.44,1.24,-.06,-.06,.1,1,.4],[.2,1.25,.46,-.1,.4,.9,.8],[-.04,-.03,-.56,-.02,-.06,.01]],[.48,[-.45,1.25,-.12,-.05,.08,1,.4],[.18,1.25,.48,-.1,.4,.9,.8],[-.05,-.06,-.66,-.02,-.08,.015]],[.56,...stab],[.7,...stab],[1]],
  [[0,...stab],[.34,[-.2,1.76,.1,.02,.55,.85,.4],[.3,1.3,.36,-.05,.6,.8,.8],[.01,-.1,-.24,-.1,-.05,.015]],[.48,[-.2,1.84,.04,.02,.45,.9,.4],[.28,1.32,.38,-.05,.6,.8,.8],[.02,-.15,-.3,-.14,-.07,.03]],[.56,...drop],[.7,...drop],[1]]],
 voices:[-1,1,-1,1].map((s,n)=>[[0,...(n?crack(-s,n>2):[])],[.42,...lift(s)],[.56,...crack(s,n>1)],[.7,...crack(s,n>1)],[1]]),
 song:[[[0],[.12,...cradle],[.88,...cradle],[1]]],
 toll:[[[0],[.22,[-.46,1.2,.32,-.45,.1,.85,1.0],[.46,1.2,.32,.45,.1,.85,1.0],[-.03,.08,0,.08,0,0]],[.46,...water],[.5,[-.23,2.02,.1,-.05,1,-.02,1.0],[.23,2.02,.1,.05,1,-.02,1.0],[.04,-.23,0,-.44,-.04,.065]],[.565,...fallen],[.74,...fallen],[1]]],
 // Both hands draw the threads up out of the floor, then close them before her.
 mask:[[[0],[.22,[-.28,.86,.42,-.05,-.85,.5,.4],[.28,.86,.42,.05,-.85,.5,.4],[-.1,.38,0,.2,.03,0]],[.56,[-.2,1.5,.45,-.05,.75,.6,.4],[.2,1.5,.45,.05,.75,.6,.4],[.0,-.06,0,-.08,0,.01]],[.78,[-.1,1.34,.42,.3,.9,.2,.9],[.1,1.34,.42,-.3,.9,.2,.9],[-.05,.1,0,.16,0,0]],[1]]],
 open:[[[0],[.14,[-.3,.98,.36,-.1,-.4,.8,.4],[.1,1.44,.28,-.5,.8,.1,1.2,1],[-.1,.4,0,.28,0,0]],[.86,[-.3,.96,.36,-.1,-.4,.8,.4],[.1,1.42,.28,-.5,.8,.1,1.2,1],[-.12,.44,0,.32,0,0]],[1]]],
 // The arms open once more, as if somebody were running to her, and sink.
 down:[[[0],[.3,[-.42,1.3,.42,-.3,.2,.95,1.1],[.42,1.3,.42,.3,.2,.95,1.1],[0,-.04,0,-.16,0,0]],[.7,[-.18,.68,.3,.3,-.55,.7,.7],[.18,.66,.3,-.3,-.55,.7,.7],[-.05,.22,.05,.25,0,0]],[1,[-.12,.6,.26,.45,-.65,.55,.7],[.13,.58,.27,-.4,-.6,.65,.7],[-.1,.32,.06,.34,-.02,0]]]]
};
