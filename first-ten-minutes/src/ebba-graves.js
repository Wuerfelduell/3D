import {PI,TAU,rnd,tint,color,clamp} from './carve.js';
import {iron,brass,dark,barrel} from './iron.js';
import {SHOPS} from './relief.js';
import {handLantern,sack,bucket,coil} from './life.js';
import {plans} from './plans.js';
import {mix,smooth,blend,waves,dressed,outline,mould,bar,frame,ashlar,pier,chunk,heap,engrave,SHAPES,slab,lichen,limb,climb,spears} from './ebba-craft.js';
// Everything between the fence and the chapel: graves, vault, angel, the robbed
// grave, Moll's hut, the gate.
// Red grave lights are too weak for a lamp of their own. The earth around them is
// painted warm instead (see ground() in ebba.js).
export const LIGHTS=[],PERCH=[];
export const PIT=[10.7,23.2,12.3,25.6];
const STONE=[0x737c82,0x666f73,0x7b7a72,0x5f675f,0x848a8c,0x6b6a68],CUT=0x20262a;
// ---------------------------------------------------------------- free ground
// Nothing is set where people walk: paths, a circle around everyone and every
// clue, a way in front of the hut and one to the pit. The first is the chapel.
const LANES=[[23.4,3.2,40.6,20.4],[29.2,19,34.8,41],[3,27.2,58.6,31.3],[48,23.4,58.6,27.4],[9.4,25.6,13.8,28],[19.4,19.6,22,28],[42.4,18.2,45,28],[24.4,20,39.6,22]];
const spots=Object.entries(plans.ebba.at).map(([id,[x,z]])=>[x,z,id==='grave'?2.2:2.45]);
export function ledge(blocks){
 // True where a thing of half size a by b fits and still leaves a way past it.
 return (x,z,a,b,gap=.72)=>{
  if(x-a<3.3||x+a>60.7||z-b<5||z+b>39)return false;
  for(const [p,q,r,s] of LANES)if(x+a>p&&x-a<r&&z+b>q&&z-b<s)return false;
  for(const [p,q,r] of spots)if(Math.hypot(Math.max(0,Math.abs(x-p)-a),Math.max(0,Math.abs(z-q)-b))<r)return false;
  for(const [p,q,r,s] of blocks)if(x+a+gap>p&&x-a-gap<r&&z+b+gap>q&&z-b-gap<s)return false;
  return true;
 };
}
const NAMES=['E. PELL','R. TARRANT','A. HOBB','M. LYLE','W. DUNNE','I. COLE','T. FENN','S. ROOKE','C. BRANDT','H. AMES','D. ORME','L. HALE','F. NASH','G. PIKE','O. KEMP','V. SLOANE','B. LORNE','J. MARSH','P. QUILL','K. WREN','N. STODD','D. FAIRLIE','H. BLYTHE','S. ORCHARD','T. GREAVE'];
const lines=(g,w,y0,y1,z,r)=>{for(let y=y0;y>y1;y-=.062){const l=w*(.4+r()*.5);let x=-l/2;while(x<l/2-.02){const s=.025+r()*.06;g.rect([x,y,z],[x+s,y,z],[x+s,y+.021,z],[x,y+.021,z],CUT);x+=s+.018}}};
// One grave: its stone, what is carved on it, moss and lichen, the kerb.
function grave(g,fine,x,z,kind,r,size=1,turn=0){
 const e=()=>fine.follow(g);
 const w=(.58+r()*.26)*size,h=(.86+r()*.5)*size,t=(.1+r()*.05)*Math.sqrt(size),c=tint(STONE[Math.floor(r()*STONE.length)],.82+r()*.4),lx=(r()-.5)*.17,lz=(r()-.5)*.2;
 g.rotate(x,-.05-r()*.06,z,lx,turn,lz,()=>{
  if(kind==='cross'){
   // Latin cross on three steps.
   for(const [q,y] of [[.86,.09],[.66,.24],[.48,.38]])g.box(0,y,0,w*q*1.5,.16,w*q*.95,tint(c,.8+y*.4));
   slab(g,[[.08,.4],[.062,h*1.42]],t*1.15,c,r,{moss:.3});slab(g,[[.27,h*1.03],[.285,h*1.1],[.27,h*1.17]],t,tint(c,1.04),r,{moss:0,mid:h*1.1});return 1.4*h;
  }
  if(kind==='wheel'){
   // A high cross with a ring, knots cut into its shaft.
   g.box(0,.14,0,w*1.05,.3,w*.62,tint(c,.8));g.box(0,.36,0,w*.8,.18,w*.46,tint(c,.92));const H=h*1.55,m=H*.76,q=w*.56;
   slab(g,[[w*.21,.42],[w*.13,m],[w*.17,m+q*1.1]],t*1.25,c,r,{moss:.3});slab(g,[[w*.1,m-q*.17],[q*1.12,m-q*.24],[q*1.12,m+q*.24],[w*.1,m+q*.17]],t*1.1,tint(c,1.04),r,{moss:0,mid:m});
   mould(g,Array.from({length:25},(_,i)=>[q*.8*Math.cos(i*TAU/24),m+q*.8*Math.sin(i*TAU/24)]),bar(q*.15,t*.5),tint(c,.95),{closed:true});g.ball(0,m,t*.6,q*.2,tint(c,1.1),0,8,q*.2,.03);
   for(let i=0;i<5;i++)for(const s of [-1,1])mould(e(),Array.from({length:7},(_,j)=>[s*w*.075*Math.sin(j*PI/6),.55+i*.13+j*.0216]),[[.013,t*.61],[-.013,t*.61]],CUT);return H;
  }
  if(kind==='obelisk'){
   g.box(0,.12,0,w*1.25,.26,w*1.25,tint(c,.75));g.box(0,.5,0,w*.92,.52,w*.92,tint(c,.92));g.box(0,.79,0,w*1.08,.08,w*1.08,tint(c,1.08));g.turn(0,.83,0,[[0,w*.5],[h*1.35,w*.33],[h*1.35+.22,0]],c,0,4,PI/4);
   g.at(0,.42,w*.463,0,()=>{engrave(e(),NAMES[Math.floor(r()*16)].split(' ')[1],0,.12,0,.08,CUT);lines(e(),w*.8,.06,-.12,0,r)});return h*1.35+1;
  }
  if(kind==='urn'){
   g.box(0,.14,0,w,.3,w,tint(c,.75));g.box(0,.56,0,w*.74,.58,w*.74,tint(c,.95));g.box(0,.88,0,w*.94,.08,w*.94,c);g.turn(0,.92,0,[[0,.13],[.05,.13],[.09,.05],[.16,.06],[.32,.19],[.42,.2],[.46,.13],[.5,.15],[.53,.1],[.62,.02],[.63,0]],tint(c,1.08),0,10);
   // Stone drapery slips off the urn.
   for(let i=0;i<5;i++){const a=-.9+i*.45;limb(g,[[.12*Math.sin(a),1.42,.12*Math.cos(a)],[.22*Math.sin(a),1.32,.22*Math.cos(a)],[.24*Math.sin(a+.1),1.1-i%2*.08,.24*Math.cos(a+.1)],[.2*Math.sin(a+.2),.96,.2*Math.cos(a+.2)]],[.03,.045,.04,.015],5,tint(c,1.02))}
   g.at(0,.52,w*.373,0,()=>lines(e(),w*.6,.16,-.14,0,r));return 1.5;
  }
  if(kind==='wood'){
   for(const [X,Y,a,b] of [[0,h*.55,.09,h*1.15],[0,h*.82,w*.95,.09]])g.box(X,Y,0,a,b,.05,0x4b3b2b,-2);g.rotate(0,h*1.1,0,0,0,PI/4,()=>g.box(0,0,0,.09,.09,.05,0x4b3b2b,-2));return h;
  }
  if(kind==='stump'){slab(g,SHAPES.square(w,h),t,c,r,{snap:h*(.3+r()*.25)});return h*.5}
  const o=SHAPES[kind](w,h);slab(g,o,t,c,r,{moss:.35+r()*.4});g.box(0,.09,0,w*1.16,.2,t*2.1,tint(c,.72));
  const f=t/2+.003;
  // A sunk border, then a name, a sign of death or comfort, and worn lines.
  if(r()<.62)mould(e(),o.slice(1).map(([X,Y])=>[X*.84,h*.42+(Y-h*.42)*.86]).concat(o.slice(1,-1).reverse().map(([X,Y])=>[-X*.84,h*.42+(Y-h*.42)*.86])),[[.008,f],[-.008,f]],CUT);
  const top=kind==='pointed'?.7:.74,k=r(),name=NAMES[(Math.floor(x/1.4)*3+Math.floor(z/2)*7)%NAMES.length];
  if(k<.3){for(const [X,Y,a,b] of [[0,h*(top+.03),.026,.17],[0,h*(top+.06),.12,.026]])e().box(X,Y,f+.004,a,b,.02,tint(c,1.18))}
  else if(k<.5){e().ball(0,h*top,f,.055,tint(c,1.12),0,8,.06,.03);for(const s of [-1,1]){e().ball(s*.021,h*top+.008,f+.024,.015,CUT,0,5,.017,.008);for(let i=0;i<4;i++)e().rotate(s*(.075+i*.02),h*top-.01-i*.014,f+.004,0,0,s*(-.5-i*.22),e=>e.box(0,0,0,.09-.012*i,.017,.01,tint(c,1.12)))}}
  else if(k<.68){e().ring(0,h*top,f+.004,.062,.012,tint(c,1.15),0,12);for(let i=0;i<8;i++)e().ball(.062*Math.cos(i*PI/4),h*top+.062*Math.sin(i*PI/4),f+.008,.017,tint(c,1.05),0,5)}
  if(size>.8){engrave(e(),name,0,h*.52,f,Math.min(w*.105,w*.8/name.length),CUT);engrave(e(),'18'+(10+Math.floor(r()*30))+' - '+(1845+Math.floor(r()*38)),0,h*.44,f,w*.062,CUT)}
  lines(e(),w*.78,h*(size>.8?.37:.5),h*.2,f,r);if(r()<.7)lichen(e(),w,h,f,2+Math.floor(r()*4),r);if(r()<.5)g.at(0,0,0,PI,()=>lichen(e(),w,h,f,3,r));
 });
 fine.rest();return h;
}
// Kerbed plot with sunken earth, dead flowers or a glass dome.
function plot(g,x,z,w,l,r,c){
 for(const s of [-1,1]){g.box(x+s*w/2,.09,z+l/2,.12,.22,l,tint(c,.8+r()*.3));}g.box(x,.09,z+l,w+.12,.22,.12,tint(c,.9));g.box(x,.04,z+l/2,w,.1,l,0x2c2a24);
 for(const s of [-1,1])g.box(x+s*w/2,.16,z+l,.17,.36,.17,c);
}
function wreath(g,x,y,z,q,r){
 for(let i=0;i<26;i++){const a=i*TAU/26,s=q*(.9+r()*.25);g.rotate(x+s*Math.cos(a),y+.03+r()*.02,z+s*Math.sin(a),(r()-.5)*1,-a+(r()-.5),(r()-.5)*1.2,()=>g.rect([-.05,0,0],[.05,0,0],[.03,.05,.02],[-.03,.05,.02],[0x4b4a2c,0x5c4630,0x6d3a30,0x35432f][i%4]))}
}
export function table(g,fine,x,z,turn,r,c=0x757d80){
 // A chest tomb: panelled sides, heavy lid that no longer sits straight.
 g.at(x,0,z,turn,()=>{
  g.box(0,.09,0,2.1,.2,1.14,tint(c,.75));g.box(0,.5,0,1.7,.64,.76,tint(c,.55));
  for(const s of [-1,1]){for(let i=0;i<4;i++)g.box(-.81+i*.54,.5,s*.4,.13,.64,.09,tint(c,.98));for(let i=0;i<3;i++){const u=-.54+i*.54;g.at(u,0,0,s>0?0:PI,()=>{mould(g,outline({u:0,w:.15,sill:.3,spring:.5},4),[[.03,.385],[.0,.41],[-.012,.385]],c);if(i===1)g.ball(0,.52,.39,.06,tint(c,1.05),0,7,.08,.02)})}g.box(0,.79,s*.39,1.75,.07,.1,c);g.box(s*.86,.5,0,.05,.64,.7,tint(c,.85))}
  g.rotate(.05,.87,.02,.012,.045,.02,()=>{const o=[[-1.02,-.57],[1.02,-.57],[1.02,.57],[-1.02,.57]];g.rotate(0,.065,0,-PI/2,0,0,()=>{dressed(g,o,-.02,tint(c,1.12),r,{out:.012,edge:.05,joint:.7,crook:.1});fine.follow(g);engrave(fine,'REQUIESCAT',0,.1,.004,.13,CUT);engrave(fine,'IN PACE',0,-.16,.004,.13,CUT)});g.box(0,-.01,0,2.04,.12,1.14,tint(c,.98))});
 });fine.rest();
 return turn?[x-.62,z-1.08,x+.62,z+1.08,.95]:[x-1.08,z-.62,x+1.08,z+.62,.95];
}
// She hides her face against the stone she kneels at.
export function angel(g,x,z,turn,r){
 const c=0x858e95;
 g.at(x,0,z,turn,()=>{
  g.box(0,.12,0,1.5,.26,1.3,tint(c,.7));g.box(0,.32,0,1.26,.2,1.06,tint(c,.85));g.box(0,.72,-.1,1,.66,.78,tint(c,.92));g.box(0,1.08,-.1,1.12,.1,.9,c);
  g.at(0,.72,.292,0,()=>{engrave(g,'CANTANT ADHUC',0,.06,.003,.056,CUT);lines(g,.8,0,-.2,.003,r)});
  // Robe in folds.
  const folds=16,rows=[[1.12,.4,.36],[1.3,.37,.33],[1.6,.27,.25],[1.86,.215,.19],[2.1,.24,.18],[2.28,.21,.15],[2.4,.09,.085]];
  for(let j=1;j<rows.length;j++){const base=g.pos.length/3;for(const [y,a,b] of [rows[j-1],rows[j]])for(let i=0;i<folds;i++){const t=i*TAU/folds,f=1+(i%2?.1:-.05)*clamp((2.05-y)*1.6,0,1),n=[Math.sin(t+(i%2?.3:-.3)),.12,Math.cos(t+(i%2?.3:-.3))];g.vertex(Math.sin(t)*a*f,y,-.12+Math.cos(t)*b*f+(2.4-y)*(2.4-y)*.02,...n,color(c),0,t,y,i%2?1.02:.74)}for(let i=0;i<folds;i++){const n=(i+1)%folds;g.indices.push(base+i,base+n,base+folds+n,base+i,base+folds+n,base+folds+i)}}
  // Her head is bowed into her hands, a veil falls from it over the shoulders.
  g.ball(0,2.47,.03,.112,tint(c,1.05),0,10,.14,.125);
  const veil=(n,rows)=>{const base=g.pos.length/3;rows.forEach(([y,a,b,z0,open],j)=>{for(let i=0;i<=n;i++){const t=PI+(i/n-.5)*2*(PI-open),f=1+(i%2?.05:-.03)*(j>1);g.vertex(Math.sin(t)*a*f,y,z0+Math.cos(t)*b*f,Math.sin(t),.25,Math.cos(t),color(c),0,t,y,i%2?1.06:.78)}});for(let j=1;j<rows.length;j++)for(let i=0;i<n;i++){const p=base+(j-1)*(n+1)+i,q=p+n+1;g.indices.push(p,q,q+1,p,q+1,p+1)}};
  veil(18,[[2.67,.02,.02,.0,.2],[2.65,.09,.1,-.01,.35],[2.56,.142,.155,-.01,.72],[2.42,.15,.165,-.03,.85],[2.3,.19,.17,-.07,1.02],[2.18,.27,.2,-.1,1.15],[2.02,.285,.215,-.115,1.35],[1.9,.275,.22,-.12,1.5]]);
  for(const s of [-1,1]){
   limb(g,[[s*.21,2.25,-.12],[s*.29,2.05,.06],[s*.16,2.2,.2],[s*.045,2.42,.17]],[.075,.07,.05,.034],7,tint(c,1.02));limb(g,[[s*.2,2.2,-.1],[s*.27,2,-.02],[s*.25,1.78,.02]],[.08,.06,.015],6,tint(c,.9));
   // Wings folded on her back: three rows of feathers hang from a bent arm. The
   // left tip has broken off.
   const arm=t=>[s*(.08+.36*t),2.32+.34*Math.sin(t*2.1),-.29-.05*t],up=.13;limb(g,Array.from({length:7},(_,i)=>arm(i/6)),t=>.05-.018*t,6,tint(c,1.1));
   for(let k=2;k>=0;k--)for(let i=0;i<9;i++){
    const t=(i+(k%2)*.5)/8.5,[X,Y,Z]=arm(t),l=[.3,.62,1.02+.34*t][k]*(s<0&&k===2&&i>6?.55:1),w=.052+.006*k,a=s*(.02+up*t+.1*(1-t)*(k>1)),d=.012*(2-k)+.004*(i%2);
    g.rotate(X,Y,Z-.03+d-.02,-.05,0,a,()=>{const p=[[-w,0],[-w*1.06,-l*.7],[-w*.6,-l*.94],[0,-l],[w*.6,-l*.94],[w*1.06,-l*.7],[w,0]],q=tint(c,.72+.12*(i%2)+.1*(2-k));
     for(const f of [1,-1]){const e=g.pos.length/3;for(const [u,v] of p)g.vertex(u,v,f*.008-.02*(v/l),u/w*.55,.1,f,q,0,u,v,v===0?.7:1.08);for(let j=1;j<p.length-1;j++)f<0?g.indices.push(e,e+j+1,e+j):g.indices.push(e,e+j,e+j+1)}
     if(k>1)g.rod([0,-.1,-.004],[0,-l*.92,-.028],.007,tint(q,1.25),0,3)});
   }
  }
 });
 return [x-.78,z-.68,x+.78,z+.68,2.4];
}
// The Harrow vault: gable, pointed door with a grille, cross on the ridge.
export function vault(g,x,z,r){
 const c=0x6b747b,W=3.2,D=3.6;
 g.at(x,0,z,0,()=>{
  g.box(0,.13,.35,W+.7,.28,D+1.2,tint(c,.75));g.box(0,.32,1.95,1.7,.14,.6,tint(c,.9));
  const door={u:0,w:.55,sill:.1,spring:1.75},front=u=>3.02+Math.max(0,1.84-Math.abs(u))*.957;
  g.at(0,0,D/2,0,()=>{ashlar(g,W,.34,front,[door],{seed:12,foot:.26,row:.3,wide:.55});frame(g,door,.34,()=>9,{seed:4,wide:.2,c:0x7d868c,sill:false,both:false});});
  for(const s of [-1,1])g.at(s*(W/2-.17),0,0,s*PI/2,()=>ashlar(g,D-.3,.34,()=>3.02,[],{seed:20+s,foot:.26,row:.3,wide:.6,both:false,loose:false}));g.at(0,0,-D/2,PI,()=>ashlar(g,W,.3,front,[],{seed:23,foot:.26,row:.3,wide:.6,both:false}));
  // Stone roof in overlapping courses, a raised coping on the gable.
  for(const s of [-1,1]){for(let i=0;i<5;i++){const a=i/5,b=(i+1.12)/5,X=q=>s*(W/2+.16)*(1-q),Y=q=>2.98+1.58*q;const p=[[X(a),Y(a)+.05,D/2-.1],[X(a),Y(a)+.05,-D/2-.05],[X(b),Y(b),-D/2-.05],[X(b),Y(b),D/2-.1]];if(s<0)p.reverse();g.rect(...p,tint(0x46505a,.85+r()*.35));const e=[[X(a),Y(a)-.02,D/2-.1],[X(a),Y(a)-.02,-D/2-.05],[X(a),Y(a)+.05,-D/2-.05],[X(a),Y(a)+.05,D/2-.1]];if(s<0)e.reverse();g.rect(...e,0x5a646d)}
   g.rod([s*(W/2+.24),2.9,D/2+.06],[0,4.66,D/2+.06],.1,tint(c,1.15),0,4);g.rod([s*(W/2+.24),2.9,D/2-.1],[0,4.66,D/2-.1],.1,tint(c,1.1),0,4);
   g.box(s*(W/2+.02),1.5,D/2+.06,.34,2.7,.4,c);g.box(s*(W/2+.02),2.92,D/2+.06,.46,.16,.5,tint(c,1.15));g.turn(s*(W/2+.02),3,D/2+.06,[[0,.2],[.14,.2],[.8,.03],[.86,.05],[.92,0]],tint(c,1.05),0,8)}
  g.box(0,4.72,D/2,.3,.24,.4,c);g.box(0,5.16,D/2,.1,.8,.1,tint(c,1.1));g.box(0,5.3,D/2,.46,.1,.1,tint(c,1.1));
  engrave(g,'HARROW',0,2.98,D/2+.215,.19,CUT);mould(g,Array.from({length:17},(_,i)=>[.2*Math.cos(i*TAU/16),3.62+.2*Math.sin(i*TAU/16)]),[[.05,D/2+.2],[0,D/2+.24],[-.03,D/2+.2]],tint(c,1.15));
  g.box(0,1.35,D/2-.3,1.3,2.6,.1,0x07090b);g.rect([-1.66,2.9,D/2+.1],[1.66,2.9,D/2+.1],[0,4.6,D/2+.1],[0,4.6,D/2+.1],tint(c,.8));
  for(let i=0;i<7;i++)g.post(-.45+i*.15,.3,D/2-.02,.014,1.55+.75*Math.sqrt(1-((i-3)/3.7)**2),iron,.6,5);for(const y of [.5,1.2,1.85])g.box(0,y,D/2-.02,1.06,.04,.03,iron,.6);g.ring(0,1.52,D/2,.1,.012,brass,.8,10);
  climb(g,1.25,.2,.9,3,110,33,D/2+.24);climb(g,-1.6,.2,.7,2.2,70,34,D/2+.28);
 });
 return [x-W/2-.35,z-D/2-.2,x+W/2+.35,z+D/2+.95,4];
}
// ---------------------------------------------------------------- children
function toys(g,fine,life,lamps,r){
 // A wooden horse on wheels, a rag doll, a tin drum, a hoop, small shoes.
 g.at(7.55,.0,22.02,.5,()=>{const c=0x8a5a3a;g.box(0,.045,0,.3,.02,.12,0x4e3a2a,-2);for(const [x,z] of [[-.11,-.07],[.11,-.07],[-.11,.07],[.11,.07]])g.rotate(x,.035,z,PI/2,0,0,()=>g.post(0,-.01,0,.034,.02,0x6a3a2c,.1,8));for(const x of [-.08,.08])for(const z of [-.03,.03])g.rod([x,.05,z],[x*.8,.16,z*.7],.012,c,0,5);g.ball(0,.19,0,.12,c,.1,8,.055,.05);g.rod([.08,.2,0],[.14,.31,0],.034,c,.1,6,.026);g.rod([.13,.31,0],[.2,.275,0],.028,c,.1,6,.018);g.line([[-.11,.21,0],[-.16,.17,0],[-.165,.1,0]],.014,0x2c211b,0,4)});
 g.rotate(14.15,.02,24.52,-.5,.3,.1,()=>{g.turn(0,0,0,[[0,.085],[.1,.06],[.17,.045],[.2,.02]],0x6f4b52,0,8);g.ball(0,.25,0,.055,0xb9a58c,0,8);g.ball(0,.27,-.015,.06,0x5a4028,0,7);for(const s of [-1,1]){g.rod([s*.04,.17,0],[s*.11,.09,.04],.016,0xb9a58c,0,4);g.rod([s*.03,.03,.04],[s*.035,.01,.14],.017,0xb9a58c,0,4)}});
 g.at(16.9,0,24.6,0,()=>{g.post(0,.01,0,.085,.1,0x7d3a34,.5,12);for(const y of [.015,.1])g.post(0,y,0,.09,.012,brass,.7,12);g.rod([-.1,.122,.02],[.09,.118,-.05],.006,0x8a7450,0,4)});
 g.rotate(6.62,.21,25.05,.28,.4,0,()=>g.ring(0,0,0,.21,.009,0x7c5e3e,0,18));
 for(const s of [0,1])g.at(12.95+s*.1,0,21.72,.2-s*.5,()=>{g.ball(0,.03,.03,.032,0x2d2320,.3,6,.028,.06);g.turn(0,.02,-.015,[[0,.03,.036],[.06,.026,.03],[.062,0]],0x2d2320,.3,7)});
 g.ball(9.35,.06,21.9,.062,0x6e3a34,.4,9);wreath(fine,15.75,.02,22.1,.17,r);wreath(fine,5.7,.02,23.95,.15,r);wreath(fine,10.9,.02,21.75,.14,r);
 // Grave lights in red glass; only a few still burn.
 for(const [x,z,on] of [[13.35,24.55,1],[8.95,24.42,0],[15.0,21.9,1],[6.1,21.95,0],[17.2,26.75,1]]){g.turn(x,0,z,on?[[0,.05,.05,.35],[.03,.056,.056,1.25],[.07,.054,.054,.8],[.13,.05,.05,.3],[.15,.03,.03,.2],[.165,.034,.034,.2],[.165,0]]:[[0,.05],[.02,.055],[.13,.05],[.15,.03],[.165,.034],[.165,0]],on?0xc23a22:0x40201c,on?1.3:.7,8);if(on){life.push([3,x,.1,z,.13]);LIGHTS.push([x,z])}}
}
export function childrensGraves(g,fine,blocks,life,lamps){
 const r=rnd(1877),kinds=['round','pointed','round','shoulder','scroll','round','wood','stump'],rows=[[21.35,[5.6,7.3,9.2,10.9,13.1,15,17]],[23.65,[4.9,6.9,8.6,14.35,16.3,18.1]],[26,[5.2,6.9,15.2,17.6]]];
 for(const [z,xs] of rows)for(const x of xs){const X=x+(r()-.5)*.3,Z=z+(r()-.5)*.3;const first=!PERCH.length&&x===13.1,h=grave(g,fine,X,Z,first?'round':kinds[Math.floor(r()*kinds.length)],r,.5+r()*.12,(r()-.5)*.5);if(first)PERCH.push([X,h-.1,Z,.6]);blocks.push([X-.24,Z-.14,X+.24,Z+.14,.6])}
 toys(g,fine,life,lamps,r);
}
// The robbed grave. 'earth' is the mesh with the ground shader, 'g' the usual one.
export function robbed(g,earth,blocks,lamps){
 const [x0,z0,x1,z1]=PIT,deep=1.15,r=rnd(63),n=waves(5),clay=0xa07b34,clod=0x7a5f33;
 // Sides cut with a spade: dark topsoil, then yellow clay, leaning a little inwards.
 const wall=(a,b,m)=>{
  const L=Math.hypot(b[0]-a[0],b[1]-a[1]),nu=Math.round(L/.16),nv=7,nx=-(b[1]-a[1])/L,nz=(b[0]-a[0])/L;
  const P=(i,j)=>{const u=i/nu,v=j/nv,cut=(i%2?.02:-.012)+.05*(n(u*7+m*3,v*3+m)-.5),s=i===0||i===nu?0:1,k=.09*v+cut*s;return [mix(a[0],b[0],u)+nx*k,j?-deep*v:.0,mix(a[1],b[1],u)+nz*k]};
  const e=earth.pos.length/3,hue=(i,j)=>{const v=j/nv,s=n(i*.9+m*7,j*.7);return blend(blend(0x40372a,0x6b5430,smooth(.16,.3,v+.12*(s-.5))),clay,smooth(.3,.75,v+.3*(s-.5))).multiplyScalar((.62+.4*s)*(1-.42*v)*(.72+.28*smooth(0,.3,Math.min(i,nu-i)*L/nu)))};
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const t=(i%2?.35:-.35);earth.vertex(...P(i,j),nx-nz*t,.12,nz+nx*t,hue(i,j),3)}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=e+j*(nu+1)+i,b=a+nu+1;earth.indices.push(b,b+1,a+1,b,a+1,a)}
 };
 // Seen from inside, so each side runs clockwise when you look down.
 wall([x0,z0],[x1,z0],1);wall([x1,z0],[x1,z1],2);wall([x1,z1],[x0,z1],3);wall([x0,z1],[x0,z0],4);
 // Trodden bottom, and in it the square, dry print of a small box.
 const bx=11.55,bz=24.35,bw=.17,bd=.25;for(let i=0;i<8;i++)for(let j=0;j<12;j++){const X=u=>mix(x0-.02,x1+.02,u/8),Z=v=>mix(z0-.02,z1+.02,v/12),y=(u,v)=>-deep+.05*n(u*.8,v*.8)-.02+.1*Math.max(0,Math.abs(u/4-1)-.55),q=[[i,j+1],[i+1,j+1],[i+1,j],[i,j]].map(([u,v])=>[X(u),y(u,v),Z(v)]);earth.rect(...q,tint(clay,.42+.3*n(i,j)),3)}
 earth.at(bx,-deep+.03,bz,.06,()=>{earth.box(0,.006,0,bw*2,.012,bd*2,0x3a2f1c,3);for(const s of [-1,1]){earth.box(s*(bw+.02),.012,0,.05,.034,bd*2+.09,0x9a7a3a,3);earth.box(0,.012,s*(bd+.02),bw*2+.09,.034,.05,0xa58544,3)}});
 // Coffin boards still down there: one side wall and splinters.
 for(const [x,z,l,a,t] of [[x0+.2,24.4,1.3,PI/2,.35],[x1-.22,24.1,1.1,PI/2,-.5]])g.rotate(x,-deep+.12,z,0,a,0,()=>g.rotate(0,0,0,t,0,0,()=>g.box(0,0,0,l,.24,.025,0x5a4329,-2)));for(let i=0;i<7;i++)g.rotate(x0+.25+r()*1.1,-deep+.06,z0+.3+r()*1.8,0,r()*PI,.05,()=>g.box(0,0,0,.2+r()*.2,.015,.035,0x6a5033,-2));
 // Torn roots hang out of the sides.
 for(let i=0;i<22;i++){const s=i%4,u=r(),X=s===0?mix(x0,x1,u):s===1?x1-.03:s===2?mix(x0,x1,u):x0+.03,Z=s===0?z0+.03:s===1?mix(z0,z1,u):s===2?z1-.03:mix(z0,z1,u),y=-.08-r()*.34,d=[[0,1],[-1,0],[0,-1],[1,0]][s],l=.08+r()*.16;limb(g,[[X,y,Z],[X+d[0]*l*.6,y-.02,Z+d[1]*l*.6],[X+d[0]*l+(r()-.5)*.06,y-.09-r()*.1,Z+d[1]*l]],[.007,.005,.002],3,0x3d2f22)}
 // Heap of clay beside it, shovelled up in loads.
 const hx=9.55,hz=24.35,rx=1.02,rz=1.35,hh=.98,m=20,H=(a,b)=>{const u=(a/m*2-1)*1.15,v=(b/m*2-1)*1.15,d=Math.hypot(u+.12*(n(v*3+9,3)-.5),v);return Math.max(-.03,hh*(1-smooth(0,1.08,d))*(1+.12*Math.sin(v*4))*(.82+.5*(n(u*3.2+5,v*3.2)-.3))+.05*(n(u*9,v*9+4)-.5)*(d<1))};
 const base=earth.pos.length/3;for(let b=0;b<=m;b++)for(let a=0;a<=m;a++){const y=H(a,b),sx=rx*2.3/m,sz=rz*2.3/m,c=blend(clay,clod,clamp(n(a*.45,b*.45)*1.5-.45,0,1)).multiplyScalar(.62+.55*clamp(y/hh,0,1));earth.vertex(hx+(a/m*2-1)*1.15*rx,y,hz+(b/m*2-1)*1.15*rz,-(H(a+1,b)-H(a-1,b))/(2*sx),1,-(H(a,b+1)-H(a,b-1))/(2*sz),c,3)}
 for(let b=0;b<m;b++)for(let a=0;a<m;a++){const k=base+b*(m+1)+a;earth.indices.push(k,k+m+1,k+1,k+1,k+m+1,k+m+2)}
 for(let i=0;i<150;i++){const a=r()*TAU,q=.8+r()*.55,x=hx+Math.cos(a)*rx*q,z=hz+Math.sin(a)*rz*q;if(x>x0-.06&&x<x1+.06&&z>z0-.06&&z<z1+.06)continue;chunk(earth,x,.02+(q<1?.1*r():0),z,.05+r()*r()*.17,r,i%3?0x86682f:0x6d552c,.8)}
 for(let i=0;i<46;i++){const e=r()*7.6,x=e<1.6?x0+e:e<4?x1+.05+r()*.2:e<5.6?x1-(e-4):x0-.05-r()*.12,z=e<1.6?z0-.05-r()*.16:e<4?z0+e-1.6:e<5.6?z1+.05+r()*.18:z1-(e-5.6);chunk(earth,x,.015,z,.04+r()*r()*.12,r,0x7d622f,.8)}
 // Her stone at the head of the pit, the coffin and the marks of the spade are clue
 // models (evidence2.js). Here is only what keeps the place free for them.
 // The lid, small, split along its length and thrown aside.
 const lid=(s)=>{const o=[[0,-.62],[.17,-.62],[.27,.3],[.19,.62],[0,.62]],p=o.map(([a,b])=>[a*s,b]);if(s<0)p.reverse();return p};
 for(const [s,x,z,y,rx2,ry,rz2] of [[1,13.02,23.35,.1,.05,.5,.16],[-1,12.75,22.55,.21,.02,-.35,-.36]])g.rotate(x,y,z,rx2,ry,rz2,()=>g.rotate(0,0,0,-PI/2,0,0,()=>{const p=lid(s);for(const [t,c] of [[.014,0x6e5334]]){const e=p.length;for(let i=1;i<e-1;i++)g.rect([...p[0],t],[...p[i],t],[...p[i+1],t],[...p[i+1],t],c,-2);for(let i=0;i<e;i++){const a=p[i],b=p[(i+1)%e];g.rect([...a,-t],[...b,-t],[...b,t],[...a,t],tint(c,.8),-2)}}g.box(s*.09,.24,.02,.05,.36,.012,0x8c97a0,.7);g.box(s*.07,.3,.02,.1,.045,.012,0x8c97a0,.7)}));
 // Moll's lantern rolled down the heap and lies there, still burning.
 g.rotate(9.98,.44,25.02,.5,.4,-1.12,()=>handLantern(g,[],0,-.12,0,0));lamps.push([10.02,.7,25.14,1.05,0xffac50]);
 blocks.push([x0,z0,x1,z1,.3],[hx-1,hz-1.3,x0,hz+1.25,.9],[11.2,22.75,11.84,23.05,.8],[12.5,22.2,13.2,23.75,.35]);
}
// ---------------------------------------------------------------- Moll's hut
export function hut(g,bone,blocks,lamps,life){
 const r=rnd(4711),X0=49.2,X1=57.2,Z0=19.2,Z1=23.3,H=2.35,W=X1-X0,mx=(X0+X1)/2,mz=(Z0+Z1)/2,wood=()=>tint([0x5b4b3b,0x4f4337,0x65523e,0x4a443c][Math.floor(r()*4)],.75+r()*.5);
 const door=[53,53.95],win=[50.6,51.75],win2=[55.3,56.1];
 // Upright boards of uneven length on a footing of field stones.
 const boards=(x,z,turn,len,holes,top=()=>H)=>g.at(x,0,z,turn,()=>{let u=-len/2;while(u<len/2-.02){const w=Math.min(.15+r()*.09,len/2-u),m=u+w/2,t=top(m),q=.015+r()*.02;for(const [a,b] of holes(m)?holes(m)(t):[[.16,t]])g.box(m,(a+b)/2,q,w-.008,b-a,.035,wood(),-2);u+=w}});
 g.box(mx,H/2+.05,mz,W-.1,H,Z1-Z0-.1,0x14100d);
 boards(mx,Z1,0,W,u=>{const x=mx+u;return x>door[0]&&x<door[1]?t=>[[2.02,t]]:x>win[0]&&x<win[1]?t=>[[.16,.98],[1.86,t]]:x>win2[0]&&x<win2[1]?t=>[[.16,1.2],[1.8,t]]:null});
 const gable=u=>H+(1-Math.abs(u)/((Z1-Z0)/2))*1.35;boards(X0,mz,-PI/2,Z1-Z0,()=>null,gable);boards(X1,mz,PI/2,Z1-Z0,()=>null,gable);boards(mx,Z0,PI,W,()=>null);
 for(const [x,z,t,l] of [[mx,Z1,0,W+.16],[mx,Z0,PI,W+.16],[X0,mz,-PI/2,Z1-Z0+.16],[X1,mz,PI/2,Z1-Z0+.16]])g.at(x,0,z,t,()=>{for(let u=-l/2,h=.2;u<l/2-.02;){let w=.26+r()*.3;if(l/2-u-w<.2)w=l/2-u;const k=.17+r()*.07;dressed(g,[[u,-.02],[u+w,-.02],[u+w,k],[u,h]],.05,tint(0x5f6a70,.7+r()*.45),r,{out:.04,edge:.05});g.rect([u,h,.05],[u+w,k,.05],[u+w,k,-.05],[u,h,-.05],0x59636a);h=k;u+=w}});
 for(const x of [X0,door[0]-.06,door[1]+.06,X1])g.box(x,H/2,Z1+.05,.11,H,.09,0x40352b,-2);g.box(mx,H-.03,Z1+.05,W+.1,.12,.1,0x40352b,-2);g.box((door[0]+door[1])/2,2.05,Z1+.06,1.2,.12,.1,0x40352b,-2);
 // Door ajar, warm light in the gap.
 g.box((door[0]+door[1])/2,1.02,Z1-.04,.95,1.98,.02,0xe08a3c,1.25);g.box(door[0]+.24,1.02,Z1-.02,.46,1.98,.02,0x5a2f14,1.15);
 g.at(door[0]+.02,0,Z1+.05,-.42,()=>{for(let i=0;i<5;i++)g.box(.09+i*.175,1.05,0,.165,1.92,.035,wood(),-2);for(const y of [.4,1.7]){g.box(.44,y,.03,.84,.13,.03,0x463a2e,-2);g.box(.16,y,.05,.34,.045,.012,iron,.6)}g.rotate(.44,1.05,.028,0,0,.98,()=>g.box(0,0,0,1.5,.1,.025,0x463a2e,-2));g.ring(.78,1.05,.05,.045,.01,iron,.7,8)});
 // Windows: one lit behind a rag of curtain, one boarded up.
 const wx=(win[0]+win[1])/2;g.pane(wx,1.42,Z1+.0,1.12,.86,SHOPS+3,tint(0xffd9a8,1.12));for(const u of [-.56,0,.56])g.box(wx+u,1.42,Z1+.03,.05,.9,.06,0x352c24,-2);for(const v of [-.44,0,.44])g.box(wx,1.42+v,Z1+.03,1.17,.045,.055,0x352c24,-2);g.box(wx,.93,Z1+.1,1.35,.06,.22,0x4a3d30,-2);
 g.at(wx+.62,1.42,Z1+.06,.35,()=>{for(let i=0;i<3;i++)g.box(.09+i*.17,0,0,.16,.9,.03,tint(0x39483f,.8+i*.15),-2);g.box(.27,.25,.02,.5,.07,.02,0x2e3a33,-2)});
 for(const [y,a] of [[1.34,.06],[1.55,-.09],[1.74,.02]])g.rotate(55.7,y,Z1+.06,0,0,a,()=>g.box(0,0,0,1.05,.14,.03,wood(),-2));
 // Slates, some slipped, on a roof that sags in the middle.
 const roof=(s)=>{const rows=9,cols=26;for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){if(r()<.035)continue;const u=(i+(j%2)*.5)/cols,x=X0-.3+u*(W+.6),sag=-.12*Math.sin(clamp(u,0,1)*PI),a=j/rows,b=(j+1.35)/rows,z=q=>mz+s*(Z1-mz+.42)*(1-q),y=q=>H-.22+1.66*q+sag,w=(W+.6)/cols*.96,l=r()<.06?.12:0,t=.03+r()*.02,c=tint([0x35404b,0x3d4650,0x2d3842,0x424a4c][Math.floor(r()*4)],.8+r()*.5),p=[[x,y(a)+t-l*.4,z(a)+s*l],[x+w,y(a)+t-l*.4,z(a)+s*l],[x+w,y(b)+.01,z(b)],[x,y(b)+.01,z(b)]];const o=s>0?p:[p[1],p[0],p[3],p[2]];g.rect(...o,c,.12);const e=[[x,y(a)-l*.4-.01,z(a)+s*l],[x+w,y(a)-l*.4-.01,z(a)+s*l],p[1],p[0]];g.rect(...(s>0?e:[e[1],e[0],e[3],e[2]]),tint(c,.6))}
  // The dark boarding below sags with it.
  for(let i=0;i<8;i++){const [p,q]=[i,i+1].map(i=>[X0-.3+i/8*(W+.6),-.12*Math.sin(i/8*PI)-.03]),z=mz+s*(Z1-mz+.42),A=[p[0],H-.26+p[1],z],B=[q[0],H-.26+q[1],z],C=[q[0],H+1.4+q[1],mz],D=[p[0],H+1.4+p[1],mz];g.rect(...(s>0?[A,B,C,D]:[B,A,D,C]),0x1d1814);g.rect(...(s>0?[B,A,D,C]:[A,B,C,D]),0x1d1814)}
  for(const x of [X0-.3,X1+.3])g.rod([x,H-.24,mz+s*(Z1-mz+.44)],[x,H+1.46,mz],.05,0x3b3027,-2,4)};roof(1);roof(-1);
 for(let i=0;i<20;i++)g.box(X0-.1+i*(W+.2)/19,H+1.46-.12*Math.sin(i/19*PI),mz,.44,.07,.2,tint(0x39434d,.8+r()*.4));
 bone.box(mx,1.2,mz,W-.2,2.3,Z1-Z0-.2,0x2a231d);for(const s of [-1,1]){const p=[[X0-.2,H-.3,mz+s*2.4],[X1+.2,H-.3,mz+s*2.4],[X1+.2,H+1.36,mz],[X0-.2,H+1.36,mz]];if(s<0)p.reverse();bone.rect(...p,0x2a231d)}bone.rect([X1,H-.3,mz+2.2],[X1,H-.3,mz-2.2],[X1,H+1.3,mz],[X1,H+1.3,mz],0x2a231d);bone.rect([X0,H-.3,mz-2.2],[X0,H-.3,mz+2.2],[X0,H+1.3,mz],[X0,H+1.3,mz],0x2a231d);
 // Brick stack.
 g.box(55.9,H+1.35,mz-.75,.66,2.1,.62,0x8b6a5a,-1);g.box(55.9,H+2.42,mz-.75,.8,.12,.76,0x66605c);g.post(55.9,H+2.48,mz-.75,.13,.34,0x7d4835,0,8,.11);life.push([0,55.9,H+2.85,mz-.75,1.7,2.1,0x5c6a76],[0,55.9,H+3.5,mz-.75,2.2,2.6,0x52606c]);
 blocks.push([X0-.15,Z0-.2,X1+.15,Z1+.22,3.6]);
 // Lantern on its hook beside the door.
 g.rod([54.35,2.12,Z1+.06],[54.35,2.2,Z1+.42],.014,iron,.6,5);g.line([[54.35,2.2,Z1+.42],[54.35,2.13,Z1+.46],[54.35,2.1,Z1+.42]],.01,iron,.6,4);handLantern(g,lamps,54.35,1.78,Z1+.42,3.1);lamps.push([wx,1.45,Z1+.5,1.3,0xffa850]);life.push([2,54.35,2,Z1+.5]);
 // Tools of the trade against the boards.
 const tool=(x,h,head)=>{g.rod([x,.03,Z1+.42],[x+.06,h,Z1+.1],.016,0x7b6245,0,6);head(x)};
 tool(52.35,1.5,x=>{for(let i=0;i<9;i++)g.rod([x-.16+i*.04,.0,Z1+.44],[x-.16+i*.04,.1,Z1+.42],.005,iron,.6,3);g.box(x,.1,Z1+.42,.36,.03,.03,0x6a533a,-2)});
 tool(52.7,1.35,x=>{g.rotate(x+.055,1.28,Z1+.12,0,0,0,()=>g.line([[-.3,-.09,.02],[-.14,.02,.02],[.0,.05,.02],[.14,.02,.02],[.3,-.09,.02]],.018,iron,.7,5))});
 tool(54.95,1.42,x=>g.box(x,.12,Z1+.42,.17,.24,.02,iron,.7));
 g.rod([56.6,1.9,Z1+.08],[56.6,1.9,Z1+.16],.012,iron,.6,4);coil(g,56.6,Z1+.0,-4);g.at(56.6,1.68,Z1+.1,0,()=>{for(let i=0;i<3;i++)g.ring(0,0,i*.025,.2-.02*i,.02,0x8a7450,0,12)});
 // Barrow, on the west side of the door and off the way.
 g.at(50.55,0,24.15,.12,()=>{const c=0x5c4833;g.rotate(0,.44,0,0,0,.1,()=>{g.box(0,0,0,.92,.035,.56,c,-2);for(const s of [-1,1])g.rotate(0,.13,s*.31,s*.28,0,0,()=>g.box(0,0,0,.98,.27,.03,tint(c,1.1),-2));g.rotate(-.47,.13,0,0,0,.35,()=>g.box(0,0,0,.03,.29,.6,tint(c,.9),-2));for(const s of [-1,1])g.rod([-.85,-.02,s*.2],[.98,.04,s*.27],.024,0x6b5438,0,6);for(let i=0;i<26;i++)chunk(g,(r()-.5)*.7,.05+r()*.1,(r()-.5)*.42,.1+r()*.12,r,i%3?0x86682f:0x5d4a2a,.8)});for(const s of [-1,1])g.rod([.3,.4,s*.2],[.42,0,s*.24],.024,c,0,5);g.at(-.82,.24,0,0,()=>{g.ring(0,0,0,.22,.026,0x4b3b2b,0,16);for(let i=0;i<6;i++)g.rod([0,0,0],[.21*Math.cos(i*PI/3),.21*Math.sin(i*PI/3),0],.013,0x5c4833,0,4);g.rod([0,0,-.2],[0,0,.2],.02,iron,.6,6)})});blocks.push([49.4,23.7,51.6,24.55,.65]);
 // Coal, planks and two coffins he keeps in store.
 for(let i=0;i<90;i++){const a=r()*TAU,q=Math.sqrt(r())*.95,s=.1+r()*.15;chunk(g,58.65+Math.cos(a)*q*.85,Math.max(.03,.55*(1-q))*(1-.3*r()),21.4+Math.sin(a)*q*1.1,s,r,i%6?0x14171b:0x2b3138,.8)}blocks.push([57.7,20.3,59.5,22.5,.6]);
 for(let j=0;j<3;j++)for(let i=0;i<4-j%2;i++)g.at(47.55+i*.27+(r()-.5)*.04,.12+j*.07,21.2,(r()-.5)*.03,()=>g.box(0,0,0,.24,.05,3.1,wood(),-2));for(const z of [20.1,22.3])g.box(48,.045,z,1.2,.09,.12,0x3c3128,-2);blocks.push([47.35,19.6,48.65,22.8,.34]);
 const coffin=(x,y,z,t,s,c)=>g.at(x,y,z,t,()=>{const o=[[-.2,-.9],[.2,-.9],[.34,.42],[.2,.95],[-.2,.95],[-.34,.42]].map(([a,b])=>[a*s,b*s]);for(let i=0;i<6;i++){const a=o[i],b=o[(i+1)%6];g.rect([a[0],0,-a[1]],[b[0],0,-b[1]],[b[0],.34*s,-b[1]],[a[0],.34*s,-a[1]],tint(c,.75+.1*(i%3)),-2);g.rect([a[0],.34*s,-a[1]],[b[0],.34*s,-b[1]],[0,.36*s,0],[0,.36*s,0],tint(c,1.1),-2)}g.box(0,.37*s,-.3*s,.06,.015,.7*s,0x8c97a0,.6);g.box(0,.37*s,-.42*s,.28*s,.015,.06,0x8c97a0,.6)});
 coffin(47.95,.31,21.15,0,1,0x65502f);
 // A sawing trestle, a bucket, sacks, a grindstone.
 bucket(g,55.75,23.95);for(const [x,z] of [[58.05,23.2],[58.5,23.05]])sack(g,x,z,0,0x6a5b45);blocks.push([57.75,22.8,58.85,23.5,.5]);
 // The post for the jacket: hook at 1.72 m, facing the way.
 g.box(48.6,.93,25.02,.12,1.86,.12,0x50412f,-2);g.box(48.6,1.76,25.02,.62,.08,.07,0x5b4a36,-2);g.rotate(48.44,1.63,25.02,0,0,.8,()=>g.box(0,0,0,.3,.05,.05,0x4b3d2d,-2));for(const u of [0,.22,-.22])g.line([[48.6+u,1.76,25.06],[48.6+u,1.73,25.13],[48.6+u,1.77,25.17]],.009,iron,.7,4);g.turn(48.6,1.86,25.02,[[0,.09],[.05,0]],0x5b4a36,0,4,PI/4);for(let i=0;i<5;i++)chunk(g,48.6+Math.cos(i*1.3)*.15,.04,25.02+Math.sin(i*1.3)*.15,.15,r,0x5a636a,.7);blocks.push([48.48,24.9,48.72,25.14,1.9]);
 // A chopping block and a barrel, for the spade to lean on.
 barrel(g,57.2,0,24.55,.34);blocks.push([56.84,24.19,57.56,24.91,1]);
}
// ---------------------------------------------------------------- fence and gate
export function fence(put,blocks){
 const r=rnd(90),c=0x616b73;
 // A length along local x from a to b, seen face to the graves (+z local).
 const run=(g,a,b,wall,{broken=()=>false,rich=true}={})=>{
  ashlar(g,b-a,.46,()=>wall,[],{seed:Math.round(a*7+b)|0,row:.3,wide:.62,both:false,loose:false});
  g.box(0,wall+.05,0,b-a,.13,.6,tint(c,1.08));g.rect([-(b-a)/2,wall+.115,.3],[(b-a)/2,wall+.115,.3],[(b-a)/2,wall+.17,0],[-(b-a)/2,wall+.17,0],tint(c,1.2));g.rect([(b-a)/2,wall+.115,-.3],[-(b-a)/2,wall+.115,-.3],[-(b-a)/2,wall+.17,0],[(b-a)/2,wall+.17,0],tint(c,1.2));
  spears(g,-(b-a)/2+.3,(b-a)/2-.3,0,wall+.15,1.12,{gap:rich?.165:.22,r,gone:broken});
 };
 const post=(g,x,z)=>{pier(g,x,z,0,[[1.72,.6,.6]],{seed:x*13+z*7|0,free:true,crumble:false,row:.43,single:.7});g.box(x,1.76,z,.76,.12,.76,tint(c,1.12));g.turn(x,1.82,z,[[0,.46],[.08,.46],[.36,.08],[.4,.1],[.5,.09],[.56,0]],tint(c,1.05),0,4,PI/4)};
 const side=(name,list)=>put(name,g=>{for(const [x,z,turn,len,gap] of list){g.at(x,0,z,turn,()=>run(g,-len/2,len/2,.52,gap));}});
 // South, left and right of the gate.
 for(const [a,b,name] of [[2.4,29,'fenceSW'],[35,61.6,'fenceSE']]){const n=5,w=(b-a)/n;side(name,Array.from({length:n},(_,i)=>[a+(i+.5)*w,39.96,PI,w,{broken:u=>i===3&&Math.abs(u-1)<.35}]));put(name,g=>{for(let i=0;i<=n;i++)if(!(name==='fenceSW'&&i===n||name==='fenceSE'&&!i))post(g,a+i*w,39.96)});blocks.push([a,39.72,b,40.3,1.6])}
 for(const [x,name] of [[2.42,'fenceW'],[61.58,'fenceE']]){const n=6,w=35.8/n;side(name,Array.from({length:n},(_,i)=>[x,4.16+(i+.5)*w,x<9?PI/2:-PI/2,w,{rich:false,broken:u=>i===2&&u>.6&&u<1.5}]));put(name,g=>{for(let i=0;i<n;i++)post(g,x,4.16+i*w)});blocks.push([x-.3,4,x+.3,40,1.6])}
 for(const [a,b,name] of [[2.4,22.9,'fenceNW'],[41.1,61.6,'fenceNE']]){const n=4,w=(b-a)/n;side(name,Array.from({length:n},(_,i)=>[a+(i+.5)*w,4.12,0,w,{rich:false,broken:u=>i===1&&Math.abs(u)<.4}]));put(name,g=>{for(let i=1;i<=n;i++)post(g,a+i*w,4.12)});blocks.push([a,3.8,b,4.42,1.6])}
}
function gaslight(g,lamps,x,y,z,lum){
 // The head of a street lamp on its own short neck.
 g.turn(x,y,z,[[0,.24],[.06,.24],[.1,.12],[.26,.07],[.3,.12],[.34,.1],[.38,0]],iron,.7,10);const m=y+.4;
 g.turn(x,m,z,[[-.04,.1],[.0,.24],[.05,.24],[.07,0]],0x303b3c,.8,6);g.turn(x,m,z,[[.05,0],[.05,.2],[.6,.31],[.6,0]],0xffbf6c,3.7,6);g.turn(x,m,z,[[.59,.32],[.64,.37],[.69,.36],[.71,.29],[.86,.1],[.92,.08],[.95,.1],[1,.04],[1.14,.004]],0x303b3c,.7,6);
 for(let i=0;i<6;i++){const a=i*PI/3,s=Math.sin(a),c=Math.cos(a);g.rod([x+s*.215,m+.04,z+c*.215],[x+s*.325,m+.62,z+c*.325],.017,iron,.8,5);g.ball(x+s*.36,m+.72,z+c*.36,.022,brass,.9,5)}
 lamps.push([x,m+.32,z,lum,0xffac50]);
}
const hoop=(g,x,y,q,t,n=12)=>mould(g,Array.from({length:n+1},(_,i)=>[x+q*Math.cos(i*TAU/n),y+q*Math.sin(i*TAU/n)]),bar(t,t),iron,{closed:true,k:.6});
export function gate(g,bone,blocks,lamps,life){
 const c=0x6d777f,Z=39.95,keep=g.keep=[];let from=0;
 for(const s of [-1,1]){
  const x=32+s*2.52;pier(g,x,Z,0,[[.62,1.24,1.24],[2.75,1,1]],{seed:s*9+90,free:true,crumble:false,row:.36});
  for(const [y,w,h] of [[2.8,1.12,.1],[2.9,1.28,.12],[3,1.16,.1],[3.08,.8,.08]])g.box(x,y,Z,w,h,w,tint(c,1.05+y%.3));
  // A tablet and a cross in the shaft of each pier.
  g.at(x,0,Z-.5,PI,()=>{mould(g,outline({u:0,w:.24,sill:1.35,spring:1.85},5),[[.06,.045],[0,.075],[-.02,.03]],tint(c,1.15));g.box(0,1.75,.05,.05,.5,.04,tint(c,1.2));g.box(0,1.85,.05,.24,.05,.04,tint(c,1.2))});
  gaslight(bone,lamps,x,3.12,Z,4.2);bone.box(x,1.5,Z,.86,3,.86,0x4d565d);life.push([2,x,3.9,Z]);
  blocks.push([x-.66,Z-.66,x+.66,Z+.66,3.2]);
  climb(g,x-.1,0,.9,2.6,70,40+s,Z+.55);g.at(x,0,Z,PI,()=>climb(g,s*.2,0,.9,2.9,120,50+s,.56));
  // Each wing: frame, bars with spear heads, scrolls and a dog bar. One stands ajar.
  from=g.indices.length;
  g.at(32+s*2.02,0,Z,s>0?PI:0,()=>g.at(0,0,0,s>0?.42:0,()=>{
   const W=1.94,top=u=>2.05+.62*Math.pow(clamp(u/W,0,1),1.6);
   for(const u of [.03,W-.03])g.box(u,top(u)/2+.04,0,.055,top(u),.055,iron,.6);for(const y of [.12,.86,1.02,1.72])g.box(W/2,y,0,W,.045,.032,iron,.6);
   for(let i=1;i<14;i++){const u=i*W/14,h=top(u);g.post(u,.1,0,.013,h-.12,iron,.55,5,.013,false);g.turn(u,h-.04,0,[[0,.013],[.035,.032],[.16,0]],iron,.65,4);if(i%2){g.post(u-W/28,.1,0,.01,.66,iron,.5,4,.01,false);g.turn(u-W/28,.76,0,[[0,.01],[.02,.022],[.09,0]],iron,.6,4)}}
   g.line(Array.from({length:9},(_,i)=>[W*i/8,top(W*i/8)-.1,0]),.022,iron,.6,5);
   // Scrolls between the rails; from afar only the rest is kept.
   keep.push([from,g.indices.length]);
   const curl=(x,y,q,d,e)=>g.line(Array.from({length:12},(_,i)=>{const t=i/11,a=t*TAU*1.15,p=q*(1-.78*t);return [x+d*(q-p*Math.cos(a)),y+e*p*Math.sin(a),.012]}),.011,iron,.6,4);
   for(let i=0;i<4;i++){const u=.28+i*.46;curl(u,1.37,.13,1,1);curl(u,1.37,.13,-1,-1);hoop(g,u,1.37,.3,.011)}for(let i=0;i<7;i++)hoop(g,.17+i*.27,.94,.062,.011,8);
   from=g.indices.length;
   if(s<0){g.box(W-.1,1.0,.03,.2,.26,.05,iron,.7);g.ring(W-.1,.98,.075,.045,.009,brass,.9,9)}
   keep.push([from,g.indices.length]);
  }));
 }
 from=g.indices.length;
 // The iron arch over the gate, letters cut from plate.
 const arc=(q,h)=>Array.from({length:17},(_,i)=>{const a=PI*i/16;return [32-q*Math.cos(a),3.1+h*Math.sin(a),Z]});g.line(arc(2.05,1.5),.03,iron,.6,6);g.line(arc(2.05,1.02),.024,iron,.6,6);
 for(let i=1;i<16;i++){const a=PI*i/16;g.rod([32-2.05*Math.cos(a),3.1+1.02*Math.sin(a),Z],[32-2.05*Math.cos(a),3.1+1.5*Math.sin(a),Z],.011,iron,.6,4)}
 // They face the graves: whoever leaves reads them against the city.
 [...'ST EBBA'].forEach((l,i)=>{const t=PI*(.74-i*.48/6),x=32-2.05*Math.cos(t),y=3.1+1.13*Math.sin(t);g.at(x,y,Z-.02,PI,()=>g.rotate(0,0,0,0,0,(t-PI/2)*.5,()=>engrave(g,l,0,0,0,.3,0xd0a860,.19)))});
 g.turn(32,4.56,Z,[[0,.05],[.08,.07],[.14,.03]],iron,.7,6);g.box(32,5.02,Z,.045,.66,.045,iron,.6);g.box(32,5.1,Z,.36,.045,.045,iron,.6);
 for(const s of [-1,1])g.line(Array.from({length:12},(_,i)=>{const a=i/11*TAU*1.1,p=.3*(1-.75*i/11);return [32+s*(.5-p*Math.cos(a)),4.62+p*Math.sin(a),Z]}),.014,iron,.6,5);
 keep.push([from,g.indices.length]);
}
// ---------------------------------------------------------------- the field
// Graves are kept in cells of about fourteen by nine metres.
export const cell=(x,z)=>'G'+clamp(Math.floor((x-3)/14.5),0,3)+clamp(Math.floor((z-4)/9),0,3);
export function field(put,blocks,lamps,life){
 const r=rnd(1851),fits=ledge(blocks),add=(x,z,a,b,h)=>blocks.push([x-a,z-b,x+a,z+b,h]);
 // Set pieces first.
 put(cell(46.4,9.6),g=>blocks.push(vault(g,46.4,9.6,r)));put(cell(18.35,19.6),g=>blocks.push(angel(g,18.35,19.6,.35,r)));
 for(const [x,z,t] of [[55.4,34.6,0],[25.4,25,.06],[52.6,10.2,PI/2],[8.4,11.6,0]]){if(!fits(x,z,t>1?.62:1.08,t>1?1.08:.62,.6))continue;put(cell(x,z),(g,_,fine)=>blocks.push(table(g,fine,x,z,t,r)))}
 for(const [k,x,z,s] of [['wheel',23.6,33.9,1.25],['wheel',41.6,25,1.15],['wheel',5.4,18.6,1.3],['obelisk',58.6,33.4,1.2],['obelisk',54.4,14.8,1.35],['obelisk',11.8,8.3,1.3],['urn',38.2,34.6,1.05],['urn',21.2,24.7,1],['urn',12.4,16.6,1.05],['cross',26.8,35.6,1.05],['cross',37.4,24.9,1.1],['cross',49.4,34.2,1.1],['cross',19.6,8.6,1.1],['cross',42.6,14.4,1.05],['wheel',45.4,37.2,1.1],['cross',14.4,13.2,1]])if(fits(x,z,.42,.34,.55)){put(cell(x,z),(g,_,fine)=>grave(g,fine,x,z,k,r,s,(r()-.5)*.3));add(x,z,.42*s,.32*s,2)}
 // Then the rows. They were straight once.
 const kinds=['round','round','pointed','shoulder','ogee','square','scroll','round','shoulder','pointed','stump','wood','cross'];
 for(let z=6.3,j=0;z<38.8;z+=2.15,j++)for(let x=4.4+(j%2)*.8;x<60.6;x+=1.62){
  const X=x+(r()-.5)*.62,Z=z+(r()-.5)*.5;if(X>4&&X<18.8&&Z>20.4&&Z<27.4||r()<.24||!fits(X,Z,.4,.2,.62))continue;
  const kind=kinds[Math.floor(r()*kinds.length)],size=.82+r()*.4,kerb=r()<.14&&fits(X,Z+1,.5,1.1,.5);
  put(cell(X,Z),(g,_,fine)=>{grave(g,fine,X,Z,kind,r,size,(r()-.5)*.26);if(kerb){plot(g,X,Z+.14,.84,1.75,r,0x6b7478);wreath(fine,X,.1,Z+.7,.2,r)}else if(r()<.13)wreath(fine,X+(r()-.5)*.3,.02,Z+.35,.16,r)});
  add(X,Z,.36*size,.17*size,.9*size);if(kerb)blocks.push([X-.5,Z,X+.5,Z+2,.3]);
 }
}
