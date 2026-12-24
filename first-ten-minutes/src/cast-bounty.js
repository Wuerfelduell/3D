// The people of the three bounties: Moe Harker, who steals the light out of the
// lamps, Dr. Vale with his bottles, Mag Ashdown with her crew. Clothes, hair, what
// they hold, and how they fight. Shapes follow the original sprites.
import {PI,sin,cos,tau,abs,max,min,exp,shade,brass,gilt,bronze,iron,pewter,cloth,leather,tweed,bulb,mix,ramp,clamp,vec} from './cast-mesh.js';
import {strap,button,wrist,place,count,sleeve,hand,belt,muffler,soil,grain,flesh} from './cast-outfit.js';
import {shirtcollar,beard,moustache} from './cast-harbour.js';
import {neckcloth} from './cast-north.js';
import {cape,tophat,bellWigs} from './cast-bells.js';
import {peakedcap} from './cast-ball.js';
import {strand} from './cast-heads.js';

const umber=leather(0x3a2519),nut=leather(0x5c361f),steel=shade(0xaeb6bb,1,.22,.95,1),wood=leather(0x5b3c25),hemp=tweed(0xa98d62);
const arms=(c,p,b)=>{for(const l of b.sides){sleeve(c,p,b,l);wrist(c,p,l)}};
// Light that can be turned down, see kindled() in cast-mesh.js.
const gas=k=>shade(0xffc877,1,.3,0,0,-k);

