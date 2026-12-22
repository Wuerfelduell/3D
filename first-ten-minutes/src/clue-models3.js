import * as T from 'three';
import {PI,TAU,rnd,color,clamp,tint} from './carve.js';
import {noise} from './clue-craft2.js';
// The clues of case 3, after the station, locker and bell scenes of the original.
// Metres, y up, resting on y = 0, front towards +z. Gloss values are explained
// in clue-craft2.js.
const {sin,cos,abs,max,min,sqrt,hypot,round,sign}=Math;
export const ease=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k;
export const blend=(a,b,k)=>color(a).clone().lerp(color(b),clamp(k,0,1));
const along=(rows,x)=>{let i=1;while(i<rows.length-1&&x>rows[i][0])i++;const [a,p]=rows[i-1],[b,q]=rows[i];return mix(p,q,ease(a,b,x))};
export const pick=(list,k)=>list[round(k*(list.length-1))];
export const cloud=noise(18),fine=noise(23),crumb=noise(31);
const oak=0x8f5f30,oakDark=0x5c3c20,brass=0xc8923e,gold=0xe8b95c,iron=0x3c4046,clay=0xc48e22,clayDark=0x7a5418,ash=0xa9a8a4,soot=0x1d1b1a,pale=0xf0cf94;

// --- Boots -----------------------------------------------------------------
// Toe towards +z. Half the width of the sole and the height of the upper along it.
const last=[[-.088,.004],[-.08,.024],[-.055,.033],[-.01,.031],[.05,.035],[.11,.046],[.155,.044],[.188,.029],[.206,.003]];
const top=[[-.088,.06],[-.06,.13],[0,.128],[.035,.108],[.075,.077],[.13,.056],[.18,.043],[.206,.014]];
const heel=.026,sole=z=>z<-.022?0:z<.03?.013:.02*ease(.13,.206,z)*.8,welt=z=>heel+.012*ease(.12,.206,z);
export function boot(g,{side=1,hue=0x3a3f4c,detail=1,dirt=0,seed=1}={}){
 const n=k=>max(3,round(k*detail)),dusty=(y,z)=>dirt*clamp(1.15-y*9+.7*(crumb(z*40+seed,y*40)-.5),0,1);
 const tone=(y,z,k)=>blend(blend(tint(hue,.72),tint(hue,1.32),k),0x9c968a,dusty(y,z)*.75);
 g.grid(n(14),n(16),(u,v)=>{
  // Rows lie closer at heel and toe, where the leather turns.
  const z=mix(-.088,.206,.5-.5*cos(v*PI)*.55+(v-.5)*.45),a=u*PI,w=along(last,z),h=along(top,z),c=cos(a),s=sin(a),x=sign(c)*abs(c)**.75*w,y=welt(z)+h*s**.85;
  const bend=.0035*sin((z-.05)*230)*ease(.05,.075,z)*ease(.125,.1,z)*s;return [side*.006*ease(.05,.2,z)+x,y+bend,z];
 },{cell:'leather',uv:(u,v)=>[u,v*1.4],hue:(u,v)=>{const z=mix(-.088,.206,v);return tone(.03+sin(u*PI)*.08,z,.35+.4*ease(.75,1,v)*sin(u*PI)+.3*cloud(u*6+seed,v*7))},finish:(u,v)=>.52-.4*dirt*(1-sin(u*PI))});
 const ring=[[.1,.041,.066,-.02],[.135,.0385,.057,-.028],[.17,.042,.055,-.031],[.24,.05,.061,-.031],[.31,.055,.065,-.027],[.36,.056,.066,-.025]],at=(y,k)=>along(ring.map(r=>[r[0],r[k]]),y);
 const rows=[...Array.from({length:n(13)+1},(_,i)=>[mix(.095,.366,i/n(13)),1]),[.371,.985],[.369,.94],[.35,.92],[.27,.9]];
 g.grid(n(18),rows.length-1,(u,v)=>{
  const [y,k]=pick(rows,v),a=u*TAU,crease=k<1?0:(.0042*sin(y*150+2*sin(a+seed))+.002*sin(y*260+a*2))*ease(.095,.12,y)*ease(.24,.17,y)+.003*sin(a*3+y*30+seed)*ease(.2,.32,y);
  return [(at(y,1)*k+crease)*sin(a),y,at(y,3)+(at(y,2)*k+crease)*cos(a)];
 },{cell:'leather',uv:(u,v)=>[u*2,v*1.6],hue:(u,v)=>{const [y,k]=pick(rows,v);return k<.93?0x0c0a09:tone(y,u,.4+.35*sin(y*150)*ease(.24,.17,y)+.3*cloud(u*8,y*20+seed))},finish:(u,v)=>pick(rows,v)[1]<.93?.05:.5});
 // Strap with a brass buckle, pull loops, a seam down the back.
 g.grid(n(18),3,(u,v)=>{const a=u*TAU,y=.318+(v-.5)*.026,q=.0045*(abs(v-.5)<.4?1:.2);return [(at(y,1)+q)*sin(a),y,at(y,3)+(at(y,2)+q)*cos(a)]},{cell:'leather',uv:(u,v)=>[u*2,v*.2],hue:tint(hue,.6),finish:.6});
 g.at(side*.059,.318,-.012,side*PI/2,()=>g.tube([[-.013,-.013,0],[.013,-.013,0],[.013,.013,0],[-.013,.013,0],[-.013,-.013,0]],.0023,{steps:n(12),sides:4,cell:'brass',hue:gold,finish:2.75}));
 for(const s of [-1,1])g.tube([[s*.055,.345,-.036],[s*.058,.382,-.028],[s*.055,.345,-.018]],.003,{steps:6,sides:3,cell:'leather',hue:tint(hue,.7),finish:.4});
 // Sole: heel block, waist, tread. The rim runs once round.
 const line=t=>{const k=t<.5?t*2:2-t*2,z=mix(-.09,.211,.5-.5*cos(k*PI)),w=along(last,z*.985)+.0055;return [side*.006*ease(.05,.2,z)+(t<.5?1:-1)*w,z]};
 g.grid(n(30),2,(u,v)=>{const [x,z]=line(u),y=[sole(z),welt(z)-.006,welt(z)+.003][round(v*2)];return [x*(v===1?.96:1),y,z]},{turned:true,cell:'leather',uv:(u,v)=>[u*3,v*.15],hue:(u,v)=>blend(v>.4?0x4e3a2a:0x1c1613,0x9c968a,dirt*.5),finish:.3});
 g.grid(4,n(16),(u,v)=>{const z=mix(-.089,.21,v),w=along(last,z*.985)+.0045;return [side*.006*ease(.05,.2,z)+(.5-u)*2*w,sole(z),z]},{turned:true,cell:'leather',uv:(u,v)=>[u*.6,v*2],hue:0x3a2c22,finish:.15});
}
// Hobnails and horseshoe heel irons on the sole, seen from below.
function nails(g){
 for(let i=0;i<5;i++)for(const x of [-.026,-.009,.009,.026]){const z=.055+i*.026+abs(x)*-.25,w=along(last,z);if(abs(x)<w-.008)g.turn(x,sole(z)-.0042,z,[[0,0],[.0012,.0028],[.0045,.0036]],0xb4b8ba,2.7,6)}
 g.tube(Array.from({length:9},(_,i)=>{const a=PI*(i/8-.5);return [.025*sin(a),-.001,-.05-.03*cos(a)]}),.0032,{steps:12,sides:4,cell:'steel',hue:0x9a9c9e,finish:2.6});
}
// Yellow clay round the welt with grey ash trodden into it. Thickness follows
// noise, so the leather shows through.
function crust(g,seed,side=1){
 const at=(u,v)=>{const t=u%1,k=t<.5?t*2:2-t*2,z=mix(-.093,.214,.5-.5*cos(k*PI)),w=along(last,z*.98)+.006,s=t<.5?1:-1,nz=k<.12?-1+k*8:k>.88?(k-.88)*8:0;return [z,w,s,nz]};
 const deep=(u,v)=>{const a=u*TAU,m=cloud(2+cos(a)*2.6+seed,2+sin(a)*2.6+v*1.5)+.45*fine(4+cos(a)*8+seed,4+sin(a)*8+v*3);return clamp((m-.42-v*v*.62)*2.6,0,1)};
 g.grid(52,7,(u,v)=>{const [z,w,s,nz]=at(u),d=deep(u,v),q=-.008+d*(.017+.014*crumb(u*60+seed,v*7));return [side*.006*ease(.05,.2,z)+s*(w+q*(1-abs(nz)*.6)),mix(-.001,.062,v)*(z>-.03&&z<.04?.8:1)+(v===0?0:.004*crumb(u*50,v*9)),z+nz*q]},
  {turned:true,cell:'clay',uv:(u,v)=>[u*4,v*.6],skip:(u,v)=>deep(u,v)<.03,finish:.12,hue:(u,v)=>{const k=clamp(cloud(u*26+seed,v*3)*1.4-.72+v*.45,0,1);return blend(blend(clayDark,clay,.35+.8*crumb(u*70,v*9)),ash,k)}});
}
const lump=(g,x,y,z,r,seed,hue=clay)=>g.grid(8,5,(u,v)=>{const a=u*TAU,b=(v-.5)*PI,q=r*(.65+.6*crumb(3+cos(a)*1.4+v*2+seed,3+sin(a)*1.4+v));return [x+q*sin(a)*cos(b),y+max(-r*.2,q*.7*sin(b)),z+q*cos(a)*cos(b)]},{cell:hue===ash?'ash':'clay',uv:(u,v)=>[u*.5+seed*.13,v*.3],hue:(u,v)=>blend(tint(hue,.6),tint(hue,1.15),v),finish:.1});
// The rack of the watch: 1.4 wide, .5 deep, a slatted shelf below, a board on top.
// Everybody's boots are blacked, except for one pair.
export const rackSize=[1.4,.5,.54];
export function bootRack(g){
 const [W,D,H]=rackSize,r=rnd(301);
 g.wear('wood',1.5,()=>{
  for(const s of [-1,1]){g.beam(s*(W/2-.025),H/2-.01,0,.05,H-.02,D-.04,oakDark,.3,{b:.006,edge:1.6});g.beam(s*(W/2-.025),.03,0,.07,.06,D,oak,.3,{b:.008,edge:1.4})}
  g.beam(0,H-.012,0,W,.036,D,oak,.36,{b:.007,edge:1.5});g.beam(0,H-.05,D/2-.03,W-.1,.05,.022,oakDark,.3,{b:.004,edge:1.6});
  for(let i=0;i<4;i++)g.beam(0,.09,(i-1.5)*.115,W-.1,.022,.09,tint(oak,.7+r()*.3),.25,{b:.004,edge:1.4});g.beam(0,.3,-D/2+.02,W-.1,.4,.014,0x2e1d14,.15);
  // A ledge at the back keeps the heels off the wall.
  g.beam(0,H+.05,-D/2+.015,W,.1,.022,oakDark,.3,{b:.005,edge:1.5});
 });
 g.wear('brass',5,()=>{g.beam(0,H-.05,D/2-.0175,.16,.03,.004,brass,2.65,{b:.001})});
 const pair=(x,y,hue,seed,k,turn=0)=>{for(const s of [-1,1])g.at(x+s*.062,y,-.035+r()*.03,turn+s*.05+(r()-.5)*.12,()=>boot(g,{side:s,hue,detail:k,seed:seed+s}))};
 for(const [x,h,s] of [[-.49,0x34302e,1],[-.17,0x2f2622,4],[.16,0x2e2b2b,7],[.49,0x33302f,9]])pair(x,.101,h,s,.42);
 const Y=H+.006;pair(-.5,Y,0x36302c,12,.66,.06);pair(.5,Y,0x342a26,15,.66,-.08);
 // The pair without a name: one stands, one has tipped over and shows its sole.
 g.at(.19,Y+.002,-.05,-.12,()=>{boot(g,{side:1,hue:0x46403c,dirt:1,seed:3});crust(g,3,1)});
 const m=new T.Matrix4().makeBasis(new T.Vector3(.12,-.99,.05).normalize(),new T.Vector3(0,.0,-1),new T.Vector3(.99,.12,0)),q=new T.Quaternion().setFromRotationMatrix(m);
 g.transform(-.18,Y+.056,.14,q,()=>{boot(g,{side:-1,hue:0x46403c,dirt:1,seed:6});nails(g);crust(g,8,-1);
  g.grid(12,22,(u,v)=>{const z=mix(-.084,.198,v),w=along(last,z)*.95,x=(.5-u)*2*w,d=clamp((cloud(u*3+9,v*7+2)+.4*fine(u*9,v*20)-.52)*3,0,1);return [x-.006*ease(.05,.2,z),sole(z)+.003-d*(.007+.008*crumb(u*12,v*26)),z]},{turned:true,cell:'clay',uv:(u,v)=>[u*.6,v*1.6],skip:(u,v)=>clamp((cloud(u*3+9,v*7+2)+.4*fine(u*9,v*20)-.52)*3,0,1)<.03,finish:.1,hue:(u,v)=>blend(blend(clayDark,clay,.3+.9*crumb(u*14,v*30)),ash,clamp(cloud(u*5,v*9+5)*2-.85,0,1))})});
 for(let i=0;i<26;i++){const a=r()*TAU,d=.04+r()*.14;lump(g,-.02+d*cos(a)*1.7,Y+.001,.1+d*sin(a)*.55,.004+r()*r()*.012,i,i%3?clay:ash)}
}
// --- Station papers ----------------------------------------------------------
// An open book: two stacks of leaves that swell away from the spine.
export function openBook(g,W,H,cell,cover=0x2a3a44,thick=.026){
 const P=W/2,lift=(t,s)=>.008+(s<0?thick*.8:thick)*ease(0,.22,t)-(s<0?.005:.009)*ease(.3,1,t);
 g.wear('leather',3,()=>g.beam(0,.004,0,W+.026,.008,H+.024,cover,.4,{b:.002,edge:1.5}));
 for(const s of [-1,1]){
  g.grid(14,4,(u,v)=>{const t=s<0?1-u:u,c=s>0?ease(.8,1,u)*ease(.25,0,v)*.7:0;return [s*t*P*(1-.05*c),lift(t,s)+.028*c*c,(.5-v)*H]},{cell,uv:(u,v)=>[(s>0?.5:0)+u*.5,v],hue:0xf6ead0,finish:0});
  for(const e of [-1,1])g.grid(10,1,(u,v)=>[s*u*P,mix(.0078,lift(u,s)-.0006,v),e*(H/2-.0006)],{cell:'leaf',uv:(u,v)=>[u,v*.6],hue:0xd8c49a,finish:.1});
  g.grid(1,1,(u,v)=>[s*(P-.0008),mix(.0078,lift(1,s)-.0006,v),(u-.5)*H],{cell:'leaf',uv:(u,v)=>[u,v*.6],hue:0xc9b388,finish:.1});
 }
 for(const s of [-1,1])for(const e of [-1,1])g.wear('brass',5,()=>g.beam(s*(W/2+.004),.0045,e*(H/2+.003),.024,.011,.024,brass,2.7,{b:.002}));
}
export const penholder=(g,x,y,z,a)=>g.rotate(x,y,z,0,a,PI/2,()=>{g.turn(0,-.08,0,[[0,0],[.002,.0028],[.03,.0042],[.115,.005],[.128,.0044]],0x5e1f1a,.6,7);g.turn(0,-.08,0,[[.128,.0044],[.14,.0042],[.146,.0026]],brass,2.7,7);g.turn(0,-.08,0,[[.146,.0026],[.158,.002],[.17,0]],0x8b9094,2.8,5)});
export function roster(g){
 openBook(g,.52,.352,'roster');
 g.grid(1,10,(u,v)=>[.01+(u-.5)*.011+.006*sin(v*5),.03-.022*ease(.86,1,v)-.008*ease(.06,0,v),mix(-.17,.225,v)],{turned:true,cell:'robe',uv:(u,v)=>[u*.1,v],hue:0x2c4c70,finish:.3});
 // The ruler that drew the two lines still lies on the page.
 g.rotate(.13,.0325,.115,0,.07,-.03,()=>{g.wear('wood',3,()=>g.beam(0,0,0,.235,.005,.026,0xc89a58,.4,{b:.0012,edge:1.3}));for(let i=0;i<24;i++)g.box(-.11+i*.0095,.0027,i%4?-.0105:-.0085,.0008,.0004,i%4?.005:.009,0x2a1c10)});
 // Ink pot in a brass collar, pen beside it.
 g.turn(.325,-.031,-.12,[[0,0],[0,.026],[.006,.029],[.028,.029],[.036,.02],[.038,.014],[.046,.015],[.047,.011],[.03,.01]],0x14202c,.85,16);g.turn(.325,-.031,-.12,[[.041,.0152],[.043,.0172],[.0465,.0165],[.0475,.012]],gold,2.75,16);g.turn(.325,-.031,-.12,[[.034,0],[.034,.011]],0x05060a,1,10);
 penholder(g,.325,-.025,.03,1.25);
}
// Holt's drawer. Everything in it is in a muddle, except for the note on top.
// Pulled out along +z from z = 0. The front plate stands at z = D.
export const drawerSize=[.46,.13,.38];
export function drawer(g){
 const [W,H,D]=drawerSize,t=.014,r=rnd(77);
 g.wear('wood',2,()=>{g.beam(0,.008,D/2,W-.03,.008,D,0x8a5c38,.2);for(const s of [-1,1])g.beam(s*(W/2-.02),H/2-.012,D/2,t,H-.03,D,0x9a6a42,.25,{b:.003,edge:1.3});g.beam(0,H/2-.012,.007,W-.04,H-.03,t,0x8a5c38,.2);
  g.beam(0,H/2,D+.008,W,H,.02,0x2c5450,.42,{b:.005,edge:1.5});g.beam(0,H/2,D+.0185,W-.07,H-.05,.006,0x24464a,.42,{b:.003,edge:1.7})});
 g.wear('brass',5,()=>{for(const s of [-1,1])g.beam(s*.05,H*.55,D+.024,.016,.022,.008,brass,2.7,{b:.002})});g.tube([[-.05,H*.55,D+.03],[-.035,H*.4,D+.04],[.035,H*.4,D+.04],[.05,H*.55,D+.03]],.0042,{steps:12,sides:6,cell:'brass',hue:gold,finish:2.8});
 g.turn(0,H*.8,D+.021,[[0,0],[0,.001]],0x0a0808,0,6);
 // Old reports, crooked.
 for(let i=0;i<5;i++)g.rotate(-.02+(r()-.5)*.09,.016+i*.0035,D*.48+(r()-.5)*.05,0,(r()-.5)*.6,0,()=>g.beam(0,0,0,.21,.0022,.27,[0xc9b68a,0xdccda4,0xb9a577,0x9c8f74,0xd2c196][i],.05,{b:.0005,edge:1.1}));
 // Handcuffs, tobacco tin, a stub of pencil, string.
 for(const s of [-1,1])g.rotate(-.158,.03+s*.004,.25+s*.034,PI/2-.16*s,0,s*.4,()=>g.tube(Array.from({length:17},(_,i)=>[.03*cos(i*TAU/16),.034*sin(i*TAU/16),0]),.0045,{steps:20,sides:5,cell:'steel',hue:0xa9b0b6,finish:2.75}));
 for(let i=0;i<3;i++)g.rotate(-.158,.034,.24+i*.01,i%2?PI/2:.3,0,0,()=>g.ring(0,0,0,.007,.0018,0xb4babd,2.7,8));
 g.wear('brass',4,()=>g.rotate(.165,.036,.09,0,.35,.0,()=>{g.beam(0,0,0,.085,.026,.06,0x8a2e24,.7,{b:.005,edge:1.5});g.beam(0,.0135,0,.05,.002,.03,gold,2.6,{b:.0006})}));
 g.rotate(.165,.024,.2,0,.9,PI/2,()=>{g.turn(0,-.045,0,[[0,0],[0,.0042],[.07,.0042]],0x9c3a24,.5,6);g.turn(0,-.045,0,[[.07,.0042],[.086,.0012],[.088,0]],0xd2a878,.2,6)});
 g.tube(Array.from({length:40},(_,i)=>[.155+(.026+.004*sin(i*1.7))*cos(i*.62),.024+i*.0006,.29+(.026+.004*cos(i*2.1))*sin(i*.62)]),.0016,{steps:70,sides:3,hue:0xb79a68,finish:.1});
 // The note lies in the very middle, straight as a rule. Its fold still stands up.
 g.grid(12,8,(u,v)=>[(u-.5)*.176,.0385+.013*(1-abs(u-.5)*2)**1.6*.8+.004*ease(.8,1,u),D*.5+(.5-v)*.112],{cell:'note',hue:0xfff6de,finish:0});
}
// --- Lockers -------------------------------------------------------------------
// Four of them, 2 x .6 x 1.95, front at z = .3. The second from the right is Rook's:
// its door is a mesh of its own (lockerDoor), hinged on its right at 'hinge'.
export const lockerSize=[.5,1.95,.6],rookAt=.25,hinge=[.488,0,.292];
const enamel=0x46604a,enamelDark=0x24332a;
const louvres=(g,z,y)=>{for(let i=0;i<5;i++)g.rotate(0,y-i*.034,z,.5,0,0,()=>g.beam(0,0,0,.2,.006,.022,tint(enamel,1.12),.5,{b:.0015,edge:1.3}));g.box(0,y-.068,z-.007,.23,.19,.006,0x0b1012)};
const plaque=(g,z,row)=>{g.wear('brass',5,()=>g.beam(0,1.37,z+.004,.15,.052,.006,brass,2.68,{b:.002}));if(row!=null)g.grid(1,1,(u,v)=>[(u-.5)*.132,1.353+v*.034,z+.0085],{cell:'names',uv:(u,v)=>[u,(2-row+v)/3],hue:0xf4e8c8,finish:.05})};
const face=(g,row,z=.292)=>{
 const [w,h]=lockerSize;g.wear('steel',.9,()=>{g.beam(0,h/2+.03,z,w-.03,h-.15,.014,enamel,.5,{b:.004,edge:1.35});for(const [y,q] of [[.62,.74],[1.42,.68]])g.beam(0,y,z+.007,w-.11,q-.06,.006,tint(enamel,.92),.5,{b:.003,edge:1.4})});
 louvres(g,z+.014,1.68);louvres(g,z+.014,.42);plaque(g,z+.01,row);
};
export function lockers(g){
 const [w,h,d]=lockerSize,names=[0,null,1,2],r=rnd(66);
 g.wear('steel',.7,()=>{
  g.beam(0,.045,-.01,w*4,.09,d-.05,0x171c1f,.3,{b:.004});g.beam(0,h-.02,0,w*4+.02,.045,d+.02,tint(enamel,.8),.45,{b:.006,edge:1.4});g.beam(0,h/2,-d/2+.006,w*4,h,.012,0x1a231d,.2);
  for(let i=0;i<5;i++)g.beam((i-2)*w,h/2+.02,0,.016,h-.12,d-.01,i===2||i===3?0x384c3c:enamelDark,.4,{b:.003,edge:1.5});
 });
 for(let i=0;i<4;i++)g.at((i-1.5)*w,0,0,0,()=>{
  if(i===2){
   // Inside: a shelf at chest height, a hook, his spare belt.
   g.wear('wood',2,()=>g.beam(0,1.0,-.005,w-.02,.022,d-.05,0x8a5030,.35,{b:.004,edge:1.5}));g.wear('steel',1,()=>{g.beam(0,.1,0,w-.02,.012,d-.04,enamelDark,.3);g.beam(0,1.66,-.02,w-.02,.014,d-.08,enamelDark,.3)});
   for(const x of [-.12,.12]){g.tube([[x,1.6,-.28],[x,1.59,-.24],[x,1.555,-.225],[x,1.55,-.205],[x,1.575,-.195]],.004,{steps:8,sides:5,cell:'brass',hue:brass,finish:2.7})}
   for(const s of [-1,1])g.at(s*.075,.107,-.03,s*.08,()=>boot(g,{side:s,hue:0x34302e,detail:.6,seed:s+4}));
   return;
  }
  face(g,[0,2,null,null][i]);
  g.wear('brass',5,()=>g.beam(.185,1.02,.306,.03,.085,.007,brass,2.7,{b:.002}));g.turn(.185,1.035,.3095,[[0,0]],0,0,3);g.ball(.185,1.038,.31,.0055,0x0a0808,0,6,.0055,.002);g.box(.185,1.022,.31,.005,.024,.002,0x0a0808);
  g.tube([[.12,.93,.308],[.12,.92,.326],[.06,.92,.326],[.06,.93,.308]],.0045,{steps:8,sides:5,cell:'brass',hue:gold,finish:2.75});
 });
 // A forgotten helmet box and rolled maps on top.
 g.wear('leather',2,()=>g.beam(-.68,h+.1,-.02,.34,.19,.3,0x5a3c28,.35,{b:.012,edge:1.4}));for(const x of [-.79,-.57])g.wear('leather',3,()=>g.beam(x,h+.1,-.02,.026,.196,.306,0x34221a,.4,{b:.002}));
 for(const [z,q,c] of [[-.1,.028,0xd8c79c],[-.03,.024,0xc3ad7c],[-.065,.022,0xe2d5b0]])g.rotate(.66,h+.03+(q<.023?.045:0),z,0,.05,PI/2,()=>g.turn(0,-.28,0,[[.004,q*.6],[0,q],[.56,q],[.556,q*.6]],c,.1,10));
}
// Rook's door, hinge at x = 0, closed it reaches to -x.
export function lockerDoor(g){
 g.at(-.238,0,-.292,0,()=>{face(g,1);
  g.wear('brass',5,()=>g.beam(-.185,1.02,.306,.03,.085,.007,brass,2.7,{b:.002}));g.ball(-.185,1.038,.31,.0055,0x0a0808,0,6,.0055,.002);g.box(-.185,1.022,.31,.005,.024,.002,0x0a0808);
  g.tube([[-.12,.93,.308],[-.12,.92,.326],[-.06,.92,.326],[-.06,.93,.308]],.0045,{steps:8,sides:5,cell:'brass',hue:gold,finish:2.75});
  // The inside of the door: a small mirror and an old print of the choir's mark.
  g.wear('steel',1,()=>g.beam(0,1.56,.282,.15,.19,.006,0xaebcc4,2.9,{b:.003,edge:.5}));
  g.grid(1,1,(u,v)=>[(.5-u)*.11,1.2+v*.11,.2835],{cell:'crest',hue:0xcdb98c,finish:0});
 });
 for(const y of [.32,1.0,1.68])g.turn(0,y,0,[[0,.008],[.004,.009],[.066,.009],[.07,.008]],brass,2.7,8);
}
// The robe on its shelf, y = 0: a folded bundle, its collar and buttons on top,
// one sleeve hanging over the edge at z = .27. Under it the delivery slip.
export function robe(g){
 const linen=0xb9b6ab,shade=0x59626e;
 // Three folds on one another, each a rounded cushion with creases.
 for(const [y,h,W,D,s] of [[.022,.05,.185,.135,1],[.062,.052,.178,.13,2],[.104,.07,.165,.12,3]])g.grid(40,12,(u,v)=>{
  const a=u*TAU,b=(v-.5)*PI,c=cos(b)**.55,sx=sign(sin(a))*abs(sin(a))**.62,sz=sign(cos(a))*abs(cos(a))**.62,f=1+.035*sin(a*5+s*2)+.03*(cloud(a*2+s,v*4)-.5);
  const crease=v>.5?.012*sin(sx*13+s+2*cloud(sz*2+4,s))*ease(.5,.8,v)*(1-.4*v):0;return [W*sx*c*f,y+h/2*(1+sin(b))+crease+.006*sin(sx*7+s*2),-.062+D*sz*c*f];
 },{cell:'robe',uv:(u,v)=>[u*3,v],hue:(u,v)=>blend(shade,linen,.25+.75*ease(.05,.55,v)+.3*sin(sin(u*TAU)*13+s)*ease(.5,.8,v)*.5),finish:.12});
 // Broad collar and the placket with four small buttons.
 for(const s of [-1,1])g.grid(8,6,(u,v)=>{const x=s*mix(.012,.115,u),z=mix(-.1,.03,v)+.03*u;return [x+s*.02*v,.187+.014*(1-v)-.02*u*u+.006*sin(u*5+v*3),z-.02+.028*(1-u)*v]},{turned:s>0,cell:'robe',uv:(u,v)=>[u,v],hue:(u,v)=>blend(0xc4c1b5,0x7c858e,.5*u*v),finish:.14});
 g.grid(2,8,(u,v)=>[(u-.5)*.032,.179-.03*v*v+.004*(1-abs(u-.5)*2),mix(-.03,.085,v)],{turned:true,cell:'robe',uv:(u,v)=>[u*.2,v],hue:0xbdb9ac,finish:.12});
 for(let i=0;i<4;i++)g.ball(0,.183-.03*(i/3.4)**2,-.015+i*.028,.0065,0xf0e4c4,.8,7,.0045,.0065);
 // The eye of the choir, stitched on the breast in grey.
 g.rotate(.075,.176,.035,-.25,.1,-.12,()=>g.grid(1,1,(u,v)=>[(u-.5)*.048,.003,(.5-v)*.048],{cell:'crest',hue:0xd3dadc,finish:0}));
 // Sleeve. It leaves the bundle on the left, bends over the edge and hangs in pleats.
 const way=[[-.1,.15,.02],[-.115,.148,.09],[-.12,.115,.15],[-.122,.05,.2],[-.124,.018,.262],[-.125,-.03,.281],[-.126,-.12,.284],[-.127,-.22,.283]],curve=new T.CatmullRomCurve3(way.map(p=>new T.Vector3(...p)));
 const sleeve=(cell,a,b,nv,extra=0)=>g.grid(22,nv,(u,v)=>{const t=mix(a,b,v),p=curve.getPoint(t),w=mix(.05,.074,t)+extra,q=(u-.5)*2,down=ease(.35,.62,t),pl=.009*sin(q*8+t*2+.6*sin(t*9))*(.4+t)+.012*(1-q*q);return [p.x+q*w,p.y+(1-down)*(pl-.02*q*q),p.z+down*(pl+.002)+.0015]},{turned:true,cell,uv:cell==='lace'?(u,v)=>[u,1-v]:(u,v)=>[u,v*2],finish:.12,hue:(u,v)=>{const t=mix(a,b,v),q=(u-.5)*2;return blend(shade,0xc2bfb3,.6+.55*sin(q*8+t*2+.6*sin(t*9)))}});
 sleeve('robe',0,.93,22);sleeve('lace',.92,1.0,2,.003);
 // The slip on its block, turned so that it can be read.
 g.at(.075,-.0,.182,-.05,()=>{
  g.wear('leaf',2,()=>g.beam(0,.012,0,.226,.022,.158,0xe6d29c,.05,{b:.001,edge:1.05}));
  g.grid(12,8,(u,v)=>{const x=(u-.5)*.232,z=(.5-v)*.163,c=ease(.7,1,u)*ease(.3,0,v);return [x-.01*c,.0263+.022*c*c+.0016*sin(u*7),z]},{cell:'slip',hue:0xfff2d4,finish:0});
 });
}
// --- The scratched eye ----------------------------------------------------------
// A riveted lock plate on the bars. Front +z, centre at zero, .3 x .212.
export function lockPlate(g,marked){
 const W=.15,H=.106,c=.024,o=[[-W+c,-H],[W-c,-H],[W,-H+c],[W,H-c],[W-c,H],[-W+c,H],[-W,H-c],[-W,-H+c]],in_=o.map(([x,y])=>[x*.965,y*.95]);
 const i=g.uv.length;g.facet(in_.map(([x,y])=>[x,y,.011]),[0,0,0],0x8f979e,2.45);
 const [x,y,w,h]=g.cells[marked?'plate':'steel'];in_.forEach(([a,b],k)=>{g.uv[i+k*2]=(x+2+(w-4)*(a/W/2+.5))/1024;g.uv[i+k*2+1]=1-(y+2+(h-4)*(.5-b/H/2))/1024});
 for(let k=0;k<8;k++){const a=o[k],b=o[(k+1)%8],d=in_[(k+1)%8],e=in_[k];g.facet([[...a,.006],[...b,.006],[...d,.011],[...e,.011]],[0,0,0],0xb9c0c6,2.6);g.facet([[...a,-.008],[...b,-.008],[...b,.006],[...a,.006]],[0,0,0],0x565c62,2.4)}
 for(const s of [-1,1])for(const t of [-1,1])g.rotate(s*.118,t*.076,.011,PI/2,0,0,()=>g.turn(0,0,0,[[0,.0125],[.004,.0115],[.0075,.006],[.0085,0]],0x9aa2a8,2.6,10));
}
// The same eye as thin lines, for spirit sight.
export function eyeLines(){
 const p=[],add=(n,f)=>{for(let i=0;i<n;i++)p.push(...f(i/n),0,...f((i+1)/n),0)};
 for(const R of [.0425,.0108,.0044])add(28,t=>[R*cos(t*TAU),R*sin(t*TAU)]);for(const s of [-1,1])add(12,t=>[(t*2-1)*.037,s*(1-(t*2-1)**2)*.0185]);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));return g;
}
// --- St. Ebba -----------------------------------------------------------------
// The bell frame, 1.9 wide, .7 deep, 2.05 high. Fire took the skin of the oak, a
// saw took the headstock with the bell. Before case 3 it is only empty.
export const frameSize=[1.9,.7,2.05];
export function bellFrame(g,sawn){
 const r=rnd(909),burnt=0xa5a09b,b={b:.014,edge:1.5,rough:.008};
 g.wear('char',1.5,()=>{
  for(const s of [-1,1]){
   for(const z of [-.24,.24])g.rotate(s*.8,.98,z*.8,z>0?-.055:.055,0,s*.02,()=>g.beam(0,0,0,.13,1.96,.13,burnt,.35,b));
   g.beam(s*.8,.07,0,.17,.14,.72,burnt,.3,b);g.beam(s*.8,1.0,0,.09,.1,.36,burnt,.3,b);g.beam(s*.8,1.66,0,.19,.15,.46,burnt,.35,b);
   g.rotate(s*.58,.43,-.2,0,0,s*.62,()=>g.beam(0,0,0,.09,.86,.09,burnt,.3,b));
  }
  g.beam(0,.8,.0,1.52,.13,.24,burnt,.35,b);g.beam(0,.07,-.24,1.5,.12,.12,burnt,.3,b);g.rotate(.03,1.98,-.2,0,0,.012,()=>g.beam(0,0,0,1.84,.13,.13,burnt,.35,b));
  if(!sawn)g.beam(0,1.8,0,1.76,.17,.2,burnt,.4,b);
 });
 if(sawn){
  // Two stumps of the headstock. The cuts are straight and as pale as new bread.
  for(const [s,x] of [[-1,.33],[1,.4]]){
   const l=.9-x;g.wear('char',1.5,()=>g.beam(s*(x+l/2),1.8,0,l,.17,.2,burnt,.4,{...b,b:.006,rough:.002}));
   g.grid(6,6,(u,v)=>{const y=(v-.5)*.166,z=(s<0?.5-u:u-.5)*.196;return [s*(x-.0025-.0018*abs(sin(v*19))+.012*ease(.12,0,v)),1.8+y,z]},{cell:'sawn',hue:0xffffff,finish:.1});
   // The last splinters where it broke off under its own weight.
   for(let i=0;i<8;i++){const z=(r()-.5)*.17,q=.02+r()*.045;g.rotate(s*(x-q*.4),1.722+r()*.012,z,0,0,s*(-.1-r()*.4),()=>g.beam(0,0,0,q,.005,.007+r()*.006,tint(pale,.85+r()*.3),.1,{b:.001,rough:.002,edge:1.1}))}
   // One strap of the old mount still grips the stump.
   g.wear('steel',1.6,()=>{g.beam(s*.62,1.8,.108,.07,.23,.012,0x6e625a,2.3,{b:.003,edge:1.5});g.beam(s*.62,1.8,-.108,.07,.23,.012,0x6e625a,2.3,{b:.003});g.beam(s*.62,1.893,0,.07,.012,.226,0x6e625a,2.3,{b:.003,edge:1.5})});
   for(const y of [1.73,1.87])g.ball(s*.62,y,.116,.014,0xa59a90,2.6,8,.014,.009);
   // Sawdust, blown a little to one side, on the soot of the cross-beam and the floor.
   for(const [X,Y,Z,q,h] of [[s*(x-.01),.866,.01,.15,.05],[s*x,.002,.16,.26,.04]])g.grid(20,7,(u,v)=>{const a=u*TAU,k=1-v,R=q*k*(.75+.55*cloud(3+cos(a)*1.5+s,3+sin(a)*1.5+q*9));return [X+R*cos(a)*1.15,Y+h*(1-k*k)*(.8+.4*crumb(u*16,v*6))*(k<1?1:.9)-.002,Z+R*sin(a)*(Y>.5?.62:1)]},{turned:true,cell:'clay',uv:(u,v)=>[u*2,v],hue:(u,v)=>blend(0x8a6a40,pale,.25+v+.4*(crumb(u*40,v*12)-.4)),finish:0});
   for(let i=0;i<26;i++){const a=r()*TAU,d=.1+r()*.22;g.rotate(s*x+d*cos(a),.868-(i%2)*.862,(i%2?.12:0)+d*sin(a)*(i%2?1:.36),r()*.3,r()*3,0,()=>g.box(0,0,0,.004+r()*.012,.0015,.003+r()*.003,tint(pale,.8+r()*.3)))}
  }
 }
 // What the thieves left hanging: a rope end, cut clean, and the iron gudgeon.
 g.tube([[.12,1.92,-.14],[.125,1.86,-.11],[.12,1.7,-.105],[.135,1.52,-.1],[.128,1.36,-.102]],(t,a)=>.0135+.0022*sin(a*3+t*46),{steps:34,sides:8,cell:'leaf',uv:(u,v)=>[v*2,u],hue:(u,v)=>blend(0x6a5638,0xb59a68,v),finish:.05});
 g.tube(Array.from({length:13},(_,i)=>[.12+.03*sin(i*TAU/12)*.3,1.98+.085*cos(i*TAU/12),-.2+.085*sin(i*TAU/12)]),.0125,{steps:18,sides:6,cell:'leaf',uv:(u,v)=>[v*2,u],hue:0x5c4a30,finish:.05});
}
// --- The docks ------------------------------------------------------------------
// The notice, nailed to a bollard. Upper edge at y = 0, hangs on a cylinder of radius R
// around z = -R.
export function notice(g,R=.315){
 const W=.21,H=.284;g.grid(16,14,(u,v)=>{const a=(u-.5)*W/R,y=-H*(1-v),lift=.004+.03*ease(.7,1,u)*ease(.35,0,v)+.02*ease(.25,0,u)*ease(.2,0,v)+.002*sin(v*14+u*5);return [(R+lift)*sin(a),y+.01*ease(.7,1,u)*ease(.35,0,v),(R+lift)*cos(a)-R]},{cell:'notice',hue:(u,v)=>blend(0xf2e6c6,0xa9a08a,.5*ease(.4,0,v)*cloud(u*5,v*5)),finish:.12});
 for(const s of [-1,1])g.rotate(R*sin(s*.085/R),-.02,R*cos(.085/R)-R+.005,PI/2,s*.085/R,0,()=>g.turn(0,0,0,[[0,.007],[.003,.006],[.004,0]],0x8a6a52,2.4,7));
}
// Nate's cap, soaked, on a crust of frost. Needles of ice grow away from it.
export function drownedCap(g){
 const wool=0x3c5560,r=rnd(55),ice=0xcfeef2;
 g.grid(26,9,(u,v)=>{const a=u*TAU,b=v*PI/2,R=.112*cos(b)**.5,f=1+.05*sin(a*4+1)+.04*sin(a*7);return [R*f*sin(a),.012+.062*sin(b)*(1+.16*sin(a*3+v*4))-.018*ease(.6,1,v),R*f*cos(a)*1.08]},{cell:'wool',uv:(u,v)=>[u*3,v],hue:(u,v)=>blend(tint(wool,.55),tint(wool,1.35),.5+.4*sin(u*TAU*4+1)*(1-v)+.3*v),finish:.62});
 g.grid(12,4,(u,v)=>{const a=(u-.5)*2.1,R=mix(.105,.168-.03*(a/1.05)**2,v);return [R*sin(a),.018-.012*v*v,R*cos(a)*1.05]},{turned:true,cell:'leather',uv:(u,v)=>[u,v*.3],hue:0x18242a,finish:.9});
 g.ball(0,.066,0,.009,tint(wool,.8),.5,8,.005);
 // Ferns of ice creep out over the planks, dense near the wool, single ones further off.
 const fern=(x,z,a,l)=>g.at(x,.002,z,a,()=>{const w=.0011+l*.012,bow=(r()-.5)*.5,at=t=>[bow*t*t*l,.0006,t*l],n=max(3,round(l*60));
  for(let i=0;i<3;i++){const [x0,y,z0]=at(i/3),[x1,,z1]=at((i+1)/3),k=w*(1-i/3),q=w*(1-(i+1)/3);g.facet([[x0-k,y,z0],[x0+k,y,z0],[x1+q,y,z1],[x1-q,y,z1+.0002]],[0,-1,0],ice,.9)}
  for(let i=1;i<=n;i++)for(const s of [-1,1]){const t=(i-.4*(s>0))/(n+1),[x0,y,z0]=at(t),b=l*.42*(1-t)*(.5+r()*.8),e=.9;g.facet([[x0,y,z0],[x0,y,z0+.0022],[x0+s*b*e,y+.001,z0+b*.75]],[0,-1,z0],tint(ice,.75+r()*.3),.9)}});
 for(let i=0;i<78;i++){const k=i/78,a=i*2.4+r()*.6,d=.09+k**1.6*.52;fern(d*sin(a),d*cos(a),a+(r()-.5)*(1+k*3),(.09+r()*.14)*(1.12-k*.75))}
 for(let i=0;i<22;i++){const a=i*TAU/22+r()*.2,l=.02+r()*.035;g.rotate(.112*sin(a),.008,.118*cos(a),.9+r()*.5,a,0,()=>g.turn(0,0,0,[[0,.0035],[l*.5,.0022],[l,0]],0xdff6f8,1.1,4))}
 for(let i=0;i<7;i++){const a=r()*TAU,d=.16+r()*.12;g.ball(d*cos(a),.001,d*sin(a),.02+r()*.022,0x7fa4ac,1.25,9,.0028,.016+r()*.018)}
}
// --- Warehouse 7 ------------------------------------------------------------------
// The choir's music stand, sheets spilling off it on to the floor.
export function musicStand(g){
 const r=rnd(808);
 for(let k=0;k<3;k++){const a=k*TAU/3+.5;g.tube([[0,.2,0],[.07*sin(a),.13,.07*cos(a)],[.17*sin(a),.035,.17*cos(a)],[.225*sin(a),.012,.225*cos(a)],[.24*sin(a),.024,.24*cos(a)]],.0095,{steps:12,sides:6,cell:'steel',hue:0x3a3e44,finish:2.5})}
 g.turn(0,.16,0,[[0,.02],[.02,.024],[.04,.013],[.3,.013],[.31,.02],[.34,.02],[.36,.0105],[.78,.0105]],iron,2.5,12);g.turn(.0,.47,0,[[0,.022],[.012,.026],[.024,.022]],gold,2.7,12);
 g.rotate(0,1.0,.03,-.52,0,0,()=>{
  // An iron desk with a lyre cut into it, seen from behind.
  g.wear('steel',2,()=>{for(const y of [-.17,.17])g.beam(0,y,0,.5,.016,.008,0x4a4e54,2.5,{b:.002});for(const x of [-.245,-.12,0,.12,.245])g.beam(x,0,0,.014,.34,.008,0x4a4e54,2.5,{b:.002});g.beam(0,-.178,.03,.52,.01,.066,0x4a4e54,2.5,{b:.002,edge:1.6});g.beam(0,-.166,.06,.52,.024,.007,0x4a4e54,2.5,{b:.002,edge:1.6})});
  for(let i=0;i<6;i++)g.at((r()-.5)*.03-.115,-.004+r()*.008,.006+i*.0016,0,()=>g.rotate(0,0,0,0,0,(r()-.5)*.05,()=>g.beam(0,0,0,.228,.304,.001,tint(0xd9c9a0,.8+r()*.2),0,{b:.0003})));
  const leaf=(x,z,tilt,s)=>g.rotate(x,.0,z,0,0,tilt,()=>g.grid(10,12,(u,v)=>{const c=ease(.65,1,u)*ease(.4,0,v);return [(u-.5)*.232-.02*c,(v-.5)*.306+.012*c,.05*c*c+.003*sin(u*6+s)+.004]},{cell:'song',hue:0xfff4d8,finish:0}));
  leaf(-.115,.018,.012,1);leaf(.122,.014,-.03,2);
 });
 // On the floor, trodden and curling.
 for(let i=0;i<11;i++){const a=.4+i*.62+r()*.4,d=.24+r()*.36,s=r()*6,k=i%3;g.rotate(d*cos(a),.003+i*.0009,d*sin(a)*.8,0,r()*TAU,0,()=>g.grid(5,6,(u,v)=>[(u-.5)*.228,.03*(ease(.6,1,u)*ease(.5,1,v)+ease(.35,0,u)*ease(.3,0,v)*(k?0:1))+.003*(1+sin(u*7+s)),(.5-v)*.302],{cell:'song',uv:(u,v)=>[u,v],hue:k?tint(0xeadcb6,.62+r()*.3):0xbfae86,finish:0}))}
}
// The bell of St. Ebba on its side of the hall: cast bronze, sooted, with a line of
// text and the daisies of the chapel. Mouth at y = 0, .82 wide, .72 high.
const profile=[[.41,0],[.415,.018],[.385,.06],[.345,.13],[.305,.22],[.275,.33],[.255,.44],[.238,.52],[.2,.575],[.12,.6],[0,.606]];
export function bell(g){
 const bronze=0x9a6c32,rows=[[.35,.012],[.382,.002],[.405,-.002],...profile.slice(0,2),[.398,.036],[.388,.054],[.384,.062],[.366,.09],[.352,.116],[.349,.124],[.342,.134],[.322,.18],[.305,.22],[.288,.27],[.275,.33],[.264,.39],[.2595,.415],[.263,.42],[.263,.426],[.257,.432],[.25,.47],[.2465,.482],[.25,.487],[.249,.493],[.242,.5],[.228,.54],[.2,.572],[.16,.592],[.12,.6],[.001,.604]];
 g.grid(36,rows.length-1,(u,v)=>{const [R,y]=pick(rows,v),a=u*TAU+PI;return [R*sin(a),y,R*cos(a)]},{cell:'brass',uv:(u,v)=>[u*3,v*1.6],hue:(u,v)=>{const [R,y]=pick(rows,v),ridge=R>.262&&R<.264||R===.25?1:0,run=ease(.35,.75,cloud(6+cos(u*TAU)*4,6+sin(u*TAU)*4))*ease(.02,.3,y);return blend(blend(blend(bronze,gold,.7*ease(.05,.0,abs(y-.02))+ridge*.8),0x4d6a58,run*.55),soot,.75*ease(.62,.95,cloud(5+cos(u*TAU)*1.6+y*3,5+sin(u*TAU)*1.6)+.35*ease(.3,.6,y)))},finish:(u,v)=>2.62-.25*cloud(5+cos(u*TAU)*1.6+v*2,5+sin(u*TAU)*1.6)});
 g.grid(20,4,(u,v)=>{const a=-u*TAU,R=mix(.35,.2,v);return [R*sin(a),.012+.45*v,R*cos(a)]},{cell:'brass',uv:(u,v)=>[u*2,v],hue:(u,v)=>blend(0x3c2a18,0x080605,v*1.6),finish:.2});
 // Raised letters are too small to read from here, so they are small bosses in a band.
 for(let i=0;i<52;i++){const a=i*TAU/52,w=.006+.008*crumb(i*3.1,2);if(i%9===8)continue;g.at(.2575*sin(a),.455,.2575*cos(a),a,()=>g.box(0,0,0,w,.017,.006,tint(gold,.85),2.75))}
 for(let i=0;i<6;i++){const a=i*TAU/6;g.rotate(.327*sin(a),.17,.327*cos(a),-.4,a,0,()=>{for(let k=0;k<8;k++)g.rotate(0,0,.0,0,0,k*TAU/8,()=>g.ball(0,.018,0,.0055,gold,2.75,4,.0115,.004));g.ball(0,0,.002,.008,gold,2.8,7,.008,.005)})}
 // Crown of six loops.
 for(let k=0;k<3;k++)g.at(0,.6,0,k*PI/3,()=>g.tube([[-.085,-.004,0],[-.088,.05,0],[-.05,.095,0],[0,.105,0],[.05,.095,0],[.088,.05,0],[.085,-.004,0]],.0155,{steps:16,sides:7,cell:'brass',hue:blend(bronze,soot,.35),finish:2.5}));
 g.tube([[0,.45,0],[.01,.2,.004],[.03,.03,.01],[.034,-.03,.012]],t=>t<.72?.014:.014+.034*sin((t-.72)/.28*PI*.86),{steps:16,sides:9,cell:'steel',hue:0x4a4644,finish:2.4});
}
// Its timber frame, 1.4 x 1 and 1.5 high, with the sawn headstock still on the crown.
export const cradleSize=[1.4,1,1.5],bellY=.4;
export function cradle(g){
 const wood=0x8a6440,dark=0x5e4229,b={b:.01,edge:1.35,rough:.003};
 g.wear('wood',1.1,()=>{
  for(const s of [-1,1]){g.beam(s*.62,.06,0,.13,.12,1,dark,.25,b);for(const z of [-.3,.3])g.rotate(s*.62,.74,z*.72,z>0?-.2:.2,0,0,()=>g.beam(0,0,0,.1,1.34,.1,wood,.25,b));g.beam(s*.62,.62,0,.07,.09,.42,dark,.25,b);g.beam(s*.62,1.42,0,.14,.13,.36,dark,.25,b)}
  for(const z of [-.36,.36])g.beam(0,.06,z,1.24,.1,.1,wood,.25,b);
  g.wear('char',1.5,()=>g.beam(-.035,1.245,0,.73,.17,.2,0xa5a09b,.4,{...b,rough:.002}));g.beam(0,1.42,0,1.4,.12,.12,wood,.25,b);
 });
 // Both ends are the other halves of the cuts in the chapel.
 for(const [s,x] of [[-1,.4],[1,.33]])g.grid(5,5,(u,v)=>[s*(x+.003),1.245+(v-.5)*.166,(s>0?.5-u:u-.5)*.196],{cell:'sawn',hue:0xffffff,finish:.1});
 for(const x of [-.17,.12])g.wear('steel',1.6,()=>{for(const z of [-.112,.112])g.beam(x,1.16,z,.05,.4,.012,0x5c5a5a,2.35,{b:.003,edge:1.5});g.beam(x,1.34,0,.05,.012,.23,0x5c5a5a,2.35,{b:.003});g.beam(x,1.0,0,.05,.012,.23,0x5c5a5a,2.35,{b:.003})});
 // New hemp rope, wound round beam and headstock.
 for(const x of [-.27,.23])for(let i=0;i<4;i++)g.at(x+i*.027,1.332,0,PI/2,()=>g.tube(Array.from({length:17},(_,k)=>{const a=k*TAU/16;return [.128*sin(a)*(1-.12*abs(sin(a))),.186*cos(a),i*.001]}),.0135,{steps:20,sides:5,cell:'leaf',uv:(u,v)=>[v*3,u],hue:[0xc9ac74,0xb89a62][i%2],finish:.05}));
 g.tube([[.3,1.2,.13],[.34,.95,.17],[.33,.5,.25],[.36,.14,.4],[.5,.014,.52],[.66,.014,.44]],.0135,{steps:26,sides:6,cell:'leaf',uv:(u,v)=>[v*4,u],hue:0xc2a56c,finish:.05});
}
// The grey cloth: half over the bell, or fallen where it stood.
export function shroud(g,fallen){
 const hue=(k,t)=>blend(blend(0x4b5358,0x9aa2a4,k),0x2c3236,t);
 if(fallen){g.grid(40,30,(u,v)=>{const x=(u-.5)*1.05,z=(v-.5)*.82,d=max(abs(u-.5),abs(v-.5))*2;return [x*(1+.1*sin(v*9)),.006+(.04+.13*cloud(u*4+2,v*4))*(1-d**4)*(.25+.75*abs(sin(u*9+v*5+5*cloud(v*3,u*2))))+.022*abs(sin(v*19+u*8))*(1-d**6),z*(1+.12*sin(u*8+1))]},{turned:true,cell:'wool',uv:(u,v)=>[u*5,v*4],hue:(u,v)=>hue(abs(sin(u*11+4*cloud(v*3,u*2))),.2),finish:.1});return}
 // Radial sheet from the crown down. It covers the left and back and ends in a ragged hem.
 const reach=a=>.38+.5*ease(-.15,.75,-sin(a)*.75-cos(a)*.55)+.05*sin(a*5),R=d=>{const y=.61-d*.98;return d<.13?d/.13*.14:d<.3?mix(.14,.262,(d-.13)/.17):along([[.3,.262],[.55,.31],[.75,.37],[.9,.43]],d)};
 g.grid(56,16,(u,v)=>{const a=u*TAU,d=v*reach(a),pl=ease(.2,.85,d),w=R(d)+.014+.034*pl*(1+sin(a*11+1.5*sin(a*2)));return [w*sin(a),.625-.02*ease(0,.13,d)-max(0,d-.13)*.97+.006*sin(a*4)*(1-pl),w*cos(a)]},{turned:true,cell:'wool',uv:(u,v)=>[u*7,v*3],hue:(u,v)=>{const a=u*TAU,d=v*reach(a);return hue(.5+.45*sin(a*11+1.5*sin(a*2))*ease(.2,.6,d),.35*ease(.8,1,v))},finish:.1});
}
// --- Only for the notebook --------------------------------------------------------
export function candlestick(g){
 const silver=0xb9c2c8;
 g.turn(0,0,0,[[0,0],[0,.078],[.004,.08],[.01,.076],[.014,.062],[.02,.058],[.026,.04],[.036,.02],[.05,.013],[.062,.02],[.07,.022],[.08,.014],[.1,.011],[.135,.013],[.17,.017],[.186,.013],[.194,.022],[.2,.024],[.208,.013],[.216,.012],[.226,.032],[.232,.036],[.235,.034],[.233,.016],[.262,.015],[.265,.0175],[.27,.0175],[.27,.0135]],silver,2.86,32,0,true);
 g.turn(0,.255,0,[[0,.0125],[.075,.0125],[.081,.009],[.08,.002]],0xe9dfc2,.5,14);g.rod([0,.33,0],[.002,.346,.001],.0013,0x181210,0,4);
 for(let i=0;i<12;i++){const a=i*TAU/12;g.ball(.069*sin(a),.012,.069*cos(a),.0045,0xdbe2e6,2.9,6,.003)}
}
export function silverCoin(g,x,y,z,a,k=0){g.rotate(x,y,z,k,a,0,()=>{g.turn(0,0,0,[[0,0],[0,.0185],[.0008,.0192],[.0024,.0192],[.003,.018]],0xb4bcc2,2.8,28);g.grid(24,1,(u,v)=>[.018*v*sin(u*TAU),.0031,.018*v*cos(u*TAU)],{turned:true,cell:'crest',uv:(u,v)=>[.5+.5*v*sin(u*TAU),.5-.5*v*cos(u*TAU)],hue:0xdfe6ea,finish:2.8})})}
export function fibres(g){
 // A white dish from the doctor's bag.
 g.turn(0,0,0,[[0,0],[0,.076],[.001,.081],[.021,.083],[.023,.082],[.022,.08],[.005,.078],[.002,.074],[.002,0]],0xe4e8e4,.9,40,0,true);
 const r=rnd(71);
 for(let i=0;i<58;i++){const a=r()*TAU,q=(r()-.5)*.02,l=.02+r()*.028,b=.35+(r()-.5)*.9;g.tube([[-l,.006+r()*.004,q],[-l*.4,.009+r()*.012,q+.012*sin(a)],[l*.3,.008+r()*.012,q-.012*sin(a)],[l,.006+r()*.008,q+(r()-.5)*.03]].map(([x,y,z])=>[x*cos(b)-z*sin(b),y,x*sin(b)+z*cos(b)]),.0006+r()*.0005,{steps:12,sides:3,hue:[0x1d3f86,0x2c5bb0,0x16306a,0x3f74cc][i%4],finish:.15})}
}
