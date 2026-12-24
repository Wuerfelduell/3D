import * as T from 'three';
import {PI,TAU,rnd,tint} from './carve.js';
import {Stone,COURSE} from './crypt-craft.js';
import {frontage} from './terrace.js';
import {lamp,wallLamp,iron,brass,sign,hangSigns,crate,barrel} from './iron.js';
import {quietLife,sack,coil,bucket,broom,churn,handLantern,rat} from './life.js';
import {cat} from './cat.js';
import {vapour} from './ebba-craft.js';
import {front,gate,beam,boards,hookAt,chain,ivy,slack,timber,wet,rust,slate,ashlar} from './docks-craft.js';
import {chest,chair} from './warehouse-craft.js';
import {cabinetFront} from './fair-craft.js';
import {lumen,tower,oldGate,cab,stove,posters,trestle} from './north-craft.js';
import {inStages} from './stages.js';
const {sin,cos,sqrt,abs,max,min,floor,hypot}=Math;
// The square inside the north gate, at night in light rain: theatre and clock
// tower in the north, the old gate in the east, houses behind a low wall in the
// south. north-craft.js holds the buildings.
const FRONT=5.85,GX=53.6,GZ=13,HOLE=[40.45,19.05,41.55,20.15];
export const buildNordtor=inStages(function*(material){
 const root=new T.Group(),blocks=[],lamps=[],life=[],smoke=[],blots=[],r=rnd(333);
 const walls=new Stone(3),stage=new Stone(5),spire=new Stone(7),west=new Stone(9),mid=new Stone(11),east=new Stone(13),south=new Stone(15),things=new Stone(17),small=new Stone(19),far=new Stone(21),fair=new Stone(23);
 const block=(...a)=>blocks.push(a);
 yield;
 // --- North: shop, theatre, a narrow house, clock tower, slaughterhouse ---
 frontage(west,root,-4.6,FRONT-.55,0,8,3,false);frontage(west,root,3.5,FRONT-.55,0,8,6,true,['BIRDSALL & SON','MASKS   ·   WIGS   ·   GREASEPAINT']);
 walls.at(15,0,FRONT,0,()=>stage.at(15,0,FRONT,0,()=>lumen(walls,stage,lamps,(x,y,z,e)=>[15+x,y,FRONT+z,e])));
 walls.at(25.75,0,FRONT,0,()=>mid.at(25.75,0,FRONT,0,()=>front(walls,mid,7.4,9.6,2.8,{seed:12,brick:0x746468,rows:[5.0,7.4],cols:[-2.2,0,2.2],lit:.5,low:[-2.2],door:{x:1.6,w:.95,y:1.5},leaf:0x37504c,depth:10,eye:false})));
 walls.at(34,0,FRONT,0,()=>spire.at(34,0,FRONT,0,()=>tower(walls,spire)));
 walls.at(40.2,0,FRONT-1,0,()=>mid.at(40.2,0,FRONT-1,0,()=>front(walls,mid,3.6,6.4,1.8,{plain:true,rows:[3.6],cols:[0],lit:1,brick:0x5d5560,depth:8})));
 walls.at(45.5,0,FRONT,0,()=>east.at(45.5,0,FRONT,0,()=>{front(walls,east,7.2,4.7,2.4,{seed:15,brick:0x76605a,rows:[],cols:[],door:{x:0,w:1.5,y:1.35},leaf:0x4a3a34,low:[-2.6,2.6],lit:0,depth:9});
  // Lean-to with a rail of hooks, as in the old picture.
  const g=east;for(const x of [-3.2,0,3.2]){if(x)g.rod([x,0,2.3],[x,2.75,2.3],.07,timber,-2,6);beam(g,[x,3.5,0],[x,2.8,2.45],.13,.15)}for(let i=0;i<26;i++)g.rotate(-3.45+i*.276,3.62,0,.28,0,0,()=>g.box(0,(i%2)*.02,1.3,.29,.04,2.65,tint(0x4c4a48,.7+g.r()*.6),-2));g.rod([-3.2,2.62,2.1],[3.2,2.62,2.1],.035,iron,.6,7);for(let i=0;i<8;i++){const x=-2.8+i*.8;if(abs(x)<.3)continue;chain(g,x,2.6,2.38,2.1,.05);hookAt(g,x,2.42,2.1,.62)}}));
 walls.at(52.4,0,FRONT,0,()=>east.at(52.4,0,FRONT,0,()=>front(walls,east,6.6,7.6,2.4,{plain:true,rows:[1.2,4.4],cols:[-1.8,1.4],lit:.6,brick:0x5d5560})));
 block(-12,0,70,FRONT+.12,12);for(const x of [8.6,10.7,12.85,17.15,19.3,21.4])block(x-.36,FRONT,x+.36,FRONT+.72,4);for(const s of [-1,1])block(34+s*4.25-.5,FRONT,34+s*4.25+.5,FRONT+.78,8);for(const x of [42.3,48.7])block(x-.12,8.0,x+.12,8.3,3);
 sign(root,'B. OKES  ·  SLAUGHTERER',45.5,4.05,FRONT+.3,4.6,.6,0,'','#2a2422');sign(root,'STAGE DOOR',7.55,2.6,FRONT+.4,.9,.3,0,'','#33201c');
 for(const [t,s,x,y] of [['NOTICE','The north gate|closes at ten|by order',38.3,1.7],['TONIGHT','Madame Varenne|sings the|Nightingale',22.4,1.65],['LOST','Her voice.|A reward from|the management',28.9,1.65]])sign(root,t,x,y,FRONT+.26,.5,.7,0,s,'paper');
 yield;
 // --- East: the old gate and the town wall ---
 walls.at(GX,0,GZ,-PI/2,()=>east.at(GX,0,GZ,-PI/2,()=>{oldGate(walls,east);
  for(const [a,b] of [[-8,-5.0],[5.0,15]]){walls.sheet(Math.round((b-a)*1.2),4,(u,v)=>[a+(b-a)*u,5.6*v,-.7],0x746e64,-1,{uv:(u,v,p)=>[p[0]*.62,p[1]*.62],ao:(u,v)=>.6+.4*min(1,v*2)});for(let x=a+.4;x<b;x+=1.1)walls.box(x,5.95,-.85,.6,.75,.4,0x7d776b,-1);walls.box((a+b)/2,5.6,-.9,b-a,.16,.7,0x8f897c,.05)}}));
 block(GX+.6,4,GX+4,GZ-2.05,9);block(GX+.6,GZ+2.05,GX+4,28,9);block(GX-.75,GZ-5.1,GX+4,GZ-2.05,9);block(GX-.75,GZ+2.05,GX+4,GZ+5.1,9);block(GX+1.45,GZ-2.2,GX+4,GZ+2.2,5);
 for(const s of [-1,1])wallLamp(east,lamps,GX-.72,3.1,GZ+s*2.75,-PI/2);
 // Outside: a road into the fog with a few lamps, trees like smoke.
 far.at(GX+6,0,GZ,-PI/2,()=>{for(const [x,z,h] of [[-1.3,-4,1],[1.5,-9,.95],[-1.6,-16,.9]]){far.rod([x,0,z],[x,3*h,z],.05,0x2a3442,.3,5);far.ball(x,3.1*h,z,.2,0xffb45c,2.2,7)}for(const s of [-1,1])for(let i=0;i<6;i++){const z=-2-i*4.4,x=s*(3+i*.7);far.box(x,.6,z,.12,1.2,.12,0x2b3340);far.box(x+s*.2,.9,z-2.2,.08,.1,4.4,0x2b3340);far.ball(x+s*3,3+i*.4,z-2,1.9,0x232e3e,.05,7,2.6)}});
 yield;
 // --- West: the lane you come from ---

 walls.at(1.3,0,12,PI/2,()=>west.at(1.3,0,12,PI/2,()=>{for(const [a,b] of [[-15.5,-2.6],[2.6,6.3]]){walls.sheet(8,3,(u,v)=>[a+(b-a)*u,3.4*v,0],0x6f646a,-1,{uv:(u,v,p)=>[p[0]*COURSE,p[1]*COURSE],ao:(u,v)=>.6+.4*min(1,v*2)});for(let x=a;x<b-.1;x+=.95)west.block(x+min(.47,(b-x)/2),3.5,0,min(.94,b-x),.22,.5,tint(ashlar,.8+west.r()*.35))}
  for(const s of [-1,1]){for(let i=0;i<6;i++)walls.box(s*2.75,.32+i*.62,-.05,.86-(i%2)*.08,.6,.86-(i%2)*.08,tint(ashlar,.8+west.r()*.3),.05);west.box(s*2.75,3.82,-.05,1.05,.2,1.05,ashlar,.06);west.ball(s*2.75,4.2,-.05,.3,ashlar,.1,10)}}));
 for(const z of [9.25,14.75])wallLamp(west,lamps,1.72,3.0,z,PI/2);block(0,4,1.75,9.7,4);block(0,14.3,1.75,28,4);block(-1.5,9,1.4,15,3);
 for(const [z,k] of [[4.6,3],[19.6,5]])walls.at(-9,0,z,PI/2,()=>west.at(-9,0,z,PI/2,()=>front(walls,west,13,8.5+k*.3,3,{plain:true,rows:[1.4,4.6],cols:[-4,-1,2,5],lit:.45,brick:0x5d5560,depth:5})));walls.at(-22,0,12,PI/2,()=>west.at(-22,0,12,PI/2,()=>front(walls,west,12,10,3,{plain:true,rows:[4.6],cols:[-3,0,3],lit:.5,brick:0x565262,depth:4})));
 yield;
 // --- South: low wall, then a row of houses with a few lights ---
 for(const [a,b] of [[.5,20.55],[27.45,53.5]])walls.box((a+b)/2,.46,26.1,b-a,.92,.5,0x6b6670,-1);for(let i=0;i<56;i++)if(abs(1.0+i*.95-24)>3.9)south.block(1.0+i*.95,.98,26.1,.93,.16,.66,tint(ashlar,.75+south.r()*.4));for(let i=0;i<10;i++)if(i!==4)walls.box(3.4+i*5.3,.62,26.1,.7,1.25,.7,0x7a7580,-1),south.box(3.4+i*5.3,1.3,26.1,.86,.14,.86,ashlar,.05);
 block(1,25.8,20.5,28,1.3);block(27.5,25.8,56,28,1.3);
 // The cabinet of mirrors stands in the gap of the wall.
 fair.at(24,0,24.95,PI,()=>cabinetFront(fair,lamps,(x,y,z,e)=>[24-x,y,24.95-z,e]));sign(root,'SPIEGELKABINETT  ·  HALL OF MIRRORS',24,3.72,24.87,5.7,.74,PI,'','#3a1418');
 block(20.55,24.85,27.45,28.2,5);
 [[-1,11,7.4,3.2,0x5f5560],[10,10,8.6,2.8,0x6a5a58],[20.5,10.6,7.8,3.4,0x57555f],[31,10,9.2,2.6,0x66585a],[41.5,10.6,7.6,3.2,0x5b5560],[52.5,11,8.8,3,0x665a58]].forEach(([x,w,h,p,c],i)=>walls.at(x,0,30.4+(i%2)*.7,PI,()=>south.at(x,0,30.4+(i%2)*.7,PI,()=>{front(walls,south,w,h,p,{plain:true,rows:[1.3,4.5],cols:[-3.4,-1.1,1.2,3.5],lit:.34,brick:c,depth:7,seed:20+i});for(const u of [-w*.3,w*.26]){south.box(u,h+p*.6,-3,.9,2.6,.9,tint(c,.9),-1);for(const q of [-.2,.2])south.post(u+q,h+p*.6+1.3,-3,.12,.6,0x6a4a3c,0,6)}})));
 // A second row and chimneys against the sky, all round.
 for(let i=0;i<13;i++){const x=-14+i*7+r()*3,w=5+r()*3,h=11+r()*5;for(const z of [45,-9]){if(z<0&&x>26&&x<42)continue;far.at(x,0,z,z>0?PI:0,()=>{far.box(0,h/2,0,w,h,5,0x2f3a52);far.face([-w/2-.2,h,2.6],[w/2+.2,h,2.6],[0,h+2.6,2.6],[0,h+2.6,2.6],0x263046,.1,{to:[0,0,1]});for(const s of [-1,1])far.face([s*(w/2+.2),h,2.6],[0,h+2.6,2.6],[0,h+2.6,-2.6],[s*(w/2+.2),h,-2.6],0x263046,.1,{to:[s,1,0]});far.box(w*.25,h+2,0,.9,2.6,.9,0x2f3a52);if(r()<.6)far.box((r()-.5)*w*.5,h*.75,2.55,.5,.9,.06,0xb8682a,1.4)})}}
 for(const [x,z,h] of [[60,-6,24],[64,-4,20],[70,34,26],[-16,38,24]]){far.post(x,0,z,1.2,h,0x2a3550,0,9,.85);smoke.push([0,x,h,z,2.3,11,.5,6])}
 yield;
 // --- On the cobbles ---
 things.at(22,0,13,.28,()=>small.at(22,0,13,.28,()=>cab(things,small)));block(20.6,12.0,23.6,14.0,2);block(18.9,12.9,20.6,14.3,.6);blots.push([22.2,13,1.9]);lamps.push([21.75,1.5,13.95,1.8]);
 things.at(26,0,17,.3,()=>stove(things));lamps.push([26,1.0,17,3.2]);block(25.6,16.6,27.1,17.5,1);blots.push([26,17,.8]);life.push([3,26,.92,17,.3,.35],[0,26.3,1.95,16.8,.8,1.5]);
 things.at(9.4,0,7.8,0,()=>posters(things));block(8.8,7.2,10.0,8.4,3);blots.push([9.4,7.8,.95]);
 const bench=(x,z,a)=>{small.at(x,0,z,a,()=>{for(const s of [-1,1]){small.line([[s*.75,0,.26],[s*.75,.46,.22],[s*.75,.46,-.2],[s*.75,1.0,-.3]],.035,iron,.7,6);small.rod([s*.75,.46,-.18],[s*.75,0,-.28],.035,iron,.7,6)}for(let i=0;i<4;i++)small.box(0,.49,.2-i*.13,1.8,.04,.11,0x62402c,-2);for(let i=0;i<3;i++)small.box(0,.66+i*.13,-.24-i*.03,1.8,.1,.035,0x62402c,-2)});block(x-1,z-.45,x+1,z+.45,1);blots.push([x,z,1.2,.5])};bench(16,21.6,PI);bench(30.4,11.2,0);
 for(const [x,z] of [[7,16.6],[18.6,16.8],[29.6,20.4],[36.6,13.4],[46.4,14.8],[12.6,22.8]]){lamp(things,lamps,x,z);block(x-.26,z-.26,x+.26,z+.26,3.9);blots.push([x,z,.97],[x,z,.536])}
 // Mott's hole in the road, with rail, trestles, pipes and a gas lamp.
 const [hx0,hz0,hx1,hz1]=HOLE,hx=(hx0+hx1)/2,hz=(hz0+hz1)/2;{const g=things;
  g.sheet(24,2,(u,v)=>{const a=u*TAU,q=.57/max(abs(sin(a)),abs(cos(a))),w=q+(.5-q)*v;return [hx+sin(a)*w,.012,hz+cos(a)*w]},0x4c525c,.1,{});g.sheet(20,3,(u,v)=>{const a=u*TAU;return [hx+.5*sin(a),-2.4*v+.012,hz+.5*cos(a)]},0x5a5550,-1,{flip:false,uv:(u,v)=>[u*3,v*2.4],ao:(u,v)=>.9-.6*v});g.sheet(20,3,(u,v)=>{const a=u*TAU;return [hx+.5*sin(a),-2.4*v+.012,hz+.5*cos(a)]},0x5a5550,-1,{flip:true,uv:(u,v)=>[u*3,v*2.4],ao:(u,v)=>.9-.6*v});g.post(hx,-2.4,hz,.5,.01,0x6a5a1c,1.2,12);
  for(let i=0;i<6;i++)g.rod([hx-.16,-.2-i*.3,hz-.44],[hx+.16,-.2-i*.3,hz-.44],.02,rust,.4,5);
  g.rotate(hx+1.0,.5,hz+.55,0,-.9,0,()=>g.rotate(0,0,0,PI/2-.32,0,0,()=>{g.post(0,-.03,0,.54,.06,0x2b3338,.55,22);for(let i=0;i<5;i++)g.box((i-2)*.18,.035,0,.05,.02,.7,0x3a444a,.6)}));
  for(const [a,b] of [[[-.95,-.95],[-.95,.95]],[[-.95,.95],[.6,.95]]]){for(const p of [a,b]){g.rod([hx+p[0],0,hz+p[1]],[hx+p[0],.95,hz+p[1]],.03,0x8a3228,.3,6);g.ball(hx+p[0],.98,hz+p[1],.05,brass,.7,6)}for(const y of [.5,.92])g.rod([hx+a[0],y,hz+a[1]],[hx+b[0],y,hz+b[1]],.02,0xa9a08c,.3,5)}
  g.at(39.0,0,18.4,1.2,()=>trestle(g,1.5));g.at(41.2,0,21.9,.1,()=>trestle(g,1.7));
  g.rod([39.6,0,21.0],[39.6,1.9,21.0],.04,iron,.6,6);g.rod([39.6,1.85,21.0],[40.0,1.92,20.8],.025,iron,.6,5);g.lantern(40.0,1.9,20.8,.95);lamps.push([40.0,1.6,20.8,3.6]);
  for(let i=0;i<5;i++)g.rotate(43.6+(i%3)*.24+(i>2?.12:0),.12+(i>2?.21:0),21.3,PI/2,0,.04*i,()=>{g.turn(0,-1.1,0,[[0,.09],[0,.12],[.08,.12],[.08,.1],[2.1,.1],[2.1,.12],[2.2,.12],[2.2,.09]],[0x8a6450,0x5a4a40][i%2],.6,9)});
  chest(g,43.5,0,19.6,.7,.34,.42,.4);g.box(43.5,.36,19.6,.4,.05,.1,iron,.7);g.ring(42.2,.02,20.6,.0001,.05,iron,.5,4);bucket(g,42.0,21.0);coil(g,40.0,22.0);
  // Mott's folding stool.
  g.box(42.75,.42,18.75,.4,.03,.36,0x6f5a3e,.05);for(const s of [-1,1])for(const d of [-1,1])g.rod([42.75-d*.18,0,18.75+s*.15],[42.75+d*.18,.42,18.75+s*.15],.018,timber,0,5)}
 block(hx0-.45,hz0-.45,hx1+.1,hz1+.5,1);block(41.6,19.9,42.5,20.5,.9);block(38.7,17.6,39.3,19.2,1);block(40.3,21.6,42.1,22.2,1);block(39.45,20.85,39.75,21.15,1.9);block(43.3,20.1,44.6,22.5,.5);block(43.1,19.3,43.9,19.9,.4);life.push([0,hx,-.3,hz,.9,1.6,0x8a8440]);
 // Freight, straw and forgotten things along the walls.
 const pile=list=>{for(const [k,x,z,y=0,s] of list)k==='c'?crate(small,x,y,z,s||.86,((x*7|0)%5-2)*.04):k==='b'?barrel(small,x,y,z,s||.38):sack(small,x,z,y,s||0x7c6c55)};
 pile([['c',51.9,8.2,0,1],['c',51.8,9.2,0,.8],['c',51.9,8.3,1,.72],['b',50.8,6.7],['b',51.6,6.8],['s',50.6,7.5],['b',52.2,18.6],['b',52.3,19.5],['c',52.2,20.5,0,.9],['s',51.5,18.9],['c',39.6,6.5,0,.85],['c',40.5,6.4,0,.7],['b',41.3,6.45],['b',2.6,7.2],['c',2.7,8.2,0,.8],['c',3.0,17.2,0,1],['c',2.9,18.2,0,.8],['b',3.8,17.4],['s',3.7,18.2],['b',29.0,6.6],['c',24.0,6.55,0,.7]]);
 block(51,5.9,54,9.9,1.7);block(50.3,5.9,52,7.9,1);block(51.2,18.2,54,21.1,1);block(39.1,5,41.8,7.0,.9);block(2,6.7,3.2,8.7,.9);block(2,16.6,4.2,18.7,1);block(28.6,5.9,29.4,7,1);block(23.6,5.9,24.4,6.95,.7);
 small.at(49.6,0,24.6,.1,()=>{for(let i=0;i<4;i++)small.box(0,.12+i*.0,-.5+i*.33,2.4,.06,.3,wet,-2);for(let i=0;i<40;i++)small.rod([(small.r()-.5)*2.2,.18+small.r()*.4,(small.r()-.5)*1.1],[(small.r()-.5)*2.4,.2+small.r()*.45,(small.r()-.5)*1.2],.012,0xa58d55,0,3)});block(48.3,23.9,50.9,25.4,.6);
 for(const [x,z] of [[6.4,6.3],[31.0,7.0]])churn(small,x,z);broom(small,23.0,6.4,6.0);bucket(small,47.8,6.5);
 // Drains, cart tracks and a border of larger stones.
 for(const [x,z] of [[6,11.2],[17,10.6],[27,11.4],[36,10.8],[48,12.6]]){small.box(x,.009,z,.9,.018,.34,0x13181a);for(let j=0;j<10;j++)small.box(x+(j-4.5)*.088,.021,z,.036,.028,.32,iron,.7);life.push([0,x,.04,z,1,1])}
 for(let i=0;i<54;i++){const x=1.6+i*.96;if(abs(x-15)<2||abs(x-34)<2)continue;small.box(x,.02,6.9,.94,.06,.34,tint(0x5c616b,.75+small.r()*.4),.1)}
 yield;
 // --- Meshes ---
 for(const [g,shadow,name,plain] of [[walls,true,'Fronts',1],[stage,false,'Theatre',1],[spire,false,'Clock tower',1],[west,false,'West side',0],[mid,false,'House fronts',0],[east,false,'Gate and east side',1],[south,false,'South side',0],[things,true,'On the square',1],[fair,true,'Cabinet of mirrors',1],[small,false,'Small things',0],[far,false,'Beyond',0]]){const m=g.make(material,root,shadow);m.name=name;if(!plain)m.layers.set(1)}
 hangSigns(root);
 for(const [x,y,z] of [[12,3.2,8.5],[18.2,3.2,8.5],[43,2.6,8.3],[47.6,2.6,8.3],[53.6,3.9,12]])life.push([1,x,y,z,.02]);for(const [x,y,z,e] of lamps)if(y>2.5&&e>4)life.push([2,x,y,z]);
 const puss=cat(root,material,14,1.37,26.1,2.7,0x2c2a2c,{bib:0x4a4950,tabby:.15}),alive=quietLife(root,life,material.userData.noise),drift=vapour(root,smoke,material.userData.noise),scurry=rat(root,material,40,50,25.5);
 return {root,blocks,lamps,blots,span:[0,5,56,27],
  grounds:[['stone',[[-30,-2,hx0,40],[hx1,-2,84,40],[hx0,-2,hx1,hz0],[hx0,hz1,hx1,40]]]],
  fumes:(i,r)=>[r()*56,-.4+r()*.9,i%3?8+r()*16:24+r()*8],
  mood:{fog:0x23294a,low:0x2f3f66,east:0x5a4a6a,density:.0135,air:[.42,.13,.34,.5],sun:0x9db0f4,sunlight:1.7,hemi:[0x7c8cd6,0x33293a,1.15],env:.46,lamps:2.9,up:3.1,lamp:1.25,exposure:1.3,moon:[.86,.47,-.02],from:[14,24,24],ember:[.3,.16,.22]},
  update(dt,t){material.userData.clock.value=t;alive(t);drift(t);scurry(t);puss(dt,t,this.visitor)}};
});
