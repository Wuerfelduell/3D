// The people of case 9: Bram Okes, and Professor Starling once with his burning
// glass and once as what the fallen star has made of him. Clothes, hair, what
// they fight with, and how. Shapes follow the original portraits.
import {PI,sin,cos,tau,abs,max,min,exp,shade,brass,gilt,bronze,iron,pewter,cloth,leather,bulb,mix,ramp,clamp,vec} from './cast-mesh.js';
import {strap,strip,over,place,count,soil,grain,sleeve,flesh} from './cast-outfit.js';
import {shirtcollar,bibapron,beard,moustache} from './cast-harbour.js';
import {north,northWigs} from './cast-north.js';
import {cape} from './cast-bells.js';
import {strand,whorl} from './cast-heads.js';

const umber=leather(0x3a2519),steel=shade(0xaeb6bb,1,.24,.95,1);
// Light that can be put out, see kindled() in cast-mesh.js.
const teal=k=>shade(0x22c9b8,.35,.3,0,0,-k);
const arms=(c,p,b)=>{for(const l of b.sides)sleeve(c,p,b,l)};

// ---- Bram Okes, slaughterer ----------------------------------------------------------
function bram(c,p,b,g){
 arms(c,p,b);shirtcollar(c,p,b,cloth(0xc9b994));
 // The open shirt shows some chest.
 c.bind(b.chest);c.grid(5,8,(j,i,u)=>{const y=mix(1.36,1.505,j/5),q=g.at((2*u-1)*mix(.05,.33,j/5),y,.0105);q.push(1-.25*(2*u-1)**4);return q},flesh(p,.82),false,false);
 const hide=leather(0x54301c),from=count(c);bibapron(c,p,b,g,hide,{medical:false});
 // Broad square buckles on both straps, and a second belt that carries the tools.
 c.bind(b.chest);for(const s of [-1,1]){const q=g.at(s*.5,1.334,.036);c.pipe([[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]].map(([X,Y])=>[q[0]+X*.024,q[1]+Y*.021,q[2]]),.0045,brass,4,false);c.block(q[0],q[1],q[2]+.001,.006,.044,.004,brass)}
 c.bind(b.waist);c.grid(2,26,(j,i,u)=>{const q=g.at(u*tau,1.005+j*.019,[.026,.033,.026][j]);q.push([.7,1,.75][j]);return q},umber);
 let q=g.at(.12,1.024,.045);c.pipe([[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]].map(([X,Y])=>[q[0]+X*.027,q[1]+Y*.024,q[2]]),.005,brass,4,false);
 // Sharpening steel on a ring, two knives in one sheath.
 q=g.at(-1.05,1.0,.055);c.body([[-.25,.002,.002],[-.235,.0065,.0065],[-.03,.0085,.0085],[-.026,.0165,.0165],[-.014,.0165,.0165],[-.008,.012,.012],[.075,.0145,.0145],[.085,.008,.008]].map(([y,r,d])=>[q[1]+y,r,d,q[2]+.0,q[0]]),j=>j<3?steel:j<5?brass:umber,7);
 q=g.at(1.05,1.0,.055);c.body([[-.23,.004,.004],[-.2,.02,.009],[-.02,.03,.013],[.0,.031,.014]].map(([y,r,d])=>[q[1]+y,d+.006,r,q[2],q[0]]),leather(0x472a1a),8);
 for(const s of [-1,1])c.body([[-.004,.0085,.011],[.07,.0095,.0125],[.082,.011,.015],[.09,.004,.006]].map(([y,r,d])=>[q[1]+y+.006*s,r,d,q[2]+s*.014,q[0]]),leather(s<0?0x7a5232:0x2b1a12),6);
 // What does not wash out any more. It is old and brown, most of it low down.
 soil(c,from,(x,y,z)=>{const n=grain(x*1.1+.3,y*.8,z*1.1);return [z>.02?.82*ramp(.46+.2*ramp(.6,1.25,y),.66+.2*ramp(.6,1.25,y),n):.3*ramp(.6,.9,n),leather(0x24100b)]});
}

