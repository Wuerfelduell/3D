import {PI,TAU,rnd} from './carve.js';
import {reliefSkin,write} from './clue-craft2.js';
import {rag} from './clue-craft3.js';
import {say,soft} from './clue-craft4.js';
import {Plate,painter,stuffs} from './clue-craft6.js';
import {painted} from './tongue.js';
import {ease} from './clue-models3.js';
// The things of the three bounties: posters with their woodcuts, the quack's table
// and bottles, crates that fly from a barge, the line of a rowing boat.
// Metres, y up. What hangs on a wall has the wall at z = 0.
const {sin,cos,min,floor}=Math,SHEET=768;
const brass=0xc08a3a,gold=0xe8b95c,ink='#1d1712',red='#8a2018';
const cells={poster0:[0,0,256,376],poster1:[256,0,256,376],poster2:[512,0,256,376],band:[0,376,330,64],sign:[330,376,330,120],label:[660,376,108,120],wood:[0,496,440,90],crate:[440,496,328,130],
 leather:[0,586,150,90],linen:[150,586,150,90],brass:[300,586,140,90],tin:[0,676,200,90],grey:[200,676,200,90],felt:[440,626,200,140],plain:[700,700,48,48]};
const fill=(c,hue,...d)=>{c.fillStyle=hue;c.beginPath();for(const p of d){if(p.length===2&&p===d[0])c.moveTo(...p);else if(p.length===2)c.lineTo(...p);else if(p.length===4)c.quadraticCurveTo(...p);else c.bezierCurveTo(...p)}c.closePath();c.fill()};
const line=(c,hue,w,...d)=>{c.strokeStyle=hue;c.lineWidth=w;c.lineCap='round';c.beginPath();d.forEach((p,i)=>i?p.length===2?c.lineTo(...p):p.length===4?c.quadraticCurveTo(...p):c.bezierCurveTo(...p):c.moveTo(...p));c.stroke()};
// Cuts of the graver: short strokes that follow the form, light on dark or dark on light.
const hatch=(c,hue,w,n,fn)=>{for(let i=0;i<n;i++){const [a,b,m]=fn(i/(n-1),i);line(c,hue,w,a,m?[...m,...b]:b)}};
const paper='#d8c294';
// Woodcuts in a frame of 200 by 168, the middle of the face at (100, 78).
const faces=[
 // Moe Harker: what is left between the cap and the scarf.
 c=>{
  fill(c,ink,[8,168],[14,132,52,116],[78,112],[122,112],[150,116],[188,134,194,168]);
  fill(c,paper,[70,66],[69,96,78,112],[122,112],[131,96,130,66],[128,50,72,50]);
  for(const s of [-1,1]){const x=100+s*16;fill(c,ink,[x-11,72],[x,64,x+11,72],[x,80,x-11,72]);fill(c,paper,[x-5,73],[x+1,69,x+6,73],[x,77,x-5,73]);c.fillStyle=ink;c.beginPath();c.arc(x+1,73,2.6,0,TAU);c.fill();line(c,ink,4.2,[x-s*8,65],[x+s*2,58,x+s*13,63])}
  line(c,ink,2.4,[99,70],[94,84,103,87]);hatch(c,ink,1.3,7,u=>[[73+u*3,70+u*20],[82+u*2,74+u*19]]);hatch(c,ink,1.3,7,u=>[[127-u*3,70+u*20],[119-u*2,74+u*19]]);
  // The scarf, sooty, wound twice.
  fill(c,ink,[64,86],[84,98,100,92],[118,98,136,86],[142,116,126,134],[100,146,74,134],[60,112,64,86]);hatch(c,paper,1.5,6,u=>[[69+u*5,96+u*28],[131-u*5,96+u*28],[100,112+u*26]]);line(c,paper,2,[126,130],[140,146,136,164]);
  fill(c,ink,[58,62],[56,34,82,20],[104,14,140,30],[148,44,143,62],[120,52,96,54],[72,56,58,62]);fill(c,ink,[54,64],[74,52,104,52],[90,66,72,68],[60,69,54,64]);hatch(c,paper,1.4,8,u=>[[66+u*62,44-14*sin(u*PI)],[70+u*64,54-6*sin(u*PI)]]);c.fillStyle=paper;c.beginPath();c.arc(101,20,2.6,0,TAU);c.fill();
  for(const [x,l] of [[62,9],[68,12],[134,12],[139,8]])line(c,ink,3.4,[x,62],[x-3+l*.2,62+l]);
  // His pole, with the hook, and the stolen light beside him.
  line(c,ink,4.4,[34,166],[30,36]);line(c,ink,4.4,[30,38],[28,18,14,20],[6,24,10,34]);line(c,paper,1.2,[33,160],[29.6,44]);
  c.fillStyle=ink;c.beginPath();c.arc(168,74,13,0,TAU);c.fill();c.fillStyle='#f2dfae';c.beginPath();c.arc(168,74,9,0,TAU);c.fill();for(let i=0;i<14;i++){const a=i/14*TAU;line(c,ink,1.5,[168+17*cos(a),74+17*sin(a)],[168+(23+5*(i%2))*cos(a),74+(23+5*(i%2))*sin(a)])}
 },
 // Dr. Quincy Vale: all his teeth, and the hat that has been sat on.
 c=>{
  fill(c,ink,[14,168],[22,136,58,122],[84,114],[116,114],[146,124],[178,138,188,168]);fill(c,paper,[86,116],[100,150],[114,116]);fill(c,red,[90,122],[100,128],[110,122],[110,134],[100,129],[90,134]);
  fill(c,paper,[70,60],[70,92,86,112],[100,124,114,112],[130,92,130,60],[122,48,78,48]);
  for(const s of [-1,1]){const x=100+s*15;fill(c,ink,[x-10,70],[x,60,x+10,69],[x,77,x-10,70]);fill(c,paper,[x-6,70],[x,65,x+6,70],[x,74,x-6,70]);c.fillStyle=ink;c.beginPath();c.arc(x+1.5,70,2.4,0,TAU);c.fill();line(c,ink,3.4,[x-s*7,60-s*2],[x+s*2,51-s,x+s*13,56]);hatch(c,ink,1,4,u=>[[x-6+u*14,80],[x-5+u*13,83+2*sin(u*3)]])}
  line(c,ink,2.4,[100,64],[92,86,104,89]);
  // The grin.
  fill(c,ink,[78,90],[100,102,122,90],[118,110,100,111],[82,110,78,90]);fill(c,'#f4ead0',[82,94],[100,103,118,94],[114,106,100,107],[86,106,82,94]);for(let i=0;i<7;i++)line(c,ink,1.2,[87+i*4.4,96+2.6*sin((i+1)/8*PI)],[88+i*4,105.5]);line(c,ink,1.6,[74,84],[74,92,79,96]);line(c,ink,1.6,[126,84],[126,92,121,96]);
  line(c,ink,2.6,[92,90],[84,86,76,89]);line(c,ink,2.6,[108,90],[116,86,124,89]);
  c.save();c.translate(100,48);c.rotate(-.16);fill(c,ink,[-46,8],[0,-8,46,8],[0,16,-46,8]);fill(c,ink,[-27,4],[-31,-46],[0,-53,31,-44],[25,4]);fill(c,red,[-27.5,-4],[0,-10,26,-4],[25.4,4],[0,-2,-27,4]);hatch(c,paper,1.4,6,u=>[[-22+u*10,-38+u*3],[-20+u*9,-10]]);line(c,paper,1.6,[8,-46],[2,-34,12,-28]);c.restore();
  for(const s of [-1,1])for(let i=0;i<4;i++)line(c,ink,3,[100+s*(30-i*.5),58+i*4],[100+s*(37+i),66+i*5]);
  // Bottles in the lining.
  for(const [x,y,a] of [[44,142,.2],[62,148,.1],[140,148,-.1],[158,142,-.2],[36,158,.3],[166,158,-.3]]){c.save();c.translate(x,y);c.rotate(a);fill(c,paper,[-5,8],[-5,-4],[-2,-7],[-2,-12],[2,-12],[2,-7],[5,-4],[5,8]);c.fillStyle='#4c6a34';c.fillRect(-3.6,-1,7.2,7.6);c.restore()}
 },
 // Mag Ashdown: the cap, the scar, and no hurry at all.
 c=>{
  const curls=(list)=>{for(const [x,y,q] of list){c.fillStyle=ink;c.beginPath();c.arc(x,y,q,0,TAU);c.fill();line(c,paper,1.1,[x-q*.5,y-q*.2],[x,y-q*.8,x+q*.55,y])}};
  curls([[66,72,10],[60,86,11],[58,101,10],[66,113,9],[136,72,9],[142,86,11],[148,100,12],[143,115,11],[152,122,8],[135,106,9]]);
  fill(c,ink,[6,168],[12,140,40,126],[82,112],[118,112],[160,126],[188,140,194,168]);line(c,paper,1.8,[40,130],[62,146,66,168]);line(c,paper,1.8,[160,130],[138,146,134,168]);fill(c,red,[82,132],[100,150],[118,132],[126,168],[74,168]);fill(c,'#efe4c8',[80,114],[100,126,120,114],[118,132],[100,148],[82,132]);line(c,ink,1.6,[90,122],[100,134],[96,146]);line(c,ink,1.6,[111,122],[102,136]);for(const y of [154,163]){c.fillStyle=gold2;c.beginPath();c.arc(100,y,2.6,0,TAU);c.fill()}
  fill(c,paper,[72,62],[70,92,84,108],[100,122,116,108],[130,92,128,62],[120,50,80,50]);
  for(const s of [-1,1]){const x=100+s*15.5;line(c,ink,3.2,[x-10,73],[x,65,x+10,72]);fill(c,ink,[x-8,73],[x,67,x+8,73],[x,78,x-8,73]);c.fillStyle=paper;c.fillRect(x-4,72,2.4,2.4);line(c,ink,3.6,[x-s*8,65],[x+s,58,x+s*12,63])}
  // The scar runs through the brow and stops above the cheek.
  line(c,paper,4,[121,52],[117,66]);line(c,red,1.8,[122,52],[117,64,116,86]);
  line(c,ink,2.2,[99,72],[95,88,103,90]);line(c,ink,2.8,[89,101],[100,98,112,100]);line(c,ink,1.4,[94,105],[100,107,107,105]);hatch(c,ink,1.2,8,u=>[[74+u*8,80+u*22],[82+u*6,82+u*21]]);
  fill(c,ink,[56,54],[48,30,76,18],[104,8,144,24],[152,36,144,54],[100,42,56,54]);fill(c,ink,[60,60],[100,44,140,60],[100,54,60,60]);line(c,paper,2.2,[60,52],[100,40,140,52]);hatch(c,paper,1.3,8,u=>[[66+u*68,36-9*sin(u*PI)],[68+u*66,45-7*sin(u*PI)]]);c.fillStyle=gold2;c.beginPath();c.arc(100,33,7,0,TAU);c.fill();line(c,ink,1.6,[100,28],[100,38]);line(c,ink,1.6,[96,31],[104,31]);line(c,ink,1.6,[95,35],[100,39,105,35]);
 }
],gold2='#b98a3c';
const texts=[['MOE HARKER','„Funzel“','25'],['DR. QUINCY VALE','Kein Doktor','45'],['MAG ASHDOWN','Schmugglerkönigin','120']];
function poster(i){return (c,w,h)=>{
 const r=rnd(1700+i),[name,by,sum]=texts[i];rag(c,w,h,['#d9c493','#d3c08f','#dcc99c'][i],r,.8);c.strokeStyle=ink;c.lineWidth=3;c.strokeRect(12,12,w-24,h-24);c.lineWidth=1;c.strokeRect(17,17,w-34,h-34);
 say(c,'GESUCHT',w/2,42,'700 34px Cinzel,serif',ink);c.fillStyle=ink;c.fillRect(30,62,w-60,2);
 c.save();c.translate(28,70);c.beginPath();c.rect(0,0,200,168);c.clip();c.fillStyle='#c9b07c';c.fillRect(0,0,200,168);
 // The sky behind the head: rows of cuts, wider apart towards the light.
 for(let y=4;y<168;y+=5.4){const k=.5+.5*sin(y*.21+i*2);line(c,'rgba(40,30,20,.5)',1+.8*k,[0,y],[60,y-3+6*r(),140,y+3-6*r(),200,y])}
 faces[i](c);c.restore();c.strokeStyle=ink;c.lineWidth=2.4;c.strokeRect(28,70,200,168);
 say(c,name,w/2,260,'700 '+(name.length>12?20:24)+'px Cinzel,serif',ink);say(c,by,w/2,282,'600 14px Cinzel,serif',red);c.fillStyle=ink;c.fillRect(48,294,w-96,1.4);
 say(c,'BELOHNUNG',w/2-22,311,'600 12px Cinzel,serif',ink);say(c,sum+' s',w/2-22,336,'700 28px Cinzel,serif',ink);
 // The red seal of the police, pressed on in a hurry.
 const x=w-54,y=324+i*3;soft(c,x,y,26,24,'60,8,6',.4);c.fillStyle='#86211a';c.beginPath();for(let k=0;k<=24;k++){const a=k/24*TAU,q=21+2.4*sin(k*2.7+i);c.lineTo(x+q*cos(a),y+q*sin(a))}c.fill();c.strokeStyle='#52100c';c.lineWidth=2;c.beginPath();c.arc(x,y,14.5,0,TAU);c.stroke();say(c,'K',x,y+1,'700 19px Cinzel,serif','#d08a78');
 for(let k=0;k<4;k++)soft(c,r()*w,r()*h,20+r()*30,16+r()*24,'96,66,30',.13);
}}
function sheet(){
 return painted(SHEET,SHEET,c=>{
  const r=rnd(1711),cell=painter(c,cells);c.fillStyle='#fff';c.fillRect(0,0,SHEET,SHEET);stuffs(cell,r,['wood','leather','linen','brass','tin','grey','plain']);
  for(let i=0;i<3;i++)cell('poster'+i,poster(i));
  cell('band',(c,w,h)=>{rag(c,w,h,'#2c3646',r,.4);say(c,'GEFASST',w/2,h/2+2,'700 38px Cinzel,serif','#d8cba8')});
  cell('sign',(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#1f3a2a');g.addColorStop(1,'#142619');c.fillStyle=g;c.fillRect(0,0,w,h);c.strokeStyle=gold2;c.lineWidth=3;c.strokeRect(8,8,w-16,h-16);say(c,'DR. VALES',w/2,34,'700 19px Cinzel,serif',gold2);say(c,'MUT IN FLASCHEN',w/2,66,'700 25px Cinzel,serif','#efe0b4');say(c,'Ein Schluck, und du traust dich',w/2,94,'600 13px Cinzel,serif','#a8c090')});
  cell('label',(c,w,h)=>{rag(c,w,h,'#e2d6ae',r,.3);say(c,'MUT',w/2,h/2-6,'700 26px Cinzel,serif',ink);c.fillStyle=red;c.fillRect(16,h/2+14,w-32,2);write(c,'Vale',w/2-22,h/2+34,9,'#3a3140',1.4)});
  // Planks with the mark of a smuggler who does not mind being found out.
  cell('crate',(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#c0a070');g.addColorStop(1,'#96744a');c.fillStyle=g;c.fillRect(0,0,w,h);for(let i=0;i<260;i++){c.fillStyle='rgba('+(r()<.6?'50,30,14':'236,212,168')+','+r()*.18+')';c.fillRect(r()*w,r()*h,20+r()*70,1+r())}for(let i=1;i<4;i++){c.fillStyle='rgba(24,14,8,.8)';c.fillRect(0,i*h/4-1.5,w,3)}say(c,'A · 7',w/2,h/2+3,'700 52px Cinzel,serif','rgba(40,22,14,.75)')});
  cell('felt',(c,w,h)=>{c.fillStyle='#4a1f26';c.fillRect(0,0,w,h);for(let i=0;i<900;i++){c.fillStyle='rgba('+(r()<.5?'20,6,8':'150,80,86')+','+r()*.2+')';c.fillRect(r()*w,r()*h,1+r()*2,1+r()*2)}});
 });
}
let made;
// The builders count in parts of a sheet of 1024, this one is smaller.
const fields=Object.fromEntries(Object.entries(cells).map(([k,v])=>[k,v.map(n=>n*1024/SHEET)]));
export class Bill extends Plate{
 constructor(){super();this.cells=fields}
 get material(){if(!made){made=reliefSkin(sheet());made.envMapIntensity=.95}return made}
}
// --- The posters ----------------------------------------------------------------------
export const posterSize=[.5,.734];
export function poster3(g,i){
 const [W,H]=posterSize,r=rnd(1720+i);g.grid(8,10,(u,v)=>[(u-.5)*W,(v-.5)*H,.004+.012*ease(.35,0,v)*(i%2?u:1-u)+.002*sin(u*6+v*5+i)],{cell:'poster'+i,hue:0xffffff,finish:.05});
 for(const s of [-1,1])g.rotate(s*(W/2-.02),H/2-.02,.007,PI/2,0,0,()=>g.turn(0,0,0,[[0,.0022],[.005,.0035],[.007,.0085],[.011,.009],[.013,0]],r()<.5?0x9aa0a4:0xb88a3a,2.6,9));
}
// Pasted across it when he or she sits.
export const band=(g,i)=>g.rotate(0,-.02,.02,0,0,.5-.06*i,()=>g.grid(8,2,(u,v)=>[(u-.5)*.66,(v-.5)*.128,.002+.002*sin(u*8+i)],{cell:'band',hue:0xffffff,finish:.05}));
// --- Dr. Vale's table -------------------------------------------------------------------
const flask=(g,x,y,z,k,hue,turned=0,glow=1.25)=>g.rotate(x,y,z,0,turned,0,()=>{
 g.turn(0,0,0,[[0,.03*k],[.006*k,.036*k],[.09*k,.036*k],[.112*k,.014*k],[.14*k,.0125*k],[.142*k,.017*k],[.15*k,.016*k]],hue,glow,10,0,true);g.turn(0,.146*k,0,[[0,.0115*k],[.02*k,.013*k],[.022*k,0]],0x8a6844,.2,8);
 g.grid(4,1,(u,v)=>{const a=(u-.5)*1.7;return [.0367*k*sin(a),(.022+.05*v)*k,.0367*k*cos(a)]},{cell:'label',hue:0xffffff,finish:.1})});
const greens=[0x2f5c28,0x44702c,0x24503e,0x66802a,0x4c3868,0x7c4422];
export const stallTop=.78;
export function stall(g){
 const r=rnd(1730);g.wear('wood',1.4,()=>{g.beam(0,stallTop-.015,0,.96,.03,.56,0x5e3f28,.4,{b:.005,edge:1.5});for(const x of [-.4,.4]){g.rotate(x,.38,0,.36,0,0,()=>g.beam(0,0,0,.04,.86,.03,0x4a3020,.35,{b:.005,edge:1.5}));g.rotate(x,.38,0,-.36,0,0,()=>g.beam(0,0,0,.04,.86,.03,0x4a3020,.35,{b:.005,edge:1.5}))}g.beam(0,.38,0,.84,.03,.03,0x4a3020,.35,{b:.004,edge:1.5})});
 g.grid(14,8,(u,v)=>{const a=min(1,v*1.7),d=v>.59?(v-.59)*.62:0;return [(u-.5)*.985,stallTop+.004-d,-.25+a*.535+.012*sin(u*21)*min(1,d*9)]},{turned:true,cell:'felt',uv:(u,v)=>[u,v],hue:0xffffff,finish:.08});
 // The suitcase stands open, the lid holds the sign.
 g.wear('leather',3,()=>{g.beam(0,stallTop+.045,-.05,.7,.085,.34,0x4e2f1e,.45,{b:.01,edge:1.5});g.rotate(0,stallTop+.09,-.215,-.2,0,0,()=>g.beam(0,.235,0,.7,.48,.05,0x4e2f1e,.45,{b:.01,edge:1.5}))});g.rotate(0,stallTop+.09,-.215,-.2,0,0,()=>g.grid(1,1,(u,v)=>[(u-.5)*.64,.19+v*.27,.027],{cell:'sign',hue:0xffffff,finish:.2}));
 for(let j=0;j<3;j++)for(let i=0;i<8;i++){if(r()<.12)continue;const x=-.29+i*.083+.006*r(),z=-.17+j*.095;flask(g,x,stallTop+.085+.004*r(),z,.86+.24*r(),greens[floor(r()*greens.length)],(r()-.5)*.8)}
 for(const [x,z,k] of [[-.4,.16,1.25],[-.32,.2,1],[.41,.15,1.3]])flask(g,x,stallTop+.004,z,k,greens[floor(r()*3)],r());
 // A lamp with green glass, so that nobody sees the colour of what is inside.
 g.turn(.41,stallTop+.004,-.12,[[0,.05],[.01,.055],[.02,.03],[.05,.026],[.056,.04],[.06,.04]],brass,2.6,14,0,true);g.turn(.41,stallTop+.062,-.12,[[0,.03],[.04,.043],[.1,.04],[.15,.024]],0x9ad84a,4.6,14,0,true);g.turn(.41,stallTop+.21,-.12,[[0,.03],[.02,.034],[.04,.012],[.05,0]],brass,2.6,12);
 // The crate he brings his goods in, beside the table.
 g.at(.993,.225,-.052,.13,()=>box(g));
 // Coins of people who were braver yesterday.
 for(let i=0;i<9;i++)g.turn(.16+r()*.16,stallTop+.005,.12+r()*.1,[[0,0],[0,.0115],[.002,.0115],[.0024,0]],i%3?0xb4bcc2:gold,2.8,12);
}
// Whatever flies through the air turns about its own middle.
export const bottle=g=>g.at(0,-.12,0,0,()=>flask(g,0,0,0,1.6,0x7ad03a,0,4.2));
export const box=g=>{for(const [a,b] of [[0,0],[PI/2,0],[PI,0],[-PI/2,0]])g.rotate(0,0,0,0,a,b,()=>g.grid(1,1,(u,v)=>[(u-.5)*.52,(v-.5)*.46,.25],{cell:'crate',hue:0xe8dcc8,finish:.15}));g.wear('wood',2,()=>{for(const y of [-.23,.23])g.beam(0,y,0,.54,.03,.52,0x7a5a38,.2,{b:.004,edge:1.4});for(const s of [-1,1])for(const q of [-1,1])g.beam(s*.25,0,q*.245,.05,.48,.045,0x6a4a2c,.2,{b:.005,edge:1.5})})};
// The line of the rowing boat, from a pile of the pier down to its bow. A red rag
// on the knot, so that her people find it in the dark.
export function mooring(g,to){
 const round=k=>Array.from({length:17},(_,i)=>{const a=i/16*TAU;return [.176*cos(a),.372+.03*k+.006*sin(a*2+k),.176*sin(a)]});
 for(const k of [0,1,2])g.tube(round(k),.0135,{steps:26,sides:5,cell:'linen',hue:0x7c6a48,finish:.12});
 const knot=[.17,.4,-.075];for(let k=0;k<3;k++)g.tube(Array.from({length:9},(_,i)=>{const a=i/8*TAU;return [knot[0]+.012*k+.012*sin(a*2),knot[1]+.034*sin(a+k),knot[2]+.034*cos(a+k)]}),.0135,{steps:14,sides:5,cell:'linen',hue:0x7c6a48,finish:.12});
 const [x,y,z]=to,[a,b,c]=knot;g.tube(Array.from({length:12},(_,i)=>{const u=i/11;return [a+(x-a)*u,b+(y-b)*u-.2*sin(u*PI),c+(z-c)*u]}),.0135,{steps:28,sides:6,cell:'linen',hue:0x74634a,finish:.15});
 for(const s of [-1,1])g.grid(6,2,(u,v)=>[knot[0]+.03+.03*u+.01*sin(u*9),knot[1]-.02-.2*u,knot[2]+s*(.02+.07*u)+(v-.5)*.055*(1-.25*u)],{turned:s<0,cell:'felt',hue:0xff9a8a,finish:.1});
}
// A mark that a broken bottle leaves behind.
export const shards=g=>{const r=rnd(1741);for(let i=0;i<16;i++){const a=r()*TAU,d=.08+.5*r()**.7;g.rotate(d*cos(a),.004,d*sin(a),(r()-.5)*.3,r()*TAU,(r()-.5)*.3,()=>g.facet([[-.02,0,.01],[.022,0,.014],[.004,.004,-.024]],[0,1,0],0x6ab03a,1.9))}};
