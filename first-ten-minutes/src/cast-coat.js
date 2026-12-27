import {Quaternion,Matrix4} from 'three';
import {PI,sin,cos,abs,max,min,sqrt,clamp,mix,ramp,vec} from './cast-mesh.js';

// The skirt of the detective's coat as real cloth: a net of small bones that
// swings, catches the air and lies over the legs. The mesh hangs on this net,
// so it is still one skinned figure and one draw call.
const COLS=15,ROWS=[0,.24,.49,.75,1],TOP=1.052,HEM=.4,GAP=.03;
export const skirtHeight=w=>mix(TOP,HEM,w);
// How the cloth lies at rest: a from the front edge round to the other one,
// w from the belt to the hem, o away from the body.
export function drapeAt(a,w,o=0){
 const s=sin(a),k=cos(a),f=w**.88;
 return [s*(mix(.171,.335,f)+o),skirtHeight(w),k*(mix(k>0?.13:.121,k>0?.25:.292,f)+o)-.006*w];
}
export const frontEdge=w=>GAP+.1*w**1.3;
const angleOf=(i,w)=>{const e=frontEdge(w);return e+i/(COLS-1)*(2*PI-2*e)};
export function coatBones(c,base,waist){
 const nodes=[];
 for(let r=1;r<ROWS.length;r++)for(let i=0;i<COLS;i++)nodes.push(c.joint(base,...drapeAt(angleOf(i,ROWS[r]),ROWS[r]),'coat'));
 return {nodes,waist};
}
// Which bones a point of the skirt hangs on, in the form Cutter.v expects:
// the rest of the weight belongs to the belt, or to a fourth knot of the net.
export function hangs({nodes,waist},a,w){
 const e=frontEdge(w),q=clamp((a-e)/(2*PI-2*e))*(COLS-1),i=min(COLS-2,Math.floor(q)),f=q-i;
 let r=0;while(r<ROWS.length-2&&ROWS[r+1]<w)r++;
 // Close to the belt the cloth lies tight, further down it goes with the net.
 const q0=clamp((w-ROWS[r])/(ROWS[r+1]-ROWS[r])),g=r?q0:q0**1.5,id=(row,col)=>row?nodes[(row-1)*COLS+col].index:waist.index;
 if(!r)return [id(1,i),(1-f)*g,id(1,i+1),f*g];
 return [id(r,i),(1-f)*(1-g),id(r,i+1),f*(1-g),id(r+1,i),(1-f)*g,id(r+1,i+1)];
}