// ---- Joints ------------------------------------------------------------------------------
// What comes and goes. `loose` never takes part in the hand-over between two poses.
export const crafts=['lamp','quack','queen','dock'];
export function craftBones(j,p,base,sides,waist){
 const at=(name)=>j(base,0,0,0,name),own={craft:p.duet,rope:at('rope')};
 if(p.duet==='lamp'){own.grasp=j(sides[0].hand,-.232,.839,.015,'weapon');own.cage=j(waist,.215,.985,.15,'cage');own.flare=at('mantle');own.burst=at('burst')}
 if(p.duet==='quack'){own.bottle=at('bottle');own.sachets=[at('powder'),at('powder')];own.crate=at('case')}
 if(p.duet==='queen'){own.grasp=j(sides[0].hand,-.232,.839,.015,'weapon');own.hilt=j(waist,.2,1,.05,'hilt');own.glass=at('spyglass');own.flask=at('flask')}
 if(p.duet==='dock')own.missile=at('bottle');
 if(p.duet==='lamp'||p.duet==='queen')for(const l of sides)if(p.grip===l.s||p.grip===2)for(const k of ['shut','open'])l[k]=j(l.hand,l.s*.232,.839,.015,k+' hand');
 own.loose=['rope','grasp','cage','flare','burst','bottle','crate','hilt','glass','flask','missile'].map(k=>own[k]).filter(Boolean).concat(own.sachets||[]);
 return own;
}
// A bottle standing on the origin's height: neck up, the hand closes round its middle.
function flagon(c,[x,y,z],k,glass,{cork=true,n=7}={}){
 c.body([[-.055,.02,.02],[-.05,.0275,.0275],[.005,.0275,.0275],[.026,.0105,.0105],[.05,.0095,.0095],[.055,.0125,.0125]].map(([h,r,d])=>[y+h*k,r*k,d*k,z,x]),glass,n);
 if(cork)c.body([[.054,.0085,.0085],[.07,.0095,.0095]].map(([h,r,d])=>[y+h*k,r*k,d*k,z,x]),hemp,5);
}
function gear(c,p,b,g){
 for(const l of b.sides)if(l.open)hand(c,p,l,l.s,l.s*.232,true);
 // The cord round two wrists.
 c.bind(b.rope);for(let k=0;k<4;k++)c.pipe(Array.from({length:13},(_,i)=>{const a=i/12*tau;return [.062*sin(a),(k-1.5)*.013+.007*sin(a*2+k),.043*cos(a)]}),.0072,shade(hemp,.85+.1*(k%2)),4,false);
 c.pipe([[.05,.0,.04],[.075,-.05,.05],[.065,-.11,.04]],.006,hemp,4);c.pipe([[.04,.0,.045],[.035,-.06,.06],[.045,-.095,.055]],.006,shade(hemp,.8),4);
 const x=-.232,z=.015;
 if(b.craft==='lamp'){
  // A lamplighter's pole: ash, worn bright where the hands go, iron at both ends.
  c.bind(b.grasp);c.body([[-.03,.0125,.0125],[.2,.0135,.0135],[.66,.015,.015],[1.0,.0155,.0155],[1.4,.015,.015],[1.735,.0155,.0155]].map(r=>[...r,z,x]),j=>j===2||j===3?shade(wood,1.5):wood,7);
  for(const [y,h] of [[-.01,.07],[.1,.014],[1.71,.07],[.58,.014]])c.band(x,y,z,.0175,.0175,h,iron,7);
  c.pipe([[x,.0,z,.0105],[x,-.09,z-.004,.0105],[x,-.155,z+.022,.0105],[x,-.18,z+.075,.01],[x,-.155,z+.13,.0095],[x,-.095,z+.148,.0085],[x,-.05,z+.135,.0045]],.01,shade(iron,1.35),6);
  c.pipe([[x,-.09,z-.004,.009],[x,-.15,z-.03,.006],[x,-.2,z-.036,.0015]],.008,shade(iron,1.35),5);
  for(let k=0;k<5;k++)c.band(x,.8+k*.02,z,.0178,.0178,.012,shade(hemp,.6+.12*(k%2)),6);
  // The stolen mantle in its wire cage.
  c.bind(b.cage);const [X,Y,Z]=[.215,.88,.15];
  c.body([[-.068,.034,.034],[-.06,.039,.039],[-.048,.036,.036],[-.044,.017,.017]].map(([h,r,d])=>[Y+h,r,d,Z,X]),bronze,9);
  c.body([[.05,.036,.036],[.058,.039,.039],[.072,.024,.024],[.085,.008,.008]].map(([h,r,d])=>[Y+h,r,d,Z,X]),bronze,9);
  c.body([[-.044,.014,.014],[-.026,.0225,.0225],[.012,.021,.021],[.036,.01,.01]].map(([h,r,d])=>[Y+h,r,d,Z,X]),j=>gas([2.4,4.6,4.2,2.6][j]),8);
  for(let k=0;k<7;k++){const a=k*tau/7;c.pipe([[-.05,.036],[-.02,.043],[.02,.043],[.052,.035]].map(([h,r])=>[X+r*sin(a),Y+h,Z+r*cos(a)]),.0024,iron,3,false)}
  c.pipe(Array.from({length:15},(_,i)=>{const a=i/14*tau;return [X+.0435*sin(a),Y,Z+.0435*cos(a)]}),.0024,iron,3,false);
  c.pipe([[X-.018,Y+.08,Z],[X-.012,Y+.115,Z-.012],[X,Y+.125,Z-.02],[X+.012,Y+.115,Z-.012],[X+.018,Y+.08,Z]],.0036,iron,4,false);
  // Another one for the ground, and the light that jumps out of it.
  c.bind(b.flare);c.body([[-.04,.012,.012],[-.02,.024,.024],[.015,.022,.022],[.04,.009,.009]].map(r=>[...r,0,0]),bulb(0xffdf9e,4.4),8);c.body([[-.055,.016,.016],[-.038,.02,.02]].map(r=>[...r,0,0]),bronze,7);
  c.bind(b.burst);for(let k=0;k<13;k++){const a=k*2.399,h=.12+.85*((k*.618)%1),r=.34+.2*((k*.37)%1),w=.03,q=[r*sin(a)*(1-h*.45),r*h,r*cos(a)*(1-h*.45)];for(const e of [0,1])c.face([w*cos(a),.01,-w*sin(a)],q,[-w*cos(a),.01,w*sin(a)],bulb(k%3?0xffb347:0xfff0c4,3),!!e)}
  c.ball(0,.03,0,.085,.06,.085,bulb(0xfff2cf,4),8,4);
 }
 if(b.craft==='quack'){
  const green=shade(0x7fc02c,1.05,.16,.05,0,.55);
  c.bind(b.bottle);flagon(c,[0,0,0],1.18,green,{n:9});c.grid(2,5,(j,i,u)=>{const a=(u-.5)*1.7;return [.0332*sin(a),-.045+.032*j,.0332*cos(a)]},cloth(0xd8c9a0),false,false);
  b.sachets.forEach(o=>{c.bind(o);c.ball(0,0,0,.021,.018,.021,cloth(0xcfc39a),7,4);c.ball(0,.012,0,.013,.012,.013,shade(0xa9d63a,1,.9,0,0,.7),6,3);c.pipe([[0,.014,0,.007],[.004,.03,0,.011]],.008,cloth(0xb7a878),5)});
  // The case: oak, brass corners, and the whole pharmacy looking out at the top.
  c.bind(b.crate);const [W,H,D]=[.34,.17,.17],oak=leather(0x7a4e2c);
  c.block(0,-.01,0,W,H-.02,D,oak);for(const s of [-1,1]){c.block(s*W/2,.0,0,.014,H+.01,D+.012,shade(oak,.72));for(const y of [-.08,.075])c.block(s*(W/2-.012),y,D/2+.003,.034,.024,.006,brass)}
  c.block(0,.055,D/2+.002,W,.014,.006,shade(oak,.7));c.block(0,-.045,D/2+.002,W,.014,.006,shade(oak,.7));c.grid(1,1,(j,i)=>[(i-.5)*.17,-.03+j*.062,D/2+.007],cloth(0xd8c9a0),false,false);
  for(let k=0;k<3;k++)c.block(0,.016-k*.015,D/2+.0085,.12-.03*(k%2),.0035,.001,cloth(0x2a1c18));
  for(let i=0;i<5;i++)for(let k=0;k<2;k++)flagon(c,[-.128+.064*i,.092+.008*((i+k)%2),-.038+.076*k],.92,[green,shade(0xb5762a,1,.18,.05,0,.3),shade(0x5fa8a0,1,.18,.05,0,.3)][(i*2+k)%3],{n:5,cork:k===1});
  c.pipe(Array.from({length:9},(_,i)=>{const a=i/8*PI;return [.17*cos(a),.07+.13*sin(a),0]}),.0075,umber,5,false);
 }
 if(b.craft==='queen'){
  // Short and broad, sharpened by herself; the basket is cut from ship's brass.
  c.bind(b.grasp);const at=t=>[mix(.775,.07,t),mix(.0185,.0255,ramp(0,.75,t))*(t>.97?.12:t>.9?.62:1),.0048*(1-.45*t),z+.075*t*t-.004];
  c.body(Array.from({length:11},(_,i)=>{const [y,d,w,Z]=at(1-i/10);return [y,w,d,Z,x]}),steel,6);
  c.pipe(Array.from({length:7},(_,i)=>{const [y,,w,Z]=at(.05+.7*i/6);return [x+w*.75,y,Z-.006,.0022]}),.0022,shade(steel,.5),3,false);
  hilt(c,x,z);
  c.bind(b.hilt);const from=count(c);hilt(c,0,0);place(c,from,[.203,.36,-.42],[.54,0,0]);
  // Spyglass: three draws of brass, leather in the hand. Eyepiece at the origin.
  c.bind(b.glass);const n=count(c);c.body([[.0,.0135,.0135],[.012,.0165,.0165],[.02,.0125,.0125],[.1,.0125,.0125],[.102,.0165,.0165],[.19,.0165,.0165],[.192,.0215,.0215],[.33,.0225,.0225],[.335,.026,.026],[.35,.026,.026]].map(r=>[...r,0,0]),j=>j>5&&j<8?umber:j===5||j===2?gilt:brass,9);place(c,n,[0,0,0],[PI/2,0,0]);
  c.ball(0,0,.35,.021,.021,.004,shade(0x7fb4c4,1.1,.1,.3),9,3);
  // Hip flask.
  c.bind(b.flask);c.body([[-.062,.03,.011],[-.055,.037,.0155],[.03,.037,.0155],[.045,.024,.012],[.052,.0095,.0095],[.07,.0095,.0095],[.072,.012,.012],[.084,.012,.012]].map(r=>[...r,0,0]),j=>j>3?gilt:pewter,9);c.body([[-.05,.0385,.017],[.0,.0385,.017]].map(r=>[...r,0,0]),nut,9,null,false);
 }
 if(b.craft==='dock'){c.bind(b.missile);flagon(c,[0,0,0],1.25,shade(0x4c5a2a,1,.16,.05),{cork:false,n:8})}
}
function hilt(c,x,z){
 c.body([[.77,.0135,.024],[.782,.0135,.024],[.786,.012,.0145],[.85,.0135,.016],[.9,.0125,.0145],[.914,.0165,.019],[.93,.0165,.019],[.938,.007,.008]].map(r=>[...r,z,x]),j=>j<2||j>4?brass:umber,7);
 // A shell round the knuckles, pierced, with a rolled rim.
 const shell=(j,i)=>{const t=j/6,a=mix(-1.25,1.25,i/6),r=.016+.05*sin(PI*min(1,.12+t*.88))**.7;return [x+r*sin(a)*.92,mix(.775,.918,t),z+r*cos(a)]};
 c.grid(6,6,(j,i)=>shell(j,i),j=>j%2?brass:shade(brass,.8),false,true);c.grid(6,6,(j,i)=>{const q=shell(j,i);return [x+(q[0]-x)*.94,q[1],z+(q[2]-z)*.94,.5]},bronze,false,false);
 for(const i of [0,6])c.pipe(Array.from({length:7},(_,j)=>shell(j,i)),.0042,gilt,4,false);
}

