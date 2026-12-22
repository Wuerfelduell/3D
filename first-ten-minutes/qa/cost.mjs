// What each part of a frame costs, drawn in software. Compare the numbers with
// each other only: they show shares, never the speed on a real graphics chip.
// node qa/cost.mjs [quality,quality] [street,hound,station]
import {launch} from './browser.mjs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const [q='low,medium',s='street,hound,station']=process.argv.slice(2),b=await launch(),p=await b.newPage({viewport:{width:960,height:540}});
p.on('pageerror',e=>console.error(e.message));
await p.goto(pathToFileURL(resolve('Nebelakten-3D.html')).href);await p.waitForFunction(()=>document.querySelector('#boot').hidden,null,{timeout:90000});
await p.evaluate(()=>{const g=nebelakten;g.loop=()=>{};g.stage.setup('revier');g.stage.setup('ashgrove');g.show('play')});
for(const place of s.split(','))for(const quality of q.split(',')){
 console.log(place,quality,await p.evaluate(([place,quality])=>{
  const g=nebelakten,v=g.view,r=v.renderer,gl=r.getContext(),px=new Uint8Array(4);if(g.bout)g.disposeFight();
  g.quality=quality;v.resize(quality,false);const map=place==='station'?'revier':'ashgrove';g.s.map=map;
  if(place==='hound')g.fight('hound');else{g.stage.set(map,...(map==='revier'?[20.8,9.5,2.6]:[4.5,10.4,1.5]));g.stage.cast(g.s);g.show('play')}
  for(let i=0;i<90&&g.bout;i++){g.clock+=1/60;g.tick(1/60)}
  const done=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px),mid=a=>a.sort((x,y)=>x-y)[a.length>>1];
  const time=n=>{const t=[];for(let i=0;i<n;i++){g.clock+=1/60;done();const a=performance.now();g.draw(1/60);done();t.push(performance.now()-a)}return t};
  time(4);const all=time(8),frame=all.reduce((x,y)=>x+y)/8;
  const keep=v.ground.update;v.ground.update=()=>{};const noMirror=time(8).reduce((x,y)=>x+y)/8;v.ground.update=keep;
  // Then leave out one thing at a time.
  const scene=v.scene,parts={},mean=()=>{time(1);return time(6).reduce((x,y)=>x+y)/6},solo=mean(),flip=(name,on,off)=>{on();parts[name]=Math.round(solo-mean());off()};
  v.ground.update=()=>{};const floor=g.view.world.surfaces,base=mean();
  const less=(name,list)=>{const was=list.map(o=>o.visible);list.forEach(o=>o.visible=false);parts[name]=Math.round(base-mean());list.forEach((o,i)=>o.visible=was[i])};
  less('floor',[floor]);less('people',Object.values(g.stage.actors).map(a=>a.root));
  const lights=[],clear=[],solid=[];scene.traverse(o=>{if(o.isPointLight)lights.push(o);if(o.isMesh&&!o.material.isMeshPhongMaterial&&o.material.transparent||o.isSprite||o.isPoints)clear.push(o);else if(o.isMesh&&o.material===v.material)solid.push(o)});
  less('transparent',clear);less('buildings',solid);less('all but post',scene.children.filter(o=>!o.isLight));
  v.ground.update=keep;
  Object.assign(parts,{});
  return {...parts,size:r.domElement.width+'x'+r.domElement.height,frame:Math.round(frame),mirror:Math.round(frame-noMirror)};
 },[place,quality]));
}
await b.close();
