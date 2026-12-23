import * as T from 'three';
import {PI,TAU,Carve,color,rnd,clamp} from './carve.js';
import {painted,word} from './tongue.js';
import {Mold,steady} from './clue-craft.js';
// Surfaces for the clues of the second case. One painted sheet holds all the
// lettering, paper, cloth, wood and metal, and one material wears it.
const SHEET=1024;
const cells={
 hymn:[0,0,376,500],stone:[376,0,328,440],cloth:[704,0,192,192],clay:[896,0,128,192],wood:[704,192,320,84],brass:[704,276,320,76],
 note:[704,352,148,148],coin:[852,352,96,96],plain:[952,352,32,32],eye:[852,448,52,52],leaf:[904,448,120,52],
 book:[0,500,448,304],lid:[448,500,448,288],bark:[896,500,128,288],linen:[0,804,440,160],front:[440,804,420,100],grey:[440,904,420,120],steel:[860,804,164,220]
};
const mix=(a,b,k)=>a+(b-a)*k;
function soft(c,x,y,rx,ry,rgb,a){
 c.save();c.translate(x,y);c.scale(rx,ry);const g=c.createRadialGradient(0,0,0,0,0,1);
 g.addColorStop(0,'rgba('+rgb+','+a+')');g.addColorStop(1,'rgba('+rgb+',0)');c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
}
// The sign of the Veys: an open eye in two circles with rays, as in the wax of case 1.
export function sign(c,x,y,r,ink,w=1){
 c.save();c.translate(x,y);c.scale(r,r);c.strokeStyle=c.fillStyle=ink;c.lineCap='round';
 const arc=(q,l)=>{c.lineWidth=l*w;c.beginPath();c.arc(0,0,q,0,TAU);c.stroke()};
 arc(.95,.07);arc(.83,.03);
 for(let i=0;i<16;i++){const a=(i+.5)*TAU/16,s=Math.sin(a),k=Math.cos(a),q=Math.abs(k)>.55?.44:.62;c.lineWidth=.04*w;c.beginPath();c.moveTo(s*q,k*q);c.lineTo(s*.76,k*.76);c.stroke()}
 c.lineWidth=.075*w;c.beginPath();c.moveTo(-.66,0);c.quadraticCurveTo(0,-.62,.66,0);c.quadraticCurveTo(0,.62,-.66,0);c.stroke();
 arc(.2,.07);c.beginPath();c.arc(0,0,.1,0,TAU);c.fill();c.restore();
}
// Handwriting. Every letter is one pen stroke on a grid where 1 is the height
// of an n, and flows into the next.
export const pen={
 a:[.9,[.55,.85,.3,1,.08,.6,.12,.15,.3,0,.5,.3,.6,1,.6,.2,.75,0,.9,.15]],b:[.75,[0,.2,.25,1.6,.2,2,.1,1.6,.1,.2,.3,0,.5,.3,.45,.8,.3,.95,.75,.75]],
 c:[.6,[.42,.8,.28,1,.08,.6,.14,.1,.32,0,.6,.2]],d:[.9,[.55,.85,.3,1,.08,.6,.12,.15,.3,0,.5,.3,.64,2,.6,.2,.75,0,.9,.15]],
 e:[.65,[0,.2,.4,.55,.42,.85,.25,1,.08,.65,.12,.2,.32,0,.65,.2]],f:[.62,[0,.2,.38,1.6,.3,2.1,.17,1.8,.13,-.5,.03,-.9,.1,-.3,.62,.2],[-.06,.95,.42,1.02]],
 g:[.8,[.55,.85,.3,1,.08,.6,.15,.1,.35,.05,.55,.5,.58,1,.5,-.7,.3,-1,.1,-.75,.8,.2]],h:[.9,[0,.2,.28,1.6,.2,2,.1,1.5,.1,0,.2,.7,.4,1,.56,.8,.56,.2,.7,0,.9,.15]],
 i:[.5,[0,.1,.17,1,.17,.15,.32,0,.5,.15],[.2,1.5,.23,1.56]],k:[.8,[0,.2,.28,1.6,.2,2,.1,1.5,.1,0,.2,.6,.45,.95,.4,.6,.2,.5,.5,0,.8,.15]],
 l:[.5,[0,.2,.3,1.6,.22,2,.1,1.5,.12,.3,.28,0,.5,.15]],m:[1.3,[0,.2,.1,1,.1,0,.2,.75,.38,1,.5,.8,.5,0,.6,.75,.78,1,.92,.8,.92,.2,1.05,0,1.3,.15]],
 n:[.9,[0,.2,.12,1,.12,0,.2,.7,.42,1,.58,.8,.58,.2,.72,0,.9,.15]],o:[.75,[.35,1,.1,.7,.1,.25,.3,0,.52,.3,.5,.8,.35,1,.5,.85,.75,.85]],
 p:[.8,[0,.2,.12,1,.1,-.9,.15,.7,.35,1,.52,.6,.4,.1,.2,.05,.8,.15]],r:[.62,[0,.2,.14,1,.14,0,.2,.65,.38,.98,.52,.88,.62,.6]],
 s:[.62,[0,.1,.3,1.1,.42,.7,.45,.3,.25,0,.05,.14,.62,.12]],t:[.55,[0,.2,.2,1.6,.2,.2,.35,0,.55,.15],[-.05,1.1,.45,1.17]],
 u:[.9,[0,.2,.12,1,.12,.25,.3,0,.55,.2,.62,1,.62,.2,.78,0,.9,.15]],w:[1.1,[0,.3,.1,1,.15,.2,.3,0,.5,.3,.55,1,.58,.2,.75,0,.92,.4,.92,1,1.1,.85]],
 z:[.7,[0,.85,.15,1,.5,.95,.1,.05,.35,.1,.7,.1]],D:[1.05,[.2,1.9,.2,0,.6,.1,.85,.9,.6,1.7,.1,1.9]],G:[1,[.8,1.6,.5,2,.15,1.2,.25,.2,.6,0,.8,.8,.5,.85]],
 H:[1.1,[.15,1.9,.12,0],[.78,1.9,.74,0],[.12,.95,.78,1]],K:[1,[.15,1.9,.12,0],[.78,1.9,.15,.9,.4,.9,.8,0,1,.1]],L:[1,[.1,1.5,.35,2,.45,1.6,.25,.4,.02,.1,.2,-.05,.6,.15,1,.05]],
 S:[.9,[.72,1.6,.45,2,.2,1.55,.5,1,.6,.4,.3,0,0,.3]],W:[1.35,[.05,1.9,.25,0,.6,1.4,.8,0,1.2,1.9]],
 0:[.8,[.4,1.6,.1,1.1,.12,.4,.38,0,.65,.5,.62,1.2,.4,1.6]],1:[.6,[.1,1.2,.35,1.6,.3,0]],2:[.8,[.1,1.3,.35,1.6,.6,1.2,.1,.05,.3,.1,.7,.05]],3:[.75,[.1,1.5,.4,1.6,.5,1.2,.25,.9,.55,.6,.4,.05,.05,.15]],
 4:[.8,[.4,1.6,.08,.6,.65,.62],[.45,1.1,.42,0]],5:[.8,[.6,1.6,.2,1.55,.15,.95,.5,.9,.55,.35,.3,0,.05,.15]],6:[.8,[.55,1.6,.15,.9,.12,.3,.35,0,.58,.4,.4,.75,.15,.5]],7:[.75,[.05,1.5,.6,1.6,.25,0]],
 8:[.8,[.5,1.4,.3,1.6,.15,1.25,.55,.5,.35,0,.1,.35,.5,1.1,.5,1.4]],9:[.8,[.55,1.2,.3,1.6,.12,1.1,.3,.8,.55,1.2,.45,0]],
 Y:[.95,[.08,1.9,.4,1.15,.5,1],[.92,1.9,.5,1,.3,0]],"'":[.32,[.2,2,.12,1.55]],
 '.':[.4,[.12,.05,.15,.02]],',':[.45,[.17,.1,.05,-.35]],'-':[.6,[.1,.6,.5,.62]],' ':[.55]
};
export function write(c,text,x,y,size,ink,width=1.5){
 text=word(text);
 const r=rnd(text.length*77+size);let at=0;c.save();c.translate(x,y);c.transform(1,-.03,-.3,1,0,0);c.strokeStyle=ink;c.lineCap=c.lineJoin='round';
 let last=null;
 const stroke=p=>{
  for(const [w,dx,k] of [[width,0,1],[width*.6,width*.35,.75]]){
   c.lineWidth=w;c.globalAlpha=k;c.beginPath();c.moveTo(p[0]+dx,p[1]);
   for(let i=2;i<p.length-2;i+=2)c.quadraticCurveTo(p[i]+dx,p[i+1],(p[i]+p[i+2])/2+dx,(p[i+1]+p[i+3])/2);
   c.lineTo(p.at(-2)+dx,p.at(-1));c.stroke();
  }
 };
 for(const ch of text){
  const plain={ü:'u',ä:'a',ö:'o'}[ch]||ch,[w,...strokes]=pen[plain]||pen[' '],lift=(r()-.5)*.13,big=.94+r()*.12;
  strokes.forEach((s,i)=>{
   const p=s.map((v,j)=>j%2?-(v*big+lift)*size:(at+v)*size);
   stroke(!i&&last&&/[a-z]/.test(plain)?[...last,...p]:p);
   if(!i)last=/[A-Za-z]/.test(plain)?p.slice(-2):null;
  });
  if(!strokes.length)last=null;
  if(plain!==ch)for(const d of [.2,.55])stroke([(at+d)*size,-1.5*size,(at+d+.03)*size,-1.56*size]);
  at+=w+.04;
 }
 c.restore();return at*size;
}
function sheet(){
 return painted(SHEET,SHEET,c=>{
  const r=rnd(1846);
  const cell=(id,fn)=>{const [x,y,w,h]=cells[id];c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y);fn(w,h);c.restore()};
  const blots=(n,w,h,a,b,dark,light,k=.2)=>{for(let i=0;i<n;i++)soft(c,r()*w,r()*h,a+r()*b,a*.7+r()*b*.7,i%3?dark:light,.05+r()*k)};
  const specks=(n,w,h,dark,light,s=1.6)=>{for(let i=0;i<n;i++){c.fillStyle='rgba('+(i%2?dark:light)+','+(.08+r()*.3)+')';c.fillRect(r()*w,r()*h,.6+r()*s,.6+r()*s)}};
  const middle=()=>{c.textAlign='center';c.textBaseline='middle'};
  c.fillStyle='#fff';c.fillRect(0,0,SHEET,SHEET);
  const old=(w,h,base)=>{
   // Rag paper: fibres, foxing, damp from the edges.
   c.fillStyle=base;c.fillRect(0,0,w,h);blots(26,w,h,18,70,'128,88,40','255,246,218',.16);specks(w*h/60,w,h,'96,66,30','255,250,232',1.2);
   for(let i=0;i<34;i++){const a=r()*2*(w+h),x=a<w?a:a<w+h?w:a<2*w+h?a-w-h:0,y=a<w?0:a<w+h?a-w:a<2*w+h?h:a-2*w-h;soft(c,x,y,14+r()*34,14+r()*34,'104,66,26',.12+r()*.2)}
  };
  cell('hymn',(w,h)=>{
   old(w,h,'#e6d6ac');const ink='#150e08';middle();c.fillStyle=ink;
   sign(c,w/2,30,23,ink,1.35);
   c.font='500 24px Cinzel,serif';c.lineWidth=.7;c.strokeStyle=ink;for(const [t,y] of [['Schlaf, Kind,',71],['das Wasser wacht',97]]){c.fillText(t,w/2,y);c.strokeText(t,w/2,y)}
   c.font='15px Garamond,serif';c.fillText('Wiegenlied',w/2,117);c.lineWidth=1.4;c.beginPath();c.moveTo(w/2-82,118);c.lineTo(w/2-44,118);c.moveTo(w/2+44,118);c.lineTo(w/2+82,118);c.stroke();
   // Four lines of the lullaby in three-four time. Numbers are steps on the
   // staff from its lowest line, the letter says how long the note is.
   const lines=[['4q 2q 2q|5h 4q|3q 2q 1q|2h.',['Schlaf,','Kind,','das','Was','-','ser','wacht,']],['4q 2q 2q|5h 6q|7q 5q 3q|4h.',['schlaf','im','Lam','-','pen','-','schein.']],['6q 5e 4e 5q|3h 2q|4q 3e 2e 1q|2h.',['Leis','kommt','die','Flut','in','der','Nacht,']],['4q 2q 0q|1h 3q|2q 1q -1q|0h.',['trägt','dich','im','Traum','zu','mir','heim.']]];
   lines.forEach(([tune,words],k)=>{
    const y0=165+k*66,s=6.8,x0=22,x1=w-22;c.strokeStyle='rgba(21,14,8,.95)';c.lineWidth=1.3;
    for(let i=0;i<5;i++){c.beginPath();c.moveTo(x0,y0-i*s);c.lineTo(x1,y0-i*s);c.stroke()}
    // Treble clef.
    c.lineWidth=2;c.strokeStyle=ink;c.beginPath();c.moveTo(x0+13,y0-s);c.bezierCurveTo(x0+5,y0-s*.4,x0+4,y0-s*2.4,x0+13,y0-s*2.2);c.bezierCurveTo(x0+24,y0-s*1.8,x0+20,y0+s*.5,x0+11,y0);c.bezierCurveTo(x0-2,y0-s*.8,x0+3,y0-s*2.9,x0+12,y0-s*3.9);c.bezierCurveTo(x0+20,y0-s*5,x0+14,y0-s*6.6,x0+10,y0-s*5);c.lineTo(x0+15,y0+s*1.3);c.quadraticCurveTo(x0+12,y0+s*2.1,x0+8,y0+s*1.5);c.stroke();
    if(!k){c.font='700 17px Garamond,serif';c.fillStyle=ink;c.fillText('3',x0+31,y0-s*3);c.fillText('4',x0+31,y0-s)}
    const bars=tune.split('|').map(b=>b.split(' ')),from=x0+(k?30:44),step=(x1-from)/bars.reduce((n,b)=>n+b.length+.55,0);let x=from,held=null;
    bars.forEach(b=>{
     for(const n of b){
      const p=parseInt(n),long=n.includes('h'),short=n.includes('e'),X=x+step*.5,Y=y0-p*s/2,up=p<4;
      c.save();c.translate(X,Y);c.rotate(-.35);c.beginPath();c.ellipse(0,0,s*.74,s*.53,0,0,TAU);c.lineWidth=2;c.strokeStyle=c.fillStyle=ink;long?c.stroke():c.fill();c.restore();
      const sx=X+(up?1:-1)*s*.58,ey=Y-(up?1:-1)*s*3.1;c.lineWidth=1.7;c.beginPath();c.moveTo(sx,Y);c.lineTo(sx,ey);c.stroke();
      if(p<0||p>9){c.beginPath();c.moveTo(X-s,Y);c.lineTo(X+s,Y);c.stroke()}
      if(n.endsWith('.')){c.beginPath();c.arc(X+s*1.3,Y-s*.3,1.5,0,TAU);c.fill()}
      if(short){if(held){c.lineWidth=3;c.beginPath();c.moveTo(held[0],held[1]);c.lineTo(sx,ey);c.stroke();held=null}else held=[sx,ey]}
      x+=step;
     }
     x+=step*.35;c.lineWidth=1.2;c.beginPath();c.moveTo(x,y0);c.lineTo(x,y0-4*s);c.stroke();x+=step*.2;
    });
    if(k===3){c.lineWidth=3.4;c.beginPath();c.moveTo(x1-1.5,y0);c.lineTo(x1-1.5,y0-4*s);c.stroke()}
    c.font='15px Garamond,serif';c.fillStyle=ink;words.forEach((t,i)=>c.fillText(t,x0+34+(x1-x0-52)*i/(words.length-1),y0+20));
   });
   write(c,'für L., bis du',48,436,15.5,'#101c3c',2.5);write(c,'wieder singst',76,477,15.5,'#101c3c',2.5);
   soft(c,262,452,7,5,'16,28,60',.6);soft(c,271,459,3,3,'16,28,60',.7);
   // Fire has eaten the lower corner.
   for(let i=0;i<60;i++){const a=PI+r()*PI/2,d=60+r()*46;soft(c,w+Math.cos(a)*d,h+Math.sin(a)*d,14+r()*16,14+r()*16,i%2?'20,12,6':'74,40,14',.5)}
   c.fillStyle='#0c0907';c.beginPath();c.moveTo(w,h-96);for(let i=0;i<=14;i++){const a=-PI/2-i*PI/28,d=70+r()*16;c.lineTo(w+Math.cos(a)*d,h+Math.sin(a)*d)}c.lineTo(w,h);c.fill();
  });
  cell('stone',(w,h)=>{
   c.fillStyle='#b9bbb8';c.fillRect(0,0,w,h);blots(60,w,h,10,50,'70,74,74','244,246,240',.24);specks(6200,w,h,'48,50,50','255,255,250',2.2);
   for(let i=0;i<26;i++){const x=r()*w;soft(c,x,r()*h,3+r()*7,40+r()*90,'46,52,48',.16)}
   // Letters are cut: a dark floor, a lit lower lip.
   const cut=(fn)=>{for(const [dx,dy,s] of [[1.3,1.9,'rgba(255,255,246,.75)'],[-.6,-.9,'rgba(20,22,24,.7)'],[0,0,'#34373a']]){c.save();c.translate(dx,dy);c.fillStyle=c.strokeStyle=s;fn();c.restore()}};
   middle();
   cut(()=>{
    // A daisy above the name, eight petals like the medallion.
    for(let i=0;i<8;i++){c.save();c.translate(w/2,92);c.rotate(i*TAU/8);c.beginPath();c.ellipse(0,-22,6.5,15,0,0,TAU);c.fill();c.restore()}
    c.beginPath();c.arc(w/2,92,5,0,TAU);c.fill();c.lineWidth=2.5;c.beginPath();c.arc(w/2,92,46,0,TAU);c.stroke();
    c.font='600 50px Cinzel,serif';c.fillText('Lilian',w/2,186);c.fillText('Vey',w/2,240);
    c.font='600 34px Cinzel,serif';c.fillText('7 Jahre',w/2,304);
    c.lineWidth=2.5;c.beginPath();c.moveTo(w/2-92,274);c.lineTo(w/2-14,274);c.moveTo(w/2+14,274);c.lineTo(w/2+92,274);c.stroke();c.beginPath();c.arc(w/2,274,3.5,0,TAU);c.fill();
   });
   for(let i=0;i<5;i++){let x=r()*w,y=h*(.35+r()*.6);c.strokeStyle='rgba(30,32,32,.6)';c.lineWidth=1.2;c.beginPath();c.moveTo(x,y);for(let j=0;j<8;j++){x+=(r()-.5)*24;y+=4+r()*12;c.lineTo(x,y)}c.stroke()}
   // Rain has eaten at the lower half, lichen sits on what is left.
   for(let i=0;i<16;i++)soft(c,r()*w,h*(.72+r()*.3),16+r()*36,8+r()*20,'120,124,120',.4);
   for(let i=0;i<30;i++){const x=r()*w,y=r()*h;for(let j=0;j<16;j++){const a=r()*TAU,d=r()*13;soft(c,x+Math.cos(a)*d,y+Math.sin(a)*d,1.5+r()*3,1.5+r()*3,i%2?'196,190,140':'108,122,84',.4)}}
  });
  const weave=(w,h,base,strong)=>{
   c.fillStyle=base;c.fillRect(0,0,w,h);
   for(let i=0;i<w*h/7;i++){const x=r()*w,y=r()*h,l=1.5+r()*3,k=r();c.strokeStyle=k<.5?'rgba(56,48,36,'+(.08+.2*r())*strong+')':'rgba(255,250,234,'+(.06+.18*r())*strong+')';c.lineWidth=.7+r()*.8;c.beginPath();c.moveTo(x,y);k<.75?c.lineTo(x+l,y-l):c.lineTo(x+l*.3,y+l);c.stroke()}
  };
  cell('cloth',(w,h)=>{weave(w,h,'#c6c0b4',.7);blots(26,w,h,10,34,'60,50,36','250,244,226',.2)});
  cell('clay',(w,h)=>{
   c.fillStyle='#cfcabb';c.fillRect(0,0,w,h);blots(60,w,h,5,18,'84,66,34','255,250,226',.34);specks(900,w,h,'70,56,32','255,250,230',.9);
   // Smears where the steel slid through, a few grit stones.
   for(let i=0;i<70;i++){const x=r()*w,y=r()*h,l=8+r()*26;c.strokeStyle=i%2?'rgba(76,60,32,.22)':'rgba(255,248,222,.3)';c.lineWidth=.6+r()*1.8;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+l*.5,y+r()*4-2,x+l,y+r()*3-1.5);c.stroke()}
   for(let i=0;i<7;i++){c.fillStyle='rgba(70,56,34,.55)';c.beginPath();c.ellipse(r()*w,r()*h,.8+r()*1.4,.8+r(),r()*3,0,TAU);c.fill()}
  });
  const grain=(w,h,base,dark,n,pale=.3)=>{
   c.fillStyle=base;c.fillRect(0,0,w,h);
   for(let i=0;i<n;i++){const y=r()*h,x=r()*w-40,l=60+r()*220;c.strokeStyle=i%3?'rgba('+dark+','+(.1+r()*.4)+')':'rgba(255,240,214,'+(pale*.25+r()*pale)+')';c.lineWidth=.5+r()*1.7;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+l*.3,y+r()*5-2.5,x+l*.6,y+r()*5-2.5,x+l,y);c.stroke()}
   for(let i=0;i<5;i++){const x=r()*w,y=r()*h;for(let j=1;j<4;j++){c.strokeStyle='rgba('+dark+',.5)';c.lineWidth=1;c.beginPath();c.ellipse(x,y,j*4.5,j*2,0,0,TAU);c.stroke()}}
  };
  cell('wood',(w,h)=>grain(w,h,'#d6c4ae','66,32,12',260));
  cell('bark',(w,h)=>{c.translate(w,0);c.rotate(PI/2);grain(h,w,'#cfc8bc','70,62,54',200);for(let i=0;i<26;i++){const x=r()*h,y=r()*w;c.strokeStyle='rgba(28,24,20,.6)';c.lineWidth=.7+r()*1.1;c.beginPath();c.moveTo(x,y);c.lineTo(x+20+r()*90,y+r()*4-2);c.stroke()}});
  cell('brass',(w,h)=>{
   c.fillStyle='#d8d4cb';c.fillRect(0,0,w,h);blots(40,w,h,6,30,'74,66,40','255,250,232',.3);
   for(let i=0;i<150;i++){const x=r()*w,y=r()*h,a=r()*TAU,l=3+r()*14;c.strokeStyle=i%2?'rgba(60,46,22,.35)':'rgba(255,252,236,.55)';c.lineWidth=.5+r()*.6;c.beginPath();c.moveTo(x,y);c.lineTo(x+l*Math.cos(a),y+l*Math.sin(a));c.stroke()}
   for(let i=0;i<12;i++)soft(c,r()*w,r()*h,4+r()*7,3+r()*5,'50,92,74',.5);
  });
  cell('steel',(w,h)=>{
   c.fillStyle='#c4c4c0';c.fillRect(0,0,w,h);blots(70,w,h,5,26,'76,58,42','240,244,248',.34);
   for(let i=0;i<110;i++){const x=r()*w,y=r()*h,l=8+r()*60;c.strokeStyle=i%2?'rgba(70,66,62,.16)':'rgba(255,255,255,.2)';c.lineWidth=.5+r()*.6;c.beginPath();c.moveTo(x,y);c.lineTo(x+(r()-.5)*8,y+l);c.stroke()}
   for(let i=0;i<300;i++)soft(c,r()*w,r()*h,1+r()*4,1+r()*4,i%2?'104,60,32':'60,50,42',.2);
  });
  cell('grey',(w,h)=>{c.fillStyle='#c8c8c4';c.fillRect(0,0,w,h);blots(70,w,h,8,34,'70,72,72','250,250,246',.3);specks(5000,w,h,'44,46,46','255,255,252',2.2)});
  cell('note',(w,h)=>{old(w,h,'#ded0aa');sign(c,w/2,h/2,46,'#173d40',1.15);c.strokeStyle='rgba(90,66,30,.45)';c.lineWidth=1.4;for(const k of [.18,.82]){c.beginPath();c.moveTo(0,h*k);c.lineTo(w,h*k+3);c.stroke()}});
  cell('coin',(w,h)=>{
   c.fillStyle='#c9cbcc';c.fillRect(0,0,w,h);const m=w/2;c.lineWidth=4;c.strokeStyle='#fff';c.beginPath();c.arc(m,m,m-4,0,TAU);c.stroke();c.lineWidth=1.6;c.strokeStyle='#4e545a';c.beginPath();c.arc(m,m,m-8,0,TAU);c.stroke();
   for(let i=0;i<36;i++){const a=i*TAU/36;c.fillStyle='#fff';c.beginPath();c.arc(m+Math.cos(a)*(m-11.5),m+Math.sin(a)*(m-11.5),1.1,0,TAU);c.fill()}
   // A crowned lamp, struck this year and never spent.
   c.fillStyle='#fff';c.strokeStyle='#4e545a';c.lineWidth=1.6;const shape=p=>{c.beginPath();p.forEach(([x,y],i)=>c[i?'lineTo':'moveTo'](m+x,m+y));c.closePath();c.fill();c.stroke()};
   shape([[-11,-7],[11,-7],[7,16],[-7,16]]);shape([[-14,-7],[0,-17],[14,-7]]);shape([[-9,-18],[-11,-28],[-4,-23],[0,-30],[4,-23],[11,-28],[9,-18]]);c.fillRect(m-9,m+17,18,4);
  });
  cell('plain',()=>{});
  cell('eye',(w,h)=>{
   c.fillStyle='#fff4da';c.fillRect(0,0,w,h);c.translate(w/2,h/2);c.strokeStyle=c.fillStyle='#2a1a08';c.lineWidth=2.6;
   c.beginPath();c.moveTo(-19,0);c.quadraticCurveTo(0,-19,19,0);c.quadraticCurveTo(0,19,-19,0);c.stroke();c.beginPath();c.arc(0,0,5.4,0,TAU);c.fill();c.lineWidth=2;for(const a of [-.7,0,.7])for(const e of [0,PI]){c.beginPath();c.moveTo(Math.sin(a+e)*14,-Math.cos(a+e)*14);c.lineTo(Math.sin(a+e)*21,-Math.cos(a+e)*21);c.stroke()}
  });
  cell('leaf',(w,h)=>{
   // Edges of a stack of pages.
   c.fillStyle='#d8c8a0';c.fillRect(0,0,w,h);for(let y=0;y<h;y+=1.6){c.fillStyle=r()<.5?'rgba(90,60,26,'+(.12+r()*.4)+')':'rgba(255,248,224,.4)';c.fillRect(0,y,w,.9)}blots(12,w,h,8,20,'90,56,20','250,240,210',.3);
  });
  cell('book',(w,h)=>{
   old(w,h,'#e4d5ae');const ink='#2a2016',half=w/2;middle();
   for(const side of [0,1]){
    const x0=side*half+(side?20:14),x1=x0+half-34;
    c.fillStyle=ink;c.font='500 17px Cinzel,serif';c.fillText(side?'Ausgaben':'Einnahmen',(x0+x1)/2,22);
    c.font='14px Garamond,serif';c.fillText(side?'Wiederaufbau der Kapelle':'aus Kerzen, das Stück 1 d.',(x0+x1)/2,40);
    c.lineWidth=1;for(let i=0;i<12;i++){const y=66+i*18.6;c.strokeStyle='rgba(74,96,110,.5)';c.beginPath();c.moveTo(x0,y);c.lineTo(x1,y);c.stroke()}
    c.strokeStyle='rgba(150,48,34,.75)';for(const x of [x0+40,x1-46,x1-22]){c.beginPath();c.moveTo(x,50);c.lineTo(x,h-14);c.stroke()}
    c.strokeStyle=ink;c.lineWidth=1.6;c.beginPath();c.moveTo(x0,51);c.lineTo(x1,51);c.stroke();
    const rows=side?[['2.','Steine','11','4'],['4.','Kalk','3','-'],['7.','Holz','9','8'],['9.','Lehm','1','2'],['12.','Glas','8','-'],['15.','Dach','5','6'],['18.','Steine','2','7']]:
     [['1.','Kerzen 48','4','-'],['2.','Kerzen 31','2','7'],['5.','Kerzen 60','5','-'],['8.','Kerzen 54','4','6'],['9.','Kerzen 72','6','-'],['11.','Kerzen 39','3','3'],['14.','Kerzen 66','5','6'],['17.','Kerzen 80','6','8'],['18.','Kerzen 45','3','9']];
    rows.forEach(([d,t,a,b],i)=>{const y=64+i*18.6;write(c,d,x0+8,y,7.2,ink,1.25);write(c,t,x0+47,y,7.6,ink,1.3);write(c,a,x1-41,y,7.2,ink,1.25);write(c,b,x1-15,y,7.2,ink,1.25)});
    // Both sides add up to the same sum: every coin went into the chapel.
    const y=66+rows.length*18.6;c.strokeStyle='#8e2c1e';c.lineWidth=1.8;c.beginPath();c.moveTo(x1-52,y+2);c.lineTo(x1,y+2);c.moveTo(x1-52,y+5);c.lineTo(x1,y+5);c.stroke();
    write(c,'41',x1-44,y+22,8,'#8e2c1e',1.5);write(c,'3',x1-15,y+22,8,'#8e2c1e',1.5);
   }
   const g=c.createLinearGradient(half-46,0,half+46,0);g.addColorStop(0,'rgba(70,44,16,0)');g.addColorStop(.5,'rgba(50,30,10,.7)');g.addColorStop(1,'rgba(70,44,16,0)');c.fillStyle=g;c.fillRect(half-46,0,92,h);
   for(const [x,y] of [[70,250],[392,268]]){c.strokeStyle='rgba(120,74,30,.35)';c.lineWidth=3;c.beginPath();c.arc(x,y,20,0,TAU);c.stroke()}
   soft(c,176,262,16,11,'250,240,206',.9);
  });
  // Gold wire let into red wood: scrolls, stars and a frame.
  const inlay=(w,h)=>{c.strokeStyle='#ffd98a';c.lineCap='round';c.lineWidth=2;c.strokeRect(12,12,w-24,h-24);c.lineWidth=1;c.strokeRect(17,17,w-34,h-34)};
  const scroll=(x,y,sx,sy)=>{
   c.save();c.translate(x,y);c.scale(sx,sy);c.lineWidth=2;c.beginPath();c.moveTo(0,0);c.bezierCurveTo(24,-26,54,-22,62,-2);c.bezierCurveTo(66,12,48,18,44,6);c.bezierCurveTo(42,-4,54,-4,53,4);c.moveTo(22,-13);c.bezierCurveTo(40,4,34,26,16,26);c.bezierCurveTo(4,26,4,12,14,13);c.moveTo(62,-2);c.bezierCurveTo(78,-22,98,-20,108,-8);c.stroke();
   for(const [a,b] of [[116,-4],[30,-32],[76,8]]){c.beginPath();c.moveTo(a-6,b);c.lineTo(a,b-6);c.lineTo(a+6,b);c.lineTo(a,b+6);c.closePath();c.stroke()}c.restore();
  };
  cell('lid',(w,h)=>{
   grain(w,h,'#6b3220','26,8,4',520,.12);blots(24,w,h,20,60,'18,5,2','170,84,50',.24);inlay(w,h);
   const x=w/2,y=112,gold='#ffd98a';c.fillStyle='rgba(34,12,6,.8)';c.beginPath();c.arc(x,y,72,0,TAU);c.fill();
   c.strokeStyle=gold;c.lineWidth=4;c.beginPath();c.arc(x,y,72,0,TAU);c.stroke();c.lineWidth=1.4;c.beginPath();c.arc(x,y,63,0,TAU);c.stroke();
   for(let i=0;i<8;i++){c.save();c.translate(x,y);c.rotate(i*TAU/8);c.lineWidth=2.2;c.beginPath();c.moveTo(0,-14);c.quadraticCurveTo(17,-36,0,-60);c.quadraticCurveTo(-17,-36,0,-14);c.stroke();c.lineWidth=1;c.beginPath();c.moveTo(0,-20);c.lineTo(0,-52);c.stroke();c.restore()}
   sign(c,x,y,17,gold,1.5);
   for(const s of [-1,1]){scroll(x+s*84,72,s,1);scroll(x+s*84,150,s,-1)}
   // The engraving. Two lines, so that it can be read from the altar step.
   middle();for(const [d,col] of [[1.6,'rgba(28,8,4,.95)'],[0,'#ffe2a0']]){c.fillStyle=col;c.font='600 29px Cinzel,serif';c.fillText('Komm zurück zu mir,',x+d*.6,h-72+d);c.font='600 31px Cinzel,serif';c.fillText('Lilian.',x+d*.6,h-36+d)}
  });
  cell('front',(w,h)=>{
   grain(w,h,'#6b3220','26,8,4',300,.12);blots(16,w,h,14,40,'18,5,2','170,84,50',.24);c.strokeStyle='#ffd98a';
   for(const s of [-1,1]){c.save();c.translate(w/2+s*116,h/2);c.lineWidth=2;c.strokeRect(-72,-32,144,64);
    for(const e of [-1,1]){c.lineWidth=2;c.beginPath();c.arc(e*48,0,11,0,TAU);c.stroke();c.beginPath();c.arc(e*48,0,4.5,0,TAU);c.stroke()}
    c.beginPath();c.moveTo(-37,0);c.lineTo(37,0);c.moveTo(-37,5);c.quadraticCurveTo(0,20,37,5);c.stroke();for(let i=-3;i<4;i++){c.beginPath();c.moveTo(i*11-3.5,-9);c.lineTo(i*11,-14);c.lineTo(i*11+3.5,-9);c.lineTo(i*11,-4);c.closePath();c.stroke()}c.restore()}
  });
  cell('linen',(w,h)=>{
   weave(w,h,'#d8ccae',.9);blots(60,w,h,12,46,'92,62,26','250,240,208',.3);
   // What lay here for twelve years kept the cloth below it from rotting away
   // evenly: a dark rectangle with four rusty corners.
   const [x,y,a,b]=[mark.x*w,mark.y*h,mark.w*w,mark.h*h];c.fillStyle='rgba(66,40,18,.62)';c.fillRect(x-a/2,y-b/2,a,b);
   for(const s of [-1,1])for(const t of [-1,1]){soft(c,x+s*(a/2-5),y+t*(b/2-5),13,13,'58,24,8',.9);soft(c,x+s*(a/2-7),y+t*(b/2-7),7,7,'46,92,74',.55)}
   c.strokeStyle='rgba(30,18,8,.85)';c.lineWidth=2.4;c.strokeRect(x-a/2,y-b/2,a,b);c.strokeStyle='rgba(255,244,214,.7)';c.lineWidth=1.6;c.strokeRect(x-a/2-3,y-b/2-3,a+6,b+6);
   // Holes and torn threads.
   for(let i=0;i<22;i++){const X=r()*w,Y=r()<.5?r()*26:h-r()*26,q=2+r()*8;c.fillStyle='rgba(24,16,8,.9)';c.beginPath();for(let j=0;j<9;j++){const n=j*TAU/9,d=q*(.6+r()*.7);c.lineTo(X+Math.cos(n)*d*1.4,Y+Math.sin(n)*d)}c.fill()}
  });
 });
}
// Where the box lay in the coffin, as parts of the cloth: along it, across it.
export const mark={x:.53,y:.5,w:.315,h:.33};
let made;
export function relicMaterial(){return made??=reliefSkin(sheet())}
// The same material over any painted sheet. All of them share one program.
export function reliefSkin(map){
 map.colorSpace=T.SRGBColorSpace;
 // 'finish' below 1.5 is a dull to wet surface, 2 to 3 the same for metal, above 4 it glows.
 const made=new T.MeshStandardMaterial({vertexColors:true,map,bumpMap:map,bumpScale:1.4,side:T.DoubleSide,roughness:1,metalness:1,envMapIntensity:1.5});
 made.onBeforeCompile=s=>{
  s.vertexShader='attribute float finish;varying float vGloss;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vGloss=finish;');
  s.fragmentShader='varying float vGloss;\n'+s.fragmentShader
   .replace('#include <roughnessmap_fragment>','float relicMetal=step(1.5,vGloss)*step(vGloss,3.5);float roughnessFactor=1.-.86*clamp(vGloss-2.*relicMetal,0.,1.);')
   .replace('#include <metalnessmap_fragment>','float metalnessFactor=relicMetal*.62;')
   .replace('#include <normal_fragment_maps>',steady)
   .replace('#include <aomap_fragment>','float relicSheen=smoothstep(0.,.1,vGloss);reflectedLight.directSpecular*=relicSheen;reflectedLight.indirectSpecular*=relicSheen;\n#include <aomap_fragment>')
   .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*max(0.,vGloss-4.);');
 };
 made.customProgramCacheKey=()=>'relic';
 return made;
}
const fold=x=>1-Math.abs(1-((x%2)+2)%2),va=new T.Vector3(),vb=new T.Vector3();
export class Relic extends Mold{
 constructor(){super();this.skin=null;this.dice=rnd(9);this.cells=cells}
 get material(){return relicMaterial()}
 // Simple shapes inside fn wear a cell of the sheet. 'k' is how many times it
 // fits into a metre along the grain.
 wear(cell,k,fn){const was=this.skin;this.skin={cell,k,a:0,b:0,turn:true};fn(this);this.skin=was}
 vertex(x,y,z,nx,ny,nz,c,k=0,u=0,v=0,ao=1){
  const s=this.skin,[a,b,w,h]=this.cells[s?s.cell:'plain'];let p=.5,q=.5;
  if(s){const [l,t]=s.turn?[v,u]:[u,v],m=fold(s.a+l*s.k),n=fold(s.b+t*s.k*Math.max(w,h)/Math.min(w,h));[p,q]=w<h?[n,m]:[m,n]}
  Carve.prototype.vertex.call(this,x,y,z,nx,ny,nz,c,k,(a+2+(w-4)*p)/SHEET,1-(b+2+(h-4)*q)/SHEET,ao);
 }
 // 'skip' names points of a grid that are not there: burnt or torn away.
 grid(nu,nv,at,{cell='plain',uv=(u,v)=>[u,v],skip=null,...rest}={}){
  let i=this.uv.length;const [x,y,w,h]=this.cells[cell],from=this.indices.length,base=this.pos.length/3;super.grid(nu,nv,at,rest);
  if(skip){
   const gone=q=>skip(((q-base)%(nu+1))/nu,Math.floor((q-base)/(nu+1))/nv),t=this.indices.splice(from);
   for(let k=0;k<t.length;k+=3)if(!(gone(t[k])&&gone(t[k+1])&&gone(t[k+2])))this.indices.push(t[k],t[k+1],t[k+2]);
  }
  for(let j=0;j<=nv;j++)for(let a=0;a<=nu;a++){const [s,t]=uv(a/nu,j/nv);this.uv[i++]=(x+2+(w-4)*fold(s))/SHEET;this.uv[i++]=1-(y+2+(h-4)*(1-fold(t)))/SHEET}
 }
 // One flat face with any number of corners, turned to look away from 'from'.
 facet(points,from,hue,k=0,uv=p=>[p[0],p[2]],ao=1){
  va.set(0,0,0);const n=points.length,m=[0,0,0];
  for(let i=0;i<n;i++){const [a,b,c]=points[i],[d,e,f]=points[(i+1)%n];va.x+=(b-e)*(c+f);va.y+=(c-f)*(a+d);va.z+=(a-d)*(b+e);m[0]+=a/n;m[1]+=b/n;m[2]+=c/n}
  va.normalize();const flip=va.x*(m[0]-from[0])+va.y*(m[1]-from[1])+va.z*(m[2]-from[2])<0;if(flip)va.negate();
  const [x,y,z]=[va.x,va.y,va.z],i=this.pos.length/3,c=color(hue);
  for(const p of points)this.vertex(...p,x,y,z,c,k,...uv(p),ao);
  for(let j=1;j<n-1;j++)flip?this.indices.push(i,i+j+1,i+j):this.indices.push(i,i+j,i+j+1);
 }
 // A board or block with chamfered, paler edges. 'rough' pushes the corners about.
 beam(x,y,z,w,h,d,hue,k=0,{b=.004,edge=1.3,rough=0,ao=.8}={}){
  const H=[w/2,h/2,d/2],r=this.dice,O=[x,y,z],long=w>=h&&w>=d?0:h>=d?1:2,c=color(hue),lit=c.clone().multiplyScalar(edge),off=[];
  for(let i=0;i<8;i++)off.push([0,1,2].map(()=>(r()-.5)*2*rough));
  // Every corner has three points, one on each face that meets there.
  const at=(i,axis)=>[0,1,2].map(q=>{const s=i>>q&1?1:-1;return O[q]+s*(H[q]-(q===axis?0:b))+off[i][q]});
  if(this.skin){const l=Math.min(1,Math.max(w,h,d)*this.skin.k);this.skin.turn=false;this.skin.a=l/2+r()*(1-l);this.skin.b=r()*2}
  for(let q=0;q<3;q++)for(const s of [0,1]){
   const [e,f]=[(q+1)%3,(q+2)%3],id=(m,n)=>(s<<q)|(m<<e)|(n<<f),l=long===q?e:long,t=[0,1,2].find(v=>v!==q&&v!==l);
   this.facet([at(id(0,0),q),at(id(1,0),q),at(id(1,1),q),at(id(0,1),q)],O,c,k,p=>[p[l]-O[l],p[t]-O[t]+q*.13],q===1&&!s?ao*.7:1);
  }
  for(let q=0;q<3;q++)for(const m of [0,1])for(const n of [0,1]){
   const [e,f]=[(q+1)%3,(q+2)%3],base=(m<<e)|(n<<f),far=base|1<<q;
   this.facet([at(base,e),at(far,e),at(far,f),at(base,f)],O,lit,k,p=>[p[long]-O[long],.02]);
  }
  for(let i=0;i<8;i++)this.facet([at(i,0),at(i,1),at(i,2)],O,lit,k,()=>[0,0]);
  if(this.skin)this.skin.turn=true;
 }
 // A broken piece: any outline in the plane y = 0, 'thick' deep, with raw edges.
 shard(outline,thick,hue,raw,k=0,{cell=null,uv=null}={}){
  const n=outline.length,m=[0,-thick/2,0];for(const [x,z] of outline){m[0]+=x/n;m[2]+=z/n}
  const top=outline.map(([x,z])=>[x,0,z]),low=outline.map(([x,z])=>[x,-thick,z]);
  // The painted face is a grid cell of its own, so it can carry the engraving.
  const i=this.uv.length;this.facet([[m[0],0,m[2]],...top,top[0]],m,hue,k);
  if(cell){const [a,b,w,h]=this.cells[cell];[[m[0],0,m[2]],...top,top[0]].forEach((p,j)=>{const [s,t]=uv(p[0],p[2]);this.uv[i+j*2]=(a+2+(w-4)*s)/SHEET;this.uv[i+j*2+1]=1-(b+2+(h-4)*(1-t))/SHEET})}
  this.facet(low,m,hue,k);for(let j=0;j<n;j++)this.facet([top[j],top[(j+1)%n],low[(j+1)%n],low[j]],m,raw,.05,p=>[p[0]+p[2],p[1]]);
 }
 build(id,parent=null,shadow=true){const m=this.make(this.material,parent,shadow);m.name=id;return m}
}
// Smooth noise from 0 to 1, for wear, clay and cloth.
export function noise(seed){
 const r=rnd(seed),t=Array.from({length:1024},r),at=(i,j)=>t[(i&31)*32+(j&31)],s=x=>x*x*(3-2*x);
 return (x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=s(x-i),v=s(y-j);return mix(mix(at(i,j),at(i+1,j),u),mix(at(i,j+1),at(i+1,j+1),u),v)};
}
// Soft patches where things touch what they lie on, dark or, below zero, a veil
// of ash. No texture needed.
export class Contact{
 constructor(){this.pos=[];this.uv=[];this.index=[]}
 add(x,y,z,w,d,angle=0,k=.8){
  const i=this.pos.length/3,c=Math.cos(angle),s=Math.sin(angle);
  for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){const a=u*w/2,b=v*d/2;this.pos.push(x+a*c+b*s,y,z-a*s+b*c);this.uv.push(u,v,k)}
  this.index.push(i,i+2,i+1,i,i+3,i+2);
 }
 build(parent){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.pos,3));g.setAttribute('at',new T.Float32BufferAttribute(this.uv,3));g.setIndex(this.index);
  const m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
   vertexShader:'attribute vec3 at;varying vec3 v;void main(){v=at;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec3 v;void main(){
    // Full under the thing itself, then fading towards the edge of the patch.
    float d=1.-smoothstep(0.,1.,length(max(vec2(0.),abs(v.xy)-(v.z>0.?.42:0.))/(v.z>0.?.58:1.)));gl_FragColor=vec4(v.z>0.?vec3(.008,.009,.013):vec3(.085,.09,.095),abs(v.z)*d);}`}));
  m.name='contact';parent.add(m);return m;
 }
}
