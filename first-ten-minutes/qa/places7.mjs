// Fixed views of the places of cases 7 and 8, and the load they cause.
// node qa/places7.mjs <folder> [view or place ...]     bundles the sources itself, no build needed
import {build} from 'esbuild';
import {existsSync,mkdirSync} from 'node:fs';
import {launch} from './browser.mjs';
const [dir='qa/places7',...only]=process.argv.slice(2);mkdirSync(dir,{recursive:true});
// place, eye, target, then optional: fov, and functions of the place with their value.
const views={
 b_in:['waisenhaus',[6.6,1.75,14.4],[7.4,1.6,4]],b_table:['waisenhaus',[8.4,1.7,9.6],[7.6,.9,5]],b_hearth:['waisenhaus',[8.2,1.7,10.4],[3,1.3,7.6]],b_coats:['waisenhaus',[8.6,1.7,8.8],[13.4,1.1,5.6]],b_door:['waisenhaus',[7.2,1.7,11.6],[3,1.1,12.2]],b_open:['waisenhaus',[7.2,1.7,11.6],[2.6,.8,12.2],{cellar:1}],b_south:['waisenhaus',[10.2,1.75,7.9],[8,1.4,16]],
 b_arch:['waisenhaus',[11.6,1.75,9.4],[27,1.5,9.4]],b_dorm:['waisenhaus',[14.8,1.8,10.6],[24,1,5]],b_benji:['waisenhaus',[23.6,1.6,7.6],[25.2,.5,4.1]],b_molly:['waisenhaus',[22.6,1.6,10.6],[20.4,.6,14.8]],b_child:['waisenhaus',[17.2,1.55,5.2],[18.1,.6,3.6]],b_back:['waisenhaus',[25.8,1.75,10.4],[13.8,1.4,8]],b_wash:['waisenhaus',[18.4,1.7,10],[13.8,1.2,13]],
 b_up:['waisenhaus',[11.9,1.7,9.9],[13.7,3.2,8.8]],b_face:['waisenhaus',[18.5,1.25,4.1],[18,.62,3.35],{fov:40}],b_faces:['waisenhaus',[21.2,1.2,4.6],[20.4,.7,3.4],{fov:40}],b_sit:['waisenhaus',[18.6,1.2,5.6],[18,.9,4],{awake:1,fov:44}],b_sits:['waisenhaus',[16.4,1.2,5.4],[15.6,.9,4],{awake:1,fov:44}],b_toys:['waisenhaus',[11.4,1.5,13.4],[13.4,1,13.4]],
 b_near:['waisenhaus',[5.4,1.7,12.3],[2.4,.4,12.2],{cellar:1}],
 b_wake:['waisenhaus',[21.4,1.6,8.2],[18.4,.8,3.6],{awake:1}],b_half:['waisenhaus',[21.4,1.6,8.2],[18.4,.8,3.6],{awake:.5}],b_morning:['waisenhaus',[14.8,1.8,8.6],[24,1,14],{awake:1}]
};
const files={waisenhaus:['brigid','buildBrigid'],kontor_thorne:['kontor','buildKontor'],traumkeller:['dreamcellar','buildDreamCellar']};
const have=Object.entries(files).filter(([,[f]])=>existsSync('src/'+f+'.js')),resets={waisenhaus:['cellar','awake']};
const {outputFiles:[{text}]}=await build({stdin:{resolveDir:process.cwd(),contents:`
import * as T from 'three';import {createView} from './src/view.js';${have.map(([,[f,b]])=>`import {${b}} from './src/${f}.js';`).join('')}
const makers={${have.map(([k,[,b]])=>k+':'+b).join()}},resets=${JSON.stringify(resets)};const view=createView(document.querySelector('canvas'));view.renderer.info.autoReset=false;
window.snap=([map,eye,to,o={}])=>{let ms=0;if(!view.worlds[map]){const t=performance.now(),w=makers[map](view.material);ms=performance.now()-t;w.id=map;view.add({id:map,name:map,...w})}
 const w=view.worlds[map],c=view.camera,p=new T.Vector3(to[0],0,to[2]).lerp(new T.Vector3(eye[0],0,eye[2]),.5),t=3;view.show(w);for(const k of resets[map]||[])w[k]?.(o[k]||0);
 c.fov=o.fov||52;view.resize('high',false);c.position.set(...eye);c.lookAt(...to);for(let i=0;i<3;i++)view.draw(.016,t+i/60,p,0,null,false,false);
 view.force();view.renderer.info.reset();view.draw(.016,t+.1,p,0,null,false,false);const {triangles,calls}=view.renderer.info.render;return {triangles,calls,ms:Math.round(ms)}};
`},bundle:true,write:false,loader:{'.woff2':'dataurl','.webp':'dataurl'}});
const names=Object.keys(views).filter(n=>have.some(([k])=>k===views[n][0])&&(!only.length||only.includes(n)||only.includes(views[n][0]))),b=await launch();
const p=await b.newPage({viewport:{width:1280,height:720}});p.setDefaultTimeout(180000);
p.on('pageerror',e=>console.error(e));p.on('console',e=>{if(e.type()==='error')console.error(e.text().slice(0,1500))});
await p.setContent('<style>*{margin:0}canvas{width:100%;height:100%}</style><canvas></canvas>');await p.addScriptTag({content:text});
for(const n of names){const s=await p.evaluate(a=>snap(a),views[n]);await p.screenshot({path:dir+'/'+n+'.jpg',quality:92});console.log(n.padEnd(10),s.triangles,'triangles',s.calls,'calls',s.ms?'built in '+s.ms+' ms':'')}
await b.close();
