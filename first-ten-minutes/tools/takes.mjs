// Turns recordings into data/takes.bin and data/TAKES.md.
// node tools/takes.mjs <folder with the CMU recordings as BVH, .../data>
// The recordings themselves stay outside this repository. Get them with
//   git clone --depth 1 https://github.com/meshula/cmu-mocap
// The list of what is taken stands in tools/takes-list.mjs.
//
// Kinds of takes:
//  whole  the complete body, layout below as `whole` in src/cast-takes.js
//  layer  what a quiet recording adds to a pose: small turns and shifts around its
//         middle, and the places where a foot is set down anew
//  body   one double step of walking or running, the mean of several recordings and
//         of left and right: what hips, chest and head do over it. It begins when
//         the left foot is under the body.
//  foot   the same for one foot. The first half is the ground, the second the air.
import fs from 'node:fs';
import {Euler,Quaternion,Vector3} from 'three';
import {measure,blend,shifted,heading} from './bvh.mjs';
import {list} from './takes-list.mjs';
import {roll} from '../src/footing.js';

const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),mid=v=>v.reduce((a,b)=>a+b,0)/v.length;
const between=(a,b)=>a.clone().invert().multiply(b),bend=q=>{const e=new Euler().setFromQuaternion(q,'YXZ');return [e.x,e.y,e.z]};
// Where a take stands: its first picture, its mean, or a line it walks along.
function placed(frames,{home='mean',travel=false}){
 const yaw=home==='start'?heading(frames[0].q):Math.atan2(mid(frames.map(o=>Math.sin(heading(o.q)))),mid(frames.map(o=>Math.cos(heading(o.q)))));
 const middle=o=>[o.p.x,o.p.z],c=Math.cos(yaw),s=Math.sin(yaw);
 let F=frames.map(o=>shifted(o,0,0,-yaw)),[x0,z0]=home==='start'?[mid(F[0].feet.map(f=>f.p.x)),mid(F[0].feet.map(f=>f.p.z))]:[mid(F.map(o=>o.p.x)),mid(F.map(o=>o.p.z))];
 F=F.map(o=>shifted(o,-x0,-z0,0));
 // On the spot: take the way out, but leave the swaying in.
 let way=null;if(travel){const n=F.length,w=Math.round(travel*30),px=F.map(o=>o.p.x),pz=F.map(o=>o.p.z),soft=(v,i)=>{let a=0,m=0;for(let k=-w;k<=w;k++){const j=Math.min(n-1,Math.max(0,i+k));a+=v[j]+(i+k<0?(i+k)*(v[1]-v[0]):i+k>n-1?(i+k-n+1)*(v[n-1]-v[n-2]):0);m++}return a/m};
  way=F.map((_,i)=>[soft(px,i),soft(pz,i)]);const [a,b]=way[0];way=way.map(v=>[v[0]-a,v[1]-b]);F=F.map((o,i)=>shifted(o,-way[i][0],-way[i][1],0))}
 return Object.assign(F,{way});
}
const mirrored=o=>{const v=a=>new Vector3(-a.x,a.y,a.z),q=a=>new Quaternion(a.x,-a.y,-a.z,a.w);return {p:v(o.p),q:q(o.q),chest:q(o.chest),head:q(o.head),hands:[1,0].map(i=>({p:v(o.hands[i].p),q:q(o.hands[i].q),elbow:v(o.hands[i].elbow)})),feet:[1,0].map(i=>({p:v(o.feet[i].p),pitch:o.feet[i].pitch,yaw:-o.feet[i].yaw,knee:v(o.feet[i].knee)}))}};
// The end of a round is mixed with what came before its start.
function rounded(all,from,to,over){
 const out=all.slice(from,to),n=to-from;for(let i=0;i<over&&from-over+i>=0;i++){const k=(i+1)/(over+1),w=k*k*(3-2*k);out[n-over+i]=blend(out[n-over+i],all[from-over+i],w)}return out;
}
// The two moments in it that are most alike, near its start and its end.
function seam(all,a,b,over){
 let best=1e9,at=[a,b];const w=Math.min(120,(b-a)>>2);
 for(let i=Math.max(over,a);i<a+w;i+=2)for(let k=b-w;k<b;k+=2){const d=apart(all[i],all[k])+apart(all[i-over>>0],all[Math.max(0,k-over)])*.5;if(d<best){best=d;at=[i,k]}}
 return at;
}
const apart=(a,b)=>4*a.p.distanceTo(b.p)+a.q.angleTo(b.q)+a.chest.angleTo(b.chest)+.5*a.head.angleTo(b.head)+[0,1].reduce((n,i)=>n+2*a.feet[i].p.distanceTo(b.feet[i].p)+a.hands[i].p.distanceTo(b.hands[i].p),0);

