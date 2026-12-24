import * as T from 'three';
export const {PI,sin,cos,sqrt,abs,min,max,exp,atan2,acos,pow}=Math;
export const tau=PI*2, mix=(x,y,t)=>x+(y-x)*t, clamp=(x,a=0,b=1)=>max(a,min(b,x));
export function ramp(a,b,x){const t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
export const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const colors=new Map();
// A forearm turns along with the hand. How far, for a hand turned like `end` on a forearm
// turned like `arm`: more than half the way, and back to nothing where left and right meet.
const turned=(arm,end)=>{
 const w=arm.w*end.w+arm.x*end.x+arm.y*end.y+arm.z*end.z,y=arm.w*end.y-arm.y*end.w-arm.z*end.x+arm.x*end.z;
 return 2*Math.atan2(w<0?-y:y,abs(w));
};
export function pronation(arm,end){const a=turned(arm,end);return .6*a*(1-ramp(2.2,3.1,abs(a)))}
// The same in motion: past half a turn it goes on in the same direction, and it
// never jumps. ease is 1 for a still picture.
export function pronate(arm,end,memory,ease){
 let a=turned(arm,end);const last=memory.twist||0;
 if(ease<1){if(abs(a-last/.6)>PI)a+=a<0?tau:-tau;if(abs(a)>4.2)a-=a>0?tau:-tau;a=.6*a;return memory.twist=last+clamp(a-last,-1.6*ease,1.6*ease)}
 return memory.twist=pronation(arm,end);
}
export function shade(c,m=1,rough=.79,metal=0,surface=0,emit=0){
  if(typeof c==='object')return {...c,r:c.r*m,g:c.g*m,b:c.b*m};
  let rgb=colors.get(c);
  if(!rgb){colors.set(c,rgb=new T.Color(c));}
  return {r:rgb.r*m,g:rgb.g*m,b:rgb.b*m,rough,metal,surface,emit};
}
export const brass=shade(0xe4b365,1.04,.34,.72,1);
export const gilt=shade(0xffdb8a,1.26,.27,.68,1);
export const bronze=shade(0x87512a,.95,.42,.55,1);
export const iron=shade(0x586371,1,.29,.69,1);
export const pewter=shade(0xc5c7be,1,.31,.7,1);
export const coal=shade(0x1d1b20,.85,.58,.02,1);
export const leather=(color,t=1)=>shade(color,t,.52,.06,1);
export const cloth=(color,t=1)=>shade(color,t,.84,0,2);
export const tweed=(color,t=1)=>shade(color,t,.91,0,3);
export const bulb=(color,t=2)=>shade(color,1,.35,.03,0,t);
let material;
// How wide a line must at least be on screen: half of it, as a share of the picture at distance 1.
// view.js sets it with the resolution. Wires, strands and lids narrower than that grow to it,
// otherwise they fall apart into dots on Low. Folds in the skin (point.thin with a negative width)
// go the other way: too thin to be drawn whole, they sink away and leave the painted shading.
export const fine={value:0};
export const slim=(p,x,y,z,w,fold=false)=>{p.thin=[x/w,y/w,z/w,fold?-w:w];return p};
function costume(){
 if(material)return material;
 // Red channel controls worn leather, green controls twill, blue controls
 // herringbone stitches. Surface weights stay fixed on each moving bone.
 const N=256, bytes=new Uint8Array(N*N*4);
 let seed=762374;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const noise=Float32Array.from({length:N*N},random);
 const get=(x,y)=>noise[(x&255)+256*(y&255)];
 const smooth=(x,y)=>{
   const a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b;
   return mix(mix(get(a,b),get(a+1,b),u),mix(get(a,b+1),get(a+1,b+1),u),v);
 };
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
   const k=4*(y*N+x),r=get(x,y);
   const p=smooth(x/4,y/4),stain=smooth(x/16,y/16);
   const u=abs((x%24)-12);
   const dent=pow(max(0,1-abs(p-.38)*12),.9);
   bytes[k]=255*clamp(.24+r*.28+p*.26+stain*.14-dent*.29);
   bytes[k+1]=255*clamp(.28+r*.39+.15*sin(tau*(x-y)/4)+.09*sin(tau*y/4)+.04*p);
   bytes[k+2]=255*clamp(.23+r*.31+.16*sin(tau*(u+y)/6)+.19*(x%24<12?1:0)+.07*sin(tau*y/3)+.09*p);
   bytes[k+3]=255*r;
 }
 const pattern=new T.DataTexture(bytes,N,N);
 pattern.wrapS=pattern.wrapT=T.RepeatWrapping;
 pattern.generateMipmaps=true;pattern.minFilter=T.LinearMipMapLinearFilter;pattern.magFilter=T.LinearFilter;
 pattern.needsUpdate=true;
 const creases=rumple(N);
 material=new T.MeshStandardMaterial({vertexColors:true,metalness:0,roughness:.7,envMapIntensity:1.04});
 material.name='Kettlegate · wool, brass & oilskin';
 material.onBeforeCompile=shader=>{
   shader.uniforms.castFibre={value:pattern};shader.uniforms.castCrease={value:creases};shader.uniforms.castFine=fine;
   shader.vertexShader='attribute vec4 tailoring,slim; uniform float castFine; varying vec4 vTrim; varying vec2 vWeave;\n'+shader.vertexShader
    .replace('#include <begin_vertex>','#include <begin_vertex>\n vTrim=tailoring; vWeave=uv;')
    .replace('#include <skinning_vertex>',`#include <skinning_vertex>
     if(slim.w!=0.){
      float far=-(modelViewMatrix*vec4(transformed,1.)).z,wide=abs(slim.w)*.004,need=far*castFine/projectionMatrix[1][1];
      vec3 outward=slim.xyz;
      #ifdef USE_SKINNING
       outward=(skinMatrix*vec4(outward,0.)).xyz;
      #endif
      transformed+=outward*(slim.w>0.?max(0.,min(need,wide+.0021)-wide):-wide*smoothstep(.4,.6,need/wide));
     }`);
   shader.fragmentShader='uniform sampler2D castFibre,castCrease; varying vec4 vTrim; varying vec2 vWeave;\n'+shader.fragmentShader
    .replace('#include <color_fragment>',`#include <color_fragment>
      // 1 leather and metal, 2 cloth, 3 tweed, 4 skin, 5 hair combed along v,
      // -1 piping: a hair's breadth wide, it must not collect the light of the rim.
      float kind=vTrim.z;
      vec4 texel=texture2D(castFibre,kind>4.5?vWeave*vec2(1.6,.07):vWeave);
      // Worn cloth is never flat: slope of the creases, their depth, and stains.
      vec4 fold=texture2D(castCrease,vWeave*.4);float limp=kind<.5||kind>3.5?0.:kind<1.5?.35:1.,broad=fold.a;
      float wear=kind<.5?0.:kind<1.5?(texel.r-.54)*.59:kind<2.5?(texel.g-.5)*.49:kind<3.5?(texel.b-.52)*.91:kind<4.5?(texel.r-.54)*.13:(texel.b-.5)*.8;
      diffuseColor.rgb*=(1.+wear+(kind<.5||kind>3.5?0.:(broad-.5)*.42))*(1.-.42*limp*fold.b);
      #ifdef CAST_GLOW
       totalEmissiveRadiance+=diffuseColor.rgb*(vTrim.w<0.?-vTrim.w*castGlow:vTrim.w);
      #else
       totalEmissiveRadiance+=diffuseColor.rgb*max(0.,vTrim.w);
      #endif
    `)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(vTrim.x-.21*wear,.17,.98);')
    .replace('#include <metalnessmap_fragment>','float metalnessFactor=vTrim.y;')
    .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
       // Weave, pores and scratches also catch the light.
       vec3 px=dFdx(vViewPosition),py=dFdy(vViewPosition),ex=cross(py,normal),ey=cross(normal,px);
       float area=dot(px,ex);
       float deep=kind<.5?0.:kind>4.5?.0011:kind>3.5?.0009:.0013;
       vec2 slope=(fold.rg*2.-1.)*.105*limp;
       vec3 towards=normalize(vViewPosition);
       if(kind<-.5)normal=normalize(normal+2.*towards);
       else{
        vec3 bent=abs(area)*normal-sign(area)*((deep*dFdx(wear)-dot(slope,dFdx(vWeave)))*ex+(deep*dFdy(wear)-dot(slope,dFdy(vWeave)))*ey);
        // Seen exactly edge-on there is no slope to measure.
        if(dot(bent,bent)>0.)normal=normalize(bent);
       }
       // A fold seen edge-on would throw the whole rim light into single pixels.
       normal=normalize(normal+max(0.,.16-dot(normal,towards))*towards);`)
    .replace('#include <opaque_fragment>',`
       // Only shapes light that is already there, so nobody glows at night.
       float seen=clamp(dot(normal,normalize(vViewPosition)),0.,1.),nap=pow(1.-seen,3.);
       float woven=step(1.5,kind)*step(kind,3.5),flesh=step(3.5,kind)*step(kind,4.5);
       outgoingLight*=1.+nap*woven*.35+flesh*vec3(.2,.05,.0)*(1.-seen*.7);
       #include <opaque_fragment>
    `);
 };
 return material;
}

// One tile of crumpled cloth: long creases, mostly along v, that meet and part.
// Red and green hold the slope, blue the depth, alpha soft stains.
function rumple(N){
 let seed=40127;const table=Float32Array.from({length:4096},()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296));
 const noise=(u,v,w,h,k)=>{const x=u*w,y=v*h,i=Math.floor(x),j=Math.floor(y),a=ramp(0,1,x-i),b=ramp(0,1,y-j),g=(p,q)=>table[((p%w+w)%w)+((q%h+h)%h)*w+k];return mix(mix(g(i,j),g(i+1,j),a),mix(g(i,j+1),g(i+1,j+1),a),b)};
 const H=new Float32Array(N*N),bytes=new Uint8Array(N*N*4),sharp=n=>pow(1-abs(2*n-1),4);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const u=x/N,v=y/N,U=u+.07*(noise(u,v,5,4,900)-.5),V=v+.09*(noise(u,v,4,5,1300)-.5);
  H[y*N+x]=.62*sharp(noise(U,V,8,2,0))*noise(u,v,4,4,500)*1.6+.24*sharp(noise(U,V,14,5,200))*noise(u,v,5,5,700)*1.5;
 }
 const at=(x,y)=>H[(x&N-1)+N*(y&N-1)];
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const k=4*(y*N+x),gx=(at(x+1,y)-at(x-1,y))*.5,gy=(at(x,y+1)-at(x,y-1))*.5;
  bytes[k]=127.5+127.5*clamp(gx*8,-1,1);bytes[k+1]=127.5+127.5*clamp(gy*8,-1,1);bytes[k+2]=255*clamp(at(x,y));bytes[k+3]=255*(.5*noise(x/N,y/N,6,6,2000)+.3*noise(x/N,y/N,15,15,2100)+.2*noise(x/N,y/N,31,31,2400));
 }
 const t=new T.DataTexture(bytes,N,N);t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;t.minFilter=T.LinearMipMapLinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true;return t;
}

// The drowned: the same cloth, but only part of it is there, and less towards the feet.
function spectre(){
 const cloth=costume(),m=cloth.clone(),fade={value:1};m.name='Kettlegate · drowned';m.userData.fade=fade;m.customProgramCacheKey=()=>'spectre';
 m.onBeforeCompile=shader=>{
  cloth.onBeforeCompile(shader);shader.uniforms.spectreFade=fade;
  shader.vertexShader='varying float vRise;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vRise=position.y;');
  shader.fragmentShader='uniform float spectreFade; varying float vRise;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   float there=spectreFade*mix(.0,.8,smoothstep(.02,.95,vRise));
   if(there<fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715)))))discard;
   #include <color_fragment>`)
   .replace('#include <opaque_fragment>','outgoingLight+=vec3(.05,.42,.4)*pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.2)*(.35+.65*spectreFade);\n #include <opaque_fragment>');
 };
 return m;
}

