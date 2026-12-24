// The dream cellar under St. Brigid: three flat vaults without a pier, and in the
// north the loom on which Miss Wren weaves what the children dream. The middle
// of the floor stays empty, two fights take place there.
import * as T from 'three';
import {PI,TAU,rnd,color,tint} from './carve.js';
import {Stone,flames,verdigris} from './crypt-craft.js';
import {iron,brass,crate,barrel} from './iron.js';
import {quietLife,sack} from './life.js';
import {beam,wet,rope,slack} from './docks-craft.js';
import {chest} from './warehouse-craft.js';
import {basket} from './docks-craft.js';
import {Threads,web,loom,heald,batten,shuttle,mill,gear,blaze,cracks,herbs,yarn,bobbin,thrown,stool,shelf,dream,plum,linen,lilac,mint,W,F,B,FELL,ROLL} from './loom-craft.js';
import {inStages} from './stages.js';
const {sin,cos,sqrt,abs,max,min}=Math;
const X0=3,X1=21,Z0=3,Z1=17,MID=10,LOW=2.4,RISE=2.8,LX=12,LZ=4.7,AX=18,AY=1.98,AZ=4.35;
// Damp and greenish near the floor, sooty above, with old stains.
const low=color(0x5c7a7c),mid_=color(0x7d7492),high=color(0x544c70),wash=color(0),stains=(u,v,p)=>{const y=p[1],n=.5+.5*sin(p[0]*1.7+sin(y*2.1+p[0])*1.3)*sin(y*1.3+p[0]*.6);return wash.copy(mid_).lerp(low,max(0,1-y/1.5)*(.5+.5*n)).lerp(high,min(1,max(0,(y-2)/2.6))).multiplyScalar(.78+.34*n)};
const stone=0x74708f,deep=0x5b5478,pale=0x958fae,brick=0x8d6660;
// Height of the vault over any place.
const bay=x=>x<9?6:x<15?12:18,arc=t=>LOW+RISE*sqrt(max(0,1-t*t)),roof=(x,z)=>max(arc((x-bay(x))/3),arc((z-MID)/7));
export const buildDreamCellar=inStages(function*(material){
 const root=new T.Group(),blocks=[],lamps=[],life=[],r=rnd(717),block=(...a)=>blocks.push(a);
 const shell=new Stone(3),north=new Stone(5),west=new Stone(7),east=new Stone(9),south=new Stone(11),wax=new Stone(13),frame=new Stone(15),signs=new Stone(17),jars=new Stone(19);
 const side=(k,fn)=>{const [x,z,a]=[[LX,Z0,0],[X1,MID,-PI/2],[LX,Z1,PI],[X0,MID,PI/2]][k],own=[north,east,south,west][k],all=[shell,own,wax,jars];let i=0;const go=()=>i<all.length?all[i++].at(x,0,z,a,go):fn(own);go()};
 yield;
 // --- Vaults and ribs ---
 for(const x of [6,12,18]){
  shell.vault(x,MID,3,7,LOW,RISE,deep,18);
  for(const s of [-1,1])south.rib(Array.from({length:27},(_,i)=>{const t=-cos(i/26*PI);return [x+3*t*s,arc(t)-.01,MID+7*t]}),.2,.15,tint(pale,.95));
 }
 for(const x of [9,15])south.rib(Array.from({length:27},(_,i)=>{const t=-cos(i/26*PI);return [x,arc(t)-.01,MID+7*t]}),.42,.26,brick);
 yield;
 // --- The four sides. Local x runs along the wall, z into the room ---
 const shaft=(g,x,s=1)=>{g.at(x,0,.05,0,()=>g.turn(0,0,0,[[0,.4],[.14,.4],[.2,.31],[.27,.33],[.33,.22],[1.9,.2],[2.0,.27],[2.1,.28],[2.3,.4],[2.42,.42],[2.44,0]].map(([a,b])=>[a,b*s]),pale,.08,12,0,true))};
 const niche=(g,x,w,y,d,o={})=>{g.arch(x,y,.03,w,w,.3,.2,o.n||11,o.c||brick,{key:.06});g.jambs(x,w,y,o.base||0,pale,.24,.06);shell.recess(x,w,y,d,deep,{base:o.base||0,seed:x,dark:o.dark??.34})};
 const chips=(g,x0,x1,free)=>{for(let i=0;i<(x1-x0)*2.2;i++){const x=x0+g.r()*(x1-x0),y=.4+g.r()*3.2;if(free(x,y))g.chip(x,y,0,.3+g.r()*.3,.16+g.r()*.13,.02+g.r()*.03,tint(stone,.7+g.r()*.5))}};
 const lampAt=(g,x,y,z,wx,wz,e=2.6)=>{g.rod([x,y,z],[x,y+.05,z+.5],.024,iron,.6,6);g.rod([x,y-.3,z],[x,y+.03,z+.38],.016,iron,.6,5);g.lantern(x,y+.03,z+.46,.92);lamps.push([wx,y-.3,wz,e])};
 side(0,g=>{
  const N=[[-6.3,.95,1.55],[0,2.35,1.75],[6,1.55,2.25]];
  N.forEach(([x,w,y],i)=>{shell.wall(-9+i*6,-3+i*6,()=>5.3,stains,{hole:{x,w,y},seed:i*3+1});niche(g,x,w,y,i===1?1.5:.8,{n:[11,21,15][i],dark:[.4,.62,.4][i]})});
  for(const x of [-3,3])shaft(g,x);for(const x of [-8.98,8.98])shaft(g,x,.8);
  chips(g,-8.8,8.8,(x,y)=>N.every(([a,w,h])=>abs(x-a)>w+.5||y>h+w+.5)&&abs(abs(x)-3)>.5);
  
  for(const s of [-1,1])lampAt(g,s*3,2.62,.2,LX+s*3,Z0+.75);
 });
 [north,jars].reduceRight((next,b)=>()=>b.at(LX-6.3,0,Z0-.62,0,next),()=>{shelf(north,jars,1.75,[.6,1.12,1.64],.36,3)})();
 side(0,g=>{
 });
 for(const k of [1,3])side(k,g=>{
  const N=[-4.3,0,4.3].map(x=>[x,1,1.45]);N.forEach(([x,w,y],i)=>{shell.wall([-7,-2.2,2.2][i],[-2.2,2.2,7][i],()=>5.3,stains,{hole:{x,w,y},seed:k*5+i});niche(g,x,w,y,.7,{dark:.3})});
  for(const x of [-6.98,6.98])shaft(g,x,.8);chips(g,-6.6,6.6,(x,y)=>N.every(([a,w,h])=>abs(x-a)>w+.5||y>h+w+.5));
  g.block(0,2.86,.04,13.4,.14,.16,tint(pale,.85));
  for(const s of [-1,1])lampAt(g,s*2.15,2.35,.06,k===1?X1-.52:X0+.52,k===1?MID+s*2.15:MID-s*2.15);
 });
 side(2,g=>{
  const dx=LX-5.6,N=[[dx,.8,1.75],[0,1.3,1.5],[-6,1.3,1.5]];N.sort((a,b)=>a[0]-b[0]).forEach(([x,w,y],i)=>{shell.wall(-9+i*6,-3+i*6,()=>5.3,stains,{hole:{x,w,y},seed:i*4+2});const door=x===dx;niche(g,x,w,y,door?3.2:.7,{dark:door?.12:.3,c:door?pale:brick,n:door?13:15});
   if(door)for(let i=0;i<9;i++)g.block(x,.1+i*.2,-.35-i*.3,w*2-.04,.2+.02*i,.34,tint(pale,.8-.05*i),.05,.01)});
  for(const x of [-3,3])shaft(g,x);for(const x of [-8.98,8.98])shaft(g,x,.8);chips(g,-8.8,8.8,(x,y)=>N.every(([a,w,h])=>abs(x-a)>w+.5||y>h+w+.5)&&abs(abs(x)-3)>.5);
  g.rod([dx-.95,1.1,.02],[dx-.95,1.1,.1],.02,iron,.6,5);
  for(const s of [-1,1])lampAt(g,s*3,3.2,.2,LX-s*3,Z1-.75,2.4);
 });
 yield;
 // --- The loom ---
 frame.at(LX,0,LZ,0,()=>signs.at(LX,0,LZ,0,()=>loom(frame,signs)));block(LX-3.05,Z0,LX+3.05,5.9,3.9,'webstuhl8');
 // Cloth: tight from the reed to the roll, round it, then in folds to the floor. The pattern of light lies just above.
 const half=1.68,cloth=(u,v,out=0)=>{const x=(u-.5)*2*half,[fy,fz]=FELL,[ry,rz,q]=ROLL,L1=.95,L2=.45,L3=.62,s=v*(L1+L2+L3);
  if(s<L1){const t=s/L1;return [LX+x,fy+(ry+q-fy)*t-.03*sin(t*PI)+out,LZ+fz+(rz+.02-fz)*t,x,s]}
  if(s<L1+L2){const a=(s-L1)/L2*PI*.5;return [LX+x,ry+(q+out)*cos(a),LZ+rz+(q+out)*sin(a),x,s]}
  const t=(s-L1-L2)/L3,f=t*(.045*sin(x*9)+.02*sin(x*23+1)+.012*sin(x*41));return [LX+x*(1+.02*t),ry-(ry-.03)*t,LZ+rz+q+out+f-.05*t*t,x,s]};
 frame.sheet(44,20,(u,v)=>cloth(u,1-v).slice(0,3),tint(linen,.36),.05,{ao:(u,v)=>.55+.25*v});
 const T_=new Threads([LX,1.1,LZ+.4],8.6);T_.cloth(44,20,(u,v)=>{const c=cloth(u,v,.008),[x,s]=[c[3],c[4]],t=max(0,(s-1.4)/.62);return [...c,(s<.95?.92-.3*s/.95:.78+.2*sin((s-.95)*4))*(1-.3*t)*(1+min(1,t*2)*(.26*cos(x*9)+.14*cos(x*23+1)))]},.8);
 for(let i=0;i<150;i++){const u=i/149-.5,odd=i%2,x=u*3.3,hue=.5+.5*sin(i*.37)*sin(i*.11+1)+(T_.r()-.5)*.3;
  T_.line([[LX+x*.72,3.42,LZ+B+.1],[LX+x*.78,3.02,LZ+B+.31],[LX+x*.9,2.45,LZ-.1],[LX+x*.97,1.95,LZ+.1],[LX+x,FELL[0],LZ+FELL[1]]],{kind:.25,hue:min(1,max(0,hue)),w:.0056,power:1.35})}
 // What comes down through the crown of the vault.
 for(let i=0;i<130;i++){const u=T_.r()-.5,v=T_.r()-.5,x=u*2.5,z=LZ-.15+v*1.1,c=T_.r();T_.line([[LX+x*1.35,roof(LX+x*1.35,z)+.02,z],[LX+x*1.05,4.2,z*.7+(LZ+B)*.3],[LX+x*.95,3.42,LZ+B+.1]],{hue:c<.5?.05:.95,w:.0052,power:.8+.6*T_.r()})}
 yield;
 // --- Threads under the whole vault ---
 const top=(x,z)=>[x,roof(x,z)-.03,z],spot=()=>top(3.5+T_.r()*17,3.6+T_.r()*13);
 for(let i=0;i<120;i++){const a=spot(),d=Math.hypot(a[0]-LX,a[2]-LZ);if(d<2)continue;const q=(T_.r()-.5)*1.7,e=[LX+q+.55*(q>0?1:-1),4.12+.1*T_.r(),LZ-.1];T_.hang(a,e,min(.12+.09*d*T_.r(),max(.05,(a[1]-4)*.8)),13,{hue:T_.r()<.5?.08+.2*T_.r():.8+.2*T_.r(),power:.5+.35*T_.r()})}
 for(let i=0;i<64;i++){const a=spot(),b=spot(),l=Math.hypot(a[0]-b[0],a[2]-b[2]);if(l<1.5||l>7)continue;const free=min(a[1],b[1])-3.55;T_.hang(a,b,min(.25+l*.2*T_.r(),max(.1,free*.95)),12,{hue:T_.r()<.55?.05+.15*T_.r():.85+.15*T_.r(),power:.55+.3*T_.r()})}
 for(let i=0;i<150;i++){const a=spot(),inside=a[0]>4.4&&a[0]<19.6&&a[2]>7&&a[2]<15.8,l=min(a[1]-(inside?3.5:1.9),.35+T_.r()*T_.r()*2.6);if(l<.15)continue;T_.line([a,[a[0]+.01,a[1]-l*.5,a[2]],[a[0],a[1]-l,a[2]+.01]],{hue:T_.r()<.6?.05:.95,power:.6+.4*T_.r()})}
 yield;
 // --- The web of the second half, spun between floor, walls and vault ---
 const mid=[LX,4.74,LZ+.3],ends=[];
 for(let i=0;i<36;i++){const a=(i+.35*(T_.r()-.5))/36*TAU,dx=sin(a),dy=cos(a);let p=mid;
  // Straight outwards until it meets the vault, the floor or a wall: above it leans into the room, below it goes behind the loom.
  for(let l=.3;l<10;l+=.08){const q=[mid[0]+dx*l,mid[1]+dy*l,max(Z0+.25,mid[2]+l*(dy>0?.16+1.5*dy:.16+.55*dy))];if(q[1]<.04||q[0]<X0+.1||q[0]>X1-.1||q[2]>9.5||l>.9&&q[1]>roof(q[0],q[2]))break;p=q}
  ends.push(p)}
 web(T_,mid,ends);
 // Light on stone: under the loom, on the wall behind it, and later the fire.
 const flat=(x0,z0,x1,z1,h,p,s,y=.016)=>T_.stain([[x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0]],h,p,s);
 flat(LX-4.6,3.6,LX+4.6,9.6,.7,.16,0);flat(LX-6.5,3.4,LX+6.5,12.4,.95,.2,1,.017);flat(LX-5,3.4,LX+5,10.6,0,.5,2,.018);
 T_.halo([LX,3.0,LZ-.9],2.6,.75,.24,0);T_.halo(mid,.9,1,2.2,1);T_.halo(mid,3.2,.95,.6,1);T_.halo([LX,2,LZ+.6],3.4,0,.3,2);
 const light=T_.make(root);
 yield;
 // --- Sacks where the boy sleeps, a stool, wool ---
 north.at(0,0,0,0,()=>{for(const [x,z,y,s,l] of [[7.55,4.15,0,1,.1],[8.3,4.1,0,1.05,-.1],[7.6,4.75,0,.95,0],[8.35,4.85,0,1,.15]])north.rotate(x,.13,z,PI/2,x*2,0,()=>sack(north,0,0,-.35,0x77694f,.92*s,l))});
 north.sheet(16,12,(u,v)=>{const x=7.28+1.36*u,z=3.92+1.42*v,e=min(1,8*min(u,1-u))*min(1,8*min(v,1-v));return [x,.05+.2*e**.5+.02*sin(x*7)*sin(z*6)*e,z]},0x6d5f4c,.05,{flip:true,ao:(u,v)=>.6+.4*min(1,6*min(u,1-u,v,1-v))+.08*sin(u*31)*sin(v*23)});
 north.sheet(12,8,(u,v)=>{const x=7.4+.5*u,z=4.1+1.0*v;return [x,.265+.035*sin(u*PI)+.012*sin(v*19+u*5),z]},0x7f5f86,.05,{flip:true,ao:(u,v)=>.7+.3*sin(v*19+u*5)});
 block(7.2,3.8,8.75,5.4,.5,'saecke');
 stool(west,8.35,6.15,.5);block(8.15,5.95,8.55,6.35,.5);
 basket(west,7.55,0,5.95,.27,.3);for(const [x,z,q,c] of [[7.45,5.9,.12,0x8d6fc4],[7.66,6.02,.11,0x3f9d92],[7.55,5.82,.1,0xb9a98a],[7.58,6.08,.1,0x6a4a86]])yarn(west,x,.24,z,q,c);yarn(west,8.1,0,6.62,.09,0x3f9d92);block(7.25,5.65,7.85,6.25,.4);
 yield;
 // --- The wheel, its race and the gears that bring its turning to the loom ---
 for(const [x0,z0,x1,z1] of [[16.2,3.35,19.8,3.55],[16.2,5.0,19.8,5.2],[16.2,3.55,16.4,5.0],[19.6,3.55,19.8,5.0]])north.box((x0+x1)/2,.17,(z0+z1)/2,x1-x0,.34,z1-z0,tint(stone,.8),.05);
 north.face([16.4,.24,5],[19.6,.24,5],[19.6,.24,3.55],[16.4,.24,3.55],0x16323a,.95,{to:[0,1,0]});
 for(const z of [3.62,5.62])for(const s of [-1,1]){beam(north,[AX+s*.95,0,z],[AX+s*.12,AY-.05,z],.2,.18,tint(plum,.95));beam(north,[AX-.75,.75,z],[AX+.75,.75,z],.14,.12,tint(plum,.8))}
 for(const z of [3.62,5.62]){north.box(AX,AY-.02,z,.42,.3,.24,tint(plum,1.1),-2);north.box(AX,AY+.15,z,.36,.05,.28,iron,.6)}
 for(const s of [-1,1])north.box(AX+.75+s*.27,3.86,3.5,.06,.3,1.5,tint(wet,1.1),-2);north.box(AX+.75,3.73,3.5,.6,.05,1.5,tint(wet,.9),-2);north.face([AX+.5,3.84,4.25],[AX+1,3.84,4.25],[AX+1,3.84,2.3],[AX+.5,3.84,2.3],0x2a6a70,1,{to:[0,1,0]});
 const GB=[17.19,1.686],GC=[16.39,1.686];
 for(const [x,h] of [[GB[0],GB[1]],[GC[0],GC[1]]]){beam(north,[x,0,5.05],[x,h+.2,5.05],.18,.16,tint(plum,.95));north.box(x,.06,5.05,.4,.12,.4,wet,-2);north.box(x,h,5.14,.24,.22,.05,brass,.75)}beam(north,[GC[0]-.2,.6,5.05],[GB[0]+.2,.6,5.05],.12,.12,wet);
 block(15.5,Z0,19.95,5.75,3.6);
 yield;
 // --- Along the walls ---
 crate(west,3.62,0,3.72,.92,.06);crate(west,4.6,0,3.62,.78,-.1);crate(west,3.66,.92,3.66,.66,.24);wax.cluster(4.6,.78,3.66,5,.16,{tall:.28});lamps.push([4.6,1.25,3.85,2]);barrel(west,3.5,0,4.72,.37);barrel(west,3.52,0,5.55,.33);block(X0,Z0,5.05,4.15,1.6);block(X0,4.15,3.95,5.95,1);
 for(let i=0;i<3;i++)dream(west,jars,5.35+i*.3,0,3.5+.12*(i%2),1.25,i);
 west.at(X0+.06,0,8.25,PI/2,()=>jars.at(X0+.06,0,8.25,PI/2,()=>{
  for(const s of [-1,0,1])for(const z of [.05,.5])west.box(s*1.3,1.15,z,.09,2.3,.09,tint(plum,.95),-2);shelf(west,jars,2.6,[.35,.92,1.5,2.05],.52,5);west.box(0,2.32,.28,2.8,.06,.62,tint(plum,1.2),-2);
 }));block(X0,6.85,X0+.72,9.65,2.4);
 west.at(X0+.62,0,11.7,PI/2,()=>{chest(west,0,0,0,1.5,.74,.72,0);thrown(west,1.54,.76,.74,.4,0x6d5a86,2)});wax.cluster(X0+.6,.755,11.3,7,.19,{tall:.36});lamps.push([X0+.75,1.3,11.35,2.4]);
 west.at(0,0,0,0,()=>{yarn(west,X0+.5,.755,11.9,.11,0x8d6fc4);yarn(west,X0+.72,.755,12.06,.09,0xb9a98a);yarn(west,X0+.48,.755,12.18,.09,0x3f9d92)});dream(west,jars,X0+.75,.755,11.72,1.3,1);block(X0,10.85,X0+1.05,12.55,.9);
 barrel(west,X0+.45,0,13.35,.38);barrel(west,X0+.4,0,14.2,.34);sack(west,X0+.95,14.05,0,0x6f6350,.8,.2);block(X0,12.95,X0+1.2,14.6,1);
 // East: pipes with a wheel as in the picture, casks, a creel full of bobbins, a second table.
 east.at(X1,0,MID,-PI/2,()=>jars.at(X1,0,MID,-PI/2,()=>wax.at(X1,0,MID,-PI/2,()=>{
  const V=0xa87a48;east.pipe([[-6.4,.0,.3],[-6.4,2.2,.3],[-5.7,2.2,.3],[-5.7,3.2,.3],[-2.4,3.2,.25],[-2.4,4.4,.2]],.075,{col:V});east.pipe([[-6.1,0,.25],[-6.1,1.4,.25],[-3.0,1.4,.25],[-3.0,3.0,.25],[2.6,3.0,.22],[2.6,4.3,.2]],.05,{col:verdigris});east.valve(-6.4,1.35,.42,.15);east.gauge(-4.5,1.6,.3,.12);
  barrel(east,-3.4,0,.5,.4);barrel(east,-2.5,0,.46,.36);barrel(east,-2.96,.86,.48,.34);crate(east,-1.45,0,.55,.86,.1);wax.cluster(-1.45,.86,.55,5,.17,{tall:.3});crate(east,-.55,0,.45,.62,-.12);
  // The creel.
  for(const x of [.75,1.65,2.55]){east.box(x,.95,.18,.07,1.9,.07,tint(plum,1.1),-2);east.box(x,.95,.58,.07,1.9,.07,tint(plum,1.1),-2)}for(const y of [.3,.72,1.14,1.56]){east.box(1.65,y,.38,1.95,.035,.44,tint(plum,1.2),-2);for(let i=0;i<11;i++)if(east.r()<.88)bobbin(east,jars,.86+i*.16,y+.02,.44,i*3+Math.round(y*7),1)}east.box(1.65,1.92,.38,2.0,.05,.5,tint(plum,1.3),-2);
  east.at(4.3,0,.62,0,()=>{chest(east,0,0,0,1.5,.76,.74,0);thrown(east,1.54,.78,.76,.44,0x4f6f74,5)});wax.cluster(4.7,.775,.6,6,.17,{tall:.34});for(let i=0;i<4;i++)dream(east,jars,3.8+i*.17,.775,.5+.14*(i%2),1.0+.25*(i%3),i);
  barrel(east,5.6,0,.5,.38);
 })));lamps.push([X1-.75,1.35,8.55,2.2],[X1-.75,1.3,14.7,2.3]);
 block(X1-.95,6.2,X1,7.9,1.6);block(X1-1.05,8.05,X1,9.8,.95);block(X1-.7,10.6,X1,12.7,1.95);block(X1-1.05,13.45,X1,15.15,.95);block(X1-.95,15.2,X1,16.1,1);
 // South: low things only, the eye often stands here.
 chest(south,10.6,0,16.55,1.5,.5,.55,.04);wax.cluster(10.2,.5,16.55,4,.13,{tall:.24});south.at(13.2,0,16.6,0,()=>chest(south,0,0,0,1.2,.42,.5,-.05));block(9.8,16.2,11.4,17,.6);block(12.55,16.3,13.85,17,.5);lamps.push([10.2,1,16.4,1.8]);
 barrel(south,16.6,0,16.5,.36);crate(south,17.5,0,16.5,.7,.12);sack(south,18.3,16.55,0,0x6f6350,.9,-.15);wax.cluster(17.5,.7,16.5,4,.14,{tall:.26});lamps.push([17.5,1.15,16.35,1.8]);block(16.2,16.1,18.7,17,.8);
 // Herbs on a cord along the walls, scraps of paper in the threads.
 for(const [g,a,b,n] of [[west,[X0+.3,2.75,6.2],[X0+.3,2.75,9.9],6],[west,[X0+.35,2.7,10.6],[X0+.35,2.7,13.6],5],[east,[X1-.35,2.72,9.4],[X1-.35,2.72,14.6],8],[west,[3.4,2.5,Z0+.35],[8.4,2.5,Z0+.35],6]]){slack(g,a,b,.1,{r:.012,c:rope,n:8});for(let i=0;i<n;i++){const t=(i+.6)/n,y=a[1]-.4*t*(1-t)-.12;herbs(g,a[0]+(b[0]-a[0])*t,y,a[2]+(b[2]-a[2])*t,.85+.3*g.r(),[0x5f7350,0x6d6a48,0x74608a,0x4f6b5c][i%4])}}
 for(let i=0;i<26;i++){const x=4.4+r()*15.2,z=4.2+r()*12,y=max(3.6,roof(x,z)-.35-r()*.9),a=r()*TAU,q=.1+.05*r(),h=q*1.3,c=tint(0xb9ad86,.7+.4*r());if(abs(x-LX)<3.4&&z<6.3)continue;
  south.sway((u,v)=>[max(.01,y+.2-v)*.12,x*3+z],()=>south.at(x,y,z,a,()=>{const e=.03;south.face([-q*.5,-h,e],[q*.5,-h*.94,0],[q*.46,0,e*.5],[-q*.5,.0,0],c,.05);south.face([q*.5,-h*.94,-.003],[-q*.5,-h,e-.003],[-q*.5,0,-.003],[q*.46,0,e*.5-.003],tint(c,.7),.05);for(let j=0;j<4;j++)south.face([-q*.34,-h*(.24+j*.17)-.006,e*.8],[q*(.3-.12*(j%2)),-h*(.24+j*.17)-.006,e*.45],[q*(.3-.12*(j%2)),-h*(.24+j*.17)+.006,e*.45],[-q*.34,-h*(.24+j*.17)+.006,e*.8],0x3a2f3c,0);south.rod([0,0,.01],[0,roof(x,z)-y,.01],.003,0x6a6288,.2,3)}))}
 yield;
 // --- Light, baked into what stands still ---
 lamps.push([LX-1.6,1.5,LZ+1.7,2.4,lilac],[LX+1.6,1.5,LZ+1.7,2.4,lilac],[LX,2.6,Z0-.3,2.6,lilac]);
 const near=[...lamps,[LX,3.9,LZ+.9,4,lilac],[6,3.4,7,4.6,lilac],[6,3.3,13,4,mint],[18,3.4,7,4.2,mint],[18,3.3,13,4.4,lilac],[12,3.3,9,5.5,lilac],[12,3.2,14,4,lilac],[LX-1.4,2.3,Z0-.5,2.6,lilac],[LX+1.4,2.3,Z0-.5,2.6,lilac],[AX-.2,1.2,Z0+.1,1.8,mint],[LX-2.6,2.2,7.4,1.8],[LX+2.6,2.2,7.4,1.8]],bake={gain:1.15,cold:1.05,floor:1.05};
 for(const g of [shell,north,west,east,south,frame])g.bathe(near,bake);const local=(x,y,z)=>near.map(([a,b,c,...o])=>[a-x,b-y,c-z,...o]);
 for(const [x,z] of [[17.4,4.6],[18.8,4.6],[6,6],[19.8,12],[4.4,10]])life.push([0,x,.05,z,1.5,.26,0x4c4a78]);life.push([1,AX+.75,3.7,4.3,.26],[1,AX+.55,3.7,4.35,.26],[2,8.5,2.4,4.2],[2,X1-.7,1.5,14.7]);
 yield;
 // --- Meshes ---
 const put=(g,shadow,name,plain=true,m=material,to=root)=>{const o=g.make(m,to,shadow);if(!o)return;o.name=name;if(!plain)o.layers.set(1);return o};
 const own=()=>{const m=new T.MeshPhongMaterial({vertexColors:true,shininess:material.shininess,specular:material.specular});m.onBeforeCompile=material.onBeforeCompile;m.customProgramCacheKey=material.customProgramCacheKey;Object.assign(m.userData,material.userData);return m};
 const wood=own(),lit=own(),hot=own();
 put(shell,false,'Walls and vaults');put(north,true,'Race, sacks and crates');put(west,false,'West side',false);put(east,false,'East side',false);put(south,false,'South side and ribs',false);put(wax,false,'Candles',false);put(frame,true,'The loom',true,wood);put(signs,false,'Moons and star',true,lit);put(jars,false,'Dreams in glass',false,lit);
 // Parts that move, each around its own axle.
 const part=(name,x,y,z,make,m=wood,shadow=true)=>{const g=new T.Group(),s=new Stone(name.length*7),l=new Stone(5);g.position.set(x,y,z);root.add(g);make(s,l);s.bathe(local(x,y,z),bake);put(s,shadow,name,true,m,g);put(l,false,name+', light',true,lit,g);return g};
 const h1=part('Front heald',LX,2.45,LZ-.02,s=>heald(s)),h2=part('Rear heald',LX,2.45,LZ-.2,s=>heald(s)),beat=part('Batten',LX,3.12,LZ+.42,s=>batten(s)),boat=part('Shuttle',LX,1.63,LZ+.52,(s,l)=>shuttle(s,l),wood,false);
 const big=part('Mill wheel',AX,AY,AZ,s=>{mill(s);s.rotate(0,0,0,PI/2,0,0,()=>s.post(0,-.75,0,.09,2.1,iron,.6,10));s.at(0,0,.95,0,()=>gear(s,.55,22))},material);
 const g2=part('Middle gear',GB[0],GB[1],AZ+.95,s=>{gear(s,.33,13,0x8a5f42);s.at(0,0,.16,0,()=>gear(s,.5,20))},material),g3=part('Crank gear',GC[0],GC[1],AZ+1.11,s=>{gear(s,.32,12,0x8a5f42);s.box(0,.11,.12,.1,.32,.05,iron,.6);s.rotate(0,.22,.1,PI/2,0,0,()=>s.post(0,0,0,.035,.14,brass,.8,8))},material);
 const RL=1.62,rod=part('Connecting rod',0,0,0,s=>{s.box(-RL/2,0,0,RL-.1,.07,.045,iron,.65);for(const x of [0,-RL])s.rotate(x,0,0,PI/2,0,0,()=>s.post(0,-.035,0,.075,.07,brass,.8,12))},material,false);
 // Fire and embers wait unseen until they are wanted.
 const ember=new Stone(31);ember.at(LX,0,LZ,0,()=>{for(const s of [-1,1])for(const [z,h] of [[F,3.6],[B,3.4]])cracks(ember,[s*W,.2,z],[s*W,h,z],.175,20);cracks(ember,[-W-.2,3.22,F],[W+.2,3.22,F],.17,30);cracks(ember,[-W,.42,F],[W,.42,F],.115,16);cracks(ember,[-W,3.3,B],[W,3.3,B],.13,16);cracks(ember,[-2.2,ROLL[0],ROLL[1]],[2.2,ROLL[0],ROLL[1]],ROLL[2],46);cracks(ember,[-W,1.1,B],[W,1.1,B],.12,12)});
 const glut=put(ember,false,'Embers',true,hot);glut.visible=false;
 const list=[];for(let i=0;i<7;i++)list.push([LX-2.1+i*.7,.55+.2*(i%2),LZ+1.02,1.05+.25*(i%3),.02+.05*abs(i-3)]);for(let i=0;i<6;i++)list.push([LX-2.3+i*.92,1.5,LZ+.1,1.15,.26+.05*abs(i-2.5)]);for(const s of [-1,1])list.push([LX+s*W,.9,LZ+F+.1,1,.3],[LX+s*W,2.2,LZ+F,.95,.42]);for(let i=0;i<7;i++)list.push([LX-2.4+i*.8,3.3,LZ+F-.05+(i%2)*-.8,1.1+.2*(i%2),.48+.03*abs(i-3)]);
 const fire=blaze(root,list,material.userData.noise),flicker=flames(root,wax.flames),alive=quietLife(root,life,material.userData.noise);
 yield;
 // --- Walls for feet and camera ---
 block(1,1,X1+2,Z0+.1,6);block(1,Z1-.1,4.75,20.4,6);block(6.45,Z1-.1,X1+2,20.4,6);block(4.75,17.7,6.45,20.4,6);block(1,1,X0+.08,20,6);block(X1-.08,1,X1+2,20,6);
 let bright=.6,work=0,black=0,loose=0,way=0;
 // The violet lamps before the loom are its own light. They follow the threads, and the fire takes them over.
 const mine=lamps.map((l,i)=>l[4]===lilac?i:-1).filter(i=>i>=0),set=()=>{light.glow.value=bright;lit.color.setScalar((.1+.9*bright)*(1-black)*(1-.7*loose))};set();
 const pose=()=>{
  const a=way,b=-a*22/13,c=-b*20/12,beatAt=a*4;
  big.rotation.z=-a;g2.rotation.z=-b+.12;g3.rotation.z=-c+.1;
  const px=GC[0]-.22*sin(g3.rotation.z),py=GC[1]+.22*cos(g3.rotation.z),ty=1.95,tx=px-sqrt(max(.1,RL*RL-(py-ty)**2));rod.position.set(px,py,AZ+1.27);rod.rotation.z=Math.atan2(py-ty,px-tx);
  const s=sin(beatAt);h1.position.y=2.45+.085*s;h2.position.y=2.45-.085*s;light.shed.value=s;
  beat.rotation.x=-.05-.17*max(0,cos(beatAt*2))**2;boat.position.x=LX+1.75*max(-1,min(1,1.5*cos(beatAt)));
 };pose();
 return {root,room:true,blocks,lamps,span:[X0,Z0,X1,Z1],grounds:[['stone',[[2,1,22,21]]]],
  mood:{fog:0x231d3c,low:0x3f3a6a,east:0x3a4f6e,density:.021,air:[.8,.13,.1,.35],sun:0xa79cf0,sunlight:1.7,hemi:[0x9a90d0,0x5a4c58,2.0],env:.4,lamps:2.2,up:0,lamp:1.2,exposure:1.32,from:[9,26,17]},
  // How bright the threads are; how fast the loom works; how many threads are cut; how far the fire has come; how large the web is.
  glow(k){bright=k;set()},weave(k){work=k},cut(k){loose=light.cut.value=k;set()},net(k){light.net.value=k},
  burn(k){black=k;light.burn.value=fire.burn.value=k;const c=min(1,k*1.25);wood.color.setRGB(1-.93*c,1-.945*c,1-.95*c);glut.visible=k>.02;set()},
  update(dt,t){
   for(const i of this.flares?mine:[]){const f=this.flares[i],hot=min(1,black*3);f.glowball.visible=false;f.col=hot>.5?0xff8a3a:lilac;f.lum=hot>.5?5*sin(min(1,black*1.04)*2.75)*(.9+.1*sin(t*9.3+i)):4.2*bright*(1-.7*loose)*(.85+.15*sin(t*1.15))}
   material.userData.clock.value=t;light.time.value=fire.time.value=t;light.flow.value+=dt*(.5+3*work);flicker(t);alive(t);
   if(work>0){way=(way+dt*.42*work)%(TAU*12*13);pose()}
   if(glut.visible)hot.color.setScalar(min(1,black*1.6)*(.72+.2*sin(t*2.3)+.08*sin(t*11)));
  }};
});
