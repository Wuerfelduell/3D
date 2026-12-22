import * as T from 'three';
import {canvas,rnd,PI,TAU} from './carve.js';
// Hoarfrost on the inside of the six panes. It creeps in from the frame, so a
// dark hole stays open in the middle of each pane and shows the wick.
export function frostGlass(root,x,z){
 const rand=rnd(9063),PW=256,PH=512;
 const map=canvas(PW*3,PH,c=>{
  for(let k=0;k<3;k++){
   c.save();c.beginPath();c.rect(k*PW,0,PW,PH);c.clip();c.translate(k*PW,0);
   const hole=[PW*(.5+(k-1)*.07),PH*(.5+.04*k)],open=(px,py)=>{const a=Math.atan2(py-hole[1],px-hole[0]);return Math.hypot((px-hole[0])/(PW*.43),(py-hole[1])/(PH*.37))+.16*Math.sin(a*3+k*2)+.1*Math.sin(a*7+k)};
   // The glass itself: a thin cold film that catches the sky.
   const film=c.createLinearGradient(0,0,PW,PH);film.addColorStop(0,'rgba(120,150,170,.2)');film.addColorStop(.5,'rgba(60,84,104,.08)');film.addColorStop(1,'rgba(120,150,170,.18)');c.fillStyle=film;c.fillRect(0,0,PW,PH);
   for(let i=0;i<2600;i++){
    const px=rand()*PW,py=rand()*PH,o=open(px,py);if(o<.86+rand()*.3)continue;
    const r=7+rand()*20,g=c.createRadialGradient(px,py,0,px,py,r),a=Math.min(.3,(o-.8)*.26);
    g.addColorStop(0,'rgba('+(i%4?'214,228,234':'158,184,198')+','+a+')');g.addColorStop(1,'rgba(214,228,234,0)');c.fillStyle=g;c.fillRect(px-r,py-r,2*r,2*r);
   }
   c.lineCap='round';
   const fern=(px,py,a,len,depth)=>{
    const qx=px+Math.cos(a)*len,qy=py+Math.sin(a)*len;
    c.strokeStyle='rgba(246,253,255,'+(.35+rand()*.5)+')';c.lineWidth=.6+len*.02;c.beginPath();c.moveTo(px,py);c.lineTo(qx,qy);c.stroke();
    if(depth)for(let j=1;j<=6;j++)for(const d of [-1,1]){const t=j/7;fern(px+(qx-px)*t,py+(qy-py)*t,a+d*PI/3,len*.4*(1-t*.7)*(.6+rand()*.5),depth-1)}
   };
   for(let i=0;i<22;i++){const e=i%4,px=e===0?0:e===1?PW:rand()*PW,py=e===2?0:e===3?PH:rand()*PH;fern(px,py,Math.atan2(hole[1]-py,hole[0]-px)+(rand()-.5)*1.1,34+rand()*62,2)}
   for(let i=0;i<7;i++){const px=20+rand()*(PW-40),py=PH*(rand()<.5?.06+rand()*.18:.76+rand()*.2),r=11+rand()*20;for(let j=0;j<6;j++)fern(px,py,j*PI/3+i,r,1)}
   for(let i=0;i<900;i++){const px=rand()*PW,py=rand()*PH;if(open(px,py)<.8)continue;c.fillStyle='rgba(255,255,255,'+rand()*.8+')';c.fillRect(px,py,1+rand(),1+rand())}
   c.restore();
  }
 });
 map.colorSpace=T.SRGBColorSpace;
 const geo=new T.BufferGeometry(),positions=[],uv=[],indices=[];
 for(let i=0;i<6;i++){
  const a=i*TAU/6,b=a+TAU/6,k=(i*2+i%2)%3;
  for(const [ang,r,h,u,v] of [[a,.223,3.081,0,0],[b,.223,3.081,1,0],[b,.345,3.685,1,1],[a,.345,3.685,0,1]]){
   positions.push(x+Math.sin(ang)*r,h,z+Math.cos(ang)*r);uv.push((k+u*.99+.005)/3,v);
  }
  const n=i*4;indices.push(n,n+1,n+2,n,n+2,n+3);
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices);
 const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,color:new T.Color(.56,.76,.86)}));
 root.add(mesh);
}
