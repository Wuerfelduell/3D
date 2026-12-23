// The people of case 7 in St. Brigid's orphanage: Miss Wren and two of her
// children. Clothes, hair and what they carry, after the original portraits.
import {PI,sin,cos,tau,abs,max,min,exp,shade,brass,gilt,iron,pewter,cloth,leather,tweed,mix,ramp,vec} from './cast-mesh.js';
import {strap,strip,wrist,place,count,sleeve,flesh,hand,soil,grain} from './cast-outfit.js';
import {strand,whorl,plait} from './cast-heads.js';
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
 if(b.book){c.bind(b.book);const from=count(c);c.block(0,0,0,.112,.158,.026,cloth(0xcdbf9d));for(const s of [-1,1])c.block(0,0,s*.015,.12,.168,.005,shade(0x1d1a1f,1,.5,.05,1));c.pipe([[-.058,-.084,0],[-.058,.084,0]],.0175,shade(0x1d1a1f,1,.5,.05,1),7);c.pipe([[.01,-.084,.004],[.012,-.115,.006]],.004,cloth(0x7a5fa8),4);
 place(c,from,[.205,.8,.045],[0,PI/2,PI/2+.1]);
 shears(c,b);web(c,b)}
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

// ---- Benji ------------------------------------------------------------------------------
// One long shirt for the night, too wide at the neck, and bare feet black with coal.
function benji(c,p,b,g){
 const linen=cloth(p.coat),skin=flesh(p,.86),soot=shade(0x141316,1,.9,0,4),[R,L]=b.sides;
 // Shoulders and collarbones.
 c.bind(b.chest);
 c.grid(6,26,(j,i,u)=>{const a=u*tau,y=mix(1.4,1.553,j/6),q=g.at(a,y,-.003-.012*ramp(1.505,1.553,y)),d=abs(q[0]),bone=max(0,cos(a))*(.005*exp(-(((y-1.478-.09*d)/.0075)**2))*ramp(.012,.03,d)*(1-ramp(.1,.14,d)));q[2]+=bone;q.push(1+bone*26-.08*ramp(1.5,1.55,y));return q},skin);
 const neck=a=>mix(1.488,cos(a)>0?1.415:1.468,abs(cos(a))**1.5);
 // Below the hips the shirt belongs to the legs, half to each in the middle.
 const rows=[[.4,.212,.178],[.414,.214,.18],[.48,.21,.174],[.56,.206,.166],[.64,.202,.158],[.73,.199,.152],[.82,.197,.147],[.91,.194,.142],[1.0,.188,.138],[1.09,.182,.136],[1.18,.184,.139]],m=rows.length+5;
 const at=(j,a,o=0)=>{
  const s=sin(a),k=cos(a);let x,y,z,w;
  if(j<rows.length){const [Y,rx,rz]=rows[j],f=1-j/rows.length;w=(sin(a*7+.3*j)+.6*sin(a*12-j*.4)+.5*sin(a*3+1))*.5;y=Y+(.012*sin(a*4+1)+.006*w)*f;const q=.02+.06*f;x=(rx*(1+q*w)+o)*s;z=(rz*(1+q*1.2*w)+o)*k;w*=.15+.12*f}
  else{const t=(j-rows.length+1)/6;y=mix(1.18,neck(a),t);const q=g.at(a,y,.012+.007*sin(PI*t)+o+.003*sin(a*17)*(1-.3*t));w=.1*sin(a*17+t);x=q[0];z=q[2]}
  const e=ramp(-.075,.075,x),d=ramp(.93,.74,y),n=ramp(.55,.46,y),t=1+w-(j===0?.3:0);
  if(y<.62)return [x,y,z,t,L.thigh.index,e*(1-n),R.knee.index,(1-e)*n,L.knee.index,e*n,R.thigh.index];
  return y<1.0?[x,y,z,t,L.thigh.index,e*d,R.thigh.index,(1-e)*d]:[x,y,z,t,b.chest.index,ramp(1.02,1.16,y)]};
 const from=count(c);
 c.bind(b.waist);c.grid(m,34,(j,i,u)=>at(j,u*tau),linen);c.grid(2,20,(j,i,u)=>{const q=at(j?0:2-j,u*tau,-.022);q[1]=mix(.62,.412,j/2);q[3]=.42;if(j===0)q.splice(4,7,L.thigh.index,ramp(-.075,.075,q[0]),R.thigh.index,1-ramp(-.075,.075,q[0]));return q},linen,true,true);
 // The neck is a hem with a drawstring, one button is left.
 c.bind(b.chest);c.pipe(Array.from({length:31},(_,i)=>{const q=at(m,i/30*tau,.001);return [q[0],q[1],q[2],.0052,1.05]}),.0052,linen,4,false);
 c.pipe([neck(0)+.0,neck(0)-.05,neck(0)-.11].map((y,i)=>g.at(.02*i,y,.022)),.0024,shade(linen,.5),4,false);c.ball(...g.at(.035,neck(0)-.03,.024),.0075,.0075,.004,shade(0xcfc3a6,1.1,.5),7,3);
 // Wide sleeves to below the elbow, then thin arms.
 for(const l of b.sides){const s=l.s,x=s*.232;c.bind(l.arm);
  const S=[[1.497,.001,.001],[1.493,.034,.038],[1.476,.054,.058],[1.445,.064,.07],[1.39,.068,.076],[1.32,.066,.072],[1.25,.064,.068],[1.18,.063,.066],[1.12,.064,.066],[1.06,.067,.069],[1.0,.07,.073],[.985,.071,.074]];
  const cut=(j,a,o=0)=>{const [y,rx,rz]=S[j],w=(sin(a*5+j*.6)+.6*sin(a*9+s-j*.4))*(j<2?0:.0032);return [x-(j<5?s*(5-j)*.0078:0)+(rx*.92+w+o)*sin(a),y+(j>9?.006*sin(a*3+s):0),(rz*.92+w+o)*cos(a),1+w*34-(j===11?.25:0),b.chest.index,j<6?[.95,.85,.68,.48,.27,.1][j]:0,l.elbow.index,1-ramp(1.09,1.2,y)]};
  c.grid(11,16,(j,i,u)=>cut(j,u*tau),linen,true,true);c.grid(2,12,(j,i,u)=>{const q=cut(11-j,u*tau,-.008);q[3]=.5;return q},linen);
  const arm=[[1.16,.034,.036],[1.09,.0345,.035],[1.04,.034,.034],[.98,.03,.0295],[.92,.0245,.0245],[.88,.0205,.0225],[.85,.019,.022]];
  c.grid(6,10,(j,i,u)=>{const a=u*tau,[y,rx,rz]=arm[j];return [x+rx*sin(a),y,rz*cos(a)+(y<.9?.012:.004)*ramp(1.05,.85,y),1,l.elbow.index,1-ramp(1.09,1.19,y)]},skin,true,true);hand(c,p,l,s,x);
  // Knees and shins under the hem.
  c.bind(l.knee);const X=s*.096;c.body([[.31,.046,.051,-.013,X],[.38,.044,.049,-.01,X],[.45,.043,.046,.0,X],[.5,.046,.05,.004,X],[.55,.047,.05,.002,X]],skin,10,null,false);
 }
 // He has been through the coal hole: hem, sleeves, hands and shins have kept some of it.
 soil(c,from,(x,y,z)=>{const n=grain(x*1.7,y*1.4,z*1.7),low=ramp(.75,.4,y);return [y<1.0||abs(x)>.16?.8*ramp(.72-.3*low,.86-.25*low,n):.3*ramp(.7,.9,n),soot]});
}
// Feet are sewn before the clothes, so the coal comes last.
const sooty=c=>soil(c,0,(x,y,z)=>y<.34?[.93*ramp(.3,.05,y)+.5*ramp(.6,.8,grain(x*2,y,z*2))*ramp(.34,.2,y),shade(0x141316,1,.9,0,4)]:[0,cloth(0)]);

