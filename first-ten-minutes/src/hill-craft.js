import * as T from 'three';
import {Carve,PI,TAU,rnd,tint,color,clamp} from './carve.js';
import {mix,smooth,blend,waves,swell,limb} from './ebba-craft.js';
const {sin,cos,sqrt,abs,max,min,floor,hypot}=Math;
// Tools for the crater hill of case 9: heath, dead pines, crystals of star glass,
// the city far below in the fog, the sky full of stars and the falling splinters.

// ---------------------------------------------------------------- heath
// One tile of rough grass, 1.9 m wide: slope in red and green, brightness in blue,
// in alpha how stubborn the grass is there, so worn places thin out blade by blade.
function*heathMap(){
 const W=512,M=W-1,r=rnd(9091),high=new Float32Array(W*W),lum=new Float32Array(W*W),rank=new Float32Array(W*W),soft=swell(41,W,1/8,3);
 for(let k=0;k<W*W;k++){const n=soft[k];high[k]=n*1.4;lum[k]=.24+.3*n+.05*r()}
 yield;
 for(let i=0;i<900;i++){
  const cx=r()*W,cy=r()*W,s=1.4+r()*r()*7,l=.3+r()*.42,q=.6+r()*.5,a=r()*PI,ca=cos(a),sa=sin(a);
  for(let y=-s|0;y<=s;y++)for(let x=-s|0;x<=s;x++){const u=(x*ca+y*sa)/s,v=(y*ca-x*sa)/s/q,d=u*u+v*v;if(d>1)continue;const k=(cx+x&M)+(cy+y&M)*W;high[k]+=sqrt(1-d)*s*.2;lum[k]=l*(.72+.28*(1-d))}
 }
 // Blades grow out of tufts, later ones lie on top.
 for(let i=0;i<950;i++){
  if(i%250===0)yield;
  const cx=r()*W,cy=r()*W,strong=.2+.8*r(),turn=r()*TAU;
  for(let b=0;b<10;b++){
   let a=turn+(r()-.5)*2.4+(b%3?0:PI),x=cx+(r()-.5)*20,y=cy+(r()-.5)*20;const n=18+r()*36,bend=(r()-.5)*.05,l=.42+r()*.5,w=1.1+r()*1.1;
   for(let t=0;t<n;t++){const f=t/n,h=2+3.6*sin(f*PI*.8),half=w*(1-f*f),sa=sin(a),ca=cos(a);
    for(let s=-half;s<=half;s++){const k=(x-sa*s&M)+(y+ca*s&M)*W,z=h-abs(s)*.5;if(z+strong>high[k]-.8){high[k]=max(high[k]*.35,z);lum[k]=l*(.55+.6*f)*(s<0?.82:1.08);rank[k]=max(rank[k],.16+.84*strong*(1-.25*f))}}
    x+=ca;y+=sa;a+=bend}
  }
 }
 const data=new Uint8Array(W*W*4);
 for(let y=0;y<W;y++){if(y%256===0)yield;for(let x=0;x<W;x++){const k=y*W+x,i=k*4,at=(a,b)=>high[(a&M)+(b&M)*W];data[i]=clamp(128+(at(x-1,y)-at(x+1,y))*20,0,255);data[i+1]=clamp(128+(at(x,y-1)-at(x,y+1))*20,0,255);data[i+2]=clamp(lum[k]*255,0,255);data[i+3]=clamp(rank[k]*255,0,255)}}
 const t=new T.DataTexture(data,W,W);t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;t.anisotropy=4;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true;return t;
}
// 'finish' is the kind: 0 ground (uv: how grassy, how scorched;
// below 0 it lies open and the wet floor under it shows), 1 blade of grass, 2 stone and slab.
export function*heath(material){
 const map=yield*heathMap(),m=new T.MeshPhongMaterial({vertexColors:true,shininess:24,specular:0x6d7884,side:T.DoubleSide});
 m.customProgramCacheKey=()=>'heath of the crater hill';
 m.onBeforeCompile=s=>{
  s.uniforms.heathMap={value:map};s.uniforms.patina={value:material.userData.noise};s.uniforms.wind=material.userData.clock;
  s.vertexShader='attribute float finish;attribute vec2 swing;uniform float wind;varying vec3 vSurface,vReal;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n if(swing.x>0.){float gust=.5+.8*pow(.5+.5*sin(wind*.62-position.x*.23+position.z*.11),2.);transformed.xz+=swing.x*gust*vec2(.55+sin(wind*2.1+swing.y)*.45,.35*sin(wind*1.6+swing.y*1.7));}\n vSurface=vec3(uv,finish);vReal=(modelMatrix*vec4(position,1.)).xyz;');
  s.fragmentShader='varying vec3 vSurface,vReal;uniform sampler2D heathMap,patina;\n'+s.fragmentShader
   .replace('#include <color_fragment>',`#include <color_fragment>
    float kind=vSurface.z,shine=.1;vec2 q=vReal.xz;vec3 tilt=vec3(0.);
    if(kind<.5){
     // Two turned copies of the tile, mixed by a slow noise, so it never repeats visibly.
     vec4 a=texture2D(heathMap,q*.526),b=texture2D(heathMap,mat2(.79,.613,-.613,.79)*q*.41+.37);
     float low=texture2D(patina,q*.0043).r,n=texture2D(patina,q*.021).b,fine=texture2D(patina,q*.31).g;
     vec4 t=mix(a,b,smoothstep(.4,.6,texture2D(patina,q*.0021+.3).g));
     if(-kind+(n-.5)*.62+(t.b-.5)*.4+(fine-.5)*.12>.62)discard;
     float grass=smoothstep(-.08,.08,t.a-(1.06-vSurface.x*1.05)+(n-.5)*.42);
     vec3 mud=vec3(.13,.115,.098)*(.45+1.25*t.b)*(.72+.55*n)*(.88+.24*fine);
     mud=mix(mud,vec3(.075,.085,.095),.45*low);
     vec3 green=diffuseColor.rgb*(.2+1.9*t.b*t.b+.25*t.b);
     // Round the crater the earth is burnt to glass.
     mud=mix(mud,vec3(.021,.03,.036)*(.5+1.3*t.b),vSurface.y);
     diffuseColor.rgb=mix(mud,green,grass*(1.-vSurface.y));
     tilt=vec3(t.r-.502,0.,t.g-.502)*mix(1.5,1.2,grass);shine=mix(.22,.07,grass)+vSurface.y*.8*smoothstep(.45,.75,n*.6+fine*.4);
    }else if(kind>1.5){
     vec3 w=abs(normalize(cross(dFdx(vReal),dFdy(vReal))));vec2 p=w.y>.6?vReal.xz:w.x>w.z?vReal.zy:vReal.xy;
     float n=texture2D(patina,p*.031).r,f=texture2D(patina,p*.42).g,v=texture2D(patina,p.yx*.11).b;
     diffuseColor.rgb*=.5+.5*n+.35*f+.2*v;
     // Lichen and moss on what looks up.
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.105,.115,.06)*(.5+f),.65*w.y*smoothstep(.5,.72,n*.6+v*.4)*vSurface.y);
     tilt=(vec3(f,v,texture2D(patina,p*.37).a)-.5)*.3;shine=.12+.5*smoothstep(.5,.75,n);
    }`)
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    if(kind<.5||kind>1.5)normal=normalize(normal+mat3(viewMatrix)*tilt);else normal=normalize(vNormal);`)
   .replace('#include <specularmap_fragment>','#include <specularmap_fragment>\n specularStrength*=shine;');
 };return m;
}
export function blade(g,x,y,z,h,r,c,lean=.5,wide=1){
 const a=r()*TAU,w=(.004+r()*.008)*wide,l=h*lean*(r()+.25),sx=cos(a)*w,sz=sin(a)*w,b=r()*TAU,tx=x+cos(b)*l,tz=z+sin(b)*l,i=g.pos.length/3,n=[cos(b)*.45,.85,sin(b)*.45];
 g.vertex(x-sx,y-.02,z-sz,...n,c,1,0,0,.35);g.vertex(x+sx,y-.02,z+sz,...n,c,1,0,0,.35);
 const was=g.wind;g.wind=()=>[h*.22,x*2+z];g.vertex(tx,y+h,tz,...n,c,1,0,1,1.15);g.wind=was;g.indices.push(i,i+1,i+2);
}
// A boulder: a cube pushed out of shape, every face its own shade.
export function rock(g,x,y,z,s,r,c,{flat=.7,moss=.6}={}){
 const n=s>.42?3:s>.16?2:1,round=n>1?.66:.3;g.rotate(x,y,z,(r()-.5)*.7,r()*TAU,(r()-.5)*.7,()=>{
  const seed=r()*99,P=(a,b,q)=>{let l=hypot(a,b,q),k=mix(1,1/l,round)*(.8+.42*abs(sin(a*2.3+seed)*cos(b*3.1+q*2.7+seed)));return [a*k*s,b*k*s*flat,q*k*s]};
  for(const [u,v,w] of [[0,1,2],[1,2,0],[2,0,1]])for(const d of [-1,1])for(let i=0;i<n;i++)for(let j=0;j<n;j++){
   if(w===1&&d<0)continue;const p=[0,1,2,3].map(k=>{const o=[0,0,0];o[w]=d;o[u]=-1+2*(i+(k===1||k===2))/n;o[v]=-1+2*(j+(k>1))/n;return P(...o)});if(d<0)p.reverse();g.rect(...p,tint(c,.75+r()*.4),2,0,0,.95);for(const q of [1,3,5,7])g.uv[g.uv.length-q]=moss}
 });
}
// An irregular slab in the path, worn along its edges. Its top lies about 3 cm high.
export function flag(g,x,z,s,r,c){
 const n=5+floor(r()*2),a0=r()*TAU,top=[],foot=[],h=.02+r()*.022,lx=(r()-.5)*.02,lz=(r()-.5)*.02;
 for(let i=0;i<n;i++){const a=a0-i*TAU/n+(r()-.5)*.35,q=s*(.82+r()*.3),X=sin(a)*q,Z=cos(a)*q;top.push([x+X*.93,h+lx*X/s+lz*Z/s,z+Z*.93]);foot.push([x+X,-.02,z+Z])}
 const i=g.pos.length/3,cc=tint(c,.8+r()*.4),up=(p,k)=>g.vertex(...p,0,1,0,cc,2,0,.5,k);
 up([x,h+.006,z],1.1);for(const p of top)up(p,1);for(let j=0;j<n;j++)g.indices.push(i,i+1+(j+1)%n,i+1+j);
 for(let j=0;j<n;j++)g.rect(foot[(j+1)%n],foot[j],top[j],top[(j+1)%n],tint(cc,.75),2,0,.6,.5);
}

// ---------------------------------------------------------------- dead pines
// A pine that lost its needles: a straight mast, whorls of drooping, broken boughs, rags of
// brown needles and beard moss. fine 0 is a shape for the distance.
export function pine(g,x,y,z,h,seed,{fine=1,twigs=g,c=0x3a3430,lean=0,bald=.35}={}){
 const r=rnd(seed*77+5),R=h*.017+.04,a0=r()*TAU,lx=lean*h+(r()-.5)*.03*h,lz=(r()-.5)*.04*h,top=t=>[x+lx*t*t+.05*sin(t*7+seed),y+h*t,z+lz*t*t+.05*cos(t*6+seed)],moss=[0x4b5744,0x5b5a3e,0x6a4f36];
 const steps=fine?8:4,pts=[];for(let i=0;i<=steps;i++)pts.push(top(i/steps));
 const wind=(a,b)=>[max(0,b-y-h*.4)*.008,seed+a*.2];g.sway(wind,()=>twigs.sway(wind,()=>{
  limb(g,pts,t=>R*(1-t*.9)*(1+1.1*max(0,1-t*9)),fine>.6?7:4,c,0,t=>.55+.5*min(1,t*3));
  const rows=fine>.6?floor(h*2.1):fine?floor(h*1.7):floor(h*1.2);
  for(let j=0;j<rows;j++){
   const t=.16+.82*(j/rows)**.9,n=fine?2+floor(r()*2.6):2;
   for(let i=0;i<n;i++){
    if(t<.45&&r()<bald+.25)continue;
    const a=a0+j*2.4+i*TAU/n+(r()-.5)*.8,l=h*(.055+.2*(1-t)**.75)*(.45+r()*.75),dr=.18+.35*(1-t)+r()*.2,b=top(t),s=sin(a),q=cos(a),end=[b[0]+s*l,b[1]-l*dr,b[2]+q*l],m=[b[0]+s*l*.5,b[1]-l*dr*.32,b[2]+q*l*.5],w=max(.012,R*.3*(1-t*.6));
    if(!fine){const k=.05+.05*r(),e=g.pos.length/3,cc=tint(c,.8+r()*.4);for(const p of [[b[0],b[1]+k,b[2]],[b[0],b[1]-k*2,b[2]],[end[0],end[1]-.05,end[2]]])g.vertex(...p,q,.3,-s,cc);g.indices.push(e,e+1,e+2,e,e+2,e+1);continue}
    limb(g,[b,m,end],[w,w*.65,.004],3,tint(c,.75+r()*.5));
    // Twigs hang down on both sides; some still carry needles.
    for(let k=0,K=fine>.6?3:2;k<K;k++){const f=.3+.7*(k+r())/K,p=f<.5?b.map((v,o)=>mix(v,m[o],f*2)):m.map((v,o)=>mix(v,end[o],f*2-1)),d=k%2?1:-1,L=l*(.16+.2*r()),o=[p[0]+(q*d*.8+s*.35)*L,p[1]-L*(.35+r()*.5),p[2]+(-s*d*.8+q*.35)*L];
     const live=r()>bald,cc=live?tint(moss[floor(r()*r()*3)],.45+r()*.5):tint(c,.8),W=live?.018+.035*r():.008,g=twigs,e=g.pos.length/3;
     g.vertex(p[0],p[1]+.01,p[2],s*.4,.8,q*.4,cc);g.vertex((p[0]+o[0])/2+s*W,(p[1]+o[1])/2-W,(p[2]+o[2])/2+q*W,s*.4,.8,q*.4,cc,0,0,0,.7);g.vertex(...o,s*.4,.8,q*.4,cc,0,0,0,1.2);g.vertex((p[0]+o[0])/2-s*W,(p[1]+o[1])/2-W*.4,(p[2]+o[2])/2-q*W,s*.4,.8,q*.4,cc,0,0,0,1.1);
     g.indices.push(e,e+1,e+2,e,e+2,e+3,e,e+2,e+1,e,e+3,e+2)}
   }
  }
 }));
 if(fine>.6)for(let i=0;i<5;i++){const a=i*TAU/5+r(),l=.5+r()*.7,s=sin(a),q=cos(a);limb(g,[[x+s*R*.7,y+.3,z+q*R*.7],[x+s*R*2,y+.08,z+q*R*2],[x+s*(R+l),y-.08,z+q*(R+l)]],[R*.55,R*.35,.02],4,tint(c,.9))}
}

// ---------------------------------------------------------------- star glass
// A cluster of crystals. The glow sits in the edges and the points, the foot is dark.
export function crystals(g,x,y,z,s,n,seed,{lean=[0,0],lit=1}={}){
 const r=rnd(seed*31+7),dark=color(0x0a3a3e),glow=color(0x36d8c2),white=color(0xb8fff0);
 for(let i=0;i<n;i++){
  const a=r()*TAU,o=i?.25+.75*r():0,h=s*(i?.3+.6*r():1),w=h*(.1+.07*r()),tx=lean[0]+sin(a)*o*.75,tz=lean[1]+cos(a)*o*.75,q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(tx,1,tz).normalize());
  g.transform(x+sin(a)*o*s*.28,y-.06*s,z+cos(a)*o*s*.28,q,()=>{
   const k=5+i%2,t0=r()*TAU,ring=(q,Y)=>Array.from({length:k},(_,j)=>{const b=t0+j*TAU/k+(j%2)*.16;return [sin(b)*q,Y+(j%3-1)*h*.03,cos(b)*q]}),A=ring(w*.8,0),B=ring(w,h*.72),tip=[w*.3*(r()-.5),h,0];
   for(let j=0;j<k;j++){const l=(j+1)%k,v=.55+r()*.75,put=(p,n,c,f)=>g.vertex(...p,...n,c,f),nr=[(A[j][0]+A[l][0]),.2,(A[j][2]+A[l][2])],L=hypot(...nr),n=nr.map(v=>v/L);
    let e=g.pos.length/3;const c0=tint(dark,v),c1=blend(dark,glow,.42*v*v+.08),c2=blend(glow,white,.25*v);
    put(A[j],n,c0,1.12*lit+.02);put(A[l],n,c0,1.12*lit+.02);put(B[l],n,c1,1.5*lit);put(B[j],n,c1,1.5*lit);g.indices.push(e,e+1,e+2,e,e+2,e+3);
    e=g.pos.length/3;put(B[j],n,c1,1.5*lit);put(B[l],n,c1,1.5*lit);put(tip,n,c2,1.9*lit);g.indices.push(e,e+1,e+2)}
  });
 }
}

// ---------------------------------------------------------------- the city below
// Everything is drawn in its own light, so no lamp or star on the hill reaches it. Roofs are
// clear, feet drown in the fog. mid is the middle of the ring, from..to its angles (0 is north,
// PI/2 east), base the height of the fog it stands in.
export function city(g,{mid=[22,20],from=.55,to=3.75,base=-19,smoke=[],hue=0x4c6070,sights=true}={}){
 const r=rnd(4041),fog=color(hue),deep=[0x111d2b,0x1b2c3d,0x2b4053,0x43586b],ember=color(0x8a6444),roof=color(0x5d7488),K=1.12,at=(a,q,fn)=>g.at(mid[0]+sin(a)*q,base,mid[1]-cos(a)*q,-a,fn);
 // Street lamps colour the fog between the houses, the roofs stand clear above it.
 const mist=c=>y=>blend(blend(fog,ember,1.1*smooth(-4,1,y)*smooth(9,2,y)),c,smooth(1,10,y));
 const wall=(x0,x1,y0,y1,z,c,z1=z)=>{const i=g.pos.length/3,f=mist(c);for(const [x,y,Z] of [[x0,y0,z],[x1,y0,z1],[x1,y1,z1],[x0,y1,z]])g.vertex(x,y,Z,0,0,1,f(y),K);g.indices.push(i,i+1,i+2,i,i+2,i+3)};
 const tri=(a,b,t,z,c,z1=z)=>{const i=g.pos.length/3;for(const [x,y,Z] of [[...a,z],[...b,z],[...t,z1]])g.vertex(x,y,Z,0,0,1,mist(c)(y),K);g.indices.push(i,i+1,i+2)};
 const light=(x,y,z,w=.42,h=.7)=>{const i=g.pos.length/3,c=color([0xffb65a,0xffa446,0xffc878,0x9fe0d0][min(3,floor(r()*3.2))]);for(const [p,q] of [[-1,-1],[1,-1],[1,1],[-1,1]])g.vertex(x+p*w/2,y+q*h/2,z,0,0,1,c,1.9);g.indices.push(i,i+1,i+2,i,i+2,i+3)};
 const rows=[[54,.052,7,1],[70,.048,10,1.15],[90,.044,13,1.35],[114,.042,17,1.6]];
 rows.forEach(([q,step,h0,s],k)=>{for(let a=from;a<to;a+=step*(.75+r()*.5))at(a+(r()-.5)*.01,q*(1+(r()-.5)*.13),()=>{
  const w=q*step*(.8+r()*.5),h=h0*(.55+r()*.75),c=tint(deep[k],.8+r()*.35),dark=tint(c,.8),d=w*.4,gable=r()<.55,p=w*(.25+r()*.35);
  wall(-w/2,w/2,-6,h,0,c);wall(w/2,w/2+.01,-6,h,0,dark,-d);wall(-w/2-.01,-w/2,-6,h,-d,dark,0);
  if(gable){tri([-w/2-.2,h],[w/2+.2,h],[0,h+p],0,c)}else{const i=g.pos.length/3;for(const [x,y,z] of [[-w/2-.3,h,.3],[w/2+.3,h,.3],[w*.36,h+p*.8,-d*.6],[-w*.36,h+p*.8,-d*.6]])g.vertex(x,y,z,0,0,1,blend(c,roof,z<0?.62-.1*k:.2),K);g.indices.push(i,i+1,i+2,i,i+2,i+3)}
  for(let i=0;i<1+r()*2;i++){const x=(r()-.5)*w*.8,t=h+p*(.3+r()*.3),u=.35*s;wall(x-u,x+u,h-.5,t+1.6*s,-.2,dark);for(const o of [-.5,.5])wall(x+o*u-.12*s,x+o*u+.12*s,t+1.6*s,t+2.1*s,-.2,dark)}
  if(r()<.13&&smoke)smoke.push([0,mid[0]+sin(a)*q,base+h+p+1,mid[1]-cos(a)*q,1.6*s,(9+r()*9)*s,.32,4+r()*4]);
  const n=floor(w/1.5/s),m=floor((h+1)/2.3/s);for(let i=0;i<n;i++)for(let j=0;j<m;j++)if(r()<.36-.04*k)light((i-(n-1)/2)*1.45*s,h-1.3*s-j*2.2*s,.15,.4*s**.5,.66*s**.5);
 })});
 // Factory stacks.
 for(let i=0;i<13;i++){const a=mix(from,to,(i+r()*.8)/13),q=74+r()*46,h=17+r()*12;at(a,q,()=>{const c=tint(deep[2],.85+r()*.2);for(let j=0;j<3;j++){const u=1.1-j*.2;wall(-u,u,-6+(h+6)*j/3,-6+(h+6)*(j+1)/3,0,c)}wall(-1,1,h,h+.7,.1,tint(c,.8))});if(i%2)smoke.push([0,mid[0]+sin(a)*q,base+h+.6,mid[1]-cos(a)*q,3,17+r()*10,.55,9+r()*6])}
 // The great dome, the clock tower with its lit face, the ruin of St. Ebba on its rise.
 const dome=(s,c)=>{wall(-9*s,9*s,-6,9*s,0,c);wall(-5*s,5*s,9*s,13*s,-1,c);for(let i=0;i<10;i++){const u=i/10*PI,v=(i+1)/10*PI,j=g.pos.length/3;for(const [x,y] of [[0,13*s],[5.6*s*cos(u),13*s+6*s*sin(u)],[5.6*s*cos(v),13*s+6*s*sin(v)]])g.vertex(x,y,-1,0,0,1,tint(c,.8+.03*i),K);g.indices.push(j,j+1,j+2)}wall(-.8*s,.8*s,18.8*s,21.5*s,-.9,c);tri([-1*s,21.5*s],[1*s,21.5*s],[0,25*s],-.9,c);for(let i=0;i<9;i++)light((i-4)*1.0*s,10.8*s,-.8,.4*s,1.6*s);for(let i=0;i<8;i++)if(i%3)light((i-3.5)*2.1*s,5.5*s,.2,.6*s,1.6*s)};
 if(!sights)return;
 at(1.62,98,()=>dome(1.05,color(0x2a4056)));
 at(2.5,84,()=>{const c=color(0x1b2e43);wall(-2.6,2.6,-6,22,0,c);wall(-3.1,3.1,22,28,.3,c);for(const x of [-2.8,2.8])tri([x-.5,28],[x+.5,28],[x,31],.4,c);tri([-3,28],[3,28],[0,40],.2,tint(c,.85));wall(-3.3,3.3,21.6,22.2,.5,tint(c,1.3));const j=g.pos.length/3;g.vertex(0,25,.5,0,0,1,color(0xffe0a0),1.8);for(let i=0;i<=16;i++){const a=i*TAU/16;g.vertex(2.1*cos(a),25+2.1*sin(a),.5,0,0,1,color(0xffc870),1.5);if(i)g.indices.push(j,j+i,j+i+1)}g.rect([-.12,25,.6],[.12,25,.6],[.07,26.7,.6],[-.07,26.7,.6],0x10252c,K);g.rect([-.05,25.1,.6],[-.05,24.9,.6],[1.2,24.4,.6],[1.2,24.5,.6],0x10252c,K);for(const y of [6,11,16])light(0,y,.2,.5,1.4)});
 at(3.3,66,()=>{const c=color(0x142536);for(let i=0;i<12;i++){const u=(i/12-.5)*34,v=((i+1)/12-.5)*34,y=x=>5*cos(x/34*PI)-1;const j=g.pos.length/3;for(const [x,Y] of [[u,-6],[v,-6],[v,y(v)],[u,y(u)]])g.vertex(x,Y,.4,0,0,1,blend(fog,c,smooth(-6,4,Y)),K);g.indices.push(j,j+1,j+2,j,j+2,j+3)}
  wall(-7,-6,3,10,0,c);wall(6,7,3,11,0,c);tri([-7.2,10],[-5.8,10],[-6.5,12],0,c);tri([5.8,11],[7.2,11],[6.5,13],0,c);tri([-6,8.6],[-6,3],[-2.4,3],0,c);tri([6,9.6],[2.6,3],[6,3],0,c);wall(-2.4,2.6,3,4.6,0,c);wall(-1.5,-1.1,3,9,0,c);wall(1.2,1.6,3,8.4,0,c);for(let i=0;i<6;i++){const a=PI*i/6,b=PI*(i+1)/6,R=1.35;tri([R*cos(a)+.05,8.6+R*1.2*sin(a)],[R*cos(b)+.05,8.6+R*1.2*sin(b)],[1.7*cos((a+b)/2)+.05,8.6+2.1*sin((a+b)/2)],0,c)}});
}

// ---------------------------------------------------------------- the sky
// Stars and a milky way, far away and never lit. One additive draw call; set(k) dims it.
export function starfield(root,{mid=[22,0,20],R=150,lane=[.9,.5],tilt=.7}={}){
 const r=rnd(1912),pos=[],col=[],idx=[],soft=waves(12),A=new T.Vector3(cos(tilt)*sin(lane[0]),sin(tilt),-cos(tilt)*cos(lane[0])).normalize(),B=new T.Vector3(-A.z,0,A.x).normalize(),C=A.clone().cross(B),D=new T.Vector3();
 const put=(d,s,c)=>{const x=new T.Vector3(-d.z,0,d.x).normalize(),y=x.clone().cross(d),i=pos.length/3;for(const [a,b] of [[0,1],[1,0],[0,-1],[-1,0]]){pos.push(mid[0]+d.x*R+(x.x*a+y.x*b)*s,mid[1]+d.y*R+(x.y*a+y.y*b)*s,mid[2]+d.z*R+(x.z*a+y.z*b)*s);col.push(c.r,c.g,c.b)}idx.push(i,i+1,i+2,i,i+2,i+3)};
 // On the great circle through A, turned by a, b away from it.
 const lie=(a,b)=>D.copy(A).multiplyScalar(cos(a)*cos(b)).addScaledVector(B,sin(a)*cos(b)).addScaledVector(C,sin(b)).normalize();
 for(let i=0;i<1000;i++){let d;if(i<430){const g=(r()+r()+r()-1.5)*.24;d=lie((r()-.5)*3,g)}else{const a=r()*TAU,e=Math.asin(r()*.98+.02);d=D.set(sin(a)*cos(e),sin(e),cos(a)*cos(e))}if(d.y<.05)continue;const m=r()**7,c=color(r()<.18?0xffd9a0:r()<.5?0x9fc8ff:0xe8f0ff).clone().multiplyScalar((.35+.65*r())*(.35+1.3*m)*smooth(.03,.25,d.y));put(d,.13+.42*m,c)}
 // The haze of the lane: patches of light with dark rifts.
 const n=56,h=12,base=pos.length/3;for(let i=0;i<=n;i++)for(let j=0;j<=h;j++){const a=(i/n-.5)*2.9,b=(j/h-.5)*.62,d=lie(a,b),k=j/h*2-1,q=soft(i*.42,j*.55+4,3),rift=smooth(.12,.4,abs(k+.5*(soft(i*.21,7,2)-.5)))*.75+.25,v=.17*(1-k*k)**2*(.25+1.5*q*q*2)*rift*smooth(.02,.3,d.y)*smooth(1.45,1,abs(a));pos.push(mid[0]+d.x*R*1.01,mid[1]+d.y*R*1.01,mid[2]+d.z*R*1.01);const c=blend(0x4a8f98,0x9a8fc0,q).multiplyScalar(v);col.push(c.r,c.g,c.b);if(i&&j){const p=base+i*(h+1)+j,w=h+1;idx.push(p-w-1,p-1,p,p-w-1,p,p-w)}}
 const m=additive(pos,col,idx,'Stars');m.renderOrder=-4;m.frustumCulled=false;root.add(m);return m;
}
export function additive(pos,col,idx,name){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);
 const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false}));m.name=name;m.layers.set(1);return m;
}
// Splinters of light that rain from 'from' on places in the wood: [x, y, z]. set(k) 0..1.
export function splinters(root,from,places){
 const r=rnd(77),pos=[],goal=[],side=[],idx=[],u={k:{value:0},time:{value:0},from:{value:new T.Vector3(...from)}};
 places.forEach(([x,y,z])=>{for(const part of [0,1]){const i=pos.length/3,s=r(),w=.6+r()*.8;for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){pos.push(a,b,part);goal.push(x,y,z);side.push(s,w)}idx.push(i,i+1,i+2,i,i+2,i+3)}});
 const g=new T.BufferGeometry();for(const [n,a,k] of [['position',pos,3],['goal',goal,3],['seed',side,2]])g.setAttribute(n,new T.Float32BufferAttribute(a,k));g.setIndex(idx);
 const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
  vertexShader:`attribute vec3 goal;attribute vec2 seed;uniform float k,time;uniform vec3 from;varying vec2 p;varying float heat,part;
   void main(){p=position.xy;part=position.z;float t=clamp((k*1.5-seed.x*.75)/.62,0.,1.),land=step(1.,t);
    // It flies out in an arc and falls ever faster. A long tail lies behind it.
    vec3 a=mix(from,goal,t);a.y=mix(from.y,goal.y,t*t)+sin(t*3.1416)*6.*seed.y;
    float s=max(0.,t-.035);vec3 b=mix(from,goal,s);b.y=mix(from.y,goal.y,s*s)+sin(s*3.1416)*6.*seed.y;
    vec4 A=viewMatrix*vec4(a,1.),B=viewMatrix*vec4(b,1.);vec2 d=A.xy/max(.1,-A.z)-B.xy/max(.1,-B.z);d=length(d)>1e-4?normalize(d):vec2(0.,1.);vec4 v;
    if(part<.5){v=mix(B,A,p.y*.5+.5);v.xy+=vec2(-d.y,d.x)*p.x*(.05+.0022*-A.z)*seed.y*(p.y*.5+.5+.1);heat=(1.-land)*step(.001,t);}
    else{v=A;float w=mix(.35,.8,land)*seed.y;v.xy+=p*w*(1.+.2*sin(time*3.+seed.x*40.))+vec2(0.,land*.1);heat=step(.001,t)*mix(1.,.55+.25*sin(time*2.+seed.x*60.),land);}
    gl_Position=projectionMatrix*v;}`,
  fragmentShader:`varying vec2 p;varying float heat,part;void main(){float a=part<.5?(1.-abs(p.x))*pow(p.y*.5+.5,2.)*1.6:pow(max(0.,1.-length(p)),3.)*1.1+pow(max(0.,1.-length(p)*3.),2.)*2.;
   gl_FragColor=vec4(mix(vec3(.35,.95,.88),vec3(1.,.95,.8),clamp(a,0.,1.))*a*heat,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`}));m.name='Splinters of the star';m.frustumCulled=false;m.layers.set(1);root.add(m);m.visible=false;
 return {set(k){u.k.value=k;m.visible=k>.001},update(t){u.time.value=t%1000}};
}
// Small parts hide nothing. thrift.js leaves out of its depth pass what moves in the wind, so
// they get a wind far too weak to see and are drawn once instead of twice.
export const small=g=>{for(let i=0;i<g.swing.length;i+=2)g.swing[i]||=1e-6;return g};
// Things that shine by themselves or lie in the fog far away need no lamp, no shadow and no
// lit material: colour times 'finish', then the fog.
export function plain(g,root,name){
 const col=g.colors.map((v,i)=>v*max(1,g.finish[i/3|0])),b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(g.pos,3));b.setAttribute('color',new T.Float32BufferAttribute(col,3));b.setIndex(g.indices);
 const m=new T.Mesh(b,new T.MeshBasicMaterial({vertexColors:true}));m.name=name;m.layers.set(1);root.add(m);return m;
}
