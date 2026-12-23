// The people of the side jobs who had no face yet: Orrin, who went down into the
// gas main for an advance, and Enoch Bell, who missed his stop twenty years ago.
// The originals have no portraits, so both follow what the texts say of them.
import {PI,sin,cos,tau,max,shade,brass,iron,cloth,leather,tweed,mix} from './cast-mesh.js';
import {strap,button,wrist,place,count,sleeve,belt} from './cast-outfit.js';
import {beard,moustache,shirtcollar} from './cast-harbour.js';
import {neckcloth,braces} from './cast-north.js';
const umber=leather(0x3a2519);
const arms=(c,p,b)=>{for(const l of b.sides){sleeve(c,p,b,l);wrist(c,p,l)}};
// ---- Orrin, sailor -----------------------------------------------------------------
// Broad shoulders in a jersey, no jacket: that lies somewhere in the channel.
function orrin(c,p,b,g){
 arms(c,p,b);const wool=tweed(p.linen);c.bind(b.chest);
 for(let k=0;k<3;k++)c.pipe(Array.from({length:19},(_,i)=>{const a=tau*i/18;return [(.066-.002*k)*sin(a),1.498+.016*k-.017*max(0,cos(a)),(.065-.002*k)*cos(a)-.001,.0112,i%2?1.05:.78]}),.0112,shade(wool,.86+.11*k),5,false);
 // Ribs across the chest, and a hem that has been darned in another blue.
 for(let k=0;k<5;k++)c.pipe(Array.from({length:21},(_,i)=>{const a=-1.35+2.7*i/20,q=g.at(a,1.36-k*.034,.004);return [q[0],q[1],q[2],.0036,.8+.3*(i%2)]}),.0036,shade(wool,.8),4,false);
 strap(c,g,[[.35,1.19,.006],[.5,1.15,.007],[.62,1.12,.006]],tweed(0x5a7488),.03,.002,5);
 braces(c,b,g,umber,.013,.012);belt(c,p,b,g);
 // An empty sheath: the knife holds a slip of paper to a crate.
 c.bind(b.waist);const q=g.at(1.1,.955,.05);c.pipe([[q[0],q[1]+.03,q[2]],[q[0]+.006,q[1]-.06,q[2]+.006],[q[0]+.01,q[1]-.13,q[2]+.01]],.0125,umber,6);c.block(q[0],q[1]+.012,q[2]+.012,.016,.012,.004,brass);
 // A rag round the forearm, tied in a hurry.
 const l=b.sides[1],x=l.s*.232;c.bind(l.elbow);for(let k=0;k<3;k++)c.pipe(Array.from({length:13},(_,i)=>{const a=tau*i/12;return [x+.0425*sin(a),.955+.017*k+.004*sin(a*2+k),.004+.044*cos(a),.0095,.8+.25*sin(a*4+k)]}),.0095,cloth(k===1?0x8a5a4a:0xb0a68e),5,false);
}
// ---- Enoch Bell, stoker --------------------------------------------------------------
// In his best coat, on the way to a funeral, with a black band and wet to the bone.
function enoch(c,p,b,g){
 arms(c,p,b);shirtcollar(c,p,b,cloth(p.linen));neckcloth(c,p,b,g,cloth(0x1a1d22),{turns:1,r:.06,ends:.16});
 c.bind(b.chest);for(let k=0;k<4;k++)button(c,g,.0,1.33-k*.075,.0115,brass,.016);
 // The lamp of his trade hangs from the belt. It has gone out.
 c.bind(b.waist);const q=g.at(-1.05,.93,.055),from=count(c);c.body([[-.075,.03,.03],[-.06,.034,.034],[-.055,.022,.022],[.03,.024,.024],[.036,.034,.034],[.05,.03,.03],[.068,.01,.01]],iron,9);c.pipe(Array.from({length:9},(_,i)=>{const a=i/8*PI;return [.026*cos(a),.062+.05*sin(a),0]}),.0035,iron,4,false);place(c,from,[q[0],q[1]-.06,q[2]],[0,.4,0]);
 const weed=cloth(0x2e4a3a);c.bind(b.chest);for(const [a,y,h] of [[-.9,1.48,.16],[1.3,1.49,.22],[2.9,1.47,.24]])strap(c,g,[[a,y,.012],[a+.05,y-h*.5,.022],[a-.04,y-h,.024]],weed,.007,.003,7);
}
export const side={orrin,enoch};
const parted=(a)=>a>PI?a-tau:a;
export const sideWigs={
 // What the cap leaves free: thick and wet, down to the collar.
 orrin(o){
  const {rnd,tint,lock}=o;
  for(let r=0;r<3;r++)for(let i=0;i<17;i++){const a=mix(.95+.12*r,tau-.95-.12*r,(i+.5*(r%2))/16.5),k=parted(a),back=Math.abs(k)>1.7,y=1.716-.024*r,l=back?.078:.046,d=.2*(rnd()-.5),q=.009+.006*rnd();lock([[k,y,.003],[k+d*.4,y-l*.35,q],[k+d,y-l*.8,q],[k+d*1.3,y-l*1.15,q*.75]],.0135,tint(),.0065,5)}
  beard(o,o.p.beard,.02,.0095,5);moustache(o,o.p.beard,.033,.012);
 },
 // Thin hair, water running out of it, and a moustache that drips.
 enoch(o){
  const {rnd,tint,lock}=o;for(let r=0;r<2;r++)for(let i=0;i<18;i++){const a=mix(1.1,tau-1.1,(i+.5*r)/17.5),k=parted(a),y=1.752-.028*r,l=.09+.06*rnd()+(Math.abs(k)>1.9?.04:0),d=.16*(rnd()-.5);lock([[k,y,.004],[k+d*.4,y-l*.35,.014],[k+d,y-l*.7,.013],[k+d*1.3,y-l,.012]],.0105,tint(),.0055,6)}
  for(let i=0;i<11;i++){const h=i/10;lock([[-.95+.1*h,1.765+.024*h,.004],[-.4+.2*h,1.795,.009],[.5,1.797-.006*h,.009],[1.05+.2*h,1.758-.02*h,.008]],.0068,tint()*1.1,.004,7)}
  moustache(o,o.p.beard,.04,.024);moustache(o,o.p.beard,.034,.03);
 }
};
