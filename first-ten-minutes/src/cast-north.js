// The people of case 4: the theatre, the tower and the gas works. Clothes, hair,
// masks and what they carry. Shapes follow the original portraits.
import {PI,sin,cos,tau,abs,max,min,exp,shade,brass,gilt,bronze,iron,pewter,cloth,leather,tweed,bulb,mix,ramp,vec} from './cast-mesh.js';
import {strap,button,strip,over,wrist,place,count,soil,grain,sleeve,hand,flesh,belt,shawl} from './cast-outfit.js';
import {strand,whorl} from './cast-heads.js';
import {ruffle,shirtcollar,bibapron,beard,moustache} from './cast-harbour.js';

const nut=leather(0x5c361f),umber=leather(0x3a2519),ink=cloth(0x17161b),paper=cloth(0xd8c9a0),lens=shade(0x9fc4cc,1,.12,.25,1);
const arms=(c,p,b,hands=[])=>{for(const l of b.sides){sleeve(c,p,b,l);if(hands.includes(l.s))wrist(c,p,l)}};

// A cloth wound round the neck, knotted in front, with two ends.
export function neckcloth(c,p,b,g,tone,{turns=2,r=.062,thick=.0125,ends=.12,bow=false}={}){
 c.bind(b.chest);
 for(let k=0;k<turns;k++)c.pipe(Array.from({length:17},(_,i)=>{const a=tau*i/16+k,q=r+.005*k+.003*sin(a*3+k);return [q*sin(a),1.503+.018*k-.024*max(0,cos(a))+.004*sin(a+k*2),(q+.002)*cos(a)-.002,thick*(1+.18*sin(a*4+k*2)),.86+.2*sin(a*5+k)]}),thick,shade(tone,.84+.13*k),6,false);
 const z=g.at(0,1.478,.02)[2];c.ball(0,1.482,z,.017,.0155,.0135,shade(tone,1.08),8,6);
 if(bow)for(const s of [-1,1])for(let k=0;k<2;k++)strand(c,[vec(0,1.482,z+.004),vec(s*.026,1.497-k*.02,z+.013),vec(s*.052,1.489-k*.022,z+.003),vec(s*.03,1.476-k*.016,z)],.0135,.006,shade(tone,1-.2*k),6,()=>vec(0,.2,1),t=>.5+.7*sin(PI*min(1,t*1.1)));
 if(ends)for(const s of [-1,1])strip(c,[[s*.004,1.478],[s*.022,1.478-ends*.4],[s*.034,1.478-ends*(s>0?1:.8)]].map(([x,y],i)=>vec(x,y,g.at(x*4,y,.014+.006*(i<2))[2])),.02,shade(tone,s>0?1:.86),t=>.45+.8*t-.9*max(0,t-.85));
}
// Braces over the shirt or waistcoat, crossed behind.
export function braces(c,b,g,tone,w=.0115,o=.011){
 c.bind(b.chest);
 for(const s of [-1,1]){strap(c,g,[[s*.6,1.04,o],[s*.52,1.25,o+.002],[s*.62,1.43,o+.006],[s*1.2,1.497,o+.006]],tone,w,.0035,12);strap(c,g,[[s*1.2,1.497,o+.006],[s*2.2,1.44,o+.004],[s*2.75,1.25,o],[s*3.3,1.03,o]],tone,w,.0035,12);
  const q=g.at(s*.56,1.13,o+.006);c.block(...q,.03,.022,.004,brass);c.block(q[0],q[1],q[2]+.0022,.019,.012,.003,tone)}
}

// ---- Felix Dunmore, prompter ------------------------------------------------
function souffleur(c,p,b,g){
 const [right,left]=b.sides,scarf=tweed(p.scarf);
 arms(c,p,b,[-1,1]);
 c.bind(b.chest);
 for(let j=0;j<5;j++)button(c,g,0,1.03+j*.05,.0072,brass,.006);
 for(const s of [-1,1])strap(c,g,[[s*.42,1.13,.01],[s*.92,1.135,.01]],p.edge,.005,.003,6);
 neckcloth(c,p,b,g,scarf,{turns:3,r:.0635,thick:.0145,ends:.2});
 // The prompt book: worn boards, loose leaves, slips of paper between them. It lies on its own joint.
 c.bind(b.book);const from=count(c),hide=leather(0x59261f);
 c.block(0,0,0,.162,.222,.034,paper);for(const s of [-1,1])c.block(0,0,s*.0195,.172,.236,.006,hide);
 c.pipe([[-.084,-.118,0],[-.084,.118,0]],.0225,hide,7);for(const y of [-.07,0,.07])c.band(-.084,y,0,.0245,.0245,.006,bronze,7);
 for(const [y,t,l] of [[.06,0xb3543c,.03],[-.01,0xcdbf94,.022],[-.05,0x6d7d62,.034]])c.block(.084+l/2,y,.004,l,.013,.0012,cloth(t));
 for(const [x,y,a] of [[-.02,.1,.006],[.03,-.1,-.005]])c.block(x,y+a,.006,.13,.05,.0014,shade(paper,1.12));
 c.block(.01,.03,.0235,.08,.042,.0016,shade(paper,.85));for(let k=0;k<3;k++)c.block(.01,.041-k*.011,.0248,.056-.012*k,.002,.001,ink);
 place(c,from,[.197,.815,.052],[0,PI/2,PI/2+.1]);
 // The phial has a joint of its own too, because he loses it in the end.
 c.bind(b.phial);const [X,Y,Z]=phialAt,glass=shade(0x8fd6cf,.8,.14,.1,0,-.5),brew=shade(0x0fae9c,1,.3,0,0,-1.9);
 c.ball(X,Y,Z,.034,.032,.034,brew,12,8);c.body([[Y+.026,.021,.021],[Y+.034,.013,.013],[Y+.062,.0115,.0115],[Y+.07,.016,.016],[Y+.074,.013,.013]].map(r=>[...r,Z,X]),glass,10);
 c.body([[Y+.072,.0095,.0095],[Y+.09,.011,.011],[Y+.093,.008,.008]].map(r=>[...r,Z,X]),leather(0x8a6440),7);
 c.band(X,Y+.04,Z,.0142,.0142,.005,brass,9);
 for(let k=0;k<3;k++)c.pipe(Array.from({length:8},(_,i)=>{const t=i/7,a=t*5+k*2.1;return [X+.016*sin(a)*(.4+t),Y+.09+.028*k*.4+.1*t,Z+.016*cos(a)*(.4+t),.0036*(1-t)+.0004]}),.003,brew,4,false);
}
export const phialAt=[.3,1,.4],bookAt=[.232,.839,.015];

