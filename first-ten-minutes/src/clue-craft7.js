import * as T from 'three';
import {TAU,canvas,rnd} from './carve.js';
import {painted} from './tongue.js';
import {reliefSkin,write} from './clue-craft2.js';
import {rag} from './clue-craft3.js';
import {say,soft} from './clue-craft4.js';
import {Plate,painter,stuffs} from './clue-craft6.js';
// Surfaces for the clues of the seventh case: the banker's papers, the tea tin,
// wet nightgowns, the sign from the protest. And the print of a small bare foot.
const SHEET=1024;
const cells={
 account:[0,0,460,320],letter:[460,0,270,350],leaflet:[730,0,230,320],tea:[0,320,300,190],blotter:[300,350,220,160],lid:[520,350,150,150],sign:[0,510,460,190],gown:[460,510,220,290],wicker:[730,320,230,196],
 wood:[0,700,440,90],leaf:[680,520,340,30],linen:[680,550,340,200],tin:[0,790,300,120],leather:[300,800,300,110],brass:[600,800,220,110],wool:[820,750,204,150],grey:[0,910,420,110],plain:[960,960,32,32]
};
const times=(n,fn)=>{for(let i=0;i<n;i++)fn(i)};
export function account(c,w,h){
 const k=w/460,m=230,ink='#1b1c26',red='#8a2018',r=rnd(701);c.save();c.scale(k,k);h/=k;w=460;rag(c,w,h,'#e6dcc0',r,.9);
 for(const s of [0,1]){const x=s*m+18;say(c,s?'Haben':'Soll',s*m+m/2,24,'600 18px Cinzel,serif',ink);c.fillStyle=ink;c.fillRect(x,40,m-38,1.6);times(10,i=>{c.fillStyle='rgba(60,70,96,.28)';c.fillRect(x,70+i*24,m-38,1)});c.fillStyle='rgba(138,32,24,.5)';c.fillRect(x+138,42,1,h-66);c.fillRect(x+142,42,1,h-66)}
 [['Pacht, Markt','120'],['E. Thorne','85'],['E. Thorne','140'],['E. Thorne','210'],['Kohlen','6'],['St. Brigid','312']].forEach(([a,b],i)=>{write(c,a,24,66+i*24,8.2,ink,1.4);write(c,b,164,66+i*24,8.2,ink,1.4)});
 c.strokeStyle=red;c.lineWidth=2;c.beginPath();c.ellipse(112,182,96,13,-.03,0,6.5);c.stroke();write(c,'nicht beglichen',36,216,8.6,red,1.7);
 [['Zinsen','44'],['Pfand, Uhr','9'],['Finch, Lohn','3']].forEach(([a,b],i)=>{write(c,a,m+24,66+i*24,8.2,ink,1.4);write(c,b,m+164,66+i*24,8.2,ink,1.4)});
 // The last line: he fell asleep over it, and the pen ran away down the page.
 write(c,'Verkauf Ha',m+24,138,8.2,ink,1.5);c.strokeStyle=ink;c.lineWidth=1.5;c.beginPath();c.moveTo(m+101,136);c.bezierCurveTo(m+116,134,m+108,166,m+132,196);c.bezierCurveTo(m+146,216,m+130,250,m+160,282);c.stroke();soft(c,m+161,284,9,8,'20,22,36',.95);soft(c,m+161,284,9,8,'20,22,36',.9);
 const g=c.createLinearGradient(m-26,0,m+26,0);g.addColorStop(0,'rgba(60,40,16,0)');g.addColorStop(.5,'rgba(46,28,10,.7)');g.addColorStop(1,'rgba(60,40,16,0)');c.fillStyle=g;c.fillRect(m-26,0,52,h);c.restore();
}
export function eviction(c,w,h){
 const k=w/270,ink='#17171d',r=rnd(702);c.save();c.scale(k,k);h/=k;w=270;rag(c,w,h,'#eadfc4',r,.6);
 say(c,'THORNE',w/2,30,'700 23px Cinzel,serif','#22201c');say(c,'BANKIER · ALTER MARKT',w/2,49,'600 8.5px Cinzel,serif','#4a3c28');c.fillStyle='#4a3c28';c.fillRect(30,59,w-60,1.2);c.fillRect(30,62,w-60,.5);
 ['An die Leitung von','St. Brigid, Ashgrove.','','Die Schuld ist nicht','beglichen. Räumung','zum Monatsende.'].forEach((t,i)=>write(c,t,26,90+i*22,10.2,ink,1.7));write(c,'J. Thorne',122,236,15,ink,2.5);c.strokeStyle=ink;c.lineWidth=1.5;c.beginPath();c.moveTo(116,246);c.bezierCurveTo(170,238,190,254,238,240);c.stroke();
 // Another hand, small and very tidy, each letter beside the other, in violet.
 c.save();c.transform(1,.0,.16,1,0,0);['Du wirst schlafen,','wo du uns hinstellst.'].forEach((t,i)=>{write(c,t,i?-14:-6,292+i*24,10.4,'#4c2470',2)});c.restore();c.strokeStyle='rgba(76,36,112,.75)';c.lineWidth=1;c.beginPath();c.moveTo(38,322);c.lineTo(222,322);c.stroke();
 // Folded twice, once wet: a green rim has dried in the corner.
 for(const y of [h*.34,h*.67]){const g=c.createLinearGradient(0,y-5,0,y+5);g.addColorStop(0,'rgba(80,60,30,0)');g.addColorStop(.5,'rgba(70,50,24,.35)');g.addColorStop(.55,'rgba(255,250,232,.5)');g.addColorStop(1,'rgba(255,250,232,0)');c.fillStyle=g;c.fillRect(0,y-5,w,10)}c.strokeStyle='rgba(70,104,50,.45)';c.lineWidth=2.6;c.beginPath();c.arc(w+8,h+4,52,3.1,4.8);c.stroke();soft(c,w,h,46,46,'92,120,66',.28);c.restore();
}
export function poppy(c,x,y,s,a=0){
 c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);c.strokeStyle='#3c5a34';c.lineWidth=.09;c.lineCap='round';c.beginPath();c.moveTo(0,.4);c.bezierCurveTo(.15,1,-.2,1.6,.05,2.3);c.stroke();c.fillStyle='#4a6a3c';for(const q of [-1,1]){c.beginPath();c.moveTo(0,1.7);c.quadraticCurveTo(q*.7,1.5,q*.8,1.0);c.quadraticCurveTo(q*.3,1.2,0,1.5);c.fill()}
 for(const [px,py,q,col] of [[-.42,-.1,.58,'#8a1c1c'],[.42,-.1,.58,'#961f1d'],[0,-.42,.6,'#b32a22'],[0,.16,.56,'#c43628']]){c.fillStyle=col;c.beginPath();c.ellipse(px,py,q,q*.8,0,0,TAU);c.fill();c.strokeStyle='rgba(60,6,8,.6)';c.lineWidth=.035;for(let i=-2;i<3;i++){c.beginPath();c.moveTo(0,-.05);c.lineTo(px*1.5+i*.12,py*1.6);c.stroke()}}
 c.fillStyle='#16121a';c.beginPath();c.arc(0,-.08,.2,0,TAU);c.fill();c.fillStyle='#b8a060';for(let i=0;i<9;i++){c.beginPath();c.arc(.29*Math.cos(i*.7),-.08+.27*Math.sin(i*.7),.035,0,TAU);c.fill()}c.restore();
}
function tea(c,w,h){
 const r=rnd(703);c.fillStyle='#24463f';c.fillRect(0,0,w,h);times(30,()=>soft(c,r()*w,r()*h,20+r()*40,14+r()*30,r()<.5?'10,26,24':'78,124,108',.25));c.strokeStyle='#c8a052';c.lineWidth=3;c.strokeRect(9,9,w-18,h-18);c.lineWidth=1;c.strokeRect(14,14,w-28,h-28);
 poppy(c,44,62,24,-.14);poppy(c,w-44,62,24,.14);poppy(c,29,120,14,-.3);poppy(c,w-29,120,14,.3);
 c.fillStyle='#eee4c8';c.fillRect(76,34,w-152,h-68);c.strokeStyle='#6a5630';c.lineWidth=1.2;c.strokeRect(80,38,w-160,h-76);times(12,()=>soft(c,80+r()*140,40+r()*110,10+r()*20,6+r()*12,'140,104,50',.12));
 write(c,'Für ruhige',96,82,13,'#2c1c40',2.3);write(c,'Nächte.',108,112,13,'#2c1c40',2.3);write(c,'I. W.',150,142,10.5,'#2c1c40',2);
 times(20,()=>{const a=r()<.5;c.fillStyle='rgba(150,156,150,.8)';c.fillRect(a?r()*w:(r()<.5?1:w-4),a?(r()<.5?1:h-4):r()*h,2+r()*3,1.5+r()*2)});
}
export function leaflet(c,w,h){
 const k=w/230,ink='#1a1614';c.save();c.scale(k,k);h/=k;w=230;rag(c,w,h,'#e4d8b4',rnd(704),.7);c.strokeStyle='#2a4a34';c.lineWidth=3;c.strokeRect(9,9,w-18,h-18);c.lineWidth=1;c.strokeRect(14,14,w-28,h-28);
 say(c,'BROT',w/2,44,'700 34px Cinzel,serif',ink);say(c,'FÜR WAISEN',w/2,74,'700 21px Cinzel,serif',ink);c.fillStyle='#2a4a34';c.fillRect(34,90,w-68,2);
 // Two raised hands and a loaf between them.
 c.fillStyle='#2a4a34';c.beginPath();c.ellipse(w/2,132,42,20,0,0,TAU);c.fill();c.strokeStyle='#e4d8b4';c.lineWidth=2.4;for(const x of [-18,0,18]){c.beginPath();c.moveTo(w/2+x-5,122);c.lineTo(w/2+x+5,140);c.stroke()}c.strokeStyle='#2a4a34';c.lineCap='round';for(const s of [-1,1]){c.lineWidth=11;c.beginPath();c.moveTo(w/2+s*84,186);c.quadraticCurveTo(w/2+s*72,160,w/2+s*50,152);c.stroke();c.lineWidth=5;times(4,i=>{c.beginPath();c.moveTo(w/2+s*54,152);c.lineTo(w/2+s*(38-i*2),142+i*7);c.stroke()})}
 say(c,'KEINE RÄUMUNG',w/2,208,'700 17px Cinzel,serif','#7e1c18');say(c,'VON ST. BRIGID',w/2,228,'700 17px Cinzel,serif','#7e1c18');c.fillStyle=ink;c.fillRect(34,243,w-68,1);say(c,'Vor dem Kontor Thorne',w/2,258,'600 10.5px Cinzel,serif',ink);say(c,'C. Benning',w/2,278,'600 10.5px Cinzel,serif',ink);c.restore();
}
function sign(c,w,h){
 const r=rnd(705);c.fillStyle='#d8ccb0';c.fillRect(0,0,w,h);for(let i=1;i<4;i++){c.fillStyle='rgba(40,24,12,.75)';c.fillRect(0,i*h/4,w,2.4)}times(180,()=>{const x=r()*w,y=r()*h;c.strokeStyle='rgba('+(r()<.6?'92,64,36':'255,248,226')+','+(.08+r()*.25)+')';c.lineWidth=.6+r()*1.2;c.beginPath();c.moveTo(x,y);c.lineTo(x+40+r()*120,y+r()*3-1.5);c.stroke()});
 const t=(s,y,q)=>{for(let i=0;i<5;i++)say(c,s,w/2+r()*2.4-1.2,y+r()*2.4-1.2,'700 '+q+'px Cinzel,serif','rgba(32,56,42,.55)')};t('BREAD FOR',58,60);t('ORPHANS',134,72);c.strokeStyle='rgba(32,56,42,.8)';c.lineCap='round';for(const x of [92,170,318]){c.lineWidth=2.4+r()*2;c.beginPath();c.moveTo(x,158);c.lineTo(x+1,168+r()*18);c.stroke()}
 times(26,()=>soft(c,r()*w,h*(.6+r()*.4),10+r()*40,8+r()*20,'50,40,26',.3));
}
function gown(c,w,h){
 // From the collar down: clean linen, then wet, then green with duckweed.
 c.fillStyle='#f2efe4';c.fillRect(0,0,w,h);const r=rnd(706),g=c.createLinearGradient(0,h*.45,0,h);g.addColorStop(0,'rgba(120,140,128,0)');g.addColorStop(.35,'rgba(112,132,112,.5)');g.addColorStop(.75,'rgba(74,104,60,.85)');g.addColorStop(1,'rgba(44,72,38,.95)');c.fillStyle=g;c.fillRect(0,0,w,h);
 times(40,()=>{const x=r()*w;soft(c,x,h*(.6+r()*.12),8+r()*22,18+r()*44,'84,110,74',.32)});times(1500,i=>{const x=r()*w,y=r()*h;c.strokeStyle=i%2?'rgba(60,70,60,'+(.04+r()*.12)+')':'rgba(255,255,250,.18)';c.lineWidth=.8;c.beginPath();c.moveTo(x,y);i%4<2?c.lineTo(x+5,y):c.lineTo(x,y+6);c.stroke()});
 times(420,()=>{const y=1-r()**2*.36;c.fillStyle=['#5f8a34','#86b048','#3f6a2a'][Math.floor(r()*3)];c.beginPath();c.ellipse(r()*w,y*h,1.8+r()*2.2,1.4+r()*1.6,r()*3,0,TAU);c.fill()});
}
function wicker(c,w,h){
 c.fillStyle='#4a3018';c.fillRect(0,0,w,h);const X=14,Y=12;for(let j=0;j*Y<h;j++)for(let i=0;i*X<w+X;i++){const up=(i+j)%2,x=i*X-X/2,y=j*Y,g=c.createLinearGradient(0,y,0,y+Y);g.addColorStop(0,'#7a5630');g.addColorStop(.4,up?'#e0ba80':'#8a6438');g.addColorStop(1,'#4c321a');c.fillStyle=g;if(up){c.beginPath();c.ellipse(x+X/2,y+Y/2,X*.72,Y*.47,0,0,TAU);c.fill()}}
}
function sheet(){
 return painted(SHEET,SHEET,c=>{
  const r=rnd(1871),cell=painter(c,cells);c.fillStyle='#fff';c.fillRect(0,0,SHEET,SHEET);
  stuffs(cell,r,['wood','leaf','linen','tin','leather','brass','wool','grey','plain']);
  cell('account',account);cell('letter',eviction);cell('leaflet',leaflet);cell('tea',tea);cell('sign',sign);cell('gown',gown);cell('wicker',wicker);
  cell('blotter',(c,w,h)=>{rag(c,w,h,'#d8a8a0',r,.5);times(9,i=>{c.save();c.translate(w,0);c.scale(-1,1);write(c,['Zinsen','Pfand','J. Thorne','312','Pacht'][i%5],20+r()*120,22+i*15,6+r()*3,'rgba(40,36,70,.4)',1.2);c.restore()})});
  cell('lid',(c,w,h)=>{c.fillStyle='#24463f';c.fillRect(0,0,w,h);times(12,()=>soft(c,r()*w,r()*h,20,16,r()<.5?'10,26,24':'78,124,108',.3));c.strokeStyle='#c8a052';c.lineWidth=3;c.strokeRect(9,9,w-18,h-18);poppy(c,w/2,56,28)});
 });
}
let made;
export class Trove extends Plate{
 constructor(){super();this.cells=cells}
 get material(){if(!made){made=reliefSkin(sheet());made.envMapIntensity=.95}return made}
}
// A small bare foot, left one, toes up: black and damp, with dust pushed to its edge.
let foot;
export function barefoot(){
 return foot??=canvas(128,256,c=>{
  const oval=(x,y,a,b,q=0)=>{c.beginPath();c.ellipse(x,y,a,b,q,0,TAU);c.fill()},shape=()=>{oval(60,206,24,31);c.beginPath();c.moveTo(36,206);c.bezierCurveTo(30,160,20,130,24,104);c.bezierCurveTo(30,72,92,64,100,96);c.bezierCurveTo(106,124,74,140,76,168);c.bezierCurveTo(78,186,86,196,83,208);c.closePath();c.fill();oval(92,50,14,17,.1);oval(69,43,9,11);oval(51,48,8,10);oval(36,58,7,9);oval(24,71,6,8)};
  c.filter='blur(7px)';c.fillStyle='rgba(120,116,110,.75)';c.save();c.translate(64,128);c.scale(1.08,1.05);c.translate(-64,-128);shape();c.restore();c.filter='blur(1.6px)';c.fillStyle='#050507';shape();
  c.filter='blur(1px)';c.globalCompositeOperation='destination-out';const r=rnd(707);times(46,()=>{c.fillStyle='rgba(0,0,0,'+(.1+r()*.35)+')';oval(16+r()*96,34+r()*200,1+r()*4,1+r()*5)});
 });
}
// Prints on the floor or on a sheet: [x, y, z, direction, left or right, how clear].
export function prints(root,list,{length=.2,wet=1,name='prints'}={}){
 const pos=[],nor=[],uv=[],col=[],index=[];
 list.forEach(([x,y,z,a,left,k],i)=>{const s=Math.sin(a),c=Math.cos(a),w=length*.52,b=i*4;for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){const q=(u-.5)*w,d=(v-.5)*length*1.04;pos.push(x+s*d+c*q,y+i*.00002,z+c*d-s*q);nor.push(0,1,0);uv.push(left?1-u:u,v);col.push(1,1,1,k)}index.push(b,b+1,b+2,b,b+2,b+3)});
 const g=new T.BufferGeometry();for(const [n,q,m] of [['position',pos,3],['normal',nor,3],['uv',uv,2],['color',col,4]])g.setAttribute(n,new T.Float32BufferAttribute(q,m));g.setIndex(index);
 const map=barefoot();map.colorSpace=T.SRGBColorSpace;
 // Dry soot swallows every light, only a wet print shines.
 const m=new T.Mesh(g,new (wet?T.MeshStandardMaterial:T.MeshLambertMaterial)({map,vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,...wet&&{roughness:.42,metalness:0,envMapIntensity:.4},emissive:0x2aa89a,emissiveIntensity:0,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));
 m.name=name;m.receiveShadow=true;root.add(m);return m;
}
// Steps along a path of points, left and right, a child's stride apart.
export function walk(points,stride=.33,wide=.055){
 const curve=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z)),false,'centripetal'),n=Math.round(curve.getLength()/stride),r=rnd(708),out=[];
 for(let i=0;i<=n;i++){const p=curve.getPointAt(i/n),t=curve.getTangentAt(i/n),a=Math.atan2(t.x,t.z),s=i%2?1:-1;out.push([p.x+Math.cos(a)*s*wide+(r()-.5)*.03,0,p.z-Math.sin(a)*s*wide+(r()-.5)*.03,a+s*.09+(r()-.5)*.12,i%2===0,.72+r()*.28])}
 return out;
}
