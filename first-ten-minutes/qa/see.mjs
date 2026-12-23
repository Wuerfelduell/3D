// Any view of the built page, for looking while building.
// PAGE=qa/preview.html node qa/see.mjs <folder> '<json: {name:{map,eye,to,fov,flags,clues,run,start}}>'
import {launch} from './browser.mjs';
import {resolve} from 'node:path';
import {mkdirSync,existsSync,readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
const [dir,json]=process.argv.slice(2),views=JSON.parse(existsSync(json)?readFileSync(json,'utf8'):json);mkdirSync(dir,{recursive:true});
const b=await launch(),p=await b.newPage({viewport:{width:1280,height:720}});p.setDefaultTimeout(240000);p.on('pageerror',e=>console.error(e));p.on('console',e=>{if(e.type()==='error')console.error(e.text().slice(0,900))});
await p.goto(pathToFileURL(resolve(process.env.PAGE||'qa/preview.html')).href);await p.waitForFunction(()=>document.querySelector('#boot').hidden);
await p.evaluate(()=>{const g=nebelakten;g.loop=()=>{};document.head.insertAdjacentHTML('beforeend','<style>.bare #hud,.bare #tools,.bare #toast,.bare #area,.bare #ui{display:none!important}</style>')});
for(const [n,v] of Object.entries(views)){
 const r=await p.evaluate(async v=>{const g=nebelakten,s=g.stage;if(g.bout)g.disposeFight();document.body.classList.toggle('bare',!v.ui);
  if(v.start){const wait=()=>new Promise(r=>setTimeout(r,30));g.busy=false;g.start(true,v.start);while(g.busy)await wait()}
  g.view.resize(v.quality||'high',false);g.clock=20;
  for(const f of v.flags||[])if(!g.s.flags.includes(f))g.s.flags.push(f);
  if(v.map){g.s.map=v.map;g.s.stage='free';s.set(v.map,...(v.at||[v.eye[0],v.eye[2]]),v.yaw||0);s.cast(g.s);g.mode=v.ui?'play':'read';if(v.ui)g.free?.(false);}
  if(v.run)await (new Function('g','return (async()=>{'+v.run+'})()'))(g);
  s.snap=true;g.view.force();for(let i=0;i<(v.steps||3);i++){g.clock+=1/30;if(v.tick)g.tick(1/30);g.draw(1/30)}
  if(v.eye){const c=g.view.camera;s.hero.root.visible=!!v.hero;c.fov=v.fov||52;c.position.set(...v.eye);c.lookAt(...v.to);c.updateProjectionMatrix();c.updateMatrixWorld();const m={x:(v.eye[0]+v.to[0])/2,y:0,z:(v.eye[2]+v.to[2])/2};g.view.renderer.info.autoReset=false;g.view.force();g.view.renderer.info.reset();g.view.draw(.016,g.clock,s.at.clone().set(m.x,0,m.z),v.vision||0,null,false,false);const {triangles,calls}=g.view.renderer.info.render;s.hero.root.visible=true;return triangles+' triangles '+calls+' calls'}
 },v);
 await p.screenshot({path:dir+'/'+n+'.jpg',quality:90});console.log(n,r||'');
}
await b.close();