export function createCoat({nodes,waist}){
 const n=nodes.length+COLS,P=new Float32Array(n*3),V=new Float32Array(n*3),R=new Float32Array(n*3),A=new Float32Array(n*3),free=new Float32Array(n);
 for(let i=0;i<COLS;i++)R.set(drapeAt(angleOf(i,0),0),i*3);
 nodes.forEach((b,k)=>R.set(b.position.toArray(),(k+COLS)*3));
 for(let k=0;k<n;k++)free[k]=k<COLS?0:1;
 const rows=ROWS.length,row=k=>Math.floor(k/COLS),links=[];
 // Lengthways the wool hardly gives, across it may fold together.
 const link=(a,b,slack,pull)=>links.push([a,b,Math.hypot(R[a*3]-R[b*3],R[a*3+1]-R[b*3+1],R[a*3+2]-R[b*3+2]),slack,pull]);
 for(let r=1;r<rows;r++)for(let i=0;i<COLS;i++){const k=r*COLS+i;link(k-COLS,k,.94,1);if(i){link(k-1,k,.62,.8);link(k-COLS-1,k,.8,.35);link(k-COLS,k-1,.8,.35)}}
 // Places between the knots that may not sink into a leg either.
 const halves=links.filter(l=>l[4]>.5).map(l=>[l[0],l[1]]);
 // Rest frames, to turn each bone the way its bit of cloth turns.
 const at=(F,k,v)=>v.set(F[k*3],F[k*3+1],F[k*3+2]),T=vec(),U=vec(),N=vec(),a=vec(),b=vec(),m=new Matrix4(),q=new Quaternion();
 const frame=(F,k,out)=>{
  const i=k%COLS,r=row(k);
  T.subVectors(at(F,i<COLS-1?k+1:k,a),at(F,i?k-1:k,b));U.subVectors(at(F,k-COLS,a),at(F,r<rows-1?k+COLS:k,b)).normalize();
  // Sheared cloth: half of the slant belongs to either edge.
  T.normalize();N.crossVectors(T,U).normalize();a.crossVectors(U,N).add(T).normalize();b.crossVectors(N,a);return out.setFromRotationMatrix(m.makeBasis(a,b,N));
 };
 const home=nodes.map((_,k)=>frame(R,k+COLS,new Quaternion()).invert());
 const turns=nodes.map(()=>new Quaternion()),stiff=[0,80,44,28,19],pivot=waist.position.clone(),turned=vec();
 let known=false,swell=0,debt=0;
 // legs: capsules [ax,ay,az,bx,by,bz,ra,rb]. air: what the body does.
 function keepOut(x,y,z,legs,pad,hit,ox,oz){
  let out=0;hit[0]=hit[1]=hit[2]=0;
  for(const c of legs){
   const dx=c[3]-c[0],dy=c[4]-c[1],dz=c[5]-c[2],t=clamp(((x-c[0])*dx+(y-c[1])*dy+(z-c[2])*dz)/(dx*dx+dy*dy+dz*dz)),ex=x-c[0]-dx*t,ey=y-c[1]-dy*t,ez=z-c[2]-dz*t,far=sqrt(ex*ex+ey*ey+ez*ez),need=c[6]+(c[7]-c[6])*t+pad;
   // Always out of the coat, never through to the other side of the leg.
   if(far<need&&need-far>out){out=need-far;const X=ex+ox*need*.7,Z=ez+oz*need*.7,l=sqrt(X*X+ey*ey*.09+Z*Z)||1;hit[0]=X/l*out;hit[1]=ey*.3/l*out;hit[2]=Z/l*out}
  }
  return out;
 }
 const D3=new Float32Array(n*3),hit=[0,0,0],D=new Float32Array(n*3);for(let k=0;k<n;k++){const j=k*3,l=Math.hypot(R[j],R[j+2]);D[j]=R[j]/l;D[j+2]=R[j+2]/l}
 function step(h,legs,air,calm){const firm=1+11*air.tuck,open=1-air.tuck,shut=ramp(.45,1,air.tuck);
  const c=calm?14:4.2,keep=Math.exp(-c*h),{gy,gz,wx,wz,ax,az,turn,spin,time,floor}=air;
  for(let k=COLS;k<n;k++){
   const j=k*3,s=stiff[row(k)]*firm,x=P[j],y=P[j+1],z=P[j+2],i=k%COLS;
   // Air that comes towards the cloth, also from a turn.
   let ux=wx-turn*z,uz=wz+turn*x;const v=sqrt(ux*ux+uz*uz),drag=.75+.2*v,flap=1+.3*sin(time*11+i*1.9+row(k)*1.3)*min(1,v/3);
   ux*=drag*flap*open;uz*=drag*flap*open;
   // The legs give shelter to what is blown against them.
   if(ux*D[j]+uz*D[j+2]<0){ux*=.4;uz*=.4}
   const out=min(16,turn*turn)*open;
   // It hangs from what is above it: where a knee pushes, the hem goes along.
   const over=k<COLS*2?0:.8,X=A[j]+over*(P[j-COLS*3]-A[j-COLS*3]),Z=A[j+2]+over*(P[j-COLS*3+2]-A[j-COLS*3+2]);
   V[j]=(V[j]+h*(s*(X-x)+ux+ax-spin*z+out*x+.35*sin(time*1.3+i*.9)))*keep;
   V[j+1]=(V[j+1]+h*(s*.6*(A[j+1]-y)+gy))*keep;
   V[j+2]=(V[j+2]+h*(s*(Z-z)+gz+uz+az+spin*x+out*z+.35*sin(time*1.1+i*1.4)))*keep;
   a.set(V[j],V[j+1],V[j+2]);const fast=a.length();if(fast>9){const f=9/fast;V[j]*=f;V[j+1]*=f;V[j+2]*=f}
   R0[j]=x;R0[j+1]=y;R0[j+2]=z;
   P[j]=x+V[j]*h;P[j+1]=y+V[j+1]*h;P[j+2]=z+V[j+2]*h;
  }
  // Wool is stiff: what one place does the next ones do too, a little less.
  for(let j=0;j<n*3;j++)D3[j]=P[j]-A[j];
  for(let k=COLS;k<n;k++){
   const i=k%COLS,r=row(k),j=k*3;
   for(let q=0;q<3;q++){
    const l=D3[(i?k-1:k+1)*3+q],o=D3[(i<COLS-1?k+1:k-1)*3+q],u=D3[j-COLS*3+q],d=r<rows-1?D3[j+COLS*3+q]:2*D3[j+q]-u;
    P[j+q]+=.16*((l+o)*.5-D3[j+q])+.05*((u+d)*.5-D3[j+q]);
   }
  }
  for(let round=0;round<2;round++){
   for(const [i,k,len,slack,pull] of links){
    const p=i*3,o=k*3,dx=P[o]-P[p],dy=P[o+1]-P[p+1],dz=P[o+2]-P[p+2],d=sqrt(dx*dx+dy*dy+dz*dz)||1e-6,want=d>len*1.02?len*1.02:d<len*slack?len*slack:d;
    if(want===d)continue;
    const w=free[i]+free[k];if(!w)continue;const e=(d-want)/d*pull/w,fi=e*free[i],fk=e*free[k];
    P[p]+=dx*fi;P[p+1]+=dy*fi;P[p+2]+=dz*fi;P[o]-=dx*fk;P[o+1]-=dy*fk;P[o+2]-=dz*fk;
   }
   for(const [i,k] of halves){
    const p=i*3,o=k*3;if(!keepOut((P[p]+P[o])/2,(P[p+1]+P[o+1])/2,(P[p+2]+P[o+2])/2,legs,.044-.244*shut,hit,(D[p]+D[o])/2,(D[p+2]+D[o+2])/2))continue;
    const w=2/(free[i]+free[k]);for(let q=0;q<3;q++){P[p+q]+=hit[q]*w*free[i]*.5;P[o+q]+=hit[q]*w*free[k]*.5}
   }
   for(let k=COLS;k<n;k++){
    const j=k*3;if(keepOut(P[j],P[j+1],P[j+2],legs,.048-.244*shut,hit,D[j],D[j+2])){P[j]+=hit[0];P[j+1]+=hit[1];P[j+2]+=hit[2]}
    const low=floor(P[j+1],P[j+2]);if(low<.02){P[j+1]+=(.02-low)*air.uy;P[j+2]+=(.02-low)*air.uz}
   }
  }
  // Speed is what is left of the way after everything has been in the way.
  for(let k=COLS;k<n;k++){const j=k*3;for(let q=0;q<3;q++)V[j+q]=(P[j+q]-R0[j+q])/h}
 }
 const R0=new Float32Array(n*3),lean=new Quaternion();
 return {
  // How far the cloth stands off behind the right hip, where the case hangs.
  get swell(){return swell},
  update(dt,legs,air){
   const w=waist.quaternion,x0=waist.position;
   // The belt goes with the hips. The rest wants to hang as it was cut, only
   // turned with them, and tilts just a little.
   lean.identity().slerp(w,.45);q.set(0,w.y,0,w.w).normalize();lean.slerp(q,.5);if(air.tuck)lean.multiply(q.set(-sin(.62*air.tuck),0,0,cos(.62*air.tuck)));
   for(let k=0;k<n;k++){
    const j=k*3,slim=1-.24*air.tuck*row(k)/(rows-1);turned.set(R[j]*slim,R[j+1],R[j+2]*slim).sub(pivot).applyQuaternion(k<COLS?w:lean).add(x0);
    A[j]=turned.x;A[j+1]=turned.y;A[j+2]=turned.z;
    if(k<COLS||!known||!dt){P[j]=turned.x;P[j+1]=turned.y;P[j+2]=turned.z;V[j]=V[j+1]=V[j+2]=0}
   }
   if(!dt||!known)for(let i=0;i<34;i++)step(1/60,legs,air,true);
   // In the short halt of a hit time almost stands still: save it up.
   else if((debt+=dt)>.0055){const steps=max(1,Math.ceil(debt*88)),h=debt/steps;for(let i=0;i<steps;i++)step(h,legs,air,false);debt=0}
   known=true;
   // Rolling over the ground the coat is wrapped round the drawn-up legs and
   // goes round with them in one piece.
   const wrap=.88*air.tuck;
   if(wrap&&dt)for(let j=COLS*3;j<n*3;j++){P[j]=mix(P[j],A[j],wrap);V[j]*=1-wrap}
   nodes.forEach((bone,k)=>{const j=(k+COLS)*3;bone.position.set(P[j],P[j+1],P[j+2]);frame(P,k+COLS,turns[k]).multiply(home[k]);const far=turns[k].angleTo(lean),most=1.05*(1-wrap);if(far>most)turns[k].slerp(lean,1-most/far)});
   // Neighbours turn alike, or the hem would show teeth.
   nodes.forEach((bone,k)=>{const i=k%COLS;bone.quaternion.copy(turns[i?k-1:k]).slerp(turns[i<COLS-1?k+1:k],.5).slerp(turns[k],.42)});
   const k=(COLS+Math.round(.6*(COLS-1)))*3;swell=(Math.hypot(P[k]-x0.x,P[k+2]-x0.z)-Math.hypot(A[k]-x0.x,A[k+2]-x0.z));
  }
 };
}
