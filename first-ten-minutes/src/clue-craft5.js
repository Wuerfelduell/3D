import {TAU,rnd} from './carve.js';
import {painted} from './tongue.js';
import {reliefSkin,write,sign,pen} from './clue-craft2.js';
import {rag} from './clue-craft3.js';
import {Prop,say,soft,three} from './clue-craft4.js';
// Surfaces for the clues of the fifth case: carved clay, the foundry's order book,
// what lies in the Veys' house, and the painter's picture.
const SHEET=1024;
const cells={
 staves:[0,0,560,340],order:[560,0,384,268],crest:[944,0,80,80],plain:[960,90,32,32],diary:[560,268,340,250],child:[900,268,124,170],list:[0,340,200,270],picture:[200,340,360,250],
 score:[560,518,170,220],brand:[730,518,200,200],clay:[0,610,300,200],tin:[300,610,260,128],linen:[730,718,294,150],wood:[0,810,420,100],leather:[420,738,300,110],leaf:[420,848,300,40],
 cloth:[0,910,200,114],brass:[200,910,220,76],wool:[420,888,200,136],grey:[720,868,304,156]
};
Object.assign(pen,{Z:[1,[.1,1.85,.95,1.9,.1,.1,.95,.12]],I:[.6,[.32,1.88,.24,.08],[.08,1.88,.56,1.92],[0,.06,.46,.08]],'7':[.8,[.1,1.75,.45,1.95,.85,1.85],[.85,1.85,.5,.9,.3,0],[.25,1,.6,1.05]],'3':[.75,[.1,1.7,.5,2.1,.65,1.6,.6,1.1,.25,1.05],[.25,1.05,.8,1,.65,.3,.4,-.1,.05,.3]]});
const times=(n,fn)=>{for(let i=0;i<n;i++)fn(i)};
// An anchor in a ring of chain, the mark of the Rust Brothers.
export function anchor(c,x,y,s,ink,w=.09){
 c.save();c.translate(x,y);c.scale(s,s);c.strokeStyle=c.fillStyle=ink;c.lineWidth=w;c.lineCap='round';
 times(16,i=>{c.save();c.rotate(i*TAU/16);c.translate(0,-.88);c.scale(1,i%2?.45:1);c.beginPath();c.ellipse(0,0,.19,.105,0,0,TAU);c.lineWidth=w*.62;c.stroke();c.restore()});
 c.beginPath();c.arc(0,-.5,.11,0,TAU);c.moveTo(0,-.38);c.lineTo(0,.52);c.moveTo(-.24,-.22);c.lineTo(.24,-.22);c.moveTo(-.46,.16);c.quadraticCurveTo(-.36,.52,0,.54);c.quadraticCurveTo(.36,.52,.46,.16);c.stroke();
 for(const q of [-1,1]){c.beginPath();c.moveTo(q*.56,.26);c.lineTo(q*.47,.02);c.lineTo(q*.3,.2);c.fill()}c.restore();
}
// Seven white shapes walk through the fog to the canal, one behind the other.
export function fogPicture(c,w,h){
 const r=rnd(505),g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#1d3040');g.addColorStop(.45,'#4a6a76');g.addColorStop(.7,'#6d8a8e');g.addColorStop(1,'#243640');c.fillStyle=g;c.fillRect(0,0,w,h);
 c.fillStyle='#18242e';for(let x=0;x<w;x+=w*.09){const y=h*(.34+r()*.08);c.fillRect(x,y,w*.1,h*.3);c.fillRect(x+w*.02,y-h*.09,w*.014,h*.1);c.fillRect(x+w*.05,y-h*.06,w*.012,h*.08);if(r()<.6){c.fillStyle='#d8a24a';c.fillRect(x+w*.04,y+h*.09,w*.013,h*.035);c.fillStyle='#18242e'}}
 times(46,()=>soft(c,r()*w,h*(.42+r()*.4),w*(.06+r()*.16),h*(.03+r()*.06),r()<.6?'150,178,178':'60,90,100',.35));
 for(let i=0;i<7;i++){const x=w*(.13+i*.118),y=h*(.83-i*.018),s=h*(.4-i*.021);soft(c,x,y-s*.5,s*.5,s*.7,'214,232,230',.35);
  c.fillStyle='#dfe6e0';c.beginPath();c.moveTo(x-s*.17,y);c.quadraticCurveTo(x-s*.15,y-s*.6,x-s*.09,y-s*.75);c.quadraticCurveTo(x-s*.1,y-s,x+s*.01,y-s);c.quadraticCurveTo(x+s*.12,y-s*.98,x+s*.1,y-s*.76);c.quadraticCurveTo(x+s*.17,y-s*.5,x+s*.19,y);c.fill();
  c.strokeStyle='rgba(98,124,132,.7)';c.lineWidth=s*.02;for(const q of [-.06,.03,.11]){c.beginPath();c.moveTo(x+s*q*.6,y-s*.66);c.lineTo(x+s*q*1.3,y-s*.03);c.stroke()}
  c.fillStyle='#5a5148';c.beginPath();c.ellipse(x+s*.035,y-s*.86,s*.055,s*.075,0,0,TAU);c.fill();c.fillStyle='#120d10';c.beginPath();c.ellipse(x+s*.04,y-s*.83,s*.02,s*.034,0,0,TAU);c.fill()}
 times(16,()=>soft(c,r()*w,h*(.84+r()*.12),w*(.1+r()*.16),h*.05,'170,194,192',.3));
 // Strokes of a broad brush over everything.
 times(420,()=>{const x=r()*w,y=r()*h,l=w*(.01+r()*.04);c.strokeStyle='rgba('+(r()<.5?'20,34,44':'214,226,218')+','+(.04+r()*.1)+')';c.lineWidth=1+r()*3;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+l/2,y+r()*4-2,x+l,y+r()*5-2);c.stroke()});
}
export const singers=[['A. Lind','c'],['M. Arden','d'],['C. Hollis','e'],['H. Moss','f'],['E. Price','g'],['R. Sanders','a'],['L. Bell','h']];
export function sevenNames(c,w,h){
 const k=w/200,r=rnd(507);c.save();c.scale(k,k);w/=k;h/=k;rag(c,w,h,'#dccca0',r);const ink='#2a1840';sign(c,w/2,26,17,'#1d4a4c',1.2);
 singers.forEach(([n,t],i)=>{const y=64+i*25;write(c,n,18,y,10,ink,1.9);write(c,t,166,y,11,'#1d4a4c',2.2);c.strokeStyle='#7c1a14';c.lineWidth=2;c.beginPath();c.moveTo(12,y-4+(i%3)-1);c.lineTo(148,y-7+(i%2)*3);c.stroke()});
 write(c,'In die Glocke!',34,246,11,ink,2.1);c.restore();
}
export function lastPage(c,w,h){
 const k=w/340,m=170,r=rnd(508),ink='#2a1840';c.save();c.scale(k,k);h/=k;w=340;rag(c,w,h,'#e6d8b6',r,.8);times(14,i=>{c.fillStyle='rgba(96,80,110,.2)';c.fillRect(12+(i%2)*m,34+Math.floor(i/2)*28,m-26,1)});
 ['Sie singen','nachts. Ich','habe alle','gezählt.','Lilian fehlt','noch immer.'].forEach((t,i)=>write(c,t,16,32+i*28,9.5,ink,1.6));['Sieben Stimmen,','eine für jedes','Jahr. Wenn die','Glocke schlägt,','wird Lilian','antworten.','Sie muss.'].forEach((t,i)=>write(c,t,m+13,32+i*28,i===6?12:9,ink,i===6?2.2:1.6));
 soft(c,m+120,h-40,16,13,'70,60,110',.35);three(c,30,h-26,6,ink);const g=c.createLinearGradient(m-22,0,m+22,0);g.addColorStop(0,'rgba(60,40,16,0)');g.addColorStop(.5,'rgba(46,28,10,.7)');g.addColorStop(1,'rgba(60,40,16,0)');c.fillStyle=g;c.fillRect(m-22,0,44,h);c.restore();
}
export function childDrawing(c,w,h){
 rag(c,w,h,'#ece2c6',rnd(509),.5);c.lineCap='round';const l=(col,lw,...q)=>{c.strokeStyle=col;c.lineWidth=lw;c.beginPath();c.moveTo(q[0],q[1]);for(let i=2;i<q.length;i+=2)c.lineTo(q[i],q[i+1]);c.stroke()},ball=(x,y,q,col)=>{c.strokeStyle=col;c.lineWidth=2.6;c.beginPath();c.arc(x,y,q,0,TAU);c.stroke()};
 ball(98,24,12,'#d89a2a');times(7,i=>l('#d89a2a',2.4,98+16*Math.cos(i*.9),24+16*Math.sin(i*.9),98+23*Math.cos(i*.9),24+23*Math.sin(i*.9)));
 for(const [x,y,s,col] of [[42,86,1,'#7a2a5a'],[82,104,.68,'#2a6a9a']]){ball(x,y-26*s,11*s,'#4a3020');l(col,3,x,y-14*s,x-17*s,y+32*s,x+17*s,y+32*s,x,y-14*s);l('#4a3020',2.6,x-7*s,y+34*s,x-7*s,y+48*s);l('#4a3020',2.6,x+7*s,y+34*s,x+7*s,y+48*s);l('#4a3020',2,x-4*s,y-28*s,x-3.8*s,y-27*s);l('#4a3020',2,x+4*s,y-28*s,x+4.2*s,y-27*s);l('#a02a2a',2,x-4*s,y-22*s,x,y-20*s,x+4*s,y-22*s)}
 l('#4a3020',2.6,48,82,76,98);l('#3a7a3a',3,6,138,30,134,60,139,90,135,118,138);write(c,'Mama',18,160,9,'#4a3020',2);write(c,'ich',80,160,9,'#2a6a9a',2);
}
export function orderBook(c,w,h){
 const k=w/384,m=192,r=rnd(510),ink='#1c1a18',red='#7c1f1a';c.save();c.scale(k,k);w=384;h/=k;rag(c,w,h,'#dccda6',r,1.2);
 for(const s of [0,1]){const x=s*m+16;say(c,s?'November':'Oktober',s*m+m/2,20,'600 15px Cinzel,serif',ink);c.fillStyle=ink;c.fillRect(x,34,m-34,1.4);times(8,i=>{c.fillStyle='rgba(70,60,50,.3)';c.fillRect(x,62+i*25,m-34,1)});c.fillStyle='rgba(124,31,26,.5)';c.fillRect(x+122,36,1,h-60)}
 [['Glocke, Schule','40'],['2 Räder','12'],['Kette, Hafen','26'],['Schiffsglocke','31'],['Türklopfer','3'],['Anker','22']].forEach(([a,b],i)=>{write(c,a,19,58+i*25,7.6,ink,1.3);write(c,b,144,58+i*25,7.6,ink,1.3)});
 [['Pfannen','8'],['Miete,',''],['drei Nächte','30']].forEach(([a,b],i)=>{write(c,a,m+19,58+i*25,8.2,ink,1.4);write(c,b,m+143,58+i*25,8.2,ink,1.4)});write(c,'in Silber',m+19,133,8.2,ink,1.4);write(c,'M. V.',m+70,165,15,ink,2.6);c.strokeStyle=red;c.lineWidth=2;c.beginPath();c.ellipse(m+98,157,42,17,-.05,0,6.6);c.stroke();
 ['Zinn der Rost-','brüder zurück'].forEach((t,i)=>write(c,t,m+22,200+i*23,7.4,'#1d3a5c',1.5));times(3,()=>soft(c,30+r()*300,60+r()*180,14+r()*20,12+r()*12,'40,30,20',.3));
 const g=c.createLinearGradient(m-24,0,m+24,0);g.addColorStop(0,'rgba(60,40,16,0)');g.addColorStop(.5,'rgba(46,28,10,.7)');g.addColorStop(1,'rgba(60,40,16,0)');c.fillStyle=g;c.fillRect(m-24,0,48,h);c.restore();
}
function sheet(){
 return painted(SHEET,SHEET,c=>{
  const r=rnd(1851),cell=(id,fn)=>{const [x,y,w,h]=cells[id];c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y);fn(w,h);c.restore()};
  const flat=(w,h,b)=>{c.fillStyle=b;c.fillRect(0,0,w,h)},blots=(n,w,h,a,b,dark,light,k=.2)=>times(n,i=>soft(c,r()*w,r()*h,a+r()*b,a*.7+r()*b*.7,i%3?dark:light,.05+r()*k));
  const specks=(n,w,h,dark,light,s=1.6)=>times(n,i=>{c.fillStyle='rgba('+(i%2?dark:light)+','+(.08+r()*.3)+')';c.fillRect(r()*w,r()*h,.6+r()*s,.6+r()*s)});
  const lines=(n,w,h,l0,l1,dark,light,tilt=0)=>times(n,i=>{const x=r()*w-20,y=r()*h,l=l0+r()*l1;c.strokeStyle='rgba('+(i%3?dark:light)+','+(.1+r()*.34)+')';c.lineWidth=.5+r()*1.4;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+l/2,y+r()*5-2.5,x+l,y+l*tilt);c.stroke()});
  const cracks=(n,w,h)=>times(n,()=>{let x=r()*w,y=r()*h,a=r()*TAU;c.strokeStyle='rgba(30,14,8,.7)';c.lineWidth=.8+r()*1.4;c.beginPath();c.moveTo(x,y);times(7,()=>{a+=r()*1.2-.6;x+=Math.cos(a)*13;y+=Math.sin(a)*13;c.lineTo(x,y)});c.stroke()});
  c.fillStyle='#fff';c.fillRect(0,0,SHEET,SHEET);
  cell('staves',(w,h)=>{
   // Smooth inner clay, burnt darker below, with staves cut into it all the way round.
   flat(w,h,'#c4b0a0');blots(50,w,h,20,60,'96,50,34','255,226,200',.2);const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(40,22,18,.25)');g.addColorStop(.5,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(30,16,14,.5)');c.fillStyle=g;c.fillRect(0,0,w,h);cracks(9,w,h);
   for(const [o,col] of [[1.6,'rgba(255,232,206,.75)'],[0,'#2c1610']]){c.strokeStyle=c.fillStyle=col;c.lineWidth=2.3;times(4,j=>{const y=62+j*70+o;times(5,i=>{c.beginPath();c.moveTo(0,y+i*8);c.bezierCurveTo(w*.3,y+i*8+3,w*.7,y+i*8-3,w,y+i*8);c.stroke()});times(15,i=>{const x=26+i*37+(j*11)%20,n=[0,2,1,4,3,2,5,1,3,0,4,2,3,1,2][(i*3+j*4)%15],q=y+n*6.5;c.beginPath();c.ellipse(x,q,5.4,3.9,-.35,0,TAU);c.fill();c.fillRect(x+(n>2?3.6:-5),n>2?q-25:q,2.2,25)})})}
  });
  cell('order',(w,h)=>orderBook(c,w,h));cell('diary',(w,h)=>lastPage(c,w,h));cell('child',(w,h)=>childDrawing(c,w,h));cell('list',(w,h)=>sevenNames(c,w,h));cell('picture',(w,h)=>fogPicture(c,w,h));
  cell('crest',(w,h)=>{flat(w,h,'#cfd2d2');blots(10,w,h,4,16,'60,64,70','255,255,255',.3);sign(c,w/2,h/2,26,'#33383c',2.6);c.strokeStyle='#4a5054';c.lineWidth=2.5;c.beginPath();c.arc(w/2,h/2,35,0,TAU);c.stroke()});
  cell('score',(w,h)=>{rag(c,w,h,'#dccfa8',r,.8);say(c,'Schlaf, Kind',w/2,16,'600 15px Cinzel,serif','#1d150d');times(6,j=>{const y=40+j*31;c.strokeStyle='rgba(28,20,12,.75)';c.lineWidth=.8;times(5,i=>{c.beginPath();c.moveTo(10,y+i*4);c.lineTo(w-10,y+i*4);c.stroke()});c.fillStyle='#1d150d';times(10,i=>{const x=22+i*14,q=y+((i*5+j*3)%7)*2.4;c.beginPath();c.ellipse(x,q,2.7,2,-.35,0,TAU);c.fill();c.fillRect(x+1.7,q-11,1,11)})})});
  cell('brand',(w,h)=>{flat(w,h,'#a89a84');lines(200,w,h,40,160,'52,30,14','250,232,200');for(let x=0;x<w;x+=33){c.fillStyle='rgba(20,10,6,.7)';c.fillRect(x,0,2,h)}blots(12,w,h,10,40,'40,24,14','240,220,190',.2);times(5,i=>anchor(c,w/2+r()*2-1,h/2+r()*2-1,82,'rgba(24,10,6,.42)',.13-i*.012))});
  cell('clay',(w,h)=>{flat(w,h,'#bcaea2');blots(60,w,h,5,34,'76,46,34','255,240,222',.36);specks(2600,w,h,'50,30,22','255,246,230',2.8);cracks(12,w,h)});
  cell('tin',(w,h)=>{flat(w,h,'#c6c8c6');blots(44,w,h,5,28,'84,70,54','246,250,252',.3);blots(16,w,h,4,16,'132,70,30','150,86,44',.5);lines(90,w,h,8,50,'60,58,54','255,255,255')});
  cell('linen',(w,h)=>{flat(w,h,'#f0eee6');times(w*h/9,i=>{const x=r()*w,y=r()*h;c.strokeStyle=i%2?'rgba(120,118,108,'+(.05+r()*.14)+')':'rgba(255,255,252,.35)';c.lineWidth=.8;c.beginPath();c.moveTo(x,y);i%4<2?c.lineTo(x+5,y):c.lineTo(x,y+5);c.stroke()});blots(12,w,h,14,50,'140,146,146','255,255,255',.14)});
  cell('wood',(w,h)=>{flat(w,h,'#d6c4ae');lines(320,w,h,60,220,'66,32,12','255,240,214')});
  cell('leather',(w,h)=>{flat(w,h,'#bdb6ad');blots(40,w,h,8,34,'40,30,24','255,248,236',.24);specks(1500,w,h,'50,40,34','255,250,240',1.4)});
  cell('leaf',(w,h)=>{flat(w,h,'#d8c8a0');for(let y=0;y<h;y+=1.6){c.fillStyle=r()<.5?'rgba(90,60,26,'+(.12+r()*.4)+')':'rgba(255,248,224,.4)';c.fillRect(0,y,w,.9)}});
  cell('cloth',(w,h)=>{flat(w,h,'#d8d2cc');times(w*h/7,()=>{c.fillStyle='rgba('+(r()<.5?'60,40,40':'255,250,244')+','+(.05+r()*.16)+')';c.fillRect(r()*w,r()*h,1.5,1)});times(38,i=>{c.fillStyle='rgba(150,60,70,.4)';c.beginPath();c.arc((i*37)%w,(i*23)%h,2,0,TAU);c.fill()})});
  cell('brass',(w,h)=>{flat(w,h,'#d8d4cb');blots(34,w,h,6,26,'74,66,40','255,250,232',.3);lines(110,w,h,3,14,'60,46,22','255,252,236',.5)});
  cell('wool',(w,h)=>{flat(w,h,'#c2c2c2');times(w*h/6,i=>{const x=r()*w,y=r()*h,l=2+r()*4;c.strokeStyle='rgba('+(i%2?'30,28,34':'255,255,255')+','+(.07+r()*.2)+')';c.lineWidth=.7+r()*.8;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+l,y-l*.2,x+l*.8,y-l);c.stroke()})});
  cell('grey',(w,h)=>{flat(w,h,'#c8c8c4');blots(60,w,h,8,34,'70,72,72','250,250,246',.3);specks(2600,w,h,'44,46,46','255,255,252',2.2)});
  cell('plain',()=>{});
 });
}
let made;
export class Find extends Prop{
 constructor(){super();this.cells=cells}
 get material(){if(!made){made=reliefSkin(sheet());made.envMapIntensity=.95}return made}
}
