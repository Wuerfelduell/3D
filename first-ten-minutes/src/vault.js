// The resonance chamber under the foundry: twelve walls under one dome, horns of
// bronze that listen from the niches, seven small bells on chains, and in the
// north the great bell Miriam Vey has had cast. The floor in front stays empty.
import * as T from 'three';
import {PI,TAU,rnd,tint} from './carve.js';
import {Stone,COURSE,flames,stone,deep,pale,copper,verdigris} from './crypt-craft.js';
import {eyeCircle} from './crypt.js';
import {iron,brass} from './iron.js';
import {quietLife} from './life.js';
import {beam,chain,bolt,timber,wet,rust} from './docks-craft.js';
import {chair,oak,linen} from './warehouse-craft.js';
import {bell,flank,bronze} from './foundry-craft.js';
import {vault as room,ring5} from './plans5.js';
const {sin,cos,sqrt,abs,max,min}=Math;
const {x:CX,z:CZ,r:R}=room,W=R*Math.tan(PI/12),SPRING=4.1,RISE=5.3,BELL=[13,.75,4.9],RAD=1.15,TALL=2.5,PIVOT=3.62,teal=0x5fe0d0;
export function buildVault(material){
 const root=new T.Group(),blocks=[],lamps=[],life=[],r=rnd(903);
 const shell=new Stone(3),north=new Stone(5),west=new Stone(7),east=new Stone(9),south=new Stone(11),wax=new Stone(13),voices=new Stone(15),all=[shell,north,west,east,south,wax,voices];
 const block=(...a)=>blocks.push(a);
 // One of the twelve sides: x along the wall, z towards the middle.
 const side=(k,fn)=>{const a=k*TAU/12,x=CX+R*sin(a),z=CZ-R*cos(a);let i=0;const go=()=>i<all.length?all[i++].at(x,0,z,-a,go):fn();go()};
 const own=k=>k===0||k===1||k===11?north:k<5?east:k>7?west:south,curve=v=>{const a=v*PI/2*.92;return [cos(a),SPRING+RISE*sin(a)]};
 for(let k=0;k<12;k++)side(k,()=>{
  const t=own(k),door=k===6,big=k===0,hole=door?{x:0,w:1.25,y:1.9}:big?{x:0,w:1.7,y:2.1}:{x:0,w:.92,y:1.75};
  shell.wall(-W,W,()=>SPRING,stone,{hole,seed:k*2+1});
  shell.sheet(5,9,(u,v)=>{const [q,y]=curve(v);return [(u*2-1)*W*q,y,R*(1-q)]},deep,-1,{uv:(u,v,p)=>[(p[0]+k*3)*COURSE,v*7.6*COURSE],ao:(u,v)=>(.92-.34*v)*(.72+.28*sin(PI*u))});
  // A rib on every corner, with a shaft below.
  t.rib(Array.from({length:14},(_,i)=>{const [q,y]=curve(i/13);return [W*q,y,R*(1-q)+.02]}),.36,.26,stone);
  t.at(W-.02,0,.06,PI/12,()=>{t.turn(0,0,0,[[0,.34],[.14,.34],[.2,.27],[.28,.29],[.34,.2],[3.6,.18],[3.72,.25],[3.84,.27],[4.02,.38],[4.14,.4],[4.16,0]],pale,.08,10,0,true)});
  t.block(0,SPRING+.02,.05,W*2-.5,.18,.26,tint(pale,.85));t.block(0,.2,.05,W*2-.5,.4,.2,tint(stone,.8));
  t.arch(0,hole.y,.03,hole.w,hole.w,.34,.24,door||big?17:11,pale,{key:.07});t.jambs(0,hole.w,hole.y,door?0:.42,pale,.26,.07);
  if(door){
   // The stairs go up into the dark.
   shell.recess(0,hole.w,hole.y,3.4,deep,{base:0,dark:.12});for(let i=0;i<10;i++)south.block(0,.1+i*.2,-.35-i*.3,hole.w*2-.04,.2+.02*i,.34,tint(pale,.8-.05*i),.05,.01);
  }else{
   shell.recess(0,hole.w,hole.y,big?1.1:.85,deep,{base:.42,seed:k,dark:.3});shell.block(0,.21,.02-.4,hole.w*2+.02,.42,.9,tint(stone,.9),.05,.02);
   if(!big)horn(t,k);
  }
  for(let i=0;i<9;i++){const x=(t.r()-.5)*W*1.7,y=.5+t.r()*3.3;if(abs(x)>hole.w+.35||y>hole.y+hole.w+.4)t.chip(x,y,0,.3+t.r()*.3,.17+t.r()*.12,.02+t.r()*.03,tint(stone,.7+t.r()*.45))}
 });
 // A horn of bronze in each niche, open to the room, a glass with a voice below it, and a pipe that leads to the bell.
 function horn(t,k){
  t.rotate(0,1.62,-.62,PI/2-.12,0,0,()=>{t.turn(0,0,0,[[0,.06],[.18,.08],[.36,.15],[.5,.27],[.58,.42],[.6,.5],[.61,.52],[.59,.5],[.5,.27],[.3,.1],[.2,0]].map(([a,b],i)=>[a,b,b,i>6?.42:1]),tint(k%3?bronze:verdigris,1.05),.72,18,0,true)});
  t.pipe([[0,1.6,-.62],[0,1.0,-.62],[.5,.9,-.5],[.62,.62,-.2],[.62,.62,.2],[1.3,.62,.2],[W-.35,.62,.2]],.045,{col:k%2?copper:verdigris});
  // Bell jar on a brass foot.
  const x=-.45;t.turn(x,.42,-.2,[[0,.17],[.03,.17],[.06,.13],[.08,.13]],brass,.8,12);t.turn(x,.86,-.2,[[0,.02],[.03,.035],[.06,.012],[.07,0]],brass,.8,8);
  voices.turn(x,.5,-.2,[[0,.105],[.2,.105],[.29,.085],[.34,.04],[.36,0]],tint(0x49d8c6,.5),1.9,12,0,true);voices.ball(x,.63,-.2,.05,0xc8fff4,3.2,8,.075);
  if(k%2)wax.cluster(.42,.42,-.12,4,.13,{tall:.26});
 }
 // --- North: the great bell in its frame, the wall behind it full of pipes ---
 side(0,()=>{
  for(let i=0;i<9;i++){const x=(i-4)*.36,h=2.0+.32*(4-abs(i-4)),q=.12-.006*abs(i-4);north.turn(x,.42,-.55,[[0,.03],[.3,q],[h,q],[h,q*1.14],[h+.05,q*1.14],[h+.05,q*.8],[h-.05,q*.78,q*.78,.25]],tint(i%3===1?verdigris:copper,.8+north.r()*.4),.74,10);north.face([x-q*.6,.82,-.55+q*1.02],[x+q*.6,.82,-.55+q*1.02],[x+q*.6,.9,-.55+q*1.02],[x-q*.6,.9,-.55+q*1.02],0x080a0a,.1)}
  north.box(0,1.9,-.38,3.3,.06,.04,brass,.7);
 });
 const [bx,by,bz]=BELL;
 for(const s of [-1,1]){const x=bx+s*1.75;for(let i=0;i<8;i++)north.block(x,.24+i*.46,bz,i%2?.62:.56,.45,i%2?.7:.76,tint(pale,.7+north.r()*.4));north.block(x,3.94,bz,.78,.2,.92,pale);north.block(x,.06,bz,.9,.14,1.05,pale);
  north.pipe([[x+s*.2,.62,bz-.55],[x+s*.42,.62,bz],[x+s*.42,2.2,bz],[x+s*.1,2.55,bz+.42]],.05);north.gauge(x+s*.0,1.5,bz+.36,.12);wax.cluster(x,.0,bz+.72,5,.17,{tall:.3})}
 beam(north,[bx-2.25,4.22,bz],[bx+2.25,4.22,bz],.42,.4,timber);beam(north,[bx-2.1,4.52,bz],[bx+2.1,4.52,bz],.3,.22,wet);for(const s of [-1,1])for(const u of [.4,1.3])north.box(bx+s*u,4.3,bz,.1,.7,.5,0x2b3338,.5);
 for(const s of [-1,1])beam(north,[bx+s*1.75,4.4,bz],[bx+s*1.75,4.4,bz-3],.24,.26,timber);
 north.turn(bx,0,bz,[[0,1.62],[.1,1.62],[.14,1.5],[.2,1.5],[.2,1.2],[.02,1.05],[.02,0]],tint(pale,.8),.06,24);
 for(let i=0;i<12;i++){const a=i*TAU/12+.13;north.at(bx+1.56*sin(a),.145,bz+1.56*cos(a),a,()=>{north.box(0,0,0,.05,.012,.08,brass,.8);north.box(.03,0,.03,.09,.012,.02,brass,.8)})}
 block(bx-2.2,bz-1.6,bx-1.3,bz+.5,4);block(bx+1.3,bz-1.6,bx+2.2,bz+.5,4);block(bx-1.6,bz-1.6,bx+1.6,bz+1.45,3,'glocke5');
 // The bell swings on its own.
 const big=new Stone(21),swing=new T.Group(),c=0x7a5230,Y=by-PIVOT;
 bell(big,0,Y,0,RAD,TALL,{col:c,k:.74,sides:36,clapper:true});big.box(0,-.05,0,.9,.22,.3,iron,.6);for(const s of [-1,1]){big.rod([s*.3,-.1,0],[s*.16,-.42,0],.04,iron,.6,6);big.rod([s*.45,0,0],[s*.62,0,0],.06,iron,.6,8)}
 // The eye on its flank, and seven names round the lip.
 const on=(a,v,out=.01)=>{const q=flank(v)*RAD+out;return [q*sin(a),Y+v*TALL,q*cos(a)]},draw=(f,n,w,g=big,col=tint(c,1.75),k=.8)=>{let p;for(let i=0;i<=n;i++){const [a,v]=f(i/n),q=on(a,v,.012);if(p)g.rod(p,q,w,col,k,4);p=q}};
 for(const s of [-1,1])draw(u=>[(u-.5)*1.15,.46+s*.09*(1-abs(u*2-1)**1.9)],16,.012);draw(u=>[.2*sin(u*TAU),.46+.062*cos(u*TAU)],14,.011);draw(u=>[.07*sin(u*TAU),.46+.022*cos(u*TAU)],8,.014);
 for(let i=0;i<8;i++){const a=(i-3.5)*.13;draw(u=>[a*(1+.12*u),.46+.1*(1-abs(i-3.5)/6)+.05*u],1,.008);if(i%2)draw(u=>[a*(1+.12*u),.46-.1*(1-abs(i-3.5)/6)-.04*u],1,.008)}
 for(let i=0;i<62;i++){const a=i*TAU/62;if(i%9===8)continue;const h=.022,m=(i*7)%4;draw(u=>[a,.19+(u-.5)*2*h],1,.006);if(m)draw(u=>[a+.034*u,.19+(m-2)*h*(1-u*.4)],1,.006);if(m===2)draw(u=>[a+.034,.19+(u-.5)*h],1,.006)}
 // What the fork, or the right silence, does to it.
 const split=new Stone(23),crackAt=[[.12,0],[.2,.1],[.09,.19],[.24,.3],[.14,.4],[.3,.52],[.22,.64],[.34,.74]],spur=[[.24,.3],[.42,.36],[.5,.45]],spur2=[[.14,.4],[-.02,.47],[-.1,.57]];
 for(const [line,w] of [[crackAt,.03],[spur,.018],[spur2,.018]])for(let i=1;i<line.length;i++){const [a,b]=[line[i-1],line[i]],w1=w*(1-i/line.length*.55);split.rod(on(...a,.006),on(...b,.006),w1,0x020404,0,5);split.rod(on(...a,.018),on(...b,.018),w1*.45,0x6ff5df,3.4,4)}
 // --- Seven small bells on chains ---
 for(let i=0;i<7;i++){const a=(i-3)*.52,q=5.7+(i%2)*.7,x=CX+q*sin(a),z=CZ+1-q*cos(a)*.86,y=4.35+(i*5%3)*.42,s=.2+.035*(i*3%4),t=i<3?west:i>3?east:north;const d=Math.hypot(x-CX,z-CZ)/R,top=SPRING+RISE*sqrt(max(0,1-d*d))+.05;chain(t,x,y+s*1.8,top,z,.045);bell(t,x,y,z,s,s*1.75,{sides:14,clapper:true,col:i%3===1?0x5f7a70:bronze})}
 // Miriam has kept a place for the child.
 west.at(9.75,0,5.6,.75,()=>chair(west));west.at(9.75,.485,5.6,.6,()=>{west.turn(0,0,0,[[0,.085,.07,.7],[.02,.085,.075,.8],[.11,.045,.04],[.15,.02,.02,.7]],0x8a6a78,.05,9,0,true);west.ball(0,.19,0,.042,0xd8c4a4,.1,8);west.ball(0,.205,-.014,.046,0x5a3a22,.05,8,.042,.04)});
 west.sheet(8,3,(u,v)=>[9.45+.6*u,.49-.42*(1-v),5.86+.03*sin(u*13)+.02*u],tint(linen,.9),.04,{ao:(u,v)=>.7+.3*sin(u*13)});wax.cluster(9.15,0,5.95,5,.15,{tall:.24});block(9.45,5.3,10.05,5.95,.9);
 east.at(16.3,0,5.4,-.5,()=>{east.box(0,.42,0,.9,.05,.5,oak,-2);for(const s of [-1,1])for(const q of [-1,1])east.box(s*.38,.2,q*.19,.05,.42,.05,wet,-2);for(let i=0;i<5;i++)east.rod([-.3+i*.12,.45,.0],[-.3+i*.12,.72+i*.03,0],.008,0xa8b4bb,.8,5);east.box(.28,.47,0,.24,.05,.3,0x4a2c30,.1)});wax.cluster(17.0,0,5.75,4,.13,{tall:.26});block(15.8,5.0,16.8,5.8,.6);
 // Candles on the floor by the corners.
 for(const [k,n] of [[2,5],[4,4],[8,4],[10,5]]){const a=(k+.5)*TAU/12,x=CX+(R-.75)*sin(a),z=CZ-(R-.75)*cos(a);wax.cluster(x,0,z,n,.18,{tall:.3});lamps.push([x,.6,z,2.1])}
 for(const s of [-1,1]){const x=CX+s*2.1;south.rod([x,2.95,CZ+R-.08],[x,3.0,CZ+R-.55],.025,iron,.6,6);south.lantern(x,2.98,CZ+R-.52,.95);lamps.push([x,2.65,CZ+R-.56,2.7])}
 lamps.push([bx-1.75,.75,bz+.9,2.4],[bx+1.75,.75,bz+.9,2.4],[9.2,.6,6.1,1.5],[17,.6,5.9,1.5]);
 for(const k of [1,2,3,4,8,9,10,11]){const a=k*TAU/12,x=CX+(R-.1)*sin(a),z=CZ-(R-.1)*cos(a);lamps.push([x,.9,z,1.5,teal])}
 lamps.push([CX,.5,bz+.2,1.8,teal]);
 // The dome gets a little of everything from below, so it is not simply black.
 const near=[[CX,1.4,CZ,6.5,teal],[CX,2.2,CZ+4,4]];
 for(const g of [shell,north,west,east,south])g.bathe([...lamps,...near],{gain:1.25,cold:1.15,floor:1.15});big.bathe([[-1.75,-2.9,1,2.6],[1.75,-2.9,1,2.6],[0,-2,3.5,4],[0,-3.4,.4,2,teal]],{gain:1.2,cold:1.1,floor:1});
 for(const [x,z] of [[9,5],[17,5],[13,8.4],[5.6,11],[20.4,11],[13,15]])life.push([0,x,.02,z,1.8,.28,0x2c6a63]);life.push([1,8.2,8,13.4,.02],[1,17.6,8,9.6,.02]);
 // --- Meshes ---
 const put=(g,shadow,name,plain=true,m=material,to=root)=>{const o=g.make(m,to,shadow);if(!o)return;o.name=name;if(!plain)o.layers.set(1);return o};
 put(shell,false,'Walls and dome');put(north,true,'Bell frame and pipes');put(west,true,'West side',false);put(east,true,'East side',false);put(south,false,'Stairs',false);put(wax,false,'Candles',false);
 const glow=new T.MeshPhongMaterial({vertexColors:true,shininess:material.shininess,specular:material.specular});glow.onBeforeCompile=material.onBeforeCompile;glow.customProgramCacheKey=material.customProgramCacheKey;Object.assign(glow.userData,material.userData);
 put(voices,false,'Voices in glass',true,glow);
 swing.position.set(bx,PIVOT,bz);root.add(swing);put(big,true,'The great bell',true,material,swing);const cracked=put(split,false,'Crack',true,material,swing);cracked.visible=false;
 const flicker=flames(root,wax.flames);
 // The eye of the crypt once more, as wide as the floor allows.
 const K=2.75,ring=new T.Group();ring.position.set(ring5.x-13*K,.004,ring5.z-7.3*K);ring.scale.set(K,1,K);root.add(ring);const eye=eyeCircle(material,ring);ring.remove(ring.getObjectByName('Bed of the eye'));eye(.12);
 const alive=quietLife(root,life,material.userData.noise);
 // Round walls for feet and camera.
 for(let z=1.5;z<20.6;z+=.5){const q=max(abs(z-CZ),abs(z+.5-CZ)),h=sqrt(max(0,(R-.12)**2-q*q));block(1,z,CX-h,z+.5,7);block(CX+h,z,25,z+.5,7)}
 block(1,0,25,1.6,7);block(1,CZ+R-.15,25,23,7);
 let toll=0,free=0,down=0;
 return {root,room:true,blocks,lamps,span:[3.4,1.4,22.6,20.6],grounds:[['stone',[[2,1,24,24]]]],
  mood:{fog:0x17343a,low:0x24565a,east:0x2f6a66,density:.02,air:[.8,.13,.1,.35],sun:0x8fd0d6,sunlight:2.2,hemi:[0x86b2b8,0x5c5a48,2.3],env:.42,lamps:2.1,up:0,lamp:1.2,exposure:1.36,from:[9,26,16]},
  // How bright the eye is, how far the bell swings, whether it has cracked, how many voices have left.
  eye(k){eye(max(.12,k))},ring(k){toll=k},crack(k){cracked.visible=k>.02},free(k){free=k},
  // The bell torn from its beam: it leans on the broken plinth.
  fall(k){down=k;swing.position.set(bx-.25*k,PIVOT-.52*k,bz+.35*k);swing.rotation.x=.2*k},
  update(dt,t){material.userData.clock.value=t;flicker(t);alive(t);eye.pulse(t);swing.rotation.z=.36*down+toll*.3*sin(t*2.6)+.004*sin(t*.7);glow.color.setScalar((1-.85*free)*(.86+.14*sin(t*1.3)))}};
}
