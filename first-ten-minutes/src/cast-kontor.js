// The people of case 7: Thorne's office, the docks and the lane before the
// orphanage. Clothes, hair and what they carry follow the original portraits.
import {PI,sin,cos,tau,abs,max,min,exp,shade,brass,gilt,bronze,iron,pewter,cloth,leather,tweed,mix,ramp,vec} from './cast-mesh.js';
import {muffler,strap,button,strip,wrist,place,count,soil,grain,sleeve,flesh,belt} from './cast-outfit.js';
import {strand,whorl} from './cast-heads.js';
import {ruffle,shirtcollar,beard,moustache} from './cast-harbour.js';
import {neckcloth,nest,braces} from './cast-north.js';

const nut=leather(0x5c361f),umber=leather(0x3a2519),ink=cloth(0x17161b),paper=cloth(0xd8c9a0);
const arms=(c,p,b,hands=[])=>{for(const l of b.sides){sleeve(c,p,b,l);if(hands.includes(l.s))wrist(c,p,l)}};
const tone=(t,k)=>[16,8,0].reduce((s,n)=>s|min(255,Math.round((t>>n&255)*k))<<n,0);
// Loose sheets, one over the other, each with its lines. Laid out flat, then put into the hand.
function sheets(c,n,w,h,{lines=6,fan=.05,title=false}={}){
 for(let k=0;k<n;k++){
  const from=count(c),t=shade(paper,.82+.24*(k*.618%1));
  c.grid(3,3,(j,i,u,v)=>[(u-.5)*w,(v-.5)*h,.004*k+.009*(u-.5)**2*(k%2?1:-1)+.006*(v-.5)**2,1-.12*(j===0||i===0)],t,false,true);
  c.grid(1,1,(j,i,u,v)=>[(u-.5)*w,(v-.5)*h,.004*k-.0008,.8],t,false,false);
  if(k===n-1){for(let i=0;i<lines;i++)c.block(-.004*(i%3),h*(.3-.62*i/lines),.004*k+.0042,w*(.74-.13*(i*.618%1)),.0022,.0008,ink);if(title)c.block(0,h*.4,.004*k+.0044,w*.7,h*.07,.001,ink)}
  place(c,from,[.004*sin(k*5),.004*cos(k*7),0],[0,0,fan*(k-(n-1)/2)]);
 }
}
// A band over one shoulder. front and back are [angle,height,width] on the body,
// a fourth number lifts it off the cloth. Between them it lies flat on the
// shoulder: x, height of its ridge, depth of the shoulder there.
function sling(c,g,front,[x,top,deep],back,color,o,thick,n=26){
 const flat=([a,y,w,lift=0])=>[vec(...g.at(a,y,o+lift)),vec(sin(a),.12,cos(a)).normalize(),w],w=front.at(-1)[2];
 const path=[...front.map(flat),[vec(x,top-.022,deep+o),vec(0,.66,.75).normalize(),w],[vec(x,top+o,-.004),vec(0,1,0),w],[vec(x,top-.02,-deep-o),vec(0,.66,-.75).normalize(),w],...back.map(flat)];
 const curve=(t,k)=>{const u=t*(path.length-1),i=min(path.length-2,Math.floor(u)),r=u-i,P=j=>path[max(0,min(path.length-1,j))][k],[a,b,d,e]=[P(i-1),P(i),P(i+1),P(i+2)],cr=(a,b,d,e)=>.5*(2*b+(d-a)*r+(2*a-5*b+4*d-e)*r*r+(3*b-a-3*d+e)*r*r*r);return k===2?mix(b,d,r):vec(cr(a.x,b.x,d.x,e.x),cr(a.y,b.y,d.y,e.y),cr(a.z,b.z,d.z,e.z))};
 const rings=Array.from({length:n+1},(_,j)=>{
  const t=j/n,q=curve(t,0),N=curve(t,1).normalize(),A=curve(min(1,t+.02),0).sub(curve(max(0,t-.02),0)).normalize(),X=vec().crossVectors(A,N).normalize(),W=curve(t,2);
  return [[-1,-1.4],[-1,.6],[-.8,1],[.8,1],[1,.6],[1,-1.4]].map(([k,h])=>[...q.clone().addScaledVector(X,k*W).addScaledVector(N,h*thick).toArray(),abs(k)===1?.72:1]);
 });
 c.grid(n,5,(j,i)=>rings[j][i],color,false,false);
}
// Wide lapels of a heavy coat.
function lapels(c,b,g,color,{low=1.16,from=.16,wide=.4,o=.012}={}){
 c.bind(b.chest);
 for(const s of [-1,1])c.grid(8,5,(j,i)=>{const h=j/8,t=i/5,notch=j===6?.78:1,q=g.at(s*(from+.4*h**1.1+t*(wide*.45+wide*.62*h)*notch),mix(low,1.502,h)+t*.028*h,o+.017*sin(PI*min(1,t*.95+.14)));q.push([.65,.95,1.02,1.05,1.12,1.22][i]);return q},color,false,s<0);
}
// A collar that stands up at the back and rolls over in front.
function collar(c,color,{r=1,high=1.56,open=.55,lift=0}={}){
 const at=(j,u,o=0)=>{const a=open+u*(tau-2*open),e=ramp(0,.16,min(u,1-u)),R=[.074,.088,.1,.112,.124,.13][j]*r+o,y=[1.488,1.516,high-.012,high,high-.02,mix(1.5,1.508,e)][j];return [R*1.08*sin(a),mix(1.497,y+lift*max(0,-cos(a)),.35+.65*e)-.018*max(0,cos(a)),R*cos(a)-.01,[.55,.85,1.05,1.15,1.05,.9][j]]};
 c.grid(5,24,(j,i,u)=>at(j,u),color,false,true);c.grid(2,18,(j,i,u)=>{const q=at(j,u,-.004);q[3]*=.55;return q},color,false,false);
}