// ---- Madame Varenne -----------------------------------------------------------
function diva(c,p,b,g){
 const silk=p.outer,dark=shade(silk,.55),lace=cloth(0xb79a72),skin=flesh(p,.86);
 c.bind(b.chest);
 // Bare shoulders with their collarbones.
 c.grid(8,30,(j,i,u)=>{const a=u*tau,y=mix(1.33,1.553,j/8),q=g.at(a,y,-.002-.024*ramp(1.505,1.553,y)),d=abs(q[0]),k=max(0,cos(a)),bone=k*(.006*exp(-(((y-1.478-.09*d)/.0075)**2))*ramp(.012,.03,d)*(1-ramp(.1,.14,d))-.004*exp(-(((y-1.497-.05*d)/.009)**2))*ramp(.01,.04,d));
  q[2]+=bone;q.push(1+bone*28-.1*ramp(1.5,1.55,y)-.12*k*exp(-((q[0]/.012)**2))*(1-ramp(1.4,1.45,y)));return q},skin);
 // Boned bodice, laced in front.
 const top=a=>1.375+.022*abs(sin(a))**2-.012*max(0,cos(a))**6;
 c.grid(8,40,(j,i,u)=>{const a=u*tau,y=mix(1.0,top(a),j/8),w=sin(a*20)*.0018,q=g.at(a,y,.0075+w);q.push(1+w*70-(j===0?.2:0),b.waist.index,1-ramp(1.0,1.1,y));return q},silk);
 c.grid(7,4,(j,i,u)=>{const y=mix(1.02,1.355,j/7),q=g.at((2*u-1)*(.1+.16*j/7),y,.011);q.push(i%4?1:.7);return q},dark,false,false);
 for(let k=0;k<7;k++)for(const s of [-1,1])c.pipe([g.at(-s*(.09+.016*k),1.05+k*.042,.014),g.at(s*(.1+.016*k),1.085+k*.042,.014)],.0021,lace,3,false);
 // The neckline lies round both arms: a deep gathered fall.
 for(const [layer,t0,t1,o,tone] of [[0,3.7,5.7,.012,silk],[1,3.55,4.55,.024,shade(silk,1.22)]])for(const back of [false,true])c.grid(3,back?26:52,(j,i,u)=>{const h=j/3,a=u*tau,s=abs(sin(a)),w=(sin(a*15+layer*2)+.4*sin(a*27))*.0055*(.25+h),q=over(p,mix(t0,t1+.4*sin(a*4)*h,h)+.7*(1-s)*(cos(a)>0?.55:.3),a,o+.02*h-.03*(1-h)*(1-s)+w-(back?.004:0)-.013*s);
  return [...q,(back?.5:1)*(1+w*34)*(j===0?.75:1),b.sides[sin(a)<0?0:1].arm.index,.5*s**3]},tone,true,back);
 // Upper arms bare to a puffed half sleeve with lace at the elbow.
 for(const l of b.sides){
  const s=l.s,x=s*.232;c.bind(l.arm);
  c.grid(8,12,(j,i,u)=>{const [y,r]=[[1.487,.001],[1.482,.026],[1.468,.038],[1.44,.0435],[1.4,.0425],[1.35,.041],[1.3,.0395],[1.25,.039],[1.2,.038]][j],a=u*tau;return [x-(j<4?s*(4-j)*.0085:0)+r*sin(a),y,r*1.07*cos(a),1,b.chest.index,[.95,.85,.65,.4,.18,0,0,0,0][j]]},skin,true,true);
  const R=[[1.4,.052],[1.37,.066],[1.31,.0735],[1.25,.071],[1.2,.06],[1.175,.049],[1.165,.05],[1.12,.062],[1.085,.071]];
  c.grid(8,22,(j,i,u)=>{const [y,r]=R[j],a=u*tau,w=(sin(a*8+j*.6)+.5*sin(a*13+s))*(j<5?.004:.0055);return [x+(r*.92+w)*sin(a),y+(j>6?.006*sin(a*8):0),(r+w)*cos(a),1+w*38-(j===5?.3:0),l.elbow.index,j>5?.8*(1-ramp(1.07,1.2,y)):0]},j=>j>5?lace:silk,true,true);
  c.grid(1,14,(j,i,u)=>{const a=u*tau,r=.066-.014*j;return [x+r*sin(a),1.088+.03*j,r*cos(a),.45,l.elbow.index,.7]},lace,true,true);
  c.grid(8,11,(j,i,u)=>{const a=u*tau,[y,rx,rz]=[[1.2,.037,.039],[1.15,.0365,.0385],[1.1,.037,.0375],[1.04,.0362,.0358],[.98,.032,.0315],[.92,.0265,.0268],[.88,.023,.0242],[.85,.0208,.0238],[.835,.018,.021]][j];return [x+rx*sin(a),y,rz*cos(a)+.012*ramp(1.05,.85,y),1,l.elbow.index,1-ramp(1.09,1.19,y)]},skin,true,true);
  hand(c,p,l,s,x);
 }
 // Choker with a dark stone and a drop.
 c.bind(b.chest);c.grid(2,20,(j,i,u)=>{const a=u*tau;return [.0475*sin(a),1.534+.011*j-.012*max(0,cos(a)),(.0475)*cos(a)+.0035,[.7,1.1,.8][j],b.head.index,.35]},cloth(0x241619));
 c.ball(0,1.527,.055,.0085,.0095,.005,brass,9,5);c.ball(0,1.527,.059,.0055,.0065,.004,shade(0x7a2430,1.2,.18,.2),7,4);c.ball(0,1.511,.056,.0035,.006,.0035,gilt,6,4);
 // Overskirt gathered up at both hips.
 c.bind(b.waist);
 for(const s of [-1,1])c.grid(7,14,(j,i,u)=>{const h=j/7,a=s*(.3+u*(PI-.3)),sw=sin(PI*u*3)**2,y=mix(1.07,.68-.14*u+.07*sw,h),w=sin(a*11+h*4)*.007*h,r=mix(.142,.255+.012*sw,h**.7);return [(r+w)*sin(a),y,mix(cos(a)>0?.112:.104,.205,h**.7)*cos(a)-.006*h+w*cos(a),1+w*28-.2*(j===7),b.tails[0].index,.5*h]},silk,false,s<0);
 c.grid(2,30,(j,i,u)=>{const q=g.at(u*tau,1.045+.015*j,[.012,.018,.012][j]);q.push([.6,1,.7][j]);return q},dark);
 // Pad in the left hand, pencil in the right.
 const [R,L]=b.sides;c.bind(L.hand);const from=count(c);
 c.block(0,0,0,.125,.17,.006,leather(0x3f2a26));c.block(0,-.004,.0055,.116,.156,.006,paper);
 for(let k=0;k<5;k++)c.block(-.008+.006*(k%2),.05-k*.021,.0092,.078-.012*(k%3),.0022,.0008,ink);
 for(let k=0;k<6;k++)c.band(-.05+k*.02,.083,.003,.004,.009,.006,brass,5);
 place(c,from,[.2,.785,.07],[-.5,-.5,PI-.1]);
 c.bind(R.hand);c.pipe([[-.212,.88,-.012,.0035],[-.226,.8,.06,.0035],[-.2275,.79,.069,.0008]],.003,j=>j>0?ink:leather(0x9b3b2c),5);
}

// ---- Jonas Pell, mask maker ------------------------------------------------------
function maskenmacher(c,p,b,g){
 arms(c,p,b,[-1]);shirtcollar(c,p,b,cloth(0xcdbb98));
 bibapron(c,p,b,g,leather(0x553422),{medical:false});
 neckcloth(c,p,b,g,cloth(p.scarf),{turns:1,r:.058,thick:.0105,ends:.13,bow:true});
 // Plaster, paint and glue on the leather.
 for(const [t,k,q] of [[0xd8cfb8,2.6,.8],[0x7c2f2a,3.3,.84]])soil(c,0,(x,y,z)=>[z>.13&&abs(x)<.17&&y<1.33&&y>.5?.6*ramp(q,q+.12,grain(x*k+q,y*k,z)):0,cloth(t)]);
 // Modelling tools in the bib.
 c.bind(b.chest);for(const [a,h,t] of [[-.2,.05,nut],[-.12,.062,leather(0x9b7040)],[-.04,.045,nut]]){const q=g.at(a,1.29,.032),e=g.at(a,1.29+h+.03,.036);c.pipe([q,e],.004,t,5);c.ball(e[0],e[1]+.008,e[2],.0062,.0105,.003,pewter,6,4)}
 c.grid(2,5,(j,i,u)=>{const q=g.at(-.3+.36*u,1.235+j*.035,.031);q.push(j===2?1.2:1);return q},leather(0x452a1c),false,false);
 // Chalk between his fingers.
 c.bind(b.sides[0].hand);c.pipe([[-.21,.872,.012],[-.232,.795,.058]],.0058,shade(0xe6e2d6,1,.9),6);
}
// White half mask: a smooth shell over the left side, open at the eye.
function halfmask(c,b,f,g){
 c.bind(b.head);const white=shade(0xe4dcc8,1,.42,.02),X=.0318*f.w,Y=1.6815,smooth=(x,y)=>{let z=0;for(const [u,v] of [[-.006,0],[.006,0],[0,.008],[0,-.008],[0,0]])z+=g.front(max(.0002,x+u),y+v);return z/5};
 const edge=y=>{const t=(y-1.582)/(1.768-1.582);return .0665*f.w*max(.18,sin(PI*min(1,.16+t*.9)))**.55};
 const at=(j,i,m,n,o)=>{const y=mix(1.582,1.768,j/m),x=mix(.0012,edge(y),i/n),r=Math.hypot((x-X)/.0145,(y-Y+.0008)/.0082);
  // The surface is pushed off the opening instead of being cut.
  let [px,py]=[x,y];if(r<1.75){const k=(1+.75*max(0,(r-.4)/1.35)-.0)/max(r,.05)*(r<.4?.0:1);if(r>.4){px=X+(x-X)*k;py=Y-.0008+(y-Y+.0008)*k}}
  return [px,py+g.shift(py),smooth(px,py)+.0055+o-.004*ramp(.8,1,i/n)+.003*exp(-(((r-1.3)/.35)**2)),1-.12*ramp(.75,1,i/n)-.08*(i===0),r]};
 const m=22,n=12,P=Array.from({length:m+1},(_,j)=>Array.from({length:n+1},(_,i)=>at(j,i,m,n,0)));
 c.weld=true;for(let j=0;j<m;j++)for(let i=0;i<n;i++){const q=[P[j][i],P[j][i+1],P[j+1][i+1],P[j+1][i]];if(q.some(v=>v[4]<=.4))continue;c.quad(...q.map(v=>v.slice(0,4)),white)}c.weld=false;
 c.pipe(Array.from({length:17},(_,i)=>{const a=i/16*tau,x=X+.0146*sin(a),y=Y-.0008+.0083*cos(a);return [x,y+g.shift(y),smooth(x,y)+.0062]}),.0013,shade(white,.55),4,false);
 c.pipe(Array.from({length:m+1},(_,j)=>{const q=P[j][0];return [q[0],q[1],q[2]-.002]}),.0024,shade(white,.72),4,false);
 // A painted brow, a tear and a hairline crack.
 c.pipe([[.014,1.7,.4],[.03,1.7065,1],[.046,1.702,.8],[.056,1.693,.2]].map(([x,y,k])=>[x,y+g.shift(y),smooth(x,y)+.0062,.0016*k]),.0016,ink,4,false);
 c.pipe([[.041,1.664],[.0405,1.652],[.043,1.638]].map(([x,y],i)=>[x,y+g.shift(y),smooth(x,y)+.006,[.0006,.0022,.0004][i]]),.002,shade(0x3a4c60),4,false);
 c.pipe([[.02,1.752],[.026,1.738],[.022,1.727],[.03,1.716]].map(([x,y])=>[x,y+g.shift(y),smooth(x,y)+.0056]),.0006,shade(0x4d4538),3,false);
 // The ribbon that ties it runs back over the ear.
 c.pipe(Array.from({length:10},(_,i)=>g.at(mix(1.0,3.0,i/9),mix(1.705,1.7,i/9),.02+.006*sin(i))),.004,cloth(0x2a2730),4,false);
}

