import * as T from 'three';
import {Carve,PI,TAU,rnd,tint,canvas,quad} from './carve.js';
import {lamp,rail,iron,dark,brass,gild,granite,sign,hangSigns,clock,crate,barrel} from './iron.js';
import {quietLife,sack,bucket,broom,coil,handLantern,drape,sheet} from './life.js';
import {cat} from './cat.js';
import {ROOMS,SHOPS} from './relief.js';
import {frontage,bellTower,horizon} from './terrace.js';
// Training gear and yard clutter, all of it outside the ring.
function gear(g,lamps,life){
 const r=rnd(515),wood=0x6f553e;
 // A leather bag on a chain, patched, hanging from a bracketed beam.
 for(const [x,z,s] of [[-7.3,.6,1],[7.05,-2.55,-1]]){
  g.box(x-s*.75,1.55,z,.2,3.1,.2,wood,-2);g.box(x-s*.05,3.02,z,1.7,.18,.18,wood,-2);g.box(x-s*.75,.06,z,.6,.12,.6,wood,-2);
  g.rod([x-s*.7,2.3,z],[x-s*.1,2.95,z],.06,wood,-2,4);
  const hang=x+s*.35;
  g.sway((a,b)=>[Math.max(0,2.9-b)*.045,x],()=>{
   for(const [u,v] of [[-.14,0],[.14,0],[0,.14],[0,-.14]])g.rod([hang,2.92,z],[hang+u,2.36,z+v],.012,iron,.7,4);
   g.turn(hang,1.02,z,[[0,0],[0,.16],[.05,.23],[.7,.25],[1.27,.235],[1.34,.17],[1.34,0]],0x7a4a2c,.3,14);
   for(const y of [1.25,1.72,2.16])g.post(hang,y,z,.252,.035,0x3a2519,.3,14);
   g.at(hang,1.55,z,s>0?-.9:.6,()=>g.box(0,0,.243,.2,.24,.02,0x9a7048,.1));
  });
 }
 // Racks with batons and practice blades, a shelf of helmets.
 for(const s of [-1,1])g.at(s*9.5,0,s>0?1.2:-1.4,-s*PI/2,()=>{
  g.box(0,1.62,.06,2.1,.16,.09,wood,-2);g.box(0,.82,.06,2.1,.12,.09,wood,-2);
  for(let i=0;i<8;i++){const x=(i-3.5)*.25;
   if(i%4===3){g.rod([x,.5,.17],[x,1.42,.17],.013,0x9aa3a8,.9,4);g.rod([x-.09,1.42,.17],[x+.09,1.42,.17],.014,brass,.9,4);g.rod([x,1.42,.17],[x,1.66,.17],.018,0x4a2f20,0,5)}
   else{g.rod([x,.78,.17],[x,1.5,.17],.024,0x5a3a24,.2,6,.03);g.post(x,1.5,.17,.034,.2,0x2c1d14,.2,6);g.ball(x,1.72,.17,.032,brass,.9,6)}
  }
  g.box(0,2.18,.14,1.9,.05,.3,wood,-2);
  for(let i=0;i<4;i++){const x=(i-1.5)*.45;g.turn(x,2.2,.15,[[0,.15,.17],[.03,.12,.14],[.13,.105,.12],[.2,.06,.07],[.235,0]],0x1c2838,.4,10);g.ball(x,2.44,.15,.018,brass,.9,5);g.ball(x,2.3,.265,.033,gild,.95,6)}
 });
 // Colours of the constabulary on the pillars, stirring in the draught.
 for(const s of [-1,1])for(const z of [-3,3.0])g.at(s*9.19,0,z,-s*PI/2,()=>{
  g.rod([-.42,3.62,.1],[.42,3.62,.1],.025,brass,.9,6);
  // Woollen cloth on a rod, in soft folds that wander when the wind gets under it.
  const fold=x=>.022*Math.sin(x*15+z)+.011*Math.sin(x*31+z*2),low=x=>1.92-.3*(1-Math.abs(x)/.36);
  g.sway(drape(-s*PI/2,(a,b)=>Math.max(0,3.6-b)*.075,(a,b,c)=>z*2+c*4.2+(3.6-b)*1.3),()=>{
   sheet(g,10,8,(i,j)=>{const x=(i/10-.5)*.72,v=j/8;return [x,3.6-(3.6-low(x))*v,.115+fold(x)*(.25+.75*v)]},(i,j)=>tint(i===0||i===10?0x9a7a3a:0x214c49,.78+.3*Math.sin(i*2.36+z+.6)+(i===0||i===10?.2:0)),.05);
   for(let i=0;i<8;i++){const a=i*PI/4,b=a+PI/8,q=a-PI/8,y=2.85;const tip=[.26*Math.sin(a),y+.26*Math.cos(a),.158];g.rect([.1*Math.sin(q),y+.1*Math.cos(q),.158],[.1*Math.sin(b),y+.1*Math.cos(b),.158],tip,tip,gild,.6)}
   g.box(0,2.12,.155,.5,.05,.008,gild,.6);
  });
 });
 // Fire basket, pump with trough, a bench, sacks and straw.
 const fx=-7.5,fz=-1.9;
 for(let i=0;i<3;i++){const a=i*TAU/3;g.rod([fx+.36*Math.sin(a),0,fz+.36*Math.cos(a)],[fx+.2*Math.sin(a),.62,fz+.2*Math.cos(a)],.022,iron,.6,5)}
 for(const [y,q] of [[.56,.2],[.74,.26],[.94,.32]])g.rotate(fx,y,fz,PI/2,0,0,()=>g.ring(0,0,0,q,.016,iron,.6,14));
 for(let i=0;i<12;i++){const a=i*TAU/12;g.rod([fx+.19*Math.sin(a),.54,fz+.19*Math.cos(a)],[fx+.33*Math.sin(a),.98,fz+.33*Math.cos(a)],.012,iron,.6,4)}
 for(let i=0;i<13;i++)g.ball(fx+(r()-.5)*.32,.62+r()*.2,fz+(r()-.5)*.32,.065+r()*.03,i%3?0xd9541a:0x2a1a14,i%3?1.5+r()*1.6:0,5);
 lamps.push([fx,1.1,fz,6,0xff8a3c]);life.push([3,fx,.72,fz,.85],[0,fx,1.6,fz,.7,1.7,0x39404a],[2,fx,1.9,fz]);
 life.push([5,-8.8,0,-7.4,8.8,7.8,12]);
 const px=8.3,pz=-.35;
 g.box(px-.35,.27,pz,.75,.54,1.35,0x6a6e74);g.box(px-.35,.5,pz,.55,.06,1.15,0x14242e,.95);
 g.post(px+.35,0,pz,.09,1.35,iron,.6,8);g.ball(px+.35,1.4,pz,.11,iron,.6,8);g.rod([px+.35,1.05,pz],[px-.12,.98,pz],.035,iron,.6,6);g.line([[px+.35,1.38,pz],[px+.35,1.5,pz+.32],[px+.35,1.02,pz+.6]],.02,iron,.6,5);
 life.push([1,px-.14,.96,pz,.54]);bucket(g,px-.3,pz+1.05);
 for(const [z,x] of [[8.75,-3.2],[8.75,3.4]]){for(const d of [-1,1])g.box(x+d*.85,.21,z,.1,.42,.36,wood,-2);g.box(x,.45,z,2.1,.07,.42,wood,-2)}
 for(const [x,z] of [[-8.4,3.1],[-8.75,3.7],[-8.2,3.85],[6.6,8.6]])sack(g,x,z,0,z>4?0x8a775a:0x74654f);
 coil(g,-8.1,5.1);broom(g,8.9,-3.3,-3.3);
 for(let i=0;i<150;i++){const a=r()*TAU,q=5.5+r()*3.4,l=.08+r()*.13,b=r()*TAU;const x=q*Math.sin(a),z=q*Math.cos(a);if(Math.abs(x)<9.2&&Math.abs(z)<8.4)g.rod([x,.012,z],[x+l*Math.sin(b),.014,z+l*Math.cos(b)],.006,0x8d7a4c,0,3)}
}
export function buildYard(material){
 const life=[],root=new T.Group(),lamps=[],blocks=[];
 const stone=0x787b80,column=0x5d626a,col=0x5d5450;
 const g=new Carve();
 for(let side of [-1,1]){
  const x=side*6.92;
  frontage(g,root,x,-9.6,0,8.52,31+(side+1)*2,false);
  g.box(x,2.52,-9.25,8.28,5.08,.621,col,-1);
  for(let k=0;k<3;k++){
   let x1=x+(k-1)*2.56;
   g.box(x1,2.46,-8.932,1.876,3.533,.23,iron);
   g.pane(x1,2.46,-8.7,1.64,3.348,SHOPS+(k*5+side+3)%ROOMS,tint(0xffffff,k%2?.7:1));
   for(let j=0;j<7;j++)g.box(x1,1.11+j*.451,-8.652,1.68,.041,.046,iron);
   for(let j=0;j<3;j++)g.box(x1+(j-1)*.434,2.46,-8.652,.043,3.36,.046,iron);
   g.box(x1,.78,-8.731,2.086,.278,.542,stone);
   g.box(x1,4.269,-8.727,2.11,.217,.54,stone);
  }
  g.box(x,4.927,-8.972,8.382,.314,.64,stone);
  lamp(g,lamps,side*3.764,-7.11);lamp(g,lamps,side*8.224,2.481);
  g.at(side*10,0,0,-side*PI*.5,()=>{
   g.box(0,2.029,0,21,4.058,.862,col,-1);g.box(0,4.087,0,21,.235,1.098,column);
   for(let i=-9;i<=9;i+=3)g.box(i,2.122,.347,.579,4.244,.693,stone);
  });
  rail(g,side*9.39,-8.41,16.9,-PI/2,false,4.157);
  for(let j=0;j<4;j++)barrel(g,side*(7.977+Math.sin(j)*.852),0,-6.612+j*.991);
  for(let j=0;j<3;j++)crate(g,side*7.652,0,3.048+j*.913+(side<0?2.9:0),.8,(j-1)*.06);
  // Iron training dummies with padded leather strike guards.
  for(let j=0;j<2;j++){
   const a=side*(4.986+j*1.529),z=-6+j*.254;
   g.post(a,0,z,.567,.117,iron,.81,12);g.post(a,.117,z,.087,1.898,0x56372a);
   g.turn(a,.39,z,[[0,.165],[.263,.283],[1.135,.35],[1.327,.215],[1.359,.04]],0x684331,.27,12);
   for(let k=0;k<4;k++)g.post(a,.814+k*.204,z,.314+k*.013,.054,0x2d2726,.26,12);
   g.ball(a,1.933,z,.226,0x76513a,0,10,.271);
   g.rod([a-.82,1.329,z],[a+.82,1.475,z],.081,0x825632);
  }
 }
 g.box(0,5.586,-11.43,6.214,11.31,5.27,col,-1);
 for(let k of [-1,1]){
  const x=k*2.613;
  g.box(x,5.553,-8.668,.863,11.186,.731,column);
  for(let j=0;j<14;j++)g.box(x,.446+j*.779,-8.485,.938,.731,.471,j%2?stone:column);
  g.box(k*.967,1.793,-8.512,1.923,3.612,.221,0x203533);
  for(let j=0;j<3;j++)g.box(k*.977,.795+j*1.031,-8.343,1.406,.934,.151,0x1b2b2a);
  g.ball(k*.202,1.327,-8.276,.091,brass,.94);
 }
 for(let y of [3.718,5.073,10.719,11.139])g.box(0,y,-8.689,6.642,.234,1.13,stone);
 g.box(0,4.383,-8.477,4.134,1.124,.334,iron);
 sign(root,'KETTLEGATE',0,4.374,-8.219,4.132,1.026,0,'METROPOLITAN   ·   POLICE');
 clock(g,0,7.927,-8.567,1.949,true);
 g.turn(0,11.142,-11.43,[[0,4.28],[2.354,2.68],[2.57,2.77],[5.825,.02]],0x3e4947,.64,4,PI/4);
 g.box(0,2.18,10,20,4.362,.947,col,-1);
 gear(g,lamps,life);
 g.make(material,root);
 const sky=new Carve();
 bellTower(sky,25,0,-38,-.2);sky.make(material,root,false);
 // Beyond the courtyard walls, far enough to avoid crossing the mat.
 const roofline=new T.Group();roofline.position.set(-20,0,-20);
 horizon(roofline,material);root.add(roofline);
 const tex=canvas(1280,1280,(ctx,w,h)=>{
  const r=rnd(3167);ctx.fillStyle='#594337';ctx.fillRect(0,0,w,h);
  for(let i=0;i<19000;i++){
   ctx.fillStyle=i%2?'rgba(234,177,114,.094)':'rgba(24,18,14,.123)';
   ctx.fillRect(r()*w,r()*h,2+r()*13,1+r()*4);
  }
  ctx.translate(w/2,h/2);
  ctx.strokeStyle='#c19c62';
  for(let rad of [96,119,340,349,550,569,623]){
   ctx.beginPath();ctx.arc(0,0,rad,0,TAU);ctx.lineWidth=rad===550||rad===119?6:3;ctx.stroke()
  }
  for(let i=0;i<64;i++){
   ctx.rotate(PI/32);ctx.fillStyle=i%2?'#a58053':'#87603b';ctx.fillRect(-3,571,6,42);
   if(i%8===0){ctx.beginPath();ctx.moveTo(-26,112);ctx.lineTo(0,299);ctx.lineTo(26,112);ctx.stroke()}
  }
 });
 tex.colorSpace=T.SRGBColorSpace;
 const mat=new T.Mesh(new T.CircleGeometry(5.012,80),new T.MeshPhongMaterial({map:tex,color:0xbbafa4}));
 mat.rotation.x=-PI/2;mat.position.y=.005;mat.receiveShadow=true;root.add(mat);
 const alive=quietLife(root,life,material.userData.noise),puss=cat(root,material,7.652,.81,3.95,-1.9,0x34333a,{bib:0x4a4950,tabby:.15});
 hangSigns(root);
 return {root,blocks,lamps,yard:true,id:'yard',update(dt,t){puss(dt,t,this.visitor);material.userData.clock.value=t;alive(t)}};
}
