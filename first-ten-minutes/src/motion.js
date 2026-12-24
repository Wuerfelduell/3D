import {vec,abs,min,max,PI} from './cast-mesh.js';
import * as T from 'three';

// Runs through key poses without stopping at each one. Every number follows its own
// curve: it keeps its speed through a pose that lies on the way, comes to rest where
// it turns round, and never goes further than the poses say. So a blow still lands in
// the pose and at the moment that were written down for it.
// keys: [[progress, ...], ...]. pick(key, n) gives number n of a pose.
export function along(keys,F,count,pick,out){
 const last=keys.length-1;if(last<1){for(let n=0;n<count;n++)out[n]=pick(keys[0],n)||0;return out}
 let i=0;while(i<last-1&&keys[i+1][0]<=F)i++;
 const a=keys[i],b=keys[i+1],w=max(1e-5,b[0]-a[0]),t=min(1,max(0,(F-a[0])/w)),before=i?keys[i-1]:null,after=i+1<last?keys[i+2]:null;
 const wa=before?max(1e-5,a[0]-before[0]):0,wb=after?max(1e-5,after[0]-b[0]):0,t2=t*t,t3=t2*t,h0=2*t3-3*t2+1,h1=t3-2*t2+t,h2=3*t2-2*t3,h3=t3-t2;
 for(let n=0;n<count;n++){
  const y0=pick(a,n)||0,y1=pick(b,n)||0,d=(y1-y0)/w;
  out[n]=h0*y0+h2*y1+w*(h1*(before?through((y0-(pick(before,n)||0))/wa,d,wa,w):0)+h3*(after?through(d,((pick(after,n)||0)-y1)/wb,w,wb):0));
 }
 return out;
}
// Speed at a pose from the speeds on both sides, weighted by how long they last.
function through(p,q,wp,wq){if(p*q<=0)return 0;const u=2*wq+wp,v=wq+2*wp;return (u+v)/(u/p+v/q)}

// An elbow points where it is told, but it takes the way round the arm to get there,
// at the speed of a shoulder. Without this it snaps over whenever the hand passes the
// line between shoulder and wish. memory: a vector kept for this arm, in the space of
// the body it hangs from. d: from shoulder to hand. u: where the elbow should go, already
// square to d. sure: 0 to 1, how clearly the wish says it.
const was=vec(),side=vec(),q=new T.Quaternion();
export function swivel(memory,body,d,u,sure,dt,speed=15){
 if(!dt||!memory.known){memory.known=true}
 else{
  was.copy(memory).applyQuaternion(body);was.addScaledVector(d,-was.dot(d));const long=was.length();
  if(long>.08){
   was.divideScalar(long);const c=min(1,max(-1,was.dot(u))),angle=Math.acos(c)*(side.crossVectors(was,u).dot(d)<0?-1:1);
   // A shoulder does not turn past the back of the arm: near half a turn it stays on its side.
   const turn=abs(angle)>PI-.25&&memory.way?abs(angle)*memory.way:angle,most=dt*speed*(.25+.75*sure),step=turn*(1-Math.exp(-dt*26*(.2+.8*sure)));
   memory.way=turn<0?-1:1;u.copy(was).applyAxisAngle(d,max(-most,min(most,step))).normalize();
  }
 }
 memory.copy(u).applyQuaternion(q.copy(body).invert());
 return u;
}
