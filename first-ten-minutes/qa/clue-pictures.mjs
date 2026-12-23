// Small pictures of the clues for the notebook, drawn from the same models.
// node qa/clue-pictures.mjs   writes data/clues/<clue>.webp
import {build} from 'esbuild';
import {launch} from './browser.mjs';
import {mkdirSync,writeFileSync} from 'node:fs';
const source=`
import * as T from 'three';
import {Mold,Marks} from '../src/clue-craft.js';
import {Find as Side} from '../src/clue-craft-side.js';
import * as jobs from '../src/clue-models-side.js';
import {print} from '../src/evidence.js';
import {buildTraces} from '../src/evidence2.js';
import {Relic,write,sign,pen,noise} from '../src/clue-craft2.js';
import * as second from '../src/clue-models2.js';
import {Trace,rag,stiff} from '../src/clue-craft3.js';
import * as third from '../src/clue-models3.js';
import {Prop,say,three} from '../src/clue-craft4.js';
import * as fourth from '../src/clue-models4.js';
import {Find,anchor} from '../src/clue-craft5.js';
import * as fifth from '../src/clue-models5.js';
import {Plate,glassware} from '../src/clue-craft6.js';
import * as sixth from '../src/clue-models6.js';
import {coldSpots,floating} from '../src/evidence6.js';
import {Trove,prints,walk} from '../src/clue-craft7.js';
import * as seventh from '../src/clue-models7.js';
import {Orbit,star,watermark} from '../src/clue-craft9.js';
import * as ninth from '../src/clue-models9.js';
import {ghostBook,eyepiece} from '../src/evidence9.js';
import {threads,wet} from '../src/evidence7.js';
import * as own from '../src/clue-models.js';
import {appendProp} from '../props-codex/index.js';
import {lamp} from '../src/iron.js';
import {frostGlass} from '../src/frost.js';
import {masonry,canvas,rnd} from '../src/carve.js';
import {grain,makeSky} from '../src/sky.js';
const W=420,H=280,r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setPixelRatio(1);r.setSize(W*3,H*3);document.body.append(r.domElement);
r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.25;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
const scene=new T.Scene();const sky=makeSky(scene,r,grain());sky.visible=false;scene.environmentIntensity=.9;
const ground=document.createElement('canvas');ground.width=ground.height=512;{const c=ground.getContext('2d'),g=c.createRadialGradient(230,215,10,256,256,300);g.addColorStop(0,'#39424c');g.addColorStop(.5,'#1a232c');g.addColorStop(1,'#070c12');c.fillStyle=g;c.fillRect(0,0,512,512)}
const tex=new T.CanvasTexture(ground);tex.colorSpace=T.SRGBColorSpace;scene.background=tex;
const key=new T.DirectionalLight(0xffc98a,3.4),rim=new T.DirectionalLight(0x86b4ff,2.6),fill=new T.HemisphereLight(0x9db4d8,0x33291f,1.1);
key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.radius=5;scene.add(key,key.target,rim,rim.target,fill);
const floor=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShadowMaterial({opacity:.55}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
const cam=new T.PerspectiveCamera(24,W/H,.01,50),old=masonry(grain());
let now;
// --- Case 2. Files from the archive exist only as pictures, so they are made here.
const paper=(c,w,h,seed,base='#e2d3aa')=>{
 const r=rnd(seed),blot=(x,y,q,rgb,a)=>{const g=c.createRadialGradient(x,y,0,x,y,q);g.addColorStop(0,'rgba('+rgb+','+a+')');g.addColorStop(1,'rgba('+rgb+',0)');c.fillStyle=g;c.fillRect(x-q,y-q,q*2,q*2)};
 c.fillStyle=base;c.fillRect(0,0,w,h);for(let i=0;i<40;i++)blot(r()*w,r()*h,30+r()*120,i%3?'120,82,36':'255,248,224',.05+r()*.12);
 for(let i=0;i<50;i++){const a=r()*4,x=a<1?r()*w:a<2?w:a<3?r()*w:0,y=a<1?0:a<2?r()*h:a<3?h:r()*h;blot(x,y,20+r()*50,'96,60,24',.14+r()*.16)}
 for(let i=0;i<2600;i++){c.fillStyle='rgba(90,64,30,'+r()*.2+')';c.fillRect(r()*w,r()*h,1+r(),1+r())}return r;
};
const sheet=(w,h,W,H,paint,bend=.006)=>{
 const map=canvas(w,h,paint);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;const g=new T.PlaneGeometry(W,H,24,24),p=g.attributes.position;
 for(let i=0;i<p.count;i++){const x=p.getX(i)/W+.5,y=p.getY(i)/H+.5;p.setZ(i,bend*(1.05+Math.sin(x*4+y*2)+Math.max(0,x-.8)*Math.max(0,.3-y)*90))}g.computeVertexNormals();g.rotateX(-Math.PI/2);
 const m=new T.Mesh(g,new T.MeshStandardMaterial({map,roughness:.95,side:T.DoubleSide}));m.castShadow=m.receiveShadow=true;return m;
};
const text=(c,t,x,y,font,ink='#1c140c')=>{c.fillStyle=ink;c.font=font;c.textBaseline='middle';c.fillText(t,x,y)};
const folder=(g,W,H,hue)=>{g.wear('grey',1.6,()=>{g.beam(0,-.004,0,W+.03,.005,H+.03,hue,.2,{b:.0015,edge:1.3});g.rotate(-W/2-.02,-.004,0,0,0,.12,()=>g.beam(-W/2-.02,0,0,W+.02,.005,H+.03,hue,.2,{b:.0015,edge:1.3}))})};
Object.assign(pen,{J:[.8,[.2,1.7,.75,1.95,.55,1.6,.4,-.4,.2,-.9,.0,-.5,.8,.2]],N:[1.2,[.1,0,.2,1.9,.75,.05,.95,2,1.2,1.9]],R:[1,[.15,1.9,.12,0],[.05,1.7,.6,2,.75,1.4,.2,1,.45,.8,.8,0,1,.1]],j:[.5,[0,.2,.2,1,.15,-.7,-.05,-1,-.1,-.7,.5,.2],[.22,1.5,.25,1.56]]});
const cloud=noise(8),fine=noise(13),soft=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
// Trodden earth or stone flags to lie on. It hides the skirts of clues that sit in the ground.
const earth=(g,W,x,z,cell,a,b,bump,tile=5,dig=()=>0)=>{const q=(u,v)=>[x+(u-.5)*W,z+(.5-v)*W];g.grid(56,56,(u,v)=>{const [X,Z]=q(u,v);return [X,-dig(X,Z)+bump*(cloud(X*7/W*2,Z*7/W*2)+.4*fine(X*30/W,Z*30/W)-1),Z]},{cell,uv:(u,v)=>[u*tile,v*tile*(cell==='grey'?3.5:.67)],hue:(u,v)=>{const [X,Z]=q(u,v),k=cloud(X*9/W+4,Z*9/W),d=dig(X,Z);return d>.03?new T.Color(0x9c8048).lerp(new T.Color(0x4a3c24),Math.min(1,d*2.2+k*.3)):new T.Color(a).lerp(new T.Color(b),k)},finish:.05})};
const scenes={
 open_grave(g){
  earth(g,3.4,0,0,'clay',0x4c4a30,0x2a2c1a,.05,14,(x,z)=>.42*soft(.5,.43,Math.abs(x-.02))*soft(.86,.79,Math.abs(z-.23)));g.rotate(-.02,-.02,-1.02,-.03,.03,.03,second.headstone);g.rotate(.32,.13,-.84,-.45,-.1,0,second.wreath);g.rotate(.04,-.34,.24,.04,.06,.02,second.coffin);
 },
 moll_shovel(g){earth(g,1.8,-.2,-.9,'clay',0x6a5a38,0x3e3422,.02,11);g.rotate(0,.045,0,-Math.PI/2+.05,.35,0,second.spade);g.at(.09,.006,-.88,-.2,second.stamp)},
 vey_payment:second.jacket,hymn_sheet:second.hymn,
 anselm_book(g){g.wear('wood',1.1,()=>{for(let i=0;i<4;i++)g.beam(0,-.03,(i-1.5)*.17,1.3,.05,.167,[0x5c4029,0x6b4a30,0x55391f,0x654529][i],.3,{b:.004,edge:1.4})});second.cashbook(g);second.takings(g)},
 medallion(g){earth(g,1.4,0,0,'grey',0x59646c,0x3c464e,.0012,5);second.medallion(g);second.drift(g)},
 music_box(g){second.musicbox(g);g.at(-.003,second.works,-.012,0,second.cylinder)},
 cold_draft(g,now){
  // The haze comes from the game itself, only the stone is a simple one.
  const world={id:'ebba',root:new T.Group()},step=buildTraces(world);step({clues:['cold_draft'],flags:[],quests:{}},1,7.4);const air=world.root.getObjectByName('draft');air.position.set(-32,0,-8.8);now.add(air,air.clone(),air.clone());
  const stone=new Mold();stone.box(0,.0,0,6,.04,6,0x2c363e);stone.box(0,.06,0,1.8,.12,2.2,0x5a666e);
  stone.rotate(0,.123,0,-Math.PI/2,0,0,()=>{for(const [r,t] of [[.52,.012],[.44,.006],[.13,.012]])stone.ring(0,0,0,r,t,0x12181c,.1,40);for(const s of [-1,1])stone.ring(0,-s*.22,0,.44,.012,0x12181c,.1,20,s>0?.52:-2.62,s>0?2.62:-.52);stone.ball(0,0,0,.06,0x12181c,.1,10,.06,.01)});stone.make(old,now);
 },
 hester_diary(g,now){
  // A girl's diary with a clasp, open at the last evening.
  g.wear('cloth',4,()=>g.beam(0,.004,0,.3,.008,.205,0x7a3340,.3,{b:.002,edge:1.4}));g.beam(.156,.008,0,.022,.006,.03,0xc89a48,2.8,{b:.002});
  for(const s of [-1,1])g.wear('leaf',2,()=>g.beam(s*.071,.014,0,.136,.012,.188,0xd8c49a,.1,{b:.001}));
  const page=sheet(1000,680,.278,.188,(c,w,h)=>{
   paper(c,w,h,5,'#ecdfbd');c.strokeStyle='rgba(90,110,130,.35)';c.lineWidth=1.5;for(let y=90;y<h-30;y+=58)for(const x of [40,w/2+40]){c.beginPath();c.moveTo(x,y);c.lineTo(x+w/2-80,y);c.stroke()}
   const ink='#22304e';['Jede Nacht','singt jemand','in der Ruine.','Sie ruft mich','bei meinem','Namen.'].forEach((t,i)=>write(c,t,60,84+i*87,28,ink,4));write(c,'Heute',w/2+90,170,36,ink,5);write(c,'gehe ich hin.',w/2+66,262,34,ink,5);
   // A pressed daisy and the notes she keeps hearing.
   c.save();c.translate(w*.78,h*.68);for(let i=0;i<9;i++){c.rotate(Math.PI*2/9);c.fillStyle=i%2?'#cbb98e':'#d9caa4';c.beginPath();c.ellipse(0,-44,15,34,0,0,7);c.fill();c.strokeStyle='rgba(110,84,44,.6)';c.stroke()}c.fillStyle='#a07a30';c.beginPath();c.arc(0,0,17,0,7);c.fill();c.strokeStyle='#5d6236';c.lineWidth=7;c.beginPath();c.moveTo(8,20);c.quadraticCurveTo(40,90,20,190);c.stroke();c.restore();
   const q=c.createLinearGradient(w/2-70,0,w/2+70,0);q.addColorStop(0,'rgba(60,40,16,0)');q.addColorStop(.5,'rgba(50,32,12,.75)');q.addColorStop(1,'rgba(60,40,16,0)');c.fillStyle=q;c.fillRect(w/2-70,0,140,h);
  },.0016);page.position.y=.0235;now.add(page);
  g.grid(2,12,(u,v)=>[-.002+(u-.5)*.007+.008*Math.sin(v*5),.026-.02*Math.max(0,v-.8)*5,-.09+v*.22],{cell:'cloth',uv:(u,v)=>[u*.1,v],hue:0x35607a,finish:.3});
 },
 fire_report(g,now){
  folder(g,.26,.35,0x7d6a45);now.add(sheet(780,1050,.26,.35,(c,w,h)=>{
   const r=paper(c,w,h,21);c.textAlign='center';text(c,'Der Brand von St. Ebba',w/2,96,'500 50px Cinzel,serif');text(c,'Bericht der Wache Kettlegate',w/2,150,'32px Garamond,serif');c.fillStyle='#1c140c';c.fillRect(80,182,w-160,3);
   // An engraving of the burning chapel.
   c.save();c.translate(130,210);c.fillStyle='#cdb988';c.fillRect(0,0,520,300);c.beginPath();c.rect(0,0,520,300);c.clip();
   for(let i=0;i<900;i++){const x=r()*520,y=r()*250,f=Math.hypot((x-260)/190,(y-130)/120);c.strokeStyle='rgba(30,20,12,'+(f>1?.5:.16)+')';c.lineWidth=1.4;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+12,y-8,x+30,y-4);c.stroke()}
   for(let i=0;i<34;i++){const x=120+r()*280,y=170-r()*40,l=40+r()*95;c.fillStyle=i%3?'#a8431c':'#d98a34';c.beginPath();c.moveTo(x-12,y);c.quadraticCurveTo(x-16,y-l*.6,x+4*r(),y-l);c.quadraticCurveTo(x+16,y-l*.4,x+12,y);c.fill()}
   c.fillStyle='#17110c';c.beginPath();c.moveTo(90,300);c.lineTo(90,170);c.lineTo(150,120);c.lineTo(200,170);c.lineTo(215,170);c.lineTo(215,90);c.lineTo(262,34);c.lineTo(308,90);c.lineTo(308,170);c.lineTo(390,150);c.lineTo(430,190);c.lineTo(430,300);c.fill();
   c.fillStyle='#e8a040';for(const [x,y] of [[128,190],[176,190],[238,120],[266,120],[335,195],[385,195]]){c.beginPath();c.moveTo(x,y+60);c.lineTo(x,y+16);c.quadraticCurveTo(x+10,y-8,x+20,y+16);c.lineTo(x+20,y+60);c.fill()}
   c.fillStyle='#120d08';c.fillRect(0,272,520,28);for(let i=0;i<14;i++)c.fillRect(10+i*38+r()*8,254+r()*8,13,26);c.restore();c.strokeStyle='#1c140c';c.lineWidth=4;c.strokeRect(130,210,520,300);
   c.textAlign='left';['Tote: Lilian Vey, 7 Jahre.','Die Mutter, Miriam Vey, schwor','am Grab, das Kind zurückzuholen,','„koste es, was es wolle“.'].forEach((t,i)=>text(c,t,100,575+i*62,'44px Garamond,serif'));c.strokeStyle='#8c2c1c';c.lineWidth=5;c.beginPath();c.moveTo(98,787);c.lineTo(530,784);c.stroke();
   for(let i=0;i<2;i++)for(let x=100;x<w-130;x+=22+r()*60){c.fillStyle='rgba(28,20,12,.7)';c.fillRect(x,840+i*46,14+r()*34,5)}
   c.save();c.translate(600,930);c.rotate(-.2);c.strokeStyle='rgba(140,36,24,.8)';c.lineWidth=7;c.strokeRect(-120,-40,240,80);c.textAlign='center';text(c,'ARCHIV',0,3,'500 44px Cinzel,serif','rgba(140,36,24,.85)');c.restore();
  }));
 },
 church_plan(g,now){
  now.add(sheet(1100,860,.42,.33,(c,w,h)=>{
   const r=paper(c,w,h,33,'#dfd2ae'),ink='#23344a',line=(p,l=4,dash=[])=>{c.setLineDash(dash);c.strokeStyle=ink;c.lineWidth=l;c.beginPath();p.forEach(([x,y],i)=>c[i?'lineTo':'moveTo'](x,y));c.stroke();c.setLineDash([])};
   c.textAlign='center';text(c,'St. Ebba',w/2,70,'500 58px Cinzel,serif',ink);text(c,'Grundriss der Kapelle, 1712',w/2,118,'32px Garamond,serif',ink);
   // Walls in hatching, seen from above. The altar is on the right.
   const X=150,Y=190,W=800,H=430,t=26;c.fillStyle='rgba(35,52,74,.75)';c.fillRect(X,Y,W,t);c.fillRect(X,Y+H-t,W,t);c.fillRect(X+W-t,Y,t,H);c.fillRect(X,Y,t,150);c.fillRect(X,Y+H-150,t,150);
   c.fillStyle='#dfd2ae';for(let i=0;i<4;i++)for(const y of [Y,Y+H-t])c.fillRect(X+110+i*160,y+6,62,t-12);
   for(let i=0;i<4;i++)for(const y of [Y+112,Y+H-112]){c.fillStyle='rgba(35,52,74,.8)';c.beginPath();c.arc(X+130+i*130,y,17,0,7);c.fill()}
   line([[X+650,Y+130],[X+720,Y+130],[X+720,Y+H-130],[X+650,Y+H-130],[X+650,Y+130]]);c.textAlign='center';c.save();c.translate(X+685,Y+H/2);c.rotate(-Math.PI/2);text(c,'Altar',0,0,'32px Garamond,serif',ink);c.restore();
   // What nobody mentions any more, dashed in red below the choir.
   c.fillStyle='rgba(150,44,28,.16)';c.fillRect(X+430,Y+64,320,H-128);c.strokeStyle='#96301e';c.lineWidth=6;c.setLineDash([18,11]);c.strokeRect(X+430,Y+64,320,H-128);c.setLineDash([]);for(let i=0;i<7;i++){c.lineWidth=3.5;c.beginPath();c.moveTo(X+440+i*18,Y+H/2-34);c.lineTo(X+440+i*18,Y+H/2+34);c.stroke()}
   text(c,'Krypta',X+530,Y+100,'500 46px Cinzel,serif','#96301e');write(c,'darunter',X+590,Y+H+66,25,'#96301e',4);c.lineWidth=4;c.beginPath();c.moveTo(X+640,Y+H+30);c.quadraticCurveTo(X+600,Y+H-10,X+590,Y+H-58);c.stroke();
   line([[150,760],[550,760]],5);for(let i=0;i<=4;i++)line([[150+i*100,746],[150+i*100,774]],4);text(c,'0        10        20 Fuss',330,800,'28px Garamond,serif',ink);
   c.save();c.translate(930,740);line([[0,-60],[16,0],[0,60],[-16,0],[0,-60]],4);line([[-46,0],[46,0]],3);text(c,'N',0,-82,'500 32px Cinzel,serif',ink);c.restore();
   c.strokeStyle='rgba(90,60,26,.3)';c.lineWidth=5;for(const x of [w/3,w*2/3]){c.beginPath();c.moveTo(x,0);c.lineTo(x+4,h);c.stroke()}c.beginPath();c.moveTo(0,h/2);c.lineTo(w,h/2+3);c.stroke();void r;
  },.005));
  g.wear('brass',4,()=>{g.beam(-.19,.012,-.14,.05,.014,.022,0xb8863a,2.7,{b:.003});g.beam(.19,.012,.12,.022,.014,.05,0xb8863a,2.7,{b:.003})});
 },
 choir_members(g,now){
  folder(g,.27,.35,0x5d4632);now.add(sheet(810,1050,.27,.35,(c,w,h)=>{
   const r=paper(c,w,h,47);c.textAlign='center';sign(c,w/2,100,58,'#17363a',1.1);text(c,'Chor von St. Ebba',w/2,206,'500 52px Cinzel,serif');text(c,'Leitung: Miriam Vey',w/2,266,'40px Garamond,serif');c.fillStyle='#1c140c';c.fillRect(90,302,w-180,3);
   c.textAlign='left';const rows=[['E. Pell','Sopran'],['M. Arden','Alt'],['T. Ames','Tenor'],['Moll','Bälgetreter'],['H. Tarrant','Bass']];
   rows.forEach(([a,b],i)=>{const y=372+i*82;if(i===3){c.fillStyle='rgba(150,44,28,.14)';c.fillRect(76,y-36,w-152,72);c.strokeStyle='#96301e';c.lineWidth=5;c.beginPath();c.ellipse(w/2,y,w/2-62,46,-.015,0,6.5);c.stroke()}text(c,a,112,y,'44px Garamond,serif');c.textAlign='right';text(c,b,w-112,y,'44px Garamond,serif');c.textAlign='left';c.fillStyle='rgba(28,20,12,.3)';c.fillRect(100,y+40,w-200,2)});
   write(c,'schuldet ihr noch etwas',130,850,29,'#96301e',4.4);void r;
  }));
  // The file was sealed. Now the wax is in two halves.
  for(const [x,z,a] of [[.085,.128,.3],[.1,.146,-.4]])g.at(x,.014,z,a,()=>g.shard(Array.from({length:12},(_,i)=>{const t=i*Math.PI/11;return [.026*Math.cos(t)*(1+.1*Math.sin(i*5)),.026*Math.sin(t)*(1+.08*Math.sin(i*3))]}),.007,0x7c1f1a,0x5a1411,.75));
  g.tube([[-.15,.012,.09],[-.05,.016,.1],[.06,.014,.13],[.1,.012,.135],[.17,.004,.17]],.0016,{steps:20,sides:5,hue:0xb39a68,finish:.1});
 }
};
// --- Case 3. The station's traces are the game's own models, the rest is paper and silver.
const planks=(g,hue=0x5c4029)=>g.wear('wood',1.1,()=>{for(let i=0;i<6;i++)g.beam(0,-.026,(i-2.5)*.17,1.6,.05,.167,new T.Color(hue).multiplyScalar(.8+(i*7%5)*.09),.3,{b:.004,edge:1.4})});
const traces={
 ash_boots:third.bootRack,duty_roster(g){planks(g);third.roster(g)},planted_note:third.drawer,
 rook_locker(g){third.lockers(g);g.at(third.rookAt,1.011,0,0,()=>third.robe(g));g.at(...third.hinge,2.1,()=>third.lockerDoor(g))},
 cell_sigil(g){for(let i=-3;i<4;i++)g.at(i*.15,-.6,-.045,0,()=>g.turn(0,0,0,[[0,.024],[1.2,.024]],0x4a4e54,2.5,14));g.wear('steel',1,()=>g.beam(0,-.03,-.03,1.2,.07,.03,0x4a4e54,2.5,{b:.004,edge:1.5}));third.lockPlate(g,true)},
 bell_missing(g){third.bellFrame(g,true)},
 fenwick_fibres(g){planks(g,0x4a3a30);third.fibres(g);g.rotate(.1,.004,.03,0,.5,PI/2,()=>g.turn(0,-.08,0,[[0,.0012],[.05,.0035],[.15,.004],[.155,0]],0xa8b0b6,2.8,8))},
 halloway_candles(g){planks(g);g.at(-.075,0,-.03,0,()=>third.candlestick(g));g.at(.09,0,.02,.4,()=>third.candlestick(g));g.rotate(.0,.0015,.11,0,.3,0,()=>g.beam(0,0,0,.075,.0025,.042,0xe6d8b0,.05,{b:.0005,edge:1.1}))},
 halloway_oil(g){planks(g,0x4a3426);const r=rnd(5);for(let i=0;i<7;i++)third.silverCoin(g,-.052+(r()-.5)*.003,i*.0031,-.012+(r()-.5)*.003,r()*6);for(let i=0;i<4;i++)third.silverCoin(g,-.018+(r()-.5)*.002,i*.0031,-.042,r()*6);
  for(const [x,y,z,a,k] of [[.0,.001,.022,.1,0],[.046,.001,.004,.5,0],[.03,.006,-.022,-.4,.16],[-.034,.001,.042,.9,0],[.068,.001,.036,2.1,0]])third.silverCoin(g,x,y,z,a,k)},
 pimm_ledger(g,now){
  planks(g,0x6a4a30);third.openBook(g,.46,.32,'plain',0x1f3f3a);
  now.add(page3(980,690,.45,.312,(c,w,h)=>{
   const r=rnd(61),ink='#1c2430',m=w/2;rag(c,w,h,'#e9dfc4',r,1.4);
   for(const s of [0,1]){const x=s*m+36;c.textAlign='center';text(c,s?'Zweite Nacht':'Erste Nacht',s*m+m/2,52,'500 34px Cinzel,serif',ink);c.fillStyle=ink;c.fillRect(x,80,m-72,2.5);c.textAlign='left';for(const [t,q] of [['Besucher',0],['Von',212],['Bis',312]])text(c,t,x+q,104,'25px Garamond,serif',ink);
    for(let i=0;i<8;i++){c.fillStyle='rgba(74,96,110,.45)';c.fillRect(x,168+i*58,m-72,1.5)}
    const rows=s?[['Holt','10','6'],['Bell','2','3']]:[['Mills','4','5'],['Holt','9','6']];
    rows.forEach(([a,b,d],i)=>{const y=162+i*58,own=a==='Holt';if(own){c.fillStyle='rgba(196,150,40,.2)';c.fillRect(x-8,y-42,m-56,54)}write(c,a,x+4,y,own?23:19,ink,own?4.4:3.4);write(c,b,x+216,y,19,ink,3.4);write(c,d,x+316,y,19,ink,3.4)});
    text(c,'Oberschwester',x,430,'25px Garamond,serif',ink);write(c,'R. Hale',x+6,494,25,'#3c2a66',4.2);c.strokeStyle='#3c2a66';c.lineWidth=3;c.beginPath();c.moveTo(x+2,510);c.quadraticCurveTo(x+130,496,x+262,508);c.stroke();
    c.save();c.translate(x+300,560);c.rotate(-.2+s*.3);c.strokeStyle='rgba(34,84,78,.75)';c.lineWidth=5;c.beginPath();c.arc(0,0,58,0,7);c.stroke();c.lineWidth=2.5;c.beginPath();c.arc(0,0,48,0,7);c.stroke();c.fillStyle='rgba(34,84,78,.8)';c.fillRect(-7,-28,14,56);c.fillRect(-28,-7,56,14);c.restore();
   }
   const q=c.createLinearGradient(m-60,0,m+60,0);q.addColorStop(0,'rgba(60,40,16,0)');q.addColorStop(.5,'rgba(50,32,12,.75)');q.addColorStop(1,'rgba(60,40,16,0)');c.fillStyle=q;c.fillRect(m-60,0,120,h);
  }))},
 police_report_barnaby(g,now){
  planks(g,0x4a3426);g.wear('leather',2,()=>g.beam(0,.003,0,.3,.006,.385,0x2a4440,.3,{b:.002,edge:1.5}));
  const p=sheet(800,1050,.265,.35,(c,w,h)=>{
   const r=rnd(77),ink='#1a140d',b='#1a2646';rag(c,w,h,'#e6dab6',r,1.5);c.textAlign='center';text(c,'FESTNAHMEBERICHT',w/2,92,'500 54px Cinzel,serif',ink);text(c,'Wache Kettlegate',w/2,148,'36px Garamond,serif',ink);c.fillStyle=ink;c.fillRect(70,184,w-140,3);c.textAlign='left';
   [['Name:','Barnaby J.'],['Fund:','2 Silberleuchter'],['Ort:','Ruine von St. Ebba'],['Zeuge:','keiner']].forEach(([a,t],i)=>{const y=262+i*112;text(c,a,76,y,'38px Garamond,serif',ink);c.fillStyle='rgba(26,20,13,.35)';c.fillRect(76,y+34,w-152,2);write(c,t,206,y+18,i===3?34:29,b,5)});
   c.strokeStyle='#9a2c1c';c.lineWidth=6;c.beginPath();c.ellipse(312,592,140,48,-.03,0,6.5);c.stroke();
   text(c,'Gez.',76,800,'38px Garamond,serif',ink);write(c,'T. Rook',190,824,46,b,7);c.strokeStyle=b;c.lineWidth=5;c.beginPath();c.moveTo(180,850);c.quadraticCurveTo(360,826,560,852);c.stroke();
   c.save();c.translate(600,945);c.rotate(-.13);c.strokeStyle='rgba(30,50,96,.7)';c.lineWidth=6;c.strokeRect(-138,-38,276,76);c.textAlign='center';text(c,'IN GEWAHRSAM',0,3,'500 31px Cinzel,serif','rgba(30,50,96,.8)');c.restore();
  });p.position.y=.0065;now.add(p);
  g.rotate(.17,.01,.02,0,.35,PI/2,()=>{g.turn(0,-.1,0,[[0,0],[.002,.0028],[.03,.0042],[.15,.0048]],0x1c1a18,.7,10);g.turn(0,-.1,0,[[.15,.0044],[.162,.0026],[.176,0]],0xd8a64c,2.8,8)});
 }
};
const PI=Math.PI;
// --- Case 4 ---
const pencil=(g,x,z,a,hue=0x2b4a78)=>g.rotate(x,.0055,z,0,a,PI/2,()=>{g.turn(0,-.08,0,[[0,.0038],[.14,.0038]],hue,.5,6);g.turn(0,-.08,0,[[.14,.0038],[.158,.0007]],0xd2a878,.2,6)});
const grown=(c,x,y,q,rgb,a)=>{const g=c.createRadialGradient(x,y,0,x,y,q);g.addColorStop(0,'rgba('+rgb+','+a+')');g.addColorStop(1,'rgba('+rgb+',0)');c.fillStyle=g;c.fillRect(x-q,y-q,q*2,q*2)};
// Varenne's writing pad with a silk ribbon.
const pad=(g,now,lines,seed,extra)=>{
 planks(g,0x54302c);g.wear('leather',3,()=>g.beam(0,.004,.004,.232,.012,.322,0x5a1f2c,.5,{b:.003,edge:1.4}));for(let i=0;i<4;i++)g.at(.001*i,.0112+i*.0009,.001*i,.006*(i-2),()=>g.beam(0,0,0,.215,.0008,.3,0xd9d0b8,.05,{b:.0002}));
 for(let i=0;i<9;i++)g.ring(-.092+i*.023,.0125,-.152,.006,.0012,0xd8c07a,2.7,10);
 const p=sheet(720,1000,.212,.295,(c,w,h)=>{const r=rnd(seed);rag(c,w,h,'#ece2ca',r,.8);for(let i=0;i<11;i++){c.fillStyle='rgba(90,110,130,.25)';c.fillRect(40,190+i*76,w-80,2)}lines.forEach((t,i)=>write(c,t,54+Math.sin(i*3+seed)*7,178+i*76,27,'#33204a',4.2));extra?.(c,w,h)},.0012);p.position.y=.0165;now.add(p);pencil(g,.155,.03,.25,0x7e1d22);
};
const board=(g,now,W,H,w,h,seed,base,paint)=>{planks(g,0x4a3426);g.wear('leather',2,()=>g.beam(0,.001,0,W+.03,.004,H+.03,0x33302a,.3,{b:.0015,edge:1.5}));const p=sheet(w,h,W,H,(c)=>{rag(c,w,h,base,rnd(seed),1.4);paint(c,w,h)});p.position.y=.0055;now.add(p)};
const report=(g,now,rows,seed,mark)=>board(g,now,.265,.35,800,1050,seed,'#e6dab6',(c,w,h)=>{
 const ink='#1a140d',b='#1a2646';say(c,'POLIZEIBERICHT',w/2,92,'500 54px Cinzel,serif',ink);say(c,'Wache Kettlegate',w/2,148,'36px Garamond,serif',ink);c.fillStyle=ink;c.fillRect(70,184,w-140,3);
 rows.forEach(([a,t],i)=>{const y=262+i*112;say(c,a,76,y,'38px Garamond,serif',ink,'left');c.fillStyle='rgba(26,20,13,.35)';c.fillRect(76,y+34,w-152,2);write(c,t,226,y+18,29,b,5)});
 say(c,'Gez.',76,800,'38px Garamond,serif',ink,'left');write(c,'Price',190,824,46,b,7);c.strokeStyle=b;c.lineWidth=5;c.beginPath();c.moveTo(180,850);c.quadraticCurveTo(360,826,500,852);c.stroke();mark(c,w,h)});
const fourths={
 police_mask(g,now){report(g,now,[['Person:','J. Pell'],['Ort:','Garderobe'],['Waren:','Gips, Lack'],['Gift:','im Puder?']],81,(c,w)=>{c.strokeStyle='#9a2c1c';c.lineWidth=6;c.beginPath();c.ellipse(390,590,205,50,-.03,0,6.5);c.stroke();c.save();c.translate(590,930);c.rotate(-.12);c.strokeStyle='rgba(150,34,24,.75)';c.lineWidth=6;c.strokeRect(-150,-40,300,80);say(c,'FESTNEHMEN',0,3,'500 37px Cinzel,serif','rgba(150,34,24,.85)');c.restore()});g.rotate(.17,.03,-.1,-1.1,-.3,.2,()=>g.at(0,0,-.05,0,()=>fourth.halfMask(g)))},
 police_finn(g,now){report(g,now,[['Person:','Finn'],['Ort:','Theater, Foyer'],['Zeit:','nachts'],['Trug:','weisse Maske']],82,(c)=>{c.save();c.translate(600,920);c.rotate(.06);c.strokeStyle='#2a2620';c.lineWidth=4;c.beginPath();c.ellipse(0,0,62,86,0,0,7);c.stroke();for(const s of [-1,1]){c.beginPath();c.ellipse(s*25,-18,14,7,0,0,7);c.stroke()}c.beginPath();c.moveTo(0,-12);c.lineTo(-7,22);c.lineTo(5,22);c.moveTo(-18,48);c.quadraticCurveTo(0,42,18,48);c.stroke();c.restore();c.strokeStyle='#9a2c1c';c.lineWidth=6;c.beginPath();c.ellipse(400,590,215,50,-.03,0,6.5);c.stroke()});pencil(g,.17,.03,.3,0x1c1a18)},
 fenwick_throat(g,now){board(g,now,.36,.26,1050,760,83,'#e6dcc0',(c,w,h)=>{
  const ink='#2c2620',blue='#1c3a5c';c.lineCap='round';const line=(q,l=5,col=ink)=>{c.strokeStyle=col;c.lineWidth=l;c.beginPath();c.moveTo(q[0],q[1]);for(let i=2;i<q.length;i+=4)c.quadraticCurveTo(q[i],q[i+1],q[i+2],q[i+3]);c.stroke()};
  grown(c,330,470,150,'90,170,180',.5);line([180,90,130,170,150,240,110,300,120,320,170,325,165,350,160,385,172,410,150,450,200,460,260,450,270,470,280,560,270,640,250,700],6);line([470,110,520,250,480,380,470,470,500,620,560,690],6);
  line([190,330,280,320,330,380,350,450,345,690]);line([215,360,300,350,310,440,312,560,308,690]);line([345,430,400,480,392,690]);for(let i=0;i<7;i++)line([311,530+i*24,330,538+i*24,346,530+i*24],3.4);line([296,476,330,456,358,482],7,blue);line([296,498,330,518,358,496],7,blue);
  line([370,486,520,450,600,452],3);c.fillStyle=ink;write(c,'kalt',616,462,34,blue,6);write(c,'keine Rötung',606,250,23,ink,4);write(c,'kein Gift',606,330,23,ink,4);write(c,'wie Lagerhaus 7',600,590,22,ink,4);say(c,'O. Varenne',770,110,'500 44px Cinzel,serif',ink);c.fillRect(610,146,330,3)});g.rotate(.205,.004,.0,0,.15,PI/2,()=>g.turn(0,-.09,0,[[0,.0012],[.05,.0035],[.17,.004],[.175,0]],0xb8c0c6,2.8,8))},
 diva_singing(g,now){pad(g,now,['Ich höre mich','selbst singen.','Nachts. Unter','der Bühne.','Es ist meine','Arie, aber ich','singe sie nicht.'],84,(c,w,h)=>{c.globalAlpha=.35;grown(c,540,820,90,'60,60,110',.5);c.globalAlpha=1})},
 diva_felix(g,now){pad(g,now,['Felix flüstert','die Texte so','schön. Manchmal','summt er mit.','Eine alte','Melodie:','drei Töne.'],85,(c,w,h)=>{three(c,430,860,40,'#33204a');three(c,436,862,40,'rgba(51,32,74,.3)')})},
 mirror_frost:fourth.dressingTable,prompter_box:fourth.prompterDesk,
 trapdoor_marks(g){g.wear('wood',.8,()=>{for(let i=0;i<9;i++){const z=-.8+i*.2;g.beam(.75,-.026,z,1.5,.05,.196,new T.Color(0x5c3c26).multiplyScalar(.8+(i*7%5)*.1),.3,{b:.003,edge:1.4});g.beam(-.36,Math.abs(z)<.7?-.02:-.026,z,.7,.05,.196,new T.Color(0x4c3220).multiplyScalar(.8+(i*3%5)*.1),.3,{b:.003,edge:1.4})}});g.box(-.004,-.02,0,.012,.06,1.4,0x050404);g.at(0,.002,0,0,()=>fourth.scrapes(g));for(const z of [-.42,.42])g.wear('steel',2,()=>g.beam(-.16,.008,z,.3,.012,.05,0x6a727a,2.5,{b:.002,edge:1.4}));g.ring(-.2,.012,0,.05,.007,0xc08a3a,2.7,18)},
 mott_plan(g,now){board(g,now,.44,.3,1200,820,86,'#c9b98c',(c,w,h)=>{
  const ink='#1d2a30',red='#8e2c1e';for(const [x,y,q] of [[160,640,170],[1040,150,190],[560,90,110],[850,700,130]])grown(c,x,y,q,'60,40,12',.55);say(c,'GASWERK KETTLEGATE',w/2,56,'500 40px Cinzel,serif',ink);say(c,'Hauptstrang Nordtor',w/2,102,'32px Garamond,serif',ink);
  const pipe=(q,l,col)=>{for(const [k,s] of [[l,col],[l-7,'#c9b98c']]){c.strokeStyle=s;c.lineWidth=k;c.lineJoin='round';c.beginPath();c.moveTo(q[0],q[1]);for(let i=2;i<q.length;i+=2)c.lineTo(q[i],q[i+1]);c.stroke()}};
  c.fillStyle='rgba(29,42,48,.16)';c.fillRect(120,200,230,150);c.fillRect(880,190,140,170);c.strokeStyle=ink;c.lineWidth=5;c.strokeRect(120,200,230,150);c.strokeRect(880,190,140,170);say(c,'Theater',235,275,'500 34px Cinzel,serif',ink);say(c,'Uhrturm',950,392,'500 32px Cinzel,serif',ink);c.beginPath();c.arc(950,265,44,0,7);c.moveTo(950,265);c.lineTo(978,274);c.moveTo(950,265);c.lineTo(940,300);c.stroke();
  pipe([235,350,235,560,950,560,950,430],34,ink);pipe([600,560,600,760],20,ink);pipe([400,560,400,470,560,470],16,ink);pipe([780,560,780,690,1130,690],18,ink);for(const [x,y] of [[320,560],[500,560],[860,560],[600,660]]){c.fillStyle=ink;c.beginPath();c.arc(x,y,17,0,7);c.fill();c.fillStyle='#c9b98c';c.beginPath();c.arc(x,y,8,0,7);c.fill()}
  c.strokeStyle=red;c.lineWidth=8;c.beginPath();c.moveTo(672,520);c.lineTo(728,602);c.moveTo(728,520);c.lineTo(672,602);c.stroke();c.beginPath();c.ellipse(700,560,72,64,0,0,6.6);c.stroke();write(c,'Mauer offen!',640,480,27,red,5)});g.turn(.18,.006,.1,[[0,.03],[.02,.031],[.026,.018],[.05,.016],[.052,.022],[.058,.022],[.06,0]],0xb07a34,2.65,14,0,true)},
 hettie_gears(g){planks(g,0x5a3c26);fourth.chimeHammer(g)},
 tower_vial(g,now){fourth.wedge(g);g.rotate(0,-.12,.01,0,.2,.3,()=>fourth.crackedPhial(g));specks(now,16,i=>[.045+(Math.sin(i*7.1))*.034-(i/16)*.05,-.09+i*.013,.075+.01*Math.sin(i*3)],.016)},
 starling_glass(g,now){
  // A splinter of star glass in tweezers before a lamp behind a ring of brass.
  g.rotate(0,.0,0,.1,.5,.18,()=>{const top=[[0,.13,0],[.035,.03,.012],[.012,-.09,.004],[-.03,-.01,.01]],back=top.map(([x,y])=>[x*.6,y*.8,-.022]);const hue=[0x4fa8ac,0x2a6a74,0x7fd8d4,0x1c4c58];g.facet(top,[0,0,-1],0x3a98a0,1.42);for(let i=0;i<4;i++)g.facet([top[i],top[(i+1)%4],back[(i+1)%4],back[i]],[0,.02,0],hue[i],1.42);g.facet([[0,.13,.0005],[.035,.03,.0125],[.004,.03,.018]],[0,0,-1],0xa8f0ea,1.42);g.facet([[-.03,-.01,.0105],[.004,.03,.018],[.012,-.09,.0045]],[0,0,-1],0x5cc4c4,1.42)});
  for(const s of [-1,1])g.tube([[s*.012,-.075,.012*s],[s*.02,-.14,.014*s],[s*.012,-.26,0],[0,-.34,0]],.0045,{steps:12,sides:6,cell:'steel',hue:0xb4bcc2,finish:2.8});
  g.tube(Array.from({length:33},(_,i)=>[.21*Math.sin(i*Math.PI/16),.02+.21*Math.cos(i*Math.PI/16),-.12]),.011,{steps:40,sides:7,cell:'brass',hue:0xc08a3a,finish:2.7});g.rod([0,-.19,-.12],[0,-.36,-.12],.009,0xc08a3a,2.7,8);
  const halo=canvas(256,256,c=>{c.clearRect(0,0,256,256);grown(c,128,128,127,'255,214,140',1);grown(c,128,128,80,'255,246,220',1)}),m=new T.Mesh(new T.PlaneGeometry(.5,.5),new T.MeshBasicMaterial({map:halo,transparent:true,depthWrite:false,opacity:.75}));m.position.set(0,.02,-.16);now.add(m);
  specks(now,9,i=>[Math.sin(i*2.4)*.016,-.05+i*.016,.03],.02)},
 rack_coat(g){fourth.coat(g)},
 finn_mask(g){planks(g,0x3c2a22);g.rotate(0,.018,0,-1.25,.18,.1,()=>fourth.halfMask(g,true));g.tube([[-.083,.02,.0],[-.13,.004,.05],[-.1,.004,.1],[-.02,.004,.115]],.0018,{steps:14,sides:4,hue:0x1c1418,finish:.2});g.tube([[.083,.02,.0],[.14,.004,.03],[.15,.004,.09],[.09,.004,.12]],.0018,{steps:14,sides:4,hue:0x1c1418,finish:.2})}
};
// --- Case 5 ---
const fifths={
 giessform_seen:fifth.mould,ledger_mv(g){planks(g);fifth.ledger(g)},chorliste_seen(g){planks(g,0x54302c);fifth.choirList(g)},diary_lilian(g){planks(g,0x5a3c30);fifth.diary(g)},
 ben_slag(g){planks(g,0x3c2c26);fifth.slag(g)},martha_robes(g){planks(g,0x5c4630);fifth.foldedRobes(g)},emil_fog:fifth.easel,hettie_flaw(g){planks(g);fifth.tuningFork(g)},
 police_rost(g,now){report(g,now,[['Wer:','Rostbrüder'],['Ort:','Gießerei'],['Waren:','Zinn, Fässer'],['Verdacht:','Ritual?']].map(([a,t])=>[a,t.replace('ß','ss')]),87,c=>{anchor(c,610,900,92,'#2a2620',.075);c.strokeStyle='#9a2c1c';c.lineWidth=6;c.beginPath();c.ellipse(320,590,130,48,-.03,0,6.5);c.stroke()});fifth.coin(g,.165,0,.05,.4);pencil(g,.18,-.05,.3,0x1c1a18)}
};
const sixths={
 list_seen(g,now){planks(g,0x5a2c22);sixth.guests(g);glassware(now,sixth.goblets)},
 no_shadows(g,now){g.grid(8,8,(u,v)=>[(u-.5)*12,-.004,(.5-v)*12],{cell:'tiles',uv:(u,v)=>[u*8,v*8],hue:0x6a4a3c,finish:.5});const c=coldSpots(now,[0,0,0]);c.mesh.visible=true;c.u.force.value=1.05;c.u.time.value=1},
 plate_vision(g){planks(g,0x33201c);sixth.ballPlate(g)},silver_bath(g,now){planks(g,0x3a2420);sixth.bath(g);floating(now).away.value=.6},mirrors_scraped:sixth.mirror,
 police_seer(g,now){report(g,now,[['Person:','Orsolya'],['Beruf:','Wahrsagerin'],['Ort:','Ball, Ashcombe'],['Verdacht:','Fall klar.']],96,c=>{c.strokeStyle='#9a2c1c';c.lineWidth=6;c.beginPath();c.ellipse(395,590,200,48,-.03,0,6.5);c.stroke();c.save();c.translate(625,930);c.rotate(-.1);c.strokeStyle='#2a2620';c.lineWidth=4;c.beginPath();c.arc(0,-26,58,0,7);c.moveTo(-46,36);c.lineTo(46,36);c.lineTo(62,62);c.lineTo(-62,62);c.closePath();c.stroke();c.lineWidth=3;c.beginPath();c.arc(-16,-42,26,3.3,4.6);c.stroke();c.restore()});pencil(g,.18,-.05,.3,0x1c1a18)},
 ashcombe_shadow:sixth.candleTable,orsolya_mews:sixth.cardTable
};
// --- Case 7 ---
const sevenths={
 finch_found(g){planks(g,0x4a2a1c);seventh.deadPen(g)},
 water_glass(g,now){planks(g,0x4a2a1c);seventh.desk(g);const t=new T.Group();t.position.y=.0012;now.add(t);glassware(t,seventh.tumbler,Trove)},
 chute_prints(g,now){earth(g,3,0,0,'grey',0xa09c96,0x5c5a58,.0012,6);const t=new T.Group();t.position.y=.006;now.add(t);prints(t,walk([[-.1,1.5],[.12,.7],[-.05,0],[.1,-.7],[0,-1.4]],.36,.07)).material.color.set(0xffffff)},
 pfaendung_letter(g){planks(g,0x5a3420);seventh.letter(g)},
 tea_tin(g){planks(g,0x5a3c26);seventh.teaTin(g)},
 piper_home(g){planks(g,0x3c3a36);seventh.flute(g)},
 clara_protest(g){planks(g,0x55524c);seventh.leaflets(g)},
 muddy_gowns(g,now){g.wear('wood',1.1,()=>{for(let i=0;i<14;i++)g.beam(0,-.026,(i-7)*.17,4,.05,.167,new T.Color(0x5c4a3a).multiplyScalar(.8+(i*7%5)*.09),.3,{b:.004,edge:1.4})});wet(now,0,.003,.42,1.35,.95);seventh.basket(g)},
 thread_vision(g,now){planks(g,0x2c2430);seventh.cots(g);
  const line=(x,seed,to)=>({seed,points:[[x,.62,-.62],[x+.07,.95,-.6],[x-.06,1.3,-.5],[x+.03,1.62,-.35],...to]}),w=threads(now,[line(-.62,.2,[[-.2,1.86,-.1],[.6,1.95,.3],[1.8,2.05,.8]]),line(.62,.7,[[.9,1.8,-.1],[1.3,1.95,.3],[2.0,2.05,.8]])]);w.mesh.visible=true;w.u.force.value=1.5;w.u.time.value=1.3}
};
// --- Case 9 ---
// A picture that shines by itself, upright, W wide and H high.
const shown=(now,W,H,w,h,paint,z=0)=>{const map=canvas(w,h,paint);map.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry(W,H),new T.MeshBasicMaterial({map,toneMapped:false}));m.position.z=z;now.add(m);return m};
const spark=(c,x,y,q,a=1)=>{grown(c,x,y,q*2.6,'150,235,240',.5*a);grown(c,x,y,q*1.1,'240,255,250',.9*a);star(c,x,y,q*1.5,'rgba(255,255,248,'+a+')',.1)};
const trail=(c,[x0,y0,x1,y1,x2,y2],w0,w1,ink)=>{const n=260;for(let i=0;i<=n;i++){const t=i/n,u=1-t,x=u*u*x0+2*u*t*x1+t*t*x2,y=u*u*y0+2*u*t*y1+t*t*y2,q=w0+(w1-w0)*t;if(i%3===0)grown(c,x,y,q*3.4,ink,.12+.2*t);c.fillStyle='rgba(248,255,250,'+(.35+.6*t)+')';c.beginPath();c.arc(x,y,q*.55,0,7);c.fill()}};
const roofs=(c,w,h,base,ink,lit,seed)=>{const r=rnd(seed);c.fillStyle=ink;for(let x=-20;x<w;){const q=w*(.06+r()*.08),y=h*(base+r()*.09);c.beginPath();c.moveTo(x-6,h);c.lineTo(x-6,y+q*.4);c.lineTo(x+q/2,y);c.lineTo(x+q+6,y+q*.4);c.lineTo(x+q+6,h);c.fill();const k=x+q*(.15+r()*.6);c.fillRect(k,y-h*.035,q*.16,h*.12);for(let i=0;i<3;i++)c.fillRect(k+i*q*.055,y-h*.05,q*.035,h*.03);if(lit&&r()<.75){c.fillStyle='#f0b45a';c.fillRect(x+q*.38,y+q*.42,q*.1,q*.14);c.fillRect(x+q*.54,y+q*.42,q*.1,q*.14);c.fillStyle=ink}x+=q}};
const dome=(c,x,y,s,ink)=>{c.fillStyle=ink;c.beginPath();c.arc(x,y,s,Math.PI,0);c.fill();c.fillRect(x-s*1.15,y,s*2.3,s*.7);c.save();c.translate(x-s*.35,y-s*.7);c.rotate(.5);c.fillRect(-s*1.1,-s*.14,s*1.3,s*.28);c.restore()};
const ninths={
 packed_lenses(g){planks(g,0x5c3a24);ninth.lenses(g)},letters9(g){planks(g,0x6a4428);ninth.letters(g)},blotter9(g){planks(g,0x5a3a26);ninth.blotter(g)},sternkarte9(g){g.grid(1,1,(u,v)=>[(u-.5)*4,(v-.5)*3,-.06],{cell:'plain',hue:0x1a222c,finish:.05});ninth.chart(g)},
 ledger9(g,now){const b=ghostBook();b.mesh.visible=true;b.u.force.value=1.15;b.u.time.value=1.6;now.add(b.mesh);
  for(let i=0;i<13;i++){const x=(i-6)*.07+.01*Math.sin(i*5);if(Math.abs(x)<.0)continue;const h=.3+.07*Math.sin(i*2.3);g.wear('leather',3,()=>g.beam(x,-.2+h/2,-.12,.062,h,.12,[0x2a3640,0x3a2622,0x24382f,0x3a3224][i%4],.35,{b:.006,edge:1.6}));for(const y of [.18,.8])g.beam(x,-.2+h*y,-.0595,.063,.006,.004,0x9a7a3c,2.6,{b:.001})}g.wear('wood',2,()=>g.beam(0,-.215,-.06,1.1,.03,.32,0x3c2818,.3,{b:.004}))},
 scope9(g,now){const e=eyepiece();e.mesh.visible=true;e.u.time.value=2;now.add(e.mesh)},
 ada_plate(g,now){planks(g,0x3a2a24);g.wear('wood',3,()=>{for(const s of [-1,1]){g.beam(0,.008,s*.128,.39,.018,.02,0x2a1c14,.5,{b:.003,edge:1.6});g.beam(s*.185,.008,0,.02,.018,.24,0x2a1c14,.5,{b:.003,edge:1.6})}});
  const p=shown(now,.352,.238,704,476,(c,w,h)=>{const q=c.createLinearGradient(0,0,0,h);q.addColorStop(0,'#16242e');q.addColorStop(1,'#45606a');c.fillStyle=q;c.fillRect(0,0,w,h);const r=rnd(951);for(let i=0;i<70;i++){const R=60+i*11;c.strokeStyle='rgba(200,224,228,'+(.05+r()*.16)+')';c.lineWidth=.8+r();const a=r()*6;c.beginPath();c.arc(w*.55,-30,R,a,a+.45);c.stroke()}
   const X=w*.55,Y=h*.3;for(const [x,y,a,b] of [[w*.03,h*.72,w*.12,h*.2],[w*.24,h*.78,w*.3,h*.42],[w*.5,h*.8,w*.62,h*.55],[w*.78,h*.76,w*.76,h*.4],[w*.98,h*.7,w*.92,h*.18]])trail(c,[x,y,a,b,X,Y],3,6.5,'190,235,235');spark(c,X,Y,40);roofs(c,w,h,.76,'#101a20',false,3);dome(c,X,h*.72,34,'#0a1216');c.strokeStyle='rgba(8,14,18,.9)';c.lineWidth=10;c.strokeRect(0,0,w,h);c.fillStyle='rgba(255,255,255,.07)';c.beginPath();c.moveTo(w*.1,0);c.lineTo(w*.28,0);c.lineTo(w*.05,h);c.lineTo(-w*.1,h);c.fill()});p.rotation.x=-Math.PI/2;p.position.y=.0105;p.position.z=0},
 marlowe_letters(g,now){planks(g,0x4a3426);const p=sheet(700,900,.22,.283,(c,w,h)=>{rag(c,w,h,'#ece4cc',rnd(952),.5);watermark(c,w*.5,h*.52,190);['Du warst bei jedem','Fall als Erster','am Tatort. Du','wusstest Dinge, die','nur der Täter wissen','konnte.'].forEach((t,i)=>write(c,t,56,150+i*88,29,'#1a1c30',5));write(c,'Frag ihn nach dem Stern.',56,740,25,'#7c1a14',5)},.0016);p.position.y=.003;now.add(p);
  g.rotate(-.17,.001,-.05,0,.5,0,()=>{g.beam(0,.0014,0,.19,.0024,.11,0xdccfae,.05,{b:.0004});g.facet([[-.095,.003,-.054],[.095,.003,-.054],[.012,.0055,.012],[-.012,.0055,.012]],[0,-1,0],0xcabb96,.05)});g.ball(-.168,.006,-.045,.013,0x1c4a4c,.9,10,.004,.012)},
 bram9(g,now){planks(g,0x5a4030);for(const [x,z,a,n] of [[.13,.035,-.2,'Drei Fass'],[-.14,.03,.17,'Zwei Fass']]){const q=sheet(480,640,.17,.227,(c,w,h)=>{rag(c,w,h,'#cdbb92',rnd(960+x*100|0),.9);say(c,'WEXMOOR',w/2,80,'600 42px Cinzel,serif','#3a2a18');write(c,n,x>0?200:46,200,34,'#3a2f38',5);write(c,'L.',x>0?330:60,520,80,'#3a2f38',8)},.002);q.position.set(x,.002,z);q.rotation.y=a;now.add(q)}
  board(g,now,.2,.27,640,860,953,'#dccb9c',(c,w,h)=>{const ink='#241a10',b='#2a2440';say(c,'KNOX',w/2,84,'700 60px Cinzel,serif',ink);say(c,'LIEFERSCHEIN',w/2,142,'600 34px Cinzel,serif',ink);c.fillStyle=ink;c.fillRect(50,176,w-100,3);write(c,'Zwölf Fass',70,280,40,b,7);write(c,'Ochsenblut',70,372,34,b,6);write(c,'An: Prof. Starling',70,470,30,b,5.5);write(c,'Sternwarte',70,552,30,b,5.5);write(c,'Neumond',70,662,38,'#8a1c14',7);c.strokeStyle='#8a1c14';c.lineWidth=6;c.beginPath();c.ellipse(205,650,170,52,-.04,0,6.5);c.stroke();write(c,'Knox',400,780,40,b,7);grown(c,500,250,60,'110,20,16',.55);grown(c,540,300,34,'110,20,16',.6)});for(const [x,z] of [[-.2,-.1],[-.27,.02],[.2,-.11],[.31,-.06],[.24,.05]])ninth.barrel(g,x,z)},
 felix9(g){planks(g,0x3a3236);ninth.gift(g)},mews9(g){planks(g,0x3a3440);ninth.silver(g);ninth.shadowIn(g)},wren9(g){planks(g,0x4a3a4a);ninth.yarn(g)},vey9(g){planks(g,0x33283a);ninth.bellMouth(g)},
 ezra_lights(g,now){shown(now,1.5,1,960,640,(c,w,h)=>{const q=c.createLinearGradient(0,0,0,h);q.addColorStop(0,'#0e1830');q.addColorStop(.55,'#2c4a5e');q.addColorStop(1,'#48707a');c.fillStyle=q;c.fillRect(0,0,w,h);const r=rnd(954);for(let i=0;i<26;i++){c.save();c.translate(r()*w,r()*h*.5);c.rotate(-.12);c.scale(5,1);grown(c,0,0,30+r()*30,'120,150,170',.1);c.restore()}for(let i=0;i<130;i++){c.fillStyle='rgba(230,240,255,'+(.2+r()*.6)+')';c.fillRect(r()*w,r()*h*.5,1.6,1.6)}
   roofs(c,w,h,.6,'#24404e',false,5);c.fillStyle='#1a303c';c.beginPath();c.moveTo(w*.3,h);c.quadraticCurveTo(w*.52,h*.5,w*.62,h*.5);c.quadraticCurveTo(w*.74,h*.5,w*.98,h);c.fill();dome(c,w*.62,h*.47,46,'#1a303c');roofs(c,w,h,.72,'#13222c',true,8);const X=w*.62,Y=h*.2;for(const [x,y,a,b,e,f] of [[w*.08,h*.74,w*.05,h*.24,w*.4,h*.14],[w*.27,h*.78,w*.24,h*.36,w*.47,h*.25],[w*.46,h*.8,w*.5,h*.5,w*.56,h*.32],[w*.78,h*.76,w*.84,h*.4,w*.72,h*.27],[w*.94,h*.72,w*.98,h*.26,w*.78,h*.13]]){trail(c,[x,y,a,b,e,f],2,4.6,'170,235,240');spark(c,e,f,17)}spark(c,X,Y,30);roofs(c,w,h,.87,'#0a141c',true,12)})}
};
const specks=(now,n,at,size)=>{const map=canvas(64,64,c=>{c.clearRect(0,0,64,64);grown(c,32,32,31,'70,240,220',.9);grown(c,32,32,12,'240,255,250',1)});for(let i=0;i<n;i++){const s=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthTest:false,blending:T.AdditiveBlending}));s.position.set(...at(i));s.scale.setScalar(size*(.7+.5*Math.abs(Math.sin(i*5))));now.add(s)}};
// Two pages that swell from the spine, over the leaves of an open book.
const page3=(w,h,W,H,paint)=>{const m=sheet(w,h,W,H,paint,0),p=m.geometry.attributes.position,soft3=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};for(let i=0;i<p.count;i++){const x=p.getX(i)/(W/2),t=Math.abs(x);p.setY(i,.0095+(x<0?.0208:.026)*soft3(0,.22,t)-(x<0?.005:.009)*soft3(.3,1,t))}m.geometry.computeVertexNormals();return m};
scenes.box_engraving=scenes.music_box;
// --- The side jobs. Two clues can lie on the same paper, then only the view differs.
const desk=(g,hue,W=1.4)=>g.wear('wood',1.1,()=>{for(let i=0;i<9;i++)g.beam(0,-.026,(i-4)*.17,W,.05,.167,new T.Color(hue).multiplyScalar(.8+(i*7%5)*.09),.4,{b:.004,edge:1.4})});
const sides={
 kg_verfuegung:jobs.deposit,
 kg_retusche(g,now){g.beam(0,-.02,0,1.2,.04,.8,0xd8dcd6,.6);jobs.keepsake(g);glassware(now,jobs.lens,Side)},
 kg_rechnung(g){desk(g,0x6a5a4a);jobs.estate(g)},
 kg_kodizill_fonds(g){desk(g,0x5a3a26);jobs.addendum(g);jobs.nightlight(g)},
 kg_kodizill_zweck(g){g.at(0,-1.03,0,0,()=>jobs.lectern(g))}
};
sides.kg_bestatter_vermerk=sides.kg_rechnung;sides.kg_wren_brief=sides.kg_kodizill_fonds;
window.picture=(id,{light=[-1.2,2.2,1.1],model,codex,dir,crop=1,shift=[0,0,0],flat=false,exposure=1.25,centre,span})=>{
 if(now)scene.remove(now);now=new T.Group();scene.add(now);r.toneMappingExposure=exposure;
 if(id==='frosted_lamp'){const g=new Mold();const c=new Mold();lamp(c,[],0,0,true);c.make(old,now);frostGlass(now,0,0)}
 else if(id==='wall_scratches'){
  const g=new Mold();g.box(0,-.05,0,3,.1,.6,0x59595a);g.box(0,.0,-.36,3,.3,.14,0x4b4d50);g.at(0,0,0,0,own.crumbs);g.make(old,now);
  const m=new Marks();m.add('claw',0,.002,-.01,1.06,.53);m.build(now);
 }else if(id==='footprints'){
  const g=new Mold();g.box(0,-.05,0,4,.1,4,0x2c3b42);g.make(old,now);
  for(let i=0;i<5;i++){const s=i%2?1:-1,m=new T.Mesh(new T.PlaneGeometry(.224,.43),new T.MeshBasicMaterial({map:print(),color:0x5ce0ca,transparent:true,side:T.DoubleSide,opacity:.95}));m.rotation.x=-Math.PI/2;m.rotation.z=-.5+s*.12;m.scale.x=-s;const a=.5,u=s*.125,v=(1.6-i)*.36;m.position.set(u*Math.cos(a)-v*Math.sin(a),.004,u*Math.sin(a)+v*Math.cos(a));now.add(m)}
 }
 else if(ninths[id]){const g=new Orbit();ninths[id](g,now);if(g.pos.length)g.build(id,now)}
 else if(sides[id]){const g=new Side();sides[id](g,now);g.build(id,now)}
 else if(sevenths[id]){const g=new Trove();sevenths[id](g,now);g.build(id,now)}
 else if(sixths[id]){const g=new Plate();sixths[id](g,now);g.build(id,now)}
 else if(fifths[id]){const g=new Find();fifths[id](g,now);g.build(id,now)}
 else if(fourths[id]){const g=new Prop();fourths[id](g,now);g.build(id,now)}
 else if(traces[id]){const g=new Trace();traces[id](g,now);g.build(id,now)}
 else if(scenes[id]){const g=new Relic();scenes[id](g,now);if(g.pos.length)g.build(id,now)}
 else{const g=new Mold();if(codex)appendProp(g,codex);else own[model](g);g.build(id,now)}
 const box=new T.Box3().setFromObject(now),mid=box.getCenter(new T.Vector3()),size=box.getSize(new T.Vector3());
 if(centre){mid.set(...centre);size.set(...span)}
 mid.add(new T.Vector3(...shift));
 const R=size.length()/2*crop,d=R/Math.sin(12*Math.PI/180);
 cam.position.copy(mid).addScaledVector(new T.Vector3(...dir).normalize(),d);cam.lookAt(mid);cam.near=d*.05;cam.far=d*4;cam.updateProjectionMatrix();
 key.position.copy(mid).add(new T.Vector3(...light).multiplyScalar(R*2));key.target.position.copy(mid);rim.position.copy(mid).add(new T.Vector3(1.6,.9,-1.8).multiplyScalar(R*2));rim.target.position.copy(mid);
 const sc=key.shadow.camera;sc.left=sc.bottom=-R*2;sc.right=sc.top=R*2;sc.near=R*.5;sc.far=R*12;sc.updateProjectionMatrix();key.shadow.normalBias=R*.01;
 floor.visible=!flat;floor.position.set(mid.x,box.min.y-.0005,mid.z);floor.scale.setScalar(R*12);
 r.render(scene,cam);
 const out=document.createElement('canvas');out.width=W;out.height=H;const c=out.getContext('2d');c.imageSmoothingQuality='high';c.drawImage(r.domElement,0,0,W,H);
 return out.toDataURL('image/webp',.8);
};
Promise.all([document.fonts.load('700 40px Cinzel'),document.fonts.load('24px Garamond')]).then(()=>window.ready=true);
`;
const views={
 kg_verfuegung:{dir:[.1,1.5,1],flat:true,centre:[0,.29,.2],span:[.4,.05,.3],crop:.86,exposure:1.15},
 kg_retusche:{dir:[.05,1.35,1],flat:true,centre:[.0,.03,.0],span:[.36,.05,.3],crop:.74,exposure:1.05},
 kg_rechnung:{dir:[.06,1.6,1],flat:true,centre:[-.02,.01,-.04],span:[.42,.02,.26],crop:.76,exposure:1.1},
 kg_bestatter_vermerk:{dir:[.06,1.8,1],flat:true,centre:[-.05,.01,.09],span:[.3,.02,.17],crop:.72,exposure:1.1},
 kg_kodizill_fonds:{dir:[.06,1.25,1],flat:true,centre:[-.02,.03,-.03],span:[.44,.05,.28],crop:.78,exposure:1.2},
 kg_wren_brief:{dir:[.05,1.9,1],flat:true,centre:[.075,.01,.1],span:[.24,.02,.15],crop:.72,exposure:1.15},
 kg_kodizill_zweck:{dir:[.05,1.5,1],flat:true,centre:[.03,.05,0],span:[.5,.05,.34],crop:.8,exposure:1.15},
 frosted_lamp:{dir:[.5,-.08,1],flat:true,centre:[0,3.52,0],span:[.8,1,.7],exposure:1.5},
 wax_seal:{model:'seal',dir:[.15,1.5,1],crop:.72},
 dropped_pole:{model:'pole',dir:[.3,1.15,1],crop:.25,shift:[1.13,0,.03]},
 wall_scratches:{dir:[.12,1.1,1],flat:true,centre:[0,0,.03],span:[1,.2,.5],crop:.7,exposure:2.3},
 footprints:{dir:[-.1,1,1],flat:true,centre:[0,0,.05],span:[1,.1,1.1],crop:.86,exposure:1.1},
 wet_coat:{model:'coat',dir:[.32,.12,1],crop:.84,flat:true,exposure:2.1},
 gin_bottle:{model:'bottle',dir:[.25,.9,1],crop:.74,exposure:1.6},
 kit_coins:{model:'coins',dir:[-.3,1,1],crop:.33,shift:[-.4,0,.07],exposure:1.6},
 pawn_ledger:{codex:'pawn_ledger',dir:[.3,1.2,1],crop:.74},
 lamp_logbook:{codex:'lamp_logbook',dir:[.35,1.5,1],crop:.86},
 open_grave:{dir:[.28,1.15,1],flat:true,centre:[.03,.1,-.46],span:[1.4,.9,1.5],crop:.9,exposure:1.7,light:[-1,1.8,1.6]},
 moll_shovel:{dir:[.1,1.4,1],flat:true,centre:[-.12,.03,-.92],span:[.62,.05,.46],crop:.8,exposure:1.4,light:[-2.2,1.5,.4]},
 vey_payment:{dir:[.32,.2,1],flat:true,centre:[.12,-.39,.1],span:[.3,.24,.1],crop:.84,exposure:1.6,light:[-.5,.9,2.4]},
 hymn_sheet:{dir:[.06,1.7,1],centre:[.01,0,.005],span:[.34,.05,.38],crop:.82,exposure:1.15},
 cold_draft:{dir:[.62,.95,1],flat:true,centre:[0,.1,0],span:[2,.5,2.2],crop:.74,exposure:1.2},
 anselm_book:{dir:[-.08,1.35,1],flat:true,centre:[-.02,0,0],span:[.6,.05,.36],crop:.82,exposure:1.3},
 medallion:{flat:true,dir:[.2,1.25,1],centre:[.055,0,-.005],span:[.24,.02,.14],crop:.86,exposure:1.5},
 music_box:{dir:[.42,.72,1],centre:[.015,.13,-.05],span:[.38,.3,.3],crop:.86,exposure:1.35,light:[-.8,1.3,2.2]},
 box_engraving:{dir:[.1,.36,1],flat:true,centre:[0,.21,-.16],span:[.32,.17,.06],crop:.74,exposure:1.2,light:[-.6,.9,2.4]},
 hester_diary:{dir:[.16,1.5,1],crop:.78,exposure:1.25},
 fire_report:{dir:[.12,1.9,1],centre:[-.03,0,-.01],span:[.34,.02,.34],crop:.86,exposure:1.2},
 church_plan:{dir:[.08,2,1],crop:.7,exposure:1.2},
 choir_members:{dir:[-.1,1.9,1],centre:[-.02,0,0],span:[.34,.02,.34],crop:.86,exposure:1.2},
 ash_boots:{dir:[-.12,.42,1],flat:true,centre:[.0,.68,.05],span:[.62,.3,.2],crop:.8,exposure:1.7,light:[-1,1.5,2.2]},
 duty_roster:{dir:[.1,1.5,1],flat:true,centre:[.02,.02,.01],span:[.56,.03,.36],crop:.8,exposure:1.2},
 planted_note:{dir:[.14,1.7,1],flat:true,centre:[0,.05,.19],span:[.44,.08,.36],crop:.72,exposure:1.25},
 rook_locker:{dir:[-.12,.42,1],flat:true,centre:[.25,1.05,.2],span:[.46,.4,.3],crop:.78,exposure:1.5,light:[-.5,1.0,2.4]},
 cell_sigil:{dir:[.22,.08,1],flat:true,centre:[0,0,0],span:[.3,.21,.03],crop:.98,exposure:1.7,light:[-1.6,1.3,1.6]},
 bell_missing:{dir:[-.62,.3,1],flat:true,centre:[.05,1.36,0],span:[1.5,1.2,.4],crop:.82,exposure:2.1,light:[-1.8,1.3,1.4]},
 fenwick_fibres:{dir:[.16,1.2,1],flat:true,centre:[.01,.008,0],span:[.18,.02,.16],crop:.76,exposure:.85},
 halloway_candles:{dir:[.1,.36,1],flat:true,centre:[.01,.155,0],span:[.3,.35,.16],crop:.86,exposure:1.35},
 halloway_oil:{dir:[.1,1.15,1],flat:true,centre:[.004,.006,0],span:[.17,.02,.11],crop:.82,exposure:1.4},
 pimm_ledger:{dir:[-.08,1.6,1],flat:true,centre:[0,.02,0],span:[.48,.03,.33],crop:.8,exposure:1.15},
 police_report_barnaby:{dir:[.08,2,1],flat:true,centre:[.0,.005,-.0],span:[.36,.02,.36],crop:.86,exposure:1.15},
 police_mask:{dir:[.1,1.9,1],flat:true,centre:[.03,.01,0],span:[.38,.03,.36],crop:.84,exposure:1.15},
 fenwick_throat:{dir:[.08,2,1],flat:true,centre:[.01,.005,0],span:[.4,.02,.27],crop:.82,exposure:1.15},
 diva_singing:{dir:[.2,1.7,1],flat:true,centre:[.01,.01,-.0],span:[.32,.02,.31],crop:.8,exposure:1.15},
 mirror_frost:{dir:[-.16,.12,1],flat:true,centre:[-.05,1.24,0],span:[1.35,1.0,.2],crop:.82,exposure:1.35,light:[-.8,1.0,2.2]},
 prompter_box:{dir:[-.02,1.5,1],flat:true,centre:[.03,.01,.02],span:[.66,.04,.36],crop:.74,exposure:1.2},
 diva_felix:{dir:[-.16,1.7,1],flat:true,centre:[.01,.01,-.0],span:[.32,.02,.31],crop:.8,exposure:1.15},
 trapdoor_marks:{dir:[-.35,1.05,1],flat:true,centre:[.28,0,.05],span:[1.3,.05,1.2],crop:.72,exposure:1.5,light:[-1.8,1.2,.6]},
 mott_plan:{dir:[.06,1.9,1],flat:true,centre:[0,.005,0],span:[.46,.02,.31],crop:.84,exposure:1.2},
 hettie_gears:{dir:[.2,.95,1],flat:true,centre:[.02,.02,.01],span:[.42,.08,.26],crop:.84,exposure:1.5},
 tower_vial:{dir:[.14,.1,1],flat:true,centre:[0,-.01,0],span:[.5,.36,.1],crop:.76,exposure:1.5,light:[-1.2,1.3,2]},
 starling_glass:{dir:[.1,.05,1],flat:true,centre:[0,-.0,0],span:[.42,.42,.1],crop:.84,exposure:1.4,light:[-1.2,1.2,1.6]},
 rack_coat:{dir:[.06,.05,1],flat:true,centre:[0,-.44,0],span:[.7,.74,.1],crop:.84,exposure:1.9,light:[-.6,.8,2.4]},
 police_finn:{dir:[.08,2,1],flat:true,centre:[.0,.005,0],span:[.36,.02,.36],crop:.86,exposure:1.15},
 finn_mask:{dir:[.1,1.2,1],flat:true,centre:[.01,.04,.02],span:[.26,.08,.22],crop:.84,exposure:1.25},
 giessform_seen:{dir:[-.1,.34,1],flat:true,centre:[.25,.8,.1],span:[2.9,2,1],crop:.72,exposure:1.9,light:[-.5,1.0,2.4]},
 ledger_mv:{dir:[.08,1.6,1],flat:true,centre:[.03,.02,0],span:[.6,.03,.35],crop:.74,exposure:1.15},
 chorliste_seen:{dir:[.08,1.8,1],flat:true,centre:[.01,.01,.02],span:[.42,.02,.3],crop:.72,exposure:1.15},
 diary_lilian:{dir:[-.06,1.6,1],flat:true,centre:[.04,.02,0],span:[.46,.03,.27],crop:.78,exposure:1.15},
 ben_slag:{dir:[.12,.75,1],flat:true,centre:[0,.035,0],span:[.27,.1,.18],crop:.74,exposure:1.5},
 martha_robes:{dir:[.34,.75,1],flat:true,centre:[0,.1,0],span:[.42,.24,.28],crop:.82,exposure:1.1},
 emil_fog:{dir:[.16,.05,1],flat:true,centre:[.02,1.2,.05],span:[.86,.68,.1],crop:.82,exposure:1.4,light:[-.6,.9,2.4]},
 hettie_flaw:{dir:[.1,1.2,1],flat:true,centre:[.01,.02,0],span:[.32,.03,.2],crop:.72,exposure:1.4},
 police_rost:{dir:[.08,2,1],flat:true,centre:[.02,.005,0],span:[.38,.02,.36],crop:.84,exposure:1.15},
 list_seen:{dir:[.05,1.15,1],flat:true,centre:[.05,.03,0],span:[1.02,.1,.4],crop:.86,exposure:1.25},
 no_shadows:{dir:[.1,1.05,1],flat:true,centre:[0,0,.2],span:[6.6,.1,5],crop:.66,exposure:.75},
 plate_vision:{dir:[.04,1.3,1],flat:true,centre:[0,.05,.05],span:[.58,.05,.36],crop:.8,exposure:1.1},
 silver_bath:{dir:[.14,1.05,1],flat:true,centre:[.05,.05,0],span:[.66,.1,.46],crop:.76,exposure:1.2},
 mirrors_scraped:{dir:[.3,.06,1],flat:true,centre:[0,1.42,0],span:[1.6,2.6,.1],crop:.88,exposure:2,light:[.3,1.1,2.4]},
 police_seer:{dir:[.08,2,1],flat:true,centre:[.02,.005,0],span:[.38,.02,.36],crop:.84,exposure:1.15},
 ashcombe_shadow:{dir:[.06,.3,1],flat:true,centre:[0,.15,0],span:[.5,.4,.2],crop:.76,exposure:1.0,light:[-.2,.6,2.2]},
 orsolya_mews:{dir:[.05,1.7,1],flat:true,centre:[.01,.01,0],span:[.42,.02,.28],crop:.74,exposure:1.25},
 finch_found:{dir:[.08,1.25,1],flat:true,centre:[0,.02,0],span:[.44,.04,.3],crop:.76,exposure:1.25},
 water_glass:{dir:[.2,.62,1],flat:true,centre:[-.02,.05,0],span:[.3,.13,.16],crop:.8,exposure:1.35,light:[-1.4,1.3,1.2]},
 chute_prints:{dir:[.3,1.25,1],flat:true,centre:[.02,0,.08],span:[.9,.05,1.2],crop:.56,exposure:1.45,light:[-1.8,1.5,.5]},
 pfaendung_letter:{dir:[.05,1.7,1],flat:true,centre:[0,.005,0],span:[.36,.02,.32],crop:.8,exposure:1.15},
 tea_tin:{dir:[.12,.62,1],flat:true,centre:[0,.09,0],span:[.3,.2,.16],crop:.82,exposure:1.3},
 piper_home:{dir:[.08,1.3,1],flat:true,centre:[0,.02,0],span:[.5,.05,.26],crop:.8,exposure:1.4},
 clara_protest:{dir:[.06,1.7,1],flat:true,centre:[0,.005,-.01],span:[.46,.02,.27],crop:.82,exposure:1.15},
 muddy_gowns:{dir:[.16,.6,1],flat:true,centre:[0,.24,.12],span:[1.1,.5,.7],crop:.74,exposure:1.15},
 thread_vision:{dir:[.06,.3,1],flat:true,centre:[.3,1.12,-.2],span:[2.3,1.9,1.2],crop:.8,exposure:.75,light:[1.4,1.2,1.2]},
 packed_lenses:{dir:[.1,.72,1],flat:true,centre:[.02,.16,-.08],span:[1.3,.4,.5],crop:.74,exposure:1.35,light:[-.7,1.7,2]},
 letters9:{dir:[.04,1.35,1],flat:true,centre:[0,.05,.01],span:[.58,.08,.3],crop:.74,exposure:1.15},
 blotter9:{dir:[.05,.85,1],flat:true,centre:[0,.07,-.07],span:[.42,.2,.36],crop:.76,exposure:1.15},
 sternkarte9:{dir:[.1,.02,1],flat:true,centre:[.02,0,0],span:[1.1,1.3,.1],crop:.86,exposure:1.6,light:[-.6,.9,2.4]},
 ledger9:{dir:[.12,.08,1],flat:true,centre:[0,-.005,0],span:[.6,.42,.1],crop:.7,exposure:.8},
 scope9:{dir:[0,0,1],flat:true,centre:[0,0,0],span:[1,.9,.02],crop:.68},
 ada_plate:{dir:[.06,1.9,1],flat:true,centre:[0,.01,0],span:[.4,.02,.27],crop:.72,exposure:1.2},
 marlowe_letters:{dir:[.06,1.8,1],flat:true,centre:[-.03,.005,0],span:[.36,.02,.3],crop:.74,exposure:1.1},
 bram9:{dir:[.05,1.05,1],flat:true,centre:[.02,.04,-.01],span:[.62,.12,.3],crop:.68,exposure:1.2},
 felix9:{dir:[-.1,.9,1],flat:true,centre:[-.035,.02,.0],span:[.4,.04,.24],crop:.78,exposure:1.15},
 mews9:{dir:[.05,1.3,1],flat:true,centre:[0,.02,0],span:[.34,.03,.26],crop:.76,exposure:1.2},
 wren9:{dir:[.1,.75,1],flat:true,centre:[.04,.05,.0],span:[.38,.13,.2],crop:.76,exposure:1.2},
 vey9:{dir:[.12,.3,1],flat:true,centre:[0,.12,0],span:[.36,.28,.2],crop:.76,exposure:1.3,light:[-.5,.8,2.4]},
 ezra_lights:{dir:[0,0,1],flat:true,centre:[0,0,0],span:[1.4,.93,.01],crop:.56}
};
const only=process.argv[2]?.split(',');
const {readFileSync}=await import('node:fs');
const font='data:font/woff2;base64,'+readFileSync('node_modules/@fontsource/cinzel/files/cinzel-latin-500-normal.woff2').toString('base64');
const js=(await build({stdin:{contents:source,resolveDir:'qa',loader:'js'},bundle:true,format:'iife',write:false,target:'es2022'})).outputFiles[0].text;
const b=await launch(),p=await b.newPage({viewport:{width:1100,height:740}});p.on('pageerror',e=>console.error(e.message));p.on('console',e=>e.type()==='error'&&console.error(e.text().slice(0,400)));
const body='data:font/woff2;base64,'+readFileSync('node_modules/@fontsource/eb-garamond/files/eb-garamond-latin-400-normal.woff2').toString('base64');
await p.setContent('<style>@font-face{font-family:Garamond;src:url('+body+')}@font-face{font-family:Cinzel;src:url('+font+');font-weight:400 700}body{margin:0}</style><body></body>');
await p.addScriptTag({content:js});await p.waitForFunction(()=>window.ready);
mkdirSync('data/clues',{recursive:true});let total=0;
for(const [id,v] of Object.entries(views)){
 if(only&&!only.includes(id))continue;
 const url=await p.evaluate(([id,v])=>picture(id,v),[id,v]),data=Buffer.from(url.split(',')[1],'base64');writeFileSync('data/clues/'+id+'.webp',data);total+=data.length;
}
console.log(Math.round(total/1024)+' KiB');await b.close();
