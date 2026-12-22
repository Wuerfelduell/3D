import {PI,TAU,rnd,tint} from './carve.js';
import {ease,blend,pick,cloud,crumb,openBook} from './clue-models3.js';
// The clues of case 4, after the mirror, trapdoor and phial scenes of the
// original. Metres, y up, resting on y = 0, front towards +z. Gloss values are
// explained in clue-craft2.js.
const {sin,cos,abs,max,min,sqrt,hypot,floor}=Math,mix=(a,b,k)=>a+(b-a)*k;
const brass=0xc08a3a,gold=0xe8b95c,old=0x6e5024,iron=0x3a3f46,walnut=0x6e4228,walnutDark=0x43261a,glass=0x16323a;
// A candle with a bent flame. The light itself belongs to the lamps of the place.
export function candle(g,x,y,z,h=.12,q=.013,lit=true){
 g.turn(x,y,z,[[0,q],[h*.96,q*.97],[h,q*.8],[h-.003,q*.3],[h-.003,0]],0xe6d8b4,.45,12,0,true);for(let i=0;i<4;i++){const a=i*1.9+h*40;g.ball(x+q*sin(a),y+h*(.82-i*.13),z+q*cos(a),q*.22,0xefe3c2,.5,5,h*.1)}
 g.rod([x,y+h-.004,z],[x+.001,y+h+.009,z],.0011,0x14100c,0,4);
 if(lit)g.turn(x+.001,y+h+.004,z,[[0,.001],[.007,.0052],[.014,.0055],[.026,.0028],[.036,0]],0xffb85a,6.4,8,0,true);
}
// --- The dressing table ---------------------------------------------------------
// 1.7 wide, .62 deep, top at .77, the mirror's centre at 1.36, .43 in radius.
export const mirrorAt=[0,1.36,-.13],mirrorR=.43;
export function dressingTable(g){
 const r=rnd(44),[,Y,Z]=mirrorAt;
 g.wear('wood',1.3,()=>{
  g.beam(0,.755,0,1.7,.035,.62,walnut,.6,{b:.009,edge:1.5});g.beam(0,.725,.0,1.62,.03,.56,walnutDark,.5,{b:.004,edge:1.4});
  for(const s of [-1,1]){g.beam(s*.6,.43,.0,.42,.56,.5,walnutDark,.45,{b:.006,edge:1.4});for(let i=0;i<3;i++){g.beam(s*.6,.62-i*.175,.256,.37,.155,.018,walnut,.55,{b:.007,edge:1.6})}for(const x of [-.18,.18])for(const z of [-.2,.2])g.turn(s*.6+x,0,z,[[0,.014],[.02,.024],[.05,.018],[.1,.03],[.15,.026]],walnut,.5,6)}
  g.beam(0,.655,.25,.76,.1,.018,walnut,.55,{b:.006,edge:1.6});g.beam(0,.4,-.24,.8,.5,.014,walnutDark,.3);
 });
 for(const s of [-1,0,1])for(let i=0;i<(s?3:1);i++){const y=s?.62-i*.175:.655;g.tube([[s*.6-.04,y,.268],[s*.6-.03,y-.016,.284],[s*.6+.03,y-.016,.284],[s*.6+.04,y,.268]],.0042,{steps:5,sides:4,cell:'brass',hue:gold,finish:2.75})}
 // Posts with star finials carry the round frame.
 for(const s of [-1,1]){g.turn(s*.535,.772,Z,[[0,.05],[.012,.052],[.02,.03],[.05,.02],[.07,.026],[.09,.016],[.5,.0145],[.52,.024],[.54,.0145],[.8,.0135],[.82,.022],[.84,.016],[.87,.02],[.89,.008],[.94,0]],brass,2.68,8,0,true);g.rod([s*.45,Y,Z],[s*.54,Y,Z],.012,gold,2.7,8);g.ball(s*.557,Y,Z,.024,gold,2.75,9)}
 const ring=(R,q,z,hue,f)=>g.tube(Array.from({length:49},(_,i)=>[R*sin(i*TAU/48),Y+R*cos(i*TAU/48),z]),q,{steps:44,sides:q>.01?6:4,cell:'brass',uv:(u,v)=>[v*5,u],hue,finish:f});
 ring(mirrorR+.022,.024,Z,brass,2.66);ring(mirrorR-.002,.008,Z+.017,gold,2.8);
 for(let i=0;i<8;i++){const a=i*TAU/8,R=mirrorR+.024;g.rotate(R*sin(a),Y+R*cos(a),Z+.02,PI/2,0,0,()=>g.turn(0,0,0,[[0,.03],[.006,.03],[.011,.02],[.016,.012],[.018,0]],i%2?brass:gold,2.75,i%2?6:8))}
 for(const s of [-1,1])g.tube([[0,Y+.47,Z],[s*.07,Y+.52,Z],[s*.13,Y+.49,Z],[s*.11,Y+.45,Z],[s*.085,Y+.475,Z]],t=>.009-.005*t,{steps:10,sides:4,cell:'brass',hue:gold,finish:2.75});
 g.grid(1,1,(u,v)=>[(u-.5)*.86*.99,Y+(v-.5)*.86*.99,Z-.02],{cell:'plain',hue:0x2a1a12,finish:.2});
 g.grid(40,3,(u,v)=>{const a=u*TAU,R=mirrorR*v;return [R*sin(a),Y+R*cos(a),Z+.006]},{turned:true,cell:'frost',uv:(u,v)=>[.5+.497*v*sin(u*TAU),.5+.497*v*cos(u*TAU)],hue:0xffffff,finish:.45});
 // A candlestick left, the powder box with its lid up and the red pencil right.
 g.turn(-.67,.773,.08,[[0,.075],[.006,.078],[.012,.07],[.018,.03],[.04,.014],[.06,.024],[.075,.013],[.11,.016],[.12,.038],[.126,.042],[.13,.034],[.128,.012]],gold,2.75,12,0,true);candle(g,-.67,.898,.08,.17,.019);
 g.turn(.62,.773,.13,[[0,.07],[.022,.072],[.026,.067],[.02,.062]],brass,2.7,14,0,true);g.turn(.62,.793,.13,[[0,.063],[.004,.05],[.008,.02],[.009,0]],0xe9d6c8,.05,10,0,true);g.rotate(.62,.801,.063,1.25,0,0,()=>{g.turn(0,0,.07,[[0,0],[0,.07],[.012,.072],[.016,.06],[.018,0]],brass,2.68,14,0,true);for(let i=0;i<6;i++)g.at(0,-.002,.07,i*TAU/6,()=>g.beam(0,0,.028,.008,.003,.044,gold,2.8,{b:.001}))});
 g.rotate(.6,.81,.15,.1,.7,PI/2,()=>{g.turn(0,-.05,0,[[0,.006],[.07,.006]],0x7e1d22,.6,8);g.turn(0,-.05,0,[[.07,.006],[.09,.001]],0xc23238,.4,8)});
 // Flacons, a hairbrush, loose powder, hairpins and a rose gone brown.
 for(const [x,z,h,q,c] of [[-.47,.02,.1,.026,0x4a1f3a],[-.4,.1,.075,.03,0x7a5a22],[.42,.0,.12,.022,0x1f4a48]]){g.turn(x,.773,z,[[0,q],[h*.6,q],[h*.78,q*.4],[h*.95,q*.36],[h,q*.55]],c,1.15,6);g.ball(x,.773+h*1.16,z,q*.55,gold,2.8,7)}
 g.wear('wood',4,()=>g.rotate(-.2,.788,.17,0,1.2,0,()=>{g.beam(0,0,.05,.062,.018,.1,walnut,.8,{b:.006});g.beam(0,0,-.05,.02,.014,.11,walnut,.8,{b:.004})}));
 for(let i=0;i<12;i++)g.ball(.5+(r()-.5)*.26,.774,.17+(r()-.5)*.13,.004+r()*.009,0xeadace,0,4,.0012);for(let i=0;i<5;i++)g.rotate(.05+(r()-.5)*.3,.7755,.17+(r()-.5)*.14,PI/2,0,r()*6,()=>g.tube([[-.003,.024,0],[-.003,-.024,0],[0,-.028,0],[.003,-.024,0],[.003,.024,0]],.0009,{steps:6,sides:3,hue:0xbfc4c8,finish:2.7}));
 // Heavy red curtains on both sides, tied with cord.
 for(const s of [-1,1]){g.grid(22,9,(u,v)=>{const y=mix(.02,2.3,v),tie=ease(.42,0,abs(v-.47)),w=mix(.215,.1,tie*tie),q=(u-.5)*2,p=q*7+1.2*sin(v*4);return [s*(.79+.08*tie)+q*w,y,-.37+.05*(1-tie*.5)+.034*sin(p*1.7)*(1-.3*tie)+.012*sin(p*3.1)]},{cell:'velvet',uv:(u,v)=>[u*2,v*4],hue:(u,v)=>blend(0x3a0f14,0xa03038,.5+.5*sin(((u-.5)*14+1.2*sin(v*4))*1.7)),finish:.16});g.tube(Array.from({length:13},(_,i)=>{const a=-PI*.9+i*PI*1.8/12;return [s*.87+.115*sin(a),1.09-.02*cos(a),-.33+.075*cos(a)]}),.011,{steps:12,sides:5,cell:'brass',hue:gold,finish:.5});g.tube([[s*.82,1.06,-.245],[s*.81,.95,-.235],[s*.81,.86,-.235]],t=>.009+.012*ease(.5,.7,t)*ease(1.1,.8,t),{steps:10,sides:7,cell:'brass',hue:gold,finish:.5})}
 g.wear('brass',1,()=>g.rotate(0,2.31,-.33,0,0,PI/2,()=>g.turn(0,-1.02,0,[[0,.02],[2.04,.02]],brass,2.6,8)));
}
// --- The prompter's box -----------------------------------------------------------
// A low desk .7 wide in the hatch: the book, and what lies under it.
export function prompterDesk(g){
 g.wear('wood',1.6,()=>{g.beam(0,-.012,0,.78,.024,.42,walnut,.4,{b:.004,edge:1.5});g.beam(0,.006,.205,.78,.022,.014,walnutDark,.4,{b:.003,edge:1.6})});
 g.rotate(.17,.0035,.035,0,-.2,0,()=>g.grid(8,10,(u,v)=>[(u-.5)*.215,.002+.02*ease(.7,1,u)*ease(.4,0,v)+.0015*sin(u*6+v*4),(.5-v)*.29],{cell:'list',hue:0xfff4d6,finish:0}));
 g.rotate(-.14,.004,-.025,0,.12,0,()=>openBook(g,.4,.277,'book',0x4a1c1a,.024));
 // His pencil, a tin of lozenges, a stump of candle and dust with finger marks.
 g.rotate(.03,.035,.075,0,.5,PI/2,()=>{g.turn(0,-.06,0,[[0,.004],[.1,.004]],0x2b4a78,.5,6);g.turn(0,-.06,0,[[.1,.004],[.117,.0008]],0xd2a878,.2,6)});
 g.turn(-.345,.0,-.15,[[0,.034],[.016,.035],[.019,.032],[.02,0]],0x8a2e24,.75,18);g.turn(.34,.0,-.16,[[0,.045],[.004,.046],[.006,.04]],brass,2.6,16);candle(g,.34,.004,-.16,.055,.015,true);
}
// --- The boards beside the trapdoor ------------------------------------------------
// Pale scrapes, as something heavy was pulled off to +x again and again. The lid
// ends at x = 0. Splinters and grey dust from below lie between them.
export function scrapes(g){
 const r=rnd(71),raw=0xc99a62;
 for(let i=0;i<38;i++){
  const z0=-.62+1.24*(i%2?r():.12+.06*r()+(i%3)*.33),l=.25+r()*r()*1.0,x0=.015+r()*.12,bow=(r()-.4)*.3,w=.005+r()*r()*.02,n=5;let last;
  for(let k=0;k<=n;k++){const t=k/n,q=w*(1-t*.75)*(.55+.9*r())*(k&&k<n?1:.3),x=x0+t*l,z=z0+bow*t*t;const now=[[x,.004+i*.00003,z-q],[x,.004+i*.00003,z+q]];if(last)g.facet([last[0],last[1],now[1],now[0]],[x,-1,z],tint(raw,.62+r()*.6*(1-t*.5)),.05,()=>[.5,.5],1);last=now}
 }
 for(let i=0;i<26;i++){const l=.018+r()*.05,x=.03+r()*.9;g.rotate(x,.006,-.6+r()*1.2,0,r()*3,(r()-.5)*.2,()=>g.box(0,0,0,l,.002+r()*.004,.002+r()*.005,tint(raw,.6+r()*.7)))}
 // A brass ring was torn out and lies there, with the wax that dripped from his candle.
 g.rotate(.5,.008,.36,PI/2-.06,0,.4,()=>g.tube(Array.from({length:17},(_,i)=>[.042*sin(i*TAU/16),.042*cos(i*TAU/16),0]),.006,{steps:14,sides:5,cell:'brass',hue:brass,finish:2.65}));
 for(let i=0;i<5;i++)g.ball(.2+r()*.5,.004,-.35+r()*.3,.007+r()*.009,0xe9dcb8,.5,8,.003);
}
// --- Star glass ----------------------------------------------------------------------
// A phial with six flat sides. The brass cap is made on its own, because it opens.
export function phial(g,h=.24,q=.046,label=-1){
 g.turn(0,0,0,[[0,q],[h*.62,q],[h*.76,q*.5],[h*.84,q*.46]],glass,1.28,6,PI/6);
 g.turn(0,0,0,[[h*.01,q*1.07],[h*.075,q*1.05]],old,2.55,6,PI/6);
 if(label>=0){const a=q*cos(PI/6)+.0016,w=q*.44;g.grid(1,1,(u,v)=>[(u-.5)*2*w,h*(.16+v*.15),a],{cell:'labels',uv:(u,v)=>[(label%4+.04+.92*u)/4,1-(floor(label/4)+.96-.92*v)/3],hue:0xf0e2ba,finish:.05})}
}
export function phialCap(g,h=.24,q=.046){g.turn(0,h*.82,0,[[0,q*.58],[h*.055,q*.6],[h*.12,q*.5],[h*.135,0]],gold,2.72,7)}
// The rack of voices, 2.4 wide, .42 deep, 1.92 high. rack() says where they stand.
export const shelfSize=[2.4,.42,1.92],boards=[.44,.84,1.22,1.58];
export function rack(){
 const r=rnd(333),out=[];boards.forEach((y,j)=>{for(let i=0;i<13;i++){if((i*5+j*7)%17===3)continue;const h=[.27,.25,.24,.2][j]*(.82+r()*.3);out.push({x:-1.07+i*.178+(r()-.5)*.03,y:y+.014,z:.03+(r()-.5)*.1,h,q:.038+r()*.014,a:(r()-.5)*.7,amber:r()<.34,label:i%2?Math.floor(r()*12):-1})}});
 // They open from the middle outwards, never two at once.
 return out.sort((a,b)=>hypot(a.x,(a.y-1)*1.4)-hypot(b.x,(b.y-1)*1.4)).map((p,i,l)=>({...p,order:i/(l.length-1)}));
}
export function voiceShelf(g){
 const [W,D,H]=shelfSize;
 g.wear('steel',1,()=>{for(const s of [-1,0,1])for(const z of [-1,1])g.beam(s*(W/2-.03),H/2,z*(D/2-.02),.04,H,.022,0x33383f,2.4,{b:.004,edge:1.5});for(const s of [-1,1])g.rotate(s*(W/4-.015),1.02,-D/2+.012,0,0,s*.98,()=>g.beam(0,0,0,.025,1.36,.008,0x2a2f35,2.35,{b:.002}))});
 g.wear('wood',1.1,()=>{for(const y of [.12,...boards,1.9])g.beam(0,y,0,W+.02,.028,D,y>1.8?0x5a3c26:0x4c3222,.35,{b:.005,edge:1.6})});
 for(const y of boards){g.tube([[-W/2,y+.075,D/2-.006],[0,y+.072,D/2-.004],[W/2,y+.075,D/2-.006]],.0055,{steps:6,sides:6,cell:'brass',hue:brass,finish:2.7});for(const s of [-1,1])g.ball(s*(W/2-.03),y+.075,D/2-.004,.013,gold,2.75,7)}
 // Cogs as brackets, his tools and a coil of tuning wire on the lowest board.
 for(const s of [-1,1])gear(g,s*(W/2-.1),1.95,D/2-.05,.13,14,brass,.03);g.wear('leather',2,()=>g.beam(-.8,.21,.02,.36,.14,.24,0x5a3a28,.4,{b:.012,edge:1.5}));for(let i=0;i<5;i++)g.rod([.3+i*.055,.142,-.1],[.31+i*.055,.147,.12],.007,[0x8a5a34,0x9aa2a8,0x8a5a34,0xb4bcc2,0x7a4a2c][i],i%2?2.7:.4,6);for(let i=0;i<4;i++)g.at(.86,.145+i*.012,0,0,()=>g.rotate(0,0,0,PI/2,0,0,()=>g.ring(0,0,0,.085-i*.004,.006,gold,2.7,16)));
}
// A cog standing upright, its axle along z.
export function gear(g,x,y,z,R,teeth,hue=brass,d=.05,spokes=5,turn=0){
 g.rotate(x,y,z,PI/2,0,0,()=>g.at(0,-d/2,0,turn,()=>{
  g.turn(0,0,0,[[0,R*.66],[0,R*.9],[d,R*.9],[d,R*.66],[0,R*.66]],hue,2.55,teeth*2);g.turn(0,-d*.2,0,[[0,0],[0,R*.2],[d*1.4,R*.2],[d*1.4,R*.09],[d*1.55,0]],tint(hue,.8),2.6,12);
  for(let i=0;i<teeth;i++)g.at(0,0,0,i*TAU/teeth,()=>g.box(0,d/2,R*.95,R*TAU/teeth*.46,d,R*.16,hue,2.6));
  for(let i=0;i<spokes;i++)g.at(0,0,0,i*TAU/spokes,()=>g.box(0,d/2,R*.44,R*.13,d*.6,R*.54,tint(hue,.85),2.5));
 }));
}
// What is left after the blow: feet of phials on the boards, glass all over the floor.
export function shatter(g,list,front=.9){
 const r=rnd(606),bit=(x,y,z,l)=>g.rotate(x,y,z,(r()-.5)*.5,r()*TAU,(r()-.5)*.5,()=>{const n=3+floor(r()*2),p=Array.from({length:n},(_,i)=>{const a=(i+r()*.6)*TAU/n;return [l*cos(a)*(.4+r()*.6),0,l*sin(a)*(.25+r()*.5)]});g.facet(p,[0,-1,0],[0x24505a,0x3c8088,0x68b4b4,0x173a44][floor(r()*4)],1.36)});
 for(const p of list){if(p.order>.45)continue;const n=6;for(let i=0;i<n;i++){if(r()<.3)continue;const a=i*TAU/n,b=(i+1)*TAU/n,q=p.q,h=.01+r()*.05,k=.01+r()*.05;g.facet([[p.x+q*sin(a),p.y,p.z+q*cos(a)],[p.x+q*sin(b),p.y,p.z+q*cos(b)],[p.x+q*sin(b),p.y+k,p.z+q*cos(b)],[p.x+q*sin(a),p.y+h,p.z+q*cos(a)]],[p.x,p.y,p.z],glass,1.3)}}
 for(let i=0;i<380;i++){const t=r(),x=(r()-.5)*2.5*(1+t*.3),z=.12+t*t*front*1.7+r()*.12;bit(x,.004+r()*.016,z,.014+r()*r()*.085)}
 for(let i=0;i<60;i++)bit((r()-.5)*2.2,boards[i%4]+.018,(r()-.5)*.3,.008+r()*.022);
 for(let i=0;i<12;i++){const x=(r()-.5)*2.4,z=.35+r()*1.1;g.rotate(x,.024,z,PI/2,r()*6,0,()=>g.turn(0,-.012,0,[[0,.024],[.012,.026],[.015,.022],[.026,.022],[.031,.012],[.032,0]],gold,2.72,8))}
}
// The phial in the works, wedged between two cogs. y = 0 is its foot, it is .3 long.
export function crackedPhial(g){
 const h=.3,q=.058;phial(g,h,q);phialCap(g,h,q);
 // The crack runs down one side and forks. Its edges catch the light.
 const way=[[.012,.185],[-.004,.165],[.014,.142],[.0,.12],[.012,.092],[-.006,.07],[.004,.045]],a=q*cos(PI/6)+.0012;
 for(const [list,w] of [[way,.0016],[[[.014,.142],[.024,.12],[.02,.1]],.0011],[[[.0,.12],[-.018,.105],[-.024,.08]],.0011]])for(let i=1;i<list.length;i++){const [x,y]=list[i-1],[X,Y]=list[i];g.facet([[x-w,y,a],[x+w,y,a],[X+w,Y,a],[X-w,Y,a]],[0,y,0],0xcff6f0,5.1)}
}
export function wedge(g){
 gear(g,-.27,-.02,-.05,.2,16,brass,.05,5,.1);gear(g,.25,.05,-.05,.17,13,0x8f6a34,.045,4,.2);gear(g,.03,-.31,-.07,.15,12,0x7c848c,.04,4);
 g.wear('steel',1.5,()=>g.beam(0,-.1,-.12,.86,.07,.03,0x3b4048,2.4,{b:.006,edge:1.5}));
}
// --- Square and main -----------------------------------------------------------------
// The poster on its column: upper edge at y = 0, bent round an axis at z = -R.
export const billSize=[.66,.92];
export function playbill(g,R=.55){
 const [W,H]=billSize;g.grid(20,16,(u,v)=>{const a=(u-.5)*W/R,peel=.045*ease(.8,1,u)*ease(.22,0,v)+.02*ease(.12,0,u)*ease(.9,1,v),q=R+.006+peel+.0025*sin(v*19+u*7)*ease(0,.2,v);return [q*sin(a),-H*(1-v)+peel*.6,q*cos(a)-R]},{cell:'bill',hue:(u,v)=>blend(0xf4e8cc,0xa39a84,.5*ease(.35,0,v)*cloud(u*5,v*5)),finish:.18});
}
// The brick somebody signed, set on its edge, and the stub of chalk.
export function signedBrick(g){
 const W=.25,H=.13,D=.08;g.wear('brick',3,()=>g.rotate(0,H/2+.002,0,-.1,.12,0,()=>g.beam(0,0,0,W,H,D,0x9a5440,.1,{b:.006,edge:1.3,rough:.002})));
 g.rotate(0,H/2+.002,0,-.1,.12,0,()=>g.grid(1,1,(u,v)=>[(u-.5)*(W-.014),(v-.5)*(H-.014),D/2+.0014],{cell:'chalk',hue:0xffffff,finish:.03}));
 g.rotate(.075,.009,.062,0,.12,PI/2,()=>g.turn(0,-.022,0,[[0,.0065],[.04,.0068],[.044,.004]],0xf6f2e6,.05,8));for(let i=0;i<14;i++){const a=i*2.4;g.ball(.03+.006*i*sin(a),.001,.06+.0012*i*cos(a),.0025,0xf0ece0,0,5,.0008)}
}
// --- Second wave ------------------------------------------------------------------------
// Crabb's coat on its hanger, hook at y = 0. It hangs open: in the red lining on
// the left sticks a ticket. White china dust on shoulders, sleeves and floor.
export function coat(g){
 const wool=0x2a2c38,low=1.22,dust=(u,v)=>ease(.7,1,v)*.75+.8*ease(.62,.85,crumb(u*14,v*22))*ease(.2,.9,v);
 g.tube([[0,.0,0],[.02,.018,0],[.0,.036,0],[-.02,.018,0],[-.004,-.02,0],[0,-.05,0]],.0032,{steps:16,sides:5,cell:'steel',hue:0xb0b6ba,finish:2.7});g.wear('wood',2,()=>{for(const s of [-1,1])g.rotate(s*.1,-.068,0,0,0,-s*.24,()=>g.beam(0,0,0,.22,.022,.02,walnut,.5,{b:.005}))});
 const half=v=>mix(.27,.215,ease(0,.75,v))*mix(1,.36,ease(.86,1,v)),deep=v=>mix(.13,.09,v);
 // From the open edge in front round the back to the other edge.
 const at=(u,v,k=0)=>{const open=mix(.62,.34,v),a=mix(open,TAU-open,u),y=mix(-low,-.055,v)-.05*ease(.86,1,v)*abs(sin(a)),f=(.018*sin(a*7+1.2)+.008*sin(a*13+v*4))*(1-v*.8);return [(half(v)+f-k)*sin(a),y+.012*sin(a*5)*(1-v),(deep(v)+f*.8-k)*cos(a)]};
 g.grid(28,12,(u,v)=>at(u,v),{turned:false,cell:'wool',uv:(u,v)=>[u*5,v*5],hue:(u,v)=>blend(blend(wool,0x4a4e60,.5+.5*sin((u*TAU)*7+1.2)*(1-v)),0xe6e3da,dust(u,v)),finish:.12});
 g.grid(16,6,(u,v)=>at(u,v,.012),{turned:true,cell:'velvet',uv:(u,v)=>[u*3,v*3],hue:(u,v)=>blend(0x3c1016,0x7a2229,.5+.5*sin(u*44)),finish:.3});
 for(const s of [-1,1]){
  // Lapel, folded back so that the lining shows.
  g.grid(3,9,(u,v)=>{const t=mix(.42,.985,v),p=at(s>0?0:1,t);return [p[0]+s*u*.085*ease(0,.35,v)*(1.15-.5*v),p[1]+.004,p[2]+.012+.02*sin(u*PI)-.02*u]},{turned:s<0,cell:'velvet',uv:(u,v)=>[u,v*2],hue:(u,v)=>blend(0x7a2229,0x4a151b,u),finish:.3});
  g.tube([[s*.1,-.085,-.005],[s*.2,-.15,.0],[s*.3,-.45,.02],[s*.305,-.68,.05],[s*.3,-.79,.065]],t=>.04+.034*ease(0,.22,t)-.02*t+.003*sin(t*40),{steps:15,sides:9,cell:'wool',uv:(u,v)=>[u*1.5,v*3],hue:(u,v)=>blend(blend(wool,0x4a4e60,.5+.5*sin(u*TAU*2+v*6)),0xe6e3da,ease(.25,0,v)*.7+.7*ease(.6,.85,crumb(u*8,v*20))),finish:.12});
 }
 const p=at(.03,.63,.02);g.rotate(p[0]-.115,p[1],p[2]+.035,-.05,.1,.12,()=>g.grid(4,3,(u,v)=>[(u-.5)*.115,(v-.5)*.067,.004*sin(u*4)],{cell:'ticket',hue:0xfff4d8,finish:.02}));
}
export function chinaDust(g){
 const r=rnd(12);for(let i=0;i<50;i++){const a=r()*TAU,d=sqrt(r())*.42;g.rotate(d*cos(a),.004,d*sin(a)*.7,0,r()*6,0,()=>g.box(0,0,0,.006+r()*.018,.002,.005+r()*.012,tint(0xeeece4,.75+r()*.3)))}
 for(let i=0;i<7;i++){const a=r()*TAU,d=r()*.34;g.rotate(d*cos(a),.008,d*sin(a)*.7,(r()-.5)*.6,r()*6,.2,()=>g.shard([[-.018,-.008],[.006,-.014],[.02,.002],[.002,.013],[-.014,.01]],.003,0xf4f2ea,0xd8d4c8,.8))}
}
// Three splinters of star glass in an open oilcloth, .4 across.
export function splinters(g){
 g.grid(20,16,(u,v)=>{const x=(u-.5)*.42,z=(.5-v)*.33,d=max(abs(u-.5),abs(v-.5))*2;return [x*(1+.05*sin(v*8)),.004+.03*ease(.66,1,d)*(.4+cloud(u*6+2,v*6))+.012*abs(sin(u*9+v*6))*d,z*(1+.06*sin(u*7))]},{cell:'leather',uv:(u,v)=>[u*2,v*3],hue:(u,v)=>blend(0x26302a,0x58644c,.3+.7*abs(sin(u*9+v*6))),finish:.85});
 g.tube([[-.2,.022,.1],[-.24,.006,.16],[-.16,.006,.2],[-.05,.006,.19],[.04,.006,.22]],.0022,{steps:16,sides:4,hue:0xb79a68,finish:.1});
 for(const [x,z,a,l,w] of [[-.09,-.01,.4,.13,.036],[.03,.035,-.5,.105,.03],[.085,-.045,1.0,.085,.026]])g.rotate(x,.028,z,.08,a,.12,()=>{const top=[[0,.011,l/2],[w*.4,.011,0],[0,.011,-l/2],[-w*.5,.011,-l*.1]],rim=[[0,0,l/2*1.1],[w,0,.004],[.004,0,-l/2*1.1],[-w,0,-l*.12]];g.facet(top,[0,-1,0],0x2a606a,1.38);for(let i=0;i<4;i++)g.facet([top[i],top[(i+1)%4],rim[(i+1)%4],rim[i]],[0,-.02,0],[0x3f8a90,0x173a44,0x5cb0b0,0x204c56][i],1.38);g.facet(rim.map(([p,,q])=>[p,-.004,q]),[0,1,0],glass,1.2)});
}
// --- Only for the notebook ---------------------------------------------------------------
// A hammer of the chime with its freshly filed face.
export function chimeHammer(g){
 g.wear('steel',2.5,()=>g.rotate(-.02,.03,.02,0,.5,0,()=>{g.beam(-.13,0,0,.34,.022,.03,0x848c94,2.5,{b:.004,edge:1.4});g.beam(.075,.012,0,.09,.07,.075,0x767e88,2.55,{b:.009,edge:1.5});g.beam(.1235,.012,0,.008,.058,.063,0xe4e8ea,2.95,{b:.002,edge:1.1})}));
 for(let i=0;i<13;i++)g.rotate(-.02,.03,.02,0,.5,0,()=>g.rotate(.128,-.012+i*.0042,0,0,0,0,()=>g.box(0,0,0,.0012,.0009,.056,0x6a7076,2.6)));
 gear(g,-.18,.055,-.13,.1,16,brass,.022,5);const r=rnd(9);for(let i=0;i<110;i++){const a=r()*1.9-.4,d=.05+r()*.13;g.rotate(.12+d*cos(a),.002,.03+d*sin(a)*.7,0,r()*6,0,()=>g.box(0,0,0,.002+r()*.006,.0012,.0014,0xdfe4e6,2.9))}
 g.rotate(.09,.012,.12,0,-.25,PI/2,()=>{g.turn(0,-.14,0,[[0,.004],[.01,.011],[.075,.013],[.085,.007]],0x9a5a30,.6,10)});g.wear('steel',5,()=>g.rotate(.09,.012,.12,0,-.25,0,()=>g.beam(-.035,0,0,.18,.006,.016,0x9aa0a6,2.65,{b:.001})));
}
// The half mask of white china, left half of a face.
export function halfMask(g,wide=false){
 const R=.085,H=.112;g.grid(30,26,(u,v)=>{const a=mix(-1.45,1.45,u),b=mix(wide?-.1:-1.25,1.3,v),x=R*sin(a)*cos(b)**.7,y=H*sin(b),z=R*.95*cos(a)*cos(b)**.6;
  const nose=.034*ease(.34,0,abs(x)/.055)*ease(-.055,-.02,y)*ease(.05,.0,y),brow=.009*ease(.018,0,abs(y-.036-.1*abs(x)))*ease(.075,.03,abs(x)),cheek=.006*ease(.04,0,hypot(abs(x)-.045,y+.018)),eye=-.016*ease(.026,.012,hypot((abs(x)-.035)*.8,(y-.014)*1.6)),lip=y<-.05?.008*ease(.03,0,hypot(x*.6,(y+.063)*2)):0;return [x,y,z+nose+brow+cheek+eye+lip]},
  {cell:'china',uv:(u,v)=>[u*2,v*2],hue:(u,v)=>{const a=mix(-1.45,1.45,u),b=mix(wide?-.1:-1.25,1.3,v),x=R*sin(a)*cos(b)**.7,y=H*sin(b);return blend(0xf2efe6,0x0c0a0a,hypot((abs(x)-.035)*.8,(y-.014)*1.6)<.0105?1:.12*ease(.05,.08,abs(x)))},finish:.7});
}