// ---- Molly -----------------------------------------------------------------------------
// The dress of the house, let down twice, an apron over it and somebody to hold on to.
function molly(c,p,b,g){
 arms(c,p,b,[-1,1]);const bib=cloth(p.apron),white=cloth(0xd6cfba),seam=shade(bib,.6);
 // The bib of the apron and its straps.
 c.bind(b.chest);c.grid(6,12,(j,i,u)=>{const y=mix(1.04,1.35,j/6),a=(2*u-1)*mix(.62,.5,j/6),q=g.at(a,y,.011+.002*sin(a*9+y*20));q.push(1-.2*(abs(2*u-1)>.9)-.25*(j===6));return q},bib,false,false);
 c.pipe(Array.from({length:9},(_,i)=>g.at((i/8-.5)*1.0,1.35,.013)),.0038,seam,4);
 for(const s of [-1,1]){strap(c,g,[[s*.48,1.33,.013],[s*.6,1.43,.013],[s*1.2,1.497,.012]],bib,.0135,.003,10);strap(c,g,[[s*1.2,1.497,.012],[s*2.3,1.42,.01],[s*2.95,1.1,.01]],bib,.0135,.003,10);c.ball(...g.at(s*.47,1.325,.017),.0075,.0075,.004,shade(0x3a2c22,1.2,.4),7,3)}
 // The band, and a bow at the back.
 c.bind(b.waist);c.grid(2,24,(j,i,u)=>{const q=g.at(u*tau,[1.032,1.05,1.068][j],[.011,.014,.011][j]);q.push([.75,1,.8][j]);return q},bib);
 {const z=g.at(PI,1.05,.02)[2];for(const s of [-1,1]){c.pipe([[0,1.05,z,.008],[s*.045,1.078,z-.02,.017],[s*.075,1.05,z-.022,.018],[s*.04,1.035,z-.016,.014],[0,1.048,z,.007]],.012,bib,5);strip(c,[vec(s*.008,1.045,z-.004),vec(s*.03,.96,z-.045),vec(s*.036,.86,z-.07)],.019,shade(bib,.9))}c.ball(0,1.05,z-.008,.014,.013,.011,seam,7,4)}
 // A flat white collar, and a patch where the sleeve wore through.
 c.bind(b.chest);
 for(const s of [-1,1])c.grid(3,12,(j,i,u)=>{const a=s*(.06+u*(PI-.06)),e=ramp(0,.14,min(u,1-u)),q=g.at(a,[1.532,1.52,1.492,1.467][j]-.012*max(0,cos(a))+(j>1?.018*(1-e):0),[.007,.013,.016,.013][j]);q.push([.7,1.05,1,.88][j]);return q},white,false,s>0);
 c.ball(...g.at(0,1.498,.018),.0085,.0085,.005,shade(0x6b3a2c,1.1,.4),7,4);
 {const x=-.232,A=-1.15,on=(u,v,o)=>{const a=A+(u-.5)*1.25,y=1.3+(v-.5)*.09+.006*(u-.5);return [x+(.0565+o)*sin(a),y,(.0635+o)*cos(a)]};c.bind(b.sides[0].arm);
  c.grid(3,5,(j,i,u)=>[...on(u,j/3,.0065),i===0||i===5||j%3===0?.75:1],tweed(0x6e4632),false,false);
  for(let k=0;k<7;k++)for(const v of [0,1])c.pipe([on((k+.5)/7,v-.06,.008),on((k+.5)/7+.01,v+.06,.008)],.0018,white,3,false)}
 doll(c,b,g);
}
// Rags, wool and two buttons that do not match.
function doll(c,b,g){
 c.bind(b.chest);const from=count(c),skin=cloth(0xc9ae88),frock=cloth(0x5d7486),wool=tweed(0x8a4a2c);
 c.body([[-.09,.052,.036],[-.086,.054,.038],[-.03,.036,.026],[.02,.026,.021],[.034,.017,.015],[.04,.013,.013]].map(r=>[...r,0,0]),j=>j<2?shade(frock,.7):frock,12);
 c.ball(0,.083,.002,.042,.044,.036,skin,12,8);
 for(const s of [-1,1]){c.pipe([[s*.022,.022,0,.012],[s*.056,-.006,.012,.0115],[s*.066,-.046,.018,.011],[s*.066,-.058,.018,.006]],.011,j=>j<1?frock:skin,6);c.pipe([[s*.022,-.08,0,.0135],[s*.026,-.125,.012,.013],[s*.03,-.165,.012,.0135],[s*.03,-.178,.02,.008]],.013,j=>j<2?skin:umber,6);
  for(let i=0;i<3;i++)c.pipe([[s*.004,.124-.004*i,.014-.016*i,.009],[s*.036,.108,.014-.018*i,.0095],[s*.049,.068,.008-.014*i,.009],[s*.052+.004*i,.03,.008-.012*i,.005]],.008,shade(wool,.85+.12*i),5)}
 c.ball(-.014,.088,.036,.0075,.0075,.003,shade(0x1c1b20,1,.25),7,3);c.ball(.015,.089,.036,.006,.006,.003,shade(0x7a2f2a,1.2,.3),7,3);
 c.pipe([[-.013,.066,.034],[0,.061,.037],[.013,.067,.034]],.0018,shade(0x7a2f2a,.9),3);
 c.quad([-.012,-.05,.036],[.016,-.054,.036],[.018,-.024,.03],[-.01,-.022,.03],cloth(0xa8874c));
 place(c,from,[.085,1.215,g.at(.4,1.2,.045)[2]],[-.12,.3,-.28]);
}

