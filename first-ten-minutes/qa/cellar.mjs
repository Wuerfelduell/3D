// Fixed views of the dream cellar, and the load they cause.
// node qa/cellar.mjs <folder> [view or place ...]     bundles the sources itself, no build needed
import {build} from 'esbuild';
import {mkdirSync} from 'node:fs';
import {launch} from './browser.mjs';
const [dir='qa/cellar',...only]=process.argv.slice(2);mkdirSync(dir,{recursive:true});
// place, eye, target, then optional: fov, and functions of the place with their value.
const views={
 c_in:['traumkeller',[5.6,1.75,15],[12,2.3,5]],c_loom:['traumkeller',[12,1.75,10.6],[12,2.2,4.7]],c_wide:['traumkeller',[12,2.4,16.2],[12,2.4,4]],c_wheel:['traumkeller',[15.6,1.75,8.6],[18,1.9,4.4]],c_benji:['traumkeller',[8.6,1.6,7.8],[7.9,.5,4.6]],c_west:['traumkeller',[9,1.75,11],[3,1.4,9.8]],c_east:['traumkeller',[14.4,1.75,11.4],[21,1.4,11]],c_south:['traumkeller',[13,1.75,7.6],[10,1.9,17]],c_up:['traumkeller',[12,1.6,13],[12,5,7]],
 c_dark:['traumkeller',[12,1.9,12.4],[12,2.3,4.7],{glow:0}],c_full:['traumkeller',[12,1.9,12.4],[12,2.3,4.7],{glow:1,weave:1}],c_cut5:['traumkeller',[12,1.9,12.4],[12,2.3,4.7],{glow:1,cut:.5}],c_cut:['traumkeller',[12,1.9,12.4],[12,2.3,4.7],{glow:1,cut:1}],c_burn3:['traumkeller',[12,1.9,12.4],[12,2.3,4.7],{glow:.6,burn:.3}],c_burn6:['traumkeller',[12,1.9,12.4],[12,2.3,4.7],{glow:.6,burn:.65}],c_burn:['traumkeller',[12,1.9,12.4],[12,2.3,4.7],{glow:.3,burn:1}],c_net5:['traumkeller',[12,1.9,13.4],[12,2.5,4.7],{glow:.6,net:.5}],c_net:['traumkeller',[12,1.9,13.4],[12,2.5,4.7],{glow:.6,net:1}]};
const files={traumkeller:['dreamcellar','buildDreamCellar']};
const have=Object.entries(files),resets={traumkeller:['glow','weave','cut','burn','net']};
const {outputFiles:[{text}]}=await build({stdin:{resolveDir:process.cwd(),contents:`
import * as T from 'three';import {createView} from './src/view.js';import {newCase} from './src/case.js';${have.map(([,[f,b]])=>`import {${b}} from './src/${f}.js';`).join('')}
const makers={${have.map(([k,[,b]])=>k+':'+b).join()}},resets=${JSON.stringify(resets)};const view=createView(document.querySelector('canvas'));view.renderer.info.autoReset=false;
window.snap=([map,eye,to,o={}])=>{let ms=0;if(!view.worlds[map]){const t=performance.now(),w=makers[map](view.material);ms=performance.now()-t;w.id=map;view.add({id:map,name:map,...w})}
 const w=view.worlds[map],c=view.camera,p=new T.Vector3(to[0],0,to[2]).lerp(new T.Vector3(eye[0],0,eye[2]),.5),t=3;view.show(w);for(const k of resets[map]||[])w[k]?.(o[k]??(k==='glow'?.6:0));w.clues?.(newCase(),0,t,.016);
 c.fov=o.fov||52;view.resize('high',false);c.position.set(...eye);c.lookAt(...to);for(let i=0;i<3;i++)view.draw(.016,t+i/60,p,0,null,false,false);
 view.force();view.renderer.info.reset();view.draw(.016,t+.1,p,0,null,false,false);const {triangles,calls}=view.renderer.info.render;return {triangles,calls,ms:Math.round(ms)}};
`},bundle:true,write:false,loader:{'.woff2':'dataurl','.webp':'dataurl'}});
const names=Object.keys(views).filter(n=>have.some(([k])=>k===views[n][0])&&(!only.length||only.includes(n)||only.includes(views[n][0]))),b=await launch();
const p=await b.newPage({viewport:{width:1280,height:720}});p.setDefaultTimeout(180000);
p.on('pageerror',e=>console.error(e));p.on('console',e=>{if(e.type()==='error')console.error(e.text().slice(0,1500))});
await p.setContent('<style>*{margin:0}canvas{width:100%;height:100%}</style><canvas></canvas>');await p.addScriptTag({content:text});
for(const n of names){const s=await p.evaluate(a=>snap(a),views[n]);await p.screenshot({path:dir+'/'+n+'.jpg',quality:92});console.log(n.padEnd(10),s.triangles,'triangles',s.calls,'calls',s.ms?'built in '+s.ms+' ms':'')}
await b.close();
