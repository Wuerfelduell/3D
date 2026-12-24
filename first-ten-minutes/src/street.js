import * as T from 'three';
import {Carve,PI,TAU,rnd,tint,canvas,quad} from './carve.js';
import {lamp,wallLamp,rail,iron,dark,brass,gild,granite,sign,hangSigns,clock,crate,barrel} from './iron.js';
import {frontage,bellTower,horizon} from './terrace.js';
import {frostGlass} from './frost.js';
import {quietLife,sack,churn,bucket,broom,shrub,coil,cloth,handLantern,rat} from './life.js';
import {cat} from './cat.js';
const cream=0xc6af89;
function flowers(g,x,z,seed){
 const random=rnd(seed),vases=[0x4a5955,0x805536,0x705038,0x454451,0x344946];
 const colors=[0xf7debe,0xb64446,0xf3973c,0x693754,0xe29fb7,0xba3157,0x9284bf];
 const ink=colors[seed%colors.length],r=.17+random()*.04;
 g.turn(x,0,z,[[0,r*.7],[.37,r],[.38,r+.02],[.413,r+.02],[.44,r],[.44,0]],vases[seed%5],.53,10);
 for(let i=0;i<13;i++){
  const a=i*2.4,s=Math.sin(a),c=Math.cos(a),q=(1-i/14),b=.56+random()*.143+.194*(1-q);
  const u=x+s*q*.261,v=z+c*q*.261;
  g.rod([x+s*.093,.394,z+c*.093],[u,b,v],.009,0x446141,0,4,.006);
  const leaf=i%2?0x476634:0x708343;
  g.rod([x+s*.084,.428,z+c*.084],[x+s*.275,b*.866,z+c*.275],.034,leaf,0,4,.002);
  const col=tint(ink,.7+random()*.78);
  g.ball(u,b,v,.063,col,.03,5,.067,.052);
  if(i<7)for(let k=0;k<3;k++)g.ball(u+Math.cos(k*2.09)*.042,b+.041,v+Math.sin(k*2.09)*.042,.04,col,0,4,.045);
  if(i<11)g.ball(u,b+.076,v,.024,0xefaf44,.18,4);
 }
}
function florist(g){
 g.at(20,0,7.83,0,()=>{
  g.box(0,.69,0,4.27,1.31,1.026,0x503427,-2);
  for(let i=0;i<17;i++)g.box(i*.249-1.992,.74,.529,.233,1.267,.046,i%2?0x725440:0x664635,-2);
  for(let b of [.169,1.29])g.box(0,b,.528,4.42,.149,.158,0x453123,-2);
  g.box(0,1.37,0,4.53,.145,1.326,0x896142,-2);
  for(let j=0;j<7;j++)g.sway((a,b)=>[Math.max(0,b-1.9)*.05,j],()=>g.at((j-3)*.577,1.443,-.231,0,()=>flowers(g,0,0,910+j)));
  for(let s of [-1,1]){
   g.at(s*1.62,0,.878,.06,()=>{crate(g,0,0,0,.768);g.at(0,.78,0,0,()=>flowers(g,0,0,s+12))});
   for(let j=0;j<3;j++)flowers(g,(1.02+j*.568)*s,1.63+Math.sin(j)*.103,935+j+s*3);
  }
  g.box(.145,1.473,.342,.506,.149,.316,0x382a1f,-2);g.box(.145,1.57,.342,.519,.063,.323,0x745031);
  g.box(.145,1.507,.517,.111,.084,.047,brass,.9);
 });
}
function bench(g,x,z,angle){
 g.at(x,0,z,angle,()=>{
  for(let side of [-1,1]){
   const u=side*.784;
   for(let k of [-1,1])g.rod([u,.01,k*.29],[u,.508,k*.163],.049,iron,.81,6,.035);
   g.rod([u,.472,-.203],[u,1.21,-.37],.043,iron,.8);
   g.box(u,.455,0,.093,.069,.589,iron,.8);
   g.ring(u,.616,0,.15,.02,iron,.83,12);
   g.line([[u,.468,.282],[u,.685,.282],[u,.782,.21],[u,.782,-.26]],.032,iron,.7,6);
  }
  for(let j=0;j<4;j++)g.box(0,.512,(j-1.5)*.148,2.24,.071,.132,0x62402c,-2);
  for(let j=0;j<3;j++)g.box(0,.753+j*.172,-.218-j*.041,2.24,.128,.071,0x694736,-2);
 });
}
function boat(g,x,z,ang){
 g.at(x,-.62,z,ang,()=>{
  const length=3.472;
  for(let d of [-1,1]){
   let last=[-length,.086,.011*d];
   for(let j=1;j<=16;j++){
    const t=j/16,pt=[(2*t-1)*length,.086,.964*d*Math.pow(Math.sin(t*PI),.64)];
    const b=[pt[0],.47+.28*Math.pow(2*t-1,4),pt[2]*1.186],a=[last[0],.47+.28*Math.pow(2*t-1-.125,4),last[2]*1.186];
    g.rect(last,pt,b,a,0x583926);g.rect(pt,last,a,b,0x73432a);g.rod(a,b,.055,0x95623c);
    g.rod(last,pt,.081,iron);last=pt;
   }
  }
  for(let j=-2;j<=2;j++)g.box(j, .382,0,.39,.066,2.24-.149*j*j,0x92623f,-2);
  for(let k of [-1,1])g.rod([-1.855,.433,k*.893],[2.46,.536,k*.19],.044,0x875531,0,8,.029);
  g.box(0,.095,0,5.816,.19,1.29,0x291e1a);
 });
}
function tree(g,x,z,seed){
 const random=rnd(seed);
 function branch(a,b,r,depth){
  g.rod(a,b,r,0x362a23,.08,depth>2?8:4,r*.67);
  if(depth===0)return;
  const [u,v,w]=b,k=(.66+random()*.32)*Math.pow(1.33,depth-1);
  for(let j=0;j<(depth===3?3:2);j++){
   const h=(b[0]-a[0])*.48+(random()-.5)*k*1.21,f=(b[2]-a[2])*.51+(random()-.5)*k*.82;
   branch(b,[u+h,v+k*(.35+random()*.59),w+f],r*(.46+random()*.23),depth-1);
  }
 }
 branch([x,0,z],[x+.196,2.212,z+.14],.189,5);
 g.post(x,.016,z,.56,.052,iron,.85,12);
}
function bridge(g,x,detail=true){
 for(let d of [-1,1]){
  const edge=x+d*3.569;
  rail(g,edge,16.05,7.9,-PI/2,detail);
  for(let j=0;j<19;j++){
   const a=(j+.5)*PI/19;
   g.rotate(edge,-2.262+2.041*Math.sin(a),20+3.777*Math.cos(a),Math.atan2(-2.04*Math.cos(a),-3.77*Math.sin(a)),0,0,()=>{
    g.box(0,0,0,.633,.5,.602,j%2?0x555961:granite);
   });
  }
  for(let s of [-1,1]){
   const z=20+s*3.79;
   g.box(edge,.66,z,.763,1.332,.73,0x5c6068);
   for(let [b,w] of [[.135,.91],[.288,.811],[1.137,.82],[1.369,.877],[1.463,.761]])g.box(edge,b,z,w,.135,w,0x777a80);
   g.post(edge,1.521,z,.245,.141,iron,.68);
   g.ball(edge,1.799,z,.217,iron,.88,12);
   g.post(edge,1.977,z,.066,.274,brass,.92,8,.008);
  }
 }
 g.box(x,-.123,20,7.21,.223,7.478,granite);
 for(let b of [16.355,23.645])g.box(x,.008,b,7.22,.016,.155,0x55585e);
}
function policeBox(g,root,x,z){
 g.at(x,0,z,0,()=>{
  g.box(0,1.42,0,1.32,2.78,1.326,0x152733);
  for(let i=0;i<4;i++)g.at(0,0,0,i*PI/2,()=>{
   for(let k of [-1,1]){
    for(let b of [.462,1.062,1.663,2.263])g.box(k*.294,b,.682,.489,.51,.069,b>2?0xc97a2e:0x2d3e48,b>2?1.2:.12);
    g.box(k*.611,1.373,.709,.09,2.741,.151,0x253447);
    g.box(k*.289,2.25,.737,.055,.527,.056,iron);
   }
   g.box(0,2.245,.736,1.19,.051,.056,iron);
  });
  for(let b of [.072,2.619,2.953])g.box(0,b,0,1.616,.163,1.621,0x243241);
  g.box(0,2.798,0,1.51,.263,1.538,iron);
  g.turn(0,3.019,0,[[0,1.104],[.33,.293],[.338,0]],0x27343e,.31,4,PI/4);
  g.post(0,3.35,0,.114,.29,0xffc887,2.56);g.post(0,3.65,0,.16,.12,iron,.62,8,.03);
 });
 sign(root,'P O L I C E',x,2.782,z+.791,1.455,.245);
}
function carriage(g,x,z,angle){
 g.at(x,0,z,angle,()=>{
  for(let s of [-1,1])for(let u of [-1,1]){
   g.ring(u*.891,.59,s*.783,.545,.063,0x86654a,.056,24);
   g.ring(u*.891,.59,s*.783,.605,.031,iron,.65,24);
   for(let j=0;j<12;j++)g.rod([u*.891,.59,s*.783],[u*.891+.536*Math.cos(j*PI/6),.59+.536*Math.sin(j*PI/6),s*.783],.024,0xa07a55);
   g.rod([u*.891,.59,0],[u*.891,.59,s*.861],.072,iron,.73,8);g.ball(u*.891,.59,s*.875,.085,brass,.89);
  }
  g.box(0,.738,0,3.06,.262,1.336,0x7b5a42,-2);
  for(let k of [-1,1]){
   g.box(2.453,.581,k*.457,2.836,.102,.107,0x7d5c42,-2);
   for(let j=0;j<3;j++)g.box(0,1.01+j*.18,k*.642,3.06,.142,.08,0xa67c58,-2);
   for(let u of [-1.416,-.47,.47,1.416])g.box(u,1.182,k*.711,.074,.813,.07,0x8d6b4e,-2);
  }
  crate(g,-.84,.858,0,.9,.06);barrel(g,.25,.866,.18);barrel(g,1.07,.866,-.12);
  sack(g,-.2,-.42,.87,0x8f7c5c,.9,.12);sack(g,.66,-.4,.87,0x7c6c55,.95,-.1);sack(g,-.86,.02,1.72,0x857252,.8,.5);
  // Straw over the edge, a coil of rope on the crate's corner.
  const r=rnd(77);for(let i=0;i<46;i++){const u=r()*2.8-1.4,s=r()<.5?-1:1;g.rod([u,1.42+r()*.1,s*.62],[u+(r()-.5)*.4,1.3-r()*.32,s*(.74+r()*.1)],.008,r()<.5?0xa58d55:0x8a7445,0,3)}
 });
}
// A fallen leaf: two halves bent up along the vein.
function leaf(g,l,w,c){
 const h=w*.45;
 g.rect([0,0,l],[w,h,l*.2],[w*.65,h*.8,-l*.5],[0,0,-l],c);g.rect([0,0,-l],[-w*.65,h*.8,-l*.5],[-w,h,l*.2],[0,0,l],c);
}
export function buildStreet(mat){
 const root=new T.Group(),blocks=[],lamps=[],blots=[];
 const block=(x,z,w,d,h=1.5)=>blocks.push([x-w*.5,z-d*.5,x+w*.5,z+d*.5,h]);
 const batch=(fn,shadow=true)=>{const g=new Carve();fn(g);return g.make(mat,root,shadow)};
 // Streets in both directions continue into the depth fog, past the play area.
 for(let i=-1;i<=13;i++){
  const x=-12+i*8;
  batch(g=>frontage(g,root,x,4.88,0,8,i,i>=0&&i<12),i<12);
  batch(g=>frontage(g,root,x,33.13,PI,8,i+19,i>=3&&i<=9,i===8?['HALLOWAY','PAWNBROKER   ·   EST. 1824']:null),i<10);
 }
 horizon(root,mat);
 batch(g=>{bellTower(g,90,0,32.85,-1.69);bellTower(g,-24,0,8,1.25)},false);
 block(37,4.257,96,3.52,25);block(25,34.2,72,4.4,25);
 for(const side of [1,-1]){
  const z=20-3.916*side;
  for(const [a,b] of [[-21,0],[0,17],[17,35.22],[42.78,58],[58,84.22],[91.78,111]]){
   const full=a>=0&&a<59;
   batch(g=>{
    g.box((a+b)*.5,-1.363,z,b-a,2.715,1.094,0x4c5058,-1);
    rail(g,a,z,b-a,0,full);
   },full);
   block((a+b)*.5,z,b-a,.61,1.19);
  }
  // The quay carries on beneath the bridge.
  batch(g=>{for(const x of [39,88])g.box(x,-1.42,z,7.7,2.6,.5,0x3c4046,-1)},false);
 }
 for(const x of [39,88]){
  batch(g=>bridge(g,x,x===39),x===39);
  for(const d of [-1,1])block(x+3.568*d,20,.694,8.29,1.4);
 }
 // Map furniture, flower stand, casts, signs, gaslight and rope moorings.
 batch(g=>{florist(g);policeBox(g,root,24,6.918)});
 block(20,8.16,4.675,1.969,1.84);block(24,6.92,1.647,1.74,3.58);
 for(let s of [-1,1])block(20+s*1.61,9.37,1.608,1.12,.97);
 batch(g=>{
  for(let [x,z,r] of [[13,15.2,PI],[31.4,15.23,PI],[48.52,6.54,0],[46.9,24.85,0],[20.7,30.99,PI]]){
   bench(g,x,z,r);block(x,z,2.21,.823,1.18);blots.push([x,z,1.47,.56]);
  }
  for(let [x,z] of [[1.586,14.676],[15,6.68],[31,6.42],[55.526,14.695],[52.39,7.128],[54.25,31.2]]){
   barrel(g,x,0,z);block(x,z,.735,.755,1.05);blots.push([x,z,.841]);
  }
  for(let [x,z] of [[3.06,14.9],[14.153,6.739],[12.91,6.56],[30.13,6.65],[54.62,14.478],[53.35,31.2]]){
   crate(g,x,0,z,.8,(Math.round(x*7)%5-2)*.035);block(x,z,.88,.88,.84);
  }
  // Abandoned goods along the dark end of the quay, clear of the hound's ground.
  for(const [x,z] of [[63.4,6.5],[64.3,6.55],[70.2,6.5],[77.9,6.55]])crate(g,x,0,z);
  crate(g,63.8,.85,6.5,.72,-.12);for(const [x,z] of [[71.3,6.45],[78.9,6.45],[66.2,15.35],[74.8,15.4]])barrel(g,x,0,z);
  crate(g,13.6,.8,6.66,.68,.16);
  carriage(g,6.39,14.05,.073);block(6.94,14.05,4.82,1.987,1.75);
  carriage(g,55.8,29.571,-.116);block(56,29.52,5.196,2,1.76);
  for(let x of [11.69,32.26,50.83]){
   const z=x>30?6.92:14.843;
   tree(g,x,z,Math.round(x*155));blots.push([x,z,.95]);block(x,z,.489,.552,9.7)
  }
 });
 const barge=batch(g=>{
  boat(g,17.3,18.3,.048);boat(g,59.86,21.08,-.121);
  // A sleeping lighter: cargo, a mooring line and a lantern on a pole.
  g.at(17.3,-.62,18.3,.048,()=>{
   barrel(g,.5,.16,.1,.3);barrel(g,1.12,.16,-.18,.3);sack(g,-.42,.2,.18,0x7c6c55);sack(g,-.55,-.28,.18,0x8f7c5c);coil(g,1.75,.12,.4);
   g.rod([-1.9,.3,0],[-1.9,1.55,0],.03,0x5c4634,0,6);g.rod([-1.9,1.5,0],[-1.55,1.5,0],.018,iron,.6,5);
  });
  g.line([[14.1,-.1,18.1],[13.7,-.32,17.3],[13.3,-.2,16.6],[13.1,.1,16.05]],.02,0x8a7450,0,5);
  handLantern(g,lamps,15.75,.5,18.39,1.7);
 },false);
 // Neighbouring street lamps share a mesh.
 for(const group of [[[-8,6.4],[-6,25.79],[4.12,26.61]],[[8,6.47],[16,26],[25.74,14.626]],[[28,6.46],[31,25.63]],[[44,14],[45.66,31]],[[60,6.42]],[[56,26],[70,26.073]],[[83.2,14]]]){
  batch(g=>{for(const [x,z] of group)lamp(g,lamps,x,z,x===44);
   // What the lantern thief has taken so far stands ready behind the barrier. It
   // lights whoever works at the last lamp from the side the lane looks at.
   if(group[0][0]===60){handLantern(g,[],58.4,.02,7.95,0);lamps.push([59.1,2.1,8.75,8,0xffac50,true]);handLantern(g,[],58.62,.02,7.68,0);handLantern(g,[],63.35,1.57,6.5,0);sack(g,58.45,7.0,0,0x7c6c55,.8)}
  },group[0][0]<63);
  for(const [x,z] of group){block(x,z,.513,.513,3.9);blots.push([x,z,.97],[x,z,.536])}
 }
 batch(g=>{
  for(let [x,z,w,ang] of [[10.71,6.218,1.07,.23],[51.21,8.47,.845,.28],[43.496,26.266,.923,-1.17]]){
   g.at(x,0,z,ang,()=>{
    for(let d of [-1,1])g.rotate(0,.65,d*.19,-d*.253,0,0,()=>{g.box(0,0,0,w,1.314,.05,0x4d3a2c,-2);for(const e of [-1,1])g.box(e*(w*.5-.04),0,d*.02,.08,1.34,.06,0x5c4634,-2)});
    g.rod([-w*.5,1.29,0],[w*.5,1.29,0],.028,iron,.6);
   });
   sign(root,x<20?'POST':x<48?'SOUTH':'MARKET',x+.187*Math.sin(ang),.8,z+.187*Math.cos(ang),w*.8,.343,ang,'','#142328',-.253);
   block(x,z,w,.74,1.293);
  }
  // Mooring rings and coping stones at the water's edge.
  for(let j=-1;j<102;j++){
   if(j>34&&j<=42||j>83&&j<=91)continue;
   for(let z of [15.628,24.373])g.box(j+.344,.024,z,.979,.054,.542,j%2?0x5f636b:0x6a6d73);
  }
  for(let z of [7.221,13.245,26.865,30.756]){
   for(let j=-3;j<78;j++)g.box(j*1.315,.012,z,1.306,.026,.356,j%2?0x565a62:0x4c5058);
  }
  // Drain covers & small leaves after the rain.
  const roll=rnd(754);
  for(let x=3.1;x<60;x+=8.33)for(let z of [7.547,12.925]){
   g.box(x,.009,z,.917,.019,.294,0x13181a);
   for(let j=0;j<10;j++)g.box(x+(j-4.5)*.09,.021,z,.036,.03,.289,iron,.788);
  }
  for(let i=0;i<665;i++){
   const x=roll()*63,z=i%2?6.196+roll()*9.59:24.334+roll()*7.991;
   g.rotate(x,.016+roll()*.012,z,0,roll()*TAU,.046,()=>leaf(g,.03+roll()*.03,.016+roll()*.016,[0x74422a,0x965129,0x9d703c,0x573b29,0x4b4230][i%5]));
  }
 },false);
 const life=[],scurry=rat(root,mat,10.2,15.6,6.02),puss=cat(root,mat,13.6,1.5,6.66,.5);
 batch(g=>{
  for(const x of [16,40,48])wallLamp(g,lamps,x,3.42,5.4,0);for(const x of [40,48])wallLamp(g,lamps,x,3.42,32.62,PI);
  // Left at the foot of the houses, all of it inside the walls' own collision.
  for(const [x,z,c] of [[8.75,5.72],[9.25,5.62,0x7c6c55],[8.98,5.95,0x6e6350],[26.3,5.68],[26.8,5.8,0x7c6c55],[42.9,32.5],[43.45,32.62,0x7c6c55],[43.2,32.3,0x6e6350]])sack(g,x,z,0,c);
  sack(g,9.02,5.74,.46,0x8f7c5c,.85,.7);
  for(const [x,z] of [[15.85,5.7],[16.28,5.62],[36.4,32.55],[36.85,32.6]])churn(g,x,z);
  bucket(g,38.95,5.75);broom(g,38.5,5.72,5.4);bucket(g,55.1,32.5);broom(g,55.5,32.5,32.75);
  shrub(g,32.05,5.72,11);shrub(g,34.75,5.72,23);shrub(g,28.95,32.5,31);shrub(g,32.1,32.5,37);
  coil(g,9.6,15.45);coil(g,27.9,15.5);coil(g,49.6,24.7);
  handLantern(g,lamps,4.72,1.32,13.22,.9);
  g.rod([4.72,1.6,13.4],[4.72,1.66,13.16],.014,iron,.6,4);
  // Bed linen forgotten on the balcony rails overnight.
  for(const [x,z,w,h,c,t] of [[26.9,6.24,1.3,.95,0x8b8f94,0],[28.4,6.24,.8,.7,0x6f5a50,0],[50.9,6.24,1.2,.9,0x7e8790,0],[21.2,31.77,1.3,.95,0x8b8f94,PI],[37.3,31.77,1.1,.85,0x74685c,PI]])cloth(g,x,5.6,z,w,h,c,x,t);
 });
 for(const [t,s,x,z,a] of [['FOG|NOTICE','Keep your lamp lit|and your doors shut|after ten o’clock',8,5.44,0],['GAS WORKS','Lamplighters|wanted|Apply at the office',24,5.44,0],['LOST','A grey tabby|answers to|“Inspector”',32,5.44,0],['FOG|NOTICE','Keep your lamp lit|and your doors shut|after ten o’clock',56,5.44,0],['LOST','A grey tabby|answers to|“Inspector”',40,32.56,PI],['GAS WORKS','Lamplighters|wanted|Apply at the office',56,32.56,PI]])
  sign(root,t,x,1.72,z,.46,.64,a,s,'paper');
 for(const [x,z] of [[11.43,7.547],[28.09,12.925],[36.42,7.547],[53.08,12.925],[44.75,7.547]])life.push([0,x,.03,z,1,1]);
 for(const [x,y,z] of [[21.6,2.45,6.95],[18.3,2.45,6.95],[26.2,4.45,6.12],[29.6,4.45,6.12],[34.1,4.45,6.12],[50.3,4.45,6.12],[54,4.45,6.12],[36.3,4.45,31.9],[43.1,4.45,31.9],[8.55,2.55,6.47],[45.1,2.55,31],[13.4,2.45,6.95],[5.2,2.45,6.95]])life.push([1,x,y,z,.02]);
 for(const [x,y,z,,c] of lamps)if(c===0xffac50&&y>3&&x>0&&x<64)life.push([2,x,y,z]);
 life.push([5,1,0,6.7,61,15,30],[5,1,0,25,61,31.6,18]);
 hangSigns(root);
 frostGlass(root,44,14);
 // Opposite quay and bridge are fully built so the player can cross and
 // backtrack. A watch cordon limits the playable part of the district.
 for(const pair of [[[-.6,5.2,16],[23.52,24.055,33.01]],[[57.83,5.26,16.02],[57.83,24.055,33.01]]]){
  batch(g=>{for(const [x,z1,z2] of pair)for(let u=z1;u<z2-.42;u+=2.1){
   const len=Math.min(2.1,z2-u);
   for(let side of [-1,1])g.rotate(x,.571,u+len*.5,.515*side,PI/2,0,()=>g.box(0,0,0,len-.046,.154,.076,0x956332,-2));
   g.box(x,1.021,u+len*.5,.117,.164,len-.025,0x71442b,-2);g.post(x,0,u,.056,1.244,iron,.7);
  }});
  for(const [x,z1,z2] of pair)block(x,(z1+z2)*.5,.452,z2-z1,1.14);
 }
 const alive=quietLife(root,life,mat.userData.noise);
 return {id:'ashgrove',root,blocks,lamps,blots,update(dt,t){puss(dt,t,this.visitor);barge.position.y=Math.sin(t*1.26)*.034;mat.userData.clock.value=t;alive(t);scurry(t)}};
}