// ---- Starling's things ---------------------------------------------------------------
// Joints of their own for all that comes and goes in his fights. `loose` never
// takes part in the hand-over between two poses, see joints in cast.js.
export function starBones(j,p,base,sides,waist,chest){
 const [right,left]=sides,god=p.duet==='stars',own={};
 if(!god){own.hold=j(right.hand,-.232,.839,.015,'weapon');own.jar=j(left.hand,.232,.839,.015,'jar');own.lid=j(own.jar,.214,.76,.05,'lid');own.breath=j(own.jar,.205,.75,.055,'voice');
  own.jars=j(waist,0,1.0,0,'belt of jars');own.dusk=[j(chest,0,1.5,0,'shadow'),j(waist,0,1.0,0,'shadow')]}
 own.rays=[0,1,2].map(()=>j(base,0,0,0,'ray'));
 if(god){own.rings=[0,1].map(()=>j(chest,0,1.27,0,'ring'));own.lights=Array.from({length:5},()=>j(base,0,0,0,'light'))}
 own.loose=[own.jar,own.lid,own.breath,own.jars,...own.dusk||[],...own.rays,...own.rings||[],...own.lights||[]].filter(Boolean);
 return own;
}
// A beam from the origin down to y -1, stretched between two points by reach().
function ray(c,o,color,thin){
 c.bind(o);
 if(thin)for(const k of [0,PI])c.pipe(Array.from({length:9},(_,i)=>{const t=i/8,a=k+t*11,r=.5*sin(PI*min(1,t*1.1+.02));return [r*sin(a),-t,r*cos(a),.16*(1-.5*t)]}),.16,color,3,false);
 else{c.body([[-1,.02,.02],[-.9,.55,.55],[-.2,.8,.8],[0,.45,.45]].map(r=>[...r,0,0]),shade(color,.9),6,null,false);c.body([[-1,.01,.01],[-.75,1.5,.12],[-.1,1.9,.12],[0,.3,.12]].map(r=>[...r,0,0]),shade(color,.6),4,null,false)}
}
// The burning glass: turned handle, broad brass rim, and a piece of star in the lens.
export function starGear(c,p,b,g){
 const god=p.duet==='stars',sun=bulb(0xffd98a,3.4),cold=bulb(0x86f4e6,3);
 ray(c,b.rays[0],god?cold:sun,false);ray(c,b.rays[1],god?cold:bulb(0xfff0cf,2.4),true);ray(c,b.rays[2],god?cold:bulb(0xfff0cf,2.4),true);
 if(god)return;
 const x=-.232,z=.015,Y=.6,R=.082;c.bind(b.hold);
 c.body([[.676,.0065,.0065],[.715,.0125,.0125],[.725,.0095,.0095],[.76,.0105,.0105],[.85,.0135,.0135],[.905,.0115,.0115],[.915,.016,.016],[.928,.013,.013],[.934,.004,.004]].map(r=>[...r,z,x]),j=>j<3||j>5?brass:umber,8);
 for(let k=0;k<4;k++)c.band(x,.775+k*.032,z,.0132,.0132,.004,gilt,7);
 c.pipe(Array.from({length:19},(_,i)=>{const a=i/18*tau;return [x+R*sin(a),Y+R*cos(a),z,.0085]}),.0085,brass,6,false);
 for(const e of [-1,1])c.pipe(Array.from({length:14},(_,i)=>{const a=i/13*tau;return [x+(R-.009)*sin(a),Y+(R-.009)*cos(a),z+e*.006]}),.0026,gilt,3,false);
 for(let k=0;k<8;k++){const a=k*tau/8+.2;c.ball(x+(R+.009)*sin(a),Y+(R+.009)*cos(a),z,.0058,.0058,.005,gilt,4,2)}
 // The light sits in the middle of the lens and thins out to deep amber at the rim.
 for(const e of [-1,1])c.grid(3,14,(j,i,u)=>{const r=[R-.004,.052,.026,.001][j];return [x+r*sin(u*tau),Y+r*cos(u*tau),z+e*[.002,.008,.0105,.0115][j]]},j=>[shade(0x4a2f12,1,.12,.2,0,.15),shade(0xa8702a,1,.12,.1,0,.5),shade(0xffc76a,1,.12,0,0,1),bulb(0xfff0cc,2)][j],true,e<0);
 for(const e of [-1,1]){const at=(a,r,d)=>[x+r*sin(a),Y+r*cos(a),z+e*d];for(let k=0;k<5;k++){const a=k*tau/5+.3,w=.36;c.face(at(a-w,.014,.0135),at(a,k%2?.056:.042,.0125),at(a+w,.014,.0135),sun,e>0);c.face(at(a+w,.014,.0135),at(0,0,.021),at(a-w,.014,.0135),bulb(0xfff4d8,5),e>0)}}
 // Five white jars on the belt: what he took. And the one he holds at his ear.
 const glass=shade(0xe8e4d4,1.05,.28,.02,0,.1),wax=shade(0x7d3a2c,1,.5);
 const jar=(X,y,Z,k,lid=true)=>{c.body([[-.05,.018,.018],[-.045,.029,.029],[.012,.031,.031],[.03,.019,.019],[.036,.019,.019],[.04,.0225,.0225]].map(([h,r,d])=>[y+h*k,r*k,d*k,Z,X]),glass,lid?6:8);if(lid)c.body([[.036,.0235,.0235],[.047,.0245,.0245],[.058,.013,.013],[.062,.004,.004]].map(([h,r,d])=>[y+h*k,r*k,d*k,Z,X]),wax,6,null,false)};
 c.bind(b.jars);c.pipe(Array.from({length:15},(_,i)=>g.at(i/14*tau,1.015-.012*cos(i/14*tau),.032)),.0075,umber,3,false);
 [-1.5,-.95,.62,1.12,1.62].forEach((a,i)=>{const q=g.at(a,.955-.008*(i%2),.06);jar(...q,1);c.pipe([[q[0],q[1]+.03,q[2]],g.at(a,1.02,.034)],.0035,umber,3,false)});
 c.bind(b.jar);const [X,YY,Z]=[.205,.755,.055],from=count(c);jar(0,0,0,1.25,false);c.ball(0,.052,0,.02,.006,.02,bulb(0xbfe8e0,2.6),7,3);place(c,from,[X,YY,Z],[PI,0,0]);
 c.bind(b.lid);c.body([[-.012,.03,.03],[.002,.031,.031],[.014,.016,.016],[.019,.005,.005]].map(([y,r,d])=>[.7-y,r,d,Z,X]).reverse(),wax,8);
 // The voice that comes out: three wisps with something like a face between them.
 c.bind(b.breath);const pale=bulb(0xbfe8e0,1.7);
 for(let k=0;k<3;k++)c.pipe(Array.from({length:7},(_,i)=>{const t=i/6,a=k*2.1+t*3.4,r=.012+.05*t;return [X+r*sin(a),.7-.24*t,Z+r*cos(a),.008*(1-t)+.001]}),.006,pale,3,false);
 // Somebody else's shadow, worn like a coat.
 // Its torn hem and front edges smoulder: without them it is one more dark coat in the blue light of the dome.
 const night=shade(0x14121d,1,.95,0,2),hem=bulb(0x7a3cff,1.5),rim=bulb(0x6a34e0,.8),n=b.dusk[1].index;c.bind(b.dusk[0]);
 const at=(j,u,o=0)=>{const h=j/8,a=.22+.32*h+u*(tau-.44-.64*h),s=abs(sin(a)),w=(sin(a*8+h*3)+.6*sin(a*13-h*2))*.012*ramp(.15,.9,h),q=over(p,h*9.4,a,.03+.035*h+w+o),torn=j===8?.13*abs(sin(a*5.3)):0;return [q[0],q[1]-torn,q[2],(.9+w*22)*(o?.6:1),n,ramp(.3,.6,h)]};
 c.grid(8,22,(j,i,u)=>at(j,u),(j,i)=>j===8?hem:i===0||i===22?rim:night,false,true);c.grid(4,12,(j,i,u)=>at(j*2,u,-.012),night,false,false);
 c.pipe(Array.from({length:12},(_,i)=>{const a=.5+i/11*(tau-1);return [.1*sin(a),1.6-.075*max(0,cos(a))+.03*max(0,-cos(a)),.1*cos(a)-.02,.032*(.5+.5*sin(PI*i/11))]}),.03,night,4);
}

