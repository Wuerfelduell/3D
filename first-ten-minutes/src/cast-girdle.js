import {PI,sin,cos,abs,max,min,sqrt,acos,clamp,ramp} from './cast-mesh.js';

// Shoulder girdle and spine. The pattern pieces of all clothes only know chest
// and upper arm. Here the finished cloth is hung on two more bones for each
// side: a collar bone that lifts the whole shoulder with the arm, and a joint
// that always turns half as far as the arm, so that a sleeve bends round the
// shoulder like cloth and not like the arm of a doll.
const near=(x,y)=>ramp(.055,.165,abs(x))*ramp(1.22,1.4,y);
export function hang(c,b,{spine=false}={}){
 const chest=b.chest.index,waist=b.waist.index,sides=b.sides.map(l=>({s:l.s,arm:l.arm.index,collar:l.collar.index,half:l.half.index})),w=new Map(),put=(k,v)=>{if(v>1e-5)w.set(k,(w.get(k)||0)+v)};
 for(let i=0;i<c.pos.length/3;i++){
  const at=i*4,x=c.pos[i*3],y=c.pos[i*3+1];let C=0,W=0;w.clear();
  for(let k=0;k<4;k++){const n=c.skin[at+k],v=c.weights[at+k];if(n===chest)C+=v;else if(n===waist)W+=v;else put(n,v)}
  if(!C)continue;
  const l=sides[x<0?0:1],A=w.get(l.arm)||0;
  if(A){const T=C+A,f=A/T;w.delete(l.arm);C=max(0,1-2*f)*T;put(l.half,(f<.5?2*f:2-2*f)*T);put(l.arm,max(0,2*f-1)*T)}
  // The back bends over its whole length, not in a hinge above the belt.
  if(spine&&y<1.33&&!w.size){const T=C+W;W=T*(1-ramp(1.0,1.32,y));C=T-W}
  const k=C*near(x,y);put(l.collar,k);put(chest,C-k);put(waist,W);
  if(w.size>4)continue;
  let k4=0,sum=0;for(const v of w.values())sum+=v;for(const [n,v] of w){c.skin[at+k4]=n;c.weights[at+k4++]=v/sum}
  for(;k4<4;k4++){c.skin[at+k4]=0;c.weights[at+k4]=0}
 }
}
// How the shoulder follows an arm. dir: where the upper arm points, seen from
// the chest. The first third of the way the arm goes alone. extra: lifted and
// drawn forward by breath, fear or effort.
export function shrug(bone,s,dir,lifted=0,drawn=0){
 const up=acos(clamp(-dir.y,-1,1)),flat=sqrt(max(0,1-dir.y*dir.y)),in_=max(0,-s*dir.x);
 const rise=.19*max(0,up-.42)*ramp(.42,1.1,up)+lifted,fore=(dir.z>0?.2:.15)*dir.z*(.35+.65*flat)+.14*in_*max(0,dir.z)+drawn;
 bone.rotation.set(0,-s*clamp(fore,-.25,.34),s*clamp(rise,-.12,.5),'YXZ');
}
