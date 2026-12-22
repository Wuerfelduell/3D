// Shape tools for the Ermittler, taken over from Nebelakten 3D (src/cast-mesh.js in the
// repository root) and changed so that every point can hang on several bones.
import * as T from '../../../vendor/three/build/three.module.js';
export const {PI,sin,cos,sqrt,abs,min,max,exp,atan2,acos,pow}=Math;
export const tau=PI*2, mix=(x,y,t)=>x+(y-x)*t, clamp=(x,a=0,b=1)=>max(a,min(b,x));
export function ramp(a,b,x){const t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
export const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const colors=new Map();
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
// Indexed strips form closed volumes, with hand-placed cuffs, seams and creases.
// All parts end up in one draw call.
export class Cutter{
 constructor(){
   this.pos=[];this.colors=[];this.trim=[];this.uv=[];this.indices=[];this.weights=[];this.active={root:1};
 }
 // A bone name, a table {bone: weight}, or a function from a point to such a table.
 bind(w){this.active=typeof w==='string'?{[w]:1}:w;return this}
 // Runs `draw` and then moves everything it added.
 moved(draw,move){
   const from=this.pos.length;draw();
   for(let i=from;i<this.pos.length;i+=3){
     const p=move(this.pos[i],this.pos[i+1],this.pos[i+2]);
     this.pos[i]=p[0];this.pos[i+1]=p[1];this.pos[i+2]=p[2];
   }
 }
 v(point,c,uv){
   const [x,y,z,tint=1]=point;
   const i=this.pos.length/3, a=typeof c==='object'?c:shade(c);
   this.pos.push(x,y,z);
   this.colors.push(a.r*tint,a.g*tint,a.b*tint);
   this.trim.push(a.rough,a.metal,a.surface,a.emit);
   this.uv.push(...(uv||[(x+.55*z)*3.25,(y-.35*z)*3.25]));
   this.weights.push(point.w??(typeof this.active==='function'?this.active(point):this.active));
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
 grid(m,n,make,t,closed=true,flip=false){
   let prev;
   for(let j=0;j<=m;j++){
     let row=[];
     for(let i=0;i<(closed?n:n+1);i++){
       const point=make(j,i,i/n,j/m);
       const color=typeof t==='function'?t(j,i,i/n,j/m):t;
       row.push(this.v(point,color));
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
     const o=this.v([x,y,z,l*(j?1:.6)],c);
     const p=Array.from({length:n},(_,i)=>this.v(xy(j,i,i/n),c));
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
 pipe(points,r,t,n=6,cap=true){
   let basis;
   const rings=points.map((p,j)=>{
      const [x,y,z,w=r,l=1]=p;
      const dir=vec(...points[min(points.length-1,j+1)]).sub(vec(...points[max(0,j-1)])).normalize();
      if(!basis||abs(dir.dot(basis))>.99)basis=abs(dir.z)>.94?vec(1,0,0):vec(0,0,1);
      const b=vec().crossVectors(dir,basis).normalize();
      basis=vec().crossVectors(b,dir).normalize();
      return Array.from({length:n},(_,i)=>{
        const u=cos(tau*i/n)*w,v=sin(tau*i/n)*w;
        return [x+u*basis.x+v*b.x,y+u*basis.y+v*b.y,z+u*basis.z+v*b.z,l];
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
 finish(){
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(this.pos,3));
   geo.setIndex(this.indices);geo.computeVertexNormals();
   return {position:this.pos,normal:Array.from(geo.attributes.normal.array),color:this.colors,trim:this.trim,uv:this.uv,index:this.indices,weights:this.weights};
 }
}
