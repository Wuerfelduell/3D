// Fixed views of the places of case 6, and the load they cause.
// node qa/places6.mjs <folder> [view or place ...]     bundles the sources itself, no build needed
import {build} from 'esbuild';
import {existsSync,mkdirSync} from 'node:fs';
import {launch} from './browser.mjs';
const [dir='qa/places6',...only]=process.argv.slice(2);mkdirSync(dir,{recursive:true});
// place, eye, target, then optional: fov, and functions of the place with their value.
const views={
 b_in:['ballsaal',[17,1.9,18.2],[16,2.7,3]],b_east:['ballsaal',[20,1.8,14.4],[31,2,6.4]],b_west:['ballsaal',[24,1.8,13],[6,2.2,9]],
 s_in:['atelier',[7.2,1.75,14],[8,1.6,3]],s_dark:['atelier',[17.4,1.75,12],[22,1.5,3]],s_light:['atelier',[12.6,1.75,8],[4,1.6,3]],
 m_in:['spiegelkabinett',[15,1.8,23],[15,2.3,8]],m_show:['spiegelkabinett',[12.5,1.8,16],[26,1.8,21]],m_west:['spiegelkabinett',[13.6,1.75,21.4],[3,1.7,17.6]],m_seer:['spiegelkabinett',[8.2,1.7,20.2],[2.6,1.4,19.2]],
 m_north:['spiegelkabinett',[15,1.8,13.2],[15,2.4,3]],m_camera:['spiegelkabinett',[12.4,1.7,8.2],[16,2.2,3]],m_wall:['spiegelkabinett',[9,1.75,8],[24,2,3.4]],m_east:['spiegelkabinett',[14,1.75,10.4],[27.6,2,8]],m_scraped:['spiegelkabinett',[8.4,1.7,8.4],[2,1.6,9.6]],
 m_back:['spiegelkabinett',[15,1.75,6],[15,2.4,20]],m_up:['spiegelkabinett',[15,1.7,23.4],[16,6.6,17]],m_wreck:['spiegelkabinett',[9,1.75,8],[24,2,3.4],{wreck:1}],m_pour:['spiegelkabinett',[9,1.75,8],[24,2,3.4],{pour:.55}],m_full:['spiegelkabinett',[15,1.8,13.2],[15,2.4,3],{pour:1}]
};
const files={ballsaal:['ballroom','buildBallroom'],atelier:['studio','buildStudio'],spiegelkabinett:['mirrors','buildMirrors']};
const have=Object.entries(files).filter(([,[f]])=>existsSync('src/'+f+'.js')),resets={spiegelkabinett:['wreck','pour']};
const {outputFiles:[{text}]}=await build({stdin:{resolveDir:process.cwd(),contents:`
import * as T from 'three';import {createView} from './src/view.js';import {newCase} from './src/case.js';import {buildTraces} from './src/evidence6.js';${have.map(([,[f,b]])=>`import {${b}} from './src/${f}.js';`).join('')}
const makers={${have.map(([k,[,b]])=>k+':'+b).join()}},resets=${JSON.stringify(resets)};const view=createView(document.querySelector('canvas'));view.renderer.info.autoReset=false;
window.snap=([map,eye,to,o={}])=>{let ms=0;if(!view.worlds[map]){const t=performance.now(),w=makers[map](view.material);ms=performance.now()-t;w.id=map;w.clues=buildTraces(w,view.material);view.add({id:map,name:map,...w})}
 const w=view.worlds[map],c=view.camera,p=new T.Vector3(to[0],0,to[2]).lerp(new T.Vector3(eye[0],0,eye[2]),.5),t=3;view.show(w);for(const k of resets[map]||[])w[k]?.(o[k]||0);for(let i=0;i<9;i++)w.update?.(.2,t);w.clues?.(newCase(),0,t,.016);
 c.fov=o.fov||52;view.resize('high',false);c.position.set(...eye);c.lookAt(...to);for(let i=0;i<3;i++)view.draw(.016,t+i/60,p,0,null,false,false);
 view.force();view.renderer.info.reset();view.draw(.016,t+.1,p,0,null,false,false);const {triangles,calls}=view.renderer.info.render;return {triangles,calls,ms:Math.round(ms)}};
`},bundle:true,write:false,loader:{'.woff2':'dataurl','.webp':'dataurl'}});
const names=Object.keys(views).filter(n=>have.some(([k])=>k===views[n][0])&&(!only.length||only.includes(n)||only.includes(views[n][0]))),b=await launch();
const p=await b.newPage({viewport:{width:1280,height:720}});p.setDefaultTimeout(180000);
p.on('pageerror',e=>console.error(e));p.on('console',e=>{if(e.type()==='error')console.error(e.text().slice(0,1500))});
await p.setContent('<style>*{margin:0}canvas{width:100%;height:100%}</style><canvas></canvas>');await p.addScriptTag({content:text});
for(const n of names){const s=await p.evaluate(a=>snap(a),views[n]);await p.screenshot({path:dir+'/'+n+'.jpg',quality:92});console.log(n.padEnd(10),s.triangles,'triangles',s.calls,'calls',s.ms?'built in '+s.ms+' ms':'')}
await b.close();
