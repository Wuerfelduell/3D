// Fixed views of the places of case 5, and the load they cause.
// node qa/places5.mjs <folder> [view or place ...]     bundles the sources itself, no build needed
import {build} from 'esbuild';
import {existsSync,mkdirSync} from 'node:fs';
import {launch} from './browser.mjs';
const [dir='qa/places5',...only]=process.argv.slice(2);mkdirSync(dir,{recursive:true});
// place, eye, target, then optional: fov, and functions of the place with their value.
const views={
 g_in:['giesserei',[15,1.75,18.4],[13,2.2,4]],g_fire:['giesserei',[11.6,1.75,12.4],[6.4,1.6,4.6]],g_pit:['giesserei',[14.6,1.9,13.4],[17.4,.2,7.6]],g_east:['giesserei',[19.4,1.75,15],[28.5,2,5]],g_bench:['giesserei',[25.6,1.75,11.6],[29.4,1.1,8]],g_west:['giesserei',[12,1.75,14.2],[2.6,1.5,11]],g_hatch:['giesserei',[24.2,1.75,17.6],[24.2,.2,13],{hatch:1}],g_shut:['giesserei',[21.4,1.75,16.6],[25,.6,12.6]],g_back:['giesserei',[21,1.75,6.2],[13,2.4,19]],g_high:['giesserei',[30.6,4.6,18.6],[10,1.6,7]],
 h_in:['haus_vey',[7.2,1.75,14],[7,1.7,4]],h_desk:['haus_vey',[6,1.7,9.4],[9,1.1,5]],h_child:['haus_vey',[14.2,1.75,9.8],[21,1.3,5.6]],h_east:['haus_vey',[15.4,1.75,13.4],[22,1.6,6]],h_back:['haus_vey',[21.6,1.75,7],[12,1.7,12]],
 v_in:['resonanzkammer',[13,1.75,18.6],[13,2.6,5]],v_bell:['resonanzkammer',[14.6,1.7,10.4],[13,2.1,4.9]],v_up:['resonanzkammer',[13,1.6,15],[12.6,8,7]],v_side:['resonanzkammer',[8,1.75,14],[20,2.2,7]],v_back:['resonanzkammer',[13,1.75,8],[13,2,20]],v_glow:['resonanzkammer',[13,3.4,18.6],[13,1,8],{eye:1,ring:1}],v_crack:['resonanzkammer',[14.6,1.7,10.4],[13,2.1,4.9],{crack:1}]
};
const files={giesserei:['foundry','buildFoundry'],haus_vey:['house-vey','buildHouse'],resonanzkammer:['vault','buildVault']};
const have=Object.entries(files).filter(([,[f]])=>existsSync('src/'+f+'.js')),resets={giesserei:['hatch'],resonanzkammer:['eye','ring','crack']};
const {outputFiles:[{text}]}=await build({stdin:{resolveDir:process.cwd(),contents:`
import * as T from 'three';import {createView} from './src/view.js';import {newCase} from './src/case.js';import {buildTraces} from './src/evidence5.js';${have.map(([,[f,b]])=>`import {${b}} from './src/${f}.js';`).join('')}
const makers={${have.map(([k,[,b]])=>k+':'+b).join()}},resets=${JSON.stringify(resets)};const view=createView(document.querySelector('canvas'));view.renderer.info.autoReset=false;
window.snap=([map,eye,to,o={}])=>{let ms=0;if(!view.worlds[map]){const t=performance.now(),w=makers[map](view.material);ms=performance.now()-t;w.id=map;w.clues=buildTraces(w,view.material);view.add({id:map,name:map,...w})}
 const w=view.worlds[map],c=view.camera,p=new T.Vector3(to[0],0,to[2]).lerp(new T.Vector3(eye[0],0,eye[2]),.5),t=3;view.show(w);for(const k of resets[map]||[])w[k]?.(o[k]||0);w.clues?.(newCase(),0,t,.016);
 c.fov=o.fov||52;view.resize('high',false);c.position.set(...eye);c.lookAt(...to);for(let i=0;i<3;i++)view.draw(.016,t+i/60,p,0,null,false,false);
 view.force();view.renderer.info.reset();view.draw(.016,t+.1,p,0,null,false,false);const {triangles,calls}=view.renderer.info.render;return {triangles,calls,ms:Math.round(ms)}};
`},bundle:true,write:false,loader:{'.woff2':'dataurl','.webp':'dataurl'}});
const names=Object.keys(views).filter(n=>have.some(([k])=>k===views[n][0])&&(!only.length||only.includes(n)||only.includes(views[n][0]))),b=await launch();
const p=await b.newPage({viewport:{width:1280,height:720}});p.setDefaultTimeout(180000);
p.on('pageerror',e=>console.error(e));p.on('console',e=>{if(e.type()==='error')console.error(e.text().slice(0,1500))});
await p.setContent('<style>*{margin:0}canvas{width:100%;height:100%}</style><canvas></canvas>');await p.addScriptTag({content:text});
for(const n of names){const s=await p.evaluate(a=>snap(a),views[n]);await p.screenshot({path:dir+'/'+n+'.jpg',quality:92});console.log(n.padEnd(10),s.triangles,'triangles',s.calls,'calls',s.ms?'built in '+s.ms+' ms':'')}
await b.close();
