import {PI,TAU,tint,Carve,rnd} from './carve.js';
import {iron,brass,gild,granite,dark,sign,clock} from './iron.js';
const stone=0x9a8d7b,slate=0x303743;
const shopColors=[0x243633,0x522d2d,0x193536,0x3e3332,0x303340,0x424432,0x274343,0x292f39,0x563036];
const bricks=[0x75463b,0x533932,0x8c5a48,0x5d504a,0x5d4540,0x54413b,0x564f48];
const shops=[
 ['MERRITT & CO.','FINE TEAS   ·   IMPORTERS'],
 ['THE BELL','WINE & SPIRITS'],
 ['KETTLEGATE POST','PAPERS   ·   STATIONERY'],
 ['MAYHEW','TAILOR   &   HATTER'],
 ['ASHGROVE','FRESH CUT FLOWERS'],
 ['WICK & SON','GAS   ·   PARAFFIN   ·   OILS'],
 ['H. MOSS','WATCHES   ·   REPAIRS'],
 ['BLACKTHORN','BOOKS'],
 ['MARINER’S REST','LODGINGS'],
 ['VALE','CHEMIST   ·   DRUGGIST'],
 ['ASHES & SONS','FUNERAL DIRECTORS'],
 ['V E Y',''],
 ['HOLLOWAY','SILVER   ·   GOLD']
];
function sash(g,x,y,w,h,rand,full,arch=false){
 const lit=rand()<.29, glow=lit?1.26+rand()*1.04:.06;
 const paint=lit?0xd6944f:tint(0x31404c,.56+rand()*.65);
 g.box(x,y,.056,w+.195,h+.18,.255,iron);
 g.box(x,y,.197,w,h,.034,paint,glow);
 g.box(x,y-h*.51-.066,.16,w+.39,.174,.465,stone);
 g.box(x,y+h*.51+.087,.14,w+.32,.172,.34,stone);
 if(!full)return;
 for(let d of [-1,1]){
  g.box(x+d*w*.528,y,.154,.092,h+.05,.179,0x514c44);
  g.box(x+d*w*.468,y,.218,.048,h,.048,0x615849);
  g.box(x,y+d*h*.251,.236,w,.039,.037,iron);
 }
 g.box(x,y,.224,w,.074,.065,0x393a39);
 g.box(x,y,.223,.041,h,.06,iron);
 if(lit&&rand()<.67)g.box(x,y+.27*h,.217,w*.93,h*.45,.006,tint(0xb27b43,.82),.25);
 if(arch){
  const r=w*.55;
  for(let i=0;i<11;i++){
   const a=(i+.5)*PI/11;
   g.rotate(x+r*Math.cos(a),y+h*.49+r*.52*Math.sin(a),.12,0,0,Math.atan2(.52*Math.cos(a),-Math.sin(a)),
    ()=>g.box(0,0,0,.175,i===5?.276:.166,i===5?.34:.27,i%3?stone:0x817462));
  }
 }
}
function door(g,x,y,paint,full){
 g.box(x,y+1.44,.15,1.54,2.88,.34,0x141b1d);
 g.box(x,y+1.31,.337,1.29,2.62,.079,paint);
 g.box(x,y+1.83,.383,1.04,1.19,.042,0xd18c52,1.56);
 g.box(x,y+.09,.44,1.73,.18,.89,stone);g.box(x,y+.012,.75,1.86,.05,.79,0x716c63);
 for(const d of [-1,1]){
  g.box(x+d*.722,y+1.4,.379,.135,2.77,.16,paint);
  g.box(x+d*.253,y+.712,.394,.477,.825,.055,tint(paint,.62));
  g.box(x+d*.253,y+.712,.425,.383,.729,.052,tint(paint,1.23));
  g.box(x+d*.253,y+1.83,.415,.038,1.26,.051,paint);
  g.box(x,y+1.83+d*.218,.414,1.11,.05,.051,paint);
 }
 if(full){
  g.box(x,y+1.12,.407,.467,.108,.042,brass,.94);
  g.box(x,y+1.118,.435,.39,.027,.02,iron,.6);
  g.ball(x+.506,y+1.032,.462,.056,gild,.96,8);
  g.ring(x,y+1.63,.466,.079,.014,gild,.82,10);
  g.box(x,y+2.724,.34,1.55,.14,.12,brass,.66);
 }
}
export function frontage(g,group,x,z,ang,w,idx,full=true,custom=null){
 const random=rnd(868738+idx*177),choose=a=>a[Math.floor(random()*a.length)];
 const floors=2+Math.floor(random()*3),h=3.98+floors*3.22,col=choose(bricks),paint=choose(shopColors),s=choose([0x827367,0x938271,0x605855]);
 const store=custom||(idx>=0&&idx<shops.length?shops[idx]:null);
 const rear=ang!==0;
 g.at(x,0,z,ang,()=>{
  g.box(0,h/2-.16,-3.22,w-.035,h+.32,6.45,col,-1,.45);
  g.box(0,.254,.123,w,.61,.41,tint(s,.64));
  // Shopfront flanked by fluted piers.
  for(const [b,r,d,c] of [[3.06,.16,.53,paint],[3.484,.794,.323,paint],[3.947,.127,.59,paint],[4.066,.089,.7,s],[h-.51,.14,.39,s],[h-.26,.248,.48,s],[h-.034,.19,.765,s]]){
   g.box(0,b,.101,w,r,d,c);
  }
  g.box(0,.458,.27,w-.48,.74,.36,paint);
  const handed=idx%2?1:-1;
  door(g,handed*(w/2-1.42),0,paint,full);
  const paneWidth=w-3.08,lx=-handed*.961;
  g.box(lx,1.86,.124,paneWidth+.12,2.2,.397,dark);
  const paneCount=Math.max(2,Math.round(paneWidth/.89));
  for(let j=0;j<paneCount;j++){
   const cx=lx-paneWidth/2+paneWidth/paneCount*(j+.5),pw=paneWidth/paneCount-.071;
   const glow=random()<.62;
   g.box(cx,1.857,.325,pw,2.032,.073,glow?0xd49351:0x39464b,glow?1.32+random()*.95:.18);
   g.box(cx,1.857,.373,.036,2.032,.036,iron);
   for(let dy of [1.617,2.42])g.box(cx,dy,.374,pw,.05,.038,paint);
   if(full&&glow)for(let k=0;k<4;k++){
    const a=0.16+random()*.468;
    g.box(cx+pw*(random()-.5),.841+a*.5,.373,.074+random()*.157,a,.026,choose([0x624533,0x654730,0x322c25,0x323937]));
   }
  }
  g.box(lx,.813,.369,paneWidth+.25,.13,.354,tint(paint,1.3));
  for(const d of [-1,1]){
   const u=d*(w*.5-.224);
   g.box(u,1.817,.242,.375,3.54,.48,paint);
   for(const [cy,r,b] of [[.27,.49,.517],[.55,.109,.53],[2.931,.102,.492],[3.122,.245,.529],[3.781,.102,.524]])g.box(u,cy,.31,b,r,.545,paint);
   if(full)for(let k of [-1,0,1])g.box(u+.089*k,1.77,.49,.036,2.26,.028,tint(paint,1.59));
  }
  if(full&&store){
   sign(group,store[0],x,3.513,z+(rear?-.444:.444),Math.min(w-1.03,5.82),.785,ang,store[1],'#172428');
  }
  if(idx===4||idx===8||idx===-4||idx===2){
   const count=Math.floor(w/.44);
   for(let j=0;j<count;j++){
    const u=w*((j+.5)/count-.5),c=j%2===0?0xb19773:idx===4?0x6d2939:0x243d3c;
    g.rotate(u,2.873,1.093,.261,0,0,()=>g.box(0,0,0,w/count+.01,.057,1.895,c));
    g.box(u,2.571,1.99,w/count,.206,.055,c);
    if(full)g.ball(u,2.479,1.99,w/count*.5,c,0,8,.112,.031);
   }
   for(let a of [-1,1])g.rod([a*w*.46,1.88,.339],[a*w*.46,2.665,1.969],.032,iron,.7);
  }
  const num=Math.max(2,Math.round(w/2.65));
  for(let k=0;k<floors;k++){
   let yy=5.745+3.22*k;
   for(let i=0;i<num;i++)sash(g,((i+.5)/num-.5)*w,yy,1.19,1.937,random,full,k===floors-1);
   if(k===0||k===floors-1)g.box(0,yy-1.17,.102,w,.108,.34,s);
  }
  if(full){
   // Bright stone quoins and the old rain pipes.
   for(let j=0;j<Math.floor((h-4)/.43)-1;j++){
    const u=w*.5-.16;
    g.box(u,4.354+j*.43,.062,j%2?.319:.51,.389,.166,tint(s,j%3===0?.85:1));
   }
   const ux=-w*.5+.317;
   g.post(ux,0,.251,.075,h-.16,iron,.72,8);
   for(let i=.68;i<h;i+=2.1)g.post(ux,i,.251,.094,.069,brass,.8,8);
   for(let i=0;i<Math.floor(w/.349);i++)g.box(-w/2+.24+.349*i,h-.407,.305,.143,.331,.315,s);
   if(idx%3!==0){
    // Wrought-iron Juliet balcony.
    const lev=4.541;
    g.box(0,lev,.567,w*.78,.17,1.37,s);
    for(let i=0;i<Math.floor(w*3.7);i++)g.post(-w*.372+i*.202,lev,1.165,.019,.997,iron,.83,5,.018,false);
    for(let d of [-1,1])g.box(w*.38*d,lev+.98,.614,.062,.074,1.12,iron,.9);
    for(let j of [.28,.914,1.02])g.box(0,lev+j,1.16,w*.78,.06,.062,iron,.81);
   }
  }
  const roofH=2.65+random()*1.61;
  g.box(0,h+.25,-3.27,w+.15,.67,7,slate);
  g.rotate(0,h+roofH*.5,-1.34,Math.atan(roofH/3.48),0,0,()=>g.box(0,0,0,w+.18,.219,Math.hypot(3.48,roofH),slate));
  g.rotate(0,h+roofH*.5,-4.76,-Math.atan(roofH/3.48),0,0,()=>g.box(0,0,0,w+.16,.252,Math.hypot(3.48,roofH),slate));
  g.box(0,h+roofH,-3.075,w,.258,.261,iron);
  if(idx%2===0){
   g.box(0,h+.913,-.812,1.565,1.904,1.888,col,-1);
   for(let dir of [-1,1])g.rotate(dir*.444,h+1.964,-.813,0,0,-dir*.523,()=>g.box(0,0,0,1.107,.143,2.169,slate));
   sash(g,0,h+.91,.838,1.16,random,false);
  }
  const dx=w*.4*handed,top=h+roofH+.653;
  g.box(dx,h+1.383,-2.523,.97,roofH+1.166,1.066,col,-1);
  g.box(dx,top,-2.523,1.192,.344,1.246,stone);
  for(let i=0;i<3;i++){
   const hh=.54+random()*.71,p=dx+(i-1)*.321;
   g.post(p,top,-2.52,.128,hh,0x7d4835,0,7,.139);
   g.post(p,top+hh,-2.52,.164,.135,iron,0,7);
  }
 });
}
export function bellTower(g,x,y,z,ang,scale=1){
 g.at(x,y,z,ang,()=>{
  const col=0x564842,trim=0x897761,roof=0x253138;
  g.box(0,10,0,6.6,20,6.6,col,-1);
  for(let j=0;j<4;j++)g.at(0,0,0,j*PI*.5,()=>{
   for(let b of [-1,1]){
    g.box(b*2.99,10,3.24,.754,20,.78,trim);
    g.post(b*3.06,19.65,3.27,.55,2.11,trim,.16,6,.426);
    g.post(b*3.06,21.74,3.27,.58,2.77,roof,.42,6,.014);
   }
   clock(g,0,16.79,3.36,2.239,true,true);
   for(let n=-2;n<=2;n++){
    g.box(n*.922,10.36,3.326,.596,4.956,.221,iron);
    g.box(n*.922,10.36,3.456,.121,4.956,.109,trim);
   }
  });
  for(let h of [6.9,7.36,13.43,13.8,19.567,20])g.box(0,h,0,7.71,.318,7.71,trim);
  g.turn(0,20,0,[[0,5.455],[2.592,3.52],[2.704,3.68],[4.11,3.32],[4.55,3.54],[11.3,.14]],roof,.42,4,PI/4);
  g.turn(0,22.72,0,[[0,3.5],[1.24,3.29]],0xe39442,1.94,4,PI/4);
  g.post(0,31,0,.096,2.594,brass,.83,7,.004);g.ball(0,31.27,0,.284,gild,.97);
 });
}
export function horizon(root,material,seed=421){
 const r=rnd(seed),g=new Carve();
 for(let side of [-1,1]){
  for(let j=0;j<22;j++){
   const u=-22+r()*138,h=8+r()*15;
   g.box(u,h/2,20+side*(28+18*r()),5+10*r(),h,7+r()*8,0x383939);
  }
  for(let j=0;j<23;j++){
   const x=side>0?105+r()*29:-34-r()*35,z=-30+j*4.5,h=7+r()*16;
   g.box(x,h/2,z,15,h,6+6*r(),0x52463f);
   g.post(x,h,z,r()*.836+.3,3+r()*8,0x463c39);
   if(j%6===1)g.post(x+1,h,z+1,3.73,6+r()*16,0x242830,.22,6,.012);
  }
 }
 g.make(material,root,false);
}
