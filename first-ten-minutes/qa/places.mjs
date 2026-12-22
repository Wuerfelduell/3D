// Fixed views of the street and the load they cause. node qa/places.mjs <folder> [view ...]
import {build} from 'esbuild';
import {mkdirSync,writeFileSync} from 'node:fs';
import {launch} from './browser.mjs';
const [dir='qa/places',...only]=process.argv.slice(2);mkdirSync(dir,{recursive:true});
const views={
 start:[[.1,1.75,10.2],[17,1.5,10.6]],shop:[[8.4,1.7,9.4],[13.2,1.9,4.9]],market:[[14.6,1.75,11.6],[21.5,1.25,7.6]],
 facade:[[30,1.7,13.6],[34.5,4.6,4.9]],lamp:[[37.6,1.8,9.2],[46,2.4,15]],bridge:[[38.1,2.1,22],[42,1.6,12.3]],
 river:[[33.6,1.9,14.4],[24,-.2,20.5]],south:[[41,1.8,25.2],[50,1.9,32.6]],pawn:[[49.2,1.65,28],[52.2,2.2,33]],
 dark:[[59.5,1.75,11.4],[74,1.4,9.6]],ground:[[27,1.2,12.6],[29.2,0,10.4]],high:[[24,3.2,31],[36,4.5,5]],ivy:[[37.4,1.7,9.6],[41,3.4,4.9]],door:[[50.4,1.6,29.8],[55,1.3,33]],
 sacks:[[10.6,1.4,8.6],[8.2,.9,5]],cat:[[12.2,1.7,8.6],[13.7,1.5,6.4]],cart:[[2.6,1.6,11.2],[6.6,.9,14.2]],boat:[[19.4,2,14.9],[16.4,-.2,18.6]],linen:[[30.6,1.7,10.2],[26.8,4.6,5.4]],
 // A third value is the time in seconds, to catch things that move.
 rat:[[13.2,.8,7.8],[12.9,.05,6],1.6],steam:[[13.6,1.4,10.2],[11.43,.5,7.55],5],keeper:[[53.6,1.6,28.4],[53.2,1.7,33],2],keeper2:[[53.6,1.6,28.4],[53.2,1.7,33],9],moth:[[17,1.8,10],[14.6,3.6,8],4]};
const {outputFiles:[{text}]}=await build({stdin:{resolveDir:process.cwd(),contents:`
import * as T from 'three';import {createView} from './src/view.js';
const view=createView(document.querySelector('canvas')),w=view.street();view.show(w);view.renderer.info.autoReset=false;
window.snap=(eye,to,t=3)=>{const c=view.camera,p=new T.Vector3(eye[0],0,eye[2]);c.fov=52;view.resize('high',false);c.position.set(...eye);c.lookAt(...to);
 for(let i=0;i<4;i++){view.renderer.info.reset();view.draw(.016,t+i/60,p,0,null,false,false)}
 view.force();view.renderer.info.reset();view.draw(.016,t+.1,p,0,null,false,false);const {triangles,calls}=view.renderer.info.render;return {triangles,calls}};
`},bundle:true,write:false});
const names=Object.keys(views).filter(n=>!only.length||only.includes(n)),b=await launch(),stats={};
const half=Math.ceil(names.length/2);
await Promise.all([names.slice(0,half),names.slice(half)].map(async part=>{
 if(!part.length)return;
 const p=await b.newPage({viewport:{width:1280,height:720}});p.setDefaultTimeout(120000);
 p.on('pageerror',e=>console.error(e));p.on('console',e=>{if(e.type()==='error')console.error(e.text().slice(0,1500))});
 await p.setContent('<style>*{margin:0}canvas{width:100%;height:100%}</style><canvas></canvas>');await p.addScriptTag({content:text});
 for(const n of part){stats[n]=await p.evaluate(a=>snap(...a),views[n]);await p.screenshot({path:dir+'/'+n+'.jpg',quality:92})}
}));
await b.close();
for(const n of names)console.log(n.padEnd(8),stats[n].triangles,'triangles',stats[n].calls,'calls');
writeFileSync(dir+'/load.json',JSON.stringify(stats,null,1));
