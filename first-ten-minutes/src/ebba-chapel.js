import {Carve,PI,TAU,rnd,tint,color} from './carve.js';
import {iron,brass} from './iron.js';
import {mix,smooth,blend,waves,dressed,crown,mould,bar,tracery,frame,ashlar,core,pier,chunk,heap,column,engrave,climb} from './ebba-craft.js';
// The burnt chapel. Inside x 24.5 to 39.5, z 4.3 to 19.2, open to the sky.
const BONE=0x4d565d,TRIM=0x6d777f,OAK=0x5e4532,CHAR=0x1d1814;
// The hole over the crypt stairs and the ledger stone that fills it.
export const HOLE=[31.08,7.68,32.92,9.92];
// A broken upper edge through [along, height] points, never quite straight.
const ragged=(pts,seed)=>{const n=waves(seed);return u=>{let i=1;while(i<pts.length-1&&pts[i][0]<u)i++;const [a,b]=pts[i-1],[c,d]=pts[i];return u<pts[0][0]-.01||u>pts[pts.length-1][0]+.01?-1:mix(b,d,Math.min(1,Math.max(0,(u-a)/(c-a))))+(n(u*1.7,3,2)-.5)*1.1}};
const WINDOW={w:.8,sill:1.75,spring:3.55},GREAT={u:0,w:2.55,sill:2.35,spring:5.3};
const WALLS=[
 // name, middle, turn, length, thickness, windows, broken edge
 {id:'north',x:32,z:3.85,turn:0,len:16.8,thick:.9,holes:[GREAT,{u:-5.75,w:.72,sill:2.2,spring:4,k:1.15},{u:6.05,w:.72,sill:2.2,spring:4,k:1.15}],
  top:ragged([[-8.4,4.9],[-7.2,6.1],[-6.2,6.5],[-5.2,5.9],[-4.5,5.3],[-3.9,6.6],[-3.4,9],[-2.5,10.3],[-1.3,11.2],[-.2,11.9],[.7,11.3],[1.7,11],[2.8,9.7],[3.5,9.9],[3.7,12.2],[4.6,12.6],[4.75,7.8],[5.6,6.8],[6.6,7.4],[7.6,6],[8.4,6.9]],31)},
 {id:'west',x:24.05,z:11.75,turn:PI/2,len:14.9,thick:.9,holes:[5.6,2.1,-1.2,-4.5].map(u=>({u,...WINDOW})),
  top:ragged([[-7.45,7],[-6.4,6.2],[-5.4,5.3],[-4.4,6],[-3.3,5.8],[-2.7,4.3],[-2,2.7],[-1.2,1.7],[-.5,2.4],[.3,4],[1,5.6],[2.1,6.1],[3.2,5.8],[3.8,6.9],[4.9,6],[5.7,6.3],[6.6,5.4],[7.45,5.3]],47)},
 {id:'east',x:39.95,z:11.75,turn:-PI/2,len:14.9,thick:.9,holes:[-5.6,-2.1,1.2,4.5].map(u=>({u,...WINDOW})),
  top:ragged([[-7.45,7.2],[-6.4,6],[-5.6,6.2],[-4.6,5.2],[-3.8,5],[-3,3],[-2.2,1.65],[-1.3,2.1],[-.5,4.6],[.4,6],[1.3,6.1],[2.3,5.6],[2.9,6.7],[3.8,5.6],[4.5,4.4],[5.4,3.5],[6.2,4.7],[7.45,5.4]],53)},
 {id:'south',x:32,z:19.65,turn:0,len:16.8,thick:.9,holes:[{u:0,w:2.2,sill:-1,spring:2.9},{u:-5.7,w:.56,sill:1.9,spring:3.1,k:1.1},{u:5.7,w:.56,sill:1.9,spring:3.1,k:1.1}],
  top:ragged([[-8.4,4.4],[-7.4,5.6],[-6.3,5.9],[-5,5.4],[-4.1,6.5],[-3.4,8.4],[-2.6,8.7],[-1.7,8],[-1,7.5],[-.45,6.7],[-.35,.5],[1.9,.5],[2.2,3.6],[2.9,4.9],[3.8,5.1],[4.6,3.9],[5.5,2.9],[6.6,3.3],[7.4,4.6],[8.4,5.2]],61)}
];
function walls(put,blocks){
 for(const w of WALLS){
  // Flames licked out of every opening and blackened the stone above it.
  const soot=(u,y)=>{let s=.42*smooth(w.top(u)-1.6,w.top(u)+.2,y);for(const a of w.holes){const c=crown(a);s=Math.max(s,.95*(1-smooth(a.w*.3,a.w*1.5,Math.abs(u-a.u)))*smooth(a.spring,c,y)*(1-smooth(c+.5,c+3.2,y)*.7))}return s};
  put(w.id,(g,bone)=>bone.at(w.x,0,w.z,w.turn,()=>g.at(w.x,0,w.z,w.turn,()=>{
   const front=w.id==='south';core(bone,w.len,w.thick,w.top,w.holes);
   ashlar(g,w.len,w.thick,w.top,w.holes,{seed:w.len*31+w.x*7+w.z|0,soot,both:w.id!=='north'});
   w.holes.forEach((a,i)=>{
    const big=a===GREAT,gate=front&&!i;
    // Half of the west-front arch still leans out over the entrance.
    frame(g,a,w.thick,gate?u=>u<.35?9:3.4:w.top,{seed:i*7+3,wide:big?.34:gate?.42:.27,sill:!gate,both:w.id!=='north',c:big?0x727d86:TRIM});
    if(gate)return;
    const fallen=w.top(a.u)<crown(a);
    const gone=big?[[-1.1,3.1,.62],[1.75,9.1,.5],[1.95,4.6,.42]]:fallen?[[a.u,crown(a),1.55],[a.u+.5,3,.8]]:[[a.u+(i%2?-.4:.45),2.5+i*.4,.45],...(i===1?[[a.u,4.6,.5]]:[])];
    tracery(bone,a,{lights:big?4:front||w.id==='north'?1:2,gone,size:big?.075:.052,depth:big?.13:.1,c:big?0x5c6872:0x566069});
   });
   // Drip course outside, string course inside, broken where the wall is.
   for(const [y,z,s] of [[1.42,.47,1],[1.42,-.47,-1]]){if(s<0&&w.id==='north')continue;let from=null;for(let i=0;i<=40;i++){const u=(i/40-.5)*w.len,on=i<40&&w.top(u)>y+.3&&w.top(u+w.len/40)>y+.3&&!w.holes.some(a=>a.sill<0&&Math.abs(u+w.len/80-a.u)<a.w+.6);if(on&&from===null)from=u;if(!on&&from!==null){mould(g,[[from,y],[u,y]],s>0?[[-.05,z-.04],[-.03,z+.05],[.05,z+.07],[.09,z-.04]]:[[.09,z+.04],[.05,z-.07],[-.03,z-.05],[-.05,z+.04]],TRIM);from=null}}}
   // Plinth.
   for(const s of [1,-1])for(const [a,b] of front?[[-8.4,-2.65],[2.65,8.4]]:[[-w.len/2,w.len/2]])g.rotate(0,0,0,0,s>0?0:PI,0,()=>{const [p,q]=s>0?[a,b]:[-b,-a];g.rect([p,0,.62],[q,0,.62],[q,.42,.62],[p,.42,.62],tint(TRIM,.78),0,1,1,.6);g.rect([p,.42,.62],[q,.42,.62],[q,.56,.44],[p,.56,.44],tint(TRIM,1.05))});
  })));
  // Collision follows the wall in short pieces, so the camera sees over broken bays.
  const n=Math.round(w.len/1.4),along=w.turn?[0,-Math.sign(w.turn)]:[1,0];
  for(let i=0;i<n;i++){
   const a=(i/n-.5)*w.len,b=((i+1)/n-.5)*w.len,m=(a+b)/2,h=Math.max(.9,Math.min(w.top(a+.2),w.top(m),w.top(b-.2)));
   let p=a,q=b;if(w.id==='south'){if(a>-2.5&&b<2.5)continue;if(a<-2.2&&b>-2.2)q=-2.2;if(a<2.2&&b>2.2)p=2.2;if(p>=-2.2&&q<=2.2)continue}
   const xs=[w.x+along[0]*p,w.x+along[0]*q].sort((a,b)=>a-b),zs=[w.z+along[1]*p,w.z+along[1]*q].sort((a,b)=>a-b);
   blocks.push(w.turn?[w.x-.6,zs[0],w.x+.6,zs[1],h]:[xs[0],w.z-.6,xs[1],w.z+.6,h]);
  }
 }
}
// Buttresses outside, wall shafts and the first metre of the vault inside.
function supports(put,blocks){
 for(const [side,x,turn] of [['west',23.6,-PI/2],['east',40.4,PI/2]])put(side,(g,bone)=>{
  for(const [z,h] of side==='west'?[[4.4,4.7],[8,5.6],[11.3,3.9],[14.6,3.4],[17.9,4.8]]:[[4.4,5.4],[8,3.7],[11.3,2.6],[14.6,5.5],[17.9,3.6]]){
   pier(g,x,z,turn,[[1.5,.95,1.15],[3.1,.8,.8],[h,.68,.46]].filter(([to],i)=>!i||h>1.6+i),{seed:z*17+x|0,bone});
   const s=side==='west'?-1:1;blocks.push([Math.min(x,x+s*1.2),z-.55,Math.max(x,x+s*1.2),z+.55,h]);
  }
  for(const [z,h] of side==='west'?[[8,4.4],[11.3,4],[14.6,3.1],[17.9,4.4]]:[[8,4.2],[11.3,2.4],[14.6,4.4],[17.9,3.2]]){
   const X=side==='west'?24.5:39.5,s=side==='west'?1:-1;
   g.turn(X,0,z,[[0,.34],[.2,.34],[.26,.27],[.4,.25],[.46,.2]],tint(TRIM,.9),0,10);g.turn(X,.46,z,[[0,.15,.15,.8],[h-.9,.15]],TRIM,0,10);
   for(const d of [-.17,.17])g.turn(X,.46,z+d,[[0,.075,.075,.8],[h-.9,.075]],tint(TRIM,.92),0,7);
   if(h<3.3)continue;
   g.turn(X,h-.44,z,[[0,.2],[.05,.24],[.1,.2],[.36,.33],[.42,.36],[.5,.36],[.5,0]],tint(TRIM,1.1),0,8,PI/8);
   // Rib springers curve inwards and break off.
   for(const [turn,len] of [[0,.62],[.62,.4],[-.62,.5]])g.at(X,h+.05,z,(s>0?0:PI)+turn*s,()=>{const p=Array.from({length:7},(_,i)=>{const t=len*i/6;return [3-3*Math.cos(t)+.08,3.1*Math.sin(t)]});mould(g,p,bar(.1,.13),tint(TRIM,.95),{closed:true,cap:true})});
   blocks.push([Math.min(X,X+s*.32),z-.3,Math.max(X,X+s*.32),z+.3,h]);
  }
 });
 put('south',(g,bone)=>{
  pier(g,28.75,20.1,0,[[2.1,1.15,.85],[5,.9,.6],[7.7,.68,.36]],{seed:41,bone});pier(g,35.25,20.1,0,[[2,1.15,.85],[4,.9,.6]],{seed:43,bone});
  pier(g,24.2,20.1,0,[[1.6,1.1,.9],[3.7,.85,.55]],{seed:44,bone});pier(g,39.8,20.1,0,[[1.6,1.1,.9],[4.2,.85,.55]],{seed:45,bone});
  for(const [x,w] of [[28.75,.65],[35.25,.65],[24.2,.6],[39.8,.6]])blocks.push([x-w,20,x+w,21,4]);
  // A saint without a head keeps its niche beside the entrance.
  g.at(26.95,0,20.13,0,()=>{
   g.box(0,1.5,.16,.8,.16,.42,TRIM);g.turn(0,1.58,.16,[[0,.2,.16],[.08,.19,.15],[.5,.15,.12],[.95,.19,.13],[1.12,.16,.11],[1.2,.05,.05],[1.24,0]],0x7a848b,0,10,0,true);
   for(const d of [-1,1])g.line([[d*.17,2.62,.16],[d*.2,2.36,.24],[d*.05,2.3,.33]],.042,0x737d84,0,6);
   for(const [y,q] of [[2.95,.42],[3.1,.3]])g.box(0,y,.14,q*2,.13,.4,tint(TRIM,1.05));for(const d of [-1,1])g.post(d*.38,1.58,.24,.04,1.3,TRIM,0,6);
  });
 });
}
// The two rows of columns with what is left of their arches.
function arcade(put,blocks){
 const col=(g,b,x,z,h,seed,whole)=>{column(g,x,z,h,seed,{whole});b.post(x,0,z,.26,h-(whole?0:.3),BONE,0,7);b.box(x,.08,z,.94,.14,.94,BONE);if(whole)b.post(x,h+.1,z,.32,.38,BONE,0,8,.52);blocks.push([x-.46,z-.46,x+.46,z+.46,h])};
 put('inside',(g,b)=>{
  for(const c of [[27.6,8,4.2,3,true],[27.6,11.3,4.2,5,true],[27.6,17.9,1.35,9],[36.4,8,1.7,11],[36.4,11.3,.95,13],[36.4,14.6,4.2,15,true],[36.4,17.9,2.9,17]])col(g,b,...c);
  // One arch still joins its columns and carries a piece of the upper wall.
  const a={u:0,w:1.3,sill:4.7,spring:4.95},top=ragged([[-2.5,6],[-2,7.2],[-1.2,8.1],[-.2,7.9],[.7,7.6],[1.6,6.7],[2.1,5.4]],71);
  b.at(27.6,0,9.65,PI/2,()=>core(b,4,.5,top,[a],BONE,4.72));
  g.at(27.6,0,9.65,PI/2,()=>{ashlar(g,4,.56,top,[a],{seed:77,foot:4.72,row:.33,wide:.6,soot:(u,y)=>.5*smooth(5,7.5,y)});frame(g,a,.56,u=>9,{seed:9,wide:.3,sill:false})});
  // Springers of the lost ones.
  for(const [x,z,t,q] of [[36.4,14.6,PI/2,.5],[36.4,14.6,-PI/2,.72],[27.6,11.3,-PI/2,.4],[36.4,14.6,PI,.42]])g.at(x,4.72,z,t,()=>{const p=Array.from({length:6},(_,i)=>{const r=q*i/5;return [.12+2.5*(1-Math.cos(r)),2.6*Math.sin(r)]});mould(g,p,[[.2,0],[.13,.17],[-.07,.23],[-.19,.12],[-.19,-.12],[-.07,-.23],[.13,-.17]],tint(TRIM,.9),{closed:true,cap:true})});
  // Drums that rolled where they fell.
  for(const [x,z,t,s] of [[37.5,12.5,.4,1],[38.15,13.3,1.3,.94]]){b.box(x,.29,z,.36,.36,.36,BONE);g.at(x,.3,z,t,()=>g.rotate(0,0,-.32,PI/2,0,0,()=>{g.turn(0,0,0,[[0,0],[0,.29*s,.29*s,.5],[.03,.31*s],[.61,.31*s],[.64,.29*s],[.64,0]],tint(TRIM,.86),0,12);for(let i=0;i<4;i++){const a=i*PI/2+.4;g.post(.31*s*Math.sin(a),.02,.31*s*Math.cos(a),.08,.6,tint(TRIM,.8),0,6)}}));blocks.push([x-.45,z-.45,x+.45,z+.45,.62])}
 });
}
// With a second mesh 'b' its light also stands in the wet floor.
export function candle(g,life,x,y,z,h,r=.024,lit=true,b=null){
 if(b){b.post(x,y,z,r*.8,h,0xb9ad92,.1,3);b.turn(x,y+h+.004,z,[[0,.004],[.018,.01],[.05,.001]],0xffc46a,3.4,3)}
 g.turn(x,y,z,[[0,r*1.7],[.012,r*1.5],[.02,r],[h*.86,r*.96,r*.96,1.1],[h,r*.8,r*.8,1.35],[h*.97,0]],0xb9ad92,.1,7);
 g.rod([x+r*.8,y+h*.9,z],[x+r*1.05,y+h*.45,z+.004],r*.28,0xc7bb9f,0,4);
 if(!lit)return;g.turn(x,y+h,z,[[0,.004],[.018,.011],[.034,.0085],[.06,.001]],0xffc46a,3.4,6);life.push([3,x,y+h+.022,z,.17]);
}
// Blind arches with small shafts carry the altar slab.
function altar(put,blocks,lamps,life){
 put('inside',(g,b)=>{
  const c=0x77818a;b.box(32,.55,5.98,3.5,.9,1.1,BONE);b.box(32,1,5.98,4,.07,1.5,c);b.box(32,.07,5.94,4.4,.13,2.3,BONE);b.box(32,1.5,5.5,.07,.9,.06,CHAR);
  for(const [x0,x1,z0,z1,y0,y1] of [[29.72,34.28,4.7,7.18,0,.15],[29.98,34.02,4.7,6.96,.15,.29]]){g.box((x0+x1)/2,(y0+y1)/2,(z0+z1)/2,x1-x0,y1-y0,z1-z0,tint(c,.86));g.box((x0+x1)/2,y1-.02,(z0+z1)/2+.02,x1-x0+.05,.045,z1-z0+.03,tint(c,1.02))}
  g.box(32,.62,5.98,3.6,.66,1.2,tint(c,.42));g.box(32,.34,5.98,3.84,.11,1.44,c);
  g.box(32,.93,5.98,3.86,.08,1.4,tint(c,.9));g.box(32,1.0,5.98,4.1,.1,1.6,tint(c,1.14));mould(g,[[29.95,1],[34.05,1]],[[-.05,6.7],[-.05,6.8],[.03,6.82],[.05,6.77],[.05,6.7]],tint(c,1.2));
  const niche=(n,w)=>{for(let i=0;i<n;i++){const u=(i-(n-1)/2)*w,a={u,w:w*.36,sill:.42,spring:.62};
   for(const s of [-1,1])g.post(u+s*w*.44,.4,.045,.03,.24,tint(c,1.1),0,6);
   const o=[[a.u-a.w,.42],[a.u-a.w,.62]],R=2*a.w;for(let j=1;j<=5;j++){const t=PI/3*j/5;o.push([u+a.w-R*Math.cos(t),.62+R*.62*Math.sin(t)])}const q=o.concat(o.slice(0,-1).reverse().map(([x,y])=>[2*u-x,y]));
   mould(g,q,[[.07,.0],[.055,.06],[.015,.06],[0,0]],tint(c,1.12));
   // Spandrels between the little arches.
   for(let j=2;j<q.length;j++){const [x0,y0]=q[j-1],[x1,y1]=q[j];if(j>q.length-2)continue;g.rect([x0,y0,.012],[x1,y1,.012],[x1,.9,.012],[x0,.9,.012],tint(c,.95))}
   g.ball(u,.6,.02,.055,tint(c,1.05),0,6,.055,.03);
  }};
  g.at(32,0,6.58,0,()=>niche(6,.6));for(const s of [-1,1])g.at(32+s*1.8,0,5.98,s*PI/2,()=>niche(2,.58));
  // A burnt cloth, wax and the stump of a cross.
  g.rect([33,.62,6.835],[33.75,.7,6.835],[33.8,1.055,6.8],[32.95,1.055,6.8],0x5b5a5c);g.rect([32.95,1.055,6.8],[33.8,1.055,6.8],[33.75,1.055,5.9],[33.05,1.055,6.1],0x65646a);g.rect([33.1,.5,6.835],[33.4,.62,6.836],[33.75,.7,6.836],[33,.62,6.836],0x3a3634);
  g.box(32,1.12,5.5,.5,.14,.34,tint(c,.9));g.box(32,1.24,5.5,.34,.1,.24,c);g.box(32,1.62,5.5,.1,.7,.08,0x2a221b,-2);g.box(31.87,1.76,5.5,.28,.09,.07,0x2a221b,-2);g.rotate(32.06,1.98,5.5,0,0,.3,()=>g.box(0,0,0,.09,.12,.07,CHAR,-2));
  const r=rnd(77);
  for(const [x,z,h] of [[30.12,5.62,.34],[30.3,5.42,.24],[30.08,5.36,.17],[30.46,5.62,.13],[33.6,5.52,.3],[33.82,5.72,.2],[33.42,5.38,.15],[33.86,5.4,.38],[31.55,5.55,.11],[32.5,5.6,.16]]){candle(g,life,x,1.05,z,h,.024+r()*.012,true,b);g.turn(x,1.05,z,[[0,.075+r()*.04],[.006,.05],[.01,0]],0xa89d84,.2,8)}
  // Iron candle stands on the steps.
  for(const s of [-1,1]){const X=32+s*2.12,Z=5.2;g.turn(X,.15,Z,[[0,.17],[.03,.17],[.05,.05],[.6,.022],[.64,.045],[.68,.022],[1.35,.02],[1.38,.1],[1.42,.12],[1.43,0]],iron,.7,8);b.rod([X,.15,Z],[X,1.55,Z],.02,iron,.5,3);candle(g,life,X,1.58,Z,.22,.026,true,b);for(const k of [-1,1]){g.line([[X,1.2,Z],[X+k*.16,1.24,Z],[X+k*.2,1.4,Z]],.012,iron,.7,5);g.post(X+k*.2,1.4,Z,.045,.015,iron,.7,8);candle(g,life,X+k*.2,1.41,Z,s*k>0?.14:.19,.02,k<0||s>0)}}
 });
 // The glow hangs behind the candles, or the slab would cut it in two.
 lamps.push([30.2,1.62,4.95,1.2,0xffb060],[33.7,1.62,4.95,1.2,0xffb060],[32+2.12,1.95,5.2,.8,0xffb060],[32-2.12,1.95,5.2,.8,0xffb060]);
 blocks.push([29.7,4.3,34.3,7.2,1.05]);
}
// A bench the fire has gnawed at. burn 0..1, gone: boards that are missing.
function pew(g,b,x,z,turn,len,burn,seed,{roll=0,lift=0}={}){
 b.rotate(x,lift,z,0,turn,roll,()=>{const l=len*(1-burn*.4);b.box((l-len)/2,.44,.03,l,.03,.3,OAK,-2);b.box((l-len)/2,.76,-.2,l,.42,.02,OAK,-2);for(const s of burn>.8?[-1]:[-1,1])b.box(s*len/2,.5,0,.07,.95,.4,OAK,-2)});
 const r=rnd(seed),wood=u=>blend(OAK,CHAR,Math.min(1,burn*(.5+r()*.8)+(u>.5?burn*.5:0)));
 g.rotate(x,lift,z,0,turn,roll,()=>{
  for(const s of [-1,1]){
   if(s>0&&burn>.8)continue;const u=s*len/2,c=wood(s>0?1:0);
   g.box(u,.4,0,.09,.8,.46,c,-2);g.box(u,.86,-.17,.09,.32,.13,c,-2);g.box(u,.03,0,.14,.07,.56,tint(c,.8),-2);
   // Poppyheads.
   g.turn(u,1.02,-.17,[[0,.05],[.04,.075],[.1,.085],[.16,.06],[.2,.085],[.25,.05],[.29,0]],tint(c,1.15),.1,8);g.rotate(u+s*.05,.62,.05,0,0,PI/2,()=>g.ring(0,0,0,.1,.016,tint(c,1.3),.1,8));
  }
  const cut=()=>len*(1-burn*r()*.45);
  for(const [y,z0,h,d] of [[.44,-.06,.05,.17],[.445,.12,.05,.17],[.62,-.19,.15,.035],[.8,-.205,.15,.035],[.95,-.21,.06,.07]]){if(r()<burn*.32)continue;const w=cut();g.box((w-len)/2,y,z0,w,h,d,wood(0),-2);
   // Burnt ends are black and ragged.
   if(w<len-.05)for(let k=0;k<3;k++)g.rod([(w-len)/2+w/2-.03,y+(k-1)*h*.3,z0],[(w-len)/2+w/2+.05+r()*.13,y+(k-1)*h*.3+(r()-.5)*.03,z0],.018,CHAR,0,4,.004)}
 });
}
const beam=(g,a,b,w,burn=1,bone=null)=>{
 if(bone)bone.rod(a,b,w*.55,CHAR,-2,4);
 // Squared oak, checked by the fire. Lies between two points.
 const n=5,thick=i=>w*(.74-.07*Math.abs(i-2.3)),pts=Array.from({length:n+1},(_,i)=>a.map((v,k)=>mix(v,b[k],i/n)));
 for(let i=0;i<n;i++)g.rod(pts[i],pts[i+1],thick(i),blend(0x3a2d22,CHAR,burn*(.35+.65*((i*7)%3)/2)),-2,4,thick(i+1));
};
function timber(put,blocks){
 put('inside',(g,b)=>{
  pew(g,b,34.75,12.45,0,2.1,.2,1);pew(g,b,34.85,13.85,-.05,2,.55,2,{roll:-.05});pew(g,b,34.65,15.25,.03,2.15,.1,3);pew(g,b,34.95,16.75,.16,1.9,.85,4,{roll:.09,lift:-.05});
  pew(g,b,28.95,11.1,.06,1.6,.35,6);pew(g,b,29.35,17.75,.5,1.9,.55,8,{roll:.2,lift:-.02});
  blocks.push([33.65,12.15,35.85,12.8,1],[33.8,13.5,35.9,14.2,1],[33.55,14.9,35.75,15.6,1],[33.95,16.4,35.95,17.15,.9],[28.1,10.75,29.8,11.45,1],[28.45,17.2,30.25,18.35,.8]);
  // Rafters: some still stand against the sky, the rest came down.
  for(const [p,q,w] of [[[33.7,.92,12.2],[36.9,.32,16.7],.2],[[24.4,5.6,7.2],[26.5,.1,5.3],.24],[[24.5,4.9,5.2],[27.1,.15,6.9],.2],[[25.1,.5,8.1],[27.2,4.55,8],.18],[[27.6,7.5,9.8],[24.2,6.2,9.6],.22],[[39.6,4.9,5.4],[38.3,.1,9.7],.22]])beam(g,p,q,w,1,b);
 });
 put('north',(_,g)=>{for(const [x,y,a,l] of [[25.3,6,-.75,2.5],[27.1,6,-.5,1.7],[36.9,7.2,.62,2.8],[38.7,6.2,.85,2.2],[29.2,9.6,-.45,1.5],[34.3,10,.5,1.6]])beam(g,[x-Math.sin(a)*.6,y-.7,3.9],[x+Math.sin(a)*l,y+Math.cos(a)*l,3.75],.2)});
 put('west',(_,g)=>{for(const [z,l] of [[6.9,1.9],[9.9,1.2],[16.8,1.8]])beam(g,[24.5,5.2,z],[23.6-l*.6,5.9+l,z+.2],.19)});
 put('east',(_,g)=>{for(const [z,l] of [[6.2,1.6],[12.6,2.1],[13.9,1.3]])beam(g,[39.6,5.2,z],[40.4+l*.6,5.9+l,z-.2],.19)});
}
function rubble(put,blocks,fine){
 put('inside',(g,b)=>{
  for(const [x,z,q,h] of [[25.7,6.2,1,.9],[39,9.9,.7,.6],[25.3,17.4,.7,.6],[37.6,18.6,.6,.35],[38.6,12.9,.34,.6]])b.post(x,0,z,q,h,BONE,0,6,q*.3);
  heap(g,25.7,6.2,1.25,1.7,1.35,46,5);heap(g,39,9.9,.75,1.25,.85,30,6);heap(g,25.3,17.4,.85,1.4,.95,34,7);heap(g,30.6,18.95,.5,.35,.3,10,8);heap(g,37.6,18.6,1.1,.55,.6,22,9);
  blocks.push([24.5,4.6,26.7,7.7,1.1],[38.4,8.9,39.5,11,.7],[24.5,16.2,26,18.7,.8],[36.7,18.2,38.5,19.2,.5]);
  // Chips and slates everywhere, thickest along the walls. Too low to stumble over.
  const r=rnd(1213),n=waves(9);
  for(let i=0;i<620;i++){const x=24.6+r()*14.8,z=4.5+r()*14.6,e=Math.min(x-24.5,39.5-x,z-4.3,19.2-z);if(x>HOLE[0]-.35&&x<HOLE[2]+.35&&z>HOLE[1]-.3&&z<HOLE[3]+.3||Math.hypot(x-31.1,z-15.9)<.7||r()>.16+.7*Math.exp(-e*.9)+.5*(n(x*.8,z*.8)-.4))continue;
   const f=fine(x,z);if(i%4)chunk(f,x,.015,z,.05+r()*r()*.13,r,i%7?0x5b656d:0x2a2522,.6);else f.rotate(x,.03,z,(r()-.5)*.2,r()*TAU,(r()-.5)*.25,()=>f.box(0,0,0,.18+r()*.12,.014,.13+r()*.06,0x323b45))}
  // A bell, cracked in its fall.
  g.rotate(38.6,.42,12.9,1.15,.9,.1,()=>{g.turn(0,-.34,0,[[0,.4],[.05,.42],[.1,.36],[.3,.27],[.55,.22],[.64,.13],[.66,0]],0x323d38,.5,16);g.turn(0,-.34,0,[[.6,.05],[.3,.2],[0,.385]],0x14181a,0,16);g.post(0,.3,0,.05,.14,0x323d38,.5,6)});blocks.push([38.05,12.4,39.2,13.45,.8]);
 });
 put('west',g=>{heap(g,22.9,13.2,1,1.5,.8,30,10);blocks.push([22.1,12.2,23.5,14.2,.7])});
 put('east',g=>{heap(g,41.2,9.8,1.1,1.5,.9,32,11);blocks.push([40.5,8.8,42.1,10.9,.7])});
}
// Anselm sells candles and rebuilds with the pennies.
const NEW=[[25,.16,10.6],[25.05,.16,10],[25.6,.16,10.35],[25.1,.48,10.35]];
function sexton(put,blocks,lamps,life){
 put('inside',(g,b)=>{
  b.box(25.35,.72,14.2,.5,.1,1.4,0x4a3136);for(const [x,y,z] of NEW)b.box(x,y,z,.36,.3,.36,BONE);for(const [x,z] of [[24.75,11.9],[24.75,13.1],[25.55,11.9]])b.rod([x,0,z],[x,3.6,z],.035,OAK,-2,4);b.box(25.1,1.78,12.5,.66,.03,1.6,OAK,-2);b.rotate(25.8,1.55,12.5,0,0,.2,()=>{for(const s of [-.19,.19])b.box(0,0,s,.04,3.1,.04,OAK,-2)});
  g.at(25.35,0,14.2,PI/2,()=>{
   for(const s of [-1,1])for(const k of [-1,1])g.box(s*.62,.38,k*.2,.07,.76,.07,0x5a4430,-2);
   g.box(0,.78,0,1.5,.05,.56,0x73573b,-2);g.rect([-.76,.5,.285],[.7,.46,.285],[.74,.808,.285],[-.75,.808,.285],0x4a3136);g.rect([-.75,.808,.285],[.74,.808,.285],[.74,.808,-.25],[-.75,.808,-.25],0x593a40);
   for(let i=0;i<9;i++)g.rotate(-.55+i%3*.05,.835+Math.floor(i/3)*.045,-.02,0,PI/2+.05*(i%2),0,()=>g.rod([-.16,0,0],[.16,0,0],.02,0xb7ab8f,.1,6));
   g.box(.08,.875,-.04,.24,.13,.17,0x4d3524,-2);g.box(.08,.943,-.04,.07,.006,.012,0x0c0a09);g.box(.08,.875,.05,.05,.05,.01,brass,.9);
   for(const [x,z,h] of [[.42,.02,.2],[.55,-.1,.13],[.62,.08,.26],[.36,-.14,.1],[-.2,-.13,.17]])candle(g,life,x,.808,z,h);
  });
  blocks.push([24.9,13.4,25.75,15,.85]);
  // Poles, planks and dressed stones for the open bay.
  for(const [x,z] of [[24.75,11.9],[24.75,13.1],[25.55,11.9]])g.rod([x,0,z],[x+(z%1-.5)*.04,3.7,z],.05,0x6b5238,0,7,.042);
  for(const y of [1.7,3.2]){g.rod([24.72,y,11.6],[24.78,y,13.4],.04,0x64492f,0,6);g.rod([24.5,y-.06,11.9],[25.8,y-.06,11.9],.04,0x64492f,0,6)}for(let i=0;i<3;i++)g.box(24.85+i*.24,1.78,12.5,.21,.045,1.7,tint(0x7a6044,.8+i*.12),-2);
  g.rotate(25.8,1.55,12.5,0,0,.2,()=>{for(const s of [-.19,.19])g.box(0,0,s,.05,3.2,.05,0x745a3e,-2);for(let i=0;i<9;i++)g.rod([0,-1.4+i*.34,-.2],[0,-1.4+i*.34,.2],.017,0x7d6345,0,5)});
  const r=rnd(5);for(const [x,y,z] of NEW)g.at(x,y,z,(r()-.5)*.3,()=>{for(let a=0;a<4;a++)g.at(0,0,0,a*PI/2,()=>dressed(g,[[-.24,-.16],[.24,-.16],[.24,.16],[-.24,.16]],.24,0x8d979d,r,{out:.012,edge:.015,joint:.6}));g.rotate(0,.16,0,-PI/2,0,0,()=>dressed(g,[[-.24,-.24],[.24,-.24],[.24,.24],[-.24,.24]],0,0x98a2a8,r,{out:.012,edge:.015,joint:.6}))});
  blocks.push([24.5,11.6,26.1,13.3,3.2],[24.5,9.6,25.95,10.95,.65]);
 });
 lamps.push([25.35,1.18,13.95,1.5,0xffb060]);
}
// A chest on two stones, for the cash book that lies on it. Its lid is .8 high.
function chest(put,blocks){
 put('inside',(g,b)=>{
  b.box(37.9,.46,6.78,1.08,.5,.48,OAK,-2);
  g.at(37.9,0,6.78,0,()=>{
   for(const s of [-1,1])g.box(s*.38,.1,0,.2,.2,.5,0x5c666d);
   g.box(0,.46,0,1.16,.54,.56,0x46331f,-2);g.box(0,.765,0,1.22,.07,.62,0x57412a,-2);
   for(const u of [-.44,0,.44]){g.box(u,.47,.287,.05,.54,.014,iron,.6);g.box(u,.805,0,.05,.008,.63,iron,.6);g.box(u,.765,.315,.05,.07,.012,iron,.6)}
   g.box(0,.6,.3,.12,.14,.02,iron,.7);g.box(0,.6,.312,.014,.04,.006,0x0a0a0a);for(const s of [-1,1])g.rotate(s*.6,.5,0,0,PI/2,0,()=>g.ring(0,0,0,.07,.011,iron,.6,8));
  });
  candle(g,()=>0,37.45,.8,6.6,.07,.026,false);
 });
 blocks.push([37.28,6.45,38.52,7.1,.8]);
}
// The floor: flagstones that settled, cracked and washed out, wet cobbles below.
function flags(floor){
 const r=rnd(404),n=waves(21),soft=waves(22);
 floor.rotate(0,0,0,-PI/2,0,0,g=>{
  for(let z=4.3,j=0;z<20.55;j++){
   const d=Math.min(.78+r()*.34,20.6-z);let x=z>19.1?29.7:24.5;const end=z>19.1?34.3:39.5;if(d<.2)break;
   while(x<end-.05){
    let w=.7+r()*.7;if(end-x-w<.4)w=end-x;const m=x+w/2,k=z+d/2,puddle=n(m*.33+4,k*.33);
    const inHole=x<HOLE[2]&&x+w>HOLE[0]&&z<HOLE[3]&&z+d>HOLE[1],worn=(puddle>.6&&r()<.92||r()<.03)&&Math.hypot(m-31.1,k-15.9)>1.2;
    const lay=(a,b,c,e)=>{const t=tint(r()<.5?0x5d6870:r()<.6?0x535d66:0x646863,.62+r()*.5),burn=smooth(.45,.8,soft(m*.4,k*.4))*.9,low=(r()-.5)*.01;dressed(g,[[a,-e],[b,-e],[b,-c],[a,-c]],-.012+low,t,r,{out:.009,edge:.013,joint:.22,k:2,uv:[burn,smooth(.4,.62,puddle)],crook:.22})};
    if(!inHole){if(!worn)lay(x,x+w,z,z+d)}
    else{ // Slabs around the hole are cut to it.
     if(x<HOLE[0]-.04)lay(x,HOLE[0]-.0,Math.max(z,HOLE[1]),Math.min(z+d,HOLE[3]));if(x+w>HOLE[2]+.04)lay(HOLE[2],x+w,Math.max(z,HOLE[1]),Math.min(z+d,HOLE[3]));
     if(z<HOLE[1]-.02)lay(x,x+w,z,HOLE[1]);if(z+d>HOLE[3]+.02)lay(x,x+w,HOLE[3],z+d)}
    x+=w;
   }
   z+=d;
  }
 });
}
// The ledger stone, drawn around its own middle: border, eye in a circle, prayer.
function ledger(g){
 const c=0x7d878f,cut=0x14191c,lit=0x9aa6ae,X=.9,Z=1.1,t=.12;
 g.box(0,.03,0,X*2,.1,Z*2,tint(c,.8));
 // A dark tray under it closes the joint all round.
 g.rect([-X-.05,-.025,Z+.05],[X+.05,-.025,Z+.05],[X+.05,-.025,-Z-.05],[-X-.05,-.025,-Z-.05],0x05070a);
 // Bevelled top.
 const o=[[-X,Z],[X,Z],[X,-Z],[-X,-Z]],q=.05;for(let i=0;i<4;i++){const a=o[i],b=o[(i+1)%4],s=v=>Math.sign(v);g.rect([a[0],.08,a[1]],[b[0],.08,b[1]],[b[0]-s(b[0])*q,t,b[1]-s(b[1])*q],[a[0]-s(a[0])*q,t,a[1]-s(a[1])*q],tint(c,1.05),.2)}
 g.rect([-X+q,t,Z-q],[X-q,t,Z-q],[X-q,t,-Z+q],[-X+q,t,-Z+q],c,.3);
 g.rotate(0,t+.004,0,-PI/2,0,0,()=>{
  // Every line twice: a shadow and, beside it, the lit side of the groove.
  const line=(p,w)=>{for(const [col,d,z] of [[lit,.0065,0],[cut,0,.002]])for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,x=-(b[1]-a[1])/l*w,y=(b[0]-a[0])/l*w;g.rect([a[0]-x+d,a[1]-y-d,z],[b[0]-x+d,b[1]-y-d,z],[b[0]+x+d,b[1]+y-d,z],[a[0]+x+d,a[1]+y-d,z],col)}};
  const arc=(x,y,R,a,b,n=28,ry=R)=>Array.from({length:n+1},(_,i)=>{const t=a+(b-a)*i/n;return [x+R*Math.cos(t),y+ry*Math.sin(t)]});
  for(const [e,w] of [[.09,.009],[.135,.004]])line([[-X+q+e,-Z+q+e],[X-q-e,-Z+q+e],[X-q-e,Z-q-e],[-X+q+e,Z-q-e],[-X+q+e,-Z+q+e]],w);
  line(arc(0,.08,.5,0,TAU,40),.012);line(arc(0,.08,.43,0,TAU,36),.006);
  for(const s of [1,-1])line(arc(0,.08-s*.2,.41,s*.5,s*(PI-.5),16),.012);
  line(arc(0,.08,.145,0,TAU,20),.01);
  const disc=arc(0,.08,.062,0,TAU,12);for(let i=1;i<disc.length;i++)g.rect([0,.08,.002],[...disc[i-1],.002],[...disc[i],.002],[...disc[i],.002],cut);
  for(let i=0;i<16;i++){const a=i*TAU/16;line([[.445*Math.cos(a),.08+.445*Math.sin(a)],[.485*Math.cos(a),.08+.485*Math.sin(a)]],.006)}
  for(const [s,y,h] of [['SANCTA EBBA',.72,.135],['ORA PRO NOBIS',-.67,.105],['MDCCXII',-.86,.075]]){engrave(g,s,.006,y-.006,0,h,lit);engrave(g,s,0,y,.002,h,cut)}
  // A crack runs through one corner.
  line([[.85,-.42],[.66,-.5],[.6,-.62],[.42,-.72],[.36,-1.04]],.005);
 });
}
// Steps into the crypt. The light down there is painted: it comes from candles on
// the steps and must not shine up through the closed stone.
function well(g){
 // Worked out as if they led north, then turned: they come down towards whoever
 // stands before the altar, so every step can be seen from there.
 const [x0,z0,x1,z1]=HOLE,fire=[],cold=color(0x0a1118),warm=color(0xff9a3c),r=rnd(33);
 const steps=17,rise=.2,run=.275,at=i=>z1-.02-i*run;
 for(const i of [2,4,6,8,10,12])for(const s of i%4?[-1]:[1])fire.push([s<0?x0+.17:x1-.17,-(i+1)*rise,at(i)-.15,.16+.1*r()]);fire.push([x1-.17,-(4)*rise,at(3)-.13,.12],[x0+.17,-6*rise,at(5)-.13,.2]);
 const light=(x,y,z,n,ao=1)=>{let e=0;for(const [a,b,c,h] of fire){const d=[a-x,b+h+.05-y,c-z],l=Math.hypot(...d);e+=Math.max(.12,(d[0]*n[0]+d[1]*n[1]+d[2]*n[2])/l)/(.05+l*l*3.1)}const c=color(0x6f6a62).clone().multiply(warm).multiplyScalar(Math.min(1.5,e*.17)*ao);return c.add(cold)};
 // A sheet between four corners, cut fine enough to hold the light.
 const sheet=(a,b,c,d,nu,nv,n,ao=()=>1)=>{for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const p=(u,v)=>a.map((_,k)=>mix(mix(a[k],b[k],u/nu),mix(d[k],c[k],u/nu),v/nv)),q=[p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1)],e=g.pos.length/3,s=.8+r()*.3;for(const o of q)g.vertex(...o,...n,light(...o,n,s*ao(...o)),1.15,0,0);g.indices.push(e,e+1,e+2,e,e+2,e+3)}};
 for(let i=0;i<steps;i++){
  const y=-(i+1)*rise,z=at(i),w=.03;
  sheet([x0,y+.0,z],[x1,y,z],[x1,y,z-run-w],[x0,y,z-run-w],9,2,[0,1,0],(x,y,q)=>.55+.45*smooth(z,z-.14,q)+.25*(Math.abs(q-z+run)<.05));
  sheet([x1,y,z],[x0,y,z],[x0,y+rise-.02,z+w],[x1,y+rise-.02,z+w],9,1,[0,0,-1],(x,q)=>.4+.5*(q-y)/rise);
 }
 const low=-steps*rise,end=at(steps);
 for(let j=0,y=0;y>low;j++){const h=.3+r()*.08;let z=z1;while(z>end){const l=Math.min(z-end,.4+r()*.4),m=z-l;
  // Beyond the opening the walls run on under a low vault.
  for(const s of [-1,1]){const x=s<0?x0:x1,a=[x,y-h+.012,s<0?z-.012:m+.012],b=[x,y-h+.012,s<0?m+.012:z-.012];sheet(a,b,[b[0],y-.012,b[2]],[a[0],y-.012,a[2]],2,1,[-s,0,0])}z=m}
  y-=h}
 for(const s of [-1,1])g.rect(...(s<0?[[x0-.01,low,z1],[x0-.01,low,end],[x0-.01,0,end],[x0-.01,0,z1]]:[[x1+.01,low,end],[x1+.01,low,z1],[x1+.01,0,z1],[x1+.01,0,end]]),0x07090b,1.15);
 // Lintel under the altar steps, the sloping vault behind it, the last dark doorway.
 sheet([x0,-.62,z0],[x1,-.62,z0],[x1,.0,z0],[x0,0,z0],6,2,[0,0,1]);sheet([x0,-.62,z0],[x0,-1.3,end],[x1,-1.3,end],[x1,-.62,z0],8,4,[0,-1,0]);
 sheet([x0-.03,low,end],[x1+.03,low,end],[x1+.03,-1.2,end],[x0-.03,-1.2,end],4,4,[0,0,1],(x,y)=>Math.abs(x-32)<.45&&y<low+1.7?.1:1);
 sheet([x1,-.3,z1],[x0,-.3,z1],[x0,0,z1],[x1,0,z1],5,1,[0,0,-1]);
 for(const [x,y,z,h] of fire){g.turn(x,y,z,[[0,.045],[.01,.034],[.02,.026],[h,.024],[h,0]],0xd9b070,1.15,7);g.turn(x,y+h,z,[[0,.006],[.025,.016],[.05,.012],[.085,.001]],0xffc46a,3.4,6)}
 for(let i=2;i<g.pos.length;i+=3){g.pos[i]=z0+z1-g.pos[i];g.norm[i]*=-1}for(let i=0;i<g.indices.length;i+=3)[g.indices[i+1],g.indices[i+2]]=[g.indices[i+2],g.indices[i+1]];
}
function overgrowth(put){
 put('west',g=>{g.at(23.6,0,11.75,-PI/2,()=>{climb(g,-5.2,0,2.2,5.2,190,3,.06);climb(g,3.6,0,1.8,4.4,150,4,.06)})});
 put('east',g=>{g.at(40.4,0,11.75,PI/2,()=>{climb(g,6,0,2.2,5.4,200,5,.06);climb(g,-5.6,0,1.8,4.2,120,6,.06)});g.at(39.5,0,11.75,-PI/2,()=>climb(g,2.9,0,1.1,5.6,120,8,.06))});
 put('south',g=>{g.at(32,0,20.1,0,()=>{climb(g,-4.6,0,1.7,6.2,230,9,.08);climb(g,3.3,.2,1.2,4.6,140,10,.88);climb(g,-2.75,4.2,.9,3.4,110,12,.1,true)})});
 put('north',g=>{g.at(32,0,4.3,0,()=>{climb(g,3.75,1.2,.9,9.6,190,13,.06);climb(g,-3.6,3.2,.8,4.6,90,14,.06,true)})});
 put('inside',g=>{g.at(27.6,0,11.72,0,()=>climb(g,0,0,.4,4.6,90,15,.03));g.at(36.4,0,14.95,0,()=>climb(g,0,1.8,.4,3.2,70,16,.05,true));g.at(27.6,0,9.65,PI/2,()=>climb(g,.8,5.6,1.2,1.6,80,17,.34,true))});
}
// put(name, fn) writes into one of the shared meshes. Returns what moves.
export function buildChapel({put,fine,floor,blocks,lamps,life,root,material}){
 walls(put,blocks);supports(put,blocks);arcade(put,blocks);altar(put,blocks,lamps,life);timber(put,blocks);rubble(put,blocks,fine);sexton(put,blocks,lamps,life);chest(put,blocks);overgrowth(put);flags(floor);
 const lid=new Carve();ledger(lid);const slab=lid.make(material,root,false);slab.name='Ledger stone';slab.layers.set(1);slab.position.set(32,0,8.8);
 const hole=new Carve();well(hole);const stairs=hole.make(material,root,false);stairs.name='Crypt stairs';stairs.visible=false;
 blocks.push([31.1,7.7,32.9,9.9,.26]);
 return {door(k){
  // It sinks into its frame first, then slides west under the flagstones.
  const a=smooth(0,.28,k),b=smooth(.24,1,k);slab.position.set(32-1.71*b,-.185*a,8.8);stairs.visible=k>.002;
 }};
}