// The same cloth, with parts that light up on demand: their emission is negative.
function kindled(){
 const cloth=costume(),m=cloth.clone(),glow={value:0},flash={value:0};m.name='Kettlegate · kindled';Object.assign(m.userData,{glow,flash});m.defines={...m.defines,CAST_GLOW:1};
 m.onBeforeCompile=shader=>{cloth.onBeforeCompile(shader);Object.assign(shader.uniforms,{castGlow:glow,castFlash:flash});shader.fragmentShader='uniform float castGlow,castFlash;\n'+shader.fragmentShader.replace('#include <opaque_fragment>','float struck=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);outgoingLight+=vec3(1.1,.7,.36)*castFlash*(.03+struck*struck*struck*.9);\n#include <opaque_fragment>')};
 return m;
}

// Indexed strips form closed volumes, with hand-placed cuffs, seams and creases.
// All parts bind into one draw call. Ordinarily a vertex follows one bone.
export class Cutter{
 constructor(){
   this.bones=[];this.pos=[];this.colors=[];this.trim=[];this.slim=[];this.uv=[];this.indices=[];
   this.skin=[];this.weights=[];this.welded=[];this.weld=false;this.origins=[];this.active=0;this.joint(null,0,0,0,'root');
 }
 joint(parent,x,y,z,name=''){
   const bone=new T.Bone();bone.name=name;
   if(parent) parent.add(bone);
   const o=parent?this.origins[parent.index]:[0,0,0];
   this.origins.push([x,y,z]);bone.position.set(x-o[0],y-o[1],z-o[2]);bone.index=this.bones.length;
   this.bones.push(bone);
   return bone;
 }
 // Coordinates of all shapes use the initial T-pose's space.
 bind(bone){this.active=bone.index;return this}
 v(point,c,uv){
   const [x,y,z,tint=1,other=0,h=0,third=0,h3=0,fourth=0,h4=0,base=this.active]=point;
   const i=this.pos.length/3;if(this.weld)this.welded.push(i);const a=typeof c==='object'?c:shade(c);
   this.pos.push(x,y,z);
   this.colors.push(a.r*tint,a.g*tint,a.b*tint);
   this.trim.push(a.rough,a.metal,a.surface,a.emit);
   const w=point.thin;if(w&&abs(w[3])<.004)this.slim.push(...w.slice(0,3).map(v=>clamp(v,-1,1)*127),w[3]/.004*127);else this.slim.push(0,0,0,0);
   this.uv.push(...(uv||[(x+.55*z)*3.25,(y-.35*z)*3.25]));
   this.skin.push(base,other,third,fourth);this.weights.push(1-h-h3-h4,h,h3,h4);
   return i;
 }
 face(a,b,c,t,flip=false){
   const ia=this.v(a,t),ib=this.v(b,t),ic=this.v(c,t);
   this.indices.push(ia,flip?ic:ib,flip?ib:ic);
 }
 quad(a,b,c,d,t,flip=false){
   const ia=this.v(a,t),ib=this.v(b,t),ic=this.v(c,t),id=this.v(d,t);
   if(flip)this.indices.push(ia,ic,ib,ic,ia,id);
   else this.indices.push(ia,ib,ic,ic,id,ia);
 }
 // Lofts are specified bottom to top. Positive angle moves +Z towards +X.
 grid(m,n,make,t,closed=true,flip=false,uv=null){
   let prev;
   for(let j=0;j<=m;j++){
     let row=[];
     for(let i=0;i<(closed?n:n+1);i++){
       const point=make(j,i,i/n,j/m);
       const color=typeof t==='function'?t(j,i,i/n,j/m):t;
       row.push(this.v(point,color,uv?.(j,i)));
     }
     if(j) for(let i=0;i<n;i++){
       let k=closed?(i+1)%n:i+1;
       if(flip)this.indices.push(prev[i],row[k],prev[k],row[k],prev[i],row[i]);
       else this.indices.push(prev[i],prev[k],row[k],row[k],row[i],prev[i]);
     }
     prev=row;
   }
 }
 // [height, x-radius, z-radius, z center, x center, occlusion]
 body(rows,t,n=12,warp=null,cap=true){
   const xy=(j,i,u)=>{
     const [y,rx,rz,z=0,x=0,l=1]=rows[j], s=sin(tau*u),c=cos(tau*u);
     const p=[x+rx*s,y,z+rz*c,l];
     return warp?warp(p,s,c,j,i,u):p;
   };
   this.grid(rows.length-1,n,xy,t);
   if(cap)for(const j of [0,rows.length-1]){
     const [y,rx,rz,z=0,x=0,l=1]=rows[j];
     const c=typeof t==='function'?t(j,0,0,0):t;
     // The lid of a bent shape lies in the middle of its own rim.
     const rim=Array.from({length:n},(_,i)=>xy(j,i,i/n)),mid=warp?[0,1,2].map(k=>rim.reduce((m,q)=>m+q[k]/n,0)):[x,y,z];
     const o=this.v([...mid,l*(j?1:.6)],c);
     const p=rim.map(q=>this.v(q,c));
     for(let i=0;i<n;i++){
       let k=(i+1)%n;this.indices.push(o,j?p[i]:p[k],j?p[k]:p[i]);
     }
   }
 }
 ball(x,y,z,rx,ry,rz,t,n=10,m=6,warp){
   const rows=[];
   for(let j=0;j<=m;j++){
     const a=PI*j/m-PI/2,b=max(.002,cos(a));
     rows.push([y+ry*sin(a),rx*b,rz*b,z,x,.91+.09*sin(a)]);
   }
   this.body(rows,t,n,warp,false);
 }
 // Tubes with a parallel-transport frame. Each point can override the radius.
 pipe(points,r,t,n=6,cap=true,fold=false){
   let basis;
   const rings=points.map((p,j)=>{
      const [x,y,z,w=r,l=1,...bone]=p;
      const dir=vec(...points[min(points.length-1,j+1)]).sub(vec(...points[max(0,j-1)])).normalize();
      if(!basis||abs(dir.dot(basis))>.99)basis=abs(dir.z)>.94?vec(1,0,0):vec(0,0,1);
      const b=vec().crossVectors(dir,basis).normalize();
      basis=vec().crossVectors(b,dir).normalize();
      return Array.from({length:n},(_,i)=>{
        const u=cos(tau*i/n)*w,v=sin(tau*i/n)*w;
        const X=u*basis.x+v*b.x,Y=u*basis.y+v*b.y,Z=u*basis.z+v*b.z;return slim([x+X,y+Y,z+Z,l,...bone],X,Y,Z,w,fold);
      });
   });
   this.grid(points.length-1,n,(j,i)=>rings[j][i],t);
   if(cap)for(const j of [0,points.length-1]){
     const c=typeof t==='function'?t(j,0):t;
     const p=rings[j].map(r=>this.v(r,c));
     for(let i=1;i<n-1;i++)this.indices.push(p[0],j?p[i]:p[i+1],j?p[i+1]:p[i]);
   }
 }
 band(x,y,z,rx,rz,h,t,n=12,warp=null){
   this.body([[y-h/2,rx,rz,z,x],[y+h/2,rx,rz,z,x]],t,n,warp,false);
 }
 block(x,y,z,w,h,d,t){
   const a=w/2,b=h/2,c=d/2;
   for(let s of [-1,1]){
     this.quad([x-a,y-b,z+c*s],[x+a,y-b,z+c*s],[x+a,y+b,z+c*s],[x-a,y+b,z+c*s],t,s<0);
     this.quad([x+a*s,y-b,z+c],[x+a*s,y-b,z-c],[x+a*s,y+b,z-c],[x+a*s,y+b,z+c],t,s<0);
     this.quad([x-a,y+b*s,z-c],[x-a,y+b*s,z+c],[x+a,y+b*s,z+c],[x+a,y+b*s,z-c],t,s<0);
   }
 }
 // Coat lapels, carved leather trim and braiding.
 braid(path,h,t,normal=[0,0,1]){
   const n=vec(...normal);
   const rings=path.map((p,j)=>{
     const axis=vec(...path[min(path.length-1,j+1)]).sub(vec(...path[max(0,j-1)])).normalize();
     const w=p[3]??h;
     const across=vec().crossVectors(axis,n).normalize().multiplyScalar(w);
     const o=vec(...p);
     return [o.clone().sub(across).toArray(),o.clone().addScaledVector(n,w*.27).toArray(),o.clone().add(across).toArray()];
   });
   this.grid(path.length-1,2,(j,i)=>rings[j][i],t,false);
 }
 // Surfaces that meet edge to edge share their normals, so no seam shows.
 join(normal){
   const seen=new Map(),p=this.pos;
   for(const i of this.welded){
     const k=[0,1,2].map(q=>Math.round(p[i*3+q]*4e4)).join();
     const n=[normal.getX(i),normal.getY(i),normal.getZ(i)],o=seen.get(k);
     if(o){o.list.push(i);o.n=o.n.map((v,q)=>v+n[q])}else seen.set(k,{list:[i],n});
   }
   for(const {list,n} of seen.values())if(list.length>1){const l=Math.hypot(...n)||1;for(const i of list)normal.setXYZ(i,n[0]/l,n[1]/l,n[2]/l)}
 }
 finish(ghost=false,lit=false){
   const geo=new T.BufferGeometry();
   for(const [k,a,n] of [['position',this.pos,3],['color',this.colors,3],['uv',this.uv,2],['tailoring',this.trim,4],['skinWeight',this.weights,4]]){
     geo.setAttribute(k,new T.Float32BufferAttribute(a,n));
   }
   geo.setAttribute('slim',new T.Int8BufferAttribute(this.slim.map(Math.round),4,true));
   geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(this.skin,4));
   geo.setIndex(this.indices);geo.computeVertexNormals();this.join(geo.attributes.normal);
   const mesh=new T.SkinnedMesh(geo,ghost?spectre():lit?kindled():costume());
   const skeleton=new T.Skeleton(this.bones);
   mesh.add(this.bones[0]);mesh.bind(skeleton);
   // Conservative volume for lunges, staff tips and coat tails.
   mesh.boundingSphere=new T.Sphere(vec(0,.98,0),2.16);
   mesh.castShadow=!ghost;mesh.receiveShadow=true;
   return mesh;
 }
}
