// The creatures of cases 5 to 9 (Bronze Angel, Voice Eater, silver slime, drowned man, weave, Fallen Starlight) alone in their rooms, one strip of eight pictures per movement.
// node qa/creatures.mjs <folder> [angel|eater|slime|drowned|weave|starlight][:movement] ...     + behind it: closer, @0.6: the face from 0.6 rad to the side; bundles the sources itself, no build needed
import {build} from 'esbuild';
import {mkdirSync,writeFileSync} from 'node:fs';
import {launch} from './browser.mjs';
const [dir='qa/creatures',...only]=process.argv.slice(2);mkdirSync(dir,{recursive:true});
const {outputFiles:[{text}]}=await build({stdin:{resolveDir:process.cwd(),contents:`
import * as T from 'three';import {createView} from './src/view.js';import {Stage} from './src/investigation.js';import {createAngel} from './src/angel.js';import {createEater} from './src/eater.js';import {creature} from './src/fight4.js';import {foes5} from './src/plans5.js';import {createSlime} from './src/slime.js';import {foes6} from './src/plans6.js';import {foes7} from './src/plans7.js';import {createDrowned} from './src/drowned.js';import {createWeave} from './src/weave.js';import {createStarlight} from './src/starlight.js';import {foes9} from './src/plans9.js';
// Until their own cellars stand they show themselves in the chamber under the tower.
const KELLER=['resonanzkammer',[13,11.4],0];
const canvas=document.querySelector('canvas'),view=createView(canvas),stage=new Stage(view,{foot(){}}),hero=stage.hero,kinds={angel:[createAngel,'resonanzkammer',[13,11.4],0],eater:[createEater,'haus_vey',[18.4,10.4],-Math.PI/2],slime:[createSlime,'warehouse',[13,11.4],0],drowned:[createDrowned,...KELLER,1.5,.42],weave:[createWeave,...KELLER,1.62,.6],starlight:[createStarlight,'sternwarte',[11,11.9],0,1.75,.35]},foes={...foes5,...foes6,...foes7,starlight:foes9.sternlicht};let figure,shown;
const worlds={},open=kind=>{if(shown===kind)return;shown=kind;const [make,map]=kinds[kind],w=worlds[map]??=stage.setup(map);view.show(w);for(const a of [...w.npcs.map(n=>n.actor),stage.angel,stage.eater,stage.vey,stage.lilian,stage.drowned,stage.weave,stage.wren])if(a)a.root.visible=false;w.eye?.(.6);figure?.root.removeFromParent();figure=make();view.scene.add(figure.root,hero.root);view.adopt(view.scene)};
const states={rise:3,stand:2.4,walk:2.4,stagger:2.2,down:3.6};
window.names=()=>Object.keys(kinds).flatMap(k=>[...Object.keys(foes[k].moves),...Object.keys(states)].map(m=>k+':'+m));
window.count=kind=>{open(kind);let n=0;figure.root.traverse(o=>{if(o.isMesh&&o.geometry)n+=(o.geometry.index?.count||0)/3});return n};
window.strip=(name,close,face)=>{
 const [kind,k]=name.split(':');open(kind);view.resize('medium',false);const def=foes[kind],m=def.moves[k],[,,[x,z],yaw,tall=2.03,ahead=0]=kinds[kind],end=m?m.end:states[k],bout={def,p:{x:x+Math.sin(yaw)*2.7,z:z+Math.cos(yaw)*2.7},moveOf:()=>m};
 const f={x,z,yaw,state:m?k:k==='stagger'||k==='down'?k:'move',t:0,hit:0,speed:k==='walk'?def.speed:0,flinch:0,phase:1,skin:0,hidden:false};let gone=0,hard=0;const drive=creature({bout,lore:false},()=>({skin:hard,hide:gone,...(k==='rise'?{kind:'rise',wind:Math.min(1,f.t/2.6)}:{})}));
 const s=document.createElement('canvas');s.width=4*400;s.height=2*400;const g=s.getContext('2d'),at=m?[.3,.65,1].map(u=>u*(m.hits[0][0]-.1)).concat([m.hits[0][0]+.02,m.hits[0][1]+.05,...(m.hits[2]?[m.hits[1][0]+.02,m.hits[2][0]-.1,m.hits[2][0]+.02]:m.hits[1]?[m.hits[1][0]-.05,m.hits[1][0]+.03,end-.2]:[m.hits[0][1]+.2,(m.hits[0][1]+end)/2,end-.1])]):Array.from({length:8},(_,i)=>end*(i+.6)/8);
 let shot=0;const c=view.camera;
 for(let i=-30;i<=end*60+1&&shot<8;i++){
  const t=i/60;f.t=Math.max(0,t);if(m)while(f.hit<m.hits.length&&t>m.hits[f.hit][1])f.hit++;f.hidden=!!m?.vanish&&t>m.vanish[0]&&t<m.vanish[1];gone+=((f.hidden?1:0)-gone)*.24;if(k==='skin'&&t>1)hard+=(1-hard)*.08;
  if(k==="walk"&&t>0){f.x=x+Math.sin(yaw)*f.speed*t*.6;f.z=z+Math.cos(yaw)*f.speed*t*.6}
  figure.root.position.set(f.x,.006,f.z);figure.root.rotation.y=f.yaw;const M=t<0&&m?null:m;f.state=t<0?'move':m||k==='stagger'||k==='down'?k:'move';
  drive(1/60,t+3,f,figure,M);
  if(t>=at[shot]){
   hero.root.visible=false;const a=yaw+(close?.3:.75),d=close?2.5:5.2;c.position.set(f.x+Math.sin(a)*d,close?1.95:1.7,f.z+Math.cos(a)*d);c.lookAt(f.x,close?1.75:1.25,f.z);c.fov=close?30:40;if(face){const X=f.x+Math.sin(yaw)*ahead,Z=f.z+Math.cos(yaw)*ahead;c.position.set(X+Math.sin(yaw+face)*1.2,tall-.01,Z+Math.cos(yaw+face)*1.2);c.lookAt(X,tall,Z);c.fov=24}c.updateProjectionMatrix();c.updateMatrixWorld();view.force();view.draw(1/60,t+3,hero.root.position,0,hero,false,false);
   const W=canvas.width,H=canvas.height;g.drawImage(canvas,(W-H)/2,0,H,H,(shot%4)*400,(shot>>2)*400,400,400);g.fillStyle='#fff';g.font='15px sans-serif';g.fillText(name+' '+t.toFixed(2),(shot%4)*400+8,(shot>>2)*400+18);shot++;
  }
 }
 return s.toDataURL('image/jpeg',.88)};
window.ready=true;`,loader:'js'},bundle:true,write:false,format:'iife',loader:{'.png':'dataurl','.jpg':'dataurl','.webp':'dataurl','.mp3':'dataurl','.ogg':'dataurl','.json':'json','.m4a':'dataurl'},logLevel:'error'});
const b=await launch(),p=await b.newPage({viewport:{width:900,height:700}});p.setDefaultTimeout(180000);p.on('pageerror',e=>console.error(String(e.stack).slice(0,1500)));
await p.setContent('<style>body{margin:0}canvas{width:900px;height:700px;display:block}</style><canvas></canvas>');await p.addScriptTag({content:text});await p.waitForFunction(()=>window.ready);
const all=await p.evaluate(()=>names());for(const k of ['angel','eater','slime','drowned','weave','starlight'])if(!only.length||only.some(o=>o.startsWith(k)))console.log(k,await p.evaluate(k=>count(k),k),'triangles');
for(const n of all)if(!only.length||only.some(o=>o===n||o===n+'+'||o.startsWith(n+'@')||o===n.split(':')[0])){const d=await p.evaluate(([n,c,f])=>strip(n,c,f),[n,only.includes(n+'+'),+(only.find(o=>o.startsWith(n+'@'))||'').split('@')[1]||0]);writeFileSync(dir+'/'+n.replace(':','-')+'.jpg',Buffer.from(d.split(',')[1],'base64'))}
await b.close();
