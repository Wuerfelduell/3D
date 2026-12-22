import * as T from 'three';
import {Carve,PI,TAU,rnd,tint,canvas,quad} from './carve.js';
import {lamp,rail,iron,dark,brass,gild,granite,sign,hangSigns,clock,crate,barrel} from './iron.js';
import {ROOMS,SHOPS} from './relief.js';
import {frontage,bellTower,horizon} from './terrace.js';
export function buildYard(material){
 const root=new T.Group(),lamps=[],blocks=[];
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
  for(let j=0;j<3;j++)crate(g,side*7.652,0,3.048+j*.913);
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
 hangSigns(root);
 return {root,blocks,lamps,yard:true,id:'yard'};
}
