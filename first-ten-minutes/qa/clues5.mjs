// The clues of case 5 on their own, in a bare room, before or without the places.
// node qa/clues5.mjs <folder> [view ...]     bundles the sources itself, no build needed
import {build} from 'esbuild';
import {mkdirSync} from 'node:fs';
import {launch} from './browser.mjs';
const [dir='qa/clues5',...only]=process.argv.slice(2);mkdirSync(dir,{recursive:true});
// place, eye and target or the name of a close-up, then flags, freed, smashed and spirit sight.
const five={set:['briefed_05']},views={
 mould:['giesserei','mould'],mould_sight:['giesserei','mould',null,{sight:1}],ledger:['giesserei','ledger'],tin:['giesserei','tin'],diary:['haus_vey','diary'],choir_list:['haus_vey','choir_list'],toys:['haus_vey','toys'],
 washing:['ashgrove',[33.4,1.7,26.4],[36.8,1,30.4],{...five,fov:50}],easel:['ashgrove',[32.6,1.65,11.3],[33.9,1.1,13.7],{...five,fov:44}],lane:['ashgrove',[30,1.75,20],[37,1.2,30],{...five,fov:50}]
};
const {outputFiles:[{text}]}=await build({stdin:{resolveDir:process.cwd(),contents:`
import * as T from 'three';import {createView} from './src/view.js';import {Stage} from './src/investigation.js';import {newCase} from './src/case.js';import {views as shots,buildTraces} from './src/evidence5.js';
const view=createView(document.querySelector('canvas')),stage=new Stage(view,{foot(){}}),street=stage.setup('ashgrove'),w=stage.setup('warehouse');for(const o of [...w.root.children])if(!o.isLight)o.visible=false;
const mat=new T.MeshStandardMaterial({color:0x4a3a2e,roughness:.9}),floor=new T.Mesh(new T.PlaneGeometry(60,40),mat),wall=new T.Mesh(new T.PlaneGeometry(60,12),new T.MeshStandardMaterial({color:0x2c3a42,roughness:1}));floor.rotation.x=-Math.PI/2;floor.position.set(20,0,10);floor.receiveShadow=true;wall.position.set(20,6,2.1);w.root.add(floor,wall);
const face=new T.Mesh(new T.CircleGeometry(2.8,48),new T.MeshBasicMaterial({color:0xb89a62}));face.position.set(15,5.1,2.2);w.root.add(face);
const made={};view.renderer.info.autoReset=false;
window.snap=([map,eye,to,o={}])=>{
 if(typeof eye==='string')[eye,to,o.fov]=shots[eye];
 if(map==='ashgrove'){const s=newCase(),c=view.camera,p=new T.Vector3(to[0],0,to[2]);s.flags.push(...o.set||[]);if(!made.lane)made.lane={root:{},step:buildTraces(street)};street.traces=null;view.show(street);c.fov=o.fov;view.resize('high',false);c.position.set(...eye);c.lookAt(...to);for(let i=0;i<4;i++){made.lane.step(s,0,3.4,1);view.draw(.016,3.4+i/60,p,0,null,false,false)}return 0}
 if(!made[map]){const n=w.root.children.length;w.id=map;made[map]={step:buildTraces(w)};made[map].root=w.root.children[n]}for(const k in made)if(k!=='lane')made[k].root.visible=k===map;face.visible=false;if(floor){floor.position.y=map==='giesserei'&&eye[2]>12?-1.1:0;floor.updateMatrix();floor.updateMatrixWorld(true)}
 const s=newCase(),c=view.camera,t=3.4;s.map=map;s.flags.push(...o.set||[]);w.freed=o.freed;w.smashed=o.smashed;w.traces=null;view.show(w);c.fov=o.fov;view.resize('high',false);c.position.set(...eye);c.lookAt(...to);let tri=0;made[map].root.traverse(m=>{if((m.isMesh)&&m.geometry.index){let v=true;m.traverseAncestors(q=>v=v&&q.visible);if(v&&m.visible)tri+=m.geometry.index.count/3*(m.isInstancedMesh?m.count:1)}else if(m.isMesh&&m.visible)tri+=m.geometry.attributes.position.count/3*(m.isInstancedMesh?m.count:1)});
 for(let i=0;i<4;i++){made[map].step(s,o.sight||0,t+i/60,1,o.reading);view.draw(.016,t+i/60,new T.Vector3(to[0],0,to[2]),o.sight||0,null,false,false)}return tri};
`},bundle:true,write:false,loader:{'.woff2':'dataurl','.webp':'dataurl'}});
const b=await launch(),p=await b.newPage({viewport:{width:1280,height:720}});p.setDefaultTimeout(180000);p.on('pageerror',e=>console.error(e));p.on('console',e=>{if(e.type()==='error')console.error(e.text().slice(0,1500))});
await p.setContent('<style>*{margin:0}canvas{width:100%;height:100%}</style><canvas></canvas>');await p.addScriptTag({content:text});
for(const n in views)if(!only.length||only.includes(n)){const t=await p.evaluate(a=>snap(a),views[n]);await p.screenshot({path:dir+'/'+n+'.jpg',quality:92});console.log(n.padEnd(14),Math.round(t),'triangles of clues in the place')}
await b.close();
