import {build} from 'esbuild';
import {chromium} from 'playwright';
import fs from 'node:fs';
const ci=process.argv.includes('bare')?'const createActor=()=>null;':"import {createActor} from './src/cast.js';";
const {outputFiles:[{text}]}=await build({stdin:{contents:`
import {createView} from './src/view.js';
import * as T from 'three';
${ci}
const start=performance.now(),view=createView(document.querySelector('canvas'));
const street=view.street();view.show(street);
const hero=createActor('player'),greta=createActor('greta');
if(hero){view.scene.add(hero.root,greta.root);view.setHero(hero);greta.root.position.set(20,0,10);greta.root.rotation.y=-.75}
const cam=view.camera;
let triangles=0;
street.root.traverse(m=>{if(m.isMesh)triangles+=(m.geometry.index?.count||m.geometry.attributes.position.count)/3});
console.log('world built in',Math.round(performance.now()-start),'ms;',triangles,'triangles');
window.draw=(location,target,pos,rot,mode='high')=>{
 const p=new T.Vector3(...pos);
 if(hero){hero.root.position.copy(p);hero.root.rotation.y=rot;}
 cam.position.set(...location);cam.fov=52;view.resize(mode,false);cam.lookAt(...target);
 for(let i=0;i<4;i++){
  for(let guy of [hero,greta])guy?.update(1/60,{time:3.1+i/60,speed:0,stride:0,look:0,vision:0,action:'idle',progress:0,variant:0});
  view.draw(.016,3.1+i/60,p);
 }
};
`,resolveDir:process.cwd()},bundle:true,write:false});
const b=await chromium.launch({channel:'chrome',headless:true,chromiumSandbox:true});
try{
 const p=await b.newPage({viewport:{width:1440,height:840}});
 p.on('pageerror',e=>console.error(e));p.on('console',e=>{if(!e.text().includes('ReadPixels'))console.log(e.text().slice(-1600))});
 await p.setContent('<style>*{margin:0}canvas{width:100%;height:100%}</style><canvas></canvas>');
 await p.addScriptTag({content:text});
 const shots={
  skyline:[[32.33,1.228,13.07],[54,2.921,16.19],[35.388,0,12.916],1.27],
  market:[[10.76,1.73,10.8],[22,1.18,9.3],[13.97,0,10.05],1.75],
  span:[[38.144,2.11,21.52],[42,1.59,12.3],[39.22,0,18.16],2.96],
  gate:[[.042,1.623,10.172],[17,1.42,10.73],[3.255,0,9.773],1.57],
 };
 for(const [name,args] of Object.entries(shots)){
  await p.evaluate(args=>window.draw(...args),args);
  await p.waitForTimeout(360);
  await p.screenshot({path:'qa/'+name+'.jpg',quality:92});console.log(name);
 }
}finally{await b.close()}
