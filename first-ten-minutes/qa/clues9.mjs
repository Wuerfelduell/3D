// The clues of case 9 on their own, in a bare room, before or without the places.
// node qa/clues9.mjs <folder> [view ...]     bundles the sources itself, no build needed
import {build} from 'esbuild';
import {existsSync,mkdirSync,readFileSync} from 'node:fs';
import {launch} from './browser.mjs';
const [dir='qa/clues9',...only]=process.argv.slice(2);mkdirSync(dir,{recursive:true});
// place, eye and target or the name of a close-up, then flags, freed, smashed and spirit sight.
const on={set:['briefed_09']},v=(map,id,o={})=>[map,id,null,{...on,...o}],views={
 lenses9:v('sternwarte','lenses9'),letters9:v('sternwarte','letters9'),blotter9:v('sternwarte','blotter9'),karte9:v('sternwarte','karte9'),ledger9:v('sternwarte','ledger9',{sight:1}),scope9:v('sternwarte','scope9',{reading:'scope9'}),
 slippers:['sternwarte',[12.9,1.1,16.6],[12.2,.05,17.9],{...on,fov:34}],krater_rim:v('krater','krater_rim'),crater:['krater',[26,1.7,25.6],[29,.1,23.6],{...on,fov:45}],steckbrief:v('gueterbahnhof','steckbrief'),zettel9:v('gueterbahnhof','zettel9',{set:['c9_wrong']})
};
// People that are not built yet are played by somebody else in this test.
const stand={name:'stand',setup(b){
 // Before the case has its own scene file, an empty one stands in.
 if(!existsSync('src/scene9.js')){b.onResolve({filter:/scene9\.js$/},()=>({path:'scene9',namespace:'empty'}));b.onLoad({filter:/.*/,namespace:'empty'},()=>({contents:'export const builders={},views={},endings={},gates={},poses={};export const setup=()=>{},traces=setup,cast=setup,frame=setup,around=setup;'}))}
 b.onLoad({filter:/investigation\.js$/},a=>({contents:readFileSync(a.path,'utf8').replace('createActor(a.figure||a.id)','(()=>{try{return createActor(a.figure||a.id)}catch{return createActor("price")}})()'),loader:'js'}))}};
