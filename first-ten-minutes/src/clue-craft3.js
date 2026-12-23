import {TAU,rnd} from './carve.js';
import {painted,word} from './tongue.js';
import {Relic,reliefSkin,pen,write,sign} from './clue-craft2.js';
// Surfaces for the clues of the third case: one painted sheet with the papers of
// the station, boot leather, a choir robe, charred oak and sawn wood.
const SHEET=1024;
const cells={
 roster:[0,0,560,380],slip:[560,0,300,210],note:[860,0,164,104],names:[860,104,164,106],notice:[560,210,200,270],song:[760,210,264,350],
 leather:[0,380,280,180],robe:[280,380,280,180],lace:[560,480,200,80],
 wood:[0,560,420,100],leaf:[0,660,420,40],char:[420,560,340,140],sawn:[760,560,132,132],steel:[892,560,132,200],
 clay:[0,700,200,200],ash:[200,700,160,160],brass:[360,700,320,76],grey:[360,776,320,160],plate:[680,700,212,150],wool:[680,850,160,160],crest:[840,850,110,110],plain:[950,850,32,32]
};
// Letters the second case had no use for.
Object.assign(pen,{
 C:[.95,[.8,1.6,.5,2,.1,1.2,.2,.2,.55,0,.95,.3]],
 A:[1.1,[.05,0,.5,1.95,.85,0],[.2,.7,.75,.75]],B:[.95,[.15,1.9,.12,0],[.05,1.8,.6,2,.7,1.4,.2,1.05,.75,.9,.7,.15,.05,.02]],E:[.85,[.7,1.8,.3,1.95,.2,1.4,.5,1.05,.12,.7,.2,.05,.75,.2]],
 M:[1.4,[.05,0,.25,1.9,.6,.4,1,1.95,1.15,0,1.4,.15]],N:[1.2,[.1,0,.2,1.9,.75,.05,.95,2]],P:[.95,[.15,1.9,.12,0],[.02,1.7,.55,2.05,.8,1.5,.5,1,.15,.95]],R:[1,[.15,1.9,.12,0],[.05,1.7,.6,2,.75,1.4,.2,1,.45,.8,.8,0,1,.1]],
 T:[1,[.02,1.75,.3,1.95,.6,1.8,1,1.95],[.52,1.85,.45,.1,.2,0]],F:[.9,[.05,1.75,.4,1.95,.9,1.9],[.42,1.9,.35,.1,.1,0],[.2,1,.65,1.05]],V:[1,[.02,1.9,.35,0,.5,.1,.95,1.95]],J:[.8,[.2,1.7,.75,1.95,.55,1.6,.4,-.4,.2,-.9,.0,-.5,.8,.2]],
 v:[.8,[0,.3,.12,1,.25,0,.5,.6,.55,1,.8,.85]],j:[.5,[0,.2,.2,1,.15,-.7,-.05,-1,-.1,-.7,.5,.2],[.22,1.5,.25,1.56]],y:[.85,[0,.3,.12,1,.2,.1,.5,.4,.58,1,.45,-.7,.2,-1,.1,-.6,.85,.2]]
});
const half=(n,fn)=>{for(let i=0;i<n;i++)fn(i)};
function soft(c,x,y,rx,ry,rgb,a){
 c.save();c.translate(x,y);c.scale(rx,ry);const g=c.createRadialGradient(0,0,0,0,0,1);
 g.addColorStop(0,'rgba('+rgb+','+a+')');g.addColorStop(1,'rgba('+rgb+',0)');c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
}
// Letters set down one at a time and upright, as with the wrong hand.
export function stiff(c,text,x,y,size,ink,width){
 const r=rnd(text.length*31+7);
 for(const ch of word(text)){c.save();c.translate(x,y+(r()-.5)*size*.22);c.rotate((r()-.5)*.16);c.transform(1,.03,.36,1,0,0);x+=write(c,ch,0,0,size*(.9+r()*.22),ink,width*(.85+r()*.4))+size*.12;c.restore()}
}
// Rag paper with foxing and damp edges.
export function rag(c,w,h,base,r,k=1){
 c.fillStyle=base;c.fillRect(0,0,w,h);
 half(26*k,i=>soft(c,r()*w,r()*h,18+r()*70,14+r()*50,i%3?'128,88,40':'255,246,218',.05+r()*.14));
 half(w*h/60,i=>{c.fillStyle='rgba('+(i%2?'96,66,30':'255,250,232')+','+(.08+r()*.3)+')';c.fillRect(r()*w,r()*h,.6+r()*1.2,.6+r()*1.2)});
 half(34*k,()=>{const a=r()*2*(w+h),x=a<w?a:a<w+h?w:a<2*w+h?a-w-h:0,y=a<w?0:a<w+h?a-w:a<2*w+h?h:a-2*w-h;soft(c,x,y,14+r()*34,14+r()*34,'104,66,26',.1+r()*.18)});
}
const say=(c,t,x,y,font,ink,align='center')=>{c.font=font;c.fillStyle=ink;c.textAlign=align;c.textBaseline='middle';c.fillText(t,x,y)};
// The duty book of the night watch. Somebody has taken himself out of it with a
// ruler, twice, and nobody has signed for it.
export function dutyBook(c,w,h,r){
 rag(c,w,h,'#e6dab8',r);const ink='#1b1a22',m=w/2,rows=[
  [['Price','Brücke',1],['Holt','Revier',1],['T. Rook','Ashgrove',0],['Price','Ashgrove',1],['Tobin','Hafen',1],['Holt','Revier',1],['Marlowe','Archiv',1]],
  [['Tobin','Brücke',1],['Price','Hafen',1],['Holt','Revier',1],['T. Rook','Ashgrove',0],['Price','Ashgrove',1],['Tobin','Revier',1]]];
 for(const s of [0,1]){
  const x0=s*m+(s?26:18),x1=x0+m-44,X=[x0+6,x0+90,x1-72];
  say(c,s?'Zweite Nacht':'Erste Nacht',(x0+x1)/2,24,'500 20px Cinzel,serif',ink);
  for(const [i,t] of ['Wache','Posten','Gegenz.'].entries())say(c,t,X[i],52,'15px Garamond,serif',ink,'left');
  c.strokeStyle=ink;c.lineWidth=1.6;c.beginPath();c.moveTo(x0,63);c.lineTo(x1,63);c.stroke();
  half(10,i=>{const y=98+i*28;c.strokeStyle='rgba(74,96,110,.5)';c.lineWidth=1;c.beginPath();c.moveTo(x0,y);c.lineTo(x1,y);c.stroke()});
  c.strokeStyle='rgba(150,48,34,.7)';for(const x of [X[1]-8,X[2]-8]){c.beginPath();c.moveTo(x,42);c.lineTo(x,h-18);c.stroke()}
  rows[s].forEach(([a,b,ok],i)=>{
   const y=94+i*28;write(c,a,X[0],y,10.4,ink,1.7);write(c,b,X[1],y,10,ink,1.6);
   if(ok)write(c,i%3?'Holt':'H.',X[2]+4,y,8.6,'#3a2a5c',1.5);
   else{c.strokeStyle='#10121c';for(const d of [-9.5,-4]){c.lineWidth=2.6;c.beginPath();c.moveTo(X[0]-3,y+d+1);c.lineTo(X[2]-14,y+d);c.stroke()}}
  });
 }
 const g=c.createLinearGradient(m-50,0,m+50,0);g.addColorStop(0,'rgba(70,44,16,0)');g.addColorStop(.5,'rgba(50,30,10,.72)');g.addColorStop(1,'rgba(70,44,16,0)');c.fillStyle=g;c.fillRect(m-50,0,100,h);
 c.strokeStyle='rgba(110,64,26,.3)';c.lineWidth=4;c.beginPath();c.arc(448,318,25,0,TAU);c.stroke();
}
export function deliverySlip(c,w,h,r){
 rag(c,w,h,'#ead8a4',r);const ink='#20170d';
 c.strokeStyle=ink;c.lineWidth=2;c.strokeRect(9,9,w-18,h-18);c.lineWidth=1;c.strokeRect(13,13,w-26,h-26);
 say(c,'LIEFERSCHEIN',w/2,33,'600 23px Cinzel,serif',ink);c.fillStyle=ink;c.fillRect(26,49,w-52,1.6);
 half(4,i=>{c.fillStyle='rgba(32,23,13,.4)';c.fillRect(26,82+i*28,w-52,1)});
 const b='#1d2a4e';write(c,'40 Wachskerzen',30,77,11.5,b,1.9);write(c,'2 Kanister Lampenöl',30,105,11.5,b,1.9);
 say(c,'Nach:',28,126,'15px Garamond,serif',ink,'left');write(c,'Lagerhaus 7',74,133,12.5,b,2.2);write(c,'Kanalhafen',74,160,11,b,1.9);
 c.save();c.translate(w-70,h-31);c.rotate(-.1);c.strokeStyle='rgba(150,34,22,.85)';c.lineWidth=3;c.strokeRect(-52,-14,104,28);say(c,'BEZAHLT',0,1,'600 20px Cinzel,serif','rgba(150,34,22,.9)');c.restore();
}
export function forgedNote(c,w,h,r){
 rag(c,w,h,'#ece2c6',r,.4);c.strokeStyle='rgba(110,84,44,.4)';c.lineWidth=1.4;c.beginPath();c.moveTo(w/2,0);c.lineTo(w/2+2,h);c.stroke();
 const k=w/164,ink='#14131a';stiff(c,'Für M. V.',20*k,34*k,11.5*k,ink,2.5*k);stiff(c,'Alles bereit.',17*k,64*k,10*k,ink,2.4*k);stiff(c,'H.',116*k,91*k,12.5*k,ink,2.6*k);
}
// Copies of the lullaby, with the plan in Vey's own hand down the margin.
export function copiedSong(c,w,h,r){
 rag(c,w,h,'#e4d6b0',r);const ink='#17110a',blue='#13224a';sign(c,34,28,19,ink,1.3);say(c,'Schlaf, Kind',w/2+16,26,'500 21px Cinzel,serif',ink);
 const tune=[4,2,2,5,4,3,2,1,2,4,2,2,5,6,7,5,3,4,6,5,4,5,3,2,4,3,2,1,2,4,2,0,1,3,2,1,-1,0];let k=0;
 half(5,j=>{
  const y=72+j*45;c.strokeStyle='rgba(23,17,10,.85)';c.lineWidth=1.1;half(5,i=>{c.beginPath();c.moveTo(14,y-i*5);c.lineTo(w-14,y-i*5);c.stroke()});
  c.lineWidth=1.8;c.beginPath();c.moveTo(24,y+7);c.bezierCurveTo(30,y-30,16,y-20,22,y-8);c.bezierCurveTo(30,y+2,32,y-12,22,y-9);c.stroke();
  half(8,i=>{const p=tune[k++%tune.length],x=48+i*24,Y=y-p*2.5,up=p<4;c.save();c.translate(x,Y);c.rotate(-.35);c.beginPath();c.ellipse(0,0,3.9,2.8,0,0,TAU);c.lineWidth=1.5;c.strokeStyle=c.fillStyle=ink;k%5?c.fill():c.stroke();c.restore();c.lineWidth=1.3;c.beginPath();c.moveTo(x+(up?3.4:-3.4),Y);c.lineTo(x+(up?3.4:-3.4),Y+(up?-16:16));c.stroke();
   if(i%3===2){c.lineWidth=1;c.beginPath();c.moveTo(x+12,y);c.lineTo(x+12,y-20);c.stroke()}});
 });
 write(c,'1. das Licht',20,286,11,blue,2);write(c,'2. das Kind',20,310,11,blue,2);write(c,'3. die Glocke',20,334,11,blue,2);
 c.strokeStyle=blue;c.lineWidth=2;for(const y of [281,305]){c.beginPath();c.moveTo(130,y-2);c.lineTo(137,y+4);c.lineTo(150,y-12);c.stroke()}
 c.save();c.translate(208,302);c.lineWidth=2;c.beginPath();c.arc(0,0,19,0,TAU);c.stroke();c.fillStyle=blue;c.beginPath();c.arc(0,0,14,0,TAU);c.fill();c.restore();
}
function sheet(){
 return painted(SHEET,SHEET,c=>{
  const r=rnd(1847),cell=(id,fn)=>{const [x,y,w,h]=cells[id];c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y);fn(w,h);c.restore()};
  const blots=(n,w,h,a,b,dark,light,k=.2)=>half(n,i=>soft(c,r()*w,r()*h,a+r()*b,a*.7+r()*b*.7,i%3?dark:light,.05+r()*k));
  const specks=(n,w,h,dark,light,s=1.6)=>half(n,i=>{c.fillStyle='rgba('+(i%2?dark:light)+','+(.08+r()*.3)+')';c.fillRect(r()*w,r()*h,.6+r()*s,.6+r()*s)});
  const flat=(w,h,base)=>{c.fillStyle=base;c.fillRect(0,0,w,h)};
  c.fillStyle='#fff';c.fillRect(0,0,SHEET,SHEET);
  cell('roster',(w,h)=>dutyBook(c,w,h,r));cell('slip',(w,h)=>deliverySlip(c,w,h,r));cell('note',(w,h)=>forgedNote(c,w,h,r));cell('song',(w,h)=>copiedSong(c,w,h,r));
  cell('names',(w,h)=>['PRICE','ROOK','TOBIN'].forEach((t,i)=>{const y=i*h/3;c.fillStyle='#e3d6b2';c.fillRect(0,y,w,h/3);c.strokeStyle='#5a4a2c';c.lineWidth=3;c.strokeRect(2,y+2,w-4,h/3-4);say(c,t,w/2,y+h/6+1,'600 23px Cinzel,serif','#1c1710')}));
  cell('notice',(w,h)=>{
   rag(c,w,h,'#dccda2',r);const ink='#1a130b';say(c,'ARBEITER',w/2,34,'600 31px Cinzel,serif',ink);say(c,'GESUCHT',w/2,64,'600 31px Cinzel,serif',ink);c.fillStyle=ink;c.fillRect(24,83,w-48,2);
   ['für Nachtschicht,','Lagerhaus 7.','Guter Lohn in Silber.'].forEach((t,i)=>say(c,t,w/2,104+i*25,(i===1?'600 23px':'20px')+' Garamond,serif',ink));say(c,'Fragen verboten.',w/2,186,'600 21px Garamond,serif',ink);
   write(c,'Nate ist nicht',22,222,11,'#3c4048',1.7);write(c,'zurückgekommen.',18,250,10.6,'#3c4048',1.7);half(5,()=>soft(c,r()*w,h*(.7+r()*.3),12+r()*30,20+r()*30,'70,80,76',.2));
  });
  cell('leather',(w,h)=>{
   flat(w,h,'#bdb6ad');blots(50,w,h,8,40,'40,30,24','255,248,236',.24);
   // Creases run across, the way a boot bends.
   half(150,i=>{const x=r()*w,y=r()*h,l=8+r()*46;c.strokeStyle=i%3?'rgba(30,22,18,'+(.15+r()*.35)+')':'rgba(255,248,232,.35)';c.lineWidth=.5+r()*1.2;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+l*.3,y+r()*8-4,x+l*.7,y+r()*8-4,x+l,y+r()*4-2);c.stroke()});specks(2600,w,h,'50,40,34','255,250,240',1.4);
  });
  cell('robe',(w,h)=>{flat(w,h,'#efece2');half(w*h/9,i=>{const x=r()*w,y=r()*h;c.strokeStyle=i%2?'rgba(120,116,100,'+(.05+r()*.14)+')':'rgba(255,255,250,.3)';c.lineWidth=.8;c.beginPath();c.moveTo(x,y);i%4<2?c.lineTo(x+3+r()*4,y):c.lineTo(x,y+3+r()*4);c.stroke()});blots(18,w,h,16,40,'130,110,70','255,255,250',.12)});
  cell('lace',(w,h)=>{
   flat(w,h,'#f4efe0');c.fillStyle='#57513f';half(20,i=>{const x=5+i*10;for(const [d,q] of [[14,2.6],[26,3.2],[52,2.4]]){c.beginPath();c.arc(x+(d===26?5:0),d,q,0,TAU);c.fill()}});
   half(10,i=>{const x=10+i*20;c.beginPath();c.arc(x,40,6.4,0,TAU);c.fill();c.strokeStyle='#f4efe0';c.lineWidth=1.8;half(4,k=>{const a=k*TAU/8;c.beginPath();c.moveTo(x-7*Math.cos(a),40-7*Math.sin(a));c.lineTo(x+7*Math.cos(a),40+7*Math.sin(a));c.stroke()})});
   half(11,i=>{c.beginPath();c.arc(i*20,h+3,8,0,TAU);c.fill()});
  });
  const grain=(w,h,base,dark,n,pale=.3)=>{flat(w,h,base);half(n,i=>{const y=r()*h,x=r()*w-40,l=60+r()*220;c.strokeStyle=i%3?'rgba('+dark+','+(.1+r()*.4)+')':'rgba(255,240,214,'+(pale*.25+r()*pale)+')';c.lineWidth=.5+r()*1.7;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+l*.3,y+r()*5-2.5,x+l*.6,y+r()*5-2.5,x+l,y);c.stroke()})};
  cell('wood',(w,h)=>grain(w,h,'#d6c4ae','66,32,12',320));
  cell('leaf',(w,h)=>{flat(w,h,'#d8c8a0');for(let y=0;y<h;y+=1.6){c.fillStyle=r()<.5?'rgba(90,60,26,'+(.12+r()*.4)+')':'rgba(255,248,224,.4)';c.fillRect(0,y,w,.9)}blots(14,w,h,8,20,'90,56,20','250,240,210',.3)});
  cell('char',(w,h)=>{
   // Burnt oak breaks into small shining cushions with deep cracks between them.
   flat(w,h,'#1c1a19');for(let y=-4,H;y<h;y+=H){H=9+r()*15;for(let x=-r()*20;x<w;){const l=7+r()*r()*44,q=.12+r()*r()*.6;const g=c.createLinearGradient(0,y,0,y+H);g.addColorStop(0,'rgba(214,210,204,'+q+')');g.addColorStop(1,'rgba(90,86,84,'+q*.6+')');c.fillStyle=g;c.beginPath();const k=()=>(r()-.5)*4;c.moveTo(x+1+k()*.3,y+2+k());c.lineTo(x+l*.5,y+1+k()*.6);c.lineTo(x+l-1.5,y+2+k());c.lineTo(x+l-1.5+k()*.4,y+H-2+k());c.lineTo(x+l*.5,y+H-1+k()*.6);c.lineTo(x+1,y+H-2+k());c.fill();x+=l}}blots(24,w,h,8,30,'10,9,9','190,184,176',.4);
  });
  cell('sawn',(w,h)=>{
   // Fresh end grain: year rings from one corner, straight tooth marks over them.
   flat(w,h,'#f3d9a6');half(24,i=>{c.strokeStyle='rgba(150,92,36,'+(.2+r()*.4)+')';c.lineWidth=1+r()*1.8;c.beginPath();c.arc(w*.38,h*1.16,14+i*7.4+r()*2,0,TAU);c.stroke()});
   half(46,i=>{const y=i*h/46+r()*2;c.strokeStyle=i%2?'rgba(120,72,28,.35)':'rgba(255,250,226,.6)';c.lineWidth=.9;c.beginPath();c.moveTo(0,y);c.lineTo(w,y+5);c.stroke()});
   c.strokeStyle='#1a1512';c.lineWidth=9;c.strokeRect(0,0,w,h);half(40,i=>soft(c,i%2?r()*w:(i%4>1?w:0),i%2?(i%4>1?h:0):r()*h,8+r()*10,8+r()*10,'30,20,12',.6));
  });
  cell('steel',(w,h)=>{flat(w,h,'#c4c4c0');blots(60,w,h,5,26,'70,60,50','240,244,248',.3);half(90,i=>{const x=r()*w,y=r()*h,l=8+r()*60;c.strokeStyle=i%2?'rgba(50,48,46,.25)':'rgba(255,255,255,.25)';c.lineWidth=.5+r()*.6;c.beginPath();c.moveTo(x,y);c.lineTo(x+(r()-.5)*8,y+l);c.stroke()});half(160,i=>soft(c,r()*w,r()*h,1+r()*3,1+r()*3,i%2?'104,60,32':'50,44,40',.3))});
  cell('clay',(w,h)=>{flat(w,h,'#cfcabb');blots(70,w,h,5,18,'84,66,34','255,250,226',.36);specks(1300,w,h,'70,56,32','255,250,230',1);half(60,i=>{const x=r()*w,y=r()*h,l=8+r()*26;c.strokeStyle=i%2?'rgba(76,60,32,.25)':'rgba(255,248,222,.3)';c.lineWidth=.6+r()*1.8;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+l*.5,y+r()*4-2,x+l,y+r()*3-1.5);c.stroke()})});
  cell('ash',(w,h)=>{flat(w,h,'#bfbdb8');blots(70,w,h,3,16,'60,58,58','255,255,252',.4);specks(3000,w,h,'36,34,34','255,255,255',2)});
  cell('brass',(w,h)=>{flat(w,h,'#d8d4cb');blots(40,w,h,6,30,'74,66,40','255,250,232',.3);half(150,i=>{const x=r()*w,y=r()*h,a=r()*TAU,l=3+r()*14;c.strokeStyle=i%2?'rgba(60,46,22,.35)':'rgba(255,252,236,.55)';c.lineWidth=.5+r()*.6;c.beginPath();c.moveTo(x,y);c.lineTo(x+l*Math.cos(a),y+l*Math.sin(a));c.stroke()})});
  cell('grey',(w,h)=>{flat(w,h,'#c8c8c4');blots(70,w,h,8,34,'70,72,72','250,250,246',.3);specks(3400,w,h,'44,46,46','255,255,252',2.2)});
  cell('plate',(w,h)=>{
   flat(w,h,'#75777a');blots(40,w,h,8,40,'40,42,46','190,194,200',.3);half(50,()=>{const x=r()*w,y=r()*h,l=8+r()*50;c.strokeStyle='rgba(210,214,220,'+(.08+r()*.2)+')';c.lineWidth=.6+r();c.beginPath();c.moveTo(x,y);c.lineTo(x+l,y-l*.7);c.stroke()});
   // Cut with the point of a knife: every line twice, never quite closed.
   for(const [d,a] of [[1.8,'rgba(12,12,16,.9)'],[0,'#fffdf4'],[-1.4,'rgba(255,250,236,.55)']]){
    c.save();c.translate(w/2+d,h/2+d);c.strokeStyle=a;c.lineWidth=2.6;const q=rnd(5);
    half(2,()=>{c.beginPath();half(29,i=>{const t=i*TAU/27+.4,R=60+q()*2.6;c[i?'lineTo':'moveTo'](R*Math.cos(t),R*Math.sin(t))});c.stroke();for(const s of [-1,1]){c.beginPath();half(9,i=>{const t=i/4-1;c[i?'lineTo':'moveTo'](t*52+q()*2,s*(1-t*t)*26+q()*2.4)});c.stroke()}});
    c.lineWidth=2.2;for(const R of [15,6]){c.beginPath();half(13,i=>{const t=i*TAU/11;c[i?'lineTo':'moveTo']((R+q()*1.6)*Math.cos(t),(R+q()*1.6)*Math.sin(t))});c.stroke()}half(12,i=>{const t=i*TAU/12;c.beginPath();c.moveTo(8*Math.cos(t),8*Math.sin(t));c.lineTo(14*Math.cos(t),14*Math.sin(t));c.stroke()});c.restore();
   }
  });
  cell('wool',(w,h)=>{flat(w,h,'#c2c2c2');half(w*h/5,i=>{const x=r()*w,y=r()*h,l=2+r()*4;c.strokeStyle=i%2?'rgba(30,32,40,'+(.08+r()*.2)+')':'rgba(255,255,255,'+(.06+r()*.2)+')';c.lineWidth=.7+r()*.8;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+l,y-l*.2,x+l*.8,y-l);c.stroke()});blots(20,w,h,10,30,'40,42,54','255,255,255',.16)});
  // The choir's mark, as struck into silver and buttons.
  cell('crest',(w,h)=>{flat(w,h,'#b4b6b8');for(const [d,k] of [[1.4,'#fff'],[0,'#34383e']])sign(c,w/2+d,h/2+d,w*.45,k,1.25)});
  cell('plain',()=>{});
 });
}
let made;
export class Trace extends Relic{
 constructor(){super();this.cells=cells}
 // Shadows need the front of a surface outside. 'turned' is for grids whose
 // natural direction runs the other way round.
 grid(nu,nv,at,{turned=false,...o}={}){
  if(turned){const f=fn=>typeof fn==='function'?(u,v)=>fn(1-u,v):fn;at=f(at);o={...o,uv:f(o.uv||((u,v)=>[u,v]))};for(const k of ['hue','finish','skip','shade'])if(o[k]!=null)o[k]=f(o[k])}
  super.grid(nu,nv,at,o);
 }
 get material(){if(!made){made=reliefSkin(sheet());made.envMapIntensity=.85}return made}
}
