import {TAU,rnd} from './carve.js';
import {painted,word} from './tongue.js';
import {Relic,reliefSkin,pen,write,sign} from './clue-craft2.js';
import {rag} from './clue-craft3.js';
// Surfaces for the clues of the fourth case: the frosted mirror, the poster, the
// prompter's papers and the plain stuff of a theatre and a clock tower.
const SHEET=1024;
const cells={
 frost:[0,0,420,420],bill:[420,0,300,420],book:[720,0,304,210],list:[720,210,200,270],chalk:[920,210,104,60],ticket:[920,270,104,60],
 wood:[0,420,420,100],velvet:[0,520,200,200],brass:[200,520,220,76],steel:[200,596,220,124],brick:[420,420,200,140],leaf:[420,560,300,40],leather:[420,600,300,120],
 labels:[720,480,304,120],wool:[720,600,200,200],china:[920,600,104,104],grey:[0,720,300,160],robe:[300,720,200,160],plain:[950,340,32,32]
};
Object.assign(pen,{U:[1.05,[.1,1.9,.08,.5,.45,0,.8,.5,.88,1.9],[.88,1.9,.86,.4,1.05,.1]],O:[1.05,[.6,1.9,.15,1.5,.1,.4,.5,0,.9,.6,.85,1.6,.5,1.95,.35,1.7]],I:[.6,[.32,1.88,.24,.08],[.08,1.88,.56,1.92],[0,.06,.46,.08]],q:[.8,[.55,.85,.3,1,.08,.6,.15,.1,.35,.05,.55,.5,.58,1,.55,-.9,.8,-.5]],x:[.7,[.05,1,.6,0],[.6,1,.05,0]],'?':[.7,[.1,1.5,.35,1.95,.6,1.5,.3,1,.3,.55],[.3,.08,.33,.04]],'!':[.4,[.2,1.9,.17,.6],[.15,.08,.18,.04]],':':[.4,[.15,.8,.18,.76],[.12,.1,.15,.06]]});
const times=(n,fn)=>{for(let i=0;i<n;i++)fn(i)};
export function soft(c,x,y,rx,ry,rgb,a){
 c.save();c.translate(x,y);c.scale(rx,ry);const g=c.createRadialGradient(0,0,0,0,0,1);
 g.addColorStop(0,'rgba('+rgb+','+a+')');g.addColorStop(1,'rgba('+rgb+',0)');c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
}
export const say=(c,t,x,y,font,ink,align='center')=>{c.font=font;c.fillStyle=ink;c.textAlign=align;c.textBaseline='middle';c.fillText(t,x,y)};
// Three small notes, the three voices.
export function three(c,x,y,s,ink){
 c.strokeStyle=c.fillStyle=ink;c.lineWidth=s*.16;[[0,0],[1.5,-.5],[3,.35]].forEach(([a,b])=>{const X=x+a*s,Y=y+b*s;c.beginPath();c.ellipse(X,Y,s*.42,s*.3,-.35,0,TAU);c.fill();c.beginPath();c.moveTo(X+s*.36,Y);c.lineTo(X+s*.36,Y-s*1.7);c.quadraticCurveTo(X+s*.8,Y-s*1.3,X+s*.72,Y-s*.8);c.stroke()});
}
// The mirror: a dim room behind glass, ice needles from the rim inwards, and an
// eye wiped into it by a finger, from the other side.
export function frostedMirror(c,w,h,eye=1){
 const r=rnd(403),m=w/2,g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#a9c2c8');g.addColorStop(.5,'#7f9ea8');g.addColorStop(1,'#56757f');c.fillStyle=g;c.fillRect(0,0,w,h);
 soft(c,m*.8,m*.7,m*.7,m*.6,'150,190,200',.4);c.fillStyle='rgba(220,240,246,.13)';for(const x of [-60,20,70]){c.beginPath();c.moveTo(m+x+90,0);c.lineTo(m+x+130+x*.2,0);c.lineTo(m+x-110,h);c.lineTo(m+x-150,h);c.fill()}
 times(70,()=>{const a=r()*TAU,d=m*(.45+r()*.55);soft(c,m+d*Math.cos(a),m+d*Math.sin(a),30+r()*46,30+r()*46,'232,240,238',.4)});soft(c,m,m,m*.9,m*.9,'206,222,222',.4);
 const fern=(x,y,a,l,k)=>{c.strokeStyle='rgba(255,253,246,'+k+')';c.lineWidth=.6+l*.018;c.beginPath();c.moveTo(x,y);const X=x+l*Math.cos(a),Y=y+l*Math.sin(a);c.lineTo(X,Y);c.stroke();c.lineWidth=.8;for(let t=.12;t<.95;t+=.11)for(const s of [-1,1]){const q=l*.4*(1-t)*(.6+r()*.6),b=a+s*.95;c.beginPath();c.moveTo(x+t*l*Math.cos(a),y+t*l*Math.sin(a));c.lineTo(x+t*l*Math.cos(a)+q*Math.cos(b),y+t*l*Math.sin(a)+q*Math.sin(b));c.stroke()}};
 times(330,i=>{const a=r()*TAU,d=m*(1.02-r()*r()*.75);fern(m+d*Math.cos(a),m+d*Math.sin(a),a+Math.PI+(r()-.5)*1.7,16+r()*52,.4+.6*r()*(d/m))});
 if(!eye)return;
 // The finger went through the ice: clear dark glass with a wet rim, drops below.
 for(const [col,l] of [['rgba(240,252,255,.85)',19],['#122029',13]]){
  c.strokeStyle=c.fillStyle=col;c.lineCap='round';c.lineWidth=l;const R=m*.6;c.beginPath();c.arc(m,m,R,-2.2,3.93);c.stroke();c.beginPath();c.moveTo(m-R*.72,m+4);c.quadraticCurveTo(m,m-R*.74,m+R*.74,m-2);c.quadraticCurveTo(m,m+R*.72,m-R*.68,m+8);c.stroke();c.beginPath();c.arc(m,m,R*.2,0,6.1);c.stroke();
  c.lineWidth=l*.4;for(const [x,y,q] of [[-R*.45,R*.92,44],[R*.3,R*.98,58],[R*.05,R*.36,40],[R*.62,R*.8,30]]){c.beginPath();c.moveTo(m+x,m+y);c.lineTo(m+x+1,m+y+q);c.stroke();c.beginPath();c.arc(m+x+1,m+y+q,l*.3,0,TAU);c.fill()}
 }
}
export function poster(c,w,h){
 const r=rnd(1851),k=w/300;c.save();c.scale(k,k);w/=k;h/=k;rag(c,w,h,'#dcc48e',r);const red='#7c1f1a',ink='#1c130c',teal='#1d4a4c';
 c.strokeStyle=red;c.lineWidth=6;c.strokeRect(9,9,w-18,h-18);c.lineWidth=1.6;c.strokeRect(17,17,w-34,h-34);
 say(c,'LUMEN-THEATER',w/2,42,'600 25px Cinzel,serif',red);say(c,'Heute',w/2,70,'22px Garamond,serif',ink);
 // A nightingale in front of a sunburst of rays.
 c.save();c.translate(w/2,170);times(28,i=>{c.save();c.rotate(i*TAU/28);c.fillStyle=i%2?'rgba(176,112,40,.55)':'rgba(230,186,96,.65)';c.beginPath();c.moveTo(0,0);c.lineTo(-10,-88);c.lineTo(10,-88);c.fill();c.restore()});c.fillStyle='#e6cf98';c.beginPath();c.arc(0,0,57,0,TAU);c.fill();c.strokeStyle=red;c.lineWidth=3;c.stroke();
 c.fillStyle=teal;c.beginPath();c.moveTo(-50,30);c.quadraticCurveTo(-20,12,-18,-6);c.quadraticCurveTo(-14,-34,12,-36);c.quadraticCurveTo(26,-36,28,-27);c.lineTo(44,-30);c.lineTo(29,-19);c.quadraticCurveTo(30,16,-4,24);c.quadraticCurveTo(-26,28,-50,30);c.fill();c.fillStyle='#123234';c.beginPath();c.moveTo(-34,22);c.quadraticCurveTo(-8,14,6,-10);c.quadraticCurveTo(10,14,-34,22);c.fill();c.fillStyle='#e6cf98';c.beginPath();c.arc(18,-27,2.6,0,TAU);c.fill();c.strokeStyle=ink;c.lineWidth=3;c.beginPath();c.moveTo(-40,42);c.quadraticCurveTo(0,28,46,40);c.moveTo(-2,24);c.lineTo(-2,36);c.moveTo(6,22);c.lineTo(8,36);c.stroke();c.restore();
 say(c,'Die Nachtigall',w/2,280,word('Die Nachtigall')==='Die Nachtigall'?'600 31px Cinzel,serif':'600 27px Cinzel,serif',ink);say(c,'von Kettlegate',w/2,311,'600 27px Cinzel,serif',ink);say(c,'mit Madame',w/2,340,'19px Garamond,serif',ink);say(c,'ODILE VARENNE',w/2,366,'600 25px Cinzel,serif',red);three(c,34,398,9,'#16191f');
 // The slip, pasted across in a hurry.
 c.save();c.translate(w/2+4,226);c.rotate(-.13);c.fillStyle='rgba(30,18,8,.4)';c.fillRect(-140,-23,284,54);c.fillStyle='#efe6cb';c.fillRect(-143,-27,284,54);soft(c,-90,10,50,20,'140,110,60',.25);say(c,'Vorstellung fällt',0,-10,'700 24px Garamond,serif',ink);say(c,'bis auf Weiteres aus.',0,13,'700 22px Garamond,serif',ink);c.restore();
 times(6,()=>soft(c,r()*w,h*(.6+r()*.4),20+r()*30,30+r()*50,'60,60,50',.2));c.restore();
}
// The text of the second act. In the margin the prompter hums along.
export function promptBook(c,w,h){
 const r=rnd(88),m=w/2;rag(c,w,h,'#e4d6b0',r);
 for(const s of [0,1]){const x=s*m+16;say(c,s?'ZWEITER AKT':'ERSTER AKT',s*m+m/2,17,'600 12px Cinzel,serif','#1d150d');times(11,i=>{const y=36+i*15;if(i%4===0)say(c,['ROSALIE','GRAF','CHOR'][(i/4+s)%3],x,y,'600 9px Cinzel,serif','#7c1f1a','left');else{let q=x+8;while(q<s*m+m-22){const l=5+r()*17;c.fillStyle='rgba(28,20,12,.75)';c.fillRect(q,y,Math.min(l,s*m+m-20-q),3);q+=l+4}}})}
 three(c,m+88,152,7,'#16305c');write(c,'leiser',m+20,196,8,'#16305c',1.5);c.strokeStyle='#8e2c1e';c.lineWidth=1.6;c.beginPath();c.ellipse(m+70,96,46,11,-.04,0,6.4);c.stroke();
 const g=c.createLinearGradient(m-26,0,m+26,0);g.addColorStop(0,'rgba(60,40,16,0)');g.addColorStop(.5,'rgba(46,28,10,.7)');g.addColorStop(1,'rgba(60,40,16,0)');c.fillStyle=g;c.fillRect(m-26,0,52,h);
}
// An old hymn sheet of St. Ebba with a list of singers down its lower half.
export function voiceList(c,w,h){
 const k=w/200,r=rnd(97);c.save();c.scale(k,k);w/=k;h/=k;rag(c,w,h,'#d6c496',r);const ink='#17110a',blue='#14264c';sign(c,30,27,21,'#173d40',1.3);say(c,'St. Ebba',w/2+16,26,'600 21px Cinzel,serif',ink);
 times(2,j=>{const y=66+j*30;c.strokeStyle='rgba(23,17,10,.8)';c.lineWidth=.9;times(5,i=>{c.beginPath();c.moveTo(12,y-i*4);c.lineTo(w-12,y-i*4);c.stroke()});times(9,i=>{const X=30+i*17,Y=y-[4,2,2,5,4,3,2,1,2][(i+j*3)%9]*2;c.fillStyle=ink;c.beginPath();c.ellipse(X,Y,3.2,2.3,-.35,0,TAU);c.fill();c.fillRect(X+2,Y-13,1.2,13)})});
 ['A. Lind','M. Arden','C. Hollis','O. Varenne','E. Pell'].forEach((t,i)=>{const y=130+i*30;write(c,t,24,y,11.5,blue,2.1);if(i===3){c.strokeStyle='#8e1c14';c.lineWidth=3;c.beginPath();c.moveTo(16,y-6);c.lineTo(162,y-9);c.stroke()}});c.restore();
}
function sheet(){
 return painted(SHEET,SHEET,c=>{
  const r=rnd(1849),cell=(id,fn)=>{const [x,y,w,h]=cells[id];c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y);fn(w,h);c.restore()};
  const flat=(w,h,b)=>{c.fillStyle=b;c.fillRect(0,0,w,h)},blots=(n,w,h,a,b,dark,light,k=.2)=>times(n,i=>soft(c,r()*w,r()*h,a+r()*b,a*.7+r()*b*.7,i%3?dark:light,.05+r()*k));
  const specks=(n,w,h,dark,light,s=1.6)=>times(n,i=>{c.fillStyle='rgba('+(i%2?dark:light)+','+(.08+r()*.3)+')';c.fillRect(r()*w,r()*h,.6+r()*s,.6+r()*s)});
  const lines=(n,w,h,l0,l1,dark,light,tilt=0)=>times(n,i=>{const x=r()*w-20,y=r()*h,l=l0+r()*l1;c.strokeStyle='rgba('+(i%3?dark:light)+','+(.1+r()*.34)+')';c.lineWidth=.5+r()*1.4;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+l/2,y+r()*5-2.5,x+l,y+l*tilt);c.stroke()});
  c.fillStyle='#fff';c.fillRect(0,0,SHEET,SHEET);
  cell('frost',(w,h)=>frostedMirror(c,w,h));cell('bill',(w,h)=>poster(c,w,h));cell('book',(w,h)=>promptBook(c,w,h));cell('list',(w,h)=>voiceList(c,w,h));
  const clay=(w,h)=>{flat(w,h,'#c9bfb4');blots(34,w,h,4,22,'70,50,40','255,246,236',.34);specks(1500,w,h,'50,36,30','255,250,240',2.2)};
  cell('brick',clay);cell('chalk',(w,h)=>{flat(w,h,'#8a4a36');blots(26,w,h,4,16,'50,26,20','190,120,96',.36);specks(500,w,h,'40,20,14','220,150,120',1.8);c.globalAlpha=.95;c.strokeStyle='#fbf7ea';c.lineCap=c.lineJoin='round';c.lineWidth=3.4;for(const q of [[17,13,15,46],[16,14,31,12],[16,29,27,28],...(word('Für M.')==='Für M.'?[[35,26,35,41,40,46,46,42,47,26],[37,18,37,19],[45,17,45,18]]:[[41,27,35,32,35,41,41,46,47,41,47,32,41,27]]),[54,27,54,46],[54,33,58,27,62,28],[73,46,75,14,83,34,91,13,94,46],[99,45,99,46]]){c.beginPath();c.moveTo(q[0],q[1]);for(let i=2;i<q.length;i+=2)c.lineTo(q[i],q[i+1]);c.stroke()}c.globalAlpha=1;times(500,()=>{c.fillStyle='rgba(120,62,44,.55)';c.fillRect(r()*w,r()*h,1,1)})});
  cell('ticket',(w,h)=>{rag(c,w,h,'#e0c994',r,.3);c.strokeStyle='#7c1f1a';c.lineWidth=2;c.strokeRect(4,4,w-8,h-8);say(c,'LUMEN',w/2,15,'600 13px Cinzel,serif','#7c1f1a');say(c,'Bühneneingang',w/2,29,'11px Garamond,serif','#1c130c');write(c,'L. Crabb',22,50,8,'#14264c',1.6)});
  cell('wood',(w,h)=>{flat(w,h,'#d6c4ae');lines(320,w,h,60,220,'66,32,12','255,240,214')});
  cell('velvet',(w,h)=>{flat(w,h,'#cfc6c4');times(w*h/5,()=>{c.fillStyle='rgba('+(r()<.5?'40,20,24':'255,246,244')+','+(.05+r()*.16)+')';c.fillRect(r()*w,r()*h,1,1.5+r()*3)});blots(20,w,h,10,40,'50,24,28','255,248,244',.2)});
  cell('brass',(w,h)=>{flat(w,h,'#d8d4cb');blots(34,w,h,6,26,'74,66,40','255,250,232',.3);lines(110,w,h,3,14,'60,46,22','255,252,236',.5)});
  cell('steel',(w,h)=>{flat(w,h,'#c4c4c0');blots(40,w,h,5,26,'70,60,50','240,244,248',.3);lines(80,w,h,10,60,'50,48,46','255,255,255')});
  cell('leaf',(w,h)=>{flat(w,h,'#d8c8a0');for(let y=0;y<h;y+=1.6){c.fillStyle=r()<.5?'rgba(90,60,26,'+(.12+r()*.4)+')':'rgba(255,248,224,.4)';c.fillRect(0,y,w,.9)}});
  cell('leather',(w,h)=>{flat(w,h,'#bdb6ad');blots(40,w,h,8,34,'40,30,24','255,248,236',.24);lines(100,w,h,8,40,'30,22,18','255,248,232',.1);specks(1500,w,h,'50,40,34','255,250,240',1.4)});
  cell('labels',(w,h)=>['A. L.','M. A.','C. H.','O. V.','E. P.','J. B.','S. W.','L. M.','R. D.','H. T.','G. N.','F. K.'].forEach((t,i)=>{c.save();c.translate(i%4*w/4,Math.floor(i/4)*h/3);c.beginPath();c.rect(0,0,w/4,h/3);c.clip();flat(w/4,h/3,'#e2d3a8');blots(6,w/4,h/3,6,18,'110,76,34','255,248,222',.3);c.strokeStyle='#3a2a18';c.lineWidth=2;c.strokeRect(3,3,w/4-6,h/3-6);write(c,t,13,28,9,'#1a1610',2);c.restore()}));
  cell('wool',(w,h)=>{flat(w,h,'#c2c2c2');times(w*h/6,i=>{const x=r()*w,y=r()*h,l=2+r()*4;c.strokeStyle='rgba('+(i%2?'30,28,34':'255,255,255')+','+(.07+r()*.2)+')';c.lineWidth=.7+r()*.8;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+l,y-l*.2,x+l*.8,y-l);c.stroke()});blots(20,w,h,10,30,'40,38,46','255,255,255',.16)});
  cell('china',(w,h)=>{flat(w,h,'#eceae4');blots(20,w,h,6,24,'150,146,136','255,255,255',.18);lines(8,w,h,14,40,'110,104,94','255,255,255',.4)});
  cell('grey',(w,h)=>{flat(w,h,'#c8c8c4');blots(60,w,h,8,34,'70,72,72','250,250,246',.3);specks(2600,w,h,'44,46,46','255,255,252',2.2)});
  cell('robe',(w,h)=>{flat(w,h,'#efece2');times(w*h/9,i=>{const x=r()*w,y=r()*h;c.strokeStyle=i%2?'rgba(120,116,100,'+(.05+r()*.14)+')':'rgba(255,255,250,.3)';c.lineWidth=.8;c.beginPath();c.moveTo(x,y);i%4<2?c.lineTo(x+5,y):c.lineTo(x,y+5);c.stroke()})});
  cell('plain',()=>{});
 });
}
let made;
export class Prop extends Relic{
 constructor(){super();this.cells=cells}
 grid(nu,nv,at,{turned=false,...o}={}){
  if(turned){const f=fn=>typeof fn==='function'?(u,v)=>fn(1-u,v):fn;at=f(at);o={...o,uv:f(o.uv||((u,v)=>[u,v]))};for(const k of ['hue','finish','skip','shade'])if(o[k]!=null)o[k]=f(o[k])}
  super.grid(nu,nv,at,o);
 }
 get material(){if(!made){made=reliefSkin(sheet());made.envMapIntensity=.95}return made}
}