// ---- Clothes -----------------------------------------------------------------------------
const patch=(c,g,a,y,w,h,t,o=.011)=>{c.grid(3,3,(j,i)=>g.at(a+(i/3-.5)*w+.02*sin(j*3+i),y+(j/3-.5)*h+.004*sin(i*4),o),t,false,false);for(const e of [0,1])c.pipe([0,1,2,3].map(j=>g.at(a+(e-.5)*w,y+(j/3-.5)*h,o+.001)),.0022,shade(t,.5),3,false)};
// On the skirts of a coat: j along the length, u from the front edge backwards.
const sewn=(c,p,s,j,u,w,h,t)=>{const at=c.skirts.find(q=>q.s===s).at;c.grid(2,3,(k,i)=>at(j+(1-k/2)*h,u+i/3*w,.006),t,false,s<0)};
function harker(c,p,b,g){
 arms(c,p,b);const rag=[tweed(0x5a4030),tweed(0x34302f),tweed(0x6a5238),tweed(0x4a2f2a)];
 // Lapels and shirt disappear below the scarf. The coat is more patch than coat.
 c.bind(b.chest);patch(c,g,-.95,1.36,.42,.1,rag[0]);patch(c,g,.82,1.2,.36,.09,rag[1]);patch(c,g,2.6,1.33,.55,.13,rag[2]);patch(c,g,3.9,1.18,.4,.1,rag[3]);
 c.bind(b.waist);sewn(c,p,1,3,.12,.2,2.2,rag[2]);sewn(c,p,-1,5,.25,.24,1.8,rag[0]);sewn(c,p,-1,2,.62,.2,2,rag[1]);sewn(c,p,1,5,.6,.2,1.6,rag[3]);
 for(const l of b.sides){const x=l.s*.232;c.bind(l.elbow);c.grid(3,4,(j,i)=>{const a=PI+(i/4-.5)*1.7,r=.0705+.003*sin(j*2);return [x+r*sin(a),1.19-j*.04,r*1.06*cos(a),1,l.arm.index,ramp(1.085,1.2,1.19-j*.04)]},rag[l.s<0?2:0],false,true)}
 for(let j=0;j<3;j++){c.bind(b.chest);button(c,g,.09,1.08+j*.075,.0105,j===1?pewter:bronze,.012)}
 belt(c,p,b,g);muffler(c,p,b,g);
 // Wire and a pair of pliers on the other hip.
 c.bind(b.waist);const q=g.at(-1.15,.96,.06);for(let k=0;k<3;k++)c.pipe(Array.from({length:13},(_,i)=>{const a=i/12*tau;return [q[0]-.01+.004*k,q[1]-.02+(.05+.004*k)*cos(a),q[2]+(.042+.003*k)*sin(a)]}),.0032,k%2?bronze:iron,3,false);
 for(const s of [-1,1])c.pipe([[q[0]+.02,q[1]+.05,q[2]+.055+s*.012],[q[0]+.018,q[1]-.02,q[2]+.055+s*.014],[q[0]+.016,q[1]-.05,q[2]+.055],[q[0]+.015,q[1]-.085,q[2]+.055-s*.007]],.0055,iron,4);
 soil(c,0,(x,y,z)=>[.6*ramp(.42,.8,grain(x*1.2,y,z*1.1)),cloth(0x0d0d10)]);
 gear(c,p,b,g);
}
function vale(c,p,b,g){
 arms(c,p,b);const lime=cloth(0x4f5c26),mustard=cloth(0xb98a2c);shirtcollar(c,p,b,cloth(0xd8cfb4));neckcloth(c,p,b,g,mustard,{turns:2,r:.063,bow:true});
 c.bind(b.chest);for(let k=0;k<4;k++)button(c,g,0,1.3-k*.062,.0085,gilt,.012);
 c.pipe([[.03,1.17],[.18,1.13],[.36,1.125],[.5,1.15]].map(([a,y])=>g.at(a,y,.013)),.0026,gilt,4);
 const glass=[shade(0x8fcf34,1,.16,.05,0,.6),shade(0xc98a2e,1,.18,.05,0,.35),shade(0x58a79c,1,.18,.05,0,.35),shade(0xa8455a,1,.18,.05,0,.3)];
 // The coat falls open: its lining is a shop window.
 for(const {s,at} of c.skirts){const tail=b.tails[s<0?0:1];c.bind(b.waist);
  c.grid(8,3,(j,i)=>at(j,i/3*.24,.007),(j)=>j===8?shade(lime,.7):lime,false,s>0);
  for(let j=0;j<5;j++)for(let k=0;k<2;k++){const q=at(1.35+j*1.3,.06+.11*k,.02),from=count(c);flagon(c,[0,0,0],.62,glass[(j*2+k+(s>0?1:0))%4],{n:4,cork:false});place(c,from,q.slice(0,3),[0,s*(.4+.3*k),0]);for(let i=from;i<count(c);i++){c.skin.splice(i*4,4,b.waist.index,q[4],q[6],0);c.weights.splice(i*4,4,1-q[5]-q[7],q[5],q[7],0)}
   const r=at(1.35+j*1.3,.02+.11*k,.034),t=at(1.35+j*1.3,.1+.11*k,.034);c.pipe([r,q.with(2,q[2]+.02),t].map(v=>[v[0],v[1],v[2],.004,1,...v.slice(4)]),.004,umber,3,false)}}
 // And a row of them across the chest.
 c.bind(b.chest);for(const s of [-1,1]){strap(c,g,[[s*.66,1.46,.024],[s*.74,1.33,.028],[s*.72,1.18,.026]],lime,.012,.003,8);for(let k=0;k<4;k++){const q=g.at(s*(.68+.03*(k%2)),1.425-k*.066,.028);flagon(c,q,.56,glass[(k+(s>0?2:0))%4],{n:5})}}
 // The strap that carries the case.
 strap(c,g,[[-1.25,1.49,.015],[-.3,1.36,.016],[.6,1.16,.016],[1.35,1.03,.016]],umber,.024,.004,14);strap(c,g,[[-1.25,1.49,.015],[-2.3,1.38,.015],[-3.7,1.16,.016],[-4.93,1.03,.016]],umber,.016,.004,14);
 gear(c,p,b,g);
}
function ashdown(c,p,b,g){
 arms(c,p,b);shirtcollar(c,p,b,cloth(0xd9d0ba));neckcloth(c,p,b,g,cloth(0x23303a),{turns:1,r:.055,ends:.09});
 c.bind(b.chest);for(let j=0;j<4;j++)for(const s of [-1,1])button(c,g,s*.115,1.09+j*.062,.0088,gilt,.012);
 c.pipe([[-.1,1.2],[.08,1.155],[.28,1.16],[.44,1.2]].map(([a,y])=>g.at(a,y,.016)),.0026,gilt,4);
 cape(c,p,b,p.outer,{low:2.9,lift:.014,lined:false});
 // Belt with a big square buckle, and the scabbard of the cutlass.
 c.bind(b.waist);c.grid(2,24,(j,i,u)=>{const q=g.at(u*tau,1.015+j*.024,[.024,.032,.024][j]);q.push([.7,1,.75][j]);return q},umber);
 const q=g.at(0,1.039,.04);c.pipe([[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]].map(([X,Y])=>[q[0]+X*.03,q[1]+Y*.026,q[2]]),.0055,gilt,4,false);c.pipe([[q[0]-.028,q[1],q[2]+.004],[q[0]+.02,q[1],q[2]+.006]],.004,brass,4);
 c.bind(b.waist);const at=t=>[.205+.05*t,1.02-.5*t,-.03-.3*t];c.pipe([0,.15,.5,.85,1].map((t,i)=>[...at(t),[.022,.0215,.0215,.018,.008][i],1,b.tails[1].index,.55*t]),.02,leather(0x2a1c18),7);
 for(const t of [.03,.5,.93])c.pipe([[...at(t-.025),.0245,1,b.tails[1].index,.55*t],[...at(t+.025),.0235,1,b.tails[1].index,.55*t]],.024,brass,7);
 for(const l of b.sides){const x=l.s*.232;c.bind(l.elbow);for(const y of [.925,.943])c.band(x,y,0,.0665,.0665,.006,gilt,11)}
 gear(c,p,b,g);
}
function schmuggler(c,p,b,g){
 arms(c,p,b);const wool=tweed(p.linen);c.bind(b.chest);
 for(let k=0;k<3;k++)c.pipe(Array.from({length:15},(_,i)=>{const a=tau*i/14;return [(.066-.002*k)*sin(a),1.498+.016*k-.017*max(0,cos(a)),(.065-.002*k)*cos(a)-.001,.0112,i%2?1.05:.78]}),.0112,shade(wool,.86+.11*k),5,false);
 for(let j=0;j<3;j++)for(const s of [-1,1])button(c,g,s*.36,1.05+j*.07,.0115,bronze,.012);
 belt(c,p,b,g);
 // A docker's hook in the belt.
 c.bind(b.waist);const q=g.at(-1.0,1.0,.05);c.pipe([[q[0],q[1]+.05,q[2],.006],[q[0]-.004,q[1]-.06,q[2]+.01,.006],[q[0]-.004,q[1]-.11,q[2]+.035,.0058],[q[0]-.004,q[1]-.095,q[2]+.07,.005],[q[0]-.004,q[1]-.06,q[2]+.075,.002]],.006,iron,5);c.pipe([[q[0]-.004,q[1]+.05,q[2]-.035],[q[0]-.004,q[1]+.05,q[2]+.035]],.0115,wood,6);
 gear(c,p,b,g);
}
export const bounty={harker,vale,ashdown,schmuggler};

