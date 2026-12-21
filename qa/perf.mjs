import {build} from 'esbuild';
import {chromium} from 'playwright';
import fs from 'node:fs';
import {performance} from 'node:perf_hooks';
const ver=process.argv[2]||'current';
const {outputFiles:[{text}]}=await build({stdin:{resolveDir:process.cwd(),contents:`
import * as T from 'three';
import {createView} from './src/view.js';
import {Stage} from './src/investigation.js';
import {newCase} from './src/case.js';
let started=performance.now();
const t=l=>{const n=performance.now();console.log(l,Math.round(n-started));started=n};
const view=createView(document.querySelector('canvas'));t('view');
const stage=new Stage(view,{foot(){}}),s=newCase();t('hero');
stage.set('ashgrove',12,10.45,1.57);t('street');view.renderer.info.autoReset=false;
let tick=0;
function draw(dt=1/60){
 tick+=dt;
 stage.speed=.58;stage.stride+=dt*8;stage.yaw=(s.map==='ashgrove'?1.461:2.081)+Math.sin(tick*.86)*.143;
 view.renderer.info.reset();stage.frame(dt,tick,s,'play',null,false);
}
view.resize('low',false);
window.bench=async (loc,quality,mode='normal',frames=58)=>{
 if(loc!==s.map){
  s.map=loc;stage.set(loc,...(loc==='revier'?[20.8,7.8,2.1]:[12,10.45,1.57]));
 }
 view.resize(quality,false);
 const r=view.renderer,prev=r.render.bind(r);
 const high=mode==='main',none=mode==='none';
 if(mode!=='normal')r.render=(scene,cam)=>{if(none||scene===view.scene&&cam!==view.camera)return; if(high)r.shadowMap.needsUpdate=false;prev(scene,cam)};
 const out=[],tris=[],calls=[];
 for(let i=0;i<frames+12;i++){
  const t=await new Promise(requestAnimationFrame);if(i>=12)out.push(t);draw();
  if(i>=12){tris.push(r.info.render.triangles);calls.push(r.info.render.calls)}
 }
 r.render=prev;
 let dt=out.slice(1).map((a,i)=>a-out[i]).sort((a,b)=>a-b);
 const fps=(out.length-1)*1000/(out.at(-1)-out[0]);
 return {loc,quality,mode,height:view.height,fps:fps.toFixed(2),median:Math.round(dt[dt.length>>1]),p95:Math.round(dt[Math.floor(.95*dt.length)]),tris:[Math.min(...tris),Math.max(...tris)],calls:[Math.min(...calls),Math.max(...calls)],heap:Math.round(performance.memory.usedJSHeapSize/1e6)};
};
`},write:false,bundle:true});
const b=await chromium.launch({channel:'chrome',headless:true,chromiumSandbox:true});
try{
 const p=await b.newPage({viewport:{width:1440,height:840}});p.setDefaultTimeout(90000);
 p.on('console',e=>{if(!e.text().includes('ReadPixels'))console.log(e.text().slice(-440))});p.on('pageerror',console.error);
 await p.setContent('<style>*{margin:0}canvas{width:100%;height:100%}</style><canvas></canvas>');await p.addScriptTag({content:text});
 const stats=[];
 for(let [loc,q,m] of [['ashgrove','low','normal'],['ashgrove','low','main'],['ashgrove','medium','normal'],['revier','low','normal'],['revier','medium','normal']]){
  const r=await p.evaluate(([loc,q,m])=>bench(loc,q,m),[loc,q,m]);
  console.log(JSON.stringify(r));stats.push(r);
 }
 fs.writeFileSync('qa/performance-'+ver+'.json',JSON.stringify(stats,null,2));
}finally{await b.close()}
