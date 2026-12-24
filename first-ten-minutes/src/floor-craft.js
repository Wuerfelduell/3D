import * as T from 'three';
import {PI,TAU,color,rnd,tint} from './carve.js';
const {sin,cos,abs,min,max,hypot,round,floor}=Math;
// What people leave on a floor. All of it lies flat, a few millimetres high: nobody
// trips over it, no blow is stopped by it. The solid things go into a builder the
// place has anyway, stains and chalk into one see-through sheet per place.
const UP={to:[0,1,0]};

// Dark spots that fade towards the edge, and lines of chalk. One draw call.
export class Traces{
 constructor(seed=1){this.r=rnd(seed);this.pos=[];this.col=[];this.idx=[]}
 put(x,y,z,c,a){this.pos.push(x,y,z);this.col.push(c.r,c.g,c.b,a);return this.pos.length/3-1}
 // A spot, w and d its half widths, turned by a.
 stain(x,z,w,d,a=0,k=.5,c=0x070605){
  const q=color(c),n=w<.2?6:14,s=this.r()*9,m=this.put(x,.0045,z,q,k),ring=[.55,1].map((f,j)=>Array.from({length:n},(_,i)=>{const t=i*TAU/n,o=f*(.82+.2*sin(t*2+s)+.14*sin(t*5+s*3)),u=sin(t)*w*o,v=cos(t)*d*o;return this.put(x+u*cos(a)+v*sin(a),.0045,z-u*sin(a)+v*cos(a),q,j?0:k*.8)}));
  // Footprints are too small for a soft edge.
  for(let i=0;i<n;i++){const j=(i+1)%n;this.idx.push(m,ring[0][i],ring[0][j]);if(w>=.2)this.idx.push(ring[0][i],ring[1][i],ring[1][j],ring[0][i],ring[1][j],ring[0][j])}
 }
 // A trodden way along points [x, z].
 way(pts,w,k=.4,c=0x070605){
  const q=color(c),n=pts.length;let was=null;pts.forEach(([x,z],i)=>{const [a,b]=pts[max(0,i-1)],[e,f]=pts[min(n-1,i+1)],l=hypot(e-a,f-b)||1,s=(f-b)/l,t=-(e-a)/l,o=w*(.85+.3*this.r()),end=i&&i<n-1?1:0,row=[-1,-.45,.45,1].map((u,j)=>this.put(x+s*u*o,.004,z+t*u*o,q,j%3?k*end*(.75+.4*this.r()):0));
   if(was)for(let j=0;j<3;j++)this.idx.push(was[j],row[j],row[j+1],was[j],row[j+1],was[j+1]);was=row});
 }
 // Chalk: the line is dusty, so its strength changes along the way.
 chalk(pts,w=.02,k=.5,c=0xa39a84){
  const q=color(c);let was=null;pts.forEach(([x,z],i)=>{const [a,b]=pts[max(0,i-1)],[e,f]=pts[min(pts.length-1,i+1)],l=hypot(e-a,f-b)||1,s=(f-b)/l*w/2,t=-(e-a)/l*w/2,v=k*(.45+.75*this.r()),row=[this.put(x+s,.005,z+t,q,v),this.put(x-s,.005,z-t,q,v)];if(was)this.idx.push(was[0],row[0],row[1],was[0],row[1],was[1]);was=row});
 }
 circle(x,z,q,w,k,from=0,to=TAU){const n=max(8,round(q*(to-from)*5));this.chalk(Array.from({length:n+1},(_,i)=>{const a=from+(to-from)*i/n;return [x+q*sin(a),z+q*cos(a)]}),w,k)}
 // A cog wheel as an engineer draws it: rings, spokes, teeth, the way it turns.
 cog(x,z,q,n,spokes,k=.5){
  this.circle(x,z,q*.86,.022,k);this.circle(x,z,q*.18,.02,k);this.circle(x,z,q*.7,.012,k*.7);const t=[],b=q*.93;for(let i=0;i<n;i++)for(const [f,o] of [[0,b],[.12,q],[.42,q],[.54,b]])t.push([x+o*sin((i+f)*TAU/n),z+o*cos((i+f)*TAU/n)]);t.push(t[0]);this.chalk(t,.022,k);
  for(let i=0;i<spokes;i++){const a=(i+.3)*TAU/spokes;this.chalk([[x+q*.2*sin(a),z+q*.2*cos(a)],[x+q*.45*sin(a),z+q*.45*cos(a)],[x+q*.7*sin(a),z+q*.7*cos(a)]],.018,k*.8)}
  this.circle(x,z,q*1.16,.018,k*.8,.4,1.5);const a=1.5,o=q*1.16,X=x+o*sin(a),Z=z+o*cos(a);this.chalk([[X-.12,Z+.03],[X,Z],[X+.05,Z+.13]],.018,k*.8);
 }
 // Rows of figures nobody can read any more.
 sums(x,z,a,rows,k=.45){const s=sin(a),c=cos(a),at=(u,v)=>[x+u*c+v*s,z-u*s+v*c];for(let j=0;j<rows;j++)for(let i=0,u=0;i<5+this.r()*5;i++,u+=.13){const v=j*.24,q=this.r()*4|0;if(q===3)continue;this.chalk(q===0?[at(u,v),at(u+.01,v+.13)]:q===1?[at(u,v+.02),at(u+.07,v),at(u+.06,v+.07),at(u,v+.13),at(u+.08,v+.13)]:[at(u+.07,v),at(u,v+.03),at(u+.03,v+.07),at(u+.08,v+.1),at(u+.01,v+.13)],.014,k)}}
 make(root,name='Traces on the floor'){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.pos,3));g.setAttribute('color',new T.Float32BufferAttribute(this.col,4));g.setIndex(this.idx);
  const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));m.name=name;m.renderOrder=1;m.layers.set(1);root.add(m);return m;
 }
}
// A round rug, plaited from rags in rings.
export function ragrug(g,x,z,q,colours,seed=1){
 const r=rnd(seed),n=36,m=colours.length;for(let j=0;j<m;j++){const a=q*(j/m),b=q*((j+1)/m)-.012;g.sheet(n,1,(u,v)=>{const t=u*TAU,o=a+(b-a)*v;return [x+o*sin(t)*(1+.02*sin(t*3+seed)),.013+.004*(j%2),z+o*cos(t)]},(u)=>tint(colours[j],.72+.4*abs(sin(u*n*PI+j))+.12*r()),.04,{flip:true})}
}
// A cog wheel that lies on its side: only what shows from above.
export function lostcog(g,x,z,q,n,c,turn=0,h=.03){
 const p=(a,o,y)=>[x+o*sin(a+turn),y,z+o*cos(a+turn)],arc=TAU/n,in_=q*.72,base=q*.88;
 for(let i=0;i<n;i++){const a=i*arc,b=a+arc,m=a+arc*.5;g.face(p(a,in_,h),p(b,in_,h),p(b,base,h),p(a,base,h),c,.65,UP);g.face(p(a,base,h),p(m,base,h),p(m-arc*.08,q,h),p(a+arc*.08,q,h),tint(c,1.15),.65,UP);
  g.face(p(a,base,0),p(b,base,0),p(b,base,h),p(a,base,h),tint(c,.6),.5,{to:[sin(m+turn),0,cos(m+turn)]});g.face(p(a+arc*.08,q,0),p(m-arc*.08,q,0),p(m-arc*.08,q,h),p(a+arc*.08,q,h),tint(c,.7),.5,{to:[sin(m+turn),0,cos(m+turn)]})}
 for(let i=0;i<4;i++){const a=i*PI/2,w=q*.07,s=sin(a+turn),k=cos(a+turn),r=(u,v)=>[x+s*v+k*u,h+.002,z+k*v-s*u];g.face(r(-w,0),r(w,0),r(w,in_),r(-w,in_),tint(c,.9),.6,UP)}
 g.turn(x,h,z,[[0,q*.2],[.02,q*.2],[.022,q*.08],[.022,0]],0xb98646,.8,8);
}
// A runner on the ground, along z, with a border, lozenges and a frayed end.
export function runner(g,x,z0,z1,w,{field=0x6e1f1f,edge=0xa8823f,dark=0x331318,mark=0xb79a68,rest=.03}={}){
 const l=z1-z0,n=round(l*2.4),y=z=>.012+.012*max(0,sin(z*2.7))**8,worn=(X,z)=>1+.38*Math.exp(-(((X-x)/(w*.22))**2))*(.6+.4*sin(z*1.3)),strip=(a,b,o,c)=>g.sheet(2,n,(u,v)=>{const Z=z1-l*v;return [x+a+(b-a)*u,y(Z)+o,Z]},(u,v,p)=>tint(c,worn(p[0],p[2])),rest);
 strip(-w/2,w/2,0,dark);strip(-w/2+.05,-w/2+.1,.004,edge);strip(w/2-.1,w/2-.05,.004,edge);strip(-w/2+.2,w/2-.2,.004,field);
 const m=round(l/.85);for(let i=0;i<m;i++){const Z=z0+(i+.5)*l/m,h=y(Z)+.012;for(const [a,b,c,o] of [[.42,.34,dark,0],[.36,.28,field,.003],[.15,.12,mark,.006]])g.face([x-a*w/2,h+o,Z],[x,h+o,Z+b],[x+a*w/2,h+o,Z],[x,h+o,Z-b],tint(c,worn(x,Z)),rest,UP);for(const s of [-1,1])g.face([x+s*w*.33-.05,h,Z+l/m/2],[x+s*w*.33,h,Z+l/m/2+.06],[x+s*w*.33+.05,h,Z+l/m/2],[x+s*w*.33,h,Z+l/m/2-.06],mark,rest,UP)}
 for(const [z,s] of [[z0,-1],[z1,1]])for(let i=0;i<w/.08;i++){const X=x-w/2+.03+i*.08;g.face([X,.008,z],[X,.008,z+s*.1],[X+.03,.008,z+s*.1],[X+.03,.008,z],edge,.04,UP)}
}
// Small flat pieces: paper, straw, confetti, shavings. at() gives a place [x, z] or nothing.
export function strew(g,n,at,{w=.05,l=.05,colours=[0xb7a98a],y=.008,seed=1}={}){
 const r=rnd(seed);for(let i=0;i<n;i++){const p=at(r);if(!p)continue;const a=r()*TAU,s=sin(a),c=cos(a),W=w*(.6+.8*r())/2,L=l*(.6+.8*r())/2,h=y+.0012*(i%5),e=.012*r(),q=(u,v,o)=>[p[0]+u*W*c+v*L*s,h+o,p[1]-u*W*s+v*L*c];g.face(q(-1,-1,0),q(-1,1,e),q(1,1,e),q(1,-1,0),tint(colours[floor(r()*colours.length)],.7+.5*r()),.04,UP)}
}
// Boards laid down across a wet floor, on two bearers, along x.
export function duckboards(g,x0,x1,z,w,col,seed=1){
 const r=rnd(seed),n=round((x1-x0)/.27),q=(x1-x0)/n;for(const s of [-1,1])g.box((x0+x1)/2,.012,z+s*w*.34,x1-x0,.024,.07,tint(col,.6),-2);
 for(let i=0;i<n;i++){if(r()<.05)continue;g.rotate(x0+(i+.5)*q,.034,z+(r()-.5)*.06,(r()-.5)*.012,(r()-.5)*.07,0,()=>g.box(0,0,0,q*.86,.022,w*(.94+.1*r()),tint(col,.7+.6*r()),-2))}
}
