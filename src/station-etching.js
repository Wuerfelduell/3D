// Artwork applied to carved station furniture. One shared atlas also carries
// the clock numerals, heraldry, frosted glass, prints, rug and enamel signs.
import * as T from 'three';
export function seed(n){return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)}

export function etch(){
  if(!globalThis.document) return {rect:{},texture:null};
  const sheet=document.createElement('canvas'),s=sheet.width=sheet.height=2048;
  const g=sheet.getContext('2d',{alpha:false}),rect={},rnd=seed(81327);
  const gold='#edc879',ink='#101b1c',ivory='#eddfbf', patina='#244842', twopi=2*Math.PI;
  const fill=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const box=(c,d,x,y,w,h)=>{g.strokeStyle=c;g.lineWidth=d;g.strokeRect(x,y,w,h)};
  const arc=(x,y,r,c,d=0,a=0,b=twopi)=>{
    g.beginPath();g.arc(x,y,r,a,b);
    if(d){g.strokeStyle=c;g.lineWidth=d;g.stroke()}
    else{g.fillStyle=c;g.fill()}
  };
  function path(c,d,...p){
    g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);
    if(d){g.strokeStyle=c;g.lineWidth=d;g.stroke()}
    else{g.closePath();g.fillStyle=c;g.fill()}
  }
  function text(txt,x,y,h,c,max=500,font='Georgia'){
    g.font='bold '+h+'px "'+font+'",serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle=c;g.fillText(txt,x,y,max);
  }
  function emblem(x,y,r,points,c,c2){
    g.save();g.translate(x,y);
    for(let i=0;i<points;i++){
      g.rotate(twopi/points);
      path(c,0,0,-r,-r*.22,-r*.42,0,-r*.17);
      path(c2,0,0,-r,r*.22,-r*.42,0,-r*.17);
    }
    arc(0,0,r*.31,c);arc(0,0,r*.23,c2);g.restore();
  }
  // Use one reusable grain swatch instead of submitting a draw call for
  // every tiny fleck on every sign during initial game load.
  const flecks=document.createElement('canvas'),swatch=128;
  flecks.width=flecks.height=swatch;
  const grain=flecks.getContext('2d'),noise=seed(73451);
  for(let i=0;i<1820;i++){
    grain.fillStyle=noise()>.5?'#ffebc5':'#161009';
    grain.fillRect(noise()*swatch,noise()*swatch,noise()*2+.5,noise()*1.3+.5);
  }
  const pattern=g.createPattern(flecks,'repeat');
  function speckle(w,h,count,opacity=.09){
    g.globalAlpha=opacity*Math.min(1.7,Math.sqrt(9*count/(w*h)));
    fill(pattern,0,0,w,h);g.globalAlpha=1;
  }
  function tile(k,x,y,w,h,f){
    rect[k]=[(x+4)/s,1-(y+h-4)/s,(w-8)/s,(h-8)/s];
    g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();f(w,h);g.restore();
  }
  fill('#ffffff',0,0,s,s);
  tile('plain',1920,0,128,128,()=>{});
  tile('timber',0,0,512,256,(w,h)=>{
    fill('#e0d1b9',0,0,w,h);
    for(let i=0;i<560;i++){
      const y=rnd()*h,off=rnd()*.55,dist=rnd()*.7+.4;
      g.beginPath();
      for(let j=0;j<=32;j++){
        const x=j*16,d=x-145,q=y-180+off*8;
        g.lineTo(x,y+Math.sin(j*.24+off+y*.035)*2.1+145*q/(d*d*.33+q*q+58)*dist+rnd()*.65)
      }
      g.strokeStyle=rnd()>.55?'#c2986860':'#fff3df75';g.lineWidth=rnd();g.stroke();
    }
    speckle(w,h,7800,.06)
  });
  tile('lime',512,0,512,256,(w,h)=>{
    fill('#e7dfd7',0,0,w,h);
    for(let i=0;i<130;i++){
      const x=rnd()*w,y=rnd()*h,r=4+60*rnd();
      const f=g.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,rnd()>.42?'#846c570f':'#fcfbf329');f.addColorStop(1,'#ffffff00');
      fill(f,x-r,y-r,r*2,r*2);
    }
    speckle(w,h,10000,.09);
    for(let i=0;i<4;i++){let x=rnd()*w,y=rnd()*h;for(let j=0;j<12;j++){const a=x+rnd()*7-2,b=y+rnd()*8;path('#51372624',.6,x,y,a,b);x=a;y=b}}
  });
  tile('brick',1024,0,384,256,(w,h)=>{
    fill('#827764',0,0,w,h);
    for(let i=0;i<7;i++)for(let j=0;j<6;j++){
      const x=(j-(i%2)*.5)*82,y=i*40;
      const n=165+Math.round(rnd()*48);
      fill('rgb('+n+','+(n-9)+','+(n-14)+')',x+2,y+2,79,37);
      fill('#fff2d842',x+2,y+2,79,2);fill('#3627275e',x+2,y+35,79,4);
    }
    speckle(w,h,9200,.18);
  });
  tile('grain',1408,0,256,256,(w,h)=>{
    fill('#eddfbc',0,0,w,h);
    for(let i=0;i<1000;i++)fill(rnd()>.6?'#5c3c1b19':'#ffffff21',rnd()*w,rnd()*h,rnd()*120,.6);
    speckle(w,h,5000,.1)
  });
  tile('quilt',1664,0,256,256,(w,h)=>{
    fill('#d1bdab',0,0,w,h);
    for(let z=0;z<6;z++)for(let x=0;x<5;x++){
      const xx=x*64+(z%2)*32,yy=z*48;
      const f=g.createRadialGradient(xx,yy,0,xx,yy,25);
      f.addColorStop(0,'#2c1f1b');f.addColorStop(1,'#7c5c5200');fill(f,xx-25,yy-25,50,50);
      path('#42271585',1,xx-32,yy-48,xx,yy,xx+32,yy-48);
      arc(xx,yy,3,'#e2bc73');arc(xx,yy,2,'#674d2d');
    }
    speckle(w,h,8000,.06)
  });
  tile('stained',0,256,256,512,(w,h)=>{
    const base=g.createLinearGradient(0,0,0,h);base.addColorStop(0,'#9bafb9');base.addColorStop(.31,'#eef5ed');base.addColorStop(.58,'#b1d5de');base.addColorStop(1,'#617c96');fill(base,0,0,w,h);
    for(let i=0;i<34;i++){
      const x=rnd()*w,y=270+160*rnd();
      fill('#495b6d38',x,y,18+rnd()*50,h);fill('#48506534',x+7,y-42,6,42);fill('#48506538',x+6,y-45,8,4)
    }
    for(let i=-1;i<10;i++)for(let j=0;j<9;j++){
      const x=22+55*i,y=18+j*71+(i%2)*35;
      path(rnd()>.5?'#daf4fa26':'#fdfcee33',0,x,y,x+28,y+36,x,y+72,x-28,y+36);
    }
    fill('#f1fcff40',0,220,w,100);
    box('#354e5f',15,11,11,w-22,h-22);box('#deb879',7,13,13,w-26,h-26);box('#355867',3,20,20,w-40,h-40);
    for(let j=0;j<2;j++)for(let i=-10;i<17;i++)path('#28404a99',2,0,i*61,256,i*61+(j?1:-1)*315);
    for(let i=0;i<4;i++)emblem(i%2?231:25,i<2?25:487,14,4,'#755233','#b49256');
    for(let r=110;r>35;r-=19)arc(128,128,r,r===110?'#e4b85e':'#334f60',r===110?12:2);
    for(let i=0;i<12;i++){
      const a=i*twopi/12;
      arc(128+Math.sin(a)*74,128+Math.cos(a)*74,19,i%2?'#8ebcc7':'#bdcfcd');
      arc(128+Math.sin(a)*74,128+Math.cos(a)*74,19,'#405768',3);
    }
    arc(128,128,48,'#40657a');arc(128,128,43,'#e9b55d',5);
    emblem(128,128,36,8,'#e3973f','#fff0ba');
    speckle(w,h,9200,.12)
  });
  rect.rose=[4/s,1-508/s,248/s,248/s];
  tile('glass',256,256,256,512,(w,h)=>{
    const f=g.createLinearGradient(0,0,0,h);f.addColorStop(0,'#6a8e97');f.addColorStop(.45,'#e1ece0');f.addColorStop(1,'#91bac6');fill(f,0,0,w,h);
    for(let j=0;j<2;j++)for(let i=-8;i<16;i++)path('#e5f7ea8a',3,0,i*65,256,i*65+(j?1:-1)*360);
    box('#414d50',6,11,12,w-22,h-24);box('#e5efdc',3,19,20,w-38,h-40);
    arc(128,232,88,'#374953',5);arc(128,232,81,'#374953',2);
    emblem(128,232,76,8,'#63747c','#394d53');arc(128,232,34,'#c7ddd4');text('K',128,235,51,'#314450');
    text('POLICE',128,357,44,'#314450',187);speckle(w,h,13000,.14)
  });
  tile('clock',512,256,512,512,(w,h)=>{
    const f=g.createRadialGradient(252,206,70,256,256,250);
    f.addColorStop(0,'#fff0c1');f.addColorStop(.83,'#d3b989');f.addColorStop(.97,'#58371f');f.addColorStop(1,'#1c180f');fill(f,0,0,w,h);
    for(const r of [244,228,220,207,156,151,72,68,33,27])arc(256,256,r,'#46321c',r===156?4:1.75);
    for(let i=0;i<60;i++){
      const a=i*twopi/60;
      g.save();g.translate(256,256);g.rotate(a);
      fill(ink,-(i%5?1.4:3),-226,i%5?2.8:6,i%5?10:17);
      if(!(i%5)){
        const n=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][i/5];
        text(n,0,-181,47,'#261e15',75);
        path('#876639',2,-3,-146,0,-117,3,-146);
      }
      g.restore();
    }
    text('K E T T L E G A T E',256,158,17,'#483426');text('S T A T I O N',256,353,15,'#483426');
    emblem(256,256,63,12,'#74562d','#a8814b');speckle(w,h,7000,.08);
  });
  tile('wanted',1024,256,256,384,(w,h)=>{
    fill('#d3b787',0,0,w,h);box(ink,3,13,15,w-26,h-30);box(ink,1,18,20,w-36,h-40);
    text('WANTED',128,50,48,ink,205);path(ink,2,28,78,228,78);
    fill('#99815a',64,91,128,123);box(ink,2,64,91,128,123);
    arc(128,143,32,ink);path(ink,0,79,211,88,189,119,164,147,163,175,186,181,211);
    fill(ink,104,101,49,32);fill(ink,85,130,86,7);
    path('#b69562',0,147,140,159,165,144,177,143,161);
    text('REWARD',128,246,25,ink,200);text('£  5 0',128,285,45,ink);
    for(let i=0;i<6;i++)fill('#382517ba',38,314+i*7,145+rnd()*40,2.7);speckle(w,h,8700,.14)
  });
  tile('sheet',1280,256,256,384,(w,h)=>{
    fill('#e2cfad',0,0,w,h);box('#775939',1.8,19,19,w-38,h-38);
    text('KETTLEGATE',128,48,26,ink,189);text('M E M O R A N D U M',128,71,11,ink,175);path(ink,2,35,85,221,85);
    for(let i=0;i<18;i++)if(i%6){
      for(let j=0;j<17;j++)fill('#4a321ccc',40+j*10,93+i*11,5+rnd()*5,2+rnd()*3);
    }
    path('#462d16',2,42,339,66,317,54,348,96,329,109,348,156,337);
    arc(185,327,25,'#943924',3);emblem(185,327,20,6,'#943924','#ac482f');speckle(w,h,3600,.08);
  });
  tile('survey',1536,256,512,384,(w,h)=>{
    fill('#c9b894',0,0,w,h);box('#5a4331',5,14,14,w-28,h-28);
    text('A S H G R O V E   L A N E',256,45,19,ink,390);fill('#65818b',30,153,452,38);
    for(let i=0;i<2;i++)for(let j=0;j<19;j++){
      const x=30+j*24,y=72+i*186;
      fill(rnd()>.7?'#694d3d':'#867557',x,y,21,30+17*rnd());box('#4a3728',.8,x,y,21,48);
    }
    for(const x of [147,385]){fill('#d4c3a0',x,122,31,104);box(ink,2,x,135,31,74)}
    arc(164,152,53,'#984435',4);path('#984435',3,164,152,320,244,437,204);arc(320,244,15,'#984435',4);
    text('R E V I S E D   S U R V E Y',256,335,15,ink);speckle(w,h,6500,.11)
  });
  tile('rug',0,768,768,512,(w,h)=>{
    const yarn='#e2b974',ruby='#742f27',navy='#163e40';
    fill(ruby,0,0,w,h);
    for(let j=0;j<4;j++)for(let i=0;i<6;i++){
      const x=64+i*128,y=64+j*128;
      path('#823e2b',0,x,y-64,x+64,y,x,y+64,x-64,y);
      path('#b87246',3,x,y-56,x+56,y,x,y+56,x-56,y,x,y-56);
      emblem(x,y,38,8,'#a7623c','#965131');
      arc(x,y,8,yarn,2)
    }
    for(let i=0;i<4;i++){
      const x=i%2?668:100,y=i<2?100:412;
      emblem(x,y,66,8,navy,'#215056');emblem(x,y,45,8,yarn,'#b67748');
    }
    path(navy,0,384,53,625,256,384,459,143,256);path(yarn,5,384,60,614,256,384,452,154,256,384,60);
    for(let j=0;j<18;j++){
      const a=j*twopi/18;emblem(384+Math.sin(a)*143,256+Math.cos(a)*122,18,4,yarn,'#b57452')
    }
    emblem(384,256,121,12,ruby,'#ae533c');emblem(384,256,88,12,yarn,'#b57b4a');emblem(384,256,55,8,ruby,'#963e2b');
    box(navy,38,27,27,w-54,h-54);
    for(const d of [6,12,46,51,58])box(yarn,d===46?5:2,d,d,w-d*2,h-d*2);
    for(let i=0;i<2;i++){
      for(let j=0;j<23;j++)emblem(32+32*j,i?482:30,13,4,yarn,'#bc8952');
      for(let j=1;j<14;j++)emblem(i?738:30,32+32*j,13,4,yarn,'#bc8952')
    }
    for(let i=1;i<h;i+=2)fill('#190c0b27',0,i,w,1);
    speckle(w,h,24800,.22)
  });
  tile('crest',768,768,384,512,(w,h)=>{
    fill('#11272b',0,0,w,h);box('#ac8854',6,14,14,w-28,h-28);box(gold,2,24,24,w-48,h-48);
    for(let i=0;i<4;i++)emblem(i%2?340:44,i<2?44:468,23,4,'#e4c078','#936b3e');
    arc(192,244,148,gold,2);emblem(192,244,144,12,'#cea457','#785023');
    arc(192,244,78,'#181f20');arc(192,244,73,gold,4);arc(192,244,57,gold,1);
    text('K',192,249,89,gold);text('K E T T L E G A T E',192,68,24,gold,273);text('P O L I C E',192,420,32,gold,250);
    speckle(w,h,5400,.1)
  });
  tile('damask',1152,768,256,256,(w,h)=>{
    fill('#d7c3a4',0,0,w,h);
    for(let j=0;j<6;j++)for(let i=0;i<6;i++){
      const x=i*56,y=j*54+(i%2)*27;
      path('#70533982',2,x,y-27,x+56,y,x,y+27,x-56,y,x,y-27);
      emblem(x,y,13,4,'#b09a76','#8c7555');
    }
    speckle(w,h,5600,.09)
  });
  tile('paper',1408,768,256,256,(w,h)=>{
    fill('#f1e7d2',0,0,w,h);speckle(w,h,7000,.13);for(let i=0;i<h;i+=3)fill('#63362115',0,i,w,1)
  });
  tile('blanket',1664,768,384,256,(w,h)=>{
    fill('#bbbec8',0,0,w,h);for(let j=0;j<w;j+=68){fill('#1819295a',j,0,23,h);fill('#ffedc577',j+32,0,4,h);fill('#1819295a',0,j,w,23);fill('#ffedc577',0,j+32,w,4)}
    speckle(w,h,8800,.08);
  });
  tile('bottle',1152,1024,256,256,(w,h)=>{
    fill('#cfb580',0,0,w,h);box('#5e4228',4,15,15,w-30,h-30);text('TONIC',128,65,41,ink,190);
    fill('#7e2b22',115,99,26,88);fill('#7e2b22',84,130,88,26);text('APOTHECARY',128,211,19,ink,202);
  });
  tile('fluted',1408,1024,640,256,(w,h)=>{
    for(let i=0;i<w;i+=20){
      let f=g.createLinearGradient(i,0,i+20,0);
      f.addColorStop(0,'#6d665c');f.addColorStop(.3,'#eee8df');f.addColorStop(.82,'#a89d92');f.addColorStop(1,'#544e49');
      fill(f,i,0,20,h)
    }
  });
  const signs={
    exit:'ASHGROVE LANE',police:'KETTLEGATE   •   POLICE',hall:'C O N S T A B U L A R Y',records:'RECORDS OFFICE',archive:'A R C H I V E S',registry:'DUTY REGISTER',inspector:'INSPECTOR   MARLOWE',sergeant:'SERGEANT   HOLT',
    desk:'D U T Y   D E S K',lost:'LOST   PROPERTY',rules:'REGULATIONS',infirmary:'I N F I R M A R Y',evidence:'E V I D E N C E',call:'TELEPHONE',pimm:'MISS   PIMM',stop:'PRIVATE',
    ward:'H O L D I N G   C E L L',fileA:'ST.  EBBA   •   I',fileB:'ST.  EBBA   •   II',sealed:'S E A L E D',bulletin:'NOTICES',posters:'W A N T E D',number:'Nº    0 7',out:'E X I T',
    armoury:'ARMOURY',entry:'CENTRAL   STATION',depot:'CASE FILES',missing:'MISSING  PERSONS',year:'VICTORIA    REGINA',book:'KETTLEGATE',report:'REPORTS',names:'A  —  Z'
  };
  Object.entries(signs).forEach(([key,name],i)=>{
    tile('sign-'+key,(i%4)*512,1280+96*Math.floor(i/4),512,96,(w,h)=>{
      const red=['posts','stop','sealed'].includes(key);
      fill(red?'#451b1a':'#122325',0,0,w,h);box('#b99555',2,9,10,w-18,h-20);box('#dbc08c',1,14,15,w-28,h-30);
      for(const x of [27,485]){arc(x,48,4,gold);path(ink,1,x-3,49,x+3,47)}
      text(name,256,50,47,'#fff1c5',432,'Times New Roman');speckle(w,h,1100,.11)
    })
  });
  const texture=new T.CanvasTexture(sheet);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
  return {rect,texture}
}
