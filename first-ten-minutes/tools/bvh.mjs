// Reads a BVH recording and measures it on our own skeleton (see src/cast.js).
// Used by tools/takes.mjs. The recordings are the BVH files of the Carnegie
// Mellon motion capture database: the first picture is a T-pose, 120 a second.
import fs from 'node:fs';
import {Quaternion,Vector3} from 'three';

const X=new Vector3(1,0,0),Y=new Vector3(0,1,0),Z=new Vector3(0,0,1),axes={X,Y,Z},rad=Math.PI/180;
export function read(file){
 const [head,body]=fs.readFileSync(file,'utf8').split('MOTION'),joints=[],stack=[];let on=null,width=0;
 for(const line of head.split('\n')){
  const w=line.trim().split(/\s+/);
  if(w[0]==='ROOT'||w[0]==='JOINT'){on={name:w[1],parent:stack.at(-1)??-1,channels:[]};joints.push(on)}
  else if(w[0]==='End'){on={name:'end',parent:stack.at(-1),channels:[]};joints.push(on)}
  else if(w[0]==='{')stack.push(joints.length-1);
  else if(w[0]==='}')stack.pop();
  else if(w[0]==='OFFSET')on.offset=new Vector3(...w.slice(1).map(Number));
  else if(w[0]==='CHANNELS'){on.channels=w.slice(2).map(n=>[n[0],n.slice(1)==='position',width++])}
 }
 const lines=body.trim().split('\n'),step=+lines[1].split(':')[1],data=lines.slice(2).map(l=>Float64Array.from(l.trim().split(/\s+/),Number)).filter(l=>l.length===width);
 const index=Object.fromEntries(joints.map((j,i)=>[j.name,i])),turn=new Quaternion();
 // Places and turns of all joints in the room at one picture.
 const pose=n=>{
  const v=data[n],at=[],q=[];
  joints.forEach((j,i)=>{
   const p=j.offset.clone(),r=new Quaternion();
   for(const [a,moves,c] of j.channels)if(moves)p[a.toLowerCase()]+=v[c];else r.multiply(turn.setFromAxisAngle(axes[a],v[c]*rad));
   if(j.parent>=0){p.applyQuaternion(q[j.parent]).add(at[j.parent]);r.premultiply(q[j.parent])}
   at.push(p);q.push(r);
  });
  return {at,q};
 };
 return {joints,index,step,count:data.length,pose};
}

// Our own bones, see makeBones in src/cast.js.
const leg=.424+.405,arm=.284+.304,ankle=.104,hip=.019;
const heading=q=>{const f=Z.clone().applyQuaternion(q);return Math.atan2(f.x,f.z)};
const flat=(q,yaw)=>q.clone().premultiply(new Quaternion().setFromAxisAngle(Y,-yaw));

/** The whole recording on our skeleton, a picture every 1/rate seconds. Metres
 *  for a figure of our height, seen from where and how it stands at the start.
 *  Each picture: pelvis {p,q}, chest and head (turns against the bone below),
 *  hands[right,left] {p,q,elbow} seen from chest and shoulder, feet[right,left]
 *  {p,pitch,yaw,knee}. */
