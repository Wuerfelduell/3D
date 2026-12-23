// Every face as it looks in a talk, on the resolution of a graphics setting, enlarged without smoothing.
// PAGE=qa/preview.html node qa/faces.mjs <picture.jpg> [low|medium|high] [place ...]     needs a build first
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {writeFileSync} from 'node:fs';
import {launch} from './browser.mjs';
const [out='qa/faces.jpg',mode='low',...only]=process.argv.slice(2);
const places=only.length?only:['revier','ashgrove','ebba','docks','warehouse','theater','uhrturm','gaskanaele','giesserei','haus_vey','resonanzkammer'];
const b=await launch(),p=await b.newPage({viewport:mode==='low'?{width:1013,height:570}:mode==='medium'?{width:1440,height:810}:{width:1920,height:1080}});p.setDefaultTimeout(120000);
p.on('pageerror',e=>console.error(String(e.stack).slice(0,500)));
await p.goto(pathToFileURL(resolve(process.env.PAGE||'Nebelakten-3D.html')).href);await p.waitForFunction(()=>document.querySelector('#boot').hidden);
await p.evaluate(mode=>{const g=nebelakten;g.loop=()=>{};g.quality=mode;g.view.resize(mode,false);window.faces=[]},mode);
for(const map of places){
 const list=await p.evaluate(map=>{const g=nebelakten,s=g.stage;if(!s.knows(map))return null;const before=new Set(Object.keys(s.actors));g.view.show(s.setup(map));s.set(map,8,8,0);return Object.keys(s.actors).filter(k=>s.actors[k].root.parent===g.view.world.root)},map);
 console.log(map,list?.join(' '));
 for(const id of list||[])await p.evaluate(({id,mode})=>{
  const g=nebelakten,s=g.stage,a=s.actors[id];if(faces.some(f=>f.id===id))return;
  for(const o of Object.values(s.actors))o.root.visible=o===a;const w=a.root.position;s.at.x=w.x+Math.sin(a.root.rotation.y)*1.6;s.at.z=w.z+Math.cos(a.root.rotation.y)*1.6;s.snap=true;
  for(let i=0;i<8;i++){g.clock+=.05;s.frame(.05,g.clock,g.s,'talk',id,false,true)}a.root.visible=true;g.view.force();s.frame(1/60,g.clock,g.s,'talk',id,false,true);
  let head=null;a.root.traverse(o=>{if(o.isBone&&o.name==='neck')head??=o});const c=g.view.camera,src=document.querySelector('#world'),W=src.width,H=src.height,v=(head||a.root).getWorldPosition(c.position.clone());v.y+=.09;v.project(c);
  const k={low:1,medium:1.42,high:1.9}[mode],n=110*k,t=document.createElement('canvas');t.width=t.height=330;const x=t.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(src,(v.x+1)/2*W-n/2,(1-v.y)/2*H-n/2,n,n,0,0,330,330);x.fillStyle='#fff';x.font='16px sans-serif';x.fillText(id,6,322);faces.push({id,t});
 },{id,mode}).catch(e=>console.log(id,String(e).slice(0,200)));
}
const data=await p.evaluate(()=>{const c=6,t=document.createElement('canvas');t.width=330*c;t.height=330*Math.ceil(faces.length/c);const x=t.getContext('2d');faces.forEach((f,i)=>x.drawImage(f.t,i%c*330,Math.floor(i/c)*330));return t.toDataURL('image/jpeg',.9)});
writeFileSync(out,Buffer.from(data.split(',')[1],'base64'));await b.close();
