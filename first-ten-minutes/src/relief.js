import * as T from 'three';
import {rnd,clamp,canvas,PI,TAU} from './carve.js';
// Generated surface maps. Stone and brick share one layout: red and green hold
// the slope, blue the brightness (near zero in the joints), alpha the tone from
// cold blue to warm brown. The window map holds painted rooms and shop floors.
const sat=x=>Math.min(1,Math.max(0,x)),ease=x=>{x=sat(x);return x*x*(3-2*x)};
function cloud(W,first,seed){
 const f=new Float32Array(W*W),next=rnd(seed);let amp=.5;
 for(let n=first;n<=W/3;n*=2,amp*=.55){
  const v=Float32Array.from({length:n*n},next),step=W/n;
  for(let y=0;y<W;y++){
   const j=Math.floor(y/step),b=ease(y/step-j),r0=j%n*n,r1=(j+1)%n*n;
   for(let x=0;x<W;x++){
    const i=Math.floor(x/step),a=ease(x/step-i),l=i%n,r=(i+1)%n;
    f[y*W+x]+=amp*((v[r0+l]*(1-a)+v[r0+r]*a)*(1-b)+(v[r1+l]*(1-a)+v[r1+r]*a)*b-.5);
   }
  }
 }
 return f;
}
export function courses(W,{rows,cols,seed,wave=0,round=6,edge=6,joint=2,uneven=.3,rough=1,slope=100,lean=0}){
 const rand=rnd(seed),h=W/rows,height=new Float32Array(W*W),data=new Uint8Array(W*W*4),big=cloud(W,6,seed+5),fine=cloud(W,48,seed+9);
 const waves=Array.from({length:rows},()=>[rand()*TAU,1+Math.floor(rand()*3),(rand()-.5)*h*.22*Math.sign(wave)]);
 const line=(r,x)=>{const [p,k,o]=waves[r%rows];return r*h+o+wave*Math.sin(x/W*TAU*k+p)};
 const strips=Array.from({length:rows},(_,r)=>{
  const w=Array.from({length:cols},()=>1+(rand()-.5)*2*uneven),sum=w.reduce((a,b)=>a+b);let x=(r%2*.5+(uneven>.1?rand()*.3:0))*W/cols;
  return w.map(a=>{const s={x,w:a/sum*W,tone:rand(),lum:rand(),up:rand(),dx:rand()-.5,dy:rand()-.5,round:round*(.6+rand()*.9),lean:(rand()-.5)*lean};x+=s.w;return s});
 });
 for(let y=0;y<W;y++)for(let x=0;x<W;x++){
  let r=Math.floor(y/h),yy=y;
  if(yy<line(r,x))r--;else if(yy>=(r+1<rows?line(r+1,x):W+line(0,x)))r++;
  if(r<0){r+=rows;yy+=W}else if(r>=rows){r-=rows;yy-=W}
  const top=line(r,x),bottom=r+1<rows?line(r+1,x):W+line(0,x),v=(yy-(top+bottom)*.5),hh=(bottom-top)*.5,i=y*W+x;
  let s,u;for(const c of strips[r]){u=((x-c.x-c.lean*v)%W+W)%W;if(u<c.w){s=c;break}}
  s||=strips[r][0];u-=s.w*.5;
  const g=big[i],n=fine[i],R=s.round,qx=Math.abs(u)-s.w*.5+R,qy=Math.abs(v)-hh+R;
  const d=R-Math.hypot(Math.max(0,qx),Math.max(0,qy))-Math.min(0,Math.max(qx,qy))-joint+g*7*rough+n*5*rough;
  const body=ease(d/edge),chip=g>.27&&s.up>.55?.22:0;
  height[i]=body*(.72+.28*s.up+(s.dx*u/s.w+s.dy*v/h)*.24-chip)+(g*.13+n*.22)*rough*body;
  data[i*4+2]=255*sat(body*(.52+.38*s.lum+g*.34+n*.5));
  data[i*4+3]=255*sat(s.tone+g*.3);
 }
 for(let y=0;y<W;y++)for(let x=0;x<W;x++){
  const i=(y*W+x)*4,at=(a,b)=>height[(b+W)%W*W+(a+W)%W];
  data[i]=clamp(128+(at(x-1,y)-at(x+1,y))*slope,0,255);data[i+1]=clamp(128+(at(x,y-1)-at(x,y+1))*slope,0,255);
 }
 const t=new T.DataTexture(data,W,W);t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;t.anisotropy=4;
 t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true;return t;
}
// Six shop floors, 512 by 208, then sixteen rooms, 128 by 200.
export const SHOPS=6,ROOMS=16;
export function interiors(){
 const map=canvas(1024,1024,c=>{
  const r=rnd(5521),pick=a=>a[Math.floor(r()*a.length)];
  const fill=(k,x,y,w,h)=>{c.fillStyle=k;c.fillRect(x,y,w,h)};
  const glow=(x,y,R,k,a)=>{const g=c.createRadialGradient(x,y,0,x,y,R);g.addColorStop(0,k);g.addColorStop(1,'rgba(0,0,0,0)');c.globalAlpha=a;fill(g,x-R,y-R,2*R,2*R);c.globalAlpha=1};
  const cell=(x,y,w,h,fn)=>{c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();fn(w,h);c.restore()};
  const wood=['#2a140b','#381c0e','#4a2712','#5a3118'],stuff=['#6b3317','#8a4a1e','#3b2415','#a5642b','#4d3b22','#5c2418','#2d2a22'];
  const lamp=(x,y,s=1)=>{fill('#1b0e08',x-1,0,2,y-9*s);c.globalCompositeOperation='lighter';glow(x,y,96*s,'#b8560e',.8);glow(x,y,30*s,'#ffb04a',.9);c.globalCompositeOperation='source-over';fill('#2a170c',x-11*s,y-13*s,22*s,5*s);c.fillStyle='#ffe9b0';c.beginPath();c.arc(x,y-2,6*s,0,TAU);c.fill()};
  const things=[
   (x,y,w)=>{fill(pick(stuff),x,y-19,w*.8,19);fill('#20110a',x,y-22,w*.8,4);fill('#d79a4c',x+w*.2,y-13,w*.4,7)},
   (x,y,w)=>{const h=15+r()*13,k=pick(['#4d5a2c','#743b16','#a8662a','#33402f']);fill(k,x+1,y-h,w*.6,h);fill(k,x+w*.2,y-h-8,w*.22,9);fill('#e4a957',x+3,y-h+3,2,h-6)},
   (x,y,w)=>{let u=x;while(u<x+w){const b=3+r()*4,h=17+r()*13;fill(pick(['#6d2b18','#3f2b18','#8c5a28','#33352a','#5e4322','#27180f']),u,y-h,b,h);fill('#cf934a',u+1,y-h+4,b-2,2);u+=b+.6}},
   (x,y,w)=>{for(let k=0;k<3;k++)fill(pick(stuff),x,y-7-k*7,w*.92,6);if(r()>.5){fill('#1d110b',x+2,y-37,w*.6,14);fill('#1d110b',x-3,y-25,w*.85,3)}},
   (x,y,w)=>{const R=8+r()*5;c.fillStyle='#8a4f1c';c.beginPath();c.arc(x+w*.4,y-R-3,R,0,TAU);c.fill();c.fillStyle='#f0cf90';c.beginPath();c.arc(x+w*.4,y-R-3,R*.74,0,TAU);c.fill();fill('#2a1509',x+w*.4-.7,y-R*1.7-3,1.4,R*.7);fill('#2a1509',x+w*.4,y-R-3.5,R*.5,1.3)},
   (x,y,w)=>things[Math.floor(r()*5)](x,y,w)
  ];
  for(let k=0;k<SHOPS;k++)cell(k%2*512,Math.floor(k/2)*208,512,208,(w,h)=>{
   const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#32180a');g.addColorStop(.5,'#7d420f');g.addColorStop(1,'#241007');fill(g,0,0,w,h);
   const at=[90+r()*60,250+r()*30,400+r()*40];
   c.globalCompositeOperation='lighter';for(const x of at)glow(x,64,150,'#884208',.75);c.globalCompositeOperation='source-over';
   for(const y of [64,104,144]){
    let x=8;while(x<w-20){const b=k===2?34:20+r()*8;if(r()<.87)things[k](x,y,b);x+=b+2}
    fill('#1f0f07',0,y,w,6);fill('#a8662a',0,y,w,1.5);
   }
   for(let x=0;x<=w;x+=102){fill('#241208',x-4,20,9,h);fill('#7b4319',x-4,20,1.5,h)}
   fill('#241208',0,20,w,7);
   for(const x of at)lamp(x,52+r()*14);
   // Somebody behind the counter, then the counter and the goods in the window.
   if(k%2===0){const x=170+r()*160;c.fillStyle='#170b07';c.beginPath();c.arc(x,96,13,0,TAU);c.fill();c.beginPath();c.ellipse(x,146,27,40,0,0,TAU);c.fill()}
   fill('#1e0e07',0,158,w,50);fill('#6b3917',0,157,w,3);
   for(let x=10;x<w-20;x+=26+r()*17)if(r()<.8)things[k](x,199,22+r()*7);
   fill('#120805',0,199,w,9);
   const v=c.createLinearGradient(0,0,0,h);v.addColorStop(0,'rgba(9,4,3,.75)');v.addColorStop(.2,'rgba(9,4,3,0)');v.addColorStop(.75,'rgba(9,4,3,0)');v.addColorStop(1,'rgba(9,4,3,.6)');fill(v,0,0,w,h);
  });
  for(let k=0;k<ROOMS;k++)cell(k%8*128,624+Math.floor(k/8)*200,128,200,(w,h)=>{
   const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#4d270b');g.addColorStop(.45,'#96520f');g.addColorStop(1,'#331806');fill(g,0,0,w,h);
   for(let x=0;x<w;x+=9)fill('rgba(50,21,8,.13)',x,0,4,h);
   const lx=34+r()*60,ly=k%3?96+r()*24:40;
   c.globalCompositeOperation='lighter';glow(lx,ly,96,'#ba5c0c',.95);glow(lx,ly,30,'#ffc870',.8);c.globalCompositeOperation='source-over';
   if(k%3===0){fill('#1d0e07',lx-1,0,2,ly-6);c.fillStyle='#ffe2a2';c.beginPath();c.arc(lx,ly,8,0,TAU);c.fill()}
   else{c.fillStyle='#ffd58c';c.beginPath();c.moveTo(lx-9,ly-13);c.lineTo(lx+9,ly-13);c.lineTo(lx+16,ly+7);c.lineTo(lx-16,ly+7);c.fill();fill('#26130a',lx-2,ly+7,4,44);fill('#26130a',lx-24,ly+50,48,60)}
   if(k%4===1){fill('#22120a',22,46,32,40);fill('#8c5a2a',26,50,24,32)}
   if(k%5===2){const x=w-lx;c.fillStyle='#180b06';c.beginPath();c.arc(x,88,13,0,TAU);c.fill();c.beginPath();c.ellipse(x,152,25,52,0,0,TAU);c.fill()}
   if(k%5===4){fill('#2b160c',48,168,24,18);for(let j=0;j<11;j++){c.strokeStyle='#1b2413';c.lineWidth=4;c.beginPath();c.moveTo(60,170);c.quadraticCurveTo(60+(j-5)*5,140,60+(j-5)*9,126+Math.abs(j-5)*7);c.stroke()}}
   const drape=pick(['#4d1a12','#31361f','#5e3417','#262a30']),wide=k%4===3?52:20+r()*13;
   for(const s of [0,1])for(let j=0;j<5;j++){const b=wide/5,x=s?w-(j+1)*b:j*b;fill(drape,x,0,b+.5,h);fill(j%2?'rgba(255,170,80,.13)':'rgba(0,0,0,.34)',x,0,b*.6,h)}
   if(k%4===2){fill('#b98144',0,0,w,68+r()*46);for(let y=0;y<64;y+=8)fill('rgba(70,30,10,.16)',0,y,w,2)}
   else fill('#2b140a',0,0,w,12);
   if(k%4===0){c.globalAlpha=.5;fill('#e2b06c',0,122,w,78);c.globalAlpha=1;for(let x=4;x<w;x+=8)for(let y=128;y<200;y+=9)fill('rgba(98,48,18,.32)',x+(y%2)*4,y,3,3)}
   fill('rgba(8,3,2,.5)',0,h-8,w,8);
  });
 });
 map.colorSpace=T.SRGBColorSpace;map.flipY=false;return map;
}
