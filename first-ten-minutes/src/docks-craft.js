// Brick, timber and iron for the canal docks: warehouses with gates and loading
// doors, the harbour crane, the coal barge, jetties and what lies on a quay.
// All of it is written into the buffers of a Stone from crypt-craft.js.
import {PI,TAU,rnd,tint,clamp} from './carve.js';
import {iron,brass,granite} from './iron.js';
import {SHOPS,ROOMS} from './relief.js';
import {COURSE} from './crypt-craft.js';
const {sin,cos,sqrt,abs,max,min,floor,round,hypot}=Math;
export const timber=0x5d4a39,wet=0x44382e,rope=0x8a7450,slate=0x28313e,rust=0x6a4a36,ashlar=0x77818f,quay=0x67707d;
const asleep=0x0b1016;
// Boards side by side, each with its own weathering. Faces +z, from x0 to x1.
export function boards(g,x0,x1,y0,y1,z,c,{w=.2,d=.05,gap=.012,uneven=.0}={}){
 const n=max(1,round((x1-x0)/w)),q=(x1-x0)/n;
 for(let i=0;i<n;i++){const top=y1-uneven*g.r();g.box(x0+(i+.5)*q,(y0+top)/2,z+(g.r()-.5)*.012,q-gap,top-y0,d,tint(c,.68+g.r()*.55),-2)}
}
// A squared beam between two points, with worn ends. up is the direction of its height.
export function beam(g,a,b,w,h,c=timber){
 const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=hypot(dx,dy,dz),turn=Math.atan2(dx,dz),nod=-Math.atan2(dy,hypot(dx,dz));
 g.rotate((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,nod,turn,0,()=>g.box(0,0,0,w,h,l,tint(c,.8+g.r()*.4),-2));
}
export const bolt=(g,x,y,z,r=.022,c=iron)=>g.rotate(x,y,z,PI/2,0,0,()=>g.post(0,-.004,0,r,.022,c,.6,6,r*.7));
// A rope or chain that hangs between two points.
export function slack(g,a,b,sag,{r=.022,c=rope,n=9,links=false,k=0}={}){
 let p=a;for(let i=1;i<=n;i++){const t=i/n,q=a.map((v,j)=>v+(b[j]-v)*t);q[1]-=sag*4*t*(1-t);g.rod(p,q,links&&i%2?r*.6:r,tint(c,i%2?.85:1.1),k,links?4:5);p=q}
}
export function bollard(g,x,z,{note=false}={}){
 g.turn(x,0,z,[[0,.33,.33,.6],[.05,.33],[.09,.27],[.14,.2],[.44,.17],[.52,.2],[.56,.28],[.64,.31],[.7,.27],[.74,.12],[.75,0]],0x2a343b,.55,14,0,true);
 for(let i=0;i<6;i++){const a=i*TAU/6;g.post(x+.29*sin(a),.045,z+.29*cos(a),.026,.03,rust,.4,6)}
 for(let i=0;i<3;i++)g.rotate(x,.24+i*.052,z,PI/2,i,0,()=>g.ring(0,0,0,.215,.027,rope,0,14));
}
// Round-headed window in a dressed frame that stands out of the wall.
export function archWindow(g,x,y,w,h,{light=0,room=0,c=ashlar,bars=3,deep=.1}={}){
 const s=y+h-w/2,R=w/2;
 g.box(x,y+h/2-.1,-.04,w+.16,h+.02,.14,0x11171d);
 g.face([x-R,y,.036],[x+R,y,.036],[x+R,s+R*.98,.036],[x-R,s+R*.98,.036],0x000000,0);
 // The painted room behind the glass, cut to the round head in strips.
 const col=light?tint(0xffd9a8,light):tint(asleep,1+g.r()),cell=10+SHOPS+room%ROOMS,i0=g.pos.length/3,n=8;
 for(let i=0;i<=n;i++){const u=i/n,X=x-R+w*u,Y=s+sqrt(max(0,R*R-(X-x)**2));for(const v of [0,1])g.vertex(X,v?Y:y,.04,0,0,1,col,cell,u,v?(Y-y)/h:0);if(i){const a=i0+i*2;g.indices.push(a-2,a,a+1,a-2,a+1,a-1)}}
 for(let i=1;i<bars;i++){const X=x-R+w*i/bars;g.box(X,(y+s+sqrt(max(0,R*R-(X-x)**2)))/2,.055,.035,s+sqrt(max(0,R*R-(X-x)**2))-y,.03,0x1b2328,.3)}
 for(let Y=y+.42;Y<s+.1;Y+=.42)g.box(x,Y,.057,w,.03,.03,0x1b2328,.3);
 g.jambs(x,R,s,y,c,.2,.09);g.arch(x,s,.05,R,R,.24,.2,9,c,{key:.05});
 g.block(x,y-.09,.09,w+.62,.17,.34,c);
}
// One leaf of such a gate around its hinge at x 0. s is the side the hinge is on.
export function leaf(g,s,w,y,c=0x57412f){
 const top=X=>y+sqrt(max(0,w*w-X*X)),m=round(w/.19);
 for(let i=0;i<m;i++){const u=(i+.5)/m*w,h=top(w-u)-.05;g.box(-s*u,h/2+.03,(g.r()-.5)*.012,w/m-.012,h-.02,.07,tint(c,.66+g.r()*.6),-2)}
 // Straps that taper towards the middle, with their nails.
 for(const Y of [.42,1.5,y+.32]){const l=w*.9;g.face([-s*.02,Y-.065,.05],[-s*l,Y-.03,.05],[-s*l,Y+.03,.05],[-s*.02,Y+.065,.05],0x2b3338,.55,{to:[0,0,1]});g.face([-s*.02,Y-.065,.036],[-s*l,Y-.03,.036],[-s*l,Y-.03,.05],[-s*.02,Y-.065,.05],0x12171a,.3,{to:[0,-1,0]});g.ball(-s*l,Y,.045,.05,0x2b3338,.55,7,.05,.02);for(let i=0;i<6;i++)bolt(g,-s*(.12+i*l*.16),Y,.05,.02,rust)}
 g.box(-s*w*.5,1.02,.045,w*.94,.16,.03,tint(c,1.15),-2);g.box(-s*w*.5,.14,.045,w*.94,.22,.03,tint(c,.9),-2);
 g.rotate(-s*w*.5,.62,.044,0,0,s*.72,()=>g.box(0,0,0,.14,w*1.02,.026,tint(c,1.05),-2));
 g.ring(-s*(w-.2),1.16,.1,.095,.016,brass,.75,14);g.ball(-s*(w-.2),1.26,.07,.03,brass,.7,7);
}
// Two heavy leaves with iron straps under a round arch. The wall has the hole.
export function gate(g,x,w,y,{c=0x57412f,ajar=0,leaves=true}={}){
  g.sheet(16,2,(u,v)=>{const all=2*y+PI*w,s=u*all,a=s-y;if(a<0)return [x+w,s,-.34*v];if(a>PI*w)return [x-w,y-(a-PI*w),-.34*v];return [x+w*cos(a/w),y+w*sin(a/w),-.34*v]},ashlar,-1,{uv:(u,v)=>[v*.34*COURSE,u*(2*y+PI*w)*COURSE],ao:(u,v)=>.9-.5*v});
 if(leaves)for(const s of [-1,1])g.at(x+s*w,0,-.3,-s*ajar,()=>leaf(g,s,w,y,c));
 if(leaves&&!ajar)g.box(x,(y+w)/2,-.262,.05,y+w-.1,.03,tint(c,.55),-2);
}
// Loading doors above each other under a jib: iron beam, wheel, chain and hook.
export function loading(g,x,rows,top,{open=-1,c=0x4c4335,hook=1.8,out=1.6}={}){
 for(const [i,y] of rows.entries()){
  g.box(x,y+1.05,0,1.72,2.24,.1,0x0a0e12);
  for(const s of [-1,1]){
   if(i===open)g.at(x+s*.8,0,.06,s*2.2,()=>boards(g,s>0?-.76:0,s>0?0:.76,y,y+2.1,0,c,{w:.19}));
   else{boards(g,s>0?x:x-.8,s>0?x+.8:x,y,y+2.1,.07,c,{w:.2});for(const Y of [y+.35,y+1.7]){g.box(x+s*.42,Y,.105,.66,.07,.02,0x2b3338,.5);bolt(g,x+s*.68,Y,.115);bolt(g,x+s*.2,Y,.115)}}
   g.block(x+s*1.0,y+1.05,.05,.26,2.3,.2,ashlar);
  }
  g.block(x,y+2.24,.06,2.26,.22,.26,ashlar);g.block(x,y-.07,.12,2.2,.16,.42,ashlar);
  if(i===open)g.box(x,y+1.05,-.03,1.6,2.05,.02,0x9a5a22,1.25);
 }
 // The jib with its little roof.
 beam(g,[x,top,-.3],[x,top,out+.25],.2,.26,wet);for(const s of [-1,1])beam(g,[x+s*.42,top-.75,.05],[x+s*.05,top-.12,out*.7],.1,.12,timber);
 g.rotate(x-.36,top+.38,out*.45,0,0,.6,()=>g.box(0,0,0,.92,.05,out+.7,slate,.1));g.rotate(x+.36,top+.38,out*.45,0,0,-.6,()=>g.box(0,0,0,.92,.05,out+.7,slate,.1));
 pulley(g,x,top-.32,out,.15);chain(g,x,top-.46,top-hook,out);hookAt(g,x,top-hook,out,.8);
}
export function pulley(g,x,y,z,r=.16,c=0x353f45){
 for(const d of [-1,1])g.at(x+d*.055,y,z,PI/2,()=>g.rotate(0,0,0,PI/2,0,0,()=>g.post(0,-.012,0,r*1.18,.024,c,.55,12)));
 g.at(x,y,z,PI/2,()=>{g.ring(0,0,0,r*.8,r*.2,rust,.45,12)});g.rod([x-.1,y,z],[x+.1,y,z],.03,brass,.7,7);
 for(const d of [-1,1])g.box(x+d*.06,y+r*.9,z,.02,r*1.6,.06,c,.5);
}
export function chain(g,x,y0,y1,z,s=.09,c=0x39434a){
 const n=max(2,round((y0-y1)/(s*1.35))),q=(y0-y1)/n;
 for(let i=0;i<n;i++)g.at(x,y1+(i+.5)*q,z,i%2*PI/2+.2,()=>{for(const d of [-1,1])g.rod([d*s*.26,-q*.6,0],[d*s*.26,q*.6,0],s*.13,tint(c,.8+g.r()*.5),.6,4);g.box(0,q*.62,0,s*.7,s*.24,s*.24,c,.6)});
}
export function hookAt(g,x,y,z,s=1){
 g.at(x,y,z,.35,()=>{
  g.turn(0,-.2*s,0,[[0,.035*s],[.05*s,.1*s],[.16*s,.12*s],[.2*s,.05*s]],0x39434a,.6,9);
  const p=[];for(let i=0;i<=11;i++){const a=PI*.5-i*PI*1.42/11;p.push([.17*s*cos(a)-.02*s,-.46*s+.17*s*sin(a),0])}
  g.rod([0,-.2*s,0],[-.02*s,-.29*s,0],.034*s,0x4a4f50,.7,7);for(let i=1;i<p.length;i++)g.rod(p[i-1],p[i],(.048-.0022*i)*s,0x4a4f50,.75,7,(.046-.0022*i)*s);
 });
}
// The front of a warehouse, facing +z. gate: {x, w, y}. rows: heights of the window sills.
export function front(g,t,w,h,p,{brick=0x86685c,trim=ashlar,door=null,rows=[],cols=[],lit=0,load=null,seed=1,depth=13,leaf:wood,leaves=true,eye=true,plain=false,low=null}={}){
 const r=rnd(seed*771+5),X=w/2,top=x=>h+p*(1-abs(x)/X);
 // Wall in two builders: g is mirrored in the wet ground and throws the shadow, t has the trim.
 g.wall(-X,X,top,brick,{hole:door&&{x:door.x,w:door.w,y:door.y},seed});
 for(const s of [-1,1])g.face([s*X,0,0],[s*X,0,-depth],[s*X,h,-depth],[s*X,h,0],tint(brick,.8),-1,{to:[s,0,0],uv:[[0,0],[depth*.95,0],[depth*.95,h*.95],[0,h*.95]]});
 for(const s of [-1,1]){const n=hypot(X,p);g.face([s*(X+.25),h-p*.25/X+.04,.02],[0,h+p+.04,.02],[0,h+p+.04,-depth],[s*(X+.25),h-p*.25/X+.04,-depth],slate,.12,{to:[s*p/n,X/n,0]});for(let i=1;i<6;i++){const u=i/6;t.rotate(s*(X+.2)*u,h+p*(1-u)+.06,-depth*.25,0,0,-s*Math.atan2(p,X),()=>t.box(0,0,0,.05,.03,depth*.5,tint(slate,1.5),.2))}}
 if(plain){for(const y of rows)for(const x of cols)t.at(x,0,.02,0,()=>{const on=r()<lit;t.box(0,y+.9,.02,1.1,1.8,.08,0x11171d);t.box(0,y+.9,.07,.95,1.62,.02,on?0xb4641f:0x18212b,on?1.5:.3);t.box(0,y+.9,.085,.05,1.62,.02,0x11171d);t.box(0,y+.9,.085,.95,.05,.02,0x11171d);t.box(0,y-.05,.08,1.3,.14,.2,trim)});return}
 // Stone foot, corner stones, bands and the coping of the gable.
 const clear=x=>!door||abs(x-door.x)>door.w+.42;
 for(let j=0;j<2;j++)for(let x=-X+(j?.0:.45);x<X-.1;x+=.9){const q=min(.9,X-x);if(clear(x+q/2)&&clear(x)&&clear(x+q))t.block(x+q/2,.21+j*.42,.05,q-.02,.4,.2,tint(trim,.62+r()*.4))}
 for(const s of [-1,1])for(let i=0,y=.86;y<h-.4;i++,y+=.42)t.block(s*(X-(i%2?.24:.36)),y+.2,.045,i%2?.48:.72,.4,.15,tint(trim,.72+r()*.42));
 for(const y of [4.15,h-.12]){for(let x=-X;x<X-.05;x+=1.1)t.block(x+min(.55,(X-x)/2),y,.07,min(1.09,X-x),.2,.24,tint(trim,.8+r()*.3));t.box(0,y+.13,.11,w,.05,.3,tint(trim,.95),.06);if(y>5&&load)for(let i=0;i<w/.5;i++)t.box(-X+.25+i*.5,y-.2,.08,.2,.2,.16,tint(brick,.9),-1)}
 for(const s of [-1,1])for(let i=0;i<8;i++)t.rotate(s*X*(1-(i+.5)/8),h+p*(i+.5)/8+.07,.03,0,0,-s*Math.atan2(p,X),()=>t.block(0,0,0,hypot(X,p)/8-.02,.2,.5,tint(trim,.75+r()*.35)));
 t.block(0,h+p+.2,.04,.66,.5,.56,trim);t.ball(0,h+p+.62,.0,.2,trim,.1,9);
 for(const y of rows)for(const x of cols){if(load&&abs(x-load.x)<1.8)continue;archWindow(t,x,y,1.25,2.05,{light:r()<lit?.75+r()*.5:0,room:floor(r()*16),c:trim})}
 if(low)for(const x of low)archWindow(t,x,1.35,1.3,2.0,{light:r()<lit*1.4?.9:0,room:floor(r()*16),c:trim});
 // An iron rose in the gable lets the loft breathe.
 if(eye&&p>1.6){t.at(0,h+p*.36,.05,0,()=>{for(let i=0;i<12;i++)t.rotate(0,0,0,0,0,i*TAU/12,()=>t.block(0,.66,0,.33,.22,.18,tint(trim,.85+r()*.3)));t.rotate(0,0,-.02,PI/2,0,0,()=>t.post(0,-.01,0,.56,.03,0x0d1318,.1,18));t.ring(0,0,.03,.5,.03,iron,.5,18);t.ring(0,0,.03,.2,.022,iron,.5,10);for(let i=0;i<8;i++){const a=i*PI/4;t.rod([.2*cos(a),.2*sin(a),.03],[.5*cos(a),.5*sin(a),.03],.018,iron,.5,4)}})}
 if(door){gate(t,door.x,door.w,door.y,{c:wood,leaves});t.jambs(door.x,door.w,door.y,0,trim,.42,.12);t.arch(door.x,door.y,.05,door.w,door.w,.44,.3,13,trim,{key:.1,rough:.03});
  for(const s of [-1,1])t.block(door.x+s*(door.w+.2),.2,.2,.4,.42,.4,tint(trim,.9));t.box(door.x,.025,.12,door.w*2,.05,.5,tint(trim,.7),.1)}
 if(load)loading(t,load.x,load.rows,load.top,load);
 // Rain pipe and wall anchors.
 t.post(-X+.9,0,.16,.06,h-.3,iron,.55,8);for(let y=.9;y<h;y+=2.2)t.post(-X+.9,y,.16,.08,.07,rust,.5,8);
 for(const y of [4.55,h-.7])for(let x=-X+2;x<X-1;x+=3.1)if(!load||abs(x-load.x)>1.4)t.at(x,y,.03,0,()=>{for(const s of [-1,1])t.rotate(0,0,0,0,0,s*PI/4,()=>t.box(0,0,0,.05,.42,.03,rust,.35));bolt(t,0,0,.02,.05)});
}
// Lean-to roof on struts over the goods beside a gate.
export function canopy(g,x0,x1,y,out){
 const n=round((x1-x0)/1.6),drop=.75,s=hypot(out,drop),nod=Math.atan2(drop,out);
 for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n;beam(g,[x,y,.06],[x,y-drop,out],.11,.13);beam(g,[x,y-1.5,.08],[x,y-drop*.62-.06,out*.62],.1,.11);g.box(x,y-.85,.07,.13,1.75,.1,wet,-2);bolt(g,x,y-1.35,.13)}
 beam(g,[x0-.15,y-drop+.02,out-.06],[x1+.15,y-drop+.02,out-.06],.12,.14);
 // Overlapping boards with a ragged lower edge.
 const m=round((x1-x0+.4)/.24);for(let i=0;i<m;i++){const u=x0-.2+(i+.5)*(x1-x0+.4)/m,l=s+.18+g.r()*.16;g.rotate(u,y+.1,.0,nod,0,0,()=>g.box(0,(i%2)*.018,l/2,.25,.035,l,tint(0x59503f,.62+g.r()*.6),-2))}
 for(const k of [.3,.7])g.rotate((x0+x1)/2,y+.13,0,nod,0,0,()=>g.box(0,.03,s*k,x1-x0+.4,.04,.07,wet,-2));
}
// Harbour crane on a stone drum. The jib points towards +z.
export function crane(g,t){
 const c=0x2d3940,lit=0x46525a;
 g.turn(0,0,0,[[0,1.72,1.72,.5],[.1,1.72],[.62,1.62],[.68,1.78],[.84,1.78],[.86,0]],quay,.06,18);
 for(let i=0;i<14;i++)g.at(0,0,0,(i+.5)*TAU/14,()=>t.block(0,.37,1.6,.68,.44,.2,tint(quay,.85+g.r()*.4)));
 t.turn(0,.86,0,[[0,1.35],[.14,1.35],[.16,1.2],[.16,0]],c,.6,22);for(let i=0;i<22;i++)t.rotate(0,.93,0,0,i*TAU/22,0,()=>t.box(0,0,1.37,.14,.12,.08,lit,.6));
 g.box(0,1.12,-.25,1.5,.22,3.1,c,.5);
 // Two frames carry the winding gear, the counterweight hangs behind.
 for(const s of [-1,1]){
  for(const [a,b] of [[[s*.62,1.2,1.0],[s*.5,3.7,.12]],[[s*.62,1.2,-1.35],[s*.5,3.7,.0]],[[s*.6,2.15,.72],[s*.6,2.15,-.86]],[[s*.62,1.2,1.0],[s*.58,2.15,-.8]]])beamIron(g,a,b,.13,c);
  t.at(s*.72,2.2,-.12,PI/2,()=>t.cog(0,0,0,s>0?.62:.46,s>0?22:16,lit));t.at(s*.72,1.72,.62,PI/2,()=>t.cog(0,0,0,.26,11,0x6e5a3a));
  t.rod([s*.72,2.2,-.12],[s*1.04,2.2,-.12],.03,brass,.7,6);t.rod([s*1.04,2.2,-.12],[s*1.04,1.82,.1],.03,iron,.6,6);t.rod([s*1.0,1.82,.1],[s*1.26,1.82,.1],.03,timber,.2,6);
 }
 t.rotate(0,2.2,-.12,0,0,PI/2,()=>{t.turn(0,-.55,0,[[0,.3],[.04,.3],[.05,.2],[1.05,.2],[1.06,.3],[1.1,.3]],c,.5,12);for(let i=0;i<9;i++)t.turn(0,-.44+i*.09,0,[[0,.2],[.045,.25],[.09,.2]],rust,.4,10)});
 g.box(0,1.75,-1.75,1.3,1.1,.8,0x343f42,.4);for(const y of [1.35,2.15])t.box(0,y,-1.75,1.36,.08,.86,lit,.5);for(const x of [-.5,0,.5])for(const y of [1.35,2.15])bolt(t,x,y,-1.31,.03,rust);
 // Lattice jib of four rails.
 const A=[0,1.7,.75],B=[0,9.4,6.3],at=(u,x,y)=>{const w=(1-u)*.5+.1,k=.12+.34*sin(PI*min(1,u*1.05+.02));return [x*w,A[1]+(B[1]-A[1])*u+y*k*.62,A[2]+(B[2]-A[2])*u-y*k*.78]},n=11;
 for(const x of [-1,1])for(const y of [-1,1])for(let i=0;i<n;i++)g.rod(at(i/n,x,y),at((i+1)/n,x,y),.045,c,.55,5);
 for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n,f=i%2?1:-1;for(const x of [-1,1])t.rod(at(a,x,f),at(b,x,-f),.024,lit,.5,4);for(const y of [-1,1])t.rod(at(a,f,y),at(b,-f,y),.022,lit,.5,4);t.rod(at(b,-1,1),at(b,1,1),.022,lit,.5,4);t.rod(at(b,-1,-1),at(b,1,-1),.022,lit,.5,4)}
 for(const x of [-1,1]){t.rod([x*.5,3.7,.06],[x*.1,B[1]+.1,B[2]],.022,0x59605f,.5,5);t.rod([x*.5,3.7,.06],[x*.5,1.8,-2.0],.022,0x59605f,.5,5)}
 g.rod([-.62,3.72,.06],[.62,3.72,.06],.07,lit,.6,8);t.ball(0,3.72,.06,.12,brass,.6,8);
 pulley(t,0,B[1]+.02,B[2]+.1,.24);t.rod([0,2.42,.08],[0,B[1]+.22,B[2]-.02],.016,0x6d6350,.1,4);
}
export function beamIron(g,a,b,w,c){const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=hypot(dx,dy,dz);g.rotate((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,-Math.atan2(dy,hypot(dx,dz)),Math.atan2(dx,dz),0,()=>{g.box(0,0,0,w,.035,l,c,.55);g.box(0,0,0,.035,w,l,c,.55)})}
// What hangs from the crane, around its own origin at the wheel.
export function tackle(g,l){chain(g,0,-.2,-l+.5,0,.1);pulley(g,0,-l+.3,0,.17);hookAt(g,0,-l+.1,0,1.5)}
// Coal barge, bow towards -x. y 0 is the water line.
export function barge(g,t,L=12,W=3.3){
 const X=L/2,wide=u=>W/2*clamp(1-Math.pow(max(0,-u-.52)/.48,2.2),.05,1)*clamp(1-Math.pow(max(0,u-.78)/.22,2)*.35,0,1),deck=u=>.86+.5*Math.pow(max(0,-u-.3)/.7,2)+.12*max(0,u)**2,hull=0x2a2522;
 for(const s of [-1,1]){
  g.sheet(26,3,(u,v)=>{const a=u*2-1,h=deck(a);return [a*X-(a<-.5?(1-v)*-.25*(-a-.5)*2:0),-.5+(h+.5)*v,s*wide(a)*(.8+.2*v**.6)]},(u,v)=>tint(v<.4?0x241d1a:hull,.8+.5*v),.12,{flip:s<0});
  let p=null;for(let i=0;i<=26;i++){const a=i/13-1,q=[a*X,deck(a)+.03,s*(wide(a)+.02)];if(p){t.rod(p,q,.075,0x6b4a30,.1,6);t.rod([p[0],p[1]-.26,p[2]],[q[0],q[1]-.26,q[2]],.04,0x54402e,.1,5)}p=q}
  for(const u of [-.55,-.1,.35,.75])t.rotate(u*X,.42,s*(wide(u)+.12),PI/2,0,0,()=>t.ring(0,0,0,.22,.07,0x1c1a18,0,12));
 }
 g.sheet(20,2,(u,v)=>{const a=u*2-1;return [a*X,deck(a)-.12,(1-2*v)*wide(a)*.97]},0x4c3d30,-2,{uv:(u,v)=>[v*.9,u*5],ao:()=>.75});
 g.face([X*.985,-.5,W*.32],[X*.985,-.5,-W*.32],[X*.985,.98,-W*.32],[X*.985,.98,W*.32],hull,.1,{to:[1,0,0]});
 // Hold: coaming, coal, and a tarpaulin over hoops with a wet sheen.
 for(const s of [-1,1])t.box(-.6,1.02,s*1.12,6.4,.42,.09,wet,-2);for(const x of [-3.8,2.6])t.box(x,1.02,0,.09,.42,2.3,wet,-2);
 const r=rnd(55),tarp=(u,v)=>{const a=PI*v,x=-2.2+4.7*u,q=.92+.05*sin(u*PI*5.02)-.09*(1-abs(sin(u*PI*5)))*sin(a),k=1.22;return [x+.1*sin(a*3+u*9)*.3,1.12+q*.98*sin(a)**.72+.02*sin(u*41+v*17),k*cos(a)*(1+.04*sin(u*23+v*9))]};
 g.sheet(34,12,tarp,(u,v)=>tint(0x6a6048,.78+.2*sin(u*31+v*5)*.5+.2*v*(1-v)),.16,{ao:(u,v)=>.6+.5*sin(PI*v)});
 for(const u of [.0,.2,.4,.6,.8,1]){let p=null;for(let i=0;i<=12;i++){const q=tarp(u,i/12);q[1]+=.015;if(p)t.rod(p,q,.018,rope,0,4);p=q}}
 for(let i=0;i<46;i++){const x=-3.7+r()*1.5,z=(r()-.5)*2,s=.1+r()*.14;t.rotate(x,1.02+.3*(1-abs(z))*r(),z,r()*3,r()*3,0,()=>t.ball(0,0,0,s,0x15181c,.5,5,s*.7,s*.85))}
 // Cabin with two lit panes, funnel, tiller.
 g.at(4.1,.78,0,0,()=>t.at(4.1,.78,0,0,()=>{
  g.box(0,.66,0,2.5,1.32,2.1,0x4e3524,-2);for(const s of [-1,1]){for(let i=0;i<9;i++)t.box(-1.12+i*.28,.62,s*1.065,.25,1.18,.03,tint(0x5c3f2a,.75+r()*.5),-2);for(const x of [-.6,.55]){t.at(x,.78,s*1.085,s>0?0:PI,()=>{t.box(0,0,0,.52,.42,.04,brass,.6);t.box(0,0,.02,.42,.32,.03,0xffa447,2.1);t.box(0,0,.045,.03,.32,.02,0x3a2a1a);t.box(0,0,.045,.42,.03,.02,0x3a2a1a)})}}
  t.box(-1.265,.6,.35,.03,1.1,.62,0x6d2f24,.2);t.box(-1.285,.85,.35,.02,.3,.36,0xffa447,1.7);
  g.sheet(6,6,(u,v)=>[-1.42+2.84*u,1.34+.16*sin(PI*v),1.2-2.4*v],0x3c4a4c,.25,{});for(const s of [-1,1])t.box(0,1.33,s*1.2,2.84,.07,.05,0x6b4a30,-2);
  t.turn(.65,1.45,.2,[[0,.2],[.06,.2],[.08,.15],[1.05,.15],[1.05,.19],[1.12,.19],[1.12,.11],[.9,.1]],0x232b30,.45,12);for(const y of [.55,.98])t.post(.65,1.45+y,.2,.158,.05,brass,.7,12);
  t.rod([1.5,1.0,0],[2.0,1.25,.1],.05,timber,0,6);
 }));
 t.rod([-4.7,1.2,0],[-4.7,1.75,0],.07,wet,0,8);t.rod([-4.95,1.55,0],[-4.45,1.55,0],.045,iron,.5,6);
 t.rod([-5.3,1.4,0],[-5.3,2.5,0],.035,timber,0,6);
}
// Jetty on driven piles, from z 0 to z = l, top at y 0. drop is the water level.
export function jetty(g,t,w,l,drop){
 const X=w/2,n=round(l/.23);
 for(let i=0;i<n;i++){const z=(i+.5)*l/n,skew=(g.r()-.5)*.014,e=g.r()*.07;g.rotate(0,-.045-g.r()*.012,z,0,skew,(g.r()-.5)*.004,()=>g.box(e-.03,0,0,w+.12-e,.07,l/n-.014-g.r()*.01,tint(0x5f564b,.58+g.r()*.62),-2));for(const s of [-1,1])if(g.r()<.8)t.post(s*(X-.28),-.014,z+(g.r()-.5)*.04,.014,.008,0x1a1c1d,.4,5)}
 for(const s of [-1,0,1])beam(t,[s*(X-.3),-.22,0],[s*(X-.3),-.22,l+.1],.2,.26,wet);
 for(const s of [-1,1])beam(t,[s*(X-.03),.09,.25],[s*(X-.03),.09,l-.05],.17,.17,0x54493d);
 beam(t,[-X+.1,.09,l-.02],[X-.1,.09,l-.02],.17,.17,0x54493d);
 for(let i=0;i<=3;i++){const z=.4+(l-.55)*i/3;for(const s of [-1,1]){
   const up=i===0||i===3?1.02:.5,x=s*(X+.14),c=tint(0x4e4338,.8+g.r()*.4);
   g.turn(x,-2.4,z,[[0,.19],[2.4+up-.05,.155],[2.4+up,.12],[2.4+up,0]],c,-2,9);t.post(x,drop-.1,z,.195,.5,0x24301f,.35,9,.175,false);
   for(const y of [up-.2,up-.28])t.rotate(x,y,z,PI/2,0,0,()=>t.ring(0,0,0,.162,.02,rope,0,10));
   if(i<3){const Z=z+(l-.55)/3;beam(t,[x,-.35,z],[x,drop-.05,Z],.09,.14,wet)}}
  beam(t,[-X-.1,-.42,z],[X+.1,-.42,z],.2,.24,wet);beam(t,[-X,-.5,z+.1],[X,drop,z+.1],.09,.14,wet)}
 for(const s of [-1,1])for(let i=0;i<3;i++){const a=.4+(l-.55)*i/3,b=.4+(l-.55)*(i+1)/3,h=k=>k===0||k===3?.8:.36;slack(t,[s*(X+.14),h(i),a],[s*(X+.14),h(i+1),b],.16,{r:.02,n:7})}
}
export function ladder(g,x,z,y0,y1){for(const s of [-1,1])g.rod([x+s*.2,y0,z],[x+s*.2,y1,z],.022,rust,.4,5);for(let y=y0+.15;y<y1;y+=.27)g.rod([x-.2,y,z],[x+.2,y,z],.017,rust,.4,4)}
// ---- goods ----
export function basket(g,x,y,z,r,h,fish=0,c=0x8a6f48){
 for(let j=0;j<4;j++)g.turn(x,y+j*h/4,z,[[0,r*(.8+.05*j)],[h/8,r*(.86+.05*j)],[h/4,r*(.85+.05*j)]],tint(c,j%2?.75:1),.05,12,j*.26);
 g.rotate(x,y+h,z,PI/2,0,0,()=>g.ring(0,0,0,r,.024,c,0,14));g.post(x,y+h*.7,z,r*.9,.01,0x20262a,.3,12);
 for(let i=0;i<fish;i++){const a=g.r()*TAU,q=sqrt(g.r())*r*.62;herring(g,x+q*sin(a),y+h*.78+g.r()*.09,z+q*cos(a),g.r()*TAU,.8+g.r()*.4)}
}
export function herring(g,x,y,z,turn,s=1){
 g.rotate(x,y,z,(g.r()-.5)*.4,turn,(g.r()-.5)*.5,()=>{const c=tint(0x8fa6b4,.75+g.r()*.5);g.ball(0,0,0,.034*s,c,.75,6,.028*s,.14*s);g.face([0,-.004,-.12*s],[.045*s,0,-.2*s],[0,.004,-.17*s],[-.045*s,0,-.2*s],tint(c,.7),.4,{to:[0,1,0]});g.ball(.018*s,.012*s,.1*s,.006*s,0x101214,.5,4)});
}
export function trough(g,x,y,z,turn,fish=9){
 g.at(x,y,z,turn,()=>{g.box(0,.03,0,.92,.05,.58,wet,-2);for(const s of [-1,1]){for(let j=0;j<2;j++){g.box(0,.1+j*.12,s*.29,.94,.1,.035,tint(0x7a6348,.75+g.r()*.5),-2);g.box(s*.46,.1+j*.12,0,.035,.1,.58,tint(0x7a6348,.75+g.r()*.5),-2)}}
  g.box(0,.17,0,.86,.02,.52,0x9db0bb,.35);for(let i=0;i<fish;i++)herring(g,-.36+i*.09,.2+(i%2)*.02,(g.r()-.5)*.12,.1*(g.r()-.5)+(i%2?0:PI),1.05)});
}
export function stall(g,t){
 // Trestle table with a sloped board, awning on four poles. Front towards +z.
 for(const x of [-1.25,1.25]){for(const z of [-.5,.5])g.box(x,.4,z,.1,.8,.1,timber,-2);g.box(x,.42,0,.08,.08,1.0,wet,-2)}
 g.rotate(0,.86,0,.12,0,0,()=>{for(let i=0;i<6;i++)g.box(0,0,-.55+i*.22,2.9,.055,.21,tint(0x7b6a55,.75+g.r()*.45),-2);t.box(0,.05,.67,2.9,.13,.04,wet,-2);
  for(const x of [-.98,0,.98])trough(t,x,.03,.05,0,9)});
 for(const x of [-1.5,1.5]){g.rod([x,0,-.75],[x,2.65,-.75],.042,timber,0,7);g.rod([x,0,.8],[x,2.25,.8],.042,timber,0,7);t.rod([x,2.62,-.8],[x,2.22,.95],.03,wet,0,6)}
 const cloth=(u,v)=>[-1.68+3.36*u,2.7-.5*v-.07*sin(PI*v)*(.6+.4*cos(u*PI*8)),-.9+1.95*v];
 for(let i=0;i<9;i++)g.sway((x,y,z)=>[.006,x],()=>g.sheet(3,5,(u,v)=>cloth((i+u)/9,1-v),i%2?0x8d8672:0x2f5a5c,.06,{ao:(u,v)=>.85+.2*v}));
 for(let i=0;i<9;i++)g.sway((x,y)=>[max(0,2.3-y)*.12,x*2],()=>g.sheet(4,2,(u,v)=>{const p=cloth((i+u)/9,1);return [p[0],p[1]-.27*(1-v)*(.35+.65*sin(PI*u)**.5),p[2]+.01]},i%2?0x8d8672:0x2f5a5c,.06,{ao:(u,v)=>.7+.3*v}));
 t.rod([-1.5,2.35,.55],[1.5,2.35,.55],.018,iron,.5,5);for(let i=0;i<6;i++)if(i!==3)t.at(-1.15+i*.44,2.33,.55,0,()=>{t.rod([0,0,0],[0,-.12,0],.006,iron,.5,3);t.rotate(0,-.27,0,PI/2,0,0,()=>herring(t,0,0,0,PI,1.25))});
 // Scales.
 t.at(1.02,.98,-.42,0,()=>{t.turn(0,0,0,[[0,.12],[.04,.1],[.06,.03],[.42,.02]],brass,.8,10);t.rod([-.26,.42,0],[.26,.42,0],.014,brass,.8,5);for(const s of [-1,1]){for(const d of [-1,1])t.rod([s*.26,.42,0],[s*.26+d*.09,.16,0],.004,brass,.6,3);t.turn(s*.26,.13,0,[[0,.03],[.03,.11],[.035,0]],brass,.85,10)}});
}
export function net(g,x0,x1,y,z,h,seed=1){
 // A net hung over a pole to dry.
 const n=round((x1-x0)/.13),m=round(h/.13),p=(i,j)=>[x0+(x1-x0)*i/n+.03*sin(j*.7+i)*j/m,y-.015-h*j/m*(1-.16*sin(PI*i/n*3+seed)),z+.1*sin(i*.55+seed)*j/m+.05];
 g.sway((a,b)=>[max(0,y-b)*.07,a*1.5+seed],()=>{for(let j=0;j<m;j++)for(let i=0;i<=n;i++){if((i+j)%2)continue;if(i<n)g.rod(p(i,j),p(i+1,j+1),.0065,0x75694f,0,3);if(i>0)g.rod(p(i,j),p(i-1,j+1),.0065,0x6a5f48,0,3)}});
 for(let i=0;i<=n;i+=5){const q=p(i,m);g.ball(q[0],q[1],q[2],.05,0x8d6a40,.05,6,.035,.035)}
 for(const x of [x0-.1,x1+.1]){g.rod([x,0,z],[x,y+.1,z],.045,timber,0,7);g.rod([x,0,z+.42],[x,y*.7,z],.03,wet,0,5)}g.rod([x0-.25,y,z],[x1+.25,y,z],.034,timber,0,6);
}
export function anchor(g,s=1){
 g.rod([0,0,0],[0,1.7*s,0],.055*s,0x353d40,.45,8);g.rod([-.5*s,1.42*s,0],[.5*s,1.42*s,0],.045*s,timber,0,7);g.ring(0,1.8*s,0,.12*s,.022*s,0x353d40,.45,10);
 let p=null;for(let i=0;i<=10;i++){const a=PI+PI*i/10,q=[.62*s*cos(a),.42*s+.45*s*sin(a),0];if(p)g.rod(p,q,.05*s,0x353d40,.45,7);p=q}
 for(const d of [-1,1])g.rotate(d*.62*s,.45*s,0,0,0,d*-.5,()=>g.turn(0,0,0,[[-.14*s,.13*s,.03*s],[.02*s,.1*s,.03*s],[.2*s,0,0]],0x353d40,.45,4,PI/4));
}
export function planks(g,x,z,turn,n=4,l=3){g.at(x,0,z,turn,()=>{for(const u of [-l*.36,l*.36])g.box(u,.05,0,.1,.1,.95,wet,-2);for(let j=0;j<n;j++)for(let i=0;i<4;i++)g.box((g.r()-.5)*.16,.13+j*.07,-.34+i*.225,l*(.94+g.r()*.08),.06,.21,tint(0x7c6a50,.7+g.r()*.5),-2)})}
export function coalHeap(g,x,z,rx,rz,h,n,seed){
 const r=rnd(seed);g.sheet(14,5,(u,v)=>{const a=u*TAU,q=1-v;return [x+rx*q*sin(a)*(1+.12*sin(a*3)),h*(1-q*q)*.9*(1+.1*sin(a*5+v*4)),z+rz*q*cos(a)*(1+.12*sin(a*4))]},0x0d1013,.2);
 for(let i=0;i<n;i++){const a=r()*TAU,q=sqrt(r()),s=.05+r()*.09;g.rotate(x+rx*q*sin(a),h*(1-q*q)*.92+s*.2,z+rz*q*cos(a),r()*3,r()*3,0,()=>g.ball(0,0,0,s,tint(0x20252b,.6+r()),.7,4,s*.75,s*.85))}
}
export function winch(g){
 for(const s of [-1,1]){for(const d of [-1,1])g.rod([s*.42,0,d*.42],[s*.42,.92,d*.05],.045,timber,0,6);g.box(s*.42,.05,0,.12,.1,1.1,wet,-2);g.at(s*.55,.78,0,PI/2,()=>g.cog(0,0,0,.27,14,0x46525a));g.rod([s*.6,.78,0],[s*.6,.5,.2*s],.02,iron,.6,5);g.rod([s*.6,.5,.2*s],[s*.8,.5,.2*s],.024,timber,0,5)}
 g.rotate(0,.78,0,0,0,PI/2,()=>{g.turn(0,-.4,0,[[0,.17],[.8,.17]],wet,-2,10);for(let i=0;i<8;i++)g.turn(0,-.34+i*.085,0,[[0,.17],[.042,.215],[.085,.17]],rope,0,10)});
}
// Glowing disc that fades outwards, for lamps too far away to count as lights.
export function spark(g,x,y,z,r,c,to=-1){
 const n=12,i=g.pos.length/3,cc=tint(c,1),o=tint(c,0);g.vertex(x,y,z,0,0,to,cc,0);for(const [q,k] of [[.22,.3],[.5,.07],[1,0]])for(let j=0;j<=n;j++){const a=j*TAU/n;g.vertex(x+r*q*cos(a),y+r*q*sin(a),z,0,0,to,tint(c,k),0)}
 for(let j=0;j<n;j++){g.indices.push(i,i+1+j,i+2+j);for(let k=0;k<2;k++){const a=i+1+k*(n+1)+j,b=a+n+1;g.indices.push(a,b,b+1,a,b+1,a+1)}}
}
export function rowboat(g,L=4.4,W=1.5){
 const wide=u=>W/2*Math.pow(max(0,1-Math.pow(abs(u),2.6)),.7)*(u>.8?1.15:1),h=u=>.4+.22*u*u*u*u;
 for(const s of [-1,1]){
  for(const f of [0,1])g.sheet(16,3,(u,v)=>{const a=u*2-1;return [a*L/2*(.93+.07*v),-.12+(h(a)+.12)*v,s*(wide(a)*(.5+.5*v**.6)-f*.03)]},(u,v)=>tint(f?0x6b4f36:0x3f5558,.65+.4*v),.08,{flip:f?s>0:s<0});
  let p=null;for(let i=0;i<=16;i++){const a=i/8-1,q=[a*L/2,h(a),s*wide(a)];if(p)g.rod(p,q,.035,0x86654a,0,5);p=q}
 }
 g.face([-L*.44,.02,-W*.3],[L*.44,.02,-W*.3],[L*.44,.02,W*.3],[-L*.44,.02,W*.3],0x2e251e,-2,{to:[0,1,0]});
 for(const u of [-.45,.05,.55])g.box(u*L/2,.27,0,.24,.04,wide(u)*1.9,0x86654a,-2);
 for(const s of [-1,1])g.rod([-1.3,.34,s*.28],[1.4,.42,s*.16],.022,0x9a7a55,0,6);
}
// Ivy as in the old picture: folded leaves along a few stems, thick at the foot.
export function ivy(g,x,h,w,seed,n=620){
 const r=rnd(7731+seed*53),greens=[0x35573f,0x416a45,0x2b4a42,0x50693f,0x5c5236];
 for(let j=0;j<4;j++){let p=[x+(r()-.5)*.3,0,.1];for(let k=1;k<6;k++){const q=[x+(r()-.5)*w*.62*(.3+k*.14),h*k/6,.1];g.rod(p,q,.022-.003*k,0x2b231c,0,4);p=q}}
 for(let i=0;i<n;i++){
  const t=Math.pow(r(),1.35),y=.12+t*h,clump=sin(y*1.9+seed)*.5+.5,wide=w*(.13+.27*clump)*(1.15-t*.75),u=x+sin(y*.9+seed*2)*w*.17+(r()-.5+(r()-.5)*.6)*wide,s=.1+r()*.08,deep=r(),c=tint(greens[floor(r()*5)],.55+deep*1.05);
  g.sway(()=>[.012+.02*deep,u*3+y],()=>g.rotate(u,y,.13+deep*.17,-.3-r()*.55,(r()-.5)*1.5,PI+(r()-.5)*1.5,()=>{g.rect([0,-s*.7,.02],[s*.95,-s*.35,-.015],[s*.42,s*.25,-.01],[0,s*1.15,.02],c,.05);g.rect([0,-s*.7,.02],[0,s*1.15,.02],[-s*.42,s*.25,-.01],[-s*.95,-s*.35,-.015],c,.05)}));
 }
}