// ---- Faces and hats ------------------------------------------------------------------------
export function bountywear(c,p,b,f,g){
 c.bind(b.head);
 if(p.dock==='harker'){
  // The scarf goes up over mouth and nose; soot where he breathes through it.
  const wool=tweed(p.scarf),y=(t,a)=>mix(1.552,1.657-.02*ramp(.5,1.9,abs(a)),t);
  c.grid(6,26,(j,i,u)=>{const a=(u-.5)*tau,t=j/6,h=y(t,a),q=g.at(a,max(1.572,h),.0135+.004*sin(a*5+t*7)+.0035*sin(t*17+a)),n=exp(-((a/.3)**2))*ramp(.35,.95,t);return [q[0],h,q[2]+.0185*n+(a===0?0:0),.8+.32*sin(t*17+a)+.12*sin(a*7)]},wool,true,false);
  c.pipe(Array.from({length:27},(_,i)=>{const a=(i/26-.5)*tau,h=y(1,a),q=g.at(a,h,.0125);return [q[0],h,q[2]+.0185*exp(-((a/.3)**2)),.0068,.9+.2*sin(a*9)]}),.0068,shade(wool,1.25),5,false);
 }
 if(p.dock==='vale'){
  // The hat sits askew, tipped over one ear.
  const from=count(c),lean=.12;tophat(c,p,b);place(c,from,[1.76*sin(lean),1.76*(1-cos(lean)),0],[0,0,lean]);
  // All his teeth, all the time.
  const Y=x=>1.6195+.0125*(abs(x)/.036)**1.7+g.shift(1.6195),front=(x,o)=>g.front(x,1.6195)+o;
  c.grid(1,12,(j,i,u)=>{const x=(2*u-1)*.034,k=1-(2*u-1)**2;return [x,Y(x)+(j-.55)*.0125*k**.45,front(x,.0042),i%2?1:.93]},shade(0xe9dfc2,1.05,.3),false,false);
  for(let i=1;i<9;i++){const x=(i/9*2-1)*.03,k=1-(x/.034)**2;c.pipe([[x,Y(x)-.0065*k**.45,front(x,.0047)],[x,Y(x)+.0052*k**.45,front(x,.0047)]],.0007,cloth(0x4a3020),3,false)}
  for(const e of [-1,1])c.pipe(Array.from({length:13},(_,i)=>{const x=(i/12*2-1)*.0365,k=max(0,1-(x/.0365)**2);return [x,Y(x)+e*.0072*k**.45,front(x,.0032),.0024*(.5+.5*k)]}),.0024,shade(0x8a4236,1,.5,0,4),4,false);
 }
 if(p.dock==='ashdown'){
  peakedcap(c,p,b,{band:0x15181c});
  // An anchor where a navy would have its crown.
  const tip=(x,y,z)=>[x,y-.1*(z+.01)+.004,z-.004],q=tip(0,1.754,.121),P=(x,y)=>[q[0]+x,q[1]+y,q[2]+.002];
  c.pipe([P(0,.014),P(0,-.013)],.0026,gilt,4);c.pipe([P(-.008,.007),P(.008,.007)],.0022,gilt,4);c.pipe([-1,-.6,0,.6,1].map(t=>P(.0125*t,-.013+.0075*t*t)),.0025,gilt,4);
  // The scar runs through the brow and goes on below the eye.
  const old=shade(0xf0c3a4,1.12,.5,0,4);c.pipe([[.4,1.733],[.425,1.716],[.44,1.703],[.455,1.695]].map(([a,y],i)=>[...g.at(a,y,.0012),[.0012,.0026,.0028,.0014][i]]),.0025,old,4,false);c.pipe([[.45,1.667],[.475,1.655],[.485,1.643],[.52,1.63]].map(([a,y],i)=>[...g.at(a,y,.001),[.0012,.0024,.0022,.0008][i]]),.0024,old,4,false);
  for(const s of [-1,1]){const X=g.wide(1.65)*s+s*.005;c.pipe(Array.from({length:9},(_,i)=>{const a=i/8*tau;return [X,1.634+.0115*cos(a),.0115*sin(a)-.002]}),.0019,gilt,4,false)}
 }
}
export const bountyWigs={
 harker(o){bellWigs.kaminkehrer(o)},
 // Thin on top under the hat, wild and pointed at the back.
 vale(o){
  const {rnd,tint,lock}=o;
  for(let r=0;r<3;r++)for(let i=0;i<13;i++){const a=mix(1.3,tau-1.3,(i+.5*(r%2))/12.5),k=a>PI?a-tau:a,y=1.735-.03*r-.02*(1-ramp(1.4,2,abs(k))),d=.14*(k<0?1:-1)*rnd(),q=.014+.02*rnd();lock([[k,y,.003],[k+d*.4,y-.02,q],[k+d,y-.045,q+.012],[k+d*1.4,y-.058+.03*rnd(),q+.034+.022*rnd()]],.0155,tint(),.007,5)}
  for(const s of [-1,1])for(let i=0;i<4;i++)lock([[s*(1.22-.03*i),1.71-.014*i,.003],[s*(1.17-.05*i),1.692-.014*i,.011],[s*(1.1-.05*i),1.674-.014*i,.006]],.0095,tint(),.005,4);
  // A small waxed moustache, both ends up.
  for(const s of [-1,1])for(let i=0;i<3;i++)strand(o.c,[[.002,1.6365,.004],[.016,1.635-.002*i,.0075],[.032,1.633-.002*i,.006],[.046,1.644-.001*i,.004]].map(([x,y,e])=>vec(s*x,y+o.g.shift(y),o.g.front(s*x,1.632)+e-(x<.01?.0105*o.f.nose:0))),.0042,.003,shade(o.p.beard,.8+.2*i,.6,0,5),5,q=>vec(q.x*.5,-.15,1));
 },
 // Salt has made the curls heavy: from under the cap down to the shoulders.
 ashdown(o){
  const {c,g,base,rnd,tint,lock}=o;
  for(let r=0;r<2;r++)for(let i=0;i<17;i++){const a=mix(1.12,tau-1.12,(i+.5*r)/16.5),k=a>PI?a-tau:a,back=ramp(1.4,2.4,abs(k)),turn=rnd()*tau,len=.2+.05*back+.04*rnd()-.03*r,q=g.at(k,1.728-.02*r,.006),R=.102+.02*back+.012*r;
   strand(c,Array.from({length:7},(_,j)=>{const t=j/6,w=.0125*ramp(0,.3,t),e=turn+t*8.5,d=mix(Math.hypot(q[0],q[2]),R+.012*t,ramp(0,.35,t));return vec(d*.93*sin(k)+w*sin(e)*cos(k),q[1]-len*t,d*1.05*cos(k)-.012*back+w*cos(e))}),.0185,.0105,shade(base,tint()),8)}
  // Two long ones before the ears and a few that the wind pulls out.
  for(const s of [-1,1])for(let i=0;i<4;i++)lock([[s*(.95+.08*i),1.742,.008],[s*(1.0+.08*i),1.715,.021],[s*(.93+.09*i),1.685-.004*i,.012],[s*(1.02+.08*i),1.655-.006*i,.022],[s*(.96+.09*i),1.625-.01*i,.017]],.0105,tint(),.006,7);
  for(let i=0;i<5;i++)lock([[-.55+.2*i,1.744,.007],[-.42+.2*i,1.733,.018],[-.3+.2*i,1.72,.013]],.009,tint(),.005,4);
 },
 schmuggler(o){bellWigs.kaminkehrer(o);beard(o,o.p.beard,.018,.0095,3);moustache(o,o.p.beard,.031,.009)}
};

