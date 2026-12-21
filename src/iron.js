import {PI,TAU,tint,canvas,quad} from './carve.js';
import * as T from 'three';
export const iron=0x202c32, dark=0x141b25, brass=0xb98646, gild=0xe7be71, granite=0x80766b;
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
  g.turn(0,mid,0,[[.048,0],[.048,.218],[.664,.345],[.664,0]],ice?0x5ca7c4:0xffbf6c,ice?1.64:3.85,6);
  g.turn(0,mid,0,[[.66,.35],[.717,.39],[.764,.398],[.775,.33],[.92,.109],[.997,.087],[1.01,0]],cap,.69,6);
  for(let n=0;n<6;n++){
   const a=n*PI/3,s=Math.sin(a),c=Math.cos(a);
   g.rod([s*.24,mid+.046,c*.24],[s*.357,mid+.679,c*.357],.025,iron,.8);
   g.rod([s*.35,mid+.76,c*.35],[s*.105,mid+.925,c*.105],.018,brass,.81,4);
   const p=(n+.5)*PI/3;
   g.at(0,0,0,p,()=>{
    g.rod([0,mid+.07,.196],[0,mid+.663,.303],.009,brass,.65,4);
    for(const k of [-1,1])g.rod([k*.17,mid+.56,.299],[0,mid+.435,.273],.013,iron,.84,4);
    if(ice){
     for(let i=0;i<5;i++){
      const d=Math.sin(i*34+n*11)*.086;
      g.post(i*.07-.14,mid+.438+d,.312,.003,.258-d,cold,1.52,5,.028);
      g.post(i*.05-.096,mid-.094-d,.20,.004,.161+d,0xa0e7f3,1.2,5,.021);
     }
     for(const k of [-1,1]){
      g.rod([0,mid+.16,.23],[.087*k,mid+.314,.297],.005,cold,2.44,4);
      g.rod([0,mid+.31,.27],[.113*k,mid+.416,.315],.006,cold,2.74,4);
     }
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
   for(let i=0;i<4;i++)g.post(0,.29+i*.075,0,.19-.007*i,.014,cold,1.8);
  }
 });
 lamps.push([x,y+3.03*h+.35,z,ice?4:8,ice?0x76dcff:0xffac50]);
}
export function rail(g,x,z,length,angle=0,ornate=true,y=0){
 g.at(x,y,z,angle,()=>{
  const n=Math.max(1,Math.round(length/2.1)),w=length/n;
  g.box(length/2,.085,0,length,.17,.34,granite);
  g.box(length/2,.168,0,length,.045,.36,0xb0a38b);
  for(let a=0;a<=n;a++){
   const u=a*w;
   g.post(u,.169,0,.084,.832,iron,.62,8,.053);
   g.post(u,.19,0,.111,.137,iron,.66);
   g.post(u,.91,0,.091,.18,iron,.85);
   g.post(u,1.075,0,.087,.033,brass,.98);
   g.ball(u,1.135,0,.076,iron,.87,8);
   if(a===n)continue;
   for(let j=1;j<=6;j++){
    const t=u+j*w/7;
    g.post(t,.184,0,.019,.81,iron,.66,5,.019,false);
    if(ornate){
     g.turn(t,.82,0,[[-.046,.012],[0,.043],[.073,.012]],brass,.86,5);
     if(j%2===1)g.ring(t+w/14,.615,0,w/14,.012,iron,.58,10,0,TAU,.18);
    }
   }
   if(ornate){
    const t=u+w*.5;
    for(const s of [-1,1]){
     g.line([[t,.3,.03],[t+s*w*.324,.62,.03],[t,.92,.03]],.019,iron,.64,5);
     g.ring(t+s*w*.17,.625,.04,.113,.015,brass,.8,10);
    }
    g.ball(t,.606,.03,.063,brass,.91,6);
   }
  }
  for(const [h,b,c] of [[.316,.041,iron],[.93,.035,iron],[.994,.072,iron],[1.035,.023,brass]])g.box(length/2,h,0,length,b,b*1.6,c,.79);
 });
}
export function sign(group,text,x,y,z,w,h,ang=0,sub='',bg='#142328'){
 const tex=canvas(768,Math.round(768*h/w),(c,W,H)=>{
  c.fillStyle=bg;c.fillRect(0,0,W,H);
  c.strokeStyle='#c9a76e';c.lineWidth=4;c.strokeRect(9,9,W-18,H-18);c.lineWidth=1.6;c.strokeRect(16,16,W-32,H-32);
  c.fillStyle='#ffdc96';c.textAlign='center';c.textBaseline='middle';
  c.font='600 '+Math.floor(H*(sub?.44:.56))+'px Georgia';c.fillText(text,W/2,H*(sub?.42:.535),W-78);
  if(sub){c.font='bold '+Math.floor(H*.146)+'px Georgia';c.fillStyle='#e7c684';c.fillText(sub,W/2,H*.779,W-54)}
  for(const a of [26,W-26])for(const b of [26,H-26]){c.beginPath();c.arc(a,b,3.8,0,TAU);c.fill()}
 });
 return quad(group,tex,x,y,z,w,h,ang);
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
export function crate(g,x,y,z,s=.85){
 g.box(x,y+s/2,z,s,s,s,0x70472d);
 for(let k=0;k<4;k++)g.at(x,y,z,k*PI*.5,()=>{
  for(let j=0;j<4;j++)g.box((j-1.5)*s*.24,.5*s,s*.507,s*.229,s*.825,s*.018,j%2?0x765034:0x865938);
  for(let i of [-1,1]){
   g.box(i*s*.449,.5*s,s*.521,.094*s,s,s*.046,0x966942);
   g.box(0,s*(.5+.45*i),s*.521,.865*s,.097*s,s*.046,0xa27552);
  }
  g.rotate(0,s*.5,s*.526,0,0,PI/4,()=>g.box(0,0,0,.103*s,1.123*s,.037*s,0x8e613b));
 });
}
export function barrel(g,x,y,z,r=.38){
 g.turn(x,y,z,[[0,.83*r],[.18,r*.929],[.48,r],[.82,r*.94],[1,r*.838],[1,0]],0x684329,0,14);
 for(let j=0;j<14;j++){
  const a=j*TAU/14,s=Math.sin(a),c=Math.cos(a);
  g.line([[x+.835*r*s,y,z+.835*r*c],[x+r*s,y+.48,z+r*c],[x+.84*r*s,y+1,z+.84*r*c]],.008,0x261e1b,0,4)
 }
 for(let b of [.08,.32,.71,.925])g.post(x,y+b,z,r*(1.042-.281*Math.abs(b-.5)),.054,iron,.83,14);
}