// ---- Ambrose Finch, clerk -----------------------------------------------------------
function finch(c,p,b,g){
 arms(c,p,b,[-1,1]);shirtcollar(c,p,b,cloth(0xd9ceb2));
 c.bind(b.chest);for(let j=0;j<6;j++)button(c,g,0,1.02+j*.046,.0068,brass,.006);
 for(const s of [-1,1])for(const [a,y] of [[.42,1.12],[.5,1.27]])strap(c,g,[[s*a,y,.007],[s*(a+.42),y+.006,.007]],p.edge,.007,.0035,6);
 // Watch chain from the third button into the pocket.
 c.pipe(Array.from({length:10},(_,i)=>{const t=i/9;return g.at(mix(.02,.62,t),mix(1.158,1.128,t)-.038*sin(PI*t),.013)}),.0021,gilt,4,false);
 neckcloth(c,p,b,g,cloth(p.scarf),{turns:1,r:.0575,thick:.0095,ends:.0,bow:true});
 // Black sateen guards from the wrist to the elbow, a clerk's armour against ink.
 const guard=shade(0x24222a,1,.5,.02,2);
 for(const l of b.sides){const x=l.s*.232,w=p.bulk<1?.98:1.05;c.bind(l.elbow);
  c.grid(6,14,(j,i,u)=>{const a=u*tau,[y,r,k]=[[.884,.05,.5],[.888,.059,.8],[.93,.0655,1],[.99,.0695,1.04],[1.05,.071,1],[1.094,.0705,.85],[1.1,.062,.55]][j],f=(.0024*sin(a*7+y*40)+.002*sin(a*3-y*90))*(j>0&&j<6?1:0);return [x+(r+f)*w*sin(a),y,(r+f)*1.03*w*cos(a),k*(1+f*60)]},guard);
  for(const y of [.897,1.088])c.band(x,y,0,(y>1?.0715:.0605)*w,(y>1?.0735:.0625)*w,.008,umber,12)}
 // Pages of the account book. He has not put them down since the morning.
 c.bind(b.sides[1].hand);const from=count(c);sheets(c,4,.17,.23,{lines:8});place(c,from,[.2,.815,.05],[0,PI/2,PI/2+.12]);
 // Ink on both cuffs of the shirt and on his fingers.
 soil(c,0,(x,y,z)=>[y<.87&&abs(x)>.18?.55*ramp(.62,.8,grain(x*1.7,y*1.9,z*1.7)):0,cloth(0x1d2438)]);
}
function quill(c,b,g){
 c.bind(b.head);const q=[g.at(-1.3,1.7,.012),g.at(-1.62,1.722,.02),g.at(-2.0,1.752,.034)].map(v=>vec(...v)),tip=q[2].clone().add(vec(-.02,.05,-.07));
 c.pipe([...q.map(v=>v.toArray()),tip.toArray()],.0016,shade(0xe6dcc0,1,.6),4);
 for(const s of [-1,1])strand(c,[q[1].clone().lerp(q[2],.4),q[2].clone().add(vec(-.006,.012*s,-.006)),tip.clone().add(vec(-.004,.004*s,-.004))],.011,.0016,cloth(0xd9d2c0),7,()=>vec(-.8,.35,.1),t=>.3+.95*sin(PI*min(1,t*.9+.05)));
}