// ---- How they fight -----------------------------------------------------------------------
// Key poses as in cast.js: right hand, left hand (place, fingers, turn), then how far they
// stand higher, bend, turn, tip the head, move ahead and rise on their toes.
const stun=[[0],[.14,[-.3,.98,.36,-.1,-.4,.8,.4],[.1,1.44,.28,-.5,.8,.1,1.2,1],[-.1,.4,0,.28,0,0]],[.86,[-.3,.96,.36,-.1,-.4,.8,.4],[.1,1.42,.28,-.5,.8,.1,1.2,1],[-.12,.44,0,.32,0,0]],[1]];
const knee=[[0],[.35,[-.4,1.24,.38,-.3,.3,.9,1],[.4,1.2,.36,.3,.2,.95,1],[0,-.08,.05,-.2,-.02,0]],[.75,[-.26,.42,.36,-.1,-.85,.5,.5],[.19,.72,.32,-.35,-.5,.75,.6],[-.02,.3,.08,.3,.02,0]],[1,[-.25,.34,.36,-.1,-.8,.55,.5],[.18,.69,.3,-.35,-.55,.7,.6],[-.05,.42,.1,.42,.02,0]]];
const pain=right=>[[[0,right,[.08,1.42,.3,-.5,.8,.2,1.2],[-.03,-.08,-.2,.12,-.06,0]]]];
const L=[.2,1.1,.3,.1,.3,.9,.6];
// The pole: both hands are on it, the left one is led by the right, see lead().
const swept=[[-.08,1.16,.62,.12,-.04,1,.3],L,[-.08,.2,.4,-.1,.13,0]],through=[[.2,1.12,.48,.86,-.08,.4,.3],L,[-.09,.16,.62,-.04,.12,0]];
const low0=[[-.06,.84,.56,.1,-.42,.9,.3],L,[-.2,.46,.36,-.2,.13,0]],low1=[[-.2,.84,.56,-.12,-.42,.9,.3],L,[-.2,.44,-.26,-.2,.13,0]];
export const lamplight={
 ready:[[[0,[-.2,1.06,.36,.16,.42,.9,.3],L,[-.035,.16,-.16,.0,0,0]]]],
 hurt:pain([-.38,1.08,.2,-.25,.75,.5,.3]),
 hook:[[[0],[.3,[-.46,1.26,.0,-.9,.24,-.12,.3],L,[-.04,.04,-.66,-.02,-.05,.01]],[.48,[-.48,1.3,-.06,-.86,.26,-.42,.3],L,[-.05,.02,-.8,-.02,-.08,.015]],[.56,...swept],[.66,...through],[.78,...through],[1]]],
 trip:[[[0],[.32,[-.46,.98,.06,-.86,-.2,.2,.3],L,[-.14,.3,-.5,-.12,-.04,0]],[.48,[-.48,.96,.0,-.92,-.22,-.02,.3],L,[-.17,.34,-.6,-.14,-.05,0]],[.56,...low0],[.66,[.16,.86,.48,.7,-.38,.6,.3],L,[-.2,.44,.56,-.12,.12,0]],[.74,[.16,.86,.48,.7,-.38,.6,.3],L,[-.2,.44,.56,-.12,.12,0]],[1]],
  [[0,[.16,.86,.48,.7,-.38,.6,.3],L,[-.2,.44,.56,-.12,.12,0]],[.4,[.2,.92,.4,.92,-.26,.2,.3],L,[-.16,.38,.68,-.12,-.02,0]],[.48,[.2,.93,.38,.95,-.24,.1,.3],L,[-.16,.37,.72,-.12,-.03,0]],[.56,...low1],[.67,[-.44,.9,.4,-.8,-.36,.46,.3],L,[-.18,.38,-.5,-.12,.11,0]],[.75,[-.44,.9,.4,-.8,-.36,.46,.3],L,[-.18,.38,-.5,-.12,.11,0]],[1]]],
 // He goes into the knees, jumps, hangs in the air with the pole behind his head, and comes down with it.
 mast:[[[0],[.17,[-.24,.96,.3,-.1,.4,.9,.3],L,[-.24,.5,-.1,-.25,-.05,0]],[.31,[-.14,1.72,.16,.0,.86,-.5,.3],L,[-.04,-.16,-.1,.05,.02,.04]],[.46,[-.12,1.8,.08,.02,.66,-.76,.3],L,[-.1,-.26,-.12,.16,.04,.02]],[.56,[-.1,1.06,.62,.04,-.4,.92,.3],L,[-.2,.5,.1,-.24,.16,0]],[.72,[-.1,.98,.6,.05,-.46,.88,.3],L,[-.26,.56,.12,-.1,.15,0]],[1]]],
 // The mantle comes off the belt, goes up, and he looks away before it bursts.
 glare:[[[0],[.17,[-.36,1.08,.26,-.1,.98,.16,.3],[.27,.99,.2,-.1,-.8,.4,.4],[-.05,.2,.24,.24,0,0]],[.4,[-.4,1.12,.2,-.14,.97,.1,.3],[.3,1.8,.08,.1,.92,-.1,.6],[.0,-.14,.34,-.18,-.03,.03]],[.49,[-.4,1.13,.18,-.14,.97,.08,.3],[.28,1.9,.0,.08,.86,-.4,.6],[.02,-.2,.4,-.2,-.05,.05]],[.56,[-.42,1.02,.12,-.2,.95,.1,.3],[.16,.8,.62,-.05,-.6,.8,.6],[-.16,.48,-.3,.3,.12,0]],[.72,[-.42,1.02,.12,-.2,.95,.1,.3],[-.02,1.5,.3,-.92,.36,.02,1.2],[-.12,.22,-.46,.28,.03,0]],[1]]],
 open:[stun],down:[knee]
};
// Vale never hits anybody. He throws, pours and drops things, with a bow to the audience.
const offer=s=>{const near=[s*.05,1.34,.82,s*.06,.12,1,1.4],far=[-s*.46,1.3,-.02,-s*.7,.3,.5,1];return s<0?[near,far,[-.04,.2,.46,-.12,.14,0]]:[far,near,[-.04,.2,-.46,-.12,.14,0]]};
const pinch=s=>{const near=[s*.36,1.56,.04,s*.1,.9,-.2,.5],far=[-s*.24,1.2,.44,-s*.05,.3,1,1.3];return s<0?[near,far,[.0,-.08,-.5,-.08,-.06,.015]]:[far,near,[.0,-.08,.5,-.08,-.06,.015]]};
export const physic={
 ready:[[[0,[-.28,1.24,.36,.04,.95,.25,.7],[.38,1.14,.3,.4,.28,.86,1.2],[.0,.02,-.12,-.05,0,0]]]],
 hurt:pain([-.4,1.16,.2,-.4,.5,.7,.6]),
 powder:[-1,1].map((s,n)=>[[0,...(n?offer(-s):[])],[.36,...pinch(s)],[.48,...pinch(s)],[.56,...offer(s)],[.7,...offer(s)],[1]]),
 bottle:[[[0],[.3,[-.44,1.6,-.02,-.2,.92,-.2,.5],[.14,1.34,.62,.0,.2,1,1.2],[-.02,-.1,-.58,-.06,-.07,.01]],[.48,[-.44,1.7,-.1,-.16,.84,-.5,.5],[.12,1.4,.64,.0,.25,1,1.2],[-.01,-.18,-.68,-.08,-.1,.02]],[.56,[-.08,1.42,.78,.06,-.1,1,.5],[.44,1.16,-.04,.6,-.1,.6,1],[-.06,.3,.5,-.18,.17,0]],[.7,[.0,1.12,.7,.2,-.6,.8,.5],[.44,1.14,-.04,.6,-.1,.6,1],[-.09,.38,.58,-.1,.16,0]],[1]]],
 // Head back, elbow high, and down it goes.
 brew:[[[0],[.2,[-.24,1.36,.38,.06,.95,.1,.7],[.36,1.12,.3,.4,.2,.9,1.1],[.0,.02,-.1,-.02,0,0]],[.44,[-.02,1.64,.235,.2,-.3,-.9,.5,1],[.46,1.24,.1,.7,.3,.5,1.2],[.01,-.12,-.06,-.3,-.03,0]],[.52,[.0,1.69,.215,.12,-.42,-.9,.5,1],[.5,1.3,.06,.8,.3,.4,1.2],[.02,-.2,-.06,-.42,-.05,.01]],[.7,[.0,1.69,.215,.12,-.42,-.9,.5,1],[.5,1.3,.06,.8,.3,.4,1.2],[.02,-.2,-.06,-.42,-.05,.01]],[.82,[-.42,1.3,.3,-.5,.5,.6,.7],[.42,1.3,.3,.5,.5,.6,1.1],[-.02,.1,.0,.1,.02,0]],[1]]],
 crate:[[[0],[.15,[-.05,1.0,.3,.3,-.6,.7,.4],[.27,1.0,.28,-.1,-.6,.7,.4],[-.08,.26,.3,.2,0,0]],[.36,[-.2,1.82,.16,.3,.9,.1,.9],[.2,1.82,.16,-.3,.9,.1,.9],[.0,-.16,.0,-.22,-.04,.03]],[.49,[-.2,1.92,.06,.3,.9,-.05,.9],[.2,1.92,.06,-.3,.9,-.05,.9],[.03,-.28,.0,-.3,-.07,.06]],[.56,[-.2,.86,.6,.3,-.5,.8,.9],[.2,.86,.6,-.3,-.5,.8,.9],[-.17,.5,.0,-.1,.15,0]],[.74,[-.2,.78,.58,.3,-.55,.75,.9],[.2,.78,.58,-.3,-.55,.75,.9],[-.2,.54,.0,.06,.14,0]],[1]]],
 open:[stun],down:[knee]
};
// Mag Ashdown: one hand for the blade, the other for herself, and the boots do the rest.
const hip=[.25,1.03,.1,-.62,-.7,.15,.6];
const cut0=[[-.08,1.24,.72,.1,-.12,1,.4],[.44,1.12,-.04,.5,-.4,.5,.8],[-.06,.2,.46,-.08,.15,0]],cut0b=[[.22,1.06,.52,.9,-.3,.36,.4],[.44,1.1,-.06,.5,-.4,.5,.8],[-.08,.2,.66,-.02,.14,0]];
const cut1=[[-.12,1.26,.72,-.1,-.02,1,.4],[.42,1.16,.0,.5,-.2,.6,.8],[-.06,.18,-.2,-.08,.15,0]],cut1b=[[-.52,1.22,.42,-.92,-.04,.36,.4],[.42,1.14,.0,.5,-.2,.6,.8],[-.07,.14,-.46,-.04,.13,0]];
const kick=s=>[[-.46,1.3,.1,-.5,.7,.35,.4],[.48,1.28,.08,.6,.45,.55,1],[.0,-.2,-s*.36,.06,-.02,.01]],coil=s=>[[-.32,1.24,.34,-.15,.7,.6,.4],[.34,1.24,.3,.1,.5,.85,1],[-.03,.12,s*.2,.02,-.05,0]];
export const boarding={
 ready:[[[0,[-.25,1.12,.38,.08,.6,.8,.4],hip,[.0,.0,-.24,-.02,0,0]]]],
 hurt:pain([-.4,1.1,.2,-.35,.4,.8,.4]),
 cutlass:[[[0],[.32,[-.5,1.52,.0,-.55,.78,-.3,.4],[.24,1.22,.42,-.1,.4,.9,.8],[-.01,-.06,-.56,-.05,-.06,.01]],[.48,[-.5,1.58,-.07,-.5,.72,-.5,.4],[.22,1.24,.44,-.1,.4,.9,.8],[-.01,-.1,-.68,-.06,-.08,.02]],[.56,...cut0],[.66,...cut0b],[.76,...cut0b],[1]],
  [[0,...cut0b],[.36,[.2,1.4,.3,.85,.5,.1,.4],[.4,1.1,.1,.4,-.2,.8,.8],[-.02,-.02,.62,-.04,-.05,.01]],[.48,[.21,1.44,.26,.88,.5,-.08,.4],[.4,1.1,.08,.4,-.2,.8,.8],[-.02,-.05,.74,-.05,-.07,.015]],[.56,...cut1],[.67,...cut1b],[.77,...cut1b],[1]]],
 kicks:[-1,1,-1,1].map((s,n)=>[[0,...(n?kick(-s):[])],[.4,...coil(s)],[.48,...coil(s)],[.56,...kick(s)],[.68,...kick(s)],[1]]),
 // Two fingers between the teeth.
 whistle:[[[0],[.3,[-.36,1.0,.3,-.2,-.5,.8,.4],[.055,1.585,.225,-.55,.6,-.5,.3,1],[.0,.04,.1,.04,0,0]],[.48,[-.37,1.0,.28,-.2,-.5,.8,.4],[.028,1.585,.21,-.55,.6,-.5,.3,1],[.02,-.14,.14,-.16,-.04,.015]],[.56,[-.39,1.0,.26,-.25,-.5,.8,.4],[.028,1.585,.21,-.55,.6,-.5,.3,1],[-.02,.08,.12,-.04,.03,0]],[.72,[-.39,1.0,.26,-.25,-.5,.8,.4],[.028,1.585,.21,-.55,.6,-.5,.3,1],[-.02,.06,.1,-.04,.03,0]],[1]]],
 flask:[[[0],[.17,[-.36,1.0,.3,-.2,-.5,.8,.4],[.26,1.0,.16,-.2,-.8,.4,.4],[-.02,.1,.2,.2,0,0]],[.42,[-.36,1.02,.28,-.2,-.5,.8,.4],[.05,1.6,.25,-.8,.45,-.2,.5,1],[.01,-.1,.1,-.28,-.03,0]],[.52,[-.36,1.02,.26,-.2,-.5,.8,.4],[.035,1.635,.25,-.85,.42,-.2,.5,1],[.02,-.18,.1,-.4,-.05,.01]],[.7,[-.36,1.02,.26,-.2,-.5,.8,.4],[.035,1.635,.25,-.85,.42,-.2,.5,1],[.02,-.18,.1,-.4,-.05,.01]],[.84,[-.34,1.06,.32,-.1,.0,1,.4],[.3,1.3,.36,.2,.4,.9,.8],[-.02,.12,.0,.12,.02,0]],[1]]],
 // Far back, held, one last wrench as the only warning, then through everything.
 broadside:[[[0],[.16,[-.5,1.3,.0,-.8,.5,-.2,.4],[.06,1.26,.42,-.6,.4,.7,.8],[-.03,.0,-.6,-.04,-.05,0]],[.36,[-.52,1.36,-.1,-.8,.42,-.42,.4],[-.02,1.28,.38,-.7,.4,.6,.8],[-.06,-.02,-.86,-.05,-.08,.01]],[.47,[-.52,1.44,-.16,-.66,.5,-.6,.4],[-.08,1.32,.34,-.8,.4,.5,.8],[-.02,-.14,-1.02,-.08,-.12,.035]],[.56,[-.06,1.2,.76,.14,-.08,1,.4],[.4,1.14,.06,.5,-.2,.7,.8],[-.12,.3,.5,-.14,.2,0]],[.66,[.24,1.08,.5,.96,-.18,.1,.4],[.46,1.1,-.06,.6,-.3,.5,.8],[-.15,.3,.86,-.04,.18,0]],[.79,[.24,1.06,.48,.96,-.2,.1,.4],[.46,1.1,-.06,.6,-.3,.5,.8],[-.15,.32,.9,.02,.17,0]],[1]]],
 open:[stun],down:[knee]
};
export const crew={
 ready:[[[0,[-.24,1.22,.36,.12,.5,.85,.5],[.26,1.2,.36,-.05,.5,.85,.5],[-.04,.14,-.1,.02,0,0]]]],
 hurt:pain([-.38,1.12,.24,-.3,.4,.8,.6]),
 throw:physic.bottle.map(keys=>keys.map(k=>k.map(v=>Array.isArray(v)?[...v]:v))),
 open:[stun],down:[knee]
};
for(const set of [lamplight,physic,boarding,crew])for(const k of ['open','down'])set[k]=structuredClone(set[k]);
export const craftScores={lamp:lamplight,quack:physic,queen:boarding,dock:crew};
const empty=set=>Object.fromEntries(Object.entries(set).filter(([k])=>!['ready','hurt','open','down'].includes(k)).map(([k,parts])=>[k,parts.map(()=>[])]));
export const craftMoves={harker:empty(lamplight),vale:empty(physic),ashdown:empty(boarding),schmuggler:empty(crew),schmuggler_b:empty(crew)};

