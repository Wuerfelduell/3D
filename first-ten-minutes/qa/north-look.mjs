// The gas ghost and the clockwork guard of case 4, filmed through their movements.
// node qa/north-look.mjs <folder> ghost|guard [name ...]     bundles the sources itself, no build needed
import {build} from 'esbuild';
import {mkdirSync,writeFileSync,existsSync} from 'node:fs';
import {launch} from './browser.mjs';
const [dir='qa/north',who='ghost',...only]=process.argv.slice(2);mkdirSync(dir,{recursive:true});
const {outputFiles:[{text}]}=await build({stdin:{resolveDir:process.cwd(),contents:`
import * as T from 'three';import {createGasghost} from './src/gasghost.js';${existsSync('src/clockwork.js')?"import {createClockwork} from './src/clockwork.js';":'const createClockwork=null;'}import './src/takes-page.js';import {createActor} from './src/cast.js';
const W=460,H=460,r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(W,H);r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.1;
const scene=new T.Scene();scene.background=new T.Color(0x2b3138);scene.fog=new T.Fog(0x2b3138,8,22);const key=new T.DirectionalLight(0xffdfb3,2.2);key.position.set(2.4,3,2.6);const rim=new T.DirectionalLight(0x9fcbff,2.6);rim.position.set(-1.6,2,-2);
scene.add(key,rim,new T.HemisphereLight(0xb0c7e0,0x59483a,.9));const floor=new T.Mesh(new T.PlaneGeometry(40,40),new T.MeshStandardMaterial({color:0x4a4d50,roughness:.9}));floor.rotation.x=-Math.PI/2;scene.add(floor);const grid=new T.GridHelper(20,20,0x2b2d33,0x5d626b);grid.position.y=.004;scene.add(grid);
const camera=new T.PerspectiveCamera(36,W/H,.05,60),hero=createActor('player');scene.add(hero.root);
const {sin,cos,min,max}=Math,ramp=(a,b,x)=>{x=min(1,max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const all={ghost:{breath:{hits:[[.95,1.2],[1.75,2]],end:2.8,at:[0,.4,.8,.98,1.1,1.5,1.85,2.4]},flicker:{hits:[[.6,.72],[.9,1.02],[1.2,1.32],[1.5,1.62]],end:2.2,at:[.25,.5,.64,.8,.95,1.25,1.55,1.9]},burst:{hits:[[1.4,1.6]],end:2.6,at:[.2,.7,1.1,1.33,1.43,1.55,1.75,2.3]}},
 guard:{tick:{hits:[[.9,1.05]],end:1.7,at:[0,.35,.7,.85,.95,1.05,1.2,1.55]},quarter:{hits:[[.8,.93],[1.4,1.53],[2,2.13],[2.6,2.73]],end:3.4,at:[.4,.72,.88,1.15,1.46,1.75,2.06,2.66]},hour:{hits:[[1.7,1.95]],end:3.1,at:[.3,.8,1.4,1.62,1.75,1.88,2.05,2.7]}}}['${who}'];
const blows=(kind,t)=>{const {hits,end}=all[kind];let i=0;while(i<hits.length&&t>hits[i][1])i++;const n=min(i,hits.length-1),[a,z]=hits[n],from=n?hits[n-1][1]:0,lead=.09;
 const wind=i>=hits.length?1-ramp(z,end-.15,t):n?ramp(from,max(from+.12,a-lead-.05),t):min(1,t/(a-lead));let strike=ramp(a-lead,a-lead+.12,t)*(1-ramp(z,z+.2,t));if(n&&t<from+.18)strike=max(strike,1-ramp(from,from+.18,t));return {kind,wind,strike,beat:n}};
const scenes={still:{end:1.6,at:[1,1.05,1.1,1.15],cams:[[0,1.6,4.2],[2.9,1.6,3],[4.2,1.5,0],[-2,1.8,-3.6]],aim:1.2,alone:1,act:t=>({})},
 close:{end:1.6,at:[1,1.05,1.1,1.15],cams:[[0,1.75,1.5],[.9,1.8,1.2],[-1.4,1.7,.5],[.4,1.5,-1.6]],aim:1.6,alone:1,act:t=>({})},
 ...Object.fromEntries(Object.keys(all).map(k=>[k,{...all[k],act:t=>blows(k,t)}])),
 side:{...Object.values(all)[0],cam:[4.4,1.6,1.4],act:t=>blows(Object.keys(all)[0],t)},
 drift:{end:3,at:[.4,.8,1.2,1.6,2,2.3,2.6,2.9],go:t=>[1.4*sin(t*2),.8*sin(t*1.3)],act:t=>({})},
 stuck:{end:2.4,at:[.02,.1,.2,.4,.8,1.2,1.7,2.3],act:t=>({kind:t<1.9?'stuck':'',wind:ramp(0,.15,t)*(1-ramp(1.5,1.9,t)),hurt:max(0,1-t*5)})},
 rise:{end:2.8,at:[.1,.5,.9,1.3,1.6,1.9,2.2,2.6],act:t=>({kind:t<2.2?'rise':'',wind:min(1,t/2.2)})},
 stagger:{end:2.4,at:[0,.1,.25,.5,.9,1.4,1.9,2.3],act:t=>({kind:t<2.15?'stagger':'',wind:ramp(0,.2,t)*(1-ramp(1.7,2.15,t)),hurt:max(0,1-t*6)})},
 hurt:{end:1,at:[.02,.06,.12,.2,.3,.45,.6,.9],act:t=>({hurt:t>.03?max(0,1-(t-.03)*5):0})},
 down:{end:3.6,at:[.1,.5,.9,1.3,1.7,2.1,2.6,3.5],act:t=>({kind:'down',wind:ramp(0,1,t),ash:ramp(.8,3,t)})},
 rage:{end:2,rage:1,at:[.6,1,1.4,1.9],act:t=>({})}};
window.names=Object.keys(scenes);
window.film=name=>{const S=scenes[name],a=(${who==='ghost'}?createGasghost:createClockwork)(),n=S.at.length,cols=min(4,n),sheet=document.createElement('canvas');sheet.width=cols*W;sheet.height=Math.ceil(n/cols)*H;const g=sheet.getContext('2d');scene.add(a.root);
 hero.root.visible=!S.alone;hero.root.position.set(0,0,2.6);hero.root.rotation.y=Math.PI;hero.update(1/60,{action:'ready',time:1});let k=0,stride=0,px=0,pz=0;
 for(let f=0;k<n&&f<900;f++){const t=f/60;if(S.go){const [x,z]=S.go(t);const v=Math.hypot(x-px,z-pz)*60;stride+=v/60*4.5;px=x;pz=z;a.root.position.set(x,0,z);S.v=v}
  a.update(f?1/60:0,{time:t+1,rage:S.rage||0,look:0,speed:S.v||0,stride,...S.act(t)});
  if(t>=S.at[k]-1e-6){const c=S.cams?.[k]||S.cam||[2.1,2.3,5.6];camera.position.set(...c);camera.lookAt(0,S.aim||1.05,S.cams?0:.7);r.render(scene,camera);g.drawImage(r.domElement,k%cols*W,Math.floor(k/cols)*H);k++}}
 let tri=0,calls=0;a.root.traverse(o=>{if(o.isMesh){tri+=o.geometry.index.count/3;calls++}});scene.remove(a.root);a.dispose();return {d:sheet.toDataURL('image/jpeg',.9),note:tri+' triangles, '+calls+' meshes'}};`},bundle:true,write:false,loader:{'.bin':'dataurl'}});
const b=await launch();
try{const page=await b.newPage();page.on('pageerror',e=>console.error(e));page.on('console',e=>{if(e.type()==='error')console.log(e.text().slice(0,1500))});await page.addScriptTag({content:text});
 for(const name of only.length?only:await page.evaluate(()=>window.names)){const r=await page.evaluate(n=>window.film(n),name);writeFileSync(`${dir}/${who}-${name}.jpg`,Buffer.from(r.d.split(',')[1],'base64'));console.log(name,r.note)}
}finally{await b.close()}