// The crater is there as soon as the places thread has built it.
const hill=existsSync('src/crater.js');
const {outputFiles:[{text}]}=await build({stdin:{resolveDir:process.cwd(),contents:`
import * as T from 'three';import './src/takes-page.js';import {createView} from './src/view.js';import {Stage} from './src/investigation.js';import {newCase} from './src/case.js';import {views as shots,buildTraces} from './src/evidence9.js';${hill?"import {buildCrater} from './src/crater.js';":'const buildCrater=null;'}
const view=createView(document.querySelector('canvas')),stage=new Stage(view,{foot(){}}),street=stage.setup('ashgrove'),w=stage.setup('warehouse');for(const o of [...w.root.children])if(!o.isLight)o.visible=false;
const mat=new T.MeshStandardMaterial({color:0x4a3a2e,roughness:.9}),floor=new T.Mesh(new T.PlaneGeometry(60,40),mat),wall=new T.Mesh(new T.PlaneGeometry(60,12),new T.MeshStandardMaterial({color:0x2c3a42,roughness:1}));floor.rotation.x=-Math.PI/2;floor.position.set(20,0,10);floor.receiveShadow=true;wall.position.set(20,6,1.9);w.root.add(floor,wall);
const face=new T.Mesh(new T.CircleGeometry(2.8,48),new T.MeshBasicMaterial({color:0xb89a62}));face.position.set(15,5.1,2.2);w.root.add(face);
const made={};view.renderer.info.autoReset=false;
window.snap=([map,eye,to,o={}])=>{
 o.name=eye;if(typeof eye==='string')[eye,to,o.fov]=shots[eye];
 if(map==='ashgrove'){const s=newCase(),c=view.camera,p=new T.Vector3(to[0],0,to[2]);s.flags.push(...o.set||[]);if(!made.lane)made.lane={root:{},step:buildTraces(street)};street.traces=null;view.show(street);c.fov=o.fov;view.resize('high',false);c.position.set(...eye);c.lookAt(...to);for(let i=0;i<4;i++){made.lane.step(s,0,3.4,1);view.draw(.016,3.4+i/60,p,0,null,false,false)}return 0}
 // The observatory of case 4 is there already, so its clues are seen in it.
 if(map==='sternwarte'){const s=newCase(),c=view.camera,O=made.real??=stage.setup(map);s.map=map;s.flags.push(...o.set||[]);if(!made.eyes){const n=O.root.children.length;made.eyes=buildTraces(O);O.mine=O.root.children.slice(n)}O.traces=null;view.show(O);c.fov=o.fov;view.resize('high',false);c.position.set(...eye);c.lookAt(...to);for(let i=0;i<4;i++){made.eyes(s,o.sight||0,3.4+i/60,1,o.reading);O.update?.(.016,3.4);view.draw(.016,3.4+i/60,new T.Vector3(to[0],0,to[2]),o.sight||0,null,false,false)}let tri=0;for(const k of O.mine)k.traverse(m=>{if(m.isMesh)tri+=(m.geometry.index||m.geometry.attributes.position).count/3});return tri}
 if(map==='krater'&&buildCrater){const s=newCase(),c=view.camera;if(!made.hill){const K=made.hill={id:map,name:map,...buildCrater(view.material)};K.night?.(1);const n=K.root.children.length;K.step=buildTraces(K);K.mine=K.root.children[n];view.add(K)}const K=made.hill;s.map=map;view.show(K);c.fov=o.fov;view.resize('high',false);c.position.set(...eye);c.lookAt(...to);for(let i=0;i<4;i++){K.step(s,0,3.4+i/60,1,o.reading);view.draw(.016,3.4+i/60,new T.Vector3(to[0],0,to[2]),0,null,false,false)}let tri=0;K.mine.traverse(m=>{if(m.isMesh)tri+=(m.geometry.index||m.geometry.attributes.position).count/3});return tri}
 if(!made[map]){const n=w.root.children.length;w.id=map;made[map]={step:buildTraces(w)};made[map].root=w.root.children[n]}for(const k in made)if(made[k]?.root?.isObject3D&&made[k].step)made[k].root.visible=k===map;face.visible=false;if(floor){floor.position.y={lenses9:.779,letters9:.869,blotter9:.869}[o.name]||0;floor.updateMatrix();floor.updateMatrixWorld(true)}
 const s=newCase(),c=view.camera,t=3.4;s.map=map;s.flags.push(...o.set||[]);w.freed=o.freed;w.smashed=o.smashed;w.traces=null;view.show(w);c.fov=o.fov;view.resize('high',false);c.position.set(...eye);c.lookAt(...to);let tri=0;made[map].root.traverse(m=>{if((m.isMesh)&&m.geometry.index){let v=true;m.traverseAncestors(q=>v=v&&q.visible);if(v&&m.visible)tri+=m.geometry.index.count/3*(m.isInstancedMesh?m.count:1)}else if(m.isMesh&&m.visible)tri+=m.geometry.attributes.position.count/3*(m.isInstancedMesh?m.count:1)});
 for(let i=0;i<4;i++){made[map].step(s,o.sight||0,t+i/60,1,o.reading);view.draw(.016,t+i/60,new T.Vector3(to[0],0,to[2]),o.sight||0,null,false,false)}return tri};
`},plugins:[stand],bundle:true,write:false,loader:{'.bin':'dataurl','.woff2':'dataurl','.webp':'dataurl'}});
const b=await launch(),p=await b.newPage({viewport:{width:1280,height:720}});p.setDefaultTimeout(180000);p.on('pageerror',e=>console.error(e));p.on('console',e=>{if(e.type()==='error')console.error(e.text().slice(0,1500))});
await p.setContent('<style>*{margin:0}canvas{width:100%;height:100%}</style><canvas></canvas>');await p.addScriptTag({content:text});
for(const n in views)if(!only.length||only.includes(n)){const t=await p.evaluate(a=>snap(a),views[n]);await p.screenshot({path:dir+'/'+n+'.jpg',quality:92});console.log(n.padEnd(14),Math.round(t),'triangles of clues in the place')}
await b.close();