export function measure(file,rate=30,{ground=null}={}){
 const r=read(file),I=r.index,first=r.pose(0),undo=first.q.map(q=>q.clone().invert());
 const long=(a,b,c)=>first.at[I[a]].distanceTo(first.at[I[b]])+first.at[I[b]].distanceTo(first.at[I[c]]);
 const k=leg/long('LeftUpLeg','LeftLeg','LeftFoot'),ka=arm/long('LeftArm','LeftForeArm','LeftHand');
 // In the T-pose the arms point sideways, ours hang down.
 const hang=[1,-1].map(s=>new Quaternion().setFromAxisAngle(Z,-s*Math.PI/2)),names=['Right','Left'];
 const turned=(P,n)=>P.q[I[n]].clone().multiply(undo[I[n]]);
 const poses=[];for(let n=1;n<r.count;n++)poses.push(r.pose(n));
 const heights=poses.flatMap(P=>[P.at[I.LeftFoot].y,P.at[I.RightFoot].y]).sort((a,b)=>a-b),floor=ground??heights[Math.floor(heights.length*.08)];
 const raw=poses.map(P=>{
  const pelvis=turned(P,'Hips'),chest=turned(P,'Spine1'),head=turned(P,'Head'),middle=P.at[I.LeftUpLeg].clone().add(P.at[I.RightUpLeg]).multiplyScalar(.5);
  const place=v=>new Vector3(v.x*k,(v.y-floor)*k+ankle,v.z*k),p=place(middle);p.y+=hip;
  const inv=chest.clone().invert();
  return {p,q:pelvis,chest,head,
   hands:names.map((n,i)=>{const a=P.at[I[n+'Arm']],e=P.at[I[n+'ForeArm']],h=P.at[I[n+'Hand']],v=h.clone().sub(a),d=v.clone().normalize(),out=e.clone().sub(a);out.addScaledVector(d,-out.dot(d)).normalize();
    return {p:v.multiplyScalar(ka).applyQuaternion(inv),q:inv.clone().multiply(turned(P,n+'Hand')).multiply(hang[i]),elbow:out.applyQuaternion(inv)}}),
   feet:names.map(n=>{const a=P.at[I[n+'UpLeg']],e=P.at[I[n+'Leg']],h=P.at[I[n+'Foot']],d=h.clone().sub(a).normalize(),out=e.clone().sub(a);out.addScaledVector(d,-out.dot(d)).normalize();
    const f=Z.clone().applyQuaternion(turned(P,n+'Foot'));
    return {p:place(h),pitch:Math.atan2(-f.y,Math.hypot(f.x,f.z)),yaw:Math.atan2(f.x,f.z),knee:out}})};
 });
 // Fewer pictures: each one the soft mean of its surroundings.
 const every=1/r.step/rate,out=[],reach=every*.75;
 for(let n=0;n*every<raw.length;n++){
  const m=n*every,near=[];for(let i=Math.max(0,Math.ceil(m-reach));i<=Math.min(raw.length-1,m+reach);i++)near.push([raw[i],1-Math.abs(i-m)/(reach+1)]);
  if(near.length)out.push(mean(near));
 }
 return {rate,frames:out,step:1/rate};
}
export const blank=()=>({p:new Vector3(),q:new Quaternion(),chest:new Quaternion(),head:new Quaternion(),hands:[0,1].map(()=>({p:new Vector3(),q:new Quaternion(),elbow:new Vector3()})),feet:[0,1].map(()=>({p:new Vector3(),pitch:0,yaw:0,knee:new Vector3()}))});
function mean(list){
 const total=list.reduce((n,[,w])=>n+w,0),V=get=>{const v=new Vector3();for(const [o,w] of list)v.addScaledVector(get(o),w/total);return v};
 const R=get=>{const a=get(list[0][0]),s=[0,0,0,0];for(const [o,w] of list){const q=get(o),f=a.dot(q)<0?-w:w;s[0]+=q.x*f;s[1]+=q.y*f;s[2]+=q.z*f;s[3]+=q.w*f}return new Quaternion(...s).normalize()};
 const A=get=>{const a=get(list[0][0]);let n=0;for(const [o,w] of list)n+=w*Math.atan2(Math.sin(get(o)-a),Math.cos(get(o)-a));return a+n/total};
 return {p:V(o=>o.p),q:R(o=>o.q),chest:R(o=>o.chest),head:R(o=>o.head),
  hands:[0,1].map(i=>({p:V(o=>o.hands[i].p),q:R(o=>o.hands[i].q),elbow:V(o=>o.hands[i].elbow).normalize()})),
  feet:[0,1].map(i=>({p:V(o=>o.feet[i].p),pitch:A(o=>o.feet[i].pitch),yaw:A(o=>o.feet[i].yaw),knee:V(o=>o.feet[i].knee).normalize()}))};
}
export const blend=(a,b,k)=>mean([[a,1-k+1e-9],[b,k+1e-9]]);
/** Moves and turns a whole picture in the room. */
export function shifted(o,x,z,yaw){
 const q=new Quaternion().setFromAxisAngle(Y,yaw),V=v=>v.clone().applyQuaternion(q),P=v=>{const w=V(v);w.x+=x;w.z+=z;return w};
 return {...o,p:P(o.p),q:o.q.clone().premultiply(q),chest:o.chest.clone().premultiply(q),head:o.head.clone().premultiply(q),feet:o.feet.map(f=>({p:P(f.p),pitch:f.pitch,yaw:f.yaw+yaw,knee:V(f.knee)}))};
}
export {heading,flat};
