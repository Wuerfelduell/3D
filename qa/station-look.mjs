import {build} from 'esbuild';
import {chromium} from 'playwright';
const source=`
import * as T from 'three';
import {buildStation} from './src/station.js';
import {createActor} from './src/cast.js';
import {createView} from './src/view.js';
const start=performance.now();
const w=buildStation();w.room=true;w.id='revier';
const et=performance.now();
const v=createView(document.querySelector('canvas'));
const actors=[];
for(let [id,x,z,turn] of [
 ['marlowe',21,3,-.47],['holt',22,9,.453],['rook',17,12,-1.7],['barnaby',6,12,1.57],['pimm',6,4,.34],['player',16,6,2.117]]){
 const a=createActor(id);a.root.position.set(x*1.3,0,z*1.3);a.root.rotation.y=turn;a.update(.02,{time:1,speed:0,stride:0,talk:false,look:0,vision:0,action:'idle',progress:.5,variant:0});
 w.root.add(a.root);actors.push(a)
}
v.add(w);v.show(w);v.resize('medium',false);
window.snap=(eye,target,hero=false)=>{
 const camera=v.camera;
 const aim=new T.Vector3(...target);
 camera.position.set(...eye);camera.lookAt(aim);
 const protagonist=actors[5];protagonist.root.visible=hero;
 for(let i=0;i<4;i++)v.draw(.016,i/60,aim,0,hero?protagonist:null);
 return {ms:et-start,stats:v.renderer?.info.render}
};
`;
const {outputFiles:[{text}]}=await build({stdin:{contents:source,resolveDir:process.cwd()},bundle:true,format:'iife',write:false});
const b=await chromium.launch({channel:'chrome',headless:true,chromiumSandbox:true});
try{
 const p=await b.newPage({viewport:{width:1280,height:768}});
 p.on('pageerror',err=>console.error(err));p.on('console',e=>console.log(e.text().slice(-1350)));
 await p.setContent('<style>*{margin:0}canvas{width:100%;height:100%}</style><canvas></canvas>');
 await p.addScriptTag({content:text});
 const views={
  entrance:[[17.466,2.356,9.852],[25.6,1.403,4.822],true],
  inspector:[[24.557,1.807,7.867],[27.308,1.419,4.462]],
  hall:[[20.5,2.038,6.124],[19.4,1.494,17.92]],
  records:[[11.025,1.881,8.392],[6.243,1.367,3.257]],
  bars:[[13.633,1.752,16.205],[8.562,1.425,15.383]],
  infirmary:[[29.261,1.809,6.838],[34.037,1.386,9.135]],
  office:[[25.263,2.157,16.082],[29.147,1.581,11.027]],
  front:[[18.596,1.992,14.191],[17.893,1.743,3.487]]
 };
 for(const [name,args] of Object.entries(views)){
   if(process.argv.length>2&&!process.argv.slice(2).includes(name))continue;
   console.log(name,await p.evaluate(a=>window.snap(...a),args));
   await p.screenshot({path:'qa/station-'+name+'.png',timeout:60000});
 }
}finally{await b.close()}