// ---- Poses that last ------------------------------------------------------------------------
// right, left (place, fingers, turn), then chest and head: bend, tip, turn, and
// what carries the body: 'kneel', 'sit' or nothing for both feet.
const tied=[[-.045,.99,-.225,.55,-.8,-.05,.9,1],[.045,.965,-.225,-.55,-.8,-.05,.9,1]];
export const lastingPoses={
 harker:{work:[[-.09,1.5,.3,.05,1,.14,.3],[.0,1.83,.35,.05,1,.14,.3],[-.1,-.42,0]],caught:[...tied,[.05,-.12,.12],'kneel'],
  // „Schon gut, schon gut“: on his knees, both palms up, and he looks at you.
  surrender:[[-.335,1.31,.2,-.12,1,.1,-1.45],[.345,1.27,.21,.16,1,.1,-1.45],[-.04,-.42,0],'kneel']},
 vale:{peddle:[[-.2,1.74,.36,.02,.95,.25,.6],[.44,1.2,.34,.5,.22,.85,1.3],[-.05,-.1,-.12]],caught:[...tied,[.05,-.1,-.1],'sit'],
  // Down on his crate, the hands on the knees, all the promises gone.
  surrender:[[-.17,.62,.36,-.05,-.55,.8,.5],[.185,.6,.35,.05,-.55,.8,.5],[.13,-.24,0],'sit']},
 ashdown:{watch:[[-.13,1.6,.27,.66,.62,.3,.6],[.03,1.6,.42,-.62,.66,.3,.5],[-.02,-.02,0]],caught:[...tied,[-.03,-.3,.25],'kneel'],
  // She stays on her feet: the cutlass lies on the ground, the open hands are up.
  surrender:[[-.35,1.6,.17,-.14,1,.06,-1.45],[.37,1.55,.19,.2,1,.06,-1.45],[-.05,-.06,0]]},
 schmuggler:{bound:[...tied,[.18,.26,.1],'sit'],caught:[...tied,[.16,.26,-.1],'kneel']}
};
lastingPoses.schmuggler_b=lastingPoses.schmuggler;
// The mast is a jump: how high above the ground. A kick: which leg, how far out, how high, how much.
export const leap=(action,F)=>action==='mast'?.78*ramp(.19,.38,F)*(1-ramp(.45,.56,F)**1.4):0;
const boot={z:0,y:0,pitch:0,k:0};
export function boots(action,n,F,s){
 if(action!=='kicks')return null;
 // The leg of the kick before comes down while the other one goes up.
 const mine=s===(n%2?1:-1),high=(mine?n:n-1)>1;if(!mine&&!n)return null;
 const out=mine?ramp(.47,.55,F)*(1-ramp(.68,.86,F)):1-ramp(0,.18,F);
 boot.k=mine?ramp(.17,.4,F)*(1-ramp(.74,.97,F)):1-ramp(.06,.26,F);boot.z=mix(.2,.93,out);boot.y=mix(.32,high?.9:.64,out);boot.pitch=mix(.5,-.95,out);return boot;
}
// Where the left hand holds on: metres along the pole from the right one, or nothing.
const poled=['ready','hook','trip','mast'];
export const lead=(kind,action)=>kind==='lamp'&&poled.includes(action)?-.36:0;