// ---- The demigod -----------------------------------------------------------------------
// The same coat, turned teal. What he took runs up both arms and into his chest.
function halbgott(c,p,b,g){
 north.astronom(c,p,b,g);cape(c,p,b,p.edge,{low:3.4,lined:false,lift:.012});
 for(const l of b.sides){const s=l.s,x=s*.232;c.bind(l.arm);
  for(let k=0;k<3;k++){const a0=[.35,1.5,-.75][k]*s,y1=[1.4,1.33,1.27][k];
   c.pipe(Array.from({length:10},(_,i)=>{const t=i/9,y=mix(.97,y1,t),a=a0+.32*sin(i*2.4+k*1.7)*(i%2?1:.55),r=.0725+.004*sin(t*PI);return [x+r*sin(a),y,(r+.004)*cos(a),.0044*(1-.6*t),1,l.elbow.index,1-ramp(1.085,1.2,y)]}),.004,teal(4.2),3,false)}
  c.bind(l.hand);for(let k=0;k<3;k++)c.pipe([[x+s*.0185,.878,.004+.012*(k-1)],[x+s*.019,.85,.012+.016*(k-1)],[x+s*.0165,.815,.018+.017*(k-1)]],.0021,teal(4),3,false)}
 // The star chart on his chest is a window now.
 c.bind(b.chest);const q=g.at(0,1.29,.045),disc=(r,z,t)=>c.ball(q[0],q[1],q[2]+z,r,r,.006,t,14,3);
 disc(.062,0,brass);disc(.05,.004,teal(2.6));c.pipe(Array.from({length:17},(_,i)=>{const a=i/16*tau;return [q[0]+.057*sin(a),q[1]+.057*cos(a),q[2]+.006]}),.006,gilt,4,false);
 for(const [a,r] of [[.2,.034],[1.4,.026],[2.3,.038],[3.5,.03],[4.4,.036],[5.4,.022]])c.ball(q[0]+r*sin(a),q[1]+r*cos(a),q[2]+.0095,.0032,.0032,.002,bulb(0xeafff8,3),4,2);
 for(let k=0;k<7;k++){const a=k*tau/7+.4,e=[[.066,0],[.095,.22],[.125,-.12],[.16,.16]].map(([r,d],i)=>{const h=1.29+r*cos(a+d),w=r*sin(a+d);return [...g.at(Math.asin(clamp(w/.19,-1,1)),h,.021),.0036*(1-.22*i)]});c.pipe(e,.003,teal(3.6),3,false)}
 // An armillary sphere hangs under it.
 const w=g.at(0,1.165,.045);for(const [X,Y] of [[1,0],[.35,1]])c.pipe(Array.from({length:12},(_,i)=>{const a=i/11*tau;return [w[0]+.026*sin(a)*(X||.4),w[1]+.026*cos(a),w[2]+.026*sin(a)*Y*.8]}),.0028,gilt,3,false);c.ball(...w,.008,.008,.008,teal(4),6,4);c.pipe([[w[0],w[1]+.026,w[2]],[q[0],q[1]-.06,q[2]]],.0018,gilt,3,false);
 // Two thin rings that turn round him, and five small lights.
 b.rings.forEach((o,n)=>{c.bind(o);const R=n?.56:.66;c.pipe(Array.from({length:41},(_,i)=>{const a=i/40*tau;return [R*sin(a),1.27,R*cos(a)]}),.0075,n?gilt:brass,3,false);
  for(let k=0;k<(n?3:4);k++){const a=k*tau/(n?3:4)+n;c.ball(R*sin(a),1.27,R*cos(a),.021-.004*(k%2),.021-.004*(k%2),.021-.004*(k%2),k%2?gilt:teal(3),6,4)}
  for(let k=0;k<6;k++){const a=k*tau/6+.1;c.pipe([[(R-.014)*sin(a),1.27,(R-.014)*cos(a)],[(R+.014)*sin(a),1.27,(R+.014)*cos(a)]],.0032,gilt,3,false)}});
 [0xffc23d,0xff5a7a,0xff7a1f,0x8a5cff,0x3fb8ff].forEach((t,n)=>{c.bind(b.lights[n]);c.ball(0,0,0,.026,.026,.026,bulb(t,2.6),6,4);for(const [X,Y] of [[1,0],[0,1]])for(const s of [-1,1])c.face([X*s*.07,Y*s*.07,0],[Y*.012,X*.012,0],[-Y*.012,-X*.012,0],bulb(t,1.6)),c.face([X*s*.07,Y*s*.07,0],[-Y*.012,-X*.012,0],[Y*.012,X*.012,0],bulb(t,1.6))});
}
// Brass over the left half of the face, an eyepiece where the eye was, and cracks with light in them.
function starface(c,p,b,g){
 c.bind(b.head);const at=(a,y,o=.006)=>{const q=g.at(a,y,o);return q};
 const top=u=>mix(1.762,1.735,u),low=u=>mix(1.652,1.668,u);
 c.grid(8,10,(j,i,u)=>{const y=mix(low(u),top(u),j/8),q=at(mix(.05,1.3,u),y,.0075);q.push(i===0||i===10||j===0||j===8?.7:1);return q},brass,false,false);
 c.pipe([...Array.from({length:9},(_,j)=>at(.05,mix(low(0),top(0),j/8),.009)),...Array.from({length:8},(_,i)=>at(mix(.05,1.3,(i+1)/8),top((i+1)/8),.009)),...Array.from({length:6},(_,j)=>at(1.3,mix(top(1),low(1),(j+1)/6),.009)),...Array.from({length:8},(_,i)=>at(mix(1.3,.05,(i+1)/8),low(1-(i+1)/8),.009))],.0026,gilt,4,false);
 const X=.0335,Y=1.6815,Z=g.front(X,Y)+.004,tube=(r0,z0,r1,z1,t,n=14)=>c.body([[z0,r0,r0],[z1,r1,r1]],t,n,([x,y,z,l])=>[X+x,Y-z,Z+y,l],false);
 tube(.0235,0,.0225,.014,bronze);tube(.019,.014,.018,.034,brass);tube(.0215,.03,.0215,.037,gilt);
 c.ball(X,Y,Z+.036,.0155,.0155,.006,bulb(0x17c2ae,1.5),12,4);
 for(const [a,y,r] of [[.92,1.722,.0135],[1.1,1.684,.0105]]){const q=at(a,y,.013);for(let k=0;k<6;k++){const e=k*tau/6;c.block(q[0]+r*sin(e)*cos(a),q[1]+r*cos(e),q[2]-r*sin(e)*sin(a),.005,.005,.004,gilt)}c.ball(...q,r*.85*max(.5,cos(a)),r*.85,.0045,bronze,7,2)}
 // Cracks: temple, cheek and down the neck.
 for(const e of [[[-.55,1.735],[-.7,1.715],[-.62,1.695],[-.86,1.672]],[[-.7,1.715],[-.98,1.722],[-1.15,1.705]],[[-.5,1.655],[-.68,1.64],[-.6,1.622],[-.8,1.606]],[[.35,1.645],[.5,1.63],[.42,1.612]]])c.pipe(e.map(([a,y],i)=>[...at(a,y,.0012),.0022*(1-.2*i)]),.002,teal(4.5),4,false);
 for(const [a,d] of [[-.9,.2],[.7,-.22],[1.5,.15]])c.pipe([1.585,1.565,1.545,1.525].map((y,i)=>{const e=a+(i%2?d:0);return [.0555*sin(e),y,.0555*cos(e)+.004,.0026]}),.0026,teal(4.5),4,false);
}
export const star={bram,halbgott,starling:(c,p,b,g)=>north.astronom(c,p,b,g)};
export function starwear(c,p,b,f,g){if(p.dock==='halbgott')starface(c,p,b,g)}
export const starWigs={
 starling:o=>northWigs.astronom(o),
 // Bald on top. From both temples dark hair runs back over the ears and curls at the nape.
 bram(o){
  const {rnd,tint,lock}=o,dark=o.p.beard,lit=(t,k)=>[16,8,0].reduce((s,n)=>s|min(255,Math.round((t>>n&255)*k))<<n,0);
  for(const s of [-1,1])for(let r=0;r<4;r++)for(let i=0;i<4;i++){const y=1.752-.022*r-.004*rnd(),a=1.18+.46*i;lock([[s*a,y-.012*i*.4,.003],[s*(a+.26),y-.004-.006*i,.0095],[s*(a+.52),y-.014-.007*i,.012],[s*(a+.76),y-.03-.009*i,.007+.005*rnd()]],.0165,tint(),.0055,6)}
  for(let i=0;i<13;i++){const a=PI+(i-6)*.17,d=.14*(rnd()-.5);lock([[a,1.7,.012],[a+d*.4,1.662,.019],[a+d,1.622,.016],[a+d*1.4,1.592-.012*rnd(),.024]],.0165,tint(),.008,5)}
  for(const s of [-1,1])for(let i=0;i<4;i++)lock([[s*(1.3-.03*i),1.712-.016*i,.003],[s*(1.24-.04*i),1.69-.016*i,.012],[s*(1.2-.05*i),1.668-.016*i,.007]],.0125,tint(),.006,4);
  beard(o,dark,.06,.0145,4);beard(o,lit(dark,1.25),.095,.015,2);moustache(o,lit(dark,1.3),.043,.02);moustache(o,dark,.036,.024);
 },
 // The same white storm, but now it stands: every strand points away from him.
 halbgott(o){
  const {c,p,base,rnd,g}=o,tint=()=>rnd()<.3?.66+.2*rnd():.92+.3*rnd(),mid=vec(0,1.7,-.01);
  whorl(c,g,base,18,.006,.018);
  for(let i=0;i<52;i++){const h=(i+.5)/52,a=i*2.39996,k=a%tau>PI?a%tau-tau:a%tau,front=1-ramp(.6,1.2,abs(k)),y=mix(1.632+.133*front,1.802,h),q=vec(...g.at(k,y,.003)),out=q.clone().sub(mid).normalize();out.y+=.32;out.normalize();
   const l=.075+.075*rnd()+.015*h,side=vec(rnd()-.5,rnd()-.3,rnd()-.5).multiplyScalar(.05);
   strand(c,[q,q.clone().addScaledVector(out,l*.35),q.clone().addScaledVector(out,l*.72).add(side),q.clone().addScaledVector(out,l*1.05).addScaledVector(side,1.8)],.0105+.004*rnd(),.006,shade(base,tint()),4)}
  beard(o,p.beard,.038,.014,2);moustache(o,p.beard,.031,.01);
 }
};