const tables={
 whole(F){
  const turns=[0,4,8,12,16],rows=F.map(o=>[between(o.q,o.q)&&o.q,between(o.q,o.chest),between(o.chest,o.head),o.hands[0].q,o.hands[1].q].flatMap(q=>q.toArray()).concat(o.p.toArray(),o.hands.flatMap(h=>[...h.p.toArray(),...h.elbow.toArray()]),o.feet.flatMap(f=>[...f.p.toArray(),f.pitch,f.yaw,...f.knee.toArray()])));
  // Angles run on over half a turn.
  for(const c of [38,39,46,47])for(let i=1;i<rows.length;i++)rows[i][c]=rows[i-1][c]+wrap(rows[i][c]-rows[i-1][c]);
  // Where the body went, if it is shown on the spot.
  if(F.way)rows.forEach((r,i)=>r.push(...F.way[i]));
  return {turns,rows};
 },
 // The figure's own pose stays. Whoever stands like this recording adds these numbers.
 layer(F,{lean=.13,reach=.14,turn=1}={}){
  const every=2,soft=(v,m)=>m*Math.tanh(v/m),middle=v=>{const a=v.slice().sort((a,b)=>a-b);return a[a.length>>1]};
  const small=q=>bend(q),stands=[0,1].map(i=>F.map((o,n)=>{const a=F[Math.max(0,n-1)].feet[i].p,b=F[Math.min(F.length-1,n+1)].feet[i].p;return Math.hypot(b.x-a.x,b.z-a.z)*15<.16&&o.feet[i].p.y<.19}));
  // A foot is where it stands, and from the moment it leaves, where it will stand next.
  const feet=[0,1].map(i=>{const on=stands[i],at=Array(F.length);let last=null;for(let n=F.length-1;n>=0;){let m=n;while(m>=0&&on[m]===on[n])m--;
   if(on[n]&&n-m>4||!last){const w=F.slice(m+1,n+1);last=[mid(w.map(o=>o.feet[i].p.x)),mid(w.map(o=>o.feet[i].p.z)),Math.atan2(mid(w.map(o=>Math.sin(o.feet[i].yaw))),mid(w.map(o=>Math.cos(o.feet[i].yaw))))]}
   for(let k=m+1;k<=n;k++)at[k]=last;n=m}return at});
  // The hips follow the feet of our figure by themselves, by the share .55 (see midX there).
  const rows=F.map((o,n)=>{const e=[small(o.q),small(between(o.q,o.chest)),small(between(o.chest,o.head))];return [o.p.x-.55*(feet[0][n][0]+feet[1][n][0])/2,o.p.y,o.p.z-.55*(feet[0][n][1]+feet[1][n][1])/2,...e.flat(),...feet[0][n],...feet[1][n],...o.hands.flatMap(h=>h.p.toArray())]});
  const mids=rows[0].map((_,c)=>middle(rows.map(r=>r[c]))),limit=[lean,.05,lean,.2,.45*turn,.2,.3,.4*turn,.2,.4,.7,.3,reach,reach,.4,reach,reach,.4,.2,.2,.2,.2,.2,.2];
  for(const r of rows)r.forEach((v,c)=>{const d=[3,4,5,6,7,8,9,10,11,14,17].includes(c)?wrap(v-mids[c]):v-mids[c];r[c]=soft(d,limit[c])});
  const out=[];for(let n=0;n<rows.length;n+=every)out.push(rows[n].map((v,c)=>c>11&&c<18?v:(2*v+rows[Math.max(0,n-1)][c]+rows[Math.min(rows.length-1,n+1)][c])/4));
  return {rows:out,rate:30/every};
 },
};
// A forward roll, over its progress in the fight from 0 to 1 instead of seconds. The game
// moves the body, so the way of the recording is laid along the way there. The figure rolls
// about its middle, as in cast.js: the pose is given as seen from that turning frame, and
// number 51 says how far it has turned. lift corrects how high the body is.
tables.roll=(F,{way:road,lift=[[0,0],[1,0]],frames=26})=>{
 const a=F[0].p,b=F.at(-1).p,dir=Math.atan2(b.x-a.x,b.z-a.z),L=F.map(o=>shifted(o,0,0,-dir)),z0=L[0].p.z,z1=L.at(-1).p.z,far=L.map(o=>(o.p.z-z0)/(z1-z0)),x0=mid(L.map(o=>o.p.x));
 // How low could it go? A leap over nothing looks silly.
 // The outermost places of head, back, seat and knees in a thick coat, and how thick they are.
 const drop=L.map(o=>{
  const V=(x,y,z)=>new Vector3(x,y,z),chest=V(0,.125,0).applyQuaternion(o.q).add(o.p),C=v=>v.applyQuaternion(o.chest).add(chest),neck=C(V(0,.46,0)),H=v=>v.applyQuaternion(o.head).add(neck);
  return Math.min(...o.feet.map(f=>f.p.y-.07),...o.hands.map((h,i)=>C(h.p.clone().add(V((i?1:-1)*.2,.36,0))).y-.1),...[V(0,.22,-.03),V(0,.1,-.1),V(0,.12,.08)].map(v=>H(v).y-.085),...[V(-.2,.36,0),V(.2,.36,0),V(0,.36,-.08),V(0,.15,-.1)].map(v=>C(v).y-.095),...[V(-.1,-.02,-.08),V(.1,-.02,-.08)].map(v=>v.applyQuaternion(o.q).add(o.p).y-.1))}),
  calm=drop.map((_,i)=>mid(drop.slice(Math.max(0,i-2),i+3)));
 const lean=[];L.forEach((o,i)=>{const up=new Vector3(0,1,0).applyQuaternion(o.q);let p=Math.atan2(up.z,up.y);if(i){while(p<lean[i-1]-Math.PI)p+=2*Math.PI;while(p>lean[i-1]+Math.PI)p-=2*Math.PI}lean.push(p)});
 const made=Array.from({length:frames},(_,n)=>{
  const u=n/(frames-1),w=road(u);let i=0;while(i<far.length-2&&far[i+1]<w)i++;const k=Math.min(1,Math.max(0,(w-far[i])/Math.max(1e-6,far[i+1]-far[i]))),o=blend(L[i],L[i+1],k);
  const p=lean[i]+(lean[i+1]-lean[i])*k,s=u*u*(3-2*u),turn=p-(lean[0]+(lean.at(-1)-2*Math.PI-lean[0])*s),back=new Quaternion().setFromAxisAngle(new Vector3(1,0,0),-turn),at=new Vector3(0,.52*(1-Math.cos(turn)),-.52*Math.sin(turn));
  const h=Math.max(1,lift.findIndex(e=>e[0]>=u)),[ua,ya]=lift[h-1],[ub,yb]=lift[h],down=calm[i]+(calm[i+1]-calm[i])*k-ya-(yb-ya)*(u-ua)/(ub-ua),place=v=>new Vector3(v.x-x0,v.y-down,v.z-o.p.z).sub(at).applyQuaternion(back);
  return {turn,p:place(o.p),q:back.clone().multiply(o.q),chest:back.clone().multiply(o.chest),head:back.clone().multiply(o.head),hands:o.hands,
   feet:o.feet.map(f=>{const v=new Vector3(Math.sin(f.yaw)*Math.cos(f.pitch),-Math.sin(f.pitch),Math.cos(f.yaw)*Math.cos(f.pitch)).applyQuaternion(back);return {p:place(f.p),pitch:Math.atan2(-v.y,Math.hypot(v.x,v.z)),yaw:Math.atan2(v.x,v.z),knee:f.knee.clone().applyQuaternion(back)}})};
 });
 const {turns,rows}=tables.whole(made);rows.forEach((r,i)=>r.push(made[i].turn));return {turns,rows,rate:frames-1};
};
export {tables,seam,placed,mirrored,rounded,apart,wrap,mid,between,bend,measure,blend,shifted,heading};