// ---- Hettie Brass, clockmaker ------------------------------------------------------
function uhrmacherin(c,p,b,g){
 arms(c,p,b,[-1,1]);shawl(c,p,b,g);
 const cream=cloth(0xd9ceb2);c.bind(b.chest);
 for(let k=0;k<3;k++)c.pipe(Array.from({length:15},(_,i)=>{const a=tau*i/14;return [(.053+.005*k)*sin(a),1.506+.013*k-.02*max(0,cos(a)),(.053+.005*k)*cos(a),.0115,.9+.15*sin(a*6+k)]}),.0115,shade(cream,.86+.07*k),6,false);
 for(let k=0;k<4;k++){const s=(k-1.5)/1.5;strip(c,[[s*.01,1.5],[s*.024,1.462],[s*.026,1.418+.008*abs(s)]].map(([x,y])=>vec(x,y,g.at(0,y,.03+.006*(1-abs(s)))[2])),.0145,shade(cream,.84+.1*(k%2)))}
 // Harness of tool straps over the shawl: she wears her workshop.
 const line=(pts,w)=>{const o=(t,a,d)=>vec(...over(p,t,a,d));c.pipe(pts.map(([t,a,d=.046])=>[...o(t,a,d).toArray(),w]),w,nut,5,false)};
 line([[1.2,1.2,.03],[2.4,.85],[4,.45],[5.6,.02],[6.5,-.4,.03]],.0085);
 for(const [t,a] of [[3.4,.58],[5.1,.16]]){const q=over(p,t,a,.056);c.block(...q,.026,.03,.006,brass);c.block(q[0],q[1],q[2]+.003,.015,.018,.004,nut)}
 belt(c,p,b,g);c.bind(b.waist);
 for(const [a,w,h] of [[.75,.06,.075],[-.85,.052,.06]]){const q=g.at(a,.985,.042);c.block(q[0],q[1],q[2],w,h,.04,nut);c.block(q[0],q[1]+h*.3,q[2]+.0035,w+.006,h*.45,.042,umber);c.ball(q[0],q[1]+h*.1,q[2]+.026,.006,.006,.004,brass,6,4)}
 const t=g.at(.75,1.02,.05);for(const [d,h,m] of [[-.018,.05,pewter],[0,.062,brass],[.017,.045,pewter]])c.pipe([[t[0]+d,t[1]-.01,t[2]],[t[0]+d*1.2,t[1]+h,t[2]+.004]],.0035,m,5);
 // A watch on its chain.
 c.pipe(Array.from({length:9},(_,i)=>{const k=i/8,q=g.at(mix(-.75,-.12,k),1.0-.05*sin(PI*k),.03);return q}),.002,gilt,4,false);
}
function goggles(c,b,g){
 c.bind(b.head);
 const at=(a,y,o)=>g.at(a,y,o);c.pipe(Array.from({length:25},(_,i)=>{const a=i/24*tau,k=cos(a),q=at(a,mix(1.742,1.77,.5+.5*k),.031);q.push(.009,1);return q}),.009,umber,5,false);
 for(const s of [-1,1]){
  const from=count(c),r=.0275;
  c.body([[0,.001,.001],[0,r*1.1,r*1.1],[.008,r*1.16,r*1.16],[.012,r*1.02,r*1.02],[.022,r,r],[.024,r*.84,r*.84],[.019,r*.8,r*.8]],j=>j===2?gilt:brass,16,null,false);
  c.ball(0,.018,0,r*.8,.006,r*.8,lens,12,5);c.ball(-.008,.0235,.006,.006,.0018,.004,shade(0xffffff,1,.2,0,0,.35),6,3);
  for(let k=0;k<6;k++){const a=k*tau/6+.3;c.ball(r*1.1*sin(a),.012,r*1.1*cos(a),.0028,.0028,.0028,bronze,5,3)}
  place(c,from,[s*.0335,1.776,.083],[PI/2-.62,s*.28,0]);
 }
 c.pipe([[-.011,1.775,.108],[0,1.78,.112],[.011,1.775,.108]],.0055,brass,6,false);
}

// ---- Ezra, keeper of the tower -------------------------------------------------------
function turmwaechter(c,p,b,g){
 arms(c,p,b,[-1,1]);shirtcollar(c,p,b,cloth(0x8f9279));
 c.bind(b.chest);for(let j=0;j<4;j++)button(c,g,0,1.035+j*.055,.0075,bronze,.007);
 braces(c,b,g,leather(0x55301f));
 neckcloth(c,p,b,g,cloth(p.scarf),{turns:2,ends:.19});
 // A bell rope's end and the tower keys at the belt.
 belt(c,p,b,g);c.bind(b.waist);const k=g.at(.95,1.0,.03);
 c.pipe(Array.from({length:13},(_,i)=>{const a=i/12*tau;return [k[0]+.003*cos(a),k[1]-.034+.034*cos(a),k[2]+.034*sin(a)]}),.0026,iron,4,false);
 for(let i=0;i<4;i++){const z=k[2]+(i-1.5)*.016,l=.09+.02*(i%2);c.pipe([[k[0]+.004,k[1]-.064,z],[k[0]+.01,k[1]-.064-l,z*1.02]],.0034,iron,5);c.block(k[0]+.01,k[1]-.058-l,z+.009,.005,.018,.018,iron)}
 const patch=tweed(0x59604a);c.bind(b.chest);c.grid(3,3,(j,i)=>{const r=g.at(.68+i*.1,1.16+j*.03,.009);r.push(1);return r},patch,false,false);
}

// ---- Mott Gale, gas worker --------------------------------------------------------------
function gaswerker(c,p,b,g){
 arms(c,p,b);shirtcollar(c,p,b,cloth(0x7a6448));
 bibapron(c,p,b,g,leather(0x3f3a29),{medical:false});
 // Breathing mask hung round the neck: rubber snout, two brass filters, hoses.
 c.bind(b.chest);const rubber=leather(0x2b2d28),z=g.at(0,1.44,.03)[2];
 c.pipe(Array.from({length:17},(_,i)=>{const a=tau*i/16;return [.068*sin(a),1.512-.042*max(0,cos(a)),.07*cos(a)-.002]}),.0095,umber,5,false);
 c.ball(0,1.44,z,.05,.042,.034,rubber,14,8);c.ball(0,1.432,z+.028,.024,.021,.016,shade(rubber,1.4),10,6);
 for(let k=0;k<3;k++)c.pipe(Array.from({length:9},(_,i)=>{const a=(i/8-.5)*1.7;return [.03*sin(a),1.443-.012*k,z+.03+.012*cos(a)-.004*k]}),.0022,brass,4,false);
 for(const s of [-1,1]){const from=count(c);c.body([[0,.021,.021],[.004,.0265,.0265],[.03,.0265,.0265],[.034,.022,.022],[.036,.021,.021]],j=>j===2?bronze:brass,12);for(let k=0;k<5;k++)c.ball(.013*sin(k*1.256),.037,.013*cos(k*1.256),.003,.0015,.003,ink,5,2);place(c,from,[s*.05,1.425,z+.006],[PI/2-.35,s*.85,0]);
  c.pipe(Array.from({length:12},(_,i)=>{const t=i/11,q=g.at(s*mix(.5,1.05,t),mix(1.4,1.18,t),.034+.02*sin(PI*t));q.push(.0105+.0016*(i%2),i%2?1.1:.7);return q}),.011,rubber,6,false)}
 // A gas key through the belt, oil and soot over everything.
 c.bind(b.waist);const q=g.at(-1.0,1.0,.05);c.pipe([[q[0],q[1]+.09,q[2]],[q[0]-.012,q[1]-.14,q[2]+.01]],.009,iron,7);c.pipe([[q[0]-.035,q[1]+.09,q[2]-.03],[q[0]+.03,q[1]+.092,q[2]+.03]],.008,iron,6);
 soil(c,0,(x,y,Z)=>[.62*ramp(.58,.82,grain(x*1.3,y*1.2,Z*1.1)),cloth(0x2f261d)]);
}
function minehelmet(c,p,b){
 c.bind(b.head);const tin=shade(0x6b4a2e,1,.5,.35,1),tip=(x,y,z)=>[x,y-.09*(z+.01)+.002,z];
 const R=[[1.722,.093,.5],[1.72,.13,.55],[1.717,.139,.8],[1.722,.1395,1],[1.732,.112,.95],[1.745,.1035,1],[1.775,.101,1],[1.805,.089,1],[1.828,.068,1.02],[1.842,.04,1.04],[1.848,.001,1.04]];
 c.grid(10,26,(j,i,u)=>{const a=u*tau,[y,r,l]=R[j],dent=j>5?.013*exp(-(((a-.95)/.32)**2+((y-1.79)/.022)**2))+.011*exp(-(((a-4.3)/.4)**2+((y-1.8)/.025)**2)):0,k=1+.16*(j>0&&j<4?max(0,-cos(a))**2+.45*max(0,cos(a))**2:0);
  return [...tip((r-dent)*sin(a),y-(j>0&&j<4?.012*abs(sin(a))**2:0),(r*k-dent)*1.13*cos(a)-.006),l-dent*18]},j=>j<2?umber:tin);
 c.pipe(Array.from({length:21},(_,i)=>{const t=i/20,a=PI*t-PI/2;return tip(0,1.745+.1065*cos(a),-.006+.119*sin(a))}).map(q=>[q[0],q[1],q[2],.0055]),.0055,shade(tin,.7),5,false);
 c.pipe(Array.from({length:25},(_,i)=>{const a=i/24*tau;return tip(.1055*sin(a),1.744,.1055*1.13*cos(a)-.006)}),.0048,umber,4,false);
 // The lamp: brass drum, polished dish, burning gas.
 const from=count(c);c.body([[-.012,.017,.017],[0,.0225,.0225],[.024,.0235,.0235],[.027,.029,.029],[.031,.0295,.0295],[.032,.025,.025],[.02,.012,.012],[.019,.001,.001]],j=>j>4?gilt:brass,14,null,false);
 c.ball(0,.0265,0,.019,.0065,.019,bulb(0xffd58a,3.2),10,5);c.pipe([[0,.012,-.021],[0,.012,-.034],[0,-.006,-.036]],.0048,bronze,5);
 place(c,from,[0,1.774,.112],[PI/2-.12,0,0]);
}

