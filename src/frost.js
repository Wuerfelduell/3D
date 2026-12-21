import * as T from 'three';
import {canvas,rnd,PI,TAU} from './carve.js';
// A frosted pane on each facet of the lamp. The transparent areas between
// the branches allow the original glass and ironwork to remain visible.
export function frostGlass(root,x,z){
 const rand=rnd(9063);
 const map=canvas(256,512,(c,w,h)=>{
  const grad=c.createLinearGradient(0,0,0,h);
  grad.addColorStop(0,'rgba(239,254,255,.91)');grad.addColorStop(.24,'rgba(165,218,237,.18)');
  grad.addColorStop(.48,'rgba(159,216,239,.04)');grad.addColorStop(1,'rgba(225,253,255,.73)');
  c.fillStyle=grad;c.fillRect(0,0,w,h);
  c.lineCap='round';
  function crystal(x,y,theta,len,depth){
   const dx=Math.cos(theta)*len,dy=Math.sin(theta)*len;
   c.strokeStyle='rgba(232,253,255,'+(.34+rand()*.63)+')';c.lineWidth=.59+len*.018;
   c.beginPath();c.moveTo(x,y);c.lineTo(x+dx,y+dy);c.stroke();
   if(depth<=0)return;
   for(let j=1;j<=4;j++)for(let d of [-1,1]){
    let t=j*.196;
    crystal(x+dx*t,y+dy*t,theta+d*PI/3,len*(.24+rand()*.264)*(1-t*.53),depth-1);
   }
  }
  for(let j=0;j<21;j++){
   const x=rand()*w,y=(j%2?0:h)+(j%2?1:-1)*rand()*134,r=17+rand()*74;
   for(let i=0;i<6;i++)crystal(x,y,i*PI/3+.316,r,2);
  }
  for(let j=0;j<12;j++)crystal(j%2?0:w,rand()*h,j%2?.683:3.64,rand()*131,2);
  for(let j=0;j<1600;j++){
   const x=rand()*w,y=rand()*h;
   c.fillStyle='rgba(231,251,255,'+rand()*.8+')';c.fillRect(x,y,rand()*1.97,rand()*2.38);
  }
 });
 map.colorSpace=T.SRGBColorSpace;
 const geo=new T.BufferGeometry(),positions=[],uv=[],indices=[];
 for(let i=0;i<6;i++){
  const a=i*TAU/6,b=a+TAU/6;
  for(let [ang,r,h,u,v] of [[a,.223,3.081,0,0],[b,.223,3.081,1,0],[b,.35,3.685,1,1],[a,.35,3.685,0,1]]){
   positions.push(x+Math.sin(ang)*r,h,z+Math.cos(ang)*r);uv.push(u,v);
  }
  const k=i*4;indices.push(k,k+1,k+2,k,k+2,k+3);
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices);
 const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({map,transparent:true,opacity:.84,depthWrite:false,color:new T.Color(1.11,1.63,1.77)}));
 root.add(mesh);
}
