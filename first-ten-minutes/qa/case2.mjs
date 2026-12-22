// Fixed views of St. Ebba and the crypt, and the load they cause.
// node qa/case2.mjs <folder> [view ...]     bundles the sources itself, no build needed
import {build} from 'esbuild';
import {mkdirSync,writeFileSync} from 'node:fs';
import {launch} from './browser.mjs';
const [dir='qa/case2',...only]=process.argv.slice(2);mkdirSync(dir,{recursive:true});
// place, eye, target, then optional: field of view, spirit sight 0..1, flags and clues that are set, seconds
const views={
 gate:['ebba',[32,1.8,38.6],[32,2.4,20]],front:['ebba',[32,1.75,28],[32,3.4,12]],nave:['ebba',[32,1.75,20.6],[32,2,6]],altar:['ebba',[32.6,1.7,14],[31.8,1.2,5.5]],
 apse:['ebba',[28,1.9,7.6],[37,2.4,20]],children:['ebba',[17.5,1.8,29.4],[10,.6,22.5]],west:['ebba',[25,1.8,27.6],[6,1.6,29]],east:['ebba',[41,1.8,28.6],[54,1.7,22]],
 hut:['ebba',[51,1.75,28.6],[53.4,1.4,22]],back:['ebba',[32,1.8,22],[32,1.6,39.6]],high:['ebba',[52,9,44],[29,2,14]],
 opened:['ebba',[33.4,1.8,12.6],[32,.1,8.4],50,0,['crypt_known']],
 stairs:['crypt',[13,1.75,18.6],[13,1.7,4]],hall:['crypt',[9.6,1.8,16.6],[16,1.7,5]],shrine:['crypt',[13.6,1.7,10.4],[13,1.4,3.4]],aisle:['crypt',[5.2,1.7,17.6],[5.4,1.7,3]],
 out:['crypt',[13,1.75,6],[13,2,19.8]],vault:['crypt',[18.6,1.5,16.8],[9,4.2,6]],
 ...Object.fromEntries(['grave','shovel','jacket','hymn','draft','book','medallion','crypt_door'].flatMap(id=>[[id,['ebba',id]],[id+'_near',['ebba',id,0,0,0]]])),
 draft_sight:['ebba','draft',0,1],musicbox:['crypt','musicbox'],broken:['crypt','musicbox',0,0,['box_destroyed']],crypt_exit:['crypt','stairs']
};
const {outputFiles:[{text}]}=await build({stdin:{resolveDir:process.cwd(),contents:`
import * as T from 'three';import {createView} from './src/view.js';import {Stage} from './src/investigation.js';import {newCase} from './src/case.js';import {views as shots} from './src/evidence2.js';
const view=createView(document.querySelector('canvas')),stage=new Stage(view,{foot(){}});view.renderer.info.autoReset=false;
window.snap=([map,eye,to,fov,sight=0,set=[],t=3])=>{
 if(typeof eye==='string'){const near=fov===0&&to===0;[set,sight,eye,to,fov]=[Array.isArray(set)&&set.length?set:Array.isArray(sight)?sight:[],typeof fov==='number'?fov:0,...shots[eye]];if(near)eye=eye.map((v,i)=>to[i]+(v-to[i])*1.9)}
 const w=stage.setup(map),c=view.camera,p=new T.Vector3(to[0],0,to[2]),s=newCase();s.map=map;for(const f of set){s.flags[f]=true;s.clues.push(f)}
 view.show(w);w.door?.(set.includes('crypt_known')?1:0);w.eye?.(1);stage.cast(s);stage.hero.root.visible=false;c.fov=fov||52;view.resize('high',false);c.position.set(...eye);c.lookAt(...to);
 const draw=(d,t)=>{for(const a of w.npcs)a.actor.update(d,{time:t+a.x,action:'idle',speed:0,look:0,stride:0});w.traces?.(s,sight,t,d);view.draw(d,t,p,sight,null,false,false)};
 for(let i=0;i<4;i++)draw(.016,t+i/60);
 view.force();view.renderer.info.reset();draw(.016,t+.1);const {triangles,calls}=view.renderer.info.render;return {triangles,calls}};
`},bundle:true,write:false,loader:{'.woff2':'dataurl'}});
const names=Object.keys(views).filter(n=>!only.length||only.includes(n)),b=await launch(),stats={};
const p=await b.newPage({viewport:{width:1280,height:720}});p.setDefaultTimeout(180000);
p.on('pageerror',e=>console.error(e));p.on('console',e=>{if(e.type()==='error')console.error(e.text().slice(0,1500))});
await p.setContent('<style>*{margin:0}canvas{width:100%;height:100%}</style><canvas></canvas>');await p.addScriptTag({content:text});
for(const n of names){stats[n]=await p.evaluate(a=>snap(a),views[n]);await p.screenshot({path:dir+'/'+n+'.jpg',quality:92});console.log(n.padEnd(14),stats[n].triangles,'triangles',stats[n].calls,'calls')}
await b.close();writeFileSync(dir+'/load.json',JSON.stringify(stats,null,1));
