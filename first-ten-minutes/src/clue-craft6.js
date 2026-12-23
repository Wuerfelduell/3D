import * as T from 'three';
import {TAU,rnd} from './carve.js';
import {painted} from './tongue.js';
import {reliefSkin,write} from './clue-craft2.js';
import {rag} from './clue-craft3.js';
import {say,soft} from './clue-craft4.js';
import {Find} from './clue-craft5.js';
// Surfaces for the clues of the sixth case: glass plates, the scraped mirror, the
// guest list, a fortune teller's card. And glass that you can look through.
const SHEET=1024;
const cells={
 ball:[0,0,480,320],mirror:[480,0,256,512],list:[736,0,288,380],wedding:[0,320,200,140],dog:[200,320,200,140],card:[736,380,150,250],label:[886,380,138,90],damask:[886,470,138,160],bath:[0,460,300,200],tiles:[300,460,180,200],
 gilt:[480,512,256,118],wood:[0,660,420,100],leaf:[0,762,420,40],linen:[0,804,420,220],grey:[420,660,300,150],tin:[720,660,304,150],leather:[420,812,300,130],brass:[720,812,304,130],wool:[420,944,300,80],plain:[960,960,32,32]
};
const times=(n,fn)=>{for(let i=0;i<n;i++)fn(i)};
// Plain materials that every sheet needs. cell(id, fn) draws into one field.
export function stuffs(cell,r,ids){
 const flat=(c,w,h,b)=>{c.fillStyle=b;c.fillRect(0,0,w,h)},blots=(c,n,w,h,a,b,dark,light,k=.2)=>times(n,i=>soft(c,r()*w,r()*h,a+r()*b,a*.7+r()*b*.7,i%3?dark:light,.05+r()*k));
 const specks=(c,n,w,h,dark,light,s=1.6)=>times(n,i=>{c.fillStyle='rgba('+(i%2?dark:light)+','+(.08+r()*.3)+')';c.fillRect(r()*w,r()*h,.6+r()*s,.6+r()*s)});
 const lines=(c,n,w,h,l0,l1,dark,light)=>times(n,i=>{const x=r()*w-20,y=r()*h,l=l0+r()*l1;c.strokeStyle='rgba('+(i%3?dark:light)+','+(.1+r()*.34)+')';c.lineWidth=.5+r()*1.4;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+l/2,y+r()*5-2.5,x+l,y);c.stroke()});
 const all={
  wood(c,w,h){flat(c,w,h,'#d6c4ae');lines(c,320,w,h,60,220,'66,32,12','255,240,214')},
  leaf(c,w,h){flat(c,w,h,'#d8c8a0');for(let y=0;y<h;y+=1.6){c.fillStyle=r()<.5?'rgba(90,60,26,'+(.12+r()*.4)+')':'rgba(255,248,224,.4)';c.fillRect(0,y,w,.9)}},
  linen(c,w,h){flat(c,w,h,'#f0eee6');times(w*h/9,i=>{const x=r()*w,y=r()*h;c.strokeStyle=i%2?'rgba(120,118,108,'+(.05+r()*.14)+')':'rgba(255,255,252,.35)';c.lineWidth=.8;c.beginPath();c.moveTo(x,y);i%4<2?c.lineTo(x+5,y):c.lineTo(x,y+5);c.stroke()});blots(c,12,w,h,14,50,'140,146,146','255,255,255',.14)},
  grey(c,w,h){flat(c,w,h,'#c8c8c4');blots(c,60,w,h,8,34,'70,72,72','250,250,246',.3);specks(c,2600,w,h,'44,46,46','255,255,252',2.2)},
  tin(c,w,h){flat(c,w,h,'#c6c8c6');blots(c,44,w,h,5,28,'84,70,54','246,250,252',.3);blots(c,14,w,h,4,16,'132,70,30','150,86,44',.5);lines(c,90,w,h,8,50,'60,58,54','255,255,255')},
  leather(c,w,h){flat(c,w,h,'#bdb6ad');blots(c,40,w,h,8,34,'40,30,24','255,248,236',.24);specks(c,1500,w,h,'50,40,34','255,250,240',1.4)},
  brass(c,w,h){flat(c,w,h,'#d8d4cb');blots(c,34,w,h,6,26,'74,66,40','255,250,232',.3);lines(c,110,w,h,3,14,'60,46,22','255,252,236')},
  gilt(c,w,h){flat(c,w,h,'#d6cdb4');blots(c,60,w,h,5,22,'84,50,24','255,246,206',.4);lines(c,60,w,h,6,30,'70,40,16','255,246,210');blots(c,12,w,h,2,7,'120,30,20','60,30,20',.6)},
  wool(c,w,h){flat(c,w,h,'#c2c2c2');times(w*h/6,i=>{const x=r()*w,y=r()*h,l=2+r()*4;c.strokeStyle='rgba('+(i%2?'30,28,34':'255,255,255')+','+(.07+r()*.2)+')';c.lineWidth=.7+r()*.8;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+l,y-l*.2,x+l*.8,y-l);c.stroke()})},
  plain(){}
 };
 for(const id of ids)cell(id,all[id]);
}
// Runs fn for every field of a sheet, clipped to it.
export const painter=(c,list)=>(id,fn)=>{const [x,y,w,h]=list[id];c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y);fn(c,w,h);c.restore()};
// Outlines of guests, one unit high, feet at (0, 0): merchant, lady, officer, lady with feathers.
export function guest(c,kind,ink,face=null){
 c.fillStyle=ink;c.strokeStyle=ink;const poly=q=>{c.beginPath();c.moveTo(q[0],-q[1]);for(let i=2;i<q.length;i+=2)c.lineTo(q[i],-q[i+1]);c.fill()},oval=(x,y,a,b)=>{c.beginPath();c.ellipse(x,-y,a,b,0,0,TAU);c.fill()};
 if(kind%2){
  c.beginPath();c.moveTo(-.2,0);c.quadraticCurveTo(-.17,-.32,-.055,-.52);c.lineTo(-.1,-.7);c.quadraticCurveTo(-.08,-.79,0,-.8);c.quadraticCurveTo(.08,-.79,.1,-.7);c.lineTo(.055,-.52);c.quadraticCurveTo(.17,-.32,.2,0);c.quadraticCurveTo(0,.03,-.2,0);c.fill();
  oval(-.1,.69,.042,.06);oval(.1,.69,.042,.06);c.lineCap='round';c.lineWidth=.035;c.beginPath();c.moveTo(-.115,-.68);c.quadraticCurveTo(-.16,-.55,-.07,-.47);c.moveTo(.115,-.68);c.quadraticCurveTo(.17,-.58,.1,-.46);c.stroke();
  poly([-.022,.78,.022,.78,.022,.86,-.022,.86]);oval(0,.885,.048,.06);oval(-.012,.945,.045,.036);if(kind===3)for(const a of [-.5,-.15,.2]){c.lineWidth=.022;c.beginPath();c.moveTo(0,-.95);c.quadraticCurveTo(a*.05,-1.02,a*.22,-1.05);c.stroke()}
 }else{
  poly([-.085,0,-.012,0,0,.44,.012,0,.085,0,.09,.5,-.09,.5]);poly([-.1,.36,-.02,.44,.02,.44,.1,.36,.09,.62,.125,.79,.04,.835,-.04,.835,-.125,.79,-.09,.62]);
  c.lineCap='round';c.lineWidth=.052;c.beginPath();c.moveTo(-.11,-.76);c.lineTo(-.135,-.58);c.lineTo(-.11,-.43);c.moveTo(.11,-.76);c.lineTo(.14,-.58);c.lineTo(kind?.09:.12,-.44);c.stroke();
  poly([-.024,.8,.024,.8,.024,.87,-.024,.87]);oval(0,.895,.047,.06);
  if(kind)poly([-.055,.92,.066,.92,.06,.965,.05,1,-.05,1,-.055,.96]);else{poly([-.05,.925,.05,.925,.054,1.05,-.054,1.05]);oval(0,.93,.084,.013)}
 }
 if(face){c.fillStyle=face;oval(0,.885,.032,.044)}
}
export function ballPlate(c,w,h){
 const r=rnd(613),g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#46606c');g.addColorStop(.5,'#8ea6a8');g.addColorStop(.62,'#6f898e');g.addColorStop(1,'#b2c2bc');c.fillStyle=g;c.fillRect(0,0,w,h);
 // Windows of the hall, rose above, bars below.
 for(let i=0;i<5;i++){const x=w*(.02+i*.2),q=w*.155,y=h*.2;c.fillStyle='#223640';c.fillRect(x-w*.012,0,w*.012,h*.6);c.beginPath();c.moveTo(x+w*.012,h*.56);c.lineTo(x+w*.012,y);c.arc(x+w*.012+q/2,y,q/2,Math.PI,TAU);c.lineTo(x+w*.012+q,h*.56);c.closePath();c.fillStyle='#dfe6d8';c.fill();c.save();c.clip();c.strokeStyle='#38505a';c.lineWidth=1.6;for(let k=1;k<6;k++){c.beginPath();c.moveTo(x+w*.012+q*k/6,h*.24);c.lineTo(x+w*.012+q*k/6,h*.6);c.stroke()}for(let k=0;k<4;k++){c.beginPath();c.moveTo(x,h*(.25+k*.09));c.lineTo(x+q*1.2,h*(.25+k*.09));c.stroke()}c.lineWidth=2.4;c.beginPath();c.arc(x+w*.012+q/2,h*.15,q*.22,0,TAU);c.stroke();times(8,k=>{c.lineWidth=1;c.beginPath();c.moveTo(x+w*.012+q/2,h*.15);c.lineTo(x+w*.012+q/2+q*.22*Math.cos(k*TAU/8),h*.15+q*.22*Math.sin(k*TAU/8));c.stroke()});c.restore()}
 c.fillStyle='#2a3e48';c.fillRect(0,h*.55,w,h*.022);c.strokeStyle='rgba(40,64,72,.5)';c.lineWidth=1.2;for(let i=-9;i<20;i++){c.beginPath();c.moveTo(w*(.5+(i-5)*.055),h*.58);c.lineTo(w*(.5+(i-5)*.2),h);c.stroke()}for(const y of [.64,.72,.83])c.strokeRect(-2,h*y,w+4,0);
 // The chandelier, burnt almost black by its own light.
 const X=w/2;c.strokeStyle=c.fillStyle='#142028';c.lineWidth=3;c.beginPath();c.moveTo(X,0);c.lineTo(X,h*.2);c.stroke();c.lineWidth=2.4;for(const [q,y] of [[.13,.17],[.085,.12]]){c.beginPath();c.ellipse(X,h*y,w*q,h*.026,0,0,TAU);c.stroke();times(9,i=>{const a=i*TAU/9,x=X+w*q*Math.cos(a),z=h*y+h*.026*Math.sin(a);c.fillStyle='#142028';c.fillRect(x-1.2,z-h*.05,2.4,h*.05);c.fillStyle='#fffbe4';c.beginPath();c.ellipse(x,z-h*.06,2.2,4.6,0,0,TAU);c.fill()})}
 const put=(x,y,s,k,ink,face)=>{c.save();c.translate(x*w,y*h);c.scale(s*h,s*h);guest(c,k,ink,face);c.restore()};
 // The thirteenth, far behind: blurred, and put together from the others.
 for(let i=0;i<7;i++){c.globalAlpha=.2;put(.5+(i-3)*.0036,.735,.445,0,'#22303a')}c.globalAlpha=1;
 c.save();c.beginPath();c.rect(w*.475,h*.4,w*.08,h*.09);c.clip();put(.504,.738,.45,2,'#5c727a');c.restore();c.save();c.beginPath();c.rect(w*.44,h*.45,w*.06,h*.12);c.clip();put(.497,.735,.47,1,'#39363f');c.restore();
 soft(c,X,h*.338,9,12,'255,252,236',1);soft(c,X,h*.338,9,12,'255,252,236',1);c.fillStyle='#e8a030';c.beginPath();c.arc(X+1,h*.475,3,0,TAU);c.fill();soft(c,X+1,h*.475,8,8,'255,196,90',.8);
 [[.17,.72,.4,2],[.27,.73,.4,1],[.36,.72,.38,0],[.645,.72,.39,3],[.735,.73,.4,2],[.83,.72,.4,1]].forEach(([x,y,s,k])=>put(x,y,s,k,'#4c6069','#a8b8b6'));
 [[.09,.93,.56,0],[.205,.95,.57,3],[.325,.94,.56,2],[.675,.95,.55,1],[.8,.94,.57,0],[.92,.95,.56,3]].forEach(([x,y,s,k])=>put(x,y,s,k,'#121c26','#7c9296'));
 times(9,()=>soft(c,r()*w,r()*h,20+r()*60,14+r()*40,r()<.5?'20,34,44':'240,246,236',.16));times(500,()=>{c.fillStyle='rgba('+(r()<.5?'10,20,28':'255,255,250')+','+(.1+r()*.3)+')';c.fillRect(r()*w,r()*h,1.2,1.2)});
 c.strokeStyle='rgba(250,255,250,.4)';c.lineWidth=.8;times(9,()=>{const x=r()*w,y=r()*h;c.beginPath();c.moveTo(x,y);c.lineTo(x+r()*50-25,y+r()*30-15);c.stroke()});
 c.fillStyle='rgba(16,24,30,.8)';c.fillRect(0,0,w,5);c.fillRect(0,h-5,w,5);c.fillRect(0,0,5,h);c.fillRect(w-5,0,5,h);
}
function small(c,w,h,what){
 const r=rnd(what?31:32),g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#2c3e48');g.addColorStop(1,'#8aa0a2');c.fillStyle=g;c.fillRect(0,0,w,h);times(8,()=>soft(c,r()*w,r()*h,40,30,'16,26,34',.3));
 c.save();if(what){c.translate(w*.38,h*.94);c.scale(h*.8,h*.8);guest(c,0,'#dfe8e0','#1a262e');c.translate(.3,0);guest(c,1,'#101a22','#8ea2a4');c.restore();c.fillStyle='#0e161c';for(let i=0;i<9;i++){c.beginPath();c.arc(w*.55+r()*14-7,h*.52+r()*12-6,3.4,0,TAU);c.fill()}}
 else{
  // A dog with a bow, the wrong way round: pale where it was dark.
  c.translate(w*.5,h*.94);c.scale(h*.8,h*.8);c.fillStyle='#e4ece4';const o=(x,y,a,b,q=0)=>{c.beginPath();c.ellipse(x,-y,a,b,q,0,TAU);c.fill()};o(0,.3,.2,.33);o(-.12,.06,.13,.06);o(.14,.06,.13,.06);o(-.09,.2,.06,.2);o(.09,.2,.06,.2);o(0,.72,.17,.16);o(0,.63,.1,.1);c.fillStyle='#b6c6c4';o(-.17,.72,.06,.15,.2);o(.17,.72,.06,.15,-.2);c.fillStyle='#0e181e';o(-.065,.75,.022,.026);o(.065,.75,.022,.026);o(0,.65,.036,.026);c.fillStyle='#1a2a32';c.beginPath();c.moveTo(0,-.5);c.lineTo(-.17,-.59);c.lineTo(-.16,-.41);c.lineTo(0,-.5);c.lineTo(.17,-.59);c.lineTo(.16,-.41);c.fill();o(0,.5,.035,.035);c.restore()}
 c.fillStyle='rgba(10,16,20,.75)';c.fillRect(0,0,w,4);c.fillRect(0,h-4,w,4);c.fillRect(0,0,4,h);c.fillRect(w-4,0,4,h);
}
const names=['Lady C. Ashcombe','Sir E. Ashcombe','Major Brandt','Mrs. Brandt','Dr. Lorimer','Miss Lorimer','Mr. T. Sellwin','Mrs. Sellwin','Rev. A. Goodall','Miss I. Fenwick','Mr. J. Harrow','Mrs. Harrow'];
export function guestList(c,w,h){
 const k=w/288,ink='#1f1a2c';c.save();c.scale(k,k);h/=k;w=288;rag(c,w,h,'#ece0c2',rnd(66),.8);c.strokeStyle='#a87a2c';c.lineWidth=1.6;c.strokeRect(9,9,w-18,h-18);c.lineWidth=.7;c.strokeRect(13,13,w-26,h-26);
 say(c,'ASHCOMBE',w/2,34,'700 21px Cinzel,serif','#7a5418');say(c,'Maskenball',w/2,54,'600 12px Cinzel,serif',ink);c.fillStyle='#a87a2c';c.fillRect(70,64,w-140,1);
 names.forEach((n,i)=>{write(c,n,26,87+i*18.6,7.6,ink,1.35);c.strokeStyle='#7c2a20';c.lineWidth=1.3;c.beginPath();c.moveTo(17,82+i*18.6);c.lineTo(20,86+i*18.6);c.lineTo(25,76+i*18.6);c.stroke()});
 write(c,'Miss A. Whitlock, Fotografie',26,317,7.6,ink,1.4);
 // Lady Ashcombe's note, in violet ink, up the side.
 c.save();c.translate(199,300);c.rotate(-Math.PI/2);['Der junge Mann mit','dem Stativ war charmant.','Wer war er?'].forEach((t,i)=>write(c,t,i===2?52:4,16+i*22,i===2?10:8.6,'#5a2a7a',i===2?2.1:1.6));c.restore();
 c.strokeStyle='#5a2a7a';c.lineWidth=1.7;c.beginPath();c.ellipse(116,314,99,13,-.03,0,6.5);c.stroke();c.beginPath();c.moveTo(214,310);c.quadraticCurveTo(236,316,232,304);c.stroke();soft(c,216,352,17,15,'130,30,50',.3);c.restore();
}
function scraped(c,w,h){
 const r=rnd(620),g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#8098a6');g.addColorStop(.35,'#c4d2d4');g.addColorStop(.5,'#6e8492');g.addColorStop(.75,'#a9b9c0');g.addColorStop(1,'#4a5a68');c.fillStyle=g;c.fillRect(0,0,w,h);
 times(26,()=>soft(c,r()*w,r()*h,14+r()*50,30+r()*90,r()<.5?'40,54,70':'226,236,236',.16));times(30,()=>{const a=r()*2,x=a<1?(a<.5?r()*20:w-r()*20):r()*w,y=a<1?r()*h:r()<.5?r()*24:h-r()*24;soft(c,x,y,9+r()*22,9+r()*26,'36,30,26',.5)});
 // Long clean strips, blade beside blade, down to the black backing.
 [[.13,.09,.11,.86],[.29,.2,.12,.7],[.45,.05,.13,.9],[.62,.14,.11,.95],[.77,.08,.12,.74],[.9,.3,.07,.9]].forEach(([x,y0,l,y1],i)=>{const X=x*w,W=l*w,a=h*y0,b=h*y1,q=(i%2?-1:1)*8;c.fillStyle='#17151b';c.beginPath();c.moveTo(X-W/2,a);times(7,j=>c.lineTo(X-W/2+W*(j+1)/7,a+(r()-.5)*7));c.lineTo(X+W/2+q,b);times(7,j=>c.lineTo(X+q+W/2-W*(j+1)/7,b+(r()-.5)*14));c.fill();
  times(12,j=>{const u=(j+.5)/12-.5;c.strokeStyle='rgba('+(j%3?'74,72,86':'176,190,200')+','+(.12+r()*.3)+')';c.lineWidth=.6+r();c.beginPath();c.moveTo(X+u*W,a+4+r()*20);c.lineTo(X+u*W+q,b-4-r()*24);c.stroke()});
  c.strokeStyle='rgba(240,250,250,.75)';c.lineWidth=1.4;c.beginPath();c.moveTo(X+W/2+.5,a);c.lineTo(X+W/2+q+.5,b);c.stroke();c.strokeStyle='rgba(240,250,250,.4)';c.beginPath();c.moveTo(X-W/2-.5,a);c.lineTo(X-W/2+q-.5,b);c.stroke()});
}
export function tarot(c,w,h){
 const r=rnd(622);rag(c,w,h,'#e2d3a8',r,.6);c.fillStyle='#1c2140';c.fillRect(11,11,w-22,h-50);c.strokeStyle='#c8963c';c.lineWidth=2.4;c.strokeRect(11,11,w-22,h-50);c.lineWidth=.9;c.strokeRect(15,15,w-30,h-58);
 const X=w/2,Y=96,g=c.createLinearGradient(0,40,0,160);times(26,i=>{const a=i*TAU/26,q=i%2?62:52;c.strokeStyle='rgba(216,168,78,.8)';c.lineWidth=i%2?1.6:.9;c.beginPath();c.moveTo(X+42*Math.cos(a),Y+54*Math.sin(a));c.lineTo(X+q*Math.cos(a)*.92,Y+(q+9)*Math.sin(a));c.stroke()});
 g.addColorStop(0,'#5e7a8a');g.addColorStop(.5,'#cfdcd8');g.addColorStop(1,'#48606e');c.fillStyle='#c8963c';c.beginPath();c.ellipse(X,Y,39,51,0,0,TAU);c.fill();c.fillStyle=g;c.beginPath();c.ellipse(X,Y,32,44,0,0,TAU);c.fill();c.strokeStyle='#3a2410';c.lineWidth=1;c.stroke();
 c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=2;c.beginPath();c.moveTo(X-18,Y+14);c.lineTo(X+10,Y-26);c.moveTo(X-8,Y+22);c.lineTo(X+19,Y-15);c.stroke();
 c.fillStyle='#c8963c';c.fillRect(X-4,Y+50,8,32);c.beginPath();c.arc(X,Y+85,6,0,TAU);c.fill();for(const [x,y] of [[28,32],[w-28,32],[28,184],[w-28,184]]){c.beginPath();times(10,i=>{const a=i*TAU/10,q=i%2?3:8;c.lineTo(x+q*Math.sin(a),y-q*Math.cos(a))});c.fill()}
 say(c,'XIII',X,h-26,'700 17px Cinzel,serif','#1c2140');times(20,()=>soft(c,r()*w,r()*h,5+r()*12,4+r()*8,'90,60,24',.2));
}
function sheet(){
 return painted(SHEET,SHEET,c=>{
  const r=rnd(1866),cell=painter(c,cells);c.fillStyle='#fff';c.fillRect(0,0,SHEET,SHEET);
  stuffs(cell,r,['wood','leaf','linen','grey','tin','leather','brass','gilt','wool','plain']);
  cell('ball',ballPlate);cell('list',guestList);cell('mirror',scraped);cell('card',tarot);cell('wedding',(c,w,h)=>small(c,w,h,1));cell('dog',(c,w,h)=>small(c,w,h,0));
  cell('label',(c,w,h)=>{rag(c,w,h,'#e8dcb8',r,.4);c.strokeStyle='#3a2a1a';c.lineWidth=1.6;c.strokeRect(6,6,w-12,h-12);say(c,'WHITLOCK',w/2,26,'700 17px Cinzel,serif','#1f1a14');write(c,'Hochzeiten',22,55,9,'#2a2030',1.7);write(c,'Tiere, Tote',22,76,8,'#2a2030',1.5)});
  cell('damask',(c,w,h)=>{c.fillStyle='#cfc4b8';c.fillRect(0,0,w,h);for(let y=0;y<h;y+=40)for(let x=0;x<w+20;x+=46){const X=x+(y/40%2)*23,Y=y+20;c.fillStyle='rgba(86,56,50,.42)';for(const s of [-1,1]){c.beginPath();c.moveTo(X,Y+17);c.bezierCurveTo(X+s*20,Y+4,X+s*13,Y-10,X,Y-17);c.bezierCurveTo(X+s*5,Y-6,X+s*9,Y+4,X,Y+17);c.fill()}c.fillStyle='rgba(255,244,226,.4)';c.beginPath();c.arc(X,Y-1,2.6,0,TAU);c.fill()}});
  cell('bath',(c,w,h)=>{c.fillStyle='#98a6ac';c.fillRect(0,0,w,h);times(70,i=>{const x=r()*w,y=r()*h,l=30+r()*110;c.strokeStyle='rgba('+(i%2?'40,52,64':'240,250,250')+','+(.1+r()*.3)+')';c.lineWidth=2+r()*9;c.beginPath();c.moveTo(x-l/2,y);c.bezierCurveTo(x-l/4,y-18-r()*10,x+l/4,y+18+r()*10,x+l/2,y);c.stroke()})});
  cell('tiles',(c,w,h)=>{for(let y=0;y<h;y+=50)for(let x=0;x<w;x+=45){const k=(x/45+y/50)%2;c.fillStyle=k?'#d8b48a':'#a86a62';c.fillRect(x,y,45,50);c.fillStyle='rgba(30,14,10,.6)';c.fillRect(x,y,45,1.4);c.fillRect(x,y,1.4,50)}times(60,()=>soft(c,r()*w,r()*h,6+r()*26,4+r()*18,r()<.5?'40,20,16':'255,236,206',.14))});
 });
}
let made;
export class Plate extends Find{
 constructor(){super();this.cells=cells}
 get material(){if(!made){made=reliefSkin(sheet());made.envMapIntensity=.95}return made}
}
// Clear glass: bright at the rim, almost nothing in the middle. build(g) shapes it with
// any of the builders, 'hue' is the colour of its vertices.
let clear;
export function glassware(parent,build,Kind=Plate){
 clear??=new T.ShaderMaterial({transparent:true,depthWrite:false,vertexColors:true,side:T.DoubleSide,
  vertexShader:'varying vec3 n,e,k;void main(){vec4 m=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;e=-m.xyz;k=color;gl_Position=projectionMatrix*m;}',
  fragmentShader:`varying vec3 n,e,k;void main(){vec3 a=normalize(n),b=normalize(e);a*=sign(dot(a,b)+1e-4);float f=1.-abs(dot(a,b));
   // A window to the left and a candle to the right, mirrored in the curve.
   float w=smoothstep(.1,.0,abs(a.x+.45))*smoothstep(.75,.3,abs(a.y)),c=smoothstep(.985,1.,dot(a,normalize(vec3(.5,.35,.8))));
   gl_FragColor=vec4(k*(.35+.9*f*f)+vec3(.55,.66,.7)*w*.5+vec3(1.,.85,.6)*c,min(1.,.09+.75*pow(f,2.4)+.42*w+c));
   #include <colorspace_fragment>
  }`});
 const g=new Kind();build(g);const m=new T.Mesh(g.build('glass',null,false).geometry,clear);m.name='glassware';m.renderOrder=2;parent.add(m);return m;
}
