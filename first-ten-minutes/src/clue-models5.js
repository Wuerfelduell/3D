import {PI,TAU,rnd,tint} from './carve.js';
import {ease,blend,cloud,crumb,openBook,penholder} from './clue-models3.js';
// The clues of case 5. Metres, y up, resting on y = 0, front towards +z.
const {sin,cos,abs,max,min,sqrt,hypot,floor}=Math,mix=(a,b,k)=>a+(b-a)*k;
const brass=0xc08a3a,gold=0xe8b95c,iron=0x3a3f46,walnut=0x6e4228,clay=0x9a5a40;
// --- The mould ----------------------------------------------------------------------
// Half the outer shell of a bell, 1.95 high, open towards +z. The inside carries the
// staves. A smaller piece leans beside it, the rest is rubble.
const bell=t=>mix(1.02,.36,ease(0,.62,t)*.86+.14*t)*(1-.55*ease(.86,1.04,t));
function piece(g,a0,a1,H,top,seed,part=[0,1]){
 const w=.13,jag=(x,s)=>.5*sin(x*9+s)+.3*sin(x*23+s*2)+.2*sin(x*47+s*3);
 const from=v=>a0+.12*jag(v*2,seed)+.16*v,to=v=>a1+.12*jag(v*2,seed+2)-.2*v*v,crest=u=>top(u)+.05*jag(u*2.4,seed+4);
 const at=(u,v,k)=>{const h=v*crest(u),a=mix(from(h),to(h),u),q=bell(h)+k*w+(k?.016*(cloud(a*5,h*9)-.5)+.02*(crumb(a*9,h*14)-.5):0);return [q*sin(a),h*H,q*cos(a)]};
 g.grid(26,18,(u,v)=>at(u,v,0),{turned:true,cell:'staves',uv:(u,v)=>[mix(part[1],part[0],u),v*crest(u)*.98],hue:(u,v)=>blend(0xd08a66,0x5a3428,ease(.2,0,v)*.7+.3*ease(.85,1,v)),finish:.22});
 g.grid(22,12,(u,v)=>at(u,v,1),{cell:'clay',uv:(u,v)=>[u*3,v*2.4],hue:(u,v)=>blend(clay,0x4a2c22,.7*cloud(u*7,v*7)+.4*ease(.25,0,v)),finish:.05});
 const rim=(n,f)=>g.grid(n,1,(u,v)=>f(u,v),{cell:'clay',uv:(u,v)=>[u*3,v*.3],hue:0xc47c5a,finish:.04});
 rim(26,(u,v)=>at(u,1,1-v));rim(16,(u,v)=>at(0,u,1-v));rim(16,(u,v)=>at(1,u,v));
}
export function mould(g){
 const r=rnd(515);
 piece(g,PI-1.55,PI+1.62,1.95,u=>.98-.34*ease(.32,0,u)-.5*ease(.74,1,u),1);
 g.rotate(1.42,-.05,.32,-.22,-.75,.2,()=>g.at(0,0,.62,0,()=>piece(g,PI-.62,PI+.55,1.6,u=>.62-.28*ease(.4,1,u),6,[.1,.55])));
 // Rubble and black sand, a few pieces still show a line of the music.
 for(let i=0;i<44;i++){const a=r()*TAU,d=.5+sqrt(r())*1.1,x=d*cos(a)*1.15,z=.35+d*sin(a)*.75,s=.05+r()*r()*.2;if(z<-.2&&abs(x)<1)continue;g.wear('clay',2.2,()=>g.rotate(x,s*.35,z,(r()-.5)*.7,r()*6,(r()-.5)*.7,()=>g.shard([[-s,-s*.6],[s*.2,-s*.9],[s,-s*.1],[s*.5,s*.8],[-s*.7,s*.6]],s*.5,tint(0xb06a4c,.7+r()*.5),0x5a3024,.05)))}
 g.grid(26,5,(u,v)=>{const a=u*TAU,q=v*(1+.08*sin(a*5)+.05*sin(a*11)),x=1.75*q*sin(a),z=.3+1.3*q*cos(a);return [x,.002+.12*(1-v)*(.4+cloud(x*4+9,z*4+9)),z]},{turned:true,cell:'grey',uv:(u,v)=>[.5+v*2*sin(u*TAU),.5+v*2*cos(u*TAU)],hue:(u,v)=>blend(0x17151a,0x3a2a26,cloud(u*9,v*9)),finish:.12});
 // Frozen drops of bronze where it ran out.
 for(let i=0;i<15;i++){const a=r()*2.6-1.3,d=.55+r()*.6;g.ball(d*sin(a),.09+r()*.03,.25+d*cos(a)*.6,.018+r()*.045,[0xb8823a,0x7a8a5a,0xd09a48][i%3],2.72,8,.012+r()*.012)}
}
// --- Foundry ---------------------------------------------------------------------------
export function coin(g,x,y,z,a,tilt=0){g.rotate(x,y,z,tilt,a,0,()=>{g.turn(0,0,0,[[0,.0125],[.0004,.0135],[.0021,.0135],[.0025,.0125]],0xb8bec2,2.85,18);g.grid(1,1,(u,v)=>[(u-.5)*.0186,.0027,(.5-v)*.0186],{cell:'crest',uv:(u,v)=>[.13+.74*u,.13+.74*v],hue:0xdde2e4,finish:2.8})})}
export function inkpot(g,x,z){g.turn(x,0,z,[[0,.03],[.004,.034],[.03,.034],[.042,.02],[.052,.019],[.056,.023],[.06,.022],[.056,.015],[.046,.014],[.045,0]],0x1a2a33,1.25,14,0,true)}
export function ledger(g){
 openBook(g,.5,.35,'order',0x4a2a1c,.03);inkpot(g,-.35,-.09);penholder(g,.3,.0065,.075,.5);coin(g,.31,.0005,-.06,.5);coin(g,.345,.0005,-.028,1.4);coin(g,.322,.0032,-.044,2.2,.1);
 g.wear('leather',4,()=>g.beam(-.36,.012,.09,.09,.024,.06,0x3a2418,.4,{b:.006}));for(let i=0;i<9;i++)g.ball(-.36+.02*sin(i*2.4),.026,.09+.014*cos(i*2.4),.005,0x9a6a48,.05,5,.002);
}
function barrel(g,x,z,a,full){
 g.at(x,0,z,a,()=>{
  g.grid(20,7,(u,v)=>{const t=u*TAU,q=.29*(1+.13*sin(PI*v));return [q*sin(t),.76*v,q*cos(t)]},{cell:'wood',uv:(u,v)=>[v*1.4,u*7],hue:(u,v)=>blend(0x5a3a24,0x7a5236,.5+.5*sin(floor(u*14.99)*2.3)),finish:.35});
  for(const y of [.05,.2,.56,.71])g.turn(0,y-.02,0,[[0,.292*(1+.13*sin(PI*(y-.02)/.76))+.006],[.04,.292*(1+.13*sin(PI*(y+.02)/.76))+.006]],0x5a5650,2.35,20);
  g.grid(20,1,(u,v)=>{const t=u*TAU,q=mix(.262,.29,v);return [q*sin(t),.76,q*cos(t)]},{cell:'wood',uv:(u,v)=>[u*6,v*.2],hue:0x6a4830,finish:.3});
  g.grid(20,1,(u,v)=>{const t=u*TAU;return [.262*sin(t),mix(.68,.76,v),.262*cos(t)]},{turned:true,cell:'wood',hue:0x3a2618,finish:.2});
  if(!full)g.grid(24,1,(u,v)=>{const t=u*TAU;return [.262*v*sin(t),.735,.262*v*cos(t)]},{turned:true,cell:'brand',uv:(u,v)=>[.5+.5*v*sin(u*TAU),.5-.5*v*cos(u*TAU)],hue:0xb88a5c,finish:.3});
  else{const r=rnd(7);g.turn(0,.66,0,[[0,.26],[0,0]],0x14100e,.1,16);for(let i=0;i<11;i++)g.wear('tin',3,()=>g.rotate((r()-.5)*.26,.7+i*.007,(r()-.5)*.26,(r()-.5)*.5,r()*3,(r()-.5)*.5,()=>g.beam(0,0,0,.2,.035,.06,0xb8c0c4,2.72,{b:.008,edge:1.2})))}
 });
}
// Front towards +z. One lid leans in front, so that the brand can be seen.
export function tins(g){
 barrel(g,-.34,-.1,.3);barrel(g,.33,-.04,-.5,true);barrel(g,-.98,.05,1.2);g.at(-.02,.77,-.12,0,()=>{});
 g.rotate(.18,.3,.44,-.24,.12,0,()=>g.rotate(0,0,0,PI/2,0,0,()=>{g.turn(0,-.018,0,[[0,.262],[.036,.262]],0x5a3a24,.3,24);g.grid(24,1,(u,v)=>{const t=u*TAU;return [.262*v*sin(t),.0186,.262*v*cos(t)]},{turned:true,cell:'brand',uv:(u,v)=>[.5+.5*v*sin(u*TAU),.5-.5*v*cos(u*TAU)],hue:0xc89a6a,finish:.3})}));
 const r=rnd(8);for(let i=0;i<4;i++)g.wear('tin',3,()=>g.rotate(.75+r()*.25,.02+(i>2?.036:0),.3+i%3*.09,0,r()*.7,0,()=>g.beam(0,0,0,.2,.035,.06,0xb8c0c4,2.72,{b:.008,edge:1.2})));
}
// --- House Vey ----------------------------------------------------------------------------
const page=(g,cell,x,y,z,a,W,H,curl=.02,hue=0xfff4da)=>g.rotate(x,y,z,0,a,0,()=>g.grid(7,8,(u,v)=>[(u-.5)*W,.0012+curl*ease(.65,1,u)*ease(.4,0,v)+.0014*sin(u*6+v*4),(.5-v)*H],{cell,hue,finish:.02}));
export function diary(g){
 openBook(g,.34,.25,'diary',0x4a2448,.024);page(g,'child',.265,.0005,.01,-.22,.115,.158,.014);penholder(g,-.235,.0065,.06,1.3);inkpot(g,-.25,-.1);
 // A lock of hair in a ribbon, kept between the pages until now.
 for(let i=0;i<7;i++)g.tube([[.1,.004+i*.0004,-.155+i*.0022],[.14,.008,-.17+i*.002],[.19,.006,-.15+i*.003],[.225,.004,-.165+i*.004]],.0016,{steps:8,sides:4,cell:'wool',hue:tint(0x6a4a30,.8+i*.06),finish:.6});g.tube([[.13,.0,-.175],[.135,.013,-.165],[.14,.0,-.15]],.003,{steps:7,sides:4,cell:'cloth',hue:0x8a2a4a,finish:.5});
}
export function choirList(g){
 page(g,'score',-.13,.0,-.01,.16,.23,.3,0);page(g,'score',.15,.0015,-.02,-.2,.23,.3,0);page(g,'score',-.03,.003,-.035,.05,.23,.3,0);page(g,'list',.02,.0065,.02,-.07,.2,.27,.022);
 g.turn(-.31,0,-.05,[[0,.045],[.006,.046],[.012,.018],[.05,.012],[.06,.028],[.066,.028],[.07,.016]],brass,2.7,14,0,true);g.turn(-.31,.066,-.05,[[0,.013],[.05,.0125],[.052,.004],[.05,0]],0xe0d2b0,.4,10,0,true);
}
export function toys(g){
 // The doll sits against the wall. Somebody has wiped her face away.
 const skin=0xe4cdb4;g.at(-.3,0,-.02,.18,()=>{
  g.turn(0,0,0,[[0,.085],[.02,.09],[.09,.062],[.15,.036],[.175,.03]],0x7a96a0,.12,14,0,true);g.wear('cloth',4,()=>g.grid(20,4,(u,v)=>{const t=u*TAU,q=mix(.098,.045,v)+.007*sin(t*8)*(1-v);return [q*sin(t),.005+.12*v,q*cos(t)+.01*(1-v)]},{cell:'cloth',uv:(u,v)=>[u*3,v],hue:0x9ab4bc,finish:.1}));
  for(const s of [-1,1]){g.tube([[s*.03,.028,.06],[s*.036,.022,.12],[s*.04,.02,.16]],.0155,{steps:6,sides:7,cell:'linen',hue:skin,finish:.2});g.ball(s*.041,.024,.172,.02,0x2a1c1c,.8,8,.017,.026);g.tube([[s*.033,.155,.0],[s*.07,.12,.02],[s*.075,.075,.045]],.0125,{steps:7,sides:7,cell:'cloth',hue:0x9ab4bc,finish:.12});g.ball(s*.075,.066,.05,.0135,skin,.2,7)}
  g.ring(0,.168,0,.034,.008,0xf0e8d8,.1,14);g.ball(0,.222,.004,.052,skin,.28,14,.056,.05);
  for(let i=0;i<26;i++){const a=-2.3+i*4.6/25,b=PI+a;g.tube([[.02*sin(b),.276,.012+.02*cos(b)],[.054*sin(b),.246,-.002+.054*cos(b)],[.062*sin(b),.2,-.004+.058*cos(b)],[.058*sin(b)+.006*sin(i*3),.145,.05*cos(b)]],.0085,{steps:6,sides:4,cell:'wool',hue:tint(0x4a2e1e,.8+.4*(i%3)/2),finish:.35})}
  g.tube([[-.03,.28,.02],[-.05,.305,.02],[-.012,.285,.024],[.025,.308,.02],[.01,.28,.022]],.006,{steps:12,sides:5,cell:'cloth',hue:0x9a3048,finish:.4});
 });
 // Humming top, wooden blocks, and where the music box used to stand: nothing.
 g.rotate(.36,.052,.03,.0,0,.42,()=>{g.turn(0,-.055,0,[[0,.002],[.018,.006],[.03,.035],[.048,.058],[.058,.06]],0xa03038,1.1,18,0,true);g.turn(0,-.055,0,[[.058,.061],[.066,.061]],gold,2.7,18);g.turn(0,-.055,0,[[.066,.06],[.082,.05],[.098,.02],[.102,.006],[.15,.005],[.152,.011],[.164,.011],[.166,0]],0x2a6a80,1.1,18,0,true)});
 for(const [x,y,z,a,h] of [[.53,.022,-.03,.3,0xb0563a],[.585,.022,.02,-.4,0x3a6a72],[.555,.066,-.008,.1,0xc09a4a]])g.wear('wood',4,()=>g.rotate(x,y,z,0,a,0,()=>g.beam(0,0,0,.043,.043,.043,h,.5,{b:.004,edge:1.4})));
 const r=rnd(4);for(let i=0;i<60;i++){const x=(r()-.5)*1.4,z=(r()-.5)*.26;if(hypot(x-.05,z-.01)<.12)continue;g.ball(x,.001,z,.005+r()*.014,0x8a8e92,0,5,.0014)}
}
// --- The lane -------------------------------------------------------------------------------
// Tub on a trestle, board, soap, a basket of white things.
export function washing(g){
 const r=rnd(33);
 g.wear('wood',2,()=>{for(const s of [-1,1]){g.beam(s*.3,.43,0,.07,.05,.62,walnut,.3,{b:.006,edge:1.5});for(const z of [-.24,.24])g.rotate(s*.3,.21,z,z*-.35,0,0,()=>g.beam(0,0,0,.05,.44,.05,walnut,.3,{b:.005,edge:1.5}))}});
 g.grid(22,3,(u,v)=>{const t=u*TAU,q=mix(.36,.43,v);return [q*sin(t),.455+.33*v,q*cos(t)]},{cell:'wood',uv:(u,v)=>[v,u*8],hue:(u,v)=>blend(0x6a4a30,0x8a6444,.5+.5*sin(floor(u*15.99)*2.3)),finish:.6});for(const y of [.5,.7])g.turn(0,y,0,[[0,.375+(y-.455)*.2],[.03,.38+(y-.455)*.2]],0x6a6c6c,2.5,22);
 g.grid(22,1,(u,v)=>{const t=u*TAU;return [mix(.4,.43,v)*sin(t),.785,mix(.4,.43,v)*cos(t)]},{cell:'wood',hue:0x7a563a,finish:.4});g.grid(22,1,(u,v)=>{const t=u*TAU;return [mix(.385,.4,v)*sin(t),mix(.66,.785,v),mix(.385,.4,v)*cos(t)]},{turned:true,cell:'wood',hue:0x4a3424,finish:.6});
 g.turn(0,.7,0,[[0,.39],[0,0]],0x6a8088,1.3,22);for(let i=0;i<46;i++){const a=r()*TAU,d=sqrt(r())*.36;g.ball(d*cos(a),.7,d*sin(a),.018+r()*.045,0xe8eeec,.75,6,.02)}
 g.grid(10,8,(u,v)=>{const a=u*PI*1.2-.4,x=.12*cos(a)*(1+.2*v);return [x-.08,.7+.09*sin(v*PI)*(.6+.4*sin(u*9)),.1+(v-.5)*.34]},{cell:'linen',hue:0xe6e6de,finish:.5});
 // Washboard leaning in the tub.
 g.rotate(.18,.86,-.12,.42,-.25,0,()=>{g.wear('wood',3,()=>{for(const s of [-1,1])g.beam(s*.14,0,0,.03,.56,.022,0x9a7450,.4,{b:.004});g.beam(0,.23,0,.27,.09,.018,0x9a7450,.4,{b:.004})});g.grid(1,24,(u,v)=>[(u-.5)*.26,-.26+v*.43,.004+.006*sin(v*24*PI*.66)],{cell:'tin',uv:(u,v)=>[v*2,u],hue:0xa8b4b8,finish:2.7})});
 g.at(.85,0,.25,.4,()=>{g.grid(18,5,(u,v)=>{const t=u*TAU,q=mix(.2,.27,v)+.006*((floor(u*18+.01)+floor(v*5+.01))%2);return [q*1.25*sin(t),.26*v,q*cos(t)]},{cell:'wood',uv:(u,v)=>[u*7,v*3],hue:(u,v)=>(floor(u*18+.01)+floor(v*5+.01))%2?0x9a7648:0x6e5030,finish:.2});for(let i=0;i<4;i++)g.grid(9,7,(u,v)=>{const q=hypot(u-.5,v-.5)*2;return [(u-.5)*.42+.05*sin(i*2),.24+i*.035+.05*(1-q*q)+.018*sin(u*11+i+v*6),(v-.5)*.34+.04*cos(i*3)]},{turned:true,cell:'linen',hue:[0xe8e8e0,0xd4d8d4,0xf0eee4,0xdcdcd6][i],finish:.1})});
}
// The line, four metres along x, hanging 2.05 high at the poles. Sheets hang from y = 0 down.
export const lineSize=[4,2.1];
export function poles(g){const [W,H]=lineSize;g.wear('wood',1.5,()=>{for(const s of [-1,1]){g.beam(s*W/2,H/2,0,.07,H,.07,0x5a4230,.3,{b:.01,edge:1.5});g.beam(s*W/2,H-.06,0,.4,.05,.05,0x5a4230,.3,{b:.008,edge:1.5});g.rotate(s*(W/2+.16),.42,0,0,0,s*.38,()=>g.beam(0,0,0,.05,.9,.05,0x4e3a2a,.3,{b:.008}))}});g.tube(Array.from({length:9},(_,i)=>[(i/8-.5)*W,H-.05-.13*(1-(i/4-1)**2),0]),.006,{steps:20,sides:4,hue:0xb8a888,finish:.1})}
export function sheets(g){
 const [W]=lineSize,sag=x=>-.05-.13*(1-(2*x/W)**2);
 for(const [x,w,h,s] of [[-1.3,1.05,1.25,1],[-.08,1.15,1.4,2]])for(const k of [0,1])g.grid(16,9,(u,v)=>{const X=x+(u-.5)*w,d=1-v;return [X,sag(X)-h*d*(k?.9:1)-.02*sin(u*7+s)*d,(k?-.012:.012)*(1+d)+(.05*sin(u*11+s*2)+.03*sin(u*23+s))*d]},{turned:!!k,cell:'linen',uv:(u,v)=>[u*2,v*3],hue:(u,v)=>blend(0xf0f0ea,0xa8b4b8,.5+.5*sin(u*11+s*2+(k?PI:0))),finish:.1});
 // A choir robe, the last one nobody fetched.
 const X=1.22,y=sag(X);g.grid(22,10,(u,v)=>{const t=u*TAU,d=1-v,q=mix(.36,.22,v**1.5);return [X+(q+.02*sin(t*6)*d)*sin(t),y-.03-1.3*d,(.05+.06*d+.015*sin(t*6)*d)*cos(t)]},{cell:'linen',uv:(u,v)=>[u*4,v*3],hue:(u,v)=>blend(0xf2f0e8,0xa4b0b4,.4+.4*sin(u*TAU*6)),finish:.1});
 for(const s of [-1,1])g.tube([[X+s*.18,y-.07,0],[X+s*.34,y-.3,.02],[X+s*.37,y-.64,.03]],t=>.06+.035*t,{steps:8,sides:9,cell:'linen',hue:0xd8dcd8,finish:.1});
 g.wear('wood',4,()=>{for(const q of [-1.78,-1.3,-.84,-.62,-.08,.46,1.04,1.22,1.4])g.beam(q,sag(q)+.008,.0,.013,.07,.024,0xb89468,.2,{b:.002})});
}
// The easel with the wet picture, front towards +z, its middle at 1.28.
export function easel(g){
 g.wear('wood',2,()=>{for(const s of [-1,1])g.rotate(s*.24,.88,.03,-.1,0,s*.12,()=>g.beam(0,0,0,.035,1.78,.024,0x8a6440,.4,{b:.004,edge:1.4}));g.rotate(0,.84,-.24,.3,0,0,()=>g.beam(0,0,0,.035,1.72,.024,0x7a5636,.4,{b:.004,edge:1.4}));g.beam(0,.98,.075,.72,.03,.06,0x8a6440,.4,{b:.004,edge:1.4});g.beam(0,.52,.05,.6,.028,.02,0x7a5636,.4,{b:.003})});
 g.rotate(0,1.27,.06,-.1,0,0,()=>{g.wear('linen',2,()=>g.beam(0,0,-.006,.79,.55,.024,0xcabfa4,.1,{b:.002}));g.grid(1,1,(u,v)=>[(u-.5)*.784,(v-.5)*.544,.0072],{cell:'picture',hue:0xffffff,finish:.62})});
 // Paint box on the ledge, brushes and a rag.
 for(let i=0;i<5;i++)g.rotate(-.24+i*.035,1.0,.098,0,.2,PI/2-.1,()=>{g.turn(0,-.08,0,[[0,.003],[.13,.0045]],[0x7a3a24,0x2a2a30][i%2],.5,5);g.turn(0,-.08,0,[[.13,.005],[.15,.006],[.17,.001]],[0xdfe6e0,0x4a6a76,0xd8a24a][i%3],.6,5)});
 g.at(.46,0,.1,.3,()=>{g.wear('wood',3,()=>{g.beam(0,.23,0,.36,.03,.3,0x6a4a30,.4,{b:.004});for(const x of [-.14,.14])for(const z of [-.11,.11])g.beam(x,.11,z,.03,.22,.03,0x5a3e28,.3,{b:.003});g.beam(0,.262,0,.3,.035,.2,0x8a6440,.4,{b:.004})});for(let i=0;i<8;i++)g.ball(-.11+(i%4)*.072,.284,-.045+floor(i/4)*.085,.022,[0xdfe6e0,0x4a6a76,0x1d3040,0xd8a24a,0x8aa6a6,0x5a5148,0x243640,0xa03a2a][i],.8,7,.008)});
}
// The little music box in the lap of Lilian's echo, lid up, front towards +z.
export function lapBox(g){
 g.beam(0,.034,0,.14,.068,.1,0xffffff,.3,{b:.006});g.beam(0,.071,.0,.146,.008,.106,0xffffff,.3,{b:.002});g.rotate(0,.075,-.05,-1.15,0,0,()=>g.beam(0,.0,.05,.146,.016,.106,0xffffff,.3,{b:.005}));
 g.rotate(.074,.035,.0,0,0,-PI/2,()=>g.turn(0,0,0,[[0,.004],[.02,.004]],0xffffff,.3,6));g.rod([.094,.035,0],[.094,.06,.012],.003,0xffffff,.3,5);g.ball(.1,.062,.013,.006,0xffffff,.3,6);
 g.turn(0,.075,.004,[[0,.03],[.004,.03],[.005,.004],[.02,.004],[.024,.016],[.04,.006],[.05,.007],[.056,0]],0xffffff,.3,10);
}
// A sweep's things: a bucket with two brushes standing in it, rods and a sack of soot.
export function sweepKit(g){
 const r=rnd(61),soot=0x17161a,cane=0x9a7648;
 g.turn(0,0,0,[[0,0],[0,.125],[.02,.13],[.26,.165],[.27,.172],[.28,.166],[.26,.155],[.2,.148],[.2,0]],0x5a5e62,2.35,16,0,true);g.tube(Array.from({length:9},(_,i)=>{const a=i*PI/8;return [.168*cos(a),.255-.14*sin(a)*.4,.03+.168*sin(a)]}),.005,{steps:12,sides:5,cell:'tin',hue:0x6a6e72,finish:2.5});
 const star=(x,y,z,R,n)=>{for(let i=0;i<n;i++){const a=i*TAU/n+r()*.1,k=R*(.88+r()*.16),up=(r()-.5)*.09;g.tube([[x,y,z],[x+k*.5*cos(a),y+up*.4+.012,z+k*.5*sin(a)],[x+k*cos(a),y+up-.012,z+k*sin(a)]],.0034,{steps:3,sides:3,cell:'wool',hue:tint(0x2a2622,.7+r()*.7),finish:.15})}g.turn(x,y-.03,z,[[0,.012],[.01,.022],[.05,.022],[.06,.012],[.075,0]],0x6a4a30,.4,9)};
 g.rotate(-.03,.05,-.03,-.1,0,.13,()=>{g.turn(0,0,0,[[0,.0105],[1.42,.0095]],cane,.45,7);star(0,1.42,0,.2,34)});g.rotate(.05,.05,.02,.07,0,-.2,()=>{g.turn(0,0,0,[[0,.0105],[1.02,.0095]],tint(cane,.8),.45,7);star(0,1.02,0,.15,28)});
 for(let i=0;i<4;i++)g.rotate(.34+i*.03,.014+(i===3?.022:0),.05,PI/2,.35+i*.03,0,()=>g.turn(0,-.5,0,[[0,.011],[.96,.011],[.96,.015],[1.0,.015]],i%2?cane:tint(cane,.75),.45,6));
 g.at(-.38,0,.08,.4,()=>{g.grid(16,9,(u,v)=>{const a=u*TAU,q=(v<.8?mix(.17,.13,v)*(1+.1*sin(v*4)):mix(.05,.09,(v-.8)*5))*(1+.06*sin(a*5+v*7));return [q*sin(a),.4*v,q*.8*cos(a)]},{cell:'cloth',uv:(u,v)=>[u*3,v*2],hue:(u,v)=>blend(0x3a342e,soot,cloud(u*7,v*6)),finish:.08});g.ring(0,.325,0,.055,.008,0x9a8458,.1,10)});
 for(let i=0;i<30;i++){const a=r()*TAU,d=.15+r()*.4;g.ball(d*cos(a),.002,d*sin(a)*.7,.006+r()*.016,soot,.05,5,.004)}
}
// --- Only for the notebook --------------------------------------------------------------------
export function slag(g){
 const r=rnd(71);g.grid(30,16,(u,v)=>{const a=u*TAU,b=(v-.5)*PI,n=1+.42*(cloud(sin(a)*2.3+7,v*6+cos(a)*2.3+4)-.5)+.3*(crumb(sin(a)*3+5,v*7+cos(a)*3)-.5);return [.075*n*cos(b)*sin(a),.045+.05*n*sin(b),.058*n*cos(b)*cos(a)]},{cell:'clay',uv:(u,v)=>[u*3,v*2],hue:(u,v)=>blend(blend(0xa8743a,0x4a9a80,ease(.4,.62,cloud(sin(u*TAU)*2.6+6,v*7+cos(u*TAU)*2.6+5))),0x241c1a,ease(.62,.8,crumb(u*14,v*9))),finish:(u,v)=>cloud(sin(u*TAU)*2.6+6,v*7+cos(u*TAU)*2.6+5)>.52?.7:2.62});
 for(let i=0;i<13;i++){const a=r()*TAU,d=.08+r()*.07;g.ball(d*cos(a),.006,d*sin(a)*.8,.005+r()*.011,[0xb8823a,0x4a9a80,0x2a2220][i%3],i%3?.6:2.7,6)}
}
export function foldedRobes(g){
 const r=rnd(77);for(let i=0;i<7;i++)g.rotate((r()-.5)*.018,.004+i*.03,(r()-.5)*.018,0,(r()-.5)*.09,0,()=>{const W=.34,D=.26,h=.029,tone=[0xf0eee4,0xe2e2da,0xeceade][i%3];g.grid(12,8,(u,v)=>[(u-.5)*W,h+.004*sin(u*7+i)*sin(v*5+i)-.012*ease(.4,.5,max(abs(u-.5),abs(v-.5))),(.5-v)*D],{cell:'linen',uv:(u,v)=>[u*2,v*3],hue:tone,finish:.1});
  for(let k=0;k<3;k++)g.tube([[-W/2+.004,h*(.2+k*.3),D/2-.012],[0,h*(.2+k*.3)+.002*sin(i+k),D/2-.004],[W/2-.006,h*(.2+k*.3),D/2-.012]],h*.19,{steps:8,sides:6,cell:'linen',hue:tint(tone,.86+k*.06),finish:.1});for(const s of [-1,1])g.grid(6,2,(u,v)=>[s*(W/2-.003),h*v,(s>0?.5-u:u-.5)*D*.96],{cell:'linen',hue:tint(tone,.9),finish:.1})});
 for(const [q,c] of [[[[-.176,.0,.02],[-.174,.2,.02],[-.1,.224,.02],[0,.227,.02],[.1,.224,.02],[.174,.2,.02],[.176,.0,.02]],0],[[[.03,.0,.142],[.03,.2,.136],[.03,.226,.06],[.03,.226,-.06],[.03,.2,-.136]],1]])g.tube(q,.0055,{steps:26,sides:5,cell:'cloth',hue:0x2a6a6c,finish:.5});for(const s of [-1,1])g.tube([[.03,.228,.02],[.03+s*.05,.246,.035],[.03+s*.07,.232,.02],[.03+s*.03,.23,.014],[.03,.228,.02]],.0055,{steps:14,sides:5,cell:'cloth',hue:0x2a6a6c,finish:.5});
}
export function tuningFork(g){
 g.grid(12,10,(u,v)=>[(u-.5)*.42,.003+.012*abs(sin(u*8+v*5))*ease(.2,.5,hypot(u-.5,v-.5)),(.5-v)*.3],{cell:'cloth',uv:(u,v)=>[u*2,v*3],hue:(u,v)=>blend(0x3a1420,0x6a2838,abs(sin(u*8+v*5))),finish:.2});
 g.rotate(0,.018,0,0,.35,0,()=>{for(const s of [-1,1])g.wear('tin',4,()=>g.beam(.055,0,s*.0155,.15,.009,.0085,0xd4dade,2.92,{b:.0016,edge:1.1}));g.tube(Array.from({length:9},(_,i)=>{const a=-PI/2-i*PI/8;return [-.02+.0155*cos(a),0,.0155*sin(a)]}),.0052,{steps:12,sides:6,cell:'tin',hue:0xd4dade,finish:2.9});g.rotate(-.035,0,0,0,0,PI/2,()=>g.turn(0,0,0,[[0,.0062],[.012,.0042],[.07,.0042],[.074,.0075],[.082,.0078],[.087,.004],[.088,0]],0xd4dade,2.9,10,0,true));g.rotate(.115,.0,.0155,0,0,0,()=>g.beam(0,.003,0,.004,.007,.0092,0x3a4044,2.4,{b:.0005}))});
 for(let i=0;i<20;i++)g.ball(.075+.016*sin(i*2.4)*(i%5)/3,.012,-.075+.02*cos(i*2.4)*(i%4)/3,.0016,0xe4eaec,2.9,4);
}
