import {Vector3} from 'three';
import {PI,TAU,tint,Carve,rnd} from './carve.js';
import {SHOPS,ROOMS} from './relief.js';
import {iron,brass,gild,granite,dark,sign,clock} from './iron.js';
const stone=0x7f7f80,slate=0x2b333f;
const asleep=0x0b1016;
const shopColors=[0x243d38,0x472a28,0x1d3b40,0x4a3426,0x2b3346,0x3d4230,0x274343,0x33291f,0x44282b];
const bricks=[0x8b6558,0x746970,0x99735f,0x6c6e7a,0x87665b,0x666e7c,0x827366];
const shops=[
 ['MERRITT & CO.','FINE TEAS   ·   IMPORTERS'],
 ['THE BELL','WINE & SPIRITS'],
 ['KETTLEGATE POST','PAPERS   ·   STATIONERY'],
 ['MAYHEW','TAILOR   &   HATTER'],
 ['ASHGROVE','FRESH CUT FLOWERS'],
 ['WICK & SON','GAS   ·   PARAFFIN   ·   OILS'],
 ['V E Y',''],
 ['BLACKTHORN','BOOKS'],
 ['MARINER’S REST','LODGINGS'],
 ['VALE','CHEMIST   ·   DRUGGIST'],
 ['ASHES & SONS','FUNERAL DIRECTORS'],
 ['H. MOSS','WATCHES   ·   REPAIRS'],
 ['HOLLOWAY','SILVER   ·   GOLD']
];
const lights=[0xffffff,0xd9b48c,0xffd9a8,0xc79a78];
function sash(g,x,y,w,h,rand,full,arch=false){
 const lit=rand()<.23,room=SHOPS+Math.floor(rand()*ROOMS);
 g.box(x,y,.056,w+.195,h+.18,.255,iron);
 g.pane(x,y,.2,w,h,room,lit?tint(lights[Math.floor(rand()*4)],.62+rand()*.6):tint(asleep,.6+rand()));
 g.box(x,y-h*.51-.066,.16,w+.39,.174,.465,stone);
 g.box(x,y+h*.51+.087,.14,w+.32,.172,.34,stone);
 if(!full)return;
 for(let d of [-1,1]){
  g.box(x+d*w*.528,y,.154,.092,h+.05,.179,0x3f3d3b);
  g.box(x,y+d*h*.251,.226,w,.035,.05,iron);
 }
 g.box(x,y,.224,w,.074,.065,0x2e3032);
 g.box(x,y,.223,.041,h,.06,iron);
 if(arch){
  const r=w*.55;
  for(let i=0;i<9;i++){
   const a=(i+.5)*PI/9;
   g.rotate(x+r*Math.cos(a),y+h*.49+r*.52*Math.sin(a),.12,0,0,Math.atan2(.52*Math.cos(a),-Math.sin(a)),
    ()=>g.box(0,0,0,.21,i===4?.276:.166,i===4?.34:.27,i%3?stone:0x65676c));
  }
 }
}
function door(g,x,y,paint,full,lit,room){
 // Worn steps in front, inside the wall's own collision.
 for(let k=0;k<2;k++)g.box(x,.05+k*.1,.7-k*.17,2.05-k*.2,.1,.72-k*.12,k?0x6f7178:0x5d6068);
 g.box(x,y+1.44,.15,1.54,2.88,.34,0x141b1d);
 g.box(x,y+1.31,.337,1.29,2.62,.079,paint);
 g.pane(x,y+1.83,.39,1.02,1.17,room,lit?tint(0xffd9a8,.85):tint(asleep,1.2));
 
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
 const awake=full?[1,3,4,6,8,10,23,25,28].includes(idx)||random()<.25:random()<.4,inside=custom?5:FLOOR[idx]??Math.floor(random()*5);
 const store=custom||(idx>=0&&idx<shops.length?shops[idx]:null);
 const rear=ang!==0;
 g.at(x,0,z,ang,()=>{
  g.box(0,h/2-.16,-3.22,w-.035,h+.32,6.45,col,-1,.6);
  g.box(0,.254,.123,w,.61,.41,tint(s,.64));
  // Shopfront flanked by fluted piers.
  for(const [b,r,d,c] of [[3.06,.16,.53,paint],[3.484,.794,.323,paint],[3.947,.127,.59,paint],[4.066,.089,.7,s],[h-.51,.14,.39,s],[h-.26,.248,.48,s],[h-.034,.19,.765,s]]){
   g.box(0,b,.101,w,r,d,c);
  }
  g.box(0,.458,.27,w-.48,.74,.36,paint);
  const handed=idx%2?1:-1;
  door(g,handed*(w/2-1.42),.17,paint,full,awake||custom,SHOPS+(idx*7&15));
  const paneWidth=w-3.08,lx=-handed*.961;
  // One window onto one shop floor. Every third shop has a bay.
  const paneCount=Math.max(2,Math.round(paneWidth/.89)),bay=full&&(idx+30)%3===1,out=bay?.44:0;
  const light=awake||custom?tint(lights[(idx+30)%4],1.05):tint(asleep,1.4);
  g.box(lx,1.86,.124+out*.5,paneWidth+.12,2.2,.397+out,dark);
  g.pane(lx,1.857,.327+out,paneWidth-.04,2.032,inside,light);
  for(let j=0;j<=paneCount;j++)g.box(lx-paneWidth/2+paneWidth/paneCount*j,1.857,.356+out,j%paneCount?.062:.13,2.06,.07,paint);
  for(let j=0;full&&j<paneCount;j++)g.box(lx-paneWidth/2+paneWidth/paneCount*(j+.5),1.857,.345+out,.03,2.032,.036,iron);
  for(let dy of [1.36,1.9,2.42])g.box(lx,dy,.347+out,paneWidth,.042,.038,paint);
  if(bay){
   g.box(lx,.42,.3+out*.5,paneWidth+.16,.84,.36+out,paint);
   for(let j=0;j<paneCount;j++)g.box(lx-paneWidth/2+paneWidth/paneCount*(j+.5),.43,.49+out,paneWidth/paneCount-.2,.5,.03,tint(paint,1.35));
   g.box(lx,2.99,.34+out*.5,paneWidth+.34,.13,.5+out,tint(paint,1.2));
   g.rotate(lx,3.1,.3+out*.5,.2,0,0,()=>g.box(0,0,0,paneWidth+.3,.06,.52+out,slate));
   for(const d of [-1,1])g.at(lx+d*(paneWidth*.5+.066),1.857,.31+out*.5,d*PI/2,()=>{g.box(0,0,-.02,out,2.05,.04,iron);g.pane(0,0,.004,out-.1,1.98,SHOPS+4,light)});
  }
  g.box(lx,.813,.369+out,paneWidth+.25,.13,.354,tint(paint,1.3));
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
    const u=w*((j+.5)/count-.5),c=j%2===0?0x8f8775:idx===4?0x5f2632:0x243d3c;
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
  if(full){
   if(GREEN[idx])ivy(g,GREEN[idx]*(w*.5-.75),h*.72,2.3,idx);
   if(idx%4===1)pipes(g,w*.5-.62,h);
   if(EMBLEMS[idx]||custom)hang(g,-handed*(w*.5-.42),custom?'pawn':EMBLEMS[idx]);
  }
  const roofH=2.2+random()*1.61;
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
   // Where smoke can rise.
   if(i===1)(group.userData.pots??=[]).push(new Vector3(p,top+hh+.15,-2.52).applyMatrix4(g.m));
  }
 });
}
// Shop emblems on iron brackets, ivy and pipework, as in the original street.
// Which painted shop floor belongs to which name.
const FLOOR=[0,1,2,3,0,1,5,2,1,1,3,4];
const EMBLEMS={1:'bell',3:'hat',5:'cog',7:'book',9:'flask',11:'watch'},GREEN={0:-1,2:-1,4:1,7:-1,10:1,23:-1,25:1};
function hang(g,x,kind){
 const y=4.62,z=1.25;
 g.rod([x,y,.1],[x,y,1.75],.028,iron,.7,6);g.box(x,y-.1,.12,.09,.62,.06,iron,.7);
 g.line([[x,y-.36,.14],[x,y-.27,.5],[x,y-.05,.84]],.018,iron,.7,5);
 g.ball(x,y,1.77,.045,brass,.9,6);
 for(const d of [-.17,.17])g.rod([x,y,z+d],[x,y-.2,z+d],.009,iron,.6,4);
 const c=y-.56,at=fn=>g.at(x,c,z,PI/2,fn);
 if(kind==='pawn'){for(const [u,v] of [[-.21,.13],[.21,.13],[0,-.2]])g.ball(x,c+v,z+u,.165,gild,.9,12);g.rod([x,c+.33,z-.22],[x,c+.33,z+.22],.018,brass,.9,5);return}
 g.sway((a,b)=>[Math.max(0,y-.2-b)*.12,x*2.1],()=>at(()=>{
  if(kind==='cog'){
   g.ring(0,0,0,.27,.045,brass,.85,18);g.ring(0,0,0,.1,.035,brass,.85,10);
   for(let i=0;i<10;i++){const a=i*TAU/10,s=Math.sin(a),k=Math.cos(a);g.rod([.27*s,.27*k,0],[.38*s,.38*k,0],.042,brass,.85,4);if(i%2)g.rod([.1*s,.1*k,0],[.26*s,.26*k,0],.022,brass,.8,4)}
  }else if(kind==='watch'){g.ring(0,0,0,.31,.045,gild,.9,20);g.rotate(0,0,-.03,PI/2,0,0,()=>g.post(0,0,0,.3,.06,0xb9ad92,.2,20));g.ring(0,.39,0,.06,.017,gild,.9,8);g.rod([0,0,.05],[.1,.16,.05],.014,dark,0,4);g.rod([0,0,.05],[-.06,.2,.05],.01,dark,0,4);
  }else if(kind==='bell')g.turn(0,-.32,0,[[0,.33],[.05,.33],[.12,.24],[.42,.17],[.52,.09],[.56,0]],brass,.9,14);
  else if(kind==='hat'){g.post(0,-.24,0,.37,.035,0x16181d,.3,16);g.post(0,-.21,0,.2,.45,0x16181d,.3,14,.225);g.post(0,-.18,0,.206,.07,0x6d2530,.2,14)}
  else if(kind==='flask')g.turn(0,-.34,0,[[0,0],[0,.25],[.06,.28],[.3,.09],[.52,.075],[.56,.11],[.6,.11],[.6,0]],0x3f7a62,.9,12);
  else{for(const d of [-1,1])g.rotate(d*.16,0,0,0,0,d*.1,()=>{g.box(0,0,0,.33,.5,.05,0x5d2a22,-2);g.box(-d*.01,0,.03,.29,.44,.03,0xb9a884)})}
 }));
}
function ivy(g,x,h,w,seed){
 const r=rnd(7731+seed*53),greens=[0x35573f,0x416a45,0x2b4a42,0x50693f,0x5c5236];
 for(let j=0;j<4;j++){let p=[x+(r()-.5)*.3,0,.56];for(let k=1;k<6;k++){const q=[x+(r()-.5)*w*.62*(.3+k*.14),h*k/6,h*k/6<4?.56:.16];g.rod(p,q,.022-.003*k,0x2b231c,0,4);p=q}}
 // Thick at the foot, then in clumps, thinning out towards the top.
 for(let i=0;i<760;i++){
  const t=Math.pow(r(),1.35),y=.12+t*h,clump=Math.sin(y*1.9+seed)*.5+.5,wide=w*(.13+.27*clump)*(1.15-t*.75);
  const u=x+Math.sin(y*.9+seed*2)*w*.17+(r()-.5+(r()-.5)*.6)*wide,s=.1+r()*.08,deep=r(),c=tint(greens[Math.floor(r()*5)],.55+deep*1.05);
  // Two halves folded along the rib, hanging from the stalk.
  g.sway(()=>[.012+.02*deep,u*3.+y],()=>g.rotate(u,y,(y<4?.56:.12)+deep*.17,-.3-r()*.55,(r()-.5)*1.5,PI+(r()-.5)*1.5,()=>{
   g.rect([0,-s*.7,.02],[s*.95,-s*.35,-.015],[s*.42,s*.25,-.01],[0,s*1.15,.02],c,.05);
   g.rect([0,-s*.7,.02],[0,s*1.15,.02],[-s*.42,s*.25,-.01],[-s*.95,-s*.35,-.015],c,.05);
  }));
 }
}
function pipes(g,x,h){
 const c=0x5a4a3e,top=Math.min(h-1,9.5);
 g.post(x,0,.36,.1,top,c,.5,8);g.rod([x,top,.36],[x-1.15,top,.36],.1,c,.5,8);g.rod([x-1.15,top,.36],[x-1.15,top,-.1],.1,c,.5,8);
 g.ball(x,top,.36,.135,c,.5,8);g.ball(x-1.15,top,.36,.135,c,.5,8);
 for(const y of [.25,3.9,6.6])if(y<top)g.post(x,y,.36,.14,.11,iron,.6,8);
 g.ring(x,1.45,.56,.17,.022,0x7a3527,.5,14);for(let i=0;i<4;i++)g.rod([x,1.45,.56],[x+.17*Math.cos(i*PI/2),1.45+.17*Math.sin(i*PI/2),.56],.014,0x7a3527,.5,4);
 g.rod([x,1.45,.36],[x,1.45,.58],.03,brass,.8,6);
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
 // Gabled houses in two depths, chimney pots, a few late lights.
 function house(x,z,w,h,d,ang,c){
  g.at(x,0,z,ang,()=>{
   const p=w*(.34+r()*.3),a=[-w/2,h,d/2],b=[w/2,h,d/2],t=[0,h+p,d/2],A=[-w/2,h,-d/2],B=[w/2,h,-d/2],S=[0,h+p,-d/2];
   g.box(0,h/2,0,w,h,d,c);g.rect(a,b,t,t,c);
   g.rect(b,B,S,t,slate);g.rect(A,a,t,S,slate);
   const u=(r()<.5?-1:1)*w*.27,top=h+p*.9;
   g.box(u,top,0,w*.16,p*1.1,w*.16,c);for(const k of [-1,1])g.post(u+k*w*.04,top+p*.55,0,w*.028,.5+r()*.6,0x4a3631,0,5);
   for(let k=0;k<12;k++)if(r()<.3)g.box((k%4-1.5)*w*.22,h*(.95-Math.floor(k/4)*.17),d/2+.02,.5,.95,.04,0x8a4f1e,1.15+r()*.3);
  });
 }
 for(let side of [-1,1])for(let j=0;j<20;j++)house(-20+j*7+r()*4,20+side*(29+13*r()),6+5*r(),10+r()*9,7+r()*5,side>0?PI:0,0x343a42);
 for(const [far,n] of [[0,9],[1,8]])for(const side of [1,-1])for(let j=0;j<n;j++){
  house(side>0?103+far*17+r()*4:-34-far*15-r()*4,-22+j*10.5+r()*3,8+r()*4,(far?11:6)+r()*(far?8:6),8,side>0?-PI/2:PI/2,far?0x3f4854:0x333b45);
 }
 for(const [x,z,h] of [[118,3,24],[121,7,28],[126,41,25],[-46,30,25],[-49,2,29]]){g.post(x,0,z,1.35,h,0x3d3a40,0,9,.9);g.post(x,h-.6,z,1.12,.7,0x2b2d33,0,9)}
 // The dome above the roofs of the old town.
 for(const [x,z] of [[124,18],[-56,14]]){
  g.box(x,8,z,15,16,15,0x434b56);g.post(x,16,z,6.4,5,0x4d5661,0,18);
  for(let i=0;i<12;i++)g.post(x+6.3*Math.sin(i*TAU/12),16,z+6.3*Math.cos(i*TAU/12),.4,5,0x5a626b,0,5);
  g.turn(x,21,z,[[0,0],[0,6.9],[.5,6.7],[2.6,6],[4.6,4.4],[6,2.3],[6.5,1.2],[8.6,1.1],[9,1.5],[10.4,.15],[13,.05]],0x3a4a52,0,18);
 }
 g.make(material,root,false);
}