// ---- Professor Starling ------------------------------------------------------------------
function astronom(c,p,b,g){
 // In his fights he carries more, so the trimmings are plainer.
 const fights=!!p.duet;
 arms(c,p,b,[-1,1]);const blue=p.outer,edge=p.edge,cream=cloth(0xdcd2b6);
 c.bind(b.chest);
 // Waistcoat and jabot in the opening of a coat with brass edges.
 c.grid(8,8,(j,i,u)=>{const y=mix(1.05,1.508,j/8),q=g.at((2*u-1)*(.16+.4*(j/8)),y,.0035);q.push(1-.3*(2*u-1)**4);return q},cloth(0x4a4034),false,false);
 for(let j=0;j<5;j++)button(c,g,0,1.08+j*.05,.0075,gilt,.007);
 for(const s of [-1,1]){
  const lap=(j,t)=>{const h=j/10,y=mix(1.04,1.505,h),w=.04+.42*ramp(0,.75,h)-.1*ramp(.82,1,h);return g.at(s*(.15+.36*h*h+t*w),y+t*.03*h,.007+.017*sin(PI*min(1,t+.12)))};
  c.grid(10,5,(j,i)=>{const q=lap(j,i/5);q.push([.6,.95,1,1.04,1.1,1.2][i]);return q},edge,false,s<0);
  c.pipe(Array.from({length:11},(_,j)=>lap(j,1)),.0038,brass,4,false);
  // Shoulder caps like the rim of an instrument.
  const l=b.sides[s<0?0:1];c.bind(l.arm);
  const round=fights?12:16;if(p.duet!=='stars')for(const [y,r,t] of [[1.452,.071,brass],[1.436,.0765,blue],[1.42,.0745,brass]])c.pipe(Array.from({length:round+1},(_,i)=>{const a=i/round*tau;return [s*.228+r*sin(a),y+.012*-s*sin(a),r*1.08*cos(a)]}),t===brass?.0036:.009,t,fights?4:5,false);
  c.bind(l.elbow);c.band(s*.232,.965,0,.062,.064,.005,brass,12);
  c.bind(b.chest);
 }
 // High collar, piped, standing open.
 const col=(j,u)=>{const a=.62+u*(tau-1.24),k=1-cos(a),e=ramp(0,.16,min(u,1-u)),r=[.07,.086,.098,.108,.104,.085,.07][j],y=[1.492,1.515,1.555,1.6+.012*k,1.606+.012*k,1.56,1.5][j];return [r*1.04*sin(a),mix(1.505,y,.3+.7*e)-.012*max(0,cos(a)),r*cos(a)-.01,[.6,.9,1,1.1,1.15,.5,.35][j]]};
 c.grid(6,22,(j,i,u)=>col(j,u),j=>j>4?cloth(0x33291f):edge,false,true);c.pipe(Array.from({length:23},(_,i)=>col(3,i/22).slice(0,3)),.0036,brass,4,false);
 ruffle(c,b,cream,fights?1:2,1.52);
 for(let k=0;k<5;k++){const s=(k-2)/2;strip(c,[[s*.012,1.5],[s*.032,1.46],[s*.04,1.41],[s*.03,1.355-.014*(1-abs(s))]].map(([x,y])=>vec(x,y,g.at(0,y,.018+.009*(1-abs(s)))[2])),.017,shade(cream,.8+.12*(k%2)+.06*(1-abs(s))))}
 // Lenses on chains.
 const glassy=(a,y,r,o=.034)=>{const q=g.at(a,y,o);c.pipe(Array.from({length:15},(_,i)=>{const e=i/14*tau;return [q[0]+r*sin(e)*cos(a),q[1]+r*cos(e),q[2]-r*sin(e)*sin(a)]}),.0036,brass,5,false);c.ball(q[0],q[1],q[2],r*.92*max(.5,cos(a)),r*.92,.004,lens,9,3);return q};
 if(!fights)for(const [a,y,r,A] of [[.5,1.21,.026,.9],[-.55,1.17,.022,-.95]]){glassy(a,y,r);c.pipe(Array.from({length:9},(_,i)=>{const t=i/8;return g.at(mix(A,a,t),mix(1.42,y+r,t),.03+.006*sin(PI*t))}),.0021,gilt,3,false)}
 c.pipe(Array.from({length:12},(_,i)=>{const t=i/11;return g.at(mix(-.62,.62,t),1.32-.055*sin(PI*t),.034)}),.0024,gilt,4,false);
 c.bind(b.waist);const q=g.at(-.7,1.0,.045);c.pipe([[q[0]-.05,q[1]+.02,q[2]-.02,.013],[q[0]+.01,q[1]-.005,q[2]+.01,.013],[q[0]+.012,q[1]-.006,q[2]+.011,.0165],[q[0]+.06,q[1]-.03,q[2]+.03,.0165]],.015,j=>j%2?brass:umber,9);
 for(const s of [-1,1])button(c,g,s*.34,1.02,.009,brass,.012);
}