export const brigid={gouvernante,benji,molly};
export function brigidwear(c,p,b,f,g){
 // Tired: shadows under both eyes.
 if(p.dock==='molly')soil(c,0,(x,y,z)=>z>.04&&y>1.62?[.85*exp(-(((abs(x)-.034)/.017)**2)-(((y-1.6695)/.006)**2)),shade(0x4a2c36,1,.8,0,4)]:[0,cloth(0)]);
 if(p.dock==='benji'){sooty(c);soil(c,0,(x,y,z)=>z>.02&&y>1.6?[.55*max(...[[.05,1.652,.021,.013],[-.043,1.742,.024,.01],[-.058,1.66,.012,.016],[.012,1.6,.014,.008]].map(([a,h,w,t])=>exp(-(((x-a)/w)**2)-(((y-h)/t)**2)))),shade(0x1c191a,1,.9,0,4)]:[0,cloth(0)])}
 c.bind(b.head);if(p.kid)c.ball(0,1.6,-.021,.036,.045,.024,flesh(p,.6),10,6);else c.ball(0,1.61,-.034,.04,.024,.024,flesh(p,.5),10,6);
}
export const brigidWigs={
 // Parted in the middle, drawn down to two plaits that hang over the collar.
 molly({c,b,g,base,rnd,tint,lock}){
  whorl(c,g,shade(base,.8),18,.004,.012);
  for(const s of [-1,1]){
   for(let r=0;r<2;r++)for(let i=0;i<17;i++){const h=i/16,v=.005*r,d=.03*(rnd()-.5);lock([[s*(.02+.5*h),mix(1.77,1.806,ramp(0,.35,h)),.006],[s*(mix(.42,2.9,h)+d),mix(1.772,1.804,h),.022-v],[s*(mix(.86,3.12,h)+d),mix(1.737,1.765,h),.028-v],[s*mix(1.2,3.1,h),mix(1.697,1.69,h),.026-v],[s*mix(1.5,2.75,h),mix(1.66,1.635,h),.022-v],[s*mix(1.72,2.1,h),mix(1.63,1.618,h),.02]],.0145,tint()*(r?.8:1.05),.0075,7)}
   for(let i=0;i<6;i++)lock([[s*(2.0+.22*i),1.66,.004],[s*(1.98+.2*i),1.628,.012],[s*(1.86+.13*i),1.607,.016]],.0145,tint()*.85,.0075,5);
   // Short hair that slips out: at the parting, the temples and the ears.
   for(let i=0;i<4;i++){const a=.1+.2*i,d=.12*rnd();lock([[s*a,1.768-.004*i,.014],[s*(a+.1),1.75,.026],[s*(a+.2+d),1.728-.004*i,.021],[s*(a+.24+d),1.71-.008*i,.013]],.0062,tint()*1.1,.004,6)}
   for(let i=0;i<4;i++){const a=1.12+.14*i,l=.05+.03*rnd();lock([[s*a,1.71-.01*i,.018],[s*(a-.05),1.69-l*.4,.03],[s*(a+.06),1.68-l,.026],[s*(a+.02),1.67-l*1.25,.034]],.006,tint()*1.1,.004,6)}
   const from=count(c);
   const run=[[s*.086,1.636,-.012],[s*.103,1.59,.01],[s*.112,1.53,.055],[s*.109,1.46,.105],[s*.1,1.39,.14],[s*.095,1.325,.156]];c.pipe(run.map((q,i)=>[...q,.0155-.0012*i]),.014,shade(base,.62),5);
   plait(c,run,.0205,n=>shade(base,.8+.34*(n%3)/2),17);
   c.ball(s*.095,1.318,.157,.0165,.0095,.0165,cloth(0x33454e),8,4);
   for(let i=0;i<5;i++)strand(c,[vec(s*.095,1.312,.157),vec(s*(.083+.006*i),1.285,.16+.003*(i%2)),vec(s*(.08+.008*i),1.252-.006*(i%3),.155)],.0085,.006,shade(base,tint()),4);
   for(let i=from;i<count(c);i++){const w=1-ramp(1.5,1.62,c.pos[i*3+1]);c.skin.splice(i*4,4,b.head.index,b.chest.index,0,0);c.weights.splice(i*4,4,1-w,w,0,0)}
  }
 },
 // It has never seen a comb: a thatch that stands off in every direction.
 benji(o){
  harbourWigs('student')(o);const {rnd,tint,lock}=o;
  for(let i=0;i<26;i++){const a=mix(1.05,tau-1.05,i/25),k=a>PI?a-tau:a,y=1.7+.07*rnd(),l=.05+.05*rnd(),d=.5*(rnd()-.5);lock([[k,y,.012],[k+d*.3,y+.004,.034],[k+d*.7,y-l*.35,.05+.012*rnd()],[k+d,y-l,.044+.022*rnd()]],.0165,tint(),.008,5)}
  for(let i=0;i<10;i++){const a=PI+(i-4.5)*.2,l=.035+.03*rnd();lock([[a,1.635,.008],[a+.1*(rnd()-.5),1.61,.018],[a+.3*(rnd()-.5),1.625-l,.012],[a+.4*(rnd()-.5),1.608-l,.018]],.0145,tint()*.9,.007,5)}
  for(let i=0;i<9;i++){const a=mix(-.75,.75,i/8),d=.3*(rnd()-.3);lock([[a-.1,1.775,.02],[a,1.768,.034],[a+d*.6,1.745,.034],[a+d,1.712-.012*rnd(),.024]],.0125,tint(),.0065,6)}
 },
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