// ---- How they fight ----------------------------------------------------------------------
// Key poses as in cast.js: right hand, left hand (place, fingers, turn), then how he
// stands higher, bends, turns, tips his head, moves ahead and rises on his toes.
const lens0=[[-.1,1.4,.8,.05,.8,.62,.3],[.38,1.16,-.04,.3,-.4,.7,.8],[-.06,.2,.44,-.1,.15,0]],lens1=[[.02,1.24,.74,.45,.45,.8,.3],[.44,1.18,-.05,.6,-.1,.5,.8],[-.07,.18,.56,-.06,.13,0]];
// Up over the head, the glass catches the sky, and it comes down as sparks.
const fetch=s=>{const near=[s*.3,1.93,.02,s*.12,1,-.25,.4],far=[-s*.22,1.18,.42,-s*.05,.4,.95,.7];return s<0?[near,far,[.01,-.13,-.36,-.22,-.05,.025]]:[far,near,[.01,-.13,.36,-.22,-.05,.025]]};
const strew=(s,low)=>{const near=[s*.08,low?1.02:1.22,.8,-s*.05,low?-.45:-.05,1,.5],far=[-s*.42,1.22,-.02,-s*.4,-.2,.7,.7];return s<0?[near,far,[-.06,low?.32:.22,.42,-.12,.12,0]]:[far,near,[-.06,low?.32:.22,-.42,-.12,.12,0]]};
const rain=[-1,1,-1,1,-1].map((s,n)=>[[0,...(n?strew(-s,n>2):[])],[.42,...fetch(s)],[.48,...fetch(s)],[.56,...strew(s,n>1)],[.7,...strew(s,n>1)],[1]]);
const wide=[[-.5,1.86,.12,-.35,.93,.15,1.1],[.5,1.86,.12,.35,.93,.15,1.1],[.03,-.24,0,-.46,-.03,.06]],higher=[[-.36,1.99,.06,-.2,.98,.0,1.1],[.36,1.99,.06,.2,.98,.0,1.1],[.05,-.3,0,-.52,-.05,.08]],struck=[[-.3,.74,.64,-.05,-.7,.7,.7],[.3,.74,.64,.05,-.7,.7,.7],[-.15,.46,0,.24,.08,0]];
const fall=[[0],[.24,[-.5,1.2,.3,-.5,.2,.8,1.1],[.5,1.2,.3,.5,.2,.8,1.1],[-.03,.1,0,.1,0,0]],[.44,...wide],[.505,...higher],[.536,[-.34,1.5,.68,-.1,.2,1,.9],[.34,1.5,.68,.1,.2,1,.9],[-.04,.08,0,-.14,.04,.02]],[.57,...struck],[.74,...struck],[1]];
const reelOff=[[0],[.14,[-.3,.98,.36,-.1,-.4,.8,.4],[.1,1.44,.28,-.5,.8,.1,1.2,1],[-.1,.4,0,.28,0,0]],[.86,[-.3,.96,.36,-.1,-.4,.8,.4],[.1,1.42,.28,-.5,.8,.1,1.2,1],[-.12,.44,0,.32,0,0]],[1]];
const knee=[[0],[.35,[-.4,1.24,.38,-.3,.3,.9,1],[.4,1.2,.36,.3,.2,.95,1],[0,-.08,.05,-.2,-.02,0]],[.75,[-.26,.42,.36,-.1,-.85,.5,.5],[.19,.72,.32,-.35,-.5,.75,.6],[-.02,.3,.08,.3,.02,0]],[1,[-.25,.34,.36,-.1,-.8,.55,.5],[.18,.69,.3,-.35,-.55,.7,.6],[-.05,.42,.1,.42,.02,0]]];
export const lensing={
 ready:[[[0,[-.24,1.24,.38,.03,.86,.5,.3],[.31,1.12,.32,.1,.3,.95,.9],[-.01,.07,-.1,.02,0,0]]]],
 hurt:[[[0,[-.38,1.1,.22,-.3,.5,.8,.4],[.08,1.42,.3,-.5,.8,.2,1.2],[-.03,-.08,-.2,.12,-.06,0]]]],
 attack:[[[0],[.33,[-.44,1.42,.02,-.15,.97,.15,.3],[.22,1.24,.46,-.1,.4,.9,.8],[-.02,-.04,-.52,-.03,-.06,.01]],[.48,[-.46,1.45,-.04,-.15,.97,.05,.3],[.2,1.25,.47,-.1,.4,.9,.8],[-.02,-.07,-.62,-.03,-.08,.015]],[.56,...lens0],[.7,...lens0],[1]],
  [[0,...lens0],[.34,[.16,1.52,.32,.35,.9,.1,.3],[.4,1.1,.12,.3,-.1,.9,.8],[-.02,-.05,.5,-.05,-.04,.01]],[.48,[.2,1.56,.28,.4,.88,.0,.3],[.42,1.1,.08,.3,-.1,.9,.8],[-.02,-.08,.6,-.06,-.06,.015]],[.56,...lens1],[.7,...lens1],[1]]],
 voices:rain,
 // The jar goes up to his ear. He listens, his lips move with it, then he lets it out.
 song:[[[0],[.1,[-.3,1.0,.26,-.1,.6,.8,.3],[.24,.98,.2,-.3,-.7,.4,.9],[-.02,.1,.1,.14,0,0]],[.22,[-.32,1.02,.26,-.1,.6,.8,.3],[.2,1.54,.13,-.2,.97,-.05,1.3],[-.01,.02,.16,.05,0,0]],[.46,[-.34,1.04,.26,-.1,.6,.8,.3],[.19,1.55,.12,-.2,.97,-.05,1.3],[-.01,.0,.2,-.02,-.02,0]],[.5,[-.36,1.06,.24,-.1,.6,.8,.3],[.24,1.5,.02,.0,.95,-.2,1.3],[-.01,-.1,.34,-.12,-.06,.01]],[.57,[-.42,1.12,.02,-.3,.5,.7,.3],[.06,1.36,.78,-.05,.45,.9,1.5],[-.05,.2,-.4,-.16,.13,0]],[.72,[-.42,1.12,.02,-.3,.5,.7,.3],[.08,1.34,.76,-.05,.45,.9,1.5],[-.05,.18,-.36,-.12,.12,0]],[1]]],
 // The glass is held out until light comes. The other hand draws it off like yarn.
 harvest:[[[0],[.22,[-.1,1.48,.74,.05,.95,.3,.3],[.12,1.3,.6,-.3,.5,.8,.8],[-.03,.12,.26,-.12,.05,0]],[.48,[-.1,1.5,.76,.05,.95,.3,.3],[.04,1.4,.68,-.4,.5,.75,.8],[-.04,.16,.3,-.14,.07,0]],[.57,[-.14,1.5,.68,.05,.95,.3,.3],[.46,1.24,.0,.3,.3,.9,.8],[-.02,-.12,-.34,-.1,-.06,.01]],[.76,[-.14,1.48,.66,.05,.95,.3,.3],[.44,1.2,.04,.3,.3,.9,.8],[-.02,-.1,-.3,-.06,-.05,0]],[1]]],
 // Both hands reach down behind him, lift it over the shoulders and close it in front.
 mask:[[[0],[.26,[-.42,.98,-.06,-.3,-.5,-.6,.6],[.42,.98,-.06,.3,-.5,-.6,.6],[-.05,.18,0,.2,-.02,0]],[.5,[-.32,1.66,-.02,.35,.8,-.2,.6],[.32,1.66,-.02,-.35,.8,-.2,.6],[.01,-.14,0,-.26,0,.02]],[.76,[-.07,1.33,.3,.85,.35,.1,1.4,.8],[.07,1.29,.32,-.85,.35,.1,1.4,.8],[-.04,.16,0,.24,0,0]],[1]]],
 toll:[fall],open:[reelOff],down:[knee]
};
// Without the glass: upright, slow until it lands, and always the open palm.
const palm0=[[-.08,1.36,.82,.0,.95,.35,1.5],[.4,1.3,-.06,.5,.2,.6,.9],[-.03,.12,.44,-.08,.14,0]],palm1=[[-.42,1.3,-.06,-.5,.2,.6,.9],[.08,1.36,.82,.0,.95,.35,1.5],[-.03,.12,-.44,-.08,.14,0]];
const drawn=s=>{const near=[s*.42,1.4,.0,s*.1,.95,.1,1.4],far=[-s*.18,1.3,.5,-s*.05,.75,.7,1.1];return s<0?[near,far,[.01,-.06,-.48,-.06,-.06,.012]]:[far,near,[.01,-.06,.48,-.06,-.06,.012]]};
const aim=s=>s<0?palm0:palm1;
export const stellar={
 ready:[[[0,[-.36,1.16,.3,-.1,.25,.95,1.1],[.36,1.16,.3,.1,.25,.95,1.1],[.01,-.02,-.05,-.06,0,0]]]],
 hurt:[[[0,[-.4,1.2,.18,-.4,.4,.8,.9],[.14,1.44,.3,-.4,.85,.2,1.2],[-.02,-.12,-.2,.06,-.06,0]]]],
 attack:[-1,1].map((s,n)=>[[0,...(n?aim(-s):[])],[.34,...drawn(s)],[.48,...drawn(s)],[.56,...aim(s)],[.7,...aim(s)],[1]]),
 voices:rain,
 // Palm first, arm straight, and it stays there while the light goes through it.
 burn:[-1,1,0].map((s,n)=>{const both=[[-.13,1.34,.8,-.05,.95,.35,1.5],[.13,1.34,.8,.05,.95,.35,1.5],[-.05,.18,0,-.12,.15,0]],pull=[[-.34,1.36,.06,-.1,.95,.2,1.4],[.34,1.36,.06,.1,.95,.2,1.4],[.01,-.14,0,-.16,-.07,.02]],hit=s?aim(s):both,back=s?drawn(s):pull,before=[null,palm0,palm1][n];return [[0,...(before||[])],[.36,...back],[.49,...back],[.55,...hit],[.72,...hit],[1]]}),
 song:lensing.song,harvest:lensing.harvest,mask:lensing.mask,toll:[fall],open:[reelOff],
 // It leaves him, and what is left is an old man on one knee.
 down:[[[0],[.28,[-.5,1.36,.2,-.6,.5,.5,1.2],[.5,1.36,.2,.6,.5,.5,1.2],[.02,-.26,0,-.4,-.04,.03]],...knee.slice(2)]]
};
const floor=x=>max(.001,x);