// ---- Lucius Crabb, the masked player ------------------------------------------------------
function crabb(c,p,b,g){
 arms(c,p,b,[-1,1]);const cream=cloth(p.sleeve),mantle=cloth(p.cloak),dark=shade(mantle,.42),[R,L]=b.sides;
 // A player's ruff in deep folds, and a jabot under it.
 c.bind(b.chest);const lace=cloth(0xd9cdab);
 for(const back of [false,true])c.grid(3,back?33:55,(j,i,u)=>{const a=u*tau,w=sin(a*11)*.0125*j/3,r=.052+.0165*j;return [r*1.04*sin(a),1.532-.022*max(0,cos(a))+w-.004*j-(back?.003:0),r*cos(a)+.003,(back?.45:[.5,.8,1,1.12][j])*(1+w*22)]},lace,true,back);
 for(let k=0;k<5;k++){const s=(k-2)/2;strip(c,[[s*.012,1.5],[s*.036,1.46],[s*.046,1.41],[s*.036,1.345-.016*(1-abs(s))]].map(([x,y])=>vec(x,y,g.at(0,y,.016+.01*(1-abs(s)))[2])),.019,shade(lace,.78+.13*(k%2)+.06*(1-abs(s))))}
 // Doublet laced with brass.
 c.bind(b.chest);
 for(let j=0;j<6;j++)for(const s of [-1,1])c.pipe([g.at(-s*.09,1.04+j*.052,.012),g.at(s*.09,1.066+j*.052,.012)],.0022,gilt,3,false);
 belt(c,p,b,g);
 // Baldric over the right shoulder, with a buckle.
 strap(c,g,[[-1.0,1.497,.014],[-.62,1.42,.016],[-.1,1.26,.018],[.45,1.1,.018],[.95,1.03,.02]],nut,.021,.005,14);
 {const q=g.at(-.2,1.29,.028);c.pipe([[-.02,-.016],[.02,-.02],[.024,.02],[-.016,.024],[-.02,-.016]].map(([x,y])=>[q[0]+x,q[1]+y,q[2]]),.0034,brass,5,false)}
 // The cloak hangs from both shoulders, torn at the hem.
 const T0=1.42,at=(j,u,o=0)=>{const v=j/11,a=mix(T0,tau-T0,u),s=sin(a),k=cos(a),side=abs(s)**3,tear=.2*abs(sin(a*4.6+.4))**1.5+.06*sin(a*13),hem=.5+tear,f=(sin(a*9+v*2)+.5*sin(a*15-v*3))*ramp(.12,.9,v);
  const top=over(p,mix(1.2,3.9,min(1,v/.24)),a,.026+o),y=mix(top[1],hem,ramp(.2,1,v)**.85*(v>.2?1:0)),w=ramp(.2,.4,v);
  const x=mix(top[0],(.235+.1*v)*s*(1+.05*f)+o*s,w),z=mix(top[2],(.15+.17*v)*k*(1+.06*f)-.035*v+o*k,w),l=b.sides[s<0?0:1].arm.index;
  return [x,v>.2?y:top[1],z,(1+.24*f)*(o?.5:1),b.tails[s<0?0:1].index,.72*ramp(.3,1,v),l,.5*side*ramp(.05,.22,v)*(1-ramp(.3,1,v))]};
 c.bind(b.chest);c.grid(11,40,(j,i,u)=>at(j,u),mantle,false,true);c.grid(11,16,(j,i,u)=>at(j,u,-.008),dark,false,false);
 for(const e of [0,1])c.pipe(Array.from({length:12},(_,j)=>{const q=at(j,e);return [q[0],q[1],q[2],.006,1,...q.slice(4)]}),.006,shade(mantle,.8),4,false);
 // A rolled collar and the cord with two bosses that holds it.
 c.pipe(Array.from({length:17},(_,i)=>{const u=i/16,q=over(p,1.15,mix(1.0,tau-1.0,u),.03);return [q[0],q[1]+.012,q[2],.019*(.45+.55*sin(PI*u)),1+.2*sin(i*2.1)]}),.018,shade(mantle,.85),6);
 for(const s of [-1,1]){const q=over(p,1.6,s*.92,.034);c.ball(...q,.0145,.0145,.009,brass,9,5);c.ball(q[0],q[1],q[2]+.006,.0075,.0075,.006,gilt,7,4)}
 c.pipe(Array.from({length:11},(_,i)=>{const t=i/10*2-1,q=over(p,1.6+1.3*(1-t*t),t*.9,.036);return q}),.0042,gilt,5,false);
 // Lace falls over both hands.
 for(const l of [R,L]){c.bind(l.hand);const x=l.s*.232;for(const e of [0,1])c.grid(2,e?14:18,(j,i,u)=>{const a=u*tau,w=.0055*sin(a*7+e)*j,r=.034+.013*j-.004*e+w;return [x+r*sin(a),.905-.02*j-.012*e+.004*sin(a*7)*j,r*cos(a),(.7+.2*j)*(1+w*40)]},shade(cream,1.12),true,e===0)}
}
// A slim blade behind a basket of brass bows. Its point leads.
export function rapier(c,p,b){
 const x=-.232,z=.015,steel=shade(0xaeb6bb,1,.22,.95,1);c.bind(b.cane);
 c.body([[-.03,.0012,.0012],[.0,.0036,.0024],[.35,.0058,.0036],[.7,.0082,.005],[.775,.0095,.0062]].map(r=>[...r,z,x]),steel,6);
 c.body([[.768,.009,.009],[.774,.016,.016],[.782,.012,.012],[.79,.0105,.0105],[.88,.0115,.0115],[.9,.0095,.0095]].map(r=>[...r,z,x]),j=>j<3?brass:umber,7);
 for(let k=0;k<4;k++)c.band(x,.805+k*.02,z,.0118,.0118,.0026,gilt,6);
 c.ball(x,.914,z,.0165,.019,.0165,brass,10,6);c.ball(x,.934,z,.006,.006,.006,gilt,6,4);
 // Cup, long quillons and the knuckle bow.
 c.grid(4,16,(j,i,u)=>{const a=u*tau,[y,r]=[[.766,.008],[.764,.026],[.77,.041],[.782,.05],[.79,.052]][j];return [x+r*sin(a),y,z+r*cos(a),1+.12*cos(a*10)*(j>1)]},brass,true,false);
 c.grid(4,10,(j,i,u)=>{const a=u*tau,[y,r]=[[.768,.008],[.767,.025],[.773,.04],[.784,.049],[.79,.052]][j];return [x+r*sin(a),y,z+r*cos(a),.5]},bronze,true,true);
 c.pipe(Array.from({length:19},(_,i)=>{const a=i/18*tau;return [x+.052*sin(a),.79,z+.052*cos(a)]}),.0032,gilt,4,false);
 c.pipe([[x,.79,z-.085,.007],[x,.792,z-.05,.005],[x,.79,z,.006],[x,.792,z+.05,.005],[x,.785,z+.088,.007]],.005,brass,6);
 c.pipe([[x,.79,z+.05],[x,.82,z+.062],[x,.87,z+.056],[x,.908,z+.018]],.004,brass,5);
}
// The mask of the villain: white, long in the nose, open at the eyes and above the mouth.
function villain(c,b,f,g){
 c.bind(b.mask);const white=shade(0xeae3d0,1,.34,.02),X=.0318*f.w,Y=1.6812,m=12,n=20;
 const smooth=(x,y)=>{let z=0;for(const [u,v] of [[-.006,0],[.006,0],[0,.008],[0,-.008],[0,0]])z+=g.front(abs(x+u),y+v);return z/5};
 const at=(j,i,o=0)=>{const t=2*i/n-1,s=t<0?-1:1,k=abs(t),h=j/m,low=1.634-.03*ramp(.2,.75,k)+.02*ramp(.8,1,k),high=1.757-.016*k*k,Y0=mix(low,high,h);
  let x=k*.071*f.w*(1-.1*ramp(.75,1,h)),y=Y0;const r=Math.hypot((x-X)/.0155,(y-Y)/.0088);
  if(r<1.75&&r>.4){const q=(1+.75*(r-.4)/1.35)/r;x=X+(x-X)*q;y=Y+(y-Y)*q}
  const nose=exp(-((x/.0085)**2))*exp(-(((y-1.655)/.024)**2)),brow=exp(-(((y-1.703-.05*x)/.006)**2))*ramp(.006,.018,x)*(1-ramp(.05,.062,x)),cheek=exp(-(((x-.04)/.016)**2+((y-1.65)/.012)**2));
  return [s*x,y+g.shift(y),smooth(x,y)+.0062+o+.017*nose*max(.3,1-(y-1.64)*14)+.005*brow+.004*cheek+.0025*exp(-(((r-1.25)/.3)**2)),1-.16*ramp(.8,1,k)+.12*brow-.14*exp(-(((r-1.1)/.3)**2)),r]};
 const P=[0,-.0035].map(o=>Array.from({length:m+1},(_,j)=>Array.from({length:n+1},(_,i)=>at(j,i,o)))),wide=[1,4];
 c.weld=true;for(const back of [0,1])for(let j=0,k=wide[back];j<m;j+=k)for(let i=0;i<n;i+=k){const q=[P[back][j][i],P[back][j][i+k],P[back][j+k][i+k],P[back][j+k][i]];if(q.some(v=>v[4]<=.42))continue;if(back)q.reverse();c.quad(...q.map(v=>v.slice(0,4)),back?shade(white,.45):white)}c.weld=false;
 // Painted brows in an arch of contempt, red at the cheeks, a gilt rim.
 const on=(x,y,o=.0072)=>[x,y+g.shift(y),smooth(abs(x),y)+o];
 for(const s of [-1,1]){
  c.pipe([[.012,1.699,.5],[.024,1.709,1],[.04,1.7165,.9],[.056,1.708,.2]].map(([x,y,k])=>[...on(s*x,y,.0098),.0027*k]),.0026,ink,4,false);
  c.pipe(Array.from({length:15},(_,i)=>{const a=i/14*tau;return on(s*X+.0158*sin(a),Y+.009*cos(a),.0072)}),.0023,shade(0x2a2220),4,false);
  c.ball(...on(s*.046,1.648,.0095),.0085,.0085,.0016,shade(0xb4503c,1,.6),8,3);
  c.pipe([[.066,1.708],[.07,1.703]].map(([x,y])=>[s*x*f.w,y+g.shift(y),smooth(x*f.w,y)+.004]).concat([[s*.083,1.715,.0],[s*.088,1.72,-.03]]),.0026,cloth(0x5a231f),4,false);
 }
 c.pipe(Array.from({length:n+1},(_,i)=>P[0][0][i].slice(0,3)),.0018,gilt,4,false);
}
function playerhat(c,p,b){
 c.bind(b.head);const felt=tweed(p.hat),dark=shade(felt,.45),tip=(x,y,z)=>[x,y+.012-.13*(z+.01)+.09*x,z-.004];
 const brim=(j,a,o=0)=>{const t=j/5,r=mix(.094,.205,t),s=sin(a),k=cos(a),up=ramp(.1,1,s)*.085*t**1.6-.022*t*t*abs(k)+.012*t*sin(a*3+1)+.02*ramp(.2,1,-s)*t;return [...tip((r-.05*ramp(.2,1,s)*t*t)*s,1.732+up+o,r*1.1*k-.004),1+.1*sin(a*7+t*3)]};
 c.grid(5,28,(j,i,u)=>brim(j,u*tau,.003),j=>j===4?shade(felt,.8):felt,true,true);c.grid(5,24,(j,i,u)=>{const q=brim(j,u*tau,-.002);q[3]*=.6;return q},dark,true,false);
 c.pipe(Array.from({length:29},(_,i)=>brim(5,i/28*tau).slice(0,3)),.0042,shade(felt,.7),4,false);
 const R=[[1.732,.095],[1.75,.0965],[1.785,.0945],[1.815,.089],[1.836,.078],[1.842,.055],[1.832,.025],[1.83,.001]];
 c.grid(7,22,(j,i,u)=>{const a=u*tau,[y,r]=R[j],d=j>2&&j<6?.014*exp(-(((abs(Math.atan2(sin(a),cos(a)))-.75)/.3)**2)):0;return [...tip((r-d)*sin(a),y+.006*sin(a*2),(r-d)*1.13*cos(a)-.004),1-d*20]},felt);
 for(const [y,r,t] of [[1.743,.0058,umber],[1.754,.0058,umber]])c.pipe(Array.from({length:19},(_,i)=>{const a=i/18*tau;return tip(.0985*sin(a),y,.0985*1.13*cos(a)-.004)}),r,t,4,false);
 {const from=count(c);c.block(0,0,0,.03,.03,.006,brass);c.block(0,0,.0035,.018,.018,.003,umber);place(c,from,tip(-.055,1.749,.092),[0,-.5,0])}
 // The feather: a quill that sweeps over the crown and back, with frayed vanes.
 const plume=cloth(0x9a5530),Q=[vec(.092,1.76,.055),vec(.105,1.86,.05),vec(.06,1.95,-.02),vec(-.0,1.985,-.13),vec(-.03,1.95,-.245),vec(-.03,1.87,-.31)],curve=t=>{const u=t*(Q.length-1),i=min(Q.length-2,Math.floor(u)),r=u-i,a=Q[max(0,i-1)],B=Q[i],C=Q[i+1],D=Q[min(Q.length-1,i+2)];return vec().addScaledVector(a,-.5*r**3+r*r-.5*r).addScaledVector(B,1.5*r**3-2.5*r*r+1).addScaledVector(C,-1.5*r**3+2*r*r+.5*r).addScaledVector(D,.5*r**3-.5*r*r)};
 c.pipe(Array.from({length:15},(_,i)=>{const q=curve(i/14);return [q.x,q.y,q.z,.0034*(1-.8*i/14)]}),.003,shade(0xd8bf94),4);
 for(const s of [-1,1])for(const lay of [0,1])c.grid(18,2,(j,i)=>{const t=.06+.94*j/18,q=curve(t),A=curve(min(1,t+.02)).sub(curve(t-.02)).normalize(),N=vec().crossVectors(A,vec(.35,.2,1).cross(A)).normalize(),X=vec().crossVectors(A,vec(1,.1,.1)).normalize(),w=.052*sin(PI*min(1,.12+t*.82))**.7*(j%2?1:.72+.1*lay)*(lay?.8:1),e=i/2;
  q.addScaledVector(X,s*w*e).addScaledVector(A,-.035*e*e).x+=.012*e*e*(lay?-1:1)-.02*e*sin(t*3);return [...q.toArray(),(lay?.65:1)*(.75+.4*e)*(j%2?1.08:.86)]},plume,false,(s>0)===(lay===0));
}