// ---- Edmund Thorne, heir ------------------------------------------------------------
function erbe(c,p,b,g){
 arms(c,p,b,[-1]);const silk=cloth(p.scarf),velvet=shade(0x2d1d36,1,.96,0,2);
 // Velvet on the collar, two rows of buttons that were never closed.
 c.bind(b.chest);collar(c,velvet,{r:.96,high:1.548,open:.75});
 for(const y of [1.02,1.075,1.13])for(const s of [-1,1])button(c,g,s*(.3+.06*(y-1.02)/.11),y,.0098,brass,.012);
 // Silk scarf, wound twice, tied without looking.
 for(let k=0;k<3;k++)c.pipe(Array.from({length:17},(_,i)=>{const a=tau*i/16+k;return [(.0585+.004*k+.003*sin(a*3+k))*sin(a),1.508+.016*k-.023*max(0,cos(a))+.004*sin(a+k*2),(.0585+.004*k)*cos(a)-.002,.0128*(1+.16*sin(a*4+k*2)),.86+.18*sin(a*5+k)]}),.0128,shade(silk,.86+.08*k),6,false);
 for(let k=0;k<6;k++){const s=(k-2.5)/2.5,l=.13+.05*((k*.618)%1);strip(c,[[s*.012,1.492],[s*.032+.004,1.492-l*.36],[s*.043+.01,1.492-l*.7],[s*.034+.014,1.492-l]].map(([x,y])=>vec(x,y,g.at(x*4,y,.021+.009*(1-abs(s)))[2])),.0165,shade(silk,.8+.12*(k%2)+.05*(1-abs(s))),t=>.75+.4*t)}
 const z=g.at(0,1.476,.045)[2];c.ball(.002,1.478,z-.008,.019,.016,.013,silk,9,6);c.ball(.004,1.468,z+.002,.0062,.0072,.004,shade(0x7a1f38,1.3,.18,.25),8,5);
 // Handkerchief in the breast pocket, watch chain, signet ring.
 for(const s of [-.5,.2,.7]){const q=g.at(.78+.09*s,1.335,.015);strand(c,[vec(...q),vec(q[0]+.006*s,q[1]+.02,q[2]+.004),vec(q[0]+.014*s,q[1]+.034,q[2])],.0095,.003,silk,4,()=>vec(.4,.1,1))}
 c.pipe(Array.from({length:12},(_,i)=>{const t=i/11;return g.at(mix(-.1,.34,t),mix(1.285,1.275,t)-.045*sin(PI*t),.018)}),.0022,gilt,4,false);
 const [R,L]=b.sides;c.bind(R.hand);c.pipe(Array.from({length:9},(_,i)=>{const a=i*PI/4;return [-.2335+.0098*cos(a),.783,.0245+.0098*sin(a)]}),.0024,gilt,4,false);
 // The last gold coin. He turns it over all day.
 const from=count(c);c.body([[-.0013,.0155,.0155],[.0013,.0155,.0155]],gilt,14);place(c,from,[-.219,.752,.047],[.3,.2,1.35]);
}

// ---- Tobias Hale, sailor ------------------------------------------------------------
function matrose(c,p,b,g){
 arms(c,p,b,[-1,1]);const navy=p.outer,wool=tweed(p.linen);
 // Jersey with a rolled neck, over it the brown scarf his wife knitted.
 for(let k=0;k<3;k++){c.bind(b.chest);c.pipe(Array.from({length:19},(_,i)=>{const a=tau*i/18;return [(.064-.002*k)*sin(a),1.5+.016*k-.016*max(0,cos(a)),(.063-.002*k)*cos(a)-.001,.0105,i%2?1.05:.8]}),.0105,shade(wool,.9+.1*k),5,false)}
 collar(c,navy,{r:1.12,high:1.572,open:.62,lift:.012});lapels(c,b,g,p.edge,{low:1.2,from:.2,wide:.5,o:.018});
 const scarf=tweed(p.scarf);c.bind(b.chest);
 for(let k=0;k<2;k++)c.pipe(Array.from({length:17},(_,i)=>{const a=tau*i/16+k;return [(.073+.006*k)*sin(a),1.496+.022*k-.03*max(0,cos(a)),(.072+.006*k)*cos(a)-.002,.0155+.003*sin(a*4+k),.84+.2*sin(a*5+k)]}),.0155,shade(scarf,.85+.16*k),6,false);
 strap(c,g,[[.05,1.5,.02],[.03,1.41,.027],[-.05,1.3,.027],[-.03,1.2,.025]],scarf,.024,.007,10);strap(c,g,[[-.05,1.5,.017],[-.03,1.41,.022],[.05,1.33,.022]],shade(scarf,.75),.018,.006,7);
 // Two rows of brass buttons with an anchor nobody can see any more.
 for(const s of [-1,1])for(let j=0;j<3;j++)button(c,g,s*.42,1.03+j*.075,.0125,brass,.014);
 for(const s of [-1,1])strap(c,g,[[s*.86,1.135,.016],[s*1.3,1.165,.016]],p.edge,.013,.004,6);
 // Knife in its sheath, twine over the other hip.
 c.bind(b.waist);let q=g.at(1.15,.96,.07);c.pipe([[q[0],q[1]+.05,q[2]],[q[0]+.004,q[1]-.045,q[2]+.004]],.0105,nut,7);c.pipe([[q[0]+.004,q[1]-.045,q[2]+.004],[q[0]+.008,q[1]-.15,q[2]+.008]],.0125,umber,6);
 for(let k=0;k<4;k++)c.pipe(Array.from({length:13},(_,i)=>{const a=i/12*tau,v=g.at(-1.2,.93,.06);return [v[0]-.012*cos(a*1+k),v[1]+(.052+.005*k)*cos(a),v[2]+(.036+.003*k)*sin(a)]}),.0046,shade(tweed(0xa98558),.8+.12*k),4,false);
 // Netting needle, wound with twine.
 c.bind(b.sides[0].hand);const x=-.232,Z=.015,bone=leather(0xb08a56);
 c.grid(7,6,(j,i,u)=>{const a=u*tau,[y,r]=[[.68,.001],[.7,.009],[.74,.0135],[.82,.0135],[.9,.0135],[.935,.0125],[.945,.009],[.946,.001]][j];return [x+.0042*sin(a),y,Z+r*cos(a)]},bone,true,false);
 for(let k=0;k<5;k++)c.band(x,.745+k*.012,Z,.0066+.001*(k%2),.0155,.009,cloth(0xb79a6a),7);
}
// A short clay-stained briar. It has been cold since the doctor's visit.
function pipe(c,b,f,g){
 c.bind(b.jaw);const y=1.618,x=-.019,z=g.front(abs(x),y)-.004,Y=y+g.shift(y),wood=leather(0x5a2f1c);
 c.pipe([[x,Y,z,.0036],[x-.006,Y-.002,z+.02,.0036],[x-.017,Y-.012,z+.043,.0042],[x-.026,Y-.024,z+.058,.0062]],.004,j=>j<2?ink:wood,6);
 const from=count(c);c.body([[-.017,.004,.004],[-.013,.0125,.0125],[0,.0148,.0148],[.018,.0142,.0142],[.021,.0122,.0122],[.019,.0095,.0095],[.006,.0085,.0085]],j=>j>4?ink:wood,10,null,false);c.band(0,.017,0,.0149,.0149,.004,brass,10);place(c,from,[x-.029,Y-.014,z+.064],[.18,0,.12]);
}

