// Does anything stand right before the lens while you walk? Goes over the whole floor of every
// place, looks into eight directions from every spot and lists the views that something nearer
// than the hero covers by half or more. A wall at the side of the picture is fine. Among the
// black rafters of St. Ebba two fifths are already too much.
// PAGE=qa/preview.html node qa/lens.mjs [<place> ...]      only looks, fails if there are such views
// PAGE=qa/preview.html node qa/lens.mjs write [<place> ...] works out src/lens.js anew from that
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {launch} from './browser.mjs';
import {lens,own} from '../src/lens.js';
const args=process.argv.slice(2),write=args.includes('write'),here=dirname(fileURLToPath(import.meta.url)),every=Object.keys(JSON.parse(readFileSync(here+'/../data/case.json','utf8')).maps),wanted=args.filter(a=>every.includes(a)),maps=wanted.length?wanted:every;
// One place in the page: all triangles in cells of a metre, all views as the walking camera of investigation.js takes them.
const search=([map,write,least,own])=>{
 const g=nebelakten,S=g.stage;S.setup(map);g.s.map=map;const w=g.view.worlds[map],walk=w.walk;S.set(map,w.places[0].x,w.places[0].z,0);S.cast(g.s);w.root.updateMatrixWorld(true);
 const cells=new Map(),big=[],shown=o=>{for(let q=o;q;q=q.parent)if(!q.visible||/\bcat\b/i.test(q.name))return false;return true};
 w.root.traverse(o=>{
  if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh||o.material?.transparent||o.material?.blending===2||!o.geometry.attributes.position||!shown(o))return;
  const p=o.geometry.attributes.position,I=o.geometry.index?.array,n=I?I.length:p.count,m=o.matrixWorld.elements,both=(o.material[0]||o.material).side===2,name=o.name||o.parent?.name||'?';
  for(let k=0;k<n;k+=3){
   const t=new Float32Array(9);for(let j=0;j<3;j++){const i=I?I[k+j]:k+j,x=p.getX(i),y=p.getY(i),z=p.getZ(i);for(let e=0;e<3;e++)t[j*3+e]=m[e]*x+m[4+e]*y+m[8+e]*z+m[12+e]}
   if(Math.min(t[1],t[4],t[7])>4.5||Math.max(t[1],t[4],t[7])<.05)continue;
   const f=(fn,e)=>Math.floor(Math[fn](t[e],t[3+e],t[6+e])),a=f('min',0),b=f('max',0),c=f('min',2),d=f('max',2),q=[t,both,name];
   if((b-a+1)*(d-c+1)>60){big.push(q);continue}
   for(let i=a;i<=b;i++)for(let j=c;j<=d;j++){const h=i*4096+j;if(!cells.has(h))cells.set(h,[]);cells.get(h).push(q)}
  }
 });
 const hits=(eye,dirs,max)=>{
  const out=dirs.map(()=>null),done=new Set();
  const test=q=>{if(done.has(q))return;done.add(q);const [t,both,name]=q,A=[t[0]-eye.x,t[1]-eye.y,t[2]-eye.z],B=[t[3]-eye.x,t[4]-eye.y,t[5]-eye.z],C=[t[6]-eye.x,t[7]-eye.y,t[8]-eye.z];
   for(let e=0;e<3;e++)if(Math.min(A[e],B[e],C[e])>max||Math.max(A[e],B[e],C[e])<-max)return;
   const u=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],v=[C[0]-A[0],C[1]-A[1],C[2]-A[2]];
   for(let i=0;i<dirs.length;i++){const [x,y,z]=dirs[i],px=y*v[2]-z*v[1],py=z*v[0]-x*v[2],pz=x*v[1]-y*v[0],det=u[0]*px+u[1]*py+u[2]*pz;if(both?Math.abs(det)<1e-9:det<1e-9)continue;
    const f=1/det,s=-(A[0]*px+A[1]*py+A[2]*pz)*f;if(s<0||s>1)continue;const qx=A[2]*u[1]-A[1]*u[2],qy=A[0]*u[2]-A[2]*u[0],qz=A[1]*u[0]-A[0]*u[1],r=(x*qx+y*qy+z*qz)*f;if(r<0||s+r>1)continue;
    const d=(v[0]*qx+v[1]*qy+v[2]*qz)*f;if(d>.05&&d<(out[i]?.d??max))out[i]={d,name,at:[eye.x+x*d,eye.y+y*d,eye.z+z*d]}}};
  for(let i=Math.floor(eye.x-max);i<=Math.floor(eye.x+max);i++)for(let j=Math.floor(eye.z-max);j<=Math.floor(eye.z+max);j++)(cells.get(i*4096+j)||[]).forEach(test);
  big.forEach(test);return out;
 };
 // All ground that can be reached from a door.
 const door=w.places.find(a=>/exit|out|door|up|down|ladder/.test(a.id))||w.places[0],step=.4;S.set(map,door.x,door.z,0);
 const x0=S.at.x,z0=S.at.z,seen=new Set(['0,0']),line=[[0,0]],spots=[];while(line.length){const [i,j]=line.pop();if(!((i+j)%2))spots.push([x0+i*step,z0+j*step,(i-j)/2]);for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const k=(i+a)+','+(j+b);if(!seen.has(k)&&walk.valid(x0+(i+a)*step,z0+(j+b)*step)){seen.add(k);line.push([i+a,j+b])}}}
 const cam=g.view.camera,grid=(n,m)=>Array.from({length:n*m},(_,i)=>[-.93+1.86*(i%n)/(n-1),-.86+1.72*Math.floor(i/n)/(m-1)]),rough=grid(7,5),fine=grid(17,11),{sin,cos,min,max,round,floor,ceil}=Math;
 const rays=pts=>{const e=cam.matrixWorld.elements,t=Math.tan(cam.fov*Math.PI/360);return pts.map(([x,y])=>{const X=x*t*cam.aspect,Y=y*t,v=[0,1,2].map(i=>e[i]*X+e[4+i]*Y-e[8+i]),l=Math.hypot(...v);return v.map(q=>q/l)})};
 const known=new Map(),look=(note)=>{let views=0,close=0;const bad=[];
  for(const [x,z,odd] of spots)for(let k=0;k<8;k++){
   const a=(k+(odd%2?.5:0))*Math.PI/4,b=w.room?.18:.139,R=w.room?3.364:3.766,s=sin(a),c=cos(a),ox=-s*cos(b)*R-.415*c,oy=sin(b)*R,oz=-c*cos(b)*R+.415*s,f=walk.ray(x,1.22,z,ox,oy,oz,null,.165);views++;if(f<.325){close++;continue}
   // A view that no new box has changed does not have to be looked at again.
   if(known.get(views)===f)continue;
   const l=.415*min(1,max(0,(f-.29)*2.8));cam.position.set(x+ox*f,1.22+oy*f,z+oz*f);cam.fov=50+6*(1-l/.415);cam.lookAt(x+s*.458-l*c,1.22-sin(b)*.458,z+c*.458+l*s);cam.updateMatrixWorld();
   const h=hits(cam.position,rays(rough),1.1).filter(Boolean),share=h.length/rough.length;if(share<least){known.set(views,f);continue}
   bad.push([round(share*100)+'%',h[0].name,x.toFixed(1),z.toFixed(1),a.toFixed(2)].join(' '));if(note)hits(cam.position,rays(fine),1.1).forEach(q=>q&&note(q.at));
  }return {views,close,bad}};
 const q=.25,marks=new Map(),before=(walk.hang=write?own:walk.hang,look()),pack=()=>{
  // Small gaps between the rays are closed, then cells of the same height become boxes.
  const all=new Map(marks);for(const k of marks.keys()){const [i,j]=k.split(',').map(Number);for(const [a,b] of [[1,0],[0,1],[1,1],[1,-1]]){const far=marks.get((i+2*a)+','+(j+2*b)),mid=(i+a)+','+(j+b),m=marks.get(k);if(far&&!all.has(mid))all.set(mid,[min(far[0],m[0]),max(far[1],m[1])])}}
  const key=k=>{const m=all.get(k);return m&&floor(m[0])+','+ceil(m[1])},out=[],used=new Set();
  for(const k of [...all.keys()].sort((a,b)=>{const [i,j]=a.split(','),[m,n]=b.split(',');return j-n||i-m})){if(used.has(k))continue;const [i,j]=k.split(',').map(Number),h=key(k);let n=1,m=1;const same=(a,b)=>!used.has(a+','+b)&&key(a+','+b)===h;
   while(same(i+n,j))n++;grow:for(;;m++)for(let a=0;a<n;a++)if(!same(i+a,j+m))break grow;for(let a=0;a<n;a++)for(let b=0;b<m;b++)used.add((i+a)+','+(j+b));out.push([i*q,j*q,(i+n)*q,(j+m)*q,...h.split(',').map(Number)])}
  return [...own,...out]};
 let after=before;
 if(write)for(let n=0;n<12;n++){after=look(([x,y,z])=>{if(y<.9)return;const k=floor(x/q)+','+floor(z/q),m=marks.get(k);marks.set(k,m?[min(m[0],y),max(m[1],y)]:[y,y])});if(!after.bad.length)break;walk.hang=pack()}
 if(after.bad.length)after=look();
 return {before,after,hang:walk.hang.slice(own.length)};
};
const b=await launch(),url=pathToFileURL(resolve(process.env.PAGE||'Nebelakten-3D.html')).href;let bad=0,next=0;const found={...lens};
await Promise.all(Array.from({length:Math.min(4,maps.length)},async()=>{
 const p=await b.newPage({viewport:{width:1280,height:720}});p.setDefaultTimeout(240000);p.on('pageerror',e=>console.error(e));
 await p.goto(url);await p.waitForFunction(()=>document.querySelector('#boot').hidden);await p.evaluate(()=>{nebelakten.loop=()=>{};nebelakten.start(true,'side')});await p.waitForFunction(()=>!nebelakten.busy);
 while(next<maps.length){const map=maps[next++],r=await p.evaluate(search,[map,write,+process.env.SHARE||(write&&map==='ebba'?.4:.5),own[map]||[]]);if(write){delete found[map];if(r.hang.length)found[map]=r.hang}bad+=r.after.bad.length;
  console.log(map.padEnd(16),r.after.views,'views, covered',write?r.before.bad.length+' ->':'',r.after.bad.length+', from very near',write?r.before.close+' ->':'',r.after.close+', boxes',r.hang.length);for(const l of r.after.bad.slice(0,6))console.log('   ',l)}
}));
await b.close();
if(write){const path=here+'/../src/lens.js',head=readFileSync(path,'utf8').split('export const lens')[0];writeFileSync(path,head+'export const lens={\n'+every.filter(m=>found[m]).map(m=>' '+m+':'+JSON.stringify(found[m]).replace(/(^|[,\[])0\./g,'$1.').replace(/-0\./g,'-.')).join(',\n')+'\n};\n')}
else if(bad)process.exit(1);