// ---- Finn, the apprentice --------------------------------------------------------------------
function lehrling(c,p,b,g){
 arms(c,p,b,[-1,1]);shirtcollar(c,p,b,cloth(0xb9aa88));
 bibapron(c,p,b,g,cloth(0x8c8468),{medical:false});
 neckcloth(c,p,b,g,cloth(0x8a3a2c),{turns:1,r:.056,thick:.0105,ends:.08});
 soil(c,0,(x,y,z)=>[z>.12&&y<1.2?.65*ramp(.6,.84,grain(x*1.6,y*1.5,z)):0,cloth(0x3d352a)]);
 // A tin pail full of water. It keeps its balance on its own joint.
 c.bind(b.lamp);const X=.232,Z=.015,tin=shade(0x8b9293,1,.42,.7,1);
 c.pipe(Array.from({length:15},(_,i)=>{const a=(i/14-.5)*PI;return [X,.622+.205*cos(a),Z+.128*sin(a)]}),.0042,iron,5,false);c.pipe([[X,.826,Z-.035],[X,.828,Z+.035]],.0095,nut,7);
 c.body([[.36,.001,.001],[.361,.088,.088],[.37,.094,.094],[.44,.104,.104],[.445,.107,.107],[.452,.105,.105],[.56,.12,.12],[.565,.123,.123],[.572,.121,.121],[.632,.13,.13],[.64,.134,.134],[.642,.128,.128],[.6,.122,.122]].map(r=>[...r,Z,X]),j=>j===4||j===7?shade(tin,.75):tin,20,null,false);
 c.grid(2,18,(j,i,u)=>{const a=u*tau,r=[.001,.07,.1235][j];return [X+r*sin(a),.612+.002*sin(a*3+j),Z+r*cos(a),j?1:1.3]},shade(0x2f4a50,1,.08,.1),true,true);
 for(const s of [-1,1])c.ball(X,.622,Z+s*.131,.011,.011,.007,iron,7,4);
 c.bind(b.waist);const rag=cloth(0xa89a78);strip(c,[[-.62,1.02],[-.66,.94],[-.6,.84],[-.64,.77]].map(([a,y])=>vec(...g.at(a,max(.97,y),.035)).setY(y)),.032,rag,t=>.5+.6*t);
}

export const north={crabb,lehrling,souffleur,diva,maskenmacher,uhrmacherin,turmwaechter,gaswerker,astronom};

// What sits on heads and faces.
export function northwear(c,p,b,f,g){
 if(p.dock==='maskenmacher')halfmask(c,b,f,g);
 if(p.dock==='uhrmacherin')goggles(c,b,g);
 if(p.dock==='gaswerker')minehelmet(c,p,b);
 if(p.dock==='crabb'){playerhat(c,p,b);villain(c,b,f,g);c.bind(b.head);const drop=shade(0xe8d0bc,1.1,.12,.1);for(const [x,y] of [[-.03,1.728],[.012,1.735],[.038,1.72],[-.044,1.645],[.05,1.66]])c.ball(x,y+g.shift(y),g.front(abs(x),y)+.0008,.0019,.0032,.0014,drop,4,2)}
 if(p.dock==='turmwaechter'){c.bind(b.head);const wool=shade(0xe6e0d0,1,.95);for(const s of [-1,1]){const X=g.wide(1.67)*s;for(const [x,y,z,r] of [[.013,1.671,.002,.0135],[.017,1.68,-.004,.0095],[.019,1.664,-.004,.009],[.02,1.672,.008,.0085],[.024,1.67,-.001,.008]])c.ball(X+s*x,y,z,r,r*.95,r,wool,7,5)}}
 if(p.dock==='souffleur'){
  // The lenses light up from inside, they have their own joint.
  c.bind(b.lens);const z=g.front(.0318,1.68)+.0135,tealLens=shade(0x12a89a,1,.2,0,0,-1.5);
  for(const s of [-1,1])c.grid(3,14,(j,i,u)=>{const a=u*tau,r=[.001,.4,.8,1][j];return [s*.0325+r*.0188*cos(a),1.676+r*.0182*sin(a),z+.002*(1-r*r)-.0045*abs(cos(a))*r]},tealLens,true,true);
 }
 if(p.dock==='diva'){c.bind(b.head);for(const s of [-1,1]){const X=g.wide(1.65)*s+s*.006;c.pipe([[X,1.645,-.003],[X+s*.002,1.632,-.003]],.0012,gilt,4,false);c.ball(X+s*.002,1.623,-.003,.0048,.0095,.0048,shade(0xd8b05c,1.1,.25,.6),7,5)}}
}