// ---- Clara Benning ------------------------------------------------------------------
function sufragette(c,p,b,g){
 arms(c,p,b,[-1,1]);const lace=cloth(0xe0d6bc),sash=shade(0x66724a,1,.62,0,2),edge=shade(sash,1.5);
 ruffle(c,b,lace,2,1.524);belt(c,p,b,g);c.bind(b.chest);
 for(let k=0;k<5;k++){const s=(k-2)/2;strip(c,[[s*.012,1.5],[s*.03,1.455],[s*.037,1.405],[s*.026,1.352]].map(([x,y])=>vec(x,y,g.at(0,y,.013+.008*(1-abs(s)))[2])),.0155,shade(lace,.8+.12*(k%2)))}
 const z=g.at(0,1.478,.034)[2];c.ball(0,1.478,z,.0125,.0095,.006,brass,10,5);c.ball(0,1.478,z+.004,.008,.006,.003,shade(0x4a7a5a,1.2,.2,.2),8,4);
 // The sash lies over the coat from the right shoulder to the left hip.
 for(const [w,o,t] of [[.041,.0205,edge],[.0335,.0225,sash]])sling(c,g,[[.98,1.075,w*.85],[.6,1.13,w],[.12,1.23,w],[-.42,1.35,w,.007]],[-.118,1.474,.066],[[-2.62,1.36,w],[-3.2,1.235,w],[-4.0,1.13,w*.9],[-4.7,1.085,w*.85],[-5.3,1.075,w*.85]],t,o,.003,30);
 // Knotted at the hip, two ends with a fringe.
 c.bind(b.waist);const q=g.at(1.02,1.06,.038);c.ball(...q,.03,.025,.022,sash,9,6);
 for(const [dx,l] of [[-.018,.27],[.03,.21]]){strip(c,[[0,0,0],[dx*.6,-l*.35,.016],[dx*1.3,-l*.7,.03],[dx*1.6,-l,.044]].map(([x,y,Z])=>vec(q[0]+x+.05*abs(y),q[1]+y,q[2]+Z)),.03,sash,t=>.55+.5*t);for(let k=0;k<5;k++){const X=q[0]+dx*1.6+.05*l+(k-2)*.013,Y=q[1]-l;c.pipe([[X,Y+.004,q[2]+.046],[X+.002,Y-.032,q[2]+.048]],.0026,edge,3)}}
 // Rosette on the lapel.
 c.bind(b.chest);const m=g.at(.72,1.345,.02),from=count(c);for(let k=0;k<12;k++){const a=k*tau/12;c.ball(.0165*sin(a),.0165*cos(a),0,.0066,.0066,.003,k%2?sash:lace,5,3)}c.ball(0,0,.003,.0115,.0115,.004,shade(0x5f3a6a,1.2,.6),9,4);place(c,from,m,[-.1,.6,0]);
 for(const s of [-1,1])strip(c,[vec(m[0]+s*.004,m[1]-.012,m[2]),vec(m[0]+s*.012,m[1]-.045,m[2]+.004),vec(m[0]+s*.016,m[1]-.07,m[2]+.004)],.0085,s>0?sash:lace);
 // The leaflets: a stack in the crook of her arm, one ready to be taken.
 c.bind(b.sides[1].hand);let n=count(c);c.block(0,0,-.012,.15,.205,.022,shade(paper,.86));for(let k=0;k<4;k++)c.block(.003*sin(k*4),.003*cos(k*5),-.02+.0055*k,.153,.208,.0012,shade(paper,.6));sheets(c,2,.152,.207,{lines:6,title:true,fan:.09});place(c,n,[.2,.81,.05],[0,PI/2,PI/2+.12]);
 c.bind(b.sides[0].hand);n=count(c);sheets(c,1,.118,.165,{lines:5,title:true});place(c,n,[-.218,.715,.035],[0,PI/2,.0]);
}
function rosehat(c,p,b){
 c.bind(b.head);const felt=tweed(p.hat),dark=shade(felt,.55),band=cloth(0x27344a),tip=(x,y,z)=>[x,y+.007-.02*z+.05*x+.3*min(0,z)*.12,z-.008];
 const R=[[1.737,.1],[1.76,.1015],[1.79,.1],[1.815,.0935],[1.832,.079],[1.841,.055],[1.8425,.026],[1.842,.001]];
 c.grid(7,24,(j,i,u)=>{const a=u*tau,[y,r]=R[j],dent=j>4?.012*exp(-((sin(a)/.35)**2)):0;return [...tip(r*sin(a),y-dent+.003*sin(a*2),r*1.13*cos(a)),1-dent*14]},felt);
 // Wide brim, rolled up at both sides.
 const brim=(j,a,o=0)=>{const t=j/5,r=mix(.095,.176,t),s=sin(a);return tip(r*s,1.738+.042*abs(s)**3*t*t-.012*t*abs(cos(a))+o,r*1.12*cos(a))};
 for(const o of [0,1])c.grid(5,o?22:32,(j,i,u)=>[...brim(j,u*tau,o?-.005:0),o?.55:1+.06*sin(u*tau*5)],o?dark:felt,true,!o);
 c.pipe(Array.from({length:33},(_,i)=>brim(5,i/32*tau,-.002)),.0048,shade(felt,.8),4,false);
 c.grid(3,24,(j,i,u)=>{const a=u*tau,r=[.1015,.1045,.1045,.102][j];return [...tip(r*sin(a),[1.74,1.748,1.768,1.775][j],r*1.13*cos(a)),[.6,1,1.05,.8][j]]},band);
 // A cream rose with two leaves, on her left.
 const P=vec(...tip(.066,1.772,.098)),N=vec(.55,.18,.82).normalize(),X=vec(.82,0,-.55).normalize(),Y=vec().crossVectors(N,X),cream=cloth(0xe2d3a8);
 const at=(r,a,h)=>P.clone().addScaledVector(X,r*sin(a)).addScaledVector(Y,r*cos(a)).addScaledVector(N,h);
 for(const [n,r,h,w,t] of [[6,.022,.004,.0165,.82],[5,.0145,.011,.0145,1],[4,.008,.017,.011,1.12]])for(let k=0;k<n;k++){const a=k*tau/n+r*90;strand(c,[at(r*.25,a,h-.004),at(r*.9,a,h+.004),at(r*1.35,a,h+.001)],w,.0035,shade(cream,t),4,()=>N,q=>.6+.7*sin(PI*min(1,q*.9+.1)))}
 c.ball(...at(0,0,.018).toArray(),.0065,.0065,.0065,shade(0xc9a860,1,.9),7,4);
 for(const a of [2.2,3.9])strand(c,[at(.012,a,.0),at(.036,a+.15,.004),at(.055,a+.1,-.004)],.012,.002,cloth(0x4c5c38),4,()=>N);
}