// ---- What they hold ---------------------------------------------------------------------------
const tiny=x=>max(.001,x);
export function createCraft(b,trace,p,material){
 const at=vec(),to=vec(),off=vec(),q=b.rope.quaternion.clone(),r=q.clone(),up=vec(0,1,0),kind=b.craft,has={bottle:1,flask:1,mantle:1},[right,left]=b.sides;
 const inHand=(l,o,drop=.07,out=0)=>{trace(l.hand,at,q);o.position.copy(at).add(off.set(-l.s*.018,-drop,.03+out).applyQuaternion(q))};
 let slide=0;
 return {
  has,
  // tied: hands on the back. held: which lasting pose, and how much of it.
  update(action,n,F,t,dt,stance,knees,tied,pose,held){
   const spread=pose==='surrender'&&held>.02||kind==='lamp'&&action==='down'&&F>.2;for(const l of b.sides)if(l.open){l.open.scale.setScalar(spread?1:.001);l.shut.scale.setScalar(spread?.001:1)}
   const ease=k=>dt?1-exp(-dt*k):1,busy=stance>.02;
   b.rope.scale.setScalar(tiny(ramp(.5,.9,tied)));
   if(tied>.01){trace(right.hand,at,q);trace(left.hand,to,r);b.rope.position.copy(at).add(to).multiplyScalar(.5).add(off.set(0,.045,0));b.rope.quaternion.copy(q).slerp(r,.5);b.rope.quaternion.identity()}
   const gone=1-ramp(.3,.6,knees),laid=pose==='surrender'&&held>.02;
   if(kind==='lamp'){
    const work=pose==='work'?held:0,far=action==='glare'?0:stance;slide+=(mix(-.42*far,-.1,work)-slide)*ease(9);b.grasp.position.y=slide;b.grasp.scale.setScalar(tiny((action==='down'||laid?1:gone)*(1-ramp(.1,.6,tied))));
    b.cage.rotation.set(.05*sin(t*2.1)+.12*stance*sin(t*3.3),0,.05*sin(t*1.7));
    material.userData.glow.value=has.mantle*(1+.06*sin(t*13)*sin(t*7.7));
    const glare=action==='glare',hand=glare?ramp(.15,.19,F)*(1-ramp(.555,.575,F)):0;b.flare.scale.setScalar(tiny(hand*(1+.35*ramp(.3,.5,F))));
    if(hand){inHand(left,b.flare,.055);const k=ramp(.515,.56,F);if(k){b.flare.position.lerp(to.set(.14,.05,.82),k)}b.flare.quaternion.copy(q)}
    const light=glare?ramp(.548,.575,F)*(1-ramp(.6,.8,F)):0;b.burst.scale.setScalar(tiny(light*(1.5+.9*ramp(.55,.75,F))));b.burst.position.set(.14,.01,.82);b.burst.rotation.y=F*2.4;
   }
   if(kind==='quack'){
    const calm=1-ramp(.1,.6,tied),thrown=action==='bottle'?1-ramp(.545,.56,F)+ramp(.86,.98,F):action==='crate'?1-ramp(.02,.1,F)+ramp(.88,.99,F):action==='powder'?0:1;
    b.bottle.scale.setScalar(tiny(has.bottle*thrown*calm*gone));trace(right.hand,b.bottle.position,q);
    // The neck looks out of his fist on the side of the thumb, and finds his lips by itself.
    const drink=action==='brew'?ramp(.4,.48,F)*(1-ramp(.7,.76,F)):0;b.bottle.quaternion.setFromUnitVectors(up,off.set(0,-1,0).applyQuaternion(q));if(drink)mouth(b.bottle,drink,.075);
    b.sachets.forEach((o,i)=>{const mine=action==='powder'&&n%2===i;o.scale.setScalar(tiny(1.5*(mine?ramp(.1,.2,F)*(1-ramp(.545,.57,F)):0)));if(mine){inHand(b.sides[i],o,i?.1:.045);o.quaternion.copy(q)}});
    // The case hangs at his left hip until he needs it.
    const taken=action==='crate'?ramp(.08,.2,F)*(1-ramp(.84,.98,F)):0;
    trace(b.waist,at,q);b.crate.position.copy(at).add(off.set(.335,-.09+.006*sin(t*2),.02).applyQuaternion(q));b.crate.quaternion.copy(q).multiply(r.setFromAxisAngle(up,PI/2-.12));
    // On his knees he has to put it down.
    const down=max(tied,1-gone);if(down){b.crate.position.y=mix(b.crate.position.y,.087,down);b.crate.position.x+=.1*down;b.crate.quaternion.slerp(r.setFromAxisAngle(up,PI/2-.4),down)}
    if(taken){trace(right.hand,at,q);trace(left.hand,to,r);const tip=action==='crate'?-.35*ramp(.2,.48,F)+1.0*ramp(.5,.57,F):0;at.add(to).multiplyScalar(.5);at.add(off.set(0,F>.52?-.05:.04,.05));b.crate.position.lerp(at,taken);b.crate.quaternion.slerp(r.setFromAxisAngle(off.set(1,0,0),tip),taken)}
   }
   if(kind==='queen'){
    const drawn=laid?1:ramp(.05,.4,stance)*(action==='down'?1:gone);b.grasp.scale.setScalar(tiny(drawn));b.hilt.scale.setScalar(tiny(1-drawn)*(1-ramp(.1,.6,tied))||.001);
    const watch=pose==='watch'?ramp(.3,.7,held):0;b.glass.scale.setScalar(tiny(watch));if(watch){trace(b.head,at,q);b.glass.position.copy(at).add(off.set(-.034,.1465,.1).multiply(b.head.scale).applyQuaternion(q));b.glass.quaternion.copy(q)}
    const pull=action==='flask'?ramp(.13,.19,F)*(1-ramp(.88,.96,F)):0,drink=action==='flask'?ramp(.3,.44,F)*(1-ramp(.7,.8,F)):0;
    b.flask.scale.setScalar(tiny(has.flask));trace(b.waist,at,q);b.flask.position.copy(at).add(off.set(.155,-.035,.14).applyQuaternion(q));b.flask.quaternion.copy(q).multiply(r.setFromAxisAngle(up,.85));
    if(pull){at.copy(b.flask.position);inHand(left,b.flask,.06);b.flask.position.lerp(at,1-pull);b.flask.quaternion.slerp(r.identity(),pull);if(drink){b.flask.quaternion.setFromAxisAngle(off.set(1,0,0),-2.0*drink);mouth(b.flask,drink,.088)}}
   }
   if(kind==='dock'){const hold=action==='throw'?ramp(.06,.16,F)*(1-ramp(.545,.56,F)):0;b.missile.scale.setScalar(tiny(hold));if(hold){inHand(right,b.missile,.062);b.missile.quaternion.copy(q)}}
  }
 };
 // Brings the neck of a bottle to the lips. long: from its middle to its mouth.
 function mouth(o,k,long){
  trace(b.head,at,q);at.add(off.set(0,.082,.108).multiply(b.head.scale).applyQuaternion(q));to.set(0,-long,0).applyQuaternion(o.quaternion).add(at);o.position.lerp(to,k);
 }
}
