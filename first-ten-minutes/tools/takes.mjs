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
//  cycle  one double step of walking or running, over its phase from 0 to 1
import fs from 'node:fs';
import {Euler,Quaternion,Vector3} from 'three';
import {measure,blend,shifted,heading} from './bvh.mjs';
import {list} from './takes-list.mjs';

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
export {tables,seam,placed,mirrored,rounded,apart,wrap,mid,between,bend,measure,blend,shifted,heading};

export function make(folder,entry){
 const [take,from=0,to]=entry.take,rate=30,file=folder+'/'+take.split('_')[0].padStart(3,'0')+'/'+take+'.bvh';
 let all=measure(file,rate).frames;if(entry.mirror)all=all.map(mirrored);
 let a=Math.round(from*rate),b=to?Math.min(all.length,Math.round(to*rate)):all.length;
 if(entry.back){all=all.slice(a,b).reverse();a=0;b=all.length}
 if(entry.loop)[a,b]=seam(all,a,b,Math.round(entry.loop*rate));
 return tables[entry.kind](entry.loop?placed(rounded(all,a,b,Math.round(entry.loop*rate)),entry):placed(all.slice(a,b),entry),entry,{all,a,b});
}
export function pack(made){
 const head={},parts=[];let at=0;
 for(const [name,{entry,rows,turns,rate=30,...more}] of Object.entries(made)){
  const n=rows[0].length,scale=Array.from({length:n},(_,c)=>turns&&c<turns.length*4?1:Number(Math.max(1e-4,...rows.map(r=>Math.abs(r[c]))).toPrecision(5))*1.0001);
  const data=new Int16Array(n*rows.length);rows.forEach((r,i)=>r.forEach((v,c)=>data[i*n+c]=Math.max(-32767,Math.min(32767,Math.round(v/scale[c]*32767)))));
  head[name]={at,frames:rows.length,rate,...(entry.loop||entry.kind==='cycle'?{loop:1}:{}),...(turns?{turns}:{}),scale,...more};parts.push(data);at+=data.length;
 }
 let text=JSON.stringify(head);const bytes=()=>Buffer.byteLength(text);while(bytes()%4)text+=' ';
 const size=Buffer.alloc(4);size.writeUInt32LE(bytes());return Buffer.concat([size,Buffer.from(text),...parts.map(d=>Buffer.from(d.buffer))]);
}
if(process.argv[1]?.endsWith('takes.mjs')){
 const folder=process.argv[2];if(!folder)throw Error('node tools/takes.mjs <folder with the recordings>');
 const made={};for(const [name,entry] of Object.entries(list)){made[name]={entry,...make(folder,entry)};console.log(name.padEnd(16),entry.kind.padEnd(6),entry.take.join(' ').padEnd(18),made[name].rows.length+' pictures',made[name].rows[0].length+' numbers')}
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
${Object.entries(list).map(([n,e])=>`| ${n} | ${e.take[0]}${e.mirror?', mirrored':''}${e.back?', backwards':''} | ${e.take[2]?(e.take[1]||0)+' to '+e.take[2]:e.take[1]?'from '+e.take[1]:'all'} | ${e.about||''} |`).join('\n')}
`);
 console.log(Math.ceil(bin.length/1024)+' KiB');
}