// ---- Hair -------------------------------------------------------------------------------------
// The crown is a nest of its own: tufts that start all over it and lean each their own way.
export function nest(c,base,rnd,tint,n,long,high){
 for(let i=0;i<n;i++){const a=i*2.4,r=.078*Math.sqrt((i+.5)/n),h=high*(.8+.5*rnd()),e=a+.5+1.1*rnd(),l=long*(.85+.5*rnd()),C=vec(r*sin(a),1.798-r*r*3.4,r*1.15*cos(a)-.012),to=(k,y,t)=>C.clone().add(vec(k*l*sin(t),h*y,k*l*cos(t)));
  strand(c,[C,to(.35,.75,e),to(.95,1,e),to(1.5,.45,e+.4),to(1.6,-.3,e+.7)],.0165,.009,shade(base,tint()*1.05),6)}
}
export const northWigs={
 // Dark, wet with sweat, down to the collar.
 crabb(o){
  const {c,g,base,rnd,tint,lock}=o;whorl(c,g,shade(base,.8),14,.003,.009);
  for(let r=0;r<2;r++)for(let i=0;i<13;i++){const a=mix(1.12,tau-1.12,(i+.5*r)/12.5),k=a>PI?a-tau:a,y=1.735-.02*r,e=1.555-.03*rnd()+(abs(k)<1.5?.045:0),d=.24*(rnd()-.5),q=.013+.008*rnd()+.013*exp(-(((abs(k)-1.58)/.25)**2));lock([[k,y,.004],[k+d*.3,mix(y,e,.35),q],[k-d*.4,mix(y,e,.65),q+.004],[k+d*.7,mix(y,e,.88),q],[k+d,e,q+.016*rnd()]],.0175,tint(),.0065,4)}
  for(const [a,e,l] of [[-.5,-.85,.05],[.42,.75,.042],[.1,.2,.03]])lock([[a,1.76,.004],[mix(a,e,.5),1.752-l*.4,.009],[e,1.752-l,.003]],.006,1.1,.0035,5);
  moustache(o,0x2c201c,.03,-.003);
 },
 // Brown curls in every direction.
 souffleur({c,g,base,rnd,tint,lock}){
  whorl(c,g,base,16,.01,.016);
  for(let r=0;r<3;r++)for(let i=0;i<12;i++){const a=mix(1.0,tau-1.0,(i+.5*(r%2))/11.5),k=a>PI?a-tau:a,y=1.79-.05*r-.008*rnd(),e=max(abs(k)<1.75?1.675:1.592,y-.066),d=(rnd()-.5)*.4,o=.02+.014*rnd();
   lock([[k,y,.006],[k+d*.5,mix(y,e,.3),o],[k+d*1.2,mix(y,e,.68),o+.006],[k+d*.9,e,o*.8],[k-d*.1,e-.004,o+.014]],.0175,tint(),.0085,5)}
  for(let i=0;i<12;i++){const a=mix(-1.05,1.05,i/11),d=.2+.2*rnd();lock([[a-.14,1.782,.006],[a,1.785,.026+.01*rnd()],[a+d*.6,1.768-.01*rnd(),.034],[a+d,1.744-.014*rnd(),.026],[a+d*.75,1.728-.012*abs(a),.014]],.0142,tint()*1.05,.008,6)}
  for(let i=0;i<20;i++){const a=i*tau/20+.2*rnd(),q=.03+.024*rnd(),s=i%2?1:-1;lock([[a,1.798,.008],[a+s*.18,1.804,q],[a+s*.42,1.797,q+.014],[a+s*.6,1.782-.01*rnd(),q+.008],[a+s*.55,1.77,q+.016]],.0165,tint()*1.08,.008,6)}
  nest(c,base,rnd,tint,17,.034,.022);
  for(const s of [-1,1])for(let i=0;i<4;i++)lock([[s*(1.2-.03*i),1.71-.014*i,.004],[s*(1.13+.03*i),1.69-.012*i,.016],[s*(1.18-.05*i),1.668-.012*i,.008]],.0095,tint(),.005,5);
 },
 // Piled high, one grey wave from the brow into the roll, roses of hair behind.
 diva({c,p,b,g,base,rnd,tint,lock}){
  const P=(a,y,o,h=0)=>{const q=g.at(a,min(y,1.8075),o);return vec(q[0],q[1]+h,q[2])},line=a=>{const k=abs(a);return k<.9?1.764-.008*k:mix(1.757,1.7,ramp(.9,1.35,k))},grey=shade(0x9fb0b4,.85,.6,0,5);
  whorl(c,g,shade(base,.75));
  for(let r=0;r<2;r++)for(let i=0;i<17;i++){const u=(i+.5*r)/16.5,a=mix(-1.3,1.3,u),s=Math.sign(a)||1,k=abs(a),v=.009*r,d=.03*(rnd()-.5),old=a>.12&&a<.55||a<-.75&&a>-.95;
   strand(c,[P(a+d,line(a),.002),P(a*1.05+.12,mix(1.784,1.74,ramp(.7,1.3,k)),.034-v,.008),P(a*1.2+.16,mix(1.803,1.77,ramp(.6,1.3,k)),.044-v,mix(.032,.008,ramp(.5,1.3,k))),P(s*mix(1.35,1.75,k/1.3),mix(1.806,1.785,k/1.3),.036-v,mix(.045,.018,k/1.3)),P(s*mix(2.3,2.5,k/1.3),1.79,.036-v,.032),P(s*2.95,1.78,.024,.02)],.0168,.0095,old?shade(grey,.85+.3*rnd()):shade(base,tint()),8)}
  for(let r=0;r<2;r++)for(let i=0;i<14;i++){const a=mix(1.38,tau-1.38,(i+.5*r)/13.5),k=a>PI?a-tau:a,y=abs(k)<1.9?1.69:1.625,S=Math.sign(k);lock([[k,y,.003],[mix(k,PI*S,.12),y+.034,.022+.004*r],[mix(k,PI*S,.35),1.728,.03+.004*r],[mix(k,PI*S,.62),1.77,.03]],.018,tint()*.96,.008,5)}
  // Three roses of rolled hair, the biggest on top.
  for(const [A,C,R] of [[vec(-.1,.85,-.5),vec(-.012,1.838,-.055),1.05],[vec(-.75,.45,-.45),vec(-.07,1.795,-.075),.8],[vec(.6,.4,-.7),vec(.055,1.79,-.095),.8],[vec(-.1,.0,-1),vec(-.01,1.735,-.13),.75]]){
   A.normalize();const X=vec().crossVectors(A,vec(0,.2,1)).normalize(),Y=vec().crossVectors(A,X),on=(a,r,h)=>C.clone().addScaledVector(X,cos(a)*r*R).addScaledVector(Y,sin(a)*r*R).addScaledVector(A,h*R);
   for(const [n,q,h,w] of [[7,.044,.002,.019],[5,.022,.024,.0165]])for(let i=0;i<n;i++){const a=i*tau/n+h*20;strand(c,[on(a-.5,q*.7,h-.016),on(a-.1,q*1.05,h+.012),on(a+.4,q*1.18,h+.015),on(a+.95,q,h+.001),on(a+1.25,q*.7,h-.018)],w*R,.011,shade(base,tint()*1.08),6,v=>v.clone().sub(C).addScaledVector(A,.03),t=>.45+.65*sin(PI*min(1,t*1.05)))}
   c.ball(...C.clone().addScaledVector(A,.008*R).toArray(),.032*R,.028*R,.03*R,shade(base,.5),8,5);
  }
  // A brass comb and what falls loose beside the face.
  for(const [x,y,z] of [[-.098,1.765,-.03],[-.104,1.742,-.035]])c.ball(x,y,z,.008,.008,.008,brass,7,5);c.pipe(Array.from({length:11},(_,i)=>{const a=i/10*tau;return [-.106,1.722+.013*cos(a),-.032+.011*sin(a)]}),.0024,gilt,4,false);
  for(const s of [-1,1])for(const [a,y,l,o] of [[1.1,1.72,.095,.018],[1.22,1.7,.13,.014],[1.0,1.735,.055,.018]])lock([[s*a,y,.006],[s*(a+.09),y-l*.25,o+.008],[s*(a-.05),y-l*.5,o-.002],[s*(a+.09),y-l*.75,o+.008],[s*(a-.02),y-l,o]],.0062,1.1,.0042,9);
  for(let i=0;i<5;i++){const a=2.5+i*.32;lock([[a,1.628,.006],[a+.07,1.598,.016],[a-.06,1.568-.02*rnd(),.012],[a+.04,1.545,.02]],.0072,tint(),.0045,6)}
 },
 maskenmacher({c,g,base,rnd,tint,lock}){
  whorl(c,g,base,18,.008,.016);
  for(let r=0;r<2;r++)for(let i=0;i<14;i++){const h=i/13,a=mix(-1.15,1.15,h),s=Math.sign(a)||1,k=abs(a),q=.022+.012*rnd()-.004*r;
   lock([[a,mix(1.77,1.71,ramp(.7,1.15,k)),.003],[a*1.1+.1,mix(1.788,1.74,k/1.15),q+.006],[a*1.35+.15*(rnd()-.3),mix(1.804,1.765,k/1.15),q+.008],[s*mix(1.7,2.1,k/1.15),mix(1.803,1.76,k/1.15),q],[s*2.75,mix(1.77,1.7,k/1.15),.018]],.0165,tint(),.0085,7)}
  for(let i=0;i<16;i++){const a=mix(1.3,tau-1.3,i/15),k=a>PI?a-tau:a,y=abs(k)<1.8?1.7:1.66,S=Math.sign(k);lock([[k,y,.004],[mix(k,PI*S,.35),mix(y,1.665,.4),.022],[mix(k,PI*S,.7),1.652,.024],[PI*S*.985,1.645,.024]],.016,tint()*.95,.0075,5)}
  // Curls that hang into the brow and round the ear.
  for(const [a,e,y,l] of [[-.35,-.75,1.785,.075],[-.2,-.5,1.79,.055],[-.6,-1.0,1.78,.1],[.05,-.12,1.79,.05],[.25,.55,1.787,.04],[-.8,-1.14,1.765,.11],[.6,.95,1.775,.05],[-1.05,-1.2,1.75,.1]])lock([[a,y,.008],[mix(a,e,.35),y-.004,.032],[mix(a,e,.8),y-l*.5,.028],[e,y-l*.85,.014],[e+.12,y-l,.02]],.0105,tint()*1.08,.006,8);
  for(let i=0;i<9;i++){const a=rnd()*tau,q=.03+.02*rnd();lock([[a,1.795,.01],[a+.25,1.804,q],[a+.55,1.795,q+.01],[a+.75,1.78,q]],.012,tint()*1.08,.006,5)}
  // Tied with a dark ribbon, the tail curls on the collar.
  c.ball(0,1.642,-.118,.017,.014,.015,cloth(0x2a3448),8,5);for(const s of [-1,1])strand(c,[vec(0,1.642,-.128),vec(s*.03,1.655,-.137),vec(s*.045,1.636,-.132)],.011,.004,cloth(0x2a3448),5,()=>vec(0,0,-1));
  for(let i=0;i<11;i++){const a=i*tau/11,r=.012;strand(c,[vec(r*sin(a)*.6,1.64,-.122+r*.5*cos(a)),vec(r*1.7*sin(a),1.605,-.138+r*cos(a)),vec(r*1.5*sin(a+.7),1.565,-.14+r*cos(a+.7)),vec(r*1.9*sin(a+1.3),1.53-.016*rnd(),-.146+r*1.4*cos(a+1.3))],.0088,.006,shade(base,tint()),6,q=>vec(q.x,0,q.z+.138))}
 },
 // Blue-grey, brushed back under the goggles into a bun.
 uhrmacherin({c,g,base,rnd,tint,lock}){
  whorl(c,g,base);
  for(let r=0;r<2;r++)for(let i=0;i<17;i++){const u=(i+.5*r)/16.5,a=mix(-1.3,1.3,u),s=Math.sign(a)||1,k=abs(a),v=.005*r;lock([[a+.12,mix(1.772,1.705,ramp(.5,1.3,k)),.003],[a*1.02+.05,mix(1.776,1.728,ramp(.4,1.3,k)),.024-v],[a*1.15,mix(1.792,1.76,k/1.3),.029-v],[s*mix(1.3,1.8,k/1.3),mix(1.805,1.785,k/1.3),.026-v],[s*2.6,mix(1.803,1.775,k/1.3),.022]],.016,tint(),.008,7)}
  // Two waves low over the temples, as in the picture.
  for(const s of [-1,1])for(let i=0;i<7;i++){const h=i/6;lock([[s*.1,1.79-.004*i,.012],[s*mix(.42,.55,h),mix(1.752,1.785,h),.029],[s*mix(.85,.95,h),mix(1.722,1.77,h),.032],[s*1.35,mix(1.695,1.75,h),.028],[s*2,mix(1.68,1.735,h),.024],[s*2.7,1.71,.022]],.0135,tint()*1.08,.0075,8)}
  for(let i=0;i<15;i++){const a=mix(1.45,tau-1.45,i/14),k=a>PI?a-tau:a,S=Math.sign(k);lock([[k,abs(k)<1.9?1.69:1.625,.003],[mix(k,PI*S,.3),1.68,.02],[mix(k,PI*S,.65),1.725,.024],[mix(k,PI*S,.85),1.755,.024]],.018,tint()*.95,.0075,5)}
  const Y=1.772,Z=-.125;c.ball(0,Y,Z,.034,.032,.026,shade(base,.55),9,6);
  for(const [n,R,h] of [[11,.04,0],[7,.02,.02]])for(let i=0;i<n;i++){const a=i*tau/n;strand(c,[[R*.6,-.012],[R*1.05,.014],[R*1.15,.012],[R*.8,-.012]].map(([r,q],k)=>vec(r*cos(a+k*.5),Y+r*sin(a+k*.5),Z-q-h)),.017,.009,shade(base,tint()),6,q=>vec(q.x,q.y-Y,q.z-Z-.02))}
  c.pipe([[-.05,Y+.03,Z-.01,.002],[.055,Y-.02,Z-.02,.0026]],.0024,brass,5);
  for(const s of [-1,1])lock([[s*1.18,1.71,.01],[s*1.24,1.685,.02],[s*1.14,1.655,.012],[s*1.24,1.632,.02]],.005,1.1,.0035,7);
 },
 // Thin, greenish grey, uncombed.
 turmwaechter({c,g,base,rnd,tint,lock}){
  whorl(c,g,shade(base,.9),16,.003,.009);
  for(let i=0;i<17;i++){const a=mix(-1.0,1.0,i/16),s=Math.sign(a)||1,d=.3*(rnd()-.5);lock([[a,1.784-.02*max(0,abs(a)-.5),.001],[a*1.2+d*.4,1.798,.011+.006*rnd()],[a*1.8+d,1.805,.013],[s*2.4+d,1.797,.014+.01*rnd()]],.0125,tint(),.0055,5)}
  for(let r=0;r<2;r++)for(let i=0;i<17;i++){const a=mix(1.25,tau-1.25,(i+.5*r)/16.5),k=a>PI?a-tau:a,y=1.775-.05*r,e=max(abs(k)<1.75?1.69:1.592,y-.08),d=.3*(rnd()-.5),o=.013+.008*rnd();lock([[k,y,.006],[k+d*.4,mix(y,e,.4),o],[k+d,mix(y,e,.8),o+.003],[k+d*1.6,e-.006,o+.012*rnd()],[k+d*2,e-.016,o+.02*rnd()]],.0135,tint(),.006,5)}
  for(const s of [-1,1])for(let i=0;i<8;i++){const y=1.70+.012*i,a=1.2+.1*(i%3);lock([[s*a,y,.006],[s*(a+.12),y+.006,.022],[s*(a+.22),y-.012+.02*rnd(),.04+.01*rnd()],[s*(a+.3),y-.03+.03*rnd(),.055+.014*rnd()]],.008,tint()*1.08,.004,5)}
  for(const [a,e] of [[-.25,-.62],[.12,.5],[.35,.8]])lock([[a,1.788,.004],[mix(a,e,.4),1.782,.018],[mix(a,e,.8),1.755,.018],[e,1.728,.01]],.006,1.05,.0035,7);
 },
 gaswerker(o){
  const {c,b,rnd,tint,lock,crop}=o;crop(3,.05,.0135,.006);
  // Broad sideburns and a moustache with turned-up ends.
  for(const s of [-1,1])for(let r=0;r<2;r++)for(let i=0;i<9;i++){const y=1.708-i*.0115,a=1.2-.035*i-.09*r;lock([[s*(a+.08),y,.002],[s*a,y-.006,.012+.004*rnd()],[s*(a-.09),y-.02,.012],[s*(a-.12),y-.032,.006+.006*rnd()]],.0098,tint()*(.95+.2*r),.0055,5)}
  moustache(o,0xe2dcc8,.037,.001);moustache(o,0xe8e2d2,.03,.007);
  const {f,g}=o,white=shade(0xe6e0cf,.85,.7,0,5);c.bind(b.head);
  for(const s of [-1,1])for(let k=0;k<2;k++)strand(c,[[.022,1.628,.008],[.036,1.62,.01],[.05,1.6225+.002*k,.014],[.058,1.632+.003*k,.02],[.056,1.64,.024]].map(([x,y,q])=>vec(s*x,y+g.shift(y),g.front(s*min(x,.05),y)+q)),.0058-.001*k,.0045,shade(white,1-.12*k),7,q=>vec(q.x*.5,.2,1),t=>1-.75*t);
 },
 // A storm of white hair, brushed by nothing but the night wind on the observatory.
 astronom(o){
  const {c,p,base,rnd,lock,g}=o,tint=()=>rnd()<.28?.62+.2*rnd():.9+.28*rnd();
  whorl(c,g,base,18,.008,.02);
  for(const s of [-1,1])for(let i=0;i<10;i++){const e0=s>0?.31:0,h=(i*.618+e0)%1,a=mix(1.34,2.8,(i*.377+e0*2)%1),y=max(mix(1.66,1.785,h),1.735-.075*ramp(1.6,2.1,a)),L=.085+.05*rnd(),lift=(h-.35)*.075,turn=.25+.25*rnd();
   for(let k=0;k<(p.spare?1:2);k++){const l=L*(.72+.4*rnd()),e=(k-.5)*.08,v=(k-.5)*.03+.014*(rnd()-.5);lock([[s*a,y,.004],[s*(a+turn*.3+e*.4),y+lift*.5+v*.3,l*.42],[s*(a+turn*.75+e),y+lift*1.05+v,l*.8],[s*(a+turn*1.05+e*1.4),y+lift*.9+v*1.6-.01,l*1.05],[s*(a+turn*1.0+e*1.6),y+lift*1.2+v*2.2+.008,l*1.2]],.0145+.004*rnd(),tint(),.007,4)}}
  for(let i=0;i<13;i++){const a=mix(-1.05,1.05,i/12),l=.03+.045*rnd(),d=.35*(rnd()-.5);lock([[a,1.776-.02*max(0,abs(a)-.5),.002],[a*1.05+d*.3,1.795,l*.6+.01],[a*1.25+d,1.806,l+.012],[a*1.5+d*1.7,1.8+.007*rnd(),l*1.35+.014],[a*1.7+d*2.2,1.806,l*1.55+.02]],.0165,tint()*1.04,.0075,5)}
  for(let i=0;i<12;i++){const a=PI+(i-5.5)*.28,q=.03+.03*rnd();lock([[a,1.78,.01],[a+.06,1.735,q],[a+.2*(rnd()-.5),1.675,q+.012],[a+.35*(rnd()-.5),1.625,q+.008],[a+.4*(rnd()-.5),1.59-.02*rnd(),q+.03]],.0175,tint()*.95,.008,4)}
  nest(c,base,rnd,tint,p.spare?4:7,.055,.03);
  beard(o,p.beard,.044,.0125,2);moustache(o,p.beard,.031,.012);
 }
};