// ---- Jasper Reed, rat catcher -------------------------------------------------------
function rattenfaenger(c,p,b,g){
 arms(c,p,b,[-1,1]);const hide=leather(0x5b3a22),old=leather(0x442a1a);
 muffler(c,p,b,g);collar(c,p.edge,{r:1.2,high:1.565,open:.68,lift:.008});belt(c,p,b,g);
 // Patches in three colours, all sewn by himself.
 c.bind(b.chest);
 for(const [a,y,t,w] of [[-.8,1.2,0x59604a,.11],[.92,1.1,0x6e4632,.12],[2.7,1.2,0x59604a,.13]]){c.grid(3,3,(j,i)=>{const r=g.at(a+i*w,y+j*.034,.0085);r.push(1);return r},tweed(t),false,false);for(let k=0;k<4;k++)c.pipe([g.at(a+k*w,y-.006,.0095),g.at(a+k*w+.02,y+.011,.0095)],.0015,cloth(0xb9a57c),3)}
 // The sack: thick leather, tied with cord, on a broad strap over the left shoulder.
 sling(c,g,[[-1.02,1.05,.021],[-.62,1.11,.022],[-.12,1.21,.022],[.42,1.34,.022,.006]],[.13,1.494,.086],[[2.6,1.35,.022],[2.88,1.29,.022]],hide,.0185,.0045,24);const buckle=g.at(.17,1.285,.031);{const n=count(c);c.pipe([[-.02,-.024],[.02,-.024],[.02,.024],[-.02,.024],[-.02,-.024]].map(([x,y])=>[x,y,0]),.0038,brass,4,false);place(c,n,buckle,[-.1,.25,.75])}
 const lump=(q,s,k,j,i,u)=>{const a=u*tau;q[0]+=.012*sin(a*3+j)+.006*sin(j*2.3);q[2]+=.012*sin(a*2+j*1.7)*(k<0?1:.4);q[3]=(q[3]||1)*(1+.18*sin(a*5+j*1.3)*(j>4?1:.5));return q};
 c.body([[.86,.03,.02,-.215,-.02,.5],[.875,.085,.05,-.215,-.02,.7],[.93,.125,.078,-.22,-.02],[1.02,.135,.085,-.225,-.012],[1.11,.122,.078,-.22,0],[1.19,.09,.06,-.212,.015],[1.24,.05,.038,-.2,.03,.7],[1.255,.04,.032,-.196,.034,.5],[1.275,.055,.042,-.196,.038,.9],[1.3,.07,.05,-.198,.042,1.1]],j=>j===6||j===7?old:hide,14,lump,false);
 c.grid(1,14,(j,i,u)=>{const a=u*tau;return [.042+.066*j*sin(a),1.29,-.198+.046*j*cos(a),.25]},old,true,true);
 for(let k=0;k<3;k++)c.pipe(Array.from({length:13},(_,i)=>{const a=i/12*tau;return [.033+.047*sin(a),1.243+.008*k+.002*sin(a*2+k),-.197+.038*cos(a)]}),.0042,shade(tweed(0xa98558),.8+.15*k),4,false);
 // Somebody has already gnawed through the top.
 const n=count(c),fur=tweed(0x6b5d50),pink=shade(0xc08a7c,1,.6);
 c.body([[-.03,.022,.022],[0,.0215,.0215],[.022,.0155,.0155],[.04,.0085,.0085],[.047,.004,.004]],fur,9);c.ball(0,.0485,0,.0042,.0036,.0042,pink,6,4);
 for(const s of [-1,1]){c.ball(s*.0165,.004,.0165,.0098,.0098,.0035,pink,7,4);c.ball(s*.0115,.024,.0095,.0033,.0033,.003,shade(0x0d0c10,1,.1,.2),6,4);for(let k=0;k<2;k++)c.pipe([[s*.006,.042,.0],[s*.03,.045+.006*k,.004-.01*k]],.0007,shade(0xd9d2c0),3)}
 place(c,n,[.052,1.303,-.202],[-.8,2.5,0]);
 // Traps' keys and a brass bell at the belt.
 c.bind(b.waist);const q=g.at(-.62,1.0,.035);c.body([[-.07,.024,.024],[-.066,.026,.026],[-.05,.019,.019],[-.026,.015,.015],[-.012,.01,.01],[-.008,.003,.003]].map(([y,r,d])=>[q[1]+y,r,d,q[2],q[0]]),j=>j===1?gilt:brass,11,null,false);c.ball(q[0],q[1]-.07,q[2],.006,.008,.006,iron,6,4);c.pipe([[q[0],q[1]-.008,q[2]],[q[0],q[1]+.03,q[2]-.008]],.003,old,4);
 for(let k=0;k<3;k++){const v=g.at(.72+.13*k,1.02,.03);c.pipe([v,[v[0]+.006,v[1]-.05,v[2]+.008],[v[0]+.012*sin(k*4),v[1]-.12,v[2]+.01],[v[0]+.02*sin(k*3+1),v[1]-.19-.02*k,v[2]+.012]].map((w,i)=>[...w,.0046*(1-.24*i)]),.004,shade(0xa98a78,.9+.1*k,.8),5)}
 // The flute: elder wood, six holes, two rings of brass.
 c.bind(b.sides[0].hand);const x=-.232,z=.015,elder=leather(0x9a6a3a);
 c.body([[.5,.0075,.0075],[.503,.0098,.0098],[.6,.0096,.0096],[.78,.0104,.0104],[.93,.0112,.0112],[.965,.0118,.0118],[.985,.0095,.0095],[1.0,.006,.007]].map(r=>[...r,z,x]),elder,9);for(const y of [.52,.945])c.band(x,y,z,.0122,.0122,.008,brass,9);
 for(let k=0;k<6;k++)c.ball(x,.56+.032*k,z+.0092,.0032,.0036,.0014,ink,6,3);c.block(x,.952,z+.0108,.008,.012,.002,ink);
 soil(c,0,(X,y,Z)=>[.5*ramp(.56,.84,grain(X*1.3,y*1.2,Z*1.3))*(.55+.6*(1-ramp(.3,1,y))),cloth(0x2f2a20)]);
}

