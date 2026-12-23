// Fixed views of the places of case 7, and the load they cause.
// node qa/places7.mjs <folder> [view or place ...]     bundles the sources itself, no build needed
import {build} from 'esbuild';
import {existsSync,mkdirSync} from 'node:fs';
import {launch} from './browser.mjs';
const [dir='qa/places7',...only]=process.argv.slice(2);mkdirSync(dir,{recursive:true});
// place, eye, target, then optional: functions of the place with their value.
const views={
 k_in:['kontor_thorne',[6.2,1.75,13],[8.4,1.5,5]],k_desk:['kontor_thorne',[9.8,1.7,8.6],[7.6,1,4.6]],k_west:['kontor_thorne',[10.6,1.75,9.6],[3.4,1.4,8]],k_east:['kontor_thorne',[7.4,1.75,10.4],[14,1.7,8.4]],k_back:['kontor_thorne',[9,1.75,6.9],[8,1.5,14]],k_arch:['kontor_thorne',[12.6,1.75,11.4],[19,1.6,8.4]],
 c_chute:['kontor_thorne',[20.2,1.75,11.6],[20.6,1.4,3]],c_pool:['kontor_thorne',[20.4,1.75,11.4],[27,1,8.6]],c_back:['kontor_thorne',[25.2,1.75,7.4],[15,1.6,11]],c_south:['kontor_thorne',[18,1.75,7],[23,1.4,14]],
 b_in:['waisenhaus',[6.5,1.75,15],[8.4,1.7,4]],b_dorm:['waisenhaus',[14.4,1.75,9.4],[27,1.3,8.6]],b_back:['waisenhaus',[26,1.75,9.4],[14,1.5,10]],b_cellar:['waisenhaus',[7,1.75,11.6],[3,1.3,12.2]],b_open:['waisenhaus',[7,1.75,11.6],[3,1.0,12.2],{cellar:1}],b_awake:['waisenhaus',[15.2,1.75,10.6],[25,1,5],{awake:1}],b_west:['waisenhaus',[12.6,1.75,9.4],[3.4,1.4,7]],
 t_in:['traumkeller',[5.6,1.75,15.2],[12,2,5]],t_loom:['traumkeller',[12,1.7,10.4],[12,2,4.6]],t_up:['traumkeller',[14,1.6,14],[10,5,7]],t_side:['traumkeller',[6,1.75,13],[18,1.9,5]],t_back:['traumkeller',[14,1.75,7.4],[8,1.6,17]],t_net:['traumkeller',[12,1.75,14.4],[12,2.4,4.6],{net:1}],t_burn:['traumkeller',[12,1.75,13],[12,2,4.6],{burn:1}],t_cut:['traumkeller',[12,1.75,13],[12,2,4.6],{cut:.6}]
};
const files={kontor_thorne:['kontor','buildKontor'],waisenhaus:['brigid','buildBrigid'],traumkeller:['dreamcellar','buildDreamCellar']};
const have=Object.entries(files).filter(([,[f]])=>existsSync('src/'+f+'.js')),resets={waisenhaus:['cellar','awake'],traumkeller:['burn','cut','net','glow','weave']},rest={glow:.7,weave:.5},clues=existsSync('src/evidence7.js');
const {outputFiles:[{text}]}=await build({stdin:{resolveDir:process.cwd(),contents:`
import * as T from 'three';import {createView} from './src/view.js';import {newCase} from './src/case.js';${clues?`import {buildTraces} from './src/evidence7.js';`:'const buildTraces=()=>null;'}${have.map(([,[f,b]])=>`import {${b}} from './src/${f}.js';`).join('')}
const makers={${have.map(([k,[,b]])=>k+':'+b).join()}},resets=${JSON.stringify(resets)},rest=${JSON.stringify(rest)};const view=createView(document.querySelector('canvas'));view.renderer.info.autoReset=false;
window.snap=([map,eye,to,o={}])=>{let ms=0;if(!view.worlds[map]){const t=performance.now(),w=makers[map](view.material);ms=performance.now()-t;w.id=map;w.clues=buildTraces(w,view.material);view.add({id:map,name:map,...w})}
 const w=view.worlds[map],c=view.camera,p=new T.Vector3(to[0],0,to[2]).lerp(new T.Vector3(eye[0],0,eye[2]),.5),t=3;view.show(w);for(const k of resets[map]||[])w[k]?.(o[k]??rest[k]??0);w.clues?.(newCase(),0,t,.016);
 c.fov=o.fov||52;view.resize('high',false);c.position.set(...eye);c.lookAt(...to);for(let i=0;i<3;i++)view.draw(.016,t+i/60,p,0,null,false,false);
 view.force();view.renderer.info.reset();view.draw(.016,t+.1,p,0,null,false,false);const {triangles,calls}=view.renderer.info.render;return {triangles,calls,ms:Math.round(ms)}};
`},bundle:true,write:false,loader:{'.woff2':'dataurl','.webp':'dataurl'}});
const names=Object.keys(views).filter(n=>have.some(([k])=>k===views[n][0])&&(!only.length||only.includes(n)||only.includes(views[n][0]))),b=await launch();
const p=await b.newPage({viewport:{width:1280,height:720}});p.setDefaultTimeout(180000);
p.on('pageerror',e=>console.error(e));p.on('console',e=>{if(e.type()==='error')console.error(e.text().slice(0,1500))});
await p.setContent('<style>*{margin:0}canvas{width:100%;height:100%}</style><canvas></canvas>');await p.addScriptTag({content:text});
for(const n of names){const s=await p.evaluate(a=>snap(a),views[n]);await p.screenshot({path:dir+'/'+n+'.jpg',quality:92});console.log(n.padEnd(10),s.triangles,'triangles',s.calls,'calls',s.ms?'built in '+s.ms+' ms':'')}
await b.close();
