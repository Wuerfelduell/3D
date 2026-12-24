// Recorded movements of real people, already measured on our own bones by
// tools/takes.mjs. data/takes.bin holds them all: a list, then 16-bit numbers.
// Where each one comes from and its terms: data/TAKES.md.
//
// feed(bytes)          once, before the first figure appears
// sample(name,seconds) the numbers of a take at that moment, in between two
//                      pictures as well. The array belongs to the take and is
//                      written again with the next call: use it at once.
const takes=new Map();
export function feed(bytes){
 const u=new Uint8Array(bytes.buffer??bytes,bytes.byteOffset??0,bytes.byteLength),head=new DataView(u.buffer,u.byteOffset).getUint32(0,true);
 const list=JSON.parse(new TextDecoder().decode(u.subarray(4,4+head))),data=new Int16Array(u.slice(4+head).buffer);
 for(const [name,t] of Object.entries(list)){
  const n=t.scale.length;
  takes.set(name,{...t,name,n,seconds:(t.loop?t.frames:t.frames-1)/t.rate,scale:Float32Array.from(t.scale,v=>v/32767),data:data.subarray(t.at,t.at+n*t.frames),out:new Float32Array(n)});
 }
}
/** For pages, where the file stands as a data address among the sounds. */
export function feedAddress(address){
 const raw=atob(address.slice(address.indexOf(',')+1)),u=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)u[i]=raw.charCodeAt(i);feed(u);
}
export const known=name=>takes.has(name);
export const about=name=>takes.get(name);
export function sample(name,seconds){
 const t=takes.get(name);if(!t)return null;
 const {data,n,frames,loop,scale,out,turns}=t;let x=seconds*t.rate;
 x=loop?x-Math.floor(x/frames)*frames:x<0?0:x>frames-1?frames-1:x;
 let i=Math.floor(x);if(i>=frames)i=0;const u=x-i,at=k=>(loop?(k+frames)%frames:k<0?0:k>=frames?frames-1:k)*n;
 // A curve through four pictures: no corners, even with few of them.
 const a=at(i-1),b=at(i),c=at(i+1),d=at(i+2),u2=u*u,u3=u2*u,wa=(-u3+2*u2-u)/2,wb=(3*u3-5*u2+2)/2,wc=(-3*u3+4*u2+u)/2,wd=(u3-u2)/2;
 if(turns)for(const q of turns){
  // Turns keep the shorter way, so only the two pictures next to it count.
  const e=b+q,f=c+q,s=data[e]*data[f]+data[e+1]*data[f+1]+data[e+2]*data[f+2]+data[e+3]*data[f+3]<0?-u:u,k=1-u;
  let A=data[e]*k+data[f]*s,B=data[e+1]*k+data[f+1]*s,C=data[e+2]*k+data[f+2]*s,D=data[e+3]*k+data[f+3]*s;const m=1/Math.sqrt(A*A+B*B+C*C+D*D);
  out[q]=A*m;out[q+1]=B*m;out[q+2]=C*m;out[q+3]=D*m;
 }
 for(let k=turns?turns.length*4:0;k<n;k++)out[k]=(data[a+k]*wa+data[b+k]*wb+data[c+k]*wc+data[d+k]*wd)*scale[k];
 return out;
}