// Every full double step in some recordings, as functions of its phase.
function strides(folder,names){
 const out=[],rate=120;
 for(const name of names){
  const F=measure(folder+'/'+name.split('_')[0].padStart(3,'0')+'/'+name+'.bvh',rate).frames,a=F[0].p,b=F.at(-1).p,way=Math.atan2(b.x-a.x,b.z-a.z),v=Math.hypot(b.x-a.x,b.z-a.z)/(F.length-1)*rate;
  const L=F.map(o=>shifted(o,0,0,-way)).map(o=>({y:o.p.y,x:o.p.x,z:o.p.z-0,turns:[bend(o.q),bend(between(o.q,o.chest)),bend(between(o.chest,o.head))],
   // The sole as it lies flat: where it would stand without the rolling over heel and ball.
   feet:o.feet.map(f=>{const [up,on]=roll(f.pitch);return {z:f.p.z-on-o.p.z,lift:f.p.y-up,pitch:f.pitch}})}));
  for(const k of [0,1]){
   const cross=[];for(let i=1;i<L.length;i++){const p=L[i-1].feet[k].z,q=L[i].feet[k].z;if(p>0&&q<=0)cross.push(i-1+p/(p-q))}
   for(let n=1;n<cross.length;n++){const from=cross[n-1],T=cross[n]-from;if(T>rate*.45&&T<rate*1.6)out.push({v,T:T/rate,mirror:k===0,k,at:(get,p)=>{const i=Math.min(L.length-1.001,Math.max(0,from+p*T)),j=Math.floor(i),u=i-j;return get(L[j])*(1-u)+get(L[j+1])*u}})}
  }
 }
 return out;
}
const cycles={
 body(folder,{cycles,frames=24}){
  const all=strides(folder,cycles),m=o=>o.mirror?-1:1;
  // height, side; turns of hips, chest and head: forward, round, sideways
  const take=[[o=>o.y,0],[o=>o.x,1],...[0,1,2].flatMap(j=>[[o=>o.turns[j][0],0],[o=>o.turns[j][1],1],[o=>o.turns[j][2],1]])];
  const rows=Array.from({length:frames},(_,i)=>take.map(([get,odd])=>mid(all.map(s=>{const line=(s.at(get,1)-s.at(get,0))*(i/frames-.5);return (odd?m(s):1)*(s.at(get,i/frames)-line)}))));
  for(let c=0;c<take.length;c++){const a=mid(rows.map(r=>r[c]));rows.forEach(r=>r[c]-=a)}
  // Left and right are the same half a round apart.
  for(let i=0;i<frames/2;i++)take.forEach(([,odd],c)=>{const a=rows[i],b=rows[i+frames/2],k=odd?-1:1,h=(a[c]+k*b[c])/2;a[c]=h;b[c]=k*h});
  return {rows,rate:frames,speed:mid(all.map(s=>s.v)),steps:all.length};
 },
 foot(folder,{cycles,frames=40}){
  const all=strides(folder,cycles),made=all.map(s=>{
   const g=k=>p=>s.at(o=>o.feet[s.k][k],p),z=g('z'),lift=g('lift'),pitch=g('pitch'),e=.004,rests=p=>lift(p)<.03&&Math.abs((z(p+e)-z(p-e))/(2*e*s.T)+s.v)<.4*s.v;
   let off=0,on=0;while(off<.7&&rests(off+.005))off+=.005;while(on>-.4&&rests(on-.005))on-=.005;
   const back=z(off),front=z(1+on),A=(front-back)/2,c=(front+back)/2;
   return {A,c,share:off-on,row:i=>{const u=i/frames,p=u<.5?on+(off-on)*2*u:off+(1+on-off)*(2*u-1);return [u<.5?1-4*u:(z(p)-c)/A,u<.5?0:Math.max(0,lift(p)),pitch(p)]}};
  }).filter(s=>s.share>.18&&s.A>.1);
  const rows=Array.from({length:frames},(_,i)=>{const r=made.map(s=>s.row(i));return r[0].map((_,c)=>{const v=r.map(x=>x[c]).sort((a,b)=>a-b);return mid(v.slice(v.length>>2,Math.ceil(v.length*.75)))})});
  return {rows,rate:frames,reach:mid(made.map(s=>s.A)),middle:mid(made.map(s=>s.c)),share:mid(made.map(s=>s.share)),steps:made.length};
 },
};
export function make(folder,entry){
 if(entry.cycles)return cycles[entry.kind](folder,entry);
 const [take,from=0,to]=entry.take,rate=30,file=folder+'/'+take.split('_')[0].padStart(3,'0')+'/'+take+'.bvh';
 let all=measure(file,rate).frames;if(entry.mirror)all=all.map(mirrored);
 let a=Math.round(from*rate),b=to?Math.min(all.length,Math.round(to*rate)):all.length;
 if(entry.kind==='roll')return tables.roll(all.slice(a,b),entry);
 if(entry.back){all=all.slice(a,b).reverse();a=0;b=all.length}
 if(entry.loop)[a,b]=seam(all,a,b,Math.round(entry.loop*rate));
 return tables[entry.kind](entry.loop?placed(rounded(all,a,b,Math.round(entry.loop*rate)),entry):placed(all.slice(a,b),entry),entry,{all,a,b});
}
export function pack(made){
 const head={},parts=[];let at=0;
 for(const [name,{entry,rows,turns,rate=30,...more}] of Object.entries(made)){
  const n=rows[0].length,scale=Array.from({length:n},(_,c)=>turns&&c<turns.length*4?1:Number(Math.max(1e-4,...rows.map(r=>Math.abs(r[c]))).toPrecision(5))*1.0001);
  const data=new Int16Array(n*rows.length);rows.forEach((r,i)=>r.forEach((v,c)=>data[i*n+c]=Math.max(-32767,Math.min(32767,Math.round(v/scale[c]*32767)))));
  head[name]={at,frames:rows.length,rate,...(entry.loop||entry.cycles?{loop:1}:{}),...(turns?{turns}:{}),scale,...more};parts.push(data);at+=data.length;
 }
 let text=JSON.stringify(head);const bytes=()=>Buffer.byteLength(text);while(bytes()%4)text+=' ';
 const size=Buffer.alloc(4);size.writeUInt32LE(bytes());return Buffer.concat([size,Buffer.from(text),...parts.map(d=>Buffer.from(d.buffer))]);
}
if(process.argv[1]?.endsWith('takes.mjs')){
 const folder=process.argv[2];if(!folder)throw Error('node tools/takes.mjs <folder with the recordings>');
 const made={};for(const [name,entry] of Object.entries(list)){made[name]={entry,...make(folder,entry)};console.log(name.padEnd(16),entry.kind.padEnd(6),(entry.cycles?.length+' recordings').replace('undefined recordings','')+(entry.take||[]).join(' ').padEnd(18),made[name].rows.length+' pictures',made[name].rows[0].length+' numbers')}
 const bin=pack(made);fs.writeFileSync('data/takes.bin',bin);
 fs.writeFileSync('data/TAKES.md',`# Recorded movements

\`takes.bin\` is made by \`node tools/takes.mjs\` from recordings of the Carnegie Mellon University
Graphics Lab Motion Capture Database (mocap.cs.cmu.edu), measured on our own figures, cut, and
stored in 16 bits. No raw recording is part of this repository.

Terms, as the database states them (read on 2026-12-24): "This dataset of motions is free for all
uses." "The motion capture data may be copied, modified, or redistributed without permission."
"You may include this data in commercially-sold products, but you may not resell this data directly,
even in converted form." The BVH version is by Bruce Hahne (cgspeed.com), who places no further
restrictions on it; taken from github.com/meshula/cmu-mocap.

The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with
funding from NSF EIA-0196217.

How to use them (list: tools/takes-list.mjs, loader: src/takes.js, layout: src/cast-takes.js):

* \`whole\`: \`state.take={name,time,legs,back,arms}\` for \`update(dt,state)\` of a figure. \`time\` in seconds,
  any moment, also backwards or stretched to our own timing. \`legs\`, \`back\` (chest and head) and \`arms\`
  from 0 to 1 say how far the recording replaces the pose; blend them in and out. In a take with
  \`travel\` the figure stays on the spot, and numbers 51 and 52 of \`sample()\` say how far it went, x and z.
* \`layer\`: small turns and shifts around zero, laid over any pose, and where the feet are set down.
  src/cast-calm.js says who stands, listens, talks and sits like which one, and how strongly.
* A new take: a line in the list, then \`node tools/takes.mjs <recordings>\`. Everything together stays
  below 1.1 MB (qa/takes.test.mjs).

| Name here | Recording | Seconds | Used for |
|---|---|---|---|
${Object.entries(list).map(([n,e])=>`| ${n} | ${e.cycles?e.cycles.join(', '):e.take[0]}${e.mirror?', mirrored':''}${e.back?', backwards':''} | ${e.cycles?'double steps':e.take[2]?(e.take[1]||0)+' to '+e.take[2]:e.take[1]?'from '+e.take[1]:'all'} | ${e.about||''} |`).join('\n')}
`);
 console.log(Math.ceil(bin.length/1024)+' KiB');
}
