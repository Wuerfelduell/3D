import {TAU,rnd} from './carve.js';
import {pen,reliefSkin,write} from './clue-craft2.js';
import {rag} from './clue-craft3.js';
import {say,soft} from './clue-craft4.js';
import {painted} from './tongue.js';
import {Plate,painter,stuffs} from './clue-craft6.js';
// Surfaces for the side jobs: seven notes for the board, papers that people have
// kept quiet about, and the pale bricks of a room that was walled up.
const SHEET=1024;
Object.assign(pen,{ß:[.8,[.05,-.35,.2,1.6,.45,2,.68,1.65,.34,1.1,.8,.7,.62,.05,.28,.1]]});
const cells={
 ...Object.fromEntries([0,1,2,3,4,5,6].map(i=>['note'+i,[i*146,0,146,200]])),
 will:[0,200,225,320],addendum:[225,200,235,320],bill:[460,200,235,320],portrait:[695,200,195,280],claim:[890,200,134,180],
 house:[0,520,400,280],sweep:[400,520,330,230],register:[730,520,294,230],bricks:[0,800,230,140],blue:[230,800,200,120],ticket:[430,750,230,130],slip:[660,750,200,140],plan:[860,750,164,140],
 leaf:[430,890,340,28],brass:[770,892,254,60],wood:[0,940,440,84],tin:[440,920,200,104],grey:[640,920,130,104],leather:[770,954,120,70],linen:[890,954,94,70],plain:[986,986,32,32]
};
const ink='#1b1a22',faded='#3a3140',red='#8a2018',times=(n,fn)=>{for(let i=0;i<n;i++)fn(i)};
const lines=(c,list,x,y,step,size,hue=ink,width=1.4)=>list.forEach((t,i)=>write(c,t,x,y+i*step,size,hue,width));
const rule=(c,x,y,w,hue='rgba(60,50,36,.55)',h=1)=>{c.fillStyle=hue;c.fillRect(x,y,w,h)};
const stain=(c,x,y,q,rgb='96,68,34',a=.3)=>{soft(c,x,y,q,q*.8,rgb,a*.5);c.strokeStyle='rgba('+rgb+','+a+')';c.lineWidth=1.6;c.beginPath();c.ellipse(x,y,q*.8,q*.66,.3,0,TAU);c.stroke()};
// What people pin to a board: each on the paper they had at hand, in their own hand.
const notes=[
 {paper:'#e6dcb8',head:'GEFUNDEN',body:['Eine Taschen-','uhr. Gravur:','Für E.,','von G.'],from:'Halloway',mark:(c,w)=>{c.strokeStyle=faded;c.lineWidth=2;c.beginPath();c.arc(w-34,156,15,0,TAU);c.moveTo(w-34,156);c.lineTo(w-34,146);c.moveTo(w-34,156);c.lineTo(w-27,160);c.stroke();c.fillStyle=faded;c.fillRect(w-37,136,6,5)}},
 {paper:'#cfd4cc',head:'NACHTWACHE',body:['Suche jemanden','ohne Angst.','Habe selbst','welche.'],from:'Tam Pruett',mark:(c,w)=>{c.strokeStyle=faded;c.lineWidth=2;c.strokeRect(w-42,146,16,20);c.beginPath();c.arc(w-34,146,8,Math.PI,TAU);c.stroke();soft(c,w-34,156,12,12,'220,150,40',.5)}},
 {paper:'#d8c8a2',head:'KAMINE & GLÜCK',body:['Ein Schlot','ruft meinen','Lehrling beim','Namen.'],from:'B. Sotheby',mark:(c,w,h)=>{for(const [x,y,q] of [[22,178,13],[w-20,60,9],[w-44,170,16]])soft(c,x,y,q,q*1.2,'14,12,12',.75)}},
 {paper:'#efe8da',head:'ATELIER',body:['Ein Toter hat','mich angesehen.','Auf der Platte','schläft er.'],from:'A. Whitlock',mark:(c,w)=>{c.strokeStyle=faded;c.lineWidth=2;c.beginPath();c.ellipse(w-34,160,16,8,0,0,TAU);c.stroke();c.beginPath();c.moveTo(w-50,160);c.lineTo(w-18,160);c.stroke()}},
 {paper:'#c9c0a8',head:'DROSCHKE 9',body:['Fahrgast ab-','zugeben. Zahlt','nicht, steigt','nicht aus.'],from:'A. Crouch',mark:(c,w,h)=>{soft(c,w*.7,h*.86,46,26,'70,96,112',.45);stain(c,w*.68,h*.84,26,'60,84,100',.4)}},
 {paper:'#dcd2b0',head:'VERMISST',body:['Orrin, Matrose,','breit, leise.','Zuletzt bei den','Gaskanälen.'],from:'T. Hale',mark:(c,w)=>{c.strokeStyle=faded;c.lineWidth=2.4;c.beginPath();c.moveTo(w-34,140);c.lineTo(w-34,172);c.moveTo(w-44,148);c.lineTo(w-24,148);c.moveTo(w-50,160);c.quadraticCurveTo(w-46,174,w-34,174);c.quadraticCurveTo(w-22,174,w-18,160);c.stroke()}},
 {paper:'#dfd8e4',head:'DISKRET',body:['Ein Umschlag,','zwei Ansprüche,','kein Appetit.','Nicht vor Mittag.'],from:'E. Thorne',mark:(c,w)=>{c.fillStyle='#5a3478';c.beginPath();c.arc(w-32,160,11,0,TAU);c.fill();say(c,'T',w-32,161,'700 13px Cinzel,serif','#e8def0')}}
];
const note=(o,i)=>(c,w,h)=>{rag(c,w,h,o.paper,rnd(801+i),.9);o.mark(c,w,h);say(c,o.head,w/2,28,'700 '+(o.head.length>10?13:16)+'px Cinzel,serif',i===5?red:ink);rule(c,18,40,w-36);lines(c,o.body,14,64,19,7.4,ink,1.5);write(c,o.from,16,170,8.2,faded,1.6)};
function will(c,w,h){
 rag(c,w,h,'#e8dfc6',rnd(811),.5);say(c,'VERFÜGUNG',w/2,30,'700 20px Cinzel,serif',ink);say(c,'bezeugt im Revier Ashgrove',w/2,48,'600 9px Cinzel,serif',faded);rule(c,24,58,w-48);
 lines(c,['Ich, Ambrose Tern,','Schreiber, will so','begraben werden, wie','ich gern gelebt hätte:'],20,82,20,8,ink,1.4);
 // The one line that matters, pressed into the paper twice.
 for(const d of [0,.7])lines(c,['Keine gemalten','Augen.'],30+d,178+d,25,12.2,ink,2.1);c.strokeStyle=red;c.lineWidth=1.8;c.beginPath();c.moveTo(28,212);c.bezierCurveTo(70,217,110,208,120,212);c.stroke();
 write(c,'A. Tern',118,254,12,ink,2);rule(c,104,260,100);c.fillStyle='#6e1a18';c.beginPath();c.arc(52,276,21,0,TAU);c.fill();c.strokeStyle='#3e0c0c';c.lineWidth=2;c.beginPath();c.arc(52,276,15,0,TAU);c.stroke();say(c,'R',52,277,'700 18px Cinzel,serif','#c88a7a');
}
function addendum(c,w,h){
 rag(c,w,h,'#ece4cc',rnd(812),.4);say(c,'NACHTRAG',w/2,30,'700 21px Cinzel,serif',ink);rule(c,22,44,w-44);rule(c,22,47,w-44,undefined,.6);
 lines(c,['Dreißig Abende ein','Licht im Fenster für','einen, den ich ab-','gewiesen habe. Dafür','erhält St. Brigid das','Brenngeld.'],18,70,21,8.6,ink,1.5);write(c,'J. Thorne',96,216,12.5,ink,2.1);rule(c,84,222,122);
 for(const [x,t] of [[24,'Zeuge: Finch'],[24,'Zeugin: M. Hale']].entries())write(c,t[1],24,246+x*18,7.4,faded,1.3);
 // In the margin the nephew has admitted that he has read it.
 c.save();c.translate(w-20,150);c.rotate(-1.5);write(c,'gelesen, E. T.',-30,0,8,'#5a2c86',1.7);c.restore();c.strokeStyle='#5a2c86';c.lineWidth=1.4;c.beginPath();c.moveTo(w-14,184);c.lineTo(w-14,74);c.stroke();soft(c,w*.5,h,70,20,'120,90,50',.3);
}
function claim(c,w,h){rag(c,w,h,'#e2dce6',rnd(813),.3);const v='#4c2470';lines(c,['An das Kontor.','Das Brenngeld ist','an mich persönlich'],10,30,19,6.4,v,1.4);c.strokeStyle=v;c.lineWidth=1.3;c.beginPath();c.moveTo(42,73);c.lineTo(122,72);c.moveTo(42,76);c.lineTo(122,75);c.stroke();lines(c,['auszuzahlen, gleich','wer das Haus leitet.'],10,94,19,6.4,v,1.4);write(c,'I. Wren',58,150,9,v,1.8)}
function bill(c,w,h){
 rag(c,w,h,'#e9e2d2',rnd(814),.4);c.strokeStyle='#17151a';c.lineWidth=9;c.strokeRect(5,5,w-10,h-10);say(c,'NACHLASS TERN',w/2,34,'700 17px Cinzel,serif',ink);say(c,'Schalter der Villa Ashcombe',w/2,51,'600 9px Cinzel,serif',faded);rule(c,22,62,w-44);
 [['Sarg, Kiefer','60'],['Augen öffnen,',''],['nach Jugendbild','18'],['In drei Raten','']].forEach(([a,b],i)=>{write(c,a,22,86+i*21,8,ink,1.4);if(b)write(c,b,w-50,86+i*21,8,ink,1.4)});c.strokeStyle=red;c.lineWidth=1.8;c.beginPath();c.ellipse(100,118,88,22,-.02,0,TAU);c.stroke();
 lines(c,['ohne Wissen der','Fotografin'],26,180,18,7.6,red,1.6);rule(c,22,212,w-44);
 // The undertaker's pencil, small and pressed hard.
 lines(c,['Verstorbener wünschte','geschlossene Augen.','Der Familie mitgeteilt.'],20,234,18,7.1,'#4a4a52',1.7);write(c,'bitte',150,296,8,faded,1.3);
 for(const [x,y] of [[60,290],[84,296],[72,276]])soft(c,x,y,9,8,'150,150,170',.28);
}
// The late clerk: a good collar, a tired face, and eyes that somebody has scratched open.
function portrait(c,w,h){
 const r=rnd(815);c.fillStyle='#2c211a';c.fillRect(0,0,w,h);c.fillStyle='#d8c6a0';c.fillRect(5,5,w-10,h-10);say(c,'WHITLOCK · ASHGROVE',w/2,h-20,'600 10px Cinzel,serif','#5e4326');
 const X=14,Y=14,W=w-28,H=h-52,g=c.createRadialGradient(w/2,H*.42,10,w/2,H*.5,H*.75);g.addColorStop(0,'#a88a62');g.addColorStop(.6,'#6a5038');g.addColorStop(1,'#2a1d14');c.fillStyle=g;c.fillRect(X,Y,W,H);c.save();c.beginPath();c.rect(X,Y,W,H);c.clip();
 const cx=w/2,cy=100;c.fillStyle='#1c1410';c.beginPath();c.moveTo(6,H+20);c.bezierCurveTo(20,176,58,166,cx,164);c.bezierCurveTo(w-58,166,w-20,176,w-6,H+20);c.fill();c.fillStyle='#d8c8a4';c.beginPath();c.moveTo(cx-24,150);c.lineTo(cx,186);c.lineTo(cx+24,150);c.lineTo(cx+18,140);c.lineTo(cx-18,140);c.fill();c.fillStyle='#120c0a';c.beginPath();c.moveTo(cx-7,166);c.lineTo(cx+7,166);c.lineTo(cx+10,212);c.lineTo(cx-10,212);c.fill();
 const f=c.createRadialGradient(cx-14,cy-16,6,cx,cy,58);f.addColorStop(0,'#e4d0a6');f.addColorStop(.65,'#b8976a');f.addColorStop(1,'#6e5036');c.fillStyle=f;c.beginPath();c.ellipse(cx,cy,37,50,0,0,TAU);c.fill();c.beginPath();c.ellipse(cx-37,cy+4,6,11,0,0,TAU);c.ellipse(cx+37,cy+4,6,11,0,0,TAU);c.fill();
 c.fillStyle='#4a382a';c.beginPath();c.moveTo(cx-39,cy-6);c.bezierCurveTo(cx-46,cy-62,cx+44,cy-64,cx+39,cy-6);c.bezierCurveTo(cx+30,cy-34,cx-4,cy-38,cx-39,cy-6);c.fill();for(const s of [-1,1]){soft(c,cx+s*16,cy-2,14,9,'60,36,22',.6);soft(c,cx+s*23,cy+22,10,16,'70,46,28',.35)}soft(c,cx,cy+12,7,14,'80,54,34',.4);soft(c,cx+4,cy+4,3,14,'240,224,190',.4);
 c.fillStyle='#3a2a1e';c.beginPath();c.moveTo(cx,cy+22);c.bezierCurveTo(cx-10,cy+18,cx-24,cy+26,cx-28,cy+34);c.bezierCurveTo(cx-14,cy+32,cx-6,cy+32,cx,cy+30);c.bezierCurveTo(cx+6,cy+32,cx+14,cy+32,cx+28,cy+34);c.bezierCurveTo(cx+24,cy+26,cx+10,cy+18,cx,cy+22);c.fill();
 for(const s of [-1,1]){const x=cx+s*16,y=cy-3;c.fillStyle='#f4ecd8';c.beginPath();c.ellipse(x,y,9.6,6.6,0,0,TAU);c.fill();c.fillStyle='#0c0808';c.beginPath();c.arc(x,y,4.6,0,TAU);c.fill();c.strokeStyle='#fffdf2';c.lineWidth=.8;times(15,()=>{const a=r()*TAU;c.beginPath();c.moveTo(x+Math.cos(a)*2,y+Math.sin(a)*2);c.lineTo(x+Math.cos(a)*(7+r()*8),y+Math.sin(a)*(5+r()*6));c.stroke()});c.strokeStyle='#2a1a10';c.lineWidth=1.6;c.beginPath();c.moveTo(x-11,y-12);c.quadraticCurveTo(x,y-17,x+11,y-12);c.stroke()}
 times(500,()=>{c.fillStyle='rgba('+(r()<.5?'20,12,8':'255,240,210')+','+r()*.12+')';c.fillRect(X+r()*W,Y+r()*H,1.4,1.4)});c.restore();
}
function doubled(c,w,h,seed,base){rag(c,w,h,base,rnd(seed),.5);const m=w/2,g=c.createLinearGradient(m-22,0,m+22,0);g.addColorStop(0,'rgba(60,40,16,0)');g.addColorStop(.5,'rgba(46,28,10,.65)');g.addColorStop(1,'rgba(60,40,16,0)');c.fillStyle=g;c.fillRect(m-22,0,44,h);return m}
function house(c,w,h){
 const m=doubled(c,w,h,816,'#e2d6b6');say(c,'ST. BRIGID · HAUSBUCH',m/2,24,'700 12px Cinzel,serif',ink);rule(c,18,34,m-40);[['Milch','9'],['Hafer','14'],['Stiefel, 3 Paar','21'],['Kohlen','0'],['Kohlen','0'],['Decken','6']].forEach(([a,b],i)=>{write(c,a,20,58+i*24,7.8,ink,1.3);write(c,b,m-46,58+i*24,7.8,ink,1.3);rule(c,18,64+i*24,m-40,'rgba(70,80,110,.25)')});
 c.save();c.translate(m+16,18);rag(c,m-36,h-40,'#efe6cc',rnd(817),.4);say(c,'EMPFANGSKOPIE',(m-36)/2,22,'700 12px Cinzel,serif',ink);lines(c,['An die jeweilige Ver-','waltung von St. Brigid,','ausschließlich für','Kohlen und Brennholz.'],10,48,20,7.1,ink,1.4);c.strokeStyle=red;c.lineWidth=1.8;c.beginPath();c.moveTo(12,74);c.lineTo(96,73);c.moveTo(12,114);c.lineTo(150,112);c.stroke();lines(c,['erhalten als Leiterin','I. Wren'],24,154,22,8,'#4c2470',1.6);c.restore();
 for(const x of [m+24,w-28]){c.fillStyle='#b98a3c';c.beginPath();c.arc(x,24,4,0,TAU);c.fill()}
}
function sweep(c,w,h){
 const m=doubled(c,w,h,818,'#cbbd98'),r=rnd(819);say(c,'KEHRBUCH',m/2,22,'700 13px Cinzel,serif',ink);lines(c,['Schlot Brannock','Lohnzettel','verheizt! Ruft','jede Nacht die','nächste Schicht.'],14,48,22,7.6,ink,1.6);
 // The remedy, as a drawing: a door, three flames, and the word that ends a shift.
 c.strokeStyle=ink;c.lineWidth=2.2;c.strokeRect(m+58,34,44,54);c.beginPath();c.arc(m+94,62,3,0,TAU);c.stroke();for(const x of [m+34,m+80,m+126]){c.fillStyle='#4a3c2c';c.fillRect(x-4,100,8,20);c.fillStyle='#b4641c';c.beginPath();c.ellipse(x,92,4,8,0,0,TAU);c.fill()}lines(c,['jeden Namen einmal','dann: Feierabend'],m+14,144,22,7.6,ink,1.6);c.strokeStyle=red;c.lineWidth=2;c.beginPath();c.moveTo(m+50,174);c.lineTo(m+142,172);c.stroke();
 times(24,()=>soft(c,r()*w,r()*h,6+r()*18,5+r()*14,'16,13,12',.22));for(const [x,y] of [[24,196],[40,190],[54,196]])soft(c,x,y,8,11,'10,8,8',.7);
}
function register(c,w,h){
 c.fillStyle='#d9d0b4';c.fillRect(0,0,w,h);say(c,'GRÄBERREGISTER',w/2,22,'700 17px Cinzel,serif',ink);say(c,'St. Ebba · Feld IV',w/2,40,'600 9px Cinzel,serif',faded);rule(c,14,50,w-28,undefined,1.5);
 [['Barlow, Agnes','12'],['Beck, Thomas','31'],['Bell, Enoch u. Ruth','17'],['Benning, Paul','8'],['Birch, Ada','22'],['Bishop, John','5']].forEach(([a,b],i)=>{const y=74+i*24,on=i===2;if(on){c.fillStyle='rgba(190,140,50,.28)';c.fillRect(12,y-15,w-24,21)}write(c,a,20,y,on?9:8,on?'#101018':faded,on?2:1.3);write(c,b,w-52,y,8,on?ink:faded,1.4);rule(c,14,y+7,w-28,'rgba(60,50,36,.3)')});
 for(const x of [30,120,236])soft(c,x,h,34,28,'80,96,70',.35);soft(c,w,0,60,50,'90,80,56',.3);
}
function ticket(c,w,h){
 rag(c,w,h,'#c4b58c',rnd(821),.7);c.strokeStyle='#5a3a22';c.lineWidth=2;c.strokeRect(9,9,w-18,h-18);say(c,'LINIE NORDTOR',w/2,26,'700 14px Cinzel,serif','#4a2a18');write(c,'E. Bell, Heizer',22,56,9,'#2a2a44',1.7);write(c,'nach St. Ebba',22,78,9,'#2a2a44',1.7);write(c,'weck mich am Tor',22,106,8,'#2a2a44',1.3);c.fillStyle='#120e0a';c.beginPath();c.arc(w-34,62,8,0,TAU);c.fill();
 // The water has been at it for twenty years, and still is.
 for(const [x,y,q] of [[60,60,34],[150,96,40],[190,30,28]])stain(c,x,y,q,'66,82,86',.42);soft(c,w*.4,h*.6,60,30,'60,76,90',.25);
}
function slip(c,w,h){rag(c,w,h,'#b9b08e',rnd(822),1);say(c,'ARBEITSZETTEL',w/2,22,'700 13px Cinzel,serif',ink);lines(c,['Orrin. Hinteres','Ventil: Leck nur','melden!'],14,46,18,7.6,ink,1.5);rule(c,12,94,w-24);lines(c,['Jeder Fehltag','neue Schuld'],14,110,16,7,red,1.6);stain(c,150,66,34,'60,76,64',.45);soft(c,30,120,30,20,'40,52,44',.4)}
function plan(c,w,h){rag(c,w,h,'#d6cda8',rnd(823),1);say(c,'SCHICHTPLAN',w/2,20,'700 12px Cinzel,serif',ink);for(let i=0;i<5;i++)rule(c,12,34+i*20,w-24);for(let i=0;i<4;i++){c.fillStyle='rgba(60,50,36,.5)';c.fillRect(50+i*30,34,1,80)}['Früh','Spät','Nacht','Pause'].forEach((t,i)=>write(c,t,14,49+i*20,5.8,i>2?red:ink,1.2));times(9,i=>write(c,'x',58+(i*37)%90,49+(i%4)*20,6,ink,1.2));stain(c,120,112,22,'120,72,30',.6)}
// Younger than the wall round them: paler, laid in a hurry, the mortar squeezed out.
function bricks(c,w,h){
 const r=rnd(824),B=46,H=20;c.fillStyle='#8d8578';c.fillRect(0,0,w,h);for(let j=0;j<7;j++)for(let i=-1;i<6;i++){const x=i*B+(j%2)*B/2,y=j*H,k=.82+r()*.3,g=c.createLinearGradient(0,y,0,y+H);g.addColorStop(0,`rgb(${196*k},${138*k},${112*k})`);g.addColorStop(.8,`rgb(${166*k},${106*k},${84*k})`);g.addColorStop(1,`rgb(${100*k},${66*k},${54*k})`);c.fillStyle=g;c.fillRect(x+2,y+2+r()*1.5,B-4,H-4);if(r()<.4)soft(c,x+r()*B,y+r()*H,12,7,'226,214,196',.4)}
 times(300,()=>{c.fillStyle='rgba('+(r()<.5?'40,26,20':'240,226,204')+','+r()*.25+')';c.fillRect(r()*w,r()*h,1+r()*2,1+r()*2)});
}
function sheet(){
 return painted(SHEET,SHEET,c=>{
  const r=rnd(1883),cell=painter(c,cells);c.fillStyle='#fff';c.fillRect(0,0,SHEET,SHEET);stuffs(cell,r,['wood','leaf','linen','tin','leather','brass','grey','plain']);
  notes.forEach((o,i)=>cell('note'+i,note(o,i)));for(const [id,fn] of Object.entries({will,addendum,claim,bill,portrait,house,sweep,register,ticket,slip,plan,bricks}))cell(id,fn);
  cell('blue',(c,w,h)=>{c.fillStyle='#2f4a7a';c.fillRect(0,0,w,h);times(300,()=>{c.fillStyle='rgba('+(r()<.5?'14,24,50':'120,150,200')+','+r()*.16+')';c.fillRect(r()*w,r()*h,2+r()*8,1)});c.strokeStyle='rgba(12,20,44,.8)';c.lineWidth=2;c.beginPath();c.moveTo(0,0);c.lineTo(w/2,h*.62);c.lineTo(w,0);c.stroke();c.strokeStyle='rgba(150,180,226,.5)';c.lineWidth=1;c.beginPath();c.moveTo(0,3);c.lineTo(w/2,h*.62+3);c.lineTo(w,3);c.stroke()});
 });
}
let made;
export class Find extends Plate{
 constructor(){super();this.cells=cells}
 get material(){if(!made){made=reliefSkin(sheet());made.envMapIntensity=.95}return made}
}