// Moves all that has joints of its own. trace(bone,at,turn) gives a joint's place in the figure.
export function createHeavens(b,trace){
 const from=vec(),to=vec(),way=vec(),down=vec(0,-1,0),low=b.waist.quaternion.clone(),lit=[1,1,1,1,1];let left=5,worn=0,belt=1,dark=0;
 const reach=(o,thick,k)=>{o.position.copy(from);way.subVectors(to,from);const l=way.length();o.quaternion.setFromUnitVectors(down,way.divideScalar(l||1));o.scale.set(floor(thick*k),floor(l*k),floor(thick*k))};
 const tip=(bone,y,at)=>{trace(bone,at,low);at.add(way.set(0,-y,0).applyQuaternion(low))};
 return {
  lights(n){left=n},shadow(k){worn=clamp(k)},jars(k){belt=clamp(k)},
  update(action,n,F,t,dt,stance,knees){
   const [right,free]=b.sides,ease=k=>dt?1-exp(-dt*k):1;
   if(b.hold){
    b.jars.scale.setScalar(floor(belt));
    const sung=action==='song',up=sung?ramp(.08,.13,F)*(1-ramp(.86,.93,F)):0,open=sung?ramp(.24,.31,F)*(1-ramp(.76,.84,F)):0;
    b.jar.scale.setScalar(floor(up));b.lid.scale.setScalar(floor(1-open));b.breath.scale.set(floor(open*(1+.2*sin(t*9))),floor(open*(.55+.12*sin(t*7)+1.6*ramp(.5,.57,F)*(1-ramp(.66,.8,F)))),floor(open*(1+.2*cos(t*8))));b.breath.rotation.y=t*2.6;
    // The shadow is thrown on by the hands and falls off when nobody holds it.
    const thrown=action==='mask'?ramp(.36,.74,F):0;dark=thrown?max(thrown,dark):dark+(worn-dark)*ease(5);
    b.dusk[0].scale.setScalar(floor(dark));b.dusk[1].scale.set(floor(dark*(1+.03*sin(t*2.1))),floor(dark),floor(dark*(1+.03*cos(t*1.7))));b.dusk[1].rotation.set(.03*sin(t*1.6),.05*sin(t*1.1),.03*sin(t*1.9));
   }
   // A blow with light in it: from the glass, or straight out of the palm.
   const blow=action==='attack'||action==='burn',beam=blow?ramp(.5,.56,F)*(1-ramp(action==='burn'?.68:.62,action==='burn'?.76:.7,F)):0,both=action==='burn'&&n===2,side=action==='attack'?b.hold?right:n?free:right:n===1?free:right;
   if(beam){if(b.hold)tip(b.hold,.24,from);else trace(side.hand,from,low);if(both){trace(free.hand,to,low);from.lerp(to,.5)}to.copy(from);to.z+=action==='burn'?2.3:b.hold?1.15:1.3;to.y-=action==='burn'?.1:.22;to.x*=.3;reach(b.rays[0],(action==='burn'?.05:.026)*(1+.18*sin(t*61))*(both?1.5:1),beam)}else b.rays[0].scale.setScalar(.001);
   const yarn=action==='harvest'?ramp(.2,.4,F)*(1-ramp(.82,.95,F)):0;
   for(const i of [1,2]){const o=b.rays[i];if(!yarn){o.scale.setScalar(.001);continue}if(b.hold)tip(b.hold,.24,from);else trace(right.hand,from,low);if(i===1){to.copy(from);to.z+=1.9;to.y-=.15;to.x+=.1*sin(t*3)}else tip(free.hand,.07,to);reach(o,.024,i===1?yarn:yarn*ramp(.3,.45,F));o.rotateY(t*(i===1?9:-9))}
   if(b.rings){
    const calm=1-.85*knees,rise=action==='toll'?ramp(.2,.5,F)*(1-ramp(.54,.62,F)):0;
    b.rings.forEach((o,i)=>{const s=i?-1:1;o.scale.setScalar(floor(calm*(1+.22*rise)));o.rotation.set((i?1.12:.34)+.12*sin(t*.7+i)-.5*rise*s,s*t*(.55+.25*i)*1,(i?.5:-.28)+.1*sin(t*.53+i*2),'XZY')});
    b.lights.forEach((o,i)=>{lit[i]+=((i<left?1:0)-lit[i])*ease(2.2);const k=lit[i],a=t*.9+i*tau/5,out=1-k,r=.74+.05*sin(t*1.3+i*2)-.3*rise+2.2*out;o.position.set(r*sin(a),1.42+.22*sin(t*.8+i*2.4)+.5*rise+1.6*out*out-.5*knees,r*cos(a));o.scale.setScalar(floor(k<.03?0:k*(1+.12*sin(t*7+i*3))));o.rotation.y=a});
   }
  }
 };
}
