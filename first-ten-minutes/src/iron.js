import {PI,TAU,tint,canvas,rnd} from './carve.js';
import * as T from 'three';
export const iron=0x202c32, dark=0x141b25, brass=0xb98646, gild=0xe7be71, granite=0x64676e;
export function lamp(g,lamps,x,z,ice=false,base=0,h=1){
 const cold=ice?0x83ecff:0xffae49,cap=ice?0x47667c:0x303b3c;
 const y=base;
 g.at(x,y,z,0,()=>{
  g.turn(0,0,0,[[0,.28],[.12,.28],[.16,.22],[.23,.22],[.25,.182],[.62,.145],[.68,.17],[.75,.17],[.79,.12],[.85,.093],[2.65*h,.066],[2.7*h,.092],[2.78*h,.09],[2.89*h,.155],[2.98*h,.105]],iron,.78,12);
  for(let n=0;n<10;n++){
   const a=n*TAU/10,s=Math.sin(a),c=Math.cos(a);
   g.rod([s*.096,.82,c*.096],[s*.066,2.65*h,c*.066],.014,cap,.68,5);
   g.rod([s*.185,.25,c*.185],[s*.146,.65,c*.146],.022,cap,.74,5);
  }
  for(const [b,r] of [[.155,.24],[.69,.176],[.8,.129],[1.02,.105],[2.54*h,.08],[2.72*h,.102],[2.87*h,.153]])g.post(0,b,0,r,.028,brass,.94,12);
  g.post(0,2.94*h,0,.14,.12,brass,.97,10,.21);
  const mid=3.03*h;
  g.turn(0,mid,0,[[-.09,0],[-.09,.12],[0,.27],[.05,.27],[.08,.22],[.08,0]],cap,.85,6);
  if(ice){
   // Gone out: a dark lamp room with the burner and a wick that never burned down.
   g.turn(0,mid,0,[[.05,0],[.05,.21],[.052,.2],[.052,0]],0x1a232b,.5,6);
   g.turn(0,mid,0,[[.05,.13],[.075,.135],[.1,.1],[.125,.062],[.19,.056],[.196,.07],[.214,.07],[.22,.05],[.22,0]],brass,.8,12);
   for(let n=0;n<10;n++){const a=n*TAU/10;g.box(.066*Math.sin(a),mid+.205,.066*Math.cos(a),.008,.03,.008,0x3c2c18)}
   g.turn(0,mid,0,[[.21,.046],[.24,.043],[.47,.04],[.486,.034],[.49,0]],0xc7b48e,0,10);
   g.rod([.05,mid+.15,.03],[.12,mid+.15,.075],.007,brass,.9,5);g.ball(.125,mid+.15,.078,.017,brass,.9,7);
  }else g.turn(0,mid,0,[[.048,0],[.048,.218],[.664,.345],[.664,0]],0xffbf6c,3.85,6);
  g.turn(0,mid,0,[[.66,.35],[.717,.39],[.764,.398],[.775,.33],[.92,.109],[.997,.087],[1.01,0]],cap,.69,6);
  for(let n=0;n<6;n++){
   const a=n*PI/3,s=Math.sin(a),c=Math.cos(a);
   g.rod([s*.24,mid+.046,c*.24],[s*.357,mid+.679,c*.357],.025,iron,.8);
   g.rod([s*.35,mid+.76,c*.35],[s*.105,mid+.925,c*.105],.018,brass,.81,4);
   const p=(n+.5)*PI/3;
   g.at(0,0,0,p,()=>{
    g.rod([0,mid+.07,.196],[0,mid+.663,.303],.009,brass,.65,4);
    for(const k of [-1,1])g.rod([k*.17,mid+.56,.299],[0,mid+.435,.273],.013,iron,.84,4);
    if(ice)for(let i=0;i<7;i++){
     // Icicles under the roof and the lamp room, long and short.
     const d=Math.abs(Math.sin(i*34+n*11)),u=i*.05-.15;
     g.post(u,mid+.655-.05-.13*d*d,.352-Math.abs(u)*.02,.002,.05+.13*d*d,0xb4d6e2,.95,5,.011);
     if(i%2)g.post(u*.72,mid-.05-.12*d,.226,.002,.12*d+.03,0xb4d6e2,.95,5,.011);
    }
   });
  }
  g.post(0,mid+.7,0,.397,.022,brass,.95,6);
  g.ball(0,mid+1.017,0,.081,brass,1,8);
  g.post(0,mid+1.03,0,.067,.192,iron,.94,8,.004);
  for(const k of [-1,1]){
   g.line([[0,2.13*h,0],[.12*k,2.36*h,0],[.45*k,2.55*h,0],[.52*k,2.65*h,0],[.46*k,2.71*h,0],[.37*k,2.67*h,0],[.4*k,2.6*h,0]],.023,cap,.84,6);
   g.rod([0,2.55*h,0],[.65*k,2.55*h,0],.025,brass,.8);
   g.ball(.65*k,2.55*h,0,.055,brass,.91,6);
  }
  if(ice){
   for(let i=0;i<16;i++){
    const a=2.4*i,r=.14+(i%4)*.03,dy=(i%3)*.07;
    g.rod([Math.sin(a)*r,.025,Math.cos(a)*r],[Math.sin(a)*(r+.027),.15+dy,Math.cos(a)*(r+.044)],.036,0x88cadd,.73,5,.003);
   }
   for(let i=0;i<4;i++)g.post(0,.29+i*.075,0,.188-.007*i,.02,0x9cc3d0,.3);
  }
 });
 lamps.push([x,y+3.03*h+.35,z,ice?4:8,ice?0x76dcff:0xffac50]);
}
// A lantern on a bracket, fixed to a house front that faces 'angle'.
export function wallLamp(g,lamps,x,y,z,angle){
 g.at(x,y,z,angle,()=>{
  g.box(0,-.1,.03,.16,.7,.07,iron,.6);
  g.rod([0,.12,.05],[0,.2,.56],.024,iron,.6,6);g.line([[0,-.36,.05],[0,-.2,.32],[0,.14,.5]],.017,iron,.6,5);
  g.rod([0,.2,.52],[0,.06,.52],.02,brass,.8,5);
  g.turn(0,-.46,.52,[[0,0],[.02,.075],[.04,.09],[.05,.08]],iron,.6,6);
  g.turn(0,-.41,.52,[[0,.075],[.34,.145]],0xffbf6c,3.6,6);
  g.turn(0,-.08,.52,[[0,.18],[.03,.17],[.13,.05],[.17,0]],iron,.6,6);
  for(let i=0;i<6;i++){const a=i*TAU/6,s=Math.sin(a),c=Math.cos(a);g.rod([s*.08,-.41,.52+c*.08],[s*.152,-.07,.52+c*.152],.011,iron,.6,4)}
 });
 lamps.push([x+.52*Math.sin(angle),y-.24,z+.52*Math.cos(angle),5,0xffac50]);
}
export function rail(g,x,z,length,angle=0,ornate=true,y=0){
 g.at(x,y,z,angle,()=>{
  const n=Math.max(1,Math.round(length/2.1)),w=length/n;
  g.box(length/2,.085,0,length,.17,.34,granite);
  g.box(length/2,.168,0,length,.045,.36,0x7b7d83);
  for(let a=0;a<=n;a++){
   const u=a*w;
   g.box(u,.25,0,.17,.17,.17,iron,.5);
   g.post(u,.3,0,.055,.78,iron,.55,8,.045);
   g.post(u,.93,0,.082,.05,iron,.7,8);
   g.turn(u,1.06,0,[[0,.05],[.05,.085],[.11,.07],[.16,.03],[.27,0]],iron,.75,8);
   if(a===n)continue;
   // Gothic bars: neighbouring pairs meet in pointed arches.
   const m=8,q=w/m;
   for(let j=1;j<m;j++)g.post(u+j*q,.184,0,.016,.56,iron,.55,4,.016,false);
   for(let j=0;j<m;j++){
    const l=u+j*q,s=l+q;
    if(ornate){g.rod([l,.74,0],[l+q*.16,.87,0],.015,iron,.55,4);g.rod([l+q*.16,.87,0],[l+q*.5,.965,0],.015,iron,.55,4);g.rod([s,.74,0],[s-q*.16,.87,0],.015,iron,.55,4);g.rod([s-q*.16,.87,0],[l+q*.5,.965,0],.015,iron,.55,4)}
    else g.rod([l+q*.5,.74,0],[l+q*.5,.96,0],.014,iron,.5,4);
   }
  }
  for(const [h,b] of [[.3,.036],[.99,.062]])g.box(length/2,h,0,length,b,b*1.5,iron,.7);
 });
}
// Signs are collected first and painted onto shared sheets afterwards, so a
// whole street of them costs one or two draw calls.
export function sign(group,text,x,y,z,w,h,ang=0,sub='',bg='#142328',tilt=0){
 (group.userData.signs||=[]).push({text,x,y,z,w,h,ang,sub,bg,tilt});
}
export function hangSigns(group){
 const S=1024,todo=[...group.userData.signs||[]].sort((a,b)=>b.w-a.w),sheets=[];
 for(const s of todo){
  const W=s.w>2?764:s.bg==='paper'?160:Math.min(252,Math.round(s.w*230)),H=Math.round(W*s.h/s.w),k=s.w>2?0:1;
  let p=sheets.find(p=>p.y[k]+H+4<=S);if(!p)sheets.push(p={y:[0,0],list:[]});
  p.list.push([s,k?770:2,p.y[k]+2,W,H]);p.y[k]+=H+6;
 }
 for(const {list} of sheets){
  const pos=[],norm=[],uv=[],index=[],m=new T.Object3D(),v=new T.Vector3();
  const map=canvas(S,S,c=>{for(const [s,x,y,W,H] of list){c.save();c.translate(x,y);paintSign(c,W,H,s);c.restore()}});
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
  for(const [s,x,y,W,H] of list){
   const i=pos.length/3;m.position.set(s.x,s.y,s.z);m.rotation.set(s.tilt,s.ang,0,'YXZ');m.updateMatrix();
   for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
    v.set(a*s.w/2,b*s.h/2,0).applyMatrix4(m.matrix);pos.push(...v);v.set(0,0,1).transformDirection(m.matrix);norm.push(...v);
    uv.push((x+(a+1)/2*W)/S,1-(y+(1-b)/2*H)/S);
   }
   index.push(i,i+1,i+2,i,i+2,i+3);
  }
  const g=new T.BufferGeometry();for(const [k,a,n] of [['position',pos,3],['normal',norm,3],['uv',uv,2]])g.setAttribute(k,new T.Float32BufferAttribute(a,n));g.setIndex(index);
  const mesh=new T.Mesh(g,new T.MeshPhongMaterial({map,specular:0x2c2c2c,shininess:24}));mesh.receiveShadow=true;group.add(mesh);
 }
 group.userData.signs=[];
}
// Printed notices, pasted on and rained on.
function paintBill(c,W,H,text,sub){
 const r=rnd(text.length*31+sub.length),lines=sub.split('|');
 c.fillStyle='#a5977a';c.fillRect(0,0,W,H);c.strokeStyle='#3a332b';c.lineWidth=2;c.strokeRect(7,7,W-14,H-14);
 c.fillStyle='#29231f';c.textAlign='center';c.textBaseline='middle';c.font='bold '+Math.floor(H*.13)+'px Georgia, serif';
 const words=text.split('|');words.forEach((t,i)=>c.fillText(t,W/2,H*(.15+i*.14),W-24));
 c.fillRect(W*.2,H*(.13+words.length*.14),W*.6,2);c.font=Math.floor(H*.062)+'px Georgia, serif';
 lines.forEach((t,i)=>c.fillText(t,W/2,H*(.24+words.length*.14+i*.095),W-30));
 for(let i=0;i<26;i++){c.fillStyle=r()<.5?'rgba(52,42,30,.16)':'rgba(210,196,160,.12)';c.fillRect(r()*W,0,1+r()*7,H*r())}
 c.fillStyle='#544a3d';c.beginPath();c.moveTo(W,H);c.lineTo(W-W*.2,H);c.lineTo(W,H-H*.12);c.fill();
}
function paintSign(c,W,H,{text,sub,bg}){
 if(bg==='paper')return paintBill(c,W,H,text,sub);
 const r=rnd(text.length*97+text.charCodeAt(0)),e=Math.max(4,H*.05);
 c.beginPath();c.rect(0,0,W,H);c.clip();
 c.fillStyle=bg;c.fillRect(0,0,W,H);
 c.strokeStyle='#8f7446';c.lineWidth=e*.6;c.strokeRect(e,e,W-2*e,H-2*e);c.lineWidth=1;c.strokeRect(e*2,e*2,W-4*e,H-4*e);
 c.fillStyle='#e2bd7c';c.textAlign='center';c.textBaseline='middle';
 c.font='600 '+Math.floor(H*(sub?.46:.56))+'px Georgia, serif';c.fillText(text,W/2,H*(sub?.42:.535),W-H*.5);
 if(sub){c.font='bold '+Math.floor(H*.155)+'px Georgia, serif';c.fillStyle='#b9995f';c.fillText(sub,W/2,H*.79,W-H*.4)}
 // Flaked paint and rain marks.
 for(let i=0;i<W*H/260;i++){c.fillStyle=r()<.55?'rgba(9,14,18,.5)':'rgba(150,140,120,.12)';c.fillRect(r()*W,r()*H,1+r()*2.5,1+r()*2)}
 for(let i=0;i<W/22;i++){const x=r()*W;c.fillStyle='rgba(6,9,12,.16)';c.fillRect(x,r()*H*.5,1+r()*3,H)}
}
export function clock(g,x,y,z,r,lit=true,subtle=false){
 g.turn(x,y,z,[[0,.001]],iron);
 g.rotate(x,y,z,PI/2,0,0,()=>{
  g.turn(0,0,0,[[0,r*1.14],[r*.1,r*1.14],[r*.15,r*1.04],[r*.15,0]],iron,.7,36);
  g.post(0,r*.151,0,r,r*.022,lit?0xffbe66:0xccbf9e,lit?2.36:0,32);
 });
 g.ring(x,y,z+r*.16,r*1.06,r*.036,brass,.96,40);
 g.ring(x,y,z+r*.185,r*.632,r*.013,iron,.54,30);
 for(let i=0;i<60;i++){
  const a=i/60*TAU,s=Math.sin(a),c=Math.cos(a);
  if(i%5===0||!subtle)g.rod([x+s*r*(i%5===0?.73:.918),y+c*r*(i%5===0?.73:.918),z+r*.2],[x+s*r*.985,y+c*r*.985,z+r*.2],(i%5===0?.037:.011)*r,dark,0,5);
 }
 for(const [a,d] of [[3.065,.51],[5.91,.735]])g.rod([x,y,z+r*.235],[x+Math.sin(a)*r*d,y+Math.cos(a)*r*d,z+r*.235],r*.056,dark,.37,6,r*.021);
 g.ball(x,y,z+r*.24,.097*r,brass,.9,8);
}
export function crate(g,x,y,z,s=.85,turn=0){
 const r=rnd(Math.round(x*131+z*57+y*13)+4000),old=tint(0x8a7058,.75+r()*.5);
 g.at(x,y,z,turn,()=>{
  g.box(0,s/2,0,s*.97,s*.97,s*.97,0x211a15);
  for(let k=0;k<4;k++)g.at(0,0,0,k*PI*.5,()=>{
   for(let j=0;j<4;j++)g.box((j-1.5)*s*.24,.5*s,s*.497,s*.222,s*(.83-r()*.04),s*.026,tint(old,.72+r()*.45),-2);
   for(let i of [-1,1]){
    g.box(i*s*.449,.5*s,s*.514,.094*s,s,s*.046,tint(old,.95+r()*.3),-2);
    g.box(0,s*(.5+.45*i),s*.514,.8*s,.097*s,s*.046,tint(old,.95+r()*.3),-2);
   }
   if(k%2===0)g.rotate(0,s*.5,s*.522,0,0,PI/4,()=>g.box(0,0,0,.103*s,1.08*s,.037*s,tint(old,1.05),-2));
  });
  for(let j=0;j<4;j++)g.box((j-1.5)*s*.25,s*.985,0,s*.238,s*.034,s*(1-r()*.02),tint(old,.8+r()*.5),-2);
 });
}
export function barrel(g,x,y,z,r=.38){
 const n=14,old=rnd(Math.round(x*71+z*37)+90);
 for(let j=0;j<n;j++){
  // Each stave has its own weathering.
  const a=(j-.5)*TAU/n,b=(j+.5)*TAU/n,c=tint(0x5f4a38,.62+old()*.65),rows=[[0,.83],[.22,.945],[.5,1],[.78,.945],[1,.838]];
  for(let k=1;k<rows.length;k++){const [h,q]=rows[k-1],[i,t]=rows[k],p=(w,e,h)=>[x+r*e*Math.sin(w),y+h,z+r*e*Math.cos(w)];g.rect(p(a,q,h),p(b,q,h),p(b,t,i),p(a,t,i),c,-2,.17,i-h)}
 }
 g.post(x,y+.93,z,r*.8,.02,0x3b2d22,0,n);
 for(let b of [.06,.27,.68,.9])g.post(x,y+b,z,r*(1.03-.62*(b+.03-.5)**2),.055,0x33302f,.42,14,r*(1.03-.62*(b+.03-.5)**2),false);
}