export const kontor={finch,erbe,matrose,sufragette,rattenfaenger};
// Closes the hollow between the neck and the back of the head, which opens up when a head hangs.
export function nape(c,p,b,g){
 c.bind(b.head);const fore=p.crane||0,sink=p.sink||0,k=p.lady?.86:p.old?.95:1;
 c.grid(3,14,(j,i,u)=>{const a=mix(1.45,tau-1.45,u),t=j/3,e=ramp(0,.3,min(u,1-u)),n=[.05*k*sin(a),1.552-sink*.65,.05*k*cos(a)-.001+fore*.65],top=[.047*k*sin(a),1.6-sink,.049*k*cos(a)+.001+fore],q=g.at(a,1.622,-.003).map((v,m)=>m<3?mix(top[m],v,e):v);return [...n.map((v,m)=>mix(v,q[m],t**(m===1?1:.8))),mix(.8,.5,t),b.chest.index,.35*(1-t)]},flesh(p,.84),false,false);
}
export function kontorwear(c,p,b,f,g){
 nape(c,p,b,g);
 if(p.dock==='finch')quill(c,b,g);
 if(p.dock==='matrose')pipe(c,b,f,g);
 if(p.dock==='sufragette')rosehat(c,p,b);
}
const turn=a=>a>PI?a-tau:a;
export const kontorWigs={
 // What is left stands off both sides of the head, three hairs are laid across the top.
 finch(o){
  const {rnd,tint,lock}=o;
  for(let r=0;r<5;r++)for(let i=0;i<17;i++){const a=mix(1.36,tau-1.36,(i+.5*(r%2))/16.5),k=turn(a),side=exp(-(((abs(k)-1.95)/.5)**2)),y=1.752-.026*r-.022*(1-ramp(1.4,2,abs(k))),d=(.12+.3*rnd())*(k<0?-1:1)*(.4+side),q=.009+.033*side*(.5+.9*rnd());
   lock([[k,y,.0025],[k+d*.35,y-.004+.012*side,q*.65],[k+d*.8,y-.02+.018*side*rnd(),q],[k+d*1.25,y-.046+.03*side*(rnd()-.3),q*(.9+.7*side*rnd())]],.0125,tint(),.006,5)}
  for(let i=0;i<5;i++){const h=i/4;lock([[-1.5,1.742+.03*h,.003],[-1,1.772+.024*h,.004],[-.2,1.788+.016*h,.004],[.7,1.782+.02*h,.004],[1.2+.2*sin(i*3),1.756+.03*h,.006]],.0021,.95,.0012,9)}
  for(const [a,e] of [[.35,.9],[-.2,-.75],[2.6,2.1]])lock([[a,1.8,.0],[mix(a,e,.4),1.806,.018],[e,1.798,.03]],.003,1,.0014,5);
  moustache(o,o.p.beard,.037,.007);moustache(o,tone(o.p.beard,1.25),.031,.011);
 },
 // Parted in the middle once, then slept on.
 erbe(o){
  const {c,g,base,rnd,tint,lock}=o;whorl(c,g,base,16,.012,.014);
  for(let r=0;r<3;r++)for(let i=0;i<15;i++){const a=mix(1.02,tau-1.02,(i+.5*(r%2))/14.5),k=turn(a),y=1.796-.042*r,back=abs(k)>1.8,e=back?1.562-.018*rnd():1.655-.035*rnd(),d=.28*(rnd()-.5),q=.021+.01*rnd();
   lock([[k,y,.006],[k+d*.3,mix(y,e,.3),q],[k+d*.9,mix(y,e,.7),q*1.05],[k+d*.5,mix(y,e,.88),q*.8],[k+d*1.4,e,q*(.7+.9*rnd())]],.0168,tint(),.0085,5)}
  for(const s of [-1,1])for(let i=0;i<8;i++){const h=i/7,p0=-.12+s*.03,e=s*mix(.62,1.35,h);lock([[p0,1.76+.045*h,.008],[mix(p0,e,.35),1.792+.012*h,.031+.006*rnd()],[mix(p0,e,.75),1.768+.01*h-.01*rnd(),.034],[e,1.722-.012*(1-h)-.02*rnd(),.022],[e+s*.1,1.694-.02*rnd(),.02+.012*rnd()]],.015,tint()*1.06,.0085,7)}
  // Two strands that always fall into his eyes.
  for(const [a,e,l] of [[-.05,.24,.058],[-.18,-.44,.05],[.04,.4,.04]])lock([[a,1.785,.012],[mix(a,e,.4),1.774,.03],[mix(a,e,.8),1.752-l*.5,.024],[e,1.75-l,.012]],.0095,1.1,.006,6);
  for(let i=0;i<4;i++){const a=-.2+i*.055;lock([[a,1.797,.004],[a+.02,1.782,.014],[a+.06*(i-1),1.76,.018],[a+.12*(i-1),1.738,.008]],.0125,tint(),.006,5)}
  nest(c,base,rnd,tint,5,.022,.005);
 },
 matrose(o){
  const {rnd,tint,lock}=o;for(let r=0;r<2;r++)for(let i=0;i<13;i++){const a=mix(1.25,tau-1.25,(i+.5*r)/12.5),k=turn(a),y=1.715-.03*r,d=.24*(rnd()-.5),q=.014+.012*rnd();lock([[k,y,.004],[k+d*.5,y-.024,q],[k+d,y-.055,q],[k+d*1.4,y-.078-.02*rnd(),q*.8]],.0155,tint(),.0075,5)}
  beard(o,o.p.beard,.05,.0135,4);beard(o,tone(o.p.beard,1.16),.07,.0125,2);moustache(o,tone(o.p.beard,1.2),.037,.013);moustache(o,o.p.beard,.032,.018);
 },
 // Pinned up in a hurry under the hat.
 sufragette(o){
  const {c,base,rnd,tint,lock}=o;
  for(const s of [-1,1])for(let r=0;r<2;r++)for(let i=0;i<7;i++){const h=i/6;lock([[s*mix(.12,.8,h),1.757,.004],[s*mix(.55,1.1,h),1.73-.012*r,.009+.004*r],[s*mix(1.05,1.5,h),1.7-.018*r-.012*h,.029-.004*h],[s*mix(1.75,2.05,h),1.68-.014*r,.028],[s*mix(2.6,2.85,h),1.664-.008*r,.018]],.0145,tint(),.0085,7)}
  for(let r=0;r<2;r++)for(let i=0;i<9;i++){const a=PI+(i-4)*.32;lock([[a,1.765-.02*r,.004],[a+(PI-a)*.2,1.735-.02*r,.013],[a+(PI-a)*.55,1.7-.012*r,.02],[a+(PI-a)*.8,1.675,.018]],.0155,tint(),.007,4)}
  for(let i=0;i<9;i++){const a=PI+(i-4)*.27;lock([[a,1.605,.004],[a*.6+PI*.4,1.632,.014],[PI+(i-4)*.05,1.67,.018]],.0145,tint(),.006,4)}
  const y=1.668,z=-.138;for(let i=0;i<14;i++){const a=i*tau/14;strand(c,[[.004,.016],[.026,.026],[.045,.014],[.034,-.014]].map(([r,q],k)=>vec(r*cos(a+k*.55),y+r*.92*sin(a+k*.55),z-q)),.0155,.0085,shade(base,tint()),5,q=>vec(q.x,q.y-y,q.z-z-.01))}
  for(const s of [-1,1])for(let i=0;i<4;i++){const a=.95+i*.16,l=.05+.022*rnd();lock([[s*a,1.722,.018],[s*(a+.1),1.722-l*.4,.026],[s*(a-.03),1.722-l*.8,.02],[s*(a+.09),1.722-l*1.15,.024],[s*(a+.02),1.722-l*1.4,.017]],.0078,tint()*1.05,.005,7)}
 },
 rattenfaenger(o){
  const {rnd,tint,lock}=o;
  for(let r=0;r<3;r++)for(let i=0;i<16;i++){const a=mix(.72,tau-.72,(i+.5*(r%2))/15.5),k=turn(a),l=(.055+.05*rnd())*(abs(k)>1.7?1.7:abs(k)>1.1?1.25:.75),y=1.733-.012*r,d=.34*(rnd()-.4),q=.02+.014*rnd();lock([[k,y,.006],[k+d*.4,y-l*.35,q],[k+d,y-l*.75,q*.95],[k+d*1.5,y-l,q*(.7+.9*rnd())]],.0128,tint(),.0068,5)}
  for(let i=0;i<7;i++){const a=-.66+i*.22;lock([[a,1.745,.008],[a+.12,1.73,.018],[a+.26*(rnd()-.3),1.712-.014*rnd(),.015],[a+.1,1.7-.012*rnd(),.006]],.0092,tint()*1.05,.0055,5)}
  // A thin beard on the chin only. The rest is a week without a razor.
  const {c,p,b,g}=o,chin=shade(tone(p.hair,.8),.8,.74,0,5);c.bind(b.jaw);
  for(let r=0;r<4;r++)for(let i=0;i<13;i++){const a=mix(-.5,.5,(i+.5*(r%2))/12.5),y=1.6-.009*r+.012*abs(a),l=(.024+.016*rnd())*(1-.9*abs(a)),d=.1*(rnd()-.5);strand(c,[[a,y,.0005],[a+d*.5,y-l*.45,.005],[a+d*.3-a*.3,y-l,.004+.004*rnd()]].map(q=>vec(...g.at(...q))),.0058,.0036,shade(chin,.8+.4*rnd()),4)}
  c.bind(b.head);
 }
};
