import {TAU,rnd} from './carve.js';
import {painted,word} from './tongue.js';
import {reliefSkin,write} from './clue-craft2.js';
import {rag} from './clue-craft3.js';
import {say,soft} from './clue-craft4.js';
import {Plate,painter,stuffs} from './clue-craft6.js';
// Surfaces for the clues of the ninth case: Starling's papers, his last star chart,
// the ledger of the harvests, the wanted poster and the ticket out of town.
const SHEET=1024;
const cells={
 chart:[0,0,420,480],ledger:[420,0,480,320],poster:[420,320,240,340],draft:[660,320,180,240],lines:[840,320,180,240],blotter:[660,560,250,160],heads:[910,560,110,160],ticket:[0,480,210,110],slip:[210,480,160,110],
 wood:[0,600,420,100],leather:[420,660,240,100],brass:[420,760,240,90],tin:[660,720,300,100],linen:[0,700,420,130],grey:[660,820,300,110],wool:[420,850,240,90],leaf:[0,830,420,40],plain:[960,960,32,32]
};
const times=(n,fn)=>{for(let i=0;i<n;i++)fn(i)};
// His sign: a star with four long rays and four short ones between them.
export function star(c,x,y,r,ink,thin=.13){
 c.fillStyle=ink;c.beginPath();times(16,i=>{const a=i*TAU/16,q=i%4===0?1:i%2===0?.46:thin*(i%4===2?1:1.3);c.lineTo(x+Math.sin(a)*q*r,y-Math.cos(a)*q*r)});c.closePath();c.fill();
}
export function watermark(c,x,y,r){c.save();c.globalAlpha=.5;star(c,x+1,y+1,r,'#fffdf0',.16);c.globalAlpha=.3;star(c,x,y,r,'#a8905e',.16);c.globalAlpha=.35;c.strokeStyle='#a8905e';c.lineWidth=r*.05;c.beginPath();c.arc(x,y,r*1.12,0,TAU);c.stroke();c.restore()}
function chart(c,w,h){
 const r=rnd(901),gold='#d8b060',g=c.createRadialGradient(w*.62,h*.4,20,w/2,h/2,w*.9);g.addColorStop(0,'#25486a');g.addColorStop(.6,'#142a48');g.addColorStop(1,'#0c1a30');c.fillStyle=g;c.fillRect(0,0,w,h);
 times(40,()=>soft(c,r()*w,r()*h,20+r()*60,14+r()*40,r()<.4?'104,72,140':'60,110,140',.16));times(260,()=>{c.fillStyle='rgba(230,236,255,'+(.2+r()*.6)+')';const q=.5+r()**4*1.8;c.fillRect(r()*w,r()*h*.86,q,q)});
 c.strokeStyle=gold;c.lineWidth=2.4;c.strokeRect(10,10,w-20,h-20);c.lineWidth=.8;c.strokeRect(16,16,w-32,h-32);for(const [x,y] of [[24,24],[w-24,24],[24,h-24],[w-24,h-24]])star(c,x,y,12,gold);
 c.strokeStyle='rgba(216,176,96,.4)';c.lineWidth=.9;for(const q of [60,120,180,240,310]){c.beginPath();c.arc(w*.62,h*.8,q,Math.PI*1.02,TAU*.99);c.stroke()}times(13,i=>{const a=Math.PI*(1.04+i*.92/12);c.beginPath();c.moveTo(w*.62+60*Math.cos(a),h*.8+60*Math.sin(a));c.lineTo(w*.62+310*Math.cos(a),h*.8+310*Math.sin(a));c.stroke()});
 // The ground: city to the left, the round house with its dome, the broken rim of the crater.
 c.fillStyle='#0a1424';c.beginPath();c.moveTo(16,h*.84);[[40,.84],[46,.79],[58,.79],[60,.83],[86,.83],[88,.76],[93,.72],[98,.76],[100,.83],[140,.82],[190,.8],[232,.8],[262,.81],[300,.86],[352,.86],[372,.79],[w-16,.77]].forEach(([x,y])=>c.lineTo(x,h*y));c.lineTo(w-16,h-16);c.lineTo(16,h-16);c.fill();c.strokeStyle=gold;c.lineWidth=1.6;c.stroke();
 c.fillStyle='#0a1424';c.beginPath();c.arc(210,h*.775,20,Math.PI,TAU);c.fill();c.stroke();c.fillRect(190,h*.775,40,14);c.strokeRect(190,h*.775,40,14);c.lineWidth=4;c.beginPath();c.moveTo(212,h*.76);c.lineTo(238,h*.71);c.stroke();
 // Night after night the star comes lower, until it touches the rim.
 const way=[[92,74],[132,96],[172,128],[210,166],[244,210],[272,258],[292,310],[303,362]];c.strokeStyle='rgba(240,248,255,.75)';c.setLineDash([5,5]);c.lineWidth=1.3;c.beginPath();way.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();c.setLineDash([]);way.forEach(([x,y],i)=>{const q=7+i*3.2;soft(c,x,y,q*2.2,q*2.2,'190,240,255',.35+i*.05);star(c,x,y,q*1.25,'#f6fbff');if(i<7)write(c,String(15+i),x+q+3,y-4,6.5,gold,1.3)});
 soft(c,303,362,64,64,'210,250,255',.5);star(c,303,370,44,'#ffffff');c.strokeStyle='#d02c20';c.lineWidth=4.4;c.beginPath();c.ellipse(304,372,54,50,.1,.2,6.7);c.stroke();c.lineWidth=2.4;c.beginPath();c.ellipse(303,373,57,52,-.06,3,8.7);c.stroke();
 // New moon: a black disc with a thin rim.
 c.fillStyle='#060c18';c.beginPath();c.arc(356,74,24,0,TAU);c.fill();c.strokeStyle=gold;c.lineWidth=2;c.stroke();write(c,'Neumond',322,121,10,'#f0d48c',1.9);say(c,'KETTLEGATE',110,h*.905,'600 12px Cinzel,serif',gold);
 ['Spiegel ausrichten.','Zwölf Fass Blut','für den Kreis.','Er wird kommen.','Er kommt immer.'].forEach((t,i)=>write(c,t,30,200+i*27,9.4,i>2?'#f4b0a0':'#f0e2b8',1.7));
}
export const harvests=[['Licht','Ashgrove Lane'],['Stimmen','Nordtor'],['Glockenklang','Giesserei'],['Schatten','Villa Ashcombe'],['Träume','St. Brigid']];
export function harvestBook(c,w,h){
 const k=w/480,m=240,r=rnd(902),ink='#17303e';c.save();c.scale(k,k);h/=k;w=480;const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#8fa9b4');g.addColorStop(1,'#6f8c98');c.fillStyle=g;c.fillRect(0,0,w,h);times(30,()=>soft(c,r()*w,r()*h,20+r()*50,16+r()*40,r()<.5?'50,80,96':'190,216,220',.2));
 for(const s of [0,1]){const x=s*m;c.strokeStyle=ink;c.lineWidth=1.8;c.strokeRect(x+14,14,m-28,h-28);c.lineWidth=.7;c.strokeRect(x+18,18,m-36,h-36);for(const q of [[x+24,24],[x+m-24,24],[x+24,h-24],[x+m-24,h-24]])star(c,...q,8,ink)}
 // Left the sky as a table, a star in every field. Right what he has brought in.
 c.lineWidth=.8;times(6,i=>{c.beginPath();c.moveTo(20,50+i*42);c.lineTo(m-20,50+i*42);c.stroke()});times(5,i=>{c.beginPath();c.moveTo(20+i*50,50);c.lineTo(20+i*50,260);c.stroke()});times(20,i=>star(c,45+(i%4)*50+r()*8-4,71+Math.floor(i/4)*42+r()*8-4,5+r()*9,ink));say(c,'DIE ERNTE',m*1.5,36,'700 14px Cinzel,serif',ink);say(c,'DER HIMMEL',m*.5,36,'600 12px Cinzel,serif',ink);
 harvests.forEach(([a,b],i)=>{const y=54+i*49;c.beginPath();c.moveTo(m+20,y+44);c.lineTo(w-20,y+44);c.stroke();write(c,(i+1)+'  '+word(a),m+26,y+17,9,ink,1.8);write(c,b,m+44,y+36,7.6,ink,1.4);soft(c,w-48,y+20,34,30,'255,255,255',.75);star(c,w-48,y+20,21,'#ffffff',.17);star(c,w-48,y+20,21,'#ffffff',.17);times(6,()=>star(c,w-48+r()*56-28,y+20+r()*36-18,2+r()*3,'#ffffff'))});
 const q=c.createLinearGradient(m-24,0,m+24,0);q.addColorStop(0,'rgba(10,24,34,0)');q.addColorStop(.5,'rgba(10,24,34,.75)');q.addColorStop(1,'rgba(10,24,34,0)');c.fillStyle=q;c.fillRect(m-24,0,48,h);c.restore();
}
// The investigator as the engraver saw him: dark hair, high collar, tired eyes.
export function likeness(c,x,y,s){
 const ink='#1c1712';c.save();c.translate(x,y);c.scale(s,s);c.fillStyle='#cbb98e';c.fillRect(-.62,-.72,1.24,1.42);c.save();c.beginPath();c.rect(-.62,-.72,1.24,1.42);c.clip();c.strokeStyle='rgba(40,30,20,.35)';c.lineWidth=.012;for(let i=0;i<40;i++){c.beginPath();c.moveTo(-.7,-.75+i*.04);c.lineTo(.7,-.72+i*.04);c.stroke()}
 const p=(col,...q)=>{c.fillStyle=col;c.beginPath();c.moveTo(q[0],q[1]);for(let i=2;i<q.length;i+=4)c.quadraticCurveTo(q[i],q[i+1],q[i+2],q[i+3]);c.fill()};
 p(ink,-.62,.72,-.6,.38,-.2,.3,0,.36,.2,.3,.6,.38,.62,.72);p('#3a3026',-.24,.3,-.2,.5,0,.72,.2,.5,.24,.3,0,.2,-.24,.3);p('#e8dcb8',-.1,.3,0,.5,.1,.3,.0,.2,-.1,.3);p(ink,-.03,.4,-.05,.6,0,.7,.05,.6,.03,.4);
 p('#e6d8b2',-.25,-.16,-.27,.12,-.12,.27,0,.36,.12,.27,.27,.12,.25,-.16,.2,-.44,0,-.44,-.2,-.44,-.25,-.16);p(ink,-.27,-.06,-.36,-.42,-.1,-.54,.12,-.62,.28,-.42,.34,-.28,.27,-.04,.24,-.24,.12,-.3,-.04,-.22,-.16,-.3,-.24,-.24,-.27,-.06);
 p('rgba(60,46,30,.5)',.06,-.2,.24,.0,.12,.27,.27,.1,.25,-.16);c.strokeStyle=ink;c.lineCap='round';const l=(a,...q)=>{c.lineWidth=a;c.beginPath();c.moveTo(q[0],q[1]);for(let i=2;i<q.length;i+=2)c.lineTo(q[i],q[i+1]);c.stroke()};
 for(const q of [-1,1]){l(.03,q*.06,-.1,q*.17,-.125);l(.016,q*.065,-.03,q*.115,-.05,q*.165,-.025);c.fillStyle=ink;c.beginPath();c.arc(q*.112,-.028,.02,0,TAU);c.fill();l(.009,q*.08,.015,q*.15,.012)}l(.014,.0,-.05,-.035,.07,.012,.085);l(.018,-.07,.175,0,.165,.075,.18);l(.01,-.03,.21,.03,.21);l(.05,-.32,.36,-.2,.25);l(.05,.32,.36,.2,.25);c.restore();c.strokeStyle=ink;c.lineWidth=.02;c.strokeRect(-.62,-.72,1.24,1.42);c.restore();
}
export function poster(c,w,h){
 const k=w/240,ink='#1a1510',r=rnd(903);c.save();c.scale(k,k);h/=k;w=240;rag(c,w,h,'#e0d0a4',r,1.2);c.strokeStyle=ink;c.lineWidth=3;c.strokeRect(9,9,w-18,h-18);c.lineWidth=1;c.strokeRect(14,14,w-28,h-28);
 say(c,'GESUCHT',w/2,40,'700 37px Cinzel,serif',ink);c.fillStyle=ink;c.fillRect(28,62,w-56,2);likeness(c,w/2,132,87);
 ['Fünffache Unterschlagung von','Beweismitteln. Schwere Körper-','verletzung an Prof. L. Starling.'].forEach((t,i)=>say(c,t,w/2,212+i*14,'600 10.4px Cinzel,serif',ink));say(c,'FÜNFZIG',w/2,270,'700 25px Cinzel,serif','#7c1a14');say(c,'SCHILLING',w/2,296,'700 25px Cinzel,serif','#7c1a14');say(c,'WACHE KETTLEGATE',w/2,320,'600 9.5px Cinzel,serif',ink);
 times(10,()=>{const x=r()*w;c.fillStyle='rgba(70,56,40,.12)';c.fillRect(x,r()*h*.5,1.5+r()*3,60+r()*160)});c.restore();
}
export function draftPage(c,w,h,head='',seed=904){
 const k=w/180,ink='#1a1c30',r=rnd(seed);c.save();c.scale(k,k);h/=k;w=180;rag(c,w,h,'#ece4cc',r,.5);watermark(c,w/2,h*.56,46);if(head)write(c,head,18,30,10,ink,1.9);
 // Tiny lines, much crossed out, and the end that all of them share.
 times(9,i=>{let x=16;const y=48+i*11;while(x<w-26){const l=5+r()*17;c.strokeStyle='rgba(26,28,48,.85)';c.lineWidth=.9;c.beginPath();c.moveTo(x,y);for(let q=0;q<l;q+=1.6)c.lineTo(x+q,y+(Math.sin(q*2.6+i)+r()*.8-.4)*1.8);c.stroke();x+=l+4}if(i===3||i===6){c.lineWidth=1.3;c.beginPath();c.moveTo(18,y+1);c.lineTo(60+r()*70,y-1);c.stroke()}});
 ['Die Ernte ist reif,','wenn der neue','Ermittler kommt.'].forEach((t,i)=>write(c,t,17,163+i*17,7.6,ink,1.5));write(c,'Lass ihn gewinnen.',17,218,8.6,ink,2);c.strokeStyle='rgba(124,26,20,.7)';c.lineWidth=1.3;c.beginPath();c.moveTo(16,224);c.lineTo(142,221);c.stroke();c.restore();
}
export function mirrored(c,w,h){
 const k=w/250,ink='#1a1c34',r=rnd(905);c.save();c.scale(k,k);h/=k;w=250;rag(c,w,h,'#d8cdb4',r,.6);c.translate(w,0);c.scale(-1,1);
 times(46,()=>{c.strokeStyle='rgba(26,28,52,'+(.06+r()*.16)+')';c.lineWidth=.8+r();const x=r()*w,y=r()*h;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+8,y-5,x+14+r()*20,y+r()*4);c.stroke()});times(7,()=>soft(c,r()*w,r()*h,5+r()*12,4+r()*9,'22,24,46',.5));
 [['war an jedem Tatort',14,40],['als Erster',92,62],['verwahrt die Beute in',22,90],['seinem Schrank',66,111],['frag ihn nach dem Stern',14,141]].forEach(([t,x,y])=>write(c,t,x,y,9.8,ink,1.9));c.restore();
}
function ticket(c,w,h){
 const r=rnd(906),ink='#2a1a10';rag(c,w,h,'#c8a468',r,.6);c.strokeStyle=ink;c.lineWidth=2;c.strokeRect(7,7,w-14,h-14);say(c,'NORTHMOOR RAILWAY',w/2,21,'600 11px Cinzel,serif',ink);say(c,'WEXMOOR',w/2,46,'700 29px Cinzel,serif',ink);c.fillStyle=ink;c.fillRect(18,64,w-36,1.4);say(c,'3. KLASSE · EINFACH',w/2,77,'600 10px Cinzel,serif',ink);write(c,'A. Lark',20,99,9,'#26305c',1.7);say(c,'No 4417',w-46,95,'600 11px Cinzel,serif','#7c1a14');c.globalCompositeOperation='source-over';c.fillStyle='#2c2018';c.beginPath();c.arc(w-22,h/2+6,6,0,TAU);c.fill();
}
function sheet(){
 return painted(SHEET,SHEET,c=>{
  const r=rnd(1889),cell=painter(c,cells);c.fillStyle='#fff';c.fillRect(0,0,SHEET,SHEET);
  stuffs(cell,r,['wood','leather','brass','tin','linen','grey','wool','leaf','plain']);
  cell('chart',chart);cell('ledger',harvestBook);cell('poster',poster);cell('draft',(c,w,h)=>draftPage(c,w,h));cell('lines',(c,w,h)=>draftPage(c,w,h,'',911));cell('blotter',mirrored);cell('ticket',ticket);
  cell('heads',(c,w,h)=>['An F. D.','An L. M.','An I. W.','An M. V.'].forEach((t,i)=>{c.fillStyle='#ece4cc';c.fillRect(0,i*40,w,40);write(c,t,12,28+i*40,11,'#1a1c30',2.1)}));
  cell('slip',(c,w,h)=>{rag(c,w,h,'#ece4cc',r,.4);watermark(c,w*.76,h*.5,24);write(c,'Wexmoor.',14,38,10,'#1a1c30',1.9);write(c,'Frag nach',14,64,8.6,'#1a1c30',1.7);write(c,'dem Licht.',14,86,8.6,'#1a1c30',1.7)});
 });
}
let made;
export class Orbit extends Plate{
 constructor(){super();this.cells=cells}
 get material(){if(!made){made=reliefSkin(sheet());made.envMapIntensity=.95}return made}
}
