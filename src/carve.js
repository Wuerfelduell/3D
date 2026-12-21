import * as T from 'three';
export const PI=Math.PI, TAU=PI*2, clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
export const rnd=seed=>()=> (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
const colors=new Map();
export function color(c){
 if(c?.isColor)return c;
 if(!colors.has(c))colors.set(c,new T.Color(c));
 return colors.get(c);
}
export const tint=(c,m)=>color(c).clone().multiplyScalar(m);
export function canvas(w,h,paint,repeat=false){
 const el=document.createElement('canvas');el.width=w;el.height=h;
 paint(el.getContext('2d'),w,h);
 const tex=new T.CanvasTexture(el);
 if(repeat)tex.wrapS=tex.wrapT=T.RepeatWrapping;
 tex.anisotropy=4;
 return tex;
}
export function quad(group,texture,x,y,z,w,h,ang=0,glow=false){
 texture.colorSpace=T.SRGBColorSpace;
 const mat=glow?new T.MeshBasicMaterial({map:texture,color:new T.Color(1.7,1.4,1.05),transparent:true,depthWrite:false}):
 new T.MeshPhongMaterial({map:texture,alphaTest:.38,side:T.DoubleSide});
 const m=new T.Mesh(new T.PlaneGeometry(w,h),mat);m.position.set(x,y,z);m.rotation.y=ang;
 m.receiveShadow=true;group.add(m);return m;
}
// Static details are written straight into the district's buffers. 'finish'
// is the surface type: 0 matte, 1 brass, 2+ internal light, -1 brick.
const V=new T.Vector3(),N=new T.Vector3(),Q=new T.Quaternion(),Y=new T.Vector3(0,1,0),E=new T.Euler();
export class Carve{
 constructor(){this.pos=[];this.norm=[];this.colors=[];this.uv=[];this.finish=[];this.indices=[];this.m=new T.Matrix4();this.normal=new T.Matrix3()}
 transform(x,y,z,q,fn){
  const was=this.m;
  this.m=was.clone().multiply(new T.Matrix4().makeRotationFromQuaternion(q).setPosition(x,y,z));
  this.normal.setFromMatrix4(this.m);fn(this);
  this.m=was;this.normal.setFromMatrix4(this.m);
 }
 at(x,y,z,angle,fn){this.transform(x,y,z,Q.setFromAxisAngle(Y,angle),fn)}
 rotate(x,y,z,rx,ry,rz,fn){this.transform(x,y,z,Q.setFromEuler(E.set(rx,ry,rz,'YXZ')),fn)}
 vertex(x,y,z,nx,ny,nz,c,k=0,u=x,v=y,ao=1){
  const p=V.set(x,y,z).applyMatrix4(this.m);
  this.pos.push(p.x,p.y,p.z);
  N.set(nx,ny,nz).applyMatrix3(this.normal);
  this.norm.push(N.x,N.y,N.z);this.colors.push(c.r*ao,c.g*ao,c.b*ao);
  this.finish.push(k);this.uv.push(u,v);
 }
 rect(a,b,c,d,col,finish=0,w=1,h=1,fade=1){
  const n=N.fromArray(b).sub(V.fromArray(a)).cross(V.fromArray(d).sub(new T.Vector3(...a))).normalize();
  const i=this.pos.length/3, cc=color(col),nx=n.x,ny=n.y,nz=n.z;
  this.vertex(...a,nx,ny,nz,cc,finish,0,0,fade);this.vertex(...b,nx,ny,nz,cc,finish,w,0,fade);
  this.vertex(...c,nx,ny,nz,cc,finish,w,h);this.vertex(...d,nx,ny,nz,cc,finish,0,h);
  this.indices.push(i,i+1,i+2,i,i+2,i+3);
 }
 box(x,y,z,w,h,d,c,k=0,ao=.84){
  const x1=x-w/2,x2=x+w/2,y1=y-h/2,y2=y+h/2,z1=z-d/2,z2=z+d/2,i=this.pos.length/3,cc=color(c);
  const a=[x1,y1,z2],b=[x2,y1,z2],e=[x1,y2,z2],f=[x2,y2,z2],g=[x1,y1,z1],l=[x2,y1,z1],u=[x1,y2,z1],v=[x2,y2,z1];
  this.rect(a,b,f,e,cc,k,w,h,ao);this.rect(l,g,u,v,cc,k,w,h,ao);
  this.rect(b,l,v,f,cc,k,d,h,ao);this.rect(g,a,e,u,cc,k,d,h,ao);
  this.rect(e,f,v,u,cc,k,w,d);this.rect(g,l,b,a,cc,k,w,d);
  return i;
 }
 // Turned timber, cast iron, finials and glass. Each row is [height,radius,depth?,shade?].
 turn(x,y,z,rows,c,k=0,sides=12,shift=0){
  const cc=color(c);
  for(let j=1;j<rows.length;j++){
   const [a,r,t=r,aa=1]=rows[j-1],[b,s,u=s,ab=1]=rows[j],base=this.pos.length/3;
   const dr=r-s,dh=b-a,inv=1/(Math.sqrt(dr*dr+dh*dh)||1),rx=dh*inv,dy=dr*inv;
   for(let p=0;p<sides;p++){
    let an=p*TAU/sides+shift,sn=Math.sin(an),cs=Math.cos(an);
    this.vertex(x+r*sn,y+a,z+t*cs,sn*rx,dy,cs*rx,cc,k,r*an,a,aa);
    this.vertex(x+s*sn,y+b,z+u*cs,sn*rx,dy,cs*rx,cc,k,s*an,b,ab);
    const m=base+p*2,n=base+((p+1)%sides)*2;
    this.indices.push(m,n,n+1,m,n+1,m+1);
   }
  }
 }
 post(x,y,z,r,h,c,k=0,sides=8,top=r,cap=true){
  const rows=[[0,r,r,.73],[h,top]];if(cap)rows.push([h,0]);this.turn(x,y,z,rows,c,k,sides);
 }
 ball(x,y,z,r,c,k=0,sides=10,sy=r,sz=r){
  const cc=color(c),layers=Math.max(4,Math.ceil(sides*.65));
  for(let j=0;j<=layers;j++)for(let p=0;p<sides;p++){
   const phi=j*PI/layers-PI/2,a=p*TAU/sides,dx=Math.sin(a)*Math.cos(phi),dz=Math.cos(a)*Math.cos(phi),dy=Math.sin(phi),n=this.pos.length/3;
   this.vertex(x+r*dx,y+sy*dy,z+sz*dz,dx,dy,dz,cc,k,r*a,sy*phi,.85+.15*dy);
   if(j){let b=n-sides,m=p===sides-1?b-sides+1:b+1;this.indices.push(b,m,m+sides,b,m+sides,n)}
  }
 }
 rod(a,b,r,c,k=0,sides=6,top=r){
  const len=V.fromArray(b).sub(N.fromArray(a)).length(); if(len<.00001)return;
  this.transform(...a,Q.setFromUnitVectors(Y,V.normalize()),g=>g.post(0,0,0,r,len,c,k,sides,top,false));
 }
 line(arr,r,c,k=0,n=6){for(let i=1;i<arr.length;i++)this.rod(arr[i-1],arr[i],r,c,k,n)}
 ring(x,y,z,r,t,c,k=0,steps=24,from=0,to=TAU,ry=r){
  let a;for(let i=0;i<=steps;i++){
   const th=from+(to-from)*i/steps,b=[x+r*Math.cos(th),y+ry*Math.sin(th),z];
   if(i)this.rod(a,b,t,c,k,6);a=b;
  }
 }
 make(mat,parent,shadow=true){
  if(!this.pos.length)return;
  const g=new T.BufferGeometry();
  for(let [key,arr,n] of [['position',this.pos,3],['normal',this.norm,3],['color',this.colors,3],['uv',this.uv,2],['finish',this.finish,1]])
   g.setAttribute(key,new T.Float32BufferAttribute(arr,n));
  g.setIndex(this.indices);g.computeBoundingSphere();
  let m=new T.Mesh(g,mat);m.castShadow=shadow;m.receiveShadow=true;parent?.add(m);return m;
 }
}
export function masonry(noise){
 const map=canvas(768,768,(c,w,h)=>{
  const random=rnd(367);c.fillStyle='#575757';c.fillRect(0,0,w,h);
  for(let j=0;j<20;j++)for(let i=-1;i<10;i++){
   const x=(i+j%2*.5)*w/10,y=j*h/20,b=161+Math.floor(random()*84);
   c.fillStyle='rgb('+[b,b*.996,b*.97]+')';c.beginPath();c.roundRect(x+1.5,y+1.5,w/10-3,h/20-3,3);c.fill();
   c.fillStyle='rgba(255,255,255,.32)';c.fillRect(x+4,y+h/20-4,w/10-8,3);
   c.fillStyle='rgba(15,10,3,.36)';c.fillRect(x+3,y,w/10-6,3);
   for(let n=0;n<36;n++){c.fillStyle='rgba(35,13,9,'+random()*.15+')';c.fillRect(x+random()*65,y+random()*36,random()*12,random()*5)}
  }
 },true);
 const m=new T.MeshPhongMaterial({vertexColors:true,shininess:38,specular:0x656568});
 m.onBeforeCompile=s=>{
  s.uniforms.brickMap={value:map};s.uniforms.patina={value:noise};
  s.vertexShader='attribute float finish; varying vec3 vSurface, vReal;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vSurface=vec3(uv,finish);vReal=(modelMatrix*vec4(position,1.)).xyz;');
  s.fragmentShader='varying vec3 vSurface, vReal;uniform sampler2D patina,brickMap;\n'+s.fragmentShader
   .replace('#include <color_fragment>',`#include <color_fragment>
    float f=vSurface.z;
    vec2 p=vReal.xy+vReal.z*vec2(.73,.38);
    float n=texture2D(patina,p*.035).r;
    float weather=.89+.18*n+.09*texture2D(patina,p*.23).r;
    if(f<-.5){weather*=texture2D(brickMap,vSurface.xy*.345).r;weather*=.84+.26*texture2D(patina,p*.007).g;}
    diffuseColor.rgb*=weather;`)
   .replace('#include <specularmap_fragment>','#include <specularmap_fragment>\n specularStrength*=mix(.065,.95,clamp(f,0.,1.));')
   .replace('#include <opaque_fragment>',`if(f>1.1){outgoingLight=diffuseColor.rgb*f+outgoingLight*.1;}
    else if(f>.45)outgoingLight+=diffuseColor.rgb*.45*pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);
    #include <opaque_fragment>`);
 };return m;
}
