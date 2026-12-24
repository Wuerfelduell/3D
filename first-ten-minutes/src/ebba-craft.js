import * as T from 'three';
import {Carve,PI,TAU,rnd,tint,color,clamp} from './carve.js';
// Tools for the graveyard and the burnt chapel: earth and grass, walls of single
// stones, pointed arches with tracery, headstones, cut letters, bare trees, ivy.
export const mix=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
export const blend=(a,b,t)=>color(a).clone().lerp(color(b),t);
// Soft value noise 0..1 for worn paths, stains and hills.
export function waves(seed){
 const r=rnd(seed),v=Float32Array.from({length:4096},r),at=(i,j)=>v[(i&63)+((j&63)<<6)];
 const one=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),a=smooth(0,1,x-i),b=smooth(0,1,y-j);return mix(mix(at(i,j),at(i+1,j),a),mix(at(i,j+1),at(i+1,j+1),a),b)};
 return (x,y,o=3)=>{let s=0,k=.5,t=0;for(;o--;k*=.5){s+=k*one(x,y);t+=k;x=x*2.03+17.3;y=y*2.03+9.1}return s/t};
}
// The same waves for a whole tile of W by W points, 'step' apart. Column and row
// are worked out once each, which is several times faster than point by point.
export function swell(seed,W,step,o){
 const r=rnd(seed),v=Float32Array.from({length:4096},r),out=new Float32Array(W*W),col=new Uint8Array(W),part=new Float64Array(W);
 let grow=1,dx=0,dy=0,k=.5,all=0;
 for(;o--;k*=.5){
  for(let x=0;x<W;x++){const u=x*step*grow+dx,i=Math.floor(u);col[x]=i&63;part[x]=smooth(0,1,u-i)}
  for(let y=0;y<W;y++){
   const u=y*step*grow+dy,j=Math.floor(u),b=smooth(0,1,u-j),top=(j&63)<<6,low=((j+1)&63)<<6;
   for(let x=0,n=y*W;x<W;x++,n++){const i=col[x],e=(i+1)&63,a=part[x],p=v[i+top],q=v[i+low],up=p+(v[e+top]-p)*a;out[n]+=k*(up+(q+(v[e+low]-q)*a-up)*b)}
  }
  all+=k;dx=dx*2.03+17.3;dy=dy*2.03+9.1;grow*=2.03;
 }
 for(let n=0;n<out.length;n++)out[n]/=all;
 return out;
}
// Small things for the earth material: letters, lichen, blades. They are only drawn
// near the camera. follow() takes over the place where another mesh is being built.
export class Etch extends Carve{
 follow(g){this.m=g.m;this.normal.copy(g.normal);return this}
 rest(){this.m=new T.Matrix4();this.normal.identity();return this}
 vertex(x,y,z,nx,ny,nz,c,k,u,v,ao){super.vertex(x,y,z,nx,ny,nz,c,1,u,v,ao)}
}
// ---------------------------------------------------------------- earth
// One tile of rough turf, 2.7 m wide: slope in red and green, brightness in blue.
// Alpha says how stubborn the grass is there, so worn places thin out blade by blade.
function*turfMap(){
 const W=1024,M=W-1,r=rnd(6071),high=new Float32Array(W*W),lum=new Float32Array(W*W),rank=new Float32Array(W*W),soft=swell(88,W,1/16,4);
 for(let k=0;k<W*W;k++){const n=soft[k];high[k]=n*1.4;lum[k]=.24+.3*n+.05*r()}
 yield;
 // Pebbles and crumbs of earth.
 for(let i=0;i<2600;i++){
  const cx=r()*W,cy=r()*W,s=1.5+r()*r()*8,l=.3+r()*.42,q=.6+r()*.5,a=r()*PI,ca=Math.cos(a),sa=Math.sin(a);
  for(let y=-s|0;y<=s;y++)for(let x=-s|0;x<=s;x++){
   const u=(x*ca+y*sa)/s,v=(y*ca-x*sa)/s/q,d=u*u+v*v;if(d>1)continue;const k=(cx+x&M)+(cy+y&M)*W;high[k]+=Math.sqrt(1-d)*s*.2;lum[k]=l*(.72+.28*(1-d));
  }
 }
 // Blades grow out of tufts, later ones lie on top.
 for(let i=0;i<2300;i++){
  if(i%250===0)yield;
  const cx=r()*W,cy=r()*W,strong=.2+.8*r(),turn=r()*TAU,warm=r();
  for(let b=0;b<11;b++){
   let a=turn+(r()-.5)*2.6+(b%3?0:PI),x=cx+(r()-.5)*24,y=cy+(r()-.5)*24;const n=22+r()*44,bend=(r()-.5)*.045,l=.42+r()*.5,w=1.3+r()*1.3;
   for(let t=0;t<n;t++){
    const f=t/n,h=2+3.6*Math.sin(f*PI*.8),half=w*(1-f*f),sa=Math.sin(a),ca=Math.cos(a);
    for(let s=-half;s<=half;s++){const k=(x-sa*s&M)+(y+ca*s&M)*W,z=h-Math.abs(s)*.5;if(z+strong>high[k]-.8){high[k]=Math.max(high[k]*.35,z);lum[k]=l*(.55+.6*f)*(s<0?.82:1.08);rank[k]=Math.max(rank[k],.16+.84*strong*(1-.25*f)*(.9+.1*warm))}}
    x+=ca;y+=sa;a+=bend;
   }
  }
 }
 const data=new Uint8Array(W*W*4);
 for(let y=0;y<W;y++){if(y%256===0)yield;for(let x=0;x<W;x++){
  const k=y*W+x,i=k*4;
  data[i]=clamp(128+(high[(x-1&M)+y*W]-high[(x+1&M)+y*W])*20,0,255);data[i+1]=clamp(128+(high[x+(y-1&M)*W]-high[x+(y+1&M)*W])*20,0,255);data[i+2]=clamp(lum[k]*255,0,255);data[i+3]=clamp(rank[k]*255,0,255);
 }}
 const t=new T.DataTexture(data,W,W);t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;t.anisotropy=4;
 t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true;return t;
}
// Earth, grass blades, leaves, flagstones and clay. 'finish' is the kind:
// 0 ground (uv: how grassy, how much of it lies bare so the wet cobbles below
// show), 1 blade or leaf, 2 flagstone (uv: soot, damp), 3 clay.
export function*turf(material){
 const map=yield*turfMap(),m=new T.MeshPhongMaterial({vertexColors:true,shininess:26,specular:0x6d7884,side:T.DoubleSide});
 m.customProgramCacheKey=()=>'turf of St. Ebba';
 m.onBeforeCompile=s=>{
  s.uniforms.turfMap={value:map};s.uniforms.patina={value:material.userData.noise};s.uniforms.wind=material.userData.clock;
  s.vertexShader='attribute float finish;attribute vec2 swing;uniform float wind;varying vec3 vSurface,vReal;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed.xz+=swing.x*vec2(sin(wind*1.35+swing.y)+.35*sin(wind*2.9+swing.y*2.3),.5*sin(wind*1.1+swing.y*1.7));\n vSurface=vec3(uv,finish);vReal=(modelMatrix*vec4(position,1.)).xyz;');
  s.fragmentShader='varying vec3 vSurface,vReal;uniform sampler2D turfMap,patina;\n'+s.fragmentShader
   .replace('#include <color_fragment>',`#include <color_fragment>
    float kind=vSurface.z,shine=.12;vec2 q=vReal.xz,tilt=vec2(0.);
    float low=texture2D(patina,q*.0043).r;
    if(kind<.5){
     // Two turned copies of the tile, mixed by a slow noise, so it never repeats visibly.
     vec4 a=texture2D(turfMap,q*.37),b=texture2D(turfMap,mat2(.79,.613,-.613,.79)*q*.291+.37);
     float pick=smoothstep(.4,.6,texture2D(patina,q*.0021+.3).g);vec4 t=mix(a,b,pick);
     float n=texture2D(patina,q*.021).b,fine=texture2D(patina,q*.31).g;
     if(vSurface.y+(n-.5)*.62+(t.b-.5)*.4+(fine-.5)*.12>.62)discard;
     float grass=smoothstep(-.07,.07,t.a-(1.06-vSurface.x*1.05)+(n-.5)*.42);
     vec3 mud=vec3(.093,.077,.06)*(.45+1.25*t.b)*(.72+.55*n)*(.9+.2*fine);
     mud=mix(mud,vec3(.055,.06,.068),.45*low);
     vec3 green=diffuseColor.rgb*(.22+1.75*t.b*t.b+.25*t.b);
     // Hoarfrost on the tips and in thin plates on the bare earth.
     float rime=smoothstep(.52,.8,n*.55+low*.45);
     green=mix(green,vec3(.2,.235,.25)*(.3+1.3*t.b),.34*rime*smoothstep(.35,.7,t.b));
     mud=mix(mud,vec3(.2,.225,.24),.3*rime*smoothstep(.45,.75,fine+.2*t.b));
     // Damp, dark rims where the cobbles come through.
     mud*=1.-.45*smoothstep(.1,.5,vSurface.y);
     diffuseColor.rgb=mix(mud,green,grass*(1.-.6*smoothstep(.2,.6,vSurface.y)));
     tilt=(t.rg-.502)*mix(1.5,1.15,grass);shine=mix(.2,.07,grass);
    }else if(kind>2.5){
     float n=texture2D(patina,q*.11).r,f=texture2D(patina,vec2(q.x*.5+vReal.y*.3,q.y*.09)).g;
     diffuseColor.rgb*=.55+.5*n+.45*f;tilt=(texture2D(patina,q*.16).rg-.5)*.7;shine=.3;
    }else if(kind>1.5){
     float n=texture2D(patina,q*.031).r,f=texture2D(patina,q*.42).g,v=texture2D(patina,q.yx*.0123).b;
     // Cracks wander across the slabs in two directions, each only in places.
     float c1=abs(fract(dot(q,vec2(.33,.19))+.8*texture2D(patina,q*.0087).a)-.5),c2=abs(fract(dot(q,vec2(-.17,.3))+.75*texture2D(patina,q*.0061).b)-.5);
     vec2 wide=vec2(fwidth(c1),fwidth(c2)),line=(1.-smoothstep(vec2(.0012),.0035+wide*1.4,vec2(c1,c2)))*.006/(.006+wide);
     float crack=line.x*smoothstep(.5,.56,v)+line.y*smoothstep(.47,.41,v)*.8;
     float worn=.62+.36*n+.3*f+.14*low;
     diffuseColor.rgb*=worn*(1.-.72*min(1.,crack));
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.017,.017,.02),vSurface.x*smoothstep(.2,.75,n*.6+f*.25+vSurface.x*.4));
     tilt=(texture2D(patina,q*.37).rg-.5)*.16+(texture2D(patina,q*.024).ga-.5)*.1;
     shine=mix(.18,.95,smoothstep(.42,.68,low*.55+n*.3+vSurface.y*.35));
     diffuseColor.rgb*=1.-.35*smoothstep(.5,.9,shine);
    }`)
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    normal=normalize(vNormal);
    if(kind<.5||kind>1.5)normal=normalize(normal+mat3(viewMatrix)*vec3(tilt.x,0.,tilt.y));`)
   .replace('#include <specularmap_fragment>','#include <specularmap_fragment>\n specularStrength*=shine;');
 };return m;
}
// The shared stone and timber material once more, open to both sides. thrift.js then
// spends no depth pass on things too thin or too far to hide anything.
export function airy(material){
 const m=new T.MeshPhongMaterial({vertexColors:true,shininess:material.shininess,specular:material.specular,side:T.DoubleSide,shadowSide:T.BackSide});
 m.onBeforeCompile=material.onBeforeCompile;m.customProgramCacheKey=()=>'masonry, both sides';m.userData.clock=material.userData.clock;return m;
}
// three.js culls by spheres, and the sphere round a fence or a wood holds half the
// place. Here the box decides. Only for meshes that throw no shadow into the view.
const F=new T.Frustum(),FM=new T.Matrix4(),seen=(eye,box)=>F.setFromProjectionMatrix(FM.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse)).intersectsBox(box);
const boxOf=m=>{m.geometry.computeBoundingBox();return m.geometry.boundingBox};
export function tight(m,root){
 const lod=new T.LOD(),box=boxOf(m);lod.addLevel(m,0);lod.update=eye=>{m.visible=seen(eye,box)};root.add(lod);return m;
}
// From 'far' metres on, a mesh drops its slivers: worn edges are narrower than a
// pixel there and the dark bones behind them pass for joints. Same points, shorter
// index. 'keep' lists stretches of the index that stay, such as twigs. 'room' is a
// box; whoever stands in it is not shown the faces that cannot be seen from there.
export function distant(m,root,far,least=.03,keep=[],room=null){
 const g=m.geometry,P=g.attributes.position,S=g.attributes.swing,I=g.index.array,out=[],within=[],a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),lod=new T.LOD(),o=g.boundingSphere.center;
 for(let i=0,j=0;i<I.length;i+=3){
  while(j<keep.length&&keep[j][1]<=i)j++;
  a.fromBufferAttribute(P,I[i]);b.fromBufferAttribute(P,I[i+1]).sub(a);c.fromBufferAttribute(P,I[i+2]).sub(a);const l=Math.max(b.length(),c.length(),b.distanceTo(c));b.cross(c);
  if(room){
   // Hidden: what lies on the far side of a wall and looks away from the room. Not
   // the ivy, it hangs into the windows.
   const [x0,,z0,x1,,z1]=room,[off,face]=[[x0-a.x,-b.x],[a.x-x1,b.x],[z0-a.z,-b.z],[a.z-z1,b.z]].reduce((p,q)=>q[0]>p[0]?q:p);
   if(off<.8||face<.2*b.length()||S.getX(I[i])>0)within.push(I[i],I[i+1],I[i+2]);
  }
  if(j<keep.length&&i>=keep[j][0]||b.length()/l>=least)out.push(I[i],I[i+1],I[i+2]);
 }
 const part=list=>{const h=new T.BufferGeometry();for(const k in g.attributes)h.setAttribute(k,g.attributes[k]);h.setIndex(list);h.boundingSphere=g.boundingSphere;return h};
 const n=new T.Mesh(part(out),m.material);n.name=m.name+' far';n.castShadow=m.castShadow;n.receiveShadow=true;n.layers.mask=m.layers.mask;
 lod.position.copy(o);for(const x of [m,n])x.position.copy(o).negate();lod.addLevel(m,0);lod.addLevel(n,far);root.add(lod);
 const box=m.castShadow?null:boxOf(m),indoors=room&&part(within);
 if(box)lod.update=function(eye){
  T.LOD.prototype.update.call(this,eye);if(!seen(eye,box))m.visible=n.visible=false;
  if(room){const [x0,y0,z0,x1,y1,z1]=room,p=c.setFromMatrixPosition(eye.matrixWorld);m.geometry=p.x>x0&&p.x<x1&&p.y>y0&&p.y<y1&&p.z>z0&&p.z<z1?indoors:g}
 };
 return lod;
}
// ---------------------------------------------------------------- stone
const COLD=[0x68727a,0x5d676f,0x6f7274,0x596062,0x747a7e,0x635f5b];
// A dressed stone seen from +z: four corners, counter-clockwise from the lower
// left. Its face stands a little proud and crooked, the worn edges are shared, so
// eight points look like a round-shouldered block.
export function dressed(g,p,z,c,r,{out=.028,edge=.026,joint=.36,k=0,uv=null,crook=1}={}){
 const cc=color(c),i=g.pos.length/3,mx=(p[0][0]+p[1][0]+p[2][0]+p[3][0])/4,my=(p[0][1]+p[1][1]+p[2][1]+p[3][1])/4,tx=(r()-.5)*.34*crook,ty=(r()-.5)*.3*crook,o=z+out*(.35+r()*1.1);
 for(const [x,y] of p){const l=Math.hypot(x-mx,y-my)||1;g.vertex(x,y,z,(x-mx)/l*.8,(y-my)/l*.8,.6,cc,k,uv?uv[0]:x,uv?uv[1]:y,joint)}
 for(const [x,y] of p){const w=Math.abs(x-mx)||.01,h=Math.abs(y-my)||.01,u=x-Math.sign(x-mx)*Math.min(edge,w*.6),v=y-Math.sign(y-my)*Math.min(edge,h*.6);g.vertex(u,v,o-(x-mx)*tx*.12-(y-my)*ty*.12,tx,ty,1,cc,k,uv?uv[0]:x,uv?uv[1]:y,.94+r()*.12)}
 g.indices.push(i+4,i+5,i+6,i+4,i+6,i+7);for(let a=0;a<4;a++){const b=(a+1)%4;g.indices.push(i+a,i+b,i+b+4,i+a,i+b+4,i+a+4)}
}
// Pointed arch: middle u, half width w, sill, spring. k is one for an equal-sided
// arch and more for a lancet.
export const crown=a=>{const R=2*a.w*(a.k||1);return a.spring+Math.sqrt(R*R-(R-a.w)**2)};
export function span(a,y,more=0){
 if(y<a.sill-more)return -1;if(y<=a.spring)return a.w+more;
 const R=2*a.w*(a.k||1),d=(R+more)**2-(y-a.spring)**2,b=d>0?Math.sqrt(d)-(R-a.w):-1;return b>0?b:-1;
}
export function outline(a,n=9,foot=true){
 const R=2*a.w*(a.k||1),end=Math.acos((R-a.w)/R),left=[];
 for(let i=0;i<=n;i++){const t=end*i/n;left.push([a.u+(R-a.w)-R*Math.cos(t),a.spring+R*Math.sin(t)])}
 if(foot&&a.sill<a.spring-.01)left.unshift([left[0][0],a.sill]);
 return left.concat(left.slice(0,-1).reverse().map(([x,y])=>[2*a.u-x,y]));
}
// Draws a profile [[aside, z, shade?], ...] along a path in the plane of the wall.
// 'aside' points to the left of the way. Closed profiles run counter-clockwise.
export function mould(g,path,prof,c,{closed=false,k=0,shade=()=>1,cap=false}={}){
 path=path.filter((p,i)=>!i||Math.hypot(p[0]-path[i-1][0],p[1]-path[i-1][1])>1e-4);if(path.length<2)return;
 const cc=color(c),n=path.length,m=closed?prof.length:prof.length-1,loop=n>3&&Math.hypot(path[0][0]-path[n-1][0],path[0][1]-path[n-1][1])<1e-4;
 const dir=i=>{let a=path[Math.max(0,i-1)],b=path[Math.min(n-1,i+1)];if(loop&&(i===0||i===n-1)){a=path[n-2];b=path[1]}const l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return [(b[0]-a[0])/l,(b[1]-a[1])/l]};
 // Mitred at corners, so mouldings keep their width.
 const way=path.map((p,i)=>{const [x,y]=dir(i);let s=1;if(i&&i<n-1){const a=path[i-1],l=Math.hypot(p[0]-a[0],p[1]-a[1])||1;s=1/Math.max(.5,((p[0]-a[0])*x+(p[1]-a[1])*y)/l)}return [-y*s,x*s]});
 for(let j=0;j<m;j++){
  const [a,z,s=1]=prof[j],[b,w,t=1]=prof[(j+1)%prof.length],l=Math.hypot(b-a,w-z)||1,na=(w-z)/l,nz=-(b-a)/l,i=g.pos.length/3;
  for(let q=0;q<n;q++){const [px,py]=path[q],[x,y]=way[q],d=shade(px,py,q);g.vertex(px+x*a,py+y*a,z,x*na,y*na,nz,cc,k,q,0,s*d);g.vertex(px+x*b,py+y*b,w,x*na,y*na,nz,cc,k,q,1,t*d)}
  for(let q=0;q<n-1;q++){const e=i+q*2;g.indices.push(e,e+1,e+3,e,e+3,e+2)}
 }
 if(cap&&closed)for(const q of [0,n-1]){
  const [px,py]=path[q],[x,y]=way[q],i=g.pos.length/3,s=q?1:-1,d=dir(q);
  for(const [a,z] of prof)g.vertex(px+x*a,py+y*a,z,d[0]*s,d[1]*s,0,cc,k,a,z,1.15);
  for(let j=1;j<prof.length-1;j++)q?g.indices.push(i,i+j+1,i+j):g.indices.push(i,i+j,i+j+1);
 }
}
export const bar=(a,b)=>a<.04?[[a,0],[0,b],[-a,0],[0,-b]]:[[a,0,.9],[a*.4,b],[-a*.4,b],[-a,0,.9],[-a*.4,-b],[a*.4,-b]];
const ringPath=(x,y,r,n=16,from=0,to=TAU)=>Array.from({length:n+1},(_,i)=>{const t=from+(to-from)*i/n;return [x+r*Math.cos(t),y+r*Math.sin(t)]});
// Stone ribs of a window: lancets below, circles with foils above. 'gone' is a list
// of holes [u, y, radius] the fire and the falling roof have knocked into them.
export function tracery(g,a,{lights=2,gone=[],c=0x59646e,size=.06,depth=.11}={}){
 const out=(x,y)=>gone.every(([u,v,r])=>Math.hypot(x-u,y-v)>r);
 const put=(path,s=1)=>{
  // Broken bars end where the hole begins.
  let run=[];const flush=()=>{if(run.length>1)mould(g,run,bar(size*s,depth*s),c,{closed:true,cap:true,shade:(x,y,i)=>.92+.12*Math.sin(x*9+y*7)});run=[]};
  for(let i=0;i<path.length;i++){
   const p=path[i];if(out(...p))run.push(p);else{if(run.length){const q=path[i-1];run.push([mix(q[0],p[0],.45),mix(q[1],p[1],.45)])}flush()}
  }flush();
 };
 const rows=(x,y0,y1)=>{const n=gone.some(([u,,r])=>Math.abs(x-u)<r)?9:1;return Array.from({length:n+1},(_,i)=>[x,mix(y0,y1,i/n)])};
 const head=(b,n,s)=>{
  if(n<2){
   // A cusped head: three small lobes below the point.
   const y=b.spring,w=b.w;put(ringPath(b.u-w*.42,y+w*.28,w*.5,6,PI*1.02,PI*.36),.62*s);put(ringPath(b.u+w*.42,y+w*.28,w*.5,6,-PI*.02,PI*.64),.62*s);put(ringPath(b.u,y+w*1.02,w*.42,6,PI*.95,PI*.05),.62*s);return;
  }
  const w=b.w/2,L={u:b.u-w,w,sill:b.sill,spring:b.spring},R={u:b.u+w,w,sill:b.sill,spring:b.spring};
  put(rows(b.u,b.sill,b.spring),s);put(outline(L,6,false),s*.9);put(outline(R,6,false),s*.9);
  const y=b.spring+b.w*1.118,q=b.w/2;put(ringPath(b.u,y,q*.95,n>2?20:10),s*.85);
  if(n>2){for(let i=0;i<6;i++){const t=i*TAU/6+PI/6,l=q/3;put(ringPath(b.u+2*l*Math.cos(t),y+2*l*Math.sin(t),l*.93,8),.5*s)}put(ringPath(b.u,y,q/3*.93,8),.5*s)}
  else for(let i=0;i<4;i++){const t=i*TAU/4+PI/4;put(ringPath(b.u+q*.47*Math.cos(t),y+q*.47*Math.sin(t),q*.4,5,t-PI*.62,t+PI*.62),.5*s)}
  head(L,n/2,s*.86);head(R,n/2,s*.86);
 };
 head(a,lights,1);
}
const WEDGE={out:.034,edge:.02,joint:.34};
// The moulded frame of an opening: ring of wedge stones on both faces, the reveal
// between them, a sloping sill. top(u) leaves out what has fallen.
export function frame(g,a,thick,top,{seed=5,c=0x6a747c,wide=.3,both=true,sill=true}={}){
 const r=rnd(seed),half=thick/2,path=outline(a,Math.max(5,Math.round((crown(a)-a.spring)/.42)));
 // Straight sides get stones of their own height, long and short in turn.
 const full=[];for(let i=1;i<path.length;i++){const p=path[i-1],q=path[i],n=Math.max(1,Math.round(Math.hypot(q[0]-p[0],q[1]-p[1])/.44));for(let j=0;j<n;j++)full.push([mix(p[0],q[0],j/n),mix(p[1],q[1],j/n)])}full.push(path[path.length-1]);
 const stands=full.map(([x,y])=>y<top(x)+.12);
 // Joints of the arch point to the centre of its curve, so the outer edge is round too.
 const R=2*a.w*(a.k||1),out=([x,y])=>{const s=x<a.u?1:-1,m=a.u+s*(R-a.w),l=Math.hypot(x-m,y-a.spring);return Math.abs(x-a.u)<.01?[0,1.18]:[(x-m)/l,(y-a.spring)/l]};
 for(let i=1;i<full.length;i++){
  if(!stands[i]||!stands[i-1])continue;const p=full[i-1],q=full[i],dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy),upright=p[1]<a.spring-.02&&q[1]<=a.spring+.02;
  const w=upright?wide*(i%2?1.45:.92):wide,s=Math.sign(-dy)||1,col=tint(c,.78+r()*.42),[ax,ay]=upright?[s,0]:out(p),[bx,by]=upright?[s,0]:out(q);
  const side=[[p[0]+ax*w,p[1]+ay*w],[p[0],p[1]],[q[0],q[1]],[q[0]+bx*w,q[1]+by*w]];
  dressed(g,side,half+.012,col,r,WEDGE);
  if(both)g.at(0,0,0,PI,()=>dressed(g,side.map(([x,y])=>[-x,y]).reverse(),half+.012,col,r,WEDGE));
 }
 let run=[];const reveal=()=>{if(run.length>1)mould(g,run,[[.05,half+.035,1.05],[-.035,half+.0,1.1],[.02,half-.13,.55],[-.05,half-.24,1],[-.05,-half+.24,1],[.02,-half+.13,.55],[-.035,-half,1.1],[.05,-half-.035,1.05]],c,{shade:(x,y,i)=>.8+.2*Math.sin(i*2.4+a.u)});run=[]};
 full.forEach((p,i)=>{if(stands[i])run.push(p);else reveal()});reveal();
 if(sill&&a.sill>.3){g.rect([a.u-a.w-.1,a.sill-.12,half+.06],[a.u+a.w+.1,a.sill-.12,half+.06],[a.u+a.w+.1,a.sill+.06,0],[a.u-a.w-.1,a.sill+.06,0],tint(c,1.12));if(both)g.rect([a.u+a.w+.1,a.sill-.12,-half-.06],[a.u-a.w-.1,a.sill-.12,-half-.06],[a.u-a.w-.1,a.sill+.06,0],[a.u+a.w+.1,a.sill+.06,0],tint(c,1.12));
  for(const s of both?[1,-1]:[1])g.box(a.u,a.sill-.17,s*(half+.03),2*a.w+.3,.12,.12,tint(c,.9))}
}
// A wall of single stones around those openings, burnt off along top(u).
export function ashlar(g,len,thick,top,holes,{seed=1,hues=COLD,row=.385,wide=.84,soot=()=>0,both=true,foot=0,loose=true}={}){
 // loose: the top is a broken edge. Otherwise the last course ends level.
 const r=rnd(seed),half=thick/2,peak=Math.max(...Array.from({length:80},(_,i)=>top((i/79-.5)*len)));
 for(let y=foot,j=0;y<peak;j++){
  const h=loose?row*(.8+r()*.42):Math.min(row*(.8+r()*.42),peak-y),m=y+h/2,ways=[];if(h<.03)break;let from=-len/2;
  for(const a of [...holes].sort((a,b)=>a.u-b.u)){const s=span(a,m,.1);if(s<0||y+h<a.sill+.05)continue;ways.push([from,a.u-s]);from=a.u+s}ways.push([from,len/2]);
  for(const [p,q] of ways){
   let x=p,first=true;
   while(x<q-.04){
    let w=wide*(.55+r()*.95);if(first&&j%2)w*=.55;first=false;if(q-x-w<.24)w=q-x;const e=x+w,mid=x+w/2,free=top(mid);
    if(m<free){
     const s=soot(mid,m),c=tint(hues[Math.floor(r()*hues.length)],(.7+r()*.55)*(1-.8*s)),up=loose&&(y+h>free-.12||m+h>top(mid));
     if(m<1.1&&r()<.5)c.lerp(color(0x3c4a3c),.45*(1-m/1.1));
     // Stones on the broken edge have lost a corner.
     const bite=up||loose&&m+h*1.02>free?h*r()*.72:0,left=r()<.5,yl=y+h-(left?bite:bite*.15),yr=y+h-(left?bite*.15:bite);
     dressed(g,[[x,y],[e,y],[e,yr],[x,yl]],half,c,r);
     if(both){const d=tint(c,.85+r()*.3);g.at(0,0,0,PI,()=>dressed(g,[[-e,y],[-x,y],[-x,yl],[-e,yr]],half,d,r))}
     const cut=tint(c,1.12);
     if(bite){
      // The rubble core lies open on top.
      const a=[yl+(r()-.4)*.13,yr+(r()-.4)*.16],k=.42+r()*.16;
      g.rect([x,yl,half],[e,yr,half],[e,a[1],half*k],[x,a[0],half*k],cut);g.rect([x,a[0],half*k],[e,a[1],half*k],[e,a[0],-half*k],[x,a[1],-half*k],tint(c,.8));g.rect([x,a[1],-half*k],[e,a[0],-half*k],[e,yr,-half],[x,yl,-half],cut);
      if(r()<.34)chunk(g,mid+(r()-.5)*w*.5,y+h+.08,(r()-.5)*thick*.5,.2+r()*.2,r,tint(c,1.05));
     }
     if(x<=-len/2+.02||m>top(x-.14))g.rect([x,y,-half],[x,y,half],[x,yl,half],[x,yl,-half],tint(c,.9));
     if(e>=len/2-.02||m>top(e+.14))g.rect([e,y,half],[e,y,-half],[e,yr,-half],[e,yr,half],tint(c,.9));
    }
    x=e;
   }
  }
  y+=h;
 }
}
// The bones of a wall: two plain sheets inside it with the same openings. They throw
// the shadow and stand for the wall in the wet floor, so the stones need neither.
export function core(g,len,thick,top,holes,c=0x4d565d,foot=0){
 const us=[];const n=Math.round(len/.62);for(let i=0;i<=n;i++)us.push(-len/2+i*len/n);for(const a of holes)for(let i=0;i<=6;i++)us.push(a.u+a.w*(i/3-1));us.sort((a,b)=>a-b);
 const lid=(a,u)=>{const R=2*a.w*(a.k||1),d=Math.min(a.w,Math.abs(u-a.u));return a.spring+Math.sqrt(Math.max(0,R*R-(d+R-a.w)**2))};
 for(let i=1;i<us.length;i++){
  const a=us[i-1],b=us[i],m=(a+b)/2;if(b-a<.004)continue;const t=[Math.max(foot,top(a+.01)-.12),Math.max(foot,top(b-.01)-.12)],h=holes.find(h=>Math.abs(m-h.u)<h.w);
  const put=(y0,y1,y2,y3)=>{if(y2-y1<.01&&y3-y0<.01)return;y2=Math.max(y2,y1+.02);y3=Math.max(y3,y0+.02);for(const z of [thick*.3,-thick*.3]){g.rect([a,y0,z],[b,y1,z],[b,y2,z],[a,y3,z],c);g.rect([b,y1,z],[a,y0,z],[a,y3,z],[b,y2,z],c)}};
  if(!h)put(foot,foot,t[1],t[0]);else{if(h.sill>foot)put(foot,foot,Math.min(h.sill,t[1]),Math.min(h.sill,t[0]));const p=lid(h,a),q=lid(h,b);if(t[0]>p||t[1]>q)put(p,q,Math.max(q,t[1]),Math.max(p,t[0]))}
 }
}
// A pier of coursed stones that narrows in steps: [[height it reaches, width,
// depth], ...]. x, z is the middle of its back, or its centre when it stands free.
export function pier(g,x,z,turn,steps,{seed=3,c=0x646e76,row=.38,free=false,soot=0,crumble=true,bone=null,single=.45}={}){
 if(bone)bone.at(x,0,z,turn,()=>{let y=0;for(const [to,w,d] of steps){bone.box(0,(y+to)/2,free?0:d/2-.02,w-.1,to-y,d-.1,tint(c,.72));y=to}});
 const r=rnd(seed),tone=()=>tint(COLD[Math.floor(r()*COLD.length)],(.72+r()*.5)*(1-soot));
 g.at(x,0,z,turn,()=>{
  let y=0;
  steps.forEach(([to,w,d],n)=>{
   const next=steps[n+1],z0=free?-d/2:0,z1=z0+d,sides=[[0,-w/2,w/2,z1],[PI/2,-z1,-z0,w/2],[-PI/2,z0,z1,w/2]];if(free)sides.push([PI,-w/2,w/2,-z0]);
   for(let j=0;y<to-.05;j++){
    const h=Math.min(row*(.85+r()*.35),to-y);
    for(const [a,p,q,t] of sides)g.at(0,0,0,a,()=>{const m=mix(p,q,(j%2?.36:.62)+(r()-.5)*.1);for(const [u,v] of q-p<single?[[p,q]]:[[p,m],[m,q]])dressed(g,[[u,y],[v,y],[v,y+h],[u,y+h]],t,tone(),r)});
    y+=h;
   }
   if(next){
    // Weathered set-off, steep so the rain runs away.
    const [,w2,d2]=next,o=free?-d2/2:0,f=o+d2,q=.4,cc=tint(c,1.15),e=.05,A=w/2+e,B=w2/2,b0=free?z0-e:z0;
    g.box(0,y-.04,(z0+z1)/2,w+2*e,.09,d+2*e,tint(c,.95));
    g.rect([-A,y,z1+e],[A,y,z1+e],[B,y+q,f],[-B,y+q,f],cc);g.rect([A,y,z1+e],[A,y,b0],[B,y+q,o],[B,y+q,f],cc);g.rect([-A,y,b0],[-A,y,z1+e],[-B,y+q,f],[-B,y+q,o],cc);if(free)g.rect([A,y,b0],[-A,y,b0],[-B,y+q,o],[B,y+q,o],cc);
   }else if(crumble){
    const e=()=>y+(r()-.3)*.34,p=[[-w/2,e(),z1],[w/2,e(),z1],[w/2,e(),z0],[-w/2,e(),z0]],o=[0,y+.1,(z0+z1)/2];
    for(let i=0;i<4;i++){const a=p[i],b=p[(i+1)%4];g.rect(a,b,o,o,tint(c,1.1));g.rect([a[0],y-.06,a[2]],[b[0],y-.06,b[2]],b,a,tint(c,.8))}
   }
  });
 });
}
// A broken stone with flat faces.
export function chunk(g,x,y,z,s,r,c,flat=.7){
 g.rotate(x,y,z,(r()-.5)*1.1,r()*TAU,(r()-.5)*1.1,()=>{
  const q=[];for(let i=0;i<8;i++)q.push([(i&1?1:-1)*s*(.34+r()*.24),(i&2?1:-1)*s*flat*(.3+r()*.26),(i&4?1:-1)*s*(.34+r()*.24)]);
  for(const [a,b,e,f] of [[4,5,7,6],[1,0,2,3],[5,1,3,7],[0,4,6,2],[6,7,3,2]])g.rect(q[a],q[b],q[e],q[f],tint(c,.72+r()*.5));
 });
}
// A heap of fallen masonry: big blocks first, crumbs around its foot.
export function heap(g,x,z,rx,rz,h,n,seed,c=0x656f77){
 const r=rnd(seed);
 for(let i=0;i<n;i++){
  const a=r()*TAU,q=Math.pow(r(),.6),big=i<n*.4,s=big?.34+r()*.42:.09+r()*.2,o=big?q*.85:.35+q*.8,y=Math.max(s*.2,h*(1-o)*(1-.3*r())+s*.1);
  chunk(g,x+Math.cos(a)*rx*o,y,z+Math.sin(a)*rz*o,s,r,tint(COLD[i%COLD.length],i%5?.95:.4));
 }
}
// Turned column of stone drums with four thin shafts, base and leaf capital.
export function column(g,x,z,h,seed,{whole=false,r0=.31,c=0x66717a,soot=.2}={}){
 const r=rnd(seed),stone=(m=1)=>tint(c,m*(1-soot));
 g.box(x,.09,z,r0*3.2,.18,r0*3.2,stone(.8));g.turn(x,.18,z,[[0,r0*1.55],[.12,r0*1.55],[.18,r0*1.35],[.24,r0*1.38],[.32,r0*1.08]],stone(1.05),0,12);
 let y=.5;
 for(let j=0;y<h-.02;j++){
  const d=Math.min(.52+r()*.22,h-y),k=.82+r()*.34,ox=(r()-.5)*.018,oz=(r()-.5)*.018,t=stone(k);
  g.turn(x+ox,y,z+oz,[[0,r0*.94,r0*.94,.35],[.025,r0,r0,.9],[d-.025,r0],[d,r0*.94,r0*.94,.35]],t,0,12,j*.4);
  y+=d;
 }
 for(let i=0;i<4;i++){const a=i*PI/2+PI/4;g.post(x+Math.sin(a)*r0*.98,.5,z+Math.cos(a)*r0*.98,r0*.3,h-.5-(whole?0:.1+r()*.3),stone(.92+i*.04),0,6)}
 if(whole){
  g.turn(x,h,z,[[0,r0*1.35],[.06,r0*1.4],[.09,r0*1.2],[.34,r0*1.75],[.38,r0*1.9],[.52,r0*1.9],[.52,0]],stone(1.1),0,8,PI/8);
  for(let i=0;i<8;i++){const a=i*PI/4;for(const [q,s] of [[.12,.1],[.26,.12]])g.ball(x+Math.sin(a+q*3)*r0*(1.2+q*1.4),h+q,z+Math.cos(a+q*3)*r0*(1.2+q*1.4),s*.75,stone(.95),0,5,s*.55)}
 }else{
  // Snapped off: a crooked crown of broken stone.
  const n=9,way=r()*TAU,e=Array.from({length:n},(_,i)=>[r0*(1+r()*.16),h+.2*Math.cos(i*TAU/n-way)+(r()-.5)*.17]),p=i=>{const a=i*TAU/n;return [x+Math.sin(a)*e[i%n][0],e[i%n][1],z+Math.cos(a)*e[i%n][0]]},o=[x+(r()-.5)*.12,h-.07-r()*.06,z+(r()-.5)*.12];
  for(let i=0;i<n;i++){const a=p(i),b=p(i+1);g.rect([a[0],h-.12,a[2]],[b[0],h-.12,b[2]],b,a,stone(.72));g.rect(a,b,o,o,stone(.62+.3*r()))}
 }
}
// ---------------------------------------------------------------- letters
// Capitals cut with a chisel: strokes on a grid of 4 by 6.
const FONT={A:'002640 1232',B:'00062635343303 3342413000',C:'4536160501103041',D:'00062644422000',E:'46060040 0333',F:'460600 0333',G:'45361605011030414323',H:'0006 4046 0343',I:'2026',J:'4641301001',K:'0006 460340',L:'060040',M:'0006234640',N:'00064046',O:'160501103041453616',P:'00063645443303',Q:'160501103041453616 2140',R:'00063645443303 2340',S:'453616050413334241301001',T:'0646 2620',U:'060110304146',V:'062046',W:'0610233046',X:'0046 0640',Y:'062346 2320',Z:'06460040',
 1:'152620',2:'05163645430040',3:'0516364544334241301001',4:'30360242',5:'460603334241301001',6:'4536160501103041423303',7:'064610',8:'13040516364544331302011030414233',9:'01103041453616050413 1343','.':'2021','-':'1333','+':'2026 0444',"'":'2625'};
// Narrow letters move closer to their neighbours.
const NARROW={I:[-1.4,2.9],'.':[-1.4,2.9],1:[-.6,4.5],' ':[0,3.7]};
export const engrave=(g,text,x,y,z,size,c,wide=.13)=>{
 const s=size/6,w=size*wide*.5,cc=color(c),room=l=>NARROW[l]||[0,5.7];let u=x-([...text].reduce((n,l)=>n+room(l)[1],0)-1.7)*s/2;
 for(const l of text){
  const [off,step]=room(l),o=u+off*s;u+=step*s;if(!FONT[l])continue;
  for(const run of FONT[l].split(' '))for(let i=2;i<run.length;i+=2){
   const a=[o+run[i-2]*s,y+run[i-1]*s],b=[o+run[i]*s,y+run[i+1]*s],d=Math.hypot(b[0]-a[0],b[1]-a[1]),tx=(b[0]-a[0])/d*w,ty=(b[1]-a[1])/d*w;
   g.rect([a[0]-tx*.8+ty,a[1]-ty*.8-tx,z],[b[0]+tx*.8+ty,b[1]+ty*.8-tx,z],[b[0]+tx*.8-ty,b[1]+ty*.8+tx,z],[a[0]-tx*.8-ty,a[1]-ty*.8+tx,z],cc);
  }
 }
};
// ---------------------------------------------------------------- headstones
export const SHAPES={
 round:(w,h)=>{const o=[[w/2,0]],y=h-w*.46;for(let i=0;i<=7;i++){const a=i*PI/14;o.push([w/2*Math.cos(a),y+w*.46*Math.sin(a)])}return o},
 pointed:(w,h)=>{const o=[[w/2,0]],y=h-w*.82;for(let i=0;i<=5;i++){const a=i*PI/15;o.push([w*Math.cos(a)-w/2,y+w*.947*Math.sin(a)])}o.push([0,h]);return o},
 shoulder:(w,h)=>{const o=[[w/2,0],[w/2,h*.7],[w*.44,h*.745],[w*.36,h*.745]],q=w*.34;for(let i=1;i<=6;i++){const a=i*PI/12;o.push([q*Math.cos(a),h*.745+(h*.255)*Math.sin(a)])}return o},
 ogee:(w,h)=>[[w/2,0],[w/2,h*.76],[w*.47,h*.82],[w*.36,h*.87],[w*.22,h*.89],[w*.12,h*.925],[w*.05,h*.975],[0,h]],
 square:(w,h)=>[[w/2,0],[w/2,h*.9],[w*.42,h],[0,h]],
 scroll:(w,h)=>{const o=[[w/2,0],[w/2,h*.62],[w*.53,h*.7],[w*.5,h*.77],[w*.42,h*.8],[w*.36,h*.77]];for(let i=1;i<=6;i++){const a=i*PI/12;o.push([w*.35*Math.cos(a),h*.78+h*.22*Math.sin(a)])}return o}
};
// A slab with a worn edge, upright in the plane z=0, foot at y=0.
// 'mid' is given for arms that hang free: their middle, and they get an underside.
export function slab(g,half,t,c,r,{moss=.5,frost=.45,both=true,snap=0,mid=null}={}){
 let o=half.concat(half.filter(p=>p[0]>.001).reverse().map(([x,y])=>[-x,y]));
 // A snapped stone ends in a slanting break.
 if(snap){const w=half[0][0],e=[[w,0]];for(let i=0;i<=7;i++){const x=w*(1-i/3.5);e.push([x,snap+x*.5+(i%2?.035:-.03)*(1+r())])}e.push([-w,0]);o=e}
 const n=o.length,h=Math.max(...o.map(p=>p[1])),m=[0,mid??h*.42],base=color(c),ice=color(0xaebcc4),wet=color(0x2b3830),b=.022,i=g.pos.length/3;
 const shade=(x,y,up=0)=>{const q=base.clone().multiplyScalar(.62+.38*smooth(0,h*.6,y)+(r()-.5)*.1);q.lerp(wet,moss*(1-smooth(.02,h*.45,y)));return q.lerp(ice,Math.max(0,up)*frost*.55)};
 const nor=k=>{const a=o[(k+n-1)%n],e=o[(k+1)%n],l=Math.hypot(e[0]-a[0],e[1]-a[1])||1;return [(e[1]-a[1])/l,-(e[0]-a[0])/l]};
 const N=o.map((_,k)=>nor(k)),C=o.map((p,k)=>shade(p[0],p[1],N[k][1]));
 for(const s of both?[1,-1]:[1]){
  const f=g.pos.length/3;
  o.forEach(([x,y],k)=>{const [a,e]=N[k];g.vertex(x,y,s*(t/2-b),a*.75,e*.75,s*.65,C[k],0,x,y);g.vertex(x-a*b*1.2,Math.max(0,y-e*b*1.2),s*t/2,a*.2,e*.2,s,C[k],0,x,y,.96)});
  const q=g.pos.length/3;g.vertex(m[0],m[1],s*t/2,0,0,s,shade(...m),0,0,0,1.04);
  for(let k=0;k<n;k++){const a=f+k*2,e=f+(k+1)%n*2;if(s>0)g.indices.push(a,e,e+1,a,e+1,a+1,a+1,e+1,q);else g.indices.push(a,e+1,e,a,a+1,e+1,a+1,q,e+1)}
 }
 const e=g.pos.length/3;
 o.forEach(([x,y],k)=>{for(const s of [1,-1])g.vertex(x,y,s*(t/2-b),...N[k],0,C[k],0,x,y,1.06)});
 for(let k=0;k<n-(mid===null);k++){const a=e+k*2,q=e+(k+1)%n*2;g.indices.push(a,a+1,q+1,a,q+1,q)}
 return h;
}
// Pale crusts of lichen: flat, uneven patches on a face at z.
export function lichen(g,w,h,z,n,r){
 for(let i=0;i<n*2;i++){
  const x=(r()-.5)*w*.8,y=h*(.2+r()*.6),s=.01+r()*r()*.05,c=tint(r()<.7?0x7c8677:0x837d5a,.6+r()*.45),k=7,e=Array.from({length:k},()=>s*(.6+r()*.6)),p=j=>[x+Math.cos(j*TAU/k)*e[j%k],y+Math.sin(j*TAU/k)*e[j%k],z+.0025];
  for(let j=1;j<k-1;j+=2)g.rect(p(0),p(j),p(j+1),p(Math.min(k-1,j+2)),c);
 }
}
// ---------------------------------------------------------------- wood and leaf
// A round limb through points, with shared normals and its own thickness everywhere.
export function limb(g,pts,rad,sides,c,k=0,ao){
 const n=pts.length,cc=color(c),base=g.pos.length/3,V=new T.Vector3(),A=new T.Vector3(),B=new T.Vector3(1,.02,.03),C=new T.Vector3();
 for(let i=0;i<n;i++){
  V.fromArray(pts[Math.min(n-1,i+1)]).sub(C.fromArray(pts[Math.max(0,i-1)])).normalize();
  A.copy(B).addScaledVector(V,-B.dot(V));if(A.lengthSq()<.01)A.set(0,0,1).addScaledVector(V,-V.z);A.normalize();B.copy(A);C.crossVectors(V,A);
  const r=typeof rad==='function'?rad(i/(n-1)):rad[i],s=ao?ao(i/(n-1)):1;
  for(let j=0;j<sides;j++){const a=j*TAU/sides,x=Math.cos(a),y=Math.sin(a),u=A.x*x+C.x*y,v=A.y*x+C.y*y,w=A.z*x+C.z*y;g.vertex(pts[i][0]+u*r,pts[i][1]+v*r,pts[i][2]+w*r,u,v,w,cc,k,j/sides,i,s)}
  if(i)for(let j=0;j<sides;j++){const a=base+(i-1)*sides+j,b=base+(i-1)*sides+(j+1)%sides;g.indices.push(a,b,b+sides,a,b+sides,a+sides)}
 }
}
// A bare, gnarled tree. levels 3 is enough for a silhouette far away.
export function bare(g,x,z,{h=7,r=.32,seed=1,levels=4,lean=[0,0],c=0x2a2826,y=0,wild=.34,roots=true,near=true}={}){
 const q=rnd(seed),keep=g.keep||=[],bark=(k)=>tint(c,.8+.3*k),V=new T.Vector3(),W=new T.Vector3();
 function grow(p,d,len,rad,level){
  const trunk=level===levels;
  if(level===1){
   // Twigs are single thorns of three faces.
   const e=p.map((v,i)=>v+d[i]*len),cc=bark(q()),i=g.pos.length/3;V.set(...d);W.set(d[1],-d[0],.3).normalize();const u=W.clone(),v=V.cross(W).normalize();
   for(let j=0;j<3;j++){const a=j*TAU/3,n=[0,1,2].map(k=>u.getComponent(k)*Math.cos(a)+v.getComponent(k)*Math.sin(a));g.vertex(...p.map((o,k)=>o+n[k]*rad),...n,cc)}
   g.vertex(...e,0,1,0,cc);if(i%3)keep.push([g.indices.length,g.indices.length+6]);for(let j=0;j<3;j++)g.indices.push(i+j,i+(j+1)%3,i+3);return;
  }
  const stout=trunk&&rad>.3,steps=trunk?near?6:stout?5:3:level===levels-1?near?4:2:near&&level>2?3:2,pts=[p],kids=[];let a=p,v=d;
  for(let i=1;i<=steps;i++){
   const w=trunk?wild*.45:wild;
   v=[v[0]+(q()-.5)*w*1.6,v[1]+(q()-.42)*w*(level>levels-2?.7:1),v[2]+(q()-.5)*w*1.6];const l=Math.hypot(...v);v=v.map(k=>k/l);
   a=[a[0]+v[0]*len/steps,Math.max(y+.25,a[1]+v[1]*len/steps),a[2]+v[2]*len/steps];pts.push(a);
   if(i<steps&&(!trunk||i/steps>.4))kids.push([a,v,i/steps]);
  }
  const end=level===2?.3:.42,flare=trunk?t=>rad*(1+.9*Math.pow(1-t,7))*(1-(1-end)*t):t=>rad*(1-(1-end)*t);
  const from=g.indices.length,sides=trunk?near||stout?9:5:level===levels-1&&near?6:level>2&&near?4:3;
  limb(g,pts,flare,sides,bark(q()),0,t=>trunk?.6+.4*Math.min(1,t*3):1);
  // Two faces of a thin branch are enough from afar.
  if(sides>4)keep.push([from,g.indices.length]);else for(let i=0;i<steps;i++)keep.push([from+i*sides*6,from+i*sides*6+12]);
  kids.push([a,v,1],[a,v,1]);
  for(const [at,w,t] of kids)for(let i=0;i<(trunk&&t<1?2:1);i++){
   const an=q()*TAU,o=.55+q()*.55,u=[w[0]*.65+Math.cos(an)*o,w[1]*.62+.12+(q()-.3)*.5,w[2]*.65+Math.sin(an)*o],l=Math.hypot(...u);
   grow(at,u.map(k=>k/l),len*(.5+q()*.28)*(1.12-.3*t)*(level===2?.8:1),rad*(1-(1-end)*t)*(.5+q()*.22),level-1);
  }
 }
 g.sway((a,b)=>[Math.max(0,b-y-h*.45)*.006,seed+a*.13],()=>grow([x,y-.12,z],[lean[0],1,lean[1]],h*.42,r,levels));
 if(roots)for(let i=0;i<6;i++){const a=i*TAU/6+q()*.7,l=.8+q()*1.1,b=[Math.cos(a),Math.sin(a)];limb(g,[[x+b[0]*r*.6,y+.34,z+b[1]*r*.6],[x+b[0]*r*1.7,y+.13,z+b[1]*r*1.7],[x+b[0]*(r+l*.55)+(q()-.5)*.2,y+.045,z+b[1]*(r+l*.55)+(q()-.5)*.2],[x+b[0]*(r+l),y-.05,z+b[1]*(r+l)]],[r*.42,r*.27,r*.15,r*.05],5,bark(.4))}
}
// Ivy climbing a face that looks towards +z of the current frame.
export function climb(g,x,y,w,h,n,seed,z=.05,hang=false){
 const r=rnd(seed),greens=[0x2f4a38,0x38553c,0x274238,0x45583a,0x544c34,0x5a3f2c],stems=[];
 for(let j=0;j<3+w;j++){let p=[x+(r()-.5)*w*.4,hang?y+h:y,z];const pts=[p];for(let i=1;i<7;i++){p=[p[0]+(r()-.5)*w*.34,p[1]+(hang?-1:1)*h/6*(.75+r()*.4),z];pts.push(p)}stems.push(pts);limb(g,pts,t=>.017*(1-.7*t),3,0x2a241d)}
 for(let i=0;i<n*1.5;i++){
  const s=stems[Math.floor(r()*stems.length)],t=Math.pow(r(),1.2)*5.98,k=Math.floor(t),f=t-k,a=s[k],b=s[k+1],deep=r(),l=.042+r()*.045,c=tint(greens[Math.floor(r()*r()*6)],.45+deep*.85);
  const u=mix(a[0],b[0],f)+(r()+r()-1)*.3*(1.2-t*.12),v=mix(a[1],b[1],f)+(r()-.5)*.25;
  // Every other leaf stays when the wall is seen from afar.
  if(i%2)(g.keep||=[]).push([g.indices.length,g.indices.length+12]);
  g.sway(()=>[.008+.016*deep,u*3+v],()=>g.rotate(u,v,z+.02+deep*.1,-.25-r()*.5,(r()-.5)*1.5,PI+(r()-.5)*1.6,()=>{
   g.rect([0,-l*.7,.02],[l*.95,-l*.35,-.012],[l*.42,l*.25,-.01],[0,l*1.15,.02],c,.05);g.rect([0,-l*.7,.02],[0,l*1.15,.02],[-l*.42,l*.25,-.01],[-l*.95,-l*.35,-.012],c,.05);
  }));
 }
}
// Iron railing along x on a low wall: spear heads, two rails. Written lean, since
// a hundred and eighty metres of it stand around the graves.
export function spears(g,x0,x1,z,y,h,{gap=.15,c=0x222d33,r,gone=()=>false}={}){
 const n=Math.round((x1-x0)/gap),q=(x1-x0)/n,t=.0125;
 for(const k of [.12,.84])g.box((x0+x1)/2,y+h*k,z,x1-x0,.035,.022,c,.5);
 for(let i=0;i<n;i++){
  const x=x0+(i+.5)*q;if(gone(x))continue;const v=y+h+(r()-.5)*.03,p=x+(r()<.05?(r()-.5)*.24:0),s=.028;
  g.rect([x-t,y,z-t],[x,y,z+t],[p,v,z+t],[p-t,v,z-t],c,.45);g.rect([x,y,z+t],[x+t,y,z-t],[p+t,v,z-t],[p,v,z+t],c,.45);
  // Leaf-shaped point, flat like a real casting.
  g.rect([p,v-.015,z],[p+s,v+.05,z],[p,v+.16,z],[p-s,v+.05,z],c,.6);
 }
}
// ---------------------------------------------------------------- air
// Smoke over the far chimneys and moonbeams in the nave, one draw call. Each
// row: [kind, x, y, z, width, height, strength, lean]. kind 0 is a plume that
// always faces the viewer, 1 a beam given by its lower end; it points to the moon.
export function vapour(root,list,noise){
 const at=[],shape=[],side=[],index=[],u={time:{value:0},smoke:{value:noise}};
 for(const [kind,x,y,z,w,h,a,lx=0] of list){
  const n=kind?1:7;for(let j=0;j<n;j++){const i=at.length/3;for(const [p,k] of [[-1,0],[1,0],[1,1],[-1,1]]){const q=(j+k)/n;at.push(x-(kind?h*q*14/17:0),y+(kind?h*q:0),z-(kind?h*q*2:0));side.push(p,q,kind,x*.137%1);shape.push(w,h,a,lx)}
  index.push(i,i+1,i+2,i,i+2,i+3)}
 }
 const g=new T.BufferGeometry();for(const [n,a,k] of [['position',at,3],['side',side,4],['shape',shape,4]])g.setAttribute(n,new T.Float32BufferAttribute(a,k));g.setIndex(index);
 const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
  vertexShader:`attribute vec4 side,shape;varying vec4 spot;varying vec2 weight;
   void main(){spot=side;weight=vec2(shape.z,1.);vec4 mv=modelViewMatrix*vec4(position,1.);
    if(side.z<.5){mv.xy+=vec2(side.x*shape.x*(.22+side.y*1.9)+side.y*side.y*shape.w,side.y*shape.y);}
    else{vec3 axis=normalize((modelViewMatrix*vec4(-14.,17.,-34.,0.)).xyz);vec3 across=normalize(cross(axis,normalize(mv.xyz)));mv.xyz+=across*side.x*shape.x;weight.y=smoothstep(1.5,5.,-mv.z);}
    gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`uniform sampler2D smoke;uniform float time;varying vec4 spot;varying vec2 weight;
   void main(){float e=1.-abs(spot.x),n;vec4 c;
    if(spot.z<.5){vec2 p=vec2(spot.x*.007*(.3+spot.y)+spot.w,spot.y*.021-time*.0009+spot.w*3.);n=texture2D(smoke,p).r*.6+texture2D(smoke,p*2.3+.4).g*.4;
     // Thick and dark over the pot, torn and pale higher up.
     float a=weight.x*smoothstep(0.,.4,e+.5*(n-.5))*smoothstep(0.,.03,spot.y)*pow(1.-spot.y,1.15)*smoothstep(.12,.62,n+.42-.5*spot.y);c=vec4(mix(vec3(.022,.03,.042),vec3(.07,.098,.122),spot.y)*a,a);}
    else{n=texture2D(smoke,vec2(spot.x*.02+spot.w,spot.y*.012+time*.0004)).r;float a=weight.x*weight.y*e*e*(3.-2.*e)*smoothstep(0.,.25,spot.y)*(1.-smoothstep(.7,1.,spot.y))*(.55+.7*n);c=vec4(vec3(.42,.55,.72)*a,0.);}
    gl_FragColor=c;
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`}));
 m.name='Smoke and moonbeams';m.frustumCulled=false;m.renderOrder=2;m.layers.set(1);root.add(m);return t=>{u.time.value=t};
}
