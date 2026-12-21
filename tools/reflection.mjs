// Bake the specular probe once. The sun, ground and camera-space reflections
// are still live. The uniform roughness levels are a convenient compact
// representation of the dawn sky lighting for the cast.
import {chromium} from 'playwright';
import fs from 'node:fs';
import {build} from 'esbuild';
const {outputFiles:[{text}]}=await build({stdin:{resolveDir:process.cwd(),contents:`
import * as T from 'three';
import {makeSky,grain} from './src/sky.js';
window.probe=()=>{
 const renderer=new T.WebGLRenderer(),scene=new T.Scene(),sky=makeSky(scene,renderer,grain(),true);
 const ground=new T.Mesh(new T.PlaneGeometry(160,160),new T.MeshBasicMaterial({color:0x443d39}));
 ground.rotation.x=-Math.PI*.5;ground.position.y=-1;scene.add(ground);
 const pmrem=new T.PMREMGenerator(renderer);
 const target=pmrem.fromScene(scene,0,.1,180,{size:64});
 const {width:w,height:h}=target;
 if(target.texture.type!==T.HalfFloatType)throw Error('Unexpected texture format');
 const data=new Uint16Array(w*h*4);
 renderer.readRenderTargetPixels(target,0,0,w,h,data);
 let total=0,encoded='';
 for(let i=0;i<data.length;i+=4){
  for(let j=0;j<3;j++){
   const q=T.DataUtils.fromHalfFloat(data[i+j]);
   const a=Math.round(255*Math.min(1,Math.log2(1+q*64)/10));
   total+=a;encoded+=String.fromCharCode(a);
  }
 }
 target.dispose();pmrem.dispose();renderer.dispose();
 if(!total||total<1000)throw Error('No reflected sky data');
 return {w,h,data:btoa(encoded)};
};
`},write:false,bundle:true});
const b=await chromium.launch({channel:'chrome',headless:true,chromiumSandbox:true});
try{
 const page=await b.newPage();page.on('pageerror',console.error);
 page.on('console',e=>{if(e.type()==='error')console.error(e.text().slice(-460))});
 await page.addScriptTag({content:text});
 const data=await page.evaluate(()=>probe());
 console.log('HDR lighting probe',data.w,data.h,data.data.length);
 fs.writeFileSync('data/probe.json',JSON.stringify(data)+'\n');
}finally{await b.close()}
